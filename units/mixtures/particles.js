// איורי חלקיקים ליחידת "תערובות": אטומים, מולקולות ויונים, באותו סגנון כמו ביחידת התרכובות.
//   Particles.box(items, opts)    – איור סטטי בקופסה (לשאלות ולכרטיסים)
//   Particles.view(host, scene)   – מבט מונפש בתוך עיגול (זכוכית מגדלת)
//   Particles.legend(items)       – מקרא: איזה חלקיק הוא מה
// items: [{ p: "H2O", n: 12 }, ...]  ו-scene: { state: "gas" | "liquid" | "solid", items }
(function (root) {
  "use strict";

  // צבעים בסגנון הנהוג בספרי הלימוד: מימן לבן, חמצן אדום, חנקן כחול, פחמן אפור כהה, כלור ירוק
  const EL = {
    H:  { c: "#F4F6F8", t: "#33445C", r: 6.5 },
    O:  { c: "#E0412F", t: "#FFFFFF", r: 9.5 },
    N:  { c: "#3D6FD6", t: "#FFFFFF", r: 9.5 },
    C:  { c: "#4A4F57", t: "#FFFFFF", r: 10 },
    Cl: { c: "#3DAE4E", t: "#FFFFFF", r: 11 },
    Na: { c: "#9A5BD0", t: "#FFFFFF", r: 10 },
    Ca: { c: "#8C9BAA", t: "#FFFFFF", r: 10 },
    Fe: { c: "#C2783E", t: "#FFFFFF", r: 10.5 },
    Cu: { c: "#D2894E", t: "#FFFFFF", r: 10.5 },
    Ar: { c: "#E39AD6", t: "#5A2350", r: 10 },
    He: { c: "#72D3E6", t: "#16505C", r: 7.5 },
    S:  { c: "#E8C72E", t: "#5A4A08", r: 11 },
    Au: { c: "#E9B826", t: "#5A4A08", r: 10.5 },
    Sn: { c: "#9AA7B5", t: "#FFFFFF", r: 11 },
    G:  { c: "#EFE3C4", t: "#5A4A08", r: 5 }
  };

  // סוגי החלקיקים: שם בעברית, ומיקום האטומים (x, y, סמל). label = מה שכתוב על החלקיק
  const P = {
    H2O: { name: "מולקולת מים", atoms: [["O", 0, 0], ["H", -8.5, 6.5], ["H", 8.5, 6.5]] },
    O2:  { name: "מולקולת חמצן", atoms: [["O", -6, 0], ["O", 6, 0]] },
    N2:  { name: "מולקולת חנקן", atoms: [["N", -6, 0], ["N", 6, 0]] },
    H2:  { name: "מולקולת מימן", atoms: [["H", -4.5, 0], ["H", 4.5, 0]] },
    Cl2: { name: "מולקולת כלור", atoms: [["Cl", -7, 0], ["Cl", 7, 0]] },
    CO2: { name: "מולקולת פחמן דו-חמצני", atoms: [["O", -12.5, 0], ["C", 0, 0], ["O", 12.5, 0]] },
    CH4: { name: "מולקולת מתאן", atoms: [["H", -8, -7], ["H", 8, -7], ["C", 0, 0], ["H", -8, 7], ["H", 8, 7]] },
    He:  { name: "אטום הליום", atoms: [["He", 0, 0]] },
    Ar:  { name: "אטום ארגון", atoms: [["Ar", 0, 0]] },
    Fe:  { name: "אטום ברזל", atoms: [["Fe", 0, 0]] },
    Cu:  { name: "אטום נחושת", atoms: [["Cu", 0, 0]] },
    S:   { name: "אטום גופרית", atoms: [["S", 0, 0]] },
    Au:  { name: "אטום זהב", atoms: [["Au", 0, 0]] },
    Sn:  { name: "אטום בדיל", atoms: [["Sn", 0, 0]] },
    // גרגר קמח: גוש ענק של מיליוני חלקיקים. מצויר כגוש של עיגולים קטנים
    grain: { name: "גרגר קמח (מיליוני חלקיקים צמודים)", big: true, atoms: (() => { const a = []; for (let i = 0; i < 19; i++) { const ang = i * 2.4, d = 3.4 * Math.sqrt(i) * 1.9; a.push(["G", Math.cos(ang) * d, Math.sin(ang) * d * .85]); } return a; })() },
    Na:  { name: "יון נתרן", atoms: [["Na", 0, 0]], charge: "+" },
    Clm: { name: "יון כלור", atoms: [["Cl", 0, 0]], charge: "−" },
    Ca:  { name: "יון סידן", atoms: [["Ca", 0, 0]], charge: "2+" },
    // מולקולת סוכר: מולקולה גדולה, מצוירת בפשטות כגוש של אטומי פחמן, חמצן ומימן
    sugar: { name: "מולקולת סוכר", big: true, atoms: [
      ["H", 0, -21], ["H", 21, -13], ["H", -21, 13], ["H", 21, 13], ["H", -21, -13],
      ["O", 15, -9], ["O", -15, 9], ["O", 15, 9], ["O", -15, -9],
      ["C", 0, -11], ["C", 9, -5], ["C", 9, 6], ["C", 0, 11], ["C", -9, 6], ["O", -9, -5]
    ] }
  };

  const f = n => Math.round(n * 10) / 10;
  const extent = id => Math.max(...P[id].atoms.map(([s, x, y]) => Math.hypot(x, y) + EL[s].r));

  function mix(a, b, t) {
    const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    const pa = h(a), pb = h(b);
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }

  let uid = 0;
  function defs(ids, pre) {
    const syms = new Set();
    ids.forEach(id => P[id].atoms.forEach(a => syms.add(a[0])));
    return `<defs>${[...syms].map(s => `<radialGradient id="${pre}${s}" cx="35%" cy="30%" r="75%">
      <stop offset="0" stop-color="${mix(EL[s].c, "#ffffff", .55)}"/><stop offset=".45" stop-color="${EL[s].c}"/>
      <stop offset="1" stop-color="${mix(EL[s].c, "#000000", .32)}"/></radialGradient>`).join("")}</defs>`;
  }

  // חלקיק אחד, במרכז (0,0). קודם כל העיגולים מהרחוק לקרוב, ואז סימן המטען
  function particle(id, pre, scale) {
    const t = P[id];
    const k = scale || 1;
    let g = t.atoms.map(([s, x, y]) => {
      const e = EL[s];
      return `<circle cx="${f(x * k)}" cy="${f(y * k)}" r="${f(e.r * k)}" fill="url(#${pre}${s})" stroke="${mix(e.c, "#000000", .45)}" stroke-width="${f(Math.max(.7, e.r * k * .07))}"/>`;
    }).join("");
    if (t.charge) {
      const e = EL[t.atoms[0][0]];
      g += `<text x="0" y="${f(4.2 * k)}" font-size="${f((t.charge.length > 1 ? 9 : 12) * k)}" font-weight="700" text-anchor="middle" fill="${e.t}" font-family="Rubik, Arial" direction="ltr">${t.charge}</text>`;
    }
    return g;
  }

  // מספר אקראי קבוע לפי זרע (כדי שאיור ייראה אותו דבר בכל פעם)
  function rng(seed) {
    let s = 0;
    for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    s = s || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // בחירה אקראית לפי משקל (n) של כל סוג
  function pickW(items, rand) {
    const tot = items.reduce((s, i) => s + i.n, 0);
    let x = rand() * tot;
    for (const i of items) { x -= i.n; if (x < 0) return i.p; }
    return items[items.length - 1].p;
  }

  /** איור סטטי בקופסה. opts: { w, h, seed, title, scale, solid: true = סידור צפוף של סריג } */
  function box(items, o) {
    o = o || {};
    const W = o.w || 200, H = o.h || 140, k = o.scale || 1;
    const pre = "pg" + (++uid) + "-";
    const rand = rng(o.seed || JSON.stringify(items));
    const placed = [];
    let body = "";
    if (o.solid) {
      // מוצק: חלקיקים צמודים בשורות. עם שני סוגים: סידור מתחלף
      const ids = items.map(i => i.p);
      const r = Math.max(...ids.map(extent)) * k;
      const step = r * 2.05;
      const cols = Math.floor((W - 16) / step), rows = Math.floor((H - 16) / step);
      const x0 = (W - (cols - 1) * step) / 2, y0 = (H - (rows - 1) * step) / 2;
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
        const id = o.mixed ? pickW(items, rand) : ids[(rr + c) % ids.length];
        body += `<g transform="translate(${f(x0 + c * step)} ${f(y0 + rr * step)})">${particle(id, pre, k)}</g>`;
      }
    } else {
      for (const it of items) for (let i = 0; i < it.n; i++) {
        const r = extent(it.p) * k;
        let x = W / 2, y = H / 2;
        for (let tries = 0; tries < 500; tries++) {
          x = r + 6 + rand() * (W - 2 * r - 12); y = r + 6 + rand() * (H - 2 * r - 12);
          if (placed.every(q => Math.hypot(q.x - x, q.y - y) > q.r + r + 3)) break;
        }
        placed.push({ x, y, r });
        const rot = P[it.p].atoms.length === 1 ? 0 : Math.round(rand() * 360);
        body += `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${particle(it.p, pre, k)}</g>`;
      }
    }
    return `<svg class="pbox" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${o.title || "איור חלקיקים"}">
      ${defs(items.map(i => i.p), pre)}
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="#FBFCFE" stroke="#C3CEDB" stroke-width="1.5"/>${body}</svg>`;
  }

  /** מקרא: חלקיק קטן ושם לכל סוג */
  function legend(items) {
    const ids = [...new Set(items.map(i => i.p))];
    const pre = "pl" + (++uid) + "-";
    return `<ul class="plegend">${ids.map(id => {
      const e = extent(id) + 2;
      return `<li><svg viewBox="${-e} ${-e} ${2 * e} ${2 * e}" width="${P[id].big ? 34 : 26}" height="${P[id].big ? 34 : 26}" aria-hidden="true">${defs([id], pre + id)}${particle(id, pre + id, 1)}</svg><span>${P[id].name}</span></li>`;
    }).join("")}</ul>`;
  }

  /**
   * מבט מונפש בתוך עיגול. state קובע את התנועה:
   *  gas – חלקיקים רחוקים זה מזה ונעים מהר בכל הכיוונים
   *  liquid – חלקיקים צמודים שזזים ומחליקים זה ליד זה
   *  solid – חלקיקים במקום קבוע, רק רועדים
   * מחזיר { stop() }.
   */
  function view(host, scene, o) {
    o = o || {};
    const S = o.size || 300, R = S / 2 - 6, C = S / 2;
    const pre = "pv" + (++uid) + "-";
    const rand = rng(o.seed || JSON.stringify(scene));
    const k = scene.scale || 1;
    const ps = [];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (scene.state === "solid") {
      const ids = scene.items.map(i => i.p);
      const r = Math.max(...ids.map(extent)) * k, step = r * 2.04;
      for (let y = -R; y <= R; y += step) for (let x = -R; x <= R; x += step) {
        if (Math.hypot(x, y) > R - r * .2) continue;
        const ci = Math.round((x + R) / step), ri = Math.round((y + R) / step);
        ps.push({ id: scene.mixed ? pickW(scene.items, rand) : ids[(ci + ri) % ids.length], hx: C + x, hy: C + y, x: C + x, y: C + y, r, ph: rand() * 6.3, rot: 0 });
      }
    } else {
      for (const it of scene.items) for (let i = 0; i < it.n; i++) {
        const r = extent(it.p) * k;
        let x = C, y = C;
        for (let tries = 0; tries < 600; tries++) {
          const a = rand() * 6.283, d = Math.sqrt(rand()) * (R - r - 2);
          x = C + Math.cos(a) * d; y = C + Math.sin(a) * d;
          if (ps.every(q => Math.hypot(q.x - x, q.y - y) > q.r + r + (scene.state === "gas" ? 10 : 1))) break;
        }
        const sp = scene.state === "gas" ? 55 + rand() * 45 : 10 + rand() * 10;
        const a = rand() * 6.283;
        const single = P[it.p].atoms.length === 1;
        ps.push({ id: it.p, x, y, r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sp, rot: single ? 0 : rand() * 360, vr: single ? 0 : (rand() - .5) * (scene.state === "gas" ? 160 : 50) });
      }
    }

    host.innerHTML = `<svg class="pview" viewBox="0 0 ${S} ${S}" role="img" aria-label="${o.title || "מבט מקרוב על החלקיקים"}">
      ${defs([...new Set(ps.map(q => q.id))], pre)}
      <clipPath id="${pre}clip"><circle cx="${C}" cy="${C}" r="${R}"/></clipPath>
      <circle cx="${C}" cy="${C}" r="${R}" fill="${scene.bg || "#FBFCFE"}"/>
      <g clip-path="url(#${pre}clip)">${ps.map(q => `<g>${particle(q.id, pre, k)}</g>`).join("")}</g>
      ${scene.electrodes ? `<g clip-path="url(#${pre}clip)"><rect x="${C - R}" y="0" width="16" height="${S}" fill="#4A4F57"/><rect x="${C + R - 16}" y="0" width="16" height="${S}" fill="#4A4F57"/></g><text x="${C - R + 26}" y="${C + 6}" font-size="22" font-weight="700" fill="#1D4A8C" font-family="Rubik">−</text><text x="${C + R - 38}" y="${C + 7}" font-size="22" font-weight="700" fill="#C0442A" font-family="Rubik">+</text>` : ""}
      <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#33445C" stroke-width="5"/>
      <circle cx="${C}" cy="${C}" r="${R - 5}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/></svg>`;
    const gs = host.querySelectorAll(".pview > g > g");
    const draw = () => ps.forEach((q, i) => gs[i].setAttribute("transform", `translate(${f(q.x)} ${f(q.y)}) rotate(${Math.round(q.rot)})`));
    draw();
    if (reduce) return { stop() {} };

    let last = performance.now(), raf = 0, alive = true;
    function step(now) {
      if (!alive) return;
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      if (scene.state === "solid") {
        const t = now / 1000;
        for (const q of ps) { q.x = q.hx + Math.sin(t * 9 + q.ph) * 1.6; q.y = q.hy + Math.cos(t * 7.3 + q.ph * 1.7) * 1.6; }
      } else {
        for (const q of ps) {
          q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
          // קיר עגול: מחזירים פנימה
          if (scene.electrodes) { const lo = C - R + 16 + q.r, hi = C + R - 16 - q.r; if (q.x < lo) { q.x = lo; q.vx = Math.abs(q.vx) * .3; } if (q.x > hi) { q.x = hi; q.vx = -Math.abs(q.vx) * .3; } }
          const dx = q.x - C, dy = q.y - C, d = Math.hypot(dx, dy), lim = R - q.r;
          if (d > lim) {
            const nx = dx / d, ny = dy / d, dot = q.vx * nx + q.vy * ny;
            if (dot > 0) { q.vx -= 2 * dot * nx; q.vy -= 2 * dot * ny; }
            q.x = C + nx * lim; q.y = C + ny * lim;
          }
        }
        // התנגשויות: דחייה רכה בין חלקיקים שנוגעים זה בזה
        for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
          const a = ps[i], b = ps[j];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, min = (a.r + b.r) * .92;
          if (d < min) {
            const nx = dx / d, ny = dy / d, push = (min - d) / 2;
            a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
            const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rel < 0) { a.vx += rel * nx; a.vy += rel * ny; b.vx -= rel * nx; b.vy -= rel * ny; }
          }
        }
        // בנוזל: שינויי כיוון קטנים כל הזמן; בכל מצב: שמירה על מהירות קבועה בערך
        for (const q of ps) {
          if (scene.state === "liquid") { q.vx += (Math.random() - .5) * 60 * dt; q.vy += (Math.random() - .5) * 60 * dt; }
          const ch = P[q.id].charge;
          if (scene.field && ch) { q.vx = Math.max(-45, Math.min(45, q.vx + (ch === "−" ? 1 : -1) * scene.field * dt)); q.vy *= .98; continue; }
          const v = Math.hypot(q.vx, q.vy) || 1, fix = 1 + (q.sp / v - 1) * .05;
          q.vx *= fix; q.vy *= fix;
        }
      }
      draw();
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return { stop() { alive = false; cancelAnimationFrame(raf); } };
  }

  root.Particles = { box, view, legend, types: P };
})(window);
