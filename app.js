/**
 * Azz CoursePath — Complete Student Frontend Logic (app.js)
 * Product of Azz Internet Hub
 */

(function () {
  'use strict';

  // ===== CONFIG: Paste your deployed Apps Script Web App URL here =====
  var APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzra4FSS7BnQvzkqV74qKk-AC2_-JUVWt-Xf_qVijpXl_tj1ocZhHT_aXFPuI0Xqh6kJA/exec';

  var GRADES = ['A1', 'B2', 'B3', 'C4', 'C5', 'C6', 'D7', 'E8', 'F9'];
  var GRADE_POINTS = { A1: 1, B2: 2, B3: 3, C4: 4, C5: 5, C6: 6, D7: 7, E8: 8, F9: 9 };

  var GHANAIAN_LANGUAGES = [
    'Akuapem Twi', 'Asante Twi', 'Dagaare', 'Dagbani', 'Dangme',
    'Ewe', 'Fante', 'Ga', 'Gonja', 'Kasem', 'Nzema'
  ];

  var ELECTIVE_GROUPS = [
    { label: 'Science & Computing', subjects: ['Biology', 'Chemistry', 'Elective ICT', 'Elective Mathematics', 'Physics'] },
    { label: 'General Arts & Languages', subjects: ['Arabic', 'Christian Religious Studies', 'Economics', 'French', 'Geography', 'Government', 'History', 'Islamic Religious Studies', 'Literature in English', 'Music', 'West African Traditional Religion'] },
    { label: 'Ghanaian Languages (WAEC / GES)', subjects: GHANAIAN_LANGUAGES },
    { label: 'Business', subjects: ['Business Management', 'Clerical Office Duties', 'Cost Accounting', 'Financial Accounting', 'Typewriting'] },
    { label: 'Home Economics', subjects: ['Clothing and Textiles', 'Food and Nutrition', 'Management in Living'] },
    { label: 'Visual Arts', subjects: ['Basketry', 'Ceramics', 'General Knowledge in Art', 'Graphic Design', 'Jewellery', 'Leatherwork', 'Picture Making', 'Sculpture', 'Textiles'] },
    { label: 'Agricultural Science', subjects: ['Animal Husbandry', 'Crop Husbandry and Horticulture', 'Fisheries', 'Forestry', 'General Agriculture'] },
    { label: 'Technical', subjects: ['Applied Electricity', 'Auto Mechanics', 'Building Construction', 'Electronics', 'Metalwork', 'Technical Drawing', 'Woodwork'] }
  ];

  var ELECTIVE_SUBJECTS_BY_PROGRAMME = {
    'General Science': ['Physics', 'Chemistry', 'Biology', 'Elective Mathematics', 'Elective ICT'],
    'Business': ['Financial Accounting', 'Business Management', 'Economics', 'Cost Accounting', 'Elective Mathematics'],
    'General Arts': ['Economics', 'Government', 'History', 'Geography', 'Literature in English', 'Arabic', 'French'].concat(GHANAIAN_LANGUAGES),
    'Home Economics': ['Management in Living', 'Food and Nutrition', 'Clothing and Textiles', 'Biology', 'Economics'],
    'Visual Arts': ['General Knowledge in Art', 'Graphic Design', 'Picture Making', 'Sculpture', 'Textiles'],
    'Agricultural Science': ['General Agriculture', 'Animal Husbandry', 'Crop Husbandry and Horticulture', 'Chemistry', 'Biology'],
    'Technical': ['Technical Drawing', 'Applied Electricity', 'Electronics', 'Auto Mechanics', 'Physics']
  };

  var ALL_ELECTIVES = ELECTIVE_GROUPS.reduce(function (acc, g) { return acc.concat(g.subjects); }, []).sort();

  // RESTORED ORIGINAL SAMPLE DATA (plus Ghanaian Languages sample)
  var SAMPLE_INSTITUTIONS = {
    'INST-SAMPLE-01': { name: 'Sample Science University (SAMPLE DATA)' },
    'INST-SAMPLE-02': { name: 'Sample Coast University (SAMPLE DATA)' },
    'INST-SAMPLE-03': { name: 'Sample Technical University (SAMPLE DATA)' },
    'INST-SAMPLE-04': { name: 'Sample College of Education (SAMPLE DATA)' }
  };

  var SAMPLE_REQUIREMENTS = [
    { programme_id: 'PROG-001', institution_id: 'INST-SAMPLE-01', programme_name: 'BSc Computer Science (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'Integrated Science': 'C6' }, elective_groups: 'Elective Mathematics AND (Physics OR Chemistry OR Elective ICT)', min_elective_grade: 'C6', aggregate_cutoff: 12, deadline: '2026-08-31', fees: 'SAMPLE: GH₵2,800/yr' },
    { programme_id: 'PROG-001-FP', institution_id: 'INST-SAMPLE-01', programme_name: 'BSc Computer Science (SAMPLE)', level: 'Degree', route: 'Fee-Paying', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'Integrated Science': 'C6' }, elective_groups: 'Elective Mathematics AND (Physics OR Chemistry OR Elective ICT)', min_elective_grade: 'C6', aggregate_cutoff: 16, deadline: '2026-09-15', fees: 'SAMPLE: GH₵8,500/yr' },
    { programme_id: 'PROG-002', institution_id: 'INST-SAMPLE-01', programme_name: 'BSc Nursing (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'Integrated Science': 'C6' }, elective_groups: 'Biology AND (Chemistry OR Physics)', min_elective_grade: 'C6', aggregate_cutoff: 11, deadline: '2026-08-31', fees: 'SAMPLE: GH₵3,400/yr' },
    { programme_id: 'PROG-003', institution_id: 'INST-SAMPLE-02', programme_name: 'BSc Accounting & Finance (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'ScienceOrSocial': 'C6' }, elective_groups: 'Financial Accounting AND (Business Management OR Economics OR Cost Accounting)', min_elective_grade: 'C6', aggregate_cutoff: 17, deadline: '2026-09-10', fees: 'SAMPLE: GH₵2,500/yr' },
    { programme_id: 'PROG-004', institution_id: 'INST-SAMPLE-02', programme_name: 'BA Economics & Policy (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'ScienceOrSocial': 'C6' }, elective_groups: 'Economics AND (Government OR Geography OR History)', min_elective_grade: 'C6', aggregate_cutoff: 21, deadline: '2026-09-10', fees: 'SAMPLE: GH₵2,200/yr' },
    { programme_id: 'PROG-005', institution_id: 'INST-SAMPLE-02', programme_name: 'BA Ghanaian Languages & Linguistics (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'ScienceOrSocial': 'C6' }, elective_groups: 'Ghanaian Language AND (Literature in English OR History OR Arabic OR French)', min_elective_grade: 'C6', aggregate_cutoff: 24, deadline: '2026-09-15', fees: 'SAMPLE: GH₵2,050/yr' },
    { programme_id: 'PROG-006', institution_id: 'INST-SAMPLE-03', programme_name: 'HND Electrical Engineering (SAMPLE)', level: 'HND', route: 'Regular', core_grades: { 'English Language': 'D7', 'Core Mathematics': 'D7', 'Integrated Science': 'D7' }, elective_groups: 'Physics AND (Elective Mathematics OR Chemistry)', min_elective_grade: 'D7', aggregate_cutoff: 30, deadline: '2026-10-15', fees: 'SAMPLE: GH₵2,100/yr' },
    { programme_id: 'PROG-007', institution_id: 'INST-SAMPLE-03', programme_name: 'Diploma in Information Technology (SAMPLE)', level: 'Diploma', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'ScienceOrSocial': 'D7' }, elective_groups: '', min_elective_grade: 'C6', aggregate_cutoff: 26, deadline: '2026-10-15', fees: 'SAMPLE: GH₵2,400/yr' },
    { programme_id: 'PROG-008', institution_id: 'INST-SAMPLE-04', programme_name: 'BEd Primary Education (SAMPLE)', level: 'Degree', route: 'Regular', core_grades: { 'English Language': 'C6', 'Core Mathematics': 'C6', 'ScienceOrSocial': 'C6' }, elective_groups: '', min_elective_grade: 'C6', aggregate_cutoff: 24, deadline: '2026-09-20', fees: 'SAMPLE: GH₵1,950/yr' }
  ];

  var state = {
    user: loadJson('azz_user', null),
    token: localStorage.getItem('azz_token') || '',
    lastStudent: loadJson('azz_last_student', null)
  };

  function $(id) { return document.getElementById(id); }
  function loadJson(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function saveJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function escapeHtml(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function isBackendLive() { return APPS_SCRIPT_URL && APPS_SCRIPT_URL.trim().indexOf('https://script.google.com') === 0; }

  // Safe API POST that handles redirects / bad JSON cleanly
  function apiPost(payload) {
    return fetch(APPS_SCRIPT_URL.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.text().then(function (txt) {
        try { return JSON.parse(txt); }
        catch (e) { throw new Error('Server did not return JSON. Check your Apps Script deployment (Who has access: Anyone).'); }
      });
    });
  }

  // Button circle loading helper
  function setBtnLoading(btn, isLoading, loadingText) {
    if (!btn) return;
    if (isLoading) {
      if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-spinner"></span>' + escapeHtml(loadingText || 'Please wait...');
    } else {
      btn.disabled = false;
      if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
    }
  }

  // Inline modal status banner
  function showAuthMsg(msg, isErr) {
    var box = $('authMsgBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'authMsgBox';
      var card = $('authModal') && $('authModal').querySelector('.auth-card');
      if (card) card.insertBefore(box, card.children[2] || null);
    }
    if (!msg) { box.hidden = true; return; }
    box.className = 'auth-msg ' + (isErr ? 'err' : 'ok');
    box.textContent = msg;
    box.hidden = false;
  }

  function showToast(msg, dur) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.hidden = true; }, dur || 3500);
  }

  function animateCounter(el, target) {
    if (!el) return;
    target = Number(target) || 0;
    var start = performance.now();
    function tick(now) {
      var p = Math.min(1, (now - start) / 480);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ===== SUBJECTS & GRADES =====
  function buildGradeOptions(label) {
    return '<option value="">' + (label || 'Grade') + '</option>' +
      GRADES.map(function (g) { return '<option value="' + g + '">' + g + '</option>'; }).join('');
  }

  function buildGroupedElectiveOptions(selected) {
    return ELECTIVE_GROUPS.map(function (grp) {
      return '<optgroup label="' + escapeHtml(grp.label) + '">' +
        grp.subjects.map(function (s) {
          return '<option value="' + escapeHtml(s) + '"' + (s === selected ? ' selected' : '') + '>' + escapeHtml(s) + '</option>';
        }).join('') +
      '</optgroup>';
    }).join('');
  }

  function populateCoreSelects() {
    document.querySelectorAll('.grade-select').forEach(function (sel) {
      sel.innerHTML = buildGradeOptions('Grade');
      sel.addEventListener('change', updateLiveAgg);
    });
  }

  function renderElectiveRows(prog) {
    var box = $('electiveList');
    if (!box) return;
    var defaults = (ELECTIVE_SUBJECTS_BY_PROGRAMME[prog] || ALL_ELECTIVES).slice(0, 4);
    var html = '';
    for (var i = 0; i < 4; i++) {
      html += '<div class="elective-row">' +
        '<div class="field"><label for="elecSubj' + i + '">Elective ' + (i + 1) + '</label>' +
        '<select id="elecSubj' + i + '" class="elective-subject" required><option value="">Choose subject</option>' +
        buildGroupedElectiveOptions(defaults[i] || '') + '</select></div>' +
        '<div class="field"><label for="elecGrade' + i + '">Grade</label>' +
        '<select id="elecGrade' + i + '" class="elective-grade" required>' + buildGradeOptions('Grade') + '</select></div>' +
      '</div>';
    }
    box.innerHTML = html;
    box.querySelectorAll('select').forEach(function (el) { el.addEventListener('change', updateLiveAgg); });
    updateLiveAgg();
  }

  function updateLiveAgg() {
    var el = $('liveAggregateValue');
    if (!el) return;
    var eng = GRADE_POINTS[$('coreEnglish').value];
    var math = GRADE_POINTS[$('coreMaths').value];
    var sci = GRADE_POINTS[$('coreScience').value];
    var soc = GRADE_POINTS[$('coreSocial').value];
    var elec = [];
    document.querySelectorAll('.elective-grade').forEach(function (s) {
      if (GRADE_POINTS[s.value]) elec.push(GRADE_POINTS[s.value]);
    });
    if (!eng || !math || (!sci && !soc) || elec.length < 3) { el.textContent = '--'; return; }
    elec.sort(function (a, b) { return a - b; });
    el.textContent = eng + math + Math.min(sci || 99, soc || 99) + elec[0] + elec[1] + elec[2];
  }

  // Restored programme-specific sample grade presets
  function fillSampleGrades() {
    var prog = $('shsProgramme').value;
    var coreMap = {
      'General Science': ['B2', 'A1', 'A1', 'B3'],
      'Business': ['C4', 'B3', 'C6', 'B2'],
      'General Arts': ['C5', 'C6', 'D7', 'C4']
    };
    var vals = coreMap[prog] || ['B3', 'B3', 'C4', 'C4'];
    $('coreEnglish').value = vals[0];
    $('coreMaths').value = vals[1];
    $('coreScience').value = vals[2];
    $('coreSocial').value = vals[3];
    var sampleElec = prog === 'General Science' ? ['A1', 'B2', 'B2', 'A1'] : ['B3', 'C4', 'C4', 'C5'];
    document.querySelectorAll('.elective-grade').forEach(function (s, i) { s.value = sampleElec[i] || 'C5'; });
    $('privacyConsent').checked = true;
    updateLiveAgg();
    showToast('Sample grades filled for ' + prog + ' — click Check My Eligibility!');
  }

  // ===== MATCHING =====
  function matchesSubjectName(studentSubj, reqSubj) {
    var a = String(studentSubj || '').trim().toLowerCase();
    var b = String(reqSubj || '').trim().toLowerCase();
    if (a === b) return true;
    if (b === 'ghanaian language' || b === 'ghanaian languages' || b === 'local language') {
      return GHANAIAN_LANGUAGES.some(function (l) { return l.toLowerCase() === a; });
    }
    return false;
  }

  function localMatch(student, filters) {
    var core = student.core, elec = student.electives;
    var best3rd = Math.min(GRADE_POINTS[core['Integrated Science']], GRADE_POINTS[core['Social Studies']]);
    var sorted = elec.map(function (e) { return GRADE_POINTS[e.grade]; }).sort(function (a, b) { return a - b; });
    var agg = GRADE_POINTS[core['English Language']] + GRADE_POINTS[core['Core Mathematics']] + best3rd + sorted[0] + sorted[1] + sorted[2];
    var qualified = [], almost = [], instSet = {}, safeCount = 0, possibleCount = 0, reachCount = 0;

    SAMPLE_REQUIREMENTS.forEach(function (req) {
      if (filters.level && req.level !== filters.level) return;
      if (filters.route && req.route !== filters.route) return;
      var missing = [];
      Object.keys(req.core_grades).forEach(function (k) {
        var need = GRADE_POINTS[req.core_grades[k]] || 6;
        if (k === 'ScienceOrSocial') { if (best3rd > need) missing.push('Science/Social ≤ ' + req.core_grades[k]); }
        else if (GRADE_POINTS[core[k]] > need) missing.push(k + ' ≤ ' + req.core_grades[k]);
      });
      if (req.elective_groups) {
        var minPts = GRADE_POINTS[req.min_elective_grade || 'C6'] || 6;
        req.elective_groups.split(/\s+AND\s+/i).forEach(function (part) {
          var choices = part.trim().replace(/^\(|\)$/g, '').split(/\s+OR\s+/i).map(function (c) { return c.trim(); });
          var ok = choices.some(function (cn) {
            return elec.some(function (el) { return matchesSubjectName(el.subject, cn) && GRADE_POINTS[el.grade] <= minPts; });
          });
          if (!ok) missing.push(choices.join(' or '));
        });
      }
      var diff = agg - req.aggregate_cutoff;
      var item = {
        programmeName: req.programme_name,
        institutionName: (SAMPLE_INSTITUTIONS[req.institution_id] || {}).name || req.institution_id,
        level: req.level, route: req.route, studentAggregate: agg,
        cutoff: req.aggregate_cutoff, deadline: req.deadline, fees: req.fees, missing: missing
      };
      if (missing.length === 0 && diff <= 3) {
        if (diff <= -2) { item.label = 'Safe'; safeCount++; }
        else if (diff <= 1) { item.label = 'Possible'; possibleCount++; }
        else { item.label = 'Reach'; reachCount++; }
        qualified.push(item);
        instSet[req.institution_id] = true;
      } else if (missing.length <= 1 && diff <= 5) {
        almost.push(item);
      }
    });

    return {
      defaultAggregate: agg,
      summary: { qualifiedCount: qualified.length, institutionCount: Object.keys(instSet).length, safeCount: safeCount, possibleCount: possibleCount, reachCount: reachCount, almostQualifiedCount: almost.length },
      qualified: qualified, almostQualified: almost
    };
  }

  function renderResults(res) {
    var s = res.summary || {};
    $('previewHeadline').textContent = 'You qualify for ' + (s.qualifiedCount || 0) + ' programme(s) across ' + (s.institutionCount || 0) + ' institution(s)';
    $('previewSubtext').textContent = (s.almostQualifiedCount || 0) > 0 ? 'Plus ' + s.almostQualifiedCount + ' almost-qualified option(s).' : 'Click below to view the full breakdown.';
    $('aggValue').textContent = res.defaultAggregate || '--';
    animateCounter($('safeCount'), s.safeCount);
    animateCounter($('possibleCount'), s.possibleCount);
    animateCounter($('reachCount'), s.reachCount);
    animateCounter($('almostCount'), s.almostQualifiedCount);

    $('qualifiedResultsList').innerHTML = (res.qualified || []).length === 0
      ? '<p class="muted">No qualified programmes match your filters.</p>'
      : res.qualified.map(function (i) {
          var chip = i.label === 'Safe' ? 'chip-safe' : (i.label === 'Possible' ? 'chip-possible' : 'chip-reach');
          return '<article class="result-card"><div class="result-card-top"><h4>' + escapeHtml(i.programmeName) + '</h4><span class="status-chip ' + chip + '">' + escapeHtml(i.label) + '</span></div>' +
            '<p class="result-meta">' + escapeHtml(i.institutionName) + ' · ' + escapeHtml(i.level) + ' · ' + escapeHtml(i.route) + '</p>' +
            '<p class="result-meta">Your agg: <strong>' + i.studentAggregate + '</strong> | Sample cut-off: <strong>' + escapeHtml(i.cutoff) + '</strong></p>' +
            '<p class="result-meta">Deadline: ' + escapeHtml(i.deadline || 'TBA') + ' · ' + escapeHtml(i.fees || '') + '</p></article>';
        }).join('');

    if ((res.almostQualified || []).length > 0) {
      $('almostSection').hidden = false;
      $('almostResultsList').innerHTML = res.almostQualified.map(function (i) {
        return '<article class="result-card"><div class="result-card-top"><h4>' + escapeHtml(i.programmeName) + '</h4><span class="status-chip chip-almost">Almost Qualified</span></div>' +
          '<p class="result-meta">' + escapeHtml(i.institutionName) + ' · ' + escapeHtml(i.level) + ' · ' + escapeHtml(i.route) + '</p>' +
          '<p class="result-missing"><strong>Missing:</strong> ' + escapeHtml((i.missing || []).join(' | ')) + '</p></article>';
      }).join('');
    } else {
      $('almostSection').hidden = true;
    }
    $('resultsSection').hidden = false;
    $('resultsSection').scrollIntoView({ behavior: 'smooth' });
  }

  function handleEligibilitySubmit(e) {
    e.preventDefault();
    var err = $('formError'); err.hidden = true;
    if (!$('privacyConsent').checked) { err.textContent = 'Please accept the privacy notice.'; err.hidden = false; return; }

    var core = {
      'English Language': $('coreEnglish').value,
      'Core Mathematics': $('coreMaths').value,
      'Integrated Science': $('coreScience').value,
      'Social Studies': $('coreSocial').value
    };
    var electives = [], seen = {};
    var subjs = document.querySelectorAll('.elective-subject');
    var grds = document.querySelectorAll('.elective-grade');
    for (var i = 0; i < subjs.length; i++) {
      if (!subjs[i].value || !grds[i].value) { err.textContent = 'Complete all 4 electives.'; err.hidden = false; return; }
      if (seen[subjs[i].value]) { err.textContent = 'Duplicate elective: ' + subjs[i].value; err.hidden = false; return; }
      seen[subjs[i].value] = true;
      electives.push({ subject: subjs[i].value, grade: grds[i].value });
    }

    var student = { shsProgramme: $('shsProgramme').value, core: core, electives: electives };
    var filters = { level: $('levelFilter').value || undefined, route: $('routeFilter').value || undefined };
    state.lastStudent = student; saveJson('azz_last_student', student);

    var submitBtn = e.target.querySelector('button[type="submit"]');
    if (!isBackendLive()) { renderResults(localMatch(student, filters)); return; }

    setBtnLoading(submitBtn, true, 'Checking...');
    apiPost({ action: 'checkEligibility', token: state.token, student: student, filters: filters })
      .then(function (r) { renderResults(r && r.ok && r.summary.qualifiedCount + r.summary.almostQualifiedCount > 0 ? r : localMatch(student, filters)); })
      .catch(function () { renderResults(localMatch(student, filters)); })
      .finally(function () { setBtnLoading(submitBtn, false); });
  }

  // ===== AUTH & MY ACCOUNT =====
  function updateAuthHeader() {
    var btn = $('openAuthBtn'), badge = $('accountBadge');
    if (state.user && state.user.email) {
      btn.textContent = state.user.fullName ? state.user.fullName.split(' ')[0] : 'Account';
      badge.textContent = 'Signed in as ' + state.user.email;
      badge.hidden = false;
    } else {
      btn.textContent = 'Sign In';
      badge.hidden = true;
    }
  }

  function showAuthView(view) {
    showAuthMsg('', false);
    $('authLoginForm').hidden = view !== 'login';
    $('authSignupForm').hidden = view !== 'signup';
    $('authForgotForm').hidden = view !== 'forgot';
    $('authTabs').hidden = view === 'forgot';
    $('tabLogin').classList.toggle('active', view === 'login');
    $('tabSignup').classList.toggle('active', view === 'signup');
    if (view === 'login') { $('loginStep1Fields').hidden = false; $('loginStep2Fields').hidden = true; }
    $('authModal').scrollTop = 0;
  }

  function renderAccountModal(data) {
    $('acctName').textContent = data.user.fullName || 'My Account';
    $('acctMeta').textContent = data.user.email + (data.user.phone ? ' · ' + data.user.phone : '');
    $('acctSubscriptions').innerHTML = (!data.subscriptions || !data.subscriptions.length)
      ? '<div class="acct-item">No active subscriptions yet.</div>'
      : data.subscriptions.map(function (s) {
          return '<div class="acct-item"><strong>' + escapeHtml(s.plan_code) + '</strong> · ' + escapeHtml(s.status) + ' · Checks: ' + s.checks_used + '/' + s.checks_limit + '</div>';
        }).join('');
    $('acctSearches').innerHTML = (!data.searches || !data.searches.length)
      ? '<div class="acct-item">No saved searches yet.</div>'
      : data.searches.map(function (sr) {
          return '<div class="acct-item"><strong>' + escapeHtml(sr.shs_programme || 'Check') + '</strong> · Agg: <strong>' + escapeHtml(sr.aggregate) + '</strong><br><small>' + sr.qualified_count + ' qualified · ' + escapeHtml(String(sr.created_at).slice(0, 10)) + '</small></div>';
        }).join('');
  }

  function openAccountOrAuth() {
    if (state.user && state.token && isBackendLive()) {
      $('accountModal').hidden = false;
      apiPost({ action: 'getAccount', token: state.token })
        .then(function (r) {
          if (r && r.ok) { state.user = r.user; saveJson('azz_user', r.user); renderAccountModal(r); }
          else { state.token = ''; localStorage.removeItem('azz_token'); $('accountModal').hidden = true; showAuthView('login'); $('authModal').hidden = false; }
        })
        .catch(function () { renderAccountModal({ user: state.user, searches: [], subscriptions: [] }); });
    } else if (state.user) {
      renderAccountModal({ user: state.user, searches: [], subscriptions: [] });
      $('accountModal').hidden = false;
    } else {
      showAuthView('login'); $('authModal').hidden = false;
    }
  }

  function bindModal(openId, modalId, closeId) {
    if ($(openId)) $(openId).addEventListener('click', function () { $(modalId).hidden = false; });
    if ($(closeId)) $(closeId).addEventListener('click', function () { $(modalId).hidden = true; });
    if ($(modalId)) $(modalId).addEventListener('click', function (ev) { if (ev.target === $(modalId)) $(modalId).hidden = true; });
  }

  // ===== INIT =====
  populateCoreSelects();
  renderElectiveRows($('shsProgramme').value);
  $('shsProgramme').addEventListener('change', function (e) { renderElectiveRows(e.target.value); });
  $('loadDemoGradesBtn').addEventListener('click', fillSampleGrades);
  $('eligibilityForm').addEventListener('submit', handleEligibilitySubmit);

  $('togglePhase2Breakdown').addEventListener('click', function () {
    var show = $('breakdownContainer').hidden;
    $('breakdownContainer').hidden = !show;
    this.textContent = show ? 'Hide Breakdown' : 'Show Full Breakdown';
  });

  document.querySelectorAll('.plan-select-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!state.user) { showAuthView('login'); $('authModal').hidden = false; showToast('Please sign in first to choose a plan.'); return; }
      showToast('Paystack checkout for ' + this.dataset.plan + ' ready!');
    });
  });

  $('openAuthBtn').addEventListener('click', openAccountOrAuth);
  bindModal(null, 'authModal', 'closeAuthModal');
  bindModal(null, 'accountModal', 'closeAccountModal');
  bindModal('logoTrigger', 'logoModal', 'closeLogoModal');
  bindModal('openReportBtn', 'reportModal', 'closeReportModal');

  $('tabLogin').addEventListener('click', function () { showAuthView('login'); });
  $('tabSignup').addEventListener('click', function () { showAuthView('signup'); });
  $('switchToSignup').addEventListener('click', function (e) { e.preventDefault(); showAuthView('signup'); });
  $('switchToLogin').addEventListener('click', function (e) { e.preventDefault(); showAuthView('login'); });
  $('switchToForgot').addEventListener('click', function (e) { e.preventDefault(); showAuthView('forgot'); });
  $('forgotBackToLogin').addEventListener('click', function (e) { e.preventDefault(); showAuthView('login'); });

  // SIGN UP: Send OTP
  $('sendSignupOtpBtn').addEventListener('click', function () {
    var btn = this;
    var email = $('signupEmail').value.trim().toLowerCase();
    if (!email || email.indexOf('@') === -1) return showAuthMsg('Please enter a valid email address.', true);
    if (!isBackendLive()) return showAuthMsg('Paste your Apps Script /exec URL into APPS_SCRIPT_URL in app.js first.', true);

    showAuthMsg('', false);
    setBtnLoading(btn, true, 'Sending code...');
    apiPost({ action: 'sendSignupOtp', email: email })
      .then(function (r) {
        if (r && r.ok) {
          $('signupOtpWrap').hidden = false;
          showAuthMsg('6-digit code sent to ' + email + '. Check Inbox or Spam.', false);
        } else {
          showAuthMsg((r && r.error) || 'Failed to send code.', true);
        }
      })
      .catch(function (err) { showAuthMsg(err.message || 'Network error. Try again.', true); })
      .finally(function () { setBtnLoading(btn, false); });
  });

  // SIGN UP: Verify & Create Account
  $('authSignupForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = e.target.querySelector('button[type="submit"]');
    if (!isBackendLive()) return showAuthMsg('Paste your Apps Script /exec URL into APPS_SCRIPT_URL first.', true);

    showAuthMsg('', false);
    setBtnLoading(btn, true, 'Creating account...');
    apiPost({
      action: 'registerAccount',
      fullName: $('signupName').value.trim(),
      phone: $('signupPhone').value.trim(),
      email: $('signupEmail').value.trim().toLowerCase(),
      dob: $('signupDob').value,
      password: $('signupPassword').value,
      referralCode: $('signupReferral').value.trim(),
      otp: $('signupOtp').value.trim()
    })
      .then(function (r) {
        if (r && r.ok) {
          state.user = r.user; state.token = r.token;
          saveJson('azz_user', r.user); localStorage.setItem('azz_token', r.token);
          updateAuthHeader(); $('authModal').hidden = true;
          renderAccountModal(r); $('accountModal').hidden = false;
          showToast('Account created & verified!');
        } else {
          showAuthMsg((r && r.error) || 'Could not create account.', true);
        }
      })
      .catch(function (err) { showAuthMsg(err.message || 'Network error during signup.', true); })
      .finally(function () { setBtnLoading(btn, false); });
  });

  // SIGN IN Step 1: Email + Password -> Send OTP
  $('loginStep1Btn').addEventListener('click', function () {
    var btn = this;
    var email = $('loginEmail').value.trim().toLowerCase();
    var password = $('loginPassword').value;
    if (!email || !password) return showAuthMsg('Enter your email and password.', true);
    if (!isBackendLive()) return showAuthMsg('Paste your Apps Script /exec URL into APPS_SCRIPT_URL first.', true);

    showAuthMsg('', false);
    setBtnLoading(btn, true, 'Checking & sending code...');
    apiPost({ action: 'loginStep1', email: email, password: password })
      .then(function (r) {
        if (r && r.ok) {
          $('loginOtpEmailDisplay').textContent = email;
          $('loginStep1Fields').hidden = true;
          $('loginStep2Fields').hidden = false;
          showAuthMsg('Code sent! Enter the 6-digit code from your email.', false);
        } else {
          showAuthMsg((r && r.error) || 'Invalid email or password.', true);
        }
      })
      .catch(function (err) { showAuthMsg(err.message || 'Network error during sign in.', true); })
      .finally(function () { setBtnLoading(btn, false); });
  });

  $('loginBackBtn').addEventListener('click', function () {
    showAuthMsg('', false);
    $('loginStep1Fields').hidden = false;
    $('loginStep2Fields').hidden = true;
  });

  // SIGN IN Step 2: Verify 6-digit OTP
  $('authLoginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = e.target.querySelector('button[type="submit"]');
    showAuthMsg('', false);
    setBtnLoading(btn, true, 'Verifying...');
    apiPost({ action: 'loginStep2', email: $('loginEmail').value.trim().toLowerCase(), otp: $('loginOtp').value.trim() })
      .then(function (r) {
        if (r && r.ok) {
          state.user = r.user; state.token = r.token;
          saveJson('azz_user', r.user); localStorage.setItem('azz_token', r.token);
          updateAuthHeader(); $('authModal').hidden = true;
          renderAccountModal(r); $('accountModal').hidden = false;
          showToast('Welcome back!');
        } else {
          showAuthMsg((r && r.error) || 'Invalid or expired code.', true);
        }
      })
      .catch(function (err) { showAuthMsg(err.message || 'Network error verifying code.', true); })
      .finally(function () { setBtnLoading(btn, false); });
  });

  // FORGOT PASSWORD
  $('sendResetOtpBtn').addEventListener('click', function () {
    var btn = this;
    var email = $('forgotEmail').value.trim().toLowerCase();
    if (!email) return showAuthMsg('Enter your registered email.', true);
    if (!isBackendLive()) return showAuthMsg('Paste your Apps Script /exec URL into APPS_SCRIPT_URL first.', true);

    showAuthMsg('', false);
    setBtnLoading(btn, true, 'Sending reset code...');
    apiPost({ action: 'sendResetOtp', email: email })
      .then(function (r) {
        if (r && r.ok) { $('forgotStep2Wrap').hidden = false; showAuthMsg('Reset code sent to ' + email, false); }
        else showAuthMsg((r && r.error) || 'Could not send reset code.', true);
      })
      .catch(function (err) { showAuthMsg(err.message || 'Network error.', true); })
      .finally(function () { setBtnLoading(btn, false); });
  });

  $('authForgotForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = e.target.querySelector('button[type="submit"]');
    showAuthMsg('', false);
    setBtnLoading(btn, true, 'Updating password...');
    apiPost({ action: 'resetPassword', email: $('forgotEmail').value.trim().toLowerCase(), otp: $('forgotOtp').value.trim(), newPassword: $('forgotNewPassword').value })
      .then(function (r) {
        if (r && r.ok) { showToast('Password updated! Sign in now.'); showAuthView('login'); }
        else showAuthMsg((r && r.error) || 'Could not reset password.', true);
      })
      .catch(function (err) { showAuthMsg(err.message || 'Network error.', true); })
      .finally(function () { setBtnLoading(btn, false); });
  });

  $('logoutBtn').addEventListener('click', function () {
    state.user = null; state.token = '';
    localStorage.removeItem('azz_user'); localStorage.removeItem('azz_token');
    updateAuthHeader(); $('accountModal').hidden = true;
    showToast('Signed out.');
  });

  $('reportForm').addEventListener('submit', function (e) {
    e.preventDefault();
    $('reportStatus').textContent = 'Thank you! Your report has been recorded.';
    $('reportStatus').hidden = false;
    this.reset();
  });

  updateAuthHeader();
})();
