'use strict';
/* Missions, random farm events and building the yard. */
/* ---------- missions: a to-do list from easy to hard, some taking several days ---------- */
const MISSIONS=[
  {id:'water1',t:'Fill the water bowl',goal:1,ctr:'water',rw:{coins:10}},
  {id:'cmd5',t:'Give 5 commands from the ring',goal:5,ctr:'cmd',rw:{treats:3}},
  {id:'brush3',t:'Brush a rabbit 3 times',goal:3,ctr:'brush',rw:{coins:15}},
  {id:'ward1',t:'Dress a rabbit at the wardrobe',goal:1,ctr:'ward',rw:{coins:10}},
  {id:'carrot3',t:'Pick 3 carrots from the patch',goal:3,ctr:'carrot',rw:{coins:15}},
  {id:'visit1',t:'Visit a neighbour through the lane gate',goal:1,ctr:'visit',rw:{coins:20}},
  {id:'toy1',t:'Buy a toy for the yard',check:s=>toyCount(s)>=1,rw:{coins:15}},
  {id:'event3',t:'Handle 3 farm surprises',goal:3,ctr:'event',rw:{coins:30}},
  {id:'vax',t:'Get her vaccinated by the vet',check:s=>!!s.vaccinated,rw:{coins:25}},
  {id:'catch5',t:'Catch the string ball 5 times',goal:5,ctr:'catch',rw:{treats:10}},
  {id:'trust60',t:'Reach trust 60',check:s=>s.stats.bond>=60,rw:{coins:30}},
  {id:'needs3',t:'Keep all her needs above 50 for 3 days in a row',goal:3,ctr:'needs50',rw:{coins:50},days:true},
  {id:'yard1',t:'Make the yard bigger',check:s=>(s.yardLvl||0)>=1,rw:{coins:40}},
  {id:'friends',t:'Become real friends with all 3 neighbours',check:s=>friendsCount(s)>=3,rw:{coins:80}},
  {id:'kits3',t:'Keep every kit fed above 50 for 3 days in a row',goal:3,ctr:'kits50',rw:{coins:60},days:true},
  {id:'litter',t:'Raise a litter to 3 months',goal:1,ctr:'raised',rw:{coins:100},days:true}
];
function misState(){const s=state;if(!s.mis||typeof s.mis!=='object')s.mis={c:{},done:{}};if(!s.mis.c)s.mis.c={};if(!s.mis.done)s.mis.done={};return s.mis;}
const TRACK_ALIAS={kbrush:'brush',kwater:'water',feed:'feed',kfeed:'feed'};
function track(ctr,n){if(!state)return;const m=misState(),k=TRACK_ALIAS[ctr]||ctr;m.c[k]=(m.c[k]||0)+(n===undefined?1:n);checkMissions();}
function misProg(x){const s=state,m=misState();if(x.check)return x.check(s)?1:0;return Math.min(x.goal,m.c[x.ctr]||0);}
function misGoal(x){return x.check?1:x.goal;}
function checkMissions(){const s=state,m=misState();let any=false;
  MISSIONS.forEach(x=>{if(m.done[x.id])return;if(misProg(x)>=misGoal(x)){m.done[x.id]=s.day;any=true;const r=x.rw;if(r.coins)s.money+=r.coins;if(r.treats)s.inv.treats+=r.treats;
    const rt=r.coins?r.coins+' coins':r.treats+' treats';log('To-do done: '+x.t+'. Reward: '+rt+'.','good');toast('Done: '+x.t+'! +'+rt);SFX.jingle();}});
  if(any){save();renderTodo();}}
function renderTodo(){const el=$('#todo');if(!el||!state)return;todoTop();const s=state,m=misState(),open=s.todoOpen===undefined?innerWidth>720:s.todoOpen!==false;
  const left=MISSIONS.filter(x=>!m.done[x.id]),done=MISSIONS.length-left.length;
  let h='<button class="todohead" id="todoBtn" aria-expanded="'+open+'">'+'Farm to-do <b>'+done+'/'+MISSIONS.length+'</b><span>'+(open?'Hide':'Show')+'</span></button>';
  if(open){h+='<ol>'+left.slice(0,4).map(x=>{const p=misProg(x),g=misGoal(x);return '<li><span class="mt">'+esc(x.t)+'</span><span class="mp">'+(g>1?p+'/'+g+(x.days?' days':''):'')+' <em>'+(x.rw.coins?'+'+x.rw.coins+' coins':'+'+x.rw.treats+' treats')+'</em></span>'+(g>1?'<i style="width:'+Math.round(p/g*100)+'%"></i>':'')+'</li>';}).join('')+'</ol>';
    if(!left.length)h+='<p class="mdone">Every job on the farm is done. What a keeper.</p>';}
  el.innerHTML=h;$('#todoBtn').onclick=()=>{s.todoOpen=!open;save();renderTodo();};}
