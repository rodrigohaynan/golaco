'use strict';
// Partida com amigo em outro aparelho. A sala guarda só código, times e o aperto de mãos;
// durante o jogo os dois aparelhos conversam direto (WebRTC) ou, na rede local, pelo servidor da sala.
const Net=(()=>{
let S=null,base='';const OFF=!!window.GOLACO_SEM_SERVIDOR,SITE='https://jogogolaco.netlify.app';
async function api(body,at=base){let r;try{r=await fetch(at+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'})}catch{throw Error('Sem conexão. Confira a internet ou o Wi-Fi.')}
 let j=null;try{j=await r.json()}catch{}if(!r.ok||!j){const e=Error(j?.error||'O servidor não respondeu. Tente de novo.');e.status=r.status;throw e}return j}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const keep=(s)=>{try{s?sessionStorage.setItem('golaco-sala',JSON.stringify({code:s.code,id:s.id,token:s.token,host:s.host})):sessionStorage.removeItem('golaco-sala')}catch{}};
function saved(){try{return JSON.parse(sessionStorage.getItem('golaco-sala')||'null')}catch{return null}}
// cb: room(state), open(), msg(m), lost(), fail(text)
async function start(host,data,cb){
 stop(true);const old=saved();const body=host?{action:'create',team:data.team,opts:data.opts}:{action:'join',code:data.code,team:data.team};if(!host&&old&&old.code===data.code&&!old.host){body.id=old.id;body.token=old.token}
 const r=await api(body);const s=S={...r,base,host,cb,sig:0,pc:null,fast:null,rel:null,open:false,relay:false,dead:false,peer:null,out:[],f:null,seen:0};keep(s);cb.room(r.state);loop(s);return r}
async function loop(s){
 let bad=0;while(S===s&&!s.dead){
  try{const r=await api({action:'poll',code:s.code,id:s.id,token:s.token,after:s.sig});bad=0;if(S!==s)return;s.cb.room(r.state);
   for(const m of r.sig){s.sig=Math.max(s.sig,m.n);await signal(s,m.d).catch(()=>{})}
   const peer=r.state.peer;if(s.host&&peer&&peer!==s.peer){s.peer=peer;offer(s)}
   if(!peer&&s.peer){s.peer=null;if(!s.open)close(s)}
   if(!s.open&&peer&&r.relayOk){s.wait=s.wait||Date.now();if(Date.now()-s.wait>2500)relay(s)}
   if(!s.open&&peer&&!r.relayOk){s.wait=s.wait||Date.now();if(Date.now()-s.wait>25000){s.wait=Date.now();s.cb.fail('Os aparelhos não conseguiram se conectar direto. Coloquem os dois no mesmo Wi-Fi e tentem de novo.')}}
  }catch(e){if(S!==s)return;if(e.status===403||e.status===404){s.dead=true;s.cb.fail(e.message);return}if(++bad===4)s.cb.fail(e.message)}
  await sleep(s.open?12000:document.hidden?5000:1300)}}
function peerConn(s){s.pc?.close();const pc=s.pc=new RTCPeerConnection({iceServers:s.ice||[]});pc.onconnectionstatechange=()=>{if(pc!==s.pc)return;if(['failed','closed'].includes(pc.connectionState)&&s.open&&!s.relay)lost(s);if(pc.connectionState==='disconnected')setTimeout(()=>{if(pc===s.pc&&pc.connectionState!=='connected'&&s.open&&!s.relay)lost(s)},5000)};return pc}
function chan(s,ch){if(ch.label==='r')s.rel=ch;else s.fast=ch;ch.onopen=()=>{if(s.rel?.readyState==='open'&&s.fast?.readyState==='open'&&!s.open)ready(s)};ch.onmessage=e=>{let m;if(typeof e.data!=='string'||e.data.length>9000)return;try{m=JSON.parse(e.data)}catch{return}if(m&&typeof m==='object'){s.seen=Date.now();s.cb.msg(m)}}}
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
const post=(s,d)=>api({action:'signal',code:s.code,id:s.id,token:s.token,d});
async function offer(s){if(!window.RTCPeerConnection)return;try{const pc=peerConn(s);chan(s,pc.createDataChannel('r'));chan(s,pc.createDataChannel('f',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await gathered(pc);if(pc===s.pc)await post(s,{t:'offer',sdp:pc.localDescription.sdp})}catch{}}
async function signal(s,d){
 if(d?.t==='offer'&&!s.host&&window.RTCPeerConnection){const pc=peerConn(s);pc.ondatachannel=e=>chan(s,e.channel);await pc.setRemoteDescription({type:'offer',sdp:d.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(pc===s.pc)await post(s,{t:'answer',sdp:pc.localDescription.sdp})}
 if(d?.t==='answer'&&s.host&&s.pc?.signalingState==='have-local-offer')await s.pc.setRemoteDescription({type:'answer',sdp:d.sdp})}
function ready(s){s.open=true;s.wait=0;s.seen=Date.now();s.cb.open();s.dog=setInterval(()=>{if(S!==s||!s.open)return clearInterval(s.dog);if(!s.relay)send({k:'z'},true);if(Date.now()-s.seen>7000)lost(s)},1000)}
async function relay(s){if(s.relay||s.open)return;s.relay=true;ready(s);let after=0,bad=0;
 while(S===s&&s.relay){const t=performance.now(),out=s.out.splice(0,20),f=s.f;s.f=null;try{const r=await api({action:'relay',code:s.code,id:s.id,token:s.token,out,f,after});bad=0;after=r.after;if(r.live)s.seen=Date.now();for(const m of r.in)s.cb.msg(m);if(r.f)s.cb.msg(r.f)}catch{s.out.unshift(...out);if(++bad>20)return lost(s);await sleep(200)}
  await sleep(Math.max(4,40-(performance.now()-t)))}}
function close(s){s.pc?.close();s.pc=s.fast=s.rel=null;s.open=false;s.relay=false;clearInterval(s.dog)}
function lost(s){if(S!==s||!s.open)return;close(s);s.peer=null;s.wait=0;s.cb.lost()}
function send(m,fast=false){const s=S;if(!s?.open)return;if(s.relay){if(fast)s.f=m;else s.out.push(m);return}const ch=fast?s.fast:s.rel;if(ch?.readyState==='open'&&(!fast||ch.bufferedAmount<20000))try{ch.send(JSON.stringify(m))}catch{}}
function stop(quiet){const s=S;S=null;if(!s)return;if(!quiet||true)api({action:'leave',code:s.code,id:s.id,token:s.token},s.base).catch(()=>{});close(s);keep(null)}
const ping=(at='')=>OFF?Promise.resolve(null):api({action:'ping'},at).catch(()=>null);
return {OFF,SITE,use(b){stop();base=b},get base(){return base},start,stop,send,ping,saved,get on(){return S},get open(){return !!S?.open}};
})();
