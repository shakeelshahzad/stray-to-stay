'use strict';
/* The 3D room: model kit, start up, building the room, a dog from simple shapes. */
/* =====================================================================
   3D ROOM (three.js). The game logic still works in the old floor
   coordinates (x,y on the isometric diamond); this layer turns those into
   a real 3D room, draws every dog as a small 3D model, and puts the
   status, needs, menus and journal inside the box.
   ===================================================================== */
const ROOM_SIZES=[{s:8,price:0,name:'Studio flat'},{s:9.2,price:150,name:'One-bed flat'},{s:10.4,price:400,name:'Garden flat'},{s:11.8,price:900,name:'Little house'}];
const G3={on:false,failed:'',r:null,scene:null,cam:null,root:null,dogs:{},pick:[],S:ROOM_SIZES[0].s,door:null,doorA:-1.5,fx:[],selRing:null,ballM:null,propM:null,propKind:'',sky:null,sun:null,hemi:null,lamp:null,W:0,H:0,last:0,endT:0,storm:null,mud:null,squirrel:null};
let sel='main';
function roomS(){const r=(state&&(state.__real||state).room)||{size:0};return ROOM_SIZES[r.size||0].s;}
/* walking speed and standing spots are set for a 6-unit room; roomK keeps them the same in world units at every size */
const SPEED_REF_S=6;
function roomK(){return SPEED_REF_S/roomS();}
const HOPK=.012;
function w3(x,y){const uv=isoUV(x,y);return [uv[0]*G3.S,uv[1]*G3.S];}
function fromW(X,Z){return isoP(X/G3.S,Z/G3.S);}
function webglOK(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')));}catch(e){return false;}}

/* ---------- small model kit ---------- */
const MATS={};
function M(c,o){const k=c+(o?JSON.stringify(o):'');if(!MATS[k])MATS[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.82,metalness:0},o||{}));return MATS[k];}
function mesh(geo,c,o){const m=new THREE.Mesh(geo,typeof c==='string'?M(c,o):c);m.castShadow=true;m.receiveShadow=true;return m;}
function box(w,h,d,c,o){return mesh(new THREE.BoxGeometry(w,h,d),c,o);}
function cyl(rt,rb,h,c,seg,o){return mesh(new THREE.CylinderGeometry(rt,rb,h,seg||20),c,o);}
function sph(r,c,o){return mesh(new THREE.SphereGeometry(r,20,14),c,o);}
function at(m,x,y,z){m.position.set(x,y,z);return m;}
function grp(){return new THREE.Group();}
function add(p){for(let i=1;i<arguments.length;i++)p.add(arguments[i]);return p;}
function textTex(lines,w,h,bg,fg){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h);}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  lines.forEach((l,i)=>{x.font=l.f;x.fillText(l.t,w/2,(i+.5)*h/lines.length);});
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
function plankTex(){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');
  for(let i=0;i<8;i++){x.fillStyle=['#6e4a39','#74503d','#684536','#7a5541'][i%4];x.fillRect(0,i*64,512,64);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*64,512,2);
    const off=(i*137)%512;x.fillRect(off,i*64,2,64);x.fillRect((off+256)%512,i*64,2,64);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function setPick(o,id){o.userData.item=id;G3.pick.push(o);return o;}

/* ---------- start up ---------- */
function init3D(){
  if(!window.THREE){G3.failed='lib';return false;}
  if(!webglOK()){G3.failed='webgl';return false;}
  try{
    const r=new THREE.WebGLRenderer({antialias:true});
    r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
    if(THREE.sRGBEncoding)r.outputEncoding=THREE.sRGBEncoding;
    G3.r=r;
    const sc=new THREE.Scene();sc.background=new THREE.Color('#141327');G3.scene=sc;
    G3.cam=new THREE.PerspectiveCamera(32,1.6,.1,200);
    G3.hemi=new THREE.HemisphereLight('#c9c2ff','#3b2a2a',.62);sc.add(G3.hemi);
    G3.sun=new THREE.DirectionalLight('#fff0d8',.85);G3.sun.castShadow=true;G3.sun.shadow.mapSize.set(1024,1024);G3.sun.shadow.bias=-.0008;sc.add(G3.sun);sc.add(G3.sun.target);
    const host=$('#scene');host.innerHTML='';host.appendChild(r.domElement);r.domElement.className='c3d';
    G3.ray=new THREE.Raycaster();
    G3.ro=new ResizeObserver(size3D);G3.ro.observe(host);
    r.domElement.addEventListener('pointerdown',pick3D);zoomInit(r.domElement);
    G3.on=true;document.body.classList.add('is3d');
    return true;
  }catch(e){G3.failed='webgl';return false;}
}
function size3D(){const host=$('#scene');if(!G3.r||!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;G3.W=w;G3.H=h;G3.r.setSize(w,h,false);G3.cam.aspect=w/h;fitCam();walkResize(w,h);}
/* camera high on the front corner, looking down at the room; distance and aim found so the whole room fits.
   On a narrow screen the room fits in the band below the plaque, so the floor is never under it. */
function fitCam(){
  const S=G3.S,c=G3.cam,tgt=new THREE.Vector3(S*.5,.2,S*.5),dirv=new THREE.Vector3(1,1.05,1).normalize();
  const pts=[[0,0,0],[S,0,0],[0,0,S],[S,0,S],[0,2.7,0],[S,2.7,0],[0,2.7,S]].map(p=>new THREE.Vector3(p[0],p[1],p[2]));
  let d=S*2.4,top=.95,bot=-.86;
  const pl=$('#plaque');G3.plq=pl?pl.offsetTop+pl.offsetHeight:0;
  if(G3.W<600&&G3.plq&&G3.H){const bt=1-2*(G3.plq+10)/G3.H;if(bt-bot>=.8)top=bt;}
  for(let i=0;i<8;i++){c.position.copy(tgt).addScaledVector(dirv,d);c.lookAt(tgt);c.updateMatrixWorld();c.updateProjectionMatrix();
    let x0=9,x1=-9,y0=9,y1=-9;pts.forEach(p=>{const q=p.clone().project(c);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y);});
    d*=Math.max((x1-x0)/(2*.985),(y1-y0)/(top-bot));
    const right=new THREE.Vector3().setFromMatrixColumn(c.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(c.matrixWorld,1),hh=Math.tan(c.fov*Math.PI/360)*d;
    tgt.addScaledVector(right,(x0+x1)/2*hh*c.aspect).addScaledVector(up,((y0+y1)/2-(top+bot)/2)*hh);}
  G3.base={tgt:tgt,dirv:dirv,d:d};if(!G3.zoom){G3.zoom=1;G3.pan=new THREE.Vector3();}
  clampView();placeCam();
  G3.sun.position.set(S*1.3,S*1.9,S*.7);G3.sun.target.position.set(S*.5,0,S*.5);
  const sc=G3.sun.shadow.camera;sc.left=-S;sc.right=S;sc.top=S;sc.bottom=-S;sc.near=.5;sc.far=S*5;sc.updateProjectionMatrix();
}

/* zoom only moves the camera: wheel or pinch on the room, never the page */
const ZMIN=1,ZMAX=2.2;
function clampView(){const S=G3.S||ROOM_SIZES[0].s,z=G3.zoom,lim=S*.5*(1-1/z);G3.pan.x=Math.max(-lim,Math.min(lim,G3.pan.x));G3.pan.z=Math.max(-lim,Math.min(lim,G3.pan.z));G3.pan.y=0;}
function placeCam(){const b=G3.base,c=G3.cam;if(!b)return;const tg=b.tgt.clone().add(G3.pan);c.position.copy(tg).addScaledVector(b.dirv,b.d/G3.zoom);c.lookAt(tg);c.updateProjectionMatrix();const rb=$('#resetView');if(rb)rb.hidden=G3.zoom<=1.001;}
function floorAt(cx,cy){rayAt(cx,cy);const p=new THREE.Vector3();return G3.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p)?p:null;}
function zoomBy(f,cx,cy){if(!G3.base||walk3)return;const z0=G3.zoom,z1=Math.max(ZMIN,Math.min(ZMAX,z0*f));if(z1===z0)return;
  const P=cx!=null?floorAt(cx,cy):null,tg=G3.base.tgt.clone().add(G3.pan);
  G3.zoom=z1;if(P){P.y=tg.y;const nt=P.clone().add(tg.clone().sub(P).multiplyScalar(z0/z1));G3.pan.copy(nt.sub(G3.base.tgt));}
  clampView();placeCam();}
function resetView(){G3.zoom=1;if(G3.pan)G3.pan.set(0,0,0);placeCam();}
function zoomInit(el){
  el.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),e.clientX,e.clientY);},{passive:false});
  G3.pinch=new Map();let d0=0;
  const dist=()=>{const p=[...G3.pinch.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);};
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;G3.pinch.set(e.pointerId,{x:e.clientX,y:e.clientY});if(G3.pinch.size===2){d0=dist();closeRing();closeDogMenu();}});
  el.addEventListener('pointermove',e=>{hover3D(e);if(!G3.pinch.has(e.pointerId))return;G3.pinch.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(G3.pinch.size===2&&d0){const d=dist(),p=[...G3.pinch.values()];zoomBy(d/d0,(p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2);d0=d;}});
  const up=e=>{G3.pinch.delete(e.pointerId);if(G3.pinch.size<2)d0=0;};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',e=>{G3.hov=null;up(e);});
  /* Safari trackpad pinch */
  let gs=1;el.addEventListener('gesturestart',e=>{e.preventDefault();gs=1;});el.addEventListener('gesturechange',e=>{e.preventDefault();zoomBy(e.scale/gs,e.clientX,e.clientY);gs=e.scale;});
}
/* ---------- the room ---------- */
function spotW(name){const p=SPOTS[name];return w3(p.x,p.y);}
function build3D(s){
  if(!G3.on)return;
  const real=s.__real||s;
  G3.S=roomS();applyLayout(real);
  if(G3.root){G3.scene.remove(G3.root);G3.root.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const S=G3.S,root=grp();G3.root=root;G3.scene.add(root);G3.pick=[];
  const floorTex=plankTex();floorTex.repeat.set(S/3,S/3);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(S,S),new THREE.MeshStandardMaterial({map:floorTex,roughness:.9}));
  floor.rotation.x=-Math.PI/2;floor.position.set(S/2,0,S/2);floor.receiveShadow=true;floor.userData.floor=true;root.add(floor);G3.floor=floor;
  /* two walls with a darker lower band and a skirting board */
  add(root,at(box(S+.14,2.7,.14,'#3b3768'),S/2,1.35,-.07),at(box(.14,2.7,S,'#353160'),-.07,1.35,S/2),
    at(box(S,.95,.03,'#2c2950'),S/2,.475,.015),at(box(.03,.95,S,'#2a274c'),.015,.475,S/2),
    at(box(S,.1,.05,'#e8dcc4'),S/2,.05,.025),at(box(.05,.1,S,'#e8dcc4'),.025,.05,S/2));
  /* window on the back wall: the sky follows the time of day */
  const wx=S*.3;
  G3.sky=new THREE.MeshBasicMaterial({color:'#9fd0f5'});
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.0),G3.sky);at(glass,wx,1.65,.02);
  add(root,glass,at(box(1.44,.08,.1,'#e8dcc4'),wx,2.19,.05),at(box(1.44,.08,.1,'#e8dcc4'),wx,1.11,.05),at(box(.08,1.1,.1,'#e8dcc4'),wx-.68,1.65,.05),at(box(.08,1.1,.1,'#e8dcc4'),wx+.68,1.65,.05),at(box(.05,1.0,.06,'#e8dcc4'),wx,1.65,.04),
    at(box(1.6,.06,.24,'#e8dcc4'),wx,1.08,.12));
  {const pl=prop('plant',.4,true);if(pl)root.add(at(pl,wx+.45,1.11,.12));else add(root,at(cyl(.09,.07,.16,'#c9774e'),wx+.45,1.19,.12),at(sph(.13,'#5fae6e'),wx+.45,1.36,.12));}
  const sq=grp();add(sq,at(sph(.07,'#a0643c'),0,.07,0),at(sph(.05,'#a0643c'),.06,.16,0),at(sph(.065,'#b8784a'),-.09,.12,0),at(sph(.06,'#b8784a'),-.11,.22,0),at(sph(.018,'#a0643c'),.07,.215,.025),at(sph(.018,'#a0643c'),.07,.215,-.025),at(sph(.012,'#1d1b33'),.1,.17,.03),at(sph(.012,'#1d1b33'),.1,.17,-.03),at(sph(.025,'#7a4a2a'),.11,.12,0));sq.scale.setScalar(1.9);sq.position.set(wx-.4,1.11,.14);sq.visible=false;root.add(sq);G3.squirrel=sq;
  /* picture on the left wall */
  add(root,at(box(.04,.7,.9,'#e8dcc4'),.03,1.75,S*.16),at(new THREE.Mesh(new THREE.PlaneGeometry(.78,.58),new THREE.MeshBasicMaterial({map:textTex([{t:'⌂',f:'bold 120px Georgia'}],256,190,'#5b8def','#f3b354')})),.055,1.75,S*.16));
  root.children[root.children.length-1].rotation.y=Math.PI/2;
  /* rug */
  const rug=at(cyl(S*.24,S*.24,.012,'#5a3a4d',40),S*.52,.006,S*.55);rug.scale.z=.8;rug.castShadow=false;root.add(rug);
  add(root,at(cyl(S*.2,S*.2,.014,'#6b4459',40),S*.52,.008,S*.55));root.children[root.children.length-1].scale.z=.8;
  /* front door on the left wall: walks and visits start here */
  const dz=S*.5,door=grp();
  add(door,at(box(.08,2.05,1.0,'#6b4a33'),0,1.025,0),at(box(.1,2.15,.08,'#e8dcc4'),0,1.075,-.54),at(box(.1,2.15,.08,'#e8dcc4'),0,1.075,.54),at(box(.1,.08,1.16,'#e8dcc4'),0,2.15,0),
    at(sph(.05,'#f3b354',{metalness:.6,roughness:.3}),.08,1.0,.36),at(box(.02,.5,.6,'#7a5541'),.05,1.5,0),at(box(.02,.5,.6,'#7a5541'),.05,.6,0));
  add(door,at(box(.5,.02,.8,'#8a6a4a'),.3,.01,0));
  const lead=grp();add(lead,at(box(.02,.12,.02,'#f3b354'),.06,1.55,.62),at(cyl(.012,.012,.6,'#d9534f',8),.07,1.25,.62));door.add(lead);
  door.position.set(.03,0,dz);root.add(setPick(door,'door'));
  /* corner shop: a crate of deliveries with a painted sign, by the door */
  const shop=grp();
  const crate=prop('crate',.55);if(crate){shop.add(crate);const pc=prop('parcel',.2);if(pc){pc.rotation.y=.4;shop.add(at(pc,.16,.3,-.1));}}else add(shop,at(box(.5,.34,.4,'#b5864e'),0,.17,0),at(box(.52,.04,.42,'#8a6340'),0,.32,0));
  add(shop,at(sph(.09,'#d9534f'),-.1,.4,0),at(sph(.08,'#f3b354'),.1,.4,.05),at(cyl(.05,.05,.18,'#f4efe6'),.05,.42,-.08));
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.7,.32),new THREE.MeshBasicMaterial({map:textTex([{t:'Corner shop',f:'bold 46px Georgia'}],320,140,'#2f6b4f','#f4efe6')}));
  sign.position.set(0,.72,0);shop.add(sign);add(shop,at(cyl(.02,.02,.4,'#6b4a2e'),0,.52,0));
  shop.position.set(S*.9,0,S*.58);shop.rotation.y=Math.PI/4;root.add(setPick(shop,'shop'));
  /* wardrobe against the left wall */
  const wd=grp();
  const wm=prop('wardrobe',1.8,true);if(wm){wm.rotation.y=Math.PI/2;wd.add(wm);}else add(wd,at(box(.5,1.75,1.0,'#8a6353'),0,.875,0),at(box(.02,1.6,.47,'#9a7363'),.26,.9,-.245),at(box(.02,1.6,.47,'#9a7363'),.26,.9,.245),at(sph(.035,'#f3b354'),.28,.95,-.04),at(sph(.035,'#f3b354'),.28,.95,.04),
    at(box(.54,.08,1.04,'#6e4c3f'),0,1.79,0));
  const hg=new THREE.Mesh(new THREE.PlaneGeometry(.36,.2),new THREE.MeshBasicMaterial({map:textTex([{t:'Wardrobe',f:'bold 40px Georgia'}],240,120,'#2e2b50','#f3b354')}));hg.position.set(.275,1.55,0);hg.rotation.y=Math.PI/2;wd.add(hg);
  wd.position.set(.28,0,S*.3);root.add(setPick(wd,'wardrobe'));
  /* floor lamp in the back corner */
  const lp=spotW('lamp'),lamp=grp();
  const lm=prop('lamp',1.9,true);if(lm)lamp.add(lm);else add(lamp,at(cyl(.18,.2,.04,'#2a2840'),0,.02,0),at(cyl(.025,.025,1.6,'#2a2840',8),0,.82,0),at(cyl(.16,.26,.3,'#f3b354',20,{emissive:'#f3b354',emissiveIntensity:.6}),0,1.7,0));
  G3.lamp=new THREE.PointLight('#ffc77a',.9,S*1.4,1.6);G3.lamp.position.set(0,1.55,0);lamp.add(G3.lamp);
  lamp.position.set(lp[0],0,lp[1]);root.add(setPick(lamp,'lamp'));
  /* kitchen counter along the back wall, with the stock you have on top */
  const KZ=kitchenZone(),kx0=KZ.u*S,kd=KZ.v*S,kw=S-kx0,kit=grp();
  add(kit,at(box(kw,.9,kd,'#d9c8b3'),kx0+kw/2,.45,kd/2),at(box(kw+.04,.06,kd+.04,'#f4efe6'),kx0+kw/2,.93,kd/2));
  for(let x=kx0+.32;x<S-.1;x+=.62)add(kit,at(box(.02,.7,.5,'#c3b29d'),x,.45,kd+.005),at(box(.03,.12,.03,'#7a5541'),x+.12,.62,kd+.02));
  const sacks=Math.min(4,Math.ceil(real.kitchen.food/10));for(let i=0;i<sacks;i++){const bg=prop('bag',.4,true);if(bg){bg.rotation.y=(i%2?.12:-.1);kit.add(at(bg,kx0+.35+i*.34,.96,kd*.45));continue;}const sk=at(box(.28,.38,.18,'#b5864e'),kx0+.35+i*.34,1.15,kd*.45);sk.rotation.y=(i%2?.12:-.1);kit.add(sk);kit.add(at(box(.18,.1,.005,'#f4efe6'),kx0+.35+i*.34,1.18,kd*.45+.095));}
  const bottles=Math.min(6,real.kitchen.milk);for(let i=0;i<bottles;i++){const ct=prop('carton',.22,true);if(ct){kit.add(at(ct,S-.35-i*.12,.96,kd*.6));continue;}add(kit,at(cyl(.045,.05,.2,'#f4efe6'),S-.35-i*.12,1.06,kd*.6),at(cyl(.02,.02,.05,'#ec8f9f'),S-.35-i*.12,1.18,kd*.6));}
  {const jr=prop('jar',.22,true);if(jr)kit.add(at(jr,S-1.2,.96,kd*.5));else add(kit,at(cyl(.09,.09,.2,'#bcd7e6',16,{transparent:true,opacity:.6}),S-1.2,1.06,kd*.5));
   const cn=prop('can',.16,true);if(cn)for(let i=0;i<Math.min(3,Math.ceil(real.kitchen.food/12));i++)kit.add(at(cn.clone(),S-1.45-i*.16,.96,kd*.62));}
  /* phone on the counter: call the vet or pick up a shift */
  const ph=grp();add(ph,at(box(.24,.06,.16,'#d9534f'),0,0,0),at(box(.26,.05,.06,'#b84340'),0,.07,0),at(box(.1,.01,.08,'#f4efe6'),0,.035,.0));
  ph.position.set(kx0+.22+Math.max(0,sacks)*.34+.15,.99,kd*.55);root.add(setPick(ph,'phone'));
  const cal=new THREE.Mesh(new THREE.PlaneGeometry(.5,.62),new THREE.MeshBasicMaterial({map:textTex([{t:'VET',f:'bold 40px Georgia'},{t:'& WORK',f:'bold 30px Georgia'}],200,240,'#f4efe6','#2e2b50')}));cal.position.set(ph.position.x,1.75,.02);root.add(setPick(cal,'phone'));
  const board=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.62),new THREE.MeshBasicMaterial({map:textTex([{t:real.kitchen.food+' meals',f:'bold 50px Georgia'},{t:real.kitchen.milk+' milk · '+real.inv.treats+' treats',f:'34px Georgia'}],360,200,'#26372f','#f4efe6')}));
  board.position.set(kx0+kw*.68,1.75,.02);kit.add(board);
  root.add(setPick(kit,'kitchen'));
  /* toilet booth in the front-left corner, with a door that swings shut */
  const BZ=boothZone(),bu=BZ.u*S,bv=BZ.v*S,booth=grp(),wc='#e8dcc4';
  add(booth,at(box(bu,1.5,.06,wc),bu/2,.75,bv),at(box(.06,1.5,S-bv,wc),bu,.75,(bv+S)/2),at(box(bu+.06,.06,S-bv+.04,'#cdbfa8'),bu/2,1.53,(bv+S)/2));
  add(booth,at(box(bu*.7,.02,(S-bv)*.6,['#7fb0e6','#9fc7a6','#cfd8e3'][real.litterLvl||0]),bu*.5,.012,(bv+S)/2));
  const bs=new THREE.Mesh(new THREE.PlaneGeometry(bu*.9,.26),new THREE.MeshBasicMaterial({map:textTex([{t:'privacy, please',f:'italic 40px Georgia'}],400,110,'#2e2b50','#f4efe6')}));bs.position.set(bu/2,1.36,S+.01);booth.add(bs);
  const hinge=grp();hinge.position.set(bu*.08,0,S);const dr=at(box(bu*.84,1.18,.04,'#9a7363'),bu*.42,.6,0);hinge.add(dr);hinge.add(at(sph(.03,'#f3b354'),bu*.78,.6,.04));booth.add(hinge);G3.door=hinge;
  root.add(setPick(booth,'booth'));
  /* bed */
  const bp=spotW('bed'),bed=grp(),lvl=real.bed||0;
  if(lvl===0){add(bed,at(box(1.1,.04,.8,'#b5864e'),0,.02,0),at(box(1.1,.32,.04,'#c79a5e'),0,.16,-.38),at(box(1.1,.32,.04,'#c79a5e'),0,.16,.38),at(box(.04,.32,.8,'#c79a5e'),-.53,.16,0),at(box(.04,.18,.8,'#c79a5e'),.53,.09,0),at(box(.9,.05,.6,'#d9c8b3'),0,.06,0));}
  else{const t=mesh(new THREE.TorusGeometry(.48,.16,12,28),lvl===2?'#ec8f9f':'#5b8def');t.rotation.x=Math.PI/2;t.position.y=.16;add(bed,t,at(cyl(.5,.5,.1,lvl===2?'#f6c7cf':'#9db9f2',28),0,.06,0));if(lvl===2)add(bed,at(sph(.18,'#f4efe6'),.25,.18,-.2));bed.scale.set(1,1,.82);}
  bed.position.set(bp[0],0,bp[1]);root.add(setPick(bed,'bed'));
  /* bowls */
  ['food','water'].forEach(k=>{const p=spotW(k),b=grp(),full=k==='food'?real.stats.food>30:real.stats.water>30;
    const bw=prop('bowl',.42);if(bw){bw.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(k==='food'?'#ff8a80':'#8fb6ff');}});b.add(bw);}else add(b,at(cyl(.2,.16,.1,k==='food'?'#d9534f':'#5b8def'),0,.05,0));
    add(b,at(cyl(.16,.16,.02,full?(k==='food'?'#8a5a3a':'#7fb0e6'):'#efe6d8'),0,.095,0));
    b.position.set(p[0],0,p[1]);root.add(setPick(b,k));});
  /* toy box */
  const tp=spotW('toybox'),tb=grp(),own=TOY_KEYS.filter(k=>real.toys[k]);
  add(tb,at(box(.8,.42,.5,'#5b8def'),0,.21,0),at(box(.82,.05,.52,'#3f6fd1'),0,.44,0));const lid=at(box(.82,.04,.5,'#3f6fd1'),0,.66,-.24);lid.rotation.x=-1.1;tb.add(lid);
  const tcol={rope:'#d9b8a0',teddy:'#a0643c',fish:'#7fb0e6',giraffe:'#f3b354',frisbee:'#ec8f9f',duck:'#ffd54a',bubbles:'#9b6cd1',puzzle:'#5fae6e'};
  own.slice(0,6).forEach((k,i)=>tb.add(at(sph(.09,tcol[k]),-.28+i*.11,.48,(i%2?.08:-.06))));
  const tsign=new THREE.Mesh(new THREE.PlaneGeometry(.6,.16),new THREE.MeshBasicMaterial({map:textTex([{t:'TOYS & GAMES',f:'bold 34px Georgia'}],320,80,'#3f6fd1','#f4efe6')}));tsign.position.set(0,.24,.255);tb.add(tsign);
  tb.position.set(tp[0],0,tp[1]);root.add(setPick(tb,'toybox'));
  /* puppy nest */
  if(real.litter||real.kittenBed){const np=spotW('nest'),n=grp();
    add(n,at(cyl(.66,.6,.1,'#c9a46b',24),0,.05,0),at(cyl(.58,.58,.03,'#ec8f9f',24),0,.09,0));n.scale.set(1,1,.75);
    n.position.set(np[0],0,np[1]);root.add(setPick(n,'nest'));}
  /* chew bone in the corner */
  if(real.post){const pp=spotW('post'),b=grp(),bm=prop('bone',.5);if(bm){bm.rotation.y=.5;b.add(bm);}else add(b,at(cyl(.05,.05,.4,'#f4efe6',10),0,.06,0),at(sph(.07,'#f4efe6'),0,.06,.2),at(sph(.07,'#f4efe6'),0,.06,-.2));if(!bm)b.children[0].rotation.x=Math.PI/2;b.position.set(pp[0],0,pp[1]);root.add(setPick(b,'post'));}
  /* muddy paw prints (random event) */
  G3.mud=grp();root.add(G3.mud);
  for(let i=0;i<12;i++){const pw=grp(),mm=new THREE.MeshBasicMaterial({color:'#3b2414',transparent:true,opacity:.85});[[0,0,.13],[-.12,.13,.055],[0,.17,.055],[.12,.13,.055]].forEach(q=>{const c=new THREE.Mesh(new THREE.CircleGeometry(q[2],12),mm);c.rotation.x=-Math.PI/2;c.position.set(q[0],0,-q[1]);pw.add(c);});pw.position.set(S*.22+i*S*.055,.05,S*.5+Math.sin(i*1.3)*S*.06+(i%2)*.22);pw.rotation.y=-Math.PI/2.4;G3.mud.add(pw);}
  G3.mud.visible=false;
  /* selection ring on the floor */
  const hr=new THREE.Mesh(new THREE.RingGeometry(.4,.47,40),new THREE.MeshBasicMaterial({color:'#f4efe6',transparent:true,opacity:.7,side:THREE.DoubleSide}));hr.rotation.x=-Math.PI/2;hr.visible=false;root.add(hr);G3.hovRing=hr;
  const ring=new THREE.Mesh(new THREE.RingGeometry(.42,.5,40),new THREE.MeshBasicMaterial({color:'#f3b354',transparent:true,opacity:.85,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;root.add(ring);G3.selRing=ring;
  G3.ballM=at(sph(.085,'#d9534f'),0,-5,0);root.add(G3.ballM);
  if(G3.propM){G3.propM=null;G3.propKind='';}
  Object.keys(G3.dogs).forEach(k=>{delete G3.dogs[k];});
  afterBuild(real);fitCam();
}

/* ---------- a dog, from simple shapes ---------- */
function makeDog(furKey,look,preg){
  if(DOGM.st==='ok')try{return makeDogGLB(furKey,look,preg);}catch(e){DOGM.st='failed';}
  const f=FURS[furKey]||FURS.golden,l=look||LOOK0,ear=f.patches?f.patches[0]:shade(f.base,.75);
  const root=grp(),tilt=grp(),body=grp();root.add(tilt);tilt.add(body);body.position.set(0,.47,0);
  const torso=sph(.5,f.base);torso.scale.set(1,.6,.58);body.add(torso);
  const belly=sph(.5,f.belly);belly.scale.set(.82,.42,.5);belly.position.set(.03,-.08,0);body.add(belly);
  if(preg){torso.scale.set(1.05,.7,.7);belly.scale.set(.9,.52,.62);}
  if(f.patches)[[.12,.12,.2],[-.22,.05,-.22],[.0,.18,-.08]].forEach(p=>{const s=sph(.13,f.patches[0]);s.scale.set(1.1,.7,.5);s.position.set(p[0],p[1],p[2]+(p[2]>0?.06:-.06));body.add(s);});
  if(f.stripe)[-.24,-.04,.16].forEach(x=>{const s=sph(.5,f.stripe);s.scale.set(.07,.62,.6);s.position.set(x,.005,0);body.add(s);});
  if(f.tux){const c=sph(.2,f.belly);c.scale.set(.6,1,.9);c.position.set(.38,-.02,0);body.add(c);}
  /* outfits on the body */
  const wc=WCOLORS[l.wearColor]||'#5b8def';
  if(l.wear==='sweater'||l.wear==='dress'){const sw=sph(.5,wc);sw.scale.set(.74,.65,.63);sw.position.set(.1,.01,0);body.add(sw);
    for(let i=0;i<3;i++){const t=mesh(new THREE.TorusGeometry(.3,.018,6,24),shade(wc,.8));t.rotation.y=Math.PI/2;t.position.set(-.12+i*.14,.01,0);t.scale.set(1,1.05,1.05);body.add(t);}
    if(l.wear==='dress'){const sk=mesh(new THREE.CylinderGeometry(.3,.42,.34,24,1,true),shade(wc,.85));sk.material.side=THREE.DoubleSide;sk.rotation.z=Math.PI/2;sk.position.set(-.22,-.04,0);body.add(sk);
      [[.1,.2,.2],[.1,.2,-.2],[-.05,.27,0]].forEach(p=>body.add(at(sph(.03,'#f4efe6'),p[0],p[1],p[2])));}}
  coatWear3D(body,l,wc,.1,.01,.37,.325,.315);
  const legs=[];
  [[.3,.17],[.3,-.17],[-.3,.17],[-.3,-.17]].forEach(p=>{const pv=grp();pv.position.set(p[0],-.12,p[1]);const lg=cyl(.075,.068,.42,f.base,10);lg.position.y=-.21;pv.add(lg);
    const paw=sph(.08,f.tux?f.belly:f.base);paw.scale.set(1.25,.6,1);paw.position.set(.02,-.42,0);pv.add(paw);body.add(pv);legs.push(pv);});
  const tail=grp();tail.position.set(-.47,.12,0);const tm=cyl(.032,.05,.42,f.base,8);tm.position.y=.21;tail.add(tm);tail.rotation.z=.7;body.add(tail);
  /* head */
  const head=grp();head.position.set(.46,.26,0);body.add(head);
  add(head,at(sph(.28,f.base),.05,.1,0));
  if(f.patches){const ep=sph(.15,f.patches[0]);ep.scale.set(.8,.8,.5);ep.position.set(.12,.18,.16);head.add(ep);}
  if(f.tux)add(head,at(box(.3,.06,.08,f.belly),.15,.26,0));
  const muz=sph(.14,f.belly);muz.scale.set(1.25,.85,1);muz.position.set(.27,.02,0);head.add(muz);
  head.add(at(sph(.05,'#1d1a26'),.43,.07,0));
  const eyes=grp();eyes.position.set(.24,.17,0);[.11,-.11].forEach(z=>{eyes.add(at(sph(.045,'#1d1a26'),0,0,z));eyes.add(at(sph(.014,'#ffffff'),.035,.018,z+(z>0?-.01:.01)));});head.add(eyes);
  const ears=[];[.2,-.2].forEach(z=>{const pv=grp();pv.position.set(.02,.3,z);const e=sph(.14,ear);e.scale.set(.48,1,.7);e.position.y=-.14;pv.add(e);pv.rotation.x=z>0?.35:-.35;head.add(pv);ears.push(pv);});
  const tongue=sph(.05,'#e58a98');tongue.scale.set(1.1,.35,.8);tongue.position.set(.33,-.08,0);head.add(tongue);
  /* collar, tag and head-worn things */
  headWear(head,l,wc);
  root.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.45,24),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.22}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.008;shadow.scale.set(1.2,.7,1);root.add(shadow);
  return {root:root,tilt:tilt,body:body,torso:torso,legs:legs,tail:tail,head:head,eyes:eyes,ears:ears,tongue:tongue,shadow:shadow};
}
/* striped shirt, star pyjamas and raincoat, in the body's frame; x,y and rx,ry,rz: centre and radii of the shell.
   Shared by both dog models. The stripes and stars are a cloth pattern in the outfit colour, made once per colour. */
