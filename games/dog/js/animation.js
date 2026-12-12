'use strict';
/* Dog animation (step queues, the tick game loop) and the other dogs' brains. */
/* ---------- dog animation (visual only, never touches saved state) ---------- */
const anim={x:400,y:380,dir:1,pose:'sit',leg:0,hop:0,sx:1,sy:1,rot:0,key:'',queue:[],step:null,idleAt:0,ball:null,propY:-1,prop:null,care:null,careTarget:-1,doorShut:false};
const reducedMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let mode='come';
function dogScale(){return STAGES[stageOf(state)].scale*depthF(anim.y);}
function dogTransform(){const sc=dogScale();return 'translate('+anim.x.toFixed(1)+' '+(anim.y-40*sc-anim.hop).toFixed(1)+')'+(anim.rot?' rotate('+anim.rot.toFixed(1)+')':'')+' scale('+(sc*anim.sx*anim.dir).toFixed(3)+' '+(sc*anim.sy).toFixed(3)+')';}
function dogInner(){const s=state;return dogSVG(s.fur,anim.pose==='sleep'?'sleep':moodOf(s),{pregnant:!!s.pregnant,pose:anim.pose,leg:Math.floor(anim.leg)%4,look:s.look});}
function dogTop(){return anim.y-80*dogScale();}
function randomNear(p,r){return clampFloor(p.x+rr(-r,r),p.y+rr(-r*.55,r*.55));}
function randomFloor(){if(state.litter)return randomNear(SPOTS.nest,210);const p=isoP(rr(.12,.9),rr(.12,.9));return clampFloor(p[0],p[1]);}
function padDoor(shut){anim.doorShut=!!shut;const d=document.getElementById('padDoor');if(d)d.classList.toggle('shut',!!shut);}
function enqueue(steps,o){if(o&&o.interrupt){anim.queue=[];anim.step=null;anim.ball=null;anim.hop=0;anim.sx=anim.sy=1;anim.rot=0;anim.care=null;anim.careTarget=-1;hideProp();if(anim.doorShut)padDoor(false);}anim.queue.push.apply(anim.queue,steps);}
function spawnFx(kind,x,y,n,pid){
  if(G3.on&&!pid){fx3(kind,x,y,n);return;}
  const fx=document.getElementById(pid||'fx');if(!fx)return;
  for(let i=0;i<(n||3);i++){const el=document.createElementNS('http://www.w3.org/2000/svg','text');
    el.setAttribute('x',(x+Math.random()*50-25).toFixed(0));el.setAttribute('y',(y+Math.random()*10).toFixed(0));el.setAttribute('class','fx '+kind);
    el.style.animationDelay=(i*.16)+'s';el.textContent=kind==='heart'?'♥':kind==='note'?'♪':'✦';fx.appendChild(el);setTimeout(()=>el.remove(),1800);}
}
function spawnRing(x,y){if(G3.on){ring3D(x,y);return;}const fx=document.getElementById('fx');if(!fx)return;const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',10);c.setAttribute('class','ring');fx.appendChild(c);setTimeout(()=>c.remove(),700);}
function spawnOverlay(html,ms){if(G3.on)return;const o=document.getElementById('overlay');if(!o)return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=html;o.appendChild(g);setTimeout(()=>g.remove(),ms);}
function addSvg(pid,tag,attrs,cls,ms,style){const p=document.getElementById(pid);if(!p)return;const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)el.setAttribute(k,attrs[k]);if(cls)el.setAttribute('class',cls);if(style)for(const k in style)el.style.setProperty(k,style[k]);p.appendChild(el);setTimeout(()=>el.remove(),ms);}
function spawnBubbles(x,y){if(G3.on){fx3('bubble',x,y-40,10);return;}for(let i=0;i<12;i++)addSvg('fx','circle',{cx:(x+rr(-90,90)).toFixed(0),cy:(y-rr(20,110)).toFixed(0),r:rr(5,12).toFixed(1)},'bubble',5200,{'--dx':rr(-40,40).toFixed(0)+'px','animation-delay':(i*.18)+'s'});}
function spawnDust(x,y,pid){if(G3.on&&!pid){fx3('dust',x,y,4);return;}for(let i=0;i<5;i++)addSvg(pid||'fx','circle',{cx:(x+rr(-30,30)).toFixed(0),cy:(y+rr(-10,6)).toFixed(0),r:rr(8,16).toFixed(1)},'dust',1100,{'animation-delay':(i*.06)+'s'});}

