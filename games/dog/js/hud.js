'use strict';
/* Selected dog and subject views, the HUD, the action ring, tricks, journal and settings. */
/* ---------- which dog is selected, and puppies as full subjects ---------- */
function ensurePupStats(k){if(!k.stats||typeof k.stats!=='object')k.stats={};const d={food:70,water:70,fun:50,clean:70,bond:typeof k.bond==='number'?k.bond:(k.born!==undefined?30:0),health:80};for(const x in d)if(typeof k.stats[x]!=='number')k.stats[x]=d[x];k.bond=k.stats.bond;return k.stats;}
function selInfo(id){
  const s=R();id=id||sel;
  if(id==='main')return {id:'main',kind:'main',name:s.name,fur:s.fur,look:s.look,sex:s.sex||'girl'};
  const p=id.split(':'),i=+p[1];
  if(p[0]==='p'&&s.litter&&s.litter.kittens[i]){const k=s.litter.kittens[i];ensurePupStats(k);return {id:id,kind:'pup',i:i,k:k,name:k.name,fur:k.fur,look:k.look,sex:k.sex,age:s.day-s.litter.born};}
  if(p[0]==='h'&&s.household[i]){const h=s.household[i];ensurePupStats(h);return {id:id,kind:'house',i:i,h:h,k:h,name:h.name,fur:h.fur,look:h.look,sex:h.sex,age:s.day-h.born};}
  return null;
}
function needsOf(info){const s=R();
  if(info.kind==='main')return {health:s.health,food:s.stats.food,water:s.stats.water,fun:s.stats.fun,clean:s.stats.clean,bond:s.stats.bond};
  if(info.kind==='pup'||info.kind==='house'){const st=info.k.stats;return {health:st.health,food:st.food,water:st.water,fun:st.fun,clean:st.clean,bond:st.bond};}
  return null;}
