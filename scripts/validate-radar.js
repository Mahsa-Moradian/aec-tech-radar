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

if (errors.length){
  console.error(`Radar validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validated ${data.topics.length} topics, ${data.changes.length} changes, and ${roles.length} role weight sets.`);
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
