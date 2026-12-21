{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https:\/\//.test(u) ? u : '#';

const ROLES = {
  'mod-arc':{label:'BIM modeler – Architecture',w:'arc',next:'spec'},
  'mod-str':{label:'BIM modeler – Structure',w:'str',next:'spec'},
  'mod-mep':{label:'BIM modeler – MEP',w:'mep',next:'spec'},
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
const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const VICON = {'Learn now':'now','Learn later':'later','Watch':'watch','Ignore':'ignore'};
const CICON = {'Standards & methods':'std','Regulation':'reg','openBIM':'open','Data management':'data','Data & analytics':'chart','Automation & coding':'code','Cloud data platforms':'cloud','AI & digital twins':'ai'};
const verdict = s => s >= 18 ? 'Learn now' : s >= 13 ? 'Learn later' : s >= 7 ? 'Watch' : 'Ignore';
const colorOf = v => 'var(' + VERDICTS.find(x => x[0] === v)[1] + ')';
// ---- language ----
let LANG = 'en';
const tr = (en, it) => LANG === 'it' ? it : en;
const VL = v => tr(v, {'Learn now':'Da imparare ora','Learn later':'Più avanti','Watch':'Da seguire','Ignore':'Da ignorare'}[v]);
const RL = r => LANG === 'it' ? ({'mod-arc':'Modellatore BIM – Architettura','mod-str':'Modellatore BIM – Strutture','mod-mep':'Modellatore BIM – Impianti (MEP)'}[r] || ROLES[r].label) : ROLES[r].label;
const CAT_IT = {'Standards & methods':'Standard e metodi','Regulation':'Normativa','openBIM':'openBIM','Data management':'Gestione dei dati','Data & analytics':'Dati e analisi','Automation & coding':'Automazione e codice','Cloud data platforms':'Piattaforme dati cloud','AI & digital twins':'AI e digital twin'};
const SHORT_IT = {'Standards & methods':'Standard','Regulation':'Normativa','openBIM':'openBIM','Data management':'Gestione dati','Data & analytics':'Analisi','Automation & coding':'Automazione','Cloud data platforms':'Cloud','AI & digital twins':'AI'};
const CATL = c => tr(c, CAT_IT[c] || c);
const EFFL = e => tr(e, {Low:'basso', Medium:'medio', High:'alto'}[e] || e);
const MATL = m => tr(m, {Standard:'Norma', Established:'Consolidato', Emerging:'Emergente', Experimental:'Sperimentale'}[m] || m);
const EVL = e => tr(e, {Strong:'forti', Medium:'medie', Weak:'deboli'}[e] || e);
const COST = c => LANG === 'it' && c === 'Free' ? 'Gratuito' : c;
const IT_STATIC = {".tabs a[data-v=start]": "Inizia qui", ".tabs a[data-v=plan]": "Il mio piano", ".tabs a[data-v=new]": "Novità", ".tabs a[data-v=ref]": "Approfondimenti", "#v-start .lead": "Un assistente gratuito per le tue scelte di formazione nel BIM: cosa vale la pena imparare adesso, in quale ordine e quali nuovi strumenti possono sostituire i vecchi metodi. Con un metodo di punteggio trasparente, fonti verificate e una revisione ogni due settimane per il mercato italiano. <span class=\"small\">Le schede di dettaglio (stato, fonti, strumenti e corsi) sono in inglese.</span>", "#v-start .howto h2": "Come usare il sito", "#v-start .steps li:nth-child(1)": "<svg class=\"ic sic\" aria-hidden=\"true\"><use href=\"#i-user\"/></svg><b>Raccontaci di te</b><p>Scegli ruolo, livello e obiettivo nel modulo. Tutto il resto del sito si adatta a queste scelte, che restano salvate solo in questo browser.</p>", "#v-start .steps li:nth-child(2)": "<svg class=\"ic sic\" aria-hidden=\"true\"><use href=\"#i-map\"/></svg><b>Leggi il tuo piano</b><p><i>Il mio piano</i> mostra il riepilogo, il radar delle competenze, una roadmap di 9 mesi e i <strong class=\"hl\">corsi scelti per le tue competenze</strong> (gratuiti e a pagamento, prima i più votati).</p><a href=\"#plan\">Apri Il mio piano</a><a href=\"#plan/courses\">Vedi i tuoi corsi</a>", "#v-start .steps li:nth-child(3)": "<svg class=\"ic sic\" aria-hidden=\"true\"><use href=\"#i-refresh\"/></svg><b>Torna ogni due settimane</b><p><i>Novità</i> elenca nuovi strumenti e plugin per la tua disciplina e cosa è cambiato nell’ultima revisione.</p><a href=\"#new\">Apri Novità</a>", "#v-start .steps li:nth-child(4)": "<svg class=\"ic sic\" aria-hidden=\"true\"><use href=\"#i-std\"/></svg><b>Controlla i dettagli</b><p><i>Approfondimenti</i> contiene ogni competenza con punteggio e fonti, il contesto italiano e il metodo di calcolo.</p><a href=\"#ref\">Apri Approfondimenti</a>", "#v-start .startgrid > div:first-child h2": "1 · Raccontaci di te", "#l-role": "Il tuo ruolo", "#l-level": "Il tuo livello", "#l-goal": "Il tuo obiettivo", "#role option[value=mod-arc]": "Modellatore BIM – Architettura", "#role option[value=mod-str]": "Modellatore BIM – Strutture", "#role option[value=mod-mep]": "Modellatore BIM – Impianti (MEP)", "#level option[value=junior]": "Junior (0–2 anni)", "#level option[value=mid]": "Intermedio (3–6 anni)", "#level option[value=senior]": "Senior (7+ anni)", "#goal option[value=grow]": "Rafforzarmi nel ruolo attuale", "#goal option[value=next]": "Passare al ruolo successivo", "#goal option[value=cert]": "Ottenere una certificazione UNI 11337", "#goal option[value=data]": "Orientarmi verso dati BIM e automazione", "#pick p.full": "Mercato: <b>Italia</b>. Norme, certificazioni e domanda di lavoro sono analizzate solo per l’Italia.", "#v-start .startgrid .btn": "2 · Vedi il mio piano", "#v-start .startgrid > div:last-child h2": "Cosa otterrai", "#v-start .startgrid > div:last-child p.small": "Di Mahsa Moradian · ultima revisione <span id=\"lastReview\"></span>. Ogni dato rimanda alla sua fonte; ciò che non è stato possibile verificare è indicato come “non verificato”. I punteggi sono valutazioni, non fatti.", "#v-start .story": "<h2>Perché ho creato questo sito</h2><p>Ciao! Sono Mahsa Moradian e sto costruendo la mia carriera verso il BIM data management in Italia.</p><p>Quando ho iniziato nel settore AEC avevo la continua paura di restare indietro: nuovi strumenti, plugin e norme ogni settimana, e nessuna risposta chiara a “cosa devo imparare adesso?”. Poi, nel lavoro di tutti i giorni, mi sono chiesta spesso come restare aggiornata e svolgere i miei compiti in modo più professionale.</p><p>Questo sito è la guida che avrei voluto avere: gratuita, con fonti e punteggi chiari, per capire cosa vale il tuo tempo in base al tuo ruolo e al tuo obiettivo. Spero che faccia risparmiare tempo anche a te; il tuo feedback è molto gradito.</p><p style=\"margin-top:14px\"><a class=\"btn\" href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">Lascia un feedback (2 minuti)</a></p>", "#v-plan .vhead h2": "Il mio piano", "#v-plan .sub a[data-s=summary]": "Riepilogo", "#v-plan .sub a[data-s=radar]": "Radar delle competenze", "#v-plan .sub a[data-s=roadmap]": "Roadmap di 9 mesi", "#v-plan .sub a[data-s=courses]": "Corsi", "#v-plan [data-sub=summary] .grid2 > div:first-child p.small:not(.muted)": "<a href=\"#plan/roadmap\">Vedi la roadmap</a> · <a href=\"#plan/radar\">Vedi tutto sul radar</a>", "#v-plan [data-sub=summary] .grid2 > div:last-child p.small:not(.muted)": "<a href=\"#new/tools\">Vedi tutti gli strumenti e plugin</a>", "#v-plan .legend": "<span style=\"--c:var(--now)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-now\"/></svg>Da imparare ora (18+)</span><span style=\"--c:var(--later)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-later\"/></svg>Più avanti (13–17)</span><span style=\"--c:var(--watch)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-watch\"/></svg>Da seguire (7–12)</span><span style=\"--c:var(--ignore)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-ignore\"/></svg>Da ignorare (≤6)</span>", "#v-plan [data-sub=radar] p.small": "Più vicino al centro = più utile da imparare ora. Ogni spicchio è una categoria. I numeri ordinano le competenze per punteggio; toccane una per vedere dettagli e fonti.", "#v-plan [data-sub=courses] p.intro": "Corsi per le competenze del radar, dal più votato. Costo e lingua sono quelli mostrati dalla pagina ufficiale alla data del controllo; i prezzi possono cambiare. <b>_</b> significa che non è verificato se un corso sia gratuito o a pagamento.", "#v-plan [data-sub=courses] details.crank": "<summary>Come sono ordinati e controllati i corsi</summary><p>Prima i corsi con almeno 20 valutazioni, dal voto più alto; poi quelli con meno valutazioni; infine quelli la cui pagina non mostra valutazioni (risorse ufficiali, universitarie e gratuite). \"Guarda l’anteprima\" compare solo se la pagina ufficiale mostra un’anteprima gratuita; apre quella pagina e qui non viene incorporato nulla. Le descrizioni dei corsi sono in inglese.</p>", "#v-new .vhead h2": "Novità", "#v-new .sub a[data-s=tools]": "Strumenti e plugin", "#v-new .sub a[data-s=week]": "Ultima revisione", "#v-new [data-sub=tools] p.intro": "Nuove funzioni, plugin e add-in che svolgono un’attività più velocemente o in modo nuovo, per lasciare il vecchio metodo. Ogni scheda indica cosa fa, cosa sostituisce, lo stato e le fonti. <b>_</b> significa che non è verificato se sia gratuito o a pagamento. Le schede sono in inglese.", "#v-ref > .wrap > h2": "Approfondimenti", "#v-ref .sub a[data-s=topics]": "Tutte le competenze", "#v-ref .sub a[data-s=italy]": "Contesto italiano", "#v-ref .sub a[data-s=method]": "Come funzionano i punteggi", "#v-ref .sub a[data-s=about]": "Chi sono e privacy", "#v-ref [data-sub=topics] p.intro": "Ogni competenza, valutata per il tuo ruolo obiettivo (<span id=\"refTarget\"></span>). Aprila per vedere lo stato verificato, il prossimo passo e le fonti (in inglese).", "#v-ref [data-sub=italy] .facts": "<div class=\"fact\"><strong>2 milioni di €</strong>Dal 1° gennaio 2025 il BIM è obbligatorio nei lavori pubblici di importo stimato superiore a questa soglia (D.Lgs. 36/2023 art. 43, come modificato dal D.Lgs. 209/2024). <a href=\"https://www.codiceappalti.it/DLGS_36_2023/Articolo_43__Metodi_e_strumenti_di_gestione_informativa_digitale_delle_costruzioni_/12649\">Fonte</a></div><div class=\"fact\"><strong>638 gare</strong>Procedure di gara BIM nel 2025, per 1.496 milioni di €: il 27% delle gare per servizi di ingegneria e architettura, contro il 13,2% del 2024 (9° rapporto OICE). <a href=\"https://www.lavoripubblici.it/news/gare-bim-2025-report-oice-crescita-digitalizzazione-ia-37838\">Fonte</a></div><div class=\"fact\"><strong>4 ruoli certificabili</strong>La UNI 11337-7 definisce BIM Specialist, BIM Coordinator, BIM Manager e CDE Manager, certificati secondo la UNI/PdR 78:2020. Modellatore e data manager non sono ruoli UNI. <a href=\"https://www.accredia.it/app/uploads/2020/03/Comunicato-Stampa-UNI-Accredia-BIM.-la-certificazione-e-la-valutazione-dei-professionisti-passa-per-la-UNI-PdR-78-03-03-2020.pdf\">Fonte</a></div>", "#v-ref [data-sub=method]": "<div class=\"formula\">Punteggio = 2 × Valore per il ruolo + 2 × Domanda in Italia + Maturità − Impegno</div><div class=\"method\"><p><b>Valore per il ruolo (1–5)</b> Quanto conta la competenza per il ruolo obiettivo. È una valutazione dell’autrice, con un peso per ogni ruolo; i modellatori di architettura, strutture e impianti hanno pesi diversi.</p><p><b>Domanda in Italia (1–5)</b> Evidenze da norme e gare italiane (D.Lgs. 36/2023), ruoli UNI e annunci di lavoro italiani. Con sole evidenze estere il massimo è 3. Stesso valore per ogni ruolo.</p><p><b>Maturità</b> Norma o consolidato +3, emergente +2, sperimentale 0.</p><p><b>Impegno</b> Tempo per arrivare a un livello operativo lavorando a tempo pieno: basso (settimane) 0, medio (1–3 mesi) −1, alto (3+ mesi) −2.</p><p><b>Giudizio</b> Da imparare ora 18+, più avanti 13–17, da seguire 7–12, da ignorare 6 o meno.</p><p><b>Roadmap</b> Ogni fase abbina un metodo o una norma a una competenza pratica. Per i profili junior gli argomenti molto impegnativi non entrano nelle prime due fasi. L’obiettivo determina il ruolo di riferimento.</p><p><b>Strumenti e plugin</b> Inseriti solo se una pagina ufficiale del produttore li conferma. Una data o un prezzo non confermati sono indicati come “non verificato” o <b>_</b>.</p></div><p class=\"small muted\" style=\"max-width:75ch;margin-top:16px\">Scarica tutti i dati: <a href=\"radar.json\">radar.json</a>.</p>", "#v-ref [data-sub=about]": "<div class=\"method\"><div><h3>Chi lo realizza</h3><p>Mahsa Moradian, che sta costruendo la sua carriera verso il BIM data management in Italia. È un progetto indipendente e gratuito: nessun produttore lo sponsorizza, e i link a corsi e strumenti sono link normali, non di affiliazione.</p><h3 style=\"margin-top:18px\">Come è fatto</h3><p>La ricerca è svolta con l’aiuto di un assistente AI. Ogni dato è controllato sulla fonte indicata accanto; ciò che non è stato possibile verificare è indicato come “non verificato”. Punteggi e pesi per ruolo sono valutazioni dell’autrice, secondo il metodo in <a href=\"#ref/method\">Come funzionano i punteggi</a>. Il sito viene rivisto ogni due settimane; la data dell’ultima revisione è nella pagina iniziale.</p></div><div><h3>Privacy</h3><p><b>Le visite</b> sono contate con <a href=\"https://www.goatcounter.com/\" target=\"_blank\" rel=\"noopener\">GoatCounter</a>, che dichiara di non usare cookie e di non tracciare i visitatori con identificativi univoci. Registra quale pagina o scheda viene aperta, non le tue scelte.</p><p><b>Ruolo, livello e obiettivo</b> sono salvati solo nel tuo browser, così il sito li ricorda la volta successiva. Non vengono inviati da nessuna parte.</p><p><b>Il feedback</b> passa da un modulo Google. Le risposte sono conservate da Google e lette solo dall’autrice. L’email è facoltativa.</p><p><a href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">Contatti e feedback</a></p></div></div>", "#usefulQ": "<b>Questo sito ti è stato utile?</b>", "#usefulBtns": "<button type=\"button\" data-v=\"yes\">👍 Sì</button><button type=\"button\" data-v=\"no\">👎 Non molto</button>", "#usefulThanks": "Grazie! Vuoi dirci di più? <a href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">Lascia un feedback (2 minuti)</a>", "footer .wrap": "AEC Tech Radar · di Mahsa Moradian · revisione ogni due settimane · <a href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">lascia un feedback</a> · <a href=\"#ref/about\">chi sono e privacy</a> · <a href=\"https://github.com/Mahsa-Moradian/aec-tech-radar\">codice su GitHub</a>"};
const EN_STATIC = {};
const fmtDate = d => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || ''); if (!m) return d || ''; const mon = (LANG === 'it' ? ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'] : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])[+m[2]-1]; return (m[3] ? (+m[3]) + ' ' : '') + mon + ' ' + m[1]; };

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
    g += `<text class="cat" x="${cx+(R+14)*ca}" y="${cy+(R+14)*sa + (sa > 0.3 ? 10 : sa < -0.3 ? -4 : 4)}" text-anchor="${anchor}">${esc(LANG === 'it' ? (SHORT_IT[c] || c) : (SHORT[c] || c))}</text>`;
  });
  // ring names on the left horizontal axis, between the dots
  Object.entries(ring).forEach(([v,[r0,r1]]) =>
    g += `<text class="ring" x="${cx - R*(r0+r1)/2}" y="${cy-5}" text-anchor="middle">${tr({'Learn now':'Now','Learn later':'Later','Watch':'Watch','Ignore':'Ignore'}[v], {'Learn now':'Ora','Learn later':'Dopo','Watch':'Seguire','Ignore':'Ignorare'}[v])}</text>`);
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
      g += `<g class="dot" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${t.n}. ${esc(t.topic)}: ${VL(t.v)}, ${tr('score','punteggio')} ${t.score}"><title>${t.n}. ${esc(t.topic)} — ${VL(t.v)} (${t.score})</title><circle cx="${x}" cy="${y}" r="14" fill="${colorOf(t.v)}" stroke="var(--panel)" stroke-width="2"/><text class="num${t.v === 'Ignore' ? ' dark' : ''}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${t.n}</text></g>`;
    });
  });
  svg.innerHTML = g;
  $('#radarKey').innerHTML = list.map(t => `<li><button type="button" data-id="${esc(t.id)}"><span class="kn${t.v === 'Ignore' ? ' dark' : ''}" style="--c:${colorOf(t.v)}">${t.n}</span><span class="kt">${esc(t.topic)}</span><span class="ks" aria-label="${tr('score','punteggio')} ${t.score}/23">${t.score}<span class="max">/23</span></span></button></li>`).join('');
}

