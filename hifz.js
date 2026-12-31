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

/* ---------- عدد الآيات في الجلسة ---------- */
var PER_DEF = 10, PER_CHOICES = [5, 10, 15, 20];
function targetPer() {
  var s = S(), n = +s.per;
  if (!(n > 0 && n <= 100)) n = +s.words; /* الإعداد القديم كان بالكلمات */
  if (!(n > 0 && n <= 100)) n = PER_DEF;
  return Math.round(n);
}
function setPer(n) { S().per = Math.max(1, Math.min(100, Math.round(n) || PER_DEF)); App.save(); }
function numFrom(v) {
  var t = String(v || '').replace(/[\u0660-\u0669]/g, function (c) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(c)); });
  var m = t.match(/\d{1,3}/);
  return m ? +m[0] : 0;
}
function daysWord(n) { return n === 1 ? 'بكرة' : n === 2 ? 'بعد يومين' : 'بعد ' + ar(n) + ' أيام'; }
function ayahWord(n) { return n === 1 ? 'آية' : n === 2 ? 'آيتين' : n <= 10 ? 'آيات' : 'آية'; }
function ayahText2(n) { return n === 2 ? 'آيتين' : ar(n) + ' ' + ayahWord(n); }
function ayahNum(n) { return n === 2 ? 'آيتين' : ar(n) + ' ' + ayahWord(n); }
function addDays(k, n) {
  var p = String(k).split('-');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  d.setDate(d.getDate() + n);
  return key(d);
}
/* الاختيار بيتحفظ عشان إعادة الرسم ما ترجّعش السورة الأولى */
/* أي خروج من شاشة الحفظ (رجوع النظام، تاب، أي تنقّل) بيقفل الورد المفتوح ويحفظ */
window.addEventListener('hashchange', function () {
  var h = (location.hash || '#/').replace(/^#/, '');
  if (h.indexOf('/hifz') !== 0) leaveUnit();
});

document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'hf-surah') {
    App.hfPick = +e.target.value;
    /* في شاشة التعديل بنعيد الرسم عشان ملاحظة آخر ورد تخص السورة المختارة */
    if (App.hfEdit) App.renderKeep();
  }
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
function ayahsOf(u) { return u.a2 - u.a1 + 1; }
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
  S().units.forEach(function (u) { if (u.s === surah && u.stage > 0) n += ayahsOf(u); });
  return n;
}
function streak() {
  var log = S().log, d = new Date(), n = 0;
  while (log[key(d)] && n < 3650) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function todayDone() { return !!S().log[tk()]; }
/* رقم اليوم من أول يوم فتح فيه شاشة الحفظ: أول يوم = ١، وبيزيد واحد كل يوم */
function dayNo(k) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(k || ''))) return 1;
  var a = String(k).split('-'), b = tk().split('-');
  var d0 = new Date(+a[0], +a[1] - 1, +a[2]), d1 = new Date(+b[0], +b[1] - 1, +b[2]);
  var n = Math.round((d1 - d0) / 86400000) + 1;
  return n > 0 ? n : 1;
}
function markDone() { var s = S(), t = tk(); s.log[t] = (s.log[t] || 0) + 1; }

/* ---------- نص الآيات من ملفات التطبيق نفسها ---------- */
/* البسملة عمرها ما تبقى جزء من الآية: بنشيلها من أول آية ونكتبها سطر لوحده برة إطار الآيات */
var BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
function stripBasmala(tx) {
  var t = String(tx || '').replace(/^\uFEFF/, '');
  if (t.indexOf('بِسْمِ') !== 0) return t;
  var i = t.slice(0, 80).indexOf('يم');
  if (i === -1) return t;
  return t.slice(i + 2).replace(/^[\u064B-\u0652\u0670\u0653-\u0655\u06D6-\u06ED\u200f\u0640\s]*/, '');
}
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

