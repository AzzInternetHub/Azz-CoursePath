/**
 * ============================================================
 * AZZ COURSEPATH — STUDENT FRONTEND (app.js)
 * by Azz Internet Hub
 * ============================================================
 */

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw4-_8hqUHE6AOzXA7wjmdh2MkADS1Z-HdaIneVX8lj7G0HE9gxARshBif7_7fWdFOYCg/exec';
const TOKEN_KEY = 'azz_student_token';
const USER_KEY = 'azz_student_user';

const GRADE_POINTS = {
  A1: 1, B2: 2, B3: 3, C4: 4, C5: 5, C6: 6, D7: 7, E8: 8, F9: 9
};

const ELECTIVE_GROUPS = {
  'Science & Computing': [
    'Elective Mathematics', 'Physics', 'Chemistry', 'Biology', 'Elective ICT'
  ],
  'Business': [
    'Financial Accounting', 'Cost Accounting', 'Business Management',
    'Principles of Costing', 'Clerical Office Duties', 'Typewriting', 'Economics'
  ],
  'General Arts & Humanities': [
    'Geography', 'History', 'Government', 'Literature-in-English',
    'Christian Religious Studies', 'Islamic Religious Studies',
    'West African Traditional Religion', 'French', 'Arabic', 'Music'
  ],
  'Ghanaian Languages (All 11 Official WAEC)': [
    'Akuapem Twi', 'Asante Twi', 'Dagaare', 'Dagbani', 'Dangme',
    'Ewe', 'Fante', 'Ga', 'Gonja', 'Kasem', 'Nzema'
  ],
  'Home Economics': [
    'Management in Living', 'Food and Nutrition', 'Clothing and Textiles', 'General Knowledge in Art'
  ],
  'Visual Arts': [
    'Graphic Design', 'Picture Making', 'Sculpture', 'Textiles',
    'Ceramics', 'Basketry', 'Leatherwork', 'Jewellery'
  ],
  'Agricultural Science': [
    'General Agriculture', 'Animal Husbandry', 'Crop Husbandry and Horticulture', 'Fisheries', 'Forestry'
  ],
  'Technical & Engineering': [
    'Technical Drawing', 'Building Construction', 'Woodwork', 'Metalwork',
    'Applied Electricity', 'Electronics', 'Auto Mechanics'
  ]
};

const CATEGORY_ORDER = [
  'UNDERGRAD_REGULAR',
  'UNDERGRAD_FEE_PAYING',
  'UNDERGRAD_SANDWICH_WEEKEND',
  'HND',
  'DIPLOMA'
];

const CATEGORY_TITLES = {
  UNDERGRAD_REGULAR: 'Undergraduate — Regular',
  UNDERGRAD_FEE_PAYING: 'Undergraduate — Fee-Paying / Parallel',
  UNDERGRAD_SANDWICH_WEEKEND: 'Sandwich / Weekend / Distance',
  HND: 'HND (Higher National Diploma)',
  DIPLOMA: 'Diploma / Certificate'
};

const state = {
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
  plans: [],
  lastResult: null,
  pendingEmail: ''
};

document.addEventListener('DOMContentLoaded', () => {
  populateElectiveDropdowns();
  bindEvents();
  updateAuthButton();
  loadPublicData();
  checkPaystackReturn();
  updateLiveAggregate();
});

function populateElectiveDropdowns() {
  for (let i = 1; i <= 4; i++) {
    const sel = document.getElementById(`el${i}Subj`);
    if (!sel) continue;
    sel.innerHTML = `<option value="">-- Select Elective ${i} --</option>`;
    Object.keys(ELECTIVE_GROUPS).forEach(groupName => {
      const og = document.createElement('optgroup');
      og.label = groupName;
      ELECTIVE_GROUPS[groupName].forEach(subj => {
        const opt = document.createElement('option');
        opt.value = subj;
        opt.textContent = subj;
        og.appendChild(opt);
      });
      sel.appendChild(og);
    });
  }
}

