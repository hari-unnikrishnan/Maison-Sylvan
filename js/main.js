/* ==========================================================================
   MAISON SYLVAN — Core Interactive Experience (Vanilla JS + jQuery)
   ========================================================================== */

(function (window, $) {
  'use strict';

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    $('#scrollProgressBar').css('width', progress + '%');

    const $header = $('#siteHeader');
    if ($header.length && !$header.hasClass('always-solid')) {
      $header.toggleClass('is-scrolled', scrollTop > 40);
    }
  }

  let featuredActiveFilter = 'All';
  let featuredScrollRevealed = false;

  function renderFeaturedFilterPills(products) {
    const $pillsWrap = $('#featuredFilterPills');
    if (!$pillsWrap.length) return;

    const categoryCounts = {};
    const orderedKeys = [];
    products.forEach(function (p) {
      const keys = [];
      if (p.category) keys.push(p.category);
      if (p.collection && keys.indexOf(p.collection) === -1) keys.push(p.collection);
      keys.forEach(function (k) {
        if (!categoryCounts[k]) {
          categoryCounts[k] = 0;
          orderedKeys.push(k);
        }
        categoryCounts[k] += 1;
      });
    });

    if (featuredActiveFilter !== 'All' && !categoryCounts[featuredActiveFilter]) {
      featuredActiveFilter = 'All';
    }

    const pillsHtml = [
      `<button type="button" class="featured-filter-pill ${featuredActiveFilter === 'All' ? 'active' : ''}" data-filter="All" role="tab" aria-selected="${featuredActiveFilter === 'All'}">All Fragrances <span class="featured-pill-count">${products.length}</span></button>`
    ].concat(orderedKeys.map(function (key) {
      const isActive = featuredActiveFilter === key;
      const shortLabel = key.replace(/\s+Collection$/i, '');
      return `<button type="button" class="featured-filter-pill ${isActive ? 'active' : ''}" data-filter="${key}" role="tab" aria-selected="${isActive}">${shortLabel} <span class="featured-pill-count">${categoryCounts[key]}</span></button>`;
    })).join('');

    $pillsWrap.html(pillsHtml);
  }

  function animateFeaturedCards(isInteractiveUpdate) {
    const cards = document.querySelectorAll('#featuredProductsGrid .product-card');
    if (!cards.length || typeof window.gsap === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (isInteractiveUpdate || featuredScrollRevealed) {
      window.gsap.fromTo(
        cards,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.055, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
      return;
    }

    if (typeof window.ScrollTrigger !== 'undefined') {
      featuredScrollRevealed = true;
      window.gsap.fromTo(
        cards,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#featuredProductsGrid',
            start: 'top 86%',
            once: true
          }
        }
      );
    }
  }

  function renderFeaturedProducts(isInteractiveUpdate) {
    const $grid = $('#featuredProductsGrid');
    if (!$grid.length || !window.SYLVAN_DATA) return;

    const rawPublic = window.SYLVAN_DATA.getPublishedProducts ? window.SYLVAN_DATA.getPublishedProducts() : window.SYLVAN_DATA.products;
    // Deduplicate by id to guarantee no duplicate perfume cards
    const seenIds = Object.create(null);
    const uniquePublic = rawPublic.filter(function (p) {
      if (!p || !p.id || seenIds[p.id]) return false;
      seenIds[p.id] = true;
      return true;
    });

    renderFeaturedFilterPills(uniquePublic);

    const sortMode = $('#featuredSortSelect').val() || 'featured';
    const filtered = featuredActiveFilter === 'All'
      ? uniquePublic.slice()
      : uniquePublic.filter(function (p) {
          return p.category === featuredActiveFilter || p.collection === featuredActiveFilter;
        });

    if (sortMode === 'price-asc') {
      filtered.sort(function (a, b) { return (a.price || a.price50) - (b.price || b.price50); });
    } else if (sortMode === 'price-desc') {
      filtered.sort(function (a, b) { return (b.price || b.price50) - (a.price || a.price50); });
    } else if (sortMode === 'newest') {
      filtered.reverse();
    } else {
      filtered.sort(function (a, b) { return Number(Boolean(b.featured)) - Number(Boolean(a.featured)); });
    }

    const toShow = filtered.slice(0, 12);
    $('#featuredCountLabel').text('Showing ' + toShow.length + ' of ' + filtered.length + ' Fragrance' + (filtered.length === 1 ? '' : 's'));

    window.SYLVAN_DATA.renderProductCards($grid, toShow, {
      colClass: 'col-6 col-md-4 col-lg-3',
      showQuickView: true,
      bagLabel: 'Add to Bag'
    });

    animateFeaturedCards(Boolean(isInteractiveUpdate));
  }

  function renderDiscovery(category) {
    const $grid = $('#discoveryGrid');
    if (!$grid.length || !window.SYLVAN_DATA) return;

    const publicProds = window.SYLVAN_DATA.getPublishedProducts ? window.SYLVAN_DATA.getPublishedProducts() : window.SYLVAN_DATA.products;
    const chosen = category || 'All';
    const filtered = chosen === 'All'
      ? publicProds.slice(0, 4)
      : publicProds.filter(function (p) { return p.olfactoryFamily === chosen || p.category === chosen; });

    const mood = window.SYLVAN_DATA.moods[chosen] || window.SYLVAN_DATA.moods['All'];
    $('#discoveryMoodTitle').text(mood.title);
    $('#discoveryMoodCopy').text(mood.copy);

    $grid.fadeOut(160, function () {
      window.SYLVAN_DATA.renderProductCards($grid, filtered);
      $grid.fadeIn(260);
    });
  }

  function openProductModal(productId) {
    const prod = window.SYLVAN_DATA.getProductById(productId);
    if (!prod) return;

    $('#modalProductImg').attr({
      src: window.SYLVAN_DATA.resolveAsset(prod.image),
      alt: prod.name
    });
    if (window.SYLVAN_MEDIA && prod.image && prod.image.indexOf('idb://') === 0) {
      window.SYLVAN_MEDIA.getImageUrl(prod.image).then(function (url) {
        if (url) $('#modalProductImg').attr('src', url);
      });
    }
    $('#modalProductCollection').text(prod.category + ' · ' + prod.concentration);
    $('#modalProductTitle').text(prod.name);
    $('#modalProductCategory').text((prod.olfactoryFamily || prod.category) + ' · ' + (prod.stock > 0 ? prod.stock + ' in stock' : 'Out of stock'));
    $('#modalProductStory').text(prod.description || prod.story);
    $('#modalNoteTop').text(prod.notes.top);
    $('#modalNoteHeart').text(prod.notes.heart);
    $('#modalNoteBase').text(prod.notes.base);

    // Default size 50ml
    $('.js-modal-size').removeClass('active').filter('[data-size="50ml"]').addClass('active');
    $('#modalProductPrice').text('$' + (prod.price || prod.price50));
    $('#modalAddToCartBtn').data('product-id', prod.id).data('size', '50ml');

    const modalEl = document.getElementById('productDetailModal');
    if (modalEl && window.bootstrap) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  function renderSearchResults(query) {
    const $results = $('#searchResultsContainer');
    if (!$results.length || !window.SYLVAN_DATA) return;

    const term = $.trim(query || '').toLowerCase();
    const matches = window.SYLVAN_DATA.products.filter(function (p) {
      if (!term) return true;
      return (
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.collection.toLowerCase().includes(term) ||
        p.notes.top.toLowerCase().includes(term) ||
        p.notes.heart.toLowerCase().includes(term) ||
        p.notes.base.toLowerCase().includes(term)
      );
    });

    if (!matches.length) {
      $results.html(`
        <div class="col-12 text-center py-4">
          <p class="text-ivory-muted mb-0">No fragrances matched "<strong>${$('<div>').text(query).html()}</strong>". Try searching for Oud, Rose, Saffron, Floral, or Woody.</p>
        </div>
      `);
      return;
    }

    const html = matches.slice(0, 6).map(function (p) {
      const imgAttrs = window.SYLVAN_DATA.buildImageAttributes(p.image, p.name, 'object-fit-cover flex-shrink-0');
      return `
        <div class="col-12 col-md-6">
          <div class="search-result-card">
            <img ${imgAttrs} width="64" height="84">
            <div class="flex-grow-1 min-w-0">
              <div class="d-flex justify-content-between align-items-baseline gap-2">
                <h5 class="font-serif fs-4 text-white mb-0 text-truncate">${p.name}</h5>
                <span class="text-gold small fw-semibold">$${p.price || p.price50}</span>
              </div>
              <p class="small text-ivory-muted mb-2 text-truncate">${p.category} &middot; ${p.notes.heart}</p>
              <div class="d-flex gap-3">
                <a href="${window.SYLVAN_DATA.resolveAsset('pages/product-details.html?id=' + encodeURIComponent(p.id))}" class="btn btn-link p-0 text-uppercase small text-white text-decoration-underline">Inspect</a>
                <button type="button" class="btn btn-link p-0 text-uppercase small text-gold text-decoration-underline js-add-to-cart" data-product-id="${p.id}" data-size="50ml">Add to Bag</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    $results.html(html);
    if (window.SYLVAN_MEDIA) {
      window.SYLVAN_MEDIA.hydrateImages($results[0], window.SYLVAN_DATA.resolveAsset('assets/images/collection-signature.jpg'));
    }
  }

  function initHorizontalGallery() {
    const viewport = document.getElementById('galleryViewport');
    if (!viewport) return;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    viewport.addEventListener('mousedown', function (e) {
      isDown = true;
      viewport.classList.add('is-dragging');
      startX = e.pageX - viewport.offsetLeft;
      scrollLeft = viewport.scrollLeft;
    });

    window.addEventListener('mouseup', function () {
      isDown = false;
      viewport.classList.remove('is-dragging');
    });

    viewport.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - viewport.offsetLeft;
      const walk = (x - startX) * 1.4;
      viewport.scrollLeft = scrollLeft - walk;
    });

    $('#galleryPrevBtn').on('click', function () {
      viewport.scrollBy({ left: -380, behavior: 'smooth' });
    });

    $('#galleryNextBtn').on('click', function () {
      viewport.scrollBy({ left: 380, behavior: 'smooth' });
    });
  }

  function initCatalogPage() {
    const $catalogGrid = $('#catalogProductsGrid');
    if (!$catalogGrid.length || !window.SYLVAN_DATA) return;

    function applyCatalogFilters() {
      const cat = $('#catalogCategoryFilter').val() || 'All';
      const col = $('#catalogCollectionFilter').val() || 'All';
      const sort = $('#catalogSortSelect').val() || 'featured';
      const query = $.trim($('#catalogSearchInput').val() || '').toLowerCase();

      const publicList = window.SYLVAN_DATA.getPublishedProducts ? window.SYLVAN_DATA.getPublishedProducts() : window.SYLVAN_DATA.products;
      let list = publicList.filter(function (p) {
        const matchCat = cat === 'All' || p.olfactoryFamily === cat || p.category === cat;
        const matchCol = col === 'All' || p.collection === col || p.category === col;
        const shortTxt = p.shortDescription || p.shortDesc || '';
        const matchQuery = !query || p.name.toLowerCase().includes(query) || shortTxt.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
        return matchCat && matchCol && matchQuery;
      });

      if (sort === 'price-asc') {
        list.sort(function (a, b) { return (a.price || a.price50) - (b.price || b.price50); });
      } else if (sort === 'price-desc') {
        list.sort(function (a, b) { return (b.price || b.price50) - (a.price || a.price50); });
      } else if (sort === 'name-asc') {
        list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      }

      $('#catalogCountLabel').text(list.length + ' Fragrance' + (list.length === 1 ? '' : 's'));
      window.SYLVAN_DATA.renderProductCards($catalogGrid, list);
    }

    // Check URL query param for initial collection or category
    const params = new URLSearchParams(window.location.search);
    const paramCol = params.get('collection');
    const paramCat = params.get('category');
    if (paramCol) $('#catalogCollectionFilter').val(paramCol);
    if (paramCat) $('#catalogCategoryFilter').val(paramCat);

    $('#catalogCategoryFilter, #catalogCollectionFilter, #catalogSortSelect').on('change', applyCatalogFilters);
    $('#catalogSearchInput').on('input', applyCatalogFilters);
    $('#catalogResetBtn').on('click', function () {
      $('#catalogCategoryFilter').val('All');
      $('#catalogCollectionFilter').val('All');
      $('#catalogSortSelect').val('featured');
      $('#catalogSearchInput').val('');
      applyCatalogFilters();
    });

    applyCatalogFilters();
    document.addEventListener('sylvan:productsUpdated', applyCatalogFilters);
  }

  function initCollectionsPage() {
    const $grid = $('#collectionsProductsGrid');
    if (!$grid.length || !window.SYLVAN_DATA) return;

    function renderCollectionsCatalog() {
      const activeCat = $('.js-col-filter.active').data('category') || 'All';
      const query = $.trim($('#collectionsSearchInput').val() || '').toLowerCase();
      const sort = $('#collectionsSortSelect').val() || 'featured';

      let list = window.SYLVAN_DATA.getPublishedProducts().filter(function (p) {
        const matchCat = activeCat === 'All' || p.category === activeCat || p.collection === activeCat;
        const shortTxt = p.shortDescription || p.shortDesc || '';
        const matchQuery = !query || p.name.toLowerCase().includes(query) || shortTxt.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
        return matchCat && matchQuery;
      });

      if (sort === 'price-asc') {
        list.sort(function (a, b) { return (a.price || a.price50) - (b.price || b.price50); });
      } else if (sort === 'price-desc') {
        list.sort(function (a, b) { return (b.price || b.price50) - (a.price || a.price50); });
      }

      $('#collectionsCountLabel').text(list.length + ' Published Fragrance' + (list.length === 1 ? '' : 's'));
      window.SYLVAN_DATA.renderProductCards($grid, list);
    }

    $(document).on('click', '.js-col-filter', function () {
      $('.js-col-filter').removeClass('active');
      $(this).addClass('active');
      renderCollectionsCatalog();
    });

    $('#collectionsSearchInput').on('input', renderCollectionsCatalog);
    $('#collectionsSortSelect').on('change', renderCollectionsCatalog);
    document.addEventListener('sylvan:productsUpdated', renderCollectionsCatalog);

    renderCollectionsCatalog();
  }

  function initProductDetailsPage() {
    const $container = $('#productDetailsContainer');
    if (!$container.length || !window.SYLVAN_DATA) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const allPublished = window.SYLVAN_DATA.getPublishedProducts();
    const product = (id && window.SYLVAN_DATA.getProductById(id)) || allPublished[0];

    if (!product) {
      $container.html('<div class="text-center py-5"><h2>Fragrance Not Found</h2><a href="collections.html" class="btn-luxury mt-3"><span>Return to Collections</span></a></div>');
      return;
    }

    $('#pdBreadcrumbName').text(product.name);
    const unitPrice = product.price || product.price50;
    const origPrice = product.originalPrice && product.originalPrice > unitPrice
      ? `<span class="fs-4 text-muted text-decoration-line-through me-2">$${product.originalPrice}</span>`
      : '';
    const wishActive = window.SYLVAN_AUTH && window.SYLVAN_AUTH.isWishlisted(product.id);
    const inStock = product.stock > 0;
    const imgAttrs = window.SYLVAN_DATA.buildImageAttributes(product.image, product.name, 'w-100 h-100 object-fit-cover border');

    $container.html(`
      <div class="row g-5 align-items-center">
        <div class="col-lg-6">
          <div class="story-image-frame bg-cream">
            <img ${imgAttrs}>
          </div>
        </div>
        <div class="col-lg-6">
          <span class="eyebrow mb-2">${product.category}</span>
          <h1 class="section-title mb-2">${product.name}</h1>
          <div class="d-flex align-items-center gap-3 mb-3">
            <span class="small text-muted text-uppercase">SKU: ${product.sku || 'N/A'}</span>
            <span class="status-badge ${inStock ? 'status-badge--active' : 'status-badge--cancelled'}">
              ${inStock ? 'In Stock (' + product.stock + ' available)' : 'Out of Stock'}
            </span>
          </div>

          <div class="mb-4">
            ${origPrice}<span id="pdLivePrice" class="font-serif display-5 text-forest">$${unitPrice}</span>
          </div>

          <p class="section-lead mb-4">${product.description || product.story || product.shortDescription}</p>

          <div class="border-top border-bottom py-3 mb-4 small">
            <div class="mb-2"><strong class="text-uppercase">Top Notes:</strong> ${product.notes ? product.notes.top : 'Bergamot'}</div>
            <div class="mb-2"><strong class="text-uppercase">Heart Notes:</strong> ${product.notes ? product.notes.heart : product.category}</div>
            <div><strong class="text-uppercase">Base Notes:</strong> ${product.notes ? product.notes.base : 'Amber, Cedarwood'}</div>
          </div>

          <div class="row g-3 align-items-end mb-4">
            <div class="col-sm-6">
              <span class="d-block small text-uppercase text-muted mb-2">Flacon Size</span>
              <div class="d-flex gap-2">
                <button type="button" class="size-option-btn js-pd-size active" data-size="50ml">50 ml</button>
                <button type="button" class="size-option-btn js-pd-size" data-size="100ml">100 ml</button>
              </div>
            </div>
            <div class="col-sm-6">
              <span class="d-block small text-uppercase text-muted mb-2">Quantity</span>
              <div class="cart-qty-control">
                <button type="button" id="pdQtyDec" class="cart-qty-btn" aria-label="Decrease quantity">&minus;</button>
                <span id="pdQtyVal" class="cart-qty-value">1</span>
                <button type="button" id="pdQtyInc" class="cart-qty-btn" aria-label="Increase quantity">&plus;</button>
              </div>
            </div>
          </div>

          <div class="d-flex flex-wrap gap-3">
            <button type="button" id="pdAddToCartBtn" class="btn-luxury flex-grow-1" ${!inStock ? 'disabled' : ''}>
              <span>Add to Cart</span>
            </button>
            <button type="button" class="btn-luxury btn-luxury-outline js-toggle-wishlist ${wishActive ? 'is-wishlisted' : ''}" data-product-id="${product.id}">
              <i class="bi ${wishActive ? 'bi-heart-fill' : 'bi-heart'}"></i>
              <span>Wishlist</span>
            </button>
          </div>
        </div>
      </div>
    `);

    if (window.SYLVAN_MEDIA) {
      window.SYLVAN_MEDIA.hydrateImages($container[0], '../assets/images/collection-signature.jpg');
    }

    let selectedSize = '50ml';
    let selectedQty = 1;

    $(document).on('click', '.js-pd-size', function () {
      selectedSize = $(this).data('size');
      $('.js-pd-size').removeClass('active');
      $(this).addClass('active');
      const price = selectedSize === '100ml' ? (product.price100 || Math.round(unitPrice * 1.38)) : unitPrice;
      $('#pdLivePrice').text('$' + price);
    });

    $('#pdQtyInc').on('click', function () {
      selectedQty = Math.min(Math.max(1, product.stock || 10), selectedQty + 1);
      $('#pdQtyVal').text(selectedQty);
    });

    $('#pdQtyDec').on('click', function () {
      selectedQty = Math.max(1, selectedQty - 1);
      $('#pdQtyVal').text(selectedQty);
    });

    $('#pdAddToCartBtn').on('click', function () {
      if (window.SYLVAN_CART) {
        window.SYLVAN_CART.addItem(product.id, selectedSize, selectedQty);
      }
    });
  }

  function initJournalPage() {
    const $journalGrid = $('#journalArticlesGrid');
    if (!$journalGrid.length || !window.SYLVAN_DATA) return;

    function renderJournal(filterCat) {
      const articles = filterCat === 'All'
        ? window.SYLVAN_DATA.journal
        : window.SYLVAN_DATA.journal.filter(function (a) { return a.category === filterCat; });

      const html = articles.map(function (art) {
        return `
          <div class="col-12 col-md-4 filter-fade-in">
            <article class="collection-card h-100">
              <div class="collection-media" style="aspect-ratio: 4/3;">
                <img src="${window.SYLVAN_DATA.resolveAsset(art.image)}" alt="${art.title}" loading="lazy">
                <span class="collection-index">${art.category}</span>
              </div>
              <div class="collection-body">
                <p class="small text-uppercase tracking-wide text-muted mb-2">${art.date} &middot; ${art.readTime}</p>
                <h3 class="collection-title fs-3">${art.title}</h3>
                <p class="collection-desc">${art.excerpt}</p>
                <button type="button" class="btn btn-link p-0 text-start link-arrow js-read-journal" data-journal-id="${art.id}">
                  <span>Read Essay</span> <i class="bi bi-arrow-right"></i>
                </button>
              </div>
            </article>
          </div>
        `;
      }).join('');

      $journalGrid.html(html);
    }

    renderJournal('All');

    $(document).on('click', '.js-journal-filter', function () {
      $('.js-journal-filter').removeClass('active');
      $(this).addClass('active');
      renderJournal($(this).data('category'));
    });

    $(document).on('click', '.js-read-journal', function () {
      const id = $(this).data('journal-id');
      const art = window.SYLVAN_DATA.journal.find(function (a) { return a.id === id; });
      if (!art) return;
      $('#journalModalImg').attr('src', window.SYLVAN_DATA.resolveAsset(art.image));
      $('#journalModalMeta').text(art.category + ' · ' + art.date + ' · ' + art.readTime);
      $('#journalModalTitle').text(art.title);
      $('#journalModalBody').text(art.body);
      const modalEl = document.getElementById('journalReaderModal');
      if (modalEl && window.bootstrap) {
        window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });
  }

  $(function () {
    updateScrollUI();
    $(window).on('scroll', updateScrollUI);

    renderFeaturedProducts();
    renderDiscovery('Floral');
    initHorizontalGallery();
    initCatalogPage();
    initCollectionsPage();
    initProductDetailsPage();
    initJournalPage();

    document.addEventListener('sylvan:productsUpdated', function () {
      renderFeaturedProducts(true);
      const activeDiscovery = $('.js-discovery-pill.active').data('category') || 'Floral';
      renderDiscovery(activeDiscovery);
    });

    // Featured Fragrances Filters & Sort
    $(document).on('click', '.featured-filter-pill', function () {
      const nextFilter = $(this).data('filter') || 'All';
      if (nextFilter === featuredActiveFilter) return;
      featuredActiveFilter = nextFilter;
      renderFeaturedProducts(true);
    });

    $('#featuredSortSelect').on('change', function () {
      renderFeaturedProducts(true);
    });

    // Mobile Menu Drawer
    $('#mobileMenuOpen').on('click', function () {
      $('#mobileNavDrawer').addClass('is-open').attr('aria-hidden', 'false');
      $(this).attr('aria-expanded', 'true');
      $('body').css('overflow', 'hidden');
    });

    function closeMobileNav() {
      $('#mobileNavDrawer').removeClass('is-open').attr('aria-hidden', 'true');
      $('#mobileMenuOpen').attr('aria-expanded', 'false');
      $('body').css('overflow', '');
    }

    $('#mobileMenuClose, .mobile-nav-links a, #mobileNavDrawer [data-bs-toggle="modal"]').on('click', closeMobileNav);

    // Search Overlay
    function openSearch() {
      $('#searchOverlay').addClass('is-open').attr('aria-hidden', 'false');
      renderSearchResults('');
      window.setTimeout(function () { $('#searchOverlayInput').trigger('focus'); }, 150);
    }

    function closeSearch() {
      $('#searchOverlay').removeClass('is-open').attr('aria-hidden', 'true');
    }

    $('#searchOpenBtn, #mobileSearchBtn').on('click', function () {
      closeMobileNav();
      openSearch();
    });
    $('#searchCloseBtn').on('click', closeSearch);
    $('#searchOverlayInput').on('input', function () {
      renderSearchResults($(this).val());
    });

    $(document).on('keydown', function (e) {
      if (e.key === 'Escape') {
        closeSearch();
        closeMobileNav();
      }
    });

    // Product Detail Modal Triggers
    $(document).on('click', '.js-view-product', function () {
      openProductModal($(this).data('product-id'));
    });

    $(document).on('click', '.js-search-view', function () {
      const id = $(this).data('product-id');
      closeSearch();
      openProductModal(id);
    });

    $(document).on('click', '.js-modal-size', function () {
      const chosenSize = $(this).data('size');
      const prodId = $('#modalAddToCartBtn').data('product-id');
      const prod = window.SYLVAN_DATA.getProductById(prodId);
      if (!prod) return;

      $('.js-modal-size').removeClass('active');
      $(this).addClass('active');
      const price = chosenSize === '100ml' ? prod.price100 : prod.price50;
      $('#modalProductPrice').text('$' + price);
      $('#modalAddToCartBtn').data('size', chosenSize);
    });

    $('#modalAddToCartBtn').on('click', function () {
      const id = $(this).data('product-id');
      const size = $(this).data('size') || '50ml';
      window.SYLVAN_CART.addItem(id, size, 1);
      const modalEl = document.getElementById('productDetailModal');
      if (modalEl && window.bootstrap) {
        window.bootstrap.Modal.getInstance(modalEl).hide();
      }
    });

    // Discovery Category Pills
    $('.js-discovery-pill').on('click', function () {
      const category = $(this).data('category');
      $('.js-discovery-pill').removeClass('active').attr('aria-pressed', 'false');
      $(this).addClass('active').attr('aria-pressed', 'true');
      renderDiscovery(category);
    });

    // Newsletter Validation
    $('#newsletterForm').on('submit', function (e) {
      e.preventDefault();
      const email = $.trim($('#newsletterEmail').val());
      const $feedback = $('#newsletterFeedback');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      $feedback.removeClass('is-success is-error');
      if (!emailPattern.test(email)) {
        $feedback
          .addClass('is-error')
          .text('Please enter a valid email address to receive private atelier dispatches.');
        $('#newsletterEmail').trigger('focus');
        return;
      }

      $feedback
        .addClass('is-success')
        .text('Thank you. Your invitation to the Maison Sylvan Private Circle is registered (demo preview).');
      this.reset();
    });

    // Contact Form Validation (pages/contact.html)
    $('#contactInquiryForm').on('submit', function (e) {
      e.preventDefault();
      const name = $.trim($('#contactName').val());
      const email = $.trim($('#contactEmail').val());
      const message = $.trim($('#contactMessage').val());
      const $feedback = $('#contactFeedback');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      $feedback.removeClass('is-success is-error');
      if (name.length < 2 || !emailPattern.test(email) || message.length < 10) {
        $feedback
          .addClass('is-error')
          .text('Please complete your name, a valid email address, and a brief consultation note.');
        return;
      }

      $feedback
        .addClass('is-success')
        .text('Your private consultation request has been noted (frontend demo — no message was transmitted).');
      this.reset();
    });

    // Maison Sylvan Chat Widget Controls
    let chatCloseTimer = null;

    function updateChatTime() {
      const timeEl = document.getElementById('currentTime');
      if (!timeEl) return;
      const now = new Date();
      timeEl.textContent = now.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }

    window.toggleChat = function () {
      const widget = document.getElementById('chatWidget');
      const toggle = document.querySelector('.chat-toggle');
      if (!widget) return;

      const isClosed = widget.style.display === 'none' || !widget.classList.contains('is-open');
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.clearTimeout(chatCloseTimer);

      if (isClosed) {
        updateChatTime();
        widget.style.display = 'block';
        void widget.offsetHeight;
        widget.classList.add('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
        const closeBtn = widget.querySelector('.chat-header button');
        if (closeBtn) closeBtn.focus();
      } else {
        widget.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        if (prefersReduced) {
          widget.style.display = 'none';
        } else {
          chatCloseTimer = window.setTimeout(function () {
            if (!widget.classList.contains('is-open')) {
              widget.style.display = 'none';
            }
          }, 300);
        }
        if (toggle) toggle.focus();
      }
    };

    updateChatTime();
    window.setInterval(updateChatTime, 30000);

    $(document).on('keydown', '.chat-toggle', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.toggleChat();
      }
    });

    $(document).on('keydown', function (e) {
      if (e.key === 'Escape') {
        const widget = document.getElementById('chatWidget');
        if (widget && widget.classList.contains('is-open')) {
          window.toggleChat();
        }
      }
    });
  });
})(window, jQuery);
