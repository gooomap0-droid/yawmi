/* يومي — QC: أكواد المستندات (Document Type Codes) من بوستر الشغل */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc;
function bar(title, sub) {
  return '<div class="bar"><button class="back" data-act="qc-home" aria-label="رجوع للرئيسية">›</button>' +
    '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div></div>';
}

/* تبويبات قسم QC: الأكواد / الأنظمة — بيستخدمها systems.js كمان */
App.qcTabs = function (active) {
  function t(k, label, to) {
    return '<button class="qctab' + (active === k ? ' on' : '') + '" role="tab" aria-selected="' + (active === k ? 'true' : 'false') +
      '" data-act="qc-tab" data-to="' + to + '">' + label + '</button>';
  }
  return '<div class="qctabs" role="tablist" aria-label="أقسام QC">' + t('codes', 'الأكواد', '#/rukn') + t('sys', 'الأنظمة', '#/rukn/sys') + '</div>';
};

/* الكود، الاسم الإنجليزي زي ما هو في البوستر، المعنى بالعربي،
   بيعمل إيه، مين بيعمله ولمين، دوره في دورة المستند، التخصص (c مدني، a معماري، e كهرباء، m ميكانيكا، g عام)،
   وملاحظة لو الاسم مش متأكد منه */
var DATA = [
  ["ALD", "Alignment Drawing", "رسم المحاذاة", "رسم بيوضح مسار الخط أو الطريق في المسقط الأفقي والرأسي بالمناسيب.", "فريق التصميم أو المساحة ← للاستشاري وللتنفيذ.", "بيتبني عليه الحفر والتنسيق، وأي تعديل فيه بيتبعه RFI أو نسخة منقحة.", "c"],
  ["ASB", "As Built Drawing", "رسم تنفيذي كما نُفِّذ", "الرسم النهائي اللي بيوضح اللي اتعمل فعلاً على الأرض، مش اللي كان متصمم.", "المقاول (فريق الموقع) ← للاستشاري، وبعدها للمالك والأرشيف.", "آخر نسخة في حياة المستند، وبتستخدم في التشغيل والصيانة وفي ملف الإغلاق.", "c,a,e,m"],
  ["ASR", "Assessment Record and Recommendation", "سجل تقييم وتوصية", "سجل فيه نتيجة تقييم جهة أو مورد مع التوصية (اعتماد أو رفض).", "الجودة أو الاستشاري ← للإدارة.", "بيتعمل بعد مراجعة أو زيارة، وتوصيته بتفتح أو تقفل التعامل مع الجهة.", "g"],
  ["ASR", "Asset Register", "سجل الأصول", "سجل بكل الأصول والأجهزة اللي اتسلّمت، بأرقامها ومواقعها.", "التشغيل أو المالك ← للإدارة وللصيانة.", "بيتبني مع التسليم النهائي، وبيبقى مرجع الصيانة بعد كده.", "g", "الكود ASR مكرر في البوستر مرتين (سجل تقييم وسجل أصول)، فخد بالك وانت بتكتبه."],
  ["AUD", "Audit Report", "تقرير مراجعة", "تقرير بنتيجة مراجعة داخلية أو خارجية، بالملاحظات والتصحيحات المطلوبة.", "الجودة أو جهة المراجعة ← للإدارة.", "دوري، وكل ملاحظة فيه بتتحول لـ CAR وبتتقفل بدليل.", "g"],
  ["BAS", "Bar Bending Schedule", "جدول ثني الحديد", "جدول بأقطار الحديد وأطواله وأشكال ثنيه وأعداد الأسياخ لكل عنصر.", "التصميم أو التنفيذ ← للورشة وللاستشاري.", "قبل التصنيع، وأي تعديل في الرسومات بيعمل نسخة جديدة منه.", "c"],
  ["BDG", "Budgets", "الموازنات", "تقدير التكلفة المخططة للمشروع أو لبند معين.", "المالية أو التقدير ← للإدارة.", "بيتعمل قبل التنفيذ، وبيتقارن بيه الصرف الفعلي طول المشروع.", "g"],
  ["BOM", "Bill of Material", "قائمة المواد", "قائمة بكل المواد المطلوبة بأوصافها وكمياتها.", "التصميم أو المشتريات ← للمخازن وللمشتريات.", "قبل التوريد، وبتغذي أوامر الشراء.", "g"],
  ["BOQ", "Bill of Quantities", "جدول الكميات", "جدول بكميات بنود العمل وأسعارها، وده أساس قيمة العقد.", "التقدير أو التصميم ← للمالك وللاستشاري.", "مع العقد، وكل مستخلص دفع بيتم على أساسه.", "g"],
  ["CAL", "Calculation", "ورقة حسابات", "ورقة فيها حسابات التصميم اللي أثبتت مقاسات العناصر.", "التصميم ← للاستشاري للاعتماد.", "بتتقدم مع الرسومات، والاستشاري بيراجعها قبل ما يعتمد الرسم.", "g"],
  ["CAR", "Corrective Action Request", "طلب إجراء تصحيحي", "طلب رسمي بمعالجة سبب مشكلة اتكررت أو عدم مطابقة اتسجلت.", "الاستشاري أو الجودة ← للمنفذ.", "بيتعمل بعد NCR أو مراجعة، وبيتقفل لما الدليل على المعالجة يوصل.", "g"],
  ["CHL", "Checklist", "قائمة تحقق", "قائمة بنود بيتأكد منها الفاحص قبل قبول عنصر أو نشاط.", "الجودة (QC) ← للاستشاري.", "بتتملى قبل أو مع طلب الفحص (INR)، ونتيجتها بتحدد القبول.", "c,a,e,m"],
  ["CMR", "Construction Monthly Report", "تقرير الإنشاءات الشهري", "تقرير شهري بأعمال التنفيذ والموارد والمعوقات.", "التنفيذ ← لإدارة المشروع وللمالك.", "شهري، وبيتجمّع من تقارير التقدم اليومية.", "g"],
  ["COR", "Close Out Report", "تقرير إغلاق المشروع", "تقرير نهائي بملخص المشروع وكل المستندات المسلَّمة.", "إدارة المشروع ← للمالك.", "آخر خطوة في دورة المستند، وبعدها المشروع بيتقفل ويترحّل للأرشيف.", "g"],
  ["CRS", "Comment Response Sheet", "ورقة الرد على الملاحظات", "جدول بملاحظات الاستشاري على مستند، والرد على كل ملاحظة.", "المقاول ← للاستشاري.", "بعد كل مراجعة، والرد بيحدد إذا كان المستند اتقبل ولا محتاج إعادة تقديم.", "g"],
  ["CPB", "Comm. Pre-Approval Request", "طلب موافقة مبدئية على مواد", "طلب موافقة مبدئية على مادة أو منظومة قبل التوريد الفعلي.", "المقاول ← للاستشاري.", "بدري قبل الشراء، وبيمنع رفض المواد بعد ما توصل.", "g", "اختصار «Comm.» في البوستر مش واضح (اتصالات؟ تشغيل؟)، فاتأكد منه من شغلكم."],
  ["CRT", "Certificate", "شهادة", "شهادة رسمية: اختبار، مطابقة، أو منشأ.", "جهة الإصدار (مختبر أو مصنع) ← للمشروع.", "بتتحفظ في ملف الإغلاق كدليل على الجودة.", "g"],
  ["COT", "Contract", "عقد", "العقد بين المالك والمقاول بكل الشروط والالتزامات.", "الإدارة والقانونية ← للطرف الآخر.", "أساس كل المستندات التانية، وأي تغيير فيه بيبقى ملحق.", "g"],
  ["CSC", "Cable Schedule", "جدول الكابلات", "جدول بأنواع الكابلات ومساراتها وأطوالها ونقاط توصيلها.", "قسم الكهرباء ← للتنفيذ.", "قبل سحب الكابلات، وبيستخدم في الاختبار والتشغيل.", "e"],
  ["DAT", "Data", "بيانات", "ملف بيانات خام أو مجموعة أرقام مشروحة.", "أي قسم ← للمعنيين.", "مدخل لأي تحليل أو تقرير، وبيتحفظ مع المستند اللي بيخدمه.", "g"],
  ["DIS", "Document Deliverable Schedule", "جدول تسليم المستندات", "جدول بمواعيد تسليم كل مستند مطلوب في المشروع.", "كنترول المستندات ← لإدارة المشروع والاستشاري.", "بيتعمل بدري وبيتابع بيه كل تسليم متأخر أو مستحق.", "g"],
  ["DET", "Detail Drawing", "رسم تفصيلي", "رسم مكبّر لجزء صغير بيوضح المقاسات والتوصيلات بدقة.", "التصميم أو التصنيع ← للتنفيذ وللاستشاري.", "بيسبق التنفيذ، وأي تغيير فيه بيترجم لـ RFI أو RFC.", "c,a,e,m"],
  ["DMR", "Dewatering Monthly Reports", "تقارير نزح المياه الشهرية", "تقرير شهري بأعمال نزح المياه وكمياتها وحالتها.", "التنفيذ ← للاستشاري.", "شهري طول فترة نزح المياه، وبيتابع بيه الالتزام بالتصريح.", "c"],
  ["DPR", "Daily Progress Report", "تقرير التقدم اليومي", "تقرير يومي بالأعمال المنفذة والعمالة والمعدات والمعوقات.", "الموقع ← لإدارة المشروع.", "يومي، وبيتجمّع منه التقرير الشهري (MPR).", "g"],
  ["DTS", "Data Sheet", "صحيفة بيانات", "ورقة بمواصفات فنية لمنتج أو مادة أو جهاز.", "المورد أو التصميم ← للمشروع.", "بتستخدم في اعتماد المواد وفي التركيب.", "g"],
  ["FMR", "E&S Monthly Report", "تقرير شهري (E&S)", "تقرير شهري للقسم اللي بيمثله الاختصار E&S.", "القسم المختص ← للإدارة.", "شهري زي باقي التقارير الدورية.", "g", "مش متأكد ايه بالظبط E&S (كهرباء وأنظمة؟ هندسة ودعم؟) — راجعها مع اللي عمل البوستر."],
  ["FAC", "Final Acceptance Certificate", "شهادة القبول النهائي", "شهادة إن الأعمال اتقبلت نهائيًا بعد فترة الضمان.", "المالك أو الاستشاري ← للمقاول.", "بعد PAC وفترة الضمان، وبتقفل العقد وبتفتح باب الإغلاق النهائي.", "g"],
  ["FEM", "Form / Template", "نموذج / قالب", "نموذج جاهز بيتستخدم لتوحيد شكل المستندات.", "كنترول المستندات ← لكل الأقسام.", "مرجع دائم، وبيضمن إن كل المستندات بنفس الشكل والبيانات.", "g"],
  ["GIS", "Geographic Information System", "نظام المعلومات الجغرافية", "قاعدة بيانات جغرافية للمشروع: مسارات، أحداثيات، طبقات.", "فريق GIS ← لكل الأقسام.", "مرجع مستمر، وبيتحدث مع كل تعديل على الأرض.", "c"],
  ["GFL", "Grading Plan", "خطة التسوية", "خطة مناسيب الأرض والتسوية المطلوبة قبل أعمال الرصف.", "المساحة أو التنفيذ ← للاستشاري.", "قبل الحفر والرصف، ونتيجتها بتتقاس بعد التنفيذ.", "c"],
  ["HMR", "Health and Safety Monthly Report", "تقرير الصحة والسلامة الشهري", "تقرير شهري بالحوادث وشبه الحوادث والملاحظات الأمنية.", "السلامة (HSE) ← للإدارة وللاستشاري.", "شهري، وبيغذي إجراءات تصحيحية لما تكون فيه ملاحظات متكررة.", "g"],
  ["ITL", "Independent Testing Laboratories", "مختبرات اختبار مستقلة", "جهة خارجية بتعمل اختبارات المواد بدل مختبر المقاول.", "جهة خارجية ← للمالك والاستشاري.", "بتدخل في نقاط الفحص الحرجة، ونتايجها بتبقى TAR.", "c,a,e,m"],
  ["IR", "Incident Investigation Reports", "تقارير تحقيق في الحوادث", "تقرير بالتحقيق في حادث: الأسباب والإجراءات المطلوبة.", "السلامة (HSE) ← للإدارة.", "بعد الحادث فورًا، وبيطلع CAR لمعالجة السبب.", "g", "الكود IR في ناس بتستخدمه لـ Inspection Report، والبوستر هنا بيقصد تحقيق الحوادث."],
  ["ISG", "Instrument Data Sheet", "صحيفة بيانات الأجهزة", "ورقة بمواصفات أجهزة القياس والتحكم ومداها.", "المورد أو التحكم ← للاستشاري.", "قبل التركيب، وبتستخدم في الاختبار والمعايرة.", "e"],
  ["IFC", "IFC Drawing", "رسم للتنفيذ (IFC)", "النسخة النهائية من الرسم اللي اتوافق عليها للتنفيذ.", "الاستشاري ← للمقاول.", "نقطة التحول من التصميم للتنفيذ، وأي استفسار بعده بيبقى RFI.", "c,a,e,m"],
  ["INR", "Inspection Request", "طلب فحص", "طلب فحص عنصر خلص عشان الاستشاري يعتمده.", "المقاول (QC) ← للاستشاري.", "بيفتح دورة الفحص، وبتتقفل بنتيجة قبول أو بـ NCR.", "c,a,e,m"],
  ["ITP", "Inspection and Test Plan", "خطة الفحص والاختبار", "خطة بتحدد نقاط الفحص والاختبار لكل نشاط، ومين بيحضرها.", "الجودة (QC) ← للاستشاري للاعتماد.", "بتتعتمد قبل التنفيذ، وكل طلب فحص بعد كده بيتم عليها.", "c,a,e,m"],
  ["KPL", "Key Plan", "مخطط رئيسي", "مخطط صغير بيحدد مكان الجزء المطلوب في المشروع الكبير.", "التصميم أو التوثيق ← لكل المراجعين.", "بيسهل تحديد موقع الرسم، وبيتحط مع كل رسم تفصيلي.", "a"],
  ["LEP", "Land Escape & Encroach Plan", "خطة الهروب من الأرض والتعدي", "خطة توضح حدود الأرض ومسارات الهروب وأي تعديات.", "المساحة أو الشؤون الفنية ← للمالك والجهات.", "في بداية المشروع لتثبيت الحدود، وبتتراجع مع أي تعديل.", "c"],
  ["LET", "Letter", "خطاب", "خطاب رسمي بين أطراف المشروع.", "إدارة المشروع ← للطرف الآخر.", "مراسلة رسمية، وأي التزام فيه بيبقى مرجع في النزاعات.", "g"],
  ["LST", "List", "قائمة", "قائمة بسيطة بعناصر أو بنود.", "أي قسم ← للمعنيين.", "مرجع مساعد، وبيتحفظ مع المستند الأساسي.", "g"],
  ["LOG", "Log", "سجل", "سجل بترتيب زمني للأحداث أو الإصدارات.", "كنترول المستندات أو الموقع ← للمشروع.", "بيتحدث باستمرار، وبيستخدم في تتبع التغييرات.", "g"],
  ["LPD", "Layout Drawing", "رسم تخطيطي للموقع", "رسم بيوزع العناصر على المسقط: أعمدة، معدات، مسارات.", "التصميم ← للتنفيذ.", "مرجع التنسيق في الموقع، وبيتحدث مع أي تغيير في التوزيع.", "c,a,e,m"],
  ["MAR", "Material Approval Request", "طلب اعتماد مواد", "طلب اعتماد مادة قبل توريدها للمشروع.", "المقاول ← للاستشاري.", "بدري قبل الشراء، واعتماده شرط لقبول المواد في الموقع.", "c,a,e,m"],
  ["MAX", "Manual", "دليل", "دليل استخدام أو تشغيل لمنتج أو منظومة.", "المورد ← للمشروع.", "مع التسليم، وبيبقى مرجع التشغيل والصيانة.", "g"],
  ["MAS", "Material Sample Submittal", "تقديم عينة مواد", "تقديم عينة فعلية أو كتالوج مادة للاعتماد.", "المقاول ← للاستشاري.", "مع MAR، والعينة المعتمدة بتبقى هي المرجع للقبول.", "c,a,e,m"],
  ["MDS", "Mechanical Data Sheet", "صحيفة بيانات ميكانيكية", "ورقة بمواصفات معدة أو مادة ميكانيكية.", "المورد أو التصميم ← للاستشاري.", "جزء من اعتماد المواد، وبتستخدم في التركيب والاختبار.", "m"],
  ["MDN", "Material Delivery Note", "إشعار تسليم مواد", "مستند بيوثق وصول مواد للموقع بكمياتها.", "المورد أو المخازن ← للموقع.", "عند الاستلام، وبيتقفل بطلب فحص (MIR) لو المواد محتاجة فحص.", "g"],
  ["MEA", "Memorandum", "مذكرة", "مذكرة داخلية قصيرة بتوضح موضوع أو قرار.", "أي قسم ← للإدارة أو للفريق.", "داخلية، وبتتحفظ كمرجع للقرارات الصغيرة.", "g"],
  ["MIR", "Material Inspection Request", "طلب فحص مواد", "طلب فحص مواد واصلة قبل تركيبها.", "المقاول (QC) ← للاستشاري.", "بعد MDN، ونتيجته قبول أو NCR لو المواد مخالفة.", "c,a,e,m"],
  ["MLK", "Monthly Lean Lead Report", "تقرير شهري (Lean)", "تقرير شهري لمؤشرات التحسين المستمر وكفاءة العمل.", "الجودة أو الإدارة ← للإدارة.", "شهري، وبيتابع بيه الهدر والتحسين.", "g", "الاسم في البوستر مختصر وغامض شوية — راجعه مع شغلكم."],
  ["MMR", "Mistro Bundling and Slurry Reports", "تقارير Mistro للخلطة والضخ", "تقارير عن أعمال الخلطة والضخ المرتبطة بـ Mistro.", "التنفيذ أو المختبر ← للاستشاري.", "مع تقدم الأعمال، وبتوثق كميات ونتايج الضخ.", "g", "ده أكتر اسم مش متأكد منه في البوستر — اسأل عليه في الشغل قبل ما تعتمد عليه."],
  ["MOM", "Minutes of Meeting", "محضر اجتماع", "محضر بكل اللي اتقال واتفق عليه في الاجتماع.", "منظّم الاجتماع ← لكل الحاضرين.", "بعد كل اجتماع، وبيوزع المهام ومواعيدها على المسؤولين.", "g"],
  ["MOU", "Memorandum of Understanding", "مذكرة تفاهم", "اتفاق مبدئي غير ملزم بين طرفين.", "الإدارة ← للطرف الآخر.", "قبل التعاقد، وبيتحول لعقد لو الاتفاق كمّل.", "g"],
  ["MPR", "Monthly Progress Report", "تقرير التقدم الشهري", "تقرير شهري بنسبة الإنجاز والتأخيرات والخطة القادمة.", "إدارة المشروع ← للمالك.", "شهري، وبيتبني على تقارير التقدم اليومية.", "g"],
  ["MST", "Method Statement", "بيان طريقة العمل", "شرح خطوة بخطوة لطريقة تنفيذ نشاط معين ومعداته.", "التنفيذ ← للاستشاري للاعتماد.", "قبل بدء النشاط، وبيتبعه طلب فحص لما يخلص.", "c,a,e,m"],
  ["NTO", "Notice of Take Off", "إشعار بدء الأعمال", "إشعار رسمي ببدء أعمال أو استلام موقع.", "المقاول ← للمالك أو الاستشاري.", "في أول المشروع أو أول بند، وبيعتمد تاريخ البداية.", "g", "«Take Off» هنا غالبًا بمعنى بدء الأعمال، وممكن تكون بمعنى حصر كميات — اتأكد من شغلكم."],
  ["NCR", "Non Conformance Report", "تقرير عدم مطابقة", "تقرير بإن عمل أو مادة مش مطابقة للمواصفات.", "الاستشاري أو الجودة ← للمقاول.", "بيفتح دورة معالجة، وبيتقفل بـ CAR ومراجعة للعمل المصحح.", "c,a,e,m"],
  ["NOD", "Notice of Delay", "إشعار تأخير", "إشعار رسمي بوجود تأخير وأسبابه.", "المقاول ← للمالك أو الاستشاري.", "فورًا عند أي تأخير، وبيبقى أساس طلب تمديد المدة.", "g"],
  ["NOR", "Notice of Risk", "إشعار مخاطر", "إشعار بخطر متوقع ممكن يأثر على الوقت أو التكلفة.", "إدارة المشروع ← للمالك أو الاستشاري.", "بدرّي قبل ما الخطر يحصل، عشان يتاخد إجراء بدري.", "g"],
  ["NDR", "Non-Disclosure Agreement", "اتفاقية عدم إفصاح", "اتفاق بسرية المعلومات بين طرفين.", "القانونية ← للطرف الآخر.", "قبل تبادل أي مستندات حساسة، وبيتحفظ مع العقد.", "g"],
  ["NMR", "Near Miss Report", "تقرير شبه حادث", "تقرير عن موقف كان قريب يبقى حادث.", "أي شاهد أو السلامة ← لإدارة السلامة.", "بعد الموقف فورًا، وبيغذي تحليل المخاطر قبل ما يتكرر.", "g"],
  ["OMM", "Oper. & Maintenance Manual", "دليل التشغيل والصيانة", "دليل تشغيل وصيانة المنظومة بعد التسليم.", "المقاول أو المورد ← للمالك.", "من آخر المستندات في التسليم، وأساس الصيانة بعد كده.", "m"],
  ["PCE", "Payment Certificate", "شهادة دفع", "شهادة بكمية العمل المنفذ وقيمته المستحقة.", "الاستشاري أو المالية ← للمالك.", "شهري مع المستخلص، وبعدها بيتعمل الدفع.", "g"],
  ["PRB", "Performance Bond", "ضمان أداء", "ضمان بنكي بيغطي تنفيذ المقاول لالتزاماته.", "المقاول (عن طريق البنك) ← للمالك.", "مع توقيع العقد، وبيتحرر بعد القبول النهائي.", "g"],
  ["PFD", "Process Flow Diagram", "مخطط سير العمليات", "مخطط بيوضح خطوات العملية ومسارها.", "التصميم ← للتنفيذ والتشغيل.", "قبل التركيب، وبيستخدم في التشغيل والتجارب.", "m"],
  ["PLN", "Plan", "خطة", "خطة عمل لمرحلة أو نشاط.", "إدارة المشروع ← للفريق.", "قبل التنفيذ، وبتتحدث مع تغير الظروف.", "g"],
  ["POR", "Purchase Order", "أمر شراء", "أمر رسمي بشراء مواد أو خدمات من مورد.", "المشتريات ← للمورد.", "بعد عرض السعر واعتماد الميزانية، وبيتابع بيه التوريد.", "g"],
  ["PQU", "Pre-Qualification Document", "مستند تأهيل مسبق", "ملف تأهيل المقاول أو المورد قبل الدخول في المناقصة.", "المقاول ← للمالك.", "في مرحلة التأهيل قبل العقد، ونتيجته بتحدد القبول في المناقصة.", "g"],
  ["PRN", "Presentation", "عرض تقديمي", "عرض شرائح لموضوع أو نتيجة.", "أي جهة ← للاجتماعات.", "للتوضيح والمناقشة، وبيتحفظ مع محضر الاجتماع.", "g"],
  ["PER", "Permits", "تصاريح", "تصاريح رسمية من الجهات لأعمال معينة.", "إدارة المشروع ← للجهة المختصة.", "قبل بدء العمل المرخّص، وبيتابع تجديده قبل انتهائه.", "g"],
  ["PRG", "Program", "برنامج زمني للمشروع", "البرنامج الزمني الشامل لكل أنشطة المشروع.", "التخطيط ← للإدارة والمالك.", "أساس متابعة التأخير، وبيتحدث شهريًا.", "g"],
  ["PTW", "Permit to Work", "تصريح عمل", "تصريح بيسمح بعمل خطر لفترة ومكان محددين.", "السلامة (HSE) ← لفريق العمل.", "قبل العمل مباشرة، وبيتقفل لما العمل يخلص.", "g"],
  ["PAC", "Provisional Acceptance Certificate", "شهادة القبول المبدئي", "قبول مبدئي للأعمال قبل الفحص النهائي.", "الاستشاري ← للمقاول.", "بعد نهاية الأعمال، وبتفتح فترة الضمان لحد FAC.", "g"],
  ["QMR", "Quality Monthly Report", "تقرير الجودة الشهري", "تقرير شهري بمؤشرات الجودة وعدم المطابقات.", "الجودة (QC) ← للإدارة والاستشاري.", "شهري، وبيجمع كل NCR وCAR الشهر.", "g"],
  ["QLE", "QA/QC Questionnaire", "استبيان الجودة QA/QC", "استبيان تقييم لمستوى الجودة عند جهة أو مورد.", "الجودة ← للاستشاري أو المورد.", "في التقييم الدوري، ونتيجته بتدخل في ASR.", "g"],
  ["REG", "Register", "سجل قيد", "سجل مرقّم بكل المستندات أو العناصر.", "كنترول المستندات ← للمشروع.", "بيتحدث مع كل مستند جديد، وبيمنع فقدان الأرقام.", "g"],
  ["REI", "Request for Engineer Instruction", "طلب تعليمات المهندس", "طلب رسمي بتعليمات لما الرسومات مش واضحة.", "المقاول ← للمهندس أو الاستشاري.", "أثناء التنفيذ، والرد بيمنع تنفيذ غلط.", "c,a,e,m"],
  ["RFC", "Request for Change", "طلب تغيير", "طلب تغيير في التصميم أو النطاق.", "المقاول أو المالك ← للطرف التاني.", "بيتبعه تقييم تكلفة ووقت (variation) قبل الموافقة.", "g"],
  ["RFI", "Request for Information", "طلب معلومات", "استفسار رسمي عن معلومة ناقصة أو غامضة.", "المقاول ← للاستشاري.", "أثناء التنفيذ، والرد بيدخل في سجل التعليمات.", "c,a,e,m"],
  ["RFP", "Request For Proposal", "طلب عرض", "طلب تقديم عرض فني ومالي لمشروع أو خدمة.", "المالك ← للمقاولين.", "في مرحلة الطرح، ونتيجته بتحدد المقاول.", "g"],
  ["RFV", "Request For Variation", "طلب تغيير في الأعمال", "طلب تعديل في الكميات أو النطاق بيأثر على العقد.", "المقاول ← للمالك أو الاستشاري.", "بيتعمل مع RFC، وبيتقفل بأمر تغيير معتمد.", "g"],
  ["RFT", "Request for Instruction", "طلب تعليمات", "طلب تعليمات من المهندس، زي REI.", "المقاول ← للمهندس.", "أثناء التنفيذ، والرد بيبقى تعليمات معتمدة.", "c,a,e,m", "الكود RFT في السوق غالبًا معناه Request for Test، والبوستر هنا كاتبها Instruction — خد بالك."],
  ["RFQ", "Request for Quotation", "طلب عرض سعر", "طلب سعر من مورد لمواد أو خدمة.", "المشتريات ← للموردين.", "قبل أمر الشراء، وبيتقارن عروض أكتر من مورد.", "g"],
  ["RIS", "Risk Assessment", "تقييم مخاطر", "تقييم للمخاطر المحتملة وطريقة التحكم فيها.", "السلامة أو التنفيذ ← للاستشاري.", "قبل أي نشاط خطير، وبيتراجع لو الظروف اتغيرت.", "g"],
  ["ROP", "Road Opening Permit", "تصريح فتح طريق", "تصريح من الجهة المختصة لفتح طريق للحفر.", "المقاول ← للجهة المختصة.", "قبل الحفر، وبيتقفل بإعادة الوضع لأصله.", "c"],
  ["RPT", "Report", "تقرير", "تقرير عام عن موضوع أو نشاط.", "أي جهة ← للمعنيين.", "حسب الحاجة، وبيتحفظ مع مستنداته.", "g"],
  ["SGA", "Subcontract Agreement", "اتفاقية مقاول باطن", "عقد بين المقاول الرئيسي ومقاول باطن.", "المقاول الرئيسي ← للمقاول الفرعي.", "قبل بدء شغل الباطن، وبيتبع نفس دورة المستندات.", "g"],
  ["SVM", "Safety Violation Notice", "إشعار مخالفة سلامة", "إشعار بمخالفة لقواعد السلامة.", "السلامة ← للمخالف أو مقاوله.", "عند المخالفة، وبيتبعه CAR لو اتكررت.", "g", "الكود SVM غير معتاد لمخالفة سلامة (المعتاد SVN) — اتأكد منه."],
  ["SEN", "Safety Enforcement Notices", "إشعارات إنفاذ السلامة", "إشعارات بتنفيذ قواعد السلامة وإلزام المخالفين بيها.", "السلامة ← للمقاولين.", "مع تقارير السلامة، وبتغذي الإجراءات التصحيحية.", "g"],
  ["SCD", "Schematic Diagram", "مخطط تخطيطي", "مخطط بيوضح توصيل الأجزاء منطقيًا مش بمقاسات.", "التصميم (كهرباء أو ميكانيكا) ← للتنفيذ.", "قبل التركيب، وبيتبني عليه الاختبار والتشغيل.", "e,m"],
  ["SCH", "Schedule", "جدول زمني", "جدول بمواعيد الأنشطة أو التسليمات.", "التخطيط ← للإدارة.", "بيتحدث دوريًا، وبيتقارن بيه التقدم الفعلي.", "g"],
  ["SQW", "Shop Drawing", "رسم تنفيذي (Shop Drawing)", "رسم تفصيلي بيعمله المقاول للتنفيذ والتصنيع.", "المقاول أو الورشة ← للاستشاري للاعتماد.", "قبل التصنيع، وبيتحول لـ IFC بعد الاعتماد.", "c,a,e,m", "الكود SQW مش متوافق مع الاسم (المعتاد SD أو SHW) — اتأكد منه."],
  ["SKE", "Sketch", "رسم سريع", "رسم توضيحي سريع مش معتمد.", "أي طرف ← للتنسيق.", "للتوضيح بس، ومش بيتستخدم كمرجع تنفيذ.", "g"],
  ["SLD", "Single Line Diagram", "مخطط أحادي الخط", "مخطط للتوزيع الكهربي بخط واحد لكل مسار.", "قسم الكهرباء ← للاستشاري والتشغيل.", "مرجع للاختبار والتشغيل، وبيتحفظ مع ملف التسليم.", "e"],
  ["SMG", "Smug List", "قائمة النواقص (Snag List)", "قائمة بالنواقص والملاحظات قبل التسليم.", "المقاول أو الاستشاري ← للمقاول.", "قبل التسليم، وبتتقفل بند بند لحد ما التسليم يتم.", "a", "الاسم في البوستر «Smug List» والأغلب إنه خطأ مطبعي لـ Snag List."],
  ["SOR", "Site Observation", "ملاحظة موقع", "ملاحظة على تنفيذ أو سلامة أثناء زيارة الموقع.", "الاستشاري أو الجودة ← للمقاول.", "أثناء الزيارات، وبتتحول لـ NCR لو الملاحظة خطيرة أو متكررة.", "c,a,e,m"],
  ["SOW", "Scope of Work", "نطاق الأعمال", "تحديد الأعمال المطلوبة من المقاول بالتفصيل.", "المالك أو الاستشاري ← للمقاول.", "في العقد، وأي إضافة عليه بتبقى RFV.", "g"],
  ["SPC", "Specification", "مواصفات", "المواصفات الفنية للمواد والتنفيذ.", "التصميم ← للتنفيذ.", "مرجع إلزامي مع الرسومات، والفحص بيتم عليها.", "c,a,e,m"],
  ["SPL", "Spare Parts List", "قائمة قطع الغيار", "قائمة بقطع الغيار المطلوبة للتشغيل والصيانة.", "المورد ← للمالك.", "مع التسليم النهائي، وبتستخدم في الصيانة بعد كده.", "m"],
  ["SYY", "Survey", "رفع مساحي", "قياسات ورفع للموقع أو للأعمال المنفذة.", "فريق المساحة ← للتصميم والتنفيذ.", "قبل التصميم وبعد التنفيذ، وبيستخدم في ASB.", "c", "الكود SYY غير معتاد للرفع المساحي (المعتاد SURV) — اتأكد منه."],
  ["STD", "Standard Drawing", "رسم قياسي", "رسم نموذجي متكرر بيتطبق على كل المشروع.", "التصميم ← للتنفيذ.", "مرجع ثابت بيقلل تكرار التفاصيل، وبيتبعه كل التفاصيل المشابهة.", "c,a,e,m"],
  ["SWI", "Site Work Instructions", "تعليمات العمل بالموقع", "تعليمات تنفيذية لطريقة العمل في الموقع.", "التنفيذ أو الاستشاري ← لفريق الموقع.", "قبل النشاط، وبتتبعه متابعة التنفيذ.", "c,a,e,m"],
  ["SER", "Safety Report", "تقرير سلامة", "تقرير عن حالة السلامة أو عن واقعة معينة.", "السلامة ← للإدارة.", "بيغذي تقرير السلامة الشهري والإجراءات التصحيحية.", "g"],
  ["TAR", "Test Report", "تقرير اختبار", "تقرير بنتيجة اختبار معملي أو ميداني.", "المختبر أو الجودة ← للاستشاري.", "بيقفل نقطة الفحص في ITP، وبيتحفظ في ملف الجودة.", "c,a,e,m"],
  ["TRN", "Transmittal", "مراسلة مستندات", "ورقة إرسال بترقم المستند وتاريخه والمستلم.", "كنترول المستندات ← للمستلم.", "كل إرسال أو استلام لازم يكون بـ TRN، وهو اللي بيثبت إن المستند وصل.", "g"],
  ["TSA", "Test Sample Request", "طلب عينة اختبار", "طلب أخذ عينة وإرسالها للمختبر.", "الجودة ← للمختبر.", "قبل الاختبار، ونتيجته بتبقى TAR.", "c,a,e,m"],
  ["TPI", "Third Party Inspection", "فحص طرف ثالث", "فحص مستقل من جهة خارجية عند نقاط حرجة.", "جهة خارجية ← للمالك والاستشاري.", "عند نقاط الفحص الحرجة، وتقريره بيدخل في ملف التسليم.", "c,a,e,m"],
];

