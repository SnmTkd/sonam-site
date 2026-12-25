{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const watch = (el, fn, o) => { const io = new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting, io)), o); io.observe(el); };

// ----- The workflow: one line through every note, with a few dots travelling along it -----
const flow = $('#flow'), svg = flow.querySelector('.thread'), notes = $$('#flow .note'), toggle = $('#flow-toggle');
const NS = 'http://www.w3.org/2000/svg', GATE = 5; // the approval step, where the dots wait
let legs = [], dots = [], leg = 0, at = 0, rest = 0, last = 0, seen = false, paused = false, waiting = false, raf = 0;
const box = n => ({ x: 0, y: 0, w: n.offsetWidth, h: n.offsetHeight, ...place(n) });
function place(n) { let x = 0, y = 0; for (let e = n; e && e !== flow; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y }; }
function drawLine() {
  svg.replaceChildren(); const b = notes.map(box);
  legs = b.slice(1).map((q, i) => {
    const p = b[i], same = Math.abs(p.x - q.x) < p.w / 2;
    const px = p.x + p.w / 2, qx = q.x + q.w / 2, s = i % 2 ? 16 : -16;
    const d = same ? `M${px} ${p.y + p.h - 12}C${px + s} ${p.y + p.h + 22} ${qx - s} ${q.y - 26} ${qx} ${q.y + 8}`
      : `M${p.x + p.w - 14} ${p.y + p.h / 2}C${p.x + p.w + 74} ${p.y + p.h / 2} ${q.x - 74} ${q.y + q.h / 2} ${q.x + 14} ${q.y + q.h / 2}`;
    const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); svg.append(e);
    return { e, len: e.getTotalLength() };
  });
  dots = [7, 5, 3.5].map(r => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.style.display = 'none'; svg.append(c); return c; });
}
const light = i => notes.forEach((n, k) => n.classList.toggle('here', k === i));
const gate = $('#gate'), ask = gate.textContent;
const say = t => { gate.textContent = t; };
const hideDots = () => dots.forEach(c => { c.style.display = 'none'; });
function step(t) {
  const dt = Math.min(50, t - (last || t)); last = t;
  if (waiting) return; // a person decides when it moves again
  if (rest > 0) { rest -= dt; if (rest <= 0 && leg >= legs.length) { leg = 0; at = 0; light(0); rest = 700; flow.classList.remove('approved'); say(ask); } }
  else {
    const L = legs[leg]; at += dt * .16;
    dots.forEach((c, i) => {
      const k = at - i * 14, on = k > 0 && k < L.len; c.style.display = on ? '' : 'none';
      if (on) { const p = L.e.getPointAtLength(k); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); }
    });
    if (at > L.len + 28) {
      leg++; at = 0; light(leg);
      if (leg === GATE) { waiting = true; say('It’s waiting for you. Approve this?'); return; }
      if (leg === legs.length) flow.classList.add('approved');
      rest = leg === legs.length ? 6000 : 500;
    }
  }
  raf = requestAnimationFrame(step);
}
// Approve sends it on; Look again goes back to the analysis. Works without animation too.
function decide(yes) {
  waiting = false; at = 0; hideDots(); flow.classList.remove('approved');
  say(yes ? 'Approved. Only this change goes through.' : 'Sent back. Claude looks at the numbers again.');
  leg = yes ? GATE : 3;
  if (calm.matches || paused) { light(yes ? GATE + 1 : 4); flow.classList.toggle('approved', yes); if (paused) { leg = yes ? legs.length : 4; rest = 1; } }
  else { light(leg); rest = 350; run(); }
}
$('#yes').onclick = () => decide(true); $('#no').onclick = () => decide(false);
function run() {
  const go = seen && !paused && !calm.matches; cancelAnimationFrame(raf); last = 0;
  if (go) { if (!leg && !at && !rest) { light(0); rest = 700; } raf = requestAnimationFrame(step); }
  toggle.hidden = calm.matches;
}
drawLine();
new ResizeObserver(() => { drawLine(); at = 0; }).observe(flow);
document.fonts?.ready.then(drawLine);
watch(flow, on => { seen = on; run(); }, { threshold: .15 });
toggle.onclick = () => { paused = !paused; toggle.textContent = paused ? 'Play animation' : 'Pause animation'; run(); };
calm.addEventListener('change', () => { if (calm.matches) { light(-1); hideDots(); } run(); });

