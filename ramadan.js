/* يومي — صفحة رمضان: مهام اليوم، ختمة، عدّاد الإفطار، إمساكية، صيام، زكاة، أدعية بمصادرها */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc, bar = App.bar, hero = App.hero;

var START = new Date(2027, 1, 8);           /* الاثنين ٨ فبراير ٢٠٢٧ */
var DAY = 86400000;
var TOTAL = 604;                            /* صفحات المصحف */
var KH_CAP = 25;                            /* أقصى ورد في اليوم */
var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var WDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function daysTo(d) { return Math.round((midnight(d) - midnight(new Date())) / DAY); }

/* زكاة الفطر — القيمة في مكان واحد؛ لما دار الإفتاء تعلن قيمة ١٤٤٨ غيّر الرقمين دول وبس */
var ZAKAT = {
  year: '١٤٤٨ / ٢٠٢٧',
  lastYear: '١٤٤٧ / ٢٠٢٦',
  amount: 35,
  announced: '١٨ فبراير ٢٠٢٦',
  current: false
};

var DUAS = [
  {
    sec: '1- أدعية قبل الإفطار وعند الإفطار',
    items: [
      { title: 'دعاء الإفطار', text: 'ذهب الظمأ، وابتلت العروق، وثبت الأجر إن شاء الله.' },
      { title: 'أدعية قبل الإفطار', text: 'اللهم إني أسألك رحمةً من عندك تهدي بها قلبي، وتجمع بها أمري، وتصلح بها شأني، وتغفر بها ذنبي.' },
      { text: 'اللهم اغفر لي ما مضى من ذنوبي، وأصلح لي ما بقي من عمري، واكتب لي الخير حيث كان، ثم رضّني به.' },
      { text: 'اللهم لا تجعل هذا الشهر يمضي إلا وقد غفرت ذنبي، وفرّجت همي، ويسّرت أمري، وحققت لي ما أتمنى إن كان فيه خير لي.' },
      { text: 'اللهم ارزقني راحة البال، وطمأنينة القلب، وصلاح الحال، وبركة العمر والرزق.' },
      { text: 'اللهم إني أسألك حسن التوكل عليك، وحسن الظن بك، والرضا بقضائك، وجميل الصبر على بلائك.' },
      { text: 'اللهم أعني على ذكرك وشكرك وحسن عبادتك، ولا تجعلني من الغافلين.' }
    ]
  },
  {
    sec: '2- أدعية ليلة القدر',
    items: [
      { text: 'اللهم إنك عفو تحب العفو فاعف عني.' },
      { text: 'اللهم إن كانت هذه ليلة القدر، فاكتبني فيها من عتقائك من النار، ومن المقبولين عندك، ومن الذين رضيت عنهم وغفرت لهم.' },
      { text: 'اللهم لا تدع لي ذنبًا إلا غفرته، ولا همًّا إلا فرّجته، ولا دينًا إلا قضيته، ولا مريضًا إلا شفيته، ولا حاجةً من حوائج الدنيا والآخرة هي لك رضًا ولي فيها صلاح إلا قضيتها ويسرتها يا أرحم الراحمين.' },
      { text: 'اللهم اجعلني في هذه الليلة من الذين نظرت إليهم فرحمتهم، وسمعت دعاءهم فأجبتهم، وغفرت لهم ورضيت عنهم.' },
      { text: 'اللهم ارزقني توبة نصوحًا، وقلبًا سليمًا، ولسانًا ذاكرًا، وعملًا متقبلًا.' },
      { text: 'اللهم إنك تعلم ما في قلبي، فحقق لي ما أتمنى إن كان خيرًا لي، واصرف عني ما يؤذيني، واكتب لي أجمل الأقدار.' },
      { text: 'اللهم اجعلني ممن تغيرت أقدارهم للأفضل، وكتبت لهم السعادة والستر والعافية في الدنيا والآخرة.' }
    ]
  },
  {
    sec: '3- أدعية السحور والثلث الأخير من الليل',
    items: [
      { text: 'اللهم إني أسألك قلبًا لا يقسو، ونفسًا لا تشقى، ودعاءً لا يُرد، ورزقًا لا يُعد.' },
      { text: 'اللهم أصلح لي ديني الذي هو عصمة أمري، وأصلح لي دنياي التي فيها معاشي، وأصلح لي آخرتي التي إليها معادي.' },
      { text: 'اللهم إني أعوذ بك من الهم والحزن، والعجز والكسل، والجبن والبخل، وضلع الدين وغلبة الرجال.' },
      { text: 'اللهم اغفر لي ولوالدي ولأهلي ولمن أحب، ولجميع المسلمين والمسلمات.' },
      { text: 'يا رب، اجعل لي من كل ضيق مخرجًا، ومن كل هم فرجًا، ومن كل بلاء عافية.' }
    ]
  },
  {
    sec: '4- أدعية المغفرة والرحمة من القرآن الكريم',
    items: [
      { text: 'ربنا ظلمنا أنفسنا وإن لم تغفر لنا وترحمنا لنكونن من الخاسرين.', src: 'الأعراف: 23' },
      { text: 'ربنا اغفر لي ولوالدي وللمؤمنين يوم يقوم الحساب.', src: 'إبراهيم: 41' },
      { text: 'ربنا لا تزغ قلوبنا بعد إذ هديتنا وهب لنا من لدنك رحمة إنك أنت الوهاب.', src: 'آل عمران: 8' },
      { text: 'ربنا تقبل منا إنك أنت السميع العليم.', src: 'البقرة: 127' }
    ]
  },
  {
    sec: '5- أدعية الرزق وتيسير الأمور',
    items: [
      { text: 'اللهم ارزقني رزقًا حلالًا طيبًا مباركًا فيه، وافتح لي أبواب فضلك ورحمتك.' },
      { text: 'اللهم يسّر لي أمري، واشرح لي صدري، ووفقني لما تحب وترضى.' },
      { text: 'اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك.' },
      { text: 'اللهم إني أسألك التوفيق في حياتي، والبركة في وقتي، والنجاح في عملي، والسداد في قراراتي.' },
      { text: 'اللهم إن كان رزقي في السماء فأنزله، وإن كان في الأرض فأخرجه، وارزقني من حيث لا أحتسب.' }
    ]
  },
  {
    sec: '6- أدعية العشر الأواخر من رمضان',
    items: [
      { text: 'اللهم أعني على قيام الليل، وغض البصر، وحفظ اللسان، وحسن العبادة.' },
      { text: 'اللهم لا تحرمني لذة القرب منك، ولا تحرمني حلاوة مناجاتك.' },
      { text: 'اللهم اجعل ختام رمضان عتقًا من النار، ومغفرةً للذنوب، وقبولًا للأعمال.' },
      { text: 'اللهم اجعلني ممن أدرك ليلة القدر، وفاز بأجرها، وغُفر له ما تقدم من ذنبه.' },
      { text: 'اللهم تقبل صيامي وقيامي وركوعي وسجودي ودعائي، واجعلني من المقبولين.' }
    ]
  },
  {
    sec: '7- أدعية جامعة من القرآن الكريم',
    items: [
      { text: 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار.', src: 'البقرة: 201' },
      { text: 'ربنا أفرغ علينا صبرًا وثبت أقدامنا وانصرنا على القوم الكافرين.', src: 'البقرة: 250' },
      { text: 'رب اشرح لي صدري ويسر لي أمري.', src: 'طه: 25-26' },
      { text: 'ربنا آتنا من لدنك رحمة وهيئ لنا من أمرنا رشدًا.', src: 'الكهف: 10' }
    ]
  },
  {
    sec: '8- دعاء ختام رمضان',
    items: [
      { text: 'اللهم تقبل منا رمضان، ولا تجعله آخر عهدنا بالصيام والقيام، اللهم أعده علينا أعوامًا عديدة وأزمنة مديدة ونحن في صحة وعافية وإيمان.' },
      { text: 'اللهم اجعلنا ممن صام الشهر إيمانًا واحتسابًا، وقام ليلة القدر إيمانًا واحتسابًا، فغفرت له ما تقدم من ذنبه.' },
      { text: 'اللهم اجبر خواطرنا، واغفر زلاتنا، واستر عيوبنا، وارحم ضعفنا، وتقبل أعمالنا، وأحسن ختامنا.' },
      { text: 'اللهم آمين يا رب العالمين.' }
    ]
  }
];
function duaCount(n) {
  if (n === 1) return 'دعاء واحد';
  if (n === 2) return 'دعاءان';
  if (n >= 3 && n <= 10) return ar(n) + ' أدعية';
  return ar(n) + ' دعاء';
}

/* ملاحظة الموعد — في أيقونة فوق البانر، بتفتح في شيت */
var RMNOTE = 'أول رمضان: الاثنين ٨ فبراير ٢٠٢٧ — والموعد الرسمي بيتحدد بإعلان دار الإفتاء بعد استطلاع الهلال مساء الأحد ٧ فبراير.';
function rmInfoSheet() {
  if (!App.rmInfo) return '';
  return '<div class="rmsheet open" data-act="rminfo">' +
    '<div class="rmsheet-in" data-act="rmnoop">' +
    '<p>' + esc(RMNOTE) + '</p>' +
    '<div class="btns"><button class="btn primary" data-act="rminfo">تم</button></div>' +
    '</div></div>';
}

/* مهام رمضان اليومية */
var RMTASKS = [
  { t: 'التراويح' },
  { t: 'ورد القرآن', act: 'rmkhkopen' },
  { t: 'قيام الليل' },
  { t: 'تصدق ولو بالقليل' },
  { t: 'صلة رحم' },
  /* دول مربوطين بعادتي الأذكار نفسهم في التطبيق، مش نسخة لوحدهم */
  { t: 'أذكار الصباح', habit: 'adhkar_m', to: '#/adhkar/m' },
  { t: 'أذكار المساء', habit: 'adhkar_e', to: '#/adhkar/e' },
  { t: 'الاستغفار', habit: 'istighfar', to: '#/counter/istighfar' }
];
var PRAYERS = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
function prayerOn(id) {
  var s = App.state.prayers;
  var day = s && s.log && s.log[App.key(new Date())];
  return !!(day && day[id]);
}
function habitOn(id) {
  var d = App.state.days && App.state.days[App.key(new Date())];
  return !!(d && d[id]);
}
function rmList(s) {
  s = s || st();
  if (!Array.isArray(s.list) || !s.list.length) {
    s.list = RMTASKS.map(function (x, i) { return { id: String(i), t: x.t, habit: x.habit || null, to: x.to || null, act: x.act || null }; });
  }
  return s.list;
}
function rmtasksHTML(s, day) {
  if (!RMTASKS.length) return '';
  var k = 'd' + day;
  if (!s.tasks || typeof s.tasks !== 'object') s.tasks = {};
  if (!s.tasks[k] || typeof s.tasks[k] !== 'object') s.tasks[k] = {};
  var done = 0, rows = '';
  var LIST = rmList(s);
  LIST.forEach(function (item, i) {
    var on = item.habit ? habitOn(item.habit) : !!s.tasks[k]['t' + item.id];
    if (on) done++;
    if (App.rmEdit) {
      rows += '<div class="rmtask ed">' +
        '<input class="rmtk-in" data-rname="' + esc(item.id) + '" value="' + esc(item.t) + '" aria-label="اسم المهمة">' +
        '<button class="rmtk-del" data-act="rmdel" data-id="' + esc(item.id) + '" aria-label="حذف">×</button>' +
        '</div>';
      return;
    }
    var jump = item.to ? ' data-act="go" data-to="' + item.to + '"' : (item.act ? ' data-act="' + item.act + '"' : ' data-act="rmtask" data-i="' + i + '"');
    rows += '<div class="rmtask' + (on ? ' on' : '') + '">' +
      '<button class="rmtk-main"' + jump + '>' +
      '<span class="rmtk-tx">' + esc(item.t) + '</span>' +
      ((item.to || item.act) ? '<span class="rmtk-go" aria-hidden="true">‹</span>' : '') +
      '</button>' +
      '<button class="rmtk-box" data-act="rmtask" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="تحديد المهمة">' + (on ? '✓' : '') + '</button>' +
      '</div>';
  });
  if (App.rmEdit) rows += '<button class="add rmtk-add" data-act="rmadd">+ أضف مهمة</button>';
  var pdone = PRAYERS.filter(function (x) { return prayerOn(x[0]); }).length;
  rows += '<div class="rmkh-row"><span>الصلوات الخمس</span><b>' + ar(pdone) + ' من ' + ar(PRAYERS.length) + '</b></div>' +
    '<div class="rmgrid rm5">' + PRAYERS.map(function (x) {
      var on = prayerOn(x[0]);
      return '<button class="rmcell' + (on ? ' on' : '') + '" data-act="rmpray" data-p="' + x[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  var total = LIST.length + PRAYERS.length, allDone = done + pdone;
  var pct = Math.round(100 * allDone / total);
  var open = !!s.open;
  /* نفس شكل مجموعات الرئيسية: سطر مقفول فيه العدّاد، وتفتح بالضغط، والحالة بتتحفظ */
  var head = '<div class="sh sec">' +
    '<button class="sech" data-act="rmopen" aria-expanded="' + (open ? 'true' : 'false') + '">' +
    '<span class="secic">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.2l2.6 2.6 5-5.2"/></svg>' +
    '</span>' +
    '<h2>مهام اليوم</h2>' +
    '<span class="cnt">' + ar(allDone) + ' من ' + ar(total) + '</span>' +
    '<span class="editp" role="button" tabindex="0" data-act="rmedit">' + (App.rmEdit ? 'تم' : 'تعديل') + '</span>' +
    '<svg class="car' + (open ? ' on' : '') + '" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<div class="pbar"><i style="width:' + pct + '%"></i></div>' +
    '</div>';
  if (!open) return head;
  return head + '<div class="card rmtasks">' + rows + '</div>';
}

/* ---------- ختمة رمضان: عدد الختمات + أنهي في كام يوم + موعد القراءة + توزيع الباقي ---------- */
function st() {
  var s = App.state.ramadan;
  if (!s || typeof s !== 'object') s = App.state.ramadan = {};
  if (!s.fast || typeof s.fast !== 'object') s.fast = {};
  if (!s.tasks || typeof s.tasks !== 'object') s.tasks = {};
  if (!s.zakat || typeof s.zakat !== 'object') s.zakat = { n: 1 };
  if (typeof s.open !== 'number') s.open = 0;
  if (typeof s.duasOpen !== 'number') s.duasOpen = 0;
  if (!s.duaClosed || typeof s.duaClosed !== 'object') s.duaClosed = {};
  if (typeof s.zakat.n !== 'number' || s.zakat.n < 1) s.zakat.n = 1;
  return s;
}
function khS() {
  var r = st();
  if (!r.kh || typeof r.kh !== 'object') r.kh = {};
  var k = r.kh;
  if (typeof k.count !== 'number' || k.count < 1 || k.count > 3) k.count = 1;
  if (k.days !== 29 && k.days !== 30) k.days = 29;
  if (['all', 'two', 'one', 'custom'].indexOf(k.when) < 0) k.when = 'all';
  if (typeof k.at !== 'string') k.at = '';
  if (!k.log || typeof k.log !== 'object') k.log = {};
  if (typeof k.man !== 'number') k.man = 0;
  if (typeof k.manDay !== 'string') k.manDay = '';
  return k;
}
function khTotal(k) { return TOTAL * k.count; }
function khRead(k) { var t = 0; for (var d in k.log) t += (+k.log[d] || 0); return Math.min(khTotal(k), t); }
function khDaysLeft(k) {
  var today = ramadanDay(new Date());
  if (today >= 1 && today <= 30) return Math.max(1, k.days - today + 1);
  return k.days;
}
/* الباقي ÷ الأيام الباقية، وبسقف ٢٥ صفحة */
function khNeed(k) {
  var left = Math.max(0, khTotal(k) - khRead(k));
  if (!left) return 0;
  return Math.min(KH_CAP, Math.max(1, Math.ceil(left / khDaysLeft(k))));
}
/* الورد اليومي: اللي أحمد ظبطه النهارده، وإلا الحساب بيتجدد كل يوم لوحده */
function khPerDay(k) {
  var d = App.key(new Date());
  if (k.manDay !== d) { k.man = 0; k.manDay = d; }
  var need = khNeed(k);
  if (!need) return k.man ? Math.min(KH_CAP, k.man) : 1;
  return k.man ? Math.min(KH_CAP, k.man) : need;
}
function khSlotsN(when) { return when === 'all' ? 5 : when === 'two' ? 2 : 1; }
function atHours(at) { var p = String(at).split(':'); return (+p[0] || 0) + (+p[1] || 0) / 60; }
function khSlotTimes(k) {
  var t = App.prayerTimes(new Date());
  var all = [['الفجر', t.fajr], ['الظهر', t.dhuhr], ['العصر', t.asr], ['المغرب', t.maghrib], ['العشاء', t.isha]];
  if (k.when === 'all') return all;
  if (k.when === 'two') return [all[0], all[2]];
  if (k.when === 'custom' && k.at) return [['وقت معين', atHours(k.at)]];
  return [all[0]];
}
function khPlan(k) {
  var total = khTotal(k), read = khRead(k);
  var tk = App.key(new Date()), today = Math.min(+k.log[tk] || 0, total);
  var before = Math.max(0, read - today);
  var per = khPerDay(k);
  var size = Math.max(0, Math.min(per, total - before));
  var left = Math.max(0, total - read);
  var times = khSlotTimes(k), n = khSlotsN(k.when);
  var base = Math.floor(size / n), extra = size % n, cum = 0, slots = [];
  for (var i = 0; i < n; i++) {
    var sz = Math.min(base + (i < extra ? 1 : 0), Math.max(0, size - cum));
    var tm = times[i] || ['', 0];
    slots.push({
      i: i, label: tm[0], time: tm[1], size: sz,
      start: before + cum + 1, end: before + cum + sz,
      upto: cum + sz, done: sz > 0 && today >= cum + sz
    });
    cum += sz;
  }
  return { total: total, read: read, left: left, today: today, before: before, per: per,
    size: size, done: Math.min(today, size), slots: slots, daysLeft: khDaysLeft(k), capped: khNeed(k) >= KH_CAP };
}
function juzToast(a, b) {
  if (Math.floor(b / 20) > Math.floor(a / 20)) App.toast('تم جزء ✓');
}
function khWhenHTML() {
  var k = khS();
  function chip(v, tx) {
    return '<button class="chipsel' + (k.when === v ? ' on' : '') + '" data-act="rmkwhen" data-v="' + v + '">' + tx + '</button>';
  }
  var line = k.when === 'custom'
    ? (k.at ? 'الساعة ' + fmtTime(atHours(k.at)) : '')
    : khSlotTimes(k).map(function (x) { return x[0] + ' ' + fmtTime(x[1]); }).join(' · ');
  return '<div class="card rmkh-when">' +
    '<div class="rmkh-row col"><span>موعد القراءة</span><span class="chips">' +
      chip('all', 'بعد كل صلاة') + chip('two', 'مرتين (بعد الفجر وقبل المغرب)') + chip('one', 'مرة واحدة') + chip('custom', 'وقت معين') +
    '</span></div>' +
    (k.when === 'custom' ? '<div class="rmkh-row"><span>وقت معين</span><input class="rmin" id="rmat" type="time" value="' + esc(k.at) + '"></div>' : '') +
    (line ? '<div class="rmnote">' + esc(line) + '</div>' : '') +
    '</div>';
}
function khFinish(p) {
  var d = new Date();
  var add = p.per ? Math.ceil(p.left / p.per) : 0;
  var f = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add);
  return WDAYS[f.getDay()] + ' ' + ar(f.getDate()) + ' ' + MONTHS[f.getMonth()];
}
function rmKhHTML() {
  var k = khS(), p = khPlan(k);
  var h = '';
  h += '<div class="card pad center">' +
    '<div class="clock small">' + ar(p.read) + '<span class="of2"> / ' + ar(p.total) + '</span></div>' +
    '<div class="cbar"><span style="width:' + (p.total ? (p.read / p.total * 100).toFixed(1) : 0) + '%"></span></div>' +
    '<div class="hint">' + (p.left === 0 ? 'خلصت الختمة، تقبل الله' : 'فاضل ' + ar(p.left) + ' صفحة') + '</div></div>';

  h += '<div class="card pad">' +
    '<div class="kv"><span>عدد الختمات</span><span class="step2">' +
      '<button data-act="rmkcount" data-d="-1" aria-label="قلل">\u2212</button><b>' + ar(k.count) + '</b><button data-act="rmkcount" data-d="1" aria-label="زود">+</button></span></div>' +
    '<div class="rmkh-row col"><span>أنهي في</span><span class="chips">' +
      '<button class="chipsel' + (k.days === 29 ? ' on' : '') + '" data-act="rmkdays" data-d="29">٢٩ يوم</button>' +
      '<button class="chipsel' + (k.days === 30 ? ' on' : '') + '" data-act="rmkdays" data-d="30">٣٠ يوم</button>' +
    '</span></div>' +
    '<div class="kv"><span>صفحات في اليوم</span><span class="step2">' +
      '<button data-act="rmkhkminus" aria-label="قلل">\u2212</button><b>' + ar(p.per) + '</b><button data-act="rmkhkplus" aria-label="زود">+</button></span></div>' +
    '<div class="kv"><span>لو مشيت كده تخلص</span><b>' + (p.left === 0 ? 'خلصت' : khFinish(p)) + '</b></div>' +
    '<div class="kv"><span>النهارده</span><b>' + ar(p.today) + ' صفحة</b></div></div>';

  if (p.left > 0) {
    var rows = '';
    p.slots.forEach(function (sl) {
      if (!sl.size) return;
      rows += '<button class="rmtask' + (sl.done ? ' on' : '') + '" data-act="rmkslot" data-i="' + sl.i + '" aria-pressed="' + (sl.done ? 'true' : 'false') + '">' +
        '<span class="rmtk-tx">' + esc(sl.label) + ' · صفحة ' + ar(sl.start) + '\u2013' + ar(sl.end) + '</span>' +
        '<span class="rmtk-box" aria-hidden="true">' + (sl.done ? '✓' : '') + '</span></button>';
    });
    h += '<div class="card rmtasks">' +
      '<div class="rmkh-row"><span>ورد اليوم</span><b>' + (p.size ? 'من صفحة ' + ar(p.before + 1) + ' إلى ' + ar(p.before + p.size) : '—') + '</b></div>' +
      '<div class="rmkh-row"><span>تقدمك في الورد</span><b>' + ar(p.done) + ' من ' + ar(p.size) + ' صفحة</b></div>' +
      rows + '</div>';
    h += '<div class="btns"><button class="btn block" data-act="rmkhkopen">افتح ورد اليوم واقرا</button></div>';
    h += p.done >= p.size
      ? '<div class="btns"><button class="btn block" disabled>خلصت ورد اليوم</button></div>' +
        '<div class="hint" style="text-align:center;margin-top:8px">ورد اليوم خلص، تقبل الله. بكرة ورد جديد لوحده.</div>'
      : '<div class="btns"><button class="btn primary block" data-act="rmkhkdone">خلصت ورد اليوم</button></div>';
  }

  h += '<div class="btns two"><button class="btn" data-act="rmkhkadd" data-n="1">+ صفحة</button>' +
    '<button class="btn" data-act="rmkhkadd" data-n="5">+ ٥ صفحات</button></div>' +
    '<div class="btns"><button class="btn ghost" data-act="rmkhkundo">رجّع صفحة</button></div>';
  h += '<p class="note">العدّاد بيسجل اللي قرأته النهارده، وبيتحفظ لوحده. المشروع ده تقديري، مش وعد.</p>';
  return h;
}

/* ---------- عدّاد الإفطار ---------- */
/* العدّاد: للإفطار قبل المغرب، وبعد المغرب بيقلب للإمساك لحد أذان الفجر، وبعد الفجر يرجع للإفطار */
function rmCountdown(now) {
  var t = App.prayerTimes(now), mid = midnight(now).getTime(), ms = now.getTime();
  var mag = mid + t.maghrib * 3600000, fajr = mid + t.fajr * 3600000;
  /* بعد نص الليل وقبل الفجر إحنا في نافذة الإمساك، مش في نافذة إفطار اليوم الجديد */
  if (ms < fajr) return { mode: 'imsak', at: fajr, head: 'عدّاد الإمساك', label: 'باقي للإمساك', sub: 'الفجر ' + fmtTime(t.fajr) };
  if (ms < mag) return { mode: 'iftar', at: mag, head: 'عدّاد الإفطار', label: 'باقي للإفطار', sub: 'المغرب ' + fmtTime(t.maghrib) };
  var nt = App.prayerTimes(new Date(mid + DAY));
  return { mode: 'imsak', at: mid + DAY + nt.fajr * 3600000, head: 'عدّاد الإمساك', label: 'باقي للإمساك', sub: 'الفجر ' + fmtTime(nt.fajr) };
}
App.rmCountdown = rmCountdown;
function leftText(ms) {
  if (ms < 0) ms = 0;
  var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  function p(n) { return n < 10 ? '0' + n : '' + n; }
  return ar(p(h) + ':' + p(m) + ':' + p(ss));
}
function rmIftarHTML(now) {
  var c = rmCountdown(now);
  return '<div class="sh"><h2 id="rmifh">' + c.head + '</h2></div>' +
    '<div class="card rmif">' +
    '<div class="rmif-t" id="rmifl">' + c.label + '</div>' +
    '<div class="rmif-n" id="rmif">' + leftText(c.at - now.getTime()) + '</div>' +
    '<div class="rmif-s" id="rmifs">' + c.sub + '</div>' +
    '</div>';
}
setInterval(function () {
  var el = document.getElementById('rmif');
  if (!el) return;
  var now = new Date(), c = rmCountdown(now);
  el.textContent = leftText(c.at - now.getTime());
  var l = document.getElementById('rmifl'); if (l) l.textContent = c.label;
  var s = document.getElementById('rmifs'); if (s) s.textContent = c.sub;
  var h = document.getElementById('rmifh'); if (h) h.textContent = c.head;
}, 1000);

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
function ramadanDay(d) { return Math.floor((midnight(d) - START) / DAY) + 1; }

/* كل سطر بيتقاس على عرض الكارت بالظبط */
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


/* صفحة ختمة رمضان: كل حاجة بتخص الختمة في مكان واحد */
App.screens.rmkhatma = function () {
  var html = duaHead('ختمة رمضان');
  html += rmKhHTML();
  html += khWhenHTML();
  return html;
};
App.screens.ramadan = function () {
  var now = new Date();
  var n = daysTo(START);
  var today = ramadanDay(now);
  var started = n <= 0 && today >= 1 && today <= 30;
  var s = st();
  var fastCount = Object.keys(s.fast).filter(function (k) { return s.fast[k]; }).length;

  var pill = started
    ? 'اليوم ' + ar(today) + ' من رمضان'
    : n > 0 ? 'باقي ' + ar(n) + ' يوم'
      : 'خلص رمضان';

  var html = App.topbar ? App.topbar() : bar('رمضان ١٤٤٨', '');
  html += '<div class="rmherowrap">' + hero('رمضان ١٤٤٨', pill, 'ramadan', 'ban-ramadan', true, true) +
    '<button class="rminfo" data-act="rminfo" aria-label="ملاحظة الموعد" title="ملاحظة الموعد">!</button></div>';

  /* ١) كارت التهنئة تحت العنوان */
  html += '<div class="card rmgreet">' +
    '<span class="rmg-ic" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M20.6 14.4A8.6 8.6 0 1 1 9.6 3.4a6.9 6.9 0 0 0 11 11z"/>' +
    '<path d="M17.8 3.2l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z"/>' +
    '</svg></span>' +
    '<div class="rmg-tx"><b>بلغنا الله وإياكم رمضان لا فاقدين ولا مفقودين</b>' +
    '<span>وأعاننا فيه على الصيام والقيام، وجعله شهر خير وبركة.</span></div>' +
    '</div>';

  /* ٢) عدّاد الإفطار */
  html += rmIftarHTML(now);

  /* ٣) مهام اليوم */
  html += rmtasksHTML(s, started ? today : (n > 0 ? 1 : 30));

  /* الأدعية — سطر بيفتح صفحة لوحدها */
  var dTotal = DUAS.reduce(function (n, g) { return n + g.items.length; }, 0);
  html += '<div class="sh sec">' +
    '<button class="sech" data-act="go" data-to="#/rmduas" aria-label="أدعية">' +
    '<span class="secic">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.7l5.8-.8z"/></svg>' +
    '</span>' +
    '<h2>أدعية</h2>' +
    '<span class="cnt">' + duaCount(dTotal) + '</span>' +
    '<svg class="car" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button></div>';

  /* ٤) ختمة رمضان — سطر بيفتح صفحة لوحده */
  var _k = khS();
  html += '<div class="sh sec">' +
    '<button class="sech" data-act="go" data-to="#/rmkhatma" aria-label="ختمة رمضان">' +
    '<span class="secic">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 9h6M9 12.5h6M9 16h4"/></svg>' +
    '</span>' +
    '<h2>ختمة رمضان</h2>' +
    '<span class="cnt">' + ar(khRead(_k)) + ' من ' + ar(khTotal(_k)) + '</span>' +
    '<svg class="car" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button></div>';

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

  html += rmInfoSheet();
  setTimeout(fitGreet, 0);
  return html;
};

/* ---------- أفعال ختمة رمضان ---------- */
function khBump() {
  var k = khS();
  k.man = 0; k.manDay = App.key(new Date());
}
App.actions.rminfo = function () { App.rmInfo = !App.rmInfo; App.renderKeep(); };
App.actions.rmnoop = function () {};
App.actions.rmkcount = function (t) {
  var k = khS(), d = +t.getAttribute('data-d');
  k.count = Math.max(1, Math.min(3, k.count + d));
  khBump(); App.save(); App.renderKeep();
};
App.actions.rmkdays = function (t) {
  var k = khS();
  k.days = +t.getAttribute('data-d') === 30 ? 30 : 29;
  khBump(); App.save(); App.renderKeep();
};
App.actions.rmkhkplus = function () {
  var k = khS(), p = khPlan(k);
  k.man = Math.min(KH_CAP, p.per + 1); k.manDay = App.key(new Date());
  App.save(); App.renderKeep();
};
App.actions.rmkhkminus = function () {
  var k = khS(), p = khPlan(k);
  k.man = Math.max(1, p.per - 1); k.manDay = App.key(new Date());
  App.save(); App.renderKeep();
};
App.actions.rmkslot = function (t) {
  var k = khS(), p = khPlan(k), i = +t.getAttribute('data-i');
  var sl = p.slots[i];
  if (!sl || !sl.size) return;
  var d = App.key(new Date()), before = khRead(k);
  if (sl.done) k.log[d] = Math.max(0, sl.upto - sl.size);
  else k.log[d] = Math.min(p.size, sl.upto);
  if (!k.log[d]) delete k.log[d];
  App.save();
  if (!sl.done) juzToast(before, khRead(k));
  App.renderKeep();
};
App.actions.rmkhkdone = function () {
  var k = khS(), p = khPlan(k);
  if (p.size - p.done <= 0) { App.toast('ورد اليوم خلص خلاص'); return; }
  var before = khRead(k), d = App.key(new Date());
  k.log[d] = p.size;
  App.save(); juzToast(before, khRead(k)); App.renderKeep();
};
App.actions.rmkhkopen = function () {
  var k = khS(), p = khPlan(k), sl = null;
  for (var i = 0; i < p.slots.length; i++) {
    if (p.slots[i].size && !p.slots[i].done) { sl = p.slots[i]; break; }
  }
  App.go('#/page/' + (sl ? sl.start : Math.min(p.total, p.before + 1)));
};
App.actions.rmkhkadd = function (t) {
  var k = khS(), n = +t.getAttribute('data-n') || 1, d = App.key(new Date());
  var before = khRead(k);
  k.log[d] = Math.min(khTotal(k), (k.log[d] || 0) + n);
  App.save(); juzToast(before, khRead(k)); App.renderKeep();
};
App.actions.rmkhkundo = function () {
  var k = khS(), d = App.key(new Date());
  if (!k.log[d]) { App.toast('مفيش حاجة ترجعها'); return; }
  k.log[d] = Math.max(0, k.log[d] - 1);
  if (!k.log[d]) delete k.log[d];
  App.save(); App.renderKeep();
};
App.actions.rmkwhen = function (t) {
  var k = khS();
  var v = t.getAttribute('data-v');
  k.when = ['two', 'one', 'custom'].indexOf(v) >= 0 ? v : 'all';
  App.save(); App.renderKeep();
};

function duaSecTitle(s) { return String(s || '').replace(/^\s*\d+\s*-\s*/, ''); }
var DUA_SVG = '<svg viewBox="0 0 390 190" class="dban-svg" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d3b36"/><stop offset="1" stop-color="#3f8a5c"/></linearGradient></defs><rect width="390" height="190" fill="url(#g)"/><circle cx="70" cy="30" r="1.6" fill="#fff4c2"/><circle cx="120" cy="60" r="1.6" fill="#fff4c2"/><circle cx="165" cy="22" r="1.6" fill="#fff4c2"/><circle cx="230" cy="50" r="1.6" fill="#fff4c2"/><circle cx="300" cy="20" r="1.6" fill="#fff4c2"/><circle cx="350" cy="95" r="1.6" fill="#fff4c2"/><circle cx="200" cy="85" r="1.6" fill="#fff4c2"/><circle cx="40" cy="100" r="1.6" fill="#fff4c2"/><path d="M335 22a28 28 0 1 0 22 44 23 23 0 1 1-22-44z" fill="#f6d67c"/><g transform="translate(34,34)"><path d="M0 -34V0" stroke="#e3bd62"/><path d="M-6 0h12l6 8h-24z M-12 8h24l-4 24h-16z M-8 32h16l-8 9z" fill="#e3bd62"/><path d="M-6 12h12l-2 16h-8z" fill="#fff4c2"/></g><g transform="translate(88,20)"><path d="M0 -20V0" stroke="#e3bd62"/><path d="M-6 0h12l6 8h-24z M-12 8h24l-4 24h-16z M-8 32h16l-8 9z" fill="#e3bd62"/><path d="M-6 12h12l-2 16h-8z" fill="#fff4c2"/></g><g fill="#082e22"><path d="M0 190V165h40v-15h8V95l6-14 6 14v55h25v15h30v-20q0-28 40-48 40 20 40 48v20h30v-15h25V95l6-14 6 14v55h8v15h40v-15h80v40H0z"/></g><g fill="#f2cc6b"><path d="M158 190v-18q9-14 18 0v18z M188 190v-24q9-16 18 0v24z M218 190v-18q9-14 18 0v18z"/></g><path d="M197 101V84" stroke="#e3bd62" stroke-width="2"/></svg>';
function duaHead(title) {
  return '<div class="dhrow">' +
    '<button class="dhbtn" data-act="back" aria-label="رجوع">›</button>' +
    '<b class="dht">' + esc(title) + '</b>' +
    '<button class="dhbtn homeb" data-act="go" data-to="' + App.homeTo() + '" aria-label="الرئيسية">' + "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 10.6 12 4.2l8 6.4\"/><path d=\"M6.6 9.9V19h10.8V9.9\"/></svg>" + '</button>' +
    '</div>';
}
function duaBanner(title, sub) {
  return '<div class="dban">' + DUA_SVG +
    '<div class="dban-tx"><div class="dban-h">' + esc(title) + '</div><div class="dban-s">' + esc(sub) + '</div></div>' +
    '</div>';
}
function duaCard(d) {
  return '<div class="card rmdua">' +
    (d.title ? '<div class="rmdt">' + esc(d.title) + '</div>' : '') +
    '<div class="rmdx">' + esc(d.text) + '</div>' +
    (d.src ? '<div class="adhref">' + esc(d.src) + '</div>' : '') +
    '</div>';
}
App.screens.rmduas = function (arg) {
  var i = arg ? parseInt(arg, 10) - 1 : -1;
  if (i >= 0 && DUAS[i]) {
    var g = DUAS[i];
    var out = duaHead('أدعية');
    out += '<div class="dsech"><h2>' + esc(duaSecTitle(g.sec)) + '</h2><span class="dsecc">' + duaCount(g.items.length) + '</span></div>';
    g.items.forEach(function (d) { out += duaCard(d); });
    return out;
  }
  var total = DUAS.reduce(function (n, x) { return n + x.items.length; }, 0);
  var html = duaHead('أدعية');
  html += duaBanner('أدعية رمضان', ar(total) + ' دعاء في ' + ar(DUAS.length) + ' أقسام');
  html += '<div class="dlist">';
  DUAS.forEach(function (x, gi) {
    html += '<button class="drow" data-act="go" data-to="#/rmduas/' + (gi + 1) + '">' +
      '<span class="drow-n">' + ar(gi + 1) + '</span>' +
      '<span class="drow-t">' + esc(duaSecTitle(x.sec)) + '</span>' +
      '<span class="drow-c" aria-hidden="true">‹</span>' +
      '</button>';
  });
  html += '</div>';
  return html;
};

App.actions.rmdsec = function (t) {
  var s = st(), i = +t.getAttribute('data-i');
  var box = document.getElementById('rmdb-' + i);
  var closed = !s.duaClosed[i];
  if (closed) s.duaClosed[i] = 1; else delete s.duaClosed[i];
  App.save();
  if (box) box.hidden = closed;
  t.setAttribute('aria-expanded', closed ? 'false' : 'true');
  if (closed) t.classList.remove('on'); else t.classList.add('on');
  var car = t.querySelector('.car'); if (car) { if (closed) car.classList.remove('on'); else car.classList.add('on'); }
};
App.actions.rmduas = function () {
  var s = st();
  s.duasOpen = s.duasOpen ? 0 : 1;
  App.save(); App.renderKeep();
};
App.actions.rmopen = function () {
  var s = st();
  s.open = s.open ? 0 : 1;
  App.save(); App.renderKeep();
};
App.actions.rmtask = function (t) {
  var i = +t.getAttribute('data-i');
  var s = st(), item = rmList(s)[i];
  if (!item) return;
  if (item.habit) { App.toggle(item.habit, 'd'); return; }
  var day = ramadanDay(new Date());
  if (!(day >= 1 && day <= 30)) day = 1;
  var k = 'd' + day;
  if (!s.tasks[k]) s.tasks[k] = {};
  var kk = 't' + item.id;
  if (s.tasks[k][kk]) delete s.tasks[k][kk]; else s.tasks[k][kk] = 1;
  App.save(); App.renderKeep();
};
App.actions.rmedit = function () { App.rmEdit = !App.rmEdit; App.renderKeep(); };
App.actions.rmdel = function (t) {
  var s = st(), id = t.getAttribute('data-id');
  s.list = rmList(s).filter(function (x) { return x.id !== id; });
  App.save(); App.renderKeep();
};
App.actions.rmadd = function () {
  var s = st();
  s.list = rmList(s);
  s.list.push({ id: 'n' + Date.now(), t: '' });
  App.save(); App.renderKeep();
  var ins = document.querySelectorAll('input[data-rname]');
  if (ins.length) { var last = ins[ins.length - 1]; last.focus(); last.select(); }
};
App.actions.rmpray = function (t) {
  var p = t.getAttribute('data-p');
  var s = App.state.prayers;
  if (!s || typeof s !== 'object') s = App.state.prayers = {};
  if (!s.log || typeof s.log !== 'object') s.log = {};
  var k = App.key(new Date()), day = s.log[k] || (s.log[k] = {});
  if (day[p]) delete day[p]; else day[p] = 1;
  if (!Object.keys(day).length) delete s.log[k];
  /* نفس منطق شاشة الصلوات: عادة «الصلوات الخمس» بتتعلّم لما الخمس يخلصوا */
  var all = PRAYERS.every(function (x) { return !!day[x[0]]; });
  if (all) { if (App.tickHabit) App.tickHabit('prayers'); }
  else if (App.unTickHabit) App.unTickHabit('prayers');
  App.save(); App.renderKeep();
};
App.actions.rmfast = function (t) {
  var d = +t.getAttribute('data-d');
  var s = st();
  if (s.fast[d]) delete s.fast[d]; else s.fast[d] = 1;
  App.save(); App.renderKeep();
};
App.actions.rmz = function (t) {
  var d = +t.getAttribute('data-d');
  var s = st();
  s.zakat.n = Math.max(1, Math.min(30, s.zakat.n + d));
  App.save(); App.renderKeep();
};
if (!window.__rmatBound) {
  window.__rmatBound = 1;
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.id !== 'rmat') return;
    var k = khS();
    k.at = String(t.value || '');
    App.save(); App.renderKeep();
  }, true);
}
App.ramadanInWindow = function (d) {
  var t = midnight(d).getTime(), s = START.getTime();
  return t >= s - 30 * DAY && t <= s + 40 * DAY;
};
App.ramadanDay = ramadanDay;
})();
