'use strict';
// Builds the static guide pages (English and Italian), the Italian home page and sitemap.xml from radar.json,
// index.html and app.js.
// These pages exist so search engines can index single topics: the main site is one page with # views.
//   node scripts/build-pages.js          write the pages
//   node scripts/build-pages.js --check  fail if the committed pages are out of date (used in CI)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {italianHome} = require('./italian-home.js');
const {beginnerPage} = require('./beginner-page.js');
const {consultingPage} = require('./consulting-page.js');
const {certificatePage} = require('./certificate-page.js');
const {questionCard} = require('./question-cards');

const root = path.resolve(__dirname, '..');
const BASE = 'https://biviobim.com/';
const data = JSON.parse(fs.readFileSync(path.join(root, 'radar.json'), 'utf8'));
const JOBS = JSON.parse(fs.readFileSync(path.join(root, 'jobs.json'), 'utf8'));   // made by scripts/build-jobs.py
const IT = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'pages-it.json'), 'utf8'));
const CHECK = process.argv.includes('--check');
const problems = [];

// ---- roles and verdicts ----
const ROLES = {'mod-arc':'arc','mod-str':'str','mod-mep':'mep',spec:'spec',coord:'coord',mgr:'mgr',cde:'cde',dm:'dm'};
const ROLE_EN = {'mod-arc':'BIM modeler – Architecture','mod-str':'BIM modeler – Structure','mod-mep':'BIM modeler – MEP',spec:'BIM specialist',coord:'BIM coordinator',mgr:'BIM manager',cde:'CDE manager',dm:'BIM data manager'};
const ROLE_IT = {...ROLE_EN, 'mod-arc':'Modellatore BIM – Architettura','mod-str':'Modellatore BIM – Strutture','mod-mep':'Modellatore BIM – Impianti (MEP)'};
// the guide pages show a mid-level professional with the goal "current role", with the verdicts of the real plans (app.js)
const {planFor} = require('./plan-harness.js').load();
const plansOf = {};
const scored = role => plansOf[role] = plansOf[role] || (() => { const {list, ph} = planFor(role, 'mid', 'grow'), six = ph.flatMap(p => [p.m, p.s]); return six.concat(list.filter(t => !six.some(x => x.id === t.id))); })();
const verdictFor = (role, id) => scored(role).find(t => t.id === id).v;

// ---- page dates: a page's date moves only when its content changes (not on every review) ----
const DATES_FILE = path.join(root, 'scripts', 'pages-dates.json');
// The latest of the last review and the last entry in "changes": corrections between two reviews move the dates too
const lastChange = data.changes.map(c => c.date).concat(data.lastReview).sort().pop();
const oldDates = fs.existsSync(DATES_FILE) ? JSON.parse(fs.readFileSync(DATES_FILE, 'utf8')) : {};
const newDates = {};
function changed(id, key){
  const h = crypto.createHash('sha256').update(key).digest('hex').slice(0, 16);
  const o = oldDates[id];
  newDates[id] = o && o.hash === h ? o : {hash: h, date: lastChange};
  return newDates[id].date;
}

// ---- pages ----
const PAGES = [
  {key:'beginner', type:'beginner', en:'what-is-bim', it:'it/cos-e-il-bim', short:{en:'New to BIM?', it:'Cos’è il BIM'}},
  {key:'iso19650', type:'topic', id:'iso19650', en:'iso-19650', it:'it/iso-19650', short:{en:'ISO 19650', it:'ISO 19650'},
   h1:{en:'ISO 19650 in Italy: status, next step and who should learn it', it:'ISO 19650: stato attuale, cosa studiare e per quali ruoli BIM'}},
  {key:'uni11337', type:'topic', id:'uni11337', en:'uni-11337', it:'it/uni-11337', short:{en:'UNI 11337', it:'UNI 11337'},
   h1:{en:'UNI 11337 and BIM role certification in Italy: what to know', it:'UNI 11337 e certificazione dei ruoli BIM: cosa sapere'}},
  {key:'cde', type:'topic', id:'cde', en:'cde-acdat', it:'it/acdat-cde', short:{en:'CDE (ACDat)', it:'ACDat (CDE)'},
   h1:{en:'CDE (ACDat) management in Italy: what to learn and for which roles', it:'ACDat (CDE): cosa studiare e per quali ruoli BIM'}},
  {key:'art43', type:'topic', id:'art43', en:'bim-mandatory-italy', it:'it/obbligo-bim', short:{en:'BIM obligation in Italy', it:'Obbligo BIM'},
   h1:{en:'BIM obligation in Italian public works (art. 43): what to know', it:'Obbligo BIM negli appalti pubblici (art. 43): cosa sapere'}},
  {key:'coord', type:'role', role:'coord', en:'bim-coordinator-italy', it:'it/bim-coordinator', short:{en:'BIM coordinator in Italy', it:'BIM coordinator in Italia'}},
  {key:'consulting', type:'consulting', en:'bim-consultant-italy', it:'it/consulente-bim', short:{en:'BIM consultant in Italy', it:'Consulente BIM'}},
  {key:'cert', type:'cert', en:'which-bim-certificate', it:'it/quale-certificazione-bim', short:{en:'Which BIM certificate?', it:'Quale certificazione BIM?'}},
  {key:'jobs', type:'jobs', en:'bim-jobs-italy', it:'it/lavoro-bim', short:{en:'What Italian BIM employers ask for', it:'Cosa chiedono gli annunci BIM'}}
];
const pageFor = id => PAGES.find(p => p.type === 'topic' && p.id === id);

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https:\/\//.test(u) ? u : '#';
const T = Object.fromEntries(data.topics.map(t => [t.id, t]));