// ----- The trip: the phone follows the moment you are reading; on a small screen, the card you swipe to -----
const list = $('.moments'), choices = $$('.moments button'), shots = $$('.screen img'), small = matchMedia('(max-width:640px)');
const show = b => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  choices.forEach(x => x.setAttribute('aria-pressed', x === b));
  shots.forEach(i => { const on = i.dataset.shot === b.dataset.shot; i.classList.toggle('on', on); i.setAttribute('aria-hidden', !on); });
};
if (small.matches) show(choices[0]);
let picked = 0; // a tap wins over scrolling for a moment
choices.forEach(b => {
  b.onclick = () => { picked = Date.now(); show(b); if (small.matches) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); };
  watch(b, on => { if (on && !small.matches && Date.now() - picked > 900) show(b); }, { rootMargin: '-46% 0px -53% 0px' });
});
list.addEventListener('scroll', () => {
  if (!small.matches || Date.now() - picked < 900) return;
  const m = list.getBoundingClientRect(), mid = m.left + m.width / 2;
  const off = b => { const r = b.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); };
  show(choices.reduce((a, b) => off(b) < off(a) ? b : a));
}, { passive: true });
shots.forEach(i => { if (!i.classList.contains('on')) i.setAttribute('aria-hidden', 'true'); });

// ----- Navigation: mark the section on screen -----
const links = $$('.top li a'), at_ = { home: 'home', short: 'home', basics: 'experience', anz: 'experience', work: 'experience', experience: 'experience', projects: 'projects', learning: 'projects', about: 'about', contact: 'contact' };
Object.keys(at_).forEach(id => watch($('#' + id), on => { if (on) links.forEach(a => a.hash === '#' + at_[id] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }, { rootMargin: '-40% 0px -59% 0px' }));

// ----- Felt-tip lines behind the medals -----
const inks = $$('.scribble');
if (!calm.matches) inks.forEach(lines => { lines.classList.add('wait'); watch(lines, (on, io) => { if (on) { lines.classList.add('go'); io.disconnect(); } }, { threshold: .3 }); });

// ----- The demo recording: loads only when it is near, plays only when it is on screen -----
const demo = $('#demo'), video = $('#demo-video'), play = $('#demo-play'), dialog = $('#demo-dialog');
if (!demo.hidden) {
  video.poster = video.dataset.poster;
  let chosen = null; // what the visitor asked for wins over autoplay
  // Loaded whole (it is small), so jumping between scenes works on any host.
  let loading;
  const load = () => loading ??= fetch(video.dataset.src).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { video.src = URL.createObjectURL(b); }, () => { video.src = video.dataset.src; });
  let wanted = false;
  const start = async () => { wanted = true; await load(); if (wanted) video.play().catch(() => {}); };
  const stop = () => { wanted = false; video.pause(); };
  video.onplay = video.onpause = () => { play.textContent = video.paused ? 'Play' : 'Pause'; };
  play.onclick = () => { chosen = video.paused; if (chosen) start(); else stop(); };
  watch(demo, on => { if (on ? (chosen ?? !calm.matches) : false) start(); else stop(); }, { threshold: .3 });
  const SCENE = 3.2, scenes = $$('.scenes button');
  const mark = () => { const n = Math.min(scenes.length - 1, Math.floor(video.currentTime / SCENE + .02)); scenes.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  video.ontimeupdate = video.onseeked = mark;
  scenes.forEach((b, i) => b.onclick = async () => {
    await load(); if (video.readyState < 1) await new Promise(r => video.addEventListener('loadedmetadata', r, { once: true }));
    video.currentTime = i * SCENE + .1; chosen = !calm.matches; if (chosen) start();
  });
  $('#demo-open').onclick = () => {
    const big = document.createElement('video'); Object.assign(big, { muted: true, loop: true, controls: true, playsInline: true, poster: video.poster, src: video.src || video.dataset.src });
    big.setAttribute('aria-label', video.getAttribute('aria-label')); dialog.append(big); stop(); dialog.showModal(); if (!calm.matches) big.play().catch(() => {});
  };
  $('#demo-close').onclick = () => dialog.close();
  dialog.onclose = () => dialog.querySelector('video')?.remove();
}
}
