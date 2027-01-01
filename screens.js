(function () {
'use strict';
var App = window.App, C = window.YAWMI_CONTENT;
var ar = App.ar, esc = App.esc, key = App.key;

var state = { hadithOff: 0, ayahOff: 0, duaOff: 0, surah: null, pos: 0, shOpen: false };

function bar(title, sub, backTo) {
  return '<div class="bar"><button class="back" data-act="' + (backTo ? 'go' : 'back') + '"' + (backTo ? ' data-to="' + backTo + '"' : '') + ' aria-label="رجوع">›</button>' +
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
  App.save(); App.toast('اتعلّم عليها ✓'); App.renderKeep();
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
  App.renderKeep();
  window.scrollTo(0, y);
};
App.actions['hadith-next'] = function () { state.hadithOff++; state.shOpen = false; App.renderKeep(); };
App.actions['hadith-prev'] = function () { state.hadithOff--; state.shOpen = false; App.renderKeep(); };
App.actions['hadith-today'] = function () { state.hadithOff = 0; App.renderKeep(); };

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
App.actions['ayah-next'] = function () { state.ayahOff++; App.renderKeep(); };
App.actions['ayah-prev'] = function () { state.ayahOff--; App.renderKeep(); };
App.actions['ayah-today'] = function () { state.ayahOff = 0; App.renderKeep(); };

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
      '<span class="pts">' + ar(n) + '</span><span class="arw">›</span></button>';
  });
  html += '</div>';
  html += '<p class="note">كل دعاء بمصدره: الكتاب ورقم الحديث، أو السورة والآية. النصوص منقولة حرفيًا من المصدر.</p>';
  return html;
};
App.screens['dua-cat'] = function (arg) {
  var c = C.duaCats.filter(function (x) { return x.id === arg; })[0];
  if (!c) { App.go('#/duas'); return ''; }
  var list = C.duaList.filter(function (x) { return x.cat === c.id; });
  var html = bar(c.name, ar(list.length) + ' أدعية · ' + c.sub);
  list.forEach(function (d) {
    html += duaCard(d, d.when || '', d.kind === 'quran' ? 'قرآن' : 'سنة', false);
  });
  html += '<div class="btns"><button class="btn block" data-act="go" data-to="#/duas">باقي الأقسام</button></div>';
  return html;
};
App.actions['dua-next'] = function () { state.duaOff++; App.renderKeep(); };
App.actions['dua-prev'] = function () { state.duaOff--; App.renderKeep(); };
App.actions['dua-today'] = function () { state.duaOff = 0; App.renderKeep(); };

