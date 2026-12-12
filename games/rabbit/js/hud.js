'use strict';
/* Who is selected, the in-scene HUD, tapping animals, the stations and activities. */
/* ---------- who is selected, and who is playing a mini-game ---------- */
/* PLAY names a kit that is doing a mini-game, a walk or a vet visit instead of the main rabbit. */
let PLAY=null;
function actor(){const s=state,L=s.litter;if(PLAY&&L&&L.kittens[PLAY.i]){const k=L.kittens[PLAY.i];return {kit:true,k:k,i:PLAY.i,name:k.name,fur:k.fur,outfit:k.outfit,she:k.sex==='doe'?'she':'he',stage:kAge()>=WEANING?'junior':'kit',bond:k.bond};}
  if(PLAY&&PLAY.h!==undefined&&s.household[PLAY.h]){const h=houseRec(PLAY.h);return {kit:true,house:true,k:h,i:-1,name:h.name,fur:h.fur,outfit:h.outfit,she:h.sex==='buck'?'he':'she',stage:houseStage(h),bond:h.bond};}
  return {kit:false,name:s.name,fur:s.fur,outfit:s.outfit,she:s.sex==='buck'?'he':'she',stage:stageOf(s),bond:s.stats.bond};}
/* texts are written for a doe: turn them round for a buck kit, or a buck main rabbit (object "her" becomes "him" only for the main rabbit) */
function forA(t,A){A=A||actor();if(A.she!=='he')return t;if(!A.kit)t=t.replace(/\bher\b(?=$|[.,!?;:)]| (?:to|below|up|down|on|in|out|back|a|an|the|some|and|from|into|over|home|go|again|alone|so)\b)/g,'him');return t.replace(/\bShe\b/g,'He').replace(/\bshe\b/g,'he').replace(/\bherself\b/g,'himself').replace(/\b(take|at) her\b/g,'$1 him').replace(/\bher\b/g,'his');}
function forMain(t){return forA(t,{kit:false,she:state.sex==='buck'?'he':'she'});}
function gainA(stat,n){const A=actor();if(A.kit){if(stat in A.k||stat==='water'){A.k[stat]=clamp((A.k[stat]||50)+n);}if((stat==='fun'||stat==='bond')&&!A.house&&state.litter)state.litter.social=clamp(state.litter.social+2);}else{if(stat==='health')state.health=clamp(state.health+n);else state.stats[stat]=clamp(state.stats[stat]+n);}}
function asKit(i,fn){PLAY={i:i};fn();}
function endPlay(){PLAY=null;}
function selKit(){return sel&&sel.kit!==undefined?sel.kit:null;}
function selHouse(){return sel&&sel.h!==undefined&&state.household[sel.h]?sel.h:null;}
function houseOf(a){return a&&a.h!==undefined?houseRec(a.h):null;}
function kitOf(a){return a&&a.kit!==undefined&&state.litter?state.litter.kittens[a.kit]:null;}
/* ---------- the in-scene HUD ---------- */
const ICON={
  health:'<svg viewBox="0 0 20 20"><path d="M10 17 C2 11 2 5 6 4 C8 3.5 9.5 5 10 6 C10.5 5 12 3.5 14 4 C18 5 18 11 10 17Z" fill="#e0456a"/></svg>',
  food:'<svg viewBox="0 0 20 20"><path d="M4 16 L13 6 Q16 7 15 10 L5 17 Z" fill="#ef8a3a"/><path d="M13 6 q1 -4 4 -4 M14 7 q4 -1 4 2" stroke="#3f9a3a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  water:'<svg viewBox="0 0 20 20"><path d="M10 2 C6 8 4 11 4 13 a6 6 0 0 0 12 0 C16 11 14 8 10 2Z" fill="#4f9ad1"/></svg>',
  fun:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="#d9b36a"/><path d="M4 8 q6 4 12 0 M4 12 q6 -4 12 0 M10 3 q3 7 0 14" stroke="#8a6238" stroke-width="1.3" fill="none"/></svg>',
  clean:'<svg viewBox="0 0 20 20"><path d="M10 2 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2Z" fill="#7fc0e2"/></svg>',
  bond:'<svg viewBox="0 0 20 20"><ellipse cx="10" cy="13" rx="5" ry="4" fill="#c9506b"/><circle cx="5" cy="7" r="2" fill="#c9506b"/><circle cx="9" cy="5" r="2" fill="#c9506b"/><circle cx="13" cy="5.5" r="2" fill="#c9506b"/><circle cx="16" cy="8.5" r="2" fill="#c9506b"/></svg>',
  coin:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.5" fill="#f6c531" stroke="#b8902a" stroke-width="1.5"/><path d="M10 6 v8" stroke="#b8902a" stroke-width="1.6"/></svg>',
  day:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="4.5" fill="#f6c531"/><path d="M10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2 2M14.4 14.4l2 2M3.6 16.4l2-2M14.4 5.6l2-2" stroke="#e8a02c" stroke-width="1.8" stroke-linecap="round"/></svg>',
  energy:'<svg viewBox="0 0 20 20"><path d="M11 1 L4 11 h5 l-1 8 l8 -11 h-5 Z" fill="#e07a2f"/></svg>',
  friends:'<svg viewBox="0 0 20 20"><path d="M7 16 C1 11 2 6 5 6 C6.5 6 7 7 7 7.5 C7 7 7.5 6 9 6 C12 6 13 11 7 16Z" fill="#ec8f9f"/><path d="M13 13 C9 10 10 6.5 12 6.5 C13 6.5 13.4 7.2 13.4 7.6 C13.4 7.2 13.8 6.5 14.8 6.5 C17 6.5 17.6 10 13 13Z" fill="#c9506b"/></svg>',
  warren:'<svg viewBox="0 0 20 20"><ellipse cx="9" cy="13" rx="6" ry="4.5" fill="#a8845c"/><circle cx="14" cy="9" r="3.5" fill="#a8845c"/><ellipse cx="13" cy="3.5" rx="1.3" ry="3.2" fill="#a8845c"/><ellipse cx="15.5" cy="4" rx="1.3" ry="3.2" fill="#a8845c"/></svg>'
};
const NEED_LABEL={health:'Health',food:'Food',water:'Water',fun:'Fun',clean:'Clean',bond:'Trust'};
function needsOf(a){const s=state;
  if(!a||a.main)return {health:s.health,food:s.stats.food,water:s.stats.water,fun:s.stats.fun,clean:s.stats.clean,bond:s.stats.bond};
  const k=kitOf(a)||houseOf(a);if(k)return {health:k.health,food:k.food,water:k.water,fun:k.fun,clean:k.clean,bond:k.bond};
  return null;}
