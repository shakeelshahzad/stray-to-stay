'use strict';
/* Playing in the yard: taps, items, kits and household rabbits. */
/* ---------- playing in the yard: taps, items, game modes ---------- */
function playBonus(){const s=state;s.dayPlay=s.dayPlay||0;if(s.dayPlay<10){s.dayPlay+=2;s.stats.fun=clamp(s.stats.fun+2);save();render();}}
function petRabbit(){
  const s=state;SFX.purr(2400);spawnFx('heart',anim.x,rabbitTop(),4);
  enqueue([{t:'wait',ms:2400,sy:.86,sx:1.08}],{interrupt:true});
  if(s.stats.bond<20)log(s.name+' lets you stroke her nose for a moment, then hops away.');
  playBonus();
}
function sceneCommand(x,y){
  const c=clampFloor(x,y);x=c[0];y=c[1];
  spawnRing(x,y);
  switch(mode){
    case 'run':SFX.patter();enqueue([{t:'walk',x:x,y:y,speed:3.4},{t:'jump',h:50,ms:460,twist:1,quiet:true},{t:'wait',ms:900,on:()=>SFX.honk()}],{interrupt:true});break;
    case 'jump':{const steps=[];const cx=anim.x,cy=anim.y,dx=x-cx,dy=y-cy,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/150));
      for(let i=1;i<=n;i++)steps.push({t:'jump',x:cx+dx*i/n,y:cy+dy*i/n,h:86,ms:620,twist:i%2?1:-1});
      steps.push({t:'wait',ms:800,on:()=>spawnFx('spark',x,rabbitTop(),4)});enqueue(steps,{interrupt:true});break;}
    case 'sit':enqueue([{t:'walk',x:x,y:y},{t:'wait',ms:400,sy:.9},{t:'wait',ms:4200,pose:'flop',on:()=>{SFX.purr(3600);spawnFx('heart',x,anim.y-70*rabbitScale(),5);}}],{interrupt:true});break;
    case 'ball':enqueue([{t:'wait',ms:200},{t:'catch'},{t:'wait',ms:800}],{interrupt:true});throwBall(x,y);break;
    default:enqueue([{t:'walk',x:x,y:y},{t:'wait',ms:1700,pose:'stand',on:()=>{SFX.honk();spawnFx('note',x,rabbitTop()-30,2);}}],{interrupt:true});
  }
  playBonus();
}
function act(id){const a=ACTIONS.find(x=>x.id===id);if(a)doAction(a);}
/* bedtime: tap the hutch, she goes in, night falls, and the next morning starts on its own */
function goToBed(){
  const s=state;if(s.phase!=='home'||sleeping)return;
  const run=()=>{
    closeModal();closePetMenu();
    enqueueA(anim,[],{interrupt:true});sleeping=true;
    const inside=(s.bed||0)>0,door=RSPOT.hutchDoor;
    const steps=inside?[walkTo(RSPOT.ramp,1.4),{t:'jump',x:door.x,y:door.y,h:16,ms:480,quiet:true},{t:'fn',fn:()=>{anim.hidden=true;SFX.rustle();}}]:[walkTo(bedSpot(),1.4)];
    anim.queue=steps.concat([{t:'wait',ms:3000,pose:'sleep',on:()=>{veil(true);cap('Night falls over the farm. '+s.name+' is curled up in the hutch.');setTimeout(()=>SFX.cricket(),600);setTimeout(()=>SFX.cricket(),1700);
        const hp=P(HUTCH.u+HUTCH.w/2,HUTCH.v+HUTCH.d/2,90);spawnOverlay('<text class="zz" x="'+hp[0]+'" y="'+hp[1]+'">z</text><text class="zz zz2" x="'+(hp[0]+16)+'" y="'+(hp[1]-14)+'">z</text>',3000);}},
      {t:'fn',fn:()=>{sleeping=false;veil(false);endDay();}}]);
    kitAg.concat(houseAg).forEach(k=>enqueueA(k,[{t:'wait',ms:5200,pose:'sleep'}],{interrupt:true}));
  };
  if(s.ap>0)openModal('<h2>Bedtime?</h2><p>You still have '+s.ap+' energy left today. If you put '+esc(s.name)+' to bed now, the night passes and a new day starts.</p><div class="row"><button class="btn primary" data-do="yes">'+forMain('Put her to bed')+'</button><button class="btn" data-do="close">Not yet</button></div>',{yes:run});
  else run();
}
function itemTap(id,el){
  const s=state;
  switch(id){
    case 'food':act('feed');break;
    case 'water':act('water');break;
    case 'litter':act('litterbox');break;
    case 'nest':act(s.litter?'nest':'nesthelp');break;
    case 'kit':{const a=kitAg[+el.getAttribute('data-k')],k=a&&s.litter.kittens[a.kit];if(!k)break;
      SFX.kitSqueak();openKitMenu(a);break;}
    case 'house':{const a=houseAg[+el.getAttribute('data-h')],h=a&&s.household[a.h];if(!h)break;
      SFX.honk(1.1);openHouseMenu(a);break;}
    case 'toy':{const t=el.getAttribute('data-toy');enqueue(toySteps(t),{interrupt:true});playBonus();break;}
    case 'patch':pickCarrot();break;
    case 'hen':SFX.cluck();spawnFx('note',SPOTS.hen.x,SPOTS.hen.y-40,2);break;
    case 'bed':goToBed();break;
    case 'shed':openShed();break;
    case 'gate':act('visit');break;
    case 'post':enqueue(tunnelSteps(),{interrupt:true});playBonus();break;
  }
}
function screenOf(x,y){const svg=$('#scene svg');const pt=svg.createSVGPoint();pt.x=x;pt.y=y;return pt.matrixTransform(svg.getScreenCTM());}
function openPetMenu(){
  tapAgent(anim);return;
  const s=state,m=$('#petMenu');
  const sp=screenOf(anim.x,rabbitTop()),sr=$('#stage').getBoundingClientRect();
  m.style.left=clamp(sp.x-sr.left,140,sr.width-140)+'px';m.style.top=Math.max(110,sp.y-sr.top-6)+'px';
  const items=[
    ['pet','Stroke','free',true],
    ['cuddle','Sit with her','1 energy',s.ap>=1],
    ['brush','Brush','1 energy',s.ap>=1],
    ['treat','Treat',s.inv.treats+' left',s.inv.treats>0],
    ['toss','Willow ball','1 energy',s.inv.toys>0&&s.ap>=1],
    ['ward','Wardrobe','free',true]
  ];
  m.innerHTML=items.map(i=>'<button data-pet="'+i[0]+'"'+(i[3]?'':' disabled')+'>'+i[1]+'<small>'+i[2]+'</small></button>').join('');
  m.classList.add('open');clearTimeout(openPetMenu.t);openPetMenu.t=setTimeout(closePetMenu,7000);
}
function closePetMenu(){$('#petMenu').classList.remove('open');}
$('#ring').addEventListener('click',e=>{const b=e.target.closest('[data-cmd]');if(b)runCmd(b.getAttribute('data-cmd'));});
$('#petMenu').addEventListener('click',e=>{const b=e.target.closest('[data-pet]');if(!b||b.disabled)return;closeAllBubbles();const k=b.getAttribute('data-pet');if(k.slice(0,3)==='st:'){stationAction(k.slice(3));return;}if(k.slice(0,4)==='act:'){act(k.slice(4));return;}if(k==='k:kward')openWardrobe({kind:'kit',i:+$('#petMenu').getAttribute('data-kit')});else if(k.slice(0,2)==='k:')kitCare(+$('#petMenu').getAttribute('data-kit'),k.slice(2));else if(k.slice(0,2)==='h:')houseCare(+$('#petMenu').getAttribute('data-house'),k.slice(2));else if(k==='ward')openWardrobe({kind:'main'});else if(k==='pet')petRabbit();else act(k);});
function openHouseMenu(a){
  tapAgent(a);return;
  const s=state,h=s.household[a.h];if(!h)return;const m=$('#petMenu');
  const sp=screenOf(a.x,agTop(a)),sr=$('#stage').getBoundingClientRect();
  m.style.left=clamp(sp.x-sr.left,140,sr.width-140)+'px';m.style.top=Math.max(110,sp.y-sr.top-6)+'px';
  m.setAttribute('data-house',a.h);
  m.innerHTML='<div class="kmhead"><b>'+esc(h.name)+'</b>'+(h.sex?' '+(h.sex==='doe'?'♀':'♂'):'')+', '+houseAgeText(h)+'<small>Lives on the farm with '+esc(s.name)+'</small></div><button data-pet="h:pet">Stroke<small>free</small></button><button data-pet="h:ward">Wardrobe<small>free</small></button>';
  m.classList.add('open');clearTimeout(openPetMenu.t);openPetMenu.t=setTimeout(closePetMenu,8000);
}
/* grown rabbits at home: their own needs and the same care as the kits */
const HOUSE_DEF={food:70,water:70,fun:60,clean:70,bond:40,health:85};
function houseRec(i){const h=state.household[i];if(h)Object.keys(HOUSE_DEF).forEach(k=>{if(typeof h[k]!=='number')h[k]=HOUSE_DEF[k];});return h;}
function houseCare(i,what){
  const s=state;if(sleeping||s.phase!=='home')return;const h=houseRec(i),a=houseAg[i];if(!h||!a)return;
  const n=h.name,boy=h.sex==='buck';
  if(what==='ward'){openWardrobe({kind:'house',i:i});return;}
  if(what==='vet'){openHouseVet(i);return;}
  if(what==='sell'){openHouseSell(i);return;}
  const game={walk:openExplore,visit:openVisit,string:openString,clover:openClover,bath:openBath}[what];
  if(game){if(s.ap<1){toast('Not enough energy left today.');return;}PLAY={h:i};game();return;}
  const cost=what==='pet'||what==='treat'?0:1;if(s.ap<cost){toast('Not enough energy left today. Tap the hutch to go to bed.');return;}
  switch(what){
    case 'pet':if(h.petDay!==s.day){h.petDay=s.day;h.bond=clamp(h.bond+3);}break;
    case 'feed':if(!s.inv.food){toast('The feed shed is out of hay.');return;}s.inv.food--;h.food=clamp(h.food+40);h.bond=clamp(h.bond+2);log('A pile of fresh hay for '+n+', who eats it with a steady crunch.');break;
    case 'water':h.water=clamp(h.water+45);h.bond=clamp(h.bond+1);log('Fresh water for '+n+'.');break;
    case 'brush':h.clean=clamp(h.clean+30);h.bond=clamp(h.bond+2);log('You brush '+n+'. '+(boy?'He':'She')+' leans into the brush and half closes '+(boy?'his':'her')+' eyes.','',true);break;
    case 'cuddle':h.bond=clamp(h.bond+8);h.fun=clamp(h.fun+6);log('You sit in the grass with '+n+' until '+(boy?'he':'she')+' flops against your leg.','',true);break;
    case 'treat':if(!s.inv.treats){toast('No treats left.');return;}s.inv.treats--;h.food=clamp(h.food+8);h.bond=clamp(h.bond+5);log(n+' takes a dried apple slice and hops off to eat it in private.');break;
    case 'play':h.fun=clamp(h.fun+25);h.bond=clamp(h.bond+4);log('Playtime with '+n+'. Zoomies round the yard and a binky at the end.');break;
    default:return;
  }
  s.ap-=cost;render();save();kitCue(a,'k'+(what==='feed'?'feed':what),true);track('k'+what);
}
function openHouseVet(i){
  const s=state,h=houseRec(i);if(!h)return;const price=15;
  openModal('<h2>Dr. Adeyemi, for '+esc(h.name)+'</h2><p>You have <b>'+s.money+'</b> coins. A visit costs one energy.</p><div class="item"><div>Check-up for '+esc(h.name)+'<small>'+(h.sniffle?'Clears the sniffle. ':'')+'Eyes, ears, teeth and a weigh-in. Health +30.</small></div><div class="row" style="margin:0"><span class="price">'+price+'</span><button class="btn" data-do="hcheck"'+(s.money<price||s.ap<1?' disabled':'')+'>Book</button></div></div><div class="row"><button class="btn primary" data-do="close">Leave</button></div>',
    {hcheck:()=>{if(s.money<price||s.ap<1)return;s.money-=price;s.ap-=1;h.health=clamp(h.health+30);h.sniffle=false;log('Dr. Adeyemi gives '+h.name+' a full check-up and a clean bill of health. 15 coins.','good');SFX.sparkle();closeModal();render();save();track('vet');}});
}
const SWATCHES=['#c9506b','#ec8f9f','#e07a2f','#f6c531','#3f9a3a','#3f86bd','#7a5ac9','#2a1c14','#ffffff'];
const TAG_COLORS=['#f6c531','#c9cdd3','#c9506b','#3f86bd','#3f9a3a','#ec8f9f'];
const WEARS=[['dress','Little dress'],['bandana','Bandana'],['sweater','Sweater'],['bow','Bow'],['hat','Party hat']];
function wardTarget(t){const s=state;
  if(t.kind==='main')return {name:s.name,fur:s.fur,o:()=>s.outfit||(s.outfit={})};
  if(t.kind==='kit'){const k=s.litter&&s.litter.kittens[t.i];return k&&{name:k.name,fur:k.fur,bean:kAge()<3,o:()=>k.outfit||(k.outfit={})};}
  const h=s.household[t.i];return h&&{name:h.name,fur:h.fur,o:()=>h.outfit||(h.outfit={})};}
