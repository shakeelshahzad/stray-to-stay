'use strict';
/* Build mode, missions and random room events. */
/* ---------- build mode: move, rotate, make the room bigger ---------- */
function setBuild(on){G3.build=!!on;G3.bsel=null;closeRing();closeDogMenu();document.body.classList.toggle('building',G3.build);renderBuild();lastSceneKey='';render();}
function renderBuild(){
  const bb=$('#buildbar');if(!bb)return;if(!G3.build){bb.innerHTML='';bb.classList.remove('open');return;}
  const s=R(),rm=roomOf(s),cur=ROOM_SIZES[rm.size],nx=ROOM_SIZES[rm.size+1];
  bb.innerHTML='<div><b>Build mode</b> · '+(G3.bsel?'Moving the <b>'+MOVABLE[G3.bsel].toLowerCase()+'</b>: tap the floor where it should go.':'Tap a piece of furniture to pick it up.')+'</div>'
    +'<div class="brow">'+(G3.bsel?'<button class="btn small" data-b="rot">Rotate</button><button class="btn small" data-b="drop">Put down</button>':'')
    +'<span class="bsize">Room: <b>'+cur.name+'</b></span>'+(nx?'<button class="btn small" data-b="grow"'+(s.money<nx.price?' disabled':'')+'>Make bigger: '+nx.name+', '+nx.price+' coins</button>':'<span class="bsize">Biggest size</span>')
    +'<button class="btn small" data-b="reset">Reset layout</button><button class="btn primary small" data-b="done">Done</button></div>';
  bb.classList.add('open');
}
function buildPick(e){
  const r=G3.r.domElement.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  G3.ray.setFromCamera(v,G3.cam);const hits=G3.ray.intersectObjects(G3.root.children,true);
  for(const h of hits){let o=h.object;while(o&&!o.userData.item&&!o.userData.floor)o=o.parent;if(!o)continue;
    if(o.userData.item&&MOVABLE[o.userData.item]){G3.bsel=o.userData.item;SFX.pop();renderBuild();lastSceneKey='';render();return;}
    if(o.userData.item){toast('That one is built in. You can move the bed, bowls, toy box, lamp, nest and chew bone.');return;}
    if(o.userData.floor&&G3.bsel){const p=fromW(h.point.x,h.point.z),c=clampFloor(p[0],p[1]),uv=isoUV(c[0],c[1]);
      roomOf(R()).layout[G3.bsel]=[+uv[0].toFixed(3),+uv[1].toFixed(3)];SFX.land();if(typeof missionEvent==='function')missionEvent('move');save();lastSceneKey='';render();renderBuild();return;}
    return;}
}
function buildCmd(k){
  const s=R(),rm=roomOf(s);
  if(k==='done'){setBuild(false);return;}
  if(k==='drop'){G3.bsel=null;renderBuild();lastSceneKey='';render();return;}
  if(k==='rot'&&G3.bsel){rm.rot[G3.bsel]=((rm.rot[G3.bsel]||0)+Math.PI/4)%(Math.PI*2);save();lastSceneKey='';render();return;}
  if(k==='reset'){rm.layout={};rm.rot={};save();lastSceneKey='';render();renderBuild();return;}
  if(k==='grow'){const nx=ROOM_SIZES[rm.size+1];if(!nx||s.money<nx.price)return;s.money-=nx.price;const so=ROOM_SIZES[rm.size].s,f=so/nx.s;rm.size++;for(const k in rm.layout)rm.layout[k]=rm.layout[k].map(x=>+(x*f+(x>.5?1-f:0)).toFixed(3));
    log('Moving day. You and '+s.name+' move into a '+nx.name.toLowerCase()+'. She runs a lap of every room, twice.','good');SFX.jingle();
    if(typeof missionEvent==='function')missionEvent('room');save();lastSceneKey='';render();renderBuild();return;}
}

