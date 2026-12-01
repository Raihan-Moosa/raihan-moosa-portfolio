/* Raihan Moosa — portfolio runtime. Vanilla JS, no dependencies.
   Modules: utils · toasts & XP · background field · nav · hero · terminal · console · viewer
            projects · research · skills orbit · neural lab · contact · easter eggs */
(() => {
'use strict';
document.documentElement.classList.add('js');

/* ------------------------------------------------------------------ utils */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const FINE = !!(window.matchMedia && matchMedia('(pointer: fine)').matches);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};
const safe = (name, fn) => { try { return fn(); } catch (e) { console.error('[' + name + ']', e); return null; } };
const onView = (el, fn, opts = {}) => {
  if (!el) return;
  if (!('IntersectionObserver' in window)) { fn(true); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (opts.toggle) fn(e.isIntersecting);
    else if (e.isIntersecting) { fn(true); io.disconnect(); }
  }), { threshold: opts.threshold || 0.15, rootMargin: opts.margin || '0px' });
  io.observe(el);
};
const EMAIL = 'raihanmoosa89@gmail.com';
const LINKS = {
  github: 'https://github.com/Raihan-Moosa',
  linkedin: 'https://www.linkedin.com/in/raihan-moosa',
  demo: 'https://locked-in-ten.vercel.app/',
  instagram: 'https://www.instagram.com/cornerstonetuitionacademy'
};
const extLink = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const runLink = (cmd, label) => `<button type="button" class="run" data-run="${esc(cmd)}">${esc(label || cmd)}</button>`;

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
}

/* ------------------------------------------------------------ toasts & XP */
const toastsEl = $('#toasts');
function toast({ kicker = 'achievement unlocked', title, text = '', right = null, icon = 'i-trophy' }) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.innerHTML = `<span class="toast-ico"><svg><use href="#${icon}"/></svg></span><span class="toast-txt"><p>${esc(kicker)}</p><b>${esc(title)}</b>${text ? `<span>${esc(text)}</span>` : ''}</span>${right != null ? `<span class="toast-xp">${esc(right)}</span>` : ''}`;
  toastsEl.appendChild(t);
  while (toastsEl.children.length > 3) toastsEl.firstElementChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 4800);
}

const Game = (() => {
  const KEY = 'rm-portfolio-v2';
  const ACH = [
    { id: 'explorer', name: 'Explorer', desc: 'Visited every section' },
    { id: 'shell', name: 'Shell access', desc: 'Ran a command in the terminal' },
    { id: 'root', name: 'Root access', desc: 'Found the one sudo command that works', hint: 'try sudo in the terminal' },
    { id: 'code', name: 'Code reviewer', desc: 'Opened a project' },
    { id: 'reviewer', name: 'Peer reviewer', desc: 'Opened the research report or poster' },
    { id: 'collector', name: 'Collector', desc: 'Indexed every node in the skills orbit' },
    { id: 'mind', name: 'Mind reader', desc: 'Got the network to read all ten digits' },
    { id: 'handshake', name: 'Handshake', desc: 'Copied the email or drafted a message' },
    { id: 'konami', name: 'Cheat code', desc: '↑ ↑ ↓ ↓ ← → ← → B A', secret: true }
  ];
  const SECTIONS = ['about', 'projects', 'research', 'journey', 'skills', 'lab', 'contact'];
  let raw = store.get(KEY, null);
  if (!raw || typeof raw !== 'object') raw = {};
  const arr = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
  const st = { un: arr(raw.un).filter(id => ACH.some(a => a.id === id)), vis: arr(raw.vis), idx: arr(raw.idx), digits: arr(raw.digits) };
  const save = () => store.set(KEY, st);
  const pct = () => Math.round((st.un.length / ACH.length) * 100);
  const btn = $('#xpBtn');
  function render() {
    const p = pct();
    $('#xpPct').textContent = p;
    $('#xpBar').style.width = p + '%';
    btn.setAttribute('aria-label', `Achievements: ${p}% unlocked`);
    btn.title = `${st.un.length} of ${ACH.length} achievements unlocked`;
  }
  function unlock(id) {
    if (st.un.includes(id)) return false;
    const a = ACH.find(x => x.id === id);
    if (!a) return false;
    st.un.push(id); save(); render();
    btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
    toast({ title: a.name, text: a.desc, right: pct() + '%' });
    if (st.un.length === ACH.length) setTimeout(() => toast({ kicker: '100% unlocked', title: 'You found everything', text: 'Thanks for exploring. Say hi in ./contact.', icon: 'i-mail' }), 1800);
    return true;
  }
  function visit(id) {
    if (!SECTIONS.includes(id) || st.vis.includes(id)) return;
    st.vis.push(id); save();
    if (SECTIONS.every(s => st.vis.includes(s))) unlock('explorer');
  }
  const cmd = () => unlock('shell');
  function reset() { st.un = []; st.vis = []; st.idx = []; st.digits = []; save(); render(); }
  render();
  return { ACH, st, save, render, unlock, visit, cmd, reset, pct, has: id => st.un.includes(id) };
})();

/* ------------------------------------------------------------------ modal */
const Modal = (() => {
  let open = null, lastFocus = null;
  function show(el) {
    if (open && open !== el) hide(open, true);
    lastFocus = document.activeElement;
    el.hidden = false; open = el;
    document.body.style.overflow = 'hidden';
    const c = el.querySelector('[data-close]');
    if (c) c.focus({ preventScroll: true });
  }
  function hide(el = open, silent) {
    if (!el) return;
    el.hidden = true;
    if (open === el) open = null;
    if (!Console.isOpen()) document.body.style.overflow = '';
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.modal').forEach(m => m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('[data-close]')) hide(m);
  }));
  return { show, hide, get open() { return open; } };
})();

/* --------------------------------------------------------------- console */
const Console = (() => {
  const ov = $('#console'), slot = $('#consoleSlot'), home = $('#termSlot'), term = $('#term'), ph = $('#termDetached');
  let open = false;
  function show() {
    if (open) return;
    open = true;
    ov.hidden = false;
    slot.appendChild(term);
    ph.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const i = $('#termIn'); i && i.focus({ preventScroll: true }); Term.scroll(); }, 40);
  }
  function hide() {
    if (!open) return;
    open = false;
    ov.hidden = true;
    home.insertBefore(term, ph);
    ph.hidden = true;
    if (!Modal.open) document.body.style.overflow = '';
    Term.scroll();
  }
  ov.addEventListener('click', e => { if (e.target === ov) hide(); });
  $('#consoleClose').addEventListener('click', hide);
  $('#consoleBtn').addEventListener('click', () => (open ? hide() : show()));
  $('#termDetach').addEventListener('click', show);
  $('#termDock').addEventListener('click', hide);
  return { show, hide, toggle: () => (open ? hide() : show()), isOpen: () => open };
})();

function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (Console.isOpen()) Console.hide();
  if (Modal.open) Modal.hide();
  setTimeout(() => el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }), 30);
}

/* ------------------------------------------------------- background field */
const BG = safe('bg', () => {
  const c = $('#bg'), ctx = c.getContext('2d');
  if (!ctx) return null;
  let W = 0, H = 0, nodes = [], pulses = [], running = !RM, last = 0, boost = 1, raf = 0;
  const mouse = { x: -9999, y: -9999, on: false };
  const LINK = 150, LINK2 = LINK * LINK;
  const mk = () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2, r: Math.random() * 1.3 + 0.7, glow: 0, hop: 0 });
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(clamp(W * H / 15500, W < 700 ? 26 : 40, 92));
    while (nodes.length < target) nodes.push(mk());
    nodes.length = target;
    if (!running) draw(16);
  }
  function spawn(from) {
    const a = from || nodes[(Math.random() * nodes.length) | 0];
    if (!a) return;
    const near = [];
    for (const b of nodes) { if (b === a) continue; const dx = a.x - b.x, dy = a.y - b.y; if (dx * dx + dy * dy < LINK2) near.push(b); }
    if (!near.length) return;
    const b = near[(Math.random() * near.length) | 0];
    pulses.push({ a, b, t: 0, sp: 0.011 + Math.random() * 0.014, hop: from ? from.hop : 0 });
  }
  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    const k = dt / 16.67;
    for (const n of nodes) {
      n.x += n.vx * k; n.y += n.vy * k; n.glow *= 0.94;
      if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; else if (n.y > H + 20) n.y = -20;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < LINK2) {
          ctx.strokeStyle = `rgba(52,211,153,${((1 - Math.sqrt(d2) / LINK) * 0.15).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    if (mouse.on) {
      for (const n of nodes) {
        const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (d < 200) {
          ctx.strokeStyle = `rgba(110,231,183,${((1 - d / 200) * 0.42).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(n.x, n.y); ctx.stroke();
          n.glow = Math.max(n.glow, 1 - d / 200);
        }
      }
    }
    if (running) {
      if (pulses.length < 9 * boost && Math.random() < 0.06 * boost) spawn();
      for (let q = pulses.length - 1; q >= 0; q--) {
        const p = pulses[q];
        p.t += p.sp * k;
        if (p.t >= 1) {
          p.b.glow = 1; pulses.splice(q, 1);
          if (Math.random() < 0.6 && p.hop < 5) { p.b.hop = p.hop + 1; spawn(p.b); }
          continue;
        }
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.strokeStyle = 'rgba(110,231,183,.28)';
        ctx.beginPath(); ctx.moveTo(p.a.x, p.a.y); ctx.lineTo(x, y); ctx.stroke();
        const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
        g.addColorStop(0, 'rgba(167,243,208,.95)'); g.addColorStop(1, 'rgba(110,231,183,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.2832); ctx.fill();
      }
    }
    for (const n of nodes) {
      const gl = n.glow;
      ctx.fillStyle = gl > 0.05 ? `rgba(167,243,208,${(0.4 + gl * 0.6).toFixed(3)})` : 'rgba(52,211,153,.42)';
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + gl * 1.8, 0, 6.2832); ctx.fill();
    }
  }
  function frame(ts) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(50, ts - last || 16); last = ts;
    draw(dt);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (RM || raf) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  window.addEventListener('resize', () => { resize(); }, { passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; } }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.on = false; });
  window.addEventListener('blur', () => { mouse.on = false; });
  resize();
  if (RM) draw(16); else start();
  return { boost(v) { boost = v; } };
});

/* -------------------------------------------------------------------- nav */
safe('nav', () => {
  const links = $$('[data-nav]');
  const bar = $('#navProgress');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? clamp(window.scrollY / h, 0, 1) * 100 : 0) + '%';
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.dataset.section;
      links.forEach(a => a.classList.toggle('active', a.dataset.nav === id));
      Game.visit(id);
    }), { rootMargin: '-42% 0px -52% 0px' });
    $$('[data-section]').forEach(s => io.observe(s));
  }
  const menu = $('#mobileMenu'), mb = $('#menuBtn');
  const setMenu = open => { menu.hidden = !open; mb.setAttribute('aria-expanded', String(open)); };
  mb.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('#nav')) setMenu(false); });
  $('#xpBtn').addEventListener('click', () => Ach.open());
});

/* ----------------------------------------------------------- achievements */
const Ach = (() => {
  const list = $('#achList'), sum = $('#achSummary');
  function render() {
    const st = Game.st, p = Game.pct();
    sum.innerHTML = `<span><b class="t-ink">${p}% unlocked</b> · ${st.un.length} of ${Game.ACH.length} achievements</span><span class="bar"><i style="width:${p}%"></i></span>`;
    list.innerHTML = Game.ACH.map(a => {
      const on = st.un.includes(a.id), hide = a.secret && !on;
      const name = hide ? 'Secret achievement' : a.name;
      const desc = hide ? 'Old-school gamers know the code.' : a.desc + (!on && a.hint ? ` (${a.hint})` : '');
      return `<li class="ach${on ? ' on' : ''}"><span class="ach-ico"><svg><use href="#${on ? 'i-trophy' : 'i-lock'}"/></svg></span><span class="ach-t"><b>${esc(name)}</b><span>${esc(desc)}</span></span><span class="ach-xp">${on ? '✓ unlocked' : 'locked'}</span></li>`;
    }).join('');
  }
  $('#achReset').addEventListener('click', () => { Game.reset(); render(); Skills && Skills.syncIndex(); Digit && Digit.sync(); toast({ kicker: 'progress', title: 'Progress reset', text: 'Achievements cleared.', icon: 'i-reset' }); });
  return { open() { render(); Modal.show($('#achModal')); }, render };
})();

