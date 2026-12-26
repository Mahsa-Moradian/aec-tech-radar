'use strict';
// The page "Which BIM certificate is right for you?" (English and Italian). Used by build-pages.js.
// The answer comes from three questions, in the visitor's browser; nothing is saved or sent. Without JavaScript the table and the steps say the same.
// Years of experience: one certification body's rules (NQA Italia, RP01 rev. 15), the same as CERT_REQ in app.js. The draft of the new UNI 11337-7 is not in force.
// Fees and languages were read on CHECKED: read them again at each review. The jobs number comes from jobs.json.
const CHECKED = '2026-12-25';   // the comparison table
const S = {
  acc: ['Accredia: certification of BIM professionals', 'https://www.accredia.it/servizio-accreditato/professionisti-bim/'],
  nqa: ['NQA Italia: exam rules for the UNI 11337-7 roles (RP01 rev. 15)', 'https://www.nqa.com/getmedia/9758cd0b-fcbb-49ac-b500-bb25cd7d578b/RP01_REGOL-TECNICO-certificazione-persone-BIM-rev-15.pdf'],
  gce: ['GCERTI: BIM fees', 'https://www.certificazioneprofessionistibim.it/tariffario/'],
  bre: ['BRE: ISO 19650 certification for individuals', 'https://bregroup.com/services/standards/information-management/iso-19650-individuals'],
  bsp: ['buildingSMART: professional certification programme', 'https://education.buildingsmart.org/our-program/'],
  ent: ['IBIMI: buildingSMART Entry Level badge', 'https://www.ibimi.it/certificazione/badge-entry-level/'],
  bs1: ['BSI: ISO 19650 Part 1 Fundamentals, on demand', 'https://www.bsigroup.com/en-GB/training-courses/bim-iso-19650-part-1-fundamentals-on-demand-training-course/'],
  pla: ['Plannerly: ISO 19650 Expert', 'https://plannerly.com/courses/expert/'],
  acp: ['Autodesk: Certified Professional in Revit for Electrical Design', 'https://www.autodesk.com/certification/all-certifications/revit-electrical-design-professional'],
  rev: ['Edilportale, 17 November 2026: draft of the new UNI 11337-7', 'https://www.edilportale.com/news/2026/11/bim-news/uni-11337-7-le-nuove-figure-bim-in-inchiesta-pubblica_112765_75.html']
};
const CSS = `
.kind{display:inline-block;margin:6px 6px 0 0;padding:2px 9px;border:1px solid var(--line);border-radius:10px;font-size:13px;font-weight:600;color:var(--soft)}.kind.person{border-color:var(--accent);color:var(--accent)}.kind+br{display:none}
.q{border:0;padding:0;margin:14px 0 0}.q legend{font-weight:600;padding:0;margin-bottom:6px}.q label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin:6px 0;cursor:pointer}.q input{margin:5px 0 0;accent-color:var(--accent);flex:none}.q label:has(input:checked){border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
#ans{border-left:4px solid var(--accent);padding:4px 0 4px 14px;margin-top:18px}#ans h3{font-size:20px;margin:0 0 6px}#ans p+h3{margin-top:18px}#ans p{margin:6px 0}
@media(max-width:700px){table.t thead{display:none}table.t,table.t tbody,table.t tr,table.t td{display:block}table.t tr{border-top:1px solid var(--line);padding:10px 0}table.t td{border:0;padding:3px 0}table.t td[data-h]::before{content:attr(data-h) ": ";font-weight:600}}`;