function renderNeeds(){const nd=$('#needs');if(!nd)return;const a=sel||anim,n=needsOf(a);
  if(!n){const h=state.household[a.h];nd.innerHTML=h?'<span class="nhint">'+esc(h.name)+' lives on the farm and is happy</span>':'';return;}
  nd.innerHTML=Object.keys(NEED_LABEL).map(k=>{const v=Math.round(n[k]||0);return '<span class="need'+(v<30&&k!=='bond'?' low':'')+'" title="'+NEED_LABEL[k]+'" aria-label="'+NEED_LABEL[k]+' '+v+'">'+ICON[k]+'<b>'+v+'</b></span>';}).join('');}
function friendsCount(s){return Object.keys(NEIGHBOURS).filter(k=>(s.friends[k]||0)>=40).length;}
/* one picture per rabbit: tap to select it and open its ring */
function chipSVG(a){const s=state;if(a.kit!==undefined&&isBean(a)){const k=s.litter.kittens[a.kit];return '<svg viewBox="-46 -6 86 58" aria-hidden="true">'+beanSVG(a.kit,k.fur)+'</svg>';}
  return '<svg viewBox="-94 -74 88 88" aria-hidden="true">'+rabbitSVG(agFur(a),a.main?moodOf(s):'happy',{outfit:agOutfit(a)})+'</svg>';}
