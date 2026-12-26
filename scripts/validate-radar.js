'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const file = path.join(root, 'radar.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

const errors = [];
const warnings = [];
const roles = ['arc','str','mep','spec','coord','mgr','cde','dm'];
const maturities = new Set(['Standard','Established','Emerging','Experimental']);
const efforts = new Set(['Low','Medium','High']);
const evidence = new Set(['Strong','Medium','Weak']);
const categories = new Set([
  'Standards & methods','Regulation','openBIM','Data management',
  'Data & analytics','Automation & coding','Cloud data platforms','AI & digital twins',
  'Modelling & coordination','BIM management'
]);

function isDate(value){
  return /^\d{4}-\d{2}(-\d{2})?$/.test(value) || value === 'not verified' || value === 'date not stated by the sources';
}

if (!/^20\d{2}-\d{2}-\d{2}$/.test(data.lastReview)) errors.push('lastReview must be a YYYY-MM-DD date');
if (data.country !== 'Italy') errors.push('country must be Italy');

const ids = new Set();
for (const topic of data.topics || []){
  if (ids.has(topic.id)) errors.push(`duplicate topic id: ${topic.id}`);
  ids.add(topic.id);

  for (const field of ['id','topic','cat','status','next','sourceDate','reviewed']){
    if (!topic[field]) errors.push(`${topic.id}: missing ${field}`);
  }
  if (!categories.has(topic.cat)) errors.push(`${topic.id}: unknown category ${topic.cat}`);
  if (!maturities.has(topic.maturity)) errors.push(`${topic.id}: unknown maturity ${topic.maturity}`);
  if (!efforts.has(topic.effort)) errors.push(`${topic.id}: unknown effort ${topic.effort}`);
  if (!evidence.has(topic.evidence)) errors.push(`${topic.id}: unknown evidence ${topic.evidence}`);
  if (!Number.isInteger(topic.demand) || topic.demand < 1 || topic.demand > 5){
    errors.push(`${topic.id}: demand must be an integer from 1 to 5`);
  }
  { // job demand follows one written rule (see the method page): the count in the job-ad sample decides, when there is one
    const J = data.jobSample, n = J && J.counts ? J.counts[topic.id] : undefined, share = n === undefined ? null : n / ((J.of || {})[topic.id] || J.n);
    const adScore = share === null ? null : share >= 0.5 ? 5 : share >= 0.25 ? 4 : share >= 0.1 ? 3 : n >= 1 ? 2 : 1;
    const want = topic.demandBasis === 'ads' ? adScore : {disc: 3, unmeasured: 2, none: 1}[topic.demandBasis];
    if (want == null) errors.push(`${topic.id}: demandBasis must be ads, disc, unmeasured or none (ads needs a job-ad count)`);
    else if (want !== topic.demand) errors.push(`${topic.id}: demand ${topic.demand} does not follow the rule (${topic.demandBasis} gives ${want})`);
    if (adScore !== null && topic.demandBasis !== 'ads') errors.push(`${topic.id}: it has a job-ad count, so demandBasis must be ads`);
    if (!['law','docs','none'].includes(topic.legal)) errors.push(`${topic.id}: legal must be law, docs or none`);
  }
  for (const k of ['next','nextSenior','nextCheck']) if (!!topic[k] !== !!topic[k + 'It']) errors.push(`${topic.id}: ${k} and ${k}It are needed together (English and Italian)`);
  if (Object.keys(topic.nextBy || {}).join() !== Object.keys(topic.nextByIt || {}).join()) errors.push(`${topic.id}: nextBy and nextByIt need the same roles`);
  if (['iso19650','uni11337','art43'].includes(topic.id) && !topic.nextCheck) errors.push(`${topic.id}: nextCheck is needed (senior "Check what changed")`);
  if (topic.only !== undefined && (!Array.isArray(topic.only) || !topic.only.length || topic.only.some(r => !['mod-arc','mod-str','mod-mep','spec','coord','mgr','cde','dm'].includes(r)))) errors.push(`${topic.id}: only must list roles`);
  if (!isDate(topic.sourceDate)) errors.push(`${topic.id}: invalid sourceDate`);
  if (!isDate(topic.reviewed)) errors.push(`${topic.id}: invalid reviewed date`);

  if (!topic.w || typeof topic.w !== 'object'){
    errors.push(`${topic.id}: missing role weights`);
  } else {
    for (const role of roles){
      const value = topic.w[role];
      if (!Number.isInteger(value) || value < 1 || value > 5){
        errors.push(`${topic.id}: weight ${role} must be an integer from 1 to 5`);
      }
    }
  }

  if (!Array.isArray(topic.sources) || topic.sources.length === 0){
    errors.push(`${topic.id}: at least one source is required`);
  } else {
    if (topic.sources.length === 1) warnings.push(`${topic.id}: only one source`);
    for (const source of topic.sources){
      if (!Array.isArray(source) || (source.length !== 2 && source.length !== 3) || !source[0] || !/^https:\/\//.test(source[1]) || (source.length === 3 && !['training','draft','stdbody','docs','releases','listings','unverified','foreignad'].includes(source[2]))){
        errors.push(`${topic.id}: source must be [name, https:// URL] or [name, URL, known label]`);
      }
    }
  }

  { const J = data.jobSample, inSample = J && J.counts && J.counts[topic.id] >= 1 && !topic.sources.some(s => s[1] === J.url);
    const nEv = topic.sources.filter(s => s[2] !== 'foreignad').length + (inSample ? 1 : 0);
    if (nEv < 2 && !topic.limitedEvidence) errors.push(`${topic.id}: fewer than 2 sources that count as evidence: mark limitedEvidence`);
    if (nEv >= 2 && topic.limitedEvidence) errors.push(`${topic.id}: ${nEv} sources count as evidence: remove limitedEvidence`); }
  if (topic.evidence === 'Weak') warnings.push(`${topic.id}: weak evidence`);
  if (topic.nextBy !== undefined){
    const groups = new Set(['mod','spec','coord','mgr','cde','dm']);
    if (typeof topic.nextBy !== 'object' || !topic.nextBy) errors.push(`${topic.id}: nextBy must be an object`);
    else for (const [k, val] of Object.entries(topic.nextBy)) if (!groups.has(k) || typeof val !== 'string' || !val) errors.push(`${topic.id}: nextBy.${k} must be a text for mod, spec, coord, mgr, cde or dm`);
  }
}

