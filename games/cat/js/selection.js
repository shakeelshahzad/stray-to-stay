'use strict';
/* Choosing an animal, the action ring and the speech-bubble menus. */
/* ---------- choosing an animal, and the action ring around it ---------- */
let selA=null,ringFor=null,ringTab='tricks',pend=null,subj=null;
/* Outings, games and the vet read the animal through this view: the mother's own state, or a kitten dressed up to look like it. */
function subjKit(){return subj?petRec(subj):null;}
function subView(){
  const s=state,k=subjKit();if(!k)return s;const isH=subj.hid!==undefined,L=s.litter;if(isH)fixHH(k,subj.hid);else fixKitten(k,subj.kid);const d=s.day-(isH?k.born:L.born);
  const st=new Proxy(k.st,{get:(t,p)=>p in t?t[p]:s.stats[p],set:(t,p,v)=>{t[p]=v;return true;}});
  const map={name:()=>k.name,fur:()=>k.fur,look:()=>k.look,stats:()=>st,health:()=>isH?k.st.health:L.health,day:()=>d-4,sick:()=>!!k.sick,vaccinated:()=>!!k.vaccinated,spayed:()=>!!k.spayed,pregnant:()=>null,litter:()=>null,sex:()=>k.sex,bornDay:()=>null,lifespan:()=>k.lifespan};
  return new Proxy(s,{get:(t,p)=>map[p]?map[p]():t[p],set:(t,p,v)=>{if(p==='health'){if(isH)k.st.health=clamp(v);else L.health=clamp(v);}else if(p==='sick'||p==='vaccinated'||p==='spayed')k[p]=v;else if(map[p])k[p]=v;else t[p]=v;return true;}});
}
function withActor(a,fn){const p=anim;anim=a;try{return fn();}finally{anim=p;}}
function vox(){if(anim&&anim.kid>=0&&(anim.hid===undefined||anim.sc<.9))SFX.mew();else SFX.voice();}
function nameOf(a){const k=petRec(a);return k?k.name:state.name;}
function selectActor(a){if(selA!==a){selA=a;if(pend){pend=null;setHint('');}}if(a&&a!==mom&&state&&!(state.hints&&state.hints.kit)){state.hints=state.hints||{};state.hints.kit=1;coach('');save();}const P=$('#hudStatus');if(P)P.querySelectorAll('[data-pet]').forEach(b=>b.classList.toggle('on',b.getAttribute('data-pet')===actorId(a)));}
function setHint(t){const h=$('#hint');if(!h)return;h.classList.remove('coach');h.textContent=t||(coachText||'');h.classList.toggle('coach',!t&&!!coachText);h.classList.toggle('on',!!(t||coachText));}
let coachText='';
function coach(t){coachText=t||'';if(!pend)setHint('');}
function aheadOf(a,d){const e=R3.cats[actorId(a)];const yaw=e?e.c.yaw:-Math.PI/4;const p=toUV(a.x,a.y);const q=fp(p.U+Math.cos(yaw)*d,p.V-Math.sin(yaw)*d);return clampFloor(q.x,q.y);}
const TRICKS=[['come','🫴','Come'],['run','💨','Run'],['jump','⤴️','Jump'],['sit','😌','Sit and purr'],['pounce','🐾','Pounce'],['roll','🌀','Roll over'],['stretch','🙆','Stretch'],['tail','🔄','Chase tail'],['meow','💬','Meow'],['ball','🔴','Throw ball']];
function ringItems(a,tab){
  const s=state,ap=s.ap;
  if(tab==='tricks')return TRICKS.map(t=>[t[0],t[1],t[2],'',true]);
  if(tab==='out'){const young=a!==mom&&a.hid===undefined&&s.litter&&s.day-s.litter.born<DAYS_PER_MONTH;return [['string','🧶','Ball on a string','1 energy',ap>=1],['laser','🔦','Chase the light','1 energy',ap>=1],['walk','🌳','Go for a walk','1 energy',ap>=1],['neighbours','🏡','Visit neighbours','1 energy',ap>=1],['bath','🛁','Bath',young?'from 1 month':'1 energy',ap>=1&&!young],['vet','🩺','Visit the vet','opens the clinic',true],['dress','🎀','Wardrobe','free',true]];}
  if(a===mom){const st=stageOf(s);return [['pet','✋','Pet','free',true],['feed',st==='baby'?'🍼':'🍗',st==='baby'?'Bottle':'Feed',st==='baby'?s.inv.milk+' milk':s.pantry+' meals',ap>=1&&(st==='baby'?s.inv.milk>0:s.pantry>0)],['water','💧','Water','1 energy',ap>=1],['cuddle','🤗','Cuddle','1 energy',ap>=1],['brush','🪥','Brush','1 energy',ap>=1],['treat','🍬','Treat',s.inv.treats+' left',s.inv.treats>0],['feather','🪶','Feather',s.inv.toys>0?'1 energy':'buy one',s.inv.toys>0&&ap>=1]];}
  if(a.hid!==undefined)return [['pet','✋','Pet','free',true],['feed','🍗','Feed',s.pantry+' meals',ap>=1&&s.pantry>0],['water','💧','Water','free',true],['play','🪶','Play','1 energy',ap>=1],['cuddle','🤗','Cuddle','1 energy',ap>=1],['brush','🪥','Brush','1 energy',ap>=1],['treat','🍬','Treat',s.inv.treats+' left',s.inv.treats>0],['sell','💌','New family',hhPrice(petRec(a))+' coins',true]];
  const L=s.litter,d=s.day-L.born,milk=kitFeedsOnMilk();
  return [['pet','✋','Pet','free',true],['feed',milk?'🍼':'🍗',milk?'Milk':'Food',milk?s.inv.milk+' milk':s.pantry+' meals',ap>=1&&(milk?s.inv.milk>0:s.pantry>0)],['water','💧','Water','free',true],['play','🪶','Play','1 energy',ap>=1],['cuddle','🤗','Cuddle','1 energy',ap>=1],['brush','🪥','Brush','1 energy',ap>=1],['treat','🍬','Treat',d<DAYS_PER_MONTH?'from 1 month':s.inv.treats+' left',s.inv.treats>0&&d>=DAYS_PER_MONTH],['all','🧺','Hold all','1 energy',ap>=1&&d>=2]];
}
function openRing(a){
  ringFor=a;closeBubble();const r=$('#ring');
  const items=ringItems(a,ringTab),n=items.length,R=Math.max(n>6?108:92,n*11.5);
  let h='<div class="rcenter"><b>'+esc(nameOf(a))+'</b><div class="rtabs">'+[['tricks','Tricks'],['care','Care'],['out','Out']].map(t=>'<button data-tab="'+t[0]+'"'+(ringTab===t[0]?' class="on"':'')+'>'+t[1]+'</button>').join('')+'</div></div>';
  items.forEach((it,i)=>{const ang=-Math.PI/2+i*2*Math.PI/n;h+='<button class="rbtn" data-r="'+it[0]+'"'+(it[4]?'':' disabled')+' style="left:'+(Math.cos(ang)*R).toFixed(0)+'px;top:'+(Math.sin(ang)*R).toFixed(0)+'px" title="'+esc(it[2])+'"><i>'+it[1]+'</i><span>'+esc(it[2])+'</span>'+(it[3]?'<small>'+esc(it[3])+'</small>':'')+'</button>';});
  r.innerHTML=h;r.setAttribute('data-r',R);r.classList.add('open');placeRing();
  clearTimeout(openRing.t);openRing.t=setTimeout(closeRing,12000);
  if(a===mom)SFX.trill();else SFX.mew();
}
function closeRing(){ringFor=null;const r=$('#ring');if(r)r.classList.remove('open');}
function placeRing(){
  const r=$('#ring');if(!ringFor||!R3.ok)return;const R=+r.getAttribute('data-r')||100;
  const p=scr(WX(ringFor.x,ringFor.y,30*actorScale(ringFor)/.62));
  r.style.left=clamp(p.x,R+46,R3.w-R-46).toFixed(0)+'px';r.style.top=clamp(p.y,R+34,R3.h-R-34).toFixed(0)+'px';
}
function ringDo(a,id){
  closeRing();const s=state;
  if(ringTab==='tricks'){
    if(id==='run'||id==='jump'||id==='ball'){pend=id;setHint({run:'Tap the floor: where should '+nameOf(a)+' run?',jump:'Tap the floor: where should '+nameOf(a)+' jump to?',ball:'Tap the floor to throw the ball for '+nameOf(a)+'.'}[id]);SFX.chirp();return;}
    withActor(a,()=>trick(id));return;
  }
  if(ringTab==='out'){startOut(a,id);return;}
  if(a===mom){if(id==='pet')petCat();else act(id);return;}
  if(a.hid!==undefined){if(id==='sell')openSellHH(a.hid);else hhAct(a.hid,id);return;}
  if(id==='all')act('social');else kitAct(a.kid,id);
}
function trick(id){
  const a=anim,sc=catScale();bump('tricks');
  switch(id){
    case 'come':{const p=fp(FL-55,FL-50);enqueue([{t:'walk',x:p.x,y:p.y,speed:1.5},{t:'wait',ms:1600,face:'cam',on:()=>{vox();spawnFx('heart',p.x,catTop(),3);}}],{interrupt:true});break;}
    case 'sit':enqueue([{t:'wait',ms:4000,sy:.97,on:()=>{SFX.purr(4000);spawnFx('heart',a.x,catTop(),5);}}],{interrupt:true});break;
    case 'pounce':{const d=aheadOf(a,70*sc+30);enqueue([{t:'wait',ms:1000,pose:'pounce',on:()=>SFX.patter()},{t:'jump',x:d[0],y:d[1],h:40,ms:480,on:()=>SFX.pop()},{t:'wait',ms:800,pose:'pounce',on:()=>spawnFx('spark',d[0],d[1]-30,3)}],{interrupt:true});break;}
    case 'roll':enqueue([{t:'wait',ms:450,pose:'lie'},{t:'wait',ms:1900,pose:'roll',on:()=>SFX.purr(1700)},{t:'wait',ms:700,pose:'lie',on:()=>spawnFx('heart',a.x,catTop(),4)}],{interrupt:true});break;
    case 'stretch':enqueue([{t:'wait',ms:1700,pose:'stretch',sx:1.08,on:()=>SFX.chirp()},{t:'wait',ms:500}],{interrupt:true});break;
    case 'tail':enqueue([{t:'wait',ms:1900,pose:'stand',spin:3,on:()=>SFX.patter()},{t:'wait',ms:700,on:()=>{spawnFx('spark',a.x,catTop(),3);vox();}}],{interrupt:true});break;
    case 'meow':enqueue([{t:'wait',ms:1400,face:'cam',on:()=>{vox();spawnFx('note',a.x,catTop(),3);}}],{interrupt:true});break;
  }
  playBonus();
}
function floorTap(x,y){
  const m=pend||'come';pend=null;setHint('');mode=m;if(m!=='come')bump('tricks');
  withActor(selA||mom,()=>sceneCommand(x,y));
}