function L(lang){
  const it = lang === 'it';
  const tr = (en, itx) => it ? itx : en;
  return {
    it, tr,
    VL: v => tr(v, {'Learn now':'Da imparare ora','Learn later':'Più avanti','Watch':'Da seguire','Ignore':'Da ignorare'}[v]),
    RL: r => (it ? ROLE_IT : ROLE_EN)[r],
    // pages show a mid-level professional, who already models: the Revit skill is the advanced part (as in app.js)
    name: id => id === 'revit' ? (it ? 'Revit avanzato (template, famiglie condivise, impostazione del worksharing)' : 'Advanced Revit (templates, shared families, worksharing set-up)') : it ? (IT.topicNames[id] || T[id].topic) : T[id].topic,
    dw: n => n >= 5 ? tr('strong','forte') : n === 4 ? tr('clear','chiara') : n === 3 ? tr('moderate','moderata') : tr('low','bassa'),
    mw: m => ({Standard:tr('established standard','norma consolidata'), Established:tr('stable, widely used','stabile, molto diffuso'), Emerging:tr('still emerging','ancora emergente'), Experimental:tr('experimental','sperimentale')}[m] || m),
    ew: e => ({Low:tr('a few weeks','poche settimane'), Medium:tr('about 1–3 months','circa 1–3 mesi'), High:tr('3 months or more','3 mesi o più')}[e] || e),
    evw: e => ({Strong:tr('strong','forti'), Medium:tr('medium','medie'), Weak:tr('weak','deboli')}[e] || e),
    date: d => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || ''); if (!m) return d || ''; const mon = (it ? ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'] : ['January','February','March','April','May','June','July','August','September','October','November','December'])[+m[2]-1]; return (m[3] ? (+m[3]) + ' ' : '') + mon + ' ' + m[1]; },
    lang: l => l === 'EN' ? tr('English','Inglese') : l === 'IT' ? tr('Italian','Italiano') : tr('Language not stated','Lingua non indicata')
  };
}
const VCLS = {'Learn now':'now','Learn later':'later','Watch':'watch','Ignore':'ignore'};
const clen = c => { const m = /^((?:\d+\s*×\s*)?\d+ h(?: \d+ m)?|\d+ min|\d+ months)\b/.exec(c.notes || ''); return m ? m[1] : ''; };
const costKind = c => c.cost === 'Free' ? 'free' : c.cost === '_' ? 'unknown' : 'paid';   // same as app.js

function courseList(ids, l){
  const cs = (data.courses || []).filter(c => c.kind === 'course' && !(c.until && new Date().toISOString().slice(0,10) > c.until) && c.topics.some(id => ids.includes(id)))
    .sort((a,b) => (b.rating || 0) - (a.rating || 0) || a.name.localeCompare(b.name));   // only independent-platform ratings are in c.rating; providerRating is never used for the order
  if (!cs.length) return '';
  return `<ul class="courses">${cs.map(c => {
    const k = costKind(c), len = clen(c);
    const cost = k === 'free' ? l.tr('Free','Gratuito') : k === 'unknown' ? l.tr('Cost not verified','Costo non verificato') : l.tr('Paid','A pagamento');
    return `<li><a href="${esc(safeUrl(c.url))}" rel="noopener">${esc(c.name)}</a><span class="m">${esc(c.provider)} · ${esc(cost)} · ${esc(l.lang(c.lang))}${len ? ' · ' + esc(l.tr('Length: ','Durata: ') + (l.it ? len.replace('months','mesi') : len)) : ''}${c.softwareCo ? ' · ' + esc(c.softwareCo === 'reseller' ? l.tr('By a software reseller.','Di un rivenditore di software.') : l.tr('By a software company. The course may also show its own product.','Di un’azienda di software. Il corso può mostrare anche il suo prodotto.')) : ''}</span></li>`; }).join('')}</ul>`;
}

