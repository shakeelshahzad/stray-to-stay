'use strict';
/* The farm in 3D (three.js): rabbits and the real 3D models. */
/* ---------- the farm in 3D: three.js draws the yard; the game rules above stay the same ---------- */
/* Rabbits still move in the old yard coordinates (x,y). UV() turns them into tiles (u,v); in 3D, x=u, z=v and y is up. */
const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
let T=null,V3=null,sel=null;
const GEO={},MAT={};
function geo(k,fn){return GEO[k]||(GEO[k]=fn());}
function mat(c,o){const k=c+(o?JSON.stringify(o):'');return MAT[k]||(MAT[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.82,metalness:0},o||{})));}
function mk3(g,m,sh){const x=new T.Mesh(g,m);if(sh!==false){x.castShadow=true;x.receiveShadow=true;}return x;}
function ell(c,rx,ry,rz,x,y,z,o){const m=mk3(geo('sph',()=>new T.SphereGeometry(1,22,16)),mat(c,o));m.scale.set(rx,ry,rz);m.position.set(x||0,y||0,z||0);return m;}
function bx(c,w,h,d,x,y,z,o){const m=mk3(geo('box',()=>new T.BoxGeometry(1,1,1)),mat(c,o));m.scale.set(w,h,d);m.position.set(x||0,y||0,z||0);return m;}
function cyl(c,rt,rb,h,x,y,z,seg,o){const m=mk3(geo('cy'+rt+'_'+rb+'_'+(seg||18)+(o&&o.side?'d':''),()=>new T.CylinderGeometry(rt,rb,1,seg||18,1,!!(o&&o.side))),mat(c,o));m.scale.y=h;m.position.set(x||0,y||0,z||0);return m;}
function cone(c,r,h,x,y,z,seg){const m=mk3(geo('co'+r+'_'+(seg||16),()=>new T.ConeGeometry(r,1,seg||16)),mat(c));m.scale.y=h;m.position.set(x||0,y||0,z||0);return m;}
function tor(c,r,t,x,y,z){const m=mk3(geo('to'+r+'_'+t,()=>new T.TorusGeometry(r,t,10,30)),mat(c));m.position.set(x||0,y||0,z||0);return m;}
function grp(){const g=new T.Group();for(const x of arguments)if(x)g.add(x);return g;}
function at3(o,x,y,z,ry){o.position.set(x,y,z);if(ry)o.rotation.y=ry;return o;}
/* a gable roof: a triangular prism along x */
function prism(c,w,h,d,x,y,z){const sh=new T.Shape();sh.moveTo(-d/2,0);sh.lineTo(d/2,0);sh.lineTo(0,h);sh.lineTo(-d/2,0);
  const g=geo('pr'+w+'_'+h+'_'+d,()=>{const e=new T.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});e.translate(0,0,-w/2);e.rotateY(Math.PI/2);return e;});const m=mk3(g,mat(c));m.position.set(x,y,z);return m;}
function shapeGeo(key,pts,depth){return geo(key,()=>{const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));const e=new T.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:false});e.center();return e;});}
function heartGeo(){return geo('heart',()=>{const s=new T.Shape();s.moveTo(0,-.6);s.bezierCurveTo(-1.1,.1,-.6,.9,0,.4);s.bezierCurveTo(.6,.9,1.1,.1,0,-.6);const e=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});e.center();return e;});}
function starGeo(){const p=[];for(let i=0;i<10;i++){const r=i%2?.42:1,a=Math.PI/2+i*Math.PI/5;p.push([Math.cos(a)*r,Math.sin(a)*r]);}return shapeGeo('star',p,.3);}

