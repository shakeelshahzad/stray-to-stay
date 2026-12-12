'use strict';
/* The 3D walk: a rabbit 2 months or older hops the lanes round a small coded farm. Nothing is given or saved until she is back at the yard gate. */
/* ---------- 3D walk round the farm ---------- */
/* The map in metres: x runs east, z runs south. Home is a dead end at the yard gate, so she only gets there on purpose.
   Lanes are gravel farm tracks, dirt paths cross the orchard and pass the pond, footpaths run along the field edges. */
const WALK_MAP={
  nodes:{home:[0,25],a:[0,0],b:[-60,0],c:[60,0],d:[0,-60],e:[-60,-60],f:[60,-60],g:[60,-130],h:[0,-130],o:[30,-30],p:[-30,-30]},
  edges:[['home','a','lane'],['a','b','lane'],['a','c','lane'],['a','d','lane'],['c','f','lane'],['d','f','lane'],['d','h','lane'],['f','g','lane'],
    ['h','g','foot'],['b','e','foot'],['d','e','foot'],['d','o','dirt'],['o','c','dirt'],['b','p','dirt'],['p','d','dirt'],['p','e','dirt']],
  home:'home',orchard:[4,-56,56,-4],pond:[-18,-18,7,4.5]
};
const WALK_SPEED=1.6;        /* metres a second: the farthest corner is 215 m away, about 2 minutes 15 */
const WALK_HOME_R=10;        /* she must go this far from home before coming back ends the walk */
const WALK_SNAP=5;           /* a tap this close to a lane or path picks the nearest point on it */
const WALK_RAB=1.1;          /* the rabbit is drawn a little bigger than in the yard, so she reads well on the lane */
const WALK_WAYS={lane:{w:4,h:.04,c:'#cbb88f',map:'#b39a68',mw:6},dirt:{w:2.2,h:.03,c:'#a7774a',map:'#a7774a',mw:4,dash:'6 4'},foot:{w:1.3,h:.035,c:'#e8dcb8',map:'#efe3bf',mw:3,dash:'2 3'}};
const WALK_TOD={
  morning:{sky:'#a9d6f5',hemi:'#fff3dc',hi:1.4,sun:'#ffe2b0',si:2,lamps:false},
  noon:{sky:'#86c5f0',hemi:'#ffffff',hi:1.6,sun:'#ffffff',si:2.4,lamps:false},
  evening:{sky:'#f2a46c',hemi:'#ffcf9e',hi:1.2,sun:'#ff9a52',si:1.5,lamps:false},
  night:{sky:'#1f2a55',hemi:'#8a9ae0',hi:.9,sun:'#b4c2ff',si:.6,lamps:true}
};
const WALK_WORDS={morning:'on a bright morning',noon:'in the warm noon sun',evening:'in the golden evening',night:'at night, under the stars'};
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
/* the nearest point on any lane or path, or null when the tap is far from all of them */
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
/* metres home along the ways, and the corners on that way */
function walkHomeDist(w){const g=walkGraph(),E=g.E[w.e];return Math.min(w.t*E.len+g.home.dist[E.a],(1-w.t)*E.len+g.home.dist[E.b]);}
function walkHomeWay(w){
  const g=walkGraph(),E=g.E[w.e];let n=w.t*E.len+g.home.dist[E.a]<=(1-w.t)*E.len+g.home.dist[E.b]?E.a:E.b;const pts=[];
  while(n!==undefined){pts.push(g.N[n]);n=g.home.prev[n];}return pts;
}
/* the home edge, and the end of it at the yard gate */
function walkHomeEdge(){const g=walkGraph(),he=g.adj[WALK_MAP.home][0][0];return {e:he,t:g.E[he].a===WALK_MAP.home?0:1};}