function certificatePage({page, lang, l, jobs, fees, problems, shell, changed, esc}){
  const {tr} = l, up = lang === 'it' ? '../../' : '../';
  const link = (en, it, text) => `<a href="${up}${lang === 'it' ? it : en}/">${text}</a>`;
  const src = (k, text) => `<a href="${esc(S[k][1])}" rel="noopener">${text}</a>`;
  const DETAIL = fees.checked, eur = n => lang === 'it' ? String(n).replace(/(\d)(\d{3})$/, '$1.$2') + ' €' : '€' + n.toLocaleString('en-US'); // certFees in radar.json
  const J = jobs.skills.find(x => x.id === 'certificate'); if (!J) problems.push('certificate page: certificate is not in jobs.json');
  const h1 = tr('Which BIM certificate is right for you?', 'Quale certificazione BIM fa per te?');
  const lead = tr('UNI, ISO 19650, buildingSMART, Autodesk: they prove different things. Answer three questions and see where to start in Italy.',
    'UNI, ISO 19650, buildingSMART, Autodesk: dimostrano cose diverse. Rispondi a tre domande e vedi da dove partire in Italia.');
  const q = (name, legend, opts) => `<fieldset class="q"><legend>${legend}</legend>${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"><span>${t}</span></label>`).join('')}</fieldset>`;
  const H = [tr('What it shows','Che cosa dimostra'), tr('Exam language','Lingua dell’esame'), tr('Cost','Costo')];
  // what kind of proof each one is, before the details
  const kind = (person, t) => `<br><span class="kind${person ? ' person' : ''}">${t}</span>`;
  const PERSON = tr('Certifies you as a person','Certifica la persona');
  const row = (n, k, a, b, c) => `<tr><td><b>${n}</b>${k}</td><td data-h="${H[0]}">${a}</td><td data-h="${H[1]}">${b}</td><td data-h="${H[2]}">${c}</td></tr>`;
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
${row('<a href="#uni">UNI 11337-7</a>', kind(1, PERSON), tr('That you can do one BIM role in Italy','Che sai svolgere un ruolo BIM in Italia'), tr('Not stated on the pages we read','Non indicata nelle pagine lette'), tr('From about €450 to €1,000, then a yearly fee','Da circa 450 a 1.000 €, poi una quota annuale'))}
${row('<a href="#iso">ISO 19650</a>', kind(0, tr('Usually proof of a finished course','Di solito attesta un corso concluso')), tr('That you know how information is managed in a project','Che sai come si gestiscono le informazioni in una commessa'), tr('BRE and BSI pages are in English','Le pagine di BRE e BSI sono in inglese'), tr('Free to £799 for a course; ask for the price of a certification','Da gratis a 799 £ per un corso; per una certificazione chiedi il prezzo'))}
${row('buildingSMART', kind(1, tr('Foundation: certifies you as a person','Foundation: certifica la persona')) + kind(0, tr('Entry Level: a badge','Entry Level: un badge')), tr('That you know the basics of openBIM, such as IFC. Foundation is a personal certificate; Entry Level is a free badge','Che conosci le basi dell’openBIM, come l’IFC. Foundation è una certificazione della persona; Entry Level è un badge gratuito'), tr(`Entry: Italian, English and others. Foundation: ask the course provider (${src('bsp','source')})`,`Entry: italiano, inglese e altre. Foundation: chiedi a chi tiene il corso (${src('bsp','fonte')})`), tr('Entry: free. Foundation: €125 for the exam, plus the course','Entry: gratuito. Foundation: 125 € per l’esame, più il corso'))}
${row('Autodesk (Revit)', kind(1, tr('The software maker’s certificate, in your name','Certificato del produttore, a tuo nome')), tr('That you use the software well. Valid 3 years','Che usi bene il software. Vale 3 anni'), tr(`English only (${src('acp','source')})`,`Solo inglese (${src('acp','fonte')})`), tr('$200 list price','200 $ di listino'))}
</tbody></table>
<p class="small muted">${tr(`Fees and languages read on ${l.date(CHECKED)}; they can change.`,`Costi e lingue letti il ${l.date(CHECKED)}; possono cambiare.`)}</p></div>

<div class="card" id="uni"><h2>UNI 11337-7</h2>
<ul class="facts">
<li><b>${tr('What you get:','Che cosa ottieni:')}</b> ${tr(`a certificate in your name for one BIM role, valid 5 years, from a body accredited by ${src('acc','Accredia')}.`,`una certificazione a tuo nome per un ruolo BIM, valida 5 anni, da un ente accreditato da ${src('acc','Accredia')}.`)}</li>
<li><b>${tr('Good for:','Utile per:')}</b> ${tr('showing an Italian employer that an outside body has tested you. It is voluntary, and you need work experience first.','mostrare a un’azienda italiana che un ente esterno ti ha esaminato. È volontaria e prima serve esperienza di lavoro.')}</li>
<li><b>${tr('Cost:','Costo:')}</b> ${tr(`at ${src('gce','GCERTI')}, ${eur(fees.spec[0])} for BIM Specialist, ${eur(fees.coord[0])} for Coordinator, ${eur(fees.mgr[0])} for Manager and ${eur(fees.cde[0])} for CDE Manager, then €${fees.spec[1]}–${fees.cde[1]} a year. VAT is extra (read on ${l.date(DETAIL)}) and other bodies differ: ask for two quotes.`,`da ${src('gce','GCERTI')}, ${eur(fees.spec[0])} per BIM Specialist, ${eur(fees.coord[0])} per Coordinator, ${eur(fees.mgr[0])} per Manager e ${eur(fees.cde[0])} per CDE Manager, poi ${fees.spec[1]}–${fees.cde[1]} € all’anno. IVA esclusa (tariffe lette il ${l.date(DETAIL)}); altri enti hanno tariffe diverse: chiedi due preventivi.`)}</li>
<li><b>${tr('Exam:','Esame:')}</b> ${tr(`30 written questions, a case study and an oral (${src('nqa','NQA Italia rules')}).`,`30 domande scritte, un caso di studio e un orale (${src('nqa','regole di NQA Italia')}).`)}</li>
<li><b>${tr('The rules are changing.','Le regole stanno cambiando.')}</b> ${tr(`A ${src('rev','draft')} asks for more experience. It is not in force: ask which rules apply on your exam date.`,`Una ${src('rev','bozza')} chiede più esperienza. Non è in vigore: chiedi quali regole valgono alla data del tuo esame.`)}</li></ul>
<p>${link('uni-11337','it/uni-11337',tr('More on UNI 11337','Altro sulla UNI 11337'))}</p></div>

<div class="card" id="iso"><h2>ISO 19650</h2>
<ul class="facts">
<li><b>${tr('What you get:','Che cosa ottieni:')}</b> ${tr(`usually proof that you finished a course. Only a few bodies, such as ${src('bre','BRE')}, certify you as a person.`,`di solito un attestato che hai finito un corso. Solo pochi enti, come ${src('bre','BRE')}, certificano la persona.`)}</li>
<li><b>${tr('Good for:','Utile per:')}</b> ${tr('coordinating, managing or working with international teams. For a role in Italy, UNI is the closer proof.','coordinare, gestire o lavorare con team internazionali. Per un ruolo in Italia, la prova più vicina è la UNI.')}</li>
<li><b>${tr('Cost:','Costo:')}</b> ${tr(`start free with ${src('pla','ISO 19650 Expert by Plannerly')}. ${src('bs1','BSI Part 1 Fundamentals')} is £799 plus VAT (seen in November 2026). BRE gives its price on request.`,`parti gratis con ${src('pla','ISO 19650 Expert di Plannerly')}, in inglese. ${src('bs1','BSI Parte 1 Fundamentals')} costa 799 £ più IVA (visto a novembre 2026). BRE dà il prezzo su richiesta.`)}</li></ul>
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