/* ---------- الشاشة ---------- */
/* الورد المفتوح بيترجع بعد إعادة تحميل الصفحة بس (مرة واحدة في كل تحميل)، مش بعد أي تنقّل */
var openRestored = false;
App.screens.hifz = function () {
  var s = S();
  /* أول يوم يفتح فيه شاشة الحفظ بيتسجل مرة واحدة، ومنه بنحسب «الأيام» */
  if (!s.since) { s.since = tk(); App.save(); }
  if (!openRestored) {
    openRestored = true;
    if (!App.hfUnit && s.open && s.open.day === tk() && unitById(s.open.id)) App.hfUnit = s.open.id;
  }
  if (App.hfUnit) return unitScreen(unitById(App.hfUnit));
  if (App.hfEdit) return editScreen(App.hfEdit);

  var p = s.plan, html = '';
  var due = dueList(), nu = newUnit(), st = streak();

  var psub = p ? 'خطة ' + smeta(p.s).name + ' · ' + ayahNum(smeta(p.s).c) + ' · ' + ar(perOf(p)) + ' في الجلسة' : 'اختار اللي عايز تحفظه';
  html += bar('حفظ القرآن', psub);

  if (!p) {
    html += '<div class="card pad"><div class="hint" style="margin:0 0 10px">اختار سورة، وحدد كام آية تحفظها في الجلسة. التطبيق يقسّم السورة على جلسات، ويجدول لك مراجعة بعد يوم، ٣ أيام، أسبوع، وشهر.</div>' +
      '<div class="tblab">السورة</div>' + surahPicker() +
      '<div class="tblab">كام آية في الجلسة</div>' + perPicker(targetPer()) +
      '<div class="btns" style="margin-top:12px"><button class="btn primary block" data-act="hf-start">ابدأ الخطة</button></div>' +
      '<p class="hint">المصحف محفوظ في التطبيق، فتقدر تفتح الآيات من غير نت.</p></div>';
    html += surahList(false);
    return html;
  }

  /* ملخص */
  var total = smeta(p.s).c, mem = memAyahs(p.s), pct = total ? Math.round(mem / total * 100) : 0;
  var dn = dayNo(s.since);
  html += '<div class="card pad" style="margin-bottom:12px">' +
    '<div class="kv"><span>الأيام من البداية</span><span class="v">' + ar(dn) + (dn === 1 ? ' يوم' : ' أيام') + '</span></div>' +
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
      '<div class="hfs">' + ayahText2(ayahsOf(nu)) + ' · دوس تفتح الآيات وتحفظها</div></button>';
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
  html += surahList(true);

  /* الخطة */
  html += '<div class="sh"><h2>الخطة</h2></div><div class="card pad">' +
    '<div class="tblab">السورة</div>' + surahPicker(p.s) +
    '<div class="tblab">كام آية في الجلسة</div>' + perPicker(perOf(p)) + shortNote() +
    '<div class="btns" style="margin-top:12px"><button class="btn block" data-act="hf-apply">تطبيق الخطة</button></div>' +
    '<p class="hint">تغيير العدد بيعيد تقسيم اللي لسه ما حفظتهوش، واللي حفظته بيفضل محفوظ.</p></div>';
  html += '<p class="note">المراجعة بترجعلك بعد يوم، ٣ أيام، أسبوع، شهر، وتلات شهور — ولو غلطت فيها بترجع تاني بعد يوم.</p>';
  return html;
};

function perOf(p) { return (p && p.per) || (p && p.words) || targetPer(); }
function surahPicker(cur) {
  cur = App.hfPick || cur || 1;
  var o = '<select id="hf-surah" class="tbinput hfsel">';
  for (var i = 1; i <= 114; i++) {
    var m = smeta(i);
    o += '<option value="' + i + '"' + (cur === i ? ' selected' : '') + '>' + ar(i) + ' · ' + esc(m.name) + ' · ' + ayahNum(m.c) + '</option>';
  }
  return o + '</select>';
}
function perPicker(cur, quiet) {
  var custom = PER_CHOICES.indexOf(cur) < 0;
  var act = quiet ? 'hf-ewords' : 'hf-words', setAct = quiet ? 'hf-ewordsset' : 'hf-wordsset';
  var o = '<div class="chips wrap hfw">';
  PER_CHOICES.forEach(function (n) {
    o += '<button class="chip-btn" data-act="' + act + '" data-n="' + n + '" data-on="' + (cur === n ? 1 : 0) + '">' + ar(n) + '</button>';
  });
  o += '</div>';
  o += '<div class="hfwe"><input id="hfWords" inputmode="numeric" maxlength="3" placeholder="رقم تاني" value="' + (custom ? ar(cur) : '') + '" aria-label="عدد الآيات في الجلسة">' +
    '<button class="btn" data-act="' + setAct + '">حدّد</button></div>' +
    '<p class="note" style="margin:6px 0 0">العدد بيتحفظ على جهازك، ويفضل زي ما هو.</p>';
  return o;
}
function shortNote(su) {
  var p = S().plan;
  var target = su || (p && p.s);
  if (!target) return '';
  var w = targetPer();
  var us = S().units.filter(function (u) { return u.s === target && u.stage === 0; })
    .sort(function (a, b) { return a.a1 - b.a1; });
  var last = us[us.length - 1];
  if (!last || ayahsOf(last) >= w) return '';
  if (us.length === 1) return '<p class="note">السورة كلها ' + ayahText2(ayahsOf(last)) + '، فهنقسمها ورد واحد.</p>';
  if (ayahsOf(last) < w) return '<p class="note">آخر ورد في السورة ' + ayahText2(ayahsOf(last)) + ' بس، أقل من ' + ar(w) + '، لأن ده اللي فاضل.</p>';
  if (ayahsOf(last) > w) return '<p class="note">آخر ورد ' + ayahText2(ayahsOf(last)) + '، ضمّينا له اللي فاضل عشان ما يبقاش ورد صغير.</p>';
  return '';
}