/* ------------------------------------------------------------------ hero */
safe('hero', () => {
  const words = $$('.name-word');
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/{}';
  const chars = [];
  words.forEach((w, wi) => {
    const txt = w.dataset.word;
    w.textContent = '';
    [...txt].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch; s.dataset.c = ch;
      w.appendChild(s);
      chars.push({ el: s, ch, start: wi * 220 + i * 55, dur: 420 + Math.random() * 380 });
    });
  });
  const typeRole = async () => {
    const el = $('#roleText'), txt = 'AI Engineering Intern';
    if (RM) { el.textContent = txt; return; }
    el.textContent = '';
    for (const c of txt) { el.textContent += c; await sleep(55 + Math.random() * 40); }
  };
  if (RM) { typeRole(); }
  else {
    $('#roleText').textContent = '';
    const t0 = performance.now();
    const tick = now => {
      const t = now - t0; let done = true;
      for (const c of chars) {
        if (t < c.start) { c.el.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]; c.el.classList.add('scr'); done = false; }
        else if (t < c.start + c.dur) { if (Math.random() < 0.5) c.el.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]; c.el.classList.add('scr'); done = false; }
        else if (c.el.textContent !== c.ch) { c.el.textContent = c.ch; c.el.classList.remove('scr'); }
      }
      if (!done) requestAnimationFrame(tick); else typeRole();
    };
    requestAnimationFrame(tick);
  }
  if (FINE && !RM) {
    const hero = $('#home');
    hero.addEventListener('pointermove', e => {
      for (const c of chars) {
        const r = c.el.getBoundingClientRect();
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        const a = clamp(1 - d / 300, 0, 1);
        c.el.style.setProperty('--a', (a * a * 0.95).toFixed(3));
      }
    }, { passive: true });
    hero.addEventListener('pointerleave', () => chars.forEach(c => c.el.style.setProperty('--a', 0)));
  }
});

/* --------------------------------------------------------------- terminal */
const Term = (() => {
  const body = $('#termBody'), out = $('#termOut'), input = $('#termIn');
  const PS = '<span class="ps"><b>raihan@dev</b>:<i>~</i>$</span> ';
  const hist = [];
  let hi = 0, booted = false;
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  function line(html, cls) {
    const d = document.createElement('div');
    d.className = 'ln' + (cls ? ' ' + cls : '');
    d.innerHTML = html;
    out.appendChild(d);
    scroll();
    return d;
  }
  const blank = () => line('');
  async function typeCmd(cmd) {
    const d = line(PS, 'cmd');
    const t = document.createElement('span');
    d.appendChild(t);
    for (const ch of cmd) { t.textContent += ch; scroll(); await sleep(14 + Math.random() * 22); }
  }

  /* ---- command table ---- */
  const C = {};
  const def = (names, desc, fn, hidden) => {
    const list = names.split(' ');
    list.forEach((n, i) => { C[n] = { name: list[0], desc, fn, hidden: hidden || i > 0 }; });
  };
  const SEC = { about: 'about', projects: 'projects', project: 'projects', research: 'research', paper: 'research', journey: 'journey', experience: 'journey', education: 'journey', work: 'journey', skills: 'skills', stack: 'skills', lab: 'lab', contact: 'contact', home: 'home', top: 'home', '~': 'home', '..': 'home', '/': 'home' };
  const nav = id => { line(`<span class="t-dim">→</span> cd ~/${id === 'home' ? '' : esc(id)}`); goTo(id); };

  def('help', 'list commands', () => {
    const g = (label, cmds) => line(`  <span class="t-dim">${label.padEnd(9)}</span>${cmds.map(c => runLink(c)).join(' <span class="t-dim">·</span> ')}`);
    line('<span class="t-ink">available commands</span>');
    g('navigate', ['about', 'projects', 'research', 'journey', 'skills', 'lab', 'contact']);
    g('files', ['ls', 'cat about.md', 'open cv', 'open report', 'open poster']);
    g('system', ['status', 'whoami', 'neofetch', 'achievements', 'clear']);
    g('play', ['draw', 'sudo', 'ping']);
    line('<span class="t-dim">  ↑/↓ history · tab completes · ` toggles the console · there are secrets</span>');
  });
  def('status', 'career status', () => status());
  def('whoami', 'who is this', () => {
    line('<span class="t-ink">raihan moosa</span> — AI Engineering Intern · Johannesburg, South Africa');
    line('<span class="t-dim">education</span>  BSc Computer Science · BSc Hons Big Data Analytics · Wits');
    line('<span class="t-dim">now      </span>  AI Engineering Intern at Groworx — agentic software delivery');
    line('<span class="t-dim">next     </span>  ML Engineer <span class="t-em">███████</span><span class="t-dim">░░░</span> loading');
  });
  ['about', 'projects', 'research', 'journey', 'skills', 'lab', 'contact'].forEach(id => def(id, 'go to ' + id, () => nav(id)));
  def('experience education work stack home top', '', a => nav(SEC[a._name] || 'home'), true);
  def('cd', 'change section', a => {
    const t = (a[0] || '~').replace(/^~?\/?|\.\//g, '').replace(/\/$/, '') || '~';
    const id = SEC[t] || SEC[t.toLowerCase()];
    if (id) nav(id); else line(`cd: no such directory: ${esc(a[0])}`);
  }, true);
  const ROOT = [['about.md', 'cat about.md'], ['projects/', 'ls projects'], ['research/', 'ls research'], ['journey.log', 'cat journey.log'], ['skills.json', 'cat skills.json'], ['lab/', 'lab'], ['contact.sh', 'cat contact.sh'], ['cv.pdf', 'open cv']];
  const PROJ = { lockedin: 'LockedIn', 'brain-tumour-mri': 'Brain Tumour MRI Classification', 'induction-under-collapse': 'Induction Under Collapse', 'nyc-taxi': 'NYC Taxi: Spatiotemporal Analysis' };
  def('ls', 'list files', a => {
    const target = (a.find(x => !x.startsWith('-')) || '').replace(/\/$/, '').replace(/^~\/?/, '');
    const long = a.some(x => /^-.*l/.test(x));
    let items;
    if (!target) items = ROOT;
    else if (target === 'projects') items = Object.keys(PROJ).map(k => [k + '/', 'cat projects/' + k]);
    else if (target === 'research') items = [['paper.md', 'cat paper.md'], ['report.pdf', 'open report'], ['poster.pdf', 'open poster']];
    else { line(`ls: ${esc(target)}: No such file or directory`); return; }
    if (long) items.forEach(([n, c]) => line(`<span class="t-dim">${n.endsWith('/') ? 'drwxr-xr-x' : '-rw-r--r--'}  raihan  wits  </span>${runLink(c, n)}`));
    else line(items.map(([n, c]) => runLink(c, n)).join('  '));
  });
  const FILES = {
    'about.md': () => {
      line('<span class="t-ink"># about</span>');
      line('Computer Science graduate and AI Engineering Intern, with a BSc Honours');
      line('in Big Data Analytics from the University of the Witwatersrand.');
      line('Strong foundation in Python · AI, machine learning and data analytics.');
      line('Long-term goal: Machine Learning Engineering.');
      line(`<span class="t-dim">→</span> ${runLink('about', 'read more')}`);
    },
    'journey.log': () => {
      line('<span class="t-gold">e28fa64</span>  Jun 2026–now   AI Engineering Intern · Groworx <span class="t-em">(HEAD, current)</span>');
      line('<span class="t-gold">7d4e0b8</span>  2026           BSc Honours in Big Data Analytics · Wits');
      line('<span class="t-gold">a3f9c21</span>  2023–2025      BSc Computer Science · Wits');
      line('<span class="t-gold">c91b5e3</span>  2024–present   Co-founder & Lead Tutor · Cornerstone Academy');
    },
    'skills.json': () => {
      const g = Skills ? Skills.groups() : {};
      line('{');
      const keys = Object.keys(g);
      keys.forEach((k, i) => line(`  <span class="t-em">"${esc(k)}"</span>: [${g[k].map(n => `<span class="t-gold">"${esc(n)}"</span>`).join(', ')}]${i < keys.length - 1 ? ',' : ''}`));
      line('}');
    },
    'contact.sh': () => {
      line('<span class="t-dim">#!/bin/sh</span>');
      line(`echo "${EMAIL}"   <span class="t-dim"># ${runLink('copy email')}</span>`);
      line(`open ${extLink(LINKS.github, 'github.com/Raihan-Moosa')}`);
      line(`open ${extLink(LINKS.linkedin, 'linkedin.com/in/raihan-moosa')}`);
    },
    'paper.md': () => {
      line('<span class="t-ink"># A multilingual maths benchmark for LLMs</span>');
      line('44 problems × 5 languages × 10 AI setups = 2,200 marked attempts.');
      line('Hosted GPT & Claude: 219–220 / 220. Smaller open models: ~40 points lower in isiZulu & Sesotho.');
      line(`<span class="t-dim">→</span> ${runLink('open report')} · ${runLink('open poster')} · ${runLink('research', 'section')}`);
    },
    'projects/lockedin': () => { line('<span class="t-ink">LockedIn</span> — study-partner matching platform · TypeScript · Next.js + Supabase'); line(`${extLink(LINKS.demo, 'live demo')}  ${runLink('projects', 'see card')}`); },
    'projects/brain-tumour-mri': () => { line('<span class="t-ink">Brain Tumour MRI</span> — custom CNNs + Grad-CAM · Python · PyTorch · 96.02% test acc'); line(runLink('projects', 'see card')); },
    'projects/induction-under-collapse': () => { line('<span class="t-ink">Induction Under Collapse</span> — model collapse vs induction circuits · Python · 100 models traced'); line(runLink('projects', 'see card')); },
    'projects/nyc-taxi': () => { line('<span class="t-ink">NYC Taxi</span> — 1.4M trips · DBSCAN hotspots · PCA / t-SNE / UMAP · Python · pandas'); line(runLink('projects', 'see card')); }
  };
  def('cat', 'print a file', a => {
    const f = (a[0] || '').replace(/^~?\/?/, '').replace(/^research\//, '').replace(/\/$/, '');
    if (!f) { line('usage: cat &lt;file&gt; — try ' + runLink('ls')); return; }
    if (FILES[f]) { FILES[f](); return; }
    if (/\.pdf$/.test(f)) { line(`cat: ${esc(f)}: binary file — try ${runLink('open ' + f.replace('.pdf', ''))}`); return; }
    line(`cat: ${esc(f)}: No such file or directory`);
  });
  const OPEN = {
    cv: () => Docs.open('cv'), resume: () => Docs.open('cv'), report: () => Docs.open('report'), poster: () => Docs.open('poster'),
    github: () => line(`<span class="t-dim">→</span> ${extLink(LINKS.github, 'github.com/Raihan-Moosa')}`),
    linkedin: () => line(`<span class="t-dim">→</span> ${extLink(LINKS.linkedin, 'linkedin.com/in/raihan-moosa')}`),
    demo: () => line(`<span class="t-dim">→</span> ${extLink(LINKS.demo, 'locked-in-ten.vercel.app')}`),
    lockedin: () => OPEN.demo(),
    instagram: () => line(`<span class="t-dim">→</span> ${extLink(LINKS.instagram, 'instagram.com/cornerstonetuitionacademy')}`),
    cornerstone: () => OPEN.instagram(),
    email: () => line(`<span class="t-dim">→</span> <a href="mailto:${EMAIL}">${EMAIL}</a> · ${runLink('copy email')}`)
  };
  def('open', 'open a document or link', a => {
    const k = (a[0] || '').toLowerCase().replace(/\.pdf$/, '');
    if (OPEN[k]) { line(`<span class="t-dim">opening ${esc(k)}…</span>`); OPEN[k](); }
    else line('usage: open ' + Object.keys(OPEN).filter(x => !['resume', 'lockedin', 'cornerstone'].includes(x)).map(x => runLink('open ' + x, x)).join(' | '));
  });
  def('cv resume', 'open my CV', () => OPEN.cv());
  def('github', 'github profile', () => OPEN.github(), true);
  def('linkedin', 'linkedin profile', () => OPEN.linkedin(), true);
  def('email mail', 'email address', () => OPEN.email(), true);
  def('copy', '', async a => {
    if ((a[0] || '') !== 'email') { line('usage: copy email'); return; }
    const ok = await copyText(EMAIL);
    line(ok ? `<span class="t-em">✓</span> copied ${EMAIL}` : `copy blocked here — the address is ${EMAIL}`);
    if (ok) Game.unlock('handshake');
  }, true);
  def('neofetch fetch', 'system info', () => {
    const art = [' ██████╗ ███╗   ███╗', ' ██╔══██╗████╗ ████║', ' ██████╔╝██╔████╔██║', ' ██╔══██╗██║╚██╔╝██║', ' ██║  ██║██║ ╚═╝ ██║', ' ╚═╝  ╚═╝╚═╝     ╚═╝'];
    const info = [
      ['', '<span class="t-em">raihan</span>@<span class="t-em">dev</span>'], ['', '<span class="t-dim">----------</span>'],
      ['OS', 'RaihanOS 2026.12 (x86_64)'], ['Host', 'University of the Witwatersrand'], ['Kernel', 'python 3 · pytorch'],
      ['Uptime', '4 years at Wits'], ['Packages', '33 (skills orbit)'], ['Shell', 'zsh + claude code'],
      ['Role', 'AI Engineering Intern'], ['Target', 'ML Engineer'], ['Location', 'Johannesburg, ZA'],
      ['Progress', `${Game.pct()}% unlocked`]
    ];
    art.forEach(a => line(esc(a), 'art'));
    blank();
    info.forEach(([k, v]) => line(k ? `<span class="t-em">${k.padEnd(9)}</span>${v}` : v));
    line(['#064e3b', '#065f46', '#047857', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0'].map(c => `<span style="color:${c}">███</span>`).join(''));
  });
  def('achievements stats progress', 'show progress', () => {
    line(`${Game.pct()}% unlocked · ${Game.st.un.length} of ${Game.ACH.length} achievements`);
    Ach.open();
  });
  def('history', 'command history', () => hist.forEach((h, i) => line(`<span class="t-dim">${String(i + 1).padStart(4)}</span>  ${esc(h)}`)));
  def('clear cls', 'clear the screen', () => { out.innerHTML = ''; });
  def('date', 'print the date', () => line(esc(new Date().toString())));
  def('echo', 'print text', a => line(esc(a.join(' '))), true);
  def('pwd', '', () => line('/home/visitor/raihan-moosa'), true);
  def('sudo', 'run as root', async a => {
    const s = a.join(' ').toLowerCase();
    if (/^(hire|hire-me|hire me|hire raihan|hire-raihan|hire raihan moosa)$/.test(s)) {
      const d = line('[sudo] password for recruiter: ');
      for (let i = 0; i < 8; i++) { d.textContent += '•'; await sleep(70); }
      await sleep(250);
      line('<span class="t-em">✓</span> authenticated');
      await sleep(200);
      line('granting raihan access to /team/ml-engineering … <span class="t-em">done</span>');
      line(`<span class="t-dim">next step →</span> ${runLink('contact')} <span class="t-dim">or</span> ${runLink('open cv')}`);
      Game.unlock('root');
    } else if (!s) line('usage: sudo &lt;command&gt;');
    else line(`sudo: permission denied — only hiring commands run as root here. try <span class="t-em">sudo hire raihan</span>`);
  });
  def('draw train predict', 'try the digit-reading network', () => {
    line(`<span class="t-dim">→</span> cd ~/lab — draw a digit and the network will read it`);
    goTo('lab');
  });
  def('rm', '', a => line(a.join(' ').includes('-rf') ? 'rm: refusing to remove \'/\': this portfolio is in production. nice try.' : 'rm: permission denied'), true);
  def('exit logout quit', 'close the console', () => { if (Console.isOpen()) { line('logout'); setTimeout(Console.hide, 250); } else line(`there is no escape. try ${runLink('contact')} instead.`); });
  def('hello hi hey', '', () => line(`hey there — type ${runLink('help')} to see what this terminal can do.`), true);
  def('ping', 'ping raihan', async () => {
    line('PING raihan.moosa (127.0.0.1): 56 data bytes');
    for (let i = 0; i < 3; i++) { await sleep(320); line(`64 bytes from 127.0.0.1: icmp_seq=${i} ttl=64 time=${(0.3 + Math.random() * 0.4).toFixed(2)} ms`); }
    line(`<span class="t-dim">--- host is up. the fastest route is</span> ${runLink('contact')}`);
  });
  def('vim vi nano emacs', '', () => line('you are now trapped in vim. kidding — <span class="t-em">:q!</span>'), true);
  def('coffee', '', async () => { const d = line('brewing '); for (let i = 0; i < 10; i++) { d.textContent += '█'; await sleep(60); } line('<span class="t-em">✓</span> productivity +10%'); }, true);
  def('matrix', '', () => line('too cliché. try ' + runLink('neofetch') + ' instead.'), true);
  def('konami', '', () => line('↑ ↑ ↓ ↓ ← → ← → B A — try it outside the terminal.'), true);
  def('git', '', a => { if ((a[0] || '') === 'log') nav('journey'); else line('git: try ' + runLink('git log')); }, true);
  def('python python3', '', () => line(`Python 3 — my home base. ${runLink('cat skills.json', 'see the stack')}`), true);
  def('reset', 'reset progress', a => {
    if (a[0] === '--yes') { Game.reset(); Skills && Skills.syncIndex(); line('<span class="t-em">✓</span> progress wiped'); }
    else line('this wipes your XP and achievements. run <span class="t-em">reset --yes</span> to confirm.');
  }, true);

  /* ---- run ---- */
  async function run(raw) {
    const cmdline = raw.trim();
    line(PS + esc(cmdline), 'cmd');
    if (!cmdline) return;
    hist.push(cmdline); hi = hist.length;
    const parts = cmdline.split(/\s+/);
    const name = parts[0].toLowerCase();
    const args = parts.slice(1);
    args._name = name;
    const c = C[name];
    if (!c) { line(`zsh: command not found: ${esc(parts[0])} <span class="t-dim">— try</span> ${runLink('help')}`); return; }
    Game.cmd(c.name);
    try { await c.fn(args, cmdline); } catch (e) { line('error: ' + esc(e.message)); console.error(e); }
  }
  const names = () => Object.keys(C);
  function complete() {
    const v = input.value;
    const parts = v.split(' ');
    if (parts.length === 1) {
      const m = names().filter(n => n.startsWith(parts[0].toLowerCase()) && !C[n].hidden);
      const m2 = m.length ? m : names().filter(n => n.startsWith(parts[0].toLowerCase()));
      if (m2.length === 1) input.value = m2[0] + ' ';
      else if (m2.length > 1) line(`<span class="t-dim">${m2.join('  ')}</span>`);
      return;
    }
    const pool = { cat: [...ROOT.map(r => r[0]).filter(x => !x.endsWith('/')), 'paper.md', ...Object.keys(PROJ).map(k => 'projects/' + k)], open: Object.keys(OPEN), cd: ['about', 'projects', 'research', 'journey', 'skills', 'lab', 'contact'], ls: ['projects', 'research'] }[parts[0]];
    if (!pool) return;
    const last = parts[parts.length - 1];
    const m = pool.filter(x => x.startsWith(last));
    if (m.length === 1) { parts[parts.length - 1] = m[0]; input.value = parts.join(' '); }
    else if (m.length > 1) line(m.join('  '));
  }
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); const v = input.value; input.value = ''; run(v); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) { hi--; input.value = hist[hi] || ''; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (hi < hist.length) { hi++; input.value = hist[hi] || ''; } }
    else if (e.key === 'Tab') { e.preventDefault(); complete(); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
    else if (e.key === 'c' && e.ctrlKey && !window.getSelection().toString()) { e.preventDefault(); line(PS + esc(input.value) + '^C', 'cmd'); input.value = ''; }
  });
  body.addEventListener('click', e => {
    const r = e.target.closest('.run');
    if (r) { e.preventDefault(); run(r.dataset.run); input.focus({ preventScroll: true }); return; }
    if (e.target.closest('a,button')) return;
    if (!window.getSelection().toString()) input.focus({ preventScroll: true });
  });

  /* ---- career status card (the hero's first screen) ---- */
  async function status() {
    const card = document.createElement('div');
    card.className = 'cs';
    card.innerHTML = `
      <p class="cs-cmd"><span class="t-em">❯</span><span class="cs-typed"></span></p>
      <p class="cs-dim cs-i">Initialising professional development pipeline…</p>
      <ul class="cs-list">
        <li class="cs-i"><svg class="cs-ok"><use href="#i-okc"/></svg><span>BSc Computer Science</span><b>2025</b></li>
        <li class="cs-i"><svg class="cs-ok"><use href="#i-okc"/></svg><span>BSc Hons Big Data Analytics</span><b>2026</b></li>
      </ul>
      <hr class="cs-i">
      <p class="cs-k cs-i">Current state</p>
      <p class="cs-role cs-i">AI Engineering Intern</p>
      <p class="cs-tags cs-i">Multi-agent systems · Orchestration · Automation</p>
      <hr class="cs-i">
      <p class="cs-k cs-i">Optimisation objective</p>
      <p class="cs-goal cs-i">Machine Learning Engineer</p>
      <p class="cs-prog cs-i"><svg class="cs-spin"><use href="#i-spin"/></svg>Training in progress…</p>
      <p class="cs-dim cs-i">Early stopping: disabled</p>`;
    out.appendChild(card);
    const typed = card.querySelector('.cs-typed');
    for (const ch of 'python career.py --status') { typed.textContent += ch; await sleep(18 + Math.random() * 24); }
    for (const el of card.querySelectorAll('.cs-i')) { await sleep(150); el.classList.add('on'); scroll(); }
  }
  async function boot() {
    if (booted) return; booted = true;
    await sleep(250);
    await status();
    scroll();
  }
  return { run, line, scroll, boot, input, status };
})();

/* touch devices have no backtick key: adjust the hero hint */
safe('hint', () => {
  if (FINE) return;
  const h = document.querySelector('.hero-hint');
  if (h) h.innerHTML = 'the terminal is real — tap it and type <kbd>help</kbd>, or use the <kbd>&gt;_</kbd> button up top.';
});

/* type-to-focus + global keys */
safe('keys', () => {
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
    if (e.key === '`' || e.code === 'Backquote') {
      if (typing && e.target !== Term.input) return;
      e.preventDefault();
      if (Modal.open) Modal.hide();
      Console.toggle();
      return;
    }
    if (e.key === 'Escape') {
      if (Modal.open) Modal.hide();
      else if (Console.isOpen()) Console.hide();
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || Modal.open) return;
    const r = $('#term').getBoundingClientRect();
    const visible = Console.isOpen() || (r.top < window.innerHeight * 0.85 && r.bottom > 80);
    if (visible && /[a-z0-9./-]/i.test(e.key)) Term.input.focus({ preventScroll: true });
  });
});

