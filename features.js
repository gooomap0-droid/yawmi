/* يومي — الأدوات: مؤقت، فلاش كاردز، مصاريف، ختمة، صورة الأسبوع، الوضع الليلي */
(function () {
'use strict';
var App = window.App, DECK = window.YAWMI_DECK || [];
var ar = App.ar, esc = App.esc, key = App.key;
var TOTAL_PAGES = 604;

/* ---------- helpers ---------- */
function tk() { return key(new Date()); }
function bar(title, sub) {
  return '<div class="bar"><button class="back" data-act="back" aria-label="رجوع">›</button>' +
    '<div class="grow"><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div></div>';
}
function habitByKind(kind) {
  return App.state.habits.filter(function (h) { return h.kind === kind; })[0] || null;
}
function tickHabit(kind) {
  var h = habitByKind(kind);
  if (!h) return false;
  var k = tk(), day = App.state.days[k] || (App.state.days[k] = {});
  if (day[h.id]) return false;
  day[h.id] = 1; App.save();
  return true;
}
function unTickHabit(kind) {
  var h = habitByKind(kind);
  if (!h) return;
  var k = tk(), day = App.state.days[k];
  if (day && day[h.id]) { delete day[h.id]; if (!Object.keys(day).length) delete App.state.days[k]; App.save(); }
}
App.tickHabit = tickHabit; App.unTickHabit = unTickHabit;
function sum(o) { var s = 0; Object.keys(o || {}).forEach(function (k) { s += +o[k] || 0; }); return s; }
function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d; }
function dayName(d) { return App.DAYS[(d.getDay() + 1) % 7]; }
function pad(n) { return (n < 10 ? '0' : '') + n; }

/* ---------- theme ---------- */
function applyTheme() {
  var mode = App.state.theme || 'light';
  var dark = mode === 'dark' || (mode === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#141314' : '#faf8f7');
}
App.applyTheme = applyTheme;
if (window.matchMedia) {
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var onChange = function () { if ((App.state.theme || 'light') === 'auto') { applyTheme(); App.renderKeep(); } };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);
}
applyTheme();

App.screens.settings = function () {
  var mode = App.state.theme || 'light';
  var html = bar('الإعدادات', 'الشكل والمواقيت والبيانات');
  html += '<div class="btns"><button class="btn" data-act="go" data-to="#/notifs">الإشعارات</button></div>';
  html += '<div class="sh"><h2>الوضع الليلي</h2></div><div class="card pad">' +
    '<div class="seg">' +
    ['auto', 'light', 'dark'].map(function (m) {
      var label = m === 'auto' ? 'زي الجهاز' : m === 'light' ? 'نهار' : 'ليل';
      return '<button class="segbtn" data-act="theme" data-mode="' + m + '" data-on="' + (mode === m ? 1 : 0) + '">' + label + '</button>';
    }).join('') +
    '</div><p class="hint">«زي الجهاز» معناه يمشي على إعداد الموبايل لوحده.</p></div>';

  if (App.prayerCfg && App.METHODS && App.prayerNames) {
    var c = App.prayerCfg();
    html += '<div class="sh"><h2>مواقيت الصلاة</h2><span class="s">' + (c.auto ? 'موقعك' : 'القاهرة') + '</span></div>';
    html += '<div class="card pad">';
    html += '<div class="field"><label>طريقة الحساب</label>' +
      '<select id="pm-method" class="tbinput hfsel">' +
      Object.keys(App.METHODS).map(function (k) {
        return '<option value="' + k + '"' + (c.method === k ? ' selected' : '') + '>' + esc(App.METHODS[k].name) + '</option>';
      }).join('') + '</select></div>';
    html += '<div class="kv"><span>مذهب العصر</span><span class="seg small">' +
      [['shafi', 'شافعي'], ['hanafi', 'حنفي']].map(function (x) {
        return '<button class="segbtn" data-act="pasr" data-v="' + x[0] + '" data-on="' + (c.asr === x[0] ? 1 : 0) + '">' + x[1] + '</button>';
      }).join('') + '</span></div>';
    App.prayerNames.forEach(function (n) {
      var v = c.off[n[0]] || 0;
      html += '<div class="kv"><span>' + n[1] + '</span><span class="step2"><button data-act="poff" data-p="' + n[0] + '" data-d="-1" aria-label="قلل دقيقة">−</button><b>' + (v > 0 ? '+' : '') + ar(v) + '</b><button data-act="poff" data-p="' + n[0] + '" data-d="1" aria-label="زود دقيقة">+</button></span></div>';
    });
    html += '</div>';
    html += '<div class="btns two"><button class="btn" data-act="pgeo">استخدم موقعي</button><button class="btn ghost" data-act="pcairo">القاهرة</button></div>';
    html += '<p class="note">الحساب بيحصل جوه التطبيق من غير نت. لو مسجدك بيختلف عن الحساب، زوّد أو قلل دقايق لكل صلاة على حدة.</p>';
  }

  html += '<div class="sh"><h2>البيانات</h2></div>';
  html += '<div class="btns"><button class="btn" data-act="export">تصدير البيانات</button><button class="btn" data-act="import">استيراد</button></div>';
  html += '<div class="btns"><button class="btn primary" id="installBtn" data-act="install" hidden>أضف على الشاشة الرئيسية</button></div>';
  html += '<p class="note">كل حاجة محفوظة على الجهاز ده لوحده. مفيش حاجة بتتبعت لأي حد.</p>';
  return html;
};
App.actions['theme'] = function (t) {
  App.state.theme = t.getAttribute('data-mode') || 'light';
  App.save(); applyTheme(); App.renderKeep();
};

/* ---------- الإشعارات ---------- */
/* ===== إعدادات الإشعارات: عبّي القيمتين دول لما يتبعتوا ===== */
var PUSH = { endpoint: 'https://yawmi-push.yawmi-arts.workers.dev', publicKey: '' };
var NOTIFS = [
  { id: 'adhkar_m', t: 'أذكار الصباح', base: 'fajr', body: 'وقت أذكار الصباح', url: './#/adhkar/m' },
  { id: 'adhkar_e', t: 'أذكار المساء', base: 'asr', body: 'وقت أذكار المساء', url: './#/adhkar/e' }
];
function notifStore() {
  var s = App.state.notifs;
  if (!s || typeof s !== 'object') s = App.state.notifs = {};
  if (!Array.isArray(s.custom)) s.custom = [];
  return s;
}
function notifDefault(def) {
  var mins = def && def.base === 'asr' ? 15 * 60 + 30 : 6 * 60 + 30;
  try {
    if (App.prayerTimes) {
      var t = App.prayerTimes(new Date());
      var h = t && def && t[def.base];
      if (typeof h === 'number' && !isNaN(h)) mins = Math.round(h * 60 / 5) * 5;
    }
  } catch (e) {}
  if (mins < 0) mins = 0;
  if (mins > 1439) mins = 1439;
  return mins;
}
function notifGet(id) {
  var s = notifStore();
  var def = NOTIFS.filter(function (x) { return x.id === id; })[0] || { base: 'fajr' };
  if (!s[id] || typeof s[id] !== 'object') s[id] = { on: 1, at: notifDefault(def) };
  if (typeof s[id].at !== 'number') s[id].at = notifDefault(def);
  if (s[id].on === undefined) s[id].on = 1;
  return s[id];
}
function notifCustom(id) {
  var s = notifStore();
  return s.custom.filter(function (x) { return x.id === id; })[0] || null;
}
function notifOne(id) { return notifCustom(id) || notifGet(id); }
function hhmm(m) {
  m = Math.max(0, Math.min(1439, Math.round(m)));
  return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
}
function notifLabel(m) {
  m = Math.max(0, Math.min(1439, Math.round(m)));
  var hh = Math.floor(m / 60), mm = m % 60, h12 = hh % 12;
  if (h12 === 0) h12 = 12;
  return ar(h12) + ':' + (mm < 10 ? '\u0660' : '') + ar(mm) + ' ' + (hh < 12 ? '\u0635' : '\u0645');
}
function notifRow(id, t, at, on, custom) {
  return '<div class="kv"><span class="nname">' +
    (custom ? '<input class="nin" value="' + esc(t) + '" data-nname="' + id + '" aria-label="اسم الإشعار">' : esc(t)) +
    '</span><span class="nrow">' +
    '<span class="ntimewrap"><span class="ntimelbl">' + notifLabel(at) + '</span>' +
    '<input class="ntime" type="time" value="' + hhmm(at) + '" data-ntime="' + id + '" aria-label="الوقت"></span>' +
    '<button class="nsw" data-act="ntog" data-nid="' + id + '" data-on="' + (on ? 1 : 0) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(t) + '"></button>' +
    (custom ? '<button class="ndel" data-act="ndel" data-nid="' + id + '" aria-label="حذف">\u00d7</button>' : '') +
    '</span></div>';
}
function urlB64ToU8(s) {
  var pad = '='.repeat((4 - s.length % 4) % 4);
  var v = (s + pad).replace(/-/g, '+').replace(/_/g, '/');
  var raw = atob(v), out = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
function notifItems() {
  var out = [];
  NOTIFS.forEach(function (d) {
    var st = notifGet(d.id);
    out.push({ id: d.id, title: d.t, body: d.body, time: hhmm(st.at), enabled: !!st.on, url: d.url });
  });
  notifStore().custom.forEach(function (c) {
    out.push({ id: c.id, title: c.t || '', body: 'تذكير من يومي', time: hhmm(c.at), enabled: !!c.on, url: './' });
  });
  return out;
}
function pushDiag(stage, e) {
  if (!PUSH.endpoint) return;
  try {
    fetch(PUSH.endpoint.replace(/\/+$/, '') + '/diag', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stage: stage,
        err: String(e && e.message || e || ''),
        permission: (window.Notification && Notification.permission) || 'none',
        hasSW: 'serviceWorker' in navigator,
        hasPush: 'PushManager' in window,
        endpointSet: !!PUSH.endpoint
      })
    }).catch(function () {});
  } catch (x) {}
}
function pushPost(path, payload, okStage, failStage) {
  if (!PUSH.endpoint) return;
  try {
    fetch(PUSH.endpoint.replace(/\/+$/, '') + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (okStage && r && r.ok) pushDiag(okStage);
    }).catch(function (e) {
      if (failStage) pushDiag(failStage, e);
    });
  } catch (e) {
    if (failStage) pushDiag(failStage, e);
  }
}
function pushStatus() {
  var el = document.getElementById('nstat');
  if (!el) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    el.textContent = Notification.permission === 'denied' ? 'الإشعارات مقفولة من إعدادات المتصفح' : 'محتاج تسمح بالإشعارات من المتصفح';
    return;
  }
  el.textContent = 'محتاج تسمح بالإشعارات من المتصفح';
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
  navigator.serviceWorker.ready.then(function (reg) {
    return reg.pushManager.getSubscription();
  }).then(function (s) {
    var e2 = document.getElementById('nstat');
    if (e2) e2.textContent = s ? 'الإشعارات مفعّلة على الجهاز ✓' : 'محتاج تسمح بالإشعارات من المتصفح';
  }).catch(function () {});
}
function pushUnsub() {
  if (!PUSH.endpoint || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then(function (reg) {
    return reg.pushManager.getSubscription();
  }).then(function (old) {
    if (!old) return;
    var ep = old.endpoint;
    return old.unsubscribe().then(function () { pushPost('/unsubscribe', { endpoint: ep }, null, 'sync-fail'); });
  }).catch(function (e) { pushDiag('sync-fail', e); });
}
function pushSync(sub) {
  if (!PUSH.endpoint) return;
  var items = notifItems();
  var any = items.some(function (x) { return x.enabled; });
  if (!any) { pushUnsub(); return; }
  if (sub) { pushPost('/subscribe', { subscription: sub, tz: 'Africa/Cairo', items: items }, 'subscribe-ok', 'sync-fail'); return; }
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then(function (reg) {
    return reg.pushManager.getSubscription();
  }).then(function (old) {
    if (old) pushPost('/subscribe', { subscription: old.toJSON ? old.toJSON() : old, tz: 'Africa/Cairo', items: items }, 'subscribe-ok', 'sync-fail');
    else pushSubscribe();
  }).catch(function (e) { pushDiag('sync-fail', e); });
}
/* المفتاح بييجي من الـworker نفسه (مش ثابت في الكود) */
function pushKey(done) {
  if (!PUSH.endpoint) return;
  if (PUSH.publicKey) { done(); return; }
  fetch(PUSH.endpoint.replace(/\/+$/, '') + '/vapid').then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.publicKey) PUSH.publicKey = j.publicKey;
    if (PUSH.publicKey) done();
    else pushDiag('subscribe-fail', 'no vapid key');
  }).catch(function (e) { pushDiag('subscribe-fail', e); });
}
var pushBusy = false;
function pushSubscribe(tried) {
  if (!PUSH.endpoint) return;
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { pushDiag('subscribe-fail', 'no push support'); return; }
  if (pushBusy) return;
  pushBusy = true;
  setTimeout(function () { pushBusy = false; }, 20000);
  pushKey(function () {
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (old) {
        /* اشتراك موجود على الجهاز؟ بنستخدمه زي ما هو — مفيش subscribe جديد */
        if (old) { pushSync(old.toJSON ? old.toJSON() : old); return; }
        return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToU8(PUSH.publicKey) })
          .then(function (sub) { pushDiag('sub-new'); pushSync(sub.toJSON ? sub.toJSON() : sub); });
      });
    }).catch(function (e) {
      /* لو فيه اشتراك قديم بمفتاح تاني، نلغيه ونجرب مرة واحدة */
      if (!tried && e && e.name === 'InvalidStateError') {
        navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
          .then(function (old) { return old ? old.unsubscribe() : null; })
          .then(function () { pushBusy = false; pushSubscribe(true); })
          .catch(function (e2) { pushBusy = false; pushDiag('subscribe-fail', e2); });
        return;
      }
      pushDiag('subscribe-fail', e);
    }).then(function () { pushBusy = false; }, function () { pushBusy = false; });
  });
}
/* تسجيل الاشتراك أول ما التطبيق يفتح (لو الإذن متاح) — من غير أي طلب إذن */
function pushBoot() {
  try {
    if (!PUSH.endpoint) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { pushDiag('boot-fail', 'no push support'); return; }
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (old) {
      /* الاشتراك موجود؟ بنبعته للـworker يحدّث المواعيد — مفيش اشتراك جديد */
      if (old) { pushSync(old.toJSON ? old.toJSON() : old); return; }
      pushSubscribe();
    }).catch(function (e) { pushDiag('boot-fail', e); });
  } catch (e) { pushDiag('boot-fail', e); }
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function () { setTimeout(pushBoot, 1500); });
} else {
  setTimeout(pushBoot, 1500);
}
App.screens.notifs = function () {
  var s = notifStore();
  var html = bar('الإشعارات', '');
  html += '<div class="card pad">';
  NOTIFS.forEach(function (d) { var st = notifGet(d.id); html += notifRow(d.id, d.t, st.at, st.on, false); });
  s.custom.forEach(function (c) { html += notifRow(c.id, c.t, c.at, c.on, true); });
  html += '</div>';
  html += '<div class="btns"><button class="btn" data-act="nadd">+ أضف إشعار</button></div>';
  html += '<p class="note" id="nstat">' + (('Notification' in window && Notification.permission === 'granted') ? '' : (('Notification' in window && Notification.permission === 'denied') ? 'الإشعارات مقفولة من إعدادات المتصفح' : 'محتاج تسمح بالإشعارات من المتصفح')) + '</p>';
  setTimeout(pushStatus, 0);
  return html;
};
App.actions['ntog'] = function (t) {
  var st = notifOne(t.getAttribute('data-nid'));
  var on = !st.on;
  st.on = on ? 1 : 0;
  App.save();
  if (on && 'Notification' in window && Notification.permission === 'denied') {
    st.on = 0; App.save(); App.toast('الإشعارات مقفولة من المتصفح'); App.renderKeep(); return;
  }
  if (on && 'Notification' in window && Notification.permission !== 'granted') {
    App.renderKeep();
    Notification.requestPermission().then(function (r) {
      if (r === 'granted') { pushSubscribe(); }
      else { st.on = 0; App.save(); App.toast('الإشعارات مقفولة من المتصفح'); }
      App.renderKeep();
    }).catch(function () {});
    return;
  }
  if (on) pushSubscribe(); else pushSync();
  App.renderKeep();
};
App.actions['nadd'] = function () {
  var s = notifStore();
  var now = new Date();
  var at = Math.min(1439, now.getHours() * 60 + now.getMinutes() + 60);
  s.custom.push({ id: 'n' + Date.now().toString(36), t: '', at: at, on: 1 });
  App.save(); pushSync(); App.renderKeep();
  var ins = document.querySelectorAll('input[data-nname]');
  if (ins.length) { var last = ins[ins.length - 1]; last.focus(); }
};
App.actions['ndel'] = function (t) {
  var s = notifStore();
  var id = t.getAttribute('data-nid');
  s.custom = s.custom.filter(function (x) { return x.id !== id; });
  App.save(); pushSync(); App.renderKeep();
};
document.getElementById('app').addEventListener('change', function (e) {
  var el = e.target;
  if (!el || !el.getAttribute) return;
  var nid = el.getAttribute('data-ntime');
  if (!nid) return;
  var m = /^(\d{1,2}):(\d{2})$/.exec(el.value || '');
  if (!m) return;
  var st = notifOne(nid);
  st.at = (+m[1]) * 60 + (+m[2]);
  App.save(); pushSync();
  var lbl = el.parentNode && el.parentNode.querySelector('.ntimelbl');
  if (lbl) lbl.textContent = notifLabel(st.at);
});
document.getElementById('app').addEventListener('input', function (e) {
  var el = e.target;
  if (!el || !el.getAttribute) return;
  var nid = el.getAttribute('data-nname');
  if (!nid) return;
  var c = notifCustom(nid);
  if (!c) return;
  c.t = (el.value || '').slice(0, 40);
  App.save(); pushSync();
});