/* ---------------- surah list ---------------- */
/* ---------------- فهرس صفحات الآيات (quran/apages.js) ---------------- */
var QCH2 = 10, QMEM2 = {};
function qchunk2(page) { return Math.ceil(page / QCH2); }
function qload2(page) {
  var c = qchunk2(page);
  if (window.QP && window.QP[c]) { QMEM2[c] = window.QP[c]; return Promise.resolve(window.QP[c]); }
  if (QMEM2[c]) return Promise.resolve(QMEM2[c]);
  return new Promise(function (res, rej) {
    var sc = document.createElement('script');
    sc.src = 'quran/p' + ('00' + c).slice(-3) + '.js';
    sc.onload = function () { var d = window.QP && window.QP[c]; if (d) { QMEM2[c] = d; res(d); } else { rej(new Error('empty')); } };
    sc.onerror = function () { rej(new Error('net')); };
    document.head.appendChild(sc);
  });
}
function qrows2(page) {
  var c = qchunk2(page), d = QMEM2[c] || (window.QP && window.QP[c]);
  if (!d) return null;
  return d[(page - 1) % QCH2] || null;
}
/* البسملة بتيجي ملزوقة في أول آية من ١١٠ سور في بيانات المصحف — بنفصلها ونعرضها لوحدها فوق */
function splitBism(tx) {
  var t = String(tx || '').replace(/^\uFEFF/, '');
  var D = /[\u064B-\u0652\u0670\u0653-\u0655\u06D6-\u06ED\u200f\u0640]/;
  var plain = '', map = [], i;
  for (i = 0; i < t.length; i++) { if (!D.test(t.charAt(i))) { plain += t.charAt(i); map.push(i); } }
  var p2 = plain.replace(/\u0671/g, '\u0627');
  if (p2.indexOf('\u0628\u0633\u0645') !== 0) return ['', t];
  var e = p2.indexOf('\u0627\u0644\u0631\u062d\u064a\u0645');
  if (e === -1) return ['', t];
  var cut = map[e + 6] + 1;
  var b = t.slice(0, cut).trim();
  var rest = t.slice(cut).replace(/^[\u064B-\u0652\u0670\u0653-\u0655\u06D6-\u06ED\u200f\u0640\s]*/, '');
  return [b, rest];
}
function apageOf(n, a) {
  var r = (window.QAP || {})[n] || [], k = 0;
  for (var i = 0; i < r.length; i++) { k += r[i][1]; if (a <= k) return r[i][0]; }
  return (window.QIDX || {})[n] || 1;
}
function ayahText(n, a) {
  var rows = qrows2(apageOf(n, a));
  if (!rows) return null;
  for (var i = 0; i < rows.length; i++) { if (+rows[i][0] === n && +rows[i][1] === a) return rows[i][2]; }
  return null;
}
/* التفسير الميسر الكامل: ١٠ ملفات في quran/tfNN.js، والخريطة دي بتقول كل سورة في أنهي ملف */
var TFMAP = {"1":0,"2":0,"3":0,"4":0,"5":1,"6":1,"7":1,"8":1,"9":2,"10":2,"11":2,"12":2,"13":2,"14":2,"15":2,"16":3,"17":3,"18":3,"19":3,"20":3,"21":3,"22":3,"23":4,"24":4,"25":4,"26":4,"27":4,"28":4,"29":4,"30":5,"31":5,"32":5,"33":5,"34":5,"35":5,"36":5,"37":5,"38":5,"39":5,"40":6,"41":6,"42":6,"43":6,"44":6,"45":6,"46":6,"47":6,"48":6,"49":6,"50":6,"51":6,"52":6,"53":7,"54":7,"55":7,"56":7,"57":7,"58":7,"59":7,"60":7,"61":7,"62":7,"63":7,"64":7,"65":7,"66":7,"67":7,"68":7,"69":7,"70":7,"71":8,"72":8,"73":8,"74":8,"75":8,"76":8,"77":8,"78":8,"79":8,"80":8,"81":8,"82":8,"83":8,"84":8,"85":9,"86":9,"87":9,"88":9,"89":9,"90":9,"91":9,"92":9,"93":9,"94":9,"95":9,"96":9,"97":9,"98":9,"99":9,"100":9,"101":9,"102":9,"103":9,"104":9,"105":9,"106":9,"107":9,"108":9,"109":9,"110":9,"111":9,"112":9,"113":9,"114":9};
var TFLOAD = {};
function tfChunkOf(n) { return TFMAP[n]; }
function tfLoaded(ci) { return !!(window.TF && window.TF[ci]); }
function tfLoad(ci) {
  if (ci == null) return Promise.reject(new Error('none'));
  if (TFLOAD[ci]) return TFLOAD[ci];
  TFLOAD[ci] = new Promise(function (res, rej) {
    var sc = document.createElement('script');
    sc.src = 'quran/tf' + ('0' + (ci + 1)).slice(-2) + '.js';
    sc.onload = function () { res(true); };
    sc.onerror = function () { rej(new Error('net')); };
    document.head.appendChild(sc);
  });
  return TFLOAD[ci];
}
function tafsirOf(n, a) {
  var ci = tfChunkOf(n), i;
  if (ci != null) {
    if (tfLoaded(ci)) {
      var arr = (window.TF[ci] || {})[n];
      if (arr) { for (i = 0; i < arr.length; i++) { if (+arr[i][0] === a) return arr[i][1]; } }
    } else {
      return null;   // الملف لسه بيتحمّل
    }
  }
  for (i = 0; i < C.ayahs.length; i++) { if (C.ayahs[i].s === n && C.ayahs[i].a === a && C.ayahs[i].f) return C.ayahs[i].f; }
  var s = C.surahs.filter(function (x) { return x.n === n; })[0];
  if (s) { for (i = 0; i < s.ayahs.length; i++) { if (s.ayahs[i].a === a && s.ayahs[i].f) return s.ayahs[i].f; } }
  return '';
}
function _oldTafsirOf(n, a) {
  var i;
  for (i = 0; i < C.ayahs.length; i++) { if (C.ayahs[i].s === n && C.ayahs[i].a === a && C.ayahs[i].f) return C.ayahs[i].f; }
  var s = C.surahs.filter(function (x) { return x.n === n; })[0];
  if (s) { for (i = 0; i < s.ayahs.length; i++) { if (s.ayahs[i].a === a && s.ayahs[i].f) return s.ayahs[i].f; } }
  return '';
}