/* streaks that are checked each night, before the night's needs go down */
function nightMissions(){const s=state,m=misState();
  if(!m.done.needs3){const ok=s.health>=50&&['food','water','fun','clean'].every(k=>s.stats[k]>=50);m.c.needs50=ok?(m.c.needs50||0)+1:0;}
  if(!m.done.kits3&&s.litter){const ok=s.litter.kittens.every(k=>k.food>=50);m.c.kits50=ok?(m.c.kits50||0)+1:0;}}
/* ---------- random farm events: fun, never harsh, with a clear thing to do ---------- */
const FEVENTS={
  storm:{t:'A storm is blowing in!',btn:'Bring everyone into the hutch',tip:'Or tap the hutch.',ok:()=>true,
    win:s=>{s.stats.bond=clamp(s.stats.bond+4);return 'Everyone is inside, dry and cosy, while the rain drums on the hutch roof.';},
    lose:s=>{s.stats.clean=clamp(s.stats.clean-12);if(s.litter)s.litter.kittens.forEach(k=>k.clean=clamp(k.clean-10));return 'The storm soaked the yard. Muddy paws everywhere.';}},
  fox:{t:'A fox is sniffing along the fence!',btn:'Shoo the fox away',tip:'Or tap the fox.',ok:()=>true,
    win:s=>{s.stats.bond=clamp(s.stats.bond+5);return 'You clap your hands and the fox trots off into the hedge. '+s.name+' thumps once, very bravely, after it has gone.';},
    lose:s=>{s.stats.fun=clamp(s.stats.fun-8);return 'The fox hung about the fence all evening. '+s.name+' hid in the hutch and thumped.';}},
  tunnel:{t:'A kit is stuck in the willow tunnel!',btn:'Wiggle the kit free',tip:'Or tap the tunnel.',ok:s=>!!(s.post&&s.litter&&s.day-s.litter.born>=6),
    win:s=>{const k=s.litter&&s.litter.kittens[s.event.kit];if(k)k.bond=clamp(k.bond+6);return (k?k.name:'The kit')+' pops out of the tunnel backwards, sneezes, and hops off as if nothing happened.';},
    lose:s=>{const k=s.litter&&s.litter.kittens[s.event.kit];if(k)k.fun=clamp(k.fun-10);return (k?k.name:'The kit')+' wriggled out alone in the end, cross and dusty.';}},
  sniffle:{t:'Achoo! Someone has the sniffles.',btn:'Warm hay and a cuddle',tip:'Free. Do it today.',ok:()=>true,
    win:s=>{const k=s.event.kit!==undefined&&s.litter?s.litter.kittens[s.event.kit]:null;if(k)k.health=clamp(k.health+5);else s.health=clamp(s.health+5);return (k?k.name:s.name)+' snuggles into warm hay. The sneezing stops.';},
    lose:s=>{const k=s.event.kit!==undefined&&s.litter?s.litter.kittens[s.event.kit]:null;if(k){k.health=clamp(k.health-8);k.sniffle=true;}else s.health=clamp(s.health-6);return (k?k.name:s.name)+' sneezed all night. A vet check-up would help.';}},
  thief:{t:'A crow is pulling up the carrots!',btn:'Shoo the crow',tip:'Or tap the crow.',ok:s=>s.picked!==s.day,
    win:s=>{s.inv.treats++;return 'The crow flaps off, cawing. You pull the carrot it was after: one treat.';},
    lose:s=>{s.picked=s.day;return 'The crow took today\'s carrot.';}},
  hen:{t:'The hen has got out of her corner!',btn:'Shoo her back',tip:'She might leave an egg.',ok:()=>true,
    win:s=>{s.money+=6;return 'The hen goes back, grumbling, and leaves an egg. You sell it at the gate: 6 coins.';},
    lose:s=>'The hen wandered back by herself at dusk.'}
};
function maybeEvent(when){const s=state;if(!s||walk3||s.phase!=='home'||(s.event&&!s.event.done&&s.event.day===s.day)||(s.event&&s.event.day===s.day))return;
  if(!chance(when==='morning'?.4:.25))return;
  const ids=Object.keys(FEVENTS).filter(k=>FEVENTS[k].ok(s));const id=rnd(ids);if(!id)return;
  s.event={id:id,day:s.day,done:false};
  if(id==='tunnel')s.event.kit=Math.floor(Math.random()*s.litter.kittens.length);
  if(id==='sniffle'&&s.litter&&kAge()>=2&&chance(.5))s.event.kit=Math.floor(Math.random()*s.litter.kittens.length);
  SFX[id==='storm'?'thump':id==='fox'?'thump':'pop']();
  /* and the visitor itself: thunder far away, a curious fox, a cheeky crow, a clucking hen */
  const vs={storm:'storm',fox:'fox',thief:'crow',hen:'cluck'}[id];if(vs)setTimeout(()=>SFX[vs](),700);
  log(FEVENTS[id].t,'bad');save();render();
}
function resolveEvent(){const s=state,e=s.event;if(!e||e.done)return;const F=FEVENTS[e.id];e.done=true;const text=F.win(s);log(text,'good');cap(text);SFX.sparkle();track('event');
  if(e.id==='storm'){kitAg.concat(houseAg,[anim]).forEach(a=>{if(!isBean(a))enqueueA(a,[walkTo(RSPOT.ramp,2.4),{t:'wait',ms:2500,pose:'sit'}],{interrupt:true});});setTimeout(()=>{if(s.event===e){e.stormOver=true;save();}},6000);}
  if(e.id==='tunnel'){const a=kitAg[e.kit];if(a){a.x=SPOTS.post.x+44;a.y=SPOTS.post.y+4;a.hidden=false;enqueueA(a,[{t:'jump',h:50,ms:480,twist:1,quiet:true}],{interrupt:true});SFX.kitSqueak();}}
  if(e.id==='fox'&&V3&&V3.evObj)V3.evObj.userData.flee=performance.now();
  if(e.id==='thief'&&V3&&V3.evObj)V3.evObj.userData.flee=performance.now();
  save();render();
}
function nightEvent(){const s=state,e=s.event;if(e&&!e.done&&e.day===s.day){e.done=true;log(FEVENTS[e.id].lose(s),'bad');}}
function eventWhere(){const s=state,e=s.event;if(!e)return null;
  if(e.id==='storm')return foot('bed');if(e.id==='tunnel')return place('post');if(e.id==='thief')return place('patch');if(e.id==='hen')return place('hen');
  if(e.id==='fox'){const b=foot('bed');return {cu:-.9,cv:b.cv+1.5};}
  return null;}
