'use strict';
/* Care actions and the day cycle (endDay, litters, naming). */
/* ---------- actions ---------- */
const ACTIONS=[
  {id:'feed',inScene:true,ap:1,label:s=>stageOf(s)==='kit'?'Bottle-feed':'Fill the hay bowl',sub:s=>stageOf(s)==='kit'?(s.inv.milk+' kit milk in the shed'):(s.inv.food+' servings in the shed'),
   can:s=>stageOf(s)==='kit'?s.inv.milk>0:s.inv.food>0,why:s=>stageOf(s)==='kit'?'The feed shed has no kit milk. Order some from the feed store.':'The feed shed is out of hay. Order a sack from the feed store.',
   run:s=>{if(stageOf(s)==='kit'){s.inv.milk--;s.stats.food=clamp(s.stats.food+45);log(s.name+' drinks the whole bottle, front paws paddling at your hand.');}
     else{s.inv.food--;s.stats.food=clamp(s.stats.food+40);s.teeth=clamp((s.teeth||0)-6);log('A scoop from the feed shed. '+s.name+' dives into the hay, picks out the best bits first, and chews with her eyes closed.');}
     s.stats.bond=clamp(s.stats.bond+2);s.dayBond++;}},
  {id:'water',inScene:true,ap:1,label:'Fresh water',sub:'Free. Water +50',can:()=>true,run:s=>{s.stats.water=clamp(s.stats.water+50);log('You rinse the bowl at the yard tap and refill it. '+s.name+' drinks straight away, whiskers dripping.');}},
  {id:'nesthelp',baby:true,ap:1,label:'Bring nesting hay',sub:s=>'Nest '+((s.pregnant&&s.pregnant.nest)||0)+' of 3. A good nest means strong kits',show:s=>!!s.pregnant&&(s.pregnant.nest||0)<3,can:()=>true,
   run:s=>{s.pregnant.nest=(s.pregnant.nest||0)+1;s.stats.bond=clamp(s.stats.bond+3);s.dayBond++;log(s.pregnant.nest>=3?'The nest is finished: a deep bowl of hay lined with her own soft fur. '+s.name+' checks it twice and seems satisfied.':'You leave an armful of soft hay by her corner. '+s.name+' carries it to the nest one mouthful at a time.','good');}},
  {id:'nest',baby:true,ap:1,label:'Tidy the nest',sub:'Kits need a clean, dry, warm nest',show:s=>!!s.litter&&s.day-s.litter.born<6,can:()=>true,
   run:s=>{s.litter.clean=clamp(s.litter.clean+35);log('You swap the damp hay for fresh and tuck the fur lining back over the kits. '+s.name+' watches from a foot away.');}},
  {id:'social',baby:true,ap:1,label:'Handle the kits',sub:'Gets them used to gentle hands, and they sell for more',show:s=>!!s.litter&&s.day-s.litter.born>=2,can:()=>true,
   run:s=>{s.litter.social=clamp(s.litter.social+18);log('You sit on the grass and hold each kit for a minute. They squeak, then settle, then fall asleep in your palm.');}},
  {id:'runt',baby:true,ap:1,label:'Top up the smallest kit',sub:s=>s.inv.milk+' kit milk left. The runt gets pushed off the milk',show:s=>!!s.litter&&s.litter.runtStr<80&&s.day-s.litter.born<WEANING,can:s=>s.inv.milk>0,why:()=>'No kit milk left. Buy some at the feed store.',
   run:s=>{s.inv.milk--;s.litter.runtStr=clamp(s.litter.runtStr+25);s.litter.runtFed=true;log(s.litter.runtStr>=80?'The smallest kit drinks a whole dropper and kicks you with both back feet. She has caught up with the others.':'The smallest kit takes the dropper of milk, a few drops at a time, then falls asleep with a round belly.','good');}},
  {id:'shed',ap:0,label:'Open the feed shed',sub:s=>(stageOf(s)==='kit'?s.inv.milk+' kit milk':s.inv.food+' hay servings')+', '+s.inv.treats+' treats in stock',can:()=>true,run:()=>{openShed();return 'defer';}},
  {id:'string',ap:1,label:'Ball on a string',sub:s=>'Mini-game. She pounces. Catch chance '+Math.round(catchChance(s)*100)+'%',can:()=>true,run:()=>{openString();return 'defer';}},
  {id:'visit',ap:1,label:'Visit a neighbour',sub:'A play date with their rabbit. Fun +20, friendship',can:s=>stageOf(s)!=='kit'&&!(s.litter&&s.day-s.litter.born<6),why:s=>stageOf(s)==='kit'?'She is too small to visit yet. From 2 months.':'Not while the kits are this small. Wait until they leave the nest.',run:()=>{openVisit();return 'defer';}},
  {id:'clover',ap:1,label:'Clover hunt',sub:'Mini-game. Fun up to +45',can:()=>true,run:()=>{openClover();return 'defer';}},
  {id:'toss',inScene:true,ap:1,label:'Willow ball',sub:s=>s.inv.toys>0?'Fun +22, trust +4':'Needs a toy from the store',can:s=>s.inv.toys>0,why:()=>'Buy a willow ball at the feed store first.',
   run:s=>{s.stats.fun=clamp(s.stats.fun+22);s.stats.bond=clamp(s.stats.bond+4);s.teeth=clamp((s.teeth||0)-4);s.dayBond++;log(s.name+' grabs the willow ball in her teeth and flings it over her shoulder, again and again.');}},
  {id:'cuddle',inScene:true,ap:1,label:'Sit with her',sub:'Trust +8, fun +6',can:()=>true,
   run:s=>{const shy=s.stats.bond<20;s.stats.bond=clamp(s.stats.bond+(shy?4:8));s.stats.fun=clamp(s.stats.fun+6);s.dayBond++;
     log(shy?'You sit on the grass and do nothing. After a long while '+s.name+' hops close enough to sniff your knee. Trust takes time.':'You sit on the grass. '+s.name+' flops against your leg and grinds her teeth softly while you stroke her ears. That is a rabbit purring.');}},
  {id:'treat',inScene:true,ap:0,label:'Give a treat',sub:s=>s.inv.treats+' treats. Food +8, trust +5',can:s=>s.inv.treats>0,why:()=>'No treats left. Pick a carrot from the patch, or buy some at the feed store.',
   run:s=>{s.inv.treats--;s.stats.food=clamp(s.stats.food+8);s.stats.bond=clamp(s.stats.bond+5);s.dayBond++;log('A treat. '+s.name+' stands up on her back legs for it, then runs off to eat it in private.');}},
  {id:'brush',inScene:true,ap:1,label:'Brush her coat',sub:'Clean +25, trust +2',can:()=>true,run:s=>{s.stats.clean=clamp(s.stats.clean+25);s.stats.bond=clamp(s.stats.bond+2);s.dayBond++;log('Brushing. Enough loose fluff comes off to make a second, smaller rabbit.');}},
  {id:'bath',ap:1,label:'Bath time',sub:'A warm wash-tub, soap and a towel. Clean up to +40',can:()=>true,run:()=>{openBath();return 'defer';}},
  {id:'litterbox',inScene:true,ap:1,label:'Clean the privy',sub:'Clean +30',can:()=>true,run:s=>{s.stats.clean=clamp(s.stats.clean+30);log('You rake out the privy and put down fresh straw. '+s.name+' goes straight in to try it, and the door swings shut behind her.');}},
  {id:'explore',ap:1,label:'Explore the farm',sub:'A wander together. Fun +25, trust +5',can:()=>true,run:()=>{openExplore();return 'defer';}},
  {id:'work',ap:2,label:'Farm chores',sub:'Eggs and veg to market. +25 coins',can:()=>true,run:s=>{s.money+=25;log('You collect the eggs, box the vegetables and sell them at the gate. '+s.name+' watches from the hutch until you are back.');}},
  {id:'vet',ap:1,label:'Call the farm vet',sub:'Check-ups, vaccine, teeth, kits, spay',can:()=>true,run:()=>{openVet();return 'defer';}},
  {id:'shop',ap:0,label:'Feed store',sub:'Bulk sacks, milk, treats, toys, hutches',can:()=>true,run:()=>{openShop();return 'defer';}}
];
function doAction(a){
  const s=state;if(s.phase!=='home'||sleeping)return;
  if(a.show&&!a.show(s))return;
  if(a.can&&!a.can(s)){toast(a.why?a.why(s):'Not possible right now.');return;}
  if(s.ap<a.ap){toast('Not enough energy left today. Tap the hutch to put her to bed.');return;}
  const r=a.run(s);
  if(r!=='defer'){s.ap-=a.ap;render();save();cueFor(a.id);track(a.id);maybeEvent('day');return;}
  render();save();
}
function pickCarrot(){
  const s=state;
  if(s.picked===s.day){toast('The carrots need until tomorrow to grow back.');return;}
  s.picked=s.day;s.inv.treats++;track('carrot');
  log('You pull a carrot from the patch. '+s.name+' heard it from across the yard. One treat.');
  SFX.pop();spawnFx('leaf',SPOTS.patch.x,SPOTS.patch.y-30,4);
  render();save();
  enqueue([walkTo(RSPOT.patch,2),{t:'wait',ms:1800,pose:'stand',dir:-1,on:()=>SFX.honk()}],{interrupt:true});
}

