import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,mkdir,copyFile,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {resolve,dirname,sep} from 'node:path';import {spawnSync,spawn} from 'node:child_process';
import {pages,assets} from '../scripts/site-files.mjs';import {comingSoonMode} from '../scripts/coming-soon.mjs';
const root=new URL('../',import.meta.url);
test('Coming Soon : flag strict, formulaire accessible et preloader original',async()=>{
 assert.equal(comingSoonMode(undefined),false);assert.equal(comingSoonMode('false'),false);assert.equal(comingSoonMode('true'),true);for(const bad of ['','1','TRUE'])assert.throws(()=>comingSoonMode(bad));
 const html=await readFile(new URL('coming-soon.html',root),'utf8'),home=await readFile(new URL('index.html',root),'utf8');
 const preloader=value=>{const x=value.replace(/\r\n/g,'\n'),start=x.indexOf('<div id="thefounder-preloader"');return x.slice(start,x.indexOf('\n<div class="',start)).trim();};
 assert.equal(preloader(html),preloader(home));
 for(const key of ['first_name','last_name','email','phone','consent'])assert.ok(html.includes(`name="${key}"`));
 assert.match(html,/autocomplete="given-name"/);assert.match(html,/autocomplete="family-name"/);assert.match(html,/name="consent" type="checkbox" required/);
 assert.doesNotMatch(html,/user-scalable=no|maximum-scale=1|[\u2190-\u21ff\u2700-\u27ff]/u);
 assert.match(html,/linkedin.com\/company\/thefounder-ma/);assert.match(await readFile(new URL('assets/coming-soon.css',root),'utf8'),/font-size:16px/);
});
test('Coming Soon : export sans vitrine, anciennes routes bloquées et retour complet au mode normal',async()=>{
 const dir=await mkdtemp(resolve(tmpdir(),'thefounder-coming-'));
 try{
  for(const file of [...pages,...assets,'coming-soon.html','package.json','scripts/build.mjs','scripts/site-files.mjs','scripts/coming-soon.mjs','scripts/dev-server.mjs']){await mkdir(dirname(resolve(dir,file)),{recursive:true});await copyFile(new URL(file,root),resolve(dir,file));}
  await mkdir(resolve(dir,'config'));const release={siteOrigin:'https://example.invalid',publicationApproved:true,legalApproved:true,privacyApproved:true,brandUseApproved:true,diagnosticPrivacyApproved:true,comingSoonApproved:false};
  const save=()=>writeFile(resolve(dir,'config/release.json'),JSON.stringify(release));await save();
  const run=(mode,prod=false)=>spawnSync(process.execPath,['scripts/build.mjs',...(prod?['--production']:[])],{cwd:dir,encoding:'utf8',env:{...process.env,VERCEL_ENV:'',VERCEL_TARGET_ENV:'',COMING_SOON_MODE:mode,THEFOUNDER_INTAKE_URL:'https://intake.example.invalid/diagnostic',THEFOUNDER_TURNSTILE_SITE_KEY:'fixture-public-key',THEFOUNDER_WAITLIST_URL:'https://intake.example.invalid/waitlist',THEFOUNDER_WAITLIST_SITE_KEY:'fixture-public-key'}});
  let result=run('true',true);assert.notEqual(result.status,0);assert.match(result.stderr,/comingSoonApproved/);
  release.comingSoonApproved=true;await save();result=run('true',true);assert.equal(result.status,0,result.stderr);
  const manifest=JSON.parse(await readFile(resolve(dir,'dist/build-manifest.json'))),adapter=JSON.parse(await readFile(resolve(dir,'.vercel/output/config.json')));
  assert.equal(manifest.comingSoon,true);assert.ok(!manifest.files.includes('diagnostic.html'));assert.ok(!manifest.files.includes('assets/diagnostic.js'));assert.ok(!manifest.files.includes('assets/site.js'));
  const index=await readFile(resolve(dir,'dist/index.html'),'utf8');assert.match(index,/<title>TheFounder — Coming Soon<\/title>/);assert.doesNotMatch(index,/class="hero|tf-stack-tool|site-shell/);assert.ok(index.includes('rel="canonical" href="https://example.invalid/"'));
  const sitemap=await readFile(resolve(dir,'dist/sitemap.xml'),'utf8');assert.equal((sitemap.match(/<url>/g)||[]).length,3);assert.ok(!sitemap.includes('/diagnostic'));
  for(const url of ['/solutions','/solutions.html','/diagnostic','/departements','/contact'])assert.ok(adapter.routes.some(r=>r.src&&new RegExp(r.src).test(url)&&r.status===302&&r.headers.Location==='/'),url);
  const files=await readdir(resolve(dir,'.vercel/output/static'));assert.ok(!files.includes('solutions.html'));assert.ok(!files.includes('config'));
  const server=spawn(process.execPath,['scripts/dev-server.mjs','--dist'],{cwd:dir,env:{...process.env,PORT:'4197'},stdio:['ignore','pipe','pipe']});
  try{await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no);});for(const path of ['/solutions','/solutions.html','/diagnostic','/realisations','/fondateur']){const r=await fetch('http://127.0.0.1:4197'+path,{redirect:'manual'});assert.equal(r.status,302,path);assert.equal(r.headers.get('location'),'/');}assert.equal((await fetch('http://127.0.0.1:4197/crm',{redirect:'manual'})).status,307);assert.equal((await fetch('http://127.0.0.1:4197/mentions-legales')).status,200);assert.equal((await fetch('http://127.0.0.1:4197/assets/site.js')).status,404);}finally{server.kill();}
  result=run('false');assert.equal(result.status,0,result.stderr);const restored=await readFile(resolve(dir,'dist/index.html'),'utf8');assert.match(restored,/tf-stack-tool/);assert.doesNotMatch(restored,/Stay tuned/);assert.ok((await readdir(resolve(dir,'dist'))).includes('diagnostic.html'));
 }finally{const absolute=resolve(dir);assert.ok(absolute.startsWith(resolve(tmpdir())+sep)&&absolute.includes('thefounder-coming-'));await rm(absolute,{recursive:true,force:true});}
});
