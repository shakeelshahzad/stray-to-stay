'use strict';
/* The intro screen and render: rebuilds the HTML HUD. */
/* ---------- intro ---------- */
function introSVG(){
  return '<svg viewBox="0 0 600 260" role="img" aria-label="A wet field at dawn"><defs><linearGradient id="isky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5a86"/><stop offset=".7" stop-color="#e9a983"/><stop offset="1" stop-color="#f6d9a8"/></linearGradient></defs><rect width="600" height="260" fill="url(#isky)"/><circle cx="430" cy="168" r="30" fill="#ffe2a0" opacity=".9"/><path d="M0 170 Q 150 130 320 160 T 600 150 V260 H0 Z" fill="#5d8a55"/><path d="M0 196 Q 200 170 600 190 V260 H0 Z" fill="#4c7a48"/><g transform="translate(96 176)"><rect x="-44" y="-50" width="88" height="50" fill="#8a3a30"/><path d="M-50 -48 L-26 -76 H26 L50 -48 Z" fill="#5d2620"/><rect x="-12" y="-30" width="24" height="30" fill="#5d2620"/></g><g stroke="#3d6a3a" stroke-width="3" stroke-linecap="round">'+[30,70,120,180,230,360,410,470,520,570].map((x,i)=>'<path d="M'+x+' '+(236+(i%3)*6)+' l -4 -14 M'+x+' '+(236+(i%3)*6)+' l 4 -12"/>').join('')+'</g><path d="M300 232 q -6 -40 -2 -58" stroke="#b8475a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M298 176 q -70 -30 -86 20 q 40 30 86 -20 Z" fill="#3f8a45"/><path d="M298 176 q 70 -34 92 14 q -44 32 -92 -14 Z" fill="#4a9a50"/><g transform="translate(300 238) scale(.2)">'+rabbitSVG(state.fur,'sad')+'</g><g class="rain" stroke="#dfe8f5" stroke-width="1.2" opacity=".6"><path d="M40 0 l-6 30 M120 40 l-6 30 M200 10 l-6 30 M280 50 l-6 30 M360 20 l-6 30 M440 60 l-6 30 M520 0 l-6 30 M80 120 l-6 30 M160 160 l-6 30 M240 110 l-6 30 M330 150 l-6 30 M410 130 l-6 30 M490 170 l-6 30 M570 110 l-6 30 M20 210 l-6 30 M100 230 l-6 30 M380 220 l-6 30 M560 240 l-6 30"/></g></svg>';
}
function renderIntro(){
  const s=state,el=$('#intro');
  el.classList.remove('hidden');$('#game').classList.add('hidden');
  let html=introSVG();
  if(s.intro===0){
    html+='<p class="story">The storm blew itself out just before dawn. You pull on your boots and walk the edge of the hayfield to see what is left of the fences. By the old rhubarb patch, something very small is squeaking.</p><div class="row"><button class="btn primary" id="iNext">Look closer</button></div>';
  }else if(s.intro===1){
    html+='<p class="story">A baby rabbit. Small enough to sit in one hand, soaked through, pressed flat under a rhubarb leaf. The burrow beside her is full of water and there is no mother anywhere. Her coat is '+FURS[s.fur].label+', and she is maybe a month old.</p><p class="story">You tuck her inside your coat. Her heart is going like a sewing machine. So is yours, a little.</p><div class="row"><button class="btn primary" id="iNext">Carry her to the farm</button></div>';
  }else{
    html+='<p class="story">Dried off with a tea towel, she falls asleep in a box of hay by the barn door. The hens come to look. You sit on an upturned bucket and watch her nose twitch in her sleep.</p><p class="story">She will need kit milk, warmth, patience, and a name.</p><label for="petName">What will you call her?</label><input type="text" id="petName" maxlength="16" placeholder="Something that suits a small, fast rabbit" autocomplete="off"><div class="row"><button class="btn primary" id="iStart">Begin</button></div>';
  }
  html+='<p class="stagenote" style="margin-top:28px">Played before on another computer? <label class="btn filebtn" style="display:inline-block">Load a save file<input type="file" id="introLoad" accept=".json,application/json,text/plain" aria-label="Load a save file"></label> <button class="btn" id="introCredits">Credits</button></p>';
  el.innerHTML=html;
  $('#introCredits').onclick=openCredits;
  $('#introLoad').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)readFile(f);});
  const nx=$('#iNext');if(nx)nx.onclick=()=>{s.intro++;save();renderIntro();};
  const go=$('#iStart');
  if(go){
    const inp=$('#petName');inp.focus();
    const start=()=>{const n=inp.value.trim();if(!n){toast('She needs a name.');inp.focus();return;}
      s.name=n.slice(0,16);s.phase='home';
      log('You found '+s.name+' under a rhubarb leaf at the edge of the hayfield, the morning after the storm. She is about a month old and weighs almost nothing.','story');
      log('Two bottles of kit milk and 60 coins. Start with the bottle, and keep her water fresh. The carrot patch gives one treat a day.');
      save();render();SFX.rooster();};
    go.onclick=start;inp.addEventListener('keydown',e=>{if(e.key==='Enter')start();});
  }
}

