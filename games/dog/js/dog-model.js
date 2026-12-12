'use strict';
/* The PolyOne dog model, the room props, and toys and the ball in 3D. */
/* ---------- the dog model: "Cartoon Dog" by PolyOne Studio (CC-BY 4.0), each coat painted in code ----------
   Loads assets/models/dog.glb: the dog from PolyOne's "Free Pack - Cartoon Dog, Cat", bone names without "Dog_".
   It has no animations, so every pose, walk and trick below is coded on its bones.
   Until it loads, or if it fails, the shape-built dog above is used. */
const DOGM={st:'',g:null,img:null,enc:null,eyes:[],spots:[],tex:{},c:null};
const DOGK=.0085;/* model units to room units */
function loadDogModel(){
  if(DOGM.st||!G3.on||!THREE.GLTFLoader||!THREE.SkeletonUtils)return;DOGM.st='loading';
  try{new THREE.GLTFLoader().load('assets/models/dog.glb',g=>{try{prepDogModel(g);DOGM.st='ok';}catch(e){DOGM.st='failed';}},undefined,()=>{DOGM.st='failed';});}catch(e){DOGM.st='failed';}
}
/* room props from model files (Kenney kits, a Quaternius bone); the coded shapes stay when a file is missing */
const PROPS={lamp:'room/lampRoundFloor',wardrobe:'room/bookcaseClosedDoors',crate:'room/cardboardBoxOpen',plant:'room/pottedPlant',bowl:'food/bowl',can:'food/can',carton:'food/carton',bag:'food/bag',jar:'food/honey',parcel:'holiday/present-a-cube',bone:'bone'},PROPM={};let propsSt='';
function loadProps(){
  if(propsSt||!G3.on||!THREE.GLTFLoader)return;propsSt='loading';let left=Object.keys(PROPS).length;
  const done=()=>{if(--left)return;propsSt='ok';if(Object.keys(PROPM).length&&state)build3D(state);};
  for(const k in PROPS)try{new THREE.GLTFLoader().load('assets/models/'+PROPS[k]+'.glb',g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});PROPM[k]=g.scene;done();},undefined,done);}catch(e){done();}
}
/* a copy of a prop, its largest side (or its height) scaled to h and its base on the floor; null when the file did not load */
function prop(k,h,byH){
  const s=PROPM[k];if(!s)return null;const bb=new THREE.Box3().setFromObject(s),z=bb.getSize(new THREE.Vector3()),f=h/(byH?z.y:Math.max(z.x,z.y,z.z)),c=s.clone(true),g=grp();
  c.scale.setScalar(f);c.position.set(-(bb.min.x+bb.max.x)/2*f,-bb.min.y*f,-(bb.min.z+bb.max.z)/2*f);g.add(c);return g;
}
/* find the eyes in the texture, places for spots, the nose, and the body's middle */
function prepDogModel(g){
  let sk=null;g.scene.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o;});
  g.scene.updateMatrixWorld(true);
  const map=sk.material.map,img=map.image,N=img.width,cv=document.createElement('canvas');cv.width=cv.height=N;const cx=cv.getContext('2d');cx.drawImage(img,0,0);const px=cx.getImageData(0,0,N,N).data;
  /* the eyes: the centres of their white sparkles */
  const E=[[0,0,0],[0,0,0]];
  for(let i=0;i<N*N;i++)if(px[i*4]>230&&px[i*4+1]>230&&px[i*4+2]>225){const s=(i%N)<N/2?0:1;E[s][0]+=i%N;E[s][1]+=(i/N|0);E[s][2]++;}
  DOGM.eyes=E.filter(e=>e[2]).map(e=>[e[0]/e[2],e[1]/e[2]]);
  /* spots go on the back and sides (texture places of body vertices); the nose is the head's most forward point (the head follows the Neck bone) */
  const geo=sk.geometry,uv=geo.attributes.uv,nor=geo.attributes.normal,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,n=uv.count,bones=sk.skeleton.bones,v=new THREE.Vector3(),spots=[];
  let nose=null;
  for(let i=0;i<n;i++){
    let bi=0,bw=-1;for(let j=0;j<4;j++){const w=sw.array[i*4+j];if(w>bw){bw=w;bi=si.array[i*4+j];}}
    const bn=bones[bi].name;
    if(/^(Spine|Root)/.test(bn)&&nor.getY(i)>-.2)spots.push([uv.getX(i)*N,uv.getY(i)*N,nor.getY(i)]);
    if(bn==='Neck'){sk.boneTransform(i,v);v.applyMatrix4(sk.matrixWorld);if(!nose||v.z>nose.z)nose=v.clone();}
  }
  const pick=[];for(let i=0;i<9&&spots.length;i++)pick.push(spots[Math.floor((i*.618034%1)*spots.length)]);
  DOGM.spots=pick;
  const P=k=>{const b=g.scene.getObjectByName(k);return b.getWorldPosition(new THREE.Vector3());};
  const hip=P('LeftUpLeg'),sh=P('LeftArm'),root=P('Root');
  DOGM.c={x:root.x,z:(hip.z+sh.z)/2,head:P('Head'),neck:P('Neck'),spine:P('Spine1'),nose:nose,hip:hip};
  DOGM.g=g;DOGM.img=img;DOGM.enc=map.encoding;
}
function hexRGB(h){const n=parseInt(h.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];}
/* the dog's texture repainted in a coat: orange becomes the coat, cream the belly colour, brown the ear colour.
   The eyes, nose, mouth and pink cheeks keep their colours. closed: sleepy closed eyes. */
