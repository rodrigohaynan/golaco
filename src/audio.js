'use strict';
// Trilha e efeitos sintetizados na hora (Web Audio), sem arquivos de som. Narração usa a voz do aparelho.
const Sound=(()=>{
let ac,master,music,fx,crowd,crowdGain,noise,timer=null,step=0,next=0,scene='menu';
const cfg={som:true,musica:true,voz:true};
function init(){
 if(!cfg.som||document.hidden)return;
 try{
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();master=ac.createGain();master.connect(ac.destination);music=ac.createGain();fx=ac.createGain();music.connect(master);fx.connect(master);fx.gain.value=.9;
   noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=(b+.04*(Math.random()*2-1))/1.02;d[i]=Math.random()*2-1}
   crowd=ac.createBufferSource();crowd.buffer=noise;crowd.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.6;crowdGain=ac.createGain();crowdGain.gain.value=0;crowd.connect(f);f.connect(crowdGain);crowdGain.connect(master);crowd.start()}
  ac.resume();master.gain.value=1;setMusic();if(!timer)timer=setInterval(tick,60);
 }catch{}
}
const on=()=>cfg.som&&ac&&ac.state==='running'&&!document.hidden;
function setMusic(){if(music)music.gain.setTargetAtTime(cfg.musica?(scene==='menu'?.5:.2):0,ac.currentTime,.1)}
function tone(f,t,d,v,type='sine',to=null,bus=fx){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.03)}
function hiss(t,d,v,freq,type='bandpass',q=1,bus=fx){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random());s.stop(t+d+.03)}
const hz=n=>440*2**((n-69)/12);
// Batucada original: surdo, tamborim, chocalho e um cavaquinho simples em 16 passos.
const TAM='1011010110101101',SUR='0000200000002010',CHORDS=[[60,64,67,71],[57,60,64,67],[62,65,69,72],[55,59,62,65]],TUNE=[76,0,79,0,76,74,0,72,0,74,76,0,72,0,69,0, 72,0,76,0,72,71,0,69,0,71,72,0,69,0,64,0, 77,0,81,0,77,76,0,74,0,76,77,0,74,0,69,0, 79,0,77,0,74,71,0,74,0,77,79,0,83,0,79,0];
function tick(){if(!on())return;if(!cfg.musica){next=0;return}const s16=60/(scene==='menu'?104:122)/4;if(next<ac.currentTime)next=ac.currentTime+.05;
 while(next<ac.currentTime+.16){const i=step%16,bar=Math.floor(step/16)%4,t=next;
  if(TAM[i]==='1')tone(980,t,.05,.05,'triangle',820,music);hiss(t,.04,i%4===0?.05:.025,7200,'highpass',1,music);
  if(SUR[i]==='2')tone(74,t,.32,.32,'sine',52,music);if(SUR[i]==='1')tone(98,t,.18,.2,'sine',70,music);
  if(scene==='menu'){if([0,3,6,10,12].includes(i))CHORDS[bar].forEach((n,k)=>tone(hz(n),t+k*.008,.16,.032,'triangle',null,music));const n=TUNE[bar*16+i];if(n)tone(hz(n),t,.2,.06,'square',null,music)}
  step++;next+=s16}
}
function sfx(k,v=1){if(!on())return;const t=ac.currentTime;
 if(k==='kick'){tone(170,t,.12,.35*v+.12,'sine',60);hiss(t,.05,.2,1800)}
 if(k==='pass'){tone(210,t,.08,.22,'sine',95);hiss(t,.03,.1,2200)}
 if(k==='super'){tone(120,t,.5,.35,'sawtooth',900);hiss(t,.45,.35,1300);tone(90,t,.25,.4,'sine',45)}
 if(k==='steal'||k==='block'){tone(330,t,.09,.12,'triangle',180);hiss(t,.05,.16,900)}
 if(k==='slide'||k==='dash')hiss(t,.2,.12,1500,'bandpass',.7);if(k==='bounce'||k==='wall')tone(140,t,.07,.13,'sine',80);
 if(k==='post'){tone(880,t,.4,.22,'triangle',860);tone(1330,t,.3,.1,'sine');cheer(.13,1)}
 if(k==='save'){tone(240,t,.1,.25,'sine',110);hiss(t,.06,.25,1400);cheer(.14,1.4)}
 if(k==='whistle'){for(const a of [0,.16]){tone(2350,t+a,.13,.1,'square',2500);tone(2420,t+a,.13,.07,'sine')}}
 if(k==='end'){for(const [a,d] of [[0,.16],[.24,.16],[.48,.7]]){tone(2350,t+a,d,.1,'square',2480);tone(2420,t+a,d,.07,'sine')}cheer(.2,3)}
 if(k==='goal'){[60,64,67,72,76].forEach((n,i)=>tone(hz(n),t+i*.08,.35,.13,'square'));[72,76,79].forEach(n=>tone(hz(n),t+.45,.8,.08,'triangle'));cheer(.34,4)}
 if(k==='sad'){[64,62,60].forEach((n,i)=>tone(hz(n),t+i*.16,.24,.09,'triangle'));cheer(.1,1.5)}
 if(k==='power'||k==='star'){[72,79,84,91].forEach((n,i)=>tone(hz(n),t+i*.05,.16,.09,'triangle'))}if(k==='item')tone(1040,t,.14,.06,'sine',1500);
 if(k==='tap'){tone(520,t,.06,.09,'triangle',760)}if(k==='dice'){for(let i=0;i<5;i++)tone(400+Math.random()*700,t+i*.045,.05,.07,'triangle')}
 if(k==='count')tone(560,t,.14,.14,'triangle');if(k==='win')[67,72,76,79,84,79,84,88].forEach((n,i)=>tone(hz(n),t+i*.11,i>6?.7:.2,.11,'square'));
}
function cheer(v,d){if(!on())return;const g=crowdGain.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.05);g.setTargetAtTime(scene==='jogo'?.03:0,t+d*.5,d*.3)}
let heat=0;function mood(x){if(!on()||scene!=='jogo'||Math.abs(x-heat)<.15)return;heat=x;crowdGain.gain.setTargetAtTime(.025+x*.05,ac.currentTime,.4)}
function set(s){scene=s;if(!ac)return;setMusic();crowdGain.gain.setTargetAtTime(s==='jogo'?.03:0,ac.currentTime,.3);heat=0}
let voice=null;function say(text){if(!cfg.som||!cfg.voz)return;if(window.GolacoApp)return GolacoApp.falar(text);if(!('speechSynthesis' in window))return;try{voice=voice||speechSynthesis.getVoices().find(v=>/^pt[-_]BR/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^pt/i.test(v.lang));if(!voice)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=1.12;u.pitch=1.15;speechSynthesis.speak(u)}catch{}}
function apply(){if(!cfg.som){if(ac)ac.suspend().catch(()=>{});try{speechSynthesis.cancel()}catch{}}else init();if(ac)setMusic()}
document.addEventListener('pointerdown',init,{capture:true,passive:true});document.addEventListener('keydown',init,true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else if(cfg.som)ac.resume().catch(()=>{})});
return {cfg,sfx,cheer,mood,set,say,apply};
})();