function renderRoster(){const el=$('#roster');if(!el||!state)return;const all=agList().filter(a=>agName(a));if(all.length<2){el.innerHTML='';return;}
  const sig=all.map(a=>agName(a)+agFur(a)+outSig(agOutfit(a))+(a.kit!==undefined&&isBean(a)?'b':'')).join('|');
  if(el.dataset.sig!==sig){el.dataset.sig=sig;el.innerHTML=all.map((a,i)=>'<button class="pchip'+(a.kit!==undefined?' kit':'')+'" data-ag="'+i+'" aria-label="Select '+esc(agName(a))+'">'+chipSVG(a)+'<span>'+esc(agName(a))+'</span><i class="lowdot" hidden></i></button>').join('');}
  el.querySelectorAll('.pchip').forEach((b,i)=>{const a=all[i];b.classList.toggle('on',a===sel);const n=needsOf(a);const low=n&&['food','water','clean','health'].some(k=>(n[k]||0)<30);b.querySelector('.lowdot').hidden=!low;});}
function renderCoach(){const el=$('#coach');if(!el||!state)return;const s=state;const show=s.phase==='home'&&s.litter&&kAge()>=2&&!s.seenKitHint&&!sleeping;
  el.classList.toggle('show',!!show);if(show&&!el.innerHTML)el.innerHTML='<span>New: tap a kit, or its picture below, to care for it.</span><button class="btn" id="coachOk">Got it</button>';if(!show)el.innerHTML='';
  const b=$('#coachOk');if(b)b.onclick=()=>{s.seenKitHint=true;save();renderCoach();};}
function renderHUD(){
  const s=state,st=stageOf(s);
  $('#hTitle').textContent=s.name;$('#hChapter').textContent=chapterOf(s);
  const kits=s.litter?s.litter.kittens.length:0;
  $('#hStats').innerHTML='<span class="st" title="Day">'+ICON.day+'Day <b>'+s.day+'</b></span><span class="st" title="Age">'+stageLabel(s)+', <b>'+ageText(s)+'</b></span><span class="st" title="Coins">'+ICON.coin+'<b>'+s.money+'</b></span>'
    +'<span class="st" title="Neighbour friends">'+ICON.friends+'<b>'+friendsCount(s)+'</b>/3</span><span class="st" title="Rabbits on the farm">'+ICON.warren+'<b>'+(1+s.household.length+kits)+'</b></span>';
  let pips='';for(let i=0;i<Math.max(s.apMax,s.ap);i++)pips+='<i class="'+(i<s.ap?'':'off')+'"></i>';
  $('#energy').innerHTML=ICON.energy+'<span class="pips">'+pips+'</span><span class="elbl">'+s.ap+' energy</span>';
  const chips=[];
  chips.push(s.vaccinated?['good','Vaccinated']:st==='kit'?['','Vaccine from 2 months']:['bad','Needs vaccine']);
  if(s.sick)chips.push(['bad','Unwell: call the vet']);
  if((s.teeth||0)>=60)chips.push(['bad','Teeth too long']);
  const need=st==='kit'?s.inv.milk:s.inv.food;chips.push([need<2?'bad':'','Shed: '+(st==='kit'?s.inv.milk+' milk':s.inv.food+' hay')+', '+s.inv.treats+' treats']);
  if(s.pregnant){const left=GESTATION-(s.day-s.pregnant.since);chips.push(['rose','Expecting'+(s.pregnant.scanned?' '+s.pregnant.count:'')+', '+left+(left===1?' day':' days')]);chips.push([(s.pregnant.nest||0)>=3?'good':'','Nest '+(s.pregnant.nest||0)+'/3']);}
  if(s.litter){const L=s.litter,age=s.day-L.born;chips.push(['rose',L.kittens.length+' kits, '+kitAgeText(age)]);if(age<WEANING&&L.runtStr<80)chips.push([L.runtStr<35?'bad':'','Smallest kit needs top-ups']);chips.push(['',(KIT_DECIDE-age)+' days to decide homes']);}
  if(s.spayed)chips.push(['good','Spayed']);
  $('#chips').innerHTML=chips.map(c=>'<span class="chip '+c[0]+'">'+esc(c[1])+'</span>').join('');
  $('#thought').textContent=forMain(thoughtOf(s));
  const hint=$('#hint');hint.textContent=s.ap===0?forMain('Out of energy. Tap the hutch to put her to bed; a new day starts on its own.'):'Tap a rabbit for commands and care. Tap the grass to send the selected rabbit there.';hint.classList.toggle('tired',s.ap===0);
  $('#journal').innerHTML=s.log.slice(0,60).map(e=>'<li class="'+e.kind+'"><span>Day '+e.day+'</span><p>'+esc(e.text)+'</p></li>').join('');
  $('#soundBtn').classList.toggle('off',s.sound===false);$('#soundBtn').setAttribute('aria-label',s.sound===false?'Sound off':'Sound on');
  $('#musicBtn').classList.toggle('off',s.music===false||s.sound===false);$('#musicBtn').setAttribute('aria-label',s.music===false?'Music off':'Music on');
  renderNeeds();renderRoster();renderCoach();if(typeof renderTodo==='function')renderTodo();if(typeof renderEvent==='function')renderEvent();
}
/* ---------- tapping animals: a ring of commands around them, and a care bubble ---------- */
const CMDS=[['come','Come'],['hop','Hop'],['binky','Binky'],['jump','Jump'],['situp','Sit up'],['dig','Dig'],['flop','Flop'],['groom','Wash'],['zoom','Zoom'],['spin','Spin']];
function stagePos(a){const sr=$('#stage').getBoundingClientRect();if(V3){const o=V3.agents.get(a),c=o?proj(o.root.position.x,o.root.position.y+.3*o.sc,o.root.position.z):agHead(a);return {x:c.x,y:c.y,w:sr.width,h:sr.height};}
  const p=screenOf(a.x,a.y-50*agScale(a));return {x:p.x-sr.left,y:p.y-sr.top,w:sr.width,h:sr.height};}