/* ---------- سور الخطة: تعديل وحذف ---------- */
function surahKeys() {
  var have = {};
  S().units.forEach(function (u) { have[u.s] = true; });
  return Object.keys(have).map(Number).sort(function (a, b) { return a - b; });
}
function surahList(hasPlan) {
  var s = S(), keys = surahKeys();
  if (!keys.length) return '';
  var html = '<div class="sh"><h2>التقدم</h2><span class="s">' + ar(keys.length) + (keys.length === 1 ? ' سورة' : ' سور') + '</span></div>';
  keys.forEach(function (n) {
    var t2 = smeta(n).c, m2 = memAyahs(n), cur = !!(s.plan && s.plan.s === n);
    if (App.hfDel === n) {
      html += '<div class="card pad hfsur">' +
        '<div class="hfsr"><span class="n">' + esc(smeta(n).name) + '</span></div>' +
        '<div class="hint" style="margin:6px 0 10px">هتشيلها من خطتك؟ ' +
        (m2 ? 'هيتشال معاها ' + (m2 === 2 ? 'آيتين' : ar(m2) + ' ' + ayahWord(m2)) + ' حفظتها ومراجعتها.' : 'وردها اللي لسه ما حفظتهوش بيتشال.') +
        ' مش هترجع تظهر في المراجعة.</div>' +
        '<div class="btns two" style="margin-top:0">' +
        '<button class="btn danger" data-act="hf-delok" data-s="' + n + '">أيوة، شيلها</button>' +
        '<button class="btn" data-act="hf-delno">لا، سيبه</button></div></div>';
      return;
    }
    html += '<div class="card pad hfsur' + (cur ? ' cur' : '') + '">' +
      '<div class="hfsr"><span class="n">' + esc(smeta(n).name) + '</span>' +
      '<span class="hn">' + ayahNum(t2) + '</span>' +
      (cur ? '<span class="hftag">خطة حالية</span>' : '') +
      '<span class="v">' + ar(m2) + ' من ' + ar(t2) + '</span></div>' +
      (m2 ? '<div class="btns"><button class="btn primary block" data-act="hf-review" data-s="' + n + '">راجعها النهارده</button></div>' : '') +
      '<div class="btns two" style="margin-top:10px">' +
      '<button class="btn" data-act="hf-edit" data-s="' + n + '">تعديل</button>' +
      '<button class="btn danger" data-act="hf-del" data-s="' + n + '">حذف</button></div></div>';
  });
  html += '<p class="note">«راجعها النهارده» بتنزّل السورة في مراجعة النهارده على طول، من غير ما تستنى ميعادها.</p>';
  html += hasPlan
    ? '<p class="note">التعديل بيغيّر السورة أو عدد الآيات، والحذف بيسأل الأول. عايز تضيف سورة تانية؟ غيّر السورة في «الخطة» تحت.</p>'
    : '<p class="note">دي السور اللي عندك في الحفظ. تقدر تعدّلها أو تشيلها من هنا، وبعدين تبدأ خطة جديدة من فوق.</p>';
  return html;
}
function editScreen(n) {
  var html = bar('تعديل ' + smeta(n).name, 'غيّر السورة أو عدد الآيات في الجلسة')
    .replace('data-act="back"', 'data-act="hf-editback"');
  html += '<div class="card pad">' +
    '<div class="tblab">السورة</div>' + surahPicker(n) +
    '<div class="tblab">كام آية في الجلسة</div>' + perPicker(targetPer(), true) + shortNote(n) +
    '<div class="btns" style="margin-top:12px"><button class="btn primary block" data-act="hf-editsave" data-s="' + n + '">تطبيق التعديل</button></div>' +
    '<div class="btns" style="margin-top:8px"><button class="btn block" data-act="hf-editback">إلغاء</button></div>' +
    '<p class="hint">اللي حفظته بيفضل زي ما هو، والباقي بيتقسّم من جديد على العدد الجديد. لو غيّرت السورة، ورد ' + esc(smeta(n).name) + ' اللي لسه ما حفظتهوش بيتشال.</p></div>';
  return html;
}

