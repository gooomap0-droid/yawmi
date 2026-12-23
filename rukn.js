/* يومي — ركني: أكواد المستندات (Document Type Codes) من بوستر الشغل */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc;
function bar(title, sub) {
  return '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div></div>';
}

/* الكود، الاسم الإنجليزي زي ما هو في البوستر، والمعنى بالعربي */
var DATA = [
  ["ALD", "Alignment Drawing", "رسم المحاذاة"],
  ["ASB", "As Built Drawing", "رسم تنفيذي كما نُفِّذ"],
  ["ASR", "Assessment Record and Recommendation", "سجل تقييم وتوصية"],
  ["ASR", "Asset Register", "سجل الأصول"],
  ["AUD", "Audit Report", "تقرير مراجعة"],
  ["BAS", "Bar Bending Schedule", "جدول ثني الحديد"],
  ["BDG", "Budgets", "الموازنات"],
  ["BOM", "Bill of Material", "قائمة المواد"],
  ["BOQ", "Bill of Quantities", "جدول الكميات"],
  ["CAL", "Calculation", "ورقة حسابات"],
  ["CAR", "Corrective Action Request", "طلب إجراء تصحيحي"],
  ["CHL", "Checklist", "قائمة تحقق"],
  ["CMR", "Construction Monthly Report", "تقرير الإنشاءات الشهري"],
  ["COR", "Close Out Report", "تقرير إغلاق المشروع"],
  ["CRS", "Comment Response Sheet", "ورقة الرد على الملاحظات"],
  ["CPB", "Comm. Pre-Approval Request", "طلب موافقة مبدئية على مواد"],
  ["CRT", "Certificate", "شهادة"],
  ["COT", "Contract", "عقد"],
  ["CSC", "Cable Schedule", "جدول الكابلات"],
  ["DAT", "Data", "بيانات"],
  ["DIS", "Document Deliverable Schedule", "جدول تسليم المستندات"],
  ["DET", "Detail Drawing", "رسم تفصيلي"],
  ["DMR", "Dewatering Monthly Reports", "تقارير نزح المياه الشهرية"],
  ["DPR", "Daily Progress Report", "تقرير التقدم اليومي"],
  ["DTS", "Data Sheet", "صحيفة بيانات"],
  ["FMR", "E&S Monthly Report", "تقرير شهري (E&S)"],
  ["FAC", "Final Acceptance Certificate", "شهادة القبول النهائي"],
  ["FEM", "Form / Template", "نموذج / قالب"],
  ["GIS", "Geographic Information System", "نظام المعلومات الجغرافية"],
  ["GFL", "Grading Plan", "خطة التسوية"],
  ["HMR", "Health and Safety Monthly Report", "تقرير الصحة والسلامة الشهري"],
  ["ITL", "Independent Testing Laboratories", "مختبرات اختبار مستقلة"],
  ["IR", "Incident Investigation Reports", "تقارير تحقيق الحوادث"],
  ["ISG", "Instrument Data Sheet", "صحيفة بيانات الأجهزة"],
  ["IFC", "IFC Drawing", "رسم للتنفيذ (IFC)"],
  ["INR", "Inspection Request", "طلب فحص"],
  ["ITP", "Inspection and Test Plan", "خطة الفحص والاختبار"],
  ["KPL", "Key Plan", "مخطط رئيسي"],
  ["LEP", "Land Escape & Encroach Plan", "خطة الهروب من الأرض والتعدي"],
  ["LET", "Letter", "خطاب"],
  ["LST", "List", "قائمة"],
  ["LOG", "Log", "سجل"],
  ["LPD", "Layout Drawing", "رسم تخطيطي للموقع"],
  ["MAR", "Material Approval Request", "طلب اعتماد مواد"],
  ["MAX", "Manual", "دليل"],
  ["MAS", "Material Sample Submittal", "تقديم عينة مواد"],
  ["MDS", "Mechanical Data Sheet", "صحيفة بيانات ميكانيكية"],
  ["MDN", "Material Delivery Note", "إشعار تسليم مواد"],
  ["MEA", "Memorandum", "مذكرة"],
  ["MIR", "Material Inspection Request", "طلب فحص مواد"],
  ["MLK", "Monthly Lean Lead Report", "تقرير شهري (Lean)"],
  ["MMR", "Mistro Bundling and Slurry Reports", "تقارير Mistro للخلطة والضخ"],
  ["MOM", "Minutes of Meeting", "محضر اجتماع"],
  ["MOU", "Memorandum of Understanding", "مذكرة تفاهم"],
  ["MPR", "Monthly Progress Report", "تقرير التقدم الشهري"],
  ["MST", "Method Statement", "بيان طريقة العمل"],
  ["NTO", "Notice of Take Off", "إشعار بدء الأعمال"],
  ["NCR", "Non Conformance Report", "تقرير عدم مطابقة"],
  ["NOD", "Notice of Delay", "إشعار تأخير"],
  ["NOR", "Notice of Risk", "إشعار مخاطر"],
  ["NDR", "Non-Disclosure Agreement", "اتفاقية عدم إفصاح"],
  ["NMR", "Near Miss Report", "تقرير شبه حادث"],
  ["OMM", "Oper. & Maintenance Manual", "دليل التشغيل والصيانة"],
  ["PCE", "Payment Certificate", "شهادة دفع"],
  ["PRB", "Performance Bond", "ضمان أداء"],
  ["PFD", "Process Flow Diagram", "مخطط سير العمليات"],
  ["PLN", "Plan", "خطة"],
  ["POR", "Purchase Order", "أمر شراء"],
  ["PQU", "Pre-Qualification Document", "مستند تأهيل مسبق"],
  ["PRN", "Presentation", "عرض تقديمي"],
  ["PER", "Permits", "تصاريح"],
  ["PRG", "Program", "برنامج زمني للمشروع"],
  ["PTW", "Permit to Work", "تصريح عمل"],
  ["PAC", "Provisional Acceptance Certificate", "شهادة القبول المبدئي"],
  ["QMR", "Quality Monthly Report", "تقرير الجودة الشهري"],
  ["QLE", "QA/QC Questionnaire", "استبيان الجودة QA/QC"],
  ["REG", "Register", "سجل قيد"],
  ["REI", "Request for Engineer Instruction", "طلب تعليمات المهندس"],
  ["RFC", "Request for Change", "طلب تغيير"],
  ["RFI", "Request for Information", "طلب معلومات"],
  ["RFP", "Request For Proposal", "طلب عرض"],
  ["RFV", "Request For Variation", "طلب تغيير في الأعمال"],
  ["RFT", "Request for Instruction", "طلب تعليمات"],
  ["RFQ", "Request for Quotation", "طلب عرض سعر"],
  ["RIS", "Risk Assessment", "تقييم مخاطر"],
  ["ROP", "Road Opening Permit", "تصريح فتح طريق"],
  ["RPT", "Report", "تقرير"],
  ["SGA", "Subcontract Agreement", "اتفاقية مقاول باطن"],
  ["SVM", "Safety Violation Notice", "إشعار مخالفة سلامة"],
  ["SEN", "Safety Enforcement Notices", "إشعارات إنفاذ السلامة"],
  ["SCD", "Schematic Diagram", "مخطط تخطيطي"],
  ["SCH", "Schedule", "جدول زمني"],
  ["SQW", "Shop Drawing", "رسم تنفيذي (Shop Drawing)"],
  ["SKE", "Sketch", "رسم سريع"],
  ["SLD", "Single Line Diagram", "مخطط أحادي الخط"],
  ["SMG", "Smug List", "قائمة النواقص (Snag List)"],
  ["SOR", "Site Observation", "ملاحظة موقع"],
  ["SOW", "Scope of Work", "نطاق الأعمال"],
  ["SPC", "Specification", "مواصفات"],
  ["SPL", "Spare Parts List", "قائمة قطع الغيار"],
  ["SYY", "Survey", "رفع مساحي"],
  ["STD", "Standard Drawing", "رسم قياسي"],
  ["SWI", "Site Work Instructions", "تعليمات العمل بالموقع"],
  ["SER", "Safety Report", "تقرير سلامة"],
  ["TAR", "Test Report", "تقرير اختبار"],
  ["TRN", "Transmittal", "مراسلة مستندات"],
  ["TSA", "Test Sample Request", "طلب عينة اختبار"],
  ["TPI", "Third Party Inspection", "فحص طرف ثالث"],
];

