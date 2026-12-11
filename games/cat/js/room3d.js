'use strict';
/* The 3D room built with three.js: cats, furniture, camera, tags and needs. */
/* ---------- 3D room (three.js) ---------- */
let T3=window.THREE;
const S3=100;
function V3(U,V,h){return new T3.Vector3(U/S3,(h||0)/S3,V/S3);}
function WX(x,y,h){const p=toUV(x,y);return V3(p.U,p.V,h);}
const R3={ok:false,key:'',cats:{},balls:{},toys:{},toyAnim:{},fx:[],items:{},prop:null,propKind:'',propAt:null};
const MC={};
function mat(c,o){const k=c+'|'+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new T3.MeshLambertMaterial(Object.assign({color:c},o||{})));}
function mk(geo,m,x,y,z){const o=new T3.Mesh(geo,typeof m==='string'?mat(m):m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;return o;}
function bx(w,h,d,m,x,y,z){return mk(new T3.BoxGeometry(w,h,d),m,x,(y||0)+h/2,z);}
function cy(rt,rb,h,m,x,y,z,seg,open){return mk(new T3.CylinderGeometry(rt,rb,h,seg||24,1,!!open),m,x,(y||0)+h/2,z);}
function sp(r,m,x,y,z,seg){return mk(new T3.SphereGeometry(r,seg||20,Math.max(8,Math.round((seg||20)*.7))),m,x,y,z);}
function cone(r,h,m,x,y,z,seg){return mk(new T3.ConeGeometry(r,h,seg||16),m,x,y,z);}
function tor(r,t,m,x,y,z){return mk(new T3.TorusGeometry(r,t,10,28),m,x,y,z);}
function grp(x,y,z){const g=new T3.Group();g.position.set(x||0,y||0,z||0);return g;}
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
function dispose(o){o.traverse(n=>{if(n.geometry&&!n.geometry.userData.keep)n.geometry.dispose();[].concat(n.material||[]).forEach(m=>{if(m.userData&&m.userData.own){if(m.map&&m.map!==GLB.tex)m.map.dispose();m.dispose();}});});}
function own(m){m.userData.own=true;return m;}
function texMat(t){return own(new T3.MeshLambertMaterial({map:t}));}

/* --- the cat, built from soft round shapes --- */
const POSE_BASE={by:.5,bx:0,br:0,sy:1,hx:.5,hy:.84,hr:0,fx:.26,fy:.42,fl:0,kx:-.26,ky:.42,bl:0,lg:1,tc:.5,eye:1,roll:0};
const POSE3={
  stand:{},
  walk:{},
  sit:{by:.5,bx:-.14,br:.85,hx:.2,hy:1.08,hr:.12,fx:.14,fy:.44,kx:-.34,ky:.2,bl:1.5,lg:.9,tc:-.25},
  sleep:{by:.26,sy:.78,hx:.48,hy:.3,hr:-.35,fx:.3,fy:.13,fl:1.5,kx:-.3,ky:.13,bl:1.5,lg:.6,tc:-.7,eye:.1},
  lie:{by:.26,sy:.8,hx:.48,hy:.36,hr:-.1,fx:.3,fy:.13,fl:1.5,kx:-.3,ky:.13,bl:1.5,lg:.6,tc:-.6,eye:.7},
  reach:{by:.68,bx:-.12,br:1.05,hx:.16,hy:1.28,hr:.25,fx:.14,fy:.98,fl:2.5,kx:-.3,ky:.42,tc:.2},
  pounce:{by:.32,br:-.18,sy:.95,hx:.56,hy:.46,hr:.1,fx:.34,fy:.3,fl:.9,kx:-.3,ky:.4,bl:.3,lg:.85,tc:.9},
  stretch:{by:.36,br:-.32,hx:.62,hy:.34,hr:.25,fx:.42,fy:.26,fl:1.2,kx:-.3,ky:.46,lg:1.05,tc:1.1,eye:.4},
  leap:{by:.5,br:.15,hx:.54,hy:.86,hr:.1,fl:1.1,bl:-1.1,tc:.9},
  roll:{by:.3,sy:.85,hx:.5,hy:.34,fy:.3,ky:.3,lg:.8,tc:.3,eye:.5,roll:1}
};
for(const k in POSE3)POSE3[k]=Object.assign({},POSE_BASE,POSE3[k]);
function furTex(f){
  return ctex(128,64,(g,w,h)=>{
    g.fillStyle=f.base;g.fillRect(0,0,w,h);
    if(f.patches){[[20,22,18,13],[70,16,16,12],[104,30,15,11],[44,40,14,9],[92,8,12,8]].forEach((p,i)=>{g.fillStyle=f.patches[i%f.patches.length];g.beginPath();g.ellipse(p[0],p[1],p[2],p[3],i,0,Math.PI*2);g.fill();});}
    if(f.stripe){g.fillStyle=f.stripe;for(let i=0;i<12;i++){const x=i*w/12+2;g.beginPath();g.moveTo(x,0);g.lineTo(x+4,0);g.lineTo(x+2.5,h*.6);g.lineTo(x+1,h*.6);g.fill();}}
    g.fillStyle=f.belly;g.fillRect(0,h*(f.tux?.66:.8),w,h);
  });
}
function tagGeo(shape){
  const s=new T3.Shape();
  if(shape==='heart'){s.moveTo(0,-.55);s.bezierCurveTo(-.95,.1,-.5,.85,0,.38);s.bezierCurveTo(.5,.85,.95,.1,0,-.55);}
  else if(shape==='star'){for(let i=0;i<10;i++){const r=i%2?.42:1,a=Math.PI/2+i*Math.PI/5;if(i)s.lineTo(r*Math.cos(a),r*Math.sin(a));else s.moveTo(r*Math.cos(a),r*Math.sin(a));}}
  else if(shape==='fish'){s.moveTo(-.8,0);s.quadraticCurveTo(0,.62,.45,0);s.lineTo(.95,.42);s.lineTo(.95,-.42);s.lineTo(.45,0);s.quadraticCurveTo(0,-.62,-.8,0);}
  else return new T3.SphereGeometry(.62,12,10);
  return new T3.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});
}
function makeCat(furKey,look,o){
  o=o||{};const f=FURS[furKey]||FURS.grey;
  const fm=texMat(furTex(f)),belly=mat(f.belly),pink=mat('#ef9fb0'),dark=mat('#1d1a26'),white=mat('#ffffff');
  const paw=(f.tux||f.patches&&f.base==='#f4f1ea')?belly:mat(f.base);
  const root=grp(),rollG=grp(0,.3,0),inner=grp(0,-.3,0);root.add(rollG);rollG.add(inner);
  const body=grp();inner.add(body);
  const torso=sp(.5,fm,0,0,0,24);torso.scale.set(1,.62,o.preg?.78:.6);if(o.preg)torso.scale.y=.7;body.add(torso);
  const chest=sp(.28,belly,.3,-.06,0);chest.scale.set(.8,.95,.95);body.add(chest);
  const tail=[];let par=grp(-.44,.08,0);body.add(par);
  for(let i=0;i<6;i++){const seg=grp(i?-.12:0,0,0);const r=.06-i*.004,tm=i>3&&f.stripe&&i%2?mat(f.stripe):mat(i===5&&(furKey==='ginger'||furKey==='tuxedo')?f.belly:f.base);seg.add(sp(r,tm,0,0,0,10));const tb=mk(new T3.CylinderGeometry(r*.95,r,.13,10),tm,-.065,0,0);tb.rotation.z=Math.PI/2;seg.add(tb);if(i===5)seg.add(sp(r*.95,tm,-.13,0,0,10));par.add(seg);tail.push(seg);par=seg;}
  const head=grp();inner.add(head);
  const hs=o.kid?1.22:1;head.scale.setScalar(hs);
  const skull=sp(.34,fm,0,0,0,24);skull.scale.set(.95,.9,1.05);head.add(skull);
  const muz=sp(.13,belly,.26,-.1,0);muz.scale.set(.75,.7,1.35);head.add(muz);
  head.add(sp(.045,pink,.355,-.03,0,10));
  const eyes=[];
  [-1,1].forEach(s=>{
    const e=sp(.07,dark,.27,.06,.13*s,12);e.scale.set(.55,1,1);head.add(e);eyes.push(e);
    const hl=sp(.022,white,.305,.09,.12*s,8);e.add(hl);hl.position.set(.06,.04,-.01*s);
    const ear=cone(.12,.24,mat(f.patches&&s>0?f.patches[0]:f.base),.0,.3,.17*s,4);ear.rotation.x=s*.32;ear.rotation.y=Math.PI/4;head.add(ear);
    const ein=cone(.07,.15,pink,.03,.27,.165*s,4);ein.rotation.x=s*.32;ein.rotation.y=Math.PI/4;head.add(ein);
    const blush=sp(.05,mat('#f4a3b4',{transparent:true,opacity:.75}),.24,-.08,.21*s,10);blush.scale.set(.4,.7,1);head.add(blush);
  });
  const legs=[];
  for(let i=0;i<4;i++){const p=grp();const l=cy(.07,.075,.36,mat(f.base),0,-.36,0,12);p.add(l);const pw=sp(.085,paw,.02,-.38,0,12);pw.scale.set(1.25,.7,1);p.add(pw);inner.add(p);legs.push(p);}
  const hit=new T3.Mesh(new T3.SphereGeometry(.75,8,6),new T3.MeshBasicMaterial({visible:false}));hit.position.y=.6;root.add(hit);
  const c={root:root,rollG:rollG,inner:inner,body:body,torso:torso,head:head,eyes:eyes,legs:legs,tail:tail,cur:Object.assign({},POSE3.sit),yaw:-Math.PI/4,yawT:-Math.PI/4,blink:0,hit:hit};
  dressCat(c,look);poseCat(c,'sit',0,1,false,0);
  return c;
}
function dressCat(c,l){
  if(!l)return;
  let hw=grp();const bw=grp();c.head.add(hw);c.body.add(bw);
  const G=c.glb;/* the model cat's neck is straight below its head, so its collar is a flat ring */
  if(l.outfit&&l.outfit.kind==='bandana'){const b=G?cone(.22,.3,l.outfit.color,.1,-.4,0,3):cone(.2,.3,l.outfit.color,.02,-.36,0,3);b.rotation.z=Math.PI;b.rotation.y=Math.PI/2;b.scale.set(1,1,.4);hw.add(b);}
  const nk=G?[-.08,-.3,1.3,.15,-.4]:[-.1,-.24,1,.04,-.42];
  if(l.collar){const t=tor(.19,.035,l.collar,nk[0],nk[1],0);t.scale.setScalar(nk[2]);if(G){t.rotation.x=Math.PI/2;t.rotation.y=.3;}else{t.rotation.y=Math.PI/2;t.rotation.x=.35;}hw.add(t);}
  if(l.tag){const g=mk(tagGeo(l.tag.shape),l.tag.color,nk[3],nk[4],0);g.scale.setScalar(.085);g.rotation.y=Math.PI/2;hw.add(g);}
  const o=l.outfit;if(!o)return;
  if(G&&(o.kind==='bow'||o.kind==='hat')){const top=o.kind==='hat'?grp(0,-.04,0):grp(.06,.01,-.03);hw.add(top);hw=top;}
  if(o.kind==='bow'){[-1,1].forEach(s=>{const k=cone(.08,.14,o.color,-.04,.32,.12+s*.08,4);k.rotation.x=s*Math.PI/2;hw.add(k);});hw.add(sp(.04,mat(shade(o.color,.8)),-.04,.32,.12,8));}
  if(o.kind==='hat'){const h=cone(.13,.34,o.color,-.03,.46,0);h.rotation.z=.15;hw.add(h);hw.add(sp(.05,'#ffffff',-.06,.64,0,10));const br=tor(.12,.025,'#ffffff',-.02,.3,0);br.rotation.x=Math.PI/2;hw.add(br);}
  const band=(t0,t1,tex)=>{const m=mk(new T3.SphereGeometry(.53,28,12,0,Math.PI*2,t0*Math.PI,(t1-t0)*Math.PI),own(new T3.MeshLambertMaterial({map:tex,side:T3.DoubleSide})),0,0,0);m.rotation.z=Math.PI/2;c.torso.add(m);return m;};
  if(o.kind==='sweater')band(.3,.72,ctex(64,32,(g,w,h)=>{g.fillStyle=o.color;g.fillRect(0,0,w,h);g.fillStyle=shade(o.color,.8);for(let x=0;x<w;x+=6)g.fillRect(x,0,2,h);g.fillStyle=shade(o.color,.7);g.fillRect(0,0,w,4);g.fillRect(0,h-4,w,4);}));
  if(o.kind==='dress'){band(.22,.7,ctex(64,32,(g,w,h)=>{g.fillStyle=o.color;g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<14;i++){g.beginPath();g.arc((i*23)%w,(i*11)%h+3,2.4,0,7);g.fill();}}));
    const fr=mk(new T3.CylinderGeometry(.33,.42,.12,24,1,true),own(new T3.MeshLambertMaterial({color:o.color,side:T3.DoubleSide})),-.12,0,0);fr.rotation.z=Math.PI/2;c.torso.add(fr);}
  const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.42:r,a=-Math.PI/2+i*Math.PI/5;g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a));}g.closePath();g.fill();};
  if(o.kind==='shirt')band(.3,.72,ctex(64,32,(g,w,h)=>{g.fillStyle=o.color;g.fillRect(0,0,w,h);g.fillStyle=lite(o.color);for(let y=4;y<h;y+=10)g.fillRect(0,y,w,5);}));
  if(o.kind==='pyjamas')band(.2,.8,ctex(128,64,(g,w,h)=>{g.fillStyle=o.color;g.fillRect(0,0,w,h);g.fillStyle='#fffbe8';for(let i=0;i<18;i++)star(g,(i*37)%w+4,(i*13)%(h-14)+9,4.5);g.fillStyle=shade(o.color,.75);g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5);}));
  if(o.kind==='flowers'){band(.22,.7,ctex(128,64,(g,w,h)=>{g.fillStyle=o.color;g.fillRect(0,0,w,h);g.fillStyle=lite(o.color);for(let x=0;x<w;x+=8){g.beginPath();g.arc(x+4,h-3,4,0,7);g.fill();g.beginPath();g.arc(x+4,3,4,0,7);g.fill();}for(let i=0;i<20;i++){const fx=(i*29)%w+5,fy=(i*11)%(h-22)+11;g.fillStyle='#fff4f8';for(let k=0;k<5;k++){g.beginPath();g.arc(fx+Math.cos(k*1.26)*3.2,fy+Math.sin(k*1.26)*3.2,2.3,0,7);g.fill();}g.fillStyle='#f3b354';g.beginPath();g.arc(fx,fy,1.8,0,7);g.fill();}}));
    const fr=mk(new T3.CylinderGeometry(.33,.46,.15,24,1,true),own(new T3.MeshLambertMaterial({color:lite(o.color),side:T3.DoubleSide})),-.13,0,0);fr.rotation.z=Math.PI/2;c.torso.add(fr);}
}
function poseCat(c,pose,ph,k,walking,t){
  const P=POSE3[pose]||POSE3.sit,L=c.cur;
  for(const key in P)L[key]+= (P[key]-L[key])*k;
  c.body.position.set(L.bx,L.by,0);c.body.rotation.z=L.br;c.body.scale.y=L.sy;
  c.head.position.set(L.hx,L.hy,0);c.head.rotation.z=L.hr;c.head.rotation.x=pose==='sit'||pose==='stand'?Math.sin(t*.7)*.08:0;
  const sw=walking?Math.sin(ph):0,a=walking?.6:0;
  c.legs[0].position.set(L.fx,L.fy,.15);c.legs[1].position.set(L.fx,L.fy,-.15);c.legs[2].position.set(L.kx,L.ky,.15);c.legs[3].position.set(L.kx,L.ky,-.15);
  c.legs[0].rotation.z=L.fl+a*sw;c.legs[1].rotation.z=L.fl-a*sw;c.legs[2].rotation.z=L.bl-a*sw;c.legs[3].rotation.z=L.bl+a*sw;
  if(pose==='roll'){const p=Math.sin(t*9)*.5;c.legs.forEach((l,i)=>{l.rotation.z+=i%2?p:-p;});}
  c.legs.forEach(l=>{l.scale.y=L.lg;});
  const swayAmp=pose==='sleep'?.08:.35;
  c.tail.forEach((s,i)=>{s.rotation.z=(i?L.tc*.42:L.tc*.6+.5);s.rotation.y=Math.sin(t*1.6-i*.5)*swayAmp*(i?.5:1);});
  c.rollG.rotation.x=L.roll*Math.PI;
  c.blink-=k/10;if(c.blink<=0&&Math.random()<.004)c.blink=.15;
  const e=c.blink>0?.1:L.eye;c.eyes.forEach(m=>{m.scale.y=e;});
}

