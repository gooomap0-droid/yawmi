(function () {
'use strict';
var App = window.App, C = window.YAWMI_CONTENT;
var ar = App.ar, esc = App.esc, key = App.key;

var state = { hadithOff: 0, ayahOff: 0, duaOff: 0, surah: null, pos: 0, shOpen: false };

function bar(title, sub) {
  return '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div></div>';
}
function lat(s) { return String(s).replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }); }
function srcLine(label, extra) {
  return '<div class="src"><span class="tag">' + esc(label) + '</span>' + (extra || '') + '</div>';
}
function verseCard(v, label, extraSrc) {
  return '<div class="card text-card">' +
    '<div class="kicker"><span>' + esc(label) + '</span><span>' + esc(v.sn) + ' · ' + ar(v.a) + '</span></div>' +
    '<p class="verse">' + esc(v.t) + '</p>' +
    '<div class="tafsir"><span class="lab">التفسير الميسر</span>' + esc(v.f) + '</div>' +
    srcLine('سورة ' + v.sn + ' — الآية ' + v.a, extraSrc || '') +
    '</div>';
}

function pager(prevAct, nextAct, todayAct, off) {
  return '<div class="pager">' +
    '<button class="btn ghost" data-act="' + prevAct + '">اللي قبله</button>' +
    '<button class="count" data-act="' + todayAct + '"' + (off === 0 ? ' disabled' : '') + '>' +
    (off === 0 ? 'النهارده' : 'رجّع للنهارده') + '</button>' +
    '<button class="btn ghost" data-act="' + nextAct + '">اللي بعده</button>' +
    '</div>';
}
function kindHabit(kind) {
  return App.state.habits.filter(function (x) { return x.kind === kind; })[0] || null;
}
function markBtn(kind) {
  var h = kindHabit(kind);
  if (!h) return '';
  var on = !!((App.state.days[key(new Date())] || {})[h.id]);
  return '<button class="btn block' + (on ? ' ghost' : ' primary') + '" style="margin-top:10px" data-act="mark" data-id="' + esc(h.id) + '">' +
    (on ? '✓ متعلّم عليها النهارده' : 'علّم عليها النهارده') + '</button>';
}
App.actions['mark'] = function (t) {
  var id = t.getAttribute('data-id');
  var k = key(new Date());
  var day = App.state.days[k] || (App.state.days[k] = {});
  if (day[id]) { App.toast('متعلّم عليها خلاص'); return; }
  day[id] = 1;
  App.save(); App.toast('اتعلّم عليها ✓'); App.render();
};

function pick(list, off) { return list[((App.dayIndex() + off) % list.length + list.length) % list.length]; }

/* ---------------- hadith ---------------- */
App.screens.hadith = function () {
  var list = C.hadiths.filter(function (x) { return !x.off; });
  var h = list[((App.dayIndex() + state.hadithOff) % list.length + list.length) % list.length];
  var idx = ((App.dayIndex() + state.hadithOff) % list.length + list.length) % list.length;
  var html = bar('حديث اليوم', 'من صحيح البخاري');
  html += '<div class="card text-card">' +
    '<div class="kicker"><span>' + (state.hadithOff === 0 ? 'حديث النهارده' : 'حديث تاني') + '</span><span>' + ar(idx + 1) + ' من ' + ar(list.length) + '</span></div>' +
    '<p class="hadith">' + esc(h.t) + '</p>' +
    (h.sh ? '<div class="sharh">' +
      '<button class="btn ghost block" data-act="sh-toggle">' + (state.shOpen ? 'اقفل الشرح' : 'اقرا الشرح') + '</button>' +
      (state.shOpen ? '<div class="shbody">' +
        '<div class="shtxt">' + esc(h.sh.t) + '</div>' +
        '<div class="shsrc">شرح مختصر بكلامنا، مبني على الحديث وشرحه في «الدرر السنية — الموسوعة الحديثية». <a href="' + esc(h.sh.u) + '" target="_blank" rel="noopener">الشرح الكامل</a></div>' +
        '</div>' : '') +
      '</div>' : '') +
    srcLine('صحيح البخاري — حديث ' + h.n, '<span class="tag">صحيح</span>') +
    pager('hadith-prev', 'hadith-next', 'hadith-today', state.hadithOff) +
    markBtn('hadith') +
    '</div>';
  html += '<p class="note">النص منقول زي ما هو من صحيح البخاري على sunnah.com، وكل الأحاديث في التطبيق متأكد منها واحدة واحدة.</p>';
  return html;
};
App.actions['sh-toggle'] = function () {
  var y = window.scrollY;
  state.shOpen = !state.shOpen;
  App.render();
  window.scrollTo(0, y);
};
App.actions['hadith-next'] = function () { state.hadithOff++; state.shOpen = false; App.render(); };
App.actions['hadith-prev'] = function () { state.hadithOff--; state.shOpen = false; App.render(); };
App.actions['hadith-today'] = function () { state.hadithOff = 0; App.render(); };

