document.getElementById("year").textContent = new Date().getFullYear();

// Mark the nav link for the section in view.
const links = [...document.querySelectorAll("nav a")];
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const link = links.find((a) => a.hash === "#" + e.target.id);
    if (!link) continue;
    if (e.isIntersecting) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
}, { rootMargin: "-45% 0px -54% 0px" });
document.querySelectorAll("main > section").forEach((s) => spy.observe(s));

// Decorative 2D wave equation on a small grid, drawn as dots.
(() => {
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const button = document.getElementById("pause");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const N = 48;
  let now = new Float32Array(N * N);
  let before = new Float32Array(N * N);
  let size = 0, frame = 0, ticks = 0, visible = true, paused = reduced.matches;

  function drop(x, y, strength = 3) {
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const cx = x + i, cy = y + j;
      if (cx > 0 && cy > 0 && cx < N - 1 && cy < N - 1)
        now[cy * N + cx] += strength * Math.exp(-(i * i + j * j) / 2);
    }
  }
  function step() {
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const k = y * N + x;
      before[k] = ((now[k - 1] + now[k + 1] + now[k - N] + now[k + N]) / 2 - before[k]) * 0.985;
    }
    [now, before] = [before, now];
  }
  function draw() {
    const gap = size / N;
    ctx.clearRect(0, 0, size, size);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = Math.max(-1, Math.min(1, now[y * N + x]));
      ctx.fillStyle = v > 0 ? "#a93119" : "#1d1a2b";
      ctx.globalAlpha = 0.3 + Math.abs(v) * 0.7;
      ctx.beginPath();
      ctx.arc((x + 0.5) * gap, (y + 0.5) * gap, gap * (0.12 + Math.abs(v) * 0.36), 0, 7);
      ctx.fill();
    }
  }
  function loop() {
    frame = 0;
    if (paused || !visible) return;
    if (++ticks % 90 === 0) drop(4 + Math.random() * (N - 8) | 0, 4 + Math.random() * (N - 8) | 0);
    step();
    draw();
    frame = requestAnimationFrame(loop);
  }
  const run = () => { if (!frame) frame = requestAnimationFrame(loop); };
  const label = () => { button.textContent = paused ? "Play" : "Pause"; };

  new ResizeObserver(() => {
    size = canvas.clientWidth;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); }).observe(canvas);

  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    drop((e.clientX - r.left) / r.width * N | 0, (e.clientY - r.top) / r.height * N | 0, 5);
    if (paused) { for (let i = 0; i < 12; i++) step(); draw(); }
  });
  button.hidden = false;
  button.addEventListener("click", () => { paused = !paused; label(); run(); });

  drop(16, 18, 6);
  drop(32, 30, -5);
  for (let i = 0; i < 16; i++) step();
  label();
  run();
})();
