'use strict';
/* Goals, surprises and arranging the room. */
/* ---------- goals: a to-do list from easy to hard, some over several days ---------- */
function bump(k,n){const c=state.counts=state.counts||{};c[k]=(c[k]||0)+(n||1);}
function cnt(k){return (state.counts&&state.counts[k])||0;}
const MISSIONS=[
  {id:'feed1',t:'Fill a food bowl or give a bottle',goal:1,p:s=>cnt('feed'),r:{coins:10}},
  {id:'water3',t:'Give fresh water 3 times',goal:3,p:s=>cnt('water'),r:{coins:10}},
  {id:'scoop3',t:'Scoop the litter house 3 times',goal:3,p:s=>cnt('litterbox'),r:{treats:3}},
  {id:'trick5',t:'Ask for 5 tricks',goal:5,p:s=>cnt('tricks'),r:{coins:15}},
  {id:'dress1',t:'Dress up a cat in the wardrobe',goal:1,p:s=>cnt('dress'),r:{coins:15}},
  {id:'arrange',t:'Move a piece of furniture',goal:1,p:s=>cnt('moved'),r:{coins:10}},
  {id:'pantry20',t:'Stock 20 meals in the kitchen',goal:20,p:s=>s.pantry||0,r:{coins:20}},
  {id:'walk3',t:'Go for 3 walks',goal:3,p:s=>cnt('walk'),r:{coins:25}},
  {id:'event3',t:'Help out with 3 surprises',goal:3,p:s=>cnt('events'),r:{coins:30}},
  {id:'vax',t:'Get your cat vaccinated',goal:1,p:s=>s.vaccinated?1:0,r:{coins:20}},
  {id:'catch10',t:'10 catches with the ball on a string',goal:10,p:s=>s.catches||0,r:{toy:1}},
  {id:'friends20',t:'Reach 20 friendship with the neighbours',goal:20,p:s=>s.friends||0,r:{coins:30}},
  {id:'needs3',t:'Keep food, water, fun and clean above 50 for 3 days in a row',goal:3,p:s=>cnt('bestStreak'),r:{coins:40}},
  {id:'bigger',t:'Make the room bigger',goal:1,p:s=>s.roomSize||0,r:{treats:5}},
  {id:'litter',t:'Raise a litter to 3 months',goal:1,p:s=>cnt('raised'),r:{coins:60}},
  {id:'day30',t:'Reach day 30 together',goal:30,p:s=>s.day,r:{coins:50}}
];
function rewardText(r){return r.coins?r.coins+' coins':r.treats?r.treats+' treats':'a new toy';}
function checkMissions(){
  const s=state;if(!s||s.phase!=='home')return false;s.missions=s.missions||{};let any=false;
  MISSIONS.forEach(m=>{if(s.missions[m.id])return;if(m.p(s)<m.goal)return;
    s.missions[m.id]=s.day;any=true;const r=m.r;
    if(r.coins)s.money+=r.coins;if(r.treats)s.inv.treats+=r.treats;
    let rt=rewardText(r);if(r.toy){const left=TOY_KEYS.filter(k=>s.toys.indexOf(k)<0);if(left.length){const id=rnd(left);s.toys.push(id);rt='a '+TOYS[id].name.toLowerCase();}else{s.money+=20;rt='20 coins';}}
    log('Goal done: '+m.t.toLowerCase()+'. Reward: '+rt+'.','good');toast('🎯 Goal done! '+rt);SFX.sparkle();});
  return any;
}
let goalsOpen=null;
function renderGoals(){
  const s=state,box=$('#hudGoals');if(!box)return;s.missions=s.missions||{};
  if(goalsOpen===null)goalsOpen=window.innerWidth>640;
  const done=MISSIONS.filter(m=>s.missions[m.id]).length,next=MISSIONS.filter(m=>!s.missions[m.id]).slice(0,5);
  let h='<button class="ghead" data-goal="toggle" aria-expanded="'+goalsOpen+'">🎯 Goals <b>'+done+'/'+MISSIONS.length+'</b><span>'+(goalsOpen?'▴':'▾')+'</span></button>';
  if(goalsOpen)h+='<ol>'+next.map(m=>{const p=Math.min(m.goal,m.p(s));return '<li><span>'+esc(m.t)+'</span><small>'+(m.goal>1?p+'/'+m.goal+' · ':'')+rewardText(m.r)+'</small></li>';}).join('')+(next.length?'':'<li><span>Every goal is done. Well played!</span></li>')+'</ol>';
  box.innerHTML=h;
}
$('#hudGoals').addEventListener('click',e=>{if(e.target.closest('[data-goal]')){goalsOpen=!goalsOpen;renderGoals();SFX.pop();}});

