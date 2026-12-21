/**
 * Azz CoursePath — Complete Student App (Eligibility Engine + API Client + UI)
 * Product of Azz Internet Hub
 *
 * Paste your deployed Apps Script Web App /exec URL into APPS_SCRIPT_URL below.
 * While left as placeholder, the app runs seamlessly in Sample Preview Mode.
 */
(function () {
  'use strict';

  var APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby2IRG7AMtQIlN6zo4TSQaXYsCOOtf_OkWCRLQ-ERnwWP692LHe6FXlLoydLDPol72-/exec';
  var isLiveApi = APPS_SCRIPT_URL.indexOf('https://script.google.com') === 0;

  var GRADES = ['A1', 'B2', 'B3', 'C4', 'C5', 'C6', 'D7', 'E8', 'F9'];
  var GRADE_POINTS = { A1: 1, B2: 2, B3: 3, C4: 4, C5: 5, C6: 6, D7: 7, E8: 8, F9: 9 };

  var ELECTIVES_BY_PROG = {
    'General Science': ['Physics', 'Chemistry', 'Biology', 'Elective Mathematics', 'Elective ICT'],
    'Business': ['Financial Accounting', 'Business Management', 'Economics', 'Cost Accounting', 'Elective Mathematics'],
    'General Arts': ['Economics', 'Government', 'History', 'Geography', 'Literature in English', 'Christian Religious Studies', 'French'],
    'Home Economics': ['Biology', 'Food and Nutrition', 'Management in Living', 'Economics', 'General Knowledge in Art'],
    'Visual Arts': ['General Knowledge in Art', 'Picture Making', 'Graphic Design', 'Sculpture', 'Economics'],
    'Agricultural Science': ['General Agriculture', 'Chemistry', 'Physics', 'Animal Husbandry', 'Elective Mathematics'],
    'Technical': ['Physics', 'Elective Mathematics', 'Technical Drawing', 'Applied Electricity', 'Electronics']
  };
  var ALL_ELECTIVES = [
    'Physics', 'Chemistry', 'Biology', 'Elective Mathematics', 'Elective ICT',
    'Financial Accounting', 'Business Management', 'Economics', 'Cost Accounting',
    'Government', 'History', 'Geography', 'Literature in English',
    'Christian Religious Studies', 'Islamic Religious Studies', 'French',
    'Food and Nutrition', 'Management in Living', 'General Knowledge in Art',
    'Graphic Design', 'Picture Making', 'Sculpture', 'General Agriculture',
    'Animal Husbandry', 'Technical Drawing', 'Applied Electricity', 'Electronics', 'Twi', 'Ga', 'Ewe'
  ];

  /* ---- Local Sample Data (used only before live API URL is configured) ---- */
  var SAMPLE_REQS = [
    { programme_id: 'P1', institution_id: 'I1', institution_name: 'Sample Science University (SAMPLE)', programme_name: 'BSc Computer Science (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'Integrated Science': 'C6' }, elective_groups: 'Elective Mathematics AND (Physics OR Chemistry OR Elective ICT)', aggregate_cutoff: 12, deadline: '2026-08-31', fees: 'SAMPLE: GH₵2,800/yr' },
    { programme_id: 'P1F', institution_id: 'I1', institution_name: 'Sample Science University (SAMPLE)', programme_name: 'BSc Computer Science (SAMPLE)', level: 'Degree', route: 'Fee-Paying', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'Integrated Science': 'C6' }, elective_groups: 'Elective Mathematics AND (Physics OR Chemistry OR Elective ICT)', aggregate_cutoff: 16, deadline: '2026-09-15', fees: 'SAMPLE: GH₵8,500/yr' },
    { programme_id: 'P2', institution_id: 'I1', institution_name: 'Sample Science University (SAMPLE)', programme_name: 'BSc Nursing (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'Integrated Science': 'C6' }, elective_groups: 'Biology AND (Chemistry OR Physics)', aggregate_cutoff: 11, deadline: '2026-08-31', fees: 'SAMPLE: GH₵3,400/yr' },
    { programme_id: 'P3', institution_id: 'I2', institution_name: 'Sample Coast University (SAMPLE)', programme_name: 'BSc Accounting & Finance (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'ScienceOrSocial': 'C6' }, elective_groups: 'Financial Accounting AND (Business Management OR Economics OR Cost Accounting)', aggregate_cutoff: 17, deadline: '2026-09-10', fees: 'SAMPLE: GH₵2,500/yr' },
    { programme_id: 'P4', institution_id: 'I2', institution_name: 'Sample Coast University (SAMPLE)', programme_name: 'BA Economics & Policy (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'ScienceOrSocial': 'C6' }, elective_groups: 'Economics AND (Government OR Geography OR History)', aggregate_cutoff: 21, deadline: '2026-09-10', fees: 'SAMPLE: GH₵2,200/yr' },
    { programme_id: 'P5', institution_id: 'I3', institution_name: 'Sample Technical University (SAMPLE)', programme_name: 'HND Electrical Engineering (SAMPLE)', level: 'HND', route: 'Regular', core_grades: { 'English Language': 'D7', 'Core Mathematics': 'D7', 'Integrated Science': 'D7' }, elective_groups: 'Physics AND (Elective Mathematics OR Chemistry)', min_elective_grade: 'D7', aggregate_cutoff: 30, deadline: '2026-10-15', fees: 'SAMPLE: GH₵2,100/yr' }
  ];

  /* ---- Embedded Pure Eligibility Engine (for instant sample preview) ---- */
  function norm(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }
  function pts(g) { return GRADE_POINTS[String(g || '').trim().toUpperCase()] || null; }
  function calcAgg(student, reqCore) {
    var e = pts(student.core['English Language']), m = pts(student.core['Core Mathematics']);
    var sci = pts(student.core['Integrated Science']), soc = pts(student.core['Social Studies']);
    var third = reqCore && reqCore['Integrated Science'] && !reqCore['Social Studies'] ? sci :
                reqCore && reqCore['Social Studies'] && !reqCore['Integrated Science'] ? soc :
                Math.min(sci || 99, soc || 99);
    var ePts = student.electives.map(function (x) { return pts(x.grade); }).filter(Boolean).sort(function (a, b) { return a - b; });
    if (!e || !m || !third || third === 99 || ePts.length < 3) return null;
    return e + m + third + ePts[0] + ePts[1] + ePts[2];
  }
  function evalExpr(expr, map, minPt) {
    if (!expr) return { ok: true, miss: [] };
    var js = expr.replace(/\bAND\b/gi, '&&').replace(/\bOR\b/gi, '||');
    var tokens = expr.split(/\(|\)|\bAND\b|\bOR\b/i).map(function (t) { return t.trim(); }).filter(Boolean);
    var miss = [];
    tokens.forEach(function (t) {
      var k = norm(t);
      var pass = map[k] && map[k] <= minPt;
      if (!pass) miss.push(t);
      js = js.replace(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), pass ? 'true' : 'false');
    });
    try { return { ok: !!Function('return (' + js + ')')(), miss: miss }; }
    catch (err) { return { ok: true, miss: [] }; }
  }
  function localMatch(student, filters) {
    var elecMap = {};
    student.electives.forEach(function (x) { elecMap[norm(x.subject)] = pts(x.grade); });
    var qualified = [], almost = [], insts = {};
    SAMPLE_REQS.forEach(function (r) {
      if (filters.level && r.level !== filters.level) return;
      if (filters.route && r.route !== filters.route) return;
      var agg = calcAgg(student, r.core_grades);
      var missing = [];
      Object.keys(r.core_grades).forEach(function (k) {
        var reqPt = pts(r.core_grades[k]);
        var got = k === 'ScienceOrSocial'
          ? Math.min(pts(student.core['Integrated Science']) || 9, pts(student.core['Social Studies']) || 9)
          : pts(student.core[k]);
        if (!got || got > reqPt) missing.push(k + ' needs ' + r.core_grades[k]);
      });
      var eRes = evalExpr(r.elective_groups, elecMap, pts(r.min_elective_grade || 'C6'));
      if (!eRes.ok) missing.push('Electives: ' + r.elective_groups);
      var diff = agg - r.aggregate_cutoff;
      var item = { programmeName: r.programme_name, institutionName: r.institution_name, level: r.level, route: r.route, studentAggregate: agg, cutoff: r.aggregate_cutoff, deadline: r.deadline, fees: r.fees, missing: missing };
      if (missing.length === 0 && diff <= 3) {
        item.label = diff <= -2 ? 'Safe' : diff <= 1 ? 'Possible' : 'Reach';
        qualified.push(item); insts[r.institution_id] = true;
      } else if ((missing.length === 0 && diff <= 5) || (missing.length === 1 && diff <= 3)) {
        item.label = 'Almost Qualified';
        if (missing.length === 0) item.missing = ['Aggregate ' + agg + ' vs cut-off ' + r.aggregate_cutoff + ' (short by ' + diff + ')'];
        almost.push(item);
      }
    });
    return {
      defaultAggregate: calcAgg(student, null),
      summary: {
        qualifiedCount: qualified.length,
        institutionCount: Object.keys(insts).length,
        safeCount: qualified.filter(function (x) { return x.label === 'Safe'; }).length,
        possibleCount: qualified.filter(function (x) { return x.label === 'Possible'; }).length,
        reachCount: qualified.filter(function (x) { return x.label === 'Reach'; }).length,
        almostQualifiedCount: almost.length
      },
      qualified: qualified, almostQualified: almost
    };
  }

  /* ---- API Client ---- */
  function apiPost(payload) {
    return fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); });
  }

  /* ---- UI Helpers ---- */
  var state = { lastStudent: null, lastFilters: {}, lastResult: null, selectedPlan: 'MEDIUM', activePhone: localStorage.getItem('azz_phone') || '' };
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function gradeOpts() { return '<option value="">Grade</option>' + GRADES.map(function (g) { return '<option value="' + g + '">' + g + '</option>'; }).join(''); }

  function renderElectives(prog) {
    var defaults = (ELECTIVES_BY_PROG[prog] || ALL_ELECTIVES).slice(0, 4);
    var html = '';
    for (var i = 0; i < 4; i++) {
      var opts = ALL_ELECTIVES.map(function (s) { return '<option value="' + s + '"' + (s === defaults[i] ? ' selected' : '') + '>' + s + '</option>'; }).join('');
      html += '<div class="elective-row"><div class="field"><label>Elective ' + (i + 1) + '</label><select class="elec-subj" required><option value="">Subject</option>' + opts + '</select></div>' +
              '<div class="field"><label>Grade</label><select class="elec-grade" required>' + gradeOpts() + '</select></div></div>';
    }
    document.getElementById('electiveList').innerHTML = html;
  }

  function renderResults(res, isPaid) {
    state.lastResult = res;
    var s = res.summary;
    document.getElementById('resultsModeBadge').textContent = isPaid ? 'Unlocked Full Results' : (isLiveApi ? 'Free Preview' : 'Free Preview · Sample Mode');
    document.getElementById('previewHeadline').textContent = 'You qualify for ' + s.qualifiedCount + ' programme' + (s.qualifiedCount === 1 ? '' : 's') + ' in ' + s.institutionCount + ' institution' + (s.institutionCount === 1 ? '' : 's');
    document.getElementById('previewSubtext').textContent = s.almostQualifiedCount > 0 ? 'Plus ' + s.almostQualifiedCount + ' almost-qualified option(s) where you are close.' : '';
    document.getElementById('aggValue').textContent = res.defaultAggregate !== null ? res.defaultAggregate : '--';
    document.getElementById('safeCount').textContent = s.safeCount;
    document.getElementById('possibleCount').textContent = s.possibleCount;
    document.getElementById('reachCount').textContent = s.reachCount;
    document.getElementById('almostCount').textContent = s.almostQualifiedCount;
    document.getElementById('sendSmsBtn').hidden = !isPaid;

    var notice = document.getElementById('breakdownNotice');
    if (res.qualified) {
      notice.hidden = isPaid;
      notice.innerHTML = '<strong>Sample Mode:</strong> Connect your Apps Script URL in <code>app.js</code> to gate real institution records behind Paystack.';
      document.getElementById('qualifiedResultsList').innerHTML = res.qualified.map(function (it) {
        var chip = it.label === 'Safe' ? 'chip-safe' : it.label === 'Possible' ? 'chip-possible' : 'chip-reach';
        return '<article class="result-card"><div class="result-card-top"><h4>' + esc(it.programmeName) + '</h4><span class="status-chip ' + chip + '">' + esc(it.label) + '</span></div>' +
               '<p class="result-meta">' + esc(it.institutionName) + ' &middot; ' + esc(it.level) + ' &middot; ' + esc(it.route) + '</p>' +
               '<p class="result-meta">Agg: <strong>' + it.studentAggregate + '</strong>' + (it.cutoff ? ' | Cut-off: <strong>' + it.cutoff + '</strong>' : '') + (it.deadline ? ' | Deadline: ' + esc(it.deadline) : '') + '</p></article>';
      }).join('') || '<p class="muted">No fully qualified matches.</p>';
      var almostSec = document.getElementById('almostSection');
      if (res.almostQualified && res.almostQualified.length) {
        almostSec.hidden = false;
        document.getElementById('almostResultsList').innerHTML = res.almostQualified.map(function (it) {
          return '<article class="result-card"><div class="result-card-top"><h4>' + esc(it.programmeName) + '</h4><span class="status-chip chip-almost">Almost Qualified</span></div>' +
                 '<p class="result-meta">' + esc(it.institutionName) + '</p><p class="result-missing"><strong>Missing:</strong> ' + esc((it.missing || []).join(' | ')) + '</p></article>';
        }).join('');
      } else { almostSec.hidden = true; }
      if (isPaid) document.getElementById('breakdownContainer').hidden = false;
    }
    var sec = document.getElementById('resultsSection');
    sec.hidden = false;
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---- Init Controls ---- */
  document.querySelectorAll('.grade-select').forEach(function (el) { el.innerHTML = gradeOpts(); });
  renderElectives(document.getElementById('shsProgramme').value);
  document.getElementById('shsProgramme').addEventListener('change', function (e) { renderElectives(e.target.value); });

  document.getElementById('loadDemoGradesBtn').addEventListener('click', function () {
    document.getElementById('coreEnglish').value = 'B2';
    document.getElementById('coreMaths').value = 'A1';
    document.getElementById('coreScience').value = 'A1';
    document.getElementById('coreSocial').value = 'B3';
    ['A1', 'B2', 'B2', 'A1'].forEach(function (g, i) { document.querySelectorAll('.elec-grade')[i].value = g; });
    document.getElementById('privacyConsent').checked = true;
    toast('Sample grades filled — click Check My Eligibility!');
  });

  document.getElementById('eligibilityForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('formError'); err.hidden = true;
    if (!document.getElementById('privacyConsent').checked) { err.textContent = 'Please accept the Ghana Data Protection Act consent.'; err.hidden = false; return; }
    var core = {
      'English Language': document.getElementById('coreEnglish').value,
      'Core Mathematics': document.getElementById('coreMaths').value,
      'Integrated Science': document.getElementById('coreScience').value,
      'Social Studies': document.getElementById('coreSocial').value
    };
    var electives = [];
    var sEls = document.querySelectorAll('.elec-subj'), gEls = document.querySelectorAll('.elec-grade');
    for (var i = 0; i < 4; i++) {
      if (!sEls[i].value || !gEls[i].value) { err.textContent = 'Fill all 8 subject grades first.'; err.hidden = false; return; }
      electives.push({ subject: sEls[i].value, grade: gEls[i].value });
    }
    var student = { shsProgramme: document.getElementById('shsProgramme').value, core: core, electives: electives };
    var filters = { level: document.getElementById('levelFilter').value || '', route: document.getElementById('routeFilter').value || '' };
    state.lastStudent = student; state.lastFilters = filters;

    if (!isLiveApi) { renderResults(localMatch(student, filters), false); return; }
    var action = state.activePhone ? 'checkPaidEligibility' : 'previewEligibility';
    apiPost({ action: action, phone: state.activePhone, student: student, filters: filters }).then(function (res) {
      if (res.ok) renderResults(res, action === 'checkPaidEligibility');
      else if (action === 'checkPaidEligibility') apiPost({ action: 'previewEligibility', student: student, filters: filters }).then(function (p) { if (p.ok) renderResults(p, false); });
      else { err.textContent = res.error || 'Error checking grades.'; err.hidden = false; }
    });
  });

  document.getElementById('toggleBreakdownBtn').addEventListener('click', function () {
    var box = document.getElementById('breakdownContainer');
    if (isLiveApi && !state.activePhone) { toast('Unlock a plan below to see full programme details.'); return; }
    box.hidden = !box.hidden;
  });

  /* ---- Modals ---- */
  function openModal(id) { document.getElementById(id).hidden = false; }
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { document.getElementById(this.dataset.close).hidden = true; }); });
  document.querySelectorAll('.modal-backdrop').forEach(function (m) { m.addEventListener('click', function (ev) { if (ev.target === m) m.hidden = true; }); });
  document.getElementById('logoTrigger').addEventListener('click', function () { openModal('logoModal'); });
  document.getElementById('openReportBtn').addEventListener('click', function () { openModal('reportModal'); });
  document.getElementById('openLoginBtn').addEventListener('click', function () { openModal('loginModal'); });

  /* ---- Plans & Paystack Checkout ---- */
  document.querySelectorAll('.plan-select-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.selectedPlan = this.dataset.plan;
      document.getElementById('payPlanName').textContent = this.dataset.name + ' (GH₵' + this.dataset.price + ')';
      document.getElementById('payMsg').hidden = true;
      document.getElementById('codeFeedback').textContent = '';
      openModal('payModal');
    });
  });

  document.getElementById('applyCodeBtn').addEventListener('click', function () {
    var fb = document.getElementById('codeFeedback');
    if (!isLiveApi) { fb.textContent = 'Live code check activates once Apps Script URL is set.'; return; }
    apiPost({ action: 'previewCode', plan_id: state.selectedPlan, phone: document.getElementById('payPhone').value, code: document.getElementById('payCode').value }).then(function (r) {
      fb.textContent = r.ok ? ('Valid! Final price: GH₵' + r.finalPriceGhs + ' (Saved GH₵' + r.discountGhs + ')') : r.error;
    });
  });

  document.getElementById('payForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('payMsg'); msg.hidden = true;
    if (!isLiveApi) { msg.textContent = 'Set APPS_SCRIPT_URL at the top of app.js to start live Paystack payments.'; msg.hidden = false; return; }
    apiPost({
      action: 'initPayment',
      plan_id: state.selectedPlan,
      phone: document.getElementById('payPhone').value,
      email: document.getElementById('payEmail').value,
      code: document.getElementById('payCode').value,
      callback_url: window.location.href
    }).then(function (r) {
      if (r.ok && r.authorization_url) window.location.href = r.authorization_url;
      else { msg.textContent = r.error || 'Could not start payment.'; msg.hidden = false; }
    });
  });

  /* ---- Paystack Callback Verification ---- */
  var ref = new URLSearchParams(window.location.search).get('reference');
  if (ref && isLiveApi) {
    apiPost({ action: 'verifyPayment', reference: ref }).then(function (r) {
      if (r.ok && r.status === 'success') {
        state.activePhone = r.phone; localStorage.setItem('azz_phone', r.phone);
        toast('Payment verified! Your ' + r.plan_id + ' plan is active.');
        window.history.replaceState({}, '', window.location.pathname);
      }
    });
  }

  /* ---- OTP Login (SMS or Email) ---- */
  document.getElementById('requestOtpBtn').addEventListener('click', function () {
    var ch = document.getElementById('otpChannel').value;
    var rec = document.getElementById('otpRecipient').value.trim();
    var msg = document.getElementById('otpMsg');
    if (!isLiveApi) { msg.textContent = 'Connect Apps Script URL in app.js for live OTP.'; return; }
    apiPost(ch === 'sms' ? { action: 'requestPhoneOtp', phone: rec } : { action: 'requestEmailOtp', email: rec }).then(function (r) {
      msg.textContent = r.ok ? 'OTP sent! Check your ' + ch.toUpperCase() + '.' : r.error;
    });
  });
  document.getElementById('verifyOtpBtn').addEventListener('click', function () {
    var ch = document.getElementById('otpChannel').value;
    var rec = document.getElementById('otpRecipient').value.trim();
    var code = document.getElementById('otpCodeInput').value.trim();
    var msg = document.getElementById('otpMsg');
    if (!isLiveApi) { msg.textContent = 'Connect Apps Script URL in app.js for live OTP.'; return; }
    apiPost(ch === 'sms' ? { action: 'verifyPhoneOtp', phone: rec, otp: code } : { action: 'verifyEmailOtp', email: rec, otp: code }).then(function (r) {
      if (r.ok && r.verified) {
        if (ch === 'sms') { state.activePhone = r.phone; localStorage.setItem('azz_phone', r.phone); }
        msg.textContent = 'Verified! Session unlocked.';
        setTimeout(function () { document.getElementById('loginModal').hidden = true; }, 800);
      } else msg.textContent = r.error || 'Verification failed.';
    });
  });

  document.getElementById('sendSmsBtn').addEventListener('click', function () {
    if (!isLiveApi || !state.activePhone || !state.lastResult) return;
    apiPost({ action: 'sendResultsSms', phone: state.activePhone, aggregate: state.lastResult.defaultAggregate, summary: state.lastResult.summary, topProgrammes: (state.lastResult.qualified || []).slice(0, 3).map(function (x) { return x.programmeName; }) }).then(function (r) {
      toast(r.ok ? 'Results SMS sent!' : r.error);
    });
  });

  document.getElementById('reportForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var st = document.getElementById('reportStatus');
    if (!isLiveApi) { st.textContent = 'Saved locally (connect Apps Script URL for live Sheet logging).'; st.hidden = false; this.reset(); return; }
    apiPost({ action: 'reportError', phone: state.activePhone, category: document.getElementById('reportCategory').value, description: document.getElementById('reportMessage').value }).then(function (r) {
      st.textContent = r.ok ? 'Report submitted! Thank you.' : r.error; st.hidden = false;
    });
    this.reset();
  });
})();
