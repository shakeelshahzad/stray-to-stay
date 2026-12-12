'use strict';
/* The 3D walk: a cat 2 months or older walks a small coded neighbourhood. Nothing is given or saved until she is home. */
/* ---------- 3D walk round the neighbourhood ---------- */
/* The map in metres: x runs east, z runs south. Home is a dead end, so she only gets there on purpose. park is a block with no houses. */
const WALK_MAP={
  nodes:{home:[0,25],a:[-50,0],b:[0,0],c:[50,0],d:[100,0],e:[-50,-60],f:[0,-60],g:[50,-60],h:[100,-60],i:[0,-120],j:[50,-120],k:[100,-120],p:[-25,-30]},
  edges:[['home','b','road'],['a','b','road'],['b','c','road'],['c','d','road'],['a','e','road'],['b','f','road'],['c','g','road'],['d','h','road'],['e','f','road'],['f','g','road'],['g','h','road'],
    ['f','i','road'],['g','j','road'],['i','j','road'],['j','k','road'],['h','k','road'],['p','a','dirt'],['p','b','dirt'],['p','e','dirt'],['p','f','dirt']],
  home:'home',park:[-50,-60,0,0]
};
const WALK_SPEED=1.6;        /* metres a second: the farthest corner is 245 m away, about 2.5 minutes */
const WALK_HOME_R=10;        /* she must go this far from home before coming back ends the walk */
const WALK_SNAP=5.5;         /* a tap this close to a road or path picks the nearest point on it */
const WALK_CAT=1.5;          /* the cat is drawn a bit bigger than in the room, so she reads well on the street */
const WALK_TOD={
  morning:{sky:'#a9d6f5',hemi:'#fff3dc',hi:.62,sun:'#ffe2b0',si:.6,lamps:false},
  noon:{sky:'#7fc1f0',hemi:'#ffffff',hi:.7,sun:'#ffffff',si:.72,lamps:false},
  evening:{sky:'#f2a46c',hemi:'#ffcf9e',hi:.65,sun:'#ff9a52',si:.6,lamps:true},
  night:{sky:'#1c2550',hemi:'#8a9ae0',hi:.6,sun:'#b4c2ff',si:.35,lamps:true}
};
const WALK_WORDS={morning:'on a bright morning',noon:'in the sunshine at noon',evening:'in the golden evening',night:'at night, under the street lamps'};
let walk3=null;
/* nodes, edges with lengths, who meets whom, and every node's way home (worked out once) */
function walkGraph(){
  if(walkGraph.g)return walkGraph.g;
  const N=WALK_MAP.nodes,adj={};Object.keys(N).forEach(n=>{adj[n]=[];});
  const E=WALK_MAP.edges.map((q,i)=>{const A=N[q[0]],B=N[q[1]];adj[q[0]].push([i,q[1]]);adj[q[1]].push([i,q[0]]);return {a:q[0],b:q[1],kind:q[2],A:A,B:B,len:Math.hypot(B[0]-A[0],B[1]-A[1])};});
  const g={N:N,E:E,adj:adj};walkGraph.g=g;const H={};H[WALK_MAP.home]=0;g.home=walkDij(H);return g;
}
/* shortest ways from some start nodes (node -> metres already walked): dist, prev node and prev edge for every node */
function walkDij(src){
  const g=walkGraph.g,dist={},prev={},pe={},done={};Object.keys(g.N).forEach(n=>{dist[n]=n in src?src[n]:Infinity;});
  for(;;){let m=null;for(const n in dist)if(!done[n]&&dist[n]<Infinity&&(m===null||dist[n]<dist[m]))m=n;if(m===null)break;done[m]=1;
    g.adj[m].forEach(q=>{const d=dist[m]+g.E[q[0]].len;if(d<dist[q[1]]){dist[q[1]]=d;prev[q[1]]=m;pe[q[1]]=q[0];}});}
  return {dist:dist,prev:prev,pe:pe};
}
function walkAt(e,t){const E=walkGraph().E[e];return [E.A[0]+(E.B[0]-E.A[0])*t,E.A[1]+(E.B[1]-E.A[1])*t];}
function walkProj(e,x,z){const E=walkGraph().E[e],dx=E.B[0]-E.A[0],dz=E.B[1]-E.A[1];const t=clamp(((x-E.A[0])*dx+(z-E.A[1])*dz)/(dx*dx+dz*dz),0,1);const p=walkAt(e,t);return {t:t,d:Math.hypot(x-p[0],z-p[1])};}
/* the nearest point on any road or path, or null when the tap is far from all of them */
function walkSnap(x,z){let best=null;walkGraph().E.forEach((E,i)=>{const q=walkProj(i,x,z);if(q.d<=WALK_SNAP&&(!best||q.d<best.d))best={e:i,t:q.t,d:q.d};});return best;}
/* the way along the edges from one edge point to another: a list of corners and the end point */
function walkRoute(from,to){
  const g=walkGraph(),ef=g.E[from.e],et=g.E[to.e],end=walkAt(to.e,to.t);let best=null;
  if(from.e===to.e)best={d:Math.abs(from.t-to.t)*ef.len,pts:[]};
  const src={};src[ef.a]=from.t*ef.len;src[ef.b]=Math.min(ef.b in src?src[ef.b]:Infinity,(1-from.t)*ef.len);
  const D=walkDij(src);
  [[et.a,to.t*et.len],[et.b,(1-to.t)*et.len]].forEach(q=>{const d=D.dist[q[0]]+q[1];if(best&&d>=best.d)return;
    const pts=[];let n=q[0];while(n!==undefined){pts.unshift({x:g.N[n][0],z:g.N[n][1],e:n in D.pe?D.pe[n]:from.e});n=D.prev[n];}best={d:d,pts:pts};});
  best.pts.push({x:end[0],z:end[1],e:to.e});return best.pts;
}
/* metres home along the roads, and the corners on that way */
function walkHomeDist(w){const g=walkGraph(),E=g.E[w.e];return Math.min(w.t*E.len+g.home.dist[E.a],(1-w.t)*E.len+g.home.dist[E.b]);}
function walkHomeWay(w){
  const g=walkGraph(),E=g.E[w.e];let n=w.t*E.len+g.home.dist[E.a]<=(1-w.t)*E.len+g.home.dist[E.b]?E.a:E.b;const pts=[];
  while(n!==undefined){pts.push(g.N[n]);n=g.home.prev[n];}return pts;
}

