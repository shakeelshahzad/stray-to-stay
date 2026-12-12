'use strict';
/* Render: rebuilds the 3D room when it changes, and the flat fallback room (renderLegacy). */
/* ---------- render ---------- */
function bar(label,val,color,lowAt){return '<div class="bar'+(val<lowAt?' low':'')+'"><span>'+label+'</span><div class="track"><div class="fill" style="width:'+val+'%;background:'+color+'"></div></div><span class="num">'+Math.round(val)+'</span></div>';}
let lastSceneKey='';
function render(){
  const s=state.__real||state;
  if(s.phase==='intro'||!G3.on){renderLegacy();return;}
  $('#intro').classList.add('hidden');$('#game').classList.remove('hidden');
  const rm=roomOf(s);
  const sk=[s.fur,stageOf(s),s.bed||0,s.litterLvl||0,!!s.post,!!s.kittenBed,s.litter?s.litter.kittens.length:0,s.household.length,s.stats.food>30,s.stats.water>30,!!s.pregnant,s.kitchen.food,s.kitchen.milk,s.inv.treats,TOY_KEYS.filter(k=>s.toys[k]).join(),rm.size,JSON.stringify(rm.layout),JSON.stringify(rm.rot),G3.build?(G3.bsel||'b'):''].join('|');
  if(sk!==lastSceneKey){lastSceneKey=sk;build3D(s);syncCrowd();}
  renderHUD();
}
function renderLegacy(){
  const s=state;
  if(s.phase==='intro'){lastSceneKey='';renderIntro();return;}
  $('#intro').classList.add('hidden');$('#game').classList.remove('hidden');
  const st=stageOf(s);
  $('#hTitle').textContent=s.name;
  $('#hChapter').textContent=chapterOf(s);
  $('#hPills').innerHTML='<span class="pill">Day <b>'+s.day+'</b></span><span class="pill">'+STAGES[st].label+', <b>'+ageText(s)+'</b></span><span class="pill"><b>'+s.money+'</b> coins</span>'+(s.friendship?'<span class="pill">Friends <b>♥ '+s.friendship+'</b></span>':'')+'<button class="linkbtn" id="fullBtn">'+(document.body.classList.contains('focus')?'Exit full screen':'Full screen')+'</button><button class="linkbtn" id="soundBtn">'+(s.sound===false?'Sound off':'Sound on')+'</button><button class="linkbtn" id="saveBtn">Save and load</button><button class="linkbtn" id="newGame">New game</button>';
  $('#saveBtn').onclick=openSaveMenu;
  $('#fullBtn').onclick=toggleFull;
  $('#soundBtn').onclick=()=>{s.sound=s.sound===false?true:false;save();render();if(s.sound!==false)SFX.yip();};
  $('#newGame').onclick=()=>openModal('<h2>Start over?</h2><p>This erases '+esc(s.name)+'\'s story and starts a new rainy night.</p><div class="row"><button class="btn primary" data-do="yes">Start over</button><button class="btn" data-do="close">Keep playing</button></div>',{yes:()=>{state=newState();closeModal();save();render();}});
  const sk=[s.fur,st,s.bed||0,s.litterLvl||0,!!s.post,!!s.kittenBed,s.litter?s.litter.kittens.length:0,s.household.map(c=>c.fur+c.name).join(),s.stats.food>30,s.stats.water>30,s.stats.clean>40,!!s.pregnant,Math.round(s.ap/s.apMax*3),s.name,s.kitchen.food,s.kitchen.milk,TOY_KEYS.filter(k=>s.toys[k]).join()].join('|');
  if(sk!==lastSceneKey){lastSceneKey=sk;$('#scene').innerHTML=sceneSVG(s);anim.key='';syncCrowd();if(anim.prop){const p=document.getElementById('prop');if(p){p.innerHTML=propSVG(anim.prop.kind);p.style.display='';}}}
  $('#thoughtL').textContent=thoughtOf(s);
  $('#stagenote').textContent=STAGES[st].note;
  const chips=[];
  chips.push(s.vaccinated?['good','Vaccinated']:st==='baby'?['','Vaccine from 2 months']:['bad','Needs vaccine']);
  if(s.sick)chips.push(['bad','Unwell, see the vet']);
  if(s.pregnant)chips.push(['rose','Expecting, '+(GESTATION-(s.day-s.pregnant.since)===1?'1 day':(GESTATION-(s.day-s.pregnant.since))+' days')+' to go']);
  if(s.litter){const ag=s.day-s.litter.born,left=PUP_DAYS-ag;chips.push(['rose',s.litter.kittens.length+' puppies, '+(ag===1?'1 day':ag+' days')+' old · decision in '+(left===1?'1 day':left+' days')]);}
  if(s.litter)chips.push([s.litter.clean<40?'bad':'','Nest '+(s.litter.clean<40?'needs tidying':'clean')]);
  if(s.litter)chips.push([s.litter.social>=60?'good':'','Puppies '+(s.litter.social>=60?'friendly':'still shy')]);
  if(s.spayed)chips.push(['good',s.sex==='boy'?'Neutered':'Spayed']);
  s.household.forEach(c=>chips.push(['lamp',c.name+' '+(c.sex==='girl'?'♀':'♂')+' lives here too']));
  {const tc=TOY_KEYS.filter(k=>s.toys[k]).length;if(tc)chips.push(['',tc+(tc===1?' toy':' toys')+' in the box']);const lowK=st==='baby'?s.kitchen.milk<2:s.kitchen.food<3;chips.push([lowK?'bad':'',st==='baby'?'Kitchen: '+s.kitchen.milk+' milk':'Kitchen: '+s.kitchen.food+' meals']);}
  $('#chips').innerHTML=chips.map(c=>'<span class="chip '+c[0]+'">'+esc(c[1])+'</span>').join('');
  $('#bars').innerHTML=bar('Health',s.health,s.health<30?'var(--bad)':'var(--sage)',30)+bar('Food',s.stats.food,'var(--warn)',35)+bar('Water',s.stats.water,'var(--sky)',35)+bar('Fun',s.stats.fun,'var(--lamp)',30)+bar('Clean',s.stats.clean,'#b7c9a8',35)+bar('Trust',s.stats.bond,'var(--rose)',0);
  let pips='';for(let i=0;i<Math.max(s.apMax,s.ap);i++)pips+='<i class="'+(i<s.ap?'':'off')+'"></i>';
  $('#energy').innerHTML='<span>Energy today</span>'+pips+'<span>'+s.ap+' left</span>';
  $('#actions').innerHTML=ACTIONS.filter(a=>!a.inScene&&(!a.show||a.show(s))).map(a=>{
    const ok=a.can(s)&&s.ap>=a.ap;
    return '<button class="act" data-action="'+a.id+'"'+(ok?'':' aria-disabled="true" style="opacity:.42"')+'><span class="l"><span>'+(typeof a.label==='function'?a.label(s):a.label)+'</span><em>'+(a.ap?a.ap+' energy':'free')+'</em></span><small>'+(typeof a.sub==='function'?a.sub(s):a.sub)+'</small></button>';
  }).join('');
  $('#journal').innerHTML=s.log.slice(0,40).map(e=>'<li class="'+e.kind+'"><span>Day '+e.day+'</span><p>'+esc(e.text)+'</p></li>').join('');
}
$('#actions').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=ACTIONS.find(x=>x.id===b.getAttribute('data-action'));if(a)doAction(a);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').classList.contains('open')&&!laser&&!walk&&!strg&&!visit&&!bath&&!bedtime&&!(state.litter&&state.day-state.litter.born>=PUP_DAYS)&&state.phase!=='over'&&!(state.deaths&&state.deaths.length)){closeModal();render();}});

