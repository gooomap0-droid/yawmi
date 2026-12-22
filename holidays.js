/* يومي — الإجازات الرسمية في مصر */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc;

/* المصادر: قائمة رئاسة الجمهورية كما نشرها مصراوي ٤ ديسمبر ٢٠٢٦، ومطابقة لـ timeanddate.
   التواريخ الميلادية ثابتة. التواريخ الهجرية تقديرية لحد ما يصدر قرار مجلس الوزراء. */
var HOLIDAYS = [
  { d: '2027-01-07', n: 'عيد الميلاد المجيد', fixed: true },
  { d: '2027-01-25', n: 'عيد الشرطة وذكرى ثورة ٢٥ يناير', fixed: true },
  { d: '2027-03-10', n: 'أول أيام عيد الفطر', fixed: false },
  { d: '2027-03-11', n: 'ثاني أيام عيد الفطر', fixed: false },
  { d: '2027-04-25', n: 'عيد تحرير سيناء', fixed: true },
  { d: '2027-05-01', n: 'عيد العمال', fixed: true },
  { d: '2027-05-03', n: 'شم النسيم', fixed: true },
  { d: '2027-05-16', n: 'وقفة عرفات', fixed: false },
  { d: '2027-05-17', n: 'أول أيام عيد الأضحى', fixed: false },
  { d: '2027-05-18', n: 'ثاني أيام عيد الأضحى', fixed: false },
  { d: '2027-05-19', n: 'ثالث أيام عيد الأضحى', fixed: false },
  { d: '2027-06-07', n: 'رأس السنة الهجرية ١٤٤٩', fixed: false },
  { d: '2027-06-30', n: 'ذكرى ثورة ٣٠ يونيو', fixed: true },
  { d: '2027-07-23', n: 'ذكرى ثورة ٢٣ يوليو', fixed: true },
  { d: '2027-08-15', n: 'المولد النبوي الشريف', fixed: false },
  { d: '2027-10-06', n: 'عيد القوات المسلحة وذكرى انتصارات أكتوبر', fixed: true }
];

var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function daysTo(d) { return Math.round((midnight(d) - midnight(new Date())) / 86400000); }

App.screens.holidays = function () {
  var today = midnight(new Date());
  var list = HOLIDAYS.slice().sort(function (a, b) { return parse(a.d) - parse(b.d); });
  var next = null, nextDays = 0;
  for (var i = 0; i < list.length; i++) {
    var dd = daysTo(parse(list[i].d));
    if (dd >= 0) { next = list[i]; nextDays = dd; break; }
  }
  var html = '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>الإجازات الرسمية</h1><div class="sub"><span class="adhpill">مصر ٢٠٢٧</span></div></div></div>';

  if (next) {
    var nd = parse(next.d);
    html += '<div class="card rmcount"><div class="rmbig">' + ar(nextDays) + '</div>' +
      '<div class="rmlab">' + (nextDays === 0 ? 'النهارده إجازة' : nextDays === 1 ? 'بكرة إجازة' : 'يوم على أقرب إجازة') + '</div>' +
      '<div class="hln">' + esc(next.n) + '</div>' +
      '<div class="rmnote">' + DAYS[nd.getDay()] + ' ' + ar(nd.getDate()) + ' ' + MONTHS[nd.getMonth()] + ' ٢٠٢٧' +
      (next.fixed ? '' : ' — التاريخ تقديري') + '</div></div>';
  }

  var month = -1;
  list.forEach(function (h) {
    var d = parse(h.d);
    var days = daysTo(d);
    if (d.getMonth() !== month) {
      month = d.getMonth();
      html += '<div class="sh"><h2>' + MONTHS[month] + '</h2></div>';
    }
    html += '<div class="card hlrow' + (days < 0 ? ' past' : '') + '">' +
      '<span class="hld"><b>' + ar(d.getDate()) + '</b><small>' + DAYS[d.getDay()] + '</small></span>' +
      '<span class="hln2">' + esc(h.n) + (h.fixed ? '' : '<em class="hlest">تقديري</em>') + '</span>' +
      (days > 0 ? '<span class="hlleft">' + ar(days) + ' يوم</span>' : '') +
      '</div>';
  });

  html += '<p class="note">التواريخ الميلادية ثابتة، واللي معلم عليه «تقديري» بيحدده قرار مجلس الوزراء كل سنة على التقويم الهجري، فممكن يتغيّر يوم قبله أو بعده. القائمة من قائمة رئاسة الجمهورية المنشورة في ٤ ديسمبر ٢٠٢٦، ومطابقة لمواقع التقويم الموثوقة. الأساس القانوني: قانون العمل.</p>';
  return html;
};
})();
