/**
 * ============================================================
 * COURSEPATH — STUDENT FRONTEND (app.js)
 * by Azz Internet Hub
 * ============================================================
 */

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw4-_8hqUHE6AOzXA7wjmdh2MkADS1Z-HdaIneVX8lj7G0HE9gxARshBif7_7fWdFOYCg/exec';
const TOKEN_KEY = 'azz_student_token';
const USER_KEY = 'azz_student_user';
const REF_KEY = 'azz_referral_code';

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

const state = {
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: safeParse(localStorage.getItem(USER_KEY), null),
  referralCode: localStorage.getItem(REF_KEY) || '',
  plans: [],
  lastResult: null,
  pendingEmail: ''
};

document.addEventListener('DOMContentLoaded', () => {
  captureReferralFromUrl();
  populateElectiveDropdowns();
  bindEvents();
  updateAuthButton();
  loadPublicData();
  checkPaystackReturn();
  updateLiveAggregate();
});

function captureReferralFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref') || params.get('referral') || params.get('amb') || params.get('code');
    if (ref && ref.trim()) {
      const clean = ref.toUpperCase().trim();
      state.referralCode = clean;
      localStorage.setItem(REF_KEY, clean);
    }
    if (state.referralCode) {
      const signUpRef = document.getElementById('signUpReferral');
      if (signUpRef && !signUpRef.value) signUpRef.value = state.referralCode;
      const promoInput = document.getElementById('promoInput');
      if (promoInput && !promoInput.value) promoInput.value = state.referralCode;
    }
  } catch (_) {}
}

function getActiveReferralCode() {
  const fromPromo = val('promoInput').toUpperCase().trim();
  const fromSignUp = val('signUpReferral').toUpperCase().trim();
  const stored = state.referralCode || localStorage.getItem(REF_KEY) || '';
  const code = fromSignUp || stored || fromPromo;
  if (fromSignUp) {
    state.referralCode = fromSignUp;
    localStorage.setItem(REF_KEY, fromSignUp);
  }
  return code;
}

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
  document.getElementById('authModal')?.addEventListener('click', e => { if (e.target.id === 'authModal') closeAuthModal(); });
  document.querySelectorAll('[data-auth-nav]').forEach(btn => btn.addEventListener('click', () => showAuthView(btn.getAttribute('data-auth-nav'))));

  document.getElementById('formSignIn')?.addEventListener('submit', handleSignInStep1);
  document.getElementById('formSignInOtp')?.addEventListener('submit', handleSignInStep2);
  document.getElementById('formSignUp')?.addEventListener('submit', handleSignUpStep1);
  document.getElementById('formSignUpOtp')?.addEventListener('submit', handleSignUpStep2);
  document.getElementById('formForgot')?.addEventListener('submit', handleForgotStep1);
  document.getElementById('formResetOtp')?.addEventListener('submit', handleForgotStep2);
  document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);

  document.getElementById('openErrorModalBtn')?.addEventListener('click', () => {
    const m = document.getElementById('errorModal');
    if (m) m.hidden = false;
  });
  document.getElementById('errorModalClose')?.addEventListener('click', () => {
    const m = document.getElementById('errorModal');
    if (m) m.hidden = true;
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
  try { return JSON.parse(text); } catch (err) { throw new Error('Server returned an unexpected response.'); }
}

async function loadPublicData() {
  try {
    const res = await apiPost({ action: 'getPublicData' });
    if (res.ok && Array.isArray(res.plans)) {
      state.plans = res.plans;
      renderPlans(res.plans);
    }
  } catch (err) { console.warn(err); }
}

function renderPlans(plans) {
  const grid = document.getElementById('plansGrid');
  if (!grid) return;
  // Never show Paystack mode on the public website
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
        <button class="btn ${p.popular ? 'btn-yellow' : 'btn-navy'} btn-block select-plan-btn" data-plan="${escapeHtml(p.plan_code)}">
          Select ${escapeHtml(p.name)}
        </button>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.select-plan-btn').forEach(btn => {
    btn.addEventListener('click', () => startCheckout(btn.getAttribute('data-plan'), btn));
  });
}

