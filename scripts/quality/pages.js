// node scripts/quality/pages.js REPO [BASE_URL]   Opens every page and view, English and Italian, on a phone, a small phone, a computer and in dark mode. Reads only.
// Accessibility needs axe-core: npm i axe-core in a temporary folder, then AXE=…/axe.min.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');let base=process.argv[3]&&process.argv[3].replace(/\/$/,'');const {serve}=require('./serve.js');
const axeSrc=process.env.AXE?fs.readFileSync(process.env.AXE,'utf8'):'';
const out={};const add=(k,m)=>{(out[k]=out[k]||new Map()).set(m,((out[k].get(m))||0)+1)};
(async()=>{
let srv;if(!base){srv=await serve(root);base=srv.base}
const b=await chromium.launch();
const pages=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map(m=>m[1]);
const views=['start','mine','plan/road','plan/roadmap','plan/courses','plan/free','plan/paid','plan/videos','plan/radar','plan/saved','new/problems','new/tools','new/italy','ref/topics','ref/cert','ref/guides','ref/method','ref/week','about/story','about/policy','about/privacy'];
const targets=[...pages,...['/','/it/'].flatMap(h=>views.map(v=>h+'#'+v))];
const ids={},links=[],meta={};
const mk=async(o)=>{const c=await b.newContext(o);await c.route(u=>!u.href.startsWith(base),r=>r.abort());return c};
const confs=[['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['small',{viewport:{width:320,height:640},isMobile:true,hasTouch:true}],['desktop',{viewport:{width:1280,height:800}}],['dark',{viewport:{width:1280,height:800},colorScheme:'dark'}]];
await Promise.all(confs.map(async([cn,o])=>{const c=await mk({...o,locale:'en-GB'});
 for(const t of targets){const p=await c.newPage();const at=cn+' '+t;
  p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&add('console error',at+': '+m.text().slice(0,150)));p.on('pageerror',e=>add('script error',at+': '+e.message));p.on('response',r=>r.status()>=400&&add('missing file',r.url().replace(base,'')+' on '+t));
  const L=t.startsWith('/it/')?'it':'en';await p.addInitScript(l=>localStorage.setItem('aecLang',l),L);
  await p.goto(base+t);await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const vis=e=>e.checkVisibility()&&e.getClientRects().length;const T=document.body.innerText;
   return {over:document.documentElement.scrollWidth-innerWidth,h1:[...document.querySelectorAll('h1')].filter(vis).length,title:document.title,lang:document.documentElement.lang,bad:T.match(/.{0,30}\b(undefined|NaN|\[object)\b.{0,30}/g),
   desc:document.querySelector('meta[name=description]')?.content||'',canon:document.querySelector('link[rel=canonical]')?.href,alts:[...document.querySelectorAll('link[hreflang]')].map(a=>a.hreflang+' '+a.href),
   noalt:[...document.images].filter(i=>!i.hasAttribute('alt')).length,ids:[...document.querySelectorAll('[id]')].map(e=>e.id),dup:[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!==i),
   links:[...document.querySelectorAll('a[href]')].map(a=>a.href),blank:[...document.querySelectorAll('a[target=_blank]')].filter(a=>!/noopener|noreferrer/.test(a.rel)).length,
   tiny:[...new Set([...document.querySelectorAll('main *')].filter(e=>vis(e)&&!e.closest('svg')&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.tagName+'.'+e.className+' '+getComputedStyle(e).fontSize+' "'+e.textContent.trim().slice(0,25)+'"'))].slice(0,4),
   small:[...new Set([...document.querySelectorAll('main button,main a.btn,main select,main input,main summary,nav a')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.height<24||r.width<24}).map(e=>e.tagName+'.'+e.className+' "'+e.textContent.trim().slice(0,25)+'"'))].slice(0,4),
   h:document.documentElement.scrollHeight,words:T.split(/\s+/).length,json:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent)}});
  if(r.over>1)add('sideways scroll',at+' +'+r.over);if(r.h1!==1)add('h1 count',t+': '+r.h1);if(r.bad)add('broken text',t+': '+r.bad[0]);if(r.lang!==L)add('wrong lang',at+' '+r.lang);if(r.noalt)add('image without alt',t);if(r.dup.length)add('double id',t+': '+[...new Set(r.dup)]);if(r.blank)add('blank without noopener',t);
  for(const x of r.tiny)add('text under 12px',x);for(const x of r.small)add('tap target under 24px',cn+' '+x);
  if(cn==='phone'){ids[t.split('#')[0]]=new Set([...(ids[t.split('#')[0]]||[]),...r.ids]);links.push(...r.links.map(h=>[t,h]));(out._size=out._size||[]).push([t,r.h,r.words]);for(const j of r.json)try{JSON.parse(j)}catch{add('bad JSON-LD',t)}
   if(!t.includes('#')){meta[t]=r;if(r.desc.length<70||r.desc.length>200)add('description length',t+': '+r.desc.length);if(r.title.length>65)add('long title',t+': '+r.title.length);if(!r.canon||new URL(r.canon).pathname!==t)add('canonical',t+' -> '+r.canon)}}
  if(axeSrc&&cn!=='small'){await p.evaluate(axeSrc);const a=await p.evaluate(()=>axe.run(document,{resultTypes:['violations'],runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}));for(const v of a.violations)add('accessibility '+v.impact,`${v.id}: ${v.nodes[0].target} (${v.nodes.length}) ${cn} ${t} ${(v.nodes[0].any[0]||{}).message||''}`.slice(0,260))}
  await p.close()}
 await c.close()}));
for(const [t,m] of Object.entries(meta)){const seen=Object.entries(meta).filter(([u,x])=>u!==t&&(x.title===m.title||x.desc===m.desc));if(seen.length)add('same title or description',[t,seen[0][0]].sort().join(' = '));
 for(const a of m.alts){const [l,h]=a.split(' ');const q=new URL(h).pathname;if(!meta[q])add('hreflang to unknown page',t+' '+a);else if(!meta[q].alts.some(x=>new URL(x.split(' ')[1]).pathname===t))add('hreflang not mutual',t+' '+a)}}
const ext=new Set();for(const [t,h] of links){const u=new URL(h);if(u.origin!==base){if(/^http/.test(u.protocol))ext.add(h);continue}
 const f=path.join(root,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);if(!fs.existsSync(f))add('dead internal link',t+' -> '+u.pathname);
 else{const id=decodeURIComponent(u.hash.slice(1));if(id&&!/^\/(it\/)?$/.test(u.pathname)&&ids[u.pathname]&&!ids[u.pathname].has(id))add('dead anchor',t+' -> '+u.pathname+u.hash)
  if(/^\/(it\/)?$/.test(u.pathname)&&id&&!ids[u.pathname].has(id)&&!views.includes(id.split('?')[0])&&!['plan','new','ref','about'].includes(id.split('?')[0])&&!id.startsWith('skill/'))add('unknown view',t+' -> #'+id)}}
if(process.env.LINKS)fs.writeFileSync(process.env.LINKS,[...ext].join('\n'));
await b.close();srv&&srv.close();
const size=out._size;delete out._size;for(const k in out){console.log('== '+k+' ('+out[k].size+')');for(const [m] of [...out[k]].slice(0,14))console.log('  '+m)}
console.log('== longest on a phone');for(const s of size.sort((a,b)=>b[1]-a[1]).slice(0,8))console.log('  ',s[0],(s[1]/844).toFixed(1)+' screens',s[2]+' words');
console.log('pages and views',targets.length,'· outside links',ext.size,axeSrc?'':'· accessibility NOT checked (AXE missing)')})();
