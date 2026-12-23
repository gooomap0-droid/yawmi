/* يومي — حفظ القرآن: خطة يومية، تقدم لكل سورة، ومراجعة متباعدة (يوم، ٣، ٧، ٣٠) */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc, key = App.key;

/* فترات المراجعة بالأيام حسب المرحلة */
var STEPS = [1, 3, 7, 30, 90];
var STAGE_NAME = ['جديد', 'مراجعة قريبة', 'ثابت', 'متين', 'راسخ', 'خلصت'];

function bar(title, sub) {
  return '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div></div>';
}
function S() {
  var s = App.state.hifz;
  if (!s || typeof s !== 'object') s = App.state.hifz = {};
  if (!Array.isArray(s.units)) s.units = [];
  if (!s.log || typeof s.log !== 'object') s.log = {};
  if (!s.plan || typeof s.plan !== 'object') s.plan = null;
  return s;
}
function tk() { return key(new Date()); }

/* ---------- عدد الكلمات في الجلسة ---------- */
var WORDS_DEF = 10, WORDS_CHOICES = [5, 10, 15, 20];
function wordsOf(t) { return String(t || '').trim().split(/\s+/).filter(function (w) { return w.length; }).length; }
function targetWords() { var w = +S().words; return (w > 0 && w <= 100) ? Math.round(w) : WORDS_DEF; }
function setWords(n) { S().words = Math.max(1, Math.min(100, Math.round(n) || WORDS_DEF)); App.save(); }
function numFrom(v) {
  var t = String(v || '').replace(/[\u0660-\u0669]/g, function (c) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(c)); });
  var m = t.match(/\d{1,3}/);
  return m ? +m[0] : 0;
}
function daysWord(n) { return n === 1 ? 'بكرة' : n === 2 ? 'بعد يومين' : 'بعد ' + ar(n) + ' أيام'; }
function ayahWord(n) { return n === 1 ? 'آية' : n === 2 ? 'آيتين' : n <= 10 ? 'آيات' : 'آية'; }
function addDays(k, n) {
  var p = String(k).split('-');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  d.setDate(d.getDate() + n);
  return key(d);
}
/* الاختيار بيتحفظ عشان إعادة الرسم ما ترجّعش السورة الأولى */
document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'hf-surah') App.hfPick = +e.target.value;
});
function smeta(n) {
  var m = (window.QS && window.QS[n]) || null;
  return { name: m ? m.n : 'سورة ' + ar(n), c: m ? m.c : 0 };
}
function unitById(id) {
  var u = S().units;
  for (var i = 0; i < u.length; i++) if (u[i].id === id) return u[i];
  return null;
}
function rangeText(u) {
  return smeta(u.s).name + ' ' + ar(u.a1) + (u.a2 !== u.a1 ? '–' + ar(u.a2) : '');
}
function dueList() {
  var t = tk();
  return S().units.filter(function (u) { return u.stage > 0 && u.due && u.due <= t; })
    .sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
}
function newUnit() {
  var s = S(), p = s.plan;
  if (!p) return null;
  for (var i = 0; i < s.units.length; i++) {
    var u = s.units[i];
    if (u.s === p.s && u.stage === 0) return u;
  }
  return null;
}
function memAyahs(surah) {
  var n = 0;
  S().units.forEach(function (u) { if (u.s === surah && u.stage > 0) n += (u.a2 - u.a1 + 1); });
  return n;
}
function streak() {
  var log = S().log, d = new Date(), n = 0;
  while (log[key(d)] && n < 3650) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function todayDone() { return !!S().log[tk()]; }
function markDone() { var s = S(), t = tk(); s.log[t] = (s.log[t] || 0) + 1; }

/* ---------- نص الآيات من ملفات التطبيق نفسها ---------- */
var MEM = {};
function chunkOf(p) { return Math.ceil(p / 10); }
function loadChunk(c) {
  return new Promise(function (res) {
    if (MEM[c]) return res();
    if (window.QP && window.QP[c]) { MEM[c] = window.QP[c]; return res(); }
    var sc = document.createElement('script');
    sc.src = 'quran/p' + ('00' + c).slice(-3) + '.js';
    sc.onload = function () { MEM[c] = window.QP && window.QP[c]; res(); };
    sc.onerror = function () { res(); };
    document.head.appendChild(sc);
  });
}
function pageRows(p) { var d = MEM[chunkOf(p)]; return d ? d[(p - 1) % 10] : null; }
async function ayahText(s, a1, a2) {
  var start = (window.QIDX && window.QIDX[s]) || 1, out = [], p = start, guard = 0;
  var want = a2 - a1 + 1;
  while (out.length < want && guard++ < 60) {
    await loadChunk(chunkOf(p));
    var rows = pageRows(p) || [], seen = false;
    rows.forEach(function (r) { if (r[0] === s) { seen = true; if (r[1] >= a1 && r[1] <= a2) out.push(r); } });
    if (!seen && out.length) break;
    p++;
  }
  return out;
}

async function surahAyahs(su) {
  var total = smeta(su).c || 0;
  var start = (window.QIDX && window.QIDX[su]) || 1, out = [], p = start, guard = 0;
  while (out.length < total && guard++ < 80) {
    await loadChunk(chunkOf(p));
    var rows = pageRows(p) || [], passed = false;
    rows.forEach(function (r) {
      if (r[0] === su) { if (r[1] >= 1 && r[1] <= total) out.push(r); }
      else if (r[0] > su) passed = true;
    });
    if (passed) break;
    p++;
  }
  return out;
}

/* ---------- الشاشة ---------- */
App.screens.hifz = function () {
  var s = S();
  if (App.hfUnit) return unitScreen(unitById(App.hfUnit));

  var p = s.plan, html = '';
  var due = dueList(), nu = newUnit(), st = streak();

  var psub = p ? 'خطة ' + smeta(p.s).name + ' · ' + ar(p.w || p.per || targetWords()) + (p.w ? ' كلمة في الجلسة' : ' آية في اليوم') : 'اختار اللي عايز تحفظه';
  html += bar('حفظ القرآن', psub);

  if (!p) {
    html += '<div class="card pad"><div class="hint" style="margin:0 0 10px">اختار سورة، وحدد كام كلمة تحفظها في الجلسة. التطبيق يقسّم السورة على جلسات، ويجدول لك مراجعة بعد يوم، ٣ أيام، أسبوع، وشهر.</div>' +
      '<div class="tblab">السورة</div>' + surahPicker() +
      '<div class="tblab">كام كلمة في الجلسة</div>' + wordsPicker(targetWords()) +
      '<div class="btns" style="margin-top:12px"><button class="btn primary block" data-act="hf-start">ابدأ الخطة</button></div>' +
      '<p class="hint">المصحف محفوظ في التطبيق، فتقدر تفتح الآيات من غير نت.</p></div>';
    return html;
  }

  /* ملخص */
  var total = smeta(p.s).c, mem = memAyahs(p.s), pct = total ? Math.round(mem / total * 100) : 0;
  html += '<div class="card pad" style="margin-bottom:12px">' +
    '<div class="kv"><span>ستريك</span><span class="v" style="font-weight:700;color:var(--teal)">' + (st ? ar(st) + (st === 1 ? ' يوم' : ' أيام') : 'ابدأ النهارده') + '</span></div>' +
    '<div class="kv"><span>محفوظ من ' + esc(smeta(p.s).name) + '</span><span class="v">' + ar(mem) + ' من ' + ar(total) + ' آية</span></div>' +
    '<div class="hfbar"><span style="width:' + pct + '%"></span></div>' +
    '</div>';

  /* النهارده */
  html += '<div class="sh"><h2>النهارده</h2><span class="s">' + (due.length ? ar(due.length) + ' للمراجعة' : 'مفيش مراجعة') + '</span></div>';
  if (nu) {
    html += '<button class="card pad hfnew" data-act="hf-open" data-id="' + esc(nu.id) + '" style="width:100%;text-align:right">' +
      '<div class="hfk">ورد الحفظ</div>' +
      '<div class="hft">' + esc(rangeText(nu)) + '</div>' +
      '<div class="hfs">' + (nu.w ? ar(nu.w) + ' كلمة · ' : '') + 'دوس تفتح الآيات وتحفظها</div></button>';
  } else {
    html += '<div class="card pad center"><div class="hint">خلصت السورة كلها في الخطة. تقدر تبدأ سورة تانية من تحت.</div></div>';
  }
  if (due.length) {
    html += '<div class="list" style="margin-top:10px">';
    due.slice(0, 8).forEach(function (u) {
      html += '<button class="mrow hfrow" data-act="hf-open" data-id="' + esc(u.id) + '">' +
        '<span>' + esc(rangeText(u)) + '</span>' +
        '<span class="v">' + (u.due < tk() ? 'متأخرة' : 'النهارده') + '</span></button>';
    });
    html += '</div>';
    if (due.length > 8) html += '<p class="note">وفيه ' + ar(due.length - 8) + ' مراجعة تانية مستنية.</p>';
  }

  /* التقدم */
  var surahs = {};
  s.units.forEach(function (u) { if (u.stage > 0) surahs[u.s] = true; });
  var keys = Object.keys(surahs).map(Number);
  if (keys.length) {
    html += '<div class="sh"><h2>التقدم</h2></div><div class="list">';
    keys.sort(function (a, b) { return a - b; }).forEach(function (n) {
      var t2 = smeta(n).c, m2 = memAyahs(n);
      html += '<div class="mrow"><span>' + esc(smeta(n).name) + '</span><span class="v">' + ar(m2) + ' من ' + ar(t2) + '</span></div>';
    });
    html += '</div>';
  }

  /* الخطة */
  html += '<div class="sh"><h2>الخطة</h2></div><div class="card pad">' +
    '<div class="tblab">السورة</div>' + surahPicker(p.s) +
    '<div class="tblab">كام كلمة في الجلسة</div>' + wordsPicker(targetWords()) + shortNote() +
    '<div class="btns" style="margin-top:12px"><button class="btn block" data-act="hf-apply">تطبيق الخطة</button></div>' +
    '<p class="hint">تغيير العدد بيعيد تقسيم اللي لسه ما حفظتهوش، واللي حفظته بيفضل محفوظ. بنقسّم بالكلمات ومش بنقسّم آية نصين، فممكن الورد يزيد شوية عن العدد.</p></div>';
  html += '<p class="note">المراجعة بترجعلك بعد يوم، ٣ أيام، أسبوع، شهر، وتلات شهور — ولو غلطت فيها بترجع تاني بعد يوم.</p>';
  return html;
};

function surahPicker(cur) {
  cur = App.hfPick || cur || 1;
  var o = '<select id="hf-surah" class="tbinput hfsel">';
  for (var i = 1; i <= 114; i++) {
    var m = smeta(i);
    o += '<option value="' + i + '"' + (cur === i ? ' selected' : '') + '>' + ar(i) + ' · ' + esc(m.name) + '</option>';
  }
  return o + '</select>';
}
function wordsPicker(cur) {
  var custom = WORDS_CHOICES.indexOf(cur) < 0;
  var o = '<div class="chips wrap hfw">';
  WORDS_CHOICES.forEach(function (n) {
    o += '<button class="chip-btn" data-act="hf-words" data-n="' + n + '" data-on="' + (cur === n ? 1 : 0) + '">' + ar(n) + '</button>';
  });
  o += '</div>';
  o += '<div class="hfwe"><input id="hfWords" inputmode="numeric" maxlength="3" placeholder="رقم تاني" value="' + (custom ? ar(cur) : '') + '" aria-label="عدد الكلمات في الجلسة">' +
    '<button class="btn" data-act="hf-wordsset">حدّد</button></div>' +
    '<p class="note" style="margin:6px 0 0">العدد بيتحفظ على جهازك، ويفضل زي ما هو.</p>';
  return o;
}
function shortNote() {
  var p = S().plan;
  if (!p) return '';
  var w = targetWords();
  var us = S().units.filter(function (u) { return u.s === p.s && u.stage === 0; })
    .sort(function (a, b) { return a.a1 - b.a1; });
  var last = us[us.length - 1];
  if (!last || !last.w || last.w >= w) return '';
  return '<p class="note">آخر ورد في السورة ' + ar(last.w) + ' كلمة بس، أقل من ' + ar(w) + '، لأن ده اللي فاضل. مش بنقسّم آية نصين.</p>';
}

/* ---------- شاشة الآيات ---------- */
function unitScreen(u) {
  if (!u) { App.hfUnit = null; return App.screens.hifz(); }
  var html = bar(rangeText(u), (u.stage > 0 ? 'مراجعة · ' + STAGE_NAME[Math.min(u.stage, 5)] : 'ورد الحفظ') + (u.w ? ' · ' + ar(u.w) + ' كلمة' : ''))
    .replace('data-act="back"', 'data-act="hf-back"');
  if (!App.hfShown) {
    html += '<div class="card pad center hfhide">' +
      '<div class="hint" style="margin:0 0 10px">اقرا الآيات من مصحفك الأول، وبعدين بص عليها تتأكد.</div>' +
      '<div class="btns"><button class="btn primary" data-act="hf-show">وريّني الآيات</button></div></div>';
    html += '<div class="btns two" style="margin-top:12px">' +
      '<button class="btn primary" data-act="hf-ok" data-id="' + esc(u.id) + '">' + (u.stage > 0 ? 'فاكرها' : 'حفظتها') + '</button>' +
      '<button class="btn" data-act="hf-no" data-id="' + esc(u.id) + '">' + (u.stage > 0 ? 'مش فاكرها' : 'لسه') + '</button></div>';
    return html;
  }
  var rows = App.hfText;
  if (!rows || !rows.length) {
    if (!App.hfErr) {
      ayahText(u.s, u.a1, u.a2).then(function (r) { App.hfText = r; App.hfErr = !r.length; App.render(); });
    }
    return html + '<div class="card pad center"><div class="hint">' + (App.hfErr ? 'مش عارف أحمّل الآيات دلوقتي. جرّب تاني.' : 'بيتحمّل…') + '</div>' +
      (App.hfErr ? '<div class="btns"><button class="btn" data-act="hf-retry">جرّب تاني</button></div>' : '') + '</div>';
  }
  html += '<div class="mushaf"><div class="qbody">';
  rows.forEach(function (r) { html += '<span class="ay">' + r[2] + ' <span class="orn">' + ar(r[1]) + '</span></span> '; });
  html += '</div></div>';
  html += '<div class="btns two" style="margin-top:12px">' +
    '<button class="btn primary" data-act="hf-ok" data-id="' + esc(u.id) + '">' + (u.stage > 0 ? 'فاكرها' : 'حفظتها') + '</button>' +
    '<button class="btn" data-act="hf-no" data-id="' + esc(u.id) + '">' + (u.stage > 0 ? 'مش فاكرها' : 'لسه') + '</button></div>';
  return html;
}

/* ---------- الأكشنز ---------- */
App.actions['hf-words'] = function (el) {
  var n = +el.getAttribute('data-n') || 0;
  if (n) setWordsNow(n);
};
App.actions['hf-wordsset'] = function () {
  var el = document.getElementById('hfWords');
  var n = numFrom(el ? el.value : '');
  if (!n) { App.toast('اكتب رقم من ١ لـ ١٠٠'); return; }
  setWordsNow(n);
};
function setWordsNow(n) {
  setWords(n);
  var w = targetWords(), p = S().plan;
  if (p) { planFor(p.s, w); return; }
  App.renderKeep();
  App.toast('هنحفظ ' + ar(w) + ' كلمة في الجلسة');
}
App.actions['hf-start'] = function () {
  var sel = document.getElementById('hf-surah');
  var n = sel ? +sel.value : 0;
  if (!n) { App.toast('اختار سورة الأول'); return; }
  planFor(n, targetWords());
};
App.actions['hf-apply'] = function () {
  var sel = document.getElementById('hf-surah');
  var n = sel ? +sel.value : 0;
  if (!n) { App.toast('اختار سورة الأول'); return; }
  planFor(n, targetWords());
};
async function planFor(surah, words) {
  var s = S(), total = smeta(surah).c || 0;
  words = Math.max(1, Math.min(100, Math.round(words) || WORDS_DEF));
  var rows = await surahAyahs(surah);
  var wc = {}, any = false;
  rows.forEach(function (r) { wc[r[1]] = wordsOf(r[2]); any = true; });
  if (!any) { App.toast('مش عارف أحمّل نص السورة دلوقتي، جرّب تاني'); return; }
  var groups = [], a1 = 1, acc = 0;
  for (var a = 1; a <= total; a++) {
    acc += (wc[a] || 0);
    if (acc >= words || a === total) { groups.push({ a1: a1, a2: a, w: acc }); a1 = a + 1; acc = 0; }
  }
  s.plan = { s: surah, w: words, at: tk() };
  App.hfPick = surah;
  s.units = s.units.filter(function (u) { return !(u.s === surah && u.stage === 0); });
  var have = {};
  s.units.forEach(function (u) { have[u.id] = true; });
  groups.forEach(function (g) {
    var id = 'h' + surah + '_' + g.a1;
    if (!have[id]) s.units.push({ id: id, s: surah, a1: g.a1, a2: g.a2, w: g.w, stage: 0, due: null });
  });
  App.save();
  App.hfUnit = null; App.hfText = null; App.hfShown = false;
  App.render();
  var last = groups[groups.length - 1];
  if (last && last.w < words) {
    App.toast(groups.length === 1
      ? 'السورة كلها ' + ar(last.w) + ' كلمة، فهنقسمها ورد واحد'
      : 'آخر ورد ' + ar(last.w) + ' كلمة بس، لأن ده اللي فاضل في السورة');
  } else {
    App.toast('الخطة جاهزة · ' + ar(groups.length) + ' ورد');
  }
}
App.actions['hf-open'] = function (el) {
  App.hfUnit = el.getAttribute('data-id');
  App.hfText = null; App.hfShown = false; App.hfErr = false;
  App.render();
};
App.actions['hf-back'] = function () {
  App.hfUnit = null; App.hfText = null; App.hfShown = false; App.hfErr = false;
  App.render();
};
App.actions['hf-retry'] = function () {
  App.hfErr = false; App.hfText = null;
  App.render();
};
App.actions['hf-show'] = function () {
  App.hfShown = true;
  App.render();
};
App.actions['hf-ok'] = function (el) {
  var u = unitById(el.getAttribute('data-id'));
  if (!u) return;
  var t = tk();
  if (u.stage === 0) { u.stage = 1; u.due = addDays(t, STEPS[0]); }
  else {
    u.stage = Math.min(u.stage + 1, 5);
    u.due = addDays(t, STEPS[Math.min(u.stage - 1, STEPS.length - 1)]);
  }
  markDone();
  App.save();
  App.hfUnit = null; App.hfText = null; App.hfShown = false;
  App.render();
  App.toast(u.stage >= 5 ? 'تمّت، ربنا يثبّتها' : 'تمام، هترجعلك ' + daysWord(STEPS[Math.min(u.stage - 1, STEPS.length - 1)]));
};
App.actions['hf-no'] = function (el) {
  var u = unitById(el.getAttribute('data-id'));
  if (!u) return;
  u.stage = 1;
  u.due = addDays(tk(), 1);
  markDone();
  App.save();
  App.hfUnit = null; App.hfText = null; App.hfShown = false;
  App.render();
  App.toast('مفيش مشكلة، هترجعلك بكرة');
};
})();