function updateLiveAggregate() {
  const eng = GRADE_POINTS[val('coreEnglish')] || 0;
  const math = GRADE_POINTS[val('coreMath')] || 0;
  const sci = GRADE_POINTS[val('coreScience')] || 0;
  const soc = GRADE_POINTS[val('coreSocial')] || 0;
  const bestThirdCore = Math.min(sci || 99, soc || 99);
  const els = [
    GRADE_POINTS[val('el1Grade')] || 0,
    GRADE_POINTS[val('el2Grade')] || 0,
    GRADE_POINTS[val('el3Grade')] || 0,
    GRADE_POINTS[val('el4Grade')] || 0
  ].filter(Boolean).sort((a, b) => a - b);
  const out = document.getElementById('liveAggValue');
  if (!out) return;
  out.textContent = (eng && math && bestThirdCore < 99 && els.length >= 3)
    ? String(eng + math + bestThirdCore + els[0] + els[1] + els[2])
    : '—';
}

async function handleEligibilitySubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('formError');
  if (errBox) errBox.hidden = true;

  const shsProgramme = val('shsProgramme');
  if (!shsProgramme) {
    if (errBox) { errBox.textContent = 'Please select your SHS Programme.'; errBox.hidden = false; }
    return;
  }

  const core = {
    'English Language': val('coreEnglish'),
    'Core Mathematics': val('coreMath'),
    'Integrated Science': val('coreScience'),
    'Social Studies': val('coreSocial')
  };
  if (Object.values(core).some(v => !v)) {
    if (errBox) { errBox.textContent = 'Please select grades for all 4 core subjects.'; errBox.hidden = false; }
    return;
  }

  const electives = [];
  for (let i = 1; i <= 4; i++) {
    const subj = val(`el${i}Subj`);
    const grade = val(`el${i}Grade`);
    if (!subj || !grade) {
      if (errBox) { errBox.textContent = `Please select both subject and grade for Elective ${i}.`; errBox.hidden = false; }
      return;
    }
    electives.push({ subject: subj, grade });
  }
  if (new Set(electives.map(x => x.subject)).size < 4) {
    if (errBox) { errBox.textContent = 'Please choose 4 different elective subjects.'; errBox.hidden = false; }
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
      filter: val('entryTrack') || 'ALL_WASSCE',
      core,
      cores: core,
      electives
    });
    if (!res.ok) throw new Error(res.error || 'Could not check eligibility.');
    state.lastResult = res;
    renderResults(res);
    document.getElementById('resultsSection')?.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    if (errBox) {
      errBox.textContent = err.message || 'Could not reach server. Please try again.';
      errBox.hidden = false;
    } else {
      showToast(err.message || 'Could not reach server.');
    }
  } finally { setBtnLoading(btn, false); }
}

function tierChipClass(tier) {
  const t = String(tier || 'SAFE').toUpperCase();
  if (t === 'POSSIBLE') return 'chip-possible';
  if (t === 'REACH') return 'chip-reach';
  return 'chip-safe';
}

