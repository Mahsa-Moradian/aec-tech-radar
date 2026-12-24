'use strict';
// Builds it/index.html, the Italian home page, from index.html and the Italian texts (IT_STATIC) in app.js.
// Used by build-pages.js, so the two home pages always have the same layout.
const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);

// a small reader for our own HTML: every element with its position in the text
function parse(html){
  const top = {tag: '#root', kids: [], attrs: {}}, stack = [top];
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(script|style)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi;
  for (let m; (m = re.exec(html));){
    if (!m[4]) continue;
    const tag = m[4].toLowerCase();
    if (m[3]){
      const i = stack.map(e => e.tag).lastIndexOf(tag);
      if (i > 0){ stack[i].innerEnd = m.index; stack.length = i; }
      continue;
    }
    const attrs = {};
    for (const a of m[5].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    const el = {tag, attrs, kids: [], parent: stack[stack.length - 1], innerStart: re.lastIndex};
    el.parent.kids.push(el);
    if (!VOID.has(tag) && !m[5].endsWith('/')) stack.push(el);
  }
  return top;
}

// the kinds of selector used in IT_STATIC: tag, #id, .class, [name=value], :last-child, "a b" and "a > b"
function matchOne(el, part){
  const bits = part.match(/^[a-z][\w-]*|#[\w-]+|\.[\w-]+|\[[\w-]+=[^\]]+\]|:last-child/gi) || [];
  if (bits.join('') !== part) throw new Error('selector not supported: ' + part);
  return bits.every(b => {
    if (b[0] === '#') return el.attrs.id === b.slice(1);
    if (b[0] === '.') return (el.attrs.class || '').split(/\s+/).includes(b.slice(1));
    if (b[0] === '['){ const [k, v] = b.slice(1, -1).split('='); return el.attrs[k] === v.replace(/["']/g, ''); }
    if (b === ':last-child') return el.parent.kids[el.parent.kids.length - 1] === el;
    return el.tag === b;
  });
}
function matches(el, parts){
  if (!el.parent || !matchOne(el, parts[parts.length - 1])) return false;
  if (parts.length === 1) return true;
  const child = parts[parts.length - 2] === '>', rest = parts.slice(0, child ? -2 : -1);
  if (child) return matches(el.parent, rest);
  for (let p = el.parent; p; p = p.parent) if (matches(p, rest)) return true;
  return false;
}
function find(node, parts){
  for (const k of node.kids){ if (matches(k, parts)) return k; const r = find(k, parts); if (r) return r; }
  return null;
}

function once(html, re, to, what){
  if (!re.test(html)) throw new Error('index.html: could not find ' + what);
  return html.replace(re, () => to);
}

function italianHome({html, appJs, base, texts}){
  const blocks = [...appJs.matchAll(/^(?:const IT_STATIC = |Object\.assign\(IT_STATIC, )(\{.*\})\)?;$/gm)];
  if (!blocks.length) throw new Error('could not find IT_STATIC in app.js');
  const it = Object.assign({}, ...blocks.map(b => JSON.parse(b[1])));
  // same order as app.js; read the page again each time because positions move
  for (const [sel, text] of Object.entries(it)){
    const el = find(parse(html), sel.split(/\s+/));
    if (!el || el.innerEnd === undefined) throw new Error('Italian text without a place in index.html: ' + sel);
    html = html.slice(0, el.innerStart) + text + html.slice(el.innerEnd);
  }
  const {title, desc, ogDesc, ogAlt} = texts, a = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  html = once(html, /<html lang="en">/, '<html lang="it" data-root="../">', '<html lang="en">');
  html = once(html, /<title>[^<]*<\/title>/, `<title>${a(title)}</title>`, 'the title');
  html = once(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${a(desc)}">`, 'the description');
  html = once(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${base}it/">`, 'the canonical link');
  html = once(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${a(title)}">`, 'og:title');
  html = once(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${a(ogDesc)}">`, 'og:description');
  html = once(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${base}it/">\n<meta property="og:locale" content="it_IT">`, 'og:url');
  html = once(html, /<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="${a(ogAlt)}">`, 'og:image:alt');
  const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/, found = ld.exec(html);
  if (!found) throw new Error('index.html: could not find the JSON-LD block');
  const j = {...JSON.parse(found[1]), url: base + 'it/', description: desc, inLanguage: 'it'};
  html = html.replace(ld, () => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`);
  // files live one folder up; the Italian guides are next to this page
  html = html.replace(/(<[a-z][^>]*?\s(?:src|href)=")(?!#|\/|[a-z][a-z0-9+.-]*:)([^"]+)"/gi, (all, pre, u) => pre + (u.startsWith('it/') ? u.slice(3) : '../' + u) + '"');
  return html.replace(/^<!doctype html>\n/i, d => d + '<!-- Generated by scripts/build-pages.js from index.html and app.js; do not edit by hand -->\n');
}
module.exports = {italianHome};
