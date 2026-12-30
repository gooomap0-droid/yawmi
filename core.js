(function () {
'use strict';

var STORE = 'yawmi.v1';
var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
var DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

var DEFAULT_HABITS = [
  { id: 'hadith', name: 'حديث اليوم', points: 1, kind: 'hadith' },
  { id: 'quran', name: 'آية وتفسير', points: 2, kind: 'ayah' },
  { id: 'istighfar', name: '١٠٠ استغفار', points: 1, kind: 'counter' },
  { id: 'dua', name: 'دعاء اليوم', points: 1, kind: 'dua' },
  { id: 'adhkar_m', name: 'أذكار الصباح', points: 2, kind: 'adhkar' },
  { id: 'adhkar_e', name: 'أذكار المساء', points: 1, kind: 'adhkar' },
  { id: 'prayers', name: 'الصلوات الخمس', points: 3, kind: 'prayers' },
  { id: 'sleep', name: 'أنام قبل ١٢', points: 2 },
  { id: 'water', name: '٨ كوبايات مية', points: 1 },
  { id: 'walk', name: 'مشي ٢٠ دقيقة', points: 2 },
  { id: 'money', name: 'أسجل مصروفي', points: 1 },
  { id: 'family', name: 'صلة رحم بالهاتف', points: 2 },
  { id: 'english', name: '٥ تعبيرات إنجليزي', points: 2, kind: 'cards' }
];

var DEFAULT_WEEK = [
  { id: 'sadaqa', name: 'صدقة', points: 1 },
  { id: 'visit', name: 'زيارة صلة رحم', points: 2 },
  { id: 'kahf', name: 'سورة الكهف', points: 2 }
];
var DEFAULT_MONTH = [];

var App = window.App = {
  screens: {},
  actions: {},
  editing: false,
  canStore: true
};

function ar(n) { return String(n).split('').map(function (c) { return AR[+c] !== undefined ? AR[+c] : c; }).join(''); }
function pts(n) { return n === 1 ? 'نقطة' : n === 2 ? 'نقطتين' : ar(n) + ' نقط'; }
function key(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x; }
function shortDate(d) { return ar(d.getDate()) + ' ' + MONTHS[d.getMonth()]; }
function startOfWeek(d) { var s = new Date(d.getFullYear(), d.getMonth(), d.getDate()); s.setDate(s.getDate() - ((s.getDay() + 1) % 7)); return s; }
function uid() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function clampPts(v) { v = parseInt(v, 10); if (isNaN(v)) return 1; return Math.max(1, Math.min(5, v)); }
function dayIndex() {
  var t = new Date();
  var d0 = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.floor((d0 - Date.UTC(2026, 0, 1)) / 86400000);
}

App.ar = ar; App.pts = pts; App.key = key; App.shortDate = shortDate; App.startOfWeek = startOfWeek;
App.uid = uid; App.esc = esc; App.dayIndex = dayIndex;
App.DAYS = DAYS; App.MONTHS = MONTHS;

function secDefault(defs) {
  return { habits: defs.map(function (h) { return { id: h.id, name: h.name, points: h.points }; }), done: {} };
}
function normSec(s, defs) {
  s = s && typeof s === 'object' ? s : {};
  var list = Array.isArray(s.habits) ? s.habits : defs;
  return {
    habits: list.map(function (h) {
      return { id: String((h && h.id) || uid()), name: String((h && h.name) || 'عادة'), points: clampPts(h && h.points) };
    }),
    done: s.done && typeof s.done === 'object' ? s.done : {}
  };
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function weekKey() { var s = new Date(); s.setDate(s.getDate() - ((s.getDay() + 1) % 7)); return key(s); }
function monthKey() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1); }
function secList(sec) { return sec === 'w' ? App.state.week.habits : sec === 'm' ? App.state.month.habits : App.state.habits; }
function secStore(sec) { return sec === 'w' ? App.state.week : sec === 'm' ? App.state.month : null; }
function secPeriod(sec) { return sec === 'w' ? weekKey() : sec === 'm' ? monthKey() : key(new Date()); }
function secDone(sec) {
  var st = secStore(sec);
  if (!st) return App.state.days[secPeriod(sec)] || {};
  return st.done[secPeriod(sec)] || {};
}
function secDoneWrite(sec) {
  var st = secStore(sec), k = secPeriod(sec);
  if (!st) return App.state.days[k] || (App.state.days[k] = {});
  return st.done[k] || (st.done[k] = {});
}

function load() {
  var raw = null;
  try { raw = localStorage.getItem(STORE); } catch (e) {}
  if (!raw) { try { raw = localStorage.getItem(STORE + '.bak'); } catch (e) {} }
  if (raw) {
    try {
      var d = JSON.parse(raw);
      if (d && Array.isArray(d.habits) && d.habits.length && d.days) {
        /* نسخة أمان من آخر حالة سليمة، قبل أي قراءة أو تحويل */
        try { localStorage.setItem(STORE + '.bak', raw); } catch (e) {}
        return normalize(d);
      }
    } catch (e) {}
  }
  var _st = key(new Date());
  return { v: 1, start: _st, habits: DEFAULT_HABITS.map(function (h) { return { id: h.id, name: h.name, points: h.points, kind: h.kind || null, created: _st }; }), days: {}, counters: {}, timer: { preset: 25, startedAt: 0, acc: 0, log: {} }, cards: {}, money: { entries: [], cats: [] }, khatma: { perDay: 4, log: {} }, adhkar: {}, prayers: { cfg: {}, log: {} }, tasbih: { items: [], log: {}, haptics: true }, hifz: { plan: null, units: [], log: {} }, theme: 'light', week: secDefault(DEFAULT_WEEK), month: secDefault(DEFAULT_MONTH), open: { d: 0, w: 0, m: 0 } };
}
/* تاريخ بداية العادة: العادات الأصلية من بداية الاستخدام، واللي المستخدم ضافها من يوم ما اتضافت.
   ده اللي بيمنع إن عادة جديدة تتحسب عليها أيام قبل ما توجد. */
function habitCreated(h, d) {
  if (h.created) return h.created;
  var st = d.start || key(new Date());
  var isBuiltin = DEFAULT_HABITS.some(function (x) { return x.id === h.id; }) || !!h.kind;
  if (isBuiltin) return st;
  var first = null, days = d.days || {};
  Object.keys(days).forEach(function (k) {
    if (days[k] && days[k][h.id] && (!first || k < first)) first = k;
  });
  return first || key(new Date());
}
function normalize(d) {
  var out = {
    v: 1,
    start: d.start || key(new Date()),
    habits: d.habits.map(function (h) {
      var def = DEFAULT_HABITS.filter(function (x) { return x.id === h.id; })[0];
      return { id: String(h.id || uid()), name: String(h.name || 'عادة'), points: clampPts(h.points), kind: h.kind || (def ? def.kind || null : null), created: habitCreated(h, d) };
    }),
    days: d.days && typeof d.days === 'object' ? d.days : {},
    counters: d.counters && typeof d.counters === 'object' ? d.counters : {},
    timer: d.timer && typeof d.timer === 'object' ? d.timer : { preset: 25, startedAt: 0, acc: 0, log: {} },
    cards: d.cards && typeof d.cards === 'object' ? d.cards : {},
    money: d.money && typeof d.money === 'object' ? d.money : { entries: [] },
    khatma: d.khatma && typeof d.khatma === 'object' ? d.khatma : { perDay: 4, log: {} },
    prayers: d.prayers && typeof d.prayers === 'object' ? d.prayers : { cfg: {}, log: {} },
    theme: d.theme === 'dark' || d.theme === 'light' || d.theme === 'auto' ? d.theme : 'light',
    week: normSec(d.week, DEFAULT_WEEK),
    month: normSec(d.month, DEFAULT_MONTH),
    open: { d: d.open && d.open.d ? 1 : 0, w: d.open && d.open.w ? 1 : 0, m: d.open && d.open.m ? 1 : 0 },
    adhkar: d.adhkar && typeof d.adhkar === 'object' ? d.adhkar : {},
    ramadan: d.ramadan && typeof d.ramadan === 'object' ? d.ramadan : {},
    tasbih: d.tasbih && typeof d.tasbih === 'object' ? d.tasbih : { items: [], log: {}, haptics: true },
    hifz: d.hifz && typeof d.hifz === 'object' ? d.hifz : { plan: null, units: [], log: {} }
  };
  /* أي حقل تاني محفوظ بيتنقل زي ما هو — عشان تحديث التطبيق ما يمسحش تقدّم المستخدم */
  Object.keys(d).forEach(function (k) { if (!(k in out)) out[k] = d[k]; });
  return out;
}
/* add new built-in habits to older saved data, once */
function migrate(st) {
  st.habits.forEach(function (h) {
    if (h.id === 'english' && h.kind === 'cards' && /كلمات/.test(h.name || '')) h.name = '٥ تعبيرات إنجليزي';
  });
  st.habits.forEach(function (h) { if (h.name === 'صلة رحم' || h.name === 'مكالمة ٥ دقايق مع الأهل') h.name = 'صلة رحم بالهاتف'; });
  /* أذكار الصباح والمساء بقت عادتين منفصلتين — والمعلّم على المدموجة بيتنقل للاتنين */
  var oldAdh = st.habits.filter(function (h) {
    return h.id === 'adhkar' || (h.kind === 'adhkar' && h.id !== 'adhkar_m' && h.id !== 'adhkar_e');
  })[0] || null;
  var hasM = st.habits.some(function (h) { return h.id === 'adhkar_m'; });
  var hasE = st.habits.some(function (h) { return h.id === 'adhkar_e'; });
  if (!hasM || !hasE) {
    var adhCreated = (oldAdh && oldAdh.created) || st.start;
    var addAdh = [];
    if (!hasM) addAdh.push({ id: 'adhkar_m', name: 'أذكار الصباح', points: 2, kind: 'adhkar', created: adhCreated });
    if (!hasE) addAdh.push({ id: 'adhkar_e', name: 'أذكار المساء', points: 1, kind: 'adhkar', created: adhCreated });
    var atd = oldAdh ? st.habits.indexOf(oldAdh) : -1;
    if (atd < 0) {
      st.habits.forEach(function (x, i) { if (x.kind === 'dua') atd = i; });
      atd = atd >= 0 ? atd + 1 : st.habits.length;
    }
    st.habits.splice.apply(st.habits, [atd, 0].concat(addAdh));
  }
  if (oldAdh) {
    Object.keys(st.days || {}).forEach(function (k) {
      var d = st.days[k];
      if (d && d[oldAdh.id]) { d.adhkar_m = 1; d.adhkar_e = 1; delete d[oldAdh.id]; }
    });
    var oi = st.habits.indexOf(oldAdh);
    if (oi >= 0) st.habits.splice(oi, 1);
  }
  var has = st.habits.some(function (h) { return h.kind === 'prayers'; });
  if (!has) {
    var h = { id: 'prayers', name: 'الصلوات الخمس', points: 3, kind: 'prayers', created: st.start };
    var at = -1;
    st.habits.forEach(function (x, i) { if (x.kind === 'dua') at = i; });
    if (at >= 0) st.habits.splice(at + 1, 0, h); else st.habits.push(h);
  }
  return st;
}
function prune() {
  var cut = new Date(); cut.setDate(cut.getDate() - 400);
  var min = key(cut);
  Object.keys(App.state.days).forEach(function (k) { if (k < min) delete App.state.days[k]; });
  Object.keys(App.state.counters).forEach(function (k) { if (k < min) delete App.state.counters[k]; });
  Object.keys(App.state.week.done).forEach(function (k) { if (k < min) delete App.state.week.done[k]; });
  var mmin = min.slice(0, 7);
  Object.keys(App.state.month.done).forEach(function (k) { if (k < mmin) delete App.state.month.done[k]; });
  Object.keys(App.state.adhkar || {}).forEach(function (k) { if (k < min) delete App.state.adhkar[k]; });
  Object.keys((App.state.tasbih && App.state.tasbih.log) || {}).forEach(function (k) { if (k < min) delete App.state.tasbih.log[k]; });
  Object.keys((App.state.hifz && App.state.hifz.log) || {}).forEach(function (k) { if (k < min) delete App.state.hifz.log[k]; });
}
function save() {
  prune();
  try { localStorage.setItem(STORE, JSON.stringify(App.state)); App.canStore = true; }
  catch (e) { App.canStore = false; }
}
App.save = save;
App.state = migrate(load());

App.adhkarPart = function (h) { return h && h.id === 'adhkar_e' ? 'e' : 'm'; };
App.total = function () { return App.state.habits.reduce(function (s, h) { return s + h.points; }, 0); };
/* أقصى نقاط ممكنة في يوم معيّن — العادات اللي اتضافت بعد اليوم ده مش محسوبة عليه */
App.maxOn = function (k) {
  return App.state.habits.reduce(function (s, h) { return s + ((h.created || App.state.start) <= k ? h.points : 0); }, 0);
};
App.ptsOf = function (k) {
  var day = App.state.days[k] || {}, sum = 0;
  App.state.habits.forEach(function (h) { if (day[h.id]) sum += h.points; });
  return sum;
};
/* الستريك: أي يوم فيه أي تقدم (نقطة واحدة أو أكتر) بيتحسب.
   النهارده لو لسه صفر مش بيكسر الستريك — بنعد من إمبارح لحد ما يبدأ فيه تقدم. */
App.streak = function () {
  var d = new Date();
  if (!App.ptsOf(key(d))) d.setDate(d.getDate() - 1);
  var n = 0;
  while (key(d) >= App.state.start) {
    if (App.ptsOf(key(d)) < 1) break;
    n++; d.setDate(d.getDate() - 1);
    if (n > 3650) break;
  }
  return n;
};
App.toggle = function (id, sec) {
  sec = sec === 'w' || sec === 'm' ? sec : 'd';
  var map = secDoneWrite(sec), k = secPeriod(sec);
  if (map[id]) delete map[id]; else map[id] = 1;
  if (!Object.keys(map).length) {
    if (sec === 'd') delete App.state.days[k];
    else delete secStore(sec).done[k];
  }
  save(); renderKeep();
};
App.go = function (h) { location.hash = h; };
App.toast = function (msg) {
  var t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 1800);
};

