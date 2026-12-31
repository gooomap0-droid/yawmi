/* يومي — مواقيت الصلاة محسوبة على الجهاز (من غير نت ولا سيرفر) + شاشة الصلوات الخمس */
(function () {
'use strict';
var App = window.App;
var ar = App.ar, esc = App.esc, key = App.key;

var NAMES = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
var METHODS = {
  eg: { name: 'الهيئة المصرية للمساحة', fajr: 19.5, isha: 17.5 },
  mwl: { name: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 },
  umm: { name: 'أم القرى (مكة)', fajr: 18.5, ishaMin: 90 },
  isna: { name: 'أمريكا الشمالية (ISNA)', fajr: 15, isha: 15 },
  karachi: { name: 'كراتشي', fajr: 18, isha: 18 }
};
var D2R = Math.PI / 180, R2D = 180 / Math.PI;
function sin(d) { return Math.sin(d * D2R); }
function cos(d) { return Math.cos(d * D2R); }
function tan(d) { return Math.tan(d * D2R); }
function asin(x) { return R2D * Math.asin(x); }
function acos(x) { return R2D * Math.acos(x); }
function atan2(y, x) { return R2D * Math.atan2(y, x); }
function acot(x) { return R2D * Math.atan(1 / x); }
function fixAngle(a) { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
function fixHour(a) { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }
function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}
function sunPos(jd) {
  var D = jd - 2451545.0;
  var g = fixAngle(357.529 + 0.98560028 * D);
  var q = fixAngle(280.459 + 0.98564736 * D);
  var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
  var e = 23.439 - 0.00000036 * D;
  var RA = atan2(cos(e) * sin(L), cos(L)) / 15;
  return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fixHour(RA) };
}
function midDay(jd) { return fixHour(12 - sunPos(jd).eqt); }
function angleTime(angle, jd, ccw, lat) {
  var d = sunPos(jd).decl, noon = midDay(jd);
  var c = (-sin(angle) - sin(d) * sin(lat)) / (cos(d) * cos(lat));
  if (c > 1 || c < -1) return NaN;
  var t = acos(c) / 15;
  return noon + (ccw ? -t : t);
}

function cfg() {
  var s = App.state.prayers;
  if (!s || typeof s !== 'object') s = App.state.prayers = {};
  if (!s.cfg || typeof s.cfg !== 'object') s.cfg = {};
  var c = s.cfg;
  if (typeof c.lat !== 'number') c.lat = 30.0444;
  if (typeof c.lon !== 'number') c.lon = 31.2357;
  if (!METHODS[c.method]) c.method = 'eg';
  if (c.asr !== 'hanafi') c.asr = 'shafi';
  if (!c.off || typeof c.off !== 'object') c.off = {};
  NAMES.forEach(function (n) { if (typeof c.off[n[0]] !== 'number') c.off[n[0]] = 0; });
  return c;
}
function plog() {
  var s = App.state.prayers;
  if (!s || typeof s !== 'object') s = App.state.prayers = {};
  if (!s.log || typeof s.log !== 'object') s.log = {};
  return s.log;
}

function timesFor(date) {
  var c = cfg();
  var jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - c.lon / 360;
  var tz = -date.getTimezoneOffset() / 60;
  var lat = c.lat, M = METHODS[c.method] || METHODS.eg;
  var f = c.asr === 'hanafi' ? 2 : 1;
  var decl = sunPos(jd).decl;
  var out = {};
  out.fajr = angleTime(M.fajr, jd, true, lat);
  out.sunrise = angleTime(0.833, jd, true, lat);
  out.dhuhr = midDay(jd);
  out.asr = angleTime(-acot(f + tan(Math.abs(lat - decl))), jd, false, lat);
  out.maghrib = angleTime(0.833, jd, false, lat);
  out.isha = M.ishaMin ? out.maghrib + M.ishaMin / 60 : angleTime(M.isha, jd, false, lat);
  Object.keys(out).forEach(function (k) {
    out[k] = fixHour(out[k] + tz - c.lon / 15 + (c.off[k] || 0) / 60);
  });
  return out;
}
function fmt(h) {
  if (isNaN(h) || h === undefined) return '—';
  var t = Math.round(h * 60) % 1440, hh = Math.floor(t / 60), mm = t % 60;
  var suffix = hh < 12 ? 'ص' : 'م', h12 = hh % 12; if (h12 === 0) h12 = 12;
  /* all-Arabic numerals app-wide; the digits are kept readable by size, weight and spacing, not by switching to Latin */
  return ar(h12) + ':' + ar(mm < 10 ? '0' + mm : mm) + ' ' + suffix;
}
function nowHours() { var d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
function nextInfo() {
  var now = nowHours(), t = timesFor(new Date());
  for (var i = 0; i < NAMES.length; i++) {
    var at = t[NAMES[i][0]];
    if (at > now + 0.5 / 60) return { id: NAMES[i][0], name: NAMES[i][1], at: at, today: true, left: at - now };
  }
  var tm = new Date(); tm.setDate(tm.getDate() + 1);
  var t2 = timesFor(tm);
  return { id: 'fajr', name: 'الفجر', at: t2.fajr, today: false, left: (24 - now) + t2.fajr };
}
function unit(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return few;
  return many;
}
function leftText(h) {
  var mins = Math.max(0, Math.round(h * 60));
  var hh = Math.floor(mins / 60), mm = mins % 60, parts = [];
  if (hh) parts.push(ar(hh) + ' ' + unit(hh, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'));
  if (mm) parts.push(ar(mm) + ' ' + unit(mm, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة'));
  if (!parts.length) return 'أقل من دقيقة';
  return parts.join(' و');
}
App.prayerTimes = timesFor;
App.prayerCfg = cfg;
App.METHODS = METHODS;
App.prayerNames = NAMES;
App.prayerHint = function () {
  var n = nextInfo();
  return 'افتح الصلوات · ' + n.name + (n.today ? '' : ' بكرة') + ' ' + fmt(n.at) + ' (باقي ' + leftText(n.left) + ')';
};

/* tick the habit only when all five are done */
function syncHabit() {
  var day = plog()[key(new Date())] || {};
  var all = NAMES.every(function (n) { return !!day[n[0]]; });
  if (all) { if (App.tickHabit) App.tickHabit('prayers'); }
  else if (App.unTickHabit) App.unTickHabit('prayers');
}

App.screens.prayers = function () {
  var c = cfg(), day = plog()[key(new Date())] || {}, t = timesFor(new Date());
  var doneCount = NAMES.filter(function (n) { return !!day[n[0]]; }).length;
  var n = nextInfo();
  var html = '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>الصلوات الخمس</h1><div class="sub">' + (doneCount === 5 ? 'خلصت الخمس النهارده' : ar(doneCount) + ' من ٥') + '</div></div></div>';

  html += '<div class="card pad next-p">' +
    '<div class="np-k">الصلاة الجاية</div>' +
    '<div class="np-v">' + esc(n.name) + ' <b>' + fmt(n.at) + '</b>' + (n.today ? '' : ' <span class="np-day">بكرة</span>') + '</div>' +
    '<div class="np-s">باقي ' + leftText(n.left) + '</div></div>';

  html += '<div class="sh"><h2>النهارده</h2><span class="s">دوس على الصلاة لما تخلصها</span></div><div class="list">';
  NAMES.forEach(function (x) {
    var on = !!day[x[0]];
    html += '<button class="prow" data-act="ptoggle" data-p="' + x[0] + '" data-on="' + (on ? 1 : 0) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span class="bx" aria-hidden="true">✓</span>' +
      '<span class="nm">' + x[1] + '</span>' +
      '<span class="tm">' + fmt(t[x[0]]) + '</span></button>';
  });
  html += '</div>';
  html += '<p class="note">المواقيت محسوبة على الجهاز من غير نت. لو مسجدك بيختلف، ظبّط الدقايق أو طريقة الحساب من الإعدادات.</p>';
  return html;
};

App.actions['ptoggle'] = function (t) {
  var p = t.getAttribute('data-p'), k = key(new Date()), log = plog();
  var day = log[k] || (log[k] = {});
  if (day[p]) delete day[p]; else day[p] = 1;
  if (!Object.keys(day).length) delete log[k];
  syncHabit();
  App.save(); App.renderKeep();
};
App.actions['pmethod'] = function (t) {
  var m = t.getAttribute('data-m');
  if (METHODS[m]) { cfg().method = m; App.save(); App.renderKeep(); }
};
App.actions['pasr'] = function (t) {
  var v = t.getAttribute('data-v');
  cfg().asr = v === 'hanafi' ? 'hanafi' : 'shafi';
  App.save(); App.renderKeep();
};
App.actions['poff'] = function (t) {
  var p = t.getAttribute('data-p'), d = +t.getAttribute('data-d') || 0, c = cfg();
  c.off[p] = Math.max(-30, Math.min(60, (c.off[p] || 0) + d));
  App.save(); App.renderKeep();
};
App.actions['pgeo'] = function () {
  if (!navigator.geolocation) { App.toast('الجهاز مش بيدعم تحديد الموقع'); return; }
  App.toast('بحدد موقعك…');
  navigator.geolocation.getCurrentPosition(function (pos) {
    var c = cfg();
    c.lat = Math.round(pos.coords.latitude * 10000) / 10000;
    c.lon = Math.round(pos.coords.longitude * 10000) / 10000;
    c.auto = true;
    App.save(); App.renderKeep(); App.toast('اتظبط على موقعك');
  }, function () { App.toast('معرفتش آخد الموقع. المواقيت على القاهرة.'); }, { timeout: 8000, maximumAge: 600000 });
};
App.actions['pcairo'] = function () {
  var c = cfg(); c.lat = 30.0444; c.lon = 31.2357; c.auto = false;
  App.save(); App.renderKeep(); App.toast('رجعت للقاهرة');
};

/* refresh the countdown as the day passes */
setInterval(function () {
  var h = (location.hash || '#/').replace(/^#/, '');
  if (h !== '/' && h !== '' && h !== '/prayers') return;
  if (App.editing) return;
  var a = document.activeElement;
  if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
  App.renderKeep();
}, 30000);
})();