/* --- the farm, built from the yard's cached shapes and models, so nothing needs freeing afterwards --- */
function walkFlat(o){o.castShadow=false;return o;}
function walkCyl(c,r,h,x,y,z,o){const m=cyl(c,1,1,h,x,y+h/2,z,24,o);m.scale.x=m.scale.z=r;return m;}
function walkStrip(E,w,h,c,trim){const dx=E.B[0]-E.A[0],dz=E.B[1]-E.A[1];const s=walkFlat(bx(c,E.len-(trim||0),h,w,(E.A[0]+E.B[0])/2,h/2,(E.A[1]+E.B[1])/2));s.rotation.y=Math.atan2(-dz,dx);return s;}
/* true when x,z is within pad metres of the edge of any way */
function walkNear(x,z,pad){return walkGraph().E.some((E,i)=>walkProj(i,x,z).d<WALK_WAYS[E.kind].w/2+pad);}
function walkBarn(x,z,ry,size){
  const b=modelOr('barn',()=>{const g=new T.Group();g.add(bx(RED,size*.65,size*.45,size,0,size*.225,0));const r=prism(ROOF,size+.4,size*.3,size*.7,0,size*.45,0);r.rotation.y=Math.PI/2;g.add(r);g.add(bx('#7d2f28',.1,size*.3,size*.3,size*.33,size*.15,0));return g;},{ry:ry,size:size,by:'z'});
  b.position.x+=x;b.position.z+=z;return b;
}
function walkCottage(x,z,ry,L){
  const g=new T.Group(),win=L.lamps?{emissive:'#b8862a'}:null,wc=L.lamps?'#ffe08a':'#9cc8ea';g.position.set(x,0,z);g.rotation.y=ry;
  g.add(bx(CREAM,7,3.4,6,0,1.7,0));const r=prism('#8a5a44',7.6,2.2,6.8,0,3.4,0);g.add(r);
  g.add(bx('#6b4a3a',1.1,2.1,.12,0,1.05,3.03));[-1,1].forEach(s=>g.add(bx(wc,1.2,1,.12,s*2.2,1.9,3.03,win)));
  g.add(bx('#9a8a7a',.7,1.6,.7,2.2,4.6,0));return g;
}
function walkLamp(x,z,L){return grp(walkCyl('#56606e',.07,3,x,0,z),ell(L.lamps?'#fff1b8':'#dfe4ea',.25,.25,.25,x,3.15,z,L.lamps?{emissive:'#ffcf6a'}:null));}
function walkHay(x,z,k){const h=modelOr('hay',()=>walkCyl('#e6cf7a',.8,1.2,0,0,0),{size:1.6,by:'x',ry:k*.7});h.position.x+=x;h.position.z+=z;return h;}
/* home: the yard gate is the home node; the fenced yard, the hutch and the barn stand just behind it. Every piece taps as home. */
function walkHome(L){
  const n=WALK_MAP.nodes[WALK_MAP.home],x=n[0],z0=n[1]+2,z1=z0+16,g=new T.Group();g.userData.home=true;
  g.add(walkFlat(bx('#a6d47a',18,.05,16,x,.025,z0+8)));
  fenceRun(g,x-9,z0,x-1.6,z0);fenceRun(g,x+1.6,z0,x+9,z0);fenceRun(g,x-9,z0,x-9,z1);fenceRun(g,x+9,z0,x+9,z1);fenceRun(g,x-9,z1,x+9,z1);
  g.add(bx(DWOOD,.14,.85,.14,x-1.6,.42,z0));g.add(bx(DWOOD,.14,.85,.14,x+1.6,.42,z0));
  const leaf=new T.Group();leaf.position.set(x+1.6,0,z0);[.2,.5].forEach(y=>leaf.add(bx(WOOD,1.5,.08,.05,-.75,y,0)));leaf.rotation.y=-1.9;g.add(leaf);
  const hutch=modelOr('coop',()=>grp(bx(WOOD,2,1.1,1.4,0,.75,0),prism(ROOF,2.2,.6,1.6,0,1.3,0),bx(DWOOD,.1,.2,.1,-.9,.1,-.6),bx(DWOOD,.1,.2,.1,.9,.1,.6)),{ry:Math.PI,size:2.4,by:'x'});
  hutch.position.x+=x+4.5;hutch.position.z+=z0+6;g.add(hutch);
  g.add(walkBarn(x-4,z0+11,Math.PI,8));
  g.add(walkHay(x+5,z0+12,1));
  g.add(walkLamp(x+2.6,z0-.6,L));
  return g;
}
function walkScene(tod){
  const L=WALK_TOD[tod],g=walkGraph(),Mp=WALK_MAP,sc=new T.Scene();
  sc.background=new T.Color(L.sky);sc.fog=new T.Fog(L.sky,40,110);
  sc.add(new T.HemisphereLight(L.hemi,'#5d7a45',L.hi));const sun=new T.DirectionalLight(L.sun,L.si);sun.position.set(-30,60,20);sc.add(sun);
  sc.add(walkFlat(bx('#8fbf63',420,.02,420,0,-.01,-50)));
  const O=Mp.orchard,P=Mp.pond;
  sc.add(walkFlat(bx('#9fcb6e',O[2]-O[0],.012,O[3]-O[1],(O[0]+O[2])/2,.006,(O[1]+O[3])/2)));
  /* the ways: lanes with a grass strip down the middle, dirt paths and footpaths, and round patches where they meet */
  g.E.forEach(E=>{const W=WALK_WAYS[E.kind];sc.add(walkStrip(E,W.w,W.h,W.c));if(E.kind==='lane')sc.add(walkStrip(E,.6,W.h+.01,'#9cc36f',8));});
  Object.keys(g.N).forEach(n=>{const q=g.N[n],W=WALK_WAYS[g.adj[n].map(a=>g.E[a[0]].kind).sort((p,r)=>WALK_WAYS[r].w-WALK_WAYS[p].w)[0]];sc.add(walkFlat(walkCyl(W.c,W.w/2,W.h,q[0],0,q[1])));});
  const home=walkHome(L);sc.add(home);
  const hn=Mp.nodes[Mp.home],inHome=(x,z,m)=>x>hn[0]-9-m&&x<hn[0]+9+m&&z>hn[1]+2-m&&z<hn[1]+18+m;
  /* hedges along both sides of every lane, in pieces, left out where another way or the yard comes close */
  g.E.forEach(E=>{if(E.kind!=='lane')return;const ux=(E.B[0]-E.A[0])/E.len,uz=(E.B[1]-E.A[1])/E.len;
    [-1,1].forEach(side=>{const nx=-uz*side,nz=ux*side;
      for(let s=6;s<=E.len-6;s+=5){const x=E.A[0]+ux*s+nx*4,z=E.A[1]+uz*s+nz*4;
        if(g.E.some((F,i)=>F!==E&&walkProj(i,x,z).d<WALK_WAYS[F.kind].w/2+3)||inHome(x,z,1))continue;
        const k=Math.round(s)%3,hg=ell(['#4f7f3f','#5a8a47','#47773a'][k],3,.8+k*.1,.75,x,.45,z);hg.rotation.y=Math.atan2(-uz,ux);sc.add(hg);}});});
  /* the orchard: apple trees in rows, clear of the dirt path */
  for(let x=O[0]+5;x<O[2]-3;x+=8)for(let z=O[1]+5;z<O[3]-3;z+=8)if(!walkNear(x,z,2.2))sc.add(at3(treeMesh(3.6,true),x,0,z));
  /* the duck pond, with reeds round its edge */
  {const p=walkFlat(mk3(geo('pond',()=>new T.CylinderGeometry(1,1,.04,40)),mat('#6fb1d6',{roughness:.2,metalness:.1}),false));p.scale.set(P[2],1,P[3]);p.position.set(P[0],.03,P[1]);sc.add(p);
    for(let i=0;i<14;i++){const a=i*Math.PI*2/14+.2,r=1.05+(i%3)*.06;sc.add(cyl('#4f8a4a',.04,.04,.9+(i%2)*.4,P[0]+Math.cos(a)*P[2]*r,.5,P[1]+Math.sin(a)*P[3]*r,5));}}
  /* farm buildings beside the ways */
  sc.add(walkBarn(32,15,0,10));
  sc.add(walkCottage(-15,-94,Math.PI/2,L));
  const coop=modelOr('coop',()=>grp(bx(WOOD,3,1.8,2.2,0,.9,0),prism(ROOF,3.2,.9,2.4,0,1.8,0)),{ry:0,size:3.2,by:'x'});coop.position.x+=-32;coop.position.z+=12;sc.add(coop);
  [[30,-98],[35,-104],[27,-106],[72,-30],[74,-36]].forEach((q,k)=>sc.add(walkHay(q[0],q[1],k)));
  /* lamps at the crossroads, trees along the footpaths, and a ring of trees round the edge of the farm */
  ['a','d','f','b'].forEach(n=>{const q=Mp.nodes[n];for(const o of [[3.2,3.2],[-3.2,3.2],[3.2,-3.2],[-3.2,-3.2]])if(!walkNear(q[0]+o[0],q[1]+o[1],.8)&&!inHome(q[0]+o[0],q[1]+o[1],1)){sc.add(walkLamp(q[0]+o[0],q[1]+o[1],L));break;}});
  let k=0;g.E.forEach(E=>{if(E.kind!=='foot')return;const ux=(E.B[0]-E.A[0])/E.len,uz=(E.B[1]-E.A[1])/E.len;
    for(let s=8;s<=E.len-8;s+=11){const side=k%2?1:-1,x=E.A[0]+ux*s-uz*side*4,z=E.A[1]+uz*s+ux*side*4;k++;if(!walkNear(x,z,1.8))sc.add(at3(treeMesh(5+(k%3)*.8,false),x,0,z));}});
  for(let x=-95;x<=95;x+=14){[-165,62].forEach(z=>sc.add(at3(treeMesh(6+(k++%3),false),x,0,z+(k%2)*5)));}
  for(let z=-150;z<=50;z+=14){[-95,95].forEach(x=>sc.add(at3(treeMesh(6+(k++%3),false),x+(k%2)*5,0,z)));}
  return {sc:sc,home:home};
}

