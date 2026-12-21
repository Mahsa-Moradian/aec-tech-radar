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
  'Data & analytics','Automation & coding','Cloud data platforms','AI & digital twins'
]);

function isDate(value){
  return /^\d{4}-\d{2}(-\d{2})?$/.test(value) || value === 'not verified';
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
      if (!Array.isArray(source) || source.length !== 2 || !source[0] || !/^https:\/\//.test(source[1])){
        errors.push(`${topic.id}: source must be [label, https:// URL]`);
      }
    }
  }

  if (topic.evidence === 'Weak') warnings.push(`${topic.id}: weak evidence`);
}

for (const change of data.changes || []){
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(change.date)) errors.push(`change with invalid date: ${change.date}`);
  for (const field of ['topic','kind','text','effect']) if (!change[field]) errors.push(`change missing ${field}`);
}


for (const course of data.courses || []){
  const n = course.name || '(unnamed course)';
  for (const field of ['name','provider','url','cost','lang','checked']) if (!course[field]) errors.push(`course ${n}: missing ${field}`);
  if (course.url && !/^https:\/\//.test(course.url)) errors.push(`course ${n}: url must be https://`);
  if (!Array.isArray(course.topics) || !course.topics.length) errors.push(`course ${n}: no topics`);
  else for (const id of course.topics) if (!ids.has(id)) errors.push(`course ${n}: unknown topic ${id}`);
  if (course.rating != null && (typeof course.rating !== 'number' || course.rating < 0 || course.rating > 5)) errors.push(`course ${n}: rating must be 0-5 or null`);
  if (course.preview && (!/^https:\/\//.test(course.preview.url || '') || !isDate(course.preview.checked || ''))) errors.push(`course ${n}: preview needs an https url and a checked date`);
}

const discs = new Set(['arc','str','mep','infra','land']);
for (const tool of data.tools || []){
  const n = tool.name || '(unnamed tool)';
  for (const field of ['name','vendor','status','cost','what','instead','checked']) if (!tool[field]) errors.push(`tool ${n}: missing ${field}`);
  if (!Array.isArray(tool.disc) || !tool.disc.length || tool.disc.some(d => !discs.has(d))) errors.push(`tool ${n}: disc must list arc/str/mep/infra/land`);
  if (tool.date != null && !isDate(tool.date)) errors.push(`tool ${n}: invalid date`);
  for (const vid of tool.videos || []) if (!vid.title || !/^https:\/\//.test(vid.url || '') || !['feature','overview'].includes(vid.kind) || !isDate(vid.checked || '')) errors.push(`tool ${n}: video needs title, https url, kind feature|overview and a checked date`);
  if (!Array.isArray(tool.sources) || !tool.sources.length || tool.sources.some(x => !Array.isArray(x) || !/^https:\/\//.test(x[1] || ''))) errors.push(`tool ${n}: sources must be [label, https:// URL]`);
}

if (errors.length){
  console.error(`Radar validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validated ${data.topics.length} topics, ${data.changes.length} changes, ${(data.courses||[]).length} courses and ${(data.tools||[]).length} tools.`);
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