/* --- the real cat: "Cartoon Cat" by PolyOne Studio (CC-BY 4.0, assets/models/cat.glb with its painted face in
   cat.jpg). The file has a skeleton but no animations, so every move is coded here on its bones: idle, walk, run,
   eat and jump, plus the poses (sit, groom, sleep, lie, scratch, pounce, stretch, roll over). Coats repaint the fur
   in a shader and keep the painted face. Kittens use the same model with a bigger head. Until the files load, or
   if they never do, the round cat above is used. --- */
const GLB={cat:null,tex:null,mats:{},furn:{},tried:false};
const CAT_GS=.98;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
function loadModels(){
  if(GLB.tried||!T3)return;GLB.tried=true;
  (T3.GLTFLoader?Promise.resolve():loadScript('GLTFLoader.js')).then(()=>{
    if(!T3.GLTFLoader)return;const L=new T3.GLTFLoader();
    L.load('assets/models/cat.glb',g=>{new T3.TextureLoader().load('assets/models/cat.jpg',tex=>{try{prepCat(g,tex);}catch(e){GLB.cat=null;}},undefined,()=>{});},undefined,()=>{});
    loadFurniture(L);
  },()=>{});
}
function prepCat(g,tex){
  let mesh=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;});
  mesh.geometry.userData.keep=true;mesh.material.dispose();
  tex.anisotropy=4;GLB.tex=tex;GLB.cat=g;
  if(typeof R3!=='undefined'&&R3.cats)for(const id in R3.cats)R3.cats[id].key='';
}
/* The painted texture has grey-brown fur, cream muzzle, chest and paws, and a dark face, eyes and orange ears and
   pads. Fur takes the coat (stripes for tabbies, patches for calico and tortie) and keeps the painted shading;
   cream takes the belly colour; everything else stays as painted. uShut closes the eyes (sleep and blinks): the
   two eye islands of the texture get fur with a little curved line. */
const COAT_GLSL='uniform vec3 cBase,cStripe,cBelly,cP1,cP2,cFlags;\nuniform float uShut;\nvarying vec3 vCat;\n'+
  'vec3 catCoat(vec3 t,vec2 uv){\n float l=dot(t,vec3(.3,.59,.11)),mx=max(t.r,max(t.g,t.b)),sat=mx-min(t.r,min(t.g,t.b)),yel=(t.r+t.g)*.5-t.b;\n'+
  ' float keep=max(1.0-smoothstep(.2,.3,l),smoothstep(.3,.38,t.r-t.b));\n'+
  ' keep=max(keep,smoothstep(.88,.95,l)*(1.0-smoothstep(.02,.06,sat)));\n'+
  ' float cr=smoothstep(.15,.19,yel)*smoothstep(.76,.84,l);\n'+
  ' vec3 c=cBase,p=vCat;\n'+
  ' if(cFlags.z>.5)cr=max(cr,step(.22,p.z)*step(abs(p.x),.2)*step(.1,p.y)*step(p.y,.6)*smoothstep(.2,.3,l));\n'+
  ' else if(dot(cBase,vec3(.3,.59,.11))<.3)cr*=step(.2,p.y);\n'+
  ' if(cFlags.x>.5){float s=sin(p.z*24.0+sin(p.x*9.0)*.8+p.y*5.0);c=mix(c,cStripe,smoothstep(.3,.55,s)*step(.2,p.y));}\n'+
  ' if(cFlags.y>.5){float a=sin(p.x*7.5+1.3)*sin(p.z*6.3+.4)+.5*sin(p.y*9.0+p.z*3.0),b=sin(p.x*5.4-2.0)*sin(p.z*8.6+1.1)+.5*sin(p.y*6.8-p.x*4.5);c=mix(c,cP1,step(.5,a));c=mix(c,cP2,step(.6,b)*(1.0-step(.5,a)));}\n'+
  ' vec3 fur=c*clamp(l/.66,.5,1.22),bel=cBelly*clamp(l/.92,.72,1.04);\n'+
  ' vec3 o=mix(mix(fur,bel,cr),t,keep);\n'+
  ' vec2 d=uv-vec2(uv.x<.5?.115:.89,.89);\n'+
  ' if(uShut>.01&&abs(d.x)<.09&&abs(d.y)<.09){float ln=(1.0-smoothstep(.008,.014,abs(d.y+.01-4.0*d.x*d.x)))*step(abs(d.x),.06);o=mix(o,mix(c*.95,vec3(.17,.12,.09),ln),uShut);}\n'+
  ' return o;\n}\n';