/* ------------------------------------------------------- document viewer */
const Docs = (() => {
  const pages = (pre, n) => Array.from({ length: n }, (_, i) => `assets/img/docs/${pre}-${pre === 'cv' ? i + 1 : String(i + 1).padStart(2, '0')}.webp`);
  const D = {
    cv: { kind: 'curriculum vitae · 2 pages', title: 'Raihan_Moosa_CV.pdf', pdf: 'assets/docs/Raihan_Moosa_CV.pdf', pages: pages('cv', 2) },
    report: { kind: 'research report · 12 pages', title: 'Raihan_Moosa_Research_Report.pdf', pdf: 'assets/docs/Raihan_Moosa_Research_Report.pdf', pages: pages('report', 12) },
    poster: { kind: 'A1 poster · Wits Innovation Day 2026', title: 'Raihan_Moosa_Research_Poster.pdf', pdf: 'assets/docs/Raihan_Moosa_Research_Poster.pdf', poster: 'assets/img/research/poster-full.webp' }
  };
  const m = $('#viewer'), body = $('#viewerBody'), zoom = $('#viewerZoom');
  function setZoom(on, ev) {
    const img = body.querySelector('img');
    if (!img) return;
    let fx = 0.5, fy = 0.5;
    if (ev && ev.target === img) { const r = img.getBoundingClientRect(); fx = (ev.clientX - r.left) / r.width; fy = (ev.clientY - r.top) / r.height; }
    body.classList.toggle('zoomed', on);
    zoom.querySelector('span').textContent = on ? 'fit' : 'zoom';
    if (on) requestAnimationFrame(() => { body.scrollLeft = img.scrollWidth * fx - body.clientWidth / 2; body.scrollTop = img.scrollHeight * fy - body.clientHeight / 2; });
  }
  function open(id) {
    const d = D[id];
    if (!d) return;
    $('#viewerKind').textContent = d.kind;
    $('#viewerTitle').textContent = d.title;
    $('#viewerPdf').href = d.pdf;
    body.className = 'viewer-body';
    body.innerHTML = '';
    if (d.poster) {
      body.classList.add('poster-mode');
      const img = new Image();
      img.src = d.poster; img.alt = 'Research poster, Wits Innovation Day 2026'; img.decoding = 'async';
      img.addEventListener('click', e => setZoom(!body.classList.contains('zoomed'), e));
      body.appendChild(img);
      zoom.hidden = false;
      zoom.querySelector('span').textContent = 'zoom';
    } else {
      zoom.hidden = true;
      d.pages.forEach((src, i) => {
        const f = document.createElement('figure');
        f.className = 'page'; f.style.margin = '0';
        const img = new Image();
        img.loading = i < 2 ? 'eager' : 'lazy'; img.decoding = 'async';
        img.src = src; img.alt = `${d.title}, page ${i + 1}`;
        f.appendChild(img); body.appendChild(f);
        const p = document.createElement('p');
        p.className = 'pg'; p.textContent = `page ${i + 1} / ${d.pages.length}`;
        body.appendChild(p);
      });
    }
    Modal.show(m);
    body.scrollTop = 0;
    if (id === 'report' || id === 'poster') Game.unlock('reviewer');
  }
  zoom.addEventListener('click', () => setZoom(!body.classList.contains('zoomed')));
  $$('[data-doc]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(a.dataset.doc); }));
  return { open };
})();

/* -------------------------------------------------- reveal, typing, counters */
safe('reveal', () => {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window) || RM) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  els.forEach(e => io.observe(e));
});
safe('typed', () => {
  $$('[data-typed]').forEach(el => {
    const txt = el.dataset.typed;
    if (RM) return;
    el.textContent = '';
    onView(el, async () => {
      const cur = document.createElement('span'); cur.className = 'tcur';
      el.after(cur);
      for (const ch of txt) { el.textContent += ch; await sleep(18 + Math.random() * 30); }
      setTimeout(() => cur.remove(), 1400);
    }, { threshold: 0.6 });
  });
});
safe('counters', () => {
  $$('[data-count]').forEach(el => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', comma = el.dataset.fmt === 'comma';
    const f = v => (comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + suf;
    if (RM) { el.textContent = f(to); return; }
    el.textContent = f(0);
    onView(el, () => {
      const t0 = performance.now(), D = 1300;
      const step = now => { const p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = f(to * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
  });
});

/* -------------------------------------------------------------- projects */
safe('projects', () => {
  if (FINE) $$('[data-spot]').forEach(card => card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true }));
  $$('[data-xp="code"]').forEach(a => a.addEventListener('click', () => Game.unlock('code')));

  // auto-cycling segmented media
  const cycler = (root, buttons, show, period) => {
    let i = 0, timer = 0, touched = false;
    const set = k => { i = k; show(k); };
    buttons.forEach((b, k) => b.addEventListener('click', () => { touched = true; clearInterval(timer); set(k); }));
    if (RM) return;
    onView(root, vis => {
      clearInterval(timer);
      if (vis && !touched) timer = setInterval(() => set((i + 1) % buttons.length), period);
    }, { toggle: true, threshold: 0.5 });
  };

  // Grad-CAM viewer
  const camBtns = $$('[data-cam]'), camImgs = $$('[data-cam-img]'), note = $('#camNote');
  const NOTES = { base: '<span class="warn">✗</span> baseline stares at scan borders & background', attn: '<span class="t-em">✓</span> attends to the tumour' };
  const order = ['attn', 'base'];
  const showCam = k => {
    const id = order[k];
    camBtns.forEach(b => b.setAttribute('aria-selected', String(b.dataset.cam === id)));
    camImgs.forEach(im => im.classList.toggle('on', im.dataset.camImg === id));
    note.innerHTML = NOTES[id];
  };
  const camOrdered = order.map(id => camBtns.find(b => b.dataset.cam === id));
  cycler($('#camMedia'), camOrdered, showCam, 3400);

  // notebook figures
  const nbBtns = $$('[data-nb]'), nbImgs = $$('.nb-img');
  const CODE = [
    ['17', '# pickups per day · 06:00–09:59 vs 17:00–20:59'],
    ['12', '# DBSCAN pickup hotspots · eps = 50 m, min_samples = 25'],
    ['31', '# UMAP grid · n_neighbors ∈ {5, 15, 50} · min_dist ∈ {0.0, 0.5}']
  ];
  const showNb = k => {
    nbBtns.forEach((b, j) => b.setAttribute('aria-selected', String(j === k)));
    nbImgs.forEach((im, j) => im.classList.toggle('on', j === k));
    $('#nbIdx').textContent = CODE[k][0];
    $('#nbCode').textContent = CODE[k][1];
  };
  cycler($('#nbMedia'), nbBtns, showNb, 4200);
  showNb(0);
});

/* NLP collapse chart (real metrics from the project's results/collapse_table.csv, condition ext_pure) */
safe('nlp', () => {
  const box = $('#nlpFig');
  const Q = [0.9935, 1.0, 0.9985, 0.9915, 0.9965, 0.9875, 0.9975, 0.994, 0.9975, 0.994];
  const N = [0.9945, 1.0, 0.999, 0.985, 0.991, 0.8935, 0.9955, 0.8845, 0.771, 0.536];
  const P = [10.0, 14.3, 19.6, 61.9, 64.8, 68.7, 86.3, 94.4, 90.9, 95.4];
  const DLA = [8.59, 7.43, 5.85, 2.91, 2.94, 1.26, 2.87, 1.90, 1.79, 1.44];
  const tip = $('#tip');
  let shown = false;
  function draw() {
    const W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    const narrow = W < 360;
    const m = { l: 30, r: narrow ? 58 : 74, t: 8, b: 18 };
    const x = g => m.l + (g / 9) * (W - m.l - m.r);
    const y = v => m.t + (1 - (v - 0.4) / 0.62) * (H - m.t - m.b);
    const path = arr => arr.map((v, g) => `${g ? 'L' : 'M'}${x(g).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const grid = [0.4, 0.6, 0.8, 1.0].map(v => `<line x1="${m.l}" x2="${W - m.r + 6}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(110,231,183,${v === 0.4 ? '.16' : '.09'})"/>${v === 0.4 ? '' : `<text x="${m.l - 6}" y="${y(v) + 3.5}" text-anchor="end" fill="#71877f" font-size="10" font-family="JetBrains Mono, monospace">${v.toFixed(1)}</text>`}`).join('');
    const ticks = Array.from({ length: 10 }, (_, g) => (narrow && g % 3 && g !== 9) ? '' : `<text x="${x(g)}" y="${H - 4}" text-anchor="middle" fill="#71877f" font-size="10" font-family="JetBrains Mono, monospace">${g === 0 ? 'gen 0' : g}</text>`).join('');
    const px = x(9) + 16;
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      ${grid}${ticks}
      <path d="${path(Q)}" fill="none" stroke="#10b981" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" class="ln-q"/>
      <path d="${path(N)}" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" class="ln-n"/>
      <path d="M${x(9)},${y(N[9])}H${px}V${y(0.99) + 7}" fill="none" stroke="#a9bcb5" stroke-width="1.5" stroke-dasharray="3 3" class="ln-p"/>
      <circle cx="${x(9)}" cy="${y(N[9])}" r="4.5" fill="#8b5cf6" stroke="#071012" stroke-width="2"/>
      <circle cx="${px}" cy="${y(0.99)}" r="5" fill="#071012" stroke="#e7f1ed" stroke-width="2" class="ln-pt"/>
      <text class="pl" x="${px + 9}" y="${y(0.99) + 4}" fill="#e7f1ed" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace">0.99</text>
      <text class="pl" x="${px + 9}" y="${y(0.99) + 17}" fill="#71877f" font-size="9.5" font-family="JetBrains Mono, monospace">patched</text>
      <text x="${px + 9}" y="${y(N[9]) + 4}" fill="#e7f1ed" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace">0.54</text>
      <line class="xh" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" stroke="rgba(231,241,237,.35)" stroke-width="1" visibility="hidden"/>
      <rect x="${m.l}" y="0" width="${W - m.l - m.r}" height="${H}" fill="transparent" class="hit"/>
    </svg>`;
    const svg = box.querySelector('svg'), xh = svg.querySelector('.xh'), hit = svg.querySelector('.hit');
    if (!shown && !RM) {
      ['.ln-q', '.ln-n'].forEach((s, i) => {
        const p = svg.querySelector(s), L = p.getTotalLength();
        p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
        p.style.transition = `stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1) ${i * 0.25}s`;
      });
      svg.querySelectorAll('.ln-p,.ln-pt,.pl').forEach(t => { t.style.opacity = 0; });
    }
    const move = e => {
      const r = svg.getBoundingClientRect();
      const g = clamp(Math.round(((e.clientX - r.left) - m.l) / (W - m.l - m.r) * 9), 0, 9);
      xh.setAttribute('x1', x(g)); xh.setAttribute('x2', x(g)); xh.setAttribute('visibility', 'visible');
      tip.innerHTML = `<b>generation ${g}</b><div class="row"><i class="lk lk-em"></i><b>${Q[g].toFixed(2)}</b> query acc</div><div class="row"><i class="lk lk-vi"></i><b>${N[g].toFixed(2)}</b> next-value acc</div><div class="row"><span class="t-dim">ppl</span> <b>${P[g]}</b> · <span class="t-dim">copy push</span> <b>${DLA[g]}</b></div>`;
      tip.hidden = false;
      const tw = tip.offsetWidth;
      tip.style.left = clamp(e.clientX + 14, 8, window.innerWidth - tw - 8) + 'px';
      tip.style.top = (e.clientY + 14) + 'px';
    };
    hit.addEventListener('pointermove', move);
    hit.addEventListener('pointerleave', () => { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); });
    return svg;
  }
  let svg = draw();
  if ('ResizeObserver' in window) { let first = true; new ResizeObserver(() => { if (first) { first = false; return; } shown = true; svg = draw(); }).observe(box); }
  onView(box, () => {
    if (RM || !svg) return;
    requestAnimationFrame(() => {
      svg.querySelectorAll('.ln-q,.ln-n').forEach(p => { p.style.strokeDashoffset = 0; });
      setTimeout(() => svg.querySelectorAll('.ln-p,.ln-pt,.pl').forEach(p => { p.style.transition = 'opacity .5s'; p.style.opacity = 1; }), 1700);
      shown = true;
    });
  }, { threshold: 0.4 });
});

/* -------------------------------------------------------------- research */
safe('research', () => {
  const LANGS = ['English', 'Afrikaans', 'French', 'isiZulu', 'Sesotho'];
  const SHORT = ['EN', 'AF', 'FR', 'ZU', 'ST'];
  const GROUPS = [
    ['4 hosted setups', [{ id: 'hosted', name: 'GPT & Claude', sub: '2 GPT + 2 Claude', v: [100, 100, 100, 98, 98], range: [false, false, false, true, true],
      ins: 'Near-perfect everywhere: 219–220 of 220 answers correct. The benchmark can’t separate the strongest models — and their lead holds in every language.' }]],
    ['laptop CPU', [
      { id: 'q7c', name: 'Qwen2.5-Math 7B', sub: 'laptop CPU', v: [89, 82, 86, 48, 50], ins: 'Strong in English, Afrikaans and French — then about 40 points lower in isiZulu and Sesotho on the very same problems.' },
      { id: 'l8c', name: 'Llama-3.1 8B', sub: 'laptop CPU', v: [59, 55, 52, 20, 18], ins: 'Weakest overall, and the language drop is just as steep: 20% in isiZulu and 18% in Sesotho.' }]],
    ['same A100 GPU', [
      { id: 'q7g', name: 'Qwen2.5-Math 7B', sub: 'A100 GPU', v: [84, 75, 84, 41, 57], ins: 'Re-run on a GPU, the same drop appears — so it isn’t a laptop artefact. 24 answers still flipped between CPU and GPU.' },
      { id: 'l8g', name: 'Llama-3.1 8B', sub: 'A100 GPU', v: [55, 48, 50, 16, 16], ins: '114 of its 220 answers hit the 2,048-token cap before finishing — 36 of 44 in isiZulu alone.' },
      { id: 'q72', name: 'Qwen2.5-Math 72B', sub: 'A100 GPU', v: [89, 89, 93, 55, 55], ins: 'Ten times the size buys +7.7 points overall, yet isiZulu and Sesotho still trail English by 34 points.' },
      { id: 'l70', name: 'Llama-3.1 70B', sub: 'A100 GPU', v: [64, 73, 68, 61, 52], ins: 'The biggest jump from scale (+26.8 points) — mostly by finishing answers the 8B model cut off. A smaller gap partly reflects a lower English score.' }]]
  ];
  const ALL = GROUPS.flatMap(g => g[1]);
  const heat = $('#heat'), detail = $('#detail'), tip = $('#tip');
  // sequential emerald ramp (dark → bright as accuracy rises), dark-mode anchor
  const STOPS = [[0, [12, 30, 25]], [40, [13, 64, 48]], [70, [16, 128, 90]], [90, [37, 196, 137]], [100, [110, 231, 183]]];
  const ramp = v => {
    for (let i = 1; i < STOPS.length; i++) {
      if (v <= STOPS[i][0]) {
        const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], t = (v - a) / (b - a);
        return `rgb(${ca.map((c, k) => Math.round(c + (cb[k] - c) * t)).join(',')})`;
      }
    }
    return 'rgb(110,231,183)';
  };
  const head = `<div class="heat-head" aria-hidden="true"><span>setup</span>${SHORT.map((s, i) => `<span title="${LANGS[i]}">${s}</span>`).join('')}</div>`;
  heat.innerHTML = head + GROUPS.map(([g, rows]) => `<p class="heat-group">${esc(g)}</p>` + rows.map(r => `
    <button type="button" class="heat-row" role="option" aria-selected="false" data-id="${r.id}" aria-label="${esc(r.name)}, ${esc(r.sub)}: ${r.v.map((v, i) => LANGS[i] + ' ' + (r.range && r.range[i] ? '98 to 100' : v) + ' percent').join(', ')}">
      <span class="hr-name">${esc(r.name)}<small>${esc(r.sub)}</small></span>
      ${r.v.map((v, i) => `<span class="cell${r.range && r.range[i] ? ' sm' : ''}" data-l="${i}" style="--bgc:${ramp(v)};--fgc:${v >= 74 ? '#02130c' : '#e7f1ed'}">${r.range && r.range[i] ? '98–100' : v}</span>`).join('')}
    </button>`).join('')).join('');
  detail.innerHTML = `<div class="d-title"><b id="dName"></b><span id="dSub"></span></div>
    <div class="d-bars">${LANGS.map((L, i) => `<div class="d-row"><span>${L}</span><span class="d-track"><i class="d-fill"></i><i class="d-gap none"></i></span><span class="d-val" id="dv${i}"></span></div>`).join('')}</div>
    <div class="d-key"><span><i class="k1"></i>% correct</span><span><i class="k2"></i>points lost vs English</span></div>
    <p class="d-insight" id="dIns"></p>`;
  const rowsEl = $$('.heat-row', heat), fills = $$('.d-fill', detail), gaps = $$('.d-gap', detail);
  function select(id, focus) {
    const r = ALL.find(x => x.id === id);
    if (!r) return;
    rowsEl.forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === id)));
    $('#dName').textContent = r.name;
    $('#dSub').textContent = r.id === 'hosted' ? 'hosted · tools off' : r.sub + ' · 4-bit weights · greedy decoding';
    const en = r.v[0];
    r.v.forEach((v, i) => {
      const gap = Math.max(0, en - v);
      fills[i].style.setProperty('--w', v + '%');
      gaps[i].style.setProperty('--w', v + '%');
      gaps[i].style.setProperty('--g', gap + '%');
      gaps[i].classList.toggle('none', gap < 3);
      const val = r.range && r.range[i] ? '98–100%' : v + '%';
      $('#dv' + i).innerHTML = esc(val) + (gap >= 3 ? `<small>−${gap} pts</small>` : '');
    });
    $('#dIns').textContent = r.ins;
    if (focus) rowsEl.find(b => b.dataset.id === id).focus();
  }
  rowsEl.forEach((b, k) => {
    b.addEventListener('click', () => select(b.dataset.id));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = rowsEl[clamp(k + (e.key === 'ArrowDown' ? 1 : -1), 0, rowsEl.length - 1)]; select(n.dataset.id, true); }
    });
  });
  heat.addEventListener('pointermove', e => {
    const c = e.target.closest('.cell');
    if (!c) { tip.hidden = true; return; }
    const r = ALL.find(x => x.id === c.closest('.heat-row').dataset.id), i = +c.dataset.l;
    const ranged = r.range && r.range[i];
    tip.innerHTML = `<b>${esc(r.name)}</b> · ${esc(r.sub)}<br>${LANGS[i]}: <b>${ranged ? '98–100%' : r.v[i] + '%'}</b> ${ranged ? '(43–44 of 44 per setup)' : `(${Math.round(r.v[i] * 44 / 100)} of 44)`}`;
    tip.hidden = false;
    tip.style.left = clamp(e.clientX + 14, 8, window.innerWidth - tip.offsetWidth - 8) + 'px';
    tip.style.top = (e.clientY + 16) + 'px';
  });
  heat.addEventListener('pointerleave', () => { tip.hidden = true; });
  // start empty so bars grow in when the explorer scrolls into view
  fills.forEach(f => f.style.setProperty('--w', '0%'));
  onView(heat, () => select('q7c'), { threshold: 0.3 });
  $('#dName').textContent = 'Qwen2.5-Math 7B';

  // poster tilt
  const pb = $('#posterBtn'), pf = pb.querySelector('.poster-frame');
  if (FINE && !RM) {
    pb.addEventListener('pointermove', e => {
      const r = pb.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      pf.style.setProperty('--ry', (dx * 9).toFixed(2) + 'deg');
      pf.style.setProperty('--rx', (-dy * 7).toFixed(2) + 'deg');
    });
    pb.addEventListener('pointerleave', () => { pf.style.setProperty('--ry', '0deg'); pf.style.setProperty('--rx', '0deg'); });
  }
  pb.addEventListener('click', () => Docs.open('poster'));

  // cite
  const cb = $('#citeBtn'), box = $('#citeBox');
  cb.addEventListener('click', () => { box.hidden = !box.hidden; cb.setAttribute('aria-expanded', String(!box.hidden)); });
  $('#citeCopy').addEventListener('click', async () => {
    const ok = await copyText($('#citeText').textContent);
    const s = $('#citeCopy span');
    if (ok) s.textContent = 'copied ✓';
    else { const rg = document.createRange(); rg.selectNodeContents($('#citeText')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); s.textContent = 'selected — press ⌘/Ctrl+C'; }
    setTimeout(() => { s.textContent = 'copy BibTeX'; }, 2400);
  });
});