function closeAllBubbles(){$('#petMenu').classList.remove('open');$('#ring').classList.remove('open');}
function tapAgent(a){
  const s=state;sel=a;renderNeeds();if(a.kit!==undefined&&!s.seenKitHint&&kAge()>=2){s.seenKitHint=true;save();renderCoach();}if(typeof renderRoster==='function')renderRoster();
  if(a.main)SFX.honk();else if(a.kit!==undefined)SFX.kitSqueak();else SFX.honk(1.1);
  const bean=isBean(a);
  if(!bean&&!a.hidden&&!(a.main&&sleeping))enqueueA(a,[{t:'wait',ms:2600,pose:'sit',faceCam:true}],{interrupt:true});
  const rg=$('#ring'),p=stagePos(a),R=Math.min(96,Math.max(78,p.w/9));
  rg.innerHTML=bean?'':CMDS.map((c,i)=>{const t=-Math.PI/2+i*2*Math.PI/CMDS.length;return '<button data-cmd="'+c[0]+'" style="transform:translate('+(Math.cos(t)*R).toFixed(0)+'px,'+(Math.sin(t)*R).toFixed(0)+'px) translate(-50%,-50%)">'+c[1]+'</button>';}).join('');
  rg.style.transform='translate('+p.x.toFixed(0)+'px,'+p.y.toFixed(0)+'px)';if(!bean)rg.classList.add('open');
  openCare(a,p,bean?40:R+30);
}
function careItems(a){
  const s=state,e=s.ap>=1;
  if(a.main){const st=stageOf(s);return [['pet','Stroke','free',true],['feed',st==='kit'?'Bottle':'Feed','1 energy',e&&(st==='kit'?s.inv.milk:s.inv.food)>0],['water','Water','1 energy',e],['brush','Brush','1 energy',e],['bath','Bath','1 energy',e],['cuddle',forMain('Sit with her'),'1 energy',e],['treat','Treat',s.inv.treats+' left',s.inv.treats>0],
    ['toss','Willow ball',s.inv.toys>0?'1 energy':'buy one first',s.inv.toys>0&&e],['string','Ball on a string','1 energy',e],['clover','Clover hunt','1 energy',e],['explore','Walk','1 energy',e],['vet','Vet','1 energy',e],['ward','Wardrobe','free',true]];}
  const k=kitOf(a);if(k){const age=kAge(),can=age>=2,wean=age>=WEANING,big=age>=6;
    const en=can?'1 energy':'from 2 days';
    return [['k:kpet','Stroke','free',true],['k:kfeed',wean?'Feed hay':'Bottle',en,can&&e&&(wean?s.inv.food>0:s.inv.milk>0)],['k:kwater','Water',en,can&&e],['k:kbrush','Brush',en,can&&e],['k:kbath','Bath',age>=DAYS_PER_MONTH?'1 energy':'from 1 month',age>=DAYS_PER_MONTH&&e],['k:kcuddle','Hold '+(k.sex==='doe'?'her':'him'),en,can&&e],['k:ktreat','Treat',wean?s.inv.treats+' left':'after weaning',wean&&s.inv.treats>0],
      ['k:kplay','Play',age>=4?'1 energy':'from 4 days',can&&e&&age>=4],['k:kstring','Ball on a string',big?'1 energy':'from 6 days',big&&e],['k:kclover','Clover hunt',big?'1 energy':'from 6 days',big&&e],['k:kwalk','Walk',wean?'1 energy':'after weaning',wean&&e],['k:kvet','Vet',en,can&&e],['k:kward','Wardrobe','free',true]];}
  const hh=a.h!==undefined&&houseRec(a.h);if(hh){const pr=hh.sex==='buck'?'him':'her';
    return [['h:pet','Stroke','free',true],['h:feed','Feed hay',s.inv.food+' in shed',e&&s.inv.food>0],['h:water','Water','1 energy',e],['h:brush','Brush','1 energy',e],['h:bath','Bath','1 energy',e],['h:cuddle','Sit with '+pr,'1 energy',e],['h:treat','Treat',s.inv.treats+' left',s.inv.treats>0],
      ['h:play','Play','1 energy',e],['h:string','Ball on a string','1 energy',e],['h:clover','Clover hunt','1 energy',e],['h:walk','Walk','1 energy',e],['h:visit','Visit a neighbour','1 energy',e],['h:vet','Vet','1 energy',e],['h:ward','Wardrobe','free',true],['h:sell','New family',housePrice(hh)+' coins',true]];}
  return [];
}
function careHead(a){const s=state;
  if(a.main)return '<b>'+esc(s.name)+'</b>, '+stageLabel(s).toLowerCase()+'<small>'+(sleeping?'Asleep':forMain('Tap a command in the ring, or care for her below'))+'</small>';
  const k=kitOf(a);if(k){const age=kAge(),L=s.litter;return '<b>'+esc(k.name)+'</b> '+(k.sex==='doe'?'♀':'♂')+', '+kitAgeShort(age)+(a.kit===L.runt?', the smallest':'')+(isBean(a)?'<small>Too small for commands. Eyes open in a few days.</small>':'<small>Selected: commands and care go to '+esc(k.name)+'</small>');}
  const h=s.household[a.h];return h?'<b>'+esc(h.name)+'</b>'+(h.sex?' '+(h.sex==='doe'?'♀':'♂'):'')+', '+houseAgeText(h)+'<small>Selected: commands and care go to '+esc(h.name)+'</small>':'';}
