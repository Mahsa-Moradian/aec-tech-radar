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
  const svg = $('#radar'), cx = 300, cy = 300, R = 270;
  const cats = ['Standards & methods','Regulation','openBIM','Data management','Data & analytics','Automation & coding','Cloud data platforms','AI & digital twins'];
  const ring = {'Learn now':[0,.32],'Learn later':[.32,.58],'Watch':[.58,.82],'Ignore':[.82,1]};
  let g = '';
  [1,.82,.58,.32].forEach((f,i) => g += `<circle cx="${cx}" cy="${cy}" r="${R*f}" fill="${['var(--panel)','var(--bg)','var(--panel)','var(--a2)'][i]}" stroke="var(--line)"/>`);
  cats.forEach((c,i) => {
    const a = (i/cats.length)*2*Math.PI - Math.PI/2;
    g += `<line x1="${cx}" y1="${cy}" x2="${cx+R*Math.cos(a)}" y2="${cy+R*Math.sin(a)}" stroke="var(--line)"/>`;
  });
  const byCat = {};
  list.forEach(t => (byCat[t.cat] = byCat[t.cat] || []).push(t));
  cats.forEach((c,i) => {
    const items = byCat[c] || [];
    const a0 = (i/cats.length)*2*Math.PI - Math.PI/2, span = 2*Math.PI/cats.length;
    const am = a0 + span/2;
    g += `<text x="${cx+(R-14)*Math.cos(am)}" y="${cy+(R-14)*Math.sin(am)}" text-anchor="middle" dominant-baseline="middle">${esc(SHORT[c] || c)}</text>`;
    items.forEach((t,k) => {
      const [r0,r1] = ring[t.v];
      const rr = R*(r0 + (r1-r0)*(0.35 + 0.4*((k%3)/2)));
      const a = a0 + span*((k+1)/(items.length+1));
      const x = cx + rr*Math.cos(a), y = cy + rr*Math.sin(a);
      g += `<g class="dot" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${esc(t.topic)}: ${t.v}, score ${t.score}"><title>${esc(t.topic)} — ${t.v} (${t.score})</title><circle cx="${x}" cy="${y}" r="9" fill="${colorOf(t.v)}" stroke="var(--panel)" stroke-width="2"/></g>`;
    });
  });
  svg.innerHTML = g;
}

function openTopic(id){
  const el = document.getElementById('t-' + id);
  if (!el) return;
  filter = 'all'; renderList(scored(state().target));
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
  $('#ovTitle').textContent = st.target === st.role ? `Overview for a ${rl}` : `From ${rl} to ${tl}`;
  $('#ovText').textContent = `Scored for the ${tl} role in Italy: ${now} of ${list.length} topics are "Learn now". These are the five that matter most.`;
  $('#topBars').innerHTML = list.slice(0,5).map(t => `<div class="bar" style="--c:${colorOf(t.v)}"><span class="t">${esc(t.topic)}</span><b>${t.score}</b><div class="track"><div class="fill" style="width:${Math.round(t.score/23*100)}%"></div></div></div>`).join('');

  const ph = roadmap(list, st);
  const lvl = {junior:'As a junior, high-effort topics wait until the last phase.', mid:'', senior:'As a senior, any topic can enter the plan.'}[st.level];
  $('#rmText').textContent = `Three phases of about three months. Each pairs one method or standard with one hands-on skill, chosen by score for the ${tl} role. ${lvl}`.trim();
  const cl = t => { const cs = coursesFor(t.id).slice(0,2); return cs.length ? `<div class="courses">${cs.map(c => `<a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}</a><span class="muted">${esc(ratingText(c))} · ${esc(c.cost)} · ${esc(c.lang)}</span>`).join('')}</div>` : ''; };
  const step = (t, kind) => t ? `<div class="step"><span class="kind">${kind}</span><span class="name">${esc(t.topic)}</span><span>${esc(t.next)}</span><span class="small muted">Score ${t.score} · effort ${esc(t.effort)}</span>${cl(t)}</div>` : `<div class="step"><span class="kind">${kind}</span><span class="muted">No further topic scores 13+ for this role.</span></div>`;
  $('#phases').innerHTML = ph.map((p,i) => `<div class="phase"><span class="when">Months ${i*3+1}–${i*3+3}</span>${step(p.m,'Method or standard')}${step(p.s,'Hands-on skill')}</div>`).join('');
  if (st.role.startsWith('mod-')) $('#rmText').textContent += ' The three modeler disciplines share the same weights for now.';
  renderList(list);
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
  $('#weekText').textContent = `Review of ${fmtDate(last)}: ` + (real.length ? `${real.length} change(s).` : 'no relevant changes this week.') + (thisWeek.length - real.length ? ` ${thisWeek.length - real.length} correction(s) to older facts.` : '') + ' Full history below.';
  $('#changes').innerHTML = ch.map(c => `<div class="change"><span class="d">${esc(fmtDate(c.date))}</span><div><b>${esc(c.kind)} · ${esc(c.topic)}</b><br>${esc(c.text)} <span class="muted">(${esc(c.effect)})</span>${c.source ? ` <a href="${esc(safeUrl(c.source[1]))}" target="_blank" rel="noopener">${esc(c.source[0])}</a>` : ''}</div></div>`).join('');
}

function restore(){
  try { const s = JSON.parse(localStorage.getItem('aecRadar') || '{}'); ['role','level','goal'].forEach(k => { if (s[k] && $('#'+k).querySelector(`option[value="${s[k]}"]`)) $('#'+k).value = s[k]; }); } catch(e) {}
}
function save(){ try { const st = state(); localStorage.setItem('aecRadar', JSON.stringify({role:st.role, level:st.level, goal:st.goal})); } catch(e) {} }

$('#pick').addEventListener('change', () => { save(); render(); });
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; renderList(scored(state().target)); });
$('#cfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cfilter = b.dataset.f; renderCourses(); });
$('#radar').addEventListener('click', e => { const d = e.target.closest('.dot'); if (d) openTopic(d.dataset.id); });
$('#radar').addEventListener('keydown', e => { const d = e.target.closest('.dot'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openTopic(d.dataset.id); } });

fetch('radar.json', {cache:'no-cache'}).then(r => r.json()).then(d => {
  DATA = d; $('#lastReview').textContent = fmtDate(d.lastReview);
  restore(); render(); renderWeek(); renderCourses();
}).catch(() => { $('#ovText').textContent = 'The data could not be loaded. Please reload the page.'; });
}