/* ---------- things in the room open small speech-bubble menus ---------- */
let bubbleH={};
function openBubble(id,title,rows){
  closeRing();const b=$('#bubble');bubbleH={};
  b.innerHTML='<b>'+esc(title)+'</b>'+rows.map(r=>{bubbleH[r[0]]=r[4];return '<button data-b="'+r[0]+'"'+(r[3]?'':' disabled')+'>'+esc(r[1])+'<small>'+esc(r[2])+'</small></button>';}).join('');
  const g=id==='door'||id==='phone'?R3.room.children.find(c=>c.userData.item===id):R3.items[id];
  const v=new T3.Vector3();if(g)g.getWorldPosition(v);v.y+=id==='door'?1.3:id==='phone'?1.25:id==='lamp'?1.5:id==='wardrobe'?1.4:.7;
  const p=scr(v);b.style.left=clamp(p.x,130,R3.w-130).toFixed(0)+'px';b.style.top=Math.max(130,p.y).toFixed(0)+'px';b.classList.add('open');
  clearTimeout(openBubble.t);openBubble.t=setTimeout(closeBubble,9000);SFX.pop();
}
function closeBubble(){const b=$('#bubble');if(b)b.classList.remove('open');}
function sceneMenu(id){
  const a=selA||mom,n=nameOf(a),s=state;
  if(id==='door')openBubble(id,'The front door',[['walk','Take '+n+' for a walk','1 energy',s.ap>=1,()=>startOut(a,'walk')],['neighbours','Visit the neighbours with '+n,'1 energy',s.ap>=1,()=>startOut(a,'neighbours')]]);
  else if(id==='phone')openBubble(id,'Phone and calendar',[['vet','Call the vet for '+n,'check-up, vaccine, spay',true,()=>startOut(a,'vet')],['work','Work a shift','2 energy, +25 coins',s.ap>=2,()=>act('work')]]);
  else if(id==='lamp')openBubble(id,'The lamp',[['laser','Chase the light with '+n,'1 energy',s.ap>=1,()=>startOut(a,'laser')]]);
  else if(id==='basket')openBubble(id,'The toy basket',[['string','Ball on a string for '+n,'1 energy',s.ap>=1,()=>startOut(a,'string')]]);
}
$('#bubble').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b||b.disabled)return;const f=bubbleH[b.getAttribute('data-b')];closeBubble();if(f)f();});
$('#ring').addEventListener('click',e=>{
  const tb=e.target.closest('[data-tab]');if(tb){ringTab=tb.getAttribute('data-tab');if(ringFor)openRing(ringFor);return;}
  const b=e.target.closest('[data-r]');if(!b||b.disabled||!ringFor)return;ringDo(ringFor,b.getAttribute('data-r'));
});
function pick(e){
  const r=R3.rd.domElement.getBoundingClientRect();
  R3.ray.setFromCamera(new T3.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),R3.cam);
  const hits=R3.ray.intersectObjects(R3.sc.children,true);
  const tagOf=o=>{while(o){if(o.userData.actor)return {actor:o.userData.actor};if(o.userData.item)return {item:o.userData.item};if(o.userData.floor)return {floor:1};o=o.parent;}return null;};
  for(const h of hits){const t=tagOf(h.object);if(!t)continue;
    if(t.actor){if(t.actor[0]!=='k'){const kit=hits.find(q=>{const u=tagOf(q.object);return u&&u.actor&&u.actor[0]==='k';});if(kit)return {actor:tagOf(kit.object).actor};}return t;}
    if(t.item)return {item:t.item,point:h.point};if(t.floor)return {floor:h.point};}
  return null;
}
const touches=new Map();let pinch0=0;
$('#scene').addEventListener('wheel',e=>{e.preventDefault();if(!state||state.phase!=='home'||walk3)return;zoomAt(Math.exp(e.deltaY*(e.ctrlKey?.012:.0011)),e.clientX,e.clientY);},{passive:false});
$('#scene').addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){const [a,b]=[...touches.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);closeRing();closeBubble();}},true);
$('#scene').addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2&&pinch0>0&&!walk3){const [a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d>0){zoomAt(pinch0/d,(a.x+b.x)/2,(a.y+b.y)/2);pinch0=d;}}});
['pointerup','pointercancel','pointerleave'].forEach(n=>$('#scene').addEventListener(n,e=>{touches.delete(e.pointerId);if(touches.size<2)pinch0=0;}));
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault();},{passive:false});
['gesturestart','gesturechange','gestureend'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));
let hovT=0;
$('#scene').addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!R3.ok||!state||state.phase!=='home'||walk3)return;const now=performance.now();if(now-hovT<70)return;hovT=now;
  const hit=pick(e),id=hit&&hit.actor?hit.actor:null;R3.hov=id;$('#scene').classList.toggle('hovering',!!(hit&&(hit.actor||hit.item)));});
