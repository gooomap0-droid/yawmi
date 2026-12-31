/* يومي — صفحة رمضان: عدّاد، إمساكية، صيام، ختمة، أدعية بمصادرها */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc, bar = App.bar, hero = App.hero;

var START = new Date(2027, 1, 8);           /* الاثنين ٨ فبراير ٢٠٢۷ */
var DAY = 86400000;
function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function daysTo(d) { return Math.round((midnight(d) - midnight(new Date())) / DAY); }

/* زكاة الفطر — القيمة في مكان واحد؛ لما دار الإفتاء تعلن قيمة ١٤٤٨ غيّر الرقمين دول وبس */
var ZAKAT = {
  /* السنة اللي إحنا بنحسب لها، والسنة اللي القيمة المنشورة بتاعتها */
  year: '١٤٤٨ / ٢٠٢٧',
  lastYear: '١٤٤٧ / ٢٠٢٦',
  amount: 35,
  announced: '١٨ فبراير ٢٠٢٦',
  current: false   /* true لما دار الإفتاء تعلن قيمة year وتتحط في amount */
};

var DUAS = [
  {
    id: 'iftar',
    title: 'عند الإفطار',
    text: 'ذَهَـبَ الظَّمَـأُ، وَابْتَلَّـتِ العُـروق، وَثَبَـتَ الأجْـرُ إِنْ شـاءَ الله',
    src: 'حصن المسلم 176 · أبو داود ٢/٣٠٦، وصححه الألباني في صحيح الجامع ٤/٢٠٩'
  },
  {
    id: 'sayim',
    title: 'دعاء الصائم عند فطره',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي',
    src: 'سنن ابن ماجه 1753 (حسن) — قاله عبد الله بن عمرو عند فطره، والنبي ﷺ قال: «إن للصائم عند فطره لدعوة ما ترد»'
  },
  {
    id: 'qadr',
    title: 'ليلة القدر',
    text: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    src: 'جامع الترمذي 3513 (صحيح) — علّمها النبي ﷺ لعائشة رضي الله عنها'
  }
];