/* One material per cat, so each can close its own eyes; the coat colours are shared per coat. */
function coatMat(fk){
  const f=FURS[fk]||FURS.grey,p=f.patches||[f.base,f.base];
  const U=GLB.mats[fk]||(GLB.mats[fk]={cBase:{value:new T3.Color(f.base)},cStripe:{value:new T3.Color(f.stripe||f.base)},cBelly:{value:new T3.Color(f.belly)},cP1:{value:new T3.Color(p[0])},cP2:{value:new T3.Color(p[1]||p[0])},cFlags:{value:new T3.Vector3(f.stripe?1:0,f.patches?1:0,f.tux?1:0)}});
  const m=own(new T3.MeshLambertMaterial({skinning:true,map:GLB.tex})),shut={value:0};m.userData.shut=shut;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uShut:shut});
    sh.vertexShader='varying vec3 vCat;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvCat=position;');
    sh.fragmentShader=COAT_GLSL+sh.fragmentShader.replace('#include <map_fragment>','vec4 texelColor=texture2D(map,vUv);diffuseColor.rgb=catCoat(texelColor.rgb,vUv);');};
  return m;
}
/* A copy of the model with its own skeleton (three.js SkeletonUtils.clone, in short). */
function cloneSkinned(src){
  const cl=src.clone(true),a=[],b=[];src.traverse(n=>a.push(n));cl.traverse(n=>b.push(n));
  b.forEach((n,i)=>{if(!n.isSkinnedMesh)return;const s=a[i];n.skeleton=s.skeleton.clone();n.skeleton.bones=s.skeleton.bones.map(x=>b[a.indexOf(x)]);n.bind(n.skeleton,s.bindMatrix);});
  return cl;
}
/* The box around the vertices that mostly follow the given bones, in the model's own space. */
function boneBox(mesh,list){
  const g=mesh.geometry,P=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ids=list.map(b=>mesh.skeleton.bones.indexOf(b)),box=new T3.Box3(),v=new T3.Vector3();
  for(let i=0;i<P.count;i++){let w=0;for(let j=0;j<4;j++)if(ids.indexOf(si.array[i*4+j])>=0)w+=sw.array[i*4+j];if(w>.5)box.expandByPoint(v.fromBufferAttribute(P,i));}
  return box;
}
/* A group on a bone, lined up with the cat's own frame (x forward, y up), at a point of that frame. */
function anchorOn(bone,ref,pos,k){
  const want=new T3.Matrix4().compose(pos,new T3.Quaternion(),new T3.Vector3(k,k,k)).premultiply(ref.matrixWorld);
  const loc=new T3.Matrix4().copy(bone.matrixWorld).invert().multiply(want),a=new T3.Group();loc.decompose(a.position,a.quaternion,a.scale);bone.add(a);return a;
}
function makeCatGLB(fk,look,o){
  o=o||{};
  const root=grp(),rollG=grp(0,.3,0),inner=grp(0,-.3,0),hip=grp(),mdl=grp(),sc=cloneSkinned(GLB.cat.scene),B={};let mesh=null;
  root.add(rollG);rollG.add(inner);inner.add(hip);hip.add(mdl);mdl.add(sc);mdl.rotation.y=Math.PI/2;mdl.scale.setScalar(CAT_GS);
  sc.traverse(n=>{if(n.isSkinnedMesh)mesh=n;if(n.isBone)B[n.name.replace('Cat_','')]=n;});
  mesh.material=coatMat(fk);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
  const inIn=(v)=>inner.worldToLocal(sc.localToWorld(v.clone()));
  root.updateMatrixWorld(true);
  const all=new T3.Box3().setFromBufferAttribute(mesh.geometry.attributes.position);
  const ctr=inIn(all.getCenter(new T3.Vector3()));mdl.position.x=-ctr.x;
  root.updateMatrixWorld(true);
  /* sit and stretch turn the body around the top of the back legs */
  const hb=B.RightUpLeg.getWorldPosition(new T3.Vector3()),hp=inner.worldToLocal(hb);hp.x-=.04;hp.y-=.08;
  hip.position.set(hp.x,hp.y,0);mdl.position.x-=hp.x;mdl.position.y-=hp.y;
  root.updateMatrixWorld(true);
  /* the whole head is skinned to the Neck bone (Head only carries the ears), so the head turns and grows on Neck */
  const headB=boneBox(mesh,[B.Neck]),hc=inIn(headB.getCenter(new T3.Vector3())),hsz=headB.getSize(new T3.Vector3());
  const head=anchorOn(B.Neck,inner,hc,hsz.x*CAT_GS/2/.36);
  const bodyB=boneBox(mesh,[B.Root,B.Spine,B.Spine1,B.Spine2]),bc=inIn(bodyB.getCenter(new T3.Vector3())),bsz=bodyB.getSize(new T3.Vector3());
  const body=anchorOn(B.Spine1,inner,bc,1),torso=grp();body.add(torso);torso.scale.set(bsz.z*CAT_GS/1.06,bsz.y*CAT_GS/.9,bsz.x*CAT_GS/.9);
  if(o.kid)B.Neck.scale.multiplyScalar(1.22);
  const bones=Object.keys(B).map(k=>B[k]);bones.forEach(b=>{b.userData.q0=b.quaternion.clone();b.userData.s0=b.scale.clone();});
  const hit=new T3.Mesh(new T3.SphereGeometry(.75,8,6),new T3.MeshBasicMaterial({visible:false}));hit.position.y=.5;root.add(hit);
  const c={glb:true,root:root,rollG:rollG,inner:inner,hip:hip,hipY:hp.y,body:body,torso:torso,head:head,eyes:[],legs:[],tail:[],B:B,bones:bones,
    shut:mesh.material.userData.shut,cur:Object.assign({},GPOSE.sit),gait:0,ph:Math.random()*6,yaw:-Math.PI/4,yawT:-Math.PI/4,blink:0,ear:0,hit:hit};
  dressCat(c,look);poseGLB(c,'sit',{},0,0,false);
  return c;
}
/* Bone poses, in the cat's own frame: pitch lifts the nose (turning on the back hips), fl/bl swing the front and back
   legs forward, fk/bk bend the lower legs, head nods up, tail lowers (negative lifts it), roll turns her belly up. */
const GPOSE_BASE={pitch:0,lift:0,fl:0,fk:0,fls:1,bl:0,bk:0,bls:1,head:0,hyaw:0,htilt:0,tail:-.35,tyaw:0,roll:0,curl:0,spine:0,shut:0};
const GPOSE={stand:{},
  eat:{pitch:-.18,lift:.05,fl:-.18,bl:.3,head:-.55,tail:-.2},
  leap:{fl:.95,fk:-.3,bl:-.95,bk:.3,head:.15,tail:.1},
  sit:{pitch:.55,lift:-.15,fl:-.6,fls:1.25,bl:1.45,bk:-1.45,head:-.55,tail:-.05,tyaw:.9},
  groom:{pitch:.55,lift:-.15,fl:-.6,fls:1.25,bl:1.45,bk:-1.45,head:-.75,hyaw:.5,tail:-.05,tyaw:.9,shut:.7},
  sleep:{lift:-.11,fl:1.35,fk:-.4,bl:-1.3,bk:.3,head:-.25,hyaw:.7,htilt:.35,tail:1.0,tyaw:1.6,curl:1,spine:.4,shut:1},
  lie:{lift:-.115,fl:1.35,fk:-.3,bl:-1.3,bk:.3,head:.05,tail:1.0,tyaw:1.2},
  reach:{pitch:1.0,lift:-.01,fl:.3,bl:-.75,bk:.2,head:-.65,tail:-.2},
  pounce:{lift:-.025,fl:.7,fk:-.3,bl:-.3,bk:.6,head:-.1,tail:.4},
  stretch:{pitch:-.3,lift:.04,fl:1.2,bl:-.1,head:.35,tail:-.7,shut:.6},
  roll:{lift:0,fl:.4,bl:-.4,head:.2,tail:1.3,roll:.5}};
for(const k in GPOSE)GPOSE[k]=Object.assign({},GPOSE_BASE,GPOSE[k]);
const AX={x:null,y:null,z:null},_q1=[],_qv=[];
function rotB(c,b,ax,ang){
  if(!b||!ang)return;if(!AX.x){AX.x=new T3.Vector3(1,0,0);AX.y=new T3.Vector3(0,1,0);AX.z=new T3.Vector3(0,0,1);_q1[0]=new T3.Quaternion();_q1[1]=new T3.Quaternion();_qv[0]=new T3.Vector3();}
  const qi=_q1[0],qp=_q1[1],v=_qv[0];c.inner.getWorldQuaternion(qi);b.parent.getWorldQuaternion(qp);
  v.copy(AX[ax]).applyQuaternion(qi).applyQuaternion(qp.invert()).normalize();b.quaternion.premultiply(qi.setFromAxisAngle(v,ang));
}
function poseGLB(c,pose,a,dt,t,walking){
  c.bones.forEach(b=>{b.quaternion.copy(b.userData.q0);b.scale.copy(b.userData.s0);});
  const spd=a.step&&a.step.speed||1,spin=!!(a.step&&a.step.spin),move=walking||spin,run=spin||walking&&spd>=1.6;
  const P=GPOSE[move?'stand':pose]||GPOSE.stand,L=c.cur,kk=dt?Math.min(1,dt*10):1;for(const key in P)L[key]+=(P[key]-L[key])*kk;
  c.gait+=((move?1:0)-c.gait)*(dt?Math.min(1,dt*8):1);c.ph+=dt*(run?15:Math.max(6,Math.min(13,spd*8.5)));
  const g=c.gait,s=Math.sin(c.ph),s2=Math.sin(c.ph+(run?2.2:Math.PI)),up=Math.max(0,Math.cos(c.ph)),up2=Math.max(0,Math.cos(c.ph+(run?2.2:Math.PI)));
  const A=(run?.75:.5)*g,bob=g*(run?.05:.022)*(1-Math.cos(2*c.ph))*.5;
  /* breathing and a slow look around while standing still */
  const idle=(1-g)*(pose==='stand'||pose==='sit'?1:0),br=Math.sin(t*(pose==='sleep'?1.6:2.4));
  c.hip.rotation.set(0,pose==='pounce'?Math.sin(t*13)*.1:0,L.pitch+(run?Math.sin(c.ph)*.1*g:0));c.hip.position.y=c.hipY+L.lift+bob;
  c.hip.scale.y=1+(L.curl*.03+.012)*br;c.rollG.rotation.x=L.roll*Math.PI;
  const B=c.B,pad=pose==='roll'?Math.sin(t*9)*.5:0,lick=pose==='groom'?.25+.2*Math.sin(t*6):0,munch=pose==='eat'?Math.sin(t*9)*.09:0;
  /* walk: diagonal legs together; run: a bounding gallop, front pair then back pair */
  const fL=run?s:s,fR=run?s:-s,bL=run?s2:-s,bR=run?s2:s,uL=run?up:up,uR=run?up:Math.max(0,-Math.cos(c.ph)),vL=run?up2:Math.max(0,-Math.cos(c.ph)),vR=run?up2:up;
  rotB(c,B.LeftArm,'z',L.fl+A*fL-pad+(pose==='groom'?1.4:0));rotB(c,B.RightArm,'z',L.fl+A*fR+pad);
  rotB(c,B.LeftForeArm,'z',L.fk-g*.7*uL-(pose==='groom'?1.1:0));rotB(c,B.RightForeArm,'z',L.fk-g*.7*uR);
  rotB(c,B.LeftUpLeg,'z',L.bl+A*bL+pad);rotB(c,B.RightUpLeg,'z',L.bl+A*bR-pad);
  rotB(c,B.LeftLeg,'z',L.bk+g*.5*vL);rotB(c,B.RightLeg,'z',L.bk+g*.5*vR);
  if(L.fls!==1){B.LeftArm.scale.y*=L.fls;B.RightArm.scale.y*=L.fls;}if(L.bls!==1){B.LeftUpLeg.scale.y*=L.bls;B.RightUpLeg.scale.y*=L.bls;}
  rotB(c,B.Spine1,'y',L.spine);rotB(c,B.Spine2,'y',L.spine);
  const look=idle*(Math.sin(t*.37)*.3+Math.sin(t*.91)*.1);
  rotB(c,B.Neck,'x',L.htilt);rotB(c,B.Neck,'y',L.hyaw+look);rotB(c,B.Neck,'z',L.head-lick+munch+idle*Math.sin(t*.7)*.05+g*Math.sin(2*c.ph)*.04);
  /* an ear flick now and then */
  c.ear-=dt;if(c.ear<-4-Math.random()*20)c.ear=.25;const ef=c.ear>0?Math.sin(c.ear*25)*.35:0;
  rotB(c,B.LeftEar,'x',ef);
  /* blinks now and then, eyes shut for sleep and grooming */
  c.blink-=dt;if(c.blink<-2-Math.random()*6)c.blink=.14;c.shut.value=Math.max(L.shut,c.blink>0?1:0);
  const sway=pose==='sleep'?.05:move?.18:.3,tl=[B.Tail,B.Tail1,B.Tail2,B.Tail3];
  tl.forEach((b,i)=>{rotB(c,b,'z',L.tail*(i?.22:.45));rotB(c,b,'y',(i?0:L.tyaw*.55)+(i?L.tyaw*.15:0)+Math.sin(t*1.6-i*.6)*sway*(i?.45:.6));});
}