$('#scene').addEventListener('pointerleave',()=>{R3.hov=null;$('#scene').classList.remove('hovering');});
$('#scene').addEventListener('pointerdown',e=>{
  if(!state||state.phase!=='home'||sleeping||!R3.ok||$('#modal').classList.contains('open')||touches.size>1)return;
  if(walk3){walkTap(e);return;}
  if(roomEdit){editPointer(e);return;}
  const hit=pick(e);const prevRing=ringFor;closeRing();closeBubble();
  if(!hit)return;
  if(hit.actor){const a=actorById(hit.actor);if(!a)return;if(state.event&&state.event.kind==='stuck'&&a.kid===state.event.who){resolveEvent();return;}selectActor(a);if(prevRing!==a)openRing(a);return;}
  if(hit.item){itemTap(hit.item);return;}
  if(hit.floor){const q=fp(hit.floor.x*S3,hit.floor.z*S3);if(!onFloor(q.x,q.y))return;floorTap(q.x,q.y);}
});

let roomEdit=false;
function startOut(a,id){subj=a===mom?null:a;const run={string:'string',laser:'laser',walk:'walk',neighbours:'neighbours',vet:'vet',bath:'bath'}[id];if(id==='dress'){openWardrobe(a===mom?{kind:'cat'}:a.hid!==undefined?{kind:'hh',i:a.hid}:{kind:'kit',i:a.kid});return;}if(run)act(run);}

