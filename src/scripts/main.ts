// Small, dependency-free behaviour: header, menu, Interlock control, reveal, copy-to-clipboard.
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header state
const header = document.querySelector<HTMLElement>('[data-header]');
const onScroll = () => header?.toggleAttribute('data-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Mobile menu
const menu = document.querySelector<HTMLButtonElement>('[data-menu]');
const nav = document.querySelector<HTMLElement>('[data-nav]');
const setMenu = (open: boolean) => {
  menu?.setAttribute('aria-expanded', String(open));
  nav?.toggleAttribute('data-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
};
menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });

// Interlock: 0 = infrastructure, 0.5 = both, 1 = software
const inputs = $<HTMLInputElement>('[data-mix-input]');
if (inputs.length) {
  const weighted = $('[data-a]');
  const greys = $<SVGGElement>('.hero-mark .mk-grey');
  const blues = $<SVGGElement>('.hero-mark .mk-blue');
  const minis = $<SVGGElement>('.mini .mk-grey, .mini .mk-blue');
  const states = $('[data-mix-state]');
  const emphasis = (a: number, m: number) => 1 - Math.max(0, Math.abs(m - a) - 0.5) * 2;
  let m = 0.5;
  try { const saved = sessionStorage.getItem('mix'); if (saved !== null) m = Math.min(1, Math.max(0, +saved)); } catch {}

  const label = (v: number) => v < 0.25 ? 'Infrastructure first' : v > 0.75 ? 'Software first' : 'Both layers equally';
  const apply = (v: number) => {
    m = v;
    const s = (v - 0.5) * 2; // -1..1
    const toSoft = Math.max(0, s), toInfra = Math.max(0, -s);
    greys.forEach((g) => { g.style.transform = `translateX(${-toSoft * 90 + toInfra * 24}px)`; g.style.opacity = String(0.2 + 0.8 * (1 - toSoft)); });
    blues.forEach((g) => { g.style.transform = `translateX(${toInfra * 90 - toSoft * 24}px)`; g.style.opacity = String(0.2 + 0.8 * (1 - toInfra)); });
    minis.forEach((g) => { g.style.opacity = String(g.classList.contains('mk-grey') ? 0.35 + 0.65 * (1 - toSoft) : 0.35 + 0.65 * (1 - toInfra)); });
    weighted.forEach((el) => { el.style.opacity = String(0.34 + 0.66 * emphasis(parseFloat(el.dataset.a ?? '0.5'), v)); });
    inputs.forEach((i) => { i.value = String(v); i.setAttribute('aria-valuetext', label(v)); });
    states.forEach((el) => { el.textContent = v === 0.5 ? 'Drag the mark or this slider to weight the page.' : `${label(v)}. The page below follows.`; });
    try { sessionStorage.setItem('mix', String(v)); } catch {}
  };
  apply(m);
  inputs.forEach((i) => i.addEventListener('input', () => apply(+i.value)));

  // Drag the monogram itself
  const art = document.querySelector<HTMLElement>('[data-mix-drag]');
  if (art) {
    let startX = 0, startM = 0.5, active = false;
    const hero = art.parentElement!;
    hero.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('a,button,input,label')) return;
      active = true; startX = e.clientX; startM = m; hero.setPointerCapture(e.pointerId);
    });
    hero.addEventListener('pointermove', (e) => { if (active) apply(Math.min(1, Math.max(0, startM + (e.clientX - startX) / (hero.clientWidth * 0.45)))); });
    const end = (e: PointerEvent) => {
      if (!active) return; active = false;
      try { hero.releasePointerCapture(e.pointerId); } catch {}
      const snap = [0, 0.5, 1].find((p) => Math.abs(p - m) < 0.08); if (snap !== undefined) apply(snap);
    };
    hero.addEventListener('pointerup', end); hero.addEventListener('pointercancel', end);
  }

  // Dock appears once the hero control has scrolled away
  const dock = document.querySelector<HTMLElement>('[data-dock]');
  const hero = document.querySelector('.hero');
  if (dock && hero) new IntersectionObserver(([en]) => dock.toggleAttribute('data-show', !en.isIntersecting), { threshold: 0.05 }).observe(hero);
}

// Reveal images once
const reveals = $('.reveal');
if (reveals.length && 'IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  reveals.forEach((r) => io.observe(r));
} else reveals.forEach((r) => r.classList.add('is-in'));

// Copy email
$<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  const live = document.querySelector<HTMLElement>('[data-copy-live]');
  const text = btn.dataset.copy ?? '';
  const idle = btn.textContent;
  btn.addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch {} ta.remove();
    }
    btn.dataset.state = ok ? 'done' : 'fail';
    btn.textContent = ok ? 'Copied' : 'Copy failed, use the link';
    if (live) live.textContent = ok ? 'Email address copied to clipboard' : 'Could not copy. Use the email link instead.';
    setTimeout(() => { btn.textContent = idle; delete btn.dataset.state; }, 2200);
  });
});

// Offline-first demonstration on the iLicense page
const sync = document.querySelector<HTMLElement>('[data-sync]');
if (sync) {
  const toggle = sync.querySelector<HTMLButtonElement>('[data-sync-toggle]')!;
  const add = sync.querySelector<HTMLButtonElement>('[data-sync-add]')!;
  const queue = sync.querySelector<HTMLElement>('[data-sync-queue]')!;
  const log = sync.querySelector<HTMLElement>('[data-sync-log]')!;
  const pipe = sync.querySelector<HTMLElement>('[data-pipe-cloud]')!;
  const dev = sync.querySelector<HTMLElement>('[data-node-device]')!;
  const cloud = sync.querySelector<HTMLElement>('[data-node-cloud]')!;
  const dash = sync.querySelector<HTMLElement>('[data-node-dash]')!;
  let offline = false, n = 0, pending: string[] = [], synced = 0;
  const render = () => {
    queue.replaceChildren(...pending.map((p) => Object.assign(document.createElement('span'), { textContent: p })));
    pipe.toggleAttribute('data-down', offline);
    toggle.setAttribute('aria-pressed', String(offline));
    toggle.textContent = offline ? 'Connection: offline' : 'Connection: online';
    cloud.style.opacity = offline ? '0.45' : '1'; dash.style.opacity = offline ? '0.45' : '1';
  };
  const flush = () => {
    if (!pending.length) return;
    synced += pending.length; const c = pending.length; pending = []; cloud.toggleAttribute('data-hot', true);
    log.textContent = `Back online. ${c} saved ${c === 1 ? 'record' : 'records'} sent to Firebase. ${synced} synced in total.`;
    setTimeout(() => cloud.removeAttribute('data-hot'), 900); render();
  };
  toggle.addEventListener('click', () => { offline = !offline; if (!offline) flush(); else log.textContent = 'Offline. The game keeps working and saves to the device.'; render(); });
  add.addEventListener('click', () => {
    n += 1; dev.toggleAttribute('data-hot', true); setTimeout(() => dev.removeAttribute('data-hot'), 600);
    if (offline) { pending.push(`lesson ${n}`); log.textContent = `Lesson ${n} saved to SQLite on the device. ${pending.length} waiting to sync.`; }
    else { synced += 1; log.textContent = `Lesson ${n} saved to the device and sent straight to Firebase.`; }
    render();
  });
  render();
}
