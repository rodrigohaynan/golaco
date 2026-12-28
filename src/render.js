'use strict';
// Câmera, estádios e efeitos da partida.
const Render=(()=>{
const {HL,HW,GH,GD,A}=Engine,{INK,P,E,L,shade,canvas}=Fig,TAU=Math.PI*2;
const LOOK={
 campinho:{g1:'#c9803f',g2:'#c1763a',out:'#b56c33',line:'#fff3dc',board:['#1b4fd8','#ffd21f'],dust:'#e8b684'},
 praia:{g1:'#f6d998',g2:'#f1d08a',out:'#eac57b',line:'#1b6fd8',board:['#f0503c','#fff'],dust:'#fff0c4'},
 escola:{g1:'#2f86d6',g2:'#2a7dca',out:'#e2673a',line:'#ffffff',board:['#ffffff','#e5242f'],dust:'#cfe7ff'},
 arena:{g1:'#37b04c',g2:'#2da042',out:'#23853a',line:'#ffffff',board:['#17224f','#35e0ff'],dust:'#a5e88a'},
 pantanal:{g1:'#79b43c',g2:'#6da836',out:'#5c932e',line:'#fffbe0',board:['#0c6b3a','#ffd21f'],dust:'#d6ec9a'},
 lua:{g1:'#a9a6c4',g2:'#a09dbc',out:'#8c89a8',line:'#5ff2ff',board:['#2a1f5c','#ff7ad9'],dust:'#e0defa'}};
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

// ---------- cenários: 1 unidade = 1 m na linha do fundo; y=0 é o chão atrás da placa, y negativo sobe
function sky(c,id,W,H){
 const g=c.createLinearGradient(0,-H,0,0),s={campinho:['#39a7ee','#bfeaff'],praia:['#23a4f0','#c6f3ff'],escola:['#4bb4f5','#dcf5ff'],arena:['#0b1038','#33327c'],pantanal:['#f5683c','#ffd98a'],lua:['#070716','#1d1840']}[id];
 g.addColorStop(0,s[0]);g.addColorStop(1,s[1]);c.fillStyle=g;c.fillRect(0,-H,W,H+1);
 const cloud=(x,y,r)=>{c.fillStyle='#fff';for(const [a,b,q] of [[0,0,1],[1,-.5,1.25],[2.1,-.1,1],[-.9,.2,.7],[3,.25,.7]]){c.beginPath();c.arc(x+a*r,y+b*r,q*r,0,TAU);c.fill()}c.fillRect(x-.9*r,y,3.9*r,.95*r)};
 if(id==='arena'){for(let i=0;i<60;i++){c.fillStyle='#ffffff'+(i%3?'66':'cc');c.fillRect(hash(i)*W,-H+hash(i+99)*H*.5,.12,.12)}}
 else if(id==='lua'){for(let i=0;i<170;i++){c.fillStyle=['#fff','#ffe9a8','#a8e8ff'][i%3];const q=.08+hash(i+7)*.14;c.beginPath();c.arc(hash(i)*W,-hash(i+50)*H,q,0,TAU);c.fill()}
  const x=W*.44,y=-H*.66,r=2.7;E(c,x,y,r*1.15,r*1.15,'#5bb8ff33');E(c,x,y,r,r,'#2b8fe0');c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();P(c,`M${x-2.4} ${y-1.4}q1.6 -1.6 2.8 -.4q-.4 1.6 -1.8 1.6zM${x+.2} ${y+.6}q1.8 -.9 2.2 .6q-.8 1.8 -2 1.2z`,'#46c060',null);E(c,x+1.4,y+.5,r*1.05,r*1.2,'#0a0a2a55');c.restore();
  E(c,W*.72,-H*.75,.9,.9,'#f2a65a');c.save();c.translate(W*.72,-H*.75);c.rotate(-.35);c.beginPath();c.ellipse(0,0,1.7,.42,0,0,TAU);c.strokeStyle='#ffe0b0';c.lineWidth=.2;c.stroke();c.restore()}
 else if(id==='pantanal'){E(c,W*.5,-H*.38,4.4,4.4,'#fff2b044');E(c,W*.5,-H*.38,3,3,'#fff0a0');for(let i=0;i<7;i++){c.fillStyle='#ffffff40';c.fillRect(hash(i)*W,-H*.9+hash(i+9)*H*.5,8+hash(i)*10,.35)}for(let i=0;i<9;i++){const x=W*.33+i*1.4+(i%2),y=-H*.78+Math.abs(i-4)*.35;P(c,`M${x-.6} ${y-.3}Q${x-.2} ${y-.4} ${x} ${y}Q${x+.2} ${y-.4} ${x+.6} ${y-.3}`,null,'#5b2b3f',.13)}}
 else{E(c,W*.6,-H*.76,2.6,2.6,'#fff7b055');E(c,W*.6,-H*.76,1.7,1.7,'#ffe45c');for(let i=0;i<7;i++)cloud(W*(i+.3)/7+hash(i)*4,-H*(.45+hash(i+3)*.42),.6+hash(i+5)*.6)}
 const hills=(y,h,col,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,0);for(let x=0;x<=W;x+=.5)c.lineTo(x,-y-h*(.5+.32*Math.sin(x*.21+seed)+.18*Math.sin(x*.53+seed*2)));c.lineTo(W,0);c.fill()};
 if(id==='campinho'){hills(1.5,3.2,'#6cc5a0',1);hills(.5,2.4,'#4fae7c',4)}
 if(id==='escola')hills(.8,2.2,'#7fd0a4',2);
 if(id==='pantanal'){hills(1.5,1.6,'#b4543f',3);c.fillStyle='#ffc777';c.fillRect(0,-2.4,W,2.5);for(let i=0;i<60;i++){c.fillStyle='#fff3c0aa';c.fillRect(hash(i)*W,-2.3+hash(i+4)*2,1+hash(i+2)*2,.1)}}
 if(id==='praia'){hills(2.6,1.1,'#5ab98f',5);c.fillStyle='#1494d8';c.fillRect(0,-3.2,W,3.3);c.fillStyle='#3fc3e6';c.fillRect(0,-1.7,W,1.8);for(let i=0;i<80;i++){c.fillStyle='#ffffffb0';c.fillRect(hash(i)*W,-3+hash(i+4)*2.8,.8+hash(i+2)*2,.11)}for(const x of [W*.36,W*.68])P(c,`M${x-1} -3.3H${x+1}L${x+.6} -2.8H${x-.6}ZM${x} -3.4V-5.6L${x+1} -3.6Z`,'#fff',INK,.08)}
 if(id==='lua'){hills(.3,2,'#6f6b92',2);for(let i=0;i<12;i++)E(c,hash(i)*W,-.4-hash(i+3)*.8,.5+hash(i+1),.18,'#575377')}
 if(id==='arena')hills(.5,1.6,'#1a1c50',2);
}
function person(c,x,y,i,up,cols){const col=cols[Math.floor(hash(i*3.1)*cols.length)],sk=Data.SKIN[Math.floor(hash(i*7.7)*6)],h=Data.HAIR[Math.floor(hash(i*5.3)*5)];
 if(up){L(c,[[x-.26,y-.42],[x-.42,y-1.05]],sk,.15);L(c,[[x+.26,y-.42],[x+.42,y-1.05]],sk,.15)}
 c.fillStyle=col;c.beginPath();c.roundRect(x-.33,y-.58,.66,.8,.2);c.fill();E(c,x,y-.82,.27,.29,h);E(c,x,y-.74,.24,.24,sk);c.fillStyle=INK;c.fillRect(x-.12,y-.78,.06,.09);c.fillRect(x+.06,y-.78,.06,.09)}
function palm(c,x,h,lean=0){P(c,`M${x-.18} 0Q${x-.1+lean} ${-h*.5} ${x+lean-.1} ${-h}L${x+lean+.16} ${-h}Q${x+.2+lean} ${-h*.5} ${x+.22} 0Z`,'#a8693c',INK,.08);for(const a of [-2.9,-2.4,-1.7,-1,-.5,-.1])P(c,`M${x+lean} ${-h}q${Math.cos(a)*1.1} ${Math.sin(a)*1.2-.3} ${Math.cos(a)*2.3} ${Math.sin(a)*1+.9}q${-Math.cos(a)*.5} ${-1.1} ${-Math.cos(a)*2.3} ${-Math.sin(a)*1-.9}z`,a<-1.5?'#23944a':'#2fae4a',INK,.06)}
function tree(c,x,h,col,r){L(c,[[x,0],[x,-h]],INK,.42);L(c,[[x,0],[x,-h]],'#80502e',.28);for(const [a,b,q] of [[-.7,0,.8],[.7,0,.8],[0,-.6,1],[-.35,.35,.6],[.4,.35,.6]])E(c,x+a*r,-h+b*r,q*r,q*r,col,INK,.12);for(const [a,b,q] of [[-.7,0,.8],[.7,0,.8],[0,-.6,1],[-.35,.35,.6],[.4,.35,.6]])E(c,x+a*r,-h+b*r,q*r-.06,q*r-.06,col);E(c,x-.2*r,-h-.8*r,.45*r,.3*r,shade(col,.25))}
function capy(c,x,y,s,flip=1){c.save();c.translate(x,y);c.scale(s*flip,s);for(const q of [-.6,-.35,.35,.6])L(c,[[q,-.3],[q,0]],INK,.22);E(c,0,-.66,.95,.5,'#a0683a',INK,.08);P(c,'M.55 -1.25Q.6 -1.5 .8 -1.35Q1.35 -1.4 1.5 -1.05Q1.55 -.7 1.25 -.65L.7 -.6Z','#a0683a',INK,.08);E(c,1.02,-1.15,.07,.08,INK);E(c,1.42,-1,.07,.05,INK);P(c,'M1.12 -.82Q1.25 -.76 1.38 -.84',null,INK,.05);c.restore()}
function bird(c,x,y,s,flip=1){c.save();c.translate(x,y);c.scale(s*flip,s);L(c,[[-.1,-1],[-.12,0]],INK,.08);L(c,[[.12,-1],[.12,0]],INK,.08);P(c,'M-.8 -1.15Q-.3 -1.75 .4 -1.45Q.55 -1 .1 -.95Q-.4 -.9 -.8 -1.15Z','#fff',INK,.07);L(c,[[.35,-1.4],[.5,-2.1]],INK,.26);L(c,[[.38,-1.45],[.43,-1.65]],'#e5242f',.24);E(c,.53,-2.2,.18,.17,INK);P(c,'M.65 -2.32L1.35 -2.12L.66 -2.08Z',INK,INK,.04);c.restore()}
function stand(c,id,W,up,cols){ // tudo o que acompanha o campo
 const rows=(x0,x1,y0,n,dy,k,p=1)=>{for(let r=n-1;r>=0;r--)for(let x=x0+(r%2?.42:0);x<x1;x+=.86){const i=Math.floor(x*13+r*101);if(hash(i)>p)continue;person(c,x,y0-r*dy-(up&&hash(i+1)>.3?.3+hash(i+2)*.25:0),i,up&&hash(i+1)>.2,cols)}};
 if(id==='arena'){c.fillStyle='#262a66';c.fillRect(0,-7.4,W,7.4);for(let r=0;r<8;r++){c.fillStyle=r%2?'#2d3277':'#343a88';c.fillRect(0,-.3-r*.86,W,.86)}rows(0,W,-.2,8,.86,0,.97);c.fillStyle='#e8ecff';c.fillRect(0,-7.7,W,.35);for(let x=4;x<W;x+=15.3){L(c,[[x,-7.6],[x,-10.6]],'#c8cdec',.3);c.fillStyle='#e8ecff';c.beginPath();c.roundRect(x-1.7,-11.8,3.4,1.5,.25);c.fill();for(let i=0;i<8;i++){const lx=x-1.25+(i%4)*.83,ly=-11.4+(i>3?.7:0);E(c,lx,ly,.55,.55,'#fff6c033');E(c,lx,ly,.26,.26,'#fffbe0')}}}
 if(id==='campinho'){
  const hs=['#f0503c','#ffd21f','#35b0d8','#f58ab4','#8bd05a','#f59a3c'];for(let x=0,i=0;x<W;i++){const w=3+hash(i)*2.6,h=2.6+hash(i+9)*1.9;const col=hs[i%6];c.fillStyle=col;c.strokeStyle=INK;c.lineWidth=.1;c.beginPath();c.rect(x,-h,w,h);c.fill();c.stroke();if(i%2)P(c,`M${x-.25} ${-h}L${x+w/2} ${-h-1.2}L${x+w+.25} ${-h}Z`,'#c4522f',INK,.1);else{c.fillStyle=shade(col,-.2);c.fillRect(x,-h,w,.35);if(i%4===0){c.fillStyle='#2b8fe0';c.beginPath();c.roundRect(x+w*.6,-h-.85,1,.85,.15);c.fill();c.stroke()}}
   c.fillStyle='#fff';c.fillRect(x+w*.16,-h+.75,.95,.85);c.fillStyle='#6fd0f0';c.fillRect(x+w*.16+.1,-h+.85,.75,.65);if(w>4){c.fillStyle='#fff';c.fillRect(x+w*.62,-h+.75,.95,.85);c.fillStyle='#6fd0f0';c.fillRect(x+w*.62+.1,-h+.85,.75,.65)}x+=w+.2}
  for(let i=0;i<9;i++)tree(c,3+i*(W/9)+hash(i)*3,2.3+hash(i)*.6,i%2?'#3f9b45':'#57b24d',1.15);
  for(const [x,y,q] of [[.3,-9.4,'#e5242f'],[.46,-10.6,'#ffd21f'],[.66,-9.2,'#7a37c8'],[.8,-10.4,'#2fae4a']]){const X=W*x;P(c,`M${X} ${y-.75}L${X+.6} ${y}L${X} ${y+.75}L${X-.6} ${y}Z`,q,INK,.08);P(c,`M${X} ${y+.75}q.5 .6 0 1.2t.1 1.2`,null,q,.1)}
  c.fillStyle='#e6dcc8';c.fillRect(0,-1.25,W,1.3);c.strokeStyle='#b9a98a';c.lineWidth=.05;for(let r=0;r<4;r++)for(let x=(r%2)*.5;x<W;x+=1)c.strokeRect(x,-1.25+r*.32,1,.32);rows(1,W,-.75,1,1,0,.62);
 }
 if(id==='praia'){c.fillStyle='#fbe6b4';c.fillRect(0,-.5,W,.6);for(let i=0;i<13;i++){const x=2+i*(W/13)+hash(i)*2;palm(c,x,5+hash(i+3)*2,hash(i+1)*1.6-.8);if(i%2===0){const X=x+3;L(c,[[X,0],[X,-2.9]],'#fff',.13);P(c,`M${X-1.7} -2.5Q${X} -4.3 ${X+1.7} -2.5Z`,['#e5242f','#1b4fd8','#f58220'][i/2%3],INK,.08);P(c,`M${X-.55} -2.5Q${X} -4.2 ${X+.55} -2.5Z`,'#fff',null)}}rows(1,W,.05,1,1,0,.72)}
 if(id==='escola'){for(let b=0;b<3;b++){const x=b*W/3+1.5,w=W/3-3;c.fillStyle=['#ffd98a','#ffb38a','#ffe7a8'][b];c.strokeStyle=INK;c.lineWidth=.12;c.beginPath();c.rect(x,-6.6,w,6.6);c.fill();c.stroke();c.fillStyle='#d9553c';c.fillRect(x-.4,-7.1,w+.8,.6);c.strokeRect(x-.4,-7.1,w+.8,.6);for(let i=0;i<w/2.6-1;i++)for(const y of [-5.9,-3.8]){c.fillStyle='#fff';c.fillRect(x+1+i*2.6,y,1.6,1.4);c.fillStyle=hash(i+y+b)>.75?'#ffe98a':'#74c8ee';c.fillRect(x+1.12+i*2.6,y+.12,1.36,1.16)}
   c.font='1.05px "Titan One"';c.textAlign='center';c.fillStyle='#1b4fd8';c.strokeStyle='#fff';c.lineWidth=.3;c.lineJoin='round';const n=['ESCOLA DO GOL','GINÁSIO','BIBLIOTECA'][b];c.strokeText(n,x+w/2,-7.4);c.fillText(n,x+w/2,-7.4)}
  for(let i=0;i<4;i++)tree(c,i*W/3,3.2,'#3fae58',1.4);for(let r=1;r>=0;r--){c.fillStyle=r?'#c9d3dc':'#e3e9ee';c.fillRect(0,-.35-r*.8,W,.8)}rows(.5,W,-.25,2,.8,0,.9)}
 if(id==='pantanal'){for(let i=0;i<22;i++){const x=i*(W/22)+hash(i)*2;tree(c,x,2.6+hash(i+2)*2,['#2f7d3a','#3f9b45','#f06fb0','#2f7d3a','#ffc928','#4aa848'][i%6],1.3+hash(i+8)*.5)}c.fillStyle='#4d8a30';for(let x=0;x<W;x+=.22){c.beginPath();c.moveTo(x-.15,0);c.lineTo(x+(hash(x)-.5)*.5,-.5-hash(x+2)*.75);c.lineTo(x+.15,0);c.fill()}
  for(let i=0;i<15;i++){const x=2+i*(W/15)+hash(i+3)*2,j=up&&i%2?.4:0;if(i%3===2)bird(c,x,-.05-j,1.05,i%2?1:-1);else{capy(c,x,-.1-j,.95,i%2?1:-1);if(i%4===0)capy(c,x+1.9,-.05,.55,-1)}}}
 if(id==='lua'){for(let i=0;i<5;i++){const x=5+i*W/5;P(c,`M${x-3} 0Q${x-3} -4.2 ${x} -4.2Q${x+3} -4.2 ${x+3} 0Z`,'#dfe6ff',INK,.12);P(c,`M${x-2.4} -.6Q${x-2.3} -3.5 ${x} -3.5Q${x+2.3} -3.5 ${x+2.4} -.6Z`,'#8fe9ff',INK,.08);P(c,`M${x-1.7} -1.2Q${x-1.5} -2.8 ${x-.4} -3`,null,'#fff',.2);if(i%2){const X=x+6;P(c,`M${X} -6Q${X+1} -4.8 ${X+.9} -2.4L${X+1.7} -.7L${X+.8} -.9H${X-.8}L${X-1.7} -.7L${X-.9} -2.4Q${X-1} -4.8 ${X} -6Z`,'#fff',INK,.12);E(c,X,-3.7,.42,.42,'#35b0d8',INK,.1)}}
  for(let i=0;i<34;i++){const x=1+i*(W/34)+hash(i)*.8,y=-.1-(up?hash(i+4)*.6:0),q=['#7be06a','#ff9adf','#ffd25a','#8fd0ff'][i%4];E(c,x,y-.6,.45,.6,q,INK,.08);L(c,[[x,y-1.15],[x+.1,y-1.6]],INK,.07);E(c,x+.1,y-1.65,.11,.11,'#ffd21f',INK,.05);E(c,x,y-.75,.24,.24,'#fff',INK,.05);E(c,x+.05,y-.72,.11,.12,INK);P(c,`M${x-.18} ${y-.32}Q${x} ${y-.15} ${x+.18} ${y-.32}`,null,INK,.06);if(up){L(c,[[x-.4,y-.7],[x-.7,y-1.2]],q,.14);L(c,[[x+.4,y-.7],[x+.7,y-1.2]],q,.14)}}}
}

function create(cv,o){ // o: teams (com kit final), stadium, rain, ball, mirror, names
 const c=cv.getContext('2d'),look=LOOK[o.stadium],id=o.stadium,M=o.mirror?-1:1,R={fx:[],trail:[],shake:0,zoom:1,cheer:0,t:0,cam:0};
 let W=0,H=0,U=0,Fc=0,D=59.7,hor=0,camH=20.6,sprites=[],skyC,standC,uf=1,top=0,dpr=1;
 const cols=[o.teams[0].kit.c1,o.teams[0].kit.c2,o.teams[1].kit.c1,o.teams[1].kit.c2,'#ffffff','#ffd21f'];
 function resize(w,h,ratio){
  dpr=ratio;W=Math.round(w*ratio);H=Math.round(h*ratio);cv.width=W;cv.height=H;U=Math.min(H,W/1.62);Fc=3.92*U;hor=H-U*1.79;camH=20.6;
  uf=s(-HW-1.6);top=Y(0,-HW-1.6,0);const wu=74,hu=Math.max(13.5,top/uf+1.5);
  skyC=canvas(wu*uf*.8,hu*uf);let g=skyC.getContext('2d');g.setTransform(uf,0,0,uf,0,hu*uf);sky(g,id,wu*.8,hu);
  standC=[0,1].map(u=>{const k=canvas(wu*uf,hu*uf),q=k.getContext('2d');q.setTransform(uf,0,0,uf,0,hu*uf);stand(q,id,wu,u,cols);return k});
  sprites=[];const px=Math.round(s(6)*1.1);o.teams.forEach((t,ti)=>{for(let i=0;i<o.n;i++)sprites.push(Fig.sprite(t.players[i],t.kit,i===0,px))});R.sprites=sprites;
 }
 const s=y=>Fc/(D-y),X=(x,y)=>W/2+(x*M-R.cam)*s(y),Y=(x,y,z)=>hor+camH*s(y)-z*s(y);
 const quad=(x0,y0,x1,y1,fill)=>{c.beginPath();c.moveTo(X(x0,y0),Y(0,y0,0));c.lineTo(X(x1,y0),Y(0,y0,0));c.lineTo(X(x1,y1),Y(0,y1,0));c.lineTo(X(x0,y1),Y(0,y1,0));c.closePath();c.fillStyle=fill;c.fill()};
 const line=(x0,y0,x1,y1)=>{const w=.13;if(Math.abs(y0-y1)<.01)quad(Math.min(x0,x1)-w/2,y0-w*1.1,Math.max(x0,x1)+w/2,y1+w*1.1,look.line);else quad(x0-w/2,y0,x0+w/2,y1,look.line)};
 const arc=(x,y,rx,a0,a1)=>{c.beginPath();for(let i=0;i<=32;i++){const a=a0+(a1-a0)*i/32,px=x+Math.cos(a)*rx,py=y+Math.sin(a)*rx;c[i?'lineTo':'moveTo'](X(px,py),Y(0,py,0))}c.strokeStyle=look.line;c.lineWidth=.14*s(y);c.stroke()};
 function field(v){
  quad(-60,-HW-3,60,HW+12,look.out);
  for(let i=0;i<12;i++){const a=-HL+i*HL/6;quad(a,-HW,a+HL/6+.02,HW,i%2?look.g1:look.g2)}
  if(id==='campinho')for(let i=0;i<26;i++){const x=hash(i)*46-23,y=hash(i+40)*28-14;c.beginPath();c.ellipse(X(x,y),Y(0,y,0),(.6+hash(i+3)*1.6)*s(y),(.2+hash(i+5)*.4)*s(y),0,0,TAU);c.fillStyle=i%3?'#a9632d55':'#7fae4a66';c.fill()}
  if(id==='praia')for(let i=0;i<40;i++){const x=hash(i)*50-25,y=hash(i+40)*28-14;c.fillStyle='#d9b26a77';c.beginPath();c.ellipse(X(x,y),Y(0,y,0),.5*s(y),.09*s(y),0,0,TAU);c.fill()}
  if(id==='lua')for(let i=0;i<16;i++){const x=hash(i)*50-25,y=hash(i+40)*28-14,r=.5+hash(i+3)*1.4;c.beginPath();c.ellipse(X(x,y),Y(0,y,0),r*s(y),r*.36*s(y),0,0,TAU);c.fillStyle='#8a87a877';c.fill()}
  if(id==='escola'){c.save();c.globalAlpha=.9;c.beginPath();for(let i=0;i<=32;i++){const a=i/32*TAU;c[i?'lineTo':'moveTo'](X(Math.cos(a)*3.6,Math.sin(a)*3.6),Y(0,Math.sin(a)*3.6,0))}c.fillStyle='#e2673a';c.fill();c.restore();for(const q of [-1,1])quad(q*HL,-5.5,q*(HL-5.5),5.5,'#e2673a')}
  line(-HL,-HW,HL,-HW);line(-HL,HW,HL,HW);line(-HL,-HW,-HL,HW);line(HL,-HW,HL,HW);line(0,-HW,0,HW);arc(0,0,3.6,0,TAU);
  for(const q of [-1,1]){line(q*HL,-5.5,q*(HL-5.5),-5.5);line(q*HL,5.5,q*(HL-5.5),5.5);line(q*(HL-5.5),-5.5,q*(HL-5.5),5.5);arc(q*(HL-5.5),0,2.1,q>0?Math.PI/2:-Math.PI/2,q>0?Math.PI*1.5:Math.PI/2)}
  c.beginPath();c.ellipse(X(0,0),Y(0,0,0),.25*s(0),.1*s(0),0,0,TAU);c.fillStyle=look.line;c.fill();
 }
 const poly3=(pts,fill,st,w=.05)=>{c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0],p[1]),Y(0,p[1],p[2])));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=w*s(0);c.stroke()}};
 function boards(){
  const yb=-HW-.7,h=1.05,x0=-HL-.7,x1=HL+.7,k=s(yb);poly3([[x0,yb,0],[x1,yb,0],[x1,yb,h],[x0,yb,h]],look.board[0],INK);
  c.font=`${.74*k}px "Titan One"`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=look.board[1];const words=['GOLAÇO!',o.teams[0].name.toUpperCase(),'JOGO LIMPO',o.teams[1].name.toUpperCase()];
  for(let i=0;i<6;i++){const x=(-HL+3.9+i*7.7);c.fillText(words[i%4],X(x*M,yb),Y(0,yb,h/2),7*k)}
  for(const q of [-1,1]){const x=q*(HL+.7);poly3([[x,yb,0],[x,-4,0],[x,-4,h],[x,yb,h]],shade(look.board[0],-.15),INK);}
 }
 function goalNet(q,gw,front){
  const x0=q*HL,x1=q*(HL+GD),y0=-gw,y1=gw,w=(a,b,cw,col)=>{c.beginPath();c.moveTo(X(a[0],a[1]),Y(0,a[1],a[2]));c.lineTo(X(b[0],b[1]),Y(0,b[1],b[2]));c.lineWidth=cw*s(a[1]);c.strokeStyle=col;c.lineCap='round';c.stroke()};
  if(!front){
   poly3([[x0,y0,0],[x1,y0,0],[x1*.985,y0,GH*.75],[x0,y0,GH]],'#ffffff22');poly3([[x1,y0,0],[x1,y1,0],[x1*.985,y1,GH*.75],[x1*.985,y0,GH*.75]],'#ffffff2c');
   const n=9;for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n;w([x1,y,0],[x1*.985,y,GH*.75],.035,'#ffffffb0');w([x1*.985,y,GH*.75],[x0,y,GH],.035,'#ffffff90')}
   for(let i=1;i<=4;i++){const z=GH*.75*i/4;w([x1,y0,z],[x1,y1,z],.035,'#ffffffb0');w([x0,y0,GH*i/4],[x1,y0,z],.03,'#ffffff80')}
   for(let i=1;i<4;i++){const x=x0+(x1-x0)*i/4;w([x,y0,0],[x,y0,GH-(GH*.25)*i/4],.03,'#ffffff80')}
   w([x0,y0,0],[x0,y0,GH],.24,INK);w([x0,y0,0],[x0,y0,GH],.16,'#fff');w([x0,y0,GH],[x0,y1,GH],.22,INK);w([x0,y0,GH],[x0,y1,GH],.15,'#fff');
  }else{
   for(let i=1;i<=4;i++){const z=GH*.75*i/4;w([x0,y1,GH*i/4],[x1,y1,z],.03,'#ffffffa0')}for(let i=1;i<5;i++){const x=x0+(x1-x0)*i/4;w([x,y1,0],[x,y1,GH-(GH*.25)*i/4],.03,'#ffffffa0')}
   w([x0,y1,0],[x0,y1,GH],.26,INK);w([x0,y1,0],[x0,y1,GH],.17,'#fff');
  }
 }
 const shadow=(x,y,r,a=.28)=>{c.beginPath();c.ellipse(X(x,y),Y(0,y,0),r*s(y),r*.36*s(y),0,0,TAU);c.fillStyle=`rgba(20,10,30,${a})`;c.fill()};
 function puff(x,y,z,n,col,sp=2,kind='dot'){for(let i=0;i<n;i++)R.fx.push({x,y,z,vx:(Math.random()-.5)*sp*2,vy:(Math.random()-.5)*sp,vz:Math.random()*sp*1.3+.5,l:.4+Math.random()*.4,m:.8,r:.08+Math.random()*.13,col,kind})}
 function confetti(n=90){const pal=[...cols.slice(0,4),'#ffd21f','#fff'];for(let i=0;i<n;i++)R.fx.push({scr:1,x:Math.random()*W,y:-Math.random()*H*.5,vx:(Math.random()-.5)*H*.1,vy:H*(.22+Math.random()*.25),l:3.4,m:3.4,r:H*.011*(1+Math.random()),a:Math.random()*6,col:pal[i%pal.length],kind:'conf'})}
 function event(e,v){const p=e.p>=0?v.P[e.p]:null;
  if(e.k==='kick'&&p)puff(p.x,p.y,.1,5,look.dust);if(e.k==='slide'&&p)puff(p.x,p.y,.1,9,look.dust,2.5);if(e.k==='steal'&&p)puff(p.x,p.y,1,7,'#ffd21f',3,'star');
  if(e.k==='save'&&p){puff(p.x,p.y,1.4,10,'#fff',3.5,'star');R.shake=.25}if(e.k==='post'){puff(v.ball.x,v.ball.y,v.ball.z,8,'#fff',4,'star');R.shake=.35}
  if(e.k==='super'){R.shake=.4;R.flash=.25}if(e.k==='power'&&p)puff(p.x,p.y,1,16,'#7ef0ff',4,'star');if(e.k==='dash'&&p)puff(p.x,p.y,.1,5,look.dust);
  if(e.k==='goal'){R.cheer=5;R.shake=.5;confetti(110)}if(e.k==='bounce')puff(v.ball.x,v.ball.y,.05,3,look.dust,1);if(e.k==='end'){R.cheer=6;confetti(130)}}
 function player(v,i){
  const p=v.P[i],sp=sprites[i],k=s(p.y),dx=p.dx*M,ad=Math.abs(dx),view=ad>.52?1:p.dy<0?2:0,flip=dx<0?-1:1,scorer=v.party===i,ctl=v.ctl.indexOf(i);
  c.save();c.translate(X(p.x,p.y),Y(0,p.y,0));c.scale(k,k);
  Fig.body(c,sp,{view:p.act===A.PARTY&&!(p.v>1)||p.act===A.SAD?0:view,flip:view===1&&p.act!==A.PARTY?flip:1,run:p.run,v:p.v,act:p.act,at:p.at,t:R.t+i*.37,dance:scorer?i%4:p.v>1?2:0,dive:p.dy>0?1:-1});c.restore();
  if(ctl>=0&&(v.phase==='play'||v.phase==='kickoff')){const h=2.62*sp.sc,x=X(p.x,p.y),y=Y(0,p.y,h)-Math.abs(Math.sin(R.t*5))*.12*k,q=.3*k;c.beginPath();c.moveTo(x-q,y-q);c.lineTo(x+q,y-q);c.lineTo(x,y+q*.45);c.closePath();c.fillStyle=ctl===o.me||o.me<0&&ctl===0?'#ffd21f':'#35e0ff';c.fill();c.strokeStyle=INK;c.lineWidth=.08*k;c.stroke();
   if(o.names!==false){c.font=`700 ${Math.max(.52*k,11*dpr)}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=.17*k;c.strokeStyle=INK;c.lineJoin='round';c.strokeText(sp.p.name,x,y-q*1.35);c.fillStyle='#fff';c.fillText(sp.p.name,x,y-q*1.35)}
   if(v.pow[ctl]>0){const w=1.5*k,X0=x-w/2,Y0=Y(0,p.y,0)+.28*k;c.fillStyle=INK;c.beginPath();c.roundRect(X0-.06*k,Y0-.06*k,w+.12*k,.36*k,.18*k);c.fill();c.fillStyle=v.pow[ctl]>.93?'#e5242f':v.pow[ctl]>.6?'#f58220':'#7be06a';c.beginPath();c.roundRect(X0,Y0,w*v.pow[ctl],.24*k,.12*k);c.fill()}
  }
 }
 function item(it){const k=s(it.y),x=X(it.x,it.y),y=Y(0,it.y,1+Math.sin(R.t*3)*.15);shadow(it.x,it.y,.5);c.save();c.translate(x,y);c.scale(k,k);const col=['#ffd21f','#f062a6','#7be06a','#8fe9ff'][it.k];E(c,0,0,.72,.72,col,INK,.09);E(c,-.22,-.28,.2,.13,'#ffffffb0');
  if(it.k===0){c.fillStyle=INK;c.scale(.8,.8);c.fill(new Path2D(Fig.ICON.raio))}if(it.k===1)Fig.ball(c,0,0,.46,R.t,'classica');if(it.k===2)P(c,'M-.42 .32V-.3H.42V.32M-.42 -.08H.42M-.14 -.3V.32M.14 -.3V.32',null,INK,.08);if(it.k===3)for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI/3);L(c,[[0,-.46],[0,.46]],INK,.09);L(c,[[-.13,-.38],[0,-.25],[.13,-.38]],INK,.07);L(c,[[-.13,.38],[0,.25],[.13,.38]],INK,.07);c.restore()}c.restore()}
 function draw(v,dt){
  if(!W)return;
  R.t+=dt;const B=v.ball,near=v.phase==='replay',lim=Math.max(0,HL+4.2-W/2/s(4));
  let tx=B.x*M+(v.phase==='play'?0:0);if(v.phase==='goal'&&v.party>=0)tx=v.P[v.party].x*M;tx=Math.max(-lim,Math.min(lim,tx));R.cam+=(tx-R.cam)*Math.min(1,dt*(Math.abs(tx-R.cam)>12?9:4.2));
  const z=v.phase==='goal'||R.close?1.28:1;R.zoom+=(z-R.zoom)*Math.min(1,dt*3);R.shake=Math.max(0,R.shake-dt);
  c.setTransform(1,0,0,1,0,0);
  if(R.zoom>1.002){const f=v.phase==='goal'&&v.party>=0?v.P[v.party]:B,fx=X(f.x,f.y),fy=Y(0,f.y,1);c.translate(W/2,H*.55);c.scale(R.zoom,R.zoom);const q=(R.zoom-1)/.28;const ox=W/2+(fx-W/2)*q,oy=H*.55+(fy-H*.55)*q;const mx=W/2/R.zoom,my0=H*.55/R.zoom,my1=H*.45/R.zoom;c.translate(-Math.max(mx,Math.min(W-mx,ox)),-Math.max(my0,Math.min(H-my1,oy)))}
  if(R.shake>0&&!o.calm)c.translate((Math.random()-.5)*R.shake*H*.03,(Math.random()-.5)*R.shake*H*.03);
  c.drawImage(skyC,W/2-skyC.width/2-R.cam*uf*.3,top-skyC.height+2);if(top-skyC.height>0){c.fillStyle='#0b1038';c.fillRect(0,0,W,top-skyC.height+3)}
  R.cheer=Math.max(0,R.cheer-dt);const hot=v.phase==='play'&&Math.abs(B.x)>HL-7;const frame=R.cheer>0?Math.floor(R.t*5)%2:hot?Math.floor(R.t*2.5)%2:0;
  const st=standC[frame&1];c.drawImage(st,W/2-st.width/2-R.cam*uf,top-st.height);
  field(v);boards();goalNet(-1,v.gw[0],0);goalNet(1,v.gw[1],0);
  for(const it of v.items)item(it);
  v.P.forEach((p,i)=>{shadow(p.x,p.y,.55);const k=v.ctl.indexOf(i);if(k>=0){const q=s(p.y);c.beginPath();c.ellipse(X(p.x,p.y),Y(0,p.y,0),.78*q,.3*q,0,0,TAU);c.strokeStyle=k===o.me||o.me<0&&k===0?'#ffd21f':'#35e0ff';c.lineWidth=.13*q;c.stroke();const a=Math.atan2(p.dy*.38,p.dx*M);c.beginPath();c.moveTo(X(p.x+p.dx*1.35,p.y+p.dy*1.35),Y(0,p.y+p.dy*1.35,0));const px=-p.dy*.22,py=p.dx*.22;c.lineTo(X(p.x+p.dx*.95+px,p.y+p.dy*.95+py),Y(0,p.y+p.dy*.95+py,0));c.lineTo(X(p.x+p.dx*.95-px,p.y+p.dy*.95-py),Y(0,p.y+p.dy*.95-py,0));c.fillStyle=c.strokeStyle;c.fill()}});
  shadow(B.x,B.y,B.r*(1+B.z*.1),.34);
  const sp=Math.hypot(B.x-(R.lx??B.x),B.y-(R.ly??B.y))/Math.max(dt,.004);R.spin=(R.spin||0)+(B.x-(R.lx??B.x))*M*2.4;R.lx=B.x;R.ly=B.y;
  R.trail.push([B.x,B.y,B.z,B.sup]);if(R.trail.length>(B.sup?16:9))R.trail.shift();
  const list=v.P.map((p,i)=>[p.y,()=>player(v,i)]);
  list.push([B.y+.05,()=>{
   if(sp>11||B.sup)R.trail.forEach((q,i)=>{const f=i/R.trail.length,k=s(q[1]);c.globalAlpha=f*(B.sup?.75:.35);E(c,X(q[0],q[1]),Y(0,q[1],q[2]+B.r),B.r*k*(.35+f*.75)*(B.sup?1.7:1),B.r*k*(.35+f*.75)*(B.sup?1.7:1),B.sup?['#ff4d1a','#ff9a1a','#ffe14a'][i%3]:'#fff')});c.globalAlpha=1;
   if(B.sup)E(c,X(B.x,B.y),Y(0,B.y,B.z+B.r),B.r*s(B.y)*1.7,B.r*s(B.y)*1.7,'#ffd21f88');Fig.ball(c,X(B.x,B.y),Y(0,B.y,B.z+B.r),B.r*s(B.y)*1.05,R.spin,o.ball)}]);
  list.push([v.gw[0]+.01,()=>{goalNet(-1,v.gw[0],1);goalNet(1,v.gw[1],1)}]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  // partículas
  for(const p of v.P)if(p.v>5.5&&Math.random()<dt*7)puff(p.x,p.y,.05,1,look.dust,.6);
  R.fx=R.fx.filter(f=>(f.l-=dt)>0);for(const f of R.fx){
   if(f.scr){f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=dt*6;c.save();c.setTransform(1,0,0,1,0,0);c.translate(f.x+Math.sin(f.a)*f.r*2,f.y);c.rotate(f.a);c.fillStyle=f.col;c.fillRect(-f.r,-f.r*.5*Math.abs(Math.cos(f.a)),f.r*2,f.r*Math.abs(Math.cos(f.a))+1);c.restore();continue}
   f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=5*dt;if(f.z<0){f.z=0;f.vz=0}const k=s(f.y),x=X(f.x,f.y),y=Y(0,f.y,f.z);c.globalAlpha=Math.min(1,f.l*3);if(f.kind==='star')Fig.star(c,x,y,f.r*k*1.7,f.col,INK,.04*k);else E(c,x,y,f.r*k,f.r*k,f.col);c.globalAlpha=1}
  c.setTransform(1,0,0,1,0,0);
  if(o.rain){c.lineWidth=1.3*dpr;c.strokeStyle=id==='lua'?'#ffe9a8cc':'#dff2ff99';c.beginPath();for(let i=0;i<(id==='lua'?14:90);i++){const q=(R.t*(id==='lua'?.5:1.9)+hash(i)*7)%1,x=hash(i+31)*W*1.2-q*H*.2,y=q*H*1.1,l=H*(id==='lua'?.09:.045);c.moveTo(x,y);c.lineTo(x-l*.2-(id==='lua'?l:0),y+l)}c.stroke();if(id!=='lua'){c.fillStyle='#0a204826';c.fillRect(0,0,W,H)}}
  if(R.flash>0){R.flash-=dt;c.fillStyle=`rgba(255,240,170,${Math.max(0,R.flash)*2})`;c.fillRect(0,0,W,H)}
 }
 function radar(g,v,w,h){g.clearRect(0,0,w,h);g.fillStyle='#0b1f1699';g.beginPath();g.roundRect(0,0,w,h,h*.12);g.fill();g.strokeStyle='#ffffff77';g.lineWidth=1;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();const q=(x,y)=>[(x*M/HL/2+.5)*w*.94+w*.03,(y/HW/2+.5)*h*.9+h*.05];v.P.forEach((p,i)=>{const [x,y]=q(p.x,p.y);E(g,x,y,h*.06,h*.06,sprites[i].k.c1,v.ctl.includes(i)?'#ffd21f':'#fff',v.ctl.includes(i)?h*.045:h*.02)});const [x,y]=q(v.ball.x,v.ball.y);E(g,x,y,h*.045,h*.045,'#fff',INK,h*.025)}
 Object.assign(R,{resize,draw,event,confetti,radar,scale:s});return R;
}
// Cartão-postal do estádio e foto do time para os menus.
function postcard(cv,id,w,h){cv.width=w;cv.height=h;const c=cv.getContext('2d'),u=h/13,g=h*.72;c.save();c.setTransform(u,0,0,u,-(74*u-w)/2+u*2,g);sky(c,id,74,11);c.restore();c.save();c.setTransform(u*.92,0,0,u*.92,-(74*u*.92-w)/2,g);stand(c,id,74,0,['#e5242f','#ffd21f','#1b4fd8','#ffffff','#2fae4a']);c.restore();const L=LOOK[id];c.fillStyle=L.out;c.fillRect(0,g,w,h);for(let i=0;i<8;i++){c.fillStyle=i%2?L.g1:L.g2;c.beginPath();const a=(i-4)*w*.18+w/2,b=(i-4)*w*.3+w/2;c.moveTo(a,g+u*.4);c.lineTo(a+w*.18,g+u*.4);c.lineTo(b+w*.3,h);c.lineTo(b,h);c.fill()}c.fillStyle=L.line;c.fillRect(0,g+u*.4,w,u*.12)}
function teamPhoto(cv,team,id,w,h,t=0,cache){
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d');
 if(!cache.bg||cache.id!==id||cache.w!==w||cache.h!==h){cache.bg=canvas(w,h);postcard(cache.bg,id,w,h);cache.id=id;cache.w=w;cache.h=h}
 c.drawImage(cache.bg,0,0);const u=Math.min(h/4.3,w/7.4);if(cache.team!==team.rev||cache.u!==u){cache.sp=team.players.map((p,i)=>Fig.sprite(p,team.kit,i===0,Math.ceil(u*1.35)));cache.team=team.rev;cache.u=u}
 [[1,-2.55,0],[2,-1.28,.35],[0,0,0],[3,1.28,.35],[4,2.55,0]].forEach(([i,x,y],q)=>{const X=w/2+x*u*1.05,Y=h*.94-(q%2?0:u*.28);c.beginPath();c.ellipse(X,Y,.6*u,.17*u,0,0,TAU);c.fillStyle='#14092033';c.fill();c.save();c.translate(X,Y-Math.max(0,Math.sin(t*2.2+i*1.3)-.55)*u*.25);c.scale(u*1.24,u*1.24);const wave=Math.sin(t*.8+i*2)>.86;Fig.body(c,cache.sp[i],{view:0,t:t,mood:wave?'feliz':'normal',act:0});c.restore()});
 Fig.ball(c,w/2+u*.75,h*.94,u*.24,.3,'classica');
}
return {create,postcard,teamPhoto,LOOK};
})();
