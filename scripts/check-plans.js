// Builds every plan with the real code of app.js and checks that the verdicts, the prerequisites and the roadmap agree.
const {load, data} = require('./plan-harness.js');
const {plans, planFor, DEF, DEF_SHORT, KNOW, RESULT, OUTPUT_SENIOR, CV_SENIOR, MEP_SYS} = load();
const errors = [];
for (const t of data.topics) if (!DEF[t.id] || DEF[t.id].length !== 2 || DEF[t.id].some(x => !x)) errors.push(`${t.id}: a one-line definition in English and Italian is needed (DEF in app.js)`);
for (const t of data.topics) if (!DEF_SHORT[t.id] || DEF_SHORT[t.id].length !== 2 || DEF_SHORT[t.id].some(x => !x || x.length > 62)) errors.push(`${t.id}: a meaning in a few words (62 characters at most) in English and Italian is needed (DEF_SHORT in app.js)`);
for (const t of data.topics) if (!KNOW[t.id] || KNOW[t.id].length !== 2 || KNOW[t.id].some(x => !x)) errors.push(`${t.id}: a practical test in English and Italian is needed (KNOW in app.js)`);
for (const t of data.topics) if (!RESULT[t.id] || RESULT[t.id].length !== 4 || RESULT[t.id].some(x => !x)) errors.push(`${t.id}: a CV line and a practice question in English and Italian are needed (RESULT in app.js)`);
for (const id of Object.keys(OUTPUT_SENIOR)) if (!CV_SENIOR[id] || CV_SENIOR[id].length !== 2) errors.push(`${id}: the senior exercise needs its own CV line (CV_SENIOR in app.js)`);
for (const [k, s] of Object.entries(MEP_SYS)) for (const f of ['l','next','out','test','par','ope']) if (!s[f] || s[f].length !== 2 || s[f].some(x => !x)) errors.push(`MEP system ${k}: ${f} is needed in English and Italian`);
for (const {k, list, ids, needs, first} of plans){
  // the first course must suit the visitor, and the daily work of the role must be in the plan
  const [role, level, goal] = k.split('/'), f = first.uni11337;
  if (f && f.examPrep && (goal !== 'cert' || level === 'junior')) errors.push(`${k}: exam preparation is not a first course for this visitor`);
  if (role === 'coord' && level !== 'junior' && goal === 'grow' && !ids.includes('solibri')) errors.push(`${k}: Solibri is missing`);
  if (level === 'mid' && ((role === 'coord' && goal === 'grow') || (role === 'spec' && goal === 'next')) && !ids.includes('infoplans')) errors.push(`${k}: information documents are missing`);
  if (level === 'junior' && goal === 'cert' && (role === 'spec' || role.startsWith('mod-')) && ids[0] !== 'revit') errors.push(`${k}: Revit must come before the exam`);
  if (role === 'spec' && level === 'mid' && goal === 'grow' && !ids.includes('revit')) errors.push(`${k}: Revit is missing`);
  if (role === 'mod-mep' && level !== 'senior' && (goal === 'grow' || goal === 'next') && !(ids.slice(0, 4).includes('mepparams') && (level === 'mid' || ids[1] === 'revitmep'))) errors.push(`${k}: the MEP skills must come first`);
  if (level === 'senior') for (const id of ids) if (first[id] && (first[id].juniorStart || /^(Entry|Basics|Level 1)/.test(first[id].level || ''))) errors.push(`${k}: ${id} starts from an entry-level course`);
  const now = list.filter(t => t.v === 'Learn now');
  if (ids.length !== 6 || new Set(ids).size !== 6) errors.push(`${k}: the roadmap needs 6 different skills`);
  if (now.length > 5) errors.push(`${k}: more than 5 "Learn now"`);
  for (const t of now) if (!ids.includes(t.id)) errors.push(`${k}: ${t.id} is "Learn now" but not in the roadmap`);
  for (const t of list) if (t.v === 'Check' && ids.includes(t.id)) errors.push(`${k}: ${t.id} is "Check what changed" but in the roadmap`);
  ids.forEach((id, i) => needs[id].forEach(n => { if (ids.indexOf(n) > i && (now.some(t => t.id === n) || !now.some(t => t.id === id))) errors.push(`${k}: ${id} comes before ${n}, which it needs`); }));
}
// the goal "Start working in BIM" (juniors) gives the plan of the goal "current role"
const idsOf = p => p.ph.flatMap(x => [x.m, x.s]).filter(Boolean).map(t => t.id).join();
for (const role of ['mod-arc','mod-str','mod-mep','spec']){ const p = planFor(role, 'junior', 'start');
  if (p.st.goal !== 'start' || idsOf(p) !== idsOf(planFor(role, 'junior', 'grow'))) errors.push(`${role}/junior/start: not the same plan as "current role"`); }
if (errors.length){ console.error(`Plan check failed with ${errors.length} error(s):`); errors.forEach(e => console.error('- ' + e)); process.exit(1); }
console.log(`Plans checked: ${plans.length}. Every "Learn now" skill is in its roadmap and prerequisites come first.`);