function renderEvent(){const bar=$('#eventBar');if(!bar||!state)return;const e=state.event,on=e&&!e.done&&e.day===state.day;
  bar.classList.toggle('show',!!on);document.body.classList.toggle('evt',!!on);if(!on){bar.innerHTML='';if(V3&&!(V3.evObj&&V3.evObj.userData.flee))clearEvent3D();return;}/* a shooed visitor runs off first (eventFrame clears it) */
  const F=FEVENTS[e.id];const who=e.id==='sniffle'?(e.kit!==undefined&&state.litter?state.litter.kittens[e.kit].name:state.name)+' has the sniffles!':F.t;
  bar.innerHTML='<b>'+esc(who)+'</b><button class="btn primary" id="evBtn">'+esc(F.btn)+'</button><small>'+esc(F.tip)+'</small>';$('#evBtn').onclick=resolveEvent;
  if(V3)event3D();}
function clearEvent3D(){if(V3.evObj){V3.scene.remove(V3.evObj);V3.evObj=null;}V3.evId=null;}
function event3D(){const e=state.event;if(V3.evId===e.id+e.day)return;clearEvent3D();V3.evId=e.id+e.day;const g=new T.Group();
  if(e.id==='fox'&&MODELS.fox){const f=modelOr('fox',null,{anim:true,ry:Math.PI/2,size:.62});playClip(f,'Walk');g.add(f);g.userData.anim=f;}
  else if(e.id==='fox'){if(MODELS.fox===undefined)loadModel('fox');g.add(ell('#d9692a',.4,.22,.18,0,.35,0));const h=grp(ell('#d9692a',.17,.15,.15),ell('#ffffff',.1,.06,.08,.1,-.06,0),cone('#2a1c14',.03,.06,.2,-.02,0,6));h.children[2].rotation.z=-Math.PI/2;
    [1,-1].forEach(sd=>h.add(cone('#d9692a',.06,.14,-.02,.16,.08*sd,4)));h.position.set(.45,.5,0);g.add(h);const t=ell('#d9692a',.28,.1,.1,-.55,.42,0);t.rotation.z=.4;g.add(t);g.add(ell('#ffffff',.08,.07,.07,-.8,.52,0));
    [[.25,.1],[.25,-.1],[-.25,.1],[-.25,-.1]].forEach(p=>g.add(cyl('#2a1c14',.03,.03,.25,p[0],.12,p[1],6)));}
  else if(e.id==='thief'){g.add(ell('#1f1d24',.18,.14,.12,0,.32,0));g.add(ell('#1f1d24',.1,.1,.1,.18,.42,0));const bk=cone('#3a3a3a',.03,.1,.3,.42,0,6);bk.rotation.z=-Math.PI/2;g.add(bk);g.add(ell('#1f1d24',.18,.04,.1,-.15,.36,.12));g.add(ell('#1f1d24',.18,.04,.1,-.15,.36,-.12));}
  else if(e.id==='storm'){const c=grp(ell('#5f6b77',1.6,.5,1,0,0,0),ell('#6f7b87',1.1,.45,.8,1,.1,.2),ell('#56616c',1,.4,.8,-1,.05,-.1));c.position.set(0,5,0);g.add(c);}
  const w=eventWhere();if(w)g.position.set(w.cu,0,w.cv);
  if(e.id==='fox'||e.id==='thief')g.userData.pick={item:'event'};
  V3.scene.add(g);V3.evObj=g;}