const CSS = `:root{color-scheme:light dark;--bg:light-dark(#dff1f7,#06222e);--panel:light-dark(#ffffff,#0c3141);--ink:light-dark(#06222e,#e4f3f8);--soft:light-dark(#3d5a66,#9fbcc8);--line:light-dark(#b9dbe7,#1d4a5c);--accent:light-dark(#c0104f,#ff6b9f);--a2:light-dark(#ffe0ec,#4a1530);--now:light-dark(#d8125f,#ff4f8f);--later:light-dark(#0a6f8f,#4fc3e8);--watch:light-dark(#5f727a,#8aa3ad);--ignore:light-dark(#b8c6cc,#3d5966);--on:light-dark(#ffffff,#06222e)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Inter,system-ui,sans-serif}
a{color:var(--accent)}h1,h2,h3{font-family:"Space Grotesk",Inter,sans-serif;font-weight:600;line-height:1.15}
.top{border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5;background:var(--bg)}[id]{scroll-margin-top:70px}.top .in,.wrap{max-width:900px;margin:0 auto;padding:12px 16px}
.top .in{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.brand{font-family:"Space Grotesk",sans-serif;font-weight:600;font-size:17px;color:var(--ink);text-decoration:none;display:inline-flex;align-items:center;gap:8px}
.brand img{width:28px;height:28px;border-radius:6px}.lang{font-size:14px;font-weight:600;display:inline-flex;align-items:center;min-height:40px}
.tabs{display:flex;gap:2px}.tabs a{display:flex;align-items:center;min-height:40px;padding:0 11px;border-radius:20px;color:var(--ink);text-decoration:none;font-weight:500;font-size:14px;white-space:nowrap}.tabs a[aria-current]{background:var(--ink);color:var(--bg)}.tabs a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}.tabs .sm{display:none}
.backto{margin:6px 0 -14px}.backto a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:none}.backto a:hover{text-decoration:underline}
@media(max-width:860px){.top{top:-46px}.top .in{gap:0 12px;padding-block:6px}.tabs{order:3;width:100%;justify-content:space-between}.tabs .lg{display:none}.tabs .sm{display:inline}}
@media(max-width:380px){.tabs a{padding:0 7px;font-size:13px}}
h1{font-size:clamp(28px,5vw,40px);margin:28px 0 10px}.lead{font-size:18px;color:var(--soft);margin:0 0 20px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin:16px 0}
.card h2{font-size:20px;margin:0 0 8px}.card p{margin:6px 0}
.muted{color:var(--soft)}.small{font-size:14px}
table{width:100%;border-collapse:collapse;font-size:15px}th,td{text-align:left;padding:8px 6px;border-top:1px solid var(--line);vertical-align:top}th{font-weight:600}
.v{display:inline-block;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:600;color:var(--on)}
.v.now{background:var(--now)}.v.later{background:var(--later)}.v.watch{background:var(--watch)}.v.ignore{background:var(--ignore);color:var(--ink)}
ul.facts,ul.courses,ul.src,ul.skills{padding-left:20px;margin:6px 0}ul.courses li,ul.src li,ul.skills li{margin:6px 0}
ul.bars{list-style:none;margin:8px 0;padding:0;display:grid;gap:12px}ul.bars .r{display:flex;justify-content:space-between;gap:12px;font-size:15px}ul.bars .r b{white-space:nowrap}
.bar{display:block;height:10px;margin-top:4px;background:var(--a2);border-radius:0 4px 4px 0}.bar i{display:block;height:100%;background:var(--accent);border-radius:0 4px 4px 0}
.note{border-left:4px solid var(--accent)}summary{cursor:pointer;font-weight:600}
ul.courses .m{display:block;font-size:14px;color:var(--soft)}
.cta{display:inline-block;background:var(--accent);color:var(--on);text-decoration:none;font-weight:600;padding:10px 18px;border-radius:999px;margin:6px 0}
.guides{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:15px}
footer{border-top:1px solid var(--line);margin-top:28px}footer .wrap{font-size:14px;color:var(--soft)}`;

// the menu of the site on every guide, and a link to the place the guide belongs to: it also works for visitors who arrive from a search or from LinkedIn
const placeOf = page => page.key === 'jobs' ? {tab: 'new', to: 'new/italy', name: l => l.tr('At work: Italy now','Al lavoro: Italia adesso')}
  : page.type === 'beginner' ? {tab: 'start', to: 'start', name: l => l.tr('Start here','Inizia qui')}
  : {tab: 'ref', to: 'ref/guides', name: l => l.tr('All guides','Tutte le guide')};
const menu = (l, home, page) => `<nav class="tabs" aria-label="${l.tr('Main','Principale')}">${[['start',['Start here','Start'],['Inizia qui','Inizio']],['plan',['My plan','Plan'],['Il mio piano','Piano']],['new',['At work','Work'],['Al lavoro','Lavoro']],['ref',['Reference','Reference'],['Approfondimenti','Dettagli']],['about',['About','About'],['Chi sono','Chi sono']]]
  .map(([k, en, it]) => { const [lg, sm] = l.it ? it : en; return `<a href="${home}#${k}"${placeOf(page).tab === k ? ' aria-current="true"' : ''}><span class="lg">${lg}</span><span class="sm">${sm}</span></a>`; }).join('')}</nav>`;

