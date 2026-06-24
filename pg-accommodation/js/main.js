/* ============================================================
   PG Stay – main.js
   AJAX interactions, filters, interest toggle, auth
   ============================================================ */

"use strict";

// ---- Base path ----
const BASE = document.querySelector('meta[name="base-url"]')?.content || './';

// ============================================================
// Utility helpers
// ============================================================
function showToast(msg, type = 'success') {
  const id      = 'toast-' + Date.now();
  const icon    = type === 'success' ? '✓' : '✕';
  const bg      = type === 'success' ? '#1a7f74' : '#f26b5b';
  const html    = `
    <div id="${id}" class="toast align-items-center border-0" role="alert"
         style="background:${bg};color:#fff;" data-bs-autohide="true" data-bs-delay="3000">
      <div class="d-flex">
        <div class="toast-body fw-semibold">${icon} ${msg}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto"
                data-bs-dismiss="toast"></button>
      </div>
    </div>`;
  document.getElementById('toastArea').insertAdjacentHTML('beforeend', html);
  const el  = document.getElementById(id);
  const bst = bootstrap.Toast.getOrCreateInstance(el);
  bst.show();
  el.addEventListener('hidden.bs.toast', () => el.remove());
}

function setLoading(container, count = 6) {
  const cards = Array.from({length: count}, () => `
    <div class="col">
      <div class="skeleton-card">
        <div class="skeleton" style="height:200px"></div>
        <div class="p-3">
          <div class="skeleton mb-2" style="height:16px;width:70%"></div>
          <div class="skeleton mb-3" style="height:12px;width:50%"></div>
          <div class="skeleton" style="height:30px"></div>
        </div>
      </div>
    </div>`).join('');
  container.innerHTML = cards;
}

// ============================================================
// Auth state
// ============================================================
let currentUser = null;

async function checkAuth() {
  try {
    const res  = await fetch(BASE + 'php/auth.php', {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body:    'action=status'
    });
    const data = await res.json();
    currentUser = data.loggedIn ? data : null;
    updateAuthUI();
  } catch(e) {
    console.warn('Auth check failed:', e);
  }
}

function updateAuthUI() {
  const loginBtn  = document.getElementById('navLoginBtn');
  const userArea  = document.getElementById('navUserArea');
  const userName  = document.getElementById('navUserName');
  if (!loginBtn) return;

  if (currentUser) {
    loginBtn.classList.add('d-none');
    userArea.classList.remove('d-none');
    userName.textContent = currentUser.name;
  } else {
    loginBtn.classList.remove('d-none');
    userArea.classList.add('d-none');
  }
}

// ============================================================
// Auth forms
// ============================================================
function initAuthForms() {
  // Toggle login/signup inside modal
  document.querySelectorAll('.auth-toggle-link').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.auth-panel').forEach(p => p.classList.toggle('d-none'));
    });
  });

  // Login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = loginForm.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Logging in…';
      const body = new URLSearchParams({
        action:   'login',
        email:    loginForm.loginEmail.value,
        password: loginForm.loginPass.value
      });
      const data = await fetch(BASE + 'php/auth.php', {method:'POST', body}).then(r => r.json());
      if (data.success) {
        currentUser = data;
        updateAuthUI();
        bootstrap.Modal.getInstance(document.getElementById('authModal')).hide();
        showToast(`Welcome back, ${data.name}!`);
        loginForm.reset();
        loadProperties();
        updateShortlistCount();
      } else {
        showToast(data.msg, 'error');
      }
      btn.disabled = false; btn.textContent = 'Log In';
    });
  }

  // Signup
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = signupForm.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Creating account…';
      const body = new URLSearchParams({
        action:   'signup',
        name:     signupForm.signupName.value,
        email:    signupForm.signupEmail.value,
        password: signupForm.signupPass.value,
        phone:    signupForm.signupPhone.value
      });
      const data = await fetch(BASE + 'php/auth.php', {method:'POST', body}).then(r => r.json());
      if (data.success) {
        currentUser = data;
        updateAuthUI();
        bootstrap.Modal.getInstance(document.getElementById('authModal')).hide();
        showToast(`Welcome, ${data.name}! Account created.`);
        signupForm.reset();
        loadProperties();
      } else {
        showToast(data.msg, 'error');
      }
      btn.disabled = false; btn.textContent = 'Create Account';
    });
  }

  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await fetch(BASE + 'php/auth.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body:    'action=logout'
      });
      currentUser = null;
      updateAuthUI();
      showToast('Logged out successfully.');
      loadProperties();
      updateShortlistCount();
    });
  }
}

// ============================================================
// Properties – listing page
// ============================================================
let shortlistCount = 0;

function buildGenderBadge(gender) {
  const map = {Male:'male', Female:'female', Any:'any'};
  return `<span class="badge-gender ${map[gender]||'any'}">${gender}</span>`;
}

function buildStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= .5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function buildPropertyCard(p) {
  const img     = p.image ? (BASE + p.image) : (BASE + 'images/placeholder.jpg');
  const heart   = p.is_interested ? '❤️' : '🤍';
  const intCls  = p.is_interested ? ' active' : '';
  return `
  <div class="col">
    <div class="prop-card" data-id="${p.id}">
      <div class="prop-card-img">
        <img src="${img}" alt="${p.name}" loading="lazy"
             onerror="this.src='${BASE}images/placeholder.jpg'">
        ${buildGenderBadge(p.gender)}
        <button class="btn-interest${intCls}" data-pid="${p.id}" title="Save property">${heart}</button>
      </div>
      <div class="prop-card-body">
        <div class="d-flex justify-content-between align-items-start mb-1">
          <h5 class="prop-name mb-0">${p.name}</h5>
          <span class="prop-rating ms-2"><span class="stars">${buildStars(p.rating)}</span> ${p.rating}</span>
        </div>
        <p class="prop-location"><span>📍</span>${p.city}</p>
        <div class="prop-price">₹${Number(p.price).toLocaleString('en-IN')} <small>/ month</small></div>
        <button class="btn-view-detail mt-2" data-id="${p.id}">View Details →</button>
      </div>
    </div>
  </div>`;
}

async function loadProperties(params = {}) {
  const grid = document.getElementById('propGrid');
  if (!grid) return;
  setLoading(grid);

  const qs  = new URLSearchParams({action: 'list', ...params}).toString();
  const res = await fetch(BASE + 'php/properties.php?' + qs);
  const data = await res.json();

  if (!data.success || !data.data.length) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <div class="icon">🏠</div>
          <h5>No properties found</h5>
          <p>Try adjusting your filters.</p>
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = data.data.map(buildPropertyCard).join('');
  shortlistCount = data.data.filter(p => p.is_interested).length;
  updateShortlistBadge();
  attachCardEvents();
}

function attachCardEvents() {
  // View detail
  document.querySelectorAll('.btn-view-detail, .prop-card-img img').forEach(el => {
    el.addEventListener('click', e => {
      const id = el.closest('[data-id]')?.dataset.id;
      if (id) window.location.href = BASE + 'property-detail.html?id=' + id;
    });
  });

  // Interest toggle
  document.querySelectorAll('.btn-interest').forEach(btn => {
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      if (!currentUser) {
        showToast('Please log in to save properties', 'error');
        new bootstrap.Modal(document.getElementById('authModal')).show();
        return;
      }
      const pid    = btn.dataset.pid;
      const body   = new URLSearchParams({action: 'interest', property_id: pid});
      const res    = await fetch(BASE + 'php/properties.php', {method: 'POST', body});
      const result = await res.json();
      if (result.success) {
        btn.textContent  = result.interested ? '❤️' : '🤍';
        btn.classList.toggle('active', result.interested);
        result.interested ? shortlistCount++ : shortlistCount--;
        updateShortlistBadge();
        showToast(result.interested ? 'Added to shortlist!' : 'Removed from shortlist');
      }
    });
  });
}

function updateShortlistBadge() {
  const badge = document.getElementById('shortlist-count');
  if (badge) badge.textContent = shortlistCount;
}

async function updateShortlistCount() {
  if (!currentUser) { shortlistCount = 0; updateShortlistBadge(); return; }
  const res  = await fetch(BASE + 'php/properties.php?action=shortlist');
  const data = await res.json();
  shortlistCount = data.success ? data.data.length : 0;
  updateShortlistBadge();
}

// ============================================================
// Filters
// ============================================================
function initFilters() {
  const form = document.getElementById('filterForm');
  if (!form) return;

  // Populate city dropdown
  fetch(BASE + 'php/properties.php?action=cities')
    .then(r => r.json())
    .then(data => {
      const sel = document.getElementById('filterCity');
      if (!sel) return;
      data.data.forEach(c => {
        const opt = new Option(c, c);
        sel.appendChild(opt);
      });
    });

  // Budget range display
  const rangeInput  = document.getElementById('budgetRange');
  const rangeLabel  = document.getElementById('budgetLabel');
  if (rangeInput && rangeLabel) {
    rangeInput.addEventListener('input', () => {
      rangeLabel.textContent = '₹' + Number(rangeInput.value).toLocaleString('en-IN');
    });
  }

  // Apply filters
  form.addEventListener('submit', e => {
    e.preventDefault();
    applyFilters();
  });

  // Reset
  document.getElementById('resetFilters')?.addEventListener('click', () => {
    form.reset();
    if (rangeLabel) rangeLabel.textContent = '₹20,000';
    loadProperties();
  });
}

function applyFilters() {
  const city   = document.getElementById('filterCity')?.value  || '';
  const gender = document.getElementById('filterGender')?.value || '';
  const max    = document.getElementById('budgetRange')?.value  || 20000;
  loadProperties({ city, gender, max });
}

