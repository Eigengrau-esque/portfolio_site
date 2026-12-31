import './fabric';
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
  const setBtns = $<HTMLButtonElement>('[data-mix-set]');
  const roleEl = document.querySelector<HTMLElement>('[data-role]');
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
    document.dispatchEvent(new CustomEvent('mix', { detail: v }));
    const portrait = document.querySelector<HTMLElement>('.hero');
    if (portrait) {
      portrait.style.setProperty('--tint', v < 0.5 ? '#7b8794' : '#0055ff');
      portrait.style.setProperty('--tint-o', String(Math.abs(s) * (v < 0.5 ? 0.35 : 0.65)));
    }
    weighted.forEach((el) => { el.style.opacity = String(0.45 + 0.55 * emphasis(parseFloat(el.dataset.a ?? '0.5'), v)); });
    inputs.forEach((i) => { i.value = String(v); i.setAttribute('aria-valuetext', label(v)); });
    setBtns.forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(+(b.dataset.mixSet ?? '0.5') - v) < 0.13)));
    if (roleEl) {
      const txt = v < 0.25 ? 'IT infrastructure and Windows Server' : v > 0.75 ? 'Software, Unity and Android' : (roleEl.dataset.roleBoth ?? '');
      if (roleEl.textContent !== txt) { roleEl.textContent = txt; roleEl.classList.remove('role-in'); void roleEl.offsetWidth; if (!reduce) roleEl.classList.add('role-in'); }
    }
    states.forEach((el) => { el.textContent = v === 0.5 ? 'Drag across the hero, move this slider, or use the Infra / Both / Soft switch. The [ and ] keys work too.' : `${label(v)}. The page below follows.`; });
    try { sessionStorage.setItem('mix', String(v)); } catch {}
  };
  apply(m);
  inputs.forEach((i) => i.addEventListener('input', () => apply(+i.value)));
  setBtns.forEach((b) => b.addEventListener('click', () => apply(+(b.dataset.mixSet ?? '0.5'))));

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

  // Keyboard shortcuts: [ and ] weight the page
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.('input,textarea,select,[contenteditable]')) return;
    if (e.key === '[') apply(Math.max(0, Math.round((m - 0.25) * 4) / 4));
    if (e.key === ']') apply(Math.min(1, Math.round((m + 0.25) * 4) / 4));
  });

}

// Pointer depth in the hero (mouse only, never with reduced motion)
const heroEl = document.querySelector<HTMLElement>('.hero');
if (heroEl && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let raf = 0;
  heroEl.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--px', String(((e.clientX - r.left) / r.width - 0.5) * 2));
      heroEl.style.setProperty('--py', String(((e.clientY - r.top) / r.height - 0.5) * 2));
    });
  });
  const portraitEl = heroEl.querySelector<HTMLElement>('.hero-portrait');
  heroEl.addEventListener('pointermove', (e) => {
    if (!portraitEl || e.pointerType !== 'mouse') return;
    const r = portraitEl.getBoundingClientRect();
    portraitEl.style.setProperty('--mx', `${e.clientX - r.left}px`);
    portraitEl.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
  const nameParts = $<HTMLElement>('.hero-name i', heroEl);
  heroEl.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    nameParts.forEach((n) => { const r = n.getBoundingClientRect(); n.style.setProperty('--tx', `${e.clientX - r.left}px`); n.style.setProperty('--ty', `${e.clientY - r.top}px`); });
  });
  heroEl.addEventListener('pointerleave', () => nameParts.forEach((n) => { n.style.removeProperty('--tx'); n.style.removeProperty('--ty'); }));
  heroEl.addEventListener('pointerleave', () => { portraitEl?.style.setProperty('--mx', '-40%'); portraitEl?.style.setProperty('--my', '-40%'); });
  heroEl.addEventListener('pointerleave', () => { heroEl.style.setProperty('--px', '0'); heroEl.style.setProperty('--py', '0'); });
}

