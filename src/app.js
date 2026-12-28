'use strict';
// Telas, controles e ligação entre simulação, desenho, som e rede.
{
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),ico=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
const clone=o=>JSON.parse(JSON.stringify(o)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const App=window.GolacoApp||null;const KEY='golaco-v1';let rev=1;
const DEF=()=>({teams:[Data.randomTeam(),Data.randomTeam()],ready:false,ready2:false,opts:{stadium:'campinho',dur:120,n:5,level:0,ball:'classica',rain:false,crazy:false,rival:0},som:true,musica:true,voz:true,calm,canhoto:false,grande:false,got:{},won:{},cup:null,saw:false,wins:0});
let st=DEF();try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.teams)){st={...st,...s,opts:{...st.opts,...s.opts},teams:[Data.cleanTeam(s.teams[0]),Data.cleanTeam(s.teams[1])]}}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
Object.assign(Sound.cfg,{som:st.som,musica:st.musica,voz:st.voz});
const PRIZES=[['gol1','Primeiro gol','Marque um gol','bola'],['tres','Artilheiro','Três gols num jogo com o mesmo jogador','fogo'],['super','Super chute','Faça gol com o super chute','raio'],['longe','De longe','Faça gol chutando de bem longe','foguete'],['zero','Muralha','Vença sem levar gol','coroa'],['lua','Astronauta','Vença na Copa da Lua','estrela'],['todos','Viajante','Vença nos seis estádios','pata'],['penal','Pé firme','Ganhe nos pênaltis','bola'],['amigo','Parceria','Jogue com um amigo','coracao'],['copa','Rei da mata','Ganhe a Copa dos Bichos','coroa']];
const fresh=[];function prize(id){if(st.got[id])return;st.got[id]=1;fresh.push(id);save();const p=PRIZES.find(x=>x[0]===id);if(M)talk('Figurinha nova: '+p[1]+'!',2600);Sound.sfx('star')}

// ---------- telas ----------
let mode='bot',back=null,photoT=0;
const cache={};
function badgeOn(cv,team,s=150){if(!cv)return;cv.width=cv.height=s;Fig.badge(cv.getContext('2d'),s/2,s/2,s*.44,team)}
function home(){Net.stop();App?.hospedar(false);stopMatch();$('page').hidden=true;$('home').hidden=false;$('stage').hidden=true;const t=st.teams[0];$('myName').textContent=t.name;$('myStar').textContent=st.ready?'Capitão: '+t.players[4].name:'Monte seu time';badgeOn($('myBadge'),t);const n=Object.keys(st.got).length;$('albumN').textContent=`Meu álbum: ${n} de ${PRIZES.length} figurinhas`;sndIcon();Sound.set('menu');scrollTo(0,0)}
function sndIcon(){$('bSom').innerHTML=ico(st.som?'som':'mudo');$('bSom').setAttribute('aria-pressed',st.som)}
function page(title,html,o={}){$('home').hidden=true;$('stage').hidden=true;const p=$('page');p.hidden=false;back=o.back||home;p.innerHTML=`<div class="bar"><button class="rnd" id="pBack" aria-label="Voltar">${ico('back')}</button><h2>${title}</h2>${o.right||''}</div>${o.steps?`<div class="steps" role="img" aria-label="Passo ${o.steps[0]+1} de ${o.steps[1]}">${Array.from({length:o.steps[1]},(_,i)=>`<i class="${i<=o.steps[0]?'on':''}"></i>`).join('')}</div>`:''}<div class="in">${html}</div>${o.foot?`<div class="foot">${o.foot}</div>`:''}`;$('pBack').onclick=()=>{Sound.sfx('tap');back()};if(!o.stay)scrollTo(0,0)}
const on=(sel,fn,root=$('page'))=>root.querySelectorAll(sel).forEach(b=>b.addEventListener('click',()=>{Sound.sfx('tap');fn(b)}));
function chooseMode(m){mode=m;if(!st.ready)return wizard(0,0,()=>chooseMode(m));if(m==='bot')return setup();if(m==='amigo')return friend();if(m==='copa')return cup();if(m==='penal')return penalSetup()}