const WEAR_MATS={};
function wearMat(kind,wc){const k=kind+wc;if(WEAR_MATS[k])return WEAR_MATS[k];
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const cx=cv.getContext('2d');cx.fillStyle=wc;cx.fillRect(0,0,256,128);cx.fillStyle='#f4efe6';
  if(kind==='stripes')for(let y=6;y<128;y+=22)cx.fillRect(0,y,256,10);
  else for(let r=0;r<4;r++)for(let i=0;i<8;i++){const x=i*32+(r%2?16:0)+8,y=r*28+24;cx.beginPath();for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,q=j%2?4:9;cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}cx.fill();}
  return WEAR_MATS[k]=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),roughness:.82,metalness:0});}
function coatWear3D(bd,l,wc,x,y,rx,ry,rz){
  const w=l.wear;if(w!=='stripes'&&w!=='pyjamas'&&w!=='raincoat')return;
  const sh=mesh(new THREE.SphereGeometry(.5,24,16),w==='raincoat'?M(wc,{roughness:.25}):wearMat(w,wc));sh.scale.set(rx*2,ry*2,rz*2);sh.position.set(x,y,0);bd.add(sh);
  if(w==='raincoat')[-.35,.05,.45].forEach(a=>bd.add(at(sph(rx*.08,'#f4efe6'),x+rx*Math.cos(a)*.98,y+ry*Math.sin(a)*.98,0)));
}
/* collar, tag and head-worn things, in the head's frame (x forward, y up); shared by both dog models.
   neck: an optional frame for the collar, tag and bandana */