/* ---------- day cycle ---------- */
function endDay(){
  const s=state,st=stageOf(s),n=s.name;
  nightMissions();checkMissions();nightEvent();
  const preg=!!s.pregnant;
  const foodDecay=({kit:35,junior:30,young:27,adult:25})[st]+(preg?10:0)+(s.litter?8:0);
  s.stats.food=clamp(s.stats.food-foodDecay);
  s.stats.water=clamp(s.stats.water-28);
  const bedLvl=s.bed||0,litLvl=s.litterLvl||0;
  s.stats.fun=clamp(s.stats.fun-(st==='kit'?10:16)+(s.post?4:0)+[0,3,6][bedLvl]+Math.min(5,toyCount(s)));
  s.stats.clean=clamp(s.stats.clean-[12,8,4][litLvl]);
  s.stats.bond=clamp(s.stats.bond-(s.dayBond>0?1:5));
  if(st!=='kit')s.teeth=clamp((s.teeth||0)+(s.post?3:6));
  let h=0;const notes=[];
  if(s.stats.food<20){h-=12;notes.push('went to bed hungry');}else if(s.stats.food<40)h-=4;
  if(s.stats.water<20){h-=12;notes.push('had an empty water bowl');}else if(s.stats.water<40)h-=4;
  if(s.stats.clean<25){h-=4;notes.push('is living on dirty straw');}
  if(s.stats.fun<20){h-=2;notes.push('is bored and restless');}
  if((s.teeth||0)>=80){h-=5;notes.push('cannot chew properly with her long teeth');}
  if(s.stats.food>=50&&s.stats.water>=50)h+=6;
  if(s.stats.clean>=40&&s.stats.fun>=40)h+=2;
  if(s.sick)h-=7;
  s.health=clamp(s.health+h+[0,3,6][bedLvl]);
  if(s.litter){
    const L=s.litter;L.clean=clamp(L.clean-(s.kittenBed?12:22));if(s.kittenBed)L.health=clamp(L.health+5);
    if(s.stats.food<35&&s.day-L.born<WEANING){L.health=clamp(L.health-15);log('The kits were restless in the night. '+n+' cannot make enough milk when she is hungry herself.','bad');}
    if(L.clean<30){L.health=clamp(L.health-10);log('The nest is damp and cold. The kits burrow under each other for warmth.','bad');}
    if(L.clean>=50&&s.stats.food>=50)L.health=clamp(L.health+8);
    if(L.health<=15){s.money=Math.max(0,s.money-40);L.health=60;log('You call the vet out in the night for the kits. Warm fluids and a heat pad, 40 coins. They pull through.','bad');}
    {const ka=s.day-L.born,nurse=ka<WEANING&&s.stats.food>=35;
      L.kittens.forEach(k=>{k.food=clamp((k.food||55)-(ka<WEANING?14:22)+(nurse?12:0));k.fun=clamp((k.fun||50)-12);k.clean=clamp((k.clean||55)-(L.clean<40&&ka<6?14:8));k.bond=clamp((k.bond||10)-2);
        k.water=clamp((typeof k.water==='number'?k.water:60)-(ka<WEANING?8:20)+(nurse?6:0));
        k.health=clamp((typeof k.health==='number'?k.health:L.health)+(k.food>=50&&k.water>=50&&k.clean>=40?5:0)-(k.food<25?8:0)-(k.water<25?8:0)-(k.sniffle?5:0)+(L.health>=60?1:-2));});
      const hungry=L.kittens.filter(k=>k.food<25);if(hungry.length){L.health=clamp(L.health-4*hungry.length);log(hungry.map(k=>k.name).join(', ')+' '+(hungry.length===1?'is':'are')+' hungry. '+(ka<WEANING?'A bottle of kit milk would help.':'They need their own hay now.'),'bad');}}
    if(!L.runtFed&&L.runtStr<80)L.runtStr=clamp(L.runtStr-10);
    L.runtFed=false;
    if(L.runtStr<=10){s.money=Math.max(0,s.money-30);L.runtStr=50;log('The smallest kit went cold and quiet. The vet warmed her and fed her by tube, 30 coins. She is back in the nest, wriggling.','bad');}
    else if(L.runtStr<35)log('The smallest kit keeps getting pushed off the milk by the bigger ones. A top-up feed would help her.','bad');
  }
  if(s.household.length){s.money=Math.max(0,s.money-2*s.household.length);}
  s.household.forEach((h,i)=>{houseRec(i);h.food=clamp(h.food-18);h.water=clamp(h.water-20);h.fun=clamp(h.fun-12);h.clean=clamp(h.clean-8);h.bond=clamp(h.bond-1);
    h.health=clamp(h.health+(h.food>=50&&h.water>=50&&h.clean>=40?4:0)-(h.food<25?8:0)-(h.water<25?8:0)-(h.sniffle?5:0));});
  {const hungry=s.household.filter(h=>h.food<25);if(hungry.length)log(hungry.map(h=>h.name).join(', ')+(hungry.length===1?' is':' are')+' hungry. Tap '+(hungry.length===1?'them':'each one')+' and give some hay.','bad');}
  s.day++;s.ap=s.apMax;s.dayBond=0;s.dayPlay=0;
  oldAgeNight();
  if(s.cooldown>0)s.cooldown--;
  const newSt=stageOf(s);
  if(newSt!==st&&STAGE_TEXT[newSt]&&s.bornDay==null)log(STAGE_TEXT[newSt](n),'story');
  if(notes.length)log(n+' '+notes.join(', ')+'.','bad');
  if((s.teeth||0)>=60&&(s.teeth||0)<66)log(n+'\'s front teeth are getting long. More hay and chewing wear them down, or the vet can trim them.','bad');
  if(!s.vaccinated&&newSt!=='kit'&&!s.sick&&chance(.08)){s.sick=true;log(n+' has runny eyes and has stopped eating. Without her vaccine she has caught something. Call the vet.','bad');}
  if(s.litter){const age=s.day-s.litter.born;
    if(age===2)log('The kits have a thin coat of fuzz now. They sleep in a pile, twitching.','story');
    if(age===4)log('Eyes open. '+s.litter.kittens.length+' kits blink up at you from the nest, and one of them yawns.','story');
    if(age===6)log('The kits have left the nest. They pop straight up in the air like popcorn, then look surprised. '+s.name+' has started teaching them.','story');
    if(age===WEANING)log('Two months old, and weaned. The kits eat hay from the bowl now, crowding round it with their mother.','story');
    if(age===KIT_DECIDE-2)log('The kits are nearly three months old. Soon you will need to decide: sell, gift to a neighbour, or keep.','story');
  }
  if(s.pregnant&&s.day-s.pregnant.since>=GESTATION){birth();}
  else if(s.pregnant){const left=GESTATION-(s.day-s.pregnant.since);if(left===3||left===1)log(n+' is carrying hay about in her mouth and pulling fur from her chest. '+(left===1?'About a day':'A couple of weeks')+' to go.','story');}
  if(s.litter&&s.day-s.litter.born>=KIT_DECIDE){track('raised');s.health<=0?gameOver():openKitDecision();render();save();return;}
  if(!s.pregnant&&!s.litter&&!s.spayed&&s.bornDay==null&&mainAge(s)<s.lifespan&&newSt==='adult'&&s.cooldown<=0&&s.stats.bond>=40&&chance(.3)){
    s.pregnant={since:s.day,count:3+Math.floor(Math.random()*4),nest:0,scanned:false};
    log('Mr. Abara\'s big handsome buck has been squeezing under the fence, and '+n+' has been waiting for him. The signs are clear: kits are on the way, in about a month. She will want nesting hay.','story');
  }
  const pool=EVENTS.filter(e=>!e.stage||e.stage===newSt);
  if(chance(.5)){const tot=pool.reduce((a,e)=>a+e.w,0);let r=Math.random()*tot;for(const e of pool){r-=e.w;if(r<=0){e.fx(s);log(e.text(n));break;}}}
  if(s.health<=0){gameOver();return;}
  if(mainAge(s)>=s.lifespan&&!s.pregnant&&!s.litter){s.deaths.push({name:s.name,age:ageText(s),main:true});render();save();openDeath();return;}
  if(s.health<30)log(n+' looks thin and dull-eyed. She needs real care today.','bad');
  render();save();openDeath();setTimeout(()=>maybeEvent('morning'),2600);
  enqueue([{t:'wait',ms:900,pose:'sleep'},{t:'fn',fn:()=>{anim.hidden=false;}},{t:'wait',ms:1400,pose:'stand',on:()=>{SFX.rooster();cap('Morning. Day '+s.day+' on the farm.');}},{t:'jump',h:50,ms:480,twist:1,quiet:true}],{interrupt:true});
}
/* ---------- old age ---------- */
/* After s.day++: household rabbits at or past their lifespan leave the yard tonight; the pop-ups show in the morning. */
function oldAgeNight(){
  const s=state,gone=s.household.filter(h=>s.day-h.born>=h.lifespan);if(!gone.length)return;
  gone.forEach(h=>s.deaths.push({name:h.name,age:monthsText(Math.floor((s.day-h.born)/DAYS_PER_MONTH)),main:false}));
  s.household=s.household.filter(h=>gone.indexOf(h)<0);
  if(sel&&sel.h!==undefined)sel=anim;
  houseAg=[];
}
/* Shows the oldest unanswered death, unless another pop-up (naming, the 3-month choice) is open; that one calls back here when it closes. */
function openDeath(){
  const s=state,d=s.deaths&&s.deaths[0];if(!d||s.phase!=='home'||$('#modal').classList.contains('open'))return;
  if(d.heir){openHeir();return;}
  const n=esc(d.name);
  openModal('<h2>Goodbye, '+n+'</h2><p>'+n+' had a long and happy life with you on the farm. Last night, curled up warm in the hay, '+n+' passed away peacefully in their sleep, of old age. '+n+' was very loved.</p><p>How would you like to say goodbye?</p><div class="row"><button class="btn primary" data-do="grave">Dig a grave</button><button class="btn" data-do="away">Throw it away</button></div>',
    {grave:()=>{log('You dug a little grave in a sunny corner of the meadow for '+d.name+'. '+d.name+' was '+d.age+' old.','story',true);deathDone(d);},
     away:()=>{log('You said a quiet goodbye to '+d.name+'.','',true);deathDone(d);}});
}
function deathDone(d){
  const s=state;closeModal();
  if(!d.main){s.deaths.shift();render();save();openDeath();return;}
  if(s.household.length){d.heir=true;save();openHeir();return;}
  s.deaths=[];s.phase='over';save();
  openModal('<h2>Thank you</h2><p>Thank you for giving '+esc(d.name)+' such a warm and loving home on the farm, all the way to the very end.</p><div class="row"><button class="btn primary" data-do="restart">Start over</button></div>',{restart:startOver});
}
function startOver(){state=newState();sel=anim;houseAg=[];kitAg=[];PLAY=null;anim.hidden=false;closeModal();render();save();}
/* After the main rabbit dies: a household rabbit becomes the main rabbit, or the player starts over. */
function openHeir(){
  const s=state;
  let html='<h2>Who will be the rabbit of the farm?</h2><p>The yard feels quiet. Choose one of your rabbits to take the lead, or start a new story.</p><div class="row">';
  s.household.forEach((h,i)=>{html+='<button class="btn primary" data-do="heir'+i+'">'+esc(h.name)+'</button>';});
  html+='<button class="btn" data-do="restart">Start over</button></div>';
  const hd={restart:startOver};
  s.household.forEach((h,i)=>{hd['heir'+i]=()=>promote(i);});
  openModal(html,hd);
}
/* A promoted rabbit never has babies (bornDay marks it). Coins, yard, journal and the day stay as they are. */
function promote(i){
  const s=state,h=houseRec(i);
  s.name=h.name;s.fur=h.fur;s.sex=h.sex==='buck'?'buck':'doe';s.outfit=h.outfit;
  s.stats={food:h.food,water:h.water,fun:h.fun,clean:h.clean,bond:h.bond};s.health=h.health;s.lifespan=h.lifespan;s.bornDay=h.born;
  s.sick=!!h.sniffle;s.vaccinated=true;s.teeth=10;s.pregnant=null;s.litter=null;s.litters=0;s.cooldown=0;
  s.household.splice(i,1);s.deaths=[];
  PLAY=null;houseAg=[];sel=anim;anim.hidden=false;
  log(h.name+' is the rabbit of the farm now.','story',true);
  closeModal();render();save();
}
function gameOver(){
  const s=state;s.phase='over';save();
  openModal('<h2>The vet\'s van</h2><p>'+esc(s.name)+' stopped eating and would not lift her head. You wrapped her in a towel and held her on your lap all the way to the surgery.</p><p>She will live. But the rescue has decided she needs a home that can keep up with her, and they have found a sanctuary with a big meadow. You get to say goodbye.</p><p>Day '+s.day+'. You made it to '+ageText(s)+' old.</p><div class="row"><button class="btn primary" data-do="restart">Start over</button></div>',{restart:()=>{state=newState();closeModal();render();save();}});
}

