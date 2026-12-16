/* ==========================================================================
   MAISON SYLVAN — Persistent Browser Image Store (IndexedDB + Compression)
   Avoids bloating localStorage with large base64 strings.
   ========================================================================== */

(function (window) {
  'use strict';

  const DB_NAME = 'AtelierMediaDB';
  const STORE_NAME = 'product_images';
  const DB_VERSION = 1;
  const objectUrlCache = {};

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function (e) { reject(e.target.error || new Error('IndexedDB open failed.')); };
    });
  }

  function compressImageFile(file, maxDim) {
    const limit = maxDim || 1100;
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('Unable to read selected image file.')); };
      reader.onload = function (ev) {
        const img = new Image();
        img.onerror = function () { reject(new Error('Invalid image content.')); };
        img.onload = function () {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > limit || h > limit) {
            if (w >= h) {
              h = Math.round((h * limit) / w);
              w = limit;
            } else {
              w = Math.round((w * limit) / h);
              h = limit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);

          const mime = file.type === 'image/png' ? 'image/png' : 'image/webp';
          canvas.toBlob(function (blob) {
            if (blob) {
              resolve(blob);
            } else {
              canvas.toBlob(function (fallbackBlob) {
                if (fallbackBlob) resolve(fallbackBlob);
                else reject(new Error('Image compression failed.'));
              }, 'image/jpeg', 0.86);
            }
          }, mime, 0.86);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function saveImageFile(file) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!file || allowed.indexOf(file.type) === -1) {
      return Promise.reject(new Error('Please upload a valid JPG, PNG, or WebP image.'));
    }
    if (file.size > 5 * 1024 * 1024) {
      return Promise.reject(new Error('Image file size must be 5 MB or smaller.'));
    }

    const imageId = 'img-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    return compressImageFile(file, 1100).then(function (blob) {
      return openDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.put({ id: imageId, blob: blob, createdAt: Date.now() });
          tx.oncomplete = function () {
            const objUrl = URL.createObjectURL(blob);
            objectUrlCache[imageId] = objUrl;
            resolve({ ref: 'idb://' + imageId, objectUrl: objUrl });
          };
          tx.onerror = function () { reject(new Error('Failed to store image in IndexedDB.')); };
        });
      });
    });
  }

  function getImageUrl(ref) {
    if (!ref || typeof ref !== 'string') return Promise.resolve('');
    if (ref.indexOf('idb://') !== 0) {
      return Promise.resolve(ref);
    }
    const id = ref.slice(6);
    if (objectUrlCache[id]) {
      return Promise.resolve(objectUrlCache[id]);
    }
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);
        req.onsuccess = function () {
          if (req.result && req.result.blob) {
            const url = URL.createObjectURL(req.result.blob);
            objectUrlCache[id] = url;
            resolve(url);
          } else {
            resolve('');
          }
        };
        req.onerror = function () { resolve(''); };
      });
    }).catch(function () {
      return '';
    });
  }

  function deleteImage(ref) {
    if (!ref || ref.indexOf('idb://') !== 0) return Promise.resolve();
    const id = ref.slice(6);
    if (objectUrlCache[id]) {
      try { URL.revokeObjectURL(objectUrlCache[id]); } catch (e) {}
      delete objectUrlCache[id];
    }
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { resolve(); };
      });
    }).catch(function () {});
  }

  function hydrateImages(rootEl, fallbackSrc) {
    const scope = rootEl && rootEl.jquery ? rootEl[0] : (rootEl || document);
    if (!scope) return;
    const imgs = scope.querySelectorAll('img[data-idb-src]');
    imgs.forEach(function (img) {
      const ref = img.getAttribute('data-idb-src');
      if (!ref || ref.indexOf('idb://') !== 0) return;
      getImageUrl(ref).then(function (blobUrl) {
        if (blobUrl) {
          img.src = blobUrl;
        } else if (fallbackSrc) {
          img.src = fallbackSrc;
        }
      });
    });
  }

  window.SYLVAN_MEDIA = {
    saveImageFile: saveImageFile,
    getImageUrl: getImageUrl,
    deleteImage: deleteImage,
    hydrateImages: hydrateImages
  };
})(window);