/* ---------------- ayah ---------------- */
App.screens.ayah = function () {
  var v = pick(C.ayahs, state.ayahOff);
  var html = bar('آية وتفسير', 'آية النهارده مع تفسيرها');
  html += verseCard(v, state.ayahOff === 0 ? 'آية النهارده' : 'آية تانية');
  html += pager('ayah-prev', 'ayah-next', 'ayah-today', state.ayahOff);
  html += '<div class="btns"><button class="btn block" data-act="go" data-to="#/surahs">اختار سورة تقراها آية آية</button></div>';
  html += markBtn('ayah');
  html += '<p class="note">الآية من نص المصحف، والتفسير من «التفسير الميسر» — مجمع الملك فهد لطباعة المصحف الشريف.</p>';
  return html;
};
App.actions['ayah-next'] = function () { state.ayahOff++; App.render(); };
App.actions['ayah-prev'] = function () { state.ayahOff--; App.render(); };
App.actions['ayah-today'] = function () { state.ayahOff = 0; App.render(); };

/* ---------------- dua ---------------- */
function duaPool() {
  var seen = {}, q = [], s = [];
  C.duas.forEach(function (d) { seen[d.s + ':' + d.a] = 1; q.push({ kind: 'quran', t: d.t, f: d.f, sn: d.sn, s: d.s, a: d.a }); });
  C.duaList.forEach(function (d) {
    if (d.kind === 'sunnah') { s.push(d); return; }
    if (!d.f || seen[d.s + ':' + d.a]) return;
    seen[d.s + ':' + d.a] = 1; q.push(d);
  });
  var out = [], n = Math.max(q.length, s.length), i;
  for (i = 0; i < n; i++) { if (s[i]) out.push(s[i]); if (q[i]) out.push(q[i]); }
  return out;
}
function srcTags(d) {
  return '<span class="tag">' + esc(d.src) + '</span>' + (d.grade ? '<span class="tag">' + esc(d.grade) + '</span>' : '');
}
function duaCard(d, left, right, withTafsir) {
  return '<div class="card text-card">' +
    '<div class="kicker"><span>' + esc(left || '') + '</span><span>' + esc(right || '') + '</span></div>' +
    '<p class="hadith">' + esc(d.t) + '</p>' +
    (withTafsir && d.f ? '<div class="tafsir"><span class="lab">التفسير الميسر</span>' + esc(d.f) + '</div>' : '') +
    srcLine(lat(d.src), d.grade ? '<span class="tag">' + esc(d.grade) + '</span>' : '') +
    '</div>';
}
App.screens.dua = function () {
  var pool = duaPool();
  var d = pick(pool, state.duaOff);
  var idx = ((App.dayIndex() + state.duaOff) % pool.length + pool.length) % pool.length;
  var isQ = d.kind === 'quran';
  var lab = state.duaOff === 0 ? 'دعاء النهارده' : 'دعاء تاني';
  var html = bar('دعاء اليوم', isQ ? 'دعاء من القرآن' : 'دعاء من السنة');
  if (isQ && d.f) html += verseCard(d, lab);
  else html += duaCard(d, lab, ar(idx + 1) + ' من ' + ar(pool.length), true);
  html += pager('dua-prev', 'dua-next', 'dua-today', state.duaOff);
  html += markBtn('dua');
  html += '<div class="btns"><button class="btn block" data-act="go" data-to="#/duas">كل الأدعية مصنّفة</button></div>';
  html += '<p class="note">كل دعاء هنا بمصدره: من القرآن بنص المصحف مع التفسير الميسر، ومن السنة من الصحيحين والسنن بأرقام الأحاديث.</p>';
  return html;
};