/* ---------- شاشة الآيات ---------- */
function unitScreen(u) {
  if (!u) { App.hfUnit = null; return App.screens.hifz(); }
  /* الكشف محفوظ، فإعادة التحميل ما ترجّعش زر «وريّني الآيات» تاني */
  App.hfShown = (S().shown === u.id);
  var html = bar(rangeText(u), (u.stage > 0 ? 'مراجعة · ' + STAGE_NAME[Math.min(u.stage, 5)] : 'ورد الحفظ') + ' · ' + ayahText2(ayahsOf(u)))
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
      ayahText(u.s, u.a1, u.a2).then(function (r) { App.hfText = r; App.hfErr = !r.length; App.renderKeep(); });
    }
    return html + '<div class="card pad center"><div class="hint">' + (App.hfErr ? 'مش عارف أحمّل الآيات دلوقتي. جرّب تاني.' : 'بيتحمّل…') + '</div>' +
      (App.hfErr ? '<div class="btns"><button class="btn" data-act="hf-retry">جرّب تاني</button></div>' : '') + '</div>';
  }
  if (u.s !== 1 && u.s !== 9 && u.a1 === 1) html += '<div class="hfbism">' + BASMALA + '</div>';
  html += '<div class="mushaf"><div class="qbody">';
  rows.forEach(function (r) {
    var tx = (r[0] !== 1 && r[1] === 1) ? stripBasmala(r[2]) : r[2];
    html += '<span class="ay">' + tx + ' <span class="orn">' + ar(r[1]) + '</span></span> ';
  });
  html += '</div></div>';
  html += '<div class="btns two" style="margin-top:12px">' +
    '<button class="btn primary" data-act="hf-ok" data-id="' + esc(u.id) + '">' + (u.stage > 0 ? 'فاكرها' : 'حفظتها') + '</button>' +
    '<button class="btn" data-act="hf-no" data-id="' + esc(u.id) + '">' + (u.stage > 0 ? 'مش فاكرها' : 'لسه') + '</button></div>';
  return html;
}

