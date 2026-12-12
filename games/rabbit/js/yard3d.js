'use strict';
/* The 3D yard: layout, building, starting the view, each frame, taps, tags and needs. */
/* ---------- the yard layout: every piece has a place (centre u,v and a quarter-turn rotation) that the player can change ---------- */
const FURN={
  bed:{name:'Hutch',w:3,d:2,cu:2.5,cv:2},
  shed:{name:'Feed shed',w:2.6,d:2.2,cu:9.3,cv:1.7},
  litter:{name:'Privy',w:1.4,d:1.4,cu:1.2,cv:6.7},
  patch:{name:'Carrot patch',w:2.4,d:3,cu:10.2,cv:7.5},
  post:{name:'Willow tunnel',w:1.6,d:.7,cu:5.6,cv:4.4,need:s=>!!s.post},
  nest:{name:'Nest',w:1.4,d:.9,cu:4.4,cv:8.6,need:s=>!!(s.litter||s.pregnant)},
  food:{name:'Hay bowl',w:.8,d:.8,cu:7,cv:9.2},
  water:{name:'Water bowl',w:.8,d:.8,cu:8.3,cv:10.1},
  hen:{name:'Hen',w:.6,d:.6,cu:11.3,cv:4.2},
  castle:{name:'Cardboard castle',w:1.1,d:1.1,cu:1.45,cv:4.35,need:s=>!!(s.toys&&s.toys.castle)},
  teddy:{name:'Teddy bear',w:.6,d:.6,cu:4.6,cv:6,need:s=>!!(s.toys&&s.toys.teddy)},
  fish:{name:'Felt fish',w:.6,d:.5,cu:7.8,cv:4.2,need:s=>!!(s.toys&&s.toys.fish)},
  giraffe:{name:'Plush giraffe',w:.6,d:.5,cu:2.6,cv:10,need:s=>!!(s.toys&&s.toys.giraffe)},
  carrot:{name:'Giant carrot plush',w:.8,d:.4,cu:10.4,cv:10.4,need:s=>!!(s.toys&&s.toys.carrot)},
  jingle:{name:'Jingle ball',w:.4,d:.4,cu:4,cv:11,need:s=>!!(s.toys&&s.toys.jingle)},
  wardrobe:{name:'Wardrobe',w:1,d:.6,cu:7.2,cv:.7,station:1},
  phone:{name:'Farm phone',w:.7,d:.5,cu:11.3,cv:.8,station:1},
  string:{name:'Ball on a string',w:.8,d:.6,cu:3.2,cv:5.5,station:1},
  clover:{name:'Clover patch',w:1.4,d:1,cu:6.4,cv:11.2,station:1}
};
const FURN_KEYS=Object.keys(FURN);
function place(k){const d=FURN[k],l=state&&state.layout&&state.layout[k];return {cu:l?l.cu:d.cu,cv:l?l.cv:d.cv,rot:l?(l.rot||0)%4:0};}
function foot(k){const d=FURN[k],p=place(k),odd=p.rot%2===1,w=odd?d.d:d.w,dd=odd?d.w:d.d;return {u:p.cu-w/2,v:p.cv-dd/2,w:w,d:dd,cu:p.cu,cv:p.cv,rot:p.rot};}
/* a point given relative to a piece's corner (before rotation), turned with the piece; returns old yard coords */
function relP(k,du,dv){const d=FURN[k],p=place(k);let x=du-d.w/2,z=dv-d.d/2;for(let i=0;i<p.rot;i++){const t=x;x=-z;z=t;}const q=P(p.cu+x,p.cv+z);return {x:q[0],y:q[1]};}
/* push the layout into the old drawing and walking constants, so rabbits use the new places */
function applyLayout(){
  const hb=foot('bed');Object.assign(HUTCH,{u:hb.u,v:hb.v,w:hb.w,d:hb.d});
  const sh=foot('shed');Object.assign(SHED,{u:sh.u,v:sh.v,w:sh.w,d:sh.d});
  const pv=foot('litter');Object.assign(PRIVY,{u:pv.u,v:pv.v,w:pv.w,d:pv.d});
  const pa=foot('patch');Object.assign(PATCH,{u:pa.u,v:pa.v,w:pa.w,d:pa.d});
  const ca=foot('castle');Object.assign(CASTLE,{u:ca.u,v:ca.v,w:ca.w,d:ca.d});
  const C=k=>{const p=place(k);return PP(p.cu,p.cv);};
  Object.assign(SPOTS,{bed:relP('bed',1.5,1),shed:C('shed'),litter:C('litter'),patch:C('patch'),post:C('post'),hen:C('hen'),nest:C('nest'),food:C('food'),water:C('water')});
  ['teddy','fish','giraffe','carrot','jingle','castle'].forEach(k=>{const p=place(k);TOYS[k].at=[p.cu,p.cv];});
  Object.assign(RSPOT,{eat:{x:SPOTS.food.x+44,y:SPOTS.food.y+6,dir:1},drink:{x:SPOTS.water.x+44,y:SPOTS.water.y+6,dir:1},litter:Object.assign(relP('litter',2,.7),{dir:1}),nest:{x:SPOTS.nest.x+70,y:SPOTS.nest.y+6,dir:1},
    patch:Object.assign(relP('patch',-.4,1.6),{dir:-1}),shed:relP('shed',1.3,3),ramp:relP('bed',4.3,1),hutchDoor:relP('bed',3.15,1),nap:relP('bed',4.4,1.8),privyOut:relP('litter',2.7,1.3),bedLow:relP('bed',1.6,1.1)});
  BLOCKS.length=0;[hb,sh,pv,pa].forEach(f=>BLOCKS.push([f.u,f.v,f.w,f.d]));
}
/* ---------- building the 3D yard ---------- */
const WOOD='#a87a48',DWOOD='#7a5636',CREAM='#f6eedc',ROOF='#7d2f28',RED='#b8473a';
function treeMesh(h,apples){const g=new T.Group();g.add(cyl('#6b5236',.09,.13,h*.45,0,h*.22,0,8));
  const c=['#4f8a4a','#5f9a58','#3f7a40','#6aa052'][Math.floor(h*10)%4];g.add(ell(c,h*.3,h*.27,h*.3,0,h*.62,0));g.add(ell(shade(c,1.08),h*.22,h*.2,h*.22,-h*.15,h*.5,h*.1));g.add(ell(shade(c,.92),h*.2,h*.2,h*.2,h*.14,h*.55,-h*.1));
  if(apples)[[.2,.6,.22],[-.18,.7,.16],[.05,.52,-.27],[.25,.75,-.05]].forEach(p=>g.add(ell('#d9453a',.05,.05,.05,p[0]*h,p[1]*h,p[2]*h)));return g;}
function fenceRun(g,x0,z0,x1,z1){const len=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(len)),ang=Math.atan2(-(z1-z0),x1-x0);
  /* the wooden fence model, stretched a little so whole pieces fill each side */
  if(MODELS.fence){const M=MODELS.fence,w=M.box.max.x-M.box.min.x,k=Math.max(1,Math.round(len/3.3));for(let i=0;i<k;i++){const t=(i+.5)/k,m=modelOr('fence',null,{size:.68});
    m.children[0].scale.x=(len/k)/w;m.position.set(x0+(x1-x0)*t,0,z0+(z1-z0)*t);m.rotation.y=ang;g.add(m);}return;}
  for(let i=0;i<=n;i++){const t=i/n;g.add(bx(CREAM,.11,.62,.11,x0+(x1-x0)*t,.31,z0+(z1-z0)*t));}
  [.24,.48].forEach(y=>{const r=bx(CREAM,len,.06,.05,(x0+x1)/2,y,(z0+z1)/2);r.rotation.y=ang;g.add(r);});}