/* --- the neighbourhood, built from coded shapes --- */
function walkFlat(o){o.castShadow=false;return o;}
function walkStrip(E,w,h,c,trim){const dx=E.B[0]-E.A[0],dz=E.B[1]-E.A[1];const s=walkFlat(bx(E.len-(trim||0),h,w,c,(E.A[0]+E.B[0])/2,0,(E.A[1]+E.B[1])/2));s.rotation.y=Math.atan2(-dz,dx);return s;}
function walkHouse(x,z,face,i,L,home){
  const g=grp(x,0,z);g.rotation.y=face;
  const wall=home?'#f3d9a4':['#e8d8c3','#c9b8a3','#d9c9b0','#b8c7d6','#e3c1b4','#cfd8c0'][i%6],roof=home?'#d9534f':['#7a4e44','#5a4653','#8a6353','#4f5e7a'][(i*7)%4];
  const W=home?8:7,D=home?7:6,H=home?3.6:3.2,win=L.lamps?mat('#ffe08a',{emissive:'#b8862a'}):mat('#9cc8ea');
  g.add(bx(W,H,D,wall,0,0,0));
  const r=cone(W*.74,2.2,roof,0,H+1.1,0,4);r.rotation.y=Math.PI/4;r.scale.z=D/W+.1;g.add(r);
  g.add(bx(1.2,2.1,.12,home?'#3c7fb8':'#6b4a3a',0,0,D/2+.02));
  [-1,1].forEach(s=>g.add(bx(1.3,1.1,.12,win,s*W*.3,1.3,D/2+.02)));
  if(home){g.userData.home=true;g.add(sp(.35,mat('#ec8f9f',{emissive:'#6a2a38'}),0,2.6,D/2+.15,12));
    [-1,1].forEach(s=>{for(let k=0;k<5;k++)g.add(bx(.18,.9,.18,'#ffffff',s*(1.3+k*.9),0,D/2+3));g.add(bx(3.8,.14,.1,'#ffffff',s*3.1,.6,D/2+3));});}
  return g;
}
function walkTree(x,z,k){const g=grp(x,0,z),s=.85+(k%5)*.1;g.add(cy(.22*s,.3*s,1.8*s,'#7a5a3c',0,0,0,8));g.add(sp(1.5*s,['#4f8a4a','#5f9a58','#3f7a40','#6c9f4c'][k%4],0,2.7*s,0,10));return g;}
function walkLamp(x,z,L){const g=grp(x,0,z);g.add(cy(.08,.1,4,'#56606e',0,0,0,6));g.add(sp(.32,L.lamps?mat('#fff1b8',{emissive:'#ffcf6a'}):mat('#dfe4ea'),0,4.15,0,10));return g;}
function walkScene(tod){
  const L=WALK_TOD[tod],g=walkGraph(),M=WALK_MAP,P=M.park,sc=new T3.Scene();
  sc.background=new T3.Color(L.sky);sc.fog=new T3.Fog(L.sky,50,120);
  sc.add(new T3.HemisphereLight(L.hemi,'#55654a',L.hi));const sun=new T3.DirectionalLight(L.sun,L.si);sun.position.set(-30,60,20);sc.add(sun);
  const ground=walkFlat(mk(new T3.PlaneGeometry(420,420),'#86b46c',25,0,-50));ground.rotation.x=-Math.PI/2;sc.add(ground);
  sc.add(walkFlat(bx(P[2]-P[0],.02,P[3]-P[1],'#9cc879',(P[0]+P[2])/2,0,(P[1]+P[3])/2)));
  /* roads with footpaths beside them, dirt paths through the park, and round corners where they meet */
  g.E.forEach(E=>{if(E.kind==='road'){sc.add(walkStrip(E,9,.05,'#cbc5ba'));sc.add(walkStrip(E,6,.07,'#5b5f6b'));sc.add(walkStrip(E,.18,.075,'#e9e4d8',10));}else sc.add(walkStrip(E,2.6,.04,'#b8946a'));});
  Object.keys(g.N).forEach(n=>{const q=g.N[n],kinds=g.adj[n].map(a=>g.E[a[0]].kind);
    if(kinds.indexOf('road')>-1){sc.add(walkFlat(cy(4.5,4.5,.05,'#cbc5ba',q[0],0,q[1],32)));sc.add(walkFlat(cy(3,3,.07,'#5b5f6b',q[0],0,q[1],32)));}
    else sc.add(walkFlat(cy(1.3,1.3,.04,'#b8946a',q[0],0,q[1],20)));});
  /* home: the gate is the home node, the house stands behind its little front garden */
  const hn=g.N[M.home],house=walkHouse(hn[0],hn[1]+12,Math.PI,0,L,true);sc.add(house);
  sc.add(walkFlat(bx(1.6,.04,8.5,'#cbc5ba',hn[0],0,hn[1]+4.3)));
  /* houses, trees and street lamps along the roads, kept off other roads, the park and each other */
  const near=(x,z,r)=>g.E.some((E,i)=>walkProj(i,x,z).d<r),inPark=(x,z,m)=>x>P[0]-m&&x<P[2]+m&&z>P[1]-m&&z<P[3]+m,homes=[[hn[0],hn[1]+12]];let k=0;
  g.E.forEach((E,ei)=>{if(E.kind!=='road')return;const ux=(E.B[0]-E.A[0])/E.len,uz=(E.B[1]-E.A[1])/E.len;
    [-1,1].forEach(side=>{const nx=-uz*side,nz=ux*side;
      for(let s=9;s<=E.len-9;s+=13){const x=E.A[0]+ux*s+nx*11.5,z=E.A[1]+uz*s+nz*11.5;
        if(near(x,z,10.5)||inPark(x,z,4)||homes.some(h=>Math.hypot(h[0]-x,h[1]-z)<(h===homes[0]?16:11)))continue;
        homes.push([x,z]);sc.add(walkHouse(x,z,Math.atan2(-nx,-nz),k++,L,false));}
      for(let s=15.5;s<=E.len-8;s+=13){const x=E.A[0]+ux*s+nx*6.2,z=E.A[1]+uz*s+nz*6.2;if(!near(x,z,5.6)&&!inPark(x,z,1))sc.add(walkTree(x,z,k++));}
      if(side>0)for(let s=12;s<=E.len-8;s+=24){const x=E.A[0]+ux*s+nx*5,z=E.A[1]+uz*s+nz*5;if(!near(x,z,4.9))sc.add(walkLamp(x,z,L));}});});
  /* the park: trees on the grass, clear of the paths */
  for(let x=P[0]+6;x<P[2]-4;x+=8)for(let z=P[1]+6;z<P[3]-4;z+=8){const j=((x*7+z*13)%5+5)%5;const tx=x+j-2,tz=z+((j*3)%5)-2;
    if(!g.E.some((E,i)=>walkProj(i,tx,tz).d<(E.kind==='dirt'?3.2:7)))sc.add(walkTree(tx,tz,k++));}
  return {sc:sc,house:house};
}

