'use strict';
/* render: rebuilds the HTML HUD and syncs the 3D room. */
/* ---------- render ---------- */
function hudChips(s){
  const st=stageOf(s),c=[];
  c.push(s.vaccinated?['good','💉 vaccinated']:st==='baby'?['','💉 from 2 months']:['bad','💉 needs vaccine']);
  if(s.sick)c.push(['bad','🤧 unwell']);
  if(s.pregnant){const left=GESTATION-(s.day-s.pregnant.since);c.push(['rose','🤰 '+(left===1?'1 day':left+' days')+' to kittens']);}
  if(s.litter){c.push(['rose','🐾 '+s.litter.kittens.length+' kittens, '+kitAgeText(s.day-s.litter.born)]);c.push([s.litter.clean<40?'bad':'','🧺 nest '+(s.litter.clean<40?'needs tidying':'clean')]);}
  if(s.spayed)c.push(['good','spayed']);
  return c;
}
let lastJournal='';
function render(){
  const s=state;
  if(s.phase==='intro'){R3.key='';renderIntro();return;}
  $('#intro').classList.add('hidden');$('#game').classList.remove('hidden');
  const st=stageOf(s);
  r3Sync(s);
  if(!selA||actorList().indexOf(selA)<0)selA=mom;
  {const want=s.litter&&s.litter.kittens.length&&!(s.hints&&s.hints.kit)?'Tap a kitten, or its name on the sign, to care for it.':'';if(want!==coachText)coach(want);}
  setTimeout(()=>{if(R3.ok&&R3.w<600){const st=$('#hudStatus'),g=$('#hudGoals'),k=st.offsetHeight+'|'+R3.h;if(k!==R3.hudK){R3.hudK=k;fitCam();}}},0);
  let pips='';for(let i=0;i<Math.max(s.apMax,s.ap);i++)pips+='<i class="'+(i<s.ap?'':'off')+'">🐾</i>';
  const cnt=[['','🍽 '+s.pantry+(s.pantry===1?' meal':' meals')],['','🍼 '+s.inv.milk+' milk'],['','🍬 '+s.inv.treats+' treats']];
  if(s.pantry<3&&st!=='baby')cnt[0][0]='bad';
  if(s.inv.toys)cnt.push(['','🪶 feather wand']);
  $('#hudStatus').innerHTML='<h1 id="hTitle">'+esc(s.name)+'</h1><div class="chapter" id="hChapter">'+esc(chapterOf(s))+'</div><div class="sgn-top"><span class="day">Day '+s.day+'</span><span>'+STAGES[st].label+' · '+ageText(s)+'</span></div>'
    +'<div class="sgn-mid"><span title="Coins">🪙 <b>'+s.money+'</b> coins</span><span title="Friendship with the neighbours">🤝 <b>'+(s.friends||0)+'</b></span><span class="nrg" title="Energy left today: '+s.ap+'">⚡'+pips+'</span></div>'
    +'<div class="sgn-low">'+cnt.concat(hudChips(s)).map(c=>'<span class="'+c[0]+'">'+esc(c[1])+'</span>').join('')+(s.household.length?'<span>🏠 '+s.household.length+' at home</span>':'')+'</div>'+petChips(s);
  const jOpen=$('#journalBox').classList.contains('open');
  $('#hudTools').innerHTML='<button class="iconbtn'+(jOpen?' on':'')+'" data-tool="journal" title="Journal" aria-label="Journal">\ud83d\udcd6</button>'
    +'<button class="iconbtn'+(roomEdit?' on':'')+'" data-tool="build" title="Arrange the room" aria-label="Arrange the room">\ud83d\udee0\ufe0f</button>'
    +'<button class="iconbtn" data-tool="sound" title="'+(s.sound===false?'Sound is off':'Sound is on')+'" aria-label="Sound">'+(s.sound===false?'🔇':'🔊')+'</button>'
    +'<button class="iconbtn" data-tool="music" title="'+(s.music?'Music is on':'Music is off')+'" aria-label="Music" aria-pressed="'+!!s.music+'"'+(s.music?'':' style="opacity:.5"')+'>🎵</button>'
    +'<button class="iconbtn" data-tool="full" title="Full screen" aria-label="Full screen">⛶</button>'
    +'<button class="iconbtn" data-tool="save" title="Save and load" aria-label="Save and load">💾</button>'
    +'<button class="iconbtn" data-tool="new" title="New game" aria-label="New game">↺</button>'
    +'<button class="iconbtn" data-tool="view" title="Reset the view" aria-label="Reset the view"'+(R3.ok&&viewMoved()?'':' style="display:none"')+'>🔍</button>';
  if(checkMissions())save();
  renderGoals();renderEvent();renderEditBar();document.body.classList.toggle('editing',roomEdit);
  $('#thought').textContent=thoughtOf(s);
  $('#stagenote').textContent=STAGES[st].note;
  const jk=s.log.length+'|'+(s.log[0]?s.log[0].text:'');
  if(jk!==lastJournal){lastJournal=jk;$('#journal').innerHTML=s.log.slice(0,60).map(e=>'<li class="'+e.kind+'"><span>Day '+e.day+'</span><p>'+esc(e.text)+'</p></li>').join('');}
}
function toggleJournal(on){const b=$('#journalBox');b.classList.toggle('open',on===undefined?!b.classList.contains('open'):on);render();}
$('#journalClose').addEventListener('click',()=>toggleJournal(false));
$('#hudStatus').addEventListener('click',e=>{const b=e.target.closest('[data-pet]');if(!b||!state||state.phase!=='home'||sleeping)return;const a=actorById(b.getAttribute('data-pet'));if(!a)return;selectActor(a);openRing(a);render();});
$('#hudTools').addEventListener('click',e=>{
  const b=e.target.closest('[data-tool]');if(!b)return;const t=b.getAttribute('data-tool'),s=state;
  if(t==='view'){resetView();SFX.pop();return;}
  if(t==='journal'){toggleJournal();SFX.pop();}
  else if(t==='build'){setRoomEdit(!roomEdit);SFX.pop();}
  else if(t==='sound'){s.sound=s.sound===false?true:false;save();render();if(s.sound!==false)SFX.chirp();}
  else if(t==='music'){s.music=!s.music;save();render();SFX.chirp();}
  else if(t==='full')toggleFull();
  else if(t==='save')openSaveMenu();
  else if(t==='new')openModal('<h2>Start over?</h2><p>This erases '+esc(s.name)+'\'s story and starts a new rainy night.</p><div class="row"><button class="btn primary" data-do="yes">Start over</button><button class="btn" data-do="close">Keep playing</button></div>',{yes:()=>{state=newState();closeModal();save();render();}});
});
function toggleFull(){
  const el=document.documentElement,on=!!(document.fullscreenElement||document.webkitFullscreenElement);
  if(on){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return;}
  const req=el.requestFullscreen||el.webkitRequestFullscreen;
  const fallback=()=>{document.body.classList.toggle('big');render();};
  if(!req){fallback();return;}
  try{const p=req.call(el);if(p&&p.catch)p.catch(()=>{fallback();toast('This page cannot go full screen here, so the room is made as big as it can be instead.');});}catch(e){fallback();}
}
function onFsChange(){document.body.classList.toggle('big',!!(document.fullscreenElement||document.webkitFullscreenElement));render();}
document.addEventListener('fullscreenchange',onFsChange);document.addEventListener('webkitfullscreenchange',onFsChange);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeRing();closeBubble();if(pend){pend=null;setHint('');}if($('#journalBox').classList.contains('open'))toggleJournal(false);}if(e.key==='Escape'&&$('#modal').classList.contains('open')&&!laser&&!walk&&!strGame&&!playdate&&!lockModal&&state.phase!=='over'){closeModal();render();}});

