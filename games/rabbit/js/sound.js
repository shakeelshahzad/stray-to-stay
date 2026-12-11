'use strict';
/* Sound effects and music: recorded files with code-made fallbacks. */
/* ---------- sound: recorded files in assets/sounds, with small synthesized effects as the fallback ---------- */
let actx=null;
function audio(){
  if(state&&state.sound===false)return null;
  try{if(!actx){actx=new (window.AudioContext||window.webkitAudioContext)();loadSounds(actx);}if(actx.state==='suspended')actx.resume();return actx;}catch(e){return null;}
}
function tone(c,o){
  const osc=c.createOscillator(),g=c.createGain(),s=c.currentTime+(o.t0||0),d=o.dur||.2;
  osc.type=o.type||'sine';osc.frequency.setValueAtTime(o.f0,s);osc.frequency.exponentialRampToValueAtTime(Math.max(20,o.f1||o.f0),s+d);
  if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib;lg.gain.value=o.vibAmt||20;l.connect(lg).connect(osc.frequency);l.start(s);l.stop(s+d+.05);}
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(o.vol||.15,s+(o.attack||.01));g.gain.exponentialRampToValueAtTime(.001,s+d);
  if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;osc.connect(f).connect(g);}else osc.connect(g);
  g.connect(c.destination);osc.start(s);osc.stop(s+d+.05);
}
function noise(c,o){
  const d=o.dur||.1,n=Math.floor(c.sampleRate*d),buf=c.createBuffer(1,n,c.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<n;i++)data[i]=Math.random()*2-1;
  const src=c.createBufferSource();src.buffer=buf;const f=c.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.value=o.f||1500;f.Q.value=o.q||1;
  const g=c.createGain(),s=c.currentTime+(o.t0||0);g.gain.setValueAtTime(o.vol||.12,s);g.gain.exponentialRampToValueAtTime(.001,s+d);
  src.connect(f).connect(g).connect(c.destination);src.start(s);
}
const SFX={
  /* the big back-foot thump: a rabbit's alarm bell */
  thump(){const c=audio();if(!c)return;[0,.28].forEach(t=>{tone(c,{f0:120,f1:42,t0:t,dur:.18,vol:.34,attack:.004});noise(c,{t0:t,dur:.06,vol:.12,f:180,type:'lowpass'});});},
  /* happy rabbits honk: soft little oinks */
  honk(k){const c=audio();if(!c)return;const st=state&&state.phase==='home'?stageOf(state):'adult';const base=(st==='kit'?520:st==='junior'?430:st==='young'?360:310)*(k||1)*(.94+Math.random()*.12);const n=2+Math.floor(Math.random()*3);
    for(let i=0;i<n;i++)tone(c,{type:'triangle',f0:base*(1+i*.04),f1:base*.82,t0:i*.13,dur:.075,vol:.11,lp:1400});},
  /* kits: tiny, high, quick sounds */
  kitSqueak(){const c=audio();if(!c)return;const n=1+Math.floor(Math.random()*3),b=2500+Math.random()*900;for(let i=0;i<n;i++)tone(c,{type:'sine',f0:b+i*120,f1:b*1.25,t0:i*.12+Math.random()*.05,dur:.05+Math.random()*.03,vol:.04});},
  kitHonk(){const c=audio();if(!c)return;const b=640+Math.random()*160;[0,.09,.18].forEach((t,i)=>tone(c,{type:'triangle',f0:b*(1+i*.05),f1:b*.85,t0:t,dur:.05,vol:.07,lp:2200}));},
  /* a low grumble: rabbits grunt when they box or are cross */
  grunt(){const c=audio();if(!c)return;tone(c,{type:'sawtooth',f0:150,f1:110,dur:.12,vol:.07,lp:600});noise(c,{dur:.08,vol:.05,f:400,type:'lowpass'});},
  door(){const c=audio();if(!c)return;tone(c,{type:'sawtooth',f0:300,f1:430,dur:.35,vol:.03,lp:900,vib:12,vibAmt:30});noise(c,{t0:.36,dur:.06,vol:.12,f:220,type:'lowpass'});},
  bell(){const c=audio();if(!c)return;[0,.07,.14].forEach(t=>tone(c,{f0:2600,f1:2500,t0:t,dur:.18,vol:.05}));},
  /* tooth purring: quick soft clicks when she is content */
  purr(ms){const c=audio();if(!c)return;const n=Math.floor((ms||2500)/62);
    for(let i=0;i<n;i++){noise(c,{t0:i*.062,dur:.018,vol:.035+.015*Math.sin(i/4),f:1700,q:3});if(i%2===0)tone(c,{f0:95,f1:80,t0:i*.062,dur:.04,vol:.025});}},
  /* munching: fast little crunches */
  munch(n){const c=audio();if(!c)return;for(let i=0;i<(n||9);i++)noise(c,{t0:i*.13,dur:.05,vol:.1,f:2200+Math.random()*900,q:1.2});},
  /* baby kits squeaking in the nest */
  squeak(){const c=audio();if(!c)return;[0,.14,.33,.5].forEach((t,i)=>tone(c,{type:'sine',f0:2300+i*140,f1:2900+i*90,t0:t,dur:.07,vol:.045}));},
  sniff(){const c=audio();if(!c)return;[0,.09,.18,.36,.45].forEach(t=>noise(c,{t0:t,dur:.05,vol:.035,f:3200,type:'highpass'}));},
  dig(){const c=audio();if(!c)return;for(let i=0;i<10;i++)noise(c,{t0:i*.16,dur:.09,vol:.06,f:500+Math.random()*300,q:.7});},
  rustle(){const c=audio();if(!c)return;for(let i=0;i<5;i++)noise(c,{t0:i*.11,dur:.09,vol:.05,f:3600,type:'highpass'});},
  boing(){const c=audio();if(!c)return;tone(c,{f0:210,f1:860,dur:.24,vol:.15});},
  land(){const c=audio();if(!c)return;noise(c,{dur:.06,vol:.1,f:260,type:'lowpass'});tone(c,{f0:110,f1:60,dur:.07,vol:.1});},
  slurp(){const c=audio();if(!c)return;for(let i=0;i<5;i++){noise(c,{t0:i*.16,dur:.07,vol:.06,f:1000,type:'lowpass'});tone(c,{f0:380,f1:700,t0:i*.16,dur:.06,vol:.04});}},
  pop(){const c=audio();if(!c)return;tone(c,{f0:520,f1:120,dur:.09,vol:.18});},
  sparkle(){const c=audio();if(!c)return;[1046,1318,1568].forEach((f,i)=>tone(c,{f0:f,f1:f,t0:i*.09,dur:.25,vol:.07}));},
  jingle(){const c=audio();if(!c)return;[523,659,784,1046].forEach((f,i)=>tone(c,{type:'triangle',f0:f,f1:f,t0:i*.1,dur:.22,vol:.09}));},
  swish(){const c=audio();if(!c)return;for(let i=0;i<3;i++)noise(c,{t0:i*.3,dur:.22,vol:.05,f:4000,type:'highpass'});},
  whoosh(){const c=audio();if(!c)return;noise(c,{dur:.25,vol:.08,f:2500,type:'highpass'});},
  patter(){const c=audio();if(!c)return;for(let i=0;i<5;i++){noise(c,{t0:i*.14,dur:.05,vol:.07,f:300,type:'lowpass'});}},
  rattle(){const c=audio();if(!c)return;for(let i=0;i<9;i++)noise(c,{t0:.3+i*.08,dur:.03,vol:.09,f:3000,type:'highpass'});},
  pourWater(){const c=audio();if(!c)return;noise(c,{t0:.3,dur:.9,vol:.06,f:700,type:'lowpass'});tone(c,{f0:260,f1:520,t0:.3,dur:.9,vol:.03});},
  scrape(){const c=audio();if(!c)return;for(let i=0;i<3;i++)noise(c,{t0:i*.55,dur:.3,vol:.07,f:900,q:.6});},
  /* the farm itself */
  rooster(){const c=audio();if(!c)return;
    tone(c,{type:'sawtooth',f0:520,f1:780,dur:.16,vol:.06,lp:2600});tone(c,{type:'sawtooth',f0:780,f1:740,t0:.2,dur:.12,vol:.06,lp:2600});
    tone(c,{type:'sawtooth',f0:760,f1:1040,t0:.36,dur:.3,vol:.07,vib:26,vibAmt:30,lp:2800});tone(c,{type:'sawtooth',f0:1040,f1:430,t0:.68,dur:.62,vol:.07,vib:22,vibAmt:40,lp:2800});},
  chirp(){const c=audio();if(!c)return;const b=2400+Math.random()*900;[0,.12,.24].forEach((t,i)=>tone(c,{f0:b+i*120,f1:b*1.3,t0:t,dur:.07,vol:.025}));},
  cricket(){const c=audio();if(!c)return;for(let i=0;i<6;i++)tone(c,{type:'square',f0:4200,f1:4200,t0:i*.07+(i>2?.25:0),dur:.035,vol:.008});},
  cluck(){const c=audio();if(!c)return;[0,.16,.3,.52].forEach((t,i)=>{tone(c,{type:'square',f0:i===3?620:430,f1:i===3?380:330,t0:t,dur:i===3?.16:.06,vol:.035,lp:1800});});},
  quack(){const c=audio();if(!c)return;[0,.2].forEach(t=>tone(c,{type:'sawtooth',f0:520,f1:330,t0:t,dur:.14,vol:.05,lp:1500}));},
  baa(){const c=audio();if(!c)return;tone(c,{type:'sawtooth',f0:330,f1:280,dur:.6,vol:.05,vib:9,vibAmt:22,lp:1300});},
  moo(){const c=audio();if(!c)return;tone(c,{type:'sawtooth',f0:150,f1:110,dur:.9,vol:.06,lp:700,attack:.15});},
  /* farm visitors and weather (code versions, used until the recordings load) */
  crow(){const c=audio();if(!c)return;[0,.32].forEach(t=>tone(c,{type:'sawtooth',f0:720,f1:520,t0:t,dur:.22,vol:.04,lp:1800}));},
  fox(){const c=audio();if(!c)return;tone(c,{type:'triangle',f0:900,f1:600,dur:.16,vol:.04,lp:2000});},
  storm(){const c=audio();if(!c)return;noise(c,{dur:2.2,vol:.08,f:160,type:'lowpass'});noise(c,{t0:.1,dur:2.5,vol:.03,f:2500,type:'highpass'});},
  wind(){const c=audio();if(!c)return;noise(c,{dur:2.5,vol:.035,f:700,q:.4});},
  gate(){const c=audio();if(!c)return;tone(c,{type:'sawtooth',f0:260,f1:380,dur:.5,vol:.025,lp:800,vib:9,vibAmt:25});}
};
/* Recorded sounds (see assets/CREDITS.md). Each effect lists its files; until a file has loaded, or if it cannot load,
   the code-made version above plays instead. Kit squeaks are the grown-up honks played faster and higher. */