function coatTex(fk,closed){
  const key=fk+(closed?'|z':'');if(DOGM.tex[key])return DOGM.tex[key];
  const f=FURS[fk]||FURS.golden,img=DOGM.img,N=img.width,cv=document.createElement('canvas');cv.width=cv.height=N;const cx=cv.getContext('2d');cx.drawImage(img,0,0);
  const id=cx.getImageData(0,0,N,N),p=id.data,ER=N*.045,eyes=DOGM.eyes;
  const base=hexRGB(f.base),belly=hexRGB(f.belly),dark=f.patches?hexRGB(f.patches[0]):base.map(c=>c*.5),Ld=.3,Lo=.72,Lc=.88;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const k=(y*N+x)*4,r=p[k],g=p[k+1],b=p[k+2];
    let eye=false;for(let i=0;i<eyes.length;i++){const dx=x-eyes[i][0],dy=y-eyes[i][1];if(dx*dx+dy*dy<ER*ER)eye=true;}
    const L=(r*.3+g*.59+b*.11)/255;
    if(eye||L<.2||(r-g>70&&g-b<40&&L>.5))continue;
    let a,c,t;if(L<Lo){a=dark;c=base;t=Math.max(0,(L-Ld)/(Lo-Ld));}else{a=base;c=belly;t=Math.min(1,(L-Lo)/(Lc-Lo));}
    p[k]=a[0]+(c[0]-a[0])*t;p[k+1]=a[1]+(c[1]-a[1])*t;p[k+2]=a[2]+(c[2]-a[2])*t;
  }
  cx.putImageData(id,0,0);
  /* spots for spotted, merle and beagle coats; streaks for brindle */
  if(f.patches||f.stripe)DOGM.spots.forEach((s,i)=>{
    if(f.patches){const big=fk==='beagle'?(s[2]>.5?.09:0):.035+.02*(i%3);if(!big)return;const rg=cx.createRadialGradient(s[0],s[1],0,s[0],s[1],N*big);rg.addColorStop(0,f.patches[0]);rg.addColorStop(.75,f.patches[0]);rg.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=rg;cx.beginPath();cx.arc(s[0],s[1],N*big,0,7);cx.fill();}
    else{cx.save();cx.globalAlpha=.55;cx.strokeStyle=f.stripe;cx.lineWidth=N*.012;cx.lineCap='round';cx.translate(s[0],s[1]);cx.rotate(.3+i*.2);[-1,0,1].forEach(o=>{cx.beginPath();cx.moveTo(o*N*.03,-N*.04);cx.lineTo(o*N*.03+N*.008,N*.04);cx.stroke();});cx.restore();}
  });
  if(closed){cx.strokeStyle='#2a1a10';cx.lineWidth=N*.008;cx.lineCap='round';
    cx.fillStyle='rgb('+base.map((c,i)=>Math.round(c*.65+belly[i]*.35))+')';
    eyes.forEach(e=>{cx.beginPath();cx.arc(e[0],e[1],ER*1.05,0,7);cx.fill();cx.beginPath();cx.arc(e[0],e[1]-ER*.5,ER*.75,.25*Math.PI,.75*Math.PI);cx.stroke();});}
  const tx=new THREE.CanvasTexture(cv);tx.flipY=false;if(DOGM.enc)tx.encoding=DOGM.enc;
  return DOGM.tex[key]=tx;
}
function makeDogGLB(fk,look,preg){
  const f=FURS[fk]||FURS.golden,l=look||LOOK0,wc=WCOLORS[l.wearColor]||'#5b8def',c=DOGM.c;
  const root=grp(),tilt=grp(),body=grp();root.add(tilt);tilt.add(body);
  /* the model faces +z with her left at +x; turn it to face the room's +x and centre it */
  const m=THREE.SkeletonUtils.clone(DOGM.g.scene);m.scale.setScalar(DOGK);m.rotation.y=Math.PI/2;m.position.set(-c.z*DOGK,0,c.x*DOGK);body.add(m);
  const B={};let sk=null;m.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh&&!sk)sk=o;});
  const mat=new THREE.MeshStandardMaterial({map:coatTex(fk),skinning:true,roughness:.9,metalness:0});
  sk.material=mat;sk.castShadow=true;sk.receiveShadow=true;sk.frustumCulled=false;
  const rest={};for(const k in B)rest[k]={q:B[k].quaternion.clone(),p:B[k].position.clone(),s:B[k].scale.clone()};
  m.updateMatrixWorld(true);
  /* frames that follow a bone, in room units: x forward, y up (placed at model point p) */
  const anchor=(bone,p,k)=>{const a=grp();a.position.copy(p);a.rotation.y=-Math.PI/2;a.scale.setScalar((k||1)/DOGK);m.add(a);a.updateMatrixWorld(true);B[bone].attach(a);return a;};
  const hd=anchor('Head',new THREE.Vector3(c.x,c.head.y-5,c.head.z-2),1),bd=anchor('Spine1',new THREE.Vector3(c.x,c.spine.y,c.spine.z),1);
  const nk=anchor('Neck',new THREE.Vector3(c.x,c.neck.y+3,c.neck.z+12),1.1);
  headWear(hd,l,wc,nk);
  nk.children.forEach(o=>{if(o.geometry&&o.geometry.type==='ConeGeometry'){o.position.set(.1,-.17,0);o.scale.setScalar(.8);}});/* the bandana sits higher on this chest */
  if(preg){const bl=sph(.16,f.belly);bl.scale.set(1.5,.7,1.05);bl.position.set(-.04,-.1,0);bd.add(bl);}
  if(l.wear==='sweater'||l.wear==='dress'){const sw=sph(.5,wc);sw.scale.set(.5,.33,.36);sw.position.set(.03,.02,0);bd.add(sw);
    for(let i=0;i<3;i++){const t=mesh(new THREE.TorusGeometry(.17,.014,6,24),shade(wc,.8));t.rotation.y=Math.PI/2;t.position.set(-.08+i*.08,.02,0);t.scale.set(1,1,1.08);bd.add(t);}
    if(l.wear==='dress'){const sk2=mesh(new THREE.CylinderGeometry(.17,.24,.18,24,1,true),shade(wc,.85));sk2.material.side=THREE.DoubleSide;sk2.rotation.z=Math.PI/2;sk2.position.set(-.18,-.01,0);bd.add(sk2);
      [[.08,.18,.08],[.08,.18,-.08],[-.02,.19,0]].forEach(p=>bd.add(at(sph(.022,'#f4efe6'),p[0],p[1],p[2])));}}
  coatWear3D(bd,l,wc,.03,.02,.25,.165,.18);
  /* a little pink tongue for panting, just under the nose */
  const tongue=sph(.5,'#e58a98');tongue.scale.set(9,3,7);tongue.position.set(c.nose.x,c.nose.y-10,c.nose.z-4);m.add(tongue);tongue.updateMatrixWorld(true);B.Head.attach(tongue);tongue.visible=false;
  root.traverse(o=>{if(o.isMesh&&o!==sk)o.castShadow=true;});
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.45,24),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.22}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.008;shadow.scale.set(1.05,.62,1);root.add(shadow);
  return {glb:true,fk:fk,root:root,tilt:tilt,body:body,model:m,B:B,rest:rest,mat:mat,head:hd,tongue:tongue,shadow:shadow,ex:{}};
}
/* turn a bone around an axis given in the model's own frame (x: her left, y: up, z: forward) */
const _bq=new THREE.Quaternion(),_bq2=new THREE.Quaternion(),_bq3=new THREE.Quaternion(),_bv=new THREE.Vector3();
function rotB(d,name,ax,ay,az,ang){const b=d.B[name];if(!b||!ang)return;
  d.model.getWorldQuaternion(_bq);b.parent.getWorldQuaternion(_bq2);
  _bv.set(ax,ay,az).applyQuaternion(_bq).applyQuaternion(_bq2.invert()).normalize();
  b.quaternion.premultiply(_bq3.setFromAxisAngle(_bv,ang));b.updateMatrixWorld(true);}
