{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https:\/\//.test(u) ? u : '#';

const ROLES = {
  'mod-arc':{label:'BIM modeler – Architecture',w:'mod',next:'spec'},
  'mod-str':{label:'BIM modeler – Structure',w:'mod',next:'spec'},
  'mod-mep':{label:'BIM modeler – MEP',w:'mod',next:'spec'},
  'spec':{label:'BIM specialist',w:'spec',next:'coord'},
  'coord':{label:'BIM coordinator',w:'coord',next:'mgr'},
  'mgr':{label:'BIM manager',w:'mgr',next:'mgr'},
  'cde':{label:'CDE manager',w:'cde',next:'mgr'},
  'dm':{label:'BIM data manager',w:'dm',next:'dm'}
};
const SHORT = {'Standards & methods':'Standards','Regulation':'Regulation','openBIM':'openBIM','Data management':'Data mgmt','Data & analytics':'Analytics','Automation & coding':'Automation','Cloud data platforms':'Cloud','AI & digital twins':'AI'};
const METHOD = new Set(['Standards & methods','Regulation','openBIM','Data management']);
const MAT = {Standard:3, Established:3, Emerging:2, Experimental:0};
const EFF = {Low:0, Medium:1, High:2};
const VERDICTS = [['Learn now','--now'],['Learn later','--later'],['Watch','--watch'],['Ignore','--ignore']];
const verdict = s => s >= 18 ? 'Learn now' : s >= 13 ? 'Learn later' : s >= 7 ? 'Watch' : 'Ignore';
const colorOf = v => 'var(' + VERDICTS.find(x => x[0] === v)[1] + ')';
const fmtDate = d => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || ''); if (!m) return d || ''; const mon = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m[2]-1]; return (m[3] ? (+m[3]) + ' ' : '') + mon + ' ' + m[1]; };

let DATA = null, filter = 'all';

function state(){
  const role = $('#role').value, level = $('#level').value, goal = $('#goal').value;
  let target = role;
  if (goal === 'next') target = ROLES[role].next;
  if (goal === 'data') target = 'dm';
  return {role, level, goal, target};
}

function scored(target){
  const key = ROLES[target].w;
  return DATA.topics.map(t => {
    const rv = t.w[key];
    const score = 2*rv + 2*t.demand + MAT[t.maturity] - EFF[t.effort];
    return {...t, rv, score, v: verdict(score)};
  }).sort((a,b) => b.score - a.score || EFF[a.effort] - EFF[b.effort]);
}

function roadmap(list, st){
  const used = new Set(), phases = [];
  const ok = (t, i) => t.score >= 13 && !used.has(t.id) && !(st.level === 'junior' && i < 2 && t.effort === 'High');
  const pin = st.goal === 'cert' ? ['uni11337','iso19650'] : [];
  for (let i = 0; i < 3; i++){
    let m = list.find(t => pin[i] === t.id && ok(t,i)) || list.find(t => METHOD.has(t.cat) && ok(t,i));
    if (m) used.add(m.id);
    let s = list.find(t => !METHOD.has(t.cat) && ok(t,i));
    if (s) used.add(s.id);
    phases.push({m, s});
  }
  return phases;
}