const ASSET='assets/';
const SND_FILES={honk:['honk1','honk2','honk3','honk4'],grunt:['grunt'],thump:['thump'],munch:['munch1','munch2'],slurp:['drink'],
  rooster:['rooster'],cluck:['hen1','hen2','hen3'],crow:['crow'],fox:['fox'],storm:['storm'],wind:['wind'],gate:['gate'],door:['privydoor'],
  patter:['step'],pop:['pop'],jingle:['jingle'],sparkle:['sparkle'],bell:['bell'],rustle:['rustle']};
const SBUF={};let sndLoading=false;
function loadSounds(c){if(sndLoading)return;sndLoading=true;
  const q=[...new Set(Object.values(SND_FILES).flat())];/* two at a time, so a small server or a slow phone is not flooded */
  const next=()=>{const n=q.shift();if(!n)return;fetch(ASSET+'sounds/'+n+'.ogg').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();})
    .then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(buf=>{SBUF[n]=buf;}).catch(()=>{}).then(next);};
  for(let i=0;i<2;i++)next();}
function sndOf(k){const l=(SND_FILES[k]||[]).filter(n=>SBUF[n]);return l.length?SBUF[rnd(l)]:null;}
/* o: vol, rate (pitch and speed), t0 (delay), dur and off (play only a slice) */
function playBuf(b,o){const c=audio();if(!c||!b)return false;o=o||{};
  const src=c.createBufferSource(),g=c.createGain(),t=c.currentTime+(o.t0||0),v=o.vol==null?.5:o.vol;src.buffer=b;src.playbackRate.value=o.rate||1;g.gain.value=v;
  src.connect(g).connect(c.destination);
  if(o.dur){const off=Math.min(o.off||0,Math.max(0,b.duration-o.dur));g.gain.setValueAtTime(v,t+o.dur-.06);g.gain.linearRampToValueAtTime(0,t+o.dur);src.start(t,off,o.dur+.02);}else src.start(t);
  return true;}
