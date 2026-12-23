/* يومي — QC: شجرة الأنظمة والـsubsystems وأنواع العناصر */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc;

/* التخصص ← النظام ← النظام الفرعي ← أنواع العناصر
   [الاسم بالعربي، الاسم بالإنجليزي، ...] وآخر مستوى [إنجليزي، عربي] */
var TREE = [["مدني","Civil",[["أعمال ترابية","Earthworks",[["الحفر","Excavation",[["excavation","حفر"],["topsoil removal","إزالة الطبقة السطحية"],["trench excavation","حفر خنادق"],["pit excavation","حفر حفرات"],["rock excavation","حفر صخور"],["dewatering","نزح المياه"],["shoring","تدعيم جوانب الحفر"],["sheet pile","ستائر معدنية"],["excavation for footing","حفر قواعد"]]],["الردم والتسوية","Backfill & Grading",[["backfill","ردم"],["selected fill","ردم مختار"],["compaction","دمك"],["subgrade preparation","تجهيز التربة الأصلية"],["grading","تسوية الميول"],["cut and fill","قطع وردم"],["sand replacement","إحلال رملي"]]]]],["خرسانة","Concrete",[["الخرسانة العادية","Plain Concrete",[["pcc","خرسانة عادية"],["blinding","خرسانة النظافة"],["lean concrete","خرسانة ضعيفة"],["insulation concrete","خرسانة العزل"]]],["الأساسات","Foundations",[["isolated footing","قاعدة منفصلة"],["combined footing","قاعدة مشتركة"],["raft foundation","لبشة"],["pile cap","غطاء خوازيق"],["pile","خازوق"],["tie beam","كمرة رابطة"],["grade beam","كمرة أرضية"],["pile head","تكسير رأس الخازوق"]]],["الأعمدة","Columns",[["column","عمود"],["pedestal","قاعدة عمود"],["starter bars","أشاير"],["column formwork","شدة عمود"],["column concrete","صب عمود"]]],["الكمرات والأسقف","Beams & Slabs",[["beam","كمرة"],["slab","بلاطة"],["drop panel","بلاطة سميكة حول العمود"],["flat slab","بلاطة مسطحة"],["hollow block slab","بلاطة هوردي"],["staircase","سلم"],["cantilever","بروز"],["post-tension slab","بلاطة مسبقة الإجهاد"]]],["الحوائط","Walls",[["retaining wall","حائط ساند"],["shear wall","حائط قص"],["basement wall","حائط بدروم"],["parapet","حائط سور السطح"]]],["الخلطة والصب","Mix & Pour",[["concrete mix design","تصميم خلطة"],["ready mix","خرسانة جاهزة"],["concrete pump","مضخة خرسانة"],["vibrator","هزاز"],["pour card","تصريح صب"],["construction joint","فاصل صب"],["curing","معالجة"],["slump test","اختبار الهبوط"],["cube test","اختبار المكعبات"],["admixture","إضافات"],["waterproofing admixture","إضافات عازلة"],["grout","جراوت"]]]]],["حديد التسليح","Reinforcement",[["التقطيع والتركيب","Cutting & Fixing",[["rebar","حديد تسليح"],["mesh","شبكة حديد"],["coupler","وصلة ميكانيكية"],["spacer","بسكوت"],["binding wire","سلك رباط"],["dowel","حديد ربط"],["anchorage","تثبيت"],["lap splice","وصلة تراكب"],["stirrup","كانة"],["hook","عقفة"]]],["الاختبارات","Testing",[["tensile test","اختبار شد"],["bend test","اختبار ثني"],["mill certificate","شهادة المصنع"],["chemical analysis","تحليل كيميائي"]]]]],["أعمال العزل","Waterproofing",[["عزل تحت الأرض","Below Grade",[["bitumen membrane","لفائف بيتومين"],["pvc membrane","غشاء pvc"],["protection board","لوح حماية"],["waterstop","قطعة إيقاف مياه"],["drainage board","لوح تصريف"],["blindside membrane","عزل على جوانب الحفر"]]],["عزل الأسطح","Roof",[["roof membrane","عزل سطح"],["bitumen coating","بيتومين سائل"],["screed","طبقة ميول"],["protection screed","طبقة حماية"],["drainage outlet","مخرج تصريف"]]],["عزل الأماكن الرطبة","Wet Areas",[["cementitious coating","طلاء أسمنتي"],["pu membrane","غشاء بولي يوريثان"],["flood test","اختبار الغمر"],["corner fillet","تكحيل الأركان"]]],["العزل الحراري","Thermal Insulation",[["xps","عزل حراري xps"],["eps","عزل حراري eps"],["rockwool","صوف صخري"],["pur","رغوة بولي يوريثان"],["insulation board","لوح عزل حراري"]]]]],["الطرق والرصف","Roads & Paving",[["طبقات الرصف","Pavement Layers",[["subgrade","تربة الأساس"],["subbase","طبقة ما تحت الأساس"],["base course","طبقة الأساس"],["asphalt wearing course","طبقة الأسفلت السطحية"],["asphalt binder course","طبقة أسفلت رابطة"],["tack coat","رشة لاصقة"],["prime coat","رشة أساس"],["curbstone","بردورة"]]],["البردورات والأرصفة","Kerbs & Sidewalk",[["kerb","بردورة"],["interlock","بلاط متشابك"],["sidewalk tile","بلاط أرصفة"],["tactile paving","بلاط تحذيري"]]],["العلامات","Road Markings",[["road marking","دهان طرق"],["road sign","لوحة إرشادية"],["cat eye","عين قطة"],["speed hump","مطب"]]]]],["أعمال الموقع","Site Works",[["تسوية وأسوار","Grading & Fencing",[["site grading","تسوية الموقع"],["fence","سور"],["gate","بوابة"],["guard house","كشك حراسة"],["hoarding","سور مؤقت"]]],["الطرق الداخلية","Internal Roads",[["internal road","طريق داخلي"],["parking","جراج"],["ramp","منحدر"],["manhole cover","غطاء منهل"]]]]],["اختبارات التربة","Soil Testing",[["اختبارات الموقع","Field Tests",[["spt","اختبار الاختراق"],["plate load test","اختبار تحميل"],["field density test","اختبار كثافة"],["cbr","نسبة تحمل كاليفورنيا"],["trial pit","جسة"]]],["اختبارات المعمل","Lab Tests",[["sieve analysis","تحليل مناخل"],["proctor","اختبار بروكتور"],["atterberg","حدود اتربرج"],["chemical test","تحليل كيميائي للتربة"]]]]]]],["معماري","Architectural",[["أعمال المباني","Masonry & Blockwork",[["البلوك","Blockwork",[["hollow block","بلوك مفرغ"],["solid block","بلوك مصمت"],["thermal block","بلوك عازل"],["lintel","كمرة فوق الفتحات"],["mortar","مونة"],["wall tie","رباط حائط"],["plaster mesh","شبكة بياض"],["movement joint","فاصل حركة"]]],["الطوب","Brickwork",[["clay brick","طوب طفلي"],["cement brick","طوب أسمنتي"],["brick lintel","كمرة طوب"]]]]],["البياض والمحارة","Plaster & Rendering",[["بياض داخلي","Internal Plaster",[["plaster","محارة"],["gypsum plaster","بياض جبس"],["corner bead","زاوية حماية"],["mesh strip","شريط شبك"],["skim coat","طبقة نهائية"]]],["بياض خارجي","External Render",[["render","بياض خارجي"],["scratch coat","طبقة خشنة"],["water repellent","مادة طاردة للماء"],["expansion joint","فاصل تمدد"]]]]],["الأرضيات","Flooring",[["البلاط","Tiles",[["ceramic tile","سيراميك"],["porcelain tile","بورسلين"],["skirting","زاوية"],["tile adhesive","لاصق بلاط"],["grout","روبة"],["mosaic","موزاييك"]]],["الرخام والجرانيت","Marble & Granite",[["marble slab","بلاطة رخام"],["granite","جرانيت"],["threshold","عتب"],["stair nosing","زاوية درجة"],["polishing","تلميع"]]],["أرضيات أخرى","Other Floors",[["epoxy floor","أرضية إيبوكسي"],["raised floor","أرضية مرتفعة"],["screed","طبقة ميول"],["terrazzo","تيرازو"],["vinyl floor","أرضية فينيل"],["carpet tile","بلاط موكيت"]]]]],["الأسقف المعلقة","Ceilings",[["الجبس","Gypsum Ceiling",[["gypsum board","جبس بورد"],["metal frame","هيكل معدني"],["access panel","فتحة صيانة"],["cornice","كرنيش"],["light cove","تجويف إضاءة"],["shadow gap","فاصل ظل"]]],["الأسقف المعدنية","Metal Ceiling",[["metal ceiling","سقف معدني"],["baffle ceiling","سقف شرائح"],["grid ceiling","سقف شبكي"]]]]],["الدهانات","Painting",[["دهان داخلي","Internal Paint",[["putty","معجون"],["primer","سيلر"],["emulsion paint","دهان بلاستيك"],["texture paint","دهان محبب"],["enamel paint","دهان زيتي"]]],["دهان خارجي","External Paint",[["exterior paint","دهان خارجي"],["anti-carbonation coating","طلاء مقاوم للكربنة"],["fire retardant paint","دهان مقاوم للحريق"]]]]],["الألومنيوم والواجهات","Aluminum & Facade",[["الشبابيك","Windows",[["aluminum window","شباك ألومنيوم"],["glass pane","لوح زجاج"],["frame","إطار"],["gasket","كاوتش عزل"],["sealant","سيليكون"],["insect screen","سلك منع حشرات"],["window sill","رخامة شباك"]]],["الكرتن وول","Curtain Wall",[["curtain wall","كرتن وول"],["mullion","قائمة رأسية"],["transom","قائمة أفقية"],["structural glazing","زجاج إنشائي"],["spider fitting","وصلة عنكبوتية"],["spandrel","لوح بين الأدوار"],["backer rod","شريط خلفي"]]],["الأبواب","Doors",[["wooden door","باب خشب"],["steel door","باب حديد"],["fire door","باب مقاوم للحريق"],["door closer","ماكينة إغلاق"],["ironmongery","أكسسوارات الأبواب"],["door frame","حلوق"],["panic bar","بار خروج"],["sliding door","باب سحاب"]]]]],["النجارة والأثاث","Joinery",[["المطابخ","Kitchens",[["kitchen cabinet","مطبخ"],["countertop","رخامة مطبخ"],["sink","حوض"],["upper cabinet","خزانة علوية"]]],["الأعمال الخشبية","Woodwork",[["wardrobe","دولاب"],["veneer panel","قشرة خشب"],["wooden skirting","زاوية خشب"],["wooden handrail","درابزين خشب"]]]]],["التشطيبات الخاصة","Special Finishes",[["الحجر والتكسية","Stone Cladding",[["stone cladding","تكسية حجر"],["stone anchor","تثبيت حجر"],["stone fixing","تركيب حجر"],["marble cladding","تكسية رخام"]]],["المعادن","Metal Works",[["stainless steel handrail","درابزين ستانلس"],["balustrade","درابزين"],["railing","سور معدني"],["metal gate","بوابة حديد"],["aluminum cladding","تكسية ألومنيوم"]]]]],["الحماية من الحريق","Fire Stopping",[["سد الفتحات","Fire Stopping",[["fire sealant","سيليكون مقاوم حريق"],["fire board","لوح مقاوم حريق"],["fire collar","كولار حريق"],["smoke seal","عزل دخان"],["fire pillow","وسادة حريق"]]]]],["أعمال اللاندسكيب","Landscape",[["الزراعة","Softscape",[["tree","شجرة"],["shrub","شجيرة"],["grass","نجيلة"],["soil","تربة زراعية"],["irrigation point","نقطة ري"]]],["الأعمال الصلبة","Hardscape",[["paving stone","بلاط خارجي"],["bench","كرسي"],["planter","حوض زرع"],["pergola","برجولا"]]]]]]],["كهرباء","Electrical",[["الجهد المنخفض","LV",[["الإنارة","Lighting",[["luminaire","وحدة إضاءة"],["downlight","سبوت"],["led panel","بانل ليد"],["batten","كشاف"],["emergency light","إضاءة طوارئ"],["exit sign","لوحة مخرج"],["switch","مفتاح"],["dimmer","دايمر"],["lighting pole","عمود إنارة"],["bollard light","عمود إضاءة قصير"]]],["القوى والبرايز","Power & Sockets",[["socket","بريزة"],["spur unit","بريزة فرعية"],["isolator","مفتاح فصل"],["fcu connection","توصيل وحدة تكييف"],["water heater point","نقطة سخان"],["floor box","صندوق أرضي"]]],["اللوحات","Distribution Boards",[["main db","لوحة رئيسية"],["sub db","لوحة فرعية"],["panel board","لوحة توزيع"],["mcc","لوحة محركات"],["mcb","قاطع صغير"],["mccb","قاطع مقولب"],["elcb","قاطع تسرب أرضي"],["busbar","بارات"],["energy meter","عداد"],["surge arrester","مانع صواعق"]]],["الكابلات والمسارات","Cables & Containment",[["cable","كابل"],["wire","سلك"],["conduit","مواسير"],["trunking","ترنش"],["cable tray","حامل كابلات"],["ladder rack","سلم كابلات"],["gland","جلاند"],["termination","توصيل نهاية"],["junction box","صندوق توصيل"],["flexible conduit","مواسير مرنة"]]],["التأريض والحماية","Earthing & Lightning",[["earth pit","غرفة أرضية"],["earth bar","بار أرضي"],["copper tape","شريط نحاس"],["earth rod","عمود أرضي"],["lightning rod","مانعة صواعق"],["bonding","ربط تأريضي"],["test link","وصلة اختبار"]]]]],["الجهد المتوسط","MV",[["المحولات والموزعات","Transformers & Switchgear",[["transformer","محول"],["rmu","وحدة حلقية"],["switchgear","خلايا جهد متوسط"],["vcb","قاطع فراغي"],["ct","محول تيار"],["pt","محول جهد"],["mv cable","كابل متوسط"],["termination kit","طقم توصيل"],["bus duct","باص دكت"]]],["المولدات","Generators",[["generator","مولد"],["ats","لوحة تحويل"],["fuel tank","خزان وقود"],["exhaust","عادم"],["sound enclosure","عزل صوتي"],["amf panel","لوحة تحكم المولد"]]]]],["الأنظمة الضعيفة","ELV",[["إنذار الحريق","Fire Alarm",[["smoke detector","كاشف دخان"],["heat detector","كاشف حرارة"],["manual call point","نقطة إنذار يدوية"],["sounder","سارينة"],["fire alarm panel","لوحة إنذار"],["loop module","موديول لوب"],["interface module","موديول ربط"]]],["الكاميرات","CCTV",[["camera","كاميرا"],["nvr","مسجل"],["monitor","شاشة"],["camera pole","عمود كاميرا"],["poe switch","سويتش"],["junction box","صندوق توصيل"]]],["الشبكات","Data & Network",[["data outlet","بريزة نت"],["patch panel","باتش بانل"],["rack","كابينة"],["network switch","سويتش شبكة"],["fiber cable","كابل فايبر"],["fiber patch","باتش فايبر"],["cable manager","منظم كابلات"]]],["الصوتيات","PA & BGM",[["speaker","سماعة"],["amplifier","مكبر صوت"],["volume control","تحكم صوت"],["microphone","مايك"]]],["التحكم","BMS & Control",[["sensor","حساس"],["controller","كنترولر"],["thermostat","ترموستات"],["gateway","جيت واي"],["field device","جهاز ميداني"]]],["الانتركم والتحكم بالدخول","Intercom & ACS",[["intercom","انتركم"],["card reader","قارئ كارت"],["door magnet","ماجنتيك"],["push button","زر خروج"],["turnstile","بوابة دوارة"],["barrier gate","بوابة حاجز"]]],["التلفزيون المركزي","SMATV",[["dish","طبق"],["splitter","مجزئ"],["tap","نقطة توزيع"],["outlet","مخرج تلفزيون"]]]]],["الطاقة الشمسية","Solar PV",[["الألواح والإنفرتر","Panels & Inverter",[["pv panel","لوح شمسي"],["inverter","إنفرتر"],["mounting structure","هيكل تثبيت"],["dc cable","كابل dc"],["combiner box","صندوق تجميع"],["acdb","لوحة تيار متردد"]]]]],["الاختبارات الكهربائية","Electrical Testing",[["اختبارات","Tests",[["insulation resistance test","اختبار مقاومة العزل"],["continuity test","اختبار استمرارية"],["earth resistance test","اختبار مقاومة الأرضي"],["polarity test","اختبار استقطاب"],["load test","اختبار تحميل"],["thermal scan","تصوير حراري"]]]]]]],["ميكانيكا","Mechanical",[["التكييف","HVAC",[["مجاري الهواء","Ductwork",[["duct","مجري هواء"],["elbow","كوع"],["tee","تفرع"],["reducer","تقليل مقطع"],["transition","وصلة انتقال"],["damper","بلف"],["vcd","بلف تحكم"],["fire damper","بلف حريق"],["flexible duct","مجري مرن"],["plenum","صندوق هواء"],["duct insulation","عزل مجري"],["duct support","حامل مجري"],["access door","باب صيانة مجري"]]],["فتحات الهواء","Air Terminals",[["grille","جريل"],["diffuser","دفيوزر"],["egg crate grille","جريل مربعات"],["return grille","جريل راجع"],["louver","لوفر"],["volume damper","بلف موازنة"]]],["المعدات","Equipment",[["ahu","وحدة مناولة هواء"],["fcu","وحدة مروحة وملف"],["chiller","تشيلر"],["cooling tower","برج تبريد"],["vrf outdoor","وحدة VRF خارجية"],["vrf indoor","وحدة VRF داخلية"],["split unit","سبليت"],["package unit","وحدة متكاملة"],["fresh air unit","وحدة هواء نقي"],["heat recovery unit","وحدة استرجاع حرارة"]]],["مواسير التبريد","Refrigerant Piping",[["copper pipe","ماسورة نحاس"],["refrigerant insulation","عزل فريون"],["flare nut","وصلة فليير"],["solenoid valve","بلف كهرومغناطيسي"],["suction line","خط سحب"],["liquid line","خط سائل"]]],["التهوية","Ventilation",[["exhaust fan","مروحة طرد"],["jet fan","جت فان"],["car park fan","مروحة جراج"],["kitchen hood","شفاط مطبخ"],["make up air unit","وحدة هواء تعويضي"]]],["التحكم","Controls",[["thermostat","ترموستات"],["sensor","حساس"],["valve actuator","مشغل بلف"],["damper actuator","مشغل بلف هواء"],["bms point","نقطة تحكم"]]]]],["السباكة","Plumbing",[["تغذية المياه","Water Supply",[["pp-r pipe","ماسورة بولي بروبلين"],["upvc pipe","ماسورة بولي في سي"],["gi pipe","ماسورة مجلفنة"],["fitting","وصلة"],["gate valve","بلف بوابي"],["check valve","بلف عدم رجوع"],["pressure reducing valve","منظم ضغط"],["water pump","مضخة مياه"],["water tank","خزان مياه"],["water meter","عداد مياه"],["pipe insulation","عزل مواسير"]]],["الصرف","Drainage",[["upvc drain pipe","ماسورة صرف"],["floor drain","بلاعة أرضية"],["gully","بلاعة"],["manhole","غرفة تفتيش"],["vent pipe","ماسورة تهوية"],["p-trap","كوع تعفين"],["cleanout","فتحة تنظيف"],["inspection chamber","غرفة فحص"],["grease trap","مصيدة شحوم"]]],["السخانات","Water Heating",[["water heater","سخان"],["boiler","غلاية"],["expansion tank","خزان تمدد"],["circulation pump","مضخة تدوير"],["mixing valve","بلف خلط"]]],["الأدوات الصحية","Fixtures",[["wc","كرسي حمام"],["basin","حوض"],["sink","حوض مطبخ"],["shower","دش"],["bathtub","بانيو"],["faucet","خلاط"],["flush valve","صمام طرد"],["urinal","مبولة"]]]]],["مكافحة الحريق","Fire Fighting",[["الرشاشات","Sprinkler System",[["sprinkler head","رشاش"],["black steel pipe","ماسورة حديد أسود"],["deluge valve","بلف غمر"],["flow switch","مفتاح تدفق"],["pressure gauge","مقياس ضغط"],["alarm valve","بلف إنذار"]]],["الهوز والهيدرنت","Hose & Hydrant",[["hose reel","بكرة خرطوم"],["fire hydrant","هيدرنت"],["landing valve","صمام حريق"],["hose cabinet","كابينة حريق"],["siamese connection","وصلة إطفاء خارجية"]]],["الطلمبات","Fire Pumps",[["fire pump","مضخة حريق"],["jockey pump","مضخة جوكي"],["diesel pump","مضخة ديزل"],["pump controller","لوحة تحكم المضخات"],["suction tank","خزان سحب"]]],["الإطفاء","Extinguishing",[["fire extinguisher","طفاية"],["fm200 cylinder","أسطوانة fm200"],["nozzle","نوزل"],["gas control panel","لوحة تحكم الغاز"],["kitchen hood suppression","نظام إطفاء شفاط"]]]]],["التصريف والري","Drainage & Irrigation",[["تصريف الأمطار","Storm Water",[["catch basin","بلاعة أمطار"],["storm pipe","ماسورة أمطار"],["manhole","غرفة تفتيش"],["channel drain","قناة تصريف"],["grating","جريتنج"]]],["الري","Irrigation",[["sprinkler head","رشاش ري"],["drip line","خط تنقيط"],["valve box","صندوق بلف"],["irrigation controller","لوحة ري"],["solenoid valve","بلف كهرومغناطيسي"]]]]],["الغاز","Gas",[["شبكة الغاز","Gas Network",[["gas pipe","ماسورة غاز"],["gas regulator","منظم غاز"],["gas valve","بلف غاز"],["gas meter","عداد غاز"],["gas detector","كاشف غاز"],["isolation valve","بلف عزل"]]]]],["المصاعد","Elevators",[["مكونات المصعد","Elevator Components",[["elevator car","كابينة مصعد"],["guide rail","قضيب توجيه"],["machine room","غرفة ماكينة"],["elevator door","باب مصعد"],["counterweight","ثقل موازن"],["controller","لوحة تحكم"]]]]],["الاختبارات الميكانيكية","Mechanical Testing",[["اختبارات","Tests",[["pressure test","اختبار ضغط"],["hydro test","اختبار هيدروليكي"],["flushing","غسيل الشبكة"],["duct leakage test","اختبار تسريب مجاري"],["tab balancing","موازنة الهواء والمياه"],["chlorination","كلورة الخزان"]]]]]]]];