function drawRadar(list){
  const svg = $('#radar'), cx = 320, cy = 320, R = 228;
  const cats = ['Standards & methods','Regulation','openBIM','Data management','Data & analytics','Automation & coding','Cloud data platforms','AI & digital twins'];
  // ring: [inner, outer, best score, worst score]
  const ring = {'Learn now':[0,.42,23,18],'Learn later':[.42,.64,17,13],'Watch':[.64,.84,12,7],'Ignore':[.84,1,6,-2]};
  const span = 2*Math.PI/cats.length;
  let g = '';
  [[1,'var(--panel)'],[.84,'var(--bg)'],[.64,'var(--panel)'],[.42,'var(--a2)']].forEach(([f,c]) =>
    g += `<circle cx="${cx}" cy="${cy}" r="${R*f}" fill="${c}" stroke="var(--line)"/>`);
  cats.forEach((c,i) => {
    const a = i*span - Math.PI/2;
    g += `<line x1="${cx}" y1="${cy}" x2="${cx+R*Math.cos(a)}" y2="${cy+R*Math.sin(a)}" stroke="var(--line)"/>`;
    const am = a + span/2, ca = Math.cos(am), sa = Math.sin(am);
    const anchor = ca > 0.3 ? 'start' : ca < -0.3 ? 'end' : 'middle';
    g += `<text class="cat" x="${cx+(R+14)*ca}" y="${cy+(R+14)*sa + (sa > 0.3 ? 10 : sa < -0.3 ? -4 : 4)}" text-anchor="${anchor}">${esc(SHORT[c] || c)}</text>`;
  });
  // ring names on the left horizontal axis, between the dots
  Object.entries(ring).forEach(([v,[r0,r1]]) =>
    g += `<text class="ring" x="${cx - R*(r0+r1)/2}" y="${cy-5}" text-anchor="middle">${v === 'Learn now' ? 'Now' : v === 'Learn later' ? 'Later' : v}</text>`);
  list.forEach((t,i) => t.n = i + 1);
  cats.forEach((c,i) => {
    const a0 = i*span - Math.PI/2, pad = span*0.12;
    // place each ring's dots of this slice on their own: spread across the slice, alternating two radii so neighbours never touch
    const groups = {};
    list.filter(t => t.cat === c).forEach(t => (groups[t.v] = groups[t.v] || []).push(t));
    Object.values(groups).flatMap(gr => gr.map((t,k) => [t,k,gr.length])).forEach(([t,k,n]) => {
      const [r0,r1] = ring[t.v];
      const lane = n === 1 ? 0.55 : (k % 2 ? 0.78 : 0.38);
      const rr = R*(r0 + (r1-r0)*lane) + (r0 === 0 ? 10 : 0);
      const a = a0 + pad + (span - 2*pad)*((k + 0.5)/n);
      const x = (cx + rr*Math.cos(a)).toFixed(1), y = (cy + rr*Math.sin(a)).toFixed(1);
      g += `<g class="dot" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${t.n}. ${esc(t.topic)}: ${t.v}, score ${t.score}"><title>${t.n}. ${esc(t.topic)} — ${t.v} (${t.score})</title><circle cx="${x}" cy="${y}" r="14" fill="${colorOf(t.v)}" stroke="var(--panel)" stroke-width="2"/><text class="num${t.v === 'Ignore' ? ' dark' : ''}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${t.n}</text></g>`;
    });
  });
  svg.innerHTML = g;
  $('#radarKey').innerHTML = list.map(t => `<li><button type="button" data-id="${esc(t.id)}"><span class="kn${t.v === 'Ignore' ? ' dark' : ''}" style="--c:${colorOf(t.v)}">${t.n}</span><span class="kt">${esc(t.topic)}</span><span class="ks">${t.score}</span></button></li>`).join('');
}

// Plain-language reason behind a score, built only from the scored inputs (no new facts)
function whyText(t, roleLabel){
  const d = t.demand >= 5 ? 'strong demand in Italy (law, tenders or job ads)' : t.demand === 4 ? 'clear demand in Italy' : t.demand === 3 ? 'moderate demand (may rest on non-Italian evidence)' : 'little demand found in Italy';
  const r = t.rv >= 5 ? `core for the ${roleLabel} role` : t.rv === 4 ? `important for the ${roleLabel} role` : t.rv === 3 ? `useful for the ${roleLabel} role` : `minor for the ${roleLabel} role`;
  const m = {Standard:'an established standard', Established:'stable and widely used', Emerging:'still emerging', Experimental:'experimental'}[t.maturity] || t.maturity;
  const e = {Low:'a few weeks', Medium:'about 1–3 months', High:'3 months or more'}[t.effort] || t.effort;
  return `${r[0].toUpperCase() + r.slice(1)}; ${d}; ${m}; ${e} to working level next to a full-time job.`;
}

function openTopic(id){
  const el = document.getElementById('t-' + id);
  if (!el) return;
  filter = 'all'; renderList(scored(state().target));
  history.pushState(null, '', '#ref/topics'); route(true);
  const d = document.getElementById('t-' + id); d.open = true; d.scrollIntoView({behavior:'smooth', block:'start'});
}