function bindEvents() {
  const logoBtn = document.getElementById('logoBtn');
  const lightbox = document.getElementById('logoLightbox');
  const lightboxClose = document.getElementById('logoLightboxClose');
  if (logoBtn && lightbox) logoBtn.addEventListener('click', () => (lightbox.hidden = false));
  if (lightboxClose && lightbox) lightboxClose.addEventListener('click', () => (lightbox.hidden = true));
  if (lightbox) lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.hidden = true; });

  ['coreEnglish', 'coreMath', 'coreScience', 'coreSocial', 'el1Grade', 'el2Grade', 'el3Grade', 'el4Grade'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', updateLiveAggregate);
  });

  document.getElementById('eligibilityForm')?.addEventListener('submit', handleEligibilitySubmit);
  document.getElementById('printResultsBtn')?.addEventListener('click', () => window.print());

  document.getElementById('togglePhase2Breakdown')?.addEventListener('click', () => {
    if (!state.lastResult || !state.lastResult.unlocked) {
      document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const box = document.getElementById('breakdownContainer');
    const btn = document.getElementById('togglePhase2Breakdown');
    if (!box || !btn) return;
    const isHidden = box.hidden;
    box.hidden = !isHidden;
    btn.textContent = isHidden ? 'Hide Full Breakdown ↑' : 'View Full Breakdown ↓';
  });

  document.getElementById('authBtn')?.addEventListener('click', () => {
    openAuthModal(state.token ? 'viewAccount' : 'viewSignIn');
    if (state.token) loadAccount();
  });
  document.getElementById('authModalClose')?.addEventListener('click', closeAuthModal);
  document.getElementById('authModal')?.addEventListener('click', e => {
    if (e.target.id === 'authModal') closeAuthModal();
  });
  document.querySelectorAll('[data-auth-nav]').forEach(btn => {
    btn.addEventListener('click', () => showAuthView(btn.getAttribute('data-auth-nav')));
  });

  document.getElementById('formSignIn')?.addEventListener('submit', handleSignInStep1);
  document.getElementById('formSignInOtp')?.addEventListener('submit', handleSignInStep2);
  document.getElementById('formSignUp')?.addEventListener('submit', handleSignUpStep1);
  document.getElementById('formSignUpOtp')?.addEventListener('submit', handleSignUpStep2);
  document.getElementById('formForgot')?.addEventListener('submit', handleForgotStep1);
  document.getElementById('formResetOtp')?.addEventListener('submit', handleForgotStep2);
  document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);

  document.getElementById('openErrorModalBtn')?.addEventListener('click', () => {
    document.getElementById('errorModal').hidden = false;
  });
  document.getElementById('errorModalClose')?.addEventListener('click', () => {
    document.getElementById('errorModal').hidden = true;
  });
  document.getElementById('errorForm')?.addEventListener('submit', handleErrorReport);
}

async function apiPost(payload) {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('YOUR_APPS_SCRIPT')) {
    throw new Error('Backend URL is not configured yet in app.js.');
  }
  const resp = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  const text = await resp.text();
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error('Server returned an unexpected response.');
  }
}

async function loadPublicData() {
  try {
    const res = await apiPost({ action: 'getPublicData' });
    if (res.ok && Array.isArray(res.plans)) {
      state.plans = res.plans;
      renderPlans(res.plans, res.paystackMode);
    }
  } catch (err) {
    console.warn(err);
  }
}