/* مهام رمضان اليومية — القايمة لسه بتتستنى من أحمد؛ أول ما تيجي بتتحط هنا وبتظهر أول حاجة في الصفحة */
var RMTASKS = ['التراويح', 'ورد القرآن', 'قيام الليل', 'تصدق ولو بالقليل', 'صلة رحم'];
function rmtasksHTML(s, day) {
  if (!RMTASKS.length) return '';
  var k = 'd' + day;
  if (!s.tasks || typeof s.tasks !== 'object') s.tasks = {};
  if (!s.tasks[k] || typeof s.tasks[k] !== 'object') s.tasks[k] = {};
  var done = 0, rows = '';
  RMTASKS.forEach(function (tx, i) {
    var on = !!s.tasks[k]['t' + i];
    if (on) done++;
    rows += '<button class="rmtask' + (on ? ' on' : '') + '" data-act="rmtask" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span class="rmtk-tx">' + esc(tx) + '</span>' +
      '<span class="rmtk-box" aria-hidden="true">' + (on ? '✓' : '') + '</span></button>';
  });
  var pct = Math.round(100 * done / RMTASKS.length);
  return '<div class="sh"><h2>مهام اليوم</h2><span class="cnt">' + ar(done) + ' من ' + ar(RMTASKS.length) + '</span></div>' +
    '<div class="card rmtasks"><div class="pbar"><i style="width:' + pct + '%"></i></div>' + rows + '</div>';
}
/* خطة الختمة: عدد الختمات + موعد القراءة + ٢٩/٣٠ يوم، والباقي بيتوزع على الأيام الباقية */
function startedDay() {
  var d = ramadanDay(new Date());
  return (d >= 1 && d <= 30) ? d : 1;
}
function khPlan(s) {
  var p = s.plan;
  if (!p || typeof p !== 'object') p = s.plan = {};
  if (typeof p.khatmas !== 'number' || p.khatmas < 1) p.khatmas = 1;
  if (p.khatmas > 3) p.khatmas = 3;
  if (p.days !== 29) p.days = 30;
  if (p.slots !== 'all' && p.slots !== 'two' && p.slots !== 'one') p.slots = 'all';
  if (typeof p.done !== 'number' || p.done < 0) p.done = 0;
  p.total = 604 * p.khatmas;
  if (p.done > p.total) p.done = p.total;
  return p;
}
function khSlots(p) { return p.slots === 'all' ? 5 : p.slots === 'two' ? 2 : 1; }
var KH_CAP = 25;   /* أقصى ورد في اليوم — الباقي بيتوزع على الأيام اللي بعده */
function khToday(p, day) {
  var days = Math.max(1, p.days - day + 1);
  return Math.min(KH_CAP, Math.max(1, Math.ceil((p.total - p.done) / days)));
}
function khPerSlot(p, day) { return Math.max(1, Math.ceil(khToday(p, day) / khSlots(p))); }
function khStop(p) { return Math.min(604, (p.done % 604) + 1); }
function khSlotTimes(p) {
  var t = App.prayerTimes(new Date());
  var all = [['الفجر', t.fajr], ['الظهر', t.dhuhr], ['العصر', t.asr], ['المغرب', t.maghrib], ['العشاء', t.isha]];
  if (p.slots === 'all') return all;
  if (p.slots === 'two') return [all[0], all[2]];
  return [all[0]];
}
function st() {
  var s = App.state.ramadan;
  if (!s || typeof s !== 'object') s = App.state.ramadan = {};
  if (!s.fast || typeof s.fast !== 'object') s.fast = {};
  if (!s.khatma || typeof s.khatma !== 'object') s.khatma = {};
  if (!s.zakat || typeof s.zakat !== 'object') s.zakat = { n: 1 };
  if (typeof s.zakat.n !== 'number' || s.zakat.n < 1) s.zakat.n = 1;
  return s;
}
function inWindow(d) {
  var t = midnight(d).getTime(), s = START.getTime();
  return t >= s - 30 * DAY && t <= s + 40 * DAY;
}
function ramadanDay(d) { return Math.floor((midnight(d) - START) / DAY) + 1; }

function fmtTime(h) {
  if (isNaN(h) || h === undefined) return '—';
  var t = Math.round(h * 60) % 1440, hh = Math.floor(t / 60), mm = t % 60;
  var suffix = hh < 12 ? 'ص' : 'م', h12 = hh % 12; if (h12 === 0) h12 = 12;
  return ar(h12) + ':' + ar(mm < 10 ? '0' + mm : mm) + ' ' + suffix;
}
function imsakiya(date) {
  var t = App.prayerTimes(date);
  return [
    ['الإمساك', t.fajr - 10 / 60],
    ['الفجر', t.fajr],
    ['الشروق', t.sunrise],
    ['الظهر', t.dhuhr],
    ['العصر', t.asr],
    ['المغرب (الإفطار)', t.maghrib],
    ['العشاء', t.isha]
  ];
}

/* كل سطر بيتقاس على عرض الكارت بالظبط: قياس على ١٠٠ بكسل وبعدها نسبة وتناسب */
function fitGreet() {
  var g = document.querySelector('.rmgreet');
  if (!g) return;
  var tx = g.querySelector('.rmg-tx');
  if (!tx) return;
  var avail = tx.clientWidth;
  if (!avail) return;
  var lines = tx.children;
  for (var i = 0; i < lines.length; i++) {
    var el = lines[i];
    el.style.fontSize = '100px';
    var natural = el.scrollWidth;
    if (!natural) continue;
    var fs = Math.floor((avail * 100 / natural) * 100) / 100;
    if (!(fs > 4)) fs = 4;
    el.style.fontSize = fs + 'px';
  }
}
App.fitRamadanGreet = fitGreet;
window.addEventListener('resize', function () { setTimeout(fitGreet, 0); });