/* فهرس كل المستويات عشان البحث الواحد يشتغل على الأربعة */
var IDX = [];
(function () {
  for (var i = 0; i < TREE.length; i++) {
    var d = TREE[i];
    IDX.push({ k: 0, p: [i], en: d[1], ar: d[0] });
    for (var j = 0; j < d[2].length; j++) {
      var s = d[2][j];
      IDX.push({ k: 1, p: [i, j], en: s[1], ar: s[0] });
      for (var u = 0; u < s[2].length; u++) {
        var ss = s[2][u];
        IDX.push({ k: 2, p: [i, j, u], en: ss[1], ar: ss[0] });
        for (var t = 0; t < ss[2].length; t++) {
          IDX.push({ k: 3, p: [i, j, u, t], en: ss[2][t][0], ar: ss[2][t][1] });
        }
      }
    }
  }
})();

var KLAB = ['تخصص', 'نظام', 'نظام فرعي', 'نوع عنصر'];
var sq = '';
var navs = 0;

/* المستوى بيتحفظ في اللينك نفسه: #/rukn/sys/mechanical/hvac/ductwork
   عشان الريفريش وزرار رجوع الموبايل يفضلوا في نفس المكان */
function slug(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x';
}

function hashFor(p) {
  var h = '#/rukn/sys';
  if (p.length > 0) h += '/' + slug(TREE[p[0]][1]);
  if (p.length > 1) h += '/' + slug(TREE[p[0]][2][p[1]][1]);
  if (p.length > 2) h += '/' + slug(TREE[p[0]][2][p[1]][2][p[2]][1]);
  return h;
}