function headWear(head,l,wc,neck){
  const hh=head;if(neck)head=neck;
  const col=mesh(new THREE.TorusGeometry(.17,.034,8,24),WCOLORS[l.collar]||'#d9534f');col.rotation.y=Math.PI/2;col.rotation.x=.0;col.position.set(-.06,-.1,0);col.rotation.z=.5;head.add(col);
  if(l.wear==='bandana'){const b=mesh(new THREE.ConeGeometry(.17,.26,3),wc);b.rotation.z=Math.PI;b.position.set(.02,-.28,0);b.rotation.y=Math.PI/6;head.add(b);}
  else if(l.tag!=='none'){const tc=WCOLORS[l.tagColor]||'#f3b354',tg=grp();tg.position.set(.06,-.26,0);
    if(l.tag==='round'){const d=cyl(.045,.045,.015,tc,14);d.rotation.z=Math.PI/2;tg.add(d);}
    else if(l.tag==='heart'){tg.add(at(sph(.03,tc),0,.015,.022),at(sph(.03,tc),0,.015,-.022));const c=mesh(new THREE.ConeGeometry(.045,.07,12),tc);c.rotation.z=Math.PI;c.position.y=-.025;tg.add(c);}
    else if(l.tag==='star'){const st=mesh(new THREE.OctahedronGeometry(.055),tc);st.scale.set(.35,1,1);tg.add(st);}
    else if(l.tag==='bone'){const c=cyl(.016,.016,.08,tc,8);c.rotation.x=Math.PI/2;tg.add(c,at(sph(.022,tc),0,.012,.04),at(sph(.022,tc),0,-.012,.04),at(sph(.022,tc),0,.012,-.04),at(sph(.022,tc),0,-.012,-.04));}
    head.add(tg);}
  head=hh;
  if(l.wear==='bow'){const bw=grp();bw.position.set(.0,.38,.12);const c1=mesh(new THREE.ConeGeometry(.07,.12,8),wc),c2=mesh(new THREE.ConeGeometry(.07,.12,8),wc);c1.rotation.z=Math.PI/2;c1.position.x=.06;c2.rotation.z=-Math.PI/2;c2.position.x=-.06;bw.add(c1,c2,sph(.035,shade(wc,.8)));head.add(bw);}
  if(l.wear==='raincoat'){const hood=mesh(new THREE.SphereGeometry(.32,20,14,-Math.PI/2,Math.PI),wc,{roughness:.25,side:THREE.DoubleSide});hood.position.set(.02,.12,0);head.add(hood);}
  if(l.wear==='hat'){const h=mesh(new THREE.ConeGeometry(.12,.3,16),wc);h.position.set(.02,.5,0);h.rotation.z=-.15;head.add(h,at(sph(.045,'#f4efe6'),.0,.66,0));}
}
/* pose a dog model: pose, walking leg phase, mood, an optional trick with progress p (0..1) */
function poseDog(d,pose,leg,t,mood,trick,p){
  if(d.glb)return poseGLB(d,pose,leg,t,mood,trick,p);
  const B=d.body,L=d.legs;
  B.rotation.set(0,0,0);B.position.set(0,.47,0);d.tilt.rotation.set(0,0,0);d.tilt.position.set(0,0,0);d.head.rotation.set(0,0,0);d.head.position.set(.46,.26,0);
  L.forEach(l=>{l.rotation.set(0,0,0);l.scale.set(1,1,1);});d.tail.rotation.set(0,0,.7);
  d.eyes.scale.set(1,1,1);d.tongue.visible=false;d.ears.forEach((e,i)=>{e.rotation.set(i?-.35:.35,0,0);});
  if(pose==='walk'){const a=Math.sin(leg*Math.PI/2)*.6;L[0].rotation.z=a;L[3].rotation.z=a;L[1].rotation.z=-a;L[2].rotation.z=-a;B.position.y=.47+Math.abs(Math.cos(leg*Math.PI/2))*.02;d.tail.rotation.y=Math.sin(t*14)*.5;}
  else if(pose==='lie'||pose==='sleep'){B.position.y=.24;L[0].rotation.z=1.45;L[1].rotation.z=1.45;L[2].rotation.z=1.35;L[3].rotation.z=1.35;L.forEach(l=>l.scale.set(1,.8,1));d.tail.rotation.set(0,.0,1.75);
    if(pose==='sleep'){d.head.rotation.z=-.42;d.head.position.set(.44,.12,0);d.tail.rotation.y=.9;}}
  else{/* sit */B.rotation.z=.5;B.position.set(-.06,.42,0);L[0].rotation.z=-.5;L[1].rotation.z=-.5;L[0].scale.y=1.18;L[1].scale.y=1.18;L[2].rotation.z=.9;L[3].rotation.z=.9;L[2].scale.y=.62;L[3].scale.y=.62;d.head.rotation.z=-.45;d.tail.rotation.z=1.9;d.tail.rotation.y=Math.sin(t*10)*.4;}
  if(mood==='happy'){d.eyes.scale.y=.35;d.tongue.visible=true;d.tail.rotation.y=Math.sin(t*16)*.6;}
  else if(mood==='sleep'||pose==='sleep'){d.eyes.scale.y=.12;}
  else if(mood==='sad'||mood==='sick'){d.ears.forEach((e,i)=>{e.rotation.x=i?-.1:.1;e.rotation.z=-.4;});d.head.rotation.z-=.18;}
  if(!trick)return;
  const e=Math.min(1,Math.max(0,p)),wave=Math.sin(e*Math.PI);
  switch(trick){
    case 'roll':poseDog(d,'lie',0,t,'happy');d.tilt.position.y=.25*wave;d.tilt.rotation.x=Math.PI*2*e;break;
    case 'dead':poseDog(d,'lie',0,t,'sleep');d.tilt.rotation.x=Math.PI/2*Math.min(1,wave*1.6);d.tilt.position.y=-.02;L.forEach(l=>l.rotation.z=.2);break;
    case 'paw':L[1].rotation.z=-1.9+Math.sin(t*9)*.25;L[1].scale.y=1;d.head.rotation.x=.25;d.tongue.visible=true;break;
    case 'beg':B.rotation.z=1.15;B.position.set(-.18,.46,0);L[0].rotation.z=-1.6+Math.sin(t*8)*.15;L[1].rotation.z=-1.6-Math.sin(t*8)*.15;L[0].scale.y=.7;L[1].scale.y=.7;d.head.rotation.z=-1.05;d.tongue.visible=true;break;
    case 'bow':B.rotation.z=-.35;B.position.y=.4;L[0].rotation.z=1.0;L[1].rotation.z=1.0;d.head.rotation.z=.3;d.tail.rotation.y=Math.sin(t*20)*.7;break;
    case 'speak':d.head.rotation.z=-.15-.25*Math.abs(Math.sin(t*9));d.tongue.visible=true;break;
    case 'spin':break;
    case 'stay':d.ears.forEach(e=>e.rotation.z=.15);break;
    case 'shiver':d.tilt.rotation.x=Math.sin(t*60)*.05;d.ears.forEach(e=>e.rotation.z=-.5);d.tail.rotation.z=2.4;break;
  }
}
