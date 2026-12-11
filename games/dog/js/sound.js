'use strict';
/* Sounds and music: recorded files with coded fallbacks. */
/* ---------- sound: recorded files (assets/sounds) with small synthesized effects as the fallback ---------- */
let actx=null;
function audio(){
  if(state&&state.sound===false)return null;
  try{if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();loadSounds(actx);return actx;}catch(e){return null;}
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
  /* a short bark, then an echo of it */
  woof(b,n){const c=audio();if(!c)return;const st=state?stageOf(state):'adult';const base=b||(st==='baby'?420:st==='kitten'?330:st==='young'?240:190);
    tone(c,{type:'sawtooth',f0:base*1.4,f1:base*.7,dur:.16,vol:.13,attack:.005});noise(c,{dur:.1,vol:.08,f:base*4,q:.8});
    if(n!==1){tone(c,{type:'sawtooth',f0:base*1.3,f1:base*.7,t0:.22,dur:.16,vol:.11,attack:.005});noise(c,{t0:.22,dur:.1,vol:.06,f:base*4,q:.8});}},
  /* a happy little yip */
  yip(){const c=audio();if(!c)return;tone(c,{type:'triangle',f0:700,f1:1200,dur:.1,vol:.13});tone(c,{type:'triangle',f0:1100,f1:800,t0:.12,dur:.12,vol:.1});},
  /* happy panting with a thumping tail */
  pant(ms){const c=audio();if(!c)return;const n=Math.floor((ms||3000)/260);
    for(let i=0;i<n;i++){noise(c,{t0:i*.26,dur:.11,vol:.05,f:900,type:'lowpass'});noise(c,{t0:i*.26+.13,dur:.08,vol:.03,f:600,type:'lowpass'});if(i%2===0)noise(c,{t0:i*.26,dur:.05,vol:.07,f:120,type:'lowpass'});}},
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
  squeak(){const c=audio();if(!c)return;tone(c,{type:'square',f0:2200,f1:2600,dur:.08,vol:.05});tone(c,{type:'square',f0:2500,f1:1900,t0:.1,dur:.1,vol:.04});},
  /* puppy sounds: high and small */
  whimper(){const c=audio();if(!c)return;tone(c,{f0:980,f1:640,dur:.42,vol:.07,attack:.05});tone(c,{f0:900,f1:560,t0:.5,dur:.5,vol:.06,attack:.05});},
  puppySqueak(){const c=audio();if(!c)return;const n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const f=1400+Math.random()*700;tone(c,{type:'triangle',f0:f,f1:f*1.35,t0:i*.14,dur:.07,vol:.06});tone(c,{type:'triangle',f0:f*1.3,f1:f*.9,t0:i*.14+.07,dur:.06,vol:.05});}},
  whine(){const c=audio();if(!c)return;tone(c,{f0:620,f1:1050,dur:.3,vol:.06,attack:.04});tone(c,{f0:1050,f1:720,t0:.3,dur:.35,vol:.05});},
  /* grown-dog sounds: low and round */
  growlPlay(){const c=audio();if(!c)return;const s=c.currentTime,o=c.createOscillator(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter();
    o.type='sawtooth';o.frequency.setValueAtTime(95,s);o.frequency.linearRampToValueAtTime(80,s+.8);f.type='lowpass';f.frequency.value=480;
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.07,s+.08);g.gain.linearRampToValueAtTime(.05,s+.6);g.gain.exponentialRampToValueAtTime(.001,s+.85);
    lfo.frequency.value=24;lg.gain.value=.03;lfo.connect(lg);lg.connect(g.gain);o.connect(f).connect(g).connect(c.destination);o.start(s);lfo.start(s);o.stop(s+.9);lfo.stop(s+.9);},
  sigh(){const c=audio();if(!c)return;noise(c,{dur:.7,vol:.05,f:520,type:'lowpass'});tone(c,{f0:240,f1:160,dur:.6,vol:.025});},
  snore(){const c=audio();if(!c)return;[0,1.3].forEach((t,i)=>{tone(c,{type:'sawtooth',f0:72,f1:60,t0:t,dur:.55,vol:.035-i*.01,attack:.2});noise(c,{t0:t,dur:.55,vol:.035-i*.01,f:320,type:'lowpass'});});},
  lick(){const c=audio();if(!c)return;for(let i=0;i<3;i++)noise(c,{t0:i*.16,dur:.06,vol:.05,f:2600,q:2});},
  quack(){const c=audio();if(!c)return;tone(c,{type:'sawtooth',f0:640,f1:420,dur:.11,vol:.05});tone(c,{type:'square',f0:520,f1:380,t0:.02,dur:.09,vol:.02});},
  bubblePop(){const c=audio();if(!c)return;tone(c,{f0:900,f1:1900,dur:.05,vol:.06});},
  tumble(){const c=audio();if(!c)return;noise(c,{dur:.35,vol:.12,f:220,type:'lowpass'});noise(c,{t0:.18,dur:.2,vol:.08,f:500,type:'lowpass'});}
};
/* recorded sounds: each one plays its file once it has loaded, and the code sound above until then or if the file fails */
const SND_FILES=['bark-1','bark-2','barks-excited','yip','whine','whimper','growl-play','pant','snore','crunch-1','crunch-2','grunt','pop','sparkle','whoosh','jingle'],SBUF={};let sndSt='';
function loadSounds(c){
  if(sndSt||!window.fetch)return;sndSt='loading';
  SND_FILES.forEach(n=>fetch('assets/sounds/'+n+'.ogg').then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(buf=>{SBUF[n]=buf;}).catch(()=>{}));
}
function playFile(c,n,vol,rate,t0){
  const b=SBUF[n];if(!b)return false;
  const src=c.createBufferSource(),g=c.createGain();src.buffer=b;src.playbackRate.value=rate||1;g.gain.value=vol;src.connect(g).connect(c.destination);src.start(c.currentTime+(t0||0));return true;
}
const SFX_CODE=Object.assign({},SFX),vary=()=>.94+Math.random()*.12;
const SND={
  /* a bark: puppies get the small bark, grown dogs the woof; a lower b means a bigger dog */
  woof:(c,b,n)=>{const st=state?stageOf(state):'adult',base=b||(st==='baby'?420:st==='kitten'?330:st==='young'?240:190),small=base>=300;
    if(n!==1&&!small&&SBUF['barks-excited']&&Math.random()<.35)return playFile(c,'barks-excited',.4,190/base*vary());
    const f=small?'yip':rnd(['bark-1','bark-2']),r=small?base/420*1.05*vary():Math.min(1.35,190/base*1.12)*vary();
    if(!playFile(c,f,small?.4:.45,r))return false;if(n!==1)playFile(c,small?'yip':rnd(['bark-1','bark-2']),small?.35:.4,r*.97,.32);return true;},
  yip:c=>playFile(c,'yip',.38,1.08*vary()),
  puppySqueak:c=>{const n=1+Math.floor(Math.random()*3);if(!SBUF.yip)return false;for(let i=0;i<n;i++)playFile(c,'yip',.2,1.45+Math.random()*.3,i*.16);return true;},
  whine:c=>playFile(c,'whine',.32,vary()),
  whimper:c=>playFile(c,'whimper',.28,1.1*vary()),
  growlPlay:c=>playFile(c,'growl-play',.3,vary()),
  pant:(c,ms)=>{if(!SBUF.pant)return false;const n=Math.max(1,Math.round((ms||3000)/700));for(let i=0;i<n;i++)playFile(c,'pant',.22,vary(),i*.68);return true;},
  snore:c=>playFile(c,'snore',.3,.95*vary()),
  sigh:c=>playFile(c,'grunt',.28,.9*vary()),
  crunch:c=>playFile(c,rnd(['crunch-1','crunch-2']),.45,vary()),
  pop:c=>playFile(c,'pop',.35,vary()),
  sparkle:c=>playFile(c,'sparkle',.35,1),
  whoosh:c=>playFile(c,'whoosh',.3,vary()),
  jingle:c=>playFile(c,'jingle',.35,1)
};
Object.keys(SND).forEach(k=>{SFX[k]=function(a,b){const c=audio();if(!c)return;if(!SND[k](c,a,b))SFX_CODE[k](a,b);};});
/* background music: a day tune and a night lullaby, quiet; off when sound or music is off */
let music=null,musicKey='',musicBad=false;
function musicTick(){
  const s=state?R():null,want=(s&&s.phase==='home'&&s.sound!==false&&s.music!==false&&actx&&!document.hidden)?((bedtime||s.ap<=1)?'night':'day'):'';
  if(want===musicKey||musicBad)return;musicKey=want;
  if(music){music.pause();music=null;}
  if(!want)return;
  try{music=new Audio('assets/music/'+(want==='night'?'night-happy-lullaby':'day-apple-cider')+'.ogg');music.loop=true;music.volume=.12;music.onerror=()=>{musicBad=true;};const pr=music.play();if(pr&&pr.catch)pr.catch(e=>{if(e&&e.name==='NotAllowedError')musicKey='';else musicBad=true;});}catch(e){music=null;musicBad=true;}
}

