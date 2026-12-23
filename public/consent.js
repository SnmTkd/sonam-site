// Cookie banner. Saves the visitor's choice and tells Google (Consent Mode v2) about it.
// The "everything off" default and the saved choice are applied at the top of index.html, before Tag Manager.
(() => {
  const KEY = 'cookie-choice';
  const $ = (id) => document.getElementById(id);
  const box = $('cookies'), options = $('cookie-options'), more = $('cookie-more'), save = $('cookie-save');
  const analytics = $('cookie-analytics'), ads = $('cookie-ads'), open = $('cookie-open');
  let memory = null, reopened = false;

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || memory; } catch { return memory; } };

  function showOptions(on) {
    options.hidden = !on; save.hidden = !on;
    more.setAttribute('aria-expanded', on);
  }

  // Google's cookies are removed when a yes becomes a no.
  function clearCookies(test) {
    const host = location.hostname.split('.');
    for (const name of document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => test.test(n))) {
      const gone = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      document.cookie = gone;
      for (let i = 0; i < host.length - 1; i++) document.cookie = `${gone}; domain=.${host.slice(i).join('.')}`;
    }
  }

  function choose(choice) {
    memory = choice;
    try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch {}
    const ad = choice.ads ? 'granted' : 'denied';
    gtag('consent', 'update', {
      ad_storage: ad, ad_user_data: ad, ad_personalization: ad,
      analytics_storage: choice.analytics ? 'granted' : 'denied',
    });
    if (!choice.analytics) clearCookies(/^_ga/);
    if (!choice.ads) clearCookies(/^_gcl/);
    box.hidden = true;
    if (reopened) open.focus({ preventScroll: true });
  }

  box.addEventListener('click', (e) => {
    const kind = e.target.closest('[data-cookies]')?.dataset.cookies;
    if (kind) choose({ analytics: kind === 'accept', ads: kind === 'accept' });
  });
  more.addEventListener('click', () => showOptions(options.hidden));
  save.addEventListener('click', () => choose({ analytics: analytics.checked, ads: ads.checked }));
  open.addEventListener('click', () => {
    const now = read() || {};
    analytics.checked = now.analytics === true; ads.checked = now.ads === true;
    reopened = true; showOptions(true); box.hidden = false; box.focus({ preventScroll: true });
  });

  if (!read()) box.hidden = false;
})();