// Plain-language reason behind a score, built only from the scored inputs (no new facts)
function whyText(t, roleLabel){
  if (LANG === 'it') {
    const d = t.demand >= 5 ? 'forte domanda in Italia (norme, gare o annunci di lavoro)' : t.demand === 4 ? 'domanda chiara in Italia' : t.demand === 3 ? 'domanda moderata (può basarsi su dati non italiani)' : 'poca domanda rilevata in Italia';
    const r = t.rv >= 5 ? `fondamentale per il ruolo ${roleLabel}` : t.rv === 4 ? `importante per il ruolo ${roleLabel}` : t.rv === 3 ? `utile per il ruolo ${roleLabel}` : `marginale per il ruolo ${roleLabel}`;
    const m = {Standard:'una norma consolidata', Established:'stabile e molto diffuso', Emerging:'ancora emergente', Experimental:'sperimentale'}[t.maturity] || t.maturity;
    const e = {Low:'poche settimane', Medium:'circa 1–3 mesi', High:'3 mesi o più'}[t.effort] || t.effort;
    return `${r[0].toUpperCase() + r.slice(1)}; ${d}; ${m}; ${e} per arrivare a un livello operativo lavorando a tempo pieno.`;
  }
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
  $('#filters').innerHTML = [['all',tr('All','Tutte')]].concat(VERDICTS.map(v => [v[0], VL(v[0])])).map(([k,l]) =>
    `<button type="button" data-f="${esc(k)}" aria-pressed="${filter===k}">${esc(l)} (${k==='all'?list.length:list.filter(t=>t.v===k).length})</button>`).join('');
  $('#list').innerHTML = list.filter(t => filter === 'all' || t.v === filter).map(t => `
    <details class="topic" id="t-${esc(t.id)}">
      <summary><span class="pill${t.v === 'Ignore' ? ' dark' : ''}" style="--c:${colorOf(t.v)}">${ic(VICON[t.v])}${esc(VL(t.v))}</span><span><span class="tname">${esc(t.topic)}</span><br><span class="tcat">${ic(CICON[t.cat] || 'info')}${esc(CATL(t.cat))}</span></span><span class="score" aria-label="${tr('score','punteggio')} ${t.score}/23"><span class="sl">${tr('Score','Punteggio')}</span>${t.score}<span class="max">/23</span></span></summary>
      <div class="tbody">
        <div class="meta"><span>${tr('Role value','Valore per il ruolo')} ${t.rv}/5</span><span>${tr('Italy demand','Domanda in Italia')} ${t.demand}/5</span><span>${esc(MATL(t.maturity))}</span><span>${tr('Effort','Impegno')} ${esc(EFFL(t.effort))}</span><span>${tr('Evidence','Evidenze')} ${esc(EVL(t.evidence))}</span></div>
        <div><b>${tr('Status (verified):','Stato (verificato):')}</b> ${esc(t.status)}</div>
        <div><b>${tr('In plain words:','In parole semplici:')}</b> ${esc(whyText(t, RL(state().target)))}</div>
        <div><b>${tr('Next step:','Prossimo passo:')}</b> ${esc(t.next)}</div>
        <div><b>${tr('Sources','Fonti')}</b> <span class="small muted">(${tr('source date','data della fonte')} ${esc(fmtDate(t.sourceDate))}, ${tr('reviewed','revisione')} ${esc(fmtDate(t.reviewed))})</span>
          <ul>${t.sources.map(s => `<li><a href="${esc(safeUrl(s[1]))}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul></div>
      </div>
    </details>`).join('');
}

function render(){
  const st = state(), list = scored(st.target);
  const tl = RL(st.target), rl = RL(st.role);
  drawRadar(list);
  const now = list.filter(t => t.v === 'Learn now').length;
  const disc = discOf(st.role);
  if (!tfilterTouched) tfilter = disc;
  const fresh = toolsFor(disc).slice(0,4);
  $('#ovTitle').textContent = disc === 'all' ? tr('What is new in BIM tools','Novità negli strumenti BIM') : tr(`What is new for ${DISC[disc]}`, `Novità per ${DISC_IT[disc]}`);
  $('#ovText').textContent = disc === 'all' ? tr('The newest features and plugins that change how BIM work is done. Pick a modeler role (ARC, STR, MEP) to see your discipline first.','Le funzioni e i plugin più recenti che cambiano il modo di lavorare nel BIM. Scegli un ruolo da modellatore (ARC, STR, MEP) per vedere prima la tua disciplina. Le descrizioni sono in inglese.') : tr(`The newest features and plugins for ${DISC[disc]} work, discipline-specific tools first.`, `Le funzioni e i plugin più recenti per ${DISC_IT[disc]}, prima quelli specifici della disciplina. Le descrizioni sono in inglese.`);
  $('#ovTools').innerHTML = fresh.map(t => `<div class="nt"><b>${esc(t.name)}</b><span class="d">${esc(t.date ? fmtDate(t.date) : (t.dateNote || ''))}</span><p>${esc(t.what.split('. ')[0].replace(/\.$/,''))}.</p></div>`).join('');
  const LV = tr({junior:'Junior', mid:'Mid level', senior:'Senior'}[st.level], {junior:'Junior', mid:'Livello intermedio', senior:'Senior'}[st.level]);
  const GL = tr({grow:'stronger in current role', next:'next role: ' + RL(ROLES[st.role].next), cert:'UNI 11337 certification', data:'move to BIM data'}[st.goal], {grow:'più forte nel ruolo attuale', next:'ruolo successivo: ' + RL(ROLES[st.role].next), cert:'certificazione UNI 11337', data:'passare ai dati BIM'}[st.goal]);
  const prof = `<b>${esc(rl)}</b> · ${esc(LV)} · ${tr('goal','obiettivo')}: ${esc(GL)} · <a href="#start">${tr('Change','Cambia')}</a>`;
  $('#profile1').innerHTML = prof; $('#profile2').innerHTML = prof;
  $('#refTarget').textContent = tl;
  $('#sumTitle').textContent = tr('Your top 5 skills to learn','Le tue 5 competenze principali da imparare');
  $('#sumText').textContent = tr(`Scored for the ${tl} role. ${now} of ${list.length} skills are "Learn now".`, `Valutate per il ruolo ${tl}. ${now} competenze su ${list.length} sono "Da imparare ora".`);
  const how = ic('info') + '<span>' + tr('<b>How the score works:</b> 2 × role value + 2 × Italy demand + maturity − effort, out of 23. <b>Learn now</b> 18 or more, <b>Learn later</b> 13–17, <b>Watch</b> 7–12, <b>Ignore</b> 6 or less. Scores are the author’s judgment; the facts behind them have sources. <a href="#ref/method">Full method</a>', '<b>Come si calcola il punteggio:</b> 2 × valore per il ruolo + 2 × domanda in Italia + maturità − impegno, su 23. <b>Da imparare ora</b> 18 o più, <b>Più avanti</b> 13–17, <b>Da seguire</b> 7–12, <b>Da ignorare</b> 6 o meno. I punteggi sono una valutazione dell’autrice; i fatti alla base hanno una fonte. <a href="#ref/method">Metodo completo</a>') + '</span>';
  $('#scoreHow').innerHTML = how; $('#scoreHow2').innerHTML = how;
  $('#topList').innerHTML = list.slice(0,5).map(t => `<li><a href="#ref/topics" data-id="${esc(t.id)}">${esc(t.topic)}</a> <span>· <span class="vtag" style="color:${colorOf(t.v)}">${ic(VICON[t.v])}</span> ${esc(VL(t.v))} · ${tr('score','punteggio')} ${t.score}/23</span><span class="why">${esc(whyText(t, tl))}</span></li>`).join('');
  const ph0 = roadmap(list, st)[0];
  const pt = `${ph0.m ? esc(ph0.m.topic) : '—'}${ph0.s ? ' + ' + esc(ph0.s.topic) : ''}`;
  $('#ovPriority').innerHTML = tr(`<b>Start this month:</b> ${pt}. This is phase 1 of your <a href="#plan/roadmap">9-month roadmap</a>, with matching <a href="#plan/courses">courses</a>.`, `<b>Inizia questo mese:</b> ${pt}. È la fase 1 della tua <a href="#plan/roadmap">roadmap di 9 mesi</a>, con i <a href="#plan/courses">corsi</a> collegati.`);
  { const ph0s = roadmap(list, st); const ids = new Set(ph0s.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => t.id));
    const pc = (DATA.courses || []).filter(c => c.topics.some(id => ids.has(id))); const pf = pc.filter(c => c.cost === 'Free').length;
    const nTools = toolsFor(disc).length;
    $('#startProfile').textContent = tr(`For a ${rl} (${LV.toLowerCase()}) whose goal is: ${GL}. The plan targets the ${tl} role.`, `Profilo: ${rl} (${LV.toLowerCase()}), obiettivo: ${GL}. Il piano punta al ruolo ${tl}.`);
    const row = (icn, k, v, cls) => `<li${cls ? ` class="${cls}"` : ''}><span class="gi">${ic(icn)}</span><span class="gk">${k}</span><span class="gv">${v}</span></li>`;
    $('#startPreview').innerHTML =
      row('now', tr('Top skill right now','Competenza principale adesso'), `${esc(list[0].topic)} <span class="muted">(${list[0].score}/23)</span>`) +
      row('map', tr('Your 9-month roadmap','La tua roadmap di 9 mesi'), tr(`3 phases · starts with ${esc(ph0s[0].m ? ph0s[0].m.topic : list[0].topic)}`, `3 fasi · si parte da ${esc(ph0s[0].m ? ph0s[0].m.topic : list[0].topic)}`)) +
      row('course', tr('Courses for your plan','Corsi per il tuo piano'), `<a href="#plan/courses">${tr(`${pc.length} of ${(DATA.courses || []).length} courses match your plan`, `${pc.length} corsi su ${(DATA.courses || []).length} adatti al tuo piano`)}</a> <span class="muted">· ${tr(`${pf} free`, `${pf} gratuiti`)}</span>`, 'key') +
      row('tool', tr('New tools and plugins','Nuovi strumenti e plugin'), tr(`${nTools} for ${disc === 'all' ? 'all disciplines' : DISC[disc]}`, `${nTools} per ${disc === 'all' ? 'tutte le discipline' : DISC_IT[disc]}`));
    const ca = $('#v-plan .sub a[data-s=courses]'); if (ca) ca.innerHTML = esc(tr('Courses','Corsi')) + `<span class="cnt" title="${tr(pc.length + ' courses match your plan', pc.length + ' corsi adatti al tuo piano')}" aria-label="${tr(pc.length + ' courses match your plan', pc.length + ' corsi adatti al tuo piano')}">${pc.length}</span>`;
  }
  renderTools();

  const ph = roadmap(list, st);
  const lvl = tr({junior:'As a junior, high-effort topics wait until the last phase.', mid:'', senior:'As a senior, any topic can enter the plan.'}[st.level], {junior:'Per un profilo junior, gli argomenti più impegnativi arrivano nell’ultima fase.', mid:'', senior:'Per un profilo senior, qualsiasi argomento può entrare nel piano.'}[st.level]);
  $('#rmText').textContent = tr(`Three phases of about three months. Each pairs one method or standard with one hands-on skill, chosen by score for the ${tl} role. ${lvl}`, `Tre fasi di circa tre mesi. Ognuna abbina un metodo o una norma a una competenza pratica, scelti in base al punteggio per il ruolo ${tl}. ${lvl}`).trim();
  const cl = t => { const cs = coursesFor(t.id).slice(0,2); return cs.length ? `<div class="courses"><span class="small muted">${tr('Suggested courses','Corsi suggeriti')}</span>${cs.map(c => `<span class="cl"><a href="#plan/courses" data-course="${cidx(c)}">${esc(c.name)}</a>${costChip(c)}<span class="small muted">${c.rating == null ? '' : '★ ' + c.rating.toFixed(1)}${c.preview ? (c.rating == null ? '' : ' · ') + tr('preview','anteprima') : ''}</span></span>`).join('')}</div>` : ''; };
  const step = (t, kind) => t ? `<div class="step"><span class="kind">${kind}</span><span class="name">${esc(t.topic)}</span><span>${esc(t.next)}</span><span class="small muted">${tr('Score','Punteggio')} ${t.score}/23 · ${tr('effort','impegno')} ${esc(EFFL(t.effort))}</span>${cl(t)}</div>` : `<div class="step"><span class="kind">${kind}</span><span class="muted">${tr('No further topic scores 13+ for this role.','Nessun altro argomento raggiunge 13+ per questo ruolo.')}</span></div>`;
  $('#phases').innerHTML = ph.map((p,i) => `<li><span class="node" aria-hidden="true">${i+1}</span><span class="when">${tr('Phase','Fase')} ${i+1} · ${tr('months','mesi')} ${i*3+1}–${i*3+3}</span><div class="card">${step(p.m,ic('std') + tr('Method or standard','Metodo o norma'))}${step(p.s,ic('code') + tr('Hands-on skill','Competenza pratica'))}</div></li>`).join('');
  $('#phases').setAttribute('aria-label', tr('Roadmap phases','Fasi della roadmap'));
  if (DATA.courses) renderCourses();
  renderList(list);
}

const DISC = {all:'All', arc:'Architecture', str:'Structure', mep:'MEP', infra:'Infrastructure', land:'Landscape'};
const DISC_IT = {all:'Tutte', arc:'Architettura', str:'Strutture', mep:'Impianti (MEP)', infra:'Infrastrutture', land:'Paesaggio'};
const DL = k => LANG === 'it' ? DISC_IT[k] : DISC[k];
const discOf = role => ({'mod-arc':'arc','mod-str':'str','mod-mep':'mep'}[role] || 'all');
let tfilter = 'all', tfilterTouched = false;
// newest first; for one discipline, tools made for that discipline come before general Revit tools
const toolsFor = disc => (DATA.tools || []).filter(t => disc === 'all' || t.disc.includes(disc))
  .sort((a,b) => (disc === 'all' ? 0 : (a.disc.length >= 3) - (b.disc.length >= 3)) || (b.date || '0').localeCompare(a.date || '0'));
function renderTools(){
  const all = DATA.tools || [];
  $('#tfilters').innerHTML = Object.keys(DISC).map(k => `<button type="button" data-f="${k}" aria-pressed="${tfilter===k}">${esc(DL(k))} (${k==='all'?all.length:all.filter(t=>t.disc.includes(k)).length})</button>`).join('');
  $('#toolList').innerHTML = toolsFor(tfilter).map(t => `
    <article class="tool">
      <div class="thead">${productLogo(t) ? `<span class="tico logo">${logoImg(productLogo(t), 'tlogo')}</span>` : `<span class="tico">${ic(t.disc.length === 1 ? t.disc[0] : 'tool')}</span>`}<div><h3>${esc(t.name)}</h3>
      <span class="by">${brandBadge(t.vendor)}<span>&nbsp;· </span>${esc(t.date ? fmtDate(t.date) : t.dateNote)}${t.date && t.dateNote ? ' · ' + esc(t.dateNote) : ''}</span></div></div>
      <div class="badges"><span class="tag${/preview/i.test(t.status) ? ' prev' : ''}">${esc(t.status)}</span><span class="tag">${esc(COST(t.cost))}</span>${t.disc.map(x => `<span class="tag">${ic(x)}${esc(DL(x))}</span>`).join('')}</div>
      <p><span class="lbl">${tr('What it does: ','Cosa fa: ')}</span>${esc(t.what)}</p>
      <p><span class="lbl">${tr('Instead of: ','Invece di: ')}</span>${esc(t.instead)}</p>
      <ul>${t.sources.map(s => `<li><a href="${esc(safeUrl(s[1]))}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul>
      ${(t.videos || []).length ? `<div class="tvid">${t.videos.map(v => `<a href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">${ic('play')}<span>${v.kind === 'overview' ? tr('Official overview video: ','Video ufficiale di panoramica: ') : tr('Official video: ','Video ufficiale: ')}${esc(v.title)} <span class="muted">(${esc(v.host)})</span><span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></span></a>`).join('')}${t.videos.some(v => v.kind === 'overview') ? `<span class="small muted">${tr('Overview videos cover more than this feature.','I video di panoramica trattano più di questa funzione.')}</span>` : ''}</div>` : ''}
    </article>`).join('');
}
const costKind = c => c.cost === 'Free' ? 'free' : c.cost === '_' ? 'unknown' : 'paid';
// Best score first: rated courses with 20+ ratings by rating, then rated with fewer, then courses whose page shows no rating.
const tier = c => c.rating == null ? 2 : (c.ratingCount >= 20 ? 0 : 1);
const byScore = (a,b) => tier(a) - tier(b) || (b.rating||0) - (a.rating||0) || (b.ratingCount||0) - (a.ratingCount||0);
const ratingText = c => c.rating == null ? tr('no rating on page','nessuna valutazione sulla pagina') : `★ ${c.rating.toFixed(1)} (${c.ratingCount.toLocaleString(LANG === 'it' ? 'it-IT' : 'en-US')})`;
function coursesFor(id){
  return (DATA.courses || []).filter(c => c.topics.includes(id)).sort(byScore);
}
let cfilter = 'plan';
// Brand colour only: the name is plain text, no logo (logo use is restricted by the companies' brand rules).
const BRANDS = [['LinkedIn','#0A66C2'],['Udemy','#A435F0'],['Coursera','#0056D2'],['Autodesk','light-dark(#000000,#ffffff)'],['Trimble','#0063A3'],['GitHub','light-dark(#181717,#f0f0f0)']];
const splitName = s => { const m = /^(.*?)\s*(\(.*\))?$/.exec(s || ''); return [m[1], m[2] || '']; };
// Local logo files (Simple Icons, CC0; see logos/SOURCES.md). The name always stays as text, so the logo is decorative (alt="").
const LOGOS = [['Udemy','udemy'],['Coursera','coursera'],['GitHub','github'],['Autodesk','autodesk']];
const logoImg = (file, cls) => `<img class="${cls}" src="logos/${file}.svg" alt="" width="16" height="16" loading="lazy" decoding="async" onerror="this.remove()">`;
const brandBadge = (s, withLogo) => { const [name, rest] = splitName(s); const b = BRANDS.find(x => name.startsWith(x[0])); const l = withLogo && LOGOS.find(x => name.startsWith(x[0])); return `<span class="pbrand"${b ? ` style="--b:${b[1]}"` : ''}>${l ? logoImg(l[1], 'plogo') : ''}${esc(name)}</span>${rest ? `<span>${esc(rest)}</span>` : ''}`; };
// Product mark for a tool card: Revit when the tool runs in Revit, the Autodesk mark for other Autodesk products, Trimble for Tekla; otherwise null (keep the discipline icon).
const productLogo = t => /^Autodesk/.test(t.vendor) ? (/Revit/.test(t.vendor) ? 'autodeskrevit' : 'autodesk') : /^Trimble/.test(t.vendor) ? 'trimble' : null;
const cidx = c => (DATA.courses || []).indexOf(c);
const costChip = c => { const k = costKind(c); return `<span class="cchip ${k}">${ic({free:'fit', paid:'cost', unknown:'info'}[k])}${esc({free:tr('Free','Gratuito'), paid:tr('Paid','A pagamento'), unknown:tr('_ Cost not verified','_ Costo non verificato')}[k])}</span>`; };
const costDetail = c => c.cost === 'Free' || c.cost === '_' ? '' : /^(Up to )?[£€$]/.test(c.cost) ? tr('Fee: ','Costo: ') + COST(c.cost) : COST(c.cost);
function showCourse(i){
  if (!$('#course-' + i)) { cfilter = 'all'; renderCourses(); }
  const el = $('#course-' + i); if (!el) return;
  el.scrollIntoView({block:'start'}); el.focus({preventScroll:true});
  el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600);
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-course]'); if (!a) return; e.preventDefault(); const i = a.dataset.course; if (location.hash !== '#plan/courses') { location.hash = 'plan/courses'; setTimeout(() => showCourse(i), 60); } else showCourse(i); });
function renderCourses(){
  const all = DATA.courses || [];
  const names = Object.fromEntries(DATA.topics.map(t => [t.id, t.topic]));
  let plan = {};
  try { const st = state(); roadmap(scored(st.target), st).forEach((p,i) => [p.m,p.s].forEach(t => { if (t) plan[t.id] = {phase:i+1, t}; })); } catch(e) {}
  const inPlanC = c => c.topics.some(id => plan[id]);
  const fit = c => cfilter === 'all' || (cfilter === 'plan' ? inPlanC(c) : costKind(c) === cfilter);
  const opts = [['plan',tr('For your plan','Per il tuo piano')],['all',tr('All courses','Tutti i corsi')],['free',tr('Free','Gratuiti')],['paid',tr('Paid','A pagamento')],['unknown',tr('_ (not verified)','_ (non verificato)')]];
  $('#cfilters').innerHTML = opts.map(([k,l]) => `<button type="button" data-f="${k}" aria-pressed="${cfilter===k}">${esc(l)} (${k==='all'?all.length:k==='plan'?all.filter(inPlanC).length:all.filter(c=>costKind(c)===k).length})</button>`).join('');
  $('#cplanNote').textContent = cfilter === 'plan' ? tr(`Showing the ${all.filter(inPlanC).length} of ${all.length} courses that match a skill in your 9-month roadmap. Choose "All courses" to see every course.`, `Sono mostrati i ${all.filter(inPlanC).length} corsi su ${all.length} collegati a una competenza della tua roadmap di 9 mesi. Scegli "Tutti i corsi" per vederli tutti.`) : '';
  const sc = (() => { try { return Object.fromEntries(scored(state().target).map(t => [t.id, t])); } catch(e) { return {}; } })();
  const platform = c => c.provider.replace(/\s*\(.*$/,'');
  const rate = c => c.rating == null ? tr('No rating on the page','Nessuna valutazione sulla pagina') : `${c.rating.toFixed(1)} (${c.ratingCount.toLocaleString(LANG === 'it' ? 'it-IT' : 'en-US')} ${tr('ratings','valutazioni')}) · ${esc(platform(c))}`;
  const langL = l => l === 'EN' ? tr('English','Inglese') : l === 'IT' ? tr('Italian','Italiano') : tr('Language not stated','Lingua non indicata');
  $('#courseList').innerHTML = all.filter(fit).sort(byScore).map(c => {
    const inPlan = c.topics.map(id => plan[id]).filter(Boolean).sort((a,b) => a.phase - b.phase)[0];
    const tops = c.topics.map(id => sc[id]).filter(Boolean).sort((a,b) => b.score - a.score);
    const main = inPlan ? inPlan.t : tops[0];
    const allFits = c.topics.map(id => { const t = sc[id]; return t ? `${esc(t.topic)} <span class="muted">(${esc(VL(t.v))}, ${t.score}/23)</span>` : esc(names[id] || id); }).join('; ');
    const prev = c.preview ? `<a href="${esc(safeUrl(c.preview.url))}" target="_blank" rel="noopener">${ic('play')}${tr('Watch preview','Guarda l’anteprima')}<span class="sr">${tr(' on the official page (opens in a new tab)',' sulla pagina ufficiale (si apre in una nuova scheda)')}</span></a>`
      : c.cost === 'Free' ? '' : `<span class="na">${ic('play')}${tr('Preview not confirmed','Anteprima non confermata')}</span>`;
    const cd = costDetail(c);
    return `
    <article class="ccard" id="course-${cidx(c)}" tabindex="-1" aria-label="${esc(c.name)}">
      ${inPlan ? `<span class="inplan">${ic('fit')}${tr('In your roadmap: phase','Nella tua roadmap: fase')} ${inPlan.phase}</span>` : ''}
      <a class="cname" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}<span class="sr">${tr(' (official page, opens in a new tab)',' (pagina ufficiale, si apre in una nuova scheda)')}</span></a>
      <span class="prov">${brandBadge(c.provider, true)}</span>
      <ul class="cfacts">
        <li>${costChip(c)}${cd ? `<span class="small">${esc(cd)}</span>` : ''}</li>
        <li>${ic('globe')}${esc(langL(c.lang))}</li>
        <li>${ic('star')}${rate(c)}</li>
      </ul>
      ${main ? `<p class="cfit">${ic('fit')}<span><b>${tr('Supports:','Utile per:')}</b> ${esc(main.topic)} <span class="muted">(${esc(VL(main.v))}, ${main.score}/23)</span>${c.topics.length > 1 ? ` <span class="muted">${tr('+ ' + (c.topics.length - 1) + ' more','+ altre ' + (c.topics.length - 1))}</span>` : ''}</span></p>` : ''}
      <div class="cact"><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${ic('ext')}${tr('Official course page','Pagina ufficiale del corso')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>${prev}</div>
      <details class="cdet"><summary>${tr('More details','Più dettagli')}</summary>
        <p>${esc(c.notes)}</p>
        <p><b>${tr('All supported skills:','Tutte le competenze collegate:')}</b> ${allFits}</p>
        <p class="muted">${tr('Checked','Controllato il')} ${esc(fmtDate(c.checked))}${c.preview ? ' · ' + tr('preview checked','anteprima controllata il') + ' ' + esc(fmtDate(c.preview.checked)) : ''}</p>
      </details>
    </article>`; }).join('');
}

function renderWeek(){
  const ch = DATA.changes, last = DATA.lastReview;
  const thisWeek = ch.filter(c => c.date === last);
  const real = thisWeek.filter(c => c.kind !== 'Correction');
  const nc = thisWeek.length - real.length;
  $('#weekText').textContent = tr(`Review of ${fmtDate(last)}: ` + (real.length ? `${real.length} change(s).` : 'no relevant changes since the previous review.') + (nc ? ` ${nc} correction(s) to older facts.` : '') + ' Full history below.', `Revisione del ${fmtDate(last)}: ` + (real.length ? `${real.length} modifiche.` : 'nessuna modifica rilevante rispetto alla revisione precedente.') + (nc ? ` ${nc} correzioni a dati precedenti.` : '') + ' Storico completo qui sotto. Le voci sono in inglese.');
  $('#changes').innerHTML = ch.map(c => `<div class="change"><span class="d">${esc(fmtDate(c.date))}</span><div><b>${esc(tr(c.kind, {Update:'Aggiornamento', Correction:'Correzione', 'New topic':'Nuovo argomento'}[c.kind] || c.kind))} · ${esc(c.topic)}</b><br>${esc(c.text)} <span class="muted">(${esc(c.effect)})</span>${c.source ? ` <a href="${esc(safeUrl(c.source[1]))}" target="_blank" rel="noopener">${esc(c.source[0])}</a>` : ''}</div></div>`).join('');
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

// Static page texts: English comes from the HTML, Italian from IT_STATIC
Object.keys(IT_STATIC).forEach(sel => { const el = document.querySelector(sel); if (el) EN_STATIC[sel] = el.innerHTML; });
function setLang(l, store){
  LANG = l === 'it' ? 'it' : 'en';
  document.documentElement.lang = LANG;
  const src = LANG === 'it' ? IT_STATIC : EN_STATIC;
  Object.keys(IT_STATIC).forEach(sel => { const el = document.querySelector(sel); if (el && src[sel] != null) el.innerHTML = src[sel]; });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  if (store) { try { localStorage.setItem('aecLang', LANG); } catch(e) {} }
  try { if (localStorage.getItem('aecUseful')) { $('#usefulBtns').hidden = true; $('#usefulThanks').hidden = false; } } catch(e) {}
  if (DATA) { $('#lastReview').textContent = fmtDate(DATA.lastReview); render(); renderWeek(); renderCourses(); }
}
document.querySelector('.lang').addEventListener('click', e => { const b = e.target.closest('button[data-lang]'); if (!b) return; setLang(b.dataset.lang, true); gcCount({path: 'lang-' + b.dataset.lang, title: 'Language: ' + b.dataset.lang, event: true}); });
(function(){
  let l = null;
  try { l = new URLSearchParams(location.search).get('lang'); } catch(e) {}
  if (!l) { try { l = localStorage.getItem('aecLang'); } catch(e) {} }
  if (!l) l = (navigator.language || '').toLowerCase().startsWith('it') ? 'it' : 'en';
  setLang(l, false);
})();

fetch('radar.json', {cache:'no-cache'}).then(r => r.json()).then(d => {
  DATA = d; $('#lastReview').textContent = fmtDate(d.lastReview);
  restore(); render(); renderWeek(); renderCourses();
}).catch(() => { $('#ovText').textContent = tr('The data could not be loaded. Please reload the page.', 'Non è stato possibile caricare i dati. Ricarica la pagina.'); });
}
