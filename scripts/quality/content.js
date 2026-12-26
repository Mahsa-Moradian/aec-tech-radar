// node scripts/quality/content.js REPO [YYYY-MM-DD]   Reads only; the date is “today”, to see what will be out of date. Compares English and Italian texts, dates and the site's own content rules.
const path=require('path'),fs=require('fs'),root=path.resolve(process.argv[2]||'.');const today=new Date(process.argv[3]||Date.now());
const d=JSON.parse(fs.readFileSync(path.join(root,'radar.json'),'utf8')),jobs=JSON.parse(fs.readFileSync(path.join(root,'jobs.json'),'utf8')),app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const MON={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12,gennaio:1,febbraio:2,marzo:3,aprile:4,maggio:5,giugno:6,luglio:7,agosto:8,settembre:9,ottobre:10,novembre:11,dicembre:12};
const W={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,uno:1,una:1,un:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10};
const nums=s=>(String(s).replace(/<[^>]*>/g,' ').replace(/(\d)[.,](?=\d{3}\b)/g,'$1').replace(/(\d),(\d)/g,'$1.$2').match(/\d+(\.\d+)?/g)||[]).filter(x=>+x>10).sort().join(' ');
let n=0;const say=(k,m)=>{n++;console.log(k+': '+m)};
const pair=(where,en,it)=>{if(en&&it&&nums(en)!==nums(it))say('numbers differ EN/IT',where+' | '+nums(en)+' | '+nums(it))};
const walk=(o,p)=>{if(!o||typeof o!=='object')return;if(o.it&&typeof o.it==='object')for(const k in o.it)if(typeof o[k]==='string'&&typeof o.it[k]==='string')pair(p+'.'+(o.id||o.name||o.title||'')+'.'+k,o[k],o.it[k]);for(const k in o)if(k.endsWith('It')&&typeof o[k]==='string'&&typeof o[k.slice(0,-2)]==='string')pair(p+'.'+(o.id||'')+'.'+k,o[k.slice(0,-2)],o[k]);for(const k in o)walk(o[k],p+'.'+(o[k]&&o[k].id||k))};walk(d,'radar');
// tr('english','italian') pairs in app.js with plain quotes
for(const m of app.matchAll(/tr\('((?:[^'\\]|\\.)*)',\s*'((?:[^'\\]|\\.)*)'\)/g))pair('app.js',m[1],m[2]);
// page intros
const pi=JSON.parse(fs.readFileSync(path.join(root,'scripts/pages-it.json'),'utf8'));for(const k in pi){const x=pi[k];if(x&&x.en&&x.it)pair('pages-it.'+k,JSON.stringify(x.en),JSON.stringify(x.it))}
// numbers of adverts written by hand
const sites=fs.readFileSync(path.join(root,'index.html'),'utf8')+app+JSON.stringify(d.topics);for(const m of sites.matchAll(/(?:sample of|campione di|of|su) (\d\d) (?:public|annunci|ads|adverts)/g))if(![25,d.jobSample.n,jobs.n,51,52].includes(+m[1]))say('advert total',m[0]);
// rules
const all=JSON.stringify(d);for(const m of all.matchAll(/.{40}(?:we|I) (?:have )?(?:tested|installed|watched) .{40}/g))if(!/not/.test(m[0]))say('claims a test',m[0]);
for(const c of d.courses){if(/€|EUR|\$|£/.test(c.cost||'')&&!/19650|11337|certificazione/i.test(c.name))say('price on a course',c.name+' '+c.cost);if(/[?&](ref|aff|affiliate|coupon|couponCode|deal_code|ranMID)=/i.test(c.url))say('affiliate or coupon link',c.url)}
for(const t of d.tools)if(/[?&](ref|aff|affiliate|coupon)=/i.test(t.url||''))say('affiliate link',t.name);
// things that go out of date
const M=/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})/g;
for(const x of d.italyNow.items)for(const m of (x.status+' '+x.text+' '+(x.end||'')).matchAll(M)){const t=new Date(Date.UTC(m[3],MON[m[2].toLowerCase()]-1,m[1]));if(t<today&&/open|until|to \d/.test(x.status+x.text)&&/open for/i.test(x.status)&&t>new Date(x.date))say('passed deadline still open',x.title)}
for(const x of d.italyNow.items)if(x.kind==='event'&&new Date(x.end||x.date)<today)say('past event',x.title);
const age=(x)=>Math.round((today-new Date(x))/864e5);if(age(d.lastReview)>16)say('review late',d.lastReview);if(age(jobs.date||d.jobSample.date)>35)say('adverts old',jobs.date||d.jobSample.date);
for(const k of ['courses','tools','videos'])for(const c of d[k])if(!c.checked||age(c.checked)>90)say('not checked for 90 days',k+' '+(c.name||c.title));
const dup=(a,f,k)=>{const s={};for(const x of a){const u=f(x);if(u&&s[u])say('listed twice',k+' '+u);s[u]=1}};dup(d.courses,c=>c.url,'course');dup(d.videos,c=>c.id,'video');dup(d.tools,c=>c.url,'tool');
console.log(n?n+' to look at':'nothing to look at');