/* ---------- timer ---------- */
function T() {
  var s = App.state.timer;
  if (!s || typeof s !== 'object') s = App.state.timer = {};
  if (typeof s.preset !== 'number') s.preset = 25;
  if (typeof s.startedAt !== 'number') s.startedAt = 0;
  if (typeof s.acc !== 'number') s.acc = 0;
  if (!s.log || typeof s.log !== 'object') s.log = {};
  return s;
}
function elapsedMs() { var s = T(); return s.acc + (s.startedAt ? Date.now() - s.startedAt : 0); }
function totalMs() { return T().preset * 60000; }
function remainingMs() { return Math.max(0, totalMs() - elapsedMs()); }
function mmss(ms) {
  var t = Math.ceil(ms / 1000), m = Math.floor(t / 60), s = t % 60;
  return ar(m) + ':' + ar(pad(s));
}
function stopTimer() { var s = T(); s.acc = elapsedMs(); s.startedAt = 0; App.save(); }
function resetTimer() { var s = T(); s.acc = 0; s.startedAt = 0; App.save(); }

function finishTimer() {
  var s = T(), mins = s.preset;
  var k = tk();
  s.log[k] = (s.log[k] || 0) + mins;
  s.acc = 0; s.startedAt = 0;
  var ticked = tickHabit('timer');
  App.save();
  chime();
  App.toast(ticked ? 'خلصت ' + ar(mins) + ' دقيقة ✓ واتعلّم على البادج' : 'خلصت ' + ar(mins) + ' دقيقة ✓');
  App.renderKeep();
}
function chime() {
  try {
    if (navigator.vibrate) navigator.vibrate([120, 80, 120, 80, 200]);
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    var ac = new Ctx(), t0 = ac.currentTime;
    [0, 0.28, 0.56].forEach(function (off, i) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = i === 2 ? 880 : 660;
      g.gain.setValueAtTime(0.0001, t0 + off);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + off + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + 0.24);
      o.connect(g); g.connect(ac.destination);
      o.start(t0 + off); o.stop(t0 + off + 0.26);
    });
    setTimeout(function () { try { ac.close(); } catch (e) {} }, 1400);
  } catch (e) {}
}