function canvasLabel(text,w,h,bg,fg,font){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=font||('800 '+Math.round(h*.42)+'px Nunito Sans, system-ui, sans-serif');x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+2);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,roughness:.9});}
function buildGround(){
  const N=YARD,g=new T.Group();
  const S=24,c=document.createElement('canvas');c.width=c.height=N*S;const x=c.getContext('2d');
  for(let u=0;u<N;u++)for(let v=0;v<N;v++){x.fillStyle=(u+v)%2?'#a6d47a':'#9ecd72';x.fillRect(u*S,v*S,S,S);}
  const rg=x.createRadialGradient(6*S,5.6*S,10,6*S,5.6*S,2.8*S);rg.addColorStop(0,'rgba(226,201,149,.75)');rg.addColorStop(1,'rgba(216,189,134,0)');x.fillStyle=rg;x.fillRect(0,0,N*S,N*S);
  x.strokeStyle='rgba(216,189,134,.55)';x.lineWidth=S*.9;x.lineCap='round';x.beginPath();x.moveTo(5.6*S,0);x.quadraticCurveTo(5.7*S,2.5*S,6*S,4.4*S);x.stroke();
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const pl=mk3(new T.PlaneGeometry(N,N),new T.MeshStandardMaterial({map:tex,roughness:1}),false);pl.receiveShadow=true;pl.rotation.x=-Math.PI/2;pl.position.set(N/2,0,N/2);g.add(pl);
  const out=mk3(new T.PlaneGeometry(240,240),mat('#8fbf63',{roughness:1}),false);out.receiveShadow=true;out.rotation.x=-Math.PI/2;out.position.set(N/2,-.03,N/2);g.add(out);
  const lane=mk3(new T.PlaneGeometry(240,1.6),mat('#cdb27a',{roughness:1}),false);lane.receiveShadow=true;lane.rotation.x=-Math.PI/2;lane.position.set(N/2,-.02,-1.6);g.add(lane);
  /* tufts of grass and a few flowers */
  [[2,3],[6,1.2],[3.4,8],[7,7],[10.4,3],[11,11],[6.4,11.4],[1.2,11],[8.6,5.2],[3,5.6],[11.2,8.6],[9.6,11.6],[.8,2.6]].forEach((q,i)=>{if(q[0]>N||q[1]>N)return;const t=grp(cone('#5fa84f',.035,.16,0,.08,0,5),cone('#6fb85a',.03,.12,.05,.06,.03,5),cone('#5fa84f',.03,.13,-.04,.065,-.03,5));if(i%3===0)t.add(ell(['#f6c531','#ffffff','#ec8f9f'][i%3===0?(i/3)%3:0],.035,.035,.035,0,.18,0));t.position.set(q[0],0,q[1]);g.add(t);});
  /* the fence, with a gap for the gate on the lane side */
  fenceRun(g,0,0,5,0);fenceRun(g,6.2,0,N,0);fenceRun(g,0,0,0,N);fenceRun(g,0,N,N,N);fenceRun(g,N,0,N,N);
  /* outside the fence: the barn, the hayfield, the pond, the windmill, trees */
  const sh=N-12;
  if(MODELS.barn){const b=modelOr('barn',null,{ry:Math.PI/2,size:3.7,by:'z'});b.position.set(-3.3,0,5.2);g.add(b);}
  else{const b=new T.Group();b.add(bx(RED,2.4,1.7,3.6,0,.85,0));b.add(prism(ROOF,2.6,1.1,3.9,0,1.7,0));b.children[1].rotation.y=0;
    const r=prism('#6d2a24',3.9,1.1,2.6,0,1.7,0);b.remove(b.children[1]);r.rotation.y=Math.PI/2;b.add(r);
    b.add(bx('#7d2f28',.05,1.1,1.2,1.21,.55,.4));b.add(bx(CREAM,.06,.08,1.25,1.22,1.12,.4));b.position.set(-2.6,0,5.2);g.add(b);}
  {const f=mk3(new T.PlaneGeometry(7.5,4.1),mat('#e0c66a',{roughness:1}),false);f.rotation.x=-Math.PI/2;f.position.set(4.75,-.01,N+3.5);f.receiveShadow=true;g.add(f);
    for(let k=0;k<8;k++){const r=bx('#c9ab4a',7.4,.12,.12,4.75,.03,N+1.8+k*.5);g.add(r);}
    [[2,N+2.2],[3.4,N+3.1],[6,N+2.6],[7.5,N+4]].forEach((p,i)=>{const h=modelOr('hay',()=>cyl('#e6cf7a',.32,.32,.5,0,.25,0,14),{size:.7,by:'x',ry:i*.7});h.position.x+=p[0];h.position.z+=p[1];g.add(h);});}
  {const p=mk3(geo('pond',()=>new T.CylinderGeometry(1,1,.04,40)),mat('#6fb1d6',{roughness:.2,metalness:.1}),false);p.scale.set(2.8,1,1.6);p.position.set(N+3.6,0,6.9);g.add(p);
    for(let i=0;i<9;i++)g.add(cyl('#4f8a4a',.02,.02,.5,N+1.2+i*.4,.25,5.4+((i*37)%30)/20,5));
    const duck=grp(ell('#ffffff',.18,.12,.12,0,.1,0),ell('#ffffff',.08,.08,.08,.15,.22,0),cone('#e8a02c',.03,.08,.24,.22,0,6));duck.children[2].rotation.z=-Math.PI/2;duck.position.set(N+3.2,0,7.1);V3.duck=duck;g.add(duck);}
  {const w=new T.Group();w.add(cyl('#efe6d2',.25,.45,2.6,0,1.3,0,12));w.add(cone(RED,.38,.5,0,2.85,0,12));const bl=new T.Group();bl.position.set(.45,2.4,0);
    for(let i=0;i<4;i++){const s=bx('#ffffff',.04,1.3,.18,0,.65,0);const a=new T.Group();a.add(s);a.rotation.x=i*Math.PI/2;bl.add(a);}bl.rotation.y=0;w.add(bl);w.position.set(6.2,0,-5.2);V3.blades=bl;bl.rotation.order='YXZ';g.add(w);}
  [[380,72],[628,70],[872,190],[948,282],[76,262],[48,438],[950,462],[110,590],[640,632]].forEach((p,i)=>{const q=UV(p[0],p[1]);let u=q[0],v=q[1];if(u>11)u+=sh;if(v>11)v+=sh;if(u>-.7&&u<N+.7&&v>-.7&&v<N+.7)return;g.add(at3(treeMesh(1.6+(i%3)*.35,i%2===0),u,0,v));});
  for(let i=0;i<8;i++){g.add(at3(treeMesh(1.7+(i%3)*.3,i%3===0),-5-(i%2)*2.2,0,-3+i*2.6));g.add(at3(treeMesh(1.5+(i%2)*.4,i%2===1),N+6+(i%2)*2,0,-3+i*2.6));}
  for(let i=0;i<6;i++)g.add(at3(treeMesh(1.6+(i%2)*.4,false),-2+i*3.4,0,-7-(i%2)*1.5));
  return g;
}
function gateMesh(){const g=new T.Group();
  g.add(bx(DWOOD,.14,.85,.14,0,.42,0));g.add(bx(DWOOD,.14,.85,.14,1.2,.42,0));
  const leaf=new T.Group();leaf.position.set(0,0,0);[.2,.5].forEach(y=>leaf.add(bx(WOOD,1.1,.08,.05,.6,y,0)));[.35,.75].forEach(x=>leaf.add(bx(WOOD,.06,.42,.05,x,.35,0)));const d=bx(WOOD,1.15,.06,.05,.6,.35,0);d.rotation.z=.32;leaf.add(d);
  leaf.rotation.y=.55;g.add(leaf);V3.gateLeaf=leaf;
  const sign=new T.Group();sign.position.set(1.65,0,-.15);sign.add(bx(DWOOD,.08,1.05,.08,0,.52,0));const board=mk3(geo('signboard',()=>new T.BoxGeometry(1.2,.32,.04)),[mat('#f1e2b0'),mat('#f1e2b0'),mat('#f1e2b0'),mat('#f1e2b0'),canvasLabel('The lane',256,68,'#f1e2b0','#7a2f28'),mat('#f1e2b0')]);board.position.set(0,.95,0);sign.add(board);g.add(sign);
  return g;}
