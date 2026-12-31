// Site-wide network: drifting nodes, pointer links, click pulses, colour per section
const root = document.documentElement;
// Phones and reduced motion get one static frame to protect load time and battery
const still = matchMedia('(prefers-reduced-motion: reduce), (max-width: 760px)').matches;
const aurora = document.createElement('div');
aurora.className = 'aurora';
aurora.innerHTML = '<i></i><i></i><i></i>';
const cv = document.createElement('canvas');
cv.className = 'fabric';
aurora.setAttribute('aria-hidden', 'true');
cv.setAttribute('aria-hidden', 'true');
document.body.prepend(aurora, cv);
const ctx = cv.getContext('2d')!;
type N = { x: number; y: number; vx: number; vy: number };
let W = 0, H = 0, nodes: N[] = [], last = 0;
const mouse = { x: -999, y: -999 };
const pulses: { x: number; y: number; t: number }[] = [];
const size = () => {
  const d = Math.min(devicePixelRatio, 1.5);
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.min(70, Math.round((W * H) / 18000));
  nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3 }));
};
const draw = (now: number) => {
  if (!still) requestAnimationFrame(draw);
  if (now - last < 32 && !still) return;
  last = now;
  const light = root.dataset.theme === 'light';
  const hue = Number(getComputedStyle(aurora).getPropertyValue('--hue')) || 220;
  const ink = (a: number) => `hsl(${hue} 90% ${light ? 38 : 70}% / ${a})`;
  ctx.clearRect(0, 0, W, H);
  const line = (a: { x: number; y: number }, b: { x: number; y: number }, o: number) => {
    ctx.strokeStyle = ink(o); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  nodes.forEach((p, i) => {
    p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
    for (let j = i + 1; j < nodes.length; j++) {
      const q = nodes[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 130) line(p, q, (1 - d / 130) * 0.28);
    }
    const m = Math.hypot(p.x - mouse.x, p.y - mouse.y);
    if (m < 190) line(p, mouse, (1 - m / 190) * 0.8);
    const hit = pulses.some((u) => Math.abs(Math.hypot(p.x - u.x, p.y - u.y) - (now - u.t) * 0.5) < 26);
    ctx.fillStyle = ink(hit ? 1 : 0.55);
    const s = hit ? 7 : 3;
    ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
  });
  while (pulses.length && now - pulses[0].t > 1400) pulses.shift();
};
addEventListener('resize', () => { size(); if (still) requestAnimationFrame(draw); });
addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
addEventListener('pointerdown', (e) => { if (!still) pulses.push({ x: e.clientX, y: e.clientY, t: performance.now() }); });
const start = () => setTimeout(() => { size(); requestAnimationFrame(draw); }, still ? 1200 : 200);
if (document.readyState === 'complete') start(); else addEventListener('load', start);

// Route map: the page's sections as a network path, which also sets the colour grade
const stops: [string, string, number][] = [['main > :first-child', 'Top', 220], ['#work', 'Work', 228], ['#toolkit', 'Tools', 195], ['#background', 'Background', 252], ['#credentials', 'Credentials', 210], ['footer', 'Contact', 232]];
const rail = document.createElement('nav');
rail.className = 'route';
rail.setAttribute('aria-label', 'Page sections');
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  const i = Number((e.target as HTMLElement).dataset.stop);
  root.style.setProperty('--hue', String(stops[i][2]));
  [...rail.children].forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('done', k < i); });
}), { rootMargin: '-45% 0px -50% 0px' });
stops.forEach(([sel, label], i) => {
  const el = document.querySelector<HTMLElement>(sel);
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `<span>${label}</span>`;
  b.addEventListener('click', () => el?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }));
  rail.append(b);
  if (el) { el.dataset.stop = String(i); seen.observe(el); }
});
document.body.append(rail);