function shell({lang, page, title, desc, h1, lead, body, modified, planCard = true}){
  const l = L(lang);
  const url = BASE + page[lang] + '/';
  const other = lang === 'it' ? 'en' : 'it';
  const otherUrl = BASE + page[other] + '/';
  const home = '../'; // the home page in the same language: / or /it/
  const up = lang === 'it' ? '../../' : '../';
  const guides = PAGES.filter(p => p !== page).map(p => `<a href="${up}${p[lang]}/">${esc(p.short[lang])}</a>`).join('');
  const ld = {"@context":"https://schema.org","@type":"Article",headline:h1,description:desc,inLanguage:lang,dateModified:modified,url,
    author:{"@type":"Person",name:"Mahsa Moradian"},publisher:{"@type":"Person",name:"Mahsa Moradian"},isPartOf:{"@type":"WebSite",name:"Bivio BIM",url:BASE}};
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="${lang}" href="${url}">
<link rel="alternate" hreflang="${other}" href="${otherUrl}">
<link rel="alternate" hreflang="x-default" href="${BASE + page.en + '/'}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Bivio BIM">
<meta property="og:locale" content="${lang === 'it' ? 'it_IT' : 'en_GB'}">
<meta property="og:image" content="${BASE}og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Bivio BIM: what to learn next in BIM, for Italy">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}icon.svg" type="image/svg+xml">
<link rel="icon" href="${up}icon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link href="${up}fonts/fonts.css?v=2026-12-24a" rel="stylesheet">
<style>${CSS}.skip{position:absolute;left:12px;top:-80px;z-index:100;padding:12px 18px;border-radius:0 0 12px 12px;background:var(--accent);color:var(--on);font-weight:600}.skip:focus{top:0}main:focus{outline:none}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">${l.tr('Skip to the content','Vai al contenuto')}</a>
<header class="top"><div class="in"><a class="brand" href="${home}"><img src="${up}icon.svg" alt="" width="28" height="28">Bivio BIM</a>${menu(l, home, page)}<a class="lang" href="${otherUrl}" hreflang="${other}" lang="${other}">${lang === 'it' ? 'English' : 'Italiano'}</a></div></header>
<main class="wrap" id="main" tabindex="-1">
<p class="backto"><a href="${home}#${placeOf(page).to}">‹ ${esc(placeOf(page).name(l))}</a></p>
<h1>${esc(h1)}</h1>
<p class="lead">${lead}</p>
${body}
${planCard ? `<div class="card"><h2>${l.tr('Get a plan for your role','Ottieni un piano per il tuo ruolo')}</h2><p>${l.tr('Choose your role, level and goal on Bivio BIM to get a scored list of skills, a 9-month roadmap and courses. Free, no sign-up.','Scegli ruolo, livello e obiettivo su Bivio BIM per avere un elenco di competenze con giudizio, una roadmap di 9 mesi e i corsi. Gratuito, senza registrazione.')}</p><p><a class="cta" href="${home}">${l.tr('Make my learning plan','Crea il mio piano di studio')}</a></p></div>` : ''}
<div class="card"><h2>${l.tr('Other guides','Altre guide')}</h2><div class="guides">${guides}</div></div>
</main>
<footer><div class="wrap">Bivio BIM · ${l.tr('by','di')} Mahsa Moradian · ${l.tr('last review','ultima revisione')} ${esc(l.date(data.lastReview))}${lastChange > data.lastReview ? ` · ${l.tr('last correction','ultima correzione')} ${esc(l.date(lastChange))}` : ''} · <a href="../#about">${l.tr('about','chi sono')}</a> · <a href="../#about/privacy">privacy</a><br>${l.tr('Verdicts are the author’s judgment using a published method; facts link to their sources, and anything that could not be checked says “not verified”.','I giudizi sono valutazioni dell’autrice secondo un metodo pubblicato; i fatti rimandano alle fonti, e ciò che non è stato possibile verificare è indicato come “non verificato”.')} <a href="../#ref/method">${l.tr('How verdicts are decided','Come si decidono i giudizi')}</a></div></footer>
<script data-goatcounter="https://mahsamoradian.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`;
}

