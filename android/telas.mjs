// Dirige a página dentro do APK pelo depurador do WebView, quando disponível, ou por toques.
import {execFileSync} from 'node:child_process';
const [,,adb,out]=process.argv,sh=(...a)=>execFileSync(adb,['shell',...a]).toString(),wait=ms=>new Promise(r=>setTimeout(r,ms)),fs=await import('node:fs');
const foto=n=>fs.writeFileSync(`${out}/${n}.png`,execFileSync(adb,['exec-out','screencap','-p'],{maxBuffer:5e7}));
const size=sh('wm','size').match(/(\d+)x(\d+)/),W=+size[1],H=+size[2],tap=(x,y)=>sh('input','tap',Math.round(W*x),Math.round(H*y));
tap(.5,.565);await wait(2000);foto('2-nomes');
for(let i=0;i<3;i++){tap(.5,.92);await wait(2200)}foto('3-estadio');tap(.5,.92);await wait(4000);foto('4-como-joga');
const L=(x,y)=>sh('input','tap',Math.round(H*x),Math.round(W*y));L(.5,.8);await wait(3500);foto('5-partida');
sh('input','swipe',...[H*.12,W*.75,H*.2,W*.75,2500].map(v=>String(Math.round(v))));foto('6-correndo');sh('input','keyevent','4');await wait(1200);foto('7-voltar');