function openCare(a,p,off){
  const m=$('#petMenu');p=p||stagePos(a);
  m.setAttribute('data-kit',a.kit!==undefined?a.kit:'');m.setAttribute('data-house',a.h!==undefined?a.h:'');
  m.innerHTML='<div class="kmhead">'+careHead(a)+'</div>'+careItems(a).map(i=>'<button data-pet="'+i[0]+'"'+(i[3]?'':' disabled')+'>'+i[1]+'<small>'+i[2]+'</small></button>').join('');
  m.classList.add('open','below');
  const mh=m.offsetHeight,mw=m.offsetWidth;let top=p.y+(off||40);if(top+mh>p.h-8)top=Math.max(8,p.y-(off||40)-mh);
  m.style.left=clamp(p.x,mw/2+8,p.w-mw/2-8)+'px';m.style.top=top+'px';
  clearTimeout(openPetMenu.t);openPetMenu.t=setTimeout(closeAllBubbles,12000);
}
function openBubble(html,x,y){const m=$('#petMenu'),sr=$('#stage').getBoundingClientRect();m.setAttribute('data-kit','');m.innerHTML=html;m.classList.add('open','below');const mh=m.offsetHeight,mw=m.offsetWidth;
  let top=y-mh-16;if(top<8)top=y+16;m.style.left=clamp(x,mw/2+8,sr.width-mw/2-8)+'px';m.style.top=clamp(top,8,sr.height-mh-8)+'px';clearTimeout(openPetMenu.t);openPetMenu.t=setTimeout(closeAllBubbles,12000);}
