'use strict';
/* Sound effects and music: recorded files with code-made fallbacks. */
/* ---------- sound: recorded files when they load (see below), small synthesized effects as the fallback ---------- */
let actx=null;
function audio(){
  if(state&&state.sound===false)return null;
  try{if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();return actx;}catch(e){return null;}
}
function tone(c,o){
  const osc=c.createOscillator(),g=c.createGain(),s=c.currentTime+(o.t0||0),d=o.dur||.2;
  osc.type=o.type||'sine';osc.frequency.setValueAtTime(o.f0,s);osc.frequency.exponentialRampToValueAtTime(Math.max(20,o.f1||o.f0),s+d);
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(o.vol||.15,s+(o.attack||.01));g.gain.exponentialRampToValueAtTime(.001,s+d);
  osc.connect(g).connect(c.destination);osc.start(s);osc.stop(s+d+.05);
}
function noise(c,o){
  const d=o.dur||.1,n=Math.floor(c.sampleRate*d),buf=c.createBuffer(1,n,c.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<n;i++)data[i]=Math.random()*2-1;
  const src=c.createBufferSource();src.buffer=buf;const f=c.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.value=o.f||1500;f.Q.value=o.q||1;
  const g=c.createGain(),s=c.currentTime+(o.t0||0);g.gain.setValueAtTime(o.vol||.12,s);g.gain.exponentialRampToValueAtTime(.001,s+d);
  src.connect(f).connect(g).connect(c.destination);src.start(s);
}
const SFX={
  meow(){const c=audio();if(!c)return;tone(c,{type:'triangle',f0:520,f1:900,dur:.22,vol:.16});tone(c,{type:'triangle',f0:900,f1:400,t0:.2,dur:.38,vol:.16});},
  chirp(){const c=audio();if(!c)return;tone(c,{f0:900,f1:1500,dur:.12,vol:.14});tone(c,{f0:1200,f1:1650,t0:.14,dur:.1,vol:.11});},
  purr(ms){const c=audio();if(!c)return;const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter();
    o.type='sawtooth';o.frequency.value=52;f.type='lowpass';f.frequency.value=170;l.type='sine';l.frequency.value=24;lg.gain.value=.18;
    const s=c.currentTime,d=(ms||3000)/1000;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.24,s+.4);g.gain.setValueAtTime(.24,s+d-.5);g.gain.linearRampToValueAtTime(0,s+d);
    l.connect(lg).connect(g.gain);o.connect(f).connect(g).connect(c.destination);o.start(s);l.start(s);o.stop(s+d);l.stop(s+d);},
  boing(){const c=audio();if(!c)return;tone(c,{f0:170,f1:760,dur:.26,vol:.18});},
  land(){const c=audio();if(!c)return;noise(c,{dur:.06,vol:.1,f:280,type:'lowpass'});},
  crunch(){const c=audio();if(!c)return;for(let i=0;i<3;i++)noise(c,{t0:i*.17,dur:.07,vol:.16,f:1800,q:.7});},
  slurp(){const c=audio();if(!c)return;for(let i=0;i<4;i++){noise(c,{t0:i*.19,dur:.09,vol:.07,f:900,type:'lowpass'});tone(c,{f0:300,f1:620,t0:i*.19,dur:.08,vol:.05});}},
  pop(){const c=audio();if(!c)return;tone(c,{f0:520,f1:120,dur:.09,vol:.18});},
  sparkle(){const c=audio();if(!c)return;[1046,1318,1568].forEach((f,i)=>tone(c,{f0:f,f1:f,t0:i*.09,dur:.25,vol:.07}));},
  jingle(){const c=audio();if(!c)return;[523,659,784,1046].forEach((f,i)=>tone(c,{type:'triangle',f0:f,f1:f,t0:i*.1,dur:.22,vol:.09}));},
  swish(){const c=audio();if(!c)return;for(let i=0;i<3;i++)noise(c,{t0:i*.3,dur:.22,vol:.05,f:4000,type:'highpass'});},
  whoosh(){const c=audio();if(!c)return;noise(c,{dur:.25,vol:.08,f:2500,type:'highpass'});},
  patter(){const c=audio();if(!c)return;for(let i=0;i<6;i++)noise(c,{t0:i*.09,dur:.04,vol:.06,f:400,type:'lowpass'});},
  rattle(){const c=audio();if(!c)return;for(let i=0;i<9;i++)noise(c,{t0:.3+i*.08,dur:.03,vol:.09,f:3000,type:'highpass'});},
  pourWater(){const c=audio();if(!c)return;noise(c,{t0:.3,dur:.9,vol:.06,f:700,type:'lowpass'});tone(c,{f0:260,f1:520,t0:.3,dur:.9,vol:.03});},
  scrape(){const c=audio();if(!c)return;for(let i=0;i<3;i++)noise(c,{t0:i*.55,dur:.3,vol:.07,f:900,q:.6});},
  meowAdult(){const c=audio();if(!c)return;const p=.9+Math.random()*.25;tone(c,{type:'triangle',f0:330*p,f1:600*p,dur:.28,vol:.17,attack:.05});tone(c,{type:'triangle',f0:600*p,f1:280*p,t0:.26,dur:.5,vol:.16});tone(c,{type:'sine',f0:660*p,f1:560*p,t0:.26,dur:.4,vol:.05});},
  mew(){const c=audio();if(!c)return;const p=.9+Math.random()*.3;tone(c,{type:'triangle',f0:950*p,f1:1350*p,dur:.11,vol:.11});tone(c,{type:'triangle',f0:1350*p,f1:1050*p,t0:.1,dur:.15,vol:.1});},
  kits(){const c=audio();if(!c)return;for(let i=0;i<3;i++){const p=1+Math.random()*.4,t=i*.22+Math.random()*.08;tone(c,{type:'triangle',f0:1200*p,f1:1650*p,t0:t,dur:.08,vol:.06});tone(c,{type:'triangle',f0:1650*p,f1:1300*p,t0:t+.08,dur:.09,vol:.05});}},
  lick(){const c=audio();if(!c)return;for(let i=0;i<4;i++)noise(c,{t0:i*.32,dur:.07,vol:.05,f:2600,q:.8});},
  squeak(){const c=audio();if(!c)return;tone(c,{f0:1500,f1:2300,dur:.08,vol:.1});tone(c,{f0:1700,f1:2500,t0:.12,dur:.07,vol:.08});},
  crinkle(){const c=audio();if(!c)return;for(let i=0;i<7;i++)noise(c,{t0:Math.random()*.4,dur:.03,vol:.06,f:5200,type:'highpass'});},
  door(){const c=audio();if(!c)return;tone(c,{f0:190,f1:120,dur:.09,vol:.12});noise(c,{dur:.05,vol:.05,f:500,type:'lowpass'});},
  voice(){const st=state?stageOf(state):'kitten';if(st==='baby')SFX.mew();else if(st==='kitten')SFX.meow();else SFX.meowAdult();}
};
SFX.trill=()=>SFX.chirp();
{const codePurr=SFX.purr;SFX.purrSleepy=ms=>codePurr(ms);}
/* Recorded sounds (assets/sounds, CC0, listed in assets/CREDITS.md). An effect plays one of its files once they have
   loaded, and its code-made sound above until then, or if a file is missing or the browser cannot read OGG. */