function fitLine(el, avail) {
  if (!el || !avail) return;
  el.style.fontSize = '100px';
  var natural = el.scrollWidth;
  if (!natural) return;
  var fs = Math.floor((avail * 100 / natural) * 100) / 100;
  if (!(fs > 4)) fs = 4;
  el.style.fontSize = fs + 'px';
}
function fitHeadName() {
  var row = document.querySelector('.idrow');
  var el = row && row.querySelector('.madeby');
  if (!row || !el) return;
  var photo = row.querySelector('.me');
  var avail = row.clientWidth - (photo ? photo.getBoundingClientRect().width : 0) - 9;
  if (avail <= 0) return;
  var cssPx = parseFloat(getComputedStyle(el).fontSize) || 13;
  el.style.fontSize = '100px';
  el.style.width = 'max-content';
  el.style.overflow = 'visible';
  var natural = el.scrollWidth;
  el.style.width = '';
  el.style.overflow = '';
  if (!natural) return;
  var fs = Math.min(cssPx, Math.floor((avail * 100 / natural) * 100) / 100);
  if (!(fs > 4)) fs = 4;
  el.style.fontSize = fs + 'px';
}
function fitBannerNote() {
  var note = document.querySelector('.banner-note');
  if (!note) return;
  var avail = note.clientWidth;
  if (!avail) return;
  fitLine(note.querySelector('.primary'), avail);
  var sec = note.querySelector('.secondary');
  var row = note.querySelector('.secrow');
  if (sec && row) fitLine(sec, Math.max(60, row.clientWidth - 16 - 16));
}
window.addEventListener('resize', function () { setTimeout(fitBannerNote, 0); });

