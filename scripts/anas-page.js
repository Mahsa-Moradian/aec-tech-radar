'use strict';
// The example page: how a large public client asks for BIM, from Anas's public documents (English and Italian). Used by build-pages.js.
// Only public sources, never anything from the author's or anyone's work. No Anas logo or pictures. Keep the line that says Anas did not write or approve the page.
// The policy was read as quoted extracts from a stored copy (the Anas site refused direct reading on READ); compare it with the PDF when the page is next reviewed.
const READ = '2026-12-25';
const S = {
  pol: ['Anas: Policy per la Gestione Informativa delle Infrastrutture Stradali (extract, approved 17 December 2024)', 'https://www.stradeanas.it/sites/default/files/pdf/Estratto_Policy_per_la_Gestione_Informativa_delle_Infrastrutture_Stradali.pdf'],
  pap: ['Potestà, Lepori, Mannella: paper on the Anas monitoring programme and the San Francesco viaduct (FrancoAngeli, 2024)', 'https://series.francoangeli.it/index.php/oa/catalog/download/1180/1091/6606?inline=1'],
  mem: ['Anas: memo to the Chamber of Deputies on public contracts', 'https://documenti.camera.it/leg19/documentiAcquisiti/COM59/Audizioni/leg19.com59.Audizioni.Memoria.PUBBLICO.ideGes.95825.17-07-2026-12-17-13.145.pdf']
};
const CSS = `
ol.steps{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:14px;counter-reset:s}ol.steps>li{counter-increment:s;padding-left:44px;position:relative}
ol.steps>li::before{content:counter(s);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--accent);color:var(--on);display:grid;place-items:center;font-weight:600}`;