function topicPage(page, lang){
  const l = L(lang), t = T[page.id];
  let status = t.status, next = t.next;
  if (l.it){
    const tx = IT.topics[page.id];
    const h = crypto.createHash('sha256').update(t.status + '\n' + t.next).digest('hex').slice(0, 12);
    if (!tx) problems.push(`missing Italian text for ${page.id} in scripts/pages-it.json`);
    else if (tx.srcHash !== h) problems.push(`${page.id}: the English status or next step changed (hash ${h}); update its Italian text and srcHash in scripts/pages-it.json`);
    else { status = tx.status; next = tx.next; }
  }
  const name = l.name(t.id);
  const rows = Object.keys(ROLES).map(r => { const v = verdictFor(r, t.id); return `<tr><td>${esc(l.RL(r))}</td><td><span class="v ${VCLS[v]}">${esc(l.VL(v))}</span></td></tr>`; }).join('');
  const js = data.jobSample, jc = js && js.counts && js.counts[t.id];
  const job = jc != null ? `<li>${l.tr(`Named in ${jc} of ${(js.of || {})[t.id] || js.n} public Italian BIM job ads (a sample from ${l.date(js.date)}, not market statistics).`, `Citata in ${jc} su ${(js.of || {})[t.id] || js.n} annunci pubblici di lavoro BIM in Italia (un campione del ${l.date(js.date)}, non statistiche di mercato).`)}</li>` : '';
  const vCoord = verdictFor('coord', t.id), vSpec = verdictFor('spec', t.id);
  const title = page.h1[lang] + ' | Bivio BIM';
  const desc = l.tr(`${name.replace(/ \(.*\)$/, '')}: current status with sources, the next step to learn it, courses, and a verdict for 8 BIM roles in Italy.`,
    `${name.replace(/ \(.*\)$/, '')}: stato attuale con fonti, prossimo passo, corsi e un giudizio per 8 ruoli BIM in Italia.`);
  const h1 = page.h1[lang];
  const lead = esc(l.tr(`${name}, judged for the Italian BIM market. For a BIM specialist the verdict is “${l.VL(vSpec)}”; for a BIM coordinator it is “${l.VL(vCoord)}”.`,
    `Valutazione per il mercato BIM italiano: ${name}. Per un BIM specialist il giudizio è “${l.VL(vSpec)}”; per un BIM coordinator è “${l.VL(vCoord)}”.`));
  const intro = IT.intro && IT.intro[page.id];
  if (!intro || !intro.en || !intro.it) problems.push(`missing intro for ${page.id} in scripts/pages-it.json`);
  const question = questionCard({id: page.id, lang, l, esc});
  const srcs = t.sources.concat(((intro && intro.src) || []).filter(([, u]) => !t.sources.some(([, v]) => v === u)));
  const body = `
<div class="card"><h2>${l.tr('What it is','Che cos’è')}</h2><p>${esc(intro ? intro[lang] : '')}</p></div>${question}
<div class="card"><h2>${l.tr('Current status','Stato attuale')}</h2><p>${esc(status)}</p><p class="small muted">${l.tr('Latest source','Fonte più recente')}: ${esc(l.date(t.sourceDate))} · ${l.tr('reviewed','revisione')} ${esc(l.date(t.reviewed))}</p></div>
<div class="card"><h2>${l.tr('Next step','Prossimo passo')}</h2><p>${esc(next)}</p></div>
<div class="card"><h2>${l.tr('Verdict by role','Giudizio per ruolo')}</h2><p class="small muted">${l.tr('For a mid-level professional. For the BIM data manager, data skills (QA/QC, Power BI, SQL, Python, Dynamo) get +3 and at most 2 standards or laws are “Learn now”, as on the site. On the site the verdict also changes with your level and with the skills you already know.','Per un profilo di livello intermedio. Per il BIM data manager le competenze sui dati (QA/QC, Power BI, SQL, Python, Dynamo) hanno +3 e al massimo 2 norme o leggi sono “Da imparare ora”, come sul sito. Sul sito il giudizio cambia anche con il tuo livello e con le competenze che conosci già.')}</p><table><thead><tr><th>${l.tr('Role','Ruolo')}</th><th>${l.tr('Verdict','Giudizio')}</th></tr></thead><tbody>${rows}</tbody></table>
<p class="small muted">${l.tr('Why:','Perché:')}</p><ul class="facts small"><li>${l.tr('Job demand in Italy','Domanda di lavoro in Italia')}: ${t.demandBasis === 'unmeasured' ? l.tr('not measured, counted as low','non misurata, contata come bassa') : esc(l.dw(t.demand))} (${t.demand} ${l.tr('of','su')} 5)</li><li>${l.tr('Legal weight','Peso normativo')}: ${{law:l.tr('named in Italian public-works law','citata nelle norme italiane sui lavori pubblici'), docs:l.tr('in official documents','in documenti ufficiali'), none:l.tr('none found','nessuno trovato')}[t.legal]}</li><li>${l.tr('How settled','Quanto è consolidata')}: ${esc(l.mw(t.maturity))}</li><li>${l.tr('Time to working level','Tempo per un livello operativo')}: ${esc(l.ew(t.effort))}</li><li>${l.tr('Evidence','Evidenze')}: ${esc(l.evw(t.evidence))}</li>${job}</ul></div>
${(() => { const ce = (data.courses || []).filter(c => c.kind === 'certification' && c.topics.includes(t.id)); return ce.length ? `<div class="card"><h2>${l.tr('Certification bodies (not courses)','Enti di certificazione (non corsi)')}</h2><p class="small muted">${l.tr('Official pages about role certification. Check the current requirements there before you apply.','Pagine ufficiali sulla certificazione dei ruoli. Prima di candidarti controlla lì i requisiti aggiornati.')}</p><ul class="src">${ce.map(c => `<li><a href="${esc(safeUrl(c.url))}" rel="noopener">${esc(c.name)}</a> <span class="small muted">(${esc(c.provider)}${c.accreditor ? l.tr(': accreditation body; it accredits the certification bodies and does not certify people',': ente di accreditamento; accredita gli enti di certificazione e non certifica le persone') : ''})</span></li>`).join('')}</ul></div>` : ''; })()}
${(() => { const cl = courseList([t.id], l); return cl ? `<div class="card"><h2>${l.tr('Courses','Corsi')}</h2><p class="small muted">${l.tr('Cost and language as shown on the official page on the date checked; prices can change.','Costo e lingua come indicati dalla pagina ufficiale alla data del controllo; i prezzi possono cambiare.')}${l.it ? ' ' + 'Le pagine dei corsi sono nella loro lingua originale.' : ''}</p>${cl}</div>` : ''; })()}
<div class="card"><h2>${l.tr('Sources','Fonti')}</h2><ul class="src">${srcs.map(([n,u]) => `<li><a href="${esc(safeUrl(u))}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></div>`;
  const key = JSON.stringify([status, next, intro && intro[lang], rows, t.demand, t.legal, job, srcs, courseList([t.id], l), (data.courses || []).filter(c => c.kind === 'certification' && c.topics.includes(t.id)).map(c => c.url)].concat(question || []));
  return shell({lang, page, title, desc, h1, lead, body, modified: changed(page[lang], key)});
}

