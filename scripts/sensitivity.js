// How much do the plans change when the weights of "value for the role" and "demand in Italy" change?
// Run: node scripts/sensitivity.js   (the results are quoted on the method page: update the text when they change)
const {load} = require('./plan-harness.js');
const F = '2*rv + 2*t.demand';
const run = (a, b) => load(code => { if (code.split(F).length !== 2) throw new Error('formula not found in app.js'); return code.replace(F, `${a}*rv + ${b}*t.demand`); }).plans;
const base = run(2, 2);
for (const [a, b] of [[2.5,1.5],[1.5,2.5],[3,1],[1,3]]){
  const r = run(a, b); let same = 0, set = 0, first = 0;
  r.forEach((p, i) => { const n = p.ids.filter(x => base[i].ids.includes(x)).length; same += n; set += n === 6; first += p.ids[0] === base[i].ids[0]; });
  console.log(`value ${a}, demand ${b}: ${(same / r.length).toFixed(1)} of 6 skills stay on average; same six skills in ${set} of ${r.length} plans; same first skill in ${first}`);
}
