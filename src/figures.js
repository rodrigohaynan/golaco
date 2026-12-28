'use strict';
// Desenho dos jogadores, uniformes, escudos e bolas. Tudo vetorial, sem imagens externas.
const Fig=(()=>{
const INK='#2b1d33',TAU=Math.PI*2;
const shade=(hex,k)=>'#'+Data.rgb(hex).map(n=>Math.round(k<0?n*(1+k):n+(255-n)*k).toString(16).padStart(2,'0')).join('');
const light=hex=>{const [r,g,b]=Data.rgb(hex);return r*.3+g*.59+b*.11>150};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
function P(c,d,fill,stroke=INK,w=.08){const p=typeof d==='string'?new Path2D(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(p)}return p}
function E(c,x,y,rx,ry,fill,stroke,w=.08){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function L(c,pts,color,w){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}

// Cabeça com raio 1 em volta de (0,0). view: 0 de frente, 1 de lado, 2 de costas.
function head(c,p,view,mood,kit){
 const girl=p.g==='f',h=p.hc,hs=shade(h,-.28),hl=shade(h,.28),s=p.skin,ss=shade(s,-.17),f=view===1?.3:0,H=p.hair;
 // cabelo atrás
 if(H==='comprido'&&view!==2)P(c,view===1?'M-.9 -.4Q-1.5 .5 -1.15 1.25Q-.75 1.5 -.35 1.15Q-.45 .8 -.3 .5L.3 -.3Z':'M-1 -.5Q-1.42 .55 -1.2 1.15Q-.9 1.5 -.56 1.16Q-.7 .85 -.55 .4H.55Q.7 .85 .56 1.16Q.9 1.5 1.2 1.15Q1.42 .55 1 -.5Z',h);
 if(H==='rabo'){if(view===1)P(c,'M-.7 -.6Q-1.7 -.9 -1.75 .05Q-1.75 .75 -1.35 1Q-1.4 .3 -.8 0Z',h);else if(view===0)P(c,'M.5 -.8Q1.6 -1.2 1.55 -.2Q1.6 .4 1.25 .75Q1.25 0 .7 -.3Z',h)}
 if(H==='trancas')for(const x of view===1?[-.75]:[-1,1])for(let i=0;i<4;i++)E(c,x*(1+i*.05),.25+i*.33,.21,.21,h,INK,.07);
 if(H==='chiquinhas')for(const x of view===1?[-1.05]:[-1.12,1.12]){P(c,`M${x*.8} -.45Q${x*1.75} -.75 ${x*1.6} .25Q${x*1.45} .8 ${x*1.15} .95Q${x*1.25} .3 ${x*.8} -.1Z`,h);E(c,x*.93,-.32,.15,.18,kit.c1,INK,.07)}
 if(H==='cacheado'&&girl)for(const [x,y,r] of view===1?[[-1,.35,.4],[-.95,.8,.38],[-.55,1,.34]]:[[-1.05,.35,.38],[-1.05,.8,.36],[1.05,.35,.38],[1.05,.8,.36],[-.75,1.05,.32],[.75,1.05,.32]])E(c,x,y,r,r,h,INK,.09);
 if(H==='coque')E(c,view===1?-.45:0,-1.15,.42,.38,h,INK);
 if(H==='cacheado')for(const [x,y,r] of [[-.95,-.1,.36],[-.85,-.6,.42],[-.45,-1,.44],[.1,-1.12,.46],[.6,-.92,.42],[.92,-.5,.38],[.97,-.05,.32]])E(c,x-(view===1?.1:0),y,r,r,h,INK,.09);
 if(view===2){
  E(c,-.96,.12,.17,.22,s,INK);E(c,.96,.12,.17,.22,s,INK);E(c,0,0,.95,.93,s,INK);
  if(H==='careca'){E(c,0,.05,.93,.88,s);P(c,'M-.4 -.62Q-.1 -.8 .25 -.72',null,shade(s,.4),.1)}
  else if(H==='moicano'){P(c,'M-.24 -.9Q-.3 .5 0 .75Q.3 .5 .24 -.9Q0 -1.5 -.24 -.9Z',h);}
  else if(H==='raspado')P(c,'M-.94 -.05Q-1 -.98 0 -.99Q1 -.98 .94 -.05Q.75 .45 0 .5Q-.75 .45 -.94 -.05Z',shade(h,.12),INK,.05);
  else{P(c,H==='curto'||H==='topete'||H==='cacheado'&&!girl?'M-.97 -.05Q-1.05 -1.06 0 -1.08Q1.05 -1.06 .97 -.05Q.8 .62 0 .68Q-.8 .62 -.97 -.05Z':'M-1 0Q-1.05 -1.08 0 -1.1Q1.05 -1.08 1 0Q.9 .85 0 .92Q-.9 .85 -1 0Z',h);P(c,'M-.5 -.72Q-.1 -.92 .3 -.85',null,hl,.1)}
  if(H==='comprido'){P(c,'M-1 -.2Q-1.34 .6 -1.14 1.08Q-.86 1.42 -.56 1.16Q-.28 1.42 0 1.18Q.28 1.42 .56 1.16Q.86 1.42 1.14 1.08Q1.34 .6 1 -.2',h);P(c,'M-.5 .2Q-.62 .6 -.56 .92M0 .3V.94M.5 .2Q.62 .6 .56 .92',null,hs,.08)}
  if(H==='rabo'){P(c,'M-.2 -.5Q-.5 .6 -.05 1.3Q.5 .7 .22 -.5Z',h);E(c,0,-.45,.25,.17,kit.c1,INK)}
  if(H==='chiquinhas')P(c,'M0 -1.05V.6',null,shade(h,-.35),.07);
  if(H==='cacheado'&&girl)for(const [x,y] of [[-.75,.75],[-.25,.95],[.3,.95],[.78,.75]])E(c,x,y,.36,.36,h,INK,.09);
  if(H==='coque')E(c,0,-.95,.42,.36,h,INK);
 }else{
  E(c,view===1?-.52:-.96,.14,.18,.23,s,INK);if(!view)E(c,.96,.14,.18,.23,s,INK);
  P(c,'M-.94 -.15Q-.94 -.95 0 -.95Q.94 -.95 .94 -.15Q.94 .5 .5 .8Q0 1.05 -.5 .8Q-.94 .5 -.94 -.15Z',s);
  if(view===1)E(c,-.6,.16,.15,.2,s,INK,.07);
  // cabelo da frente
  const cap={topete:'M-.98 .02Q-1.08 -.95 -.62 -1.02Q-.5 -1.5 -.12 -1.2Q.1 -1.65 .4 -1.22Q.85 -1.4 .82 -.95Q1.08 -.75 .98 -.1Q.82 -.5 .55 -.6Q0 -.68 -.6 -.52Q-.86 -.3 -.98 .02Z',
   raspado:'M-.95 -.12Q-1.02 -.99 0 -1Q1.02 -.99 .95 -.12Q.88 -.52 .55 -.62Q0 -.72 -.55 -.62Q-.88 -.52 -.95 -.12Z',
   chiquinhas:'M-.98 0Q-1.08 -1.1 0 -1.12Q1.08 -1.1 .98 0Q.85 -.42 .5 -.52L.05 -.8L-.4 -.5Q-.85 -.4 -.98 0Z',curto:'M-1 .02Q-1.1 -1.1 .05 -1.13Q1.08 -1.08 .98 -.12Q.78 -.3 .72 -.55Q.35 -.42 .02 -.62Q-.25 -.35 -.7 -.45Q-.85 -.2 -1 .02Z',
   comprido:'M-1 .35Q-1.12 -1.1 0 -1.13Q1.12 -1.1 1 .35Q.86 0 .8 -.35Q.4 -.45 .12 -.72Q-.25 -.35 -.78 -.35Q-.84 0 -1 .35Z',
   rabo:'M-.98 -.02Q-1.08 -1.1 0 -1.12Q1.08 -1.1 .98 -.02Q.8 -.55 .1 -.68Q-.6 -.6 -.98 -.02Z',
   coque:'M-.98 -.02Q-1.08 -1.1 0 -1.12Q1.08 -1.1 .98 -.02Q.75 -.6 0 -.65Q-.75 -.6 -.98 -.02Z',
   trancas:'M-1 .1Q-1.1 -1.1 0 -1.13Q1.1 -1.1 1 .1Q.85 -.45 .05 -.72Q-.85 -.45 -1 .1Z',
   cacheado:'M-.98 0Q-1.08 -1.05 0 -1.1Q1.08 -1.05 .98 0Q.92 -.3 .66 -.42Q.5 -.62 .25 -.48Q0 -.66 -.25 -.48Q-.5 -.62 -.68 -.42Q-.9 -.3 -.98 0Z',
   moicano:'M-.3 -.62Q-.62 -1.6 .1 -1.7Q.72 -1.55 .42 -.62Q.05 -.45 -.3 -.62Z'}[H];
  if(cap){P(c,cap,H==='raspado'?shade(h,.12):h,INK,H==='raspado'?.05:.08);if(H!=='moicano'&&H!=='raspado')P(c,'M-.55 -.8Q-.2 -1 .22 -.95',null,hl,.1)}else P(c,'M-.5 -.72Q-.2 -.88 .1 -.85',null,shade(s,.45),.11);
  if(H==='moicano')P(c,'M-.95 -.1Q-.9 -.6 -.55 -.78M.95 -.1Q.9 -.6 .55 -.78',null,hs,.07);
  // rosto
  const ex=view===1?.33:.38;
  for(const k of view===1?[-.05,.62]:[-ex,ex]){const w=view===1&&k>.5?.17:.2;
   if(mood==='feliz')P(c,`M${k-w} .1Q${k} -.2 ${k+w} .1`,null,INK,.13);
   else{E(c,k,.05,w,.27,'#fff',INK,.06);E(c,k+f*.16,.09,w*.62,.17,INK);E(c,k+f*.16+.05,.01,.055,.06,'#fff')}
   if(girl&&mood!=='feliz'){const e=view===1?1:Math.sign(k);P(c,`M${k-w*e*.9} -.1Q${k} -.27 ${k+w*e} -.08L${k+w*e*1.55} -.2M${k+w*e*.75} -.17L${k+w*e*1.2} -.33`,null,INK,.08)}
   P(c,mood==='triste'?`M${k-w} ${k<.1?-.3:-.42}L${k+w} ${k<.1?-.42:-.3}`:`M${k-w} -.35Q${k} -.46 ${k+w} -.36`,null,H==='careca'?INK:hs,girl?.07:.14);
  }
  E(c,(view===1?-.2:-.62),.42,.17,.1,girl?'#f2606a80':'#f2606a38');E(c,view===1?.82:.62,.42,view===1?.1:.17,.1,girl?'#f2606a80':'#f2606a38');
  P(c,`M${f-.06} .33Q${f+.04} .4 ${f+.12} .33`,null,ss,.08);
  if(mood==='feliz'){P(c,`M${f-.32} .48Q${f} .56 ${f+.32} .48Q${f+.24} .86 ${f} .86Q${f-.24} .86 ${f-.32} .48Z`,'#8e2f3f');P(c,`M${f-.25} .52Q${f} .59 ${f+.25} .52L${f+.22} .62Q${f} .67 ${f-.22} .62Z`,'#fff',null)}
  else if(mood==='triste')P(c,`M${f-.2} .7Q${f} .53 ${f+.2} .7`,null,INK,.09);
  else{if(girl)P(c,`M${f-.15} .63Q${f} .8 ${f+.15} .63Z`,'#e0617a',null);P(c,`M${f-.24} .56Q${f} .76 ${f+.24} .56`,null,INK,.09)}
 }
 if(p.acc==='oculos'&&view!==2){const a=view===1?[-.05,.62]:[-.38,.38];for(const k of a){c.beginPath();c.roundRect(k-.3,-.22,.6,.54,.18);c.fillStyle='#bff0ff55';c.fill();c.strokeStyle='#e5242f';c.lineWidth=.1;c.stroke()}L(c,[[a[0]+.3,0],[a[1]-.3,0]],'#e5242f',.1);L(c,[[a[0]-.3,0],[view===1?-.55:-.92,-.05]],'#e5242f',.1)}
 if(p.acc==='oculos'&&view===2)L(c,[[-.96,-.02],[-.8,-.02]],'#e5242f',.1);
 if(p.acc==='faixa'){P(c,view===2?'M-.97 -.42Q0 -.18 .97 -.42L.93 -.66Q0 -.4 -.93 -.66Z':'M-.97 -.34Q0 -.62 .97 -.34L.92 -.6Q0 -.88 -.92 -.6Z',kit.c1);if(view===2)P(c,'M0 -.35L-.3 .1L-.05 0L.1 .2L.12 -.3Z',kit.c1,INK,.06)}
 if(p.acc==='laco'){const x=view===2?0:.55,y=-.98;P(c,`M${x} ${y}L${x-.42} ${y-.3}Q${x-.52} ${y} ${x-.42} ${y+.28}ZM${x} ${y}L${x+.42} ${y-.3}Q${x+.52} ${y} ${x+.42} ${y+.28}Z`,'#f062a6');E(c,x,y,.13,.13,'#ffd21f',INK,.06)}
 if(p.acc==='bone'){P(c,'M-1 -.35Q-1.02 -1.2 0 -1.22Q1.02 -1.2 1 -.35Q0 -.68 -1 -.35Z',kit.c1);if(view===1)P(c,'M.6 -.5Q1.5 -.6 1.75 -.28Q1.3 -.2 .75 -.3Z',shade(kit.c1,-.2));if(view===0)P(c,'M-.75 -.42Q0 -.95 .75 -.42Q.5 -.12 0 -.12Q-.5 -.12 -.75 -.42Z',shade(kit.c1,-.2));E(c,0,-1.22,.1,.08,kit.c2,INK,.06)}
}
// Padrão da camisa dentro de um retângulo w x h, já recortado.
function pattern(c,k,x,y,w,h){
 c.fillStyle=k.c1;c.fillRect(x,y,w,h);c.fillStyle=k.c2;const q=k.pat;
 if(q==='listras')for(let i=0;i<4;i++)c.fillRect(x+w*(i*2+.62)/7.2,y,w/7.2,h);
 if(q==='faixas')for(let i=0;i<3;i++)c.fillRect(x,y+h*(i*2+1)/6.6,w,h/6.6);
 if(q==='diagonal'){c.beginPath();c.moveTo(x,y+h*.02);c.lineTo(x+w*.26,y);c.lineTo(x+w,y+h*.75);c.lineTo(x+w,y+h);c.lineTo(x+w*.85,y+h);c.closePath();c.fill()}
 if(q==='metades')c.fillRect(x+w/2,y,w/2,h);
 if(q==='xadrez')for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2)c.fillRect(x+w*i/6,y+h*j/6,w/6+.005,h/6+.005);
 if(q==='raio'){c.beginPath();c.moveTo(x+w*.62,y);c.lineTo(x+w*.2,y+h*.55);c.lineTo(x+w*.46,y+h*.55);c.lineTo(x+w*.3,y+h);c.lineTo(x+w*.84,y+h*.38);c.lineTo(x+w*.56,y+h*.38);c.lineTo(x+w*.86,y);c.closePath();c.fill()}
}
const sleeve=k=>k.pat==='mangas'?k.c2:k.pat==='metades'?k.c1:k.c1;
const TORSO='M-.4 -.33Q-.2 -.42 0 -.4Q.2 -.42 .4 -.33L.5 -.12L.4 .02L.38 .36Q0 .44 -.38 .36L-.4 .02L-.5 -.12Z';
function torso(c,k,num,back){
 c.save();const p=new Path2D(TORSO);c.clip(p);pattern(c,k,-.4,-.42,.8,.86);
 c.fillStyle=sleeve(k);c.beginPath();c.moveTo(-.5,-.4);c.lineTo(-.33,-.4);c.lineTo(-.4,.04);c.lineTo(-.6,.04);c.fill();c.beginPath();c.moveTo(.5,-.4);c.lineTo(.33,-.4);c.lineTo(.4,.04);c.lineTo(.6,.04);c.fill();
 c.fillStyle='#0000001c';c.fillRect(-.5,.2,1,.3);c.restore();P(c,TORSO,null,INK,.05);
 if(!back)P(c,'M-.15 -.4Q0 -.2 .15 -.4',k.c2===k.c1?'#fff':k.c2,INK,.035);
 const s=back?.46:.3,on=light(k.c1);c.font=`${s}px "Titan One",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=.07;c.lineJoin='round';
 c.strokeStyle=on?'#fff':INK;c.fillStyle=on?INK:'#fff';c.strokeText(num,0,back?.02:.06);c.fillText(num,0,back?.02:.06);
}
// Pré-desenha as partes de cada jogador para a partida ficar leve no celular.
function sprite(p,kit,gk,px){
 const k=gk?gkKit(kit):kit,s={p,k,gk,h:{},t:[],sc:[.92,1,1.1][p.size],hr:.5};const R=px*s.hr;
 for(const v of [0,1,2])for(const m of v===2?['x']:['normal','feliz','triste']){const c=canvas(R*4,R*3.7),g=c.getContext('2d');g.translate(R*2,R*1.95);g.scale(R,R);head(g,p,v,m,k);s.h[v+m]=c}
 for(const b of [0,1]){const c=canvas(px*1.2,px),g=c.getContext('2d');g.translate(px*.6,px*.48);g.scale(px,px);torso(g,k,p.num,b);s.t.push(c)}
 return s;
}
const GKC=['#23b8d8','#f58220','#2fae4a','#f062a6','#7a37c8'];
function gkKit(k){const c=GKC.find(c=>Data.dist(c,k.c1)>140&&Data.dist(c,'#3f9b45')>90)||'#f062a6';return {pat:'liso',c1:c,c2:'#20242c',sh:'#20242c',so:c}}

// Corpo inteiro. Os pés ficam em (0,0); y para baixo; unidade = 1 metro.
function body(c,s,o){
 const {view=0,flip=1,run=0,v=0,act=0,at=0,t=0,dance=0}=o,k=s.k,p=s.p,A=Engine.A,sk=p.skin,gl=s.gk?'#ffffff':sk;
 const ph=run*2.5,m=Math.min(1,v/3),sw=Math.sin(ph)*m,cw=Math.cos(ph)*m;let bob=Math.abs(cw)*.07,rot=0,lift=0,arms=null,legs=null;
 const side=view===1;let mood=o.mood||'normal';
 if(act===A.KICK){const f=1-Math.min(1,at/.28);legs=side?[[-.12,0],[.1+.55*Math.sin(f*3),-.28*Math.sin(f*3)]]:[[-.17,0],[.2,view===2?-.3:.08]]}
 if(act===A.SLIDE){rot=side?-.95:-.7;legs=[[-.05,-.05],[.55,-.05]];arms=[[-.62,-.2],[.45,-.5]];lift=-.12}
 if(act===A.DIVE){rot=1.25*Math.sign(o.dive||1);lift=.35*Math.sin(Math.min(1,at/.6)*3.1);arms=[[-.2,-1.02],[.2,-1.02]]}
 if(act===A.STUN){rot=Math.sin(t*22)*.12;arms=[[-.6,-.1],[.6,-.1]]}
 if(act===A.HOLD)arms=side?[[.42,-.12],[.5,-.02]]:[[-.25,0],[.25,0]];
 if(act===A.DASH){rot=side?.28:0}
 if(act===A.PARTY){mood='feliz';
  if(dance===0){lift=Math.abs(Math.sin(t*7))*.42;arms=[[-.52,-.85],[.52,-.85]]}
  else if(dance===1){const q=(t*1.15)%1.6;if(q<.9){rot=q/.9*TAU;lift=Math.sin(q/.9*Math.PI)*1.1}arms=[[-.5,-.8],[.5,-.8]]}
  else if(dance===2){rot=Math.sin(t*5)*.28;arms=[[-.85,-.25],[.85,-.25]];lift=.05}
  else{rot=Math.sin(t*9)*.13;const q=Math.sin(t*9);arms=[[-.55,-.45-q*.35],[.55,-.45+q*.35]];lift=Math.abs(Math.sin(t*9))*.1;legs=[[-.17+q*.06,q>0?-.12:0],[.17+q*.06,q>0?0:-.12]]}
 }
 if(act===A.SAD){mood='triste';arms=[[-.36,.25],[.36,.25]]}
 c.save();const z=s.sc;c.scale(z*flip,z);c.translate(0,-lift-bob);
 if(rot){const py=act===A.SLIDE?-.35:-.95;c.translate(0,py);c.rotate(rot);c.translate(0,-py)}
 // pernas
 const hip=-.62,F=legs||(side?[[-.04-sw*.42,-Math.max(0,cw)*.3],[.04+sw*.42,-Math.max(0,-cw)*.3]]:[[-.17,-Math.max(0,sw)*.3],[.17,-Math.max(0,-sw)*.3]]);
 F.forEach((f,i)=>{const hx=i?.15:-.15,kx=(hx*(side?.5:1)+f[0])/2+(side?Math.max(0,f[1]*-.5):0),ky=(hip+f[1])/2,fx=f[0],fy=f[1]-.07;
  L(c,[[hx*(side?.6:1),hip],[kx,ky],[fx,fy]],INK,.27);L(c,[[hx*(side?.6:1),hip],[kx,ky]],sk,.18);
  L(c,[[(kx+fx)/2,(ky+fy)/2-.02],[fx,fy]],k.so,.18);
  c.save();c.translate(fx,fy);E(c,side?.07:0,.02,side?.2:.15,.1,'#20242c',INK,.05);if(!side&&view===0||side)E(c,side?.1:0,.0,.07,.035,'#fff');c.restore()});
 P(c,side?'M-.29 -.8L.29 -.8L.31 -.46L.03 -.45L0 -.52L-.04 -.45L-.31 -.46Z':'M-.38 -.8L.38 -.8L.41 -.44L.05 -.43L0 -.53L-.05 -.43L-.41 -.44Z',k.sh,INK,.05);
 // braço de trás, tronco, braço da frente
 const ty=-1.07,arm=i=>{const sx=(i?.42:-.42)*(side?.55:1),sy=ty-.2;let hx,hy;if(arms){[hx,hy]=arms[i];hy+=ty}else if(side){hx=(i?-1:1)*sw*.42+.08;hy=ty+.17-Math.abs(sw)*.06}else{hx=(i?1:-1)*(.52+.04*m);hy=ty+.18-Math.max(0,(i?1:-1)*sw)*.3}
  const ex=(sx+hx)/2+(arms?0:(side?-.04:(i?.07:-.07))),ey=(sy+hy)/2+.02;L(c,[[sx,sy],[ex,ey],[hx,hy]],INK,.23);L(c,[[ex,ey],[hx,hy]],sk,.14);L(c,[[sx,sy],[(sx+ex*2)/3,(sy+ey*2)/3]],sleeve(k),.16);E(c,hx,hy,s.gk?.14:.1,s.gk?.14:.1,gl,INK,.05)};
 if(side)arm(0);else if(view===2){arm(0);arm(1)}
 const T=s.t[view===2?1:0];c.save();if(side)c.scale(flip*.8,1);else if(flip<0)c.scale(-1,1);c.drawImage(T,-.6,ty-.48,1.2,1);c.restore();
 if(side)arm(1);else if(view!==2){arm(0);arm(1)}
 // cabeça
 const hy=-1.83+(act===A.SAD?.07:0),R=s.hr,H=s.h[view===2?'2x':view+mood];
 c.save();c.translate(side?.05:0,hy);if(act===A.SAD)c.rotate(.12);if(!side&&flip<0)c.scale(-1,1);c.drawImage(H,-R*2,-R*1.95,R*4,R*3.7);c.restore();
 if(act===A.FROZEN){c.globalAlpha=.62;P(c,'M-.62 .06L-.72 -1.4L-.4 -2.5L.35 -2.55L.74 -1.5L.6 .06Z','#a9ecff','#fff',.06);c.globalAlpha=1;L(c,[[-.42,-1.9],[-.5,-1.2]],'#fff',.09)}
 c.restore();
 if(act===A.STUN)for(let i=0;i<3;i++){const a=t*6+i*2.1;star(c,Math.cos(a)*.5,-2.5*z+Math.sin(a)*.12,.13,'#ffd21f')}
}
function star(c,x,y,r,fill,stroke=INK,w=.04){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
const ICON={
 raio:'M.12 -.62L-.42 .1H-.06L-.16 .62L.42 -.14H.06Z',coroa:'M-.55 .38V-.32L-.24 -.02L0 -.5L.24 -.02L.55 -.32V.38Z',
 pata:'M0 .02Q.42 .1 .38 .4Q.3 .6 0 .48Q-.3 .6 -.38 .4Q-.42 .1 0 .02ZM-.5 -.2a.13 .17 0 1 0 .01 0ZM-.18 -.52a.14 .19 0 1 0 .01 0ZM.18 -.52a.14 .19 0 1 0 .01 0ZM.5 -.2a.13 .17 0 1 0 .01 0Z',
 fogo:'M.02 -.66Q.12 -.36 .34 -.14Q.52 .12 .36 .42Q.2 .64 0 .64Q-.3 .62 -.42 .34Q-.48 .06 -.24 -.16Q-.2 .02 -.08 .02Q-.16 -.34 .02 -.66Z',
 foguete:'M0 -.66Q.3 -.4 .26 .1L.48 .36L.24 .32L.12 .5L0 .38L-.12 .5L-.24 .32L-.48 .36L-.26 .1Q-.3 -.4 0 -.66ZM0 -.26a.12 .12 0 1 0 .01 0Z',
 coracao:'M0 .54Q-.62 .1 -.54 -.24Q-.42 -.56 -.1 -.44L0 -.32L.1 -.44Q.42 -.56 .54 -.24Q.62 .1 0 .54Z'};
function badge(c,x,y,r,team){
 const b=team.badge,k=team.kit;c.save();c.translate(x,y);c.scale(r,r);
 const S={escudo:'M0 -1.02Q.45 -.8 .9 -.84Q.98 .35 0 1.04Q-.98 .35 -.9 -.84Q-.45 -.8 0 -1.02Z',redondo:'M-.95 0a.95 .95 0 1 0 1.9 0a.95 .95 0 1 0 -1.9 0Z',bandeira:'M-.82 -.92H.82V.7L0 1.02L-.82 .7Z'}[b.sh],p=new Path2D(S);
 c.save();c.clip(p);pattern(c,{...k,pat:k.pat==='mangas'?'metades':k.pat},-1,-1.05,2,2.1);c.restore();P(c,p,null,'#fff',.2);P(c,p,null,INK,.08);
 E(c,0,-.03,.56,.56,'#fff',INK,.06);c.scale(.68,.68);c.translate(0,-.03);
 const f=light(k.c1)?(light(k.c2)?INK:k.c2):k.c1;
 if(b.ic==='estrela')star(c,0,.02,.62,f,null);else if(b.ic==='bola')ball(c,0,0,.56,0,'classica');else{const q=new Path2D(ICON[b.ic]);c.fillStyle=f;c.fill(q,'evenodd')}
 c.restore();
}
function ball(c,x,y,r,a=0,kind='classica'){
 c.save();c.translate(x,y);c.scale(r,r);c.beginPath();c.arc(0,0,1,0,TAU);
 c.fillStyle={classica:'#fff',colorida:'#ffd21f',melancia:'#2fae4a',fogo:'#ff7a1a',planeta:'#2b8fe0',ouro:'#ffd23a'}[kind];c.fill();c.save();c.clip();c.rotate(a);
 const pent=(px,py,q,col)=>{c.beginPath();for(let i=0;i<5;i++){const w=i*TAU/5-Math.PI/2;c[i?'lineTo':'moveTo'](px+Math.cos(w)*q,py+Math.sin(w)*q)}c.closePath();c.fillStyle=col;c.fill()};
 if(kind==='classica'||kind==='ouro'){const col=kind==='ouro'?'#b86f00':INK;pent(0,0,.38,col);for(let i=0;i<5;i++){const w=i*TAU/5-Math.PI/2;L(c,[[Math.cos(w)*.38,Math.sin(w)*.38],[Math.cos(w)*.8,Math.sin(w)*.8]],col,.09);pent(Math.cos(w)*1.02,Math.sin(w)*1.02,.32,col)}}
 if(kind==='colorida')['#e5242f','#1b4fd8','#2fae4a'].forEach((q,i)=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,1.1,i*2.094,i*2.094+1.05);c.fillStyle=q;c.fill()});
 if(kind==='melancia')for(let i=-2;i<3;i++)P(c,`M${i*.42} -1.1Q${i*.42+.2} -.4 ${i*.42} 0T${i*.42} 1.1`,null,'#0c5a2c',.17);
 if(kind==='fogo'){P(c,'M-1 .5Q-.5 -.3 0 .2Q.3 -.8 1 .3V1.2H-1Z','#ffd21f',null);P(c,'M-.7 .8Q-.2 .1 .1 .6Q.4 0 .8 .8V1.2H-.7Z','#fff3b0',null)}
 if(kind==='planeta'){P(c,'M-.9 -.4Q-.3 -.9 .1 -.5Q-.1 0 -.5 .1ZM.2 .1Q.8 -.2 .9 .3Q.5 .9 .1 .7Z','#46c060',null);P(c,'M-.6 .6Q-.2 .5 0 .75',null,'#fff',.14)}
 c.restore();c.beginPath();c.arc(-.25,-.3,.62,3.4,4.6);c.strokeStyle='#ffffffb0';c.lineWidth=.16;c.lineCap='round';c.stroke();
 c.beginPath();c.arc(0,0,1,0,TAU);c.strokeStyle=INK;c.lineWidth=.15;c.stroke();c.restore();
}
return {INK,shade,light,canvas,P,E,L,star,pattern,head,sprite,gkKit,body,badge,ball,TORSO,torso,ICON};
})();
