// הדמיות של יחידת "תערובות". כל הדמיה היא בלוק: מקבלת (b, sid, tools) ומחזירה { el, draw, done, score, weight }.
// Sims.graded[type] מחשב ציון בלי לבנות את הבלוק בדף (בשביל סיכום הציונים).
(function (root) {
  "use strict";

  /* ---------- ציורים קטנים ---------- */

  const ICONS = {
    tank: `<rect x="24" y="16" width="24" height="50" rx="10" fill="#7DB3E8" stroke="#33445C" stroke-width="2.5"/><rect x="31" y="6" width="10" height="11" rx="2" fill="#A7B3C4" stroke="#33445C" stroke-width="2.5"/><rect x="24" y="30" width="24" height="10" fill="#FFFFFF" opacity=".8"/><text x="36" y="38.5" font-size="8" text-anchor="middle" font-family="Rubik" font-weight="700" fill="#2457A3" direction="ltr">O₂</text>`,
    bottle: `<path d="M29 8h14v10l6 8v38a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4V26l6-8z" fill="#E7F2FC" stroke="#33445C" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 38h22v24a3 3 0 0 1-3 3H28a3 3 0 0 1-3-3z" fill="#9CCBF0"/><rect x="27" y="4" width="18" height="6" rx="2" fill="#2457A3"/>`,
    nail: `<rect x="14" y="14" width="44" height="7" rx="2" fill="#A7B3C4" stroke="#33445C" stroke-width="2.5"/><path d="M31 21h10v34l-5 12-5-12z" fill="#C9D2DD" stroke="#33445C" stroke-width="2.5" stroke-linejoin="round"/>`,
    air: `<rect x="10" y="10" width="52" height="52" rx="6" fill="#EAF4FD" stroke="#33445C" stroke-width="2.5"/><path d="M36 10v52M10 36h52" stroke="#33445C" stroke-width="2.5"/><path d="M16 26c6-6 12 4 18-2M40 50c6-6 12 4 18-2M42 24c5-5 10 3 14-1" fill="none" stroke="#7DB3E8" stroke-width="2.5" stroke-linecap="round"/>`,
    cup: `<path d="M16 18h40l-5 46H21z" fill="#F4F9FE" stroke="#33445C" stroke-width="2.5" stroke-linejoin="round"/><path d="M18.5 34h35l-3.4 28H21.9z" fill="#CFE6F8"/><rect x="26" y="9" width="10" height="10" rx="1.5" fill="#fff" stroke="#33445C" stroke-width="2" transform="rotate(-12 31 14)"/><rect x="38" y="7" width="9" height="9" rx="1.5" fill="#fff" stroke="#33445C" stroke-width="2" transform="rotate(10 42 12)"/>`,
    tap: `<path d="M12 20h26a8 8 0 0 1 8 8v4" fill="none" stroke="#33445C" stroke-width="7" stroke-linecap="round"/><rect x="20" y="10" width="10" height="6" rx="2" fill="#33445C"/><path d="M46 38c-3 5-3 8 0 9 3-1 3-4 0-9z" fill="#7DB3E8"/><path d="M30 48h32l-4 18H34z" fill="#F4F9FE" stroke="#33445C" stroke-width="2.5" stroke-linejoin="round"/><path d="M31.5 55h29l-2.6 10H34.2z" fill="#CFE6F8"/>`
  };
  const iconSvg = (k, size) => `<svg viewBox="0 0 72 72" width="${size || 56}" height="${size || 56}" aria-hidden="true">${ICONS[k] || ""}</svg>`;

  // תמונת פתיחה: מוצרים מהמטבח
  function hero() {
    return `<svg class="hero-svg" viewBox="0 0 640 170" role="img" aria-label="מוצרים מהמטבח: חלב, מיץ, דבש וקטשופ">
      <rect x="0" y="0" width="640" height="170" rx="16" fill="#EAF1FA"/>
      <rect x="0" y="138" width="640" height="32" fill="#D7E2EF"/>
      <g transform="translate(70 30)"><path d="M0 22l14-18h44l14 18v94H0z" fill="#fff" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/><path d="M0 22h72" stroke="#33445C" stroke-width="3"/><rect x="10" y="44" width="52" height="34" rx="6" fill="#7DB3E8"/><text x="36" y="67" font-size="17" text-anchor="middle" font-family="Rubik" font-weight="700" fill="#fff">חלב</text></g>
      <g transform="translate(200 52)"><path d="M0 0h58l-7 96H7z" fill="#FFE2B8" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/><path d="M3 22h52l-5.5 72H8.5z" fill="#F7A733"/><circle cx="44" cy="-6" r="13" fill="#F7C548" stroke="#33445C" stroke-width="3"/></g>
      <g transform="translate(320 46)"><rect x="0" y="16" width="72" height="86" rx="14" fill="#F2B635" stroke="#33445C" stroke-width="3"/><rect x="6" y="0" width="60" height="18" rx="5" fill="#C9852B" stroke="#33445C" stroke-width="3"/><rect x="12" y="42" width="48" height="30" rx="6" fill="#FFF6DD"/><text x="36" y="63" font-size="16" text-anchor="middle" font-family="Rubik" font-weight="700" fill="#A35A12">דבש</text></g>
      <g transform="translate(450 18)"><path d="M22 0h20v16l10 14v86a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V30l10-14z" fill="#D8432F" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/><rect x="18" y="56" width="28" height="34" rx="5" fill="#fff"/><path d="M26 74c3-8 9-8 12 0" fill="none" stroke="#2B8A57" stroke-width="3" stroke-linecap="round"/></g>
      <g fill="#2457A3" opacity=".35"><circle cx="590" cy="40" r="8"/><circle cx="610" cy="70" r="5"/><circle cx="575" cy="90" r="6"/><circle cx="40" cy="60" r="6"/><circle cx="30" cy="100" r="4"/></g>
    </svg>`;
  }

  /* ---------- זכוכית מגדלת: חומר טהור או תערובת ---------- */

  // תוויות המיון: ברירת מחדל טהור/תערובת. במשימה אחרת: b.labels (לכל מפתח אות ראשונה שונה, כי היא נשמרת)
  const KIND = { pure: "חומר טהור", mix: "תערובת" };
  const labelsOf = b => b.labels || KIND;
  const STATE = { gas: "גז", liquid: "נוזל", solid: "מוצק" };

  function zoomParse(b, sid, t) {
    return t.att(sid, b.id).map(x => {
      const [h, rest] = String(x).split("|");
      const pick = {};
      (rest || "").split(",").filter(Boolean).forEach(kv => { const [k, v] = kv.split("="); pick[k] = Object.keys(labelsOf(b)).find(x => x[0] === v); });
      return { h: Number(h) || 0, pick };
    });
  }
  function zoomStatus(b, sid, t) {
    const a = zoomParse(b, sid, t);
    const n = b.items.length;
    const right = e => b.items.filter(it => e.pick[it.id] === it.kind).length;
    const last = a[a.length - 1];
    const max = t.cfg().attemptFactors.length;
    const final = !!last && (right(last) === n || a.length >= max);
    let score = 0;
    if (final) {
      const c1 = right(a[0]), cl = right(last);
      score = Math.max(0, (c1 + t.cfg().attemptFactors[Math.min(a.length, max) - 1] * (cl - c1)) / n - t.cfg().hintPenalty * last.h);
      if (a.length === 1) score = Math.max(0, c1 / n - t.cfg().hintPenalty * last.h);
    }
    return { a, last, final, score, right };
  }

  function zoomlab(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-zoom";
    const PK = `z:${sid}.${b.id}`, LK = `zl:${sid}.${b.id}`, HK = `h:${sid}.${b.id}`;
    let sel = null, anim = null;
    const picks = () => t.st(PK) || {};
    const looked = () => t.st(LK) || [];
    const hints = () => Math.max(Number(t.st(HK)) || 0, ...zoomParse(b, sid, t).map(x => x.h), 0);

    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">משימה</span><span class="q-att"></span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="zoom${b.items.some(it => it.scene) ? "" : " zoom-noview"}${Object.keys(labelsOf(b)).length > 3 ? " many" : ""}">
        <div class="zoom-items" role="list"></div>
        <div class="zoom-side">
          <div class="zoom-view" aria-live="polite"><div class="zoom-empty">${iconSvg("air", 0)}<p>לחץ על אחד החומרים כדי להסתכל עליו מקרוב.</p></div></div>
          <div class="zoom-cap"></div>
        </div>
      </div>
      <div class="zoom-fb" aria-live="polite"></div>
      <div class="zoom-actions"></div>`;
    const $items = el.querySelector(".zoom-items"), $view = el.querySelector(".zoom-view"), $cap = el.querySelector(".zoom-cap");
    const $fb = el.querySelector(".zoom-fb"), $act = el.querySelector(".zoom-actions"), $att = el.querySelector(".q-att");
    t.onLeave(() => anim && anim.stop());

    function show(id) {
      const it = b.items.find(x => x.id === id);
      sel = id;
      if (anim) anim.stop();
      const holder = document.createElement("div");
      $view.replaceChildren(holder);
      anim = Particles.view(holder, { state: it.state, items: it.scene, bg: it.state === "liquid" ? "#EEF6FD" : "#FBFCFE" }, { size: 300, seed: it.id, title: `מבט מקרוב: ${it.name}` });
      $cap.innerHTML = `<div class="zoom-title"><strong>${t.esc(it.name)}</strong><span class="tag">${STATE[it.state]}</span></div>${Particles.legend(it.scene)}`;
      if (!looked().includes(id)) { t.st(LK, [...looked(), id]); t.changed(false); }
      else draw();
    }

    function draw() {
      const s = zoomStatus(b, sid, t);
      const pk = picks(), lk = looked();
      const checked = s.last;
      const max = t.cfg().attemptFactors.length;
      $att.textContent = s.final ? "" : `בדיקה ${s.a.length + 1} מתוך ${max}`;
      $items.innerHTML = b.items.map(it => {
        const okBefore = checked && checked.pick[it.id] === it.kind;
        const lockedItem = s.final || okBefore;
        const cur = s.final || okBefore ? checked.pick[it.id] : pk[it.id];
        const mark = checked ? (checked.pick[it.id] === it.kind ? "ok" : "bad") : "";
        const seen = !it.scene || lk.includes(it.id);
        const L = labelsOf(b);
        return `<div class="zitem${sel === it.id ? " sel" : ""}${mark ? " m-" + mark : ""}" role="listitem">
          ${it.scene ? `<button type="button" class="zlook" data-look="${it.id}" aria-pressed="${sel === it.id}">${iconSvg(it.icon)}<span><strong>${t.esc(it.name)}</strong>${it.sub ? `<small>${t.esc(it.sub)}</small>` : ""}</span>
            <span class="zseen">${seen ? "" : "להסתכל"}</span></button>` : `<div class="zlook">${it.icon ? iconSvg(it.icon) : ""}<span><strong>${t.esc(it.name)}</strong>${it.sub ? `<small>${t.esc(it.sub)}</small>` : ""}</span></div>`}
          <div class="zpick" role="group" aria-label="${t.esc(it.name)}">${Object.keys(L).map(k => `<button type="button" class="chip${cur === k ? " on" : ""}" data-pick="${it.id}" data-k="${k}"${lockedItem || !seen ? " disabled" : ""}>${L[k]}</button>`).join("")}</div>
          ${mark === "bad" ? `<p class="zfb">${s.final ? `<strong>התשובה: ${L[it.kind]}.</strong> ` : "<strong>לא נכון. נסה לשנות.</strong> "}${t.esc(it.feedback)}</p>` : ""}
          ${mark === "ok" && s.final ? `<p class="zfb zfb-ok">${t.esc(it.feedback)}</p>` : ""}
        </div>`;
      }).join("");
      const h = hints();
      let out = "";
      if (s.final) out = s.right(s.last) === b.items.length ? t.fb("ok", s.a.length === 1 ? "סיווגת הכול נכון כבר בבדיקה הראשונה." : "עכשיו הכול מסווג נכון.", s.a.length === 1 ? "מצוין!" : "יפה.") + t.fb("info", t.rt(b.explanation), "לסיכום:") : t.fb("info", t.rt(b.explanation), "לסיכום:");
      else if (checked) out = t.fb("bad", `${s.right(checked)} מתוך ${b.items.length} נכונים. תקן את הפריטים שמסומנים באדום ולחץ שוב על "בדוק".`);
      for (let i = 0; i < h; i++) out += t.fb("hint", t.rt(b.hints[i]), `רמז ${i + 1}:`);
      $fb.innerHTML = out;
      const all = b.items.every(it => (checked && checked.pick[it.id] === it.kind) || pk[it.id]);
      const missingLook = b.items.filter(it => it.scene && !lk.includes(it.id)).length;
      $act.innerHTML = s.final ? "" : `<button type="button" class="btn btn-primary" data-check${all ? "" : " disabled"}>בדוק</button>
        <button type="button" class="btn btn-hint btn-sm" data-hint${h >= b.hints.length ? " disabled" : ""}>${h >= b.hints.length ? "אין עוד רמזים" : "רמז (מוריד 10%)"}</button>
        <span class="sub">${missingLook ? `עוד ${missingLook} חומרים להסתכל עליהם` : all ? "" : `סמן לכל פריט: ${Object.values(labelsOf(b)).join(" או ")}`}</span>`;
    }

    el.addEventListener("click", e => {
      const look = e.target.closest("[data-look]");
      if (look) { show(look.dataset.look); return; }
      if (!t.isOpen(sid)) return;
      const s = zoomStatus(b, sid, t);
      if (s.final) return;
      const pick = e.target.closest("[data-pick]");
      if (pick) { t.st(PK, Object.assign({}, picks(), { [pick.dataset.pick]: pick.dataset.k })); t.changed(false); return; }
      if (e.target.closest("[data-hint]")) { const h = hints(); if (h < b.hints.length) { t.st(HK, h + 1); t.changed(false); } return; }
      if (e.target.closest("[data-check]")) {
        const pk = picks(), last = s.last;
        const enc = b.items.map(it => {
          const v = last && last.pick[it.id] === it.kind ? last.pick[it.id] : pk[it.id];
          return `${it.id}=${String(v)[0]}`;
        }).join(",");
        t.push(sid, b.id, `${hints()}|${enc}`);
        t.changed(zoomStatus(b, sid, t).final);
      }
    });
    draw();
    return { el, draw, weight: b.weight || 1, done: () => zoomStatus(b, sid, t).final, score: () => zoomStatus(b, sid, t).score };
  }

  /* ---------- ניסוי רתיחה ---------- */

  const BOIL_PER_SPOON = 0.55; // כמה מעלות מוסיפה כפית מלח (כ-6 גרם) לכוס של 200 מ"ל מים, בקירוב

  function boil(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-boil";
    const K = `boil:${sid}.${b.id}`;
    const log = () => t.st(K) || [];
    let liquid = "pure", spoons = 2, busy = false, timer = 0, temp = 25, boiling = false;
    const target = () => liquid === "pure" ? 100 : Math.round((100 + BOIL_PER_SPOON * spoons) * 10) / 10;
    const isDone = () => { const l = log(); return l.length >= (b.need || 4) && l.some(r => r.l === "pure") && l.some(r => r.l === "salt"); };
    t.onLeave(() => clearInterval(timer));

    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="boil">
        <div class="boil-ctl">
          <p class="lbl">איזה נוזל?</p>
          <div class="choices" role="group" aria-label="בחירת נוזל">
            <button type="button" class="chip" data-liq="pure">מים מזוקקים</button>
            <button type="button" class="chip" data-liq="salt">מי מלח</button>
          </div>
          <label class="lbl salt-row">כמה כפיות מלח בכוס? <strong class="spn"></strong>
            <input type="range" min="1" max="6" step="1" value="2" class="spoons" aria-label="כמות המלח בכפיות"></label>
          <p class="sub salt-note">כפית מלח היא בערך 6 גרם, בכוס של 200 מ״ל מים.</p>
          <button type="button" class="btn btn-primary" data-heat>חימום</button>
        </div>
        <div class="boil-scene"></div>
      </div>
      <div class="boil-log"></div>
      <div class="boil-fb" aria-live="polite"></div>`;
    const $scene = el.querySelector(".boil-scene"), $log = el.querySelector(".boil-log"), $fb = el.querySelector(".boil-fb");
    const $sp = el.querySelector(".spoons"), $spn = el.querySelector(".spn");

    function scene() {
      const level = Math.max(0, Math.min(1, (temp - 20) / 85));
      const saltShade = liquid === "salt" ? "#D6E9F8" : "#CFE6F8";
      const bubbles = boiling ? Array.from({ length: 9 }, (_, i) => `<circle class="bub" cx="${92 + (i * 23) % 80}" cy="${176 - (i * 11) % 30}" r="${3 + i % 3}" style="animation-delay:${(i * .17).toFixed(2)}s"/>`).join("") : "";
      $scene.innerHTML = `<svg viewBox="0 0 300 252" role="img" aria-label="כוס על להבה עם מדחום. הטמפרטורה ${temp.toFixed(1)} מעלות">
        <rect x="0" y="0" width="300" height="252" rx="14" fill="#F6F8FB"/>
        <rect x="70" y="236" width="160" height="8" rx="3" fill="#A7B3C4"/><rect x="132" y="226" width="36" height="10" rx="2" fill="#64748B"/><rect x="84" y="210" width="112" height="4" rx="2" fill="#64748B"/>
        ${busy || boiling ? `<g transform="translate(2 10)"><path d="M135 216c-8-14 2-22 6-30 2 10 10 12 9 22 6-6 4-14 2-20 10 8 14 20 6 28z" fill="#F7A733"/><path d="M143 216c-4-8 1-12 3-17 2 6 6 8 4 17z" fill="#FFE08A"/></g>` : ""}
        <path d="M80 70h120l-6 140H86z" fill="#FFFFFF" fill-opacity=".6" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
        <path d="M83 110h114l-4.3 98H87.3z" fill="${saltShade}"/>
        <g fill="#FFFFFF" stroke="#7DB3E8" stroke-width="1.5">${bubbles}</g>
        <g transform="translate(222 30)">
          <rect x="0" y="0" width="18" height="160" rx="9" fill="#fff" stroke="#33445C" stroke-width="2.5"/>
          <circle cx="9" cy="170" r="14" fill="#D8432F" stroke="#33445C" stroke-width="2.5"/>
          <rect x="5" y="${f(150 - level * 140)}" width="8" height="${f(level * 140 + 14)}" fill="#D8432F"/>
        </g>
        <rect x="18" y="20" width="118" height="40" rx="8" fill="#142032"/>
        <text x="77" y="47" font-size="20" text-anchor="middle" font-family="Rubik" font-weight="700" fill="#7CF0A8" direction="ltr">${temp.toFixed(1)}°C</text>
        ${boiling ? `<text x="140" y="96" font-size="15" text-anchor="middle" font-family="Rubik" font-weight="700" fill="#2457A3">רותח!</text>` : ""}
      </svg>`;
    }
    const f = n => Math.round(n * 10) / 10;

    function draw() {
      el.querySelectorAll("[data-liq]").forEach(x => x.classList.toggle("on", x.dataset.liq === liquid));
      el.querySelectorAll("[data-liq], [data-heat], .spoons").forEach(x => { x.disabled = busy; });
      el.querySelector(".salt-row").hidden = el.querySelector(".salt-note").hidden = liquid !== "salt";
      $spn.textContent = spoons;
      const l = log();
      $log.innerHTML = l.length ? `<table class="scores"><thead><tr><th>מדידה</th><th>נוזל</th><th>כפיות מלח</th><th>טמפרטורת רתיחה</th></tr></thead>
        <tbody>${l.map((r, i) => `<tr><td>${i + 1}</td><td>${r.l === "pure" ? "מים מזוקקים" : "מי מלח"}</td><td>${r.l === "pure" ? "–" : r.s}</td><td dir="ltr" style="text-align:end">${r.T.toFixed(1)}°C</td></tr>`).join("")}</tbody></table>` : "";
      const need = b.need || 4;
      $fb.innerHTML = isDone() ? t.fb("ok", "יפה. תסתכל בטבלה: מה קרה למים המזוקקים בכל פעם, ומה קרה למי המלח?", "סיימת את הניסוי.")
        : `<p class="sub">מדידות: ${l.length} מתוך ${need} לפחות${l.length && !(l.some(r => r.l === "pure") && l.some(r => r.l === "salt")) ? " · נסה גם את הנוזל השני" : ""}</p>`;
    }

    el.addEventListener("click", e => {
      const lq = e.target.closest("[data-liq]");
      if (lq && !busy) { liquid = lq.dataset.liq; boiling = false; temp = 25; scene(); draw(); return; }
      if (e.target.closest("[data-heat]") && !busy) {
        busy = true; boiling = false; temp = 25;
        const T = target(), t0 = performance.now(), dur = 2600;
        draw();
        timer = setInterval(() => {
          const k = Math.min(1, (performance.now() - t0) / dur);
          temp = 25 + (T - 25) * (1 - Math.pow(1 - k, 2));
          if (k >= 1) {
            clearInterval(timer);
            temp = T; boiling = true; busy = false;
            if (t.isOpen(sid)) {
              t.st(K, [...log(), { l: liquid, s: liquid === "salt" ? spoons : 0, T }].slice(-12));
              t.changed(isDone());
            }
          }
          scene();
          if (!busy) draw();
        }, 50);
      }
    });
    el.addEventListener("input", e => {
      if (e.target.classList.contains("spoons")) { spoons = Number(e.target.value); boiling = false; temp = 25; scene(); draw(); }
    });
    scene();
    draw();
    return { el, draw, done: isDone };
  }


  /* ---------- ניסוי: מלח במים מול קמח במים ---------- */

  const SETTLE_STEPS = ["הוספת כפית", "ערבוב", "המתנה של 5 דקות"];

  function cupSvg(kind, step, k) {
    // step: 0 מים בלבד, 1 נוספה כפית, 2 ערבוב (k = התקדמות), 3 המתנה (k = התקדמות)
    const salt = kind === "salt";
    const pile = step === 1 ? 1 : step === 2 ? 1 - k : 0;
    const cloud = salt ? 0 : step === 2 ? .88 * k : step === 3 ? .88 * (1 - .9 * k) : 0;
    const sed = salt ? 0 : step === 3 ? 16 * k : 0;
    const swirl = step === 2 && k < 1;
    const crystals = salt
      ? [[96, 0], [104, -2], [111, 1], [100, -6], [108, -7], [117, -3], [92, -4]].map(([x, y]) => `<rect x="${x}" y="${183 + y}" width="6" height="6" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1" transform="rotate(20 ${x + 3} ${186 + y})"/>`).join("")
      : `<ellipse cx="105" cy="186" rx="26" ry="8" fill="#FBF6E9" stroke="#D9CBA6" stroke-width="1.5"/>`;
    return `<svg viewBox="0 0 210 230" role="img" aria-label="${salt ? "כוס מים עם מלח" : "כוס מים עם קמח"}">
      <defs><clipPath id="cw-${kind}"><path d="M43.6 70h122.8l-8.6 122H52.2z"/></clipPath></defs>
      <path d="M40 30h130l-10 166H50z" fill="#FFFFFF" fill-opacity=".55" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
      <g clip-path="url(#cw-${kind})">
        <rect x="40" y="70" width="130" height="130" fill="#CFE6F8"/>
        <rect x="40" y="70" width="130" height="130" fill="#FBF7EC" opacity="${cloud.toFixed(2)}"/>
        ${sed ? `<rect x="40" y="${(192 - sed).toFixed(1)}" width="130" height="${(sed + 8).toFixed(1)}" fill="#F3EAD3"/>` : ""}
        ${pile ? `<g transform="translate(105 190) scale(${Math.max(.05, pile).toFixed(2)}) translate(-105 -190)">${crystals}</g>` : ""}
        ${swirl ? `<path d="M70 120c20-14 50-14 70 0M76 146c18-12 40-12 58 0" fill="none" stroke="#2457A3" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>` : ""}
      </g>
      ${swirl ? `<rect x="118" y="8" width="6" height="150" rx="3" fill="#94A3B8" transform="rotate(${(Math.sin(k * 30) * 10).toFixed(1)} 121 150)"/>` : ""}
    </svg>`;
  }

  function cupText(kind, step) {
    if (step === 0) return "כוס עם מים";
    if (step === 1) return kind === "salt" ? "המלח בתחתית הכוס" : "הקמח בתחתית הכוס";
    if (step === 2) return kind === "salt" ? "המלח נעלם מהעין, והמים צלולים ושקופים" : "המים נהיו עכורים ולבנבנים";
    return kind === "salt" ? "גם אחרי 5 דקות: צלול ושקוף, ושום דבר לא שקע" : "אחרי 5 דקות: רוב הקמח שקע לתחתית";
  }

  function settle(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-settle";
    const K = `settle:${sid}.${b.id}`;
    const get = () => Object.assign({ salt: { step: 0, z: false }, flour: { step: 0, z: false } }, t.st(K) || {});
    let anim = null, busy = null, k = 1, timer = 0;
    const isDone = () => { const g = get(); return g.salt.step >= 3 && g.flour.step >= 3 && g.salt.z && g.flour.z; };
    t.onLeave(() => { clearInterval(timer); if (anim) anim.stop(); });
    const SCENE = {
      salt: { state: "liquid", items: [{ p: "H2O", n: 46 }, { p: "Na", n: 3 }, { p: "Clm", n: 3 }] },
      flour: { state: "liquid", items: [{ p: "H2O", n: 34 }, { p: "grain", n: 3 }] }
    };
    const NAME = { salt: "מלח במים", flour: "קמח במים" };

    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="settle">
        <div class="cups">${["salt", "flour"].map(kd => `<div class="cupbox" data-cup="${kd}">
          <h3>${NAME[kd]}</h3><div class="cup-art"></div><p class="cup-text" aria-live="polite"></p>
          <div class="cup-btns"><button type="button" class="btn btn-primary btn-sm" data-act="${kd}"></button>
          <button type="button" class="btn btn-secondary btn-sm" data-zoom="${kd}">🔍 מבט מקרוב</button></div></div>`).join("")}</div>
        <div class="zoom-side"><div class="zoom-view"><div class="zoom-empty"><p>אחרי הערבוב, לחץ על "מבט מקרוב" כדי לראות מה קורה בין החלקיקים.</p></div></div><div class="zoom-cap"></div></div>
      </div>
      <div class="settle-fb" aria-live="polite"></div>`;

    function draw() {
      const g = get();
      for (const kd of ["salt", "flour"]) {
        const box = el.querySelector(`[data-cup="${kd}"]`), c = g[kd];
        const kk = busy === kd ? k : 1;
        box.querySelector(".cup-art").innerHTML = cupSvg(kd, c.step, kk);
        box.querySelector(".cup-text").textContent = busy === kd ? (c.step === 2 ? "מערבבים…" : "ממתינים… (בהילוך מהיר)") : cupText(kd, c.step);
        const act = box.querySelector("[data-act]");
        act.hidden = c.step >= 3;
        act.textContent = SETTLE_STEPS[c.step] || "";
        act.disabled = !!busy;
        box.querySelector("[data-zoom]").disabled = c.step < 2 || !!busy;
      }
      el.querySelector(".settle-fb").innerHTML = isDone() ? t.fb("ok", "השווה בין שתי הכוסות: באיזו כוס אפשר להבחין ברכיבים, ובאיזו לא?", "סיימת את הניסוי.")
        : `<p class="sub">כדי לסיים: בכל כוס להוסיף, לערבב ולהמתין, ולהסתכל מקרוב על שתי הכוסות.</p>`;
    }

    el.addEventListener("click", e => {
      const a = e.target.closest("[data-act]");
      if (a && !busy) {
        const kd = a.dataset.act, g = get();
        if (g[kd].step >= 3) return;
        g[kd].step++;
        t.st(K, g);
        if (g[kd].step >= 2) {
          busy = kd; k = 0;
          const t0 = performance.now(), dur = g[kd].step === 2 ? 1800 : 2200;
          timer = setInterval(() => {
            k = Math.min(1, (performance.now() - t0) / dur);
            if (k >= 1) { clearInterval(timer); busy = null; t.changed(isDone()); }
            else draw();
          }, 40);
        }
        t.changed(false);
        return;
      }
      const z = e.target.closest("[data-zoom]");
      if (z && !busy) {
        const kd = z.dataset.zoom, g = get();
        if (anim) anim.stop();
        const holder = document.createElement("div");
        el.querySelector(".zoom-view").replaceChildren(holder);
        anim = Particles.view(holder, Object.assign({ bg: "#EEF6FD" }, SCENE[kd]), { size: 300, seed: kd, title: "מבט מקרוב: " + NAME[kd] });
        el.querySelector(".zoom-cap").innerHTML = `<div class="zoom-title"><strong>${NAME[kd]}</strong></div>${Particles.legend(SCENE[kd].items)}<p class="sub zoom-note">${kd === "salt" ? "המלח התפרק לחלקיקים בודדים, והם מפוזרים באופן שווה בין מולקולות המים." : "כל גרגר קמח הוא גוש של מיליוני חלקיקים. הגרגרים לא מתפרקים, ולכן אפשר לראות אותם, והם שוקעים."}</p>`;
        if (!g[kd].z) { g[kd].z = true; t.st(K, g); t.changed(isDone()); }
      }
    });
    draw();
    return { el, draw, done: isDone };
  }


  /* ---------- מעבדת התמוססות: מה מתמוסס במה ---------- */

  const LIQ = { water: { name: "מים", c: "#CFE6F8" }, oil: { name: "שמן", c: "#F3D36B" }, eth: { name: "כוהל", c: "#EEF3F9" } };
  const SOLUTES = { salt: "מלח", oil: "שמן", eth: "כוהל" };
  // תוצאות: ok = מתמוסס; layer: top/bottom = מי בשכבה העליונה; text = מה רואים
  const SOLUB = {
    "salt|water": { ok: true, text: "המלח נעלם, והנוזל שקוף ואחיד." },
    "salt|oil": { ok: false, sink: true, text: "גרגרי המלח שקעו לתחתית ונשארו שם." },
    "salt|eth": { ok: false, sink: true, little: true, text: "כמעט כל המלח נשאר בתחתית. רק מעט מאוד ממנו מתמוסס." },
    "oil|water": { ok: false, top: "oil", text: "השמן צף מעל המים בשכבה נפרדת." },
    "oil|eth": { ok: false, top: "eth", text: "השמן שקע מתחת לכוהל ונשאר בשכבה נפרדת." },
    "eth|water": { ok: true, text: "הכוהל והמים התערבבו לנוזל אחד שקוף ואחיד." },
    "eth|oil": { ok: false, top: "eth", text: "הכוהל צף מעל השמן בשכבה נפרדת." }
  };

  function tubeSvg(solute, solvent, phase, k) {
    // phase: 0 רק ממס, 1 מוסיפים, 2 מנערים (k), 3 תוצאה
    const r = SOLUB[solute + "|" + solvent];
    const base = LIQ[solvent].c;
    let body = `<rect x="0" y="70" width="60" height="140" fill="${base}"/>`;
    if (phase >= 3 && r) {
      if (r.ok) body = `<rect x="0" y="58" width="60" height="152" fill="${solute === "eth" ? "#DCEBF8" : base}"/>`;
      else if (r.sink) body += [8, 16, 24, 32, 40, 48, 12, 28, 44].map((x, i) => `<rect x="${x}" y="${178 - (i > 5 ? 7 : 0)}" width="7" height="7" fill="#fff" stroke="#94A3B8" transform="rotate(15 ${x + 3} ${181})"/>`).join("");
      else {
        const topC = r.top === solute ? LIQ[solute].c : base, botC = r.top === solute ? base : LIQ[solute].c;
        body = `<rect x="0" y="58" width="60" height="40" fill="${topC}"/><rect x="0" y="98" width="60" height="112" fill="${botC}"/><path d="M0 98h60" stroke="#33445C" stroke-width="1.2" stroke-dasharray="4 3"/>`;
      }
    } else if (phase >= 1) {
      if (solute === "salt") body += `<g>${[14, 24, 34, 44].map((x, i) => `<rect x="${x}" y="${phase === 2 ? 110 + Math.sin(k * 20 + i) * 30 : 74 + i * 3}" width="7" height="7" fill="#fff" stroke="#94A3B8"/>`).join("")}</g>`;
      else body += `<rect x="0" y="58" width="60" height="12" fill="${LIQ[solute].c}" opacity=".95"/>`;
      if (phase === 2) body += `<g opacity=".45">${[0, 1, 2, 3, 4].map(i => `<circle cx="${10 + i * 10}" cy="${100 + Math.sin(k * 15 + i) * 40}" r="5" fill="${LIQ[solute === "salt" ? "water" : solute].c}"/>`).join("")}</g>`;
    }
    const wig = phase === 2 ? Math.sin(k * 40) * 9 : 0;
    return `<svg viewBox="-10 0 110 240" width="110" height="240" aria-hidden="true"><g transform="rotate(${wig.toFixed(1)} 45 120)">
      <defs><clipPath id="tc"><path d="M0 20h60v170a30 30 0 0 1-60 0z"/></clipPath></defs>
      <g clip-path="url(#tc)" transform="translate(15 0)">${body}</g>
      <path d="M15 12v178a30 30 0 0 0 60 0V12" fill="none" stroke="#33445C" stroke-width="3"/><path d="M8 12h74" stroke="#33445C" stroke-width="3" stroke-linecap="round"/></g></svg>`;
  }

  function solub(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-solub";
    const K = `sol:${sid}.${b.id}`;
    const tried = () => t.st(K) || [];
    const keys = Object.keys(SOLUB);
    const isDone = () => keys.every(k => tried().includes(k));
    let cur = null, phase = 0, k = 0, timer = 0;
    t.onLeave(() => clearInterval(timer));
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="solub">
        <table class="solub-grid"><thead><tr><th>מוסיפים ↓ &nbsp; לתוך ←</th>${Object.keys(LIQ).map(v => `<th>${LIQ[v].name}</th>`).join("")}</tr></thead><tbody></tbody></table>
        <div class="solub-stage"><div class="tube"></div><p class="tube-text" aria-live="polite">בחר משבצת בטבלה כדי לבצע את הניסוי.</p></div>
      </div>
      <div class="solub-fb" aria-live="polite"></div>`;
    const $tb = el.querySelector("tbody"), $tube = el.querySelector(".tube"), $txt = el.querySelector(".tube-text");
    function draw() {
      const tr = tried();
      $tb.innerHTML = Object.keys(SOLUTES).map(sl => `<tr><th>${SOLUTES[sl]}</th>${Object.keys(LIQ).map(sv => {
        const key = sl + "|" + sv, r = SOLUB[key];
        if (!r) return `<td class="same">אותו חומר</td>`;
        const done = tr.includes(key);
        return `<td><button type="button" class="cell${done ? (r.ok ? " c-ok" : " c-no") : ""}${cur === key ? " sel" : ""}" data-try="${key}"${timer && phase < 3 ? " disabled" : ""}>${done ? (r.ok ? "מתמוסס" : r.little ? "כמעט לא מתמוסס" : "לא מתמוסס") : "לנסות"}</button></td>`;
      }).join("")}</tr>`).join("");
      const left = keys.filter(x => !tr.includes(x)).length;
      el.querySelector(".solub-fb").innerHTML = isDone() ? t.fb("ok", "כל הטבלה מלאה. תסתכל עליה: האם יש חומר שמתמוסס בכל הממסים?", "סיימת את הניסוי.") : `<p class="sub">נשארו ${left} ניסויים.</p>`;
    }
    function scene() {
      if (!cur) return;
      const [sl, sv] = cur.split("|");
      $tube.innerHTML = tubeSvg(sl, sv, phase, k);
      $txt.innerHTML = phase < 3 ? `מוסיפים <strong>${SOLUTES[sl]}</strong> לתוך <strong>${LIQ[sv].name}</strong> ומנערים…` : `<strong>${SOLUTES[sl]} ב${LIQ[sv].name}:</strong> ${SOLUB[cur].text}`;
    }
    el.addEventListener("click", e => {
      const c = e.target.closest("[data-try]");
      if (!c || (timer && phase < 3)) return;
      cur = c.dataset.try; phase = 1; k = 0;
      const t0 = performance.now();
      clearInterval(timer);
      timer = setInterval(() => {
        const el2 = (performance.now() - t0) / 1000;
        phase = el2 < .6 ? 1 : el2 < 2 ? 2 : 3;
        k = el2;
        scene();
        if (phase === 3) {
          clearInterval(timer); timer = 0;
          if (t.isOpen(sid) && !tried().includes(cur)) { t.st(K, [...tried(), cur]); t.changed(isDone()); } else draw();
        }
      }, 40);
      scene(); draw();
    });
    draw();
    return { el, draw, done: isDone };
  }


  /* ---------- ריכוז: מהולה ומרוכזת ---------- */

  function cupConc(vol, spoons, label) {
    const c = vol ? spoons * 100 / vol : 0;            // כפיות לכל 100 מ"ל
    const a = Math.min(.92, c * .32);                  // עוצמת הצבע
    const h = 30 + vol / 500 * 120;                    // גובה הנוזל
    return `<svg viewBox="0 0 160 200" role="img" aria-label="${label}: ${vol} מ״ל מים ו-${spoons} כפיות אבקה">
      <path d="M20 20h120l-10 170H30z" fill="#fff" fill-opacity=".6" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
      <clipPath id="cc-${label.length}${vol}"><path d="M21 20h118l-10 170H31z"/></clipPath>
      <g clip-path="url(#cc-${label.length}${vol})"><rect x="0" y="${190 - h}" width="160" height="${h}" fill="#DCEEFB"/>
      <rect x="0" y="${190 - h}" width="160" height="${h}" fill="#C2185B" opacity="${a.toFixed(2)}"/></g>
      ${[100, 200, 300, 400, 500].map(v => `<path d="M128 ${190 - (30 + v / 500 * 120)}h10" stroke="#64748B" stroke-width="1.5"/>`).join("")}
    </svg>`;
  }

  function conc(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-conc";
    const K = `conc:${sid}.${b.id}`;
    const level = () => Number(t.st(K)) || 0;
    const isDone = () => level() >= b.tasks.length;
    let vol = 200, sp = 2, msg = "";
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span><span class="q-att"></span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="conc">
        <div class="conc-cup ref"><h3>המשקה של מאיה</h3>${cupConc(200, 2, "מאיה")}<p class="sub">200 מ״ל מים · 2 כפיות אבקה</p></div>
        <div class="conc-cup mine"><h3>המשקה שלך</h3><div class="mycup"></div><p class="sub mytxt"></p></div>
        <div class="conc-ctl">
          <label class="lbl">כמות המים: <strong class="v-vol"></strong> מ״ל<input type="range" min="100" max="500" step="50" class="r-vol" aria-label="כמות המים"></label>
          <label class="lbl">כפיות אבקה: <strong class="v-sp"></strong><input type="range" min="0" max="10" step="1" class="r-sp" aria-label="כפיות אבקה"></label>
          <div class="conc-task"></div>
        </div>
      </div>`;
    const $cup = el.querySelector(".mycup");
    function draw() {
      $cup.innerHTML = cupConc(vol, sp, "שלך");
      el.querySelector(".mytxt").textContent = `${vol} מ״ל מים · ${sp} כפיות אבקה`;
      el.querySelector(".v-vol").textContent = vol;
      el.querySelector(".v-sp").textContent = sp;
      el.querySelector(".r-vol").value = vol;
      el.querySelector(".r-sp").value = sp;
      const L = level();
      el.querySelector(".q-att").textContent = isDone() ? "" : `משימה ${L + 1} מתוך ${b.tasks.length}`;
      el.querySelector(".conc-task").innerHTML = isDone()
        ? t.fb("ok", "השלמת את כל המשימות. ריכוז תלוי ביחס בין כמות המומס לכמות הממס, ולא רק בכמות האבקה.", "יפה מאוד!")
        : `<div class="task-text">${t.rt(b.tasks[L].text)}</div><button type="button" class="btn btn-primary btn-sm" data-chk>בדוק את המשקה שלי</button>${msg}`;
    }
    el.addEventListener("input", e => {
      if (e.target.classList.contains("r-vol")) vol = Number(e.target.value);
      if (e.target.classList.contains("r-sp")) sp = Number(e.target.value);
      msg = ""; draw();
    });
    el.addEventListener("click", e => {
      if (!e.target.closest("[data-chk]") || isDone()) return;
      const task = b.tasks[level()], c = sp * 100 / vol, ref = 1;
      const ok = task.check === "more" ? c > ref + 1e-9 : task.check === "same400" ? vol === 400 && sp === 4 : task.check === "less2" ? sp === 2 && vol > 200 : false;
      if (ok) { msg = ""; if (t.isOpen(sid)) { t.st(K, level() + 1); t.changed(isDone()); } return; }
      msg = t.fb("bad", t.rt(task.hint));
      draw();
    });
    draw();
    return { el, draw, done: isDone };
  }

  /* ---------- מרוץ ההמסה: טמפרטורה וערבוב ---------- */

  const RACE = [
    { id: "cold", name: "מים קרים", sub: "בלי ערבוב", T: 180, water: "#DCEEFB" },
    { id: "hot", name: "מים חמים", sub: "בלי ערבוב", T: 45, water: "#F6E3DC" },
    { id: "stir", name: "מים קרים", sub: "עם ערבוב", T: 35, water: "#DCEEFB" }
  ];

  function raceCup(r, sec) {
    const k = Math.min(1, sec / r.T);
    const spread = r.id === "stir" ? 1 : r.id === "hot" ? .55 + .45 * k : .25 + .45 * k;
    const color = (r.id === "stir" ? .75 * k : .8 * k);
    const steam = r.id === "hot" ? `<path d="M60 14c-6-8 6-10 0-18M80 14c-6-8 6-10 0-18M100 14c-6-8 6-10 0-18" fill="none" stroke="#A7B3C4" stroke-width="2.5" stroke-linecap="round"/>` : "";
    return `<svg viewBox="0 0 160 190" aria-hidden="true">${steam}
      <path d="M20 20h120l-10 160H30z" fill="#fff" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
      <clipPath id="rc-${r.id}"><path d="M21 40h118l-9 139H31z"/></clipPath>
      <g clip-path="url(#rc-${r.id})"><rect x="0" y="40" width="160" height="150" fill="${r.water}"/>
      <ellipse cx="80" cy="180" rx="${(30 + 90 * spread).toFixed(0)}" ry="${(20 + 140 * spread).toFixed(0)}" fill="#7B2D8E" opacity="${color.toFixed(2)}"/></g>
      ${k < 1 ? `<path d="M70 172l10-12 10 12-10 6z" fill="#5B1F6E" transform="translate(80 170) scale(${(1 - k * .9).toFixed(2)}) translate(-80 -170)"/>` : ""}
      ${r.id === "stir" && k < 1 ? `<rect x="104" y="4" width="6" height="150" rx="3" fill="#94A3B8" transform="rotate(${(Math.sin(sec) * 8).toFixed(1)} 107 150)"/>` : ""}
    </svg>`;
  }

  function race(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-race";
    const K = `race:${sid}.${b.id}`;
    const isDone = () => !!t.st(K);
    let sec = isDone() ? 200 : 0, timer = 0;
    t.onLeave(() => clearInterval(timer));
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="race">${RACE.map(r => `<div class="race-cup" data-r="${r.id}"><h3>${r.name}</h3><p class="sub">${r.sub}</p><div class="rc"></div><p class="rt" dir="ltr"></p></div>`).join("")}</div>
      <div class="race-ctl"><button type="button" class="btn btn-primary" data-run>הכנסת הגבישים ותחילת המדידה</button><span class="clock sub"></span></div>
      <div class="race-fb" aria-live="polite"></div>`;
    function draw() {
      for (const r of RACE) {
        const box = el.querySelector(`[data-r="${r.id}"]`);
        box.querySelector(".rc").innerHTML = raceCup(r, sec);
        const done = sec >= r.T;
        box.querySelector(".rt").innerHTML = sec === 0 ? "" : done ? `<strong>${fmt(r.T)}</strong>` : fmt(sec);
        box.classList.toggle("fin", done && sec > 0);
      }
      el.querySelector(".clock").textContent = timer ? `זמן בניסוי: ${fmt(sec)} (בהילוך מהיר)` : "";
      el.querySelector("[data-run]").disabled = !!timer;
      el.querySelector("[data-run]").textContent = isDone() ? "להריץ שוב את הניסוי" : "הכנסת הגבישים ותחילת המדידה";
      el.querySelector(".race-fb").innerHTML = isDone() && !timer ? t.fb("info", t.rt(b.result), "תוצאות:") : "";
    }
    const fmt = x => { x = Math.round(x); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`; };
    el.addEventListener("click", e => {
      if (!e.target.closest("[data-run]") || timer) return;
      sec = 0;
      const t0 = performance.now();
      timer = setInterval(() => {
        sec = (performance.now() - t0) / 1000 * 30;
        if (sec >= 190) { sec = 200; clearInterval(timer); timer = 0; if (t.isOpen(sid) && !isDone()) { t.st(K, Date.now()); t.changed(true); return; } }
        draw();
      }, 50);
      draw();
    });
    draw();
    return { el, draw, done: isDone };
  }


  /* ---------- מוליכות חשמלית של תמיסות ---------- */

  const COND = {
    dist: { name: "מים מזוקקים", A: 0, bulb: 0, items: [{ p: "H2O", n: 50 }], text: "הנורה לא נדלקת, ומד-הזרם מראה אפס. מים מזוקקים כמעט לא מוליכים חשמל." },
    tap: { name: "מי ברז", A: 0.01, bulb: 0, items: [{ p: "H2O", n: 48 }, { p: "Na", n: 1 }, { p: "Clm", n: 1 }, { p: "Ca", n: 1 }], text: "הנורה לא נדלקת, אבל מד-הזרם מראה זרם קטן מאוד. במי ברז יש מעט יונים מומסים." },
    sugar: { name: "תמיסת סוכר", A: 0, bulb: 0, items: [{ p: "H2O", n: 38 }, { p: "sugar", n: 4 }], text: "הנורה לא נדלקת, ומד-הזרם מראה אפס. תמיסת סוכר לא מוליכה חשמל." },
    salt: { name: "תמיסת מלח", A: 0.45, bulb: 1, items: [{ p: "H2O", n: 40 }, { p: "Na", n: 5 }, { p: "Clm", n: 5 }], text: "הנורה דולקת! מד-הזרם מראה זרם גדול. תמיסת מלח מוליכה חשמל היטב." }
  };

  function circuitSvg(liq, on) {
    const c = COND[liq], A = on ? c.A : 0, glow = on ? c.bulb : 0;
    const water = liq === "salt" ? "#D3E6F6" : liq === "sugar" ? "#E3EEF8" : "#DCEEFB";
    return `<svg viewBox="0 0 360 260" role="img" aria-label="מעגל חשמלי עם ${c.name}. ${glow ? "הנורה דולקת" : "הנורה כבויה"}, הזרם ${A.toFixed(2)} אמפר">
      <rect width="360" height="260" rx="14" fill="#F6F8FB"/>
      ${glow ? `<circle cx="180" cy="44" r="40" fill="#FFE08A" opacity=".55"/>` : ""}
      <path d="M80 43h80M200 44h40" fill="none" stroke="${on ? "#C0442A" : "#94A3B8"}" stroke-width="4"/>
      
      <circle cx="180" cy="44" r="20" fill="${glow ? "#FFD54A" : "#FFFFFF"}" stroke="#33445C" stroke-width="3"/>
      <path d="M172 50l4-10 4 8 4-8 4 10" fill="none" stroke="${glow ? "#A35A12" : "#64748B"}" stroke-width="2"/>
      <rect x="240" y="26" width="56" height="38" rx="6" fill="#142032"/><text x="268" y="51" font-size="14" text-anchor="middle" font-family="Rubik" font-weight="700" fill="#7CF0A8" direction="ltr">${A.toFixed(2)} A</text>
      <path d="M296 44h20v52h-66" fill="none" stroke="${on ? "#C0442A" : "#94A3B8"}" stroke-width="4"/>
      <rect x="30" y="30" width="44" height="26" rx="4" fill="#33445C"/><rect x="74" y="37" width="6" height="12" fill="#33445C"/><text x="52" y="48" font-size="12" text-anchor="middle" fill="#fff" font-family="Rubik">סוללה</text>
      
      <path d="M30 43H16v61h94v8" fill="none" stroke="${on ? "#C0442A" : "#94A3B8"}" stroke-width="4"/>
      <path d="M80 120h200l-12 120H92z" fill="#fff" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M83 140h194l-9.8 98H92.8z" fill="${water}"/>
      <rect x="104" y="140" width="12" height="86" fill="#4A4F57"/><rect x="244" y="96" width="12" height="130" fill="#4A4F57"/>
      <rect x="104" y="112" width="12" height="40" fill="#4A4F57"/>
    </svg>`;
  }

  function cond(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-cond";
    const K = `cond:${sid}.${b.id}`;
    const tested = () => t.st(K) || [];
    const isDone = () => Object.keys(COND).every(k => tested().includes(k));
    let liq = "dist", on = false, anim = null;
    t.onLeave(() => anim && anim.stop());
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="cond">
        <div class="cond-main">
          <div class="choices" role="group" aria-label="בחירת נוזל">${Object.keys(COND).map(k => `<button type="button" class="chip" data-liq="${k}">${COND[k].name}</button>`).join("")}</div>
          <div class="circuit"></div>
          <button type="button" class="btn btn-primary" data-sw></button>
          <p class="cond-text" aria-live="polite"></p>
        </div>
        <div class="zoom-side"><div class="zoom-view"></div><div class="zoom-cap"></div></div>
      </div>
      <div class="cond-log"></div>`;
    function view() {
      if (anim) anim.stop();
      const holder = document.createElement("div");
      el.querySelector(".zoom-view").replaceChildren(holder);
      anim = Particles.view(holder, { state: "liquid", items: COND[liq].items, electrodes: true, field: on ? 90 : 0, bg: "#EEF6FD" }, { size: 300, seed: liq, title: "מבט מקרוב בין האלקטרודות" });
      el.querySelector(".zoom-cap").innerHTML = `<div class="zoom-title"><strong>מבט מקרוב: ${COND[liq].name}</strong></div>${Particles.legend(COND[liq].items)}`;
    }
    function draw() {
      el.querySelectorAll("[data-liq]").forEach(x => x.classList.toggle("on", x.dataset.liq === liq));
      el.querySelector(".circuit").innerHTML = circuitSvg(liq, on);
      el.querySelector("[data-sw]").textContent = on ? "פתיחת המעגל (כיבוי)" : "סגירת המעגל (הפעלה)";
      el.querySelector(".cond-text").innerHTML = on ? `<strong>${COND[liq].name}:</strong> ${COND[liq].text}` : "בחר נוזל ולחץ על סגירת המעגל.";
      const tr = tested();
      el.querySelector(".cond-log").innerHTML = `<table class="scores"><thead><tr><th>נוזל</th><th>הנורה</th><th>מד-הזרם</th></tr></thead><tbody>${Object.keys(COND).map(k => `<tr><td>${COND[k].name}</td>${tr.includes(k) ? `<td>${COND[k].bulb ? "דולקת" : "כבויה"}</td><td dir="ltr" style="text-align:end">${COND[k].A.toFixed(2)} A</td>` : `<td class="muted">עוד לא נבדק</td><td></td>`}</tr>`).join("")}</tbody></table>
        ${isDone() ? t.fb("ok", "בדקת את כל הנוזלים. מה ההבדל בין החלקיקים בתמיסת המלח לבין החלקיקים בתמיסת הסוכר?", "סיימת את הניסוי.") : ""}`;
    }
    el.addEventListener("click", e => {
      const l = e.target.closest("[data-liq]");
      if (l) { liq = l.dataset.liq; on = false; draw(); view(); return; }
      if (e.target.closest("[data-sw]")) {
        on = !on;
        if (on && !tested().includes(liq) && t.isOpen(sid)) { t.st(K, [...tested(), liq]); t.changed(isDone()); }
        else draw();
        view();
      }
    });
    draw(); view();
    return { el, draw, done: isDone };
  }


  /* ---------- מעבדת הפרדה: סינון, מגנט, אידוי ---------- */

  const SEP_MIX = { sw: "חול ומים", salt: "מי מלח", fe: "אבקת ברזל וחול" };
  const SEP_TOOL = { filter: "סינון", magnet: "מגנט", evap: "אידוי (חימום)" };
  const SEP = {
    "sw|filter": { r: "ok", text: "החול נשאר על נייר הסינון, והמים עברו דרכו אל הכלי שמתחת. הצלחת להפריד!" },
    "sw|magnet": { r: "no", text: "המגנט לא משך כלום. חול ומים לא נמשכים למגנט." },
    "sw|evap": { r: "part", text: "המים התאדו ונשאר חול יבש. החול הופרד, אבל המים אבדו לאוויר." },
    "salt|filter": { r: "no", text: "כל התמיסה עברה דרך נייר הסינון, גם המלח. המלח מפורק לחלקיקים זעירים, והם עוברים דרך החורים שבנייר." },
    "salt|magnet": { r: "no", text: "המגנט לא משך כלום. מלח ומים לא נמשכים למגנט." },
    "salt|evap": { r: "ok", text: "המים התאדו, ובתחתית הכלי נשארו גבישי מלח לבנים. הצלחת להפריד את המלח!" },
    "fe|filter": { r: "no", text: "שני החומרים נשארו יחד על נייר הסינון. סינון מפריד בין מוצק לבין נוזל, ולא בין שני מוצקים." },
    "fe|magnet": { r: "ok", text: "אבקת הברזל נמשכה למגנט, והחול נשאר בצלחת. הצלחת להפריד!" },
    "fe|evap": { r: "no", text: "אין כאן נוזל שיתאדה. שני החומרים נשארו מעורבבים, רק חמים יותר." }
  };

  function sepSvg(mix, tool, k) {
    const sand = (x, y, n, c, w) => { w = w || 70; return Array.from({ length: n }, (_, i) => `<circle cx="${(x + (i * 37) % w - w / 2).toFixed(1)}" cy="${y - (i * 13) % 12}" r="2.6" fill="${c || "#C9A15B"}"/>`).join(""); };
    const iron = (x, y, n, w) => sand(x, y, n, "#4A4F57", w);
    const done = k >= 1;
    if (tool === "filter") {
      const onPaper = mix === "sw" ? sand(110, 82, 22, 0, 30) + sand(110, 72, 14, 0, 50) : mix === "fe" ? sand(110, 82, 14, 0, 30) + iron(110, 74, 14, 46) : "";
      const flask = mix === "fe" ? 0 : k;
      const liqC = mix === "salt" ? "#CFE3F6" : "#DCEEFB";
      const top = mix === "fe" ? "" : `<rect x="80" y="30" width="60" height="${(18 * (1 - k)).toFixed(1)}" fill="${liqC}"/>` + (mix === "sw" && !done ? sand(110, 44, 20) : "");
      return `<svg viewBox="0 0 220 230" aria-hidden="true">
        <path d="M50 20h120l-46 70v30h-28v-30z" fill="#fff" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
        <path d="M58 24h104l-46 62h-12z" fill="#F7F3E8" stroke="#C9B98C" stroke-width="1.5"/>${top}
        ${done || mix === "fe" ? onPaper : ""}
        ${flask > 0 && !done ? `<path d="M108 120v30" stroke="${liqC}" stroke-width="4" stroke-dasharray="4 4"/>` : ""}
        <path d="M80 140h60v6l22 60a8 8 0 0 1-8 10H66a8 8 0 0 1-8-10l22-60z" fill="#fff" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
        ${flask > 0 ? `<path d="M${66 - 0}${" "}${(216 - 40 * flask).toFixed(1)}h88l${(4 * flask).toFixed(1)} ${(30 * flask).toFixed(1)}H62z" fill="${liqC}" opacity=".9"/>` : ""}
      </svg>`;
    }
    if (tool === "magnet") {
      const lift = mix === "fe" ? Math.min(1, k * 1.4) : 0;
      return `<svg viewBox="0 0 220 230" aria-hidden="true">
        <g transform="translate(0 ${(40 - 40 * Math.min(1, k * 2)).toFixed(1)})">
          <path d="M70 30v50a40 40 0 0 0 80 0V30h-24v50a16 16 0 0 1-32 0V30z" fill="#D8432F" stroke="#33445C" stroke-width="3"/>
          <rect x="70" y="30" width="24" height="18" fill="#C9D2DD" stroke="#33445C" stroke-width="3"/><rect x="126" y="30" width="24" height="18" fill="#C9D2DD" stroke="#33445C" stroke-width="3"/>
          ${lift ? `<g opacity="${lift.toFixed(2)}">${iron(82, 54, 9, 20)}${iron(138, 54, 9, 20)}</g>` : ""}
        </g>
        <path d="M30 190h160l-12 24H42z" fill="#E9EEF4" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
        ${mix === "sw" ? `<rect x="44" y="186" width="132" height="12" fill="#DCEEFB"/>${sand(110, 196, 26)}` : mix === "salt" ? `<rect x="44" y="186" width="132" height="12" fill="#CFE3F6"/>` : sand(110, 196, 26) + (lift < 1 ? `<g opacity="${(1 - lift).toFixed(2)}">${iron(110, 192, 18)}</g>` : "")}
      </svg>`;
    }
    const level = mix === "fe" ? 0 : 1 - k;
    const steam = mix !== "fe" && !done ? `<path d="M90 120c-8-10 8-14 0-26M110 116c-8-10 8-14 0-26M130 120c-8-10 8-14 0-26" fill="none" stroke="#A7B3C4" stroke-width="3" stroke-linecap="round" opacity="${(.3 + .7 * Math.sin(k * 20) ** 2).toFixed(2)}"/>` : "";
    const resid = mix === "sw" ? sand(110, 150, 26) : mix === "salt" ? (k > .5 ? [80, 92, 104, 116, 128, 140, 98, 122].map((x, i) => `<rect x="${x}" y="${146 - (i > 5 ? 6 : 0)}" width="7" height="7" fill="#fff" stroke="#94A3B8" transform="rotate(20 ${x + 3} 150)"/>`).join("") : "") : sand(110, 150, 16) + iron(112, 147, 14);
    return `<svg viewBox="0 0 220 230" aria-hidden="true">${steam}
      <path d="M60 130q50 40 100 0z" fill="#fff" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
      ${level > 0 ? `<path d="M${(64 + 18 * (1 - level)).toFixed(1)} ${(133 + 8 * (1 - level)).toFixed(1)}q${(46 - 18 * (1 - level)).toFixed(1)} ${(22 - 6 * (1 - level)).toFixed(1)} ${(92 - 36 * (1 - level)).toFixed(1)} 0z" fill="${mix === "salt" ? "#CFE3F6" : "#DCEEFB"}"/>` : ""}
      ${resid}
      <path d="M70 160l-20 50M150 160l20 50M60 190h100" stroke="#64748B" stroke-width="4"/>
      <path d="M100 210c-8-14 2-22 6-30 2 10 10 12 9 22 6-6 4-14 2-20 10 8 14 20 6 28z" fill="#F7A733"/>
    </svg>`;
  }

  function septable(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-solub blk-sep";
    const K = `sep:${sid}.${b.id}`;
    const tried = () => t.st(K) || [];
    const isDone = () => Object.keys(SEP_MIX).every(m => tried().some(x => x === m + "|" + Object.keys(SEP_TOOL).find(tl => SEP[m + "|" + tl].r === "ok")));
    let cur = null, k = 0, timer = 0;
    t.onLeave(() => clearInterval(timer));
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">מעבדה</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="solub">
        <table class="solub-grid"><thead><tr><th>תערובת ↓ &nbsp; שיטה ←</th>${Object.keys(SEP_TOOL).map(v => `<th>${SEP_TOOL[v]}</th>`).join("")}</tr></thead><tbody></tbody></table>
        <div class="solub-stage"><div class="tube sep-art"></div><p class="tube-text" aria-live="polite">בחר משבצת בטבלה: איזו שיטה לנסות על איזו תערובת.</p></div>
      </div>
      <div class="solub-fb" aria-live="polite"></div>`;
    const LBL = { ok: "הצליח", part: "הצליח חלקית", no: "לא הפריד" };
    function draw() {
      const tr = tried();
      el.querySelector("tbody").innerHTML = Object.keys(SEP_MIX).map(m => `<tr><th>${SEP_MIX[m]}</th>${Object.keys(SEP_TOOL).map(tl => {
        const key = m + "|" + tl, r = SEP[key], dn = tr.includes(key);
        return `<td><button type="button" class="cell${dn ? (r.r === "ok" ? " c-ok" : r.r === "part" ? " c-part" : " c-no") : ""}${cur === key ? " sel" : ""}" data-try="${key}"${timer ? " disabled" : ""}>${dn ? LBL[r.r] : "לנסות"}</button></td>`;
      }).join("")}</tr>`).join("");
      const found = Object.keys(SEP_MIX).filter(m => Object.keys(SEP_TOOL).some(tl => SEP[m + "|" + tl].r === "ok" && tr.includes(m + "|" + tl))).length;
      el.querySelector(".solub-fb").innerHTML = isDone() ? t.fb("ok", "מצאת שיטה מתאימה לכל תערובת. שים לב: כל שיטה הצליחה רק בתערובת שבה יש לרכיבים תכונה שונה שהשיטה מנצלת.", "כל הכבוד!") : `<p class="sub">מצאת שיטה מתאימה ל-${found} מתוך 3 תערובות. מותר (ואפילו כדאי) לנסות גם שיטות שלא יצליחו.</p>`;
    }
    function scene() {
      if (!cur) return;
      const [m, tl] = cur.split("|");
      el.querySelector(".sep-art").innerHTML = sepSvg(m, tl, k);
      el.querySelector(".tube-text").innerHTML = k < 1 ? `${SEP_TOOL[tl]}: ${SEP_MIX[m]}…` : `<strong>${SEP_MIX[m]}, ${SEP_TOOL[tl]}:</strong> ${SEP[cur].text}`;
    }
    el.addEventListener("click", e => {
      const c = e.target.closest("[data-try]");
      if (!c || timer) return;
      cur = c.dataset.try; k = 0;
      const t0 = performance.now();
      timer = setInterval(() => {
        k = Math.min(1, (performance.now() - t0) / 2200);
        scene();
        if (k >= 1) {
          clearInterval(timer); timer = 0;
          if (t.isOpen(sid) && !tried().includes(cur)) { t.st(K, [...tried(), cur]); t.changed(isDone()); } else draw();
        }
      }, 40);
      scene(); draw();
    });
    draw();
    return { el, draw, done: isDone };
  }


  /* ---------- משפך מפריד ---------- */

  function sepfunnel(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-funnel";
    const K = `fun:${sid}.${b.id}`;
    const isDone = () => !!t.st(K);
    const W0 = 100, O0 = 60, RATE = 14, TOL = 4;
    let W = W0, O = O0, bw = 0, bo = 0, open = false, timer = 0, last = 0, msg = "", failed = false;
    t.onLeave(() => clearInterval(timer));
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="funnel"><div class="funnel-art"></div>
        <div class="funnel-ctl"><button type="button" class="btn btn-primary" data-tap></button>
          <button type="button" class="btn btn-secondary btn-sm" data-reset>להתחיל מחדש</button>
          <div class="funnel-read sub"></div><div class="funnel-fb" aria-live="polite"></div></div></div>`;
    function art() {
      const hw = W / W0 * 92, ho = O / O0 * 52;
      const yW = 196 - hw, yO = yW - ho;
      const bH = bw / W0 * 46, oH = bo / O0 * 28;
      const stream = open ? (W > 0 ? "#9CCBF0" : O > 0 ? "#F3D36B" : "") : "";
      return `<svg viewBox="0 0 220 340" role="img" aria-label="משפך מפריד עם שמן ומים, וכוס מתחתיו">
        <defs><clipPath id="fcl"><path d="M40 40h140L114 196h-8z"/></clipPath></defs>
        <g clip-path="url(#fcl)"><rect x="0" y="${yW.toFixed(1)}" width="220" height="${(hw + 4).toFixed(1)}" fill="#9CCBF0"/><rect x="0" y="${yO.toFixed(1)}" width="220" height="${ho.toFixed(1)}" fill="#F3D36B"/></g>
        ${W > 0 && O > 0 ? `<path d="M40 ${yW.toFixed(1)}h140" stroke="#33445C" stroke-width="1" stroke-dasharray="3 3" clip-path="url(#fcl)"/>` : ""}
        <path d="M40 40h140L114 196v44h-8v-44z" fill="none" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
        <path d="M92 26h36v14H92z" fill="#fff" stroke="#33445C" stroke-width="3"/>
        <rect x="96" y="212" width="28" height="12" rx="3" fill="${open ? "#2B8A57" : "#C0442A"}" stroke="#33445C" stroke-width="2" transform="rotate(${open ? 90 : 0} 110 218)"/>
        ${stream ? `<path d="M110 240v${(290 - bH - oH - 240).toFixed(1)}" stroke="${stream}" stroke-width="5"/>` : ""}
        <path d="M60 260h100l-6 70H66z" fill="#fff" stroke="#33445C" stroke-width="3" stroke-linejoin="round"/>
        ${bH ? `<rect x="67" y="${(328 - bH).toFixed(1)}" width="86" height="${bH.toFixed(1)}" fill="#9CCBF0"/>` : ""}
        ${oH ? `<rect x="67" y="${(328 - bH - oH).toFixed(1)}" width="86" height="${oH.toFixed(1)}" fill="#F3D36B"/>` : ""}
        <text x="196" y="${Math.max(50, yO + 16).toFixed(0)}" font-size="12" font-family="Rubik" fill="#A35A12" text-anchor="end">${O > 1 ? "שמן" : ""}</text>
        <text x="196" y="${Math.max(64, yW + 18).toFixed(0)}" font-size="12" font-family="Rubik" fill="#1D4A8C" text-anchor="end">${W > 1 ? "מים" : ""}</text>
      </svg>`;
    }
    function draw() {
      el.querySelector(".funnel-art").innerHTML = art();
      const tap = el.querySelector("[data-tap]");
      tap.textContent = open ? "סגירת הברז" : "פתיחת הברז";
      tap.disabled = isDone() && !open && W === W0 ? false : failed;
      el.querySelector(".funnel-read").textContent = `בכוס: ${Math.round(bw)} מ״ל מים${bo > .5 ? `, ${Math.round(bo)} מ״ל שמן` : ""}`;
      el.querySelector(".funnel-fb").innerHTML = msg || (isDone() ? t.fb("ok", "כבר הצלחת. אפשר להתחיל מחדש ולנסות שוב.") : "");
    }
    function close() {
      open = false; clearInterval(timer); timer = 0;
      if (bo > TOL) { failed = true; msg = t.fb("bad", "נכנס שמן לכוס עם המים, וההפרדה לא נקייה. לחץ על \"להתחיל מחדש\" ונסה לסגור מוקדם יותר."); }
      else if (W > TOL) msg = t.fb("info", `במשפך נשארו עוד ${Math.round(W)} מ״ל מים מתחת לשמן. פתח שוב את הברז.`);
      else {
        msg = t.fb("ok", "המים בכוס, והשמן נשאר במשפך. הפרדת את התערובת!", "מצוין!");
        if (t.isOpen(sid) && !isDone()) { t.st(K, Date.now()); t.changed(true); return; }
      }
      draw();
    }
    el.addEventListener("click", e => {
      if (e.target.closest("[data-reset]")) { clearInterval(timer); timer = 0; W = W0; O = O0; bw = bo = 0; open = false; failed = false; msg = ""; draw(); return; }
      if (!e.target.closest("[data-tap]") || failed) return;
      if (open) { close(); return; }
      if (W <= 0 && O <= 0) return;
      open = true; msg = ""; last = performance.now();
      timer = setInterval(() => {
        const now = performance.now(), d = (now - last) / 1000 * RATE; last = now;
        if (W > 0) { const x = Math.min(W, d); W -= x; bw += x; } else if (O > 0) { const x = Math.min(O, d); O -= x; bo += x; }
        if (bo > 20 || (W <= 0 && O <= 0)) { close(); return; }
        draw();
      }, 40);
      draw();
    });
    draw();
    return { el, draw, done: isDone };
  }

  /* ---------- זיקוק: מים וכוהל ---------- */

  // פרופיל הטמפרטורה לאורך הניסוי (p מ-0 עד 1)
  function distAt(p) {
    if (p < .15) return { T: 20 + (78 - 20) * p / .15, eth: 0, wat: 0, phase: 0 };
    if (p < .5) return { T: 78, eth: (p - .15) / .35, wat: 0, phase: 1 };
    if (p < .6) return { T: 78 + 22 * (p - .5) / .1, eth: 1, wat: 0, phase: 2 };
    return { T: 100, eth: 1, wat: (p - .6) / .4, phase: 3 };
  }

  function distSvg(p, run) {
    const d = distAt(p), boiling = run && (d.phase === 1 || d.phase === 3);
    const left = 1 - .45 * d.eth - .45 * d.wat;
    const lvl = 200 + 50 - 70 * left;
    const vap = boiling ? Array.from({ length: 6 }, (_, i) => { const u = ((p * 40 + i / 6) % 1); return `<circle cx="${(150 + u * 210).toFixed(1)}" cy="${(112 + u * 88).toFixed(1)}" r="4" fill="${d.phase === 1 ? "#E9D5F5" : "#CFE6F8"}" stroke="#94A3B8"/>`; }).join("") : "";
    const neck = boiling ? `<circle cx="110" cy="${(140 - ((p * 60) % 1) * 30).toFixed(1)}" r="4" fill="#fff" stroke="#94A3B8"/>` : "";
    const drop = boiling ? `<circle cx="380" cy="${(222 + ((p * 50) % 1) * 18).toFixed(1)}" r="3.5" fill="${d.phase === 1 ? "#C9A7E0" : "#7DB3E8"}"/>` : "";
    const zone = (n, x, y) => `<g><circle cx="${x}" cy="${y}" r="11" fill="#2457A3"/><text x="${x}" y="${y + 4.5}" font-size="13" text-anchor="middle" fill="#fff" font-family="Rubik" font-weight="700">${n}</text></g>`;
    return `<svg viewBox="0 0 540 330" role="img" aria-label="מערכת זיקוק. הטמפרטורה ${Math.round(d.T)} מעלות">
      <rect width="540" height="330" rx="14" fill="#F6F8FB"/>
      <path d="M60 300h100M75 300l10-40M145 300l-10-40" stroke="#64748B" stroke-width="4"/>
      ${run ? `<path d="M102 284c-8-14 2-22 6-30 2 10 10 12 9 22 6-6 4-14 2-20 10 8 14 20 6 28z" fill="#F7A733"/>` : ""}
      <clipPath id="dcl"><circle cx="110" cy="200" r="52"/></clipPath>
      <g clip-path="url(#dcl)"><rect x="50" y="${lvl.toFixed(1)}" width="120" height="120" fill="${d.eth < 1 ? "#DCD3EE" : "#CFE6F8"}"/>${boiling ? [90, 112, 128].map((x, i) => `<circle cx="${x}" cy="${(240 - ((p * 30 + i * .3) % 1) * 30).toFixed(1)}" r="3" fill="#fff"/>`).join("") : ""}</g>
      <circle cx="110" cy="200" r="52" fill="none" stroke="#33445C" stroke-width="3"/>
      <path d="M98 150V96h24v54" fill="#fff" fill-opacity=".5" stroke="#33445C" stroke-width="3"/>
      <rect x="105" y="40" width="10" height="90" rx="5" fill="#fff" stroke="#33445C" stroke-width="2"/><rect x="107.5" y="${(126 - (d.T - 20) / 80 * 80).toFixed(1)}" width="5" height="${((d.T - 20) / 80 * 80 + 4).toFixed(1)}" fill="#D8432F"/>
      <path d="M122 108l240 110" stroke="#33445C" stroke-width="10" stroke-linecap="round"/><path d="M122 108l240 110" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M190 120l150 68" stroke="#7DB3E8" stroke-width="26" stroke-linecap="round" opacity=".45"/>
      <path d="M330 200v26M210 106v-22" stroke="#2457A3" stroke-width="5"/><text x="336" y="244" font-size="12" font-family="Rubik" fill="#1D4A8C">מים קרים נכנסים</text><text x="214" y="80" font-size="12" font-family="Rubik" fill="#1D4A8C">יוצאים</text>
      ${neck}${vap}${drop}
      ${[["כוהל", d.phase <= 2 ? 380 : 470, d.eth, "#C9A7E0", d.phase <= 2], ["מים", d.phase <= 2 ? 470 : 380, d.wat, "#7DB3E8", d.phase === 3]].map(([n, x, f, c, act]) => `<g>
        <path d="M${x - 28} 250h56l-6 62h-44z" fill="#fff" stroke="${act ? "#2457A3" : "#33445C"}" stroke-width="${act ? 4 : 3}" stroke-linejoin="round"/>
        ${f > 0 ? `<rect x="${x - 25}" y="${(310 - 50 * f).toFixed(1)}" width="50" height="${(50 * f).toFixed(1)}" fill="${c}"/>` : ""}
        <text x="${x}" y="326" font-size="12" text-anchor="middle" font-family="Rubik" fill="#33445C">כלי איסוף: ${n}</text></g>`).join("")}
      ${zone(1, 60, 200)}${zone(2, 146, 74)}${zone(3, 270, 136)}${zone(4, 418, 262)}${d.phase === 3 ? `<text x="470" y="244" font-size="11" text-anchor="middle" font-family="Rubik" fill="#64748B">הוחלף</text>` : ""}
      <rect x="14" y="14" width="96" height="34" rx="8" fill="#142032"/><text x="62" y="37" font-size="16" text-anchor="middle" fill="#7CF0A8" font-family="Rubik" font-weight="700" direction="ltr">${d.T.toFixed(0)}°C</text>
    </svg>`;
  }

  function graphSvg(p) {
    const pts = [];
    for (let i = 0; i <= 60; i++) { const q = i / 60 * p; pts.push(`${(30 + q * 200).toFixed(1)},${(150 - (distAt(q).T - 20) / 90 * 130).toFixed(1)}`); }
    const y = T => (150 - (T - 20) / 90 * 130).toFixed(1);
    return `<svg viewBox="0 0 240 175" role="img" aria-label="גרף הטמפרטורה לאורך הזיקוק">
      <rect width="240" height="175" rx="10" fill="#fff" stroke="#DCE3EC"/>
      <path d="M30 20v130h200" fill="none" stroke="#64748B" stroke-width="1.5"/>
      <path d="M30 ${y(78)}h200M30 ${y(100)}h200" stroke="#DCE3EC" stroke-dasharray="4 4"/>
      <text x="26" y="${+y(78) + 4}" font-size="10" text-anchor="end" font-family="Rubik" fill="#64748B" direction="ltr">78°</text>
      <text x="26" y="${+y(100) + 4}" font-size="10" text-anchor="end" font-family="Rubik" fill="#64748B" direction="ltr">100°</text>
      <text x="130" y="168" font-size="10" text-anchor="middle" font-family="Rubik" fill="#64748B">זמן →</text>
      <polyline points="${pts.join(" ")}" fill="none" stroke="#C0442A" stroke-width="2.5"/>
    </svg>`;
  }

  function distill(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-distill";
    const K = `dis:${sid}.${b.id}`;
    const isDone = () => !!t.st(K);
    let p = 0, run = false, timer = 0, last = 0;
    const DUR = 18;
    t.onLeave(() => clearInterval(timer));
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="distill"><div class="dist-art"></div>
        <div class="dist-side"><div class="dist-graph"></div>
          <div class="dist-ctl"><button type="button" class="btn btn-primary" data-run></button><button type="button" class="btn btn-secondary btn-sm" data-reset>להתחיל מחדש</button></div>
          <p class="dist-text" aria-live="polite"></p></div></div>`;
    const PHASE = ["מחממים את התערובת. הטמפרטורה עולה.", "הטמפרטורה נעצרת ב-78°C: הכוהל רותח, עובר כגז במעבה, מתקרר והופך שוב לנוזל בכלי האיסוף.", "כמעט כל הכוהל כבר עבר. הטמפרטורה עולה שוב.", "הטמפרטורה נעצרת ב-100°C: עכשיו המים רותחים ועוברים לכלי האיסוף השני."];
    function draw() {
      const d = distAt(p);
      el.querySelector(".dist-art").innerHTML = distSvg(p, run);
      el.querySelector(".dist-graph").innerHTML = graphSvg(p);
      el.querySelector("[data-run]").textContent = run ? "השהיה" : p >= 1 ? "הניסוי הסתיים" : p > 0 ? "המשך חימום" : "הדלקת המבער";
      el.querySelector("[data-run]").disabled = p >= 1;
      el.querySelector(".dist-text").innerHTML = p >= 1 ? "<strong>הזיקוק הסתיים.</strong> הכוהל והמים נאספו בכלים נפרדים." : p > 0 ? PHASE[d.phase] : "לחץ על \"הדלקת המבער\" כדי להתחיל.";
    }
    el.addEventListener("click", e => {
      if (e.target.closest("[data-reset]")) { clearInterval(timer); timer = 0; run = false; p = 0; draw(); return; }
      if (!e.target.closest("[data-run]") || p >= 1) return;
      run = !run;
      clearInterval(timer); timer = 0;
      if (run) {
        last = performance.now();
        timer = setInterval(() => {
          const now = performance.now(); p = Math.min(1, p + (now - last) / 1000 / DUR); last = now;
          if (p >= 1) { clearInterval(timer); timer = 0; run = false; if (t.isOpen(sid) && !isDone()) { t.st(K, Date.now()); t.changed(true); return; } }
          draw();
        }, 50);
      }
      draw();
    });
    draw();
    return { el, draw, done: isDone };
  }


  /* ---------- כרומטוגרפיית נייר ---------- */

  const DYE = { y: { c: "#F2C318", rf: .86 }, r: { c: "#E0412F", rf: .6 }, b: { c: "#2F6FD6", rf: .34 } };
  const MARKERS = [
    { id: "black", name: "שחור", c: "#26282C", dyes: ["b", "r", "y"] },
    { id: "green", name: "ירוק", c: "#2E9E58", dyes: ["b", "y"] },
    { id: "brown", name: "חום", c: "#8A5A2B", dyes: ["r", "y"] },
    { id: "red", name: "אדום", c: "#E0412F", dyes: ["r"] },
    { id: "yellow", name: "צהוב", c: "#F2C318", dyes: ["y"] },
    { id: "blue", name: "כחול", c: "#2F6FD6", dyes: ["b"] }
  ];

  function chromaSvg(front) {
    const W = 520, base = 250, top = 30, L = base - top;
    const lanes = MARKERS.map((m, i) => {
      const x = W - 90 - i * 76;   // מימין לשמאל
      const spots = front <= 0 ? `<circle cx="${x}" cy="${base}" r="8" fill="${m.c}"/>`
        : m.dyes.map(d => { const y = base - front * DYE[d].rf * L; const sp = 6 + front * 8;
            return `<ellipse cx="${x}" cy="${(y - sp * .3).toFixed(1)}" rx="10" ry="${sp.toFixed(1)}" fill="${DYE[d].c}" opacity=".85"/>`; }).join("")
          + `<circle cx="${x}" cy="${base}" r="7" fill="${m.c}" opacity="${(1 - front * .85).toFixed(2)}"/>`;
      return `<g>${spots}<text x="${x}" y="${base + 28}" font-size="13" text-anchor="middle" font-family="Rubik" fill="#33445C">${m.name}</text></g>`;
    }).join("");
    const fy = base - front * L;
    return `<svg viewBox="0 0 ${W} 330" role="img" aria-label="רצועת נייר סינון עם נקודות של טושים">
      <rect width="${W}" height="330" rx="14" fill="#F6F8FB"/>
      <rect x="20" y="10" width="${W - 40}" height="290" fill="#FFFFFF" stroke="#C3CEDB"/>
      ${front > 0 ? `<rect x="21" y="${fy.toFixed(1)}" width="${W - 42}" height="${(289 - fy + 10).toFixed(1)}" fill="#E3F0FB" opacity=".7"/><path d="M21 ${fy.toFixed(1)}h${W - 42}" stroke="#7DB3E8" stroke-width="1.5" stroke-dasharray="5 4"/>` : ""}
      <path d="M30 ${base}h${W - 60}" stroke="#64748B" stroke-width="1.5"/>
      <text x="${W - 26}" y="${base + 14}" font-size="10" text-anchor="start" direction="rtl" font-family="Rubik" fill="#64748B">קו בעיפרון</text>
      ${lanes}
      <rect x="0" y="292" width="${W}" height="38" rx="0" fill="#9CCBF0" opacity=".8"/><text x="${W / 2}" y="316" font-size="12" text-anchor="middle" font-family="Rubik" fill="#1D4A8C">מים בכלי</text>
    </svg>`;
  }

  function chroma(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-chroma";
    const K = `chr:${sid}.${b.id}`;
    const isDone = () => !!t.st(K);
    let front = isDone() ? 1 : 0, timer = 0;
    t.onLeave(() => clearInterval(timer));
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">ניסוי</span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="chroma-art"></div>
      <div class="dist-ctl"><button type="button" class="btn btn-primary" data-run></button><span class="sub chroma-text" aria-live="polite"></span></div>`;
    function draw() {
      el.querySelector(".chroma-art").innerHTML = chromaSvg(front);
      const run = el.querySelector("[data-run]");
      run.textContent = front >= 1 ? "להריץ שוב" : "טבילת הנייר במים";
      run.disabled = !!timer;
      el.querySelector(".chroma-text").textContent = timer ? "המים עולים בנייר…" : front >= 1 ? "המים הגיעו כמעט לקצה הנייר. מוציאים את הנייר ומייבשים." : "קצה הנייר נמצא מעל המים. הנקודות נמצאות מעל פני המים.";
    }
    el.addEventListener("click", e => {
      if (!e.target.closest("[data-run]") || timer) return;
      front = 0;
      const t0 = performance.now();
      timer = setInterval(() => {
        front = Math.min(1, (performance.now() - t0) / 7000);
        if (front >= 1) { clearInterval(timer); timer = 0; if (t.isOpen(sid) && !isDone()) { t.st(K, Date.now()); t.changed(true); return; } }
        draw();
      }, 40);
      draw();
    });
    draw();
    return { el, draw, done: isDone };
  }


  /* ---------- אתגר הפרדה ---------- */

  const COMP = { sand: "חול", salt: "מלח", iron: "אבקת ברזל", oil: "שמן", water: "מים" };
  const TOOLS = { magnet: "מגנט", water: "הוספת מים וערבוב", filter: "סינון", funnel: "משפך מפריד", evap: "אידוי (חימום)" };

  // ערימה: { c: [רכיבים], wet: לחות שנשארה אחרי סינון }
  function applyTool(pile, tool) {
    const has = x => pile.c.includes(x), without = (...xs) => pile.c.filter(x => !xs.includes(x));
    if (tool === "magnet") {
      if (!has("iron")) return { msg: "המגנט לא משך כלום: אין כאן חומר שנמשך למגנט." };
      if (pile.c.length === 1) return { msg: "יש כאן רק ברזל. אין ממה להפריד אותו." };
      return { out: [{ c: ["iron"] }, { c: without("iron"), wet: pile.wet }], msg: "אבקת הברזל נמשכה למגנט והופרדה." };
    }
    if (tool === "water") {
      if (has("water")) return { msg: "כבר יש כאן מים." };
      return { out: [{ c: [...pile.c, "water"] }], msg: has("salt") ? "הוספת מים וערבבת. המלח התמוסס במים." : "הוספת מים וערבבת." };
    }
    if (tool === "filter") {
      if (!has("water") && !has("oil")) return { msg: "אין כאן נוזל. סינון מפריד בין מוצק שלא מתמוסס לבין נוזל." };
      const solids = pile.c.filter(x => x === "sand" || x === "iron" || (x === "salt" && !has("water")));
      if (!solids.length) return { msg: "הכול עבר דרך נייר הסינון: אין כאן מוצק שלא מתמוסס." };
      const liquid = pile.c.filter(x => !solids.includes(x));
      return { out: [{ c: solids, wet: true }, { c: liquid }], msg: `${solids.map(x => COMP[x]).join(" ו")} נשאר על נייר הסינון (רטוב), והנוזל עבר לכלי שמתחת.` };
    }
    if (tool === "funnel") {
      if (!(has("oil") && has("water"))) return { msg: "משפך מפריד מפריד בין שני נוזלים שלא מתערבבים, כמו שמן ומים. אין כאן כאלה." };
      if (pile.c.some(x => x === "sand" || x === "iron")) return { msg: "יש כאן גרגרים מוצקים שיסתמו את הברז של המשפך. קודם צריך להוציא אותם." };
      return { out: [{ c: ["oil"] }, { c: without("oil") }], msg: "המים (עם מה שמומס בהם) יצאו מהברז, והשמן נשאר במשפך." };
    }
    if (tool === "evap") {
      if (!has("water") && !pile.wet) return { msg: "אין כאן מים שיתאדו." };
      const rest = without("water");
      if (!rest.length) return { out: [], msg: "המים התאדו, ולא נשאר כלום בכלי." };
      return { out: [{ c: rest }], msg: has("water") ? (has("salt") ? "המים התאדו, והמלח נשאר בכלי כגבישים." : "המים התאדו.") : "החומר התייבש." };
    }
  }

  function pileSvg(p) {
    const has = x => p.c.includes(x);
    const dots = (n, c, y, w) => Array.from({ length: n }, (_, i) => `<circle cx="${(50 + (i * 29) % w - w / 2).toFixed(1)}" cy="${y - (i * 7) % 10}" r="2.6" fill="${c}"/>`).join("");
    let body = "";
    if (has("water")) body += `<rect x="14" y="${has("oil") ? 42 : 30}" width="72" height="${has("oil") ? 40 : 52}" fill="#BFE0F7"/>`;
    if (has("oil")) body += `<rect x="14" y="${has("water") ? 28 : 50}" width="72" height="${has("water") ? 14 : 32}" fill="#F3D36B"/>`;
    if (has("sand")) body += dots(22, "#C9A15B", 80, 60);
    if (has("iron")) body += dots(16, "#4A4F57", has("sand") ? 74 : 80, 56);
    if (has("salt") && !has("water")) body += [30, 40, 50, 60, 70, 45, 55].map((x, i) => `<rect x="${x}" y="${74 - (i > 4 ? 7 : 0)}" width="6" height="6" fill="#fff" stroke="#94A3B8"/>`).join("");
    if (p.wet && !has("water")) body += `<rect x="14" y="70" width="72" height="12" fill="#BFE0F7" opacity=".45"/>`;
    return `<svg viewBox="0 0 100 90" width="100" height="90" aria-hidden="true"><path d="M10 10h80l-4 76H14z" fill="#fff" stroke="#33445C" stroke-width="2.5" stroke-linejoin="round"/><clipPath id="pc"><path d="M12 12h76l-4 72H16z"/></clipPath><g clip-path="url(#pc)">${body}</g></svg>`;
  }

  const pileName = p => p.c.length ? p.c.map(x => x === "salt" && p.c.includes("water") ? "מלח מומס" : COMP[x]).join(" + ") + (p.wet && !p.c.includes("water") ? " (רטוב)" : "") : "ריק";
  const isPure = p => p.c.length === 1 && p.c[0] !== "water" && !p.wet;

  function challenge(b, sid, t) {
    const el = document.createElement("section");
    el.className = "blk blk-chal";
    const SK = `ch:${sid}.${b.id}`;
    const start = () => ({ piles: [{ c: b.mix.slice() }], log: [], sel: 0, steps: 0 });
    const S = () => t.st(SK) || start();
    const solved = () => t.att(sid, b.id).length > 0;
    const goalMet = st => b.mix.every(x => st.piles.some(p => isPure(p) && p.c[0] === x));
    el.innerHTML = `<div class="q-head"><span class="tag tag-blue">אתגר</span><span class="q-att"></span></div>
      <div class="q-prompt">${t.rt(b.intro)}</div>
      <div class="chal-goal"></div>
      <div class="chal-piles" role="list"></div>
      <div class="chal-tools" role="group" aria-label="כלים">${Object.keys(TOOLS).map(k => `<button type="button" class="btn btn-secondary btn-sm" data-tool="${k}">${TOOLS[k]}</button>`).join("")}</div>
      <ol class="chal-log"></ol>
      <div class="chal-fb" aria-live="polite"></div>
      <div class="chal-act"><button type="button" class="btn btn-ghost btn-sm" data-restart>להתחיל מחדש</button></div>`;
    function draw() {
      const st = S();
      el.querySelector(".chal-goal").innerHTML = `<strong>המטרה:</strong> לקבל בנפרד ${b.mix.map(x => `<span class="goal${st.piles.some(p => isPure(p) && p.c[0] === x) ? " got" : ""}">${COMP[x]} טהור${x === "oil" ? "" : " ויבש"}</span>`).join(" ")}`;
      el.querySelector(".q-att").textContent = `צעדים: ${st.steps}`;
      el.querySelector(".chal-piles").innerHTML = st.piles.map((p, i) => `<button type="button" class="pile${i === st.sel ? " sel" : ""}${isPure(p) ? " pure" : ""}" data-pile="${i}" role="listitem" aria-pressed="${i === st.sel}">${pileSvg(p)}<span>${pileName(p)}</span>${isPure(p) ? "<small>טהור ✓</small>" : ""}</button>`).join("") || `<p class="sub">אין כלים.</p>`;
      el.querySelector(".chal-log").innerHTML = st.log.map(l => `<li>${t.esc(l)}</li>`).join("");
      const done = goalMet(st);
      el.querySelectorAll("[data-tool]").forEach(x => { x.disabled = done || !st.piles.length; });
      el.querySelector(".chal-fb").innerHTML = done ? t.fb("ok", `הפרדת את כל הרכיבים ב-${st.steps} צעדים.${st.steps > b.optimal + 1 ? ` אפשר גם ב-${b.optimal} צעדים בלבד. נסה לחשוב איך.` : ""}`, "הצלחת!")
        : `<p class="sub">בחר כלי (לחץ עליו) ואז לחץ על כלי עבודה. כל לחיצה על כלי עבודה נספרת כצעד.</p>`;
    }
    el.addEventListener("click", e => {
      if (!t.isOpen(sid)) return;
      const st = S();
      const pl = e.target.closest("[data-pile]");
      if (pl) { st.sel = Number(pl.dataset.pile); t.st(SK, st); draw(); return; }
      if (e.target.closest("[data-restart]")) { t.st(SK, start()); t.changed(false); return; }
      const tl = e.target.closest("[data-tool]");
      if (!tl || goalMet(st)) return;
      const pile = st.piles[st.sel];
      if (!pile) return;
      const r = applyTool(pile, tl.dataset.tool);
      st.steps++;
      st.log.push(`${TOOLS[tl.dataset.tool]} על ${pileName(pile)}: ${r.msg}`);
      if (r.out) { st.piles.splice(st.sel, 1, ...r.out); st.sel = Math.min(st.sel, Math.max(0, st.piles.length - 1)); const imp = st.piles.findIndex(p => !isPure(p) && !(p.c.length === 1 && p.c[0] === "water")); if (imp >= 0) st.sel = imp; }
      t.st(SK, st);
      const ok = goalMet(st);
      if (ok && !solved()) t.push(sid, b.id, String(st.steps));
      t.changed(ok);
    });
    draw();
    return { el, draw, weight: b.weight || 1, done: solved, score: () => chalScore(b, sid, t) };
  }
  function chalScore(b, sid, t) {
    const a = t.att(sid, b.id)[0];
    if (!a) return 0;
    const extra = Math.max(0, Number(a) - (b.optimal + 1));
    return Math.max(.5, 1 - .1 * extra);
  }

  /* ---------- מפת מושגים לסיכום ---------- */

  function conceptmap() {
    const box = (x, y, w, txt, c) => `<g><rect x="${x - w / 2}" y="${y - 18}" width="${w}" height="36" rx="10" fill="${c}" stroke="#33445C" stroke-width="1.2" stroke-opacity=".25"/><text x="${x}" y="${y + 5}" font-size="14" text-anchor="middle" font-family="Rubik" font-weight="600" fill="#142032">${txt}</text></g>`;
    const ln = (x1, y1, x2, y2) => `<path d="M${x1} ${y1 + 18}V${(y1 + y2) / 2}H${x2}V${y2 - 18}" fill="none" stroke="#A7B3C4" stroke-width="2"/>`;
    const el = document.createElement("section");
    el.className = "blk blk-map";
    el.innerHTML = `<svg viewBox="0 0 760 300" role="img" aria-label="מפת מושגים: חומרים מתחלקים לחומרים טהורים ולתערובות">
      ${ln(380, 30, 190, 110)}${ln(380, 30, 570, 110)}${ln(190, 110, 110, 190)}${ln(190, 110, 270, 190)}${ln(570, 110, 470, 190)}${ln(570, 110, 670, 190)}${ln(470, 190, 410, 270)}${ln(470, 190, 530, 270)}
      ${box(380, 30, 120, "חומרים", "#E4F4EA")}
      ${box(570, 110, 170, "חומרים טהורים", "#FCF1E4")}${box(190, 110, 130, "תערובות", "#FCF1E4")}
      ${box(670, 190, 110, "יסודות", "#E7EEF9")}${box(470, 190, 110, "תרכובות", "#E7EEF9")}
      ${box(270, 190, 130, "תערובות אחידות", "#EFEAFA")}${box(110, 190, 150, "תערובות לא אחידות", "#EFEAFA")}
      ${ln(270, 190, 220, 270)}${ln(270, 190, 320, 270)}
      ${box(320, 270, 90, "תמיסות", "#FBE9E4")}${box(220, 270, 90, "סגסוגות", "#FBE9E4")}
      ${box(530, 270, 100, "יוניות", "#F6F8FB")}${box(410, 270, 100, "מולקולריות", "#F6F8FB")}
    </svg>`;
    return { el };
  }

  root.Sims = {
    hero, iconSvg,
    blocks: { zoomlab, boil, settle, solub, conc, race, cond, septable, sepfunnel, distill, chroma, challenge, conceptmap },
    graded: {
      zoomlab: (b, sid, t) => { const s = zoomStatus(b, sid, t); return { done: s.final, score: s.score, weight: b.weight || 1 }; },
      challenge: (b, sid, t) => ({ done: t.att(sid, b.id).length > 0, score: chalScore(b, sid, t), weight: b.weight || 1 })
    }
  };
})(window);