App.screens.timer = function () {
  var s = T(), rem = remainingMs(), running = !!s.startedAt, pct = totalMs() ? 1 - rem / totalMs() : 0;
  var html = bar('مؤقت التركيز', 'اقعد على الشغلة وبلاش تليفون');
  html += '<div class="card pad center">' +
    '<div class="clock" id="clock">' + mmss(rem) + '</div>' +
    '<div class="cbar"><span id="cbar" style="width:' + (pct * 100).toFixed(1) + '%"></span></div>' +
    '<div class="hint" id="tstate">' + (running ? 'شغال…' : rem < totalMs() ? 'واقف مؤقتًا' : 'جاهز تبدأ') + '</div>' +
    '<div class="btns center-btns">' +
    (running ? '<button class="btn" data-act="t-pause">وقف مؤقت</button>'
             : '<button class="btn primary" data-act="t-start">' + (rem < totalMs() && rem > 0 ? 'كمّل' : 'ابدأ') + '</button>') +
    '<button class="btn ghost" data-act="t-reset">صفّر</button>' +
    '</div></div>';
  html += '<div class="sh"><h2>المدة</h2></div><div class="list"><div class="chips wrap">' +
    [15, 25, 5].map(function (m) {
      return '<button class="chip-btn" data-act="t-preset" data-min="' + m + '" data-on="' + (s.preset === m ? 1 : 0) + '">' + ar(m) + ' دقيقة</button>';
    }).join('') +
    '<button class="chip-btn" data-act="t-custom" data-on="0">مخصص…</button>' +
    '</div></div>';
  var today = s.log[tk()] || 0, week = 0;
  for (var i = 0; i < 7; i++) week += s.log[key(daysAgo(i))] || 0;
  html += '<div class="card pad"><div class="kv"><span>النهارده</span><b>' + ar(today) + ' دقيقة</b></div>' +
    '<div class="kv"><span>آخر ٧ أيام</span><b>' + ar(week) + ' دقيقة</b></div></div>';
  html += '<p class="note">المؤقت بيحسب من الساعة مش من العدّاد، فلو الشاشة قفلت أو خرجت ورجعت بيكمل صح. لما يخلص بيتعلّم على بند الكود لوحده.</p>';
  return html;
};
App.actions['t-start'] = function () {
  var s = T();
  if (s.acc >= totalMs()) s.acc = 0;
  s.startedAt = Date.now(); App.save(); App.renderKeep();
};
App.actions['t-pause'] = function () { stopTimer(); App.renderKeep(); };
App.actions['t-reset'] = function () { resetTimer(); App.renderKeep(); };
App.actions['t-preset'] = function (t) {
  var m = +t.getAttribute('data-min') || 25;
  var s = T(); s.preset = m; s.acc = 0; s.startedAt = 0; App.save(); App.renderKeep();
};
App.actions['t-custom'] = function () {
  var v = window.prompt('عدد الدقايق (١ إلى ١٢٠)', '40');
  if (v === null) return;
  var m = parseInt(String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10);
  if (!m || m < 1 || m > 120) { App.toast('اكتب رقم من ١ لـ ١٢٠'); return; }
  var s = T(); s.preset = m; s.acc = 0; s.startedAt = 0; App.save(); App.renderKeep();
};

/* global ticker: updates the clock and finishes the session even after reload */
setInterval(function () {
  var s = T();
  if (!s.startedAt && !document.getElementById('clock')) return;
  if (s.startedAt && remainingMs() <= 0) { finishTimer(); return; }
  var el = document.getElementById('clock');
  if (el) {
    el.textContent = mmss(remainingMs());
    var bar = document.getElementById('cbar');
    if (bar) bar.style.width = ((1 - remainingMs() / totalMs()) * 100).toFixed(1) + '%';
  }
}, 500);