/* ---------- surprises: something happens, and there is a clear way to help ---------- */
const EVENTS3={
  storm:{icon:'⛈️',title:'A thunderstorm',text:w=>'Thunder rattles the window and '+w+' is scared. A cuddle will calm them.',btn:'Cuddle and calm',cost:1},
  stuck:{icon:'🧗',title:'Stuck up high',text:w=>w+' climbed the wardrobe and cannot get down. Tap the kitten to lift them down.',btn:'Lift them down',cost:0},
  cold:{icon:'🤧',title:'A little cold',text:w=>w+' is sneezing. A warm blanket and some rest will help.',btn:'Warm blanket',cost:1},
  fleas:{icon:'🪲',title:'Fleas!',text:w=>'Everyone is scratching. A flea comb for every cat will sort it out.',btn:'Comb everyone',cost:1},
  mouse:{icon:'🐭',title:'A mouse in the house',text:w=>'A mouse is running about! Tap it and '+w+' will chase it out of the door.',btn:'Chase it out',cost:0},
  parcel:{icon:'📦',title:'A parcel by the door',text:w=>'Someone left a parcel by the door. Tap it to see what is inside.',btn:'Open it',cost:0}
};
function evWho(){const e=state.event;if(!e)return null;if(e.who>=0){const k=state.litter&&state.litter.kittens[e.who];return k?k.name:state.name;}return state.name;}
function maybeEvent(){
  const s=state;if(s.event||!chance(.45))return;
  const L=s.litter,old=L?L.kittens.filter((k,i)=>s.day-L.born>=DAYS_PER_MONTH).length:0;
  const pool=['storm','cold','fleas','mouse','parcel','mouse','parcel'];if(old)pool.push('stuck','stuck');
  const kind=rnd(pool);let who=-1;
  if(L&&L.kittens.length&&(kind==='stuck'||((kind==='storm'||kind==='cold')&&chance(.5))))who=Math.floor(Math.random()*L.kittens.length);
  s.event={kind:kind,who:who,day:s.day};
  log(EVENTS3[kind].title+': '+EVENTS3[kind].text(evWho()),'story');
}
function eventTarget(){const e=state.event;return e&&e.who>=0&&mom.kits&&mom.kits[e.who]?mom.kits[e.who]:mom;}
function resolveEvent(){
  const s=state,e=s.event;if(!e||s.phase!=='home')return;const E=EVENTS3[e.kind],w=evWho();
  if(s.ap<E.cost){toast('Not enough energy left today. Tap the bed to sleep.');return;}
  s.ap-=E.cost;const tgt=eventTarget(),k=e.who>=0&&s.litter?s.litter.kittens[e.who]:null;
  switch(e.kind){
    case 'storm':if(k){k.st.bond=clamp(k.st.bond+6);k.st.fun=clamp(k.st.fun+5);cueKit(e.who,'cuddle');}else{s.stats.bond=clamp(s.stats.bond+5);s.stats.fun=clamp(s.stats.fun+5);cueFor('cuddle');}
      log('You hold '+w+' close while the storm rolls past. The purring gets louder than the thunder.','good');break;
    case 'stuck':if(k){k.st.bond=clamp(k.st.bond+6);}const kk=mom.kits[e.who];if(kk){const p=clampFloor(SPOTS.wardrobe.x+30,SPOTS.wardrobe.y+30);kk.perch=false;withActor(kk,()=>enqueue([{t:'jump',x:p[0],y:p[1],h:30,ms:600},{t:'wait',ms:900,on:()=>spawnFx('heart',p[0],p[1]-40,4)}],{interrupt:true}));}
      log('You lift '+w+' down from the wardrobe. A tiny, proud mew, as if it was the plan all along.','good');break;
    case 'cold':if(k)s.litter.health=clamp(s.litter.health+8);else s.health=clamp(s.health+8);SFX.purr(2000);withActor(tgt,()=>enqueue([{t:'walk',x:CATSPOT.bed.x,y:CATSPOT.bed.y},{t:'wait',ms:4000,pose:'sleep',on:()=>spawnFx('heart',CATSPOT.bed.x,CATSPOT.bed.y-40,3)}],{interrupt:true}));
      log(w+' is tucked into a warm blanket with a little water nearby. The sneezes fade by evening.','good');break;
    case 'fleas':s.stats.clean=clamp(s.stats.clean+15);if(s.litter)s.litter.kittens.forEach(q=>{q.st.clean=clamp(q.st.clean+15);});cueFor('brush');
      log('Flea comb for everyone, one cat at a time. Not a single flea left.','good');break;
    case 'mouse':{const m=R3.evMouse;const tx=m?m.userData.x:SPOTS.door.x,ty=m?m.userData.y:SPOTS.door.y;const a=selA||mom;
      if(m)m.userData.flee=true;withActor(a,()=>enqueue([{t:'walk',x:tx,y:ty,speed:2.6,on:()=>SFX.patter()},{t:'walk',x:CATSPOT.door.x,y:CATSPOT.door.y,speed:2.6},{t:'wait',ms:1200,on:()=>{vox();spawnFx('spark',CATSPOT.door.x,CATSPOT.door.y-40,4);}}],{interrupt:true}));
      s.stats.fun=clamp(s.stats.fun+10);log(nameOf(a)+' chases the mouse all the way out of the front door, then sits there looking pleased with the whole house.','good');break;}
    case 'parcel':{const g=rnd(['treats','toy','coins','milk']);let t;
      if(g==='toy'){const left=TOY_KEYS.filter(q=>s.toys.indexOf(q)<0);if(left.length){const id=rnd(left);s.toys.push(id);t='a '+TOYS[id].name.toLowerCase();}else{s.money+=15;t='15 coins';}}
      else if(g==='treats'){s.inv.treats+=3;t='three treats';}else if(g==='milk'){s.inv.milk+=2;t='two cartons of kitten milk';}else{s.money+=15;t='15 coins';}
      SFX.sparkle();spawnFx('spark',SPOTS.door.x,SPOTS.door.y,5);log('The parcel is from Mrs. Okafor upstairs: '+t+'. The cats claim the box.','good');toast('📦 Inside: '+t+'!');break;}
  }
  s.event=null;bump('events');R3.key='';render();save();
}
/* Help that was never given just fades at night, with a small, gentle cost. */
function eventNight(){
  const s=state,e=s.event;if(!e)return;const k=e.who>=0&&s.litter?s.litter.kittens[e.who]:null;
  if(e.kind==='storm'){if(k)k.st.fun=clamp(k.st.fun-5);else s.stats.fun=clamp(s.stats.fun-5);}
  if(e.kind==='cold'){if(k)s.litter.health=clamp(s.litter.health-3);else s.health=clamp(s.health-3);}
  if(e.kind==='fleas')s.stats.clean=clamp(s.stats.clean-8);
  if(e.kind==='stuck'&&k)k.st.bond=clamp(k.st.bond-2);
  if(e.kind==='parcel')s.inv.treats+=1;
  s.event=null;
}
function renderEvent(){
  const b=$('#eventBanner'),e=state.event;if(!b)return;
  if(!e||!EVENTS3[e.kind]){b.innerHTML='';b.classList.remove('on');return;}
  const E=EVENTS3[e.kind];
  b.innerHTML='<i>'+E.icon+'</i><div><b>'+E.title+'</b><span>'+esc(E.text(evWho()))+'</span></div><button class="btn primary" data-ev="go">'+E.btn+(E.cost?' · '+E.cost+' ⚡':'')+'</button>';
  b.classList.add('on');
}
$('#eventBanner').addEventListener('click',e=>{if(e.target.closest('[data-ev]'))resolveEvent();});
/* 3D side of the surprises */
function eventFrame(now,dt){
  const e=state.event,R=R3;
  if(e&&e.kind==='mouse'){
    if(!R.evMouse){const m=toyModel('mouse');m.scale.setScalar(.75);m.userData.item='ev:mouse';const p=fp(FL*.6,FL*.5);m.userData.x=p.x;m.userData.y=p.y;R.sc.add(m);R.evMouse=m;}
    const m=R.evMouse,u=m.userData;
    if(!u.tx||Math.hypot(u.tx-u.x,u.ty-u.y)<4){const q=u.flee?[SPOTS.door.x,SPOTS.door.y]:randomFloor();u.tx=q[0];u.ty=q[1];}
    const dx=u.tx-u.x,dy=u.ty-u.y,d=Math.hypot(dx,dy)||1,sp=(u.flee?220:120)*dt;u.x+=dx/d*Math.min(sp,d);u.y+=dy/d*Math.min(sp,d);
    const p=WX(u.x,u.y,0),q=m.position.clone();m.position.copy(p);if(q.distanceTo(p)>1e-4)m.rotation.y=Math.atan2(-(p.z-q.z),p.x-q.x);
    m.position.y=Math.abs(Math.sin(now/60))*.02;
  }else if(R.evMouse){const m=R.evMouse,u=m.userData;if(u.flee&&Math.hypot(SPOTS.door.x-u.x,SPOTS.door.y-u.y)>6){u.tx=SPOTS.door.x;u.ty=SPOTS.door.y;const dx=u.tx-u.x,dy=u.ty-u.y,d=Math.hypot(dx,dy)||1;u.x+=dx/d*Math.min(240*dt,d);u.y+=dy/d*Math.min(240*dt,d);m.position.copy(WX(u.x,u.y,0));}else{R.sc.remove(m);dispose(m);R.evMouse=null;}}
  if(e&&e.kind==='storm'){if(!R.flashAt||now>R.flashAt){R.flashAt=now+rr(4000,9000);R.flash=now;if(!sleeping)SFX.whoosh();}
    const f=now-R.flash;R.hemi.intensity=(R.baseHemi||.6)+(f<160?1.2:f<260?0:f<360?.8:0);}
  else if(R.baseHemi!==undefined)R.hemi.intensity=R.baseHemi;
  if(e&&(e.kind==='cold'||e.kind==='fleas'||e.kind==='stuck')){if(!R.evFx||now>R.evFx){R.evFx=now+(e.kind==='fleas'?2500:6000);const a=eventTarget();
    if(e.kind==='cold'){spawnFx('sneeze',a.x,a.y-70*actorScale(a),1);}else if(e.kind==='fleas'){[mom].concat(mom.kits||[]).forEach(q=>spawnFx('flea',q.x,q.y-40*actorScale(q),2));}else{SFX.mew();spawnFx('note',a.x,a.y-150,2);}}}
}

