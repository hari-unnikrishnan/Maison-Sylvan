/* ==========================================================================
   MAISON SYLVAN — Customer & Admin Dashboard Controller
   ========================================================================== */

(function (window, $) {
  'use strict';

  const PAGE_SIZE = 5;
  let activeTab = 'overview';
  let adminProdPage = 1;
  let editingProductId = null;
  let pendingImageRef = null;
  let pendingImagePreviewUrl = null;
  let pendingDeleteProductId = null;

  function escapeHtml(text) {
    return $('<div>').text(text || '').html();
  }

  function formatStatusBadge(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'delivered' || s === 'published' || s === 'active') {
      return '<span class="status-badge status-badge--active">' + escapeHtml(status) + '</span>';
    }
    if (s === 'cancelled' || s === 'draft') {
      return '<span class="status-badge status-badge--cancelled">' + escapeHtml(status) + '</span>';
    }
    return '<span class="status-badge status-badge--low">' + escapeHtml(status) + '</span>';
  }

  function ensureDeleteConfirmModal() {
    if ($('#deleteProductConfirmModal').length) return;
    $('body').append(`
      <div class="modal fade luxury-modal" id="deleteProductConfirmModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content p-4">
            <div class="modal-header border-0 px-0 pt-0">
              <div>
                <span class="demo-badge mb-2">Confirm Action</span>
                <h4 class="font-serif fs-2 mb-0">Delete Fragrance?</h4>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body px-0">
              <p class="small text-muted mb-0">
                Are you sure you want to remove <strong id="deleteProductTargetName">this product</strong>? It will immediately disappear from the public Collections and catalog pages.
              </p>
            </div>
            <div class="modal-footer border-0 px-0 pb-0 d-flex gap-2 justify-content-end">
              <button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury" data-bs-dismiss="modal"><span>Cancel</span></button>
              <button type="button" id="confirmDeleteProductBtn" class="btn-luxury btn-sm-luxury" style="background-color:#9e2a2b;border-color:#9e2a2b;"><span>Delete Product</span></button>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  function renderSidebarUser(user) {
    const initials = (user.fullName || 'M').split(' ').map(function (s) { return s.charAt(0); }).slice(0, 2).join('').toUpperCase();
    const avatarHtml = user.avatar
      ? `<img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.fullName)}">`
      : `<span>${escapeHtml(initials)}</span>`;

    $('#dashSidebarAvatar').html(avatarHtml);
    $('#dashSidebarName').text(user.fullName);
    $('#dashSidebarRole').text(user.role);
    $('#dashSidebarEmail').text(user.email);

    if (user.role === 'ADMIN') {
      $('.js-admin-only').removeClass('d-none');
    } else {
      $('.js-admin-only').addClass('d-none');
    }
  }

  function renderOverview(user) {
    const isAdmin = user.role === 'ADMIN';
    const orders = isAdmin ? window.SYLVAN_ORDERS.getAllOrders() : window.SYLVAN_ORDERS.getOrdersForUser(user);
    const pendingCount = orders.filter(function (o) {
      return o.status !== 'Delivered' && o.status !== 'Cancelled';
    }).length;
    const completedCount = orders.filter(function (o) {
      return o.status === 'Delivered';
    }).length;
    const allProducts = window.SYLVAN_DATA.getAllProducts();
    const publishedCount = window.SYLVAN_DATA.getPublishedProducts().length;

    const recentOrdersRows = orders.slice(0, 4).map(function (o) {
      return `
        <tr>
          <td class="fw-semibold">${escapeHtml(o.orderId)}</td>
          <td>${escapeHtml(o.placedDateText)}</td>
          <td>${escapeHtml(o.customer.name)}</td>
          <td>$${Number(o.total).toLocaleString('en-US')}</td>
          <td>${formatStatusBadge(o.status)}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="5" class="text-center text-muted py-3">No orders placed yet.</td></tr>';

    const wishCount = window.SYLVAN_AUTH.getWishlistIds().length;
    const cartCount = window.SYLVAN_CART.loadCart().reduce(function (s, i) { return s + i.qty; }, 0);

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span class="eyebrow mb-2">${isAdmin ? 'Atelier Administration' : 'Private Circle'}</span>
          <h2 class="section-title mb-0">Welcome, <em>${escapeHtml(user.fullName)}</em></h2>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <a href="collections.html" class="btn-luxury btn-luxury-outline btn-sm-luxury"><span>Public Collections</span></a>
          ${isAdmin
            ? '<button type="button" class="btn-luxury btn-sm-luxury js-dash-nav" data-tab="add-product"><span>Add Product</span></button>'
            : '<button type="button" class="btn-luxury btn-sm-luxury js-dash-nav" data-tab="cart"><span>View Bag</span></button>'}
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-6 col-xl-3">
          <div class="dashboard-stat-card">
            <div class="dashboard-stat-label">${isAdmin ? 'Customer Orders' : 'Total Orders'}</div>
            <div class="dashboard-stat-val">${orders.length}</div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="dashboard-stat-card">
            <div class="dashboard-stat-label">Pending Orders</div>
            <div class="dashboard-stat-val">${pendingCount}</div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="dashboard-stat-card">
            <div class="dashboard-stat-label">Completed Orders</div>
            <div class="dashboard-stat-val">${completedCount}</div>
          </div>
        </div>
        ${isAdmin ? `
          <div class="col-6 col-xl-3">
            <div class="dashboard-stat-card">
              <div class="dashboard-stat-label">Published / Total</div>
              <div class="dashboard-stat-val">${publishedCount}/${allProducts.length}</div>
            </div>
          </div>
        ` : `
          <div class="col-6 col-xl-3">
            <div class="dashboard-stat-card">
              <div class="dashboard-stat-label">Saved Wishlist</div>
              <div class="dashboard-stat-val">${wishCount}</div>
            </div>
          </div>
        `}
      </div>

      <div class="row g-4">
        <div class="col-lg-8">
          <div class="dashboard-panel h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h3 class="font-serif fs-3 mb-0">${isAdmin ? 'Recent Customer Orders' : 'Recent Orders'}</h3>
              <button type="button" class="btn btn-link p-0 small text-uppercase text-forest text-decoration-underline js-dash-nav" data-tab="${isAdmin ? 'customer-orders' : 'orders'}">View All</button>
            </div>
            <div class="table-responsive">
              <table class="table dashboard-table align-middle mb-0">
                <thead>
                  <tr><th>Order #</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th></tr>
                </thead>
                <tbody>${recentOrdersRows}</tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="dashboard-panel h-100 d-flex flex-column justify-content-between">
            <div>
              <h3 class="font-serif fs-3 mb-3">Account Snapshot</h3>
              <div class="small mb-3">
                <div class="mb-2"><strong>Role:</strong> ${escapeHtml(user.role)}</div>
                <div class="mb-2"><strong>Email:</strong> ${escapeHtml(user.email)}</div>
                <div class="mb-2"><strong>Phone:</strong> ${escapeHtml(user.phone || 'Not provided')}</div>
                <div class="mb-2"><strong>Member Since:</strong> ${escapeHtml(user.createdAt || '2026')}</div>
                <div><strong>Bag Items:</strong> ${cartCount}</div>
              </div>
            </div>
            <div class="d-grid gap-2">
              <button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-dash-nav" data-tab="profile"><span>Edit Profile</span></button>
              ${isAdmin
                ? '<button type="button" class="btn-luxury btn-sm-luxury js-dash-nav" data-tab="add-product"><span>Add New Product</span></button>'
                : '<button type="button" class="btn-luxury btn-sm-luxury js-dash-nav" data-tab="tracking"><span>Track Orders</span></button><button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-switch-to-admin"><span>Switch to Admin (Add Products)</span></button>'}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderProfile(user) {
    const previewImg = user.avatar || '../assets/images/brand-story.jpg';
    return `
      <div class="dashboard-panel mb-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <span class="eyebrow mb-1">Member Identity</span>
            <h2 class="font-serif fs-2 mb-0">My Profile</h2>
          </div>
          <span class="small text-muted">Account Created: <strong>${escapeHtml(user.createdAt || '2026')}</strong></span>
        </div>

        <form id="dashProfileForm" novalidate>
          <div class="row g-4 align-items-start">
            <div class="col-md-3 text-center">
              <img id="profileAvatarPreview" src="${escapeHtml(previewImg)}" alt="Profile image" class="image-upload-preview mb-2">
              <label for="profileAvatarInput" class="btn-luxury btn-luxury-outline btn-sm-luxury w-100">
                <span>Upload Photo</span>
              </label>
              <input type="file" id="profileAvatarInput" accept="image/*" class="d-none">
            </div>

            <div class="col-md-9">
              <div class="row g-3">
                <div class="col-md-6">
                  <label for="profFullName" class="form-label small text-uppercase fw-semibold">Full Name *</label>
                  <input type="text" id="profFullName" class="form-control newsletter-input py-2" value="${escapeHtml(user.fullName)}" required>
                </div>
                <div class="col-md-6">
                  <label for="profEmail" class="form-label small text-uppercase fw-semibold">Email Address *</label>
                  <input type="email" id="profEmail" class="form-control newsletter-input py-2" value="${escapeHtml(user.email)}" required>
                </div>
                <div class="col-md-6">
                  <label for="profPhone" class="form-label small text-uppercase fw-semibold">Phone Number</label>
                  <input type="tel" id="profPhone" class="form-control newsletter-input py-2" value="${escapeHtml(user.phone)}">
                </div>
                <div class="col-md-6">
                  <label for="profCountry" class="form-label small text-uppercase fw-semibold">Country</label>
                  <input type="text" id="profCountry" class="form-control newsletter-input py-2" value="${escapeHtml(user.country)}">
                </div>
                <div class="col-12">
                  <label for="profAddress" class="form-label small text-uppercase fw-semibold">Address</label>
                  <input type="text" id="profAddress" class="form-control newsletter-input py-2" value="${escapeHtml(user.address)}">
                </div>
                <div class="col-md-4">
                  <label for="profCity" class="form-label small text-uppercase fw-semibold">City</label>
                  <input type="text" id="profCity" class="form-control newsletter-input py-2" value="${escapeHtml(user.city)}">
                </div>
                <div class="col-md-4">
                  <label for="profState" class="form-label small text-uppercase fw-semibold">State</label>
                  <input type="text" id="profState" class="form-control newsletter-input py-2" value="${escapeHtml(user.state)}">
                </div>
                <div class="col-md-4">
                  <label for="profPostal" class="form-label small text-uppercase fw-semibold">Postal Code</label>
                  <input type="text" id="profPostal" class="form-control newsletter-input py-2" value="${escapeHtml(user.postalCode)}">
                </div>
              </div>
              <div class="mt-4">
                <button type="submit" class="btn-luxury"><span>Save Profile Changes</span></button>
                <p id="dashProfileFeedback" class="form-feedback" role="status"></p>
              </div>
            </div>
          </div>
        </form>
      </div>

      <div class="dashboard-panel">
        <h3 class="font-serif fs-3 mb-3">Change Password</h3>
        <form id="dashPasswordForm" novalidate>
          <div class="row g-3">
            <div class="col-md-4">
              <label for="profCurrPass" class="form-label small text-uppercase fw-semibold">Current Password</label>
              <input type="password" id="profCurrPass" class="form-control newsletter-input py-2" required>
            </div>
            <div class="col-md-4">
              <label for="profNewPass" class="form-label small text-uppercase fw-semibold">New Password</label>
              <input type="password" id="profNewPass" class="form-control newsletter-input py-2" required>
            </div>
            <div class="col-md-4 d-flex align-items-end">
              <button type="submit" class="btn-luxury btn-luxury-outline w-100"><span>Update Password</span></button>
            </div>
          </div>
          <p id="dashPasswordFeedback" class="form-feedback" role="status"></p>
        </form>
      </div>
    `;
  }

  function buildOrdersTableMarkup(orders, allowAdminEdit) {
    if (!orders.length) {
      return `
        <div class="text-center py-5 border bg-ivory">
          <i class="bi bi-receipt fs-1 text-muted d-block mb-3"></i>
          <h3 class="font-serif fs-3 mb-2">No Orders Yet</h3>
          <p class="small text-muted mb-3">Orders placed by this account will appear here with live tracking.</p>
          <a href="collections.html" class="btn-luxury btn-sm-luxury"><span>Explore Collections</span></a>
        </div>
      `;
    }

    const rowsHtml = orders.map(function (o) {
      const itemsText = o.items.map(function (i) { return i.name + ' (' + i.size + ' ×' + i.qty + ')'; }).join(', ');
      const statusControl = allowAdminEdit
        ? `<select class="form-select form-select-sm rounded-0 js-admin-order-status" data-order-id="${escapeHtml(o.orderId)}">
            ${window.SYLVAN_ORDERS.ORDER_STATUSES.map(function (st) {
              return `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`;
            }).join('')}
          </select>`
        : formatStatusBadge(o.status);

      return `
        <tr>
          <td class="fw-semibold">${escapeHtml(o.orderId)}</td>
          <td>${escapeHtml(o.placedDateText)}</td>
          <td>
            <div class="fw-semibold">${escapeHtml(o.customer.name)}</div>
            <div class="small text-muted">${escapeHtml(itemsText)}</div>
          </td>
          <td>$${Number(o.total).toLocaleString('en-US')}</td>
          <td class="small">${escapeHtml(o.paymentMethod)}</td>
          <td>${statusControl}</td>
          <td>
            <button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-dash-track-one" data-order-id="${escapeHtml(o.orderId)}">
              <span>Track</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="table-responsive">
        <table class="table dashboard-table align-middle mb-0">
          <thead>
            <tr><th>Order #</th><th>Date</th><th>Details</th><th>Total</th><th>Payment</th><th>Status</th><th>Track</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderMyOrders(user) {
    const orders = window.SYLVAN_ORDERS.getOrdersForUser(user);
    return `
      <div class="dashboard-panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <span class="eyebrow mb-1">Order History</span>
            <h2 class="font-serif fs-2 mb-0">My Orders</h2>
          </div>
          <span class="small text-muted">${orders.length} Total Orders</span>
        </div>
        ${buildOrdersTableMarkup(orders, false)}
      </div>
    `;
  }

  function renderCustomerOrders(user) {
    if (user.role !== 'ADMIN') {
      return '<div class="dashboard-panel"><div class="alert alert-warning rounded-0 mb-0">Administrator access required.</div></div>';
    }
    const orders = window.SYLVAN_ORDERS.getAllOrders();
    return `
      <div class="dashboard-panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <span class="eyebrow mb-1">All Demo Customers</span>
            <h2 class="font-serif fs-2 mb-0">Customer Orders</h2>
          </div>
          <span class="small text-muted">${orders.length} Total Orders</span>
        </div>
        ${buildOrdersTableMarkup(orders, true)}
      </div>
    `;
  }

  function renderTrackingPanel(user, selectedId) {
    const isAdmin = user.role === 'ADMIN';
    const orders = isAdmin ? window.SYLVAN_ORDERS.getAllOrders() : window.SYLVAN_ORDERS.getOrdersForUser(user);
    const activeOrder = selectedId
      ? (orders.find(function (o) { return o.orderId.toUpperCase() === selectedId.toUpperCase(); }) || orders[0])
      : orders[0];

    if (!activeOrder) {
      return `
        <div class="dashboard-panel text-center py-5">
          <h3 class="font-serif fs-2 mb-2">No Orders to Track</h3>
          <p class="small text-muted mb-3">Place a demo order from your Shopping Bag to view live delivery progress.</p>
          <a href="collections.html" class="btn-luxury btn-sm-luxury"><span>Explore Collections</span></a>
        </div>
      `;
    }

    const stages = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
    const currentIdx = stages.indexOf(activeOrder.status);
    const isCancelled = activeOrder.status === 'Cancelled';

    const timelineMarkup = isCancelled
      ? '<div class="alert alert-danger rounded-0 small mb-4">This order has been marked as <strong>Cancelled</strong>.</div>'
      : `<div class="tracking-timeline-6 mb-4">${stages.map(function (st, i) {
          const done = i <= currentIdx;
          const isCurr = i === currentIdx;
          return `
            <div class="tracking-step ${done ? 'is-complete' : ''} ${isCurr ? 'is-current' : ''}">
              <span class="tracking-step-dot">${done ? '<i class="bi bi-check-lg"></i>' : (i + 1)}</span>
              <div class="small fw-semibold text-uppercase" style="font-size: 0.7rem;">${st}</div>
            </div>
          `;
        }).join('')}</div>`;

    return `
      <div class="dashboard-panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <span class="eyebrow mb-1">Live Progress</span>
            <h2 class="font-serif fs-2 mb-0">Track Orders</h2>
          </div>
          <div>
            <select id="dashTrackSelect" class="form-select newsletter-input py-2">
              ${orders.map(function (o) {
                return `<option value="${escapeHtml(o.orderId)}" ${o.orderId === activeOrder.orderId ? 'selected' : ''}>${escapeHtml(o.orderId)} · ${escapeHtml(o.status)}</option>`;
              }).join('')}
            </select>
          </div>
        </div>

        <div class="bg-cream p-3 p-md-4 border mb-4">
          <div class="row g-3 align-items-center">
            <div class="col-md-6">
              <div class="small text-uppercase text-gold fw-bold">${escapeHtml(activeOrder.orderId)}</div>
              <h4 class="font-serif fs-3 mb-1">${escapeHtml(activeOrder.status)}</h4>
              <div class="small text-muted">Ordered ${escapeHtml(activeOrder.placedDateText)} &middot; ${escapeHtml(activeOrder.paymentMethod)}</div>
            </div>
            <div class="col-md-6 text-md-end">
              <div class="fw-semibold text-forest">${escapeHtml(activeOrder.deliveryDays || '4–5 Business Days')}</div>
              <div class="small text-muted">Estimated Arrival: ${escapeHtml(activeOrder.estimatedDeliveryDate)}</div>
            </div>
          </div>
        </div>

        ${timelineMarkup}

        <div class="row g-3">
          <div class="col-md-6">
            <div class="bg-ivory p-3 border small h-100">
              <div class="fw-bold text-uppercase text-forest mb-2">Customer &amp; Shipping</div>
              <div><strong>Name:</strong> ${escapeHtml(activeOrder.customer.name)}</div>
              <div><strong>Phone:</strong> ${escapeHtml(activeOrder.customer.phone)}</div>
              <div><strong>Address:</strong> ${escapeHtml(activeOrder.customer.address)}, ${escapeHtml(activeOrder.customer.city)} ${escapeHtml(activeOrder.customer.postalCode || '')}</div>
            </div>
          </div>
          <div class="col-md-6">
            <div class="bg-ivory p-3 border small h-100">
              <div class="fw-bold text-uppercase text-forest mb-2">Order Items</div>
              ${activeOrder.items.map(function (it) {
                return `<div>${escapeHtml(it.name)} (${escapeHtml(it.size)} &times; ${it.qty}) &mdash; <strong>$${(it.unitPrice * it.qty).toLocaleString('en-US')}</strong></div>`;
              }).join('')}
              <div class="border-top mt-2 pt-2 fw-bold">Total: $${Number(activeOrder.total).toLocaleString('en-US')}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderWishlist() {
    const ids = window.SYLVAN_AUTH.getWishlistIds();
    const products = ids.map(function (id) { return window.SYLVAN_DATA.getProductById(id); }).filter(Boolean);

    const cardsHtml = products.map(function (p) {
      const unitPrice = p.price || p.price50;
      const imgAttrs = window.SYLVAN_DATA.buildImageAttributes(p.image, p.name, '');
      return `
        <div class="col-12 col-sm-6 col-xl-4">
          <div class="product-card h-100">
            <div class="product-media" style="aspect-ratio: 4/4;">
              <img ${imgAttrs}>
              <span class="product-family-tag">${escapeHtml(p.category)}</span>
            </div>
            <div class="product-body">
              <div class="product-header-row">
                <h4 class="product-title fs-4">${escapeHtml(p.name)}</h4>
                <span class="product-price">$${unitPrice}</span>
              </div>
              <p class="product-desc">${escapeHtml(p.shortDescription || p.shortDesc)}</p>
              <div class="product-actions">
                <button type="button" class="btn-luxury btn-sm-luxury js-wish-move-cart" data-product-id="${escapeHtml(p.id)}"><span>Move to Bag</span></button>
                <button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-wish-remove" data-product-id="${escapeHtml(p.id)}"><span>Remove</span></button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="dashboard-panel">
        <div class="mb-4">
          <span class="eyebrow mb-1">Saved Curations</span>
          <h2 class="font-serif fs-2 mb-0">My Wishlist</h2>
        </div>
        ${products.length
          ? `<div class="row g-4" id="dashWishlistGrid">${cardsHtml}</div>`
          : `<div class="text-center py-4"><p class="text-muted mb-3">Your wishlist is currently empty.</p><a href="collections.html" class="btn-luxury btn-sm-luxury"><span>Explore Collections</span></a></div>`}
      </div>
    `;
  }

  function renderCartTab() {
    const items = window.SYLVAN_CART.loadCart();
    const subtotal = items.reduce(function (sum, it) {
      const prod = window.SYLVAN_DATA.getProductById(it.id);
      return sum + (prod ? window.SYLVAN_CART.getUnitPrice(prod, it.size) * it.qty : 0);
    }, 0);

    const rowsHtml = items.map(function (it) {
      const prod = window.SYLVAN_DATA.getProductById(it.id);
      if (!prod) return '';
      const unitPrice = window.SYLVAN_CART.getUnitPrice(prod, it.size);
      const imgAttrs = window.SYLVAN_DATA.buildImageAttributes(prod.image, prod.name, 'product-thumb-sm');
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-3">
              <img ${imgAttrs}>
              <div>
                <div class="fw-semibold">${escapeHtml(prod.name)}</div>
                <div class="small text-muted">${escapeHtml(it.size)}</div>
              </div>
            </div>
          </td>
          <td>$${unitPrice}</td>
          <td>
            <div class="cart-qty-control">
              <button type="button" class="cart-qty-btn js-cart-dec" data-id="${prod.id}" data-size="${it.size}">&minus;</button>
              <span class="cart-qty-value">${it.qty}</span>
              <button type="button" class="cart-qty-btn js-cart-inc" data-id="${prod.id}" data-size="${it.size}">&plus;</button>
            </div>
          </td>
          <td class="fw-semibold">$${(unitPrice * it.qty).toLocaleString('en-US')}</td>
          <td>
            <button type="button" class="btn btn-link text-danger p-0 js-cart-remove" data-id="${prod.id}" data-size="${it.size}" aria-label="Remove"><i class="bi bi-trash"></i></button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="dashboard-panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <span class="eyebrow mb-1">Atelier Bag</span>
            <h2 class="font-serif fs-2 mb-0">Shopping Cart</h2>
          </div>
          ${items.length ? '<button type="button" class="btn-luxury js-open-checkout"><span>Proceed to Checkout</span></button>' : ''}
        </div>
        ${items.length ? `
          <div class="table-responsive mb-4">
            <table class="table dashboard-table align-middle mb-0" id="dashCartTable">
              <thead><tr><th>Fragrance</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
          <div class="d-flex justify-content-end">
            <div class="bg-cream p-3 border" style="min-width: 260px;">
              <div class="d-flex justify-content-between small mb-1"><span>Subtotal</span><span>$${subtotal.toLocaleString('en-US')}</span></div>
              <div class="d-flex justify-content-between fw-bold border-top pt-2 mt-2"><span>Estimated Total</span><span class="font-serif fs-4 text-forest">$${subtotal.toLocaleString('en-US')}</span></div>
            </div>
          </div>
        ` : `<div class="text-center py-4"><p class="text-muted mb-3">Your shopping bag is empty.</p><a href="collections.html" class="btn-luxury btn-sm-luxury"><span>Add Fragrances</span></a></div>`}
      </div>
    `;
  }

  function renderAddProductPanel(user) {
    if (user.role !== 'ADMIN') {
      return '<div class="dashboard-panel"><div class="alert alert-warning rounded-0 mb-0">Administrator role required to add or edit products.</div></div>';
    }

    const editProd = editingProductId ? window.SYLVAN_DATA.getProductById(editingProductId) : null;
    const defaultImg = 'assets/images/collection-signature.jpg';
    const currentImageRef = pendingImageRef || (editProd ? editProd.image : defaultImg);
    const previewAttrs = window.SYLVAN_DATA.buildImageAttributes(currentImageRef, 'Product image preview', 'image-upload-preview mb-2');

    const previewSrcOverride = pendingImagePreviewUrl ? `src="${escapeHtml(pendingImagePreviewUrl)}" alt="Uploaded product preview" class="image-upload-preview mb-2"` : previewAttrs;

    return `
      <div class="dashboard-panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <span class="eyebrow mb-1">Catalog Creation</span>
            <h2 class="font-serif fs-2 mb-0">${editProd ? 'Edit Fragrance: ' + escapeHtml(editProd.name) : 'Add Product'}</h2>
          </div>
          <button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-dash-nav" data-tab="products">
            <span>Manage Products</span>
          </button>
        </div>

        <form id="adminProductForm" novalidate>
          <div class="row g-4">
            <div class="col-md-4 text-center">
              <div class="bg-cream p-3 border">
                <img id="adminProdImgPreview" ${previewSrcOverride}>
                <label for="adminProdImgInput" class="btn-luxury btn-luxury-outline btn-sm-luxury w-100 mb-2">
                  <i class="bi bi-upload"></i><span>${currentImageRef ? 'Replace Image' : 'Upload Image *'}</span>
                </label>
                <input type="file" id="adminProdImgInput" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="d-none">
                <p class="small text-muted mb-2" style="font-size: 0.72rem;">
                  Supports JPG, PNG, WebP (max 5 MB). Saved persistently in browser IndexedDB.
                </p>
                <div class="text-start border-top pt-2 mt-2">
                  <span class="d-block small text-uppercase fw-semibold mb-1" style="font-size: 0.66rem;">Or Use Studio Preset</span>
                  <div class="d-flex flex-wrap gap-1">
                    <button type="button" class="demo-cred-chip js-use-preset-img" data-img="assets/images/product-amber-woods.jpg">Amber</button>
                    <button type="button" class="demo-cred-chip js-use-preset-img" data-img="assets/images/collection-floral.jpg">Floral</button>
                    <button type="button" class="demo-cred-chip js-use-preset-img" data-img="assets/images/product-oud-essence.jpg">Oud</button>
                    <button type="button" class="demo-cred-chip js-use-preset-img" data-img="assets/images/collection-signature.jpg">Signature</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-md-8">
              <div class="row g-3">
                <div class="col-md-6">
                  <label for="prodNameInput" class="form-label small text-uppercase fw-semibold">Product Name *</label>
                  <input type="text" id="prodNameInput" class="form-control newsletter-input py-2" placeholder="e.g. Amber Essence" value="${escapeHtml(editProd ? editProd.name : '')}" required>
                </div>
                <div class="col-md-6">
                  <label for="prodCatInput" class="form-label small text-uppercase fw-semibold">Product Category *</label>
                  <select id="prodCatInput" class="form-select newsletter-input py-2" required>
                    ${window.SYLVAN_DATA.PRODUCT_CATEGORIES.map(function (c, idx) {
                      const selected = editProd ? editProd.category === c : idx === 0;
                      return `<option value="${c}" ${selected ? 'selected' : ''}>${c}</option>`;
                    }).join('')}
                  </select>
                </div>
                <div class="col-md-3 col-6">
                  <label for="prodPriceInput" class="form-label small text-uppercase fw-semibold">Price ($) *</label>
                  <input type="number" id="prodPriceInput" min="1" step="1" class="form-control newsletter-input py-2" placeholder="249" value="${editProd ? (editProd.price || editProd.price50) : ''}" required>
                </div>
                <div class="col-md-3 col-6">
                  <label for="prodOrigPriceInput" class="form-label small text-uppercase fw-semibold">Original Price</label>
                  <input type="number" id="prodOrigPriceInput" min="0" step="1" class="form-control newsletter-input py-2" placeholder="299" value="${editProd && editProd.originalPrice ? editProd.originalPrice : ''}">
                </div>
                <div class="col-md-3 col-6">
                  <label for="prodStockInput" class="form-label small text-uppercase fw-semibold">Stock *</label>
                  <input type="number" id="prodStockInput" min="0" step="1" class="form-control newsletter-input py-2" value="${editProd ? editProd.stock : 25}" required>
                </div>
                <div class="col-md-3 col-6">
                  <label for="prodSkuInput" class="form-label small text-uppercase fw-semibold">SKU *</label>
                  <input type="text" id="prodSkuInput" class="form-control newsletter-input py-2" value="${escapeHtml(editProd ? editProd.sku : 'ATL-NEW-001')}" required>
                </div>
                <div class="col-md-6">
                  <label for="prodStatusInput" class="form-label small text-uppercase fw-semibold">Product Status</label>
                  <select id="prodStatusInput" class="form-select newsletter-input py-2">
                    <option value="published" ${!editProd || editProd.status === 'published' ? 'selected' : ''}>Published (Visible on Website)</option>
                    <option value="draft" ${editProd && editProd.status === 'draft' ? 'selected' : ''}>Draft (Admin Only)</option>
                  </select>
                </div>
                <div class="col-md-6 d-flex align-items-end pb-2">
                  <label class="form-check-label d-flex align-items-center gap-2 small fw-semibold text-uppercase">
                    <input type="checkbox" id="prodFeaturedInput" class="form-check-input mt-0" ${!editProd || editProd.featured ? 'checked' : ''}>
                    <span>Featured Product (Show on Homepage)</span>
                  </label>
                </div>
                <div class="col-12">
                  <label for="prodShortDescInput" class="form-label small text-uppercase fw-semibold">Product Introduction *</label>
                  <input type="text" id="prodShortDescInput" class="form-control newsletter-input py-2" placeholder="A warm and captivating fragrance." value="${escapeHtml(editProd ? (editProd.shortDescription || editProd.shortDesc) : '')}" required>
                </div>
                <div class="col-12">
                  <label for="prodFullDescInput" class="form-label small text-uppercase fw-semibold">Full Product Description (Optional — defaults to introduction)</label>
                  <textarea id="prodFullDescInput" rows="3" class="form-control newsletter-input py-2" placeholder="Crafted with rare botanical resins...">${escapeHtml(editProd ? (editProd.description || editProd.story) : '')}</textarea>
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2 mt-4">
                <button type="submit" data-publish="false" class="btn-luxury btn-luxury-outline"><span>${editProd ? 'Save Changes' : 'Save Product'}</span></button>
                <button type="button" id="saveAndPublishBtn" class="btn-luxury"><span>${editProd ? 'Update &amp; Publish' : 'Save and Publish'}</span></button>
                <button type="button" id="resetProductFormBtn" class="btn-luxury btn-luxury-outline btn-sm-luxury"><span>Reset Form</span></button>
                <button type="button" id="cancelProductFormBtn" class="btn btn-link text-muted small text-uppercase">Cancel</button>
              </div>
              <p id="adminProdFeedback" class="form-feedback" role="status"></p>
            </div>
          </div>
        </form>
      </div>
    `;
  }

  function buildAdminProductsTableMarkup() {
    const searchQ = $.trim($('#adminProdSearch').val() || '').toLowerCase();
    const catFilter = $('#adminProdCatFilter').val() || 'All';
    const statusFilter = $('#adminProdStatusFilter').val() || 'All';
    const sortMode = $('#adminProdSort').val() || 'default';

    let products = window.SYLVAN_DATA.getAllProducts().filter(function (p) {
      const mQuery = !searchQ || p.name.toLowerCase().includes(searchQ) || (p.sku || '').toLowerCase().includes(searchQ);
      const mCat = catFilter === 'All' || p.category === catFilter;
      const mStatus = statusFilter === 'All' || p.status === statusFilter;
      return mQuery && mCat && mStatus;
    });

    if (sortMode === 'price-asc') {
      products.sort(function (a, b) { return (a.price || a.price50) - (b.price || b.price50); });
    } else if (sortMode === 'price-desc') {
      products.sort(function (a, b) { return (b.price || b.price50) - (a.price || a.price50); });
    }

    const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
    adminProdPage = Math.max(1, Math.min(totalPages, adminProdPage));
    const startIdx = (adminProdPage - 1) * PAGE_SIZE;
    const pagedProducts = products.slice(startIdx, startIdx + PAGE_SIZE);

    const rowsHtml = pagedProducts.map(function (p) {
      const price = p.price || p.price50;
      const imgAttrs = window.SYLVAN_DATA.buildImageAttributes(p.image, p.name, 'product-thumb-sm');
      return `
        <tr>
          <td><img ${imgAttrs}></td>
          <td>
            <div class="fw-semibold">${escapeHtml(p.name)}</div>
            ${p.featured ? '<span class="small text-gold fw-semibold text-uppercase">Featured</span>' : ''}
          </td>
          <td>${escapeHtml(p.category)}</td>
          <td class="small text-muted">${escapeHtml(p.sku || 'N/A')}</td>
          <td>$${price}${p.originalPrice ? ` <span class="small text-muted text-decoration-line-through">$${p.originalPrice}</span>` : ''}</td>
          <td>${p.stock}</td>
          <td>${formatStatusBadge(p.status)}</td>
          <td>
            <div class="d-flex gap-1">
              <a href="product-details.html?id=${encodeURIComponent(p.id)}" class="btn btn-sm btn-outline-dark rounded-0" title="View"><i class="bi bi-eye"></i></a>
              <button type="button" class="btn btn-sm btn-outline-secondary rounded-0 js-admin-edit-prod" data-product-id="${escapeHtml(p.id)}" title="Edit"><i class="bi bi-pencil"></i></button>
              <button type="button" class="btn btn-sm btn-outline-danger rounded-0 js-admin-del-prod" data-product-id="${escapeHtml(p.id)}" data-product-name="${escapeHtml(p.name)}" title="Delete"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="8" class="text-center py-4 text-muted">No products match your filters.</td></tr>';

    const pageBtns = Array.from({ length: totalPages }, function (_, i) {
      const pageNum = i + 1;
      return `<button type="button" class="btn btn-sm rounded-0 ${pageNum === adminProdPage ? 'btn-dark' : 'btn-outline-dark'} js-admin-page" data-page="${pageNum}">${pageNum}</button>`;
    }).join('');

    return `
      <div class="table-responsive">
        <table class="table dashboard-table align-middle mb-3">
          <thead>
            <tr><th>Image</th><th>Product Name</th><th>Category</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div class="d-flex justify-content-between align-items-center">
        <span class="small text-muted">Showing ${pagedProducts.length} of ${products.length} products</span>
        <div class="d-flex gap-1">${pageBtns}</div>
      </div>
    `;
  }

  function refreshAdminProductsTable() {
    const $wrap = $('#adminProductTableWrap');
    if (!$wrap.length) return;
    $wrap.html(buildAdminProductsTableMarkup());
    if (window.SYLVAN_MEDIA) {
      window.SYLVAN_MEDIA.hydrateImages($wrap[0], '../assets/images/collection-signature.jpg');
    }
  }

  function renderManageProducts(user) {
    if (user.role !== 'ADMIN') {
      return '<div class="dashboard-panel"><div class="alert alert-warning rounded-0 mb-0">Administrator role required to manage products.</div></div>';
    }

    return `
      <div class="dashboard-panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <span class="eyebrow mb-1">Catalog Inventory</span>
            <h2 class="font-serif fs-2 mb-0">Manage Products</h2>
          </div>
          <button type="button" class="btn-luxury btn-sm-luxury js-dash-nav" data-tab="add-product">
            <i class="bi bi-plus-lg"></i><span>Add New Product</span>
          </button>
        </div>

        <div class="row g-2 align-items-end mb-4">
          <div class="col-md-3">
            <label for="adminProdSearch" class="form-label small text-uppercase fw-semibold">Search</label>
            <input type="search" id="adminProdSearch" class="form-control newsletter-input py-2" placeholder="Name or SKU...">
          </div>
          <div class="col-6 col-md-3">
            <label for="adminProdCatFilter" class="form-label small text-uppercase fw-semibold">Category</label>
            <select id="adminProdCatFilter" class="form-select newsletter-input py-2">
              <option value="All">All Categories</option>
              ${window.SYLVAN_DATA.PRODUCT_CATEGORIES.map(function (c) {
                return `<option value="${c}">${c}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label for="adminProdStatusFilter" class="form-label small text-uppercase fw-semibold">Status</label>
            <select id="adminProdStatusFilter" class="form-select newsletter-input py-2">
              <option value="All">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div class="col-12 col-md-3">
            <label for="adminProdSort" class="form-label small text-uppercase fw-semibold">Sort Price</label>
            <select id="adminProdSort" class="form-select newsletter-input py-2">
              <option value="default">Default Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div id="adminProductTableWrap">${buildAdminProductsTableMarkup()}</div>
      </div>
    `;
  }

  function renderSettings(user) {
    return `
      <div class="dashboard-panel">
        <span class="eyebrow mb-1">Preferences</span>
        <h2 class="font-serif fs-2 mb-3">Atelier Settings</h2>
        <div class="bg-cream p-3 border small mb-4">
          <div><strong>Signed In As:</strong> ${escapeHtml(user.fullName)} (${escapeHtml(user.role)})</div>
          <div class="mt-1 text-muted">
            Demo Limitation Notice: Accounts, catalog metadata, orders, cart, and wishlists are stored locally in browser <code>localStorage</code>, and uploaded product images are stored locally in browser <code>IndexedDB</code>. Data persists across refreshes on this browser only.
          </div>
        </div>
        <button type="button" id="dashLogoutBtnMain" class="btn-luxury btn-luxury-outline"><span>Logout of Atelier Account</span></button>
      </div>
    `;
  }

  function renderDashboardTab(tabName, extraData) {
    const user = window.SYLVAN_AUTH.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    const isAdminPage = document.body && document.body.dataset.page === 'admin-dashboard';
    if (isAdminPage && user.role !== 'ADMIN') {
      $('#dashboardMainContent').html(`
        <div class="dashboard-panel text-center py-5">
          <span class="demo-badge mb-2">Role Restriction</span>
          <h2 class="font-serif fs-2 mb-2">Customer Account Active</h2>
          <p class="small text-muted mb-4">Customer accounts cannot access Admin Product Management. Returning to your Customer Dashboard.</p>
          <a href="dashboard.html" class="btn-luxury"><span>Open Customer Dashboard</span></a>
        </div>
      `);
      return;
    }

    activeTab = tabName || activeTab;
    renderSidebarUser(user);
    $('.dashboard-nav-btn').removeClass('active').filter('[data-tab="' + activeTab + '"]').addClass('active');

    let html = '';
    if (activeTab === 'overview') html = renderOverview(user);
    else if (activeTab === 'profile') html = renderProfile(user);
    else if (activeTab === 'orders') html = renderMyOrders(user);
    else if (activeTab === 'customer-orders') html = renderCustomerOrders(user);
    else if (activeTab === 'tracking') html = renderTrackingPanel(user, extraData);
    else if (activeTab === 'wishlist') html = renderWishlist();
    else if (activeTab === 'cart') html = renderCartTab();
    else if (activeTab === 'add-product') html = renderAddProductPanel(user);
    else if (activeTab === 'products') html = renderManageProducts(user);
    else if (activeTab === 'settings') html = renderSettings(user);

    const $main = $('#dashboardMainContent');
    $main.html(html);
    if (window.SYLVAN_MEDIA) {
      window.SYLVAN_MEDIA.hydrateImages($main[0], '../assets/images/collection-signature.jpg');
    }
  }

  function submitProductForm(forcePublish) {
    const name = $.trim($('#prodNameInput').val());
    const category = $('#prodCatInput').val();
    const priceVal = Number($('#prodPriceInput').val());
    const origPriceVal = $('#prodOrigPriceInput').val() ? Number($('#prodOrigPriceInput').val()) : null;
    const stockVal = $('#prodStockInput').val();
    const sku = $.trim($('#prodSkuInput').val());
    const status = forcePublish ? 'published' : $('#prodStatusInput').val();
    const featured = $('#prodFeaturedInput').is(':checked');
    const shortDescription = $.trim($('#prodShortDescInput').val());
    const description = $.trim($('#prodFullDescInput').val()) || shortDescription;

    const editProd = editingProductId ? window.SYLVAN_DATA.getProductById(editingProductId) : null;
    const imageRef = pendingImageRef || (editProd ? editProd.image : 'assets/images/collection-signature.jpg');
    const $fb = $('#adminProdFeedback').removeClass('is-error is-success');

    if (!name || name.length < 2) {
      $fb.addClass('is-error').text('Product name is required.');
      return;
    }
    if (!category) {
      $fb.addClass('is-error').text('Product category is required.');
      return;
    }
    if (isNaN(priceVal) || priceVal <= 0) {
      $fb.addClass('is-error').text('Price must be greater than zero.');
      return;
    }
    if (!shortDescription) {
      $fb.addClass('is-error').text('Product introduction is required.');
      return;
    }
    if (stockVal === '' || isNaN(Number(stockVal)) || Number(stockVal) < 0) {
      $fb.addClass('is-error').text('Stock must be a valid non-negative number.');
      return;
    }

    const payload = {
      name: name,
      category: category,
      collection: category,
      price: priceVal,
      originalPrice: origPriceVal,
      stock: parseInt(stockVal, 10),
      sku: sku,
      status: status,
      featured: featured,
      image: imageRef,
      shortDescription: shortDescription,
      description: description
    };

    const res = editingProductId
      ? window.SYLVAN_DATA.updateProduct(editingProductId, payload)
      : window.SYLVAN_DATA.createProduct(payload);

    if (!res.ok) {
      $fb.addClass('is-error').text(res.error);
      return;
    }

    const actionWord = editingProductId ? 'updated' : (status === 'published' ? 'published to website' : 'saved as draft');
    const msg = res.product.name + ' successfully ' + actionWord + '.';
    editingProductId = null;
    pendingImageRef = null;
    pendingImagePreviewUrl = null;
    renderDashboardTab('products');
    $('#adminProductSuccessBanner').remove();
    $('#dashboardMainContent').prepend(`
      <div id="adminProductSuccessBanner" class="alert alert-success rounded-0 d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <span><strong>${escapeHtml(res.product.name)}</strong> ($${res.product.price}) is now ${status === 'published' ? 'live on the frontend!' : 'saved as draft.'}</span>
        <div class="d-flex gap-2">
          <a href="../index.html#featured-products" class="btn-luxury btn-sm-luxury"><span>View on Homepage</span></a>
          <a href="collections.html#publicCollectionsCatalog" class="btn-luxury btn-luxury-outline btn-sm-luxury"><span>View in Collections</span></a>
        </div>
      </div>
    `);
    window.SYLVAN_CART.showToast(msg);
  }

  $(function () {
    if (!$('#dashboardMainContent').length) return;
    ensureDeleteConfirmModal();

    const user = window.SYLVAN_AUTH.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    const isAdminPage = document.body && document.body.dataset.page === 'admin-dashboard';
    const urlParams = new URLSearchParams(window.location.search);
    const initialTab = urlParams.get('tab') || (isAdminPage ? 'products' : 'overview');
    renderDashboardTab(initialTab);

    $(document).on('click', '.js-dash-nav, .dashboard-nav-btn[data-tab]', function () {
      const tab = $(this).data('tab');
      if (tab === 'add-product') {
        editingProductId = null;
        pendingImageRef = null;
        pendingImagePreviewUrl = null;
      }
      if (tab) renderDashboardTab(tab);
    });

    $(document).on('click', '.js-switch-to-admin', function () {
      const res = window.SYLVAN_AUTH.loginUser('admin@atelier.com', 'Admin@123', true);
      if (res.ok) {
        window.location.href = 'admin-dashboard.html?tab=add-product';
      }
    });

    $(document).on('click', '#dashLogoutNavBtn, #dashLogoutBtnMain', function () {
      window.SYLVAN_AUTH.logoutUser();
      window.location.href = 'login.html';
    });

    // Profile Image Upload Preview
    $(document).on('change', '#profileAvatarInput', function () {
      const file = this.files && this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        $('#profileAvatarPreview').attr('src', ev.target.result).data('uploaded-avatar', ev.target.result);
      };
      reader.readAsDataURL(file);
    });

    $(document).on('submit', '#dashProfileForm', function (e) {
      e.preventDefault();
      const curr = window.SYLVAN_AUTH.getCurrentUser();
      if (!curr) return;
      const uploadedAvatar = $('#profileAvatarPreview').data('uploaded-avatar');
      const res = window.SYLVAN_AUTH.updateProfile(curr.id, {
        fullName: $('#profFullName').val(),
        email: $('#profEmail').val(),
        phone: $('#profPhone').val(),
        country: $('#profCountry').val(),
        address: $('#profAddress').val(),
        city: $('#profCity').val(),
        state: $('#profState').val(),
        postalCode: $('#profPostal').val(),
        avatar: uploadedAvatar || curr.avatar
      });
      const $fb = $('#dashProfileFeedback').removeClass('is-error is-success');
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      renderSidebarUser(res.user);
      $fb.addClass('is-success').text('Profile saved to localStorage.');
      if (window.SYLVAN_ACCOUNT) window.SYLVAN_ACCOUNT.renderAccountModalContent();
    });

    $(document).on('submit', '#dashPasswordForm', function (e) {
      e.preventDefault();
      const curr = window.SYLVAN_AUTH.getCurrentUser();
      if (!curr) return;
      const res = window.SYLVAN_AUTH.changePassword(curr.id, $('#profCurrPass').val(), $('#profNewPass').val());
      const $fb = $('#dashPasswordFeedback').removeClass('is-error is-success');
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      this.reset();
      $fb.addClass('is-success').text('Password updated successfully.');
    });

    // Admin Order Status Update
    $(document).on('change', '.js-admin-order-status', function () {
      const id = $(this).data('order-id');
      const status = $(this).val();
      window.SYLVAN_ORDERS.updateOrderStatus(id, status);
      window.SYLVAN_CART.showToast('Order ' + id + ' updated to "' + status + '".');
    });

    $(document).on('click', '.js-dash-track-one', function () {
      renderDashboardTab('tracking', $(this).data('order-id'));
    });

    $(document).on('change', '#dashTrackSelect', function () {
      renderDashboardTab('tracking', $(this).val());
    });

    // Wishlist Actions
    $(document).on('click', '.js-wish-remove', function () {
      window.SYLVAN_AUTH.removeFromWishlist($(this).data('product-id'));
      renderDashboardTab('wishlist');
      if (window.SYLVAN_ACCOUNT) window.SYLVAN_ACCOUNT.renderAccountModalContent();
    });

    $(document).on('click', '.js-wish-move-cart', function () {
      const id = $(this).data('product-id');
      window.SYLVAN_CART.addItem(id, '50ml', 1);
      window.SYLVAN_AUTH.removeFromWishlist(id);
      renderDashboardTab('wishlist');
    });

    // Product Image Upload -> IndexedDB + Validation (JPG/PNG/WebP <= 5MB)
    $(document).on('change', '#adminProdImgInput', function () {
      const file = this.files && this.files[0];
      if (!file) return;
      const $fb = $('#adminProdFeedback').removeClass('is-error is-success');

      if (window.SYLVAN_MEDIA) {
        window.SYLVAN_MEDIA.saveImageFile(file).then(function (saved) {
          pendingImageRef = saved.ref;
          pendingImagePreviewUrl = saved.objectUrl;
          $('#adminProdImgPreview').attr('src', saved.objectUrl);
          $fb.addClass('is-success').text('Image uploaded and ready (' + file.name + ').');
        }).catch(function (err) {
          $fb.addClass('is-error').text(err.message || 'Invalid image upload.');
        });
      }
    });

    $(document).on('click', '.js-use-preset-img', function () {
      const ref = $(this).data('img');
      pendingImageRef = ref;
      pendingImagePreviewUrl = '../' + ref;
      $('#adminProdImgPreview').attr('src', pendingImagePreviewUrl);
      $('#adminProdFeedback').removeClass('is-error is-success').text('');
    });

    $(document).on('submit', '#adminProductForm', function (e) {
      e.preventDefault();
      submitProductForm(false);
    });

    $(document).on('click', '#saveAndPublishBtn', function () {
      submitProductForm(true);
    });

    $(document).on('click', '#resetProductFormBtn', function () {
      const form = document.getElementById('adminProductForm');
      if (form) form.reset();
      pendingImageRef = null;
      pendingImagePreviewUrl = null;
      editingProductId = null;
      $('#adminProdImgPreview').attr('src', '../assets/images/collection-signature.jpg');
      $('#adminProdFeedback').removeClass('is-error is-success').text('');
    });

    $(document).on('click', '#cancelProductFormBtn', function () {
      editingProductId = null;
      pendingImageRef = null;
      pendingImagePreviewUrl = null;
      renderDashboardTab('products');
    });

    $(document).on('click', '.js-admin-edit-prod', function () {
      editingProductId = $(this).data('product-id');
      pendingImageRef = null;
      pendingImagePreviewUrl = null;
      renderDashboardTab('add-product');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Delete with Confirmation Modal
    $(document).on('click', '.js-admin-del-prod', function () {
      pendingDeleteProductId = $(this).data('product-id');
      $('#deleteProductTargetName').text($(this).data('product-name') || 'this product');
      const modalEl = document.getElementById('deleteProductConfirmModal');
      if (modalEl && window.bootstrap) {
        window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });

    $(document).on('click', '#confirmDeleteProductBtn', function () {
      if (!pendingDeleteProductId) return;
      window.SYLVAN_DATA.deleteProduct(pendingDeleteProductId);
      if (editingProductId === pendingDeleteProductId) editingProductId = null;
      pendingDeleteProductId = null;
      const modalEl = document.getElementById('deleteProductConfirmModal');
      if (modalEl && window.bootstrap) {
        const m = window.bootstrap.Modal.getInstance(modalEl);
        if (m) m.hide();
      }
      refreshAdminProductsTable();
      window.SYLVAN_CART.showToast('Product deleted and removed from public collections.');
    });

    $(document).on('input', '#adminProdSearch', function () {
      adminProdPage = 1;
      refreshAdminProductsTable();
    });

    $(document).on('change', '#adminProdCatFilter, #adminProdStatusFilter, #adminProdSort', function () {
      adminProdPage = 1;
      refreshAdminProductsTable();
    });

    $(document).on('click', '.js-admin-page', function () {
      adminProdPage = parseInt($(this).data('page') || 1, 10);
      refreshAdminProductsTable();
    });

    document.addEventListener('sylvan:cartUpdated', function () {
      if (activeTab === 'cart' || activeTab === 'overview') {
        renderDashboardTab(activeTab);
      }
    });

    document.addEventListener('sylvan:ordersUpdated', function () {
      if (activeTab === 'orders' || activeTab === 'customer-orders' || activeTab === 'overview' || activeTab === 'tracking') {
        renderDashboardTab(activeTab);
      }
    });
  });
})(window, jQuery);
