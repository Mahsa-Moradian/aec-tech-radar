'use strict';
// The page "Which BIM certificate is right for you?" (English and Italian). Used by build-pages.js.
// The answer comes from three questions, in the visitor's browser; nothing is saved or sent. Without JavaScript the table and the steps say the same.
// Years of experience: one certification body's rules (NQA Italia, RP01 rev. 15), the same as CERT_REQ in app.js. The draft of the new UNI 11337-7 is not in force.
// Fees and languages were read on CHECKED: read them again at each review. The jobs number comes from jobs.json.
const CHECKED = '2026-12-25';   // the comparison table
const DETAIL = '2026-12-26';    // the UNI and ISO blocks
const S = {
  acc: ['Accredia: certification of BIM professionals', 'https://www.accredia.it/servizio-accreditato/professionisti-bim/'],
  nqa: ['NQA Italia: exam rules for the UNI 11337-7 roles (RP01 rev. 15)', 'https://www.nqa.com/getmedia/9758cd0b-fcbb-49ac-b500-bb25cd7d578b/RP01_REGOL-TECNICO-certificazione-persone-BIM-rev-15.pdf'],
  ibi: ['IBIMI: BIM Coordinator exam and fees', 'https://www.ibimi.it/certificazione/attestato-bim-coordinator/'],
  gce: ['GCERTI: BIM fees', 'https://www.certificazioneprofessionistibim.it/tariffario/'],
  icm: ['ICMQ: BIM exam questions and answers', 'https://www.certificazionebim.com/faq/'],
  bre: ['BRE: ISO 19650 certification for individuals', 'https://bregroup.com/services/standards/information-management/iso-19650-individuals'],
  bsi: ['BSI: BIM project information qualification', 'https://www.bsigroup.com/en-IE/training-courses/bim-project-information-practitioner-qualification/'],
  bsp: ['buildingSMART: professional certification programme', 'https://education.buildingsmart.org/our-program/'],
  ent: ['IBIMI: buildingSMART Entry Level badge', 'https://www.ibimi.it/certificazione/badge-entry-level/'],
  bs1: ['BSI: ISO 19650 Part 1 Fundamentals, on demand', 'https://www.bsigroup.com/en-GB/training-courses/bim-iso-19650-part-1-fundamentals-on-demand-training-course/'],
  pla: ['Plannerly: ISO 19650 Expert', 'https://plannerly.com/courses/expert/'],
  acp: ['Autodesk: Certified Professional in Revit for Electrical Design', 'https://www.autodesk.com/certification/all-certifications/revit-electrical-design-professional'],
  rev: ['Edilportale, 17 November 2026: draft of the new UNI 11337-7', 'https://www.edilportale.com/news/2026/11/bim-news/uni-11337-7-le-nuove-figure-bim-in-inchiesta-pubblica_112765_75.html']
};
const CSS = `
.q{border:0;padding:0;margin:14px 0 0}.q legend{font-weight:600;padding:0;margin-bottom:6px}.q label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin:6px 0;cursor:pointer}.q input{margin:5px 0 0;accent-color:var(--accent);flex:none}.q label:has(input:checked){border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
#ans{border-left:4px solid var(--accent);padding:4px 0 4px 14px;margin-top:18px}#ans h3{font-size:20px;margin:0 0 6px}#ans p+h3{margin-top:18px}#ans p{margin:6px 0}
@media(max-width:700px){table.t thead{display:none}table.t,table.t tbody,table.t tr,table.t td{display:block}table.t tr{border-top:1px solid var(--line);padding:10px 0}table.t td{border:0;padding:3px 0}table.t td[data-h]::before{content:attr(data-h) ": ";font-weight:600}}`;

