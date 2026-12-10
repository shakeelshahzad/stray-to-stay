'use strict';
/* Playing in the room: taps, items, kittens and household cats. */
/* ---------- playing in the room: taps, items, game modes ---------- */
function playBonus(){const s=state;if(anim&&anim.kid>=0){const k=petRec(anim);if(k&&k.st){if(k.st.playDay!==s.day){k.st.playDay=s.day;k.st.plays=0;}if(k.st.plays<6){k.st.plays++;k.st.fun=clamp(k.st.fun+2);save();render();}}return;}s.dayPlay=s.dayPlay||0;if(s.dayPlay<10){s.dayPlay+=2;s.stats.fun=clamp(s.stats.fun+2);save();render();}}
function petCat(){
  const s=state;SFX.purr(2200);spawnFx('heart',anim.x,catTop(),4);
  enqueue([{t:'wait',ms:2200,sy:.96}],{interrupt:true});
  if(s.stats.bond<20)log(s.name+' lets you touch her for a moment, then slips away.');
  playBonus();
}
function sceneCommand(x,y){
  const c=clampFloor(x,y);x=c[0];y=c[1];const top=catTop();
  spawnRing(x,y);
  switch(mode){
    case 'run':SFX.patter();enqueue([{t:'walk',x:x,y:y,speed:3},{t:'wait',ms:1200,on:()=>SFX.chirp()}],{interrupt:true});break;
    case 'jump':{const steps=[];const cx=anim.x,cy=anim.y,dx=x-cx,dy=y-cy,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/150));
      for(let i=1;i<=n;i++)steps.push({t:'jump',x:cx+dx*i/n,y:cy+dy*i/n,h:80,ms:650});
      steps.push({t:'wait',ms:800,on:()=>spawnFx('spark',x,top,3)});enqueue(steps,{interrupt:true});break;}
    case 'sit':enqueue([{t:'walk',x:x,y:y},{t:'wait',ms:4000,sy:.97,on:()=>{SFX.purr(4000);spawnFx('heart',x,catTop(),5);}}],{interrupt:true});break;
    case 'ball':enqueue([{t:'wait',ms:200},{t:'catch'},{t:'wait',ms:800}],{interrupt:true});throwBall(x,y);break;
    default:enqueue([{t:'walk',x:x,y:y},{t:'wait',ms:1500,on:()=>{vox();spawnFx('note',x,catTop(),2);}}],{interrupt:true});
  }
  playBonus();
}
function act(id){const a=ACTIONS.find(x=>x.id===id);if(a)doAction(a);}
function itemTap(id){
  const s=state;
  switch(id){
    case 'food':act('feed');break;
    case 'water':act('water');break;
    case 'litter':act('litterbox');break;
    case 'nest':act('nest');break;
    case 'kittens':act('social');break;
    case 'bed':bedTap();break;
    case 'kitchen':openKitchen();break;
    case 'post':SFX.swish();enqueue([walkTo(CATSPOT.post),{t:'wait',ms:2400,dir:-1,scratch:true}],{interrupt:true});playBonus();break;
    case 'lamp':case 'door':case 'phone':case 'basket':sceneMenu(id);break;
    case 'shop':SFX.pop();openShop();break;
    case 'ev:mouse':case 'ev:parcel':resolveEvent();break;
    case 'wardrobe':SFX.pop();openWardrobeList();break;
    default:if(id.indexOf('hh:')===0){SFX.chirp();openWardrobe({kind:'hh',i:+id.slice(3)});return;}
    if(id.indexOf('toy:')===0){const t=id.slice(4);enqueue(toySteps(t,false),{interrupt:true});playBonus();if((s.dayPlay||0)<16){s.dayPlay=(s.dayPlay||0)+1;s.stats.fun=clamp(s.stats.fun+2);save();render();}}
  }
}
function bedTap(){
  const s=state;if(sleeping)return;
  if(s.ap>0){
    openModal('<h2>Bedtime?</h2><p>'+esc(s.name)+' can curl up for the night and a new day begins. You still have <b>'+s.ap+'</b> energy left today.</p><div class="row"><button class="btn primary" data-do="sleep">Sleep now</button><button class="btn" data-do="nap">Just a nap</button></div>',
      {sleep:()=>{closeModal();goToSleep();},nap:()=>{closeModal();SFX.chirp();enqueue([walkTo(CATSPOT.bed),{t:'wait',ms:6000,pose:'sleep'}],{interrupt:true});}});
    return;
  }
  goToSleep();
}
function goToSleep(){
  const s=state;if(sleeping||s.phase!=='home')return;
  sleeping=true;closeRing();closeBubble();SFX.chirp();
  enqueue([walkTo(CATSPOT.bed,1.4),{t:'wait',ms:2600,pose:'sleep',on:()=>{const n=document.getElementById('nightFx');if(n)n.style.opacity='.82';SFX.purr(2400);}},
    {t:'fn',fn:()=>{sleeping=false;endDay();morning();}}],{interrupt:true});
}
function morning(){
  if(state.phase!=='home')return;
  const n=document.getElementById('nightFx');
  if(n){n.style.transition='none';n.style.opacity='.82';n.getBoundingClientRect();n.style.transition='opacity 1.8s';n.style.opacity='0';}
  setTimeout(()=>{if(!$('#modal').classList.contains('open'))toast('Good morning! Day '+state.day+'.');SFX.chirp();},900);
}
function openKitchen(){
  const s=state,st=stageOf(s);SFX.pop();
  enqueue([walkTo(CATSPOT.kitchen),{t:'wait',ms:1500,dir:1,on:()=>SFX.voice()}],{interrupt:true});
  openModal('<h2>The kitchen</h2><p>Cat food: <b>'+s.pantry+(s.pantry===1?' meal':' meals')+'</b>. Kitten milk: <b>'+s.inv.milk+'</b>. Treats: <b>'+s.inv.treats+'</b>.</p><p class="stagenote">'+(st==='baby'?'She is still on the bottle, so milk comes first. Cat food is for when she is 2 months old.':'Each time you fill her bowl it uses one meal and one energy. Big sacks at the corner shop are the cheapest per meal.')+'</p><div class="row"><button class="btn primary" data-do="feed">'+(st==='baby'?'Warm a bottle':'Fill her bowl')+'</button><button class="btn" data-do="shop">Corner shop</button><button class="btn" data-do="close">Close</button></div>',
    {feed:()=>{closeModal();act('feed');},shop:()=>{openShop();}});
}
function pottySteps(){
  const L=CATSPOT.litter,I=CATSPOT.litterIn;
  return [walkTo(L),{t:'walk',x:I.x,y:I.y,speed:.6},
    {t:'fn',fn:()=>{anim.hidden=true;anim.doorClosed=true;SFX.door();}},
    {t:'wait',ms:2600,on:()=>setTimeout(()=>{if(anim.doorClosed)SFX.scrape();},600)},
    {t:'fn',fn:()=>{anim.doorClosed=false;SFX.door();}},{t:'wait',ms:380},
    {t:'fn',fn:()=>{anim.hidden=false;}},{t:'walk',x:L.x+34,y:L.y+12}];
}
function toySteps(id,idle){
  const T=TOYS[id];if(!T)return [{t:'wait',ms:1000}];
  const at=T.at,ap=clampFloor(at.x+40,at.y+8),go={t:'walk',x:ap[0],y:ap[1],speed:idle?1:1.6};
  const hearts=()=>spawnFx('heart',at.x,at.y-50,3);
  switch(id){
    case 'teddy':return [go,{t:'jump',x:at.x+16,y:at.y+2,h:22,ms:420,quiet:true,on:()=>{SFX.chirp();toyAnim('teddy','toy-shake',1600);}},{t:'wait',ms:1700,dir:1,bob:true,sx:1.06,on:()=>{SFX.squeak();setTimeout(()=>SFX.squeak(),700);}},{t:'fn',fn:hearts},{t:'walk',x:ap[0]+10,y:ap[1]+6}];
    case 'fish':return [go,{t:'wait',ms:500,dir:1,sy:.9},{t:'jump',x:at.x+10,y:at.y+2,h:50,ms:520,on:()=>toyAnim('fish','toy-flop',1500)},{t:'wait',ms:1400,dir:1,bob:true,on:()=>SFX.squeak()},{t:'fn',fn:hearts}];
    case 'giraffe':return [go,{t:'wait',ms:400,dir:1},{t:'jump',x:ap[0]-6,y:ap[1],h:70,ms:650,pose:'reach',on:()=>setTimeout(()=>{toyAnim('giraffe','toy-topple',1800);SFX.squeak();},300)},{t:'wait',ms:1300,dir:1,on:()=>spawnFx('spark',at.x-20,at.y-30,3)},{t:'fn',fn:hearts}];
    case 'crinkle':return [go,{t:'fn',fn:()=>{toyShow('crinkle',false);anim.ballSound='crinkle';anim.ball={x:at.x,y:at.y,t:1,by:0};rollBall();}},{t:'chase',n:0},{t:'fn',fn:()=>{resetToys();hearts();}}];
    case 'mouse':return [go,{t:'jump',x:at.x+6,y:at.y+2,h:40,ms:480,on:()=>SFX.squeak()},{t:'fn',fn:()=>{toyShow('mouse',false);showProp('mouse',at.x,at.y);anim.carry=true;}},walkTo({x:CATSPOT.bed.x+50,y:CATSPOT.bed.y+30}),{t:'fn',fn:()=>{anim.carry=false;hideProp();spawnFx('heart',anim.x,catTop(),4);SFX.chirp();}},{t:'wait',ms:1200,sy:.96},{t:'fn',fn:()=>toyShow('mouse',true)}];
    case 'spring':return [go,{t:'jump',x:at.x+4,y:at.y+2,h:50,ms:500,on:()=>toyAnim('spring','toy-boing',1800)},{t:'jump',x:at.x+4,y:at.y+2,h:60,ms:500},{t:'jump',x:ap[0],y:ap[1],h:40,ms:500},{t:'fn',fn:hearts}];
  }
  return [go];
}
/* Kittens are drawn and moved here. Purely visual: positions are not saved. */
function syncKits(){
  const L=state.litter;if(!L){mom.kits=[];return;}
  if(!mom.kits||mom.kits.length!==L.kittens.length)mom.kits=L.kittens.map((k,i)=>{const p=nestSlot(i,L.kittens.length);return {x:p.x,y:p.y,dir:i%2?1:-1,leg:0,task:null,tx:null,ty:null,wait:rr(0,3),hop:0,jump:0,key:'',kid:i,queue:[],step:null,sx:1,sy:1,pose:'sit',ball:null,hidden:false,spin:0,faceAt:null,idleAt:0,sc:.3};});
}
function syncHH(){
  const H=state.household||[];
  if(!mom.hh||mom.hh.length!==H.length)mom.hh=H.map((c,i)=>{fixHH(c,i);const k=FL/340,q=fp(rr(110,300)*k,rr(150,300)*k);return {x:q.x,y:q.y,dir:i%2?1:-1,leg:0,task:null,tx:null,ty:null,wait:rr(1,4),hop:0,jump:0,key:'',kid:100+i,hid:i,queue:[],step:null,sx:1,sy:1,pose:'sit',ball:null,hidden:false,spin:0,faceAt:null,idleAt:0,sc:1,sill:false};});
}
/* Cats who live here have their own day: they wander, nap, eat, drink, play and sit on the windowsill. */
function hhPlan(e,i){
  const r=Math.random(),toy=(state.toys||[]).length?(()=>{const L=layOf('toy:'+rnd(state.toys));return fp(L[0],L[1]);})():null;
  if(r<.18){const U=168+(i%3)*30,a=fp(U,40),b=fp(U,12);return [{t:'walk',x:a.x,y:a.y},{t:'fn',fn:()=>{e.sill=true;}},{t:'jump',x:b.x,y:b.y,h:20,ms:520,quiet:true},{t:'wait',ms:rr(9000,16000),pose:rnd(['sit','lie','sleep'])},{t:'fn',fn:()=>{e.sill=false;}},{t:'jump',x:a.x,y:a.y,h:16,ms:480,quiet:true}];}
  if(r<.36){const q=clampFloor(e.x+rr(-90,90),e.y+rr(-40,40));return [{t:'walk',x:q[0],y:q[1]},{t:'wait',ms:rr(8000,14000),pose:'sleep'}];}
  if(r<.48&&CATSPOT.eat){const q=clampFloor(CATSPOT.eat.x+6,CATSPOT.eat.y+10);return [{t:'walk',x:q[0],y:q[1]},{t:'wait',ms:3200,dir:-1,bob:true}];}
  if(r<.58&&CATSPOT.drink){const q=clampFloor(CATSPOT.drink.x+6,CATSPOT.drink.y+10);return [{t:'walk',x:q[0],y:q[1]},{t:'wait',ms:2800,dir:-1,bob:true}];}
  if(r<.72&&toy){const q=clampFloor(toy.x+18,toy.y+6);return [{t:'walk',x:q[0],y:q[1],speed:1.3},{t:'wait',ms:900,pose:'pounce'},{t:'jump',x:toy.x+4,y:toy.y+4,h:30,ms:420,quiet:true},{t:'wait',ms:1500,pose:'roll'}];}
  if(r<.8)return [{t:'wait',ms:1800,pose:'stretch'},{t:'wait',ms:1500}];
  const q=randomFloor();return [{t:'walk',x:q[0],y:q[1]},{t:'wait',ms:rr(1500,4000)}];
}
function updateHH(dt,now){
  const H=state.household||[];if(!H.length){if(mom.hh&&mom.hh.length)mom.hh=[];return;}
  syncHH();
  mom.hh.forEach((e,i)=>{
    const c=H[i];e.sc=STAGES[hhStage(c)].scale;stepBall(e,dt);
    if(e.step||e.queue.length){runActor(e,now,dt);return;}
    e.sx=e.sy=1;e.faceAt=null;
    if(e.task){const dx=e.task.x-e.x,dy=e.task.y-e.y,dist=Math.hypot(dx,dy);if(dist>1.5){const stp=Math.min(dist,90*dt);e.x+=dx/dist*stp;e.y+=dy/dist*stp;if(Math.abs(dx)>2)e.dir=dx<0?1:-1;e.leg+=dt*12;e.pose='walk';}else e.pose='sit';
      if(e.jump>0){e.jump-=dt;const p=Math.min(1,1-e.jump/.45);e.hop=Math.max(0,4*16*p*(1-p));}else e.hop=0;return;}
    e.hop=0;e.pose='sit';
    if(sleeping){e.pose='sleep';return;}
    if(e.wait>0){e.wait-=dt;return;}
    withActor(e,()=>enqueue(hhPlan(e,i)));e.wait=rr(.5,2.5);
  });
}
function hhAct(i,kind){
  const s=state,c=s.household[i],e=(mom.hh||[])[i];if(!c||!e||s.phase!=='home')return;fixHH(c,i);
  const t=c.st,n=c.name,cost=kind==='pet'||kind==='treat'||kind==='water'?0:1;
  if(s.ap<cost){toast('Not enough energy left today. Tap the bed to sleep.');return;}
  switch(kind){
    case 'pet':if(t.petDay!==s.day){t.petDay=s.day;t.pets=0;}if(t.pets<5){t.pets++;t.bond=clamp(t.bond+2);}break;
    case 'feed':if(s.pantry<=0){toast('The kitchen is out of cat food. Buy a bag at the corner shop.');return;}s.pantry--;t.food=clamp(t.food+45);t.health=clamp(t.health+2);log(n+' gets a bowl of food and eats every last bit.');break;
    case 'water':t.water=clamp(t.water+50);log('Fresh water for '+n+'.');break;
    case 'play':t.fun=clamp(t.fun+25);t.bond=clamp(t.bond+4);log(n+' chases the feather wand around the rug.');break;
    case 'cuddle':t.bond=clamp(t.bond+8);t.fun=clamp(t.fun+5);log('You cuddle '+n+'. A slow, rumbling purr.');break;
    case 'brush':t.clean=clamp(t.clean+30);t.bond=clamp(t.bond+2);t.health=clamp(t.health+1);log('A good brush for '+n+'. The coat shines.');break;
    case 'treat':if(s.inv.treats<=0)return;s.inv.treats--;t.food=clamp(t.food+8);t.bond=clamp(t.bond+5);log(n+' takes a treat and asks, politely, for another.');break;
    default:return;
  }
  s.ap-=cost;bump(kind==='feed'||kind==='water'?kind:'kitcare');save();render();
  e.queue=[];e.step=null;e.sill=false;cueKit(-1,kind==='play'?'play':kind,e);
}
function updateKits(dt,now){
  const L=state.litter;if(!L){if(mom.kits&&mom.kits.length)mom.kits=[];return;}
  syncKits();
  const d=state.day-L.born,sc=.16+.3*Math.min(1,d/KITTEN_DECIDE),n=L.kittens.length;
  mom.kits.forEach((k,i)=>{
    k.sc=sc;stepBall(k,dt);
    if(k.step||k.queue.length){runActor(k,now,dt);return;}
    const ev=state.event;if(ev&&ev.kind==='stuck'&&ev.who===i&&SPOTS.wardrobe){k.x=SPOTS.wardrobe.x;k.y=SPOTS.wardrobe.y;k.perch=true;k.pose='sit';k.hop=0;return;}k.perch=false;
    k.sx=k.sy=1;k.faceAt=null;
    let tx=null,ty=null,speed=30+60*sc;
    if(k.task){if(k.task.follow!==undefined){const lead=k.task.follow<0?mom:mom.kits[k.task.follow];tx=lead.x+(lead.dir===1?24:-24);ty=lead.y+3;speed*=1.7;}else{tx=k.task.x;ty=k.task.y;speed*=k.task.speed||1.2;}}
    else if(d<DAYS_PER_MONTH){const p=nestSlot(i,n);tx=p.x;ty=p.y;}
    else{if(k.tx===null){if(k.wait>0)k.wait-=dt;else{const q=fp(rr(110,300)*FL/340,rr(190,320)*FL/340);k.tx=q.x;k.ty=q.y;}}tx=k.tx;ty=k.ty;}
    let moving=false;
    if(tx!==null){const dx=tx-k.x,dy=ty-k.y,dist=Math.hypot(dx,dy);
      if(dist>1.5){const stp=Math.min(dist,speed*dt);k.x+=dx/dist*stp;k.y+=dy/dist*stp;if(Math.abs(dx)>2)k.dir=dx<0?1:-1;k.leg+=dt*12;moving=true;}
      else if(!k.task&&d>=DAYS_PER_MONTH){k.tx=null;k.wait=rr(1.5,5);}}
    if(k.jump>0){k.jump-=dt;const p=Math.min(1,1-k.jump/.45);k.hop=Math.max(0,4*16*p*(1-p));}else k.hop=0;
    k.pose=moving?'walk':(d<3&&!k.task?'sleep':'sit');
  });
}
function momCare(kind){
  const L=state.litter;if(!L)return;L.momCare=L.momCare||0;
  if(L.momCare<4){L.momCare++;if(kind==='social')L.social=clamp(L.social+2);else L.health=clamp(L.health+2);save();render();}
}
/* The mother looks after her kittens on her own: nursing, washing, playing and teaching. */
function momRound(){
  const L=state.litter;if(!L)return null;syncKits();
  const ks=mom.kits;if(!ks.length)return null;
  const d=state.day-L.born,kind=rnd(d<DAYS_PER_MONTH?['feed','groom','feed']:['feed','groom','play','teach','teach']);
  const clear=()=>ks.forEach(k=>{k.task=null;k.tx=null;});
  const j=Math.floor(Math.random()*ks.length),k=ks[j];
  switch(kind){
    case 'feed':{const sp=CATSPOT.nest;return [walkTo(sp),{t:'fn',fn:()=>{ks.forEach((q,i)=>{q.task={x:sp.x-28+i*14,y:sp.y+12+(i%2)*4};const kk=L.kittens[i];if(kk&&kk.st&&L.momCare<4)kk.st.food=clamp(kk.st.food+8);});}},
      {t:'wait',ms:4800,pose:'lie',on:()=>{SFX.purr(4400);setTimeout(()=>SFX.kits(),700);spawnFx('heart',sp.x,sp.y-34,3);}},{t:'fn',fn:()=>{clear();momCare('health');}}];}
    case 'groom':{const kx=k.x,ky=k.y;return [{t:'fn',fn:()=>{k.task={x:kx,y:ky};}},{t:'walk',x:kx+30,y:ky+3},
      {t:'wait',ms:2800,dir:1,bob:true,on:()=>{SFX.lick();k.jump=.45;spawnFx('spark',kx,ky-20,4);}},{t:'fn',fn:()=>{clear();momCare('health');}}];}
    case 'play':{const kx=k.x,ky=k.y;return [{t:'fn',fn:()=>{k.task={x:kx,y:ky};}},{t:'walk',x:kx+44,y:ky+3},
      {t:'jump',x:kx+26,y:ky+3,h:22,ms:380,quiet:true,on:()=>{SFX.pop();k.jump=.45;}},{t:'wait',ms:450},
      {t:'fn',fn:()=>{const r=clampFloor(kx-60,ky+14);k.task={x:r[0],y:r[1],speed:2.6};SFX.mew();}},{t:'jump',x:kx-10,y:ky+8,h:26,ms:420,quiet:true,on:()=>SFX.pop()},{t:'wait',ms:900,on:()=>spawnFx('heart',kx,ky-30,2)},{t:'fn',fn:()=>{clear();momCare('social');}}];}
    case 'teach':{const f=FL/340,p1=fp(150*f,230*f),p2=fp(260*f,250*f),p3=fp(220*f,312*f);return [{t:'fn',fn:()=>{ks.forEach((q,i)=>{q.task={follow:i-1};});}},
      {t:'walk',x:p1.x,y:p1.y,speed:.6},{t:'walk',x:p2.x,y:p2.y,speed:.6},{t:'walk',x:p3.x,y:p3.y,speed:.6},{t:'wait',ms:500,sy:.9},
      {t:'jump',x:p3.x-30,y:p3.y,h:50,ms:520,on:()=>SFX.chirp()},{t:'fn',fn:()=>{ks.forEach((q,i)=>{q.task={x:q.x,y:q.y};setTimeout(()=>{q.jump=.45;SFX.mew();},300+i*280);});}},
      {t:'wait',ms:400+ks.length*300,on:()=>spawnFx('note',p3.x,p3.y-50,2)},{t:'fn',fn:()=>{clear();momCare('social');}}];}
  }
  return null;
}
function kitFeedsOnMilk(){return state.day-state.litter.born<2*DAYS_PER_MONTH;}
function kitAct(i,kind){
  const s=state,L=s.litter;if(!L||s.phase!=='home')return;
  const k=L.kittens[i],e=mom.kits[i];if(!k||!e)return;fixKitten(k,i);
  const t=k.st,n=k.name,milk=kitFeedsOnMilk(),cost=kind==='pet'||kind==='treat'||kind==='water'?0:1;
  if(s.ap<cost){toast('Not enough energy left today. Tap the bed to sleep.');return;}
  switch(kind){
    case 'pet':if(t.petDay!==s.day){t.petDay=s.day;t.pets=0;}if(t.pets<5){t.pets++;t.bond=clamp(t.bond+2);}break;
    case 'feed':
      if(milk){if(s.inv.milk<=0){toast('No kitten milk left. The corner shop sells it.');return;}s.inv.milk--;t.food=clamp(t.food+45);t.water=clamp(t.water+20);L.health=clamp(L.health+3);log('You give '+n+' a little bottle of kitten milk. Tiny paws knead the air.');}
      else{if(s.pantry<=0){toast('The kitchen is out of cat food. Buy a bag at the corner shop.');return;}s.pantry--;t.food=clamp(t.food+40);L.health=clamp(L.health+2);log(n+' gets a small bowl of food from the kitchen and eats it with both front paws in the bowl.');}
      break;
    case 'water':t.water=clamp(t.water+50);log('Fresh water for '+n+'. A tiny pink tongue, very busy.');break;
    case 'play':t.fun=clamp(t.fun+25);t.bond=clamp(t.bond+4);L.social=clamp(L.social+3);log(n+' bats at the feather, falls over, and bats at it again.');break;
    case 'cuddle':t.bond=clamp(t.bond+8);t.fun=clamp(t.fun+5);L.social=clamp(L.social+3);log('You cuddle '+n+'. A purr no louder than a ticking watch.');break;
    case 'brush':t.clean=clamp(t.clean+30);t.bond=clamp(t.bond+2);L.health=clamp(L.health+1);log('A soft brush for '+n+'. The fluff stands up even more afterwards.');break;
    case 'treat':if(s.inv.treats<=0)return;s.inv.treats--;t.food=clamp(t.food+8);t.bond=clamp(t.bond+5);L.social=clamp(L.social+2);log(n+' takes a treat, very seriously.');break;
    default:return;
  }
  s.ap-=cost;bump(kind==='feed'||kind==='water'?kind:'kitcare');save();render();cueKit(i,kind);
}
function cueKit(i,kind,ent){
  const e=ent||mom.kits[i];if(!e||reducedMotion)return;
  const sc=Math.max(e.sc||.3,.3),hold=(ms,x,y)=>{const t={x:x===undefined?e.x:x,y:y===undefined?e.y:y};e.task=t;setTimeout(()=>{if(e.task===t)e.task=null;},ms);};
  const hearts=n=>spawnFx('heart',e.x,e.y-140*(e.sc||.3)-6,n||3);
  switch(kind){
    case 'pet':SFX.purr(1500);hold(1600);hearts(3);break;
    case 'water':{SFX.pourWater();const p=clampFloor(SPOTS.water.x+26,SPOTS.water.y+10);hold(4200,p[0],p[1]);setTimeout(()=>{SFX.slurp();hearts(2);},2600);break;}
    case 'feed':
      if(e.hid===undefined&&kitFeedsOnMilk()){hold(3000);const bx=e.x-16,by=e.y-4;spawnOverlay('<g transform="translate('+bx.toFixed(1)+' '+by.toFixed(1)+') scale(.7) rotate(-35)"><rect x="-8" y="-40" width="16" height="40" rx="5" fill="#fff" opacity=".9"/><rect x="-6" y="-30" width="12" height="26" rx="3" fill="#f3e3b1"/><rect x="-4" y="-50" width="8" height="12" rx="3" fill="#e9a3ad"/></g>',2900);SFX.slurp();setTimeout(()=>hearts(3),2400);}
      else{SFX.rattle();spawnOverlay('<g transform="translate('+SPOTS.food.x+' '+(SPOTS.food.y-58)+')"><g class="pouring"><rect x="-12" y="-44" width="24" height="40" rx="4" fill="#c98b4e"/><rect x="-12" y="-14" width="24" height="10" fill="#8a5a3a"/><circle cx="0" cy="-30" r="5" fill="#f3e3b1"/></g>'+[0,1,2,3,4,5].map(j=>'<circle class="kibble" cx="'+(-8+j*3.5)+'" cy="-2" r="2.4" fill="#6b4426" style="animation-delay:'+(.25+j*.12)+'s"/>').join('')+'</g>',1500);
        const p=clampFloor(SPOTS.food.x+26,SPOTS.food.y+10);hold(6500,p[0],p[1]);setTimeout(()=>{e.dir=1;SFX.crunch();},3200);setTimeout(()=>hearts(3),4800);}
      break;
    case 'play':{hold(2800);spawnOverlay('<g transform="translate('+(e.x+4).toFixed(1)+' '+(e.y-70*sc).toFixed(1)+')"><g class="feather"><line x1="0" y1="0" x2="12" y2="46" stroke="#8a6353" stroke-width="3"/><path d="M0 0 C -16 -20, -8 -48, 4 -64 C 16 -48, 12 -20, 0 0 Z" fill="#f3b354"/></g></g>',2800);
      [0,650,1300,1950].forEach((ms,j)=>setTimeout(()=>{e.jump=.45;if(j%2)SFX.mew();else SFX.pop();},ms));setTimeout(()=>hearts(2),2400);break;}
    case 'cuddle':SFX.purr(3000);hold(3200);spawnOverlay('<g transform="translate('+e.x.toFixed(1)+' '+(e.y-30*sc).toFixed(1)+') scale('+(sc*.8).toFixed(3)+')"><g class="arms"><path d="M-150 200 C -150 90, -110 40, -44 18" stroke="#6a5acd" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M150 200 C 150 90, 110 40, 44 18" stroke="#6a5acd" stroke-width="34" stroke-linecap="round" fill="none"/><circle cx="-44" cy="18" r="19" fill="#e6b89c"/><circle cx="44" cy="18" r="19" fill="#e6b89c"/></g></g>',3300);setTimeout(()=>hearts(4),900);break;
    case 'brush':SFX.swish();setTimeout(()=>SFX.sparkle(),1600);hold(2600);spawnOverlay('<g transform="translate('+e.x.toFixed(1)+' '+(e.y-70*sc).toFixed(1)+') scale('+(sc*.8).toFixed(3)+')"><g class="brushing"><rect x="-7" y="-46" width="14" height="34" rx="6" fill="#8a6353"/><rect x="-24" y="-14" width="48" height="16" rx="7" fill="#d9b8a0"/></g></g>',2600);setTimeout(()=>spawnFx('spark',e.x,e.y-40,4),600);break;
    case 'treat':{hold(2000);const tx=e.x-14,ty=e.y-2;spawnOverlay('<g transform="translate('+tx.toFixed(1)+' '+ty.toFixed(1)+') scale(.6)"><path d="M-12 0 Q 0 -9 12 0 Q 0 9 -12 0 Z M12 0 l 8 -6 l 0 12 Z" fill="#c98b4e"/></g>',1500);SFX.jingle();setTimeout(()=>SFX.crunch(),900);setTimeout(()=>hearts(3),1600);break;}
  }
}
function cueFor(id){
  if(reducedMotion)return;
  const s=state,top=catTop(),cx=anim.x,cy=anim.y,st=stageOf(s);
  switch(id){
    case 'feed':
      if(st==='baby'){enqueue([walkTo(CATSPOT.eat),{t:'wait',ms:2800,dir:-1,bob:true,on:()=>SFX.slurp()},{t:'wait',ms:500,on:()=>{hideProp();spawnFx('heart',CATSPOT.eat.x,catTop(),3);}}],{interrupt:true});showProp('bottle',SPOTS.food.x-10,SPOTS.food.y-6);}
      else{SFX.rattle();spawnOverlay('<g transform="translate('+SPOTS.food.x+' '+(SPOTS.food.y-58)+')"><g class="pouring"><rect x="-12" y="-44" width="24" height="40" rx="4" fill="#c98b4e"/><rect x="-12" y="-14" width="24" height="10" fill="#8a5a3a"/><circle cx="0" cy="-30" r="5" fill="#f3e3b1"/></g>'+[0,1,2,3,4,5].map(i=>'<circle class="kibble" cx="'+(-8+i*3.5)+'" cy="-2" r="2.4" fill="#6b4426" style="animation-delay:'+(.25+i*.12)+'s"/>').join('')+'</g>',1500);
        enqueue([{t:'wait',ms:1300},walkTo(CATSPOT.eat),{t:'wait',ms:2600,dir:-1,bob:true,on:()=>SFX.crunch()},{t:'wait',ms:600,on:()=>spawnFx('heart',CATSPOT.eat.x,catTop(),3)}],{interrupt:true});}
      break;
    case 'water':SFX.pourWater();spawnOverlay('<g transform="translate('+(SPOTS.water.x+6)+' '+(SPOTS.water.y-62)+')"><g class="pouring"><path d="M-14 -40 h 24 v 32 a6 6 0 0 1 -6 6 h -12 a6 6 0 0 1 -6 -6 Z" fill="#cfd8e3"/><path d="M10 -36 q 12 4 10 16" stroke="#cfd8e3" stroke-width="4" fill="none"/></g><rect class="stream" x="-14" y="-4" width="5" height="52" rx="2" fill="#7fb0e6"/></g>',1500);
      enqueue([{t:'wait',ms:1300},walkTo(CATSPOT.drink),{t:'wait',ms:2400,dir:-1,bob:true,on:()=>SFX.slurp()}],{interrupt:true});break;
    case 'litterbox':SFX.scrape();spawnOverlay('<g transform="translate('+SPOTS.litter.x+' '+(SPOTS.litter.y-50)+')"><g class="scooping"><rect x="-4" y="-56" width="8" height="40" rx="3" fill="#8a9aa7"/><path d="M-18 -18 h 36 l -6 16 h -24 Z" fill="#b8c6d1"/></g></g>',2300);
      setTimeout(()=>spawnFx('spark',SPOTS.litter.x,SPOTS.litter.y-60,4),900);
      enqueue([{t:'wait',ms:2200}].concat(pottySteps()),{interrupt:true});break;
    case 'treat':{const p=randomFloor();SFX.jingle();
      enqueue([{t:'walk',x:p[0]-20,y:p[1]},{t:'wait',ms:1600,dir:-1,bob:true,on:()=>SFX.crunch()},{t:'wait',ms:700,on:()=>{hideProp();spawnFx('heart',p[0],catTop(),4);}}],{interrupt:true});showProp('treat',p[0],p[1]-4);break;}
    case 'feather':{const p=randomFloor();const fx=p[0],fy=p[1];
      enqueue([{t:'walk',x:fx+(fx>cx?-36:36),y:fy},{t:'jump',x:fx,y:fy,h:85,on:()=>SFX.chirp()},{t:'jump',x:fx+24,y:fy,h:95},{t:'jump',x:fx-20,y:fy,h:85,on:()=>SFX.chirp()},{t:'wait',ms:800,on:()=>{hideProp();spawnFx('heart',fx,catTop(),3);}}],{interrupt:true});showProp('feather',fx,fy,95);break;}
    case 'cuddle':{const sc=catScale();SFX.purr(3200);
      spawnOverlay('<g transform="translate('+cx.toFixed(1)+' '+(cy-30*sc).toFixed(1)+') scale('+sc.toFixed(3)+')"><g class="arms"><path d="M-150 200 C -150 90, -110 40, -44 18" stroke="#6a5acd" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M150 200 C 150 90, 110 40, 44 18" stroke="#6a5acd" stroke-width="34" stroke-linecap="round" fill="none"/><circle cx="-44" cy="18" r="19" fill="#e6b89c"/><circle cx="44" cy="18" r="19" fill="#e6b89c"/></g></g>',3300);
      setTimeout(()=>spawnFx('heart',cx,catTop(),5),900);enqueue([{t:'wait',ms:3200,sy:.95}],{interrupt:true});break;}
    case 'brush':{const sc=catScale();SFX.swish();setTimeout(()=>SFX.swish(),900);setTimeout(()=>SFX.sparkle(),1800);
      spawnOverlay('<g transform="translate('+cx.toFixed(1)+' '+(cy-62*sc).toFixed(1)+') scale('+sc.toFixed(3)+')"><g class="brushing"><rect x="-7" y="-46" width="14" height="34" rx="6" fill="#8a6353"/><rect x="-24" y="-14" width="48" height="16" rx="7" fill="#d9b8a0"/><path d="M-16 2 v7 M-8 2 v7 M0 2 v7 M8 2 v7 M16 2 v7" stroke="#6b4426" stroke-width="2"/></g></g>',2600);
      setTimeout(()=>spawnFx('spark',cx,top,5),600);enqueue([{t:'wait',ms:2600,sx:1.05}],{interrupt:true});break;}
    case 'nest':case 'social':SFX.chirp();spawnFx('heart',SPOTS.nest.x,SPOTS.nest.y-40,4);break;
    case 'work':SFX.patter();enqueue([walkTo(CATSPOT.bed),{t:'wait',ms:4000,pose:'sleep'}],{interrupt:true});break;
    default:SFX.chirp();
  }
}