/* ---------- render ---------- */
function bar(label,val,color,lowAt){return '<div class="bar'+(val<lowAt?' low':'')+'"><span>'+label+'</span><div class="track"><div class="fill" style="width:'+val+'%;background:'+color+'"></div></div><span class="num">'+Math.round(val)+'</span></div>';}
function houseAgeText(h){const m=h.born===undefined?6:Math.floor((state.day-h.born)/DAYS_PER_MONTH);return m+' mo';}
function kitAgeText(age){const m=Math.floor(age/DAYS_PER_MONTH);return m<1?(age===1?'1 day':age+' days')+' old':m+(m===1?' month':' months')+' old';}
let lastSceneKey='';
function isFull(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
function toggleFull(){
  const d=document;
  if(isFull()){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return;}
  const el=d.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen;
  const no=()=>toast('Full screen is blocked here. The game already fills the window.');
  if(!req){no();return;}
  try{const p=req.call(el);if(p&&p.catch)p.catch(no);}catch(e){no();}
}
document.addEventListener('fullscreenchange',()=>{if(state&&state.phase==='home')render();});
let panelHidden=false;
function render(){
  const s=state;
  if(s.phase==='intro'){lastSceneKey='';document.body.classList.remove('playing');renderIntro();return;}
  $('#intro').classList.add('hidden');$('#game').classList.remove('hidden');document.body.classList.add('playing');
  ensureKitNames();setYard();applyLayout();if(!sel)sel=anim;
  const st=stageOf(s);
  if(V3){syncAgents(s);}
  else{const kAgeN=s.litter?s.day-s.litter.born:0;
    const sk=[s.fur,st,s.bed||0,s.litterLvl||0,!!s.post,!!s.kittenBed,s.litter?s.litter.kittens.length+':'+kAgeN:0,s.household.map(c=>c.fur+c.name).join(),s.stats.food>30,s.stats.water>30,s.stats.clean>40,s.pregnant?'p'+(s.pregnant.nest||0):'',Math.round(s.ap/s.apMax*3),s.name,s.picked===s.day,ownedToys().join(),JSON.stringify(s.layout||{}),YARD].join('|');
    if(sk!==lastSceneKey){lastSceneKey=sk;$('#scene').innerHTML=sceneSVG(s);}}
  renderHUD();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeAllBubbles();$('#journalDrawer').classList.remove('open');}if(e.key==='Escape'&&$('#modal').classList.contains('open')&&!clover&&!walk&&!visit&&!str&&!bath&&!document.getElementById('bn0')&&!(state.litter&&state.day-state.litter.born>=KIT_DECIDE)&&state.phase!=='over'&&!(state.deaths&&state.deaths.length)){closeModal();render();}});
