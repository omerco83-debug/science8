// חיבור לשרת (Google Apps Script), משותף לאתר, ללוח הבקרה ולכל היחידות.
// בלי כתובת שרת ב-config.json עובדים ב"מצב בדיקה": אותו קוד שרת (apps-script/Code.gs) רץ בתוך הדפדפן,
// והנתונים נשמרים רק בדפדפן הזה.
(function (root) {
  "use strict";

  // תיקיית הבסיס של האתר, לפי המיקום של הקובץ הזה (js/api.js), כך שזה עובד גם מתוך units/<יחידה>/
  const me = document.currentScript && document.currentScript.src;
  const BASE = me ? me.replace(/js\/api\.js(\?.*)?$/, "") : "./";
  root.PORTAL_BASE = BASE;

  const URL_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  const SESSION = "tg8:session";
  let cfg = { appsScriptUrl: "", classes: ["ח1", "ח2", "ח3", "ח4"], siteTitle: "מדעים · כיתה ח׳" };
  let catalog = { units: [] };
  let mock = null;
  let ready = null;

  function init() {
    if (ready) return ready;
    const get = async p => { const r = await fetch(BASE + p, { cache: "no-store" }); if (!r.ok) throw new Error(p); return r.json(); };
    ready = Promise.all([
      get("config.json").then(c => { cfg = Object.assign(cfg, c); }).catch(() => { /* בלי config: מצב בדיקה */ }),
      get("units/catalog.json").then(c => { catalog = c; }).catch(() => { /* בלי קטלוג: אין יחידות */ })
    ]).then(() => cfg);
    return ready;
  }
  const isRemote = () => URL_RE.test(cfg.appsScriptUrl || "");

  function loadMock() {
    if (root.MockServer) return root.MockServer;
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = BASE + "dev/mock-server.js";
      s.onload = () => root.MockServer.then(res, rej);
      s.onerror = () => rej(new Error("mock"));
      document.head.appendChild(s);
    });
  }

  async function call(op, data, timeout) {
    await init();
    const req = Object.assign({ op }, data || {});
    if (!isRemote()) {
      if (!mock) mock = await loadMock();
      await new Promise(r => setTimeout(r, 120));
      if (localStorage.getItem("tg8-mock-offline")) throw new Error("offline");
      return JSON.parse(JSON.stringify(mock.handle(JSON.parse(JSON.stringify(req)))));
    }
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeout || 25000);
    try {
      // גוף טקסט רגיל: בקשה "פשוטה" בלי בדיקת CORS מקדימה, כמו שצריך מול Apps Script
      const r = await fetch(cfg.appsScriptUrl, { method: "POST", body: JSON.stringify(req), signal: ctl.signal });
      if (!r.ok) throw new Error("http " + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  // שליחה אחרונה כשסוגרים את הדף: הדפדפן שולח גם אחרי שהדף נסגר
  function beacon(op, data) {
    const req = Object.assign({ op }, data || {});
    if (isRemote() && navigator.sendBeacon) return navigator.sendBeacon(cfg.appsScriptUrl, new Blob([JSON.stringify(req)], { type: "text/plain" }));
    call(op, data).catch(() => {});
    return true;
  }

  const normName = name => String(name || "").trim().replace(/\s+/g, " ").replace(/["'`׳״]/g, "");
  const studentKey = (cls, name) => String(cls || "").trim() + "|" + normName(name);

  // הכניסה נשמרת עד שסוגרים את הדפדפן (sessionStorage), כדי שבמחשב משותף התלמיד הבא יתבקש להיכנס בעצמו
  function session() { try { return JSON.parse(sessionStorage.getItem(SESSION)); } catch { return null; } }
  function setSession(s) { try { if (s) sessionStorage.setItem(SESSION, JSON.stringify(s)); else sessionStorage.removeItem(SESSION); } catch { /* */ } }
  function studentCall(op, data) {
    const s = session();
    if (!s) return Promise.resolve({ ok: false, error: "no-session" });
    return call(op, Object.assign({ cls: s.cls, name: s.name, code: s.code }, data || {}));
  }

  const ERRORS = {
    "missing": "צריך למלא שם מלא ולבחור כיתה.",
    "no-roster": "לכיתה הזו עוד אין רשימת תלמידים. פנה למורה.",
    "not-in-roster": "השם לא נמצא ברשימת הכיתה. בדוק שכתבת שם פרטי ושם משפחה בדיוק כמו ברשימה, ושבחרת את הכיתה הנכונה.",
    "bad-code": "הקוד לא נכון. נסה שוב.",
    "locked": "היו יותר מדי ניסיונות שגויים. נסה שוב בעוד 10 דקות, או בקש מהמורה קוד חדש.",
    "not-assigned": "היחידה הזו לא פתוחה כרגע לכיתה שלך.",
    "offline": "אין חיבור לאינטרנט. נסה שוב בעוד רגע.",
    "unauthorized": "הסיסמה לא נכונה."
  };
  const errorText = code => ERRORS[code] || "משהו השתבש בחיבור לשרת. נסה שוב בעוד רגע.";

  /*
   * מיזוג שתי גרסאות של התקדמות. העתק מדויק של mergeProgress ב-apps-script/Code.gs: לשנות בשני המקומות יחד.
   */
  var MAX_ATT = 3;
  function mergeProgress(old, inc, open) {
    old = old || {}; inc = inc || {};
    var isOpen = function (sid) { return !open || open.indexOf(sid) >= 0; };
    var obj = function (x) { return x && typeof x === 'object' && !(x instanceof Array) ? x : {}; };
    var newer = (Number(inc.updatedAt) || 0) >= (Number(old.updatedAt) || 0) ? inc : old;
    var out = {
      v: 1,
      student: old.student || inc.student || null,
      createdAt: Math.min(Number(old.createdAt) || Infinity, Number(inc.createdAt) || Infinity),
      updatedAt: Math.max(Number(old.updatedAt) || 0, Number(inc.updatedAt) || 0),
      submittedAt: Math.max(Number(old.submittedAt) || 0, Number(inc.submittedAt) || 0),
      screen: typeof newer.screen === 'string' ? newer.screen : (old.screen || inc.screen || ''),
      state: obj(newer.state),
      review: {}, predict: {}, tasks: {}, answers: {}
    };
    if (out.createdAt === Infinity) out.createdAt = Date.now();
    var k;
    ['review', 'predict', 'tasks'].forEach(function (f) {
      var o = obj(old[f]), i = obj(inc[f]);
      for (k in i) if (typeof i[k] === 'number' && isOpen(String(k).split('.')[0])) out[f][k] = i[k];
      for (k in o) if (typeof o[k] === 'number') out[f][k] = o[k];
    });
    var oA = obj(old.answers), iA = obj(inc.answers);
    var sids = {};
    for (k in oA) sids[k] = true;
    for (k in iA) sids[k] = true;
    var good = function (st) { return st && st.att instanceof Array && st.att.length > 0; };
    for (var sid in sids) {
      var a = obj(oA[sid]), b = isOpen(sid) ? obj(iA[sid]) : {};
      var m = {}, n = 0, q;
      for (q in a) if (good(a[q])) { m[q] = { att: a[q].att.slice(0, MAX_ATT) }; n++; }
      for (q in b) if (good(b[q]) && (!m[q] || b[q].att.length > m[q].att.length)) { if (!m[q]) n++; m[q] = { att: b[q].att.slice(0, MAX_ATT) }; }
      if (n) out.answers[sid] = m;
    }
    out.summary = obj(newer.summary);
    return out;
  }

  const unitInfo = id => catalog.units.find(u => u.id === id) || null;
  const alwaysOpen = unit => (unit && unit.screens || []).filter(s => s.always).map(s => s.id);

  root.Api = {
    BASE, init, call, beacon, isRemote, config: () => cfg, catalog: () => catalog, unitInfo, alwaysOpen,
    normName, studentKey, session, setSession, studentCall, errorText, mergeProgress
  };
})(window);
