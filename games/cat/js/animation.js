'use strict';
/* Cat animation (step queues, the tick game loop) and the room layout. */
/* ---------- cat animation (visual only, never touches saved state) ---------- */
const mom={x:400,y:380,dir:1,pose:'sit',leg:0,hop:0,sx:1,sy:1,key:'',queue:[],step:null,idleAt:0,ball:null,propY:-1,kits:[],lastMom:-25000,nextVoice:0,hidden:false,doorClosed:false,carry:false,kid:-1,spin:0,faceAt:null};
let anim=mom;
let sleeping=false;
const reducedMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let mode='come';
function catScale(){return anim.kid>=0?(anim.sc||.3):STAGES[stageOf(state)].scale*depthF(anim.y);}
function catTransform(){const sc=catScale();return 'translate('+anim.x.toFixed(1)+' '+(anim.y-40*sc-anim.hop).toFixed(1)+') scale('+(sc*anim.sx*anim.dir).toFixed(3)+' '+(sc*anim.sy).toFixed(3)+')';}
function catInner(){const s=state;if(anim.pose==='lie')return meSVG('happy',{pose:'sleep',lie:true,noZ:true});return meSVG(anim.pose==='sleep'?'sleep':moodOf(s),{pregnant:!!s.pregnant,pose:anim.pose,leg:Math.floor(anim.leg)%4});}
function catTop(){return anim.y-80*catScale();}
function randomFloor(){const k=FL/340;const p=state.litter?fp((110+Math.random()*170)*k,(200+Math.random()*115)*k):fp((50+Math.random()*260)*k,(50+Math.random()*260)*k);return [p.x,p.y];}
function enqueue(steps,o){const a=anim;if(o&&o.interrupt){a.queue=[];a.step=null;a.ball=null;a.hop=0;a.sx=a.sy=1;a.spin=0;if(a===mom){hideProp();a.hidden=false;a.doorClosed=false;a.carry=false;resetToys();(mom.kits||[]).forEach(k=>{if(!k.step&&!k.queue.length)k.task=null;});}else{a.task=null;a.tx=null;a.sill=false;}}a.queue.push.apply(a.queue,steps);}
function rollBall(){const b=anim.ball,to=randomFloor();if(Math.hypot(to[0]-b.x,to[1]-b.y)<80){to[0]=b.x<400?b.x+120:b.x-120;}if(anim.ballSound==='crinkle')SFX.crinkle();const c=clampFloor(to[0],to[1]);b.from={x:b.x,y:b.y};b.to={x:c[0],y:c[1]};b.t=0;b.dur=1.4;b.arc=false;b.by=0;}
function throwBall(x,y){const c=clampFloor(x,y);anim.ball={x:anim.x,y:anim.y,from:{x:anim.x,y:anim.y},to:{x:c[0],y:c[1]},t:0,dur:.8,arc:true,h:70,by:0};SFX.whoosh();}
function pickActivity(){
  const s=state,st=stageOf(s);
  let w;
  if(s.sick||s.health<30)w=[['sit',3],['sleep',4],['walk',1]];
  else if(s.litter)w=[['sit',3],['sleep',3],['walk',2],['drink',s.stats.water>25?1:0],['eat',s.stats.food>25?1:0]];
  else{
    w=[['sit',3],['walk',3],['sleep',(s.stats.fun<30?1:2)+(s.pregnant?2:0)+(s.ap===0?2:0)],['drink',s.stats.water>25?1.5:0],['eat',s.stats.food>25?1.5:0],['play',st==='kitten'?4:st==='baby'?2:2.5],['stretch',1]];
    if(st==='kitten'||st==='young')w.push(['zoom',1.5]);
    if(s.post)w.push(['scratch',2]);
    w.push(['potty',.7]);
    if(s.toys&&s.toys.length)w.push(['toy',2.5]);
  }
  const tot=w.reduce((a,x)=>a+x[1],0);let r=Math.random()*tot;
  for(const x of w){r-=x[1];if(r<=0)return x[0];}
  return 'sit';
}
function walkTo(spot,speed){return {t:'walk',x:spot.x,y:spot.y,speed:speed||1};}
function randomSteps(){
  if(state.litter&&performance.now()-anim.lastMom>40000){anim.lastMom=performance.now();const m=momRound();if(m)return m;}
  switch(pickActivity()){
    case 'potty':return pottySteps();
    case 'toy':return toySteps(rnd(state.toys),true);
    case 'walk':{const p=randomFloor();return [{t:'walk',x:p[0],y:p[1]}];}
    case 'zoom':{const k=FL/340,a=fp(rr(240,310)*k,rr(50,110)*k),b=fp(rr(60,120)*k,rr(230,300)*k);const p=anim.x<400?[a,b]:[b,a];return [{t:'walk',x:p[0].x,y:p[0].y,speed:3},{t:'walk',x:p[1].x,y:p[1].y,speed:3}];}
    case 'drink':return [walkTo(CATSPOT.drink),{t:'wait',ms:2500,dir:-1,bob:true}];
    case 'eat':return [walkTo(CATSPOT.eat),{t:'wait',ms:2500,dir:-1,bob:true}];
    case 'sleep':return [walkTo(CATSPOT.bed),{t:'wait',ms:7000+Math.random()*7000,pose:'sleep'}];
    case 'scratch':return [walkTo(CATSPOT.post),{t:'wait',ms:2200,dir:-1,scratch:true}];
    case 'stretch':return [{t:'wait',ms:900,sx:1.18,sy:.86}];
    case 'play':return [{t:'fn',fn:()=>{anim.ball={x:anim.x,y:anim.y,t:1,by:0};rollBall();}},{t:'chase',n:0}];
    default:return [{t:'wait',ms:2000+Math.random()*3000}];
  }
}
function beginStep(st,now){
  const a=anim;st.t0=now;a.hop=0;a.sx=a.sy=1;a.spin=0;
  if(st.t==='walk'||st.t==='chase'||st.t==='catch')a.faceAt=null;else if(st.face==='cam')a.faceAt=fp(FL+400,FL+400);else if(st.t==='wait'&&st.dir)a.faceAt=nearSpot(a.x,a.y,95);
  if(st.t==='walk'||st.t==='chase'||st.t==='catch')a.pose='walk';
  else if(st.t==='wait'){a.pose=st.pose||'sit';if(st.dir)a.dir=st.dir;if(st.sx)a.sx=st.sx;if(st.sy)a.sy=st.sy;}
  else if(st.t==='jump'){a.pose=st.pose||'sit';st.x0=a.x;st.y0=a.y;if(st.x!==undefined&&Math.abs(st.x-a.x)>2)a.dir=st.x<a.x?1:-1;if(!st.quiet)SFX.boing();}
  if(st.on)st.on();
}
function finishStep(){const a=anim,st=a.step;a.step=null;a.spin=0;if(st&&st.after)st.after();if(!a.queue.length)a.idleAt=performance.now()+1500+Math.random()*2500;}
function moveToward(tx,ty,speed,dt){
  const a=anim,sc=catScale(),dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy),sp=(60*sc+40)*speed;
  if(dist<=sp*dt+.5){a.x=tx;a.y=ty;a.hop=0;return true;}
  a.x+=dx/dist*sp*dt;a.y+=dy/dist*sp*dt;if(Math.abs(dx)>4)a.dir=dx<0?1:-1;a.leg+=dt*9*speed;a.hop=Math.abs(Math.sin(a.leg*Math.PI/2))*2.5*sc;return false;
}
function runStep(st,now,dt){
  const a=anim,sc=catScale();
  switch(st.t){
    case 'walk':if(moveToward(st.x,st.y===undefined?a.y:st.y,st.speed||1,dt))finishStep();break;
    case 'wait':{const el=now-st.t0;if(st.spin)a.spin=Math.min(1,el/st.ms)*st.spin*Math.PI*2;if(st.bob)a.sy=(st.sy||1)*(.95+.04*Math.sin(el/80));if(st.scratch){a.sx=1+.05*Math.sin(el/60);a.hop=Math.max(0,8*sc*Math.sin(el/120));}if(el>=st.ms)finishStep();break;}
    case 'jump':{const p=Math.min(1,(now-st.t0)/(st.ms||600));const tx=st.x===undefined?st.x0:st.x,ty=st.y===undefined?st.y0:st.y;a.x=st.x0+(tx-st.x0)*p;a.y=st.y0+(ty-st.y0)*p;a.hop=4*((st.h||60)*sc+16)*p*(1-p);
      if(p>=1){a.hop=0;if(!st.quiet)SFX.land();finishStep();}break;}
    case 'chase':{const b=a.ball;if(!b){finishStep();break;}
      if(moveToward(b.x+(b.x>a.x?-30*sc:30*sc),b.y,1.8,dt)){
        const n=(st.n||0)+1;
        if(n<3)a.queue.unshift({t:'jump',h:22,ms:380,quiet:true,on:()=>{SFX.pop();rollBall();}},{t:'chase',n:n});
        else a.queue.unshift({t:'jump',h:22,ms:380,quiet:true,on:()=>{SFX.pop();rollBall();}},{t:'wait',ms:1200,after:()=>{a.ball=null;}});
        finishStep();}
      break;}
    case 'catch':{const b=a.ball;if(!b){finishStep();break;}
      const reached=moveToward(b.to.x+(b.to.x>a.x?-26*sc:26*sc),b.to.y,2.4,dt);
      if(reached&&b.t>=1){a.queue.unshift({t:'jump',h:40,ms:450,quiet:true,on:()=>{SFX.pop();spawnFx('heart',b.to.x,catTop(),3);},after:()=>{a.ball=null;}});finishStep();}
      break;}
    case 'fn':st.fn();finishStep();break;
    default:finishStep();
  }
}
let lastTick=0;
function stepBall(a,dt){const b=a.ball;if(!b)return;if(b.t<1){b.t=Math.min(1,b.t+dt/(b.dur||1.4));const e=b.arc?b.t:1-Math.pow(1-b.t,3);b.x=b.from.x+(b.to.x-b.from.x)*e;b.y=b.from.y+(b.to.y-b.from.y)*e;b.by=b.arc?4*(b.h||0)*b.t*(1-b.t):0;if(b.t>=1&&b.arc){b.arc=false;SFX.land();}}}
function runActor(a,now,dt){anim=a;try{if(!a.step&&a.queue.length){a.step=a.queue.shift();beginStep(a.step,now);}if(a.step)runStep(a.step,now,dt);}finally{anim=mom;}}
function tick(now){
  requestAnimationFrame(tick);
  if(!state||state.phase!=='home')return;
  const dt=Math.min(.05,(now-lastTick)/1000)||0;lastTick=now;
  if(walk3){musicTick(dt);walkFrame(now);return;}
  const a=mom;anim=mom;
  if(reducedMotion){a.pose='sit';a.hop=0;a.queue=[];a.step=null;}
  else{if(!a.step&&!a.queue.length&&now>=a.idleAt)enqueue(randomSteps());runActor(a,now,dt);}
  stepBall(a,dt);
  updateKits(dt,now);updateHH(dt,now);
  if(!a.nextVoice)a.nextVoice=now+rr(8000,18000);
  if(now>a.nextVoice){a.nextVoice=now+rr(20000,60000);
    if(!sleeping&&!$('#modal').classList.contains('open')&&a.pose!=='sleep'&&!a.hidden){
      if(state.litter&&chance(.5)){SFX.kits();spawnFx('note',SPOTS.nest.x,SPOTS.nest.y-30,2);}
      else{SFX.voice();spawnFx('note',a.x,catTop(),1);}}}
  musicTick(dt);r3Frame(now,dt);
}

