// Serves the repository on a free local port, for the checks in this folder.
const http = require('http'), fs = require('fs'), path = require('path');
const mime = {html:'text/html',js:'text/javascript',json:'application/json',css:'text/css',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2',xml:'text/xml',txt:'text/plain'};
exports.serve = root => new Promise(ok => {
  const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end('404'); }
    r.writeHead(200, {'content-type': mime[f.split('.').pop()] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
  }).listen(0, () => ok({base: 'http://localhost:' + s.address().port, close: () => s.close()}));
});
