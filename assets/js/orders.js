/* ==========================================================================
   MAISON SYLVAN — Orders Store & Status Management (atelier_orders)
   ========================================================================== */

(function (window) {
  'use strict';

  const ORDERS_KEY = 'atelier_orders';
  const LEGACY_ORDERS_KEY = 'maison_sylvan_orders_v1';

  const ORDER_STATUSES = [
    'Order Placed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ];

  const SEED_ORDERS = [
    {
      orderId: 'MS-2026-4821',
      userId: 'usr-cust-atelier',
      customerEmail: 'customer@atelier.com',
      createdAtMs: Date.now() - 2 * 86400000,
      placedDateText: 'Dec 13, 2026',
      minDays: 4,
      maxDays: 5,
      deliveryDays: '4–5 Business Days',
      estimatedDeliveryDate: 'Dec 17, 2026 – Dec 18, 2026',
      status: 'Shipped',
      customer: {
        name: 'Elena Conti',
        email: 'customer@atelier.com',
        phone: '+39 348 219 8840',
        address: 'Corso Vittorio Emanuele 18',
        city: 'Milano',
        postalCode: '20122',
        country: 'Italy'
      },
      paymentMethod: 'Online Payment (Demo Only)',
      paymentReference: 'Online Demo · Ref #4821',
      items: [
        { id: 'velvet-rose', name: 'Velvet Rose', size: '50ml', qty: 1, unitPrice: 215 }
      ],
      shippingFee: 0,
      subtotal: 215,
      total: 215
    },
    {
      orderId: 'MS-2026-3194',
      userId: 'usr-cust-02',
      customerEmail: 'aarav@atelierclient.com',
      createdAtMs: Date.now() - 5 * 86400000,
      placedDateText: 'Dec 10, 2026',
      minDays: 2,
      maxDays: 3,
      deliveryDays: '2–3 Business Days',
      estimatedDeliveryDate: 'Dec 12, 2026 – Dec 13, 2026',
      status: 'Delivered',
      customer: {
        name: 'Aarav Mehta',
        email: 'aarav@atelierclient.com',
        phone: '+91 98765 43210',
        address: '14 Lavelle Road',
        city: 'Bengaluru',
        postalCode: '560001',
        country: 'India'
      },
      paymentMethod: 'Cash on Delivery (Demo)',
      paymentReference: 'COD · Atelier Courier',
      items: [
        { id: 'oud-essence', name: 'Oud Essence', size: '50ml', qty: 1, unitPrice: 245 }
      ],
      shippingFee: 18,
      subtotal: 245,
      total: 263
    }
  ];

  function safeRead(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeWrite(key, list) {
    try {
      window.localStorage.setItem(key, JSON.stringify(list));
    } catch (err) {
      // Ignore
    }
  }

  function ensureOrders() {
    let orders = safeRead(ORDERS_KEY, null);
    if (!orders || !orders.length) {
      const legacy = safeRead(LEGACY_ORDERS_KEY, null);
      if (legacy && legacy.length) {
        orders = legacy.map(normalizeLegacyOrder);
      } else {
        orders = SEED_ORDERS.slice();
      }
      safeWrite(ORDERS_KEY, orders);
    }
    return orders;
  }

  function normalizeLegacyOrder(o) {
    const stepMap = { 1: 'Order Placed', 2: 'Processing', 3: 'Shipped', 4: 'Out for Delivery', 5: 'Delivered' };
    return Object.assign({}, o, {
      status: o.status || stepMap[o.statusStep] || 'Order Placed',
      customerEmail: (o.customer && o.customer.email) || o.customerEmail || '',
      paymentMethod: o.paymentMethod || (o.payment && o.payment.methodLabel) || 'Online Payment (Demo Only)',
      paymentReference: o.paymentReference || (o.payment && o.payment.maskedDetail) || 'Demo Reference'
    });
  }

  function getAllOrders() {
    return ensureOrders();
  }

  function getOrdersForUser(user) {
    const all = getAllOrders();
    if (!user) return [];
    const email = (user.email || '').toLowerCase();
    return all.filter(function (o) {
      return o.userId === user.id || (o.customerEmail && o.customerEmail.toLowerCase() === email);
    });
  }

  function getOrderById(orderId) {
    if (!orderId) return null;
    const norm = String(orderId).trim().toUpperCase();
    return getAllOrders().find(function (o) {
      return String(o.orderId || '').toUpperCase() === norm;
    }) || null;
  }

  function createOrder(payload) {
    const orders = getAllOrders();
    const orderId = 'MS-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
    const minDays = payload.minDays || 4;
    const maxDays = payload.maxDays || 5;

    function fmtFuture(days) {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    const order = {
      orderId: orderId,
      userId: payload.userId || null,
      customerEmail: payload.customer.email || '',
      createdAtMs: Date.now(),
      addedDays: 0,
      placedDateText: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      minDays: minDays,
      maxDays: maxDays,
      deliveryDays: minDays + '–' + maxDays + ' Business Days',
      estimatedDeliveryDate: fmtFuture(minDays) + ' – ' + fmtFuture(maxDays),
      status: 'Order Placed',
      statusStep: 1,
      customer: payload.customer,
      paymentMethod: payload.paymentMethod,
      paymentReference: payload.paymentReference,
      items: payload.items,
      shippingFee: payload.shippingFee || 0,
      subtotal: payload.subtotal || 0,
      total: payload.total || 0
    };

    orders.unshift(order);
    safeWrite(ORDERS_KEY, orders);
    return order;
  }

  function updateOrderStatus(orderId, newStatus) {
    if (ORDER_STATUSES.indexOf(newStatus) === -1) {
      return { ok: false, error: 'Invalid order status.' };
    }
    const orders = getAllOrders();
    const idx = orders.findIndex(function (o) { return o.orderId === orderId; });
    if (idx === -1) return { ok: false, error: 'Order not found.' };

    const statusToStep = {
      'Order Placed': 1,
      'Processing': 2,
      'Shipped': 3,
      'Out for Delivery': 4,
      'Delivered': 5,
      'Cancelled': 0
    };
    orders[idx].status = newStatus;
    orders[idx].statusStep = statusToStep[newStatus] !== undefined ? statusToStep[newStatus] : 1;
    safeWrite(ORDERS_KEY, orders);
    return { ok: true, order: orders[idx] };
  }

  ensureOrders();

  window.SYLVAN_ORDERS = {
    ORDERS_KEY: ORDERS_KEY,
    ORDER_STATUSES: ORDER_STATUSES,
    getAllOrders: getAllOrders,
    getOrdersForUser: getOrdersForUser,
    getOrderById: getOrderById,
    createOrder: createOrder,
    updateOrderStatus: updateOrderStatus
  };
})(window);
