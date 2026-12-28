// Junta tudo em um único index.html (site) e gera a versão para abrir sem servidor.
import fs from 'node:fs';import {createHash} from 'node:crypto';
const r=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64');
const fonts=`@font-face{font-family:"Titan One";src:url(data:font/woff2;base64,${b64('fonts/titan-one-latin-400-normal.woff2')}) format("woff2")}@font-face{font-family:"Baloo 2";font-weight:400 800;src:url(data:font/woff2;base64,${b64('fonts/baloo-2-latin-wght-normal.woff2')}) format("woff2")}`;
const js=['vendor/qrcode.js','src/data.js','src/engine.js','src/figures.js','src/render.js','src/audio.js','src/penalty.js','src/net.js','src/app.js'].map(r).join('\n').replace(/<\/script/gi,'<\\/script');
const make=(head,pre='')=>r('src/index.html').replace('<!--CABECA-->',()=>head).replace('/*CSS*/',()=>r('src/style.css').replace('/*FONTES*/',()=>fonts)).replace('/*JS*/',()=>pre+js);
const site=make('<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png"><meta property="og:title" content="Golaço! Futebol da turma"><meta property="og:description" content="Monte seu time e venha jogar!"><meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:image" content="https://jogogolaco.netlify.app/convite.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Golaço! Futebol da turma"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://jogogolaco.netlify.app/convite.jpg">');
fs.mkdirSync('public',{recursive:true});fs.writeFileSync('public/index.html',site);
fs.writeFileSync('public/manifest.webmanifest',JSON.stringify({id:'/',name:'Golaço! Futebol da turma',short_name:'Golaço!',start_url:'/',scope:'/',display:'fullscreen',background_color:'#0c5a2c',theme_color:'#0c5a2c',lang:'pt-BR',icons:[192,512].map(s=>({src:`/icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png',purpose:'any'}))},null,1));
const v=createHash('sha256').update(site).digest('hex').slice(0,10);
fs.writeFileSync('public/sw.js',`// Guarda o jogo no aparelho para abrir sem internet.
const C='golaco-${v}',F=['/','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname==='/api')return;const nav=e.request.mode==='navigate';
 e.respondWith(nav?Promise.race([fetch(e.request),new Promise((_,r)=>setTimeout(r,3000))]).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('/',k))}return r}).catch(()=>caches.match('/')):caches.match(e.request).then(r=>r||fetch(e.request)))});
`);
fs.mkdirSync('avulso',{recursive:true});fs.writeFileSync('avulso/golaco.html',make('','window.GOLACO_SEM_SERVIDOR=true;'));
console.log('index.html',(site.length/1024|0)+' KB','versão',v);