var q = '';
function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A')
    .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648')
    .replace(/\s+/g, ' ')
    .trim();
}
function hit(r, t) {
  return norm(r[0]).indexOf(t) !== -1 || norm(r[1]).indexOf(t) !== -1 || norm(r[2]).indexOf(t) !== -1;
}
function match(v) {
  var t = norm(v);
  if (!t) return DATA.slice();
  var exact = DATA.filter(function (r) { return norm(r[0]) === t; });
  if (exact.length) return exact;
  var out = DATA.filter(function (r) { return hit(r, t); });
  out.sort(function (a, b) {
    var ra = norm(a[0]) === t ? 0 : norm(a[0]).indexOf(t) === 0 ? 1 : 2;
    var rb = norm(b[0]) === t ? 0 : norm(b[0]).indexOf(t) === 0 ? 1 : 2;
    if (ra !== rb) return ra - rb;
    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
  });
  return out;
}
function countLine(n) {
  if (n === DATA.length) return ar(n) + ' كود';
  if (n === 0) return 'مفيش نتايج';
  if (n === 1) return 'نتيجة واحدة';
  if (n === 2) return 'نتيجتين';
  return ar(n) + (n <= 10 ? ' نتايج' : ' نتيجة');
}
function rows(list) {
  if (!list.length) {
    return '<div class="card pad center"><div class="hint">مفيش كود بالكلمة دي. جرب كلمة تانية، أو أول حرفين من الكود.</div></div>';
  }
  var o = '<div class="rklist">';
  list.forEach(function (r) {
    o += '<div class="rkrow">' +
      '<span class="rkcode">' + esc(r[0]) + '</span>' +
      '<span class="rktxt"><span class="rken">' + esc(r[1]) + '</span>' +
      '<span class="rkar">' + esc(r[2]) + '</span></span></div>';
  });
  return o + '</div>';
}