/* ---------- rabbits ---------- */
/* Built facing +x, standing on y=0. Poses move the parts; small idle motions (nose, blink, ears) run every frame. */
function makeRabbit(fur,o){
  if(MODELS.rabbit)try{return makeRabbitGLB(fur,o||{});}catch(e){console.warn('Rabbit model failed; using the code-made rabbit.',e);MODELS.rabbit=false;}
  o=o||{};const f=FURS[fur]||FURS.agouti,kid=!!o.kid;
  const root=new T.Group(),inner=new T.Group();root.add(inner);
  const body=new T.Group();inner.add(body);
  body.add(ell(f.base,.34,.28,.26));
  body.add(ell(f.belly,.22,.19,.2,.12,-.06,0));
  if(f.patches){body.add(ell(f.patches,.17,.14,.13,-.12,.13,.12));body.add(ell(f.patches,.13,.11,.11,.06,.17,-.14));body.add(ell(f.patches,.11,.1,.09,-.22,.04,-.16));}
  if(f.tux)body.add(ell(f.belly,.15,.285,.27,.16,0,0));
  const tail=ell(f.dark&&!f.tux?f.belly:'#ffffff',.08,.08,.08,-.35,.07,0);body.add(tail);
  const head=new T.Group();inner.add(head);
  const hs=kid?1.28:1;head.scale.setScalar(hs);
  head.add(ell(f.base,.2,.18,.18));
  if(f.tux)head.add(ell(f.belly,.06,.16,.07,.13,-.02,0));
  if(f.patches)head.add(ell(f.patches,.1,.09,.08,.02,.06,.11));
  head.add(ell(f.belly,.08,.065,.075,.14,-.07,.055));head.add(ell(f.belly,.08,.065,.075,.14,-.07,-.055));
  const eyes=[];[1,-1].forEach(sd=>{const e=grp(ell('#1d1410',.038,.046,.03,0,0,0),ell('#ffffff',.012,.014,.01,.022,.016,0,{roughness:.3}));e.position.set(.12,.04,.115*sd);e.rotation.y=-.5*sd;head.add(e);eyes.push(e);});
  const nose=ell('#e7909c',.026,.02,.032,.2,-.03,0);head.add(nose);
  const ears=[];[1,-1].forEach(sd=>{const e=new T.Group();e.position.set(-.04,.13,.075*sd);
    e.add(ell(f.base,.055,.19*(kid?.85:1),.036,0,.17*(kid?.85:1),0));e.add(ell('#f2b4be',.034,.14*(kid?.85:1),.02,.018,.17*(kid?.85:1),0));
    head.add(e);ears.push(e);});
  const feet=[],paws=[];
  [1,-1].forEach(sd=>{const h=ell(f.base,.16,.06,.075,0,0,.15*sd);inner.add(h);feet.push(h);const p=ell(f.tux?f.belly:f.base,.065,.05,.05,0,0,.08*sd);inner.add(p);paws.push(p);});
  const wearIn=new T.Group(),wearBody=new T.Group(),wearHead=new T.Group();inner.add(wearIn);body.add(wearBody);head.add(wearHead);
  root.userData.rig={inner,body,head,hs,ears,eyes,nose,tail,feet,paws,lop:!!f.lop,wearIn,wearBody,wearHead,cur:null,blinkAt:performance.now()+2000,twAt:performance.now()+3000};
  return root;
}
/* newborn kits: pink beans with their eyes shut, tinted toward the coat they will have */
function makeBean(fur){
  const f=FURS[fur]||FURS.agouti,b=hexMix('#eab9b0',f.base,.45);
  const root=new T.Group(),inner=new T.Group();root.add(inner);
  inner.add(ell(b,.3,.17,.2,0,.16,0));
  if(f.patches)inner.add(ell(hexMix('#eab9b0',f.patches,.5),.12,.08,.1,-.06,.25,.06));
  const head=ell(b,.16,.14,.15,.26,.18,0);inner.add(head);
  [1,-1].forEach(sd=>{const e=ell(hexMix(b,'#000000',.08),.05,.12,.03,.2,.28,.07*sd);e.rotation.z=1.2;inner.add(e);inner.add(ell('#5a3a30',.025,.006,.02,.37,.21,.07*sd));});
  inner.add(ell('#e7909c',.02,.016,.024,.42,.16,0));
  root.userData.rig={inner,bean:true};return root;
}
const POSES={
  sit:{b:[0,.3,.18,1,1,1],h:[.3,.56,0],ear:.05,eye:0,ft:[-.12,.04],pw:[.2,.045]},
  hop0:{b:[0,.32,-.12,1.22,.86,.92],h:[.43,.44,-.15],ear:.95,eye:0,ft:[-.43,.15],pw:[.42,.13]},
  hop1:{b:[0,.28,.1,.95,1.05,1],h:[.3,.5,0],ear:.35,eye:0,ft:[-.06,.04],pw:[.15,.045]},
  sleep:{b:[0,.22,0,1.12,.8,1.05],h:[.31,.27,.12],ear:1.35,eye:1,ft:[-.13,.04],pw:[.26,.035]},
  flop:{b:[0,.24,0,1.12,.82,1.05],h:[.33,.25,.1],ear:1.2,eye:.92,ft:[-.15,.04],pw:[.27,.035],roll:1.25},
  stand:{b:[-.04,.48,1.22,1,1,1],h:[.05,.92,.08],ear:0,eye:0,ft:[-.02,.04],pw:[.17,.62]},
  groom:{b:[0,.3,.2,1,1,1],h:[.3,.5,.3],ear:.2,eye:.85,ft:[-.12,.04],pw:[.36,.43]},
  dig:{b:[.02,.27,-.36,1,1,1],h:[.35,.3,-.32],ear:.5,eye:0,ft:[-.22,.04],pw:[.33,.06]}
};
function poseRabbit(rig,pose,frame,now,dt,o){
  const P0=POSES[pose==='hop'?(frame?'hop1':'hop0'):pose]||POSES.sit;
  const tgt=[P0.b[0],P0.b[1],P0.b[2],P0.b[3],P0.b[4],P0.b[5]*(o.preg?1.22:1),P0.h[0],P0.h[1],P0.h[2],P0.ear+(o.sick?.7:0),P0.eye,P0.ft[0],P0.ft[1],P0.pw[0],P0.pw[1],P0.roll||0];
  if(!rig.cur)rig.cur=tgt.slice();
  const k=Math.min(1,dt*(pose==='hop'?22:11));const c=rig.cur;for(let i=0;i<c.length;i++)c[i]+=(tgt[i]-c[i])*k;
  if(rig.glb){poseGLB(rig,pose,now,dt,o);return;}
  rig.body.position.set(c[0],c[1],0);rig.body.rotation.z=c[2];rig.body.scale.set(c[3],c[4],c[5]);
  let hy=c[7],px=c[13],py=c[14];
  if(pose==='groom'){const w=Math.sin(now/90);hy+=w*.025;py+=Math.abs(w)*.06;}
  if(pose==='dig'){const w=Math.sin(now/55);px+=w*.05;py+=Math.max(0,w)*.04;}
  rig.head.position.set(c[6],hy,0);rig.head.rotation.z=c[8];
  rig.feet.forEach(f=>f.position.set(c[11],c[12],f.position.z));
  rig.paws.forEach((p,i)=>p.position.set(px+(pose==='dig'&&i?-.06*Math.sin(now/55):0),py,p.position.z));
  rig.inner.rotation.x=c[15];
  /* ears: upright ears tilt back; lop ears hang at the sides */
  const tw=now<rig.twEnd?Math.sin((rig.twEnd-now)/40)*.25:0;
  if(now>rig.twAt){rig.twEnd=now+500;rig.twAt=now+3000+Math.random()*5000;rig.twSide=Math.random()<.5?0:1;}
  rig.ears.forEach((e,i)=>{if(rig.lop){e.rotation.set((i?-1:1)*1.45,0,.25+c[9]*.2);}else{e.rotation.set((i?-1:1)*(.12+(o.kid?.1:0)),0,c[9]*.95-.08+(i===rig.twSide?tw:0));}});
  /* blink, nose */
  let cl=c[10];if(now>rig.blinkAt){if(now>rig.blinkAt+130)rig.blinkAt=now+2500+Math.random()*3500;else cl=1;}
  rig.eyes.forEach(e=>{e.scale.y=Math.max(.08,1-cl);});
  rig.nose.scale.x=.026*(1+.35*Math.max(0,Math.sin(now/60))*(pose==='sleep'?0:1));
  rig.tail.position.y=.07+(now%2600<300?Math.sin(now/30)*.02:0);
}
/* clothes in 3D: the same outfit data as the flat view */
function dressRabbit(rig,w){
  [rig.wearIn,rig.wearBody,rig.wearHead].forEach(g=>{while(g.children.length)g.remove(g.children[0]);});
  if(rig.paint){rig.paint.forEach(m=>m.parent.remove(m));rig.paint=null;}
  if(!w)return;const c=w.wearColor||'#c9506b';
  if(w.wear==='dress'){if(rig.glb)rig.paint=paintTorso(rig,c);const sk=cyl(c,.24,.4,.3,0,.17,0,24,{side:T.DoubleSide});rig.wearIn.add(sk);
    for(let i=0;i<10;i++){const a=i*Math.PI*2/10,r=.33,y=.1+(i%2)*.1;rig.wearIn.add(ell('#ffffff',.022,.022,.022,Math.cos(a)*(r-(y-.1)*.6),y,Math.sin(a)*(r-(y-.1)*.6)));}
    {const r=tor(shade(c,.75),.235,.022,0,.31,0);r.rotation.x=Math.PI/2;rig.wearIn.add(r);}}
  if(w.wear==='sweater'&&rig.glb){rig.paint=paintTorso(rig,c);}
  else if(w.wear==='sweater'){rig.wearBody.add(ell(c,.3,.295,.275,.07,0,0));const r1=tor(shade(c,1.25),.255,.025,-.17,0,0);r1.rotation.y=Math.PI/2;rig.wearBody.add(r1);const r2=tor(shade(c,1.25),.27,.02,.0,0,0);r2.rotation.y=Math.PI/2;rig.wearBody.add(r2);}
  if(w.wear==='bandana'){const b=cone(c,.13,.2,rig.glb?.03:-.02,-.25,0,3);b.rotation.set(Math.PI,0,-.3);rig.wearHead.add(b);rig.wearHead.add(ell('#ffffff',.018,.018,.018,.06,-.24,.04));rig.wearHead.add(ell('#ffffff',.018,.018,.018,.05,-.27,-.05));}
  if(w.collar){const t=rig.glb?tor(w.collar,.16,.026,-.08,-.16,0):tor(w.collar,.135,.024,-.06,-.15,0);t.rotation.set(0,Math.PI/2,.55);rig.wearHead.add(t);}
  if(w.tag){const tc=w.tagColor||'#f6c531',g=new T.Group();g.position.set(rig.glb?-.02:.06,rig.glb?-.26:-.27,0);
    if(w.tag==='heart'||w.tag==='star'){const m=mk3(w.tag==='heart'?heartGeo():starGeo(),mat(tc,{metalness:.5,roughness:.35}));m.scale.setScalar(.055);m.rotation.y=Math.PI/2;g.add(m);}
    else if(w.tag==='bone'){const m=cyl(tc,.016,.016,.09,0,0,0);m.rotation.x=Math.PI/2;g.add(m);[[.025,.05],[-.025,.05],[.025,-.05],[-.025,-.05]].forEach(p=>g.add(ell(tc,.02,.02,.02,0,p[0],p[1])));}
    else{const m=cone('#ef8a3a',.025,.1,0,-.02,0,8);m.rotation.x=Math.PI;g.add(m);g.add(cone('#3f9a3a',.02,.04,0,.05,0,6));}
    rig.wearHead.add(g);}
  if(w.wear==='bow'){const g=new T.Group();g.position.set(.0,.19,.0);[1,-1].forEach(sd=>{const k=cone(c,.06,.11,0,0,.06*sd,10);k.rotation.x=sd*Math.PI/2;g.add(k);});g.add(ell(shade(c,.8),.03,.03,.03));g.rotation.x=.3;rig.wearHead.add(g);}
  if(w.wear==='hat'){const g=new T.Group();g.position.set(.02,.2,0);g.rotation.z=-.25;g.add(cone(c,.09,.26,0,.13,0));g.add(ell('#ffffff',.035,.035,.035,0,.27,0));const b=tor('#ffffff',.085,.016,0,.01,0);b.rotation.x=Math.PI/2;g.add(b);rig.wearHead.add(g);}
}
/* ---------- real 3D models: loaded in the background; until then (or if they fail) the code-made shapes above are used ---------- */
/* Rabbit: "Rabbit" by Sherkiz (CC-BY 3.0, via Poly Pizza). Farm: Quaternius and Kenney (CC0). See assets/CREDITS.md. */
const MODEL_FILES={rabbit:1,barn:1,coop:1,fence:1,hay:1,feedbag:1,carrot:1,hen:1,fox:0};/* 0: loaded only when needed (the fox visits) */
const MODELS={};/* key -> {scene, clips, box} once loaded, null while loading, false if it failed */
let GLTF=null,SKU=null;
function loadModels(){if(GLTF!==null)return;GLTF=false;
  Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/SkeletonUtils.js')]).then(m=>{GLTF=new m[0].GLTFLoader();SKU=m[1];
    const q=Object.keys(MODEL_FILES).filter(k=>MODEL_FILES[k]);const next=()=>{const k=q.shift();if(k)loadModel(k,next);};next();/* one file at a time */if(state.event&&state.event.id==='fox'&&!state.event.done)loadModel('fox');/* a fox already visiting at load time */}).catch(e=>console.warn('The model loader did not load, so the farm keeps its code-made shapes.',e));}