App.screens.ramadan = function () {
  var now = new Date();
  var n = daysTo(START);
  var today = ramadanDay(now);
  var started = n <= 0 && today >= 1 && today <= 30;
  var s = st();
  var fastCount = Object.keys(s.fast).filter(function (k) { return s.fast[k]; }).length;
  var khCount = Object.keys(s.khatma).filter(function (k) { return s.khatma[k]; }).length;
  var pages = Math.ceil(604 / 30);

  var pill = started
    ? 'اليوم ' + ar(today) + ' من رمضان'
    : n > 0 ? 'باقي ' + ar(n) + ' يوم'
      : 'خلص رمضان';

  var html = App.topbar ? App.topbar() : bar('رمضان ١٤٤٨', '');
  html += hero('رمضان ١٤٤٨', pill, 'ramadan', 'ban-ramadan', true, true);

  /* تهنئة اقتراب رمضان — دعاء بصيغة عامة، من غير نسبة ولا اقتباس قرآني */
  html += '<div class="card rmgreet">' +
    '<span class="rmg-ic" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M20.6 14.4A8.6 8.6 0 1 1 9.6 3.4a6.9 6.9 0 0 0 11 11z"/>' +
    '<path d="M17.8 3.2l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z"/>' +
    '</svg></span>' +
    '<div class="rmg-tx"><b>بلغنا الله وإياكم رمضان لا فاقدين ولا مفقودين</b>' +
    '<span>وأعاننا فيه على الصيام والقيام، وجعله شهر خير وبركة.</span></div>' +
    '</div>';

  /* ملاحظة الموعد تحت البانر */
  html += '<p class="note">أول رمضان: الاثنين ٨ فبراير ٢٠٢٧ — والموعد الرسمي بيتحدد بإعلان دار الإفتاء بعد استطلاع الهلال مساء الأحد ٧ فبراير.</p>';

  /* مهام اليوم (أول حاجة في الصفحة) */
  html += rmtasksHTML(s, started ? today : (n > 0 ? 1 : 30));

  /* الختمة — خطة بورد يومي وشريط تقدم */
  var p = khPlan(s);
  var khDay = started ? today : (n > 0 ? 1 : 30);
  var khTgt = khToday(p, khDay), khPer = khPerSlot(p, khDay), khSl = khSlots(p);
  var khPct = p.total ? Math.round(100 * p.done / p.total) : 0;
  var khTimes = khSlotTimes(p);
  html += '<div class="sh"><h2>ختمة رمضان</h2></div>';
  html += '<div class="card rmkh">' +
    '<button class="rmkh-prog" data-act="rmkhopen" aria-label="افتح المصحف على صفحة ' + ar(khStop(p)) + '">' +
      '<span class="rmkh-lb">قرأت ' + ar(p.done) + ' من ' + ar(p.total) + ' صفحة</span>' +
      '<span class="pbar"><i style="width:' + khPct + '%"></i></span>' +
    '</button>' +
    '<div class="rmkh-wird">' +
      '<div class="rmkh-wird-tx"><b>وردك اليومي: ' + ar(khTgt) + ' صفحة</b>' +
        '<span class="rmnote">' + ar(khPer) + ' صفحة في كل ورد · ' + ar(khSl) + ' ورد في اليوم</span>' +
        '<span class="rmnote">' + khTimes.map(function (x) { return x[0] + ' ' + fmtTime(x[1]); }).join(' · ') + '</span>' +
      '</div>' +
      '<button class="btn primary rmkh-done" data-act="rmkhdone">تم</button>' +
    '</div>' +
    '<div class="rmkh-set">' +
      '<div class="rmkh-row"><span>عدد الختمات</span><span class="step2">' +
        '<button data-act="rmkhk" data-d="-1" aria-label="قلل">−</button><b>' + ar(p.khatmas) + '</b><button data-act="rmkhk" data-d="1" aria-label="زود">+</button></span></div>' +
      '<div class="rmkh-row col"><span>موعد القراءة</span><span class="chips">' +
        '<button class="chipsel' + (p.slots === 'all' ? ' on' : '') + '" data-act="rmkhslot" data-v="all">بعد كل صلاة</button>' +
        '<button class="chipsel' + (p.slots === 'two' ? ' on' : '') + '" data-act="rmkhslot" data-v="two">مرتين (بعد الفجر وقبل المغرب)</button>' +
        '<button class="chipsel' + (p.slots === 'one' ? ' on' : '') + '" data-act="rmkhslot" data-v="one">مرة واحدة</button>' +
      '</span></div>' +
      '<div class="rmkh-row col"><span>أنهي في</span><span class="chips">' +
        '<button class="chipsel' + (p.days === 29 ? ' on' : '') + '" data-act="rmkhdays" data-v="29">٢٩ يومًا</button>' +
        '<button class="chipsel' + (p.days === 30 ? ' on' : '') + '" data-act="rmkhdays" data-v="30">٣٠ يومًا</button>' +
      '</span></div>' +
    '</div>' +
    '</div>';

  /* الإمساكية */
  var day = started ? now : (n > 0 ? START : new Date(START.getTime() + 29 * DAY));
  var rows = imsakiya(day).map(function (r) {
    return '<div class="rmrow"><span>' + r[0] + '</span><b>' + fmtTime(r[1]) + '</b></div>';
  }).join('');
  html += '<div class="sh"><h2>إمساكية ' + (started ? 'النهارده' : (n > 0 ? 'أول يوم' : 'آخر يوم')) + '</h2></div>';
  html += '<div class="card rmtimes">' + rows + '</div>';
  html += '<p class="note">محسوبة على الجهاز من مواقيت الصلاة بتاعتك (مدينتك وإعداداتك في شاشة الصلوات)، والإمساك قبل الفجر بعشر دقايق.</p>';

  /* الصيام */
  html += '<div class="sh"><h2>صيام رمضان</h2><span class="cnt">' + ar(fastCount) + ' من ٣٠</span></div>';
  html += '<div class="card rmgridcard"><div class="rmgrid">';
  for (var i = 1; i <= 30; i++) {
    var on = !!s.fast[i];
    var isToday = started && i === today;
    html += '<button class="rmcell' + (on ? ' on' : '') + (i >= 21 ? ' last' : '') + (isToday ? ' today' : '') +
      '" data-act="rmfast" data-d="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + ar(i) + '</button>';
  }
  html += '</div></div>';
  html += '<p class="note">العشر الأواخر ملوّنة. النبي ﷺ قال: «التمسوها في الوتر من العشر الأواخر» — يعني ليلة ٢١ و٢٣ و٢٥ و٢٧ و٢٩.</p>';


  /* زكاة الفطر */
  var z = s.zakat, total = z.n * ZAKAT.amount;
  html += '<div class="sh"><h2>زكاة الفطر</h2></div>';
  html += '<div class="card rmzakat">' +
    (ZAKAT.current
      ? '<div class="rmz-h">قيمة ' + ZAKAT.year + ': ' + ar(ZAKAT.amount) + ' ج.م للفرد</div>'
      : '<div class="rmz-h">لسه ما أُعلنتش قيمة ' + ZAKAT.year + '</div>' +
        '<div class="rmz-s">آخر قيمة معلنة: ' + ar(ZAKAT.amount) + ' ج.م للفرد (' + ZAKAT.lastYear + ') — أُعلنت ' + ZAKAT.announced + ' بالتنسيق مع مجمع البحوث الإسلامية، على رأي أبي حنيفة وجماعة من المالكية، ومع استحباب الزيادة.</div>') +
    '<div class="rmz-calc">' +
    '<div class="rmz-row"><span>عدد الأفراد</span><span class="step2">' +
    '<button data-act="rmz" data-d="-1" aria-label="قلل">−</button><b>' + ar(z.n) + '</b><button data-act="rmz" data-d="1" aria-label="زود">+</button></span></div>' +
    '<div class="rmz-row"><span>الإجمالي</span><b class="rmz-total">' + ar(total) + ' ج.م</b></div>' +
    '</div>' +
    (ZAKAT.current ? '' : '<div class="rmz-warn">الحساب بالـ' + ar(ZAKAT.amount) + ' ج.م — دي قيمة سنة ' + ZAKAT.lastYear + '، مش النهائية. لما دار الإفتاء تعلن قيمة ' + ZAKAT.year + ' هتتحدّث هنا.</div>') +
    '</div>';
  html += '<div class="card rmzakat"><div class="rmz-h2">الشروط</div><ul class="rmz-list">' +
    '<li>صاع من غالب قوت البلد عن كل فرد.</li>' +
    '<li>على كل مسلم عنده فضل عن قوته وقوت عياله يوم العيد.</li>' +
    '<li>عن نفسه وعمن تلزمه نفقته.</li>' +
    '<li>تُخرج قبل صلاة العيد.</li>' +
    '</ul></div>';

  /* الأدعية */
  html += '<div class="sh"><h2>أدعية الصيام</h2></div>';
  DUAS.forEach(function (d) {
    html += '<div class="card rmdua"><div class="rmdt">' + esc(d.title) + '</div>' +
      '<div class="rmdx">' + esc(d.text) + '</div>' +
      '<div class="adhref">' + esc(d.src) + '</div></div>';
  });
  html += '<p class="note">مفيش دعاء ثابت عن النبي ﷺ لختم القرآن، فمحطّيتوش. والنصوص كلها منقولة من مصادرها زي ما هي.</p>';
  setTimeout(fitGreet, 0);
  return html;
};