/* --- the rabbit, the arrow home and the mini map --- */
function walkRabbit(A,kid){
  const r=makeRabbit(A.fur,{kid:kid});dressRabbit(r.userData.rig,A.outfit);r.traverse(n=>{n.raycast=()=>{};});
  r.scale.setScalar((STAGES[A.stage]||STAGES.adult).scale*WALK_RAB);return r;
}
function walkArrow(){
  const g=new T.Group(),c='#ffcf4a',o={emissive:'#a86a00'};g.add(walkFlat(bx(c,.6,.05,.2,-.25,.04,0,o)));
  const h=walkFlat(cone(c,.3,.5,.3,.08,0,3));h.material=mat(c,o);h.rotation.z=-Math.PI/2;h.scale.x=.15;g.add(h);g.scale.setScalar(.7);g.traverse(n=>{n.raycast=()=>{};});g.visible=false;return g;
}
function walkMapSVG(){
  const g=walkGraph(),O=WALK_MAP.orchard,P=WALK_MAP.pond,hn=g.N[WALK_MAP.home];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  Object.keys(g.N).forEach(n=>{const q=g.N[n];x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);});z1=Math.max(z1,hn[1]+18);
  x0-=12;z0-=12;x1+=12;z1+=6;
  let h='<svg viewBox="'+x0+' '+z0+' '+(x1-x0)+' '+(z1-z0)+'" role="img" aria-label="Map of the farm"><rect x="'+x0+'" y="'+z0+'" width="'+(x1-x0)+'" height="'+(z1-z0)+'" fill="#cfe5b8"/><rect x="'+O[0]+'" y="'+O[1]+'" width="'+(O[2]-O[0])+'" height="'+(O[3]-O[1])+'" fill="#a9d38c"/><ellipse cx="'+P[0]+'" cy="'+P[1]+'" rx="'+P[2]+'" ry="'+P[3]+'" fill="#8cc3e3"/>';
  g.E.forEach(E=>{const W=WALK_WAYS[E.kind];h+='<line x1="'+E.A[0]+'" y1="'+E.A[1]+'" x2="'+E.B[0]+'" y2="'+E.B[1]+'" stroke="'+W.map+'" stroke-width="'+W.mw+'" stroke-linecap="round"'+(W.dash?' stroke-dasharray="'+W.dash+'"':'')+'/>';});
  h+='<polyline id="wmRoute" fill="none" stroke="#e07a2f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" points=""/>';
  h+='<path d="M'+(hn[0]-7)+' '+(hn[1]+17)+' v-8 l7 -7 l7 7 v8 Z" fill="#c9506b" stroke="#fff" stroke-width="2"/>';
  h+='<circle id="wmRabbit" r="6" fill="#fffaf0" stroke="#3a2a1c" stroke-width="2.5" cx="'+hn[0]+'" cy="'+hn[1]+'"/></svg>';
  return h;
}