/* ---------------------------------------------------------------- skills */
const Skills = safe('skills', () => {
  const CAT = { core: 'core language', lang: 'languages', ml: 'ml & data', ai: 'ai tools', web: 'web', ops: 'devops & tools' };
  const R1 = [['java', 'Java'], ['javascript', 'JavaScript'], ['typescript', 'TypeScript'], ['c', 'C'], ['cpp', 'C++'], ['sql', 'SQL', 'PostgreSQL · Supabase'], ['html', 'HTML'], ['css', 'CSS']].map(a => ({ id: a[0], n: a[1], c: 'lang', note: a[2] }));
  const R2 = [['pytorch', 'PyTorch', 'ml'], ['claudecode', 'Claude Code', 'ai'], ['numpy', 'NumPy', 'ml'], ['cursor', 'Cursor', 'ai'], ['pandas', 'pandas', 'ml'], ['gpt', 'GPT', 'ai', null, 'png'], ['sklearn', 'scikit-learn', 'ml'], ['codex', 'Codex', 'ai', null, 'png'], ['matplotlib', 'Matplotlib', 'ml'], ['hermes', 'Hermes Agent', 'ai', null, 'png'], ['sympy', 'SymPy', 'ml'], ['jupyter', 'Jupyter', 'ml']].map(a => ({ id: a[0], n: a[1], c: a[2], mono: a[3], ext: a[4] }));
  const R3 = [['react', 'React', 'web'], ['azure', 'Azure', 'ops'], ['nextjs', 'Next.js', 'web'], ['vercel', 'Vercel', 'ops'], ['nodejs', 'Node.js', 'web'], ['render', 'Render', 'ops'], ['supabase', 'Supabase', 'web'], ['githubactions', 'GitHub Actions', 'ops'], ['git', 'Git', 'ops'], ['cicd', 'CI/CD', 'ops', null, 'i-loop'], ['github', 'GitHub', 'ops'], ['jest', 'Jest', 'ops', null, null, 'unit testing · TDD']].map(a => ({ id: a[0], n: a[1], c: a[2], mono: a[3], glyph: a[4], note: a[5] }));
  const CORE = { id: 'python', n: 'Python', c: 'core' };
  const ALL = [CORE, ...R1, ...R2, ...R3];
  const src = s => `assets/logos/${s.id}.${s.ext || 'svg'}`;
  const icon = s => s.mono ? `<span class="mono-ico">${s.mono}</span>` : s.glyph ? `<svg><use href="#${s.glyph}"/></svg>` : `<img src="${src(s)}" alt="" loading="lazy" width="24" height="24">`;
  const orbit = $('#orbit');
  const RINGS = [{ list: R1, rf: 0.43, dur: '80s', dir: 'normal', cdir: 'reverse', s: 'clamp(34px, 9.6cqw, 54px)', label: 'languages' },
                 { list: R2, rf: 0.68, dur: '110s', dir: 'reverse', cdir: 'normal', s: 'clamp(32px, 8.6cqw, 50px)', label: 'ml · ai' },
                 { list: R3, rf: 0.93, dur: '140s', dir: 'normal', cdir: 'reverse', s: 'clamp(32px, 8.4cqw, 50px)', label: 'web · devops' }];
  RINGS.forEach((R, ri) => {
    const ring = document.createElement('div');
    ring.className = 'ring';
    ring.dataset.label = R.label;
    ring.style.cssText = `--rf:${R.rf};--dur:${R.dur};--dir:${R.dir};--cdir:${R.cdir};--s:${R.s}`;
    ring.innerHTML = R.list.map((s, i) => `<div class="node" style="--a:${(360 / R.list.length) * i + ri * 17}deg"><button type="button" class="chip" data-id="${s.id}" data-c="${s.c}" aria-label="${esc(s.n)} — ${CAT[s.c]}"><span class="chip-in">${icon(s)}</span></button></div>`).join('');
    orbit.appendChild(ring);
  });
  const chips = $$('.chip', orbit);
  const coreImg = $('#coreImg'), coreName = $('#coreName'), coreCat = $('#coreCat'), core = $('#core');
  const coreSet = s => {
    if (s.mono || s.glyph) { coreImg.style.visibility = 'hidden'; } else { coreImg.style.visibility = ''; coreImg.src = src(s); }
    coreName.textContent = s.n;
    coreCat.textContent = s.note || CAT[s.c];
  };
  const coreReset = () => coreSet({ id: 'python', n: 'Python', c: 'core', note: 'core language' });

  // stack list
  const groups = { languages: ['python', ...R1.map(s => s.id)], 'ml & data': R2.filter(s => s.c === 'ml').map(s => s.id), 'ai tools': R2.filter(s => s.c === 'ai').map(s => s.id), web: R3.filter(s => s.c === 'web').map(s => s.id), 'devops & tools': R3.filter(s => s.c === 'ops').map(s => s.id) };
  const KEY = { languages: 'lang', 'ml & data': 'ml', 'ai tools': 'ai', web: 'web', 'devops & tools': 'ops' };
  const byId = id => ALL.find(s => s.id === id);
  $('#stackList').innerHTML = Object.entries(groups).map(([g, ids]) => `<div class="sl-group" data-g="${KEY[g]}"><h4>${esc(g)} <span>(${ids.length})</span></h4><div class="sl-items">${ids.map(id => { const s = byId(id); return `<span class="sl-item" data-id="${id}">${icon(s)}${esc(s.n)}</span>`; }).join('')}</div></div>`).join('') +
    `<div class="sl-group" data-g="ops"><h4>practices</h4><div class="sl-items"><span class="sl-item">Agile / Scrum</span><span class="sl-item">Test-driven development</span><span class="sl-item">Unit testing</span><span class="sl-item">Code review</span></div></div>`;
  const items = $$('.sl-item[data-id]');
  const hl = (id, on) => {
    chips.filter(c => c.dataset.id === id).forEach(c => c.classList.toggle('hl', on));
    items.filter(i => i.dataset.id === id).forEach(i => i.classList.toggle('hl', on));
    if (on) coreSet(byId(id)); else coreReset();
  };
  // index game
  const total = ALL.length;
  const syncIndex = () => {
    const set = new Set(Game.st.idx);
    chips.forEach(c => c.classList.toggle('idx', set.has(c.dataset.id)));
    items.forEach(i => i.classList.toggle('idx', set.has(i.dataset.id)));
    core.classList.toggle('idx', set.has('python'));
    const n = ALL.filter(s => set.has(s.id)).length;
    $('#indexCount').textContent = `${n}/${total}`;
    $('#indexBar').style.width = (n / total * 100) + '%';
    return n;
  };
  const index = id => {
    if (Game.st.idx.includes(id)) return;
    Game.st.idx.push(id); Game.save();
    const n = syncIndex();
    if (n === total) Game.unlock('collector');
    else if (n === 1) toast({ kicker: 'skills orbit', title: 'Module indexed', text: `Index all ${total} to unlock an achievement.`, icon: 'i-check' });
  };
  chips.forEach(c => {
    const id = c.dataset.id;
    c.addEventListener('pointerenter', () => hl(id, true));
    c.addEventListener('pointerleave', () => hl(id, false));
    c.addEventListener('focus', () => hl(id, true));
    c.addEventListener('blur', () => hl(id, false));
    c.addEventListener('click', () => { index(id); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); coreSet(byId(id)); });
  });
  core.addEventListener('click', () => index('python'));
  core.style.cursor = 'pointer';
  items.forEach(i => { i.addEventListener('pointerenter', () => hl(i.dataset.id, true)); i.addEventListener('pointerleave', () => hl(i.dataset.id, false)); });
  if (FINE) { orbit.addEventListener('pointerenter', () => orbit.classList.add('paused')); orbit.addEventListener('pointerleave', () => orbit.classList.remove('paused')); }
  // filters
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.filter;
    orbit.dataset.filter = f;
    chips.forEach(c => c.classList.toggle('match', f === 'all' || c.dataset.c === f));
    $$('.sl-group').forEach(g => g.classList.toggle('dim', f !== 'all' && g.dataset.g !== f));
  }));
  syncIndex();
  // concept marquee
  const C1 = ['LLM evaluation', 'multi-agent systems', 'agentic workflows', 'prompt engineering', 'mechanistic interpretability', 'activation patching', 'transformers', 'CNNs', 'Grad-CAM', 'squeeze-and-excitation', 'test-time augmentation'];
  const C2 = ['quantisation (GGUF)', 'bootstrap statistics', 'DBSCAN', 'PCA · t-SNE · UMAP', 'geospatial analysis', 'Gale–Shapley matching', 'data visualisation', 'system architecture', 'leadership', 'teamwork', 'teaching'];
  const fill = (el, arr) => { const h = arr.map(t => `<span>${esc(t)}</span>`).join(''); el.innerHTML = h + h; };
  fill($('#mq1'), C1); fill($('#mq2'), C2);
  return { syncIndex, groups: () => Object.fromEntries(Object.entries(groups).map(([g, ids]) => [g, ids.map(id => byId(id).n)])) };
});