function route() {
  var h = (location.hash || '#/').replace(/^#/, '');
  if (h === '' || h === '/') return { name: 'home' };
  var parts = h.replace(/^\//, '').split('/');
  /* القسم المخفي القديم اتشال من التطبيق — أي لينك قديم ليه بيروح للرئيسية */
  if (parts[0] === 'rukn') return { name: 'home' };
  return { name: parts[0], arg: parts[1], arg2: parts[2] ? decodeURIComponent(parts[2]) : undefined };
}

function bar(title, sub, opts) {
  opts = opts || {};
  var right = opts.chip || '';
  var left = opts.back ? '<button class="back" data-act="back" aria-label="رجوع">›</button>' : '';
  var me = '<button class="me" data-act="meface" aria-label="صورة الشيخ عاشور"><img src="arts-face.jpg" alt=""></button><span class="madeby">الشيخ عاشور رحمة الله عليه</span>';
  var cal = '<svg class="cal" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2v3.4M16 3.2v3.4M3.5 10h17"/></svg>';
  var head = opts.me
    ? '<div class="grow idhead"><div class="idrow">' + me + '</div>' +
      '<div class="subrow">' + cal + '<h1>' + esc(title) + '</h1>' + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</div></div>'
    : '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div>';
  if (opts.me) { setTimeout(function () { fitHeadName(); fitBannerNote(); }, 0); setTimeout(function () { fitHeadName(); fitBannerNote(); }, 160); }
  if (!opts.me) setTimeout(fitHeadName, 0);
  if (!opts.me) setTimeout(function () { if (App.fitHeaderName) App.fitHeaderName(); }, 0);
  var dedication = opts.me ? '<div class="banner-note"><span class="primary">صدقة جارية على روح خالي الشيخ عاشور</span>' +
    '<span class="secrow"><i class="rule"></i><span class="secondary">اللهم اغفر له وارحمه واجعل هذا العمل صدقة جارية له</span><i class="rule"></i></span></div>' : '';
  return '<div class="bar' + (opts.me ? ' idbar' : '') + '">' + (opts.back ? left : '') + head + right + dedication + '</div>';
}

function secBlock(sec, title, withEdit) {
  var list = secList(sec), done = secDone(sec);
  var open = !!App.editing || !!App.state.open[sec];
  var n = 0;
  list.forEach(function (h) { if (done[h.id]) n++; });
  var ICON = {
    d: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.2l2.6 2.6 5-5.2"/></svg>',
    w: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2v3.4M16 3.2v3.4M3.5 10h17"/></svg>',
    m: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.7l5.8-.8z"/></svg>'
  };
  var html = '<div class="sh sec">' +
    '<button class="sech" data-act="sec" data-sec="' + sec + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
    '<span class="secic">' + (ICON[sec] || '') + '</span>' +
    '<h2>' + esc(title) + '</h2>' +
    '<span class="cnt">من ' + ar(list.length) + '</span>' +
    (withEdit ? '<span class="editp" role="button" tabindex="0" data-act="edit">' + (App.editing ? 'تم' : 'تعديل') + '</span>' : '') +
    '<svg class="car' + (open ? ' on' : '') + '" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '</div>';
  if (!open) return html;
  html += '<div class="list">';
  if (App.editing) {
    list.forEach(function (h) {
      html += '<div class="row-edit" data-id="' + esc(h.id) + '">' +
        '<input value="' + esc(h.name) + '" data-name="' + esc(h.id) + '" data-sec="' + sec + '" aria-label="اسم العادة">' +
        '<div class="step"><button data-act="wm" data-sec="' + sec + '" data-id="' + esc(h.id) + '" aria-label="قلل">−</button><b>' + ar(h.points) + '</b><button data-act="wp" data-sec="' + sec + '" data-id="' + esc(h.id) + '" aria-label="زود">+</button></div>' +
        '<button class="del" data-act="del" data-sec="' + sec + '" data-id="' + esc(h.id) + '">حذف</button></div>';
    });
    html += '<button class="add" data-act="add" data-sec="' + sec + '">+ أضف عادة</button>';
  } else {
    if (!list.length) html += '<div class="empty">مفيش حاجات هنا. دوس «تعديل» وأضف واحدة.</div>';
    list.forEach(function (h) {
      var on = !!done[h.id];
      var tick = '<button class="tick" data-act="toggle" data-sec="' + sec + '" data-id="' + esc(h.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="علّم على ' + esc(h.name) + '"><span aria-hidden="true">' + (on ? '✓' : '') + '</span></button>';
      var body;
      if (sec === 'd') {
        var label = h.kind === 'hadith' ? 'افتح حديث اليوم'
          : h.kind === 'ayah' ? 'افتح السور واقرا آية بتفسيرها'
          : h.kind === 'dua' ? 'افتح دعاء اليوم'
          : h.kind === 'adhkar' ? 'افتح ' + (App.adhkarPart(h) === 'e' ? 'أذكار المساء' : 'أذكار الصباح')
          : h.kind === 'counter' ? 'افتح العداد'
          : h.kind === 'timer' ? 'افتح مؤقت التركيز'
          : h.kind === 'cards' ? 'افتح تعبيرات النهارده'
          : h.kind === 'prayers' ? (App.prayerHint ? App.prayerHint() : 'افتح الصلوات')
          : '';
        body = '<button class="open" data-act="open" data-id="' + esc(h.id) + '" data-kind="' + esc(h.kind || '') + '"' + (h.kind === 'adhkar' ? ' data-part="' + App.adhkarPart(h) + '"' : '') + '>' +
          '<span class="n">' + esc(h.name) + (label ? '<small>' + label + '</small>' : '') + '</span></button>';
      } else {
        body = '<button class="open" data-act="toggle" data-sec="' + sec + '" data-id="' + esc(h.id) + '"><span class="n">' + esc(h.name) + '</span></button>';
      }
      html += '<div class="row" data-on="' + (on ? 1 : 0) + '">' + tick + body + '<span class="pts">' + ar(h.points) + '</span></div>';
    });
  }
  html += '</div>';
  return html;
}

function homeHTML() {
  var today = new Date(), tk = key(today);
  var max = App.total(), done = App.ptsOf(tk);
  var st = App.streak();
  var html = bar('يومي', DAYS[(today.getDay() + 1) % 7] + ' ' + shortDate(today),
    { me: true, chip: '<div class="chip"><span class="cic"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8M12 3.6c2.4 2.3 3.6 5.2 3.6 8.4s-1.2 6.1-3.6 8.4c-2.4-2.3-3.6-5.2-3.6-8.4S9.6 5.9 12 3.6z"/></svg></span>ستريك <b>' + ar(st) + '</b> ' + (st === 1 ? 'يوم' : 'أيام') + '</div>' });

  var C = 2 * Math.PI * 54, pct = max ? Math.min(1, done / max) : 0;
  html += '<div class="card today">' +
    '<svg class="sky" viewBox="0 0 260 100" aria-hidden="true" preserveAspectRatio="xMinYMax meet">' +
    '<g class="mosque">' +
    '<rect x="0" y="80" width="260" height="20" rx="5"/>' +
    '<rect x="30" y="52" width="26" height="30" rx="4"/>' +
    '<path d="M30 54c0-7 6-10 13-16 7 6 13 9 13 16z"/>' +
    '<rect x="66" y="40" width="10" height="42" rx="3"/>' +
    '<path d="M66 42l5-8 5 8z"/>' +
    '<rect x="94" y="34" width="48" height="48" rx="6"/>' +
    '<path d="M94 36c0-11 11-15 24-26 13 11 24 15 24 26z"/>' +
    '<rect x="152" y="50" width="10" height="32" rx="3"/>' +
    '<path d="M152 52l5-8 5 8z"/>' +
    '<rect x="174" y="60" width="34" height="22" rx="4"/>' +
    '<path d="M174 62c0-8 7-11 17-16 10 5 17 8 17 16z"/>' +
    '<rect x="218" y="44" width="9" height="38" rx="3"/>' +
    '<path d="M218 46l4.5-7 4.5 7z"/>' +
    '</g>' +
    '<g class="birds">' +
    '<path d="M118 28c4-4 8-4 11 0 3-4 7-4 11 0"/>' +
    '<path d="M156 18c3-3 6-3 9 0 3-3 6-3 9 0"/>' +
    '<path d="M190 30c3-3 6-3 8 0 2-3 5-3 8 0"/>' +
    '</g>' +
    '</svg>' +
    '<div class="ring"><svg viewBox="0 0 124 124" aria-hidden="true">' +
    '<circle class="track" cx="62" cy="62" r="54"></circle>' +
    '<circle class="bar" cx="62" cy="62" r="54" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"></circle>' +
    '</svg><div class="mid"><div class="big">' + ar(done) + '</div><div class="small">من ' + ar(max) + '</div></div></div>' +
    '<div class="txt"><div class="k">نقاط اليوم</div><div class="v">' +
    (max && done >= max ? 'النهارده كامل' : 'باقي ' + pts(max - done)) + '</div></div></div>';

  if (App.ramadanInWindow && App.ramadanInWindow(new Date())) {
    var rn = App.ramadanDay(new Date());
    html += '<button class="card rmhome" data-act="go" data-to="#/ramadan">' +
      '<span class="rmh-t">رمضان ١٤٤٨</span>' +
      '<span class="rmh-s">' + (rn >= 1 && rn <= 30 ? 'اليوم ' + ar(rn) + ' من رمضان' : 'الإمساكية وعدّاد الأيام والختمة') + '</span></button>';
  }
  html += secBlock('d', 'مهام يومية', true);
  html += secBlock('w', 'مهام أسبوعية', false);
  html += secBlock('m', 'مهام شهرية', false);
  html += '<div class="credit"><i class="rule"></i>' +
    '<span class="cr-tx">الإصدار ' + ar(+APP_VER) + ' · <span class="cr-by">made by ARTS</span></span>' +
    '<i class="rule"></i></div>';
  return '<div class="homewrap">' + html + '</div>';
}

App.screens.quran = function () {
  var html = bar('القرآن', 'حديث وآية ودعاء وسور');
  var items = [
    ['#/hadith', 'حديث اليوم', 'حديث مختلف كل يوم بمصدره', '📜'],
    ['#/dua', 'دعاء اليوم', 'دعاء بدليله', '🤲'],
    ['#/surahs', 'اختار سورة', 'اقرأ سورة آية آية', '📚']
  ];
  html += '<div class="list">' + items.map(function (x) {
    return '<button class="row tap" data-act="go" data-to="' + x[0] + '">' +
      '<span class="ic">' + x[3] + '</span>' +
      '<span class="n">' + x[1] + '<small>' + x[2] + '</small></span>' +
      '<span class="arw">›</span></button>';
  }).join('') + '</div>';
  html += '<p class="note">كل المحتوى جوه التطبيق، شغال من غير نت.</p>';
  return html;
};

/* ===== الهيدر والبانر الموحّد للشاشات الجديدة ===== */
var ART = {
  tools: '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<defs><linearGradient id="ybg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd97e"/><stop offset="1" stop-color="#edb02f"/></linearGradient></defs>' +
    '<path d="M23 17.5v-3.7a5.3 5.3 0 0 1 5.3-5.3h7.4a5.3 5.3 0 0 1 5.3 5.3v3.7" fill="none" stroke="#0f5c2c" stroke-width="3.6" stroke-linecap="round"/>' +
    '<rect x="6.6" y="16.6" width="50.8" height="13.4" rx="5" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.7"/>' +
    '<rect x="6.6" y="25.4" width="50.8" height="26.6" rx="6.4" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.7"/>' +
    '<rect x="15.8" y="23.4" width="6.2" height="11.6" rx="2" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.3"/>' +
    '<rect x="42" y="23.4" width="6.2" height="11.6" rx="2" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.3"/>' +
    '</svg>',
  ramadan: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M40 46a17 17 0 1 1-9-15 13.6 13.6 0 0 0 9 15z"/><path d="M46 12v5M43.5 14.5h5"/><path d="M14 48h36"/><rect x="44" y="30" width="9" height="12" rx="2"/><path d="M48.5 30v-3"/></svg>',
  quran: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M8 14h16a8 8 0 0 1 8 8v30a6 6 0 0 0-6-6H8z"/><path d="M56 14H40a8 8 0 0 0-8 8v30a6 6 0 0 1 6-6h18z"/><path d="M32 22v30"/></svg>',
  settings: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><circle cx="32" cy="32" r="9"/><path d="M32 6l3.4 6.6 7.3-1.6 1.9 7.2 7.2 1.9-1.6 7.3L56.8 32l-6.6 3.4 1.6 7.3-7.2 1.9-1.9 7.2-7.3-1.6L32 58l-3.4-6.6-7.3 1.6-1.9-7.2-7.2-1.9 1.6-7.3L7.2 32l6.6-3.4-1.6-7.3 7.2-1.9 1.9-7.2 7.3 1.6z"/></svg>'
};
function topbar(opts) {
  setTimeout(function () { if (typeof fitHeadName === 'function') fitHeadName(); }, 0);
  opts = opts || {};
  var cal = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2v3.4M16 3.2v3.4M3.5 10h17"/></svg>';
  var gear = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.2l1.2 2.3 2.6-.6.7 2.6 2.6.7-.6 2.6 2.3 1.2-2.3 1.2.6 2.6-2.6.7-.7 2.6-2.6-.6L12 20.8l-1.2-2.3-2.6.6-.7-2.6-2.6-.7.6-2.6L3.2 12l2.3-1.2-.6-2.6 2.6-.7.7-2.6 2.6.6z"/></svg>';
  return '<div class="topbar">' +
    '<div class="tb-top">' +
      '<div class="tb-id"><button class="me" data-act="meface" aria-label="صورة الشيخ عاشور"><img src="arts-face.jpg" alt=""></button>' +
      '<span class="madeby">الشيخ عاشور رحمة الله عليه</span></div>' +
      (opts.noSettings ? '' : '<button class="tb-set" data-act="go" data-to="#/settings">' + gear + 'إعدادات</button>') +
    '</div>' +
    '<div class="tb-mark"><span class="wm-cal">' + cal + '</span><span class="wm"><b>يومي</b><i>Yawmi</i></span></div>' +
    '</div>';
}
App.topbar = topbar;
function hero(title, sub, art) {
  return '<div class="hero">' +
    '<svg class="hero-leaf" viewBox="0 0 120 120" aria-hidden="true"><path d="M8 96c0-40 26-66 66-70-4 40-26 66-66 70z" fill="currentColor" opacity=".22"/><path d="M14 92c18-18 34-30 54-38" stroke="currentColor" stroke-width="2" opacity=".3" fill="none"/></svg>' +
    '<div class="hero-tx"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' +
    '<div class="hero-art" aria-hidden="true">' + (ART[art] || '') + '</div>' +
    '</div>';
}
App.hero = hero;
App.fitHeaderName = fitHeadName;

App.screens.tools = function () {
  var today = new Date(), tk = key(today);
  var max = App.total();
  var week = [], i, sw = startOfWeek(today);
  for (i = 0; i < 7; i++) { var d = new Date(sw.getFullYear(), sw.getMonth(), sw.getDate()); d.setDate(sw.getDate() + i); week.push(d); }
  var elapsed = week.filter(function (d) { var k = key(d); return k >= App.state.start && k <= tk; });
  var completed = week.filter(function (d) { var k = key(d); return k >= App.state.start && k < tk; });
  var weekTotal = elapsed.reduce(function (s, d) { return s + App.ptsOf(key(d)); }, 0);
  var weekMax = elapsed.reduce(function (s, d) { return s + App.maxOn(key(d)); }, 0);
  var missed = App.state.habits.map(function (h) {
    var since = h.created || App.state.start;
    return { h: h, count: completed.filter(function (d) { var k = key(d); return k >= since && !(App.state.days[k] || {})[h.id]; }).length };
  }).filter(function (x) { return x.count > 0; }).sort(function (a, b) { return b.count - a.count || b.h.points - a.h.points; });

  var IC = {
    timer: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.4 1.6M9.5 3.5h5"/></svg>',
    cards: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="7.5" y="4.5" width="12" height="15" rx="2.4"/><path d="M4.5 7.5v12a2 2 0 0 0 2 2h9"/></svg>',
    money: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="6.5" width="17" height="11" rx="2.4"/><circle cx="12" cy="12" r="2.4"/><path d="M6.5 9.5v5M17.5 9.5v5"/></svg>',
    khatma: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h5.4A2.6 2.6 0 0 1 12 8.1V19a1.7 1.7 0 0 0-1.7-1.7H4z"/><path d="M20 5.5h-5.4A2.6 2.6 0 0 0 12 8.1V19a1.7 1.7 0 0 1 1.7-1.7H20z"/></svg>',
    share: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2.4"/><path d="M4.5 16.5 9 12l3.2 3.2 2.3-2.2 4.6 4.4"/><circle cx="8.5" cy="9.5" r="1.3"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="14.5" rx="2.4"/><path d="M3.5 10h17M8 3.5v3.5M16 3.5v3.5"/></svg>',
    prayers: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 19.5h14M7 19.5v-6.8a5 5 0 0 1 10 0v6.8"/><path d="M12 7.7V4.5"/></svg>',
    hifz: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h5.4A2.6 2.6 0 0 1 12 8.1V19a1.7 1.7 0 0 0-1.7-1.7H4z"/><path d="M20 5.5h-5.4A2.6 2.6 0 0 0 12 8.1V19a1.7 1.7 0 0 1 1.7-1.7H20z"/><path d="M15.6 5.8v4.4l1.5-1 1.5 1V6"/></svg>',
    tasbih: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="12" cy="5.6" r="1.7"/><circle cx="16.6" cy="7.4" r="1.7"/><circle cx="18.4" cy="12" r="1.7"/><circle cx="16.6" cy="16.6" r="1.7"/><circle cx="12" cy="18.4" r="1.7"/><circle cx="7.4" cy="16.6" r="1.7"/><circle cx="5.6" cy="12" r="1.7"/><circle cx="7.4" cy="7.4" r="1.7"/><circle cx="12" cy="21.4" r="1.7"/></svg>'
  };
  var html = topbar();
  html += hero('أدوات', 'كل حاجة في مكانها', 'tools');
  html += '<div class="tools">' + [
    ['#/timer', 'مؤقت التركيز', 'timer'], ['#/cards', 'فلاش كاردز', 'cards'], ['#/money', 'المصروفات', 'money'],
    ['#/khatma', 'خطة الختمة', 'khatma'], ['#/hifz', 'حفظ القرآن', 'hifz'], ['#/share', 'صورة الأسبوع', 'share'], ['#/prayers', 'الصلوات الخمس', 'prayers'], ['#/tasbih', 'المسبحة', 'tasbih'], ['#/holidays', 'الإجازات الرسمية', 'calendar']
  ].map(function (x) {
    return '<button class="tcard" data-act="go" data-to="' + x[0] + '"><span class="tc-i" aria-hidden="true">' + IC[x[2]] + '</span>' +
      '<span class="tc-n">' + x[1] + '</span>' +
      '<svg class="tc-c" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }).join('') + '</div>';

  html += '<div class="sh"><h2>الأسبوع ده</h2><span class="s">' + shortDate(week[0]) + ' إلى ' + shortDate(week[6]) + '</span></div><div class="list">';
  week.forEach(function (d, idx) {
    var k = key(d), v = App.ptsOf(k), dm = App.maxOn(k), future = k > tk, before = k < App.state.start;
    var vText = '', mText = '';
    if (before) { vText = '—'; mText = ''; }
    else if (future) { vText = 'لسه'; mText = ''; }
    else if (k === tk) { vText = ar(v) + ' من ' + ar(dm); mText = (dm && v >= dm) ? 'كامل' : 'باقي ' + ar(dm - v); }
    else { vText = ar(v) + ' من ' + ar(dm); mText = (dm && v >= dm) ? 'كامل' : 'فاتك ' + ar(dm - v); }
    html += '<div class="wrow' + (k === tk ? ' today' : '') + (before ? ' pre' : '') + '"><span class="d">' + DAYS[idx] + ' ' + ar(d.getDate()) + '</span><span class="v">' + vText + '</span><span class="m">' + mText + '</span></div>';
  });
  html += '</div><p class="note">النتيجة: ' + ar(weekTotal) + ' من ' + ar(weekMax) + ' نقطة في ' + (elapsed.length === 1 ? 'يوم واحد' : ar(elapsed.length) + ' أيام') + '.</p>';

  html += '<div class="sh"><h2>أكتر حاجة سبتها</h2><span class="s">أيام خلصت</span></div><div class="list">';
  if (!missed.length) html += '<div class="empty">مفيش حاجة فاتتك في الأسبوع ده.</div>';
  else missed.slice(0, 8).forEach(function (x) {
    html += '<div class="mrow"><span>' + esc(x.h.name) + '</span><span class="v">' + (x.count === 1 ? 'فات يوم' : 'فات ' + ar(x.count) + ' أيام') + '</span></div>';
  });
  html += '</div>';
  return html;
};

function tabbar(name) {
  var I = {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 11.4 12 5l8 6.4"/><path d="M6.6 10.4V19h10.8v-8.6"/></svg>',
    quran: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h5.4A2.6 2.6 0 0 1 12 8.1V19a1.7 1.7 0 0 0-1.7-1.7H4z"/><path d="M20 5.5h-5.4A2.6 2.6 0 0 0 12 8.1V19a1.7 1.7 0 0 1 1.7-1.7H20z"/></svg>',
    tools: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="6.4" height="6.4" rx="1.6"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1.6"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1.6"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1.6"/></svg>',
    ramadan: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h3M13 17h7"/><circle cx="16" cy="7" r="2.1"/><circle cx="10" cy="17" r="2.1"/></svg>'
  };
  var tabs = [['#/', 'النهارده', 'home'], ['#/quran', 'القرآن', 'quran'], ['#/ramadan', 'رمضان', 'ramadan'], ['#/tools', 'أدوات', 'tools'], ['#/settings', 'إعدادات', 'settings']];
  return '<nav class="tabbar" aria-label="التنقل">' + tabs.map(function (t) {
    return '<button class="tab' + (name === t[2] ? ' on' : '') + '" data-act="go" data-to="' + t[0] + '"' + (name === t[2] ? ' aria-current="page"' : '') + '>' +
      '<span class="ic" aria-hidden="true">' + I[t[2]] + '</span><span class="lb">' + t[1] + '</span></button>';
  }).join('') + '</nav>';
}
var ROOTS = { home: 1, quran: 1, ramadan: 1, tools: 1, settings: 1 };

function renderKeep(sel) {
  var y = window.scrollY || document.documentElement.scrollTop || 0;
  render(true);
  window.scrollTo(0, y);
  if (sel) { var el = document.querySelector(sel); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
}
/* أي إعادة رسم بتمسح اللي المستخدم بيكتبه في الخانات، فبنشيل نسخة منه قبل الرسم ونرجّعها بعده.
   الخانات المعلّمة data-draft (زي فورم المصاريف) بتتحفظ دايمًا، وأي خانة عليها المؤشر بتتحفظ كمان. */
function grabDrafts() {
  var host = document.getElementById('app');
  if (!host) return null;
  var els = host.querySelectorAll('input,textarea'), a = document.activeElement, d = null;
  for (var i = 0; i < els.length; i++) {
    var el = els[i], t = (el.type || '').toLowerCase();
    if (!el.id || t === 'checkbox' || t === 'radio' || t === 'file' || t === 'button' || t === 'submit') continue;
    if (!el.getAttribute('data-draft') && el !== a) continue;
    if (!d) d = { v: {}, f: null, s: null, e: null, y: window.scrollY || document.documentElement.scrollTop || 0 };
    d.v[el.id] = el.value;
    if (el === a) { d.f = el.id; try { d.s = el.selectionStart; d.e = el.selectionEnd; } catch (err) {} }
  }
  return d;
}
function putDrafts(d) {
  if (!d) return;
  for (var id in d.v) {
    var el = document.getElementById(id);
    if (el && 'value' in el) el.value = d.v[id];
  }
  if (d.f) {
    var f = document.getElementById(d.f);
    if (f) {
      try { f.focus({ preventScroll: true }); } catch (err) { try { f.focus(); } catch (e2) {} }
      try { if (d.s !== null && f.setSelectionRange) f.setSelectionRange(d.s, d.e); } catch (err3) {}
    }
  }
  if (typeof App.afterDrafts === 'function') { try { App.afterDrafts(); } catch (err4) {} }
}
function render(keepScroll) {
  var r = route();
  var screen = r.name === 'home' ? null : App.screens[r.name];
  var host = document.getElementById('app');
  var drafts = grabDrafts();
  host.innerHTML = screen ? screen(r.arg, r.arg2) : homeHTML();
  var isRoot = r.name === 'home' || ROOTS[r.name];
  if (isRoot) host.innerHTML += tabbar(r.name);
  document.body.classList.toggle('with-bar', !!isRoot);
  if (!keepScroll) window.scrollTo(0, drafts ? drafts.y : 0);
  if (deferred) { var b = document.getElementById('installBtn'); if (b) b.hidden = false; }
  putDrafts(drafts);
}
App.renderKeep = renderKeep;
App.render = render;

/* ---------- sheet ---------- */
var mode = 'export';
function b64(s) { var bytes = new TextEncoder().encode(s), bin = ''; for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin); }
function unb64(s) { var bin = atob(s), bytes = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }

function openSheet(m) {
  mode = m;
  var sheet = document.getElementById('sheet');
  document.getElementById('sheetTitle').textContent = m === 'export' ? 'نسخة من بياناتك' : 'استيراد بيانات';
  document.getElementById('sheetText').textContent = m === 'export'
    ? 'انسخ النص ده واحفظه في مكان آمن. تحطه في التطبيق على أي تليفون تاني.'
    : 'الصق النص اللي حفظته. ده هيستبدل اللي على الجهاز ده.';
  var area = document.getElementById('sheetArea');
  area.value = m === 'export' ? 'YAWMI1.' + b64(JSON.stringify(App.state)) : '';
  area.readOnly = m === 'export';
  document.getElementById('sheetOk').textContent = m === 'export' ? 'انسخ' : 'استورد';
  sheet.classList.add('open');
  area.focus();
  if (m === 'export') area.select();
}
function closeSheet() { document.getElementById('sheet').classList.remove('open'); }

document.getElementById('sheetCancel').addEventListener('click', closeSheet);
document.getElementById('sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet') closeSheet(); });
document.getElementById('sheetOk').addEventListener('click', function () {
  var area = document.getElementById('sheetArea');
  if (mode === 'export') {
    var txt = area.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { App.toast('اتنسخ'); }, function () { area.select(); App.toast('علّم على النص وانسخه'); });
    } else { area.select(); App.toast('علّم على النص وانسخه'); }
    return;
  }
  var raw = (area.value || '').trim();
  if (!raw) { App.toast('مفيش نص'); return; }
  if (raw.indexOf('YAWMI1.') === 0) raw = raw.slice(7);
  try {
    var data = JSON.parse(unb64(raw));
    if (!data || !Array.isArray(data.habits) || !data.days) throw new Error('bad');
    App.state = migrate(normalize(data)); save(); closeSheet(); if (App.applyTheme) App.applyTheme(); render(); App.toast('اتحمّلت البيانات');
  } catch (err) { App.toast('النص مش مفهوم'); }
});

/* ---------- events ---------- */
document.getElementById('app').addEventListener('click', function (e) {
  var t = e.target.closest('[data-act]');
  if (!t) return;
  var act = t.getAttribute('data-act');
  var id = t.getAttribute('data-id');
  var sec = t.getAttribute('data-sec') || 'd';
  if (act === 'sec') {
    if (App.editing) return;
    App.state.open[sec] = App.state.open[sec] ? 0 : 1;
    save(); renderKeep(); return;
  }
  if (act === 'toggle') { App.toggle(id, sec); return; }
  if (act === 'open') {
    var kind = t.getAttribute('data-kind');
    if (kind === 'hadith') App.go('#/hadith');
    else if (kind === 'ayah') App.go('#/surahs');
    else if (kind === 'dua') App.go('#/dua');
    else if (kind === 'adhkar') App.go('#/adhkar/' + (t.getAttribute('data-part') === 'e' ? 'e' : 'm'));
    else if (kind === 'counter') App.go('#/counter/' + id);
    else if (kind === 'timer') App.go('#/timer');
    else if (kind === 'cards') App.go('#/cards');
    else if (kind === 'prayers') App.go('#/prayers');
    else App.toggle(id);
    return;
  }
  if (act === 'edit') { App.editing = !App.editing; renderKeep(); return; }
  if (act === 'add') {
    var target = secList(sec);
    var newH = { id: uid(), name: 'عادة جديدة', points: 1, kind: null };
    if (sec === 'd') newH.created = key(new Date());
    target.push(newH);
    save(); renderKeep();
    var ins = document.querySelectorAll('input[data-name][data-sec="' + sec + '"]');
    if (ins.length) { var last = ins[ins.length - 1]; last.focus(); last.select(); }
    return;
  }
  if (act === 'wp' || act === 'wm') {
    secList(sec).forEach(function (h) { if (h.id === id) h.points = clampPts(h.points + (act === 'wp' ? 1 : -1)); });
    save(); renderKeep('[data-act="' + act + '"][data-sec="' + sec + '"][data-id="' + id + '"]'); return;
  }
  if (act === 'del') {
    var st = secStore(sec);
    if (st) {
      st.habits = st.habits.filter(function (h) { return h.id !== id; });
      Object.keys(st.done).forEach(function (k) { delete st.done[k][id]; });
    } else {
      App.state.habits = App.state.habits.filter(function (h) { return h.id !== id; });
      Object.keys(App.state.days).forEach(function (k) { delete App.state.days[k][id]; });
    }
    save(); renderKeep(); return;
  }
  if (act === 'export') { openSheet('export'); return; }
  if (act === 'import') { openSheet('import'); return; }
  if (act === 'meface') {
    var pv = document.getElementById('photoView');
    if (pv) { pv.hidden = false; document.body.style.overflow = 'hidden'; }
    return;
  }
  if (act === 'back') { history.length > 1 ? history.back() : App.go('#/'); return; }
  if (act === 'install') { promptInstall(); return; }
  if (act === 'go') { App.go(t.getAttribute('data-to')); return; }
  var fn = App.actions[act];
  if (fn) fn(t);
});
document.getElementById('app').addEventListener('input', function (e) {
  var el = e.target;
  if (!el.getAttribute || !el.getAttribute('data-name')) return;
  var id = el.getAttribute('data-name');
  var sec = el.getAttribute('data-sec') || 'd';
  secList(sec).forEach(function (h) { if (h.id === id) h.name = el.value.slice(0, 60); });
  save();
});

/* install */
var deferred = null;
window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault(); deferred = e;
  var b = document.getElementById('installBtn');
  if (b) b.hidden = false;
});
function promptInstall() {
  if (!deferred) { App.toast('من قائمة المتصفح: إضافة إلى الشاشة الرئيسية'); return; }
  deferred.prompt();
  deferred.userChoice.then(function () { deferred = null; });
}
window.addEventListener('appinstalled', function () { deferred = null; var b = document.getElementById('installBtn'); if (b) b.hidden = true; App.toast('اتضاف على الشاشة الرئيسية'); });