/* --- the cat, the arrow home and the mini map --- */
function walkCat(s){
  const st=stageOf(s),kid=st==='kitten',preg=!subj&&!!s.pregnant;let c=null;
  if(GLB.cat){try{c=makeCatGLB(s.fur,s.look,{kid:kid,preg:preg});}catch(err){c=null;}}if(!c)c=makeCat(s.fur,s.look,{kid:kid,preg:preg});
  c.root.traverse(n=>{n.raycast=()=>{};});c.root.scale.setScalar(STAGES[st].scale*.62*WALK_CAT);return c;
}
function walkArrow(){
  const g=grp(),m=mat('#ffcf4a',{emissive:'#a86a00'});g.add(walkFlat(bx(1,.06,.3,m,-.4,.04,0)));
  const h=walkFlat(cone(.5,.8,m,.5,.1,0,3));h.rotation.z=-Math.PI/2;h.scale.x=.2;g.add(h);g.traverse(n=>{n.raycast=()=>{};});g.visible=false;return g;
}
function walkMapSVG(){
  const g=walkGraph(),P=WALK_MAP.park,hn=g.N[WALK_MAP.home];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  Object.keys(g.N).forEach(n=>{const q=g.N[n];x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);});z1=Math.max(z1,hn[1]+12);
  x0-=12;z0-=12;x1+=12;z1+=8;
  let h='<svg viewBox="'+x0+' '+z0+' '+(x1-x0)+' '+(z1-z0)+'" role="img" aria-label="Map of the neighbourhood"><rect x="'+x0+'" y="'+z0+'" width="'+(x1-x0)+'" height="'+(z1-z0)+'" fill="#cfe5b8"/><rect x="'+P[0]+'" y="'+P[1]+'" width="'+(P[2]-P[0])+'" height="'+(P[3]-P[1])+'" fill="#a9d38c"/>';
  g.E.forEach(E=>{h+='<line x1="'+E.A[0]+'" y1="'+E.A[1]+'" x2="'+E.B[0]+'" y2="'+E.B[1]+'" stroke="'+(E.kind==='road'?'#6b6f7c':'#a77a4a')+'" stroke-width="'+(E.kind==='road'?7:4)+'" stroke-linecap="round"'+(E.kind==='road'?'':' stroke-dasharray="6 4"')+'/>';});
  h+='<polyline id="wmRoute" fill="none" stroke="#f3b354" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" points=""/>';
  h+='<path d="M'+(hn[0]-7)+' '+(hn[1]+16)+' v-8 l7 -7 l7 7 v8 Z" fill="#d9534f" stroke="#fff" stroke-width="2"/>';
  h+='<circle id="wmCat" r="6" fill="#f3b354" stroke="#2b1d08" stroke-width="2.5" cx="'+hn[0]+'" cy="'+hn[1]+'"/></svg>';
  return h;
}

