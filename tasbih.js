/* يومي — المسبحة: المستخدم بيكتب الذكر بنفسه ويحدد العدد اللي عايزه */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc, key = App.key;
var IBR = "اللهم صلِّ على محمد وعلى آل محمد كما صليت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد\nاللهم بارك على محمد وعلى آل محمد كما باركت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد\nاللهم صلِّ وسلم وبارك على نبينا محمد ﷺ";

function bar(title, sub) {
  return '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div></div>';
}

function S() {
  var s = App.state.tasbih;
  if (!s || typeof s !== 'object') s = App.state.tasbih = {};
  if (!Array.isArray(s.items)) s.items = [];
  if (!s.log || typeof s.log !== 'object') s.log = {};
  if (typeof s.haptics !== 'boolean') s.haptics = true;
  /* العداد بيكمل من غير ما يتصفّر مع اليوم: الرقم بيتخزن على المسبحة نفسها */
  var _tk = key(new Date()), _tc = s.log[_tk] || {};
  for (var _i = 0; _i < s.items.length; _i++) {
    var _it = s.items[_i];
    if (typeof _it.n !== 'number' || _it.n < 0) _it.n = +(_tc[_it.id] || 0) || 0;
  }
  return s;
}
function dayCounts(s) {
  var k = key(new Date());
  if (!s.log[k] || typeof s.log[k] !== 'object') s.log[k] = {};
  return s.log[k];
}
function itemById(id) {
  var s = S();
  for (var i = 0; i < s.items.length; i++) if (s.items[i].id === id) return s.items[i];
  return null;
}
function totalToday() {
  var s = S(), c = s.log[key(new Date())] || {};
  return s.items.reduce(function (n, it) { return n + (+c[it.id] || 0); }, 0);
}
/* بياخد أرقام عربية أو لاتينية */
function num(v) {
  var s = String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }).replace(/[^\d]/g, '');
  var n = parseInt(s, 10);
  return isNaN(n) ? 0 : n;
}
function vibOK() { return typeof navigator.vibrate === 'function'; }
/* kind: 'tap' هزة قصيرة مع كل عدّة، 'done' هزة أطول لما يوصل للهدف */
function buzz(kind) {
  var s = S();
  if (!s.haptics) return false;
  if (!vibOK()) return false;
  try {
    var ok = (kind === 'done') ? navigator.vibrate([50, 70, 50, 70, 120]) : navigator.vibrate(30);
    if (ok === false) s.vibBlocked = true; else delete s.vibBlocked;
    return ok !== false;
  } catch (e) { return false; }
}

function formHTML() {
  var f = App.tbForm || {};
  var it = f.id ? itemById(f.id) : null;
  var name = it ? it.name : '';
  var target = it ? it.target : 33;
  return '<div class="card tbform">' +
    '<div class="tblab">الذكر</div>' +
    '<div class="chips wrap tbpick"><button class="chip-btn" data-act="tbpre">الصلاة الإبراهيمية</button></div>' +
    '<textarea id="tb-name" class="tbinput tbname" rows="3" maxlength="600" placeholder="اكتب اللي عايز تقوله">' + esc(name) + '</textarea>' +
    '<div class="tblab">العدد اللي عايز توصله</div>' +
    '<div class="tbrow"><input id="tb-target" class="tbinput tbn" type="text" inputmode="numeric" maxlength="5" value="' + ar(target) + '">' +
    '<div class="tbchips">' +
    '<button class="chip" data-act="tbnum" data-n="33">٣٣</button>' +
    '<button class="chip" data-act="tbnum" data-n="99">٩٩</button>' +
    '<button class="chip" data-act="tbnum" data-n="100">١٠٠</button>' +
    '</div></div>' +
    '<div class="btns two"><button class="btn primary" data-act="tbsave">حفظ</button>' +
    '<button class="btn ghost" data-act="tbcancel">إلغاء</button></div>' +
    '</div>';
}

function cardHTML(it, c) {
  var n = +it.n || 0, t = +it.target || 0;
  var pct = t > 0 ? Math.min(100, Math.round(n / t * 100)) : 0;
  var done = t > 0 && n >= t;
  var del = App.tbDel === it.id;
  return '<div class="card tbi' + (done ? ' done' : '') + '">' +
    '<div class="tbi-h"><div class="tbi-n' + (it.name.length > 60 ? ' long' : '') + '">' + esc(it.name) + '</div>' +
    '<div class="tbi-x">' +
    '<button class="mini" data-act="tbedit" data-id="' + it.id + '">تعديل</button>' +
    '<button class="mini" data-act="tbzero" data-id="' + it.id + '">تصفير</button>' +
    '<button class="mini danger" data-act="tbdel" data-id="' + it.id + '">' + (del ? 'متأكد؟' : 'حذف') + '</button>' +
    '</div></div>' +
    '<div class="tbi-c"><b>' + ar(n) + '</b><span>من ' + ar(t) + '</span></div>' +
    '<div class="tbbar"><span style="width:' + pct + '%"></span></div>' +
    '<button class="tbbtn" data-act="tbtap" data-id="' + it.id + '">' + (done ? 'زيد' : 'سبّح') + '</button>' +
    (done ? '<div class="tbdone">تم الهدف ✓</div>' : '') +
    '</div>';
}