function certificatePage({page, lang, l, jobs, problems, shell, changed, esc}){
  const {tr} = l, up = lang === 'it' ? '../../' : '../';
  const link = (en, it, text) => `<a href="${up}${lang === 'it' ? it : en}/">${text}</a>`;
  const src = (k, text) => `<a href="${esc(S[k][1])}" rel="noopener">${text}</a>`;
  const J = jobs.skills.find(x => x.id === 'certificate'); if (!J) problems.push('certificate page: certificate is not in jobs.json');
  const h1 = tr('Which BIM certificate is right for you?', 'Quale certificazione BIM fa per te?');
  const lead = tr('UNI, ISO 19650, buildingSMART, Autodesk: they prove different things. Answer three questions and see where to start in Italy.',
    'UNI, ISO 19650, buildingSMART, Autodesk: dimostrano cose diverse. Rispondi a tre domande e vedi da dove partire in Italia.');
  const q = (name, legend, opts) => `<fieldset class="q"><legend>${legend}</legend>${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"><span>${t}</span></label>`).join('')}</fieldset>`;
  const H = [tr('What it shows','Che cosa dimostra'), tr('Exam language','Lingua dell’esame'), tr('Cost','Costo')];
  const row = (n, a, b, c) => `<tr><td><b>${n}</b></td><td data-h="${H[0]}">${a}</td><td data-h="${H[1]}">${b}</td><td data-h="${H[2]}">${c}</td></tr>`;
  const U = [tr('Role','Ruolo'), tr('To start','All’inizio'), tr('Every year','Ogni anno'), tr('Work experience','Esperienza di lavoro')];
  const urow = (n, a, b, c) => { const m = x => lang === 'it' ? x.replace(/^€([\d,]+)$/, (_, d) => d.replace(',', '.') + ' €') : x; return `<tr><td><b>${n}</b></td><td data-h="${U[1]}">${m(a)}</td><td data-h="${U[2]}">${m(b)}</td><td data-h="${U[3]}">${c}</td></tr>`; };
  const T = {
    low: [tr('Start with the free Entry Level badge','Parti dal badge gratuito Entry Level'), tr(`The UNI exam asks for work experience first: at least 6 months of technical work and 3 months of BIM work, internships included in the first. Until then, take the ${src('ent','free buildingSMART badge')} and build a project you can show. A draft of the new rules asks for more and would not count internships: see “The rules are changing” below.`,`L’esame UNI chiede prima esperienza di lavoro: almeno 6 mesi di lavoro tecnico, tirocini compresi, e 3 mesi di lavoro BIM. Intanto prendi il ${src('ent','badge gratuito di buildingSMART')} e prepara un progetto da mostrare. Una bozza delle nuove regole chiede di più e non conterebbe i tirocini: leggi “Le regole stanno cambiando” più sotto.`)],
    spec: [tr('Aim for UNI 11337-7 BIM Specialist','Punta a BIM Specialist UNI 11337-7'), tr('It is the Italian certificate for people who model or work in depth on one discipline. You choose the discipline for the practical test.','È la certificazione italiana per chi modella o lavora a fondo su una disciplina. Per la prova pratica scegli la tua disciplina.')],
    coord: [tr('Aim for UNI 11337-7 BIM Coordinator','Punta a BIM Coordinator UNI 11337-7'), tr('It asks for 3 years of technical work and 1 year of BIM work. Some bodies want that year to be coordination: ask before you pay. If you have only modelled so far, BIM Specialist is the safer choice.','Chiede 3 anni di lavoro tecnico e 1 anno di lavoro BIM. Per alcuni enti quell’anno deve essere di coordinamento: chiedi prima di pagare. Se finora hai solo modellato, BIM Specialist è la scelta più sicura.')],
    mgr: [tr('Aim for UNI 11337-7 BIM Manager, or BIM Coordinator','Punta a BIM Manager UNI 11337-7, o a BIM Coordinator'), tr('BIM Manager asks for 5 years of technical work and 1 year of BIM work. Choose it if you already set the rules for others; choose Coordinator if you bring models together.','BIM Manager chiede 5 anni di lavoro tecnico e 1 anno di lavoro BIM. Sceglilo se definisci già le regole per gli altri; scegli Coordinator se unisci e controlli i modelli.')],
    named: [tr('Take the one your employer names','Prendi quella indicata dall’azienda'), tr('Ask for its exact name and who issues it, and whether the company pays for the exam and the yearly fee. If the answer is only “a BIM certificate”, use the advice below.','Chiedi il nome esatto e l’ente che la rilascia, e se l’azienda paga l’esame e la quota annuale. Se la risposta è solo “una certificazione BIM”, segui il consiglio qui sotto.')],
    noit: tr(`<b>If your Italian is not strong yet:</b> the UNI pages we read do not say whether the exam can be taken in English. Ask the body in writing before you pay. Meanwhile, study ${link('iso-19650','it/iso-19650','ISO 19650')} in English, and consider ${src('bsp','buildingSMART Foundation')}.`,`<b>Se il tuo italiano non è ancora solido:</b> le pagine UNI che abbiamo letto non dicono se l’esame si può fare in inglese. Chiedilo per iscritto all’ente prima di pagare. Intanto studia la ${link('iso-19650','it/iso-19650','ISO 19650')} in inglese e valuta ${src('bsp','buildingSMART Foundation')}.`)
  };
  const years = {low: 'low', spec: 'spec', coord: 'coord', mgr: 'mgr'};
  const body = `