function loadModel(k,done){if(!GLTF||MODELS[k]!==undefined){if(done)done();return;}MODELS[k]=null;
  GLTF.load(ASSET+'models/'+k+'.glb',g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.scene.updateMatrixWorld(true);
      const M={scene:g.scene,clips:g.animations,box:new T.Box3().setFromObject(g.scene)};if(k==='rabbit')prepRabbit(M);
      if(k==='hay')g.scene.traverse(o=>{if(o.isMesh)o.material.color.set('#e2c25f');});/* brighter straw, to match the yellow field */MODELS[k]=M;modelReady(k);if(done)done();},
    undefined,()=>{MODELS[k]=false;console.warn('Could not load the '+k+' model, so its code-made shape stays.');if(done)done();});}
/* swap the new model in: the yard and ground rebuild, and rabbits rebuild because their key changes */
function modelReady(k){if(!V3)return;if(k==='barn'||k==='fence'||k==='hay')V3.groundKey='';if(k!=='rabbit'&&k!=='fox')V3.itemKey='';if(k==='fox'&&state.event&&!state.event.done){V3.evId='';renderEvent();}}
/* a copy of a loaded model, turned by ry, scaled so its size along 'by' (x, y or z after turning) is 'size', centred on x/z and standing on y=0 */
function modelOr(k,fb,o){const M=MODELS[k];if(!M)return fb();o=o||{};
  const m=o.anim?SKU.clone(M.scene):M.scene.clone(true),hold=new T.Group(),pivot=new T.Group();pivot.add(m);pivot.rotation.y=o.ry||0;hold.add(pivot);
  const b=M.box,sz=new T.Vector3();b.getSize(sz);const turned=Math.abs(Math.sin(o.ry||0))>.5,dim={x:turned?sz.z:sz.x,y:sz.y,z:turned?sz.x:sz.z};
  const sc=o.scale||(o.size/(dim[o.by||'y']||1));pivot.scale.setScalar(sc);
  const ctr=new T.Vector3();b.getCenter(ctr);m.position.set(-ctr.x,-b.min.y,-ctr.z);
  if(o.anim){const mx=new T.AnimationMixer(m);hold.userData.mixer=mx;hold.userData.clips=M.clips;m.traverse(x=>{if(x.isMesh)x.frustumCulled=false;});}
  return hold;}