const SAMP={meowAdult:['meow-1','meow-2','meow-3'],meow:['meow-2','meow-1'],mew:['mew-1','mew-2'],trill:['trill'],purr:['purr'],purrSleepy:['purr-sleepy'],
  crunch:['crunch-1','crunch-2'],scrape:['scrape-1','scrape-2'],chirp:['click'],pop:['pop'],sparkle:['sparkle'],jingle:['jingle'],door:['door'],land:['land']};
const SVOL={chirp:.35,pop:.4,sparkle:.4,jingle:.45,land:.35,door:.45,purr:.5,purrSleepy:.45};
const BUF={};let bufTried=false;
function loadSounds(c){
  if(bufTried||!window.fetch)return;bufTried=true;const names={};for(const k in SAMP)SAMP[k].forEach(n=>{names[n]=1;});
  Object.keys(names).forEach(n=>fetch('assets/sounds/'+n+'.ogg').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(b=>{BUF[n]=b;}).catch(()=>{}));
}
function playBuf(key,o){
  o=o||{};const c=audio();if(!c)return false;loadSounds(c);const l=(SAMP[key]||[]).filter(n=>BUF[n]);if(!l.length)return false;
  const src=c.createBufferSource(),g=c.createGain(),s=c.currentTime,v=o.vol||.6;src.buffer=BUF[l[Math.floor(Math.random()*l.length)]];src.playbackRate.value=o.rate||1;
  src.connect(g).connect(c.destination);g.gain.value=v;
  if(o.ms){const d=o.ms/1000;src.loop=true;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.4);g.gain.setValueAtTime(v,s+Math.max(.5,d-.6));g.gain.linearRampToValueAtTime(0,s+d);src.start(s);src.stop(s+d+.05);}
  else src.start(s);
  return true;
}
Object.keys(SAMP).forEach(k=>{const code=SFX[k];SFX[k]=function(ms){
  const loop=k==='purr'||k==='purrSleepy',key=k==='purr'&&(sleeping||anim!==mom)?'purrSleepy':k;
  const rate=k==='meowAdult'||k==='meow'||k==='mew'?.93+Math.random()*.15:1;
  if(playBuf(key,{ms:loop?(ms||3000):0,vol:SVOL[key],rate:rate}))return;
  return code.apply(SFX,arguments);};});
{const codeKits=SFX.kits;SFX.kits=()=>{if(!playBuf('mew',{vol:.45,rate:1.12}))return codeKits();setTimeout(()=>playBuf('mew',{vol:.4,rate:1.22}),280);setTimeout(()=>playBuf('mew',{vol:.35,rate:1.05}),620);};}

/* Music (assets/music, CC0): "Apple Cider" by day, "Happy Lullaby" when energy runs low or she sleeps. Off until the
   player turns it on with the music button, and quiet when on. It fades between the two. */
const MUS={el:{},vol:{day:0,night:0}};
function musicTick(dt){
  const s=state,on=!!(s&&s.music&&s.sound!==false),night=sleeping||!!(s&&s.apMax&&s.ap/s.apMax<=.33);
  ['day','night'].forEach(k=>{
    const want=on&&(k==='night')===night?.16:0;let a=MUS.el[k];
    if(!a){if(!want||!window.Audio)return;a=MUS.el[k]=new Audio('assets/music/'+k+'.ogg');a.loop=true;a.volume=0;a.onerror=()=>{a.dead=true;};}
    if(a.dead)return;const d=want-MUS.vol[k];MUS.vol[k]+=Math.sign(d)*Math.min(Math.abs(d),(dt||0)*.12);a.volume=Math.max(0,Math.min(1,MUS.vol[k]));
    if(MUS.vol[k]>0&&a.paused&&!a.blocked){const p=a.play();if(p&&p.catch)p.catch(()=>{a.blocked=true;});}
    if(MUS.vol[k]<=0&&!a.paused)a.pause();
  });
}
document.addEventListener('pointerdown',()=>{for(const k in MUS.el)MUS.el[k].blocked=false;},true);

