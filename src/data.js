'use strict';
// Dados e validação dos times. Usado pelo navegador e pelo servidor das salas.
const Data=(()=>{
const BAD='merda merdas bosta bostas porra porras caralho caralhos cacete cacetes puta putas puto putos putaria putarias foda fodas foder fodase fodido fodida fodidos fodidas fudido fudida fuder fudase fdp vsf vtnc pqp arrombado arrombada arrombados arrombadas cu cus cuzinho cuzao cuzona buceta bucetas boceta bocetas xoxota piroca pica viado viados vadia vadias vagabunda vagabundo vagabundas vagabundos desgracado desgracada desgracados desgracadas babaca babacas otario otaria otarios otarias imbecil imbecis retardado retardada corno cornos corna filhodaputa filhadaputa vaitefoder tomarnocu fuck fucking fucker shit bitch asshole motherfucker dick cunt';
const SKIN=['#ffd9b8','#f3b98a','#d9935f','#a9673d','#7a4527','#4f2c1a'];
const HAIR=['#1f1a24','#4a2b1c','#8a4f24','#e0a93a','#c8452e','#8d949e','#2f7de0','#e0559f'];
const COLORS=['#e5242f','#f58220','#ffd21f','#2fae4a','#0c6b3a','#23b8d8','#1b4fd8','#17224f','#7a37c8','#f062a6','#ffffff','#20242c'];
const COLOR_NAMES=['Vermelho','Laranja','Amarelo','Verde','Verde-escuro','Azul-claro','Azul','Azul-marinho','Roxo','Rosa','Branco','Preto'];
// Cada time é todo masculino (m) ou todo feminino (f): cabelo, acessório e nome seguem o time.
const HAIR_OF={m:[['curto','Curto'],['topete','Topete'],['cacheado','Cacheado'],['raspado','Raspado'],['moicano','Moicano'],['careca','Careca']],
 f:[['comprido','Comprido'],['rabo','Rabo de cavalo'],['chiquinhas','Chiquinhas'],['trancas','Tranças'],['cacheado','Cacheado'],['coque','Coque']]};
const ACC_OF={m:[['nada','Nada'],['oculos','Óculos'],['faixa','Faixa'],['bone','Boné']],f:[['nada','Nada'],['laco','Laço'],['oculos','Óculos'],['faixa','Faixa'],['bone','Boné']]};
const PATS=[['liso','Liso'],['listras','Listras'],['faixas','Faixas'],['diagonal','Diagonal'],['metades','Metades'],['xadrez','Xadrez'],['mangas','Mangas'],['raio','Raio']];
const ICONS=[['estrela','Estrela'],['raio','Raio'],['coroa','Coroa'],['pata','Pata'],['fogo','Fogo'],['bola','Bola'],['foguete','Foguete'],['coracao','Coração']];
const SHAPES=['escudo','redondo','bandeira'];
const STATS=[['vel','Velocidade'],['chu','Chute'],['dri','Drible'],['def','Defesa']];
const POINTS=12;
const NAME_OF={m:'André Beto Caio Davi Enzo Gael Guga Heitor Hugo Igor João Kauã Léo Lucas Miguel Nando Otto Pedro Ravi Téo Tito Vini Zeca'.split(' '),
 f:'Alice Ana Bela Bia Clara Helena Iara Isa Júlia Lara Lia Lívia Luna Malu Manu Maya Mel Nina Rosa Sofi Yara'.split(' ')};
// Palpite pelo nome digitado; null quando dá para os dois.
const plain=n=>String(n).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim().split(/\s+/)[0]||'';
const KNOWN={m:new Set([...NAME_OF.m.map(plain),...'luca nicolas noah joshua felipe henrique jorge jose guilherme vicente dante jaime wallace alexandre filipe luis luiz gabriel rafael samuel daniel arthur artur theo matheus mateus thiago tiago carlos marcos'.split(' ')]),
 f:new Set([...NAME_OF.f.map(plain),...'isabel raquel ester esther miriam carmen ines agnes liz iris thais lais tais beatriz sophie nicole michele michelle ruth evelyn yasmin jasmin gigi liene mari jaqueline caroline karine aline elaine rose simone ivone emily heloise eloa lili'.split(' ')])};
const UNI=new Set('rafa dani juju ale gabi sasha kim cris duda ariel noa jo'.split(' '));
function guess(name){const n=plain(name);if(n.length<2||UNI.has(n))return null;if(KNOWN.m.has(n))return 'm';if(KNOWN.f.has(n))return 'f';if(n.length>2&&/a$/.test(n))return 'f';if(n.length>3&&/(o|os|or|son|ton|el|ur|us|ique)$/.test(n))return 'm';return null}
const TEAM_A=['Estrelas','Furacão','Trovão','Unidos','Craques','Foguetes','Relâmpago','Turma'];
const TEAM_B=['do Bairro','da Vila','do Recreio','da Escola','do Sol','da Rua 7','do Parque','da Praça'];

const rnd=a=>a[Math.floor(Math.random()*a.length)];
const int=(v,a,b,d)=>{v=Math.round(Number(v));return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};
const one=(v,list,d)=>list.includes(v)?v:d;

const fold=s=>String(s).normalize('NFKD').replace(/\p{M}/gu,'').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'').toLowerCase().replace(/[0134578@$]/g,ch=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s'})[ch]);
const forms=s=>[s,s.replace(/(.)\1+/g,'$1')];
const bad=new Set(BAD.split(/\s+/).filter(Boolean).flatMap(forms));
function rude(text){
 const n=fold(text),words=n.match(/[a-z]+/g)||[];
 return words.some(w=>forms(w).some(f=>bad.has(f)))||forms(n.replace(/[^a-z]/g,'')).some(f=>bad.has(f));
}
const clean=(s,max,d)=>{s=String(s??'').replace(/[\u0000-\u001F\u007F<>\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'').replace(/\s+/g,' ').trim();return [...s].slice(0,max).join('')||d};

function randomStats(){const s={vel:1,chu:1,dri:1,def:1},k=Object.keys(s);let n=POINTS-4;while(n){const i=rnd(k);if(s[i]<5){s[i]++;n--}}return s}
function randomPlayer(i,used=[],g='m'){
 const free=NAME_OF[g].filter(n=>!used.includes(n)),st=randomStats();
 if(i===0&&st.def<4){const m=['vel','chu','dri'].sort((a,b)=>st[b]-st[a]);while(st.def<4){st[m.sort((a,b)=>st[b]-st[a])[0]]--;st.def++}}
 return {g,name:rnd(free),num:i===0?1:[0,7,10,9,11][i],skin:rnd(SKIN),hair:rnd(HAIR_OF[g])[0],hc:rnd(HAIR.slice(0,5)),acc:Math.random()<.45?rnd(ACC_OF[g])[0]:'nada',size:int(Math.random()*2.99-.49,0,2,1),st};
}
function randomKit(){let c1=rnd(COLORS),c2=rnd(COLORS);while(dist(c1,c2)<130)c2=rnd(COLORS);return {pat:rnd(PATS)[0],c1,c2,sh:rnd([c1,c2]),so:rnd([c1,c2])}}
function randomTeam(g=rnd(['m','f'])){
 const kit=randomKit(),players=[];
 for(let i=0;i<5;i++)players.push(randomPlayer(i,players.map(p=>p.name),g));
 return {g,name:rnd(TEAM_A)+' '+rnd(TEAM_B),badge:{sh:rnd(SHAPES),ic:rnd(ICONS)[0]},kit,players};
}
// Muda o time inteiro: aparência de todos e só os nomes que são do outro grupo.
function setGender(t,g){
 t.g=g;const used=t.players.map(p=>p.name);
 t.players.forEach((p,i)=>{p.g=g;if(!HAIR_OF[g].some(h=>h[0]===p.hair))p.hair=HAIR_OF[g][(i*2+p.num)%6][0];if(!ACC_OF[g].some(a=>a[0]===p.acc))p.acc='nada';
  const q=guess(p.name);if(q&&q!==g){p.name=rnd(NAME_OF[g].filter(n=>!used.includes(n)));used.push(p.name)}});return t}
// Tudo o que chega de outro aparelho passa por aqui antes de ir para a tela.
function cleanTeam(t){
 t=t&&typeof t==='object'?t:{};const k=t.kit||{},b=t.badge||{},src=Array.isArray(t.players)?t.players:[];
 const col=(v,d)=>one(v,COLORS,d),old=t.g!=='m'&&t.g!=='f',g=old?guess(src[4]?.name)||'m':t.g;
 const players=[];
 for(let i=0;i<5;i++){
  const p=src[i]||{},s=p.st||{},st={};let sum=0;
  for(const [key] of STATS){st[key]=int(s[key],1,5,3);sum+=st[key]}
  while(sum>POINTS){const m=Object.keys(st).sort((a,b)=>st[b]-st[a])[0];st[m]--;sum--}
  players.push({g,name:clean(p.name,10,'Craque '+(i+1)),num:int(p.num,1,99,i+1),skin:one(p.skin,SKIN,SKIN[2]),hair:one(p.hair,HAIR_OF[g].map(x=>x[0]),HAIR_OF[g][(i*2+int(p.num,1,99,i))%6][0]),hc:one(p.hc,HAIR,HAIR[0]),acc:one(p.acc,ACC_OF[g].map(x=>x[0]),'nada'),size:int(p.size,0,2,1),st});
 }
 const out={g,name:clean(t.name,20,'Meu Time'),badge:{sh:one(b.sh,SHAPES,'escudo'),ic:one(b.ic,ICONS.map(x=>x[0]),'estrela')},
  kit:{pat:one(k.pat,PATS.map(x=>x[0]),'liso'),c1:col(k.c1,COLORS[6]),c2:col(k.c2,COLORS[10]),sh:col(k.sh,COLORS[10]),so:col(k.so,COLORS[6])},players};
 return old?setGender(out,g):out; // times salvos antes da separação
}
const rudeTeam=t=>[t.name,...t.players.map(p=>p.name)].find(rude)||null;

const rgb=h=>{const v=parseInt(h.slice(1),16);return [v>>16&255,v>>8&255,v&255]};
const dist=(a,b)=>{a=rgb(a);b=rgb(b);return Math.hypot((a[0]-b[0]),(a[1]-b[1])*1.2,(a[2]-b[2])*.8)};
// Dois times com cores parecidas: o visitante entra com o uniforme reserva.
function awayKit(home,away){
 if(dist(home.c1,away.c1)>120)return away;
 const swap={...away,c1:away.c2,c2:away.c1,sh:away.c2};
 if(dist(home.c1,swap.c1)>120)return swap;
 const c1=['#ffffff','#ffd21f','#1b4fd8','#e5242f'].find(c=>dist(home.c1,c)>150);
 return {...away,pat:'mangas',c1,c2:away.c1===c1?'#20242c':away.c1,sh:c1};
}

// Adversários: a bicharada do Pantanal e do Cerrado.
const mk=(name,ic,sh,pat,c1,c2,so,skill,names)=>({name,skill,badge:{sh,ic},kit:{pat,c1,c2,sh:c2,so},names:names.split(' ')});
const RIVALS=[
 mk('Capivaras FC','coracao','redondo','liso','#e5242f','#ffd21f','#ffd21f',1,'Capi Lagoa Soneca Pipa Dentinho'),
 mk('Tatus-Bola','bola','redondo','faixas','#f58220','#20242c','#f58220',1,'Casca Tatá Bolota Rola Cavuca'),
 mk('Araras Azuis','estrela','bandeira','mangas','#1b4fd8','#ffd21f','#1b4fd8',2,'Penas Azul Bico Voa Rara'),
 mk('Tuiuiú United','coroa','escudo','liso','#ffffff','#e5242f','#20242c',2,'Tuiú Ninho Perna Garça Branca'),
 mk('Lobos-Guará','fogo','escudo','metades','#f58220','#ffffff','#20242c',2,'Guará Uivo Lobeira Cerrado Lua'),
 mk('Jacarés do Brejo','raio','escudo','xadrez','#0c6b3a','#2fae4a','#ffd21f',3,'Jaca Brejo Mordida Rabão Verde'),
 mk('Onças Pintadas','pata','escudo','raio','#ffd21f','#20242c','#20242c',3,'Pinta Garra Onci Rugido Mancha')
].map((t,k)=>{
 const h=n=>((k+1)*73+n*37)%97; // aparência fixa para cada adversário
 const make=g=>[1,1,1,1,1].map((_,i)=>({g,name:t.names[i],num:i?[0,7,10,9,11][i]:1,skin:SKIN[h(i)%6],hair:HAIR_OF[g][(h(i+5)+i)%6][0],hc:HAIR[h(i+9)%5],acc:h(i+3)%2?'nada':ACC_OF[g][h(i+3)%ACC_OF[g].length][0],size:h(i+2)%3,
  st:i===0?{vel:2,chu:2,dri:2,def:3+(t.skill>1)+(t.skill>2)}:{vel:2+(h(i)%2)+(t.skill>2),chu:2+(h(i+1)%3),dri:2+(h(i+2)%2)+(t.skill>1),def:2+(h(i+4)%3)}}));
 const of=g=>({g,name:t.name,badge:t.badge,kit:t.kit,players:make(g),skill:t.skill});return {...of('m'),m:of('m'),f:of('f')};
});

const STADIUMS=[
 {id:'campinho',name:'Campinho de Terra',tip:'Bola quica bastante',k:.95,g:20,b:.62},
 {id:'praia',name:'Praia do Sol',tip:'Areia segura a bola',k:1.45,g:20,b:.35},
 {id:'escola',name:'Quadra da Escola',tip:'Bola corre muito',k:.62,g:20,b:.66},
 {id:'arena',name:'Arena Golaço',tip:'Gramado de campeão',k:.85,g:20,b:.55},
 {id:'pantanal',name:'Pantanal',tip:'Capivaras na torcida',k:1.05,g:20,b:.5},
 {id:'lua',name:'Copa da Lua',tip:'Bola flutua no ar',k:.5,g:8,b:.75}];
const BALLS=[
 {id:'classica',name:'Clássica'},{id:'colorida',name:'Colorida'},
 {id:'melancia',name:'Melancia',need:'gol1'},{id:'fogo',name:'De fogo',need:'super'},{id:'planeta',name:'Planeta',need:'lua'},{id:'ouro',name:'De ouro',need:'copa'}];
return {SKIN,HAIR,COLORS,COLOR_NAMES,HAIR_OF,ACC_OF,NAME_OF,guess,setGender,PATS,ICONS,SHAPES,STATS,POINTS,RIVALS,STADIUMS,BALLS,rude,rudeTeam,clean,cleanTeam,randomTeam,randomPlayer,randomKit,randomStats,awayKit,dist,rgb};
})();
if(typeof module!=='undefined')module.exports=Data;