document.addEventListener('visibilitychange', function () {
  if (document.hidden) return;
  renderKeep();
  if (pendingRefresh && !typingBusy()) yawmiHardRefresh(true);
});
var pvEl = document.getElementById('photoView');
if (pvEl) {
  pvEl.addEventListener('click', function (e) {
    var id = e.target && e.target.id;
    if (id === 'photoView' || id === 'pvClose' || (e.target && e.target.closest && e.target.closest('.pvclose'))) {
      pvEl.hidden = true;
      document.body.style.overflow = '';
    }
  });
}
window.addEventListener('hashchange', render);

var APP_VER = '155';
/* لو فيه فورم مفتوح أو خانة بيتكتب فيها، منعملش reload دلوقتي — بنستنى لما يخلص */
function typingBusy() {
  var host = document.getElementById('app');
  if (!host) return false;
  if (host.querySelector('[data-draft]')) return true;
  /* كارت مقلوب: ما نعملش reload وهو بيتفرج على الإجابة */
  if (host.querySelector('.flipcard[data-on="1"]')) return true;
  var a = document.activeElement;
  return !!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && a.value);
}
var pendingRefresh = false;
App.typingBusy = typingBusy;
App.yawmiHardRefresh = yawmiHardRefresh;
function yawmiHardRefresh(force) {
  if (!force && typingBusy()) { pendingRefresh = true; return; }
  try {
    if (sessionStorage.getItem('yawmi-refresh') === '1') return;
    sessionStorage.setItem('yawmi-refresh', '1');
  } catch (e) {}
  var jobs = [];
  if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
    jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
      return Promise.all(rs.map(function (r) { return r.unregister(); }));
    }));
  }
  if (window.caches && caches.keys) {
    jobs.push(caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k); }));
    }));
  }
  Promise.all(jobs).then(function () { location.reload(); }, function () { location.reload(); });
}
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      reg.update().catch(function () {});
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      try { if (sessionStorage.getItem('yawmi-refresh') === '1') return; } catch (e) {}
      yawmiHardRefresh();
    });
    // version probe: if the deployed build is newer than this one, drop the cache once and reload
    fetch('sw.js?probe=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var m = /yawmi-v(\d+)/.exec(t);
      if (m && m[1] !== APP_VER) yawmiHardRefresh();
      else setTimeout(function () { try { sessionStorage.removeItem('yawmi-refresh'); } catch (e) {} }, 4000);
    }).catch(function () {});
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && navigator.serviceWorker.controller) {
      navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update().catch(function () {}); }).catch(function () {});
    }
  });
}