/* tip the whole body nose-up (a>0) around a point (px,py) in room units */
function pivotBody(d,px,py,a,drop){const c=Math.cos(a),s=Math.sin(a);d.body.rotation.z=a;d.body.position.set(px-(px*c-py*s),py-(px*s+py*c)-(drop||0),0);}
const LEGS={Front:['LeftArm','RightArm'],Back:['LeftUpLeg','RightUpLeg']},SHIN={LeftArm:'LeftForeArm',RightArm:'RightForeArm',LeftUpLeg:'LeftLeg',RightUpLeg:'RightLeg'};
/* swing both front or both back legs (a>0 swings the feet back); bend: the lower leg too */
function legX(d,which,ang,stretch,bend){LEGS[which].forEach(n=>{rotB(d,n,1,0,0,ang);if(bend)rotB(d,SHIN[n],1,0,0,bend);if(stretch)d.B[n].scale.y*=stretch;});}
function tailR(d,ax,ay,az,ang){['Tail','Tail1','Tail2','Tail3'].forEach((n,i)=>rotB(d,n,ax,ay,az,ang*[.4,.25,.2,.15][i]));}
function earsR(d,ang,out){['LeftEar','RightEar'].forEach((n,i)=>{rotB(d,n,1,0,0,ang);if(out)rotB(d,n,0,0,1,(i?-1:1)*out);});}
function hipX(){return (DOGM.c.hip.z-DOGM.c.z)*DOGK;}
function poseGLB(d,pose,leg,t,mood,trick,p){
  const x=d.ex||{},dt=d.lt===undefined?0:Math.min(.1,Math.max(0,t-d.lt));d.lt=t;
  const rate=d.lleg===undefined||!dt?d.lrate||0:(leg-d.lleg)/dt;d.lleg=leg;d.lrate=rate;
  for(const k in d.B){const b=d.B[k],r=d.rest[k];b.quaternion.copy(r.q);b.position.copy(r.p);b.scale.copy(r.s);}
  d.body.rotation.set(0,0,0);d.body.position.set(0,0,0);d.tilt.rotation.set(0,0,0);d.tilt.position.set(0,0,0);
  d.model.updateMatrixWorld(true);
  if(x.headK&&x.headK!==1)d.B.Neck.scale.multiplyScalar(x.headK);
  const e=Math.min(1,Math.max(0,p||0)),wave=Math.sin(e*Math.PI),hx=hipX(),hy=DOGM.c.hip.y*DOGK;
  const own=trick==='roll'||trick==='dead'||trick==='beg'||trick==='bow';
  let lids=pose==='sleep'||mood==='sleep',tongue=mood==='happy'&&pose!=='sleep',wag=mood==='happy'?.9:.4,wagF=mood==='happy'?16:9,tailDown=0;
  const sit=a=>{pivotBody(d,hx,hy,a,.13);legX(d,'Back',-(Math.PI/2-a)*.95,0,Math.PI/2*.9);legX(d,'Front',a,.92);rotB(d,'Neck',1,0,0,a*.8);};
  const lie=()=>{d.body.position.y=-.17;legX(d,'Front',-1.4,0,.2);legX(d,'Back',-1.3,0,1.2);};
  const gait=(run)=>{const ph=leg*Math.PI/2,s=Math.sin(ph),c=Math.cos(ph),A=run?.85:.55;
    if(run){legX(d,'Front',-s*A,0,Math.max(0,c)*.9);legX(d,'Back',s*A,0,-Math.max(0,-c)*.8);rotB(d,'Spine1',1,0,0,s*.12);d.body.position.y=Math.abs(c)*.04;}
    else{rotB(d,'LeftArm',1,0,0,s*A);rotB(d,'RightUpLeg',1,0,0,s*A*.9);rotB(d,'RightArm',1,0,0,-s*A);rotB(d,'LeftUpLeg',1,0,0,-s*A*.9);
      rotB(d,'LeftForeArm',1,0,0,Math.max(0,-c)*.7);rotB(d,'RightForeArm',1,0,0,Math.max(0,c)*.7);
      d.body.position.y=Math.abs(c)*.012;}
    rotB(d,'Neck',1,0,0,Math.sin(ph*2)*.05);earsR(d,Math.sin(ph*2)*.15);};
  if(trick==='spin')gait(true);
  else if(own){}
  else if(pose==='walk')gait(rate>19);
  else if((x.hop||0)>8){legX(d,'Front',-.9,0,.6);legX(d,'Back',.9,0,-.3);earsR(d,-.35);tailDown=-.4;}
  else if(x.eat&&!trick){pivotBody(d,hx,hy,-.2,0);legX(d,'Front',.2,1.06);rotB(d,'Neck',1,0,0,.8+Math.sin(t*12)*.08);}
  else if(pose==='lie'||pose==='sleep'){lie();tailDown=.4;if(pose==='sleep'){rotB(d,'Neck',1,0,0,.4);rotB(d,'Neck',0,0,1,.15);d.body.position.y=-.18;tailR(d,0,1,0,2.2);wag=0;}}
  else{sit(.45);rotB(d,'Neck',0,0,1,Math.sin(t*.9)*.08);}
  if(mood==='sad'||mood==='sick'){rotB(d,'Neck',1,0,0,.25);earsR(d,.3,-.3);tailDown=Math.max(tailDown,1.1);wag=.15;}
  switch(trick){
    case 'roll':lie();d.tilt.position.y=.2*wave;d.tilt.rotation.x=Math.PI*2*e;tongue=true;break;
    case 'dead':{const k=Math.min(1,wave*1.6);lie();d.tilt.rotation.x=Math.PI/2*k;d.tilt.position.y=.13*Math.sin(Math.PI/2*k);legX(d,'Front',.6*k);legX(d,'Back',-.5*k);lids=k>.5;tongue=k>.5;wag=0;break;}
    case 'paw':rotB(d,'RightArm',1,0,0,-1.35+Math.sin(t*9)*.25);rotB(d,'RightForeArm',1,0,0,.3);rotB(d,'Neck',0,0,1,.25);tongue=true;break;
    case 'beg':{const a=1.05;pivotBody(d,hx,hy,a,.12);legX(d,'Back',-(Math.PI/2-a),0,Math.PI/2*.9);legX(d,'Front',-.6+Math.sin(t*8)*.15,0,1.4);rotB(d,'Neck',1,0,0,a*.8);tongue=true;break;}
    case 'bow':{const a=-.42;pivotBody(d,hx,hy,a,0);legX(d,'Front',-(Math.PI/2+a)*.9,0,.2);legX(d,'Back',-a);rotB(d,'Neck',1,0,0,a-.2);wag=1.1;wagF=20;tongue=true;break;}
    case 'speak':rotB(d,'Neck',1,0,0,-.15-.25*Math.abs(Math.sin(t*9)));tongue=true;break;
    case 'stay':wag=0;break;
    case 'shiver':d.tilt.rotation.x=Math.sin(t*60)*.05;earsR(d,.2,-.3);tailDown=1.3;wag=0;break;
  }
  if(tailDown)tailR(d,1,0,0,-tailDown*2);
  if(wag)tailR(d,0,1,0,Math.sin(t*wagF)*wag*2);
  const map=coatTex(d.fk,lids&&!x.noLids);if(d.mat.map!==map){d.mat.map=map;d.mat.needsUpdate=true;}
  d.tongue.visible=tongue&&!lids;
}
function headingFromDir(dir){return dir>0?-2.356:.785;}
function angLerp(a,b,k){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*k;}

