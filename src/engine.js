'use strict';
// Simulação da partida: sem tela, sem som e sem rede. Unidades em metros e segundos.
// O time 0 ataca para +x e o time 1 para -x. A sala online roda esta simulação só no anfitrião.
const Engine=(()=>{
const D=typeof Data!=='undefined'?Data:require('./data.js');
const HL=23,HW=14,GW=2.8,GH=2.5,GD=1.9,DT=1/60;
const A={NONE:0,KICK:1,SLIDE:2,DIVE:3,DASH:4,FROZEN:5,PARTY:6,STUN:7,HOLD:8,SAD:9};
const HOMES={5:[[-1,0],[-.55,0],[-.08,-.58],[-.08,.58],[.42,0]],3:[[-1,0],[-.3,-.35],[.3,.3]]};
const LEVELS=[
 {spd:.7,react:.24,press:2.1,err:2.3,shot:.38,save:-.3,tackle:.15,think:.55},
 {spd:.84,react:.13,press:1.35,err:1.6,shot:.62,save:-.1,tackle:.5,think:.4},
 {spd:.95,react:.05,press:.85,err:1.15,shot:.85,save:0,tackle:1.1,think:.27}];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const att=t=>t?-1:1;

function create(o){
 const st=D.STADIUMS.find(s=>s.id===o.stadium)||D.STADIUMS[0],n=o.n===3?3:5;
 const S={t:0,n,dur:o.dur||120,clock:o.dur||120,phase:'',phT:0,score:[0,0],st,k:st.k*(o.rain&&st.id!=='lua'?.68:1),slip:!!o.rain&&st.id!=='lua',
  human:o.human||[true,false],level:clamp(o.level??1,0,2),crazy:!!o.crazy,replay:!!o.replay,assist:o.assist||[1,1],
  ball:{x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.3,own:-1,last:-1,team:-1,sup:0,free:0},P:[],ctl:[-1,-1],sw:[0,0],recv:-1,pow:[0,0],sup:[0,0],prev:[{},{}],
  gw:[GW,GW],fx:[0,0,0,0],items:[],itemT:7,shot:null,hold:0,press:0,scorer:-1,ev:[],evn:0,stats:[{sh:0,sv:0,ps:0,st:0,po:0},{sh:0,sv:0,ps:0,st:0,po:0}],goals:[],kick:0,seed:o.seed||(Math.random()*1e9|0)};
 for(let t=0;t<2;t++)for(let i=0;i<n;i++){
  const p=o.teams[t].players[i];
  S.P.push({id:t*n+i,t,i,gk:i===0,s:p.st,x:0,y:0,vx:0,vy:0,dx:att(t),dy:0,run:0,act:0,at:0,cd:0,no:0,think:0,wob:i*1.7+t,tx:0,ty:0,go:0});
 }
 kickoff(S,0,2.2);return S;
}
function rand(S){let t=S.seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
const gauss=S=>(rand(S)+rand(S)+rand(S)-1.5)*1.2;
function emit(S,k,o={}){S.ev.push({n:++S.evn,k,...o});if(S.ev.length>24)S.ev.shift()}
function phase(S,name,t=0){S.phase=name;S.phT=t}

function kickoff(S,team,wait=1.5){
 const B=S.ball;S.kick=team;phase(S,'kickoff',wait);
 Object.assign(B,{x:0,y:0,z:0,vx:0,vy:0,vz:0,own:-1,last:-1,team:-1,sup:0,free:0});
 S.shot=null;S.recv=-1;S.pow=[0,0];S.hold=0;S.press=0;S.scorer=-1;
 for(const p of S.P){
  const h=HOMES[S.n][p.i],a=att(p.t);
  p.x=p.gk?-a*(HL-1):a*Math.min(-1.6,h[0]*HL*.6-3.5);p.y=h[1]*HW*.75;
  if(p.t===team&&p.i===S.n-1){p.x=-a*.7;p.y=0}
  p.vx=p.vy=0;p.dx=a;p.dy=0;p.act=0;p.at=0;p.cd=0;p.no=0;
 }
 S.ctl=[S.human[0]?S.n-1:-1,S.human[1]?S.n*2-1:-1];
}
const mates=(S,t)=>S.P.slice(t*S.n,t*S.n+S.n);
function nearest(S,t,x,y,skipGk=true,skip=-1){let b=null,bd=1e9;for(let i=t*S.n;i<t*S.n+S.n;i++){const p=S.P[i];if(skipGk&&p.gk||p.id===skip||p.act===A.FROZEN)continue;const d=hyp(p.x-x,p.y-y);if(d<bd){bd=d;b=p}}return [b,bd]}
function topSpeed(S,p){
 let v=5.5+p.s.vel*.4;if(!S.human[p.t])v*=LEVELS[S.level].spd;
 if(S.level===0&&S.human[1-p.t]!==S.human[p.t]&&!S.human[p.t]&&S.score[p.t]-S.score[1-p.t]>=2)v*=.85; // no Fácil, robô ganhando de muito cansa
 if(S.ball.own===p.id)v*=.9;if(S.fx[p.t]>0)v*=1.35;return v;
}
function setAct(p,a,t){p.act=a;p.at=t}
function give(S,p){const B=S.ball;if(B.own===p.id)return;const lost=B.team;B.own=p.id;B.team=p.t;B.last=p.id;B.z=0;B.vz=0;B.sup=0;S.shot=null;S.press=0;S.hold=0;p.shield=S.t+.45;
 if(S.recv===p.id){S.stats[p.t].ps++;S.sup[p.t]=Math.min(1,S.sup[p.t]+.07)}
 S.recv=-1;if(S.human[p.t]){S.ctl[p.t]=p.id;S.sw[p.t]=S.t}
 if(p.gk&&inBox(p)){setAct(p,A.HOLD,9)}return lost}
const inBox=p=>Math.abs(p.x)>HL-6&&Math.sign(p.x)===-att(p.t)&&Math.abs(p.y)<6.5;
function launch(S,p,vx,vy,vz,no=.35){const B=S.ball;B.own=-1;B.vx=vx;B.vy=vy;B.vz=vz;B.last=p.id;B.team=p.t;B.free=S.t;p.no=S.t+no;S.press=0;const h=hyp(vx,vy)||1;p.dx=vx/h;p.dy=vy/h;setAct(p,A.KICK,.28)}

function pass(S,p,ix,iy){
 const B=S.ball,on=hyp(ix,iy)>.25,dx=on?ix:p.dx,dy=on?iy:p.dy;let best=null,bs=1e9;
 for(const q of mates(S,p.t)){
  if(q===p||q.act===A.FROZEN)continue;const ex=q.x-p.x,ey=q.y-p.y,d=hyp(ex,ey)||.1;
  const ang=Math.acos(clamp((ex*dx+ey*dy)/(d*(hyp(dx,dy)||1)),-1,1)),open=Math.min(4,nearest(S,1-p.t,q.x,q.y,false)[1]);
  const sc=ang*(on?2.1:.9)+d*.035-open*.13+(q.gk?1.6:0)-(on?0:att(p.t)*ex*.03)+(d<3?.8:0);if(sc<bs){bs=sc;best=q}
 }
 if(!best)return false;
 const tx=clamp(best.x+best.vx*.35,-HL+.8,HL-.8),ty=clamp(best.y+best.vy*.35,-HW+.8,HW-.8),ex=tx-p.x,ey=ty-p.y,d=hyp(ex,ey)||.1,ux=ex/d,uy=ey/d;
 let blocked=false;for(const o of mates(S,1-p.t)){const a=(o.x-p.x)*ux+(o.y-p.y)*uy,s=Math.abs((o.x-p.x)*uy-(o.y-p.y)*ux);if(a>1&&a<d-1&&s<1.2)blocked=true}
 if(blocked&&d>7||d>17){const T=clamp(d/14,.5,1.2);launch(S,p,ux*d*.9/T,uy*d*.9/T,.5*S.st.g*T)}
 else{const v=Math.min(25,S.k*d+6+d*.12);launch(S,p,ux*v,uy*v,0)}
 S.recv=best.id;if(S.human[p.t]){S.ctl[p.t]=best.id;S.sw[p.t]=S.t}emit(S,'pass',{p:p.id});return true;
}
function shoot(S,p,power,ix,iy){
 const B=S.ball,a=att(p.t),gx=a*HL,sup=S.sup[p.t]>=1&&(S.human[p.t]||S.level>0),opp=1-p.t,gw=S.gw[opp],gk=S.P[opp*S.n];
 power=clamp(power,.12,1);
 if(hyp(ix,iy)>.4&&ix*a<-.45){launch(S,p,ix*(12+power*10),iy*(12+power*10),2+power*4);emit(S,'kick',{p:p.id,v:.6});return}
 const dist=hyp(gx-p.x,p.y),lv=S.human[p.t]?(S.level?.75:.5):LEVELS[S.level].err;
 let ty=Math.abs(iy)>.3?Math.sign(iy)*(gw-.55):(gk.y>0?-1:1)*(gw-1-rand(S)*1.2);
 if(!sup)ty+=gauss(S)*(.25+dist*.05)*(1.4-.14*p.s.chu)*lv;
 let tz=.35+power*1.55+(power>.93&&!sup?rand(S)*.9:0)+(sup?0:gauss(S)*.25);tz=clamp(tz,.15,3.4);if(sup)tz=1.2;
 const v=sup?33:15.5+p.s.chu*1.15+power*7,ex=gx-p.x,ey=ty-p.y,d=hyp(ex,ey)||1,T=d/v*1.05;
 launch(S,p,ex/d*v,ey/d*v,clamp((tz+.5*S.st.g*T*T)/T,0,11));
 if(sup){B.sup=1.6;S.sup[p.t]=0;emit(S,'super',{p:p.id})}
 S.shot={t:p.t,by:p.id,at:S.t,ty,tried:false};S.stats[p.t].sh++;emit(S,'kick',{p:p.id,v:power});
}
function dash(S,p,ix,iy){
 if(p.cd>S.t||p.act===A.STUN||p.act===A.FROZEN)return;p.cd=S.t+(S.ball.own===p.id?2:1.6);
 if(hyp(ix,iy)>.3){const h=hyp(ix,iy);p.dx=ix/h;p.dy=iy/h}setAct(p,A.DASH,.42);emit(S,'dash',{p:p.id});
}
function slide(S,p,ix,iy){
 if(p.act&&p.act!==A.KICK)return;const B=S.ball;let dx=B.x+B.vx*.12-p.x,dy=B.y+B.vy*.12-p.y,d=hyp(dx,dy);
 if(d>4.5){dx=hyp(ix,iy)>.3?ix:p.dx;dy=hyp(ix,iy)>.3?iy:p.dy;d=hyp(dx,dy)||1}
 p.dx=dx/d;p.dy=dy/d;setAct(p,A.SLIDE,.42);p.hit=0;emit(S,'slide',{p:p.id});
}
function steal(S,p,o){
 give(S,p);if(p.act===A.HOLD)setAct(p,A.HOLD,9);else if(p.act!==A.SLIDE)setAct(p,A.NONE,0);
 setAct(o,A.STUN,.45);o.no=S.t+.5;p.shield=S.t+.7;S.stats[p.t].st++;S.sup[p.t]=Math.min(1,S.sup[p.t]+.22);emit(S,'steal',{p:p.id});
}

function human(S,t,inp){
 const pr=S.prev[t],press=k=>inp[k]&&!pr[k],rel=k=>!inp[k]&&pr[k];let p=S.P[S.ctl[t]];const B=S.ball;
 if(p){
  let ix=inp.x||0,iy=inp.y||0;const m=hyp(ix,iy);if(m>1){ix/=m;iy/=m}
  p.wx=ix;p.wy=iy;
  if(p.act!==A.STUN&&p.act!==A.FROZEN&&p.act!==A.SLIDE&&p.act!==A.DIVE){
   const has=B.own===p.id,near=B.own<0&&hyp(B.x-p.x,B.y-p.y)<1.7&&B.z<2.2&&p.no<S.t;
   if(has||near){
    if(inp.shoot&&(has||S.pow[t]>0||press('shoot')))S.pow[t]=Math.min(1,S.pow[t]+DT/.75);
    if((rel('shoot')||S.pow[t]>=1)&&S.pow[t]>0){const f=S.pow[t];S.pow[t]=0;shoot(S,p,f,ix,iy);S.prev[t]={...inp,shoot:false};S.lock=S.lock||{};S.lock[t]=inp.shoot;return}
    if(press('pass')){pass(S,p,ix,iy)}
    if(press('dash')&&has)dash(S,p,ix,iy);
   }else{
    if(!inp.shoot)S.pow[t]=0;
    if(press('shoot')&&B.own>=0&&S.P[B.own].t!==t)slide(S,p,ix,iy);
    else if(press('shoot'))S.pow[t]=.01;
    if(press('dash'))dash(S,p,ix,iy);
    if(press('pass')){const [q]=nearest(S,t,B.x-att(t)*1.5,B.y,true,p.id);if(q){S.ctl[t]=q.id;S.sw[t]=S.t+.5}}
   }
  }
  if(S.pow[t]>0&&!inp.shoot&&!rel('shoot'))S.pow[t]=0;
  // Goleiro com a bola na mão: se a criança demorar, ele mesmo solta.
  if(p.act===A.HOLD&&B.own===p.id&&S.hold>3.5)pass(S,p,ix,iy);
 }
 S.prev[t]={...inp};
 const cur=S.P[S.ctl[t]];
 if(B.own>=0&&S.P[B.own].t===t)S.ctl[t]=B.own;
 else if(S.recv<0||S.P[S.recv].t!==t){
  const lead=B.own>=0?0:.25,[q,qd]=nearest(S,t,B.x+B.vx*lead,B.y+B.vy*lead);
  const cd=cur?hyp(cur.x-B.x-B.vx*lead,cur.y-B.y-B.vy*lead):99;
  if(q&&(!cur||cur.gk||cur.act===A.FROZEN||cd-qd>3.2)&&S.t>S.sw[t]+.6){S.ctl[t]=q.id;S.sw[t]=S.t}
 }
}
function goTo(p,x,y,f=1){p.tx=x;p.ty=y;p.go=f}

function aiBall(S,p,L){
 const a=att(p.t),B=S.ball,gx=a*HL,dg=hyp(gx-p.x,p.y);const [o,od]=nearest(S,1-p.t,p.x,p.y,false);
 if(p.act===A.HOLD){goTo(p,p.x,p.y,0);if(S.hold>1)pass(S,p,a,p.y>0?-.5:.5);return}
 if(S.t>p.think){
  p.think=S.t+L.think*(.7+rand(S)*.6);
  const lane=Math.abs(p.y)<HW*.8||dg<9;
  if(dg<15&&lane&&(p.x*a>4)&&rand(S)<clamp((16-dg)/11,.08,1)*L.shot){shoot(S,p,.25+rand(S)*.6,0,0);return}
  if(od<2.4){
   if(rand(S)<.45*(L.shot+.2)){pass(S,p,a*.8,gauss(S)*.6);return}
   if(p.cd<S.t&&rand(S)<.3)dash(S,p,a,(p.y>o.y?1:-1)*.8);
  }else if(rand(S)<.09){pass(S,p,a,gauss(S)*.5);return}
  p.jig=gauss(S)*.5;
 }
 let dx=gx-a*2-p.x,dy=-p.y*.55+(p.jig||0)*6,h=hyp(dx,dy)||1;dx/=h;dy/=h;
 for(const q of mates(S,1-p.t)){const ex=p.x-q.x,ey=p.y-q.y,d=hyp(ex,ey);if(d<4.2&&(q.x-p.x)*a>-1){const f=(4.2-d)/4.2*1.5;dy+=(ey>=0?1:-1)*f*(1-Math.abs(p.y)/HW*.6);dx+=ex/(d||1)*f*.25}}
 h=hyp(dx,dy)||1;goTo(p,p.x+dx/h*3,clamp(p.y+dy/h*3,-HW+1,HW-1),1);
}
function aiField(S,p,L,role){
 const B=S.ball,a=att(p.t),own=B.own>=0?S.P[B.own]:null;
 if(own===p)return aiBall(S,p,L);
 if(S.recv===p.id&&B.own<0){const l=clamp(hyp(B.x-p.x,B.y-p.y)/14,0,.6);return goTo(p,B.x+B.vx*l,B.y+B.vy*l,1)}
 const h=HOMES[S.n][p.i],wob=Math.sin(S.t*.7+p.wob)*1.6;
 if(role===1){
  if(!own){const l=clamp(hyp(B.x-p.x,B.y-p.y)/11,0,.8);return goTo(p,B.x+B.vx*l,B.y+B.vy*l,1)}
  const d=hyp(own.x-p.x,own.y-p.y);
  if(own.act===A.HOLD)return goTo(p,own.x-att(own.t)*-7,own.y*.5,.7);
  if(d<2.1&&!p.act&&S.t>(own.shield||0)&&rand(S)<L.tackle*DT*1.6)slide(S,p,0,0);
  return goTo(p,own.x+own.vx*.25-a*.35,own.y+own.vy*.25,1);
 }
 let x,y;
 if(own&&own.t===p.t||(!own&&B.team===p.t)){x=a*h[0]*HL*.62+B.x*.62+a*4.5;y=h[1]*HW*.8+wob+(p.i===S.n-1?-B.y*.25:0);if(p.i===1&&S.n===5)x=Math.min(a*x,a*B.x-4)*a}
 else{
  x=a*h[0]*HL*.5+B.x*.5-a*4.5;y=h[1]*HW*.6+B.y*.35;
  let m=null,md=6;for(const q of mates(S,1-p.t)){if(q.gk||q===own)continue;const d=hyp(q.x-x,q.y-y);if(d<md){md=d;m=q}}
  if(m){x=x*.35+(m.x-a*1.6)*.65;y=y*.35+m.y*.9*.65}
 }
 goTo(p,clamp(x,-HL+1.5,HL-1.5),clamp(y,-HW+1.2,HW-1.2),hyp(p.x-x,p.y-y)>3?.92:.6);
}
function aiKeeper(S,p,L){
 const B=S.ball,a=att(p.t),gx=-a*HL,gw=S.gw[p.t],own=B.own>=0?S.P[B.own]:null,hum=S.human[p.t];
 if(own===p)return aiBall(S,p,L);
 if(p.act===A.DIVE)return;
 const sh=S.shot;
 if(sh&&sh.t!==p.t&&B.own<0&&B.vx*a<-6){
  const T=(gx+a*.7-B.x)/B.vx,react=.3-.035*p.s.def+L.react;
  if(T>0&&S.t-sh.at>react){
   const y=clamp(B.y+B.vy*T,-gw-.4,gw+.4),dy=y-p.y;goTo(p,gx+a*.8,y,1.15);
   if(T<.42&&Math.abs(dy)>.75){setAct(p,A.DIVE,.62);const v=clamp(Math.abs(dy)/Math.max(.12,T),4,8.5+p.s.def*.55);p.vx=0;p.vy=Math.sign(dy)*v;p.dx=a*.3;p.dy=Math.sign(dy)}
  }
  return;
 }
 if(!own&&Math.abs(B.x-gx)<7&&Math.abs(B.y)<6){const [,d]=nearest(S,1-p.t,B.x,B.y);if(hyp(B.x-p.x,B.y-p.y)<d+.6)return goTo(p,B.x,B.y,1.1)}
 let out=1;if(own&&own.t!==p.t){const d=hyp(own.x-gx,own.y);if(d<8)out=clamp((9.5-d)*.55,1,3.4)}
 const ang=Math.atan2(B.y,Math.abs(B.x-gx)+1.5);goTo(p,gx+a*Math.cos(ang)*out,clamp(Math.sin(ang)*(out+1.6)*1.1,-gw*.85,gw*.85),.9);
}
function move(S,p){
 const t=S.human[p.t]&&S.ctl[p.t]===p.id&&S.phase==='play';let dx,dy,f=1;p.at-=DT;
 if(p.act&&p.at<=0&&p.act!==A.HOLD){if(p.act===A.SLIDE||p.act===A.DIVE)setAct(p,A.STUN,p.act===A.DIVE?.35:.28);else setAct(p,A.NONE,0)}
 if(p.act===A.HOLD&&S.ball.own!==p.id)setAct(p,A.NONE,0);
 let v=topSpeed(S,p),acc=S.slip?6:11;
 if(p.act===A.FROZEN||p.act===A.STUN){p.vx*=.85;p.vy*=.85}
 else if(p.act===A.SLIDE){p.vx=p.dx*9.6*clamp(p.at/.3,.35,1);p.vy=p.dy*9.6*clamp(p.at/.3,.35,1)}
 else if(p.act===A.DIVE){p.vy*=.975}
 else{
  if(t){dx=p.wx||0;dy=p.wy||0;const m=hyp(dx,dy);f=m<.18?0:Math.min(1,m*1.15);if(m){dx/=m;dy/=m}}
  else{dx=p.tx-p.x;dy=p.ty-p.y;const d=hyp(dx,dy);f=p.go*Math.min(1,d/.9);if(d<.18)f=0;if(d){dx/=d;dy/=d}}
  if(p.act===A.DASH){v*=S.ball.own===p.id?1.7:1.55;if(!f){dx=p.dx;dy=p.dy}f=1;acc=20}
  if(p.act===A.HOLD)v*=.55;if(p.act===A.KICK)v*=.7;
  if(!t&&p.gk)v=Math.max(v,5.2+p.s.def*.35);
  const wx=dx*v*f,wy=dy*v*f;p.vx+=(wx-p.vx)*Math.min(1,acc*DT);p.vy+=(wy-p.vy)*Math.min(1,acc*DT);
  if(f>.1&&p.act!==A.KICK){const q=S.ball.own===p.id?.22:.3;p.dx+=(dx-p.dx)*q;p.dy+=(dy-p.dy)*q;const h=hyp(p.dx,p.dy)||1;p.dx/=h;p.dy/=h}
  else if(!f&&!t&&S.ball.own!==p.id){const ex=S.ball.x-p.x,ey=S.ball.y-p.y,h=hyp(ex,ey)||1;p.dx+=(ex/h-p.dx)*.1;p.dy+=(ey/h-p.dy)*.1}
 }
 p.x+=p.vx*DT;p.y+=p.vy*DT;p.run+=hyp(p.vx,p.vy)*DT;
 const goal=Math.abs(p.y)<S.gw[p.x>0?1:0]-.3&&S.ball.own===p.id&&!p.gk?1.2:0;
 p.x=clamp(p.x,-HL+.35-goal,HL-.35+goal);p.y=clamp(p.y,-HW+.35,HW-.35);
 if(p.gk&&t){const a=att(p.t);p.x=a>0?Math.min(p.x,-HL+7):Math.max(p.x,HL-7);p.y=clamp(p.y,-7,7)}
}
function goal(S,side){ // side: lado do campo em que a bola entrou (0 = esquerda)
 const t=side?0:1,B=S.ball;S.score[t]++;const by=B.last>=0?S.P[B.last]:null,own=by&&by.t!==t;S.scorer=by&&!own?by.id:-1;
 const scorerTeam=mates(S,t);if(S.scorer<0){const [q]=nearest(S,t,B.x,B.y);S.party=q.id}else S.party=S.scorer;
 S.goals.push({t,p:by?by.id:-1,own:!!own,at:Math.round(S.dur-S.clock)});S.sup[1-t]=Math.min(1,S.sup[1-t]+.35);
 emit(S,'goal',{t,p:by?by.id:-1,own:!!own,sup:B.sup>0?1:0,far:by&&Math.abs((t?-HL:HL)-by.x)>15?1:0});
 B.own=-1;phase(S,'goal',2.7);S.shot=null;S.pow=[0,0];S.recv=-1;
 for(const p of S.P){setAct(p,p.t===t?A.PARTY:A.SAD,99);p.tx=p.x;p.ty=p.y}
 for(const p of scorerTeam)if(p.id!==S.party&&!p.gk){const s=S.P[S.party],k=p.i*2.1;p.tx=s.x+Math.cos(k)*2;p.ty=clamp(s.y+Math.sin(k)*1.6,-HW+1,HW-1)}
}
function ballStep(S){
 const B=S.ball,big=S.fx[2]>0?2.1:1;B.r=.3*big;if(B.sup>0)B.sup-=DT;
 if(B.own>=0){
  const p=S.P[B.own],hold=p.act===A.HOLD,rn=hold?.45:.72+(big>1?.35:0),k=hold?1:Math.min(1,16*DT);
  const wave=hold?0:Math.max(0,Math.sin(p.run*2.2))*.16*Math.min(1,hyp(p.vx,p.vy)/4);
  B.x+=(p.x+p.dx*(rn+wave)-B.x)*k;B.y+=(p.y+p.dy*(rn+wave)*.9-B.y)*k;B.z=hold?.95:0;B.vx=p.vx;B.vy=p.vy;B.vz=0;
  if(p.gk)B.x=clamp(B.x,-HL+.1,HL-.1);
 }else{
  B.x+=B.vx*DT;B.y+=B.vy*DT;B.z+=B.vz*DT;
  if(B.z>0||B.vz>0){B.vz-=S.st.g*DT;const f=1-.1*DT;B.vx*=f;B.vy*=f}
  else{const f=Math.exp(-S.k*DT);B.vx*=f;B.vy*=f}
  if(B.z<0){B.z=0;if(B.vz<-1.6){if(B.vz<-4)emit(S,'bounce',{});B.vz=-B.vz*S.st.b;B.vx*=.9;B.vy*=.9}else B.vz=0}
 }
 const ax=Math.abs(B.x),side=B.x>0?1:0,gw=S.gw[side],ay=Math.abs(B.y);
 if(S.phase==='goal'){ // bola presa na rede
  if(ax>HL){if(ax>HL+GD-.3){B.x=Math.sign(B.x)*(HL+GD-.3);B.vx*=-.15;B.vy*=.5}if(ay>gw-.3){B.y=Math.sign(B.y)*(gw-.3);B.vy*=-.2}if(B.z>GH-.3){B.z=GH-.3;B.vz=0}B.vx*=.93;B.vy*=.93}
 }else if(ax>HL-(ay<gw&&B.z<GH?0:B.r)){
  if(ay<gw-.1&&B.z<GH-.08){if(ax>HL+.1)goal(S,side)}
  else{
   const post=ay<gw+.35&&B.z<GH+.3&&S.shot;B.x=Math.sign(B.x)*(HL-B.r);
   if(B.own<0){if(post){emit(S,'post',{});S.shot=null}else if(Math.abs(B.vx)>8)emit(S,'wall',{});if(B.vx*Math.sign(B.x)>0){B.vx*=-.55;B.vy=B.vy*.8+(post?gauss(S)*4:0)}}
  }
 }
 if(ay>HW-B.r){B.y=Math.sign(B.y)*(HW-B.r);if(B.own<0&&B.vy*Math.sign(B.y)>0){if(Math.abs(B.vy)>8)emit(S,'wall',{});B.vy*=-.65;B.vx*=.9}}
}
function contact(S){
 const B=S.ball;
 if(B.own>=0){
  const o=S.P[B.own];S.hold+=DT;S.stats[o.t].po+=DT;if(o.act===A.HOLD)return;
  if(o.act===A.FROZEN){B.own=-1;return}
  let near=false;
  for(const p of S.P){
   if(p.t===o.t||p.act===A.STUN||p.act===A.FROZEN)continue;const d=Math.min(hyp(p.x-o.x,p.y-o.y),hyp(p.x-B.x,p.y-B.y)+.15);
   if(p.act===A.SLIDE&&d<1.05&&!p.hit&&S.t>(o.shield||0)){
    p.hit=1;if(o.act===A.DASH&&rand(S)<.8){emit(S,'dodge',{p:o.id});S.sup[o.t]=Math.min(1,S.sup[o.t]+.12);continue}
    if(rand(S)<.72+.07*(p.s.def-o.s.dri)){steal(S,p,o);return}
   }else if(p.gk&&d<1&&inBox(p)&&o.act!==A.DASH&&rand(S)<.12){steal(S,p,o);return}
   else if(d<.95&&o.act!==A.DASH)near=p;
  }
  if(near&&S.t>(o.shield||0)){
   const L=S.human[near.t]?.42:LEVELS[S.level].press;S.press+=DT;
   if(S.press>L+(o.s.dri-near.s.def)*.07){steal(S,near,o)}
  }else S.press=Math.max(0,S.press-DT*2);
  return;
 }
 const sp=hyp(B.vx,B.vy);let best=null,bd=9;
 for(const p of S.P){
  if(p.no>S.t||p.act===A.STUN||p.act===A.FROZEN)continue;const d=hyp(p.x-B.x,p.y-B.y);
  if(p.gk&&inBox(p)&&B.last!==p.id){
   const reach=p.act===A.DIVE?1.45:.95;
   if(d<reach&&B.z<(p.act===A.DIVE?2.2:2.6)){
    if(S.shot&&S.shot.t!==p.t&&sp>9){
     if(S.shot.tried)continue;S.shot.tried=true;
     const L=S.human[p.t]?.04:LEVELS[S.level].save;let c=.6+.065*p.s.def+L-(sp-18)*.014-(p.act===A.DIVE?.08:0);if(B.sup>0)c*=.35;if(S.fx[2]>0)c+=.1;
     if(rand(S)<c){S.stats[p.t].sv++;emit(S,'save',{p:p.id});
      if(sp<21&&rand(S)<.62&&B.sup<=0){give(S,p);return}
      B.vx=att(p.t)*(4+rand(S)*4);B.vy=(rand(S)-.5)*13;B.vz=3+rand(S)*3;B.last=p.id;B.team=p.t;B.sup=0;S.shot=null;p.no=S.t+.4;return}
    }else{give(S,p);return}
   }continue;
  }
  const reach=.78+(B.r-.3)+(S.recv===p.id?.25:0);
  if(d<reach&&B.z<1.35&&d<bd){bd=d;best=p}
 }
 if(best){
  if(B.sup>0&&best.t!==B.team){setAct(best,A.STUN,.7);best.no=S.t+.8;return}
  if(sp>15&&S.recv!==best.id&&best.t!==B.team){B.vx*=-.25+rand(S)*.3;B.vy=B.vy*.3+(rand(S)-.5)*8;B.vz=2+rand(S)*2;best.no=S.t+.35;B.last=best.id;B.team=best.t;S.shot=null;emit(S,'block',{p:best.id});return}
  give(S,best);if(best.act===A.SLIDE)best.hit=1;
 }
 if(S.shot&&sp<7)S.shot=null;
 if(S.recv>=0&&(S.t-B.free>2.2||sp<1.5&&S.t-B.free>1))S.recv=-1;
}
const ITEMS=['turbo','bolao','golzao','gelo'];
function items(S){
 for(let i=0;i<4;i++)if(S.fx[i]>0){S.fx[i]-=DT;if(S.fx[i]<=0)S.fx[i]=0}
 S.gw=[S.fx[3]>0&&S.big===0?GW*1.45:GW,S.fx[3]>0&&S.big===1?GW*1.45:GW];
 if(!S.crazy)return;S.itemT-=DT;
 if(S.itemT<=0&&S.items.length<2){S.itemT=7+rand(S)*4;S.items.push({k:Math.floor(rand(S)*4),x:(rand(S)-.5)*30,y:(rand(S)-.5)*20,t:12});emit(S,'item',{})}
 for(const it of S.items){it.t-=DT;for(const p of S.P)if(it.t>0&&!p.gk&&hyp(p.x-it.x,p.y-it.y)<1.1){
  it.t=0;emit(S,'power',{p:p.id,i:it.k});
  if(it.k===0)S.fx[p.t]=6;if(it.k===1)S.fx[2]=9;if(it.k===2){S.fx[3]=10;S.big=1-p.t}
  if(it.k===3)for(const q of mates(S,1-p.t)){setAct(q,A.FROZEN,q.gk?1.2:2.4)}
 }}
 S.items=S.items.filter(i=>i.t>0);
}
function separate(S){for(let i=0;i<S.P.length;i++)for(let j=i+1;j<S.P.length;j++){const a=S.P[i],b=S.P[j],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d<.8&&d>.001){const f=(.8-d)*.25/d;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}}

function step(S,inputs=[]){
 S.t+=DT;S.phT-=DT;const inp=[inputs[0]||{},inputs[1]||{}],B=S.ball;
 if(S.phase==='kickoff'){
  for(const p of S.P){p.vx=p.vy=0;if(p.act)p.act=0}
  if(S.phT<=0){phase(S,'play');emit(S,'whistle',{});give(S,S.P[S.kick*S.n+S.n-1]);S.prev=[{...inp[0]},{...inp[1]}]}return;
 }
 if(S.phase==='goal'){
  for(const p of S.P){p.go=p.act===A.PARTY&&p.id!==S.party?1:0;const a=p.act;p.act=0;move(S,p);p.act=a;p.at=99}
  ballStep(S);if(S.phT<=0){if(S.replay)phase(S,'replay',4.3);else after(S)}return;
 }
 if(S.phase==='replay'){
  const any=i=>inp[i].shoot||inp[i].pass;const hit=S.human.some((h,i)=>h&&any(i)&&!S.skip);S.skip=S.human.some((h,i)=>h&&any(i));
  if(S.phT<=0||hit&&S.phT<3.9)after(S);return;
 }
 if(S.phase==='end')return;
 S.clock-=DT;
 if(S.clock<=0){S.clock=0;if(!(S.shot&&B.own<0&&S.clock>-1.5)){for(const p of S.P){const w=S.score[p.t]-S.score[1-p.t];setAct(p,w>=0?A.PARTY:A.SAD,99);p.vx=p.vy=0}phase(S,'end');emit(S,'end',{});return}}
 S.lock=S.lock||{};for(let t=0;t<2;t++)if(S.human[t]){if(S.lock[t]){if(inp[t].shoot)inp[t]={...inp[t],shoot:false};else S.lock[t]=false}human(S,t,inp[t])}
 for(let t=0;t<2;t++){
  const L=S.human[t]?LEVELS[1]:LEVELS[S.level],own=B.own>=0?S.P[B.own]:null,mine=own&&own.t===t;let ch=null;
  if(!mine&&S.recv<0||S.recv>=0&&S.P[S.recv].t!==t)[ch]=nearest(S,t,B.x+(own?-att(t)*1:B.vx*.3),B.y+(own?0:B.vy*.3));
  for(const p of mates(S,t)){
   if(S.human[t]&&S.ctl[t]===p.id){if(p.gk&&B.own!==p.id)aiKeeper(S,p,L);continue}
   if(p.gk)aiKeeper(S,p,L);
   else aiField(S,p,L,p===ch&&!(S.human[t]&&own&&S.level===2&&false)?1:0);
  }
 }
 for(const p of S.P)move(S,p);separate(S);ballStep(S);if(S.phase!=='play')return;contact(S);items(S);
}
function after(S){const last=S.goals[S.goals.length-1];if(S.clock<=0){phase(S,'end');emit(S,'end',{});return}kickoff(S,1-last.t)}

// Retrato compacto para rede e replay.
const PH=['kickoff','play','goal','replay','end'],r2=v=>Math.round(v*100);
function pack(S){const B=S.ball;return [PH.indexOf(S.phase),r2(S.phT),r2(S.clock),S.score[0],S.score[1],
 [r2(B.x),r2(B.y),r2(B.z),r2(B.r),B.own,B.sup>0?1:0],
 S.P.map(p=>[r2(p.x),r2(p.y),r2(p.dx),r2(p.dy),r2(p.run),p.act,p.act===A.HOLD||p.at>9?99:r2(Math.max(0,p.at)),r2(hyp(p.vx,p.vy))]),
 S.ctl,S.pow.map(r2),S.sup.map(r2),S.fx.map(v=>Math.ceil(v)),S.gw.map(r2),S.items.map(i=>[i.k,r2(i.x),r2(i.y)]),S.party??-1,S.P.map((p,i)=>S.ctl.includes(i)?Math.round(clamp((p.cd-S.t)/2,0,1)*10):0)]}
function unpack(a){return {phase:PH[a[0]],phT:a[1]/100,clock:a[2]/100,score:[a[3],a[4]],ball:{x:a[5][0]/100,y:a[5][1]/100,z:a[5][2]/100,r:a[5][3]/100,own:a[5][4],sup:a[5][5]},
 P:a[6].map(p=>({x:p[0]/100,y:p[1]/100,dx:p[2]/100,dy:p[3]/100,run:p[4]/100,act:p[5],at:p[6]/100,v:p[7]/100})),ctl:a[7],pow:a[8].map(v=>v/100),sup:a[9].map(v=>v/100),fx:a[10],gw:a[11].map(v=>v/100),items:a[12].map(i=>({k:i[0],x:i[1]/100,y:i[2]/100})),party:a[13],cd:a[14].map(v=>v/10)}}
function lerpView(a,b,f){if(a===b||f>=1)return b;if(f<=0)return a;const m=(u,v)=>u+(v-u)*f;
 if(Math.abs(a.ball.x-b.ball.x)>6)return f<.5?a:b;
 return {...b,ball:{...b.ball,x:m(a.ball.x,b.ball.x),y:m(a.ball.y,b.ball.y),z:m(a.ball.z,b.ball.z)},P:b.P.map((p,i)=>{const q=a.P[i];return {...p,x:m(q.x,p.x),y:m(q.y,p.y),dx:m(q.dx,p.dx),dy:m(q.dy,p.dy),run:m(q.run,p.run)}})}}
return {create,step,pack,unpack,lerpView,A,ITEMS,HL,HW,GW,GH,GD,DT,emit};
})();
if(typeof module!=='undefined')module.exports=Engine;