/* ---------- missions: easy to hard, some over several days ---------- */
const MISSIONS=[
  {id:'feed1',t:'First meal',d:'Feed a dog from the kitchen.',ev:'feed',n:1,rw:{coins:10}},
  {id:'trick3',t:'Clever dog',d:'Ask for 3 different tricks.',ev:'trickset',n:3,rw:{coins:15}},
  {id:'dress1',t:'Dress-up day',d:'Change an outfit in the wardrobe.',ev:'dress',n:1,rw:{treats:3}},
  {id:'toy3',t:'Playtime',d:'Play with toys 3 times.',ev:'toy',n:3,rw:{coins:15}},
  {id:'walk1',t:'Out and about',d:'Go for a walk.',ev:'walk',n:1,rw:{coins:15}},
  {id:'move1',t:'Interior designer',d:'Move furniture in build mode.',ev:'move',n:1,rw:{coins:10}},
  {id:'visit1',t:'Good neighbour',d:'Visit a neighbour\'s dog.',ev:'visit',n:1,rw:{coins:20}},
  {id:'events3',t:'Calm in a crisis',d:'Handle 3 surprises: storms, mud and the rest.',ev:'event',n:3,rw:{coins:30}},
  {id:'string3',t:'Sharp catcher',d:'Catch the ball 3 times in one string game.',ev:'string3',n:1,rw:{coins:25}},
  {id:'vax',t:'Protected',d:'Get a puppy vaccine at the vet.',ev:'vax',n:1,rw:{coins:20}},
  {id:'needs3',t:'Happy and healthy',d:'Keep all of her needs above 50 for 3 days in a row.',ev:'needsDay',n:3,streak:true,rw:{coins:40}},
  {id:'save300',t:'Nest egg',d:'Have 300 coins at once.',ev:'coins300',n:1,rw:{food:15}},
  {id:'room1',t:'Room to run',d:'Make the room bigger.',ev:'room',n:1,rw:{toy:1}},
  {id:'health5',t:'Picture of health',d:'Keep her health above 70 for 5 days in a row.',ev:'healthDay',n:5,streak:true,rw:{coins:60}},
  {id:'litter',t:'Raise a litter',d:'Raise a litter of puppies to 3 months.',ev:'litter',n:1,rw:{coins:100}}
];
function msOf(s){s=s.__real||s;if(!s.missions||typeof s.missions!=='object')s.missions={};const m=s.missions;if(!m.p)m.p={};if(!m.done)m.done={};if(!Array.isArray(m.tricks))m.tricks=[];if(m.open===undefined)m.open=false;return m;}
function rewardText(rw){return rw.coins?rw.coins+' coins':rw.treats?rw.treats+' treats':rw.food?rw.food+' meals of food':rw.toy?'a new toy':'';}
function missionEvent(ev,arg){
  const s=R(),m=msOf(s);let changed=false;
  if(ev==='trick'){if(m.tricks.indexOf(arg)<0){m.tricks.push(arg);ev='trickset';arg=m.tricks.length;}else return;}
  if(ev==='feed'||ev==='water'){}
  MISSIONS.forEach(x=>{if(m.done[x.id]||x.ev!==ev)return;
    if(x.ev==='trickset')m.p[x.id]=arg;
    else if(x.streak){m.p[x.id]=arg?(m.p[x.id]||0)+1:0;}
    else m.p[x.id]=(m.p[x.id]||0)+1;
    changed=true;
    if(m.p[x.id]>=x.n){m.done[x.id]=true;const rw=x.rw;
      if(rw.coins)s.money+=rw.coins;if(rw.treats)s.inv.treats+=rw.treats;if(rw.food)s.kitchen.food=Math.min(KITCHEN_CAP,s.kitchen.food+rw.food);
      if(rw.toy){const left=TOY_KEYS.filter(t=>!s.toys[t]);if(left.length)s.toys[rnd(left)]=true;else s.money+=25;}
      log('Mission done: '+x.t+'. Reward: '+rewardText(rw)+'.','good');toast('Mission done: '+x.t+' · '+rewardText(rw));SFX.jingle();}
  });
  if(changed){save();renderHUD();}
}
function renderMissions(){
  const el=$('#missions');if(!el)return;const s=R(),m=msOf(s);
  if((s.money||0)>=300&&!m.done.save300){setTimeout(()=>missionEvent('coins300'),0);}
  const done=MISSIONS.filter(x=>m.done[x.id]).length,next=MISSIONS.filter(x=>!m.done[x.id]).slice(0,5);
  el.innerHTML='<button class="mhead3" data-mt="1" aria-expanded="'+m.open+'">'+ic('list')+'Missions <b>'+done+'/'+MISSIONS.length+'</b><span class="chev">'+(m.open?'−':'+')+'</span></button>'
    +(m.open?'<ol>'+next.map(x=>'<li><b>'+esc(x.t)+'</b><span>'+esc(x.d)+'</span><em>'+(m.p[x.id]||0)+'/'+x.n+' · '+rewardText(x.rw)+'</em></li>').join('')+(next.length?'':'<li><b>All done!</b><span>Every mission is complete.</span></li>')+'</ol>':'');
}