/* ---------- toys and the ball in 3D ---------- */
function propModel(k){
  const g=grp();
  switch(k){
    case 'rope':{const t=mesh(new THREE.TorusGeometry(.12,.035,8,20),'#d9b8a0');t.rotation.x=Math.PI/2;add(g,t,at(sph(.05,'#d9534f'),.13,0,0),at(sph(.05,'#5b8def'),-.13,0,0));break;}
    case 'teddy':add(g,at(sph(.11,'#a0643c'),0,.1,0),at(sph(.08,'#a0643c'),0,.24,0),at(sph(.03,'#a0643c'),.04,.31,.05),at(sph(.03,'#a0643c'),.04,.31,-.05),at(sph(.035,'#e8c9a0'),.07,.22,0));break;
    case 'fish':{const b=sph(.1,'#7fb0e6');b.scale.set(1.6,.8,.6);const tl=mesh(new THREE.ConeGeometry(.08,.12,8),'#5b8def');tl.rotation.z=Math.PI/2;tl.position.x=-.2;add(g,b,tl);g.position.y=.06;break;}
    case 'giraffe':add(g,at(sph(.08,'#f3b354'),0,.08,0),at(cyl(.025,.03,.22,'#f3b354',8),.04,.22,0),at(sph(.045,'#f3b354'),.07,.34,0),at(sph(.02,'#a0643c'),.02,.1,.07));break;
    case 'frisbee':add(g,at(cyl(.17,.15,.03,'#ec8f9f',24),0,.02,0));break;
    case 'duck':add(g,at(sph(.09,'#ffd54a'),0,.09,0),at(sph(.055,'#ffd54a'),.06,.18,0),at(box(.06,.02,.04,'#ef8a3c'),.12,.17,0));break;
    case 'bubbles':add(g,at(box(.22,.16,.16,'#9b6cd1'),0,.08,0),at(cyl(.03,.03,.1,'#f4efe6',8),0,.2,0));break;
    case 'puzzle':add(g,at(box(.34,.05,.34,'#5fae6e'),0,.025,0),at(cyl(.05,.05,.03,'#f3b354',12),.08,.06,.08),at(cyl(.05,.05,.03,'#d9534f',12),-.08,.06,-.08));break;
    case 'bottle':add(g,at(cyl(.05,.055,.2,'#f4efe6',12),0,.1,0),at(cyl(.02,.03,.06,'#ec8f9f',8),0,.23,0));break;
    case 'treat':{const c=cyl(.02,.02,.1,'#c98b4e',8);c.rotation.x=Math.PI/2;add(g,c,at(sph(.03,'#c98b4e'),0,0,.05),at(sph(.03,'#c98b4e'),0,0,-.05));g.position.y=.03;break;}
    default:add(g,at(sph(.08,'#f3b354'),0,.08,0));
  }
  const w=grp();w.add(g);return w;
}