/* ---------------- surahs list (كل السور) ---------------- */
App.screens.surahs = function () {
  var QS = window.QS || {}, count = 0, i;
  for (i = 1; i <= 114; i++) if (QS[i]) count++;
  var html = bar('اختار سورة', ar(count) + ' سورة · مصحف المدينة');
  html += '<div class="list">';
  for (i = 1; i <= 114; i++) {
    var m = QS[i];
    if (!m) continue;
    html += '<button class="srow" data-act="open-surah" data-n="' + i + '">' +
      '<span class="num">' + ar(i) + '</span>' +
      '<span class="nm">سورة ' + esc(m.n) + '</span>' +
      '<span class="ct">' + ar(m.c) + ' آية</span></button>';
  }
  html += '</div>';
  html += '<p class="note">نص المصحف كامل محفوظ جوه التطبيق، فكل السور بتشتغل من غير نت. والتفسير الميسر موجود لكل آية في القرآن.</p>';
  return html;
};
App.actions['open-surah'] = function (t) {
  state.surah = +t.getAttribute('data-n');
  state.pos = 1;
  App.go('#/surah/' + state.surah);
};

/* ---------------- surah reader: سورة ← آية + تفسير ---------------- */
App.screens.surah = function (arg) {
  var QS = window.QS || {};
  var n = +arg || state.surah || 1;
  var m = QS[n];
  if (!m) { App.go('#/surahs'); return ''; }
  state.surah = n;
  var total = m.c;
  var a = (state.pos >= 1 && state.pos <= total) ? state.pos : 1;
  state.pos = a;

  var html = bar('سورة ' + m.n, ar(total) + ' آية · ' + m.t);
  var tx = ayahText(n, a);
  if (tx == null) {
    if (!App.surahErr) {
      qload2(apageOf(n, a)).then(function () { App.surahErr = false; App.renderKeep(); }, function () { App.surahErr = true; App.renderKeep(); });
    }
    html += '<div class="card pad center"><div class="hint">' +
      (App.surahErr ? 'الصفحة محتاجة نت أول مرة عشان تتنزّل، وبعد كده بتتخزن وتشتغل من غير نت.' : 'بيتحمّل…') + '</div>' +
      (App.surahErr ? '<div class="btns"><button class="btn" data-act="surah-retry">جرّب تاني</button></div>' : '') + '</div>';
    return html;
  }
  App.surahErr = false;

  var f = tafsirOf(n, a);
  if (f === null) {
    tfLoad(tfChunkOf(n)).then(function () { App.renderKeep(); }, function () { App.renderKeep(); });
  }
  var sp = (a === 1 && n !== 1 && n !== 9 && n !== 95 && n !== 97) ? splitBism(tx) : ['', tx];
  if (sp[0]) html += '<div class="qbism">' + esc(sp[0]) + '</div>';
  html += '<div class="card text-card">' +
    '<div class="kicker"><span>الآية ' + ar(a) + '</span><span>' + ar(a) + ' من ' + ar(total) + '</span></div>' +
    '<p class="verse">' + esc(sp[1]) + '</p>' +
    (f ? '<div class="tafsir"><span class="lab">التفسير الميسر</span>' + esc(f) + '</div>'
       : f === null ? '<div class="tafsir tafmiss"><span class="lab">التفسير الميسر</span>بيتحمّل…</div>'
       : '<div class="tafsir tafmiss"><span class="lab">التفسير الميسر</span>مفيش تفسير محفوظ للآية دي جوه التطبيق، ومنخترعش تفسير من عندنا.</div>') +
    srcLine('سورة ' + m.n + ' — الآية ' + ar(a)) +
    '</div>';

  html += '<div class="pager">' +
    '<button class="btn ghost" data-act="surah-prev"' + (a <= 1 ? ' disabled style="opacity:.4"' : '') + '>السابقة</button>' +
    '<span class="count">' + ar(a) + ' من ' + ar(total) + '</span>' +
    '<button class="btn primary" data-act="surah-next"' + (a >= total ? ' disabled style="opacity:.4"' : '') + '>التالية</button>' +
    '</div>';

  html += '<div class="sh"><h2>اختار آية</h2><span class="s">' + ar(total) + ' آية</span></div>';
  html += '<div class="aygrid" id="aygrid">';
  for (var k = 1; k <= total; k++) {
    html += '<button class="aychip' + (k === a ? ' on' : '') + '"' + (k === a ? ' id="aycur"' : '') + ' data-act="surah-goto" data-a="' + k + '">' + ar(k) + '</button>';
  }
  html += '</div>';

  html += '<div class="btns"><button class="btn block" data-act="go" data-to="#/surahs">سورة تانية</button></div>';
  html += '<p class="note">نص المصحف: رواية حفص عن عاصم (طبعة quran-uthmani). التفسير: التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف.</p>';

  setTimeout(function () {
    var g = document.getElementById('aygrid'), c = document.getElementById('aycur');
    if (!g || !c) return;
    var gr = g.getBoundingClientRect(), cr = c.getBoundingClientRect();
    g.scrollTop = Math.max(0, g.scrollTop + (cr.top - gr.top) - (g.clientHeight / 2 - cr.height / 2));
  }, 0);
  return html;
};
App.actions['surah-next'] = function () {
  var m = (window.QS || {})[state.surah];
  if (m && state.pos < m.c) { state.pos++; App.renderKeep(); }
};
App.actions['surah-prev'] = function () { if (state.pos > 1) { state.pos--; App.renderKeep(); } };
App.actions['surah-goto'] = function (t) { state.pos = +t.getAttribute('data-a') || 1; App.renderKeep(); };
App.actions['surah-retry'] = function () { App.surahErr = false; App.renderKeep(); };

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
  if (silent && document.getElementById('cnum')) paintCounter(id); else App.renderKeep();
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
  return '<button class="back adhhome homeb" data-act="go" data-to="' + App.homeTo() + '" aria-label="المهام اليومية">' +
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
    '</button>';
}
function adhkarIndex() {
  var m = adhkarDone('m'), e = adhkarDone('e');
  var html = '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>الأذكار</h1><div class="sub">تم ' + ar(m.done + e.done) + ' من ' + ar(m.total + e.total) + '</div></div>' + adhHomeBtn() + '</div>';
  var SUN = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M18.2 5.8l-1.4 1.4M7.2 16.8l-1.4 1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/></svg>';
  html += [['m', 'أذكار الصباح', 'الصبح', m, SUN], ['e', 'أذكار المساء', 'بعد العصر', e, MOON]].map(function (x) {
    var full = x[3].total && x[3].done >= x[3].total;
    return '<div class="sh sec"><button class="sech" data-act="go" data-to="#/adhkar/' + x[0] + '">' +
      '<span class="secic">' + x[4] + '</span>' +
      '<span class="tt"><h2>' + x[1] + '</h2><span class="s2">' + x[2] + ' · ' + (full ? 'خلص ✓' : 'تم ' + ar(x[3].done) + ' من ' + ar(x[3].total)) + '</span></span>' +
      '<span class="cnt">' + ar(x[3].total) + ' ذكر</span>' +
      '<svg class="car" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
  }).join('');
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

/* ---------------- قارئ المصحف بالصفحة (٦٠٤ صفحة) ---------------- */
var PHL = '';
var MSTAR = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2L25 8L33 7L32 15L38 20L32 25L33 33L25 32L20 38L15 32L7 33L8 25L2 20L8 15L7 7L15 8Z"/></svg>';
App.screens.page = function (arg) {
  var p = +arg || 1;
  if (!(p >= 1)) p = 1;
  if (p > 604) p = 604;
  var html = bar('القرآن الكريم', '', '');
  var rows = qrows2(p);
  if (!rows) {
    if (!App.pageErr) {
      qload2(p).then(function () { App.pageErr = false; App.renderKeep(); }, function () { App.pageErr = true; App.renderKeep(); });
    }
    html += '<div class="card pad center"><div class="hint">' +
      (App.pageErr ? 'الصفحة محتاجة نت أول مرة عشان تتنزّل، وبعد كده بتتخزن وتشتغل من غير نت.' : 'بيتحمّل…') + '</div>' +
      (App.pageErr ? '<div class="btns"><button class="btn" data-act="page-retry">جرّب تاني</button></div>' : '') + '</div>';
    return html;
  }
  App.pageErr = false;
  var bm = +App.state.qbm || 0;
  html += '<div class="mframe">' +
    '<button class="mrib' + (bm === p ? ' on' : '') + '" data-act="bm-toggle" aria-label="إشارة مرجعية" aria-pressed="' + (bm === p ? 'true' : 'false') + '">' +
    '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M3 3h18v26l-9-6.4L3 29z"/></svg></button>' +
    '<div class="mpage">' +
    '<i class="mcorner c1"></i><i class="mcorner c2"></i><i class="mcorner c3"></i><i class="mcorner c4"></i>';
  var lastS = 0, hit = false;
  rows.forEach(function (r) {
    var sn = +r[0], ay = +r[1], tx = String(r[2] || '');
    if (sn !== lastS) {
      if (lastS) html += '</p>';
      lastS = sn;
      var m = (window.QS || {})[sn] || { n: '', c: 0, t: '' };
      html += '<div class="mbanner">' +
        '<div class="mcirc">' + m.t + '</div>' +
        '<div class="mname">سُورَةُ ' + m.n + '</div>' +
        '<div class="mcirc"><span>آياتها</span><span>' + ar(m.c) + '</span></div>' +
        '</div>';
      if (ay === 1 && sn !== 1 && sn !== 9) html += '<p class="mbasmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>';
      html += '<p class="mayat">';
    }
    if (ay === 1 && sn !== 1 && sn !== 9) { var sp = splitBism(tx); if (sp[0]) tx = sp[1]; }
    var on = (PHL === sn + ':' + ay);
    if (on) hit = true;
    html += '<span class="may' + (on ? ' on' : '') + '"' + (on ? ' id="ayhl"' : '') + '>' + tx +
      ' <span class="mnum">' + MSTAR + '<b>' + ar(ay) + '</b></span></span> ';
  });
  html += '</p><div class="mpageno">' + ar(p) + '</div></div></div>';
  if (hit) PHL = '';
  html += '<div class="mnav">' +
    '<button data-act="page-prev"' + (p <= 1 ? ' disabled' : '') + '>الصفحة السابقة</button>' +
    '<button class="next" data-act="page-next"' + (p >= 604 ? ' disabled' : '') + '>الصفحة التالية</button>' +
    (bm && bm !== p ? '<button class="bmjump" data-act="bm-go" aria-label="إشارة مرجعية"><svg viewBox="0 0 24 32" aria-hidden="true"><path d="M3 3h18v26l-9-6.4L3 29z"/></svg></button>' : '') +
    '</div>';
  if (hit) setTimeout(function () { var e = document.getElementById('ayhl'); if (e) { try { e.scrollIntoView({ block: 'center' }); } catch (err) { e.scrollIntoView(); } } }, 40);
  return html;
};
App.actions['bm-toggle'] = function () {
  var p = +((location.hash || '').split('/')[2]) || 1;
  if (+App.state.qbm === p) { try { delete App.state.qbm; } catch (e) { App.state.qbm = 0; } }
  else App.state.qbm = p;
  App.save(); App.renderKeep();
};
App.actions['bm-go'] = function () {
  var b = +App.state.qbm || 0;
  if (b) App.go('#/page/' + b);
};
App.actions['page-prev'] = function () {
  var p = Math.max(1, (+((location.hash || '').split('/')[2]) || 1) - 1);
  PHL = '';
  App.go('#/page/' + p);
};
App.actions['page-next'] = function () {
  var p = Math.min(604, (+((location.hash || '').split('/')[2]) || 1) + 1);
  PHL = '';
  App.go('#/page/' + p);
};
App.actions['page-retry'] = function () { App.pageErr = false; App.renderKeep(); };
App.actions['open-page'] = function (t) {
  var n = +t.getAttribute('data-n') || 1;
  PHL = '';
  App.go('#/page/' + ((window.QIDX || {})[n] || 1));
};

/* ---------------- البحث في القرآن (أوفلاين) ---------------- */
var SRCH = { list: null, loading: false, waiters: [] };
function srchNorm(t) {
  t = String(t || '').replace(/^\uFEFF/, '');
  var out = '', i, ch, o;
  for (i = 0; i < t.length; i++) {
    ch = t.charAt(i); o = t.charCodeAt(i);
    if ((o >= 0x064B && o <= 0x065F) || o === 0x0670 || (o >= 0x06D6 && o <= 0x06ED) || (o >= 0x08D3 && o <= 0x08FF) || o === 0x0640) continue;
    out += ch;
  }
  out = out.replace(/\u0671/g, '\u0627').replace(/[\u0622\u0623\u0625]/g, '\u0627')
           .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
           .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A');
  return out.replace(/\s+/g, ' ').trim();
}
function srchLoad() {
  if (SRCH.list && SRCH.list.length) return Promise.resolve(SRCH.list);
  if (SRCH.loading) return new Promise(function (res) { SRCH.waiters.push(res); });
  SRCH.loading = true;
  var pages = [], p;
  for (p = 1; p <= 604; p += 10) pages.push(p);
  return Promise.all(pages.map(function (x) { return qload2(x).catch(function () { return null; }); })).then(function () {
    var out = [], seen = {};
    Object.keys(window.QP || {}).forEach(function (c) {
      (window.QP[c] || []).forEach(function (pg) {
        (pg || []).forEach(function (t) {
          if (!t || t.length !== 3) return;
          var k = t[0] + ':' + t[1];
          if (seen[k]) return;
          seen[k] = 1;
          out.push([t[0], t[1], String(t[2]).replace(/^\uFEFF/, ''), srchNorm(t[2])]);
        });
      });
    });
    out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    SRCH.list = out.length ? out : null; SRCH.loading = false;
    SRCH.waiters.forEach(function (f) { f(out); });
    SRCH.waiters = [];
    return out;
  });
}
function srchSkel(t) {
  return String(t || '').replace(/[\u0627\u0648\u064A]/g, '');
}
function srchPass(list, toks, fn) {
  var res = [], total = 0, i, j, it, hay, hit;
  for (i = 0; i < list.length; i++) {
    it = list[i];
    hay = fn ? fn(it[3]) : it[3];
    hit = true;
    for (j = 0; j < toks.length; j++) { if (hay.indexOf(toks[j]) < 0) { hit = false; break; } }
    if (hit) { total++; if (res.length < 100) res.push(it); }
  }
  return { list: res, total: total };
}
function srchRun(q) {
  var list = SRCH.list || [], nq = srchNorm(q), toks = nq.split(' ').filter(function (x) { return x.length > 1; });
  if (!nq || !toks.length) return { list: [], total: 0 };
  var r = srchPass(list, toks);
  if (r.total) return r;
  var sk = toks.map(srchSkel);
  if (sk.some(function (x) { return x.length < 3; })) return { list: [], total: 0 };
  return srchPass(list, sk, srchSkel);
}
function srchCount(n) {
  if (n === 1) return 'نتيجة واحدة';
  if (n === 2) return 'نتيجتان';
  if (n <= 10) return ar(n) + ' نتائج';
  return ar(n) + ' نتيجة';
}
function surahIndexHTML() {
  var QS = window.QS || {}, html = '<div class="list">', i, m;
  for (i = 1; i <= 114; i++) {
    m = QS[i];
    if (!m) continue;
    html += '<button class="srow" data-act="open-page" data-n="' + i + '">' +
      '<span class="num">' + ar(i) + '</span>' +
      '<span class="nm">سورة ' + esc(m.n) + '</span>' +
      '<span class="ct">' + ar(m.c) + ' آية</span></button>';
  }
  return html + '</div>';
}
function srchBodyHTML(q) {
  if (!String(q || '').trim()) return surahIndexHTML();
  return srchResultsHTML(q);
}
var SICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.6"/><path d="M16.2 16.2 21 21"/></svg>';
App.screens.search = function () {
  var q = (App.state.searchQ || '');
  var html = bar('القرآن الكريم', '', '#/quran');
  html += '<div class="srch' + (String(q || '').trim() ? ' has' : '') + '">' +
    '<span class="sic">' + SICON + '</span>' +
    '<input id="qsearch" data-draft="1" type="search" autocomplete="off" placeholder="اكتب كلمة" value="' + esc(q) + '" aria-label="بحث في القرآن">' +
    '<button class="sx" data-act="qclear" aria-label="مسح">×</button>' +
    '</div>';
  html += '<div id="qres">' + srchBodyHTML(q) + '</div>';
  return html;
};
App.actions['qclear'] = function () {
  App.state.searchQ = '';
  var i = document.getElementById('qsearch');
  if (i) { i.value = ''; try { i.blur(); } catch (e) {} }
  var w = document.querySelector('.srch');
  if (w) w.classList.remove('has');
  var b2 = document.getElementById('qres');
  if (b2) b2.innerHTML = srchBodyHTML('');
};
function srchResultsHTML(q) {
  if (!SRCH.list) return '<p class="note">بيدوّر في المصحف…</p>';
  if (!String(q || '').trim()) return '';
  var rr = srchRun(q), QS = window.QS || {};
  if (!rr.total) return '<p class="note">مفيش آية فيها الكلمة دي.</p>';
  var html = '<div class="scount">' + srchCount(rr.total) + '</div><div class="list">';
  rr.list.forEach(function (x) {
    var nm = (QS[x[0]] || {}).n || '';
    html += '<button class="row tap" data-act="gosurah" data-s="' + x[0] + '" data-a="' + x[1] + '">' +
      '<span class="n">سورة ' + nm + ' · ' + ar(x[1]) + '<small>' + esc(x[2].slice(0, 110)) + (x[2].length > 110 ? '…' : '') + '</small></span>' +
      '<span class="arw">›</span></button>';
  });
  return html + '</div>';
}
App.actions['gosurah'] = function (t) {
  var n = +t.getAttribute('data-s') || 1, a = +t.getAttribute('data-a') || 1;
  state.surah = n; state.pos = a;
  PHL = n + ':' + a;
  App.go('#/page/' + apageOf(n, a));
};
if (!window.__qsearchBound) {
  window.__qsearchBound = 1;
  var qsT = null;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || t.id !== 'qsearch') return;
    App.state.searchQ = t.value;
    var box = document.getElementById('qres');
    var run = function () {
      var b2 = document.getElementById('qres');
      if (b2) b2.innerHTML = srchBodyHTML(App.state.searchQ);
      var w = document.querySelector('.srch');
      if (w) w.classList.toggle('has', !!String(App.state.searchQ || '').trim());
    };
    if (String(App.state.searchQ || '').trim() && !SRCH.list) { run(); srchLoad().then(run); }
    clearTimeout(qsT);
    qsT = setTimeout(run, 220);
  }, true);
}

})();