function playClip(obj,name,fade){const mx=obj.userData.mixer;if(!mx)return;const c=(obj.userData.clips||[]).find(c=>c.name===name);if(!c)return;
  const a=mx.clipAction(c);if(obj.userData.act===a)return;if(obj.userData.act)obj.userData.act.fadeOut(fade||.25);a.reset().fadeIn(fade||.25).play();obj.userData.act=a;}

/* ---- the rabbit model: one skinned rabbit, recoloured for each coat, posed by turning its bones ---- */
/* The model faces +z and is .53 tall; it is turned to face +x and scaled to the size of the code-made rabbit. */
const RAB_K=1.62,RAB_Y=.175;
/* bones the poses move (three.js drops the dots from the names) */
const RAB_BONES=['spine','pelvisL','pelvisR','thighL','thighR','neck','head','hearL','hearR','hear001L','hear001R','upper_armL','upper_armR','forearmL','forearmR','tail001'];
function prepRabbit(M){
  const B={};M.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh)M.mats=Object.assign(M.mats||{},{[o.material.name]:o.material});});
  /* some paw points hang on the model's arm helper bones, which stay put when an arm turns; tie them to the hand and forearm instead */
  const MOVE={control_forearmL:'handL',control_forearmR:'handR',pole_target_forearmL:'forearmL',pole_target_forearmR:'forearmR'};
  M.scene.traverse(o=>{if(!o.isSkinnedMesh)return;const bs=o.skeleton.bones,ix={};bs.forEach((b,i)=>ix[b.name]=i);const si=o.geometry.attributes.skinIndex;
    for(let i=0;i<si.count;i++)for(let j=0;j<4;j++){const n=bs[si.getComponent(i,j)].name;if(MOVE[n]&&ix[MOVE[n]]!==undefined)si.setComponent(i,j,ix[MOVE[n]]);}si.needsUpdate=true;});
  /* each bone's parent turn and its own turn at rest, so a turn given in the rabbit's frame can be applied in the bone's frame */
  M.PR={};M.rest={};const q=new T.Quaternion(),root=new T.Quaternion();M.scene.getWorldQuaternion(root).invert();
  RAB_BONES.forEach(n=>{const b=B[n];if(!b)return;b.parent.getWorldQuaternion(q);M.PR[n]=root.clone().multiply(q);M.rest[n]=b.quaternion.clone();});
  /* the body's own triangles around the chest and back, used to paint a sweater straight onto the fur */
  const TORSO={spine001:1,spine002:1,spine003:1,BreastC:1,bellyC:1,shoulderL:1,shoulderR:1};M.torso=[];
  M.scene.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,bs=o.skeleton.bones,n=g.attributes.position.count;
    const inT=new Uint8Array(n);for(let i=0;i<n;i++){let t=0;for(let j=0;j<4;j++)if(TORSO[bs[si.getComponent(i,j)].name])t+=sw.getComponent(i,j);inT[i]=t>.6?1:0;}
    const src=g.index?g.index.array:[...Array(n).keys()],idx=[];for(let i=0;i<src.length;i+=3)if(inT[src[i]]&&inT[src[i+1]]&&inT[src[i+2]])idx.push(src[i],src[i+1],src[i+2]);
    if(!idx.length)return;const tg=new T.BufferGeometry();for(const k in g.attributes)tg.setAttribute(k,g.attributes[k]);tg.setIndex(idx);M.torso.push({name:o.material.name,geo:tg});});
  M.idle=M.clips.find(c=>/idle/i.test(c.name));M.walk=M.clips.find(c=>/walk/i.test(c.name));
}
const furMats={};
function furMat(base,hex){const k=base.name+hex;if(!furMats[k]){const m=base.clone();m.color.set(hex);m.roughness=.92;furMats[k]=m;}return furMats[k];}
/* a group on a bone that sits at point p (rabbit space, facing +x) with scale sc, whatever the bone's own axes are */
function boneMount(bone,top,p,sc){const g=new T.Group();bone.add(g);top.updateMatrixWorld(true);
  const want=new T.Matrix4().compose(p,new T.Quaternion(),new T.Vector3(sc,sc,sc));
  const m=new T.Matrix4().copy(bone.matrixWorld).invert().multiply(top.matrixWorld).multiply(want);m.decompose(g.position,g.quaternion,g.scale);return g;}