/* ---------------- all duas ---------------- */
App.screens.duas = function () {
  var html = bar('الأدعية', 'أدعية القرآن والسنة، مصنّفة');
  html += '<div class="list">';
  C.duaCats.forEach(function (c) {
    var n = C.duaList.filter(function (x) { return x.cat === c.id; }).length;
    html += '<button class="row tap" data-act="go" data-to="#/dua-cat/' + esc(c.id) + '">' +
      '<span class="n">' + esc(c.name) + '<small>' + esc(c.sub) + '</small></span>' +
      '<span class="pts">' + n + '</span><span class="arw">›</span></button>';
  });
  html += '</div>';
  html += '<p class="note">كل دعاء بمصدره: الكتاب ورقم الحديث، أو السورة والآية. النصوص منقولة حرفيًا من المصدر.</p>';
  return html;
};
App.screens['dua-cat'] = function (arg) {
  var c = C.duaCats.filter(function (x) { return x.id === arg; })[0];
  if (!c) { App.go('#/duas'); return ''; }
  var list = C.duaList.filter(function (x) { return x.cat === c.id; });
  var html = bar(c.name, list.length + ' أدعية · ' + c.sub);
  list.forEach(function (d) {
    html += duaCard(d, d.when || '', d.kind === 'quran' ? 'قرآن' : 'سنة', false);
  });
  html += '<div class="btns"><button class="btn block" data-act="go" data-to="#/duas">باقي الأقسام</button></div>';
  return html;
};
App.actions['dua-next'] = function () { state.duaOff++; App.render(); };
App.actions['dua-prev'] = function () { state.duaOff--; App.render(); };
App.actions['dua-today'] = function () { state.duaOff = 0; App.render(); };

/* ---------------- surah list ---------------- */
App.screens.surahs = function () {
  var html = bar('اختار سورة', 'قصار السور — جزء عمّ');
  html += '<div class="list">';
  C.surahs.forEach(function (s) {
    html += '<button class="srow" data-act="open-surah" data-n="' + s.n + '">' +
      '<span class="num">' + ar(s.n) + '</span>' +
      '<span class="nm">سورة ' + esc(s.name) + '</span>' +
      '<span class="ct">' + ar(s.ayahs.length) + ' آية</span></button>';
  });
  html += '</div>';
  html += '<p class="note">الآيات والتفسير محفوظين جوه التطبيق، فبتشتغل من غير نت.</p>';
  return html;
};
App.actions['open-surah'] = function (t) { state.surah = +t.getAttribute('data-n'); state.pos = 0; App.go('#/surah/' + state.surah); };

/* ---------------- surah reader ---------------- */
App.screens.surah = function (arg) {
  var n = +arg || state.surah || 78;
  var s = C.surahs.filter(function (x) { return x.n === n; })[0];
  if (!s) { App.go('#/surahs'); return ''; }
  state.surah = n;
  if (state.pos >= s.ayahs.length) state.pos = 0;
  var a = s.ayahs[state.pos];
  var html = bar('سورة ' + s.name, ar(s.ayahs.length) + ' آية · جزء عمّ');
  html += '<div class="card text-card">' +
    '<div class="kicker"><span>الآية ' + a.a + '</span><span>' + ar(state.pos + 1) + ' من ' + ar(s.ayahs.length) + '</span></div>' +
    '<p class="verse">' + esc(a.t) + '</p>' +
    '<div class="tafsir"><span class="lab">التفسير الميسر</span>' + esc(a.f) + '</div>' +
    srcLine('سورة ' + s.name + ' — الآية ' + a.a) +
    '</div>';
  html += '<div class="pager">' +
    '<button class="btn ghost" data-act="surah-prev"' + (state.pos === 0 ? ' disabled style="opacity:.4"' : '') + '>السابقة</button>' +
    '<span class="count">' + ar(state.pos + 1) + ' من ' + ar(s.ayahs.length) + '</span>' +
    '<button class="btn primary" data-act="surah-next"' + (state.pos === s.ayahs.length - 1 ? ' disabled style="opacity:.4"' : '') + '>التالية</button>' +
    '</div>';
  html += '<div class="btns"><button class="btn block" data-act="go" data-to="#/surahs">سورة تانية</button></div>';
  return html;
};
App.actions['surah-next'] = function () {
  var s = C.surahs.filter(function (x) { return x.n === state.surah; })[0];
  if (s && state.pos < s.ayahs.length - 1) { state.pos++; App.render(); }
};
App.actions['surah-prev'] = function () { if (state.pos > 0) { state.pos--; App.render(); } };