App.actions.rmkhdone = function () {
  var s = st(), p = khPlan(s);
  var day = startedDay();
  var per = khPerSlot(p, day);
  var before = Math.floor(p.done / 20);
  p.done = Math.min(p.total, p.done + per);
  App.state.page = khStop(p);
  App.save();
  if (Math.floor(p.done / 20) > before) App.toast('تم جزء ✓');
  App.renderKeep();
};
App.actions.rmkhopen = function () {
  var p = khPlan(st());
  App.state.page = khStop(p);
  App.go('#/page/' + khStop(p));
};
App.actions.rmkhk = function (t) {
  var s = st(), p = khPlan(s);
  p.khatmas = Math.max(1, Math.min(3, p.khatmas + (+t.getAttribute('data-d') || 0)));
  p.done = Math.min(p.done, 604 * p.khatmas);
  App.save(); App.renderKeep();
};
App.actions.rmkhslot = function (t) {
  var s = st(), p = khPlan(s);
  var v = t.getAttribute('data-v');
  p.slots = (v === 'two' || v === 'one') ? v : 'all';
  App.save(); App.renderKeep();
};
App.actions.rmkhdays = function (t) {
  var s = st(), p = khPlan(s);
  p.days = +t.getAttribute('data-v') === 29 ? 29 : 30;
  App.save(); App.renderKeep();
};
App.actions.rmtask = function (t) {
  var i = +t.getAttribute('data-i');
  var s = st(), day = App.ramadanDay(new Date());
  if (!(day >= 1 && day <= 30)) day = 1;
  var k = 'd' + day;
  if (!s.tasks) s.tasks = {};
  if (!s.tasks[k]) s.tasks[k] = {};
  if (s.tasks[k]['t' + i]) delete s.tasks[k]['t' + i]; else s.tasks[k]['t' + i] = 1;
  App.save(); App.renderKeep();
};
App.actions.rmfast = function (t) {
  var d = +t.getAttribute('data-d');
  var s = st();
  if (s.fast[d]) delete s.fast[d]; else s.fast[d] = 1;
  App.save(); App.renderKeep();
};
App.actions.rmkhatma = function (t) {
  var d = +t.getAttribute('data-d');
  var s = st();
  if (s.khatma[d]) delete s.khatma[d]; else s.khatma[d] = 1;
  App.save(); App.renderKeep();
};
App.actions.rmz = function (t) {
  var d = +t.getAttribute('data-d');
  var s = st();
  s.zakat.n = Math.max(1, Math.min(30, s.zakat.n + d));
  App.save(); App.renderKeep();
};
App.ramadanInWindow = inWindow;
App.ramadanDay = ramadanDay;
})();
