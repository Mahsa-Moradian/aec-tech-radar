// Runs the real code of app.js without a browser. Used by check-plans.js and sensitivity.js.
// load(change): "change" can edit the code before it runs (for tests with other weights).
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'radar.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

function load(change){
const code = change ? change(source) : source;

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
vm.runInContext(code.slice(0, end) + '\n;globalThis.__t = {set: d => { DATA = d; }, plan: () => { const st = state(), list = scored(st.target); const ph = roadmap(list, st), first = Object.fromEntries(ph.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => [t.id, bestCourse(t.id, st)])); return {st, list, ph, first}; }, NO_GOAL, DEF, DEF_SHORT, KNOW, RESULT, OUTPUT_SENIOR, CV_SENIOR, MEP_SYS, needsOf};\n' + code.slice(end), ctx);
const T = ctx.__t; T.set(data);
const planFor = (role, level, goal) => { Object.assign(val, {'#role': role, '#level': level, '#goal': goal}); return T.plan(); };
const plans = [];
for (const role of ['mod-arc','mod-str','mod-mep','spec','coord','mgr','cde','dm']) for (const level of ['junior','mid','senior']) for (const goal of ['grow','next','cert','data']){
  if ((T.NO_GOAL[role] || []).includes(goal)) continue;
  Object.assign(val, {'#role': role, '#level': level, '#goal': goal});
  const {st, list, ph, first} = T.plan();
  plans.push({first, k: `${role}/${level}/${goal}`, list, ids: ph.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => t.id), needs: Object.fromEntries(list.map(t => [t.id, T.needsOf(t, st)]))});
}
return {plans, planFor, DEF: T.DEF, DEF_SHORT: T.DEF_SHORT, KNOW: T.KNOW, RESULT: T.RESULT, OUTPUT_SENIOR: T.OUTPUT_SENIOR, CV_SENIOR: T.CV_SENIOR, MEP_SYS: T.MEP_SYS};
}
module.exports = {load, data};
