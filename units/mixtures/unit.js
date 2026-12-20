// יחידת "תערובות": המנוע. המסכים מגיעים מ-units/catalog.json, והתוכן של כל מסך מ-content.json.
// כל מסך הוא רשימת בלוקים (טקסט, ניבוי, שאלה סגורה, הדמיה). ההדמיות נמצאות ב-sims.js.
//
// שמירה: התשובות נשמרות ב-progress.answers[מסך][בלוק].att – רשימה של עד 3 רשומות, כי השרת ממזג לפי האורך שלה.
//   שאלה סגורה: כל ניסיון = "מזהה תשובה~מספר רמזים"
//   מיון (זכוכית מגדלת): כל בדיקה = "רמזים|פריט=בחירה,..."
//   ניבוי: [מזהה הבחירה]
(function () {
  "use strict";

  const UNIT = "mixtures";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = id => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
  const LETTERS = ["א", "ב", "ג", "ד", "ה", "ו"];

  // טקסט עשיר: **מודגש**, {H2O} = נוסחה, שורה ריקה = פסקה, שורה = מעבר שורה
  function rt(s) {
    return String(s ?? "").split(/\n\s*\n/).map(par => `<p>${esc(par)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\{([A-Za-z0-9]+)\}/g, (m, f) => `<span class="formula" dir="ltr">${f.replace(/(\d+)/g, "<sub>$1</sub>")}</span>`)
      .replace(/\n/g, "<br>")}</p>`).join("");
  }
  const fb = (kind, html, head) => `<div class="feedback feedback-${kind}">${icon(kind === "ok" ? "i-check" : kind === "bad" ? "i-x" : "i-info")}<div>${head ? `<strong>${esc(head)}</strong> ` : ""}${html}</div></div>`;

  let ctx, info, screens, content, cur, p;
  let flash = "";
  let live = [];   // הבלוקים של המסך הנוכחי
  let stops = [];  // פונקציות לעצירת אנימציות כשעוזבים מסך

  const cfg = () => content.scoring;
  const graded = () => screens.filter(s => s.graded);
  const openGraded = () => graded().filter(s => ctx.isOpen(s.id));
  const canEnter = s => s.always || ctx.isOpen(s.id);

  /* ---------- גישה לנתונים ---------- */

  const att = (sid, bid) => (p.answers[sid] && p.answers[sid][bid] && p.answers[sid][bid].att) || [];
  function push(sid, bid, entry) {
    const bySid = p.answers[sid] = p.answers[sid] || {};
    const it = bySid[bid] = bySid[bid] || { att: [] };
    it.att.push(entry);
  }
  const st = (key, val) => {
    p.state = p.state || {};
    if (val === undefined) return p.state[key];
    p.state[key] = val;
  };

  /* ---------- בלוקים ---------- */

  const B = {};

  B.hero = () => ({ el: Object.assign(document.createElement("div"), { className: "blk blk-hero", innerHTML: Sims.hero() }) });

  B.text = b => {
    const el = document.createElement("section");
    el.className = "blk blk-text" + (b.tone ? " tone-" + b.tone : "");
    el.innerHTML = `${b.tone === "extra" ? `<span class="tag tag-ok">העשרה</span>` : ""}${b.title ? `<h2>${esc(b.title)}</h2>` : ""}${rt(b.html)}${b.illos ? `<div class="illo-row">${b.illos.map(i => `<figure>${Particles.box(i.items, { w: 160, h: 115, seed: b.id + i.cap, solid: i.solid, mixed: i.mixed, title: i.cap })}<figcaption>${esc(i.cap)}</figcaption></figure>`).join("")}</div>` : ""}`;
    return { el };
  };

  // ניבוי: בחירה אחת, נשמרת עם השעה. לא נכנס לציון
  B.prediction = (b, sid) => {
    const el = document.createElement("section");
    el.className = "blk blk-pred";
    const draw = () => {
      const a = att(sid, b.id)[0];
      el.innerHTML = `<div class="q-head"><span class="tag tag-pred">ניבוי</span></div>
        <div class="q-prompt">${rt(b.prompt)}</div>
        <div class="choices">${b.choices.map(c => `<button type="button" class="chip${a === c.id ? " on" : ""}" data-c="${esc(c.id)}"${a ? " disabled" : ""}>${esc(c.text)}</button>`).join("")}</div>
        ${a ? fb("info", "הניבוי שלך נשמר.") : `<p class="sub">${esc(b.note || "")}</p>`}`;
    };
    el.addEventListener("click", e => {
      const c = e.target.closest("[data-c]");
      if (!c || att(sid, b.id).length || !ctx.isOpen(sid) && !isAlways(sid)) return;
      push(sid, b.id, c.dataset.c);
      p.predict = p.predict || {};
      p.predict[`${sid}.${b.id}`] = Date.now();
      changed(true);
    });
    draw();
    return { el, done: () => att(sid, b.id).length > 0, draw };
  };

  // חזרה לניבוי אחרי ההדמיה
  B.recall = (b, sid) => {
    const el = document.createElement("section");
    el.className = "blk blk-recall";
    const draw = () => {
      const a = att(sid, b.prediction)[0];
      el.innerHTML = `<div class="q-head"><span class="tag tag-pred">חוזרים לניבוי</span></div>
        ${a ? `<p class="recall-mine">${esc(b.answers[a] || "")}</p>` : ""}${rt(b.html)}`;
    };
    draw();
    return { el, draw };
  };

  // שאלה סגורה: שני ניסיונות, משוב לכל תשובה, רמזים, הסבר מלא בסוף
  B.mcq = (b, sid) => {
    const el = document.createElement("section");
    el.className = "blk blk-q";
    const max = cfg().attemptFactors.length;
    const hKey = `h:${sid}.${b.id}`;
    const parse = () => att(sid, b.id).map(x => { const [o, h] = String(x).split("~"); return { o, h: Number(h) || 0 }; });
    const right = o => !!(b.options.find(x => x.id === o) || {}).correct;
    const status = () => {
      const a = parse();
      const ci = a.findIndex(x => right(x.o));
      return { a, solved: ci >= 0, ci, final: ci >= 0 || a.length >= max };
    };
    const hints = () => Math.max(Number(st(hKey)) || 0, ...parse().map(x => x.h), 0);
    const illos = b.layout === "illos";
    function draw() {
      const s = status(), h = hints(), last = s.a[s.a.length - 1];
      let out = "";
      if (last) {
        const o = b.options.find(x => x.id === last.o) || {};
        if (s.solved) out = fb("ok", rt(String(o.feedback).replace(/^נכון\.\s*/, "")), s.ci === 0 ? "נכון!" : "נכון, בניסיון השני.");
        else if (!s.final) out = fb("bad", rt(o.feedback), "לא בדיוק.") + `<p class="q-retry">נסה שוב.${h < b.hints.length ? " אפשר גם להיעזר ברמז." : ""}</p>`;
        else out = fb("bad", rt(o.feedback), "לא בדיוק.") + fb("info", rt(b.explanation), "הסבר:");
      }
      for (let i = 0; i < h; i++) out += fb("hint", rt(b.hints[i]), `רמז ${i + 1}:`);
      el.innerHTML = `<div class="q-head"><span class="tag ${b.practice ? "tag-pred" : "tag-blue"}">${b.practice ? "תרגול" : "שאלה"}</span><span class="q-att">${s.final ? "" : `ניסיון ${s.a.length + 1} מתוך ${max}`}</span></div>
        <div class="q-prompt">${rt(b.prompt)}</div>
        ${b.illo ? `<figure class="q-illo">${Particles.box(b.illo, { w: 300, h: 170, seed: b.id })}</figure>` : ""}
        <div class="options${illos ? " options-illos" : ""}">${b.options.map((o, i) => {
          const chosen = s.a.some(x => x.o === o.id);
          const cls = (o.correct && s.final) ? " right" : chosen && !o.correct ? " wrong" : "";
          return `<button type="button" class="option${cls}" data-o="${esc(o.id)}"${s.final || chosen ? " disabled" : ""}>
            <span class="bullet">${LETTERS[i]}</span>${o.illo ? `<span class="opt-illo">${Particles.box(o.illo, { w: 170, h: 120, seed: b.id + o.id, title: "איור " + LETTERS[i] })}</span>` : ""}${o.text ? `<span class="opt-text">${rt(o.text)}</span>` : ""}</button>`;
        }).join("")}</div>
        <div class="q-fb" aria-live="polite">${out}</div>
        ${!s.final && b.hints.length ? `<button type="button" class="btn btn-hint btn-sm" data-hint${h >= b.hints.length ? " disabled" : ""}>${h >= b.hints.length ? "אין עוד רמזים" : `רמז${b.practice ? "" : " (מוריד 10%)"}`}</button>` : ""}`;
    }
    el.addEventListener("click", e => {
      if (!isAlways(sid) && !ctx.isOpen(sid)) return;
      if (e.target.closest("[data-hint]")) {
        const h = hints();
        if (h < b.hints.length && !status().final) { st(hKey, h + 1); changed(false); }
        return;
      }
      const o = e.target.closest("[data-o]");
      if (!o || status().final) return;
      push(sid, b.id, `${o.dataset.o}~${hints()}`);
      changed(status().final);
    });
    draw();
    return {
      el, draw, weight: b.weight || 1, practice: b.practice,
      done: () => status().final,
      score: () => {
        const s = status();
        if (!s.solved) return 0;
        return Math.max(0, cfg().attemptFactors[s.ci] - cfg().hintPenalty * s.a[s.ci].h);
      }
    };
  };

  // שאלה פתוחה: התלמיד כותב ושולח פעם אחת. אחר כך מופיעות תשובה לדוגמה ורשימת בדיקה עצמית.
  // התשובה נשמרת למורה (לוח הבקרה, "תשובות פתוחות") ולא נכנסת לציון האוטומטי.
  B.open = (b, sid) => {
    const el = document.createElement("section");
    el.className = "blk blk-open";
    const dKey = `d:${sid}.${b.id}`;
    const min = b.minChars || 30;
    const sent = () => att(sid, b.id)[0];
    function draw() {
      const a = sent();
      if (a) {
        el.innerHTML = `<div class="q-head"><span class="tag tag-warn">שאלה פתוחה</span><span class="q-att">התשובה נשמרה, והמורה יראה אותה</span></div>
          <div class="q-prompt">${rt(b.prompt)}</div>
          <div class="open-sent"><strong>התשובה שלך:</strong><p>${esc(a)}</p></div>
          ${fb("info", rt(b.sample), "תשובה לדוגמה:")}
          <div class="open-check"><strong>בדוק את עצמך: האם כתבת…</strong><ul>${b.checklist.map(c => `<li>${rt(c)}</li>`).join("")}</ul></div>`;
        return;
      }
      if (el.querySelector("textarea")) { upd(); return; }
      el.innerHTML = `<div class="q-head"><span class="tag tag-warn">שאלה פתוחה</span><span class="q-att">המורה יקרא את התשובה</span></div>
        <div class="q-prompt">${rt(b.prompt)}</div>
        <textarea rows="4" maxlength="1500" placeholder="${esc(b.placeholder || "כתוב כאן את התשובה שלך, במשפטים מלאים")}"></textarea>
        <div class="open-row"><button type="button" class="btn btn-primary btn-sm" data-send>שליחת התשובה</button><span class="sub open-count"></span></div>`;
      const ta = el.querySelector("textarea");
      ta.value = st(dKey) || "";
      ta.addEventListener("input", () => { st(dKey, ta.value); upd(); clearTimeout(ta._t); ta._t = setTimeout(() => save(false), 1500); });
      upd();
    }
    function upd() {
      const ta = el.querySelector("textarea");
      if (!ta) return;
      const n = ta.value.trim().length;
      el.querySelector("[data-send]").disabled = n < min;
      el.querySelector(".open-count").textContent = n < min ? `עוד ${min - n} תווים לפחות` : "אפשר לשלוח. אחרי השליחה אי אפשר לשנות.";
    }
    el.addEventListener("click", e => {
      if (!e.target.closest("[data-send]") || sent() || !ctx.isOpen(sid)) return;
      const v = el.querySelector("textarea").value.trim();
      if (v.length < min) return;
      push(sid, b.id, v.slice(0, 1500));
      changed(true);
    });
    draw();
    return { el, draw, weight: 0, done: () => !!sent() };
  };

  // הדמיות (zoomlab, boil...) מוגדרות ב-sims.js ומקבלות את אותם כלים
  const tools = { att, push, st, rt, fb, esc, icon, cfg: () => cfg(), changed: n => changed(n), isOpen: sid => isAlways(sid) || ctx.isOpen(sid), onLeave: f => stops.push(f) };

  const isAlways = sid => !!(screens.find(s => s.id === sid) || {}).always;

  /* ---------- ציון ---------- */

  function screenItems(sid) {
    const sc = content.screens[sid];
    if (!sc) return [];
    return sc.blocks.filter(b => !b.practice && (b.type === "mcq" || b.type === "open" || Sims.graded[b.type])).map(b => ({ b, ...(b.type === "mcq" ? itemMcq(b, sid) : b.type === "open" ? { done: att(sid, b.id).length > 0, score: 0, weight: 0 } : Sims.graded[b.type](b, sid, tools)) }));
  }
  // חישוב הציון של שאלה סגורה בלי לבנות אותה בדף
  function itemMcq(b, sid) {
    const a = att(sid, b.id).map(x => { const [o, h] = String(x).split("~"); return { o, h: Number(h) || 0 }; });
    const ci = a.findIndex(x => (b.options.find(o => o.id === x.o) || {}).correct);
    const max = cfg().attemptFactors.length;
    return { done: ci >= 0 || a.length >= max, score: ci >= 0 ? Math.max(0, cfg().attemptFactors[ci] - cfg().hintPenalty * a[ci].h) : 0, weight: b.weight || 1 };
  }

  function summary() {
    const per = {};
    let sum = 0, n = 0, full = 0;
    for (const s of openGraded()) {
      const items = screenItems(s.id);
      const w = items.reduce((t, x) => t + x.weight, 0) || 1; // שאלות פתוחות במשקל 0: נספרות כמשימה, לא בציון
      const pct = 100 * items.reduce((t, x) => t + (x.done ? x.score * x.weight : 0), 0) / w;
      const done = items.filter(x => x.done).length;
      per[s.id] = { done, count: items.length, pct };
      sum += pct; n++;
      if (items.length && done === items.length) full++;
    }
    return { per, screens: full, of: n, final: n ? sum / n : 0 };
  }

  function save(now) {
    p.screen = cur;
    p.summary = summary();
    ctx.save(p, { now });
  }

  // אחרי כל שינוי: שמירה, ציור מחדש של הבלוקים, וחשיפת המשך המסך אם צריך
  function changed(now) {
    save(now);
    live.forEach(x => x.draw && x.draw());
    gate();
    renderSteps();
  }

  /* ---------- תצוגה ---------- */

  function renderSteps() {
    let lastPart = null, html = "";
    screens.forEach((s, i) => {
      if (s.part && s.part !== lastPart) { lastPart = s.part; html += `<div class="part">חלק ${s.part}</div>`; }
      const ok = canEnter(s);
      const it = s.graded && ok ? summary().per[s.id] : null;
      const done = it && it.count && it.done === it.count;
      html += `<button type="button" class="step${done ? " done" : ""}" data-go="${esc(s.id)}"${s.id === cur ? ` aria-current="step"` : ""}${ok ? "" : ` aria-disabled="true"`}>
        <span class="dot">${!ok ? icon("i-lock") : done ? icon("i-check") : (i || "•")}</span>
        <span>${esc(s.short)}${ok ? "" : "<small>ייפתח בהמשך</small>"}</span></button>`;
    });
    $("steps").innerHTML = html;
  }

  function neighbor(dir) {
    const i = screens.findIndex(s => s.id === cur);
    for (let j = i + dir; j >= 0 && j < screens.length; j += dir) if (canEnter(screens[j])) return screens[j];
    return null;
  }

  function navButtons() {
    const prev = neighbor(-1), next = neighbor(1);
    return `<div class="nav">
      ${prev ? `<button type="button" class="btn btn-secondary" data-go="${prev.id}">${icon("i-prev")}הקודם</button>` : "<span></span>"}
      <span class="nav-left" id="navLeft"></span>
      ${next ? `<button type="button" class="btn btn-primary" data-go="${next.id}">הבא${icon("i-next")}</button>` : ""}</div>`;
  }

  // בלוק עם after מוסתר (וכל מה שאחריו) עד שהבלוק שהוא תלוי בו הושלם
  function gate() {
    const sc = content.screens[cur];
    if (!sc) return;
    let locked = false;
    sc.blocks.forEach((b, i) => {
      if (!locked && b.after) {
        const dep = live.find(x => x.id === b.after);
        if (dep && dep.done && !dep.done()) locked = true;
      }
      live[i].el.hidden = locked;
    });
    const wait = $("waitNote");
    if (wait) wait.hidden = !locked;
    const left = $("navLeft");
    if (left) {
      const todo = live.filter(x => x.done && !x.practice && !x.done()).length;
      left.textContent = todo ? `נשארו במסך ${todo} משימות` : "";
    }
  }

  function renderEnd(inner) {
    const sm = summary();
    const rows = openGraded().map(s => {
      const x = sm.per[s.id];
      return `<tr><td>${esc(s.title)}</td><td>${x.count && x.done === x.count ? Math.round(x.pct) : `<span class="muted">${x.done} מתוך ${x.count} משימות</span>`}</td></tr>`;
    }).join("");
    const sent = p.submittedAt ? fb("ok", `נשלח למורה ב־${new Date(p.submittedAt).toLocaleString("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}. אם ייפתחו מסכים חדשים, אפשר להמשיך ולשלוח שוב.`) : "";
    const ready = sm.of && sm.screens === sm.of;
    return `${inner ? `<h2>הציון שלך</h2>` : `<p class="eyebrow">סיכום</p><h1>סיכום וציון</h1>`}
      <p>הציון מחושב רק מהמסכים שהמורה פתח.</p>
      <div class="big-score">${Math.round(sm.final)}</div>
      <table class="scores"><thead><tr><th>מסך</th><th>ציון</th></tr></thead><tbody>${rows || `<tr><td colspan="2" class="muted">עוד לא נפתחו מסכים עם שאלות.</td></tr>`}</tbody></table>
      ${sent}
      <button type="button" class="btn btn-primary" id="submit"${ready ? "" : " disabled"}>שליחה למורה</button>
      ${ready ? "" : `<p class="sub">אפשר לשלוח אחרי שמסיימים את כל המשימות במסכים הפתוחים (${sm.screens} מתוך ${sm.of} מסכים).</p>`}`;
  }

  function render() {
    stops.forEach(f => f());
    stops = [];
    live = [];
    const s = screens.find(x => x.id === cur);
    const sc = content.screens[s.id];
    renderSteps();
    const note = flash ? fb("info", esc(flash)) + "<p></p>" : "";
    flash = "";
    const card = document.createElement("div");
    card.className = "card";
    if (s.id === "end" && !sc) {
      card.innerHTML = note + renderEnd() + navButtons();
    } else if (!sc) {
      card.innerHTML = `${note}<p class="eyebrow">${s.part ? `חלק ${s.part}` : ""}</p><h1>${esc(s.title)}</h1>
        <div class="placeholder">המסך הזה עוד בבנייה.</div>${navButtons()}`;
    } else {
      card.innerHTML = `${note}<p class="eyebrow">${esc(sc.eyebrow || "")}</p><h1>${esc(sc.title || s.title)}</h1><div class="blocks"></div>
        <div class="wait-note" id="waitNote" hidden>${icon("i-lock")} ההמשך יופיע אחרי שתסיים את המשימה שלמעלה.</div>${s.id === "end" ? `<div class="end-score">${renderEnd(true)}</div>` : ""}${navButtons()}`;
      const host = card.querySelector(".blocks");
      for (const b of sc.blocks) {
        const make = B[b.type] || Sims.blocks[b.type];
        const x = make ? make(b, s.id, tools) : { el: Object.assign(document.createElement("div"), { textContent: "בלוק לא מוכר: " + b.type }) };
        x.id = b.id;
        live.push(x);
        host.appendChild(x.el);
      }
    }
    $("stage").replaceChildren(card);
    gate();
    live.forEach(x => x.mounted && x.mounted());
  }

  function go(id) {
    const s = screens.find(x => x.id === id);
    if (!s || !canEnter(s)) return;
    cur = id;
    save(false);
    render();
    scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- הפעלה ---------- */

  async function start() {
    await Api.init();
    $("testBanner").hidden = Api.isRemote();
    info = Api.unitInfo(UNIT);
    screens = info.screens;
    content = await (await fetch("content.json", { cache: "no-store" })).json();
    $("draftNote").hidden = !info.draft;
    const sv = $("saveState");
    try {
      ctx = await UnitBridge.start(UNIT, {
        onStatus: (kind, text) => { sv.dataset.kind = kind; sv.querySelector("span").textContent = text; },
        onOpen: () => {
          const s = screens.find(x => x.id === cur);
          if (!canEnter(s)) { cur = "s0"; flash = "המורה סגר את המסך שהיית בו, ולכן חזרת לפתיחה."; render(); }
          else renderSteps();
        }
      });
    } catch (e) {
      $("stage").innerHTML = `<div class="card">${fb("bad", esc(Api.errorText(e.code)))}<p></p><a class="btn btn-primary" href="${Api.BASE}index.html">חזרה לרשימת היחידות</a></div>`;
      return;
    }
    $("who").textContent = `${ctx.student.name} · ${ctx.student.cls}`;
    p = JSON.parse(JSON.stringify(ctx.progress));
    p.answers = p.answers || {};
    p.state = p.state || {};
    const want = screens.find(x => x.id === p.screen);
    cur = want && canEnter(want) ? want.id : "s0";
    render();

    $("home").addEventListener("click", () => ctx.home());
    document.addEventListener("click", e => {
      const g = e.target.closest("[data-go]");
      if (g) { go(g.dataset.go); return; }
      if (e.target.closest("#submit")) {
        p.submittedAt = Date.now();
        save(true);
        render();
      }
    });
  }
  start();
})();