/* ------------------------------------------------------- lab: draw a digit */
// An MLP (784-128-64-10) I trained on real MNIST digits; weights ship as int8 in digit-model.js.
const Digit = safe('digit', () => {
  const M = window.DIGIT_MODEL, root = $('#digitLab');
  if (!M || !root) return null;
  const A = M.arch;
  const bytes = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  const W = [0, 1, 2].map(l => {
    const q = new Int8Array(bytes(M.W[l]).buffer), nin = A[l], nout = A[l + 1], sc = M.S[l], w = new Float32Array(nin * nout);
    for (let i = 0; i < nin; i++) for (let j = 0; j < nout; j++) w[i * nout + j] = q[i * nout + j] * sc[j];
    return w;
  });
  const B = M.b.map(x => Float32Array.from(x));
  function forward(x) {
    const acts = [];
    let h = x;
    for (let l = 0; l < 3; l++) {
      const nin = A[l], nout = A[l + 1], o = Float32Array.from(B[l]), w = W[l];
      for (let i = 0; i < nin; i++) { const v = h[i]; if (!v) continue; const off = i * nout; for (let k = 0; k < nout; k++) o[k] += v * w[off + k]; }
      if (l < 2) { for (let k = 0; k < nout; k++) if (o[k] < 0) o[k] = 0; acts.push(o); }
      h = o;
    }
    let mx = -Infinity; for (const z of h) mx = Math.max(mx, z);
    const e = Array.from(h, z => Math.exp(z - mx)), s = e.reduce((a, c) => a + c, 0);
    return { h1: acts[0], h2: acts[1], p: e.map(v => v / s) };
  }

  /* canvases: the visible pad, a hidden white-on-black ink copy, and 28x28 working buffers */
  const pad = $('#padCanvas'), pctx = pad.getContext('2d');
  const S = 280, LW = 0.075;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  const ink = mk(S), ictx = ink.getContext('2d', { willReadFrequently: true });
  const mid = mk(80), t28 = mk(28), c28 = mk(28);
  const tctx = t28.getContext('2d', { willReadFrequently: true }), cctx = c28.getContext('2d', { willReadFrequently: true });
  let strokes = [], drawing = false, mode = 'empty', exShow = null, exInk = null, padW = 0, lastPred = 0, rafId = 0, lastEx = -1;

  function path(ctx, pts, size) {
    if (pts.length === 1) { ctx.beginPath(); ctx.arc(pts[0][0] * size, pts[0][1] * size, LW * size / 2, 0, 6.2832); ctx.fill(); return; }
    ctx.beginPath(); ctx.moveTo(pts[0][0] * size, pts[0][1] * size);
    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0] * size, pts[i][1] * size, (pts[i][0] + pts[i + 1][0]) / 2 * size, (pts[i][1] + pts[i + 1][1]) / 2 * size);
    const L = pts[pts.length - 1]; ctx.lineTo(L[0] * size, L[1] * size); ctx.stroke();
  }
  function render() {
    rafId = 0;
    if (!padW) return;
    pctx.clearRect(0, 0, padW, padW);
    if (mode === 'example' && exShow) { pctx.imageSmoothingEnabled = true; pctx.shadowColor = 'rgba(52,211,153,.6)'; pctx.shadowBlur = 14; pctx.drawImage(exShow, 0, 0, padW, padW); pctx.shadowBlur = 0; return; }
    pctx.lineCap = 'round'; pctx.lineJoin = 'round'; pctx.lineWidth = LW * padW;
    pctx.strokeStyle = pctx.fillStyle = '#6ee7b7';
    pctx.shadowColor = 'rgba(52,211,153,.7)'; pctx.shadowBlur = 14;
    for (const s of strokes) path(pctx, s, padW);
    pctx.shadowBlur = 0;
  }
  const queue = () => { if (!rafId) rafId = requestAnimationFrame(render); };
  function sizePad() {
    const r = pad.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    padW = r.width; pad.width = Math.round(r.width * dpr); pad.height = Math.round(r.width * dpr);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  /* MNIST-style preprocessing: crop to the ink, fit the longest side to 20px, centre of mass at (14, 14) */
  function preprocess() {
    ictx.fillStyle = '#000'; ictx.fillRect(0, 0, S, S);
    if (mode === 'example' && exInk) { ictx.imageSmoothingEnabled = true; ictx.drawImage(exInk, 0, 0, S, S); }
    else { ictx.lineCap = 'round'; ictx.lineJoin = 'round'; ictx.lineWidth = LW * S; ictx.strokeStyle = ictx.fillStyle = '#fff'; for (const s of strokes) path(ictx, s, S); }
    const d = ictx.getImageData(0, 0, S, S).data;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = 20 / Math.max(bw, bh), dw = Math.max(1, bw * k), dh = Math.max(1, bh * k);
    mid.width = Math.max(1, Math.ceil(dw * 4)); mid.height = Math.max(1, Math.ceil(dh * 4));
    const mctx = mid.getContext('2d'); mctx.imageSmoothingEnabled = true; mctx.imageSmoothingQuality = 'high';
    mctx.drawImage(ink, x0, y0, bw, bh, 0, 0, mid.width, mid.height);
    tctx.fillStyle = '#000'; tctx.fillRect(0, 0, 28, 28); tctx.imageSmoothingEnabled = true; tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(mid, 0, 0, mid.width, mid.height, (28 - dw) / 2, (28 - dh) / 2, dw, dh);
    let g = tctx.getImageData(0, 0, 28, 28).data, sx = 0, sy = 0, m = 0;
    for (let i = 0; i < 784; i++) { const v = g[i * 4] / 255; m += v; sx += v * (i % 28); sy += v * ((i / 28) | 0); }
    if (m <= 0) return null;
    cctx.fillStyle = '#000'; cctx.fillRect(0, 0, 28, 28); cctx.imageSmoothingEnabled = true;
    cctx.drawImage(t28, 14 - sx / m, 14 - sy / m);
    g = cctx.getImageData(0, 0, 28, 28).data;
    const x = new Float32Array(784); let mx = 0;
    for (let i = 0; i < 784; i++) { x[i] = g[i * 4] / 255; if (x[i] > mx) mx = x[i]; }
    if (mx > 0 && mx < 1) for (let i = 0; i < 784; i++) x[i] = Math.min(1, x[i] / mx);
    return x;
  }

  /* ---------------------------------------------------------------------------------
     Live network diagram: pixels -> 16 of the 128 layer-1 neurons -> 12 of the 64 layer-2
     neurons -> 10 outputs. Node brightness is the real activation; a line lights up when a
     neuron is actively pushing the next one up (activation x weight > 0). */
  const Net = !M.viz ? { set() {}, resize() {} } : (() => {
    const V = M.viz, S1 = V.l1, S2 = V.l2, N1 = S1.length, N2 = S2.length, n1 = A[1], n2 = A[2];
    const stage = $('#netStage'), cv = $('#netCanvas'), cx = cv.getContext('2d'), host = stage.parentElement;
    const heads = $$('.nh', stage), caps = $$('.nc', stage), tile = $('#guessDigit'), tip = $('#tip');
    const glow = mk(64);
    {
      const g = glow.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(52,211,153,.85)'); gr.addColorStop(0.3, 'rgba(52,211,153,.3)'); gr.addColorStop(1, 'rgba(52,211,153,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    }
    const inImg = mk(28), ix = inImg.getContext('2d'), inData = ix.createImageData(28, 28);
    const tgt = { a1: new Float32Array(N1), a2: new Float32Array(N2), p: new Float32Array(10) };
    const cur = { x: new Float32Array(784), a1: new Float32Array(N1), a2: new Float32Array(N2), p: new Float32Array(10) };
    const E = [new Map(), new Map(), new Map()];   // pixels->L1, L1->L2, L2->outputs; key -> { a, b, s (shown), t (target) }
    let G = null, base = null, dpr = 1, top = -1, has = false, parts = [], energy = 0, acc = 0, raf = 0, last = 0;
    let inView = false, hov = null, pinned = false, dirtyIn = true;

    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

    function layout() {
      const W = stage.clientWidth;
      if (!W) return false;
      const g = { W, vert: W < 600 };
      if (!g.vert) {
        const H = Math.round(clamp(W * 0.54, 330, 430)), T = 46, Bm = 30, span = H - T - Bm, cy = T + span / 2;
        const s = 28 * clamp(Math.round(W * 0.165 / 28), 3, 5), ts = Math.round(clamp(W * 0.1, 56, 80));
        const ro = clamp(span / 10 * 0.36, 9, 12), barW = Math.round(clamp(W * 0.1, 44, 80)), pctW = 32;
        g.tile = { x: W - ts - 2, y: Math.round(cy - ts / 2), s: ts };
        const xo = g.tile.x - 44 - pctW - 6 - barW - 8 - ro;
        g.inp = { x: 4, y: Math.round(cy - s / 2), s };
        const d = xo - (4 + s), x1 = 4 + s + d * 0.35, x2 = 4 + s + d * 0.69;
        const col = (n, x, rmax) => { const pitch = span / n; return Array.from({ length: n }, (_, i) => ({ x, y: T + pitch * (i + 0.5), r: Math.min(rmax, pitch * 0.34) })); };
        g.n1 = col(N1, x1, 7.5); g.n2 = col(N2, x2, 9); g.no = col(10, xo, ro);
        g.bar = { x: xo + ro + 8, w: barW }; g.pctX = g.bar.x + barW + 6; g.h = H;
        g.hx = [g.inp.x + s / 2, x1, x2, (xo - ro + g.tile.x + ts) / 2];
        g.cx = [g.inp.x + s / 2, x1, x2, (xo - ro + g.pctX + pctW) / 2];
        g.capY = H - Bm + 8; g.inY = cy;
      } else {
        const s = 28 * clamp(Math.round(W * 0.27 / 28), 2, 4), iy = 28, px = 4;
        g.inp = { x: Math.round(W / 2 - s / 2), y: iy, s };
        const y1 = iy + s + 62, y2 = y1 + 72, yo = y2 + 78;
        const row = (n, y, rmax) => { const pitch = (W - px * 2) / n; return Array.from({ length: n }, (_, i) => ({ x: px + pitch * (i + 0.5), y, r: Math.min(rmax, pitch * 0.34) })); };
        g.n1 = row(N1, y1, 7); g.n2 = row(N2, y2, 8.5); g.no = row(10, yo, 12);
        g.pctY = yo + g.no[0].r + 12;
        const ts = 56; g.tile = { x: Math.round(W / 2 - ts / 2), y: Math.round(g.pctY + 24), s: ts };
        g.h = g.tile.y + ts + 4;
        g.hy = [11, (iy + s + y1) / 2, (y1 + y2) / 2, (y2 + yo) / 2];
        g.inY = iy + s / 2;
      }
      G = g;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.style.height = g.h + 'px';
      cv.width = Math.round(W * dpr); cv.height = Math.round(g.h * dpr);
      stage.classList.toggle('v', g.vert); host.classList.toggle('v', g.vert);
      host.style.setProperty('--in-y', g.inY + 'px');
      tile.style.setProperty('--tx', g.tile.x + 'px'); tile.style.setProperty('--ty', g.tile.y + 'px'); tile.style.setProperty('--ts', g.tile.s + 'px');
      labels(); buildBase(); dirtyIn = true;
      return true;
    }
    function labels() {
      const g = G;
      heads.forEach(h => { h.classList.remove('wrap'); h.style.maxWidth = ''; h.style.left = '0px'; });
      if (g.vert) {
        heads.forEach((h, c) => { h.style.top = g.hy[c] + 'px'; });
        caps.forEach((h, c) => { h.style.left = g.W + 'px'; h.style.top = g.hy[c] + 'px'; });
        return;
      }
      const place = () => heads.map((h, c) => { const w = h.offsetWidth, x = clamp(g.hx[c], w / 2, g.W - w / 2); return [x - w / 2, x + w / 2, x]; });
      let P = place();
      for (let c = 0; c < 3; c++) {
        if (P[c][1] + 6 <= P[c + 1][0]) continue;
        const m = Math.max(70, g.hx[c + 1] - g.hx[c] - 6);
        [c, c + 1].forEach(k => { heads[k].classList.add('wrap'); heads[k].style.maxWidth = m + 'px'; });
      }
      P = place();
      heads.forEach((h, c) => { h.style.left = P[c][2] + 'px'; h.style.top = '0px'; });
      caps.forEach((h, c) => { const w = h.offsetWidth; h.style.top = g.capY + 'px'; h.style.left = clamp(g.cx[c], w / 2, g.W - w / 2) + 'px'; });
    }
    function buildBase() {
      const g = G, s = g.inp.s;
      base = mk(cv.width, cv.height);
      const b = base.getContext('2d');
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.lineWidth = 1; b.strokeStyle = 'rgba(110,231,183,.055)';
      b.beginPath();
      for (let k = 0; k < 8; k++) {
        const x = g.vert ? g.inp.x + s * (k + 0.5) / 8 : g.inp.x + s, y = g.vert ? g.inp.y + s : g.inp.y + s * (k + 0.5) / 8;
        for (const n of g.n1) { b.moveTo(x, y); b.lineTo(n.x, n.y); }
      }
      for (const u of g.n1) for (const n of g.n2) { b.moveTo(u.x, u.y); b.lineTo(n.x, n.y); }
      for (const u of g.n2) for (const n of g.no) { b.moveTo(u.x, u.y); b.lineTo(n.x, n.y); }
      b.stroke();
      rr(b, g.inp.x - 3, g.inp.y - 3, s + 6, s + 6, 7);
      b.fillStyle = '#040909'; b.fill(); b.strokeStyle = 'rgba(110,231,183,.24)'; b.stroke();
      if (!g.vert) { b.fillStyle = 'rgba(110,231,183,.07)'; for (const n of g.no) { rr(b, g.bar.x, n.y - 3, g.bar.w, 6, 3); b.fill(); } }
    }

    /* new prediction -> targets for nodes and signal lines */
    function put(map, raw, mx) {
      for (const [a, b, c] of raw) {
        const t = Math.min(1, c / mx);
        if (t < 0.05) continue;
        const key = a * 1000 + b, e = map.get(key);
        if (e) e.t = t; else map.set(key, { a, b, s: RM ? t : 0, t });
      }
      if (RM) map.forEach((e, k) => { e.s = e.t; if (!e.t) map.delete(k); });
    }
    function set(x, h1, h2, p, final) {
      has = !!x;
      E.forEach(m => m.forEach(e => { e.t = 0; }));
      if (!x) {
        cur.x.fill(0); tgt.a1.fill(0); tgt.a2.fill(0); tgt.p.fill(0); top = -1; parts = []; energy = 0;
        E.forEach(m => put(m, [], 1)); dirtyIn = true; face(null); kick(); return;
      }
      cur.x.set(x); dirtyIn = true;
      for (let k = 0; k < N1; k++) tgt.a1[k] = Math.min(1, h1[S1[k]] / V.p1[k]);
      for (let k = 0; k < N2; k++) tgt.a2[k] = Math.min(1, h2[S2[k]] / V.p2[k]);
      tgt.p.set(p);
      top = 0; for (let d = 1; d < 10; d++) if (p[d] > p[top]) top = d;
      const lit = []; for (let i = 0; i < 784; i++) if (x[i] > 0.2) lit.push(i);
      const r0 = []; let m0 = 0;
      for (let k = 0; k < N1; k++) {
        const a = tgt.a1[k]; if (a < 0.06) continue;
        const want = Math.round(2 + 7 * a), j = S1[k], best = [];
        for (const i of lit) {
          const c = x[i] * W[0][i * n1 + j];
          if (c <= 0 || (best.length === want && c <= best[want - 1][0])) continue;
          if (best.length === want) best.pop();
          best.push([c, i]); best.sort((u, v) => v[0] - u[0]);
        }
        for (const [c, i] of best) { const v = c * (0.35 + 0.65 * a); r0.push([i, k, v]); if (v > m0) m0 = v; }
      }
      put(E[0], r0, Math.max(m0, V.norm[0] * 0.5));
      const r1 = []; let m1 = 0;
      for (let k = 0; k < N1; k++) {
        const hv = h1[S1[k]]; if (hv <= 0) continue;
        const off = S1[k] * n2;
        for (let q = 0; q < N2; q++) { const c = hv * W[1][off + S2[q]]; if (c > 0) { r1.push([k, q, c]); if (c > m1) m1 = c; } }
      }
      put(E[1], r1, Math.max(m1, V.norm[1] * 0.5));
      const r2 = []; let m2 = 0;
      for (let q = 0; q < N2; q++) {
        const hv = h2[S2[q]]; if (hv <= 0) continue;
        const off = S2[q] * 10;
        for (let d = 0; d < 10; d++) { const c = hv * W[2][off + d]; if (c > 0) { r2.push([q, d, c]); if (c > m2) m2 = c; } }
      }
      put(E[2], r2, Math.max(m2, V.norm[2] * 0.5));
      if (RM) { cur.a1.set(tgt.a1); cur.a2.set(tgt.a2); cur.p.set(tgt.p); }
      energy = final ? 1 : Math.max(energy, 0.75);
      if (final && !RM) for (let n = 0; n < 16; n++) spawn();
      face(top);
      kick();
    }
    function face(d) {
      const txt = d == null ? '?' : String(d);
      tile.classList.toggle('empty', d == null);
      if (tile.textContent === txt) return;
      tile.textContent = txt;
      if (d != null && !RM) { tile.classList.remove('pop'); void tile.offsetWidth; tile.classList.add('pop'); }
    }

    /* signals travelling through the network */
    const pickW = list => { let tot = 0; for (const e of list) tot += e.s * e.s; let r = Math.random() * tot; for (const e of list) { r -= e.s * e.s; if (r <= 0) return e; } return list[list.length - 1]; };
    function spawn() {
      if (!E[0].size || parts.length > 90) return;
      const e = pickW([...E[0].values()]);
      parts.push({ l: 0, a: e.a, b: e.b, t: 0, d: 430 + Math.random() * 170 });
    }
    function hop(p) {
      if (p.l === 2) return false;
      const opts = []; E[p.l + 1].forEach(e => { if (e.a === p.b && e.s > 0.1) opts.push(e); });
      if (!opts.length) return false;
      const e = pickW(opts);
      p.l++; p.a = e.a; p.b = e.b; p.t = 0; p.d = 430 + Math.random() * 170;
      return true;
    }
    const pix = i => [G.inp.x + ((i % 28) + 0.5) * G.inp.s / 28, G.inp.y + (((i / 28) | 0) + 0.5) * G.inp.s / 28];
    function ends(l, a, b) {
      if (l === 0) { const p = pix(a), n = G.n1[b]; return [p[0], p[1], n.x, n.y]; }
      const u = l === 1 ? G.n1[a] : G.n2[a], n = l === 1 ? G.n2[b] : G.no[b];
      return [u.x, u.y, n.x, n.y];
    }

    /* animation */
    function kick() { if (!raf && inView && G) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function ease(dt) {
      const k = RM ? 1 : 1 - Math.exp(-dt / 120);
      let mv = false;
      const L = (c, t) => { for (let i = 0; i < c.length; i++) { const d = t[i] - c[i]; if (d > 0.003 || d < -0.003) { c[i] += d * k; mv = true; } else c[i] = t[i]; } };
      L(cur.a1, tgt.a1); L(cur.a2, tgt.a2); L(cur.p, tgt.p);
      E.forEach(m => m.forEach((e, key) => { const d = e.t - e.s; if (d > 0.004 || d < -0.004) { e.s += d * k; mv = true; } else { e.s = e.t; if (!e.t) m.delete(key); } }));
      return mv;
    }
    function frame(now) {
      raf = 0;
      const dt = Math.min(50, Math.max(0, now - last)); last = now;
      const mv = ease(dt);
      if (!RM && has) {
        energy *= Math.exp(-dt / 1200);
        acc += dt / 1000 * (2.2 + 46 * energy);
        while (acc >= 1) { acc -= 1; spawn(); }
      }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt / p.d; if (p.t >= 1 && !hop(p)) parts.splice(i, 1); }
      draw(now);
      if (inView && (mv || parts.length || (has && !RM))) raf = requestAnimationFrame(frame);
    }

    /* drawing */
    function node(n, a, hi) {
      const v = Math.pow(Math.max(0, a), 0.85);
      if (v > 0.04) { const gs = n.r * (2.6 + 2.2 * v); cx.globalAlpha = Math.min(1, v); cx.drawImage(glow, n.x - gs, n.y - gs, gs * 2, gs * 2); cx.globalAlpha = 1; }
      cx.beginPath(); cx.arc(n.x, n.y, n.r, 0, 6.2832);
      cx.fillStyle = `rgb(${(10 + 42 * v) | 0},${(20 + 191 * v) | 0},${(22 + 131 * v) | 0})`; cx.fill();
      cx.lineWidth = hi ? 2 : 1; cx.strokeStyle = hi ? '#e7f1ed' : `rgba(110,231,183,${(0.3 + 0.6 * v).toFixed(3)})`; cx.stroke();
    }
    const touches = (l, e, h) => (l === 0 && h.l === 1 && e.b === h.i) || (l === 1 && ((h.l === 1 && e.a === h.i) || (h.l === 2 && e.b === h.i))) || (l === 2 && ((h.l === 2 && e.a === h.i) || (h.l === 3 && e.b === h.i)));
    function draw(now) {
      const g = G;
      if (!g || !base) return;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(base, 0, 0);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* 784 input pixels */
      if (dirtyIn) {
        const d = inData.data;
        for (let i = 0; i < 784; i++) { const v = cur.x[i]; d[i * 4] = 4 + 106 * v; d[i * 4 + 1] = 9 + 222 * v; d[i * 4 + 2] = 9 + 174 * v; d[i * 4 + 3] = 255; }
        ix.putImageData(inData, 0, 0); dirtyIn = false;
      }
      const I = g.inp, q = I.s / 28;
      cx.imageSmoothingEnabled = false; cx.drawImage(inImg, I.x, I.y, I.s, I.s); cx.imageSmoothingEnabled = true;
      cx.lineWidth = 1; cx.strokeStyle = 'rgba(110,231,183,.06)'; cx.beginPath();
      for (let i = 1; i < 28; i++) { const o = Math.round(i * q); cx.moveTo(I.x + o, I.y); cx.lineTo(I.x + o, I.y + I.s); cx.moveTo(I.x, I.y + o); cx.lineTo(I.x + I.s, I.y + o); }
      cx.stroke();
      /* signal lines */
      const hl = hov && hov.l >= 1 ? hov : null;
      cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
      E.forEach((m, l) => m.forEach(e => {
        let a = e.s;
        if (a < 0.02) return;
        if (hl) a *= touches(l, e, hl) ? 1.4 : 0.15;
        const P = ends(l, e.a, e.b);
        cx.strokeStyle = `rgba(52,211,153,${Math.min(0.95, 0.06 + 0.8 * a).toFixed(3)})`; cx.lineWidth = 0.6 + 1.5 * e.s;
        cx.beginPath(); cx.moveTo(P[0], P[1]); cx.lineTo(P[2], P[3]); cx.stroke();
      }));
      if (has && top >= 0) link(now);
      for (const p of parts) {
        const P = ends(p.l, p.a, p.b), t = Math.min(1, p.t), x = P[0] + (P[2] - P[0]) * t, y = P[1] + (P[3] - P[1]) * t;
        cx.drawImage(glow, x - 7, y - 7, 14, 14);
        cx.fillStyle = '#d1fae5'; cx.beginPath(); cx.arc(x, y, 1.5, 0, 6.2832); cx.fill();
      }
      cx.globalCompositeOperation = 'source-over';
      /* neurons */
      g.n1.forEach((n, k) => node(n, cur.a1[k], hl && hl.l === 1 && hl.i === k));
      g.n2.forEach((n, k) => node(n, cur.a2[k], hl && hl.l === 2 && hl.i === k));
      outputs(hl);
    }
    function link(now) {
      const g = G, n = g.no[top], a = Math.min(1, cur.p[top] * 1.2);
      let P;
      if (!g.vert) { const x0 = g.pctX + 36, x3 = g.tile.x - 3, y3 = g.tile.y + g.tile.s / 2; P = [x0, n.y, x0 + 16, n.y, x3 - 16, y3, x3, y3]; }
      else { const y0 = g.pctY + 9, x3 = g.tile.x + g.tile.s / 2, y3 = g.tile.y - 3; P = [n.x, y0, n.x, y0 + 12, x3, y3 - 12, x3, y3]; }
      cx.save();
      cx.setLineDash([2, 5]); cx.lineDashOffset = RM ? 0 : -now / 45;
      cx.strokeStyle = `rgba(110,231,183,${(0.2 + 0.65 * a).toFixed(3)})`; cx.lineWidth = 1.6;
      cx.beginPath(); cx.moveTo(P[0], P[1]); cx.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]); cx.stroke();
      cx.restore();
    }
    function outputs(hl) {
      const g = G, fs = Math.round(clamp(g.no[0].r * 1.05, 10, 13));
      cx.textBaseline = 'middle';
      g.no.forEach((n, d) => {
        const p = cur.p[d], v = Math.pow(p, 0.55), win = has && d === top, pct = has ? Math.round(p * 100) : 0;
        node(n, v, hl && hl.l === 3 && hl.i === d);
        if (win) { cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(167,243,208,.85)'; cx.beginPath(); cx.arc(n.x, n.y, n.r + 3.5, 0, 6.2832); cx.stroke(); }
        cx.textAlign = 'center'; cx.font = `600 ${fs}px Geist, system-ui, sans-serif`;
        cx.fillStyle = v > 0.55 ? '#022c22' : win ? '#e7f1ed' : '#a9bcb5';
        cx.fillText(String(d), n.x, n.y + 0.5);
        const col = win ? '#e7f1ed' : pct ? '#71877f' : '#46584f';
        if (!g.vert) {
          const w = g.bar.w * p;
          if (w > 0.6) {
            if (win) { cx.shadowColor = 'rgba(52,211,153,.7)'; cx.shadowBlur = 10; }
            cx.fillStyle = win ? '#34d399' : '#1d6b51'; rr(cx, g.bar.x, n.y - 3, Math.max(4, w), 6, 3); cx.fill();
            cx.shadowBlur = 0;
          }
          cx.textAlign = 'left'; cx.font = `${win ? 600 : 400} 11px "JetBrains Mono", ui-monospace, monospace`;
          cx.fillStyle = col; cx.fillText(pct + '%', g.pctX, n.y + 0.5);
        } else {
          cx.font = `${win ? 600 : 400} 10px "JetBrains Mono", ui-monospace, monospace`;
          cx.fillStyle = col; cx.fillText(pct + '%', n.x, g.pctY);
        }
      });
    }

    /* hover or tap a neuron to see what it fires for */
    const tipImg = (L, k) => {
      const px = bytes(V['im' + L][k]), c = mk(28), x = c.getContext('2d'), id = x.createImageData(28, 28);
      for (let i = 0; i < 784; i++) { const v = px[i] / 255; id.data[i * 4] = 5 + 105 * v; id.data[i * 4 + 1] = 11 + 220 * v; id.data[i * 4 + 2] = 12 + 171 * v; id.data[i * 4 + 3] = 255; }
      x.putImageData(id, 0, 0);
      const big = mk(96), bc = big.getContext('2d'); bc.imageSmoothingEnabled = true; bc.imageSmoothingQuality = 'high'; bc.drawImage(c, 0, 0, 96, 96);
      return big;
    };
    const likes = ks => 'mostly ' + (ks.length === 1 ? ks[0] + 's' : ks.slice(0, -1).map(d => d + 's').join(', ') + ' and ' + ks[ks.length - 1] + 's');
    function nearest(px, py) {
      const g = G; let best = null, bd = 1e9;
      const scan = (arr, l) => arr.forEach((n, i) => { const d = Math.hypot(px - n.x, py - n.y); if (d < n.r + 7 && d < bd) { bd = d; best = { l, i }; } });
      scan(g.n1, 1); scan(g.n2, 2); scan(g.no, 3);
      if (!best && px >= g.inp.x && px <= g.inp.x + g.inp.s && py >= g.inp.y && py <= g.inp.y + g.inp.s) best = { l: 0, i: 0 };
      return best;
    }
    const same = (u, v) => (!u && !v) || (u && v && u.l === v.l && u.i === v.i);
    function showTip(h) {
      if (!tip) return;
      const g = G; let ax, ay;
      tip.innerHTML = ''; tip.dataset.owner = 'net';
      if (h.l === 1 || h.l === 2) {
        const L = h.l, k = h.i, n = (L === 1 ? g.n1 : g.n2)[k], a = (L === 1 ? cur.a1 : cur.a2)[k];
        tip.appendChild(tipImg(L, k));
        const t = document.createElement('div');
        t.innerHTML = `<b>Neuron ${(L === 1 ? S1 : S2)[k] + 1} of ${A[L]}</b> · layer ${L}<br>Fires for drawings like this, ${likes(V['k' + L][k])}.<span class="tip-a">Firing now: <b class="t-em">${Math.round(a * 100)}%</b></span>`;
        tip.appendChild(t); ax = n.x; ay = n.y - n.r;
      } else if (h.l === 3) {
        const n = g.no[h.i];
        tip.innerHTML = `<b>Output for ${h.i}</b><br>Gets ${has ? Math.round(cur.p[h.i] * 100) : 0}% of the vote. The brightest output is the answer.`;
        ax = n.x; ay = n.y - n.r;
      } else {
        tip.innerHTML = '<b>784 inputs</b><br>Your drawing, shrunk to 28 × 28 pixels. Each pixel’s brightness is one number the network reads.';
        ax = g.inp.x + g.inp.s / 2; ay = g.inp.y;
      }
      tip.hidden = false;
      const r = cv.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, X = r.left + ax, Y = r.top + ay;
      tip.style.left = clamp(X - tw / 2, 8, window.innerWidth - tw - 8) + 'px';
      tip.style.top = (Y - th - 12 > 8 ? Y - th - 12 : Y + 26) + 'px';
    }
    function hideTip() { if (tip && tip.dataset.owner === 'net') { tip.hidden = true; delete tip.dataset.owner; } }
    function setHover(h, pin) { hov = h; pinned = !!(h && pin); cv.classList.toggle('hot', !!h); if (h) showTip(h); else hideTip(); kick(); if (!inView) draw(performance.now()); }
    const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || pinned || !G) return;
      const h = nearest(...local(e));
      if (!same(h, hov)) setHover(h, false);
    });
    cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pinned && hov) setHover(null); });
    cv.addEventListener('click', e => {
      if (!G) return;
      e.stopPropagation();
      const h = nearest(...local(e));
      if (h && !(pinned && same(h, hov))) setHover(h, true); else setHover(null);
    });
    document.addEventListener('click', e => { if (pinned && !cv.contains(e.target)) setHover(null); });
    window.addEventListener('scroll', () => { if (hov && tip && !tip.hidden) setHover(null); }, { passive: true });

    function resize() { if (layout()) { kick(); if (!inView || RM) draw(performance.now()); } }
    if ('ResizeObserver' in window) new ResizeObserver(() => resize()).observe(stage);
    window.addEventListener('resize', resize, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (G) { labels(); draw(performance.now()); } });
    onView(stage, vis => { inView = vis; if (vis) kick(); }, { toggle: true, threshold: 0 });
    resize();
    if (/[?&]debug\b/.test(location.search)) window.__net = { geom: () => G, cur, E, parts: () => parts };
    return { set, resize };
  })();

  /* answer text + small badge on the pad */
  const gT = $('#guessText'), pg = $('#padGuess'), track = $('#dgTrack');
  track.innerHTML = Array.from({ length: 10 }, (_, d) => `<span data-d="${d}" title="${d} not read yet">${d}</span>`).join('');
  function showGuess(p, top, final) {
    if (!p) { delete gT.dataset.live; gT.textContent = 'Draw a digit to begin.'; pg.hidden = true; return; }
    pg.hidden = false; pg.querySelector('b').textContent = top; pg.querySelector('i').textContent = Math.round(p[top] * 100) + '%';
    if (!final) { if (gT.dataset.live !== String(top)) { gT.dataset.live = top; gT.innerHTML = `Reading… looks like a <b>${top}</b> so far.`; } return; }
    delete gT.dataset.live;
    const c = Math.round(p[top] * 100);
    gT.innerHTML = c >= 85 ? `I’m <b>${c}%</b> sure that’s a <b>${top}</b>.` : c >= 50 ? `Probably a <b>${top}</b>, ${c}% sure.` : `Hmm… maybe a <b>${top}</b>? Only ${c}% sure. Try drawing it bigger.`;
  }
  function sync() {
    const set = new Set(Game.st.digits);
    [...track.children].forEach(s => { const on = set.has(s.dataset.d); s.classList.toggle('got', on); s.title = on ? `${s.dataset.d} read ✓` : `${s.dataset.d} not read yet`; });
    $('#dgCount').textContent = `${set.size}/10`;
  }
  function credit(top, conf) {
    const k = String(top);
    if (conf < 0.7 || Game.st.digits.includes(k)) return;
    Game.st.digits.push(k); Game.save(); sync();
    if (Game.st.digits.length === 10) Game.unlock('mind');
  }
  function predict(final) {
    const x = preprocess();
    if (!x) { clearViews(); return; }
    const { h1, h2, p } = forward(x);
    let top = 0; for (let d = 1; d < 10; d++) if (p[d] > p[top]) top = d;
    Net.set(x, h1, h2, p, final);
    showGuess(p, top, final);
    if (final && mode === 'draw') credit(top, p[top]);
  }
  function clearViews() { Net.set(null); showGuess(null); }
  const hint = $('#padHint');
  const setHint = (txt, on) => { hint.querySelector('span').textContent = txt; hint.classList.toggle('off', !on); };

  /* drawing */
  const pos = e => { const r = pad.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (mode !== 'draw') { strokes = []; mode = 'draw'; }
    try { pad.setPointerCapture(e.pointerId); } catch (err) { /* capture unsupported */ }
    drawing = true; strokes.push([pos(e)]); setHint('', false); queue();
  });
  pad.addEventListener('pointermove', e => {
    if (!drawing) return;
    const s = strokes[strokes.length - 1];
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) s.push(pos(ev));
    queue();
    const now = performance.now();
    if (now - lastPred > 90) { lastPred = now; predict(false); }
  });
  const end = () => { if (!drawing) return; drawing = false; predict(true); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => pad.addEventListener(t, end));
  function clear() { strokes = []; mode = 'empty'; queue(); clearViews(); setHint('draw a digit here', true); }
  const img28 = px => {
    const c = mk(28), x = c.getContext('2d'), id = x.createImageData(28, 28);
    for (let i = 0; i < 784; i++) { const v = px[i]; id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0); return c;
  };
  function inkify(px) {
    const src = img28(px), big = mk(168), bx = big.getContext('2d');
    bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = 'high'; bx.drawImage(src, 0, 0, 168, 168);
    const id = bx.getImageData(0, 0, 168, 168), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = d[i] / 255, a = Math.min(1, Math.max(0, (v - 0.22) / 0.33));
      d[i] = 110; d[i + 1] = 231; d[i + 2] = 183; d[i + 3] = Math.round(a * a * (3 - 2 * a) * 255);
    }
    bx.putImageData(id, 0, 0); return big;
  }
  function example() {
    const ex = M.examples;
    let k = (Math.random() * ex.length) | 0;
    for (let n = 0; n < 8 && ex[k].d === lastEx; n++) k = (Math.random() * ex.length) | 0;
    lastEx = ex[k].d;
    const px = bytes(ex[k].px);
    exShow = inkify(px); exInk = img28(px);
    strokes = []; mode = 'example'; pad.dataset.example = ex[k].d; queue();
    setHint('real handwritten digit · draw yours', true);
    predict(true);
  }
  $('#padClear').addEventListener('click', clear);
  $('#padExample').addEventListener('click', example);

  if ('ResizeObserver' in window) new ResizeObserver(sizePad).observe(pad);
  window.addEventListener('resize', sizePad, { passive: true });
  sizePad(); clearViews(); sync();
  onView(root, () => { if (mode === 'empty') example(); }, { threshold: 0.35 });
  return { sync, example, clear, predict, forward, net: Net };
});