function renderPlans(plans, mode) {
  const grid = document.getElementById('plansGrid');
  if (!grid) return;
  const modeNote = mode === 'test' ? '<p class="mode-badge">Paystack Test Mode Active</p>' : '';
  grid.innerHTML = plans.map(p => {
    const price = Number(p.price_ghs || 0);
    const pdfBadge = price >= 10
      ? '<p class="plan-terms" style="color:#065f46;font-weight:800;font-style:normal;">✓ Free automatic PDF report emailed</p>'
      : '<p class="plan-terms" style="color:#92400e;font-weight:700;font-style:normal;">⚠ No PDF email — print before closing</p>';
    return `
      <article class="plan-card ${p.popular ? 'popular' : ''}">
        ${p.popular ? '<span class="popular-badge">Most Popular</span>' : ''}
        <h3>${escapeHtml(p.name)}</h3>
        <div class="plan-price">GH₵${price.toFixed(0)}</div>
        <p class="plan-desc">${escapeHtml(p.description)}</p>
        ${pdfBadge}
        ${p.terms ? `<p class="plan-terms">${escapeHtml(p.terms)}</p>` : ''}
        <button class="btn ${p.popular ? 'btn-yellow' : 'btn-navy'} btn-block select-plan-btn"
                data-plan="${escapeHtml(p.plan_code)}">
          Select ${escapeHtml(p.name)}
        </button>
      </article>
    `;
  }).join('') + modeNote;

  grid.querySelectorAll('.select-plan-btn').forEach(btn => {
    btn.addEventListener('click', () => startCheckout(btn.getAttribute('data-plan'), btn));
  });
}

function updateLiveAggregate() {
  const eng = GRADE_POINTS[val('coreEnglish')] || 0;
  const math = GRADE_POINTS[val('coreMath')] || 0;
  const sci = GRADE_POINTS[val('coreScience')] || 0;
  const els = [
    GRADE_POINTS[val('el1Grade')] || 0,
    GRADE_POINTS[val('el2Grade')] || 0,
    GRADE_POINTS[val('el3Grade')] || 0,
    GRADE_POINTS[val('el4Grade')] || 0
  ].filter(Boolean).sort((a, b) => a - b);

  const out = document.getElementById('liveAggValue');
  if (!out) return;
  out.textContent = (eng && math && sci && els.length >= 3)
    ? String(eng + math + sci + els[0] + els[1] + els[2])
    : '—';
}

async function handleEligibilitySubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('formError');
  errBox.hidden = true;

  const shsProgramme = val('shsProgramme');
  if (!shsProgramme) {
    errBox.textContent = 'Please select your SHS Programme.';
    errBox.hidden = false;
    return;
  }

  const core = {
    'English Language': val('coreEnglish'),
    'Core Mathematics': val('coreMath'),
    'Integrated Science': val('coreScience'),
    'Social Studies': val('coreSocial')
  };
  if (Object.values(core).some(v => !v)) {
    errBox.textContent = 'Please select grades for all 4 core subjects.';
    errBox.hidden = false;
    return;
  }

  const electives = [];
  for (let i = 1; i <= 4; i++) {
    const subj = val(`el${i}Subj`);
    const grade = val(`el${i}Grade`);
    if (!subj || !grade) {
      errBox.textContent = `Please select both subject and grade for Elective ${i}.`;
      errBox.hidden = false;
      return;
    }
    electives.push({ subject: subj, grade });
  }
  if (new Set(electives.map(x => x.subject)).size < 4) {
    errBox.textContent = 'Please choose 4 different elective subjects.';
    errBox.hidden = false;
    return;
  }

  const btn = document.getElementById('checkBtn');
  setBtnLoading(btn, true, 'Checking...');
  try {
    const res = await apiPost({
      action: 'checkEligibility',
      token: state.token || '',
      shsProgramme,
      entryTrack: val('entryTrack') || 'ALL_WASSCE',
      core,
      electives
    });
    if (!res.ok) throw new Error(res.error || 'Could not check eligibility.');
    state.lastResult = res;
    renderResults(res);
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    errBox.textContent = err.message || 'Could not reach server. Please try again.';
    errBox.hidden = false;
  } finally {
    setBtnLoading(btn, false);
  }
}