// Header: sliding indicator that follows hover and focus and rests on the current section
const ind = document.querySelector<HTMLElement>('[data-nav-ind]');
const navLinks = $<HTMLAnchorElement>('a', nav ?? document.body).filter((a) => a.closest('[data-nav]'));
if (ind && nav && navLinks.length) {
  let current: HTMLAnchorElement | null = null;
  const place = (a: HTMLAnchorElement | null) => {
    if (!a || getComputedStyle(nav).position === 'fixed') { ind.removeAttribute('data-on'); return; }
    ind.style.width = `${a.offsetWidth}px`;
    ind.style.height = `${a.offsetHeight}px`;
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
    ind.style.top = `${a.offsetTop}px`;
    ind.setAttribute('data-on', '');
  };
  navLinks.forEach((a) => {
    a.addEventListener('pointerenter', () => place(a)); a.addEventListener('focus', () => place(a));
  });
  nav.addEventListener('pointerleave', () => place(current));
  nav.addEventListener('focusout', () => place(current));
  const ids = navLinks.map((a) => a.hash.slice(1)).filter(Boolean);
  const secs = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  if (secs.length) {
    const spy = new IntersectionObserver((list) => list.forEach((en) => {
      if (!en.isIntersecting) return;
      current = navLinks.find((a) => a.hash === `#${en.target.id}`) ?? null;
      navLinks.forEach((a) => a === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
      place(current);
    }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((x) => spy.observe(x));
  }
  addEventListener('resize', () => place(current));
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

// Rim light: highlight on borders follows the pointer
document.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-rim]');
  if (!el) return;
  // The tile and its panel each get their own highlight
  for (let n: HTMLElement | null = el; n; n = n.parentElement?.closest<HTMLElement>('[data-rim]') ?? null) {
    const r = n.getBoundingClientRect(); n.style.setProperty('--rx', `${e.clientX - r.left}px`); n.style.setProperty('--ry', `${e.clientY - r.top}px`);
  }
}, { passive: true });
document.addEventListener('pointerout', (e) => {
  const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-rim]');
  if (el && !el.contains(e.relatedTarget as Node | null)) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); }
});



// Scroll trace: a thin line down the left edge that fills as you read and lights a node per section
const trace = document.querySelector<HTMLElement>('[data-trace]');
const traceIds = ['work', 'toolkit', 'background', 'credentials', 'contact'];
const traceSecs = traceIds.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
if (trace && traceSecs.length === traceIds.length) {
  const dots = traceIds.map(() => { const d = document.createElement('b'); trace.append(d); return d; });
  const fill = trace.querySelector<HTMLElement>('.trace-fill')!;
  const upd = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    fill.style.transform = `scaleY(${p})`;
    traceSecs.forEach((sec, i) => {
      dots[i].style.top = `${(sec.offsetTop / (max + innerHeight)) * 100}%`;
      dots[i].toggleAttribute('data-on', scrollY + innerHeight * 0.5 >= sec.offsetTop);
    });
    trace.toggleAttribute('data-show', scrollY > innerHeight * 0.6);
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
}

// Magnetic buttons: they lean toward the pointer when it is close
if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  $<HTMLElement>('.cap-cta, .cta').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 8}px ${((e.clientY - r.top) / r.height - 0.5) * 6}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });
}

import './network';

// Theme toggle
document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
});
// Lucban clock
const clock = document.querySelector('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 1000);
}

// Patch panel: draw cables between tools and the projects that use them
const patch = document.querySelector<HTMLElement>('[data-patch]');
if (patch) {
  const svg = patch.querySelector<SVGSVGElement>('.cables')!;
  const status = patch.querySelector('[data-status]')!;
  const tools = [...patch.querySelectorAll<HTMLElement>('[data-tool]')];
  const ports = [...patch.querySelectorAll<HTMLElement>('[data-port]')];
  let picked: HTMLElement | null = null;
  const show = (el: HTMLElement | null) => {
    const project = el?.dataset.project;
    const on = el ? (project ? tools.filter((t) => t.dataset.used!.split(' ').includes(project)) : [el]) : [];
    const ids = project ? [project] : (el?.dataset.used?.split(' ').filter(Boolean) ?? []);
    tools.forEach((t) => t.classList.toggle('lit', on.includes(t)));
    ports.forEach((p) => p.classList.toggle('lit', ids.includes(p.dataset.port!)));
    patch.classList.toggle('active', !!el);
    const box = patch.getBoundingClientRect();
    svg.innerHTML = on.flatMap((t) => ports.filter((p) => ids.includes(p.dataset.port!)).map((p) => {
      const a = t.getBoundingClientRect(), b = p.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - box.left, y1 = a.top - box.top, x2 = b.left + b.width / 2 - box.left, y2 = b.bottom - box.top, m = (y1 + y2) / 2;
      return `<path pathLength="1" d="M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}"/>`;
    })).join('');
    const names = ports.filter((p) => ids.includes(p.dataset.port!)).map((p) => p.querySelector('button')!.textContent);
    status.textContent = !el ? '\u00a0' : project ? `${el.textContent}: ${on.map((t) => t.dataset.tool).join(', ')}` : `${el.dataset.tool}: ${names.join(', ') || 'not in a showcased project yet'}`;
  };
  patch.querySelectorAll<HTMLElement>('button').forEach((b) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(b); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(picked); });
    b.addEventListener('focus', () => show(b));
    b.addEventListener('click', () => {
      picked = picked === b ? null : b;
      patch.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === picked)));
      show(picked);
    });
  });
  addEventListener('resize', () => show(picked));
}
// Pointer glow on project cards
document.querySelectorAll<HTMLElement>('.project, .builds li, .lane').forEach((c) => {
  c.classList.add('glow');
  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--x', `${e.clientX - r.left}px`);
    c.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
});