/* Props: a toy, bottle or treat. It can sit on the floor, ride in her mouth, be pushed along, or fly through the air. */
function showProp(kind,x,y){const p=document.getElementById('prop');anim.prop={kind:kind,x:x,y:y,z:0,carry:false,push:false,fly:null};if(p){p.innerHTML=propSVG(kind);p.style.display='';}placeProp();}
function hideProp(){const p=document.getElementById('prop');if(p)p.style.display='none';anim.prop=null;anim.propY=-1;}
function mouthPos(){const a=anim,sc=dogScale(),m=a.pose==='walk'?[-54,-14]:(a.pose==='lie'||a.pose==='sleep')?[-44,14]:[-36,-20];return [a.x+m[0]*sc*a.dir*a.sx,a.y-40*sc-a.hop+m[1]*sc*a.sy];}
function placeProp(){
  const pr=anim.prop,p=document.getElementById('prop');if(!pr)return;
  let x=pr.x,y=pr.y,z=pr.z||0,d=depthF(pr.y);
  if(pr.carry){const m=mouthPos();x=pr.x=m[0];y=pr.y=anim.y+1;z=pr.z=y-m[1]-9*dogScale();d=dogScale()*.9;}
  else if(pr.push){const m=mouthPos();x=pr.x=m[0]-16*anim.dir*dogScale();y=pr.y=anim.y+1;z=pr.z=0;}
  anim.propY=y;if(p)p.setAttribute('transform','translate('+x.toFixed(1)+' '+(y-z).toFixed(1)+') scale('+d.toFixed(3)+')');
}
function tossProp(tx,ty,o){const pr=anim.prop;if(!pr)return;o=o||{};const c=clampFloor(tx,ty);pr.carry=false;pr.push=false;pr.fly={fx:pr.x,fy:pr.y,fz:pr.z||0,tx:c[0],ty:c[1],tz:o.tz||0,h:o.h===undefined?50:o.h,t:0,dur:o.dur||.7};SFX.whoosh();}
function propTick(dt){const pr=anim.prop;if(!pr)return;if(pr.fly){const f=pr.fly;f.t=Math.min(1,f.t+dt/f.dur);const e=f.t;pr.x=f.fx+(f.tx-f.fx)*e;pr.y=f.fy+(f.ty-f.fy)*e;pr.z=f.fz+(f.tz-f.fz)*e+4*f.h*e*(1-e);if(f.t>=1){pr.fly=null;if(!f.tz)SFX.land();}}placeProp();}

