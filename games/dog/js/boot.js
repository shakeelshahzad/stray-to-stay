'use strict';
/* Boot: loads or creates the state and starts the game. Loads last. */
/* ---------- boot ---------- */
function boot(hot){
  state=migrate((hot&&hot.day)?hot:(load()||newState()));
  if(state.phase==='over'){state=newState();}
  if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>state.__real||state);
  if(!init3D())document.body.classList.add('flat');else{loadDogModel();loadProps();}
  render();
  if(state.phase==='home'&&state.litter&&state.day-state.litter.born>=PUP_DAYS)openDecision();
  anim.idleAt=performance.now()+1500;requestAnimationFrame(tick);
  setInterval(()=>{ambientTick();musicTick();},1000);
}
if(window.claude&&window.claude.hot&&window.claude.hot.ready)window.claude.hot.ready(boot);else boot((window.claude&&window.claude.hot&&window.claude.hot.data)||{});
