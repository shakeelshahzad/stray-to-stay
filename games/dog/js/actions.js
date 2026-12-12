'use strict';
/* Care actions and the day cycle (endDay, births). */
/* ---------- actions ---------- */
const ACTIONS=[
  {id:'feed',inScene:true,ap:1,label:s=>stageOf(s)==='baby'?'Bottle-feed':'Fill the food bowl',sub:s=>stageOf(s)==='baby'?(s.kitchen.milk+' bottles in the kitchen'):(s.kitchen.food+' meals in the kitchen'),
   can:s=>stageOf(s)==='baby'?s.kitchen.milk>0:s.kitchen.food>0,why:s=>stageOf(s)==='baby'?'The kitchen is out of puppy milk. The corner shop sells it by the crate.':'The kitchen is out of dog food. Buy a bag or a sack at the corner shop.',
   run:s=>{if(stageOf(s)==='baby'){s.kitchen.milk--;s.stats.food=clamp(s.stats.food+45);log('You warm a bottle in the kitchen. '+s.name+' drinks the whole thing, paws pushing at your hand.');}
     else{s.kitchen.food--;s.stats.food=clamp(s.stats.food+40);log('One scoop from the kitchen sack. '+s.name+' empties the bowl in under a minute and licks it across the floor.');}
     s.stats.bond=clamp(s.stats.bond+2);s.dayBond++;}},
  {id:'water',inScene:true,ap:1,label:'Fresh water',sub:'Free. Water +50',can:()=>true,run:s=>{s.stats.water=clamp(s.stats.water+50);log('You rinse the bowl and refill it. '+s.name+' laps at it straight away, loudly.');}},
  {id:'kitchen',ap:0,label:'Kitchen',sub:s=>s.kitchen.food+' meals and '+s.kitchen.milk+' milk stored',can:()=>true,run:()=>{openKitchen();return 'defer';}},
  {id:'laser',ap:1,label:'Catch the treat',sub:'Mini-game. Fun up to +45',can:()=>true,run:()=>{openLaser();return 'defer';}},
  {id:'string',ap:1,label:'Ball on a string',sub:s=>'Mini-game. Catch chance '+Math.round(catchChance(s)*100)+'%',can:()=>true,run:()=>{openString();return 'defer';}},
  {id:'cuddle',inScene:true,ap:1,label:'Cuddle',sub:'Trust +8, fun +6',can:()=>true,
   run:s=>{const shy=s.stats.bond<20;s.stats.bond=clamp(s.stats.bond+(shy?4:8));s.stats.fun=clamp(s.stats.fun+6);s.dayBond++;
     log(shy?s.name+' goes stiff in your arms, then slowly leans in. Trust takes time.':s.name+' wriggles into your lap and licks your chin until you give up.');}},
  {id:'treat',inScene:true,ap:0,label:'Give a treat',sub:s=>s.inv.treats+' treats. Food +8, trust +5',can:s=>s.inv.treats>0,why:()=>'No treats left. The corner shop sells them.',
   run:s=>{s.inv.treats--;s.stats.food=clamp(s.stats.food+8);s.stats.bond=clamp(s.stats.bond+5);s.dayBond++;log('A treat. '+s.name+' sits before you even ask, and takes it very gently.');}},
  {id:'brush',inScene:true,ap:1,label:'Brush her coat',sub:'Clean +25, trust +2',can:()=>true,run:s=>{s.stats.clean=clamp(s.stats.clean+25);s.stats.bond=clamp(s.stats.bond+2);s.dayBond++;log('Brushing. Enough loose fur comes off to make a second, smaller dog.');}},
  {id:'litterbox',inScene:true,ap:1,label:'Clean the pad',sub:'Clean +30',can:()=>true,run:s=>{s.stats.clean=clamp(s.stats.clean+30);log('Fresh pad down, floor mopped. '+s.name+' inspects your work and approves.');}},
  {id:'nest',inScene:true,ap:1,label:'Tidy the nest',sub:'Puppies need a clean, warm bed',show:s=>!!s.litter,can:()=>true,
   run:s=>{s.litter.clean=clamp(s.litter.clean+35);log('You change the blankets in the nest while '+s.name+' supervises from an inch away.');}},
  {id:'social',inScene:true,ap:1,label:'Handle the puppies',sub:'Gets them used to people',show:s=>!!s.litter&&s.day-s.litter.born>=2,can:()=>true,
   run:s=>{s.litter.social=clamp(s.litter.social+18);log('You hold each puppy for a minute. They squeak, then settle, then fall asleep in your palm.');}},
  {id:'walk',ap:1,label:'Take her for a walk',sub:'A proper walk outside. Fun +25, trust +5',can:()=>true,run:s=>{if(stageOf(s)==='baby'){openWalk();return 'defer';}openWalk3();return 'walk3';}},
  {id:'visit',ap:1,label:'Visit the neighbours',sub:s=>stageOf(s)==='baby'?'From 2 months old':'Their dogs want to play. Fun +25',can:s=>stageOf(s)!=='baby',why:()=>'She is too small to play with big dogs yet. Wait until she is 2 months old.',run:()=>{openVisit();return 'defer';}},
  {id:'work',ap:2,label:'Work a shift',sub:'+25 coins',can:()=>true,run:s=>{s.money+=25;log('A shift at the café. '+s.name+' waits by the door until you are back.');}},
  {id:'bath',ap:1,label:'Bath time',sub:'Wash, dry and wrap. Clean up to +40',can:()=>true,run:()=>{openBath();return 'defer';}},
  {id:'vet',ap:1,label:'Visit the vet',sub:'Check-up, vaccine, spay',can:()=>true,run:()=>{openVet();return 'defer';}},
  {id:'shop',ap:0,label:'Corner shop',sub:'Bulk food, treats, toys, upgrades',can:()=>true,run:()=>{openShop();return 'defer';}}
];
function doAction(a){
  const s=state;if(s.phase!=='home'||bedtime)return;
  if(a.can&&!a.can(s)){toast(a.why?a.why(s):'Not possible right now.');return;}
  if(s.ap<a.ap){toast('No energy left today. Tap her bed to end the day.');return;}
  const r=a.run(s);if(r==='walk3')return;/* the 3D walk counts and pays only once she is home */
  if(r!=='defer'){s.ap-=a.ap;render();save();if(!state.__real)cueFor(a.id);else{const e=entOf(state.__inf);if(e)spawnFx('heart',e.x,e.y-30,3);}missionEvent(a.id);return;}
  missionEvent(a.id);render();save();
}

