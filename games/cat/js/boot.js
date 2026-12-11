'use strict';
/* Boot: starts the game and sets the local test hook. Loads last. */
/* ---------- boot ---------- */
function boot(hot){
  state=(hot&&hot.day)?hot:(load()||newState());
  if(state.phase==='over'){state=newState();}
  migrate(state);applyLayout();
  if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>state);
  render();
  if(state.phase==='home'&&state.litter&&!state.litter.named)openNaming();
  anim.idleAt=performance.now()+1500;requestAnimationFrame(tick);
}
function start(hot){
  if(!window.THREE&&!start.tried){start.tried=true;const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';sc.onload=sc.onerror=()=>start(hot);document.head.appendChild(sc);return;}
  T3=window.THREE;boot(hot);
  if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))window.__stray={R3:R3,mom:mom,get state(){return state;},withActor:withActor,trick:trick,openRing:openRing,actorList:actorList,selectActor:selectActor,fitCam:fitCam,makeCat:makeCat,poseCat:poseCat,GLB:GLB,BUF:BUF,MUS:MUS,SFX:SFX,T3:T3,kick:()=>requestAnimationFrame(tick),render:()=>render()};
}
if(window.claude&&window.claude.hot&&window.claude.hot.ready)window.claude.hot.ready(start);else start((window.claude&&window.claude.hot&&window.claude.hot.data)||{});