/* --- furniture --- */
/* Kenney furniture, food and holiday kits (CC0). Each entry: file, which side to fit (x, y or z), its size, and a
   turn so the front faces into the room. Until a file loads, or if it fails, the coded piece is used. */
const FURN={lamp:['furniture/lampRoundFloor','y',1.4,0],wardrobe:['furniture/bookcaseClosedDoors','y',1.3,Math.PI/2],
  basket:['furniture/cardboardBoxOpen','x',.56,0],kitchen:['furniture/kitchenCabinetDrawer','y',.67,Math.PI/2],
  rug:['furniture/rugRound','x',2.12,0],plant:['furniture/pottedPlant','y',.44,0],
  bowl:['food/bowl','x',.44,0],milk:['food/carton','y',.2,Math.PI/2],sack:['food/bag','y',.27,Math.PI/2],parcel:['holiday/present-a-cube','x',.34,0]};
function loadFurniture(L){
  let left=0;const done=()=>{if(--left)return;if(Object.keys(GLB.furn).length&&typeof R3!=='undefined'){R3.key='';try{render();}catch(e){}}};
  Object.keys(FURN).forEach(k=>{left++;L.load('assets/models/'+FURN[k][0]+'.glb',g=>{g.scene.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;n.geometry.userData.keep=true;}});GLB.furn[k]=g.scene;done();},undefined,done);});
}
/* A sized copy of a loaded piece, standing on the floor and centred, or null if it is not loaded. */
function furn(k){
  const src=GLB.furn[k];if(!src)return null;const f=FURN[k],m=src.clone(true),g=grp(),w=grp();
  m.rotation.y=f[3];w.add(m);w.updateMatrixWorld(true);
  const bb=new T3.Box3().setFromObject(w),sz=bb.getSize(new T3.Vector3()),c=bb.getCenter(new T3.Vector3()),k2=f[2]/sz[f[1]];
  m.position.set(-c.x,-bb.min.y,-c.z);w.scale.setScalar(k2);g.add(w);g.userData.h=sz.y*k2;return g;
}
function itemGroup(id,U,V,r){const g=grp(U/S3,0,V/S3);g.rotation.y=-(r||0)*Math.PI/2;g.userData.item=id;return g;}
function lampModel(){const f=furn('lamp');if(f)return f;const g=grp();g.add(cy(.22,.24,.05,'#4a3a2e',0,0,0));g.add(cy(.03,.03,1.25,'#5b4a3c',0,.05,0,8));
  const sh=cy(.2,.34,.34,mat('#f3c06a',{emissive:'#a0661a',side:T3.DoubleSide}),0,1.18,0,24,true);sh.castShadow=false;g.add(sh);g.add(sp(.07,mat('#fff2c4',{emissive:'#fff0b0'}),0,1.24,0,10));return g;}
function postModel(){const g=grp();g.add(cy(.34,.36,.06,'#6f5238',0,0,0));
  const t=ctex(32,64,(c,w,h)=>{c.fillStyle='#c9a579';c.fillRect(0,0,w,h);c.fillStyle='#a37a4f';for(let y=0;y<h;y+=6)c.fillRect(0,y,w,2);});
  const p=mk(new T3.CylinderGeometry(.09,.09,.92,16),texMat(t),0,.52,0);g.add(p);g.add(cy(.26,.26,.07,'#8a6353',0,.98,0));g.add(sp(.06,'#ec8f9f',.14,.82,.08,10));g.add(cy(.006,.006,.2,'#f3e3b1',.14,.86,.08,4));return g;}
function bedModel(l){const g=grp();
  if(!l){const c='#b28a60',d='#9b7452';g.add(bx(.72,.04,.58,d,0,0,0));g.add(bx(.04,.22,.58,c,.34,0,0));g.add(bx(.04,.22,.58,c,-.34,0,0));g.add(bx(.72,.22,.04,c,0,0,.27));g.add(bx(.72,.22,.04,c,0,0,-.27));
    const cu=sp(.28,'#b58b6f',0,.08,0);cu.scale.set(1.1,.25,.9);g.add(cu);return g;}
  if(l===1){const t=tor(.42,.13,'#7a4e64',0,.14,0);t.rotation.x=Math.PI/2;g.add(t);g.add(cy(.44,.44,.1,'#5c3b4e',0,0,0,32));const cu=cy(.38,.38,.06,'#b58b6f',0,.08,0,32);g.add(cu);return g;}
  const t=tor(.5,.16,'#8a5a74',0,.18,0);t.rotation.x=Math.PI/2;g.add(t);g.add(cy(.52,.52,.12,'#6a4258',0,0,0,32));g.add(cy(.44,.44,.08,'#d9b8a0',0,.1,0,32));
  const pil=sp(.2,'#f1e2d3',-.16,.22,-.2);pil.scale.set(1.1,.4,.7);g.add(pil);const h=mk(tagGeo('heart'),'#ec8f9f',.3,.5,-.45);h.scale.setScalar(.1);g.add(h);return g;}
function litterModel(lvl){
  const c=[['#c9a579','#a8865c','#8c6c46'],['#b8c6d1','#97a8b5','#7d8f9c'],['#efeae3','#d6d0c8','#bdb6ad']][lvl||0];
  const g=grp(),a=.6,b=.72,h=lvl===2?.52:.46;
  g.add(bx(a,h,b,c[1],0,0,0));
  if(lvl===1){const roof=mk(new T3.CylinderGeometry(.42,.42,b+.04,3,1),c[0],0,h+.1,0);roof.rotation.x=Math.PI/2;roof.rotation.z=Math.PI/2;roof.scale.set(1,1,.62);g.add(roof);}
  else g.add(bx(a+.04,.03,b+.04,c[0],0,h,0));
  g.add(bx(.01,.34,.36,'#1a1626',a/2+.002,0,0));
  const sand=bx(.012,.05,.32,'#d8cbb3',a/2+.006,0,0);g.add(sand);g.userData.sand=sand;
  const lv=[];[-1,1].forEach(s=>{const d=bx(.03,.34,.18,c[0],a/2+.02,0,s*.09);d.userData.s=s;g.add(d);lv.push(d);d.add(sp(.02,c[2],.02,.0,-s*.06,8));});
  g.userData.leaves=lv;
  const pw=grp(0,h+.035,0);[[0,0,.06],[-.07,-.08,.03],[0,-.1,.03],[.07,-.08,.03]].forEach(q=>{const m=cy(q[2],q[2],.01,c[2],q[0],0,q[1],12);pw.add(m);});pw.rotation.y=Math.PI/2;if(lvl!==1)g.add(pw);
  if(lvl===2){g.userData.led=sp(.035,'#8ccba0',a/2+.01,.42,-.26,8);g.add(g.userData.led);}
  return g;}
function kitchenModel(s){
  const g=grp(),a=.52,b=1.24,h=.62;
  if(GLB.furn.kitchen)[-.31,.31].forEach(z=>{const f=furn('kitchen');f.position.z=z;f.scale.set(a/.52,1,1);g.add(f);});
  else{g.add(bx(a,h,b,'#9c7458',0,0,0));g.add(bx(a+.06,.05,b+.06,'#e3d6c3',0,h,0));
  [-.4,0,.4].forEach(z=>{g.add(bx(.02,.42,.36,'#b08766',a/2+.01,.08,z));g.add(sp(.022,'#f3e3b1',a/2+.04,.32,z+.12,8));});}
  const sacks=Math.min(4,Math.ceil((s.pantry||0)/10));
  for(let i=0;i<sacks;i++){const k=grp(0,h+.05,-.46+i*.22),f=furn('sack');if(f)k.add(f);else{const bag=bx(.16,.22,.12,'#c98b4e',0,0,0);k.add(bag);k.add(bx(.16,.03,.12,'#8a5a3a',0,.22,0));}g.add(k);}
  const milk=Math.min(4,s.inv.milk||0);
  for(let i=0;i<milk;i++){const f=furn('milk');if(f){f.position.set(-.1,h+.05,.38+i*.1);g.add(f);continue;}g.add(bx(.07,.15,.07,'#fbf7ef',-.1,h+.05,.38+i*.1));g.add(bx(.05,.04,.05,'#e9a3ad',-.1,h+.2,.38+i*.1));}
  if(!sacks){const t=ctex(128,48,(c,w,hh)=>{c.fillStyle='#fff7e6';c.fillRect(0,0,w,hh);c.fillStyle='#d9534f';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText('empty',w/2,34);});const p=mk(new T3.PlaneGeometry(.3,.11),texMat(t),a/2+.02,h-.1,0);p.rotation.y=Math.PI/2;g.add(p);}
  return g;}