function rolePage(page, lang){
  const l = L(lang), role = page.role;
  const list = scored(role);
  const groups = ['Learn now','Learn later','Watch','Ignore'].map(v => {
    const ts = list.filter(t => t.v === v); if (!ts.length) return '';
    return `<h3><span class="v ${VCLS[v]}">${esc(l.VL(v))}</span> <span class="small muted">(${ts.length})</span></h3><ul class="skills">${ts.map(t => { const p = pageFor(t.id); const href = p ? `${lang === 'it' ? '../../' : '../'}${p[lang]}/` : null; return `<li>${href ? `<a href="${href}">${esc(l.name(t.id))}</a>` : esc(l.name(t.id))}</li>`; }).join('')}</ul>`; }).join('');
  const now = list.filter(t => t.v === 'Learn now');
  const u = T.uni11337;
  let uStatus = u.status;
  if (l.it){ const tx = IT.topics.uni11337; uStatus = tx && tx.srcHash === crypto.createHash('sha256').update(u.status + '\n' + u.next).digest('hex').slice(0,12) ? tx.status : (problems.push('uni11337 Italian text out of date'), u.status); }
  const certs = (data.courses || []).filter(c => c.kind === 'certification' && c.topics.includes('uni11337'));
  const title = l.tr('BIM coordinator in Italy: what to learn next, certification and courses | Bivio BIM', 'BIM coordinator in Italia: cosa imparare, certificazione e corsi | Bivio BIM');
  const desc = l.tr(`What a BIM coordinator in Italy should learn now: ${now.map(t => l.name(t.id).replace(/ \(.*\)$/, '')).slice(0, 2).join(', ')} and more, with certification and courses.`,
    `Cosa dovrebbe imparare un BIM coordinator in Italia: ${now.map(t => l.name(t.id).replace(/ \(.*\)$/, '')).slice(0, 2).join(', ')} e altro, con certificazione e corsi.`);
  const h1 = l.tr('BIM coordinator in Italy: what to learn next', 'BIM coordinator in Italia: cosa imparare adesso');
  const lead = esc(l.tr(`All ${list.length} skills on the radar, judged for a mid-level BIM coordinator in the Italian market. Start with the ${now.length} marked “Learn now”.`,
    `Tutte le ${list.length} competenze del radar, valutate per un BIM coordinator di livello intermedio nel mercato italiano. Parti dalle ${now.length} indicate come “Da imparare ora”.`));
  const body = `
<div class="card"><h2>${l.tr('Skills by verdict','Competenze per giudizio')}</h2>${groups}<p class="small muted">${l.tr('“Learn now” are the first four steps of the learning path for this role, set by the author from the work of a coordinator. The other verdicts combine value for the role (counts three times), job demand in Italy, legal weight, how settled the skill is, and the time to reach a working level.','“Da imparare ora” sono i primi quattro passi del percorso di studio di questo ruolo, definito dall’autrice in base al lavoro di un coordinator. Gli altri giudizi combinano il valore per il ruolo (conta tre volte), la domanda di lavoro in Italia, il peso normativo, quanto è consolidata la competenza e il tempo per un livello operativo.')}</p></div>
<div class="card"><h2>${l.tr('Certification in Italy','Certificazione in Italia')}</h2><p>${esc(uStatus)}</p>${certs.length ? `<ul class="src">${certs.map(c => `<li><a href="${esc(safeUrl(c.url))}" rel="noopener">${esc(c.name)}</a> <span class="small muted">· ${esc(c.provider)}${c.accreditor ? l.tr(' (accreditation body; it accredits the certification bodies and does not certify people)',' (ente di accreditamento; accredita gli enti di certificazione e non certifica le persone)') : ''}</span></li>`).join('')}</ul>` : ''}<p class="small muted">${l.tr('Rules differ between certification bodies; check the requirements with the body you choose.','Le regole cambiano da un organismo all’altro; verifica i requisiti con l’organismo che scegli.')}</p></div>
<div class="card"><h2>${l.tr('Courses for the “Learn now” skills','Corsi per le competenze “Da imparare ora”')}</h2><p class="small muted">${l.tr('Cost and language as shown on the official page on the date checked; prices can change.','Costo e lingua come indicati dalla pagina ufficiale alla data del controllo; i prezzi possono cambiare.')}</p>${courseList(now.map(t => t.id), l)}</div>`;
  const key = JSON.stringify([groups, uStatus, certs.map(c => c.url), courseList(now.map(t => t.id), l)]);
  return shell({lang, page, title, desc, h1, lead, body, modified: changed(page[lang], key)});
}