/* ---------- تقسيم السورة ---------- */
function clampPer(n) { return Math.max(1, Math.min(100, Math.round(n) || PER_DEF)); }
/* بيقسّم السورة لوردود بعدد آيات ثابت، وبيحط الورد اللي لسه ما حفظتهوش بس */
function splitWards(total, per) {
  var wards = [];
  for (var a1 = 1; a1 <= total; a1 += per) wards.push({ a1: a1, a2: Math.min(a1 + per - 1, total) });
  /* لو آخر ورد فضل منه أقل من نص العدد، بنضمه للورد اللي قبله عشان ما يبقاش ورد صغير */
  if (wards.length > 1) {
    var last = wards[wards.length - 1];
    if ((last.a2 - last.a1 + 1) < Math.max(2, per / 2)) {
      wards[wards.length - 2].a2 = last.a2;
      wards.pop();
    }
  }
  return wards;
}
function applyPlan(surah, per) {
  var s = S(), total = smeta(surah).c || 0;
  var keep = s.units.filter(function (u) { return u.s === surah && u.stage > 0; });
  s.units = s.units.filter(function (u) { return !(u.s === surah && u.stage === 0); });
  var have = {};
  s.units.forEach(function (u) { have[u.id] = true; });
  var wards = splitWards(total, per);
  wards.forEach(function (w) {
    var a1 = w.a1, a2 = w.a2;
    /* بنشيل من الورد اللي حفظه خلاص عشان ما نعملش ورد فوقه */
    var parts = [{ a1: a1, a2: a2 }];
    keep.forEach(function (k) {
      var next = [];
      parts.forEach(function (p) {
        if (k.a2 < p.a1 || k.a1 > p.a2) { next.push(p); return; }
        if (k.a1 > p.a1) next.push({ a1: p.a1, a2: k.a1 - 1 });
        if (k.a2 < p.a2) next.push({ a1: k.a2 + 1, a2: p.a2 });
      });
      parts = next;
    });
    parts.forEach(function (p) {
      if (p.a2 < p.a1) return;
      var id = 'h' + surah + '_' + p.a1;
      if (have[id]) return;
      have[id] = true;
      s.units.push({ id: id, s: surah, a1: p.a1, a2: p.a2, stage: 0, due: null });
    });
  });
  return wards;
}
function planToast(wards, per, prefix) {
  if (!wards.length) return;
  var last = wards[wards.length - 1], n = last.a2 - last.a1 + 1;
  if (wards.length === 1) { App.toast(prefix + ' · السورة كلها ورد واحد · ' + ayahText2(n)); return; }
  if (n < per) { App.toast(prefix + ' · آخر ورد ' + ayahText2(n) + '، لأن ده اللي فاضل'); return; }
  App.toast(prefix + ' · ' + ar(wards.length) + ' ورد');
}
function leaveUnit() {
  var had = App.hfUnit || (App.state.hifz && App.state.hifz.open);
  App.hfUnit = null; App.hfText = null; App.hfShown = false;
  if (App.state.hifz) { App.state.hifz.shown = null; App.state.hifz.open = null; }
  if (had) App.save();
}
function planFor(surah, per) {
  per = clampPer(per);
  if (!smeta(surah).c) { App.toast('مش لاقي السورة دي، جرّب تانية'); return; }
  S().plan = { s: surah, per: per, at: tk() };
  App.hfPick = surah;
  var wards = applyPlan(surah, per);
  App.save();
  leaveUnit(); App.hfEdit = null; App.hfDel = null;
  App.renderKeep();
  planToast(wards, per, 'الخطة جاهزة');
}
/* تعديل سورة موجودة: تغيير السورة أو عدد الآيات */
function editPlan(oldS, newS, per) {
  per = clampPer(per);
  if (!smeta(newS).c) { App.toast('مش لاقي السورة دي، جرّب تانية'); return; }
  var s = S(), wasPlan = !!(s.plan && s.plan.s === oldS);
  if (oldS !== newS) s.units = s.units.filter(function (u) { return !(u.s === oldS && u.stage === 0); });
  var wards = applyPlan(newS, per);
  if (wasPlan || !s.plan) s.plan = { s: newS, per: per, at: tk() };
  else if (s.plan.s === newS) s.plan.per = per;
  App.hfPick = newS;
  App.save();
  leaveUnit(); App.hfEdit = null; App.hfDel = null;
  App.renderKeep();
  planToast(wards, per, 'اتحفظ التعديل');
}