function bowlModel(kind,full){const g=grp();const rim=kind==='food'?'#d9c8b3':'#cfd8e3';
  const f=furn('bowl');if(f)g.add(f);else{g.add(cy(.2,.15,.1,rim,0,0,0,24));const rr=tor(.19,.025,rim,0,.1,0);rr.rotation.x=Math.PI/2;g.add(rr);}
  const fill=cy(.17,.17,.02,kind==='food'?(full?'#9c6b40':'#efe6d8'):(full?'#7fb0e6':'#efe6d8'),0,.07,0,20);g.add(fill);
  if(kind==='food'&&full)for(let i=0;i<7;i++)g.add(sp(.03,'#6b4426',Math.cos(i)*.09,.1,Math.sin(i*1.7)*.09,8));
  return g;}
function nestModel(l){const g=grp();const t=tor(.48,.12,l?'#b8905f':'#9a7b8c',0,.1,0);t.rotation.x=Math.PI/2;t.scale.set(1.15,1,1);g.add(t);g.add(cy(.5,.52,.06,l?'#8a6a46':'#7c5f6e',0,0,0,32));const cu=cy(.44,.44,.05,l?'#e9d6bf':'#c4a0b3',0,.05,0,32);cu.scale.x=1.12;g.add(cu);return g;}
function wardrobeModel(){const g=grp(),f=furn('wardrobe'),top=f?f.userData.h:1.29;
  if(f)g.add(f);else{g.add(bx(.4,1.24,.66,'#8a6a8e',0,0,0));g.add(bx(.44,.05,.7,'#6e5172',0,1.24,0));
  [-1,1].forEach(s=>{g.add(bx(.02,1.04,.3,'#a382a6',.21,.1,s*.16));g.add(sp(.025,'#f3e3b1',.24,.62,s*.04,8));});}
  const hat=cone(.08,.18,'#ec8f9f',0,top+.09,.12);g.add(hat);g.add(sp(.03,'#fff',0,top+.19,.12,8));if(f)return g;
  const bow=grp(.21,.98,-.16);[-1,1].forEach(s=>{const k=cone(.05,.09,'#f3b354',0,0,s*.05,4);k.rotation.x=s*Math.PI/2;bow.add(k);});g.add(bow);
  return g;}
function basketModel(){const g=grp();
  const t=ctex(64,32,(c,w,h)=>{c.fillStyle='#c9a06a';c.fillRect(0,0,w,h);c.strokeStyle='#9c7448';c.lineWidth=2;for(let x=0;x<w;x+=8){c.beginPath();c.moveTo(x,0);c.lineTo(x+8,h);c.stroke();c.beginPath();c.moveTo(x+8,0);c.lineTo(x,h);c.stroke();}});
  const f=furn('basket');if(f)g.add(f);else{g.add(mk(new T3.CylinderGeometry(.26,.2,.26,20,1,true),own(new T3.MeshLambertMaterial({map:t,side:T3.DoubleSide})),0,.13,0));g.add(cy(.2,.2,.02,'#9c7448',0,0,0));}
  g.add(sp(.1,'#e86a8a',-.06,.24,.04,14));g.add(sp(.08,'#7fb0e6',.08,.22,-.06,14));
  const stick=cy(.012,.012,.7,'#8a6353',0,.15,0,6);stick.rotation.z=-.5;stick.position.set(.12,.45,.05);g.add(stick);
  const yarn=sp(.06,'#f3b354',.3,.38,.05,12);g.add(yarn);g.add(cy(.003,.003,.3,'#f3e3b1',.3,.45,.05,4));return g;}
function shopModel(){const g=grp();
  const t=ctex(128,160,(c,w,h)=>{c.fillStyle='#2f3b35';c.fillRect(0,0,w,h);c.strokeStyle='#8a6353';c.lineWidth=10;c.strokeRect(0,0,w,h);c.fillStyle='#f1e9d8';c.textAlign='center';c.font='bold 30px Georgia,serif';c.fillText('SHOP',w/2,48);c.font='22px sans-serif';c.fillText('milk',w/2,84);c.fillText('food',w/2,110);c.fillText('toys',w/2,136);});
  const board=mk(new T3.BoxGeometry(.04,.62,.42),[texMat(t),mat('#8a6353'),mat('#8a6353'),mat('#8a6353'),mat('#8a6353'),mat('#8a6353')],0,.4,0);board.rotation.z=-.16;g.add(board);
  const back=bx(.04,.62,.42,'#7a5a48',-.12,0,0);back.position.y=.32;back.rotation.z=.16;g.add(back);
  g.add(bx(.26,.16,.3,'#c9a579',.12,0,.36));return g;}
function toyModel(id){const g=grp();const inn=grp();g.add(inn);g.userData.inner=inn;
  switch(id){
    case 'teddy':{const b='#a0703f';const bo=sp(.13,b,0,.13,0);bo.scale.set(1,1.05,.9);inn.add(bo);inn.add(sp(.1,b,0,.31,0));[-1,1].forEach(s=>{inn.add(sp(.04,b,0,.4,.08*s,10));inn.add(sp(.05,'#8a5a30',.04,.04,.1*s,10));inn.add(sp(.013,'#2b1d08',.09,.34,.04*s,6));});inn.add(sp(.04,'#e0bf94',.09,.29,0,10));const rb=tor(.08,.015,'#ec8f9f',0,.22,0);rb.rotation.x=Math.PI/2;inn.add(rb);break;}
    case 'fish':{const f=sp(.13,'#4fa3d9',0,.08,0);f.scale.set(1.3,.6,.45);inn.add(f);const t=cone(.07,.12,'#f3b354',-.2,.08,0,4);t.rotation.z=Math.PI/2;inn.add(t);inn.add(sp(.018,'#1d1a26',.11,.1,.05,6));break;}
    case 'giraffe':{const y='#f1c75a';const b=sp(.12,y,0,.2,0);b.scale.set(1.4,.8,.8);inn.add(b);[[.1,.08],[.1,-.08],[-.1,.08],[-.1,-.08]].forEach(q=>inn.add(cy(.025,.025,.15,'#e0b44a',q[0],0,q[1],8)));const n=cy(.04,.05,.36,y,.13,.2,0,10);n.rotation.z=-.35;n.position.set(.18,.42,0);inn.add(n);inn.add(sp(.07,y,.26,.6,0,12));[[0,.22,.07],[.08,.2,-.08],[-.07,.24,.05]].forEach(q=>inn.add(sp(.03,'#b9782e',q[0],q[1],q[2],8)));break;}
    case 'crinkle':{const m=mk(new T3.IcosahedronGeometry(.1,1),own(new T3.MeshLambertMaterial({color:'#c9d3de',flatShading:true})),0,.1,0);inn.add(m);break;}
    case 'mouse':{const m=sp(.1,'#9d9cb3',0,.07,0);m.scale.set(1.3,.7,.8);inn.add(m);[-1,1].forEach(s=>inn.add(sp(.04,'#e9a3ad',.08,.13,.05*s,8)));const t=cy(.008,.008,.22,'#e9a3ad',-.2,.04,0,4);t.rotation.z=Math.PI/2.4;t.position.set(-.2,.06,0);inn.add(t);break;}
    case 'spring':{['#ec8f9f','#f3b354','#fff2b3','#8ccba0','#7fb0e6','#b39ddb'].forEach((c,i)=>{const t=tor(.1,.022,c,0,.03+i*.05,0);t.rotation.x=Math.PI/2;inn.add(t);});break;}
  }
  return g;}
function propModel(kind){const g=grp();
  if(kind==='feather'){const s=cy(.01,.01,.5,'#8a6353',0,-.5,0,6);g.add(s);const f=sp(.12,'#f3b354',0,.08,0,12);f.scale.set(.35,1.1,.2);g.add(f);g.userData.wave=true;}
  else if(kind==='mouse'){const m=toyModel('mouse');m.scale.setScalar(.8);g.add(m);}
  else if(kind==='bottle'){g.add(cy(.07,.07,.3,mat('#ffffff',{transparent:true,opacity:.85}),0,0,0,14));g.add(cy(.06,.06,.18,'#f3e3b1',0,.02,0,14));g.add(cone(.045,.12,'#e9a3ad',0,.36,0,12));}
  else{const t=sp(.06,'#c98b4e',0,.04,0,10);t.scale.set(1.5,.6,.9);g.add(t);const tl=cone(.04,.06,'#c98b4e',-.1,.04,0,4);tl.rotation.z=Math.PI/2;g.add(tl);}
  return g;}