/* a sweater: the model's own chest and back triangles drawn again in the sweater colour, just over the fur */
function paintTorso(rig,hex){const m=mat(hex,{flatShading:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});
  return rig.M.torso.map(t=>{const src=rig.skin[t.name];if(!src)return null;const sm=new T.SkinnedMesh(t.geo,m);sm.position.copy(src.position);sm.quaternion.copy(src.quaternion);sm.scale.copy(src.scale);
    src.parent.add(sm);sm.bind(src.skeleton,src.bindMatrix);sm.frustumCulled=false;sm.castShadow=true;return sm;}).filter(Boolean);}
/* kits: a bigger head with ears a little shorter, like the code-made kits */
function kitHead(B){B.neck001.scale.setScalar(1.32);B.hearL.scale.setScalar(.8);B.hearR.scale.setScalar(.8);}
function makeRabbitGLB(fur,o){
  const f=FURS[fur]||FURS.agouti,kid=!!o.kid,M=MODELS.rabbit;
  const root=new T.Group(),inner=new T.Group();root.add(inner);
  const mdl=SKU.clone(M.scene),hold=new T.Group();hold.rotation.y=Math.PI/2;hold.scale.setScalar(RAB_K);hold.position.y=RAB_Y*RAB_K;hold.add(mdl);inner.add(hold);
  const B={},skin={};mdl.traverse(x=>{if(x.isBone)B[x.name]=x;if(x.isSkinnedMesh)skin[x.material.name]=x;if(x.isMesh){x.frustumCulled=false;x.castShadow=true;x.receiveShadow=true;
    if(x.material.name==='Fur')x.material=furMat(x.material,f.base);else if(x.material.name==='Fur_white')x.material=furMat(x.material,f.tux||f.dark?f.belly:hexMix(f.belly,f.base,.25));}});
  const mixer=new T.AnimationMixer(mdl),idle=M.idle&&mixer.clipAction(M.idle),walk=M.walk&&mixer.clipAction(M.walk);
  if(idle){idle.play();idle.time=Math.random()*M.idle.duration;}if(walk){walk.play();walk.setEffectiveWeight(0);}
  /* clothes and coat patches ride on bones: head things on the head, the dress and sweater on the back */
  root.updateMatrixWorld(true);
  const hp=new T.Vector3();B.head.getWorldPosition(hp);inner.worldToLocal(hp);hp.x+=.03;hp.y-=.03;
  const bp=new T.Vector3();B.spine002.getWorldPosition(bp);inner.worldToLocal(bp);
  const wearHead=boneMount(B.head,inner,hp,.8),wearBody=boneMount(B.spine002,inner,new T.Vector3(bp.x,bp.y-.06,0),.78),wearIn=new T.Group();wearIn.position.set(bp.x+.02,.02,0);wearIn.scale.setScalar(.58);inner.add(wearIn);
  const coat=boneMount(B.spine002,inner,new T.Vector3(bp.x,bp.y-.06,0),.78);
  if(f.patches){coat.add(ell(f.patches,.14,.07,.12,-.06,.03,.1));coat.add(ell(f.patches,.11,.06,.1,.08,.05,-.1));coat.add(ell(f.patches,.09,.06,.08,-.18,-.01,-.12));}
  if(f.tux){coat.add(ell(f.belly,.09,.215,.215,.13,-.05,0));}
  if(kid)kitHead(B);
  root.userData.rig={glb:true,inner,hold,mdl,mixer,idle,walk,B,M,skin,kid,lop:!!f.lop,wearIn,wearBody,wearHead,cur:null,twAt:performance.now()+3000,wag:0};
  return root;
}
let _rq=null,_rq2=null,_re=null;
/* turn a bone by a pitch (front up), yaw and roll given in the rabbit's own frame */
function boneTurn(rig,n,pitch,yaw,roll){const b=rig.B[n],P=rig.M.PR[n];if(!b||!P||(!pitch&&!yaw&&!roll))return;if(!_rq){_rq=new T.Quaternion();_rq2=new T.Quaternion();_re=new T.Euler();}
  _re.set(-(pitch||0),yaw||0,roll||0);_rq.setFromEuler(_re);_rq2.copy(P).invert().multiply(_rq).multiply(P);b.quaternion.premultiply(_rq2);}
