// Hero network: real projects, tools and credentials as nodes, linked only where they are actually connected.
// Canvas 2D, no dependencies. Hover traces links near the cursor; a click sends a ping outward through the graph.

type Layer = 0 | 0.5 | 1;
interface Node { id: string; label: string; layer: Layer; ang: number; rf: number; hub?: boolean; href?: 'smb' | 'il';
  bx: number; by: number; x: number; y: number; ph: number; litAt: number; r: number }
interface Edge { a: Node; b: Node; litAt: number; litEnd: number }
interface Packet { e: Edge; fwd: boolean; t0: number; dur: number; faint: boolean }

const canvas = document.querySelector<HTMLCanvasElement>('[data-net]');
const hero = document.querySelector<HTMLElement>('.hero');
const portrait = document.querySelector<HTMLElement>('[data-portrait]');

if (canvas && hero && portrait) {
  const ctx = canvas.getContext('2d')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hrefs = { smb: canvas.dataset.smb ?? '#', il: canvas.dataset.il ?? '#' };

  // angle: degrees, 0 = right, 90 = down. rf: distance factor from the portrait (0..1).
  const mk = (id: string, label: string, layer: Layer, ang: number, rf: number, extra: Partial<Node> = {}): Node =>
    ({ id, label, layer, ang, rf, bx: 0, by: 0, x: 0, y: 0, ph: Math.random() * 6.28, litAt: -1e9, r: 4.5, ...extra });
  const me = mk('me', 'Adrian', 0.5, 0, 0, { r: 0 });
  const N: Record<string, Node> = {
    me,
    smb: mk('smb', 'SMB IT Lab', 0, 203, 0.68, { hub: true, href: 'smb', r: 8 }),
    il: mk('il', 'iLicense', 1, -22, 0.68, { hub: true, href: 'il', r: 8 }),
    win: mk('win', 'Windows Server', 0, 252, 0.98),
    ad: mk('ad', 'Active Directory', 0, 222, 1),
    gpo: mk('gpo', 'Group Policy', 0, 192, 0.98),
    dns: mk('dns', 'DNS', 0, 166, 0.92),
    ps: mk('ps', 'PowerShell', 0, 133, 0.95),
    vbox: mk('vbox', 'VirtualBox', 0, 150, 1),
    tesda: mk('tesda', 'TESDA NC II', 0, 228, 0.7),
    cisco: mk('cisco', 'Cisco hardware', 0, 160, 0.62),
    unity: mk('unity', 'Unity 6', 1, -45, 1),
    cs: mk('cs', 'C#', 1, -68, 0.8),
    blender: mk('blender', 'Blender', 1, -6, 1),
    android: mk('android', 'Android', 1, 14, 1),
    sqlite: mk('sqlite', 'SQLite', 1, 36, 1),
    firebase: mk('firebase', 'Firebase', 1, 56, 1),
    web: mk('web', 'HTML, CSS, JS', 1, -100, 0.72),
  };
  const nodes = Object.values(N);
  const pairs: [string, string][] = [
    ['me', 'smb'], ['me', 'il'], ['me', 'tesda'], ['me', 'cisco'], ['me', 'web'],
    ['smb', 'win'], ['smb', 'ad'], ['smb', 'gpo'], ['smb', 'dns'], ['smb', 'ps'], ['smb', 'vbox'],
    ['win', 'ad'], ['ad', 'gpo'], ['ad', 'dns'],
    ['il', 'unity'], ['il', 'android'], ['il', 'sqlite'], ['il', 'firebase'], ['il', 'blender'],
    ['unity', 'cs'], ['sqlite', 'firebase'],
  ];
  const edges: Edge[] = pairs.map(([a, b]) => ({ a: N[a], b: N[b], litAt: -1e9, litEnd: -1e9 }));
  const adj = new Map<Node, { n: Node; e: Edge }[]>(nodes.map((n) => [n, []]));
  edges.forEach((e) => { adj.get(e.a)!.push({ n: e.b, e }); adj.get(e.b)!.push({ n: e.a, e }); });

  const rgb = (l: Layer) => (l === 0 ? '123,135,148' : l === 1 ? '0,85,255' : document.documentElement.dataset.theme === 'light' ? '18,23,32' : '236,238,241');
  const light = () => document.documentElement.dataset.theme === 'light';
  const tint = (l: Layer) => (l === 0 ? (light() ? '#4a5666' : '#a3aebb') : l === 1 ? (light() ? '#0047d6' : '#78a0ff') : (light() ? '#121720' : '#eceef1'));

  let W = 0, H = 0, hx = 0, hy = 0, ring = 90, mobile = false;
  let mix = 0.5;
  try { const v = sessionStorage.getItem('mix'); if (v !== null) mix = Math.min(1, Math.max(0, +v)); } catch {}
  document.addEventListener('mix', (e) => { mix = (e as CustomEvent<number>).detail; if (!running) draw(performance.now()); });
  const emph = (l: number) => 1 - Math.max(0, Math.abs(mix - l) - 0.5) * 2;

  const layout = () => {
    const hr = hero.getBoundingClientRect(), pr = portrait.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = hr.width; H = hr.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mobile = W <= 720;
    hx = pr.left - hr.left + pr.width / 2;
    hy = pr.top - hr.top + pr.height * (mobile ? 0.42 : 0.36);
    ring = pr.width * (mobile ? 0.3 : 0.27);
    let rxL: number, rxR: number, ryU: number, ryD: number;
    if (mobile) {
      rxL = rxR = Math.min(W / 2 - 22, 175);
      ryU = Math.max(60, hy - 84); ryD = Math.max(60, pr.bottom - hr.top + 26 - hy);
    } else {
      rxL = Math.max(140, Math.min(hx - W * 0.52, 340));
      rxR = Math.max(140, Math.min(W - 80 - hx, 400));
      ryU = Math.max(120, Math.min(hy - 96, 330));
      ryD = Math.max(120, Math.min(H - hy - 36, 190));
    }
    nodes.forEach((n) => {
      const c = Math.cos((n.ang * Math.PI) / 180), s = Math.sin((n.ang * Math.PI) / 180);
      n.bx = hx + c * n.rf * (c < 0 ? rxL : rxR);
      n.by = hy + s * n.rf * (s < 0 ? ryU : ryD);
      // Keep nodes out from behind the head and shoulders (the portrait paints above the canvas)
      if (!mobile && n !== me) {
        const side = n.layer === 0 ? -1 : n.layer === 1 ? 1 : Math.sign(n.bx - hx) || 1;
        const clear = pr.width * 0.4;
        if (Math.abs(n.bx - hx) < clear && n.by > hy + ring * 0.7) n.bx = hx + side * clear;
      }
      if (!n.x && !n.y) { n.x = n.bx; n.y = n.by; }
    });
    me.bx = me.x = hx; me.by = me.y = hy;
  };

  // Pointer state
  let mx = -999, my = -999, over = false, hover: Node | null = null;
  const local = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const nearest = (x: number, y: number, max = Infinity) => {
    let best: Node | null = null, bd = max;
    for (const n of nodes) { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } }
    return best;
  };
  const skip = 'a,button,input,label,select,.hero-intro,.hero-name,.hero-role,.hero-foot,.hero-links';
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    [mx, my] = local(e); over = true;
    hover = nearest(mx, my, 38);
    if (hover === me) hover = null;
    canvas.style.cursor = hover?.href ? 'pointer' : 'crosshair';
    if (!running) draw(performance.now());
  });
  hero.addEventListener('pointerleave', () => { over = false; hover = null; mx = my = -999; if (!running) draw(performance.now()); });
  let down: [number, number] | null = null;
  hero.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  hero.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null;
    if (moved > 6 || (e.target as HTMLElement).closest(skip)) return;
    const [x, y] = local(e);
    const target = nearest(x, y, 38) ?? nearest(x, y)!;
    ping(x, y, target === me && Math.hypot(x - hx, y - hy) > ring * 1.6 ? nearest(x, y)! : target);
    document.querySelector('.net-hint')?.setAttribute('data-done', '');
    if (target.href && Math.hypot(target.x - x, target.y - y) < 38) setTimeout(() => { location.href = hrefs[target.href!]; }, reduce ? 0 : 700);
  });

  // Pings and packets
  const pings: { x: number; y: number; t: number }[] = [];
  const packets: Packet[] = [];
  const ping = (x: number, y: number, from: Node) => {
    const now = performance.now();
    pings.push({ x, y, t: now });
    const depth = new Map<Node, number>([[from, 0]]); const q = [from];
    while (q.length) {
      const u = q.shift()!;
      for (const { n, e } of adj.get(u)!) {
        if (depth.has(n)) continue;
        depth.set(n, depth.get(u)! + 1); q.push(n);
        const t0 = now + 90 + depth.get(u)! * 300;
        packets.push({ e, fwd: e.a === u, t0, dur: 300, faint: false });
        e.litAt = t0; e.litEnd = t0 + 300;
      }
    }
    depth.forEach((d, n) => { n.litAt = now + 90 + d * 300; });
    if (!running) start();
  };

  // Drawing
  const font = (px: number) => `560 ${px}px "Archivo Variable", Archivo, "Helvetica Neue", Arial, sans-serif`;
  const segDist = (px: number, py: number, a: Node, b: Node) => {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2));
    return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
  };
  const edgeEnd = (n: Node, o: Node) => {
    if (n !== me) return [n.x, n.y] as const;
    const a = Math.atan2(o.y - me.y, o.x - me.x); return [me.x + Math.cos(a) * ring, me.y + Math.sin(a) * ring] as const;
  };

  const update = (now: number) => {
    for (const n of nodes) {
      if (n === me) continue;
      let tx = n.bx + (reduce ? 0 : Math.sin(now * 0.00045 + n.ph) * 5), ty = n.by + (reduce ? 0 : Math.cos(now * 0.0004 + n.ph) * 4);
      if (over) { const d = Math.hypot(mx - n.bx, my - n.by); if (d < 170 && d > 1) { const f = 1 - d / 170; tx += ((mx - n.bx) / d) * f * 16; ty += ((my - n.by) / d) * f * 16; } }
      n.x += (tx - n.x) * 0.12; n.y += (ty - n.y) * 0.12;
    }
  };

  const draw = (now: number) => {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    // edges
    for (const e of edges) {
      const sc = 0.3 + 0.7 * Math.min(e.a === me ? 1 : emph(e.a.layer), e.b === me ? 1 : emph(e.b.layer));
      const near = over ? Math.max(0, 1 - segDist(mx, my, e.a, e.b) / 120) : 0;
      const lit = now < e.litAt ? 0 : now < e.litEnd ? (now - e.litAt) / 300 : Math.max(0, 1 - (now - e.litEnd) / 800);
      const al = Math.min(1, (0.17 + near * 0.55 + lit * 0.7) * sc);
      const [x1, y1] = edgeEnd(e.a, e.b), [x2, y2] = edgeEnd(e.b, e.a);
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, `rgba(${rgb(e.a === me ? e.b.layer : e.a.layer)},${al})`); g.addColorStop(1, `rgba(${rgb(e.b === me ? e.a.layer : e.b.layer)},${al})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1 + near + lit;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    // packets
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i], t = (now - p.t0) / p.dur;
      if (t > 1) { packets.splice(i, 1); continue; }
      if (t < 0) continue;
      const [x1, y1] = edgeEnd(p.e.a, p.e.b), [x2, y2] = edgeEnd(p.e.b, p.e.a);
      const k = p.fwd ? t : 1 - t, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k;
      ctx.fillStyle = light() ? '#0047d6' : p.faint ? 'rgba(200,220,255,.55)' : '#cfe0ff'; ctx.shadowColor = '#78a0ff'; ctx.shadowBlur = p.faint ? 4 : 10;
      ctx.fillRect(x - 2.5, y - 2.5, 5, 5); ctx.shadowBlur = 0;
    }
    // portrait ring
    const ringLit = Math.max(0, 1 - (now - me.litAt) / 900);
    ctx.save(); ctx.translate(me.x, me.y); ctx.rotate(reduce ? 0 : now * 0.00006);
    ctx.strokeStyle = `rgba(${light() ? '40,70,130' : '190,210,245'},${0.28 + ringLit * 0.6})`; ctx.lineWidth = 1; ctx.setLineDash([2, 7]);
    ctx.beginPath(); ctx.arc(0, 0, ring, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(ring - 6, 0); ctx.lineTo(ring + 6, 0); ctx.stroke(); }
    ctx.restore();
    // nodes and labels
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    for (const n of nodes) {
      if (n === me) continue;
      const sc = 0.35 + 0.65 * emph(n.layer);
      const lit = now < n.litAt ? 0 : Math.max(0, 1 - (now - n.litAt) / 1000);
      const hv = n === hover ? 1 : over ? Math.max(0, 1 - Math.hypot(mx - n.x, my - n.y) / 130) : 0;
      const k = Math.max(lit, hv);
      const r = n.r * (1 + k * 0.35);
      ctx.save(); ctx.translate(n.x, n.y);
      ctx.shadowColor = `rgba(${rgb(n.layer)},1)`; ctx.shadowBlur = k * 18;
      ctx.fillStyle = `rgba(${rgb(n.layer)},${Math.min(1, (n.hub ? 0.95 : 0.7 + k * 0.3) * sc + k * 0.2)})`;
      ctx.beginPath(); ctx.moveTo(-r * 0.55, -r); ctx.lineTo(r, -r); ctx.lineTo(r * 0.55, r); ctx.lineTo(-r, r); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (n.hub) { ctx.strokeStyle = `rgba(${rgb(n.layer)},${0.5 * sc})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(n.x, n.y, r + 6 + k * 3, 0, 6.2832); ctx.stroke(); }
      if (mobile && !n.hub && k < 0.3) continue;
      const px = mobile ? 11 : n.hub ? 14.5 : 13;
      ctx.font = font(px);
      const text = n.label + (n.href ? '  \u2197' : '');
      const ly = n.y + r + px + 4;
      ctx.lineWidth = 4; ctx.strokeStyle = light() ? 'rgba(244,246,249,.92)' : 'rgba(15,17,20,.92)'; ctx.strokeText(text, n.x, ly);
      ctx.globalAlpha = Math.min(1, (n.hub ? 1 : 0.8) * sc + k * 0.4); ctx.fillStyle = tint(n.layer); ctx.fillText(text, n.x, ly); ctx.globalAlpha = 1;
    }
    // pings
    for (let i = pings.length - 1; i >= 0; i--) {
      const p = pings[i], r = Math.max(0, (now - p.t) * 0.6);
      if (r > 780) { pings.splice(i, 1); continue; }
      const a = 1 - r / 780;
      ctx.strokeStyle = `rgba(${light() ? '0,71,214' : '160,195,255'},${a * 0.65})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = `rgba(${light() ? '0,71,214' : '160,195,255'},${a * 0.25})`; ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.7, 0, 6.2832); ctx.stroke();
    }
    // probe ring at the cursor
    if (over && !mobile) { ctx.strokeStyle = light() ? 'rgba(40,70,130,.4)' : 'rgba(190,210,245,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mx, my, hover ? 16 : 9, 0, 6.2832); ctx.stroke(); }
  };

  // Loop control
  let running = false, raf = 0, last = 0, visible = true, nextAmbient = 0;
  const frame = (now: number) => {
    if (!running) return;
    update(now);
    if (!reduce && now > nextAmbient) {
      nextAmbient = now + 1500 + Math.random() * 1400;
      const e = edges[Math.floor(Math.random() * edges.length)];
      packets.push({ e, fwd: Math.random() > 0.5, t0: now, dur: 1000, faint: true });
    }
    draw(now); last = now;
    const busy = !reduce || pings.length || packets.length;
    if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame); else running = false;
  };
  function start() { if (running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(frame); }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); else cancelAnimationFrame(raf), (running = false); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  new ResizeObserver(() => { layout(); if (!running) draw(performance.now()); }).observe(hero);
  layout(); draw(performance.now());
  document.fonts?.ready.then(() => { if (!running) draw(performance.now()); });
  start();
}