function renderResults(res) {
  const section = document.getElementById('resultsSection');
  if (section) section.hidden = false;

  const summary = res.counts || res.summary || res;
  setText('resAggregate', res.aggregate ?? summary.aggregate ?? '—');
  setText('resQualifiedCount', res.qualifiedCount ?? summary.qualifiedCount ?? 0);
  setText('resInstitutionCount', res.schoolsCount ?? res.institutionCount ?? summary.schoolsCount ?? 0);
  setText('resSafeCount', res.safeCount ?? summary.safeCount ?? 0);
  setText('resPossibleCount', res.possibleCount ?? summary.possibleCount ?? 0);
  setText('resReachCount', res.reachCount ?? summary.reachCount ?? 0);
  setText('resAlmostCount', res.almostCount ?? res.almostQualifiedCount ?? summary.almostCount ?? 0);

  const banner = document.getElementById('paywallBanner');
  const basicWarn = document.getElementById('basicWarningBanner');
  const toggleBtn = document.getElementById('togglePhase2Breakdown');
  const box = document.getElementById('breakdownContainer');
  const qualList = document.getElementById('qualifiedList');
  const almostList = document.getElementById('almostList');

  if (!res.unlocked) {
    if (qualList) qualList.innerHTML = '';
    if (almostList) almostList.innerHTML = '';
    if (box) box.hidden = true;
    if (basicWarn) basicWarn.hidden = true;
    if (banner) banner.hidden = false;
    if (toggleBtn) toggleBtn.textContent = 'Unlock Full Breakdown (Choose a Plan) ↓';
    return;
  }

  if (banner) banner.hidden = true;
  const hasPdf = Boolean(res.pdfEmailed) || (res.access && res.access.pdf_enabled) || Number(res.activePlanPrice || 0) >= 10;
  if (basicWarn) basicWarn.hidden = hasPdf;
  if (toggleBtn) toggleBtn.textContent = 'Hide Full Breakdown ↑';
  if (box) box.hidden = false;

  if (res.pdfEmailed) {
    showToast('Your school-grouped PDF report has been emailed to you!');
  } else if (hasPdf && res.pdfError) {
    showToast('Results unlocked! PDF email issue: ' + res.pdfError);
  }

  // GROUP BY SCHOOL using matching .school-group / .school-group-head classes
  const allQual = res.qualified || [];
  if (qualList) {
    if (!allQual.length) {
      qualList.innerHTML = '<p style="color:#64748b;font-size:0.9rem;">No matching WASSCE programmes found for this filter.</p>';
    } else {
      const schoolMap = {};
      allQual.forEach(p => {
        const school = String(p.institution_name || p.institution || 'Other Institution').trim();
        if (!schoolMap[school]) schoolMap[school] = [];
        schoolMap[school].push(p);
      });
      const schoolNames = Object.keys(schoolMap).sort();

      qualList.innerHTML = schoolNames.map(school => {
        const group = schoolMap[school];
        return `
          <div class="school-group">
            <div class="school-group-head">
              ${escapeHtml(school)}
              <span>${group.length} ${group.length === 1 ? 'programme' : 'programmes'}</span>
            </div>
            ${group.map(p => {
              const pName = p.programme_name || p.name || 'Programme';
              const tier = String(p.tier || p.chance || 'SAFE').toUpperCase();
              const cutoff = p.cutoff ?? p.cutoff_aggregate ?? '—';
              const entryLabel = p.category || p.entry_label || p.level || 'Undergraduate Regular';
              const matched = p.matchedElectives || p.matched_electives || [];
              return `
                <div class="prog-card">
                  <div class="prog-card-top">
                    <span class="prog-name">${escapeHtml(pName)}</span>
                    <span class="status-chip ${tierChipClass(tier)}">${escapeHtml(tier)}</span>
                  </div>
                  <div class="prog-meta">${escapeHtml(entryLabel)} &middot; Your agg: <strong>${escapeHtml(res.aggregate)}</strong> | Cut-off: <strong>${escapeHtml(cutoff)}</strong></div>
                  ${matched.length
                    ? `<div class="prog-electives" style="color:#166534;font-weight:700;">Matched electives: ${escapeHtml(matched.join(', '))}</div>`
                    : ''}
                  ${(p.deadline || p.tuition_note || p.notes)
                    ? `<div class="prog-meta">${p.deadline ? `Deadline: ${escapeHtml(String(p.deadline).slice(0, 10))} &middot; ` : ''}${escapeHtml(p.tuition_note || p.notes || '')}</div>`
                    : ''}
                </div>
              `;
            }).join('')}
          </div>
        `;
      }).join('');
    }
  }

  if (almostList) {
    almostList.innerHTML = (res.almostQualified || []).length === 0
      ? '<p style="color:#64748b;font-size:0.9rem;">None right now.</p>'
      : `<div class="school-group">${res.almostQualified.map(p => {
        const pName = p.programme_name || p.name || 'Programme';
        const school = p.institution_name || p.institution || '';
        const cutoff = p.cutoff ?? p.cutoff_aggregate ?? '—';
        const missingText = Array.isArray(p.missing) && p.missing.length ? p.missing.join(', ') : (p.reason || '');
        return `
          <div class="prog-card">
            <div class="prog-card-top">
              <span class="prog-name">${escapeHtml(pName)}</span>
              <span class="status-chip" style="background:#fee2e2;color:#991b1b;">ALMOST</span>
            </div>
            <div class="prog-meta"><strong>${escapeHtml(school)}</strong> &middot; ${escapeHtml(p.category || p.entry_label || '')} &middot; Cut-off: ${escapeHtml(cutoff)}</div>
            ${missingText ? `<div class="prog-meta" style="color:#991b1b;font-weight:600;">${escapeHtml(missingText)}</div>` : ''}
          </div>
        `;
      }).join('')}</div>`;
  }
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
    const promoCode = val('promoInput').toUpperCase().trim();
    const referralCode = getActiveReferralCode();
    const res = await apiPost({
      action: 'initPayment',
      token: state.token,
      email: state.user ? state.user.email : '',
      userId: state.user ? state.user.user_id : '',
      planCode,
      promoCode,
      referralCode,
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
  } finally { setBtnLoading(btn, false); }
}

async function checkPaystackReturn() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get('reference') || params.get('trxref');
  if (!ref) return;
  showToast('Confirming your Paystack payment...');
  try {
    const res = await apiPost({ action: 'verifyPayment', reference: ref });
    if (!res.ok) throw new Error(res.error || 'Payment verification failed.');
    showToast(res.message || 'Payment confirmed! Your full breakdown is now unlocked.');
    window.history.replaceState({}, document.title, window.location.pathname);
    if (state.token) loadAccount();
  } catch (err) { showToast(err.message); }
}