/* ---------- flashcards ---------- */
var flip = false, cardView = -1, logOpen = -1;
function CD() {
  var s = App.state.cards;
  if (!s || typeof s !== 'object') s = App.state.cards = {};
  return s;
}
var PER_DEF = 5, PER_CHOICES = [5, 10, 15, 20];
function cardsPer() {
  var n = +CD().per;
  if (!(n > 0 && n <= 100)) n = PER_DEF;
  return Math.round(n);
}
function countText(n) {
  if (n === 1) return 'تعبير واحد';
  if (n === 2) return 'تعبيرين';
  return ar(n) + (n <= 10 ? ' تعبيرات' : ' تعبير');
}
function perLabel(n) { return countText(n) + ' في اليوم'; }
function numFrom(v) {
  var t = String(v || '').replace(/[\u0660-\u0669]/g, function (c) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(c)); });
  var m = t.match(/\d{1,3}/);
  return m ? +m[0] : 0;
}
function setCardsPer(n) {
  n = Math.round(+n || 0);
  if (!(n > 0)) { App.toast('اكتب رقم من ١ لـ ١٠٠'); return; }
  n = Math.min(100, n);
  var c = CD();
  c.per = n;
  if (c.sess && typeof c.sess === 'object') {
    Object.keys(c.sess).forEach(function (kk) { if (c.sess[kk] && typeof c.sess[kk] === 'object') { c.sess[kk].day = null; c.sess[kk].flip = false; } });
  }
  todayQueue();
  cardView = -1; flip = false;
  App.save();
  App.renderKeep();
  var t = Math.min(n, deckList().length);
  if (n > deckList().length) App.toast('المجموعة فيها ' + ar(deckList().length) + ' بس، فجلسة النهارده هتبقى ' + ar(t) + ' بدل ' + ar(n));
  else App.toast('جلسة النهارده ' + countText(t));
}
/* مجموعتين: تعبيرات عامة، ومصطلحات شغل (مقاولات وجودة) */
function deckKey() { return CD().deck === 'work' ? 'work' : 'gen'; }
function deckOf(k) { return k === 'work' ? (window.YAWMI_DECK_WORK || []) : DECK; }
function deckList() { return deckOf(deckKey()); }
function deckName(k) { return k === 'work' ? 'شغل وQC' : 'تعبيرات عامة'; }
/* كل مجموعة ليها جلسة النهارده بتاعتها، فالتبديل بينهم ما بيضيّعش تقدم التانية */
function sess() {
  var c = CD();
  if (!c.sess || typeof c.sess !== 'object') {
    c.sess = {};
    if (Array.isArray(c.queue)) {
      c.sess.gen = { day: c.day, per: c.per, want: c.want, queue: c.queue, pos: c.pos, knew: c.knew || [], miss: c.miss || [], flip: c.flip, fPos: c.fPos };
    }
  }
  var k = deckKey(), s = c.sess[k];
  if (!s || typeof s !== 'object') s = c.sess[k] = {};
  return s;
}
function todayQueue() {
  var s = sess(), k = tk(), deck = deckList(), n = deck.length, per = cardsPer(), want = Math.min(per, n);
  if (s.day !== k || s.per !== per || !Array.isArray(s.queue) || s.want !== want) {
    var start = n ? (App.dayIndex() * per) % n : 0, ids = [];
    for (var i = 0; i < want; i++) ids.push((start + i) % n);
    s.day = k; s.per = per; s.want = want; s.queue = ids; s.pos = 0; s.knew = []; s.miss = []; s.flip = false; s.fPos = 0;
    App.save();
  }
  return s;
}
function perCard(want) {
  var per = cardsPer(), custom = PER_CHOICES.indexOf(per) < 0;
  var o = '<div class="card pad" style="margin-top:12px">' +
    '<div class="tblab" style="font-size:12.5px;color:var(--muted);margin:0 0 8px">كام تعبير في اليوم</div>' +
    '<div class="chips wrap hfw">';
  PER_CHOICES.forEach(function (n) {
    o += '<button class="chip-btn" data-act="cards-per" data-n="' + n + '" data-on="' + (per === n ? 1 : 0) + '">' + ar(n) + '</button>';
  });
  o += '</div>';
  o += '<div class="hfwe"><input id="cfWords" inputmode="numeric" maxlength="3" placeholder="رقم تاني" value="' + (custom ? ar(per) : '') + '" aria-label="عدد التعبيرات في اليوم">' +
    '<button class="btn" data-act="cards-perset">حدّد</button></div>' +
    '<p class="note" style="margin:6px 0 0">العدد بيتحفظ على جهازك، ويفضل زي ما هو.</p>';
  if (per > deckList().length) {
    o += '<p class="note" style="margin:6px 0 0">المجموعة فيها ' + ar(deckList().length) + ' بس، فجلسة النهارده هتبقى ' + ar(want) + ' بدل ' + ar(per) + '.</p>';
  }
  return o + '</div>';
}
function markSeen(i) {
  var c = App.state.cards;
  if (!Array.isArray(c.seen)) c.seen = [];
  c.seen.push({ i: i, d: tk(), k: deckKey() });
  if (c.seen.length > 400) c.seen = c.seen.slice(-400);
}
function seenUnique() {
  var c = App.state.cards, list = Array.isArray(c.seen) ? c.seen : [], out = [], seen = {};
  for (var i = list.length - 1; i >= 0; i--) {
    var r = list[i];
    if (!r || typeof r.i !== 'number') continue;
    var key = (r.k === 'work' ? 'work' : 'gen') + ':' + r.i;
    if (seen[key]) continue;
    seen[key] = 1; out.push(r);
  }
  return out;
}
function seenCount() { return seenUnique().length; }
var SPK = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z"/><path d="M15.4 9a4.2 4.2 0 0 1 0 6"/><path d="M17.8 6.6a7.4 7.4 0 0 1 0 10.8"/></svg>';
function enVoice() {
  if (!window.speechSynthesis || !speechSynthesis.getVoices) return null;
  var vs = speechSynthesis.getVoices() || [], i, want = ['en-GB', 'en-US', 'en-AU', 'en'];
  for (i = 0; i < want.length; i++) {
    var loc = vs.filter(function (v) { return (v.lang || '').replace('_', '-').indexOf(want[i]) === 0 && v.localService; });
    if (loc.length) return loc[0];
  }
  for (i = 0; i < want.length; i++) {
    var any = vs.filter(function (v) { return (v.lang || '').replace('_', '-').indexOf(want[i]) === 0; });
    if (any.length) return any[0];
  }
  return null;
}
function canSpeak() { return !!enVoice(); }
function say(text) {
  if (!window.speechSynthesis || !text) return false;
  try {
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    var v = enVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
    u.rate = 0.9; u.pitch = 1; u.volume = 1;
    speechSynthesis.speak(u);
    return true;
  } catch (e) { return false; }
}
if (window.speechSynthesis && speechSynthesis.addEventListener) {
  speechSynthesis.addEventListener('voiceschanged', function () {
    var h = location.hash || '';
    if (h.indexOf('cards') >= 0 || h.indexOf('seen') >= 0) App.renderKeep();
  });
}
App.screens.cards = function () {
  var deck = deckList();
  if (!deck.length) return bar('فلاش كاردز', '') + '<div class="card pad">مفيش تعبيرات.</div>';
  var s = todayQueue(), total = s.queue.length, n = seenCount();
  /* الكشف محفوظ في بيانات جلسة النهارده، فأي إعادة تحميل أو إعادة رسم ما تقلبش الكارت تاني */
  flip = !!s.flip && +s.fPos === s.pos;
  var html = bar('فلاش كاردز', deckName(deckKey()) + ' · ' + perLabel(s.want || Math.min(cardsPer(), deck.length)));
  html += '<div class="seg adhseg">' +
    '<button class="segbtn" data-act="deck" data-k="gen" data-on="' + (deckKey() === 'gen' ? 1 : 0) + '">تعبيرات عامة</button>' +
    '<button class="segbtn" data-act="deck" data-k="work" data-on="' + (deckKey() === 'work' ? 1 : 0) + '">شغل وQC</button>' +
    '</div>';
  var pastBtn = '<div class="btns"><button class="btn ghost block" data-act="go" data-to="#/seen">' +
    (n ? 'سجل الكلمات (' + ar(n) + ')' : 'سجل الكلمات') + '</button></div>';

  if (cardView >= 0 && cardView < s.pos) {
    var rw = deck[s.queue[cardView]] || ['—', '—', '—', '', ''];
    var rspk = canSpeak() ? '<button class="spk" data-act="say" data-i="' + s.queue[cardView] + '" data-what="chunk" aria-label="اسمع التعبير">' + SPK + '</button>' : '';
    html += '<div class="card pad center">' +
      '<div class="cardtop"><span class="hint">مراجعة تعبير ' + ar(cardView + 1) + ' من ' + ar(total) + '</span>' + rspk + '</div>' +
      '<div class="flipcard ro">' +
      '<div class="word">' + esc(rw[0]) + '</div>' +
      '<div class="struct">' + esc(rw[4] || '') + ' <span class="mu">(' + esc(rw[1]) + ')</span></div>' +
      '<div class="ex">' + esc(rw[2]) + '</div>' +
      (rw[3] ? '<div class="ex-ar">(' + esc(rw[3]) + ')</div>' : '') +
      '</div></div>';
    html += '<div class="btns two">' +
      '<button class="btn" data-act="cback"' + (cardView <= 0 ? ' disabled' : '') + '>اللي قبله</button>' +
      '<button class="btn" data-act="cnext">اللي بعده</button></div>' +
      '<div class="btns"><button class="btn primary block" data-act="ccurrent">رجوع للتعبير الحالي</button></div>' +
      '<p class="note">دي مراجعة بس: مش بتغيّر تقدمك ولا بتسألك تاني.</p>';
    html += pastBtn;
    return html;
  }

  cardView = -1;
  if (s.pos >= total) {
    var h = habitByKind('cards');
    tickHabit('cards');
    html += '<div class="card pad center"><div class="big-emoji">✓</div>' +
      '<div class="done-t">خلصت تعبيرات النهارده</div>' +
      '<p class="hint">عرفت ' + ar(s.knew.length) + ' من ' + ar(total) + '. ' +
      (h ? 'واتعلّم على بند «' + esc(h.name) + '».' : '') + '</p></div>';
    html += '<div class="btns"><button class="btn" data-act="go" data-to="#/home">رجوع للرئيسية</button></div>';
    html += pastBtn;
    html += perCard(s.want);
    return html;
  }
  var w = deck[s.queue[s.pos]] || ['—', '—', '—', '', ''];
  var spkBtn = canSpeak() ? '<button class="spk" data-act="say" data-i="' + s.queue[s.pos] + '" data-what="chunk" aria-label="اسمع التعبير">' + SPK + '</button>' : '';
  html += '<div class="card pad center">' +
    '<div class="cardtop"><span class="hint">تعبير ' + ar(s.pos + 1) + ' من ' + ar(total) + '</span>' + spkBtn + '</div>' +
    '<button class="flipcard" data-act="flip" data-on="' + (flip ? 1 : 0) + '">' +
    '<div class="word">' + esc(w[0]) + '</div>' +
    (flip ? '<div class="struct">' + esc(w[4] || '') + ' <span class="mu">(' + esc(w[1]) + ')</span></div>' + '<div class="ex">' + esc(w[2]) + '</div>' + (w[3] ? '<div class="ex-ar">(' + esc(w[3]) + ')</div>' : '') +
      (w[5] ? '<div class="ex2"><span class="ex2lab">مثال تاني</span><div class="ex">' + esc(w[5]) + '</div>' + (w[6] ? '<div class="ex-ar">(' + esc(w[6]) + ')</div>' : '') + '</div>' : '') : '<div class="tapme">دوس تشوف المعنى</div>') +
    '</button></div>';
  if (flip) {
    html += '<div class="btns two"><button class="btn" data-act="miss">مش عارفها</button>' +
      '<button class="btn primary" data-act="knew">عرفتها</button></div>';
  } else {
    html += '<div class="btns"><button class="btn primary block" data-act="flip">اقلب الكارت</button></div>';
  }
  if (s.pos > 0) {
    html += '<div class="btns"><button class="btn ghost block" data-act="cback">شوف اللي قبله</button></div>';
  }
  html += pastBtn;
  html += '<p class="note">اللي بتغلط فيه بيرجعلك تاني في نفس الجلسة. لما تخلص جلسة النهارده البند بيتعلّم لوحده.</p>';
  html += perCard(s.want);
  return html;
};
App.screens.seen = function () {
  var list = seenUnique();
  var html = bar('سجل الكلمات', list.length ? ar(list.length) + ' تعبير' : '');
  if (!list.length) {
    return html + '<div class="card pad center"><div class="hint">لسه مفيش تعبيرات اتذاكرت. أول تعبير تخلصه في فلاش كاردز هيظهر هنا.</div></div>' +
      '<div class="btns"><button class="btn" data-act="go" data-to="#/cards">افتح فلاش كاردز</button></div>';
  }
  html += '<div class="list">';
  list.forEach(function (r) {
    var w = deckOf(r.k)[r.i];
    if (!w) return;
    var open = logOpen === r.i;
    var rk = r.k === 'work' ? 'work' : 'gen';
    var sp = canSpeak() ? '<button class="spk sm2" data-act="say" data-i="' + r.i + '" data-k="' + rk + '" data-what="chunk" aria-label="اسمع التعبير">' + SPK + '</button>' : '';
    html += '<div class="seenrow' + (open ? ' open' : '') + '" data-act="sopen" data-i="' + r.i + '" role="button" tabindex="0">' +
      '<div class="srowtop"><div class="sc">' + esc(w[0]) + '</div>' + sp + '</div>' +
      '<div class="sm">' + esc(w[1]) + '</div>' +
      '<div class="sx">' + esc(w[4] || '') + '</div>' +
      (open ? '<div class="sx2">' +
        '<div class="ex">' + esc(w[2]) + '</div>' +
        (w[3] ? '<div class="ex-ar">(' + esc(w[3]) + ')</div>' : '') +
        (w[5] ? '<div class="ex2"><span class="ex2lab">مثال تاني</span><div class="ex">' + esc(w[5]) + '</div>' + (w[6] ? '<div class="ex-ar">(' + esc(w[6]) + ')</div>' : '') + '</div>' : '') +
        (canSpeak() ? '<div class="exsay"><button class="btn ghost tiny" data-act="say" data-i="' + r.i + '" data-k="' + rk + '" data-what="ex">اسمع المثال</button></div>' : '') +
        '</div>' : '') +
      '</div>';
  });
  html += '</div>';
  html += '<p class="note">دوس على أي تعبير يفتحلك المثال بتاعه، ودوس تاني يقفله. كل تعبير بيظهر مرة واحدة، وآخر واحد ذاكرته فوق، والسجل محفوظ على الجهاز لوحده. التعبيرات اللي ذاكرتها قبل التحديث ده مش مسجلة.</p>';
  return html;
};
App.actions['say'] = function (t) {
  var i = +t.getAttribute('data-i'), k = t.getAttribute('data-k'), w = (k ? deckOf(k) : deckList())[i];
  if (!w) return;
  var what = t.getAttribute('data-what') || 'chunk';
  say(what === 'ex' ? w[2] : w[0]);
};
App.actions['sopen'] = function (t) {
  var i = +t.getAttribute('data-i'), y = window.scrollY;
  logOpen = (logOpen === i ? -1 : i);
  App.renderKeep();
  window.scrollTo(0, y);
};
App.actions['cback'] = function () { var s = todayQueue(); var v = cardView < 0 ? s.pos - 1 : cardView - 1; cardView = Math.max(0, v); flip = true; s.flip = true; s.fPos = s.pos; App.save(); App.renderKeep(); };
App.actions['cnext'] = function () { var s = todayQueue(); if (cardView < 0) return; cardView = cardView + 1 >= s.pos ? -1 : cardView + 1; App.renderKeep(); };
App.actions['ccurrent'] = function () { cardView = -1; App.renderKeep(); };
App.actions['flip'] = function () {
  var s = todayQueue();
  flip = !(!!s.flip && +s.fPos === s.pos);
  s.flip = flip; s.fPos = s.pos;
  App.save(); App.renderKeep();
};
App.actions['deck'] = function (t) {
  var k = t.getAttribute('data-k') === 'work' ? 'work' : 'gen';
  if (deckKey() === k) return;
  CD().deck = k;
  flip = false; cardView = -1;
  App.save(); App.renderKeep();
};
App.actions['cards-per'] = function (t) { var n = +t.getAttribute('data-n') || 0; if (n) setCardsPer(n); };
App.actions['cards-perset'] = function () { var el = document.getElementById('cfWords'); setCardsPer(numFrom(el ? el.value : '')); };
App.actions['knew'] = function () {
  var s = todayQueue();
  markSeen(s.queue[s.pos]);
  s.knew.push(s.queue[s.pos]); s.pos++; flip = false; s.flip = false; cardView = -1; App.save(); App.renderKeep();
};
App.actions['miss'] = function () {
  var s = todayQueue(), id = s.queue[s.pos];
  s.miss.push(id); s.pos++;
  var again = s.miss.filter(function (x) { return x === id; }).length;
  /* اللي اتغلط فيه بيرجع تاني بس بعد كارتين على الأقل، ومش بيرجع خالص لو مفيش غير كارت واحد أو مفيش حاجة بعده */
  if (again < 2 && s.queue.length - s.pos >= 2) s.queue.splice(s.pos + 2, 0, id);
  markSeen(id);
  flip = false; s.flip = false; cardView = -1; App.save(); App.renderKeep();
};

