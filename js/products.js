/* ==========================================================================
   MAISON SYLVAN — Product Manager & Dynamic Renderer (atelier_products)
   ========================================================================== */

(function (window) {
  'use strict';

  const PRODUCTS_KEY = 'atelier_products';
  const PRODUCT_CATEGORIES = [
    'Signature Collection',
    'Floral Collection',
    'Woody Collection',
    'Amber Collection',
    'Oud Collection',
    'Fresh Collection'
  ];

  function getBasePath() {
    if (typeof document !== 'undefined' && document.body && document.body.dataset.base) {
      return document.body.dataset.base;
    }
    return '';
  }

  function resolveAsset(relativePath) {
    if (!relativePath) return getBasePath() + 'assets/images/collection-signature.jpg';
    if (relativePath.indexOf('idb://') === 0) {
      return getBasePath() + 'assets/images/collection-signature.jpg';
    }
    if (/^(data:|https?:|blob:|\/)/i.test(relativePath)) {
      return relativePath;
    }
    return getBasePath() + relativePath;
  }

  function buildImageAttributes(imageRef, altText, className) {
    const fallbackOrDirect = resolveAsset(imageRef);
    const idbAttr = imageRef && imageRef.indexOf('idb://') === 0 ? ` data-idb-src="${imageRef}"` : '';
    const cls = className ? ` class="${className}"` : '';
    return `src="${fallbackOrDirect}"${idbAttr} alt="${altText}"${cls}`;
  }

  const SYLVAN_COLLECTIONS = [
    {
      id: 'signature',
      index: '01',
      title: 'Signature Collection',
      subtitle: 'Timeless Architectural Scents',
      description: 'Our foundational compositions balancing sun-warmed resin, rare woods, and luminous Mediterranean citrus.',
      image: 'assets/images/collection-signature.jpg',
      filterKey: 'Signature Collection'
    },
    {
      id: 'floral',
      index: '02',
      title: 'Floral Collection',
      subtitle: 'Botanical Petals at Dusk',
      description: 'Velvet Damask rose, nocturnal jasmine, and powdery orris harvested at peak aromatic bloom.',
      image: 'assets/images/collection-floral.jpg',
      filterKey: 'Floral Collection'
    },
    {
      id: 'woody',
      index: '03',
      title: 'Woody Collection',
      subtitle: 'Ancient Canopy & Moss',
      description: 'Deep forest accords of smoked agarwood, Atlas cedar, damp oakmoss, and charred vetiver root.',
      image: 'assets/images/collection-woody.jpg',
      filterKey: 'Woody Collection'
    },
    {
      id: 'oriental',
      index: '04',
      title: 'Oriental Collection',
      subtitle: 'Resin, Spice & Chiaroscuro',
      description: 'Opulent evening elixirs crafted from Kashmiri saffron, sacred frankincense, and warm labdanum.',
      image: 'assets/images/collection-oriental.jpg',
      filterKey: 'Oriental Collection'
    }
  ];

  const SEED_PRODUCTS = [
    {
      id: 'oud-essence',
      sku: 'ATL-OU-001',
      name: 'Oud Essence',
      category: 'Oud Collection',
      olfactoryFamily: 'Woody',
      collection: 'Signature Collection',
      concentration: 'Extrait de Parfum',
      featured: true,
      stock: 24,
      status: 'published',
      price: 245,
      originalPrice: 280,
      price50: 245,
      price100: 340,
      image: 'assets/images/product-oud-essence.jpg',
      shortDescription: 'Smoked agarwood wrapped in Calabrian bergamot and golden labdanum resin.',
      shortDesc: 'Smoked agarwood wrapped in Calabrian bergamot and golden labdanum resin.',
      description: 'Aged in dark oak casks for eighteen months, Oud Essence captures the quiet majesty of mist rising through ancient woodland at twilight.',
      story: 'Aged in dark oak casks for eighteen months, Oud Essence captures the quiet majesty of mist rising through ancient woodland at twilight.',
      notes: {
        top: 'Calabrian Bergamot, Black Cardamom',
        heart: 'Smoked Agarwood, Dry Cedar',
        base: 'Black Amber, Sacred Labdanum'
      },
      intensity: 'Deep & Persistent'
    },
    {
      id: 'velvet-rose',
      sku: 'ATL-FL-002',
      name: 'Velvet Rose',
      category: 'Floral Collection',
      olfactoryFamily: 'Floral',
      collection: 'Floral Collection',
      concentration: 'Eau de Parfum',
      featured: true,
      stock: 32,
      status: 'published',
      price: 215,
      originalPrice: null,
      price50: 215,
      price100: 295,
      image: 'assets/images/collection-floral.jpg',
      shortDescription: 'Centifolia rose petals layered with pink peppercorn and warm cashmere musk.',
      shortDesc: 'Centifolia rose petals layered with pink peppercorn and warm cashmere musk.',
      description: 'Picked before sunrise while dew still clings to each bloom, Velvet Rose is an intimate portrait of silk petals against warm stone.',
      story: 'Picked before sunrise while dew still clings to each bloom, Velvet Rose is an intimate portrait of silk petals against warm stone.',
      notes: {
        top: 'Crushed Pink Pepper, Mandarin Peel',
        heart: 'Centifolia Rose, Peony Silk',
        base: 'White Musk, Warm Guaiac Wood'
      },
      intensity: 'Luminous & Enveloping'
    },
    {
      id: 'amber-woods',
      sku: 'ATL-AM-003',
      name: 'Amber Woods',
      category: 'Amber Collection',
      olfactoryFamily: 'Woody',
      collection: 'Woody Collection',
      concentration: 'Eau de Parfum',
      featured: true,
      stock: 19,
      status: 'published',
      price: 230,
      originalPrice: 260,
      price50: 230,
      price100: 315,
      image: 'assets/images/product-amber-woods.jpg',
      shortDescription: 'Sun-heated Atlas cedarwood softened by spiced cardamom and molten amber.',
      shortDesc: 'Sun-heated Atlas cedarwood softened by spiced cardamom and molten amber.',
      description: 'Inspired by afternoon sunlight pouring across a Tuscan library of cedar shelves and aged parchment.',
      story: 'Inspired by afternoon sunlight pouring across a Tuscan library of cedar shelves and aged parchment.',
      notes: {
        top: 'Green Cardamom, Elemi Resin',
        heart: 'Atlas Cedarwood, Dry Sandalwood',
        base: 'Molten Amber, Roasted Tonka'
      },
      intensity: 'Warm & Structured'
    },
    {
      id: 'midnight-bloom',
      sku: 'ATL-SG-004',
      name: 'Midnight Bloom',
      category: 'Signature Collection',
      olfactoryFamily: 'Oriental',
      collection: 'Oriental Collection',
      concentration: 'Extrait de Parfum',
      featured: true,
      stock: 14,
      status: 'published',
      price: 260,
      originalPrice: null,
      price50: 260,
      price100: 355,
      image: 'assets/images/product-midnight-bloom.jpg',
      shortDescription: 'Nocturnal jasmine and black orchid steeped in dark Madagascar vanilla.',
      shortDesc: 'Nocturnal jasmine and black orchid steeped in dark Madagascar vanilla.',
      description: 'A nocturnal garden captured at midnight, where intoxicating white blossoms open only after the heat of the day subsides.',
      story: 'A nocturnal garden captured at midnight, where intoxicating white blossoms open only after the heat of the day subsides.',
      notes: {
        top: 'Black Plum, Violet Leaf',
        heart: 'Night-Blooming Jasmine, Black Orchid',
        base: 'Madagascar Vanilla, Dark Patchouli'
      },
      intensity: 'Opulent & Seductive'
    },
    {
      id: 'citrus-neroli',
      sku: 'ATL-FR-005',
      name: 'Citrus Neroli',
      category: 'Fresh Collection',
      olfactoryFamily: 'Fresh',
      collection: 'Signature Collection',
      concentration: 'Eau de Parfum',
      featured: false,
      stock: 28,
      status: 'published',
      price: 195,
      originalPrice: null,
      price50: 195,
      price100: 270,
      image: 'assets/images/collection-signature.jpg',
      shortDescription: 'Crisp bitter orange blossom and sunlit Tunisian neroli over earthy vetiver.',
      shortDesc: 'Crisp bitter orange blossom and sunlit Tunisian neroli over earthy vetiver.',
      description: 'Bottled Mediterranean clarity—breezes sweeping through coastal citrus groves where white blossoms meet warm limestone.',
      story: 'Bottled Mediterranean clarity—breezes sweeping through coastal citrus groves where white blossoms meet warm limestone.',
      notes: {
        top: 'Bitter Orange, Amalfi Lemon',
        heart: 'Tunisian Neroli, Petitgrain',
        base: 'Haitian Vetiver, Crisp Ambroxan'
      },
      intensity: 'Radiant & Crisp'
    },
    {
      id: 'spiced-saffron',
      sku: 'ATL-AM-006',
      name: 'Spiced Saffron',
      category: 'Amber Collection',
      olfactoryFamily: 'Warm and Spicy',
      collection: 'Oriental Collection',
      concentration: 'Extrait de Parfum',
      featured: false,
      stock: 9,
      status: 'published',
      price: 250,
      originalPrice: 275,
      price50: 250,
      price100: 345,
      image: 'assets/images/collection-oriental.jpg',
      shortDescription: 'Crimson saffron threads, sacred incense smoke, and rich benzoin tears.',
      shortDesc: 'Crimson saffron threads, sacred incense smoke, and rich benzoin tears.',
      description: 'An homage to ancient spice caravans—earthy, glowing, and richly textured like hand-woven raw silk.',
      story: 'An homage to ancient spice caravans—earthy, glowing, and richly textured like hand-woven raw silk.',
      notes: {
        top: 'Kashmiri Saffron, Nutmeg',
        heart: 'Frankincense Smoke, Cinnamon Bark',
        base: 'Siam Benzoin, Aged Myrrh'
      },
      intensity: 'Rich & Spiced'
    },
    {
      id: 'sylvan-moss',
      sku: 'ATL-WD-007',
      name: 'Sylvan Moss',
      category: 'Woody Collection',
      olfactoryFamily: 'Fresh',
      collection: 'Woody Collection',
      concentration: 'Eau de Parfum',
      featured: false,
      stock: 22,
      status: 'published',
      price: 210,
      originalPrice: null,
      price50: 210,
      price100: 285,
      image: 'assets/images/collection-woody.jpg',
      shortDescription: 'Crushed pine needle, rain-washed slate, and verdant oakmoss accord.',
      shortDesc: 'Crushed pine needle, rain-washed slate, and verdant oakmoss accord.',
      description: 'The unmistakable hush of an evergreen forest moments after rainfall, crisp with sap and mineral earth.',
      story: 'The unmistakable hush of an evergreen forest moments after rainfall, crisp with sap and mineral earth.',
      notes: {
        top: 'Crushed Pine Needle, Cypress',
        heart: 'Rain-Washed Slate, Clary Sage',
        base: 'Green Oakmoss, White Cedar'
      },
      intensity: 'Mineral & Botanical'
    },
    {
      id: 'iris-blanc',
      sku: 'ATL-FL-008',
      name: 'Iris Blanc',
      category: 'Floral Collection',
      olfactoryFamily: 'Floral',
      collection: 'Floral Collection',
      concentration: 'Eau de Parfum',
      featured: false,
      stock: 16,
      status: 'published',
      price: 225,
      originalPrice: null,
      price50: 225,
      price100: 305,
      image: 'assets/images/brand-story.jpg',
      shortDescription: 'Florentine orris butter, steeped white tea, and creamy Mysore sandalwood.',
      shortDesc: 'Florentine orris butter, steeped white tea, and creamy Mysore sandalwood.',
      description: 'Whisper-soft and architectural, Iris Blanc balances cool powdery roots with the serenity of warm linen.',
      story: 'Whisper-soft and architectural, Iris Blanc balances cool powdery roots with the serenity of warm linen.',
      notes: {
        top: 'White Tea, Bergamot Mist',
        heart: 'Florentine Orris Butter, Mimosa',
        base: 'Sandalwood Cream, Ambrette Seed'
      },
      intensity: 'Airy & Refined'
    }
  ];

  const SYLVAN_DISCOVERY_MOODS = {
    'All': {
      title: 'The Complete Olfactory Archive',
      copy: 'Explore our botanical extracts across floral, woody, fresh, oriental, and warm spiced compositions.'
    },
    'Floral': {
      title: 'Botanical Petals & Velvet Light',
      copy: 'Luminous blooms harvested at dawn—balancing delicate Centifolia rose and Florentine orris with soft woods.'
    },
    'Woody': {
      title: 'Ancient Canopy & Smoked Resin',
      copy: 'Grounded compositions built on aged agarwood, Atlas cedar, and forest-floor botanicals.'
    },
    'Fresh': {
      title: 'Sunlit Groves & Mineral Rain',
      copy: 'Effortless clarity through cold-pressed citrus peel, crushed cypress needles, and crisp Tunisian neroli.'
    },
    'Oriental': {
      title: 'Nocturnal Chiaroscuro',
      copy: 'Deep, lingering evening fragrances woven from night-blooming jasmine, dark vanilla, and sacred resins.'
    },
    'Warm and Spicy': {
      title: 'Saffron, Smoke & Burnished Gold',
      copy: 'Tactile, glowing compositions enriched with Kashmiri saffron threads, incense tears, and warm benzoin.'
    }
  };

  const SYLVAN_JOURNAL = [
    {
      id: 'art-of-maceration',
      category: 'Craftsmanship',
      date: 'November 2026',
      readTime: '4 min read',
      title: 'The Quiet Patience of Eighteen-Month Maceration',
      excerpt: 'Why our botanical extraits rest in darkness before meeting hand-blown crystal flacons.',
      image: 'assets/images/gallery-craft.jpg',
      body: 'True olfactory depth cannot be accelerated. At Maison Sylvan, each concentrate is blended with organic wheat spirit and rested in cool stone vaults for up to eighteen months. During this quiet hibernation, sharp top notes soften and weave into base resins—producing a seamless scent trail that unfolds slowly across hours on skin.'
    },
    {
      id: 'foraging-calabria-to-padua',
      category: 'Ingredients',
      date: 'October 2026',
      readTime: '5 min read',
      title: 'From Calabrian Groves to Our Botanical Atelier',
      excerpt: 'Tracing single-harvest bergamot, wild myrrh, and sustainably tapped resin across Europe.',
      image: 'assets/images/gallery-botanicals.jpg',
      body: 'Every Maison Sylvan composition begins with provenance. We partner with third-generation distillers who cold-press bergamot rinds within hours of harvest and steam-distill Damask roses in small copper alembics, preserving volatile floral nuances lost in industrial extraction.'
    },
    {
      id: 'architecture-of-scent',
      category: 'Spaces',
      date: 'September 2026',
      readTime: '3 min read',
      title: 'Designing Presence: Fragrance as Invisible Architecture',
      excerpt: 'How travertine, natural shadow, and botanical scent shape memory inside contemporary interiors.',
      image: 'assets/images/gallery-interior.jpg',
      body: 'Like honed limestone or raw linen, fragrance alters the emotional temperature of a room or garment. We compose with negative space in mind—leaving air between accords so each breath feels unhurried, serene, and unmistakably anchored in nature.'
    }
  ];

  function safeReadProducts() {
    try {
      const raw = window.localStorage.getItem(PRODUCTS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    } catch (err) {
      return null;
    }
  }

  function safeWriteProducts(list) {
    try {
      window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));
    } catch (err) {
      // Ignore quota errors
    }
  }

  function normalizeStatus(rawStatus) {
    const s = String(rawStatus || 'published').trim().toLowerCase();
    if (s === 'draft' || s === 'inactive') return 'draft';
    return 'published';
  }

  function inferOlfactoryFamily(category) {
    const c = String(category || '').toLowerCase();
    if (c.includes('floral')) return 'Floral';
    if (c.includes('fresh')) return 'Fresh';
    if (c.includes('amber')) return 'Warm and Spicy';
    if (c.includes('oud') || c.includes('woody')) return 'Woody';
    return 'Oriental';
  }

  function normalizeProduct(raw, existing) {
    const basePrice = Math.max(1, Number(raw.price !== undefined ? raw.price : (raw.price50 || 200)));
    const origPrice = raw.originalPrice ? Number(raw.originalPrice) : null;
    const category = String(raw.category || (existing && existing.category) || 'Signature Collection').trim();
    const shortText = String(raw.shortDescription || raw.shortDesc || (existing && (existing.shortDescription || existing.shortDesc)) || '').trim();
    const fullText = String(raw.description || raw.story || shortText || (existing && (existing.description || existing.story)) || '').trim();

    return {
      id: raw.id || (existing && existing.id) || ('product-' + Date.now()),
      sku: String(raw.sku || (existing && existing.sku) || ('ATL-' + String(Date.now()).slice(-4))).trim(),
      name: String(raw.name || '').trim(),
      category: category,
      olfactoryFamily: raw.olfactoryFamily || (existing && existing.olfactoryFamily) || inferOlfactoryFamily(category),
      collection: raw.collection || category,
      concentration: String(raw.concentration || (existing && existing.concentration) || 'Extrait de Parfum').trim(),
      featured: Boolean(raw.featured),
      stock: Math.max(0, parseInt(raw.stock !== undefined ? raw.stock : 20, 10) || 0),
      status: normalizeStatus(raw.status),
      price: basePrice,
      originalPrice: origPrice && origPrice > basePrice ? origPrice : null,
      price50: basePrice,
      price100: raw.price100 ? Number(raw.price100) : Math.round(basePrice * 1.38),
      image: raw.image || (existing && existing.image) || 'assets/images/collection-signature.jpg',
      shortDescription: shortText,
      shortDesc: shortText,
      description: fullText,
      story: fullText,
      notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {
        top: raw.noteTop || 'Bergamot, Botanical Mist',
        heart: raw.noteHeart || (category + ' Heart'),
        base: raw.noteBase || 'Warm Amber, Cedarwood'
      },
      intensity: String(raw.intensity || (existing && existing.intensity) || 'Balanced & Long-Wearing').trim()
    };
  }

  function ensureSeedProducts() {
    let list = safeReadProducts();
    if (!list) {
      list = SEED_PRODUCTS.map(function (p) { return Object.assign({}, p); });
      safeWriteProducts(list);
      return list;
    }
    // Migrate legacy status labels ('Active'/'Low Stock' -> 'published', 'Draft' -> 'draft') without overwriting custom products
    let migrated = false;
    list = list.map(function (p) {
      const nextStatus = normalizeStatus(p.status);
      if (p.status !== nextStatus || !p.shortDescription || !p.description) {
        migrated = true;
        return normalizeProduct(Object.assign({}, p, { status: nextStatus }), p);
      }
      return p;
    });
    if (migrated) {
      safeWriteProducts(list);
    }
    return list;
  }

  function getAllProducts() {
    return ensureSeedProducts();
  }

  function getPublishedProducts() {
    return getAllProducts().filter(function (p) {
      return normalizeStatus(p.status) === 'published';
    });
  }

  function getProductById(id) {
    return getAllProducts().find(function (p) { return p.id === id; });
  }

  function createProduct(payload) {
    const list = getAllProducts();
    const normalized = normalizeProduct(payload, null);
    if (!normalized.name || normalized.name.length < 2) {
      return { ok: false, error: 'Product name is required (at least 2 characters).' };
    }
    if (!normalized.category) {
      return { ok: false, error: 'Product category is required.' };
    }
    if (!normalized.price || normalized.price <= 0) {
      return { ok: false, error: 'Price must be greater than zero.' };
    }
    if (!normalized.image) {
      return { ok: false, error: 'Product image is required.' };
    }
    if (!normalized.shortDescription || !normalized.description) {
      return { ok: false, error: 'Product introduction and full description are required.' };
    }
    if (isNaN(normalized.stock) || normalized.stock < 0) {
      return { ok: false, error: 'Stock must be a valid non-negative number.' };
    }
    list.unshift(normalized);
    safeWriteProducts(list);
    syncDataRef();
    return { ok: true, product: normalized };
  }

  function updateProduct(productId, payload) {
    const list = getAllProducts();
    const idx = list.findIndex(function (p) { return p.id === productId; });
    if (idx === -1) return { ok: false, error: 'Product not found.' };

    const updated = normalizeProduct(Object.assign({}, list[idx], payload, { id: productId }), list[idx]);
    if (!updated.name || updated.name.length < 2) {
      return { ok: false, error: 'Product name is required.' };
    }
    if (!updated.price || updated.price <= 0) {
      return { ok: false, error: 'Price must be greater than zero.' };
    }
    if (!updated.shortDescription) {
      return { ok: false, error: 'Product description is required.' };
    }
    list[idx] = updated;
    safeWriteProducts(list);
    syncDataRef();
    return { ok: true, product: updated };
  }

  function deleteProduct(productId) {
    const list = getAllProducts();
    const target = list.find(function (p) { return p.id === productId; });
    if (!target) return { ok: false, error: 'Product not found.' };
    const next = list.filter(function (p) { return p.id !== productId; });
    safeWriteProducts(next);
    if (target.image && target.image.indexOf('idb://') === 0 && window.SYLVAN_MEDIA) {
      window.SYLVAN_MEDIA.deleteImage(target.image);
    }
    syncDataRef();
    return { ok: true };
  }

  function createProductCardHTML(product, options) {
    const opts = options || {};
    const colClass = opts.colClass || 'col-12 col-sm-6 col-lg-3';
    const showQuickView = Boolean(opts.showQuickView);
    const bagLabel = opts.bagLabel || 'Add to Cart';
    const unitPrice = product.price || product.price50;
    const wishActive = window.SYLVAN_AUTH && window.SYLVAN_AUTH.isWishlisted(product.id);
    const hasDiscount = product.originalPrice && product.originalPrice > unitPrice;
    const discountPct = hasDiscount ? Math.round(((product.originalPrice - unitPrice) / product.originalPrice) * 100) : 0;
    const originalMarkup = hasDiscount
      ? `<span class="small text-muted text-decoration-line-through me-1">$${product.originalPrice}</span>`
      : '';
    const discountBadge = hasDiscount && discountPct > 0
      ? `<span class="product-discount-badge">-${discountPct}%</span>`
      : '';
    const quickViewBtn = showQuickView
      ? `<button type="button" class="product-quickview-btn js-view-product" data-product-id="${product.id}" aria-label="Quick view ${product.name}"><i class="bi bi-eye"></i><span>Quick View</span></button>`
      : '';
    const imgAttrs = buildImageAttributes(product.image, product.name + ' — ' + product.category, '');
    const detailsHref = getBasePath() + 'pages/product-details.html?id=' + encodeURIComponent(product.id);
    const shortIntro = product.shortDescription || product.shortDesc || '';

    return `
      <div class="${colClass} filter-fade-in">
        <article class="product-card" data-product-id="${product.id}">
          <div class="product-media">
            <img ${imgAttrs} loading="lazy">
            <span class="product-family-tag">${product.category}</span>
            ${discountBadge}
            <button type="button" class="product-wishlist-btn js-toggle-wishlist ${wishActive ? 'is-wishlisted' : ''}" data-product-id="${product.id}" aria-label="Save ${product.name} to wishlist" aria-pressed="${wishActive}">
              <i class="bi ${wishActive ? 'bi-heart-fill' : 'bi-heart'}"></i>
            </button>
            ${quickViewBtn}
            <span class="product-concentration">${product.concentration}</span>
          </div>
          <div class="product-body">
            <div class="product-header-row">
              <h3 class="product-title">${product.name}</h3>
              <span class="product-price">${originalMarkup}$${unitPrice}</span>
            </div>
            <p class="product-notes-line">${product.collection || product.category}</p>
            <p class="product-desc">${shortIntro}</p>
            <div class="product-actions">
              <a href="${detailsHref}" class="btn-luxury btn-luxury-outline btn-sm-luxury text-center" aria-label="View details for ${product.name}">
                <span>View Details</span>
              </a>
              <button type="button" class="btn-luxury btn-sm-luxury js-add-to-cart" data-product-id="${product.id}" data-size="50ml" aria-label="Add ${product.name} to bag">
                <span>${bagLabel}</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function renderProductCards(targetEl, productsList, options) {
    const el = targetEl && targetEl.jquery ? targetEl[0] : targetEl;
    if (!el) return;
    const list = Array.isArray(productsList) ? productsList : getPublishedProducts();
    if (!list.length) {
      el.innerHTML = '<div class="col-12 text-center py-5"><p class="text-muted mb-0">No published fragrances match your selection.</p></div>';
      return;
    }
    el.innerHTML = list.map(function (product) {
      return createProductCardHTML(product, options);
    }).join('');
    if (window.SYLVAN_MEDIA) {
      window.SYLVAN_MEDIA.hydrateImages(el, getBasePath() + 'assets/images/collection-signature.jpg');
    }
  }

  function syncDataRef() {
    if (window.SYLVAN_DATA) {
      window.SYLVAN_DATA.products = getPublishedProducts();
      window.SYLVAN_DATA.allProducts = getAllProducts();
    }
    if (typeof window.CustomEvent === 'function') {
      document.dispatchEvent(new window.CustomEvent('sylvan:productsUpdated'));
    }
  }

  ensureSeedProducts();

  window.SYLVAN_DATA = {
    PRODUCTS_KEY: PRODUCTS_KEY,
    PRODUCT_CATEGORIES: PRODUCT_CATEGORIES,
    collections: SYLVAN_COLLECTIONS,
    products: getPublishedProducts(),
    allProducts: getAllProducts(),
    moods: SYLVAN_DISCOVERY_MOODS,
    journal: SYLVAN_JOURNAL,
    resolveAsset: resolveAsset,
    buildImageAttributes: buildImageAttributes,
    createProductCardHTML: createProductCardHTML,
    renderProductCards: renderProductCards,
    getAllProducts: getAllProducts,
    getPublishedProducts: getPublishedProducts,
    getPublicProducts: getPublishedProducts,
    getProductById: getProductById,
    createProduct: createProduct,
    updateProduct: updateProduct,
    deleteProduct: deleteProduct
  };
})(window);