function findIdx(list, key, nameOf) {
  for (var a = 0; a < list; a++) {
    if (slug(nameOf(a)) === key || String(a) === key) return a;
  }
  return -1;
}

function pathFromHash() {
  var h = String(location.hash || '').replace(/^#\/?/, '');
  var parts = h.split('/');
  if (parts[0] !== 'rukn' || parts[1] !== 'sys') return [];
  var p = [];
  if (!parts[2]) return p;
  var i = findIdx(TREE.length, parts[2], function (a) { return TREE[a][1]; });
  if (i < 0) return p;
  p.push(i);
  if (!parts[3]) return p;
  var j = findIdx(TREE[i][2].length, parts[3], function (a) { return TREE[i][2][a][1]; });
  if (j < 0) return p;
  p.push(j);
  if (!parts[4]) return p;
  var u = findIdx(TREE[i][2][j][2].length, parts[4], function (a) { return TREE[i][2][j][2][a][1]; });
  if (u < 0) return p;
  p.push(u);
  return p;
}

function norm(s) {
  return String(s == null ? '' : s).toLowerCase()
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ').trim();
}

function sysOf(i) { return TREE[i][2]; }
function subOf(i, j) { return TREE[i][2][j][2]; }
function typesOf(i, j, u) { return TREE[i][2][j][2][u][2]; }

function crumbText(p) {
  var s = [];
  for (var n = 0; n < p.length; n++) {
    if (n === 0) s.push(TREE[p[0]][0]);
    else if (n === 1) s.push(TREE[p[0]][2][p[1]][0]);
    else if (n === 2) s.push(TREE[p[0]][2][p[1]][2][p[2]][0]);
    else s.push(TREE[p[0]][2][p[1]][2][p[2]][2][p[3]][0]);
  }
  return s.join(' › ');
}

function head(p) {
  var back = p.length
    ? '<button class="back" data-act="sy-back" aria-label="رجوع مستوى">›</button>'
    : '<button class="back" data-act="sy-back" aria-label="رجوع للأكواد">›</button>';
  return '<div class="bar">' + back +
    '<div class="grow"><h1>الأنظمة</h1><div class="sub">تخصص › نظام › نظام فرعي › نوع عنصر</div></div></div>';
}

function crumbs(p) {
  if (!p.length) return '';
  var out = '<div class="sycrumb">';
  out += '<button class="sycb" data-act="sy-crumb" data-to="#/rukn/sys">الكل</button>';
  for (var n = 0; n < p.length; n++) {
    var pp = p.slice(0, n + 1);
    out += '<span class="sysp">›</span><button class="sycb" data-act="sy-crumb" data-to="' + hashFor(pp) + '">' +
      esc(crumbText(pp).split(' › ').pop()) + '</button>';
  }
  out += '</div>';
  return out;
}

function rowBtn(p, title, sub) {
  return '<button class="row tap" data-act="sy-go" data-to="' + hashFor(p) + '">' +
    '<span class="n">' + esc(title) + '<small>' + esc(sub) + '</small></span>' +
    '<span class="arw" aria-hidden="true">›</span></button>';
}

function levelHTML(p) {
  var out = '';
  if (!p.length) {
    out += '<div class="list">';
    TREE.forEach(function (d, i) {
      var ns = 0, nt = 0;
      d[2].forEach(function (s) { ns += s[2].length; s[2].forEach(function (u) { nt += u[2].length; }); });
      out += rowBtn([i], d[0], d[1] + ' · ' + ar(d[2].length) + ' نظام · ' + ar(ns) + ' نظام فرعي · ' + ar(nt) + ' نوع');
    });
    out += '</div>';
    return out;
  }
  if (p.length === 1) {
    var i = p[0];
    out += '<div class="list">';
    sysOf(i).forEach(function (s, j) {
      var nt = 0;
      s[2].forEach(function (u) { nt += u[2].length; });
      out += rowBtn([i, j], s[0], s[1] + ' · ' + ar(s[2].length) + ' نظام فرعي · ' + ar(nt) + ' نوع');
    });
    out += '</div>';
    return out;
  }
  if (p.length === 2) {
    var a = p[0], b = p[1];
    out += '<div class="list">';
    subOf(a, b).forEach(function (u, k) {
      out += rowBtn([a, b, k], u[0], u[1] + ' · ' + ar(u[2].length) + ' نوع عنصر');
    });
    out += '</div>';
    return out;
  }
  var c = typesOf(p[0], p[1], p[2]);
  out += '<div class="sytags">' + c.map(function (t) {
    return '<div class="sytag"><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></div>';
  }).join('') + '</div>';
  return out;
}

function hits(term) {
  var t = norm(term), out = [];
  if (!t) return out;
  for (var i = 0; i < IDX.length; i++) {
    var it = IDX[i];
    if (norm(it.en).indexOf(t) !== -1 || norm(it.ar).indexOf(t) !== -1) out.push(it);
  }
  return out;
}

function searchHTML() {
  var list = hits(sq);
  if (!list.length) return '<div class="card pad center"><div class="hint">مفيش نتيجة للكلمة دي. جرب كلمة تانية زي damper أو خرسانة.</div></div>';
  var out = '<div class="list">';
  list.slice(0, 80).forEach(function (it) {
    var full = crumbText(it.p);
    var name = it.k === 3 ? it.en : it.ar;
    var target = it.p.slice(0, Math.min(3, it.p.length));
    out += '<button class="row tap syres" data-act="sy-go" data-to="' + hashFor(target) + '">' +
      '<span class="n">' + esc(name) + '<small>' + esc(full) + '</small></span>' +
      '<span class="syk">' + esc(KLAB[it.k]) + '</span></button>';
  });
  out += '</div>';
  return out;
}

function countText(p) {
  if (sq.trim()) {
    return 'نتايج البحث: ' + ar(hits(sq).length) + ' في كل المستويات';
  }
  if (!p.length) {
    var ns = 0, nt = 0, ny = 0;
    TREE.forEach(function (d) { ny += d[2].length; d[2].forEach(function (s) { ns += s[2].length; s[2].forEach(function (u) { nt += u[2].length; }); }); });
    return ar(TREE.length) + ' تخصص · ' + ar(ny) + ' نظام · ' + ar(ns) + ' نظام فرعي · ' + ar(nt) + ' نوع عنصر';
  }
  if (p.length === 1) return ar(sysOf(p[0]).length) + ' نظام في ' + TREE[p[0]][0];
  if (p.length === 2) return ar(subOf(p[0], p[1]).length) + ' نظام فرعي';
  return ar(typesOf(p[0], p[1], p[2]).length) + ' نوع عنصر';
}

function bodyHTML(p) {
  return sq.trim() ? searchHTML() : levelHTML(p);
}

App.sysScreen = function () {
  var p = pathFromHash();
  var h = head(p);
  h += App.qcTabs ? App.qcTabs('sys') : '';
  h += '<div class="rksearch">' +
    '<input id="syq" type="text" inputmode="search" autocomplete="off" spellcheck="false" placeholder="ابحث في كل المستويات (مثال: damper)" value="' + esc(sq) + '" aria-label="ابحث في الأنظمة وأنواع العناصر">' +
    '<button class="rkx" data-act="sy-clear" aria-label="مسح البحث">×</button></div>';
  h += crumbs(p);
  h += '<div class="rkcount" id="syc">' + countText(p) + '</div>';
  h += '<div id="sylist">' + bodyHTML(p) + '</div>';
  h += '<p class="note">التصنيف ده اجتهاد هندسي مبني على ممارسات المقاولات وإدارة المستندات، مش من إجراءات CCC نفسها. تقدر توصل لنوع العنصر في ٣ دوسات، والبحث بيغطي التخصصات والأنظمة والـsubsystems وأنواع العناصر كلها.</p>';
  h += '<button class="btn block ghost qclock" data-act="qc-lock">تغيير الأرقام</button>';
  h += '<button class="btn block ghost qclock" data-act="rc-new">كود الاسترجاع</button>';
  return h;
};

document.addEventListener('input', function (e) {
  var el = e.target;
  if (!el || el.id !== 'syq') return;
  sq = el.value;
  var p = pathFromHash();
  var box = document.getElementById('sylist');
  if (box) box.innerHTML = bodyHTML(p);
  var cnt = document.getElementById('syc');
  if (cnt) cnt.textContent = countText(p);
});

App.actions['sy-go'] = function (el) {
  var to = el.getAttribute('data-to') || '#/rukn/sys';
  sq = '';
  navs++;
  App.go(to);
};
/* المستويات بتتحفظ في اللينك، والتبويبات مش خطوات في الهيستوري */
App.actions['sy-crumb'] = function (el) {
  var to = el.getAttribute('data-to') || '#/rukn/sys';
  if (to === location.hash) return;
  location.replace(to);
};
App.actions['sy-back'] = function () {
  var p = pathFromHash();
  if (!p.length) { location.replace('#/'); return; }
  if (navs > 0) { navs--; history.back(); return; }
  location.replace(hashFor(p.slice(0, p.length - 1)));
};
App.actions['sy-clear'] = function () {
  sq = '';
  App.renderKeep();
  var el = document.getElementById('syq');
  if (el) { try { el.focus(); } catch (err) {} }
};
})();