/* ---------- random events: fun surprises with a clear way to respond ---------- */
const EVENTS3={
  storm:{t:'Thunderstorm',ok:s=>true,text:(s,n)=>'Thunder rolls over the roof and the window flashes white. '+n+' is shaking under the table.',
    a:[['Cuddle her on the sofa','1 energy · trust +8, fun +4',s=>s.ap>=1,s=>{s.ap--;s.stats.bond=clamp(s.stats.bond+8);s.stats.fun=clamp(s.stats.fun+4);return 'You wrap '+s.name+' in a blanket on the sofa. By the third rumble she is asleep on your feet.';}],
       ['Close the curtains, put on music','free · fun +3',()=>true,s=>{s.stats.fun=clamp(s.stats.fun+3);return 'Curtains shut, soft music on. '+s.name+' creeps out from under the table and lies by the speaker.';}]]},
  mud:{t:'Muddy paws',ok:s=>true,text:(s,n)=>n+' came in from the garden with four very muddy paws. There are prints all across the floor.',
    a:[['Wipe her paws and mop','1 energy · clean +20',s=>s.ap>=1,s=>{s.ap--;s.stats.clean=clamp(s.stats.clean+20);return 'Paws wiped, floor mopped. '+s.name+' supervises from the doormat.';}],
       ['Bath time!','1 energy · clean +35, fun +5',s=>s.ap>=1,s=>{s.ap--;s.stats.clean=clamp(s.stats.clean+35);s.stats.fun=clamp(s.stats.fun+5);SFX.pourWater();return 'Bath time. She shakes herself dry over you, the walls and the ceiling, then zooms round the room glowing.';}]]},
  squirrel:{t:'A squirrel at the window',ok:s=>stageOf(s)!=='baby',text:(s,n)=>'A squirrel is sitting on the windowsill, eating a nut and staring at '+n+'. She is beside herself.',
    a:[['Let her watch','free · fun +8',()=>true,s=>{s.stats.fun=clamp(s.stats.fun+8);return s.name+' watches the squirrel for twenty minutes, quivering, making a tiny sound like a kettle.';}],
       ['Distract her with fetch','free · fun +12',()=>true,s=>{s.stats.fun=clamp(s.stats.fun+12);setTimeout(()=>mainTrick('fetch'),300);return 'You throw the ball. Squirrel forgotten. Ball is life.';}]]},
  tummy:{t:'Tummy bug',ok:s=>stageOf(s)!=='baby',text:(s,n)=>n+' ate something in the garden and has a grumbly tummy. She is lying down, looking sorry for herself.',
    a:[['Plain rice from the kitchen','uses 1 meal · health +10',s=>s.kitchen.food>=1,s=>{s.kitchen.food--;s.health=clamp(s.health+10);return 'A bowl of plain rice and a quiet afternoon. By evening her tail is wagging again.';}],
       ['Call the vet','15 coins · health +20',s=>s.money>=15,s=>{s.money-=15;s.health=clamp(s.health+20);return 'Dr. Mensah talks you through it on the phone and drops off a little tub of medicine. 15 coins.';}]]},
  stuck:{t:'Puppy in trouble',ok:s=>!!s.litter&&s.day-s.litter.born>=5,text:(s,n)=>{const k=s.litter.kittens[s.event.pup||0];return (k?k.name:'A puppy')+' has squeezed behind the toy box and cannot get back out. Tiny, offended squeaks.';},
    a:[['Slide the toy box out','free · puppy trust +5',()=>true,s=>{const k=s.litter.kittens[s.event.pup||0];if(k){ensurePupStats(k);k.stats.bond=clamp(k.stats.bond+5);k.bond=k.stats.bond;}freeStuck();return (k?k.name:'The puppy')+' tumbles out, sneezes, and runs straight to '+s.name+' to complain.';}],
       ['Coax it out with a treat','1 treat · puppy trust +8',s=>s.inv.treats>=1,s=>{s.inv.treats--;const k=s.litter.kittens[s.event.pup||0];if(k){ensurePupStats(k);k.stats.bond=clamp(k.stats.bond+8);k.bond=k.stats.bond;}freeStuck();return 'A treat on your palm. Out comes a nose, then the rest of '+(k?k.name:'the puppy')+'.';}]]},
  parcel:{t:'A parcel',ok:s=>true,text:(s,n)=>'There is a parcel on the doormat with "For '+n+'" written on it in big letters.',
    a:[['Open it','free · a surprise',()=>true,s=>{const left=TOY_KEYS.filter(t=>!s.toys[t]);if(left.length&&chance(.5)){const t=rnd(left);s.toys[t]=true;return 'Inside: a '+TOYS[t].name.toLowerCase()+' from Mrs. Okafor upstairs. It goes straight into the toy box.';}if(chance(.5)){s.inv.treats+=5;return 'Inside: a jar of treats and a card with a paw print. Treats +5.';}s.money+=20;return 'Inside: a card from your aunt with 20 coins and a photo of her cat.';}]]}
};
function pickEvent(s){const ids=Object.keys(EVENTS3).filter(k=>EVENTS3[k].ok(s));return ids.length?rnd(ids):null;}
function maybeEvent(s){
  if(s.event){if(s.event.id==='storm')s.stats.fun=clamp(s.stats.fun-3);s.event=null;freeStuck();}
  if(s.day<3||!chance(.32))return;
  const id=pickEvent(s);if(!id)return;s.event={id:id,day:s.day};
  if(id==='stuck')s.event.pup=Math.floor(Math.random()*s.litter.kittens.length);
  log(EVENTS3[id].t+': '+EVENTS3[id].text(s,s.name),'bad');
  setTimeout(applyEventVisual,50);
}
function applyEventVisual(){const s=R();G3.storm=!!(s.event&&s.event.id==='storm');
  if(s.event&&s.event.id==='storm')SFX.growlPlay&&0;
  if(s.event&&s.event.id==='stuck'){const e=pupEnt(s.event.pup||0);if(e){const p=SPOTS.toybox;e.x=p.x-10;e.y=p.y-6;e.cmd=[{t:'wait',ms:600000,pose:'sit',trick:'shiver'}];}}}