/* ---------- الأكشنز ---------- */
App.actions['hf-words'] = function (el) {
  var n = +el.getAttribute('data-n') || 0;
  if (n) setPerNow(n);
};
App.actions['hf-wordsset'] = function () {
  var el = document.getElementById('hfWords');
  var n = numFrom(el ? el.value : '');
  if (!n) { App.toast('اكتب رقم من ١ لـ ١٠٠'); return; }
  setPerNow(n);
};
function setPerNow(n) {
  setPer(n);
  var per = targetPer(), p = S().plan;
  if (p) { planFor(p.s, per); return; }
  App.renderKeep();
  App.toast('هنحفظ ' + ayahText2(per) + ' في الجلسة');
}
App.actions['hf-ewords'] = function (el) {
  var n = +el.getAttribute('data-n') || 0;
  if (n) { setPer(n); App.renderKeep(); }
};
App.actions['hf-ewordsset'] = function () {
  var el = document.getElementById('hfWords');
  var n = numFrom(el ? el.value : '');
  if (!n) { App.toast('اكتب رقم من ١ لـ ١٠٠'); return; }
  setPer(n); App.renderKeep();
  App.toast('هيتطبق لما تدوس تطبيق التعديل');
};
App.actions['hf-edit'] = function (el) {
  var n = +el.getAttribute('data-s') || 0;
  if (!n) return;
  App.hfEdit = n; App.hfPick = n; App.hfDel = null;
  leaveUnit();
  App.renderKeep();
};
App.actions['hf-editback'] = function () {
  App.hfEdit = null; App.hfDel = null;
  App.renderKeep();
};
App.actions['hf-editsave'] = function (el) {
  var oldS = +el.getAttribute('data-s') || 0;
  var sel = document.getElementById('hf-surah');
  var n = sel ? +sel.value : 0;
  if (!n) { App.toast('اختار سورة الأول'); return; }
  editPlan(oldS, n, targetPer());
};
/* مراجعة يدوية: المستخدم حاسس إنه نسي السورة، فبينزّلها مراجعة النهارده بدل ما يستنى الميعاد */
App.actions['hf-review'] = function (el) {
  var n = +el.getAttribute('data-s') || 0;
  if (!n) return;
  var t = tk();
  var units = S().units.filter(function (u) { return u.s === n && u.stage > 0; });
  if (!units.length) { App.toast('مفيش حاجة محفوظة في ' + smeta(n).name + ' لسه'); return; }
  /* اللي ميعاده لسه ما جاش بينزل مراجعة النهارده، واللي مستحق أصلاً بيفضل زي ما هو */
  units.forEach(function (u) { if (!(u.due && u.due <= t)) u.due = t; });
  /* بنفتح أول ورد مستحق في السورة (الأقل ترتيبًا) بنفس مسار hf-open، عشان ينزل يسمّع على طول */
  var first = units.slice().sort(function (a, b) { return a.a1 - b.a1; })[0];
  App.hfUnit = first.id;
  App.hfText = null; App.hfShown = false; App.hfErr = false;
  S().shown = null; S().open = { id: first.id, day: t };
  App.save();
  App.renderKeep();
};
App.actions['hf-del'] = function (el) {
  var n = +el.getAttribute('data-s') || 0;
  if (!n) return;
  App.hfDel = n;
  App.renderKeep();
};
App.actions['hf-delno'] = function () {
  App.hfDel = null;
  App.renderKeep();
};
App.actions['hf-delok'] = function (el) {
  var n = +el.getAttribute('data-s') || 0;
  if (!n) return;
  var s = S();
  s.units = s.units.filter(function (u) { return u.s !== n; });
  if (s.plan && s.plan.s === n) s.plan = null;
  if (App.hfPick === n) App.hfPick = null;
  App.hfDel = null; App.hfEdit = null;
  leaveUnit();
  App.save(); App.renderKeep();
  App.toast('اتشالت ' + smeta(n).name + ' من خطتك');
};
App.actions['hf-start'] = function () {
  var sel = document.getElementById('hf-surah');
  var n = sel ? +sel.value : 0;
  if (!n) { App.toast('اختار سورة الأول'); return; }
  planFor(n, targetPer());
};
App.actions['hf-apply'] = function () {
  var sel = document.getElementById('hf-surah');
  var n = sel ? +sel.value : 0;
  if (!n) { App.toast('اختار سورة الأول'); return; }
  planFor(n, targetPer());
};
App.actions['hf-open'] = function (el) {
  App.hfUnit = el.getAttribute('data-id');
  App.hfText = null; App.hfShown = false; App.hfErr = false;
  S().shown = null; S().open = { id: App.hfUnit, day: tk() };
  App.save();
  App.renderKeep();
};
App.actions['hf-back'] = function () {
  leaveUnit(); App.hfErr = false;
  App.renderKeep();
};
App.actions['hf-retry'] = function () {
  App.hfErr = false; App.hfText = null;
  App.renderKeep();
};
App.actions['hf-show'] = function () {
  App.hfShown = true;
  S().shown = App.hfUnit || null;
  App.save();
  App.renderKeep();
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
  leaveUnit();
  App.renderKeep();
  App.toast(u.stage >= 5 ? 'تمّت، ربنا يثبّتها' : 'تمام، هترجعلك ' + daysWord(STEPS[Math.min(u.stage - 1, STEPS.length - 1)]));
};
App.actions['hf-no'] = function (el) {
  var u = unitById(el.getAttribute('data-id'));
  if (!u) return;
  u.stage = 1;
  u.due = addDays(tk(), 1);
  markDone();
  App.save();
  leaveUnit();
  App.renderKeep();
  App.toast('مفيش مشكلة، هترجعلك بكرة');
};
})();