/* ---------- room layout: every piece of furniture has a spot (U,V) and a quarter turn ---------- */
const ROOM_SIZES=[{fl:460,price:0,name:'Cosy room'},{fl:540,price:150,name:'Comfy room'},{fl:620,price:300,name:'Big room'},{fl:720,price:500,name:'Grand room'}];
const DEF_LAYOUT={lamp:[30,115,0],post:[410,140,0],bed:[220,110,0],litter:[130,420,0],nest:[260,400,0],food:[110,150,0],water:[110,240,0],kitchen:[30,365,0],wardrobe:[40,30,1],basket:[410,250,0],shop:[410,40,1],
  'toy:teddy':[310,150,0],'toy:fish':[400,350,0],'toy:giraffe':[310,250,0],'toy:crinkle':[130,330,0],'toy:mouse':[210,300,0],'toy:spring':[200,200,0]};
const MOVABLE=['lamp','post','bed','litter','nest','food','water','kitchen','wardrobe','basket','shop'];
const ITEM_NAMES={lamp:'Lamp',post:'Scratching post',bed:'Bed',litter:'Litter house',nest:'Kitten nest',food:'Food bowl',water:'Water bowl',kitchen:'Kitchen',wardrobe:'Wardrobe',basket:'Toy basket',shop:'Shop sign'};
/* Where a cat stands to use a piece: an offset in the piece's own frame (front is +U before turning). */
const USE_AT={eat:['food',40,0],drink:['water',40,0],litter:['litter',66,0],litterIn:['litter',38,0],bed:['bed',2,2],post:['post',0,40],nest:['nest',46,0],kitchen:['kitchen',70,0],wardrobe:['wardrobe',52,0],basket:['basket',-44,0],door:['door',0,48]};
function layOf(id){const L=state&&state.layout&&state.layout[id];return L||DEF_LAYOUT[id]||[FL/2,FL/2,0];}
function turnUV(u,v,r){r=((r||0)%4+4)%4;return r===0?[u,v]:r===1?[-v,u]:r===2?[-u,-v]:[v,-u];}
function applyLayout(){
  const sz=ROOM_SIZES[(state&&state.roomSize)||0]||ROOM_SIZES[0];FL=sz.fl;
  MOVABLE.forEach(id=>{const L=layOf(id);const p=fp(L[0],L[1]);SPOTS[id]={x:p.x,y:p.y};});
  SPOTS.door=fp(290,0);
  for(const k in USE_AT){const d=USE_AT[k],L=d[0]==='door'?[290,0,0]:layOf(d[0]),o=turnUV(d[1],d[2],L[2]);const p=fp(clamp(L[0]+o[0],24,FL-20),clamp(L[1]+o[1],24,FL-20));CATSPOT[k]={x:p.x,y:p.y};}
  CATSPOT.bed.y+=4;
  TOY_KEYS.forEach(id=>{const L=layOf('toy:'+id);TOYS[id].at=fp(L[0],L[1]);});
}
function nearSpot(x,y,r){let best=null,bd=r||90;for(const k in SPOTS){if(k==='lamp'||k==='shop')continue;const p=SPOTS[k],d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p;}}return best;}