/* ---------------- istighfar counter ---------------- */
App.screens.counter = function (arg) {
  var id = arg || 'istighfar';
  var today = key(new Date());
  var habit = App.state.habits.filter(function (h) { return h.id === id; })[0] || { name: 'استغفار', points: 1 };
  var day = App.state.counters[today] || (App.state.counters[today] = {});
  var n = day[id] || 0;
  var target = 100;
  var pct = Math.min(1, n / target);
  var R = 108, CIRC = 2 * Math.PI * R;

  var html = bar('عدّاد الاستغفار', 'الهدف ' + ar(target) + ' في اليوم');
  html += '<div class="card"><div class="counter">' +
    '<button class="bigbtn" data-act="count" data-id="' + esc(id) + '" aria-label="زود واحد">' +
    '<svg viewBox="0 0 230 230" aria-hidden="true"><circle class="track" cx="115" cy="115" r="' + R + '"></circle>' +
    '<circle class="bar" id="cbar" cx="115" cy="115" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + (CIRC * (1 - pct)).toFixed(1) + '"></circle></svg>' +
    '<div style="display:flex;flex-direction:column;align-items:center"><div class="num" id="cnum">' + ar(n) + '</div><div class="of">من ' + ar(target) + '</div></div>' +
    '</button>' +
    '<div id="chint">' + hintHTML(n, target) + '</div>' +
    '<div class="btns" id="cbtns" style="justify-content:center">' + btnsHTML(id, n) + '</div>' +
    '</div></div>';
  html += '<p class="note">العداد بيتحفظ لوحده، ولو قفلت التطبيق ورجعت تكمل من نفس الرقم. بكرة يبدأ من صفر.</p>';
  return html;
};


function hintHTML(n, target) {
  return n >= target
    ? '<div class="done">خلصت النهارده ✓ واتعلّم على العادة</div>'
    : '<div class="hint">دوس في أي مكان في الدايرة يزيد واحد.<br>فاضل ' + ar(target - n) + ' لحد ما يتم الـ ١٠٠.</div>';
}
function btnsHTML(id, n) {
  return '<button class="btn" data-act="undo" data-id="' + esc(id) + '"' + (n === 0 ? ' disabled style="opacity:.4"' : '') + '>رجّع واحد</button>' +
    (n > 0 ? '<button class="btn ghost" data-act="reset" data-id="' + esc(id) + '">ابدأ من جديد</button>' : '');
}
function countNow(id) {
  var t = key(new Date());
  return ((App.state.counters[t] || {})[id] || 0);
}
function paintCounter(id) {
  var n = countNow(id), target = 100;
  var CIRC = 2 * Math.PI * 108;
  var num = document.getElementById('cnum'); if (num) num.textContent = ar(n);
  var bar = document.getElementById('cbar'); if (bar) bar.setAttribute('stroke-dashoffset', (CIRC * (1 - Math.min(1, n / target))).toFixed(1));
  var hint = document.getElementById('chint'); if (hint) hint.innerHTML = hintHTML(n, target);
  var btns = document.getElementById('cbtns'); if (btns) btns.innerHTML = btnsHTML(id, n);
}

function setCount(id, v, silent) {
  var today = key(new Date());
  var day = App.state.counters[today] || (App.state.counters[today] = {});
  v = Math.max(0, Math.min(100, v));
  if (v === 0) delete day[id]; else day[id] = v;
  if (!Object.keys(day).length) delete App.state.counters[today];
  var ticks = App.state.days[today] || (App.state.days[today] = {});
  if (v >= 100) ticks[id] = 1;
  else delete ticks[id];
  if (!Object.keys(ticks).length) delete App.state.days[today];
  App.save();
  if (silent && document.getElementById('cnum')) paintCounter(id); else App.render();
}
App.actions['count'] = function (t) {
  var id = t.getAttribute('data-id');
  var today = key(new Date());
  var n = ((App.state.counters[today] || {})[id] || 0);
  if (n >= 100) { App.toast('وصلت ١٠٠ خلاص'); return; }
  setCount(id, n + 1, true);
  if (n + 1 === 100) App.toast('تم الـ ١٠٠ ✓');
};
App.actions['undo'] = function (t) {
  var id = t.getAttribute('data-id');
  var today = key(new Date());
  var n = ((App.state.counters[today] || {})[id] || 0);
  setCount(id, n - 1, true);
};
App.actions['reset'] = function (t) {
  var id = t.getAttribute('data-id');
  setCount(id, 0, true);
};

