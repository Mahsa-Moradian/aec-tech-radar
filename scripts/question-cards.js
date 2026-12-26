'use strict';
// Short answers to questions people get stuck on, shown inside the topic guides (English and Italian). Used by build-pages.js.
// cde: what each Autodesk Forma product and folder permission lets you do. iso19650: how it differs from UNI 11337 and which to learn first.
// Autodesk changes names and packages often: read the sources again at each review and update CHECKED.
const CHECKED = '2026-12-25';
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform';   // the same form as in the footer of the home page
const S = {
  names: 'https://www.autodesk.com/blogs/construction/autodesk-construction-cloud-is-now-forma/',
  ess: 'https://www.autodesk.com/eu/products/forma-data-management/overview',
  diff: 'https://help.autodesk.com/view/DOCS/ENU/?guid=FDM_FDME_Comparison',
  types: 'https://www.autodesk.com/blogs/construction/what-autodesk-model-management-subscription-type-is-best-for-me/',
  aec: 'https://www.autodesk.com/collections/architecture-engineering-construction/included-software',
  perm: 'https://aps.autodesk.com/blog/folder-permission-api-forma-and-bim-360-released',
  uni0: 'https://www.lavoripubblici.it/documenti2024/lvpb1/guida-serie-uni-11337-bim.pdf',
  law: 'https://serviziocontrattipubblici.it/media/hnxnnlxj/allegato-i9.pdf'
};
const CSS = `<style>table.t{margin:10px 0}@media(max-width:700px){table.t thead{display:none}table.t,table.t tbody,table.t tr,table.t td{display:block}table.t tr{border-top:1px solid var(--line);padding:10px 0}table.t td{border:0;padding:3px 0}table.t td[data-h]::before{content:attr(data-h) ": ";font-weight:600}}</style>`;

