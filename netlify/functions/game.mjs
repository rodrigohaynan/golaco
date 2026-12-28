import {getStore} from '@netlify/blobs';
import {cloudAction} from '../../cloud.mjs';
export const config={path:'/api'};
// ICE_SERVERS (opcional): JSON com servidores TURN próprios para redes que bloqueiam conexão direta.
let ice=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
try{if(process.env.ICE_SERVERS)ice=JSON.parse(process.env.ICE_SERVERS)}catch{console.error('ICE_SERVERS inválido')}
// O aplicativo Android abre o jogo de dentro do próprio celular e usa as salas deste site.
const APP='http://127.0.0.1:8797';
export default async function handler(req){
 const cors=req.headers.get('origin')===APP?{'Access-Control-Allow-Origin':APP,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST','Vary':'Origin'}:{};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 const send=(d,status=200)=>Response.json(d,{status,headers:{...cors,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(req.method!=='POST')return send({error:'Método não permitido.'},405);
 try{const raw=await req.text();if(raw.length>16384)return send({error:'Pedido muito grande.'},413);let b;try{b=JSON.parse(raw)}catch{return send({error:'JSON inválido.'},400)}
  return send(await cloudAction(getStore({name:'golaco-salas-v1',consistency:'strong'}),b,{ice}));
 }catch(e){if(!e.status)console.error('Golaço API',e);return send({error:e.status?e.message:'Erro interno. Tente de novo.'},e.status||500)}
}