/* ---------------- adhkar: index, section, reading page ---------------- */
function adhkarData() { return window.YAWMI_ADHKAR || { morning: [], evening: [] }; }
function adhkarDay() {
  var k = App.key(new Date());
  var st = App.state.adhkar || (App.state.adhkar = {});
  var d = st[k] || (st[k] = { m: {}, e: {} });
  if (!d.m) d.m = {};
  if (!d.e) d.e = {};
  return d;
}
function adhkarLeft(part, it) {
  var d = adhkarDay(), v = d[part][it.id];
  return typeof v === 'number' ? v : it.n;
}
function adhkarList(part) { var D = adhkarData(); return part === 'e' ? D.evening : D.morning; }
function adhkarName(part) { return part === 'e' ? 'أذكار المساء' : 'أذكار الصباح'; }
function adhkarDone(part) {
  var l = adhkarList(part), n = 0;
  l.forEach(function (it) { if (adhkarLeft(part, it) === 0) n++; });
  return { done: n, total: l.length };
}
function adhkarCount(n) {
  return n === 1 ? 'مرة واحدة' : n === 2 ? 'مرتين' : n === 3 ? 'ثلاث مرات' : n === 4 ? 'أربع مرات'
    : n === 7 ? 'سبع مرات' : n === 10 ? 'عشر مرات' : n === 100 ? 'مئة مرة' : ar(n) + ' مرات';
}
function adhHomeBtn() {
  return '<button class="back adhhome" data-act="go" data-to="#/" aria-label="المهام اليومية">' +
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
    '</button>';
}
function adhkarIndex() {
  var m = adhkarDone('m'), e = adhkarDone('e');
  var html = '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>الأذكار</h1><div class="sub">تم ' + ar(m.done + e.done) + ' من ' + ar(m.total + e.total) + '</div></div></div>';
  html += '<div class="adhgrid">';
  [['m', 'أذكار الصباح', 'الصبح', m], ['e', 'أذكار المساء', 'بعد العصر', e]].forEach(function (x) {
    var full = x[3].total && x[3].done >= x[3].total;
    html += '<button class="adhsec' + (x[0] === 'e' ? ' eve' : '') + (full ? ' full' : '') + '" data-act="go" data-to="#/adhkar/' + x[0] + '">' +
      '<span class="adhsec-main"><span class="adhsec-t">' + x[1] + '</span>' +
      '<span class="adhsec-s">' + x[2] + '</span></span>' +
      '<span class="adhsec-side"><span class="adhsec-n">' + ar(x[3].total) + ' ذكر</span>' +
      '<span class="adhsec-p">' + (full ? 'خلص ✓' : 'تم ' + ar(x[3].done) + ' من ' + ar(x[3].total)) + '</span></span>' +
      '</button>';
  });
  html += '</div>';
  html += '<p class="note">النصوص منقولة حرفيًا من حصن المسلم. افتح القسم ودوس على الذكر لقراءته وعدّه.</p>';
  return html;
}
App.screens.adhkar = function (arg, arg2) {
  var part = arg === 'e' || arg === 'm' ? arg : null;
  if (!part) return adhkarIndex();
  var list = adhkarList(part);
  var st = adhkarDone(part);
  var full = st.total && st.done >= st.total;
  if (arg2) return adhkarRead(part, arg2, list, st, full);
  var html = '<div class="bar"><button class="back" data-act="go" data-to="#/adhkar" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>' + adhkarName(part) + '</h1><div class="sub">' +
    (full ? '<span class="adhpill done">خلصت ' + adhkarName(part) + '</span>'
      : '<span class="adhpill">تم ' + ar(st.done) + ' من ' + ar(st.total) + '</span>') +
    '</div></div>' + adhHomeBtn() + '</div>';
  html += '<div class="seg adhseg">' +
    '<button class="segbtn" data-act="go" data-to="#/adhkar/m" data-on="' + (part === 'm' ? 1 : 0) + '">صباح</button>' +
    '<button class="segbtn" data-act="go" data-to="#/adhkar/e" data-on="' + (part === 'e' ? 1 : 0) + '">مساء</button>' +
    '</div>';
  html += '<div class="list adhlist">';
  list.forEach(function (it) {
    var left = adhkarLeft(part, it);
    var badge = left === 0 ? 'خلص ✓' : it.n > 1 ? 'باقي ' + ar(left) + ' من ' + ar(it.n) : 'مرة واحدة';
    html += '<button class="adhtap' + (left === 0 ? ' on' : '') + '" data-act="go" data-to="#/adhkar/' + part + '/' + encodeURIComponent(it.id) + '">' +
      '<span class="adht">' + esc(it.t) + '</span>' +
      '<span class="adhmeta"><span class="adhcnt">' + badge + '</span>' +
      '<span class="adhref">حصن المسلم ' + it.ref + (it.q ? ' · ' + lat(it.q) : '') + '</span></span>' +
      '</button>';
  });
  html += '</div>';
  html += '<p class="note">النصوص منقولة حرفيًا من حصن المسلم، والعدد المكتوب على كل ذكر هو عدد مراته في المصدر.</p>';
  return html;
};
function adhkarRead(part, id, list, st, full) {
  var idx = -1;
  list.forEach(function (it, i) { if (it.id === id) idx = i; });
  if (idx < 0) return adhkarIndex();
  var it = list[idx];
  var tail = it.t.slice(-30);
  var showCount = !(tail.indexOf('مرات') >= 0 || tail.indexOf('مرة') >= 0);
  var left = adhkarLeft(part, it);
  var pct = it.n ? Math.round(((it.n - left) / it.n) * 100) : 100;
  var R = 27, C = 2 * Math.PI * R;
  var dash = (C * pct / 100).toFixed(1);
  var prev = idx > 0 ? list[idx - 1].id : null;
  var next = idx < list.length - 1 ? list[idx + 1].id : null;
  var html = '<div class="adhread">';
  html += '<div class="bar"><button class="back" data-act="go" data-to="#/adhkar/' + part + '" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>' + adhkarName(part) + '</h1><div class="sub"><span class="adhpill">' +
    ar(idx + 1) + ' من ' + ar(list.length) + '</span></div></div>' + adhHomeBtn() + '</div>';
  html += '<button class="mushaf' + (left === 0 ? ' on' : '') + '" data-act="adhcount" data-part="' + part + '" data-id="' + esc(it.id) + '">' +
    '<span class="mushaf-t">' + esc(it.t) + '</span>' +
    '<span class="mushaf-rule"></span>' +
    (showCount ? '<span class="mushaf-c">' + adhkarCount(it.n) + '</span>' : '') +
    '<span class="mushaf-ref">حصن المسلم ' + it.ref + (it.q ? ' · ' + lat(it.q) : '') + '</span>' +
    '</button>';
  html += '<div class="adhbar">' +
    (prev ? '<button class="adharr" data-act="go" data-to="#/adhkar/' + part + '/' + encodeURIComponent(prev) + '" aria-label="السابق">‹</button>'
      : '<span class="adharr off">‹</span>') +
    '<button class="adhbig' + (left === 0 ? ' on' : '') + '" data-act="adhcount" data-part="' + part + '" data-id="' + esc(it.id) + '">' +
    '<svg viewBox="0 0 64 64" class="adhring"><circle cx="32" cy="32" r="' + R + '" class="bgc"></circle>' +
    '<circle cx="32" cy="32" r="' + R + '" class="fgc" stroke-dasharray="' + dash + ' ' + C.toFixed(1) + '"></circle></svg>' +
    '<span class="adhn">' + (left === 0 ? '✓' : ar(left)) + '</span>' +
    '</button>' +
    (next ? '<button class="adharr" data-act="go" data-to="#/adhkar/' + part + '/' + encodeURIComponent(next) + '" aria-label="التالي">›</button>'
      : '<span class="adharr off">›</span>') +
    '</div>';
  html += '</div>';
  return html;
}
App.actions['adhcount'] = function (t) {
  var part = t.getAttribute('data-part') === 'e' ? 'e' : 'm';
  var id = t.getAttribute('data-id');
  var list = adhkarList(part);
  var it = list.filter(function (x) { return x.id === id; })[0];
  if (!it) return;
  var d = adhkarDay();
  var left = adhkarLeft(part, it);
  if (left > 0) { d[part][id] = left - 1; App.save(); }
  if (left - 1 === 0) adhkarComplete(part);
  App.renderKeep();
};
function adhkarComplete(part) {
  var list = adhkarList(part);
  if (!list.length) return;
  var all = list.every(function (it) { return adhkarLeft(part, it) === 0; });
  if (!all) return;
  var hid = part === 'e' ? 'adhkar_e' : 'adhkar_m';
  var h = App.state.habits.filter(function (x) { return x.id === hid; })[0];
  if (!h) return;
  var k = App.key(new Date());
  var day = App.state.days[k] || (App.state.days[k] = {});
  if (day[h.id]) return;
  day[h.id] = 1;
  App.save();
  App.toast('خلصت ' + adhkarName(part) + ' ✓ اتعلّمت العادة');
}
})();