var DISC = [['', 'الكل'], ['c', 'مدني'], ['a', 'معماري'], ['e', 'كهرباء'], ['m', 'ميكانيكا'], ['g', 'عام']];
var DNAME = { c: 'مدني', a: 'معماري', e: 'كهرباء', m: 'ميكانيكا', g: 'عام' };
var q = '', f = '';

function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A')
    .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648')
    .replace(/\s+/g, ' ')
    .trim();
}
function tagsOf(r) { return String(r[6] || 'g').split(','); }
function inFilter(r) {
  if (!f) return true;
  return tagsOf(r).indexOf(f) !== -1;
}
function hit(r, t) {
  var i;
  for (i = 0; i < 6; i++) if (norm(r[i]).indexOf(t) !== -1) return true;
  return false;
}
function match(v) {
  var t = norm(v), pool = DATA.filter(inFilter);
  if (!t) return pool;
  var exact = pool.filter(function (r) { return norm(r[0]) === t; });
  if (exact.length) return exact;
  var out = pool.filter(function (r) { return hit(r, t); });
  out.sort(function (a, b) {
    var ra = norm(a[0]).indexOf(t) === 0 ? 0 : 2;
    var rb = norm(b[0]).indexOf(t) === 0 ? 0 : 2;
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
function tagText(r) {
  var t = tagsOf(r);
  if (t.length >= 4) return 'كل التخصصات';
  return t.map(function (k) { return DNAME[k] || ''; }).filter(Boolean).join(' · ');
}
function rowsHTML(list) {
  if (!list.length) {
    return '<div class="card pad center"><div class="hint">مفيش كود بالكلمة دي في التخصص المختار. جرب كلمة تانية، أو دوس «الكل».</div></div>';
  }
  var o = '<div class="rklist">';
  list.forEach(function (r) {
    o += '<button class="rkrow" data-act="go" data-to="#/rukn/' + esc(r[0]) + '">' +
      '<span class="rkcode">' + esc(r[0]) + '</span>' +
      '<span class="rktxt"><span class="rken">' + esc(r[1]) + '</span>' +
      '<span class="rkar">' + esc(r[2]) + '</span>' +
      '<span class="rktag">' + esc(tagText(r)) + '</span></span>' +
      '<span class="rkarw">›</span></button>';
  });
  return o + '</div>';
}
function byCode(c) {
  for (var i = 0; i < DATA.length; i++) if (DATA[i][0] === c) return DATA[i];
  return null;
}
function blk(label, text) {
  if (!text) return '';
  return '<div class="card pad rkblk"><div class="rklab">' + esc(label) + '</div>' +
    '<div class="rkbody">' + esc(text) + '</div></div>';
}
function detail(code) {
  var r = byCode(String(code || '').toUpperCase());
  if (!r) {
    return bar('QC', 'أكواد المستندات') +
      '<div class="card pad center"><div class="hint">مفيش كود بالاسم ده في القايمة.</div></div>' +
      '<div class="btns"><button class="btn block" data-act="qc-tab" data-to="#/rukn">رجوع للقايمة</button></div>';
  }
  var h = '<div class="bar"><button class="back" data-act="qc-tab" data-to="#/rukn" aria-label="رجوع للقايمة">›</button>' +
    '<div class="grow"><h1>' + esc(r[0]) + '</h1><div class="sub">أكواد المستندات</div></div></div>';
  h += '<div class="card pad rkdet">' +
    '<div class="rkbig">' + esc(r[0]) + '</div>' +
    '<div class="rken2">' + esc(r[1]) + '</div>' +
    '<div class="rkar2">' + esc(r[2]) + '</div>' +
    '<div class="rktags">' + tagsOf(r).map(function (k) {
      return '<span class="rktg' + (k === 'g' ? ' gen' : '') + '">' + esc(DNAME[k] || '') + '</span>';
    }).join('') + '</div></div>';
  h += blk('بيعمل إيه', r[3]);
  h += blk('مين بيعمله ولمين بيروح', r[4]);
  h += blk('دوره في دورة المستند', r[5]);
  if (r[7]) h += '<div class="card pad rkwarn"><div class="rklab">ملاحظة</div><div class="rkbody">' + esc(r[7]) + '</div></div>';
  h += '<div class="btns"><button class="btn block" data-act="qc-tab" data-to="#/rukn">رجوع للقايمة</button></div>';
  h += '<p class="note">الشرح بالعربي اجتهاد مني في مصطلحات المقاولات وكنترول المستندات، والاسم الإنجليزي منقول بالحرف من البوستر. تصنيف التخصص اجتهاد هندسي كمان، والكود اللي مالوش تخصص واضح متعلّم «عام».</p>';
  return h;
}

App.screens.rukn = function (arg) {
  if (arg === 'sys') return App.sysScreen ? App.sysScreen() : bar('QC', 'الأنظمة');
  if (arg) return detail(arg);
  var list = match(q);
  var html = bar('QC', 'أكواد المستندات · ' + ar(DATA.length) + ' كود');
  html += App.qcTabs('codes');
  html += '<div class="rksearch">' +
    '<input id="rkq" type="text" inputmode="search" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="اكتب الكود أو أي كلمة" value="' + esc(q) + '" aria-label="ابحث في أكواد المستندات">' +
    '<button class="rkx" data-act="rk-clear" aria-label="مسح البحث">×</button></div>';
  html += '<div class="chips wrap rkfilter">' + DISC.map(function (d) {
    return '<button class="chip-btn" data-act="rk-filter" data-f="' + d[0] + '" data-on="' + (f === d[0] ? 1 : 0) + '">' + d[1] + '</button>';
  }).join('') + '</div>';
  html += '<div class="rkcount" id="rkc">' + countLine(list.length) + '</div>';
  html += '<div id="rklist">' + rowsHTML(list) + '</div>';
  html += '<p class="note">دوس على أي كود تشوف معناه وشرحه ومين بيعمله. القايمة شغالة من غير نت.</p>';
  html += '<button class="btn block ghost qclock" data-act="qc-lock">تغيير الأرقام</button>';
  html += '<button class="btn block ghost qclock" data-act="rc-new">كود الاسترجاع</button>';
  return html;
};

/* البحث فوري من غير ما نعيد رسم الشاشة (عشان المؤشر ما يطيرش من الخانة) */
document.addEventListener('input', function (e) {
  var el = e.target;
  if (!el || el.id !== 'rkq') return;
  q = el.value;
  var list = match(q);
  var box = document.getElementById('rklist');
  if (box) box.innerHTML = rowsHTML(list);
  var cnt = document.getElementById('rkc');
  if (cnt) cnt.textContent = countLine(list.length);
});
/* تبويبات QC مش خطوات في الهيستوري: بنستبدل العنوان الحالي بدل ما نضيف واحد جديد،
   عشان زرار الرجوع ما يفضلش يبدّل بين الأكواد والأنظمة */
App.actions['qc-tab'] = function (el) {
  var to = el.getAttribute('data-to') || '#/rukn';
  if (to === location.hash) return;
  location.replace(to);
};
App.actions['qc-home'] = function () {
  location.replace('#/');
};
App.actions['rk-clear'] = function () {
  q = '';
  App.renderKeep();
  var el = document.getElementById('rkq');
  if (el) { try { el.focus(); } catch (err) {} }
};
App.actions['rk-filter'] = function (el) {
  f = el.getAttribute('data-f') || '';
  App.renderKeep();
};

/* ---------- قفل قسم QC بأرقام محلية + كود استرجاع ---------- */
var UNLOCKED = false;          // لكل تحميل صفحة: الريفريش أو إغلاق التطبيق بيقفل تاني
var PINKEY = 'yawmi.qc.pin';
var RALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';   // من غير 0 O 1 I L
var pinBuf = '', pinStage = '', pinFirst = '', pinMsg = '', pinTries = 0, pinUntil = 0, pinTimer = null;
var pinCode = '', recInput = '', pinChange = false, pinForce = false, pinGen = false, recBack = '';

function pinGet() {
  try { return JSON.parse(localStorage.getItem(PINKEY) || 'null'); } catch (e) { return null; }
}
function pinSave(o) {
  try { localStorage.setItem(PINKEY, JSON.stringify(o)); } catch (e) {}
}
function pinSalt() {
  var a = new Uint8Array(8), s = '';
  try { if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); } catch (e) {}
  for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2);
  return s || 'yawmi' + Date.now().toString(16);
}
function pinHash(txt, salt) {
  var full = salt + '|' + txt;
  if (window.crypto && crypto.subtle && crypto.subtle.digest) {
    try {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(full)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      });
    } catch (e) {}
  }
  var h = 2166136261;
  for (var i = 0; i < full.length; i++) { h ^= full.charCodeAt(i); h = (h * 16777619) >>> 0; }
  return Promise.resolve('f' + h.toString(16));
}
function newCode() {
  var a = new Uint8Array(12), s = '';
  try { if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); } catch (e) {}
  for (var i = 0; i < 12; i++) {
    if (!a[i]) a[i] = Math.floor(Math.random() * 256);
    s += RALPHA[a[i] % RALPHA.length];
  }
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12);
}
function normCode(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function pinWait() {
  var left = pinUntil - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
}

function dots() {
  return '<div class="lockdots">' + [0, 1, 2, 3].map(function (i) {
    return '<span class="dot' + (i < pinBuf.length ? ' on' : '') + '"></span>';
  }).join('') + '</div>';
}

function lockScreen() {
  var stored = pinGet();
  if (!pinStage) pinStage = stored ? 'enter' : 'set';
  var wait = pinWait();

  if (pinStage === 'showcode') {
    var h0 = '<div class="bar"><button class="back" data-act="qc-home" aria-label="رجوع للرئيسية">›</button>' +
      '<div class="grow"><h1>كود الاسترجاع</h1><div class="sub">هيظهر مرة واحدة بس</div></div></div>';
    h0 += '<div class="card pad lockcard">' +
      '<div class="lockttl">احفظ الكود ده في مكان آمن</div>' +
      '<div class="locksub">لو نسيت الأرقام، الكود ده هو الطريقة الوحيدة ترجع بيها للقسم. هيتعرض مرة واحدة بس ومش هتقدر تشوفه تاني من جوه التطبيق.</div>' +
      '<div class="reccode">' + esc(pinCode) + '</div>' +
      '<div class="recbtns"><button class="btn" data-act="rc-copy">انسخ الكود</button></div>' +
      '<div class="locksub">صوّره أو اكتبه في ملاحظة دلوقتي. لو ضاع الكود ونسيت الأرقام، مفيش رجوع.</div>' +
      '</div>';
    h0 += '<button class="btn primary block" data-act="rc-done">حفظته — افتح القسم</button>';
    h0 += '<p class="note">ده إخفاء وقفل محلي على الجهاز. الأرقام والكود بيتخزنوا مشفّرين (هاش) ومش بيتبعتوا لأي مكان، لكنه مش تشفير للمحتوى: الموقع ثابت على GitHub Pages والكود متاح لأي حد يفتحه.</p>';
    return h0;
  }

  if (pinStage === 'recover') {
    var h1 = '<div class="bar"><button class="back" data-act="rc-cancel" aria-label="رجوع">›</button>' +
      '<div class="grow"><h1>استرجاع القسم</h1><div class="sub">اكتب كود الاسترجاع</div></div></div>';
    h1 += '<div class="card pad lockcard">' +
      '<div class="lockttl">كود الاسترجاع</div>' +
      '<div class="locksub">الكود ١٢ حرف في ٣ مجموعات، زي 7K4Q-9XZM-2RTB. الشرطات مش مهمة.</div>' +
      '<input id="recin" class="recinput" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" value="' + esc(recInput) + '" aria-label="كود الاسترجاع">' +
      (wait ? '<div class="lockerr">محاولات كتير غلط. استنى ' + ar(wait) + ' ثانية وجرب تاني.</div>'
        : pinMsg ? '<div class="lockerr">' + esc(pinMsg) + '</div>' : '') +
      '</div>';
    h1 += '<button class="btn primary block" data-act="rc-check">تحقق من الكود</button>';
    h1 += '<p class="note">لو الكود نفسه ضاع، مفيش استرجاع من جوه التطبيق — الحل الوحيد مسح بيانات الموقع من إعدادات المتصفح، وده بيمسح كل بيانات التطبيق كمان.</p>';
    return h1;
  }

  var title = pinStage === 'set' ? (pinChange ? 'حدد أرقام جديدة' : 'حدد ٤ أرقام للقسم')
    : pinStage === 'confirm' ? 'أكد الأرقام تاني'
    : pinStage === 'cur' ? 'اكتب الأرقام الحالية'
    : 'اكتب الأرقام';
  var sub = pinStage === 'set' ? 'أرقام من اختيارك، وهتتطلب منك في كل مرة تفتح القسم.'
    : pinStage === 'confirm' ? 'اكتب نفس الأرقام مرة كمان.'
    : pinStage === 'cur' ? 'قبل التغيير، أكد الأرقام الحالية.'
    : 'قسم QC مقفول على الجهاز ده.';
  var h = '<div class="bar"><button class="back" data-act="qc-home" aria-label="رجوع للرئيسية">›</button>' +
    '<div class="grow"><h1>قسم QC</h1><div class="sub">محمي بأرقام</div></div></div>';
  h += '<div class="card pad lockcard">' +
    '<div class="lockttl">' + esc(title) + '</div>' +
    '<div class="locksub">' + esc(sub) + '</div>' +
    dots() +
    (wait ? '<div class="lockerr">محاولات كتير غلط. استنى ' + ar(wait) + ' ثانية وجرب تاني.</div>'
      : pinMsg ? '<div class="lockerr">' + esc(pinMsg) + '</div>' : '') +
    '</div>';
  h += '<div class="keypad">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (d) {
    return '<button class="key" data-act="pin-d" data-d="' + d + '">' + ar(+d) + '</button>';
  }).join('') +
    '<button class="key keydel" data-act="pin-del" aria-label="مسح رقم">⌫</button>' +
    '<button class="key" data-act="pin-d" data-d="0">' + ar(0) + '</button>' +
    '<button class="key keyghost" data-act="rc-open">نسيت؟</button>' +
    '</div>';
  if (pinStage === 'cur') {
    h += '<button class="btn block ghost qclock" data-act="cur-code">عندي كود الاسترجاع بدل الأرقام</button>';
  }
  h += '<p class="note">ده إخفاء وقفل محلي على الجهاز. الأرقام بتتخزن عليه مشفّرة (هاش) ومش بتتبعت لأي مكان، لكنه مش تشفير للمحتوى: الموقع ثابت على GitHub Pages والكود متاح لأي حد يفتحه.</p>';
  return h;
}