/* ---------------------------------------------------------------- contact */
safe('contact', () => {
  const cb = $('#copyEmail');
  cb.addEventListener('click', async () => {
    const ok = await copyText(EMAIL);
    const s = cb.querySelector('span');
    if (ok) s.textContent = 'copied ✓';
    else { const rg = document.createRange(); rg.selectNodeContents($('#emailLink')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); s.textContent = 'selected — press ⌘/Ctrl+C'; }
    Game.unlock('handshake');
    setTimeout(() => { s.textContent = 'copy address'; }, 2600);
  });
  const f = $('#compose'), log = $('#composeLog');
  f.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#cName'), mail = $('#cEmail'), msg = $('#cMsg');
    [name, msg].forEach(i => i.classList.toggle('bad', !i.value.trim()));
    if (!name.value.trim() || !msg.value.trim()) { log.innerHTML = '<span class="t-vi">✗</span> need at least a name and a message'; (name.value.trim() ? msg : name).focus(); return; }
    const subject = `Hello from ${name.value.trim()}`;
    const bodyTxt = `${msg.value.trim()}\n\n— ${name.value.trim()}${mail.value.trim() ? ' (' + mail.value.trim() + ')' : ''}`;
    const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyTxt)}`;
    log.innerHTML = `<span class="t-em">✓</span> message compiled · ${bodyTxt.length} chars<br><a href="${esc(href)}">→ open it in your mail app</a><br><span class="t-dim">no mail app? copy ${EMAIL} and paste your note.</span>`;
    Game.unlock('handshake');
  });
});

/* ------------------------------------------------------ uptime & konami */
safe('uptime', () => {
  const el = $('#uptime'), t0 = Date.now();
  const p = n => String(n).padStart(2, '0');
  setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); el.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; }, 1000);
});
safe('konami', () => {
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let i = 0;
  document.addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    i = k === seq[i] ? i + 1 : (k === seq[0] ? 1 : 0);
    if (i === seq.length) {
      i = 0;
      document.body.classList.add('overdrive');
      if (BG) BG.boost(3);
      Game.unlock('konami');
      toast({ kicker: 'cheat code', title: 'Overdrive engaged', text: 'The neural field is now running hot.', icon: 'i-check' });
    }
  });
});

/* ------------------------------------------------------------------ boot */
safe('boot', () => {
  const go = () => Term.boot();
  if (document.readyState === 'complete') setTimeout(go, 350);
  else window.addEventListener('load', () => setTimeout(go, 350));
  setTimeout(go, 2500); // in case load is slow (fonts/images)
});
})();