function hutchMesh(lvl){const g=new T.Group();
  if(!lvl){g.add(bx('#b4854f',1.7,.06,1.2,0,.03,0));[[0,.6],[0,-.6]].forEach(p=>g.add(bx('#b4854f',1.7,.35,.06,p[0],.2,p[1])));g.add(bx('#b4854f',.06,.35,1.2,-.85,.2,0));g.add(bx('#b4854f',.06,.2,1.2,.85,.13,0));
    g.add(ell('#e6c966',.75,.12,.5,0,.18,0));g.add(bx('#8a6238',1.9,.06,1.4,-.1,.62,0));g.add(bx('#8a6238',.06,.6,.06,-.95,.32,.62));g.add(bx('#8a6238',.06,.6,.06,-.95,.32,-.62));return g;}
  if(MODELS.coop){const c=modelOr('coop',null,{ry:Math.PI/2,size:1.95,by:'z'});g.add(c);
    /* the big hutch gets a flower box and a little ladder to its upper floor */
    if(lvl===2){g.add(bx('#5f9a4a',1.2,.18,.25,-.3,.7,1.05));[-.7,-.4,-.1,.2].forEach((x,i)=>g.add(ell(['#ec8f9f','#f6c531','#fff','#c9a0e8'][i],.07,.07,.07,x,.85,1.05)));
      for(let i=0;i<4;i++)g.add(bx('#c99560',.24,.05,.5,-1.15+i*.22,.12+i*.2,1.25));}
    return g;}
  const h=lvl===2?1.75:1.15;
  [[-1.4,-.9],[1.4,-.9],[-1.4,.9],[1.4,.9]].forEach(p=>g.add(bx(DWOOD,.1,.45,.1,p[0],.22,p[1])));
  g.add(bx('#c99560',3,h,1.9,0,.45+h/2,0));
  g.add(bx('#3d2f22',.04,h*.62,1.1,1.51,.45+h*.45,0));for(let i=0;i<6;i++)g.add(bx('#8a8f96',.02,h*.62,.02,1.53,.45+h*.45,-.5+i*.2));for(let i=0;i<4;i++)g.add(bx('#8a8f96',.02,.02,1.1,1.53,.45+h*.2+i*h*.16,0));
  g.add(bx('#b0804f',3.05,.05,1.95,0,.47,0));
  const r=prism(ROOF,1.05*3.2,.55,2.2,0,.45+h,0);g.add(r);
  if(lvl===2){g.add(bx('#a8743f',3.02,.06,1.92,0,.45+h*.52,0));g.add(bx('#5f9a4a',1.2,.18,.25,-.4,.45+h*.75,1.02));[-.8,-.5,-.2,.1].forEach((x,i)=>g.add(ell(['#ec8f9f','#f6c531','#fff','#c9a0e8'][i],.07,.07,.07,x,.45+h*.75+.15,1.02)));
    for(let i=0;i<5;i++)g.add(bx('#c99560',.24,.05,.5,-1.2+i*.22,.55+i*.2,1.3));}
  const ramp=bx('#b4854f',1.3,.05,.5,2.05,.25,0);ramp.rotation.z=-.36;g.add(ramp);for(let i=0;i<4;i++){const s=bx('#8a6238',.04,.04,.48,1.6+i*.3,.42-i*.11,0);g.add(s);}
  return g;}
function shedMesh(){const g=new T.Group();g.add(bx('#c9a46a',2.6,1.5,2.2,0,.75,0));const r=prism('#5d4b38',2.8,.8,2.5,0,1.5,0);g.add(r);
  g.add(bx('#8a6238',.8,1.15,.05,.2,.58,1.11));g.add(bx('#6b4a2c',.06,.06,.02,.48,.6,1.14));
  g.add(bx('#bcd5ea',.5,.4,.04,-.75,1,1.11));g.add(bx(CREAM,.54,.04,.05,-.75,1,1.12));
  const b=mk3(geo('shedsign',()=>new T.BoxGeometry(1,.26,.04)),[mat(CREAM),mat(CREAM),mat(CREAM),mat(CREAM),canvasLabel('FEED',200,52,'#f6eedc','#7a2f28'),mat(CREAM)]);b.position.set(-.3,1.32,1.13);g.add(b);
  if(MODELS.feedbag){[[1.05,1.3,.3],[.62,1.42,-.4]].forEach(p=>{const b=modelOr('feedbag',null,{size:.5,ry:p[2]});b.position.set(p[0],0,p[1]);g.add(b);});}
  else{g.add(cyl('#d9c18a',.18,.22,.45,1.05,.22,1.25,10));g.add(cyl('#d9c18a',.17,.21,.42,.65,.21,1.35,10));}
  if(MODELS.hay){const h=modelOr('hay',null,{size:.62,by:'x'});h.position.set(-1.05,0,1.5);g.add(h);}
  return g;}
function privyMesh(){const g=new T.Group();g.add(bx('#9a7a52',1.4,1.25,1.4,0,.62,0));g.add(prism('#6b4a2c',1.6,.45,1.6,0,1.25,0));
  g.add(bx('#2a1c14',.03,.8,.7,.71,.42,-.05));
  const d=new T.Group();d.position.set(.72,0,-.4);d.add(bx('#b98d57',.05,.82,.7,0,.43,.35));d.add(ell('#f6c531',.04,.08,.04,.03,.6,.35));V3.privyDoor=d;g.add(d);
  g.add(bx('#f6c531',.22,.22,.03,.72,1.05,-.05));return g;}
function patchMesh(ready){const g=new T.Group();g.add(bx('#6b4a2c',2.4,.12,3,0,.06,0));g.add(bx('#7a5636',2.3,.04,2.9,0,.13,0));
  for(let r=0;r<4;r++)for(let c=0;c<5;c++){const x=-.85+r*.56,z=-1.15+c*.57;const t=ready&&MODELS.carrot?new T.Group():grp(cone('#3f9a3a',.06,.22,0,.25,0,5),cone('#4fae46',.05,.18,.05,.23,.04,5));if(ready){if(MODELS.carrot){const k=modelOr('carrot',null,{size:.75});k.position.y=.04;k.rotation.set(-.6,0,.6);/* lean away from the camera so the orange root shows */t.add(k);}else t.add(cone('#ef8a3a',.06,.12,0,.15,0,8));}t.position.set(x,0,z);g.add(t);}
  return g;}
function bowlMesh(kind,full){const g=new T.Group();const rim=kind==='food'?'#c9764a':'#8fb4d6';g.add(cyl(rim,.32,.24,.16,0,.08,0,22));g.add(cyl(full?(kind==='food'?'#d9bf62':'#6fb1e6'):'#f1e6cf',.27,.27,.02,0,.16,0,22,{roughness:kind==='water'&&full?.15:.9}));
  if(kind==='food'&&full)for(let i=0;i<6;i++){const s=cyl('#c9a94a',.012,.012,.2,Math.cos(i)*.12,.22,Math.sin(i)*.12,4);s.rotation.z=.6*Math.cos(i*2);s.rotation.x=.6*Math.sin(i*2);g.add(s);}
  return g;}
function nestMesh(box,hay,kits){const g=new T.Group();
  if(box){g.add(bx('#b4854f',1.4,.4,.9,0,.2,0));g.add(bx('#8a6238',1.44,.06,.94,0,.42,0));g.add(ell('#e6c966',.6,.1,.36,0,.38,0));}
  else{g.add(ell('#d2b455',.68,.16,.42,0,.08,0));}
  g.add(ell('#f1e2b0',.36+hay*.06,.08,.22+hay*.03,0,box?.42:.16,0));
  if(kits||hay>0)[[-.18,.1],[0,-.06],[.16,.08],[.3,-.04]].slice(0,kits?4:hay+1).forEach(p=>g.add(ell('#ffffff',.09,.06,.09,p[0],box?.46:.2,p[1])));
  return g;}