function renderList(list){
  $('#filters').innerHTML = [['all','All']].concat(VERDICTS.map(v => [v[0], v[0]])).map(([k,l]) =>
    `<button type="button" data-f="${esc(k)}" aria-pressed="${filter===k}">${esc(l)} (${k==='all'?list.length:list.filter(t=>t.v===k).length})</button>`).join('');
  $('#list').innerHTML = list.filter(t => filter === 'all' || t.v === filter).map(t => `
    <details class="topic" id="t-${esc(t.id)}">
      <summary><span class="pill" style="--c:${colorOf(t.v)}">${t.v}</span><span><span class="tname">${esc(t.topic)}</span><br><span class="tcat">${esc(t.cat)}</span></span><span class="score">${t.score}</span></summary>
      <div class="tbody">
        <div class="meta"><span>Role value ${t.rv}/5</span><span>Italy demand ${t.demand}/5</span><span>${esc(t.maturity)}</span><span>Effort ${esc(t.effort)}</span><span>Evidence ${esc(t.evidence)}</span></div>
        <div><b>Status (verified):</b> ${esc(t.status)}</div>
        <div><b>In plain words:</b> ${esc(whyText(t, ROLES[state().target].label))}</div>
        <div><b>Next step:</b> ${esc(t.next)}</div>
        <div><b>Sources</b> <span class="small muted">(source date ${esc(fmtDate(t.sourceDate))}, reviewed ${esc(fmtDate(t.reviewed))})</span>
          <ul>${t.sources.map(s => `<li><a href="${esc(safeUrl(s[1]))}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul></div>
      </div>
    </details>`).join('');
}

function render(){
  const st = state(), list = scored(st.target);
  const tl = ROLES[st.target].label, rl = ROLES[st.role].label;
  drawRadar(list);
  const now = list.filter(t => t.v === 'Learn now').length;
  const disc = discOf(st.role);
  if (!tfilterTouched) tfilter = disc;
  const fresh = toolsFor(disc).slice(0,4);
  $('#ovTitle').textContent = disc === 'all' ? 'What is new in BIM tools' : `What is new for ${DISC[disc]}`;
  $('#ovText').textContent = disc === 'all' ? 'The newest features and plugins that change how BIM work is done. Pick a modeler role (ARC, STR, MEP) to see your discipline first.' : `The newest features and plugins for ${DISC[disc]} work, discipline-specific tools first.`;
  $('#ovTools').innerHTML = fresh.map(t => `<div class="nt"><b>${esc(t.name)}</b><span class="d">${esc(t.date ? fmtDate(t.date) : (t.dateNote || ''))}</span><p>${esc(t.what.split('. ')[0].replace(/\.$/,''))}.</p></div>`).join('');
  const LV = {junior:'Junior', mid:'Mid level', senior:'Senior'}[st.level];
  const GL = {grow:'stronger in current role', next:'next role: ' + ROLES[ROLES[st.role].next].label, cert:'UNI 11337 certification', data:'move to BIM data'}[st.goal];
  const prof = `<b>${esc(rl)}</b> · ${esc(LV)} · goal: ${esc(GL)} · <a href="#start">Change</a>`;
  $('#profile1').innerHTML = prof; $('#profile2').innerHTML = prof;
  $('#refTarget').textContent = tl;
  $('#sumTitle').textContent = `Your top 5 skills to learn`;
  $('#sumText').textContent = `Scored for the ${tl} role. ${now} of ${list.length} skills are "Learn now".`;
  $('#topList').innerHTML = list.slice(0,5).map(t => `<li><a href="#ref/topics" data-id="${esc(t.id)}">${esc(t.topic)}</a> <span>· ${esc(t.v)} · score ${t.score}</span><span class="why">${esc(whyText(t, tl))}</span></li>`).join('');
  const ph0 = roadmap(list, st)[0];
  $('#ovPriority').innerHTML = `<b>Start this month:</b> ${ph0.m ? esc(ph0.m.topic) : '—'}${ph0.s ? ' + ' + esc(ph0.s.topic) : ''}. This is phase 1 of your <a href="#plan/roadmap">9-month roadmap</a>, with matching <a href="#plan/courses">courses</a>.`;
  $('#startPreview').textContent = `For a ${rl} (${LV.toLowerCase()}) whose goal is: ${GL}. The plan targets the ${tl} role. Top skill right now: ${list[0].topic} (score ${list[0].score}). ${toolsFor(disc).length} tools and plugins are listed for ${disc === 'all' ? 'all disciplines' : DISC[disc]}.`;
  renderTools();

  const ph = roadmap(list, st);
  const lvl = {junior:'As a junior, high-effort topics wait until the last phase.', mid:'', senior:'As a senior, any topic can enter the plan.'}[st.level];
  $('#rmText').textContent = `Three phases of about three months. Each pairs one method or standard with one hands-on skill, chosen by score for the ${tl} role. ${lvl}`.trim();
  const cl = t => { const cs = coursesFor(t.id).slice(0,2); return cs.length ? `<div class="courses">${cs.map(c => `<a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}</a><span class="muted">${esc(ratingText(c))} · ${esc(c.cost)} · ${esc(c.lang)}</span>`).join('')}</div>` : ''; };
  const step = (t, kind) => t ? `<div class="step"><span class="kind">${kind}</span><span class="name">${esc(t.topic)}</span><span>${esc(t.next)}</span><span class="small muted">Score ${t.score} · effort ${esc(t.effort)}</span>${cl(t)}</div>` : `<div class="step"><span class="kind">${kind}</span><span class="muted">No further topic scores 13+ for this role.</span></div>`;
  $('#phases').innerHTML = ph.map((p,i) => `<div class="phase"><span class="when">Months ${i*3+1}–${i*3+3}</span>${step(p.m,'Method or standard')}${step(p.s,'Hands-on skill')}</div>`).join('');
  if (st.role.startsWith('mod-')) $('#rmText').textContent += ' The three modeler disciplines share the same weights for now.';
  renderList(list);
}

const DISC = {all:'All', arc:'Architecture', str:'Structure', mep:'MEP', infra:'Infrastructure', land:'Landscape'};
const discOf = role => ({'mod-arc':'arc','mod-str':'str','mod-mep':'mep'}[role] || 'all');
let tfilter = 'all', tfilterTouched = false;
// newest first; for one discipline, tools made for that discipline come before general Revit tools
const toolsFor = disc => (DATA.tools || []).filter(t => disc === 'all' || t.disc.includes(disc))
  .sort((a,b) => (disc === 'all' ? 0 : (a.disc.length >= 3) - (b.disc.length >= 3)) || (b.date || '0').localeCompare(a.date || '0'));
function renderTools(){
  const all = DATA.tools || [];
  $('#tfilters').innerHTML = Object.entries(DISC).map(([k,l]) => `<button type="button" data-f="${k}" aria-pressed="${tfilter===k}">${esc(l)} (${k==='all'?all.length:all.filter(t=>t.disc.includes(k)).length})</button>`).join('');
  $('#toolList').innerHTML = toolsFor(tfilter).map(t => `
    <article class="tool">
      <h3>${esc(t.name)}</h3>
      <span class="by">${esc(t.vendor)} · ${esc(t.date ? fmtDate(t.date) : t.dateNote)}${t.date && t.dateNote ? ' · ' + esc(t.dateNote) : ''}</span>
      <div class="badges"><span class="tag${/preview/i.test(t.status) ? ' prev' : ''}">${esc(t.status)}</span><span class="tag">${esc(t.cost)}</span>${t.disc.map(x => `<span class="tag">${esc(DISC[x])}</span>`).join('')}</div>
      <p><span class="lbl">What it does: </span>${esc(t.what)}</p>
      <p><span class="lbl">Instead of: </span>${esc(t.instead)}</p>
      <ul>${t.sources.map(s => `<li><a href="${esc(safeUrl(s[1]))}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul>
    </article>`).join('');
}
const costKind = c => c.cost === 'Free' ? 'free' : c.cost === '_' ? 'unknown' : 'paid';
// Best score first: rated courses with 20+ ratings by rating, then rated with fewer, then courses whose page shows no rating.
const tier = c => c.rating == null ? 2 : (c.ratingCount >= 20 ? 0 : 1);
const byScore = (a,b) => tier(a) - tier(b) || (b.rating||0) - (a.rating||0) || (b.ratingCount||0) - (a.ratingCount||0);
const ratingText = c => c.rating == null ? 'no rating on page' : `★ ${c.rating.toFixed(1)} (${c.ratingCount.toLocaleString('en-US')})`;
function coursesFor(id){
  return (DATA.courses || []).filter(c => c.topics.includes(id)).sort(byScore);
}
let cfilter = 'all';
function renderCourses(){
  const all = DATA.courses || [];
  const names = Object.fromEntries(DATA.topics.map(t => [t.id, t.topic]));
  const opts = [['all','All'],['free','Free'],['paid','Paid'],['unknown','_ (not verified)']];
  $('#cfilters').innerHTML = opts.map(([k,l]) => `<button type="button" data-f="${k}" aria-pressed="${cfilter===k}">${esc(l)} (${k==='all'?all.length:all.filter(c=>costKind(c)===k).length})</button>`).join('');
  $('#courseList').innerHTML = all.filter(c => cfilter === 'all' || costKind(c) === cfilter).sort(byScore).map(c => `
    <div class="course">
      <a class="cname" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}</a>
      <span class="cost">${esc(c.cost)}</span>
      <div class="cmeta"><span class="tag">${esc(ratingText(c))}</span><span class="tag">${esc(c.lang)}</span>${esc(c.provider)} · ${esc(c.notes)} · checked ${esc(fmtDate(c.checked))}<br>Topics: ${c.topics.map(id => esc(names[id] || id)).join(', ')}</div>
    </div>`).join('');
}

function renderWeek(){
  const ch = DATA.changes, last = DATA.lastReview;
  const thisWeek = ch.filter(c => c.date === last);
  const real = thisWeek.filter(c => c.kind !== 'Correction');
  $('#weekText').textContent = `Review of ${fmtDate(last)}: ` + (real.length ? `${real.length} change(s).` : 'no relevant changes since the previous review.') + (thisWeek.length - real.length ? ` ${thisWeek.length - real.length} correction(s) to older facts.` : '') + ' Full history below.';
  $('#changes').innerHTML = ch.map(c => `<div class="change"><span class="d">${esc(fmtDate(c.date))}</span><div><b>${esc(c.kind)} · ${esc(c.topic)}</b><br>${esc(c.text)} <span class="muted">(${esc(c.effect)})</span>${c.source ? ` <a href="${esc(safeUrl(c.source[1]))}" target="_blank" rel="noopener">${esc(c.source[0])}</a>` : ''}</div></div>`).join('');
}

function restore(){
  try { const s = JSON.parse(localStorage.getItem('aecRadar') || '{}'); ['role','level','goal'].forEach(k => { if (s[k] && $('#'+k).querySelector(`option[value="${s[k]}"]`)) $('#'+k).value = s[k]; }); } catch(e) {}
}
function save(){ try { const st = state(); localStorage.setItem('aecRadar', JSON.stringify({role:st.role, level:st.level, goal:st.goal})); } catch(e) {} }

$('#pick').addEventListener('change', () => { save(); render(); });
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; renderList(scored(state().target)); });
$('#tfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tfilter = b.dataset.f; tfilterTouched = true; renderTools(); });
$('#cfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cfilter = b.dataset.f; renderCourses(); });
$('#topList').addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (a) { e.preventDefault(); openTopic(a.dataset.id); } });
$('#radarKey').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openTopic(b.dataset.id); });
$('#radar').addEventListener('click', e => { const d = e.target.closest('.dot'); if (d) openTopic(d.dataset.id); });
$('#radar').addEventListener('keydown', e => { const d = e.target.closest('.dot'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openTopic(d.dataset.id); } });

