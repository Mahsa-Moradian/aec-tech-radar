// node scripts/quality/pictures.js REPO OUT_FOLDER [BASE_URL] [EN|IT]
// Saves pictures to look at: sheets with the main pages on a phone, on a computer and in dark mode. Only for looking, never for the site.
const {chromium} = require('playwright'), path = require('path'), fs = require('fs'), {serve} = require('./serve.js');
(async () => {
  const [root, out, given, lang = 'EN'] = [path.resolve(process.argv[2] || '.'), process.argv[3] || '/tmp/pictures', process.argv[4], process.argv[5]];
  fs.mkdirSync(out, {recursive: true});
  const s = given ? {base: given.replace(/\/$/, ''), close(){}} : await serve(root), h = lang === 'IT' ? '/it/' : '/';
  const views = ['#start', '#plan/road', '#plan/courses', '#plan/radar', '#plan/saved', '#new/problems', '#new/tools', '#new/italy', '#ref/topics', '#ref/cert', '#ref/guides', '#ref/week', '#about/story', lang === 'IT' ? 'cos-e-il-bim/' : 'what-is-bim/', lang === 'IT' ? 'lavoro-bim/' : 'bim-jobs-italy/'];
  const b = await chromium.launch();
  const kinds = [['phone', {viewport: {width: 390, height: 664}, isMobile: true}, 5, 390], ['computer', {viewport: {width: 1280, height: 800}}, 4, 640], ['dark', {viewport: {width: 1280, height: 800}, colorScheme: 'dark'}, 4, 640]];
  await Promise.all(kinds.map(async ([kind, o, per, w]) => {
    const c = await b.newContext({...o, locale: lang === 'IT' ? 'it-IT' : 'en-GB'}); await c.route(u => !u.href.startsWith(s.base), r => r.abort());
    const shots = [];
    for (const v of views){ const p = await c.newPage(); await p.goto(s.base + h + v); await p.waitForTimeout(400); shots.push([v, (await p.screenshot({fullPage: true, type: 'jpeg', quality: 80})).toString('base64')]); await p.close(); }
    for (let i = 0; i < shots.length; i += per){ const p = await b.newPage({viewport: {width: (w + 16) * per, height: 1100}});
      await p.setContent(`<body style="margin:0;display:flex;gap:16px;background:#888;font:20px sans-serif">${shots.slice(i, i + per).map(([v, d]) => `<div style="width:${w}px">${v}<br><img style="width:${w}px" src="data:image/jpeg;base64,${d}"></div>`).join('')}`); await p.screenshot({path: path.join(out, `${kind}-${i / per + 1}.png`)}); await p.close(); }
  }));
  await b.close(); s.close(); console.log('pictures in ' + out + ': ' + fs.readdirSync(out).join(', '));
})();