function anasPage({page, lang, l, shell, changed, esc}){
  const {tr} = l, up = lang === 'it' ? '../../' : '../';
  const link = (en, it, text) => `<a href="${up}${lang === 'it' ? it : en}/">${text}</a>`;
  const src = (k, text) => `<a href="${esc(S[k][1])}" rel="noopener">${text}</a>`;
  const step = (b, t) => `<li><b>${b}</b> ${t}</li>`;
  const h1 = tr('How a large client asks for BIM: the Anas example', 'Come un grande committente chiede il BIM: l’esempio di Anas');
  const lead = tr('Anas manages about 32,000 km of Italian roads. Its public documents show what happens to information from the tender to the finished road.',
    'Anas gestisce circa 32.000 km di strade italiane. I suoi documenti pubblici mostrano che cosa succede alle informazioni, dalla gara all’opera finita.');
  const body = `
<style>${CSS}</style>
<div class="card note"><p>${tr('Written by Bivio BIM from public documents only. Anas did not write, review or approve this page. The documents say how the work should be done, not how every project really goes.','Scritto da Bivio BIM solo con documenti pubblici. Anas non ha scritto, rivisto o approvato questa pagina. I documenti dicono come si dovrebbe lavorare, non come va davvero ogni commessa.')}</p></div>

<div class="card"><h2>${tr('A contract in five steps','Un appalto in cinque passi')}</h2>
<p>${tr(`From the ${src('pol','Anas information management policy')}, approved in December 2024:`,`Dalla ${src('pol','policy di Anas per la gestione informativa')}, approvata a dicembre 2024:`)}</p>
<ol class="steps">
${step(tr('Ask.','Chiedere.'), tr('Anas writes the information it needs in the capitolato informativo. Each bidder answers with an information management offer (oGI).','Anas scrive nel capitolato informativo le informazioni che le servono. Ogni concorrente risponde con un’offerta di gestione informativa (oGI).'))}
${step(tr('Plan.','Pianificare.'), tr('The winner writes the information management plan (pGI). It must be approved before the work starts.','Chi vince scrive il piano di gestione informativa (pGI). Va approvato prima di iniziare.'))}
${step(tr('Share.','Condividere.'), tr(`All information is exchanged in the project folder of the ${link('cde-acdat','it/acdat-cde','CDE (ACDat)')}, in four states: in progress, shared, published, archived.`,`Tutte le informazioni passano dalla cartella di commessa dell’${link('cde-acdat','it/acdat-cde','ACDat')}, in quattro stati: in lavorazione, in condivisione, in pubblicazione, archivio.`))}
${step(tr('Check.','Controllare.'), tr('Models pass coordination and verification levels, defined in the capitolato of each contract.','I modelli passano livelli di coordinamento e di verifica, definiti nel capitolato di ogni appalto.'))}
${step(tr('Keep.','Conservare.'), tr('Final models are archived, then moved to the platform Anas uses to manage its roads.','I modelli finali sono archiviati e poi integrati nella piattaforma con cui Anas gestisce le sue strade.'))}
</ol>
<p style="margin-top:16px">${tr('On the client’s side, the policy asks for four roles: BIM manager, CDE manager, BIM coordinator and BIM specialist.','Dal lato del committente, la policy chiede quattro figure: BIM manager, CDE manager, BIM coordinator e BIM specialist.')}</p></div>

<div class="card"><h2>${tr('One real case: a viaduct that already exists','Un caso reale: un viadotto che esiste già')}</h2>
<p>${tr(`A ${src('pap','2024 paper')} by a university researcher and two Anas authors follows the San Francesco viaduct, about 500 m long with eleven spans:`,`Un ${src('pap','articolo del 2024')}, di una ricercatrice universitaria e due autori di Anas, segue il viadotto San Francesco, lungo circa 500 m e con undici campate:`)}</p>
<ul class="facts">
<li>${tr('In September 2023 a team of three scanned it with a laser scanner, above and below the deck.','A settembre 2023 una squadra di tre persone lo ha rilevato con il laser scanner, sopra e sotto l’impalcato.')}</li>
<li>${tr('Old projects and inspection records were collected in the CDE and linked to the model.','Vecchi progetti e schede di ispezione sono stati raccolti nell’ACDat e collegati al modello.')}</li>
<li>${tr('The parts were modelled on the point cloud, then joined in a federated model, saved in native format and in IFC.','Le parti sono state modellate sulla nuvola di punti e unite in un modello federato, salvato in formato nativo e in IFC.')}</li></ul>
<p><b>${tr('The difficulty:','La difficoltà:')}</b> ${tr('foundations and bearings could not be scanned. They were modelled from archive documents, and every element carries a value that says how reliable it is.','fondazioni e apparecchi di appoggio non si potevano rilevare. Sono stati modellati dai documenti d’archivio, e ogni elemento ha un valore che dice quanto è affidabile.')}</p></div>

<div class="card"><h2>${tr('What you can learn from it','Che cosa puoi imparare')}</h2><ul class="facts">
<li>${tr('Know who writes what: the client writes the capitolato, the bidder the oGI, the winner the pGI.','Sapere chi scrive che cosa: il committente il capitolato, il concorrente l’oGI, chi vince il pGI.')}</li>
<li>${tr('Know the state of a file before you use it.','Conoscere lo stato di un file prima di usarlo.')}</li>
<li>${tr('Check a model against what the client asked, not only for clashes.','Controllare un modello rispetto a ciò che il committente ha chiesto, non solo per le interferenze.')}</li>
<li>${tr('Say clearly what you measured and what you took from a document.','Dire chiaramente che cosa hai misurato e che cosa hai preso da un documento.')}</li></ul>
<p>${tr('<b>Try it:</b> model one room or a small bridge you can measure. Give each element a note: measured, from a document, or assumed.','<b>Prova:</b> modella una stanza o un piccolo ponte che puoi misurare. A ogni elemento aggiungi una nota: misurato, da documento o ipotizzato.')}</p>
<p><a class="cta" href="../#start?r=cde.junior">${tr('CDE manager plan','Piano da CDE manager')}</a></p></div>

<div class="card"><h2>${tr('Sources and limits','Fonti e limiti')}</h2><ul class="src">${Object.values(S).map(([n, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul>
<p class="small muted">${tr(`Read on ${l.date(READ)}. The policy is a public extract, not the full document; we read it and the memo from stored copies. Not verified: whether these steps saved time or money. The lessons and the exercise are the author’s advice.`,`Letto il ${l.date(READ)}. La policy è un estratto pubblico, non il documento completo; policy e memoria sono state lette da copie salvate. Non verificato: se questi passi hanno fatto risparmiare tempo o denaro. Le lezioni e l’esercizio sono consigli dell’autrice.`)}</p></div>`;
  const desc = tr('How Anas, a large Italian public client, asks for BIM: oGI, pGI, CDE, model checks and a real viaduct, from public documents.',
    'Come Anas, grande committente pubblico, chiede il BIM: oGI, pGI, ACDat, controlli dei modelli e un viadotto reale, da documenti pubblici.');
  return shell({lang, page, title: h1 + ' | Bivio BIM', desc, h1, lead: esc(lead), body, planCard: false, modified: changed(page[lang], JSON.stringify([h1, lead, body]))});
}
module.exports = {anasPage};
