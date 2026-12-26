// Runs the real code of app.js without a browser. Used by check-plans.js and build-pages.js.

const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'radar.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

function load(){
const code = source;

// a minimal page: app.js only needs the three selects to build a plan
const val = {'#role': 'spec', '#level': 'mid', '#goal': 'grow', '#sys': 'all'};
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
vm.runInContext(code.slice(0, end) + '\n;globalThis.__t = {set: d => { DATA = d; }, plan: () => { const st = state(), list = scored(st.target); const ph = roadmap(list, st), first = Object.fromEntries(ph.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => [t.id, bestCourse(t.id, st)])); return {st, list, ph, first}; }, NO_GOAL, DEF, DEF_SHORT, KNOW, RESULT, OUTPUT_SENIOR, CV_SENIOR, MEP_SYS, needsOf, texts: () => { const st = state(), sc = Object.fromEntries(scored(st.target).map(t => [t.id, t])); const ph = roadmap(scored(st.target), st); return ph.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => ({id: t.id, name: t.topic, short: shortOf(t), next: nextFor(sc[t.id], st), out: outputFor(t), test: testFor(t), cv: cvFor(t), q: questionFor(t), why: reasonFor(t, st, Object.values(sc), ph.moved), course: (bestCourse(t.id, st) || {}).name})); }, setLang: l => { LANG = l; }};\n' + code.slice(end), ctx);
const T = ctx.__t; T.set(data);
const planFor = (role, level, goal, sys = 'all') => { Object.assign(val, {'#role': role, '#level': level, '#goal': goal, '#sys': sys}); return T.plan(); };
// the six skills with all their texts, as the visitor reads them
const textsFor = (role, level, goal, sys, lang = 'en') => { T.setLang(lang); planFor(role, level, goal, sys); try { return T.texts(); } finally { T.setLang('en'); } };
const plans = [];
for (const role of ['mod-arc','mod-str','mod-mep','spec','coord','mgr','cde','dm']) for (const sys of role === 'spec' ? ['all','arc','str','mep'] : ['all']) for (const level of ['junior','mid','senior']) for (const goal of ['grow','next','cert','data']){
  if ((T.NO_GOAL[role] || []).includes(goal)) continue;
  const {st, list, ph, first} = planFor(role, level, goal, sys);
  plans.push({first, st: {role, level, goal, sys}, k: `${role}${sys === 'all' ? '' : '-' + sys}/${level}/${goal}`, list, ids: ph.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => t.id), needs: Object.fromEntries(list.map(t => [t.id, T.needsOf(t, st)]))});
}
return {plans, planFor, textsFor, DEF: T.DEF, DEF_SHORT: T.DEF_SHORT, KNOW: T.KNOW, RESULT: T.RESULT, OUTPUT_SENIOR: T.OUTPUT_SENIOR, CV_SENIOR: T.CV_SENIOR, MEP_SYS: T.MEP_SYS};
}
module.exports = {load, data};
