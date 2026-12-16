/* ==========================================================================
   MAISON SYLVAN — Shopping Bag (atelier_cart), Checkout & Order Tracking
   ========================================================================== */

(function (window, $) {
  'use strict';

  const STORAGE_KEY = 'atelier_cart';
  const LEGACY_CART_KEY = 'maison_sylvan_cart_v1';
  const PROMO_KEY = 'atelier_cart_promo';
  let activeTrackedOrderId = null;
  let autoTrackTimer = null;
  let lastAnimatedCartItem = null;

  // Worldwide Countries Dataset (ISO 3166-1 alpha-2, Name, International Dialing Code)
  const WORLDWIDE_COUNTRIES = [
    ['AF','Afghanistan','+93'],['AL','Albania','+355'],['DZ','Algeria','+213'],['AD','Andorra','+376'],
    ['AO','Angola','+244'],['AG','Antigua and Barbuda','+1-268'],['AR','Argentina','+54'],['AM','Armenia','+374'],
    ['AU','Australia','+61'],['AT','Austria','+43'],['AZ','Azerbaijan','+994'],['BS','Bahamas','+1-242'],
    ['BH','Bahrain','+973'],['BD','Bangladesh','+880'],['BB','Barbados','+1-246'],['BY','Belarus','+375'],
    ['BE','Belgium','+32'],['BZ','Belize','+501'],['BJ','Benin','+229'],['BT','Bhutan','+975'],
    ['BO','Bolivia','+591'],['BA','Bosnia and Herzegovina','+387'],['BW','Botswana','+267'],['BR','Brazil','+55'],
    ['BN','Brunei','+673'],['BG','Bulgaria','+359'],['BF','Burkina Faso','+226'],['BI','Burundi','+257'],
    ['CV','Cabo Verde','+238'],['KH','Cambodia','+855'],['CM','Cameroon','+237'],['CA','Canada','+1'],
    ['CF','Central African Republic','+236'],['TD','Chad','+235'],['CL','Chile','+56'],['CN','China','+86'],
    ['CO','Colombia','+57'],['KM','Comoros','+269'],['CG','Congo','+242'],['CD','Congo (DRC)','+243'],
    ['CR','Costa Rica','+506'],['CI',"Côte d'Ivoire",'+225'],['HR','Croatia','+385'],['CU','Cuba','+53'],
    ['CY','Cyprus','+357'],['CZ','Czechia','+420'],['DK','Denmark','+45'],['DJ','Djibouti','+253'],
    ['DM','Dominica','+1-767'],['DO','Dominican Republic','+1-809'],['EC','Ecuador','+593'],['EG','Egypt','+20'],
    ['SV','El Salvador','+503'],['GQ','Equatorial Guinea','+240'],['ER','Eritrea','+291'],['EE','Estonia','+372'],
    ['SZ','Eswatini','+268'],['ET','Ethiopia','+251'],['FJ','Fiji','+679'],['FI','Finland','+358'],
    ['FR','France','+33'],['GA','Gabon','+241'],['GM','Gambia','+220'],['GE','Georgia','+995'],
    ['DE','Germany','+49'],['GH','Ghana','+233'],['GR','Greece','+30'],['GD','Grenada','+1-473'],
    ['GT','Guatemala','+502'],['GN','Guinea','+224'],['GW','Guinea-Bissau','+245'],['GY','Guyana','+592'],
    ['HT','Haiti','+509'],['HN','Honduras','+504'],['HK','Hong Kong','+852'],['HU','Hungary','+36'],
    ['IS','Iceland','+354'],['IN','India','+91'],['ID','Indonesia','+62'],['IR','Iran','+98'],
    ['IQ','Iraq','+964'],['IE','Ireland','+353'],['IL','Israel','+972'],['IT','Italy','+39'],
    ['JM','Jamaica','+1-876'],['JP','Japan','+81'],['JO','Jordan','+962'],['KZ','Kazakhstan','+7'],
    ['KE','Kenya','+254'],['KI','Kiribati','+686'],['KW','Kuwait','+965'],['KG','Kyrgyzstan','+996'],
    ['LA','Laos','+856'],['LV','Latvia','+371'],['LB','Lebanon','+961'],['LS','Lesotho','+266'],
    ['LR','Liberia','+231'],['LY','Libya','+218'],['LI','Liechtenstein','+423'],['LT','Lithuania','+370'],
    ['LU','Luxembourg','+352'],['MO','Macao','+853'],['MG','Madagascar','+261'],['MW','Malawi','+265'],
    ['MY','Malaysia','+60'],['MV','Maldives','+960'],['ML','Mali','+223'],['MT','Malta','+356'],
    ['MH','Marshall Islands','+692'],['MR','Mauritania','+222'],['MU','Mauritius','+230'],['MX','Mexico','+52'],
    ['FM','Micronesia','+691'],['MD','Moldova','+373'],['MC','Monaco','+377'],['MN','Mongolia','+976'],
    ['ME','Montenegro','+382'],['MA','Morocco','+212'],['MZ','Mozambique','+258'],['MM','Myanmar','+95'],
    ['NA','Namibia','+264'],['NR','Nauru','+674'],['NP','Nepal','+977'],['NL','Netherlands','+31'],
    ['NZ','New Zealand','+64'],['NI','Nicaragua','+505'],['NE','Niger','+227'],['NG','Nigeria','+234'],
    ['KP','North Korea','+850'],['MK','North Macedonia','+389'],['NO','Norway','+47'],['OM','Oman','+968'],
    ['PK','Pakistan','+92'],['PW','Palau','+680'],['PS','Palestine','+970'],['PA','Panama','+507'],
    ['PG','Papua New Guinea','+675'],['PY','Paraguay','+595'],['PE','Peru','+51'],['PH','Philippines','+63'],
    ['PL','Poland','+48'],['PT','Portugal','+351'],['QA','Qatar','+974'],['RO','Romania','+40'],
    ['RU','Russia','+7'],['RW','Rwanda','+250'],['KN','Saint Kitts and Nevis','+1-869'],['LC','Saint Lucia','+1-758'],
    ['VC','Saint Vincent and the Grenadines','+1-784'],['WS','Samoa','+685'],['SM','San Marino','+378'],
    ['ST','Sao Tome and Principe','+239'],['SA','Saudi Arabia','+966'],['SN','Senegal','+221'],['RS','Serbia','+381'],
    ['SC','Seychelles','+248'],['SL','Sierra Leone','+232'],['SG','Singapore','+65'],['SK','Slovakia','+421'],
    ['SI','Slovenia','+386'],['SB','Solomon Islands','+677'],['SO','Somalia','+252'],['ZA','South Africa','+27'],
    ['KR','South Korea','+82'],['SS','South Sudan','+211'],['ES','Spain','+34'],['LK','Sri Lanka','+94'],
    ['SD','Sudan','+249'],['SR','Suriname','+597'],['SE','Sweden','+46'],['CH','Switzerland','+41'],
    ['SY','Syria','+963'],['TW','Taiwan','+886'],['TJ','Tajikistan','+992'],['TZ','Tanzania','+255'],
    ['TH','Thailand','+66'],['TL','Timor-Leste','+670'],['TG','Togo','+228'],['TO','Tonga','+676'],
    ['TT','Trinidad and Tobago','+1-868'],['TN','Tunisia','+216'],['TR','Turkey','+90'],['TM','Turkmenistan','+993'],
    ['TV','Tuvalu','+688'],['UG','Uganda','+256'],['UA','Ukraine','+380'],['AE','United Arab Emirates','+971'],
    ['GB','United Kingdom','+44'],['US','United States','+1'],['UY','Uruguay','+598'],['UZ','Uzbekistan','+998'],
    ['VU','Vanuatu','+678'],['VA','Vatican City','+379'],['VE','Venezuela','+58'],['VN','Vietnam','+84'],
    ['YE','Yemen','+967'],['ZM','Zambia','+260'],['ZW','Zimbabwe','+263']
  ].map(function (entry) {
    const flag = entry[0].replace(/./g, function (ch) {
      return String.fromCodePoint(127397 + ch.charCodeAt(0));
    });
    return { code: entry[0], name: entry[1], dial: entry[2], flag: flag };
  });

  function findCountryMatch(query) {
    if (!query) return null;
    const norm = String(query).trim().toLowerCase();
    return WORLDWIDE_COUNTRIES.find(function (c) {
      return c.name.toLowerCase() === norm || (c.name + ' (' + c.dial + ')').toLowerCase() === norm || c.code.toLowerCase() === norm;
    }) || null;
  }

  function setSelectedCountry(countryObj) {
    const target = countryObj || findCountryMatch('India') || WORLDWIDE_COUNTRIES[0];
    const formatted = target.name + ' (' + target.dial + ')';
    $('#orderCustomerCountry').val(formatted);
    $('#countrySelectedFlag').text(target.flag);
    $('#countrySelectedText').text(formatted);
    $('#countrySelectBtn').removeClass('is-invalid').attr('data-country-code', target.code);
    renderCountryOptions($('#countrySearchInput').val() || '');
  }

  function renderCountryOptions(filterText) {
    const $list = $('#countryOptionsList');
    if (!$list.length) return;
    const q = $.trim(filterText || '').toLowerCase();
    const selectedCode = $('#countrySelectBtn').attr('data-country-code') || 'IN';

    const matches = WORLDWIDE_COUNTRIES.filter(function (c) {
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.dial.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
    });

    if (!matches.length) {
      $list.html('<li class="px-3 py-2 small text-muted">No matching countries found.</li>');
      return;
    }

    const html = matches.map(function (c, idx) {
      const isSelected = c.code === selectedCode;
      return `
        <li
          class="country-option-item ${isSelected ? 'is-selected is-focused' : (idx === 0 && q ? 'is-focused' : '')}"
          role="option"
          aria-selected="${isSelected}"
          data-code="${c.code}"
        >
          <span class="d-flex align-items-center gap-2 text-truncate">
            <span class="country-flag-glyph" aria-hidden="true">${c.flag}</span>
            <span class="text-truncate">${escapeHtml(c.name)}</span>
          </span>
          <span class="country-option-dial">${escapeHtml(c.dial)}</span>
        </li>
      `;
    }).join('');
    $list.html(html);
  }

  function loadPromoCode() {
    try {
      return (window.localStorage.getItem(PROMO_KEY) || '').trim().toUpperCase();
    } catch (err) {
      return '';
    }
  }

  function savePromoCode(code) {
    try {
      if (code) window.localStorage.setItem(PROMO_KEY, code);
      else window.localStorage.removeItem(PROMO_KEY);
    } catch (err) {}
  }

  function computeBagTotals(items) {
    const subtotal = items.reduce(function (sum, item) {
      const prod = window.SYLVAN_DATA.getProductById(item.id);
      return sum + (prod ? getUnitPrice(prod, item.size) * item.qty : 0);
    }, 0);
    const shipping = subtotal === 0 ? 0 : (subtotal >= 250 ? 0 : 15);
    const promo = loadPromoCode();
    let discount = 0;
    let discountLabel = 'Discount';
    if (promo === 'ATELIER10' || promo === 'SYLVAN10') {
      discount = Math.round(subtotal * 0.1);
      discountLabel = 'Discount (' + promo + ' · 10%)';
    } else if (subtotal >= 400) {
      discount = Math.round(subtotal * 0.1);
      discountLabel = 'Atelier Privilege (10%)';
    }
    const finalTotal = Math.max(0, subtotal + shipping - discount);
    return { subtotal: subtotal, shipping: shipping, discount: discount, discountLabel: discountLabel, finalTotal: finalTotal, promo: promo };
  }

  function stopAutoTrack() {
    if (autoTrackTimer) {
      window.clearInterval(autoTrackTimer);
      autoTrackTimer = null;
    }
  }

  function loadCart() {
    try {
      let raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const legacy = window.localStorage.getItem(LEGACY_CART_KEY);
        if (legacy) {
          window.localStorage.setItem(STORAGE_KEY, legacy);
          raw = legacy;
        }
      }
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveCart(items) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      // Ignore quota errors
    }
  }

  function escapeHtml(text) {
    return $('<div>').text(text || '').html();
  }

  function showToast(message) {
    const $toast = $('#atelierToast');
    if (!$toast.length) return;
    $toast.text(message).addClass('is-shown');
    window.clearTimeout($toast.data('timer'));
    const timer = window.setTimeout(function () {
      $toast.removeClass('is-shown');
    }, 3000);
    $toast.data('timer', timer);
  }

  function getUnitPrice(product, size) {
    if (!product) return 0;
    const base = product.price || product.price50 || 0;
    return size === '100ml' ? (product.price100 || Math.round(base * 1.38)) : base;
  }

  function formatFutureDate(daysAhead) {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function injectCheckoutAndTrackingModals() {
    if (!$('#checkoutOrderModal').length) {
      $('body').append(`
        <div class="modal fade luxury-modal" id="checkoutOrderModal" tabindex="-1" aria-labelledby="checkoutModalTitle" aria-hidden="true">
          <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content">
              <div class="modal-header border-bottom px-4 py-3">
                <div>
                  <span class="eyebrow mb-1">Atelier Checkout</span>
                  <h3 class="font-serif fs-2 mb-0" id="checkoutModalTitle">Place Your Fragrance Order</h3>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close checkout"></button>
              </div>
              <div class="modal-body p-4 p-lg-5">
                <form id="placeOrderForm" novalidate>
                  <div class="row g-4 g-lg-5">
                    <div class="col-lg-7">
                      <h4 class="font-serif fs-4 mb-3">1. Customer &amp; Shipping Details</h4>
                      <div class="row g-3 mb-4">
                        <div class="col-md-6">
                          <label for="orderCustomerName" class="form-label small text-uppercase fw-semibold">Full Name *</label>
                          <input type="text" id="orderCustomerName" class="form-control newsletter-input" placeholder="Elena Conti" required>
                        </div>
                        <div class="col-md-6">
                          <label for="orderCustomerEmail" class="form-label small text-uppercase fw-semibold">Email Address *</label>
                          <input type="email" id="orderCustomerEmail" class="form-control newsletter-input" placeholder="elena@example.com" required>
                        </div>
                        <div class="col-md-6">
                          <label for="orderCustomerPhone" class="form-label small text-uppercase fw-semibold">Phone Number *</label>
                          <input type="tel" id="orderCustomerPhone" class="form-control newsletter-input" placeholder="+39 348 219 8840" required>
                        </div>
                        <div class="col-md-6">
                          <label for="countrySelectBtn" class="form-label small text-uppercase fw-semibold">Country *</label>
                          <div class="atelier-country-select" id="atelierCountrySelect">
                            <input type="hidden" id="orderCustomerCountry" value="India (+91)" required>
                            <button
                              type="button"
                              id="countrySelectBtn"
                              class="country-select-trigger"
                              aria-haspopup="listbox"
                              aria-expanded="false"
                              aria-controls="countryOptionsList"
                              data-country-code="IN"
                            >
                              <span class="d-flex align-items-center gap-2 text-truncate">
                                <span id="countrySelectedFlag" class="country-flag-glyph" aria-hidden="true">&#127470;&#127475;</span>
                                <span id="countrySelectedText" class="text-truncate">India (+91)</span>
                              </span>
                              <i class="bi bi-chevron-down country-trigger-chevron" aria-hidden="true"></i>
                            </button>
                            <div class="country-dropdown-panel" id="countryDropdownPanel">
                              <div class="country-search-header">
                                <i class="bi bi-search country-search-icon" aria-hidden="true"></i>
                                <input
                                  type="search"
                                  id="countrySearchInput"
                                  class="country-search-input"
                                  placeholder="Search country or dialing code..."
                                  aria-label="Search country"
                                  autocomplete="off"
                                >
                              </div>
                              <ul id="countryOptionsList" class="country-options-list" role="listbox" aria-label="Worldwide countries"></ul>
                            </div>
                          </div>
                        </div>
                        <div class="col-12">
                          <label for="orderCustomerAddress" class="form-label small text-uppercase fw-semibold">Shipping Address *</label>
                          <input type="text" id="orderCustomerAddress" class="form-control newsletter-input" placeholder="Street, House / Suite No." required>
                        </div>
                        <div class="col-md-7">
                          <label for="orderCustomerCity" class="form-label small text-uppercase fw-semibold">City *</label>
                          <input type="text" id="orderCustomerCity" class="form-control newsletter-input" placeholder="Milano" required>
                        </div>
                        <div class="col-md-5">
                          <label for="orderCustomerPin" class="form-label small text-uppercase fw-semibold">Postal Code *</label>
                          <input type="text" id="orderCustomerPin" class="form-control newsletter-input" placeholder="20122" required>
                        </div>
                      </div>

                      <h4 class="font-serif fs-4 mb-3">2. Delivery Speed</h4>
                      <div class="row g-2 mb-4">
                        <div class="col-md-6">
                          <div class="delivery-option-card js-delivery-option active" data-speed="standard" data-fee="0" data-min-days="4" data-max-days="5" role="button" tabindex="0">
                            <div>
                              <div class="small fw-semibold text-uppercase">Standard Courier</div>
                              <div class="small text-muted">4&ndash;5 Business Days</div>
                            </div>
                            <span class="small fw-bold text-forest">FREE</span>
                          </div>
                        </div>
                        <div class="col-md-6">
                          <div class="delivery-option-card js-delivery-option" data-speed="express" data-fee="18" data-min-days="2" data-max-days="3" role="button" tabindex="0">
                            <div>
                              <div class="small fw-semibold text-uppercase">Express Atelier</div>
                              <div class="small text-muted">2&ndash;3 Business Days</div>
                            </div>
                            <span class="small fw-bold text-forest">+$18</span>
                          </div>
                        </div>
                      </div>

                      <h4 class="font-serif fs-4 mb-3">3. Payment Option (Frontend Demo)</h4>
                      <div class="payment-method-grid mb-3" role="group" aria-label="Select payment method">
                        <button type="button" class="payment-method-card js-payment-method active" data-method="cod">
                          <i class="bi bi-cash-coin"></i>
                          <span class="pm-title">Cash on Delivery</span>
                        </button>
                        <button type="button" class="payment-method-card js-payment-method" data-method="gpay">
                          <i class="bi bi-google"></i>
                          <span class="pm-title">Online · GPay</span>
                        </button>
                        <button type="button" class="payment-method-card js-payment-method" data-method="visa">
                          <span class="visa-mark">VISA</span>
                          <span class="pm-title">Online · Card / Visa</span>
                        </button>
                      </div>

                      <div id="paymentPanelCod" class="bg-cream p-3 border mb-3 small">
                        <div class="fw-semibold text-uppercase text-forest mb-1">Cash on Delivery (Demo)</div>
                        <p class="mb-0 text-muted">Pay in cash upon courier arrival. Simulated order confirmation with no real billing.</p>
                      </div>

                      <div id="paymentPanelGpay" class="bg-cream p-3 border mb-3 d-none">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                          <span class="small fw-semibold text-uppercase text-forest">Online Payment · Google Pay (Demo Only)</span>
                          <span class="demo-badge">Simulated</span>
                        </div>
                        <label for="gpayUpiId" class="form-label small text-muted">Enter GPay UPI ID or 10-digit mobile number *</label>
                        <input type="text" id="gpayUpiId" class="form-control newsletter-input" placeholder="e.g. elena@okicici or 9876543210">
                      </div>

                      <div id="paymentPanelCard" class="bg-cream p-3 border mb-3 d-none">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                          <span class="small fw-semibold text-uppercase text-forest">Online Payment · Card / Visa (Demo Only)</span>
                          <span class="demo-badge">No Real Charge</span>
                        </div>
                        <div class="row g-3">
                          <div class="col-12">
                            <label for="cardHolderName" class="form-label small text-uppercase fw-semibold">Cardholder Name *</label>
                            <input type="text" id="cardHolderName" class="form-control newsletter-input" placeholder="Name on card">
                          </div>
                          <div class="col-12">
                            <label for="cardNumberInput" class="form-label small text-uppercase fw-semibold">Card Number *</label>
                            <input type="text" id="cardNumberInput" class="form-control newsletter-input" maxlength="19" inputmode="numeric" placeholder="4532 •••• •••• ••••">
                          </div>
                          <div class="col-6">
                            <label for="cardExpiryInput" class="form-label small text-uppercase fw-semibold">Expiry (MM/YY) *</label>
                            <input type="text" id="cardExpiryInput" class="form-control newsletter-input" maxlength="5" placeholder="08/29">
                          </div>
                          <div class="col-6">
                            <label for="cardCvvInput" class="form-label small text-uppercase fw-semibold">CVV *</label>
                            <input type="password" id="cardCvvInput" class="form-control newsletter-input" maxlength="4" inputmode="numeric" placeholder="•••">
                          </div>
                        </div>
                      </div>

                      <p id="checkoutFormFeedback" class="form-feedback" role="status" aria-live="polite"></p>
                    </div>

                    <div class="col-lg-5">
                      <div class="bg-cream p-4 border h-100 d-flex flex-column justify-content-between">
                        <div>
                          <h4 class="font-serif fs-3 mb-3">Order Summary</h4>
                          <div id="checkoutItemsList" class="mb-3"></div>
                          <div class="border-top pt-3 small">
                            <div class="d-flex justify-content-between mb-2">
                              <span class="text-muted">Subtotal</span>
                              <span id="checkoutSubtotalVal" class="fw-semibold">$0</span>
                            </div>
                            <div class="d-flex justify-content-between mb-2">
                              <span class="text-muted">Delivery (<span id="checkoutDeliveryDaysLabel">4–5 Days</span>)</span>
                              <span id="checkoutShippingVal" class="fw-semibold">FREE</span>
                            </div>
                            <div class="d-flex justify-content-between align-items-baseline border-top pt-3 mt-2">
                              <span class="text-uppercase fw-bold">Total</span>
                              <span id="checkoutTotalVal" class="font-serif fs-2 text-forest">$0</span>
                            </div>
                          </div>
                        </div>

                        <div class="mt-4">
                          <div class="p-3 bg-ivory border mb-3 small">
                            <div class="fw-semibold text-forest mb-1"><i class="bi bi-truck me-1"></i> Estimated Delivery</div>
                            <div id="checkoutEtaWindow" class="text-muted">4&ndash;5 Business Days</div>
                          </div>
                          <button type="submit" class="btn-luxury w-100">
                            <span>Confirm Demo Order</span>
                            <i class="bi bi-check2-circle"></i>
                          </button>
                          <p class="small text-muted text-center mt-2 mb-0" style="font-size: 0.72rem;">
                            Demo Checkout — Order &amp; tracking saved locally in your browser.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      `);
    }

    if (!$('#orderTrackingModal').length) {
      $('body').append(`
        <div class="modal fade luxury-modal" id="orderTrackingModal" tabindex="-1" aria-labelledby="trackingModalTitle" aria-hidden="true">
          <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content">
              <div class="modal-header border-bottom px-4 py-3">
                <div>
                  <span class="eyebrow mb-1">Atelier Dispatch</span>
                  <h3 class="font-serif fs-2 mb-0" id="trackingModalTitle">Order Tracking &amp; Details</h3>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close tracking"></button>
              </div>
              <div class="modal-body p-4 p-lg-5">
                <div class="d-flex flex-column flex-sm-row gap-2 mb-4">
                  <input type="text" id="trackOrderSearchInput" class="form-control newsletter-input py-2" placeholder="Enter Order ID (e.g. MS-2026-...)">
                  <button type="button" id="trackOrderSearchBtn" class="btn-luxury btn-sm-luxury flex-shrink-0">
                    <span>Track Order</span>
                  </button>
                </div>
                <div id="orderHistoryTabs" class="d-flex flex-wrap gap-2 mb-4"></div>
                <div id="trackingOrderContent"></div>
              </div>
            </div>
          </div>
        </div>
      `);
    }
  }

  function renderCart() {
    const items = loadCart();
    const totalQty = items.reduce(function (sum, item) { return sum + item.qty; }, 0);
    const totals = computeBagTotals(items);

    $('.js-cart-count').text(totalQty);
    $('#cartHeaderItemWord').text(totalQty === 1 ? 'item' : 'items');
    $('#cartSubtotal').text('$' + totals.subtotal.toLocaleString('en-US'));
    $('#cartShippingCharges').text(totals.shipping === 0 ? 'Complimentary' : '$' + totals.shipping);
    $('#cartDiscountLabel').text(totals.discountLabel);
    $('#cartDiscountAmount').text(totals.discount > 0 ? '−$' + totals.discount.toLocaleString('en-US') : '$0');
    $('#cartFinalTotal').text('$' + totals.finalTotal.toLocaleString('en-US'));

    const $container = $('#cartItemsContainer');
    const $footer = $('#cartDrawerFooter');
    if (!$container.length) return;

    const currentUser = window.SYLVAN_AUTH ? window.SYLVAN_AUTH.getCurrentUser() : null;
    const orders = window.SYLVAN_ORDERS
      ? (currentUser ? window.SYLVAN_ORDERS.getOrdersForUser(currentUser) : window.SYLVAN_ORDERS.getAllOrders())
      : [];

    const trackBtnHtml = orders.length
      ? `<button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury mt-3 js-open-tracking-modal"><i class="bi bi-box-seam"></i><span>Track Orders (${orders.length})</span></button>`
      : '';

    if (!items.length) {
      $container.html(`
        <div class="text-center py-5 px-2">
          <i class="bi bi-bag fs-1 text-muted d-block mb-3"></i>
          <h4 class="font-serif fs-3 mb-2">Your Fragrance Collection Awaits</h4>
          <p class="text-muted small mb-4">Your shopping bag is currently empty. Explore our botanical extraits to begin curating your scent wardrobe.</p>
          <div class="d-flex flex-column align-items-center gap-2">
            <a href="${window.SYLVAN_DATA.resolveAsset('pages/collections.html')}" class="btn-luxury btn-sm-luxury">
              <span>Explore Fragrances</span>
            </a>
            ${trackBtnHtml}
          </div>
        </div>
      `);
      $footer.addClass('d-none');
      return;
    }

    $footer.removeClass('d-none');
    const html = items.map(function (item, idx) {
      const prod = window.SYLVAN_DATA.getProductById(item.id);
      if (!prod) return '';
      const unitPrice = getUnitPrice(prod, item.size);
      const lineTotal = unitPrice * item.qty;
      const isPop = lastAnimatedCartItem && lastAnimatedCartItem.id === prod.id && lastAnimatedCartItem.size === item.size;
      return `
        <article class="cart-bag-card" style="animation-delay: ${Math.min(idx * 45, 220)}ms;" data-cart-id="${prod.id}" data-cart-size="${item.size}">
          <div class="cart-bag-thumb">
            <img ${window.SYLVAN_DATA.buildImageAttributes(prod.image, prod.name, '')}>
          </div>
          <div class="d-flex flex-column justify-content-between min-w-0">
            <div>
              <div class="d-flex justify-content-between align-items-start gap-2">
                <h5 class="font-serif fs-5 mb-0 text-truncate">${escapeHtml(prod.name)}</h5>
                <button type="button" class="cart-remove-link js-cart-remove" data-id="${prod.id}" data-size="${item.size}" aria-label="Remove ${escapeHtml(prod.name)}">
                  <i class="bi bi-trash3"></i>
                </button>
              </div>
              <p class="small text-muted mb-1">${escapeHtml(prod.category)} &middot; ${escapeHtml(item.size)}</p>
              <p class="small text-muted mb-2" style="font-size: 0.74rem;">${escapeHtml(prod.concentration || 'Extrait de Parfum')} &middot; $${unitPrice} each</p>
            </div>
            <div class="d-flex justify-content-between align-items-center pt-1">
              <div class="cart-qty-control">
                <button type="button" class="cart-qty-btn js-cart-dec" data-id="${prod.id}" data-size="${item.size}" aria-label="Decrease quantity">&minus;</button>
                <span class="cart-qty-value ${isPop ? 'is-pop' : ''}">${item.qty}</span>
                <button type="button" class="cart-qty-btn js-cart-inc" data-id="${prod.id}" data-size="${item.size}" aria-label="Increase quantity">&plus;</button>
              </div>
              <span class="font-serif fs-5 fw-semibold text-forest">$${lineTotal.toLocaleString('en-US')}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    $container.html(html);
    lastAnimatedCartItem = null;
    if (window.SYLVAN_MEDIA) {
      window.SYLVAN_MEDIA.hydrateImages($container[0], window.SYLVAN_DATA.resolveAsset('assets/images/collection-signature.jpg'));
    }

    const $existingFooterTrack = $footer.find('.js-open-tracking-modal');
    if (orders.length && !$existingFooterTrack.length) {
      $footer.find('.cart-footer-actions').append(
        `<button type="button" class="btn btn-link p-0 small text-uppercase text-forest text-decoration-underline js-open-tracking-modal">Track Orders (${orders.length})</button>`
      );
    } else if (orders.length && $existingFooterTrack.length) {
      $existingFooterTrack.text(`Track Orders (${orders.length})`);
    } else if (!orders.length && $existingFooterTrack.length) {
      $existingFooterTrack.remove();
    }
  }

  function prefillCheckoutFromUser() {
    if (!window.SYLVAN_AUTH) return;
    const user = window.SYLVAN_AUTH.getCurrentUser();
    if (!user) return;
    if (!$('#orderCustomerName').val()) $('#orderCustomerName').val(user.fullName || '');
    if (!$('#orderCustomerEmail').val()) $('#orderCustomerEmail').val(user.email || '');
    if (!$('#orderCustomerPhone').val()) $('#orderCustomerPhone').val(user.phone || '');
    if (!$('#orderCustomerAddress').val()) $('#orderCustomerAddress').val(user.address || '');
    if (!$('#orderCustomerCity').val()) $('#orderCustomerCity').val(user.city || '');
    if (!$('#orderCustomerPin').val()) $('#orderCustomerPin').val(user.postalCode || '');
    if (user.country) {
      const matched = findCountryMatch(user.country);
      if (matched) setSelectedCountry(matched);
    } else {
      setSelectedCountry(findCountryMatch('India'));
    }
  }

  function refreshCheckoutSummary() {
    const items = loadCart();
    const totals = computeBagTotals(items);
    const subtotal = totals.subtotal;

    const $activeDelivery = $('.js-delivery-option.active');
    const selectedDeliveryFee = parseInt($activeDelivery.data('fee') || 0, 10);
    const shippingFee = selectedDeliveryFee > 0 ? selectedDeliveryFee : totals.shipping;
    const minDays = parseInt($activeDelivery.data('min-days') || 4, 10);
    const maxDays = parseInt($activeDelivery.data('max-days') || 5, 10);
    const total = Math.max(0, subtotal + shippingFee - totals.discount);

    const listHtml = items.map(function (item) {
      const prod = window.SYLVAN_DATA.getProductById(item.id);
      if (!prod) return '';
      const lineTotal = getUnitPrice(prod, item.size) * item.qty;
      return `
        <div class="d-flex justify-content-between align-items-center py-2 border-bottom small">
          <div>
            <span class="fw-semibold">${prod.name}</span>
            <span class="text-muted"> (${item.size} &times; ${item.qty})</span>
          </div>
          <span class="fw-semibold">$${lineTotal.toLocaleString('en-US')}</span>
        </div>
      `;
    }).join('');

    $('#checkoutItemsList').html(listHtml);
    $('#checkoutSubtotalVal').text('$' + subtotal.toLocaleString('en-US'));
    $('#checkoutDeliveryDaysLabel').text(minDays + '–' + maxDays + ' Days');
    $('#checkoutShippingVal').text(shippingFee === 0 ? 'FREE' : '$' + shippingFee);
    $('#checkoutTotalVal').text('$' + total.toLocaleString('en-US'));
    $('#checkoutEtaWindow').text(
      minDays + '–' + maxDays + ' Business Days (' + formatFutureDate(minDays) + ' – ' + formatFutureDate(maxDays) + ')'
    );
  }

  function getOrderSteps(order) {
    const baseMs = order.createdAtMs || Date.now();
    const minD = order.minDays || 4;
    const maxD = order.maxDays || 5;
    const shipDay = maxD <= 3 ? 1 : 2;
    const outDay = maxD <= 3 ? 2 : 3;

    function fmtOffset(days) {
      const d = new Date(baseMs);
      d.setDate(d.getDate() + days);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    return [
      { num: 1, status: 'Order Placed', dayOffset: 0, dayLabel: 'Day 0 (' + fmtOffset(0) + ')', desc: 'Order received & confirmed.' },
      { num: 2, status: 'Processing', dayOffset: 1, dayLabel: '+1 Day (' + fmtOffset(1) + ')', desc: 'Botanical flacon inspected & packed.' },
      { num: 3, status: 'Shipped', dayOffset: shipDay, dayLabel: '+' + shipDay + ' Days (' + fmtOffset(shipDay) + ')', desc: 'Dispatched with Atelier courier.' },
      { num: 4, status: 'Out for Delivery', dayOffset: outDay, dayLabel: '+' + outDay + ' Days (' + fmtOffset(outDay) + ')', desc: 'Arrived at local hub · out for delivery.' },
      { num: 5, status: 'Delivered', dayOffset: maxD, dayLabel: '+' + minD + '–' + maxD + ' Days (' + fmtOffset(maxD) + ')', desc: 'Delivered to recipient address.' }
    ];
  }

  function renderOrderTracking(selectedOrderId) {
    const currentUser = window.SYLVAN_AUTH ? window.SYLVAN_AUTH.getCurrentUser() : null;
    const orders = window.SYLVAN_ORDERS
      ? (currentUser ? window.SYLVAN_ORDERS.getOrdersForUser(currentUser) : window.SYLVAN_ORDERS.getAllOrders())
      : [];

    const $tabs = $('#orderHistoryTabs');
    const $content = $('#trackingOrderContent');
    if (!$content.length) return;

    if (!orders.length) {
      $tabs.empty();
      $content.html(`
        <div class="text-center py-4">
          <i class="bi bi-box-seam fs-1 text-muted d-block mb-3"></i>
          <h4 class="font-serif fs-3 mb-2">No Orders Found</h4>
          <p class="small text-muted mb-0">Place an order from your Shopping Bag to track delivery stages here.</p>
        </div>
      `);
      return;
    }

    const lookupId = selectedOrderId || activeTrackedOrderId;
    let order = lookupId
      ? orders.find(function (o) { return o.orderId.toUpperCase() === String(lookupId).toUpperCase(); })
      : orders[0];
    if (!order && selectedOrderId && window.SYLVAN_ORDERS) {
      order = window.SYLVAN_ORDERS.getOrderById(selectedOrderId);
    }

    if (order) {
      activeTrackedOrderId = order.orderId;
      $('#trackOrderSearchInput').val(order.orderId);
    }

    const tabsHtml = orders.map(function (o) {
      const isActive = order && o.orderId === order.orderId ? 'active' : '';
      return `<button type="button" class="order-history-pill js-select-tracked-order ${isActive}" data-order-id="${escapeHtml(o.orderId)}">${escapeHtml(o.orderId)}</button>`;
    }).join('');
    $tabs.html(tabsHtml);

    if (!order) {
      $content.html(`<div class="alert alert-warning rounded-0 small mb-0">No order found matching <strong>${escapeHtml(selectedOrderId)}</strong>.</div>`);
      return;
    }

    const steps = getOrderSteps(order);
    const statusIndexMap = { 'Order Placed': 1, 'Processing': 2, 'Shipped': 3, 'Out for Delivery': 4, 'Delivered': 5, 'Cancelled': 0 };
    const step = statusIndexMap[order.status] !== undefined ? statusIndexMap[order.status] : 1;
    const isCancelled = order.status === 'Cancelled';
    const currentStage = isCancelled ? { title: 'Cancelled', desc: 'This demo order was cancelled.' } : (steps[step - 1] || steps[0]);

    const timelineHtml = isCancelled
      ? `<div class="alert alert-danger rounded-0 small mb-4">Order Status: <strong>Cancelled</strong></div>`
      : `<div class="tracking-timeline mb-4">${steps.map(function (s) {
          const cls = s.num < step ? 'is-complete' : (s.num === step ? 'is-complete is-current' : '');
          return `
            <div class="tracking-step ${cls}">
              <span class="tracking-step-dot">${s.num <= step ? '<i class="bi bi-check-lg"></i>' : s.num}</span>
              <div class="small fw-semibold text-uppercase" style="font-size: 0.7rem;">${s.status}</div>
              <div class="small opacity-75 mt-1" style="font-size: 0.68rem;">${s.dayLabel}</div>
            </div>
          `;
        }).join('')}</div>`;

    const itemsHtml = order.items.map(function (item) {
      return `
        <div class="d-flex justify-content-between py-2 border-bottom small">
          <span>${escapeHtml(item.name)} (${escapeHtml(item.size)} &times; ${item.qty})</span>
          <span class="fw-semibold">$${(item.unitPrice * item.qty).toLocaleString('en-US')}</span>
        </div>
      `;
    }).join('');

    $content.html(`
      <div class="bg-cream p-3 p-md-4 border mb-3">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
          <div>
            <span class="small text-uppercase text-gold fw-bold">Order ${escapeHtml(order.orderId)}</span>
            <h4 class="font-serif fs-3 mb-1">${escapeHtml(order.status)}</h4>
            <p class="small text-muted mb-0">${escapeHtml(currentStage.desc)}</p>
          </div>
          <div class="text-md-end">
            <div class="badge bg-dark rounded-0 px-3 py-2 text-uppercase">${escapeHtml(order.deliveryDays || '4–5 Business Days')}</div>
            <div class="small text-muted mt-1">Estimated Arrival: <strong>${escapeHtml(order.estimatedDeliveryDate)}</strong></div>
          </div>
        </div>
      </div>

      ${timelineHtml}

      <div class="row g-3 mb-4">
        <div class="col-md-6">
          <div class="bg-ivory p-3 border h-100 small">
            <div class="text-uppercase fw-bold text-forest mb-2"><i class="bi bi-person-lines-fill me-1"></i> Customer Details</div>
            <div><strong>Name:</strong> ${escapeHtml(order.customer.name)}</div>
            <div><strong>Email:</strong> ${escapeHtml(order.customer.email || '')}</div>
            <div><strong>Phone:</strong> ${escapeHtml(order.customer.phone)}</div>
            <div><strong>Address:</strong> ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)} ${escapeHtml(order.customer.postalCode || order.customer.postal || '')}, ${escapeHtml(order.customer.country || '')}</div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="bg-ivory p-3 border h-100 small">
            <div class="text-uppercase fw-bold text-forest mb-2"><i class="bi bi-shield-check me-1"></i> Payment &amp; Delivery</div>
            <div><strong>Payment:</strong> ${escapeHtml(order.paymentMethod)}</div>
            <div><strong>Reference:</strong> ${escapeHtml(order.paymentReference)}</div>
            <div><strong>Order Date:</strong> ${escapeHtml(order.placedDateText)}</div>
          </div>
        </div>
      </div>

      <div class="bg-ivory p-3 border mb-3">
        <div class="small text-uppercase fw-bold text-forest mb-2">Ordered Fragrances</div>
        ${itemsHtml}
        <div class="d-flex justify-content-between pt-2 small text-muted">
          <span>Shipping</span>
          <span>${order.shippingFee === 0 ? 'FREE' : '$' + order.shippingFee}</span>
        </div>
        <div class="d-flex justify-content-between pt-2 fw-bold">
          <span>Total Amount</span>
          <span class="font-serif fs-4 text-forest">$${Number(order.total).toLocaleString('en-US')}</span>
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <span class="small text-muted">Click <strong>Track Order</strong> above to auto-step through delivery stages (+1–2 days per step).</span>
        ${!isCancelled && step < 5 ? `<button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-advance-order-step" data-order-id="${escapeHtml(order.orderId)}"><span>Advance Next Stage</span></button>` : `<button type="button" class="btn-luxury btn-luxury-outline btn-sm-luxury js-reset-order-step" data-order-id="${escapeHtml(order.orderId)}"><span>Replay Stages</span></button>`}
      </div>
    `);
  }

  function addItem(productId, size, qty) {
    const product = window.SYLVAN_DATA.getProductById(productId);
    if (!product) return;
    const chosenSize = size === '100ml' ? '100ml' : '50ml';
    const amount = Math.max(1, parseInt(qty || 1, 10));
    const items = loadCart();
    const existing = items.find(function (i) {
      return i.id === productId && i.size === chosenSize;
    });
    if (existing) {
      existing.qty += amount;
    } else {
      items.push({ id: productId, size: chosenSize, qty: amount });
    }
    saveCart(items);
    renderCart();
    showToast(product.name + ' (' + chosenSize + ') added to your bag.');
    document.dispatchEvent(new window.CustomEvent('sylvan:cartUpdated'));
  }

  function updateQty(productId, size, delta) {
    lastAnimatedCartItem = { id: productId, size: size };
    let items = loadCart();
    items = items.map(function (item) {
      if (item.id === productId && item.size === size) {
        return { id: item.id, size: item.size, qty: item.qty + delta };
      }
      return item;
    }).filter(function (item) {
      return item.qty > 0;
    });
    saveCart(items);
    renderCart();
    document.dispatchEvent(new window.CustomEvent('sylvan:cartUpdated'));
  }

  function removeItem(productId, size) {
    const items = loadCart().filter(function (item) {
      return !(item.id === productId && item.size === size);
    });
    saveCart(items);
    renderCart();
    document.dispatchEvent(new window.CustomEvent('sylvan:cartUpdated'));
  }

  function clearCart() {
    saveCart([]);
    renderCart();
    document.dispatchEvent(new window.CustomEvent('sylvan:cartUpdated'));
  }

  function openCheckoutModal() {
    const items = loadCart();
    if (!items.length) {
      showToast('Please add at least one fragrance before placing an order.');
      return;
    }
    prefillCheckoutFromUser();
    refreshCheckoutSummary();
    $('#checkoutFormFeedback').removeClass('is-error is-success').text('');

    const drawerEl = document.getElementById('cartDrawer');
    if (drawerEl && window.bootstrap) {
      const drawer = window.bootstrap.Offcanvas.getInstance(drawerEl);
      if (drawer) drawer.hide();
    }

    const modalEl = document.getElementById('checkoutOrderModal');
    if (modalEl && window.bootstrap) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  $(function () {
    injectCheckoutAndTrackingModals();
    setSelectedCountry(findCountryMatch('India'));

    function closeCountryDropdown() {
      $('#atelierCountrySelect').removeClass('is-open');
      $('#countrySelectBtn').attr('aria-expanded', 'false');
    }

    function openCountryDropdown() {
      $('#atelierCountrySelect').addClass('is-open');
      $('#countrySelectBtn').attr('aria-expanded', 'true');
      renderCountryOptions($('#countrySearchInput').val() || '');
      window.setTimeout(function () {
        $('#countrySearchInput').trigger('focus');
      }, 40);
    }

    $(document).on('click', '#countrySelectBtn', function (e) {
      e.stopPropagation();
      if ($('#atelierCountrySelect').hasClass('is-open')) {
        closeCountryDropdown();
      } else {
        openCountryDropdown();
      }
    });

    $(document).on('click', '#countryDropdownPanel', function (e) {
      e.stopPropagation();
    });

    $(document).on('click', function () {
      closeCountryDropdown();
    });

    $(document).on('input', '#countrySearchInput', function () {
      renderCountryOptions($(this).val());
    });

    $(document).on('click', '.country-option-item', function () {
      const code = $(this).data('code');
      const found = findCountryMatch(code);
      if (found) setSelectedCountry(found);
      closeCountryDropdown();
      $('#countrySelectBtn').trigger('focus');
    });

    $(document).on('keydown', '#countrySelectBtn, #countrySearchInput', function (e) {
      const $wrap = $('#atelierCountrySelect');
      const isOpen = $wrap.hasClass('is-open');

      if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ')) {
        if (this.id === 'countrySelectBtn') {
          e.preventDefault();
          openCountryDropdown();
        }
        return;
      }

      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeCountryDropdown();
        $('#countrySelectBtn').trigger('focus');
        return;
      }

      const $items = $('#countryOptionsList .country-option-item');
      if (!$items.length) return;
      let idx = $items.index($items.filter('.is-focused'));

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        idx = idx < $items.length - 1 ? idx + 1 : 0;
        $items.removeClass('is-focused');
        const $target = $items.eq(idx).addClass('is-focused');
        if ($target[0]) $target[0].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        idx = idx > 0 ? idx - 1 : $items.length - 1;
        $items.removeClass('is-focused');
        const $target = $items.eq(idx).addClass('is-focused');
        if ($target[0]) $target[0].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const $active = $items.filter('.is-focused').first();
        const $choice = $active.length ? $active : $items.first();
        const found = findCountryMatch($choice.data('code'));
        if (found) setSelectedCountry(found);
        closeCountryDropdown();
        $('#countrySelectBtn').trigger('focus');
      }
    });
    // Ensure luxury drawer header & summary structure across all pages
    const $drawer = $('#cartDrawer');
    if ($drawer.length) {
      $drawer.find('.offcanvas-header')
        .removeClass('border-bottom py-3 px-4')
        .addClass('cart-drawer-header d-flex justify-content-between align-items-start')
        .html(`
          <div>
            <span class="cart-header-eyebrow">Your Fragrance Collection</span>
            <div class="d-flex align-items-center gap-2">
              <h4 class="offcanvas-title font-serif fs-2 mb-0" id="cartDrawerLabel">Shopping Bag</h4>
              <span class="cart-header-count-pill">
                <i class="bi bi-bag" aria-hidden="true"></i>
                <span class="js-cart-count">0</span>
                <span id="cartHeaderItemWord">items</span>
              </span>
            </div>
          </div>
          <button type="button" class="btn-close mt-1" data-bs-dismiss="offcanvas" aria-label="Close shopping bag"></button>
        `);

      $drawer.find('.offcanvas-body')
        .removeClass('px-4')
        .addClass('cart-drawer-body');

      $drawer.find('#cartDrawerFooter')
        .removeClass('border-top pt-3 mt-3')
        .addClass('pt-2 mt-3 d-none')
        .html(`
          <div class="cart-summary-card">
            <div class="cart-promo-row">
              <input type="text" id="cartPromoCodeInput" class="cart-promo-input" placeholder="Privilege Code (e.g. ATELIER10)" aria-label="Promo code">
              <button type="button" id="applyCartPromoBtn" class="btn-luxury btn-luxury-outline btn-sm-luxury py-1 px-3"><span>Apply</span></button>
            </div>
            <div class="cart-summary-line">
              <span>Subtotal</span>
              <span id="cartSubtotal" class="fw-semibold text-dark">$0</span>
            </div>
            <div class="cart-summary-line">
              <span>Shipping</span>
              <span id="cartShippingCharges" class="fw-semibold text-forest">Complimentary</span>
            </div>
            <div class="cart-summary-line">
              <span id="cartDiscountLabel">Discount</span>
              <span id="cartDiscountAmount" class="fw-semibold text-gold">$0</span>
            </div>
            <div class="cart-summary-total">
              <span class="text-uppercase small fw-bold" style="letter-spacing: 0.14em;">Total</span>
              <span id="cartFinalTotal" class="font-serif fs-2 text-forest">$0</span>
            </div>
            <div class="d-grid gap-2">
              <button type="button" id="demoCheckoutBtn" class="btn-luxury">
                <span>Proceed to Checkout</span>
                <i class="bi bi-arrow-right"></i>
              </button>
            </div>
            <div class="d-flex justify-content-between align-items-center mt-3 cart-footer-actions">
              <button type="button" id="clearCartBtn" class="btn btn-link p-0 small text-uppercase text-muted text-decoration-underline">Clear Bag</button>
            </div>
          </div>
        `);

      const savedPromo = loadPromoCode();
      if (savedPromo) $('#cartPromoCodeInput').val(savedPromo);
    }

    renderCart();

    $(document).on('click', '#applyCartPromoBtn', function () {
      const code = $.trim($('#cartPromoCodeInput').val()).toUpperCase();
      if (!code) {
        savePromoCode('');
        renderCart();
        showToast('Privilege code cleared.');
        return;
      }
      if (code === 'ATELIER10' || code === 'SYLVAN10') {
        savePromoCode(code);
        renderCart();
        showToast('10% Atelier Privilege applied (' + code + ').');
      } else {
        showToast('Try code ATELIER10 for 10% Atelier Privilege.');
      }
    });

    $(document).on('click', '.js-add-to-cart', function () {
      addItem($(this).data('product-id'), $(this).data('size') || '50ml', 1);
    });

    $(document).on('click', '.js-cart-inc', function () {
      updateQty($(this).data('id'), $(this).data('size'), 1);
    });

    $(document).on('click', '.js-cart-dec', function () {
      updateQty($(this).data('id'), $(this).data('size'), -1);
    });

    $(document).on('click', '.js-cart-remove', function () {
      removeItem($(this).data('id'), $(this).data('size'));
    });

    $(document).on('click', '#clearCartBtn', function () {
      clearCart();
      showToast('Shopping bag cleared.');
    });

    $(document).on('click', '#demoCheckoutBtn, .js-open-checkout', openCheckoutModal);

    // Wishlist Toggle
    $(document).on('click', '.js-toggle-wishlist', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (!window.SYLVAN_AUTH) return;
      const productId = $(this).data('product-id');
      const res = window.SYLVAN_AUTH.toggleWishlist(productId);
      const $matching = $('.js-toggle-wishlist[data-product-id="' + productId + '"]');
      $matching.toggleClass('is-wishlisted', res.added).attr('aria-pressed', String(res.added));
      $matching.find('i').attr('class', 'bi ' + (res.added ? 'bi-heart-fill' : 'bi-heart'));
      const prod = window.SYLVAN_DATA.getProductById(productId);
      showToast((prod ? prod.name : 'Fragrance') + (res.added ? ' saved to your wishlist.' : ' removed from wishlist.'));
      document.dispatchEvent(new window.CustomEvent('sylvan:wishlistUpdated'));
    });

    $(document).on('click keydown', '.js-delivery-option', function (e) {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      if (e.type === 'keydown') e.preventDefault();
      $('.js-delivery-option').removeClass('active');
      $(this).addClass('active');
      refreshCheckoutSummary();
    });

    $(document).on('click', '.js-payment-method', function () {
      const method = $(this).data('method');
      $('.js-payment-method').removeClass('active');
      $(this).addClass('active');
      $('#paymentPanelCod, #paymentPanelGpay, #paymentPanelCard').addClass('d-none');
      if (method === 'cod') $('#paymentPanelCod').removeClass('d-none');
      else if (method === 'gpay') $('#paymentPanelGpay').removeClass('d-none');
      else $('#paymentPanelCard').removeClass('d-none');
    });

    $(document).on('input', '#cardNumberInput', function () {
      const digits = $(this).val().replace(/\D/g, '').slice(0, 16);
      $(this).val(digits.replace(/(\d{4})(?=\d)/g, '$1 '));
    });

    $(document).on('input', '#cardExpiryInput', function () {
      const digits = $(this).val().replace(/\D/g, '').slice(0, 4);
      $(this).val(digits.length >= 3 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits);
    });

    $(document).on('submit', '#placeOrderForm', function (e) {
      e.preventDefault();
      const items = loadCart();
      const $feedback = $('#checkoutFormFeedback');
      $feedback.removeClass('is-error is-success').text('');

      if (!items.length) {
        $feedback.addClass('is-error').text('Your shopping bag is empty.');
        return;
      }

      const name = $.trim($('#orderCustomerName').val());
      const email = $.trim($('#orderCustomerEmail').val());
      const phone = $.trim($('#orderCustomerPhone').val());
      const country = $.trim($('#orderCustomerCountry').val());
      const address = $.trim($('#orderCustomerAddress').val());
      const city = $.trim($('#orderCustomerCity').val());
      const postalCode = $.trim($('#orderCustomerPin').val());

      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, '').length < 7 || address.length < 4 || city.length < 2 || postalCode.length < 3 || !findCountryMatch(country)) {
        if (!findCountryMatch(country)) $('#countrySelectBtn').addClass('is-invalid');
        $feedback.addClass('is-error').text('Please complete all required customer details and select a valid country.');
        return;
      }

      const method = $('.js-payment-method.active').data('method') || 'cod';
      let paymentMethod = 'Cash on Delivery (Demo)';
      let paymentReference = 'COD · Demo Settlement';

      if (method === 'gpay') {
        const upi = $.trim($('#gpayUpiId').val());
        if (!(/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi) || /^\d{10}$/.test(upi.replace(/\D/g, '')))) {
          $feedback.addClass('is-error').text('Please enter a valid GPay UPI ID or 10-digit mobile number.');
          return;
        }
        paymentMethod = 'Online Payment (Demo Only) · GPay';
        paymentReference = 'GPay (' + upi + ')';
      } else if (method === 'visa') {
        const holder = $.trim($('#cardHolderName').val());
        const digits = $('#cardNumberInput').val().replace(/\D/g, '');
        const exp = $.trim($('#cardExpiryInput').val());
        const cvv = $.trim($('#cardCvvInput').val());
        if (holder.length < 2 || digits.length < 13 || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp) || !/^\d{3,4}$/.test(cvv)) {
          $feedback.addClass('is-error').text('Please enter valid demo cardholder name, card number, MM/YY expiry, and CVV.');
          return;
        }
        paymentMethod = 'Online Payment (Demo Only) · Card/Visa';
        paymentReference = '•••• ' + digits.slice(-4) + ' (Exp ' + exp + ')';
      }

      const totals = computeBagTotals(items);
      const $activeDelivery = $('.js-delivery-option.active');
      const selectedDeliveryFee = parseInt($activeDelivery.data('fee') || 0, 10);
      const shippingFee = selectedDeliveryFee > 0 ? selectedDeliveryFee : totals.shipping;
      const minDays = parseInt($activeDelivery.data('min-days') || 4, 10);
      const maxDays = parseInt($activeDelivery.data('max-days') || 5, 10);

      const orderItems = items.map(function (item) {
        const prod = window.SYLVAN_DATA.getProductById(item.id);
        const unitPrice = prod ? getUnitPrice(prod, item.size) : 0;
        return {
          id: item.id,
          name: prod ? prod.name : item.id,
          size: item.size,
          qty: item.qty,
          unitPrice: unitPrice
        };
      });

      const subtotal = orderItems.reduce(function (sum, it) { return sum + it.unitPrice * it.qty; }, 0);
      const user = window.SYLVAN_AUTH ? window.SYLVAN_AUTH.getCurrentUser() : null;

      const newOrder = window.SYLVAN_ORDERS.createOrder({
        userId: user ? user.id : null,
        minDays: minDays,
        maxDays: maxDays,
        customer: {
          name: name,
          email: email,
          phone: phone,
          address: address,
          city: city,
          postalCode: postalCode,
          country: country
        },
        paymentMethod: paymentMethod,
        paymentReference: paymentReference,
        items: orderItems,
        shippingFee: shippingFee,
        subtotal: subtotal,
        total: Math.max(0, subtotal + shippingFee - totals.discount)
      });

      savePromoCode('');

      clearCart();
      this.reset();
      $('#countrySearchInput').val('');
      setSelectedCountry(findCountryMatch('India'));

      const checkoutEl = document.getElementById('checkoutOrderModal');
      if (checkoutEl && window.bootstrap) {
        const modal = window.bootstrap.Modal.getInstance(checkoutEl);
        if (modal) modal.hide();
      }

      renderOrderTracking(newOrder.orderId);
      const trackingEl = document.getElementById('orderTrackingModal');
      if (trackingEl && window.bootstrap) {
        window.bootstrap.Modal.getOrCreateInstance(trackingEl).show();
      }
      showToast('Order ' + newOrder.orderId + ' confirmed! Delivery: ' + newOrder.deliveryDays);
      document.dispatchEvent(new window.CustomEvent('sylvan:ordersUpdated'));
    });

    $(document).on('click', '.js-open-tracking-modal', function () {
      const drawerEl = document.getElementById('cartDrawer');
      if (drawerEl && window.bootstrap) {
        const drawer = window.bootstrap.Offcanvas.getInstance(drawerEl);
        if (drawer) drawer.hide();
      }
      const accountEl = document.getElementById('accountDemoModal');
      if (accountEl && window.bootstrap) {
        const accModal = window.bootstrap.Modal.getInstance(accountEl);
        if (accModal) accModal.hide();
      }
      renderOrderTracking();
      const trackingEl = document.getElementById('orderTrackingModal');
      if (trackingEl && window.bootstrap) {
        window.bootstrap.Modal.getOrCreateInstance(trackingEl).show();
      }
    });

    $(document).on('hidden.bs.modal', '#orderTrackingModal', stopAutoTrack);

    $(document).on('click', '.js-select-tracked-order', function () {
      stopAutoTrack();
      renderOrderTracking($(this).data('order-id'));
    });

    function advanceOrderStep(orderId) {
      if (!window.SYLVAN_ORDERS) return;
      const order = window.SYLVAN_ORDERS.getOrderById(orderId);
      if (!order) return;
      const seq = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
      const idx = seq.indexOf(order.status);
      if (idx !== -1 && idx < seq.length - 1) {
        window.SYLVAN_ORDERS.updateOrderStatus(orderId, seq[idx + 1]);
      }
      renderOrderTracking(orderId);
      document.dispatchEvent(new window.CustomEvent('sylvan:ordersUpdated'));
    }

    $(document).on('click', '#trackOrderSearchBtn', function () {
      stopAutoTrack();
      const q = $.trim($('#trackOrderSearchInput').val());
      const targetOrder = window.SYLVAN_ORDERS ? (q ? window.SYLVAN_ORDERS.getOrderById(q) : window.SYLVAN_ORDERS.getAllOrders()[0]) : null;
      if (!targetOrder) {
        renderOrderTracking(q);
        return;
      }
      if (targetOrder.status === 'Delivered') {
        window.SYLVAN_ORDERS.updateOrderStatus(targetOrder.orderId, 'Order Placed');
      }
      renderOrderTracking(targetOrder.orderId);
      autoTrackTimer = window.setInterval(function () {
        const latest = window.SYLVAN_ORDERS.getOrderById(targetOrder.orderId);
        if (!latest || latest.status === 'Delivered' || latest.status === 'Cancelled') {
          stopAutoTrack();
          return;
        }
        advanceOrderStep(targetOrder.orderId);
      }, 1400);
    });

    $(document).on('click', '.js-advance-order-step', function () {
      stopAutoTrack();
      advanceOrderStep($(this).data('order-id'));
    });

    $(document).on('click', '.js-reset-order-step', function () {
      stopAutoTrack();
      const id = $(this).data('order-id');
      if (window.SYLVAN_ORDERS) {
        window.SYLVAN_ORDERS.updateOrderStatus(id, 'Order Placed');
      }
      renderOrderTracking(id);
    });
  });

  window.SYLVAN_CART = {
    STORAGE_KEY: STORAGE_KEY,
    loadCart: loadCart,
    getUnitPrice: getUnitPrice,
    addItem: addItem,
    updateQty: updateQty,
    removeItem: removeItem,
    clearCart: clearCart,
    renderCart: renderCart,
    openCheckoutModal: openCheckoutModal,
    showToast: showToast
  };
})(window, jQuery);