function freeStuck(){const s=R();const i=s.event&&s.event.id==='stuck'?(s.event.pup||0):-1;crowd.forEach(e=>{if(e.kind==='pup'&&e.cmd&&e.cmd[0]&&e.cmd[0].ms===600000){e.cmd=null;e.trick=null;const p=randomNear(DOGSPOT.nest,120);e.cmd=[{t:'walk',x:p[0],y:p[1],speed:2.2}];}});}
function renderEvent(){
  const el=$('#evbanner');if(!el)return;const s=R(),ev=s.event,E=ev&&EVENTS3[ev.id];
  G3.storm=!!(ev&&ev.id==='storm');
  if(!E){el.innerHTML='';el.classList.remove('open');return;}
  if(ev.id==='stuck'){const pe=pupEnt(ev.pup||0);if(pe&&!(pe.cmd&&pe.cmd[0]&&pe.cmd[0].ms===600000))applyEventVisual();}
  el.innerHTML='<b>'+esc(E.t)+'</b><p>'+esc(E.text(s,s.name))+'</p><div class="row">'+E.a.map((a,i)=>'<button class="btn small'+(i===0?' primary':'')+'" data-ev="'+i+'"'+(a[2](s)?'':' disabled')+'>'+esc(a[0])+'<small>'+esc(a[1])+'</small></button>').join('')+'</div>';
  el.classList.add('open');
}
function eventDo(i){
  const s=R(),ev=s.event,E=ev&&EVENTS3[ev.id];if(!E)return;const a=E.a[+i];if(!a||!a[2](s))return;
  const msg=a[3](s);s.event=null;G3.storm=false;log(msg,'good');toast(msg.length>90?msg.slice(0,88)+'…':msg);spawnFx('heart',anim.x,dogTop(),4);
  missionEvent('event');save();lastSceneKey='';render();
}

$('#hud').addEventListener('click',e=>{
  const t=e.target.closest('[data-sel],[data-hud],[data-tool],[data-rtab],[data-rk],[data-set],[data-ev],[data-b],[data-mt]');if(!t||!state)return;
  const d=t.dataset;
  if(d.sel){selectDog(d.sel,true);return;}
  if(d.hud==='ring'){openRing();return;}
  if(d.rtab){openRing(d.rtab);return;}
  if(d.rk){ringDo(d.rk);return;}
  if(d.tool){$('#settings').classList.toggle('open',d.tool==='settings'&&!$('#settings').classList.contains('open'));
    if(d.tool==='settings'){$('#settings').classList.remove('open');openSettings();}
    else if(d.tool==='journal')openJournal();
    else if(d.tool==='build')setBuild(!G3.build);
    else if(d.tool==='resetview')resetView();
    else if(d.tool==='missions'){const m=msOf(R());m.open=!m.open;save();renderMissions();}
    return;}
  if(d.set){$('#settings').classList.remove('open');const s=R();
    if(d.set==='sound'){s.sound=s.sound===false?true:false;save();if(s.sound!==false)SFX.yip();toast(s.sound===false?'Sound off':'Sound on');musicTick();}
    else if(d.set==='music'){s.music=s.music===false?true:false;save();if(s.music)audio();musicTick();toast(s.music===false?'Music off':'Music on');}
    else if(d.set==='full')toggleFull();
    else if(d.set==='save')openSaveMenu();
    else if(d.set==='new')openModal('<h2>Start over?</h2><p>This erases '+esc(s.name)+'\'s story and starts a new rainy night.</p><div class="row"><button class="btn primary" data-do="yes">Start over</button><button class="btn" data-do="close">Keep playing</button></div>',{yes:()=>{state=newState();sel='main';closeModal();save();render();}});
    return;}
  if(d.ev!==undefined){eventDo(d.ev);return;}
  if(d.b){buildCmd(d.b);return;}
  if(d.mt){const m=msOf(R());m.open=!m.open;save();renderMissions();return;}
});