App.screens.tasbih = function () {
  var s = S(), c = dayCounts(s), tot = totalToday();
  var unit = tot === 1 ? ' تسبيحة' : (tot >= 2 && tot <= 10 ? ' تسبيحات' : ' تسبيحة');
  var sub = s.items.length ? 'إجمالي النهارده ' + ar(tot) + unit : 'اكتب ذكرك وحدد العدد';
  var html = bar('المسبحة', sub);

  if (App.tbForm) html += formHTML();
  else if (!s.items.length) {
    html += '<div class="card pad tbdemo">' +
      '<div class="tbempty">لسه مفيش مسبحة</div>' +
      '<div class="hint">اكتب الذكر اللي عايزه وحدد العدد، وبعدها عدّ باللمس. كل حاجة بتتحفظ على جهازك.</div>' +
      '</div>';
  } else {
    html += s.items.map(function (it) { return cardHTML(it, c); }).join('');
  }

  if (!App.tbForm) {
    html += '<div class="btns"><button class="btn primary block" data-act="tbnew">+ مسبحة جديدة</button></div>';
    html += '<div class="sh"><h2>الإعداد</h2></div>' +
      '<div class="card pad"><div class="kv"><span>الهزة مع كل عدّة</span><span class="seg small">' +
      [['1', 'مفتوحة'], ['0', 'مقفولة']].map(function (x) {
        var on = (s.haptics ? '1' : '0') === x[0];
        return '<button class="segbtn" data-act="tbvib" data-v="' + x[0] + '" data-on="' + (on ? 1 : 0) + '">' + x[1] + '</button>';
      }).join('') + '</span></div>' +
      '<div class="tbrow" style="margin:10px 0 2px"><button class="btn ghost tiny" data-act="tbvibtest">جرّب الهزة</button></div>' +
      '<p class="hint">هزة قصيرة مع كل عدّة، وهزة أطول لما توصل للهدف. لو مش بتحبها اقفلها من هنا.</p>' +
      (s.haptics && !vibOK() ? '<p class="hint warn">المتصفح ده مش بيدعم الهزة، فالتطبيق مش هيقدر يهزّ. جرّب من Chrome على الأندرويد.</p>' : '') +
      (s.haptics && s.vibBlocked ? '<p class="hint warn">المتصفح رفض يشغّل الهزة على الجهاز ده. اتأكد إن اهتزاز اللمس شغال في إعدادات الموبايل.</p>' : '') +
      '</div>';
    html += '<p class="note">الإجمالي اللي فوق بيجمع كل مسبحاتك النهارده.</p>';
  }
  return html;
};

App.actions.tbtap = function (el) {
  var id = el.getAttribute('data-id'), s = S(), c = dayCounts(s), it = itemById(id);
  if (!it) return;
  c[id] = (+c[id] || 0) + 1;
  it.n = (+it.n || 0) + 1;
  var hit = !!(it.target && it.n === +it.target);
  buzz(hit ? 'done' : 'tap');
  App.save();
  if (hit) App.toast('تم الهدف — ' + it.name);
  App.renderKeep();
};
App.actions.tbpre = function () {
  var el = document.getElementById('tb-name');
  if (!el) return;
  el.value = IBR;
  el.focus();
};
App.actions.tbnew = function () { App.tbDel = null; App.tbForm = {}; App.renderKeep(); };
App.actions.tbedit = function (el) { App.tbDel = null; App.tbForm = { id: el.getAttribute('data-id') }; App.renderKeep(); };
App.actions.tbcancel = function () { App.tbForm = null; App.renderKeep(); };
App.actions.tbnum = function (el) {
  var f = document.getElementById('tb-target');
  if (f) { f.value = ar(el.getAttribute('data-n')); f.focus(); }
};
App.actions.tbsave = function () {
  var nameEl = document.getElementById('tb-name'), tEl = document.getElementById('tb-target');
  var name = ((nameEl && nameEl.value) || '').trim().slice(0, 600);
  var target = num(tEl && tEl.value);
  if (!name) { App.toast('اكتب الذكر الأول'); if (nameEl) nameEl.focus(); return; }
  if (!target) { App.toast('اكتب عدد أكبر من صفر'); if (tEl) tEl.focus(); return; }
  if (target > 99999) target = 99999;
  var s = S(), f = App.tbForm || {};
  if (f.id) {
    var it = itemById(f.id);
    if (it) { it.name = name; it.target = target; }
  } else {
    s.items.push({ id: App.uid(), name: name, target: target, n: 0 });
  }
  App.tbForm = null; App.save(); App.renderKeep();
  App.toast('اتحفظت');
};
App.actions.tbzero = function (el) {
  var id = el.getAttribute('data-id'), s = S();
  var _z = itemById(id); if (_z) _z.n = 0;
  App.tbDel = null; App.save(); App.renderKeep();
};
App.actions.tbdel = function (el) {
  var id = el.getAttribute('data-id'), s = S();
  if (App.tbDel !== id) { App.tbDel = id; App.renderKeep(); return; }
  s.items = s.items.filter(function (it) { return it.id !== id; });
  Object.keys(s.log).forEach(function (k) { if (s.log[k] && typeof s.log[k] === 'object') delete s.log[k][id]; });
  App.tbDel = null; App.save(); App.renderKeep();
};
App.actions.tbvib = function (el) {
  var s = S();
  s.haptics = el.getAttribute('data-v') === '1';
  if (s.haptics) buzz('done');
  App.save(); App.renderKeep();
};
App.actions.tbvibtest = function () {
  var s = S();
  if (!s.haptics) { s.haptics = true; }
  buzz('done');
  App.save(); App.renderKeep();
  if (!vibOK()) App.toast('المتصفح مش بيدعم الهزة');
};
})();
