/* ==========================================================================
   MAISON SYLVAN — Account Modal, Sign In, Sign Up & Forgot Password Controller
   ========================================================================== */

(function (window, $) {
  'use strict';

  function getBase() {
    return (document.body && document.body.dataset.base) || '';
  }

  function escapeHtml(text) {
    return $('<div>').text(text || '').html();
  }

  function renderAccountModalContent() {
    const $modal = $('#accountDemoModal');
    if (!$modal.length || !window.SYLVAN_AUTH) return;

    const user = window.SYLVAN_AUTH.getCurrentUser();
    const base = getBase();

    // Update header account button badge/title cleanly
    const $acctBtns = $('[data-bs-target="#accountDemoModal"]');
    if (user) {
      $acctBtns.attr('title', 'Signed in as ' + user.fullName);
      $acctBtns.find('i').attr('class', 'bi bi-person-check-fill text-gold');
    } else {
      $acctBtns.attr('title', 'Atelier Account · Sign In');
      $acctBtns.find('i').attr('class', 'bi bi-person');
    }

    if (user) {
      const dashHref = window.SYLVAN_AUTH.getDashboardPath(user);
      const ordersCount = window.SYLVAN_ORDERS ? window.SYLVAN_ORDERS.getOrdersForUser(user).length : 0;
      const wishCount = window.SYLVAN_AUTH.getWishlistIds().length;
      const initials = (user.fullName || 'M').split(' ').map(function (s) { return s.charAt(0); }).slice(0, 2).join('').toUpperCase();
      const avatarHtml = user.avatar
        ? `<img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.fullName)}">`
        : `<span>${escapeHtml(initials)}</span>`;

      $modal.find('.modal-dialog').removeClass('modal-lg');
      $modal.find('.modal-content').html(`
        <div class="p-4">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div class="d-flex align-items-center gap-3">
              <div class="account-avatar-badge">${avatarHtml}</div>
              <div>
                <span class="dashboard-role-pill mb-1">${escapeHtml(user.role)}</span>
                <h4 class="font-serif fs-2 mb-0">${escapeHtml(user.fullName)}</h4>
                <p class="small text-muted mb-0">${escapeHtml(user.email)}</p>
              </div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <div class="row g-2 mb-4 text-center">
            <div class="col-6">
              <div class="bg-cream p-3 border">
                <div class="font-serif fs-3 text-forest">${ordersCount}</div>
                <div class="small text-uppercase text-muted" style="font-size: 0.66rem; letter-spacing: 0.14em;">Orders</div>
              </div>
            </div>
            <div class="col-6">
              <div class="bg-cream p-3 border">
                <div class="font-serif fs-3 text-forest">${wishCount}</div>
                <div class="small text-uppercase text-muted" style="font-size: 0.66rem; letter-spacing: 0.14em;">Wishlist</div>
              </div>
            </div>
          </div>

          <div class="d-grid gap-2">
            <a href="${dashHref}" class="btn-luxury">
              <span>${user.role === 'ADMIN' ? 'Open Admin Dashboard' : 'Open My Dashboard'}</span>
              <i class="bi bi-arrow-right"></i>
            </a>
            ${user.role === 'ADMIN' ? `<a href="${base}pages/dashboard.html" class="btn-luxury btn-luxury-outline btn-sm-luxury"><span>Customer View Dashboard</span></a>` : ''}
            <button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-open-tracking-modal">
              <i class="bi bi-box-seam"></i><span>Track My Orders</span>
            </button>
            <button type="button" id="modalSignOutBtn" class="btn btn-link text-danger small text-uppercase mt-1">
              Sign Out
            </button>
          </div>
        </div>
      `);
      return;
    }

    // Signed-Out Interactive Auth Modal (Sign In, Create Account, Forgot Password)
    $modal.find('.modal-dialog').addClass('modal-lg');
    $modal.find('.modal-content').html(`
      <div class="row g-0">
        <div class="col-md-5 auth-visual-panel d-none d-md-flex">
          <img src="${base}assets/images/brand-story.jpg" alt="Atelier Apothecary" class="auth-visual-bg">
          <div>
            <span class="eyebrow mb-2">Private Circle</span>
            <h3 class="font-serif display-6 text-white mb-2">Maison Sylvan</h3>
            <p class="small text-ivory-muted mb-0">Manage your fragrance wardrobe, saved wishlists, and Atelier orders.</p>
          </div>
          <div class="demo-cred-box text-dark bg-ivory border-0">
            <div class="fw-bold text-uppercase mb-1" style="font-size: 0.68rem; letter-spacing: 0.14em;">Quick Demo Fill</div>
            <div class="d-flex flex-wrap gap-1 mt-2">
              <button type="button" class="demo-cred-chip js-fill-demo" data-email="customer@atelier.com" data-pass="Customer@123">Customer</button>
              <button type="button" class="demo-cred-chip js-fill-demo" data-email="admin@atelier.com" data-pass="Admin@123">Admin</button>
            </div>
          </div>
        </div>
        <div class="col-md-7 p-4 p-lg-5 bg-ivory">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div class="auth-tab-nav mb-0 flex-grow-1" role="tablist">
              <button type="button" class="auth-tab-btn active js-auth-modal-tab" data-panel="signin">Sign In</button>
              <button type="button" class="auth-tab-btn js-auth-modal-tab" data-panel="signup">Create Account</button>
              <button type="button" class="auth-tab-btn js-auth-modal-tab" data-panel="forgot">Forgot</button>
            </div>
            <button type="button" class="btn-close ms-3" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <!-- Sign In Panel -->
          <div id="modalAuthSignin">
            <form id="modalSignInForm" novalidate>
              <div class="mb-3">
                <label for="modalLoginEmail" class="form-label small text-uppercase fw-semibold">Email Address</label>
                <input type="email" id="modalLoginEmail" class="form-control newsletter-input" placeholder="customer@atelier.com" required>
              </div>
              <div class="mb-3">
                <label for="modalLoginPassword" class="form-label small text-uppercase fw-semibold">Password</label>
                <div class="password-field-wrap">
                  <input type="password" id="modalLoginPassword" class="form-control newsletter-input pe-5" placeholder="Enter password" required>
                  <button type="button" class="password-toggle-btn js-toggle-password" data-target="#modalLoginPassword" aria-label="Show password">
                    <i class="bi bi-eye"></i>
                  </button>
                </div>
              </div>
              <div class="d-flex justify-content-between align-items-center mb-3 small">
                <label class="form-check-label d-flex align-items-center gap-2">
                  <input type="checkbox" id="modalRememberMe" class="form-check-input mt-0" checked>
                  <span>Remember me</span>
                </label>
                <button type="button" class="btn btn-link p-0 small text-forest js-auth-modal-tab" data-panel="forgot">Forgot password?</button>
              </div>
              <button type="submit" class="btn-luxury w-100 mb-2"><span>Sign In</span></button>
              <p id="modalLoginFeedback" class="form-feedback" role="status"></p>
            </form>
            <div class="d-flex justify-content-between align-items-center pt-3 mt-3 border-top small">
              <a href="${base}pages/login.html" class="text-forest text-decoration-underline">Full Sign In Page</a>
              <a href="${base}pages/register.html" class="text-forest text-decoration-underline">Full Registration Page</a>
            </div>
          </div>

          <!-- Create Account Panel -->
          <div id="modalAuthSignup" class="d-none">
            <form id="modalSignUpForm" novalidate>
              <div class="row g-2">
                <div class="col-12">
                  <label for="modalRegName" class="form-label small text-uppercase fw-semibold">Full Name</label>
                  <input type="text" id="modalRegName" class="form-control newsletter-input py-2" required>
                </div>
                <div class="col-md-6">
                  <label for="modalRegEmail" class="form-label small text-uppercase fw-semibold">Email</label>
                  <input type="email" id="modalRegEmail" class="form-control newsletter-input py-2" required>
                </div>
                <div class="col-md-6">
                  <label for="modalRegPhone" class="form-label small text-uppercase fw-semibold">Phone</label>
                  <input type="tel" id="modalRegPhone" class="form-control newsletter-input py-2" required>
                </div>
                <div class="col-md-6">
                  <label for="modalRegPass" class="form-label small text-uppercase fw-semibold">Password</label>
                  <input type="password" id="modalRegPass" class="form-control newsletter-input py-2" required>
                </div>
                <div class="col-md-6">
                  <label for="modalRegConfirm" class="form-label small text-uppercase fw-semibold">Confirm</label>
                  <input type="password" id="modalRegConfirm" class="form-control newsletter-input py-2" required>
                </div>
                <div class="col-12 mt-2">
                  <label class="form-check-label small d-flex align-items-center gap-2">
                    <input type="checkbox" id="modalRegTerms" class="form-check-input mt-0">
                    <span>I agree to the Terms &amp; Conditions (Demo Account)</span>
                  </label>
                </div>
              </div>
              <button type="submit" class="btn-luxury w-100 mt-3"><span>Create Account</span></button>
              <p id="modalRegFeedback" class="form-feedback" role="status"></p>
            </form>
          </div>

          <!-- Forgot Password Panel -->
          <div id="modalAuthForgot" class="d-none">
            <div class="demo-cred-box mb-3">
              <strong>Frontend Demo Mode:</strong> No actual reset email is transmitted. Enter your registered email below to reset your local demo password immediately.
            </div>
            <form id="modalForgotForm" novalidate>
              <div class="mb-3">
                <label for="modalForgotEmail" class="form-label small text-uppercase fw-semibold">Registered Email</label>
                <input type="email" id="modalForgotEmail" class="form-control newsletter-input" placeholder="customer@atelier.com" required>
              </div>
              <div class="mb-3">
                <label for="modalForgotNewPass" class="form-label small text-uppercase fw-semibold">New Demo Password</label>
                <input type="password" id="modalForgotNewPass" class="form-control newsletter-input" placeholder="Minimum 6 characters" required>
              </div>
              <button type="submit" class="btn-luxury w-100"><span>Reset Demo Password</span></button>
              <p id="modalForgotFeedback" class="form-feedback" role="status"></p>
            </form>
          </div>
        </div>
      </div>
    `);
  }

  $(function () {
    renderAccountModalContent();

    $(document).on('click', '.js-toggle-password', function () {
      const $input = $($(this).data('target'));
      if (!$input.length) return;
      const isPass = $input.attr('type') === 'password';
      $input.attr('type', isPass ? 'text' : 'password');
      $(this).find('i').attr('class', 'bi ' + (isPass ? 'bi-eye-slash' : 'bi-eye'));
    });

    $(document).on('click', '.js-auth-modal-tab', function () {
      const panel = $(this).data('panel');
      $('.auth-tab-btn.js-auth-modal-tab').removeClass('active').filter('[data-panel="' + panel + '"]').addClass('active');
      $('#modalAuthSignin, #modalAuthSignup, #modalAuthForgot').addClass('d-none');
      if (panel === 'signup') $('#modalAuthSignup').removeClass('d-none');
      else if (panel === 'forgot') $('#modalAuthForgot').removeClass('d-none');
      else $('#modalAuthSignin').removeClass('d-none');
    });

    $(document).on('click', '.js-fill-demo', function () {
      const email = $(this).data('email');
      const pass = $(this).data('pass');
      $('#modalLoginEmail, #loginPageEmail').val(email);
      $('#modalLoginPassword, #loginPagePassword').val(pass);
    });

    $(document).on('submit', '#modalSignInForm', function (e) {
      e.preventDefault();
      const res = window.SYLVAN_AUTH.loginUser(
        $('#modalLoginEmail').val(),
        $('#modalLoginPassword').val(),
        $('#modalRememberMe').is(':checked')
      );
      const $fb = $('#modalLoginFeedback').removeClass('is-error is-success');
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      $fb.addClass('is-success').text('Welcome back, ' + res.user.fullName + '. Redirecting...');
      window.setTimeout(function () {
        window.location.href = window.SYLVAN_AUTH.getDashboardPath(res.user);
      }, 650);
    });

    $(document).on('submit', '#modalSignUpForm', function (e) {
      e.preventDefault();
      const $fb = $('#modalRegFeedback').removeClass('is-error is-success');
      if (!$('#modalRegTerms').is(':checked')) {
        $fb.addClass('is-error').text('Please agree to the Terms & Conditions.');
        return;
      }
      if ($('#modalRegPass').val() !== $('#modalRegConfirm').val()) {
        $fb.addClass('is-error').text('Passwords do not match.');
        return;
      }
      const res = window.SYLVAN_AUTH.registerUser({
        fullName: $('#modalRegName').val(),
        email: $('#modalRegEmail').val(),
        phone: $('#modalRegPhone').val(),
        password: $('#modalRegPass').val()
      });
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      $fb.addClass('is-success').text('Account created! Redirecting to your dashboard...');
      window.setTimeout(function () {
        window.location.href = window.SYLVAN_AUTH.getDashboardPath(res.user);
      }, 650);
    });

    $(document).on('submit', '#modalForgotForm', function (e) {
      e.preventDefault();
      const res = window.SYLVAN_AUTH.demoResetPassword($('#modalForgotEmail').val(), $('#modalForgotNewPass').val());
      const $fb = $('#modalForgotFeedback').removeClass('is-error is-success');
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      $fb.addClass('is-success').text('Demo password updated for ' + res.email + '. No external email was sent. You may now Sign In.');
    });

    $(document).on('click', '#modalSignOutBtn', function () {
      window.SYLVAN_AUTH.logoutUser();
      renderAccountModalContent();
      if (window.SYLVAN_CART) {
        window.SYLVAN_CART.renderCart();
        window.SYLVAN_CART.showToast('You have signed out.');
      }
    });

    /* Dedicated Sign In Page (#loginPageForm) */
    $(document).on('submit', '#loginPageForm', function (e) {
      e.preventDefault();
      const res = window.SYLVAN_AUTH.loginUser(
        $('#loginPageEmail').val(),
        $('#loginPagePassword').val(),
        $('#loginPageRemember').is(':checked')
      );
      const $fb = $('#loginPageFeedback').removeClass('is-error is-success');
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      $fb.addClass('is-success').text('Sign in successful! Redirecting to dashboard...');
      window.setTimeout(function () {
        window.location.href = window.SYLVAN_AUTH.getDashboardPath(res.user);
      }, 600);
    });

    $(document).on('submit', '#loginPageForgotForm', function (e) {
      e.preventDefault();
      const res = window.SYLVAN_AUTH.demoResetPassword($('#forgotPageEmail').val(), $('#forgotPageNewPass').val());
      const $fb = $('#forgotPageFeedback').removeClass('is-error is-success');
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      $fb.addClass('is-success').text('Demo password updated for ' + res.email + ' (localStorage only — no email sent).');
    });

    /* Dedicated Register Page (#registerPageForm) */
    $(document).on('submit', '#registerPageForm', function (e) {
      e.preventDefault();
      const $fb = $('#registerPageFeedback').removeClass('is-error is-success');
      if (!$('#regPageTerms').is(':checked')) {
        $fb.addClass('is-error').text('Please agree to the Terms & Conditions.');
        return;
      }
      if ($('#regPagePassword').val() !== $('#regPageConfirm').val()) {
        $fb.addClass('is-error').text('Passwords do not match.');
        return;
      }
      const res = window.SYLVAN_AUTH.registerUser({
        fullName: $('#regPageName').val(),
        email: $('#regPageEmail').val(),
        phone: $('#regPagePhone').val(),
        password: $('#regPagePassword').val()
      });
      if (!res.ok) {
        $fb.addClass('is-error').text(res.error);
        return;
      }
      $fb.addClass('is-success').text('Welcome to Maison Sylvan! Redirecting to your dashboard...');
      window.setTimeout(function () {
        window.location.href = window.SYLVAN_AUTH.getDashboardPath(res.user);
      }, 650);
    });

    document.addEventListener('sylvan:ordersUpdated', renderAccountModalContent);
    document.addEventListener('sylvan:wishlistUpdated', renderAccountModalContent);
  });

  window.SYLVAN_ACCOUNT = {
    renderAccountModalContent: renderAccountModalContent
  };
})(window, jQuery);