/* --- the scene: renderer, camera, lights --- */
function showNo3d(why){
  const n=$('#no3d');if(!n)return;n.classList.remove('hidden');
  n.querySelector('p').textContent=why==='three'?'The 3D engine did not load. Check your connection and reload the page. Your cat and your save are safe.':'Your browser could not start 3D graphics (WebGL). Try a recent Chrome, Edge, Firefox or Safari, or turn on hardware acceleration in your browser settings. Your cat and your save are safe.';
}
function r3Init(){
  if(R3.tried)return R3.ok;R3.tried=true;
  if(!T3){showNo3d('three');return false;}
  let rd;try{rd=new T3.WebGLRenderer({antialias:true});if(!rd.getContext())throw new Error('no gl');}catch(e){showNo3d('webgl');return false;}
  rd.setPixelRatio(Math.min(window.devicePixelRatio||1,2));rd.shadowMap.enabled=true;rd.shadowMap.type=T3.PCFSoftShadowMap;rd.setClearColor('#151330');
  $('#scene').appendChild(rd.domElement);
  const sc=new T3.Scene(),cam=new T3.PerspectiveCamera(30,1,.1,100);
  const hemi=new T3.HemisphereLight('#d6d0ff','#5a4650',.7);sc.add(hemi);
  const sun=new T3.DirectionalLight('#fff1d6',.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc2=sun.shadow.camera;sc2.left=-5;sc2.right=5;sc2.top=5;sc2.bottom=-5;sc2.near=.5;sc2.far=20;sun.shadow.bias=-.002;sc.add(sun);sc.add(sun.target);
  const fill=new T3.DirectionalLight('#b8bcff',.28);fill.position.set(8,6,8);sc.add(fill);
  const lamp=new T3.PointLight('#ffc779',.9,6,1.4);lamp.castShadow=false;sc.add(lamp);
  const selRing=new T3.Mesh(new T3.RingGeometry(.55,.68,40),new T3.MeshBasicMaterial({color:'#f3b354',transparent:true,opacity:.85,side:T3.DoubleSide,depthWrite:false}));selRing.rotation.x=-Math.PI/2;selRing.raycast=()=>{};sc.add(selRing);
  Object.assign(R3,{zoom:1,pan:new T3.Vector3(),ok:true,rd:rd,sc:sc,cam:cam,hemi:hemi,sun:sun,fill:fill,lamp:lamp,selRing:selRing,ray:new T3.Raycaster(),w:1,h:1});
  const ro=window.ResizeObserver?new ResizeObserver(r3Resize):null;if(ro)ro.observe($('#scene'));else window.addEventListener('resize',r3Resize);
  r3Resize();loadModels();return true;
}
function r3Resize(){
  if(!R3.ok)return;const el=$('#scene'),w=Math.max(200,el.clientWidth),h=Math.max(200,el.clientHeight);
  if(w===R3.w&&h===R3.h)return;R3.w=w;R3.h=h;R3.rd.setSize(w,h,false);R3.rd.domElement.style.width=w+'px';R3.rd.domElement.style.height=h+'px';R3.cam.aspect=w/h;fitCam();walkResize(w,h);
}
/* Frame the whole room: find a distance and aim so every corner sits inside the box, leaving room at the top for the signs. */
function fitCam(){
  const cam=R3.cam,F=FL/S3,H=WALLH/S3,dir=new T3.Vector3(1,1.12,1).normalize();
  const pts=[[0,0,0],[F,0,0],[0,0,F],[F,0,F],[0,H,0],[F,H,0],[0,H,F]].map(p=>new T3.Vector3(p[0],p[1],p[2]));
  const tgt=new T3.Vector3(F/2,.3,F/2);let d=F*3;
  const narrow=R3.w<600;let bandTop=.56,bandBot=-.95;
  if(narrow){const st=$('#hudStatus'),g=$('#hudGoals');if(st&&st.offsetHeight)bandTop=1-2*(st.offsetTop+st.offsetHeight+10)/R3.h;if(g&&g.offsetHeight){const gh=g.querySelector('.ghead');bandBot=-1+2*(R3.h-(g.offsetTop+g.offsetHeight)+(gh?gh.offsetHeight:36)+10)/R3.h;}if(bandTop-bandBot<.8){bandTop=.56;bandBot=-.95;}R3.band=bandTop.toFixed(2)+bandBot.toFixed(2);}
  for(let i=0;i<6;i++){
    cam.position.copy(tgt).addScaledVector(dir,d);cam.lookAt(tgt);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    let x0=9,x1=-9,y0=9,y1=-9;pts.forEach(p=>{const q=p.clone().project(cam);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y);});
    const top=narrow?bandTop:.86,bot=narrow?bandBot:-.97,side=.985;
    const k=Math.max((x1-x0)/(2*side),(y1-y0)/(top-bot));d*=k;
    const mx=(x0+x1)/2,my=(y0+y1)/2-(top+bot)/2;
    const right=new T3.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new T3.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
    const hh=Math.tan(cam.fov*Math.PI/360)*d;tgt.addScaledVector(right,mx*hh*cam.aspect).addScaledVector(up,my*hh);
  }
  R3.base={tgt:tgt.clone(),d:d,dir:dir,F:F};applyView();
}
/* Zoom and pan move only the 3D camera. The page, the HUD and pop-ups never scale. */
function applyView(){
  const b=R3.base;if(!b)return;const cam=R3.cam;R3.zoom=clamp(R3.zoom||1,.4,1.15);
  const lim=b.F*.5*Math.max(0,1.1-R3.zoom);R3.pan.x=clamp(R3.pan.x,-lim,lim);R3.pan.z=clamp(R3.pan.z,-lim,lim);R3.pan.y=0;
  const t=b.tgt.clone().add(R3.pan);cam.position.copy(t).addScaledVector(b.dir,b.d*R3.zoom);cam.lookAt(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const vb=$('#hudTools [data-tool="view"]');if(vb)vb.style.display=viewMoved()?'':'none';
}
function viewMoved(){return Math.abs((R3.zoom||1)-1)>.01||R3.pan.lengthSq()>1e-4;}
function floorAt(cx,cy){const r=R3.rd.domElement.getBoundingClientRect();R3.ray.setFromCamera(new T3.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),R3.cam);const v=new T3.Vector3();return R3.ray.ray.intersectPlane(new T3.Plane(new T3.Vector3(0,1,0),0),v)?v:null;}
function zoomAt(f,cx,cy){
  if(!R3.ok||!R3.base)return;const p0=floorAt(cx,cy);R3.zoom=clamp((R3.zoom||1)*f,.4,1.15);applyView();
  const p1=floorAt(cx,cy);if(p0&&p1){R3.pan.add(p0.sub(p1));}if(R3.zoom>.995&&R3.zoom<1.005)R3.zoom=1;applyView();if(ringFor)placeRing();
}
function resetView(){R3.zoom=1;R3.pan.set(0,0,0);applyView();}
function scr(v){const p=v.clone().project(R3.cam);return {x:(p.x+1)/2*R3.w,y:(1-p.y)/2*R3.h};}
/* Turn an old-style screen point (floor x,y lifted by some height) into a 3D point, by finding what it was drawn over. */
function isoPoint(x,y){
  let best=null,bd=1e9;
  [mom].concat(mom.kits||[]).forEach(a=>{const dx=Math.abs(a.x-x),up=a.y-y;if(dx<70&&up>-14&&up<240){const sc=dx+Math.abs(up)*.15;if(sc<bd){bd=sc;best=[a.x,a.y,up];}}});
  for(const k in SPOTS){const p=SPOTS[k],dx=Math.abs(p.x-x),up=p.y-y;if(dx<50&&up>-14&&up<150){const sc=dx+Math.abs(up)*.15+25;if(sc<bd){bd=sc;best=[p.x,p.y,up];}}}
  if(!best)best=[x,y+40,40];
  return WX(best[0],best[1],Math.max(0,best[2]));
}