// What employers ask for: counts from jobs.json. Always with the number of adverts and the dates; never called a trend or a statistic.
function jobsPage(page, lang){
  const l = L(lang), J = JOBS, n = J.n, someOf = J.skills.some(s => s.of < n);
  const shown = J.skills.filter(s => s.of >= 0.75 * n), hidden = J.skills.filter(s => !shown.includes(s));   // a skill checked in few adverts would mislead
  const top = shown.slice(0, 2);
  const regionName = r => l.it ? (J.regions.find(x => x.en === r) || {it: r}).it : r;
  const row = (label, k, of) => `<li><span class="r"><span>${esc(label)}</span><b>${k} ${l.tr('of','su')} ${of}</b></span><span class="bar" aria-hidden="true"><i style="width:${of ? (100 * k / of).toFixed(1) : 0}%"></i></span></li>`;
  const list = a => `<ul class="bars">${a.map(x => row(x[lang], x.n, n)).join('')}</ul>`;
  const Y = J.years, stated = n - Y.none;
  const G = J.languages && J.languages.of >= 0.75 * n ? J.languages : null;   // no advert says that Italian is not needed: never write "English only"
  const langs = G ? `<p>${l.tr(`${G.english} of ${G.of} adverts name English.${G.englishNoItalian ? ` ${G.englishNoItalian} of them ${G.englishNoItalian === 1 ? 'is' : 'are'} written in English, require${G.englishNoItalian === 1 ? 's' : ''} English and do${G.englishNoItalian === 1 ? 'es' : ''} not mention Italian in the text: ask the employer before you apply.` : ''}`,`${G.english} annunci su ${G.of} citano l’inglese.${G.englishNoItalian ? ` ${G.englishNoItalian} di questi ${G.englishNoItalian === 1 ? 'è scritto' : 'sono scritti'} in inglese, ${G.englishNoItalian === 1 ? 'richiede' : 'richiedono'} l’inglese e non ${G.englishNoItalian === 1 ? 'parla' : 'parlano'} dell’italiano nel testo: chiedi all’azienda prima di candidarti.` : ''}`)}</p>` : '';
  const span = J.firstRead === J.lastRead ? l.tr(`on ${l.date(J.lastRead)}`, `il ${l.date(J.lastRead)}`) : l.tr(`between ${l.date(J.firstRead)} and ${l.date(J.lastRead)}`, `tra il ${l.date(J.firstRead)} e il ${l.date(J.lastRead)}`);
  const counted = J.updated === J.lastRead ? '' : l.tr(` and counted on ${l.date(J.updated)}`, ` e contati il ${l.date(J.updated)}`); // the plan shows the date of the count
  const h1 = l.tr('What Italian BIM employers ask for', 'Cosa chiedono gli annunci di lavoro BIM in Italia');
  const title = h1 + ' | Bivio BIM';
  const desc = l.tr(`Software, standards and documents named in ${n} BIM job adverts in Italy, with the counting rules. A small sample, updated ${l.date(J.updated)}.`,
    `Software, norme e documenti citati in ${n} annunci di lavoro BIM in Italia, con regole di conteggio pubbliche. Un piccolo campione, aggiornato il ${l.date(J.updated)}.`);
  const lead = esc(l.tr(`What ${n} public BIM job adverts in Italy name, read ${span}${counted}. The most frequent: ${top.map(s => `${s.en} (${s.n} of ${s.of})`).join(', ')}.`,
    `Che cosa citano ${n} annunci pubblici di lavoro BIM in Italia, letti ${span}${counted}. I più frequenti: ${top.map(s => `${s.it} (${s.n} su ${s.of})`).join(', ')}.`));
  const bars = g => `<ul class="bars">${shown.filter(s => s.group === g).map(s => row(s[lang], s.n, s.of)).join('')}</ul>`;
  const li = J.ads.map(a => `<li>${a.url ? `<a href="${esc(safeUrl(a.url))}" rel="noopener nofollow">${esc(a.role)}</a>` : esc(a.role)}<span class="m">${esc(a.company || l.tr('Employer not named','Azienda non indicata'))} · ${esc(a.regions.map(regionName).join(', '))}</span></li>`).join('');
  const body = `
<div class="card note"><h2>${l.tr('Read this first','Da leggere prima')}</h2><p>${l.tr(`This is a small sample of adverts found with a search engine on public pages, not a complete list and not market statistics.${n < 25 ? ' With fewer than 25 adverts, small differences mean nothing.' : ''} LinkedIn and Indeed are not included. Differences between two updates are not a trend.${someOf ? ' For some entries one or two adverts could not be checked, so their total is lower than ' + n + '.' : ''}`,
    `È un piccolo campione di annunci trovati con un motore di ricerca su pagine pubbliche, non un elenco completo né una statistica di mercato.${n < 25 ? ' Con meno di 25 annunci, le piccole differenze non significano nulla.' : ''} LinkedIn e Indeed non sono inclusi. Le differenze tra due aggiornamenti non sono una tendenza.${someOf ? ' Per alcune voci uno o due annunci non si sono potuti controllare: il loro totale è quindi inferiore a ' + n + '.' : ''}`)}</p></div>
<div class="card"><h2>${l.tr('Software','Software')}</h2><p class="small muted">${l.tr(`Adverts that name each one, out of those checked for it.`,`Annunci che citano ciascun software, su quelli controllati per quella voce.`)}</p>${bars('software')}</div>
<div class="card"><h2>${l.tr('Standards, documents and data environment','Norme, documenti e ambiente dati')}</h2><p class="small muted">${l.tr(`Adverts that name each one, out of those checked for it.`,`Annunci che citano ciascuna voce, su quelli controllati per quella voce.`)}</p>${bars('method')}</div>
<div class="card"><h2>${langs ? l.tr('Experience and languages','Esperienza e lingue') : l.tr('Experience asked','Esperienza richiesta')}</h2><p>${l.tr(`${stated} of ${n} adverts state a minimum: ${Y['1-2']} ask for 1–2 years, ${Y['3-4']} for 3–4 years and ${Y['5+']} for 5 or more. The other ${Y.none} give no number, which does not mean that they accept beginners.`,`${stated} annunci su ${n} indicano un minimo: ${Y['1-2']} chiedono 1–2 anni, ${Y['3-4']} chiedono 3–4 anni e ${Y['5+']} ne chiedono 5 o più. Gli altri ${Y.none} non danno un numero, ma questo non significa che accettino chi è alle prime armi.`)}</p>${langs}</div>
<div class="card"><h2>${l.tr('What is in the sample','Che cosa contiene il campione')}</h2><h3>${l.tr('Discipline','Disciplina')}</h3>${list(J.disciplines)}<h3>${l.tr('Level, from the job title','Livello, dal titolo dell’annuncio')}</h3>${list(J.seniority)}<h3>${l.tr('Region','Regione')}</h3><p class="small muted">${l.tr('An advert with several cities counts in each region.','Un annuncio con più città conta in ogni regione.')}</p>${list(J.regions.filter(x => x.n > 1))}${J.regions.some(x => x.n === 1) ? `<p class="small">${l.tr('One advert each: ','Un annuncio ciascuna: ')}${esc(J.regions.filter(x => x.n === 1).map(x => x[lang]).join(', '))}.</p>` : ''}</div>
<div class="card"><h2>${l.tr('How the count works','Come funziona il conteggio')}</h2><ul class="facts"><li>${l.tr('An AI assistant finds and reads the adverts and fills in the table, so a reading mistake is possible. If you see one, tell me with the feedback form.','Un assistente AI trova e legge gli annunci e compila la tabella, quindi un errore di lettura è possibile. Se ne vedi uno, segnalamelo con il modulo di feedback.')}</li><li>${l.tr(`Each advert was open, or looked open, when it was read. ${J.left.unconfirmed} more could not be confirmed as open and are left out, with ${J.left.closed} that had closed.`,`Ogni annuncio era aperto, o sembrava aperto, quando è stato letto. Altri ${J.left.unconfirmed} non sono stati confermati come aperti e sono esclusi, insieme a ${J.left.closed} già chiusi.`)}</li><li>${l.tr(`Only adverts read in the last ${J.windowDays} days count, and none published more than a year ago (left out: ${J.left.stale}). Some pages show no date, so a few may still be old.`,`Contano solo gli annunci letti negli ultimi ${J.windowDays} giorni e nessuno pubblicato da più di un anno (esclusi: ${J.left.stale}). Alcune pagine non mostrano una data, quindi qualcuno potrebbe essere vecchio.`)}</li><li>${l.tr('A skill counts once per advert when the text names it, as a requirement or as a plus. If an advert does not name it, that does not mean the job never needs it.','Una competenza conta una volta per annuncio quando il testo la cita, come requisito o come titolo preferenziale. Se un annuncio non la cita, non significa che quel lavoro non la richieda.')}</li>${hidden.length ? `<li>${l.tr(`Left out until more adverts are checked for it: ${hidden.map(s => s.en).join(', ')}.`,`Escluse finché non saranno controllate in più annunci: ${hidden.map(s => s.it).join(', ')}.`)}</li>` : ''}<li>${l.tr('The same role at the same employer counts once.','Lo stesso ruolo nella stessa azienda conta una volta.')}</li><li>${l.tr('The job demand scores in the radar use a dated copy of these counts. An update here does not change the scores by itself.','I punteggi della domanda di lavoro nel radar usano una copia datata di questi conteggi. Un aggiornamento qui non cambia da solo i punteggi.')}</li></ul></div>
<div class="card"><details><summary>${l.tr(`The ${n} adverts counted`,`I ${n} annunci contati`)}</summary><p class="small muted">${l.tr(`${J.employers} named employers${J.unnamed ? `; ${J.unnamed} advert${J.unnamed > 1 ? 's' : ''} without the employer’s name` : ''}. An advert may have closed since it was read. A link here is not a recommendation.`,`${J.employers} aziende indicate${J.unnamed ? `; ${J.unnamed} ${J.unnamed > 1 ? 'annunci' : 'annuncio'} senza il nome dell’azienda` : ''}. Un annuncio può essere stato chiuso dopo la lettura. Un link qui non è una raccomandazione. I titoli sono in inglese, come nel registro.`)}</p><ul class="courses">${li}</ul></details></div>`;
  return shell({lang, page, title, desc, h1, lead, body, modified: J.updated});
}