function renderResults(res) {
  document.getElementById('resultsSection').hidden = false;
  setText('resAggregate', res.aggregate);
  setText('resQualifiedCount', res.qualifiedCount);
  setText('resInstitutionCount', res.institutionCount);
  setText('resSafeCount', res.safeCount);
  setText('resPossibleCount', res.possibleCount);
  setText('resReachCount', res.reachCount);
  setText('resAlmostCount', res.almostQualifiedCount);

  const banner = document.getElementById('paywallBanner');
  const basicWarn = document.getElementById('basicWarningBanner');
  const toggleBtn = document.getElementById('togglePhase2Breakdown');
  const box = document.getElementById('breakdownContainer');
  const qualList = document.getElementById('qualifiedList');
  const almostList = document.getElementById('almostList');

  if (!res.unlocked) {
    qualList.innerHTML = '';
    almostList.innerHTML = '';
    box.hidden = true;
    basicWarn.hidden = true;
    banner.hidden = false;
    toggleBtn.textContent = 'Unlock Full Breakdown (Choose a Plan) ↓';
    return;
  }

  banner.hidden = true;
  basicWarn.hidden = Number(res.activePlanPrice || 0) >= 10;
  toggleBtn.textContent = 'Hide Full Breakdown ↑';
  box.hidden = false;
  if (res.pdfEmailed) showToast('Your full grouped PDF report has been emailed to you!');

  const allQual = res.qualified || [];
  if (!allQual.length) {
    qualList.innerHTML = '<p class="muted">No matching WASSCE programmes found for this filter.</p>';
  } else {
    qualList.innerHTML = CATEGORY_ORDER.map(cat => {
      const group = allQual.filter(p => (p.entry_category || 'UNDERGRAD_REGULAR') === cat);
      if (!group.length) return '';
      return `
        <div style="grid-column:1 / -1;margin-top:8px;">
          <h4 style="margin:6px 0 8px;color:#0b1f4d;font-size:0.98rem;border-bottom:2px solid #facc15;padding-bottom:4px;">
            ${escapeHtml(CATEGORY_TITLES[cat] || cat)} (${group.length})
          </h4>
        </div>
        ${group.map(p => `
          <div class="prog-card">
            <div class="prog-head">
              <strong>${escapeHtml(p.name)}</strong>
              <span class="tier-badge tier-${escapeHtml(p.tier.toLowerCase())}">${escapeHtml(p.tier)}</span>
            </div>
            <div class="prog-meta">${escapeHtml(p.institution_name)}</div>
            <div class="prog-meta">${escapeHtml(p.entry_label || p.level)} &middot; Your agg: <strong>${res.aggregate}</strong> | Cut-off: <strong>${escapeHtml(p.cutoff_aggregate)}</strong></div>
            ${(p.matched_electives && p.matched_electives.length)
              ? `<div class="prog-meta" style="color:#065f46;font-weight:700;">Matched electives: ${escapeHtml(p.matched_electives.join(', '))}</div>`
              : ''}
            <div class="prog-meta">${p.deadline ? `Deadline: ${escapeHtml(String(p.deadline).slice(0, 10))} &middot; ` : ''}${escapeHtml(p.tuition_note || '')}</div>
          </div>
        `).join('')}
      `;
    }).join('');
  }

  almostList.innerHTML = (res.almostQualified || []).length === 0
    ? '<p class="muted">None right now.</p>'
    : res.almostQualified.map(p => `
      <div class="prog-card almost">
        <strong>${escapeHtml(p.name)}</strong>
        <div class="prog-meta">${escapeHtml(p.institution_name)} &middot; ${escapeHtml(p.entry_label || '')} &middot; Cut-off: ${escapeHtml(p.cutoff_aggregate)}</div>
        <div class="prog-meta missing">Missing: ${escapeHtml((p.missing || []).join(', '))}</div>
      </div>
    `).join('');
}

