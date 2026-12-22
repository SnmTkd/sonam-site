{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const watch = (el, fn, o) => { const io = new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting, io)), o); io.observe(el); };

// ----- The workflow: one line through every note, with a few dots travelling along it -----
const flow = $('#flow'), svg = flow.querySelector('.thread'), notes = $$('#flow .note'), toggle = $('#flow-toggle');
const NS = 'http://www.w3.org/2000/svg', GATE = 5; // the approval step, where the dots wait
let legs = [], dots = [], leg = 0, at = 0, rest = 0, last = 0, seen = false, paused = false, raf = 0;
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
function step(t) {
  const dt = Math.min(50, t - (last || t)); last = t;
  if (rest > 0) { rest -= dt; if (rest <= 0 && leg >= legs.length) { leg = 0; at = 0; light(0); rest = 700; } }
  else {
    const L = legs[leg]; at += dt * .16;
    dots.forEach((c, i) => {
      const k = at - i * 14, on = k > 0 && k < L.len; c.style.display = on ? '' : 'none';
      if (on) { const p = L.e.getPointAtLength(k); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); }
    });
    if (at > L.len + 28) { leg++; at = 0; light(leg); rest = leg === GATE ? 2200 : leg === legs.length ? 2600 : 650; }
  }
  raf = requestAnimationFrame(step);
}
function run() {
  const go = seen && !paused && !calm.matches; cancelAnimationFrame(raf); last = 0;
  if (go) { if (!leg && !at) { light(0); rest = 700; } raf = requestAnimationFrame(step); }
  if (calm.matches) { light(-1); dots.forEach(c => { c.style.display = 'none'; }); }
  toggle.hidden = calm.matches;
}
drawLine();
new ResizeObserver(() => { drawLine(); at = 0; }).observe(flow);
document.fonts?.ready.then(drawLine);
watch(flow, on => { seen = on; run(); }, { threshold: .15 });
toggle.onclick = () => { paused = !paused; toggle.textContent = paused ? 'Play animation' : 'Pause animation'; run(); };
calm.addEventListener('change', run);

// ----- The phone: pick a moment, see that screen -----
const choices = $$('.moments button'), shots = $$('.screen img');
choices.forEach(b => b.onclick = () => {
  choices.forEach(x => x.setAttribute('aria-pressed', x === b));
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  shots.forEach(i => { const on = i.dataset.shot === b.dataset.shot; i.classList.toggle('on', on); i.setAttribute("aria-hidden", !on); });
});
shots.forEach(i => { if (!i.classList.contains('on')) i.setAttribute('aria-hidden', 'true'); });

// ----- Felt-tip lines behind the medals -----
const inks = $$('.scribble');
if (!calm.matches) inks.forEach(lines => { lines.classList.add('wait'); watch(lines, (on, io) => { if (on) { lines.classList.add('go'); io.disconnect(); } }, { threshold: .3 }); });

// ----- Scattered notes gather into one place, once -----
const scraps = $('.scraps');
if (!calm.matches) { scraps.classList.add('wait'); watch(scraps, (on, io) => { if (on) { scraps.classList.add('go'); scraps.classList.remove('wait'); io.disconnect(); } }, { threshold: 1 }); }

// ----- The demo recording: loads only when it is near, plays only when it is on screen -----
const demo = $('#demo'), video = $('#demo-video'), play = $('#demo-play'), dialog = $('#demo-dialog');
if (!demo.hidden) {
  video.poster = video.dataset.poster;
  let chosen = null; // what the visitor asked for wins over autoplay
  const load = () => { if (!video.src) video.src = video.dataset.src; };
  const start = () => { load(); video.play().catch(() => {}); };
  video.onplay = video.onpause = () => { play.textContent = video.paused ? 'Play' : 'Pause'; };
  play.onclick = () => { chosen = video.paused; if (chosen) start(); else video.pause(); };
  watch(demo, on => { if (on ? (chosen ?? !calm.matches) : false) start(); else video.pause(); }, { threshold: .3 });
  $('#demo-open').onclick = () => {
    const big = document.createElement('video'); Object.assign(big, { muted: true, loop: true, controls: true, playsInline: true, poster: video.poster, src: video.dataset.src });
    big.setAttribute('aria-label', video.getAttribute('aria-label')); dialog.append(big); video.pause(); dialog.showModal(); if (!calm.matches) big.play().catch(() => {});
  };
  $('#demo-close').onclick = () => dialog.close();
  dialog.onclose = () => dialog.querySelector('video')?.remove();
}
}