/* ---------- arranging the room and making it bigger ---------- */
let editSel=null;
function setRoomEdit(on){
  roomEdit=!!on;editSel=null;closeRing();closeBubble();pend=null;setHint('');
  if(R3.editRing)R3.editRing.visible=false;render();
}
function renderEditBar(){
  const b=$('#editBar');if(!b)return;if(!roomEdit){b.classList.remove('on');b.innerHTML='';return;}
  const s=state,nx=ROOM_SIZES[(s.roomSize||0)+1];
  b.innerHTML='<b>'+(editSel?'Moving: '+esc(editSel.indexOf('toy:')===0?TOYS[editSel.slice(4)].name:ITEM_NAMES[editSel])+'. Tap the floor to put it there.':'Arrange the room: tap a piece of furniture or a toy to pick it up.')+'</b><div class="row">'
    +(editSel?'<button class="btn" data-ed="turn">↻ Turn</button>':'')
    +(nx?'<button class="btn" data-ed="grow"'+(s.money<nx.price?' disabled':'')+'>Make it bigger: '+nx.name+', '+nx.price+' coins</button>':'<span class="stagenote">The room is as big as it gets.</span>')
    +'<button class="btn" data-ed="reset">Default places</button><button class="btn primary" data-ed="done">Done</button></div>';
  b.classList.add('on');
}
function editMark(){
  if(!R3.ok)return;if(!R3.editRing){const m=new T3.Mesh(new T3.RingGeometry(.42,.5,40),new T3.MeshBasicMaterial({color:'#8ccba0',transparent:true,opacity:.9,side:T3.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.raycast=()=>{};R3.sc.add(m);R3.editRing=m;}
  const g=editSel&&(editSel.indexOf('toy:')===0?R3.toys[editSel.slice(4)]:R3.items[editSel]);
  R3.editRing.visible=!!g;if(g)R3.editRing.position.set(g.position.x,.02,g.position.z);
}
function editPointer(e){
  const hit=pick(e);if(!hit)return;
  if(hit.item&&(MOVABLE.indexOf(hit.item)>-1||hit.item.indexOf('toy:')===0)&&hit.item!==editSel){editSel=hit.item;SFX.pop();renderEditBar();editMark();return;}
  const pt=hit.floor||hit.point;if(!editSel||!pt)return;
  const L=layOf(editSel),U=clamp(Math.round(pt.x*S3),30,FL-24),V=clamp(Math.round(pt.z*S3),30,FL-24);
  state.layout=state.layout||{};state.layout[editSel]=[U,V,L[2]||0];bump('moved');SFX.land();
  R3.key='';save();render();editMark();
}
$('#editBar').addEventListener('click',e=>{
  const b=e.target.closest('[data-ed]');if(!b||b.disabled)return;const k=b.getAttribute('data-ed'),s=state;
  if(k==='done'){setRoomEdit(false);SFX.chirp();return;}
  if(k==='turn'&&editSel){const L=layOf(editSel);s.layout=s.layout||{};s.layout[editSel]=[L[0],L[1],((L[2]||0)+1)%4];bump('moved');SFX.swish();}
  if(k==='reset'){s.layout={};editSel=null;SFX.swish();}
  if(k==='grow'){const nx=ROOM_SIZES[(s.roomSize||0)+1];if(!nx||s.money<nx.price)return;s.money-=nx.price;s.roomSize=(s.roomSize||0)+1;log('Builders knock through a wall. The room is now a '+nx.name.toLowerCase()+'. '+s.name+' inspects every new corner.','story');SFX.sparkle();}
  R3.key='';save();render();editMark();
});