/* --- start, move, draw and finish --- */
function openWalk3(){
  const s=subView(),g=walkGraph(),t=state.apMax?state.ap/state.apMax:1;
  const tod=t>.9?'morning':t>.66?'noon':t>.33?'evening':'night';
  closeRing();closeBubble();pend=null;
  const W=walkScene(tod),cat=walkCat(s),arrow=walkArrow();W.sc.add(cat.root);W.sc.add(arrow);
  const he=g.adj[WALK_MAP.home][0][0],E=g.E[he],t0=E.a===WALK_MAP.home?0:1,p=walkAt(he,t0),q=walkAt(he,1-t0),head=Math.atan2(-(q[1]-p[1]),q[0]-p[0]);
  const cam=new T3.PerspectiveCamera(walkFov(R3.w/R3.h),R3.w/R3.h,.1,130);
  walk3={tod:tod,who:subj,sc:W.sc,house:W.house,cat:cat,arrow:arrow,cam:cam,e:he,t:t0,x:p[0],z:p[1],head:head,camYaw:head,path:[],away:false,homeOn:false,last:performance.now(),hintOn:true};
  cat.yaw=cat.yawT=head;walkCamera(walk3,1);
  const hud=document.createElement('div');hud.id='walkHud';
  hud.innerHTML='<div class="wcard"><div id="walkMap">'+walkMapSVG()+'</div><p id="walkDist">Home: 0 m</p></div><button class="btn primary" id="walkHomeBtn">🏠 Head home</button>';
  /* a focused ring button can leave the stage scrolled sideways; the walk fills the window from its left edge */
  const stg=$('#scenePanel');stg.scrollLeft=stg.scrollTop=0;stg.appendChild(hud);$('#walkHomeBtn').addEventListener('click',()=>{if(!walk3)return;walk3.homeOn=true;$('#walkHomeBtn').classList.add('on');SFX.pop();});
  $('#game').classList.add('walking');setHint('Tap the road to walk. Tap Head home to see the way back.');SFX.patter();
}
function walkCamera(w,k){
  const hx=Math.cos(w.camYaw),hz=-Math.sin(w.camYaw),cam=w.cam,want=new T3.Vector3(w.x-hx*5.5,4.2,w.z-hz*5.5);
  if(k>=1)cam.position.copy(want);else cam.position.lerp(want,k);cam.lookAt(w.x+hx*1.6,.4,w.z+hz*1.6);cam.updateMatrixWorld();
}
function walkTap(e){
  const w=walk3;if(!w)return;const r=R3.rd.domElement.getBoundingClientRect();
  R3.ray.setFromCamera(new T3.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),w.cam);
  const hit=R3.ray.intersectObjects(w.sc.children,true)[0];if(!hit)return;
  let o=hit.object,home=false;while(o){if(o.userData.home){home=true;break;}o=o.parent;}
  const g=walkGraph(),he=g.adj[WALK_MAP.home][0][0];
  const tgt=home?{e:he,t:g.E[he].a===WALK_MAP.home?0:1}:walkSnap(hit.point.x,hit.point.z);if(!tgt)return;
  w.path=walkRoute({e:w.e,t:w.t},tgt);SFX.patter();
  if(w.hintOn){w.hintOn=false;setHint('');}
}
function walkFrame(now){
  const w=walk3,dt=Math.min(.5,(now-w.last)/1000)||0,t=now/1000;w.last=now;
  let left=WALK_SPEED*dt;const moving=w.path.length>0;
  while(left>0&&w.path.length){const p=w.path[0],dx=p.x-w.x,dz=p.z-w.z,d=Math.hypot(dx,dz);w.e=p.e;if(d>1e-3)w.head=Math.atan2(-dz,dx);
    if(d<=left){w.x=p.x;w.z=p.z;left-=d;w.path.shift();}else{w.x+=dx/d*left;w.z+=dz/d*left;left=0;}}
  w.t=walkProj(w.e,w.x,w.z).t;
  const hd=walkHomeDist(w);if(hd>WALK_HOME_R)w.away=true;
  if(w.away&&hd<.2&&!w.path.length){finishWalk3();return;}
  /* the cat trots while she has somewhere to go, and stands when she gets there */
  const c=w.cat;let d=w.head-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*Math.min(1,dt*9);c.root.position.set(w.x,.07,w.z);c.root.rotation.y=c.yaw;
  if(c.glb)poseGLB(c,'stand',{step:moving?{speed:1}:null},dt,t,moving);else poseCat(c,'stand',t*9,Math.min(1,dt*10),moving,t);
  let dy=w.head-w.camYaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));w.camYaw+=dy*Math.min(1,dt*2.2);walkCamera(w,Math.min(1,dt*4));
  /* the way home: an arrow by the cat pointing to the next corner, and the route on the map */
  const way=walkHomeWay(w);let nx=null;for(const q of way)if(Math.hypot(q[0]-w.x,q[1]-w.z)>.3){nx=q;break;}
  const A=w.arrow;A.visible=w.homeOn&&!!nx;
  if(A.visible){const ax=nx[0]-w.x,az=nx[1]-w.z,al=Math.hypot(ax,az),f=1.5+Math.sin(t*4)*.15;A.position.set(w.x+ax/al*f,.12,w.z+az/al*f);A.rotation.y=Math.atan2(-az,ax);}
  const mc=$('#wmCat');if(mc){mc.setAttribute('cx',w.x.toFixed(1));mc.setAttribute('cy',w.z.toFixed(1));}
  const rt=$('#wmRoute');if(rt)rt.setAttribute('points',w.homeOn?[[w.x,w.z]].concat(way).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '):'');
  const txt='Home: '+Math.round(hd/10)*10+' m',el=$('#walkDist');if(el&&el.textContent!==txt)el.textContent=txt;
  R3.rd.render(w.sc,w.cam);
}
/* tall phone screens get a wider view, so the street beside the road still shows */
function walkFov(asp){return asp<1?68:50;}
function walkResize(w,h){const w3=walk3;if(!w3)return;w3.cam.aspect=w/h;w3.cam.fov=walkFov(w/h);w3.cam.updateProjectionMatrix();w3.resized=true;}
/* Home again: the same reward as a plain walk, given once, then the room comes back as it was. */
function finishWalk3(){
  const w=walk3;if(!w)return;walk3=null;
  $('#game').classList.remove('walking');const hud=$('#walkHud');if(hud)hud.remove();dispose(w.sc);setHint('');if(w.resized)fitCam();
  subj=w.who;const s=subView(),n=s.name;
  const text=himify(n+' explored the neighbourhood '+WALK_WORDS[w.tod]+', sniffed every gate, and trotted home with her tail held high.');
  s.stats.fun=clamp(s.stats.fun+25);s.stats.bond=clamp(s.stats.bond+5);s.dayBond++;s.ap=Math.max(0,s.ap-1);
  log(text,'good');SFX.chirp();bump('walk');
  openModal('<h2>Home again</h2><p>'+esc(text)+'</p><p>Fun +25, trust +5.</p><div class="row"><button class="btn primary" data-do="close">Back inside</button></div>');
  render();save();
}