function poseGLB(rig,pose,now,dt,o){
  const c=rig.cur,M=rig.M,moving=pose==='hop';
  RAB_BONES.forEach(n=>{if(rig.B[n]&&M.rest[n])rig.B[n].quaternion.copy(M.rest[n]);});
  if(rig.walk){const w=rig.walk.getEffectiveWeight(),tw=moving?1:0,nw=w+(tw-w)*Math.min(1,dt*8);rig.walk.setEffectiveWeight(nw);rig.walk.timeScale=1.5;if(rig.idle)rig.idle.setEffectiveWeight(1-nw);}
  rig.mixer.update(dt);
  const still=moving?0:1,body=c[2]*still;
  /* the body tips up from the hips (sit up, stand) or down (dig); the back legs stay planted */
  boneTurn(rig,'spine',body*.9);boneTurn(rig,'pelvisL',-body*.9);boneTurn(rig,'pelvisR',-body*.9);
  /* head: keep it level when she sits up, then add the pose's own nod */
  let nod=c[8]-body*.6;if(pose==='groom')nod+=Math.sin(now/90)*.12;boneTurn(rig,'neck',nod*.7);boneTurn(rig,'head',nod*.4);
  /* back legs swing back for a long hop or a dig */
  const leg=(c[11]+.12)*1.8*still;boneTurn(rig,'thighL',-leg);boneTurn(rig,'thighR',-leg);
  /* front paws lift for standing and washing, scrabble for digging */
  let arm=((c[14]-.045)*2+(c[13]-.2)*1.2)*still,dig=pose==='dig'?Math.sin(now/55)*.45:0,wash=pose==='groom'?Math.abs(Math.sin(now/90))*.5:0;
  const st=Math.max(0,Math.min(1,body/1.1));arm=arm*(1-st)+.35*st;const fa=wash+1.8*st;
  boneTurn(rig,'upper_armL',arm+dig);boneTurn(rig,'upper_armR',arm-dig);boneTurn(rig,'forearmL',fa);boneTurn(rig,'forearmR',fa);
  /* ears: upright ears tilt back with mood or speed and twitch now and then; lop ears hang at the sides */
  const tw=now<rig.twEnd?Math.sin((rig.twEnd-now)/40)*.25:0;
  if(now>rig.twAt){rig.twEnd=now+500;rig.twAt=now+3000+Math.random()*5000;rig.twSide=Math.random()<.5?0:1;}
  if(rig.lop){boneTurn(rig,'hearL',.25,0,-1.75);boneTurn(rig,'hearR',.25,0,1.75);boneTurn(rig,'hear001L',.2,0,-.3);boneTurn(rig,'hear001R',.2,0,.3);}
  else{const back=c[9]*.8+(rig.kid?.1:0);boneTurn(rig,'hearL',back+(rig.twSide===0?tw:0),0,-.12);boneTurn(rig,'hearR',back+(rig.twSide===1?tw:0),0,.12);}
  /* a happy tail flick */
  if(now%2600<300)boneTurn(rig,'tail001',Math.sin(now/30)*.3);
  if(rig.kid)kitHead(rig.B);
  /* lie low for sleep and flop; the flop rolls her onto her side */
  rig.hold.position.y=RAB_Y*RAB_K+Math.min(0,c[1]-.3)*.5+c[15]*.17;
  rig.inner.rotation.x=c[15];
  const sx=Math.sqrt(c[3]),sy=Math.sqrt(c[4]),sz=c[5]>1?Math.sqrt(c[5]):1;rig.hold.scale.set(RAB_K*sz,RAB_K*sy,RAB_K*sx);
}