async function startCheckout(planCode, btn) {
  if (!state.token) {
    showToast('Please sign in or create an account first.');
    openAuthModal('viewSignIn');
    return;
  }
  const statusEl = document.getElementById('paymentStatus');
  if (statusEl) statusEl.hidden = true;

  setBtnLoading(btn, true, 'Starting Paystack...');
  try {
    const res = await apiPost({
      action: 'initPayment',
      token: state.token,
      planCode,
      promoCode: val('promoInput').trim(),
      callbackUrl: window.location.origin + window.location.pathname
    });
    if (!res.ok) throw new Error(res.error || 'Could not start payment.');
    window.location.href = res.authorization_url;
  } catch (err) {
    showToast(err.message || 'Payment failed.');
    if (statusEl) {
      statusEl.textContent = err.message;
      statusEl.className = 'status-banner error';
      statusEl.hidden = false;
    }
  } finally {
    setBtnLoading(btn, false);
  }
}

async function checkPaystackReturn() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get('reference') || params.get('trxref');
  if (!ref) return;

  showToast('Confirming your Paystack payment...');
  try {
    const res = await apiPost({ action: 'verifyPayment', reference: ref });
    if (!res.ok) throw new Error(res.error || 'Payment verification failed.');
    showToast('Payment confirmed! Your full breakdown is now unlocked.');
    window.history.replaceState({}, document.title, window.location.pathname);
    if (state.token) loadAccount();
  } catch (err) {
    showToast(err.message);
  }
}

function openAuthModal(viewId) {
  document.getElementById('authModal').hidden = false;
  showAuthView(viewId || 'viewSignIn');
}
function closeAuthModal() { document.getElementById('authModal').hidden = true; }
function showAuthView(viewId) {
  setAuthStatus('', '');
  document.querySelectorAll('.auth-view').forEach(v => (v.hidden = true));
  const target = document.getElementById(viewId);
  if (target) target.hidden = false;
}
function setAuthStatus(msg, type) {
  const el = document.getElementById('authStatus');
  if (!el) return;
  if (!msg) { el.hidden = true; return; }
  el.textContent = msg;
  el.className = 'status-banner ' + (type || 'info');
  el.hidden = false;
}

async function handleSignInStep1(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  setBtnLoading(btn, true, 'Sending OTP...');
  try {
    const email = val('signInEmail');
    const res = await apiPost({ action: 'login', email, password: val('signInPassword') });
    if (!res.ok) throw new Error(res.error);
    state.pendingEmail = email;
    showAuthView('viewSignInOtp');
    setAuthStatus(res.message, 'success');
  } catch (err) { setAuthStatus(err.message, 'error'); }
  finally { setBtnLoading(btn, false); }
}

async function handleSignInStep2(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  setBtnLoading(btn, true, 'Verifying...');
  try {
    const res = await apiPost({ action: 'verifyLoginOtp', email: state.pendingEmail, otp: val('signInOtpInput') });
    if (!res.ok) throw new Error(res.error);
    saveAuthSession(res.token, res.user);
    closeAuthModal();
    showToast('Welcome back, ' + (res.user.full_name || 'Student') + '!');
  } catch (err) { setAuthStatus(err.message, 'error'); }
  finally { setBtnLoading(btn, false); }
}

async function handleSignUpStep1(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  setBtnLoading(btn, true, 'Creating Account...');
  try {
    const email = val('signUpEmail');
    const res = await apiPost({
      action: 'signup',
      fullName: val('signUpName'),
      phone: val('signUpPhone'),
      email,
      dob: val('signUpDob'),
      password: val('signUpPassword'),
      referralCode: val('signUpReferral')
    });
    if (!res.ok) throw new Error(res.error);
    state.pendingEmail = email;
    showAuthView('viewSignUpOtp');
    setAuthStatus(res.message, 'success');
  } catch (err) { setAuthStatus(err.message, 'error'); }
  finally { setBtnLoading(btn, false); }
}