function eventFrame(now){const e=state.event;if(!V3.evObj||!e)return;const o=V3.evObj;
  if(o.userData.flee){if(o.userData.anim)playClip(o.userData.anim,'Gallop',.15);const p=(now-o.userData.flee)/1500;if(p>1){clearEvent3D();return;}o.position.x-=.05;o.position.y=e.id==='thief'?p*3:0;}
  else if(e.id==='fox'){o.position.z=eventWhere().cv+Math.sin(now/900)*1.2;o.rotation.y=Math.cos(now/900)>0?-Math.PI/2:Math.PI/2;}
  else if(e.id==='thief'){o.rotation.z=Math.sin(now/120)*.2;}
  if(e.id==='tunnel'&&!e.done){const a=kitAg[e.kit];if(a){a.hidden=true;a.queue=[];a.step={t:'wait',t0:now,ms:1e9};}}}
/* ---------- building the yard: move and turn pieces, and pay to make the yard bigger ---------- */
const YARD_SIZES=[12,14,16,18],YARD_COST=[0,120,240,400];
function setYard(){YARD=YARD_SIZES[clamp(state.yardLvl||0,0,3)];}
function buildMode(on){if(!V3){toast('Moving furniture needs the 3D view.');return;}V3.build=on?{k:null}:null;closeAllBubbles();$('#buildBar').classList.toggle('show',!!on);document.body.classList.toggle('building',!!on);renderBuild();buildMark();}
function renderBuild(){const b=$('#buildBar');if(!b||!V3||!V3.build)return;const s=state,lv=s.yardLvl||0,k=V3.build.k;
  b.innerHTML='<span>'+(k?'<b>'+esc(FURN[k].name)+'</b>: tap the grass to put it there.':'Build mode: tap a piece to pick it up.')+'</span>'+(k?'<button class="btn" id="bRot">Turn</button><button class="btn" id="bReset">Put back</button>':'')
    +(lv<3?'<button class="btn" id="bBig"'+(s.money<YARD_COST[lv+1]?' disabled':'')+'>Bigger yard: '+YARD_SIZES[lv+1]+'×'+YARD_SIZES[lv+1]+' for '+YARD_COST[lv+1]+' coins</button>':'<span class="bmax">Biggest yard</span>')+'<button class="btn primary" id="bDone">Done</button>';
  $('#bDone').onclick=()=>buildMode(false);
  if($('#bRot'))$('#bRot').onclick=()=>{const p=place(k);tryPlace(k,p.cu,p.cv,(p.rot+1)%4);};
  if($('#bReset'))$('#bReset').onclick=()=>{const d=FURN[k];if(state.layout)delete state.layout[k];if(!fits(k,d.cu,d.cv,0)){state.layout=state.layout||{};state.layout[k]={cu:place(k).cu,cv:place(k).cv,rot:0};}save();syncWorld(state,false);buildMark();};
  if($('#bBig'))$('#bBig').onclick=()=>{const c=YARD_COST[lv+1];if(s.money<c)return;openModal('<h2>A bigger yard</h2><p>Move the fence out to '+YARD_SIZES[lv+1]+' by '+YARD_SIZES[lv+1]+' tiles for <b>'+c+'</b> coins. More room for zoomies.</p><div class="row"><button class="btn primary" data-do="buy">Build it</button><button class="btn" data-do="close">Not now</button></div>',{buy:()=>{s.money-=c;s.yardLvl=lv+1;setYard();log('The fence goes out. The yard is now '+YARD+' by '+YARD+' tiles, and '+s.name+' runs a lap of the new corner straight away.','good');SFX.jingle();closeModal();save();syncWorld(s,true);render();renderBuild();track('yard');}});};}