function rollBall(){const b=anim.ball,to=randomFloor();if(Math.hypot(to[0]-b.x,to[1]-b.y)<80){to[0]=b.x<400?b.x+120:b.x-120;}const c=clampFloor(to[0],to[1]);b.from={x:b.x,y:b.y};b.to={x:c[0],y:c[1]};b.t=0;b.dur=1.4;b.arc=false;b.by=0;}
function throwBall(x,y){const c=clampFloor(x,y);anim.ball={x:anim.x,y:anim.y,from:{x:anim.x,y:anim.y},to:{x:c[0],y:c[1]},t:0,dur:.8,arc:true,h:70,by:0};SFX.whoosh();}
function pickActivity(){
  const s=state,st=stageOf(s),owned=TOY_KEYS.filter(k=>s.toys[k]);
  let w;
  if(s.sick||s.health<30)w=[['sit',3],['sleep',4],['walk',1],['potty',.5]];
  else if(s.litter){const age=s.day-s.litter.born;w=[['nurse',age<5?4:age<10?2:.6],['groom',3],['teach',age>=5?2.5:0],['playpups',age>=5?2.5:0],['sit',1],['drink',s.stats.water>25?1:0],['eat',s.stats.food>25?1:0],['potty',.5]];}
  else{
    w=[['sit',3],['walk',3],['sleep',(s.stats.fun<30?1:2)+(s.pregnant?2:0)+(s.ap===0?2:0)],['drink',s.stats.water>25?1.5:0],['eat',s.stats.food>25?1.5:0],['play',st==='kitten'?4:st==='baby'?2:2.5],['stretch',1],['potty',.8],['toy',owned.length?2.5:0]];
    if(st==='kitten'||st==='young')w.push(['zoom',1.5]);
    if(s.post)w.push(['scratch',2]);
  }
  const tot=w.reduce((a,x)=>a+x[1],0);let r=Math.random()*tot;
  for(const x of w){r-=x[1];if(r<=0)return x[0];}
  return 'sit';
}
function walkTo(spot,speed){return {t:'walk',x:spot.x,y:spot.y,speed:speed||1};}
function pupEnt(i){return crowd.find(c=>c.kind==='pup'&&c.i===i);}
/* She goes into the booth, the door swings shut, and it opens again when she is done. */
function pottySteps(){const d=DOGSPOT.litter;return [walkTo(d),{t:'fn',fn:()=>padDoor(true)},{t:'wait',ms:500,dir:1},{t:'wait',ms:2600,dir:1,hidden:true},{t:'fn',fn:()=>{padDoor(false);spawnFx('spark',SPOTS.door.x,SPOTS.door.y-150,2);}},{t:'wait',ms:400,dir:-1},{t:'walk',x:d.x+100,y:d.y+30}];}
/* How she plays with each toy, built from the same small steps as everything else. */
function toySteps(k){
  const a=anim,p=randomNear({x:a.x,y:a.y},150),x=p[0],y=p[1],side=x>a.x?-36:36;
  const put={t:'fn',fn:()=>showProp(k,x,y)};
  const go={t:'walk',x:x+side,y:y,speed:1.6};
  const carry={t:'fn',fn:()=>{if(anim.prop)anim.prop.carry=true;}};
  const drop=dx=>({t:'fn',fn:()=>{const pr=anim.prop;if(pr){pr.carry=false;pr.push=false;pr.x=anim.x-dx*dogScale()*anim.dir;pr.y=anim.y+3;pr.z=0;}}});
  const end={t:'wait',ms:500,after:()=>{hideProp();spawnFx('heart',anim.x,dogTop(),3);}};
  const near=r=>randomNear({x:anim.x,y:anim.y},r);
  const atProp=()=>anim.prop?[anim.prop.x,anim.prop.y]:null;
  switch(k){
    case 'rope':return [put,go,carry,{t:'wait',ms:1100,sx:1.06,shake:true,on:()=>SFX.growlPlay()},{t:'walk',x:x+side*2.4,y:y,speed:.5,keepDir:true},{t:'wait',ms:900,shake:true,on:()=>SFX.squeak()},{t:'fn',fn:()=>{const q=near(110);tossProp(q[0],q[1],{h:40,dur:.6});}},{t:'waitProp'},end];
    case 'teddy':return [put,go,{t:'wait',ms:500,bob:true},carry,walkTo(DOGSPOT.bed),drop(40),{t:'wait',ms:4500,pose:'lie',on:()=>{SFX.sigh();setTimeout(()=>spawnFx('heart',anim.x,dogTop()+20,4),600);}},end];
    case 'fish':return [put,go,carry,{t:'wait',ms:1200,shake:true,on:()=>SFX.squeak()},{t:'fn',fn:()=>{const q=near(150);tossProp(q[0],q[1],{h:70,dur:.7});}},{t:'waitProp'},{t:'walkFn',speed:2,to:()=>anim.prop?[anim.prop.x+(anim.prop.x>anim.x?-70:70)*dogScale(),anim.prop.y]:null},{t:'jump',h:60,ms:520,quiet:true,toFn:atProp,on:()=>SFX.boing()},{t:'wait',ms:700,bob:true,on:()=>SFX.squeak()},carry,{t:'wait',ms:800,shake:true},end];
    case 'giraffe':{const pts=[near(110),near(110),near(110)];return [put,go,carry,{t:'wait',ms:900,bob:true,on:()=>{SFX.squeak();setTimeout(()=>SFX.squeak(),300);setTimeout(()=>SFX.squeak(),600);}}].concat(pts.map(q=>({t:'jump',x:q[0],y:q[1],h:28,ms:480,quiet:true,on:()=>SFX.squeak()})),[drop(30),{t:'wait',ms:600,on:()=>SFX.yip()},end]);}
    case 'frisbee':{const q=clampFloor(800-a.x+rr(-60,60),rr(300,470)),home=[a.x,a.y];return [{t:'fn',fn:()=>{showProp('frisbee',anim.x,anim.y);anim.prop.z=40;tossProp(q[0],q[1],{tz:44,h:50,dur:1.4});}},{t:'walk',x:q[0]+(q[0]>a.x?-50:50),y:q[1],speed:3},{t:'jump',h:80,ms:520,quiet:true,toFn:atProp,on:()=>SFX.boing(),after:()=>{if(anim.prop){anim.prop.fly=null;anim.prop.carry=true;}SFX.pop();spawnFx('spark',anim.x,dogTop(),3);}},{t:'walk',x:home[0],y:home[1],speed:1.4},{t:'wait',ms:900,on:()=>SFX.woof()},end];}
    case 'duck':{const far=clampFloor(x-side*4,y+rr(-20,20));return [put,go,{t:'fn',fn:()=>{if(anim.prop)anim.prop.push=true;}},{t:'walk',x:far[0],y:far[1],speed:.7,on:()=>{SFX.quack();setTimeout(()=>SFX.quack(),900);}},drop(-30),{t:'wait',ms:700,bob:true,on:()=>SFX.quack()},end];}
    case 'bubbles':{const pts=[near(90),near(90),near(90),near(90)];return [{t:'fn',fn:()=>{showProp('bubbles',x,y);spawnBubbles(x,y-20);SFX.bubblePop();}},{t:'wait',ms:500,on:()=>SFX.yip()}].concat(pts.map((q,i)=>({t:'jump',x:q[0],y:q[1],h:70+i*6,ms:520,quiet:true,on:()=>{setTimeout(()=>{SFX.bubblePop();spawnFx('spark',q[0],q[1]-90*dogScale(),2);},260);}})),[{t:'wait',ms:700,on:()=>SFX.woof()},end]);}
    case 'puzzle':return [put,go,{t:'wait',ms:2800,dir:side>0?1:-1,bob:true,on:()=>{SFX.lick();setTimeout(()=>{SFX.crunch();spawnFx('spark',x,y-30,3);},1200);setTimeout(()=>{SFX.crunch();spawnFx('spark',x,y-30,3);},2300);}},end];
  }
  return [{t:'wait',ms:1000}];
}
function randomSteps(){
  const s=state;
  switch(pickActivity()){
    case 'walk':{const p=randomFloor();return [{t:'walk',x:p[0],y:p[1]}];}
    case 'zoom':{const a=randomFloor(),b=randomFloor();a[0]=anim.x<400?640:160;b[0]=a[0]===640?160:640;const ca=clampFloor(a[0],a[1]),cb=clampFloor(b[0],b[1]);return [{t:'walk',x:ca[0],y:ca[1],speed:3},{t:'walk',x:cb[0],y:cb[1],speed:3}];}
    case 'drink':return [walkTo(DOGSPOT.drink),{t:'wait',ms:2500,dir:-1,bob:true}];
    case 'eat':return [walkTo(DOGSPOT.eat),{t:'wait',ms:2500,dir:-1,bob:true}];
    case 'sleep':return [walkTo(DOGSPOT.bed),{t:'wait',ms:7000+Math.random()*7000,pose:'sleep'}];
    case 'scratch':return [walkTo(DOGSPOT.post),{t:'wait',ms:2200,dir:1,scratch:true,on:()=>SFX.squeak()}];
    case 'stretch':return [{t:'wait',ms:900,sx:1.18,sy:.86}];
    case 'play':return [{t:'fn',fn:()=>{anim.ball={x:anim.x,y:anim.y,t:1,by:0};rollBall();}},{t:'chase',n:0}];
    case 'potty':return pottySteps();
    case 'toy':{const owned=TOY_KEYS.filter(k=>s.toys[k]);return owned.length?toySteps(rnd(owned)):[{t:'wait',ms:1500}];}
    /* a mother's jobs: nursing, washing, teaching, playing */
    case 'nurse':return [walkTo(DOGSPOT.nest),{t:'fn',fn:()=>{anim.care='nurse';}},{t:'wait',ms:6500,pose:'lie',dir:1,on:()=>SFX.puppySqueak()},{t:'fn',fn:()=>{anim.care=null;}}];
    case 'groom':{const i=Math.floor(Math.random()*s.litter.kittens.length);return [{t:'fn',fn:()=>{anim.care='groom';anim.careTarget=i;}},{t:'walkFn',to:()=>{const e=pupEnt(i);return e?[e.x+46*Math.max(.6,dogScale()),e.y+2]:null;}},{t:'wait',ms:2600,dir:1,bob:true,on:()=>{SFX.lick();const e=pupEnt(i);if(e)spawnFx('spark',e.x,e.y-30,4);}},{t:'fn',fn:()=>{anim.care=null;anim.careTarget=-1;}}];}
    case 'teach':{const i=Math.floor(Math.random()*s.litter.kittens.length),p1=randomNear(DOGSPOT.nest,170),p2=randomNear(DOGSPOT.nest,170);return [walkTo(DOGSPOT.nest),{t:'fn',fn:()=>{anim.care='teach';anim.careTarget=i;}},{t:'walk',x:p1[0],y:p1[1],speed:.7},{t:'walk',x:p2[0],y:p2[1],speed:.7},{t:'wait',ms:1800,on:()=>{SFX.woof(0,1);setTimeout(()=>{const e=pupEnt(i);if(e){spawnFx('note',e.x,e.y-26,2);SFX.puppySqueak();}},700);}},{t:'walk',x:DOGSPOT.nest.x,y:DOGSPOT.nest.y,speed:.7},{t:'fn',fn:()=>{anim.care=null;anim.careTarget=-1;}}];}
    case 'playpups':return [{t:'fn',fn:()=>{anim.care='play';}},{t:'wait',ms:900,sx:1.15,sy:.85,on:()=>SFX.yip()},{t:'jump',h:30,ms:420,quiet:true},{t:'wait',ms:700,bob:true},{t:'jump',h:36,ms:450,quiet:true,on:()=>SFX.puppySqueak()},{t:'wait',ms:1200,sx:1.15,sy:.85},{t:'fn',fn:()=>{anim.care=null;}}];
    default:return [{t:'wait',ms:2000+Math.random()*3000}];
  }
}
function beginStep(st,now){
  const a=anim;st.t0=now;a.hop=0;a.sx=a.sy=1;a.rot=0;
  if(st.t==='walk'||st.t==='walkFn'||st.t==='chase'||st.t==='catch')a.pose='walk';
  else if(st.t==='wait'){a.pose=st.pose||'sit';if(st.dir)a.dir=st.dir;if(st.sx)a.sx=st.sx;if(st.sy)a.sy=st.sy;}
  else if(st.t==='waitProp')a.pose='sit';
  else if(st.t==='jump'){if(st.toFn){const p=st.toFn();if(p){st.x=p[0];st.y=p[1];}}a.pose='sit';st.x0=a.x;st.y0=a.y;if(st.x!==undefined&&Math.abs(st.x-a.x)>2)a.dir=st.x<a.x?1:-1;if(!st.quiet)SFX.boing();}
  if(st.on)st.on();
}
function finishStep(){const a=anim,st=a.step;a.step=null;if(st&&st.after)st.after();if(!a.queue.length)a.idleAt=performance.now()+1500+Math.random()*2500;}
function moveToward(tx,ty,speed,dt,keep){
  const a=anim,sc=dogScale(),dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy),sp=(60*sc+40)*speed*roomK();
  if(dist<=sp*dt+.5){a.x=tx;a.y=ty;a.hop=0;return true;}
  a.x+=dx/dist*sp*dt;a.y+=dy/dist*sp*dt;if(!keep&&Math.abs(dx)>4)a.dir=dx<0?1:-1;a.leg+=dt*9*speed;a.hop=Math.abs(Math.sin(a.leg*Math.PI/2))*2.5*sc;return false;
}
function runStep(st,now,dt){
  const a=anim,sc=dogScale();
  switch(st.t){
    case 'walk':if(moveToward(st.x,st.y===undefined?a.y:st.y,st.speed||1,dt,st.keepDir))finishStep();break;
    case 'walkFn':{const p=st.to();if(!p||now-st.t0>6000){finishStep();break;}if(moveToward(p[0],p[1],st.speed||1,dt))finishStep();break;}
    case 'waitProp':{const pr=a.prop;if(pr&&Math.abs(pr.x-a.x)>8)a.dir=pr.x<a.x?1:-1;if(!pr||!pr.fly||now-st.t0>3000)finishStep();break;}
    case 'wait':{const el=now-st.t0;if(st.bob)a.sy=(st.sy||1)*(.95+.04*Math.sin(el/80));if(st.shake)a.rot=16*Math.sin(el/45);if(st.scratch){a.sx=1+.05*Math.sin(el/60);a.hop=Math.max(0,8*sc*Math.sin(el/120));}if(el>=st.ms){a.rot=0;finishStep();}break;}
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
      if(reached&&b.t>=1){a.queue.unshift({t:'jump',h:40,ms:450,quiet:true,on:()=>{SFX.pop();spawnFx('heart',b.to.x,dogTop(),3);}},{t:'wait',ms:600,on:()=>SFX.woof(),after:()=>{a.ball=null;}});finishStep();}
      break;}
    case 'fn':st.fn();finishStep();break;
    default:finishStep();
  }
}
function sortFloor(){
  const fl=document.getElementById('floor');if(!fl)return;
  const kids=Array.prototype.slice.call(fl.children);
  const yOf=el=>el.id==='dogG'?anim.y:el.id==='ball'?(anim.ball?anim.ball.y:-1):el.id==='prop'?anim.propY:+el.getAttribute('data-y');
  const sorted=kids.slice().sort((p,q)=>yOf(p)-yOf(q));
  for(let i=0;i<kids.length;i++)if(kids[i]!==sorted[i]){sorted.forEach(el=>fl.appendChild(el));return;}
}