function pinRender() {
  App.renderKeep();
  var wait = pinWait();
  if (pinTimer) { clearTimeout(pinTimer); pinTimer = null; }
  if (wait) pinTimer = setTimeout(function () { pinTimer = null; if (!UNLOCKED) App.renderKeep(); }, wait * 1000 + 60);
}
function pinDone() {
  UNLOCKED = true;
  pinForce = false;
  pinBuf = ''; pinFirst = ''; pinMsg = ''; pinTries = 0; pinStage = ''; pinCode = ''; recInput = ''; pinChange = false;
  try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {}
  App.renderKeep();
}
function savePin(pin, code, done) {
  var stored = pinGet() || {};
  var s1 = pinSalt(), s2 = code ? pinSalt() : stored.rs;
  Promise.all([
    pinHash(pin, s1),
    code ? pinHash(normCode(code), s2) : Promise.resolve(stored.rh)
  ]).then(function (r) {
    pinSave({ v: 1, s: s1, h: r[0], rs: s2, rh: r[1] });
    done();
  });
}
function setCode(code, done) {
  var st = pinGet() || {};
  var s2 = pinSalt();
  pinHash(normCode(code), s2).then(function (h) {
    pinSave({ v: 1, s: st.s, h: st.h, rs: s2, rh: h });
    done();
  });
}
function pinSubmit() {
  var stored = pinGet();
  if (pinStage === 'set') {
    pinFirst = pinBuf; pinBuf = ''; pinStage = 'confirm'; pinMsg = '';
    pinRender(); return;
  }
  if (pinStage === 'confirm') {
    if (pinBuf !== pinFirst) {
      pinStage = 'set'; pinFirst = ''; pinBuf = ''; pinMsg = 'الأرقام مش زي بعض. جرب من الأول.';
      pinRender(); return;
    }
    var pin = pinBuf;
    if (pinChange) {          // أرقام جديدة + كود استرجاع جديد يظهر مرة واحدة
      var c1 = newCode();
      pinCode = c1;
      savePin(pin, c1, function () { pinStage = 'showcode'; pinRender(); });
      return;
    }
    var code = newCode();
    pinCode = code;
    savePin(pin, code, function () { pinStage = 'showcode'; pinRender(); });
    return;
  }
  var pin2 = pinBuf;
  pinHash(pin2, (stored && stored.s) || '').then(function (hh) {
    if (stored && stored.h === hh) {
      if (pinStage === 'cur' && pinGen) {
        var c0 = newCode();
        pinCode = c0; pinGen = false;
        setCode(c0, function () { pinStage = 'showcode'; pinBuf = ''; pinRender(); });
        return;
      }
      if (pinStage === 'cur') { pinChange = true; pinStage = 'set'; pinBuf = ''; pinFirst = ''; pinMsg = ''; pinRender(); return; }
      pinDone(); return;
    }
    pinBuf = '';
    pinTries++;
    if (pinTries >= 5) { pinUntil = Date.now() + 30000; pinTries = 0; pinMsg = ''; }
    else pinMsg = 'الأرقام غلط. باقي ' + ar(5 - pinTries) + ' محاولة قبل التأخير.';
    pinRender();
  });
}
App.actions['pin-d'] = function (el) {
  if (pinWait()) return;
  if (pinBuf.length >= 4) return;
  pinBuf += String(el.getAttribute('data-d') || '');
  pinMsg = '';
  if (pinBuf.length === 4) { pinSubmit(); return; }
  pinRender();
};
App.actions['pin-del'] = function () {
  if (pinWait()) return;
  pinBuf = pinBuf.slice(0, -1);
  pinRender();
};
App.actions['rc-open'] = function () {
  recBack = pinStage === 'cur' ? 'cur' : '';
  pinStage = 'recover'; pinMsg = ''; recInput = '';
  pinRender();
  var el = document.getElementById('recin');
  if (el) { try { el.focus(); } catch (e) {} }
};
App.actions['cur-code'] = function () {
  recBack = 'cur';
  pinStage = 'recover'; pinMsg = ''; recInput = '';
  pinRender();
  var el = document.getElementById('recin');
  if (el) { try { el.focus(); } catch (e) {} }
};
App.actions['rc-cancel'] = function () {
  pinStage = recBack === 'cur' ? 'cur' : (pinGet() ? 'enter' : 'set');
  recBack = ''; pinMsg = '';
  pinRender();
};
App.actions['rc-copy'] = function () {
  var t = pinCode;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(function () { App.toast('اتنسخ الكود'); }, function () { App.toast('انسخه باليد'); });
  } else { App.toast('انسخه باليد'); }
};
App.actions['rc-done'] = function () { pinDone(); };
App.actions['rc-check'] = function () {
  if (pinWait()) return;
  var stored = pinGet();
  var typed = normCode(recInput);
  if (!stored || !stored.rh) { pinMsg = 'مفيش كود استرجاع محفوظ على الجهاز ده.'; pinRender(); return; }
  if (typed.length < 8) { pinMsg = 'الكود ناقص — لازم ١٢ حرف.'; pinRender(); return; }
  pinHash(typed, stored.rs || '').then(function (hh) {
    if (hh === stored.rh) {
      pinStage = 'set'; pinChange = true; recBack = ''; pinBuf = ''; pinFirst = ''; pinMsg = ''; recInput = ''; pinTries = 0;
      App.toast('الكود صح — حدد أرقام جديدة');
      pinRender();
      return;
    }
    pinTries++;
    if (pinTries >= 5) { pinUntil = Date.now() + 30000; pinTries = 0; pinMsg = ''; }
    else pinMsg = 'الكود غلط. باقي ' + ar(5 - pinTries) + ' محاولة قبل التأخير.';
    pinRender();
  });
};
document.addEventListener('input', function (e) {
  var el = e.target;
  if (!el || el.id !== 'recin') return;
  recInput = el.value;
});
App.actions['qc-lock'] = function () {
  pinStage = 'cur'; pinChange = false; pinGen = false; pinBuf = ''; pinMsg = ''; pinForce = true;
  pinRender();
};
App.actions['rc-new'] = function () {
  pinStage = 'cur'; pinChange = false; pinGen = true; pinBuf = ''; pinMsg = ''; pinForce = true;
  pinRender();
};
App.actions['qc-home'] = function () {
  pinForce = false; pinGen = false; pinChange = false; pinStage = ''; pinBuf = ''; pinFirst = ''; pinMsg = '';
  location.replace('#/');
};

/* كل شاشات QC (الأكواد والأنظمة) بقت من ورا القفل */
var qcBase = App.screens.rukn;
App.screens.rukn = function (arg, arg2) {
  if (!UNLOCKED || pinForce) return lockScreen();
  return qcBase(arg, arg2);
};
})();