function present(k){const d=FURN[k];return !d.need||d.need(state);}
function fits(k,cu,cv,rot){const d=FURN[k],odd=rot%2===1,w=odd?d.d:d.w,dd=odd?d.w:d.d,u=cu-w/2,v=cv-dd/2;
  if(u<.15||v<.15||u+w>YARD-.15||v+dd>YARD-.15)return false;
  if(u<6.6&&u+w>4.6&&v<.9)return false;/* keep the gate clear */
  return FURN_KEYS.every(o=>{if(o===k||!present(o))return true;const f=foot(o);return u+w<=f.u+.05||f.u+f.w<=u+.05||v+dd<=f.v+.05||f.v+f.d<=v+.05;});}
function tryPlace(k,cu,cv,rot){if(!fits(k,cu,cv,rot)){toast('That does not fit there. Try a clear patch of grass.');SFX.thump();return false;}state.layout=state.layout||{};state.layout[k]={cu:cu,cv:cv,rot:rot};save();syncWorld(state,false);buildMark();SFX.pop();return true;}
function buildTap(x,y,rect){
  const nd=new T.Vector2(x/rect.width*2-1,-(y/rect.height)*2+1);V3.ray.setFromCamera(nd,V3.cam);
  const hits=V3.ray.intersectObjects(V3.picks,true);
  for(const h of hits){let o=h.object;while(o&&!o.userData.pick)o=o.parent;if(o&&o.userData.pick.k&&FURN[o.userData.pick.k]){V3.build.k=o.userData.pick.k;SFX.pop();renderBuild();buildMark();return;}}
  const k=V3.build.k;if(!k)return;
  const pl=new T.Plane(new T.Vector3(0,1,0),0),pt=new T.Vector3();if(!V3.ray.ray.intersectPlane(pl,pt))return;
  const p=place(k);if(tryPlace(k,Math.round(pt.x*2)/2,Math.round(pt.z*2)/2,p.rot)){V3.build.k=null;renderBuild();buildMark();}
}
function buildMark(){if(V3.bmark){V3.scene.remove(V3.bmark);V3.bmark=null;}if(!V3.build)return;const g=new T.Group();
  FURN_KEYS.forEach(k=>{if(!present(k))return;const f=foot(k),on=V3.build.k===k;const r=new T.Mesh(new T.PlaneGeometry(f.w,f.d),new T.MeshBasicMaterial({color:on?'#e07a2f':'#ffffff',transparent:true,opacity:on?.55:.22,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(f.cu,.03,f.cv);g.add(r);});
  V3.scene.add(g);V3.bmark=g;}