document.addEventListener('DOMContentLoaded', function () { render(); });
if (document.readyState === 'interactive' || document.readyState === 'complete') render();
})();
(function () {
'use strict';

var STORE = 'yawmi.v1';
var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
var DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

var DEFAULT_HABITS = [
  { id: 'hadith', name: 'حديث اليوم', points: 1, kind: 'hadith' },
  { id: 'quran', name: 'آية وتفسير', points: 2, kind: 'ayah' },
  { id: 'istighfar', name: '١٠٠ استغفار', points: 1, kind: 'counter' },
  { id: 'dua', name: 'دعاء اليوم', points: 1, kind: 'dua' },
  { id: 'adhkar_m', name: 'أذكار الصباح', points: 2, kind: 'adhkar' },
  { id: 'adhkar_e', name: 'أذكار المساء', points: 1, kind: 'adhkar' },
  { id: 'prayers', name: 'الصلوات الخمس', points: 3, kind: 'prayers' },
  { id: 'sleep', name: 'أنام قبل ١٢', points: 2 },
  { id: 'water', name: '٨ كوبايات مية', points: 1 },
  { id: 'walk', name: 'مشي ٢٠ دقيقة', points: 2 },
  { id: 'money', name: 'أسجل مصروفي', points: 1 },
  { id: 'family', name: 'صلة رحم بالهاتف', points: 2 },
  { id: 'english', name: '٥ تعبيرات إنجليزي', points: 2, kind: 'cards' }
];

var DEFAULT_WEEK = [
  { id: 'sadaqa', name: 'صدقة', points: 1 },
  { id: 'visit', name: 'زيارة صلة رحم', points: 2 },
  { id: 'kahf', name: 'سورة الكهف', points: 2 }
];
var DEFAULT_MONTH = [];

var App = window.App = {
  screens: {},
  actions: {},
  editing: false,
  canStore: true
};

function ar(n) { return String(n).split('').map(function (c) { return AR[+c] !== undefined ? AR[+c] : c; }).join(''); }
function pts(n) { return n === 1 ? 'نقطة' : n === 2 ? 'نقطتين' : ar(n) + ' نقط'; }
function key(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x; }
function shortDate(d) { return ar(d.getDate()) + ' ' + MONTHS[d.getMonth()]; }
function startOfWeek(d) { var s = new Date(d.getFullYear(), d.getMonth(), d.getDate()); s.setDate(s.getDate() - ((s.getDay() + 1) % 7)); return s; }
function uid() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function clampPts(v) { v = parseInt(v, 10); if (isNaN(v)) return 1; return Math.max(1, Math.min(5, v)); }
function dayIndex() {
  var t = new Date();
  var d0 = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.floor((d0 - Date.UTC(2026, 0, 1)) / 86400000);
}

App.ar = ar; App.pts = pts; App.key = key; App.shortDate = shortDate; App.startOfWeek = startOfWeek;
App.uid = uid; App.esc = esc; App.dayIndex = dayIndex;
App.DAYS = DAYS; App.MONTHS = MONTHS;

function secDefault(defs) {
  return { habits: defs.map(function (h) { return { id: h.id, name: h.name, points: h.points }; }), done: {} };
}
function normSec(s, defs) {
  s = s && typeof s === 'object' ? s : {};
  var list = Array.isArray(s.habits) ? s.habits : defs;
  return {
    habits: list.map(function (h) {
      return { id: String((h && h.id) || uid()), name: String((h && h.name) || 'عادة'), points: clampPts(h && h.points) };
    }),
    done: s.done && typeof s.done === 'object' ? s.done : {}
  };
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function weekKey() { var s = new Date(); s.setDate(s.getDate() - ((s.getDay() + 1) % 7)); return key(s); }
function monthKey() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1); }
function secList(sec) { return sec === 'w' ? App.state.week.habits : sec === 'm' ? App.state.month.habits : App.state.habits; }
function secStore(sec) { return sec === 'w' ? App.state.week : sec === 'm' ? App.state.month : null; }
function secPeriod(sec) { return sec === 'w' ? weekKey() : sec === 'm' ? monthKey() : key(new Date()); }
function secDone(sec) {
  var st = secStore(sec);
  if (!st) return App.state.days[secPeriod(sec)] || {};
  return st.done[secPeriod(sec)] || {};
}
function secDoneWrite(sec) {
  var st = secStore(sec), k = secPeriod(sec);
  if (!st) return App.state.days[k] || (App.state.days[k] = {});
  return st.done[k] || (st.done[k] = {});
}

function load() {
  var raw = null;
  try { raw = localStorage.getItem(STORE); } catch (e) {}
  if (!raw) { try { raw = localStorage.getItem(STORE + '.bak'); } catch (e) {} }
  if (raw) {
    try {
      var d = JSON.parse(raw);
      if (d && Array.isArray(d.habits) && d.habits.length && d.days) {
        /* نسخة أمان من آخر حالة سليمة، قبل أي قراءة أو تحويل */
        try { localStorage.setItem(STORE + '.bak', raw); } catch (e) {}
        return normalize(d);
      }
    } catch (e) {}
  }
  var _st = key(new Date());
  return { v: 1, start: _st, habits: DEFAULT_HABITS.map(function (h) { return { id: h.id, name: h.name, points: h.points, kind: h.kind || null, created: _st }; }), days: {}, counters: {}, timer: { preset: 25, startedAt: 0, acc: 0, log: {} }, cards: {}, money: { entries: [], cats: [] }, khatma: { perDay: 4, log: {} }, adhkar: {}, prayers: { cfg: {}, log: {} }, tasbih: { items: [], log: {}, haptics: true }, hifz: { plan: null, units: [], log: {} }, theme: 'light', week: secDefault(DEFAULT_WEEK), month: secDefault(DEFAULT_MONTH), open: { d: 0, w: 0, m: 0 } };
}
/* تاريخ بداية العادة: العادات الأصلية من بداية الاستخدام، واللي المستخدم ضافها من يوم ما اتضافت.
   ده اللي بيمنع إن عادة جديدة تتحسب عليها أيام قبل ما توجد. */
function habitCreated(h, d) {
  if (h.created) return h.created;
  var st = d.start || key(new Date());
  var isBuiltin = DEFAULT_HABITS.some(function (x) { return x.id === h.id; }) || !!h.kind;
  if (isBuiltin) return st;
  var first = null, days = d.days || {};
  Object.keys(days).forEach(function (k) {
    if (days[k] && days[k][h.id] && (!first || k < first)) first = k;
  });
  return first || key(new Date());
}
function normalize(d) {
  var out = {
    v: 1,
    start: d.start || key(new Date()),
    habits: d.habits.map(function (h) {
      var def = DEFAULT_HABITS.filter(function (x) { return x.id === h.id; })[0];
      return { id: String(h.id || uid()), name: String(h.name || 'عادة'), points: clampPts(h.points), kind: h.kind || (def ? def.kind || null : null), created: habitCreated(h, d) };
    }),
    days: d.days && typeof d.days === 'object' ? d.days : {},
    counters: d.counters && typeof d.counters === 'object' ? d.counters : {},
    timer: d.timer && typeof d.timer === 'object' ? d.timer : { preset: 25, startedAt: 0, acc: 0, log: {} },
    cards: d.cards && typeof d.cards === 'object' ? d.cards : {},
    money: d.money && typeof d.money === 'object' ? d.money : { entries: [] },
    khatma: d.khatma && typeof d.khatma === 'object' ? d.khatma : { perDay: 4, log: {} },
    prayers: d.prayers && typeof d.prayers === 'object' ? d.prayers : { cfg: {}, log: {} },
    theme: d.theme === 'dark' || d.theme === 'light' || d.theme === 'auto' ? d.theme : 'light',
    week: normSec(d.week, DEFAULT_WEEK),
    month: normSec(d.month, DEFAULT_MONTH),
    open: { d: d.open && d.open.d ? 1 : 0, w: d.open && d.open.w ? 1 : 0, m: d.open && d.open.m ? 1 : 0 },
    adhkar: d.adhkar && typeof d.adhkar === 'object' ? d.adhkar : {},
    ramadan: d.ramadan && typeof d.ramadan === 'object' ? d.ramadan : {},
    tasbih: d.tasbih && typeof d.tasbih === 'object' ? d.tasbih : { items: [], log: {}, haptics: true },
    hifz: d.hifz && typeof d.hifz === 'object' ? d.hifz : { plan: null, units: [], log: {} }
  };
  /* أي حقل تاني محفوظ بيتنقل زي ما هو — عشان تحديث التطبيق ما يمسحش تقدّم المستخدم */
  Object.keys(d).forEach(function (k) { if (!(k in out)) out[k] = d[k]; });
  return out;
}
/* add new built-in habits to older saved data, once */
function migrate(st) {
  st.habits.forEach(function (h) {
    if (h.id === 'english' && h.kind === 'cards' && /كلمات/.test(h.name || '')) h.name = '٥ تعبيرات إنجليزي';
  });
  st.habits.forEach(function (h) { if (h.name === 'صلة رحم' || h.name === 'مكالمة ٥ دقايق مع الأهل') h.name = 'صلة رحم بالهاتف'; });
  /* أذكار الصباح والمساء بقت عادتين منفصلتين — والمعلّم على المدموجة بيتنقل للاتنين */
  var oldAdh = st.habits.filter(function (h) {
    return h.id === 'adhkar' || (h.kind === 'adhkar' && h.id !== 'adhkar_m' && h.id !== 'adhkar_e');
  })[0] || null;
  var hasM = st.habits.some(function (h) { return h.id === 'adhkar_m'; });
  var hasE = st.habits.some(function (h) { return h.id === 'adhkar_e'; });
  if (!hasM || !hasE) {
    var adhCreated = (oldAdh && oldAdh.created) || st.start;
    var addAdh = [];
    if (!hasM) addAdh.push({ id: 'adhkar_m', name: 'أذكار الصباح', points: 2, kind: 'adhkar', created: adhCreated });
    if (!hasE) addAdh.push({ id: 'adhkar_e', name: 'أذكار المساء', points: 1, kind: 'adhkar', created: adhCreated });
    var atd = oldAdh ? st.habits.indexOf(oldAdh) : -1;
    if (atd < 0) {
      st.habits.forEach(function (x, i) { if (x.kind === 'dua') atd = i; });
      atd = atd >= 0 ? atd + 1 : st.habits.length;
    }
    st.habits.splice.apply(st.habits, [atd, 0].concat(addAdh));
  }
  if (oldAdh) {
    Object.keys(st.days || {}).forEach(function (k) {
      var d = st.days[k];
      if (d && d[oldAdh.id]) { d.adhkar_m = 1; d.adhkar_e = 1; delete d[oldAdh.id]; }
    });
    var oi = st.habits.indexOf(oldAdh);
    if (oi >= 0) st.habits.splice(oi, 1);
  }
  var has = st.habits.some(function (h) { return h.kind === 'prayers'; });
  if (!has) {
    var h = { id: 'prayers', name: 'الصلوات الخمس', points: 3, kind: 'prayers', created: st.start };
    var at = -1;
    st.habits.forEach(function (x, i) { if (x.kind === 'dua') at = i; });
    if (at >= 0) st.habits.splice(at + 1, 0, h); else st.habits.push(h);
  }
  return st;
}
function prune() {
  var cut = new Date(); cut.setDate(cut.getDate() - 400);
  var min = key(cut);
  Object.keys(App.state.days).forEach(function (k) { if (k < min) delete App.state.days[k]; });
  Object.keys(App.state.counters).forEach(function (k) { if (k < min) delete App.state.counters[k]; });
  Object.keys(App.state.week.done).forEach(function (k) { if (k < min) delete App.state.week.done[k]; });
  var mmin = min.slice(0, 7);
  Object.keys(App.state.month.done).forEach(function (k) { if (k < mmin) delete App.state.month.done[k]; });
  Object.keys(App.state.adhkar || {}).forEach(function (k) { if (k < min) delete App.state.adhkar[k]; });
  Object.keys((App.state.tasbih && App.state.tasbih.log) || {}).forEach(function (k) { if (k < min) delete App.state.tasbih.log[k]; });
  Object.keys((App.state.hifz && App.state.hifz.log) || {}).forEach(function (k) { if (k < min) delete App.state.hifz.log[k]; });
}
function save() {
  prune();
  try { localStorage.setItem(STORE, JSON.stringify(App.state)); App.canStore = true; }
  catch (e) { App.canStore = false; }
}
App.save = save;
App.state = migrate(load());

App.adhkarPart = function (h) { return h && h.id === 'adhkar_e' ? 'e' : 'm'; };
App.total = function () { return App.state.habits.reduce(function (s, h) { return s + h.points; }, 0); };
/* أقصى نقاط ممكنة في يوم معيّن — العادات اللي اتضافت بعد اليوم ده مش محسوبة عليه */
App.maxOn = function (k) {
  return App.state.habits.reduce(function (s, h) { return s + ((h.created || App.state.start) <= k ? h.points : 0); }, 0);
};
App.ptsOf = function (k) {
  var day = App.state.days[k] || {}, sum = 0;
  App.state.habits.forEach(function (h) { if (day[h.id]) sum += h.points; });
  return sum;
};
/* الستريك: أي يوم فيه أي تقدم (نقطة واحدة أو أكتر) بيتحسب.
   النهارده لو لسه صفر مش بيكسر الستريك — بنعد من إمبارح لحد ما يبدأ فيه تقدم. */
App.streak = function () {
  var d = new Date();
  if (!App.ptsOf(key(d))) d.setDate(d.getDate() - 1);
  var n = 0;
  while (key(d) >= App.state.start) {
    if (App.ptsOf(key(d)) < 1) break;
    n++; d.setDate(d.getDate() - 1);
    if (n > 3650) break;
  }
  return n;
};
App.toggle = function (id, sec) {
  sec = sec === 'w' || sec === 'm' ? sec : 'd';
  var map = secDoneWrite(sec), k = secPeriod(sec);
  if (map[id]) delete map[id]; else map[id] = 1;
  if (!Object.keys(map).length) {
    if (sec === 'd') delete App.state.days[k];
    else delete secStore(sec).done[k];
  }
  save(); renderKeep();
};
App.go = function (h) { location.hash = h; };
App.toast = function (msg) {
  var t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 1800);
};

