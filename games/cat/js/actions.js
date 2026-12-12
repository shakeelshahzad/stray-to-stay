'use strict';
/* Care actions and the day cycle (endDay, births, naming). */
/* ---------- actions ---------- */
const ACTIONS=[
  {id:'feed',inScene:true,ap:1,label:s=>stageOf(s)==='baby'?'Bottle-feed':'Fill the food bowl',sub:s=>stageOf(s)==='baby'?(s.inv.milk+' kitten milk left'):(s.pantry+' meals in the kitchen'),
   can:s=>stageOf(s)==='baby'?s.inv.milk>0:s.pantry>0,why:s=>stageOf(s)==='baby'?'No kitten milk left. Buy some at the corner shop.':'The kitchen is out of cat food. Buy a bag at the corner shop.',
   run:s=>{if(stageOf(s)==='baby'){s.inv.milk--;s.stats.food=clamp(s.stats.food+45);log(s.name+' drinks the whole bottle, paws kneading the air.');}
     else{s.pantry--;s.stats.food=clamp(s.stats.food+40);log(s.name+' crunches through the bowl and licks it clean.');}
     s.stats.bond=clamp(s.stats.bond+2);s.dayBond++;}},
  {id:'water',inScene:true,ap:1,label:'Fresh water',sub:'Free. Water +50',can:()=>true,run:s=>{s.stats.water=clamp(s.stats.water+50);log('You rinse the bowl and refill it. '+s.name+' laps at it straight away.');}},
  {id:'laser',ap:1,label:'Chase the light',sub:'Mini-game. Fun up to +45',can:()=>true,run:()=>{openLaser();return 'defer';}},
  {id:'feather',inScene:true,ap:1,label:'Feather wand',sub:s=>s.inv.toys>0?'Fun +22, trust +4':'Needs a toy from the shop',can:s=>s.inv.toys>0,why:()=>'Buy a feather wand at the corner shop first.',
   run:s=>{s.stats.fun=clamp(s.stats.fun+22);s.stats.bond=clamp(s.stats.bond+4);s.dayBond++;log(s.name+' leaps for the feather, misses, lands in a heap, and tries again.');}},
  {id:'cuddle',inScene:true,ap:1,label:'Cuddle',sub:'Trust +8, fun +6',can:()=>true,
   run:s=>{const shy=s.stats.bond<20;s.stats.bond=clamp(s.stats.bond+(shy?4:8));s.stats.fun=clamp(s.stats.fun+6);s.dayBond++;
     log(shy?s.name+' stiffens in your hands, then slowly relaxes. Trust takes time.':s.name+' purrs into your chest and kneads your sweater into a mess.');}},
  {id:'treat',inScene:true,ap:0,label:'Give a treat',sub:s=>s.inv.treats+' treats. Food +8, trust +5',can:s=>s.inv.treats>0,why:()=>'No treats left. The corner shop sells them.',
   run:s=>{s.inv.treats--;s.stats.food=clamp(s.stats.food+8);s.stats.bond=clamp(s.stats.bond+5);s.dayBond++;log('A treat. '+s.name+' takes it from your fingers very gently.');}},
  {id:'brush',inScene:true,ap:1,label:'Brush her coat',sub:'Clean +25, trust +2',can:()=>true,run:s=>{s.stats.clean=clamp(s.stats.clean+25);s.stats.bond=clamp(s.stats.bond+2);s.dayBond++;log('Brushing. Enough loose fur comes off to make a second, smaller cat.');}},
  {id:'litterbox',inScene:true,ap:1,label:'Scoop the litter box',sub:'Clean +30',can:()=>true,run:s=>{s.stats.clean=clamp(s.stats.clean+30);log('Litter box scooped and refilled. '+s.name+' inspects your work and approves.');}},
  {id:'nest',inScene:true,ap:1,label:'Tidy the nest',sub:'Kittens need a clean, warm bed',show:s=>!!s.litter,can:()=>true,
   run:s=>{s.litter.clean=clamp(s.litter.clean+35);log('You change the blankets in the nest while '+s.name+' supervises from an inch away.');}},
  {id:'social',inScene:true,ap:1,label:'Handle the kittens',sub:'Gets them used to people',show:s=>!!s.litter&&s.day-s.litter.born>=2,can:()=>true,
   run:s=>{s.litter.social=clamp(s.litter.social+18);log('You hold each kitten for a minute. They squeak, then settle, then fall asleep in your palm.');}},
  {id:'string',ap:1,label:'Ball on a string',sub:'Mini-game. Dangle it and she leaps for it',can:()=>true,run:()=>{openString();return 'defer';}},
  {id:'neighbours',ap:1,label:'Visit the neighbours',sub:'A playdate with their cat. Fun +20',can:()=>true,run:()=>{openNeighbours();return 'defer';}},
  {id:'walk',ap:1,label:'Take her for a walk',sub:'A short stroll outside. Fun +25, trust +5',can:()=>true,run:()=>{if(stageOf(subView())==='baby'){openWalk();return 'defer';}openWalk3();return 'walk3';}},
  {id:'bath',ap:1,label:'Bath time',sub:'Wash, dry and wrap. Clean up to +40',can:()=>true,run:()=>{openBath();return 'defer';}},
  {id:'work',ap:2,label:'Work a shift',sub:'+25 coins',can:()=>true,run:s=>{s.money+=25;log('A shift at the café. '+s.name+' watches the door until you are back.');}},
  {id:'vet',ap:1,label:'Visit the vet',sub:'Check-up, vaccine, spay',can:()=>true,run:()=>{openVet();return 'defer';}},
  {id:'wardrobe',ap:0,label:'Wardrobe',sub:'Free collars and tags. Outfits from the shop',can:()=>true,run:()=>{openWardrobeList();return 'defer';}},
  {id:'shop',ap:0,label:'Corner shop',sub:'Milk, food, treats, toys',can:()=>true,run:()=>{openShop();return 'defer';}}
];
function doAction(a){
  const s=state;if(s.phase!=='home')return;
  if(a.can&&!a.can(s)){toast(a.why?a.why(s):'Not possible right now.');return;}
  if(s.ap<a.ap){toast('Not enough energy left today. Time for sleep.');return;}
  const r=a.run(s);if(r==='walk3')return;/* the 3D walk counts and pays only once she is home */
  bump(a.id);
  if(r!=='defer'){s.ap-=a.ap;render();save();cueFor(a.id);return;}
  render();save();
}

