// Sends every older or insecure address to https://sonamchoden.com. Everything else is served from public/.
const HOME = 'sonamchoden.com';
const OLD = new Set(['sonam-site.sonamtkd.workers.dev', 'www.sonamchoden.com']);

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (OLD.has(url.hostname) || (url.hostname === HOME && url.protocol === 'http:')) {
      return Response.redirect(`https://${HOME}${url.pathname}${url.search}`, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