for (const change of data.changes || []){
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(change.date)) errors.push(`change with invalid date: ${change.date}`);
  for (const field of ['topic','kind','text','effect']) if (!change[field]) errors.push(`change missing ${field}`);
  // who the change is for: returning visitors see only the changes for their skills or their role
  const n = `change ${change.date} ${change.topic}`, known = new Set(data.topics.map(t => t.id)), roles = ['mod-arc','mod-str','mod-mep','spec','coord','mgr','cde','dm'];
  if (change.date >= '2026-12-25' && !Array.isArray(change.topics)) errors.push(`${n}: "topics" is needed, a list of the skills it affects (empty if it is not about single skills)`);
  for (const id of change.topics || []) if (!known.has(id)) errors.push(`${n}: unknown topic ${id}`);
  if (change.roles !== undefined && change.roles !== 'all' && !(Array.isArray(change.roles) && change.roles.length && change.roles.every(r => roles.includes(r)))) errors.push(`${n}: roles must be "all" or a list of role codes`);
}


for (const course of data.courses || []){
  const n = course.name || '(unnamed course)';
  for (const field of ['name','provider','url','cost','lang','checked']) if (!course[field]) errors.push(`course ${n}: missing ${field}`);
  if (!['course','guide','certification'].includes(course.kind)) errors.push(`course ${n}: kind must be course, guide or certification`);
  if (course.until !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(course.until)) errors.push(`course ${n}: until must be a date (YYYY-MM-DD)`);
  if (course.url && !/^https:\/\//.test(course.url)) errors.push(`course ${n}: url must be https://`);
  if (!Array.isArray(course.topics) || !course.topics.length) errors.push(`course ${n}: no topics`);
  else for (const id of course.topics) if (!ids.has(id)) errors.push(`course ${n}: unknown topic ${id}`);
  if (course.rating != null && (typeof course.rating !== 'number' || course.rating < 0 || course.rating > 5)) errors.push(`course ${n}: rating must be 0-5 or null`);
  if (course.providerRating != null && course.rating != null) errors.push(`course ${n}: a provider's own rating must not also be stored as rating`);
  if (course.softwareCo !== undefined && !['vendor','reseller'].includes(course.softwareCo)) errors.push(`course ${n}: softwareCo must be vendor or reseller`);
  // exact prices only for ISO 19650 and UNI 11337 (certificates and courses); the others change with discounts
  const priced = !/^(Udemy|Coursera|LinkedIn Learning)\b/.test(course.provider || '') && (course.kind === 'certification' || /UNI 11337|ISO 19650|certificazione/i.test(course.name || '') || (course.topics || []).some(id => ['iso19650','uni11337'].includes(id)));
  if (!priced && /[€£$]/.test((course.cost || '') + (course.notes || ''))) errors.push(`course ${n}: no exact price for this course; write Free, Paid or _ as cost`);
  if (course.for && !['junior','senior'].includes(course.for)) errors.push(`course ${n}: "for" must be junior or senior (mid level counts as senior)`);
  if (course.only !== undefined && (!Array.isArray(course.only) || !course.only.length || course.only.some(r => !['mod-arc','mod-str','mod-mep','spec','coord','mgr','cde','dm'].includes(r)))) errors.push(`course ${n}: only must list roles`);
  if (course.softwareCo && course.kind === 'certification') errors.push(`course ${n}: the software-company note is only for courses and guides`);
  if (course.notFirst !== undefined && course.notFirst !== true) errors.push(`course ${n}: notFirst can only be true`);
  if (course.examPrep !== undefined && (course.examPrep !== true || course.kind !== 'course')) errors.push(`course ${n}: examPrep can only be true, on a course`);
  if (course.startFor !== undefined){
    if (!Array.isArray(course.startFor) || !course.startFor.length || course.kind === 'certification' || course.notFirst || course.examPrep) errors.push(`course ${n}: startFor must be a list of skills, on a course or guide without notFirst or examPrep`);
    else for (const id of course.startFor) if (!course.topics.includes(id)) errors.push(`course ${n}: startFor ${id} is not one of its topics`);
  }
  if (course.startForSenior !== undefined && (!Array.isArray(course.startForSenior) || !course.startForSenior.length || course.kind === 'certification' || course.examPrep || course.startForSenior.some(id => !course.topics.includes(id)))) errors.push(`course ${n}: startForSenior must be a list of its own topics, on a course or guide without examPrep (notFirst is allowed: seniors usually know the skill it needs)`);
  if (course.startForMid !== undefined && (!Array.isArray(course.startForMid) || !course.startForMid.length || course.kind === 'certification' || course.examPrep || course.startForMid.some(id => !course.topics.includes(id)))) errors.push(`course ${n}: startForMid must be a list of its own topics, on a course or guide without examPrep (notFirst is allowed: people with some years of work usually know the skill it needs)`);
  if (course.juniorStart && !course.topics.every(id => ['iso19650','ifc43'].includes(id))) errors.push(`course ${n}: juniorStart only for ISO 19650 and IFC`);
  if (course.preview && (!/^https:\/\//.test(course.preview.url || '') || !isDate(course.preview.checked || ''))) errors.push(`course ${n}: preview needs an https url and a checked date`);
}

const discs = new Set(['arc','str','mep','infra','land']);
for (const tool of data.tools || []){
  const n = tool.name || '(unnamed tool)';
  for (const field of ['name','vendor','status','cost','what','instead','checked']) if (!tool[field]) errors.push(`tool ${n}: missing ${field}`);
  if (!Array.isArray(tool.disc) || !tool.disc.length || tool.disc.some(d => !discs.has(d))) errors.push(`tool ${n}: disc must list arc/str/mep/infra/land`);
  if (tool.sys !== undefined && (!tool.disc.includes('mep') || !Array.isArray(tool.sys) || !tool.sys.length || tool.sys.some(s => !['hvac','plumb','elec'].includes(s)))) errors.push(`tool ${n}: sys must list hvac/plumb/elec, on an MEP tool`);
  if (!['plugin','builtin','app'].includes(tool.kind)) errors.push(`tool ${n}: kind must be plugin (you add it to a program), builtin (already in the software) or app (a separate program)`);
  if (!['free','paid','inc','unknown'].includes(tool.price)) errors.push(`tool ${n}: price must be free, paid, inc (included in the software) or unknown`);
  if (!tool.basis && !/^Autodesk/.test(tool.vendor)) errors.push(`tool ${n}: basis is needed, what the choice rests on (maker, reviews, updates)`);
  if (tool.repo !== undefined && !/^https:\/\/(www\.)?github\.com\//.test(tool.repo)) errors.push(`tool ${n}: repo must be a GitHub address`);
  if (tool.date != null && !isDate(tool.date)) errors.push(`tool ${n}: invalid date`);
  for (const vid of tool.videos || []) if (!vid.title || !/^https:\/\//.test(vid.url || '') || !['feature','overview'].includes(vid.kind) || !isDate(vid.checked || '')) errors.push(`tool ${n}: video needs title, https url, kind feature|overview and a checked date`);
  if (!Array.isArray(tool.sources) || !tool.sources.length || tool.sources.some(x => !Array.isArray(x) || !/^https:\/\//.test(x[1] || ''))) errors.push(`tool ${n}: sources must be [label, https:// URL]`);
}

const workRoles = ['spec','coord','mgr','cde','dm'], badRoles = x => x.roles !== undefined && !(Array.isArray(x.roles) && x.roles.length && x.roles.every(r => workRoles.includes(r)));
for (const x of (data.tools || []).concat(data.problems || [])) if (badRoles(x)) errors.push(`${x.name || x.id}: roles must be a list of ${workRoles.join('/')}`);
// every role finds at least two problems of its own work
for (const [r, ok] of [...workRoles.map(r => [r, p => (p.roles || []).includes(r)]), ...['arc','str','mep'].map(d => [d, p => p.disc.includes(d)])]) if ((data.problems || []).filter(ok).length < 2) errors.push(`problems: fewer than two for ${r}`);
const toolNames = new Set((data.tools || []).map(t => t.name));
for (const p of data.problems || []){
  const n = `problem ${p.id}`, I = p.it || {}, http = u => /^https:\/\//.test(u || '');
  for (const f of ['id','title','why','checked']) if (!p[f]) errors.push(`${n}: missing ${f}`);
  for (const f of ['title','why'].concat(p.rule ? 'rule' : [])) if (!I[f]) errors.push(`${n}: Italian ${f} missing`);
  if (!Array.isArray(p.disc) || p.disc.some(d => !discs.has(d))) errors.push(`${n}: disc must list arc/str/mep/infra/land, or be empty for every discipline`);
  if (!Array.isArray(p.steps) || !p.steps.length || (I.steps || []).length !== p.steps.length) errors.push(`${n}: steps are needed, the same number in Italian`);
  if (!Array.isArray(p.help) || !p.help.length || (I.help || []).length !== p.help.length) errors.push(`${n}: help is needed, the same number in Italian`);
  for (const h of p.help || []) if (!h.text || (h.tool ? !toolNames.has(h.tool) : !(h.name && http(h.url) && ['free','paid','inc','unknown'].includes(h.price)))) errors.push(`${n}: help needs a text and a known tool, or name, https url and price`);
  if (!Array.isArray(p.sources) || p.sources.some(x => !Array.isArray(x) || !http(x[1])) || (p.rule && !p.sources.length)) errors.push(`${n}: sources must be [label, https:// URL], at least one when there is a rule`);
  const h = require('node:crypto').createHash('sha256').update(JSON.stringify([p.title, p.why, p.rule || '', p.steps, (p.help || []).map(x => x.text)])).digest('hex').slice(0, 12);
  if (I.src !== h) errors.push(`${n}: the English text changed; update the Italian text, then set it.src to ${h}`);
}

const seenVideo = new Set();
for (const v of data.videos || []){
  const n = v.id || '(video without id)';
  if (!/^[A-Za-z0-9_-]{11}$/.test(v.id || '')) errors.push(`video ${n}: id must be an 11-character YouTube id`);
  if (seenVideo.has(v.id)) errors.push(`video ${n}: duplicate`); seenVideo.add(v.id);
  for (const field of ['title','channel','lang','checked']) if (!v[field]) errors.push(`video ${n}: missing ${field}`);
  if (typeof v.official !== 'boolean') errors.push(`video ${n}: official must be true or false`);
  if (!['EN','IT'].includes(v.lang)) errors.push(`video ${n}: lang must be EN or IT`);
  if (v.checked && !isDate(v.checked)) errors.push(`video ${n}: invalid checked date`);
  if (v.stats != null && !(Array.isArray(v.stats) && v.stats.length === 2 && v.stats.every(Number.isInteger))) errors.push(`video ${n}: stats must be [views, likes] or null`);
  if (v.published != null && !isDate(v.published)) errors.push(`video ${n}: invalid published date`);
  if (v.teaches && !(v.it && v.it.teaches)) errors.push(`video ${n}: teaches needs its Italian text in it.teaches`);
  if (!Array.isArray(v.topics) || !v.topics.length) errors.push(`video ${n}: no topics`);
  else for (const id of v.topics) if (!ids.has(id)) errors.push(`video ${n}: unknown topic ${id}`);
}

for (const [id, ys] of Object.entries(data.ytSearch || {})){
  if (!ids.has(id)) errors.push(`ytSearch: unknown topic ${id}`);
  if (!ys || typeof ys.q !== 'string' || !ys.q.trim()) errors.push(`ytSearch ${id}: missing search words`);
  if (ys && !['EN','IT'].includes(ys.lang)) errors.push(`ytSearch ${id}: lang must be EN or IT`);
}

if (data.italyNow){
  if (!isDate(data.italyNow.checked || '')) errors.push('italyNow: invalid checked date');
  for (const it of data.italyNow.items || []){
    const n = it.title || '(untitled item)';
    if (!['rule','job','event'].includes(it.kind)) errors.push(`italyNow ${n}: kind must be rule, job or event`);
    for (const f of ['date','status','title','text','why']) if (!it[f]) errors.push(`italyNow ${n}: missing ${f}`);
    if (it.date && !/^20\d{2}-\d{2}(-\d{2})?$/.test(it.date)) errors.push(`italyNow ${n}: invalid date`);
    if (it.end && !isDate(it.end)) errors.push(`italyNow ${n}: invalid end date`);
    if (it.kind === 'job' && !/sample/i.test(it.status || '')) errors.push(`italyNow ${n}: job items must be labelled as a sample`);
    for (const id of it.topics || []) if (!ids.has(id)) errors.push(`italyNow ${n}: unknown topic ${id}`);
    if (!Array.isArray(it.sources) || !it.sources.length || it.sources.some(x => !Array.isArray(x) || !/^https:\/\//.test(x[1] || ''))) errors.push(`italyNow ${n}: sources must be [label, https:// URL]`);
  }
}

// prerequisites: known skills only, never the skill itself, and no circles
const byId = Object.fromEntries((data.topics || []).map(t => [t.id, t]));
for (const t of data.topics || []) for (const k of ['needs','helps']) for (const id of t[k] || []) if (!byId[id] || id === t.id) errors.push(`${t.id}: ${k} has an unknown skill (${id})`);
const seen = {};
const walk = (id, trail) => { if (trail.includes(id)) { errors.push(`needs: circle ${trail.concat(id).join(' > ')}`); return; } if (seen[id]) return; for (const n of (byId[id] || {}).needs || []) walk(n, trail.concat(id)); seen[id] = true; };
Object.keys(byId).forEach(id => walk(id, []));

// Italian texts: "it" holds the translation and "it.src" a hash of the English text it was made from,
// so an English text cannot change without its Italian version
const srcOf = (o, keys) => require('node:crypto').createHash('sha256').update(keys.map(k => o[k] || '').join('\n')).digest('hex').slice(0, 12);
const checkIt = (o, keys, required, n) => {
  if (!o.it) { errors.push(`${n}: Italian text missing ("it")`); return; }
  for (const k of required) if (o[k] && !o.it[k]) errors.push(`${n}: Italian "${k}" missing`);
  const h = srcOf(o, keys);
  if (o.it.src !== h) errors.push(`${n}: the English text changed; update the Italian text, then set it.src to ${h}`);
};
// tool names and version notes may stay as they are in Italian, so only the sentences are required
for (const t of data.tools || []) checkIt(t, ['name','status','cost','what','instead','dateNote'].concat(t.basis ? 'basis' : []), ['status','cost','what','instead','basis'], `tool ${t.name}`);
for (const i of (data.italyNow || {}).items || []) checkIt(i, ['status','title','text','why','note'], ['status','title','text','why','note'], `italyNow ${i.title}`);
for (const c of data.changes || []) checkIt(c, ['topic','text','effect'], ['topic','text','effect'], `change ${c.date} ${c.topic}`);
for (const c of data.courses || []) if (c.notes) checkIt(c, ['notes'], ['notes'], `course ${c.name}`);
for (const v of data.videos || []) if (v.note) checkIt(v, ['note'], ['note'], `video ${v.id}`);
for (const t of data.topics || []) checkIt(t, ['status'], ['status'], `topic ${t.id}`);
if (data.jobSample) checkIt(data.jobSample, ['source','note'], ['source','note'], 'jobSample');

if (data.jobSample){
  const J = data.jobSample;
  // the method text on the page names the date of the count
  { const d = new Date(J.date + 'T00:00Z'), f = l => d.toLocaleDateString(l, {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'}), read = p => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', p), 'utf8');
    if (!read('index.html').includes(`counted on ${f('en-GB')}`)) errors.push(`jobSample: the method text in index.html must say "counted on ${f('en-GB')}"`);
    if (!read('app.js').includes(`contati il ${f('it-IT')}`)) errors.push(`jobSample: the method text in app.js must say "contati il ${f('it-IT')}"`); }
  if (!isDate(J.date || '') || !/^https:\/\//.test(J.url || '') || !(J.n > 0)) errors.push('jobSample: needs a date, an https url and n > 0');
  // the scores use a dated copy of the counts on the job-advert page: it must match that update in jobs.json
  const jobs = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'jobs.json'), 'utf8')), snap = jobs.history.find(h => h.date === J.date);
  if (!snap) errors.push(`jobSample: jobs.json has no update of ${J.date}`);
  else for (const id of Object.keys(J.counts || {})){
    const c = snap.counts[(J.jobIds || {})[id]];
    if (!c || c[0] !== J.counts[id] || c[1] !== ((J.of || {})[id] || J.n)) errors.push(`jobSample ${id}: does not match jobs.json of ${J.date}`);
  }
  for (const [id, n] of Object.entries(J.counts || {})){ if (!ids.has(id)) errors.push(`jobSample: unknown topic ${id}`); if (!(Number.isInteger(n) && n >= 0 && n <= J.n)) errors.push(`jobSample ${id}: count must be 0..n`); }
}

if (errors.length){
  console.error(`Radar validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validated ${data.topics.length} topics, ${data.changes.length} changes, ${(data.courses||[]).length} courses, ${(data.tools||[]).length} tools and ${(data.videos||[]).length} videos.`);
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