const VIEWS = {start:[], plan:['summary','radar','roadmap','courses'], new:['tools','week'], ref:['topics','italy','method','about']};
const OLD = {top:'plan/radar', overview:'plan/summary', tools:'new/tools', roadmap:'plan/roadmap', topics:'ref/topics', week:'new/week', courses:'plan/courses', method:'ref/method'};
// GoatCounter: count each tab once per visit to it; works only after count.js has loaded
function gcCount(o){
  const send = () => { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(o); } catch(e) {} };
  if (window.goatcounter && window.goatcounter.count) send(); else window.addEventListener('load', send, {once:true});
}
let lastPath = '';
function route(keepScroll){
  let h = location.hash.slice(1);
  if (OLD[h]) { h = OLD[h]; history.replaceState(null, '', '#' + h); }
  let [v, s] = h.split('/');
  if (!VIEWS[v]) v = 'start';
  if (VIEWS[v].length && !VIEWS[v].includes(s)) s = VIEWS[v][0];
  document.querySelectorAll('.view').forEach(e => { e.hidden = e.id !== 'v-' + v; });
  document.querySelectorAll('#v-' + v + ' .panel').forEach(p => { p.hidden = p.dataset.sub !== s; });
  document.querySelectorAll('.tabs a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  document.querySelectorAll('#v-' + v + ' .sub a').forEach(a => a.dataset.s === s ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  if (!keepScroll) window.scrollTo(0, 0);
  const p = location.pathname + '#' + v + (s ? '/' + s : '');
  if (p !== lastPath) { lastPath = p; gcCount({path: p, title: document.title + ' – ' + v + (s ? ' / ' + s : '')}); }
}
window.addEventListener('hashchange', () => route());
route();

// "Was this useful?" — one answer per browser, counted as a GoatCounter event
(function(){
  let done = null;
  try { done = localStorage.getItem('aecUseful'); } catch(e) {}
  const show = () => { $('#usefulBtns').hidden = true; $('#usefulThanks').hidden = false; };
  if (done) show();
  $('#usefulBtns').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    gcCount({path: 'useful-' + b.dataset.v, title: 'Was this useful: ' + b.dataset.v, event: true});
    try { localStorage.setItem('aecUseful', b.dataset.v); } catch(e) {}
    show();
  });
})();

fetch('radar.json', {cache:'no-cache'}).then(r => r.json()).then(d => {
  DATA = d; $('#lastReview').textContent = fmtDate(d.lastReview);
  restore(); render(); renderWeek(); renderCourses();
}).catch(() => { $('#ovText').textContent = 'The data could not be loaded. Please reload the page.'; });
}
