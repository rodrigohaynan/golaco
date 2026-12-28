// Monta os arquivos do APK a partir do mesmo código do site.
import fs from 'node:fs';import path from 'node:path';
const out=process.argv[2],read=f=>fs.readFileSync(f,'utf8');fs.mkdirSync(path.join(out,'web'),{recursive:true});
for(const f of ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','convite.jpg'])fs.copyFileSync('public/'+f,path.join(out,'web',f));
const room=read('room.mjs').replace(/^import [^;]*;\s*$/gm,'').replace(/^export (?=(?:async )?function|const|let)/gm,'');if(/^\s*(import|export)\s/m.test(room))throw Error('room.mjs não convertido');
const engine=`${read('src/data.js')}
function randomBytes(n){const a=new Uint8Array(n);crypto.getRandomValues(a);return {toString(){return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')}}}
function randomInt(n){const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n}
${room}
const salas=new Map();
globalThis.nativeDispatch=raw=>{try{for(const [k,r] of salas)if(Date.now()-r.touched>ROOM_LIFE)salas.delete(k);return JSON.stringify({status:200,body:handle(JSON.parse(raw),salas,{relay:true})})}catch(e){return JSON.stringify({status:e.status||500,body:{error:e.status?e.message:'Erro no servidor local.'}})}};`;
fs.writeFileSync(path.join(out,'engine.js'),engine);fs.writeFileSync(path.join(out,'engine.html'),'<!doctype html><meta charset="utf-8"><script>'+engine.replace(/<\/script/gi,'<\\/script')+'</script>');
