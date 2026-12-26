'use strict';
// The page for people who do not know BIM yet (architecture, civil, mechanical, electrical, infrastructure, geometri), English and Italian.
// Used by build-pages.js. Job numbers come from jobs.json; laws and tenders are written here by hand, so LAW_CHECKED holds the hash
// of the art. 43 status in radar.json that these texts were compared with: when that status changes, the build stops until they are read again.
const LAW_CHECKED = '57c28e594cad';
const CHECKED = '2026-12-25';   // the day the rules of the other countries were read

const SOURCES = [
  ['Centre for Digital Built Britain: BIM definition of ISO 19650-1', 'https://www.cdbb.cam.ac.uk/BIM'],
  ['codiceappalti.it: D.Lgs. 36/2023, art. 43', 'https://www.codiceappalti.it/DLGS_36_2023/Articolo_43__Metodi_e_strumenti_di_gestione_informativa_digitale_delle_costruzioni_/12649'],
  ['LavoriPubblici: OICE report on 2025 BIM tenders', 'https://www.lavoripubblici.it/news/gare-bim-2025-report-oice-crescita-digitalizzazione-ia-37838'],
  ['European Commission, Public Buyers Community: adoption of BIM across the EU (April 2025)', 'https://public-buyers-community.ec.europa.eu/communities/bim-and-public-procurement/resources/analysis-adoption-building-information-modelling'],
  ['Spain, BOE: BIM plan for public contracts', 'https://www.boe.es/boe/dias/2023/07/20/pdfs/BOE-A-2023-16784.pdf'],
  ['Germany: BIM strategy for federal buildings (March 2023)', 'https://fib-bund.de/Inhalt/Themen/BIM_fuer_Bundesbauten/2023-03_Umsetzungsstrategie_BIM_Bundesbauten.pdf'],
  ['Czech Republic: BIM Act in force from 1 January 2027', 'https://public-buyers-community.ec.europa.eu/communities/bim-and-public-procurement/news/czech-republic-adopts-bim-mandate-major-public'],
  ['Autodesk: education access for students', 'https://www.autodesk.com/it/support/account/education/students-educators/get-started']
];

const CSS = `
.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0}.pair figure{margin:0;border:1px solid var(--line);border-radius:12px;padding:14px}
.pair figcaption{font-weight:600;margin-bottom:8px}.pair svg{display:block;width:100%;height:96px}.pair dl{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:10px 0 0;font-size:14px}.pair dt{color:var(--soft)}.pair dd{margin:0;font-weight:600}
ol.steps{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:14px;counter-reset:s}ol.steps>li{counter-increment:s;padding-left:44px;position:relative}
ol.steps>li::before{content:counter(s);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--accent);color:var(--on);display:grid;place-items:center;font-weight:600}
.who{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px}.who>div{border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column}.who h3{font-size:18px;margin:0 0 6px}.who p{margin:0 0 10px;font-size:15px}.who .go{margin:auto 0 0;display:flex;flex-wrap:wrap;gap:8px}.who .cta{font-size:15px;margin:0}
.who .mine{border:2px solid var(--accent);background:var(--a2);order:-1;grid-column:1/-1}
@media(max-width:700px){.pair,.who{grid-template-columns:minmax(0,1fr)}}`;

