'use strict';
/* Boot: starts the game. Loads last. */
/* ---------- boot ---------- */
function boot(hot){
  state=(hot&&hot.day)?hot:(load()||newState());
  if(state.phase==='over'){state=newState();}
  {const base=newState();for(const k in base)if(state[k]===undefined&&k!=='lifespan')state[k]=base[k];}
  fixState(state);setYard();
  if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>state);
  $('#journalBtn').onclick=()=>{$('#journalDrawer').classList.toggle('open');SFX.pop();};
  $('#journalX').onclick=()=>$('#journalDrawer').classList.remove('open');
  $('#creditsBtn').onclick=openCredits;
  $('#buildBtn').onclick=()=>buildMode(!(V3&&V3.build));
  $('#moreBtn').onclick=openActivities;
  $('#soundBtn').onclick=()=>{state.sound=state.sound===false;save();render();if(state.sound!==false)SFX.honk();};
  $('#musicBtn').onclick=()=>{state.music=state.music===false;if(state.music&&state.sound===false)state.sound=true;MUSIC.go=true;save();render();toast(state.music?'Music on (quiet).':'Music off.');};
  $('#fullBtn').onclick=toggleFull;
  $('#viewBtn').onclick=()=>{if(V3){V3.zoom=1;V3.pan={x:0,z:0};fitCamera();}};
  $('#roster').addEventListener('click',e=>{const b=e.target.closest('.pchip');if(!b||!state||state.phase!=='home')return;const a=agList().filter(x=>agName(x))[+b.dataset.ag];if(a){closeAllBubbles();tapAgent(a);}});
  /* the page itself never zooms: pinch and ctrl+wheel only move the 3D camera */
  document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault();},{passive:false});
  ['gesturestart','gesturechange','gestureend'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));
  $('#saveBtn').onclick=openSaveMenu;
  $('#newGame').onclick=()=>openModal('<h2>Start over?</h2><p>This erases '+esc(state.name)+'\'s story and starts a new morning after the storm.</p><div class="row"><button class="btn primary" data-do="yes">Start over</button><button class="btn" data-do="close">Keep playing</button></div>',{yes:()=>{state=newState();sel=anim;closeModal();save();render();}});
  render();openDeath();
  anim.idleAt=performance.now()+1500;requestAnimationFrame(tick);
  start3D();
  setInterval(()=>{if(state&&state.phase==='home'&&!sleeping&&!$('#modal').classList.contains('open'))maybeEvent('day');},90000);
}
/* shared/helpers.js did not load: show a friendly message and leave the save alone. */
if([typeof $,typeof clamp,typeof rnd,typeof chance,typeof esc,typeof shade].some(t=>t!=='function')){
  const box=document.querySelector('#modalBox'),h=document.createElement('h2'),p=document.createElement('p');
  h.textContent='The game could not load';
  p.textContent='A game file did not load. Check your connection and reload the page. Your rabbit and your save are safe.';
  box.append(h,p);document.querySelector('#modal').classList.add('open');
}
else if(window.claude&&window.claude.hot&&window.claude.hot.ready)window.claude.hot.ready(boot);else boot((window.claude&&window.claude.hot&&window.claude.hot.data)||{});
