'use strict';
/* Playing in the room: taps, items, the wardrobe and companion care. */
/* ---------- playing in the room: taps, items, game modes ---------- */
function playBonus(){const s=state;s.dayPlay=s.dayPlay||0;if(s.dayPlay<10){s.dayPlay+=2;s.stats.fun=clamp(s.stats.fun+2);save();render();}}
function petDog(){
  const s=state;SFX.pant(2200);spawnFx('heart',anim.x,dogTop(),4);
  enqueue([{t:'wait',ms:2200,sy:.96}],{interrupt:true});
  if(s.stats.bond<20)log(s.name+' lets you touch her for a moment, then slips away.');
  playBonus();
}
function sceneCommand(x,y){
  const c=clampFloor(x,y);x=c[0];y=c[1];const top=dogTop();
  spawnRing(x,y);
  switch(mode){
    case 'run':SFX.patter();enqueue([{t:'walk',x:x,y:y,speed:3},{t:'wait',ms:1200,on:()=>SFX.yip()}],{interrupt:true});break;
    case 'jump':{const steps=[];const cx=anim.x,cy=anim.y,dx=x-cx,dy=y-cy,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/150));
      for(let i=1;i<=n;i++)steps.push({t:'jump',x:cx+dx*i/n,y:cy+dy*i/n,h:80,ms:650});
      steps.push({t:'wait',ms:800,on:()=>spawnFx('spark',x,top,3)});enqueue(steps,{interrupt:true});break;}
    case 'sit':enqueue([{t:'walk',x:x,y:y},{t:'wait',ms:4000,sy:.97,on:()=>{SFX.pant(4000);spawnFx('heart',x,dogTop(),5);}}],{interrupt:true});break;
    case 'ball':enqueue([{t:'wait',ms:200},{t:'catch'},{t:'wait',ms:800}],{interrupt:true});throwBall(x,y);break;
    default:enqueue([{t:'walk',x:x,y:y},{t:'wait',ms:1500,on:()=>{SFX.woof();spawnFx('note',x,dogTop(),2);}}],{interrupt:true});
  }
  playBonus();
}
function act(id){const a=ACTIONS.find(x=>x.id===id);if(a)doAction(a);}
function itemTap(id,el){
  const s=state,e=el?crowd.find(c=>c.key===el.getAttribute('data-key')):null;
  switch(id){
    case 'food':act('feed');break;
    case 'water':act('water');break;
    case 'litter':case 'booth':act('litterbox');break;
    case 'nest':act('nest');break;
    case 'kittens':if(e&&s.litter)openPupMenu(e);break;
    case 'house':if(e)openHouseMenu(e);break;
    case 'bed':if(s.ap>0)openBedMenu();else goToBed();break;
    case 'post':SFX.squeak();enqueue([walkTo(DOGSPOT.post),{t:'wait',ms:2400,dir:1,scratch:true,on:()=>SFX.squeak()}],{interrupt:true});playBonus();break;
    case 'toybox':openToyMenu(SPOTS.toybox.x,SPOTS.toybox.y-60);break;
    case 'kitchen':openKitchen();break;
    case 'lamp':SFX.pop();break;
  }
}
/* One small pop-up menu, reused for the dog, the toy box and the bed. */
function placeMenu(x,y){
  const m=$('#dogMenu'),svg=$('#scene svg'),pr=$('#scenePanel').getBoundingClientRect();let left=x,top=y;
  const ctm=svg&&svg.getScreenCTM();if(ctm){const p=svg.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(ctm);left=q.x-pr.left;top=q.y-pr.top;}
  m.style.left=clamp(left,130,pr.width-130)+'px';m.style.top=top+'px';
  /* open upwards from the point, or downwards when there is no room above */
  const room=pr.top+top;m.style.transform=room-m.offsetHeight<8?'translate(-50%,14px)':'translate(-50%,-100%)';
}
function showMenu(items,x,y){
  const m=$('#dogMenu');
  m.innerHTML=items.map(i=>i[0]===''?'<p class="mhead">'+esc(i[1])+'</p>':'<button data-dog="'+i[0]+'"'+(i[3]?'':' disabled')+'>'+i[1]+'<small>'+i[2]+'</small></button>').join('');
  m.classList.add('open');placeMenu(x,y);clearTimeout(showMenu.t);showMenu.t=setTimeout(closeDogMenu,8000);
}
function openDogMenu(){
  const s=state,owned=TOY_KEYS.filter(k=>s.toys[k]);
  showMenu([['pet','Pet','free',true],['cuddle','Cuddle','1 energy',s.ap>=1],['brush','Brush','1 energy',s.ap>=1],['treat','Treat',s.inv.treats+' left',s.inv.treats>0],['toys','Play',owned.length?owned.length+(owned.length===1?' toy':' toys'):'no toys yet',owned.length>0],['wardrobe','Dress up','wardrobe',true]],anim.x,anim.y-90*dogScale());
}
function openToyMenu(x,y){
  const s=state,owned=TOY_KEYS.filter(k=>s.toys[k]);
  if(!owned.length){toast('No toys yet. The corner shop has plenty.');return;}
  showMenu(owned.map(k=>['toy:'+k,TOYS[k].name,'1 energy',s.ap>=1]),x,y);
}
function openBedMenu(){const s=state;showMenu([['bedtime','Bedtime',s.ap+' energy unused',true],['cancel','Not yet','keep playing',true]],SPOTS.bed.x,SPOTS.bed.y-40);}
function wardrobeOwner(who){const s=state;if(who==='main')return s;const p=who.split(':');if(p[0]==='p')return s.litter?s.litter.kittens[+p[1]]:null;return s.household[+p[1]];}
function openWardrobe(who){
  const s=state,o=wardrobeOwner(who);if(!o)return;closeDogMenu();
  const name=who==='main'?s.name:o.name,fur=who==='main'?s.fur:o.fur;
  function sw(field,cur){return '<div class="wsw">'+Object.keys(WCOLORS).map(c=>'<button class="swatch'+(c===cur?' on':'')+'" style="background:'+WCOLORS[c]+'" data-do="w|'+field+'|'+c+'" aria-label="'+c+'" title="'+c+'"></button>').join('')+'</div>';}
  function chips(field,map,cur){return '<div class="wchips">'+Object.keys(map).map(k=>'<button class="chip'+(k===cur?' on':'')+'" data-do="w|'+field+'|'+k+'">'+map[k]+'</button>').join('')+'</div>';}
  /* outfits: "Nothing" and the designs owned in this dog's size can be worn; the rest are locked */
  const size=dogSize(s,o),owns=k=>k==='none'||R().clothes[size].indexOf(k)>-1;
  function wearChips(cur){return '<div class="wchips">'+Object.keys(WWEAR).map(k=>owns(k)?'<button class="chip'+(k===cur?' on':'')+'" data-do="w|wear|'+k+'">'+WWEAR[k]+'</button>':'<button class="chip" disabled aria-label="'+WWEAR[k]+', not bought in '+SIZE_LABEL[size]+'">🔒 '+WWEAR[k]+'</button>').join('')+'</div>';}
  function draw(){
    const l=lookOf(o);
    let html='<h2>Wardrobe: '+esc(name)+'</h2><p>Collars and tags are free. Outfits come from the corner shop. Pick what '+esc(name)+' wears in the room.</p>';
    html+='<div class="wgrid"><svg viewBox="-110 -125 200 175" class="wprev">'+dogSVG(fur,'happy',{look:l})+'</svg><div>';
    html+='<h3>Collar</h3>'+sw('collar',l.collar);
    html+='<h3>Neck tag</h3>'+chips('tag',WTAGS,l.tag)+(l.tag!=='none'?sw('tagColor',l.tagColor):'');
    html+='<h3>Outfit</h3>'+wearChips(l.wear)+(l.wear!=='none'?sw('wearColor',l.wearColor):'');
    if(Object.keys(WWEAR).some(k=>!owns(k)))html+='<p class="small">Locked outfits are sold at the corner shop. '+esc(name)+' wears '+SIZE_LABEL[size]+'.</p>';
    if(l.wear==='bandana'&&l.tag!=='none')html+='<p class="small">The bandana covers the neck tag.</p>';
    html+='</div></div><div class="row"><button class="btn primary" data-do="close">Done</button></div>';
    const h={close:()=>{closeModal();render();save();}};
    html.replace(/data-do="(w\|[^"]+)"/g,(m,k)=>{h[k]=()=>{const p=k.split('|');if(p[1]==='wear'&&!owns(p[2]))return;o.look=Object.assign(lookOf(o),{[p[1]]:p[2]});missionEvent('dress');save();draw();};return m;});
    openModal(html,h);
  }
  draw();
}
function openHouseMenu(e){
  const h=state.household[e.i];if(!h)return;
  showMenu([['',h.name+' · '+(h.sex==='girl'?'♀':'♂')],['house:'+e.i+':pet','Pet','free',true],['house:'+e.i+':wardrobe','Dress up','wardrobe',true]],e.x,e.y-80*entScale(e)-8);
}
function openPupMenu(e){
  const s=state,L=s.litter,k=L.kittens[e.i];if(!k)return;
  const age=s.day-L.born,baby=age<10,owned=TOY_KEYS.filter(t=>s.toys[t]),fed=k.fedDay===s.day,ap=s.ap>=1&&!bedtime;
  const feedSub=fed?'full for today':baby?(s.kitchen.milk>0?'milk, '+s.kitchen.milk+' left':'no milk'):(s.kitchen.food>0?'food, '+s.kitchen.food+' left':'no food');
  const items=[['',k.name+' · '+(k.sex==='girl'?'♀':'♂')+' · bond '+Math.round(k.bond||0)],
    ['pup:'+e.i+':pet','Pet','free',true],['pup:'+e.i+':cuddle','Cuddle','1 energy',ap],['pup:'+e.i+':brush','Brush','1 energy',ap],
    ['pup:'+e.i+':feed',baby?'Bottle':'Feed',feedSub,ap&&!fed&&(baby?s.kitchen.milk>0:s.kitchen.food>0)]];
  if(!baby)items.push(['pup:'+e.i+':treat','Treat',s.inv.treats+' left',s.inv.treats>0]);
  if(age>=5)items.push(['pup:'+e.i+':toys','Play',owned.length?owned.length+(owned.length===1?' toy':' toys'):'no toys yet',ap&&owned.length>0]);
  items.push(['pup:'+e.i+':wardrobe','Dress up','wardrobe',true]);
  showMenu(items,e.x,e.y-80*entScale(e)-8);
}
function pupCare(i,what,toy){const inf=selInfo('p:'+i);if(inf)compCare(inf,what,toy);}
function compCare(inf,what,toy){
  const s=state.__real||state,L=inf.kind==='pup'?s.litter:{};if(bedtime||!inf)return;const k=inf.k,e=entOf(inf);if(!k)return;
  const st=ensurePupStats(k),age=inf.age,baby=age<10,now=performance.now(),pup=inf.kind==='pup',He=k.sex==='girl'?'She':'He',he=He.toLowerCase(),his=k.sex==='girl'?'her':'his';
  const cost=what==='pet'||what==='treat'?0:1;
  if(s.ap<cost){toast('No energy left today. Tap the bed to end the day.');return;}
  const hold=(ms,pose)=>{if(!e)return;e.cmd=null;e.care=true;e.beh='care';e.tx=e.x;e.ty=e.y;e.restPose=pose||'sit';e.until=now+ms;};
  const bump=(key,n)=>{L[key]=clamp((L[key]||0)+n);};
  const up=(key,n)=>{st[key]=clamp(st[key]+n);};
  switch(what){
    case 'pet':if(k.petDay!==s.day){k.petDay=s.day;up('bond',2);}hold(1800,baby?'lie':'sit');if(pup)SFX.puppySqueak();else SFX.woof(age<30?320:210,1);if(e)spawnFx('heart',e.x,e.y-30,3);break;
    case 'cuddle':up('bond',6);up('fun',6);bump('social',4);hold(3000,'lie');SFX.whimper();if(e)spawnFx('heart',e.x,e.y-34,6);log(pup||age<30?'You hold '+k.name+' against your chest until '+he+' falls asleep.':k.name+' leans '+his+' whole weight against your legs and sighs, happy.');break;
    case 'brush':up('bond',3);up('clean',25);bump('clean',6);hold(2600,'lie');SFX.lick();if(e)spawnFx('spark',e.x,e.y-30,4);log(pup||age<30?'You brush '+k.name+' with the soft baby brush. '+He+' tries to eat it.':'You brush '+k.name+' until '+his+' coat shines. '+He+' stands very still, eyes half shut.');break;
    case 'water':up('water',45);hold(2200,'sit');SFX.pourWater();if(e){const d=DOGSPOT.drink;e.cmd=[{t:'walk',x:d.x,y:d.y+10,speed:1.6},{t:'wait',ms:2000,pose:'sit',on:()=>SFX.slurp()}];}log(pup?k.name+' laps at the fresh water and gets most of it on the floor.':k.name+' drinks the whole bowl, then drips on your foot.');break;
    case 'feed':
      if(k.fedDay===s.day){toast(k.name+' is full for today.');return;}
      if(baby){if(s.kitchen.milk<1){toast('No puppy milk left. The corner shop has some.');return;}s.kitchen.milk--;}
      else{if(s.kitchen.food<1){toast('No dog food left. The corner shop has some.');return;}s.kitchen.food--;}
      k.fedDay=s.day;up('bond',4);up('food',45);up('health',3);bump('health',4);SFX.lick();
      if(e){const d=DOGSPOT.eat;e.cmd=[{t:'walk',x:d.x,y:d.y+10,speed:1.6},{t:'wait',ms:2400,pose:'sit',on:()=>SFX.crunch(),after:()=>spawnFx('heart',e.x,e.y-30,3)}];}
      log(baby?k.name+' drinks a whole bottle of milk, then hiccups.':k.name+' eats a meal from the kitchen and licks the bowl clean.');missionEvent('feed');break;
    case 'treat':if(s.inv.treats<1)return;s.inv.treats--;up('bond',5);up('food',8);bump('social',2);hold(1800,'sit');SFX.yip();log(k.name+' takes the treat very gently, then checks your hand for more.');if(e)spawnFx('spark',e.x,e.y-30,3);break;
    case 'toy':{const T=TOYS[toy];if(!T)return;up('bond',5);up('fun',T.fun);bump('social',5);
      if(e){e.cmd=null;e.care=true;e.beh='romp';const c=clampFloor(e.x+rr(-90,90),e.y+rr(-30,30));e.tx=c[0];e.ty=c[1];e.restPose='sit';e.until=now+2600;spawnFx('spark',e.x,e.y-30,4);}
      if(pup)SFX.puppySqueak();else SFX.woof(age<30?320:210,1);log(pup?k.name+' pounces on the '+T.name.toLowerCase()+' and drags it in a circle, growling a tiny growl.':k.name+' grabs the '+T.name.toLowerCase()+' and shakes it, tail going round like a propeller.');missionEvent('toy');break;}
  }
  k.bond=st.bond;s.ap-=cost;render();save();
}
function closeDogMenu(){$('#dogMenu').classList.remove('open');}
$('#dogMenu').addEventListener('click',e=>{
  const b=e.target.closest('[data-dog]');if(!b||b.disabled)return;const k=b.getAttribute('data-dog');
  if(G3.on&&(k.indexOf('out:')===0||k.indexOf('act:')===0||(k.indexOf('toy:')===0&&selInfo()&&selInfo().kind!=='main'))){closeDogMenu();menuCmd(k);return;}
  if(k==='toys'){openToyMenu(anim.x,anim.y-90*dogScale());return;}
  if(k.indexOf('pup:')===0){const p=k.split(':'),i=+p[1];
    if(p[2]==='toys'){const e=pupEnt(i),owned=TOY_KEYS.filter(t=>state.toys[t]);if(e)showMenu(owned.map(t=>['pup:'+i+':toy:'+t,TOYS[t].name,'1 energy',state.ap>=1]),e.x,e.y-80*entScale(e)-8);return;}
    if(p[2]==='wardrobe'){openWardrobe('p:'+i);return;}
    closeDogMenu();pupCare(i,p[2],p[3]);return;}
  if(k.indexOf('house:')===0){const p=k.split(':'),i=+p[1];closeDogMenu();
    if(p[2]==='wardrobe'){openWardrobe('h:'+i);return;}
    const e=crowd.find(c=>c.kind==='house'&&c.i===i);if(e){spawnFx('heart',e.x,e.y-50,4);SFX.woof(entAge(e)<30?320:210,1);e.beh='sit';e.tx=e.x;e.ty=e.y;e.restPose='sit';e.until=performance.now()+2500;}return;}
  if(k==='wardrobe'){openWardrobe('main');return;}
  closeDogMenu();
  if(k==='pet')petDog();else if(k==='bedtime')goToBed();else if(k==='cancel')return;else if(k.indexOf('toy:')===0)playToy(k.slice(4));else act(k);
});
function cueFor(id){
  if(reducedMotion)return;
  const s=state,top=dogTop(),cx=anim.x,cy=anim.y,st=stageOf(s);
  switch(id){
    case 'feed':
      spawnFx('spark',SPOTS.kitchen.x+70,SPOTS.kitchen.y-90,2);
      if(st==='baby'){enqueue([walkTo(DOGSPOT.eat),{t:'wait',ms:2800,dir:-1,bob:true,on:()=>SFX.slurp()},{t:'wait',ms:500,on:()=>{hideProp();spawnFx('heart',DOGSPOT.eat.x,dogTop(),3);}}],{interrupt:true});showProp('bottle',SPOTS.food.x-10,SPOTS.food.y-6);}
      else{SFX.rattle();spawnOverlay('<g transform="translate('+SPOTS.food.x+' '+(SPOTS.food.y-58)+')"><g class="pouring"><rect x="-12" y="-44" width="24" height="40" rx="4" fill="#c98b4e"/><rect x="-12" y="-14" width="24" height="10" fill="#8a5a3a"/><circle cx="0" cy="-30" r="5" fill="#f3e3b1"/></g>'+[0,1,2,3,4,5].map(i=>'<circle class="kibble" cx="'+(-8+i*3.5)+'" cy="-2" r="2.4" fill="#6b4426" style="animation-delay:'+(.25+i*.12)+'s"/>').join('')+'</g>',1500);
        enqueue([{t:'wait',ms:1300},walkTo(DOGSPOT.eat,2),{t:'wait',ms:2600,dir:-1,bob:true,on:()=>SFX.crunch()},{t:'wait',ms:600,on:()=>spawnFx('heart',DOGSPOT.eat.x,dogTop(),3)}],{interrupt:true});}
      break;
    case 'water':SFX.pourWater();spawnOverlay('<g transform="translate('+(SPOTS.water.x+6)+' '+(SPOTS.water.y-62)+')"><g class="pouring"><path d="M-14 -40 h 24 v 32 a6 6 0 0 1 -6 6 h -12 a6 6 0 0 1 -6 -6 Z" fill="#cfd8e3"/><path d="M10 -36 q 12 4 10 16" stroke="#cfd8e3" stroke-width="4" fill="none"/></g><rect class="stream" x="-14" y="-4" width="5" height="52" rx="2" fill="#7fb0e6"/></g>',1500);
      enqueue([{t:'wait',ms:1300},walkTo(DOGSPOT.drink),{t:'wait',ms:2400,dir:-1,bob:true,on:()=>SFX.slurp()}],{interrupt:true});break;
    case 'litterbox':SFX.scrape();spawnOverlay('<g transform="translate('+SPOTS.litter.x+' '+(SPOTS.litter.y-50)+')"><g class="scooping"><rect x="-4" y="-56" width="8" height="40" rx="3" fill="#8a9aa7"/><path d="M-18 -18 h 36 l -6 16 h -24 Z" fill="#b8c6d1"/></g></g>',2300);
      setTimeout(()=>spawnFx('spark',SPOTS.litter.x,SPOTS.litter.y-60,4),900);
      enqueue([{t:'wait',ms:2200}].concat(pottySteps()),{interrupt:true});break;
    case 'treat':{const p=randomFloor();SFX.jingle();
      enqueue([{t:'walk',x:p[0]-20,y:p[1],speed:2},{t:'wait',ms:1600,dir:-1,bob:true,on:()=>SFX.crunch()},{t:'wait',ms:700,on:()=>{hideProp();spawnFx('heart',p[0],dogTop(),4);}}],{interrupt:true});showProp('treat',p[0],p[1]-4);break;}
    case 'cuddle':{const sc=dogScale();SFX.pant(3200);
      spawnOverlay('<g transform="translate('+cx.toFixed(1)+' '+(cy-30*sc).toFixed(1)+') scale('+sc.toFixed(3)+')"><g class="arms"><path d="M-150 200 C -150 90, -110 40, -44 18" stroke="#6a5acd" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M150 200 C 150 90, 110 40, 44 18" stroke="#6a5acd" stroke-width="34" stroke-linecap="round" fill="none"/><circle cx="-44" cy="18" r="19" fill="#e6b89c"/><circle cx="44" cy="18" r="19" fill="#e6b89c"/></g></g>',3300);
      setTimeout(()=>spawnFx('heart',cx,dogTop(),5),900);enqueue([{t:'wait',ms:3200,sy:.95}],{interrupt:true});break;}
    case 'brush':{const sc=dogScale();SFX.swish();setTimeout(()=>SFX.swish(),900);setTimeout(()=>SFX.sparkle(),1800);
      spawnOverlay('<g transform="translate('+cx.toFixed(1)+' '+(cy-62*sc).toFixed(1)+') scale('+sc.toFixed(3)+')"><g class="brushing"><rect x="-7" y="-46" width="14" height="34" rx="6" fill="#8a6353"/><rect x="-24" y="-14" width="48" height="16" rx="7" fill="#d9b8a0"/><path d="M-16 2 v7 M-8 2 v7 M0 2 v7 M8 2 v7 M16 2 v7" stroke="#6b4426" stroke-width="2"/></g></g>',2600);
      setTimeout(()=>spawnFx('spark',cx,top,5),600);enqueue([{t:'wait',ms:2600,sx:1.05}],{interrupt:true});break;}
    case 'nest':case 'social':SFX.puppySqueak();spawnFx('heart',SPOTS.nest.x,SPOTS.nest.y-40,4);break;
    case 'work':SFX.patter();enqueue([walkTo(DOGSPOT.bed),{t:'wait',ms:4000,pose:'sleep'}],{interrupt:true});break;
    default:SFX.yip();
  }
}
function svgPt(svg,cx,cy){const m=svg.getScreenCTM();if(!m)return {x:0,y:0};const p=svg.createSVGPoint();p.x=cx;p.y=cy;const q=p.matrixTransform(m.inverse());return {x:q.x,y:q.y};}
$('#scene').addEventListener('pointerdown',e=>{
  if(G3.on)return;
  if(!state||state.phase!=='home'||bedtime)return;
  const svg=$('#scene svg');if(!svg)return;
  const menuOpen=$('#dogMenu').classList.contains('open');closeDogMenu();
  if(e.target.closest&&e.target.closest('#dogG')){if(!menuOpen)openDogMenu();return;}
  const it=e.target.closest&&e.target.closest('[data-item]');
  if(it){itemTap(it.getAttribute('data-item'),it);return;}
  if(reducedMotion)return;
  const p=svgPt(svg,e.clientX,e.clientY);
  if(!onFloor(p.x,p.y))return;
  sceneCommand(p.x,p.y);
});
$('#modes').addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');if(!b)return;mode=b.getAttribute('data-mode');
  document.querySelectorAll('#modes .mode').forEach(m=>m.classList.toggle('on',m===b));SFX.yip();
});

