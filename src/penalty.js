'use strict';
// Disputa de pênaltis: toque no gol para chutar, toque onde a bola vai para defender.
const Penalty=(()=>{
const {E,L,INK}=Fig,GWD=7.2,GHT=2.75;
function create(cv,o){ // o: teams, stadium, ball, level, rounds, say(text), event(k), done(score)
 const c=cv.getContext('2d'),S={sc:[0,0],log:[[],[]],turn:0,ph:'',t:0,T:0,cur:{x:0,y:1.3}};let W,H,dpr,u,bg,sp=[],over=false;
 const sideX=()=>W/2,GY=()=>H*.6;
 function resize(w,h,r){dpr=r;W=w*r;H=h*r;cv.width=W;cv.height=H;u=Math.min(W/11.5,H*.44/GHT);bg=Fig.canvas(W,H);Render.postcard(bg,o.stadium,Math.ceil(W),Math.ceil(H));const g=bg.getContext('2d'),q=Render.LOOK[o.stadium];g.fillStyle=q.g1;g.fillRect(0,GY(),W,H);g.fillStyle=q.g2;for(let i=-6;i<6;i+=2){g.beginPath();g.moveTo(W/2+i*u*1.3,GY());g.lineTo(W/2+(i+1)*u*1.3,GY());g.lineTo(W/2+(i+1)*u*3,H);g.lineTo(W/2+i*u*3,H);g.fill()}g.fillStyle=q.line;g.fillRect(0,GY()-u*.04,W,u*.09);
  sp=[0,1].map(t=>({gk:Fig.sprite(o.teams[t].players[0],o.teams[t].kit,true,Math.ceil(u*1.25)),pl:o.teams[t].players.slice(1).reverse().map(p=>Fig.sprite(p,o.teams[t].kit,false,Math.ceil(u*1.7)))}))}
 const kicker=()=>{const t=S.turn%2,n=S.log[t].length;return {t,s:sp[t].pl[n%4],p:o.teams[t].players[4-n%4]}};
 function go(ph){S.ph=ph;S.t=0;if(ph==='aim'){const k=kicker();S.tap=null;S.res=null;S.gx=0;o.say(k.t===0?`${k.p.name}, escolha o canto!`:`${k.p.name} vai chutar. Defenda!`);if(k.t===1)S.wait=1+Math.random()*.8}}
 const ring=()=>.28+.62*Math.abs(Math.sin(S.T*2.1));
 function shot(x,y,err){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*err;S.tx=x+Math.cos(a)*r;S.ty=Math.max(.15,y+Math.sin(a)*r);go('run')}
 function tapAt(px,py){ // coordenadas do palco em px CSS
  const x=(px*dpr-W/2)/u,y=(GY()-py*dpr)/u;act(Math.max(-4.6,Math.min(4.6,x)),Math.max(.1,Math.min(3.6,y)))}
 function act(x,y){const t=S.turn%2;if(over)return;
  if(t===0&&S.ph==='aim'&&S.t>.25){const st=o.teams[0].players[4-S.log[0].length%4].st.chu;shot(x,y,ring()*(1.35-.14*st));const lv=[.3,.42,.52][o.level],same=Math.random()<lv;S.kx=same?Math.max(-2.7,Math.min(2.7,S.tx)):[-2.4,0,2.4][Math.floor(Math.random()*3)];S.ky=same?Math.min(2,S.ty):1}
  if(t===1&&(S.ph==='run'||S.ph==='fly')&&!S.tap)S.tap={x,y,at:S.ph==='fly'?S.t:0}}
 function key(k){const m={ArrowLeft:[-.7,0],ArrowRight:[.7,0],ArrowUp:[0,.5],ArrowDown:[0,-.5]}[k];if(m){S.cur.x=Math.max(-3.3,Math.min(3.3,S.cur.x+m[0]));S.cur.y=Math.max(.3,Math.min(2.4,S.cur.y+m[1]));S.keys=true}else if(k===' '||k==='Enter')act(S.cur.x,S.cur.y)}
 const FLY=[.95,.78,.64][o.level];
 function finish(){
  const t=S.turn%2,def=o.teams[1-t].players[0].st.def,inG=Math.abs(S.tx)<GWD/2-.12&&S.ty<GHT-.1;let saved=false;
  if(t===0)saved=Math.hypot(S.tx-S.kx,(S.ty-S.ky)*.7)<.75+.09*def;else if(S.tap){const late=S.tap.at/FLY;saved=late<.86&&Math.hypot(S.tx-S.tap.x,(S.ty-S.tap.y)*.7)<1.15+.1*def-late*.35}
  const ok=inG&&!saved;S.res=ok?'gol':saved&&inG?'defesa':'fora';S.sc[t]+=ok;S.log[t].push(ok);o.event(ok?(t===0?'goal':'sad'):saved&&inG?'save':'post');o.say(ok?'Gooool!':S.res==='defesa'?'Defendeu!':'Para fora!');go('res')}
 function winner(){const [a,b]=S.sc,la=S.log[0].length,lb=S.log[1].length,R=o.rounds||5;if(la<=R&&lb<=R){const ra=R-la,rb=R-lb;if(a>b+rb||b>a+ra)return true;return la===R&&lb===R&&a!==b}return la===lb&&a!==b}
 function step(dt){S.T+=dt;S.t+=dt;const t=S.turn%2;if(over)return;if(!S.ph)go('aim');
  if(S.ph==='aim'&&t===1&&S.t>S.wait){const L=[2.1,2.6,3.05][o.level];shot((Math.random()*2-1)*L,.3+Math.random()*1.9,.25)}
  if(S.ph==='run'&&S.t>.55){go('fly');o.event('kick')}else if(S.ph==='fly'&&S.t>FLY)finish();
  else if(S.ph==='res'&&S.t>1.5){if(winner()){over=true;o.done(S.sc);return}S.turn++;go('aim')}}
 function draw(){
  c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);const t=S.turn%2,cx=W/2,gy=GY(),k=kicker(),gw=GWD/2*u,gh=GHT*u;
  c.fillStyle='#0b1f1633';c.fillRect(cx-gw,gy-gh,gw*2,gh);c.strokeStyle='#ffffffb0';c.lineWidth=u*.03;const wob=S.res==='gol'&&S.t<.6?Math.sin(S.t*30)*.15*(1-S.t/.6):0;for(let i=0;i<=16;i++){const x=cx-gw+gw*i/8;c.beginPath();c.moveTo(x,gy-gh);c.quadraticCurveTo(x+wob*u,gy-gh/2,cx+(x-cx)*.96,gy);c.stroke()}for(let i=1;i<7;i++){c.beginPath();c.moveTo(cx-gw,gy-gh*i/7);c.quadraticCurveTo(cx,gy-gh*i/7+wob*u*2,cx+gw,gy-gh*i/7);c.stroke()}
  const post=(w,col)=>{c.beginPath();c.moveTo(cx-gw,gy);c.lineTo(cx-gw,gy-gh);c.lineTo(cx+gw,gy-gh);c.lineTo(cx+gw,gy);c.lineWidth=w;c.strokeStyle=col;c.lineJoin='round';c.lineCap='round';c.stroke()};post(u*.27,INK);post(u*.18,'#fff');
  // goleiro
  const gk=sp[1-t].gk;let gx=Math.sin(S.T*2)*.35,act=0,at=0,dv=1,lift=0,tgt=t===0?(S.ph==='fly'||S.ph==='res'?{x:S.kx,y:S.ky}:null):S.tap;const f=S.ph==='res'?1:S.ph==='fly'?Math.min(1,Math.max(0,(S.t-(t===1&&S.tap?S.tap.at:FLY*.3))/(FLY*.5))):t===1&&S.tap?.0:0;
  if(tgt&&f>0){const d=Math.max(-2.9,Math.min(2.9,tgt.x));gx=d*f*(Math.abs(d)>1?.66:1);if(Math.abs(d)>1){act=Engine.A.DIVE;at=.3;dv=Math.sign(d);lift=Math.max(0,tgt.y-.9)*Math.sin(f*Math.PI*(S.ph==='res'?1:.6))*.8}else act=Engine.A.HOLD}
  if(S.ph==='res'&&S.t>.5){act=S.res==='gol'?Engine.A.SAD:Engine.A.PARTY;lift=0}
  c.beginPath();c.ellipse(cx+gx*u,gy+u*.1,u*.65,u*.14,0,0,7);c.fillStyle='#0003';c.fill();c.save();c.translate(cx+gx*u,gy+u*.1-lift*u);c.scale(u*.98,u*.98);Fig.body(c,gk,{view:0,act,at,dive:dv,t:S.T,dance:0});c.restore();
  // mira
  if(S.ph==='aim'&&t===0){c.textAlign='center';for(const [x,y] of [[-2.6,2],[-2.6,.7],[0,1.4],[2.6,2],[2.6,.7]]){c.beginPath();c.arc(cx+x*u,gy-y*u,ring()*u,0,7);c.strokeStyle=ring()<.45?'#7be06a':'#ffd21f';c.lineWidth=u*.08;c.stroke()}if(S.keys){E(c,cx+S.cur.x*u,gy-S.cur.y*u,u*.16,u*.16,'#e5242f',INK,u*.05)}}
  if(t===1&&S.keys&&S.ph!=='res')E(c,cx+S.cur.x*u,gy-S.cur.y*u,u*.2,u*.2,'#35e0ff',INK,u*.05);
  if(S.tap&&S.ph!=='res'){c.beginPath();c.arc(cx+S.tap.x*u,gy-S.tap.y*u,u*.7,0,7);c.strokeStyle='#35e0ff';c.lineWidth=u*.1;c.stroke()}
  // bola e batedor
  const by=H*.9,run=S.ph==='run'?S.t/.55:S.ph==='aim'?0:1,kx=cx-u*(3.1-run*2.3),ky=H*.985-run*u*.12;let q=S.ph==='fly'?S.t/FLY:S.ph==='res'?1:0;let X=cx,Y=by,R=u*.36;
  if(q>0){const e=1-(1-q)**1.6;X=cx+S.tx*u*e;Y=by+(gy-S.ty*u-by)*e-Math.sin(q*Math.PI)*u*.5;R=u*(.36-.15*e);if(S.ph==='res'){if(S.res==='gol')Y=Math.min(gy-u*.2,Y+S.t*S.t*u*9);else if(S.res==='defesa'){X+=S.t*u*2.4*(S.tx<0?-1:1);Y=Math.min(gy+u*.5,Y+S.t*S.t*u*8);}else Y-=S.t*u*1.5}}
  c.beginPath();c.ellipse(q?X:cx,q?gy+(by-gy)*(1-q)+u*.3*(1-q):by+R*.9,R*.95,R*.25,0,0,7);c.fillStyle='#0004';c.fill();Fig.ball(c,X,Y,R,S.T*(q>0&&S.ph==='fly'?14:0),o.ball);
  c.save();c.translate(kx,ky);c.scale(u*1.08,u*1.08);const cel=S.ph==='res'&&S.t>.4;Fig.body(c,k.s,{view:cel?0:2,run:S.ph==='run'?S.t*7:0,v:S.ph==='run'?6:0,act:cel?(S.res==='gol'?Engine.A.PARTY:Engine.A.SAD):S.ph==='fly'&&S.t<.25?Engine.A.KICK:0,at:.28-S.t,t:S.T,dance:3});c.restore();
 }
 return {S,resize,step,draw,tapAt,key,get over(){return over}};
}
return {create};
})();