// ============================================================
// Hero search (index page)
// ============================================================
function initHeroSearch() {
  const form = document.getElementById('heroSearchForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const city   = document.getElementById('heroCity')?.value || '';
    const gender = document.getElementById('heroGender')?.value || '';
    if (city || gender) {
      window.location.href = BASE + `listing.html?city=${city}&gender=${gender}`;
    }
  });
}

// ============================================================
// Detail page
// ============================================================
async function initDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const id     = params.get('id');
  if (!id) { window.location.href = BASE + 'listing.html'; return; }

  const res  = await fetch(BASE + `php/properties.php?action=detail&id=${id}`);
  const data = await res.json();
  if (!data.success) { showToast('Property not found', 'error'); return; }

  const p = data.data;
  document.title = p.name + ' – PG Stay';

  // Fill breadcrumb
  const bc = document.getElementById('breadcrumbProp');
  if (bc) bc.textContent = p.name;

  // Main image
  const img = document.getElementById('detailImg');
  if (img) {
    img.src = p.image ? (BASE + p.image) : (BASE + 'images/placeholder.jpg');
    img.alt = p.name;
    img.onerror = () => { img.src = BASE + 'images/placeholder.jpg'; };
  }

  // Info fields
  setText('detailName',     p.name);
  setText('detailCity',     p.city);
  setText('detailAddress',  p.address || p.city);
  setText('detailGender',   p.gender);
  setText('detailPrice',    '₹' + Number(p.price).toLocaleString('en-IN'));
  setText('detailRating',   p.rating);
  setText('detailRatingStars', buildStars(p.rating));
  setText('detailDesc',     p.description || 'A comfortable PG accommodation.');
  setText('detailIntCount', p.interested_count + ' students interested');

  // Amenities
  const am = document.getElementById('amenitiesContainer');
  if (am) {
    const icons = {'WiFi':'📶','AC':'❄️','Laundry':'🧺','Parking':'🅿️','Gym':'🏋️',
                   'CCTV':'📷','Meals Included':'🍽️','Hot Water':'🚿','Study Room':'📚',
                   'Housekeeping':'🧹'};
    am.innerHTML = (p.amenities || []).map(a =>
      `<span class="amenity-pill">${icons[a]||'✓'} ${a}</span>`
    ).join(' ');
  }

  // Interest button
  const intBtn = document.getElementById('interestBtn');
  if (intBtn) {
    setInterestBtn(intBtn, p.is_interested);
    intBtn.addEventListener('click', async () => {
      if (!currentUser) {
        showToast('Please log in to save properties', 'error');
        new bootstrap.Modal(document.getElementById('authModal')).show();
        return;
      }
      const body   = new URLSearchParams({action: 'interest', property_id: id});
      const result = await fetch(BASE + 'php/properties.php', {method:'POST', body}).then(r => r.json());
      if (result.success) {
        setInterestBtn(intBtn, result.interested);
        showToast(result.interested ? 'Added to shortlist!' : 'Removed from shortlist');
      }
    });
  }
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
function setInterestBtn(btn, active) {
  btn.textContent = active ? '❤️ Shortlisted' : '🤍 Add to Shortlist';
  btn.classList.toggle('active', active);
}

// ============================================================
// Init on DOMContentLoaded
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  initAuthForms();
  initHeroSearch();
  initFilters();

  const page = document.body.dataset.page;

  if (page === 'listing') {
    // Pre-fill filters from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const city   = urlParams.get('city')   || '';
    const gender = urlParams.get('gender') || '';
    if (city)   { const el = document.getElementById('filterCity');   if (el) el.value = city; }
    if (gender) { const el = document.getElementById('filterGender'); if (el) el.value = gender; }
    loadProperties({ city, gender });
    updateShortlistCount();
  }

  if (page === 'detail') {
    initDetailPage();
  }

  if (page === 'shortlist') {
    initShortlistPage();
  }
});

// ============================================================
// Shortlist page
// ============================================================
async function initShortlistPage() {
  const grid = document.getElementById('shortlistGrid');
  if (!grid) return;

  if (!currentUser) {
    grid.innerHTML = `
      <div class="col-12 empty-state">
        <div class="icon">🔐</div>
        <h5>Login to view your shortlist</h5>
        <button class="btn btn-primary mt-3" onclick="new bootstrap.Modal(document.getElementById('authModal')).show()">
          Log In
        </button>
      </div>`;
    return;
  }

  setLoading(grid, 3);
  const res  = await fetch(BASE + 'php/properties.php?action=shortlist');
  const data = await res.json();

  if (!data.success || !data.data.length) {
    grid.innerHTML = `
      <div class="col-12 empty-state">
        <div class="icon">💔</div>
        <h5>No properties shortlisted yet</h5>
        <a href="${BASE}listing.html" class="btn btn-primary mt-3">Browse Properties</a>
      </div>`;
    return;
  }

  grid.innerHTML = data.data.map(buildPropertyCard).join('');
  attachCardEvents();
}