<style>${CSS}</style>
<div class="card" id="quiz" hidden><h2>${tr('Find your starting point','Trova il tuo punto di partenza')}</h2>
${q('y', tr('1. How much have you worked?','1. Quanto hai lavorato?'), [
  ['low', tr('Less than 6 months of technical work, or less than 3 months with BIM','Meno di 6 mesi di lavoro tecnico, o meno di 3 mesi con il BIM')],
  ['spec', tr('At least 6 months of technical work and 3 months with BIM','Almeno 6 mesi di lavoro tecnico e 3 mesi con il BIM')],
  ['coord', tr('At least 3 years of technical work and 1 year with BIM','Almeno 3 anni di lavoro tecnico e 1 anno con il BIM')],
  ['mgr', tr('At least 5 years of technical work and 1 year with BIM','Almeno 5 anni di lavoro tecnico e 1 anno con il BIM')]])}
${q('e', tr('2. Did your employer or a job advert ask for a certificate?','2. L’azienda o un annuncio ti chiede una certificazione?'), [['no', tr('No','No')], ['yes', tr('Yes','Sì')]])}
${q('i', tr('3. Can you take a written and spoken exam in Italian?','3. Puoi sostenere un esame scritto e orale in italiano?'), [['yes', tr('Yes','Sì')], ['no', tr('Not yet','Non ancora')]])}
<div id="ans" aria-live="polite"><p class="muted">${tr('Answer the three questions to see the advice. Your answers stay on this page.','Rispondi alle tre domande per vedere il consiglio. Le risposte restano in questa pagina.')}</p></div>
${Object.keys(years).map(k => `<template data-a="${k}"><h3>${T[k][0]}</h3><p>${T[k][1]}</p></template>`).join('')}<template data-a="named"><h3>${T.named[0]}</h3><p>${T.named[1]}</p></template><template data-a="noit"><p>${T.noit}</p></template></div>