function beginnerPage({page, lang, l, jobs, lawHash, problems, shell, changed, esc}){
  if (lawHash !== LAW_CHECKED) problems.push(`scripts/beginner-page.js: the art. 43 status in radar.json changed; check the law and tender texts of the beginner page, then set LAW_CHECKED to ${lawHash}`);
  const {tr} = l, up = lang === 'it' ? '../../' : '../';
  const job = id => { const s = jobs.skills.find(x => x.id === id); if (!s) problems.push(`beginner page: ${id} is not in jobs.json`); return s || {n: 0, of: 0}; };
  const link = (key, text) => `<a href="${up}${key}/">${text}</a>`;
  const src = (i, text) => `<a href="${esc(SOURCES[i][1])}" rel="noopener">${text}</a>`;
  const R = job('revit'), A = job('autocad'), Y = jobs.years, stated = jobs.n - Y.none;
  const C3 = job('civil3d');
  const plan = (profile, text) => `<a class="cta" href="../#plan/road?p=${profile}">${text}</a>`;
  // one card per field; the first page links here with #field=<id>, and the script at the end puts that card first
  const field = (id, name, text, ...plans) => `<div data-field="${id}"><h3>${name}</h3><p>${text}</p><p class="go">${plans.join('')}</p></div>`;
  const fields = [
    field('arc', tr('Architecture','Architettura'),
      tr('In many offices the person who designs also models. If your model follows shared rules for names, levels and coordinates, the structural and MEP designers can use it and check their work against it.','In molti studi chi progetta fa anche il modello. Se il tuo modello segue regole condivise per nomi, livelli e coordinate, strutturisti e impiantisti possono usarlo e controllare il proprio lavoro.'),
      plan('mod-arc.junior', tr('Plan for architecture','Piano per architettura'))),
    field('str', tr('Civil engineering, structures','Ingegneria civile, strutture'),
      tr('Beams, columns and foundations are objects with material and section. You see early where a beam meets a duct or a door, and quantities come from the model.','Travi, pilastri e fondazioni sono oggetti con materiale e sezione. Vedi presto dove una trave incontra un canale o una porta, e le quantità nascono dal modello.'),
      plan('mod-str.junior', tr('Plan for structures','Piano per strutture'))),
    field('mec', tr('Building services: HVAC, plumbing','Impianti meccanici: HVAC, idraulici'),
      tr('MEP design often arrives as AutoCAD drawings full of good data, and someone else has to model it again. If you model it yourself, flow, size and system stay in the ducts and pipes, and clashes show before the site.','Spesso il progetto degli impianti arriva in AutoCAD, pieno di dati utili, e qualcun altro deve rifarlo nel modello. Se lo modelli tu, portata, dimensioni e sistema restano dentro canali e tubi, e le interferenze si vedono prima del cantiere.'),
      plan('mod-mep.junior.hvac', tr('Plan for HVAC','Piano per HVAC')), plan('mod-mep.junior.plumb', tr('Plan for plumbing','Piano per impianti idraulici'))),
    field('ele', tr('Building services: electrical','Impianti elettrici'),
      tr('Panels, circuits, lights and cable trays are objects connected to each other. Loads and schedules come from the model, and cable trays are checked against ducts and beams.','Quadri, circuiti, luci e passerelle sono oggetti collegati tra loro. Carichi e abachi nascono dal modello, e le passerelle si controllano con canali e travi.'),
      plan('mod-mep.junior.elec', tr('Plan for electrical','Piano per impianti elettrici'))),
    field('geo', tr('Geometra','Geometra'),
      tr('You often work on existing buildings. From one model of a surveyed building you get plans, sections, areas and quantities, and a before and after for the works. Architectural modelling is the closest start.','Lavori spesso su edifici esistenti. Da un solo modello dell’edificio rilevato ricavi piante, sezioni, superfici e quantità, e lo stato di fatto e di progetto. La modellazione architettonica è l’inizio più vicino.'),
      plan('mod-arc.junior', tr('Plan for geometri','Piano per geometri'))),
    field('inf', tr('Infrastructure: roads, railways, bridges','Infrastrutture: strade, ferrovie, ponti'),
      tr(`Large public works are where the Italian obligation applies. This site has no infrastructure plan yet: the BIM specialist plan gives you the common part, and Civil 3D is named in ${C3.n} of the ${C3.of} adverts we counted.`,`L’obbligo italiano riguarda proprio i lavori pubblici più grandi. Questo sito non ha ancora un piano per le infrastrutture: il piano da BIM specialist ti dà la parte comune, e Civil 3D è citato in ${C3.n} dei ${C3.of} annunci che abbiamo contato.`),
      plan('spec.junior', tr('BIM specialist plan','Piano da BIM specialist')))
  ].join('');

  const door = `<path d="M10 78H70M130 78H190M10 90H70M130 90H190M70 78V90M130 78V90" /><path d="M70 78V18"/><path d="M70 18A60 60 0 0 1 130 78" stroke-dasharray="4 4"/>`;
  const svg = (inner, label) => `<svg viewBox="0 0 200 100" role="img" aria-label="${esc(label)}" fill="none" stroke="currentColor" stroke-width="2">${inner}</svg>`;
  const model = `<g stroke="var(--accent)"><path d="M58 90V22L76 12H136V80L118 90Z" fill="var(--a2)"/><path d="M118 90V22H58M118 22L136 12"/><path d="M70 90V36H106V90"/><circle cx="100" cy="64" r="2.5" fill="var(--accent)"/></g><path d="M10 90H190"/>`;

  const h1 = tr('New to BIM? What it is, why it matters and how to start', 'Cos’è il BIM, perché serve e come iniziare');
  const lead = tr('For anyone who studies or designs buildings and infrastructure, and has worked only in CAD until now. No experience needed.',
    'Per chi studia o progetta edifici e infrastrutture e finora ha lavorato solo in CAD. Non serve esperienza.');
  const body = `
<style>${CSS}</style>
<div class="card"><h2>${tr('What BIM is','Che cos’è il BIM')}</h2>
<p>${tr('In 2D CAD you draw lines. In BIM you build a digital model of the building, and every part of it carries information. Some CAD programs also have objects with data. The real difference is the way of working: the team agrees which information is needed, then shares it and checks it.','Nel CAD 2D disegni linee. Con il BIM costruisci un modello digitale dell’edificio, e ogni sua parte contiene informazioni. Anche alcuni programmi CAD hanno oggetti con dati. La vera differenza è il modo di lavorare: il team concorda quali informazioni servono, poi le condivide e le controlla.')}</p>
<div class="pair"><figure><figcaption>${tr('A door in 2D CAD','Una porta nel CAD 2D')}</figcaption>${svg(door, tr('A door drawn with lines in a plan','Una porta disegnata con linee in pianta'))}<p class="small muted">${tr('Lines and an arc. You draw the door again in the section and count it by hand.','Linee e un arco. La ridisegni nella sezione e la conti a mano.')}</p></figure>
<figure><figcaption>${tr('The same door in BIM','La stessa porta nel BIM')}</figcaption>${svg(model, tr('A door as an object in a 3D model','Una porta come oggetto in un modello 3D'))}<dl><dt>${tr('Size','Dimensioni')}</dt><dd>90 × 210 cm</dd><dt>${tr('Fire rating','Resistenza al fuoco')}</dt><dd>EI 60</dd><dt>${tr('Room','Locale')}</dt><dd>${tr('Stairs','Vano scala')}</dd></dl></figure></div>
<p>${tr('Plans, sections and door schedules all come from the same model. Move the door once, and every view that shows it is updated. Architects, structural engineers and MEP designers can also compare their models and find a duct that crosses a beam before anyone is on site.','Piante, sezioni e abachi delle porte nascono dallo stesso modello. Sposti la porta una volta e si aggiorna ogni vista che la mostra. Architetti, strutturisti e impiantisti possono anche confrontare i loro modelli e trovare un canale che attraversa una trave prima di arrivare in cantiere.')}</p>
<p>${tr(`BIM is not a program: it is a way of working with shared information (${src(0,'the ISO 19650 definition')}). Companies use different programs: Revit, Archicad or Tekla Structures to model, Navisworks or Solibri to check the models.`,`Il BIM non è un programma: è un modo di lavorare con informazioni condivise (${src(0,'la definizione della ISO 19650')}). Le aziende usano programmi diversi: Revit, Archicad o Tekla Structures per modellare, Navisworks o Solibri per controllare i modelli.`)}</p></div>

<div class="card"><h2>${tr('Why it matters in your field','Perché serve nel tuo campo')}</h2><p>${tr('Everyone who designs a building shares it with others. Each button opens a first plan, already filled in for a beginner; you can change it.','Chi progetta un edificio lo condivide sempre con altri. Ogni pulsante apre un primo piano, già compilato per chi inizia; puoi cambiarlo.')}</p><div class="who">${fields}</div></div>

<div class="card"><h2>${tr('Why now','Perché adesso')}</h2><ul class="facts">
<li><b>${tr('Italian law asks for it in public works.','In Italia la legge lo chiede nei lavori pubblici.')}</b> ${tr(`Since 1 January 2025 it is mandatory above €2 million, with some exceptions. ${link('bim-mandatory-italy','See the rule')}`,`Dal 1° gennaio 2025 è obbligatorio sopra i 2 milioni di euro, con alcune eccezioni. ${link('it/obbligo-bim','Vedi la regola')}`)}</li>
<li><b>${tr('Tenders ask for it more often.','I bandi lo chiedono sempre più spesso.')}</b> ${tr(`BIM was in 27% of public tenders for engineering and architecture services in 2025, and in 13.2% in 2024 (${src(2,'OICE')}).`,`Nel 2025 il BIM era nel 27% delle gare pubbliche per servizi di ingegneria e architettura, nel 2024 nel 13,2% (${src(2,'OICE')}).`)}</li>
<li><b>${tr('Employers ask for it, and most often for Revit.','Le aziende lo chiedono, e soprattutto chiedono Revit.')}</b> ${tr(`Of the ${R.of} Italian BIM job adverts we counted, ${R.n} name Revit, ${job('navisworks').n} Navisworks, ${job('solibri').n} Solibri and ${job('tekla').n} Tekla. ${link('bim-jobs-italy','See the adverts')}`,`Dei ${R.of} annunci BIM italiani che abbiamo contato, ${R.n} citano Revit, ${job('navisworks').n} Navisworks, ${job('solibri').n} Solibri e ${job('tekla').n} Tekla. ${link('it/lavoro-bim','Vedi gli annunci')}`)}</li>
<li><b>${tr('Other European countries are moving too, at different speeds.','Anche altri Paesi europei si muovono, a velocità diverse.')}</b> ${tr(`Spain asks for BIM in ${src(4,'large state contracts')} since 2024, Germany in ${src(5,'complex federal buildings')}, and the Czech Republic in ${src(6,'large public works')} from 1 January 2027. Others, such as Austria, Greece and Hungary, were ${src(3,'still at an early stage')} in 2025.`,`La Spagna chiede il BIM nei ${src(4,'grandi appalti statali')} dal 2024, la Germania negli ${src(5,'edifici federali complessi')} e la Repubblica Ceca nelle ${src(6,'grandi opere pubbliche')} dal 1° gennaio 2027. Altri, come Austria, Grecia e Ungheria, nel 2025 erano ${src(3,'ancora all’inizio')}.`)}</li></ul>
<p class="small muted">${tr(`To be fair: the Italian obligation covers public works, not private houses or small renovations. CAD is still used: AutoCAD is in ${A.n} of the same ${A.of} adverts. Rules of other countries read on ${l.date(CHECKED)}.`,`Per correttezza: l’obbligo italiano riguarda i lavori pubblici, non le case private o le piccole ristrutturazioni. Il CAD si usa ancora: AutoCAD è in ${A.n} degli stessi ${A.of} annunci. Regole degli altri Paesi lette il ${l.date(CHECKED)}.`)}</p></div>

<div class="card"><h2>${tr('How to start','Come iniziare')}</h2><ol class="steps">
<li><b>${tr('Get the idea.','Capisci l’idea.')}</b> ${tr('Follow the <a href="https://www.ibimi.it/certificazione/badge-entry-level/" rel="noopener">buildingSMART Entry Level course</a>: 30 minutes, free, for people with little or no BIM experience.','Segui il <a href="https://www.ibimi.it/certificazione/badge-entry-level/" rel="noopener">corso Entry Level di buildingSMART</a>: 30 minuti, gratuito, per chi ha poca o nessuna esperienza BIM.')}</li>
<li><b>${tr('Get the software.','Procurati il software.')}</b> ${tr(`Students of universities and technical institutes can ask Autodesk for ${src(7,'free education access')}. It lasts one year, can be renewed while you study, and is for learning only, not for paid work.`,`Chi studia all’università o in un istituto tecnico può chiedere ad Autodesk l’${src(7,'accesso gratuito per l’istruzione')}. Dura un anno, si può rinnovare finché studi e vale solo per imparare, non per lavori pagati.`)}</li>
<li><b>${tr('Model a small building you know.','Modella un piccolo edificio che conosci.')}</b> ${tr('Your home or a project from school is enough: walls, floors, roof, doors and windows. Then take a plan, a section and a door schedule from the model.','Basta casa tua o un progetto della scuola: muri, solai, tetto, porte e finestre. Poi ricava dal modello una pianta, una sezione e un abaco delle porte.')}</li>
<li><b>${tr('Learn to share it.','Impara a condividerlo.')}</b> ${tr(`Export the model to IFC, the open format, and check what arrives. Then read what ${link('iso-19650','ISO 19650')} says about working together.`,`Esporta il modello in IFC, il formato aperto, e controlla che cosa arriva. Poi leggi che cosa dice la ${link('it/iso-19650','ISO 19650')} sul lavoro in gruppo.`)}</li></ol></div>

<div class="card"><h2>${tr('BIM is not only modelling','Il BIM non è solo modellare')}</h2>
<p>${tr('Not everyone has to become a modeler. Modelling is one way in, and these are different jobs:','Non tutti devono diventare modellatori. Modellare è uno dei modi per entrare, e questi sono lavori diversi:')}</p>
<p>${tr(`<b>Modeler</b> builds the model. <b>Specialist</b> knows one discipline or tool in depth. <b>Coordinator</b> brings the models together and solves the conflicts. <b>Manager</b> sets the rules for the company or the project. <b>CDE manager</b> looks after the shared place for project files. <b>Consultant</b> helps companies start with BIM, write their BIM execution plan (BEP) and apply ISO 19650, often without modelling. ${link('bim-coordinator-italy','What a coordinator needs')} · ${link('bim-consultant-italy','What a consultant does')}`,`Il <b>modellatore</b> costruisce il modello. Lo <b>specialist</b> conosce a fondo una disciplina o uno strumento. Il <b>coordinator</b> unisce i modelli e risolve i conflitti. Il <b>manager</b> stabilisce le regole per l’azienda o la commessa. Il <b>CDE manager</b> cura l’ambiente condiviso dei file di progetto. Il <b>consulente</b> aiuta le aziende a introdurre il BIM, a scrivere il piano di gestione informativa e ad applicare la ISO 19650, spesso senza modellare. ${link('it/bim-coordinator','Che cosa serve a un coordinator')} · ${link('it/consulente-bim','Che cosa fa un consulente')}`)}</p>
<p class="small muted">${tr(`Two honest notes. Of the ${jobs.n} adverts, ${stated} state a minimum experience, never less than one year, so a model you can show matters. And the ${link('uni-11337','UNI 11337 certification')} asks for work experience first, so it is not the first step.`,`Due cose da sapere. Dei ${jobs.n} annunci, ${stated} indicano un’esperienza minima, mai inferiore a un anno: per questo conta avere un modello da mostrare. E la ${link('it/uni-11337','certificazione UNI 11337')} richiede prima esperienza di lavoro, quindi non è il primo passo.`)}</p></div>

<div class="card"><details><summary>${tr('Sources','Fonti')}</summary><ul class="src">${SOURCES.map(([n, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul><p class="small muted">${tr('The steps and the first roles are the author’s advice, not a rule.','I passi e i primi ruoli sono consigli dell’autrice, non una regola.')}</p></details></div>
<script>(function(){var m=/^#field=([a-z]+)$/.exec(location.hash),c=m&&document.querySelector('[data-field="'+m[1]+'"]');if(c){c.className='mine';c.parentNode.insertBefore(c,c.parentNode.firstChild)}})()</script>`;
  const desc = tr('BIM explained for architecture, civil, mechanical and electrical students and designers, and for geometri in Italy: what it is, why it matters and how to start.',
    'Il BIM spiegato a chi studia o lavora in architettura, ingegneria civile, impianti e ai geometri: che cos’è, perché serve e come iniziare.');
  return shell({lang, page, title: h1 + ' | Bivio BIM', desc, h1, lead: esc(lead), body, planCard: false, modified: changed(page[lang], JSON.stringify([h1, lead, body]))});
}
module.exports = {beginnerPage};
