// Dois amigos simulados falando com o servidor que roda dentro do APK.
import assert from 'node:assert/strict';import Data from '../src/data.js';
const U='http://127.0.0.1:8797',api=async(b,h={})=>{const r=await fetch(U+'/api',{method:'POST',headers:{'Content-Type':'application/json',...h},body:JSON.stringify(b)});return {s:r.status,...await r.json().catch(()=>({}))}};
assert.match(await (await fetch(U+'/')).text(),/Golaço/);const p=await api({action:'ping'});assert.equal(p.relayOk,true);console.log('ping',p);
const a=await api({action:'create',team:Data.randomTeam(),opts:{stadium:'lua'}}),b=await api({action:'join',code:a.code,team:Data.randomTeam()});assert.equal(b.state.opts.stadium,'lua');
const A={action:'relay',code:a.code,id:a.id,token:a.token},B={action:'relay',code:a.code,id:b.id,token:b.token};
await api({...A,out:[{k:1},{k:2}],f:{q:7},after:0});let r=await api({...B,out:[{k:3}],after:0});assert.deepEqual(r.in,[{k:1},{k:2}]);assert.deepEqual(r.f,{q:7});assert.equal(r.live,true);r=await api({...B,after:r.after});assert.deepEqual(r.in,[]);assert.equal(r.f,null);assert.deepEqual((await api({...A,after:0})).in,[{k:3}]);
assert.equal((await api({...A,token:'x'})).s,403);assert.equal((await api({action:'ping'},{Origin:'http://mal.com'})).s,403);assert.equal((await api({action:'join',code:a.code,team:Data.randomTeam()})).s,409);
const t=Date.now();for(let i=0;i<100;i++)await api({...A,f:{i},after:9});console.log('repasse médio',(Date.now()-t)/100,'ms');console.log('SERVIDOR_OK');