// for people who do not know BIM yet
const lawHash = crypto.createHash('sha256').update(T.art43.status + '\n' + T.art43.next).digest('hex').slice(0, 12);
const introPage = (page, lang) => beginnerPage({page, lang, l: L(lang), jobs: JOBS, lawHash, problems, shell, changed, esc});

// work in BIM without modelling all day
const consultPage = (page, lang) => consultingPage({page, lang, l: L(lang), jobs: JOBS, topics: T, problems, shell, changed, esc});

// which certificate to take
const certPage = (page, lang) => certificatePage({page, lang, l: L(lang), jobs: JOBS, fees: data.certFees, problems, shell, changed, esc});

// ---- consistency with app.js (Italian topic names) ----
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const m = /const TOPIC_IT = (\{[^\n]*?\});/.exec(appJs);
if (!m) problems.push('could not find TOPIC_IT in app.js');
else if (JSON.stringify(JSON.parse(m[1])) !== JSON.stringify(IT.topicNames)) problems.push('topicNames in scripts/pages-it.json differ from TOPIC_IT in app.js');

// ---- build ----
const out = {};
for (const p of PAGES) for (const lang of ['en','it']) out[p[lang] + '/index.html'] = ({topic: topicPage, role: rolePage, jobs: jobsPage, beginner: introPage, consulting: consultPage, cert: certPage})[p.type](p, lang);
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const homeAlt = {en: BASE, it: BASE + 'it/'};
for (const [l, u] of [...Object.entries(homeAlt), ['x-default', BASE]]) if (!indexHtml.includes(`<link rel="alternate" hreflang="${l}" href="${u}">`)) problems.push(`index.html: the hreflang link for "${l}" must be ${u}`);
if (!indexHtml.includes(`<link rel="canonical" href="${BASE}">`)) problems.push('index.html: the canonical link must be ' + BASE);
try {
  out['it/index.html'] = italianHome({html: indexHtml, appJs, base: BASE, texts: IT.home});
} catch(e) { problems.push('Italian home page: ' + e.message); }
const urls = [BASE, BASE + 'it/'].map(loc => ({loc, mod: data.lastReview, alt: homeAlt})).concat(PAGES.flatMap(p => ['en','it'].map(lang => ({loc: BASE + p[lang] + '/', mod: p.type === 'jobs' ? JOBS.updated : newDates[p[lang]].date, alt: {en: BASE + p.en + '/', it: BASE + p.it + '/'}}))));
out['scripts/pages-dates.json'] = JSON.stringify(newDates, null, 1) + '\n';
out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.mod}</lastmod>${u.alt ? `<xhtml:link rel="alternate" hreflang="en" href="${u.alt.en}"/><xhtml:link rel="alternate" hreflang="it" href="${u.alt.it}"/>` : ''}</url>`).join('\n')}
</urlset>
`;

if (problems.length){ console.error('Guide pages: ' + problems.length + ' problem(s):\n- ' + problems.join('\n- ')); process.exit(1); }
let stale = [];
for (const [f, html] of Object.entries(out)){
  const fp = path.join(root, f);
  const cur = fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : null;
  if (cur === html) continue;
  if (CHECK) stale.push(f); else { fs.mkdirSync(path.dirname(fp), {recursive: true}); fs.writeFileSync(fp, html); }
}
if (CHECK && stale.length){ console.error('Guide pages are out of date. Run: node scripts/build-pages.js\n- ' + stale.join('\n- ')); process.exit(1); }
const nPages = Object.keys(out).filter(f => f.endsWith('index.html')).length;
console.log(CHECK ? `Guide pages and Italian home page up to date (${nPages} pages, plus sitemap.xml and pages-dates.json).` : `Wrote ${nPages} pages (guides and Italian home page), sitemap.xml and pages-dates.json.`);
