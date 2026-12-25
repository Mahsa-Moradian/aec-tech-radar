'use strict';
// The page about work in BIM without modelling all day: the BIM consultant (English and Italian). Used by build-pages.js.
// Job numbers come from jobs.json. The legal texts are written here by hand, so LAW_CHECKED holds the hash of the law part of the
// infoplans and bimorg statuses in radar.json they were compared with: when that part changes, the build stops until they are read again.
// The steps, the ways in and the exercises are the author's advice. Companies are examples from public pages, never recommendations.
const crypto = require('node:crypto');
const LAW_CHECKED = 'a3d3639eb2d5';

const EY_AD = 'https://careers.ey.com/ey/job/Milano-Senior-Consultant-BIM%2C-Digital-Twin-ed-Infrastructure-Roma-Milano-20123/1458124733/';
const S = {
  law: ['D.Lgs. 36/2023, Annex I.9 (Servizio Contratti Pubblici)', 'https://serviziocontrattipubblici.it/media/hnxnnlxj/allegato-i9.pdf'],
  spec: ['Ministry of Defence: capitolato informativo, November 2023', 'https://www.difesa.it/assets/allegati/34395/09_capitolato_informativo_firmato.pdf'],
  u8: ['BibLus: UNI 11337-8, management of digital processes', 'https://biblus.acca.it/uni-11337-8-gestione-digitale-dei-processi-informativi-delle-costruzioni/'],
  cni: ['CNI, 2026: survey of Italian engineers on digitalisation', 'https://www.cni.it/images/News/2026/report_Digitalizz_opere_pubbliche.pdf'],
  ad: ['EY: Senior Consultant, BIM, Digital Twin and Infrastructure', EY_AD],
  ey: ['EY: BIM and a case with the city of Pordenone', 'https://www.ey.com/it_it/consulting/business-consulting/bim-protagonista-della-trasformazione-digitale'],
  har: ['Harpaceas: BIM implementation services (2021)', 'https://www.harpaceas.it/blog/divisione-servizi-di-implementazione-bim-e-digitalizzazione-harpaceas'],
  sw: ['Harpaceas: Solibri', 'https://www.harpaceas.it/solibri'],
  bimon: ['BIMON: BIM consulting', 'https://bimon.it/it/consulenza-bim'],
  fra: ['Fraunhofer Italia: BIM in private companies and public authorities', 'https://www.fraunhofer.it/en/services/Concept-development-and-feasibility-studies/BIM-in-private-companies-and-public-authorities.html']
};

const CSS = `
ol.steps{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:14px;counter-reset:s}ol.steps>li{counter-increment:s;padding-left:44px;position:relative}
ol.steps>li::before{content:counter(s);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--accent);color:var(--on);display:grid;place-items:center;font-weight:600}
.who{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:12px}.who>div{border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column}.who h3{font-size:18px;margin:0 0 6px}.who p{margin:0 0 10px;font-size:15px}.who .go{margin:auto 0 0}.who .cta{font-size:15px;margin:0}
@media(max-width:700px){.who{grid-template-columns:minmax(0,1fr)}}`;