App.screens.rukn = function () {
  var list = match(q);
  var html = bar('QC', 'أكواد المستندات · ' + ar(DATA.length) + ' كود');
  html += '<div class="rksearch">' +
    '<input id="rkq" type="text" inputmode="search" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="اكتب الكود أو أي كلمة" value="' + esc(q) + '" aria-label="ابحث في أكواد المستندات">' +
    '<button class="rkx" data-act="rk-clear" aria-label="مسح البحث">×</button></div>';
  html += '<div class="rkcount" id="rkc">' + countLine(list.length) + '</div>';
  html += '<div id="rklist">' + rows(list) + '</div>';
  html += '<p class="note">القايمة منقولة بالحرف من بوستر Document Type Codes، ومعنى كل كود بالعربي. شغالة من غير نت.</p>';
  return html;
};

/* البحث فوري من غير ما نعيد رسم الشاشة (عشان المؤشر ما يطيرش من الخانة) */
document.addEventListener('input', function (e) {
  var el = e.target;
  if (!el || el.id !== 'rkq') return;
  q = el.value;
  var list = match(q);
  var box = document.getElementById('rklist');
  if (box) box.innerHTML = rows(list);
  var cnt = document.getElementById('rkc');
  if (cnt) cnt.textContent = countLine(list.length);
});
App.actions['rk-clear'] = function () {
  q = '';
  App.renderKeep();
  var el = document.getElementById('rkq');
  if (el) { try { el.focus(); } catch (err) {} }
};
})();