function ageRate(){const st=state&&state.phase==='home'?stageOf(state):'adult';return st==='kit'?1.45:st==='junior'?1.3:st==='young'?1.15:1;}
const SFX_FILE={
  honk(k){return playBuf(sndOf('honk'),{rate:ageRate()*(k||1)*(.94+Math.random()*.12),vol:.55});},
  kitHonk(){return playBuf(sndOf('honk'),{rate:1.6+Math.random()*.25,vol:.36});},
  kitSqueak(){return playBuf(sndOf('honk'),{rate:2+Math.random()*.35,vol:.28,dur:.4});},
  squeak(){const b=sndOf('honk');return playBuf(b,{rate:2.1,vol:.26,dur:.35})&&playBuf(b,{rate:2.3,vol:.22,dur:.3,t0:.33});},
  grunt(){return playBuf(sndOf('grunt'),{vol:.6});},
  thump(){const b=sndOf('thump');return playBuf(b,{vol:.85})&&playBuf(b,{vol:.75,t0:.28});},
  munch(n){return playBuf(sndOf('munch'),{vol:.7,dur:Math.max(.6,(n||9)*.14),off:Math.random()*1.6});},
  slurp(){return playBuf(sndOf('slurp'),{vol:.6,dur:.9,off:Math.random()*1.4});},
  door(){return playBuf(sndOf('door'),{vol:.45});},
  gate(){return playBuf(sndOf('gate'),{vol:.4});},
  patter(){return playBuf(sndOf('patter'),{vol:.22,rate:1.35});},
  rooster(){return playBuf(sndOf('rooster'),{vol:.35});},
  cluck(){return playBuf(sndOf('cluck'),{vol:.35,rate:.95+Math.random()*.1});},
  crow(){return playBuf(sndOf('crow'),{vol:.3});},
  /* the fox is only curious: one soft, far-away yip */
  fox(){return playBuf(sndOf('fox'),{vol:.22,rate:1.05});},
  storm(){return playBuf(sndOf('storm'),{vol:.4,dur:9});},
  wind(){return playBuf(sndOf('wind'),{vol:.3,dur:6,off:Math.random()*2});},
  pop(){return playBuf(sndOf('pop'),{vol:.4});},
  jingle(){return playBuf(sndOf('jingle'),{vol:.4});},
  sparkle(){return playBuf(sndOf('sparkle'),{vol:.35});},
  bell(){return playBuf(sndOf('bell'),{vol:.35});},
  rustle(){return playBuf(sndOf('rustle'),{vol:.4});}
};
for(const k in SFX_FILE){const code=SFX[k];SFX[k]=function(){let ok=false;try{ok=SFX_FILE[k].apply(null,arguments);}catch(e){ok=false;}if(!ok&&code)code.apply(null,arguments);};}
/* music: "Apple Cider" by day, "Happy Lullaby" at night. Quiet, starts after the first tap (browsers need one), off with the Music or Sound button */
const MUSIC={day:{src:'day'},night:{src:'lullaby'},vol:.14,go:false};
function musicTick(dt){
  const s=state,on=MUSIC.go&&s&&s.phase==='home'&&s.sound!==false&&s.music!==false&&!document.hidden;
  const t=s&&s.apMax?s.ap/s.apMax:1,want=on?(sleeping||t<=.33?'night':'day'):null;
  ['day','night'].forEach(k=>{const m=MUSIC[k];
    if(k===want&&!m.el&&!m.bad){try{m.el=new Audio(ASSET+'music/'+m.src+'.ogg');m.el.loop=true;m.el.volume=0;m.el.addEventListener('error',()=>{m.bad=true;m.el=null;});}catch(e){m.bad=true;}}
    const el=m.el;if(!el)return;const tv=k===want?MUSIC.vol:0;
    el.volume=Math.max(0,Math.min(1,el.volume+(tv-el.volume)*Math.min(1,dt*1.5)));
    if(tv>0&&el.paused)el.play().catch(()=>{});else if(tv===0&&el.volume<.005&&!el.paused)el.pause();});
}
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,()=>{MUSIC.go=true;},{once:true,capture:true}));

