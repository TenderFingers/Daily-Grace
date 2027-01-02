(function () {
  'use strict';

  var KEY = 'dailygrace.v1'; // kept so existing testers keep their progress
  var PRICES = [29.99, 49.99, 69.99];
  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  var memState = null;

  // ---------- paths ----------
  var START = window.DAYS || [];
  var LENT = (window.LENT && window.LENT.days) || [];
  var PATHS = {
    start: { id: 'start', name: 'Start here', blurb: '14 days, any time. Free.', days: START, scripture: window.SCRIPTURE || {}, doneKey: 'done', noteKey: 'notes', dated: false },
    lent: { id: 'lent', name: 'Lent 2027', blurb: 'Ash Wednesday, Feb 10 to Holy Saturday, Mar 27.', days: LENT, scripture: (window.LENT && window.LENT.scripture) || {}, doneKey: 'doneLent', noteKey: 'notesLent', dated: true }
  };
  var ADV = (window.ADVENT && window.ADVENT.days) || [];
  // Advent runs Dec 1 to Dec 24 of the current season: this year until Dec 24, then next year
  var _t = today(), _y = +_t.slice(0, 4);
  var ADV_YEAR = _t > _y + '-12-24' ? _y + 1 : _y;
  ADV.forEach(function (d) { d.date = ADV_YEAR + '-12-' + (d.day < 10 ? '0' : '') + d.day; });
  PATHS.advent = { id: 'advent', name: 'Advent ' + ADV_YEAR, blurb: '24 days, Dec 1 to Christmas Eve.', days: ADV, scripture: (window.ADVENT && window.ADVENT.scripture) || {}, doneKey: 'doneAdvent', noteKey: 'notesAdvent', dated: true };
  // Christmastide runs Dec 25 to Epiphany (Jan 6). In early January it still belongs to the season that began last December.
  var XM = (window.CHRISTMAS && window.CHRISTMAS.days) || [];
  var XM_YEAR = _t <= _y + '-01-06' ? _y - 1 : _y;
  XM.forEach(function (d) {
    var dd = d.day <= 7 ? 24 + d.day : d.day - 7;
    d.date = d.day <= 7 ? XM_YEAR + '-12-' + dd : (XM_YEAR + 1) + '-01-0' + dd;
  });
  PATHS.christmas = { id: 'christmas', name: 'Christmastide', blurb: '13 days, Dec 25 to Epiphany, Jan 6.', days: XM, scripture: (window.CHRISTMAS && window.CHRISTMAS.scripture) || {}, doneKey: 'doneXmas', noteKey: 'notesXmas', dated: true };
  var EAS = (window.EASTER && window.EASTER.days) || [];
  PATHS.easter = { id: 'easter', name: 'Easter 2027', blurb: '14 days, Easter Sunday Mar 28 to Apr 10. Free.', days: EAS, scripture: (window.EASTER && window.EASTER.scripture) || {}, doneKey: 'doneEaster', noteKey: 'notesEaster', dated: true };
  var TIDE = (window.EASTERTIDE && window.EASTERTIDE.days) || [];
  PATHS.eastertide = { id: 'eastertide', name: 'Eastertide', blurb: 'Bonus: 36 more days, Apr 11 to Pentecost, May 16. Part of the paid plan (open in this test).', days: TIDE, scripture: (window.EASTERTIDE && window.EASTERTIDE.scripture) || {}, doneKey: 'doneTide', noteKey: 'notesTide', dated: true };
  PATHS.still = { id: 'still', name: 'Stillness', blurb: '14 days, any time. Quiet prayer with a moment of silence each day.', days: (window.STILL && window.STILL.days) || [], scripture: (window.STILL && window.STILL.scripture) || {}, doneKey: 'doneStill', noteKey: 'notesStill', dated: false };
  PATHS.abide = { id: 'abide', name: 'Abiding', blurb: '10 days, any time. Living in Christ and in each other.', days: (window.ABIDE && window.ABIDE.days) || [], scripture: (window.ABIDE && window.ABIDE.scripture) || {}, doneKey: 'doneAbide', noteKey: 'notesAbide', dated: false };
  PATHS.whole = { id: 'whole', name: 'Wholeness', blurb: '10 days, any time. Healing, grace, and being made whole.', days: (window.WHOLE && window.WHOLE.days) || [], scripture: (window.WHOLE && window.WHOLE.scripture) || {}, doneKey: 'doneWhole', noteKey: 'notesWhole', dated: false };
  PATHS.sermon = { id: 'sermon', name: 'Sermon on the Mount', blurb: '18 days, any time. Walk through Jesus\u2019 teaching in Matthew 5\u20137.', days: (window.SERMON && window.SERMON.days) || [], scripture: (window.SERMON && window.SERMON.scripture) || {}, doneKey: 'doneSermon', noteKey: 'notesSermon', dated: false };
  PATHS.fruit = { id: 'fruit', name: 'Fruit of the Spirit', blurb: '10 days, any time. Love, joy, peace and the rest, one fruit a day.', days: (window.FRUIT && window.FRUIT.days) || [], scripture: (window.FRUIT && window.FRUIT.scripture) || {}, doneKey: 'doneFruit', noteKey: 'notesFruit', dated: false };
  PATHS.lords = { id: 'lords', name: 'The Lord\u2019s Prayer', blurb: '9 days, any time. The prayer Jesus taught, one phrase a day.', days: (window.LORDS && window.LORDS.days) || [], scripture: (window.LORDS && window.LORDS.scripture) || {}, doneKey: 'doneLords', noteKey: 'notesLords', dated: false };
  PATHS.grace = { id: 'grace', name: 'Means of Grace', blurb: '10 days, any time. The ordinary ways God meets us, in the Wesleyan tradition.', days: (window.GRACE && window.GRACE.days) || [], scripture: (window.GRACE && window.GRACE.scripture) || {}, doneKey: 'doneGrace', noteKey: 'notesGrace', dated: false };
  PATHS.psalms = { id: 'psalms', name: 'Psalms', blurb: '14 days, any time. The prayer book of the Bible, one psalm a day.', days: (window.PSALMS && window.PSALMS.days) || [], scripture: (window.PSALMS && window.PSALMS.scripture) || {}, doneKey: 'donePsalms', noteKey: 'notesPsalms', dated: false };
  PATHS.night = { id: 'night', name: 'Night Prayer', blurb: '14 nights, any time. A short prayer to end the day: look back, let go, and rest. About 3 minutes.', days: (window.NIGHT && window.NIGHT.days) || [], scripture: (window.NIGHT && window.NIGHT.scripture) || {}, doneKey: 'doneNight', noteKey: 'notesNight', dated: false };
  PATHS.country = { id: 'country', name: 'Praying for Our Country', blurb: '8 days, Jun 27 to Jul 4, 2027. Open to everyone, whatever your politics or where you were born. Free.', days: (window.COUNTRY && window.COUNTRY.days) || [], scripture: (window.COUNTRY && window.COUNTRY.scripture) || {}, doneKey: 'doneCountry', noteKey: 'notesCountry', dated: true };
  var ORDER = ['start', 'advent', 'christmas', 'lent', 'easter', 'eastertide', 'still', 'abide', 'whole', 'sermon', 'fruit', 'lords', 'grace', 'psalms', 'night', 'country'];
  var PATHRE = ORDER.join('|');

  // ---------- state ----------
  function fresh() {
    return { done: {}, notes: {}, doneLent: {}, notesLent: {}, doneAdvent: {}, notesAdvent: {}, doneEaster: {}, notesEaster: {}, doneTide: {}, notesTide: {}, doneXmas: {}, notesXmas: {}, doneStill: {}, notesStill: {}, doneAbide: {}, notesAbide: {}, doneWhole: {}, notesWhole: {}, doneSermon: {}, notesSermon: {}, doneFruit: {}, notesFruit: {}, doneLords: {}, notesLords: {}, doneGrace: {}, notesGrace: {}, donePsalms: {}, notesPsalms: {}, doneNight: {}, notesNight: {}, reminder2: '', pushOn2: false, nightOn: false, nightStart: '18:00', group: null, doneCountry: {}, notesCountry: {}, price: null, unlock: null, pushOn: false, mood: null, firstSeen: null, lastOpenPing: null, welcomed: false, goal: null, haptics: true, sounds: true, anchor: '', pressed: [], gold: 0, moodLog: [], pet: null, xp: null, lvlSeen: 1, chestDate: '', thanks: '', decor: [], placed: {}, people: [], peopleShift: 0, watered: '', waterCount: 0, prayedFor: {}, milestones: [], recapSeen: '', trialTap: false, churchInterest: false, churchNote: '', reminder: '', path: 'start', testMode: false };
  }
  function load() {
    var s = null, isNew = false;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) s = JSON.parse(raw);
    } catch (e) { s = null; }
    if (!s) { s = memState; }
    if (!s) {
      s = fresh(); isNew = true;
      // new visitors open on Advent while it is in season, otherwise on Start here
      var t = today();
      if (t >= ADV_YEAR + '-12-01' && t <= ADV_YEAR + '-12-24') s.path = 'advent';
      else if (t >= XM_YEAR + '-12-25' && t <= (XM_YEAR + 1) + '-01-06') s.path = 'christmas';
    }
    var base = fresh();
    Object.keys(base).forEach(function (k) { if (s[k] === undefined) s[k] = base[k]; });
    if (!s.firstSeen) s.firstSeen = today();
    if (!s.price) s.price = PRICES[Math.floor(Math.random() * PRICES.length)];
    if (!PATHS[s.path] || (PATHS[s.path].id === 'eastertide' && !s.testMode)) s.path = 'start';
    return s;
  }
  var state = load();
  function save() {
    memState = state;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* in-memory fallback */ }
  }
  save();

  // ---------- payments (off unless config.js turns them on) ----------
  var CFG = window.ML_CONFIG || {};
  function payOn() { return !!(CFG.PAYMENTS_LIVE && CFG.API_BASE); }
  function isPaidPath(p) { return (CFG.FREE_PATHS || ['start', 'easter', 'still', 'abide', 'whole', 'sermon', 'fruit', 'lords', 'grace', 'psalms', 'night', 'country']).indexOf(p.id) < 0; }
  function unlocked() { return !!(state.unlock && state.unlock.token && state.unlock.exp > Date.now()); }
  function hasAccess(p) { return !payOn() || !isPaidPath(p) || unlocked(); }
  function api(path, body) {
    return fetch(CFG.API_BASE.replace(/\/$/, '') + path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) { var e = new Error(d.error || 'error'); e.status = r.status; throw e; } return d; }); });
  }
  // Renew a paid unlock shortly before (or after) it runs out, so monthly and yearly plans keep working.
  function refreshUnlock() {
    var u = state.unlock;
    if (!payOn() || !u || !u.token || u.free || u.exp - Date.now() > 3 * 86400000) return;
    api('/refresh', { token: u.token }).then(function (d) {
      state.unlock = { token: d.token, exp: d.exp, sid: u.sid }; save(); route();
    }).catch(function (e) {
      if (e.status === 401 || e.status === 402) { if (u.exp < Date.now()) { state.unlock = null; save(); route(); } }
    });
  }
  function planLabel(k) {
    var v = k === 'yearly' ? CFG.PRICE_YEARLY : CFG.PRICE_MONTHLY;
    return (k === 'yearly' ? 'Yearly' : 'Monthly') + (v ? ' · ' + money(v) + (k === 'yearly' ? ' / year' : ' / month') : '');
  }
  function planButtons() {
    return '<div class="row"><button class="btn" type="button" data-plan="yearly">' + planLabel('yearly') + '</button>' +
      '<button class="btn ghost" type="button" data-plan="monthly">' + planLabel('monthly') + '</button></div>' +
      '<p class="muted small" id="paymsg">Secure checkout by Stripe. Cancel any time.</p>';
  }
  function codeBox() {
    return '<section class="card"><h2>Have an access code?</h2><label for="code">Access code</label>' +
      '<input type="text" id="code" autocomplete="off" autocapitalize="none" spellcheck="false">' +
      '<div class="row"><button class="btn ghost" id="redeem" type="button">Use code</button></div><p class="muted small" id="codemsg"></p></section>';
  }
  function paywall(p) {
    return '<section class="card"><p class="read">' + esc(p.name) + ' is part of the Seedtime plan. Every path except Lent, Advent, Christmastide and Eastertide is free.</p>' + planButtons() +
      '<div class="row"><a class="btn ghost" href="#paths">See paths</a></div></section>' + codeBox();
  }
  function isoOf(ms) { return new Date(ms).toISOString().slice(0, 10); }

  // ---------- helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dateKey(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function today() { return window.__TODAY__ || dateKey(new Date()); }
  function shift(key, n) {
    var p = key.split('-');
    return dateKey(new Date(+p[0], +p[1] - 1, +p[2] + n));
  }
  function niceDate(key) {
    var p = key.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }
  function hidden(p) { return p.id === 'eastertide' && !state.testMode; }
  function doneMap(p) { return state[p.doneKey]; }
  function isDone(p, n) { return !!doneMap(p)[n]; }
  function doneCount(p) { return Object.keys(doneMap(p)).length; }
  function getDay(p, n) { return p.days[n - 1] || null; }
  function isOpen(p, n) {
    var d = getDay(p, n);
    if (!d) return false;
    if (!p.dated || state.testMode) return true;
    return d.date <= today();
  }
  function streakDates() {
    var o = {};
    ORDER.forEach(function (id) {
      var m = doneMap(PATHS[id]);
      Object.keys(m).forEach(function (k) { o[m[k]] = true; });
    });
    return o;
  }
  function dayNum(key) {
    var p = key.split('-');
    return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }
  // Gentle streak: one missed day is forgiven (a grace day), but not twice within a week.
  function streakInfo() {
    var keys = Object.keys(streakDates()).map(dayNum).sort(function (a, b) { return b - a; });
    var t = dayNum(today());
    if (!keys.length) return { n: 0, atRisk: false };
    var last = keys[0];
    var gap = t - last;
    if (gap > 2) return { n: 0, atRisk: false };
    var n = 1, lastGrace = null;
    for (var i = 1; i < keys.length; i++) {
      var g = keys[i - 1] - keys[i];
      if (g === 1) { n++; continue; }
      if (g === 2 && (lastGrace === null || lastGrace - keys[i - 1] >= 7)) { lastGrace = keys[i - 1]; n++; continue; }
      break;
    }
    // today still open and yesterday was missed: today uses the grace day
    return { n: n, atRisk: gap === 2 };
  }
  function streak() { return streakInfo().n; }
  function graceInfo() {
    var keys = Object.keys(streakDates()).map(dayNum).sort(function (a, b) { return b - a; });
    var t = dayNum(today());
    if (!keys.length || t - keys[0] > 2) return null;
    var first = null, lastGrace = null;
    for (var i = 1; i < keys.length; i++) {
      var g = keys[i - 1] - keys[i];
      if (g === 1) continue;
      if (g === 2 && (lastGrace === null || lastGrace - keys[i - 1] >= 7)) { lastGrace = keys[i - 1]; if (first === null) first = keys[i - 1]; continue; }
      break;
    }
    if (first === null || t - first >= 7) return { ready: true, days: 0 };
    return { ready: false, days: 7 - (t - first) };
  }
  function lastPrayedGap() {
    var keys = Object.keys(streakDates()).map(dayNum);
    return keys.length ? dayNum(today()) - Math.max.apply(null, keys) : -1;
  }
  // nearest next find, as a gentle progress bar
  function goalBar() {
    var t = totalPrayers(), best = null, fin = finishedPaths();
    Object.keys(COLLECT).forEach(function (id) {
      var p = PATHS[id]; if (!p || hidden(p) || fin.indexOf(id) >= 0) return;
      var left = p.days.length - doneCount(p), frac = doneCount(p) / p.days.length;
      if (doneCount(p) > 0 && (!best || frac > best.frac)) best = { frac: frac, left: left, label: COLLECT[id][0], lbl2: 'finish ' + p.name };
    });
    var ms = null; MILESTONES.forEach(function (m) { if (!ms && m[0] > t) ms = m; });
    var opt = ms ? { frac: t / ms[0], left: ms[0] - t, label: ms[1], lbl2: 'prayers' } : null;
    var pick = best && (!opt || best.left <= opt.left) ? best : opt;
    if (!pick) return '';
    var pct = Math.round(Math.min(1, pick.frac) * 100);
    return '<div class="goal"><div class="small"><strong>' + pick.left + (pick.left === 1 ? ' more' : ' more') + '</strong> to ' + (pick.lbl2 === 'prayers' ? 'reach “' : 'find the ') + esc(pick.label) + (pick.lbl2 === 'prayers' ? '”' : '') + '</div><div class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%"></span></div></div>';
  }
  // ---------- the quiet "Amen" moment after a prayer ----------
  function showAmen(jp) {
    var old = document.getElementById('amenfx'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var L = [['Amen.', 'big'], [jp.finished ? 'You finished ' + jp.path + '.' : jp.night ? 'Sleep well.' : 'Thank you for praying.', ''],
      [(jp.finished ? 'A new flower joins your garden.' : 'Your garden grew a little.') + (jp.stageUp ? ' It is now ' + jp.stage.toLowerCase() + '.' : ''), '']];
    if (lvlUp) L.push(['Level ' + lvlUp.n + ': ' + lvlUp.title + '.', '']);
    if (jp.milestone) L.push([jp.milestone.title + '. ' + jp.milestone.msg, '']);
    if (jp.pressedRef) L.push(['Pressed in your book: ' + jp.pressedRef, 'small']);
    if (jp.tomorrow) { L.push(['Up next: ' + jp.tomorrow, 'small']); if (state.anchor) L.push(['Tomorrow, after ' + state.anchor + ', a quiet minute.', 'small']); }
    L.push(['God is good.', 'small']);
    showQuiet(L);
  }
  // the quiet tap-through screen shared by the Amen moment and the mood check-in
  function showQuiet(L) {
    var old2 = document.getElementById('amenfx'); if (old2 && old2.parentNode) old2.parentNode.removeChild(old2);
    var calm = reducedMotion(), D = 2200, shown = 0, timer = null, ready = false;
    var box = document.createElement('div'); box.id = 'amenfx'; box.className = 'amenfx tap' + (calm ? ' calm' : ''); box.setAttribute('role', 'status'); box.tabIndex = 0;
    var els = L.map(function (l) { var p = document.createElement('p'); p.className = l[1]; p.textContent = l[0]; box.appendChild(p); return p; });
    var hint = document.createElement('p'); hint.className = 'small hint'; hint.textContent = 'Tap to continue'; box.appendChild(hint);
    function close() { clearTimeout(timer); document.removeEventListener('keydown', onKey); if (box.parentNode) box.parentNode.removeChild(box); }
    function reveal(quick) {
      if (shown < els.length) { els[shown].className += ' show' + (quick ? ' quick' : ''); shown++; }
      clearTimeout(timer);
      if (shown < els.length) timer = setTimeout(function () { reveal(false); }, D);
      else timer = setTimeout(function () { hint.className += ' show'; ready = true; }, D);
    }
    function onTap() { if (shown < els.length) reveal(true); else if (ready) close(); else { clearTimeout(timer); hint.className += ' show quick'; ready = true; } }
    function onKey(e) { if (e.key === 'Escape') close(); else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } }
    box.addEventListener('click', onTap);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
    if (calm) { els.forEach(function (p) { p.className += ' show'; }); shown = els.length; hint.className += ' show'; ready = true; }
    else timer = setTimeout(function () { reveal(false); }, 400);
    box.focus();
  }
  // ---------- first-run welcome, one quiet screen at a time ----------
  function showWelcomeFlow() {
    var old = document.getElementById('welcomefx'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var calm = reducedMotion(), D = 2200, step = 0, box = document.createElement('div');
    box.id = 'welcomefx'; box.className = 'amenfx wel' + (calm ? ' calm' : ''); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Welcome to Seedtime');
    var steps = ['intro', 'goal', 'reminder'];
    if (!standalone()) steps.push('home');
    steps.push('final');
    function line(t, cls, i) { var p = document.createElement('p'); p.className = cls || ''; p.textContent = t; if (!calm) p.style.animationDelay = (0.4 + i * D / 1000).toFixed(2) + 's'; return p; }
    function close() { if (box.parentNode) box.parentNode.removeChild(box); }
    function next() { step++; render(); }
    function ctl(html, n) { var d = document.createElement('div'); d.className = 'wctl'; if (!calm) d.style.animationDelay = (0.4 + n * D / 1000).toFixed(2) + 's'; d.innerHTML = html; return d; }
    function render() {
      box.innerHTML = ''; box.classList.remove('fast');
      var k = steps[step], n = 0, skip = document.createElement('button'); skip.type = 'button'; skip.className = 'linkish welskip'; skip.textContent = 'Skip intro'; skip.addEventListener('click', close); box.appendChild(skip);
      function L(t, c) { box.appendChild(line(t, c, n++)); }
      if (k === 'intro') {
        L('Welcome to Seedtime.', 'big'); L('A few quiet minutes with Scripture and prayer each day. Your progress and notes stay on your phone.'); L('Start small. Five minutes is plenty, and missing a day never costs you anything here.', 'small');
        box.appendChild(ctl('<button class="btn" id="wnext" type="button">Continue</button>', n));
      } else if (k === 'goal') {
        L('What would help you most?', 'big');
        box.appendChild(ctl('<div class="chips">' + GOALS.map(function (g) { return '<button class="chip' + (state.goal === g.k ? ' on' : '') + '" type="button" data-wg="' + g.k + '">' + esc(g.label) + '</button>'; }).join('') + '</div>', n++));
        var m = line(state.goal ? 'Got it. We will start you on ' + PATHS[state.path].name + '.' : 'Pick one and we will choose where to begin. You can change this any time.', 'small', n++); m.id = 'wmsg'; box.appendChild(m);
        box.appendChild(ctl('<button class="btn" id="wnext" type="button">Continue</button>', n));
      } else if (k === 'reminder') {
        L('A daily reminder.', 'big'); L('Pick the time that suits you, or choose one of these. It is optional.');
        box.appendChild(ctl('<div class="chips"><button class="chip" type="button" data-wrt="07:00">Morning</button><button class="chip" type="button" data-wrt="12:00">Midday</button><button class="chip" type="button" data-wrt="20:00">Evening</button><button class="chip" type="button" data-wrt="21:30">Before bed</button></div><label for="wtime" class="small">Or pick a time</label><input type="time" id="wtime" value="' + esc(state.reminder) + '">', n++));
        var rs = line(state.reminder ? 'Saved: ' + state.reminder : '', 'small', n++); rs.id = 'wrs'; box.appendChild(rs);
        box.appendChild(ctl('<button class="btn" id="wnext" type="button">' + (state.reminder ? 'Continue' : 'Skip for now') + '</button>', n));
      } else if (k === 'home') {
        L('Add it to your Home Screen.', 'big'); L('Then it opens like an app, and reminders can reach you.'); L('iPhone: tap the Share button, then Add to Home Screen.', 'small'); L('Android: open the browser menu, then Install app or Add to Home screen.', 'small');
        box.appendChild(ctl('<button class="btn" id="wnext" type="button">Continue</button>', n));
      } else {
        L('Whenever you are ready.', 'big'); L('Your first prayer is waiting.');
        box.appendChild(ctl('<button class="btn" id="wbegin" type="button">Begin my first prayer</button>', n));
      }
      box.querySelectorAll('[data-wg]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var kk = b.getAttribute('data-wg'), g = GOALS.filter(function (x) { return x.k === kk; })[0];
          state.goal = kk; state.path = g.p === '*season' ? seasonPath() : g.p; if (kk === 'night') state.nightOn = true; save();
          box.querySelectorAll('[data-wg]').forEach(function (c) { c.classList.toggle('on', c === b); });
          var mm = document.getElementById('wmsg'); if (mm) { mm.textContent = 'Got it. We will start you on ' + PATHS[state.path].name + '.'; mm.style.animation = 'none'; mm.style.opacity = '1'; }
          buzz(8);
        });
      });
      function saveTime(v) {
        state.reminder = v; save();
        if (state.pushOn && pushSupported() && state.reminder) syncPush().catch(function () { /* ignore */ });
        var r = document.getElementById('wrs'); if (r) { r.textContent = 'Saved: ' + v; r.style.animation = 'none'; r.style.opacity = '1'; }
        var nb = document.getElementById('wnext'); if (nb) nb.textContent = 'Continue';
      }
      box.querySelectorAll('[data-wrt]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var t = document.getElementById('wtime'); if (t) t.value = b.getAttribute('data-wrt'); saveTime(b.getAttribute('data-wrt')); box.querySelectorAll('[data-wrt]').forEach(function (c) { c.classList.toggle('on', c === b); }); }); });
      var wt = document.getElementById('wtime'); if (wt) wt.addEventListener('change', function () { if (wt.value) saveTime(wt.value); });
      var wn = document.getElementById('wnext'); if (wn) wn.addEventListener('click', function (e) { e.stopPropagation(); next(); });
      var wb = document.getElementById('wbegin'); if (wb) wb.addEventListener('click', function (e) {
        e.stopPropagation(); close();
        var bp = PATHS[state.path], bn = bp ? nextOpen(bp) : null;
        location.hash = (bn !== null && bp && hasAccess(bp)) ? '#' + bp.id + '-' + bn : '#today'; route();
      });
      // tapping the words skips ahead to show everything at once
      box.addEventListener('click', function (e) { if (!e.target.closest('button, input, label, .chips')) box.classList.add('fast'); }, { once: true });
    }
    document.body.appendChild(box);
    render();
  }
  // ---------- levels, quests and treasures ----------
  var LEVELS = [[0, 'Seedling'], [20, 'Sprout'], [60, 'Gardener'], [120, 'Tender of Souls'], [200, 'Steward'], [320, 'Keeper of the Garden'], [480, 'Faithful Friend'], [700, 'Old Oak'], [1000, 'Evergreen']];
  function xpNow() { return state.xp != null ? state.xp : totalPrayers() * 10; }
  function levelOf(x) { var l = 0; LEVELS.forEach(function (v, i) { if (x >= v[0]) l = i; }); return l; }
  var lvlUp = null, placing = null, rainNow = false;
  var SLOTS = { bench: [52, 142], lantern: [250, 140], birdbath: [96, 146], wildflowers: [214, 146], fountain: [30, 138], trellis: [272, 142] };
  function addXp(n) {
    if (state.xp == null) state.xp = totalPrayers() * 10;
    var before = levelOf(state.xp); state.xp += n; var after = levelOf(state.xp);
    if (after > before) { lvlUp = { n: after + 1, title: LEVELS[after][1] }; state.lvlSeen = after + 1; }
    return after > before;
  }
  function levelBar() {
    var x = xpNow(), l = levelOf(x), nxt = LEVELS[l + 1];
    var pct = nxt ? Math.round((x - LEVELS[l][0]) / (nxt[0] - LEVELS[l][0]) * 100) : 100;
    return '<div class="goal"><div class="small"><strong>Level ' + (l + 1) + ' · ' + esc(LEVELS[l][1]) + '</strong>' + (nxt ? ' · ' + (nxt[0] - x) + ' to ' + esc(nxt[1]) : ' · you have reached the top') + '</div><div class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%"></span></div></div>';
  }
  var DECOR = [
    ['bench', 'Garden bench', '<rect x="6" y="18" width="28" height="5" rx="2" fill="#a8743f"/><rect x="8" y="23" width="3" height="9" fill="#7d5530"/><rect x="29" y="23" width="3" height="9" fill="#7d5530"/><rect x="6" y="11" width="28" height="4" rx="2" fill="#c08850"/>'],
    ['lantern', 'Little lantern', '<rect x="14" y="8" width="12" height="18" rx="3" fill="#f3d36b"/><rect x="12" y="6" width="16" height="3" fill="#6b4a2a"/><rect x="12" y="26" width="16" height="3" fill="#6b4a2a"/><circle cx="20" cy="17" r="9" fill="#f3d36b" opacity=".3"/>'],
    ['birdbath', 'Bird bath', '<ellipse cx="20" cy="15" rx="13" ry="4" fill="#9db9c9"/><rect x="18" y="16" width="4" height="14" fill="#a9a59c"/><ellipse cx="20" cy="31" rx="9" ry="3" fill="#a9a59c"/>'],
    ['wildflowers', 'Wildflower patch', '<path d="M10 32V18M20 32V12M30 32V20" stroke="#4f9a63" stroke-width="2"/><circle cx="10" cy="16" r="4" fill="#e07a8a"/><circle cx="20" cy="10" r="4" fill="#b98ad8"/><circle cx="30" cy="18" r="4" fill="#e5b04f"/>'],
    ['fountain', 'Stone fountain', '<ellipse cx="20" cy="30" rx="14" ry="4" fill="#a9a59c"/><rect x="18" y="14" width="4" height="16" fill="#bdb9b0"/><path d="M20 14c-7 0-9 6-9 6M20 14c7 0 9 6 9 6" stroke="#6db4d6" stroke-width="2" fill="none"/>'],
    ['trellis', 'Rose trellis', '<path d="M8 32V10q12-8 24 0v22" stroke="#8a6a3d" stroke-width="3" fill="none"/><circle cx="12" cy="16" r="3" fill="#e07a8a"/><circle cx="28" cy="14" r="3" fill="#e07a8a"/><circle cx="20" cy="9" r="3" fill="#e07a8a"/>']
  ];
  var BLESSINGS = ['May your day be gentle.', 'You are held, today and always.', 'Peace goes with you.', 'Grace upon grace.', 'You are loved just as you are.'];
  function questState() {
    var t = today(), pf = (state.prayedFor || {})[t] || [];
    return { pray: !!streakDates()[t], water: state.watered === t, thanks: pf.length > 0 || state.thanks === t, opened: state.chestDate === t };
  }
  function questCard() {
    var q = questState(), all = q.pray && q.water && q.thanks;
    function row(ok, txt) { return '<li class="' + (ok ? 'ok' : '') + '"><span class="tick" aria-hidden="true">' + (ok ? '✓' : '') + '</span>' + txt + '</li>'; }
    var cta = q.opened ? '<p class="small">Today’s chest is open. Come back tomorrow for another.</p>' : all ? '<div class="row center"><button class="btn" id="chest" type="button">Open today’s chest</button></div>' : '';
    return '<section class="card quest"><h2>Today’s three</h2><ul class="qlist">' + row(q.pray, 'Pray') + row(q.water, 'Water the garden') +
      row(q.thanks, 'Pray for someone, or ' + (q.thanks ? 'give thanks' : '<button class="linkish" id="thanks" type="button">give thanks</button>')) + '</ul>' + cta +
      '<p class="muted small">A tiny set, just for fun. Skip any day without a worry.</p></section>';
  }
  function treasuresHtml() {
    var got = state.decor || [];
    return '<details class="collect"><summary>Garden treasures (' + got.length + ' of ' + DECOR.length + ')</summary><div class="coll">' + DECOR.map(function (d) {
      var on = got.indexOf(d[0]) >= 0;
      var pl = (state.placed || {})[d[0]];
      return '<div class="citem' + (on ? '' : ' locked') + '"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">' + d[2] + '</svg><span class="small">' + esc(d[1]) + '</span>' +
        (on ? '<button class="linkish" type="button" data-place="' + d[0] + '">' + (pl ? 'Move' : 'Place in garden') + '</button>' + (pl ? '<button class="linkish" type="button" data-away="' + d[0] + '">Put away</button>' : '') : '<span class="muted tiny">Open a daily chest to find this</span>') + '</div>';
    }).join('') + '</div></details>';
  }
  // ---------- garden companion ----------
  var PETS = {
    wren: ['Wren', '<ellipse cx="20" cy="24" rx="11" ry="9" fill="#b9814a"/><circle cx="28" cy="15" r="7" fill="#c99560"/><path d="M34 15l6 2-6 2z" fill="#e5b04f"/><circle cx="30" cy="14" r="1.4" fill="#2b2118"/><path d="M9 22l-7-4 3 8z" fill="#8a5f33"/>'],
    firefly: ['Firefly', '<circle cx="20" cy="22" r="14" fill="#f3d36b" opacity=".25"/><ellipse cx="20" cy="22" rx="6" ry="8" fill="#3b3a35"/><ellipse cx="20" cy="26" rx="5" ry="5" fill="#f3d36b"/><ellipse cx="13" cy="16" rx="5" ry="3" fill="#cfe6f2" opacity=".8" transform="rotate(-30 13 16)"/><ellipse cx="27" cy="16" rx="5" ry="3" fill="#cfe6f2" opacity=".8" transform="rotate(30 27 16)"/>'],
    bunny: ['Bunny', '<ellipse cx="20" cy="27" rx="11" ry="9" fill="#e9e2d6"/><circle cx="20" cy="17" r="8" fill="#f1ebe0"/><ellipse cx="15" cy="7" rx="3" ry="8" fill="#f1ebe0"/><ellipse cx="25" cy="7" rx="3" ry="8" fill="#f1ebe0"/><circle cx="17" cy="17" r="1.3" fill="#2b2118"/><circle cx="23" cy="17" r="1.3" fill="#2b2118"/><circle cx="20" cy="20" r="1.3" fill="#e07a8a"/>']
  };
  function petGreeting(nm) {
    var h = hourNow();
    if (justPrayed) return nm + ' is so glad you came.';
    if (prayedToday2()) return nm + ' is resting happily in the garden.';
    if (h < 5) return nm + ' is up late with you.';
    if (h < 12) return 'Good morning. ' + nm + ' saved you a sunny spot.';
    if (h < 18) return nm + ' is glad to see you.';
    return nm + ' is settling in for the evening.';
  }
  function prayedToday2() { return !!streakDates()[today()]; }
  function companionHtml() {
    var pet = state.pet;
    if (!pet || !PETS[pet.k]) {
      return '<div class="pet-pick"><p class="small"><strong>Meet a garden companion</strong></p><p class="muted small">Choose a friend for your garden. They are always glad to see you, whether you came today or not.</p><div class="row center">' +
        Object.keys(PETS).map(function (k) { return '<button class="chip petbtn" type="button" data-pk="' + k + '"><svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">' + PETS[k][1] + '</svg> ' + PETS[k][0] + '</button>'; }).join('') +
        '</div><label for="petname" class="small">Give them a name (optional)</label><input type="text" id="petname" maxlength="16" placeholder="for example, Pip"></div>';
    }
    var nm = esc(pet.n || PETS[pet.k][0]), tp = totalPrayers(), st = tp < 7 ? 0 : tp < 21 ? 1 : 2, sz = [44, 56, 68][st], fin = finishedPaths(), acc = '', wear = [];
    if (fin.indexOf('advent') >= 0) { acc += '<path d="M10 31q10 5 20 0l-1 4q-9 4-18 0z" fill="#c0392b"/>'; wear.push('a scarf'); }
    if (fin.indexOf('christmas') >= 0) { acc += '<path d="M33 3l1.5 3.5 3.5.5-2.7 2.4.8 3.6-3.1-1.9-3.1 1.9.8-3.6L28 7l3.5-.5z" fill="#f3c24f"/>'; wear.push('a star'); }
    if (fin.indexOf('easter') >= 0) { acc += '<circle cx="8" cy="9" r="4" fill="#fff"/><circle cx="8" cy="9" r="1.6" fill="#f3d36b"/>'; wear.push('a lily'); }
    if (fin.indexOf('lent') >= 0) { acc += '<path d="M12 6l3-4 3 3 3-3 3 4v3H12z" fill="#f3c24f"/>'; wear.push('a crown'); }
    return '<div class="pet' + (justPrayed ? ' hop' : '') + '"><svg viewBox="0 0 40 40" width="' + sz + '" height="' + sz + '" aria-hidden="true">' + PETS[pet.k][1] + acc + '</svg><p class="tiny muted">' + nm + ' the ' + ['hatchling', 'friend', 'guardian'][st] + (wear.length ? ', wearing ' + wear.join(' and ') : '') + '</p>' + '<p class="small">' + petGreeting(nm) + '</p><button class="linkish" id="petchange" type="button">Change</button></div>';
  }
  // ---------- pray alongside a friend ----------
  function friendCard() {
    return '<section class="card"><h2>Pray alongside a friend</h2><p class="muted small">Pick one person to walk with. You do not need to match each other. No one sees whether you prayed.</p>' +
      '<div class="row"><button class="btn" id="invite" type="button">Invite a friend</button><button class="btn ghost" id="pfy" type="button">Send “praying for you”</button></div></section>';
  }
  function shareText(text) {
    var url = location.href.split('#')[0];
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () { /* cancelled */ }); return; }
    var full = text + ' ' + url;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(function () { toast('Copied, ready to paste'); }, function () { toast(full); });
    else toast(full);
  }
  // first open, unfinished day in a path (or null)
  function nextOpen(p) {
    for (var i = 0; i < p.days.length; i++) {
      var n = p.days[i].day;
      if (!isDone(p, n) && isOpen(p, n)) return n;
    }
    return null;
  }
  function allDone(p) { return doneCount(p) >= p.days.length; }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }
  function webLink(ref) {
    return 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref) + '&version=WEB';
  }
  function money(n) { return '$' + n.toFixed(2); }
  function copyText(text, ta) {
    function fallback() {
      if (ta) { ta.focus(); ta.select(); }
      toast('Select the text and copy it');
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('Copied'); }, fallback);
        return;
      }
    } catch (e) { /* fall through */ }
    try {
      if (ta) { ta.focus(); ta.select(); }
      if (document.execCommand && document.execCommand('copy')) { toast('Copied'); return; }
    } catch (e) { /* fall through */ }
    fallback();
  }
  function passage(p, n) {
    var rows = p.scripture[n];
    if (!rows || !rows.length) return '';
    var h = '<div class="scripture">';
    rows.forEach(function (r, i) {
      if (r[2] && i > 0) h += '</div><div class="scripture">';
      h += '<span class="verse"><sup>' + r[0] + '</sup>' + esc(r[1]) + '</span> ';
    });
    return h + '</div>';
  }

  // ---------- views ----------
  function dots(p) {
    var nd = nextOpen(p);
    var html = '<div class="dots" role="list" aria-label="' + esc(p.name) + ' days">';
    p.days.forEach(function (d) {
      var done = isDone(p, d.day), open = isOpen(p, d.day);
      var cls = 'dot' + (done ? ' done' : '') + (d.day === nd ? ' next' : '') + (!open ? ' locked' : '');
      var label = 'Day ' + d.day + (done ? ', done' : (d.day === nd ? ', up next' : (!open ? ', opens ' + niceDate(d.date) : '')));
      html += '<a class="' + cls + '" role="listitem" href="#' + p.id + '-' + d.day + '" aria-label="' + label + '">' + d.day + '</a>';
    });
    return html + '</div>';
  }

  // ---------- prayer garden (only grows; nothing is lost on missed days) ----------
  var justPrayed = null;
  function hourNow() { return window.__HOUR__ != null ? window.__HOUR__ : new Date().getHours(); }
  // Night window: from the person's own start time for 10 hours (works for shift workers too)
  function isEvening() {
    var ts = /^\d\d:\d\d$/.test(state.nightStart || '') ? state.nightStart : '18:00';
    var start = parseInt(ts.slice(0, 2), 10) * 60 + parseInt(ts.slice(3), 10);
    var now = hourNow() * 60 + (window.__HOUR__ != null ? 0 : new Date().getMinutes());
    return ((now - start + 1440) % 1440) < 600;
  }
  function nightDoneToday() { var m = doneMap(PATHS.night), t = today(); return Object.keys(m).some(function (k) { return m[k] === t; }); }
  function eveningCard(cur) {
    if (!state.nightOn || !isEvening() || cur.id === 'night' || !PATHS.night.days.length) return '';
    if (nightDoneToday()) return justPrayed && justPrayed.night ? '' : '<section class="card eve"><p class="eyebrow">Good night</p><p class="read">Your night prayer is done. Sleep well.</p></section>';
    var n = nextOpen(PATHS.night);
    if (n === null) return '';
    var d = getDay(PATHS.night, n);
    return '<section class="card eve"><p class="eyebrow">Night Prayer, if you would like it</p><p class="muted small">Night ' + d.day + ': ' + esc(d.title) + ' · ' + esc(d.ref) + '. About 3 minutes.</p>' +
      '<div class="row"><a class="btn ghost" href="#night-' + d.day + '">Pray tonight</a><a class="small" href="#reminder">Settings</a></div></section>';
  }
  function totalPrayers() { return ORDER.reduce(function (n, id) { return n + doneCount(PATHS[id]); }, 0); }
  function finishedPaths() { return ORDER.filter(function (id) { return !hidden(PATHS[id]) && PATHS[id].days.length && allDone(PATHS[id]); }); }
  var STAGES = [[0, 'A seed'], [1, 'A sprout'], [4, 'A seedling'], [9, 'Growing'], [17, 'Leafy'], [30, 'Blooming'], [60, 'Fruitful']];
  function stageOf(t) { var s = STAGES[0][1]; STAGES.forEach(function (x) { if (t >= x[0]) s = x[1]; }); return s; }


  // ---------- small moments of feedback (no pressure, never required) ----------
  var audioCtx = null;
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // Android phones barely register pulses under about 25ms, so every buzz pulse is at least that long
  function buzz(p) {
    if (state.haptics === false || !navigator.vibrate) return;
    var pat = (Array.isArray(p) ? p : [p || 10]).map(function (v, i) { return i % 2 === 0 ? Math.max(25, v) : v; });
    try { navigator.vibrate(pat.length === 1 ? pat[0] : pat); } catch (e) { /* no haptics */ }
  }
  function firefoxAndroid() { return /Android/i.test(navigator.userAgent) && /Firefox/i.test(navigator.userAgent); }
  function chime(freq, delay) {
    if (!state.sounds) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var t0 = audioCtx.currentTime + (delay || 0), o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = freq || 660;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
      o.connect(g); g.connect(audioCtx.destination); o.start(t0); o.stop(t0 + 0.65);
    } catch (e) { /* no audio */ }
  }
  function sparkle(big) {
    var ns = big ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047];
    ns.forEach(function (f, i) { chime(f, i * 0.07); });
  }
  var VISITORS = ['A butterfly stopped by your garden.', 'A little bird sang in your garden.', 'A gentle rain is falling on your garden.', 'A firefly is glowing in your garden.', 'A rabbit peeked out in your garden.'];
  var ANCHORS = ['my morning coffee', 'I clock in', 'lunch', 'I get home', 'I brush my teeth', 'I get in bed'];
  function anchorLine(tomorrow) { return state.anchor ? (tomorrow ? 'Tomorrow, after ' : 'After ') + esc(state.anchor) + ', a quiet minute.' : ''; }
  function surprise() {
    var n = (state.waterCount || 0); ORDER.forEach(function (id) { if (PATHS[id]) n += doneCount(PATHS[id]); });
    if ((n * 13 + 5) % 11 === 0) { state.gold = (state.gold || 0) + 1; save(); setTimeout(function () { toast('A golden visitor stopped by. That one is rare.'); sparkle(true); buzz([30, 40, 30, 40, 90]); burst(window.innerWidth / 2, 200, 30); }, 1500); return; }
    if ((n * 7 + 3) % 3 !== 0) return;
    setTimeout(function () { toast(VISITORS[n % VISITORS.length]); chime(1175, 0); chime(1568, 0.09); buzz(12); }, 1500);
  }
  function burst(x, y, n) {
    if (reducedMotion()) return;
    var box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
    var cols = ['#e07a8a', '#e5b04f', '#b98ad8', '#6db4d6', '#7bb88a', '#f3c24f'];
    for (var i = 0; i < (n || 16); i++) {
      var a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90, sp = document.createElement('span');
      sp.className = 'petal'; sp.style.left = x + 'px'; sp.style.top = y + 'px'; sp.style.background = cols[i % cols.length];
      sp.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px'); sp.style.setProperty('--dy', Math.round(Math.sin(a) * d - 30) + 'px'); sp.style.setProperty('--rot', Math.round(Math.random() * 360) + 'deg');
      box.appendChild(sp);
    }
    document.body.appendChild(box); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1300);
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.btn, .chip') : null;
    if (!t) return;
    buzz(6);
    t.classList.remove('tap'); void t.offsetWidth; t.classList.add('tap');
  }, true);
  // three small ticks as you move through a day's reading, prayer and reflection
  function watchSteps() {
    var bar = document.getElementById('steps');
    if (!bar || !('IntersectionObserver' in window)) return;
    var map = { Read: 'read', Pray: 'pray', Reflect: 'reflect' }, seen = {}, io;
    function mark(k) {
      if (seen[k]) return; seen[k] = true;
      var el = bar.querySelector('[data-st="' + k + '"]'); if (el) el.classList.add('on');
      buzz(6);
      if (seen.read && seen.pray && seen.reflect) { var c = document.getElementById('complete'); if (c && !/✓/.test(c.textContent)) c.classList.add('ready'); }
    }
    io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { mark(en.target.getAttribute('data-step')); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    document.querySelectorAll('section.card').forEach(function (c) {
      var h = c.querySelector('h2'), k = h && map[h.textContent.trim()];
      if (k) { c.setAttribute('data-step', k); io.observe(c); }
    });
  }

  // ---------- gentle daily touches ----------
  var ENCOURAGE = ['You are allowed to start small today.', 'Rest is part of the rhythm, too.', 'God is glad you are here.', 'A few quiet minutes is plenty.', 'Grace for today, and grace for tomorrow.', 'Nothing here keeps score of your days.', 'Whatever today holds, you are held.', 'Slow is fine. Quiet is fine.', 'Come as you are.', 'Small seeds still grow.', 'You do not have to earn this.', 'Take a breath. You are doing better than you think.', 'Every prayer counts, even the short ones.', 'Be gentle with yourself today.'];
  function encourage() { return ENCOURAGE[dayNum(today()) % ENCOURAGE.length]; }
  var MILESTONES = [
    [1, 'Your first prayer', 'Every garden begins with one seed. Well done for starting.'],
    [7, 'Seven prayers', 'A week of prayers. Notice what has been quietly growing in you.'],
    [14, 'Fourteen prayers', 'Two weeks of showing up at your own pace. Grace upon grace.'],
    [21, 'Twenty-one prayers', 'Habits take root slowly. Yours is taking root.'],
    [40, 'Forty prayers', 'Scripture returns to forty for seasons of preparation. You have come a long way.'],
    [100, 'One hundred prayers', 'A hundred times you turned toward God. Thank you for tending this.']
  ];
  var COLLECT = {
    start: ['Seedling', '<path d="M12 28h16l-2 9H14z" fill="#b9805a"/><path d="M20 28V18" stroke="#4f8f5b" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="14.5" cy="19" rx="6" ry="3" transform="rotate(-25 14.5 19)" fill="#6fae78"/><ellipse cx="25.5" cy="16" rx="6" ry="3" transform="rotate(25 25.5 16)" fill="#6fae78"/>'],
    advent: ['Advent candle', '<rect x="16" y="16" width="8" height="20" rx="2" fill="#f4ecd8" stroke="#d9cdb0"/><rect x="16" y="16" width="8" height="4" fill="#8e6bb8"/><path d="M20 6c3 4 3 7 0 9-3-2-3-5 0-9z" fill="#f3b63f"/>'],
    christmas: ['Christmas star', '<polygon points="20,5 24,15 35,16 26,23 29,34 20,28 11,34 14,23 5,16 16,15" fill="#f3c24f"/>'],
    lent: ['Crocus', '<path d="M20 35V22" stroke="#4f8f5b" stroke-width="2.5" stroke-linecap="round"/><path d="M20 22c-7-2-8-10-6-14 4 2 6 7 6 14z" fill="#9a77c9"/><path d="M20 22c7-2 8-10 6-14-4 2-6 7-6 14z" fill="#8a64bd"/><path d="M20 22c-2-6-1-12 0-16 1 4 2 10 0 16z" fill="#b392d9"/>'],
    easter: ['Easter lily', '<path d="M20 36V20" stroke="#4f8f5b" stroke-width="2.5" stroke-linecap="round"/><path d="M8 8c6 2 10 8 12 14 2-6 6-12 12-14-1 8-5 15-12 17-7-2-11-9-12-17z" fill="#ffffff" stroke="#c9d3dc"/><circle cx="20" cy="18" r="2" fill="#f3c24f"/>'],
    eastertide: ['Dove', '<path d="M6 22c6-2 9-6 11-11 2 4 5 6 10 7-3 1-4 3-4 6 4-1 7-3 9-6-1 7-6 12-14 12-6 0-10-3-12-8z" fill="#ffffff" stroke="#9fb4c6"/><circle cx="26" cy="15" r="1" fill="#17283a"/>'],
    night: ['Night lantern', '<rect x="13" y="12" width="14" height="20" rx="3" fill="#1d2b45"/><rect x="16" y="15" width="8" height="14" rx="2" fill="#ffe27a"/><path d="M15 12c0-5 10-5 10 0" stroke="#8a6b4a" stroke-width="2" fill="none"/>']
  };
  function pressedHtml() {
    var pr = state.pressed || [];
    return '<details class="collect pressedbook"><summary>My pressed verses (' + pr.length + ')</summary>' + (pr.length ? '<ul class="plist">' + pr.slice().reverse().map(function (x) { return '<li><span>' + esc(x.r) + '</span><span class="muted tiny">' + esc(x.d) + '</span></li>'; }).join('') + '</ul>' : '<p class="muted small">Each day you pray, its verse is pressed here like a flower. Your first one is waiting.</p>') + '<p class="muted small">Nothing here is ever taken away.</p></details>';
  }
  function collectionHtml() {
    var ids = Object.keys(COLLECT).filter(function (id) { return PATHS[id] && !hidden(PATHS[id]); });
    var fin = finishedPaths(), got = ids.filter(function (id) { return fin.indexOf(id) >= 0; }).length;
    return '<details class="collect"><summary>My collection (' + got + ' of ' + ids.length + ')</summary><div class="coll">' + ids.map(function (id) {
      var on = fin.indexOf(id) >= 0, c = COLLECT[id];
      return '<div class="citem' + (on ? '' : ' locked') + '"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">' + c[1] + '</svg><span class="small">' + esc(c[0]) + '</span>' +
        '<span class="muted tiny">' + (on ? 'Found' : 'Finish ' + esc(PATHS[id].name) + ' to find this') + '</span></div>';
    }).join('') + '</div>' + (state.gold ? '<p class="small">Golden visitors: ' + state.gold + '</p>' : '') + '<p class="muted small">Nothing here is ever taken away.</p></details>' + pressedHtml();
  }
  function dateOfDay(n) { return new Date(n * 86400000).toISOString().slice(0, 10); }
  function recapInfo() {
    var t = dayNum(today()), dow = (t + 4) % 7;
    if (dow !== 0 && dow !== 1) return null;
    var end = dow === 0 ? t : t - 1, key = dateOfDay(end);
    if (state.recapSeen === key) return null;
    var sd = streakDates(), pf = state.prayedFor || {}, days = 0, ppl = 0, i;
    for (i = end - 6; i <= end; i++) {
      var dk = dateOfDay(i);
      if (sd[dk]) days++;
      if (pf[dk] && pf[dk].length) ppl++;
    }
    if (!days) return null;
    return { key: key, days: days, people: ppl };
  }
  function recapCard() {
    var r = recapInfo();
    if (!r) return '';
    var msg = r.days >= 5 ? 'A steady, faithful week.' : r.days >= 3 ? 'A good rhythm is forming.' : 'Every day you came is a gift. Showing up even once is enough.';
    return '<section class="card recap"><p class="eyebrow">Your week</p><h2>You prayed on ' + r.days + (r.days === 1 ? ' day' : ' days') + ' this week</h2><p class="read">' + msg +
      (r.people ? ' You also prayed for someone on your list on ' + r.people + (r.people === 1 ? ' day.' : ' days.') : '') + '</p>' +
      '<p class="muted small">A new week begins fresh. Nothing is owed.</p><div class="row"><button class="btn ghost" id="recapok" type="button">Thank you</button></div></section>';
  }
  function gardenSvg() {
    var t = totalPrayers(), fin = finishedPaths(), g = '', i, cx = 150, base = 136;
    var h = Math.min(112, 12 + Math.round(t * 2.6)), eve = isEvening();
    if (eve) {
      g += '<rect width="300" height="156" rx="14" fill="#1d2b45"/>';
      [[30,22],[62,40],[96,16],[130,34],[196,20],[226,46],[272,64],[20,68],[170,50]].forEach(function (q, k) { g += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (k % 3 ? 1.1 : 1.6) + '" fill="#ffffff" opacity="' + (k % 2 ? 0.6 : 0.9) + '"/>'; });
      g += '<circle cx="250" cy="30" r="14" fill="#f3e6b3"/><circle cx="256" cy="26" r="12" fill="#1d2b45"/>';
    }
    if (!eve) {
      g += '<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec9ee"/><stop offset="1" stop-color="#e4f3fb"/></linearGradient><clipPath id="gclip"><rect width="300" height="156" rx="14"/></clipPath></defs><g clip-path="url(#gclip)">' +
        '<rect width="300" height="156" fill="url(#gsky)"/>' +
        '<circle cx="248" cy="32" r="24" fill="#fff3c4" opacity="0.45"/><circle cx="248" cy="32" r="14" fill="#ffe27a"/>' +
        '<g fill="#ffffff" opacity="0.92"><ellipse cx="70" cy="34" rx="24" ry="8"/><ellipse cx="88" cy="28" rx="16" ry="8"/><ellipse cx="176" cy="52" rx="20" ry="6.5"/><ellipse cx="190" cy="47" rx="12" ry="6"/></g>' +
        '<path d="M0 112 Q60 90 130 106 T300 98 V156 H0Z" fill="#bfe3a9"/><path d="M0 128 Q80 108 160 124 T300 116 V156 H0Z" fill="#9ed384"/><path d="M0 142 Q150 128 300 142 V156 H0Z" fill="#83c46d"/>' +
        '<g fill="#ffffff" opacity="0.9"><circle cx="34" cy="136" r="1.8"/><circle cx="262" cy="132" r="1.8"/><circle cx="82" cy="148" r="1.6"/><circle cx="226" cy="148" r="1.6"/></g>' +
        '<g fill="#f3c24f"><circle cx="48" cy="146" r="1.6"/><circle cx="248" cy="146" r="1.6"/><circle cx="14" cy="130" r="1.5"/></g></g>';
    }
    g += '<ellipse cx="150" cy="144" rx="136" ry="11" fill="#8a6b4a" opacity="0.35"/>';
    if (t === 0) {
      g += '<ellipse cx="150" cy="138" rx="8" ry="5.5" fill="#8a6b4a"/>';
    } else {
      g += '<path d="M' + cx + ' ' + base + ' C' + (cx + 3) + ' ' + (base - h * 0.4) + ' ' + (cx - 3) + ' ' + (base - h * 0.7) + ' ' + cx + ' ' + (base - h) + '" stroke="#4f8f5b" stroke-width="4" fill="none" stroke-linecap="round"/>';
      var leaves = Math.min(12, Math.ceil(t / 2.5));
      for (i = 0; i < leaves; i++) {
        var f = leaves === 1 ? 0.6 : i / (leaves - 1);
        var y = base - 10 - (h - 18) * f, side = i % 2 ? 1 : -1, len = 11 + Math.min(6, i * 0.6);
        g += '<ellipse cx="' + (cx + side * len * 0.9) + '" cy="' + y.toFixed(1) + '" rx="' + len + '" ry="' + (len * 0.36).toFixed(1) + '" transform="rotate(' + (side * -28) + ' ' + cx + ' ' + y.toFixed(1) + ')" fill="' + (i % 3 ? '#5b9d67' : '#4f8f5b') + '"/>';
      }
      var flowers = t >= 30 ? Math.min(6, 1 + Math.floor((t - 30) / 12)) : 0;
      for (i = 0; i < flowers; i++) {
        var fx = cx + (i === 0 ? 0 : (i % 2 ? 1 : -1) * (14 + Math.floor(i / 2) * 14));
        var fy = base - h + (i === 0 ? -2 : 14 + Math.floor(i / 2) * 16);
        var cols = ['#e07a8a', '#e5b04f', '#b98ad8'];
        for (var k = 0; k < 5; k++) { var a = k * 72 * Math.PI / 180; g += '<circle cx="' + (fx + Math.cos(a) * 6).toFixed(1) + '" cy="' + (fy + Math.sin(a) * 6).toFixed(1) + '" r="4.6" fill="' + cols[i % 3] + '"/>'; }
        g += '<circle cx="' + fx + '" cy="' + fy + '" r="3.4" fill="#c98a1b"/>';
      }
      if (t >= 60) {
        var fruits = Math.min(5, 1 + Math.floor((t - 60) / 15));
        for (i = 0; i < fruits; i++) g += '<circle cx="' + (cx + (i % 2 ? 22 : -22) + (i > 1 ? (i % 2 ? 12 : -12) : 0)) + '" cy="' + (base - h * (0.35 + 0.1 * i)).toFixed(1) + '" r="5.5" fill="#d9822b"/>';
      }
    }
    var pal = ['#e07a8a', '#e5b04f', '#b98ad8', '#6db4d6', '#d9822b', '#7bb88a'];
    fin.forEach(function (id, j) {
      var x = 20 + (j * 260 / Math.max(fin.length, 1)) % 260; if (Math.abs(x - 150) < 22) x += x < 150 ? -26 : 26;
      var c = pal[j % pal.length];
      g += '<path d="M' + x + ' 142 L' + x + ' 124" stroke="#4f8f5b" stroke-width="2.5" stroke-linecap="round"/>';
      for (var k2 = 0; k2 < 5; k2++) { var a2 = k2 * 72 * Math.PI / 180; g += '<circle cx="' + (x + Math.cos(a2) * 4.4).toFixed(1) + '" cy="' + (122 + Math.sin(a2) * 4.4).toFixed(1) + '" r="3.2" fill="' + c + '"/>'; }
      g += '<circle cx="' + x + '" cy="122" r="2.4" fill="#c98a1b"/>';
    });
    if (eve) {
      var nff = Math.min(7, 2 + Math.floor(t / 8)), pos = [[90, 100], [205, 92], [60, 70], [236, 112], [120, 56], [180, 70], [150, 40]];
      for (i = 0; i < nff; i++) g += '<circle class="ff" style="animation-delay:' + (i * 0.55).toFixed(2) + 's" cx="' + pos[i][0] + '" cy="' + pos[i][1] + '" r="2.4" fill="#ffe27a"/><circle class="ff" style="animation-delay:' + (i * 0.55).toFixed(2) + 's" cx="' + pos[i][0] + '" cy="' + pos[i][1] + '" r="6" fill="#ffe27a" opacity="0.18"/>';
    }
    DECOR.forEach(function (d) {
      var pl = (state.placed || {})[d[0]];
      if (pl) g += '<g class="deco" transform="translate(' + (pl.x - 18) + ' ' + (pl.y - 34) + ') scale(0.9)">' + d[2] + '</g>';
    });
    if (rainNow) {
      g += '<g class="drops" aria-hidden="true">' + [[118, 14], [150, 8], [182, 16], [134, 26], [166, 28]].map(function (q, k) { return '<path class="dr" style="animation-delay:' + (k * 0.4).toFixed(1) + 's" d="M' + q[0] + ' ' + q[1] + ' q4 6 0 10 q-4 -4 0 -10z" fill="#5fb0d9"/>'; }).join('') + '</g>';
    }
    return '<svg class="garden' + (placing ? ' placing' : '') + (eve ? ' eve' : '') + (state.watered === today() ? ' wet' : '') + '" viewBox="0 0 300 156" role="img" aria-label="Your prayer garden at ' + (eve ? 'night, with a moon and fireflies' : 'day') + ': ' + stageOf(t).toLowerCase() + ', ' + t + ' prayers so far">' + g + '</svg>';
  }
  function gardenCard() {
    var t = totalPrayers(), wd = state.watered === today();
    return '<section class="card garden-card">' + (justPrayed ? '<span class="plus1" aria-hidden="true">+1</span>' : '') + gardenSvg() + (placing ? '<p class="small center-t">Tap the garden where you want it. <button class="linkish" id="placecancel" type="button">Cancel</button></p>' : '') + companionHtml() + '<p class="small"><strong>' + stageOf(t) + '</strong> · ' + t + (t === 1 ? ' prayer' : ' prayers') + ' so far</p>' +
      (wd ? '<p class="small">Watered today. ' + esc(encourage()) + '</p>' :
        '<div class="row center"><button class="btn ghost" id="water" type="button">Water the garden</button></div><p class="muted small">A small moment, any time today. No pressure.</p>') +
      '<p class="muted small">Your garden only grows. Days you miss never harm it.</p>' + levelBar() + goalBar() + collectionHtml() + treasuresHtml() +
      '<p class="small tl">' + (allNotes().length ? '<a href="#journal">My notes</a> · ' : '') + '<a href="#backup">Back up my progress</a></p></section>';
  }
  // ---------- check-in: how is your heart today? ----------
  var MOODS = [
    { k: 'anxious', label: 'Anxious', p: 'still', d: 11 }, { k: 'tired', label: 'Worn out', p: 'still', d: 3 },
    { k: 'grateful', label: 'Grateful', p: 'psalms', d: 12 }, { k: 'joyful', label: 'Joyful', p: 'fruit', d: 3 },
    { k: 'grieving', label: 'Grieving', p: 'whole', d: 5 }, { k: 'lonely', label: 'Lonely', p: 'psalms', d: 4 },
    { k: 'restless', label: 'Restless', p: 'psalms', d: 8 }, { k: 'weighed', label: 'Weighed down', p: 'psalms', d: 13 },
    { k: 'waiting', label: 'Waiting', p: 'psalms', d: 14 }, { k: 'sleepless', label: 'Can\u2019t sleep', p: 'night', d: 10 }
  ];
  var MOOD_SAY = {
    anxious: 'You do not have to carry it alone.', tired: 'Rest counts too.', grateful: 'Hold on to the good you noticed.', joyful: 'May it overflow.',
    grieving: 'I am so sorry. You are not alone in this.', lonely: 'You are not forgotten.', restless: 'Let us slow down together.',
    weighed: 'It is a lot to carry. You do not carry it alone.', waiting: 'Waiting is hard. You are not waiting alone.', sleepless: 'You are not alone in the night.'
  };
  function showMoodAmen(m) {
    var d = PATHS[m.p] && getDay(PATHS[m.p], m.d); if (!d) return;
    var rows = PATHS[m.p].scripture[m.d] || [], v = rows.length ? String(rows[0][1]).trim() : '';
    if (v.length < 70 && rows.length > 1) v += ' ' + String(rows[1][1]).trim();
    var L = [['Thank you for saying that.', 'big'], [MOOD_SAY[m.k] || 'You are held.', '']];
    if (v) L.push([v.replace(/\s+/g, ' '), 'verse']);
    L.push([d.ref, 'small']);
    L.push(['Your prayer is waiting whenever you are ready.', 'small']);
    showQuiet(L);
  }
  var MOOD_COLOR = { grateful: '#e5b04f', joyful: '#f3c24f', anxious: '#7aa7c9', tired: '#a99bc4', grieving: '#8796a8', lonely: '#7f8fb8', restless: '#c9a37a', weighed: '#8c8fa0', waiting: '#9bbd9b', sleepless: '#6f7fa8' };
  var HEAVY = ['anxious', 'tired', 'grieving', 'lonely', 'weighed', 'sleepless'], BRIGHT = ['grateful', 'joyful'];
  function moodPick(k) {
    var m = MOODS.filter(function (x) { return x.k === k; })[0], p = m && PATHS[m.p], d = p && getDay(p, m.d);
    if (!d) return '';
    var rows = p.scripture[m.d] || [], v = rows.length ? String(rows[0][1]).replace(/\s+/g, ' ').trim() : '';
    for (var ri = 1; ri < rows.length && ri < 3 && !/[.!?”’"]$/.test(v) && v.length < 200; ri++) v += ' ' + String(rows[ri][1]).replace(/\s+/g, ' ').trim();
    return '<a class="pick" href="#' + m.p + '-' + m.d + '">' + (v ? '<span class="pv">' + esc(v) + '</span>' : '') + '<span class="tiny muted">' + esc(d.ref) + ' · ' + esc(d.title) + '</span></a>';
  }
  function patternHtml(byDay) {
    var t = dayNum(today()), w = [], w14 = [], i;
    for (i = 0; i < 7; i++) { var a = byDay[dateOfDay(t - i)]; if (a) w.push(a); }
    for (i = 0; i < 14; i++) { var b = byDay[dateOfDay(t - i)]; if (b) w14.push(b); }
    var heavy = w.filter(function (k) { return HEAVY.indexOf(k) >= 0; }), bright = w.filter(function (k) { return BRIGHT.indexOf(k) >= 0; });
    var out = '';
    if (heavy.length >= 3 && heavy.length > w.length / 2) {
      var ks = [], seen = {};
      w.forEach(function (k) { if (HEAVY.indexOf(k) >= 0 && !seen[k]) { seen[k] = 1; ks.push(k); } });
      ['anxious', 'weighed', 'lonely', 'tired'].forEach(function (k) { if (ks.length < 3 && !seen[k]) { seen[k] = 1; ks.push(k); } });
      out += '<div class="pattern"><p class="small"><strong>Some of these days have felt heavy.</strong> Here are a few words to hold. Choose any that fit.</p>' + ks.slice(0, 3).map(moodPick).join('') + '</div>';
    } else if (bright.length >= 3 && bright.length > w.length / 2) {
      out += '<div class="pattern"><p class="small"><strong>Good things have been around you lately.</strong> Take a moment to give thanks.</p>' + moodPick('grateful') + '</div>';
    }
    var h14 = w14.filter(function (k) { return HEAVY.indexOf(k) >= 0; }).length;
    var careDue = !state.careSeen || dayNum(today()) - dayNum(state.careSeen) >= 14;
    if (w14.length >= 6 && h14 / w14.length >= 0.7 && careDue) {
      out += '<div class="pattern care"><p class="small">If the heaviness has stayed with you, it can help to tell someone you trust, like a friend, a pastor or a counselor. If you are ever in crisis or thinking about hurting yourself, you can call or text 988 in the US, any time.</p><button class="linkish" id="careok" type="button">Thank you</button></div>';
    }
    return out;
  }
  var MOOD_SHORT = { weighed: 'Heavy', tired: 'Worn out', sleepless: 'Awake', grieving: 'Grieving' };
  function weekCard() {
    var log = state.moodLog || [];
    if (!log.length) return '';
    var byDay = {}; log.forEach(function (e) { byDay[e.d] = e.k; });
    var t = dayNum(today()), names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], cells = '', n = 0;
    for (var i = 6; i >= 0; i--) {
      var key = dateOfDay(t - i), k = byDay[key], lbl = null;
      MOODS.forEach(function (m) { if (m.k === k) lbl = m.label; });
      if (k) n++;
      cells += '<div class="wk"><span class="wkd" role="img" aria-label="' + names[(t - i + 4) % 7] + ': ' + (lbl ? esc(lbl) : 'no check-in') + '" style="' + (k ? 'background:' + (MOOD_COLOR[k] || '#ccc') : '') + '"></span><span class="tiny muted">' + names[(t - i + 4) % 7] + '</span>' + (lbl ? '<span class="tiny">' + esc(MOOD_SHORT[k] || lbl) + '</span>' : '<span class="tiny muted">&nbsp;</span>') + '</div>';
    }
    return '<section class="card week"><p class="eyebrow">Your heart this week</p><div class="wkrow">' + cells + '</div>' +
      patternHtml(byDay) +
      '<p class="muted small">' + (n ? 'You checked in ' + n + (n === 1 ? ' time' : ' times') + ' this week. Every feeling is welcome here.' : 'No check-ins this week. Whenever you like.') + ' This stays on your phone.</p>' +
      '<button class="linkish" id="moodclear" type="button">Clear my mood history</button></section>';
  }
  function checkinCard() {
    var cur = state.mood && state.mood.date === today() ? state.mood.k : null, m = null;
    MOODS.forEach(function (x) { if (x.k === cur) m = x; });
    if (m && PATHS[m.p] && getDay(PATHS[m.p], m.d)) {
      var d = getDay(PATHS[m.p], m.d);
      return '<section class="card"><p class="eyebrow">A prayer for how you feel</p><h2>' + esc(d.title) + '</h2><p class="muted small">' + esc(PATHS[m.p].name) + ' · ' + esc(d.ref) + '</p>' +
        '<div class="row"><a class="btn" href="#' + m.p + '-' + m.d + '">Pray this one</a><button class="btn ghost" type="button" data-mood="">Change</button></div></section>';
    }
    return '<section class="card"><p class="eyebrow">Check in</p><h2>How is your heart today?</h2><p class="muted small">Tap one and we will suggest a prayer. Or skip this and follow your path.</p>' +
      '<div class="chips">' + MOODS.map(function (x) { return '<button class="chip" type="button" data-mood="' + x.k + '">' + esc(x.label) + '</button>'; }).join('') + '</div></section>';
  }
  // ---------- where next ----------
  function suggestNext(cur) {
    var pref = ['psalms', 'fruit', 'lords', 'still', 'night', 'grace', 'abide', 'whole', 'sermon'], out = [];
    ORDER.forEach(function (id) {
      var q = PATHS[id];
      if (id === cur.id || hidden(q) || !q.dated || allDone(q) || doneCount(q) > 0) return;
      if (nextOpen(q) !== null && today() >= q.days[0].date) out.push(q);
    });
    pref.forEach(function (id) { var q = PATHS[id]; if (id !== cur.id && !hidden(q) && doneCount(q) === 0) out.push(q); });
    return out.slice(0, 2);
  }
  function nextCard(cur) {
    var l = suggestNext(cur);
    if (!l.length) return '';
    return '<section class="card"><p class="eyebrow">Where next?</p><h2>Keep going</h2>' + l.map(function (q) {
      return '<div class="row spread"><div><strong>' + esc(q.name) + '</strong><p class="muted small">' + esc(q.blurb) + '</p></div><button class="btn" type="button" data-pick="' + q.id + '">Start</button></div>';
    }).join('') + '</section>';
  }
  // ---------- private counts (off unless config turns them on): no names, no ids, just tallies ----------
  function ping(e, p) {
    if (!CFG.COUNTS_LIVE || !CFG.API_BASE) return;
    var age = dayNum(today()) - dayNum(state.firstSeen || today());
    try { fetch(CFG.API_BASE.replace(/\/$/, '') + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ e: e, age: age, p: p || '' }), keepalive: true }).catch(function () { }); } catch (x) { /* ignore */ }
  }

  // ---------- welcome, backup, people, verse card ----------
  var GOALS = [
    { k: 'calm', label: 'A calm start to my day', p: 'still' }, { k: 'season', label: 'To pray through the season', p: '*season' },
    { k: 'grow', label: 'To grow in my faith', p: 'fruit' }, { k: 'comfort', label: 'Comfort in a hard time', p: 'whole' },
    { k: 'night', label: 'A calm end to my day', p: 'night' }, { k: 'look', label: 'Just looking around', p: 'start' }
  ];
  function seasonPath() {
    var pick = null;
    ORDER.forEach(function (id) {
      var q = PATHS[id];
      if (!pick && q.dated && !hidden(q) && !allDone(q) && today() >= q.days[0].date && nextOpen(q) !== null) pick = id;
    });
    return pick || 'start';
  }
  function standalone() {
    try { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { return false; }
  }
  var welcomeFirst = false;
  function viewWelcome() {
    welcomeFirst = !state.welcomed;
    state.welcomed = true; save();
    var h = '<h1>Welcome to Seedtime</h1><section class="card"><p class="read">A few quiet minutes with Scripture and prayer each day. Your progress and notes stay on your phone.</p><p class="muted small">Start small. Five minutes is plenty, and missing a day never costs you anything here.</p></section>' +
      '<section class="card"><h2>What would help you most?</h2><div class="chips">' + GOALS.map(function (g) {
        return '<button class="chip' + (state.goal === g.k ? ' on' : '') + '" type="button" data-goal="' + g.k + '">' + esc(g.label) + '</button>';
      }).join('') + '</div><p class="muted small" id="goalmsg">' + (state.goal ? 'Got it. We will start you on ' + esc(PATHS[state.path].name) + '.' : 'Pick one and we will choose where to begin. You can change this any time.') + '</p></section>' +
      '<section class="card"><h2>A daily reminder</h2><p class="muted small">Pick the time that suits you, or choose one of these.</p><div class="chips" id="rchips"><button class="chip" type="button" data-rt="07:00">Morning</button><button class="chip" type="button" data-rt="12:00">Midday</button><button class="chip" type="button" data-rt="20:00">Evening</button><button class="chip" type="button" data-rt="21:30">Before bed</button></div><label for="rtime">Reminder time</label><input type="time" id="rtime" value="' + esc(state.reminder) + '">' +
      '<div class="row"><button class="btn ghost" id="rsave" type="button">Save time</button></div><p class="muted small" id="rstatus">' + (state.reminder ? 'Saved: ' + esc(state.reminder) : 'Optional.') + '</p></section>';
    if (!standalone()) {
      h += '<section class="card"><h2>Add it to your Home Screen</h2><p class="read">Then it opens like an app, and reminders can reach you.</p>' +
        '<p class="small"><strong>iPhone:</strong> tap the Share button, then Add to Home Screen.</p><p class="small"><strong>Android:</strong> open the browser menu, then Install app or Add to Home screen.</p></section>';
    }
    return h + '<div class="row"><button class="btn" id="begin" type="button">Begin my first prayer</button></div>';
  }
  var BK_SKIP = { unlock: 1, pushOn: 1 };
  function makeBackup() {
    var o = {};
    Object.keys(state).forEach(function (k) { if (!BK_SKIP[k]) o[k] = state[k]; });
    return 'ML1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  }
  function restoreBackup(code) {
    code = (code || '').replace(/\s+/g, '');
    if (code.indexOf('ML1:') !== 0) throw new Error('That does not look like a backup code.');
    var o = null;
    try { o = JSON.parse(decodeURIComponent(escape(atob(code.slice(4))))); } catch (e) { o = null; }
    if (!o || typeof o !== 'object' || typeof o.done !== 'object') throw new Error('That backup could not be read.');
    var keep = { unlock: state.unlock, pushOn: state.pushOn };
    state = Object.assign(fresh(), o, keep);
    if (!PATHS[state.path] || (PATHS[state.path].id === 'eastertide' && !state.testMode)) state.path = 'start';
    state.welcomed = true; save();
  }
  function viewBackup() {
    return '<h1>Back up my progress</h1><section class="card"><p class="read">Your garden, streak and notes live on this phone. Copy this code somewhere safe, such as a note to yourself, and you can restore everything on a new phone.</p>' +
      '<label for="bkcode">Your backup code</label><textarea id="bkcode" readonly rows="4"></textarea>' +
      '<div class="row"><button class="btn" id="bkcopy" type="button">Copy code</button><button class="btn ghost" id="bkdl" type="button">Download file</button></div>' +
      '<p class="muted small">It includes your notes, so keep it private. It does not include a paid unlock, which has its own link on the Plan page.</p></section>' +
      '<section class="card"><h2>Restore from a code</h2><label for="bkin">Paste your backup code</label><textarea id="bkin" rows="4"></textarea>' +
      '<div class="row"><button class="btn" id="bkrestore" type="button">Restore</button></div><p class="muted small" id="bkmsg">Restoring replaces what is on this phone.</p></section>';
  }
  function activePeople() { return (state.people || []).filter(function (x) { return !x.answered; }); }
  function prayedToday(id) { return ((state.prayedFor || {})[today()] || []).indexOf(id) >= 0; }
  function viewPeople() {
    var list = activePeople(), ans = (state.people || []).filter(function (x) { return x.answered; });
    var days = Object.keys(state.prayedFor || {}).length;
    var h = '<h1>People I’m praying for</h1><section class="card"><p class="read">Add the names of people you want to hold in prayer. Each day Today will suggest one of them. This list stays on your phone.</p>' +
      (days ? '<p class="muted small">You have prayed for people on your list on ' + days + (days === 1 ? ' day.' : ' days.') + ' Thank you for carrying them.</p>' : '') +
      '<label for="pname">Name</label><input type="text" id="pname" maxlength="60" autocomplete="off">' +
      '<label for="pnote">What to pray (optional)</label><input type="text" id="pnote" maxlength="120" autocomplete="off">' +
      '<div class="row"><button class="btn" id="padd" type="button">Add</button></div></section>';
    if (list.length) {
      h += '<section class="card"><h2>Your list</h2>' + list.map(function (x) {
        return '<div class="prow"><div><strong>' + esc(x.name) + '</strong>' + (x.note ? '<p class="muted small">' + esc(x.note) + '</p>' : '') + '</div>' +
          '<div class="row"><button class="btn ghost" type="button" data-pans="' + x.id + '">Answered</button><button class="btn ghost" type="button" data-prem="' + x.id + '">Remove</button></div></div>';
      }).join('') + '</section>';
    }
    if (ans.length) {
      h += '<section class="card"><h2>Answered prayers</h2><p class="muted small">Give thanks for what God has done.</p>' + ans.map(function (x) {
        return '<div class="prow"><div><strong>' + esc(x.name) + '</strong>' + (x.note ? '<p class="muted small">' + esc(x.note) + '</p>' : '') + '<p class="muted small">Marked answered ' + esc(niceDate(x.answered)) + '</p></div>' +
          '<div class="row"><button class="btn ghost" type="button" data-pback="' + x.id + '">Put back on list</button><button class="btn ghost" type="button" data-prem="' + x.id + '">Remove</button></div></div>';
      }).join('') + '</section>';
    }
    return h;
  }
  function peopleCard() {
    var list = activePeople();
    if (!list.length) return '';
    var x = list[(dayNum(today()) + (state.peopleShift || 0)) % list.length], done = prayedToday(x.id);
    return '<section class="card"><p class="eyebrow">Someone to pray for</p><h2>' + esc(x.name) + '</h2><p class="muted">' + (x.note ? esc(x.note) : 'Take a quiet moment to pray for them today.') + '</p>' +
      (done ? '<p class="small"><strong>Held in prayer today.</strong> Thank you for carrying them.</p>' : '') +
      '<div class="row">' + (done ? '' : '<button class="btn" type="button" id="pprayed" data-pid="' + x.id + '">I prayed for them</button>') +
      '<button class="btn ghost" type="button" id="pnext">Someone else</button><a class="btn ghost" href="#people">My list</a></div></section>';
  }
  function verseText(p, n, start) {
    var rows = p.scripture[n] || [], txt = '', first = null, last = null, i;
    for (i = start || 0; i < rows.length; i++) {
      var add = rows[i][1].replace(/\s+/g, ' ').trim();
      if (txt && (txt + ' ' + add).length > 230) break;
      if (!txt && add.length > 280) { txt = add.slice(0, 260).replace(/\s+\S*$/, '') + '…'; first = last = rows[i][0]; break; }
      txt += (txt ? ' ' : '') + add; if (first === null) first = rows[i][0]; last = rows[i][0];
    }
    var d = getDay(p, n), r = parseRef(d.ref), ref = d.ref;
    if (r && first !== null) ref = r.b + ' ' + r.c + ':' + first + (last > first ? '-' + last : '');
    return { text: txt, ref: ref };
  }
  function wrapLines(ctx, text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines;
  }
  function shareVerse(p, n, start) {
    var v = verseText(p, n, start);
    if (!v.text) return;
    var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f6e8c9'); g.addColorStop(1, '#dce9f2'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(201,138,27,0.18)'; x.beginPath(); x.arc(W / 2, 250, 150, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#17283a'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    var size = v.text.length > 170 ? 50 : 58; x.font = '500 ' + size + 'px Georgia, "Times New Roman", serif';
    var lines = wrapLines(x, '“' + v.text + '”', W - 220), lh = size * 1.45, y = Math.max(480, (H - lines.length * lh) / 2 + 40);
    lines.forEach(function (l, i) { x.fillText(l, W / 2, y + i * lh); });
    x.font = '600 40px system-ui, -apple-system, "Segoe UI", sans-serif'; x.fillStyle = '#2b6c8f';
    x.fillText(v.ref + ' · WEB', W / 2, y + lines.length * lh + 70);
    x.font = '500 34px Georgia, serif'; x.fillStyle = '#5b6b7b'; x.fillText('Seedtime', W / 2, H - 90);
    c.toBlob(function (blob) {
      if (!blob) { toast('Could not make the image'); return; }
      var file = null;
      try { file = new File([blob], 'verse.png', { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: v.ref }).catch(function () { /* cancelled */ });
      } else {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'verse.png'; document.body.appendChild(a); a.click(); a.remove(); toast('Image saved');
      }
    }, 'image/png');
  }

  function shareMilestone(m) {
    var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f6e8c9'); g.addColorStop(1, '#dce9f2'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(201,138,27,0.18)'; x.beginPath(); x.arc(W / 2, 430, 260, 0, Math.PI * 2); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    // centre the number and its label as one block inside the circle, using the real ink size of each
    var numTxt = String(m.n), wordTxt = m.n === 1 ? 'prayer' : 'prayers', CX = W / 2, CY = 430, GAP = 44;
    x.font = '500 300px Georgia, "Times New Roman", serif'; var nm = x.measureText(numTxt);
    x.font = '500 64px Georgia, serif'; var wm = x.measureText(wordTxt);
    var A1 = nm.actualBoundingBoxAscent, D1 = nm.actualBoundingBoxDescent, A2 = wm.actualBoundingBoxAscent;
    var y1 = CY - (D1 + GAP + A2 - A1) / 2, y2 = y1 + D1 + GAP + A2;
    x.fillStyle = '#c98a1b'; x.font = '500 300px Georgia, "Times New Roman", serif'; x.fillText(numTxt, CX - (nm.actualBoundingBoxRight - nm.actualBoundingBoxLeft) / 2, y1);
    x.fillStyle = '#17283a'; x.font = '500 64px Georgia, serif'; x.fillText(wordTxt, CX - (wm.actualBoundingBoxRight - wm.actualBoundingBoxLeft) / 2, y2);
    x.font = '500 54px Georgia, serif';
    var lines = wrapLines(x, m.msg, W - 240); lines.forEach(function (l, i) { x.fillText(l, W / 2, 800 + i * 78); });
    x.font = '500 34px Georgia, serif'; x.fillStyle = '#5b6b7b'; x.fillText('Seedtime', W / 2, H - 90);
    c.toBlob(function (blob) {
      if (!blob) { toast('Could not make the image'); return; }
      var file = null;
      try { file = new File([blob], 'seedtime-milestone.png', { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: m.title }).catch(function () { /* cancelled */ });
      } else {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'seedtime-milestone.png'; document.body.appendChild(a); a.click(); a.remove(); toast('Image saved');
      }
    }, 'image/png');
  }

  function viewToday() {
    if (hidden(PATHS[state.path])) state.path = 'start';
    var p = PATHS[state.path];
    var s = streak();
    var nd = nextOpen(p);
    var h = '';
    if (justPrayed) {
      var jp = justPrayed;
      h += '<section class="card amen"><p class="eyebrow">Amen</p><h2>' + (jp.finished ? 'You finished ' + esc(jp.path) + '.' : jp.night ? 'Sleep well.' : 'Thank you for praying.') + '</h2>' +
        '<p class="read">' + (jp.finished ? 'A new flower joins your garden. ' : 'Your garden grew a little. ') + (jp.stageUp ? 'It is now ' + esc(jp.stage.toLowerCase()) + '. ' : '') + '</p>' +
        (lvlUp ? '<p class="levelup">Level ' + lvlUp.n + ': ' + esc(lvlUp.title) + '. Your garden is flourishing.</p>' : '') +
        (jp.pressedRef ? '<p class="pressed-line">Pressed in your book: ' + esc(jp.pressedRef) + '</p>' : '') +
        (jp.tomorrow ? '<div class="teaser"><p class="eyebrow">Up next</p><p class="teaser-title">' + esc(jp.tomorrow) + '</p>' + (state.anchor ? '<p class="muted small">' + anchorLine(true) + '</p>' : '') + '</div>' : '') +
        '<p class="muted small">It grows because you showed up. Grace upon grace.</p>' +
        (jp.milestone ? '<div class="milestone"><h3>' + esc(jp.milestone.title) + '</h3><p class="read">' + esc(jp.milestone.msg) + '</p><button class="btn ghost" id="msshare" type="button">Share this</button></div>' : '') + '</section>';
    }
    var amenH = h; h = '';
    var hero = '<section class="card hero"><div class="streak"><div class="num" aria-hidden="true">' + s + '</div>' +
      '<div><h2>' + (s === 1 ? '1 day streak' : s + ' day streak') + '</h2>' +
      '<p class="muted small">' + esc(p.name) + ': ' + doneCount(p) + ' of ' + p.days.length + ' days finished</p>' + (streakInfo().atRisk ? '<p class="muted small">You missed yesterday. Pray today and your streak keeps going.</p>' : '') + (function () { var g = s > 0 ? graceInfo() : null; return g ? '<p class="muted small">' + (g.ready ? 'A grace day is saved for you.' : 'Grace day used. Another returns in ' + g.days + (g.days === 1 ? ' day.' : ' days.')) + '</p>' : ''; })() + '</div></div><details class="daygrid"><summary>See all ' + p.days.length + ' days</summary>' + dots(p) + '</details></section>';
    if (allDone(p)) {
      h += '<section class="card"><p class="eyebrow">All done</p><h1>You finished ' + esc(p.name) + '</h1>' +
        '<p class="read">Thank you for praying along. Tell us what worked and what did not.</p>' +
        '<div class="row"><a class="btn" href="#plan">Share my results</a><a class="btn ghost" href="#paths">Choose a path</a></div></section>' + nextCard(p);
    } else if (nd !== null) {
      var d = getDay(p, nd);
      h += '<section class="card"><p class="eyebrow">' + (p.dated ? niceDate(d.date) + ' · ' : '') + 'Day ' + d.day + ' · about 5 minutes</p><h1>' + esc(d.title) + '</h1>' +
        '<p class="muted">' + esc(d.ref) + '</p>' + (state.anchor ? '<p class="anchor small">' + anchorLine(false) + '</p>' : '') +
        '<div class="row"><a class="btn" href="#' + p.id + '-' + d.day + '">Begin today’s prayer</a></div></section>';
    } else {
      // dated path with nothing open right now
      var first = p.days[0], lastD = p.days[p.days.length - 1];
      var msg;
      if (today() < first.date) msg = esc(p.name) + ' begins on ' + niceDate(first.date) + '. Day 1 opens then.';
      else if (today() > lastD.date) msg = esc(p.name) + ' has ended.';
      else msg = 'You are caught up. The next session opens tomorrow.';
      h += '<section class="card"><p class="eyebrow">' + esc(p.name) + '</p><h1>' + (today() < first.date ? 'Coming soon' : 'Come back tomorrow') + '</h1>' +
        '<p class="read">' + msg + '</p><div class="row"><a class="btn ghost" href="#list-' + p.id + '">See all days</a><a class="btn ghost" href="#paths">Choose a path</a></div></section>';
    }
    var gapN = lastPrayedGap(), wb = (gapN >= 3 && !justPrayed) ? '<section class="card"><p class="eyebrow">Welcome back</p><p class="read">No catching up needed. Begin with today, whenever you are ready.</p></section>' : '';
    return amenH + wb + groupCard() + h + recapCard() + hero + gardenCard() + questCard() + checkinCard() + weekCard() + peopleCard() + friendCard() + eveningCard(p);
  }

  function pathCard(p) {
    var id = p.id, active = state.path === id;
    var pct = Math.round(100 * doneCount(p) / p.days.length);
    var badge = active ? '<span class="badge">Following</span>' : (!isPaidPath(p) ? '<span class="badge soft">Free</span>' : (payOn() && !unlocked() ? '<span class="badge soft">Plan</span>' : ''));
    return '<section class="card"><div class="row spread"><h2>' + esc(p.name) + '</h2>' + badge + '</div>' +
      '<p class="muted small">' + esc(p.blurb) + '</p>' +
      '<div class="bar" role="img" aria-label="' + pct + ' percent done"><span style="width:' + pct + '%"></span></div>' +
      '<p class="muted small">' + doneCount(p) + ' of ' + p.days.length + ' days finished</p>' + (id === 'night' && !state.nightOn ? '<p class="muted small"><a href="#reminder">Offer it on Today in the evening</a></p>' : '') +
      '<div class="row"><button class="btn' + (active ? ' ghost' : '') + '" type="button" data-pick="' + id + '">' + (active ? 'Go to today' : 'Follow this path') + '</button>' +
      '<a class="btn ghost" href="#list-' + id + '">See all days</a></div></section>';
  }
  function viewPaths() {
    var seasons = [], any = [], coming = [];
    ORDER.forEach(function (id) {
      var p = PATHS[id];
      if (hidden(p)) return;
      if (!p.dated) any.push(p);
      else if (p.days[0].date > today()) coming.push(p);
      else seasons.push(p);
    });
    coming.sort(function (x, y) { return x.days[0].date < y.days[0].date ? -1 : 1; });
    var h = '<h1>Paths</h1><p class="muted">Pick the series you want to follow today.</p>';
    function group(title, note, list) {
      if (!list.length) return '';
      return '<h2 class="grp">' + title + '</h2>' + (note ? '<p class="muted small">' + note + '</p>' : '') + list.map(pathCard).join('');
    }
    h += group('Seasons', 'Paths tied to the church year. Each day opens on its date.', seasons);
    h += group('Any time', 'Start whenever you like and go at your own pace.', any);
    h += group('Coming up', 'These open soon. Each shows its start date.', coming);
    h += '<section class="card"><h2>Test mode</h2><p class="muted small">For testers and demos. Unlocks every day of every dated path so you can read ahead. Real users will not see this.</p>' +
      '<label class="check"><input type="checkbox" id="testmode"' + (state.testMode ? ' checked' : '') + '> Unlock all days</label></section>';
    return h;
  }

  function viewList(id) {
    var p = PATHS[id];
    if (!p || hidden(p)) return '<h1>Not found</h1><a class="btn" href="#paths">Paths</a>';
    var nd = nextOpen(p), offs = [0, 26, 44, 26];
    var h = '<h1>' + esc(p.name) + '</h1><p class="muted small">' + doneCount(p) + ' of ' + p.days.length + ' days finished</p><div class="map">';
    p.days.forEach(function (d, i) {
      var done = isDone(p, d.day), open = isOpen(p, d.day);
      var cls = 'node' + (done ? ' done' : '') + (!open ? ' locked' : '') + (d.day === nd ? ' next' : '');
      h += '<a class="' + cls + '" style="margin-left:' + offs[i % 4] + 'px" href="#' + p.id + '-' + d.day + '"><span class="n">' + (done ? '✓' : d.day) + '</span><span class="t"><span class="eyebrow">Day ' + d.day + (p.dated ? ' · ' + niceDate(d.date) : '') + '</span><strong>' +
        esc(d.title) + '</strong><span class="muted small">' + esc(d.ref) + '</span></span>' +
        (!open ? '<span class="badge soft">Locked</span>' : (!done && !hasAccess(p) ? '<span class="badge soft">Plan</span>' : '')) + '</a>';
    });
    return h + '</div>';
  }
  // "Also appears in": other places the same passage is used (exact match or overlapping verses).
  function parseRef(r) {
    var m = /^(.+?) (\d+)(?::(\d+)(?:-(\d+))?)?$/.exec(r);
    if (!m) return null;
    var v1 = m[3] ? +m[3] : 1, v2 = m[4] ? +m[4] : (m[3] ? +m[3] : 999);
    return { b: m[1], c: m[2], v1: v1, v2: v2 };
  }
  function alsoIn(p, d) {
    var a = parseRef(d.ref), out = [];
    ORDER.forEach(function (id) {
      var q = PATHS[id];
      if (!q || hidden(q)) return;
      (q.days || []).forEach(function (e) {
        if (id === p.id && e.day === d.day) return;
        var same = e.ref === d.ref, b = parseRef(e.ref);
        if (!same && a && b && a.b === b.b && a.c === b.c && a.v1 <= b.v2 && b.v1 <= a.v2) same = true;
        if (same) out.push({ id: id, name: q.name, day: e.day, title: e.title, ref: e.ref });
      });
    });
    return out;
  }
  function alsoCard(p, d) {
    var list = alsoIn(p, d);
    if (!list.length) return '';
    return '<section class="card"><p class="eyebrow">Also appears in</p><ul class="clean">' + list.map(function (x) {
      return '<li><a href="#' + x.id + '-' + x.day + '">' + esc(x.name) + ', day ' + x.day + ': ' + esc(x.title) + '</a>' + (x.ref !== d.ref ? ' <span class="muted small">(' + esc(x.ref) + ')</span>' : '') + '</li>';
    }).join('') + '</ul></section>';
  }
  function viewDay(id, n) {
    var p = PATHS[id];
    var d = p && !hidden(p) && getDay(p, n);
    if (!d) return '<h1>Day not found</h1><a class="btn" href="#paths">See paths</a>';
    if (!isOpen(p, n)) {
      return '<p class="eyebrow">' + esc(p.name) + ' · Day ' + d.day + '</p><h1>' + esc(d.title) + '</h1>' +
        '<section class="card"><p class="read">This day opens on ' + niceDate(d.date) + '. Each session unlocks on its own date so we pray through the season together.</p>' +
        '<div class="row"><a class="btn" href="#today">Back to today</a><a class="btn ghost" href="#list-' + id + '">See all days</a></div></section>';
    }
    if (!hasAccess(p)) {
      return '<p class="eyebrow">' + esc(p.name) + ' · Day ' + d.day + '</p><h1>' + esc(d.title) + '</h1>' + paywall(p);
    }
    var done = isDone(p, n);
    var note = state[p.noteKey][n] || '';
    return '<p class="eyebrow">' + esc(p.name) + ' · Day ' + d.day + ' of ' + p.days.length + (p.dated ? ' · ' + niceDate(d.date) : '') + '</p><h1>' + esc(d.title) + '</h1>' +
      '<div class="steps" id="steps" aria-hidden="true"><span data-st="read">Read</span><span data-st="pray">Pray</span><span data-st="reflect">Reflect</span></div>' +
      '<section class="card"><h2>Read</h2><p class="ref">' + esc(d.ref) + '</p>' + passage(p, n) +
      '<p class="muted small">World English Bible, British Edition (public domain). <a href="' + webLink(d.ref) + '" target="_blank" rel="noopener">Open on BibleGateway</a></p></section>' +
      '<section class="card"><p class="read">' + esc(d.leadIn) + '</p></section>' +
      alsoCard(p, d) +
      (d.pause ? '<section class="card pause"><h2>Pause</h2><p class="read">' + esc(d.pause) + '</p>' + breathMarkup(d.pause) + '</section>' : '') +
      '<section class="card"><h2>Pray</h2><p class="prayer">' + esc(d.prayer) + '</p>' +
      '<div class="row"><button class="btn ghost" id="listen" type="button">Listen</button><button class="btn ghost" id="shareverse" type="button">Share verse</button></div><div id="vpanel"></div></section>' +
      '<section class="card"><h2>Reflect</h2><p class="read">' + esc(d.reflect) + '</p>' +
      '<label for="note">Your note (stays on this device)</label>' +
      '<textarea id="note" placeholder="Optional">' + esc(note) + '</textarea></section>' +
      '<div class="row"><button class="btn" id="complete" type="button">' + (done ? 'Completed ✓' : 'Mark day complete') + '</button>' +
      '<a class="btn ghost" href="#today">Back</a></div>';
  }

  function pushSupported() {
    return !!(CFG.API_BASE && CFG.VAPID_PUBLIC_KEY && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
  }
  function viewReminder() {
    var note;
    if (pushSupported()) {
      note = '<p class="muted small" id="pushmsg">' + (state.pushOn ? 'Reminders are on for ' + esc([state.reminder, state.reminder2].filter(Boolean).join(' and ')) + '.' : 'Choose a time, save it, then turn the reminder on.') + '</p>' +
        '<div class="row">' + (state.pushOn ? '<button class="btn ghost" id="pushoff" type="button">Turn reminder off</button>' : '<button class="btn" id="pushon" type="button">Turn on daily reminder</button>') + '</div>';
    } else if (CFG.VAPID_PUBLIC_KEY) {
      note = '<p class="muted small">Daily reminders work once Seedtime is added to your home screen. On iPhone, tap Share, then Add to Home Screen, and open it from there.</p>';
    } else {
      note = '<p class="muted small">Real reminders come in a later version; for now this saves your choice so we know what time suits you.</p>';
    }
    return '<h1>Daily reminder</h1><section class="card"><p class="read">Pick a time that fits your day.</p>' +
      '<label for="rtime">Reminder time</label><input type="time" id="rtime" value="' + esc(state.reminder) + '">' +
      '<div class="row"><button class="btn" id="rsave" type="button">Save time</button></div>' +
      '<label for="rtime2">Evening reminder (optional)</label><input type="time" id="rtime2" value="' + esc(state.reminder2) + '">' +
      '<p class="muted small" id="rstatus">' + (state.reminder ? 'Saved: ' + esc(state.reminder) : 'Nothing saved yet.') + (state.reminder2 ? ' · Evening: ' + esc(state.reminder2) : '') + '</p>' + note + '</section>' +
      '<section class="card"><h2>My cue</h2><p class="read">Attach prayer to something you already do. Pick one, or write your own.</p><div class="chips" id="achips">' + ANCHORS.map(function (a) { return '<button class="chip' + (state.anchor === a ? ' on' : '') + '" type="button" data-an="' + esc(a) + '">' + esc(a) + '</button>'; }).join('') + '</div><label for="anchor">Or your own</label><input type="text" id="anchor" maxlength="40" placeholder="for example, I pour my tea" value="' + esc(state.anchor) + '"><p class="muted small">You will see it as a gentle line, like “After my morning coffee, a quiet minute.” Clear the box to remove it.</p></section>' +
      '<section class="card"><h2>Feel and sound</h2><p class="read">Small touches that make each moment feel good. Turn any of them off.</p>' +
      '<label class="check"><input type="checkbox" id="haptics"' + (state.haptics !== false ? ' checked' : '') + '> Gentle vibration on taps (where your phone allows it)</label>' + (firefoxAndroid() ? '<p class="muted small">Firefox on Android does not allow websites to vibrate. Chrome does.</p>' : '') +
      '<label class="check"><input type="checkbox" id="sounds"' + (state.sounds ? ' checked' : '') + '> Soft chimes</label></section>' +
      '<section class="card"><h2>Night Prayer</h2><p class="read">A short prayer to end your day. It is never automatic. If you turn this on, a quiet option appears on Today after the time you choose.</p>' +
      '<label class="check"><input type="checkbox" id="nighton"' + (state.nightOn ? ' checked' : '') + '> Offer Night Prayer on Today</label>' +
      '<label for="nightstart">Offer it from</label><input type="time" id="nightstart" value="' + esc(state.nightStart || '18:00') + '">' +
      '<p class="muted small">Works around your day. If you work nights or a late shift, set the time you finish. It stays available for ten hours after that. You can always find Night Prayer under Paths.</p></section>';
  }
  function b64ToBytes(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function syncPush() {
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(CFG.VAPID_PUBLIC_KEY) });
      });
    }).then(function (sub) {
      return api('/subscribe', { subscription: sub.toJSON(), time: state.reminder || '', time2: state.reminder2 || '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
    });
  }
  function enablePush() {
    var msg = document.getElementById('pushmsg');
    if (!state.reminder && !state.reminder2) { msg.textContent = 'Pick a time and tap Save time first.'; return; }
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error('denied');
      return syncPush();
    }).then(function () { state.pushOn = true; save(); toast('Reminder on'); route(); })
      .catch(function (e) { msg.textContent = e.message === 'denied' ? 'Notifications are blocked. Allow them for Seedtime in your phone settings, then try again.' : 'Could not turn on the reminder. Please try again.'; });
  }
  function disablePush() {
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        if (!s) return;
        var ep = s.endpoint;
        return s.unsubscribe().then(function () { return api('/unsubscribe', { endpoint: ep }); });
      });
    }).catch(function () { /* ignore */ }).then(function () { state.pushOn = false; save(); toast('Reminder off'); route(); });
  }

  function resultsText() {
    var lines = [
      'Seedtime test results',
      'Start here: ' + doneCount(PATHS.start) + ' of ' + PATHS.start.days.length + ' days finished',
      'Lent: ' + doneCount(PATHS.lent) + ' of ' + PATHS.lent.days.length + ' days finished',
      'Easter: ' + doneCount(PATHS.easter) + ' of ' + PATHS.easter.days.length + ' days finished',
      'Eastertide: ' + doneCount(PATHS.eastertide) + ' of ' + PATHS.eastertide.days.length + ' days finished',
      'Advent: ' + doneCount(PATHS.advent) + ' of ' + PATHS.advent.days.length + ' days finished',
      'Christmastide: ' + doneCount(PATHS.christmas) + ' of ' + PATHS.christmas.days.length + ' days finished',
      'Stillness: ' + doneCount(PATHS.still) + ' of ' + PATHS.still.days.length + ' days finished',
      'Abiding: ' + doneCount(PATHS.abide) + ' of ' + PATHS.abide.days.length + ' days finished',
      'Wholeness: ' + doneCount(PATHS.whole) + ' of ' + PATHS.whole.days.length + ' days finished',
      'Sermon on the Mount: ' + doneCount(PATHS.sermon) + ' of ' + PATHS.sermon.days.length + ' days finished',
      'Fruit of the Spirit: ' + doneCount(PATHS.fruit) + ' of ' + PATHS.fruit.days.length + ' days finished',
      'The Lord’s Prayer: ' + doneCount(PATHS.lords) + ' of ' + PATHS.lords.days.length + ' days finished',
      'Means of Grace: ' + doneCount(PATHS.grace) + ' of ' + PATHS.grace.days.length + ' days finished',
      'Psalms: ' + doneCount(PATHS.psalms) + ' of ' + PATHS.psalms.days.length + ' days finished',
      'Night Prayer: ' + doneCount(PATHS.night) + ' of ' + PATHS.night.days.length + ' days finished',
      'Praying for Our Country: ' + doneCount(PATHS.country) + ' of ' + PATHS.country.days.length + ' days finished',
      'Current streak: ' + streak(),
      'Reminder time: ' + (state.reminder || 'not set'),
      'Evening reminder: ' + (state.reminder2 || 'not set'),
      'Price shown: ' + money(state.price) + '/year',
      'Tapped free trial: ' + (state.trialTap ? 'yes' : 'no'),
      'Interested in church plan: ' + (state.churchInterest ? 'yes' : 'no')
    ];
    ORDER.forEach(function (id) {
      var p = PATHS[id], nm = state[p.noteKey];
      var ks = Object.keys(nm).filter(function (k) { return nm[k]; });
      if (ks.length) {
        lines.push('Notes (' + p.name + '):');
        ks.forEach(function (k) { lines.push('  Day ' + k + ': ' + nm[k]); });
      }
    });
    return lines.join('\n');
  }

  function resultsCard() {
    return '<section class="card"><h2>Share how it went</h2><p class="muted small">Copy this summary and send it to me.</p>' +
      '<textarea id="results" readonly>' + esc(resultsText()) + '</textarea>' +
      '<div class="row"><button class="btn ghost" id="copy" type="button">Copy my test results</button></div></section>';
  }
  function viewPlan() {
    if (payOn()) {
      var box;
      if (unlocked()) {
        box = '<section class="card"><p class="eyebrow">Seedtime</p><h2>You are unlocked</h2><p class="read">Thank you. Every path is open through ' + niceDate(isoOf(state.unlock.exp)) + (state.unlock.free ? ' with your access code.' : ', and it renews with your plan.') + '</p>' + (state.unlock.sid && !state.unlock.free ? '<p class="muted small">Using another phone? Copy your unlock link and open it there. Keep it private, since anyone with it can unlock.</p><div class="row"><button class="btn ghost" type="button" id="copyunlock">Copy my unlock link</button></div>' : '') + (!state.unlock.free && CFG.PORTAL_URL ? '<div class="row"><a class="btn ghost" href="' + esc(CFG.PORTAL_URL) + '" target="_blank" rel="noopener">Manage or cancel my plan</a></div>' : '') + '</section>';
      } else {
        box = '<section class="card"><p class="eyebrow">Seedtime</p><h2>Every path, every season</h2>' +
          '<ul class="clean"><li>A new 5-minute prayer session every day</li><li>Seasonal paths like Lent and Advent</li><li>Lent, Advent, Christmastide and Eastertide</li><li>Everything else stays free: Start here, Easter, Stillness, Abiding, Wholeness, the Sermon on the Mount, Fruit of the Spirit, the Lord’s Prayer, Means of Grace, Psalms and Praying for Our Country</li></ul>' + planButtons() + '</section>' + codeBox();
      }
      return '<h1>Plan</h1>' + box + resultsCard();
    }
    return '<h1>Plan</h1>' +
      '<section class="card"><p class="eyebrow">Seedtime</p><div class="price">' + money(state.price) + '<span class="muted small"> / year</span></div>' +
      '<ul class="clean"><li>A new 5-minute prayer session every day</li><li>Seasonal paths like Lent and Advent</li><li>Audio for every session</li><li>Streaks and reminders</li></ul>' +
      '<div class="row"><button class="btn" id="trial" type="button">Start 7-day free trial</button></div>' +
      '<p class="muted small" id="trialmsg">' + (state.trialTap ? 'Thanks. Payments are not live yet, and you have not been charged.' : 'Test version: no payment is taken.') + '</p></section>' +
      '<section class="card"><h2>Share how it went</h2><p class="muted small">Copy this summary and send it to me.</p>' +
      '<textarea id="results" readonly>' + esc(resultsText()) + '</textarea>' +
      '<div class="row"><button class="btn ghost" id="copy" type="button">Copy my test results</button></div></section>';
  }

  // ---------- journal: every note you have written, on this phone ----------
  function allNotes() {
    var out = [];
    ORDER.forEach(function (id) {
      var p = PATHS[id], nm = state[p.noteKey] || {}, dm = doneMap(p);
      Object.keys(nm).forEach(function (k) {
        var t = String(nm[k] || '').trim();
        if (!t) return;
        var d = getDay(p, +k);
        out.push({ id: id, name: p.name, n: +k, date: dm[k] || '', title: d ? d.title : '', ref: d ? d.ref : '', text: t });
      });
    });
    out.sort(function (a, b) { return a.date === b.date ? (a.id < b.id ? -1 : 1) : (a.date < b.date ? 1 : -1); });
    return out;
  }
  function journalText() {
    return allNotes().map(function (x) { return (x.date ? niceDate(x.date) + ' · ' : '') + x.name + ', day ' + x.n + (x.ref ? ' (' + x.ref + ')' : '') + '\n' + x.text; }).join('\n\n');
  }
  function viewJournal() {
    var l = allNotes();
    if (!l.length) return '<h1>My notes</h1><section class="card"><p class="read">When you write a note on a day, it appears here. Notes stay on your phone.</p><div class="row"><a class="btn ghost" href="#today">Back to Today</a></div></section>';
    return '<h1>My notes</h1><p class="muted small">' + l.length + (l.length === 1 ? ' note' : ' notes') + ', kept on this phone only.</p>' +
      '<label for="jq">Search your notes</label><input type="text" id="jq" placeholder="A word or a name">' +
      '<div class="row"><button class="btn ghost" id="jcopy" type="button">Copy all notes</button></div>' +
      '<div id="jlist">' + l.map(function (x) {
        return '<section class="card jn" data-q="' + esc((x.text + ' ' + x.title + ' ' + x.ref + ' ' + x.name).toLowerCase()) + '"><p class="eyebrow">' + (x.date ? esc(niceDate(x.date)) + ' · ' : '') + esc(x.name) + ', day ' + x.n + '</p>' +
          '<p class="muted small">' + esc(x.title) + (x.ref ? ' · ' + esc(x.ref) : '') + '</p><p class="read" style="white-space:pre-wrap">' + esc(x.text) + '</p>' +
          '<p class="small"><a href="#' + x.id + '-' + x.n + '">Open this day</a></p></section>';
      }).join('') + '</div><p class="muted small" id="jnone" hidden>No notes match.</p>';
  }

  // ---------- pray together: a shared path by link, no accounts, nothing sent to a server ----------
  function encodeJoin(o) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeJoin(code) {
    try {
      var b = code.replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
      var o = JSON.parse(decodeURIComponent(escape(atob(b))));
      if (!o || typeof o.p !== 'string' || ORDER.indexOf(o.p) < 0 || hidden(PATHS[o.p])) return null;
      var c = String(o.c || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60);
      if (!c) return null;
      var s = /^\d{4}-\d{2}-\d{2}$/.test(o.s || '') ? o.s : '';
      return { p: o.p, c: c, s: s, n: String(o.n || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 400) };
    } catch (e) { return null; }
  }
  function groupCard() {
    var g = state.group;
    if (!g || typeof g.p !== 'string' || ORDER.indexOf(g.p) < 0 || hidden(PATHS[g.p])) return '';
    var p = PATHS[g.p], line = '';
    if (!p.dated && g.s) {
      var n = dayNum(today()) - dayNum(g.s) + 1;
      line = n < 1 ? esc(g.c) + ' begins on ' + esc(niceDate(g.s)) + '.' : 'Your church is on day ' + Math.min(n, p.days.length) + ' of ' + p.days.length + '. Go at your own pace.';
    } else line = 'Following ' + esc(p.name) + ' together.';
    return '<section class="card"><p class="eyebrow">Praying with ' + esc(g.c) + '</p><p class="muted small">' + line + '</p>' +
      (g.n ? '<p class="read" style="white-space:pre-wrap">' + esc(g.n) + '</p>' : '') +
      '<p class="small"><button class="btn ghost" id="leavegrp" type="button">Leave this group</button></p></section>';
  }
  function viewJoin(code) {
    var g = decodeJoin(code);
    if (!g) return '<h1>Join a group</h1><section class="card"><p class="read">That link did not work. Ask your pastor to send it again.</p><div class="row"><a class="btn ghost" href="#today">Go to Today</a></div></section>';
    var p = PATHS[g.p];
    return '<h1>Pray together</h1><section class="card"><p class="eyebrow">' + esc(g.c) + '</p><h2>' + esc(p.name) + '</h2><p class="muted small">' + esc(p.blurb) + '</p>' +
      (g.n ? '<p class="read" style="white-space:pre-wrap">' + esc(g.n) + '</p>' : '') +
      '<p class="muted small">Joining only sets your path on this phone. Nothing about you is sent to your church or to us.' + (isPaidPath(p) ? ' ' + esc(p.name) + ' is part of the yearly plan.' : ' It is free.') + '</p>' +
      '<div class="row"><button class="btn" id="joinbtn" type="button" data-code="' + esc(code) + '">Join ' + esc(g.c) + '</button><a class="btn ghost" href="#today">Not now</a></div></section>';
  }
  function kitCopy(g, link) {
    var p = PATHS[g.p], when = p.dated ? 'starting ' + niceDate(p.days[0].date) : (g.s ? 'starting ' + niceDate(g.s) : 'starting now');
    var tail = isPaidPath(p) ? ' ' + p.name + ' is part of Seedtime’s yearly plan. Many other paths are free.' : ' It is free.';
    var bulletin = 'Pray with us. ' + g.c + ' is praying "' + p.name + '" together, ' + when + '. Seedtime gives you one short reading, one prayer and one question each day, about five minutes, on your phone. No account and no ads.' + tail + ' Open this link on your phone to join: ' + link;
    var announce = 'Friends,\n\n' + (g.n ? g.n + '\n\n' : '') + 'We are praying "' + p.name + '" together, ' + when + '. Each day takes about five minutes: a reading, a short prayer and a question to carry through the day. It follows the church year, and your progress and notes stay on your own phone.\n\nTo join, open this link on your phone:\n' + link + '\n\n' + 'If you miss a day, nothing is lost. Pick up where you left off, and we will keep praying for one another.' + tail;
    return { bulletin: bulletin, announce: announce };
  }
  function viewChurch() {
    var note = state.churchNote || 'Friends, this Lent we are praying the same passage each day. Read it, pray it, and let us hold one another up.';
    var opts = ORDER.filter(function (id) { return !hidden(PATHS[id]); }).map(function (id) { return '<option value="' + id + '"' + (id === 'lent' ? ' selected' : '') + '>' + esc(PATHS[id].name) + '</option>'; }).join('');
    return '<h1>For churches</h1>' +
      '<section class="card"><h2>Pray together</h2><p class="read">Pick a path, add your church’s name, and get a link and ready-made words for your bulletin and announcements. When members open the link, their app is set to the same path. There are no accounts, and nothing about them is sent to you or to us.</p>' +
      '<label for="ckname">Church name</label><input type="text" id="ckname" maxlength="60" placeholder="First Methodist Church">' +
      '<label for="ckpath">Path</label><select id="ckpath">' + opts + '</select>' +
      '<div id="ckstartwrap" hidden><label for="ckstart">Start date</label><input type="date" id="ckstart"><p class="muted small">Any-time paths begin when you say. Members see which day your church is on, and can go at their own pace.</p></div>' +
      '<label for="cknote">A note from your pastor (optional)</label><textarea id="cknote" maxlength="400" placeholder="Friends, this Lent we are praying the same passage each day."></textarea>' +
      '<div class="row"><button class="btn" id="ckmake" type="button">Make my link</button></div><div id="ckout"></div></section>' +
      '<section class="card"><p class="note">Still being designed</p><p class="read">Shared goals and group totals need an account system, which Seedtime does not have yet. The two cards below are samples with made-up numbers, to show the idea. We would like your church’s input.</p></section>' +
      '<section class="card"><h2>Our Lent challenge together</h2><p class="muted small">A shared goal, shown as one total with no names.</p>' +
      '<div class="bar" role="img" aria-label="68 percent of the goal"><span style="width:68%"></span></div>' +
      '<p class="read"><strong>1,360 of 2,000</strong> sessions prayed together so far.</p>' +
      '<p class="muted small">Sample numbers.</p></section>' +
      '<section class="card"><h2>Fair for every size</h2><p class="muted small">Goals are set per member, so a church of 40 and a church of 400 each aim for the same thing: about the same number of sessions per person. Small congregations can always keep up.</p>' +
      '<div class="list"><div class="item"><span class="t"><strong>Grace Methodist (42 members)</strong><span class="muted small">31 sessions per member</span></span></div>' +
      '<div class="item"><span class="t"><strong>First Church (380 members)</strong><span class="muted small">29 sessions per member</span></span></div></div>' +
      '<p class="muted small">Sample numbers. Every church opts in, and only group totals are shown. Individuals are never ranked.</p></section>' +
      '<section class="card"><h2>What a church gets</h2><ul class="clean"><li>One shared path for the whole congregation, such as Lent together</li><li>Pastor’s notes on any day</li><li>Group totals and a shared goal, with no personal details</li><li>Optional badges and milestones, which you switch on or leave off</li></ul>' +
      '<div class="row"><button class="btn" id="church" type="button">' + (state.churchInterest ? 'Interest noted ✓' : 'I’d like this for my church') + '</button></div></section>';
  }

  // ---------- routing ----------
  // ---------- breathing timer (Pause card): one breath, 4 seconds in and 4 seconds out ----------
  var breathTimer = null, breathOverlay = null;
  function breathParts(text) {
    var m = /Breathe in:\s*[“"]([^”"]*)[”"]\s*Breathe out:\s*[“"]([^”"]*)[”"]/.exec(text || '');
    return m ? { inn: m[1], out: m[2] } : null;
  }
  function breathMarkup(text) {
    if (!breathParts(text)) return '';
    return '<div class="breath"><p class="bcue" id="bcue" aria-live="polite"></p>' +
      '<div class="row"><button class="btn breathbtn" type="button" id="breathe"><span aria-hidden="true">&#9675;</span> Tap to take one slow breath</button></div></div>';
  }
  function endBreath(msg) {
    if (breathTimer) { clearInterval(breathTimer); breathTimer = null; }
    var o = breathOverlay; breathOverlay = null;
    if (o) { o.classList.remove('on'); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 700); }
    document.removeEventListener('keydown', breathKey);
    var c = document.getElementById('bcue');
    if (c) c.textContent = msg || '';
  }
  function breathKey(e) { if (e.key === 'Escape') endBreath('Stopped. Try again any time.'); }
  function startBreath(text) {
    var parts = breathParts(text);
    if (!parts || breathTimer) return;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cue, phrase, ov = null, tick = 0;
    if (!calm) {
      ov = document.createElement('div');
      ov.className = 'breathscreen dark';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Breathing');
      ov.innerHTML = '<div class="bbox"><p class="bcue2" id="bcue2" aria-live="polite"></p><p class="bphrase2" id="bphrase2"></p>' +
        '<button class="btn ghost" type="button" id="bstop">Stop</button></div>';
      document.body.appendChild(ov);
      breathOverlay = ov;
      cue = ov.querySelector('#bcue2'); phrase = ov.querySelector('#bphrase2');
      ov.querySelector('#bstop').addEventListener('click', function () { endBreath('Stopped. Try again any time.'); });
      document.addEventListener('keydown', breathKey);
      void ov.offsetWidth; ov.classList.add('on');
    } else {
      cue = document.getElementById('bcue'); phrase = { textContent: '' };
    }
    function show() {
      var inPhase = tick < 4;
      cue.textContent = inPhase ? 'Breathe in' : 'Breathe out';
      phrase.textContent = inPhase ? parts.inn : parts.out;
      if (ov) {
        if (inPhase) { ov.classList.remove('dark'); ov.classList.add('bright'); }
        else { ov.classList.remove('bright'); ov.classList.add('dark'); }
      }
    }
    // start dark, then brighten to white over the first four seconds
    setTimeout(function () { if (breathTimer) show(); }, 30);
    breathTimer = setInterval(function () {
      tick++;
      if (tick >= 8) { endBreath('Rest here a moment. Amen.'); return; }
      show();
    }, 1000);
  }

  function route() {
    if (breathTimer || breathOverlay) endBreath('');
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* no audio */ }
    var hash = (location.hash || '#today').slice(1);
    if (hash !== 'today') { justPrayed = null; lvlUp = null; placing = null; }
    if (hash === 'today' && !state.welcomed && totalPrayers() === 0) { hash = 'welcome'; history.replaceState(null, '', '#welcome'); }
    var html, active = 'today', m;
    if ((m = new RegExp('^(' + PATHRE + ')-(\\d+)$').exec(hash))) { html = viewDay(m[1], +m[2]); active = 'paths'; }
    else if ((m = /^day-(\d+)$/.exec(hash))) { hash = 'start-' + m[1]; html = viewDay('start', +m[1]); active = 'paths'; }
    else if ((m = new RegExp('^list-(' + PATHRE + ')$').exec(hash))) { html = viewList(m[1]); active = 'paths'; }
    else if (hash === 'days') { html = viewList(state.path); active = 'paths'; }
    else if (hash === 'paths') { html = viewPaths(); active = 'paths'; }
    else if (/^unlock-cs_[A-Za-z0-9_]+$/.test(hash)) { html = '<h1>Confirming your payment</h1><section class="card"><p class="read" id="unlockmsg">One moment while we confirm your payment.</p></section>'; active = 'plan'; }
    else if (hash === 'journal') { html = viewJournal(); active = 'today'; }
    else if ((m = /^join=(.*)$/.exec(hash))) { html = viewJoin(m[1]); active = 'church'; }
    else if (hash === 'welcome') { html = viewWelcome(); active = 'today'; }
    else if (hash === 'backup') { html = viewBackup(); active = 'today'; }
    else if (hash === 'people') { html = viewPeople(); active = 'people'; }
    else if (hash === 'reminder') { html = viewReminder(); active = 'reminder'; }
    else if (hash === 'plan') { html = viewPlan(); active = 'plan'; }
    else if (hash === 'church') { html = viewChurch(); active = 'church'; }
    else { html = viewToday(); }
    app.innerHTML = html;
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    wire(hash);
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  function on(id, ev, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(ev, fn);
  }

  function wire(hash) {
    var um = /^unlock-(cs_[A-Za-z0-9_]+)$/.exec(hash);
    if (um) {
      api('/verify?session_id=' + um[1]).then(function (d) {
        state.unlock = { token: d.token, exp: d.exp, sid: um[1] }; state.welcomed = true; save(); toast('Unlocked. Thank you!'); location.hash = '#today';
      }).catch(function () {
        var el = document.getElementById('unlockmsg');
        if (el) el.innerHTML = 'We could not confirm that payment yet. If you were charged, wait a minute and <a href="#' + hash + '">try again</a>, or contact us and we will sort it out.';
      });
    }
    document.querySelectorAll('[data-plan]').forEach(function (b) {
      b.addEventListener('click', function () {
        var msg = document.getElementById('paymsg');
        if (msg) msg.textContent = 'Opening secure checkout…';
        api('/checkout', { plan: b.getAttribute('data-plan') }).then(function (d) { location.href = d.url; })
          .catch(function () { if (msg) msg.textContent = 'Could not open checkout. Please try again in a moment.'; });
      });
    });
    on('redeem', 'click', function () {
      var msg = document.getElementById('codemsg');
      api('/redeem', { code: document.getElementById('code').value }).then(function (d) {
        state.unlock = { token: d.token, exp: d.exp, free: true }; save(); toast('Code accepted'); route();
      }).catch(function (e) { msg.textContent = e.status === 404 ? 'That code was not recognized.' : 'Could not check the code. Please try again.'; });
    });
    on('pushon', 'click', enablePush);
    on('pushoff', 'click', disablePush);
    var m = new RegExp('^(' + PATHRE + ')-(\\d+)$').exec(hash);
    if (m) {
      var p = PATHS[m[1]], n = +m[2], d = getDay(p, n);
      on('note', 'input', function (e) { state[p.noteKey][n] = e.target.value; save(); });
      watchSteps();
      on('breathe', 'click', function () { startBreath(d && d.pause); });
      on('complete', 'click', function (e) {
        if (!isDone(p, n)) {
          var cr = e.currentTarget.getBoundingClientRect(); burst(cr.left + cr.width / 2, cr.top, 22); sparkle(false); buzz([30, 50, 30, 50, 70]); surprise(); addXp(10);
          var before = stageOf(totalPrayers());
          doneMap(p)[n] = today();
          var dd = getDay(p, n), nx = p.days[n];
          state.pressed = state.pressed || [];
          if (dd && dd.ref && !state.pressed.some(function (x) { return x.r === dd.ref; })) state.pressed.push({ r: dd.ref, d: today() });
          justPrayed = { pressedRef: dd && dd.ref, tomorrow: nx ? nx.title : '', night: p.id === 'night', path: p.name, finished: allDone(p), stage: stageOf(totalPrayers()), stageUp: stageOf(totalPrayers()) !== before };
          var tot = totalPrayers(), ms = null; state.milestones = state.milestones || [];
          MILESTONES.forEach(function (m) { if (tot >= m[0] && state.milestones.indexOf(m[0]) < 0) { state.milestones.push(m[0]); ms = m; } });
          justPrayed.milestone = ms ? { n: ms[0], title: ms[1], msg: ms[2] } : null;
          save();
          ping('day_done', p.id);
          toast('Day ' + n + ' complete');
        }
        location.hash = '#today';
        route();
        if (justPrayed) showAmen(justPrayed);
      });
      on('shareverse', 'click', function () {
        var box = document.getElementById('vpanel'), rows = p.scripture[n] || [];
        if (!box || !rows.length) return;
        if (box.innerHTML) { box.innerHTML = ''; return; }
        box.innerHTML = '<p class="muted small">Pick the verse to start from:</p><div class="vlist">' + rows.map(function (r, i) {
          return '<label class="vopt"><input type="radio" name="vs" value="' + i + '"' + (i === 0 ? ' checked' : '') + '> <span><sup>' + r[0] + '</sup> ' + esc(r[1].length > 70 ? r[1].slice(0, 70) + '…' : r[1]) + '</span></label>';
        }).join('') + '</div><div class="row"><button class="btn" id="vmake" type="button">Make image</button></div>';
        on('vmake', 'click', function () {
          var sel = box.querySelector('input[name=vs]:checked');
          shareVerse(p, n, sel ? +sel.value : 0);
        });
      });
      on('listen', 'click', function () {
        var btn = document.getElementById('listen');
        if (!('speechSynthesis' in window) || !d) { toast('Audio is not available on this device'); return; }
        var ss = window.speechSynthesis;
        if (ss.speaking || ss.pending) { ss.cancel(); btn.textContent = 'Listen'; return; }
        var rows = p.scripture[n] || [];
        var text = d.ref + '. ' + rows.map(function (r) { return r[1]; }).join(' ').replace(/\s+/g, ' ') + ' ... Let us pray. ' + d.prayer;
        var chunks = text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [text];
        btn.textContent = 'Stop';
        chunks.forEach(function (c, k) {
          var u = new SpeechSynthesisUtterance(c.trim()); u.rate = 0.9;
          if (k === chunks.length - 1) { u.onend = u.onerror = function () { btn.textContent = 'Listen'; }; }
          ss.speak(u);
        });
      });
    }
    document.querySelectorAll('[data-goal]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-goal'), g = GOALS.filter(function (x) { return x.k === k; })[0];
        state.goal = k; state.path = g.p === '*season' ? seasonPath() : g.p; if (k === 'night') state.nightOn = true; save(); route();
      });
    });
    on('begin', 'click', function () {
      state.welcomed = true; save();
      var bp = PATHS[state.path], bn = bp ? nextOpen(bp) : null;
      location.hash = (bn !== null && bp && hasAccess(bp)) ? '#' + bp.id + '-' + bn : '#today'; route();
    });
    document.querySelectorAll('[data-rt]').forEach(function (b) {
      b.addEventListener('click', function () {
        var inp = document.getElementById('rtime'), sv = document.getElementById('rsave');
        if (inp) inp.value = b.getAttribute('data-rt');
        if (sv) sv.click();
      });
    });
    if (hash === 'backup') {
      var bk = document.getElementById('bkcode'); if (bk) bk.value = makeBackup();
      on('bkcopy', 'click', function () { copyText(makeBackup(), document.getElementById('bkcode')); });
      on('bkdl', 'click', function () {
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([makeBackup()], { type: 'text/plain' })); a.download = 'seedtime-backup.txt'; document.body.appendChild(a); a.click(); a.remove();
      });
      on('bkrestore', 'click', function () {
        var msg = document.getElementById('bkmsg');
        try { restoreBackup(document.getElementById('bkin').value); toast('Restored'); location.hash = '#today'; route(); }
        catch (e) { if (msg) msg.textContent = e.message || 'That backup could not be read.'; }
      });
    }
    on('padd', 'click', function () {
      var nm = (document.getElementById('pname').value || '').trim();
      if (!nm) { toast('Add a name first'); return; }
      state.people = state.people || [];
      state.people.push({ id: String(Date.now()), name: nm.slice(0, 60), note: (document.getElementById('pnote').value || '').trim().slice(0, 120) });
      save(); route();
    });
    document.querySelectorAll('[data-prem]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-prem'); state.people = (state.people || []).filter(function (x) { return x.id !== id; }); save(); route();
      });
    });
    on('pnext', 'click', function () { state.peopleShift = (state.peopleShift || 0) + 1; save(); route(); });
    on('pprayed', 'click', function (e) {
      var id = e.currentTarget.getAttribute('data-pid'), who = (state.people || []).filter(function (x) { return x.id === id; })[0];
      state.prayedFor = state.prayedFor || {}; var a = state.prayedFor[today()] = state.prayedFor[today()] || [];
      if (a.indexOf(id) < 0) { a.push(id); addXp(2); }
      save(); toast(who ? 'Thank you for holding ' + who.name + ' in prayer' : 'Thank you for praying'); route();
    });
    document.querySelectorAll('[data-pans]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-pans');
        (state.people || []).forEach(function (x) { if (x.id === id) x.answered = today(); });
        save(); toast('Thanks be to God'); route();
      });
    });
    document.querySelectorAll('[data-pback]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-pback');
        (state.people || []).forEach(function (x) { if (x.id === id) delete x.answered; });
        save(); route();
      });
    });
    on('water', 'click', function (e) {
      if (state.watered === today()) return;
      var r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 8); chime(700); buzz([30, 40, 30]);
      state.watered = today(); state.waterCount = (state.waterCount || 0) + 1; addXp(3); save();
      toast(encourage()); rainNow = true; route(); rainNow = false;
    });
    if (hash === 'welcome' && welcomeFirst) { welcomeFirst = false; showWelcomeFlow(); }
    if (hash === 'today' && justPrayed) { var appEl = document.getElementById('app'); if (appEl) appEl.classList.add('celebrate'); if (justPrayed.milestone) { burst(window.innerWidth / 2, 160, 26); sparkle(true); } } else { var ap2 = document.getElementById('app'); if (ap2) ap2.classList.remove('celebrate'); }
    on('recapok', 'click', function () { var r = recapInfo(); if (r) { state.recapSeen = r.key; save(); } route(); });
    on('msshare', 'click', function () { if (justPrayed && justPrayed.milestone) shareMilestone(justPrayed.milestone); });
    document.querySelectorAll('[data-mood]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-mood');
        state.mood = k ? { k: k, date: today() } : null;
        if (k) { state.moodLog = (state.moodLog || []).filter(function (e) { return e.d !== today(); }); state.moodLog.push({ d: today(), k: k }); if (state.moodLog.length > 400) state.moodLog = state.moodLog.slice(-400); }
        save(); route();
        if (k) { var mm = MOODS.filter(function (x) { return x.k === k; })[0]; if (mm) showMoodAmen(mm); }
      });
    });
    document.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.path = b.getAttribute('data-pick');
        save();
        location.hash = '#today';
        route();
      });
    });
    on('copyunlock', 'click', function () {
      if (state.unlock && state.unlock.sid) copyText(location.origin + location.pathname + '#unlock-' + state.unlock.sid);
    });
    on('testmode', 'change', function (e) {
      state.testMode = e.target.checked;
      if (!state.testMode && state.path === 'eastertide') state.path = 'start';
      save();
      toast(state.testMode ? 'Test mode on' : 'Test mode off');
      route();
    });
    document.querySelectorAll('[data-place]').forEach(function (b) { b.addEventListener('click', function () { placing = b.getAttribute('data-place'); toast('Tap the garden where you want it'); route(); var sv = document.querySelector('svg.garden'); if (sv && sv.scrollIntoView) sv.scrollIntoView({ block: 'center' }); }); });
    document.querySelectorAll('[data-away]').forEach(function (b) { b.addEventListener('click', function () { delete state.placed[b.getAttribute('data-away')]; save(); toast('Put away. It stays yours.'); route(); }); });
    on('placecancel', 'click', function () { placing = null; route(); });
    var gsv = document.querySelector('svg.garden');
    if (gsv && placing) gsv.addEventListener('click', function (e) {
      var r = gsv.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / r.width * 300), y = Math.round((e.clientY - r.top) / r.height * 156);
      x = Math.max(16, Math.min(284, x)); y = Math.max(70, Math.min(150, y));
      state.placed = state.placed || {}; state.placed[placing] = { x: x, y: y }; placing = null; save(); sparkle(false); buzz(10); toast('Placed'); route();
    });
    on('careok', 'click', function () { state.careSeen = today(); save(); route(); });
    on('moodclear', 'click', function (e) {
      var b = e.currentTarget;
      if (b.getAttribute('data-sure') !== '1') { b.setAttribute('data-sure', '1'); b.textContent = 'Tap again to clear it for good'; setTimeout(function () { if (b.parentNode) { b.setAttribute('data-sure', '0'); b.textContent = 'Clear my mood history'; } }, 4000); return; }
      state.moodLog = []; state.mood = null; save(); toast('Mood history cleared'); route();
    });
    on('thanks', 'click', function () { state.thanks = today(); addXp(2); save(); toast('Thank you. That is a lovely thing to do.'); sparkle(false); buzz(10); route(); });
    on('chest', 'click', function (e) {
      if (state.chestDate === today()) return;
      state.chestDate = today(); state.decor = state.decor || [];
      var next = DECOR.filter(function (d) { return state.decor.indexOf(d[0]) < 0; })[0], msg;
      if (next) { state.decor.push(next[0]); state.placed = state.placed || {}; var sl = SLOTS[next[0]]; if (sl) state.placed[next[0]] = { x: sl[0], y: sl[1] }; msg = 'You found a ' + next[1].toLowerCase() + ' and it is already in your garden. Tap it in Garden treasures to move it.'; }
      else msg = BLESSINGS[(state.xp || 0) % BLESSINGS.length];
      addXp(5); save();
      var r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 26); sparkle(true); buzz([30, 40, 30, 40, 90]);
      toast(msg); route();
    });
    on('invite', 'click', function () { shareText('I am praying a little each day with Seedtime. Want to walk with me?'); });
    on('pfy', 'click', function () { shareText('Praying for you today.'); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-pk]'), function (b) { b.addEventListener('click', function () { var nm = document.getElementById('petname'); state.pet = { k: b.getAttribute('data-pk'), n: nm ? nm.value.trim().slice(0, 16) : '' }; save(); toast('Welcome to the garden'); sparkle(false); route(); }); });
    on('petchange', 'click', function () { state.pet = null; save(); route(); });
    on('anchor', 'input', function (e) { state.anchor = e.target.value.slice(0, 40); save(); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-an]'), function (b) { b.addEventListener('click', function () { state.anchor = b.getAttribute('data-an'); save(); var a = document.getElementById('anchor'); if (a) a.value = state.anchor; toast('Saved: after ' + state.anchor); }); });
    on('haptics', 'change', function (e) { state.haptics = e.target.checked; save(); buzz(80); });
    on('sounds', 'change', function (e) { state.sounds = e.target.checked; save(); chime(660); });
    on('nighton', 'change', function (e) { state.nightOn = e.target.checked; save(); toast(state.nightOn ? 'Night Prayer will be offered' : 'Night Prayer is off'); });
    on('nightstart', 'change', function (e) { if (e.target.value) { state.nightStart = e.target.value; save(); toast('Saved'); } });
    on('rsave', 'click', function () {
      state.reminder = document.getElementById('rtime').value;
      var e2 = document.getElementById('rtime2'); if (e2) state.reminder2 = e2.value;
      save();
      document.getElementById('rstatus').textContent = (state.reminder ? 'Saved: ' + state.reminder : 'Nothing saved yet.') + (state.reminder2 ? ' · Evening: ' + state.reminder2 : '');
      var pm = document.getElementById('pushmsg');
      if (state.pushOn && pushSupported() && (state.reminder || state.reminder2)) {
        if (pm) pm.textContent = 'Reminders are on for ' + [state.reminder, state.reminder2].filter(Boolean).join(' and ') + '.';
        syncPush().then(function () { toast('Saved. Reminder updated'); })
          .catch(function () { toast('Saved here, but the reminder could not be updated. Try again'); if (pm) pm.textContent = 'Saved on this device, but the reminder did not update. Tap Save time again.'; });
      } else { toast('Saved'); }
    });
    on('trial', 'click', function () {
      state.trialTap = true; save();
      document.getElementById('trialmsg').textContent = 'Thanks. Payments are not live yet, and you have not been charged.';
      document.getElementById('results').value = resultsText();
    });
    on('copy', 'click', function () {
      var ta = document.getElementById('results');
      copyText(ta.value, ta);
    });
    on('pnote', 'input', function (e) {
      state.churchNote = e.target.value; save();
      var pv = document.getElementById('pnotepreview');
      if (pv) pv.textContent = state.churchNote || 'Friends, this Lent we are praying the same passage each day. Read it, pray it, and let us hold one another up.';
    });
    on('jq', 'input', function (e) {
      var q = e.target.value.trim().toLowerCase(), shown = 0;
      document.querySelectorAll('.jn').forEach(function (c) { var ok = !q || c.getAttribute('data-q').indexOf(q) >= 0; c.hidden = !ok; if (ok) shown++; });
      var nn = document.getElementById('jnone'); if (nn) nn.hidden = shown > 0;
    });
    on('jcopy', 'click', function () { copyText(journalText(), null); });
    on('joinbtn', 'click', function (e) {
      var g = decodeJoin(e.target.getAttribute('data-code') || ''); if (!g) return;
      state.group = { p: g.p, c: g.c, s: g.s, n: g.n }; state.path = g.p; state.welcomed = true; save(); toast('Joined ' + g.c); location.hash = '#today'; route();
    });
    on('leavegrp', 'click', function () { state.group = null; save(); toast('Left the group'); route(); });
    function ckSync() {
      var pid = document.getElementById('ckpath').value, w = document.getElementById('ckstartwrap');
      if (w && PATHS[pid]) w.hidden = !!PATHS[pid].dated;
    }
    on('ckpath', 'change', ckSync);
    if (document.getElementById('ckpath')) ckSync();
    on('ckmake', 'click', function () {
      var name = document.getElementById('ckname').value.trim().slice(0, 60), out = document.getElementById('ckout');
      if (!name) { out.innerHTML = '<p class="muted small">Add your church’s name first.</p>'; return; }
      var pid = document.getElementById('ckpath').value, st = document.getElementById('ckstart').value || '';
      var o = { p: pid, c: name, s: PATHS[pid].dated ? '' : st, n: document.getElementById('cknote').value.trim().slice(0, 400) };
      var link = location.origin + location.pathname + '#join=' + encodeJoin(o), g = decodeJoin(encodeJoin(o)), k = kitCopy(g, link);
      function box(id, label, txt, rows) { return '<label for="' + id + '">' + label + '</label><textarea id="' + id + '" readonly rows="' + rows + '">' + esc(txt) + '</textarea><div class="row"><button class="btn ghost" type="button" data-kc="' + id + '">Copy</button></div>'; }
      out.innerHTML = '<h3>Your kit</h3>' + box('kclink', 'Link to share', link, 5) + box('kcbul', 'For the bulletin or a slide', k.bulletin, 9) + box('kcann', 'For an email or announcement', k.announce, 16) +
        '<p class="muted small">Test the link on your own phone first. A QR code is not included yet. You can paste the link into any free QR code maker.</p>';
      out.querySelectorAll('[data-kc]').forEach(function (b) { b.addEventListener('click', function () { var ta = document.getElementById(b.getAttribute('data-kc')); copyText(ta.value, ta); }); });
    });
    on('church', 'click', function () {
      state.churchInterest = true; save();
      document.getElementById('church').textContent = 'Interest noted ✓';
      toast('Noted');
    });
  }

  // installable app: only where service workers exist (the real site, not preview sandboxes)
  try {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* ignore */ });
    }
  } catch (e) { /* ignore */ }

  refreshUnlock();
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', function () {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  });
  route();
  if (state.lastOpenPing !== today()) { state.lastOpenPing = today(); save(); ping('open'); }
})();