function fitLine(el, avail) {
  if (!el || !avail) return;
  el.style.fontSize = '100px';
  var natural = el.scrollWidth;
  if (!natural) return;
  var fs = Math.floor((avail * 100 / natural) * 100) / 100;
  if (!(fs > 4)) fs = 4;
  el.style.fontSize = fs + 'px';
}
function fitHeadName() {
  var row = document.querySelector('.idrow');
  var el = row && row.querySelector('.madeby');
  if (!row || !el) return;
  var photo = row.querySelector('.me');
  var avail = row.clientWidth - (photo ? photo.getBoundingClientRect().width : 0) - 9;
  if (avail <= 0) return;
  var cssPx = parseFloat(getComputedStyle(el).fontSize) || 13;
  el.style.fontSize = '100px';
  el.style.width = 'max-content';
  el.style.overflow = 'visible';
  var natural = el.scrollWidth;
  el.style.width = '';
  el.style.overflow = '';
  if (!natural) return;
  var fs = Math.min(cssPx, Math.floor((avail * 100 / natural) * 100) / 100);
  if (!(fs > 4)) fs = 4;
  el.style.fontSize = fs + 'px';
}
function fitBannerNote() {
  var note = document.querySelector('.banner-note');
  if (!note) return;
  var avail = note.clientWidth;
  if (!avail) return;
  fitLine(note.querySelector('.primary'), avail);
  var sec = note.querySelector('.secondary');
  var row = note.querySelector('.secrow');
  if (sec && row) fitLine(sec, Math.max(60, row.clientWidth - 16 - 16));
}
window.addEventListener('resize', function () { setTimeout(fitBannerNote, 0); });

