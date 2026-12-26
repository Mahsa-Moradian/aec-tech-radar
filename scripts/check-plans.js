// Builds every plan with the real code of app.js and checks that the verdicts, the prerequisites and the roadmap agree.
const {load, data} = require('./plan-harness.js');
const {plans, planFor, textsFor, DEF, DEF_SHORT, KNOW, RESULT, OUTPUT_SENIOR, CV_SENIOR, MEP_SYS} = load();
const errors = [];
for (const t of data.topics) if (!DEF[t.id] || DEF[t.id].length !== 2 || DEF[t.id].some(x => !x)) errors.push(`${t.id}: a one-line definition in English and Italian is needed (DEF in app.js)`);
for (const t of data.topics) if (!DEF_SHORT[t.id] || DEF_SHORT[t.id].length !== 2 || DEF_SHORT[t.id].some(x => !x || x.length > 62)) errors.push(`${t.id}: a meaning in a few words (62 characters at most) in English and Italian is needed (DEF_SHORT in app.js)`);
for (const t of data.topics) if (!KNOW[t.id] || KNOW[t.id].length !== 2 || KNOW[t.id].some(x => !x)) errors.push(`${t.id}: a practical test in English and Italian is needed (KNOW in app.js)`);
for (const t of data.topics) if (!RESULT[t.id] || RESULT[t.id].length !== 4 || RESULT[t.id].some(x => !x)) errors.push(`${t.id}: a CV line and a practice question in English and Italian are needed (RESULT in app.js)`);
for (const id of Object.keys(OUTPUT_SENIOR)) if (!CV_SENIOR[id] || CV_SENIOR[id].length !== 2) errors.push(`${id}: the senior exercise needs its own CV line (CV_SENIOR in app.js)`);
for (const [k, s] of Object.entries(MEP_SYS)) for (const f of ['l','next','out','test','par','ope']) if (!s[f] || s[f].length !== 2 || s[f].some(x => !x)) errors.push(`MEP system ${k}: ${f} is needed in English and Italian`);
for (const {k, st, list, ids, needs, first} of plans){
  // the first course must suit the visitor, and the daily work of the role must be in the plan
  const {role, level, goal} = st, f = first.uni11337;
  if (f && f.examPrep && (goal !== 'cert' || level === 'junior')) errors.push(`${k}: exam preparation is not a first course for this visitor`);
  if (level === 'junior' && goal === 'cert' && (role === 'spec' || role.startsWith('mod-')) && ids[0] !== 'revit') errors.push(`${k}: Revit must come before the exam`);
  // modelers grow in their own discipline first, and drawing in AutoCAD is never a step of a plan
  const own = {'mod-arc': ['arcfam','arcdocs'], 'mod-str': ['strdocs','tekla'], 'mod-mep': ['revitmep','mepparams']}[role];
  if (own && level === 'junior' && (goal === 'grow' || goal === 'next') && ids.slice(0, 3).join() !== ['revit', ...own].join()) errors.push(`${k}: the skills of the discipline must come first`);
  if (ids.includes('autocad')) errors.push(`${k}: AutoCAD is a side skill, not a step of the plan`);
  for (const id of ids) if (!first[id]) errors.push(`${k}: ${id} has no course or guide to start with`);
  if (level === 'senior') for (const id of ids) if (first[id] && (first[id].juniorStart || /^(Entry|Basics|Level 1)/.test(first[id].level || ''))) errors.push(`${k}: ${id} starts from an entry-level course`);
  const now = list.filter(t => t.v === 'Learn now');
  if (ids.length !== 6 || new Set(ids).size !== 6) errors.push(`${k}: the roadmap needs 6 different skills`);
  if (now.length !== 4) errors.push(`${k}: the first four steps must be "Learn now"`);
  for (const t of now) if (!ids.includes(t.id)) errors.push(`${k}: ${t.id} is "Learn now" but not in the roadmap`);
  for (const t of list) if (t.v === 'Check' && ids.includes(t.id)) errors.push(`${k}: ${t.id} is "Check what changed" but in the roadmap`);
  ids.forEach((id, i) => needs[id].forEach(n => { if (ids.indexOf(n) > i && (now.some(t => t.id === n) || !now.some(t => t.id === id))) errors.push(`${k}: ${id} comes before ${n}, which it needs`); }));
}
// the goal "Start working in BIM" (juniors) gives the plan of the goal "current role"
const idsOf = p => p.ph.flatMap(x => [x.m, x.s]).filter(Boolean).map(t => t.id).join();
for (const role of ['mod-arc','mod-str','mod-mep','spec']){ const p = planFor(role, 'junior', 'start');
  if (p.st.goal !== 'start' || idsOf(p) !== idsOf(planFor(role, 'junior', 'grow'))) errors.push(`${role}/junior/start: not the same plan as "current role"`); }