/* rabbit commands, for any rabbit that is out of the nest */
function stepsJumpTo(a,x,y,h,ms,tw){return {t:'jump',x:x,y:y,h:h,ms:ms,twist:tw,quiet:!a.main};}
function cmdSteps(a,c){
  const n=agName(a),sfx=()=>{if(a.kit!==undefined)SFX.kitHonk();else SFX.honk();};
  switch(c){
    case 'come':{const p=P(YARD*.62,YARD*.62),q=clampFloor(p[0]+Math.random()*40-20,p[1]+Math.random()*20-10);return [{t:'walk',x:q[0],y:q[1],speed:1.8},{t:'wait',ms:2200,pose:'stand',faceCam:true,on:()=>{sfx();spawnFx('note',q[0],q[1]-40,2);}}];}
    case 'hop':{const q=nearPoint(a.x,a.y,160);return [{t:'walk',x:q[0],y:q[1],speed:1.2},{t:'wait',ms:900,on:()=>SFX.sniff()}];}
    case 'binky':{const st=[];let x=a.x,y=a.y;for(let i=0;i<2;i++){const c2=clampFloor(x+(Math.random()<.5?-1:1)*(50+Math.random()*50),y+Math.random()*30-15);x=c2[0];y=c2[1];st.push(stepsJumpTo(a,x,y,80,560,i%2?1:-1));}st.push({t:'wait',ms:600,on:()=>{sfx();spawnFx('spark',x,y-30,3);}});return st;}
    case 'jump':return [{t:'wait',ms:350,sy:.82,sx:1.1},{t:'jump',h:120,ms:720,quiet:!a.main},{t:'wait',ms:500,on:()=>spawnFx('spark',a.x,a.y-40,3)}];
    case 'situp':return [{t:'wait',ms:2800,pose:'stand',faceCam:true,on:()=>SFX.sniff()}];
    case 'dig':return [{t:'wait',ms:2800,pose:'dig',dirt:true,on:()=>SFX.dig()}];
    case 'flop':return [{t:'wait',ms:450,sy:.88},{t:'wait',ms:4500,pose:'flop',on:()=>{SFX.purr(2600);spawnFx('heart',a.x,a.y-30,3);}}];
    case 'groom':return [{t:'wait',ms:3000,pose:'groom'}];
    case 'zoom':{const pts=[randomFloor(),randomFloor(),randomFloor()];SFX.patter();return pts.map(p=>({t:'walk',x:p[0],y:p[1],speed:3.2})).concat([{t:'jump',h:60,ms:480,twist:1,quiet:true}]);}
    case 'spin':return [0,1,2,3].map(i=>({t:'jump',h:30,ms:330,twist:i%2?1:-1,quiet:true,on:()=>{a.dir=-a.dir;}})).concat([{t:'wait',ms:700,pose:'stand',faceCam:true,on:sfx}]);
  }
  return [];
}
function runCmd(c){
  const a=sel||anim;if(!a||isBean(a))return;closeAllBubbles();
  if(a.main&&sleeping)return;
  enqueueA(a,cmdSteps(a,c),{interrupt:true});
  if(a.main)playBonus();else{const k=kitOf(a)||houseOf(a);if(k){k.cmdDay=k.cmdDay===state.day?k.cmdDay:state.day;k.cmdN=(k.cmdDay===state.day?(k.cmdN||0):0)+1;if(k.cmdN<=5){k.fun=clamp(k.fun+2);k.bond=clamp(k.bond+1);save();renderNeeds();}}}
  track('cmd');
}
function groundTap(x,y){
  const a=sel||anim;
  if(a.main){mode='come';sceneCommand(x,y);return;}
  if(isBean(a)){toast(agName(a)+' is too small to hop about yet. Newborns stay in the nest.');return;}
  const c=clampFloor(x,y);spawnRing(c[0],c[1]);
  enqueueA(a,[{t:'walk',x:c[0],y:c[1],speed:1.6},{t:'wait',ms:1600,pose:'stand',faceCam:true,on:()=>{if(a.kit!==undefined)SFX.kitHonk();else SFX.honk();}}],{interrupt:true});
}
/* ---------- the stations around the yard ---------- */
function bubbleAtItem(pick,html){if(!V3){const sr=$('#stage').getBoundingClientRect();openBubble(html,sr.width/2,sr.height/2);return;}const o=V3.picks.find(p=>p.userData.pick===pick);const l=V3.labels.find(l=>l.obj===o);const pp=o?proj(o.position.x,(l?l.h:1)*.8,o.position.z):{x:200,y:200};openBubble(html,pp.x,pp.y);}
function whoLabel(){const k=kitOf(sel)||houseOf(sel);return k?k.name:state.name;}
function laneHtml(){const s=state,k=kitOf(sel),age=kAge(),okK=k&&age>=WEANING,hh=houseOf(sel);const can=k?okK:true;
  const visitOk=hh?true:k?okK:ACTIONS.find(x=>x.id==='visit').can(s);
  return '<div class="kmhead"><b>The lane</b><small>With '+esc(whoLabel())+(k&&!okK?' (from 2 months old)':'')+'</small></div><button data-pet="st:explore"'+(can&&s.ap>=1?'':' disabled')+'>Take a walk<small>1 energy</small></button><button data-pet="st:visit"'+(visitOk&&s.ap>=1?'':' disabled')+'>Visit a neighbour<small>'+(visitOk?'1 energy':k?'from 2 months old':stageOf(s)==='kit'?'from 2 months old':'once the kits leave the nest')+'</small></button>';}