function route() {
  var h = (location.hash || '#/').replace(/^#/, '');
  if (h === '' || h === '/') return { name: 'home' };
  var parts = h.replace(/^\//, '').split('/');
  /* القسم المخفي القديم اتشال من التطبيق — أي لينك قديم ليه بيروح للرئيسية */
  if (parts[0] === 'rukn') return { name: 'home' };
  return { name: parts[0], arg: parts[1], arg2: parts[2] ? decodeURIComponent(parts[2]) : undefined };
}

function bar(title, sub, opts) {
  opts = opts || {};
  var right = opts.chip || '';
  var left = opts.back ? '<button class="back" data-act="back" aria-label="رجوع">›</button>' : '';
  var me = '<button class="me" data-act="meface" aria-label="صورة الشيخ عاشور"><img src="arts-face.jpg" alt=""></button><span class="madeby">الشيخ عاشور رحمة الله عليه</span>';
  var cal = '<svg class="cal" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2v3.4M16 3.2v3.4M3.5 10h17"/></svg>';
  var head = opts.me
    ? '<div class="grow idhead"><div class="idrow">' + me + '</div>' +
      '<div class="subrow">' + cal + '<h1>' + esc(title) + '</h1>' + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</div></div>'
    : '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div>';
  if (opts.me) { setTimeout(function () { fitHeadName(); fitBannerNote(); }, 0); setTimeout(function () { fitHeadName(); fitBannerNote(); }, 160); }
  if (!opts.me) setTimeout(fitHeadName, 0);
  if (!opts.me) setTimeout(function () { if (App.fitHeaderName) App.fitHeaderName(); }, 0);
  var dedication = opts.me ? '<div class="banner-note"><span class="primary">صدقة جارية على روح خالي الشيخ عاشور</span>' +
    '<span class="secrow"><i class="rule"></i><span class="secondary">اللهم اغفر له وارحمه واجعل هذا العمل صدقة جارية له</span><i class="rule"></i></span></div>' : '';
  return '<div class="bar' + (opts.me ? ' idbar' : '') + '">' + (opts.back ? left : '') + head + right + dedication + '</div>';
}

function secBlock(sec, title, withEdit) {
  var list = secList(sec), done = secDone(sec);
  var open = !!App.editing || !!App.state.open[sec];
  var n = 0;
  list.forEach(function (h) { if (done[h.id]) n++; });
  var ICON = {
    d: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.2l2.6 2.6 5-5.2"/></svg>',
    w: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2v3.4M16 3.2v3.4M3.5 10h17"/></svg>',
    m: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.7l5.8-.8z"/></svg>'
  };
  var html = '<div class="sh sec">' +
    '<button class="sech" data-act="sec" data-sec="' + sec + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
    '<span class="secic">' + (ICON[sec] || '') + '</span>' +
    '<h2>' + esc(title) + '</h2>' +
    '<span class="cnt">من ' + ar(list.length) + '</span>' +
    (withEdit ? '<span class="editp" role="button" tabindex="0" data-act="edit">' + (App.editing ? 'تم' : 'تعديل') + '</span>' : '') +
    '<svg class="car' + (open ? ' on' : '') + '" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '</div>';
  if (!open) return html;
  html += '<div class="list">';
  if (App.editing) {
    list.forEach(function (h) {
      html += '<div class="row-edit" data-id="' + esc(h.id) + '">' +
        '<input value="' + esc(h.name) + '" data-name="' + esc(h.id) + '" data-sec="' + sec + '" aria-label="اسم العادة">' +
        '<div class="step"><button data-act="wm" data-sec="' + sec + '" data-id="' + esc(h.id) + '" aria-label="قلل">−</button><b>' + ar(h.points) + '</b><button data-act="wp" data-sec="' + sec + '" data-id="' + esc(h.id) + '" aria-label="زود">+</button></div>' +
        '<button class="del" data-act="del" data-sec="' + sec + '" data-id="' + esc(h.id) + '">حذف</button></div>';
    });
    html += '<button class="add" data-act="add" data-sec="' + sec + '">+ أضف عادة</button>';
  } else {
    if (!list.length) html += '<div class="empty">مفيش حاجات هنا. دوس «تعديل» وأضف واحدة.</div>';
    list.forEach(function (h) {
      var on = !!done[h.id];
      var tick = '<button class="tick" data-act="toggle" data-sec="' + sec + '" data-id="' + esc(h.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="علّم على ' + esc(h.name) + '"><span aria-hidden="true">' + (on ? '✓' : '') + '</span></button>';
      var body;
      if (sec === 'd') {
        var label = h.kind === 'hadith' ? 'افتح حديث اليوم'
          : h.kind === 'ayah' ? 'افتح السور واقرا آية بتفسيرها'
          : h.kind === 'dua' ? 'افتح دعاء اليوم'
          : h.kind === 'adhkar' ? 'افتح ' + (App.adhkarPart(h) === 'e' ? 'أذكار المساء' : 'أذكار الصباح')
          : h.kind === 'counter' ? 'افتح العداد'
          : h.kind === 'timer' ? 'افتح مؤقت التركيز'
          : h.kind === 'cards' ? 'افتح تعبيرات النهارده'
          : h.kind === 'prayers' ? (App.prayerHint ? App.prayerHint() : 'افتح الصلوات')
          : '';
        body = '<button class="open" data-act="open" data-id="' + esc(h.id) + '" data-kind="' + esc(h.kind || '') + '"' + (h.kind === 'adhkar' ? ' data-part="' + App.adhkarPart(h) + '"' : '') + '>' +
          '<span class="n">' + esc(h.name) + (label ? '<small>' + label + '</small>' : '') + '</span></button>';
      } else {
        body = '<button class="open" data-act="toggle" data-sec="' + sec + '" data-id="' + esc(h.id) + '"><span class="n">' + esc(h.name) + '</span></button>';
      }
      html += '<div class="row" data-on="' + (on ? 1 : 0) + '">' + tick + body + '<span class="pts">' + ar(h.points) + '</span></div>';
    });
  }
  html += '</div>';
  return html;
}

function homeHTML() {
  var today = new Date(), tk = key(today);
  var max = App.total(), done = App.ptsOf(tk);
  var st = App.streak();
  var html = bar('يومي', DAYS[(today.getDay() + 1) % 7] + ' ' + shortDate(today),
    { me: true, chip: '<div class="chip"><span class="cic"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8M12 3.6c2.4 2.3 3.6 5.2 3.6 8.4s-1.2 6.1-3.6 8.4c-2.4-2.3-3.6-5.2-3.6-8.4S9.6 5.9 12 3.6z"/></svg></span>ستريك <b>' + ar(st) + '</b> ' + (st === 1 ? 'يوم' : 'أيام') + '</div>' });

  var C = 2 * Math.PI * 54, pct = max ? Math.min(1, done / max) : 0;
  html += '<div class="card today">' +
    '<svg class="sky" viewBox="0 0 260 100" aria-hidden="true" preserveAspectRatio="xMinYMax meet">' +
    '<g class="mosque">' +
    '<rect x="0" y="80" width="260" height="20" rx="5"/>' +
    '<rect x="30" y="52" width="26" height="30" rx="4"/>' +
    '<path d="M30 54c0-7 6-10 13-16 7 6 13 9 13 16z"/>' +
    '<rect x="66" y="40" width="10" height="42" rx="3"/>' +
    '<path d="M66 42l5-8 5 8z"/>' +
    '<rect x="94" y="34" width="48" height="48" rx="6"/>' +
    '<path d="M94 36c0-11 11-15 24-26 13 11 24 15 24 26z"/>' +
    '<rect x="152" y="50" width="10" height="32" rx="3"/>' +
    '<path d="M152 52l5-8 5 8z"/>' +
    '<rect x="174" y="60" width="34" height="22" rx="4"/>' +
    '<path d="M174 62c0-8 7-11 17-16 10 5 17 8 17 16z"/>' +
    '<rect x="218" y="44" width="9" height="38" rx="3"/>' +
    '<path d="M218 46l4.5-7 4.5 7z"/>' +
    '</g>' +
    '<g class="birds">' +
    '<path d="M118 28c4-4 8-4 11 0 3-4 7-4 11 0"/>' +
    '<path d="M156 18c3-3 6-3 9 0 3-3 6-3 9 0"/>' +
    '<path d="M190 30c3-3 6-3 8 0 2-3 5-3 8 0"/>' +
    '</g>' +
    '</svg>' +
    '<div class="ring"><svg viewBox="0 0 124 124" aria-hidden="true">' +
    '<circle class="track" cx="62" cy="62" r="54"></circle>' +
    '<circle class="bar" cx="62" cy="62" r="54" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"></circle>' +
    '</svg><div class="mid"><div class="big">' + ar(done) + '</div><div class="small">من ' + ar(max) + '</div></div></div>' +
    '<div class="txt"><div class="k">نقاط اليوم</div><div class="v">' +
    (max && done >= max ? 'النهارده كامل' : 'باقي ' + pts(max - done)) + '</div></div></div>';

  if (App.ramadanInWindow && App.ramadanInWindow(new Date())) {
    var rn = App.ramadanDay(new Date());
    html += '<button class="card rmhome" data-act="go" data-to="#/ramadan">' +
      '<span class="rmh-t">رمضان ١٤٤٨</span>' +
      '<span class="rmh-s">' + (rn >= 1 && rn <= 30 ? 'اليوم ' + ar(rn) + ' من رمضان' : 'الإمساكية وعدّاد الأيام والختمة') + '</span></button>';
  }
  html += secBlock('d', 'مهام يومية', true);
  html += secBlock('w', 'مهام أسبوعية', false);
  html += secBlock('m', 'مهام شهرية', false);
  html += '<div class="credit"><i class="rule"></i>' +
    '<span class="cr-tx">الإصدار ' + ar(+APP_VER) + ' · <span class="cr-by">made by ARTS</span></span>' +
    '<i class="rule"></i></div>';
  return '<div class="homewrap">' + html + '</div>';
}

App.screens.quran = function () {
  var html = bar('القرآن', 'حديث وآية ودعاء وسور');
  var items = [
    ['#/hadith', 'حديث اليوم', 'حديث مختلف كل يوم بمصدره', '📜'],
    ['#/dua', 'دعاء اليوم', 'دعاء بدليله', '🤲'],
    ['#/surahs', 'اختار سورة', 'اقرأ سورة آية آية', '📚']
  ];
  html += '<div class="list">' + items.map(function (x) {
    return '<button class="row tap" data-act="go" data-to="' + x[0] + '">' +
      '<span class="ic">' + x[3] + '</span>' +
      '<span class="n">' + x[1] + '<small>' + x[2] + '</small></span>' +
      '<span class="arw">›</span></button>';
  }).join('') + '</div>';
  html += '<p class="note">كل المحتوى جوه التطبيق، شغال من غير نت.</p>';
  return html;
};

/* ===== الهيدر والبانر الموحّد للشاشات الجديدة ===== */
var ART = {
  tools: '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<defs><linearGradient id="ybg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd97e"/><stop offset="1" stop-color="#edb02f"/></linearGradient></defs>' +
    '<path d="M23 17.5v-3.7a5.3 5.3 0 0 1 5.3-5.3h7.4a5.3 5.3 0 0 1 5.3 5.3v3.7" fill="none" stroke="#0f5c2c" stroke-width="3.6" stroke-linecap="round"/>' +
    '<rect x="6.6" y="16.6" width="50.8" height="13.4" rx="5" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.7"/>' +
    '<rect x="6.6" y="25.4" width="50.8" height="26.6" rx="6.4" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.7"/>' +
    '<rect x="15.8" y="23.4" width="6.2" height="11.6" rx="2" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.3"/>' +
    '<rect x="42" y="23.4" width="6.2" height="11.6" rx="2" fill="url(#ybg)" stroke="#0f5c2c" stroke-width="2.3"/>' +
    '</svg>',
  ramadan: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M40 46a17 17 0 1 1-9-15 13.6 13.6 0 0 0 9 15z"/><path d="M46 12v5M43.5 14.5h5"/><path d="M14 48h36"/><rect x="44" y="30" width="9" height="12" rx="2"/><path d="M48.5 30v-3"/></svg>',
  quran: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M8 14h16a8 8 0 0 1 8 8v30a6 6 0 0 0-6-6H8z"/><path d="M56 14H40a8 8 0 0 0-8 8v30a6 6 0 0 1 6-6h18z"/><path d="M32 22v30"/></svg>',
  settings: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><circle cx="32" cy="32" r="9"/><path d="M32 6l3.4 6.6 7.3-1.6 1.9 7.2 7.2 1.9-1.6 7.3L56.8 32l-6.6 3.4 1.6 7.3-7.2 1.9-1.9 7.2-7.3-1.6L32 58l-3.4-6.6-7.3 1.6-1.9-7.2-7.2-1.9 1.6-7.3L7.2 32l6.6-3.4-1.6-7.3 7.2-1.9 1.9-7.2 7.3 1.6z"/></svg>'
};
function topbar(opts) {
  setTimeout(function () { if (typeof fitHeadName === 'function') fitHeadName(); }, 0);
  opts = opts || {};
  var cal = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2v3.4M16 3.2v3.4M3.5 10h17"/></svg>';
  var gear = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.2l1.2 2.3 2.6-.6.7 2.6 2.6.7-.6 2.6 2.3 1.2-2.3 1.2.6 2.6-2.6.7-.7 2.6-2.6-.6L12 20.8l-1.2-2.3-2.6.6-.7-2.6-2.6-.7.6-2.6L3.2 12l2.3-1.2-.6-2.6 2.6-.7.7-2.6 2.6.6z"/></svg>';
  return '<div class="topbar">' +
    '<div class="tb-top">' +
      '<div class="tb-id"><button class="me" data-act="meface" aria-label="صورة الشيخ عاشور"><img src="arts-face.jpg" alt=""></button>' +
      '<span class="madeby">الشيخ عاشور رحمة الله عليه</span></div>' +
      (opts.noSettings ? '' : '<button class="tb-set" data-act="go" data-to="#/settings">' + gear + 'إعدادات</button>') +
    '</div>' +
    '<div class="tb-mark"><span class="wm-cal">' + cal + '</span><span class="wm"><b>يومي</b><i>Yawmi</i></span></div>' +
    '</div>';
}
App.topbar = topbar;
function hero(title, sub, art) {
  return '<div class="hero">' +
    '<svg class="hero-leaf" viewBox="0 0 120 120" aria-hidden="true"><path d="M8 96c0-40 26-66 66-70-4 40-26 66-66 70z" fill="currentColor" opacity=".22"/><path d="M14 92c18-18 34-30 54-38" stroke="currentColor" stroke-width="2" opacity=".3" fill="none"/></svg>' +
    '<div class="hero-tx"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' +
    '<div class="hero-art" aria-hidden="true">' + (ART[art] || '') + '</div>' +
    '</div>';
}
App.hero = hero;
App.fitHeaderName = fitHeadName;

App.screens.tools = function () {
  var today = new Date(), tk = key(today);
  var max = App.total();
  var week = [], i, sw = startOfWeek(today);
  for (i = 0; i < 7; i++) { var d = new Date(sw.getFullYear(), sw.getMonth(), sw.getDate()); d.setDate(sw.getDate() + i); week.push(d); }
  var elapsed = week.filter(function (d) { var k = key(d); return k >= App.state.start && k <= tk; });
  var completed = week.filter(function (d) { var k = key(d); return k >= App.state.start && k < tk; });
  var weekTotal = elapsed.reduce(function (s, d) { return s + App.ptsOf(key(d)); }, 0);
  var weekMax = elapsed.reduce(function (s, d) { return s + App.maxOn(key(d)); }, 0);
  var missed = App.state.habits.map(function (h) {
    var since = h.created || App.state.start;
    return { h: h, count: completed.filter(function (d) { var k = key(d); return k >= since && !(App.state.days[k] || {})[h.id]; }).length };
  }).filter(function (x) { return x.count > 0; }).sort(function (a, b) { return b.count - a.count || b.h.points - a.h.points; });

  var IC = {
    timer: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.4 1.6M9.5 3.5h5"/></svg>',
    cards: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="7.5" y="4.5" width="12" height="15" rx="2.4"/><path d="M4.5 7.5v12a2 2 0 0 0 2 2h9"/></svg>',
    money: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="6.5" width="17" height="11" rx="2.4"/><circle cx="12" cy="12" r="2.4"/><path d="M6.5 9.5v5M17.5 9.5v5"/></svg>',
    khatma: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h5.4A2.6 2.6 0 0 1 12 8.1V19a1.7 1.7 0 0 0-1.7-1.7H4z"/><path d="M20 5.5h-5.4A2.6 2.6 0 0 0 12 8.1V19a1.7 1.7 0 0 1 1.7-1.7H20z"/></svg>',
    share: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2.4"/><path d="M4.5 16.5 9 12l3.2 3.2 2.3-2.2 4.6 4.4"/><circle cx="8.5" cy="9.5" r="1.3"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="14.5" rx="2.4"/><path d="M3.5 10h17M8 3.5v3.5M16 3.5v3.5"/></svg>',
    prayers: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 19.5h14M7 19.5v-6.8a5 5 0 0 1 10 0v6.8"/><path d="M12 7.7V4.5"/></svg>',
    hifz: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h5.4A2.6 2.6 0 0 1 12 8.1V19a1.7 1.7 0 0 0-1.7-1.7H4z"/><path d="M20 5.5h-5.4A2.6 2.6 0 0 0 12 8.1V19a1.7 1.7 0 0 1 1.7-1.7H20z"/><path d="M15.6 5.8v4.4l1.5-1 1.5 1V6"/></svg>',
    tasbih: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="12" cy="5.6" r="1.7"/><circle cx="16.6" cy="7.4" r="1.7"/><circle cx="18.4" cy="12" r="1.7"/><circle cx="16.6" cy="16.6" r="1.7"/><circle cx="12" cy="18.4" r="1.7"/><circle cx="7.4" cy="16.6" r="1.7"/><circle cx="5.6" cy="12" r="1.7"/><circle cx="7.4" cy="7.4" r="1.7"/><circle cx="12" cy="21.4" r="1.7"/></svg>'
  };
  var html = topbar();
  html += hero('أدوات', 'كل حاجة في مكانها', 'tools');
  html += '<div class="tools">' + [
    ['#/timer', 'مؤقت التركيز', 'timer'], ['#/cards', 'فلاش كاردز', 'cards'], ['#/money', 'المصروفات', 'money'],
    ['#/khatma', 'خطة الختمة', 'khatma'], ['#/hifz', 'حفظ القرآن', 'hifz'], ['#/share', 'صورة الأسبوع', 'share'], ['#/prayers', 'الصلوات الخمس', 'prayers'], ['#/tasbih', 'المسبحة', 'tasbih'], ['#/holidays', 'الإجازات الرسمية', 'calendar']
  ].map(function (x) {
    return '<button class="tcard" data-act="go" data-to="' + x[0] + '"><span class="tc-i" aria-hidden="true">' + IC[x[2]] + '</span>' +
      '<span class="tc-n">' + x[1] + '</span>' +
      '<svg class="tc-c" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }).join('') + '</div>';

  html += '<div class="sh"><h2>الأسبوع ده</h2><span class="s">' + shortDate(week[0]) + ' إلى ' + shortDate(week[6]) + '</span></div><div class="list">';
  week.forEach(function (d, idx) {
    var k = key(d), v = App.ptsOf(k), dm = App.maxOn(k), future = k > tk, before = k < App.state.start;
    var vText = '', mText = '';
    if (before) { vText = '—'; mText = ''; }
    else if (future) { vText = 'لسه'; mText = ''; }
    else if (k === tk) { vText = ar(v) + ' من ' + ar(dm); mText = (dm && v >= dm) ? 'كامل' : 'باقي ' + ar(dm - v); }
    else { vText = ar(v) + ' من ' + ar(dm); mText = (dm && v >= dm) ? 'كامل' : 'فاتك ' + ar(dm - v); }
    html += '<div class="wrow' + (k === tk ? ' today' : '') + (before ? ' pre' : '') + '"><span class="d">' + DAYS[idx] + ' ' + ar(d.getDate()) + '</span><span class="v">' + vText + '</span><span class="m">' + mText + '</span></div>';
  });
  html += '</div><p class="note">النتيجة: ' + ar(weekTotal) + ' من ' + ar(weekMax) + ' نقطة في ' + (elapsed.length === 1 ? 'يوم واحد' : ar(elapsed.length) + ' أيام') + '.</p>';

  html += '<div class="sh"><h2>أكتر حاجة سبتها</h2><span class="s">أيام خلصت</span></div><div class="list">';
  if (!missed.length) html += '<div class="empty">مفيش حاجة فاتتك في الأسبوع ده.</div>';
  else missed.slice(0, 8).forEach(function (x) {
    html += '<div class="mrow"><span>' + esc(x.h.name) + '</span><span class="v">' + (x.count === 1 ? 'فات يوم' : 'فات ' + ar(x.count) + ' أيام') + '</span></div>';
  });
  html += '</div>';
  return html;
};

function tabbar(name) {
  var I = {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 11.4 12 5l8 6.4"/><path d="M6.6 10.4V19h10.8v-8.6"/></svg>',
    quran: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h5.4A2.6 2.6 0 0 1 12 8.1V19a1.7 1.7 0 0 0-1.7-1.7H4z"/><path d="M20 5.5h-5.4A2.6 2.6 0 0 0 12 8.1V19a1.7 1.7 0 0 1 1.7-1.7H20z"/></svg>',
    tools: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="6.4" height="6.4" rx="1.6"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1.6"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1.6"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1.6"/></svg>',
    ramadan: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h3M13 17h7"/><circle cx="16" cy="7" r="2.1"/><circle cx="10" cy="17" r="2.1"/></svg>'
  };
  var tabs = [['#/', 'النهارده', 'home'], ['#/quran', 'القرآن', 'quran'], ['#/ramadan', 'رمضان', 'ramadan'], ['#/tools', 'أدوات', 'tools'], ['#/settings', 'إعدادات', 'settings']];
  return '<nav class="tabbar" aria-label="التنقل">' + tabs.map(function (t) {
    return '<button class="tab' + (name === t[2] ? ' on' : '') + '" data-act="go" data-to="' + t[0] + '"' + (name === t[2] ? ' aria-current="page"' : '') + '>' +
      '<span class="ic" aria-hidden="true">' + I[t[2]] + '</span><span class="lb">' + t[1] + '</span></button>';
  }).join('') + '</nav>';
}
var ROOTS = { home: 1, quran: 1, ramadan: 1, tools: 1, settings: 1 };

function renderKeep(sel) {
  var y = window.scrollY || document.documentElement.scrollTop || 0;
  render(true);
  window.scrollTo(0, y);
  if (sel) { var el = document.querySelector(sel); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
}
/* أي إعادة رسم بتمسح اللي المستخدم بيكتبه في الخانات، فبنشيل نسخة منه قبل الرسم ونرجّعها بعده.
   الخانات المعلّمة data-draft (زي فورم المصاريف) بتتحفظ دايمًا، وأي خانة عليها المؤشر بتتحفظ كمان. */
function grabDrafts() {
  var host = document.getElementById('app');
  if (!host) return null;
  var els = host.querySelectorAll('input,textarea'), a = document.activeElement, d = null;
  for (var i = 0; i < els.length; i++) {
    var el = els[i], t = (el.type || '').toLowerCase();
    if (!el.id || t === 'checkbox' || t === 'radio' || t === 'file' || t === 'button' || t === 'submit') continue;
    if (!el.getAttribute('data-draft') && el !== a) continue;
    if (!d) d = { v: {}, f: null, s: null, e: null, y: window.scrollY || document.documentElement.scrollTop || 0 };
    d.v[el.id] = el.value;
    if (el === a) { d.f = el.id; try { d.s = el.selectionStart; d.e = el.selectionEnd; } catch (err) {} }
  }
  return d;
}
function putDrafts(d) {
  if (!d) return;
  for (var id in d.v) {
    var el = document.getElementById(id);
    if (el && 'value' in el) el.value = d.v[id];
  }
  if (d.f) {
    var f = document.getElementById(d.f);
    if (f) {
      try { f.focus({ preventScroll: true }); } catch (err) { try { f.focus(); } catch (e2) {} }
      try { if (d.s !== null && f.setSelectionRange) f.setSelectionRange(d.s, d.e); } catch (err3) {}
    }
  }
  if (typeof App.afterDrafts === 'function') { try { App.afterDrafts(); } catch (err4) {} }
}
function render(keepScroll) {
  var r = route();
  var screen = r.name === 'home' ? null : App.screens[r.name];
  var host = document.getElementById('app');
  var drafts = grabDrafts();
  host.innerHTML = screen ? screen(r.arg, r.arg2) : homeHTML();
  var isRoot = r.name === 'home' || ROOTS[r.name];
  if (isRoot) host.innerHTML += tabbar(r.name);
  document.body.classList.toggle('with-bar', !!isRoot);
  if (!keepScroll) window.scrollTo(0, drafts ? drafts.y : 0);
  if (deferred) { var b = document.getElementById('installBtn'); if (b) b.hidden = false; }
  putDrafts(drafts);
}
App.renderKeep = renderKeep;
App.render = render;

/* ---------- sheet ---------- */
var mode = 'export';
function b64(s) { var bytes = new TextEncoder().encode(s), bin = ''; for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin); }
function unb64(s) { var bin = atob(s), bytes = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }

function openSheet(m) {
  mode = m;
  var sheet = document.getElementById('sheet');
  document.getElementById('sheetTitle').textContent = m === 'export' ? 'نسخة من بياناتك' : 'استيراد بيانات';
  document.getElementById('sheetText').textContent = m === 'export'
    ? 'انسخ النص ده واحفظه في مكان آمن. تحطه في التطبيق على أي تليفون تاني.'
    : 'الصق النص اللي حفظته. ده هيستبدل اللي على الجهاز ده.';
  var area = document.getElementById('sheetArea');
  area.value = m === 'export' ? 'YAWMI1.' + b64(JSON.stringify(App.state)) : '';
  area.readOnly = m === 'export';
  document.getElementById('sheetOk').textContent = m === 'export' ? 'انسخ' : 'استورد';
  sheet.classList.add('open');
  area.focus();
  if (m === 'export') area.select();
}
function closeSheet() { document.getElementById('sheet').classList.remove('open'); }

document.getElementById('sheetCancel').addEventListener('click', closeSheet);
document.getElementById('sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet') closeSheet(); });
document.getElementById('sheetOk').addEventListener('click', function () {
  var area = document.getElementById('sheetArea');
  if (mode === 'export') {
    var txt = area.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { App.toast('اتنسخ'); }, function () { area.select(); App.toast('علّم على النص وانسخه'); });
    } else { area.select(); App.toast('علّم على النص وانسخه'); }
    return;
  }
  var raw = (area.value || '').trim();
  if (!raw) { App.toast('مفيش نص'); return; }
  if (raw.indexOf('YAWMI1.') === 0) raw = raw.slice(7);
  try {
    var data = JSON.parse(unb64(raw));
    if (!data || !Array.isArray(data.habits) || !data.days) throw new Error('bad');
    App.state = migrate(normalize(data)); save(); closeSheet(); if (App.applyTheme) App.applyTheme(); render(); App.toast('اتحمّلت البيانات');
  } catch (err) { App.toast('النص مش مفهوم'); }
});

/* ---------- events ---------- */
document.getElementById('app').addEventListener('click', function (e) {
  var t = e.target.closest('[data-act]');
  if (!t) return;
  var act = t.getAttribute('data-act');
  var id = t.getAttribute('data-id');
  var sec = t.getAttribute('data-sec') || 'd';
  if (act === 'sec') {
    if (App.editing) return;
    App.state.open[sec] = App.state.open[sec] ? 0 : 1;
    save(); renderKeep(); return;
  }
  if (act === 'toggle') { App.toggle(id, sec); return; }
  if (act === 'open') {
    var kind = t.getAttribute('data-kind');
    if (kind === 'hadith') App.go('#/hadith');
    else if (kind === 'ayah') App.go('#/surahs');
    else if (kind === 'dua') App.go('#/dua');
    else if (kind === 'adhkar') App.go('#/adhkar/' + (t.getAttribute('data-part') === 'e' ? 'e' : 'm'));
    else if (kind === 'counter') App.go('#/counter/' + id);
    else if (kind === 'timer') App.go('#/timer');
    else if (kind === 'cards') App.go('#/cards');
    else if (kind === 'prayers') App.go('#/prayers');
    else App.toggle(id);
    return;
  }
  if (act === 'edit') { App.editing = !App.editing; renderKeep(); return; }
  if (act === 'add') {
    var target = secList(sec);
    var newH = { id: uid(), name: 'عادة جديدة', points: 1, kind: null };
    if (sec === 'd') newH.created = key(new Date());
    target.push(newH);
    save(); renderKeep();
    var ins = document.querySelectorAll('input[data-name][data-sec="' + sec + '"]');
    if (ins.length) { var last = ins[ins.length - 1]; last.focus(); last.select(); }
    return;
  }
  if (act === 'wp' || act === 'wm') {
    secList(sec).forEach(function (h) { if (h.id === id) h.points = clampPts(h.points + (act === 'wp' ? 1 : -1)); });
    save(); renderKeep('[data-act="' + act + '"][data-sec="' + sec + '"][data-id="' + id + '"]'); return;
  }
  if (act === 'del') {
    var st = secStore(sec);
    if (st) {
      st.habits = st.habits.filter(function (h) { return h.id !== id; });
      Object.keys(st.done).forEach(function (k) { delete st.done[k][id]; });
    } else {
      App.state.habits = App.state.habits.filter(function (h) { return h.id !== id; });
      Object.keys(App.state.days).forEach(function (k) { delete App.state.days[k][id]; });
    }
    save(); renderKeep(); return;
  }
  if (act === 'export') { openSheet('export'); return; }
  if (act === 'import') { openSheet('import'); return; }
  if (act === 'meface') {
    var pv = document.getElementById('photoView');
    if (pv) { pv.hidden = false; document.body.style.overflow = 'hidden'; }
    return;
  }
  if (act === 'back') { history.length > 1 ? history.back() : App.go('#/'); return; }
  if (act === 'install') { promptInstall(); return; }
  if (act === 'go') { App.go(t.getAttribute('data-to')); return; }
  var fn = App.actions[act];
  if (fn) fn(t);
});
document.getElementById('app').addEventListener('input', function (e) {
  var el = e.target;
  if (!el.getAttribute || !el.getAttribute('data-name')) return;
  var id = el.getAttribute('data-name');
  var sec = el.getAttribute('data-sec') || 'd';
  secList(sec).forEach(function (h) { if (h.id === id) h.name = el.value.slice(0, 60); });
  save();
});

/* install */
var deferred = null;
window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault(); deferred = e;
  var b = document.getElementById('installBtn');
  if (b) b.hidden = false;
});
function promptInstall() {
  if (!deferred) { App.toast('من قائمة المتصفح: إضافة إلى الشاشة الرئيسية'); return; }
  deferred.prompt();
  deferred.userChoice.then(function () { deferred = null; });
}
window.addEventListener('appinstalled', function () { deferred = null; var b = document.getElementById('installBtn'); if (b) b.hidden = true; App.toast('اتضاف على الشاشة الرئيسية'); });