function henMesh(){if(MODELS.hen){const h=modelOr('hen',null,{anim:true,ry:Math.PI/2,size:.62});playClip(h,'Idle');V3.henHead=null;V3.hen=h;V3.mixers.push(h);return h;}
  const g=new T.Group();g.add(ell('#f7efe2',.28,.22,.2,0,.3,0));g.add(ell('#e9dcc4',.14,.16,.12,-.24,.42,0));const h=new T.Group();h.position.set(.24,.48,0);h.add(ell('#f7efe2',.12,.12,.12));h.add(ell('#d9453a',.05,.06,.02,.0,.12,0));{const bk=cone('#e8a02c',.035,.08,.13,0,0,6);bk.rotation.z=-Math.PI/2;h.add(bk);}h.add(ell('#1d1410',.02,.02,.02,.08,.03,.08));g.add(h);V3.henHead=h;
  [-.06,.06].forEach(z=>g.add(cyl('#d98a2b',.015,.015,.14,0,.07,z,5)));return g;}
function tunnelMesh(){const g=new T.Group();const t=cyl('#b8905f',.32,.32,1.6,0,.32,0,20,{side:T.DoubleSide});t.rotation.z=Math.PI/2;g.add(t);
  for(let i=0;i<5;i++){const r=tor('#8a6a46',.325,.02,-.6+i*.3,.32,0);r.rotation.y=Math.PI/2;g.add(r);}return g;}
function castleMesh(){const g=new T.Group();g.add(bx('#c9a06a',1.1,.75,1.1,0,.375,0));for(let i=0;i<4;i++){g.add(bx('#c9a06a',.2,.16,.2,-.45+i*.3,.83,.45));g.add(bx('#c9a06a',.2,.16,.2,-.45+i*.3,.83,-.45));}
  g.add(bx('#2a1c14',.04,.42,.36,.56,.21,.05));const tw=cyl('#b8905f',.24,.24,.6,-.3,1.05,-.3,12);g.add(tw);g.add(cone('#c9506b',.3,.35,-.3,1.52,-.3,12));
  const fl=bx('#c9506b',.02,.14,.22,-.3,1.85,-.2);g.add(fl);g.add(cyl('#5d4b38',.01,.01,.35,-.3,1.75,-.3,4));return g;}
function toyMesh(k){const g=new T.Group();
  if(k==='teddy'){g.add(ell('#a8743f',.2,.2,.18,0,.2,0));g.add(ell('#d9b48a',.12,.11,.08,.08,.2,0));g.add(ell('#a8743f',.15,.15,.15,0,.48,0));[.1,-.1].forEach(z=>g.add(ell('#a8743f',.06,.06,.04,-.02,.62,z)));g.add(ell('#d9b48a',.06,.05,.06,.12,.45,0));g.add(ell('#1d1410',.025,.025,.025,.15,.47,0));[.12,-.12].forEach(z=>g.add(ell('#8f5f30',.08,.06,.06,.08,.06,z)));}
  else if(k==='fish'){g.add(ell('#4f9ad1',.28,.14,.08,0,.14,0));const t=cone('#e07a2f',.12,.18,-.33,.14,0,4);t.rotation.z=Math.PI/2;g.add(t);g.add(ell('#ffffff',.03,.03,.02,.18,.18,.07));g.add(ell('#f6c531',.04,.12,.085,-.05,.14,0));}
  else if(k==='giraffe'){g.add(ell('#f0c56a',.24,.14,.13,0,.36,0));[[.15,.1],[.15,-.1],[-.15,.1],[-.15,-.1]].forEach(p=>g.add(cyl('#e3b45a',.03,.03,.3,p[0],.15,p[1],6)));const n=cyl('#f0c56a',.05,.07,.55,.2,.66,0,8);n.rotation.z=-.35;g.add(n);g.add(ell('#f0c56a',.12,.07,.07,.34,.95,0));[[0,.4,.1],[-.1,.38,-.1],[.1,.34,.12]].forEach(p=>g.add(ell('#b97a2c',.05,.04,.02,p[0],p[1],p[2])));}
  else if(k==='carrot'){const c=cone('#ef8a3a',.16,.7,0,.16,0,12);c.rotation.z=-Math.PI/2;g.add(c);[[-.38,.2,0],[-.4,.25,.08],[-.4,.24,-.08]].forEach(p=>{const l=cone('#3f9a3a',.04,.25,p[0],p[1],p[2],5);l.rotation.z=Math.PI/2+.4;g.add(l);});}
  else if(k==='jingle'){g.add(ell('#d9b36a',.15,.15,.15,0,.15,0,{wireframe:true}));g.add(ell('#f6c531',.06,.06,.06,0,.15,0,{metalness:.6,roughness:.3}));}
  return g;}
function wardrobeMesh(){const g=new T.Group();g.add(bx('#8fb4d6',1,1.5,.6,0,.75,0));g.add(bx('#7aa2c4',.47,1.3,.03,-.245,.75,.31));g.add(bx('#7aa2c4',.47,1.3,.03,.245,.75,.31));
  g.add(ell('#f6c531',.03,.03,.03,-.04,.8,.34));g.add(ell('#f6c531',.03,.03,.03,.04,.8,.34));g.add(bx('#6f93b5',1.06,.08,.66,0,1.52,0));
  const b=new T.Group();b.position.set(0,1.62,.05);[1,-1].forEach(s=>{const k=cone('#c9506b',.09,.16,.09*s,0,0,10);k.rotation.z=-s*Math.PI/2;b.add(k);});b.add(ell('#a8334f',.05,.05,.05));g.add(b);return g;}
function phoneMesh(){const g=new T.Group();g.add(bx(DWOOD,.1,1.3,.1,0,.65,-.1));g.add(bx('#f1e2b0',.66,.5,.05,0,1.1,0));g.add(bx('#c9506b',.66,.1,.06,0,1.31,0));
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)g.add(bx(r===1&&c===2?'#c9506b':'#d9cba5',.1,.08,.02,-.22+c*.15,1.18-r*.12,.03));
  g.add(bx('#c0392b',.26,.18,.14,0,.72,.06));const hs=new T.Group();hs.position.set(0,.84,.06);hs.add(bx('#c0392b',.3,.05,.08,0,0,0));hs.add(bx('#c0392b',.06,.07,.08,-.13,-.04,0));hs.add(bx('#c0392b',.06,.07,.08,.13,-.04,0));g.add(hs);return g;}
function stringMesh(){const g=new T.Group();g.add(cyl(DWOOD,.04,.05,1.1,0,.55,0,8));const arm=cyl(DWOOD,.025,.025,.7,.3,1.08,0,6);arm.rotation.z=Math.PI/2-.25;g.add(arm);
  g.add(cyl('#ffffff',.005,.005,.6,.62,.85,0,4));const b=ell('#e0456a',.1,.1,.1,.62,.52,0);g.add(b);V3.strBall=b;g.add(cyl(DWOOD,.2,.24,.06,0,.03,0,10));return g;}
function cloverMesh(){const g=new T.Group();g.add(ell('#58ad46',.7,.04,.5,0,.02,0));
  for(let i=0;i<9;i++){const a=i*2.4,r=.15+(i%3)*.17,x=Math.cos(a)*r*1.3,z=Math.sin(a)*r;const c=new T.Group();c.position.set(x,.06,z);[0,1,2,3].forEach(j=>c.add(ell('#3fa53a',.05,.015,.05,Math.cos(j*Math.PI/2)*.045,0,Math.sin(j*Math.PI/2)*.045)));g.add(c);}
  [[.4,.2,'#ffffff'],[-.45,-.15,'#f6c531'],[.1,-.35,'#ec8f9f']].forEach(p=>{g.add(cyl('#3f9a3a',.01,.01,.14,p[0],.07,p[1],4));g.add(ell(p[2],.04,.03,.04,p[0],.15,p[1]));});return g;}
