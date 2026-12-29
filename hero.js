/* Hero: film, timer, ticket dots, and the dot effect on the heading */
(() => {
  const hero = document.querySelector(".hero");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Film: a silent preview in the frame, the full film in a player ---------- */
  const clip = hero.querySelector(".film video"), row = hero.querySelector(".film-row");
  const pause = row.querySelector("[data-pause]"), player = document.querySelector(".player"), full = player.querySelector("video");
  let stopped = calm, near = true;
  const run = () => { !stopped && near && !player.open ? clip.play().catch(() => {}) : clip.pause(); };
  const label = () => { pause.textContent = clip.paused ? "Play" : "Pause"; };
  clip.src = innerWidth > 700 ? "assets/video/film.mp4" : "assets/video/film-preview.mp4"; // smaller file on phones
  clip.addEventListener("play", label);
  clip.addEventListener("pause", label);
  row.hidden = false;
  label();
  run();
  pause.addEventListener("click", () => { stopped = !clip.paused; run(); });
  const watch = () => {
    if (!full.src) full.src = "assets/video/film.mp4";
    player.showModal();
    run();
    full.play().catch(() => {});
  };
  row.addEventListener("click", (e) => { if (!e.target.closest("[data-watch]")) e.stopPropagation(); });
  hero.querySelector(".film").addEventListener("click", watch);
  player.querySelector("[data-close]").addEventListener("click", () => player.close());
  player.addEventListener("click", (e) => { if (e.target === player) player.close(); });
  player.addEventListener("close", () => { full.pause(); run(); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; run(); }).observe(hero);

  /* The bar shows Newton while the big TAKSH logo is on screen */
  new IntersectionObserver(([e]) => document.documentElement.classList.toggle("at-top", e.isIntersecting), { rootMargin: "-72px 0px 0px" }).observe(hero.querySelector(".mark"));

  /* ---------- Timer: change the time below once the start time is fixed ---------- */
  const START = Date.parse("2027-01-29T09:00:00+05:30");
  const timer = hero.querySelector(".timer");
  const tick = () => {
    const s = Math.floor((START - Date.now()) / 1000);
    timer.hidden = s <= 0;
    if (s <= 0) return clearInterval(clock);
    const v = [s / 86400, (s / 3600) % 24, (s / 60) % 60, s % 60];
    timer.querySelectorAll("b").forEach((b, i) => { b.textContent = String(Math.floor(v[i])).padStart(2, "0"); });
  };
  const clock = setInterval(tick, 1000);
  tick();

  /* ---------- 8 by 8 ordered dots, used by the ticket and the heading ---------- */
  const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((x) => (x + 0.5) / 64);

  /* Register pass: the same dots, spreading from the top corner */
  const pass = document.querySelector(".pass-art");
  const drawPass = () => {
    const w = pass.clientWidth, h = pass.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), dot = 5;
    pass.width = Math.round(w * dpr); pass.height = Math.round(h * dpr);
    const g = pass.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = getComputedStyle(pass).color;
    const R = Math.hypot(w, h);
    for (let y = 0; y < h / dot; y++)
      for (let x = 0; x < w / dot; x++) {
        const d = Math.hypot(w - x * dot, y * dot) / R; // distance from the top right corner
        const ink = Math.max(0, 0.95 - d * 1.75);
        if (ink > BAYER[(y % 8) * 8 + (x % 8)]) g.fillRect(x * dot, y * dot, dot - 1.5, dot - 1.5);
      }
  };
  new ResizeObserver(drawPass).observe(pass);

  /* ---------- Heading: a ragged circle of dots follows the mouse.
     Left alone, it crosses the words by itself: up, over the top, and down again ---------- */
  if (calm) return;
  const el = hero.querySelector(".dither"), words = el.firstElementChild, out = el.querySelector("canvas"), g = out.getContext("2d");
  const cells = document.createElement("canvas"), small = cells.getContext("2d", { willReadFrequently: true });
  const MARGIN = 28;
  let RADIUS = 105, ways = ["#fff", "#fff"], pass1 = 0;
  const NONE = "radial-gradient(circle .1px at -99px -99px, transparent 98%, #000)"; // cuts nothing away
  let raf = 0, last = 0, over = false, known = false, cols = 0, rows = 0, dot = 4, ink = new Uint8ClampedArray(), blue = new Uint8Array(), offX = 0, offY = 0;
  const at = { x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }, to = { x: 0, y: 0 };
  const mask = (v) => { words.style.webkitMaskImage = v; words.style.maskImage = v; };

  /* Reads where every letter sits, and how much of each dot it covers */
  const read = () => {
    const area = el.getBoundingClientRect(), inner = words.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    offX = area.left - inner.left; offY = area.top - inner.top;
    const w = area.width + MARGIN * 2, h = area.height + MARGIN * 2;
    out.width = Math.round(w * dpr); out.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const size = parseFloat(getComputedStyle(el.querySelector("h1")).fontSize);
    dot = size < 60 ? 2.5 : size < 100 ? 4 : 5;
    RADIUS = Math.max(56, size * 0.95);
    cols = Math.ceil(w / dot); rows = Math.ceil(h / dot);
    cells.width = cols; cells.height = rows;
    small.setTransform(1 / dot, 0, 0, 1 / dot, 0, 0);
    small.fillStyle = "#fff"; small.textBaseline = "alphabetic";
    const walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const css = getComputedStyle(node.parentElement), text = node.textContent;
      small.fillStyle = node.parentElement.tagName === "EM" ? "#00f" : "#fff";
      small.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      for (let i = 0; i < text.length; i++) {
        if (!text[i].trim()) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        small.fillText(text[i], r.left - area.left + MARGIN, r.top - area.top + MARGIN + small.measureText(text[i]).fontBoundingBoxAscent);
      }
    }
    const data = small.getImageData(0, 0, cols, rows).data;
    ink = new Uint8ClampedArray(cols * rows);
    blue = new Uint8Array(cols * rows);
    for (let i = 0; i < ink.length; i++) { ink[i] = data[i * 4 + 3]; blue[i] = ink[i] > 20 && data[i * 4] < 128 ? 1 : 0; }
    known = true;
  };

  const frame = (now) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.032); last = now;
    if (pass1) { // the crossing: one arc from left to right
      const t = (now - pass1) / 2600, w = out.clientWidth, h = out.clientHeight;
      if (t >= 1) { pass1 = 0; over = false; }
      else { to.x = MARGIN + (w - 2 * MARGIN) * t; to.y = h * (0.78 - 0.56 * Math.sin(Math.PI * t)); }
    }
    const spring = (x, speed, goal, stiff, damp) => { const s = speed + ((goal - x) * stiff - speed * damp) * dt; return [x + s * dt, s]; };
    [at.x, at.vx] = spring(at.x, at.vx, to.x, 300, 25);
    [at.y, at.vy] = spring(at.y, at.vy, to.y, 300, 25);
    [at.r, at.vr] = spring(at.r, at.vr, over ? RADIUS : 0, 120, 20);
    g.clearRect(0, 0, out.width, out.height);
    const radius = Math.max(0, at.r);
    if (!over && radius < 1) return mask(NONE);
    mask(`radial-gradient(circle ${Math.max(0.1, radius).toFixed(1)}px at ${(at.x - MARGIN + offX).toFixed(1)}px ${(at.y - MARGIN + offY).toFixed(1)}px, transparent 98%, #000)`);
    const reach = radius * 1.5;
    for (let y = Math.max(0, Math.floor((at.y - reach) / dot)); y < Math.min(rows, (at.y + reach) / dot); y++)
      for (let x = Math.max(0, Math.floor((at.x - reach) / dot)); x < Math.min(cols, (at.x + reach) / dot); x++) {
        const d = Math.hypot(x * dot + dot / 2 - at.x, y * dot + dot / 2 - at.y) / radius;
        const cell = y * cols + x;
        g.fillStyle = blue[cell] || blue[cell - 2] || blue[cell + 2] || blue[cell - 2 * cols] || blue[cell + 2 * cols] ? ways[1] : ways[0];
        const here = ink[cell] / 255, limit = BAYER[(y % 8) * 8 + (x % 8)];
        if (d <= 1) { if (here * (0.5 + 0.45 * d * d) > limit) g.fillRect(x * dot, y * dot, dot - 0.5, dot - 0.5); }
        else if (d < 1.5 && here < 0.5) { // ragged edge: a few dots knocked loose around the letters
          const near = Math.max(ink[y * cols + x - 2] ?? 0, ink[y * cols + x + 2] ?? 0, ink[(y - 2) * cols + x] ?? 0, ink[(y + 2) * cols + x] ?? 0) / 255;
          if (near * (1.5 - d) * 0.5 > limit) g.fillRect(x * dot, y * dot, dot - 0.5, dot - 0.5);
        }
      }
    raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    ways = [getComputedStyle(el.querySelector("h1")).color, getComputedStyle(el.querySelector("em")).color];
    if (!known) read();
  };
  const cross = () => {
    if (over || stopped || !near || document.hidden || player.open) return;
    wake();
    pass1 = last = performance.now(); over = true;
    Object.assign(at, { x: MARGIN, y: out.clientHeight * 0.78, vx: 0, vy: 0, r: 0, vr: 0 });
    if (!raf) raf = requestAnimationFrame(frame);
  };
  document.fonts.ready.then(() => { setTimeout(cross, 700); setInterval(cross, 9000); });

  el.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (pass1) pass1 = 0;
    const area = el.getBoundingClientRect();
    to.x = e.clientX - area.left + MARGIN; to.y = e.clientY - area.top + MARGIN;
    if (!over) {
      over = true;
      wake();
      if (at.r < 1) { Object.assign(at, { x: to.x, y: to.y, vx: 0, vy: 0, r: 0, vr: 0 }); }
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }, { passive: true });
  el.addEventListener("pointerleave", () => { over = false; }, { passive: true });
  mask(NONE);
  let wait = 0;
  const plan = () => { clearTimeout(wait); wait = setTimeout(() => { if (!known) read(); }, 300); };
  document.fonts.ready.then(() => { known = false; plan(); });
  new ResizeObserver(() => { known = false; over ? read() : plan(); }).observe(el);
})();
