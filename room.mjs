import {randomBytes,randomInt} from 'node:crypto';
import Data from './src/data.js';
// Salas de dois jogadores. Guarda times, aperto de mãos (WebRTC) e, no servidor local, repassa o jogo.
export const ROOM_LIFE=2*3600000,STALE=45000;
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',fail=(m,s=400)=>{throw Object.assign(new Error(m),{status:s})},id=n=>randomBytes(n).toString('hex');
const team=t=>{const x=Data.cleanTeam(t),bad=Data.rudeTeam(x);if(bad)fail('Troque o nome "'+bad+'" por outro mais legal.',422);return x};
const opts=o=>{o=o&&typeof o==='object'?o:{};const pick=(v,l,d)=>l.includes(v)?v:d;return {stadium:pick(o.stadium,Data.STADIUMS.map(s=>s.id),'campinho'),ball:pick(o.ball,Data.BALLS.map(b=>b.id),'classica'),dur:pick(o.dur,[60,120,180,300],120),n:o.n===3?3:5,rain:!!o.rain,crazy:!!o.crazy}};
const seat=(t,now)=>({id:id(6),token:id(20),team:team(t),seen:now});
const view=(r,me)=>({code:r.code,opts:r.opts,teams:[r.host?.team||null,r.guest?.team||null],host:!!r.host,peer:(me===r.host?r.guest:r.host)?.id||null});
export function handle(b,rooms,{relay=false,ice=[]}={},now=Date.now()){
 if(!b||typeof b!=='object'||Array.isArray(b))fail('Pedido inválido.');
 if(b.action==='ping')return {ok:true,relayOk:relay};
 if(b.action==='create'){let code;do code=Array.from({length:5},()=>ABC[randomInt(ABC.length)]).join('');while(rooms.has(code));
  const r={code,opts:opts(b.opts),host:seat(b.team,now),guest:null,sig:[],n:0,touched:now};rooms.set(code,r);return {code,id:r.host.id,token:r.host.token,ice,state:view(r,r.host)}}
 const code=String(b.code||'').trim().toUpperCase(),r=rooms.get(code);if(!r||now-r.touched>ROOM_LIFE)fail('Sala não encontrada. Confira o código.',404);
 if(r.guest&&now-r.guest.seen>STALE){r.guest=null;r.sig=[]}if(r.host&&now-r.host.seen>STALE*2)r.host=null;
 if(b.action==='join'){
  if(!r.host)fail('Quem criou esta sala já saiu.',404);
  if(r.guest&&r.guest.id===b.id&&r.guest.token===b.token){r.guest=seat(b.team,now)} // atualizou a página: mesma vaga, conexão nova
  else if(r.guest)fail('A sala já tem dois jogadores.',409);else r.guest=seat(b.team,now);
  r.sig=[];r.touched=now;return {code,id:r.guest.id,token:r.guest.token,ice,state:view(r,r.guest)}}
 const me=[r.host,r.guest].find(p=>p&&p.id===b.id&&p.token===b.token);if(!me)fail('Sua vaga nesta sala terminou. Entre de novo.',403);
 const you=me===r.host?r.guest:r.host;
 if(b.action!=='relay'&&now-me.seen>8000){me.seen=now;r.touched=now}
 if(b.action==='poll'){const after=Number(b.after)||0;if(me===r.guest&&!r.host)fail('Quem criou a sala saiu.',404);return {state:view(r,me),relayOk:relay,sig:r.sig.filter(m=>m.to===me.id&&m.n>after).map(m=>({n:m.n,d:m.d}))}}
 if(b.action==='signal'){const d=b.d;if(!you||!d||!['offer','answer'].includes(d.t)||typeof d.sdp!=='string'||d.sdp.length>9000)fail('Pedido inválido.');r.sig=[...r.sig.filter(m=>m.to!==you.id),{n:++r.n,to:you.id,d:{t:d.t,sdp:d.sdp}}];return {ok:true}}
 if(b.action==='leave'){if(me===r.guest){r.guest=null;r.sig=[]}else r.host=null;if(!r.host&&!r.guest)rooms.delete(code);return {ok:true}}
 if(b.action==='relay'){if(!relay)fail('Indisponível.',404);me.seen=r.touched=now;if(!me.box)me.box=[];me.mn=me.mn||0;const after=Number(b.after)||0;
  me.box=me.box.filter(m=>m.n>after);if(you&&Array.isArray(b.out)){you.box=you.box||[];you.mn=you.mn||0;for(const m of b.out.slice(0,20))you.box.push({n:++you.mn,m});you.box=you.box.slice(-60)}
  if(b.f&&you)you.fast=b.f;const f=me.fast||null;me.fast=null;return {in:me.box.map(m=>m.m),after:me.mn,f,live:!!you&&now-you.seen<4000}}
 fail('Ação desconhecida.',404);
}