// ---------- montagem do time ----------
function wizard(ti,step,done,sel=4){
 const t=st.teams[ti],titles=['Nomes','Uniforme','Jogadores'],next=()=>{const bad=Data.rudeTeam(Data.cleanTeam(t));if(bad){note('Troque o nome "'+bad+'" por outro mais legal.');return}st.teams[ti]=Data.cleanTeam(t);rev++;save();if(step<2)wizard(ti,step+1,done);else{st[ti?'ready2':'ready']=true;save();done()}};
 const note=m=>{let e=$('wMsg');if(!e){e=document.createElement('p');e.id='wMsg';e.className='msg err';$('page').querySelector('.in').append(e)}e.textContent=m;e.scrollIntoView({block:'center'})};
 const again=(s=sel)=>{const y=scrollY;wizard(ti,step,done,s);scrollTo(0,y)};
 let html='';
 if(step===0)html=`<div class="paper"><div class="lb">Este time é</div><div class="seg"><button data-g="m" class="${t.g==='m'?'on':''}" aria-pressed="${t.g==='m'}">Masculino</button><button data-g="f" class="${t.g==='f'?'on':''}" aria-pressed="${t.g==='f'}">Feminino</button></div><div class="cards gap" style="padding-bottom:16px">${t.players.map((q,i)=>`<div class="fig"><canvas data-fig="${i}"></canvas></div>`).join('')}</div>
  <label for="wMe">${ti?'Nome do amigo':'Seu nome no jogo'}</label><input type="text" id="wMe" maxlength="10" autocomplete="off" value="${st[ti?'ready2':'ready']?esc(t.players[4].name):''}" placeholder="Como a torcida grita?"><p class="msg" id="wHint" hidden></p><p class="mut">Você entra em campo de atacante, com a camisa ${t.players[4].num}.</p>
  <label class="gap" for="wTeam">Nome do time</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="wTeam" maxlength="20" autocomplete="off" value="${esc(t.name)}"><button class="sec" id="wDice" aria-label="Sortear nome">${ico('dado')}</button></div></div>
  <div class="paper"><div class="row" style="justify-content:center"><canvas id="wBadge" style="width:130px;height:130px"></canvas></div><div class="lb">Formato do escudo</div><div class="seg">${Data.SHAPES.map(s=>`<button data-sh="${s}" class="${t.badge.sh===s?'on':''}">${{escudo:'Escudo',redondo:'Redondo',bandeira:'Bandeira'}[s]}</button>`).join('')}</div>
  <div class="lb gap">Símbolo</div><div class="chips">${Data.ICONS.map(([k,n])=>`<button class="chip ${t.badge.ic===k?'on':''}" data-ic="${k}"><canvas data-bic="${k}"></canvas>${n}</button>`).join('')}</div></div>`;
 if(step===1){const k=t.kit,sw=(key,n)=>`<div class="lb gap">${n}</div><div class="sw">${Data.COLORS.map((c,i)=>`<button style="background:${c}" data-c="${key}" data-v="${c}" class="${k[key]===c?'on':''}" aria-label="${n}: ${Data.COLOR_NAMES[i]}" aria-pressed="${k[key]===c}"></button>`).join('')}</div>`;
  html=`<div class="paper"><div class="kitview"><canvas id="wKit"></canvas></div><div class="row gap" style="justify-content:center"><button class="sec blue" id="wRnd">${ico('dado')}Sortear uniforme</button></div></div>
  <div class="paper"><div class="lb">Estampa</div><div class="chips">${Data.PATS.map(([p,n])=>`<button class="chip ${k.pat===p?'on':''}" data-pat="${p}"><canvas data-kp="${p}"></canvas>${n}</button>`).join('')}</div>${sw('c1','Cor da camisa')}${sw('c2','Cor da estampa')}${sw('sh','Calção')}${sw('so','Meião')}</div>`}
 if(step===2){const p=t.players[sel],sum=Object.values(p.st).reduce((a,b)=>a+b,0),left=Data.POINTS-sum,pick=(key,list)=>`<div class="chips" style="grid-template-columns:repeat(3,minmax(0,1fr))">${list.map(([v,n])=>`<button class="chip ${p[key]===v?'on':''}" data-k="${key}" data-v="${v}"><canvas data-head="${key}:${v}"></canvas>${n}</button>`).join('')}</div>`,cols=(key,list,n)=>`<div class="sw" style="grid-template-columns:repeat(${list.length},minmax(0,1fr))">${list.map((c,i)=>`<button style="background:${c}" data-k="${key}" data-v="${c}" class="${p[key]===c?'on':''}" aria-label="${n} ${i+1}"></button>`).join('')}</div>`;
  html=`<div class="cards">${t.players.map((q,i)=>`<button class="fig ${i===sel?'on':''}" data-sel="${i}"><canvas data-fig="${i}"></canvas><span>${esc(q.name)}</span></button>`).join('')}</div>
  <div class="row" style="margin-bottom:16px"><button class="sec blue" id="wAll" style="flex:1">${ico('dado')}Sortear todos</button><button class="sec" id="wOne" style="flex:1">${ico('dado')}Só ${esc(p.name)}</button></div>
  <div class="paper"><div class="row" style="flex-wrap:nowrap;align-items:end"><div style="flex:1"><label for="wN">${sel===0?'Goleiro':sel===4?'Atacante':sel===1?'Zagueiro':'Meio-campo'}</label><input type="text" id="wN" maxlength="10" autocomplete="off" value="${esc(p.name)}"></div><div style="width:92px"><label for="wNum">Camisa</label><input type="text" inputmode="numeric" id="wNum" maxlength="2" value="${p.num}"></div></div>
   <p class="msg" id="wHint" hidden></p><div class="row sp gap"><span class="lb" style="margin:0">Habilidades</span><span class="pts">${left?left+(left>1?' pontos livres':' ponto livre'):'Pontos completos'}</span></div>
   ${Data.STATS.map(([k,n])=>`<div class="stat"><span>${n}</span><button data-st="${k}" data-d="-1" ${p.st[k]<=1?'disabled':''} aria-label="Menos ${n}">−</button><div class="pips" role="img" aria-label="${n} ${p.st[k]} de 5">${[1,2,3,4,5].map(i=>`<i class="${i<=p.st[k]?'on':''}"></i>`).join('')}</div><button data-st="${k}" data-d="1" ${p.st[k]>=5||!left?'disabled':''} aria-label="Mais ${n}">+</button></div>`).join('')}
   ${sel===0?'<p class="mut">No goleiro, Defesa é o que mais ajuda a pegar chutes.</p>':''}</div>
  <div class="paper"><div class="lb">Pele</div>${cols('skin',Data.SKIN,'Tom')}<div class="lb gap">Cabelo</div>${pick('hair',Data.HAIR_OF[t.g])}<div class="lb gap">Cor do cabelo</div>${cols('hc',Data.HAIR,'Cor')}<div class="lb gap">Acessório</div>${pick('acc',Data.ACC_OF[t.g])}<div class="lb gap">Tamanho</div><div class="seg">${['Pequeno','Médio','Grande'].map((n,i)=>`<button data-k="size" data-v="${i}" class="${p.size===i?'on':''}">${n}</button>`).join('')}</div></div>`}
 page(ti?'Time do amigo: '+titles[step].toLowerCase():titles[step],html,{steps:[step,ti?3:4],back:()=>step?wizard(ti,step-1,done):ti?done():home(),foot:`<button class="big" id="wNext">${step<2?'Continuar':'Time pronto!'}</button>`});
 $('wNext').onclick=()=>{Sound.sfx('tap');if(step===0){t.players[4].name=Data.clean($('wMe').value,10,'')||t.players[4].name;t.name=$('wTeam').value.trim()||t.name}next()};
 if(step===0){const names=()=>{t.name=$('wTeam').value;if($('wMe').value.trim())t.players[4].name=$('wMe').value},paint=()=>{badgeOn($('wBadge'),t,300);$('page').querySelectorAll('[data-bic]').forEach(c=>badgeOn(c,{...t,badge:{...t.badge,ic:c.dataset.bic}},110))};paint();
  const figs=()=>$('page').querySelectorAll('[data-fig]').forEach(c=>card(c,t,+c.dataset.fig));figs();$('wTeam').oninput=names;
  // o nome da criança escolhe o time sozinho até ela tocar em Masculino ou Feminino
  $('wMe').oninput=()=>{names();const q=Data.guess($('wMe').value);$('wHint').hidden=true;if(!q||q===t.g)return;if(t.picked||st[ti?'ready2':'ready'])return hint($('wHint'),$('wMe').value,q);swap(q);$('page').querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===q));figs()};
  const swap=g=>{const me=$('wMe').value.trim();Data.setGender(t,g);if(me)t.players[4].name=me;rev++};
  on('[data-g]',b=>{t.picked=true;names();swap(b.dataset.g);keepMe(again);$('wMe').oninput()});
  $('wDice').onclick=()=>{Sound.sfx('dice');$('wTeam').value=t.name=Data.randomTeam(t.g).name};on('[data-sh]',b=>{names();t.badge.sh=b.dataset.sh;keepMe(again)});on('[data-ic]',b=>{names();t.badge.ic=b.dataset.ic;keepMe(again)})}
 function hint(e,name,q){e.hidden=false;e.textContent=`${name.trim()} parece nome ${q==='f'?'feminino':'masculino'}, e este time é ${t.g==='f'?'feminino':'masculino'}. Troque o nome ou mude o time inteiro ${step?'no passo Nomes':'ali em cima'}.`}
 function keepMe(f){const v=$('wMe').value;f();$('wMe').value=v}
 if(step===1){kitView($('wKit'),t);$('page').querySelectorAll('[data-kp]').forEach(c=>{c.width=c.height=110;const g=c.getContext('2d');g.translate(55,52);g.scale(92,92);Fig.torso(g,{...t.kit,pat:c.dataset.kp},'',1)});
  on('[data-c]',b=>{t.kit[b.dataset.c]=b.dataset.v;again()});on('[data-pat]',b=>{t.kit.pat=b.dataset.pat;again()});$('wRnd').onclick=()=>{Sound.sfx('dice');t.kit=Data.randomKit();again()}}
 if(step===2){const p=t.players[sel],q=Data.guess(p.name);if(q&&q!==t.g)hint($('wHint'),p.name,q);$('page').querySelectorAll('[data-fig]').forEach(c=>card(c,t,+c.dataset.fig));$('page').querySelectorAll('[data-head]').forEach(c=>{c.width=c.height=110;const g=c.getContext('2d'),[k,v]=c.dataset.head.split(':');g.translate(55,64);g.scale(29,29);Fig.head(g,{...p,[k]:v},0,'normal',t.kit)});
  $('wN').onchange=()=>{p.name=Data.clean($('wN').value,10,p.name);again()};$('wNum').onchange=()=>{const n=parseInt($('wNum').value,10);if(n>0&&n<100)p.num=n;again()};
  on('[data-sel]',b=>again(+b.dataset.sel));on('[data-st]',b=>{p.st[b.dataset.st]+=+b.dataset.d;again()});on('[data-k]',b=>{const k=b.dataset.k;p[k]=k==='size'?+b.dataset.v:b.dataset.v;again()});
  $('wAll').onclick=()=>{Sound.sfx('dice');const me=t.players[4].name,used=[me];t.players=t.players.map((q,i)=>{const n=Data.randomPlayer(i,used,t.g);if(i===4)n.name=me;used.push(n.name);return n});again()};
  $('wOne').onclick=()=>{Sound.sfx('dice');const n=Data.randomPlayer(sel,t.players.map(q=>q.name),t.g);n.name=p.name;n.num=p.num;t.players[sel]=n;again()}}
}
function card(c,t,i){const w=c.width=200,h=c.height=250,g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#8fdcff');gr.addColorStop(1,'#e6fbff');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#ffffff66';for(let k=0;k<12;k+=2){g.beginPath();g.moveTo(w/2,h*.55);g.arc(w/2,h*.55,h,k*Math.PI/6,(k+1)*Math.PI/6);g.fill()}g.fillStyle='#46b45c';g.fillRect(0,h*.86,w,h);const sp=Fig.sprite(t.players[i],t.kit,i===0,110);g.save();g.translate(w/2,h*.95);g.scale(88/sp.sc**.5,88/sp.sc**.5);Fig.body(g,sp,{view:0});g.restore();g.font='34px "Titan One"';g.textAlign='left';g.lineWidth=7;g.strokeStyle='#fff';g.fillStyle='#14281c';g.lineJoin='round';g.strokeText(t.players[i].num,10,38);g.fillText(t.players[i].num,10,38)}
function kitView(c,t){const r=2,w=c.width=Math.max(300,c.clientWidth)*r,h=c.height=240*r,g=c.getContext('2d'),s=Fig.sprite(t.players[4],t.kit,false,190),k=Fig.sprite(t.players[0],t.kit,true,150);[[.24,s,0,82],[.52,s,2,82],[.8,k,0,74]].forEach(([x,sp,v,z])=>{g.save();g.translate(w*x,h*.94);g.scale(z*r/sp.sc,z*r/sp.sc);Fig.body(g,sp,{view:v});g.restore()})}

// ---------- estádio e regras ----------
const rival=i=>Data.RIVALS[((i%7)+7)%7][st.teams[0].g];
function setup(){
 const o=st.opts,bot=mode==='bot',net=mode==='criar',duo=mode==='duo';if(!st.ready2&&duo&&!st.teams[1].seen){st.teams[1]={...Data.randomTeam(st.teams[0].g),seen:1};save()}
 const foe=bot?rival(o.rival):duo?st.teams[1]:null,seg=(k,list)=>`<div class="seg">${list.map(([v,n])=>`<button data-o="${k}" data-v="${v}" class="${String(o[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`,tog=(k,n,d)=>`<div class="opt"><span><b>${n}</b><br><small class="mut">${d}</small></span><button class="tog" data-t="${k}" aria-pressed="${!!o[k]}" aria-label="${n}"></button></div>`;
 page('Escolha o estádio',`<div class="post">${Data.STADIUMS.map(s=>`<button data-o="stadium" data-v="${s.id}" class="${o.stadium===s.id?'on':''}"><canvas data-post="${s.id}"></canvas><b>${s.name}</b><small>${s.tip}</small></button>`).join('')}</div>
 ${foe?`<div class="paper gap"><div class="vs"><div><canvas id="v0"></canvas><b>${esc(st.teams[0].name)}</b></div><i>x</i><div><canvas id="v1"></canvas><b>${esc(foe.name)}</b></div></div><div class="row gap" style="justify-content:center">${bot?`<button class="sec" id="rv">Trocar adversário</button>`:`<button class="sec blue" id="ed">${ico('lapis')}Montar time do amigo</button><button class="sec" id="rt">${ico('dado')}Sortear</button>`}</div></div>`:''}
 <div class="paper gap">${bot?`<div class="lb">Dificuldade</div>${seg('level',[[0,'Fácil'],[1,'Médio'],[2,'Craque']])}`:''}<div class="lb ${bot?'gap':''}">Tempo de jogo</div>${seg('dur',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']])}<div class="lb gap">Jogadores em campo</div>${seg('n',[[3,'3 contra 3'],[5,'5 contra 5']])}
 <div class="lb gap">Bola</div><div class="balls">${Data.BALLS.map(b=>{const lock=b.need&&!st.got[b.need];return `<button data-ball="${b.id}" class="${o.ball===b.id?'on':''} ${lock?'lock':''}"><canvas data-bl="${b.id}"></canvas>${lock?'Bloqueada':b.name}</button>`}).join('')}</div><p class="mut" id="ballTip"></p></div>
 <div class="paper">${tog('crazy','Modo maluco','Raio, gelo, bola gigante e golzão aparecem no campo')}${tog('rain','Chuva','A bola e os jogadores escorregam mais')}</div>`,
 {steps:[3,4],stay:setup.keep,back:()=>mode==='bot'?home():friend(),foot:`<button class="big" id="go">${net?'Criar sala':'Jogar!'}</button><p class="msg err" id="sMsg" hidden></p>`});setup.keep=false;
 const re=()=>{save();setup.keep=true;const y=scrollY;setup();scrollTo(0,y)};
 $('page').querySelectorAll('[data-post]').forEach(c=>Render.postcard(c,c.dataset.post,400,250));$('page').querySelectorAll('[data-bl]').forEach(c=>{c.width=c.height=90;Fig.ball(c.getContext('2d'),45,45,38,.3,c.dataset.bl)});
 if(foe){badgeOn($('v0'),st.teams[0],200);badgeOn($('v1'),foe,200)}
 on('[data-o]',b=>{const k=b.dataset.o,v=b.dataset.v;o[k]=k==='stadium'?v:+v;re()});on('[data-t]',b=>{o[b.dataset.t]=!o[b.dataset.t];re()});
 on('[data-ball]',b=>{const x=Data.BALLS.find(q=>q.id===b.dataset.ball);if(x.need&&!st.got[x.need]){const p=PRIZES.find(q=>q[0]===x.need);$('ballTip').textContent=`Para liberar: ${p[2].toLowerCase()}.`;return}o.ball=x.id;re()});
 on('#rv',()=>{o.rival=(o.rival+1)%7;re()});on('#rt',()=>{st.teams[1]={...Data.randomTeam(st.teams[0].g),seen:1};rev++;re()});on('#ed',()=>wizard(1,0,()=>{mode='duo';setup()}));
 on('#go',()=>{save();if(net)return createRoom();play({teams:[st.teams[0],foe],human:[true,duo],kind:duo?'duo':'bot'})});
}

// ---------- amigo ----------
let lanInfo=null,where='',wifi=null; // where: '' neste endereço, 'web' pela internet, 'lan' no Wi-Fi (os dois últimos só no aplicativo)
const netCard=(k,title,text)=>`<div class="paper"><h3>${title}</h3><p class="mut" id="fInfo${k}">${text}</p><div id="fNet${k}"><button class="big gap" data-new="${k}" style="background:#35b0ff;color:#04223c;box-shadow:0 6px 0 #1a7fc4">Criar sala</button>${k==='lan'?`<button class="sec gap" id="fHot" style="width:100%">Sem Wi-Fi? Criar uma rede neste celular</button><p class="msg" id="fHotM" hidden></p>`:''}<label class="gap" for="fCode${k}">Já tem um código?</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="fCode${k}" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="ABCDE" style="text-transform:uppercase;letter-spacing:.15em"><button class="sec blue" id="fJoin${k}" data-join="${k}">Entrar</button></div></div><p class="msg err" id="fMsg${k}" hidden></p></div>`;
function friend(){
 mode='amigo';page('Jogar com um amigo',`<div class="paper"><h3>No mesmo aparelho</h3><p class="mut">Cada um segura um lado da tela. Funciona sem internet e fica melhor em tablet ou computador.</p><button class="big gap" id="fDuo">Dois jogadores aqui</button></div>
 ${App?netCard('lan','Perto, sem internet','Os dois celulares no mesmo Wi-Fi. O amigo entra pelo aplicativo ou pelo navegador, até no iPhone.')+netCard('web','Longe, pela internet','Um cria a sala e manda o código. O outro entra com o próprio time.'):netCard('','Cada um no seu aparelho','Um cria a sala e manda o código. O outro entra com o próprio time.')}`);
 on('#fDuo',()=>{mode='duo';setup()});on('[data-new]',b=>{where=b.dataset.new;mode='criar';setup()});on('[data-join]',b=>enter(b.dataset.join));
 $('page').querySelectorAll('[id^=fCode]').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')enter(i.id.slice(5))});
 on('#fHot',()=>{say('fHotM','Criando a rede…');App.rede()});if(App&&wifi)showWifi();
 if(!App)Net.ping().then(r=>{lanInfo=r;if(!$('fNet'))return;if(!r){$('fNet').hidden=true;$('fInfo').textContent=Net.OFF?'As salas online funcionam na versão publicada no site do jogo. Aqui dá para jogar com o amigo no mesmo aparelho.':'Sem conexão com o servidor das salas. Confira a internet ou o Wi-Fi e abra esta tela de novo.'}else if(r.relayOk)$('fInfo').textContent='Vocês estão na rede local: os dois aparelhos precisam estar no mesmo Wi-Fi, mesmo sem internet.'});
}
function showWifi(){say('fHotM',`Rede criada: ${wifi.nome}. Senha: ${wifi.senha||'sem senha'}. Agora crie a sala.`)}
window.onRede=r=>{wifi=r&&r.nome?r:null;if(wifi)showWifi();else say('fHotM',r?.erro||'A rede foi desligada.');if(room&&!M){opening='';lobby()}};
let found=null;window.onAchados=l=>found?.(Array.isArray(l)?l:[]);
async function enter(k){where=k;const code=$('fCode'+k).value;if(k!=='lan')return join(code);
 if(!/^[A-HJ-NP-Z2-9]{5}$/i.test(code.trim()))return say('fMsglan','O código tem 5 letras ou números.');const b=$('fJoinlan');b.disabled=true;say('fMsglan','Procurando a sala no Wi-Fi…');
 const ips=await new Promise(r=>{found=r;setTimeout(()=>r([]),9000);App.procurar()});found=null;if(!$('fJoinlan'))return;
 let err='Não achei o celular do amigo. Confira se os dois estão no mesmo Wi-Fi.';for(const ip of ips){try{return await join(code,`http://${ip}:8797`)}catch(e){err=e.message}}b.disabled=false;say('fMsglan',err)}
const place=()=>App?(where==='web'?Net.SITE:''):'';
const say=(id,m)=>{const e=$(id);if(e){e.hidden=!m;e.textContent=m||''}};
let room=null,myTeam=0,roomMsg='',opening='';
const cb={room(r){const had=room?.peer;room=r;if(r.peer&&!had){roomMsg='';Sound.sfx('star')}if(had&&!r.peer&&!M)roomMsg='Seu amigo saiu da sala.';if(!M)lobby()},
 open(){roomMsg='';if(!M)lobby()},
 lost(){if(M&&M.net){M.halt=true;panel(`<h2>A conexão caiu</h2><p>Seu amigo ficou sem sinal ou fechou o jogo. A sala continua aberta por um tempo.</p><div class="row"><button class="sec" data-a="menu">Menu</button><button class="sec blue" data-a="sala">Voltar para a sala</button></div>`,{menu:home,sala(){stopMatch();lobby()}})}else{roomMsg='Reconectando com seu amigo…';lobby()}},
 fail(m){roomMsg=m;if(!M)lobby()},msg:onNet};
async function createRoom(){const b=$('go');b.disabled=true;b.textContent='Criando…';try{Net.use(place());if(App){where==='web'?App.internet():App.hospedar(true)}myTeam=0;room=null;roomMsg='';opening='';const o=st.opts;await Net.start(true,{team:st.teams[0],opts:{stadium:o.stadium,ball:o.ball,dur:o.dur,n:o.n,rain:o.rain,crazy:o.crazy}},cb)}catch(e){b.disabled=false;b.textContent='Criar sala';say('sMsg',e.message)}}
async function join(code,at){code=String(code||'').trim().toUpperCase();const w=App?where:'',m='fMsg'+w;if(!/^[A-HJ-NP-Z2-9]{5}$/.test(code)){say(m,'O código tem 5 letras ou números.');return}if(!at)say(m,'');const b=$('fJoin'+w);if(b)b.disabled=true;try{Net.use(at||place());if(App&&!at)App.internet();myTeam=1;room=null;roomMsg='';opening='';await Net.start(false,{code,team:st.teams[0]},cb)}catch(e){if(at)throw e;if(b)b.disabled=false;if(!$(m))friend();say(m,e.message)}}
function lobby(){
 if(!room||!Net.on)return;const r=room,A=r.teams[0],B=r.teams[1],s=Data.STADIUMS.find(x=>x.id===r.opts.stadium),local=App&&where==='lan',ips=local?JSON.parse(App.enderecos()):[],base=App?(local?(ips[0]?`http://${ips[0]}:8797`:''):Net.SITE):lanInfo?.lan?.length&&/^(localhost|127\.)/.test(location.hostname)?lanInfo.lan[0]:location.origin,url=`${base}/?sala=${r.code}`;
 const sig=JSON.stringify([r,Net.open,roomMsg,wifi,ips]);if(opening===sig&&$('lob'))return;opening=sig;
 page('Sala do jogo',`<div id="lob" class="paper">${B?'':`<p class="mut" style="text-align:center">Mande este código para o seu amigo</p>`}<div class="code">${r.code}</div>${!B&&myTeam===0?`${local&&wifi?`<p class="mut" style="text-align:center"><b>1.</b> Conecte o amigo no Wi-Fi <b>${esc(wifi.nome)}</b>, senha <b>${esc(wifi.senha||'sem senha')}</b></p><canvas id="qrw" class="qr"></canvas><p class="mut" style="text-align:center"><b>2.</b> Depois, aponte a câmera para entrar na sala</p>`:''}${base?'':'<p class="msg err">Este celular não está em nenhum Wi-Fi. Volte e crie uma rede.</p>'}<canvas id="qr" class="qr" ${base?'':'hidden'}></canvas><div class="row" style="justify-content:center"><button class="sec blue" id="lShare">Enviar convite</button></div><p class="mut" id="lOk" style="text-align:center"></p>`:''}
 <div class="vs gap"><div>${A?`<canvas id="v0"></canvas><b>${esc(A.name)}</b>`:'<b>Saiu</b>'}</div><i>x</i><div>${B?`<canvas id="v1"></canvas><b>${esc(B.name)}</b>`:'<b style="color:#4d6355">Esperando o amigo…</b>'}</div></div>
 <p class="mut gap" style="text-align:center">${s.name}, ${r.opts.dur/60} min, ${r.opts.n} contra ${r.opts.n}</p>${roomMsg?`<p class="msg">${esc(roomMsg)}</p>`:B&&!Net.open?'<p class="msg">Conectando os aparelhos…</p>':B&&myTeam===1?'<p class="msg">Tudo certo! Quem criou a sala começa o jogo.</p>':''}</div>`,
 {back:()=>{Net.stop();room=null;friend()},foot:myTeam===0?`<button class="big" id="lGo" ${Net.open&&B?'':'disabled'}>Começar o jogo</button>`:''});
 if(A)badgeOn($('v0'),A,200);if(B)badgeOn($('v1'),B,200);
 const qr=(c,text)=>{if(!c||typeof qrcode!=='function')return;const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),z=6;c.width=c.height=(n+4)*z;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#14281c';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect((j+2)*z,(i+2)*z,z,z)};
 qr($('qr'),url);if(wifi){const w=t=>String(t).replace(/([\\;,:"])/g,'\\$1');qr($('qrw'),`WIFI:T:${wifi.senha?'WPA':'nopass'};S:${w(wifi.nome)};${wifi.senha?`P:${w(wifi.senha)};`:''};`)}
 on('#lShare',async()=>{const text=`Bora jogar Golaço! Sala ${r.code}`;if(App)return App.compartilhar(text+' '+url);try{if(navigator.share)return await navigator.share({title:'Golaço!',text,url});await navigator.clipboard.writeText(text+' '+url);$('lOk').textContent='Convite copiado. É só colar na conversa.'}catch(e){if(e.name!=='AbortError')$('lOk').textContent=url}});
 on('#lGo',()=>{const seed=Math.random()*1e9|0;Net.send({k:'go',seed});netPlay(seed)});
}
function netPlay(seed){const r=room;if(!r?.teams[0]||!r.teams[1])return;play({teams:r.teams,human:[true,true],kind:'net',net:true,host:myTeam===0,seed,opts:{...r.opts}})}

// ---------- copa e pênaltis ----------
const ROUNDS=['Quartas de final','Semifinal','Final'];
function newCup(){const a=[0,1].map(i=>i),b=[2,3,4].map(i=>i),pick=l=>l[Math.floor(Math.random()*l.length)];return {r:0,foes:[pick(a),pick(b),5+Math.floor(Math.random()*2)],grounds:['campinho','pantanal','arena'],sc:[]}}
function cup(){
 mode='copa';if(!st.cup||st.cup.r>2)st.cup=newCup();const c=st.cup;save();
 page('Copa dos Bichos',`<div class="cup">${c.foes.map((f,i)=>`<div class="${i===c.r?'now':i>c.r?'far':''}"><canvas data-cb="${f}"></canvas><span><b>${esc(rival(f).name)}</b>${ROUNDS[i]}, ${Data.STADIUMS.find(s=>s.id===c.grounds[i]).name}</span>${c.sc[i]?`<em>${c.sc[i]}</em>`:''}</div>`).join('')}</div>
 <div class="paper"><div class="lb">Dificuldade</div><div class="seg">${['Fácil','Médio','Craque'].map((n,i)=>`<button data-l="${i}" class="${st.opts.level===i?'on':''}">${n}</button>`).join('')}</div><p class="mut">Empatou? Vai para os pênaltis. Perdeu? Dá para tentar de novo.</p></div>`,{foot:`<button class="big" id="cGo">Jogar ${['as quartas','a semifinal','a final'][c.r]}</button>`});
 $('page').querySelectorAll('[data-cb]').forEach(x=>badgeOn(x,rival(+x.dataset.cb),150));on('[data-l]',b=>{st.opts.level=+b.dataset.l;cup()});
 on('#cGo',()=>play({teams:[st.teams[0],rival(c.foes[c.r])],human:[true,false],kind:'copa',opts:{...st.opts,stadium:c.grounds[c.r],n:5,crazy:false,rain:false}}));
}
function penalSetup(){const o=st.opts;page('Pênaltis',`<div class="paper"><h3>Cinco cobranças para cada</h3><p>Para chutar, toque no canto do gol quando a mira estiver <b>pequena</b>. Para defender, toque onde a bola vai chegar.</p><div class="lb gap">Dificuldade</div><div class="seg">${['Fácil','Médio','Craque'].map((n,i)=>`<button data-l="${i}" class="${o.level===i?'on':''}">${n}</button>`).join('')}</div></div>`,{foot:'<button class="big" id="pGo">Bater pênaltis</button>'});on('[data-l]',b=>{o.level=+b.dataset.l;save();penalSetup()});on('#pGo',()=>penalties([st.teams[0],rival(Math.floor(Math.random()*7))],o.stadium,null))}
function album(){page('Meu álbum',`<div class="album">${PRIZES.map(([id,n,d,ic])=>`<div class="${st.got[id]?'':'no'}"><canvas data-pz="${ic}"></canvas><b>${n}</b><small>${d}</small></div>`).join('')}</div>`);$('page').querySelectorAll('[data-pz]').forEach((c,i)=>badgeOn(c,{badge:{sh:Data.SHAPES[i%3],ic:c.dataset.pz},kit:{pat:Data.PATS[i%7][0],c1:Data.COLORS[(i*5)%10],c2:'#ffd21f'}},160))}
function settings(from=home){const T=[['som','Som','Efeitos e torcida'],['musica','Música','Batucada'],['voz','Narração','Fala o nome de quem faz gol'],['grande','Botões grandes','Para mãos pequenas ou tablet'],['canhoto','Trocar os lados','Direcional na direita'],['calm','Menos movimento','Sem tremer a tela']];
 page('Ajustes',`<div class="paper">${T.map(([k,n,d])=>`<div class="opt"><span><b>${n}</b><br><small class="mut">${d}</small></span><button class="tog" data-s="${k}" aria-pressed="${!!st[k]}" aria-label="${n}"></button></div>`).join('')}</div><div class="paper"><h3>No computador</h3><p class="mut">Jogador 1: W A S D para correr, F chuta, G toca, H dribla. Jogador 2: setas, K chuta, L toca, J dribla. Também funciona com controle de videogame.</p></div>`,{back:from});
 on('[data-s]',b=>{const k=b.dataset.s;st[k]=!st[k];b.setAttribute('aria-pressed',st[k]);save();Object.assign(Sound.cfg,{som:st.som,musica:st.musica,voz:st.voz});Sound.apply()})}

// ---------- palco em paisagem ----------
let M=null,raf=0,rot=false,SW=0,SH=0;const stage=$('stage'),cv=$('cv'),ui=$('ui');
function fit(){if(stage.hidden)return;const w=innerWidth,h=innerHeight;rot=h>w&&(touch||w<700);SW=rot?h:w;SH=rot?w:h;stage.style.width=SW+'px';stage.style.height=SH+'px';stage.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'none';const r=Math.min(devicePixelRatio||1,SW>1100?1.5:2);M?.resize(SW,SH,r)}
addEventListener('resize',()=>{fit();if(!$('home').hidden)cache.w=0});
const toStage=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
async function landscape(){stage.hidden=false;$('home').hidden=$('page').hidden=true;document.body.style.overflow='hidden';fit();if(App)App.paisagem(true);else if(touch){try{await document.documentElement.requestFullscreen?.({navigationUI:'hide'})}catch{}try{await screen.orientation?.lock?.('landscape')}catch{}}fit()}
function portrait(){document.body.style.overflow='';if(App)return App.paisagem(false);try{screen.orientation?.unlock?.()}catch{}if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})}
function stopMatch(){cancelAnimationFrame(raf);if(M){M=null;portrait()}ui.innerHTML='';ui.className='';stage.hidden=true}
let talkT=0;function talk(t,ms=1900){const e=$('talk');if(!e)return;e.textContent=t;e.hidden=false;clearTimeout(talkT);talkT=setTimeout(()=>e.hidden=true,ms)}
let callT=0;function call(t,sub='',ms=1500){const e=$('call');if(!e)return;e.innerHTML=`<b data-t="${esc(t)}">${esc(t)}</b>`+(sub?`<small data-t="${esc(sub)}">${esc(sub)}</small>`:'');e.className='';void e.offsetWidth;e.className='pop';clearTimeout(callT);callT=setTimeout(()=>e.textContent='',ms)}
function panel(html,acts){document.querySelector('.ov')?.remove();const d=document.createElement('div');d.className='ov';d.innerHTML=`<div class="box">${html}</div>`;ui.append(d);d.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{Sound.sfx('tap');const f=acts[b.dataset.a];d.remove();f?.()});return d}

// controles: toque, teclado e videogame
const pads=[{},{}],keys={};
const KM=[{KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',KeyF:'shoot',KeyG:'pass',KeyH:'dash'},{ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyK:'shoot',KeyL:'pass',KeyJ:'dash'}];
addEventListener('keydown',e=>{if(!M||e.target.matches?.('input'))return;if(M.pen){M.pen.key(e.key);if(/Arrow| /.test(e.key))e.preventDefault();return}if(e.code==='Escape'||e.code==='KeyP')return pause();if(KM.some(m=>m[e.code])||e.code==='Space'){keys[e.code]=true;e.preventDefault()}});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function read(i,solo){const p=pads[i];let x=p.x||0,y=p.y||0,o={shoot:!!p.shoot,pass:!!p.pass,dash:!!p.dash};for(const m of solo?KM:[KM[i]]){const h=b=>Object.keys(m).some(k=>m[k]===b&&keys[k]);x+=(h('r')?1:0)-(h('l')?1:0);y+=(h('d')?1:0)-(h('u')?1:0);for(const b of ['shoot','pass','dash'])o[b]=o[b]||h(b)}if(solo&&keys.Space)o.shoot=true;
 const g=[...(navigator.getGamepads?.()||[])].filter(Boolean)[i];if(g){const a=g.axes,b=n=>g.buttons[n]?.pressed;if(Math.hypot(a[0],a[1])>.25){x+=a[0];y+=a[1]}x+=(b(15)?1:0)-(b(14)?1:0);y+=(b(13)?1:0)-(b(12)?1:0);o.shoot=o.shoot||b(1)||b(2);o.pass=o.pass||b(0);o.dash=o.dash||b(3)||b(5)}
 const h=Math.hypot(x,y);if(h>1){x/=h;y/=h}return {x,y,...o}}
const ARROWS='<svg viewBox="0 0 100 100"><path d="M50 5l11 14H39zM50 95l11-14H39zM5 50l14-11v22zM95 50L81 39v22z"/></svg>';
function controls(duo){pads[0]={};pads[1]={};return [0,1].slice(0,duo?2:1).map(i=>`<div class="ctl ${duo?'duo'+(i?' p2':''):'one'+(st.canhoto?' can':'')+(st.grande?' big1':'')}" data-p="${i}"><div class="pad" role="group" aria-label="Direcional">${ARROWS}<i></i></div><button class="btn" data-b="shoot">CHUTE</button><button class="btn" data-b="pass">TOQUE</button><button class="btn" data-b="dash">DRIBLE</button></div>`).join('')}
function bind(){ui.querySelectorAll('.ctl').forEach(el=>{const p=pads[+el.dataset.p],pad=el.querySelector('.pad'),k=pad.querySelector('i');let id=null;
  const mv=e=>{const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;let x=rot?dy:dx,y=rot?-dx:dy;const R=r.width*.42,h=Math.hypot(x,y),f=Math.min(1,h/R);if(h){x=x/h*f;y=y/h*f}p.x=f<.18?0:x;p.y=f<.18?0:y;k.style.transform=`translate(${x*R*.72}px,${y*R*.72}px)`};
  pad.addEventListener('pointerdown',e=>{id=e.pointerId;try{pad.setPointerCapture(id)}catch{}mv(e);e.preventDefault()});pad.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const up=e=>{if(e.pointerId!==id)return;id=null;p.x=p.y=0;k.style.transform=''};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
  el.querySelectorAll('.btn').forEach(b=>{let bid=null;b.addEventListener('pointerdown',e=>{bid=e.pointerId;try{b.setPointerCapture(bid)}catch{}p[b.dataset.b]=true;b.classList.add('dn');if(navigator.vibrate&&!st.calm)navigator.vibrate(8);e.preventDefault()});const u=e=>{if(e.pointerId!==bid)return;bid=null;p[b.dataset.b]=false;b.classList.remove('dn')};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)})})}
document.addEventListener('contextmenu',e=>{if(M)e.preventDefault()});

// ---------- partida ----------
const PHRASES=['Boa!','Que golaço!','Quase!','Valeu!','Bora!','Jogou muito!'];
function play(cfg){
 stopMatch();const o=cfg.opts||{...st.opts},
  // no 3 contra 3 entram goleiro, meio-campo e atacante, que é a criança
  [A,B]=cfg.teams.map(t=>o.n===3?{...t,players:[0,2,4].map(i=>t.players[i])}:t),teams=[A,{...B,kit:Data.awayKit(A.kit,B.kit)}],me=cfg.kind==='duo'?-1:cfg.net?(cfg.host?0:1):0,duo=cfg.kind==='duo',guest=cfg.net&&!cfg.host;
 const S=guest?null:Engine.create({teams,stadium:o.stadium,n:o.n,dur:o.dur,level:cfg.kind==='bot'||cfg.kind==='copa'?o.level:1,human:cfg.human,crazy:o.crazy,rain:o.rain,replay:true,seed:cfg.seed});
 const R=Render.create(cv,{teams,stadium:o.stadium,n:o.n,rain:o.rain,ball:o.ball,mirror:guest,me,calm:st.calm});
 const all=[...teams[0].players.slice(0,o.n),...teams[1].players.slice(0,o.n)],pts=all.map(()=>0),gl=all.map(()=>0);
 M={cfg,S,R,net:cfg.net,teams,o,halt:false,paused:false,evn:0,buf:[],hist:[],lastV:null,resize:(w,h,r)=>R.resize(w,h,r),pts,gl,all};const X=M;
 ui.innerHTML=`<canvas id="radar" width="240" height="140"></canvas><div class="hud"><span><canvas id="h0"></canvas><span class="nm">${esc(teams[0].name)}</span></span><span id="hs">0 x 0</span><span><span class="nm">${esc(teams[1].name)}</span><canvas id="h1"></canvas></span><span id="hc"></span></div><div class="sup" id="s0"><i></i></div><div class="sup" id="s1"><i></i></div><button class="rnd" id="bPause" aria-label="Pausar">${ico('pausa')}</button>${cfg.net?`<button class="rnd" id="bEmo" aria-label="Falar com o amigo">${ico('fala')}</button>`:''}${controls(duo)}<div id="rep" hidden>REPLAY<br><small style="font:700 14px 'Baloo 2'">Toque para pular</small></div><div id="call" role="status"></div><div id="talk" hidden></div>`;
 badgeOn($('h0'),teams[0],80);badgeOn($('h1'),teams[1],80);bind();$('bPause').onclick=pause;if($('bEmo'))$('bEmo').onclick=()=>{const e=ui.querySelector('.emo');if(e)return e.remove();const d=document.createElement('div');d.className='emo';d.innerHTML=PHRASES.map((p,i)=>`<button data-i="${i}">${p}</button>`).join('');ui.append(d);d.querySelectorAll('button').forEach(b=>b.onclick=()=>{Net.send({k:'e',i:+b.dataset.i});talk('Você: '+PHRASES[b.dataset.i]);d.remove()})};
 landscape();Sound.set('jogo');if(cfg.kind==='duo'||cfg.net)prize('amigo');
 const label=[];let last=performance.now(),acc=0,snapT=0,inT=0,cnt={shoot:0,pass:0,dash:0},prevIn={},cd=0,hudKey='',rt=0,over=false;
 const start=()=>{M.paused=false;last=performance.now()};
 if(!st.saw&&!cfg.net){M.paused=true;panel(`<h2>Como joga</h2><div class="how"><div><i style="background:#dfeee4">CORRER</i>Gire o direcional para correr</div><div><i style="background:#ff6a4d">CHUTE</i>Segure para chutar forte. Sem a bola, rouba</div><div><i style="background:#ffd21f">TOQUE</i>Passa para o amigo. Sem a bola, troca de jogador</div><div><i style="background:#6fe0ff">DRIBLE</i>Arranca e escapa do carrinho</div></div><button class="big" data-a="ok">Entendi!</button>`,{ok(){st.saw=true;save();start()}})}
 function hist(v,t){X.hist.push([t,v]);while(X.hist.length>2&&t-X.hist[0][0]>7)X.hist.shift()}
 function events(list,v){for(const e of list){if(e.n<=X.evn)continue;X.evn=e.n;const who=e.p>=0?all[e.p]:null,mine=t=>duo||t===me;R.event(e,v);
  if(e.k==='goal'){const t=e.t,f=mine(t);X.goalAt=X.clock;if(who&&!e.own){pts[e.p]+=5;gl[e.p]++}Sound.sfx(f?'goal':'sad');call(e.own?'Gol contra!':e.sup?'Super gol!':'Golaço!',e.own?teams[t].name:who?who.name:teams[t].name,2400);if(who&&!e.own)Sound.say(`Gol! ${who.name}!`);if(f&&!e.own){prize('gol1');if(e.sup)prize('super');if(e.far)prize('longe');if(gl[e.p]>=3)prize('tres')}}
  else if(e.k==='save'){pts[e.p]+=2;Sound.sfx('save');talk('Defendeu '+who.name+'!')}else if(e.k==='steal'){pts[e.p]+=1;Sound.sfx('steal')}
  else if(e.k==='post'){Sound.sfx('post');call('Na trave!','',1000)}else if(e.k==='super'){Sound.sfx('super');call('Super chute!','',900)}else if(e.k==='power'){Sound.sfx('power');call(['Turbo!','Bola gigante!','Golzão!','Congelou!'][e.i],'',1100)}
  else if(e.k==='dodge'){talk('Que drible, '+who.name+'!');Sound.cheer(.12,1)}else if(e.k==='kick')Sound.sfx('kick',e.v);else if(e.k==='end')Sound.sfx('end');else Sound.sfx(e.k)}}
 function hud(v){const k=v.score+'|'+Math.ceil(v.clock);if(k!==hudKey){hudKey=k;$('hs').textContent=`${v.score[0]} x ${v.score[1]}`;const c=Math.ceil(v.clock);$('hc').textContent=`${Math.floor(c/60)}:${String(c%60).padStart(2,'0')}`;$('hc').classList.toggle('low',c<=10&&c>0);if(c<=5&&c>0&&v.phase==='play')Sound.sfx('count')}
  for(const i of [0,1]){const e=$('s'+i);e.firstChild.style.width=v.sup[i]*100+'%';e.classList.toggle('full',v.sup[i]>=1)}
  ui.querySelectorAll('.ctl').forEach(el=>{const t=duo?+el.dataset.p:me,has=v.ball.own>=0?Math.floor(v.ball.own/o.n)===t:false,free=v.ball.own<0,key=(has||free?1:0)+(has&&v.sup[t]>=1?2:0)+(has?4:0);if(label[t]!==key){label[t]=key;const b=el.querySelectorAll('.btn');b[0].textContent=has?(v.sup[t]>=1?'SUPER':'CHUTE'):free?'CHUTE':'ROUBAR';b[1].textContent=has?'TOQUE':'TROCAR';b[2].textContent=has?'DRIBLE':'CORRER';b[0].classList.toggle('hot',(key&2)>0)}});
  $('rep').hidden=v.phase!=='replay';ui.className=(duo?'duo ':'')+(v.phase==='replay'?'rep':'');X.phase=v.phase;if(rt++%4===0)R.radar($('radar').getContext('2d'),v,240,140);Sound.mood(Math.max(0,Math.abs(v.ball.x)/Engine.HL-.45)*1.8)}
 function shown(v,now){ // no replay, mostra os últimos segundos guardados
  if(v.phase!=='replay'){R.close=false;X.rep=null;return v}if(!X.rep){X.rep={t:0,from:(X.goalT??now)-2.5};R.trail.length=0;R.fx.length=0}R.close=true;const T=X.rep.from+X.rep.t*.78,h=X.hist;let i=h.findIndex(q=>q[0]>T);if(i<0)i=h.length-1;const b=h[i],a=h[Math.max(0,i-1)];return b?{...Engine.lerpView(a[1],b[1],b[0]>a[0]?(T-a[0])/(b[0]-a[0]):1),phase:'replay',ctl:[-1,-1],score:v.score,clock:v.clock,sup:v.sup}:v}
 let kick=-1;
 function frame(now){if(M!==X)return;raf=requestAnimationFrame(frame);let dt=clamp((now-last)/1000,0,.1);last=now;if(X.halt)return;let v;
  const mineIn=()=>read(0,true);
  if(S){
   if(X.paused&&!cfg.net)dt=0;acc+=dt;const inp=duo?[read(0),read(1)]:[X.paused?{}:mineIn(),X.remote||{}];if(X.remote){inp[1]={...X.remote,x:-(X.remote.x||0)};for(const b of ['shoot','pass','dash'])if(X.tap?.[b]>0){X.tap[b]--;inp[1][b]=true}}
   let n=0;while(acc>=Engine.DT&&n++<8){acc-=Engine.DT;Engine.step(S,inp);if(S.ev.length&&S.ev[S.ev.length-1].k==='goal'&&S.goals.length!==X.ng){X.ng=S.goals.length;X.goalT=S.t}}if(n>8)acc=0;
   const pk=Engine.pack(S);v=Engine.unpack(pk);if(S.phase==='play'||S.phase==='goal'){if(S.t-(X.ht||0)>.032){X.ht=S.t;hist(v,S.t)}}
   if(cfg.net&&now-snapT>32){snapT=now;Net.send({k:'s',t:Math.round(S.t*1000),v:pk,e:S.ev.slice(-10)},true)}
   if(cfg.net&&S.ev.length&&S.ev[S.ev.length-1].n!==X.sentE){const f=S.ev.filter(e=>e.n>(X.sentE||0)&&['goal','end'].includes(e.k));X.sentE=S.ev[S.ev.length-1].n;if(f.length)Net.send({k:'v',e:f,v:pk})}
   events(S.ev,v)
  }else{
   const i=X.paused?{x:0,y:0}:mineIn();for(const b of ['shoot','pass','dash']){if(i[b]&&!prevIn[b])cnt[b]++}prevIn=i;if(now-inT>30){inT=now;Net.send({k:'i',x:Math.round(i.x*100)/100,y:Math.round(i.y*100)/100,shoot:!!i.shoot,pass:!!i.pass,dash:!!i.dash,c:{...cnt}},true)}
   const b=X.buf;if(!b.length){R.t+=0;return}const T=now/1000-X.off-.085;while(b.length>2&&b[1][0]<=T)b.shift();v=b.length>1?Engine.lerpView(b[0][1],b[1][1],clamp((T-b[0][0])/(b[1][0]-b[0][0]||1),0,1)):b[0][1];if(v.phase==='play'||v.phase==='goal')hist(v,Math.max(b[0][0],Math.min(T,b[b.length-1][0])));if(X.pend.length){events(X.pend.splice(0),v)}
   if(v.phase==='goal'&&X.pg!=='goal')X.goalT=T;X.pg=v.phase}
  X.clock=v.clock;if(v.phase==='kickoff'&&kick!==v.score.join()+v.clock){kick=v.score.join()+v.clock;if(v.clock>=o.dur-.01)call('Vai começar!',Data.STADIUMS.find(s=>s.id===o.stadium).name,1700)}
  R.draw(shown(v,S?S.t:now/1000-X.off),dt||0);hud(v);
  if(v.phase==='end'&&!over){over=true;X.fin=v;setTimeout(()=>{if(M===X)result(X,v)},2300)}
 }
 X.pend=[];X.off=null;X.remote=cfg.net&&cfg.host?{x:0,y:0}:null;X.tap={};X.rc={};raf=requestAnimationFrame(t=>{last=t;frame(t)});
}
function onNet(m){const X=M;
 if(m.k==='go'&&myTeam===1&&room){netPlay(+m.seed||1);return}
 if(m.k==='e'){const p=PHRASES[m.i];if(p){talk('Amigo: '+p,2400);Sound.sfx('star')}return}
 if(m.k==='again'&&X){X.friendAgain=true;const e=$('agMsg');if(e)e.textContent='Seu amigo quer jogar de novo!';return}
 if(!X||!X.net)return;
 if(m.k==='i'&&X.remote){const n=v=>{v=Number(v);return Number.isFinite(v)?clamp(v,-1,1):0};X.remote={x:n(m.x),y:n(m.y),shoot:!!m.shoot,pass:!!m.pass,dash:!!m.dash};if(m.c)for(const b of ['shoot','pass','dash']){const c=Number(m.c[b])||0;if(c>(X.rc[b]||0)&&!X.remote[b])X.tap[b]=5;X.rc[b]=Math.max(X.rc[b]||0,c)}}
 if((m.k==='s'||m.k==='v')&&!X.S){let v;try{v=Engine.unpack(m.v)}catch{return}if(v.P.length!==X.o.n*2)return;const ev=Array.isArray(m.e)?m.e.filter(e=>e&&Number.isFinite(e.n)&&(e.p==null||e.p<X.all.length)&&(e.t==null||e.t<2)):[];X.pend.push(...ev);X.pend.sort((a,b)=>a.n-b.n);if(m.k==='v')return;const t=m.t/1000,b=X.buf,now=performance.now()/1000,off=now-t;X.off=X.off==null||off<X.off?off:X.off+(off-X.off)*.01;if(!b.length||t>b[b.length-1][0])b.push([t,v]);if(b.length>40)b.shift()}
}
function pause(){const X=M;if(!X||X.pen&&false)return;if(document.querySelector('.ov'))return;X.paused=true;panel(`<h2>${X.net?'Menu':'Jogo pausado'}</h2>${X.net?'<p>O jogo com o amigo continua correndo.</p>':''}<div class="row"><button class="sec" data-a="sair">Sair do jogo</button><button class="sec" data-a="som">${st.som?'Desligar som':'Ligar som'}</button></div><button class="big gap" data-a="ok">Continuar</button>`,{ok(){X.paused=false},som(){st.som=!st.som;save();Sound.cfg.som=st.som;Sound.apply();X.paused=false},sair(){const k=X.cfg?.kind;home();if(k==='copa')cup()}})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&M&&!M.net&&!M.pen&&!M.fin)pause()});
addEventListener('popstate',()=>{if(App)return;if(M&&!M.fin){history.pushState(1,'');pause()}else if(!$('page').hidden){history.pushState(1,'');back()}});try{history.pushState(1,'')}catch{}
function result(X,v){
 const {cfg,teams,pts,gl,all,o}=X,me=cfg.net&&!cfg.host?1:0,[a,b]=v.score,duo=cfg.kind==='duo',my=v.score[me],op=v.score[1-me],win=my>op,tie=my===op;
 const wt=a===b?-1:a>b?0:1;let best=0,bs=-1;pts.forEach((p,i)=>{const q=p+(Math.floor(i/o.n)===wt?1.5:0);if(q>bs){bs=q;best=i}});const bt=Math.floor(best/o.n),bi=best%o.n;
 if(!duo){if(win){st.wins++;st.won[o.stadium]=1;if(!op)prize('zero');if(o.stadium==='lua')prize('lua');if(Data.STADIUMS.every(s=>st.won[s.id]))prize('todos');Sound.sfx('win')}}else Sound.sfx('win');save();
 const isCup=cfg.kind==='copa';if(isCup&&tie)return penalties(teams,o.stadium,sc=>cupEnd(sc[0]>sc[1],`${a} x ${b} (${sc[0]} x ${sc[1]})`));
 const s=X.S?.stats,rows=s?[['Chutes',s[0].sh,s[1].sh],['Passes certos',s[0].ps,s[1].ps],['Roubadas',s[0].st,s[1].st],['Posse de bola',Math.round(s[0].po/(s[0].po+s[1].po||1)*100),0]]:[];if(rows[3])rows[3][2]=100-rows[3][1];
 const title=duo?(wt<0?'Empate!':esc(teams[wt].name)+' venceu!'):win?'Vitória!':tie?'Empate!':'Fim de jogo';
 const news=fresh.splice(0).map(id=>PRIZES.find(p=>p[0]===id)[1]);
 panel(`<div class="res"><div><h2>${title}</h2><div class="sc"><canvas id="r0"></canvas>${a} x ${b}<canvas id="r1"></canvas></div>${rows.map(([n,x,y])=>`<div class="st"><span>${x}</span><span>${n}<u><i style="width:${x+y?x/(x+y)*100:50}%"></i></u></span><span>${y}</span></div>`).join('')||`<p>${win?'Que jogo! Seu amigo vai querer revanche.':tie?'Jogo pegado até o fim.':'Hoje deu o amigo. Bora de novo?'}</p>`}${news.length?`<p class="msg">Figurinha nova: ${news.join(', ')}</p>`:''}</div><div class="fig"><canvas id="rf"></canvas><span>${esc(all[best].name)}</span>Craque do jogo${gl[best]?`<br>${gl[best]} ${gl[best]>1?'gols':'gol'}`:''}</div></div><p id="agMsg" style="margin:6px 0 0">${X.friendAgain?'Seu amigo quer jogar de novo!':''}</p><div class="row"><button class="sec" data-a="menu">Menu</button>${cfg.net?`<button class="sec" data-a="sala">Sala</button>`:isCup?'':`<button class="sec" data-a="outro">Trocar estádio</button>`}<button class="sec blue" data-a="de">${isCup?(win?'Continuar':'Tentar de novo'):cfg.net&&!cfg.host?'Pedir revanche':'Jogar de novo'}</button></div>`,
 {menu:home,sala(){stopMatch();opening='';lobby()},outro(){stopMatch();mode=duo?'duo':'bot';setup()},de(){if(isCup)return win?cupEnd(true,`${a} x ${b}`):play(cfg);if(cfg.net){if(cfg.host){const seed=Math.random()*1e9|0;Net.send({k:'go',seed});netPlay(seed)}else{Net.send({k:'again'});result(X,v);const e=$('agMsg');if(e)e.textContent='Pedido enviado. Esperando o amigo começar…'}return}play({...cfg,seed:undefined})}});
 badgeOn($('r0'),teams[0],100);badgeOn($('r1'),teams[1],100);card($('rf'),teams[bt],bi);
}
function cupEnd(win,sc){const c=st.cup;if(!win){stopMatch();return cup()}c.sc[c.r]=sc;c.r++;if(c.r>2){prize('copa');fresh.length=0;save();return champion()}save();stopMatch();cup()}
function champion(){
 stopMatch();const t=st.teams[0],R={k:[]};page('Campeão!',`<div class="paper" style="text-align:center"><svg width="150" height="150" viewBox="0 0 48 48"><use href="#t-copa"/></svg><h2>${esc(t.name)}</h2><p>Ganhou a Copa dos Bichos e liberou a bola de ouro.</p><div class="cards gap">${t.players.map((q,i)=>`<div class="fig"><canvas data-fig="${i}"></canvas><span>${esc(q.name)}</span></div>`).join('')}</div></div>`,{foot:'<button class="big" id="chN">Jogar outra Copa</button>'});$('page').querySelectorAll('[data-fig]').forEach(c=>card(c,t,+c.dataset.fig));Sound.set('menu');Sound.sfx('win');Sound.say('É campeão! '+t.name);on('#chN',()=>{st.cup=null;cup()})}
function penalties(teams,stadium,done){
 stopMatch();const T=[teams[0],{...teams[1],kit:Data.awayKit(teams[0].kit,teams[1].kit)}];
 const pen=Penalty.create(cv,{teams:T,stadium,ball:st.opts.ball,level:st.opts.level,rounds:done?3:5,say(t){if(/Goo|Def|Para/.test(t)){call(t,'',1300);if(/Goo/.test(t))Sound.say('Gol!')}else talk(t,2200);dots()},event:k=>Sound.sfx(k),
  done(sc){const win=sc[0]>sc[1];if(win){prize('penal');Sound.sfx('win')}if(done){panel(`<h2>${win?'Passou nos pênaltis!':'Quase!'}</h2><p>Pênaltis: ${sc[0]} x ${sc[1]}</p><button class="big gap" data-a="ok">Continuar</button>`,{ok:()=>done(sc)});return}
   panel(`<h2>${win?'Você ganhou!':'O robô ganhou essa'}</h2><p style="font:400 34px var(--disp);margin:8px 0">${sc[0]} x ${sc[1]}</p>${fresh.splice(0).length?'<p class="msg">Figurinha nova no álbum: Pé firme</p>':''}<div class="row"><button class="sec" data-a="menu">Menu</button><button class="sec blue" data-a="de">Bater de novo</button></div>`,{menu:home,de:()=>penalties(teams,stadium,null)})}});
 M={pen,cfg:{kind:done?'copa':'penal'},resize:(w,h,r)=>pen.resize(w,h,r)};const X=M;
 ui.innerHTML=`<div class="hud"><span><canvas id="h0"></canvas><span class="nm">${esc(T[0].name)}</span><span id="d0"></span></span><span id="hs">0 x 0</span><span><span id="d1"></span><span class="nm">${esc(T[1].name)}</span><canvas id="h1"></canvas></span></div><button class="rnd" id="bPause" aria-label="Pausar">${ico('pausa')}</button><div id="call" role="status"></div><div id="talk" hidden style="top:60px;bottom:auto;left:auto;right:12px;transform:none;max-width:30%"></div>`;
 function dots(){for(const i of [0,1])$('d'+i).innerHTML=pen.S.log[i].slice(-5).map(g=>`<i style="display:inline-block;width:11px;height:11px;border-radius:50%;margin:0 2px;background:${g?'#7be06a':'#e5242f'}"></i>`).join('');$('hs').textContent=pen.S.sc.join(' x ')}
 badgeOn($('h0'),T[0],80);badgeOn($('h1'),T[1],80);$('bPause').onclick=pause;landscape();Sound.set('jogo');let last=performance.now();
 const f=t=>{if(M!==X)return;raf=requestAnimationFrame(f);const dt=clamp((t-last)/1000,0,.05);last=t;if(!X.paused)pen.step(dt);pen.draw()};raf=requestAnimationFrame(f)}
cv.addEventListener('pointerdown',e=>{if(M?.phase==='replay'){pads[0].pass=true;setTimeout(()=>pads[0].pass=false,120)}if(M?.pen&&!M.paused){const [x,y]=toStage(e);M.pen.tapAt(x,y)}});

// ---------- início ----------
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{Sound.sfx('tap');chooseMode(b.dataset.mode)});
$('bTeam').onclick=()=>{Sound.sfx('tap');wizard(0,0,home)};$('bAlbum').onclick=()=>{Sound.sfx('tap');album()};$('bCfg').onclick=()=>{Sound.sfx('tap');settings()};
$('bSom').onclick=()=>{st.som=!st.som;save();Sound.cfg.som=st.som;Sound.apply();sndIcon()};
function photo(t){requestAnimationFrame(photo);if($('home').hidden||t-photoT<(calm?1e4:50)&&cache.w)return;photoT=t;const c=$('photo'),r=Math.min(2,devicePixelRatio||1),T=st.teams[0];T.rev=rev;Render.teamPhoto(c,T,st.opts.stadium,Math.round(c.clientWidth*r),Math.round(c.clientHeight*r),t/1000,cache)}
const boot=()=>{home();requestAnimationFrame(photo);const q=new URLSearchParams(location.search).get('sala');if(q&&!Net.OFF&&!App){try{history.replaceState(1,'',location.pathname)}catch{}const go=()=>{friend();$('fCode').value=q.toUpperCase();join(q)};st.ready?go():wizard(0,0,go)}};
window.GOLACO={get M(){return M},st,pads,voltar(){if(M&&!M.fin){pause();return true}if(M)return true;if(!$('page').hidden){back();return true}return false}};
Promise.race([Promise.all([document.fonts.load('20px "Titan One"'),document.fonts.load('700 20px "Baloo 2"')]),new Promise(r=>setTimeout(r,1500))]).then(boot,boot);
if('serviceWorker'in navigator&&!Net.OFF&&!App&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