function tapItem(pk){
  const s=state,id=pk.item,ki=selKit();
  const fake={getAttribute:n=>n==='data-toy'?pk.toy:null};
  const ev=s.event&&!s.event.done&&s.event.day===s.day?s.event.id:null;
  if(id==='event'||(ev==='storm'&&id==='bed')||(ev==='tunnel'&&id==='post')||(ev==='hen'&&id==='hen')||(ev==='thief'&&id==='patch')){resolveEvent();return;}
  switch(id){
    case 'gate':SFX.door();bubbleAtItem(pk,laneHtml());return;
    case 'phone':SFX.pop();bubbleAtItem(pk,'<div class="kmhead"><b>The farm phone</b><small>A calendar of chores and the vet\'s number</small></div><button data-pet="st:vet">Call the vet<small>for '+esc(whoLabel())+'</small></button><button data-pet="st:work"'+(s.ap>=2?'':' disabled')+'>Work shift: farm chores<small>2 energy, +25 coins</small></button>');return;
    case 'wardrobe':SFX.door();openWardrobe(ki!==null?{kind:'kit',i:ki}:sel&&sel.h!==undefined?{kind:'house',i:sel.h}:{kind:'main'});return;
    case 'shop':openShop();return;
    case 'string':if(ki!==null)kitCare(ki,'kstring');else if(selHouse()!==null)houseCare(selHouse(),'string');else act('string');return;
    case 'clover':if(ki!==null)kitCare(ki,'kclover');else if(selHouse()!==null)houseCare(selHouse(),'clover');else act('clover');return;
    case 'food':if(ki!==null){kitCare(ki,'kfeed');return;}if(selHouse()!==null){houseCare(selHouse(),'feed');return;}break;
    case 'water':if(ki!==null){kitCare(ki,'kwater');return;}if(selHouse()!==null){houseCare(selHouse(),'water');return;}break;
    case 'nest':{const list=ACTIONS.filter(a=>a.baby&&(!a.show||a.show(s)));if(list.length>1){bubbleAtItem(pk,'<div class="kmhead"><b>The nest</b></div>'+list.map(a=>'<button data-pet="act:'+a.id+'"'+(a.can(s)&&s.ap>=a.ap?'':' disabled')+'>'+(typeof a.label==='function'?a.label(s):a.label)+'<small>'+a.ap+' energy</small></button>').join(''));return;}break;}
  }
  if(id==='nest'&&!(s.litter||s.pregnant))return;
  itemTap(id,fake);
}
function stationAction(k){const s=state,ki=selKit(),hi=selHouse();
  if(hi!==null&&k!=='work'){houseCare(hi,{explore:'walk',visit:'visit',vet:'vet'}[k]);return;}
  switch(k){
    case 'explore':if(ki!==null)kitCare(ki,'kwalk');else act('explore');break;
    case 'visit':if(ki!==null)kitCare(ki,'kvisit');else act('visit');break;
    case 'vet':if(ki!==null)kitCare(ki,'kvet');else act('vet');break;
    case 'work':act('work');break;
  }}