/* ---------- the other dogs: puppies in the litter and the dogs who stayed ---------- */
const GROW=[[0,.24],[5,.38],[10,.48],[15,.56],[30,.72],[60,.9],[90,1]];
function growScale(dd){if(dd<=0)return GROW[0][1];for(let i=1;i<GROW.length;i++)if(dd<=GROW[i][0]){const a=GROW[i-1],b=GROW[i];return a[1]+(b[1]-a[1])*(dd-a[0])/(b[0]-a[0]);}return 1;}
function entAge(e){const s=state;return e.kind==='pup'?(s.litter?s.day-s.litter.born:0):s.day-(e.ref.born||0);}
function entScale(e){return growScale(entAge(e))*depthF(e.y);}
function nestSlot(i,n){const sp=SPOTS.nest,k=roomK();return [sp.x+(-34+(n>1?i*68/(n-1):34))*k,sp.y+((i%2)?5:-3)*k];}
function syncCrowd(){
  const s=state,list=[];
  if(s.litter)s.litter.kittens.forEach((k,i)=>list.push({key:'p'+i,kind:'pup',i:i,ref:k}));
  s.household.forEach((h,i)=>list.push({key:'h'+i,kind:'house',i:i,ref:h}));
  crowd=list.map(e=>{const old=crowd.find(c=>c.key===e.key&&c.ref===e.ref)||crowd.find(c=>c.ref===e.ref);if(old){old.rk='';old.key=e.key;old.i=e.i;return old;}
    const p=e.kind==='pup'?nestSlot(e.i,s.litter.kittens.length):randomFloor();
    return Object.assign(e,{x:p[0],y:p[1],dir:chance(.5)?1:-1,leg:0,hop:0,pose:e.kind==='pup'?'lie':'sit',restPose:'sit',tx:p[0],ty:p[1],speed:1,until:0,beh:'idle',rk:'',wob:false,bouncy:false});});
}
function moveEnt(e,dt){
  const sc=entScale(e),dx=e.tx-e.x,dy=e.ty-e.y,dist=Math.hypot(dx,dy),sp=(60*sc+30)*e.speed*roomK();
  if(dist<=sp*dt+.5){e.x=e.tx;e.y=e.ty;e.hop=0;return true;}
  e.x+=dx/dist*sp*dt;e.y+=dy/dist*sp*dt;if(Math.abs(dx)>3)e.dir=dx<0?1:-1;e.leg+=dt*10*e.speed;e.hop=Math.abs(Math.sin(e.leg*Math.PI/2))*2.5*sc*(e.bouncy?4:1);return false;
}
function pupBrain(e,now,n){
  const s=state,age=s.day-s.litter.born,a=anim,sc=Math.max(.6,dogScale());
  e.wob=false;e.bouncy=false;e.speed=age<5?.6:age<10?1:1.4;
  const slot=nestSlot(e.i,n);
  if(bedtime){e.tx=slot[0];e.ty=slot[1];e.restPose='sleep';return;}
  if(e.care){if(now<e.until){if(e.beh==='romp'){e.speed=2.4;e.bouncy=true;if(Math.hypot(e.tx-e.x,e.ty-e.y)<2){const c=clampFloor(e.x+rr(-80,80),e.y+rr(-26,26));e.tx=c[0];e.ty=c[1];}}return;}e.care=false;e.until=0;}
  if(a.care==='nurse'){e.tx=a.x+(e.i-(n-1)/2)*16*sc;e.ty=a.y+7;e.restPose='lie';e.wob=true;return;}
  if(a.care==='groom'&&a.careTarget===e.i){e.tx=e.x;e.ty=e.y;e.restPose='lie';return;}
  if(a.care==='teach'&&a.careTarget===e.i){e.tx=a.x+48*sc*a.dir;e.ty=a.y+3;e.restPose='sit';e.speed=1.7;return;}
  if(a.care==='play'&&age>=5){const ang=now/650+e.i*Math.PI*2/n,k=roomK(),c=clampFloor(a.x+Math.cos(ang)*70*sc*k,a.y+Math.sin(ang)*24*k);e.tx=c[0];e.ty=c[1];e.speed=2.2;e.bouncy=true;e.restPose='sit';return;}
  if(age<5){e.tx=slot[0];e.ty=slot[1];e.restPose='lie';e.wob=true;return;}
  if(now<e.until){if(e.beh==='chase'){const o=pupEnt(e.chase);if(o){e.tx=o.x+(o.x>e.x?-18:18);e.ty=o.y;}e.speed*=1.3;e.bouncy=true;}return;}
  const R=age<10?80:230,r=Math.random();
  if(r<.28){e.beh='nest';e.tx=slot[0];e.ty=slot[1];e.restPose='sleep';e.until=now+rr(5000,9000);}
  else if(r<.62){e.beh='wander';const c=clampFloor(SPOTS.nest.x+rr(-R,R),SPOTS.nest.y+rr(-R*.5,R*.3));e.tx=c[0];e.ty=c[1];e.restPose='sit';e.until=now+rr(2500,5000);}
  else if(r<.85&&n>1){e.beh='chase';e.chase=(e.i+1+Math.floor(Math.random()*(n-1)))%n;e.restPose='sit';e.until=now+rr(2000,3500);}
  else{e.beh='sit';e.tx=e.x;e.ty=e.y;e.restPose='sit';e.until=now+rr(1500,3000);}
}
function houseBrain(e,now){
  const age=entAge(e);e.wob=false;e.bouncy=false;e.speed=age<30?1.3:1;
  if(bedtime){if(e.beh!=='bed'){e.beh='bed';const k=roomK(),c=clampFloor(SPOTS.bed.x+(e.i-1)*80*k,SPOTS.bed.y+44*k);e.tx=c[0];e.ty=c[1];}e.restPose='sleep';return;}
  if(now<e.until){if(e.beh==='greet'){const k=roomK(),c=clampFloor(anim.x+(e.i%2?60:-60)*k,anim.y+8*k);e.tx=c[0];e.ty=c[1];}if(e.beh==='zoom'){e.speed=2.4;e.bouncy=true;}if(e.beh==='play'&&Math.hypot(e.tx-e.x,e.ty-e.y)<2){e.bouncy=true;const c=clampFloor(DOGSPOT.toybox.x+rr(-90,30),DOGSPOT.toybox.y+rr(-20,30));e.tx=c[0];e.ty=c[1];}return;}
  const r=Math.random();
  if(r<.3){e.beh='wander';const p=randomFloor();e.tx=p[0];e.ty=p[1];e.restPose='sit';e.until=now+rr(3000,6000);}
  else if(r<.5){e.beh='nap';const p=randomFloor();e.tx=p[0];e.ty=p[1];e.restPose='sleep';e.until=now+rr(7000,14000);}
  else if(r<.56){e.beh='drink';e.tx=DOGSPOT.drink.x-30*roomK();e.ty=DOGSPOT.drink.y+14*roomK();e.restPose='sit';e.until=now+rr(3000,5000);}
  else if(r<.64){e.beh='eat';e.tx=DOGSPOT.eat.x-30*roomK();e.ty=DOGSPOT.eat.y+14*roomK();e.restPose='sit';e.until=now+rr(3000,5000);}
  else if(r<.72){e.beh='play';e.tx=DOGSPOT.toybox.x-20*roomK();e.ty=DOGSPOT.toybox.y+10*roomK();e.restPose='sit';e.until=now+rr(3000,5000);}
  else if(r<.8){e.beh='greet';e.restPose='sit';e.until=now+rr(3000,5000);}
  else if(r<.9&&age<60){e.beh='zoom';const p=randomFloor();e.tx=p[0];e.ty=p[1];e.restPose='sit';e.until=now+rr(1500,2500);}
  else{e.beh='lie';e.tx=e.x;e.ty=e.y;e.restPose='lie';e.until=now+rr(4000,8000);}
}
function crowdTick(now,dt){
  if(!crowd.length)return;
  const s=state,n=s.litter?s.litter.kittens.length:0;
  crowd.forEach(e=>{
    if(e.kind==='pup'&&!s.litter)return;
    if(!reducedMotion){
      if(!entCmd(e,now,dt)){e.trick=null;
      if(e.kind==='pup')pupBrain(e,now,n);else houseBrain(e,now);
      e.pose=moveEnt(e,dt)?e.restPose:'walk';}
    }
    const el=document.getElementById('ex_'+e.key);if(!el)return;
    const sc=entScale(e);
    el.setAttribute('transform','translate('+e.x.toFixed(1)+' '+(e.y-40*sc-e.hop).toFixed(1)+') scale('+(sc*e.dir).toFixed(3)+' '+sc.toFixed(3)+')');
    el.setAttribute('data-y',e.y.toFixed(1));
    const mood=e.pose==='sleep'?'sleep':'happy',leg=Math.floor(e.leg)%4;
    const rk=e.pose+'|'+leg+'|'+(e.wob?1:0)+'|'+lookKey(e.ref);
    if(rk!==e.rk){e.rk=rk;const inner=dogSVG(e.ref.fur,mood,{pose:e.pose,leg:leg,look:e.ref.look});el.innerHTML=e.wob?'<g class="kit" style="animation-delay:'+(e.i*.37)+'s">'+inner+'</g>':inner;}
  });
}