async function handleSignUpStep2(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  setBtnLoading(btn, true, 'Verifying...');
  try {
    const res = await apiPost({ action: 'verifySignupOtp', email: state.pendingEmail, otp: val('signUpOtpInput') });
    if (!res.ok) throw new Error(res.error);
    saveAuthSession(res.token, res.user);
    closeAuthModal();
    showToast('Account verified! Welcome to Azz CoursePath.');
  } catch (err) { setAuthStatus(err.message, 'error'); }
  finally { setBtnLoading(btn, false); }
}

async function handleForgotStep1(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  setBtnLoading(btn, true, 'Sending Code...');
  try {
    const email = val('forgotEmail');
    const res = await apiPost({ action: 'forgotPassword', email });
    if (!res.ok) throw new Error(res.error);
    state.pendingEmail = email;
    showAuthView('viewResetOtp');
    setAuthStatus(res.message, 'success');
  } catch (err) { setAuthStatus(err.message, 'error'); }
  finally { setBtnLoading(btn, false); }
}

async function handleForgotStep2(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  setBtnLoading(btn, true, 'Updating...');
  try {
    const res = await apiPost({ action: 'resetPassword', email: state.pendingEmail, otp: val('resetOtpInput'), newPassword: val('resetNewPassword') });
    if (!res.ok) throw new Error(res.error);
    showAuthView('viewSignIn');
    setAuthStatus(res.message, 'success');
  } catch (err) { setAuthStatus(err.message, 'error'); }
  finally { setBtnLoading(btn, false); }
}

async function loadAccount() {
  try {
    const res = await apiPost({ action: 'getAccount', token: state.token });
    if (!res.ok) { clearAuthSession(); showAuthView('viewSignIn'); return; }
    setText('acctName', res.user.full_name || 'Student');
    setText('acctEmail', res.user.email || '');

    document.getElementById('acctSubscriptions').innerHTML = (res.access || []).length === 0
      ? '<p class="muted">No active paid plan yet.</p>'
      : res.access.map(a => `<div class="mini-row"><strong>${escapeHtml(a.plan_code)} &middot; ${escapeHtml(a.status)}</strong><span>${Number(a.checks_used || 0)}/${Number(a.checks_limit || 1)} checks</span></div>`).join('');

    document.getElementById('acctSearches').innerHTML = (res.searches || []).length === 0
      ? '<p class="muted">No saved searches yet.</p>'
      : res.searches.map(s => `<div class="mini-row"><span>Agg <strong>${escapeHtml(s.aggregate)}</strong> &middot; ${escapeHtml(s.qualified_count)} matches</span><span class="muted">${escapeHtml(String(s.created_at || '').slice(0, 10))}</span></div>`).join('');
  } catch (err) { setAuthStatus(err.message, 'error'); }
}

async function handleLogout() {
  if (state.token) apiPost({ action: 'logout', token: state.token }).catch(() => {});
  clearAuthSession();
  closeAuthModal();
  showToast('Signed out.');
}

function saveAuthSession(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  updateAuthButton();
}
function clearAuthSession() {
  state.token = '';
  state.user = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  updateAuthButton();
}
function updateAuthButton() {
  const btn = document.getElementById('authBtn');
  if (btn) btn.textContent = (state.user && state.user.full_name) ? state.user.full_name.split(' ')[0] : 'Sign In';
}

async function handleErrorReport(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  setBtnLoading(btn, true, 'Sending...');
  try {
    const res = await apiPost({ action: 'reportError', email: state.user ? state.user.email : val('errorEmail'), page: 'index.html', message: val('errorMessage') });
    if (!res.ok) throw new Error(res.error);
    document.getElementById('errorModal').hidden = true;
    e.target.reset();
    showToast('Thank you! Your report has been received.');
  } catch (err) { showToast(err.message); }
  finally { setBtnLoading(btn, false); }
}

function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
function setText(id, text) { const el = document.getElementById(id); if (el) el.textContent = String(text ?? ''); }
function setBtnLoading(btn, loading, label) {
  if (!btn) return;
  if (loading) {
    if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${escapeHtml(label || 'Loading...')}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
  }
}
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.hidden = true; }, 4500);
}
function escapeHtml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