/* the kit's own vet visit */
function openKitVet(i){
  const s=state,L=s.litter,k=L&&L.kittens[i];if(!k)return;const age=kAge();
  const sv=[{k:'kcheck',name:'Check-up for '+esc(k.name),sub:k.sniffle?'Clears the sniffle. Health +30.':'Weight, eyes, ears, teeth. Health +30.',price:15,ok:true,fx:()=>{k.health=clamp((k.health||60)+30);k.sniffle=false;log('Dr. Adeyemi checks '+k.name+' on the kitchen scale, peers into each ear and pronounces '+(k.sex==='doe'?'her':'him')+' perfect. 15 coins.','good',true);}},
    {k:'kits',name:'Kit health check, whole litter',sub:L.checked?'Done.':age<3?'From 3 days old.':'Weighs every kit. Litter health +25.',price:25,ok:!L.checked&&age>=3,fx:()=>{L.checked=true;L.health=clamp(L.health+25);L.runtStr=clamp(L.runtStr+15);L.kittens.forEach(x=>x.health=clamp((x.health||60)+10));log('Dr. Adeyemi weighs each kit and checks eyes, ears and bellies. All healthy. 25 coins.','good');}}];
  const h={};let html='<h2>Dr. Adeyemi, for '+esc(k.name)+'</h2><p>You have <b>'+s.money+'</b> coins. A visit costs one energy.</p>';
  sv.forEach(x=>{html+='<div class="item"><div>'+x.name+'<small>'+x.sub+'</small></div><div class="row" style="margin:0"><span class="price">'+x.price+'</span><button class="btn" data-do="'+x.k+'"'+(!x.ok||s.money<x.price||s.ap<1?' disabled':'')+'>Book</button></div></div>';
    h[x.k]=()=>{if(!x.ok||s.money<x.price||s.ap<1)return;s.money-=x.price;s.ap-=1;x.fx();SFX.sparkle();closeModal();render();save();track('vet');};});
  html+='<div class="row"><button class="btn primary" data-do="close">Leave</button></div>';openModal(html,h);
}
/* ---------- all activities in one list (also the way in when 3D is not available) ---------- */
function openActivities(){
  const s=state;const list=ACTIONS.filter(a=>!a.show||a.show(s));
  const h={};let html='<h2>Things to do</h2><p class="stagenote">Everything here is also in the yard: tap the bowls, shed, privy, hutch, gate, phone, wardrobe, string pole and clover patch.</p><div class="actions">';
  list.forEach(a=>{const ok=a.can(s)&&s.ap>=a.ap;html+='<button class="act'+(a.baby?' baby':'')+'" data-do="a_'+a.id+'"'+(ok?'':' style="opacity:.5"')+'><span class="l"><span>'+forMain(typeof a.label==='function'?a.label(s):a.label)+'</span><em>'+(a.ap?a.ap+' energy':'free')+'</em></span><small>'+forMain(typeof a.sub==='function'?a.sub(s):a.sub)+'</small></button>';h['a_'+a.id]=()=>{closeModal();doAction(a);};});
  html+='<button class="act" data-do="a_ward"><span class="l"><span>Wardrobe</span><em>free</em></span><small>Collars, tags and outfits</small></button></div><div class="row"><button class="btn primary" data-do="close">Back to the yard</button></div>';
  h.a_ward=()=>{closeModal();openWardrobe({kind:'main'});};openModal(html,h);
}