// Press and hold an image to magnify it
document.querySelectorAll<HTMLElement>('.zoom, .phones img, .webshots img, .shot .media, .strip figure').forEach((el) => {
  let timer = 0;
  const img = el instanceof HTMLImageElement ? el : el.querySelector('img')!;
  const at = (e: PointerEvent) => {
    const r = img.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };
  const stop = () => { clearTimeout(timer); el.classList.remove('held', 'holding'); };
  el.addEventListener('pointerdown', (e) => { at(e); el.classList.add('holding'); timer = window.setTimeout(() => el.classList.add('held'), 250); });
  el.addEventListener('pointermove', (e) => { if (el.classList.contains('held')) at(e); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => el.addEventListener(n, stop));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
});
// Reach out panel. Add the phone number below to show the call option.
const PHONE = '';
const mail = document.querySelector<HTMLAnchorElement>('a[href^="mailto:"]');
const address = mail?.getAttribute('href')?.slice(7).split('?')[0] ?? '';
const linkedin = document.querySelector<HTMLAnchorElement>('a[href*="linkedin.com"]')?.href;
const fab = document.createElement('button');
fab.className = 'reach'; fab.type = 'button'; fab.innerHTML = '<i></i>Reach out';
const box = document.createElement('dialog');
box.className = 'reach-box'; box.setAttribute('aria-label', 'Reach out');
const row = (href: string, title: string, note: string) => `<a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><i></i><span><b>${title}</b><small>${note}</small></span><em>&#8599;</em></a>`;
box.innerHTML = `<h2>Say hello</h2><p>Have a project, a role or a question? Pick a line.</p><div>${[
  address && row(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(address)}`, 'Write in Gmail', address),
  address && row(`mailto:${address}`, 'Open mail app', 'Uses your default mail program'),
  PHONE && row(`tel:${PHONE.replace(/\s/g, '')}`, 'Call or text', PHONE),
  linkedin && row(linkedin, 'LinkedIn', 'Connect or send a message'),
].filter(Boolean).join('')}</div><button type="button" data-copy>Copy email address</button><form method="dialog"><button>Close</button></form>`;
box.querySelector('[data-copy]')!.addEventListener('click', async (e) => {
  const btn = e.currentTarget as HTMLButtonElement;
  try { await navigator.clipboard.writeText(address); btn.textContent = 'Copied'; }
  catch { btn.textContent = address; }
});
fab.addEventListener('click', () => box.showModal());
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
document.querySelectorAll('a[href^="mailto:"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); box.showModal(); }));
document.body.append(fab, box);

// Back to top as a node button
document.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => {
  if (a.textContent?.trim() === 'Back to top') { a.classList.add('to-top'); a.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27V7M7 16l9-9 9 9"/><path class="n" d="M16 27h.1M16 7h.1M7 16h.1M25 16h.1"/></svg><span>Back to top</span>'; }
});
// Node frames and the image viewer
const viewer = document.createElement('dialog');
viewer.className = 'viewer';
viewer.setAttribute('aria-label', 'Image viewer');
viewer.innerHTML = '<img alt=""><p></p><div><button type="button" data-step="-1">&#8592; Previous</button><button type="button" data-close>Close</button><button type="button" data-step="1">Next &#8594;</button></div>';
document.body.append(viewer);
const big = viewer.querySelector('img')!;
const shots = [...document.querySelectorAll<HTMLImageElement>('.phones img, .webshots img, .shot img, .strip img, .zoom img, .photo img')];
let at = 0;
const open = (i: number) => {
  at = (i + shots.length) % shots.length;
  big.src = shots[at].currentSrc || shots[at].src; big.alt = shots[at].alt;
  big.classList.remove('max');
  viewer.querySelector('p')!.textContent = shots[at].alt;
  if (!viewer.open) viewer.showModal();
};
shots.forEach((img, i) => {
  const host = img.closest<HTMLElement>('figure:not(.strip figure), .media') ?? document.createElement('span');
  if (!host.isConnected) { img.before(host); host.append(img); }
  (img.closest<HTMLElement>('.strip figure, .shot') ? img.parentElement! : host).classList.add('node-frame');
  let down = 0;
  img.tabIndex = 0;
  img.addEventListener('pointerdown', () => { down = Date.now(); });
  img.addEventListener('click', () => { if (Date.now() - down < 250) open(i); });
  img.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(i); });
});
viewer.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t === viewer || t.hasAttribute('data-close')) viewer.close();
  else if (t.dataset.step) open(at + Number(t.dataset.step));
  else if (t === big) big.classList.toggle('max');
});
viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') open(at - 1); if (e.key === 'ArrowRight') open(at + 1); });