/* ---------- day cycle ---------- */
function endDay(){
  const s=state,st=stageOf(s),n=s.name;
  const good=['food','water','fun','clean'].every(k=>s.stats[k]>=50);s.counts=s.counts||{};s.counts.streak=good?(s.counts.streak||0)+1:0;s.counts.bestStreak=Math.max(s.counts.bestStreak||0,s.counts.streak);
  eventNight();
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
    const L=s.litter;L.momCare=0;
    const kd=s.day-L.born;
    L.kittens.forEach((k,i)=>{fixKitten(k,i);const t=k.st;t.food=clamp(t.food-22+(s.stats.food>=50&&kd<2*DAYS_PER_MONTH?15:0));t.water=clamp(t.water-(kd<2*DAYS_PER_MONTH?10:22));t.fun=clamp(t.fun-15);t.clean=clamp(t.clean-10);t.bond=clamp(t.bond-2);if(t.food<15)L.health=clamp(L.health-2);if(t.water<15)L.health=clamp(L.health-2);});L.clean=clamp(L.clean-(s.kittenBed?12:22));if(s.kittenBed)L.health=clamp(L.health+5);
    if(s.stats.food<35){L.health=clamp(L.health-15);log('The kittens cried for milk in the night. '+n+' cannot nurse well when she is hungry herself.','bad');}
    if(L.clean<30){L.health=clamp(L.health-10);log('The nest is soiled and cold. The kittens huddle together.','bad');}
    if(L.clean>=50&&s.stats.food>=50)L.health=clamp(L.health+8);
    if(L.health<=15){s.money=Math.max(0,s.money-40);L.health=60;log('You rush the kittens to the night vet. Fluids and a heat lamp, 40 coins. They pull through.','bad');}
  }
  if(s.household.length){s.money=Math.max(0,s.money-3*s.household.length);}
  s.household.forEach((c,i)=>{fixHH(c,i);const t=c.st;t.food=clamp(t.food-14);t.water=clamp(t.water-18);t.fun=clamp(t.fun-12);t.clean=clamp(t.clean-8);t.bond=clamp(t.bond-1);
    t.health=clamp(t.health+(t.food>=40&&t.water>=40?4:(t.food<20||t.water<20)?-5:0),25,100);});
  if(s.giftThanks>0&&chance(.5)){s.giftThanks--;s.inv.treats+=3;s.friends=(s.friends||0)+2;log('A thank-you parcel from the friend who took one of the kittens: three treats and a photo of the kitten asleep in a sock drawer.','good');}
  s.day++;s.ap=s.apMax;s.dayBond=0;s.dayPlay=0;
  oldAgeNight();
  allCats(s).forEach(c=>{const o=c.look&&c.look.outfit;if(!o||s.clothes[catSize(s,c)].indexOf(o.kind)>-1)return;c.look.outfit=null;
    log((c===s?n:c.name)+' has outgrown '+((c===s?s.sex:c.sex)==='m'?'his':'her')+' '+(OUTFITS[o.kind]||o.kind).toLowerCase()+'. It is folded away for a smaller cat.','',true);});
  if(s.cooldown>0)s.cooldown--;
  const newSt=stageOf(s);
  if(newSt!==st&&STAGE_TEXT[newSt])log(STAGE_TEXT[newSt](n),'story');
  if(notes.length)log(n+' '+notes.join(', ')+'.','bad');
  if(!s.vaccinated&&newSt!=='baby'&&!s.sick&&chance(.08)){s.sick=true;log(n+' is sneezing and her eyes are runny. Without her vaccine she has caught something. The vet can help.','bad');}
  if(s.pregnant&&s.day-s.pregnant.since>=GESTATION){birth();}
  else if(s.pregnant){const left=GESTATION-(s.day-s.pregnant.since);if(left===5||left===1)log(n+' is nesting in the wardrobe. About '+(left===1?'a day':'a week')+' to go.','story');}
  if(s.litter&&s.day-s.litter.born>=KITTEN_DECIDE){if(!s.litter.raised){s.litter.raised=true;bump('raised');}s.health<=0?gameOver():openAdoption();render();save();return;}
  if(s.sex!=='m'&&!s.pregnant&&!s.litter&&!s.spayed&&newSt==='adult'&&s.cooldown<=0&&s.stats.bond>=50&&chance(.25)){
    s.pregnant={since:s.day};
    log('A big grey tomcat has been lingering by the fence, and '+n+' has been singing at the window at night. The vet confirms it: kittens are on the way, in about two months.','story');
  }
  const pool=EVENTS.filter(e=>!e.stage||e.stage===newSt);
  if(chance(.5)){const tot=pool.reduce((a,e)=>a+e.w,0);let r=Math.random()*tot;for(const e of pool){r-=e.w;if(r<=0){e.fx(s);log(e.text(n));break;}}}
  if(s.health<=0){gameOver();return;}
  if(!s.pregnant&&!s.litter&&mainAge(s)>=s.lifespan){s.deaths.push({name:s.name,age:ageText(s),main:true});render();save();openDeath();return;}
  if(s.health<30)log(n+' looks thin and listless. She needs real care today.','bad');
  maybeEvent();
  render();save();openDeath();
  anim.x=CATSPOT.bed.x;anim.y=CATSPOT.bed.y;
  enqueue([{t:'wait',ms:3500,pose:'sleep'}],{interrupt:true});
}
function pickNames(n){const used=[state.name].concat(state.household.map(c=>c.name));const pool=KITTEN_NAMES.filter(x=>used.indexOf(x)<0).sort(()=>Math.random()-.5);return pool.slice(0,n);}
function birth(){
  const s=state;s.pregnant=null;s.litters++;
  const count=2+Math.floor(Math.random()*4);
  const names=pickNames(count);
  const coats=FUR_KEYS.slice().sort(()=>Math.random()-.5);
  const kittens=[];
  for(let i=0;i<count;i++)kittens.push({fur:coats[i%coats.length],sex:chance(.5)?'f':'m',name:names[i]||KITTEN_NAMES[i],st:newKitStats()});
  s.litter={kittens:kittens,born:s.day,clean:80,social:10,health:85,momCare:0,named:false};
  log(s.name+' gave birth in the night, in the wardrobe, on your good jumper. '+count+' kittens, all squeaking. She looks at you like she did it on purpose.','story');
  openNaming();
}
function openNaming(){
  const s=state,L=s.litter;if(!L)return;
  const girls=L.kittens.filter(k=>k.sex==='f').length,boys=L.kittens.length-girls;
  let html='<h2>'+L.kittens.length+' kittens!</h2><p>You wake to a sound like tiny hinges. In the wardrobe, on your good jumper, '+esc(s.name)+' is curled around '+L.kittens.length+' damp, squeaking kittens: '+(girls?girls+(girls===1?' girl':' girls'):'')+(girls&&boys?' and ':'')+(boys?boys+(boys===1?' boy':' boys'):'')+'.</p><p>Give each kitten a name. We picked one to start; change it if you like.</p>';
  L.kittens.forEach((k,i)=>{html+='<div class="kitten-card"><svg viewBox="-90 -110 180 160">'+catSVG(k.fur,'sleep',{pose:'sleep',noZ:true})+'</svg><div><div class="sex">It is a '+sexLabel(k)+', '+FURS[k.fur].label.replace(/^an? /,'')+'</div><input type="text" id="kn'+i+'" value="'+esc(k.name)+'" maxlength="14" aria-label="Name for kitten '+(i+1)+'" autocomplete="off"></div></div>';});
  html+='<p class="stagenote">For the next three months they need a clean nest, a well-fed mother, and gentle handling so they trust people. '+esc(s.name)+' will feed, wash and teach them herself.</p><div class="row"><button class="btn primary" data-do="named">These are their names</button></div>';
  openModal(html,{named:()=>{
    for(let i=0;i<L.kittens.length;i++){const v=$('#kn'+i).value.trim();if(!v){toast('Kitten '+(i+1)+' needs a name.');$('#kn'+i).focus();return;}}
    L.kittens.forEach((k,i)=>{k.name=$('#kn'+i).value.trim().slice(0,14);});L.named=true;
    log('The kittens have names: '+L.kittens.map(k=>k.name+' ('+(k.sex==='m'?'boy':'girl')+')').join(', ')+'.','story');
    closeModal();render();save();SFX.kits();openDeath();
  }},{lock:true});
}
/* ---------- old age ---------- */
/* After s.day++: household cats at or past their lifespan leave the room tonight; the pop-ups show in the morning. */
function oldAgeNight(){
  const s=state,gone=s.household.filter(c=>s.day-c.born>=c.lifespan);if(!gone.length)return;
  gone.forEach(c=>s.deaths.push({name:c.name,age:ageText({day:s.day-c.born-4}),main:false}));
  s.household=s.household.filter(c=>gone.indexOf(c)<0);mom.hh=[];selA=null;R3.key='';
}
/* Shows the oldest unanswered death, unless another pop-up (naming, the 3-month choice) is open; that one calls back here when it closes. */
function openDeath(){
  const s=state,d=s.deaths&&s.deaths[0];if(!d||s.phase!=='home'||$('#modal').classList.contains('open'))return;
  if(d.heir){openHeir();return;}
  const n=esc(d.name);
  openModal('<h2>Goodbye, '+n+'</h2><p>'+n+' had a long and happy life with you. Last night, curled up warm in bed, '+n+' passed away peacefully in their sleep, of old age. '+n+' was very loved.</p><p>How would you like to say goodbye?</p><div class="row"><button class="btn primary" data-do="grave">Dig a grave</button><button class="btn" data-do="away">Throw it away</button></div>',
    {grave:()=>{log('You dug a little grave in a sunny spot in the garden for '+d.name+'. '+d.name+' was '+d.age+' old.','story',true);deathDone(d);},
     away:()=>{log('You said a quiet goodbye to '+d.name+'.','',true);deathDone(d);}},{lock:true});
}
function deathDone(d){
  const s=state;closeModal();
  if(!d.main){s.deaths.shift();render();save();openDeath();return;}
  if(s.household.length){d.heir=true;save();openHeir();return;}
  s.deaths=[];s.phase='over';save();
  openModal('<h2>Thank you</h2><p>Thank you for giving '+esc(d.name)+' such a warm and loving home, all the way to the very end.</p><div class="row"><button class="btn primary" data-do="restart">Start over</button></div>',{restart:()=>{state=newState();closeModal();render();save();}},{lock:true});
}
/* After the main cat dies: a household cat becomes the main cat, or the player starts over. */
function openHeir(){
  const s=state;
  let html='<h2>Who will be the cat of the house?</h2><p>The house feels quiet. Choose one of your cats to take the lead, or start a new story.</p><div class="row">';
  s.household.forEach((c,i)=>{html+='<button class="btn primary" data-do="heir'+i+'">'+esc(c.name)+'</button>';});
  html+='<button class="btn" data-do="restart">Start over</button></div>';
  const h={restart:()=>{state=newState();closeModal();render();save();}};
  s.household.forEach((c,i)=>{h['heir'+i]=()=>promote(i);});
  openModal(html,h,{lock:true});
}
function promote(i){
  const s=state,c=s.household[i],t=c.st;
  s.name=c.name;s.fur=c.fur;s.sex=c.sex||'f';s.look=c.look||null;s.vaccinated=!!c.vaccinated;s.spayed=!!c.spayed;s.sick=!!c.sick;
  s.stats={food:t.food,water:t.water,fun:t.fun,clean:t.clean,bond:t.bond};s.health=t.health;s.lifespan=c.lifespan;s.bornDay=c.born;
  s.pregnant=null;s.litters=0;s.cooldown=0;
  s.household.splice(i,1);s.deaths.shift();
  R3.key='';mom.hh=[];selA=mom;
  log(c.name+' is the cat of the house now.','story',true);
  closeModal();render();save();openDeath();
}
function gameOver(){
  const s=state;s.phase='over';save();
  openModal('<h2>The clinic calls</h2><p>'+esc(s.name)+' stopped eating and would not lift her head. You carried her to the clinic in the rain, the same rain she came from.</p><p>She will live. But the rescue group has decided she needs a home that can keep up with her, and they have found one. You get to say goodbye.</p><p>Day '+s.day+'. You made it to '+ageText(s)+' old.</p><div class="row"><button class="btn primary" data-do="restart">Start over</button></div>',{restart:()=>{state=newState();closeModal();render();save();}});
}