/* ---------- day cycle ---------- */
function endDay(){
  if(state.__real)endSubject();
  const s=state,st=stageOf(s),n=s.name;
  missionEvent('needsDay',s.stats.food>=50&&s.stats.water>=50&&s.stats.fun>=50&&s.stats.clean>=50&&s.health>=50);
  missionEvent('healthDay',s.health>70);
  if(s.litter){const L=s.litter,lage=s.day-L.born;L.kittens.forEach(k=>{const p=ensurePupStats(k);
    p.food=clamp(p.food-30+(lage<10?(s.stats.food>=35?34:12):(s.kitchen.food>0?30:6)));
    p.water=clamp(p.water-25+(lage<5?18:14));p.fun=clamp(p.fun-12+(lage>=5?6:8));p.clean=clamp(p.clean-12+6);
    p.health=clamp(p.health+((p.food<20||p.water<20)?-8:(p.food>=50&&p.water>=50?4:0))+(L.clean<30?-4:0));});}
  s.household.forEach(h=>{const p=ensurePupStats(h);p.food=clamp(p.food-30+(s.kitchen.food>0?28:6));p.water=clamp(p.water-25+16);p.fun=clamp(p.fun-12+6);p.clean=clamp(p.clean-10+5);
    p.health=clamp(p.health+((p.food<20||p.water<20)?-6:(p.food>=50&&p.water>=50?3:0)));h.bond=p.bond;});
  const preg=!!s.pregnant;
  const foodDecay=({baby:35,kitten:30,young:27,adult:25})[st]+(preg?10:0)+(s.litter?8:0);
  s.stats.food=clamp(s.stats.food-foodDecay);
  s.stats.water=clamp(s.stats.water-28);
  const bedLvl=s.bed||0,litLvl=s.litterLvl||0;
  s.stats.fun=clamp(s.stats.fun-(st==='baby'?10:16)+(s.post?4:0)+[0,3,6][bedLvl]);
  s.stats.clean=clamp(s.stats.clean-[12,8,4][litLvl]);
  s.stats.bond=clamp(s.stats.bond-(s.dayBond>0?1:5));
  let h=0;const notes=[];
  if(s.stats.food<20){h-=12;notes.push('went to bed hungry');}else if(s.stats.food<40)h-=4;
  if(s.stats.water<20){h-=12;notes.push('had an empty water bowl');}else if(s.stats.water<40)h-=4;
  if(s.stats.clean<25){h-=4;notes.push('is living in a dirty space');}
  if(s.stats.fun<20){h-=2;notes.push('is bored and restless');}
  if(s.stats.food>=50&&s.stats.water>=50)h+=6;
  if(s.stats.clean>=40&&s.stats.fun>=40)h+=2;
  if(s.sick)h-=7;
  s.health=clamp(s.health+h+[0,3,6][bedLvl]);
  if(s.litter){
    const L=s.litter,lage=s.day-L.born;L.clean=clamp(L.clean-(s.kittenBed?12:22));if(s.kittenBed)L.health=clamp(L.health+5);
    /* the mother does her share: washing, nursing, and later teaching */
    L.clean=clamp(L.clean+6);if(lage>=5)L.social=clamp(L.social+3);if(s.stats.food>=50)L.health=clamp(L.health+3);
    if(lage>=7){const need=Math.ceil(L.kittens.length/2);if(s.kitchen.food>=need)s.kitchen.food-=need;else{s.kitchen.food=0;L.health=clamp(L.health-8);log('The puppies are on solid food now, and the kitchen ran out. They cried half the night.','bad');}}
    if(chance(.4))log(rnd(MOTHER_CARE)(n));
    if(s.stats.food<35){L.health=clamp(L.health-15);log('The puppies cried for milk in the night. '+n+' cannot nurse well when she is hungry herself.','bad');}
    if(L.clean<30){L.health=clamp(L.health-10);log('The nest is soiled and cold. The puppies huddle together.','bad');}
    if(L.clean>=50&&s.stats.food>=50)L.health=clamp(L.health+8);
    if(L.health<=15){s.money=Math.max(0,s.money-40);L.health=60;log('You rush the puppies to the night vet. Fluids and a heat lamp, 40 coins. They pull through.','bad');}
  }
  if(s.household.length){const need=s.household.length;if(s.kitchen.food>=need)s.kitchen.food-=need;else{const short=need-s.kitchen.food;s.kitchen.food=0;s.money=Math.max(0,s.money-4*short);log('The kitchen ran out, so you bought tins at the late shop for the other dogs. '+(4*short)+' coins.','bad');}}
  s.day++;s.ap=s.apMax;s.dayBond=0;s.dayPlay=0;
  oldAgeNight();
  /* a dog that grows into the next size takes off an outfit not owned in that size; the old size stays owned */
  allDogs(s).forEach(d=>{const w=d.look&&d.look.wear;if(!w||w==='none'||s.clothes[dogSize(s,d)].indexOf(w)>-1)return;d.look=Object.assign({},d.look,{wear:'none'});
    log((d===s?n:d.name)+' has outgrown '+(d!==s&&d.sex==='boy'?'his':'her')+' '+(WWEAR[w]||w).toLowerCase()+'. It is folded away for a smaller dog.');});
  if(s.cooldown>0)s.cooldown--;
  const newSt=stageOf(s);
  if(newSt!==st&&STAGE_TEXT[newSt])log(STAGE_TEXT[newSt](n),'story');
  s.household.forEach(h=>{const ag=s.day-h.born;if(ag===30)log(h.name+' is six months old: long legs, big paws, no sense.','story');if(ag===60)log(h.name+' is a grown dog now. Where did the time go?','story');});
  if(s.litter){const ag=s.day-s.litter.born;if(ag===5)log('The puppies are a month old. Their eyes are open and they wobble out of the nest after '+n+'.','story');if(ag===10)log('Two months old. The puppies race round the room and eat from the bowls now.','story');if(ag===PUP_DAYS-2)log('In two days the puppies will be three months old. Time to decide where each one will live.','story');}
  if(notes.length)log(n+' '+notes.join(', ')+'.','bad');
  if(!s.vaccinated&&newSt!=='baby'&&!s.sick&&chance(.08)){s.sick=true;log(n+' is coughing and her nose is runny. Without her vaccine she has caught something. The vet can help.','bad');}
  if(s.pregnant&&s.day-s.pregnant.since>=GESTATION){birth();}
  else if(s.pregnant){const left=GESTATION-(s.day-s.pregnant.since);if(left===5||left===1)log(n+' is digging a nest in the laundry pile. About '+(left===1?'a day':'a week')+' to go.','story');}
  if(s.litter&&s.day-s.litter.born>=PUP_DAYS){s.health<=0?gameOver():openDecision();render();save();return;}
  if(!s.pregnant&&!s.litter&&!s.spayed&&s.sex!=='boy'&&newSt==='adult'&&s.cooldown<=0&&s.stats.bond>=50&&chance(.25)){
    s.pregnant={since:s.day};
    log('A handsome lurcher from two doors down has been visiting the garden fence, and '+n+' has been whining at the back door at night. The vet confirms it: puppies are on the way, in about two months.','story');
  }
  maybeEvent(s);
  const pool=EVENTS.filter(e=>!e.stage||e.stage===newSt);
  if(chance(.5)){const tot=pool.reduce((a,e)=>a+e.w,0);let r=Math.random()*tot;for(const e of pool){r-=e.w;if(r<=0){e.fx(s);log(e.text(n));break;}}}
  if(s.health<=0){gameOver();return;}
  if(!s.pregnant&&!s.litter&&mainAge(s)>=s.lifespan){s.deaths.push({name:s.name,age:ageText(s),main:true});render();save();openDeath();return;}
  if(s.health<30)log(n+' looks thin and listless. She needs real care today.','bad');
  render();save();openDeath();
  enqueue([walkTo(DOGSPOT.bed),{t:'wait',ms:4000,pose:'sleep'}],{interrupt:true});
}
function birth(){
  const s=state;s.pregnant=null;s.litters++;
  const count=2+Math.floor(Math.random()*4);
  const names=PUP_NAMES.slice().sort(()=>Math.random()-.5);
  const pups=[],coats=PUP_FURS.slice().sort(()=>Math.random()-.5);
  for(let i=0;i<count;i++)pups.push({fur:coats[i%coats.length],bond:0,sex:chance(.5)?'girl':'boy',name:names[i],stats:{food:80,water:80,fun:50,clean:80,bond:0,health:85}});
  s.litter={kittens:pups,born:s.day,clean:80,social:10,health:85};
  const girls=pups.filter(p=>p.sex==='girl').length,boys=count-girls;
  log(s.name+' gave birth in the night, in the laundry pile, on your good jumper. '+count+' puppies: '+girls+(girls===1?' girl':' girls')+' and '+boys+(boys===1?' boy':' boys')+'. She looks at you like she did it on purpose.','story');
  openNaming();
}
function sexTag(p){return '<span class="sex '+p.sex+'">'+(p.sex==='girl'?'♀ girl':'♂ boy')+'</span>';}
function openNaming(){
  const s=state,L=s.litter;
  let html='<h2>'+L.kittens.length+' puppies</h2><p>You wake to a sound like tiny hinges. In the laundry pile, '+esc(s.name)+' is curled around '+L.kittens.length+' damp, squeaking puppies. She looks up at you, exhausted and proud.</p><p>Each one needs a name. They stay with their mother for three months, and she will feed, wash and teach them. Then you decide where each one goes.</p>';
  L.kittens.forEach((k,i)=>{html+='<div class="pup-card"><svg viewBox="-90 -110 180 160">'+dogSVG(k.fur,'sleep',{pose:'sleep',look:k.look})+'</svg><div><label for="pn'+i+'" style="margin:0 0 4px">Puppy '+(i+1)+sexTag(k)+'</label><input type="text" id="pn'+i+'" value="'+esc(k.name)+'" maxlength="14"></div></div>';});
  html+='<div class="row"><button class="btn primary" data-do="name">Welcome them</button></div>';
  openModal(html,{name:()=>{L.kittens.forEach((k,i)=>{const el=$('#pn'+i);const v=el?el.value.trim():'';if(v)k.name=v.slice(0,14);});
    log('Their names: '+L.kittens.map(k=>k.name+' ('+k.sex+')').join(', ')+'.','story');closeModal();render();save();openDeath();}});
}
/* ---------- old age ---------- */
/* After s.day++: household dogs at or past their lifespan leave the room tonight; the pop-ups show in the morning. */
function oldAgeNight(){
  const s=state,gone=s.household.filter(h=>s.day-h.born>=h.lifespan);if(!gone.length)return;
  const cur=sel.charAt(0)==='h'?s.household[+sel.split(':')[1]]:null;
  gone.forEach(h=>s.deaths.push({name:h.name,age:ageText({__pupAge:s.day-h.born}),main:false}));
  s.household=s.household.filter(h=>gone.indexOf(h)<0);
  if(cur)sel=s.household.indexOf(cur)>-1?'h:'+s.household.indexOf(cur):'main';
}
/* Shows the oldest unanswered death, unless another pop-up (naming, the 3-month choice) is open; that one calls back here when it closes. */
function openDeath(){
  const s=state,d=s.deaths&&s.deaths[0];if(!d||s.phase!=='home'||$('#modal').classList.contains('open'))return;
  if(d.heir){openHeir();return;}
  const n=esc(d.name);
  openModal('<h2>Goodbye, '+n+'</h2><p>'+n+' had a long and happy life with you. Last night, curled up warm in bed, '+n+' passed away peacefully in their sleep, of old age. '+n+' was very loved.</p><p>How would you like to say goodbye?</p><div class="row"><button class="btn primary" data-do="grave">Dig a grave</button><button class="btn" data-do="away">Throw it away</button></div>',
    {grave:()=>{log('You dug a little grave in a sunny spot in the garden for '+d.name+'. '+d.name+' was '+d.age+' old.','story');deathDone(d);},
     away:()=>{log('You said a quiet goodbye to '+d.name+'.');deathDone(d);}});
}
function deathDone(d){
  const s=state;closeModal();
  if(!d.main){s.deaths.shift();render();save();openDeath();return;}
  if(s.household.length){d.heir=true;save();openHeir();return;}
  s.deaths=[];s.phase='over';save();
  openModal('<h2>Thank you</h2><p>Thank you for giving '+esc(d.name)+' such a warm and loving home, all the way to the very end.</p><div class="row"><button class="btn primary" data-do="restart">Start over</button></div>',{restart:()=>{state=newState();closeModal();render();save();}});
}
/* After the main dog dies: a household dog becomes the main dog, or the player starts over. */
function openHeir(){
  const s=state;
  let html='<h2>Who will be the dog of the house?</h2><p>The house feels quiet. Choose one of your dogs to take the lead, or start a new story.</p><div class="row">';
  s.household.forEach((h,i)=>{html+='<button class="btn primary" data-do="heir'+i+'">'+esc(h.name)+'</button>';});
  html+='<button class="btn" data-do="restart">Start over</button></div>';
  const hd={restart:()=>{state=newState();closeModal();render();save();}};
  s.household.forEach((h,i)=>{hd['heir'+i]=()=>promote(i);});
  openModal(html,hd);
}
/* Household dogs count as spayed, so the new main dog is too. Coins, home, journal and the day stay as they are. */
function promote(i){
  const s=state,h=s.household[i],t=ensurePupStats(h);
  s.name=h.name;s.fur=h.fur;s.look=h.look;s.sex=h.sex||'girl';s.vaccinated=!!h.vaccinated;s.sick=!!h.sick;
  s.stats={food:t.food,water:t.water,fun:t.fun,clean:t.clean,bond:t.bond};s.health=t.health;s.lifespan=h.lifespan;s.bornDay=h.born;
  s.spayed=true;s.pregnant=null;s.litters=0;s.cooldown=0;
  s.household.splice(i,1);s.deaths=[];sel='main';
  log(h.name+' is the dog of the house now.','story');
  closeModal();render();save();
}
function gameOver(){
  const s=state;s.phase='over';save();
  openModal('<h2>The clinic calls</h2><p>'+esc(s.name)+' stopped eating and would not lift her head. You carried her to the clinic in the rain, the same rain she came from.</p><p>She will live. But the rescue group has decided she needs a home that can keep up with her, and they have found one. You get to say goodbye.</p><p>Day '+s.day+'. You made it to '+ageText(s)+' old.</p><div class="row"><button class="btn primary" data-do="restart">Start over</button></div>',{restart:()=>{state=newState();closeModal();render();save();}});
}

