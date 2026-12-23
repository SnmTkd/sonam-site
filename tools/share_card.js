// Draws public/assets/share-builder.jpg (1200 x 630), the picture shown when the site's link is shared.
// Needs Playwright. Usage: serve public/ on port 8123, then: node tools/share_card.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await p.route(/spotify/, r => r.abort());
  await p.goto('http://localhost:8123/');
  await p.evaluate(() => { document.body.replaceChildren(document.querySelector('#home')); });
  await p.addStyleTag({ content: `
    #home{height:630px}.hero{max-width:none;height:630px;padding:0 0 0 56px;grid-template-columns:660px 1fr;gap:0}
    h1{font-size:76px}h1 .name{font-size:34px;margin-bottom:26px}.hero-text>p,.row{display:none}
    .facts3{margin-top:38px;gap:12px}.facts3 .strip{font-size:23px}
    .spread{height:630px}.peek-demo{width:460px;right:-60px;top:52px}.peek-phone{width:158px;height:350px;right:28px;top:250px}
    .me{width:300px;left:26px;bottom:14px}` });
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
  await p.waitForTimeout(400);
  await p.screenshot({ path: __dirname + '/../public/assets/share-builder.jpg', type: 'jpeg', quality: 88 });
  await b.close();
})();
