// Tells Google Analytics which buttons people use. Goes through the Google tag in Tag Manager and follows
// the visitor's cookie choice. Sends short labels only, never an email address or anything a visitor types.
//   contact_click  method: cv, email or linkedin
//   cta_click      label: the button's words
//   project_use    action: what they tried in the two projects
//   section_view   section: part of the page read for 2 seconds or more, once per visit to the page
(() => {
  const send = (name, details) => { try { gtag('event', name, details); } catch {} };
  const place = (el) => el.closest('header.top') ? 'menu' : el.closest('footer') ? 'footer' : el.closest('section')?.id || 'other';
  const PROJECT = { yes: 'approve', no: 'look again', 'demo-open': 'demo larger view', 'flow-toggle': 'pause animation' };

  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('a, button');
    if (!el || el.closest('#cookies') || el.id === 'cookie-open') return;
    const href = el.getAttribute('href') || '';
    if (href.startsWith('mailto:')) return send('contact_click', { method: /subject=CV/i.test(href) ? 'cv' : 'email', place: place(el) });
    if (href.includes('linkedin.com')) return send('contact_click', { method: 'linkedin', place: place(el) });
    const action = PROJECT[el.id] || (el.id === 'demo-play' ? `demo ${el.textContent.trim().toLowerCase()}` : el.closest('.scenes') ? 'demo step' : el.dataset.shot && `trip ${el.dataset.shot}`);
    if (action) return send('project_use', { action });
    if (el.matches('a.btn, a.link, a.mood, .also a, a.peek-demo, a.peek-phone, a[href="#anz"], a[href="#kept"]')) {
      const label = (el.getAttribute('aria-label') || el.textContent).replace(/\(opens in a new tab\)/, '').trim().slice(0, 90);
      send('cta_click', { label, place: place(el) });
    }
  }, true); // before the button acts, so its label is the one the visitor clicked

  const timers = new Map();
  const io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    clearTimeout(timers.get(target));
    if (isIntersecting) timers.set(target, setTimeout(() => { io.unobserve(target); send('section_view', { section: target.id }); }, 2000));
  }), { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('main > section[id], #agent, #trip').forEach((s) => io.observe(s));
})();