/* --- start, move, draw and finish --- */
/* PLAY says who walks (a kit, a household rabbit, or nobody for the main rabbit); it is kept in walk3.who until she is home */
function openWalk3(){
  const s=state,A=actor(),t=s.apMax?s.ap/s.apMax:1;
  const tod=t>.9?'morning':t>.66?'noon':t>.33?'evening':'night',kid=!!A.kit&&!A.house;
  const who=PLAY;endPlay();closeAllBubbles();V3.hover=null;V3.down=null;V3.dragging=false;V3.host.style.cursor='';
  const W=walkScene(tod),rab=walkRabbit(A,kid),arrow=walkArrow();W.sc.add(rab);W.sc.add(arrow);W.sc.updateMatrixWorld();/* so a tap before the first frame still finds the lanes */
  const h0=walkHomeEdge(),p=walkAt(h0.e,h0.t),q=walkAt(h0.e,1-h0.t),head=Math.atan2(-(q[1]-p[1]),q[0]-p[0]);
  const el=V3.host,asp=(el.clientWidth||1)/(el.clientHeight||1),cam=new T.PerspectiveCamera(walkFov(asp),asp,.1,170);
  walk3={tod:tod,who:who,sc:W.sc,home:W.home,rab:rab,rig:rab.userData.rig,kid:kid,arrow:arrow,cam:cam,e:h0.e,t:h0.t,x:p[0],z:p[1],head:head,yaw:head,camYaw:head,ph:0,path:[],away:false,homeOn:false,hint:true,resized:false,last:performance.now()};
  walkCamera(walk3,1);
  const hud=document.createElement('div');hud.id='walkHud';
  hud.innerHTML='<div class="wcard"><div id="walkMap">'+walkMapSVG()+'</div><p id="walkDist">Home: 0 m</p></div><p id="walkHint">Tap a lane or path to hop there.</p><button class="btn primary" id="walkHomeBtn">🏠 Head home</button>';
  $('#stage').appendChild(hud);$('#walkHomeBtn').addEventListener('click',()=>{if(!walk3)return;walk3.homeOn=true;$('#walkHomeBtn').classList.add('on');SFX.pop();});
  $('#game').classList.add('walking');SFX.patter();
}
function walkCamera(w,k){
  const hx=Math.cos(w.camYaw),hz=-Math.sin(w.camYaw),cam=w.cam,want=new T.Vector3(w.x-hx*4,2.5,w.z-hz*4);
  if(k>=1)cam.position.copy(want);else cam.position.lerp(want,k);cam.lookAt(w.x+hx*1.5,.3,w.z+hz*1.5);cam.updateMatrixWorld();
}
/* a one-finger tap or click: the nearest point on a way, or home when it lands on the yard */
function walkTap(cx,cy){
  const w=walk3;if(!w)return;const r=V3.r.domElement.getBoundingClientRect();
  V3.ray.setFromCamera(new T.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),w.cam);
  const hit=V3.ray.intersectObjects(w.sc.children,true)[0];if(!hit)return;
  let o=hit.object,home=false;while(o){if(o.userData.home){home=true;break;}o=o.parent;}
  const tgt=home?walkHomeEdge():walkSnap(hit.point.x,hit.point.z);if(!tgt)return;
  w.path=walkRoute({e:w.e,t:w.t},tgt);SFX.patter();
  if(w.hint){w.hint=false;const h=$('#walkHint');if(h)h.remove();}
}
function walkFrame(now){
  const w=walk3,dt=Math.min(.5,(now-w.last)/1000)||0;w.last=now;
  let left=WALK_SPEED*dt;const moving=w.path.length>0;
  while(left>0&&w.path.length){const p=w.path[0],dx=p.x-w.x,dz=p.z-w.z,d=Math.hypot(dx,dz);w.e=p.e;if(d>1e-3)w.head=Math.atan2(-dz,dx);
    if(d<=left){w.x=p.x;w.z=p.z;left-=d;w.path.shift();}else{w.x+=dx/d*left;w.z+=dz/d*left;left=0;}}
  w.t=walkProj(w.e,w.x,w.z).t;
  const hd=walkHomeDist(w);if(hd>WALK_HOME_R)w.away=true;
  if(w.away&&hd<.2&&!w.path.length){finishWalk3();return;}
  /* she hops with a small bounce while she has somewhere to go, and sits when she gets there */
  let dy=w.head-w.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));w.yaw+=dy*Math.min(1,dt*9);
  if(moving)w.ph+=dt*9;const b=moving?Math.abs(Math.sin(w.ph)):0;
  w.rab.position.set(w.x,b*.16,w.z);w.rab.rotation.y=w.yaw;
  poseRabbit(w.rig,moving?'hop':'sit',b>.35?0:1,now,dt,{kid:w.kid});
  let cy=w.head-w.camYaw;cy=Math.atan2(Math.sin(cy),Math.cos(cy));w.camYaw+=cy*Math.min(1,dt*2.2);walkCamera(w,Math.min(1,dt*4));
  /* the way home: a marker by the rabbit pointing to the next corner, and the route on the map */
  const way=walkHomeWay(w);let nx=null;for(const q of way)if(Math.hypot(q[0]-w.x,q[1]-w.z)>.3){nx=q;break;}
  const A=w.arrow;A.visible=w.homeOn&&!!nx;
  if(A.visible){const ax=nx[0]-w.x,az=nx[1]-w.z,al=Math.hypot(ax,az),f=.9+Math.sin(now/250)*.08;A.position.set(w.x+ax/al*f,.06,w.z+az/al*f);A.rotation.y=Math.atan2(-az,ax);}
  const md=$('#wmRabbit');if(md){md.setAttribute('cx',w.x.toFixed(1));md.setAttribute('cy',w.z.toFixed(1));}
  const rt=$('#wmRoute');if(rt)rt.setAttribute('points',w.homeOn?[[w.x,w.z]].concat(way).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '):'');
  const txt='Home: '+Math.round(hd/10)*10+' m',el=$('#walkDist');if(el&&el.textContent!==txt)el.textContent=txt;
  V3.r.render(w.sc,w.cam);
}
/* tall phone screens get a wider view, so the hedges beside the lane still show */
function walkFov(asp){return asp<1?68:50;}
function walkResize(w,h){const w3=walk3;if(!w3)return;w3.resized=true;w3.cam.aspect=w/h;w3.cam.fov=walkFov(w/h);w3.cam.updateProjectionMatrix();}
/* Back at the gate: the same reward as a sunny 2D walk, given once, then the yard comes back as it was. */
function finishWalk3(){
  const w=walk3;if(!w)return;walk3=null;
  $('#game').classList.remove('walking');const hud=$('#walkHud');if(hud)hud.remove();
  if(w.resized)resize3D();
  PLAY=w.who;
  const s=state,A=actor(),n=A.name;
  const found=A.stage!=='kit'&&chance(.3);
  if(found)s.inv.treats++;
  const text=forA(n+' hopped all round the farm '+WALK_WORDS[w.tod]+', sniffing every gate and hedge, and she came home with her ears up.'+(found?' You picked a handful of dandelions on the way back: one treat.':''),A);
  gainA('fun',25);gainA('bond',5);s.dayBond++;s.ap=Math.max(0,s.ap-1);endPlay();track('explore');
  log(text,'good',true);SFX.honk();
  openModal('<h2>Back in the yard</h2><p>'+esc(text)+'</p><p>Fun +25, trust +5.'+(found?' Treats +1.':'')+'</p><div class="row"><button class="btn primary" data-do="close">Back to the hutch</button></div>');
  render();save();
}