<div class="card"><h2>${tr('The four families, side by side','Le quattro famiglie a confronto')}</h2>
<table class="t"><thead><tr><th>${tr('Certificate','Certificazione')}</th>${H.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>
${row('<a href="#uni">UNI 11337-7</a>', tr('That you can do one BIM role in Italy','Che sai svolgere un ruolo BIM in Italia'), tr('Not stated on the pages we read','Non indicata nelle pagine lette'), tr('From about €450 to €1,000, then a yearly fee','Da circa 450 a 1.000 €, poi una quota annuale'))}
${row('<a href="#iso">ISO 19650</a>', tr('That you know how information is managed in a project','Che sai come si gestiscono le informazioni in una commessa'), tr('BRE and BSI pages are in English','Le pagine di BRE e BSI sono in inglese'), tr('Free to £799 for a course; ask for the price of a certification','Da gratis a 799 £ per un corso; per una certificazione chiedi il prezzo'))}
${row('buildingSMART', tr('That you know the basics of openBIM, such as IFC. Foundation is a personal certificate; Entry Level is a free badge','Che conosci le basi dell’openBIM, come l’IFC. Foundation è una certificazione della persona; Entry Level è un badge gratuito'), tr(`Entry: Italian, English and others. Foundation: ask the course provider (${src('bsp','source')})`,`Entry: italiano, inglese e altre. Foundation: chiedi a chi tiene il corso (${src('bsp','fonte')})`), tr('Entry: free. Foundation: €125 for the exam, plus the course','Entry: gratuito. Foundation: 125 € per l’esame, più il corso'))}
${row('Autodesk (Revit)', tr('That you use the software well. Valid 3 years','Che usi bene il software. Vale 3 anni'), tr(`English only (${src('acp','source')})`,`Solo inglese (${src('acp','fonte')})`), tr('$200 list price','200 $ di listino'))}
</tbody></table>
<p class="small muted">${tr(`Fees and languages read on ${l.date(CHECKED)}; they can change.`,`Costi e lingue letti il ${l.date(CHECKED)}; possono cambiare.`)}</p></div>

<div class="card" id="uni"><h2>${tr('UNI 11337-7 in detail','UNI 11337-7 in dettaglio')}</h2>
<p><b>${tr('What you get:','Che cosa ottieni:')}</b> ${tr(`a certificate in your name for one role, valid 5 years, from a body accredited by ${src('acc','Accredia')}. Your name goes in a register.`,`una certificazione a tuo nome per un ruolo, valida 5 anni, da un ente accreditato da ${src('acc','Accredia')}. Il tuo nome entra in un registro.`)}</p>
<p><b>${tr('What it is useful for:','A che cosa ti serve:')}</b> ${tr('to show an Italian employer that an outside body has tested you for that role. It is voluntary.','a mostrare a un’azienda italiana che un ente esterno ti ha esaminato per quel ruolo. È volontaria.')}</p>
<h3>${tr('What you pay and what you need','Quanto paghi e che cosa ti serve')}</h3>
<table class="t"><thead><tr>${U.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>
${urow('BIM Specialist', '€450', '€100', tr('6 months technical, 3 months BIM','6 mesi tecnici, 3 mesi BIM'))}
${urow('BIM Coordinator', '€650', '€100', tr('3 years technical, 1 year BIM','3 anni tecnici, 1 anno BIM'))}
${urow('BIM Manager', '€850', '€100', tr('5 years technical, 1 year BIM','5 anni tecnici, 1 anno BIM'))}
${urow('CDE Manager', '€1,000', '€200', tr('3 years technical, 1 year BIM','3 anni tecnici, 1 anno BIM'))}
</tbody></table>
<p class="small muted">${tr(`Fees of one body, ${src('gce','GCERTI')}: exam plus register, VAT not included, read on ${l.date(DETAIL)}. Another example: ${src('ibi','IBIMI')} asks €630 for Coordinator, €130 a year and €450 for the renewal after 5 years. Ask two or three bodies for a quote. The years of experience are the ${src('nqa','NQA Italia')} rules.`,`Tariffe di un ente, ${src('gce','GCERTI')}: esame più registro, IVA esclusa, lette il ${l.date(DETAIL)}. Un altro esempio: ${src('ibi','IBIMI')} chiede 630 € per il Coordinator, 130 € all’anno e 450 € per il rinnovo dopo 5 anni. Chiedi un preventivo a due o tre enti. Gli anni di esperienza seguono le regole di ${src('nqa','NQA Italia')}.`)}</p>
<h3>${tr('The exam','L’esame')}</h3><ul class="facts">
<li>${tr('<b>Written:</b> 30 multiple-choice questions in 60 minutes. A wrong or empty answer costs half a point.','<b>Scritto:</b> 30 domande a scelta multipla in 60 minuti. Una risposta sbagliata o vuota toglie mezzo punto.')}</li>
<li>${tr('<b>Practical:</b> a case study, up to 2 hours.','<b>Pratico:</b> un caso di studio, fino a 2 ore.')}</li>
<li>${tr('<b>Oral:</b> up to 30 minutes with the examiner.','<b>Orale:</b> fino a 30 minuti con l’esaminatore.')}</li></ul>
<p>${tr(`These are the ${src('nqa','NQA Italia rules')}; ${src('icm','ICMQ')} also uses 30 questions and a case study for Coordinators. For a Coordinator, prepare the capitolato informativo, IFC models and model checking. ${link('uni-11337','it/uni-11337','More on UNI 11337')}`,`Sono le ${src('nqa','regole di NQA Italia')}; anche ${src('icm','ICMQ')} usa 30 domande e un caso di studio per i Coordinator. Per il Coordinator prepara capitolato informativo, modelli IFC e controllo dei modelli. ${link('uni-11337','it/uni-11337','Altro sulla UNI 11337')}`)}</p>
<p><b>${tr('The rules are changing.','Le regole stanno cambiando.')}</b> ${tr(`A ${src('rev','draft of the new standard')} asks for more work experience: BIM Specialist 1 year of technical work and 1 year in the role (today 6 and 3 months), Coordinator 5 and 1 (today 3 and 1), Manager 5 and 2 (today 5 and 1). Internships would no longer count. It is not in force and can still change: ask the body which rules apply on your exam date.`,`Una ${src('rev','bozza della nuova norma')} chiede più esperienza: BIM Specialist 1 anno di lavoro tecnico e 1 anno nel ruolo (oggi 6 e 3 mesi), Coordinator 5 e 1 (oggi 3 e 1), Manager 5 e 2 (oggi 5 e 1). I tirocini non sarebbero più validi. Non è in vigore e può ancora cambiare: chiedi all’ente quali regole valgono alla data del tuo esame.`)}</p></div>

<div class="card" id="iso"><h2>${tr('ISO 19650 in detail','ISO 19650 in dettaglio')}</h2>
<p><b>${tr('Know the difference:','Attenzione alla differenza:')}</b> ${tr('most “ISO 19650 certificates” say that you finished a course. Only a few certify you as a professional.','quasi tutti gli “attestati ISO 19650” dicono che hai finito un corso. Solo pochi certificano te come professionista.')}</p>
<p><b>${tr('What it is useful for:','A che cosa ti serve:')}</b> ${tr('to understand who asks for, checks and approves project information. It helps most if you want to coordinate, manage or work with international teams. For an Italian role, UNI is the closer proof.','a capire chi chiede, controlla e approva le informazioni di una commessa. Aiuta soprattutto se vuoi coordinare, gestire o lavorare con team internazionali. Per un ruolo in Italia, la prova più vicina è la UNI.')}</p>
<h3>${tr('Three ways, from the cheapest','Tre strade, dalla più economica')}</h3><ul class="facts">
<li><b>${tr('Learn it free.','Studiala gratis.')}</b> ${tr(`${src('pla','ISO 19650 Expert by Plannerly')}, about 2 h 30 m. You get a certificate of completion from Plannerly, not an official one.`,`${src('pla','ISO 19650 Expert di Plannerly')}, circa 2 h 30 min; la pagina è in inglese. Ottieni un attestato di Plannerly, non ufficiale.`)}</li>
<li><b>${tr('Pay for a known name.','Paga per un nome conosciuto.')}</b> ${tr(`${src('bs1','BSI Part 1 Fundamentals')}: 8 hours, £799 plus VAT (seen in November 2026), BSI course certificate. The longer ${src('bsi','BSI qualification')} takes 4 days live or 15 hours online, with a test after each part; the price is on request.`,`${src('bs1','BSI Parte 1 Fundamentals')}: 8 ore, 799 £ più IVA (visto a novembre 2026), attestato di corso BSI. La ${src('bsi','qualifica BSI')}, più lunga, richiede 4 giorni dal vivo o 15 ore online, con un test dopo ogni parte; il prezzo è su richiesta.`)}</li>
<li><b>${tr('Get certified as a person.','Ottieni una certificazione personale.')}</b> ${tr(`${src('bre','BRE')} asks for two of its courses, then checks written evidence; there is no exam. One route needs no project experience, the other two do. Valid 3 years, with 15 hours of training a year. The price is on request.`,`${src('bre','BRE')} chiede due dei suoi corsi, poi valuta prove scritte; non c’è un esame. Un percorso non richiede esperienza di progetto, gli altri due sì. Vale 3 anni, con 15 ore di formazione all’anno. Il prezzo è su richiesta.`)}</li></ul>
<p>${link('iso-19650','it/iso-19650',tr('What ISO 19650 says, in plain words','Che cosa dice la ISO 19650, in parole semplici'))}</p></div>

<div class="card note"><h2>${tr('Before you pay','Prima di pagare')}</h2><ul class="facts">
<li>${tr(`Not every job needs one: ${J.n} of ${J.of} Italian BIM adverts in our small sample name a BIM certificate. ${link('bim-jobs-italy','it/lavoro-bim','See the counts')}`,`Non serve per ogni lavoro: nel nostro piccolo campione, ${J.n} annunci BIM italiani su ${J.of} citano una certificazione BIM. ${link('bim-jobs-italy','it/lavoro-bim','Vedi i conteggi')}`)}</li>
<li>${tr('A certificate does not replace a project you can explain, or the conversation with a client.','Una certificazione non sostituisce un progetto che sai spiegare, né il dialogo con un cliente.')}</li>
<li>${tr(`Check that the body is in the ${src('acc','Accredia database')} for the exact role you want.`,`Controlla che l’ente sia nella ${src('acc','banca dati di Accredia')} per il ruolo che vuoi.`)}</li></ul>
<p><a class="cta" href="../">${tr('Make my learning plan','Crea il mio piano di studio')}</a></p></div>

<div class="card"><details><summary>${tr('Sources','Fonti')}</summary><ul class="src">${Object.values(S).map(([n, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul><p class="small muted">${tr('The advice is the author’s judgement. Years of experience follow the NQA Italia rules; other bodies can differ.','Il consiglio è una valutazione dell’autrice. Gli anni di esperienza seguono le regole di NQA Italia; altri enti possono differire.')}</p></details></div>
<script>(function(){var c=document.getElementById('quiz'),a=document.getElementById('ans');c.hidden=false;function v(n){var e=c.querySelector('input[name='+n+']:checked');return e&&e.value}function t(k){return c.querySelector('template[data-a='+k+']').innerHTML}c.addEventListener('change',function(){var y=v('y'),e=v('e'),i=v('i');if(!y||!e||!i)return;a.innerHTML=(e==='yes'?t('named'):'')+t(y)+(i==='no'&&y!=='low'?t('noit'):'')})})()</script>`;
  const desc = tr('UNI 11337-7, ISO 19650, buildingSMART or Autodesk? Three questions, a comparison of cost, language and requirements, and where to start in Italy.',
    'UNI 11337-7, ISO 19650, buildingSMART o Autodesk? Tre domande, un confronto su costi, lingua e requisiti, e da dove partire in Italia.');
  return shell({lang, page, title: h1 + ' | Bivio BIM', desc, h1, lead: esc(lead), body, planCard: false, modified: changed(page[lang], JSON.stringify([h1, lead, body]))});
}
module.exports = {certificatePage};