/* ---------- money ---------- */
var CATS_DEFAULT = ['أكل', 'مواصلات', 'شغل', 'فواتير', 'بيت', 'نت وتليفون', 'خروجات', 'دروس وكورسات', 'تاني'];
var catSel = null;
function M() {
  var s = App.state.money;
  if (!s || typeof s !== 'object') s = App.state.money = {};
  if (!Array.isArray(s.entries)) s.entries = [];
  if (!Array.isArray(s.cats) || !s.cats.length) s.cats = CATS_DEFAULT.slice();
  return s;
}
function moneyOf(list) { return list.reduce(function (a, e) { return a + (+e.amt || 0); }, 0); }
function fmt(n) {
  var v = Math.round(n * 100) / 100;
  return ar(String(v).replace('.', '٫'));
}
function catsOf() { return M().cats; }
function catCur() {
  var c = catsOf();
  return catSel && c.indexOf(catSel) >= 0 ? catSel : c[0];
}
function moneyMonth() {
  return App.mMonth && /^\d{4}-\d{2}$/.test(App.mMonth) ? App.mMonth : tk().slice(0, 7);
}
function monthLabel(ym) { return App.MONTHS[+ym.slice(5, 7) - 1] + ' ' + ar(+ym.slice(0, 4)); }
function shiftMonth(ym, d) {
  var y = +ym.slice(0, 4), mo = +ym.slice(5, 7) - 1 + d;
  var dt = new Date(y, mo, 1);
  return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2);
}
function dayLabel(k) {
  var p = String(k).split('-');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  return App.DAYS[(d.getDay() + 1) % 7] + ' ' + ar(+p[2]) + ' ' + App.MONTHS[+p[1] - 1];
}
document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'pm-method') {
    var pm = e.target.value;
    if (App.METHODS && App.METHODS[pm] && App.prayerCfg) { App.prayerCfg().method = pm; App.save(); App.renderKeep(); }
    return;
  }
  if (e.target && e.target.id === 'mDate') {
    var lbl = document.getElementById('mDateLbl');
    if (lbl) lbl.textContent = dayLabel(e.target.value || tk());
  }
});
/* بعد ما إعادة الرسم بترجّع اللي المستخدم كتبه، نحدّث اسم اليوم جنب خانة التاريخ */
App.afterDrafts = function () {
  var dd = document.getElementById('mDate'), lbl = document.getElementById('mDateLbl');
  if (dd && lbl && /^\d{4}-\d{2}-\d{2}$/.test(dd.value || '')) lbl.textContent = dayLabel(dd.value);
};
function moneyEdit() {
  var id = App.mEdit;
  if (!id) return null;
  return M().entries.filter(function (e) { return e.id === id; })[0] || null;
}
App.screens.money = function () {
  var m = M(), k = tk(), ym = moneyMonth(), ed = moneyEdit();
  var cats = catsOf();
  var cur = catSel && cats.indexOf(catSel) >= 0 ? catSel : (ed ? (ed.cat || cats[0]) : cats[0]);
  var today = m.entries.filter(function (e) { return e.day === k; });
  var inMonth = m.entries.filter(function (e) { return String(e.day).slice(0, 7) === ym; });
  var byCat = {};
  inMonth.forEach(function (e) { var c = e.cat || 'تاني'; byCat[c] = (byCat[c] || 0) + (+e.amt || 0); });
  var maxCat = Math.max.apply(null, Object.keys(byCat).map(function (c) { return byCat[c]; }).concat([1]));

  var showForm = !!ed || !!App.mForm;
  var html = bar('المصروفات', ed ? 'بتعدّل حركة' : 'كل مصاريفك في مكان واحد');
  if (!showForm) {
    html += '<button class="btn primary block" data-act="mform" style="margin-bottom:12px">+ سجّل مصروف</button>';
  }
  if (showForm) html += '<div class="card pad">' +
    '<div class="field"><label>المبلغ</label><input id="mAmt" data-draft="1" inputmode="decimal" placeholder="٥٠" autocomplete="off" value="' + (ed ? String(ed.amt) : '') + '" style="direction:ltr;text-align:left"></div>' +
    '<div class="field"><label>التاريخ</label><div class="dtwrap"><input id="mDate" data-draft="1" type="date" value="' + esc(ed ? ed.day : k) + '" max="' + k + '" aria-label="تاريخ المصروف"><span class="dtlabel" id="mDateLbl">' + dayLabel(ed ? ed.day : k) + '</span></div></div>' +
    '<div class="field"><label>ملاحظة (اختياري)</label><input id="mNote" data-draft="1" placeholder="مثلاً: غدا" maxlength="40" value="' + esc(ed ? (ed.note || '') : '') + '"></div>' +
    '<div class="field"><label>القسم</label><div class="chips wrap">' +
    cats.map(function (c) {
      return '<button class="chip-btn" data-act="mcat" data-cat="' + esc(c) + '" data-on="' + (cur === c ? 1 : 0) + '">' + esc(c) + '</button>';
    }).join('') + '</div></div>' +
    (App.mCatEdit
      ? '<div class="list mcats">' + cats.map(function (c) {
        return '<div class="mrow2"><span class="t">' + esc(c) + '</span><button class="del" data-act="mcatdel" data-cat="' + esc(c) + '">حذف</button></div>';
      }).join('') + '</div>' +
      '<div class="field" style="margin-top:10px"><input id="mNewCat" data-draft="1" placeholder="اسم القسم الجديد" maxlength="18"></div>' +
      '<button class="btn block" data-act="mcatadd">أضف قسم</button>' +
      '<button class="btn ghost block" data-act="mcatedit" style="margin-top:8px">خلصت</button>'
      : '<button class="btn ghost block" data-act="mcatedit">تعديل الأقسام</button>') +
    '<button class="btn primary block" data-act="' + (ed ? 'msave' : 'madd') + '" style="margin-top:12px">' + (ed ? 'احفظ التعديل' : 'سجّل') + '</button>' +
    (ed ? '<button class="btn block" data-act="mcancel" style="margin-top:8px">إلغاء</button>'
      : '<button class="btn block" data-act="mform" data-on="0" style="margin-top:8px">إغلاق</button>') +
    '</div>';

  html += '<div class="card pad"><div class="kv"><span>النهارده</span><b>' + fmt(moneyOf(today)) + '</b></div>' +
    '<div class="kv"><span>' + monthLabel(ym) + '</span><b>' + fmt(moneyOf(inMonth)) + '</b></div></div>';

  if (Object.keys(byCat).length) {
    html += '<div class="sh"><h2>فلوسك راحت فين</h2><span class="s">' + monthLabel(ym) + '</span></div><div class="card pad">';
    Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; }).forEach(function (c) {
      html += '<div class="catrow"><div class="ctop"><span class="cn">' + esc(c) + '</span><b class="cv">' + fmt(byCat[c]) + '</b></div><span class="cbar2"><i style="width:' + (byCat[c] / maxCat * 100).toFixed(1) + '%"></i></span></div>';
    });
    html += '<div class="ctotal"><span>مجموع ' + monthLabel(ym) + '</span><b>' + fmt(moneyOf(inMonth)) + '</b></div>';
    html += '</div>';
  }

  /* السجلات ورا خانة تتضغط — تفتح وتقفل */
  var listOpen = !!App.mList;
  var recCnt = inMonth.length ? ar(inMonth.length) + ' حركة' : 'مفيش حركات';
  html += '<div class="sh sec"><button class="sech" data-act="mlist" aria-expanded="' + (listOpen ? 'true' : 'false') + '">' +
    '<span class="secic"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 6.5h14M5 12h14M5 17.5h9"/></svg></span>' +
    '<span class="tt"><h2>السجلات</h2><span class="s2">' + monthLabel(ym) + '</span></span>' +
    '<span class="cnt">' + recCnt + '</span>' +
    '<svg class="car' + (listOpen ? ' on' : '') + '" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';

  if (listOpen) {
  html += '<div class="btns two mnav" style="margin-top:10px"><button class="btn" data-act="mmonth" data-d="-1">‹ الشهر اللي فات</button>' +
    (ym < k.slice(0, 7) ? '<button class="btn" data-act="mmonth" data-d="1">الشهر اللي جاي ›</button>' : '<button class="btn" disabled>الشهر اللي جاي ›</button>') +
    '</div>';

  if (!inMonth.length) {
    html += '<div class="empty">مفيش مصاريف مسجّلة في ' + monthLabel(ym) + '.</div>';
  } else {
    var byDay = {};
    inMonth.forEach(function (e) { var d = String(e.day); (byDay[d] = byDay[d] || []).push(e); });
    Object.keys(byDay).sort().reverse().forEach(function (dk) {
      var list = byDay[dk].slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      html += '<div class="sh"><h2>' + dayLabel(dk) + '</h2><span class="s">' + fmt(moneyOf(list)) + '</span></div><div class="list">';
      list.forEach(function (e) {
        var armed = App.mDel === e.id;
        html += '<div class="mrow2' + (App.mEdit === e.id ? ' editing' : '') + '">' +
          '<button class="t mopen" data-act="medit" data-id="' + esc(e.id) + '">' + esc(e.note || e.cat || 'مصروف') +
          '<small>' + esc(e.cat || '') + (e.note && e.cat ? '' : '') + '</small></button>' +
          '<b>' + fmt(+e.amt || 0) + '</b>' +
          '<button class="mini" data-act="medit" data-id="' + esc(e.id) + '">تعديل</button>' +
          '<button class="mini danger" data-act="mdel" data-id="' + esc(e.id) + '">' + (armed ? 'متأكد؟' : 'حذف') + '</button></div>';
      });
      html += '</div>';
    });
  }
  }
  html += '<p class="note">دوس على أي حركة تعدّلها، وزرار حذف بيسأل قبل ما يشيل. كل حاجة على الجهاز بس، والأرقام بالجنيه أو أي عملة بتستخدمها.</p>';
  return html;
};
App.actions['mlist'] = function () { App.mList = !App.mList; App.renderKeep(); };
App.actions['mform'] = function (t) {
  var on = t.getAttribute('data-on');
  App.mForm = on === '0' ? false : !App.mForm;
  if (!App.mForm) App.mEdit = null;
  App.renderKeep();
};
App.actions['mcat'] = function (t) { catSel = t.getAttribute('data-cat') || catsOf()[0]; App.mDel = null; App.renderKeep(); };
App.actions['mmonth'] = function (t) {
  var d = +t.getAttribute('data-d') || 0;
  App.mMonth = shiftMonth(moneyMonth(), d);
  App.renderKeep();
};
App.actions['mcatedit'] = function () { App.mCatEdit = !App.mCatEdit; App.renderKeep(); };
App.actions['mcatadd'] = function () {
  var inp = document.getElementById('mNewCat');
  var name = (inp && inp.value || '').trim().replace(/\s+/g, ' ').slice(0, 18);
  if (!name) { App.toast('اكتب اسم القسم'); return; }
  var m = M();
  if (m.cats.indexOf(name) >= 0) { App.toast('القسم موجود'); return; }
  m.cats.push(name);
  catSel = name;
  if (inp) { inp.value = ''; inp.removeAttribute('data-draft'); }
  App.save(); App.renderKeep(); App.toast('اتضاف القسم');
};
App.actions['mcatdel'] = function (t) {
  var c = t.getAttribute('data-cat'), m = M();
  if (m.cats.length <= 1) { App.toast('لازم يفضل قسم واحد على الأقل'); return; }
  m.cats = m.cats.filter(function (x) { return x !== c; });
  if (catSel === c) catSel = m.cats[0];
  App.save(); App.renderKeep();
};
App.actions['madd'] = function () {
  var a = document.getElementById('mAmt'), n = document.getElementById('mNote'), dd = document.getElementById('mDate');
  var raw = (a && a.value || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(',', '.').trim();
  var amt = parseFloat(raw);
  if (!amt || amt <= 0 || amt > 1000000) { App.toast('اكتب مبلغ صح'); return; }
  var day = dd && /^\d{4}-\d{2}-\d{2}$/.test(dd.value) ? dd.value : tk();
  if (day > tk()) { App.toast('التاريخ في المستقبل'); return; }
  var m = M();
  m.entries.push({ id: App.uid(), amt: Math.round(amt * 100) / 100, cat: catCur(), note: (n && n.value || '').slice(0, 40), day: day, ts: Date.now() });
  if (m.entries.length > 4000) m.entries = m.entries.slice(-4000);
  App.mMonth = day.slice(0, 7);
  App.mForm = false;
  App.mList = true;
  App.save(); App.renderKeep(); App.toast('اتسجل');
};
App.actions['medit'] = function (t) {
  var id = t.getAttribute('data-id'), e = M().entries.filter(function (x) { return x.id === id; })[0];
  if (!e) return;
  App.mDel = null;
  App.mEdit = id;
  App.mForm = true;
  catSel = e.cat;
  App.mMonth = String(e.day).slice(0, 7);
  App.renderKeep();
};
App.actions['msave'] = function () {
  var ed = moneyEdit();
  if (!ed) { App.mEdit = null; App.renderKeep(); return; }
  var a = document.getElementById('mAmt'), n = document.getElementById('mNote'), dd = document.getElementById('mDate');
  var raw = (a && a.value || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(',', '.').trim();
  var amt = parseFloat(raw);
  if (!amt || amt <= 0 || amt > 1000000) { App.toast('اكتب مبلغ صح'); return; }
  var day = dd && /^\d{4}-\d{2}-\d{2}$/.test(dd.value) ? dd.value : ed.day;
  if (day > tk()) { App.toast('التاريخ في المستقبل'); return; }
  ed.amt = Math.round(amt * 100) / 100;
  ed.cat = catCur();
  ed.note = (n && n.value || '').slice(0, 40);
  ed.day = day;
  ed.ts = Date.now();
  App.mEdit = null;
  App.mMonth = day.slice(0, 7);
  App.mForm = false;
  App.save(); App.renderKeep(); App.toast('اتحفظ التعديل');
};
App.actions['mcancel'] = function () { App.mEdit = null; App.mForm = false; App.renderKeep(); };
App.actions['mdel'] = function (t) {
  var id = t.getAttribute('data-id'), m = M();
  if (App.mDel !== id) { App.mDel = id; App.renderKeep(); return; }
  m.entries = m.entries.filter(function (e) { return e.id !== id; });
  if (App.mEdit === id) App.mEdit = null;
  App.mDel = null;
  App.save(); App.renderKeep(); App.toast('اتشال');
};

/* ---------- khatma ---------- */
function K() {
  var s = App.state.khatma;
  if (!s || typeof s !== 'object') s = App.state.khatma = {};
  if (typeof s.perDay !== 'number' || s.perDay < 1) s.perDay = 4;
  if (!s.log || typeof s.log !== 'object') s.log = {};
  return s;
}
function portionOf(s) {
  var k = tk(), today = +s.log[k] || 0, readAll = sum(s.log);
  var before = Math.max(0, Math.min(TOTAL_PAGES, readAll - today));
  var per = s.perDay || 4;
  var end = Math.min(TOTAL_PAGES, before + per);
  var size = Math.max(0, end - before);
  var done = Math.min(today, size);
  return { today: today, before: before, per: per, start: Math.min(TOTAL_PAGES, before + 1), end: end, size: size, done: done, remaining: Math.max(0, size - done) };
}
function khatmaPortion() { return portionOf(K()); }
App.portionOf = portionOf;
function khatmaCardHTML(s, pre) {
  pre = pre || '';
  var read = Math.min(TOTAL_PAGES, sum(s.log)), left = Math.max(0, TOTAL_PAGES - read);
  var days = s.perDay ? Math.ceil(left / s.perDay) : 0;
  var fin = daysAgo(-days);
  var pct = read / TOTAL_PAGES;
  var p = portionOf(s);
  var h = '';
  h += '<div class="card pad center">' +
    '<div class="clock small">' + App.ar(read) + '<span class="of2"> / ' + App.ar(TOTAL_PAGES) + '</span></div>' +
    '<div class="cbar"><span style="width:' + (pct * 100).toFixed(1) + '%"></span></div>' +
    '<div class="hint">' + (left === 0 ? 'خلصت الختمة، تقبل الله' : 'فاضل ' + App.ar(left) + ' صفحة') + '</div></div>';
  if (left > 0) {
    h += '<div class="card pad">' +
      '<div class="kv"><span>ورد اليوم</span><b>' + (p.size > 0 ? 'من صفحة ' + App.ar(p.start) + ' إلى ' + App.ar(p.end) : '—') + '</b></div>' +
      '<div class="kv"><span>تقدمك في الورد</span><b>' + App.ar(p.done) + ' من ' + App.ar(p.size) + ' صفحات</b></div>' +
      (p.remaining > 0
        ? '<div class="btns"><button class="btn block" data-act="' + pre + 'kopen">افتح ورد اليوم واقرا</button></div>' +
          '<div class="btns"><button class="btn primary block" data-act="' + pre + 'kdone">خلصت ورد اليوم</button></div>'
        : '<div class="btns"><button class="btn block" disabled>خلصت ورد اليوم</button></div>' +
          '<div class="hint" style="text-align:center;margin-top:8px">ورد اليوم خلص، تقبل الله. بكرة ورد جديد لوحده.</div>') +
      '</div>';
  }
  h += '<div class="card pad"><div class="kv"><span>صفحات في اليوم</span>' +
    '<span class="step2"><button data-act="' + pre + 'kminus">\u2212</button><b>' + App.ar(s.perDay) + '</b><button data-act="' + pre + 'kplus">+</button></span></div>' +
    '<div class="kv"><span>لو مشيت كده تخلص</span><b>' + (left === 0 ? 'خلصت' : dayName(fin) + ' ' + App.ar(fin.getDate()) + ' ' + ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][fin.getMonth()]) + '</b></div>' +
    '<div class="kv"><span>النهارده</span><b>' + App.ar(s.log[tk()] || 0) + ' صفحة</b></div></div>';
  h += '<div class="btns two"><button class="btn" data-act="' + pre + 'kadd" data-n="1">+ صفحة</button>' +
    '<button class="btn" data-act="' + pre + 'kadd" data-n="5">+ ٥ صفحات</button></div>' +
    '<div class="btns"><button class="btn ghost" data-act="' + pre + 'kundo">رجّع صفحة</button></div>';
  h += '<p class="note">العدّاد بيسجل اللي قرأته النهارده، وبيتحفظ لوحده. المشروع ده تقديري، مش وعد.</p>';
  return h;
}
App.khatmaCardHTML = khatmaCardHTML;
App.screens.khatma = function () {
  return bar('خطة الختمة', 'القرآن ٦٠٤ صفحة') + khatmaCardHTML(K(), '');
};
App.actions['kdone'] = function () {
  var s = K(), p = khatmaPortion();
  if (p.remaining <= 0) { App.toast('ورد اليوم خلص خلاص'); return; }
  var k = tk();
  s.log[k] = (s.log[k] || 0) + p.remaining;
  s.pos = 0;
  App.save(); App.readPage = 0; App.renderKeep(); App.toast('اتسجل ورد اليوم');
};
App.actions['kplus'] = function () { var s = K(); s.perDay = Math.min(40, s.perDay + 1); App.save(); App.renderKeep(); };
App.actions['kminus'] = function () { var s = K(); s.perDay = Math.max(1, s.perDay - 1); App.save(); App.renderKeep(); };
App.actions['kadd'] = function (t) {
  var n = +t.getAttribute('data-n') || 1, s = K(), k = tk();
  s.log[k] = (s.log[k] || 0) + n; App.save(); App.renderKeep(); App.toast('اتسجلت ' + App.ar(n) + ' صفحة');
};
App.actions['kundo'] = function () {
  var s = K(), k = tk();
  if (!s.log[k]) { App.toast('مفيش حاجة ترجعها'); return; }
  s.log[k] = Math.max(0, s.log[k] - 1);
  if (!s.log[k]) delete s.log[k];
  App.save(); App.renderKeep();
};


/* ---------- quran reader ---------- */
var QCH = 10, QMEM = {};
function qchunkOf(page) { return Math.ceil(page / QCH); }
function qfile(c) { return 'quran/p' + ('00' + c).slice(-3) + '.js'; }
function qensure(page) {
  var c = qchunkOf(page);
  if (QMEM[c]) return Promise.resolve(QMEM[c]);
  return new Promise(function (res, rej) {
    var sc = document.createElement('script');
    sc.src = qfile(c);
    sc.onload = function () {
      var d = window.QP && window.QP[c];
      if (d) { QMEM[c] = d; res(d); } else { rej(new Error('empty')); }
    };
    sc.onerror = function () { rej(new Error('net')); };
    document.head.appendChild(sc);
  });
}
function qpageRows(page) { var d = QMEM[qchunkOf(page)]; return d ? d[(page - 1) % QCH] : null; }
function stripBasmala(tx) {
  var t = String(tx || '').replace(/^\uFEFF/, '');
  if (t.indexOf('بِسْمِ') !== 0) return t;
  var i = t.slice(0, 80).indexOf('يم');
  if (i === -1) return t;
  return t.slice(i + 2).replace(/^[\u064B-\u0652\u0670\u0653-\u0655\u06D6-\u06ED\u200f\u0640\s]*/, '');
}
App.readPage = 0; App.readErr = false;
function kpos() {
  var s = K(), p = khatmaPortion(), v = +s.pos || 0;
  return (v >= p.start && v <= p.end) ? v : p.start;
}
function ksetpage(v) { var s = K(); s.pos = v; App.save(); }

App.screens.read = function () {
  var p = khatmaPortion();
  if (!p.size) {
    return bar('ورد اليوم', '', { back: true }) +
      '<div class="card pad center"><div class="hint">مفيش ورد مفتوح دلوقتي. زوّد «صفحات في اليوم» في خطة الختمة.</div></div>';
  }
  var cur = App.readPage || kpos();
  cur = Math.max(p.start, Math.min(p.end, cur));
  App.readPage = cur;
  if ((+K().pos || 0) !== cur) ksetpage(cur);
  var html = bar('ورد اليوم', 'من صفحة ' + App.ar(p.start) + ' إلى ' + App.ar(p.end), { back: true });
  html += '<div class="qpos">صفحة ' + App.ar(cur - p.start + 1) + ' من ' + App.ar(p.size) + '</div>';
  var rows = qpageRows(cur);
  if (!rows) {
    if (!App.readErr) {
      qensure(cur).then(function () { App.readErr = false; App.renderKeep(); }, function () { App.readErr = true; App.renderKeep(); });
    }
    html += '<div class="card pad center"><div class="hint">' +
      (App.readErr ? 'الصفحة محتاجة نت أول مرة عشان تتنزّل، وبعد كده بتتخزن وتشتغل من غير نت.' : 'بيتحمّل…') + '</div>' +
      (App.readErr ? '<div class="btns"><button class="btn" data-act="qretry">جرّب تاني</button></div>' : '') + '</div>';
    return html;
  }
  App.readErr = false;
  var CORN = '<svg class="qcorn" viewBox="0 0 44 44" aria-hidden="true"><path d="M40 8c0-2.2-1.8-4-4-4H12C6.5 4 4 6.5 4 12v22" fill="none" stroke="currentColor" stroke-width="1"/><path d="M33 11c0-1.7-1.3-3-3-3H17c-2.8 0-5 2.2-5 5v11" fill="none" stroke="currentColor" stroke-width=".7"/></svg>';
  html += '<div class="mushaf">' + CORN.replace('qcorn', 'qcorn tl') + CORN.replace('qcorn', 'qcorn tr') + CORN.replace('qcorn', 'qcorn bl') + CORN.replace('qcorn', 'qcorn br') + '<div class="qbody">';
  var lastS = 0;
  rows.forEach(function (r) {
    var s = r[0], ay = r[1], tx = r[2];
    if (ay === 1 && s !== 1) tx = stripBasmala(tx);
    if (s !== lastS) {
      if (lastS) html += '</p>';
      lastS = s;
      var m = (window.QS && window.QS[s]) || { n: '', c: 0, t: '' };
      if (ay === 1) {
        html += '<div class="qsura">' +
          (m.c ? '<span class="qmed"><i>' + m.t + '</i></span>' : '') +
          '<span class="qcart"><span class="nm">سُورَةُ ' + m.n + '</span></span>' +
          (m.c ? '<span class="qmed"><i>آياتها ' + ar(m.c) + '</i></span>' : '') +
          '</div>';
        if (s !== 1 && s !== 9) html += '<div class="qbism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
      }
      html += '<p>';
    }
    html += '<span class="ay">' + tx + ' <span class="orn' + (ay > 99 ? ' d3' : '') + '">' + ar(ay) + '</span></span> ';
  });
  html += '</p></div></div>';
  html += '<div class="btns two">' +
    '<button class="btn" data-act="qprev"' + (cur <= p.start ? ' disabled' : '') + '>الصفحة السابقة</button>' +
    '<button class="btn" data-act="qnext"' + (cur >= p.end ? ' disabled' : '') + '>الصفحة التالية</button></div>';
  if (cur >= p.end) {
    html += p.remaining > 0
      ? '<div class="btns"><button class="btn primary block" data-act="kdone">خلصت ورد اليوم</button></div>'
      : '<div class="card pad center" style="margin-top:14px"><div class="hint">ورد اليوم خلص، تقبل الله. بكرة ورد جديد لوحده.</div></div>';
  }
  html += '<p class="note">مصحف المدينة، 604 صفحة. الصفحة اللي بتفتحها بتتخزن على الجهاز، فمش بتتنزّل تاني.</p>';
  return html;
};
App.actions['kopen'] = function () { App.readPage = kpos(); App.readErr = false; App.go('#/read'); };
App.actions['qprev'] = function () { var p = khatmaPortion(); App.readPage = Math.max(p.start, (App.readPage || kpos()) - 1); ksetpage(App.readPage); App.renderKeep(); };
App.actions['qnext'] = function () { var p = khatmaPortion(); App.readPage = Math.min(p.end, (App.readPage || kpos()) + 1); ksetpage(App.readPage); App.renderKeep(); };
App.actions['qretry'] = function () { App.readErr = false; App.renderKeep(); };

/* ---------- weekly share image ---------- */
function weekData() {
  var today = new Date(), tk2 = key(today), max = App.total();
  var sw = App.startOfWeek(today), rows = [];
  for (var i = 0; i < 7; i++) {
    var d = new Date(sw.getFullYear(), sw.getMonth(), sw.getDate());
    d.setDate(sw.getDate() + i);
    var k = key(d);
    rows.push({ d: d, k: k, pts: App.ptsOf(k), max: App.maxOn(k), future: k > tk2, today: k === tk2, before: k < App.state.start });
  }
  var counts = App.state.habits.map(function (h) {
    var since = h.created || App.state.start;
    var days = rows.filter(function (r) { return !r.future && !r.before && r.k >= since; });
    return { name: h.name, n: days.filter(function (r) { return (App.state.days[r.k] || {})[h.id]; }).length, days: days.length };
  }).filter(function (x) { return x.days > 0; }).sort(function (a, b) { return b.n - a.n; });
  return { rows: rows, max: max, streak: App.streak(), best: counts[0], worst: counts[counts.length - 1], sw: sw };
}
function drawShare() {
  var cv = document.getElementById('shareCanvas');
  if (!cv) return;
  var W = 1080, H = 1540, g = cv.getContext('2d');
  var dark = document.documentElement.getAttribute('data-theme') === 'dark';
  var bg = dark ? '#141314' : '#faf8f7', card = dark ? '#1e1c1d' : '#ffffff', ink = dark ? '#f2efee' : '#251f21', muted = dark ? '#a49d9f' : '#6b6467', teal = dark ? '#5fb3a3' : '#3f9184';
  var W7 = weekData();
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.direction = 'rtl'; g.textAlign = 'right';
  var F = 'system-ui, -apple-system, "Segoe UI", Tahoma, "Noto Sans Arabic", Arial, sans-serif';
  g.fillStyle = ink; g.font = '700 64px ' + F;
  g.fillText('أسبوعي', W - 72, 130);
  g.fillStyle = muted; g.font = '400 34px ' + F;
  g.fillText(App.shortDate(W7.sw) + ' — ' + App.shortDate(W7.rows[6].d), W - 72, 186);
  /* streak pill */
  g.fillStyle = card; roundRect(g, 72, 96, 300, 96, 48); g.fill();
  g.fillStyle = teal; g.font = '700 40px ' + F; g.textAlign = 'center';
  g.fillText('ستريك ' + ar(W7.streak), 72 + 150, 158);
  g.textAlign = 'right';
  /* week rows */
  var y = 280, rowH = 112;
  g.fillStyle = card; roundRect(g, 60, y - 44, W - 120, rowH * 7 + 72, 40); g.fill();
  W7.rows.forEach(function (r, i) {
    var yy = y + i * rowH;
    g.textAlign = 'right'; g.fillStyle = r.today ? teal : ink; g.font = '600 40px ' + F;
    g.fillText(dayName(r.d) + ' ' + ar(r.d.getDate()), W - 120, yy + 46);
    /* bar */
    var bx = 120, bw = 520, bh = 20, pct = r.max ? Math.min(1, r.pts / r.max) : 0;
    g.fillStyle = dark ? '#2b2829' : '#eceae9'; roundRect(g, bx, yy + 18, bw, bh, 10); g.fill();
    if (!r.future && !r.before && pct > 0) { g.fillStyle = teal; roundRect(g, bx + bw * (1 - pct), yy + 18, bw * pct, bh, 10); g.fill(); }
    g.textAlign = 'left'; g.fillStyle = muted; g.font = '600 34px ' + F;
    g.fillText(r.future ? 'لسه' : r.before ? '—' : ar(r.pts) + '/' + ar(r.max), 120, yy + 80);
  });
  /* footer stats */
  var fy = y + rowH * 7 + 84;
  g.textAlign = 'right';
  g.fillStyle = card; roundRect(g, 60, fy, W - 120, 268, 40); g.fill();
  g.fillStyle = muted; g.font = '400 30px ' + F; g.fillText('أكتر حاجة عملتها', W - 120, fy + 60);
  g.fillStyle = ink; g.font = '700 44px ' + F; g.fillText((W7.best ? W7.best.name : '—'), W - 120, fy + 108);
  g.fillStyle = muted; g.font = '400 30px ' + F; g.fillText('أقل حاجة', W - 120, fy + 174);
  g.fillStyle = ink; g.font = '700 44px ' + F;
  g.fillText((W7.worst && W7.best && W7.worst.n !== W7.best.n ? W7.worst.name : '—'), W - 120, fy + 222);
  g.fillStyle = muted; g.font = '400 26px ' + F; g.textAlign = 'center';
  g.fillText('يومي', W / 2, H - 60);
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}
App.screens.share = function () {
  setTimeout(drawShare, 30);
  var html = bar('صورة الأسبوع', 'تقدر تبعتها لنفسك');
  html += '<div class="card pad"><canvas id="shareCanvas" width="1080" height="1540" class="sharecv"></canvas></div>';
  html += '<div class="btns two"><button class="btn primary" data-act="share-save">نزّل الصورة</button>' +
    '<button class="btn" data-act="share-go">شارك</button></div>';
  html += '<p class="note">الصورة فيها أيام الأسبوع والنقط والستريك وأقوى وأضعف بند. مفيش أي حاجة شخصية تانية.</p>';
  return html;
};
function shareBlob(cb) {
  var cv = document.getElementById('shareCanvas');
  if (!cv) return;
  if (cv.toBlob) cv.toBlob(cb, 'image/png');
}
App.actions['share-save'] = function () {
  shareBlob(function (b) {
    if (!b) { App.toast('مش عارف أعمل الصورة'); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'yawmi-week.png';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    App.toast('اتنزلت');
  });
};
App.actions['share-go'] = function () {
  shareBlob(function (b) {
    if (!b) { App.toast('مش عارف أعمل الصورة'); return; }
    var f = null;
    try { f = new File([b], 'yawmi-week.png', { type: 'image/png' }); } catch (e) {}
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f], title: 'أسبوعي' }).catch(function () {});
    } else { App.toast('المشاركة مش متاحة هنا، استخدم «نزّل الصورة»'); }
  });
};
})();
