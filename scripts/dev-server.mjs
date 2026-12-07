import http from 'node:http';
import {readFile, realpath, stat} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {publicFiles, securityHeaders, routedPages, cleanUrlForPage} from './site-files.mjs';
const root = resolve(fileURLToPath(new URL('..', import.meta.url)), process.argv.includes('--dist') ? 'dist' : '.');
let builtManifest={};if(process.argv.includes('--dist'))builtManifest=JSON.parse(await readFile(resolve(root,'build-manifest.json'),'utf8'));
const comingSoon=builtManifest.comingSoon===true;
const builtHeaders = process.argv.includes('--dist') ? JSON.parse(await readFile(resolve(root, 'build-manifest.json'), 'utf8')).headers : {};
const allow = new Set(comingSoon?builtManifest.files.filter(x=>!['_headers','build-manifest.json'].includes(x)):[...publicFiles,'sitemap.xml']);
const routes = new Map(routedPages.map(file => [cleanUrlForPage(file), file]));
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
const port = Number(process.env.PORT || 4173);
const server = http.createServer(async (req,res) => {
  const headers = {...securityHeaders, ...builtHeaders, 'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'};
  // This server is loopback HTTP only. WebKit otherwise upgrades its local assets to
  // HTTPS, where no TLS listener exists. The generated Vercel policy stays intact.
  headers['Content-Security-Policy']=headers['Content-Security-Policy'].replace(/; upgrade-insecure-requests/g,'');
  const send = (status,body,type='text/plain; charset=utf-8') => {
    if(type.startsWith('text/html'))body=(Buffer.isBuffer(body)?body.toString('utf8'):body).replace(/; upgrade-insecure-requests/g,'');
    res.writeHead(status,{...headers,'Content-Type':type});res.end(req.method === 'HEAD' ? undefined : body);
  };
  if (!['GET','HEAD'].includes(req.method)) {res.setHeader('Allow','GET, HEAD');send(405,'Méthode non autorisée');return;}
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if (pathname.includes('\\') || pathname.includes('\0')) {send(400,'Adresse incorrecte');return;}
    const requestUrl = new URL(req.url,'http://localhost');
    const requestedFile = pathname.slice(1);
    if(comingSoon&&/^\/crm(?:\/|$)/.test(pathname)){res.writeHead(307,{...headers,Location:'https://thefounder-crm.vercel.app/'});res.end();return;}
    if(comingSoon&&routedPages.filter(file=>!['mentions-legales.html','confidentialite.html'].includes(file)).some(file=>[cleanUrlForPage(file),cleanUrlForPage(file)+'/', '/'+file].includes(pathname))){res.writeHead(302,{...headers,Location:'/'});res.end();return;}
    let redirect = null;
    if (pathname === '/index.html') redirect = '/';
    else if (routedPages.includes(requestedFile)) redirect = cleanUrlForPage(requestedFile);
    else if (pathname.endsWith('/') && routes.has(pathname.slice(0,-1))) redirect = pathname.slice(0,-1);
    if (redirect !== null) {
      res.writeHead(308,{...headers,Location:redirect+requestUrl.search});
      res.end();return;
    }
    const relative = pathname === '/' ? 'index.html' : (routes.get(pathname) || requestedFile);
    if (!allow.has(relative)) {send(404,await readFile(resolve(root,'404.html')),mime['.html']);return;}
    const file = await realpath(resolve(root,relative));
    if (!file.startsWith(root+sep) || !(await stat(file)).isFile()) {send(403,'Accès refusé');return;}
    send(relative === '404.html' ? 404 : 200,await readFile(file),mime[extname(file)] || 'application/octet-stream');
  } catch (error) {
    if (error instanceof URIError) {send(400,'Adresse incorrecte');return;}
    if (error.code === 'ENOENT') {send(404,await readFile(resolve(root,'404.html')),mime['.html']);return;}
    console.error(error.message);send(500,'Erreur interne');
  }
});
server.listen(port,'127.0.0.1',()=>console.log(`TheFounder : http://127.0.0.1:${port} — prévisualisation locale uniquement`));