// Specialised, not general: two disciplines (or two roles) that learn the same skill practise it on their own work.
// Rules, laws and coding are the same for everybody, so the skills not listed here may share their exercise
const OWN_WORK = ['revit','qaqc','clash','ifc43','dynamo'], KINDS = {arc: ['mod-arc','all'], str: ['mod-str','all'], mep: ['mod-mep','all'], 'spec-arc': ['spec','arc'], 'spec-str': ['spec','str'], 'spec-mep': ['spec','mep']};
for (const lang of ['en','it']) for (const level of ['junior','mid','senior']){
  const seen = {};
  for (const [kind, [role, sys]] of Object.entries(KINDS)) for (const goal of ['grow','next','cert','data']) for (const t of textsFor(role, level, goal, sys, lang)){
    for (const f of ['name','short','next','out','test','cv','q','why']) if (!t[f] || /undefined|null|NaN/.test(t[f])) errors.push(`${role}/${sys}/${level}/${goal}: ${t.id} has no ${f} (${lang})`);
    if (t.short.length > 62) errors.push(`${t.id}: the short meaning for ${kind} is longer than 62 characters (${lang})`);
    const disc = kind.replace('spec-', ''), key = t.id + '|' + t.out;
    if (OWN_WORK.includes(t.id) && seen[key] && seen[key] !== disc) errors.push(`${level}, ${lang}: ${t.id} gives the same result for ${seen[key]} and ${disc}`);
    seen[key] = disc;
  }
}
for (const id of ['qaqc','cde','infoplans','iso19650','powerbi']){ const out = {};
  for (const role of ['coord','mgr','cde','dm']) for (const goal of ['grow','cert','data']) if (!(role === 'dm' && goal === 'data')) for (const t of textsFor(role, 'mid', goal)) if (t.id === id) out[role] = t.out;
  if (new Set(Object.values(out)).size !== Object.keys(out).length) errors.push(`${id}: two roles share the same result`); }
// A senior does not repeat the junior exercise in the daily work of the role. New skills for a senior (SQL for a coordinator, Tekla...) keep the general one on purpose
const DAILY = {'mod-arc':['revit','qaqc','cde'], 'mod-str':['revit','qaqc','cde'], 'mod-mep':['revit','mepparams','mepopenings','qaqc','cde'], spec:['revit','qaqc','ifc43','infoplans'], coord:['clash','solibri','ifc43','qaqc','cde','infoplans'], mgr:['infoplans','bimorg','qaqc','cde','assetinfo'], cde:['cde','accadmin','qaqc','infoplans','assetinfo'], dm:['qaqc','ids','sql','python','assetinfo']};
for (const lang of ['en','it']) for (const [role, own] of Object.entries(DAILY)){ const jr = {};
  for (const goal of ['grow','next','cert','data']) for (const t of textsFor(role, 'junior', goal, 'all', lang)) jr[t.id] = t;
  for (const t of textsFor(role, 'senior', 'grow', 'all', lang)) if (own.includes(t.id) && jr[t.id] && (jr[t.id].next === t.next || jr[t.id].out === t.out)) errors.push(`${role}/senior: ${t.id} repeats the junior exercise or result (${lang})`); }
// The mid level does not repeat the junior exercise either. SAME_MID: new also at mid level (first automation, a second program, point clouds) or the same for everybody (certification, law)
const SAME_MID = ['dynamo','tekla','scan2bim','uni11337','art43'];
for (const lang of ['en','it']) for (const [role, sys] of [['mod-arc','all'],['mod-str','all'],['mod-mep','all'],['spec','all'],['spec','arc'],['spec','str'],['spec','mep'],['coord','all'],['mgr','all'],['cde','all'],['dm','all']]){
  const jr = {}, sr = {};
  for (const goal of ['grow','next','cert','data']) for (const t of textsFor(role, 'junior', goal, sys, lang)) jr[t.id] = t;
  for (const t of textsFor(role, 'senior', 'grow', sys, lang)) sr[t.id] = t;
  for (const t of textsFor(role, 'mid', 'grow', sys, lang)) if (!SAME_MID.includes(t.id)){
    if (jr[t.id] && ['next','out','test'].some(f => jr[t.id][f] === t[f])) errors.push(`${role}/${sys}/mid: ${t.id} repeats the junior exercise, result or test (${lang})`);
    if (t.id !== 'revit' && sr[t.id] && sr[t.id].next === t.next) errors.push(`${role}/${sys}/mid: ${t.id} has the senior exercise (${lang})`); } }
// A CV line is pasted into a CV, so it must not speak to the reader ("your model"): give the result a third and a fourth text (ownText in app.js)
{ const seen = new Set();
  for (const lang of ['en','it']) for (const {k, st} of plans) for (const t of textsFor(st.role, st.level, st.goal, st.sys, lang))
    if ((lang === 'en' ? /\b(you|your)\b/i : /\b(tuo|tua|tuoi|tue)\b/i).test(t.cv) && !seen.has(t.cv)){ seen.add(t.cv); errors.push(`${k}: the CV line of ${t.id} says "your" (${lang}): ${t.cv}`); } }
// The study hours in the method text must match the plans (39 weeks)
{ const H = {Low: 15, Medium: 43, High: 70}, page = require('fs').readFileSync(require('path').join(__dirname, '../index.html'), 'utf8');
  const h = plans.map(p => p.ids.reduce((s, id) => s + H[p.list.find(t => t.id === id).effort], 0)), lo = Math.min(...h), hi = Math.max(...h);
  const txt = `about ${Math.round(lo / 10) * 10}–${Math.round(hi / 10) * 10} hours in 9 months (39 weeks): ${Math.round(lo / 39 * 2) / 2}–${Math.round(hi / 39 * 2) / 2} hours a week`;
  if (!page.includes(txt)) errors.push(`index.html: the study hours should say "${txt}" (and the Italian text in app.js the same numbers)`); }
if (errors.length){ console.error(`Plan check failed with ${errors.length} error(s):`); errors.forEach(e => console.error('- ' + e)); process.exit(1); }
console.log(`Plans checked: ${plans.length}. Every "Learn now" skill is in its roadmap and prerequisites come first.`);