function openAuthModal(viewId) {
  const m = document.getElementById('authModal');
  if (m) m.hidden = false;
  showAuthView(viewId || 'viewSignIn');
}
function closeAuthModal() {
  const m = document.getElementById('authModal');
  if (m) m.hidden = true;
}
function showAuthView(viewId) {
  setAuthStatus('', '');
  document.querySelectorAll('.auth-view').forEach(v => (v.hidden = true));
  const t = document.getElementById(viewId);
  if (t) t.hidden = false;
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
    const otpVal = val('signInOtpInput');
    const res = await apiPost({ action: 'verifyLoginOtp', email: state.pendingEmail, otp: otpVal, code: otpVal });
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
    const refCode = val('signUpReferral').toUpperCase().trim() || state.referralCode || '';
    if (refCode) {
      state.referralCode = refCode;
      localStorage.setItem(REF_KEY, refCode);
    }
    const res = await apiPost({
      action: 'signup',
      fullName: val('signUpName'),
      phone: val('signUpPhone'),
      email,
      dob: val('signUpDob'),
      password: val('signUpPassword'),
      referralCode: refCode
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
    const otpVal = val('signUpOtpInput');
    const res = await apiPost({ action: 'verifySignupOtp', email: state.pendingEmail, otp: otpVal, code: otpVal });
    if (!res.ok) throw new Error(res.error);
    saveAuthSession(res.token, res.user);
    closeAuthModal();
    showToast('Account verified! Welcome to CoursePath.');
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
    const otpVal = val('resetOtpInput');
    const res = await apiPost({
      action: 'resetPassword',
      email: state.pendingEmail,
      otp: otpVal,
      code: otpVal,
      newPassword: val('resetNewPassword')
    });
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

    // Handle both array (activePlans) and single object (access) returned by code.gs
    const subs = Array.isArray(res.activePlans)
      ? res.activePlans
      : (Array.isArray(res.access) ? res.access : (res.access ? [res.access] : []));

    const subEl = document.getElementById('acctSubscriptions');
    if (subEl) {
      subEl.innerHTML = subs.length === 0
        ? '<p style="color:#64748b;font-size:0.86rem;">No active paid plan yet.</p>'
        : subs.map(a => {
          const rem = Number(a.checks_remaining ?? Math.max(0, Number(a.checks_limit || 1) - Number(a.checks_used || 0)));
          const limit = Number(a.checks_limit || rem || 1);
          const label = limit >= 999 ? 'Unlimited checks' : `${rem} check${rem === 1 ? '' : 's'} left`;
          return `<div class="acct-item" style="display:flex;justify-content:space-between;gap:8px;"><strong>${escapeHtml(a.plan_name || a.plan_code)} &middot; ${escapeHtml(a.status || 'ACTIVE')}</strong><span>${escapeHtml(label)}</span></div>`;
        }).join('');
    }

    const srchEl = document.getElementById('acctSearches');
    if (srchEl) {
      const searches = Array.isArray(res.searches) ? res.searches : [];
      srchEl.innerHTML = searches.length === 0
        ? '<p style="color:#64748b;font-size:0.86rem;">No saved searches yet.</p>'
        : searches.map(s => `<div class="acct-item" style="display:flex;justify-content:space-between;gap:8px;"><span>Agg <strong>${escapeHtml(s.aggregate)}</strong> &middot; ${escapeHtml(s.qualified_count)} matches</span><span style="color:#64748b;">${escapeHtml(String(s.created_at || '').slice(0, 10))}</span></div>`).join('');
    }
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
    const res = await apiPost({
      action: 'reportError',
      userId: state.user ? state.user.user_id : '',
      email: state.user ? state.user.email : val('errorEmail'),
      page: 'index.html',
      message: val('errorMessage')
    });
    if (!res.ok) throw new Error(res.error);
    const m = document.getElementById('errorModal');
    if (m) m.hidden = true;
    e.target.reset();
    showToast('Thank you! Your report has been received.');
  } catch (err) { showToast(err.message); }
  finally { setBtnLoading(btn, false); }
}

function safeParse(str, fallback) {
  try { return str ? JSON.parse(str) : fallback; } catch (_) { return fallback; }
}
function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
function setText(id, text) { const el = document.getElementById(id); if (el) el.textContent = String(text ?? ''); }
function setBtnLoading(btn, loading, label) {
  if (!btn) return;
  if (loading) {
    if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = label || 'Loading...';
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
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
