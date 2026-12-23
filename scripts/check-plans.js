// Builds every plan with the real code of app.js and checks that the verdicts and the roadmap agree.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'radar.json'), 'utf8'));
const code = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

// a minimal page: app.js only needs the three selects to build a plan
const val = {'#role': 'spec', '#level': 'mid', '#goal': 'grow'};
const any = () => new Proxy(function(){}, {get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function*(){} : k === 'length' ? 0 : k === 'then' ? undefined : any(), set: () => true, apply: () => any(), construct: () => any()});
const el = s => s in val ? new Proxy({}, {get: (t, k) => k === 'value' ? val[s] : k === 'options' ? [] : any(), set: () => true}) : any();
const document = new Proxy({}, {get: (t, k) => k === 'querySelector' ? el : k === 'querySelectorAll' ? () => [] : k === 'getElementById' ? id => el('#' + id) : any(), set: () => true});
const store = {getItem: () => null, setItem(){}, removeItem(){}};
const ctx = {document, console, URLSearchParams, URL, Intl, localStorage: store, sessionStorage: store, navigator: {language: 'en'}, location: {hash: '', search: '', pathname: '/', href: 'https://example.org/'},
  history: any(), matchMedia: () => any(), requestAnimationFrame(){}, setTimeout(){}, addEventListener(){}, scrollTo(){}, fetch: () => new Promise(() => {})};
ctx.window = ctx;
vm.createContext(ctx);
// app.js is one block, so the test hook goes just before its last brace
const end = code.lastIndexOf('}');
vm.runInContext(code.slice(0, end) + '\n;globalThis.__t = {set: d => { DATA = d; }, plan: () => { const st = state(), list = scored(st.target); return {st, list, ph: roadmap(list, st)}; }, NO_GOAL, DEF};\n' + code.slice(end), ctx);
const T = ctx.__t; T.set(data);

const errors = [];
for (const t of data.topics) if (!T.DEF[t.id] || T.DEF[t.id].length !== 2 || T.DEF[t.id].some(x => !x)) errors.push(`${t.id}: a one-line definition in English and Italian is needed (DEF in app.js)`);
let n = 0;
for (const role of ['mod-arc','mod-str','mod-mep','spec','coord','mgr','cde','dm']) for (const level of ['junior','mid','senior']) for (const goal of ['grow','next','cert','data']){
  if ((T.NO_GOAL[role] || []).includes(goal)) continue;
  Object.assign(val, {'#role': role, '#level': level, '#goal': goal});
  const {list, ph} = T.plan(), ids = ph.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => t.id), k = `${role}/${level}/${goal}`; n++;
  const now = list.filter(t => t.v === 'Learn now');
  if (ids.length !== 6 || new Set(ids).size !== 6) errors.push(`${k}: the roadmap needs 6 different skills`);
  if (now.length > 5) errors.push(`${k}: more than 5 "Learn now"`);
  for (const t of now) if (!ids.includes(t.id)) errors.push(`${k}: ${t.id} is "Learn now" but not in the roadmap`);
  for (const t of list) if (t.v === 'Check' && ids.includes(t.id)) errors.push(`${k}: ${t.id} is "Check what changed" but in the roadmap`);
}
if (errors.length){ console.error(`Plan check failed with ${errors.length} error(s):`); errors.forEach(e => console.error('- ' + e)); process.exit(1); }
console.log(`Plans checked: ${n}. Every "Learn now" skill is in its roadmap.`);