function selectDog(id,openIt){if(!selInfo(id))id='main';sel=id;if(id.charAt(0)==='p'&&state&&!R().pupTapped){R().pupTapped=1;save();}renderHUD();if(id.charAt(0)==='p')SFX.puppySqueak();else if(id.charAt(0)==='h')SFX.woof(260,1);if(openIt)openRing();}
/* every dog's age in days on the puppy clock: 5 days to a month. The main dog arrived at about a month old. */
function ageD(inf){const s=R();return !inf||inf.kind==='main'?(s.bornDay!=null?s.day-s.bornDay:DAYS_PER_MONTH+(s.day-1)):inf.age;}
function entOf(inf){return inf?crowd.find(c=>c.kind===inf.kind&&c.i===inf.i):null;}
/* tricks need a little growing up first */
const TRICK_AGE={come:0,sit:5,speak:5,jump:5,run:5,spin:10,stay:10,paw:10,beg:10,bow:10,fetch:10,roll:12,dead:12};
function ageWhy(d){return d<=5?'From 1 month':d<=10?'From 2 months':'From 10 weeks';}
/* text written for a girl, turned round for a boy */
const HER_OBJ=new Set('a an the to up out in on off down over with for from again too and or but as at into onto round around away home through all every one some that this very so more close closer first last now then there here before after while until like if when gently softly carefully twice once properly is was'.split(' '));
const HER_VERB=new Set('let lets watch watched watching make made help helped see saw hear heard'.split(' '));
function forSex(text,sex){if(sex!=='boy'||!text)return text;
  return String(text).replace(/\b(she|herself|hers|her|girl)\b(\s*)([A-Za-z\u00C0-\u017F']*)/gi,(m,w,sp,nx,off,str)=>{
    const lw=w.toLowerCase(),cap=w.charAt(0)!==lw.charAt(0);let r;
    if(lw==='she')r='he';else if(lw==='herself')r='himself';else if(lw==='hers')r='his';else if(lw==='girl')r='boy';
    else{const prev=(str.slice(0,off).match(/([A-Za-z']+)\W*$/)||[])[1];const obj=!nx||HER_OBJ.has(nx.toLowerCase())||!!(prev&&HER_VERB.has(prev.toLowerCase()));r=obj?'him':'his';}
    if(cap)r=r.charAt(0).toUpperCase()+r.slice(1);return r+sp+nx;});}
function subjSex(){return state&&state.sex==='boy'?'boy':'girl';}
/* While a puppy does a walk, a vet visit or a mini-game, `state` points at a view of the
   puppy: its name, coat, needs and age, with money, energy and the journal still shared. */
function pupView(i){return compView(selInfo('p:'+i));}
function compView(inf){
  const real=R(),k=inf.k;ensurePupStats(k);
  const over={name:k.name,fur:k.fur,look:k.look,sex:k.sex||'girl',stats:k.stats,health:k.stats.health,vaccinated:!!k.vaccinated,sick:!!k.sick,pregnant:null,spayed:true,__pupAge:inf.age,__rec:k,__inf:inf};
  return new Proxy(real,{get(t,p){if(p==='__real')return t;if(Object.prototype.hasOwnProperty.call(over,p))return over[p];return t[p];},
    set(t,p,v){if(Object.prototype.hasOwnProperty.call(over,p)){over[p]=v;if(p==='health')k.stats.health=v;else if(p==='vaccinated')k.vaccinated=v;else if(p==='sick')k.sick=v;else if(p==='look')k.look=v;return true;}t[p]=v;return true;},
    has(t,p){return Object.prototype.hasOwnProperty.call(over,p)||(p in t);}});
}
function beginSubject(){const inf=selInfo();if(inf&&inf.kind!=='main'){state=compView(inf);return true;}return false;}
function endSubject(){if(state&&state.__real){const v=state;state=v.__real;const k=v.__rec;if(k&&k.stats)k.bond=k.stats.bond;save();renderHUD();}}

/* ---------- status, picker, thought ---------- */
function pipRow(s){let p='';for(let i=0;i<Math.max(s.apMax,s.ap);i++)p+='<i class="'+(i<s.ap?'on':'')+'"></i>';return p;}
function renderHUD(){
  const s=R();if(!s||s.phase!=='home')return;const st=stageOf(s);
  if(!selInfo(sel))sel='main';
  $('#plaque').innerHTML='<div class="pname">'+esc(s.name)+'</div><div class="pchap">'+esc(chapterOf(s))+'</div>'
    +'<div class="prow"><span>'+ic('cal')+'Day <b>'+s.day+'</b></span><span>'+STAGES[st].label+', <b>'+ageText(s)+'</b></span><span>'+ic('coin')+'<b>'+s.money+'</b> coins</span><span>'+ic('heart')+'Friends <b>'+(s.friendship||0)+'</b></span></div>'
    +'<div class="prow energy3"><span>'+ic('bolt')+'Energy</span><span class="pips">'+pipRow(s)+'</span><span><b>'+s.ap+'</b> left<span class="hint"> · tap the bed to end the day</span></span></div>';
  const dogs=[selInfo('main')];if(s.litter)s.litter.kittens.forEach((k,i)=>dogs.push(selInfo('p:'+i)));s.household.forEach((h,i)=>dogs.push(selInfo('h:'+i)));
  if(s.litter&&!s.pupHint){s.pupHint=1;save();setTimeout(()=>toast('Tap a puppy, or its name below, to care for it.',6500),700);}
  $('#picker').innerHTML=dogs.map(d=>'<button class="pk'+(d.id===sel?' on':'')+(d.kind==='pup'&&!s.pupTapped?' nudge':'')+'" data-sel="'+d.id+'" aria-pressed="'+(d.id===sel)+'"><span class="dot" style="background:'+(FURS[d.fur]||FURS.golden).base+';border-color:'+((FURS[d.fur]||FURS.golden).belly)+'"></span>'+esc(d.name)+(d.kind!=='main'?' <small>'+(d.sex==='girl'?'♀':'♂')+'</small>':'')+'</button>').join('');
  const inf=selInfo();
  let sub='',chips=[];
  if(inf.kind==='main'){sub=STAGES[st].label+' · '+ageText(s);
    chips.push(s.vaccinated?'Vaccinated':st==='baby'?'Vaccine from 2 months':'Needs vaccine');if(s.sick)chips.push('Unwell, see the vet');
    if(s.pregnant){const l=GESTATION-(s.day-s.pregnant.since);chips.push('Expecting, '+(l===1?'1 day':l+' days')+' to go');}
    if(s.litter){const left=PUP_DAYS-(s.day-s.litter.born);chips.push(s.litter.kittens.length+' puppies · decision in '+(left===1?'1 day':left+' days'));}
    if(s.spayed)chips.push(s.sex==='boy'?'Neutered':'Spayed');}
  else if(inf.kind==='pup'){const a=inf.age;sub=(a<10?'Baby puppy':'Puppy')+' · '+(a<5?a+(a===1?' day':' days'):Math.floor(a/5)+(Math.floor(a/5)===1?' month':' months'))+' · bond '+Math.round(inf.k.stats.bond);
    chips.push(inf.k.vaccinated?'Vaccinated':a<10?'Vaccine from 2 months':'Needs vaccine');if(inf.k.sick)chips.push('Unwell');chips.push('Leaves home in '+(PUP_DAYS-a)+' days');}
  else{const a=inf.age;sub='Lives here · '+(a<30?'puppy':a<60?'young dog':'grown dog')+' · bond '+Math.round(inf.k.stats.bond);
    chips.push(inf.k.vaccinated?'Vaccinated':a<10?'Vaccine from 2 months':'Needs vaccine');if(inf.k.sick)chips.push('Unwell');}
  $('#selcard').innerHTML='<div class="sname">'+esc(inf.name)+(inf.kind!=='main'?' <small>'+(inf.sex==='girl'?'♀':'♂')+'</small>':'')+'</div><div class="ssub">'+esc(sub)+'</div>'+(chips.length?'<div class="schips">'+chips.map(c=>'<span>'+esc(c)+'</span>').join('')+'</div>':'')
    +'<button class="btn small" data-hud="ring">Tricks and care</button>';
  $('#thought').textContent=inf.kind==='main'?thoughtOf(s):pupThought(inf);
  const n=needsOf(inf);
  $('#needs').innerHTML=n?NEED_DEF.map(d=>{const v=Math.round(n[d[0]]);return '<span class="nd'+(v<30?' low':'')+'" title="'+d[3]+' '+v+'">'+ic(d[1],d[2])+'<b>'+v+'</b></span>';}).join(''):'';
  $('#needs').style.display=n?'':'none';
  const ph=$('#plaque').offsetHeight;if(ph)$('#hud').style.setProperty('--ph',ph+'px');
  if(G3.base&&G3.W<600&&$('#plaque').offsetTop+ph!==G3.plq)fitCam();
  if(typeof renderMissions==='function')renderMissions();
  if(typeof renderEvent==='function')renderEvent();
}
function pupThought(inf){const k=inf.k,st=k.stats,a=inf.age;
  const low=[['food',st.food,k.name+' is chewing your sleeve. Hungry.'],['water',st.water,k.name+' licks the empty bowl, hopefully.'],['clean',st.clean,k.name+' rolled in something. Brush time.'],['fun',st.fun,k.name+' is bored and nibbling a sibling\'s ear.']].sort((x,y)=>x[1]-y[1])[0];
  if(low[1]<35)return low[2];
  const his=k.sex==='girl'?'her':'his';
  if(inf.kind==='house')return a<30?k.name+' is chewing '+his+' own tail with great focus.':k.name+' is snoozing in a patch of sun, one ear twitching.';
  return a<5?k.name+' is a warm, squeaking bean. Eyes not open yet.':a<10?k.name+' wobbles after '+R().name+' and falls over '+his+' own paws.':k.name+' races round the rug and pounces on everything that moves.';}

/* ---------- per-frame: tags, needs and the ring follow the dogs ---------- */
function hudTick(now){
  const layer=$('#tags3');if(!layer||!G3.W)return;
  const gs=Object.values(G3.dogs),placed=[];let ndp=null;
  const items=gs.filter(g=>g.head&&!g.hidden).map(g=>{const p=proj(new THREE.Vector3(g.head.x,g.head.y+.32*Math.max(.5,g.sc),g.head.z));return {g:g,x:p.x,y:p.y,w:(g.name||'').length*6.6+14};}).sort((a,b)=>b.y-a.y);
  const keep={};
  items.forEach(it=>{let y=it.y;let moved=true;while(moved){moved=false;for(const q of placed){if(Math.abs(q.x-it.x)<(q.w+it.w)/2&&Math.abs(q.y-y)<15){y=q.y-15;moved=true;}}}placed.push({x:it.x,y:y,w:it.w});
    const id='t3_'+it.g.sel.replace(':','_');keep[id]=1;let el=document.getElementById(id);
    if(!el){el=document.createElement('div');el.id=id;el.className='ntag3';layer.appendChild(el);}
    if(el.textContent!==it.g.name)el.textContent=it.g.name;el.classList.toggle('on',it.g.sel===sel);
    el.style.transform='translate('+it.x.toFixed(0)+'px,'+y.toFixed(0)+'px) translate(-50%,-100%)';
    el.dataset.lead=(it.y-y>4)?'1':'';el.style.setProperty('--lead',(it.y-y).toFixed(0)+'px');
    if(it.g.sel===sel){const nd=$('#needs'),hw=nd.offsetWidth/2+6,nx=Math.max(hw,Math.min(nd.parentNode.clientWidth-hw,it.x));ndp=[nx,y-18,y<90||y>G3.H-20];}
  });
  Array.prototype.slice.call(layer.children).forEach(el=>{if(!keep[el.id])el.remove();});
  const sg=gs.find(g=>g.sel===sel);
  const rg=$('#ring');if(rg.classList.contains('open')&&sg){const p=proj(new THREE.Vector3(sg.X,.35*sg.sc,sg.Z));rg.style.left=clamp(p.x,150,G3.W-150)+'px';rg.style.top=clamp(p.y,160,G3.H-150)+'px';}
  /* the needs strip sits above the open ring, so no ring button covers it */
  if(ndp){const nd=$('#needs');let ny=ndp[1];if(rg.classList.contains('open')&&sg)ny=Math.min(ny,parseFloat(rg.style.top)-(+rg.dataset.r||96)*.86-20);
    nd.style.visibility=ndp[2]||ny<70?'hidden':'';nd.style.transform='translate('+ndp[0].toFixed(0)+'px,'+ny.toFixed(0)+'px) translate(-50%,-100%)';}
  if(!sg&&sel!=='main'){sel='main';renderHUD();}
}

/* ---------- floating hearts, notes and sparks, drawn over the 3D view ---------- */
function fx3(kind,x,y,n){
  if(!G3.W)return;const layer=$('#fx3');if(!layer)return;
  /* find the dog whose head is closest to this point, else use the floor */
  let pos=null,bd=1e9;
  const s=R();const cands=[{x:anim.x,y:anim.y-80*STAGES[stageOf(s)].scale,g:G3.dogs.main}].concat(crowd.map(e=>({x:e.x,y:e.y-80*growScale(entAge(e)),g:G3.dogs[e.key]})));
  cands.forEach(c=>{const d=Math.hypot(c.x-x,c.y-y);if(d<bd&&c.g&&c.g.head){bd=d;pos=c;}});
  let p;if(pos&&bd<90){p=proj(new THREE.Vector3(pos.g.head.x,pos.g.head.y+.25,pos.g.head.z));}else{const w=w3(x,y+50);p=proj(new THREE.Vector3(w[0],.7,w[1]));}
  for(let i=0;i<(n||3);i++){const el=document.createElement('div');el.className='p3 '+kind;el.style.left=(p.x+rr(-26,26)).toFixed(0)+'px';el.style.top=(p.y+rr(-8,8)).toFixed(0)+'px';el.style.animationDelay=(i*.15)+'s';
    el.innerHTML=kind==='heart'?ic('heart','#ec8f9f'):kind==='note'?'<span>♪</span>':kind==='bubble'?'<i></i>':kind==='dust'?'<i></i>':ic('clean','#f3b354');layer.appendChild(el);setTimeout(()=>el.remove(),kind==='bubble'?4200:1900);}
}

/* ---------- the ring: tricks, care and outings for the selected dog ---------- */
let ringTab='tricks';
function ringItems(tab){
  const s=R(),inf=selInfo();if(!inf)return [];
  const ad=ageD(inf),ap=s.ap>=1,baby=ad<10,tiny=ad<5,comp=inf.kind!=='main';
  const T=(k,l,ok,why)=>({k:k,l:l,ok:ok!==false,why:why||''});
  if(tab==='tricks'){
    const L={come:'Come',sit:'Sit',stay:'Stay',paw:'Shake paw',roll:'Roll over',spin:'Spin',speak:'Speak',dead:'Play dead',beg:'Beg',bow:'Play bow',jump:'Jump',run:'Zoomies',fetch:'Fetch'};
    return Object.keys(L).map(k=>T(k,L[k],ad>=TRICK_AGE[k],ageWhy(TRICK_AGE[k])+'. '+inf.name+' is still too little.'));}
  if(tab==='care'){
    const owned=TOY_KEYS.filter(k=>s.toys[k]).length;
    if(comp){const k=inf.k,fed=k.fedDay===s.day;return [T('pet','Pet'),T('cuddle','Cuddle · 1',ap),T('brush','Brush · 1',ap),T('feed',(baby?'Bottle':'Feed')+' · 1',ap&&!fed&&(baby?s.kitchen.milk>0:s.kitchen.food>0),fed?'Full for today.':baby?'No milk in the kitchen.':'No food in the kitchen.'),T('water','Water · 1',ap),T('treat','Treat',!baby&&s.inv.treats>0,baby?'From 2 months.':'No treats left.'),T('toys','Toys',!tiny&&owned>0,tiny?'From 1 month.':'No toys yet.'),T('dress','Dress up')].concat(inf.kind==='house'?[T('sell','New family')]:[]);}
    return [T('pet','Pet'),T('cuddle','Cuddle · 1',ap),T('brush','Brush · 1',ap),T('feed',(baby?'Bottle':'Feed')+' · 1',ap),T('water','Water · 1',ap),T('treat','Treat',s.inv.treats>0,'No treats left.'),T('toys','Toys',owned>0,'No toys yet.'),T('dress','Dress up')];}
  if(tab==='toys')return TOY_KEYS.filter(k=>s.toys[k]).map(k=>T('toy:'+k,TOYS[k].name+' · 1',ap));
  /* outings */
  const sm=comp&&baby;
  return [T('walk','Walk · 1',ap&&!sm,sm?'From 2 months.':''),T('visit','Neighbours · 1',ap&&!baby,'From 2 months.'),T('vet','Vet · 1',ap),T('laser','Catch the treat · 1',ap&&!tiny,'From 1 month.'),T('string','Ball on a string · 1',ap&&!tiny,'From 1 month.'),T('bath','Bath · 1',ap&&!tiny,'From 1 month.')];
}
function openRing(tab){
  const inf=selInfo();if(!inf||!G3.on)return;ringTab=tab||(ringTab==='toys'?'care':ringTab);
  const items=ringItems(ringTab),n=items.length,R0=n>9?112:96;
  let h='<div class="rcenter"><b>'+esc(inf.name)+'</b><div class="rtabs">'+['tricks','care','out'].map(t=>'<button data-rtab="'+t+'" class="'+(ringTab===t||(ringTab==='toys'&&t==='care')?'on':'')+'">'+({tricks:'Tricks',care:'Care',out:'Out'})[t]+'</button>').join('')+'</div><button class="rclose" data-rk="close" aria-label="Close">'+ic('x')+'</button></div>';
  items.forEach((it,i)=>{const a=-Math.PI/2+i*Math.PI*2/n,x=Math.cos(a)*R0,y=Math.sin(a)*R0*.86;
    h+='<button class="rb'+(it.ok?'':' off')+'" data-rk="'+it.k+'" title="'+esc(it.ok?it.l:it.why)+'" style="transform:translate(calc('+x.toFixed(0)+'px - 50%),calc('+y.toFixed(0)+'px - 50%))">'+esc(it.l)+(it.ok||!it.why?'':'<small>'+esc(it.why.split('.')[0])+'</small>')+'</button>';});
  if(!n)h+='<p class="rnone">Nothing here yet.</p>';
  const rg=$('#ring');rg.innerHTML=h;rg.dataset.r=R0;rg.classList.add('open');hudTick(performance.now());
}
function closeRing(){const rg=$('#ring');if(rg)rg.classList.remove('open');}
function ringDo(k){
  const inf=selInfo();if(!inf)return;const s=R();
  if(k==='close'){closeRing();return;}
  const it=ringItems(ringTab).find(x=>x.k===k);if(it&&!it.ok){toast(it.why||'Not right now.');return;}
  if(k==='toys'){openRing('toys');return;}
  closeRing();
  if(k==='dress'){openWardrobe(inf.kind==='main'?'main':inf.kind==='pup'?'p:'+inf.i:'h:'+inf.i);return;}
  const TRICKS=['come','sit','stay','paw','roll','spin','speak','dead','beg','bow','jump','run','fetch'];
  if(TRICKS.indexOf(k)>=0){if(inf.kind==='main')mainTrick(k);else compTrick(inf,k);if(typeof missionEvent==='function')missionEvent('trick',k);return;}
  if(inf.kind==='main'){
    if(k==='pet')petDog();else if(k.indexOf('toy:')===0)playToy(k.slice(4));
    else if(k==='visit'||k==='walk'||k==='vet'||k==='laser'||k==='string'||k==='bath'||k==='cuddle'||k==='brush'||k==='feed'||k==='water'||k==='treat')act(k);
    return;}
  if(k==='sell'){if(inf.kind==='house'&&!walk3&&!bath&&!laser&&!state.__real&&!$('#modal').classList.contains('open'))openSellHouse(inf.i);return;}
  /* a puppy, or a dog who lives here */
  if(k==='pet'||k==='cuddle'||k==='brush'||k==='feed'||k==='treat'||k==='water'){compCare(inf,k);return;}
  if(k.indexOf('toy:')===0){compCare(inf,'toy',k.slice(4));return;}
  if(['walk','visit','vet','laser','string','bath'].indexOf(k)>=0){beginSubject();act(k);if(!$('#modal').classList.contains('open'))endSubject();return;}
}

/* ---------- tricks for the main dog: small animation steps ---------- */
const TRICK_STEPS={
  sit:{ms:3200,pose:'sit',snd:'pant'},stay:{ms:4600,pose:'sit',trick:'stay',snd:null,txt:'Stay...'},paw:{ms:2600,pose:'sit',trick:'paw',snd:'yip'},
  roll:{ms:1500,pose:'lie',trick:'roll',snd:'tumble'},spin:{ms:1000,pose:'walk',trick:'spin',snd:'patter'},speak:{ms:1700,pose:'sit',trick:'speak',snd:'woof'},
  dead:{ms:2800,pose:'lie',trick:'dead',snd:'sigh'},beg:{ms:2500,pose:'sit',trick:'beg',snd:'whine'},bow:{ms:1700,pose:'walk',trick:'bow',snd:'growlPlay'}
};
function mainTrick(k){
  if(reducedMotion){toast('Good girl!');playBonus();return;}
  const a=anim,top=dogTop();
  if(k==='come'){const p=isoP(.72,.72);enqueue([{t:'walk',x:p[0],y:p[1],speed:2},{t:'wait',ms:1400,on:()=>{SFX.woof();spawnFx('heart',p[0],dogTop(),3);}}],{interrupt:true});}
  else if(k==='jump')enqueue([{t:'jump',h:80,ms:620},{t:'jump',h:60,ms:520},{t:'wait',ms:700,on:()=>spawnFx('spark',a.x,dogTop(),3)}],{interrupt:true});
  else if(k==='run'){const pts=[0,1,2,3].map(()=>randomFloor());enqueue(pts.map(p=>({t:'walk',x:p[0],y:p[1],speed:3})).concat([{t:'wait',ms:1200,on:()=>SFX.pant(1500)}]),{interrupt:true});}
  else if(k==='fetch'){const p=randomFloor();enqueue([{t:'wait',ms:200},{t:'catch'},{t:'wait',ms:800}],{interrupt:true});throwBall(p[0],p[1]);}
  else{const T=TRICK_STEPS[k];if(!T)return;if(T.txt)sayAt('main',T.txt,T.ms);
    enqueue([{t:'wait',ms:T.ms,pose:T.pose,trick:T.trick,on:()=>{if(T.snd&&SFX[T.snd]){SFX[T.snd](k==='speak'?0:undefined);if(k==='speak')setTimeout(()=>SFX.woof(),500);}},after:()=>spawnFx('heart',anim.x,dogTop(),3)}],{interrupt:true});}
  playBonus();
}
/* ---------- puppies take commands too ---------- */
function pupTrick(i,k){compTrick(selInfo('p:'+i),k);}
function compTrick(inf,k){
  const e=entOf(inf),s=R();if(!e||!inf)return;const k0=inf.k;ensurePupStats(k0);
  const sq=inf.kind==='pup'?()=>SFX.puppySqueak():()=>SFX.woof(inf.age<30?320:210,1);
  let q;
  if(k==='come'){const p=isoP(.7,.74);q=[{t:'walk',x:p[0],y:p[1],speed:2},{t:'wait',ms:1300,on:()=>{sq();spawnFx('heart',p[0],p[1]-40,2);}}];}
  else if(k==='jump')q=[{t:'wait',ms:520,jump:34,pose:'sit',on:()=>SFX.boing()},{t:'wait',ms:480,jump:26,pose:'sit'},{t:'wait',ms:500,pose:'sit'}];
  else if(k==='run'){q=[0,1,2].map(()=>{const p=randomNear({x:e.x,y:e.y},200);return {t:'walk',x:p[0],y:p[1],speed:3};});}
  else if(k==='fetch'){const p=randomNear({x:e.x,y:e.y},220);throwBall2(e,p);q=[{t:'wait',ms:500},{t:'walk',x:p[0],y:p[1],speed:2.6},{t:'wait',ms:900,on:()=>{sq();spawnFx('spark',p[0],p[1]-30,3);},after:()=>{anim.ball=null;}}];}
  else if(k==='sit')q=[{t:'wait',ms:2600,pose:'sit',on:sq}];
  else{const T=TRICK_STEPS[k];if(!T)return;if(T.txt)sayAt(inf.id,T.txt,T.ms);q=[{t:'wait',ms:T.ms,pose:T.pose,trick:T.trick,on:sq}];}
  e.cmd=q;
  if(k0.playDay!==s.day){k0.playDay=s.day;k0.playN=0;}
  if(k0.playN<5){k0.playN++;k0.stats.fun=clamp(k0.stats.fun+3);if(k0.playN%2)k0.stats.bond=clamp(k0.stats.bond+1);k0.bond=k0.stats.bond;save();renderHUD();}
}
function throwBall2(e,p){const c=clampFloor(p[0],p[1]);anim.ball={x:e.x,y:e.y,from:{x:e.x,y:e.y},to:{x:c[0],y:c[1]},t:0,dur:.8,arc:true,h:50,by:0};SFX.whoosh();}
function entCmd(e,now,dt){
  const q=e.cmd;if(!q||!q.length)return false;const c=q[0];
  if(!c.t0){c.t0=now;if(c.on)c.on();}
  if(c.t==='walk'){e.tx=c.x;e.ty=c.y;e.speed=c.speed||1.6;e.bouncy=c.speed>2;e.trick=null;const arrived=moveEnt(e,dt);e.pose=arrived?'sit':'walk';if(arrived)q.shift();}
  else{const p=(now-c.t0)/c.ms;e.trick=c.trick?{kind:c.trick,p:p}:null;e.pose=c.pose||'sit';e.hop=c.jump?4*c.jump*p*(1-p):0;if(p>=1){e.trick=null;e.hop=0;q.shift();if(c.after)c.after();}}
  if(!q.length){e.cmd=null;e.beh='sit';e.tx=e.x;e.ty=e.y;e.restPose='sit';e.until=now+3000;}
  return true;
}
/* a speech bubble that follows a dog for a moment */
function sayAt(id,text,ms){const layer=$('#fx3');if(!layer)return;const el=document.createElement('div');el.className='say';el.textContent=text;layer.appendChild(el);
  const t0=performance.now();(function f(){const g=Object.values(G3.dogs).find(x=>x.sel===id);if(!g||performance.now()-t0>ms){el.remove();return;}const p=proj(new THREE.Vector3(g.head.x,g.head.y+.5*Math.max(.5,g.sc),g.head.z));el.style.left=p.x+'px';el.style.top=p.y+'px';requestAnimationFrame(f);})();}

/* ---------- tapping the floor and the furniture ---------- */
function floorTap(x,y){
  const inf=selInfo();
  if(inf&&inf.kind!=='main'){const e=entOf(inf);if(e){const c=clampFloor(x,y);ring3D(c[0],c[1]);e.cmd=[{t:'walk',x:c[0],y:c[1],speed:1.8},{t:'wait',ms:900,on:()=>inf.kind==='pup'?SFX.puppySqueak():SFX.woof(inf.age<30?320:210,1)}];}return;}
  mode='come';sceneCommand(x,y);
}
function menuAt(items,X,Y,Z){const p=proj(new THREE.Vector3(X,Y,Z));const host=$('#scene').getBoundingClientRect(),pr=$('#scenePanel').getBoundingClientRect();
  showMenu(items,0,0);const m=$('#dogMenu');m.style.left=clamp(p.x+host.left-pr.left,130,pr.width-130)+'px';m.style.top=(p.y+host.top-pr.top)+'px';m.style.transform=(p.y<m.offsetHeight+20)?'translate(-50%,14px)':'translate(-50%,-100%)';}
function objPos(id){const o=G3.pick.find(x=>x.userData.item===id);if(!o)return [G3.S/2,1,G3.S/2];const v=new THREE.Vector3();o.getWorldPosition(v);const b=new THREE.Box3().setFromObject(o);return [v.x,b.max.y+.05,v.z];}
function itemTap3D(id){
  const s=R(),inf=selInfo(),who=inf?inf.name:s.name,ap=s.ap>=1;
  const p=objPos(id);
  const ad=ageD(inf),comp=inf&&inf.kind!=='main';
  if(id==='door'){const sm=comp&&ad<10,bb=ad<10;
    menuAt([['','Front door · '+who],['out:walk','Walk '+who,'1 energy',ap&&!sm],['out:visit','Visit the neighbours','1 energy',ap&&!bb]],p[0],p[1],p[2]);return;}
  if(id==='phone'){menuAt([['','Phone and calendar'],['out:vet','Call the vet for '+who,'1 energy',ap],['act:work','Pick up a shift','2 energy, +25 coins',s.ap>=2]],p[0],p[1],p[2]);return;}
  if(id==='toybox'){const owned=TOY_KEYS.filter(k=>s.toys[k]),tiny=comp&&ad<5;
    menuAt([['','Toys and games · '+who]].concat(owned.map(k=>['toy:'+k,TOYS[k].name,'1 energy',ap&&!tiny])).concat([['out:laser','Catch the treat','mini-game, 1 energy',ap&&!tiny],['out:string','Ball on a string','mini-game, 1 energy',ap&&!tiny]]),p[0],p[1],p[2]);return;}
  if(id==='wardrobe'){openWardrobe(inf.kind==='main'?'main':inf.kind==='pup'?'p:'+inf.i:'h:'+inf.i);return;}
  if(id==='shop'){openShop();return;}
  if(id==='bed'){if(s.ap>0)menuAt([['bedtime','Bedtime',s.ap+' energy unused',true],['cancel','Not yet','keep playing',true]],p[0],p[1],p[2]);else goToBed();return;}
  if((id==='food'||id==='water')&&comp){compCare(inf,id==='food'?'feed':'water');return;}
  itemTap(id==='booth'?'litter':id,null);
}
/* menu clicks from the item menus above */
function menuCmd(k){
  const inf=selInfo();
  if(k.indexOf('out:')===0){const a=k.slice(4);if(inf&&inf.kind!=='main'){beginSubject();act(a);if(!$('#modal').classList.contains('open'))endSubject();}else act(a);return true;}
  if(k.indexOf('act:')===0){act(k.slice(4));return true;}
  if(k.indexOf('toy:')===0&&inf&&inf.kind!=='main'){compCare(inf,'toy',k.slice(4));return true;}
  return false;
}

/* ---------- journal and settings, opened from icons in the box ---------- */
function openJournal(){const s=R();openModal('<h2>Journal</h2><p class="small">'+esc(s.name)+'\'s story so far, newest first.</p><ol class="jlist">'+s.log.slice(0,80).map(e=>'<li class="'+e.kind+'"><span>Day '+e.day+'</span><p>'+esc(e.text)+'</p></li>').join('')+'</ol><div class="row"><button class="btn primary" data-do="close">Close</button></div>');}
function openSettings(){const s=R(),m=$('#settings');if(m.classList.contains('open')){m.classList.remove('open');return;}
  m.innerHTML='<button data-set="sound">'+(s.sound===false?'Sound: off':'Sound: on')+'</button><button data-set="music">'+(s.music===false?'Music: off':'Music: on')+'</button><button data-set="full">'+(document.body.classList.contains('focus')?'Exit full screen':'Full screen')+'</button><button data-set="save">Save and load</button><button data-set="new">New game</button><div class="credit">Cartoon Dog by PolyOne Studio (sketchfab.com/polyone), CC-BY 4.0</div>';m.classList.add('open');}

/* =====================================================================
   Room layout and building, missions, random events.
   ===================================================================== */
const MOVABLE={bed:'Bed',toybox:'Toy box',food:'Food bowl',water:'Water bowl',nest:'Puppy nest',lamp:'Lamp',post:'Chew bone'};
/* default spots for the Studio flat (ROOM_SIZES[0]), as floor fractions */
const LAYOUT0={bed:[.48,.4],toybox:[.34,.06],food:[.82,.26],water:[.8,.46],nest:[.4,.86],lamp:[.06,.08],post:[.12,.64]};
function kitchenZone(S){S=S||roomS();return {u:1-3.0/S,v:1.44/S};}
function boothZone(S){S=S||roomS();return {u:1.32/S,v:1-1.44/S};}
function roomOf(s){s=s.__real||s;if(!s.room||typeof s.room!=='object')s.room={};if(typeof s.room.size!=='number')s.room.size=0;if(!s.room.layout)s.room.layout={};if(!s.room.rot)s.room.rot={};return s.room;}
function applyLayout(s){
  const rm=roomOf(s),S=roomS(),S0=ROOM_SIZES[0].s,K=kitchenZone(),B=boothZone(),rk=roomK();
  /* a bigger room keeps furniture the same distance from the walls it stands by */
  for(const k in LAYOUT0){const uv=rm.layout[k]||LAYOUT0[k].map(x=>x*S0/S+(x>.5?1-S0/S:0));SPOTS[k]=spotAt(uv[0],uv[1]);}
  SPOTS.kitchen=spotAt(K.u+.06,K.v*.6);SPOTS.litter=spotAt(B.u*.45,(B.v+1)/2);SPOTS.door=spotAt(B.u*.7,.97);
  /* standing spots keep the same world distance from their furniture in every room size */
  Object.assign(DOGSPOT,{eat:{x:SPOTS.food.x-42*rk,y:SPOTS.food.y+2*rk,dir:-1},drink:{x:SPOTS.water.x-42*rk,y:SPOTS.water.y+2*rk,dir:-1},litter:{x:SPOTS.litter.x,y:SPOTS.litter.y+17*rk,dir:1},bed:{x:SPOTS.bed.x,y:SPOTS.bed.y+2*rk},post:{x:SPOTS.post.x+42*rk,y:SPOTS.post.y+6*rk,dir:1},nest:{x:SPOTS.nest.x+56*rk,y:SPOTS.nest.y+4*rk,dir:1},toybox:{x:SPOTS.toybox.x-30*rk,y:SPOTS.toybox.y+22*rk,dir:-1}});
}
function afterBuild(s){const rm=roomOf(s);G3.pick.forEach(o=>{const id=o.userData.item;if(MOVABLE[id]&&rm.rot[id])o.rotation.y=rm.rot[id];if(G3.build&&G3.bsel===id)o.position.y=.06;});}

