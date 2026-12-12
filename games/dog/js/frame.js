'use strict';
/* Every frame of the 3D room, and tapping things in it. */
/* ---------- every frame ---------- */
function dogList(){
  const s=state.__real||state,list=[{key:'main',fur:s.fur,look:s.look,preg:!!s.pregnant,sc:STAGES[stageOf(s)].scale,x:anim.x,y:anim.y,pose:anim.pose,leg:anim.leg,hop:anim.hop,dir:anim.dir,hidden:!!(anim.step&&anim.step.hidden),mood:anim.pose==='sleep'?'sleep':moodOf(s),sx:anim.sx,sy:anim.sy,rot:anim.rot,
    eat:!!(anim.step&&anim.step.t==='wait'&&anim.step.bob&&anim.step.dir===-1),trick:anim.step&&anim.step.trick?anim.step.trick:(G3.storm&&!anim.step?'shiver':null),p:anim.step&&anim.step.trick?(performance.now()-anim.step.t0)/anim.step.ms:0,name:s.name}];
  crowd.forEach(e=>{if(e.kind==='pup'&&!s.litter)return;list.push({key:e.key,fur:e.ref.fur,look:e.ref.look,preg:false,sc:growScale(entAge(e)),x:e.x,y:e.y,pose:e.pose,leg:e.leg,hop:e.hop,dir:e.dir,hidden:false,eat:(e.beh==='eat'||e.beh==='drink')&&e.pose!=='walk'&&!e.cmd,mood:e.pose==='sleep'?'sleep':'happy',sx:1,sy:1,rot:0,trick:e.trick?e.trick.kind:null,p:e.trick?e.trick.p:0,name:e.ref.name||'',sel:e.kind==='pup'?'p:'+e.i:'h:'+e.i});});
  list[0].sel='main';return list;
}
function render3D(now){
  if(!G3.on||!G3.root)return;
  const dt=Math.min(.05,(now-(G3.last||now))/1000);G3.last=now;const t=now/1000,s=state.__real||state;
  const list=dogList(),seen={};
  list.forEach(D=>{
    const mk=D.fur+'|'+lookKey({look:D.look})+'|'+D.preg+'|'+DOGM.st;let g=G3.dogs[D.key];
    if(!g||g.mk!==mk){if(g)G3.root.remove(g.m.root);const m=makeDog(D.fur,D.look,D.preg);m.root.userData.dog=D.sel;G3.root.add(m.root);g=G3.dogs[D.key]={m:m,mk:mk,h:headingFromDir(D.dir),X:null,Z:null,dir:D.dir};}
    seen[D.key]=1;
    const w=w3(D.x,D.y),X=w[0],Z=w[1];
    if(g.X!==null){const dx=X-g.X,dz=Z-g.Z;if(Math.hypot(dx,dz)>.004)g.th=Math.atan2(-dz,dx);else if(D.dir!==g.dir)g.th=headingFromDir(D.dir);}
    if(g.th===undefined)g.th=headingFromDir(D.dir);
    g.dir=D.dir;g.X=X;g.Z=Z;
    let th=g.th;if(D.trick==='spin')th+=Math.PI*2*Math.min(1,D.p);
    g.h=angLerp(g.h,th,Math.min(1,dt*9));if(D.trick==='spin')g.h=th;
    const m=g.m;m.root.position.set(X,D.hop*HOPK,Z);m.root.rotation.y=g.h;m.root.scale.setScalar(D.sc);m.root.visible=!D.hidden;
    m.ex={hop:D.hop,eat:D.eat,headK:1+Math.max(0,Math.min(.6,.8-D.sc))*.7};
    poseDog(m,D.pose,D.leg,t,D.mood,D.trick,D.p);
    m.body.scale.set(D.sx||1,D.sy||1,1);if(D.rot)m.tilt.rotation.x+=D.rot*Math.PI/180*.5;
    m.shadow.visible=D.hop<4;
    g.head=new THREE.Vector3();m.head.getWorldPosition(g.head);g.sel=D.sel;g.name=D.name;g.sc=D.sc;g.hidden=D.hidden;
  });
  Object.keys(G3.dogs).forEach(k=>{if(!seen[k]){G3.root.remove(G3.dogs[k].m.root);delete G3.dogs[k];}});
  /* selection ring */
  const sg=Object.values(G3.dogs).find(g=>g.sel===sel)||G3.dogs.main;
  if(sg&&G3.selRing){G3.selRing.position.set(sg.X,.015,sg.Z);G3.selRing.scale.setScalar(Math.max(.45,sg.sc)*(1+.06*Math.sin(t*4)));G3.selRing.visible=!sg.hidden;}
  if(G3.hovRing){const hg=G3.hov&&Object.values(G3.dogs).includes(G3.hov)&&G3.hov!==sg?G3.hov:null;G3.hovRing.visible=!!hg&&!hg.hidden;if(hg){G3.hovRing.position.set(hg.X,.014,hg.Z);G3.hovRing.scale.setScalar(Math.max(.45,hg.sc));}}
  /* ball */
  if(anim.ball){const b=anim.ball,w=w3(b.x,b.y);G3.ballM.position.set(w[0],.085+(b.by||0)*HOPK,w[1]);G3.ballM.rotation.x+=dt*8;}else G3.ballM.position.y=-5;
  /* prop */
  const pr=anim.prop;
  if(pr){if(G3.propKind!==pr.kind){if(G3.propM)G3.root.remove(G3.propM);G3.propM=propModel(pr.kind);G3.root.add(G3.propM);G3.propKind=pr.kind;}
    const mg=G3.dogs.main;
    if(pr.carry&&mg){const hp=new THREE.Vector3(.4,-.02,0);mg.m.head.localToWorld(hp);G3.propM.position.set(hp.x,hp.y-.08,hp.z);}
    else{const w=w3(pr.x,pr.y);G3.propM.position.set(w[0],(pr.z||0)*HOPK,w[1]);}
    if(pr.kind==='frisbee'&&pr.fly)G3.propM.rotation.y+=dt*14;}
  else if(G3.propM){G3.root.remove(G3.propM);G3.propM=null;G3.propKind='';}
  /* booth door */
  const target=anim.doorShut?0:-1.5;G3.doorA+=(target-G3.doorA)*Math.min(1,dt*6);if(G3.door)G3.door.rotation.y=G3.doorA;
  /* light and sky follow the day: morning, afternoon, evening, night */
  const dayT=bedtime?-.3:s.ap/Math.max(1,s.apMax),night=dayT<0;
  const sky=night?'#151a3d':dayT>.66?'#9fd0f5':dayT>.33?'#f2c38b':'#d9805a';
  if(G3.storm){G3.sky.color.set(Math.random()<.012?'#f4efe6':'#3a4058');}else G3.sky.color.set(sky);
  G3.sun.intensity=night?.12:G3.storm?.35:.35+.6*dayT;G3.hemi.intensity=night?.28:.45+.25*dayT;G3.lamp.intensity=night?1.2:.6+.5*(1-dayT);
  if(G3.mud)G3.mud.visible=!!(s.event&&s.event.id==='mud');
  if(G3.squirrel){G3.squirrel.visible=!!(s.event&&s.event.id==='squirrel');if(G3.squirrel.visible)G3.squirrel.position.y=1.11+Math.abs(Math.sin(t*5))*.05;}
  /* floor rings from taps */
  G3.fx=G3.fx.filter(f=>{const k=(now-f.t0)/700;if(k>=1){G3.root.remove(f.m);return false;}f.m.scale.setScalar(.3+k*1.4);f.m.material.opacity=.8*(1-k);return true;});
  G3.r.render(G3.scene,G3.cam);
  hudTick(now);
}
function ring3D(x,y){if(!G3.on||!G3.root)return;const w=w3(x,y);const m=new THREE.Mesh(new THREE.RingGeometry(.2,.26,32),new THREE.MeshBasicMaterial({color:'#f4efe6',transparent:true,opacity:.8,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(w[0],.02,w[1]);G3.root.add(m);G3.fx.push({m:m,t0:performance.now()});}
function proj(v){const q=v.clone().project(G3.cam);return {x:(q.x+1)/2*G3.W,y:(1-q.y)/2*G3.H,z:q.z};}

/* ---------- tapping things in the room ---------- */
function dogUnderRay(){let best=null,bd=1e9;
  Object.values(G3.dogs).forEach(g=>{if(g.hidden||!g.head)return;const c=new THREE.Vector3(g.X,.32*g.sc,g.Z);const d=G3.ray.ray.distanceToPoint(c);const lim=.42+.3*g.sc;if(d<lim&&d<bd){bd=d;best=g;}});return best;}
function rayAt(cx,cy){const r=G3.r.domElement.getBoundingClientRect();G3.ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1),G3.cam);}
function hover3D(e){if(walk3||e.pointerType==='touch'||!state||state.phase!=='home'||G3.build||bedtime){G3.hov=null;return;}rayAt(e.clientX,e.clientY);const g=dogUnderRay();G3.hov=g||null;G3.r.domElement.style.cursor=g?'pointer':'';}
function pick3D(e){
  if(G3.pinch&&G3.pinch.size>1)return;
  if(walk3){walkTap(e);return;}
  if(!state||state.phase!=='home')return;
  if(G3.build){buildPick(e);return;}
  if(bedtime)return;
  const r=G3.r.domElement.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  G3.ray.setFromCamera(v,G3.cam);
  closeDogMenu();closeRing();
  /* out of energy: a tap on the bed always means bedtime, even with a dog curled up on it */
  if(R().ap<=0){const hb=G3.ray.intersectObjects(G3.root.children,true).find(h=>{let o=h.object;while(o&&!o.userData.item)o=o.parent;return o&&o.userData.item==='bed';});if(hb){itemTap3D('bed');return;}}
  /* dogs first: they are small, so use a generous radius around each one */
  const best=dogUnderRay();
  if(best){SFX.yip&&0;selectDog(best.sel,true);return;}
  const hits=G3.ray.intersectObjects(G3.root.children,true);
  for(const h of hits){let o=h.object;while(o&&!o.userData.item&&!o.userData.floor)o=o.parent;if(!o)continue;
    if(o.userData.item){itemTap3D(o.userData.item);return;}
    if(o.userData.floor){if(reducedMotion)return;const p=fromW(h.point.x,h.point.z);floorTap(p[0],p[1]);return;}}
}

/* =====================================================================
   HUD inside the 3D box: status plaque, needs above the selected dog,
   name tags, the dog picker, the tricks-and-care ring, menus, journal.
   ===================================================================== */
const IC={
  heart:'<path d="M12 20s-7-4.4-9.3-8.6A5.2 5.2 0 0 1 12 6.3a5.2 5.2 0 0 1 9.3 5.1C19 15.6 12 20 12 20z"/>',
  bowl:'<path d="M2.5 11h19a9.5 7 0 0 1-19 0z"/><circle cx="9" cy="8.6" r="1.6"/><circle cx="12.5" cy="7.6" r="1.6"/><circle cx="15.6" cy="8.8" r="1.5"/>',
  drop:'<path d="M12 3.2s6.2 7 6.2 11a6.2 6.2 0 0 1-12.4 0c0-4 6.2-11 6.2-11z"/>',
  ball:'<circle cx="12" cy="12" r="8.5"/><path d="M4.5 9.5c5 1.5 10 1.5 15 0M4.5 14.5c5-1.5 10-1.5 15 0" stroke="#1d1b33" stroke-width="1.6" fill="none"/>',
  clean:'<path d="M12 2.5l2.3 6.8 6.9 2.4-6.9 2.4L12 21l-2.3-6.9-6.9-2.4 6.9-2.4z"/>',
  paw:'<ellipse cx="12" cy="15.5" rx="4.6" ry="3.8"/><circle cx="6.2" cy="10.3" r="2"/><circle cx="9.6" cy="6.8" r="2"/><circle cx="14.4" cy="6.8" r="2"/><circle cx="17.8" cy="10.3" r="2"/>',
  coin:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.6 9.6c0-1.2 1.1-1.8 2.4-1.8s2.4.6 2.4 1.7-1.2 1.6-2.4 1.9-2.6.8-2.6 2 1.2 1.9 2.6 1.9 2.5-.7 2.5-1.9" stroke="#1d1b33" stroke-width="1.5" fill="none"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="#1d1b33" stroke-width="1.6"/>',
  bolt:'<path d="M13.5 2.5L5 13.5h6l-1.5 8 8.5-11h-6z"/>',
  book:'<path d="M4 4.5c3-1 6-1 8 1 2-2 5-2 8-1v15c-3-1-6-1-8 1-2-2-5-2-8-1z"/>',
  list:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h5" stroke="#1d1b33" stroke-width="1.7"/>',
  hammer:'<path d="M14.5 3.5l6 6-2.4 2.4-2.1-2.1-8.8 8.8a1.7 1.7 0 0 1-2.4-2.4l8.8-8.8-1.5-1.5z"/>',
  gear:'<circle cx="12" cy="12" r="3.2" fill="#1d1b33"/><path d="M12 2.8l1.6 2.6 3-.5.6 3 2.6 1.6-1.5 2.6 1.5 2.6-2.6 1.6-.6 3-3-.5L12 21.2l-1.6-2.6-3 .5-.6-3-2.6-1.6 1.5-2.6-1.5-2.6 2.6-1.6.6-3 3 .5z"/>',
  x:'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
};
function ic(n,c){return '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true" fill="'+(c||'currentColor')+'">'+IC[n]+'</svg>';}
const NEED_DEF=[['health','heart','#8ccba0','Health'],['food','bowl','#f0945b','Food'],['water','drop','#7fb0e6','Water'],['fun','ball','#f3b354','Fun'],['clean','clean','#b7c9a8','Clean'],['bond','paw','#ec8f9f','Trust']];
function R(){return state.__real||state;}

