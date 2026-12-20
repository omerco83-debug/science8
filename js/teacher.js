// לוח הבקרה למורים: אילו יחידות מופיעות לכל כיתה ואילו מסכים פתוחים, התקדמות וציונים,
// רשימות תלמידים וקודים אישיים, וייצוא. סיסמה אחת לכל המורים, וכולם רואים את כל הכיתות.
// הנתונים מוגנים בשרת בסיסמה: בלי הסיסמה השרת לא מחזיר כלום.
(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = id => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
  const TOKEN_KEY = "tg8:teacher";

  let token = "";
  let data = { roster: [], assign: [], progress: [] };
  let unitData = {}; // לפי יחידה: { students, at }
  const openQs = {}; // לפי יחידה: [{ sid, id, prompt }] מתוך קובץ התוכן
  let openSel = "";
  let tab = "assign", unitSel = "", clsFilter = "", codesCls = "", importRows = null;

  const classes = () => Api.config().classes;
  const units = () => Api.catalog().units;
  const unit = () => Api.unitInfo(unitSel) || units()[0];
  const when = t => t ? new Date(t).toLocaleString("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  const assignOf = (u, c) => data.assign.find(a => a.unit === u && a.cls === c) || { unit: u, cls: c, visible: false, open: [] };

  function status(t, bad) { const s = $("tStatus"); s.textContent = t; s.classList.toggle("bad", !!bad); }

  async function call(op, d) {
    const r = await Api.call(op, Object.assign({ token }, d || {}));
    if (!r || !r.ok) throw new Error((r && r.error) || "error");
    return r;
  }

  // אישור בשתי לחיצות, בלי חלון קופץ: לחיצה ראשונה משנה את הכפתור, שנייה (תוך 5 שניות) מבצעת
  function twoStep(btn, text) {
    if (btn.dataset.armed === "1") { btn.dataset.armed = ""; return true; }
    btn.dataset.armed = "1";
    const old = btn.innerHTML;
    btn.textContent = text;
    setTimeout(() => { if (btn.dataset.armed === "1") { btn.dataset.armed = ""; btn.innerHTML = old; } }, 5000);
    return false;
  }

  /* ---------- נתונים ---------- */

  async function loadAll() {
    status("טוען…");
    try {
      const r = await call("overview");
      data = { roster: r.roster || [], assign: r.assign || [], progress: r.progress || [] };
      unitData = {};
      if (tab === "progress" || tab === "export") await loadUnit(unit().id);
      status(`עודכן ב־${new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}`);
    } catch (e) {
      if (e.message === "unauthorized") { logout(); return; }
      status("לא הצלחנו לטעון. בדוק את החיבור ולחץ רענון.", true);
    }
    render();
  }

  async function loadUnit(id) {
    const info = Api.unitInfo(id);
    if (!info || info.type === "external") return;
    const r = await call("unitData", { unit: id });
    unitData[id] = { students: r.students || [] };
    if (!openQs[id] && info.path) {
      try {
        const c = await (await fetch(info.path.replace(/\/?$/, "/") + "content.json", { cache: "no-cache" })).json();
        openQs[id] = Object.entries(c.screens || {}).flatMap(([sid, s]) => (s.blocks || []).filter(b => b.type === "open").map(b => ({ sid, id: b.id, prompt: b.prompt })));
      } catch { openQs[id] = []; }
    }
    for (const a of r.assign || []) {
      const i = data.assign.findIndex(x => x.unit === a.unit && x.cls === a.cls);
      if (i >= 0) data.assign[i] = a; else data.assign.push(a);
    }
  }

  /* ---------- לשוניות ---------- */

  function render() {
    if (!unitSel) unitSel = units()[0] && units()[0].id;
    for (const b of document.querySelectorAll("[data-tab]")) b.setAttribute("aria-selected", String(b.dataset.tab === tab));
    for (const p of document.querySelectorAll("[data-panel]")) p.hidden = p.dataset.panel !== tab;
    ({ assign: renderAssign, progress: renderProgress, codes: renderCodes, export: renderExport })[tab]();
  }

  function unitPicker() {
    return `<div class="unit-pick" role="group" aria-label="בחירת יחידה">${units().map(u => {
      const n = classes().filter(c => assignOf(u.id, c).visible).length;
      return `<button type="button" data-unit="${esc(u.id)}" class="${u.id === unit().id ? "on" : ""}">${esc(u.title)} <small>${n ? `מופיעה ל־${n} כיתות` : "לא מופיעה"}</small></button>`;
    }).join("")}</div>`;
  }

  function sw(attrs, on, label) {
    return `<label class="switch"><input type="checkbox" ${attrs}${on ? " checked" : ""}><span class="track"><i></i></span><span class="sw-lbl">${label}</span></label>`;
  }

  function renderAssign() {
    const u = unit();
    if (!u) { $("pAssign").innerHTML = `<p class="empty-note">${icon("i-info")}אין יחידות באתר.</p>`; return; }
    const cls = classes();
    const head = `<tr><th>מסך</th>${cls.map(c => `<th class="c">${esc(c)}</th>`).join("")}</tr>`;
    const visRow = `<tr class="visible-row"><th scope="row">${icon("i-eye")} היחידה מופיעה לתלמידים</th>${cls.map(c => {
      const a = assignOf(u.id, c);
      return `<td class="c">${sw(`data-vis="${esc(c)}" aria-label="היחידה מופיעה ל${esc(c)}"`, a.visible, a.visible ? "מופיעה" : "מוסתרת")}</td>`;
    }).join("")}</tr>`;
    let rows = "";
    if (u.type !== "external") {
      let lastPart = null;
      for (const s of u.screens) {
        if (s.part && s.part !== lastPart) { lastPart = s.part; rows += `<tr class="part-row"><th colspan="${cls.length + 1}">חלק ${s.part}</th></tr>`; }
        rows += `<tr><th scope="row" class="scr-name"><b>${esc(s.short)}</b>${s.title !== s.short ? `<span>${esc(s.title)}</span>` : ""}</th>${cls.map(c => {
          if (s.always) return `<td class="c"><span class="always">פתוח תמיד</span></td>`;
          const a = assignOf(u.id, c), on = a.open.includes(s.id);
          return `<td class="c">${sw(`data-scr="${esc(s.id)}" data-cls="${esc(c)}" aria-label="${esc(s.short)} ב${esc(c)}"`, on, on ? "פתוח" : "סגור")}</td>`;
        }).join("")}</tr>`;
      }
      rows += `<tr><th scope="row" class="muted">כל המסכים</th>${cls.map(c => `<td class="c"><div class="cls-actions"><button type="button" class="linklike" data-allopen="${esc(c)}">פתיחת הכול</button><button type="button" class="linklike" data-allclose="${esc(c)}">סגירת הכול</button></div></td>`).join("")}</tr>`;
    }
    $("pAssign").innerHTML = `<div class="t-head"><div><h2>יחידות ומסכים</h2>
      <p class="sub">לכל כיתה בוחרים אם היחידה מופיעה לתלמידים, ואילו מסכים בה פתוחים. מסך סגור מופיע לתלמידים עם מנעול, ואי אפשר לענות בו. התלמידים רואים שינוי תוך דקה בערך.</p></div></div>
      ${unitPicker()}
      ${u.draft ? `<p class="empty-note">${icon("i-info")}גרסת עבודה: היחידה מוכנה ונבדקה, אבל עוד לא פורסמה לתלמידים.</p><p></p>` : ""}
      <div class="t-scroll"><table class="t-table assign"><thead>${head}</thead><tbody>${visRow}${rows}</tbody></table></div>`;
  }

  // השינוי מוצג מיד, והשמירות נשלחות לשרת אחת אחרי השנייה (כך שלחיצות מהירות לא דורסות זו את זו)
  let saveQueue = Promise.resolve(), pendingSaves = 0;
  function saveAssign(u, c, visible, open) {
    const always = Api.alwaysOpen(Api.unitInfo(u));
    const list = [...new Set([...always, ...open])];
    const row = { unit: u, cls: c, visible, open: list };
    const i = data.assign.findIndex(x => x.unit === u && x.cls === c);
    if (i >= 0) data.assign[i] = row; else data.assign.push(row);
    render();
    status("שומר…");
    pendingSaves++;
    saveQueue = saveQueue.then(async () => {
      try {
        const r = await call("setAssign", row);
        if (--pendingSaves === 0) { data.assign = r.assign; status("נשמר. התלמידים יראו את השינוי תוך דקה."); render(); }
      } catch {
        pendingSaves--;
        status("השמירה נכשלה. לחץ רענון ונסה שוב.", true);
      }
    });
    return saveQueue;
  }

  // שורה לכל תלמיד ביחידה: מהרשימה (גם מי שעוד לא נכנס) ומקבצי ההתקדמות
  function progressRows(u) {
    const byKey = new Map();
    for (const r of data.roster) byKey.set(r.key, { key: r.key, name: r.name, cls: r.cls, p: null });
    for (const p of (unitData[u.id] || { students: [] }).students) {
      const k = p.student && p.student.key;
      if (!k) continue;
      const row = byKey.get(k) || { key: k, name: p.student.name, cls: p.student.cls, p: null };
      row.p = p;
      byKey.set(k, row);
    }
    return [...byKey.values()].filter(r => !clsFilter || r.cls === clsFilter)
      .sort((a, b) => a.cls.localeCompare(b.cls, "he") || a.name.localeCompare(b.name, "he"));
  }

  function cell(r, s, u) {
    const a = assignOf(u.id, r.cls);
    if (!a.open.includes(s.id)) return `<td class="c closed" title="סגור לכיתה">${icon("i-lock")}</td>`;
    const t = r.p && r.p.summary && r.p.summary.per && r.p.summary.per[s.id];
    if (!t || !t.done) return `<td class="c"></td>`;
    if (t.done < t.count) return `<td class="c part" title="ענה על ${t.done} מתוך ${t.count} שאלות">${t.done}/${t.count}</td>`;
    const p = Math.round(t.pct);
    return `<td class="c ${p >= 80 ? "hi" : p >= 55 ? "mid" : "lo"}">${p}</td>`;
  }

  function renderProgress() {
    const u = unit();
    if (u.type === "external") {
      $("pProgress").innerHTML = `<div class="t-head"><div><h2>התקדמות וציונים</h2></div></div>${unitPicker()}<p class="empty-note">${icon("i-info")}זו יחידה חיצונית (קישור בלבד). ההתקדמות בה נשמרת בלוח הבקרה של היחידה עצמה.</p>`;
      return;
    }
    if (!unitData[u.id]) {
      $("pProgress").innerHTML = `<div class="t-head"><div><h2>התקדמות וציונים</h2></div></div>${unitPicker()}<p class="muted">טוען…</p>`;
      loadUnit(u.id).then(render).catch(() => status("לא הצלחנו לטעון את היחידה.", true));
      return;
    }
    const rs = progressRows(u);
    const scr = u.screens.filter(s => s.graded);
    const notIn = rs.filter(r => !r.p).length;
    $("pProgress").innerHTML = `<div class="t-head"><div><h2>התקדמות וציונים</h2>
      <p class="sub">ציון לכל מסך (באחוזים) אחרי שהתלמיד ענה על כל השאלות בו. "3/8": ענה על חלק מהשאלות. הציון הכללי מחושב רק מהמסכים הפתוחים לכיתה.</p></div>
      <label class="t-filter">כיתה <select id="clsFilter"><option value="">כל הכיתות</option>${classes().map(c => `<option${c === clsFilter ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></label></div>
      ${unitPicker()}
      <p class="t-summary">${rs.length} תלמידים · ${rs.length - notIn} נכנסו ליחידה · ${rs.filter(r => r.p && r.p.submittedAt).length} שלחו למורה${notIn ? ` · <b>${notIn} עוד לא נכנסו</b>` : ""}</p>
      ${rs.length ? `<div class="t-scroll"><table class="t-table"><thead><tr><th>שם</th><th>כיתה</th>${scr.map(s => `<th class="c" title="${esc(s.title)}"><span>${esc(s.short)}</span></th>`).join("")}<th class="c">ציון</th><th>שליחה</th><th>פעילות אחרונה</th></tr></thead>
        <tbody>${rs.map(r => `<tr class="${r.p ? "" : "never"}"><th scope="row">${esc(r.name)}</th><td>${esc(r.cls)}</td>
          ${r.p ? scr.map(s => cell(r, s, u)).join("") + `<td class="c final">${r.p.summary && typeof r.p.summary.final === "number" ? Math.round(r.p.summary.final) : ""}</td><td>${r.p.submittedAt ? `<span class="ok">${icon("i-check")}${when(r.p.submittedAt)}</span>` : ""}</td><td class="muted">${when(r.p.updatedAt)}</td>`
            : `<td colspan="${scr.length + 3}" class="muted">עוד לא נכנס ליחידה</td>`}</tr>`).join("")}</tbody></table></div>`
      : `<p class="empty-note">${icon("i-info")}אין עדיין תלמידים. בלשונית "תלמידים וקודים" מוסיפים את רשימות הכיתות.</p>`}
      ${openAnswers(u, rs)}`;
  }

  // תשובות לשאלות הפתוחות: לא נבדקות אוטומטית, המורה קורא אותן כאן
  function openAnswers(u, rs) {
    const qs = openQs[u.id] || [];
    if (!qs.length) return "";
    const q = qs.find(x => x.id === openSel) || qs[0];
    const scrTitle = sid => (u.screens.find(s => s.id === sid) || {}).short || sid;
    const plain = s => String(s || "").replace(/\*\*/g, "");
    const rows = rs.filter(r => r.p).map(r => ({ r, a: (((r.p.answers || {})[q.sid] || {})[q.id] || {}).att }))
      .map(x => ({ r: x.r, text: x.a && x.a.length ? String(x.a[0]) : "" }));
    const got = rows.filter(x => x.text);
    return `<section class="t-open"><h2>תשובות לשאלות הפתוחות</h2>
      <p class="sub">השאלות הפתוחות לא נכנסות לציון. כאן אפשר לקרוא מה כל תלמיד כתב.</p>
      <label class="t-filter">שאלה <select id="openSel">${qs.map(x => `<option value="${esc(x.id)}"${x.id === q.id ? " selected" : ""}>${esc(scrTitle(x.sid))}: ${esc(plain(x.prompt).slice(0, 60))}…</option>`).join("")}</select></label>
      <p class="t-open-q">${esc(plain(q.prompt))}</p>
      <p class="t-summary">${got.length} ענו מתוך ${rows.length} שנכנסו ליחידה</p>
      ${got.length ? `<ul class="t-open-list">${got.map(x => `<li><div class="who"><strong>${esc(x.r.name)}</strong> <span class="muted">${esc(x.r.cls)}</span></div><p>${esc(x.text)}</p></li>`).join("")}</ul>` : `<p class="empty-note">${icon("i-info")}עוד אין תשובות לשאלה הזאת.</p>`}
    </section>`;
  }

  function renderCodes() {
    if (!codesCls) codesCls = classes()[0];
    const list = data.roster.filter(r => r.cls === codesCls).sort((a, b) => a.name.localeCompare(b.name, "he"));
    const seen = new Set(data.progress.map(p => p.key));
    $("pCodes").innerHTML = `<div class="t-head"><div><h2>תלמידים וקודים</h2>
      <p class="sub">לכל תלמיד קוד אישי אחד לכל השנה ולכל היחידות. נכנסים לאתר עם כיתה, שם וקוד. אחרי 8 ניסיונות שגויים הכניסה בשם הזה ננעלת ל־10 דקות, ו"קוד חדש" משחרר אותה.</p></div></div>
      <div class="cls-tabs">${classes().map(c => `<button type="button" class="${c === codesCls ? "on" : ""}" data-codes="${esc(c)}">${esc(c)} <small>${data.roster.filter(r => r.cls === c).length}</small></button>`).join("")}</div>
      <div class="codes-grid">
        <div class="card">
          <h3>רשימת השמות של ${esc(codesCls)}</h3>
          <p class="sub">שם פרטי ושם משפחה, שם בכל שורה (אפשר להדביק מגיליון). מי שכבר ברשימה שומר על הקוד שלו, ותלמיד חדש מקבל קוד חדש.</p>
          <textarea class="input" id="names" placeholder="ישראל ישראלי&#10;נועה כהן">${esc(list.map(r => r.name).join("\n"))}</textarea>
          <button type="button" class="btn btn-primary" id="saveNames">שמירת הרשימה</button>
        </div>
        <div class="card">
          <div class="codes-head"><h3>קודים · ${esc(codesCls)}</h3>${list.length ? `<button type="button" class="btn btn-secondary btn-sm" id="printCards">${icon("i-print")}הדפסת פתקים</button>` : ""}</div>
          ${list.length ? `<table class="t-table codes"><thead><tr><th>שם</th><th>קוד</th><th>נכנס לאתר</th><th></th></tr></thead><tbody>
            ${list.map(r => `<tr><th scope="row">${esc(r.name)}</th><td class="code">${esc(r.code)}</td><td>${seen.has(r.key) ? `<span class="ok">${icon("i-check")}כן</span>` : `<span class="muted">עוד לא</span>`}</td>
              <td><button type="button" class="linklike" data-reset="${esc(r.key)}">קוד חדש</button></td></tr>`).join("")}
          </tbody></table>` : `<p class="empty-note">${icon("i-info")}אין עדיין רשימה לכיתה הזו. בלי רשימה, תלמידי הכיתה לא יכולים להיכנס.</p>`}
        </div>
      </div>
      <div class="card import-card">
        <h3>${icon("i-up")} העתקת תלמידים וקודים מיחידת התרכובות</h3>
        <p class="sub">כך התלמידים נכנסים עם אותו קוד שכבר יש להם. הגיליון של יחידת התרכובות לא משתנה: רק מעתיקים ממנו.</p>
        <ol>
          <li>פותחים את הגיליון "תרכובות כיתה ח - מעקב", ועוברים ללשונית <b>roster</b>.</li>
          <li>מסמנים את העמודות <b>כיתה, שם, קוד</b> (אפשר עם שורת הכותרת) ומעתיקים (Ctrl+C).</li>
          <li>מדביקים כאן (Ctrl+V) ולוחצים "בדיקה".</li>
        </ol>
        <textarea class="input" id="importText" placeholder="ח1&#9;ישראל ישראלי&#9;1234"></textarea>
        <div class="import-preview" id="importPreview">${importPreview()}</div>
        <div class="btnrow"><button type="button" class="btn btn-secondary" id="importCheck">בדיקה</button>
          <button type="button" class="btn btn-primary" id="importGo"${importRows && importRows.ok.length ? "" : " disabled"}>העתקה לאתר</button></div>
      </div>`;
  }

  function parseImport(text) {
    const ok = [], bad = [];
    const known = new Set(classes());
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const parts = line.split(/\t|,(?=\S)/).map(s => s.trim());
      if (parts[0] === "כיתה" || /^key$/i.test(parts[3] || "")) continue; // שורת כותרת
      const [cls, name, code] = parts;
      if (!cls || !name || name.length < 2) { bad.push(line.trim()); continue; }
      ok.push({ cls, name, code: (code || "").replace(/\D/g, ""), unknownCls: !known.has(cls) });
    }
    return { ok, bad };
  }

  function importPreview() {
    if (!importRows) return "";
    const { ok, bad } = importRows;
    const byCls = {};
    ok.forEach(r => { byCls[r.cls] = (byCls[r.cls] || 0) + 1; });
    const unknown = [...new Set(ok.filter(r => r.unknownCls).map(r => r.cls))];
    const noCode = ok.filter(r => !/^\d{4}$/.test(r.code)).length;
    return `<div class="feedback ${ok.length ? "feedback-info" : "feedback-bad"}">${icon("i-info")}<div>
      ${ok.length ? `נמצאו ${ok.length} תלמידים: ${Object.entries(byCls).map(([c, n]) => `${esc(c)} (${n})`).join(", ")}.` : "לא נמצאו שורות תקינות. בדוק שהעתקת את העמודות כיתה, שם וקוד."}
      ${unknown.length ? `<br>שים לב: הכיתות ${unknown.map(esc).join(", ")} לא מופיעות ברשימת הכיתות של האתר.` : ""}
      ${noCode ? `<br>${noCode} תלמידים בלי קוד תקין יקבלו קוד חדש.` : ""}
      ${bad.length ? `<br>${bad.length} שורות לא הובנו ולא יועתקו.` : ""}</div></div>`;
  }

  function printCards() {
    const list = data.roster.filter(r => r.cls === codesCls).sort((a, b) => a.name.localeCompare(b.name, "he"));
    const url = new URL(Api.BASE + "index.html", location.href).href.replace(/index\.html$/, "");
    $("cardsPrint").innerHTML = list.map(r => `<div class="pcard"><b>${esc(Api.config().siteTitle)}</b><span class="nm">${esc(r.name)} · ${esc(r.cls)}</span><span class="cd">קוד אישי: <b dir="ltr">${esc(r.code)}</b></span><span class="url" dir="ltr">${esc(url)}</span></div>`).join("");
    document.body.classList.add("printing-cards");
    window.print();
  }
  window.addEventListener("afterprint", () => document.body.classList.remove("printing-cards"));

  function renderExport() {
    $("pExport").innerHTML = `<div class="t-head"><div><h2>ייצוא לגיליון</h2><p class="sub">קובץ CSV שנפתח ב־Excel או ב־Google Sheets: שם, כיתה, ציון לכל מסך, ציון כללי, שליחה ופעילות אחרונה. בלי הקודים האישיים.</p></div></div>
      ${unitPicker()}
      <div class="card export-card">
        <label class="t-filter">כיתה <select id="expCls"><option value="">כל הכיתות</option>${classes().map(c => `<option>${esc(c)}</option>`).join("")}</select></label>
        <button type="button" class="btn btn-primary" id="doExport">${icon("i-down")}הורדת הקובץ</button>
      </div>`;
  }

  async function exportCsv(cls) {
    const u = unit();
    if (u.type === "external") { status("ליחידה חיצונית אין נתונים באתר.", true); return; }
    if (!unitData[u.id]) await loadUnit(u.id);
    const saved = clsFilter; clsFilter = cls;
    const rs = progressRows(u);
    clsFilter = saved;
    const scr = u.screens.filter(s => s.graded);
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["שם", "כיתה", ...scr.map(s => s.short), "ציון", "נשלח למורה", "פעילות אחרונה"].map(q).join(",")];
    for (const r of rs) {
      const a = assignOf(u.id, r.cls);
      const per = r.p && r.p.summary && r.p.summary.per || {};
      const cells = scr.map(s => !a.open.includes(s.id) ? "סגור" : !per[s.id] || !per[s.id].done ? "" : per[s.id].done < per[s.id].count ? `${per[s.id].done}/${per[s.id].count}` : Math.round(per[s.id].pct));
      lines.push([r.name, r.cls, ...cells, r.p ? (r.p.summary && typeof r.p.summary.final === "number" ? Math.round(r.p.summary.final) : "") : "לא נכנס", r.p && r.p.submittedAt ? when(r.p.submittedAt) : "", r.p ? when(r.p.updatedAt) : ""].map(q).join(","));
    }
    const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${u.title}-${cls || "כל-הכיתות"}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- אירועים ---------- */

  function bind() {
    document.addEventListener("click", async e => {
      const t = e.target;
      const tb = t.closest("[data-tab]");
      if (tb) { tab = tb.dataset.tab; render(); return; }
      if (t.closest("#tRefresh")) { loadAll(); return; }
      if (t.closest("#tLogout")) { logout(); return; }
      const ub = t.closest("[data-unit]");
      if (ub) { unitSel = ub.dataset.unit; render(); return; }
      const ao = t.closest("[data-allopen]"), ac = t.closest("[data-allclose]");
      if (ao || ac) {
        const c = (ao || ac).dataset[ao ? "allopen" : "allclose"], u = unit(), a = assignOf(u.id, c);
        saveAssign(u.id, c, a.visible, ao ? u.screens.map(s => s.id) : []);
        return;
      }
      const cb = t.closest("[data-codes]");
      if (cb) { codesCls = cb.dataset.codes; render(); return; }
      if (t.closest("#saveNames")) {
        const btn = t.closest("#saveNames");
        const names = $("names").value.split(/[\r\n]+/).map(l => l.replace(/^[\s\d.)\-–•,]+/, "").replace(/[\t,;]+/g, " ").trim().replace(/\s+/g, " ")).filter(s => s.length >= 2);
        const removed = data.roster.filter(r => r.cls === codesCls && !names.some(n => Api.studentKey(codesCls, n) === r.key));
        if (removed.length && !twoStep(btn, `${removed.length} שמות יוסרו (העבודה שלהם נשמרת). לחץ שוב לאישור`)) return;
        status("שומר…");
        try { const r = await call("rosterSet", { cls: codesCls, names }); data.roster = r.roster; status(`נשמר: ${data.roster.filter(x => x.cls === codesCls).length} תלמידים ב${codesCls}.`); }
        catch { status("השמירה נכשלה. נסה שוב.", true); }
        render(); return;
      }
      const rs = t.closest("[data-reset]");
      if (rs) {
        if (!twoStep(rs, "הקוד הישן יפסיק לעבוד. לחץ שוב")) return;
        try { const r = await call("rosterReset", { key: rs.dataset.reset }); data.roster = r.roster; status("נוצר קוד חדש."); }
        catch { status("לא הצלחנו ליצור קוד חדש.", true); }
        render(); return;
      }
      if (t.closest("#printCards")) { printCards(); return; }
      if (t.closest("#importCheck")) {
        const text = $("importText").value;
        importRows = parseImport(text);
        render();
        $("importText").value = text;
        return;
      }
      if (t.closest("#importGo")) {
        if (!importRows || !importRows.ok.length) return;
        status("מעתיק…");
        try {
          const r = await call("rosterImport", { rows: importRows.ok.map(x => ({ cls: x.cls, name: x.name, code: x.code })) });
          data.roster = r.roster;
          status(`הועתקו ${r.added} תלמידים חדשים${r.updated ? `, ${r.updated} עודכנו` : ""}${r.fixed.length ? `, ${r.fixed.length} קיבלו קוד חדש` : ""}.`);
          importRows = null;
        } catch { status("ההעתקה נכשלה. נסה שוב.", true); }
        render(); return;
      }
      if (t.closest("#doExport")) { exportCsv($("expCls").value); return; }
    });
    document.addEventListener("change", e => {
      const t = e.target;
      const u = unit();
      if (t.matches("[data-vis]")) {
        const a = assignOf(u.id, t.dataset.vis);
        // כשמציגים יחידה בפעם הראשונה, נפתחים רק המסכים שפתוחים תמיד; את השאר פותחים בהדרגה
        saveAssign(u.id, a.cls, t.checked, a.open);
        return;
      }
      if (t.matches("[data-scr]")) {
        const a = assignOf(u.id, t.dataset.cls);
        const set = new Set(a.open);
        if (t.checked) set.add(t.dataset.scr); else set.delete(t.dataset.scr);
        saveAssign(u.id, a.cls, a.visible, u.screens.map(s => s.id).filter(id => set.has(id)));
        return;
      }
      if (t.id === "clsFilter") { clsFilter = t.value; render(); }
      if (t.id === "openSel") { openSel = t.value; render(); }
    });
  }

  /* ---------- כניסה ---------- */

  function logout() { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* */ } location.reload(); }

  async function enter(tok, silent) {
    token = tok;
    try {
      await call("ping");
      try { sessionStorage.setItem(TOKEN_KEY, tok); } catch { /* */ }
      $("tLogin").hidden = true; $("tApp").hidden = false;
      $("tMode").hidden = Api.isRemote();
      await loadAll();
      return true;
    } catch (e) {
      if (!silent) $("tErr").textContent = e.message === "unauthorized" ? "הסיסמה לא נכונה." : "אין חיבור לשרת. נסה שוב.";
      return false;
    }
  }

  async function init() {
    await Api.init();
    $("tSiteName").textContent = Api.config().siteTitle;
    bind();
    $("tLoginForm").addEventListener("submit", async e => {
      e.preventDefault();
      $("tErr").textContent = "";
      $("tLoginBtn").disabled = true;
      await enter($("tToken").value.trim());
      $("tLoginBtn").disabled = false;
    });
    let saved = "";
    try { saved = sessionStorage.getItem(TOKEN_KEY) || ""; } catch { /* */ }
    if (saved && await enter(saved, true)) return;
    $("tLogin").hidden = false;
    $("tTest").hidden = Api.isRemote();
    $("tToken").focus();
  }
  init();
})();
