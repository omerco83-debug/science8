// אתר התלמידים: כניסה עם כיתה, שם וקוד אישי, ואז רשימת היחידות שהמורה פתח לכיתה.
(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id, cls) => `<svg class="i${cls ? " " + cls : ""}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const app = $("app");

  /* ---------- כניסה ---------- */

  function heroArt() {
    // שלוש כוסות: חומר טהור, תערובת אחידה ותערובת לא אחידה
    const dots = (cx, cols, seed) => {
      let s = seed, out = "";
      const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < 16; i++) {
        const x = cx - 34 + rnd() * 68, y = 150 + rnd() * 62;
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${cols[i % cols.length]}"/>`;
      }
      return out;
    };
    const beaker = (cx, liquid, inner) => `<g>
      <path d="M${cx - 46} 92 v118 a14 14 0 0 0 14 14 h64 a14 14 0 0 0 14 -14 v-118" fill="#fff" stroke="#A7B3C4" stroke-width="3"/>
      <path d="M${cx - 43} 140 v70 a11 11 0 0 0 11 11 h64 a11 11 0 0 0 11 -11 v-70 z" fill="${liquid}"/>${inner}
      <path d="M${cx - 52} 92 h104" stroke="#A7B3C4" stroke-width="3" stroke-linecap="round"/></g>`;
    const sand = (cx) => { let o = ""; for (let i = 0; i < 9; i++) o += `<circle cx="${cx - 32 + i * 8}" cy="${213 - (i % 2) * 5}" r="5" fill="#C9A267"/>`; return o; };
    return `<svg class="hero" viewBox="0 0 440 250" role="img" aria-label="שלוש כוסות: חומר טהור, תמיסה ותערובת עם משקע">
      ${beaker(70, "#E7EEF9", dots(70, ["#2457A3"], 3))}
      ${beaker(220, "#EAF3EE", dots(220, ["#2457A3", "#2B8A57"], 7))}
      ${beaker(370, "#E7EEF9", dots(370, ["#2457A3"], 11) + sand(370))}
    </svg>`;
  }

  function renderLogin(msg) {
    const cfg = Api.config();
    app.innerHTML = `<section class="login">
      <div class="login-art"><div><p class="eyebrow">אתר הלמידה של שכבת ח׳</p><h1>שלום! מוכנים ללמוד?</h1></div>
        <p>נכנסים עם הקוד האישי, ומוצאים כאן את כל היחידות שהמורה פתח לכיתה שלכם.</p>${heroArt()}</div>
      <form class="card login-card" id="loginForm" novalidate>
        <h2>כניסה</h2>
        <p class="sub">אותו קוד אישי כמו ביחידת התרכובות.</p>
        <div class="field"><span class="lbl-like" id="clsLbl">כיתה</span>
          <div class="segmented" role="radiogroup" aria-labelledby="clsLbl">${cfg.classes.map(c => `<button type="button" role="radio" aria-pressed="false" aria-checked="false" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div></div>
        <div class="field"><label for="name">שם פרטי ושם משפחה</label><input class="input" id="name" autocomplete="off" maxlength="60"></div>
        <div class="field"><label for="code">קוד אישי</label><input class="input login-code" id="code" inputmode="numeric" autocomplete="off" maxlength="8" dir="ltr"></div>
        <div class="login-err" id="loginErr" aria-live="polite">${msg ? `<div class="feedback feedback-bad">${icon("i-x")}<div>${esc(msg)}</div></div>` : ""}</div>
        <button class="btn btn-primary btn-block" type="submit" id="loginBtn">כניסה ${icon("i-arrow")}</button>
        <p class="login-note">${icon("i-info")}<span>חשוב לכתוב את השם בדיוק כמו ברשימת הכיתה. שכחת את הקוד? פנה למורה.</span></p>
      </form></section>`;

    let cls = "";
    const prev = sessionStorage.getItem("tg8:lastCls");
    for (const b of app.querySelectorAll("[data-c]")) {
      const pick = () => { cls = b.dataset.c; for (const o of app.querySelectorAll("[data-c]")) { const on = o === b; o.setAttribute("aria-pressed", String(on)); o.setAttribute("aria-checked", String(on)); } };
      b.addEventListener("click", pick);
      if (prev && b.dataset.c === prev) pick();
    }
    $("loginForm").addEventListener("submit", async e => {
      e.preventDefault();
      const err = $("loginErr");
      const show = t => { err.innerHTML = `<div class="feedback feedback-bad">${icon("i-x")}<div>${esc(t)}</div></div>`; };
      const name = $("name").value.trim(), code = $("code").value.trim();
      if (!cls) return show("בחר כיתה.");
      if (name.length < 2) return show("כתוב שם פרטי ושם משפחה.");
      if (!code) return show("כתוב את הקוד האישי.");
      err.innerHTML = "";
      $("loginBtn").disabled = true;
      try {
        const r = await Api.call("login", { cls, name, code });
        if (!r.ok) { show(Api.errorText(r.error)); return; }
        Api.setSession({ cls, name: r.student.name, code });
        sessionStorage.setItem("tg8:lastCls", cls);
        renderHome(r);
      } catch (ex) { show(Api.errorText(ex.message === "offline" ? "offline" : "")); }
      finally { const b = $("loginBtn"); if (b) b.disabled = false; }
    });
    $("who").hidden = true;
    $("name").focus();
  }

  /* ---------- רשימת היחידות ---------- */

  const decoArt = `<svg class="deco" viewBox="0 0 92 92" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3">
    <path d="M30 14h32M36 14v22L18 70a7 7 0 0 0 6 10h44a7 7 0 0 0 6-10L56 36V14"/></g>
    <g fill="rgba(255,255,255,.8)"><circle cx="38" cy="64" r="4"/><circle cx="50" cy="70" r="4"/><circle cx="58" cy="60" r="4"/><circle cx="44" cy="54" r="3"/></g></svg>`;

  const duration = m => m === 60 ? "שעה" : m === 120 ? "שעתיים" : m % 60 === 0 ? `${m / 60} שעות` : `${m} דקות`;

  function unitCard(u, info) {
    const graded = (info.screens || []).filter(s => s.graded);
    const openGraded = graded.filter(s => (u.open || []).includes(s.id));
    const sum = u.summary;
    const done = sum ? Math.min(sum.screens || 0, openGraded.length || graded.length) : 0;
    const total = openGraded.length;
    const pct = total ? Math.round(100 * done / total) : 0;
    let tag = `<span class="tag">חדש</span>`, btn = "התחלה";
    if (sum && sum.submitted) { tag = `<span class="tag tag-ok">${icon("i-check")}נשלח למורה</span>`; btn = "כניסה ליחידה"; }
    else if (sum) { tag = `<span class="tag tag-warn">בתהליך</span>`; btn = "להמשיך מאיפה שעצרתי"; }
    const external = info.type === "external";
    const href = external ? info.url : Api.BASE + info.path;
    return `<article class="card unit-card">
      <div class="unit-cover" style="background:${esc(info.color || "#2457A3")}">${decoArt}${external ? "" : tag}<h3>${esc(info.title)}</h3></div>
      <div class="unit-body">
        <p>${esc(info.subtitle || "")}</p>
        <div class="unit-meta">${info.minutes ? `<span class="tag">כ־${duration(info.minutes)}</span>` : ""}
          ${!external && total ? `<span class="tag tag-blue">${total} חלקים פתוחים</span>` : ""}
          ${sum && typeof sum.final === "number" && done ? `<span class="tag">ציון עד עכשיו: ${Math.round(sum.final)}</span>` : ""}</div>
        ${!external && total ? `<div class="progress-row"><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="התקדמות"><i style="width:${pct}%"></i></div><span>${done} מתוך ${total}</span></div>` : ""}
        <a class="btn btn-primary" href="${esc(href)}"${external ? ` target="_blank" rel="noopener"` : ""}>${esc(external ? "פתיחת היחידה" : btn)} ${icon(external ? "i-link" : "i-arrow")}</a>
      </div></article>`;
  }

  function renderHome(r) {
    const s = Api.session();
    $("who").hidden = false;
    $("whoName").textContent = `${s.name} · ${s.cls}`;
    $("whoAv").textContent = s.name.trim().charAt(0);
    const list = (r.units || []).map(u => ({ u, info: Api.unitInfo(u.id) })).filter(x => x.info);
    const first = s.name.split(" ")[0];
    app.innerHTML = `<section class="home">
      <div class="home-head"><div><h1>שלום ${esc(first)}</h1><p>${list.length ? "אלה היחידות שפתוחות לכיתה שלך:" : ""}</p></div></div>
      ${list.length ? `<div class="units">${list.map(x => unitCard(x.u, x.info)).join("")}</div>`
        : `<div class="card empty-home">${icon("i-inbox")}<h2>אין עדיין יחידות פתוחות</h2><p class="muted">כשהמורה יפתח יחידה לכיתה שלך, היא תופיע כאן.</p></div>`}
    </section>`;
  }

  /* ---------- הפעלה ---------- */

  async function start() {
    await Api.init();
    const cfg = Api.config();
    $("siteTitle").textContent = cfg.siteTitle;
    document.title = cfg.siteTitle;
    $("testBanner").hidden = Api.isRemote();
    $("logout").addEventListener("click", () => { Api.setSession(null); renderLogin(); });
    const s = Api.session();
    if (!s) { renderLogin(); return; }
    app.innerHTML = `<p class="home muted">טוען…</p>`;
    try {
      const r = await Api.studentCall("login");
      if (!r.ok) { Api.setSession(null); renderLogin(Api.errorText(r.error)); return; }
      renderHome(r);
    } catch { renderLogin(Api.errorText("offline")); }
  }
  start();
})();