// id: topic id. Returns '' for topics without a question.
function questionCard({id, lang, l, esc}){
  const {tr} = l, up = lang === 'it' ? '../../' : '../';
  const page = (en, it, text) => `<a href="${up}${lang === 'it' ? it : en}">${text}</a>`;
  const src = (k, text) => `<a href="${esc(S[k])}" rel="noopener">${text}</a>`;
  const table = (heads, rows) => `<table class="t"><thead><tr>${heads.map(h => h ? `<th>${h}</th>` : '<td></td>').join('')}</tr></thead><tbody>${rows.map(([a, ...r]) => `<tr><td><b>${a}</b></td>${r.map((c, i) => `<td data-h="${heads[i + 1]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const ask = `<p class="small">${tr(`Stuck on something else? <a href="${FORM}" rel="noopener">Send your question</a>.`,`Hai un altro dubbio? <a href="${FORM}" rel="noopener">Manda la tua domanda</a>.`)}</p>`;

  if (id === 'cde') return `${CSS}
<div class="card" id="forma"><h2>${tr('Autodesk Forma (ACC): why can’t I see the clashes?','Autodesk Forma (ACC): perché non vedo le interferenze?')}</h2>
<p>${tr(`Two things decide what you can do: the product your company pays for, and the permission the project administrator gives you. In March 2026 ${src('names','Autodesk Construction Cloud (ACC) became Autodesk Forma')}, so you will meet both names.`,`Quello che puoi fare dipende da due cose: il prodotto che paga la tua azienda e il permesso che ti dà l’amministratore del progetto. A marzo 2026 ${src('names','Autodesk Construction Cloud (ACC) è diventato Autodesk Forma')}, quindi troverai entrambi i nomi.`)}</p>
<h3>${tr('1. The product','1. Il prodotto')}</h3>
${table([tr('Product','Prodotto'), tr('What you can do','Che cosa puoi fare'), tr('Clashes','Interferenze')], [
  ['Forma Data Management Essentials', tr(`Store and open files, add markups and issues. ${src('ess','Comes with')} a single Revit, AutoCAD or Civil 3D subscription`,`Archiviare e aprire file, aggiungere annotazioni e issue. ${src('ess','È incluso')} nell’abbonamento singolo a Revit, AutoCAD o Civil 3D`), 'No'],
  [tr('Forma Data Management<br>(was Autodesk Docs)','Forma Data Management<br>(prima Autodesk Docs)'), tr(`The same, plus ${src('diff','reviews and transmittals')}. Part of the ${src('aec','AEC Collection')}`,`Le stesse cose, più ${src('diff','revisioni e trasmissioni')}. Fa parte della ${src('aec','AEC Collection')}`), 'No'],
  [tr('Forma Design Collaboration<br>(was BIM Collaborate Pro)','Forma Design Collaboration<br>(prima BIM Collaborate Pro)'), tr(`All of the above, plus ${src('types','working together in one Revit model in the cloud')}`,`Tutto quanto sopra, più ${src('types','il lavoro in team sullo stesso modello Revit nel cloud')}`), tr('Yes, in the browser, with Model Coordination','Sì, nel browser, con Model Coordination')],
  ['Navisworks Manage', tr(`Join and check models on your computer; ${src('types','Autodesk lists')} Model Coordination with it too`,`Unire e controllare i modelli sul computer; ${src('types','Autodesk indica')} anche Model Coordination`), tr('Yes, on the computer and in the browser','Sì, sul computer e nel browser')]
])}
<h3>${tr('2. The folder permission','2. Il permesso sulla cartella')}</h3>
<p>${tr(`There are ${src('perm','six levels')}, and each one adds something to the one before: view, download, publish markups, upload, edit, manage. Two colleagues with the same product can therefore see different buttons.`,`I ${src('perm','livelli sono sei')} e ognuno aggiunge qualcosa al precedente: vedere, scaricare, pubblicare annotazioni, caricare, modificare, gestire. Per questo due colleghi con lo stesso prodotto possono vedere pulsanti diversi.`)}</p>
<p><b>${tr('What to ask the project administrator:','Che cosa chiedere all’amministratore del progetto:')}</b> ${tr('“Which Forma product is assigned to me, what is my permission on this folder, and do I have access to Model Coordination?”','«Quale prodotto Forma mi è assegnato, che permesso ho su questa cartella e ho accesso a Model Coordination?»')}</p>
<p class="small muted">${tr(`Read on Autodesk’s pages on ${l.date(CHECKED)}, not tested in the software. Names and packages change often.`,`Dalle pagine Autodesk lette il ${l.date(CHECKED)}, senza prova nel software. Nomi e pacchetti cambiano spesso.`)}</p>
${ask}</div>`;

  if (id === 'iso19650') return `${CSS}
<div class="card" id="iso-uni"><h2>${tr('ISO 19650 or UNI 11337: what is the difference?','ISO 19650 o UNI 11337: che differenza c’è?')}</h2>
<p>${tr('They are not rivals. ISO 19650 gives the international method; UNI 11337 adds the Italian words, documents and job roles.','Non sono in concorrenza. La ISO 19650 dà il metodo internazionale; la UNI 11337 aggiunge parole, documenti e ruoli italiani.')}</p>
${table(['', 'ISO 19650', 'UNI 11337'], [
  [tr('Where','Dove'), tr('International; in Italy it is called UNI EN ISO 19650','Internazionale; in Italia si chiama UNI EN ISO 19650'), tr('Italy','Italia')],
  [tr('What the client asks for','Che cosa chiede il committente'), 'EIR', 'Capitolato informativo'],
  [tr('Plan sent with the offer','Piano inviato con l’offerta'), 'Pre-appointment BEP', 'Offerta di gestione informativa (oGI)'],
  [tr('Plan for doing the work','Piano per svolgere il lavoro'), 'BEP', 'Piano di gestione informativa (pGI)'],
  [tr('Shared place for files','Luogo condiviso per i file'), 'CDE', 'ACDat'],
  [tr('How much detail','Quanto dettaglio'), tr('Level of information need','Livello di fabbisogno informativo'), tr('LOD scale (Part 4)','Scala dei LOD (parte 4)')],
  [tr('People','Persone'), tr('The parties and teams in a project, not job profiles','Le parti e i team di un progetto, non i profili professionali'), tr('Four job roles that can be certified (Part 7)','Quattro ruoli che si possono certificare (parte 7)')],
  [tr('Italian public works','Lavori pubblici in Italia'), tr(`${src('law','Applies')} when BIM is used`,`${src('law','Si applica')} quando si usa il BIM`), tr('A useful reference','Un riferimento utile')]
])}
<h3>${tr('Which one first?','Quale studiare prima?')}</h3>
<p>${tr(`<b>ISO 19650 first, for the ideas:</b> who asks for information, who delivers it, and how it is approved. Then learn the Italian names in ${page('uni-11337/','it/uni-11337/','UNI 11337')}. Start with UNI only if a job, a tender or an exam names it.`,`<b>Prima la ISO 19650, per i concetti:</b> chi chiede le informazioni, chi le consegna e come si approvano. Poi impara i nomi italiani nella ${page('uni-11337/','it/uni-11337/','UNI 11337')}. Parti dalla UNI solo se la chiede un lavoro, una gara o un esame.`)}</p>
<p>${tr(`Learning a standard and paying for a certificate are two different steps: ${page('which-bim-certificate/','it/quale-certificazione-bim/','which certificate is right for you?')}`,`Studiare una norma e pagare una certificazione sono due passi diversi: ${page('which-bim-certificate/','it/quale-certificazione-bim/','quale certificazione fa per te?')}`)}</p>
<p class="small muted">${tr(`Italian names from ${src('uni0','UNI’s own guide to the series (2024)')}, which also calls the level of information need the natural evolution of LOD. The order is the author’s advice.`,`Nomi italiani dalla ${src('uni0','guida di UNI alla serie (2024)')}, che definisce anche il livello di fabbisogno informativo «la naturale evoluzione del LOD». L’ordine di studio è un consiglio dell’autrice.`)}</p>
${ask}</div>`;

  if (id === 'uni11337') return `
<div class="card"><p><b>${tr('ISO 19650 or UNI 11337?','ISO 19650 o UNI 11337?')}</b> ${page('iso-19650/#iso-uni','it/iso-19650/#iso-uni', tr('See the difference and which to learn first','Vedi la differenza e quale studiare prima'))}</p></div>`;
  return '';
}
module.exports = {questionCard};
