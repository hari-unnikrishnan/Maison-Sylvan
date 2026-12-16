/* ==========================================================================
   MAISON SYLVAN — Authentication, Users & Wishlist Store (LocalStorage Demo)
   ========================================================================== */

(function (window) {
  'use strict';

  const USERS_KEY = 'atelier_users';
  const CURRENT_USER_KEY = 'atelier_current_user';
  const WISHLIST_KEY = 'atelier_wishlist';

  const SEED_USERS = [
    {
      id: 'usr-admin-atelier',
      role: 'ADMIN',
      fullName: 'Lorenzo Bellini',
      email: 'admin@atelier.com',
      password: 'Admin@123',
      phone: '+39 049 876 5432',
      avatar: '',
      address: 'Via Roma 42',
      city: 'Padova',
      state: 'Veneto',
      postalCode: '35122',
      country: 'Italy',
      createdAt: '2025-09-14'
    },
    {
      id: 'usr-cust-atelier',
      role: 'CUSTOMER',
      fullName: 'Elena Conti',
      email: 'customer@atelier.com',
      password: 'Customer@123',
      phone: '+39 348 219 8840',
      avatar: '',
      address: 'Corso Vittorio Emanuele 18',
      city: 'Milano',
      state: 'Lombardia',
      postalCode: '20122',
      country: 'Italy',
      createdAt: '2026-02-08'
    },
    {
      id: 'usr-cust-02',
      role: 'CUSTOMER',
      fullName: 'Aarav Mehta',
      email: 'aarav@atelierclient.com',
      password: 'Floral@123',
      phone: '+91 98765 43210',
      avatar: '',
      address: '14 Lavelle Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
      createdAt: '2026-06-19'
    }
  ];

  function safeRead(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Ignore storage quota errors gracefully
    }
  }

  function ensureSeedUsers() {
    const existing = safeRead(USERS_KEY, null);
    if (!Array.isArray(existing) || existing.length === 0) {
      safeWrite(USERS_KEY, SEED_USERS);
      return SEED_USERS.slice();
    }
    let changed = false;
    SEED_USERS.slice(0, 2).forEach(function (seed) {
      if (!existing.some(function (u) { return (u.email || '').toLowerCase() === seed.email.toLowerCase(); })) {
        existing.unshift(seed);
        changed = true;
      }
    });
    if (changed) {
      safeWrite(USERS_KEY, existing);
    }
    return existing;
  }

  function getAllUsers() {
    return ensureSeedUsers();
  }

  function sanitizeSessionUser(user, rememberMe) {
    return {
      id: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
      rememberMe: Boolean(rememberMe),
      loginAt: new Date().toISOString()
    };
  }

  function getCurrentUser() {
    const session = safeRead(CURRENT_USER_KEY, null);
    if (!session || !session.id) return null;
    const users = getAllUsers();
    const fullRecord = users.find(function (u) { return u.id === session.id; });
    return fullRecord ? Object.assign({}, fullRecord, { rememberMe: session.rememberMe }) : null;
  }

  function getDashboardPath(user) {
    const base = (document.body && document.body.dataset.base) || '';
    if (user && user.role === 'ADMIN') {
      return base + 'pages/admin-dashboard.html';
    }
    return base + 'pages/dashboard.html';
  }

  function registerUser(payload) {
    const users = getAllUsers();
    const emailNorm = String(payload.email || '').trim().toLowerCase();
    const fullName = String(payload.fullName || '').trim();
    const phone = String(payload.phone || '').trim();
    const password = String(payload.password || '');

    if (fullName.length < 2) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (phone.replace(/\D/g, '').length < 7) {
      return { ok: false, error: 'Please enter a valid phone number.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (users.some(function (u) { return u.email.toLowerCase() === emailNorm; })) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: 'usr-' + Date.now(),
      role: 'CUSTOMER',
      fullName: fullName,
      email: emailNorm,
      password: password,
      phone: phone,
      avatar: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
      createdAt: new Date().toISOString().slice(0, 10)
    };

    users.push(newUser);
    safeWrite(USERS_KEY, users);
    safeWrite(CURRENT_USER_KEY, sanitizeSessionUser(newUser, true));
    return { ok: true, user: newUser };
  }

  function loginUser(email, password, rememberMe) {
    const users = getAllUsers();
    const emailNorm = String(email || '').trim().toLowerCase();
    const pass = String(password || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!pass) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const found = users.find(function (u) {
      return u.email.toLowerCase() === emailNorm && u.password === pass;
    });

    if (!found) {
      return { ok: false, error: 'Invalid email or password. Use the demo credentials listed below.' };
    }

    safeWrite(CURRENT_USER_KEY, sanitizeSessionUser(found, rememberMe));
    return { ok: true, user: found };
  }

  function logoutUser() {
    try {
      window.localStorage.removeItem(CURRENT_USER_KEY);
    } catch (err) {
      // Ignore
    }
  }

  function updateProfile(userId, updates) {
    const users = getAllUsers();
    const idx = users.findIndex(function (u) { return u.id === userId; });
    if (idx === -1) return { ok: false, error: 'Account not found.' };

    const nextEmail = updates.email !== undefined ? String(updates.email).trim().toLowerCase() : users[idx].email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    const duplicate = users.some(function (u) {
      return u.id !== userId && u.email.toLowerCase() === nextEmail;
    });
    if (duplicate) {
      return { ok: false, error: 'Another account already uses this email address.' };
    }

    const updated = Object.assign({}, users[idx], {
      fullName: updates.fullName !== undefined ? String(updates.fullName).trim() : users[idx].fullName,
      email: nextEmail,
      phone: updates.phone !== undefined ? String(updates.phone).trim() : users[idx].phone,
      avatar: updates.avatar !== undefined ? updates.avatar : users[idx].avatar,
      address: updates.address !== undefined ? String(updates.address).trim() : users[idx].address,
      city: updates.city !== undefined ? String(updates.city).trim() : users[idx].city,
      state: updates.state !== undefined ? String(updates.state).trim() : users[idx].state,
      postalCode: updates.postalCode !== undefined ? String(updates.postalCode).trim() : users[idx].postalCode,
      country: updates.country !== undefined ? String(updates.country).trim() : users[idx].country
    });

    users[idx] = updated;
    safeWrite(USERS_KEY, users);

    const session = safeRead(CURRENT_USER_KEY, null);
    if (session && session.id === userId) {
      safeWrite(CURRENT_USER_KEY, sanitizeSessionUser(updated, session.rememberMe));
    }

    return { ok: true, user: updated };
  }

  function changePassword(userId, currentPassword, newPassword) {
    const users = getAllUsers();
    const idx = users.findIndex(function (u) { return u.id === userId; });
    if (idx === -1) return { ok: false, error: 'Account not found.' };
    if (users[idx].password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (String(newPassword || '').length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    users[idx].password = newPassword;
    safeWrite(USERS_KEY, users);
    return { ok: true };
  }

  function demoResetPassword(email, newPassword) {
    const users = getAllUsers();
    const emailNorm = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) {
      return { ok: false, error: 'Please enter a valid registered email address.' };
    }
    const idx = users.findIndex(function (u) { return u.email.toLowerCase() === emailNorm; });
    if (idx === -1) {
      return { ok: false, error: 'No registered demo account found for that email.' };
    }
    if (newPassword !== undefined) {
      if (String(newPassword).length < 6) {
        return { ok: false, error: 'New demo password must be at least 6 characters.' };
      }
      users[idx].password = newPassword;
      safeWrite(USERS_KEY, users);
    }
    return { ok: true, email: emailNorm, fullName: users[idx].fullName };
  }

  /* Wishlist Management (atelier_wishlist) */
  function getWishlistOwnerKey() {
    const user = getCurrentUser();
    return user ? user.id : 'guest';
  }

  function getWishlistMap() {
    const map = safeRead(WISHLIST_KEY, {});
    return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
  }

  function getWishlistIds() {
    const map = getWishlistMap();
    const list = map[getWishlistOwnerKey()];
    return Array.isArray(list) ? list : [];
  }

  function isWishlisted(productId) {
    return getWishlistIds().indexOf(productId) !== -1;
  }

  function toggleWishlist(productId) {
    const map = getWishlistMap();
    const key = getWishlistOwnerKey();
    const list = Array.isArray(map[key]) ? map[key].slice() : [];
    const idx = list.indexOf(productId);
    let added = false;
    if (idx === -1) {
      list.unshift(productId);
      added = true;
    } else {
      list.splice(idx, 1);
      added = false;
    }
    map[key] = list;
    safeWrite(WISHLIST_KEY, map);
    return { added: added, ids: list };
  }

  function removeFromWishlist(productId) {
    const map = getWishlistMap();
    const key = getWishlistOwnerKey();
    const list = Array.isArray(map[key]) ? map[key] : [];
    map[key] = list.filter(function (id) { return id !== productId; });
    safeWrite(WISHLIST_KEY, map);
    return map[key];
  }

  ensureSeedUsers();

  window.SYLVAN_AUTH = {
    USERS_KEY: USERS_KEY,
    CURRENT_USER_KEY: CURRENT_USER_KEY,
    WISHLIST_KEY: WISHLIST_KEY,
    SEED_USERS: SEED_USERS,
    getAllUsers: getAllUsers,
    getCurrentUser: getCurrentUser,
    getDashboardPath: getDashboardPath,
    registerUser: registerUser,
    loginUser: loginUser,
    logoutUser: logoutUser,
    updateProfile: updateProfile,
    changePassword: changePassword,
    demoResetPassword: demoResetPassword,
    getWishlistIds: getWishlistIds,
    isWishlisted: isWishlisted,
    toggleWishlist: toggleWishlist,
    removeFromWishlist: removeFromWishlist
  };
})(window);
