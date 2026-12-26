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
const SHORT = {'BIM management':'Management','Modelling & coordination':'Modelling','Standards & methods':'Standards','Regulation':'Regulation','openBIM':'openBIM','Data management':'Data mgmt','Data & analytics':'Analytics','Automation & coding':'Automation','Cloud data platforms':'Cloud','AI & digital twins':'AI'};
const METHOD = new Set(['BIM management','Standards & methods','Regulation','openBIM','Data management']);
const MAT = {Standard:3, Established:3, Emerging:2, Experimental:0};
const EFF = {Low:0, Medium:1, High:2};
const VERDICTS = [['Learn now','--now'],['Learn later','--later'],['Check','--check'],['Watch','--watch'],['Ignore','--ignore']];
const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const VICON = {'Learn now':'now','Check':'refresh','Learn later':'later','Watch':'watch','Ignore':'ignore','Known':'fit'};
const CICON = {'BIM management':'user','Modelling & coordination':'tool','Standards & methods':'std','Regulation':'reg','openBIM':'open','Data management':'data','Data & analytics':'chart','Automation & coding':'code','Cloud data platforms':'cloud','AI & digital twins':'ai'};
const verdict = s => s >= 18 ? 'Learn now' : s >= 13 ? 'Learn later' : s >= 7 ? 'Watch' : 'Ignore';
const colorOf = v => v === 'Known' ? 'var(--soft)' : 'var(' + VERDICTS.find(x => x[0] === v)[1] + ')';
// ---- language ----
let LANG = 'en';
const tr = (en, it) => LANG === 'it' ? it : en;
const VL = v => v === 'Known' ? tr('You know it','La conosci') : v === 'Check' ? tr('Check what changed','Controlla le novità') : tr(v, {'Learn now':'Da imparare ora','Learn later':'Più avanti','Watch':'Da seguire','Ignore':'Da ignorare'}[v]);
const RL = r => LANG === 'it' ? ({'mod-arc':'Modellatore BIM – Architettura','mod-str':'Modellatore BIM – Strutture','mod-mep':'Modellatore BIM – Impianti (MEP)'}[r] || ROLES[r].label) : ROLES[r].label;
const CAT_IT = {'BIM management':'Gestione del BIM','Modelling & coordination':'Modellazione e coordinamento','Standards & methods':'Standard e metodi','Regulation':'Normativa','openBIM':'openBIM','Data management':'Gestione dei dati','Data & analytics':'Dati e analisi','Automation & coding':'Automazione e codice','Cloud data platforms':'Piattaforme dati cloud','AI & digital twins':'AI e digital twin'};
const SHORT_IT = {'BIM management':'Gestione BIM','Modelling & coordination':'Modellazione','Standards & methods':'Standard','Regulation':'Normativa','openBIM':'openBIM','Data management':'Gestione dati','Data & analytics':'Analisi','Automation & coding':'Automazione','Cloud data platforms':'Cloud','AI & digital twins':'AI'};
const CATL = c => tr(c, CAT_IT[c] || c);
const EFFL = e => tr(e, {Low:'basso', Medium:'medio', High:'alto'}[e] || e);
const MATL = m => tr(m, {Standard:'Norma', Established:'Consolidato', Emerging:'Emergente', Experimental:'Sperimentale'}[m] || m);
// Italian text of an item in radar.json (its "it" object); English when there is no translation yet
const itOf = (o, k) => (LANG === 'it' && o.it && o.it[k]) || o[k];
// "../" on the Italian home page (it/index.html, built by scripts/build-pages.js), empty on the main page
const ROOT = document.documentElement.getAttribute('data-root') === '../' ? '../' : '';
const EVL = e => tr(e, {Strong:'forti', Medium:'medie', Weak:'deboli'}[e] || e);
const COST = c => LANG === 'it' && c === 'Free' ? 'Gratuito' : c;
const IT_STATIC = {"#skip":"Vai al contenuto","#v-ref .sub a[data-s=guides]":"Guide","#v-ref [data-sub=guides] p.intro":"Una pagina per ogni domanda, con le sue fonti.","#v-start h1":"<span class=\"hq\">Lavori in architettura, ingegneria o edilizia?</span> Scopri che cosa imparare adesso per il tuo ruolo","#v-start .lead":"Oggi i team condividono modelli 3D ricchi di informazioni. Questo si chiama BIM. Scegli il ruolo e ricevi un piano gratuito per lavorare in Italia.","#v-start .go .btn":"Vedi il mio piano","#v-start .glance h2":"Il tuo piano in breve","#v-start .trust":"Di Mahsa Moradian · ultima revisione <span id=\"lastReview\"></span>. I punteggi sono valutazioni basate su fonti, non fatti.","#v-start .hiw":"<summary>Come funziona</summary><ul><li><b>Nome:</b> un <i>bivio</i> è il punto in cui una strada si divide in due.</li><li><b>Punteggi:</b> ogni competenza è valutata con lo stesso metodo. <a href=\"#ref/method\">Vedi il metodo</a></li><li><b>Fonti:</b> ogni dato rimanda alla sua fonte. Ciò che non è stato possibile verificare è indicato come “non verificato”.</li><li><b>Solo Italia:</b> norme, certificazioni e domanda di lavoro sono analizzate solo per l’Italia.</li><li><b>Aggiornamenti:</b> il sito è rivisto ogni due settimane. <a href=\"#ref/week\">Vedi l’ultima revisione</a></li><li><b>Salvataggio:</b> le tue scelte, le tue spunte e ciò che salvi con ☆ si salvano da soli, solo in questo browser. <a href=\"#mine\">La mia lista</a> ti dà un link per continuare altrove.</li><li><b>Lingua:</b> le descrizioni dei corsi e i nomi delle fonti possono essere in inglese.</li></ul>","#v-start .meintro":"<img src=\"mahsa-moradian.jpg\" width=\"56\" height=\"56\" alt=\"Ritratto di Mahsa Moradian\"><div><h2>Creato da Mahsa Moradian</h2><p>La guida che avrei voluto avere quando ho iniziato. <a href=\"#about\">Leggi la mia storia</a></p></div>",".tabs a[data-v=start]":"<span class=\"lg\">Inizia qui</span><span class=\"sm\">Inizio</span>",".tabs a[data-v=plan]":"<span class=\"lg\">Il mio piano</span><span class=\"sm\">Piano</span>",".tabs a[data-v=new]":"<span class=\"lg\">Al lavoro</span><span class=\"sm\">Lavoro</span>",".tabs a[data-v=ref]":"<span class=\"lg\">Approfondimenti</span><span class=\"sm\">Dettagli</span>",".tabs a[data-v=about]":"Chi sono","#l-role":"Il tuo ruolo","#l-level":"Il tuo livello","#l-goal":"Il tuo obiettivo","#role option[value=mod-arc]":"Modellatore BIM – Architettura","#role option[value=mod-str]":"Modellatore BIM – Strutture","#role option[value=mod-mep]":"Modellatore BIM – Impianti (MEP)","#level option[value=junior]":"Junior (0–2 anni)","#level option[value=mid]":"Medio (3–6 anni)","#level option[value=senior]":"Senior (7+ anni)","#goal option[value=start]":"Iniziare a lavorare nel BIM","#goal option[value=grow]":"Rafforzarmi nel ruolo attuale","#goal option[value=next]":"Passare al ruolo successivo","#goal option[value=cert]":"Ottenere una certificazione UNI 11337","#goal option[value=data]":"Orientarmi verso dati BIM e automazione","#v-about .story":"<h3>Perché ho creato questo sito</h3><img class=\"me\" src=\"mahsa-moradian.jpg\" width=\"140\" height=\"140\" alt=\"Ritratto di Mahsa Moradian\"><p>Ciao! Sono Mahsa Moradian e sto costruendo la mia carriera verso il BIM data management in Italia.</p><p>Quando ho iniziato nel settore AEC avevo la continua paura di restare indietro: nuovi strumenti, plugin e norme ogni settimana, e nessuna risposta chiara a “cosa devo imparare adesso?”. Poi, nel lavoro di tutti i giorni, mi sono chiesta spesso come restare aggiornata e svolgere i miei compiti in modo più professionale.</p><p>Questo sito è la guida che avrei voluto avere: gratuita, con fonti e punteggi chiari, per capire cosa vale il tuo tempo in base al tuo ruolo e al tuo obiettivo. Spero che faccia risparmiare tempo anche a te; il tuo feedback è molto gradito.</p><p style=\"margin-top:14px\"><a class=\"btn\" href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">Lascia un feedback (2 minuti)</a></p>","#v-plan .vhead h1":"Il mio piano","#v-mine h1":"La mia lista","#v-mine .mlinks":"<a href=\"#plan/saved\">Corsi e competenze salvati</a> · <a href=\"#ref/cert\">Certificazioni</a> · <a href=\"#new/tools\">Strumenti</a>", "#v-plan .psub a[data-s=road]":"Piano", "#v-plan .psub a[data-s=courses]":"Corsi", "#v-plan .psub a[data-s=radar]":"Radar", "#v-plan .psub a[data-s=saved]":"Salva piano", "#v-mine .psub a[data-s=road]":"Piano", "#v-mine .psub a[data-s=courses]":"Corsi", "#v-mine .psub a[data-s=radar]":"Radar", "#v-mine .psub a[data-s=saved]":"Salva piano", "#v-plan .ovlinks":"Per il tuo ruolo: <a href=\"#ref/cert\">certificazioni</a> · <a href=\"#new/tools\">strumenti e plugin</a>", "#v-ref .sub a[data-s=cert]":"Certificazioni", "#v-ref [data-sub=cert] h3.tabq":"Quale certificazione mi è utile?", "#v-plan [data-sub=saved] h3":"Corsi e competenze salvati","#v-plan .legend":" <span style=\"--c:var(--now)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-now\"/></svg>Da imparare ora</span><span class=\"lg-chk\" style=\"--c:var(--check)\" hidden><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-refresh\"/></svg>Controlla le novità</span><span style=\"--c:var(--later)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-later\"/></svg>Più avanti</span><span style=\"--c:var(--watch)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-watch\"/></svg>Da seguire</span><span style=\"--c:var(--ignore)\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-ignore\"/></svg>Da ignorare</span><span class=\"lg-rm\"><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-map\"/></svg>Punto cerchiato: nella tua roadmap</span>","#radarPhone": "Più vicino al centro = più utile da imparare ora. I numeri sono i sei passi del tuo piano. Tocca un punto o un nome per vedere perché.","#v-plan [data-sub=radar] p.notphone":"Più vicino al centro = più utile da imparare adesso. Ogni spicchio è un tipo di competenza. Tocca un punto o un nome per vedere perché ha quel giudizio. I numeri da 1 a 6 seguono l’ordine della tua roadmap; gli altri servono solo a collegare ogni punto al suo nome.","#v-plan [data-sub=courses] p.intro":"Costo e lingua sono quelli della pagina ufficiale alla data del controllo. Indichiamo i prezzi solo per ISO 19650 e UNI 11337; per gli altri corsi a pagamento guarda la pagina del corso.","#v-plan [data-sub=courses] details.crank":"<summary>Come sono ordinati e controllati i corsi</summary><p>In “Per il tuo piano” ogni competenza mostra un corso da cui iniziare: il primo corso gratuito nell’ordine descritto qui sotto, oppure il primo corso se nessuno è gratuito. Un corso che richiede già un’altra competenza, come Python, non è mai quello iniziale se ce n’è un altro. Gli altri sono in “Vedi altri corsi”. “Costo non verificato” significa che la pagina ufficiale non conferma se un corso sia gratuito o a pagamento.</p><p>L’ordine: prima i corsi con una valutazione di una piattaforma indipendente (Udemy, Coursera, LinkedIn Learning), dal voto più alto; poi tutti gli altri: prima enti ufficiali, università e formazione dei produttori, poi il resto. Le valutazioni pubblicate da un fornitore sui propri corsi sono mostrate con l’etichetta “valutazione dal sito del fornitore stesso” e non contano per l’ordine; negli elenchi degli altri corsi, quelli gratuiti non salgono perché sono gratuiti. Per il livello junior, nelle liste di ISO 19650 e IFC, il corso gratuito buildingSMART Entry Level è indicato come “Inizio consigliato per junior”, mai sopra i corsi di Revit o Navisworks. I corsi e le guide di aziende di software riportano la nota “Di un’azienda di software. Il corso può mostrare anche il suo prodotto.”; quelli dei rivenditori “Di un rivenditore di software.” I master universitari vanno in fondo, perché durano più di una fase della roadmap. \"Guarda l’anteprima\" compare solo se la pagina ufficiale mostra un’anteprima gratuita; apre quella pagina e qui non viene incorporato nulla. Le descrizioni dei corsi sono in inglese.</p>","#v-new .vhead h1":"Al lavoro","#v-new .sub a[data-s=problems]":"Problemi sul lavoro","#v-new [data-sub=problems] p.intro":"Prima trovi i problemi del tuo ruolo: perché contano, cosa puoi fare senza comprare niente e quali strumenti possono aiutare. <b>Non abbiamo installato né provato gli strumenti:</b> prova prima su una copia del file.","#v-new .sub a[data-s=tools]":"Strumenti e plugin","#v-new [data-sub=tools] p.intro":"Nuovi strumenti, plugin e metodi da tutto il mondo, scelti per il lavoro ripetitivo che fanno risparmiare. Quelli per il tuo ruolo sono i primi. <b>Non li abbiamo installati né provati:</b> ogni scheda dice perché è in elenco e da dove vengono le informazioni. Provali prima su una copia del file e, sul computer dell’azienda, chiedi prima all’IT.","#v-ref > .wrap > h1":"<span class=\"lg\">Approfondimenti</span><span class=\"sm\">Dettagli</span>","#v-ref .sub a[data-s=topics]":"Tutte le competenze","#v-ref .sub a[data-s=method]":"Come si decidono i giudizi","#v-about > .wrap > h1":"Chi sono","#v-about .sub a[data-s=story]":"La mia storia","#v-about .sub a[data-s=privacy]":"Come è fatto e privacy","#v-about .sub a[data-s=policy]":"Linee editoriali","#v-about [data-sub=policy]":"<div class=\"method\"><div><h3>Come sono scelte le fonti</h3><p>Per ogni competenza cerco prima la fonte più autorevole: il testo di legge o la norma (ISO, UNI, buildingSMART), poi gli enti di accreditamento e certificazione, poi i documenti dei committenti pubblici. Le pagine dei produttori servono solo per i dati sui loro prodotti. Annunci e ricerche di lavoro sono usati come piccoli campioni datati della domanda, mai come statistiche di mercato. Gli articoli di notizie servono solo a indicare qualcosa confermato da una fonte primaria. Ogni link nelle schede delle competenze indica il tipo di fonte.</p><h3 style=\"margin-top:18px\">Come sono riviste le raccomandazioni</h3><p>Il sito è rivisto ogni due settimane. Ogni scheda mostra la data della fonte e la data dell’ultimo controllo. Punteggi e pesi per ruolo sono la mia valutazione delle evidenze, secondo il metodo in <a href=\"#ref/method\">Come si decidono i giudizi</a>; non sono fatti oggettivi. La ricerca è svolta con un assistente AI. Controllo i dati sulla fonte indicata ogni volta che posso; ciò che non è stato possibile verificare è indicato come “non verificato”. Gli errori restano possibili: se ne trovi uno, segnalamelo.</p></div><div><h3>Correzioni</h3><p>Se qualcosa è sbagliato o non aggiornato, scrivimi con il <a href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">modulo di feedback</a>. Controllo la fonte, correggo i dati e registro ogni modifica rilevante a un punteggio, un giudizio o un’indicazione, con data e fonte, in <a href=\"#ref/week\">Ultima revisione</a>.</p><h3 style=\"margin-top:18px\">Leggi, norme e certificazioni</h3><p>Questo sito riassume e rimanda alle fonti; non sostituisce i testi ufficiali, gli enti di certificazione accreditati, i formatori o una consulenza professionale. Prima di agire su un tema di legge o di certificazione, controlla la fonte ufficiale aggiornata: regole e requisiti cambiano.</p></div></div>","#v-ref [data-sub=topics] p.intro":"Ogni competenza, valutata per il tuo ruolo obiettivo (<span id=\"refTarget\"></span>). Aprila per vedere il prossimo passo, lo stato verificato e le fonti (i nomi delle fonti sono nella lingua originale).","#v-ref [data-sub=method]":"<div class=\"mwrap\"><p class=\"lead2\">Prima viene il piano. Ogni ruolo ha un suo percorso, in ordine di studio: il lavoro di base del ruolo, poi controllarlo e scambiarlo, poi il lavoro con gli altri o il ruolo successivo. Gli annunci di lavoro non scelgono e non ordinano i passi.</p><p>I compiti di BIM specialist, coordinator, manager e CDE manager seguono la UNI 11337-7, nella sintesi di <a href=\"https://biblus.acca.it/le-figure-chiave-del-bim-nella-uni-11337-7-bim-manager-bim-coordinator-bim-specialist-cde-manager/\">BibLus</a>. L’ordine dei passi, e i percorsi dei modellatori e del BIM data manager, sono una mia valutazione.</p><p>Ogni competenza ha anche un giudizio. <b>Da imparare ora</b>: i primi quattro passi del tuo piano. <b>Più avanti</b>, <b>Da seguire</b> o <b>Da ignorare</b>: per le competenze fuori dal piano il giudizio nasce da cinque motivi:</p><ul class=\"mreasons\"><li><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-user\"/></svg><b>Valore per il tuo ruolo</b> Quanto conta la competenza per il ruolo a cui punti, da molto marginale a fondamentale. È una valutazione dell’autrice, diversa per ogni ruolo; i modellatori di architettura, strutture e impianti hanno valori diversi. <i>Conta tre volte.</i></li><li><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-globe\"/></svg><b>Domanda di lavoro in Italia</b> Quanto la chiedono gli annunci di lavoro italiani, da bassa a forte, in un campione di 53 annunci BIM pubblici, contati il 25 dicembre 2026. Una competenza non contata nel campione ha una domanda “bassa” finché non è misurata. La regola esatta è qui sotto. <i>Conta una volta.</i></li><li><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-reg\"/></svg><b>Peso normativo</b> Se le norme italiane sui lavori pubblici la richiedono o la citano, oppure se la chiedono documenti ufficiali. È separato dalla domanda di lavoro: una competenza può essere obbligatoria nelle gare pubbliche e rara negli annunci. <i>Aggiunge 2, 1 o 0 punti.</i></li><li><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-std\"/></svg><b>Quanto è consolidata</b> Una norma consolidata o uno strumento molto diffuso è più sicuro da imparare di qualcosa ancora emergente o sperimentale.</li><li><svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-later\"/></svg><b>Tempo per un livello operativo</b> Poche settimane, circa 1–3 mesi, oppure 3 mesi o più. Più tempo toglie punti. Le stime presuppongono circa 4–6 ore di studio a settimana, studiando nel tempo libero, con un lavoro a tempo pieno. Sono stime dell’autrice, non misurate.</li></ul><div class=\"mex\" id=\"methodEx\"></div><p><b>Limiti dei punteggi</b> I pesi sono una mia scelta di metodo, non il risultato di uno studio statistico, e non li ho verificati su carriere reali. Il valore per il ruolo conta tre volte perché penso che il lavoro del ruolo debba pesare più della domanda negli annunci. Gli annunci sono un campione piccolo. Una differenza di uno o due punti quindi dice poco: segui l’ordine del tuo piano e guarda la solidità delle evidenze nella scheda di ogni competenza. Il giudizio e il piano sono raccomandazioni di questo sito, non fatti.</p><details class=\"crank\"><summary>Formula esatta</summary><div class=\"formula\">Punteggio = 3 × Valore per il ruolo + Domanda di lavoro + Peso normativo + Consolidamento − Tempo + Livello</div><p>Valore per il ruolo e domanda di lavoro vanno da 1 a 5. Peso normativo: citata o richiesta dalle norme sui lavori pubblici +2, documenti ufficiali o norme adottate +1, nessuno 0. Consolidamento: norma o consolidato +3, emergente +2, sperimentale 0. Tempo: poche settimane 0, 1–3 mesi −1, 3 mesi o più −2. Livello: junior +2 per gli strumenti di modellazione e coordinamento; livello intermedio +1 per norme, normativa e openBIM e −2 per gli strumenti di modellazione; senior +2 per gestione e analisi dei dati, +1 per automazione e piattaforme cloud, −2 per norme e normativa (che di solito un senior conosce già) e −5 per gli strumenti di modellazione. Il clash detection è lavoro di coordinamento, quindi mantiene il suo valore ai livelli intermedio e senior; Revit ha −3 al livello intermedio e appare come Revit avanzato. Per l’obiettivo dati, il valore per il ruolo è per due terzi quello del BIM data manager e per un terzo quello del tuo ruolo attuale.</p><p><b>Gestione del BIM e livello senior.</b> Le due competenze di gestione del BIM sono mostrate a specialist, coordinator, BIM manager, CDE manager e data manager (livello intermedio +1, senior +2). Coordinator, BIM manager e CDE manager senior di solito conoscono già ISO 19650, UNI 11337 e art. 43: per loro questi temi hanno il giudizio “Controlla le novità” invece di un posto nella roadmap, tranne che per l’obiettivo UNI 11337. BIM manager e BIM data manager non vedono l’obiettivo “Passare al ruolo successivo”, e i BIM data manager non vedono neanche quello sui dati BIM, perché ripeterebbero lo stesso piano.</p><p><b>Domanda di lavoro, da 1 a 5.</b> Conta solo la quota degli annunci italiani del campione. <b>5</b>: almeno metà degli annunci. <b>4</b>: da un quarto a metà. <b>3</b>: dal 10% al 25%, oppure almeno due annunci italiani per una competenza di una sola disciplina. <b>2</b>: meno annunci, oppure competenza non contata nel campione. <b>1</b>: nessun annuncio o nessuna evidenza. Il campione è piccolo (53 annunci, elencati nella pagina sugli annunci di lavoro), quindi uno o due annunci possono cambiare una valutazione. Per alcune competenze uno o due annunci non si sono potuti controllare: il totale è allora 52 o 51. Alcune competenze sono di una sola disciplina e sono mostrate solo ai suoi modellatori: tre per gli impianti, due per l’architettura, due per le strutture.</p><p>Fuori dal piano: 13 o più è Più avanti, da 7 a 12 è Da seguire, 6 o meno è Da ignorare. Nessuna competenza fuori dal piano è Da imparare ora, qualunque sia il punteggio.</p></details><p><b>Roadmap</b> I prossimi sei passi del tuo percorso, due per fase. I junior partono dal lavoro di base del ruolo; ai livelli intermedio e senior le basi non ci sono e il lavoro va più a fondo. Con l’obiettivo “Passare al ruolo successivo” completi prima la parte centrale del tuo percorso, poi fai i primi passi del ruolo successivo. Con l’obiettivo UNI 11337 i junior che modellano imparano prima a modellare, perché l’esame chiede esperienza BIM; UNI 11337 e ISO 19650 vengono subito dopo. Le competenze segnate “La conosco già” escono dal piano e al loro posto entra il passo successivo: prima gli altri passi del tuo ruolo e livello, poi, per i modellatori, AutoCAD come competenza secondaria, poi le competenze con il punteggio migliore.</p><p><b>Cosa imparare prima</b> Alcune competenze si basano su altre: per esempio, la gestione dell’ACDat si basa sulla ISO 19650 e Dynamo sulle basi di Revit. Se un piano mette una competenza prima di quella su cui si basa, quella di base passa davanti. Se ti serve qualcosa che non è nel piano o che arriva più tardi, la roadmap te lo dice. Questi collegamenti sono una mia valutazione, non dati misurati.</p><p><b>Quando conosci una competenza?</b> Ci sono tre passi: 1. la capisco (so spiegarla); 2. la so fare (supero la prova pratica della scheda senza video e senza aiuto); 3. la uso al lavoro (l’ho fatta su un altro progetto e qualcuno ha controllato). Su questo sito una competenza è conosciuta dal passo 2. I piani richiedono circa 170–310 ore in 9 mesi (39 settimane): 4,5–8 ore a settimana, secondo le mie stime. La roadmap mostra il totale del tuo piano. Porta al passo 2, non al livello esperto. Le prove sono una mia valutazione, non un esame ufficiale.</p><p><b>Discipline</b> Architettura, strutture e impianti imparano in parte le stesse competenze, ma ogni disciplina ha esercizi, risultati e prove propri. Un BIM specialist può indicare la sua disciplina: il piano prende anche le competenze di quella disciplina. Coordinator, manager, CDE manager e data manager hanno esercizi legati al loro lavoro. Norme e leggi sono uguali per tutti. Gli esercizi sono una mia valutazione. I modellatori MEP scelgono l’impianto principale: cambiano l’esercizio, il risultato e la prova, non i punteggi, perché la domanda per ogni impianto non è stata misurata. I junior che modellano già in Revit in un’altra disciplina possono indicarlo nel modulo MEP: Revit esce dal piano.</p><p><b>Strumenti e plugin</b> Inseriti solo se una pagina ufficiale del produttore li conferma. Una data o un prezzo non confermati sono indicati come “non verificato”.</p></div><p class=\"small muted\" style=\"max-width:75ch;margin-top:16px\">Scarica tutti i dati: <a href=\"radar.json\">radar.json</a>.</p>","#v-about [data-sub=privacy]":"<div class=\"method\"><div><h3>Chi lo realizza</h3><p>Mahsa Moradian, che sta costruendo la sua carriera verso il BIM data management in Italia. È un progetto indipendente e gratuito: nessun produttore lo sponsorizza, e i link a corsi e strumenti sono link normali, non di affiliazione.</p><h3 style=\"margin-top:18px\">Come è fatto</h3><p>La ricerca è svolta con l’aiuto di un assistente AI. I dati sono controllati sulla fonte indicata accanto ogni volta che è possibile; ciò che non è stato possibile verificare è indicato come “non verificato”. Gli errori restano possibili. Punteggi e pesi per ruolo sono valutazioni dell’autrice, secondo il metodo in <a href=\"#ref/method\">Come si decidono i giudizi</a>. Il sito viene rivisto ogni due settimane; la data dell’ultima revisione è nella pagina iniziale.</p></div><div><h3>Privacy</h3><p><b>Le visite</b> sono contate con <a href=\"https://www.goatcounter.com/\" target=\"_blank\" rel=\"noopener\">GoatCounter</a>, che dichiara di non usare cookie e di non tracciare i visitatori con identificativi univoci. Registra quale pagina o scheda viene aperta e poche azioni, come cambiare lingua, salvare un piano, finire una competenza o copiare una riga per il CV, non le tue scelte. Può registrare anche il sito da cui arrivi e il tuo browser, le dimensioni dello schermo, la lingua e il paese, ma non conserva il tuo indirizzo IP.</p><p><b>I caratteri</b> (Inter e Space Grotesk) sono serviti da questo sito: aprire una pagina non invia richieste a Google o ad altri servizi di font.</p><p><b>Ruolo, livello e obiettivo, il piano che salvi e le tue spunte, le competenze segnate come note, le competenze e i corsi che salvi, se hai chiuso l’invito alla newsletter, la data della tua ultima visita e quali novità erano già sul sito</b>, restano solo nel tuo browser, così il sito li ricorda la volta successiva. Non vengono inviati da nessuna parte. Un link o un’email creati da “Salvati” contengono solo i nomi degli elementi salvati. Il link della tua lista contiene ruolo, livello, obiettivo, competenze, spunte ed elementi salvati, non il tuo nome o la tua email; aprirlo non invia questi dati al sito, ma chi riceve il link può vederli.</p><p id=\"nlPrivacy\" hidden><b>Newsletter.</b> Se ti iscrivi, Mahsa Moradian (titolare del trattamento, <a href=\"mailto:newsletter@biviobim.com\">newsletter@biviobim.com</a>) usa il tuo indirizzo email solo per inviarti la newsletter, sulla base del tuo consenso (art. 6, par. 1, lett. a, GDPR). L’iscrizione vale solo dopo il clic sul link nell’email di conferma. L’indirizzo, la data e la prova del consenso sono conservati da <a href=\"https://www.brevo.com/legal/privacypolicy/\" target=\"_blank\" rel=\"noopener\">Brevo</a>, il servizio che invia le email; non sono venduti né usati per altro. Brevo conta aperture e clic come totali; non controllo che cosa apri o clicchi tu personalmente. Puoi revocare il consenso in ogni momento con il link presente in ogni email; l’indirizzo resta poi solo per non scriverti più, finché non ne chiedi la cancellazione. Puoi chiedere di vedere, correggere, cancellare o ricevere i tuoi dati scrivendo all’indirizzo qui sopra e puoi presentare un reclamo al <a href=\"https://www.garanteprivacy.it/\" target=\"_blank\" rel=\"noopener\">Garante per la protezione dei dati personali</a>.</p><p><b>Il feedback</b> passa da un modulo Google. Le risposte sono conservate da Google e lette solo dall’autrice. L’email è facoltativa.</p><p><a href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">Contatti e feedback</a></p></div></div>","#usefulQ":"<b>Questo sito ti è stato utile?</b>","#usefulBtns":"<button type=\"button\" data-v=\"yes\">Sì</button><button type=\"button\" data-v=\"no\">Non molto</button>","#usefulThanks":"Grazie! Vuoi dirci di più? <a href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">Lascia un feedback (2 minuti)</a>","footer .wrap":"Bivio BIM · di Mahsa Moradian · revisione ogni due settimane · <a href=\"https://docs.google.com/forms/d/e/1FAIpQLSf-yd_MGCUNgLLi4n1z4sXxIT5Dbux_o_kN7b2n-jPgO1uKEw/viewform\" target=\"_blank\" rel=\"noopener\">lascia un feedback</a> · <a href=\"#about\">chi sono</a> · <a href=\"#about/privacy\">privacy</a> · <a href=\"#about/policy\">linee editoriali</a> · <a href=\"https://github.com/Mahsa-Moradian/bivio-bim\">codice su GitHub</a><br><span class=\"fguides\">Guide: <a href=\"it/iso-19650/\">ISO 19650</a> · <a href=\"it/uni-11337/\">UNI 11337</a> · <a href=\"it/acdat-cde/\">ACDat (CDE)</a> · <a href=\"it/obbligo-bim/\">Obbligo BIM</a> · <a href=\"it/bim-coordinator/\">BIM coordinator in Italia</a> · <a href=\"it/consulente-bim/\">Consulente BIM</a> · <a href=\"it/quale-certificazione-bim/\">Quale certificazione BIM?</a> · <a href=\"it/lavoro-bim/\">Cosa chiedono gli annunci BIM</a></span>","#v-ref .sub a[data-s=week]":"Ultima revisione","#itBasics .facts":"<div class=\"fact\"><strong>2 milioni di €</strong>Dal 1° gennaio 2025 il BIM è obbligatorio nei lavori pubblici di importo stimato superiore a questa soglia, per le nuove opere e per gli interventi su costruzioni esistenti. Per gli edifici tutelati vale la soglia europea (5.404.000 € dal 1° gennaio 2026). D.Lgs. 36/2023 art. 43, come modificato dal D.Lgs. 209/2024. <a href=\"https://www.codiceappalti.it/DLGS_36_2023/Articolo_43__Metodi_e_strumenti_di_gestione_informativa_digitale_delle_costruzioni_/12649\">Fonte</a></div><div class=\"fact\"><strong>638 gare</strong>Procedure di gara BIM nel 2025, per 1.496 milioni di €: il 27% delle gare per servizi di ingegneria e architettura, contro il 13,2% del 2024 (9° rapporto OICE). <a href=\"https://www.lavoripubblici.it/news/gare-bim-2025-report-oice-crescita-digitalizzazione-ia-37838\">Fonte</a></div><div class=\"fact\"><strong>4 ruoli certificabili</strong>La UNI 11337-7 definisce BIM Specialist, BIM Coordinator, BIM Manager e CDE Manager, certificati secondo la UNI/PdR 78:2020. Modellatore e data manager non sono ruoli UNI. Una bozza di revisione, non in vigore, prevede sei ruoli. <a href=\"https://www.accredia.it/app/uploads/2020/03/Comunicato-Stampa-UNI-Accredia-BIM.-la-certificazione-e-la-valutazione-dei-professionisti-passa-per-la-UNI-PdR-78-03-03-2020.pdf\">Fonte</a></div>","#itBasics .pq":"Le basi: obbligo, gare e ruoli certificati"};
Object.assign(IT_STATIC, {"#v-plan [data-sub=saved] p.intro": "I corsi e le competenze che vuoi ritrovare, salvati con <b>☆ Salva</b>. Restano in questo browser e non vengono inviati da nessuna parte. Le competenze da spuntare sono nella <a href=\"#mine\">mia lista</a>.", "#v-new .sub a[data-s=italy]": "Italia adesso", "#v-new [data-sub=italy] p.intro": "Cosa è cambiato nel mercato BIM italiano nelle ultime settimane: norme e gare, domanda di lavoro ed eventi. Ogni voce ha una data e una fonte. Le voci sul lavoro sono <b>piccoli campioni da ricerche di offerte (Indeed e una precedente ricerca su LinkedIn di 25 annunci, letti con un assistente AI), non statistiche di mercato</b>. I post di LinkedIn non sono inclusi.", "#v-plan [data-sub=videos] p.intro": "<b>Facoltativo.</b> Brevi video gratuiti per farsi una prima idea di una competenza. Comincia dai <a href=\"#plan/courses\">corsi</a>.", "#v-plan [data-sub=videos] details.crank": "<summary>Come sono scelti e controllati i video</summary><p>La raccomandazione principale sono la tua roadmap e i <a href=\"#plan/courses\">corsi</a>. Questi video gratuiti su YouTube sono solo un’introduzione rapida a una competenza. Vengono da canali ufficiali (l’organizzazione che cura la norma o il prodotto), da canali italiani o da docenti il cui video copre il passo dall’inizio alla fine. Esistenza, titolo e canale sono confermati tramite il servizio ufficiale oEmbed di YouTube. Quando la scheda dice che cosa insegna il video, l’informazione viene dalla descrizione e dai capitoli del video o dalla pagina di chi lo pubblica; <b>i video non sono stati guardati per intero</b> e non sono ordinati per popolarità.</p><p>I video sono collegati, non incorporati: su questo sito non si carica nessun player YouTube né tracciamento di Google. Un passo senza un video abbastanza buono lo dice e propone una ricerca su YouTube. Titoli e canali sono riportati come su YouTube; molti video sono in inglese.</p>"});
Object.assign(IT_STATIC, {"#needs": "<h2>Che cos’altro vuoi sapere?</h2><div class=\"ngrid\"><a href=\"it/quale-certificazione-bim/\"><b>Quale certificazione mi serve?</b><span>UNI, ISO 19650, buildingSMART o Autodesk: rispondi a tre domande.</span></a><a href=\"it/lavoro-bim/\"><b>Che cosa chiedono le aziende italiane?</b><span id=\"homeJobsP\">Software, norme ed esperienza contati negli annunci pubblici.</span></a><a href=\"it/consulente-bim/\"><b>Posso lavorare nel BIM senza modellare sempre?</b><span>Che cosa fa un consulente BIM e come arrivarci.</span></a></div>"});
Object.assign(IT_STATIC, {"#newTo": "<b>Che cos’è il BIM?</b> <a href=\"it/cos-e-il-bim/\">Guarda un esempio semplice</a>"});
Object.assign(IT_STATIC, {"#jobsLink": "<span><b><a href=\"it/lavoro-bim/\">Cosa chiedono gli annunci di lavoro BIM in Italia</a></b><br>Software, norme ed esperienza contati negli annunci pubblici, con un aggiornamento ogni due settimane. Un piccolo campione, non una statistica di mercato.</span>"});
Object.assign(IT_STATIC, {"#nlText": "<h2>Iscriviti alla newsletter di Bivio BIM</h2>\n      <p>Le novità del BIM in Italia: norme, strumenti e cosa chiedono gli annunci di lavoro. Gratis, in italiano o in inglese. Scrivo solo quando ci sono novità, mai più di una volta ogni due settimane. Puoi disiscriverti da ogni email.</p>\n      <p class=\"small muted\">Il tuo indirizzo serve solo per questa newsletter. <a href=\"#about/privacy\">Privacy</a></p>", "#nlBtn": "Iscriviti"});
// Newsletter sign-up pages (Brevo, one per language). The section and its privacy text stay hidden while a link is empty
const NEWSLETTER = {en: 'https://f4856fb9.sibforms.com/serve/MUIFAF6I-8JBoQlKUB6zbV30EP0CmjWxNGrwxhHUMm_7NpcIa4GOF6Pvw0e70oG844mYmqafNeQA8VIXm1FXM7HrddrpzP0cn5XUbQ7X0I9tJNj2L0pqYVJxXPwWD0MUVoZ7eB_DptAW4p92M2nHf3SnnV9sazjGLousgrkdHTt1jKVWfz_6mJ_6tJCh6YEU5dgTcUP18CiGy_HP9w==', it: 'https://f4856fb9.sibforms.com/serve/MUIFAEXo8ZymHUhnElCF613j-G0whV615uthHXTaQ5oHB_ywNmY2RytVjCXfbaTMRBfvAGxcdlJD35VWU5ibwGNQrcUqolus3E60wey1qMJ9gTjPh5WJUKAsH-oEobI1hD_RdH9X0CNJgciDwL__ZnB4k4Zo8tfy1jsj6JAl1rBFDzwSzmkD_b0R4jJwaD9yYiLYTnDRWVfuwLBqqg=='};
const EN_STATIC = {};
const fmtDate = d => { if (d === 'date not stated by the sources') return LANG === 'it' ? 'data non indicata dalle fonti' : d; const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || ''); if (!m) return d || ''; const mon = (LANG === 'it' ? ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'] : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])[+m[2]-1]; return (m[3] ? (+m[3]) + ' ' : '') + mon + ' ' + m[1]; };

let DATA = null, filter = 'all';

// Goals that would repeat the plan of the current role are not offered: "next role" for BIM managers and BIM data managers, "BIM data" for BIM data managers
const NO_GOAL = {mgr: ['next'], dm: ['next','data']};
// "Start working in BIM" is for juniors in the roles people start from. It gives the same plan as "grow": only the words differ
const canStart = (role, level) => level === 'junior' && (role === 'spec' || role.startsWith('mod-'));
const goalOf = (role, goal, level) => !goal || (NO_GOAL[role] || []).includes(goal) || (goal === 'start' && !canStart(role, level)) ? 'grow' : goal;
const isGrow = st => st.goal === 'grow' || st.goal === 'start';
let goalOpts = null;
function syncGoals(){
  const g = $('#goal'), src = LANG === 'it' ? IT_STATIC : EN_STATIC, role = $('#role').value, level = $('#level').value; goalOpts = goalOpts || [...g.options];
  goalOpts.forEach(o => { const txt = src[`#goal option[value=${o.value}]`]; if (txt) o.innerHTML = txt; });
  const v = goalOf(role, g.value, level);
  g.replaceChildren(...goalOpts.filter(o => goalOf(role, o.value, level) === o.value)); g.value = v;
  const y = $('#sys'), own = SYS_OF[role] || [], was = own.includes(y.value) ? y.value : 'all';
  y.replaceChildren(...['all'].concat(own).map(k => new Option(k === 'all' ? (role === 'spec' ? tr('All / not sure','Tutte / non so') : tr('All / not sure','Tutti / non so')) : tr(...(role === 'spec' ? SPEC_DISC_L[k] : MEP_SYS[k].l)), k))); y.value = was;
}
// Work experience needed before a UNI 11337-7 exam: general technical work and BIM work. "now" is one certification body's rules (NQA Italia, RP01 rev. 15);
// "draft" is the revision UNI1613830, not in force. Update both when the new standard is published
const CERT_REQ = {
  spec: {now: ['6 months of technical work and 3 months of BIM work','6 mesi di lavoro tecnico e 3 mesi di lavoro BIM'], draft: ['1 year and 1 year','1 anno e 1 anno']},
  coord: {now: ['3 years of technical work and 1 year of BIM work','3 anni di lavoro tecnico e 1 anno di lavoro BIM'], draft: ['5 years and 1 year','5 anni e 1 anno']},
  mgr: {now: ['5 years of technical work and 1 year of BIM work','5 anni di lavoro tecnico e 1 anno di lavoro BIM'], draft: ['5 years and 2 years','5 anni e 2 anni']},
  cde: {now: ['3 years of technical work and 1 year of BIM work','3 anni di lavoro tecnico e 1 anno di lavoro BIM'], draft: ['the same','gli stessi anni']}
};
const certNote = st => {
  if (st.goal !== 'cert') return '';
  const id = CERT_REQ[st.role] ? st.role : 'spec', r = CERT_REQ[id], name = {spec:'BIM Specialist', coord:'BIM Coordinator', mgr:'BIM Manager', cde:'CDE Manager'}[id];
  const c = (DATA.courses || []).find(x => x.kind === 'certification' && /^NQA/.test(x.provider));
  const early = st.level === 'junior' && id !== 'spec' ? tr(' With 0–2 years of work you probably cannot take this exam yet: the BIM Specialist exam comes first.',' Con 0–2 anni di lavoro probabilmente non puoi ancora sostenere questo esame: prima viene quello da BIM Specialist.')
    : st.level === 'mid' && id === 'mgr' ? tr(' Count your years before you book the exam.',' Conta i tuoi anni prima di prenotare l’esame.') : '';
  return `<b>${tr('Experience you need for the exam.','Esperienza richiesta per l’esame.')}</b> ${esc(name)}: ${esc(tr(...r.now))}${c ? ` (<a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${tr('NQA Italia rules','regole NQA Italia')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>${tr('; other bodies can differ','; altri enti possono avere regole diverse')})` : ''}.${esc(early)} ${tr('Studying does not replace this experience.','Lo studio non sostituisce questa esperienza.')} ${tr('A draft of the new standard asks for','Una bozza della nuova norma chiede')} ${esc(tr(...r.draft))}: <a href="#skill/uni11337">${tr('see what is changing','vedi cosa cambia')}</a>.`;
};
// true once the visitor has made a choice: until then every plan on the page is only an example
let CHOSE = false;
const isExample = () => !CHOSE && !ROAD;
// Second choice on the form: MEP modelers choose their main system, BIM specialists their discipline
const SYS_OF = {'mod-mep': ['hvac','plumb','elec','fire'], spec: ['arc','str','mep']};
const SPEC_DISC_L = {arc: ['Architecture','Architettura'], str: ['Structure','Strutture'], mep: ['MEP systems','Impianti (MEP)']};
// The visitor's own discipline (arc, str or mep), or null for the roles that work across disciplines
const workDisc = st => ({'mod-arc':'arc','mod-str':'str','mod-mep':'mep'})[st.role] || (st.role === 'spec' && st.sys !== 'all' ? st.sys : null);
let AS = null; // the road's own profile, while its texts are built (see asRoad)
function state(){
  const role = AS ? AS.role : $('#role').value, level = AS ? AS.level : $('#level').value, goal = goalOf(role, AS ? AS.goal : $('#goal').value, level);
  let target = role;
  if (goal === 'next') target = ROLES[role].next;
  if (goal === 'data') target = 'dm';
  const pick = AS ? AS.sys : $('#sys').value, sys = (SYS_OF[role] || []).includes(pick) ? pick : 'all';
  return {role, level, goal, target, sys, known: knownSet()};
}
// Skills the visitor already knows: kept only in this browser; they leave the plan and the next skill takes their place
function knownSet(){ try { return new Set(JSON.parse(localStorage.getItem('aecKnown') || '[]')); } catch(e) { return new Set(); } }
function toggleKnown(id){ const k = knownSet(); k.has(id) ? k.delete(id) : k.add(id); try { localStorage.setItem('aecKnown', JSON.stringify([...k])); } catch(e) {} }
// A skill on the visitor's saved list is ticked there, so it links to the list instead of "I already know this"
const knownBtn = id => { if (onRoad(id)) return `<a class="savebtn ghost" href="#mine">${ic(stepOf(id) === 3 ? 'fit' : 'map')}${esc(tr('On your list','Nella tua lista'))} · ${esc(stepsL(id))}</a>`; const on = knownSet().has(id); return `<button type="button" class="savebtn ghost knownbtn" data-known="${esc(id)}" aria-pressed="${on}">${ic('fit')}${on ? tr('I know this (undo)','La conosco (annulla)') : tr('I already know this','La conosco già')}</button>`; };
// Level changes the score a little: juniors first learn the tools, mid level coordination and standards, seniors management, data and automation
const LEVEL_ADJ = {
  junior: {'Modelling & coordination': 2},
  mid: {'Standards & methods': 1, 'Regulation': 1, 'openBIM': 1, 'BIM management': 1, 'Modelling & coordination': -2},
  senior: {'Modelling & coordination': -5, 'Standards & methods': -2, 'Regulation': -2, 'Data management': 2, 'BIM management': 2, 'Data & analytics': 2, 'Automation & coding': 1, 'Cloud data platforms': 1}
};
// Exceptions by skill: clash detection is coordination work, so it keeps its value at mid and senior level; Revit drops further at mid level
const LEVEL_ADJ_ID = {mid: {revit: -3, clash: 0, mepopenings: 0}, senior: {revit: -5, clash: 0, mepopenings: 0}};
const levelAdj = (t, level) => { const x = (LEVEL_ADJ_ID[level] || {})[t.id]; return x !== undefined ? x : (LEVEL_ADJ[level] || {})[t.cat] || 0; };
// Mid and senior modelers already model: for them the Revit skill is the advanced part
const ADV_REVIT = () => ({topic: tr('Advanced Revit (templates, shared families, worksharing set-up)','Revit avanzato (template, famiglie condivise, impostazione del worksharing)'),
  next: tr('Build or clean up your team\'s template and 3 shared families with consistent parameters; set up worksharing for a project and check the model with a short audit.','Crea o sistema il template del tuo team e 3 famiglie condivise con parametri coerenti; imposta il worksharing di un progetto e controlla il modello con un breve audit.')});
// Plans: one path of learning per role, level and goal, in study order. The profession decides the path: first the core work of the role,
// then checking and exchanging it, then the work with others or the next role. Job adverts do not choose or order these skills.
// Basis: the tasks of UNI 11337-7 for specialist, coordinator, manager and CDE manager; the order, the modelers and the data manager are the author's judgement.
const PATHS = {
  'mod-arc': {
    junior: {grow:'revit arcfam arcdocs qaqc clash scan2bim', next:'revit arcfam arcdocs qaqc clash iso19650', cert:'revit arcdocs uni11337 iso19650 arcfam qaqc', data:'revit arcdocs dynamo qaqc powerbi python'},
    mid: {grow:'revit scan2bim qaqc dynamo ifc43 clash', next:'revit qaqc clash ifc43 iso19650 scan2bim', cert:'uni11337 iso19650 revit qaqc clash ifc43', data:'dynamo qaqc powerbi ifc43 python sql'},
    senior: {grow:'revit qaqc dynamo scan2bim ifc43 cde', next:'qaqc clash ifc43 iso19650 cde dynamo', cert:'uni11337 iso19650 qaqc clash ifc43 cde', data:'dynamo qaqc python ifc43 ids powerbi'}},
  'mod-str': {
    junior: {grow:'revit strdocs tekla ifc43 qaqc clash', next:'revit strdocs tekla ifc43 qaqc iso19650', cert:'revit strdocs uni11337 iso19650 tekla qaqc', data:'revit strdocs dynamo qaqc powerbi python'},
    mid: {grow:'revit strdocs tekla ifc43 qaqc dynamo', next:'strdocs tekla ifc43 qaqc clash iso19650', cert:'uni11337 iso19650 strdocs tekla ifc43 qaqc', data:'dynamo qaqc powerbi ifc43 python sql'},
    senior: {grow:'revit tekla ifc43 qaqc dynamo cde', next:'tekla qaqc clash ifc43 iso19650 cde', cert:'uni11337 iso19650 tekla ifc43 qaqc clash', data:'dynamo qaqc python ifc43 ids powerbi'}},
  'mod-mep': {
    junior: {grow:'revit revitmep mepparams mepopenings qaqc clash', next:'revit revitmep mepparams mepopenings clash iso19650', cert:'revit revitmep uni11337 iso19650 mepparams mepopenings', data:'revit revitmep mepparams dynamo powerbi python'},
    mid: {grow:'mepparams mepopenings clash revit qaqc dynamo', next:'mepparams mepopenings clash qaqc ifc43 iso19650', cert:'uni11337 iso19650 mepparams mepopenings clash qaqc', data:'mepparams dynamo qaqc powerbi python sql'},
    senior: {grow:'revit mepparams mepopenings qaqc dynamo cde', next:'mepopenings clash qaqc ifc43 iso19650 cde', cert:'uni11337 iso19650 mepopenings clash qaqc cde', data:'mepparams dynamo qaqc python ids powerbi'}},
  spec: {
    junior: {grow:'revit qaqc ifc43 clash iso19650 dynamo', next:'revit clash qaqc ifc43 solibri iso19650', cert:'revit qaqc uni11337 iso19650 ifc43 clash', data:'revit qaqc dynamo ifc43 powerbi python'},
    mid: {grow:'revit qaqc ifc43 clash infoplans dynamo', next:'clash solibri ifc43 iso19650 infoplans uni11337', cert:'uni11337 iso19650 infoplans qaqc ifc43 clash', data:'dynamo qaqc ifc43 powerbi python sql'},
    senior: {grow:'revit qaqc ifc43 infoplans dynamo python', next:'clash solibri infoplans cde uni11337 bimorg', cert:'uni11337 iso19650 infoplans qaqc clash cde', data:'dynamo qaqc powerbi python sql ids'}},
  coord: {
    junior: {grow:'revit clash qaqc ifc43 solibri iso19650', next:'clash solibri ifc43 iso19650 uni11337 infoplans', cert:'uni11337 iso19650 clash qaqc ifc43 infoplans', data:'qaqc ifc43 dynamo powerbi python sql'},
    mid: {grow:'clash solibri ifc43 iso19650 infoplans cde', next:'solibri iso19650 uni11337 infoplans cde bimorg', cert:'uni11337 iso19650 infoplans clash solibri cde', data:'qaqc ifc43 powerbi sql python ids'},
    senior: {grow:'clash solibri infoplans qaqc cde ifc43', next:'infoplans bimorg qaqc cde assetinfo powerbi', cert:'uni11337 iso19650 infoplans clash qaqc cde', data:'qaqc ids powerbi python cde assetinfo'}},
  mgr: {
    junior: {grow:'iso19650 uni11337 infoplans cde qaqc bimorg', cert:'uni11337 iso19650 art43 infoplans cde qaqc', data:'iso19650 qaqc cde powerbi assetinfo sql'},
    mid: {grow:'iso19650 uni11337 art43 infoplans bimorg qaqc', cert:'uni11337 iso19650 art43 infoplans bimorg cde', data:'qaqc powerbi cde assetinfo sql python'},
    senior: {grow:'infoplans bimorg qaqc cde assetinfo powerbi', cert:'uni11337 iso19650 infoplans bimorg qaqc cde', data:'powerbi qaqc assetinfo bimorg cde sql'}},
  cde: {
    junior: {grow:'iso19650 cde accadmin qaqc infoplans powerbi', next:'iso19650 cde accadmin infoplans uni11337 bimorg', cert:'uni11337 iso19650 cde accadmin infoplans qaqc', data:'iso19650 cde qaqc powerbi sql python'},
    mid: {grow:'iso19650 cde accadmin infoplans qaqc assetinfo', next:'iso19650 cde infoplans uni11337 art43 bimorg', cert:'uni11337 iso19650 cde infoplans accadmin art43', data:'cde accadmin qaqc powerbi sql python'},
    senior: {grow:'cde accadmin qaqc infoplans assetinfo powerbi', next:'cde infoplans bimorg qaqc assetinfo accadmin', cert:'uni11337 iso19650 cde infoplans qaqc assetinfo', data:'cde qaqc powerbi sql python ifc43'}},
  dm: {
    junior: {grow:'qaqc ifc43 powerbi sql python ids', cert:'uni11337 iso19650 cde qaqc ifc43 ids'},
    mid: {grow:'qaqc ifc43 ids sql python assetinfo', cert:'uni11337 iso19650 cde qaqc ifc43 infoplans'},
    senior: {grow:'qaqc ids sql python ifcopenshell assetinfo', cert:'uni11337 iso19650 cde qaqc ids infoplans'}}
};
// A BIM specialist who names a discipline gets the skills of that discipline too (UNI 11337-7 describes the specialist as working in one discipline)
const SPEC_PATHS = {
  arc: {junior: {grow:'revit arcfam arcdocs qaqc ifc43 clash', next:'revit arcfam qaqc clash ifc43 solibri', cert:'revit arcdocs uni11337 iso19650 qaqc ifc43'}, mid: {grow:'revit scan2bim qaqc ifc43 clash infoplans'}, senior: {grow:'revit scan2bim qaqc ifc43 infoplans dynamo'}},
  str: {junior: {grow:'revit strdocs tekla qaqc ifc43 clash', next:'revit strdocs qaqc clash ifc43 solibri', cert:'revit strdocs uni11337 iso19650 qaqc ifc43'}, mid: {grow:'revit tekla qaqc ifc43 clash infoplans'}, senior: {grow:'revit tekla qaqc ifc43 infoplans dynamo'}},
  mep: {junior: {grow:'revit revitmep mepparams mepopenings qaqc clash', next:'revit revitmep mepopenings qaqc clash solibri', cert:'revit revitmep uni11337 iso19650 mepparams qaqc'}, mid: {grow:'mepparams mepopenings qaqc clash ifc43 infoplans', data:'mepparams dynamo qaqc powerbi python sql'}, senior: {grow:'revit mepparams mepopenings qaqc infoplans dynamo', data:'mepparams dynamo qaqc powerbi python ids'}}
};
const pathsOf = st => ({...PATHS[st.role][st.level], ...(st.role === 'spec' && SPEC_PATHS[st.sys] ? SPEC_PATHS[st.sys][st.level] : {})});
const pathOf = st => { const r = pathsOf(st); return (r[isGrow(st) ? 'grow' : st.goal] || r.grow).split(' '); };
// After the path: the other steps of the same role and level, then (modelers) AutoCAD, a side skill. They take the place of a skill marked as known
const reserveOf = st => Object.values(pathsOf(st)).flatMap(p => p.split(' ')).concat(ROLEGRP(st.role) === 'mod' ? 'autocad' : []);
// Value for the role: for the data goal, two thirds BIM data manager and one third your current role, so the path starts from what you do now
function roleValue(t, target, st){
  if (st && st.goal === 'data' && st.role !== 'dm') return Math.round((t.w[ROLES[st.role].w] + 2*t.w.dm) / 3 + 1e-9);
  return t.w[ROLES[target].w];
}
// Next step by role: some skills need a different first step for modelers than for managers
const ROLEGRP = r => /^mod-/.test(r) ? 'mod' : r;
// One plain line per skill: what it is. Shown in the plan, on the radar and in the skills list (English, Italian)
const DEF = {"arcfam": ["making the doors, windows and facade elements of a project as adjustable Revit components (families)", "creare porte, finestre ed elementi di facciata di un progetto come componenti Revit regolabili (famiglie)"],
  "arcdocs": ["getting plans, sections, details and schedules out of the model, ready for a sheet", "ricavare dal modello piante, sezioni, dettagli e abachi pronti per la tavola"],
  "strdocs": ["modelling reinforcement and getting formwork and reinforcement drawings and bar lists out of the model", "modellare le armature e ricavare dal modello carpenterie, tavole di armatura e distinte dei ferri"],
  "iso19650": ["the international standards for managing project information: who asks for it, who delivers it and when", "le norme internazionali per gestire le informazioni di un progetto: chi le chiede, chi le consegna e quando"],
  "cde": ["CDE (Common Data Environment, in Italian ACDat): the shared online place where a project team stores, checks and approves its files", "ACDat (Ambiente di Condivisione dei Dati, in inglese CDE): lo spazio online condiviso dove il team salva, controlla e approva i file del progetto"],
  "uni11337": ["the Italian standards for BIM; Part 7 describes the BIM roles that people can certify", "le norme italiane sul BIM; la parte 7 descrive i ruoli BIM che si possono certificare"],
  "art43": ["the Italian law that makes BIM mandatory for many public works", "la legge italiana che rende obbligatorio il BIM in molti lavori pubblici"],
  "ifc43": ["IFC: the open file format for exchanging BIM models between different software", "IFC: il formato aperto per scambiare modelli BIM tra software diversi"],
  "python": ["a programming language, used here to read, check and report model data", "un linguaggio di programmazione, qui usato per leggere, controllare e riassumere i dati dei modelli"],
  "qaqc": ["QA/QC (quality assurance and quality control): rules and checks that keep the data in your models correct and complete", "QA/QC (assicurazione e controllo della qualità): regole e controlli che mantengono corretti e completi i dati dei modelli"],
  "powerbi": ["Microsoft's tool for building charts and dashboards from data", "lo strumento di Microsoft per creare grafici e dashboard dai dati"],
  "sql": ["the language used to ask questions to a database", "il linguaggio per interrogare un database"],
  "ids": ["IDS: an open file that lists the information a model must contain, so software can check it", "IDS: un file aperto che elenca le informazioni che un modello deve contenere, così un software può controllarle"],
  "pyrevit": ["tools for writing your own commands inside Revit", "strumenti per scrivere comandi propri dentro Revit"],
  "assetinfo": ["the information an owner needs to run a building after it is finished", "le informazioni che servono al proprietario per gestire l’edificio dopo la fine dei lavori"],
  "dynamo": ["a visual programming tool that automates tasks in Revit", "uno strumento di programmazione visuale che automatizza attività in Revit"],
  "iso7817": ["a way to say how much detail and information a model needs, and for what purpose", "un modo per definire quanto dettaglio e quante informazioni servono in un modello, e per quale scopo"],
  "bsdd": ["a free online dictionary of shared names for building objects and their properties", "un dizionario online gratuito di nomi condivisi per oggetti edilizi e proprietà"],
  "bcf": ["BCF: an open format for sending model issues and comments between software", "BCF: un formato aperto per scambiare problemi e commenti sui modelli tra software"],
  "ifcopenshell": ["free tools for reading and editing IFC models, with code (IfcOpenShell) or inside Blender (Bonsai)", "strumenti gratuiti per leggere e modificare modelli IFC, con il codice (IfcOpenShell) o dentro Blender (Bonsai)"],
  "mcp": ["MCP: a way to connect AI assistants to software such as Revit", "MCP: un modo per collegare gli assistenti AI a software come Revit"],
  "aecdm": ["Autodesk's service for reading model data from the cloud with code", "il servizio di Autodesk per leggere con il codice i dati dei modelli nel cloud"],
  "speckle": ["a platform for sharing model data between different design tools", "una piattaforma per condividere i dati dei modelli tra strumenti diversi"],
  "twins": ["digital copies of buildings connected to real data, such as sensors", "copie digitali di edifici collegate a dati reali, per esempio sensori"],
  "ifc5": ["the next version of the IFC format, still in development", "la prossima versione del formato IFC, ancora in sviluppo"],
  "cam": ["CAM (Criteri Ambientali Minimi): the environmental rules that Italian public building works must follow", "CAM (Criteri Ambientali Minimi): le regole ambientali da rispettare nei lavori edili pubblici"],
  "scan2bim": ["turning laser scans of an existing building into a BIM model", "trasformare le scansioni laser di un edificio esistente in un modello BIM"],
  "solibri": ["software that checks BIM models against a set of rules", "un software che controlla i modelli BIM con una serie di regole"],
  "accadmin": ["setting up projects, folders and permissions in Autodesk's cloud platform", "configurare progetti, cartelle e permessi nella piattaforma cloud di Autodesk"],
  "cobie": ["COBie: a standard table for handing over building data to the people who maintain the building", "COBie: una tabella standard per consegnare i dati dell’edificio a chi lo gestisce"],
  "revit": ["Autodesk's software for building 3D models that also contain information", "il software di Autodesk per creare modelli 3D che contengono anche informazioni"],
  "clash": ["finding places where elements of different disciplines collide, such as a duct through a beam", "trovare i punti dove elementi di discipline diverse si scontrano, per esempio un canale che attraversa una trave"],
  "revitmep": ["modelling ducts, pipes and electrical systems so that they are really connected", "modellare canali, tubi e impianti elettrici in modo che siano davvero collegati"],
  "mepparams": ["the information inside MEP objects, and the tables that list it", "le informazioni dentro gli oggetti impiantistici e gli abachi che le elencano"],
  "mepopenings": ["agreeing the holes that ducts and pipes need in walls, slabs and beams", "concordare i fori che canali e tubi richiedono in muri, solai e travi"],
  "infoplans": ["three documents about project information: what the client asks (capitolato informativo), what the bidder offers (oGI) and how the winner will do it (pGI)", "tre documenti sulle informazioni di progetto: cosa chiede il committente (capitolato informativo), cosa offre il concorrente (oGI) e come lo farà chi vince (pGI)"],
  "bimorg": ["how a company organises its BIM work: roles, rules, training and tools", "come un’azienda organizza il lavoro BIM: ruoli, regole, formazione e strumenti"],
  "autocad": ["the classic 2D drawing software: Italian firms still use it for details, old drawings and DWG files to exchange", "il classico software di disegno 2D: gli studi italiani lo usano ancora per dettagli, vecchie tavole e file DWG da scambiare"],
  "tekla": ["software for detailed models of steel and concrete structures, down to connections and rebar", "software per modelli dettagliati di strutture in acciaio e calcestruzzo, fino a collegamenti e armature"]};
const defOf = t => tr(...(DEF[t.id] || ['','']));
// The same in a few words, shown under the skill's name on the first page, in the plan, on the to-do list and in the courses
const DEF_SHORT = {"arcfam": ["doors, windows and facades you can adjust", "porte, finestre e facciate regolabili"],
  "arcdocs": ["plans, sections and schedules from the model", "piante, sezioni e abachi dal modello"],
  "strdocs": ["rebar, formwork drawings and bar lists", "armature, carpenterie e distinte dei ferri"],
  "iso19650": ["the rules for managing project information", "le regole per gestire le informazioni di progetto"],
  "cde": ["the shared online place for project files", "lo spazio online condiviso per i file di progetto"],
  "uni11337": ["the Italian BIM standards and certified roles", "le norme italiane sul BIM e i ruoli certificati"],
  "art43": ["the law that makes BIM mandatory", "la legge che rende obbligatorio il BIM"],
  "ifc43": ["the open format for exchanging BIM models", "il formato aperto per scambiare modelli BIM"],
  "python": ["a programming language for model data", "un linguaggio di programmazione per i dati dei modelli"],
  "qaqc": ["checks that keep model data correct", "controlli che mantengono corretti i dati dei modelli"],
  "powerbi": ["charts and dashboards from your data", "grafici e dashboard dai tuoi dati"],
  "sql": ["the language for asking questions to a database", "il linguaggio per interrogare un database"],
  "ids": ["a file that says what a model must contain", "un file che dice cosa deve contenere un modello"],
  "pyrevit": ["your own commands inside Revit", "comandi creati da te dentro Revit"],
  "assetinfo": ["the data an owner needs to run a building", "i dati che servono per gestire un edificio"],
  "dynamo": ["visual programming that automates Revit tasks", "programmazione visuale per automatizzare Revit"],
  "iso7817": ["how much detail a model needs, and why", "quanto dettaglio serve in un modello, e perché"],
  "bsdd": ["a shared dictionary for building objects", "un dizionario condiviso per gli oggetti edilizi"],
  "bcf": ["an open format for model comments", "un formato aperto per i commenti sui modelli"],
  "ifcopenshell": ["free tools for reading and editing IFC models", "strumenti gratuiti per leggere e modificare modelli IFC"],
  "mcp": ["AI assistants connected to Revit", "assistenti AI collegati a Revit"],
  "aecdm": ["reading Autodesk cloud model data with code", "leggere con il codice i dati dei modelli nel cloud Autodesk"],
  "speckle": ["model data shared between design tools", "dati dei modelli condivisi tra strumenti diversi"],
  "twins": ["digital copies of buildings with real data", "copie digitali di edifici con dati reali"],
  "ifc5": ["the next IFC version, still in development", "la prossima versione di IFC, ancora in sviluppo"],
  "cam": ["environmental rules for public building works", "regole ambientali per i lavori edili pubblici"],
  "scan2bim": ["from laser scans to a BIM model", "dalle scansioni laser a un modello BIM"],
  "solibri": ["software that checks models against rules", "software che controlla i modelli con delle regole"],
  "accadmin": ["setting up projects in Autodesk’s cloud", "configurare i progetti nel cloud di Autodesk"],
  "cobie": ["a table for handing over building data", "una tabella per consegnare i dati dell’edificio"],
  "revit": ["Autodesk’s software for BIM models", "il software di Autodesk per i modelli BIM"],
  "clash": ["finding where building elements collide", "trovare dove gli elementi dell’edificio si scontrano"],
  "revitmep": ["ducts, pipes and cables that really connect", "canali, tubi e impianti davvero collegati"],
  "mepparams": ["the information inside MEP objects", "le informazioni dentro gli oggetti impiantistici"],
  "mepopenings": ["agreeing the holes for ducts and pipes", "concordare i fori per canali e tubi"],
  "infoplans": ["what the client asks and how the team answers", "cosa chiede il committente e come risponde il team"],
  "bimorg": ["how a company organises its BIM work", "come un’azienda organizza il lavoro BIM"],
  "autocad": ["2D drawings, and DWG files from Revit", "disegni 2D e file DWG da Revit"],
  "tekla": ["detailed steel and concrete models", "modelli dettagliati di acciaio e calcestruzzo"]};
const shortOf = t => (ownText(t, state(), 'b') || tr(...(DEF_SHORT[t.id] || ['','']))).replace(/^./, c => c.toUpperCase());
// Rough study hours from the learning times on the cards: a few weeks = 15 h, 1–3 months = 43 h, 3 months or more = 70 h (about 5 h a week)
const HOURS = {Low: 15, Medium: 43, High: 70};
const planHours = ph => ph.flatMap(p => [p.m, p.s]).filter(Boolean).reduce((s, t) => s + HOURS[t.effort], 0);
// "You know it when you can ...": one practical test per skill (English, Italian). The author's judgement, not an official exam
const KNOW = {
  "arcfam": ["make a door or window family that keeps working when the size changes, with the right symbol in plan", "creare una famiglia di porta o finestra che funziona anche quando cambiano le misure, con il simbolo corretto in pianta"],
  "arcdocs": ["produce a plan, a section and a door schedule from a model, change the model, and see every drawing still correct", "produrre da un modello una pianta, una sezione e un abaco delle porte, cambiare il modello e trovare ancora tutto corretto"],
  "strdocs": ["reinforce a column and a beam from an engineer's drawing, and get a sheet and a bar list that match it", "armare un pilastro e una trave dal disegno dello strutturista, e ricavarne una tavola e una distinta che corrispondono"],
  "iso19650": ["explain, on a real project, who asks for the information, who delivers it, and which checks happen before a file is shared", "spiegare, su un progetto reale, chi chiede le informazioni, chi le consegna e quali controlli si fanno prima di condividere un file"],
  "cde": ["take one file from work in progress to published, with the right name, status and approvals, and explain every step", "portare un file dallo stato di lavorazione alla pubblicazione, con nome, stato e approvazioni corretti, e spiegare ogni passaggio"],
  "uni11337": ["say which UNI 11337-7 role does each task on a project you know, and check yourself against the requirements of the role you want", "dire quale ruolo della UNI 11337-7 svolge ogni attività di un progetto che conosci, e confrontarti con i requisiti del ruolo che vuoi"],
  "art43": ["read a real public tender and say if BIM is mandatory, which documents are required and where the rule is written", "leggere una gara pubblica reale e dire se il BIM è obbligatorio, quali documenti servono e dove è scritta la regola"],
  "ifc43": ["export a model to IFC, open it in another program, and find and fix what was lost or classified wrongly", "esportare un modello in IFC, aprirlo in un altro programma, e trovare e correggere ciò che è andato perso o è classificato male"],
  "python": ["write, without copying a tutorial, a script that reads a model export, finds errors and saves a report, and explain every line", "scrivere, senza copiare un tutorial, uno script che legge un export del modello, trova gli errori e salva un report, e spiegarne ogni riga"],
  "qaqc": ["check a model you did not make, list its errors and say who must fix each one", "controllare un modello che non hai fatto tu, elencarne gli errori e dire chi deve correggere ciascuno"],
  "powerbi": ["build a dashboard from a new export that a colleague can read without your help", "costruire da un nuovo export una dashboard che un collega capisce senza il tuo aiuto"],
  "sql": ["write, without help, a query that joins two tables and finds missing or different values", "scrivere, senza aiuto, una query che unisce due tabelle e trova valori mancanti o diversi"],
  "ids": ["write the requirements for one element type in an IDS file, test it on a good and a bad IFC, and get the right result both times", "scrivere in un file IDS i requisiti di un tipo di elemento, provarlo su un IFC corretto e uno sbagliato, e ottenere il risultato giusto in entrambi i casi"],
  "pyrevit": ["write a small read-only command that also works on a project that is not yours and gives a clear message when something is wrong", "scrivere un piccolo comando in sola lettura che funziona anche su un progetto non tuo e dà un messaggio chiaro se qualcosa non va"],
  "assetinfo": ["turn a client's maintenance needs into a list of required fields, and check if a model contains them", "trasformare le esigenze di manutenzione di un committente in un elenco di campi richiesti, e controllare se un modello li contiene"],
  "dynamo": ["build a graph from an empty page that saves time on a real task, and repair it when it fails on another model", "costruire da zero un grafo che fa risparmiare tempo su un’attività reale, e correggerlo quando non funziona su un altro modello"],
  "iso7817": ["define, for three element types, which geometry, data and documents are needed, for whom and why", "definire, per tre tipi di elemento, quale geometria, quali dati e quali documenti servono, per chi e perché"],
  "bsdd": ["find the right class for ten elements and link its properties to your model parameters", "trovare la classe giusta per dieci elementi e collegare le sue proprietà ai parametri del modello"],
  "bcf": ["send an issue from one program, open it in another, answer it and close it without losing the comments", "inviare una segnalazione da un programma, aprirla in un altro, rispondere e chiuderla senza perdere i commenti"],
  "ifcopenshell": ["write a script that finds the IFC elements without a required property, and test it on two different models", "scrivere uno script che trova gli elementi IFC senza una proprietà richiesta, e provarlo su due modelli diversi"],
  "mcp": ["connect an AI assistant to a copy of a model, ask ten questions and prove which answers are right", "collegare un assistente AI a una copia di un modello, fare dieci domande e dimostrare quali risposte sono giuste"],
  "aecdm": ["write a query that reads elements and properties from a cloud model, and compare the result with the model", "scrivere una query che legge elementi e proprietà da un modello nel cloud, e confrontare il risultato con il modello"],
  "speckle": ["publish a model, change it, and update a report with the new data", "pubblicare un modello, modificarlo e aggiornare un report con i nuovi dati"],
  "twins": ["explain, on a real case, which data comes from the model, which from sensors, and which decision it helps", "spiegare, su un caso reale, quali dati vengono dal modello, quali dai sensori e quale decisione aiutano"],
  "ifc5": ["explain what changes from IFC 4.3, what is still a draft, and why today's projects do not need it yet", "spiegare cosa cambia rispetto a IFC 4.3, cosa è ancora in bozza e perché i progetti di oggi non ne hanno ancora bisogno"],
  "cam": ["read the CAM requirements for your discipline and show in a schedule which elements meet them and which do not", "leggere i requisiti CAM della tua disciplina e mostrare in un abaco quali elementi li rispettano e quali no"],
  "scan2bim": ["model one room from a point cloud, measure the difference from the scan, and stay within the agreed tolerance", "modellare un locale da una nuvola di punti, misurare la differenza dalla scansione e restare nella tolleranza concordata"],
  "solibri": ["set up rules for a real requirement, run them, and separate the real problems from the false ones", "impostare regole per un requisito reale, eseguirle e separare i problemi veri da quelli falsi"],
  "accadmin": ["set up a project from zero and prove, with a test user, that each person sees only what they should", "configurare un progetto da zero e dimostrare, con un utente di prova, che ognuno vede solo ciò che deve"],
  "cobie": ["make a COBie table for one floor, find the gaps and say who must fill them", "creare una tabella COBie per un piano, trovare i dati mancanti e dire chi deve completarli"],
  "revit": ["model a small part of a building in your discipline from an empty file, with views, sheets and a central model, without following a video", "modellare da un file vuoto una piccola parte di edificio della tua disciplina, con viste, tavole e modello centrale, senza seguire un video"],
  "clash": ["run a clash test, remove the false clashes, group the real ones and assign each group to the right person", "eseguire un controllo delle interferenze, togliere quelle false, raggruppare quelle vere e assegnare ogni gruppo alla persona giusta"],
  "revitmep": ["model one complete system from an empty file, with the right system types and no open connectors, without following a video", "modellare un impianto completo da un file vuoto, con i tipi di sistema corretti e senza connettori aperti, senza seguire un video"],
  "mepparams": ["make an equipment schedule, find the missing or wrong values and fix them in the model", "creare un abaco delle apparecchiature, trovare i valori mancanti o sbagliati e correggerli nel modello"],
  "mepopenings": ["take one opening from request to approval with the structural side, and update it when the route changes", "portare un foro dalla richiesta all’approvazione con lo strutturista, e aggiornarlo quando il percorso cambia"],
  "infoplans": ["read a real capitolato informativo and write an oGI that answers each request, point by point", "leggere un capitolato informativo reale e scrivere un’oGI che risponde a ogni richiesta, punto per punto"],
  "bimorg": ["write the roles, rules and checks for a small project on one page, and use them to accept or reject one real delivery", "scrivere in una pagina ruoli, regole e controlli per un piccolo progetto, e usarli per accettare o respingere una consegna reale"],
  "autocad": ["turn a Revit sheet into a clean DWG with the layers a client asks for, and plot it at the right scale", "trasformare una tavola di Revit in un DWG pulito con i layer chiesti dal cliente, e stamparla nella scala giusta"],
  "tekla": ["model a small frame with connections from an empty file, and get a correct drawing and material list from it", "modellare un piccolo telaio con i collegamenti da un file vuoto, e ricavarne un disegno e una distinta materiali corretti"]};
const KNOW_REVIT = ["set up a template and 3 shared families with consistent names and parameters, use them in a new project, and explain every warning that is left", "preparare un template e 3 famiglie condivise con nomi e parametri coerenti, usarli in un nuovo progetto e spiegare ogni avviso che rimane"];  // advanced Revit (above junior level)
// What a finished skill gives back on the to-do list: a CV line (it says only what learn, practise and check yourself ask for) and a question to practise, English and Italian.
// The questions are written for this site; they are not taken from real interviews. Knowledge skills have no practical exercise to call a practice project.
const RESULT = {
 "arcfam": ["Revit families: made adjustable door and window families with plan symbols", "Famiglie Revit: create famiglie regolabili di porte e finestre con simboli in pianta", "When do you make a new family, and when do you change an existing one?", "Quando crei una nuova famiglia, e quando ne modifichi una che c’è già?"],
 "arcdocs": ["Revit drawings: produced plans, sections, a detail and door and window schedules from one model", "Tavole Revit: prodotti da un modello piante, sezioni, un dettaglio e gli abachi di porte e finestre", "The client changes a window two days before delivery. What changes in your drawings, and what do you check?", "Il committente cambia una finestra due giorni prima della consegna. Cosa cambia nelle tavole, e cosa controlli?"],
 "strdocs": ["Structural drawings: modelled the reinforcement of a column and a beam, with sheets and a bar list", "Tavole strutturali: modellate le armature di un pilastro e di una trave, con tavole e distinta dei ferri", "How do you make sure that the bars in the model match the engineer’s calculation?", "Come ti assicuri che i ferri nel modello corrispondano al calcolo dello strutturista?"],
 "iso19650": ["ISO 19650: mapped who asks for, delivers and checks the information on one project", "ISO 19650: mappati su un progetto i ruoli di chi chiede, consegna e controlla le informazioni", "A file is ready to share with the other teams. What must happen before you share it, and who decides?", "Un file è pronto da condividere con gli altri team. Cosa deve succedere prima, e chi decide?"],
 "cde": ["CDE (ACDat): set up a sample project with naming, metadata and status codes, and took files from work in progress to published", "ACDat (CDE): configurato un progetto di esempio con codifica, metadati e stati, con file portati dalla lavorazione alla pubblicazione", "How do you make sure that nobody on site works with an old version of a drawing?", "Come eviti che in cantiere qualcuno lavori con una versione vecchia di una tavola?"],
 "uni11337": ["UNI 11337: knowledge of the terms and of the BIM roles in part 7", "UNI 11337: conoscenza dei termini e dei ruoli BIM della parte 7", "What is the difference between a BIM specialist and a BIM coordinator in UNI 11337-7?", "Che differenza c’è tra BIM specialist e BIM coordinator nella UNI 11337-7?"],
 "art43": ["BIM in public works: knowledge of art. 43 of D.Lgs. 36/2023 and Allegato I.9, applied to the reading of a public tender", "BIM negli appalti pubblici: conoscenza dell’art. 43 del D.Lgs. 36/2023 e dell’Allegato I.9, applicata alla lettura di una gara", "A client asks if BIM is mandatory for their public project. What do you check first?", "Un committente chiede se il BIM è obbligatorio per la sua opera pubblica. Cosa controlli per prima cosa?"],
 "ifc43": ["IFC: exported a model, checked it in a second program and corrected the mapping errors", "IFC: export di un modello, controllo in un secondo programma e correzione degli errori di mappatura", "You export a model to IFC and some elements arrive in the wrong class. How do you find the cause?", "Esporti un modello in IFC e alcuni elementi arrivano nella classe sbagliata. Come trovi la causa?"],
 "python": ["Python: wrote a script that reads a model export, finds errors and writes a report", "Python: script che legge un export del modello, trova gli errori e scrive un report", "Tell me about a check you automated. What did it find, and how do you know it is right?", "Raccontami un controllo che hai automatizzato. Cosa ha trovato, e come sai che è corretto?"],
 "qaqc": ["Model quality: defined naming and parameter rules, automated 3 checks and listed errors by owner", "Qualità dei modelli: definite regole di codifica e parametri, 3 controlli automatici ed errori elencati per responsabile", "You receive a model with missing parameters one day before delivery. What do you do?", "Ricevi un modello con parametri mancanti un giorno prima della consegna. Cosa fai?"],
 "powerbi": ["Power BI: built a dashboard of quantities and missing parameters from a model export", "Power BI: dashboard di quantità e parametri mancanti da un export del modello", "What would you show a project manager on one page, and what would you leave out?", "Cosa mostreresti a un project manager in una sola pagina, e cosa lasceresti fuori?"],
 "sql": ["SQL: built a small database of model exports and wrote queries that find missing or different values", "SQL: piccolo database di export del modello con query che trovano valori mancanti o diversi", "You have two exports of the same model, one month apart. How do you find what changed?", "Hai due export dello stesso modello, a un mese di distanza. Come trovi cosa è cambiato?"],
 "ids": ["IDS: wrote the requirements for one element type and tested them on IFC models", "IDS: scritti i requisiti di un tipo di elemento e provati su modelli IFC", "How do you check that a delivered IFC contains the data the client asked for?", "Come controlli che un IFC consegnato contenga i dati chiesti dal committente?"],
 "pyrevit": ["pyRevit: wrote a read-only tool that checks parameters by category and exports a CSV", "pyRevit: strumento in sola lettura che controlla i parametri per categoria ed esporta un CSV", "A colleague wants to run your script on a live project. What do you do before you say yes?", "Un collega vuole usare il tuo script su un progetto in corso. Cosa fai prima di dire di sì?"],
 "assetinfo": ["Asset information: turned maintenance needs into a list of required fields and checked them in a model", "Dati degli asset: esigenze di manutenzione tradotte in campi richiesti e controllate in un modello", "The client asks for “all the data” at handover. How do you find out what they really need?", "Il committente chiede “tutti i dati” alla consegna. Come capisci cosa gli serve davvero?"],
 "dynamo": ["Dynamo: built a graph that automates a repetitive Revit task and tested it on a second model", "Dynamo: grafo che automatizza un’attività ripetitiva in Revit, provato su un secondo modello", "Which task did you automate, how long did it take before, and what happens when the graph fails?", "Quale attività hai automatizzato, quanto tempo richiedeva prima, e cosa succede quando il grafo non funziona?"],
 "iso7817": ["Level of information need (ISO 7817-1): defined geometry, data and documents for three element types", "Livello di fabbisogno informativo (ISO 7817-1): definiti geometria, dati e documenti per tre tipi di elemento", "Someone asks for “LOD 400 everywhere”. What do you answer?", "Qualcuno chiede “LOD 400 ovunque”. Cosa rispondi?"],
 "bsdd": ["bSDD: linked standard classes and properties to the parameters of a model", "bSDD: classi e proprietà standard collegate ai parametri di un modello", "Why use a shared dictionary for properties when your company already has its own names?", "Perché usare un dizionario condiviso per le proprietà se l’azienda ha già i suoi nomi?"],
 "bcf": ["BCF: exchanged issues between two programs, from opening to closing", "BCF: scambio di segnalazioni tra due programmi, dall’apertura alla chiusura", "How do you follow a problem from the day it is found to the day it is solved?", "Come segui un problema dal giorno in cui viene trovato a quello in cui è risolto?"],
 "ifcopenshell": ["IfcOpenShell: wrote a Python script that lists IFC elements without a required property, tested on two models", "IfcOpenShell: script Python che elenca gli elementi IFC senza una proprietà richiesta, provato su due modelli", "Why check an IFC with a script instead of opening it in a viewer?", "Perché controllare un IFC con uno script invece di aprirlo in un visualizzatore?"],
 "mcp": ["AI assistants in Revit: tested read-only queries on a model copy and checked which answers were right", "Assistenti AI in Revit: provate query in sola lettura su una copia del modello, con verifica delle risposte", "Where would you trust an AI assistant on a model, and where would you not?", "In quali casi ti fideresti di un assistente AI su un modello, e in quali no?"],
 "aecdm": ["AEC Data Model API: wrote a query that reads elements and properties from a cloud model and checked the result", "API AEC Data Model: query che legge elementi e proprietà da un modello nel cloud, con verifica del risultato", "What can you do with model data in the cloud that you cannot do inside Revit?", "Cosa puoi fare con i dati del modello nel cloud che non puoi fare dentro Revit?"],
 "speckle": ["Speckle: published a model and connected it to a report that updates with the new data", "Speckle: modello pubblicato e collegato a un report che si aggiorna con i nuovi dati", "How would you share model data with someone who does not have Revit?", "Come condivideresti i dati del modello con chi non ha Revit?"],
 "twins": ["Digital twins: basic knowledge of model data, sensor data and their use in operations", "Gemelli digitali: conoscenza di base dei dati di modello e sensori e del loro uso in gestione", "What is the difference between a BIM model and a digital twin?", "Che differenza c’è tra un modello BIM e un gemello digitale?"],
 "ifc5": ["IFC5: basic knowledge of what is planned and what is still a draft", "IFC5: conoscenza di base delle novità previste e di ciò che è ancora in bozza", "Should a project that starts today wait for IFC5?", "Un progetto che parte oggi dovrebbe aspettare IFC5?"],
 "cam": ["CAM edilizia: added the required properties to a model and showed in a schedule which elements meet them", "CAM edilizia: proprietà richieste inserite in un modello, con un abaco degli elementi conformi", "How can a model help to show that a project meets the CAM requirements?", "Come può un modello aiutare a dimostrare che un progetto rispetta i CAM?"],
 "scan2bim": ["Scan-to-BIM: modelled one room from a point cloud within a stated tolerance", "Scan-to-BIM: un locale modellato da nuvola di punti entro una tolleranza dichiarata", "The walls in the scan are not straight. How do you model them?", "Nella scansione i muri non sono dritti. Come li modelli?"],
 "solibri": ["Solibri: set up rules for a requirement, ran them on an IFC model and shared the issues as BCF", "Solibri: regole impostate per un requisito, eseguite su un modello IFC e segnalazioni condivise in BCF", "A rule check gives 400 problems. How do you decide which ones matter?", "Un controllo dà 400 problemi. Come decidi quali contano?"],
 "accadmin": ["Autodesk Construction Cloud: set up a test project with folders, members, permissions and a review workflow", "Autodesk Construction Cloud: progetto di prova con cartelle, membri, permessi e flusso di revisione", "A subcontractor can see a folder they should not see. What do you check?", "Un subappaltatore vede una cartella che non dovrebbe vedere. Cosa controlli?"],
 "cobie": ["COBie: prepared the table for one floor and listed the missing data by owner", "COBie: tabella di un piano, con i dati mancanti elencati per responsabile", "Who should fill in the handover data, and when in the project?", "Chi deve compilare i dati di consegna, e in quale momento del progetto?"],
 "revit": ["Revit: modelled a small part of a building with views, sheets and worksharing", "Revit: modellata una piccola parte di edificio con viste, tavole e worksharing", "How do you start a new Revit model so that other people can work on it with you?", "Come imposti un nuovo modello Revit perché altri possano lavorarci con te?"],
 "clash": ["Clash detection (Navisworks): ran tests between two disciplines, removed false clashes, grouped and assigned the real ones, shared as BCF", "Clash detection (Navisworks): controlli tra due discipline, interferenze false eliminate, quelle vere raggruppate, assegnate e condivise in BCF", "A test finds 2,000 clashes the day before the meeting. What do you do?", "Un controllo trova 2.000 interferenze il giorno prima della riunione. Cosa fai?"],
 "revitmep": ["Revit MEP: modelled one complete small system from an empty file with the right system types", "Revit MEP: un piccolo impianto completo modellato da un file vuoto con i tipi di sistema corretti", "How do you find out why a system in Revit is not connected?", "Come scopri perché un impianto in Revit non è collegato?"],
 "mepparams": ["MEP schedules: made equipment schedules, found missing or wrong values and corrected them in the model", "Abachi MEP: abachi delle apparecchiature, con valori mancanti o sbagliati trovati e corretti nel modello", "The designer changes the data of ten machines. How do you update the model and prove that it is right?", "Il progettista cambia i dati di dieci macchine. Come aggiorni il modello e dimostri che è corretto?"],
 "mepopenings": ["Openings (forometrie): took openings for one MEP route from request to approval with the structural model", "Forometrie: fori di un percorso impiantistico portati dalla richiesta all’approvazione con il modello strutturale", "A duct moves after the opening was approved. What happens next?", "Un canale si sposta dopo l’approvazione del foro. Cosa succede?"],
 "infoplans": ["Information plans: wrote a 2-page oGI outline that answers a real public capitolato informativo", "Piani informativi: bozza di oGI di 2 pagine in risposta a un capitolato informativo pubblico reale", "What do you look for first when you read a capitolato informativo?", "Cosa cerchi per prima cosa quando leggi un capitolato informativo?"],
 "bimorg": ["BIM organisation: wrote a one-page plan of roles, rules and checks and used it to review one delivery", "Organizzazione BIM: piano di una pagina con ruoli, regole e controlli, usato per verificare una consegna", "A team does not follow the company’s BIM rules. How do you start?", "Un team non segue le regole BIM dell’azienda. Da dove cominci?"],
 "autocad": ["AutoCAD: exported a Revit sheet to DWG with a defined layer setup, corrected it and plotted it at the right scale", "AutoCAD: una tavola di Revit esportata in DWG con layer definiti, corretta e stampata nella scala giusta", "A client wants DWG files with their own layer names. How do you prepare them from a Revit model?", "Un cliente vuole file DWG con i suoi nomi dei layer. Come li prepari da un modello Revit?"],
 "tekla": ["Tekla Structures: modelled a small steel frame with connections, with a drawing, a material list and an IFC export", "Tekla Structures: un piccolo telaio in acciaio con collegamenti, un disegno, una distinta materiali e un’esportazione IFC", "When would you model a structure in Tekla rather than in Revit?", "Quando modelleresti una struttura in Tekla invece che in Revit?"]
};
// seniors with a senior exercise (OUTPUT_SENIOR) get the matching CV line; it is about real work, so it is not called a practice project
const CV_SENIOR = {
 "cde": ["CDE (ACDat): reviewed a company CDE and planned its 5 main corrections, with owners and dates", "ACDat (CDE): analisi di un ACDat aziendale e piano delle 5 correzioni principali, con responsabili e date"],
 "qaqc": ["Model quality: agreed parameter and naming rules, with 3 automatic checks in use on real models", "Qualità dei modelli: regole condivise per parametri e codifica, con 3 controlli automatici in uso su modelli reali"],
 "accadmin": ["Autodesk Construction Cloud: created a standard project template and tested it on one project", "Autodesk Construction Cloud: creato un modello standard di progetto, provato su un progetto"],
 "clash": ["Clash detection: defined the strategy for one project, with priorities, owners and dates", "Clash detection: definita la strategia per un progetto, con priorità, responsabili e date"],
 "ifc43": ["IFC: defined company export settings and tested them on models of two disciplines", "IFC: definite le impostazioni di export aziendali, provate su modelli di due discipline"],
 "iso19650": ["ISO 19650-2: compared one project with the standard and listed what was missing", "ISO 19650-2: confronto tra un progetto e la norma, con elenco di ciò che mancava"],
 "dynamo": ["Dynamo: automated one team task and wrote a one-page guide for it", "Dynamo: automatizzata un’attività del team, con una guida di una pagina"],
 "infoplans": ["Information plans: wrote an oGI outline and a reusable template for tenders", "Piani informativi: bozza di oGI e modello riutilizzabile per le gare"]
};
const CV_REVIT = ["Revit: prepared a template and 3 shared families and tested them in a new project with worksharing", "Revit: preparati un template e 3 famiglie condivise, provati in un nuovo progetto con worksharing"];
const CV_KNOWLEDGE = new Set(['uni11337','art43','iso7817','twins','ifc5']);
// MEP modelers choose their main system: same skills and scores, but the exercise, the result and the test change
const MEP_SYS = {"hvac": {"l": ["HVAC (air and water side)", "HVAC (aeraulico e idronico)"], "next": ["Model one small zone with both sides. Air: unit, supply and return ducts, dampers and terminals. Water: hot and chilled water pipes to 3 fan coils, with valves. Give each duct and pipe the right system type and close every connector.", "Modella una piccola zona con entrambi i lati. Aria: UTA, canali di mandata e ripresa, serrande e terminali. Acqua: tubazioni calde e refrigerate fino a 3 fan coil, con le valvole. Assegna a ogni canale e tubo il tipo di sistema corretto e chiudi tutti i connettori."], "out": ["one zone with its ducts and its fan coil pipes, with the right systems and no open connectors", "una zona con i canali e le tubazioni dei fan coil, con i sistemi corretti e senza connettori aperti"], "test": ["model one zone from an empty file, ducts and fan coil pipes, with the right system types, sizes, insulation and levels, and no open connectors", "modellare da un file vuoto una zona, canali e tubazioni dei fan coil, con tipi di sistema, dimensioni, isolamento e quote corretti e senza connettori aperti"], "par": ["a schedule of units and air terminals with their airflow, showing the missing values", "un abaco di macchine e terminali con le portate, che mostra i valori mancanti"], "ope": ["the openings for one duct route, with size, level and status, checked with the structural model", "le forometrie di un percorso canali, con dimensioni, quota e stato, verificate con il modello strutturale"], "ptest": ["make schedules of units, fan coils and terminals with airflow and capacity, find the missing or wrong values and fix them in the model", "creare gli abachi di macchine, fan coil e terminali con portate e potenze, trovare i valori mancanti o sbagliati e correggerli nel modello"], "pnext": ["Take one fan coil family, fill the parameters your project requires (capacity, airflow, connections), and build a schedule that shows which values are missing.", "Prendi una famiglia di fan coil, compila i parametri richiesti dal progetto (potenza, portata, attacchi) e crea un abaco che mostra i valori mancanti."]},
  "plumb": {"l": ["Plumbing and drainage", "Idrico-sanitario e scarichi"], "next": ["Model the water supply and the drainage of one group of bathrooms. Use the slope that the project requires for the drains, and keep water, drainage and vent systems separate.", "Modella l’adduzione e gli scarichi di un gruppo di bagni. Usa per gli scarichi la pendenza richiesta dal progetto e tieni separati i sistemi di adduzione, scarico e ventilazione."], "out": ["the water supply and drainage of one group of bathrooms, with sloped drains and no open connectors", "l’adduzione e gli scarichi di un gruppo di bagni, con le pendenze e senza connettori aperti"], "test": ["model water supply, drainage and vents for a group of bathrooms from an empty file, with the required slopes and separate systems", "modellare da un file vuoto adduzione, scarichi e ventilazione di un gruppo di bagni, con le pendenze richieste e i sistemi separati"], "par": ["a schedule of sanitary fixtures and pipes by diameter, showing the missing values", "un abaco di apparecchi sanitari e tubazioni per diametro, che mostra i valori mancanti"], "ope": ["the openings for one drain stack, with size, level and status, checked with the structural model", "le forometrie di una colonna di scarico, con dimensioni, quota e stato, verificate con il modello strutturale"], "ptest": ["make schedules of fixtures and of pipe lengths by system and diameter, find the missing or wrong values and fix them in the model", "creare gli abachi degli apparecchi e delle lunghezze dei tubi per sistema e diametro, trovare i valori mancanti o sbagliati e correggerli nel modello"], "pnext": ["Take one sanitary fixture family, fill the parameters your project requires (connections, flow), and build a pipe schedule by system and diameter that shows the missing values.", "Prendi una famiglia di apparecchio sanitario, compila i parametri richiesti dal progetto (attacchi, portata) e crea un abaco dei tubi per sistema e diametro che mostra i valori mancanti."]},
  "elec": {"l": ["Electrical", "Elettrico"], "next": ["Set the voltages and the 230/400 V distribution system first. Then place the panel, lights and sockets of one small floor, create the circuits, assign them to the panel and add the cable trays.", "Imposta prima le tensioni e il sistema di distribuzione 230/400 V. Poi inserisci quadro, luci e prese di un piccolo piano, crea i circuiti, assegnali al quadro e aggiungi le passerelle portacavi."], "out": ["the electrical model of one small floor: 230/400 V system, devices on circuits, a list of circuits for each panel, and cable trays", "il modello elettrico di un piccolo piano: sistema 230/400 V, dispositivi nei circuiti, elenco dei circuiti per ogni quadro e passerelle portacavi"], "test": ["set up a 230/400 V system, model lights, sockets and cable trays of one floor, put every device on a circuit, and check the circuits against the designer's single-line diagram", "impostare un sistema 230/400 V, modellare luci, prese e passerelle di un piano, assegnare ogni dispositivo a un circuito e confrontare i circuiti con lo schema unifilare del progettista"], "par": ["a schedule of electrical devices with their circuit and panel, showing the missing values", "un abaco dei dispositivi elettrici con circuito e quadro, che mostra i valori mancanti"], "ope": ["the openings for one cable tray route, with size, level and status, checked with the structural model", "le forometrie di un percorso di passerelle, con dimensioni, quota e stato, verificate con il modello strutturale"], "ptest": ["make schedules of devices, circuits and cable tray lengths, find the devices without a circuit and fix them in the model", "creare gli abachi di dispositivi, circuiti e lunghezze delle passerelle, trovare i dispositivi senza circuito e correggerli nel modello"], "pnext": ["Take one light fixture family, fill the parameters your project requires (power, voltage, circuit), and build a schedule that shows the devices without a circuit.", "Prendi una famiglia di apparecchio di illuminazione, compila i parametri richiesti dal progetto (potenza, tensione, circuito) e crea un abaco che mostra i dispositivi senza circuito."]},
  "fire": {"l": ["Fire protection (sprinklers and hydrants)", "Antincendio (sprinkler e idranti)"], "next": ["Model one sprinkler or hydrant network from the main pipe to the last device, following the fire engineer's drawings. This exercise is about modelling, not about fire design.", "Modella una rete sprinkler o idranti dalla tubazione principale all’ultimo dispositivo, seguendo gli elaborati del progettista antincendio. L’esercizio riguarda la modellazione, non la progettazione antincendio."], "out": ["one sprinkler or hydrant network modelled from the main pipe to the last device, with no open connectors", "una rete sprinkler o idranti modellata dalla tubazione principale all’ultimo dispositivo, senza connettori aperti"], "test": ["model a sprinkler or hydrant network from the fire engineer's drawings, with the right system type and pipe sizes, and no open connectors", "modellare una rete sprinkler o idranti dagli elaborati del progettista antincendio, con tipo di sistema e diametri corretti e senza connettori aperti"], "par": ["a schedule of sprinklers or hydrants with type and level, showing the missing values", "un abaco di sprinkler o idranti con tipo e livello, che mostra i valori mancanti"], "ope": ["the openings for one main pipe, with size, level and status, checked with the structural model", "le forometrie di una tubazione principale, con dimensioni, quota e stato, verificate con il modello strutturale"], "ptest": ["make schedules of sprinklers or hydrants and of pipe lengths by diameter, find the missing or wrong values and fix them in the model", "creare gli abachi di sprinkler o idranti e delle lunghezze dei tubi per diametro, trovare i valori mancanti o sbagliati e correggerli nel modello"], "pnext": ["Take one sprinkler or hydrant family, fill the parameters your project requires, and build a schedule by type and level that shows the missing values.", "Prendi una famiglia di sprinkler o idrante, compila i parametri richiesti dal progetto e crea un abaco per tipo e livello che mostra i valori mancanti."]}};
// Why a skill is in the plan: one plain reason from the work of the role. "mod" is for modelers, "dm" for the BIM data manager, "all" for the others
const REASON = {
  revit: {mod:['it is the core work of your discipline, and every later step builds on it.','è il lavoro di base della tua disciplina, e ogni passo successivo si appoggia a questo.'], all:['you need to know a model from the inside before you check it or coordinate it.','devi conoscere un modello dall’interno prima di controllarlo o coordinarlo.']},
  arcfam: {all:['doors, windows and facades change with every project, so a ready-made library is not enough.','porte, finestre e facciate cambiano a ogni progetto, quindi una libreria pronta non basta.']},
  arcdocs: {all:['a model is useful when correct plans, sections and schedules come out of it.','un modello serve quando ne escono piante, sezioni e abachi corretti.']},
  strdocs: {all:['formwork and reinforcement drawings are what the site and the structural engineer need from your model.','le tavole di carpenteria e di armatura sono ciò che servono al cantiere e allo strutturista.']},
  tekla: {all:['it takes you deeper into steel and concrete, down to connections and fabrication drawings.','ti porta più a fondo in acciaio e calcestruzzo, fino ai collegamenti e ai disegni di officina.']},
  revitmep: {all:['it is the core work of your discipline: systems that are really connected.','è il lavoro di base della tua disciplina: impianti davvero collegati.']},
  mepparams: {all:['a MEP model is used for its data: sizes, flows and equipment lists.','un modello impiantistico serve per i suoi dati: dimensioni, portate ed elenchi delle apparecchiature.']},
  mepopenings: {all:['your routes need holes in walls and slabs, and the structural side must agree to them.','i tuoi percorsi richiedono fori in muri e solai, e lo strutturista deve approvarli.']},
  scan2bim: {all:['a project on an existing building starts from a survey, often a point cloud.','un progetto su un edificio esistente parte da un rilievo, spesso una nuvola di punti.']},
  qaqc: {mod:['you learn to check your own model before others use it.','impari a controllare il tuo modello prima che lo usino gli altri.'], dm:['data must be reliable before you analyse it.','i dati devono essere affidabili prima di analizzarli.'], all:['others rely on the models you have checked.','gli altri si fidano dei modelli che hai controllato.']},
  ifc43: {dm:['it is the open format that lets you read model data without the software that made it.','è il formato aperto che ti fa leggere i dati di un modello senza il software che lo ha creato.'], str:['the structural engineer and the other teams often use other software, so your model must travel without losing information.','lo strutturista e gli altri team usano spesso altri software, quindi il tuo modello deve passare senza perdere informazioni.'], all:['the other teams often use other software, so the model must travel without losing information.','gli altri team usano spesso altri software, quindi il modello deve passare senza perdere informazioni.']},
  clash: {mod:['once your own model is right, you learn to read and fix its clashes with the other disciplines.','quando il tuo modello è corretto, impari a leggere e risolvere le sue interferenze con le altre discipline.'], coord:['managing clashes between models is the daily work of a coordinator.','gestire le interferenze tra i modelli è il lavoro quotidiano di un coordinator.'], all:['it is how the models of the different disciplines are brought together.','è il modo in cui si mettono insieme i modelli delle diverse discipline.']},
  solibri: {all:['a coordinator sets the checking rules and runs them on every model in the same way.','un coordinator definisce le regole di controllo e le applica a tutti i modelli nello stesso modo.']},
  iso19650: {all:['it explains who asks for information, who delivers it and who approves it.','spiega chi chiede le informazioni, chi le consegna e chi le approva.']},
  uni11337: {all:['it defines the BIM roles and the words used in Italian contracts.','definisce i ruoli BIM e i termini usati nei contratti italiani.']},
  art43: {all:['it says when BIM is mandatory in Italian public works.','dice quando il BIM è obbligatorio nei lavori pubblici italiani.']},
  cde: {all:['it is the place where project information is shared, checked and approved.','è l’ambiente in cui le informazioni di progetto si condividono, si controllano e si approvano.']},
  accadmin: {all:['you set up the folders, people and permissions that the project works with.','imposti cartelle, persone e permessi con cui lavora il progetto.']},
  infoplans: {all:['these documents decide which information the team must deliver.','questi documenti decidono quali informazioni deve consegnare il team.']},
  bimorg: {all:['a manager sets the rules that every project of the company follows.','un manager definisce le regole che seguono tutti i progetti dell’azienda.']},
  dynamo: {all:['it automates work that you can already do by hand.','automatizza il lavoro che sai già fare a mano.']},
  python: {all:['it handles checks and data that are too many to do by hand.','gestisce controlli e dati troppo numerosi per farli a mano.']},
  powerbi: {all:['it turns model data into a page that other people can read.','trasforma i dati del modello in una pagina che anche gli altri sanno leggere.']},
  sql: {all:['it lets you compare many models and many versions with one question.','ti permette di confrontare molti modelli e molte versioni con una sola domanda.']},
  ids: {all:['it writes data requirements so that a program can check them.','scrive i requisiti sui dati in modo che un programma possa controllarli.']},
  ifcopenshell: {all:['it reads and corrects IFC data with code, on many models at once.','legge e corregge i dati IFC con il codice, su molti modelli insieme.']},
  assetinfo: {all:['the client keeps using the data after handover, so you plan it from the end.','il committente usa i dati anche dopo la consegna, quindi si progettano partendo dalla fine.']},
  iso7817: {all:['it says how much geometry and data is enough for each use.','dice quanta geometria e quanti dati bastano per ogni uso.']},
  autocad: {all:['many teams still exchange drawings in DWG, so it helps as a side skill.','molti team scambiano ancora disegni in DWG, quindi aiuta come competenza secondaria.']}
};
const cap = x => x ? x[0].toUpperCase() + x.slice(1) : x;
function reasonFor(t, st, list, moved){
  if (st.goal === 'cert' && st.level === 'junior' && t.id === 'revit') return tr('the exam asks for BIM work first, so you learn to model before you pay for an exam.','l’esame chiede prima esperienza BIM, quindi impari a modellare prima di pagare un esame.');
  if (st.goal === 'cert' && (t.id === 'uni11337' || t.id === 'iso19650')) return tr('your goal is UNI 11337 certification, and the exam is built on UNI 11337 and ISO 19650.','il tuo obiettivo è la certificazione UNI 11337, e l’esame si basa su UNI 11337 e ISO 19650.');
  if (moved && moved[t.id]) return tr(`${nameOf(moved[t.id], list)} builds on it, so it comes first.`, `${nameOf(moved[t.id], list)} si basa su questa competenza, quindi viene prima.`);
  const own = ownText(t, st, 'w'); if (own) return own;
  const r = REASON[t.id]; return r ? tr(...((st.role === 'mod-str' && r.str) || r[ROLEGRP(st.role)] || (st.target === 'coord' && r.coord) || r.all)) : whyText(t, RL(st.target), true);
}
// Junior architectural and structural modelers: the Revit skill is about their discipline (same skill and score, other exercise, result and test)
const REVIT_DISC = {
  'mod-arc': {l:['Revit for architecture (walls, floors, roofs, stairs)','Revit per l’architettura (muri, solai, tetti, scale)'],
    next:['Model a small two-storey house from an empty file: levels and grids, walls with real layers, floors, roof, stairs, doors, windows and rooms.','Modella da un file vuoto una casetta di due piani: livelli e griglie, muri con stratigrafie reali, solai, tetto, scale, porte, finestre e locali.'],
    out:['a small two-storey house with real wall layers, floors, roof, stairs and rooms','una casetta di due piani con stratigrafie reali, solai, tetto, scale e locali'],
    test:['model a two-storey house from an empty file, without a video, with walls that join correctly and rooms that close','modellare da un file vuoto una casa di due piani, senza video, con muri che si uniscono bene e locali chiusi'],
    cv:['Revit: modelled a two-storey house with wall layers, floors, roof, stairs and rooms','Revit: modellata una casa di due piani con stratigrafie, solai, tetto, scale e locali']},
  'mod-str': {l:['Revit for structure (foundations, columns, beams, slabs)','Revit per le strutture (fondazioni, pilastri, travi, solai)'],
    next:['Link an architectural model and build its concrete frame: grids, foundations, columns, beams and slabs, with the right materials and structural use.','Collega un modello architettonico e costruisci il suo telaio in calcestruzzo: griglie, fondazioni, pilastri, travi e solai, con materiali e uso strutturale corretti.'],
    out:['the concrete frame of a small building on a linked architectural model, from foundations to slabs','il telaio in calcestruzzo di un piccolo edificio su un modello architettonico collegato, dalle fondazioni ai solai'],
    test:['model the frame of a small building from a linked architectural model, without a video, with elements that meet at the right level','modellare il telaio di un piccolo edificio da un modello architettonico collegato, senza video, con gli elementi alla quota giusta'],
    cv:['Revit: modelled the concrete frame of a small building on a linked architectural model','Revit: modellato il telaio in calcestruzzo di un piccolo edificio su un modello architettonico collegato']}
};
const revitDisc = st => st && st.level === 'junior' ? REVIT_DISC['mod-' + workDisc(st)] || null : null;
// Exercise (n), result (o), test (t), interview question (q) and reason (w) by discipline, so that a shared skill is practised on the visitor's own work.
// "s" holds the senior exercise and result. Modelers always have a discipline; a BIM specialist can choose one. Order, exercises and tests are the author's judgement.
// b is the short meaning under the name of the skill (62 characters at most)
const DISC_TEXT = {
  revit: { // mid and senior level; juniors have REVIT_DISC
    arc: {b:['a template with your own walls, facades and view settings','un template con muri, facciate e viste ben impostati'], n:['Build or clean up an architectural template: wall, floor and roof types with real layers, view templates for plans and sections, room and door schedules. Then test it on a new project with worksharing.','Crea o sistema un template architettonico: tipi di muro, solaio e tetto con stratigrafie reali, modelli di vista per piante e sezioni, abachi di locali e porte. Poi provalo su un nuovo progetto con il worksharing.'],
      o:['an architectural template with wall types, view templates and room and door schedules, tested on a new project','un template architettonico con tipi di muro, modelli di vista e abachi di locali e porte, provato su un nuovo progetto'],
      t:['start a new architectural project from your own template and explain every wall type, view template and worksharing choice','avviare un nuovo progetto architettonico dal tuo template e spiegare ogni tipo di muro, modello di vista e scelta di worksharing'],
      q:['Two people need to work on the same facade. How do you divide the model?','Due persone devono lavorare sulla stessa facciata. Come dividi il modello?'],
      w:['at your level the value is in the template and the wall and facade types that the whole team uses.','al tuo livello il valore sta nel template e nei tipi di muro e facciata che usa tutto il team.']},
    str: {b:['a template for frames, formwork drawings and quantities','un template per telai, carpenterie e quantità'], n:['Build or clean up a structural template: concrete and steel types, materials, view templates for formwork and reinforcement, column and beam schedules. Then test it on a linked architectural model.','Crea o sistema un template strutturale: tipi in calcestruzzo e acciaio, materiali, modelli di vista per carpenterie e armature, abachi di pilastri e travi. Poi provalo su un modello architettonico collegato.'],
      o:['a structural template with types, materials, formwork views and column and beam schedules, tested on a linked model','un template strutturale con tipi, materiali, viste di carpenteria e abachi di pilastri e travi, provato su un modello collegato'],
      t:['start a structural project from your own template on a linked architectural model, and keep the frame right when the architect moves a grid','avviare un progetto strutturale dal tuo template su un modello architettonico collegato, e mantenere corretto il telaio quando l’architetto sposta una griglia'],
      q:['The architect moves a grid line after you have modelled the frame. What do you do?','L’architetto sposta una griglia quando hai già modellato il telaio. Cosa fai?'],
      w:['at your level the value is in a structural template that gives correct formwork drawings and quantities every time.','al tuo livello il valore sta in un template strutturale che produce sempre carpenterie e quantità corrette.']},
    mep: {b:['a template with systems, colours and equipment lists','un template con sistemi, colori ed elenchi apparecchiature'], n:['Build or clean up a MEP template: system types, pipe and duct sizes, colour filters by system, view templates and equipment schedules. Then test it on a linked architectural and structural model.','Crea o sistema un template MEP: tipi di sistema, dimensioni di tubi e canali, filtri colore per sistema, modelli di vista e abachi delle apparecchiature. Poi provalo su modelli architettonico e strutturale collegati.'],
      o:['a MEP template with system types, colour filters and equipment schedules, tested on linked models','un template MEP con tipi di sistema, filtri colore e abachi delle apparecchiature, provato su modelli collegati'],
      t:['start a MEP project from your own template, with every system named, coloured and scheduled in the right way','avviare un progetto MEP dal tuo template, con ogni sistema nominato, colorato e inserito negli abachi nel modo giusto'],
      q:['Ducts, pipes and cable trays are in one model and it is slow. How do you organise the work?','Canali, tubi e passerelle sono in un unico modello ed è lento. Come organizzi il lavoro?'],
      w:['at your level the value is in a MEP template with systems and filters that the whole team can trust.','al tuo livello il valore sta in un template MEP con sistemi e filtri di cui tutto il team si fida.']}},
  qaqc: {
    arc: {b:['checks on rooms, doors and wall types','controlli su locali, porte e tipi di muro'], n:['Check your architectural model: rooms that do not close, overlapping walls, doors without a fire rating, wrong wall types. Fix them, then turn the list into 3 checks you can repeat.','Controlla il tuo modello architettonico: locali non chiusi, muri sovrapposti, porte senza resistenza al fuoco, tipi di muro sbagliati. Correggi, poi trasforma l’elenco in 3 controlli ripetibili.'],
      o:['a checked architectural model: rooms closed, doors with complete data, and 3 checks you can repeat','un modello architettonico controllato: locali chiusi, porte con dati completi e 3 controlli ripetibili','an architectural model checked, with closed rooms, complete door data and 3 repeatable checks','un modello architettonico controllato, con locali chiusi, porte con dati completi e 3 controlli ripetibili'],
      t:['find the open rooms, overlapping walls and doors with missing data in a model you did not make','trovare locali aperti, muri sovrapposti e porte con dati mancanti in un modello che non hai fatto tu'],
      q:['The room areas in your schedule do not match the drawing. Where do you look?','Le superfici dei locali nell’abaco non corrispondono al disegno. Dove guardi?'],
      w:['wrong rooms or doors in your model become wrong areas and orders for everyone else.','locali o porte sbagliati nel tuo modello diventano superfici e ordini sbagliati per tutti.'],
      s:{n:['Check the rooms, doors and wall types of 3 recent architectural models, agree the rules with the team, then automate the 3 checks that catch the most errors.','Controlla locali, porte e tipi di muro di 3 modelli architettonici recenti, concorda le regole con il team, poi automatizza i 3 controlli che trovano più errori.'],
        o:['agreed rules for rooms, doors and wall types, with 3 automatic checks in use on real models','regole condivise per locali, porte e tipi di muro, con 3 controlli automatici in uso su modelli reali']}},
    str: {b:['checks on materials, levels and element marks','controlli su materiali, quote e contrassegni'], n:['Check your structural model: elements without a material, beams that do not reach their column, wrong levels, repeated marks. Fix them, then turn the list into 3 checks you can repeat.','Controlla il tuo modello strutturale: elementi senza materiale, travi che non arrivano al pilastro, quote sbagliate, contrassegni ripetuti. Correggi, poi trasforma l’elenco in 3 controlli ripetibili.'],
      o:['a checked structural model: materials, levels and marks complete, and 3 checks you can repeat','un modello strutturale controllato: materiali, quote e contrassegni completi e 3 controlli ripetibili','a structural model checked, with complete materials, levels and marks and 3 repeatable checks','un modello strutturale controllato, con materiali, quote e contrassegni completi e 3 controlli ripetibili'],
      t:['find the elements with a missing material, a wrong level or a repeated mark in a structural model you did not make','trovare gli elementi con materiale mancante, quota sbagliata o contrassegno ripetuto in un modello strutturale che non hai fatto tu'],
      q:['The concrete volume from the model is 10% higher than the engineer expects. How do you check it?','Il volume di calcestruzzo del modello è del 10% più alto di quanto si aspetta lo strutturista. Come lo verifichi?'],
      w:['a wrong material or level in your model becomes a wrong quantity or a wrong drawing on site.','un materiale o una quota sbagliati nel tuo modello diventano una quantità o una tavola sbagliata in cantiere.'],
      s:{n:['Check materials, levels and marks in 3 recent structural models, agree the rules with the engineers, then automate the 3 checks that catch the most errors.','Controlla materiali, quote e contrassegni in 3 modelli strutturali recenti, concorda le regole con gli strutturisti, poi automatizza i 3 controlli che trovano più errori.'],
        o:['agreed rules for materials, levels and marks, with 3 automatic checks in use on real models','regole condivise per materiali, quote e contrassegni, con 3 controlli automatici in uso su modelli reali']}},
    mep: {b:['checks on connectors, systems and equipment data','controlli su connettori, sistemi e dati degli apparecchi'], n:['Check your MEP model: open connectors, elements without a system, missing sizes or flows, wrong levels. Fix them, then turn the list into 3 checks you can repeat.','Controlla il tuo modello MEP: connettori aperti, elementi senza sistema, dimensioni o portate mancanti, quote sbagliate. Correggi, poi trasforma l’elenco in 3 controlli ripetibili.'],
      o:['a checked MEP model: no open connectors, every element in a system, and 3 checks you can repeat','un modello MEP controllato: nessun connettore aperto, ogni elemento in un sistema e 3 controlli ripetibili','an MEP model checked, with no open connectors, every element in a system and 3 repeatable checks','un modello MEP controllato, con nessun connettore aperto, ogni elemento in un sistema e 3 controlli ripetibili'],
      t:['find the open connectors and the elements without a system or a size in a MEP model you did not make','trovare i connettori aperti e gli elementi senza sistema o dimensione in un modello MEP che non hai fatto tu'],
      q:['Some elements are missing from the system schedule. How do you find them?','Nell’abaco dei sistemi mancano alcuni elementi. Come li trovi?'],
      w:['an open connector or a missing system makes the lengths, flows and lists of your model wrong.','un connettore aperto o un sistema mancante rende sbagliati lunghezze, portate ed elenchi del tuo modello.'],
      s:{n:['Check connectors, systems and equipment data in 3 recent MEP models, agree the rules with the designers, then automate the 3 checks that catch the most errors.','Controlla connettori, sistemi e dati delle apparecchiature in 3 modelli MEP recenti, concorda le regole con i progettisti, poi automatizza i 3 controlli che trovano più errori.'],
        o:['agreed rules for systems and equipment data, with 3 automatic checks in use on real models','regole condivise per sistemi e dati delle apparecchiature, con 3 controlli automatici in uso su modelli reali']}}},
  clash: {
    arc: {b:['where beams and ducts collide with your walls and doors','dove travi e canali si scontrano con muri e porte'], n:['Check your architectural model against the structure in Navisworks: beams across doors and windows, columns inside rooms, low headroom on stairs. Fix what is yours and write a clear note for the rest.','Controlla in Navisworks il tuo modello architettonico con la struttura: travi davanti a porte e finestre, pilastri dentro i locali, altezza libera ridotta sulle scale. Correggi ciò che è tuo e scrivi una nota chiara per il resto.'],
      o:['your architectural model checked against the structure, with your clashes fixed and the others explained','il tuo modello architettonico controllato con la struttura, con le tue interferenze risolte e le altre spiegate','an architectural model checked against the structure, with its own clashes fixed and the others explained','un modello architettonico controllato con la struttura, con le sue interferenze risolte e le altre spiegate'],
      t:['check an architectural model against the structure and say for each clash who must change what','controllare un modello architettonico con la struttura e dire per ogni interferenza chi deve cambiare cosa'],
      q:['A beam crosses the top of a door. Who changes what, and how do you ask?','Una trave attraversa la parte alta di una porta. Chi cambia cosa, e come lo chiedi?'],
      w:['beams, columns and ducts pass through your walls and ceilings, so you must see them before the site does.','travi, pilastri e canali attraversano i tuoi muri e controsoffitti, quindi devi vederli prima del cantiere.'],
      s:{n:['Write the clash plan of the architectural model for one project: which tests with structure and MEP, which tolerances, and who solves facades, stairs and ceilings by when.','Scrivi il piano delle interferenze del modello architettonico di un progetto: quali controlli con strutture e impianti, quali tolleranze, e chi risolve facciate, scale e controsoffitti entro quando.'],
        o:['a clash plan for the architectural model of one project, with tests, tolerances, owners and dates','un piano delle interferenze per il modello architettonico di un progetto, con controlli, tolleranze, responsabili e date']}},
    str: {b:['where ducts and pipes collide with your beams and walls','dove canali e tubi si scontrano con travi e setti'], n:['Check your structural model against the MEP model in Navisworks: ducts and pipes through beams, columns and foundations. Decide which need an opening, which need a new route, and which only the engineer can approve.','Controlla in Navisworks il tuo modello strutturale con quello MEP: canali e tubi attraverso travi, pilastri e fondazioni. Decidi quali richiedono un foro, quali un altro percorso e quali può approvare solo lo strutturista.'],
      o:['your structural model checked against the MEP model, with each clash marked as opening, new route or question for the engineer','il tuo modello strutturale controllato con quello MEP, con ogni interferenza indicata come foro, nuovo percorso o domanda per lo strutturista','a structural model checked against the MEP model, with each clash marked as opening, new route or question for the engineer','un modello strutturale controllato con quello MEP, con ogni interferenza indicata come foro, nuovo percorso o domanda per lo strutturista'],
      t:['check a frame against a MEP model and separate the openings to add from the clashes that the engineer must decide','controllare un telaio con un modello MEP e separare i fori da aggiungere dalle interferenze che deve decidere lo strutturista'],
      q:['A duct crosses a main beam. What do you do before you model a hole?','Un canale attraversa una trave principale. Cosa fai prima di modellare un foro?'],
      w:['a hole in a beam or a wall is a structural decision, so you must find it early.','un foro in una trave o in un setto è una decisione strutturale, quindi va trovato presto.'],
      s:{n:['Write the clash plan of the structural model for one project: tests with MEP and architecture, tolerances, and how a hole in a beam or wall is asked for, checked by the engineer and closed.','Scrivi il piano delle interferenze del modello strutturale di un progetto: controlli con impianti e architettura, tolleranze, e come un foro in trave o setto viene chiesto, verificato dallo strutturista e chiuso.'],
        o:['a clash plan for the structural model of one project, with the approval steps for holes','un piano delle interferenze per il modello strutturale di un progetto, con i passaggi di approvazione dei fori']}},
    mep: {b:['where your routes collide with beams and other systems','dove i tuoi percorsi si scontrano con travi e altri impianti'], n:['Check your MEP model in Navisworks against structure and ceilings, and against the other systems. Leave room for insulation, slopes and maintenance, and move the route that costs least to change.','Controlla in Navisworks il tuo modello MEP con strutture e controsoffitti, e con gli altri impianti. Lascia spazio per isolamento, pendenze e manutenzione, e sposta il percorso che costa meno cambiare.'],
      o:['one floor of your MEP model checked against structure, ceilings and other systems, with the routes corrected','un piano del tuo modello MEP controllato con strutture, controsoffitti e altri impianti, con i percorsi corretti','one floor of an MEP model checked against structure, ceilings and other systems, with the routes corrected','un piano di un modello MEP controllato con strutture, controsoffitti e altri impianti, con i percorsi corretti'],
      t:['coordinate one crowded corridor, with room for insulation, slopes and maintenance, and explain which system moved and why','coordinare un corridoio affollato, con spazio per isolamento, pendenze e manutenzione, e spiegare quale impianto si è spostato e perché'],
      q:['A duct, a drain and a cable tray want the same space. Which one moves first?','Un canale, uno scarico e una passerella vogliono lo stesso spazio. Quale si sposta per primo?'],
      w:['your systems share a small space with beams, ceilings and each other, so routes must be agreed early.','i tuoi impianti dividono poco spazio con travi, controsoffitti e tra loro, quindi i percorsi vanno concordati presto.'],
      s:{n:['Write the clash plan of the MEP models for one project: the order of priority between systems, clearances for insulation and maintenance, and who solves what by when.','Scrivi il piano delle interferenze dei modelli MEP di un progetto: l’ordine di priorità tra gli impianti, gli spazi per isolamento e manutenzione, e chi risolve cosa entro quando.'],
        o:['a clash plan for the MEP models of one project, with priorities between systems and clearances','un piano delle interferenze per i modelli MEP di un progetto, con priorità tra impianti e spazi liberi']}}},
  ifc43: {
    arc: {b:['rooms, walls and doors that open in any BIM software','locali, muri e porte leggibili in ogni software BIM'], n:['Export your architectural model to IFC and open it in a free viewer. Check that rooms arrive as IfcSpace, walls and doors in the right class, and fire rating in the door properties. Fix the export and try again.','Esporta il tuo modello architettonico in IFC e aprilo in un visualizzatore gratuito. Controlla che i locali arrivino come IfcSpace, muri e porte nella classe giusta e la resistenza al fuoco nelle proprietà delle porte. Correggi l’export e riprova.'],
      o:['an IFC of your architectural model with rooms, walls and doors in the right classes, checked in a second program','un IFC del tuo modello architettonico con locali, muri e porte nelle classi giuste, controllato in un secondo programma','an IFC of an architectural model with rooms, walls and doors in the right classes, checked in a second program','un IFC di un modello architettonico con locali, muri e porte nelle classi giuste, controllato in un secondo programma'],
      t:['export an architectural model and prove in a viewer that rooms, walls and doors kept their class and data','esportare un modello architettonico e dimostrare in un visualizzatore che locali, muri e porte hanno mantenuto classe e dati'],
      q:['The rooms are missing from your IFC file. What do you check?','Nel tuo file IFC mancano i locali. Cosa controlli?'],
      w:['structural and MEP teams often work on your architectural model in other software, so rooms and walls must arrive whole.','i team di strutture e impianti usano spesso il tuo modello architettonico in altri software, quindi locali e muri devono arrivare completi.'],
      s:{n:['Define the IFC export settings for your architectural models: rooms, wall layers, door and window properties. Test them on two projects with the team that receives the files.','Definisci le impostazioni di export IFC per i tuoi modelli architettonici: locali, stratigrafie, proprietà di porte e finestre. Provale su due progetti con il team che riceve i file.'],
        o:['IFC export settings for architectural models, tested on two projects','impostazioni di export IFC per i modelli architettonici, provate su due progetti']}},
    str: {b:['a frame that reaches the engineer’s software whole','un telaio che arriva completo nel software dello strutturista'], n:['Export your structural model to IFC and open it in a second program. Check that foundations, columns and beams arrive in the right class, with material, section and the load-bearing property. Fix the export and try again.','Esporta il tuo modello strutturale in IFC e aprilo in un secondo programma. Controlla che fondazioni, pilastri e travi arrivino nella classe giusta, con materiale, sezione e proprietà portante. Correggi l’export e riprova.'],
      o:['an IFC of your structural model with the right classes, materials and sections, checked in a second program','un IFC del tuo modello strutturale con classi, materiali e sezioni corretti, controllato in un secondo programma','an IFC of a structural model with the right classes, materials and sections, checked in a second program','un IFC di un modello strutturale con classi, materiali e sezioni corretti, controllato in un secondo programma'],
      t:['send a frame to a second program through IFC and list what arrived right, what changed and what was lost','passare un telaio a un secondo programma tramite IFC ed elencare cosa è arrivato bene, cosa è cambiato e cosa si è perso'],
      q:['The engineer opens your IFC and some beams have no material. What do you check?','Lo strutturista apre il tuo IFC e alcune travi non hanno il materiale. Cosa controlli?'],
      s:{n:['Define the IFC export settings for your structural models: classes, materials, sections and marks. Test them on two projects with the engineer or the workshop that receives the files.','Definisci le impostazioni di export IFC per i tuoi modelli strutturali: classi, materiali, sezioni e contrassegni. Provale su due progetti con lo strutturista o l’officina che riceve i file.'],
        o:['IFC export settings for structural models, tested on two projects','impostazioni di export IFC per i modelli strutturali, provate su due progetti']}},
    mep: {b:['systems and equipment that open in any BIM software','sistemi e apparecchiature leggibili in ogni software BIM'], n:['Export your MEP model to IFC and open it in a free viewer. Check that ducts, pipes and equipment arrive in the right class, still belong to their system, and keep size and flow. Fix the export and try again.','Esporta il tuo modello MEP in IFC e aprilo in un visualizzatore gratuito. Controlla che canali, tubi e apparecchiature arrivino nella classe giusta, restino nel loro sistema e mantengano dimensioni e portate. Correggi l’export e riprova.'],
      o:['an IFC of your MEP model where every element keeps its class, system and size, checked in a second program','un IFC del tuo modello MEP in cui ogni elemento mantiene classe, sistema e dimensione, controllato in un secondo programma','an IFC of an MEP model where every element keeps its class, system and size, checked in a second program','un IFC di un modello MEP in cui ogni elemento mantiene classe, sistema e dimensione, controllato in un secondo programma'],
      t:['export a MEP model and prove in a viewer that the elements kept their class, system and size','esportare un modello MEP e dimostrare in un visualizzatore che gli elementi hanno mantenuto classe, sistema e dimensione'],
      q:['In the IFC, your equipment arrives as generic objects. How do you fix it?','Nell’IFC le tue apparecchiature arrivano come oggetti generici. Come risolvi?'],
      w:['MEP elements easily lose their class or system in an export, and the other teams then cannot use them.','gli elementi MEP perdono facilmente classe o sistema nell’export, e gli altri team non riescono più a usarli.'],
      s:{n:['Define the IFC export settings for your MEP models: classes for equipment and terminals, systems, sizes and flows. Test them on two projects with the team that receives the files.','Definisci le impostazioni di export IFC per i tuoi modelli MEP: classi per apparecchiature e terminali, sistemi, dimensioni e portate. Provale su due progetti con il team che riceve i file.'],
        o:['IFC export settings for MEP models, tested on two projects','impostazioni di export IFC per i modelli MEP, provate su due progetti']}}},
  dynamo: {
    arc: {b:['automatic door numbers, room data and sheets in Revit','porte numerate, dati dei locali e tavole in automatico'], n:['Automate one task on rooms, doors or sheets: for example, number the doors from the room they open into, or create the sheets from a list.','Automatizza un’attività su locali, porte o tavole: per esempio, numera le porte in base al locale in cui si aprono, o crea le tavole da un elenco.'],
      o:['a Dynamo graph that numbers doors from their rooms, or creates sheets from a list','un grafo Dynamo che numera le porte dai locali, o crea le tavole da un elenco'],
      t:['run your graph on a second architectural model and explain what happens with a door that has no room','usare il grafo su un secondo modello architettonico e spiegare cosa succede con una porta senza locale'],
      w:['numbering doors and rooms and making sheets takes hours by hand and always follows the same rules.','numerare porte e locali e creare tavole richiede ore a mano e segue sempre le stesse regole.'],
      s:{n:['Choose one task that every architectural project repeats, such as door numbering or sheet sets, automate it in Dynamo and write a one-page guide for the team.','Scegli un’attività che ogni progetto architettonico ripete, come la numerazione delle porte o le serie di tavole, automatizzala in Dynamo e scrivi una guida di una pagina per il team.'],
        o:['one automated task on doors, rooms or sheets, with a one-page guide for the team','un’attività automatizzata su porte, locali o tavole, con una guida di una pagina per il team']}},
    str: {b:['automatic column marks and level checks in Revit','contrassegni dei pilastri e controlli di quota in automatico'], n:['Automate one task on the frame: for example, give every column a mark from its grid position, or list the beams whose level is wrong.','Automatizza un’attività sul telaio: per esempio, assegna a ogni pilastro un contrassegno dalla posizione in griglia, o elenca le travi con la quota sbagliata.'],
      o:['a Dynamo graph that marks the columns from their grid position, or lists the beams with a wrong level','un grafo Dynamo che contrassegna i pilastri dalla posizione in griglia, o elenca le travi con la quota sbagliata'],
      t:['run your graph on a second frame and explain what happens with a column that is off the grid','usare il grafo su un secondo telaio e spiegare cosa succede con un pilastro fuori griglia'],
      w:['marks, levels and schedules of a frame follow fixed rules, so a graph can write them without mistakes.','contrassegni, quote e abachi di un telaio seguono regole fisse, quindi un grafo può scriverli senza errori.'],
      s:{n:['Choose one task that every structural project repeats, such as column marks or level checks, automate it in Dynamo and write a one-page guide for the team.','Scegli un’attività che ogni progetto strutturale ripete, come i contrassegni dei pilastri o il controllo delle quote, automatizzala in Dynamo e scrivi una guida di una pagina per il team.'],
        o:['one automated task on marks or levels, with a one-page guide for the team','un’attività automatizzata su contrassegni o quote, con una guida di una pagina per il team']}},
    mep: {b:['automatic room names and system checks in Revit','nomi dei locali e controlli dei sistemi in automatico'], n:['Automate one task on systems or equipment: for example, write the room name into every terminal, or list the elements without a system.','Automatizza un’attività su sistemi o apparecchiature: per esempio, scrivi il nome del locale in ogni terminale, o elenca gli elementi senza sistema.'],
      o:['a Dynamo graph that writes the room into every terminal, or lists the elements without a system','un grafo Dynamo che scrive il locale in ogni terminale, o elenca gli elementi senza sistema'],
      t:['run your graph on a second MEP model and explain what happens with a terminal outside any room','usare il grafo su un secondo modello MEP e spiegare cosa succede con un terminale fuori da ogni locale'],
      w:['a MEP model has hundreds of terminals and devices, and filling in their data by hand brings mistakes.','un modello MEP ha centinaia di terminali e dispositivi, e compilarne i dati a mano porta errori.'],
      s:{n:['Choose one task that every MEP project repeats, such as room names in terminals or system checks, automate it in Dynamo and write a one-page guide for the team.','Scegli un’attività che ogni progetto MEP ripete, come i nomi dei locali nei terminali o il controllo dei sistemi, automatizzala in Dynamo e scrivi una guida di una pagina per il team.'],
        o:['one automated task on terminals or systems, with a one-page guide for the team','un’attività automatizzata su terminali o sistemi, con una guida di una pagina per il team']}}},
  powerbi: {
    arc: {b:['a page of room areas and missing door data','una pagina con superfici dei locali e dati mancanti'], n:['Build one page from your room and door schedules: area by use and level, and the rooms and doors with missing data.','Crea una pagina dagli abachi di locali e porte: superfici per uso e livello, e locali e porte con dati mancanti.'], o:['a dashboard of room areas by use and level, with the rooms and doors that miss data','una dashboard delle superfici dei locali per uso e livello, con locali e porte senza dati']},
    str: {b:['a page of concrete volumes by element and level','una pagina con i volumi di calcestruzzo per elemento'], n:['Build one page from your column, beam and slab schedules: concrete volume by element and level, and the elements without a material.','Crea una pagina dagli abachi di pilastri, travi e solai: volume di calcestruzzo per elemento e livello, ed elementi senza materiale.'], o:['a dashboard of concrete volumes by element and level, with the elements that miss a material','una dashboard dei volumi di calcestruzzo per elemento e livello, con gli elementi senza materiale']},
    mep: {b:['a page of equipment and lengths by system','una pagina con apparecchiature e lunghezze per sistema'], n:['Build one page from your MEP schedules: equipment by system and level, duct or pipe lengths by size, and the items with missing data.','Crea una pagina dagli abachi MEP: apparecchiature per sistema e livello, lunghezze di canali o tubi per dimensione, ed elementi con dati mancanti.'], o:['a dashboard of equipment and lengths by system, with the items that miss data','una dashboard di apparecchiature e lunghezze per sistema, con gli elementi senza dati']}},
  python: {
    arc: {b:['a script that checks your room and door schedules','uno script che controlla gli abachi di locali e porte'], n:['Use pandas to read your room and door schedules, find rooms without a use and doors without a fire rating, and write a report.','Usa pandas per leggere gli abachi di locali e porte, trovare locali senza destinazione d’uso e porte senza resistenza al fuoco, e scrivere un report.'], o:['a script that finds rooms and doors with missing data and writes a report','uno script che trova locali e porte con dati mancanti e scrive un report']},
    str: {b:['a script that checks your column and beam schedules','uno script che controlla gli abachi di pilastri e travi'], n:['Use pandas to read your column and beam schedules, find repeated marks and missing materials, and write a report.','Usa pandas per leggere gli abachi di pilastri e travi, trovare contrassegni ripetuti e materiali mancanti, e scrivere un report.'], o:['a script that finds repeated marks and missing materials in a frame and writes a report','uno script che trova contrassegni ripetuti e materiali mancanti in un telaio e scrive un report']},
    mep: {b:['a script that checks your equipment schedules','uno script che controlla gli abachi delle apparecchiature'], n:['Use pandas to read your equipment schedules, find items without a system, size or flow, and write a report.','Usa pandas per leggere gli abachi delle apparecchiature, trovare elementi senza sistema, dimensione o portata, e scrivere un report.'], o:['a script that finds equipment without a system, size or flow and writes a report','uno script che trova apparecchiature senza sistema, dimensione o portata e scrive un report']}},
  sql: {
    arc: {b:['questions to data: which room areas changed','domande ai dati: quali superfici dei locali sono cambiate'], n:['Learn SELECT, JOIN and GROUP BY. Load the room schedules of two model versions into SQLite and find which areas changed.','Impara SELECT, JOIN e GROUP BY. Carica in SQLite gli abachi dei locali di due versioni del modello e trova quali superfici sono cambiate.'], o:['a small database that shows which room areas changed between two versions','un piccolo database che mostra quali superfici dei locali sono cambiate tra due versioni']},
    str: {b:['questions to data: which sections and volumes changed','domande ai dati: quali sezioni e volumi sono cambiati'], n:['Learn SELECT, JOIN and GROUP BY. Load the element schedules of two model versions into SQLite and find which sections and volumes changed.','Impara SELECT, JOIN e GROUP BY. Carica in SQLite gli abachi degli elementi di due versioni del modello e trova quali sezioni e volumi sono cambiati.'], o:['a small database that shows which sections and volumes changed between two versions','un piccolo database che mostra quali sezioni e volumi sono cambiati tra due versioni']},
    mep: {b:['questions to data: which equipment changed','domande ai dati: quali apparecchiature sono cambiate'], n:['Learn SELECT, JOIN and GROUP BY. Load the equipment schedules of two model versions into SQLite and find what was added, removed or resized.','Impara SELECT, JOIN e GROUP BY. Carica in SQLite gli abachi delle apparecchiature di due versioni del modello e trova cosa è stato aggiunto, tolto o ridimensionato.'], o:['a small database that shows which equipment changed between two versions','un piccolo database che mostra quali apparecchiature sono cambiate tra due versioni']}}
};
// The same, for the roles that work across disciplines
const ROLE_TEXT = {
  clash: {
    coord: {b:['bringing the models together and solving their clashes','unire i modelli e risolvere le loro interferenze'], n:['Bring the architectural, structural and MEP models of one floor together in Navisworks. Test them in pairs, group the clashes by cause, give each group an owner and a date, and lead one meeting on them.','Unisci in Navisworks i modelli architettonico, strutturale e MEP di un piano. Controllali a coppie, raggruppa le interferenze per causa, assegna a ogni gruppo un responsabile e una data, e guida una riunione.'],
      o:['a clash report on three disciplines, grouped by cause, with owners, dates and BCF issues','un report delle interferenze tra tre discipline, raggruppate per causa, con responsabili, date e segnalazioni BCF'],
      t:['turn the raw clashes of three models into a short list of problems, each with an owner and a date','trasformare le interferenze grezze di tre modelli in un breve elenco di problemi, ognuno con un responsabile e una data']}},
  ifc43: {
    coord: {b:['joining models made in different software','unire modelli fatti con software diversi'], n:['Take the IFC files of two disciplines, join them in a free viewer and check position, levels, classes and required properties. Write to each team what to fix in its export.','Prendi i file IFC di due discipline, uniscili in un visualizzatore gratuito e controlla posizione, livelli, classi e proprietà richieste. Scrivi a ogni team cosa correggere nell’export.'],
      o:['two IFC models joined in one viewer, with a list of export fixes for each team','due modelli IFC uniti in un visualizzatore, con un elenco di correzioni dell’export per ogni team'],
      t:['join IFC models from two programs and find why one is in the wrong place or misses its data','unire modelli IFC di due programmi e capire perché uno è nel posto sbagliato o senza dati'],
      q:['Two IFC models do not line up. What do you check first?','Due modelli IFC non coincidono. Cosa controlli per prima cosa?']},
    dm: {b:['the open BIM format, read as data','il formato BIM aperto, letto come dati'], n:['Open one IFC file as data, not as a drawing: list its element classes, property sets and units, then compare the same properties in the IFC of two disciplines.','Apri un file IFC come dati, non come disegno: elenca classi degli elementi, set di proprietà e unità, poi confronta le stesse proprietà negli IFC di due discipline.'],
      o:['a table of the classes and properties found in two IFC files, with the differences marked','una tabella delle classi e delle proprietà trovate in due file IFC, con le differenze segnate'],
      t:['find any property of an element in an IFC file and say which property set it comes from','trovare qualsiasi proprietà di un elemento in un file IFC e dire da quale set di proprietà viene']}},
  qaqc: {
    coord: {b:['the check every model passes before coordination','il controllo di ogni modello prima del coordinamento'], n:['Write the check that every team’s model must pass before coordination: shared origin, levels, names, required data. Run it on models of two disciplines and send each team its list.','Scrivi il controllo che il modello di ogni team deve superare prima del coordinamento: origine condivisa, livelli, codifica, dati richiesti. Applicalo ai modelli di due discipline e invia a ogni team il suo elenco.'],
      o:['one entry check for all models, run on two disciplines, with a list of errors for each team','un controllo in ingresso per tutti i modelli, applicato a due discipline, con un elenco di errori per ogni team'],
      t:['decide with a written check whether a model from another team can enter coordination, and explain why','decidere con un controllo scritto se il modello di un altro team può entrare nel coordinamento, e spiegare perché'],
      w:['a clash test is useful only when every model that enters it has been checked first.','un controllo delle interferenze serve solo se ogni modello è stato verificato prima.'],
      s:{n:['Compare how 3 teams deliver their models today, agree one entry check with them, and follow for a month how many models pass at the first try.','Confronta come 3 team consegnano oggi i modelli, concorda con loro un unico controllo in ingresso e segui per un mese quanti modelli lo superano al primo tentativo.'], o:['one entry check agreed with 3 teams, with the share of models that pass at the first try','un controllo in ingresso concordato con 3 team, con la quota di modelli che lo superano al primo tentativo']}},
    mgr: {b:['the company’s rule for a good model','la regola dell’azienda per un buon modello'], n:['Decide what “good quality” means for your company’s models: a one-page rule with who checks, when, and what happens if a model fails. Try it on one delivery.','Decidi cosa significa “buona qualità” per i modelli della tua azienda: una regola di una pagina con chi controlla, quando, e cosa succede se un modello non passa. Provala su una consegna.'],
      o:['a one-page quality rule with checks, owners and dates, tried on one delivery','una regola di qualità di una pagina con controlli, responsabili e date, provata su una consegna'],
      t:['show for one delivery who checked what, when, and who accepted it','mostrare per una consegna chi ha controllato cosa, quando, e chi l’ha accettata'],
      q:['A project manager wants to deliver a model that failed the check. What do you do?','Un project manager vuole consegnare un modello che non ha superato il controllo. Cosa fai?'],
      w:['you answer for the quality of what the company delivers, not for one model.','rispondi della qualità di ciò che l’azienda consegna, non di un singolo modello.'],
      s:{n:['Audit the quality checks of 3 recent projects: what was checked, by whom, and which errors still reached the client. Then change the company rule where it failed.','Verifica i controlli di qualità di 3 progetti recenti: cosa è stato controllato, da chi, e quali errori sono arrivati lo stesso al cliente. Poi cambia la regola aziendale dove non ha funzionato.'], o:['a short audit of 3 projects and one change to the company’s quality rule','un breve audit di 3 progetti e una modifica alla regola di qualità dell’azienda']}},
    cde: {b:['checks on file names, metadata and approvals','controlli su codifica, metadati e approvazioni dei file'], n:['Write the checks a file must pass before it changes status in the CDE: name, metadata, format, approval. Try them on 20 files and count the ones that fail.','Scrivi i controlli che un file deve superare prima di cambiare stato nell’ACDat: codifica, metadati, formato, approvazione. Provali su 20 file e conta quelli che non passano.'],
      o:['a check on names, metadata and approval for 20 files, with the errors counted by type','un controllo di codifica, metadati e approvazione su 20 file, con gli errori contati per tipo'],
      t:['find in a CDE the files with a wrong name, missing metadata or a status without approval','trovare in un ACDat i file con codifica sbagliata, metadati mancanti o uno stato senza approvazione'],
      q:['A file was published without approval. What do you do first?','Un file è stato pubblicato senza approvazione. Cosa fai per prima cosa?'],
      w:['you check the files and their data before they are shared, not the geometry of the models.','controlli i file e i loro dati prima della condivisione, non la geometria dei modelli.'],
      s:{n:['Measure one month of deliveries in your CDE: how many files were refused, for which reason and from which team. Then change the form or rule that causes most errors.','Misura un mese di consegne nel tuo ACDat: quanti file sono stati respinti, per quale motivo e da quale team. Poi cambia il modulo o la regola che causa più errori.'], o:['one month of refused files by reason and team, with one rule changed','un mese di file respinti per motivo e team, con una regola modificata']}},
    dm: {b:['rules that measure how good model data is','regole che misurano la qualità dei dati dei modelli'], n:['Take the exports of 3 models and profile them: which fields are empty, which values are not allowed, which names change from model to model. Write the rules, then automate 3 of them.','Prendi gli export di 3 modelli e analizzali: quali campi sono vuoti, quali valori non sono ammessi, quali nomi cambiano da un modello all’altro. Scrivi le regole, poi automatizzane 3.'],
      o:['a data quality report on 3 models, with 3 rules that run automatically','un report sulla qualità dei dati di 3 modelli, con 3 regole automatiche'],
      t:['measure how complete and consistent the data of 3 models is, with rules that another person can run','misurare quanto i dati di 3 modelli sono completi e coerenti, con regole che un’altra persona può eseguire'],
      q:['Two models use different names for the same property. How do you compare them?','Due modelli usano nomi diversi per la stessa proprietà. Come li confronti?'],
      s:{n:['Set data quality rules for all the models of one client, measure them every month, and agree with each team who corrects what.','Definisci le regole di qualità dei dati per tutti i modelli di un cliente, misurale ogni mese e concorda con ogni team chi corregge cosa.'], o:['a monthly data quality measure for the models of one client, with an owner for each rule','una misura mensile della qualità dei dati per i modelli di un cliente, con un responsabile per ogni regola']}}},
  cde: {
    dm: {b:['the shared file space, as a source of data','l’ambiente condiviso dei file, come fonte di dati'], n:['Export the file list of a CDE with its metadata and find which fields are filled in, which are empty and which could feed a report.','Esporta l’elenco dei file di un ACDat con i metadati e trova quali campi sono compilati, quali vuoti e quali potrebbero alimentare un report.'],
      o:['a table of the CDE metadata with the share of filled fields, ready for a report','una tabella dei metadati dell’ACDat con la quota di campi compilati, pronta per un report'],
      t:['say which data a CDE can give you, in which format, and which fields you can trust','dire quali dati può darti un ACDat, in quale formato, e di quali campi ti puoi fidare'],
      w:['it is where model data and file data come from, so its metadata must be readable.','è da qui che arrivano i dati dei modelli e dei file, quindi i metadati devono essere leggibili.'],
      s:{n:['Agree with the CDE manager which metadata every file must have, then measure on one live project how many files respect it.','Concorda con il CDE manager quali metadati deve avere ogni file, poi misura su un progetto in corso quanti file li rispettano.'], o:['an agreed list of file metadata, measured on one live project','un elenco concordato di metadati dei file, misurato su un progetto in corso']}},
    coord: {b:['the right model version, shared at the right time','la versione giusta del modello, condivisa al momento giusto'], n:['Follow one coordination cycle in a CDE: which models you take, in which status, where you publish the federated model and where the issues go. Draw it on one page.','Segui un ciclo di coordinamento in un ACDat: quali modelli prendi, in quale stato, dove pubblichi il modello federato e dove vanno le segnalazioni. Disegnalo in una pagina.'],
      o:['a one-page map of one coordination cycle in the CDE, from shared models to closed issues','una mappa di una pagina di un ciclo di coordinamento nell’ACDat, dai modelli condivisi alle segnalazioni chiuse'],
      t:['say for any model in the federated file its version, its status and who shared it','dire per ogni modello del file federato la versione, lo stato e chi l’ha condiviso'],
      q:['One team worked on an old version of the federated model. How do you prevent it next time?','Un team ha lavorato su una versione vecchia del modello federato. Come lo eviti la prossima volta?'],
      w:['you coordinate the right version only if every model is shared with the right status.','coordini la versione giusta solo se ogni modello è condiviso con lo stato corretto.'],
      s:{n:['Check one live project: do all teams use models with the right status for coordination? List the 5 main gaps and agree a fix with the CDE manager.','Controlla un progetto in corso: tutti i team usano per il coordinamento modelli con lo stato giusto? Elenca le 5 lacune principali e concorda una soluzione con il CDE manager.'], o:['the 5 main gaps between CDE status and coordination on one project, each with a fix','le 5 lacune principali tra stati dell’ACDat e coordinamento su un progetto, ognuna con una soluzione']}},
    mgr: {b:['choosing the shared file space and its rules','scegliere l’ambiente condiviso dei file e le sue regole'], n:['Write what your company asks of any CDE: statuses, naming, permissions, archive, and who runs it. Then compare two products with that list.','Scrivi cosa chiede la tua azienda a qualsiasi ACDat: stati, codifica, permessi, archivio e chi lo gestisce. Poi confronta due prodotti con quell’elenco.'],
      o:['a one-page list of CDE requirements, used to compare two products','un elenco di una pagina dei requisiti dell’ACDat, usato per confrontare due prodotti'],
      t:['explain why your company uses its CDE, who runs it, and what happens to the data when a project ends','spiegare perché la tua azienda usa il suo ACDat, chi lo gestisce e cosa succede ai dati quando un progetto finisce'],
      q:['The client has its own CDE and your company has another. How do you organise the exchange?','Il committente ha un suo ACDat e la tua azienda un altro. Come organizzi lo scambio?'],
      w:['you choose the CDE and its rules for the company, while others run it every day.','scegli l’ACDat e le sue regole per l’azienda, mentre altri lo gestiscono ogni giorno.'],
      s:{n:['Compare how 3 live projects use the CDE, choose one common set-up, and decide who approves an exception.','Confronta come 3 progetti in corso usano l’ACDat, scegli un’impostazione comune e decidi chi approva un’eccezione.'], o:['one common CDE set-up for the company, based on 3 projects, with a rule for exceptions','un’impostazione comune dell’ACDat per l’azienda, basata su 3 progetti, con una regola per le eccezioni']}}},
  infoplans: {
    dm: {b:['which data the client asks for, and how to check it','quali dati chiede il committente, e come controllarli'], n:['Take a real public capitolato informativo and list every data request in it: property, unit, format, delivery. Mark the ones that a program could check.','Prendi un vero capitolato informativo pubblico ed elenca ogni richiesta di dati: proprietà, unità, formato, consegna. Segna quelle che un programma potrebbe controllare.'],
      o:['a table of the data requests of a real capitolato informativo, with the ones that can be checked automatically','una tabella delle richieste di dati di un vero capitolato informativo, con quelle controllabili in automatico'],
      t:['turn the data requests of a capitolato informativo into rules that a program can check','trasformare le richieste di dati di un capitolato informativo in regole che un programma può controllare'],
      w:['the data you must collect and check is decided in these documents.','i dati da raccogliere e controllare si decidono in questi documenti.'],
      s:{n:['Take the capitolato informativo of one of your projects and compare its data requests with what the models really contain. Then write the data section of the next pGI.','Prendi il capitolato informativo di un tuo progetto e confronta le richieste di dati con ciò che i modelli contengono davvero. Poi scrivi la sezione dati del prossimo pGI.'], o:['the data section of a pGI, based on what one project asked for and what it received','la sezione dati di un pGI, basata su cosa un progetto ha chiesto e cosa ha ricevuto']}},
    spec: {b:['what the client asks of your model','cosa chiede il committente al tuo modello'], n:['Take a real public capitolato informativo and mark every line that concerns your model: level of detail, formats, names, delivery dates. Write what you would do for each one.','Prendi un vero capitolato informativo pubblico e segna ogni riga che riguarda il tuo modello: livello di dettaglio, formati, codifica, date di consegna. Scrivi cosa faresti per ognuna.'],
      o:['a one-page list of what a real capitolato informativo asks of your model','un elenco di una pagina di cosa chiede al tuo modello un vero capitolato informativo','a one-page list of what a real capitolato informativo asks of a model','un elenco di una pagina di cosa chiede a un modello un vero capitolato informativo'],
      t:['read a capitolato informativo and list what your model must contain, in which format and by when','leggere un capitolato informativo ed elencare cosa deve contenere il tuo modello, in quale formato e entro quando'],
      w:['this document says what your model must contain, so read it before you start modelling.','questo documento dice cosa deve contenere il tuo modello, quindi leggilo prima di iniziare a modellare.'],
      s:{n:['Take a real public capitolato informativo and write the modelling part of the oGI for your discipline: content, level of detail, software and checks.','Prendi un vero capitolato informativo pubblico e scrivi la parte di modellazione dell’oGI per la tua disciplina: contenuti, livello di dettaglio, software e controlli.'], o:['the modelling part of an oGI for your discipline, in answer to a real capitolato informativo','la parte di modellazione di un oGI per la tua disciplina, in risposta a un vero capitolato informativo','the modelling part of an oGI for one discipline, in answer to a real capitolato informativo','la parte di modellazione di un oGI per una disciplina, in risposta a un vero capitolato informativo']}},
    mgr: {b:['what the client asks, and what the company can promise','cosa chiede il committente, e cosa può promettere l’azienda'], n:['Take a real public capitolato informativo and decide if your company could answer it: which requests you meet, which you do not, what is missing and what it costs. Then write a 2-page oGI outline.','Prendi un vero capitolato informativo pubblico e decidi se la tua azienda potrebbe rispondere: quali richieste soddisfa, quali no, cosa manca e quanto costa. Poi scrivi una bozza di oGI di 2 pagine.'],
      o:['a go or no-go table for a real capitolato informativo, and a 2-page oGI outline','una tabella per decidere se partecipare a una gara reale, e una bozza di oGI di 2 pagine'],
      t:['say within a day whether your company can answer a capitolato informativo, and which promises are risky','dire in un giorno se la tua azienda può rispondere a un capitolato informativo, e quali promesse sono rischiose'],
      w:['you sign what the company promises to the client, so you must know what it can really deliver.','firmi ciò che l’azienda promette al committente, quindi devi sapere cosa può davvero consegnare.']},
    cde: {b:['the client’s rules for the shared file space','le regole del committente per l’ambiente condiviso'], n:['Take a real public capitolato informativo and find every rule about the CDE: who provides it, statuses, names, formats, access, archive. Write the CDE section of an oGI.','Prendi un vero capitolato informativo pubblico e trova ogni regola sull’ACDat: chi lo fornisce, stati, codifica, formati, accessi, archivio. Scrivi la sezione ACDat di un oGI.'],
      o:['the CDE section of an oGI, in answer to a real capitolato informativo','la sezione ACDat di un oGI, in risposta a un vero capitolato informativo'],
      t:['turn the CDE rules of a capitolato informativo into folders, statuses and permissions','trasformare le regole sull’ACDat di un capitolato informativo in cartelle, stati e permessi'],
      q:['The capitolato informativo asks for a status that your CDE does not have. What do you do?','Il capitolato informativo chiede uno stato che il tuo ACDat non ha. Cosa fai?'],
      w:['the rules for the CDE are written here, and you must turn them into a working set-up.','le regole dell’ACDat sono scritte qui, e tu devi trasformarle in un ambiente funzionante.'],
      s:{n:['Write a reusable CDE section for your company’s oGI and pGI: statuses, naming, access, security and archive. Test it on a real capitolato informativo.','Scrivi una sezione ACDat riutilizzabile per oGI e pGI della tua azienda: stati, codifica, accessi, sicurezza e archivio. Provala su un vero capitolato informativo.'], o:['a reusable CDE section for oGI and pGI, tested on a real capitolato informativo','una sezione ACDat riutilizzabile per oGI e pGI, provata su un vero capitolato informativo']}}},
  iso19650: {
    coord: {b:['who checks a model before it is shared','chi controlla un modello prima che sia condiviso'], n:['Read ISO 19650-1 and -2 with one question in mind: which checks happen before a model is shared, and who does them? Map them on one project you know.','Leggi la ISO 19650-1 e -2 con una domanda: quali controlli si fanno prima di condividere un modello, e chi li fa? Riportali su un progetto che conosci.'],
      o:['a one-page map of the checks before a model is shared, with a name next to each one','una mappa di una pagina dei controlli prima di condividere un modello, con un nome accanto a ognuno'],
      w:['it separates the check a team does on its own model from the coordination that you lead.','distingue il controllo che un team fa sul proprio modello dal coordinamento che guidi tu.']},
    mgr: {b:['who is responsible for project information','chi è responsabile delle informazioni di progetto'], n:['Read ISO 19650-1 and -2 and write, for one project, who appoints whom, who is responsible for information and which documents they exchange.','Leggi la ISO 19650-1 e -2 e scrivi, per un progetto, chi incarica chi, chi è responsabile delle informazioni e quali documenti si scambiano.'],
      o:['a one-page chart of the parties, responsibilities and documents of one project in ISO 19650 terms','uno schema di una pagina di soggetti, responsabilità e documenti di un progetto secondo la ISO 19650'],
      w:['company rules, contracts and roles are built on its process, so it comes before the rest.','regole aziendali, contratti e ruoli si basano sul suo processo, quindi viene prima del resto.']},
    cde: {b:['the states and approvals of project files','gli stati e le approvazioni dei file di progetto'], n:['Read the parts of ISO 19650-1 and -2 on information containers and their states. Follow one file through work in progress, shared, published and archive, and note who approves each step.','Leggi le parti della ISO 19650-1 e -2 sui contenitori informativi e i loro stati. Segui un file tra lavorazione, condivisione, pubblicazione e archivio, e annota chi approva ogni passaggio.'],
      o:['the path of one file through the four states, with who approves each step','il percorso di un file nei quattro stati, con chi approva ogni passaggio'],
      w:['the states and approvals of your CDE come from this standard.','gli stati e le approvazioni del tuo ACDat vengono da questa norma.']}},
  powerbi: {
    coord: {b:['a page of open issues by team','una pagina con le segnalazioni aperte per team'], n:['Build one page from your clash or issue export: open issues by team, age and week.','Crea una pagina dall’export delle interferenze o delle segnalazioni: segnalazioni aperte per team, età e settimana.'], o:['a dashboard of open coordination issues by team and week','una dashboard delle segnalazioni di coordinamento aperte per team e settimana'], w:['it shows each team which issues are still open, week by week.','mostra a ogni team quali segnalazioni sono ancora aperte, settimana per settimana.']},
    mgr: {b:['a page of BIM results for the management','una pagina di risultati BIM per la direzione'], n:['Build one page for the management: projects, model checks passed, late deliveries and training done. Leave out what nobody will act on.','Crea una pagina per la direzione: progetti, controlli superati, consegne in ritardo e formazione fatta. Lascia fuori ciò su cui nessuno agirà.'], o:['a one-page dashboard of BIM results by project for the management','una dashboard di una pagina con i risultati BIM per progetto, per la direzione'], w:['you must show the management what BIM brings, in numbers they can read.','devi mostrare alla direzione cosa porta il BIM, con numeri che sa leggere.']},
    cde: {b:['a page of files by status and late approvals','una pagina con stati dei file e approvazioni in ritardo'], n:['Build one page from the file list of a CDE: files by status, late approvals and files with missing metadata.','Crea una pagina dall’elenco dei file di un ACDat: file per stato, approvazioni in ritardo e file con metadati mancanti.'], o:['a dashboard of CDE files by status, with late approvals and missing metadata','una dashboard dei file dell’ACDat per stato, con approvazioni in ritardo e metadati mancanti'], w:['it shows where files are waiting for approval, and in which team.','mostra dove i file aspettano un’approvazione, e in quale team.']}}
};
const CV_HEAD = {revit:['Revit','Revit'], qaqc:['Model quality','Qualità dei modelli'], clash:['Clash detection (Navisworks)','Clash detection (Navisworks)'], ifc43:['IFC','IFC'], dynamo:['Dynamo','Dynamo'], powerbi:['Power BI','Power BI'], python:['Python','Python'], sql:['SQL','SQL'], cde:['CDE (ACDat)','ACDat (CDE)'], infoplans:['Information plans','Piani informativi'], iso19650:['ISO 19650','ISO 19650'], ids:['IDS','IDS'], solibri:['Solibri','Solibri'], mepparams:['MEP data','Dati MEP'], mepopenings:['Openings (forometrie)','Forometrie'], assetinfo:['Asset information','Informazioni per la gestione'], bimorg:['BIM organisation','Organizzazione BIM'], strdocs:['Structural drawings','Tavole strutturali'], accadmin:['Autodesk Construction Cloud','Autodesk Construction Cloud']};
// Senior exercise (n), result (o) and test (t) for skills that are already the daily work of the role: the exercise of a junior would be too easy.
// Group: a discipline (mep) or a role. A skill that is new also for a senior keeps the general exercise on purpose.
const SENIOR_TEXT = {
  cde: [["mod"], {n:["Take one week of your team's files in the CDE and check the name, status and approval of each one. Find the three errors that come back most, then agree with the CDE manager one short rule that prevents them.", "Prendi una settimana di file del tuo team nell’ACDat e controlla codifica, stato e approvazione di ognuno. Trova i tre errori più frequenti, poi concorda con il CDE manager una breve regola che li eviti."],
    o:["a check of one week of team files, with the three most frequent errors and one agreed rule", "un controllo di una settimana di file del team, con i tre errori più frequenti e una regola concordata"],
    t:["explain to a new colleague which file to use and why, and what to do when a status is wrong", "spiegare a un nuovo collega quale file usare e perché, e cosa fare quando uno stato è sbagliato"]}],
  ids: [["dm"], {n:["Take the information requirements of one real project and write them as a set of IDS files, one for each discipline. Test them on the IFC models that were delivered, and list the requirements that IDS cannot check.", "Prendi i requisiti informativi di un progetto reale e scrivili come una serie di file IDS, uno per disciplina. Provali sui modelli IFC consegnati ed elenca i requisiti che l’IDS non può controllare."],
    o:["a set of IDS files for one project, by discipline, with a list of what needs another check", "una serie di file IDS per un progetto, per disciplina, con un elenco di ciò che richiede un altro controllo"],
    t:["say for each requirement of a project if IDS can check it, and prove it on a delivered model", "dire per ogni requisito di un progetto se l’IDS può controllarlo, e dimostrarlo su un modello consegnato"]}],
  sql: [["dm"], {n:["Design a small database for the exports of one project, with tables for models, versions, elements and properties. Load at least three versions and write the queries that show what changed and what is missing.", "Progetta un piccolo database per gli export di un progetto, con tabelle per modelli, versioni, elementi e proprietà. Carica almeno tre versioni e scrivi le query che mostrano cosa è cambiato e cosa manca."],
    o:["a database of one project with at least three model versions, and queries for changes and missing data", "un database di un progetto con almeno tre versioni dei modelli, e query per modifiche e dati mancanti"],
    t:["load a new model version without changing the tables, and answer a question that you did not plan for", "caricare una nuova versione del modello senza cambiare le tabelle, e rispondere a una domanda non prevista"]}],
  python: [["dm"], {n:["Turn your checks into a tool that others can run: it reads the exports of a whole project, keeps the rules in a separate file and writes a report. Test it on a model with errors that you already know.", "Trasforma i tuoi controlli in uno strumento che altri possono usare: legge gli export di un intero progetto, tiene le regole in un file separato e scrive un report. Provalo su un modello con errori che conosci già."],
    o:["a checking tool for a whole project, with the rules in a separate file, tested on known errors", "uno strumento di controllo per un intero progetto, con le regole in un file separato, provato su errori noti"],
    t:["let a colleague run your tool without your help, and add a new rule without changing the code", "far usare lo strumento a un collega senza il tuo aiuto, e aggiungere una nuova regola senza cambiare il codice"]}],
  solibri: [["coord"], {n:["Turn the requirements of one real project into your own ruleset. Run it on the models of all disciplines, adjust the rules that give false alarms, and write when each check runs and who acts on the results.", "Trasforma i requisiti di un progetto reale in un tuo ruleset. Applicalo ai modelli di tutte le discipline, correggi le regole che danno falsi allarmi e scrivi quando si fa ogni controllo e chi agisce sui risultati."],
    o:["a project ruleset tested on all disciplines, with a one-page plan of checks and owners", "un ruleset di progetto provato su tutte le discipline, con un piano di una pagina di controlli e responsabili"],
    t:["explain which requirement each rule checks, and change a rule that gives false alarms without hiding real errors", "spiegare quale requisito controlla ogni regola, e modificare una regola che dà falsi allarmi senza nascondere errori veri"]}],
  mepparams: [["mep"], {n:["Agree with the designers which data each type of equipment needs at each stage of a project. Set it up as shared parameters in your template, then compare the schedules of two real projects with that list.", "Concorda con i progettisti quali dati servono per ogni tipo di apparecchiatura in ogni fase di progetto. Impostali come parametri condivisi nel template, poi confronta gli abachi di due progetti reali con quell’elenco."],
    o:["an agreed list of equipment data by project stage, set up as shared parameters and compared with two projects", "un elenco concordato dei dati delle apparecchiature per fase, impostato con parametri condivisi e confrontato con due progetti"],
    t:["start a project where new equipment already asks for the right data, and say who fills in each value", "avviare un progetto in cui ogni nuova apparecchiatura chiede già i dati giusti, e dire chi compila ogni valore"]}],
  mepopenings: [["mep"], {n:["Write the openings procedure for one project with the structural side: who asks, with which data, which openings the engineer must check, and what happens after a change. Follow it on one floor and count the openings that are sent back.", "Scrivi con lo strutturista la procedura delle forometrie di un progetto: chi chiede, con quali dati, quali fori deve verificare l’ingegnere e cosa succede dopo una modifica. Seguila su un piano e conta i fori respinti."],
    o:["an openings procedure agreed with the structural side and followed on one floor, with the openings sent back and why", "una procedura delle forometrie concordata con lo strutturista e seguita su un piano, con i fori respinti e il motivo"],
    t:["show for any opening on a floor who asked for it, who approved it and what changed since", "mostrare per ogni foro di un piano chi l’ha chiesto, chi l’ha approvato e cosa è cambiato dopo"]}],
  assetinfo: [["mgr", "cde", "dm"], {n:["Ask the people who maintain one finished building which data they really use, and compare it with what the project delivered. Then write the asset information requirements (AIR) that you would propose for the next one.", "Chiedi a chi gestisce un edificio finito quali dati usa davvero, e confrontali con ciò che il progetto ha consegnato. Poi scrivi i requisiti informativi dell’asset (AIR) che proporresti per il prossimo."],
    o:["a proposal of asset information requirements, based on what the maintenance team of one building uses", "una proposta di requisiti informativi dell’asset, basata su ciò che usa chi gestisce un edificio"],
    t:["explain why each requested field is needed, who fills it in and who checks it at handover", "spiegare perché serve ogni campo richiesto, chi lo compila e chi lo controlla alla consegna"]}],
  bimorg: [["mgr"], {n:["Check how your company really works against its BIM rules: take 3 projects and note which rules are followed, which are ignored and why. Change or remove the rules that nobody uses, then plan the training for the next year.", "Confronta come lavora davvero la tua azienda con le sue regole BIM: prendi 3 progetti e annota quali regole sono seguite, quali ignorate e perché. Cambia o togli le regole che nessuno usa, poi pianifica la formazione del prossimo anno."],
    o:["an audit of the company’s BIM rules on 3 projects, with the rules changed and a one-year training plan", "un audit delle regole BIM aziendali su 3 progetti, con le regole modificate e un piano di formazione di un anno"],
    t:["say which company rules are followed, prove it with real projects, and explain what you changed", "dire quali regole aziendali sono seguite, dimostrarlo con progetti reali e spiegare cosa hai cambiato"]}]
};
// The same for the mid level (3-6 years): by discipline (arc, str, mep) or by the visitor's own role. The skills that are missing here are new also at mid level,
// or ask everybody the same (laws, certification), so they keep the general exercise on purpose: see SAME_MID in scripts/check-plans.js
const MID_TEXT = {
  qaqc: {
    arc: {n:["Check an architectural model that a colleague made: rooms, doors, wall types and levels. Correct it together, then save the five most frequent errors as schedules or filters that the next project can reuse.", "Controlla un modello architettonico fatto da un collega: locali, porte, tipi di muro e livelli. Correggetelo insieme, poi salva i cinque errori più frequenti come abachi o filtri da riusare nel prossimo progetto."],
      o:["a colleague’s architectural model checked and corrected, with five schedules or filters to reuse", "un modello architettonico di un collega controllato e corretto, con cinque abachi o filtri da riusare"],
      t:["say which errors in rooms, doors and walls would reach the drawings, and find them in a few minutes with your own schedules", "dire quali errori in locali, porte e muri arriverebbero alle tavole, e trovarli in pochi minuti con i tuoi abachi"]},
    str: {n:["Check a structural model that a colleague made: materials, levels, marks and joins. Correct it together, then save the five most frequent errors as schedules or filters that the next project can reuse.", "Controlla un modello strutturale fatto da un collega: materiali, livelli, marche e unioni. Correggetelo insieme, poi salva i cinque errori più frequenti come abachi o filtri da riusare nel prossimo progetto."],
      o:["a colleague’s structural model checked and corrected, with five schedules or filters to reuse", "un modello strutturale di un collega controllato e corretto, con cinque abachi o filtri da riusare"],
      t:["say which errors would change the quantities or the formwork drawings, and find them in a few minutes with your own schedules", "dire quali errori cambierebbero le quantità o le carpenterie, e trovarli in pochi minuti con i tuoi abachi"]},
    mep: {n:["Check a MEP model that a colleague made: connectors, systems, sizes and equipment data. Correct it together, then save the five most frequent errors as schedules or filters that the next project can reuse.", "Controlla un modello impiantistico fatto da un collega: connettori, sistemi, dimensioni e dati delle apparecchiature. Correggetelo insieme, poi salva i cinque errori più frequenti come abachi o filtri da riusare nel prossimo progetto."],
      o:["a colleague’s MEP model checked and corrected, with five schedules or filters to reuse", "un modello impiantistico di un collega controllato e corretto, con cinque abachi o filtri da riusare"],
      t:["say which errors would change the lengths, the flows or the equipment lists, and find them in a few minutes with your own schedules", "dire quali errori cambierebbero lunghezze, portate o elenchi delle apparecchiature, e trovarli in pochi minuti con i tuoi abachi"]},
    spec: {n:["Check the models of two disciplines before a real delivery: parameters, names, shared origin and warnings. Send each author a list in order of importance, then check again after the corrections.", "Controlla i modelli di due discipline prima di una consegna reale: parametri, codifica, origine condivisa e avvisi. Invia a ogni autore un elenco in ordine di importanza, poi ricontrolla dopo le correzioni."],
      o:["two models checked before and after the corrections, with the errors in order of importance", "due modelli controllati prima e dopo le correzioni, con gli errori in ordine di importanza"],
      t:["say which errors stop a delivery and which can wait, and give the reason", "dire quali errori bloccano una consegna e quali possono aspettare, e spiegare il motivo"]},
    coord: {n:["Run your entry check on two deliveries in a row from every team of one project. Show which errors came back, and agree with each team how to stop them.", "Applica il controllo in ingresso a due consegne consecutive di ogni team di un progetto. Mostra quali errori sono tornati e concorda con ogni team come evitarli."],
      o:["two deliveries compared team by team, with the errors that came back and how to stop them", "due consegne confrontate team per team, con gli errori tornati e come evitarli"],
      t:["show with numbers which team improved between two deliveries, and what still blocks the coordination", "mostrare con i numeri quale team è migliorato tra due consegne, e cosa blocca ancora il coordinamento"]},
    mgr: {n:["Apply the quality rule to one whole project: agree with the project manager which checks are made at each delivery, who signs them and how many hours they take.", "Applica la regola di qualità a un intero progetto: concorda con il project manager quali controlli si fanno a ogni consegna, chi li firma e quante ore richiedono."],
      o:["a quality plan for one project, with checks, signatures and hours for each delivery", "un piano della qualità per un progetto, con controlli, firme e ore per ogni consegna"],
      t:["explain to a project manager what the checks cost and which mistakes they avoid", "spiegare a un project manager quanto costano i controlli e quali errori evitano"]},
    cde: {n:["Make the checks part of the approval workflow: a checklist that every file must pass before it is shared. Try it with two teams for two weeks and count the files that come back.", "Inserisci i controlli nel flusso di approvazione: una checklist che ogni file deve superare prima della condivisione. Provala con due team per due settimane e conta i file respinti."],
      o:["a checklist inside the approval workflow, tried by two teams for two weeks, with the files sent back", "una checklist nel flusso di approvazione, provata da due team per due settimane, con i file respinti"],
      t:["show where a file with a wrong name or missing metadata is stopped, and by whom", "mostrare dove viene fermato un file con codifica sbagliata o metadati mancanti, e da chi"]},
    dm: {n:["Run your data rules on two versions of the same models and measure what got better or worse. Put the errors in order of importance and agree with the BIM coordinator who corrects them.", "Applica le tue regole sui dati a due versioni degli stessi modelli e misura cosa è migliorato o peggiorato. Ordina gli errori per importanza e concorda con il BIM coordinator chi li corregge."],
      o:["a comparison of data quality between two model versions, with an owner for each type of error", "un confronto della qualità dei dati tra due versioni dei modelli, con un responsabile per ogni tipo di errore"],
      t:["explain why the data changed between two versions, and which errors matter most to the client", "spiegare perché i dati sono cambiati tra due versioni, e quali errori contano di più per il committente"]}},
  clash: {
    arc: {n:["Take the architectural clashes of one project and separate the real ones from the false ones. Solve one group with the structural or MEP modeler: propose the change, agree it and check it again.", "Prendi le interferenze architettoniche di un progetto e separa quelle vere da quelle false. Risolvi un gruppo con il modellatore strutturale o impiantistico: proponi la modifica, concordala e ricontrolla."],
      o:["one group of clashes solved with another discipline, from the first report to the second check", "un gruppo di interferenze risolto con un’altra disciplina, dal primo report al secondo controllo"],
      t:["propose a solution that keeps the room and the ceiling height, and say when it is your model that must change", "proporre una soluzione che mantiene il locale e l’altezza del controsoffitto, e dire quando è il tuo modello a dover cambiare"]},
    str: {n:["Take the clashes between structure and MEP on one floor. With the MEP modeler and the engineer, divide them into openings, new routes and changes to the structure, and follow each one until it is closed.", "Prendi le interferenze tra struttura e impianti di un piano. Con il modellatore MEP e l’ingegnere dividile in fori, nuovi percorsi e modifiche alla struttura, e segui ognuna fino alla chiusura."],
      o:["the clashes of one floor divided into openings, new routes and structural changes, each closed or with a date", "le interferenze di un piano divise in fori, nuovi percorsi e modifiche strutturali, ognuna chiusa o con una data"],
      t:["explain for each clash why it became an opening, a new route or a question for the engineer", "spiegare per ogni interferenza perché è diventata un foro, un nuovo percorso o una domanda per l’ingegnere"]},
    mep: {n:["Solve one technical room or crowded ceiling with the other disciplines: prepare two possible routes, choose one together and check it again in Navisworks.", "Risolvi un locale tecnico o un controsoffitto affollato con le altre discipline: prepara due percorsi possibili, sceglietene uno insieme e ricontrolla in Navisworks."],
      o:["one technical room or ceiling solved, with two routes compared and the chosen one checked", "un locale tecnico o controsoffitto risolto, con due percorsi confrontati e quello scelto verificato"],
      t:["defend a route with clearances, slopes and maintenance space, and offer a second one if the first is refused", "difendere un percorso con distanze, pendenze e spazi di manutenzione, e offrirne un secondo se il primo è rifiutato"]},
    spec: {n:["Set up the clash tests of two disciplines for one project: search sets, tolerances and saved tests. Run them twice, some weeks apart, and compare the results.", "Imposta i clash test di due discipline per un progetto: set di ricerca, tolleranze e test salvati. Eseguili due volte, a qualche settimana di distanza, e confronta i risultati."],
      o:["saved clash tests for two disciplines, with the results of two runs compared", "clash test salvati per due discipline, con i risultati di due esecuzioni a confronto"],
      t:["say why a clash is new, still open or solved, and why you chose that tolerance", "dire perché un’interferenza è nuova, ancora aperta o risolta, e perché hai scelto quella tolleranza"]},
    coord: {n:["Lead three coordination cycles in a row on one project: tests, meeting, check. Record how many problems were opened and closed each time, and change the tests that gave too many false clashes.", "Guida tre cicli di coordinamento consecutivi su un progetto: test, riunione, verifica. Registra quanti problemi si aprono e si chiudono ogni volta, e modifica i test che danno troppe interferenze false."],
      o:["three coordination cycles with the problems opened and closed, and the tests improved", "tre cicli di coordinamento con i problemi aperti e chiusi, e i test migliorati"],
      t:["lead a meeting where every problem gets an owner and a date, and show at the next one what was done", "guidare una riunione in cui ogni problema riceve un responsabile e una data, e mostrare alla successiva cosa è stato fatto"]}},
  ifc43: {
    arc: {n:["Export the same architectural model to IFC with two different settings and compare the files in a viewer: rooms, wall layers, doors. Write which setting to use for coordination and which for quantities.", "Esporta lo stesso modello architettonico in IFC con due impostazioni diverse e confronta i file in un visualizzatore: locali, strati dei muri, porte. Scrivi quale impostazione usare per il coordinamento e quale per le quantità."],
      o:["two IFC exports of one architectural model compared, with the setting to use for each purpose", "due export IFC di un modello architettonico a confronto, con l’impostazione da usare per ogni scopo"],
      t:["find the export setting that loses a room or a door property, and correct it", "trovare l’impostazione di export che perde un locale o una proprietà di una porta, e correggerla"]},
    str: {n:["Export the same structural model to IFC with two different settings and compare the files in a second program: classes, materials, sections, marks. Write which setting to use for the engineer and which for coordination.", "Esporta lo stesso modello strutturale in IFC con due impostazioni diverse e confronta i file in un secondo programma: classi, materiali, sezioni, marche. Scrivi quale impostazione usare per l’ingegnere e quale per il coordinamento."],
      o:["two IFC exports of one structural model compared, with the setting to use for each purpose", "due export IFC di un modello strutturale a confronto, con l’impostazione da usare per ogni scopo"],
      t:["find the export setting that loses a material or a section, and correct it", "trovare l’impostazione di export che perde un materiale o una sezione, e correggerla"]},
    mep: {n:["Export the same MEP model to IFC with two different settings and compare the files in a viewer: classes, systems, sizes, flows. Write which setting to use for coordination and which for the equipment lists.", "Esporta lo stesso modello impiantistico in IFC con due impostazioni diverse e confronta i file in un visualizzatore: classi, sistemi, dimensioni, portate. Scrivi quale impostazione usare per il coordinamento e quale per gli elenchi delle apparecchiature."],
      o:["two IFC exports of one MEP model compared, with the setting to use for each purpose", "due export IFC di un modello impiantistico a confronto, con l’impostazione da usare per ogni scopo"],
      t:["find the export setting that loses a system or a size, and correct it", "trovare l’impostazione di export che perde un sistema o una dimensione, e correggerla"]},
    spec: {n:["Take ten properties that a client asks for and map each one to the right IFC property set. Export, check them in a viewer and correct the mapping until all ten arrive.", "Prendi dieci proprietà richieste da un committente e associa ognuna al giusto set di proprietà IFC. Esporta, controllale in un visualizzatore e correggi la mappatura finché arrivano tutte e dieci."],
      o:["a mapping of ten requested properties to IFC, checked in a viewer", "una mappatura di dieci proprietà richieste verso IFC, verificata in un visualizzatore"],
      t:["say where a requested property ends up in the IFC, and correct it when it is missing", "dire dove finisce nell’IFC una proprietà richiesta, e correggerla quando manca"]},
    coord: {n:["Write the IFC exchange rules of one project: IFC version, shared origin, what each team exports and when. Test them with all the teams before the first real delivery.", "Scrivi le regole di scambio IFC di un progetto: versione IFC, origine condivisa, cosa esporta ogni team e quando. Provale con tutti i team prima della prima consegna reale."],
      o:["one page of IFC exchange rules, tested with all the teams of one project", "una pagina di regole di scambio IFC, provata con tutti i team di un progetto"],
      t:["say before the first delivery which team’s export will cause problems, and why", "dire prima della prima consegna quale export darà problemi, e perché"]},
    dm: {n:["Follow ten properties of one project from the model to the IFC and to your report. Note where a value is lost or changes its name, and write the mapping that corrects it.", "Segui dieci proprietà di un progetto dal modello all’IFC e al tuo report. Annota dove un valore si perde o cambia nome, e scrivi la mappatura che lo corregge."],
      o:["a mapping table for ten properties, from the model to the report", "una tabella di mappatura per dieci proprietà, dal modello al report"],
      t:["trace a wrong value in a report back to the model or to the export", "risalire da un valore sbagliato in un report al modello o all’export"]}},
  strdocs: {
    str: {n:["Make the formwork and reinforcement drawings of one floor from the engineer’s design. Then change one beam and one slab edge, and check that drawings and bar list follow. Let the engineer review the set.", "Prepara carpenterie e armature di un piano a partire dal progetto dell’ingegnere. Poi modifica una trave e un bordo di solaio e controlla che tavole e distinta dei ferri si aggiornino. Fai rivedere le tavole all’ingegnere."],
      o:["the formwork and reinforcement drawings of one floor, updated after a change and reviewed by the engineer", "le carpenterie e le armature di un piano, aggiornate dopo una modifica e riviste dall’ingegnere"],
      t:["update the drawings of a floor after a design change, and prove that the bar list is still right", "aggiornare le tavole di un piano dopo una modifica di progetto, e dimostrare che la distinta dei ferri è ancora corretta"]}},
  mepparams: {
    mep: {n:["Complete the equipment data of one whole system: shared parameters, values from the data sheets and one schedule for each type. Let the designer check it and correct what comes back.", "Completa i dati delle apparecchiature di un intero sistema: parametri condivisi, valori dalle schede tecniche e un abaco per ogni tipo. Fallo controllare al progettista e correggi ciò che ti segnala."],
      o:["the equipment schedules of one whole system, checked by the designer", "gli abachi delle apparecchiature di un intero sistema, controllati dal progettista"],
      t:["say where every value in a schedule comes from, and which ones are still to be confirmed", "dire da dove viene ogni valore di un abaco, e quali sono ancora da confermare"]}},
  mepopenings: {
    mep: {n:["Manage all the openings of one floor: group the ones that are close, send them to the structural side in one request and follow each one until it is approved or changed.", "Gestisci tutte le forometrie di un piano: raggruppa i fori vicini, inviali allo strutturista in un’unica richiesta e segui ognuno finché è approvato o modificato."],
      o:["a register of the openings of one floor, each with its status and the answer received", "un registro delle forometrie di un piano, ognuna con lo stato e la risposta ricevuta"],
      t:["say which openings are approved, refused or waiting, and what each refusal changes in your routes", "dire quali fori sono approvati, rifiutati o in attesa, e cosa cambia nei percorsi a ogni rifiuto"]}},
  solibri: {
    coord: {n:["Choose the ready-made rules that matter for one project and set their parameters. Run them on the models of two disciplines, and write a reason for every result that you decide to ignore.", "Scegli tra le regole già pronte quelle utili per un progetto e impostane i parametri. Applicale ai modelli di due discipline e scrivi un motivo per ogni risultato che decidi di ignorare."],
      o:["a set of rules chosen for one project, run on two disciplines, with a reason for each ignored result", "un insieme di regole scelte per un progetto, applicate a due discipline, con un motivo per ogni risultato ignorato"],
      t:["choose the right rule for a requirement, and justify every result that you accept or ignore", "scegliere la regola giusta per un requisito, e motivare ogni risultato che accetti o ignori"]}},
  iso19650: {
    coord: {n:["Take the responsibility matrix and the delivery plan of one project, or write them if they are missing. Go through them with the teams: who delivers what, when, and who checks it.", "Prendi la matrice delle responsabilità e il piano di consegna di un progetto, o scrivili se mancano. Rivedili con i team: chi consegna cosa, quando, e chi controlla."],
      o:["a responsibility matrix and a delivery plan for one project, checked with the teams", "una matrice delle responsabilità e un piano di consegna per un progetto, verificati con i team"],
      t:["say for any delivery who prepares it, who checks it and who approves it", "dire per ogni consegna chi la prepara, chi la controlla e chi la approva"]},
    mgr: {n:["Follow the ISO 19650-2 process on one real appointment, from the invitation to tender to the mobilisation. List the document that your company needs at each step, and mark the ones you do not have.", "Segui il processo della ISO 19650-2 su un incarico reale, dall’invito a offrire alla mobilitazione. Elenca il documento che serve alla tua azienda in ogni fase e segna quelli che non hai."],
      o:["a list of the documents that your company needs at each step of one appointment, with the missing ones marked", "un elenco dei documenti che servono alla tua azienda in ogni fase di un incarico, con quelli mancanti segnati","a list of the documents that a company needs at each step of one appointment, with the missing ones marked","un elenco dei documenti che servono a un’azienda in ogni fase di un incarico, con quelli mancanti segnati"],
      t:["say which step of ISO 19650-2 a project is in, and which document is missing", "dire in quale fase della ISO 19650-2 si trova un progetto, e quale documento manca"]},
    cde: {n:["Compare the states, revision codes and metadata of your CDE with ISO 19650-1 and -2. Write a table that links each one to the standard, and mark the differences.", "Confronta stati, codici di revisione e metadati del tuo ACDat con la ISO 19650-1 e -2. Scrivi una tabella che collega ognuno alla norma e segna le differenze."],
      o:["a table that links the states, revisions and metadata of your CDE to ISO 19650, with the differences", "una tabella che collega stati, revisioni e metadati del tuo ACDat alla ISO 19650, con le differenze","a table that links the states, revisions and metadata of a CDE to ISO 19650, with the differences","una tabella che collega stati, revisioni e metadati di un ACDat alla ISO 19650, con le differenze"],
      t:["explain to an auditor how each state of your CDE matches the standard, and where it does not", "spiegare a un auditor come ogni stato del tuo ACDat corrisponde alla norma, e dove no"]}},
  infoplans: {
    coord: {n:["Write the coordination part of a pGI for one project: models, tests, tolerances, meetings and deliveries. Then check every line against the capitolato informativo.", "Scrivi la parte di coordinamento di un pGI per un progetto: modelli, test, tolleranze, riunioni e consegne. Poi confronta ogni riga con il capitolato informativo."],
      o:["the coordination part of a pGI, checked line by line against the capitolato informativo", "la parte di coordinamento di un pGI, confrontata riga per riga con il capitolato informativo"],
      t:["show which request of the capitolato informativo each line of your plan answers", "mostrare a quale richiesta del capitolato informativo risponde ogni riga del tuo piano"]},
    mgr: {n:["Write a complete oGI for a real public capitolato informativo: roles, software, deliveries and hours. Ask a colleague to check it request by request.", "Scrivi un oGI completo per un vero capitolato informativo pubblico: ruoli, software, consegne e ore. Chiedi a un collega di verificarlo richiesta per richiesta."],
      o:["a complete oGI in answer to a real capitolato informativo, checked by a colleague", "un oGI completo in risposta a un vero capitolato informativo, verificato da un collega"],
      t:["support every promise in your oGI with a person, a tool and a number of hours", "sostenere ogni promessa dell’oGI con una persona, uno strumento e un numero di ore"]},
    cde: {n:["Set up a test project in your CDE from the rules of a real capitolato informativo: folders, statuses, names, permissions. Note each rule that your platform cannot follow and propose an alternative.", "Imposta un progetto di prova nel tuo ACDat seguendo un vero capitolato informativo: cartelle, stati, codifica, permessi. Annota ogni regola che la piattaforma non può seguire e proponi un’alternativa."],
      o:["a test project that follows the CDE rules of a real capitolato informativo, with alternatives for what is not possible", "un progetto di prova che segue le regole sull’ACDat di un vero capitolato informativo, con alternative per ciò che non è possibile"],
      t:["show where each CDE rule of the client is in your platform, or what you offer instead", "mostrare dove si trova nella piattaforma ogni regola del committente, o cosa offri al suo posto"]}},
  bimorg: {
    mgr: {n:["Write the company standard for one topic that causes errors, such as file names or model exchange: the rule, an example and who checks it. Try it with two teams and correct it with their comments.", "Scrivi lo standard aziendale per un tema che causa errori, come la codifica dei file o lo scambio dei modelli: la regola, un esempio e chi controlla. Provalo con due team e correggilo con i loro commenti."],
      o:["one company BIM standard, tried by two teams and corrected", "uno standard BIM aziendale, provato da due team e corretto"],
      t:["introduce a new rule, get two teams to follow it, and change it when their comments are right", "introdurre una nuova regola, farla seguire a due team, e cambiarla quando i loro commenti sono giusti"]}},
  cde: {
    cde: {n:["Set up one project in your CDE from an empty page: states, metadata, naming, permissions and approval workflow. Test it with one user from each team before the project starts.", "Imposta un progetto nel tuo ACDat partendo da zero: stati, metadati, codifica, permessi e flusso di approvazione. Provalo con un utente di ogni team prima dell’avvio del progetto."],
      o:["a project set up in the CDE and tested with one user from each team", "un progetto impostato nell’ACDat e provato con un utente di ogni team"],
      t:["set up a new project without copying an old one, and explain the reason for each permission", "impostare un nuovo progetto senza copiarne uno vecchio, e spiegare il motivo di ogni permesso"]}},
  accadmin: {
    cde: {n:["Manage one real project in ACC for a month: members by company and role, folder permissions and reviews. Check the permissions with a test user and write a short guide for the teams.", "Gestisci per un mese un progetto reale in ACC: membri per azienda e ruolo, permessi delle cartelle e revisioni. Controlla i permessi con un utente di prova e scrivi una breve guida per i team."],
      o:["one real project managed in ACC for a month, with checked permissions and a short guide for the teams", "un progetto reale gestito in ACC per un mese, con permessi verificati e una breve guida per i team"],
      t:["add a new company to a running project so that it sees only what it should", "aggiungere una nuova azienda a un progetto in corso in modo che veda solo ciò che deve"]}},
  ids: {
    dm: {n:["Write one IDS with at least ten requirements for a real delivery: classes, properties and allowed values. Run it on two versions of the model and explain what changed.", "Scrivi un IDS con almeno dieci requisiti per una consegna reale: classi, proprietà e valori ammessi. Applicalo a due versioni del modello e spiega cosa è cambiato."],
      o:["one IDS with ten requirements for a real delivery, run on two versions of the model", "un IDS con dieci requisiti per una consegna reale, applicato a due versioni del modello"],
      t:["turn a sentence of the client into a requirement that a program can check, and explain a failed result", "trasformare una frase del committente in un requisito controllabile da un programma, e spiegare un esito negativo"]}},
  sql: {
    dm: {n:["Load the exports of three disciplines into one database and link them by level and system. Write five queries that answer questions of a BIM coordinator, such as which elements have no level.", "Carica gli export di tre discipline in un unico database e collegali per livello e sistema. Scrivi cinque query che rispondono a domande di un BIM coordinator, per esempio quali elementi non hanno un livello."],
      o:["a database of three disciplines with five queries for a BIM coordinator", "un database di tre discipline con cinque query per un BIM coordinator"],
      t:["write a query for a colleague’s question, and prove that the result is right", "scrivere una query per la domanda di un collega, e dimostrare che il risultato è corretto"]}},
  python: {
    dm: {n:["Write a script that reads all the exports in a folder, applies ten rules and makes one report for each discipline. It must not stop when a column is missing or a value is wrong.", "Scrivi uno script che legge tutti gli export di una cartella, applica dieci regole e crea un report per ogni disciplina. Non deve fermarsi se manca una colonna o un valore è sbagliato."],
      o:["a script that checks a whole folder of exports with ten rules and writes a report for each discipline", "uno script che controlla un’intera cartella di export con dieci regole e scrive un report per ogni disciplina"],
      t:["find and correct an error in your script from its message, and explain the report to a colleague", "trovare e correggere un errore dello script dal suo messaggio, e spiegare il report a un collega"]}}
};
const ownRole = st => st.role.startsWith('mod-') ? 'mod' : st.role;
const seniorText = (t, st) => { const e = st.level === 'senior' && SENIOR_TEXT[t.id], r = ownRole(st); return e && ((r === stepGroup(st) && e[0].includes(r)) || e[0].includes(workDisc(st))) ? e[1] : null; };
const midText = (t, st) => { const e = st.level === 'mid' && MID_TEXT[t.id], r = ownRole(st); return e ? e[workDisc(st)] || (r === stepGroup(st) && e[r]) || null : null; };
// The text of a skill for this visitor (k: b, n, o, t, q or w), or null when the general one applies.
// A result (o) that says “your” has a third and a fourth text for the CV line, where “your” would be wrong
function ownText(t, st, k, cv){
  const say = x => cv && x[2] ? tr(x[2], x[3]) : tr(x[0], x[1]);
  if (t.id === 'revit' && st.level === 'junior') return null;
  { const s = seniorText(t, st) || midText(t, st); if (s && s[k]) return say(s[k]); }
  const d = workDisc(st), e = (d && (DISC_TEXT[t.id] || {})[d]) || (ROLE_TEXT[t.id] || {})[stepGroup(st)];
  if (!e) return null;
  if (st.level === 'senior' && (k === 'n' || k === 'o')) { const s = e.s && e.s[k]; if (s) return say(s); if (t.nextSenior) return null; }
  return e[k] ? say(e[k]) : null;
}
const mepSys = st => { const s = st || state(); return s.role === 'mod-mep' ? MEP_SYS[s.sys] || null : null; };
const testFor = t => { const own = ownText(t, state(), 't'); if (own) return own; const m = mepSys(), rd = t.id === 'revit' && revitDisc(state()); return tr(...(rd ? rd.test : t.id === 'revit' && state().level !== 'junior' ? KNOW_REVIT : t.id === 'revitmep' && m ? m.test : t.id === 'mepparams' && m ? m.ptest : KNOW[t.id] || ['',''])); };
function cvFor(t){
  { const st = state(), own = CV_HEAD[t.id] && ownText(t, st, 'o', true);
    if (own) return tr(...CV_HEAD[t.id]) + ': ' + own + (seniorText(t, st) || (st.level === 'senior' && t.nextSenior) ? '' : tr(' (practice project)',' (progetto di esercitazione)')); }
  const senior = seniorStep(t, state(), stepGroup(state())) && CV_SENIOR[t.id], m = t.id === 'revitmep' && mepSys();
  const rd = t.id === 'revit' && revitDisc(state());
  const base = senior ? tr(...CV_SENIOR[t.id]) : rd ? tr(...rd.cv) : t.id === 'revit' && state().level !== 'junior' ? tr(...CV_REVIT) : tr(RESULT[t.id][0], RESULT[t.id][1]);
  return (m ? base.replace('Revit MEP:', `Revit MEP, ${tr(...m.l)}:`) : base) + (senior || CV_KNOWLEDGE.has(t.id) ? '' : tr(' (practice project)',' (progetto di esercitazione)'));
}
const questionFor = t => ownText(t, state(), 'q') || tr(RESULT[t.id][2], RESULT[t.id][3]);
// Job adverts that name the skill: counts of the page "What Italian BIM employers ask for" (jobs.json), always with the number of adverts and the date
let JOBS = null;
// BIM manager plans: few adverts in the sample are for managers, so the visitor should know where the demand scores come from
const mgrAds = () => { const n = k => ((JOBS && JOBS.seniority || []).find(x => x.en === k) || {}).n || 0, m = n('Manager / lead'), s = n('Specialist / modeller');
  return m && s ? tr(` Only ${m} of the ${JOBS.n} job adverts on this site are for managers and ${s} are for specialists or modellers, so job demand says less about this role.`, ` Solo ${m} dei ${JOBS.n} annunci contati su questo sito sono per manager e ${s} per specialist o modellatori: la domanda di lavoro dice meno su questo ruolo.`) : ''; };
// How many counted adverts have "data manager" in the job title: said next to the role, because the plan rests on the author's judgement
const dmAds = () => { if (!JOBS || !JOBS.ads) return ''; const n = JOBS.ads.filter(a => /data manager/i.test(a.role)).length;
  return n ? tr(` ${n} of the ${JOBS.n} job adverts on this site have this title.`, ` ${n} dei ${JOBS.n} annunci contati su questo sito hanno questo titolo.`) : tr(` None of the ${JOBS.n} job adverts counted on this site has this title, so look for the skills in other roles, such as BIM specialist or coordinator.`, ` Nessuno dei ${JOBS.n} annunci contati su questo sito ha questo titolo: cerca queste competenze in altri ruoli, come BIM specialist o coordinator.`); };
const JOB_ID = {revit:'revit', revitmep:'revit', clash:'clash', cde:'cde', dynamo:'dynamo', uni11337:'uni11337', infoplans:'infodocs', solibri:'solibri', iso19650:'iso19650', python:'python', accadmin:'acc', ifc43:'ifc', qaqc:'qaqc', bimorg:'bimorg', scan2bim:'scan2bim', autocad:'autocad', tekla:'tekla', powerbi:'powerbi', cobie:'cobie'};
const JOB_WORD = {ifc:'IFC', qaqc:'model checking', bimorg:'standard', scan2bim:'laser scanner', cde:'CDE', infodocs:'BEP', acc:'Autodesk Construction Cloud'};
function jobLine(id){
  const j = JOBS && (JOBS.skills || []).find(x => x.id === JOB_ID[id]); if (!j || j.of < 0.75 * JOBS.n) return '';
  const word = JOB_WORD[j.id] || j.en, url = 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent('BIM ' + word) + '&geoId=103350119';
  return `<p class="small jobline">${ic('chart')}<span><a href="${LANG === 'it' ? ROOT + 'it/lavoro-bim/' : ROOT + 'bim-jobs-italy/'}">${esc(tr(j.en, j.it))}: ${tr(`${j.n} of ${j.of} Italian BIM job adverts name it`, `citato in ${j.n} annunci BIM italiani su ${j.of}`)}</a> (${tr('counted on','contati il')} ${esc(fmtDate(JOBS.updated))}). <a href="${esc(url)}" target="_blank" rel="noopener">${tr('Search these jobs on LinkedIn','Cerca questi lavori su LinkedIn')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a></span></p>`;
}
const testLine = t => `<span class="ktest"><b>${tr('You know it when you can:','La conosci quando sai:')}</b> ${esc(testFor(t))}.</span>`;
// Seniors get a first step for their level where the general one is too basic (modelers keep their own step when there is one)
const seniorStep = (t, st, g) => !!st && st.level === 'senior' && !!t.nextSenior && !(g === 'mod' && t.nextBy && t.nextBy.mod);
const stepGroup = st => ROLEGRP(st && st.goal === 'data' ? st.role : (st ? st.target : 'spec'));
// Next step in the language of the page: "nextIt", "nextSeniorIt", "nextCheckIt" and "nextByIt" in radar.json are the Italian texts
const nextL = (t, k) => (LANG === 'it' && t[k + 'It']) || t[k];
const nextFor = (t, st) => { if (t.v === 'Check' && t.nextCheck) return nextL(t, 'nextCheck'); const own = ownText(t, st || state(), 'n'); if (own) return own; const g = stepGroup(st); if (seniorStep(t, st, g)) return nextL(t, 'nextSenior'); return (t.nextBy && t.nextBy[g] && ((LANG === 'it' && t.nextByIt && t.nextByIt[g]) || t.nextBy[g])) || nextL(t, 'next'); };

// Some skills belong to one discipline ("only" in radar.json): they are scored and shown only for those roles
const forMe = (only, p) => !only || only.includes(p.role) || (p.role === 'spec' && only.includes('mod-' + p.sys));
const visible = (t, p) => forMe(t.only, p);
const stNow = () => { try { return state(); } catch(e) { return {}; } };
// Senior coordinators, BIM managers and CDE managers already work with these standards and laws: they only check what changed (not for the UNI 11337 goal)
const REVIEW = new Set(['iso19650','uni11337','art43']);
const reviewOnly = st => !!st && st.level === 'senior' && ['coord','mgr','cde'].includes(st.role) && st.goal !== 'cert';
// Legal weight, apart from job demand: named or required by Italian public-works law +2, official documents or adopted standards +1
const LAW = {law:2, docs:1, none:0};
const NOW_N = 4, EVR = {Strong:2, Medium:1, Weak:0};
function scored(target, st){
  if (!st) { try { st = state(); } catch(e) { st = null; } }
  if (st && st.target !== target) st = {...st, goal: st.goal === 'data' && target === 'dm' ? 'data' : 'grow', target};
  const known = st ? st.known : new Set();
  const res = DATA.topics.filter(t => visible(t, st || {})).map(t => {
    const rv = roleValue(t, target, st), la = st ? levelAdj(t, st.level) : 0;
    const score = 3*rv + t.demand + LAW[t.legal] + MAT[t.maturity] - EFF[t.effort] + la;
    const ms = (t.id === 'revitmep' || t.id === 'mepparams') && st ? mepSys(st) : null, mp = t.id === 'mepparams';
    const rd = t.id === 'revit' ? revitDisc(st) : null;
    const adv = rd ? {topic: tr(...rd.l), topicEn: t.topicEn || t.topic, next: tr(...rd.next), nextIt: null, nextBy: null} : t.id === 'revit' && st && st.level !== 'junior' ? {...ADV_REVIT(), nextBy: null, nextIt: null} : ms ? {topic: (mp ? tr('MEP parameters and schedules: ', 'Parametri e abachi MEP: ') : 'Revit MEP: ') + tr(...ms.l), topicEn: t.topicEn || t.topic, next: tr(...(mp ? ms.pnext : ms.next)), nextIt: null} : {};
    return {...t, ...adv, rv, la, score, v: known.has(t.id) ? 'Known' : verdict(score), known: known.has(t.id)};
  }).sort((a,b) => b.score - a.score || (EVR[b.evidence] || 0) - (EVR[a.evidence] || 0) || EFF[a.effort] - EFF[b.effort] || b.rv - a.rv || (a.topicEn || a.topic).localeCompare(b.topicEn || b.topic))
    .map(t => reviewOnly(st) && REVIEW.has(t.id) && !t.known && t.score >= 13 ? {...t, v: 'Check'} : t)
  ;
  if (!st) return res;
  // The plan decides: its first four skills are "Learn now", the other two "Learn later". No other skill is "Learn now", whatever its score
  const six = planSix(res, st).o.map(t => t.id);
  const out = res.map(t => six.includes(t.id) ? {...t, v: six.indexOf(t.id) < NOW_N ? 'Learn now' : 'Learn later', inPath: true} : t.v === 'Learn now' ? {...t, v: 'Learn later', capped: true} : t);
  // Same order as the plan: "Learn now" first, then the others; inside each part the score order above stays
  const now = t => t.v === 'Learn now', chk = t => t.v === 'Check';
  return out.filter(now).concat(out.filter(chk), out.filter(t => !now(t) && !chk(t)));
}
// The six skills of the plan, in study order: the path of the role, without the skills already known; then the reserve; then the best scores
function planSix(list, st){
  const at = new Map(list.map(t => [t.id, t])), ok = t => t && !t.known && t.v !== 'Check';
  const ids = new Set(pathOf(st).concat(reserveOf(st))), rest = list.filter(t => !ids.has(t.id) && t.score >= 13).sort((a, b) => b.score - a.score);
  return byNeeds([...ids].map(id => at.get(id)).concat(rest).filter(ok).slice(0, 6), st);
}
// Roadmap: the six skills, two per phase
function roadmap(list, st){
  const {o, moved} = planSix(list, st), phases = []; phases.moved = moved;
  for (let i = 0; i < 3; i++) phases.push({m: o[2*i], s: o[2*i+1]});
  return phases;
}
// Prerequisites ("needs" and "helps" in radar.json, the author's judgement). Basic Revit is taken for granted for modelers, specialists and coordinators above junior level
const needsOf = (t, st) => (t.needs || []).filter(id => id !== 'revitmep' || !(st && workDisc(st) === 'mep' && st.level !== 'junior')).filter(id => id !== 'revit' || (st && (st.level === 'junior' || ['mgr','cde','dm'].includes(st.role))));
const nameOf = (id, list) => id === 'revit' ? tr('Revit basics','Basi di Revit') : ((list || DATA.topics).find(x => x.id === id) || {topic: id}).topic;
// A skill never comes before one it needs: the needed skill moves just in front of it; the six skills stay the same
function byNeeds(order, st){
  const o = order.slice(), moved = {};
  for (let n = 0; n < 12; n++){
    let hit = false;
    for (let i = 0; i < o.length && !hit; i++) for (const id of (o[i] ? needsOf(o[i], st) : [])){
      const j = o.findIndex(x => x && x.id === id);
      if (j > i){ moved[id] = o[i].id; o.splice(i, 0, o.splice(j, 1)[0]); hit = true; break; }
    }
    if (!hit) break;
  }
  return {o, moved};
}
// Two short lines for cards: what to learn first and what the skill leads to
function linksOf(t, list, st){
  const nm = ids => ids.filter(id => id === 'revit' || list.some(x => x.id === id)).map(id => esc(nameOf(id, list))).join(', ');
  const need = nm(t.needs || []), help = nm(t.helps || []), next = nm(list.filter(x => (x.needs || []).includes(t.id)).map(x => x.id));
  return (need ? `<p class="small"><b>${tr('Learn first:','Da imparare prima:')}</b> ${need}.</p>` : '') + (help ? `<p class="small"><b>${tr('Helpful, not required:','Utile, non obbligatorio:')}</b> ${help}.</p>` : '') + (next ? `<p class="small"><b>${tr('Prepares you for:','Ti prepara a:')}</b> ${next}.</p>` : '');
}
// One order for every page: the six roadmap skills first, in roadmap order, then the others by verdict and score.
// Only for showing: roadmap() always works on the score order of scored()
function planOrder(list, st){
  const six = roadmap(list, st).flatMap(p => [p.m, p.s]).filter(Boolean), at = new Map(six.map((t, i) => [t.id, i]));
  const vo = ['Learn now','Learn later','Check','Watch','Ignore','Known'];
  return list.map((t, i) => ({t, i})).sort((a, b) => vo.indexOf(a.t.v) - vo.indexOf(b.t.v) || (at.has(a.t.id) ? at.get(a.t.id) : 99) - (at.has(b.t.id) ? at.get(b.t.id) : 99) || a.i - b.i).map(x => x.t);
}
// What to produce by the end of a phase: one concrete result per skill, so each phase shows its own progress
const OUTPUT_ID = {
  arcfam: ['one door and one window family with adjustable sizes, materials and a correct plan symbol','una famiglia di porta e una di finestra con misure e materiali regolabili e il simbolo corretto in pianta'],
  arcdocs: ['a set of three sheets from your model: plan, section and one detail, with door and window schedules','una serie di tre tavole dal tuo modello: pianta, sezione e un dettaglio, con gli abachi di porte e finestre'],
  strdocs: ['one formwork plan and the reinforcement drawing of one column and one beam, with the bar list','una carpenteria e la tavola di armatura di un pilastro e di una trave, con la distinta dei ferri'],
  iso19650: ['a one-page map of the ISO 19650 process on one real or sample project: who asks for what, and when','una mappa di una pagina del processo ISO 19650 su un progetto reale o di esempio: chi chiede cosa, e quando'],
  cde: ['a sample project in a CDE with information containers, metadata, naming and status codes in place','un progetto di esempio in un ACDat con contenitori informativi, metadati, codifica e stati in ordine'],
  uni11337: ['a one-page summary of the UNI 11337 terms and role requirements that apply to you','un riassunto di una pagina dei termini UNI 11337 e dei requisiti del ruolo che ti riguardano'],
  art43: ['a one-page checklist of what art. 43 and Allegato I.9 ask on a public project you know','una checklist di una pagina di cosa chiedono l’art. 43 e l’Allegato I.9 su un progetto pubblico che conosci'],
  ifc43: ['an IFC export of your model, checked in a free viewer, with 3 mapping errors found and fixed','un export IFC del tuo modello, controllato in un visualizzatore gratuito, con 3 errori di mappatura trovati e corretti'],
  python: ['a script that reads a model export, checks 3 rules and writes a report','uno script che legge un export del modello, controlla 3 regole e scrive un report'],
  qaqc: ['a checklist of your naming and parameter rules, with 3 checks that run automatically','una checklist delle regole di codifica e dei parametri, con 3 controlli automatici'],
  powerbi: ['one dashboard built from a model export (quantities, missing parameters by category)','una dashboard costruita da un export del modello (quantità, parametri mancanti per categoria)'],
  sql: ['a small database of two model exports and 3 queries that compare them','un piccolo database con due export del modello e 3 query che li confrontano'],
  ids: ['one IDS file for your discipline, tested on an IFC','un file IDS per la tua disciplina, testato su un IFC'],
  pyrevit: ['a read-only pyRevit tool that audits parameters by category and exports a CSV','uno strumento pyRevit in sola lettura che controlla i parametri per categoria ed esporta un CSV'],
  assetinfo: ['a table that maps one handover deliverable to the asset fields the client needs','una tabella che collega un documento di consegna ai campi dei dati degli asset richiesti dal committente'],
  dynamo: ['one Dynamo graph that automates a repetitive task you do every week','un grafo Dynamo che automatizza un’attività ripetitiva che fai ogni settimana'],
  iso7817: ['a table comparing LOIN with LOG / LOI for one element type','una tabella che confronta il LOIN con LOG / LOI per un tipo di elemento'],
  bsdd: ['a list of the bSDD classes and properties you use most, linked to your model parameters','un elenco delle classi e proprietà bSDD che usi di più, collegate ai parametri del modello'],
  bcf: ['a set of issues exported as BCF and opened in a second tool','una serie di segnalazioni esportate in BCF e aperte in un secondo strumento'],
  ifcopenshell: ['a script that lists the IFC elements missing a required property','uno script che elenca gli elementi IFC senza una proprietà richiesta'],
  mcp: ['a short note on what read-only AI queries on a model copy got right and wrong','una breve nota su cosa hanno fatto bene e male le query AI in sola lettura su una copia del modello'],
  aecdm: ['a short note on what the AEC Data Model API can read from one of your models','una breve nota su cosa l’API AEC Data Model riesce a leggere da un tuo modello'],
  speckle: ['one model published in Speckle and connected to a dashboard','un modello pubblicato su Speckle e collegato a una dashboard'],
  twins: ['a short note on one real Italian project or tender that asks for a digital twin','una breve nota su un progetto o una gara italiana reale che chiede un gemello digitale'],
  ifc5: ['a one-page note on what IFC5 changes for your work','una nota di una pagina su cosa cambia IFC5 per il tuo lavoro'],
  cam: ['your model with the CAM properties your discipline needs, and a schedule that shows them','il tuo modello con le proprietà CAM richieste per la tua disciplina e un abaco che le mostra'],
  scan2bim: ['one room of an existing building modelled from a point cloud, with the tolerance stated','un locale di un edificio esistente modellato da nuvola di punti, con la tolleranza indicata'],
  solibri: ['a ruleset run on one IFC model, with the issues exported as BCF','un set di regole eseguito su un modello IFC, con le segnalazioni esportate in BCF'],
  accadmin: ['a test project with folders, members, permissions and a review workflow','un progetto di prova con cartelle, membri, permessi e un flusso di revisione'],
  cobie: ['a COBie table for one floor (spaces, types, components) checked for gaps','una tabella COBie per un piano (spazi, tipi, componenti) controllata per i dati mancanti'],
  revit: ['a small model of your discipline with views, sheets and worksharing set up','un piccolo modello della tua disciplina con viste, tavole e worksharing impostato'],
  infoplans: ['a 2-page oGI outline that answers a real public capitolato informativo','una bozza di oGI di 2 pagine che risponde a un capitolato informativo pubblico reale'],
  bimorg: ['a one-page BIM organisation plan: roles, standards, training and tools','un piano di organizzazione BIM di una pagina: ruoli, standard, formazione e strumenti'],
  revitmep: ['one MEP system modelled from equipment to terminals, with no open connectors','un impianto modellato dalle apparecchiature ai terminali, senza connettori aperti'],
  mepparams: ['one equipment schedule that shows which required parameters are missing','un abaco delle apparecchiature che mostra i parametri richiesti mancanti'],
  mepopenings: ['a set of openings for one duct route, with size, level and status, checked with the structural model','le forometrie di un percorso canali, con dimensioni, quota e stato, verificate con il modello strutturale'],
  clash: ['one clash report between your discipline and another, grouped, assigned and shared as BCF','un report delle interferenze tra la tua disciplina e un’altra, raggruppato, assegnato e condiviso in BCF'],
  autocad: ['one Revit sheet as a clean DWG and a PDF at the right scale, with the layer setup you used','una tavola di Revit in DWG pulito e in PDF nella scala giusta, con l’impostazione dei layer usata'],
  tekla: ['one small steel frame with two connections, a drawing, a material list and an IFC file','un piccolo telaio in acciaio con due collegamenti, un disegno, una distinta materiali e un file IFC']
};
const OUTPUT_SENIOR = {"cde": ["a list of the 5 main gaps in your company's CDE, each with an owner and a date", "un elenco delle 5 lacune principali dell’ACDat aziendale, ognuna con un responsabile e una data"],
  "qaqc": ["agreed parameter and naming rules, with 3 automatic checks in use on real models", "regole condivise per parametri e codifica, con 3 controlli automatici in uso su modelli reali"],
  "accadmin": ["a standard ACC project template, tested on one project", "un modello standard di progetto ACC, provato su un progetto"],
  "clash": ["a clash strategy for one project, with priorities, owners and dates", "una strategia di clash detection per un progetto, con priorità, responsabili e date"],
  "ifc43": ["your company's IFC export settings, tested on models of two disciplines", "le impostazioni di export IFC dell’azienda, provate su modelli di due discipline"],
  "iso19650": ["a list of what one of your projects is missing compared with ISO 19650-2", "un elenco di cosa manca a un tuo progetto rispetto alla ISO 19650-2"],
  "dynamo": ["one automated team task with a one-page guide", "un’attività del team automatizzata, con una guida di una pagina"],
  "infoplans": ["a 2-page oGI outline and a reusable template for your company's tenders", "una bozza di oGI di 2 pagine e un modello riutilizzabile per le gare dell’azienda"]};
const outputFor = t => ownText(t, state(), 'o') || (t.id === 'revit' && revitDisc(state()) ? tr(...revitDisc(state()).out) : mepSys() && {revitmep:1, mepparams:1, mepopenings:1}[t.id] ? tr(...mepSys()[{revitmep:'out', mepparams:'par', mepopenings:'ope'}[t.id]]) : seniorStep(t, state(), stepGroup(state())) && OUTPUT_SENIOR[t.id] ? tr(...OUTPUT_SENIOR[t.id]) : t.id === 'revit' && state().level !== 'junior' ? tr('a cleaned-up template, 3 shared families and a worksharing set-up checked with a short audit','un template sistemato, 3 famiglie condivise e un worksharing impostato, controllati con un breve audit') : OUTPUT_ID[t.id] ? tr(...OUTPUT_ID[t.id]) : OUTPUT(t.cat));
// What to produce by the end of a phase, by type of skill (a practical suggestion)
const OUTPUT = c => ({
  'Modelling & coordination': tr('a small model of your discipline with views, sheets and one clash report','un piccolo modello della tua disciplina con viste, tavole e un report delle interferenze'),
  'Standards & methods': tr('one real or sample project with its information containers, metadata and naming organised as the standard asks','un progetto reale o di esempio con contenitori informativi, metadati e codifica organizzati come chiede la norma'),
  'Regulation': tr('a one-page checklist of what the rule asks on a public project you know','una checklist di una pagina di cosa chiede la norma su un progetto pubblico che conosci'),
  'openBIM': tr('an IFC export of your model, checked in a free viewer','un export IFC del tuo modello, controllato in un visualizzatore gratuito'),
  'Data management': tr('a sample project in a CDE with information containers, metadata and naming organised','un progetto di esempio in un ACDat con contenitori informativi, metadati e codifica organizzati'),
  'Data & analytics': tr('a small table or dashboard built from your model data','una piccola tabella o dashboard costruita con i dati del tuo modello'),
  'Automation & coding': tr('a small script that saves you time on one repetitive task','un piccolo script che ti fa risparmiare tempo su un’attività ripetitiva'),
  'Cloud data platforms': tr('a test project set up with folders, members and permissions','un progetto di prova configurato con cartelle, membri e permessi'),
  'AI & digital twins': tr('a short note on one tool you tried on your own data and what it did','una breve nota su uno strumento provato sui tuoi dati e su cosa ha fatto')
}[c] || tr('one small piece of work that uses the skill','un piccolo lavoro che usa la competenza'));

function drawRadar(list){
  const svg = $('#radar'), cx = 320, cy = 320, R = 228, small = PHONE.matches; // phones: no slices and no names, so that the numbers can be large
  svg.setAttribute('viewBox', small ? '88 88 464 464' : '-50 20 740 600');
  const plan = {}; try { roadmap(list, state()).forEach((p,i) => [p.m,p.s].forEach(t => { if (t) plan[t.id] = i + 1; })); } catch(e) {}
  const rmIds = new Set(Object.keys(plan));
  list = planOrder(list, state());
  const cats = ['Modelling & coordination','Standards & methods','Regulation','BIM management','openBIM','Data management','Data & analytics','Automation & coding','Cloud data platforms','AI & digital twins'].filter(c => list.some(t => t.cat === c));
  // ring: [inner, outer, best score, worst score]
  const ring = {'Learn now':[0,.42,23,18],'Learn later':[.42,.64,17,13],'Watch':[.64,.84,12,7],'Ignore':[.84,1,6,-2]};
  // a gap at the top keeps the ring names readable; the slices share the rest of the circle
  // slices are wider where one ring holds more dots, so crowded categories (e.g. openBIM) get more room
  const GAP = PHONE.matches ? 0.9 : 0.62, start = -Math.PI/2 + GAP/2;
  const wt = cats.map(c => { const m = {}; list.filter(t => t.cat === c && !t.known).forEach(t => { const k = t.v === 'Check' ? 'Learn later' : t.v; m[k] = (m[k] || 0) + 1; }); return 1.5 + 1.4*Math.max(0, ...Object.values(m)); });
  const wsum = wt.reduce((x,y) => x + y, 0), spans = wt.map(w => (2*Math.PI - GAP)*w/wsum);
  const starts = spans.map((s,i) => start + spans.slice(0,i).reduce((x,y) => x + y, 0));
  let g = '';
  [[1,'var(--panel)'],[.84,'var(--bg)'],[.64,'var(--panel)'],[.42,'var(--a2)']].forEach(([f,c]) =>
    g += `<circle cx="${cx}" cy="${cy}" r="${R*f}" fill="${c}" stroke="var(--line)"/>`);
  if (!small) cats.forEach((c,i) => {
    const a = starts[i], span = spans[i];
    g += `<line x1="${cx}" y1="${cy}" x2="${cx+R*Math.cos(a)}" y2="${cy+R*Math.sin(a)}" stroke="var(--line)"/>`;
    if (i === cats.length - 1) { const e = a + span; g += `<line x1="${cx}" y1="${cy}" x2="${cx+R*Math.cos(e)}" y2="${cy+R*Math.sin(e)}" stroke="var(--line)"/>`; }
    const am = a + span/2, ca = Math.cos(am), sa = Math.sin(am);
    const anchor = ca > 0.3 ? 'start' : ca < -0.3 ? 'end' : 'middle';
    g += `<text class="cat" x="${cx+(R+14)*ca}" y="${cy+(R+14)*sa + (sa > 0.3 ? 10 : sa < -0.3 ? -4 : 4)}" text-anchor="${anchor}">${esc(LANG === 'it' ? (SHORT_IT[c] || c) : (SHORT[c] || c))}</text>`;
  });
  // ring names in the top gap (NOW in the empty centre)
  const ringOf = v => ring[v === 'Check' ? 'Learn later' : v];
  Object.entries(ring).forEach(([v,[r0,r1]]) =>
    g += `<text class="ring" x="${cx}" y="${v === 'Learn now' ? cy + 7 : cy - R*(r0+r1)/2 + 7}" text-anchor="middle" style="fill:${v === 'Ignore' ? 'var(--soft)' : colorOf(v)}">${esc(tr({'Learn now':'NOW','Learn later':'LATER','Watch':'WATCH','Ignore':'IGNORE'}[v], {'Learn now':'ORA','Learn later':'DOPO','Watch':'SEGUI','Ignore':'IGNORA'}[v]))}</text>`);
  // numbers: the same number on the dot and in the list below
  let n = 0; list.forEach(t => { t.n = t.known ? null : ++n; });
  // first place each ring's dots of a slice across the slice, alternating two radii; then push apart any dots that are too close
  const P = [];
  cats.forEach((c,i) => {
    const a0 = starts[i], span = spans[i], pad = span*0.1;
    const groups = {};
    list.filter(t => t.cat === c && !t.known).forEach(t => { const k = t.v === 'Check' ? 'Learn later' : t.v; (groups[k] = groups[k] || []).push(t); });
    Object.values(groups).flatMap(gr => gr.map((t,k) => [t,k,gr.length])).forEach(([t,k,n]) => {
      const [r0,r1] = ringOf(t.v);
      const lane = n === 1 ? 0.55 : (k % 2 ? 0.78 : 0.38);
      const rr = R*(r0 + (r1-r0)*lane) + (r0 === 0 ? 14 : 0);
      const a = a0 + pad + (span - 2*pad)*((k + 0.5)/n);
      P.push({t, x: cx + rr*Math.cos(a), y: cy + rr*Math.sin(a), rin: R*r0 + (r0 === 0 ? (small ? 64 : 44) : small ? 9 : 15), rout: R*r1 - (small ? (rmIds.has(t.id) ? 19 : 9) : 15), ...(small ? {a0: start, span: 2*Math.PI - GAP} : {a0, span})});
    });
  });
  const size = D => rmIds.has(D.t.id) ? 21 : 9, gapOf = (A, B) => small ? size(A) + size(B) + 2 : 31;
  for (let it = 0; it < (small ? 200 : 60); it++){
    let moved = false;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++){
      const A = P[i], B = P[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, MIN = gapOf(A, B);
      if (d >= MIN) continue;
      const m = (MIN - d)/2, ux = dx/d, uy = dy/d;
      A.x -= ux*m; A.y -= uy*m; B.x += ux*m; B.y += uy*m; moved = true;
    }
    // keep every dot inside its ring and its own slice (the centre stays clear for the NOW label)
    P.forEach(D => { const dx = D.x - cx, dy = D.y - cy, d = Math.hypot(dx, dy) || 0.01, r = Math.min(D.rout, Math.max(D.rin, d));
      const m = Math.min(D.span/2, 15/r); let rel = Math.atan2(dy, dx) - D.a0; rel = ((rel % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
      if (rel > D.span + (2*Math.PI - D.span)/2) rel = m; const ang = D.a0 + Math.min(D.span - m, Math.max(m, rel));
      D.x = cx + r*Math.cos(ang); D.y = cy + r*Math.sin(ang); });
    if (!moved) break;
  }
  P.sort((a, b) => small ? rmIds.has(a.t.id) - rmIds.has(b.t.id) : 0).forEach(({t, x: X, y: Y}) => {
      const x = X.toFixed(1), y = Y.toFixed(1);
      const inR = rmIds.has(t.id);
      g += `<g class="dot${inR ? ' inr' : ''}" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${t.n}. ${esc(t.topic)}: ${esc(VL(t.v))}${inR ? ', ' + tr('in your roadmap','nella tua roadmap') : ''}"><title>${t.n}. ${esc(t.topic)} — ${esc(VL(t.v))}</title>${small ? `<circle cx="${x}" cy="${y}" r="24" fill="transparent"/>` : inR ? `<circle class="halo" cx="${x}" cy="${y}" r="19"/>` : ''}<circle class="core" cx="${x}" cy="${y}" r="${!small ? 13 : inR ? 20 : 7}" fill="${colorOf(t.v)}" stroke="var(--panel)" stroke-width="2"/>${small && !inR ? '' : `<text class="dn${t.v === 'Ignore' ? ' dk' : ''}" x="${x}" y="${(+y + (small ? 7.5 : 5)).toFixed(1)}" text-anchor="middle">${t.n}</text>`}</g>`;
  });
  svg.innerHTML = g;
  // key: skills grouped by verdict, as buttons that select a dot
  $('#radarKey').innerHTML = VERDICTS.map(([v]) => [v]).concat([['Known']]).map(([v]) => { const ts = list.filter(t => t.v === v); return ts.length ? `<div class="kgrp"><h4 style="--c:${colorOf(v)}">${ic(VICON[v])}${esc(VL(v))} <span class="muted">(${ts.length})</span></h4><div class="kchips">${ts.map(t => `<button type="button" data-id="${esc(t.id)}" aria-pressed="false">${t.n ? `<span class="kn${rmIds.has(t.id) ? ' pl' : ''}${v === 'Ignore' ? ' dark' : ''}" style="--c:${colorOf(v)}">${t.n}</span>` : `<span class="kd" style="--c:${colorOf(v)}"></span>`}${esc(t.topic)}${rmIds.has(t.id) ? `<span class="kr" title="${tr('In your roadmap','Nella tua roadmap')}">${ic('map')}<span class="sr">${tr(' (in your roadmap)',' (nella tua roadmap)')}</span></span>` : ''}</button>`).join('')}</div></div>` : ''; }).join('');
  { const k = document.querySelector('.lg-chk'); if (k) k.hidden = !list.some(t => t.v === 'Check'); }
  radarList = list; radarPlan = plan;
  selectSkill(radarSel && list.some(t => t.id === radarSel) ? radarSel : (list.find(t => !t.known) || list[0]).id, false);
}

// Selected skill on the radar: highlight its dot and show its reasons in the side card
let radarSel = null, radarList = [], radarPlan = {};
function selectSkill(id, focusCard){
  const t = radarList.find(x => x.id === id); if (!t) return;
  radarSel = id;
  document.querySelectorAll('#radar .dot').forEach(d => d.classList.toggle('sel', d.dataset.id === id));
  document.querySelectorAll('#radarKey button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  const ph = radarPlan[id];
  const nC = COURSES().filter(c => c.topics.includes(id) && !ended(c)).length;
  $('#rcard').innerHTML = `
    <div class="rch"><span class="pill${t.v === 'Ignore' ? ' dark' : ''}" style="--c:${colorOf(t.v)}">${ic(VICON[t.v])}${esc(VL(t.v))}</span>${ph ? `<span class="inplan">${ic('map')}${tr('In your roadmap: phase','Nella tua roadmap: fase')} ${ph}</span>` : ''}</div>
    <h3 tabindex="-1">${esc(t.topic)}</h3>
    <p class="small muted">${ic(CICON[t.cat] || 'info')}${esc(CATL(t.cat))}</p>
    <p class="small"><b>${tr('What it is:','Cos’è:')}</b> ${esc(defOf(t))}.</p>
    ${linksOf(t, radarList, state())}
    <p class="small">${testLine(t)}</p>
    <p class="rwhy"><b>${tr('Why this verdict','Perché questo giudizio')}</b></p>
    ${factorRows(t, RL(state().target))}
    <p><b>${tr('Next step:','Prossimo passo:')}</b> ${esc(nextFor(t, state()))}</p>
    <p class="cact">${nC ? `<a href="#plan/courses">${ic('course')}${tr(`Courses (${nC})`, `Corsi (${nC})`)}</a>` : ''}<a href="#ref/topics" data-open="${esc(t.id)}">${ic('info')}${tr('Status and sources','Stato e fonti')}</a></p>
    <div class="rcbtns">${knownBtn(t.id)}${saveBtn('skills', t.id)}<button type="button" class="savebtn ghost" data-copy="${esc(t.id)}">${ic('link')}${tr('Copy link to this card','Copia il link a questa scheda')}</button></div>
    <p class="small" id="rcMsg" role="status" aria-live="polite"></p>`;
  if (focusCard) $('#rcard h3').focus({preventScroll:false});
}

// The five reasons behind a verdict, shown as plain rows (the total score is shown only on the method page)
function factorRows(t, roleLabel){
  const dots = n => `<span class="fd" aria-hidden="true">${[1,2,3,4,5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
  const rw = n => n >= 5 ? tr('core','fondamentale') : n === 4 ? tr('important','importante') : n === 3 ? tr('useful','utile') : n === 2 ? tr('minor','marginale') : tr('very minor','molto marginale');
  const dw = n => n >= 5 ? tr('strong','forte') : n === 4 ? tr('clear','chiara') : n === 3 ? tr('moderate','moderata') : tr('low','bassa');
  const m = {Standard:tr('Established standard','Norma consolidata'), Established:tr('Stable, widely used','Stabile, molto diffuso'), Emerging:tr('Still emerging','Ancora emergente'), Experimental:tr('Experimental','Sperimentale')}[t.maturity] || t.maturity;
  const e = {Low:tr('A few weeks','Poche settimane'), Medium:tr('About 1–3 months','Circa 1–3 mesi'), High:tr('3 months or more','3 mesi o più')}[t.effort] || t.effort;
  const row = (icn, label, val, extra) => `<li>${ic(icn)}<span class="fl">${label}</span>${extra || ''}<span class="fv">${val}</span></li>`;
  const kd = s => `<span class="kd">${esc(s)}</span>`, own = tr('author’s judgement','valutazione dell’autrice');
  const dk = {ads:tr('from sampled job ads','da un campione di annunci'), disc:tr('from single job ads','da singoli annunci'), unmeasured:tr('not counted in the ads: low until measured','non contata negli annunci: bassa finché non è misurata'), none:tr('no evidence found','nessuna evidenza')}[t.demandBasis] || own;
  const lw = {law:tr('Named in public-works law','Citata nelle norme sui lavori pubblici'), docs:tr('In official documents','In documenti ufficiali'), none:tr('None found','Nessuno trovato')}[t.legal];
  return `<ul class="factors">
    ${row('user', tr(`Value for ${roleLabel}`, `Valore per ${roleLabel}`) + kd(own), esc(rw(t.rv)) + `<span class="sr"> (${t.rv} ${tr('of','su')} 5)</span>`, dots(t.rv))}
    ${row('globe', tr('Job demand in Italy','Domanda di lavoro in Italia') + kd(dk), esc(dw(t.demand)) + `<span class="sr"> (${t.demand} ${tr('of','su')} 5)</span>`, dots(t.demand))}
    ${(() => { const J = DATA.jobSample, n = J && J.counts ? J.counts[t.id] : null; return n == null ? '' : `<li class="fjob">${ic('tool')}<span class="fl">${tr(`In ${n} of ${sampleOf(t)} public Italian BIM job ads`, `In ${n} annunci BIM italiani pubblici su ${sampleOf(t)}`)} <span class="muted">(${tr('sample of','campione del')} ${esc(fmtDate(J.date))})</span></span></li>`; })()}
    ${row('reg', tr('Legal weight','Peso normativo'), esc(lw))}
    ${row('std', tr('How settled','Quanto è consolidato'), esc(m))}
    ${row('later', tr('Time to working level','Tempo per un livello operativo') + kd(tr('author’s estimate','stima dell’autrice')), esc(e))}
    ${t.la ? row('level', tr('Your level','Il tuo livello'), esc((t.la > 0 ? '+' : '−') + Math.abs(t.la) + ' ' + (Math.abs(t.la) === 1 ? tr('point','punto') : tr('points','punti')))) : ''}
    ${row('info', tr('Strength of evidence','Solidità delle evidenze'), esc(EVL(t.evidence)))}
  </ul>`;
}

// Plain-language reason behind a score, built only from the scored inputs (no new facts)
// short: only the role and the job demand, for My plan
function whyText(t, roleLabel, short){
  if (LANG === 'it') {
    const d = (t.demand >= 5 ? 'forte domanda negli annunci di lavoro italiani' : t.demand === 4 ? 'domanda chiara negli annunci di lavoro italiani' : t.demand === 3 ? 'domanda moderata negli annunci di lavoro italiani' : t.demandBasis === 'unmeasured' ? 'domanda di lavoro non misurata' : 'poca domanda negli annunci di lavoro italiani') + (t.legal === 'law' ? (t.demand >= 3 ? '; ' : ', ma ') + 'citata nelle norme sui lavori pubblici' : '');
    const r = t.rv >= 5 ? `fondamentale per il ruolo ${roleLabel}` : t.rv === 4 ? `importante per il ruolo ${roleLabel}` : t.rv === 3 ? `utile per il ruolo ${roleLabel}` : `marginale per il ruolo ${roleLabel}`;
    if (short) return `${r[0].toUpperCase() + r.slice(1)}; ${d}.`;
    const m = {Standard:'una norma consolidata', Established:'stabile e molto diffuso', Emerging:'ancora emergente', Experimental:'sperimentale'}[t.maturity] || t.maturity;
    const e = {Low:'poche settimane', Medium:'circa 1–3 mesi', High:'3 mesi o più'}[t.effort] || t.effort;
    return `${r[0].toUpperCase() + r.slice(1)}; ${d}; ${m}; ${e} per arrivare a un livello operativo, studiando nel tempo libero, con un lavoro a tempo pieno.`;
  }
  const d = (t.demand >= 5 ? 'strong demand in Italian job ads' : t.demand === 4 ? 'clear demand in Italian job ads' : t.demand === 3 ? 'moderate demand in Italian job ads' : t.demandBasis === 'unmeasured' ? 'job demand not measured' : 'little demand in Italian job ads') + (t.legal === 'law' ? (t.demand >= 3 ? '; ' : ', but ') + 'named in public-works law' : '');
  const r = t.rv >= 5 ? `core for the ${roleLabel} role` : t.rv === 4 ? `important for the ${roleLabel} role` : t.rv === 3 ? `useful for the ${roleLabel} role` : `minor for the ${roleLabel} role`;
  if (short) return `${r[0].toUpperCase() + r.slice(1)}; ${d}.`;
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

// Type of each source, from its web address: so readers see what kind of evidence a link is
const SRC_TYPES = [
  [/(^|\.)iso\.org$|(^|\.)uni\.com$|(^|\.)gazzettaufficiale\.it$|(^|\.)normattiva\.it$|(^|\.)mit\.gov\.it$|(^|\.)serviziocontrattipubblici\.it$|(^|\.)nibs\.org$|buildingsmart\.org$|^github\.com\/buildingSMART/i, ['Official standard or law','Norma o legge ufficiale'], 'off'],
  [/(^|\.)accredia\.it$/i, ['Accreditation and certification body','Ente di accreditamento e certificazione'], 'off'],
  [/(^|\.)cni\.it$/i, ['Professional body','Ordine professionale'], 'off'],
  [/(^|\.)difesa\.it$|(^|\.)cnr\.it$/i, ['Public client document','Documento di un ente pubblico'], 'off'],
  [/(^|\.)codiceappalti\.it$|(^|\.)anit\.it$/i, ['Law text (unofficial copy)','Testo di legge (copia non ufficiale)'], ''],
  [/jooble\.org$|startup\.jobs$|wellfound\.com$|itransition\.com$|randstad\.com$|linkedin\.com$/i, ['Job ad','Annuncio di lavoro'], ''],
  [/autodesk\.com$|solibri\.com$|speckle\.systems$|graitec\.com$|teamsystem\.com$/i, ['Vendor','Produttore'], ''],
  [/mdpi\.com$/i, ['Research paper','Articolo scientifico'], ''],
  [/(^|\.)ance\.it$/i, ['Industry association','Associazione di categoria'], '']
];
const SRC_LABELS = {training:['Training provider (UNI)','Ente di formazione (UNI)'], draft:['Standards body (draft)','Ente normativo (bozza)'], stdbody:['Standards body','Ente normativo'], docs:['Official documentation','Documentazione ufficiale'], releases:['Project releases','Rilasci del progetto'], listings:['Job listings (aggregator)','Annunci di lavoro (aggregatore)'], unverified:['Company type not verified','Tipo di azienda non verificato'], foreignad:['Foreign job ad (not evidence for Italy)','Annuncio di lavoro estero (non è un’evidenza per l’Italia)']};
const srcLabel = s => s[2] && SRC_LABELS[s[2]] ? {l: tr(...SRC_LABELS[s[2]]), cls: ''} : srcType(s[1]);
function srcType(url){
  let k = ''; try { const u = new URL(url); k = u.hostname.replace(/^www\./, '') + (u.hostname === 'github.com' ? u.pathname.split('/').slice(0, 2).join('/') : ''); } catch(e) {}
  for (const [re, l, cls] of SRC_TYPES) if (re.test(k)) return {l: tr(...l), cls};
  return {l: tr('Industry news','Notizie di settore'), cls: ''};
}
// How many adverts of the sample were read for this skill (some skills could not be checked in every advert)
const sampleOf = t => { const J = DATA.jobSample; return (J.of || {})[t.id] || J.n; };
// Job demand: the reason behind the 1-5 rating, from the written rule on the method page (demandBasis in radar.json)
const demandWhy = t => { const J = DATA.jobSample, n = J && J.counts ? J.counts[t.id] : null; return ({
  ads: tr(`Share of the sampled job ads: ${n} of ${J ? sampleOf(t) : 0}.`,`Quota degli annunci del campione: ${n} su ${J ? sampleOf(t) : 0}.`),
  disc: tr('At least two Italian job ads for this discipline ask for it; the share was not measured.','Almeno due annunci italiani per questa disciplina la chiedono; la quota non è stata misurata.'),
  unmeasured: tr('This skill was not counted in the job-ad sample, so it is rated low until it is measured.','Questa competenza non è stata contata nel campione di annunci, quindi ha una valutazione bassa finché non è misurata.'),
  none: tr('No demand evidence found.','Nessuna evidenza di domanda trovata.')}[t.demandBasis] || ''); };
const legalWhy = t => ({
  law: tr('Italian public-works law requires it or names it: +2 points.','Le norme italiane sui lavori pubblici la richiedono o la citano: +2 punti.'),
  docs: tr('Italian official documents or adopted standards ask for this kind of work: +1 point.','Documenti ufficiali italiani o norme adottate chiedono questo tipo di attività: +1 punto.'),
  none: tr('No Italian law or official document found that asks for it: 0 points.','Nessuna norma o documento ufficiale italiano trovato che la chieda: 0 punti.')}[t.legal] || '');
const LEGAL = new Set(['infoplans','bimorg','art43','uni11337','iso19650','cam','iso7817']);
// "Why this, why now, and where can I verify it?" for one skill
function evidenceBlock(t){
  const J = DATA.jobSample, n = J && J.counts ? J.counts[t.id] : null;
  const eff = {Low:tr('a few weeks','poche settimane'), Medium:tr('about 1–3 months','circa 1–3 mesi'), High:tr('3 months or more','3 mesi o più')}[t.effort] || t.effort;
  return `<div class="evid">
    <div><b>${tr('Why this job demand rating','Perché questa valutazione della domanda di lavoro')}</b> ${t.demand} ${tr('of','su')} 5. ${esc(demandWhy(t))}</div>
    <div><b>${tr('Legal weight','Peso normativo')}</b> ${esc(legalWhy(t))}</div>
    <div><b>${tr('Demand evidence','Evidenze della domanda')}</b> ${n == null ? `<span class="muted">${tr('No job-ad count for this skill.','Nessun conteggio negli annunci per questa competenza.')}</span>` : `${tr(`In ${n} of ${sampleOf(t)} job ads.`, `In ${n} annunci su ${sampleOf(t)}.`)} <span class="small muted">${tr('Sample','Campione')}: ${esc(itOf(J, 'source'))}, ${esc(fmtDate(J.date))} (<a href="${ROOT + tr('bim-jobs-italy/','it/lavoro-bim/')}">${tr('all counts','tutti i conteggi')}</a>). ${tr('Limits','Limiti')}: ${esc(itOf(J, 'note'))}</span>`}</div>
    <div><b>${tr('Learning time','Tempo di apprendimento')}</b> ${esc(eff)} <span class="small muted">${tr('— to working level, studying about 4–6 hours a week next to a full-time job. The author’s estimate from the scope of the skill and the length of the listed courses; not measured.','— fino a un livello operativo, studiando circa 4–6 ore a settimana nel tempo libero, con un lavoro a tempo pieno. Stima dell’autrice in base all’ampiezza della competenza e alla durata dei corsi elencati; non misurata.')}</span></div>
    ${t.limitedEvidence ? `<p class="small legal">${ic('info')}${tr('Limited evidence: fewer than two sources support this rating (the Italian job-ad sample counts as one; a foreign job ad does not count).','Evidenze limitate: meno di due fonti sostengono questa valutazione (il campione di annunci italiani conta come una; un annuncio estero non conta).')}</p>` : ''}
    ${t.sourceNote ? `<p class="small legal">${ic('info')}${esc(tr(t.sourceNote, 'Le fonti degli annunci di lavoro sono del 2022. Il 22 dic 2026 non è stata trovata una fonte più recente; la valutazione della domanda va ricontrollata.'))}</p>` : ''}
    <div><b>${tr('Where to verify','Dove verificare')}</b>
      <ul class="srcs">${t.sources.map(s => { const ty = srcLabel(s); return `<li><span class="stype${ty.cls ? ' ' + ty.cls : ''}">${esc(ty.l)}</span> <a href="${esc(safeUrl(s[1]))}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`; }).join('')}</ul></div>
    ${LEGAL.has(t.id) || t.cat === 'Regulation' ? `<p class="small legal">${ic('info')}${tr('Law, standard or certification topic: check the current official text, or the certification body, before you act. This site summarises; it does not replace them.','Tema di legge, norma o certificazione: prima di agire controlla il testo ufficiale aggiornato o l’ente di certificazione. Questo sito riassume, non li sostituisce.')}</p>` : ''}
    <p class="small muted">${t.sourceDate === 'date not stated by the sources' ? tr('Source date: not stated by the sources','Data della fonte: non indicata dalle fonti') : tr('Source date','Data della fonte') + ': ' + esc(fmtDate(t.sourceDate))} · ${tr('last checked','ultimo controllo')} ${esc(fmtDate(t.reviewed))} ${tr('by Mahsa, with AI-assisted research','da Mahsa, con ricerca assistita da AI')}. ${tr('The verdict is the author’s assessment of this evidence, not an objective fact.','Il giudizio è una valutazione dell’autrice su queste evidenze, non un fatto oggettivo.')} <a href="#about/policy">${tr('Editorial policy','Linee editoriali')}</a></p>
  </div>`;
}

function renderList(list){
  list = planOrder(list, state());
  if (filter === 'Check' && !list.some(t => t.v === 'Check')) filter = 'all';
  $('#filters').innerHTML = [['all',tr('All','Tutte')]].concat(VERDICTS.filter(v => v[0] !== 'Check' || list.some(t => t.v === 'Check')).map(v => [v[0], VL(v[0])])).concat(list.some(t => t.known) ? [['Known', VL('Known')]] : []).map(([k,l]) =>
    `<button type="button" data-f="${esc(k)}" aria-pressed="${filter===k}">${esc(l)} (${k==='all'?list.length:list.filter(t=>t.v===k).length})</button>`).join('');
  $('#list').innerHTML = list.filter(t => filter === 'all' || t.v === filter).map(t => `
    <details class="topic" id="t-${esc(t.id)}">
      <summary><span class="pill${t.v === 'Ignore' ? ' dark' : ''}" style="--c:${colorOf(t.v)}">${ic(VICON[t.v])}${esc(VL(t.v))}</span><span><span class="tname">${esc(t.topic)}</span><br><span class="tcat">${ic(CICON[t.cat] || 'info')}${esc(CATL(t.cat))}</span></span></summary>
      <div class="tbody">
        <div><b>${tr('What it is:','Cos’è:')}</b> ${esc(defOf(t))}.</div>
        ${linksOf(t, list, state())}
        <div>${testLine(t)}</div>
        <div><b>${tr('Why this verdict','Perché questo giudizio')}</b>${factorRows(t, RL(state().target))}</div>
        <div><b>${tr('Status (verified):','Stato (verificato):')}</b> ${esc(itOf(t, 'status'))}</div>
        <div><b>${tr('In plain words:','In parole semplici:')}</b> ${esc(whyText(t, RL(state().target)))}</div>
        <div><b>${tr('Next step:','Prossimo passo:')}</b> ${esc(nextFor(t, state()))}</div>
        <div class="rcbtns">${knownBtn(t.id)}${saveBtn('skills', t.id)}</div>
        ${evidenceBlock(t)}
      </div>
    </details>`).join('');
}

function render(){
  if (!DATA) return; // a choice made before the data has arrived is used when it does
  syncGoals();
  { const on = $('#role').value === 'mod-mep', w = $('#sysW'); sp = $('#role').value === 'spec'; w.hidden = !on && !sp; $('#l-sys').textContent = sp ? tr('Your discipline','La tua disciplina') : tr('Your main system','Impianto principale');
const kr = on && $('#level').value === 'junior'; $('#knowRevitW').hidden = !kr; $('#knowRevit').checked = knownSet().has('revit'); $('#l-kr').textContent = tr('I already model in Revit in another discipline','Modello già in Revit in un’altra disciplina'); }
  { const n = $('#dmNote'), on = $('#role').value === 'dm'; n.hidden = !on; n.textContent = on ? tr('BIM data manager is a specialisation, not one of the four roles defined by UNI 11337-7 (BIM specialist, coordinator, manager and CDE manager).' + dmAds(),'Il BIM data manager è una specializzazione, non uno dei quattro ruoli definiti dalla UNI 11337-7 (BIM specialist, coordinator, manager e CDE manager).' + dmAds()) : ''; }
  const st = state(), list = scored(st.target);
  { const n = $('#certNote'), h = certNote(st); n.hidden = !h; n.innerHTML = h; }
  const tl = RL(st.target), rl = RL(st.role);
  drawRadar(list);
  const disc = discNow(st);
  if (!tfilterTouched && tfilter !== disc) { tfilter = disc; hopen = null; }
  renderCerts(st);
  const LV = tr({junior:'Junior', mid:'Mid level', senior:'Senior'}[st.level], {junior:'Junior', mid:'Livello intermedio', senior:'Senior'}[st.level]);
  const GL = tr({start:'start working in BIM', grow:'stronger in current role', next:'next role: ' + RL(ROLES[st.role].next), cert:'UNI 11337 certification', data:'move to BIM data'}[st.goal], {start:'iniziare a lavorare nel BIM', grow:'più forte nel ruolo attuale', next:'ruolo successivo: ' + RL(ROLES[st.role].next), cert:'certificazione UNI 11337', data:'passare ai dati BIM'}[st.goal]);
  const prof = `${isExample() ? `<b>${tr('Example plan','Piano di esempio')}:</b> ` : ''}<b>${esc(rl)}</b> · ${esc(LV)} · ${tr('goal','obiettivo')}: ${esc(GL)} · <a href="#start">${isExample() ? tr('Choose yours','Scegli il tuo') : tr('Change','Cambia')}</a>`;
  $('#profile1').innerHTML = prof; $('#profile2').innerHTML = prof;
  $('#refTarget').textContent = tl;
  const how = ic('info') + '<span>' + tr('The order follows the work of your role, not the job adverts. <a href="#ref/method">How plans and verdicts are decided</a>', 'L’ordine segue il lavoro del tuo ruolo, non gli annunci. <a href="#ref/method">Come si decidono piani e giudizi</a>') + '</span>';
  $('#scoreHow').innerHTML = how;
  const top = list.filter(t => !t.known);
  { const t = top[0] || list[0];
    const rw = n => n >= 5 ? tr('core','fondamentale') : n === 4 ? tr('important','importante') : n === 3 ? tr('useful','utile') : n === 2 ? tr('minor','marginale') : tr('very minor','molto marginale');
    const dw = n => n >= 5 ? tr('strong','forte') : n === 4 ? tr('clear','chiara') : n === 3 ? tr('moderate','moderata') : tr('low','bassa');
    const th = t.inPath ? (t.v === 'Learn now' ? tr('it is one of the first four steps of your plan','è uno dei primi quattro passi del tuo piano') : tr('it is one of the last two steps of your plan','è uno degli ultimi due passi del tuo piano')) : {'Learn later':t.capped ? tr('18 or more, but not in your plan','18 o più, ma fuori dal tuo piano') : tr('13 to 17','da 13 a 17'), 'Watch':tr('7 to 12','da 7 a 12'), 'Ignore':tr('6 or less','6 o meno')}[t.v];
    const ex = $('#methodEx'); if (ex) ex.innerHTML = `<b>${tr(`Example for the ${tl} role: ${esc(t.topic)}`, `Esempio per il ruolo ${tl}: ${esc(t.topic)}`)}</b><ol>
      <li>${tr('Value for the role','Valore per il ruolo')}: ${esc(rw(t.rv))} (${t.rv} ${tr('of','su')} 5) → ${3*t.rv} ${tr('points','punti')}</li>
      <li>${tr('Job demand in Italy','Domanda di lavoro in Italia')}: ${esc(dw(t.demand))} (${t.demand} ${tr('of','su')} 5) → ${t.demand} ${tr('points','punti')}</li>
      <li>${tr('Legal weight','Peso normativo')}: ${esc({law:tr('named in public-works law','citata nelle norme sui lavori pubblici'), docs:tr('in official documents','in documenti ufficiali'), none:tr('none found','nessuno trovato')}[t.legal])} → +${LAW[t.legal]}</li>
      <li>${tr('How settled','Quanto è consolidata')}: ${esc({Standard:tr('established standard','norma consolidata'), Established:tr('stable, widely used','stabile, molto diffuso'), Emerging:tr('still emerging','ancora emergente'), Experimental:tr('experimental','sperimentale')}[t.maturity] || t.maturity)} → +${MAT[t.maturity]}</li>
      <li>${tr('Time to working level','Tempo per un livello operativo')}: ${esc({Low:tr('a few weeks','poche settimane'), Medium:tr('about 1–3 months','circa 1–3 mesi'), High:tr('3 months or more','3 mesi o più')}[t.effort] || t.effort)} → −${EFF[t.effort]}</li>${t.la ? `<li>${tr('Your level','Il tuo livello')} (${esc(LV)}): ${t.la > 0 ? '+' : '−'}${Math.abs(t.la)}</li>` : ''}</ol>
      <p style="margin:8px 0 0">${tr(`Total: <b>${t.score}</b>. Verdict: <b>${esc(VL(t.v))}</b> (${th}). Change your role or goal on the start page and this example changes too.`, `Totale: <b>${t.score}</b>. Giudizio: <b>${esc(VL(t.v))}</b> (${th}). Se cambi ruolo o obiettivo nella pagina iniziale, anche questo esempio cambia.`)}</p>`; }
  renderRoad(list, st);
  renderSince(list, st); renderStandards(st); renderItaly();
  { const ph0s = roadmap(list, st); const ids = new Set(ph0s.flatMap(p => [p.m, p.s]).filter(Boolean).map(t => t.id));
    const pc = COURSES().filter(c => c.topics.some(id => ids.has(id)));
    const nTools = toolsFor(disc).length;
    $('#startProfile').textContent = tl === rl ? '' : tr(`This plan prepares you for the ${tl} role.`, `Questo piano ti prepara al ruolo ${tl}.`);
    // courses on the first page: counted per skill, without the ones that have ended; free only when the price says so
    const po = pc.filter(c => !ended(c)), isFree = c => costKind(c) === 'free';
    const nCourses = cs => { const n = cs.length, f = cs.filter(isFree).length, l = cs.filter(c => c.long).length; return n ? `${tr(n === 1 ? '1 course' : n + ' courses', n === 1 ? '1 corso' : n + ' corsi')}${f ? tr(`, ${f} free`, `, ${f} ${f === 1 ? 'gratuito' : 'gratuiti'}`) : ''}${l ? tr(` (${l} is a one-year master)`, ` (${l} è un master di un anno)`) : ''}` : tr('no checked course yet','nessun corso verificato'); };
    // where to begin: skill number 1 of the plan and its first course, the same as on My plan
    const t1 = [ph0s[0].m, ph0s[0].s].find(Boolean), c0 = t1 && bestCourse(t1.id, st);
    const pickText = id => esc($(id).selectedOptions[0].textContent);
    const mine = roadHere(st);
    $('#v-start .glance h2').textContent = mine ? tr('Your to-do list','La tua lista') : isExample() ? tr('Example plan: choose yours','Piano di esempio: scegli il tuo') : tr('Your plan at a glance','Il tuo piano in breve');
    $('#v-start .go .btn').textContent = mine ? tr('Open my to-do list','Apri la mia lista') : tr('See my plan','Vedi il mio piano'); $('#v-start .go .btn').setAttribute('href', mine ? '#mine' : '#plan/road');
    if (mine) asRoad(() => {
      const sc = roadScored();
      $('#startPreview').innerHTML = `<li class="you"><span class="rw">${tr('You today','Tu oggi')}</span><span class="small muted"> · ${esc(roadCount())}</span></li>` +
        roadPhases().map((ids, i) => `<li class="${phaseDone(ids) ? 'ok' : 'todo'}"><span class="rw">${tr('Months','Mesi')} ${i*3 + 1}–${i*3 + 3}</span><ul>${ids.map(id => `<li><a href="#skill/${esc(id)}">${esc(sc[id].topic)}</a><span class="cn">${stepOf(id) === 3 ? ic('fit') + ' ' : ''}${esc(stepsL(id))}</span></li>`).join('')}</ul></li>`).join('');
      const n = nextStep();
      $('#startSum').innerHTML = n ? `<b>${tr('Next:','Prossimo passo:')}</b> ${esc(sc[n].topic)}. <b><a href="#mine">${tr('Continue','Continua')}</a></b>` : `<b>${tr('You finished your list.','Hai finito la lista.')}</b> <a href="#mine">${tr('Choose what comes next','Scegli cosa viene dopo')}</a>`;
    });
    else {
    $('#startPreview').innerHTML =
      `<li class="you"><span class="rw">${isExample() ? tr('Example','Esempio') : tr('You today','Tu oggi')}</span><span class="small muted"> · ${pickText('#role')} · ${pickText('#level')}</span></li>` +
      ph0s.map((p, i) => { const s = [p.m, p.s].filter(Boolean); return s.length ? `<li><span class="rw">${tr('Months','Mesi')} ${i*3 + 1}–${i*3 + 3}</span><ul>${s.map(t => `<li><a href="#skill/${esc(t.id)}">${esc(t.topic)}</a><span class="ds">${esc(shortOf(t))} · ${nCourses(po.filter(c => c.topics.includes(t.id)))}</span></li>`).join('')}</ul></li>` : ''; }).join('');
    $('#startSum').innerHTML = `<b><a href="#plan/courses">${tr(`${po.length} courses`, `${po.length} corsi`)}</a></b> ${tr('for these skills.','per queste competenze.')}` + (c0 ? ` ${tr('Start with','Inizia con')} ${esc(plainName(t1))}: <b>${startLink(c0)}</b> (${startMeta(c0)}).` : '');
    }
// the first page shows the newest numbers of the job-advert page, when they are loaded
    if (JOBS && JOBS.skills.length > 2) { const [x, y] = [...JOBS.skills].sort((p, q) => q.n - p.n), l = k => esc(tr(k.en, k.it));
      $('#homeJobsP').innerHTML = tr(`${l(x)} is in <b>${x.n} of ${x.of}</b> adverts, ${l(y)} in ${y.n}. A small sample, read on ${fmtDate(JOBS.lastRead)}.`, `${l(x)} è in <b>${x.n} annunci su ${x.of}</b>, ${l(y)} in ${y.n}. Un piccolo campione, letto il ${fmtDate(JOBS.lastRead)}.`); }
  }
  renderTools();

  const ph = roadmap(list, st);
  const lvl = tr({junior:'As a junior you start from the core work of the role.', mid:'At mid level the basics are left out and the work goes deeper.', senior:'As a senior you find rules, checks and automation that others can use.'}[st.level], {junior:'Da junior parti dal lavoro di base del ruolo.', mid:'A livello intermedio le basi non ci sono e il lavoro va più a fondo.', senior:'Da senior trovi regole, controlli e automazioni che possono usare anche gli altri.'}[st.level]);
  const nKnown = list.filter(t => t.known).length;
  const rmHow = esc(tr(`Three phases of about three months: the six next steps of your path to the ${tl} role, in study order. The path follows the work of the role, not the job adverts. ${lvl}`, `Tre fasi di circa tre mesi: i prossimi sei passi del tuo percorso verso il ruolo ${tl}, in ordine di studio. Il percorso segue il lavoro del ruolo, non gli annunci. ${lvl}`)), rmTime = `<b class="small">${esc((h => tr(`Study time: about ${h} hours (rough estimate). To finish in 9 months you need about ${Math.ceil(h/39)} hours a week.`, `Tempo di studio: circa ${h} ore (stima approssimativa). Per finire in 9 mesi servono circa ${Math.ceil(h/39)} ore a settimana.`))(Math.round(planHours(ph)/10)*10))}</b>`, rmShort = `<span class="small">${esc(tr('Short on time? Each phase has one main focus; do that first and keep the second skill for when you have time. Already know a skill? Mark it and the next one takes its place.', 'Poco tempo? Ogni fase ha un obiettivo principale: fai prima quello e tieni la seconda competenza per quando hai tempo. Conosci già una competenza? Segnala e al suo posto entra la successiva.'))}</span>`;
  $('#rmText').innerHTML = (PHONE.matches ? rmTime + fold(tr('How this roadmap works','Come funziona questa roadmap'), `<p>${rmHow}</p><p>${rmShort}</p>`) : `${rmHow}<br>${rmTime}<br>${rmShort}`)
    + (st.goal === 'cert' ? `<p class="certreq">${certNote(st)}</p>` : '')
    + (nKnown ? ` <span class="small muted">${esc(tr(`${nKnown} ${nKnown === 1 ? 'skill' : 'skills'} marked as known.`, nKnown === 1 ? '1 competenza segnata come già nota.' : `${nKnown} competenze segnate come già note.`))}</span> <button type="button" class="linkbtn" data-known-reset>${esc(tr('Reset','Azzera'))}</button>` : '')
    + (list.some(t => t.v === 'Check') ? `<br><span class="small">${esc(tr(`Senior professionals usually know these already, so they are not in the plan. Check only what changed: ${list.filter(t => t.v === 'Check').map(t => t.topic).join('; ')}.`, `Un professionista senior di solito conosce già questi temi, quindi non sono nel piano. Controlla solo le novità: ${list.filter(t => t.v === 'Check').map(t => t.topic).join('; ')}.`))} <a href="#ref/topics">${esc(tr('See them in Reference','Vedili in Approfondimenti'))}</a></span>` : '');
  const cl = t => { const b0 = bestCourse(t.id, st), cs = (b0 && !isGuide(b0) ? [b0] : []).concat(otherCourses(t.id, st)).slice(0,2), ce = certsFor(t.id), ac = accreditorsFor(t.id); const gu = guidesFor(t.id); return (gu.length ? `<div class="courses"><span class="small muted">${tr('Free guides (not courses)','Guide gratuite (non corsi)')}</span>${gu.map(c => `<span class="cl"><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a></span>`).join('')}</div>` : '') + (ce.length ? `<div class="courses"><span class="small muted">${tr('Certification (official pages, not courses)','Certificazione (pagine ufficiali, non corsi)')}</span>${ce.map(c => `<span class="cl"><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.provider)}: ${esc(c.name)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a></span>`).join('')}</div>` : '') + (ac.length ? `<div class="courses"><span class="small muted">${tr('Accreditation body (it checks the certification bodies; it does not certify people)','Ente di accreditamento (controlla gli enti di certificazione; non certifica le persone)')}</span>${ac.map(c => `<span class="cl"><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.provider)}: ${esc(c.name)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a></span>`).join('')}</div>` : '') + (cs.length ? `<div class="courses"><span class="small muted">${tr('Suggested courses','Corsi suggeriti')}</span>${cs.map(c => `<span class="cl">${c.juniorStart && juniorFirst(t.id, st) ? `<span class="inplan">${ic('fit')}${tr('Suggested start for juniors','Inizio consigliato per junior')}</span> ` : ''}<a href="#${courseHash(c)}" data-course="${cidx(c)}">${esc(c.name)}</a>${costChip(c)}<span class="small muted">${c.rating == null ? '' : '★ ' + c.rating.toFixed(1)}${c.preview ? (c.rating == null ? '' : ' · ') + tr('preview','anteprima') : ''}</span></span>`).join('')}</div>` : `<div class="courses"><span class="small muted">${t.courseNote ? esc(tr(t.courseNote, t.courseNote.replace(/^No good course found on (.+?)\./, 'Nessun corso valido trovato il $1.').replace(/^No current course found on (.+?) \(.*\)\./, 'Nessun corso attuale trovato il $1.').replace(/^No course found on (.+?): IFC5 is still an alpha\./, 'Nessun corso trovato il $1: IFC5 è ancora in alpha.').replace(/ The official bSDD repository has an import tutorial\./, ' Il repository ufficiale bSDD ha un tutorial per l’importazione.'))) + ' ' : tr('No checked course yet for this skill.','Nessun corso verificato per ora.') + ' '}${(DATA.videos || []).some(v => (v.topics || []).includes(t.id)) ? `${tr('See the free videos.','Guarda i video gratuiti.')} <a href="#plan/videos">${tr('Videos','Video')}</a>` : ''}</span></div>`); };
  const timeL = t => esc({Low:tr('a few weeks','poche settimane'), Medium:tr('about 1–3 months','circa 1–3 mesi'), High:tr('3 months or more','3 mesi o più')}[t.effort] || EFFL(t.effort));
  // A skill that needs 3 months or more is longer than one phase: say so on that skill. A "Learn now" skill is never optional.
  const longNote = (t, i) => t.effort !== 'High' ? '' : `<span class="small legal">${ic('later')}${i < 2 ? tr('Takes longer than this phase: start here and continue in the next one.','Richiede più di questa fase: inizia qui e continua nella prossima.') : tr('Takes longer than this phase: continue after month 9.','Richiede più di questa fase: continua dopo il mese 9.')}</span>`;
  // what the skill needs: silent when it is already known or comes earlier in the plan
  const flat = ph.flatMap(p => [p.m, p.s]).filter(Boolean);
  const needNote = t => { const miss = needsOf(t, st).filter(id => { const x = list.find(y => y.id === id); return !(x && (x.known || x.v === 'Check')) && !flat.slice(0, flat.indexOf(t)).some(y => y.id === id); });
    return miss.length ? `<span class="small legal">${ic('info')}${esc(tr(`You need this first: ${miss.map(id => nameOf(id, list)).join(', ')}. If it is new to you, start there.`, `Prima ti serve: ${miss.map(id => nameOf(id, list)).join(', ')}. Se è nuovo per te, parti da lì.`))}</span>` : ''; };
  const step = (t, main, i, why) => t ? `<div class="step${main ? ' main' : ''}"><span class="kind">${main ? ic('now') + tr('Main focus','Obiettivo principale') : ic('later') + (t.v === 'Learn now' ? tr('Second skill','Seconda competenza') : tr('Optional, if you have time','Facoltativa, se hai tempo'))}</span><span class="name">${esc(t.topic)}</span><span class="small muted">${tr('What it is:','Cos’è:')} ${esc(defOf(t))}.</span>${needNote(t)}${longNote(t, i)}<span>${esc(nextFor(t, st))}</span>${fold(tr('Courses, time and test','Corsi, tempi e verifica'), `${PHONE.matches && why ? why : ''}<span class="small muted">${esc(VL(t.v))} · ${tr('time to learn','tempo per imparare')}: ${timeL(t)}</span>${cl(t)}${testLine(t)}`)}<span>${knownBtn(t.id)}</span></div>` : '';
  const brief = p => { const a = p.m, b = p.s; if (!a) return ''; const both = b && b.v === 'Learn now';
    return `<p class="pbrief">${tr('Start with','Inizia con')} <b>${esc(a.topic)}</b>${both ? `, ${tr('then add','poi aggiungi')} <b>${esc(b.topic)}</b>` : ''}. ${esc(tr('By the end of the phase you should have:','Alla fine della fase dovresti avere:'))} ${esc(outputFor(a))}.${b && !both ? ` ${tr('Then, if you have time:','Poi, se hai tempo:')} <b>${esc(b.topic)}</b> ${tr('(optional).','(facoltativa).')}` : ''}</p>`; };
  const whyNow = p => `<p class="small whynow"><b>${tr('Why now:','Perché adesso:')}</b> ${esc(reasonFor(p.m, st, list, ph.moved))}</p>`;
  $('#phases').innerHTML = ph.filter(p => p.m).map((p,i) => `<li><span class="node" aria-hidden="true">${i+1}</span><span class="when">${tr('Phase','Fase')} ${i+1} · ${tr('months','mesi')} ${i*3+1}–${i*3+3}</span><div class="card">${brief(p)}${PHONE.matches ? '' : whyNow(p)}${step(p.m, true, i, whyNow(p))}${step(p.s, false, i)}</div></li>`).join('') || `<li><div class="card"><p>${tr('No more skills for this role. Reset the skills you marked as known to see the full plan.','Non ci sono altre competenze per questo ruolo. Azzera le competenze segnate come note per vedere il piano completo.')}</p></div></li>`;
  $('#phases').setAttribute('aria-label', tr('Roadmap phases','Fasi della roadmap'));
  if (DATA.courses) renderCourses();
  if (DATA.videos) renderVideos();
  renderSaved();
  requestAnimationFrame(revealSub);
  renderList(list);
}

const DISC = {all:'All', arc:'Architecture', str:'Structure', mep:'MEP, all systems', hvac:'Mechanical (HVAC)', plumb:'Plumbing', elec:'Electrical', infra:'Infrastructure', land:'Landscape'};
const DISC_IT = {all:'Tutte', arc:'Architettura', str:'Strutture', mep:'Impianti, tutti', hvac:'Meccanico (HVAC)', plumb:'Idrico-sanitario', elec:'Elettrico', infra:'Infrastrutture', land:'Paesaggio'};
// the roles that are not tied to one discipline have their own list of problems and tools ("roles" in radar.json)
const WORK_ROLES = ['spec','coord','mgr','cde','dm'];
const DL = k => WORK_ROLES.includes(k) ? RL(k) : LANG === 'it' ? DISC_IT[k] : DISC[k];
const discOf = role => ({'mod-arc':'arc','mod-str':'str','mod-mep':'mep'}[role] || role);
// MEP is split by system. A tool with "sys" is only for those systems; an MEP tool without it is useful for all of them
const MEP_KEYS = ['hvac','plumb','elec'];
// a specialist who chose a discipline starts from that discipline; the list of the role stays one button away
const discNow = st => { const d = workDisc(st) || discOf(st.role); return d === 'mep' && MEP_KEYS.includes(st.sys) ? st.sys : d; };
const inDisc = (t, k) => k === 'all' || (WORK_ROLES.includes(k) ? (t.roles || []).includes(k) : (MEP_KEYS.includes(k) ? t.disc.includes('mep') && (!t.sys || t.sys.includes(k)) : t.disc.includes(k)));
const forAll = t => ['arc','str','mep'].every(d => t.disc.includes(d));
let tfilter = 'all', tfilterTouched = false, pfilter = 'any';
// how widely a tool is meant: one system or discipline, a few, or all of them
const reach = t => forAll(t) ? 3 : t.disc.length > 1 ? 2 : t.disc[0] === 'mep' && !t.sys ? 1 : 0;
// newest first; for one discipline, tools made for that discipline come before the ones for every discipline
const toolsFor = disc => (DATA.tools || []).filter(t => inDisc(t, disc))
  .sort((a,b) => (disc === 'all' || WORK_ROLES.includes(disc) ? 0 : reach(a) - reach(b)) || (b.date || '0').localeCompare(a.date || '0'));
const PRICES = () => ({any: tr('Any price','Qualsiasi prezzo'), free: tr('Free','Gratuiti'), paid: tr('Paid','A pagamento'), inc: tr('Included in the software','Inclusi nel software')});
const isNew = t => !!t.date && new Date(TODAY) - new Date(t.date) <= 60 * 864e5;
const toolBasis = t => itOf(t, 'basis') || tr('Made by Autodesk and described on its official pages.','Prodotto da Autodesk e descritto nelle sue pagine ufficiali.');
const discTags = t => forAll(t) ? [['tool', tr('Every discipline','Tutte le discipline')]] : t.disc.flatMap(x => x === 'mep' && t.sys ? t.sys.map(s => ['mep', DL(s)]) : [[x, DL(x)]]);
function toolCard(t){
  return `
    <article class="tool">
      <div class="thead">${productLogo(t) ? `<span class="tico logo">${logoImg(productLogo(t), 'tlogo')}</span>` : `<span class="tico">${ic(t.disc.length === 1 ? t.disc[0] : 'tool')}</span>`}<div><h3>${esc(itOf(t, 'name'))}</h3>
      <span class="by">${brandBadge(t.vendor)}<span>· ${esc(t.date ? fmtDate(t.date) : itOf(t, 'dateNote'))}${t.date && t.dateNote ? ' · ' + esc(itOf(t, 'dateNote')) : ''}</span></span></div></div>
      <div class="badges">${isNew(t) ? `<span class="tag tnew">${tr('New','Novità')}</span>` : ''}<span class="tag${/preview/i.test(t.status) ? ' prev' : ''}">${esc(itOf(t, 'status'))}</span><span class="tag${t.price === 'free' ? ' tfree' : ''}">${esc(t.cost === '_' ? tr('Cost not verified','Costo non verificato') : itOf(t, 'cost'))}</span>${discTags(t).map(([i, l]) => `<span class="tag">${ic(i)}${esc(l)}</span>`).join('')}</div>
      <p><span class="lbl">${tr('Saves you from: ','Ti evita di: ')}</span>${esc(itOf(t, 'instead'))}</p>
      <p><span class="lbl">${tr('What it does: ','Cosa fa: ')}</span>${esc(itOf(t, 'what'))}</p>
      <p><span class="lbl">${tr('Why it is listed: ','Perché è in elenco: ')}</span>${esc(toolBasis(t))}</p>
      <ul>${t.sources.map(s => `<li><a href="${esc(safeUrl(s[1]))}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}${t.repo && !t.sources.some(s => s[1] === t.repo) ? `<li><a href="${esc(safeUrl(t.repo))}" target="_blank" rel="noopener">${tr('Code on GitHub','Codice su GitHub')}</a></li>` : ''}</ul>
      ${(t.videos || []).length ? `<div class="tvid">${t.videos.map(v => `<a href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">${ic('play')}<span>${v.kind === 'overview' ? tr('Official overview video: ','Video ufficiale di panoramica: ') : tr('Official video: ','Video ufficiale: ')}${esc(v.title)} <span class="muted">(${esc(v.host)})</span><span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></span></a>`).join('')}${t.videos.some(v => v.kind === 'overview') ? `<span class="small muted">${tr('Overview videos cover more than this feature.','I video di panoramica trattano più di questa funzione.')}</span>` : ''}</div>` : ''}
    </article>`;
}
// My plan, the part with the tools: only those for the visitor's own work, in three groups. The full lists stay in At work
const TOOL_KINDS = () => [['plugin', tr('Plugins','Plugin'), tr('You add them to Revit or another program.','Li aggiungi a Revit o a un altro programma.')], ['builtin', tr('Already in your software','Già nel tuo software'), tr('Nothing to install, if you have the right version.','Niente da installare, se hai la versione giusta.')], ['app', tr('Separate programs','Programmi a sé'), tr('They work next to your modelling software.','Lavorano accanto al software di modellazione.')]];
// The tools of a list, grouped by kind; each row opens its card
function toolGroups(list){
  const P = {...PRICES(), unknown: tr('Price not verified','Prezzo non verificato')}, order = ['free','inc','paid','unknown'], open = openIn('#toolList', 'tool');
  return TOOL_KINDS().map(([k, title, text]) => { const ts = list.filter(t => t.kind === k).sort((a, b) => order.indexOf(a.price) - order.indexOf(b.price));
    return ts.length ? `<section class="tgrp"><h3>${esc(title)} (${ts.length})</h3><p class="small muted">${esc(text)}</p>${ts.map(t => `<details class="ptool" data-tool="${esc(t.name)}"${open.has(t.name) ? ' open' : ''}><summary><span class="pn">${esc(itOf(t, 'name'))}<span class="pd">${tr('Saves you from: ','Ti evita di: ')}${esc(itOf(t, 'instead').replace(/^./, c => c.toLowerCase()))}</span></span><span class="tag${t.price === 'free' ? ' tfree' : ''}">${esc(k === 'builtin' && t.price === 'inc' ? tr('Included','Incluso') : t.price === 'free' ? tr('Free','Gratuito') : P[t.price])}</span><span class="chev" aria-hidden="true"></span></summary>${toolCard(t)}</details>`).join('')}</section>` : ''; }).join('');
}
// My plan, the part with the certificates: the one that fits the role and level first, then what else exists. Fees: certFees in radar.json
const UNI_ROLE = {spec:'BIM Specialist', coord:'BIM Coordinator', mgr:'BIM Manager', cde:'CDE Manager'};
function renderCerts(st){
  const guide = (text, hash) => `<a href="${ROOT}${LANG === 'it' ? 'it/quale-certificazione-bim/' : 'which-bim-certificate/'}${hash || ''}">${text}</a>`;
  const own = CERT_REQ[st.role] ? st.role : 'spec', junior = st.level === 'junior', id = junior ? 'spec' : own, name = UNI_ROLE[id], F = DATA.certFees, eur = n => LANG === 'it' ? `${n.toLocaleString('it-IT', {useGrouping: true})} €` : `€${n.toLocaleString('en-US')}`;
  const J = JOBS && JOBS.skills.find(x => x.id === 'certificate'), entry = (DATA.courses || []).find(c => /badge-entry-level/.test(c.url));
  const li = (l, x) => `<li><b>${l}</b> ${x}</li>`;
  const free = entry && (junior || st.role === 'dm') ? `<div class="rbox next"><h3>${tr('Start here, free','Inizia da qui, gratis')}: buildingSMART Entry Level</h3><p>${tr('A short course, an online exam and a badge on the basics of open BIM. No work experience needed.','Un breve corso, un esame online e un badge sulle basi dell’openBIM. Non serve esperienza di lavoro.')}</p><p><a href="${esc(safeUrl(entry.url))}" target="_blank" rel="noopener">${tr('Official page','Pagina ufficiale')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a></p></div>` : '';
  const uni = st.role === 'dm' ? `<div class="rbox"><h3>${tr('No UNI certificate for this role','Nessuna certificazione UNI per questo ruolo')}</h3><p>${tr('UNI 11337-7 covers BIM Specialist, Coordinator, Manager and CDE Manager, not the data manager. Show your data work with a project instead.','La UNI 11337-7 riguarda BIM Specialist, Coordinator, Manager e CDE Manager, non il data manager. Mostra il tuo lavoro sui dati con un progetto.')}</p></div>`
    : `<div class="rbox${junior ? '' : ' next'}"><h3>${junior ? tr('Later','Più avanti') : tr('For your role','Per il tuo ruolo')}: UNI 11337-7 ${name}</h3><ul class="plist">
      ${li(tr('What you get:','Che cosa ottieni:'), tr('a certificate in your name for this role, valid 5 years.','una certificazione a tuo nome per questo ruolo, valida 5 anni.'))}
      ${li(tr('You need first:','Prima ti serve:'), esc(tr(...CERT_REQ[id].now)) + '.' + (id !== own ? ' ' + tr(`The ${UNI_ROLE[own]} exam asks for more years: it comes after.`, `L’esame da ${UNI_ROLE[own]} chiede più anni: viene dopo.`) : id === 'mgr' && st.level === 'mid' ? ' ' + tr('If you have fewer years, BIM Coordinator comes first.','Se hai meno anni, prima viene BIM Coordinator.') : ''))}
      ${F ? li(tr('Cost:','Costo:'), tr(`${eur(F[id][0])} to start and ${eur(F[id][1])} a year at ${esc(F.body)}, VAT extra. Other bodies differ.`, `${eur(F[id][0])} all’inizio e ${eur(F[id][1])} all’anno da ${esc(F.body)}, IVA esclusa. Altri enti hanno tariffe diverse.`)) : ''}
      </ul><p>${guide(tr('Exam, rules and other details','Esame, regole e altri dettagli'), '#uni')}</p></div>`;
  const more = [['coord','mgr','cde'].includes(st.role) && [tr('ISO 19650','ISO 19650'), tr('useful for coordinating and managing; most certificates only show that you finished a course.','utile per coordinare e gestire; quasi tutti gli attestati dicono solo che hai finito un corso.'), '#iso'],
    !junior && [tr('buildingSMART','buildingSMART'), tr('the basics of openBIM and IFC. The Entry Level badge is free.','le basi di openBIM e IFC. Il badge Entry Level è gratuito.')],
    (st.role === 'spec' || ROLEGRP(st.role) === 'mod') && ['Autodesk (Revit)', tr('shows that you use the software well. The exam is in English.','dimostra che usi bene il software. L’esame è in inglese.')]].filter(Boolean);
  $('#certMine').innerHTML = `<p class="small"><b>${esc(RL(st.role))}</b> · <a href="#start">${tr('Change role','Cambia ruolo')}</a></p><p class="muted intro">${J ? tr(`A certificate is optional: ${J.n} of ${J.of} Italian adverts in our small sample name one.`, `Una certificazione è facoltativa: nel nostro piccolo campione la citano ${J.n} annunci italiani su ${J.of}.`) : tr('A certificate is optional.','Una certificazione è facoltativa.')}</p>${free}${uni}
    ${more.length ? `<div class="rbox"><h3>${tr('Others, if a job asks for them','Altre, se un lavoro le chiede')}</h3><ul class="plist">${more.map(([n, x, h]) => li(h ? guide(n, h) : esc(n), '– ' + x)).join('')}</ul></div>` : ''}
    <p>${tr('Not sure?','Non sai quale scegliere?')} <b>${guide(tr('Answer three questions and compare them all','Rispondi a tre domande e confrontale tutte'))}</b></p>`;
}
// Problems people meet at work: the problem first, then what to do without buying anything, then the tools that help
let hopen = null;
const GENERAL = ['clash','families','cloud']; // also for the modelers of every discipline
const hfor = k => (DATA.problems || []).filter(p => k === 'all' || inDisc(p, k) || (!p.disc.length && !WORK_ROLES.includes(k) && (!p.roles || GENERAL.includes(p.id))));
// the visitor's own role or discipline is the first button, "All" the last
function workKeys(){
  const st = state(), own = discNow(st), rest = Object.keys(DISC).filter(k => k !== own && k !== 'all' && (k !== 'mep' || tfilter === 'mep'));
  return [...new Set([own, ...[st.role, tfilter].filter(k => WORK_ROLES.includes(k)), ...rest, 'all'])];
}
function renderProblems(){
  const box = $('#probList'); if (!box) return;
  const keys = workKeys().filter(k => k === tfilter || WORK_ROLES.includes(k) || (k !== 'mep' && hfor(k).some(p => p.disc.length)));
  $('#hfilters').innerHTML = keys.map(k => `<button type="button" data-f="${k}" aria-pressed="${tfilter===k}">${esc(DL(k))} (${hfor(k).length})</button>`).join('');
  const own = p => p.disc.length || (p.roles && !GENERAL.includes(p.id)) ? 0 : 1, tools = Object.fromEntries((DATA.tools || []).map(t => [t.name, t]));
  const PL = {free: tr('free','gratuito'), paid: tr('paid','a pagamento'), inc: tr('included in the software','incluso nel software'), unknown: tr('price not verified','prezzo non verificato')};
  const link = (u, l) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(l)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>`;
  box.innerHTML = hfor(tfilter).sort((a, b) => own(a) - own(b)).map(p => `
    <details class="prob" data-pid="${esc(p.id)}"${hopen === p.id ? ' open' : ''}><summary><span class="pq">${esc(itOf(p, 'title'))}</span><span class="small muted">${esc((p.disc.length ? discTags(p).map(x => x[1]) : p.roles && !GENERAL.includes(p.id) ? p.roles.map(RL) : [tr('Every discipline','Tutte le discipline')]).join(' · '))}</span></summary>
      <div class="pbody"><p><span class="lbl">${tr('Why it matters: ','Perché conta: ')}</span>${esc(itOf(p, 'why'))}</p>
      <p class="lbl">${tr('What you can do without buying anything','Cosa puoi fare senza comprare niente')}</p><ol>${itOf(p, 'steps').map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${p.rule ? `<p class="prule"><span class="lbl">${tr('The rule in Italy: ','La regola in Italia: ')}</span>${esc(itOf(p, 'rule'))}</p>` : ''}
      <p class="lbl">${tr('What can help','Cosa può aiutare')}</p><ul>${p.help.map((h, i) => `<li>${h.tool ? `<b>${link(tools[h.tool].sources[0][1], itOf(tools[h.tool], 'name'))}</b>` : `<b>${link(h.url, h.name)}</b>`} <span class="tag${(h.price || tools[h.tool].price) === 'free' ? ' tfree' : ''}">${esc(PL[h.price || tools[h.tool].price])}</span> ${esc((LANG === 'it' && p.it.help[i]) || h.text)}</li>`).join('')}</ul>
      ${p.sources.length ? `<p class="small muted">${tr('Sources: ','Fonti: ')}${p.sources.map(([l, u]) => link(u, l)).join(' · ')}</p>` : ''}</div></details>`).join('');
}
function renderTools(){
  renderProblems();
  // the button for all MEP systems is only for MEP modelers who did not choose one system
  const keys = workKeys(), P = PRICES(), isRole = WORK_ROLES.includes(tfilter);
  $('#tfilters').innerHTML = keys.map(k => `<button type="button" data-f="${k}" aria-pressed="${tfilter===k}">${esc(DL(k))} (${toolsFor(k).length})</button>`).join('');
  const mine = toolsFor(tfilter), list = mine.filter(t => pfilter === 'any' || t.price === pfilter);
  $('#pfilters').innerHTML = Object.keys(P).filter(k => k === 'any' || k === pfilter || mine.some(t => t.price === k)).map(k => `<button type="button" data-p="${k}" aria-pressed="${pfilter===k}">${esc(P[k])} (${k === 'any' ? mine.length : mine.filter(t => t.price === k).length})</button>`).join('');
  // phones: the filters are behind one button that names the current choice
  document.querySelectorAll('[data-ftog]').forEach(b => { b.textContent = tr('Filter: ','Filtro: ') + DL(tfilter) + (b.dataset.ftog === 'twrap' && pfilter !== 'any' ? ' · ' + P[pfilter] : ''); });
  $('#toolList').innerHTML = toolGroups(list)
    || `<p class="muted">${isRole && !mine.length ? tr('We have not found a tool made for this role that we can recommend. Choose a discipline to see the others.','Non abbiamo trovato uno strumento fatto per questo ruolo da consigliare. Scegli una disciplina per vedere gli altri.') : tr('No tool here with this price yet.','Ancora nessuno strumento con questo prezzo.')}</p>`;
}
const costKind = c => c.cost === 'Free' ? 'free' : c.cost === '_' ? 'unknown' : 'paid';
// Ranking: trusted first (official bodies, universities, standards and vendors' own learning, or 20+ ratings), then the rest.
// Within a group: higher rating, then more ratings. Long programmes (university masters) go last; they do not fit one roadmap phase.
const OFFICIAL = /^(BSI|buildingSMART|Accredia|TÜV|NQA|Microsoft Learn|Autodesk|Politecnico|Università|ANCE|BIMcollab)/;
const trusted = c => c.kind === 'certification' || OFFICIAL.test(c.provider) || (c.ratingCount || 0) >= 20;
// Ratings count only when they come from an independent course platform. A provider's ratings of its own courses
// (stored as providerRating) are shown with a label but never used for the order.
const INDEP = /^(Udemy|Coursera|LinkedIn Learning)\b/;
const indepRated = c => c.rating != null && INDEP.test(c.provider);
const tier = c => c.long ? 3 : indepRated(c) ? 0 : trusted(c) ? 1 : 2;
const byScore = (a,b) => tier(a) - tier(b) || (indepRated(b) ? b.rating : 0) - (indepRated(a) ? a.rating : 0) || (indepRated(b) ? b.ratingCount || 0 : 0) - (indepRated(a) ? a.ratingCount || 0 : 0);
// "Suggested start for juniors": only the item marked juniorStart, only in the ISO 19650 and IFC lists:
// first for junior level, after the other courses for mid and senior.
const JUNIOR_LISTS = new Set(['iso19650','ifc43']);
const juniorFirst = (id, st) => !!st && st.level === 'junior' && JUNIOR_LISTS.has(id);
// Software companies' courses and guides (not videos) get the same note
const swNote = c => c.softwareCo === 'reseller' ? tr('By a software reseller.','Di un rivenditore di software.') : c.softwareCo === 'vendor' ? tr('By a software company. The course may also show its own product.','Di un’azienda di software. Il corso può mostrare anche il suo prodotto.') : '';
const ratingText = c => c.rating == null && c.providerRating != null ? `★ ${c.providerRating.toFixed(2)} (${tr('rating from the provider’s own site','valutazione dal sito del fornitore stesso')})` : c.rating == null ? tr('no rating on page','nessuna valutazione sulla pagina') : `★ ${c.rating.toFixed(1)} (${c.ratingCount.toLocaleString(LANG === 'it' ? 'it-IT' : 'en-US')})`;
// Certification bodies' pages (Accredia, NQA, TÜV…) are not courses: they are counted and shown on their own
// Each item has a type: course, guide (free reading material or tutorials) or certification (exam or certification body). Only courses are counted.
const isCert = c => c.kind === 'certification';
const isGuide = c => c.kind === 'guide';
const TODAY = new Date().toISOString().slice(0, 10);
const ended = c => !!c.until && TODAY > c.until;
const COURSES = () => { const r = stNow(), ids = new Set(DATA.topics.filter(t => visible(t, r)).map(t => t.id)); const jun = (() => { try { return state().level === 'junior'; } catch(e) { return true; } })();
  // "for": beginner courses are for juniors only, advanced ones for mid and senior level
  return (DATA.courses || []).filter(c => !isCert(c) && !isGuide(c) && c.topics.some(id => ids.has(id)) && (!c.for || (c.for === 'junior') === jun) && forMe(c.only, r)); };
const certsFor = id => (DATA.courses || []).filter(c => isCert(c) && !c.accreditor && c.topics.includes(id));
const accreditorsFor = id => (DATA.courses || []).filter(c => isCert(c) && c.accreditor && c.topics.includes(id));
const guidesFor = id => (DATA.courses || []).filter(c => isGuide(c) && c.topics.includes(id));
function coursesFor(id, st){
  const list = COURSES().filter(c => c.topics.includes(id) && !c.long && !ended(c)).sort(byScore);
  if (!JUNIOR_LISTS.has(id)) return list;
  const js = list.filter(c => c.juniorStart), rest = list.filter(c => !c.juniorStart);
  return juniorFirst(id, st) ? js.concat(rest) : rest.concat(js);
}
let cfilter = 'plan', ctype = 'all'; // courses for the plan or all of them; every cost, free, or paid (with the few whose cost is not verified)
const ofType = c => ctype === 'all' || (costKind(c) === 'free') === (ctype === 'free');
const courseHash = () => 'plan/courses';
// Brand colour only: the name is plain text, no logo (logo use is restricted by the companies' brand rules).
const BRANDS = [['LinkedIn','#0A66C2'],['Udemy','#A435F0'],['Coursera','#0056D2'],['Autodesk','light-dark(#000000,#ffffff)'],['Trimble','#0063A3'],['GitHub','light-dark(#181717,#f0f0f0)']];
const splitName = s => { const m = /^(.*?)\s*(\(.*\))?$/.exec(s || ''); return [m[1], m[2] || '']; };
// Local logo files (Simple Icons, CC0; see logos/SOURCES.md). The name always stays as text, so the logo is decorative (alt="").
const LOGOS = [['Udemy','udemy'],['Coursera','coursera'],['GitHub','github'],['Autodesk','autodesk']];
const logoImg = (file, cls) => `<img class="${cls}" src="${ROOT}logos/${file}.svg" alt="" width="16" height="16" loading="lazy" decoding="async" onerror="this.remove()">`;
const brandBadge = (s, withLogo) => { const [name, rest] = splitName(s); const b = BRANDS.find(x => name.startsWith(x[0])); const l = withLogo && LOGOS.find(x => name.startsWith(x[0])); return `<span class="pbrand"${b ? ` style="--b:${b[1]}"` : ''}>${l ? logoImg(l[1], 'plogo') : ''}${esc(name)}</span>${rest ? `<span>${esc(rest)}</span>` : ''}`; };
// Product mark for a tool card: Revit when the tool runs in Revit, the Autodesk mark for other Autodesk products, Trimble for Tekla; otherwise null (keep the discipline icon).
const productLogo = t => /^Autodesk/.test(t.vendor) ? (/Revit/.test(t.vendor) ? 'autodeskrevit' : 'autodesk') : /^Trimble/.test(t.vendor) ? 'trimble' : null;
const cidx = c => (DATA.courses || []).indexOf(c);
const costChip = c => { const k = costKind(c); return `<span class="cchip ${k}">${ic({free:'fit', paid:'cost', unknown:'info'}[k])}${esc({free:tr('Free','Gratuito'), paid:tr('Paid','A pagamento'), unknown:tr('Cost not verified','Costo non verificato')}[k])}</span>`; };
const costDetail = c => ['Free','Paid','_'].includes(c.cost) ? '' : /^(Up to )?[£€$]/.test(c.cost) ? tr('Fee: ','Costo: ') + COST(c.cost) : COST(c.cost);
// Phones: the same content, but shorter. Details open with one tap; from 641 px the page is unchanged.
const PHONE = matchMedia('(max-width:640px)');
const folded = (title, html) => `<details class="fold"><summary>${esc(title)}</summary><div class="fbody">${html}</div></details>`;
const fold = (title, html) => PHONE.matches ? folded(title, html) : html;
let cshow = false; // phones, lists other than the plan: false = the first 6 courses
const cOpen = new Set(); // skills whose other courses are shown
PHONE.addEventListener('change', () => { if (DATA) render(); });
function showCourse(i){
  // open the skill that holds the course; a course outside the plan is in the full list
  if (!$('#course-' + i) && cfilter === 'plan') { const c = DATA.courses[i], g = [...document.querySelectorAll('.cgroup')].find(x => c && c.topics.includes(x.dataset.skill)); if (g) { cOpen.add(g.dataset.skill); renderCourses(); } }
  if (!$('#course-' + i)) { cfilter = 'all'; renderCourses(); }
  if ($('#course-' + i) && $('#course-' + i).hidden) { cshow = true; renderCourses(); }
  const el = $('#course-' + i); if (!el) return;
  el.scrollIntoView({block:'start'}); el.focus({preventScroll:true});
  el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600);
}
document.addEventListener('click', e => { if (!e.target.closest('[data-more-courses]')) return; const n = $('#courseList .ccard[hidden]'); cshow = true; renderCourses(); const el = n && document.getElementById(n.id); if (el) el.focus({preventScroll:true}); });
document.addEventListener('click', e => { const a = e.target.closest('a[data-course]'); if (!a) return; e.preventDefault(); const i = a.dataset.course; const to = courseHash(DATA.courses[i]); if (location.hash !== '#' + to) { location.hash = to; setTimeout(() => showCourse(i), 60); } else showCourse(i); });
document.addEventListener('click', e => { const b = e.target.closest('[data-group]'); if (!b) return; const id = b.dataset.group, y = window.scrollY; cOpen.has(id) ? cOpen.delete(id) : cOpen.add(id); renderCourses(); window.scrollTo(0, y);
  const n = document.querySelector(`[data-group="${CSS.escape(id)}"]`); if (n) n.focus({preventScroll: true}); });
function renderCourses(){
  const all = COURSES();
  const names = Object.fromEntries(DATA.topics.map(t => [t.id, t.topic]));
  // the visitor's own road when it is the plan on the page, otherwise the plan of the form
  let plan = {}, order = [];
  const st = state(), sc = Object.fromEntries(scored(st.target).map(t => [t.id, t]));
  order = roadHere(st) ? ROAD.ids.filter(id => sc[id]) : planIds(scored(st.target), st);
  phasesOf(order).forEach((p, i) => p.forEach(id => { plan[id] = {phase: i + 1, t: sc[id]}; }));
  const free = ctype === 'free', nAll = all.filter(ofType).length, byPlan = cfilter === 'plan', short = PHONE.matches && !cshow;
  const any = ctype === 'all', kindEn = any ? '' : free ? 'free ' : 'paid ', kindIt = any ? '' : free ? ' gratuiti' : ' a pagamento';
  $('#cplanNote').innerHTML = `${byPlan ? (any ? tr('One course for each step of your plan, in order.','Un corso per ogni passo del tuo piano, in ordine.') : free ? tr('The same steps, only free courses.','Gli stessi passi, solo corsi gratuiti.') : tr('The same steps, only paid courses. See the price on the course page.','Gli stessi passi, solo corsi a pagamento. Il prezzo è nella pagina del corso.')) : tr(`All ${nAll} ${kindEn}courses, for every role; the skills of your plan come first.`,`Tutti i ${nAll} corsi${kindIt}, per ogni ruolo; prima le competenze del tuo piano.`)} <button type="button" class="linkbtn" data-call>${byPlan ? tr(`See all ${nAll} ${kindEn}courses`,`Vedi tutti i ${nAll} corsi${kindIt}`) : tr('Back to your plan','Torna al tuo piano')}</button>`;
  const platform = c => c.provider.replace(/\s*\(.*$/,'');
  const rate = c => c.rating == null && c.providerRating != null ? `${c.providerRating.toFixed(2)} (${c.providerRatingCount.toLocaleString(LANG === 'it' ? 'it-IT' : 'en-US')} ${tr('ratings','valutazioni')}) · ${tr('rating from the provider’s own site; not used for the order','valutazione dal sito del fornitore stesso; non usata per l’ordine')}` : c.rating == null ? tr('No rating on the page','Nessuna valutazione sulla pagina') : `${c.rating.toFixed(1)} (${c.ratingCount.toLocaleString(LANG === 'it' ? 'it-IT' : 'en-US')} ${tr('ratings','valutazioni')}) · ${esc(platform(c))}`;
  const langL = l => l === 'EN' ? tr('English','Inglese') : l === 'IT' ? tr('Italian','Italiano') : tr('Language not stated','Lingua non indicata');
  // course length: only when the checked notes start with a stated duration (e.g. "4 h 31 m", "129 min", "12 months"); never estimated
  const clen = c => { const m = /^((?:\d+\s*×\s*)?\d+ h(?: \d+ m)?|\d+ min|\d+ (?:months|weeks))\b/.exec(c.notes || ''); return m ? (LANG === 'it' ? m[1].replace('months','mesi').replace('weeks','settimane') : m[1]) : ''; };
  const step = c => Math.min(...c.topics.map(id => order.includes(id) ? order.indexOf(id) : 99)); // the order of the plan comes before the ratings
  const shown = byPlan ? [] : all.filter(ofType).sort((a, b) => step(a) - step(b) || byScore(a, b));
  const later = c => short && shown.indexOf(c) > 5;
  const used = new Set(); // a course can support two skills: only its first card gets the id
  const card = (c, start) => {
    const own = !used.has(c); used.add(c);
    const inPlan = c.topics.map(id => plan[id]).filter(Boolean).sort((a,b) => a.phase - b.phase)[0];
    const tops = c.topics.map(id => sc[id]).filter(Boolean).sort((a,b) => b.score - a.score);
    const main = inPlan ? inPlan.t : tops[0];
    const allFits = c.topics.map(id => { const t = sc[id]; return t ? `${esc(t.topic)} <span class="muted">(${esc(VL(t.v))})</span>` : esc(names[id] || id); }).join('; ');
    const prev = c.preview ? `<a href="${esc(safeUrl(c.preview.url))}" target="_blank" rel="noopener">${ic('play')}${tr('Watch preview','Guarda l’anteprima')}<span class="sr">${tr(' on the official page (opens in a new tab)',' sulla pagina ufficiale (si apre in una nuova scheda)')}</span></a>`
      : c.cost === 'Free' ? '' : `<span class="na">${ic('play')}${tr('Preview not confirmed','Anteprima non confermata')}</span>`;
    const cd = costDetail(c), cdLong = PHONE.matches && cd.length > 26, noPrev = !c.preview && c.cost !== 'Free';
    return `
    <article class="ccard"${own ? ` id="course-${cidx(c)}"` : ''}${later(c) ? ' hidden' : ''} tabindex="-1" aria-label="${esc(c.name)}">
      ${start && c.topics.some(id => plan[id] && bestCourse(id, st) === c) ? `<span class="inplan">${ic('fit')}${tr('Start with this one','Inizia da questo')}</span>` : ''}${inPlan && !byPlan ? `<span class="inplan">${ic('fit')}${tr('In your roadmap: phase','Nella tua roadmap: fase')} ${inPlan.phase}</span>` : ''}${ended(c) ? `<span class="inplan ended">${ic('info')}${tr('Ended: no later dates found','Terminato: nessuna data successiva trovata')}</span>` : ''}
      <a class="cname" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}<span class="sr">${tr(' (official page, opens in a new tab)',' (pagina ufficiale, si apre in una nuova scheda)')}</span></a>
      <span class="prov">${brandBadge(c.provider, true)}</span>${swNote(c) ? `<p class="small muted swnote">${ic('info')}${esc(swNote(c))}</p>` : ''}${c.certNote ? `<p class="small muted swnote">${ic('info')}${esc(tr(c.certNote, c.certNote.replace(/^The certificate is (.+?)’s own, not an official (.+?) certification\.$/, 'Il certificato è di $1, non è una certificazione ufficiale $2.')))}</p>` : ''}
      <ul class="cfacts">
        <li>${costChip(c)}${cd && !cdLong ? `<span class="small">${esc(cd)}</span>` : ''}</li>
        ${clen(c) ? `<li>${ic('cal')}${tr('Length:','Durata:')} ${esc(clen(c))}</li>` : ''}
        <li>${ic('globe')}${esc(langL(c.lang))}</li>
        <li>${ic('star')}${rate(c)}</li>
      </ul>
      ${main && !byPlan ? `<p class="cfit">${ic('fit')}<span><b>${tr('Supports:','Utile per:')}</b> ${esc(main.topic)} <span class="muted">(${esc(VL(main.v))})</span>${c.topics.length > 1 ? ` <span class="muted">${tr('+ ' + (c.topics.length - 1) + ' more','+ altre ' + (c.topics.length - 1))}</span>` : ''}</span></p>` : ''}
      <div class="cact"><a class="cmain" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${ic('ext')}${tr('Official course page','Pagina ufficiale del corso')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>${PHONE.matches && noPrev ? '' : prev}${saveBtn('courses', ckey(c))}</div>
      <details class="cdet"><summary>${tr('More details','Più dettagli')}</summary>
        ${cdLong ? `<p>${esc(cd)}</p>` : ''}<p>${esc(itOf(c, 'notes'))}</p>${PHONE.matches && noPrev ? `<p class="muted">${tr('Preview not confirmed','Anteprima non confermata')}</p>` : ''}
        <p><b>${tr('All supported skills:','Tutte le competenze collegate:')}</b> ${allFits}</p>
        <p class="muted">${tr('Checked','Controllato il')} ${esc(fmtDate(c.checked))}${c.preview ? ' · ' + tr('preview checked','anteprima controllata il') + ' ' + esc(fmtDate(c.preview.checked)) : ''}</p>
      </details>
    </article>`; };
  // the plan: one course per skill, the same one that My plan names, and the others behind a button
  const firstFor = {}; // course -> the skill that already shows it
  const group = (id, n) => {
    const t = plan[id].t, first = bestCourse(id, st), items = [first, ...otherCourses(id, st), ...all.filter(c => c.long && !ended(c) && c.topics.includes(id))].filter((c, i, a) => c && a.indexOf(c) === i && ofType(c)), best = items[0], rest = items.slice(1), open = cOpen.has(id) && rest.length;
    if (!best) return `<section class="cgroup" data-skill="${esc(id)}" aria-labelledby="cg-${esc(id)}"><h3 id="cg-${esc(id)}">${n}. ${esc(t.topic)}</h3><p class="csame">${free ? tr('No free course found yet.','Nessun corso gratuito trovato per ora.') : any ? tr('No checked course yet.','Nessun corso verificato per ora.') : tr('No paid course listed.','Nessun corso a pagamento in elenco.')} ${first ? `${tr('Use','Usa')} ${startLink(first)} (${startMeta(first)}).` : `<a href="#skill/${esc(id)}">${tr('See the sources','Vedi le fonti')}</a>.`}</p></section>`;
    const same = best && firstFor[cidx(best)]; if (best && !same) firstFor[cidx(best)] = n;
    const top = same ? `<p class="csame">${tr(`The course for skill ${same} covers this one too:`, `Il corso della competenza ${same} vale anche per questa:`)} <a href="#${courseHash(best)}" data-course="${cidx(best)}">${esc(best.name)}</a>.</p>`
      : isGuide(best) ? `<p class="csame">${best === first ? `<span class="inplan">${ic('fit')}${tr('Start with this one','Inizia da questo')}</span><br>` : ''}${startLink(best)} (${startMeta(best)}).</p>`
      : card(best, true);
    return `<section class="cgroup${open ? ' open' : ''}" data-skill="${esc(id)}" aria-labelledby="cg-${esc(id)}"><h3 id="cg-${esc(id)}">${n}. ${esc(t.topic)}</h3><p class="small muted">${esc(shortOf(t))}</p><div class="clist">${top}${open ? rest.map(c => card(c)).join('') : ''}</div>${rest.length ? `<button type="button" class="savebtn ghost" data-group="${esc(id)}" aria-expanded="${!!open}">${open ? tr('Hide the other courses','Nascondi gli altri corsi') : tr(`See ${rest.length} other ${rest.length === 1 ? 'course' : 'courses'}`, rest.length === 1 ? 'Vedi 1 altro corso' : `Vedi altri ${rest.length} corsi`)}<span class="sr">: ${esc(t.topic)}</span></button>` : ''}</section>`; };
  $('#courseList').classList.toggle('byskill', byPlan);
  $('#courseList').innerHTML = byPlan ? phasesOf(order).map((p, i) => { const g = p.map(id => group(id, order.indexOf(id) + 1)).join(''); return g && `<p class="cphase">${tr('Months','Mesi')} ${i*3 + 1}–${i*3 + 3}</p>${g}`; }).join('')
    : shown.map(c => card(c)).join('') + (shown.some(later) ? `<button type="button" class="morebtn" data-more-courses>${tr(`Show the other ${shown.filter(later).length} courses`, `Mostra gli altri ${shown.filter(later).length} corsi`)}</button>` : '');
  // guides and certification pages: listed apart from courses and not counted
  const guides = (DATA.courses || []).filter(isGuide);
  $('#guideList').innerHTML = guides.length && (free || any) ? folded(tr('Free guides and tutorials (not courses)','Guide e tutorial gratuiti (non corsi)'), `<h3>${tr('Free guides and tutorials (not courses)','Guide e tutorial gratuiti (non corsi)')}</h3><p class="small muted">${tr('Reading material, documentation and short tutorial collections. Useful, but not structured courses, so they are not counted as courses.','Materiale di lettura, documentazione e brevi raccolte di tutorial. Utili, ma non sono corsi strutturati, quindi non sono contati come corsi.')}</p><ul class="certs">${guides.map(c => `<li><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a> <span class="small muted">${esc(c.provider)} · ${esc(c.topics.map(id => names[id] || id).join(', '))} · ${tr('checked','controllato il')} ${esc(fmtDate(c.checked))}</span>${swNote(c) ? ` <span class="small muted">${esc(swNote(c))}</span>` : ''}</li>`).join('')}</ul>`) : '';
  // certification bodies: official pages, listed apart from courses
  const certs = (DATA.courses || []).filter(isCert);
  const certLi = c => `<li><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}<span class="sr">${tr(' (official page, opens in a new tab)',' (pagina ufficiale, si apre in una nuova scheda)')}</span></a> <span class="small muted">${esc(c.provider)} · ${tr('checked','controllato il')} ${esc(fmtDate(c.checked))}</span></li>`;
  const bodies = certs.filter(c => !c.accreditor), accr = certs.filter(c => c.accreditor);
  $('#certList').innerHTML = (bodies.length ? folded(tr('Certification bodies (not courses)','Enti di certificazione (non corsi)'), `<h3>${tr('Certification bodies (not courses)','Enti di certificazione (non corsi)')}</h3><p class="small muted">${tr('Official pages about role certification. They are not training and are not counted as courses. Check the current requirements on these pages before you apply.','Pagine ufficiali sulla certificazione dei ruoli. Non sono formazione e non sono contate come corsi. Prima di candidarti controlla i requisiti aggiornati su queste pagine.')}</p><ul class="certs">${bodies.map(certLi).join('')}</ul>`) : '')
    + (accr.length ? folded(tr('Accreditation body','Ente di accreditamento'), `<h3>${tr('Accreditation body','Ente di accreditamento')}</h3><p class="small muted">${tr('Accredia checks and accredits the certification bodies above. It does not certify people; use its database to confirm that a body is accredited.','Accredia controlla e accredita gli enti di certificazione qui sopra. Non certifica le persone; usa la sua banca dati per verificare che un ente sia accreditato.')}</p><ul class="certs">${accr.map(certLi).join('')}</ul>`) : '');
}

// Free YouTube videos: links only, no embedded player. Order: step of the plan, official channel, language of the page, newest, title.
// length, published, teaches (with it.teaches) and stats ([views, likes] on the checked date) are there only when the video’s page was read.
let vfilter = 'plan';
function renderVideos(){
  const all = DATA.videos || [];
  const names = Object.fromEntries(DATA.topics.map(t => [t.id, t.topic]));
  let plan = {};
  try { const st = state(), by = Object.fromEntries(scored(st.target).map(t => [t.id, t])), order = roadHere(st) ? ROAD.ids.filter(id => by[id]) : planIds(scored(st.target), st); phasesOf(order).forEach((p, i) => p.forEach(id => { plan[id] = {phase: i + 1, t: by[id], n: order.indexOf(id) + 1}; })); } catch(e) {}
  const sc = (() => { try { return Object.fromEntries(scored(state().target).map(t => [t.id, t])); } catch(e) { return {}; } })();
  const inPlanV = v => v.topics.some(id => plan[id]);
  const fit = v => vfilter === 'all' || (vfilter === 'plan' ? inPlanV(v) : vfilter === 'official' ? v.official : v.lang === 'IT');
  const n = k => k === 'all' ? all.length : k === 'plan' ? all.filter(inPlanV).length : k === 'official' ? all.filter(v => v.official).length : all.filter(v => v.lang === 'IT').length;
  const opts = [['plan',tr('For your plan','Per il tuo piano')],['all',tr('All videos','Tutti i video')],['official',tr('Official channels','Canali ufficiali')],['it',tr('In Italian','In italiano')]];
  $('#vfilters').innerHTML = opts.map(([k,l]) => `<button type="button" data-f="${k}" aria-pressed="${vfilter===k}">${esc(l)} (${n(k)})</button>`).join('');
  $('#vplanNote').textContent = vfilter === 'plan' ? tr('The steps of your plan, in order.','I passi del tuo piano, in ordine.') : '';
  const langL = l => l === 'EN' ? tr('English','Inglese') : l === 'IT' ? tr('Italian','Italiano') : tr('Language not stated','Lingua non indicata');
  const ids = Object.keys(plan).sort((a, b) => plan[a].n - plan[b].n), stepOf = v => Math.min(...v.topics.map(id => plan[id] ? plan[id].n : 99));
  const list = all.filter(fit).sort((a,b) => (stepOf(a) - stepOf(b)) || (b.official - a.official) || ((b.lang === LANG.toUpperCase()) - (a.lang === LANG.toUpperCase())) || (b.published || '').localeCompare(a.published || '') || a.title.localeCompare(b.title));
  const ytq = id => (DATA.ytSearch && DATA.ytSearch[id]) || {q: names[id] || id, lang: 'EN'};
  const yurl = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  const ylink = id => { const s = ytq(id); return `<a class="ysl" href="${esc(yurl(s.q))}" target="_blank" rel="noopener">${ic('ext')}<span><b>${esc(names[id] || id)}</b> <span class="muted">· “${esc(s.q)}”${s.lang === 'IT' ? ' · ' + tr('in Italian','in italiano') : ''}</span><span class="sr">${tr(' (YouTube search, opens in a new tab)',' (ricerca su YouTube, si apre in una nuova scheda)')}</span></span></a>`; };
  const vcard = v => {
    const inPlan = v.topics.map(id => plan[id]).filter(Boolean).sort((a,b) => a.phase - b.phase)[0];
    const main = inPlan ? inPlan.t : v.topics.map(id => sc[id]).filter(Boolean).sort((a,b) => b.score - a.score)[0];
    const url = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
    const allFits = v.topics.map(id => { const t = sc[id]; return t ? `${esc(t.topic)} <span class="muted">(${esc(VL(t.v))})</span>` : esc(names[id] || id); }).join('; ');
    return `
    <article class="ccard" aria-label="${esc(v.title)}">
      ${inPlan ? `<span class="inplan">${ic('fit')}${tr('In your roadmap: phase','Nella tua roadmap: fase')} ${inPlan.phase}</span>` : ''}
      <a class="cname" href="${esc(url)}" target="_blank" rel="noopener">${esc(v.title)}<span class="sr">${tr(' (YouTube, opens in a new tab)',' (YouTube, si apre in una nuova scheda)')}</span></a>
      <span class="prov">${esc(v.channel)}</span>
      <ul class="cfacts">
        <li>${v.official ? `<span class="vchip">${ic('std')}${tr('Official channel','Canale ufficiale')}</span>` : `<span class="small">${tr('Industry channel','Canale del settore')}</span>`}</li>
        <li>${ic('globe')}${esc(langL(v.lang))}</li>
        ${v.length ? `<li>${ic('play')}${esc(v.length)}</li>` : ''}
        ${v.published ? `<li>${ic('cal')}${esc(v.published.slice(0, 4))}</li>` : ''}
      </ul>
      ${v.teaches ? `<p class="small" style="margin:0">${esc(LANG === 'it' ? v.it.teaches : v.teaches)}</p>` : ''}
      ${main ? `<p class="cfit">${ic('fit')}<span><b>${tr('Supports:','Utile per:')}</b> ${esc(main.topic)} <span class="muted">(${esc(VL(main.v))})</span>${v.topics.length > 1 ? ` <span class="muted">${tr('+ ' + (v.topics.length - 1) + ' more','+ altre ' + (v.topics.length - 1))}</span>` : ''}</span></p>` : ''}
      <div class="cact"><a href="${esc(url)}" target="_blank" rel="noopener">${ic('play')}${tr('Watch on YouTube','Guarda su YouTube')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a></div>
      <details class="cdet"><summary>${tr('More details','Più dettagli')}</summary>
        ${v.note ? `<p>${esc(itOf(v, 'note'))}</p>` : ''}
        <p><b>${tr('All supported skills:','Tutte le competenze collegate:')}</b> ${allFits}</p>
        <p class="muted">${tr('Title and channel checked via YouTube oEmbed on','Titolo e canale controllati tramite oEmbed di YouTube il')} ${esc(fmtDate(v.checked))}. ${v.stats ? tr(`${v.stats[0].toLocaleString('en')} views and ${v.stats[1].toLocaleString('en')} likes on that day.`,`${v.stats[0].toLocaleString('de')} visualizzazioni e ${v.stats[1].toLocaleString('de')} “mi piace” in quella data.`) : tr('Views and likes: not verified.','Visualizzazioni e “mi piace”: non verificati.')}</p>
      </details>
    </article>`; };
  // for the plan: every step in order; a step without a checked video gets YouTube's own search
  const vgroup = id => { const own = list.filter(v => stepOf(v) === plan[id].n), also = own.length ? null : list.find(v => v.topics.includes(id));
    return `<section class="cgroup" aria-labelledby="vg-${esc(id)}"><h3 id="vg-${esc(id)}">${plan[id].n}. ${esc(plan[id].t.topic)}</h3>${own.length ? `<div class="clist">${own.map(vcard).join('')}</div>` : also ? `<p class="csame">${tr(`The video for step ${stepOf(also)} covers this one too.`,`Il video del passo ${stepOf(also)} vale anche per questo.`)}</p>` : `<p class="csame">${tr('No checked video yet.','Nessun video verificato per ora.')} <a href="${esc(yurl(ytq(id).q))}" target="_blank" rel="noopener">${tr('Search on YouTube','Cerca su YouTube')}<span class="sr">: ${esc(plan[id].t.topic)}${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>.</p>`}</section>`; };
  $('#videoList').classList.toggle('byskill', vfilter === 'plan');
  $('#videoList').innerHTML = vfilter === 'plan' && ids.length ? ids.map(vgroup).join('') : list.length ? list.map(vcard).join('') : `<p class="muted">${vfilter === 'plan' ? tr('No optional video for the skills in your roadmap yet. Choose "All videos" to see the others.','Ancora nessun video facoltativo per le competenze della tua roadmap. Scegli "Tutti i video" per vedere gli altri.') : tr('No video matches this filter yet.','Nessun video corrisponde ancora a questo filtro.')}</p>`;

  // "Search more": plain links to YouTube's own search results (nothing loads from YouTube here)
  const inOrder = Object.values(plan).sort((a,b) => a.n - b.n).map(p => p.t.id);
  const otherIds = DATA.topics.filter(t => visible(t, stNow())).map(t => t.id).filter(id => !inOrder.includes(id)).sort((a,b) => (names[a] || a).localeCompare(names[b] || b));
  $('#ysearch').innerHTML = `
    <h3>${ic('play')}${tr('Search more on YouTube','Cerca altro su YouTube')}</h3>
    <p class="small muted">${tr('These links open YouTube’s own search results in a new tab. The results are ranked by YouTube, not checked by this site.','Questi link aprono i risultati di ricerca di YouTube in una nuova scheda. I risultati sono ordinati da YouTube e non sono controllati da questo sito.')}</p>
    <form class="ysform" action="https://www.youtube.com/results" method="get" target="_blank" rel="noopener" role="search">
      <label for="yq">${tr('Search YouTube for','Cerca su YouTube')}</label>
      <div><input id="yq" name="search_query" type="search" required placeholder="${tr('e.g. IFC property sets tutorial','es. IFC property set tutorial')}" autocomplete="off"><button type="submit" class="btn">${tr('Search','Cerca')}<span class="sr">${tr(' (opens YouTube in a new tab)',' (apre YouTube in una nuova scheda)')}</span></button></div>
    </form>
    ${inOrder.length ? `<p class="small"><b>${tr('Skills in your roadmap','Competenze della tua roadmap')}</b></p><div class="yslist">${inOrder.map(ylink).join('')}</div>` : ''}
    <details class="cdet"><summary>${tr('All other skills','Tutte le altre competenze')} (${otherIds.length})</summary><div class="yslist">${otherIds.map(ylink).join('')}</div></details>`;
}

// Keep the current sub-tab visible when the sub-tab bar scrolls sideways (narrow screens)
function revealSub(){
  document.querySelectorAll('.view:not([hidden]) .sub').forEach(bar => { const cur = bar.querySelector('a[aria-current]'); if (!cur || bar.scrollWidth <= bar.clientWidth) return;
    const c = cur.getBoundingClientRect(), r = bar.getBoundingClientRect(); if (c.right > r.right) bar.scrollLeft += c.right - r.right + 16; else if (c.left < r.left) bar.scrollLeft -= r.left - c.left + 16; });
}

// Italy now: dated, sourced items. Jobs are samples, never statistics.
function renderItaly(){
  const n = DATA.italyNow; if (!n) return;
  const names = Object.fromEntries(DATA.topics.map(t => [t.id, t.topic]));
  const groups = [['rule','std',tr('Rules, tenders and courts','Norme, gare e sentenze')],['job','user',tr('Job demand (samples)','Domanda di lavoro (campioni)')],['event','cal',tr('Upcoming events','Prossimi eventi')]];
  // the skill of the visitor's plan that the news is about
  const plan = new Map(scored(state().target).filter(t => t.inPath).map(t => [t.id, t.topic])), inPlan = i => plan.get((i.topics || []).find(id => plan.has(id))) || '';
  const dd = it => fmtDate(it.date) + (it.end ? ' – ' + fmtDate(it.end) : '');
  $('#itChecked').textContent = tr(`Last checked: ${fmtDate(n.checked)}.`, `Ultimo controllo: ${fmtDate(n.checked)}.`);
  $('#italyNow').innerHTML = '<div class="inow">' + groups.map(([k,icn,label]) => {
    const items = n.items.filter(i => i.kind === k).sort((a,b) => k === 'event' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
    if (!items.length) return '';
    return `<h3>${ic(icn)}${esc(label)}</h3><div class="ilist">${items.map(i => `
      <details class="prob"><summary><span class="pq">${esc(itOf(i, 'title'))}</span><span class="small muted">${esc(dd(i))} · ${esc(itOf(i, 'status'))}${inPlan(i) ? ` · <b>${tr('in your plan: ','nel tuo piano: ')}${esc(inPlan(i))}</b>` : ''}</span></summary><div class="pbody">
        <p>${esc(itOf(i, 'text'))}</p>
        <p class="iwhy"><b>${tr('Why it matters:','Perché conta:')}</b> ${esc(itOf(i, 'why'))}</p>
        ${i.note ? `<p class="small muted"><b>${tr('Not verified:','Non verificato:')}</b> ${esc(itOf(i, 'note'))}</p>` : ''}
        ${(i.topics || []).length ? `<div class="itags" aria-label="${tr('Related skills','Competenze collegate')}">${i.topics.map(id => `<a href="#ref/topics" data-id="${esc(id)}">${esc(names[id] || id)}</a>`).join('')}</div>` : ''}
        <p class="isrc">${tr('Source:','Fonte:')} ${i.sources.map(([l,u]) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(l)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>`).join(' · ')}</p>
      </div></details>`).join('')}</div>`;
  }).join('') + (n.items.some(i => i.kind === 'event') ? '' : '') + '</div>';
}
$('#italyNow').addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (a) { e.preventDefault(); openTopic(a.dataset.id); } });

// Saved skills and courses: kept only in this browser (localStorage); a list can be moved with a link
const ckey = c => { let h = 5381; for (const ch of c.url) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0; return h.toString(36); };
let SAVED = {skills:[], courses:[]};
try { const x = JSON.parse(localStorage.getItem('aecSaved') || '{}'); SAVED = {skills: Array.isArray(x.skills) ? x.skills : [], courses: Array.isArray(x.courses) ? x.courses : []}; } catch(e) {}
const isSaved = (kind, id) => SAVED[kind].includes(id);
function storeSaved(){ try { localStorage.setItem('aecSaved', JSON.stringify(SAVED)); return true; } catch(e) { return false; } }
// A short sign at the bottom of the page after every tick and every ☆ Save: what happened and where to find it
let toastT = 0;
function toast(text, link, warn){
  const t = $('#toast'); if (!t) return;
  t.innerHTML = `<span>${ic(warn ? 'info' : 'fit')}${esc(text)}</span>${link ? `<a href="${link[0]}">${esc(link[1])}</a>` : ''}`;
  clearTimeout(toastT); toastT = setTimeout(() => { t.innerHTML = ''; }, 6000);
}
const cannotSave = () => tr('Your browser blocks saving here (private mode?).','Il browser qui non permette di salvare (modalità privata?).');
function toggleSaved(kind, id){
  SAVED[kind] = isSaved(kind, id) ? SAVED[kind].filter(x => x !== id) : SAVED[kind].concat(id);
  const ok = storeSaved();
  document.querySelectorAll(`.savebtn[data-kind="${kind}"][data-sid="${CSS.escape(id)}"]`).forEach(b => setSaveBtn(b, isSaved(kind, id)));
  renderSaved();
  toast(...(!ok ? [cannotSave() + ' ' + tr('The list will be lost when you close the page.','La lista andrà persa alla chiusura della pagina.'), null, true] : isSaved(kind, id) ? [tr('Saved in this browser.','Salvato in questo browser.'), ['#plan/saved', tr('See my saved list','Vedi la lista dei salvati')]] : [tr('Removed from your saved list.','Tolto dalla lista dei salvati.')]));
}
function setSaveBtn(b, on){ b.setAttribute('aria-pressed', on); b.innerHTML = ic('star') + (on ? tr('Saved','Salvato') : tr('Save','Salva')); }
const saveBtn = (kind, id) => `<button type="button" class="savebtn" data-kind="${kind}" data-sid="${esc(id)}" aria-pressed="${isSaved(kind, id)}">${ic('star')}${isSaved(kind, id) ? tr('Saved','Salvato') : tr('Save','Salva')}</button>`;
document.addEventListener('click', e => { const b = e.target.closest('.savebtn[data-kind]'); if (b) { e.preventDefault(); e.stopPropagation(); toggleSaved(b.dataset.kind, b.dataset.sid); } }, true);
const siteBase = () => location.origin + location.pathname;
const listLink = (sk, co) => siteBase() + '#plan/saved?s=' + sk.map(encodeURIComponent).join(',') + '&c=' + co.map(encodeURIComponent).join(',');
const skillLink = id => siteBase() + '#skill/' + encodeURIComponent(id);
async function copyText(t, okMsg){
  const m = $('#savedMsg') || $('#rcMsg');
  try { await navigator.clipboard.writeText(t); return okMsg; } catch(e) { return tr('Copy failed. Select and copy this link: ','Copia non riuscita. Seleziona e copia questo link: ') + t; }
}
function savedText(){
  const sc = Object.fromEntries(scored(state().target).map(t => [t.id, t]));
  const sk = SAVED.skills.map(id => sc[id]).filter(Boolean), co = (DATA.courses || []).filter(c => SAVED.courses.includes(ckey(c)));
  return [tr('My saved list – Bivio BIM','La mia lista salvata – Bivio BIM'), '',
    sk.length ? tr('Skills:','Competenze:') : '', ...sk.map(t => `- ${t.topic} (${VL(t.v)}). ${tr('Next step:','Prossimo passo:')} ${nextL(t, 'next')} ${skillLink(t.id)}`),
    co.length ? '' : '', co.length ? tr('Courses:','Corsi:') : '', ...co.map(c => `- ${c.name} (${c.provider}) ${c.url}`),
    '', tr('Open this list on another device: ','Apri questa lista su un altro dispositivo: ') + listLink(SAVED.skills, SAVED.courses)].filter((x,i,a) => !(x === '' && a[i-1] === '')).join('\n');
}
function renderSaved(){
  const n = SAVED.skills.length + SAVED.courses.length;
  if (!$('#savedList')) return;
  const sc = Object.fromEntries(scored(state().target).map(t => [t.id, t]));
  const sk = SAVED.skills.map(id => sc[id]).filter(Boolean), co = (DATA.courses || []).map((c,i) => [c,i]).filter(([c]) => SAVED.courses.includes(ckey(c)));
  $('#savedActions').innerHTML = n ? `<button type="button" class="savebtn ghost" data-act="copy">${ic('link')}${tr('Copy link to my list','Copia il link alla lista')}</button><a class="savebtn ghost" href="mailto:?subject=${encodeURIComponent(tr('My saved list – Bivio BIM','La mia lista salvata – Bivio BIM'))}&body=${encodeURIComponent(savedText())}">${ic('mail')}${tr('Email to myself','Invia a me via email')}</a><button type="button" class="savebtn ghost" data-act="dl">${ic('down')}${tr('Download as text','Scarica come testo')}</button>` : '';
  $('#savedList').innerHTML = n ? `
    ${sk.length ? `<h3>${tr('Skills','Competenze')} (${sk.length})</h3><div class="slist">${sk.map(t => `<article class="sitem"><div><span class="pill${t.v === 'Ignore' ? ' dark' : ''}" style="--c:${colorOf(t.v)}">${ic(VICON[t.v])}${esc(VL(t.v))}</span><h4>${esc(t.topic)}</h4><p><b>${tr('Next step:','Prossimo passo:')}</b> ${esc(nextL(t, 'next'))}</p></div><div class="sbtns"><a href="#skill/${esc(t.id)}">${tr('Open card','Apri la scheda')}</a>${saveBtn('skills', t.id)}</div></article>`).join('')}</div>` : ''}
    ${co.length ? `<h3>${tr('Courses','Corsi')} (${co.length})</h3><div class="slist">${co.map(([c,i]) => `<article class="sitem"><div><h4><a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a></h4><p class="muted">${esc(c.provider)}</p></div><div class="sbtns"><a href="#${courseHash(c)}" data-course="${i}">${tr('See in courses','Vedi nei corsi')}</a>${saveBtn('courses', ckey(c))}</div></article>`).join('')}</div>` : ''}`
    : `<div class="rbox next"><h3>${tr('Your saved list is empty','La tua lista è vuota')}</h3><ol class="how"><li>${tr('Open a course or a skill you like.','Apri un corso o una competenza che ti interessa.')}</li><li>${tr('Tap','Tocca')} <b class="howstar">${ic('star')}${tr('Save','Salva')}</b>.</li><li>${tr('Find it here the next time you visit.','La ritrovi qui alla prossima visita.')}</li></ol><p class="sactions"><a class="btn" href="#plan/courses">${tr('Go to the courses','Vai ai corsi')}</a></p></div>`;
  // a shared list arriving by link: show it and let the visitor choose to add it
  const q = new URLSearchParams((location.hash.split('?')[1]) || '');
  const inS = (q.get('s') || '').split(',').filter(id => sc[id]), inC = (q.get('c') || '').split(',').filter(k => (DATA.courses || []).some(c => ckey(c) === k));
  const newS = inS.filter(id => !isSaved('skills', id)), newC = inC.filter(k => !isSaved('courses', k));
  $('#savedImport').innerHTML = (location.hash.includes('?') && (newS.length || newC.length)) ? `<div class="simport"><p>${tr(`This link contains ${newS.length} ${newS.length === 1 ? 'skill' : 'skills'} and ${newC.length} ${newC.length === 1 ? 'course' : 'courses'} that are not in this browser’s list.`, `Questo link contiene ${newS.length} competenze e ${newC.length} corsi che non sono nella lista di questo browser.`)}</p><p class="small">${newS.map(id => esc(sc[id].topic)).concat(newC.map(k => esc((DATA.courses.find(c => ckey(c) === k) || {}).name))).join(' · ')}</p><div><button type="button" class="savebtn" data-act="import">${ic('star')}${tr('Add them to my list','Aggiungili alla mia lista')}</button></div></div>` : '';
}
$('#savedActions') && document.querySelector('[data-sub=saved]').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const m = $('#savedMsg');
  if (b.dataset.act === 'copy') m.textContent = await copyText(listLink(SAVED.skills, SAVED.courses), tr('Link copied. Open it on another device to see the same list.','Link copiato. Aprilo su un altro dispositivo per vedere la stessa lista.'));
  if (b.dataset.act === 'dl') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([savedText()], {type:'text/plain'})); a.download = 'bivio-bim-saved.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); m.textContent = tr('Download started.','Download avviato.'); }
  if (b.dataset.act === 'import') { const q = new URLSearchParams(location.hash.split('?')[1] || ''); const sc = new Set(DATA.topics.map(t => t.id)); (q.get('s') || '').split(',').filter(id => sc.has(id) && !isSaved('skills', id)).forEach(id => SAVED.skills.push(id)); (q.get('c') || '').split(',').filter(k => (DATA.courses || []).some(c => ckey(c) === k) && !isSaved('courses', k)).forEach(k => SAVED.courses.push(k)); storeSaved(); history.replaceState(null, '', '#plan/saved'); renderSaved(); m.textContent = tr('Added to your list in this browser.','Aggiunti alla tua lista in questo browser.'); }
});

// The to-do list (called road in the code and in the stored data): the plan a visitor saved, with one tick per skill. Kept only in this browser (localStorage);
// a private link carries it to another device. It keeps its own six skills, so a review of the site never changes it without asking.
// steps: 0 = not started, 1 = learned, 2 = practised, 3 = passed the test. seen: the newer plan the visitor chose not to take.
// sent: what the last copied or emailed link holds, so the page can say when it is out of date.
const LEVELS = ['junior','mid','senior'], GOALS = ['start','grow','next','cert','data'];
let ROAD = null, roadOpen = null, roadSaves = true, roadMsg = '';
// Checks a road from the browser or from a link: only known values and skills that exist on the site
function cleanRoad(r){
  if (!r || !Object.hasOwn(ROLES, r.role) || !LEVELS.includes(r.level) || !GOALS.includes(r.goal) || !Array.isArray(r.ids)) return null;
  const ok = id => DATA.topics.some(t => t.id === id && visible(t, r)), steps = {};
  const ids = [...new Set(r.ids)].filter(ok).slice(0, 6); if (!ids.length) return null;
  for (const t of DATA.topics){ const n = Number(Object.hasOwn(r.steps || {}, t.id) ? r.steps[t.id] : 0); if ([1,2,3].includes(n)) steps[t.id] = n; }
  return {role: r.role, level: r.level, goal: goalOf(r.role, r.goal, r.level), sys: (SYS_OF[r.role] || []).includes(r.sys) ? r.sys : 'all', ids, steps, seen: typeof r.seen === 'string' ? r.seen : '', sent: typeof r.sent === 'string' ? r.sent : ''};
}
function loadRoad(){ try { ROAD = cleanRoad(JSON.parse(localStorage.getItem('aecRoad') || 'null')); } catch(e) { ROAD = null; } }
function storeRoad(){ try { ROAD ? localStorage.setItem('aecRoad', JSON.stringify(ROAD)) : localStorage.removeItem('aecRoad'); roadSaves = true; } catch(e) { roadSaves = false; } }
const stepOf = id => (ROAD && ROAD.steps[id]) || 0;
const onRoad = id => !!ROAD && ROAD.ids.includes(id);
const roadHere = st => !!ROAD && ['role','level','goal'].every(k => ROAD[k] === st[k]) && (!SYS_OF[st.role] || ROAD.sys === st.sys);
function asRoad(fn){ const before = AS; AS = ROAD; try { return fn(); } finally { AS = before; } }
const roadScored = () => Object.fromEntries(scored(state().target).map(t => [t.id, t]));
const planIds = (list, st) => roadmap(list, st).flatMap(p => [p.m, p.s]).filter(Boolean).map(t => t.id);
const planKey = ids => [...ids].sort().join(',');
const phasesOf = ids => [0, 2, 4].map(i => ids.slice(i, i + 2)).filter(x => x.length);
const roadPhases = () => phasesOf(ROAD.ids);
const phaseDone = ids => ids.every(id => stepOf(id) === 3);
const nextStep = () => ROAD.ids.find(id => stepOf(id) < 3) || null; // the first skill that is not done yet
// Lists from before 26 Dec 2026 can hold skills with 1 or 2 of the old three steps: they count as started, and their steps are kept
const stepsL = id => stepOf(id) === 3 ? tr('done','fatta') : stepOf(id) ? tr('started','iniziata') : tr('to do','da fare');
const roadCount = () => { const d = ROAD.ids.filter(id => stepOf(id) === 3).length, all = ROAD.ids.length; return tr(`${d} of ${all} skills done`, `${d} ${d === 1 ? 'competenza fatta' : 'competenze fatte'} su ${all}`); };
// The plan that the site gives today for the profile of the saved list
const roadPlan = () => asRoad(() => { const st = state(); return planIds(scored(st.target), st); });
const planChanged = plan => plan.length > 0 && planKey(plan) !== planKey(ROAD.ids) && ROAD.seen !== planKey(plan);
// "I already know this": the skill leaves the plan. On a saved list the others move up and the next skill of the plan comes in at the end;
// what is ticked or started stays. Putting a skill back does the opposite. Returns the skills that came in
function setKnown(id, force){
  if (!ROAD) { toggleKnown(id); return []; }
  const pending = planChanged(roadPlan()), was = ROAD.ids; toggleKnown(id);
  const known = knownSet(), plan = roadPlan(); let ids = was.filter(x => stepOf(x) === 3 || !known.has(x));
  if (!known.has(id) && !ids.includes(id) && (force || plan.includes(id))) {
    ids.splice(Math.max(0, plan.indexOf(id)), 0, id);
    if (ids.length > 6) { const free = ids.filter(x => x !== id && !stepOf(x)), out = free.filter(x => !plan.includes(x)).pop() || free.pop() || id; ids = ids.filter(x => x !== out); }
  }
  for (const x of plan) if (ids.length < 6 && !ids.includes(x)) ids.push(x);
  if (planKey(ids) === planKey(plan) && !ids.some(stepOf)) ids = plan;
  ROAD.ids = ids; if (!pending) ROAD.seen = planKey(plan);
  storeRoad(); return ids.filter(x => !was.includes(x));
}
function profileL(p){
  const o = (id, v, x) => (LANG === 'it' ? IT_STATIC : EN_STATIC)[`${id} option[value=${v}]`] || x;
  const LV = o('#level', p.level, {junior:'Junior (0–2 yrs)', mid:'Mid (3–6 yrs)', senior:'Senior (7+ yrs)'}[p.level]);
  const G = o('#goal', p.goal, {start:'Start working in BIM', grow:'Get stronger in my current role', next:'Move to the next role', cert:'Get a UNI 11337 role certification', data:'Move toward BIM data and automation'}[p.goal]);
  return [RL(p.role), LV, G].concat(p.role === 'mod-mep' && MEP_SYS[p.sys] ? tr(...MEP_SYS[p.sys].l) : p.role === 'spec' && SPEC_DISC_L[p.sys] ? tr(...SPEC_DISC_L[p.sys]) : []).join(' · ');
}
// The link holds the profile, the skills and their steps, and the saved list; nothing about the person. It is behind the "#", so the browser never sends it to the server.
function roadLink(){
  const code = ids => ids.map(id => id + '.' + stepOf(id)).join(','), more = Object.keys(ROAD.steps).filter(id => !ROAD.ids.includes(id)), known = [...knownSet()];
  return siteBase() + '#plan/road?r=' + [ROAD.role, ROAD.level, ROAD.goal, ROAD.sys].join('.') + '&s=' + code(ROAD.ids) + (more.length ? '&x=' + code(more) : '') + (known.length ? '&k=' + known.map(encodeURIComponent).join(',') : '')
    + (SAVED.skills.length ? '&f=' + SAVED.skills.map(encodeURIComponent).join(',') : '') + (SAVED.courses.length ? '&c=' + SAVED.courses.map(encodeURIComponent).join(',') : '');
}
function readRoadLink(hash){
  const [path, query] = hash.split('?'); if (path !== '#plan/road' || !query) return null;
  const q = new URLSearchParams(query), [role, level, goal, sys] = (q.get('r') || '').split('.');
  const pairs = k => (q.get(k) || '').split(',').filter(Boolean).map(x => x.split('.'));
  const road = cleanRoad({role, level, goal, sys, ids: pairs('s').map(x => x[0]), steps: Object.fromEntries(pairs('s').concat(pairs('x')))});
  const all = k => (q.get(k) || '').split(',').filter(Boolean);
  return road && {road, saved: {skills: all('f').filter(id => DATA.topics.some(t => t.id === id)), courses: all('c').filter(k => (DATA.courses || []).some(c => ckey(c) === k))}, known: (q.get('k') || '').split(',').filter(id => DATA.topics.some(t => t.id === id) && !road.ids.includes(id))};
}
const sameRoad = (a, b) => ['role','level','goal','sys'].every(k => a[k] === b[k]) && a.ids.join() === b.ids.join() && DATA.topics.every(t => (a.steps[t.id] || 0) === (b.steps[t.id] || 0));
// Puts the road's role, level, goal and system in the form of the start page
function showProfile(p){ $('#role').value = p.role; $('#level').value = p.level; syncGoals(); $('#goal').value = p.goal; $('#sys').value = p.sys; radarSel = null; save(); }
// saved items that come with a road are added to the list of this browser, nothing is removed
function addSaved(x){ let n = 0; ['skills','courses'].forEach(k => new Set(x[k]).forEach(id => { if (!isSaved(k, id)) { SAVED[k].push(id); n++; } })); if (n) storeSaved(); }
function takeLink(x){
  addSaved(x.saved);
  ROAD = x.road; roadOpen = null; storeRoad();
  if (x.known.length) { try { localStorage.setItem('aecKnown', JSON.stringify([...new Set([...knownSet(), ...x.known])])); } catch(e) {} }
  showProfile(ROAD); history.replaceState(null, '', '#mine');
  roadMsg = tr('Your list is now in this browser. Continue where you stopped.','La tua lista ora è in questo browser. Continua da dove eri.');
}
// A road that arrives by link: used at once when this browser has none, otherwise the visitor chooses
function openRoadLink(){
  const x = readRoadLink(location.hash); if (!x) return;
  if (!ROAD) takeLink(x); else if (sameRoad(x.road, ROAD)) { addSaved(x.saved); history.replaceState(null, '', '#mine'); }
}
function startRoad(){
  const st = state(), ids = planIds(scored(st.target), st); if (!ids.length) return false;
  // steps already ticked stay, also for skills that are not in the new plan
  ROAD = {role: st.role, level: st.level, goal: st.goal, sys: st.sys, ids, steps: ROAD ? ROAD.steps : {}, seen: '', sent: ROAD ? ROAD.sent : ''}; roadOpen = null; storeRoad(); CHOSE = true; return true;
}
// Exam preparation (examPrep in radar.json) is for the UNI 11337 goal only, and only when the visitor can probably take the exam:
// a junior aims at the BIM Specialist exam first, so junior coordinators and managers do not get it. For other juniors it stays in the list,
// but it is never the first course: it is for people who already know BIM
const examOk = st => st.goal === 'cert' && !(st.level === 'junior' && CERT_REQ[st.role] && st.role !== 'spec');
// What to start with. First an exam preparation course, when it fits; then the item marked startFor for this skill in radar.json
// (a course, or a free guide when no course fits better); then the first free course, otherwise the first of the list.
// Courses that need another skill first (notFirst) are chosen only when there is no other.
// Seniors do not start from an entry-level course when there is something else (startForSenior marks a better start).
const isIntro = c => !!c.juniorStart || /^(Entry|Basics|Level 1)/.test(c.level || '');
const bestCourse = (id, st) => {
  const senior = st.level === 'senior', all = coursesFor(id, st), exam = all.find(c => c.examPrep); if (exam && examOk(st) && st.level !== 'junior') return exam;
  const cs0 = all.filter(c => !c.examPrep), items = cs0.concat(guidesFor(id)), marked = k => items.find(c => (c[k] || []).includes(id)), mark = (senior && marked('startForSenior')) || (st.level === 'mid' && marked('startForMid')) || marked('startFor'); if (mark) return mark;
  const easy = cs0.filter(c => !c.notFirst), fit = senior ? easy.filter(c => !isIntro(c)) : easy, cs = fit.length ? fit : easy.length ? easy : cs0; return cs.find(c => costKind(c) === 'free') || cs[0]; };
// The other courses for a skill, without the first one; exam preparation only when it fits
const otherCourses = (id, st) => { const b = bestCourse(id, st); return coursesFor(id, st).filter(c => c !== b && (!c.examPrep || examOk(st))); };
// A guide is not in the list of courses, so its link opens the guide itself
const startLink = c => isGuide(c) ? `<a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.name)}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>` : `<a href="#${courseHash(c)}" data-course="${cidx(c)}">${esc(c.name)}</a>`;
// Provider, free or paid and, when it is not the language of the page, the language
const startMeta = c => [esc(splitName(c.provider)[0]), costKind(c) === 'free' ? tr(isGuide(c) ? 'free guide' : 'free', isGuide(c) ? 'guida gratuita' : 'gratuito') : costKind(c) === 'paid' ? tr('paid','a pagamento') : tr('cost not verified','costo non verificato'), c.lang === 'IT' && LANG !== 'it' ? 'in Italian' : c.lang === 'EN' && LANG === 'it' ? 'in inglese' : ''].filter(Boolean).join(', ');
// Advanced Revit has three parts and no course found covers all of them: worksharing gets its own short source
const WORKSHARE = /enabling-worksharing/;
const extra = (id, st) => { const g = id === 'revit' && st.level !== 'junior' && guidesFor(id).find(c => WORKSHARE.test(c.url)); return g ? ` ${tr('For worksharing, add','Per il worksharing, aggiungi')} ${startLink(g)} (${esc(splitName(g.provider)[0])}, ${esc(g.length)}).` : ''; };
// The course to start with, the same as on the first page, and a way to the other courses
function firstLine(id, st){
  const cs = otherCourses(id, st), c = bestCourse(id, st), card = `<a href="#skill/${esc(id)}">${tr('skill card','scheda della competenza')}</a>`, long = COURSES().some(x => x.long && !ended(x) && x.topics.includes(id));
  if (c) return `${tr('Start with','Inizia con')} ${startLink(c)} (${startMeta(c)})${cs.length ? tr(', or choose another course',', oppure scegli un altro corso') : ''}.${extra(id, st)}`;
  return long ? `${tr('Use the sources on the','Usa le fonti nella')} ${card}. ${tr('The <a href="#plan/courses">courses</a> list has only long programmes for this skill.','Nella lista dei <a href="#plan/courses">corsi</a> ci sono solo percorsi lunghi per questa competenza.')}` : `${tr('No checked course yet: use the sources on the','Nessun corso verificato per ora: usa le fonti nella')} ${card}.`;
}
// the first step of a plan also has a button to its course
function firstButton(id, st){
  const c = bestCourse(id, st); if (!c) return '';
  return isGuide(c) ? `<a class="btn cbtn" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${tr('Open the first guide','Apri la prima guida')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a>` : `<a class="btn cbtn" href="#${courseHash(c)}" data-course="${cidx(c)}">${tr('See the first course','Vedi il primo corso')}</a>`;
}
const months = i => `${tr('Months','Mesi')} ${i*3 + 1}–${i*3 + 3}`;
const openIn = (sel, k = 'skill') => new Set([...document.querySelectorAll(`${sel} details[data-${k}][open]`)].map(d => d.dataset[k]));
// My plan: the general plan for the chosen profile, to read and to save. Nothing is ticked here.
// A new plan shows its first step open, so that the visitor sees the course to start with; after that the visitor decides what is open
let planShown = '';
function renderPlan(list, st){
  if (!$('#topList')) return;
  const ids = planIds(list, st), sc = Object.fromEntries(list.map(t => [t.id, t])), here = roadHere(st), planKey = ids.join(), open = planKey === planShown ? openIn('#topList') : new Set(ids.slice(0, 1)); planShown = planKey;
  const row = id => { const t = sc[id];
    return `<li><details data-skill="${esc(id)}"${open.has(id) ? ' open' : ''}><summary><span class="rn">${id === ids[0] && !here ? `<span class="starthere">${tr('Start here','Inizia da qui')}</span>` : ''}${ids.indexOf(id) + 1}. ${esc(t.topic)}<span class="rd">${esc(shortOf(t))}</span></span><span class="chev" aria-hidden="true"></span></summary>
      <p class="fc">${firstLine(id, st)}</p>${id === ids[0] && !here ? firstButton(id, st) : ''}<p class="mk"><b>${tr('Then make:','Poi realizza:')}</b> ${esc(outputFor(t))}.</p><details class="crank why"><summary>${tr('What it is, and why it is in your plan','Cos’è, e perché è nel tuo piano')}</summary><p>${tr('What it is:','Cos’è:')} ${esc(defOf(t))}.</p><p>${esc(cap(reasonFor(t, st, list)))} <a href="#skill/${esc(id)}">${tr('Full score','Punteggio completo')}</a></p><p>${testLine(t)}</p></details>${jobLine(id)}</details></li>`; };
  $('#sumTitle').hidden = !isExample();
  $('#sumTitle').innerHTML = isExample() ? `<b>${tr('This is only an example.','Questo è solo un esempio.')}</b> <a href="#start">${tr('Choose your role','Scegli il tuo ruolo')}</a>` : '';
  const hrs = Math.round(planHours(roadmap(list, st)) / 10) * 10;
  $('#sumText').textContent = tr(`${ids.length} skills. Follow the numbers: about ${Math.ceil(hrs / 39)} hours a week for 9 months (rough estimate, ${hrs} hours in all).`, `${ids.length} competenze. Segui i numeri: circa ${Math.ceil(hrs / 39)} ore a settimana per 9 mesi (stima approssimativa, ${hrs} ore in tutto).`) + (st.target === 'mgr' ? mgrAds() : '');
  $('#topList').innerHTML = phasesOf(ids).map((p, i) => `<li class="todo"><span class="rw">${months(i)}</span><ul>${p.map(row).join('')}</ul></li>`).join('');
  $('#tieNote').textContent = '';
  const nk = list.filter(t => t.known).length;
  if (nk) $('#tieNote').insertAdjacentHTML('beforeend', ` ${tr(`${nk} ${nk === 1 ? 'skill' : 'skills'} marked as known.`, nk === 1 ? '1 competenza segnata come già nota.' : `${nk} competenze segnate come già note.`)} <button type="button" class="linkbtn" data-known-reset>${tr('Reset','Azzera')}</button>`);
  const openL = tr('Open my to-do list','Apri la mia lista');
  $('#planSave').innerHTML = !ROAD ? `<h3>${tr('Make it your to-do list','Fanne la tua lista')}</h3>${isExample() ? `<p>${tr('This is an example for a','Questo è un esempio per')} ${esc(RL(st.role))}. <a href="#start"><b>${tr('Choose your role first','Scegli prima il tuo ruolo')}</b></a>.</p>` : ''}<p>${tr('Save the plan and get your own page. Tick what you finish, take out what you already know, and the list updates itself.','Salva il piano e ricevi una pagina tua. Spunta quello che finisci, togli quello che sai già, e la lista si aggiorna da sola.')}</p>${ids.length ? `<button type="button" class="btn" data-road="start">${tr('Save my plan','Salva il mio piano')}</button>` : ''}<p class="small">${tr('No account. It stays in this browser.','Senza account. Resta in questo browser.')}</p>`
    : here ? `<h3>${tr('You saved this plan','Hai salvato questo piano')}</h3><p>${esc(roadCount())}.</p><a class="btn" href="#mine">${openL}</a>`
    : `<h3>${tr('You saved another plan','Hai salvato un altro piano')}</h3><p>${esc(profileL(ROAD))}. ${tr('If you save this one, it takes its place. What you ticked stays.','Se salvi questo, ne prende il posto. Quello che hai spuntato resta.')}</p><button type="button" class="btn" data-road="start">${tr('Save this plan instead','Salva questo piano')}</button><p class="small"><a href="#mine">${openL}</a></p>`;
  // the news comes after the plan or the list, never before it; changed standards open a senior's plan, and follow the list once it is saved
  $(ROAD && here ? '#mineEnd' : '#planNews').append($('#sinceBox')); $(ROAD && here ? '#mineEnd' : '#planTop').append($('#stdBox'));
  $('#planEnd').innerHTML = !ids.length ? '' : ROAD && here ? `<a class="btn" href="#mine">${openL}</a>` : `<button type="button" class="btn" data-road="start">${ROAD ? tr('Save this plan instead','Salva questo piano') : tr('Save my plan','Salva il mio piano')}</button>`;
  document.querySelectorAll('.psub a[data-s=saved]').forEach(a => { a.textContent = ROAD ? tr('Saved plan','Piano salvato') : tr('Save plan','Salva piano'); a.setAttribute('href', ROAD && here ? '#mine' : '#plan/saved'); });
  const tab = $('.tabs a[data-v=plan]'); if (tab) tab.setAttribute('href', ROAD ? '#mine' : '#plan');
}
// The personal to-do list: one tick per skill, by period. How to learn, practise and check a skill is behind a tap
function renderMine(){
  if (!ROAD || !$('#todoList')) return;
  const link = readRoadLink(location.hash), n = nextStep(), plan = roadPlan();
  asRoad(() => {
    const sc = roadScored(), st = state(), ids = ROAD.ids, open = roadOpen || openIn('#todoList');
    const how = t => `<ol class="todohow"><li><b>${tr('Learn.','Studia.')}</b> ${firstLine(t.id, st)}</li><li><b>${tr('Practise.','Fai pratica.')}</b> ${tr('Make','Realizza')} ${esc(outputFor(t))}.</li><li><b>${tr('Check yourself.','Verifica.')}</b> ${tr('Without a video and without help, you can','Senza video e senza aiuto, sai')} ${esc(testFor(t))}. ${tr('Then tick the skill.','Poi spunta la competenza.')}</li></ol>`;
    const gives = t => `<div class="gives"><h4>${tr('What you can use now','Cosa puoi usare adesso')}</h4><dl><dt>${tr('For your CV','Per il CV')}</dt><dd>${esc(cvFor(t))}. <button type="button" class="linkbtn" data-road="cv1" data-id="${esc(t.id)}">${tr('Copy','Copia')}</button></dd><dt>${tr('Work to show','Lavoro da mostrare')}</dt><dd>${esc(outputFor(t).replace(/^./, c => c.toUpperCase()))}.</dd><dt>${tr('Question to practise','Domanda per esercitarti')}</dt><dd>${esc(questionFor(t))} <button type="button" class="linkbtn" data-road="ask" data-id="${esc(t.id)}">${tr('Practise it','Esercitati')}</button></dd></dl></div>`;
    const row = id => { const t = sc[id], done = stepOf(id) === 3;
      return `<li class="todoitem${done ? ' done' : ''}"><input type="checkbox" id="td-${esc(id)}" data-sid="${esc(id)}"${done ? ' checked' : ''}><div><label for="td-${esc(id)}">${esc(t.topic)}<span class="rd">${esc(shortOf(t))}</span></label>
        <details data-skill="${esc(id)}"${open.has(id) ? ' open' : ''}><summary>${done ? tr('What you can use now','Cosa puoi usare adesso') : tr('How to do it','Come si fa')}<span class="sr">: ${esc(t.topic)}</span></summary>${done ? gives(t) : how(t)}</details>${done ? '' : `<button type="button" class="linkbtn" data-road="known" data-id="${esc(id)}">${tr('I already know this','La so già')}<span class="sr">: ${esc(t.topic)}</span></button>`}</div></li>`; };
    $('#mineProfile').innerHTML = `${esc(profileL(ROAD))} · <a href="#start">${tr('Change','Cambia')}</a>`;
    $('#roadBar').innerHTML = `<progress max="${ids.length}" value="${ids.filter(id => stepOf(id) === 3).length}" aria-label="${esc(tr('Progress on your list','Avanzamento della lista'))}"></progress><p class="small rsaved"><b>${esc(roadCount())}</b>${roadSaves ? `<span>${ic('fit')}${tr('Saved in this browser','Salvato in questo browser')} · <button type="button" class="linkbtn" data-road="copy">${tr('Copy my link','Copia il mio link')}</button></span>` : ''}</p>`;
    $('#todoList').innerHTML = roadPhases().map((p, i) => { const d = p.filter(id => stepOf(id) === 3).length;
      return `<li class="${d === p.length ? 'ok' : 'todo'}"><div class="ph"><h3>${months(i)}</h3><span class="small muted">${d === p.length ? tr('done','fatto') : tr(`${d} of ${p.length} done`, `${d} su ${p.length}`)}</span></div><ul>${p.map(row).join('')}</ul></li>`; }).join('');
    const extra = Object.keys(sc).filter(id => stepOf(id) === 3 && !ids.includes(id)), known = Object.keys(sc).filter(id => knownSet().has(id) && !ids.includes(id) && !extra.includes(id));
    $('#mineKnown').innerHTML = (extra.length ? `<p>${tr('Also done:','Fatte anche:')} ${extra.map(id => esc(sc[id].topic)).join('; ')}.</p>` : '')
      + (known.length ? `<p>${tr('You already know:','Sai già:')}</p><ul>${known.map(id => `<li>${esc(sc[id].topic)} · <button type="button" class="linkbtn" data-road="unknown" data-id="${esc(id)}">${tr('Put it back','Rimettila')}<span class="sr">: ${esc(sc[id].topic)}</span></button></li>`).join('')}</ul>` : '');
    // right side: what to do now, then the job search and how to keep the list
    $('#roadNext').innerHTML = n ? `<h3>${tr('Do this now','Fai questo adesso')}</h3><p><b>${esc(sc[n].topic)}</b></p><p>${firstLine(n, st)}</p>`
      : `<h3>${tr('You finished your list','Hai finito la lista')}</h3><p>${tr('Well done. The next plan leaves out the skills you have done.','Complimenti. Il prossimo piano esclude le competenze che hai già fatto.')}</p><button type="button" class="btn" data-road="next">${tr('Build my next plan','Crea il prossimo piano')}</button><p class="small"><a href="#start">${tr('Change my role, level or goal','Cambia ruolo, livello o obiettivo')}</a></p>`;
    // the newsletter is offered once, next to the first step of a started road, until the visitor answers
    const offer = !!ROAD && !!NEWSLETTER[LANG] && !newsAnswered();
    $('#roadNews').hidden = !offer; newsBox();
    $('#roadNews').innerHTML = !offer ? '' : `<h3>${tr('Get an email when something in BIM changes','Ricevi un’email quando cambia qualcosa nel BIM')}</h3><p>${tr('Rules, tools and what job ads ask for in Italy. Free, only when there is something new, never more than once every two weeks.','Norme, strumenti e cosa chiedono gli annunci di lavoro in Italia. Gratis, solo quando ci sono novità, mai più di una volta ogni due settimane.')}</p><div class="sactions"><a class="savebtn" data-road="newsyes" href="${esc(NEWSLETTER[LANG])}" target="_blank" rel="noopener">${ic('mail')}${tr('Subscribe','Iscriviti')}<span class="sr">${tr(' (opens in a new tab)',' (si apre in una nuova scheda)')}</span></a><button type="button" class="linkbtn" data-road="newsno">${tr('No, thanks','No, grazie')}</button></div>`;
    const done = ids.filter(id => stepOf(id) === 3).concat(extra), begun = ids.filter(id => stepOf(id) > 0);
    const cvLi = id => `<li>${esc(cvFor(sc[id]))}</li>`;
    $('#roadJobs').innerHTML = `<h3>${tr('For your job search','Per cercare lavoro')}</h3>` + (done.length
      ? `<p>${tr('Lines for your CV, from the skills you finished:','Righe per il CV, dalle competenze che hai finito:')}</p><ul class="cvl">${done.slice(0, 2).map(cvLi).join('')}</ul>${done.length > 2 ? `<details class="crank cvmore"><summary>${tr(`See the other ${done.length - 2}`, done.length === 3 ? 'Vedi l’altra' : `Vedi le altre ${done.length - 2}`)}</summary><ul class="cvl">${done.slice(2).map(cvLi).join('')}</ul></details>` : ''}<div class="sactions"><button type="button" class="savebtn" data-road="cv">${ic('link')}${tr('Copy for my CV','Copia per il CV')}</button><button type="button" class="savebtn ghost" data-road="ask">${ic('user')}${tr('Practise a question','Prova una domanda')}</button></div>
        <p class="small muted">${tr('Keep only what is true for you. If you did it at work, say so instead of “practice project”, without client names or files. This is not a certificate.','Tieni solo ciò che è vero per te. Se l’hai fatto al lavoro, scrivilo al posto di “progetto di esercitazione”, senza nomi o file di clienti. Non è un certificato.')}</p>`
      : `<p>${tr('Each finished skill gives you a line for your CV, a piece of work to show and a question to practise.','Ogni competenza finita ti dà una riga per il CV, un lavoro da mostrare e una domanda per esercitarti.')}</p>${begun.length ? `<div class="sactions"><button type="button" class="savebtn ghost" data-road="ask">${ic('user')}${tr('Practise a question','Prova una domanda')}</button></div>` : ''}`);
    { const ls = linkState(); $('#roadKeep').innerHTML = `<h3>${tr('Continue on another device','Continua su un altro dispositivo')}</h3>
      <p>${tr('Your list is only in this browser. This link opens it anywhere, with your ticks and what you saved.','La tua lista è solo in questo browser. Questo link la apre ovunque, con quello che hai spuntato e i tuoi salvati.')}</p>
      <div class="sactions"><button type="button" class="savebtn" data-road="copy">${ic('link')}${tr('Copy my link','Copia il mio link')}</button><a class="savebtn ghost" data-road="mail" href="mailto:?subject=${encodeURIComponent(tr('My to-do list – Bivio BIM','La mia lista – Bivio BIM'))}&body=${encodeURIComponent(tr('My to-do list: ','La mia lista: ') + roadLink())}">${ic('mail')}${tr('Email it to myself','Invialo a me via email')}</a></div>
      <p class="small lstate ${ls}">${ic(ls === 'ok' ? 'fit' : 'info')}<span>${{none: tr('You have not kept your link yet.','Non hai ancora conservato il link.'), ok: tr('Your link is up to date.','Il tuo link è aggiornato.'), old: tr('Something changed since your last link. Copy a new one.','Qualcosa è cambiato dopo il tuo ultimo link. Copiane uno nuovo.')}[ls]}</span></p>
      <details class="crank"><summary>${tr('When can I lose my list?','Quando posso perdere la lista?')}</summary><p>${tr('If you clear the browser’s data. Safari can also delete it after 7 days of use without a visit here. Your link brings it back.','Se cancelli i dati del browser. Anche Safari può eliminarla dopo 7 giorni di utilizzo senza una visita qui. Il link la recupera.')}</p><p><button type="button" class="linkbtn" data-road="delete">${tr('Delete my list','Elimina la mia lista')}</button></p></details>
      ${NEWSLETTER[LANG] && !offer ? `<p class="small muted">${tr('Between visits, the <button type="button" class="linkbtn" data-road="news">newsletter</button> tells you what changed.','Tra una visita e l’altra, la <button type="button" class="linkbtn" data-road="news">newsletter</button> ti dice cosa è cambiato.')}</p>` : ''}`; }
  });
  roadOpen = null;
  // one note at a time: a list that arrived by link, or a newer plan after a review
  const box = (text, btns) => `<div class="simport"><p>${text}</p><div class="sactions">${btns.map(([act, l, main]) => `<button type="button" class="savebtn${main ? '' : ' ghost'}" data-road="${act}">${esc(l)}</button>`).join('')}</div></div>`;
  let note = '';
  if (link && !sameRoad(link.road, ROAD)){
    const sum = r => { const d = r.ids.filter(id => r.steps[id] === 3).length; return tr(`${d} of ${r.ids.length} done`, `${d} su ${r.ids.length}`); };
    note = box(`<b>${tr('This link holds another list.','Questo link contiene un’altra lista.')}</b> ${tr('In the link:','Nel link:')} ${esc(profileL(link.road))}, ${sum(link.road)}. ${tr('In this browser:','In questo browser:')} ${esc(profileL(ROAD))}, ${sum(ROAD)}.`, [['link', tr('Use the list from the link','Usa la lista del link'), true], ['nolink', tr('Keep the one in this browser','Tieni quella di questo browser')]]);
  } else if (n && planChanged(plan)){
    const all = asRoad(roadScored), name = id => esc((all[id] || {topic: id}).topic), add = plan.filter(id => !onRoad(id)), out = ROAD.ids.filter(id => !plan.includes(id));
    note = box(`<b>${tr('The plan for your profile has changed.','Il piano per il tuo profilo è cambiato.')}</b> ${add.length ? `${tr('New:','Nuove:')} ${add.map(name).join('; ')}. ` : ''}${out.length ? `${tr('No longer in it:','Non più incluse:')} ${out.map(name).join('; ')}. ` : ''}${tr('What you ticked stays.','Quello che hai spuntato resta.')} <a href="#ref/week">${tr('See the latest review','Vedi l’ultima revisione')}</a>`, [['update', tr('Update my list','Aggiorna la lista'), true], ['keep', tr('Keep my list as it is','Lascia la lista com’è')]]);
  }
  $('#roadNote').innerHTML = note;
}
function renderRoad(list, st){
  renderPlan(list, st); renderMine();
  const msg = ROAD && !roadSaves ? tr('Your browser blocks saving here (private mode?). Copy your link before you close the page.','Il browser qui non permette di salvare (modalità privata?). Copia il tuo link prima di chiudere la pagina.') : roadMsg;
  $('#roadMsg').textContent = ROAD ? msg : ''; $('#planMsg').textContent = ROAD ? '' : msg;
  roadMsg = '';
}
// "yes" or "no" once the visitor has answered the newsletter offer; kept only in this browser
let newsSaid = '';
const newsAnswered = () => { try { return newsSaid || localStorage.getItem('aecNews'); } catch(e) { return newsSaid; } };
// The saved list has its own newsletter box and, after an answer, a link: the big box is hidden there until that link is used
function newsBox(){ $('#newsletter').hidden = !NEWSLETTER[LANG] || (location.hash.split('?')[0] === '#mine' && !!ROAD); }
function answerNews(x){ newsSaid = x; try { localStorage.setItem('aecNews', x); } catch(e) {} const y = window.scrollY; render(); window.scrollTo(0, y); const f = $('#v-mine h1'); if (f && x === 'no') f.focus({preventScroll: true}); }
const linkState = () => !ROAD.sent ? 'none' : ROAD.sent === roadLink().split('?')[1] ? 'ok' : 'old';
function markSent(){ ROAD.sent = roadLink().split('?')[1]; storeRoad(); render(); }
function setDone(id, on){
  if (!ROAD) return;
  roadOpen = openIn('#todoList');
  if (on) { ROAD.steps[id] = 3; roadOpen.add(id); } else { delete ROAD.steps[id]; roadOpen.delete(id); }
  storeRoad();
  const y = window.scrollY; render(); window.scrollTo(0, y);
  if (on) gcCount({path: 'road-skill-done', title: 'My road: a skill finished', event: true});
  if (roadSaves) on ? toast(tr('Done and saved. Your CV line is ready.','Fatta e salvata. La riga per il CV è pronta.'), ['#mine', tr('See it','Vedi')]) : toast(tr('Tick removed.','Spunta tolta.'));
}
// Out of the list because the visitor knows it, or back into it
function knownOnList(id){
  const add = setKnown(id, true), out = knownSet().has(id), y = window.scrollY; render(); window.scrollTo(0, y);
  const name = x => asRoad(roadScored)[x].topic;
  toast(!out ? tr('Back on your list.','Di nuovo nella lista.') : add.length ? tr(`List updated. New: ${name(add[0])}.`, `Lista aggiornata. Nuova: ${name(add[0])}.`) : tr('List updated.','Lista aggiornata.'));
  const f = out ? $(`#mineKnown [data-id="${id}"]`) : document.getElementById('td-' + id); if (f) f.focus({preventScroll: true});
}
function startAndCount(){ const ok = startRoad(); if (ok) gcCount({path: 'road-start', title: 'My road: started', event: true}); return ok; }
$('#todoList').addEventListener('change', e => { const c = e.target.closest('input[data-sid]'); if (!c) return; const key = c.id; setDone(c.dataset.sid, c.checked); const again = document.getElementById(key); if (again) again.focus({preventScroll: true}); });
$('#toast').addEventListener('click', e => { if (!e.target.closest('a[href="#mine"]') || !ROAD) return; e.preventDefault(); $('#roadJobs').scrollIntoView({block: 'center'}); });
async function roadClick(e){
  const b = e.target.closest('[data-road]'); if (!b) return;
  const act = b.dataset.road, link = readRoadLink(location.hash), y = window.scrollY;
  if (act === 'mail') { setTimeout(() => { if (ROAD) markSent(); }, 0); return; }
  if (act === 'copy') { const ok = tr('Link copied. Paste it in a note or send it to yourself.','Link copiato. Incollalo in una nota o invialo a te stesso.'), m = await copyText(roadLink(), ok);
    if (m === ok) { markSent(); window.scrollTo(0, y); toast(ok); const c = $((b.closest('#roadBar') ? '#roadBar' : '#roadKeep') + ' [data-road=copy]'); if (c) c.focus({preventScroll: true}); }
    else { $('#roadMsg').textContent = m; $('#roadMsg').scrollIntoView({block: 'center'}); }
    return; }
  if (act === 'cv' || act === 'cv1') { const t = asRoad(() => { const sc = roadScored(), all = ROAD.ids.concat(Object.keys(sc).filter(id => !onRoad(id))).filter(id => sc[id] && stepOf(id) === 3); return (act === 'cv1' ? [b.dataset.id] : all).map(id => cvFor(sc[id])); });
    const ok = act === 'cv' ? tr('Copied. Paste it into your CV and adapt it.','Copiato. Incollalo nel CV e adattalo.') : tr('CV line copied.','Riga per il CV copiata.'), m = await copyText(act === 'cv' ? t.map(x => '• ' + x).join('\n') : t[0], ok);
    if (m === ok) { toast(ok); gcCount({path: 'road-cv-copy', title: 'My road: CV line copied', event: true}); } else { $('#roadMsg').textContent = tr('Copy failed. Select the text and copy it.','Copia non riuscita. Seleziona il testo e copialo.'); $('#roadMsg').scrollIntoView({block: 'center'}); }
    return; }
  if (act === 'ask') return askQuestion(b.dataset.id);
  if (act === 'newsyes') { gcCount({path: 'newsletter-road-' + LANG, title: 'Newsletter: subscribe button on My road, ' + LANG, event: true}); setTimeout(() => answerNews('yes'), 0); return; }
  if (act === 'newsno') return answerNews('no');
  if (act === 'news') { $('#newsletter').hidden = false; $('#newsletter').scrollIntoView({block: 'center'}); $('#nlBtn').focus({preventScroll: true}); return; }
  if (act === 'delete') return askDelete();
  if (act === 'known') { if (!askKnown(b.dataset.id)) knownOnList(b.dataset.id); return; }
  if (act === 'unknown') return knownOnList(b.dataset.id);
  // saving a plan opens the list
  if (act === 'start') { if (startAndCount()) { render(); location.hash = 'mine'; if (roadSaves) toast(tr('Plan saved. This is your to-do list.','Piano salvato. Questa è la tua lista.')); $('#v-mine h1').focus({preventScroll: true}); } return; }
  if (act === 'update') { showProfile(ROAD); startRoad(); }
  if (act === 'keep') { ROAD.seen = planKey(roadPlan()); storeRoad(); }
  if (act === 'link' && link) takeLink(link);
  if (act === 'nolink') history.replaceState(null, '', '#mine');
  // finished skills count as known, so the next plan leaves them out; they stay ticked, so their CV lines stay too
  if (act === 'next') { const done = Object.keys(ROAD.steps).filter(id => stepOf(id) === 3); try { localStorage.setItem('aecKnown', JSON.stringify([...new Set([...knownSet(), ...done])])); } catch(err) {} showProfile(ROAD); if (!startRoad()) { ROAD = null; storeRoad(); } }
  render(); route(true); window.scrollTo(0, y);
  $('#v-mine h1').focus({preventScroll: true});
}
$('#v-plan [data-sub=road]').addEventListener('click', roadClick); $('#v-mine').addEventListener('click', roadClick);
// One practice question at a time, from the skills already started; the hint is the test of the same skill
function askQuestion(id){
  const d = $('#knowDlg'); if (!d || typeof d.showModal !== 'function') return;
  const pool = ROAD.ids.concat(Object.keys(ROAD.steps)).filter((x, i, a) => stepOf(x) > 0 && a.indexOf(x) === i); if (!pool.length) return;
  let cur = id || pool[Math.floor(Math.random() * pool.length)];
  const draw = () => asRoad(() => { const t = roadScored()[cur] || roadScored()[pool[0]]; cur = t.id;
    d.innerHTML = `<h2 id="knowT">${tr('Practise a question','Prova una domanda')}</h2><p class="small muted">${esc(t.topic)}</p><p class="kq">${esc(questionFor(t))}</p>
      <p>${tr('Answer aloud in one minute: the problem, what you did, the result.','Rispondi ad alta voce in un minuto: il problema, cosa hai fatto, il risultato.')}</p>
      <details class="crank"><summary>${tr('What a good answer shows','Cosa mostra una buona risposta')}</summary><p>${tr('That you can','Che sai')} ${esc(testFor(t))}. ${tr('Give an example from your own work or exercise.','Fai un esempio dal tuo lavoro o dal tuo esercizio.')}</p></details>
      <p class="small muted">${tr('Written for this site to help you prepare; not taken from real interviews.','Scritta per questo sito, per aiutarti a prepararti; non viene da colloqui reali.')}</p>
      <div class="kbtns">${pool.length > 1 ? `<button type="button" class="btn" value="more">${tr('Another question','Un’altra domanda')}</button>` : ''}<button type="button" class="savebtn ghost" value="no">${tr('Close','Chiudi')}</button></div>`; });
  draw();
  d.onclick = e => { if (e.target === d) return d.close(); const b = e.target.closest('button'); if (!b) return; if (b.value !== 'more') return d.close(); cur = pool[(pool.indexOf(cur) + 1) % pool.length]; draw(); d.querySelector('button').focus(); };
  if (!d.open) d.showModal();
}
function askDelete(){
  const d = $('#knowDlg'); const go = () => { ROAD = null; roadOpen = null; storeRoad(); roadMsg = tr('Your list was deleted from this browser.','La lista è stata eliminata da questo browser.'); render(); route(true); };
  if (!d || typeof d.showModal !== 'function') return go();
  d.innerHTML = `<h2 id="knowT">${tr('Delete your list?','Eliminare la lista?')}</h2><p>${tr('Your ticks are deleted from this browser. Only a private link you already copied can bring them back.','Le tue spunte saranno eliminate da questo browser. Solo un link privato già copiato può recuperarle.')}</p>
    <div class="kbtns"><button type="button" class="btn" value="yes">${tr('Delete it','Elimina')}</button><button type="button" class="savebtn ghost" value="no">${tr('Keep it','Tienila')}</button></div>`;
  d.onclick = e => { if (e.target === d) return d.close(); const b = e.target.closest('button'); if (!b) return; d.close(); if (b.value === 'yes') go(); };
  d.showModal();
}
// the same road open in two tabs: the last change wins in both
window.addEventListener('storage', e => { if (e.key === 'aecRoad' && DATA) { loadRoad(); render(); route(true); } });

// What changed since the last visit. The browser keeps which news items were on the site then (short codes, no texts), so an item counts as new
// when it was really added after that visit, whatever its date. Pages opened within 8 hours are one visit.
const VISIT_GAP = 8 * 3600 * 1000;
let VISIT = null; // {last: time of the latest load, cur: codes on the site then, base: {t, k} of the visit before, or null}
const codeOf = s => { let h = 5381; for (const ch of s) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0; return h.toString(36); };
const newsItems = () => [
  // a change without skills is a note about the site itself: it stays in the latest review and is not news for the visitor
  ...DATA.changes.filter(c => (c.topics || []).length).map(c => ({code: codeOf('c' + c.date + c.topic), kind: 'change', x: c, date: c.date, topics: c.topics || [], roles: c.roles})),
  ...((DATA.italyNow || {}).items || []).map(i => ({code: codeOf('i' + i.date + i.title), kind: 'italy', x: i, date: i.date, topics: i.topics || []})),
  ...(DATA.tools || []).map(t => ({code: codeOf('t' + t.name), kind: 'tool', x: t, date: t.date || '', topics: []}))];
const storeVisit = () => { try { localStorage.setItem('aecVisit', JSON.stringify(VISIT)); } catch(e) {} };
function startVisit(){
  let old = null; const now = Date.now(), list = x => Array.isArray(x) && x.every(y => typeof y === 'string');
  try { old = JSON.parse(localStorage.getItem('aecVisit') || 'null'); } catch(e) {}
  if (!old || typeof old.last !== 'number' || !list(old.cur)) old = null;
  const base = !old ? null : now - old.last > VISIT_GAP ? {t: old.last, k: old.cur} : old.base && typeof old.base.t === 'number' && list(old.base.k) ? {t: old.base.t, k: old.base.k} : null;
  VISIT = {last: now, cur: newsItems().map(n => n.code).concat(old ? old.cur.filter(c => c.startsWith('jobs-')) : []), base}; storeVisit();
}
// the job adverts load later; a new count is news only when an earlier count was already there
function visitJobs(){ if (!VISIT || !JOBS) return; VISIT.cur = VISIT.cur.filter(c => !c.startsWith('jobs-')).concat('jobs-' + JOBS.updated); storeVisit(); }
// the news for this visitor: skills of the road or plan first, then other skills worth learning in the role, then the role itself
function newsFor(list, st, ids){
  if (!VISIT || !VISIT.base) return [];
  const had = new Set(VISIT.base.k), v = Object.fromEntries(list.map(t => [t.id, t.v])), disc = discNow(st), out = [];
  for (const n of newsItems()){
    if (had.has(n.code)) continue;
    const mine = n.topics.filter(id => ids.includes(id)), near = n.topics.filter(id => ['Learn now','Learn later','Check'].includes(v[id]));
    const role = n.roles === 'all' || (n.roles || []).includes(st.role) || (n.kind === 'tool' && inDisc(n.x, disc));
    if (mine.length || near.length || role) out.push({...n, rank: mine.length ? 0 : near.length ? 1 : 2, on: mine.length ? mine : near});
  }
  const seen = VISIT.base.k.find(c => c.startsWith('jobs-'));
  if (JOBS && seen && seen !== 'jobs-' + JOBS.updated){ const on = ids.filter(id => JOB_ID[id] && jobLine(id)); if (on.length) out.push({kind: 'jobs', date: JOBS.updated, rank: 0, on}); }
  // news from outside the site (rules, job adverts) comes before the site's own updates
  const K = {italy: 0, jobs: 1, change: 2, tool: 3};
  return out.sort((a, b) => a.rank - b.rank || K[a.kind] - K[b.kind] || b.date.localeCompare(a.date));
}
const visitDay = () => { const d = new Date(VISIT.base.t), p = x => String(x).padStart(2, '0'); return fmtDate(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`); };
let sinceOpen = false; // the news is one folded line; the link on the start page opens it
document.addEventListener('click', e => { if (!e.target.closest('[data-news]')) return; sinceOpen = true; setTimeout(() => { const d = $('#sinceMore'); if (!d) return; d.open = true; d.scrollIntoView({block: 'center'}); d.querySelector('summary').focus({preventScroll: true}); }, 80); });
document.addEventListener('toggle', e => { if (e.target.id === 'sinceMore') sinceOpen = e.target.open; }, true);
// The name of a skill without its explanation in brackets
const plainName = t => t.topic.replace(/ \([^)]*\)$/, '');
// Seniors already use these standards, so their plan opens with what changed in them (nextCheck in radar.json).
// It is folded once there is something more personal to show: a started road or news since the last visit
function renderStandards(st){
  const box = $('#stdBox'); if (!box) return;
  const ts = st.level === 'senior' && !isExample() ? DATA.topics.filter(t => REVIEW.has(t.id) && t.nextCheck) : [];
  if (!ts.length) { box.innerHTML = ''; return; }
  const h = tr('What changed in the standards you use','Cosa è cambiato nelle norme che usi'), text = t => `${esc(nextL(t, 'nextCheck'))} <a href="#skill/${esc(t.id)}">${tr('Sources','Fonti')}<span class="sr">: ${esc(t.topic)}</span></a>`,
    ul = `<ul>${ts.map(t => PHONE.matches ? `<li><details><summary>${esc(plainName(t))}</summary><p>${text(t)}</p></details></li>` : `<li><p><b>${esc(plainName(t))}.</b> ${text(t)}</p></li>`).join('')}</ul>`;
  box.innerHTML = ROAD ? `<details class="crank"><summary>${h}</summary><div class="since std">${ul}</div></details>` : `<section class="since std" aria-labelledby="stdT"><h3 id="stdT">${h}</h3>${ul}</section>`;
}
function renderSince(list, st){
  const box = $('#sinceBox'), line = $('#startNew'); if (!box || !line) return;
  const ready = !!VISIT && !!VISIT.base && !isExample();
  if (!ready) { box.innerHTML = ''; line.hidden = true; return; }
  const mine = roadHere(st), ids = mine ? ROAD.ids : planIds(list, st), news = newsFor(list, st, ids), day = esc(visitDay()), name = id => (list.find(t => t.id === id) || {topic: id}).topic;
  line.hidden = !news.length;
  line.innerHTML = news.length ? `${ic('refresh')} ${tr(`<b>${news.length} ${news.length === 1 ? 'thing' : 'things'} changed for your role</b> since your last visit (${day}).`, `<b>${news.length === 1 ? '1 novità' : news.length + ' novità'} per il tuo ruolo</b> dalla tua ultima visita (${day}).`)} <a href="#${mine ? 'mine' : 'plan/road'}" data-news>${tr('See what changed','Vedi le novità')}</a>` : '';
  if (!news.length) { box.innerHTML = ''; return; }
  const KIND = {change: tr('Bivio BIM update','Aggiornamento di Bivio BIM'), italy: tr('BIM in Italy','BIM in Italia'), tool: tr('BIM tool','Strumento BIM'), jobs: tr('Job adverts','Annunci di lavoro')};
  const row = n => {
    const x = n.x, on = n.on || [], some = on.slice(0, 2).map(name).join(', ') + (on.length > 2 ? tr(` and ${on.length - 2} more`, ` e altre ${on.length - 2}`) : '');
    const why = on.length ? (n.rank === 0 ? (mine ? tr('On your list: ','Nella tua lista: ') : tr('In your plan: ','Nel tuo piano: ')) : tr('Useful for your role: ','Utile per il tuo ruolo: ')) + some : tr('For your role','Per il tuo ruolo');
    const title = n.kind === 'jobs' ? tr('New count of BIM job adverts','Nuovo conteggio degli annunci BIM') : itOf(x, n.kind === 'change' ? 'topic' : n.kind === 'italy' ? 'title' : 'name');
    const body = n.kind === 'jobs' ? on.map(id => jobLine(id)).join('') : `<p>${esc(itOf(x, n.kind === 'tool' ? 'what' : 'text'))}</p>` + (n.kind === 'italy' ? `<p><b>${tr('Why it matters:','Perché conta:')}</b> ${esc(itOf(x, 'why'))}</p>` : '')
      + `<p><a href="#${{change: 'ref/week', italy: 'new/italy', tool: 'new/tools'}[n.kind]}">${{change: tr('See the latest review','Vedi l’ultima revisione'), italy: tr('See the source in Italy now','Vedi la fonte in Italia adesso'), tool: tr('See the tool and its sources','Vedi lo strumento e le fonti')}[n.kind]}</a></p>`;
    return `<li><details><summary>${esc(title)}<span class="sm2">${esc(KIND[n.kind])}${n.date ? ' · ' + esc(fmtDate(n.date)) : ''} · ${esc(why)}</span></summary>${body}</details></li>`; };
  box.innerHTML = `<details class="crank" id="sinceMore"${sinceOpen ? ' open' : ''}><summary>${tr(`${news.length} ${news.length === 1 ? 'change' : 'changes'} for your role since your last visit (${day})`, `${news.length === 1 ? '1 novità' : news.length + ' novità'} per il tuo ruolo dalla tua ultima visita (${day})`)}</summary><div class="since"><ul>${news.map(row).join('')}</ul></div></details>`;
}

// Start page: date of the latest review and, from the change list, of the last correction
function reviewDates(){
  const c = DATA.changes.filter(x => x.kind === 'Correction').map(x => x.date).sort().pop();
  return fmtDate(DATA.lastReview) + (c && c !== DATA.lastReview ? ` · ${tr('last correction','ultima correzione')} ${fmtDate(c)}` : '');
}
function renderWeek(){
  const ch = DATA.changes, last = DATA.lastReview;
  const thisWeek = ch.filter(c => c.date === last);
  const real = thisWeek.filter(c => c.kind !== 'Correction');
  const nc = thisWeek.length - real.length;
  $('#weekText').textContent = tr(`Review of ${fmtDate(last)}: ` + (real.length ? `${real.length} ${real.length === 1 ? 'change' : 'changes'}.` : 'no relevant changes since the previous review.') + (nc ? ` ${nc} ${nc === 1 ? 'correction' : 'corrections'} to older facts.` : '') + ' Older changes are at the end.', `Revisione del ${fmtDate(last)}: ` + (real.length ? `${real.length} ${real.length === 1 ? 'modifica' : 'modifiche'}.` : 'nessuna modifica rilevante rispetto alla revisione precedente.') + (nc ? ` ${nc} ${nc === 1 ? 'correzione' : 'correzioni'} a dati precedenti.` : '') + ' Le modifiche precedenti sono in fondo.');
  const NEWEST = 8, item = c => `<div class="change"><span class="d">${esc(fmtDate(c.date))}</span><div><b>${esc(tr(c.kind, {New:'Novità', Update:'Aggiornamento', Correction:'Correzione', 'New topic':'Nuovo argomento', 'Method change':'Modifica del metodo', Sources:'Fonti', 'New courses':'Nuovi corsi', Baseline:'Versione iniziale'}[c.kind] || c.kind))} · ${esc(itOf(c, 'topic'))}</b><br>${esc(itOf(c, 'text'))} <span class="muted">(${esc(itOf(c, 'effect'))})</span>${c.source ? ` <a href="${esc(safeUrl(c.source[1]))}" target="_blank" rel="noopener">${esc(c.source[0])}</a>` : ''}</div></div>`;
  $('#changes').innerHTML = ch.slice(0, NEWEST).map(item).join('') + (ch.length > NEWEST ? `<details class="fold"><summary>${tr(`Older changes (${ch.length - NEWEST})`,`Modifiche precedenti (${ch.length - NEWEST})`)}</summary><div class="fbody">${ch.slice(NEWEST).map(item).join('')}</div></details>` : '');
}

function restore(){
  try { const s = JSON.parse(localStorage.getItem('aecRadar') || '{}'); CHOSE = !!s.role; ['role','level','goal','sys'].forEach(k => { if (k === 'goal') { syncGoals(); if (s.goal) s.goal = goalOf($('#role').value, s.goal, $('#level').value); } if (s[k] && $('#'+k).querySelector(`option[value="${s[k]}"]`)) $('#'+k).value = s[k]; }); } catch(e) {}
}
// The buttons of the pages for beginners and consultants (#plan/road?p=mod-arc.junior) open that plan directly. The choice is saved like one made
// in the form, but never over an earlier choice of this visitor. Older links (#start?r=…) only fill in the form
function presetForm(){
  const m = /^#(start\?r|plan\/road\?p)=([\w-]+)\.(\w+)(?:\.(\w+))?$/.exec(location.hash);
  if (!m || !Object.hasOwn(ROLES, m[2]) || !LEVELS.includes(m[3])) return;
  const had = CHOSE;
  $('#role').value = m[2]; $('#level').value = m[3]; syncGoals(); $('#goal').value = canStart(m[2], m[3]) ? 'start' : 'grow';
  $('#sys').value = (SYS_OF[m[2]] || []).includes(m[4]) ? m[4] : 'all';
  if (m[1].startsWith('start')) return;
  if (had) CHOSE = true; else save();
  history.replaceState(null, '', '#plan/road');
}
function save(){ CHOSE = true; try { const st = state(); localStorage.setItem('aecRadar', JSON.stringify({role:st.role, level:st.level, goal:st.goal, sys:$('#sys').value})); } catch(e) {} }

$('#pick').addEventListener('change', e => { if (e.target.id === 'knowRevit' && knownSet().has('revit') !== e.target.checked) setKnown('revit'); radarSel = null; save(); render(); });  // a new profile opens the radar on its own first skill
// "See my plan" confirms the role, level and goal shown in the form, also when nothing was changed
$('#v-start .go .btn').addEventListener('click', () => { if (DATA && isExample()) { save(); render(); } });
// "I already know this": the skill leaves the plan and the next one takes its place
document.addEventListener('click', e => {
  const k = e.target.closest('[data-known]'); const r = e.target.closest('[data-known-reset]');
  if (!k && !r) return; e.preventDefault();
  if (r) [...knownSet()].forEach(id => setKnown(id));
  else if (!knownSet().has(k.dataset.known) && askKnown(k.dataset.known)) return;
  else setKnown(k.dataset.known);
  const y = window.scrollY; render(); window.scrollTo(0, y);
});
// Before a skill leaves the plan, the visitor reads the test: watching a course is not enough
function askKnown(id){
  const d = $('#knowDlg'), find = () => scored(state().target).find(x => x.id === id), t = onRoad(id) ? asRoad(find) : find();
  if (!t || !d || typeof d.showModal !== 'function') return false;
  d.innerHTML = `<h2 id="knowT">${tr('Do you really know it?','La conosci davvero?')}</h2><p><b>${esc(t.topic)}</b></p>
    <p>${tr('Without a video and without help, can you:','Senza video e senza aiuto, sai:')}</p><p class="kq">${esc(testFor(t))}?</p>
    <p class="small muted">${tr('Watching a course is a good start, but it is not enough. If you are not sure, keep the skill in your plan.','Guardare un corso è un buon inizio, ma non basta. Se non sei sicuro, tieni la competenza nel piano.')}</p>
    <div class="kbtns"><button type="button" class="btn" value="yes">${tr('Yes, I can','Sì, lo so fare')}</button><button type="button" class="savebtn ghost" value="no">${tr('Not yet, keep it','Non ancora, tienila')}</button></div>`;
  d.onclick = e => { if (e.target === d) return d.close(); const b = e.target.closest('button'); if (!b) return; d.close();
    if (b.value === 'yes'){ if (onRoad(id)) return knownOnList(id); setKnown(id); const y = window.scrollY; render(); window.scrollTo(0, y); } };
  d.showModal(); return true;
}
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; renderList(scored(state().target)); });
document.addEventListener('click', e => { const b = e.target.closest('[data-ftog]'); if (!b) return; b.setAttribute('aria-expanded', String($('#' + b.dataset.ftog).classList.toggle('open'))); });
// "Skip to the content": a real #main link would change the open view
$('#skip').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });
$('#tfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tfilter = b.dataset.f; tfilterTouched = true; renderTools(); $(`#tfilters [data-f=${tfilter}]`).focus(); });
$('#hfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tfilter = b.dataset.f; tfilterTouched = true; hopen = null; renderTools(); $(`#hfilters [data-f=${tfilter}]`).focus(); });
$('#probList').addEventListener('toggle', e => { const d = e.target.closest('.prob'); if (!d) return; if (d.open) hopen = d.dataset.pid; else if (hopen === d.dataset.pid) hopen = null; }, true);
$('#pfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pfilter = b.dataset.p; renderTools(); $(`#pfilters [data-p=${pfilter}]`).focus(); });
$('#cplanNote').addEventListener('click', e => { if (!e.target.closest('[data-call]')) return; cfilter = cfilter === 'plan' ? 'all' : 'plan'; cshow = false; renderCourses(); $('#cplanNote [data-call]').focus({preventScroll: true}); });
$('#vfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; vfilter = b.dataset.f; renderVideos(); });
$('#topList').addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (a) { e.preventDefault(); openTopic(a.dataset.id); } });
$('#radarKey').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const small = matchMedia('(max-width: 900px)').matches; selectSkill(b.dataset.id, small);
  // the list is under the radar: bring the card back into view when it is scrolled away
  if (!small && $('#rcard').getBoundingClientRect().top < 70) $('#rcard').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}); });
$('#rcard').addEventListener('click', async e => { const a = e.target.closest('a[data-open]'); if (a) { e.preventDefault(); openTopic(a.dataset.open); } const c = e.target.closest('[data-copy]'); if (c) $('#rcMsg').textContent = await copyText(skillLink(c.dataset.copy), tr('Link copied. Anyone who opens it sees this card.','Link copiato. Chi lo apre vede questa scheda.')); });
$('#radar').addEventListener('click', e => { const d = e.target.closest('.dot'); if (d) selectSkill(d.dataset.id, matchMedia('(max-width: 900px)').matches); });
$('#radar').addEventListener('keydown', e => { const d = e.target.closest('.dot'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectSkill(d.dataset.id, true); } });

const VIEWS = {start:[], mine:[], plan:['road','courses','free','paid','videos','saved','radar','roadmap'], new:['problems','tools','italy'], ref:['topics','guides','cert','method','week'], about:['story','privacy','policy']};
const OLD = {'plan/cert':'ref/cert', 'plan/tools':'new/tools', top:'plan/radar', overview:'plan/road', 'plan/summary':'plan/road', tools:'new/tools', roadmap:'plan/roadmap', topics:'ref/topics', week:'ref/week', 'new/week':'ref/week', 'ref/italy':'new/italy', courses:'plan/courses', method:'ref/method', 'ref/about':'about/privacy'};
// GoatCounter: count each tab once per visit to it; works only after count.js has loaded
function gcCount(o){
  const send = () => { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(o); } catch(e) {} };
  if (window.goatcounter && window.goatcounter.count) send(); else window.addEventListener('load', send, {once:true});
}
let lastPath = '';
// The way back: a link inside a page that opens another view leaves "Back to …" at the top of it, and going back returns to the same place
let here = '', click = null; // click: the last click on the page, {from, y, menu}; without one the visitor used the back or forward button
const places = {}; // for each view: how far it was scrolled when left, and the view that opened it
document.addEventListener('click', e => { click = {from: here, y: scrollY, menu: !!e.target.closest('.tabs, .sub, .seg, .brand'), at: Date.now()}; }, true);
// My plan has four tabs: the plan (steps, full roadmap), the courses (free, paid, videos), the radar and the saved plan
const PLAN_TAB = {roadmap: 'road', free: 'courses', paid: 'courses', videos: 'courses'};
const planQ = () => ({road: tr('What should I learn, and in which order?','Che cosa imparo, e in che ordine?'), radar: tr('Why these skills?','Perché queste competenze?'), courses: tr('Where can I learn it?','Dove posso impararlo?'), saved: tr('Keep your plan','Conserva il tuo piano')});
const planSwitch = () => ({road: [['road', tr('Steps','Passi')], ['roadmap', tr('Full roadmap','Roadmap completa')]], courses: [['courses', tr('In order','In ordine')], ['free', tr('Free','Gratuiti')], ['paid', tr('Paid','A pagamento')], ['videos', 'YouTube']]});
function planHead(s){
  const tab = PLAN_TAB[s] || s, sw = planSwitch()[tab];
  $('#tabQ').textContent = planQ()[s] || planQ()[tab]; $('#seg').hidden = !sw;
  $('#seg').setAttribute('aria-label', planQ()[tab]);
  $('#seg').innerHTML = (sw || []).map(([id, t]) => `<a href="#plan/${id}"${id === s ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('');
}
function viewName(k){
  const [v, s] = k.split('/');
  if (v === 'mine') return tr('My to-do list','La mia lista');
  if (v === 'plan' && s) return tr('My plan, ','Il mio piano, ') + (s === 'saved' ? tr('Saved','Salvati') : s === 'radar' ? 'Radar' : s === 'courses' ? tr('Courses','Corsi') : (planSwitch()[PLAN_TAB[s] || s].find(x => x[0] === s) || ['', ''])[1]);
  const a = (s && document.querySelector(`#v-${v} .sub a[data-s="${s}"]`)) || document.querySelector(`.tabs a[data-v="${v}"]`);
  return ((a && (a.querySelector('.lg') || a)) || {textContent: ''}).textContent.trim();
}
// the guides under Reference are the ones in the footer
const GUIDE_ABOUT = {
  'iso-19650': ['What the standard is, its status and who should learn it.', 'Che cos’è la norma, a che punto è e chi dovrebbe studiarla.'],
  'uni-11337': ['The Italian BIM standard, its status and the certification of roles.', 'La norma italiana sul BIM, a che punto è e la certificazione dei ruoli.'],
  'cde-acdat': ['The shared place for project files, and for which roles it matters.', 'Il luogo condiviso per i file di progetto, e per quali ruoli conta.'],
  'bim-mandatory-italy': ['When the law asks for BIM in public works, and when it does not.', 'Quando la legge chiede il BIM nei lavori pubblici, e quando no.'],
  'bim-coordinator-italy': ['Which skills a coordinator learns first, and which can wait.', 'Quali competenze un coordinator impara prima, e quali possono aspettare.'],
  'bim-consultant-italy': ['Working in BIM without modelling all day.', 'Lavorare nel BIM senza modellare tutto il giorno.'],
  'which-bim-certificate': ['Three questions, then the certificates side by side with their costs.', 'Tre domande, poi le certificazioni a confronto con i costi.'],
  'bim-jobs-italy': ['Software, standards and experience counted in Italian job adverts.', 'Software, norme ed esperienza contati negli annunci di lavoro italiani.']
};
const GUIDE_IT = {'acdat-cde':'cde-acdat', 'obbligo-bim':'bim-mandatory-italy', 'bim-coordinator':'bim-coordinator-italy', 'consulente-bim':'bim-consultant-italy', 'quale-certificazione-bim':'which-bim-certificate', 'lavoro-bim':'bim-jobs-italy'};
const guideAbout = a => { const k = a.getAttribute('href').replace(/\/$/, '').split('/').pop(), t = GUIDE_ABOUT[GUIDE_IT[k] || k]; return t ? `<p class="small">${tr(...t)}</p>` : ''; };
function renderGuides(){ const box = $('#refGuides'); if (box) box.innerHTML = '<ul>' + [...document.querySelectorAll('.fguides a')].map(a => `<li>${a.outerHTML}${guideAbout(a)}</li>`).join('') + '</ul>'; }
function showBack(){
  const el = $('#backTo'), from = (places[here] || {}).from, to = from;
  el.hidden = !to;
  el.innerHTML = to ? `<a href="#${esc(to)}"${from ? ' data-back' : ''}>‹ ${esc(tr('Back to: ','Torna a: ') + viewName(to))}</a>` : '';
}
$('#backTo').addEventListener('click', e => { if (e.target.closest('[data-back]')) { e.preventDefault(); click = null; history.back(); } });
function route(keepScroll){
  let h = location.hash.slice(1);
  if (OLD[h]) { h = OLD[h]; history.replaceState(null, '', '#' + h); }
  if (h.startsWith('skill/')) { let id = h.slice(6); try { id = decodeURIComponent(id); } catch(e) {} radarSel = id; h = 'plan/radar'; history.replaceState(null, '', '#plan/radar'); if (DATA) drawRadar(scored(state().target)); }
  let [v, s] = h.split('?')[0].split('/');
  // a private link (#plan/road?r=…) opens the saved list; without a saved plan the list's address opens the plan
  if (h.startsWith('plan/road?r=') && (!DATA || readRoadLink('#' + h))) v = 'mine';
  if (v === 'mine' && DATA && !ROAD) { v = 'plan'; s = 'road'; history.replaceState(null, '', '#plan/road'); }
  if (!VIEWS[v]) v = 'start';
  if (VIEWS[v].length && !VIEWS[v].includes(s)) s = VIEWS[v][0];
  document.querySelectorAll('.view').forEach(e => { e.hidden = e.id !== 'v-' + v; });
  document.querySelectorAll('#v-' + v + ' .panel').forEach(p => { p.hidden = p.dataset.sub !== (s === 'paid' || s === 'free' ? 'courses' : s); });
  document.querySelectorAll('.tabs a').forEach(a => a.dataset.v === (v === 'mine' ? 'plan' : v) ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  document.querySelectorAll('#v-' + v + ' .sub a').forEach(a => a.dataset.s === (v === 'mine' ? 'saved' : v === 'plan' && PLAN_TAB[s] || s) ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  if (v === 'plan') { planHead(s); const k = s === 'courses' ? 'all' : s; if (['courses','free','paid'].includes(s) && ctype !== k) { ctype = k; cshow = false; if (DATA) renderCourses(); } }
  requestAnimationFrame(revealSub);
  const now = v + (s ? '/' + s : ''), c = click && Date.now() - click.at < 1000 ? click : null; click = null;
  if (now !== here) {
    if (c && c.from) places[c.from] = {...places[c.from], y: c.y};
    if (c) places[now] = {from: c.menu || now === 'mine' || c.from === now || !c.from ? '' : c.from};
    here = now;
  }
  showBack(); newsBox();
  if (!keepScroll) { const y = c ? 0 : (places[now] || {}).y || 0; window.scrollTo(0, y); }
  const p = location.pathname + '#' + v + (s ? '/' + s : '');
  if (p !== lastPath) { lastPath = p; gcCount({path: p, title: 'Bivio BIM – ' + v + (s ? ' / ' + s : '')}); }
}
window.addEventListener('hashchange', () => { if (DATA && location.hash.startsWith('#plan/road?')) { openRoadLink(); render(); } route(); setTitle(); });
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

$('#nlBtn').addEventListener('click', () => gcCount({path: 'newsletter-' + LANG, title: 'Newsletter: subscribe button, ' + LANG, event: true}));

// Static page texts: English comes from the HTML, Italian from IT_STATIC
Object.keys(IT_STATIC).forEach(sel => { const el = document.querySelector(sel); if (el) EN_STATIC[sel] = el.innerHTML; });
// Skill names: Italian names for the site's own topics; new topics added later fall back to English
const TOPIC_IT = {"revit": "Modellazione in Revit per la tua disciplina (famiglie, viste, tavole, worksharing)", "clash": "Clash detection e coordinamento dei modelli (Navisworks)", "iso19650": "Serie ISO 19650 (gestione informativa)", "cde": "Gestione dell’ACDat (CDE)", "ifc43": "IFC e scambio openBIM", "uni11337": "Serie UNI 11337 e certificazione dei ruoli", "art43": "Obbligo BIM nei lavori pubblici (D.Lgs. 36/2023, art. 43)", "python": "Python per i dati BIM", "qaqc": "Governance dei dati e qualità del modello (QA/QC)", "powerbi": "Power BI per dashboard BIM", "sql": "SQL e modellazione di database relazionali", "pyrevit": "Revit API e pyRevit", "assetinfo": "Informazioni sugli asset per la gestione (ISO 19650-3, AIR, consegna)", "iso7817": "ISO 7817-1:2024 (livello di fabbisogno informativo)", "ifcopenshell": "IfcOpenShell (Python) e Bonsai", "mcp": "Agenti AI e MCP in Revit", "twins": "Gemelli digitali (dal BIM alla gestione, IoT)", "cam": "CAM edilizia (criteri ambientali minimi, DM 24 nov 2025)", "scan2bim": "Nuvole di punti e scan-to-BIM", "solibri": "Model checking basato su regole (Solibri)", "accadmin": "Amministrazione di hub e progetti Autodesk Forma / ACC", "cobie": "COBie (dati di consegna per il facility management)", "revitmep": "Sistemi e connettori MEP in Revit (canali, tubazioni, elettrico)", "mepparams": "Parametri, famiglie e abachi MEP", "mepopenings": "Coordinamento delle forometrie tra impianti e strutture", "autocad": "Tavole AutoCAD e scambio DWG con Revit", "tekla": "Tekla Structures (modelli in acciaio e calcestruzzo)", "arcfam": "Famiglie architettoniche in Revit (porte, finestre, facciate)", "arcdocs": "Tavole e abachi architettonici dal modello", "strdocs": "Armature e tavole strutturali in Revit", "infoplans": "Requisiti e piani informativi (capitolato informativo, oGI, pGI)", "bimorg": "Organizzazione BIM e standard aziendali"};
function nameTopics(){ if (!DATA) return; DATA.topics.forEach(t => { if (t.topicEn == null) t.topicEn = t.topic; t.topic = LANG === 'it' ? (TOPIC_IT[t.id] || t.topicEn) : t.topicEn; }); }
// The tab title names the open view; the first page keeps the title of the site
const TITLE_EN = document.title;
let baseTitle = TITLE_EN;
function setTitle(){ const n = here && here !== 'start' ? viewName(here) : ''; document.title = n ? n + ' · Bivio BIM' : baseTitle; document.querySelectorAll('[data-viewh]').forEach(e => { e.textContent = n; }); } // and a heading for screen readers under the page title
setTitle();
function setLang(l, store){
  LANG = l === 'it' ? 'it' : 'en';
  nameTopics();
  document.documentElement.lang = LANG;
  const src = LANG === 'it' ? IT_STATIC : EN_STATIC;
  // the Italian home page already has these texts in its HTML
  if (!ROOT) Object.keys(IT_STATIC).forEach(sel => { const el = document.querySelector(sel); if (el && src[sel] != null) el.innerHTML = src[sel]; });
  if (!ROOT) baseTitle = LANG === 'it' ? 'Bivio BIM: cosa imparare adesso nel BIM in Italia' : TITLE_EN;
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  const nl = NEWSLETTER[LANG];
  $('#nlPrivacy').hidden = !nl; newsBox();
  if (nl) $('#nlBtn').href = nl;
  if (store) { try { localStorage.setItem('aecLang', LANG); } catch(e) {} }
  try { if (localStorage.getItem('aecUseful')) { $('#usefulBtns').hidden = true; $('#usefulThanks').hidden = false; } } catch(e) {}
  renderGuides(); if (here) showBack(); setTitle();
  if (DATA) { $('#lastReview').textContent = reviewDates(); render(); renderWeek(); renderCourses(); renderSaved(); }
}
document.querySelector('.lang').addEventListener('click', e => { const b = e.target.closest('button[data-lang]'); if (!b) return; const l = b.dataset.lang; gcCount({path: 'lang-' + l, title: 'Language: ' + l, event: true});
  // each language has its own address: / for English, /it/ for Italian
  if ((l === 'it') !== !!ROOT) { try { localStorage.setItem('aecLang', l); } catch(err) {} location.href = (ROOT ? '../?lang=en' : 'it/') + location.hash; return; }
  setLang(l, true); });
(function(){
  let l = null;
  try { l = new URLSearchParams(location.search).get('lang'); } catch(e) {}
  if (ROOT) l = 'it';
  if (!l) { try { l = localStorage.getItem('aecLang'); } catch(e) {} }
  if (!l) l = (navigator.language || '').toLowerCase().startsWith('it') ? 'it' : 'en';
  setLang(l, false);
})();

fetch(ROOT + 'radar.json', {cache:'no-cache'}).then(r => r.json()).then(d => {
  DATA = d; $('#lastReview').textContent = reviewDates();
  nameTopics(); restore(); presetForm(); loadRoad(); openRoadLink(); startVisit(); render(); renderWeek(); renderCourses(); renderSaved(); route(true);
  // the job-advert counts are an extra: the page works without them
  fetch(ROOT + 'jobs.json', {cache:'no-cache'}).then(r => r.json()).then(j => { JOBS = j; visitJobs(); render(); }).catch(() => {});
}).catch(() => { $('#startErr').hidden = false; $('#sumText').textContent = $('#startSum').textContent = $('#startErr').textContent = tr('The data could not be loaded. Please reload the page.', 'Non è stato possibile caricare i dati. Ricarica la pagina.'); });
}
