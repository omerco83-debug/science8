// הגשר בין יחידה לבין האתר. כל יחידה בתיקייה units/<שם>/ טוענת את js/api.js ואת הקובץ הזה.
//
//   const ctx = await UnitBridge.start("mixtures", { onOpen, onStatus });
//   ctx.student  – { name, cls, key }
//   ctx.open     – רשימת המסכים הפתוחים לכיתה
//   ctx.progress – ההתקדמות השמורה (ממוזגת: מה שבמחשב + מה שבשרת)
//   ctx.save(progress, { now: true })  – שמירה במחשב מיד, ושליחה לשרת אחרי 4 שניות (או מיד)
//   ctx.isOpen(screenId)
//   ctx.home()   – חזרה לרשימת היחידות
//
// כל שינוי נשמר קודם במחשב, ואז נשלח לשרת. אם אין חיבור, השליחה ממשיכה לבד כשהרשת חוזרת.
// "נשלח למורה" מוצג רק אחרי שהשרת אישר.
(function (root) {
  "use strict";

  const DEBOUNCE = 4000, POLL = 60000;

  async function start(unitId, opts) {
    opts = opts || {};
    const status = (kind, text) => { if (opts.onStatus) opts.onStatus(kind, text); };
    await Api.init();
    const s = Api.session();
    if (!s) { location.replace(Api.BASE + "index.html"); return new Promise(() => {}); }
    const key = Api.studentKey(s.cls, s.name);
    const LS = `tg8:p:${unitId}:${key}`;
    const DIRTY = LS + ":dirty";

    const readLocal = () => { try { return JSON.parse(localStorage.getItem(LS)); } catch { return null; } };
    const writeLocal = p => { try { localStorage.setItem(LS, JSON.stringify(p)); } catch { /* מקום מלא */ } };
    const isDirty = () => localStorage.getItem(DIRTY) === "1";
    const setDirty = d => { try { if (d) localStorage.setItem(DIRTY, "1"); else localStorage.removeItem(DIRTY); } catch { /* */ } };

    let r;
    try { r = await Api.studentCall("state", { unit: unitId }); }
    catch { r = { ok: false, error: "offline" }; }
    if (!r.ok && r.error !== "offline") {
      if (["bad-code", "not-in-roster", "no-roster", "missing", "locked"].includes(r.error)) { Api.setSession(null); location.replace(Api.BASE + "index.html"); return new Promise(() => {}); }
      throw Object.assign(new Error(r.error), { code: r.error });
    }
    const offlineStart = !r.ok;
    let open = r.ok ? r.open : (readLocal() && readLocal()._open) || [];
    const student = r.ok && r.student ? r.student : { key, name: s.name, cls: s.cls };
    let progress = Api.mergeProgress(r.ok ? r.progress : null, readLocal(), null);
    progress.student = student;
    writeLocal(Object.assign({}, progress, { _open: open }));

    let timer = null, sending = false, again = false;

    async function send() {
      if (sending) { again = true; return; }
      if (!isDirty()) return;
      sending = true;
      status("sending", "שולח…");
      try {
        const local = readLocal();
        const res = await Api.studentCall("sync", { unit: unitId, progress: local });
        if (!res.ok) {
          if (res.error === "not-assigned") { status("closed", "היחידה נסגרה לכיתה שלך"); }
          else status("offline", "נשמר במחשב · יישלח כשיהיה חיבור");
        } else {
          // אם בזמן השליחה היו שינויים חדשים, הם נשארים מסומנים לשליחה הבאה
          const now = readLocal();
          const changed = now && now.updatedAt !== local.updatedAt;
          progress = Api.mergeProgress(res.progress, now, null);
          progress.student = student;
          if (JSON.stringify(res.open) !== JSON.stringify(open)) { open = res.open; if (opts.onOpen) opts.onOpen(open); }
          writeLocal(Object.assign({}, progress, { _open: open }));
          if (!changed) setDirty(false);
          status("sent", `נשמר ונשלח למורה · ${new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}`);
        }
      } catch {
        status("offline", "נשמר במחשב · יישלח כשיהיה חיבור");
      } finally {
        sending = false;
        if (again) { again = false; schedule(1500); }
      }
    }
    function schedule(ms) { clearTimeout(timer); timer = setTimeout(send, ms); }

    function save(p, o) {
      p.updatedAt = Date.now();
      if (!p.createdAt) p.createdAt = p.updatedAt;
      p.student = student;
      progress = p;
      writeLocal(Object.assign({}, p, { _open: open }));
      setDirty(true);
      status("pending", "נשמר במחשב");
      schedule(o && o.now ? 0 : DEBOUNCE);
    }

    async function pollOpen() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await Api.studentCall("state", { unit: unitId });
        if (res.ok && JSON.stringify(res.open) !== JSON.stringify(open)) {
          open = res.open;
          writeLocal(Object.assign({}, readLocal(), { _open: open }));
          if (opts.onOpen) opts.onOpen(open);
        } else if (!res.ok && res.error === "not-assigned") { status("closed", "היחידה נסגרה לכיתה שלך"); }
      } catch { /* בלי חיבור: ננסה בפעם הבאה */ }
    }

    addEventListener("pagehide", () => { if (isDirty()) { const ss = Api.session(); if (ss) Api.beacon("sync", { cls: ss.cls, name: ss.name, code: ss.code, unit: unitId, progress: readLocal() }); } });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(); else pollOpen(); });
    addEventListener("online", () => send());
    setInterval(pollOpen, POLL);
    if (isDirty()) schedule(1000);
    else status(offlineStart ? "offline" : "sent", offlineStart ? "אין חיבור · נשמר במחשב" : "הכול שמור");

    return {
      student, unitId,
      get open() { return open; },
      get progress() { return progress; },
      isOpen: id => open.includes(id),
      save, flush: send,
      home: () => { send(); location.href = Api.BASE + "index.html"; }
    };
  }

  root.UnitBridge = { start };
})(window);