/* --- the room itself --- */
function roomKey(s){return [FL,JSON.stringify(s.layout||{}),s.bed||0,s.litterLvl||0,!!s.post,!!s.kittenBed,!!s.litter,s.household.map(c=>c.fur+c.name+lookKey(c.look)).join(),s.stats.food>30,s.stats.water>30,s.stats.clean>40,Math.min(4,Math.ceil((s.pantry||0)/10)),Math.min(4,s.inv.milk||0),(s.toys||[]).join(),s.day,s.event?s.event.kind:''].join('|');}
function buildRoom(s){
  if(R3.room){R3.sc.remove(R3.room);dispose(R3.room);}
  const g=new T3.Group();R3.room=g;R3.items={};R3.toys={};R3.hh=[];
  const F=FL/S3,H=WALLH/S3;
  const ft=ctex(256,256,(c,w,h)=>{for(let i=0;i<8;i++){const y=i*32;c.fillStyle=['#8a6656','#93705f','#866252','#8f6b5a'][i%4];c.fillRect(0,y,w,32);c.fillStyle='#6e5044';c.fillRect(0,y+30,w,2);const o=(i*97)%256;c.fillRect(o,y,2,30);c.fillRect((o+128)%256,y,2,30);}},[F/1.7,F/1.7]);
  const floor=mk(new T3.BoxGeometry(F,.14,F),texMat(ft),F/2,-.07,F/2);floor.castShadow=false;floor.userData.floor=true;g.add(floor);
  const wall=rep=>ctex(128,128,(c,w,h)=>{c.fillStyle='#4b4785';c.fillRect(0,0,w,h);c.fillStyle='#55519a';for(let x=0;x<w;x+=32)c.fillRect(x,0,14,h);c.fillStyle='#6a66b0';for(let y=12;y<h;y+=32)for(let x=23;x<w;x+=32){c.beginPath();c.arc(x,y,2.5,0,7);c.fill();}},rep);
  const wl=mk(new T3.BoxGeometry(.1,H,F+.1),texMat(wall([F/1.28,1.2])),-.05,H/2,F/2-.05);wl.castShadow=false;g.add(wl);
  const wr=mk(new T3.BoxGeometry(F,H,.1),texMat(wall([F/1.28,1.2])),F/2,H/2,-.05);wr.castShadow=false;g.add(wr);
  [bx(.03,.1,F,'#5b4a52',.015,0,F/2),bx(F,.1,.03,'#5b4a52',F/2,0,.015),bx(.12,.06,F+.1,'#3a355f',-.04,H-.06,F/2-.05),bx(F+.02,.06,.12,'#3a355f',F/2,H-.06,-.04)].forEach(m=>{m.castShadow=false;g.add(m);});
  const ru=new T3.Vector3(FL*.59/S3,0,FL*.53/S3);
  const fr=furn('rug');if(fr){fr.position.copy(ru);fr.traverse(n=>{n.castShadow=false;});g.add(fr);}else{
  const rug=cy(1.06,1.06,.012,'#7a4e64',ru.x,0,ru.z,48);rug.castShadow=false;g.add(rug);const rr=tor(.86,.03,'#9a6a84',ru.x,.014,ru.z);rr.rotation.x=Math.PI/2;rr.castShadow=false;g.add(rr);}
  /* window on the back-right wall */
  const t=s.apMax?s.ap/s.apMax:1,sky=t>.66?'#8fc0ea':t>.33?'#e2a16f':'#1c2550';
  const win=grp(1.9,0,0);g.add(win);
  const skyM=mk(new T3.PlaneGeometry(1.2,.76),new T3.MeshBasicMaterial({color:sky}),0,.9,.004);skyM.castShadow=false;win.add(skyM);R3.skyMesh=skyM;
  const orb=mk(new T3.CircleGeometry(t<=.33?.1:.12,24),new T3.MeshBasicMaterial({color:t<=.33?'#f3e3b1':'#fff2b3'}),t>.66?-.35:.3,1.05,.006);orb.castShadow=false;win.add(orb);
  if(t<=.33)[[-.4,1.1],[-.1,.78],[.12,1.12],[.45,.9]].forEach(q=>{const st=mk(new T3.CircleGeometry(.015,6),new T3.MeshBasicMaterial({color:'#ffffff'}),q[0],q[1],.006);st.castShadow=false;win.add(st);});
  [[0,.52,1.3,.05],[0,1.28,1.3,.05]].forEach(q=>win.add(bx(q[2],q[3],.06,'#6e5a62',q[0],q[1]-q[3]/2,.03)));
  [[-.63],[.63],[0]].forEach(q=>win.add(bx(.05,.76,.06,'#6e5a62',q[0],.52,.03)));win.add(bx(1.2,.04,.05,'#6e5a62',0,.88,.03));
  win.add(bx(1.42,.05,.2,'#7a6670',0,.47,.1));
  {const fp=furn('plant');if(fp){fp.position.set(-.5,.52,.12);win.add(fp);}else{win.add(cy(.07,.055,.14,'#b86a4b',-.5,.52,.1,14));win.add(sp(.11,'#5f9a6a',-.5,.74,.1,12));}}

  /* picture, calendar and phone on the back-left wall */
  const pic=ctex(96,96,(c,w,h)=>{c.fillStyle='#8fc0ea';c.fillRect(0,0,w,h);c.fillStyle='#f3b354';c.beginPath();c.ellipse(46,50,26,14,0,0,7);c.fill();c.beginPath();c.moveTo(70,50);c.lineTo(88,38);c.lineTo(88,62);c.fill();c.fillStyle='#1d1a26';c.beginPath();c.arc(32,46,3,0,7);c.fill();c.strokeStyle='#5a4653';c.lineWidth=10;c.strokeRect(0,0,w,h);});
  const pm=mk(new T3.PlaneGeometry(.5,.5),texMat(pic),.006,.92,2.78);pm.rotation.y=Math.PI/2;pm.castShadow=false;g.add(pm);
  const ph=grp(0,0,1.62);ph.userData.item='phone';g.add(ph);
  const cal=ctex(128,150,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#d9534f';c.fillRect(0,0,w,36);c.fillStyle='#fff';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText('DAY',w/2,27);c.fillStyle='#2b2548';c.font='bold 64px Georgia,serif';c.fillText(String(s.day),w/2,104);c.font='15px sans-serif';c.fillStyle='#8a8399';c.fillText('vet  ·  work',w/2,138);});
  const cm=mk(new T3.PlaneGeometry(.34,.4),texMat(cal),.008,1.02,-.16);cm.rotation.y=Math.PI/2;cm.castShadow=false;ph.add(cm);
  ph.add(bx(.08,.22,.14,'#e8e0d0',.04,.86,.2));const hs=bx(.05,.05,.16,'#d9534f',.1,.98,.2);ph.add(hs);ph.add(bx(.02,.12,.1,'#2b2548',.085,.88,.2));
  /* front door with a doormat */
  const door=grp(2.9,0,0);door.userData.item='door';g.add(door);
  door.add(bx(.62,1.26,.06,'#5a4036',0,0,.02));door.add(bx(.54,1.2,.06,'#9c6b4e',0,0,.05));
  [[.28],[.82]].forEach(q=>door.add(bx(.42,.34,.02,'#8a5c42',0,q[0],.09)));door.add(sp(.035,'#f3e3b1',.2,.62,.1,10));
  const dw=mk(new T3.CircleGeometry(.08,20),new T3.MeshBasicMaterial({color:sky}),0,1.06,.082);door.add(dw);
  const mat2=bx(.56,.012,.3,'#b8905f',0,0,.32);mat2.castShadow=false;door.add(mat2);
  /* the pieces you can move */
  const add=(id,model)=>{const L=layOf(id),it=itemGroup(id,L[0],L[1],L[2]);it.add(model);g.add(it);R3.items[id]=it;return it;};
  add('lamp',lampModel());if(s.post)add('post',postModel());add('bed',bedModel(s.bed||0));add('litter',litterModel(s.litterLvl||0));add('kitchen',kitchenModel(s));
  add('food',bowlModel('food',s.stats.food>30));add('water',bowlModel('water',s.stats.water>30));add('wardrobe',wardrobeModel());add('basket',basketModel());add('shop',shopModel());
  if(s.litter)add('nest',nestModel(s.kittenBed?1:0));
  (s.toys||[]).forEach(id=>{if(!TOYS[id])return;const L=layOf('toy:'+id),it=itemGroup('toy:'+id,L[0],L[1],L[2]);it.add(toyModel(id));g.add(it);R3.toys[id]=it;});
  const lp=R3.items.lamp.position;R3.lamp.position.set(lp.x,1.2,lp.z);
  R3.sun.position.set(F*.55,5,-3.2);R3.sun.target.position.set(F*.5,0,F*.6);
  if(s.event&&s.event.kind==='parcel'){const pc=grp(2.45,0,.42);pc.userData.item='ev:parcel';const fp=furn('parcel');if(fp)pc.add(fp);else{pc.add(bx(.3,.22,.26,'#c9a06a',0,0,0));pc.add(bx(.31,.03,.06,'#d9534f',0,.2,0));pc.add(bx(.06,.23,.27,'#d9534f',0,0,0));}g.add(pc);}
  if(s.event&&s.event.kind==='storm'){skyM.material.color.set('#3a4152');}
  R3.baseHemi=.55+.25*t;R3.hemi.intensity=.55+.25*t;R3.sun.intensity=.2+.5*t;R3.lamp.intensity=1.1-.3*t;
  R3.sc.add(g);
}
function r3Sync(s){
  if(!r3Init())return;
  const k=roomKey(s);if(k===R3.key)return;
  const fl=FL;applyLayout();R3.key=roomKey(s);buildRoom(s);if(FL!==fl){R3.w=0;r3Resize();}
}

/* --- every frame: put the cats, balls, props and toys where the game says they are --- */
function catModel(id,fur,look,kid,preg){
  const key=fur+'|'+lookKey(look)+'|'+kid+'|'+preg+(GLB.cat?'|glb':'');let e=R3.cats[id];
  if(e&&e.key===key)return e.c;
  const old=e&&e.c;if(old){R3.sc.remove(old.root);dispose(old.root);}
  let c=null;if(GLB.cat){try{c=makeCatGLB(fur,look,{kid:kid,preg:preg});}catch(err){GLB.cat=null;}}if(!c)c=makeCat(fur,look,{kid:kid,preg:preg});c.root.userData.actor=id;
  {const bb=new T3.Box3().setFromObject(c.root),sz=bb.getSize(new T3.Vector3()),ctr=bb.getCenter(new T3.Vector3());const R=Math.max(sz.x,sz.y,sz.z)*(kid?.78:.5);
   const hit=new T3.Mesh(new T3.SphereGeometry(R,12,8),new T3.MeshBasicMaterial({visible:false}));hit.position.copy(ctr);hit.castShadow=false;c.root.add(hit);}
  R3.sc.add(c.root);
  if(old){c.yaw=old.yaw;c.yawT=old.yawT;if(!old.glb===!c.glb)c.cur=old.cur;}
  R3.cats[id]={c:c,key:key};return c;
}
function liftAt(a){
  if(a.perch)return 1.3;if(a.sill)return .5;
  const b=SPOTS.bed;if(b&&Math.hypot(a.x-b.x,a.y-b.y)<40)return [.07,.11,.13][state.bed||0];
  const n=SPOTS.nest;if(state.litter&&n&&Math.hypot(a.x-n.x,(a.y-n.y)*1.6)<62)return .06;
  return 0;
}
function placeCat(c,a,scale,dt,t){
  const p=WX(a.x,a.y,a.hop);c.lift=(c.lift||0)+(liftAt(a)-(c.lift||0))*Math.min(1,dt*8);p.y+=c.lift;const moving=a.pose==='walk';
  if(c.last&&moving){const dx=p.x-c.last.x,dz=p.z-c.last.z;if(dx*dx+dz*dz>1e-8)c.yawT=Math.atan2(-dz,dx);}
  if(!moving){
    if(a.faceAt){const q=WX(a.faceAt.x,a.faceAt.y);if(Math.abs(q.x-p.x)+Math.abs(q.z-p.z)>.02)c.yawT=Math.atan2(-(q.z-p.z),q.x-p.x);}
    else if(c.dirSeen!==undefined&&a.dir!==c.dirSeen)c.yawT=a.dir===1?-3*Math.PI/4:Math.PI/4;
  }
  c.dirSeen=a.dir;c.last=p;
  let d=c.yawT-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*Math.min(1,dt*9);
  c.root.position.copy(p);c.root.rotation.y=c.yaw+(a.spin||0);
  c.root.scale.set(scale*(a.sx||1),scale*(a.sy||1),scale);c.root.visible=!a.hidden;
  const pose=a.step&&a.step.t==='jump'&&!a.step.pose&&a.hop>2?'leap':a.pose==='walk'?'stand':a.pose;
  if(c.glb)poseGLB(c,a.step&&a.step.t==='wait'&&(a.step.bob||a.step.scratch)?(a.step.scratch?'reach':'eat'):pose,a,dt,t,moving);
  else poseCat(c,pose,(a.leg||0)*Math.PI/2,Math.min(1,dt*10),moving,t);
}
function ballMesh(id,crinkle){
  let b=R3.balls[id];const want=crinkle?'c':'r';
  if(b&&b.userData.k===want)return b;if(b){R3.sc.remove(b);dispose(b);}
  b=crinkle?mk(new T3.IcosahedronGeometry(.1,1),own(new T3.MeshLambertMaterial({color:'#c9d3de',flatShading:true}))):sp(.1,'#d9534f',0,0,0,16);
  if(!crinkle){const r=tor(.1,.012,'#f3b354',0,0,0);b.add(r);}
  b.userData.k=want;b.raycast=()=>{};R3.sc.add(b);R3.balls[id]=b;return b;
}
function actorList(){return [mom].concat(mom.kits||[],mom.hh||[]);}
function actorId(a){return a===mom?'mom':a.hid!==undefined?'h'+a.hid:'k'+a.kid;}
function actorById(id){return id==='mom'?mom:id[0]==='h'?(mom.hh||[])[+id.slice(1)]:(mom.kits||[])[+id.slice(1)];}
function actorScale(a){return a===mom?STAGES[stageOf(state)].scale*.62:a.hid!==undefined?(a.sc||1)*.6:(a.sc||.3)*.78;}
/* the record behind an animal: null for the mother, a kitten, or a cat who lives here */
function petRec(a){if(!a||a===mom)return null;if(a.hid!==undefined)return state.household[a.hid]||null;return state.litter&&state.litter.kittens[a.kid]||null;}
function r3Frame(now,dt){
  if(!R3.ok||!R3.room)return;
  const t=now/1000,s=state,seen={};
  actorList().forEach(a=>{
    const id=actorId(a),kk=petRec(a);if(a!==mom&&!kk)return;seen[id]=1;
    const st=a===mom?stageOf(s):a.hid!==undefined?hhStage(kk):null;
    const c=catModel(id,a===mom?s.fur:kk.fur,a===mom?s.look:kk.look,st?(st==='baby'||st==='kitten'):true,a===mom&&!!s.pregnant);
    placeCat(c,a,actorScale(a),dt,t);
    if(a.ball){const b=ballMesh(id,a===mom&&a.ballSound==='crinkle');const sc=actorScale(a);b.visible=true;b.scale.setScalar(a===mom?1:.75);b.position.copy(WX(a.ball.x,a.ball.y,8+(a.ball.by||0)));b.rotation.z=-a.ball.x*.06;b.rotation.x=a.ball.y*.05;}
    else if(R3.balls[id])R3.balls[id].visible=false;
  });
  for(const id in R3.cats)if(!seen[id]){R3.sc.remove(R3.cats[id].c.root);dispose(R3.cats[id].c.root);delete R3.cats[id];}
  /* the prop: something held, dropped or dangled */
  if(R3.propKind&&R3.propOn){
    if(!R3.prop||R3.prop.userData.kind!==R3.propKind){if(R3.prop){R3.sc.remove(R3.prop);dispose(R3.prop);}R3.prop=propModel(R3.propKind);R3.prop.userData.kind=R3.propKind;R3.prop.traverse(n=>{n.raycast=()=>{};});R3.sc.add(R3.prop);}
    R3.prop.visible=true;
    if(mom.carry&&R3.cats.mom){const c=R3.cats.mom.c,hp=new T3.Vector3();c.head.getWorldPosition(hp);const f=actorScale(mom);R3.prop.position.set(hp.x+Math.cos(c.yaw)*.24*f,hp.y-.18*f,hp.z-Math.sin(c.yaw)*.24*f);R3.prop.rotation.y=c.yaw;}
    else{R3.prop.position.copy(WX(R3.propAt[0],R3.propAt[1],R3.propAt[2]||0));R3.prop.rotation.z=R3.prop.userData.wave?Math.sin(t*5)*.4:0;}
  }else if(R3.prop)R3.prop.visible=false;
  /* toys wobble, flop, topple and boing */
  for(const id in R3.toys){const g=R3.toys[id],inn=g.children[0]&&g.children[0].userData.inner,A=R3.toyAnim[id];if(!inn)continue;
    inn.rotation.set(0,0,0);inn.position.y=0;inn.scale.set(1,1,1);
    if(A){const e=(now-A.t0)/A.ms;if(e>=1){delete R3.toyAnim[id];continue;}
      if(A.cls==='toy-shake')inn.rotation.z=Math.sin(e*40)*.3;
      else if(A.cls==='toy-flop'){inn.position.y=Math.abs(Math.sin(e*16))*.12;inn.rotation.z=Math.sin(e*16)*.5;}
      else if(A.cls==='toy-topple')inn.rotation.z=-1.45*Math.min(1,Math.sin(Math.min(1,e)*Math.PI)*1.6);
      else if(A.cls==='toy-boing')inn.scale.y=1+Math.sin(e*28)*.4;}}
  /* the litter house door slides shut while she is inside */
  const lit=R3.items.litter;if(lit&&lit.children[0]){const lv=lit.children[0].userData.leaves||[];lv.forEach(d=>{const z=d.userData.s*(mom.doorClosed?.09:.27);d.position.z+=(z-d.position.z)*Math.min(1,dt*8);});}
  /* the selected animal stands on a glowing ring */
  const sa=selA&&actorList().indexOf(selA)>-1?selA:mom;const sc=actorScale(sa);
  R3.selRing.position.copy(WX(sa.x,sa.y,1));R3.selRing.scale.setScalar(sc*(1+.06*Math.sin(t*4)));R3.selRing.material.opacity=.55+.3*Math.sin(t*4);R3.selRing.visible=!sa.hidden;
  for(let i=R3.fx.length-1;i>=0;i--){const f=R3.fx[i],e=(now-f.t0)/f.ms;if(e>=1){R3.sc.remove(f.o);dispose(f.o);R3.fx.splice(i,1);}else f.u(e);}
  eventFrame(now,dt);if(roomEdit)editMark();
  R3.rd.render(R3.sc,R3.cam);
  updateTags();updateNeeds();if(ringFor)placeRing();
}

/* --- floating things: hearts, notes, sparkles, a tap ring, and the little helpers (hands, brush, scoop) --- */
function spawnFx(kind,x,y,n){
  if(!R3.ok)return;const box=$('#fx3');if(!box)return;const p=scr(isoPoint(x,y));
  for(let i=0;i<(n||3);i++){const el=document.createElement('span');el.className='fx3 '+kind;el.textContent=kind==='heart'?'♥':kind==='note'?'♪':kind==='sneeze'?'achoo!':kind==='flea'?'•':'✦';
    el.style.left=(p.x+Math.random()*44-22).toFixed(0)+'px';el.style.top=(p.y+Math.random()*10-14).toFixed(0)+'px';el.style.animationDelay=(i*.16)+'s';box.appendChild(el);setTimeout(()=>el.remove(),1900);}
}
function spawnRing(x,y){
  if(!R3.ok)return;const m=new T3.Mesh(new T3.RingGeometry(.12,.17,32),new T3.MeshBasicMaterial({color:'#f3b354',transparent:true,side:T3.DoubleSide,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.copy(WX(x,y,2));m.raycast=()=>{};R3.sc.add(m);
  R3.fx.push({o:m,t0:performance.now(),ms:600,u:e=>{m.scale.setScalar(1+e*2.4);m.material.opacity=.9*(1-e);}});
}
function spawnOverlay(html,ms){
  if(!R3.ok)return;const box=$('#fx3');if(!box)return;
  const m=/^<g transform="translate\(([-\d.]+) ([-\d.]+)\)([^"]*)">/.exec(html);if(!m)return;
  const v=isoPoint(+m[1],+m[2]),p=scr(v),q=scr(v.clone().add(new T3.Vector3(0,.5,0))),k=Math.max(.3,Math.min(2.2,(p.y-q.y)/50));
  const el=document.createElement('div');el.className='ov3';el.style.left=p.x.toFixed(0)+'px';el.style.top=p.y.toFixed(0)+'px';
  el.innerHTML='<svg width="1" height="1" overflow="visible"><g transform="scale('+k.toFixed(3)+')'+m[3]+'">'+html.slice(m[0].length);
  box.appendChild(el);setTimeout(()=>el.remove(),ms);
}
function showProp(kind,x,y,h){R3.propKind=kind;R3.propOn=true;R3.propAt=[x,y,h||0];}
function hideProp(){R3.propOn=false;}
function toyAnim(id,cls,ms){R3.toyAnim[id]={cls:cls,t0:performance.now(),ms:ms};}
function toyShow(id,on){const g=R3.toys[id];if(g)g.visible=!!on;}
function resetToys(){(state&&state.toys||[]).forEach(id=>toyShow(id,true));mom.ballSound='';}

/* --- name tags and the needs bubble follow the animals --- */
function headPoint(a){const e=R3.cats[actorId(a)];if(!e)return WX(a.x,a.y,60);const v=new T3.Vector3();e.c.head.getWorldPosition(v);v.y+=.42*actorScale(a)*(a===mom?1:1.25);return v;}
function updateTags(){
  const T=$('#tags3');if(!T||!R3.ok)return;const want=[];
  actorList().forEach(a=>{const kk=petRec(a);if(a!==mom&&!kk)return;const id=actorId(a),p=scr(headPoint(a));want.push([id,a===mom?state.name:kk.name,p.x,p.y,!a.hidden,'tag3'+(a===mom?'':' kt')+(a===selA?' sel':'')+(R3.hov===id&&a!==selA?' hov':'')]);});
  const vis=want.filter(w=>w[4]),wd=w=>w[1].length*7.2+12;
  for(let pass=0;pass<6;pass++)for(let i=1;i<vis.length;i++)for(let j=0;j<i;j++){const A=vis[j],B=vis[i];if(Math.abs(A[2]-B[2])<(wd(A)+wd(B))/2&&Math.abs(A[3]-B[3])<17){B[3]=A[3]-17;}}
  const have={};Array.prototype.forEach.call(T.children,el=>{have[el.getAttribute('data-t')]=el;});
  want.forEach(w=>{let el=have[w[0]];delete have[w[0]];
    if(!el){el=document.createElement('div');el.setAttribute('data-t',w[0]);T.appendChild(el);}
    if(el.textContent!==w[1])el.textContent=w[1];if(el.className!==w[5])el.className=w[5];
    el.style.transform='translate('+w[2].toFixed(0)+'px,'+w[3].toFixed(0)+'px) translate(-50%,-100%)';el.style.display=w[4]?'':'none';if(w[0]===actorId(selA))R3.selTagY=w[3];});
  for(const id in have)have[id].remove();
}
function needsOf(a){
  const s=state;
  if(a===mom)return [['❤️','Health',s.health,30],['🍗','Food',s.stats.food,35],['💧','Water',s.stats.water,35],['⚽','Fun',s.stats.fun,30],['🫧','Clean',s.stats.clean,35],['🤝','Trust',s.stats.bond,0]];
  if(a.hid!==undefined){const c=s.household[a.hid];if(!c)return [];fixHH(c,a.hid);const t=c.st;return [['❤️','Health',t.health,30],['🍗','Food',t.food,35],['💧','Water',t.water,35],['⚽','Fun',t.fun,30],['🫧','Clean',t.clean,35],['🤝','Trust',t.bond,0]];}
  const L=s.litter,k=L&&L.kittens[a.kid];if(!k)return [];fixKitten(k,a.kid);const t=k.st;
  return [['❤️','Health',L.health,30],['🍗','Food',t.food,35],['💧','Water',t.water,35],['⚽','Fun',t.fun,30],['🫧','Clean',t.clean,35],['🤝','Trust',t.bond,0]];
}
function updateNeeds(){
  const box=$('#needs3');if(!box||!R3.ok)return;const a=selA;
  if(!a||a.hidden||ringFor){box.style.display='none';return;}
  const n=needsOf(a);const key=actorId(a)+n.map(x=>Math.round(x[2])).join();
  if(box.getAttribute('data-k')!==key){box.setAttribute('data-k',key);box.innerHTML=n.map(x=>'<span class="nd'+(x[2]<x[3]?' low':'')+'" title="'+x[1]+'">'+x[0]+'<b>'+Math.round(x[2])+'</b></span>').join('');}
  const p=scr(headPoint(a)),y=(R3.selTagY!==undefined?R3.selTagY:p.y)-24;
  box.style.display='';const hw=box.offsetWidth/2+6,bx=clamp(p.x,hw,R3.w-hw);let by=Math.max(96,y);
  const S=$('#hudStatus');if(S){const sl=S.offsetLeft,sr=sl+S.offsetWidth,sb=S.offsetTop+S.offsetHeight;if(bx-hw<sr&&bx+hw>sl&&by-box.offsetHeight<sb+4)by=sb+6+box.offsetHeight;}
  box.style.transform='translate('+bx.toFixed(0)+'px,'+by.toFixed(0)+'px) translate(-50%,-100%)';
}