/* the wardrobe: free, saved per rabbit, drawn on her in the yard */
function openWardrobe(t){
  const W=wardTarget(t);if(!W)return;const o=W.o();const h={};
  const sw=(key,list,cur,label)=>{let r='<div class="row" style="margin-top:6px">';list.forEach((c,i)=>{const id=key+i;h[id]=()=>{o[key]=c;draw();SFX.pop();};r+='<button class="sw'+(cur===c?' on':'')+'" data-do="'+id+'" style="background:'+c+'" aria-label="'+label+' colour '+(i+1)+'"></button>';});return r+'</div>';};
  const opt=(key,val,cur,text)=>{const id=key+'_'+(val||'none');h[id]=()=>{o[key]=val;if(key==='tag'&&val&&!o.tagColor)o.tagColor=TAG_COLORS[0];if(key==='wear'&&val&&!o.wearColor)o.wearColor=SWATCHES[0];draw();SFX.pop();};return '<button class="btn'+((cur||'')===(val||'')?' on':'')+'" data-do="'+id+'">'+text+'</button>';};
  function draw(){
    let html='<h2>Wardrobe: '+esc(W.name)+'</h2><div class="wardpic"><svg viewBox="-82 -132 150 178" aria-label="Preview">'+rabbitSVG(W.fur,'happy',{outfit:o})+'</svg></div><p class="stagenote" style="text-align:center">Everything here is free. Choices are saved for each rabbit and worn in the yard.'+(W.bean?' Newborns are too small to dress: the outfit shows once the kit leaves the nest.':'')+'</p>';
    html+='<h3>Collar or ribbon</h3><div class="row" style="margin-top:6px">'+opt('collar',null,o.collar,'None')+'</div>'+sw('collar',SWATCHES,o.collar,'Collar');
    html+='<h3>Neck tag</h3><div class="row" style="margin-top:6px">'+opt('tag',null,o.tag,'None')+opt('tag','heart',o.tag,'♥ Heart')+opt('tag','star',o.tag,'★ Star')+opt('tag','bone',o.tag,'Bone')+opt('tag','carrot',o.tag,'Carrot')+'</div>'+(o.tag?sw('tagColor',TAG_COLORS,o.tagColor,'Tag'):'');
    html+='<h3>Outfit</h3><div class="row" style="margin-top:6px">'+opt('wear',null,o.wear,'None')+WEARS.map(w=>opt('wear',w[0],o.wear,w[1])).join('')+'</div>'+(o.wear?sw('wearColor',SWATCHES,o.wearColor,'Outfit'):'');
    html+='<div class="row"><button class="btn primary" data-do="wdone">Done</button></div>';
    h.wdone=()=>{save();closeModal();render();toast(W.name+' looks very smart.');track('ward');};
    openModal(html,h);
  }
  closePetMenu();draw();
}
/* every kit can be cared for one by one, like the main rabbit */
function kitAgeShort(age){return age<DAYS_PER_MONTH?(age===1?'1 day old':age+' days old'):Math.floor(age/DAYS_PER_MONTH)+(age<2*DAYS_PER_MONTH?' month':' months')+' old';}
function openKitMenu(a){
  tapAgent(a);return;
  const s=state,L=s.litter,k=L&&L.kittens[a.kit];if(!k)return;const age=kAge(),m=$('#petMenu');
  const sp=screenOf(a.x,agTop(a)),sr=$('#stage').getBoundingClientRect();
  m.style.left=clamp(sp.x-sr.left,140,sr.width-140)+'px';m.style.top=Math.max(110,sp.y-sr.top-6)+'px';
  const can=age>=2,wean=age>=WEANING,e=s.ap>=1;
  const items=[
    ['kpet','Stroke','free',true],
    ['kfeed',wean?'Feed hay':'Bottle of milk','1 energy, '+(wean?s.inv.food+' in shed':s.inv.milk+' in shed'),can&&e&&(wean?s.inv.food>0:s.inv.milk>0)],
    ['kplay','Play','1 energy',can&&e&&age>=4],
    ['kbrush','Brush','1 energy',can&&e],
    ['kcuddle','Hold '+(k.sex==='doe'?'her':'him'),'1 energy',can&&e],
    ['ktreat','Treat',wean?s.inv.treats+' left':'after weaning',wean&&s.inv.treats>0],
    ['kward','Wardrobe','free',true]
  ];
  m.setAttribute('data-kit',a.kit);
  m.innerHTML='<div class="kmhead"><b>'+esc(k.name)+'</b> '+(k.sex==='doe'?'♀':'♂')+', '+kitAgeShort(age)+(a.kit===L.runt?', the smallest':'')+'<small>Fed '+Math.round(k.food)+' · Fun '+Math.round(k.fun)+' · Clean '+Math.round(k.clean)+' · Trust '+Math.round(k.bond)+'</small>'+(can?'':'<small>Too new to handle. From 2 days old.</small>')+'</div>'
    +items.map(i=>'<button data-pet="k:'+i[0]+'"'+(i[3]?'':' disabled')+'>'+i[1]+'<small>'+i[2]+'</small></button>').join('');
  m.classList.add('open');clearTimeout(openPetMenu.t);openPetMenu.t=setTimeout(closePetMenu,9000);
}
function kitCare(i,what){
  const s=state,L=s.litter;if(!L||sleeping||s.phase!=='home')return;const k=L.kittens[i],a=kitAg[i];if(!k||!a)return;
  const age=kAge(),wean=age>=WEANING,n=k.name,cost={kpet:0,kfeed:1,kplay:1,kbrush:1,kcuddle:1,ktreat:0,kwater:1,kvet:0,kwalk:0,kvisit:0,kstring:0,kclover:0}[what];
  if(what==='kvet'){openKitVet(i);return;}
  if(what==='kwalk'){if(!wean){toast(n+' can go for walks after weaning, at 2 months.');return;}if(s.ap<1){toast('Not enough energy left today.');return;}asKit(i,openExplore);return;}
  if(what==='kvisit'){if(!wean){toast(n+' can visit neighbours after weaning, at 2 months.');return;}if(s.ap<1){toast('Not enough energy left today.');return;}asKit(i,openVisit);return;}
  if(what==='kbath'){if(age<DAYS_PER_MONTH){toast(n+' is too small for a bath. From 1 month old.');return;}if(s.ap<1){toast('Not enough energy left today.');return;}asKit(i,openBath);return;}
  if(what==='kstring'||what==='kclover'){if(age<6){toast(n+' is still too wobbly for games. From 6 days old.');return;}if(s.ap<1){toast('Not enough energy left today.');return;}asKit(i,what==='kstring'?openString:openClover);return;}
  if(s.ap<cost){toast('Not enough energy left today. Tap the hutch to put her to bed.');return;}
  switch(what){
    case 'kpet':if(k.petDay!==s.day){k.petDay=s.day;k.bond=clamp(k.bond+3);L.social=clamp(L.social+1);}break;
    case 'kfeed':if(wean){if(!s.inv.food){toast('The feed shed is out of hay.');return;}s.inv.food--;log('You put down a little pile of hay just for '+n+', who eats it with tiny fast bites.');}
      else{if(!s.inv.milk){toast('The feed shed has no kit milk.');return;}s.inv.milk--;if(i===L.runt){L.runtStr=clamp(L.runtStr+20);L.runtFed=true;}log(n+' drinks from the bottle, ears back, paws on your fingers.');}
      k.food=clamp(k.food+40);k.bond=clamp(k.bond+3);L.health=clamp(L.health+3);break;
    case 'kplay':k.fun=clamp(k.fun+25);k.bond=clamp(k.bond+4);L.social=clamp(L.social+6);log('Playtime with '+n+'. Zoomies, a binky, and a very proud sit-down.');break;
    case 'kbrush':k.clean=clamp(k.clean+30);k.bond=clamp(k.bond+2);L.social=clamp(L.social+3);log('You brush '+n+' with a soft toothbrush. '+(k.sex==='doe'?'She':'He')+' falls half asleep.','',true);break;
    case 'kcuddle':k.bond=clamp(k.bond+8);k.fun=clamp(k.fun+6);L.social=clamp(L.social+8);log('You hold '+n+' against your chest until '+(k.sex==='doe'?'her':'his')+' heartbeat slows and '+(k.sex==='doe'?'she':'he')+' sighs.','',true);break;
    case 'ktreat':s.inv.treats--;k.food=clamp(k.food+8);k.bond=clamp(k.bond+5);log(n+' gets a crumb of dried apple and hops off to eat it in secret.');break;
    case 'kwater':k.water=clamp((k.water||50)+45);k.bond=clamp(k.bond+1);log('A shallow dish of fresh water just for '+n+'.');break;
  }
  s.ap-=cost;render();save();kitCue(a,what);track(what);
}
function kitCue(a,what,grown){
  const sc=agScale(a),x=a.x,y=a.y,bean=isBean(a),shedDoor={x:RSPOT.shed.x,y:RSPOT.shed.y-14};
  const stay=(ms,o)=>{if(!bean)enqueueA(a,[Object.assign({t:'wait',ms:ms},o||{})],{interrupt:true});};
  switch(what){
    case 'kpet':SFX.kitHonk();spawnFx('heart',x,agTop(a),3);stay(2000,{sy:.86,sx:1.08});break;
    case 'kfeed':if(grown||kAge()>=WEANING){SFX.rustle();carry(SACK,shedDoor,{x:SPOTS.food.x,y:SPOTS.food.y-30},1000);enqueueA(a,[{t:'wait',ms:900},{t:'walk',x:RSPOT.eat.x+10,y:RSPOT.eat.y+10,speed:1.6},{t:'wait',ms:2600,dir:1,bob:true,on:()=>SFX.munch(8)},{t:'fn',fn:()=>spawnFx('heart',a.x,agTop(a),2)}],{interrupt:true});}
      else{carry(BOTTLE,shedDoor,{x:x-10,y:y-6},1000);setTimeout(()=>{SFX.slurp();spawnOverlay('<g transform="translate('+(a.x-12)+' '+(a.y-2)+') scale(.7) rotate(-30)">'+BOTTLE+'</g>',2400);setTimeout(()=>spawnFx('heart',a.x,agTop(a),2),2200);},1000);stay(3600,{dir:1,bob:true});}break;
    case 'kplay':{const toys=ownedToys().filter(t=>t!=='castle');
      if(toys.length&&chance(.6)){const t=rnd(toys),p=toyPos(t);enqueueA(a,[{t:'walk',x:p.x+24,y:p.y+4,speed:2},{t:'fn',fn:()=>{toyFx(t,t==='jingle'?'roll':t==='fish'?'toss':'wob',1600);if(t==='jingle')SFX.bell();SFX.kitSqueak();}},{t:'jump',h:60,ms:460,twist:1,quiet:true},{t:'wait',ms:700,pose:'stand'}],{interrupt:true});}
      else{const p1=nearPoint(x,y,120),p2=nearPoint(x,y,120);SFX.patter();enqueueA(a,[{t:'walk',x:p1[0],y:p1[1],speed:2.6},{t:'jump',h:70,ms:460,twist:1,quiet:true},{t:'walk',x:p2[0],y:p2[1],speed:2.6},{t:'jump',h:70,ms:460,twist:-1,quiet:true},{t:'wait',ms:800,pose:'stand',on:()=>SFX.kitHonk()}],{interrupt:true});}break;}
    case 'kbrush':SFX.swish();setTimeout(()=>SFX.sparkle(),1200);spawnOverlay('<g transform="translate('+x.toFixed(1)+' '+(y-70*sc).toFixed(1)+') scale('+(sc*1.4).toFixed(3)+')"><g class="brushing"><rect x="-5" y="-40" width="10" height="30" rx="5" fill="#8a6353"/><rect x="-16" y="-12" width="32" height="12" rx="5" fill="#d9b8a0"/></g></g>',2200);setTimeout(()=>spawnFx('spark',x,agTop(a),3),500);stay(2200,{sx:1.06,sy:.94});break;
    case 'kcuddle':SFX.purr(2600);spawnOverlay('<g transform="translate('+x.toFixed(1)+' '+(y-84*sc).toFixed(1)+') scale('+(sc*1.2).toFixed(3)+')"><g class="stroking"><path d="M0 -150 C -4 -90, 0 -50, 4 -14" stroke="#5f88ad" stroke-width="30" stroke-linecap="round" fill="none"/><ellipse cx="6" cy="-6" rx="22" ry="15" fill="#e6b89c"/></g></g>',3000);setTimeout(()=>spawnFx('heart',x,agTop(a),4),800);if(!bean)enqueueA(a,[{t:'wait',ms:300,sy:.9},{t:'wait',ms:2800,pose:'flop'}],{interrupt:true});break;
    case 'kwater':SFX.pourWater();enqueueA(a,[{t:'walk',x:RSPOT.drink.x+10,y:RSPOT.drink.y+10,speed:1.6},{t:'wait',ms:2200,dir:1,bob:true,on:()=>SFX.slurp()}],{interrupt:true});break;
    case 'ktreat':SFX.jingle();spawnOverlay('<g transform="translate('+(x-14)+' '+(y-2)+') scale(.6)"><path d="M-14 -4 L12 -9 Q16 -4 12 1 Z" fill="#c9506b"/></g>',2200);enqueueA(a,[{t:'wait',ms:700,pose:'stand'},{t:'wait',ms:1500,dir:1,bob:true,on:()=>SFX.munch(5)}],{interrupt:true});break;
  }
}
const SACK='<g transform="scale(.9)"><path d="M-11 0 q -3 -18 3 -20 h 16 q 6 2 3 20 Z" fill="#d9c18a" stroke="#a88c58"/><path d="M-6 -20 l 2 -5 h 8 l 2 5" fill="#c2a86c"/><rect x="-7" y="-11" width="14" height="5" fill="#5f9a4a"/></g>';
const BOTTLE='<rect x="-6" y="-30" width="12" height="30" rx="4" fill="#fff" stroke="#c9b48e"/><rect x="-4.5" y="-22" width="9" height="19" rx="2" fill="#f6ecc4"/><rect x="-3" y="-38" width="6" height="9" rx="2" fill="#e9a3ad"/>';
function cueFor(id){
  if(reducedMotion)return;
  const s=state,cx=anim.x,cy=anim.y,st=stageOf(s),shedDoor={x:RSPOT.shed.x,y:RSPOT.shed.y-14};
  switch(id){
    case 'feed':
      if(st==='kit'){carry(BOTTLE,shedDoor,{x:SPOTS.food.x-12,y:SPOTS.food.y-8},1100);setTimeout(()=>showProp('bottle',SPOTS.food.x-12,SPOTS.food.y-4),1100);
        enqueue([{t:'wait',ms:900},walkTo(RSPOT.eat),{t:'wait',ms:2800,dir:1,bob:true,on:()=>SFX.slurp()},{t:'wait',ms:500,on:()=>{hideProp();spawnFx('heart',RSPOT.eat.x,rabbitTop(),3);}}],{interrupt:true});}
      else{SFX.rustle();carry(SACK,shedDoor,{x:SPOTS.food.x,y:SPOTS.food.y-34},1100);cap('A scoop from the sack in the feed shed.');
        setTimeout(()=>{SFX.rattle();spawnOverlay('<g transform="translate('+SPOTS.food.x+' '+(SPOTS.food.y-48)+') scale(.8)"><g class="pouring"><rect x="-13" y="-46" width="26" height="42" rx="4" fill="#d9c18a"/><rect x="-13" y="-16" width="26" height="12" fill="#5f9a4a"/><path d="M-6 -32 l 4 -6 l 4 6 M2 -30 l 4 -6" stroke="#8a6a36" stroke-width="2" fill="none"/></g>'+[0,1,2,3,4,5].map(i=>'<circle class="kibble" cx="'+(-8+i*3.5)+'" cy="-2" r="2.4" fill="#8a6a36" style="animation-delay:'+(.25+i*.12)+'s"/>').join('')+'</g>',1500);},1050);
        enqueue([{t:'wait',ms:2300},walkTo(RSPOT.eat,2),{t:'wait',ms:2800,dir:1,bob:true,on:()=>SFX.munch(14)},{t:'wait',ms:600,on:()=>spawnFx('heart',RSPOT.eat.x,rabbitTop(),3)}],{interrupt:true});
        kitAg.forEach((k,i)=>{if(!isBean(k)&&kAge()>=WEANING)enqueueA(k,[{t:'wait',ms:2600+i*200},{t:'walk',x:RSPOT.eat.x+14+i*12,y:RSPOT.eat.y+8+(i%2)*8,speed:1.6},{t:'wait',ms:2400,dir:1,bob:true}],{interrupt:true});});}
      break;
    case 'water':SFX.pourWater();spawnOverlay('<g transform="translate('+(SPOTS.water.x+6)+' '+(SPOTS.water.y-52)+') scale(.8)"><g class="pouring"><path d="M-14 -40 h 24 v 32 a6 6 0 0 1 -6 6 h -12 a6 6 0 0 1 -6 -6 Z" fill="#9fb9cf"/><path d="M10 -36 q 12 4 10 16" stroke="#9fb9cf" stroke-width="4" fill="none"/></g><rect class="stream" x="-14" y="-4" width="5" height="52" rx="2" fill="#6fb1e6"/></g>',1500);
      enqueue([{t:'wait',ms:1300},walkTo(RSPOT.drink),{t:'wait',ms:2400,dir:1,bob:true,on:()=>SFX.slurp()}],{interrupt:true});break;
    case 'litterbox':{SFX.scrape();const d=P(PRIVY.u+PRIVY.w+.5,PRIVY.v+.7);spawnOverlay('<g transform="translate('+d[0]+' '+(d[1]-36)+') scale(.8)"><g class="scooping"><rect x="-3" y="-70" width="6" height="56" rx="3" fill="#8a6238"/><path d="M-14 -16 v 22 M-5 -16 v 24 M5 -16 v 24 M14 -16 v 22 M-14 -16 h 28" stroke="#6f7a84" stroke-width="3.5" fill="none" stroke-linecap="round"/></g></g>',2300);
      setTimeout(()=>spawnFx('spark',d[0],d[1]-60,4),900);
      enqueue([{t:'wait',ms:2200}].concat(privySteps()),{interrupt:true});break;}
    case 'treat':{const p=randomFloor();SFX.jingle();
      enqueue([{t:'walk',x:p[0]+30,y:p[1],speed:2.4},{t:'wait',ms:900,dir:1,pose:'stand'},{t:'wait',ms:1700,dir:1,bob:true,on:()=>SFX.munch(10)},{t:'wait',ms:300,on:()=>{hideProp();spawnFx('heart',p[0],rabbitTop(),4);}},{t:'jump',h:70,ms:540,twist:1,quiet:true}],{interrupt:true});showProp('carrot',p[0],p[1]-2);break;}
    case 'toss':{const p=randomFloor();
      enqueue([{t:'wait',ms:200},{t:'catch'},{t:'fn',fn:()=>{const q=randomFloor();throwBall(q[0],q[1]);}},{t:'catch'},{t:'wait',ms:600,on:()=>spawnFx('heart',anim.x,rabbitTop(),3)}],{interrupt:true});throwBall(p[0],p[1]);break;}
    case 'cuddle':{const sc=rabbitScale();SFX.purr(3400);
      spawnOverlay('<g transform="translate('+cx.toFixed(1)+' '+(cy-84*sc).toFixed(1)+') scale('+sc.toFixed(3)+')"><g class="stroking"><path d="M0 -150 C -4 -90, 0 -50, 4 -14" stroke="#5f88ad" stroke-width="30" stroke-linecap="round" fill="none"/><ellipse cx="6" cy="-6" rx="22" ry="15" fill="#e6b89c"/><path d="M-8 4 q 6 6 12 0 M4 6 q 6 5 12 -1" stroke="#c9967a" stroke-width="2" fill="none"/></g></g>',3400);
      setTimeout(()=>spawnFx('heart',cx,rabbitTop(),5),900);enqueue([{t:'wait',ms:400,sy:.9},{t:'wait',ms:3000,pose:'flop'}],{interrupt:true});break;}
    case 'brush':{const sc=rabbitScale();SFX.swish();setTimeout(()=>SFX.swish(),900);setTimeout(()=>SFX.sparkle(),1800);
      spawnOverlay('<g transform="translate('+cx.toFixed(1)+' '+(cy-70*sc).toFixed(1)+') scale('+sc.toFixed(3)+')"><g class="brushing"><rect x="-7" y="-46" width="14" height="34" rx="6" fill="#8a6353"/><rect x="-24" y="-14" width="48" height="16" rx="7" fill="#d9b8a0"/><path d="M-16 2 v7 M-8 2 v7 M0 2 v7 M8 2 v7 M16 2 v7" stroke="#6b4426" stroke-width="2"/></g></g>',2600);
      setTimeout(()=>spawnFx('spark',cx,rabbitTop(),5),600);enqueue([{t:'wait',ms:2600,sx:1.06,sy:.94}],{interrupt:true});break;}
    case 'nesthelp':SFX.rustle();showProp('hay',SPOTS.nest.x+60,SPOTS.nest.y+8);
      enqueue([walkTo({x:SPOTS.nest.x+96,y:SPOTS.nest.y+10},2),{t:'wait',ms:700,dir:1,bob:true,on:()=>{SFX.rustle();hideProp();}},walkTo(RSPOT.nest),{t:'wait',ms:2400,dir:1,pose:'dig',dirt:true,on:()=>SFX.dig()},{t:'wait',ms:500,on:()=>spawnFx('heart',SPOTS.nest.x,SPOTS.nest.y-30,3)}],{interrupt:true});break;
    case 'nest':SFX.rustle();SFX.kitSqueak();spawnFx('spark',SPOTS.nest.x,SPOTS.nest.y-30,4);enqueue([walkTo(RSPOT.nest),{t:'wait',ms:2000,dir:1,pose:'stand'}],{interrupt:true});break;
    case 'social':case 'runt':SFX.kitSqueak();setTimeout(()=>SFX.kitHonk(),700);spawnFx('heart',SPOTS.nest.x,SPOTS.nest.y-30,4);enqueue([walkTo(RSPOT.nest),{t:'wait',ms:2000,dir:1,pose:'stand'}],{interrupt:true});
      kitAg.forEach(k=>{if(!isBean(k))enqueueA(k,[{t:'wait',ms:800,pose:'stand'},{t:'jump',h:50,ms:440,twist:1,quiet:true}],{interrupt:true});});break;
    case 'work':SFX.cluck();setTimeout(()=>SFX.jingle(),700);enqueue([walkTo(bedSpot()),{t:'wait',ms:4000,pose:'sleep'}],{interrupt:true});break;
    default:SFX.honk();
  }
}
$('#scene').addEventListener('pointerdown',e=>{
  if(!state||state.phase!=='home'||sleeping)return;
  const svg=$('#scene svg');if(!svg)return;
  const menuOpen=$('#petMenu').classList.contains('open');closePetMenu();
  if(e.target.closest&&e.target.closest('#rabbitG')){if(!menuOpen)tapAgent(anim);return;}
  const it=e.target.closest&&e.target.closest('[data-item]');
  if(it){itemTap(it.getAttribute('data-item'),it);return;}
  if(reducedMotion)return;
  const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());
  const q=UV(p.x,p.y);if(q[0]<-.3||q[1]<-.3||q[0]>12.3||q[1]>12.3)return;
  groundTap(p.x,p.y);
});
if($('#modes'))$('#modes').addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');if(!b)return;mode=b.getAttribute('data-mode');
  document.querySelectorAll('#modes .mode').forEach(m=>m.classList.toggle('on',m===b));SFX.pop();
});