let lastTick=0;
function tick(now){
  requestAnimationFrame(tick);
  if(!state)return;
  /* a puppy view may be active during an outing: the room always runs on the real game */
  const saved=state;if(state.__real)state=state.__real;
  try{if(walk3)walkFrame(now);else tickInner(now);}catch(err){if(!tick.err){tick.err=1;console.error(err);}}finally{state=saved;}
}
function tickInner(now){
  if(state.phase!=='home')return;
  const g=document.getElementById('dogG');if(!g&&!G3.on)return;
  const dt=Math.min(.05,(now-lastTick)/1000)||0;lastTick=now;
  const a=anim;
  const ballEl=document.getElementById('ball');
  if(a.ball){const b=a.ball;
    if(b.t<1){b.t=Math.min(1,b.t+dt/(b.dur||1.4));const e=b.arc?b.t:1-Math.pow(1-b.t,3);b.x=b.from.x+(b.to.x-b.from.x)*e;b.y=b.from.y+(b.to.y-b.from.y)*e;b.by=b.arc?4*(b.h||0)*b.t*(1-b.t):0;if(b.t>=1&&b.arc){b.arc=false;SFX.land();}}
    if(ballEl){ballEl.style.display='';ballEl.setAttribute('transform','translate('+b.x.toFixed(1)+' '+(b.y-10-(b.by||0)).toFixed(1)+') scale('+depthF(b.y).toFixed(3)+') rotate('+(b.x*4).toFixed(0)+')');}}
  else if(ballEl)ballEl.style.display='none';
  if(reducedMotion){a.pose='sit';a.hop=0;a.rot=0;a.queue=[];a.step=null;}
  else{
    if(!a.step){if(a.queue.length){a.step=a.queue.shift();beginStep(a.step,now);}else if(bedtime){bedtime=false;veil(false);}else if(now>=a.idleAt)enqueue(randomSteps());}
    if(a.step)runStep(a.step,now,dt);
  }
  propTick(dt);
  if(g){g.setAttribute('transform',dogTransform());
  g.style.visibility=(a.step&&a.step.hidden)?'hidden':'';
  const key=a.pose+'|'+(Math.floor(a.leg)%4)+'|'+moodOf(state)+'|'+state.fur+'|'+(!!state.pregnant)+'|'+lookKey(state);
  if(key!==a.key){a.key=key;g.innerHTML=dogInner();}}
  crowdTick(now,dt);
  if(G3.on)render3D(now);else{sortFloor();tagTick();}
}
/* Small name tags above every dog in the room. */
function tagTick(){
  const layer=document.getElementById('tags');if(!layer)return;
  const s=state,list=[['main',s.name,anim.x,dogTop()-anim.hop,!(anim.step&&anim.step.hidden)]];
  crowd.forEach(e=>{if(e.kind==='pup'&&!s.litter)return;list.push([e.key,e.ref.name||'',e.x,e.y-80*entScale(e)-e.hop,true]);});
  const keep={},placed=[],NS='http://www.w3.org/2000/svg';
  /* lowest heads first; a tag that would touch one already placed moves up a row, with a thin line to its dog */
  list.sort((a,b)=>b[3]-a[3]);
  list.forEach(t=>{const id='tag_'+t[0],lid='tagl_'+t[0];keep[id]=1;keep[lid]=1;let el=document.getElementById(id),ln=document.getElementById(lid);
    if(!ln){ln=document.createElementNS(NS,'line');ln.id=lid;ln.setAttribute('class','ntagl');layer.appendChild(ln);}
    if(!el){el=document.createElementNS(NS,'text');el.id=id;el.setAttribute('class','ntag');el.setAttribute('text-anchor','middle');layer.appendChild(el);}
    if(el.textContent!==t[1])el.textContent=t[1];
    const show=t[4]&&t[1],w=t[1].length*6.4+10,y0=t[3]-5;let y=y0;
    if(show){let moved=true;while(moved){moved=false;for(const q of placed){if(Math.abs(q.x-t[2])<(q.w+w)/2&&Math.abs(q.y-y)<11){y=q.y-11;moved=true;}}}placed.push({x:t[2],y:y,w:w});}
    el.setAttribute('x',t[2].toFixed(1));el.setAttribute('y',y.toFixed(1));el.style.display=show?'':'none';
    const far=show&&y0-y>4;ln.style.display=far?'':'none';
    if(far){ln.setAttribute('x1',t[2].toFixed(1));ln.setAttribute('x2',t[2].toFixed(1));ln.setAttribute('y1',(y+2).toFixed(1));ln.setAttribute('y2',(y0+3).toFixed(1));}});
  Array.prototype.slice.call(layer.children).forEach(el=>{if(!keep[el.id])el.remove();});
}