function consultingPage({page, lang, l, jobs, topics, problems, shell, changed, esc}){
  const lawText = ['infoplans','bimorg'].map(id => topics[id].status.split(' In the site')[0]).join('\n');
  const hash = crypto.createHash('sha256').update(lawText).digest('hex').slice(0, 12);
  if (hash !== LAW_CHECKED) problems.push(`scripts/consulting-page.js: the law text of infoplans or bimorg in radar.json changed; check this page, then set LAW_CHECKED to ${hash}`);
  const {tr} = l, up = lang === 'it' ? '../../' : '../';
  const job = id => { const s = jobs.skills.find(x => x.id === id); if (!s) problems.push(`consulting page: ${id} is not in jobs.json`); return s || {n: 0, of: 0}; };
  const link = (en, it, text) => `<a href="${up}${lang === 'it' ? it : en}/">${text}</a>`;
  const src = (k, text) => `<a href="${esc(S[k][1])}" rel="noopener">${text}</a>`;
  const plan = (profile, text) => `<a class="cta" href="../#plan/road?p=${profile}">${text}</a>`;
  const nCons = (jobs.seniority.find(x => x.en === 'Consultant') || {n: 0}).n, D = job('infodocs'), O = job('bimorg');
  const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;

  const h1 = tr('Working in BIM without modelling all day: the BIM consultant', 'Lavorare nel BIM senza modellare tutto il giorno: il consulente BIM');
  const lead = tr('Some people in BIM do not build the models. They help companies and public clients decide how to use BIM, write the rules and make them work.',
    'C’è chi lavora nel BIM senza costruire i modelli: aiuta aziende ed enti pubblici a decidere come usarlo, scrive le regole e le fa funzionare.');
  const body = `
<style>${CSS}</style>
<div class="card"><h2>${tr('What a consultant hands over','Che cosa consegna un consulente')}</h2>
<table><thead><tr><th>${tr('The client needs to…','Il cliente deve…')}</th><th>${tr('The consultant writes or prepares','Il consulente scrive o prepara')}</th></tr></thead><tbody>
${row(tr('know where to start','capire da dove partire'), tr('a short report on people, software and projects, with the gaps in order of importance','un breve report su persone, software e commesse, con le lacune in ordine di importanza'))}
${row(tr('ask for BIM in a public tender','chiedere il BIM in una gara pubblica'), tr(`the capitolato informativo (the client’s information requirements). Before that, a public client also needs a training plan, a plan for hardware and software, and an act that sets the organisation (${src('law','Annex I.9')})`,`il capitolato informativo. Prima, la stazione appaltante deve avere anche un piano di formazione, un piano per hardware e software e un atto di organizzazione (${src('law','Allegato I.9')})`))}
${row(tr('answer a public tender in BIM','rispondere a una gara pubblica in BIM'), tr('the oGI (information management offer) and, after winning, the pGI (information management plan). They are close to the BIM execution plan (BEP) before and after the contract','l’offerta di gestione informativa (oGI) e, dopo l’aggiudicazione, il piano di gestione informativa (pGI). Sono vicini al BIM execution plan (BEP) prima e dopo il contratto'))}
${row(tr('work the same way on every project','lavorare allo stesso modo in ogni commessa'), tr('company rules: roles, file names, templates, checks, and a BEP template','regole aziendali: ruoli, nomi dei file, template, controlli e un modello di piano di gestione informativa'))}
${row(tr('get the team to use it','far usare le regole al team'), tr('training by role, and support on a first real project','formazione per ruolo e affiancamento su una prima commessa reale'))}
</tbody></table>
<p class="small muted">${tr('A BEP belongs to one project. What the company keeps is the template and its own rules.','Il piano di gestione informativa riguarda una sola commessa. All’azienda restano il modello del documento e le proprie regole.')}</p></div>

<div class="card"><h2>${tr('How a small company is guided','Come si accompagna una piccola azienda')}</h2>
<p>${tr(`Firms that publish their method follow similar steps (${src('har','Harpaceas')}, ${src('bimon','BIMON')}, ${src('fra','Fraunhofer Italia')}). Put together, they look like this:`,`Chi pubblica il proprio metodo segue passi simili (${src('har','Harpaceas')}, ${src('bimon','BIMON')}, ${src('fra','Fraunhofer Italia')}). Messi insieme, sono questi:`)}</p>
<ol class="steps">
<li><b>${tr('Look at how they work today.','Guardare come lavora oggi.')}</b> ${tr('Projects, software, skills, and what their clients ask for.','Commesse, software, competenze e richieste dei clienti.')}</li>
<li><b>${tr('Choose one clear goal.','Scegliere un obiettivo chiaro.')}</b> ${tr('For example “we can answer a public tender in BIM”, not “we do BIM”.','Per esempio “sappiamo rispondere a una gara pubblica in BIM”, non “facciamo BIM”.')}</li>
<li><b>${tr('Write few rules.','Scrivere poche regole.')}</b> ${tr('Who does what, how files are named, what is checked before a delivery.','Chi fa cosa, come si chiamano i file, che cosa si controlla prima di una consegna.')}</li>
<li><b>${tr('Train people by role.','Formare le persone per ruolo.')}</b> ${tr('The owner, the coordinator and the modeler need different things.','Titolare, coordinator e modellatore hanno bisogno di cose diverse.')}</li>
<li><b>${tr('Try it on one real project,','Provare su una commessa reale,')}</b> ${tr('correct the rules, then use them on the next ones.','correggere le regole e poi usarle nelle successive.')}</li></ol>
<p style="margin-top:16px">${tr(`The gap is real: in a ${src('cni','survey of Italian engineers')} from autumn 2025, 58.6% of those in individual or loosely organised practices had never worked on a BIM project. That does not prove that they would pay for a consultant.`,`Il divario c’è: in un’${src('cni','indagine tra gli ingegneri italiani')} dell’autunno 2025, il 58,6% di chi lavora in studi individuali o poco strutturati non ha mai lavorato a una commessa BIM. Questo non dimostra che pagherebbe un consulente.`)}</p></div>

<div class="card note"><h2>${tr('Is it a first job?','È un primo lavoro?')}</h2>
<p>${tr(`Usually not. Of the ${jobs.n} Italian BIM adverts we counted, ${nCons} ${nCons === 1 ? 'has' : 'have'} “consultant” in the title. ${src('ad','The EY advert')} we read in December 2026 asks for 2 to 5 years of experience. Modelling is not among its tasks, but you must know tools such as Revit, Navisworks, Civil 3D, a CDE and Power BI.`,`Di solito no. Tra i ${jobs.n} annunci BIM italiani che abbiamo contato, ${nCons === 1 ? '1 ha' : nCons + ' hanno'} “consultant” nel titolo. ${src('ad','L’annuncio di EY')} letto a dicembre 2026 chiede da 2 a 5 anni di esperienza. Modellare non è tra i compiti, ma bisogna conoscere strumenti come Revit, Navisworks, Civil 3D, un ACDat e Power BI.`)}</p>
<p>${tr(`The same skills are asked in other jobs too: ${O.n} of ${O.of} adverts name writing or updating company BIM standards, and ${D.n} of ${D.of} name documents such as the BEP, the oGI or the pGI. ${link('bim-jobs-italy','it/lavoro-bim','See the counts')}`,`Le stesse competenze servono anche in altri lavori: ${O.n} annunci su ${O.of} citano la definizione o l’aggiornamento degli standard BIM aziendali e ${D.n} su ${D.of} citano documenti come BEP, oGI o pGI. ${link('bim-jobs-italy','it/lavoro-bim','Vedi i conteggi')}`)}</p></div>

<div class="card"><h2>${tr('Ways to get there','Come arrivarci')}</h2><p>${tr('This site has no consultant plan, because so few adverts would make its scores a guess. These plans build many of the same skills:','Questo sito non ha un piano da consulente: con così pochi annunci i punteggi sarebbero un’ipotesi. Questi piani costruiscono molte delle stesse competenze:')}</p>
<div class="who">
<div><h3>${tr('You model today','Oggi modelli')}</h3><p>${tr('Move to coordination: you see how several teams share information, and where the rules fail.','Passa al coordinamento: vedi come più gruppi condividono le informazioni e dove le regole non funzionano.')}</p><p class="go">${plan('coord.junior', tr('Coordinator plan','Piano da coordinator'))}</p></div>
<div><h3>${tr('You coordinate today','Oggi coordini')}</h3><p>${tr('Ask to write part of a BEP, a pGI or the company rules. It is the closest work to consulting.','Chiedi di scrivere una parte di un pGI o delle regole aziendali. È il lavoro più vicino alla consulenza.')}</p><p class="go">${plan('mgr.mid', tr('BIM manager plan','Piano da BIM manager'))}</p></div>
<div><h3>${tr('You work with documents','Lavori con i documenti')}</h3><p>${tr('Tenders, contracts or project files are your daily work? The shared data environment is a natural way in.','Ti occupi ogni giorno di gare, contratti o file di progetto? L’ambiente di condivisione dati è un ingresso naturale.')}</p><p class="go">${plan('cde.junior', tr('CDE manager plan','Piano da CDE manager'))}</p></div>
</div></div>

<div class="card"><h2>${tr('Show it before you have a client','Mostralo prima di avere un cliente')}</h2><ul class="facts">
<li>${tr(`Take a real ${src('spec','public capitolato informativo')} and write a two-page oGI outline that answers it. That example is from 2023, before the 2024 changes to the Code: use it to practise, not as a template.`,`Prendi un vero ${src('spec','capitolato informativo pubblico')} e scrivi una bozza di oGI di due pagine che gli risponda. L’esempio è del 2023, prima delle modifiche al Codice del 2024: usalo per esercitarti, non come modello.`)}</li>
<li>${tr('Invent a studio of eight people and write its BIM plan on one page: roles, rules, training and tools.','Inventa uno studio di otto persone e scrivi il suo piano BIM in una pagina: ruoli, regole, formazione e strumenti.')}</li>
<li>${tr('Say clearly that the company is invented, and never use documents of an employer or a client.','Scrivi chiaramente che l’azienda è inventata e non usare mai documenti di un datore di lavoro o di un cliente.')}</li></ul></div>

<div class="card"><h2>${tr('Standards and certificates','Norme e certificati')}</h2><ul class="facts">
<li>${tr(`${link('iso-19650','it/iso-19650','ISO 19650')} describes how information is managed on projects and in the use of buildings.`,`La ${link('iso-19650','it/iso-19650','ISO 19650')} descrive come gestire le informazioni nelle commesse e nell’uso degli edifici.`)}</li>
<li>${tr(`For the company’s own system, the Italian reference is ${src('u8','UNI 11337-8')}. It can be certified; we found no source that makes it mandatory for private companies.`,`Per il sistema interno dell’azienda, il riferimento italiano è la ${src('u8','UNI 11337-8')}. Si può certificare; non abbiamo trovato fonti che la rendano obbligatoria per le aziende private.`)}</li>
<li>${tr(`“BIM consultant” is not one of the four roles of ${link('uni-11337','it/uni-11337','UNI 11337-7')}: specialist, coordinator, manager and CDE manager.`,`Il “consulente BIM” non è tra le quattro figure della ${link('uni-11337','it/uni-11337','UNI 11337-7')}: specialist, coordinator, manager e CDE manager.`)}</li></ul></div>

<div class="card"><h2>${tr('Who offers this work in Italy','Chi offre questo servizio in Italia')}</h2>
<p>${tr(`Four examples from public pages: ${src('ey','EY')}, ${src('har','Harpaceas')}, ${src('bimon','BIMON')} and ${src('fra','Fraunhofer Italia')}. Some firms also sell modelling, as BIMON does, or ${src('sw','software, as Harpaceas does')}, so read what the job really is before you apply.`,`Quattro esempi da pagine pubbliche: ${src('ey','EY')}, ${src('har','Harpaceas')}, ${src('bimon','BIMON')} e ${src('fra','Fraunhofer Italia')}. Alcune aziende vendono anche modellazione, come BIMON, o ${src('sw','software, come Harpaceas')}: prima di candidarti leggi bene in che cosa consiste il lavoro.`)}</p>
<p class="small muted">${tr('This is what the companies say about themselves, read on 25 December 2026. It is not a complete list and not a recommendation.','È ciò che le aziende dicono di sé, letto il 25 dicembre 2026. Non è un elenco completo né una raccomandazione.')}</p></div>

<div class="card"><details><summary>${tr('Sources','Fonti')}</summary><ul class="src">${Object.values(S).map(([n, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul><p class="small muted">${tr('The ways in and the exercises are the author’s advice, not a rule.','I percorsi e gli esercizi sono consigli dell’autrice, non una regola.')}</p></details></div>`;
  const desc = tr('What a BIM consultant does in Italy, the documents they write, how small companies are guided, the experience asked and how to get there.',
    'Che cosa fa un consulente BIM in Italia, quali documenti scrive, come accompagna le piccole aziende, quale esperienza serve e come arrivarci.');
  return shell({lang, page, title: tr('BIM consultant in Italy: work in BIM without modelling all day', 'Consulente BIM: lavorare nel BIM senza modellare sempre') + ' | Bivio BIM', desc, h1, lead: esc(lead), body, planCard: false, modified: changed(page[lang], JSON.stringify([h1, lead, body]))});
}
module.exports = {consultingPage};