document.addEventListener('visibilitychange', function () {
  if (document.hidden) return;
  renderKeep();
  if (pendingRefresh && !typingBusy()) yawmiHardRefresh(true);
});
var pvEl = document.getElementById('photoView');
if (pvEl) {
  pvEl.addEventListener('click', function (e) {
    var id = e.target && e.target.id;
    if (id === 'photoView' || id === 'pvClose' || (e.target && e.target.closest && e.target.closest('.pvclose'))) {
      pvEl.hidden = true;
      document.body.style.overflow = '';
    }
  });
}
window.addEventListener('hashchange', render);

var APP_VER = '155';
/* لو فيه فورم مفتوح أو خانة بيتكتب فيها، منعملش reload دلوقتي — بنستنى لما يخلص */
function typingBusy() {
  var host = document.getElementById('app');
  if (!host) return false;
  if (host.querySelector('[data-draft]')) return true;
  /* كارت مقلوب: ما نعملش reload وهو بيتفرج على الإجابة */
  if (host.querySelector('.flipcard[data-on="1"]')) return true;
  var a = document.activeElement;
  return !!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && a.value);
}
var pendingRefresh = false;
App.typingBusy = typingBusy;
App.yawmiHardRefresh = yawmiHardRefresh;
function yawmiHardRefresh(force) {
  if (!force && typingBusy()) { pendingRefresh = true; return; }
  try {
    if (sessionStorage.getItem('yawmi-refresh') === '1') return;
    sessionStorage.setItem('yawmi-refresh', '1');
  } catch (e) {}
  var jobs = [];
  if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
    jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
      return Promise.all(rs.map(function (r) { return r.unregister(); }));
    }));
  }
  if (window.caches && caches.keys) {
    jobs.push(caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k); }));
    }));
  }
  Promise.all(jobs).then(function () { location.reload(); }, function () { location.reload(); });
}
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      reg.update().catch(function () {});
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      try { if (sessionStorage.getItem('yawmi-refresh') === '1') return; } catch (e) {}
      yawmiHardRefresh();
    });
    // version probe: if the deployed build is newer than this one, drop the cache once and reload
    fetch('sw.js?probe=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var m = /yawmi-v(\d+)/.exec(t);
      if (m && m[1] !== APP_VER) yawmiHardRefresh();
      else setTimeout(function () { try { sessionStorage.removeItem('yawmi-refresh'); } catch (e) {} }, 4000);
    }).catch(function () {});
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && navigator.serviceWorker.controller) {
      navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update().catch(function () {}); }).catch(function () {});
    }
  });
}

document.addEventListener('DOMContentLoaded', function () { render(); });
if (document.readyState === 'interactive' || document.readyState === 'complete') render();
})();