function shopMesh(){const g=new T.Group();g.add(bx(DWOOD,.1,1.4,.1,0,.7,0));
  const b=mk3(geo('shopboard',()=>new T.BoxGeometry(1.5,.42,.05)),[mat('#e07a2f'),mat('#e07a2f'),mat('#e07a2f'),mat('#e07a2f'),canvasLabel('Feed store →',300,84,'#e07a2f','#2b1503'),mat('#e07a2f')]);b.position.set(.35,1.2,0);g.add(b);
  g.add(bx('#b4854f',.7,.4,.5,-.55,.2,.35));g.add(ell('#ef8a3a',.06,.06,.06,-.7,.44,.3));g.add(ell('#ef8a3a',.06,.06,.06,-.55,.44,.4));g.add(ell('#d9453a',.07,.07,.07,-.42,.45,.3));return g;}
/* every interactive piece gets userData.pick, found again by the raycaster */
function pickable(o,info){o.userData.pick=info;V3.picks.push(o);return o;}
function buildItems(s){
  const g=new T.Group();V3.picks=[];V3.labels=[];V3.mixers=[];V3.hen=null;
  const put=(k,m,info,label)=>{const p=place(k);m.position.set(p.cu,0,p.cv);m.rotation.y=-p.rot*Math.PI/2;pickable(m,Object.assign({k:k},info));g.add(m);if(label)V3.labels.push({k:k,text:label,obj:m,h:info.lh||1.6});return m;};
  const night=s.ap/s.apMax<=.33;
  put('bed',hutchMesh(s.bed||0),{item:'bed',lh:s.bed&&MODELS.coop?2.1:(s.bed||0)===2?2.8:(s.bed?2.2:1)},'Hutch (bedtime)');
  put('shed',shedMesh(),{item:'shed',lh:2.5},'Feed shed');
  put('litter',privyMesh(),{item:'litter',lh:1.9});
  put('patch',patchMesh(s.picked!==s.day),{item:'patch',lh:.8});
  put('food',bowlMesh('food',s.stats.food>30),{item:'food'});
  put('water',bowlMesh('water',s.stats.water>30),{item:'water'});
  put('hen',henMesh(),{item:'hen'});
  if(s.post)put('post',tunnelMesh(),{item:'post'});
  if(s.litter||s.pregnant)put('nest',nestMesh(!!s.kittenBed,s.litter?2:(s.pregnant.nest||0),!!s.litter),{item:'nest',lh:1.1},'Nest');
  ['teddy','fish','giraffe','carrot','jingle'].forEach(k=>{if(s.toys&&s.toys[k])put(k,toyMesh(k),{item:'toy',toy:k});});
  if(s.toys&&s.toys.castle)put('castle',castleMesh(),{item:'toy',toy:'castle'});
  put('wardrobe',wardrobeMesh(),{item:'wardrobe',lh:2.1},'Wardrobe');
  put('phone',phoneMesh(),{item:'phone',lh:1.8},'Farm phone');
  put('string',stringMesh(),{item:'string',lh:1.5},'Ball on a string');
  put('clover',cloverMesh(),{item:'clover',lh:.7},'Clover patch');
  const gate=gateMesh();gate.position.set(5,0,0);pickable(gate,{item:'gate'});g.add(gate);V3.labels.push({text:'The lane: walks and neighbours',obj:gate,h:1.5,dx:.6});
  const shop=shopMesh();shop.position.set(3.4,0,-1.2);pickable(shop,{item:'shop'});g.add(shop);V3.labels.push({text:'Feed store',obj:shop,h:1.75});
  return g;
}
/* ---------- starting the 3D view, with a friendly fallback to the flat view ---------- */
function webglOK(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')));}catch(e){return false;}}
function note3d(msg){const n=$('#note3d');if(!n)return;n.innerHTML='<span>'+esc(msg)+'</span><button class="pillbtn" id="note3dX">OK</button>';n.classList.add('show');$('#note3dX').onclick=()=>n.classList.remove('show');}
function no3D(msg){V3=null;document.body.classList.remove('v3');lastSceneKey='';if(state)render();note3d(msg);}
function start3D(){
  if(!webglOK()){no3D('Your browser cannot draw 3D here (WebGL is off or missing), so the farm is shown in the flat view. Everything still works.');return;}
  import(THREE_URL).then(m=>{T=m;try{init3D();}catch(e){console.error(e);no3D('The 3D farm could not start on this device, so the farm is shown in the flat view. Everything still works.');}})
    .catch(()=>no3D('The 3D farm could not load (no connection to the 3D library), so the farm is shown in the flat view. Everything still works.'));
}
function init3D(){
  const host=$('#view3d');
  const r=new T.WebGLRenderer({antialias:true});
  r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;
  host.appendChild(r.domElement);
  const scene=new T.Scene();scene.background=new T.Color('#bfe3f2');scene.fog=new T.Fog('#bfe3f2',38,95);
  const cam=new T.PerspectiveCamera(32,1,.1,300);
  const hemi=new T.HemisphereLight('#fffbe8','#6b8f4a',1.5);scene.add(hemi);
  const sun=new T.DirectionalLight('#fff3d6',2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
  scene.add(sun);scene.add(sun.target);
  const lamp=new T.PointLight('#ffcf7a',0,9,1.6);scene.add(lamp);
  V3={r:r,scene:scene,cam:cam,hemi:hemi,sun:sun,lamp:lamp,host:host,agents:new Map(),picks:[],labels:[],ray:new T.Raycaster(),groundKey:'',itemKey:'',zoom:1,toyAnim:{},tags:{},lblEls:[]};
  const rg=new T.Mesh(new T.RingGeometry(.42,.52,40),new T.MeshBasicMaterial({color:'#e07a2f',transparent:true,opacity:.9,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.renderOrder=2;scene.add(rg);V3.selRing=rg;
  const ball=grp(ell('#d9b36a',.13,.13,.13,0,0,0,{wireframe:true}),ell('#c9a04a',.07,.07,.07));ball.visible=false;scene.add(ball);V3.ball=ball;
  const prop=new T.Group();scene.add(prop);V3.prop=prop;
  const rain=new T.Group();{const pos=[];for(let i=0;i<500;i++){const x=Math.random()*30-9,y=Math.random()*9,z=Math.random()*30-9;pos.push(x,y,z,x-.05,y-.35,z);}const gm=new T.BufferGeometry();gm.setAttribute('position',new T.Float32BufferAttribute(pos,3));rain.add(new T.LineSegments(gm,new T.LineBasicMaterial({color:'#dbe9f5',transparent:true,opacity:.55})));}rain.visible=false;scene.add(rain);V3.rain=rain;
  document.body.classList.add('v3');
  const ro=new ResizeObserver(resize3D);ro.observe(host);V3.ro=ro;
  const ptrs=new Map();let pinch=null;
  host.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===2){const [p,q]=[...ptrs.values()];pinch={d:Math.hypot(p.x-q.x,p.y-q.y)||1,z:V3.zoom};V3.down=null;}else if(ptrs.size===1)V3.down={x:e.clientX,y:e.clientY,t:performance.now()};});
  host.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptrs.size===2){const [p,q]=[...ptrs.values()];setZoom(pinch.z*pinch.d/(Math.hypot(p.x-q.x,p.y-q.y)||1));return;}
    const d=V3.down;if(d&&!walk3&&ptrs.size===1&&(V3.zoom<.98||V3.cam.aspect<.75)&&(V3.dragging||Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)){
      if(!V3.dragging){V3.dragging=true;d.lx=d.x;d.ly=d.y;}const dx=e.clientX-d.lx,dy=e.clientY-d.ly;d.lx=e.clientX;d.ly=e.clientY;
      const k=1/Math.max(4,dragScale()),pn=V3.pan;pn.x+=(-dx-dy*1.4)*k/Math.SQRT2;pn.z+=(dx-dy*1.4)*k/Math.SQRT2;fitCamera();return;}
    if(e.pointerType==='mouse'&&!ptrs.size)hover3D(e.clientX,e.clientY);});
  const up=e=>{ptrs.delete(e.pointerId);if(pinch){if(ptrs.size<2)pinch=null;V3.down=null;return;}
    const d=V3.down;V3.down=null;if(V3.dragging){V3.dragging=false;return;}if(e.type!=='pointerup'||!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)return;tap3D(e.clientX,e.clientY);};
  host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);host.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){V3.hover=null;host.style.cursor='';}});
  host.addEventListener('wheel',e=>{e.preventDefault();setZoom(V3.zoom*(e.deltaY>0?1.08:.93));},{passive:false});
  lastSceneKey='';syncWorld(state,true);resize3D();render();
  loadModels();
}
function resize3D(){if(!V3)return;const w=V3.host.clientWidth||1,h=V3.host.clientHeight||1;V3.r.setSize(w,h,false);V3.r.domElement.style.width=w+'px';V3.r.domElement.style.height=h+'px';if(walk3){walkResize(w,h);return;}/* on a walk only the walk camera changes; the yard catches up when she is home */V3.cam.aspect=w/h;fitCamera();todoTop();}
/* keep the to-do card under the tool buttons, however many rows they wrap to */
function todoTop(){const t=$('.tools'),d=$('#todo');if(!t||!d)return;d.style.top=innerWidth>720?(t.offsetTop+t.offsetHeight+8)+'px':'';}
/* the camera looks down from the corner nearest the viewer, so "screen left" matches the old flat view */
function fitCamera(){
  const N=YARD,cam=V3.cam,c=new T.Vector3(N/2,0,N/2-.4),e=.72;
  const dir=new T.Vector3(Math.cos(e)/Math.SQRT2,Math.sin(e),Math.cos(e)/Math.SQRT2);
  /* frame the fenced yard tightly (plus the feed store sign by the gate) */
  const pts=[[0,0,0],[N,0,0],[0,0,N],[N,0,N],[0,1.6,0],[3.4,1.2,-1.2]].map(p=>new T.Vector3(p[0],p[1],p[2]));
  let D=N*2.4;
  for(let i=0;i<6;i++){cam.position.copy(c).addScaledVector(dir,D);cam.lookAt(c);cam.updateMatrixWorld();cam.updateProjectionMatrix();
    let m=0;pts.forEach(p=>{const q=p.clone().project(cam);m=Math.max(m,Math.abs(q.x)/(cam.aspect<.75?1.2:.98),Math.abs(q.y)/.95);});D*=m;}
  D*=V3.zoom;const pn=V3.pan||(V3.pan={x:0,z:0}),lim=N*.5*Math.max(cam.aspect<.75?.2:0,1-V3.zoom)+.01;pn.x=clamp(pn.x,-lim,lim);pn.z=clamp(pn.z,-lim,lim);c.x+=pn.x;c.z+=pn.z;V3.scene.fog.near=D*1.15;V3.scene.fog.far=D*2.6;cam.far=Math.max(300,D*4);cam.position.copy(c).addScaledVector(dir,D);cam.lookAt(c);cam.updateMatrixWorld();cam.updateProjectionMatrix();
  const sun=V3.sun;sun.position.set(c.x-8,18,c.z+4);sun.target.position.copy(c);const sc=sun.shadow.camera,R=N*.85;sc.left=-R;sc.right=R;sc.top=R;sc.bottom=-R;sc.near=1;sc.far=60;sc.updateProjectionMatrix();
}
/* rebuild the ground when the yard grows, and the pieces when anything in them changes */
function syncWorld(s,force){
  if(!V3)return;applyLayout();
  const gk=YARD+'';if(force||gk!==V3.groundKey){V3.groundKey=gk;if(V3.ground)V3.scene.remove(V3.ground);V3.ground=buildGround();V3.scene.add(V3.ground);fitCamera();}
  const ik=[s.bed||0,s.litterLvl||0,!!s.post,!!s.kittenBed,!!s.litter,s.pregnant?(s.pregnant.nest||0):'-',s.stats.food>30,s.stats.water>30,s.picked===s.day,ownedToys().join(),JSON.stringify(s.layout||{}),YARD].join('|');
  if(force||ik!==V3.itemKey){V3.itemKey=ik;if(V3.items)V3.scene.remove(V3.items);V3.items=buildItems(s);V3.scene.add(V3.items);buildLabelEls();}
}
/* ---------- rabbits in 3D ---------- */
function agList(){return [anim].concat(kitAg,houseAg);}
function agKey3(a){return agFur(a)+'|'+(isBean(a)?'b':'')+'|'+(a.kit!==undefined?'k':'')+'|'+(MODELS.rabbit?'m':'');}
function agObj(a){
  let o=V3.agents.get(a);const k=agKey3(a),ok=outSig(agOutfit(a));
  if(!o||o.key!==k){if(o)V3.scene.remove(o.root);const root=isBean(a)?makeBean(agFur(a)):makeRabbit(agFur(a),{kid:a.kit!==undefined});
    o={root:root,rig:root.userData.rig,key:k,ok:null,ang:a.dir===1?Math.atan2(-1,-1):Math.atan2(1,1),pdir:a.dir};V3.agents.set(a,o);V3.scene.add(root);}
  if(!o.rig.bean&&o.ok!==ok){o.ok=ok;dressRabbit(o.rig,agOutfit(a));}
  return o;
}
function ag3Scale(a){if(isBean(a))return .62;const b=agScale(a)/BASE;return a.kit!==undefined?Math.max(.36,b*1.45):b*1.12;}
function angLerp(a,b,k){let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return a+d*k;}
function updateAgent3(a,now,dt){
  const o=agObj(a),q=UV(a.x,a.y),r=o.root;
  r.visible=!a.hidden;r.position.set(q[0],(a.hop+(a.lift||0))/58,q[1]);
  const sc=ag3Scale(a);r.scale.setScalar(sc);o.sc=sc;
  if(o.pu!==undefined){const du=q[0]-o.pu,dv=q[1]-o.pv;if(Math.hypot(du,dv)>.0015&&a.pose==='hop')o.tgt=Math.atan2(-dv,du);else if(a.dir!==o.pdir)o.tgt=a.dir===1?Math.atan2(-1,-1):Math.atan2(1,1);}
  if(a.step&&a.step.faceCam)o.tgt=Math.atan2(-1,1);
  o.pdir=a.dir;o.pu=q[0];o.pv=q[1];if(o.tgt!==undefined)o.ang=angLerp(o.ang,o.tgt,Math.min(1,dt*10));r.rotation.y=o.ang;
  const rig=o.rig;
  if(rig.bean){rig.inner.rotation.z=Math.sin(now/320+(a.kit||0))*.09;rig.inner.position.y=Math.abs(Math.sin(now/500+(a.kit||0)))*.02;return o;}
  poseRabbit(rig,a.pose,a.frame,now,dt,{preg:a.main&&!!state.pregnant,sick:a.main&&moodOf(state)==='sick',kid:a.kit!==undefined});
  rig.inner.rotation.x+=(a.rot||0)*Math.PI/180*.9;
  rig.inner.scale.set(a.sx||1,a.sy||1,a.sx||1);
  return o;
}
/* ---------- each frame ---------- */
function frame3D(now,dt){
  const s=state;syncWorld(s,false);
  const list=agList(),live=new Set(list);
  V3.agents.forEach((o,a)=>{if(!live.has(a)){V3.scene.remove(o.root);V3.agents.delete(a);}});
  list.forEach(a=>updateAgent3(a,now,dt));
  /* the selected animal stands on a glowing ring */
  if(sel&&!live.has(sel))sel=anim;
  const so=sel&&V3.agents.get(sel);
  if(so&&!sel.hidden&&!V3.build){V3.selRing.visible=true;V3.selRing.position.set(so.root.position.x,.02,so.root.position.z);const k=so.sc*(isBean(sel)?.9:1.05)*(1+.06*Math.sin(now/220));V3.selRing.scale.setScalar(k);}
  else V3.selRing.visible=false;
  /* the willow ball and props */
  const b=anim.ball;if(b){const q=UV(b.x,b.y);V3.ball.visible=true;V3.ball.position.set(q[0],.13+(b.by||0)/58,q[1]);V3.ball.rotation.z=-b.x/30;}else V3.ball.visible=false;
  /* little living details */
  if(V3.privyDoor)V3.privyDoor.rotation.y+=((privyShut?0:-1.9)-V3.privyDoor.rotation.y)*Math.min(1,dt*8);
  if(V3.blades)V3.blades.rotation.x+=dt*.9;
  if(V3.henHead)V3.henHead.rotation.z=(now%2400>1400&&now%2400<1800)?-.7:0;
  /* the model hen pecks about now and then; model animals step their animations */
  if(V3.hen){const ph=now%7000;playClip(V3.hen,ph<1600?'Yes':'Idle',.3);}
  (V3.mixers||[]).forEach(m=>m.userData.mixer.update(dt));if(V3.evObj&&V3.evObj.userData.anim)V3.evObj.userData.anim.userData.mixer.update(dt);
  if(V3.duck){const t=now/9000;V3.duck.position.set(YARD+3.6+Math.cos(t)*1.6,0,6.9+Math.sin(t)*.9);V3.duck.rotation.y=-t-Math.PI/2;}
  if(V3.strBall)V3.strBall.position.x=.62+Math.sin(now/600)*.06;
  for(const id in V3.toyAnim){const ta=V3.toyAnim[id],m=V3.picks.find(p=>p.userData.pick.toy===id);const p=(now-ta.t0)/ta.ms;
    if(!m||p>=1){if(m){m.rotation.z=0;m.rotation.x=0;m.position.y=0;}delete V3.toyAnim[id];continue;}
    if(ta.cls==='wob')m.rotation.z=Math.sin(p*Math.PI*4)*.25*(1-p);else if(ta.cls==='shake')m.rotation.x=Math.sin(p*Math.PI*20)*.08;else if(ta.cls==='toss'){m.position.y=Math.sin(p*Math.PI)*.8;m.rotation.z=p*Math.PI*2;}else if(ta.cls==='roll')m.rotation.x=Math.sin(p*Math.PI)*Math.PI*2;}
  if(V3.rain.visible){V3.rain.position.y=-(now/90%1)*3;V3.rain.position.x=(YARD-12)/2;V3.rain.position.z=(YARD-12)/2;}
  lights3D(now);
  V3.r.render(V3.scene,V3.cam);
  overlay3D(now);
}
function lights3D(){
  const s=state,t=s.apMax?s.ap/s.apMax:1,storm=!!(s.event&&s.event.id==='storm'&&!s.event.done);
  const tod=sleeping?'night':t>.66?'day':t>.33?'eve':'night';
  const P={day:['#bfe3f2',1.5,2.3,'#fff3d6',0],eve:['#f3c99a',1.25,1.7,'#ffb070',0],night:['#2a3560',.55,.35,'#9fb4ff',2.2]}[tod];
  const bg=storm?'#7f8c99':P[0];if(V3.bg!==bg){V3.bg=bg;V3.scene.background.set(bg);V3.scene.fog.color.set(bg);}
  V3.hemi.intensity=P[1]*(storm?.7:1);V3.sun.intensity=P[2]*(storm?.4:1);V3.sun.color.set(P[3]);V3.lamp.intensity=P[4];
  const hb=foot('bed');V3.lamp.position.set(hb.cu+.6,2.2,hb.cv+1.4);
  V3.rain.visible=storm;
}
/* ---------- from yard coords to the screen ---------- */
const _v=()=>new T.Vector3();
function proj(x,y,z){const v=_v().set(x,y,z).project(V3.cam);const w=V3.host.clientWidth,h=V3.host.clientHeight;return {x:(v.x+1)/2*w,y:(1-v.y)/2*h,ok:v.z<1};}
function projSvg(x,y,h){const q=UV(x,y);return proj(q[0],h||0,q[1]);}
function pxPerTile(x,y){const q=UV(x,y),a=proj(q[0],0,q[1]),b=proj(q[0]+.5,0,q[1]-.5);return Math.hypot(b.x-a.x,b.y-a.y);}
function agHead(a){const o=V3.agents.get(a);if(!o)return projSvg(a.x,a.y,.6);const sc=o.sc||1,top=isBean(a)?.42:(a.pose==='stand'?1.25:.95);return proj(o.root.position.x,o.root.position.y+top*sc,o.root.position.z);}
/* ---------- tapping the 3D yard ---------- */
const ZOOM_MIN=.5,ZOOM_MAX=1.35;
/* screen pixels per world unit near the middle of the yard, for drag panning */
function dragScale(){const N=YARD,a=proj(N/2,0,N/2),b=proj(N/2+1,0,N/2-1);return Math.hypot(b.x-a.x,b.y-a.y)/Math.SQRT2;}
function setZoom(z){if(!V3||walk3)return;V3.zoom=clamp(z,ZOOM_MIN,ZOOM_MAX);fitCamera();}
/* the animal nearest the pointer on screen, with a generous reach so tiny kits are easy to hit */
function agentAt(x,y){let best=null,bd=1e9;agList().forEach(a=>{if(a.hidden)return;const o=V3.agents.get(a);if(!o)return;const p=proj(o.root.position.x,o.root.position.y+.35*o.sc,o.root.position.z);const d=Math.hypot(p.x-x,p.y-y),lim=Math.max(a.kit!==undefined?40:30,o.sc*52*V3.r.domElement.clientHeight/700);if(d<lim&&d<bd){bd=d;best=a;}});return best;}
function hover3D(cx,cy){if(!V3||V3.build||walk3)return;const r=V3.host.getBoundingClientRect(),a=agentAt(cx-r.left,cy-r.top);if(a!==V3.hover){V3.hover=a;V3.host.style.cursor=a?'pointer':'';}}
function tap3D(cx,cy){
  if(walk3){walkTap(cx,cy);return;}/* on a walk, taps steer the rabbit and the yard is left alone */
  const s=state;if(!s||s.phase!=='home'||sleeping)return;
  const rect=V3.host.getBoundingClientRect(),x=cx-rect.left,y=cy-rect.top;
  if(V3.build){buildTap(x,y,rect);return;}
  const wasOpen=$('#petMenu').classList.contains('open')||$('#ring').classList.contains('open');closeAllBubbles();
  /* animals first, by distance on screen, so tiny kits are easy to tap */
  const best=agentAt(x,y);
  if(best){if(wasOpen&&best===sel)return;tapAgent(best);return;}
  /* the event visitor (fox, crow, hen) is small and moving: forgive near misses */
  if(V3.evObj){const e=V3.evObj.position,p=proj(e.x,e.y+.3,e.z);if(Math.hypot(p.x-x,p.y-y)<Math.max(34,40*V3.r.domElement.clientHeight/700)){tapItem(V3.evObj.userData.pick);return;}}
  const nd=new T.Vector2(x/rect.width*2-1,-(y/rect.height)*2+1);V3.ray.setFromCamera(nd,V3.cam);
  const hits=V3.ray.intersectObjects(V3.evObj?V3.picks.concat([V3.evObj]):V3.picks,true);
  for(const h of hits){let o=h.object;while(o&&!o.userData.pick)o=o.parent;if(o){tapItem(o.userData.pick);return;}}
  const pl=new T.Plane(new T.Vector3(0,1,0),0),pt=new T.Vector3();if(!V3.ray.ray.intersectPlane(pl,pt))return;
  if(pt.x<-.3||pt.z<-.3||pt.x>YARD+.3||pt.z>YARD+.3)return;
  if(wasOpen)return;
  const p=P(pt.x,pt.z);groundTap(p[0],p[1]);
}
/* ---------- labels, name tags, needs, effects: HTML laid over the 3D view ---------- */
function buildLabelEls(){const L=$('#labels3d');if(!L)return;V3.lblEls.forEach(e=>e.remove());V3.lblEls=V3.labels.map(l=>{const e=document.createElement('div');e.className='lbl3';e.textContent=l.text;L.appendChild(e);return e;});}
function tagEl(a){const id=a.main?'m':a.kit!==undefined?'k'+a.kit:'h'+a.h;let e=V3.tags[id];if(!e){e=document.createElement('div');e.className='tag3'+(a.kit!==undefined?' kitn':'');$('#labels3d').appendChild(e);V3.tags[id]=e;}e.dataset.live='1';return e;}
function agName(a){if(a.main)return state.name;if(a.kit!==undefined){const k=state.litter&&state.litter.kittens[a.kit];return k?k.name:'';}const h=state.household[a.h];return h?h.name:'';}
/* boxes are bottom-anchored at y and h tall; step a new box up until it clears every placed one */
function fitTag(placed,x,y,w,h,down){for(let g=0;g<24;g++){const P=placed.find(P=>Math.abs(P.x-x)<(P.w+w)/2+2&&y-h<P.y+2&&P.y-P.h<y+2);if(!P)break;y=down?P.y+h+2:P.y-P.h-2;}return y;}
function overlay3D(now){
  for(const id in V3.tags)V3.tags[id].dataset.live='';
  const lbls=[],list=[];
  agList().forEach(a=>{const e=tagEl(a),nm=agName(a);if(e.textContent!==nm)e.textContent=nm;if(a.hidden||!nm){e.style.display='none';return;}e.style.display='';const p=agHead(a);list.push({a:a,e:e,x:p.x,y:p.y-4,w:e.offsetWidth||nm.length*8,h:e.offsetHeight||20});});
  /* the needs pill sits 22px above the selected tag: count it as part of that tag */
  const nd0=$('#needs'),pill=nd0&&sel&&!V3.build&&!$('#ring').classList.contains('open');
  /* layout order: the selected tag with its needs pill keeps its place, then station labels, then the other tags step up out of the way */
  list.sort((p,q)=>(q.a===sel)-(p.a===sel)||q.y-p.y);
  const placed=lbls,nFirst=list[0]&&list[0].a===sel?1:0;
  const place=L=>{let w=L.w,h=L.h;if(pill&&L.a===sel){w=Math.max(w,nd0.offsetWidth||200);h=22+(nd0.offsetHeight||24);}let y=fitTag(placed,L.x,L.y,w,h);
    /* a name pushed far above its rabbit tries below it instead; if that is far too, it is hidden (the picture row still has it). The selected or hovered one always shows */
    if(L.a!==sel&&L.y-y>3*h+8){const yd=fitTag(placed,L.x,L.y,w,h,true);if(yd-L.y<=3*h+8)y=yd;else if(L.a!==V3.hover){L.e.style.display='none';return;}}
    placed.push({x:L.x,y:y,w:w,h:h});
    L.e.style.transform='translate('+L.x.toFixed(0)+'px,'+y.toFixed(0)+'px) translate(-50%,-100%)';L.e.classList.toggle('sel',L.a===sel);L.e.classList.toggle('hov',L.a===V3.hover&&L.a!==sel);if(L.a===sel)V3.selTagY=y;};
  list.slice(0,nFirst).forEach(place);
  V3.labels.forEach((l,i)=>{const e=V3.lblEls[i];if(!e)return;const p=proj(l.obj.position.x+(l.dx||0),l.h,l.obj.position.z);const show=p.ok&&!V3.build;e.style.display=show?'':'none';if(!show)return;const w=e.offsetWidth||l.text.length*8,h=e.offsetHeight||20,y=fitTag(lbls,p.x,p.y,w,h);e.style.transform='translate('+p.x.toFixed(0)+'px,'+y.toFixed(0)+'px) translate(-50%,-100%)';lbls.push({x:p.x,y:y,w:w,h:h});});
  list.slice(nFirst).forEach(place);
  for(const id in V3.tags)if(!V3.tags[id].dataset.live){V3.tags[id].remove();delete V3.tags[id];}
  const nd=$('#needs');
  if(nd){const so=list.find(L=>L.a===sel);if(so&&!V3.build&&!$('#ring').classList.contains('open')){nd.style.display='';nd.style.transform='translate('+so.x.toFixed(0)+'px,'+(V3.selTagY-22).toFixed(0)+'px) translate(-50%,-100%)';}else nd.style.display='none';}
  const rg=$('#ring');if(rg&&rg.classList.contains('open')&&sel){const p=agHead(sel);const o=V3.agents.get(sel);const c=o?proj(o.root.position.x,o.root.position.y+.3*o.sc,o.root.position.z):p;rg.style.transform='translate('+c.x.toFixed(0)+'px,'+c.y.toFixed(0)+'px)';}
  if(V3.marks)V3.marks.forEach(m=>{const p=m.at();m.el.style.transform='translate('+p.x.toFixed(0)+'px,'+p.y.toFixed(0)+'px) translate(-50%,-100%)';});
}
function fx3(html,cls,x,y,ms,delay){const L=$('#labels3d');if(!L)return;const e=document.createElement('div');e.className='fx3 '+cls;e.innerHTML=html;e.style.left=x.toFixed(0)+'px';e.style.top=y.toFixed(0)+'px';if(delay)e.style.animationDelay=delay+'s';L.appendChild(e);setTimeout(()=>e.remove(),ms||1800);}
function overlaySvg(html,from,to,ms){
  const m=/^\s*<g transform="translate\(([-\d.]+) ([-\d.]+)\)(?: scale\(([-\d.]+)\))?(?: rotate\(([-\d.]+)\))?">/.exec(html);
  let ax,ay,sc=1,body=html,rot='';
  if(from){ax=from.x;ay=from.y;}else if(m){ax=+m[1];ay=+m[2];sc=m[3]?+m[3]:1;rot=m[4]?' rotate('+m[4]+')':'';body=html.slice(m[0].length).replace(/<\/g>\s*$/,'');}else return;
  const k=pxPerTile(ax,ay)/40*1.25,L=$('#labels3d');const sv=document.createElementNS(NS,'svg');sv.setAttribute('class','ov3');sv.setAttribute('width','240');sv.setAttribute('height','240');sv.setAttribute('viewBox','-120 -120 240 240');
  sv.innerHTML='<g transform="scale('+(sc*k).toFixed(3)+')'+rot+'">'+body+'</g>';L.appendChild(sv);
  const put=(x,y)=>{const p=projSvg(x,y,0);sv.style.transform='translate('+(p.x-120).toFixed(0)+'px,'+(p.y-120).toFixed(0)+'px)';};
  if(!to){put(ax,ay);setTimeout(()=>sv.remove(),ms);return;}
  const t0=performance.now();(function step(now){const p=Math.min(1,(now-t0)/ms),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;put(from.x+(to.x-from.x)*e,from.y+(to.y-from.y)*e-Math.sin(p*Math.PI)*36);if(p<1)requestAnimationFrame(step);else setTimeout(()=>sv.remove(),60);})(t0);
}
function prop3D(kind,x,y){const g=V3.prop;while(g.children.length)g.remove(g.children[0]);if(!kind)return;const q=UV(x,y);g.position.set(q[0],0,q[1]);
  if(kind==='bottle'){g.add(cyl('#ffffff',.08,.08,.3,0,.15,0,12));g.add(cyl('#f6ecc4',.065,.065,.2,0,.13,0,12));g.add(cyl('#e9a3ad',.04,.05,.1,0,.35,0,10));}
  else if(kind==='hay'){g.add(ell('#e6c966',.28,.1,.2,0,.08,0));}
  else{const c=cone('#e07a2f',.06,.3,0,.06,0,10);c.rotation.z=Math.PI/2;g.add(c);g.add(cone('#3f9a3a',.03,.12,-.2,.08,0,5));}}
