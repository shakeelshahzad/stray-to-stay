'use strict';
/* Old 2D SVG art for pop-ups and the flat room, plus the floor maths. */
/* ---------- drawing ---------- */
function dogHead(f,mood,cx,cy,look){
  const eye='#3b2a1a',ear=f.patches?f.patches[0]:shade(f.base,.78);
  let s='<g transform="translate('+(cx+34)+' '+(cy+44)+')">';
  /* floppy ears hang beside the head */
  s+='<g class="ear"><path d="M-60 -62 C -78 -50, -76 -14, -60 -8 C -50 -10, -46 -40, -52 -62 Z" fill="'+ear+'"/></g>';
  s+='<g class="ear" style="animation-delay:.6s"><path d="M-8 -62 C 10 -50, 8 -14, -8 -8 C -18 -10, -22 -40, -16 -62 Z" fill="'+ear+'"/></g>';
  s+='<circle cx="-34" cy="-44" r="31" fill="'+f.base+'"/>';
  if(f.patches)s+='<path d="M-62 -52 a31 31 0 0 1 22 -22 L-30 -44 Z" fill="'+f.patches[1]+'"/>';
  if(f.tux)s+='<path d="M-40 -74 L-28 -74 L-30 -30 L-38 -30 Z" fill="'+f.belly+'"/>';
  if(f.stripe)s+='<path d="M-42 -72 l 2 10 M-34 -73 l 0 10 M-26 -72 l -2 10" stroke="'+f.stripe+'" stroke-width="4" stroke-linecap="round"/>';
  /* muzzle */
  s+='<ellipse cx="-34" cy="-26" rx="17" ry="12" fill="'+f.belly+'" opacity=".95"/>';
  if(mood==='happy'){
    s+='<path d="M-52 -46 q 7 -8 14 0 M-30 -46 q 7 -8 14 0" fill="none" stroke="#1d1a26" stroke-width="3" stroke-linecap="round"/>';
  }else if(mood==='sleep'){
    s+='<path d="M-52 -48 q 7 7 14 0 M-30 -48 q 7 7 14 0" fill="none" stroke="#1d1a26" stroke-width="2.6" stroke-linecap="round"/>';
  }else{
    const pr=mood==='ok'?4.5:5;
    s+='<g class="eyes"><ellipse cx="-45" cy="-47" rx="5.5" ry="6.5" fill="#fff"/><ellipse cx="-23" cy="-47" rx="5.5" ry="6.5" fill="#fff"/>';
    s+='<ellipse cx="-45" cy="-46" rx="'+pr+'" ry="5.5" fill="'+eye+'"/><ellipse cx="-23" cy="-46" rx="'+pr+'" ry="5.5" fill="'+eye+'"/><circle cx="-47" cy="-48" r="1.6" fill="#fff"/><circle cx="-25" cy="-48" r="1.6" fill="#fff"/></g>';
    if(mood==='sad'||mood==='sick')s+='<path d="M-54 -58 L-38 -54 M-14 -58 L-30 -54" stroke="'+f.base+'" stroke-width="5" stroke-linecap="round"/>';
  }
  /* nose and mouth */
  s+='<ellipse cx="-34" cy="-33" rx="6.5" ry="4.5" fill="#1d1a26"/><ellipse cx="-36" cy="-34.5" rx="2" ry="1.2" fill="#fff" opacity=".5"/>';
  if(mood==='sad'||mood==='sick')s+='<path d="M-40 -20 q 6 -5 12 0" fill="none" stroke="#1d1a26" stroke-width="1.8"/>';
  else{
    s+='<path d="M-34 -29 v 4 M-34 -25 q -5 6 -11 1 M-34 -25 q 5 6 11 1" fill="none" stroke="#1d1a26" stroke-width="1.8" stroke-linecap="round"/>';
    if(mood==='happy')s+='<path d="M-39 -22 q 5 12 10 0 Z" fill="#e58a98"/>';
  }
  /* collar */
  s+=neckSVG(look||LOOK0);
  if(mood==='sick')s+='<ellipse cx="-70" cy="-80" rx="9" ry="6" fill="#aab" opacity=".7"/><ellipse cx="-80" cy="-76" rx="7" ry="5" fill="#aab" opacity=".7"/>';
  return s+'</g>';
}
function starPts(cx,cy,R,r){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;p.push((cx+Math.cos(a)*q).toFixed(1)+','+(cy+Math.sin(a)*q).toFixed(1));}return p.join(' ');}
/* collar, neck tag and anything worn on the head, in head coordinates */
function neckSVG(l){
  const wc=WCOLORS[l.wearColor],tc=WCOLORS[l.tagColor];let s='';
  if(l.wear==='bandana')s+='<path d="M-60 -22 Q -34 -6 -8 -22 L-34 6 Z" fill="'+wc+'"/><circle cx="-40" cy="-12" r="2" fill="#fff" opacity=".7"/><circle cx="-28" cy="-12" r="2" fill="#fff" opacity=".7"/><circle cx="-34" cy="-3" r="2" fill="#fff" opacity=".7"/>';
  if(l.wear==='raincoat')s+='<path d="M-62 -24 L-34 -14 L-48 2 Z M-6 -24 L-34 -14 L-20 2 Z" fill="'+wc+'" stroke="'+shade(wc,.7)+'" stroke-width="1.5"/>';
  s+='<path d="M-60 -22 q 26 18 52 0" fill="none" stroke="'+WCOLORS[l.collar]+'" stroke-width="6" stroke-linecap="round"/>';
  if(l.wear!=='bandana'){
    if(l.tag==='round')s+='<circle cx="-34" cy="-8" r="4.5" fill="'+tc+'"/>';
    else if(l.tag==='heart')s+='<path d="M-34 0 C -44 -7 -41 -15 -34 -10 C -27 -15 -24 -7 -34 0 Z" fill="'+tc+'"/>';
    else if(l.tag==='star')s+='<polygon points="'+starPts(-34,-7,7,3)+'" fill="'+tc+'"/>';
    else if(l.tag==='bone')s+='<g fill="'+tc+'"><rect x="-41" y="-10" width="14" height="5" rx="2"/><circle cx="-41" cy="-10" r="3"/><circle cx="-41" cy="-5" r="3"/><circle cx="-27" cy="-10" r="3"/><circle cx="-27" cy="-5" r="3"/></g>';
  }
  if(l.wear==='bow')s+='<g transform="translate(-14 -70) rotate(20)"><path d="M0 0 L-13 -9 L-13 9 Z M0 0 L13 -9 L13 9 Z" fill="'+wc+'"/><circle r="4" fill="'+shade(wc,.8)+'"/></g>';
  if(l.wear==='hat')s+='<path d="M-50 -68 L-22 -70 L-40 -108 Z" fill="'+wc+'"/><path d="M-46 -78 L-26 -79 M-43 -90 L-31 -90" stroke="#fff" stroke-width="3" opacity=".75"/><circle cx="-40" cy="-108" r="5" fill="#fff"/><path d="M-50 -68 Q -36 -60 -22 -70" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/>';
  return s;
}
/* sweater, dress, striped shirt, star pyjamas or raincoat over the body, one shape per pose */
function bodyWear(l,pose){
  if(l.wear!=='sweater'&&l.wear!=='dress')return coatWear(l,pose);
  const c=WCOLORS[l.wearColor],d=shade(c,.78);let s='';
  if(pose==='walk'){
    if(l.wear==='dress')s+='<path d="M-38 6 L36 6 L48 26 Q 36 20 24 26 Q 12 20 0 26 Q -12 20 -24 26 Q -36 20 -50 26 Z" fill="'+d+'"/>';
    s+='<ellipse cx="-6" cy="-4" rx="46" ry="25" fill="'+c+'"/><path d="M-30 -26 v44 M-10 -29 v50 M10 -27 v48" stroke="'+d+'" stroke-width="3" opacity=".6"/>';
  }else if(pose==='sleep'||pose==='lie'){
    if(l.wear==='dress')s+='<path d="M-30 26 L40 26 L50 42 Q 38 36 26 42 Q 14 36 2 42 Q -10 36 -22 42 Q -34 36 -40 40 Z" fill="'+d+'"/>';
    s+='<ellipse cx="2" cy="12" rx="46" ry="22" fill="'+c+'"/><path d="M-20 -6 v34 M2 -9 v42 M24 -6 v36" stroke="'+d+'" stroke-width="3" opacity=".6"/>';
  }else{
    if(l.wear==='dress')s+='<path d="M-44 6 L44 6 L56 34 Q 42 26 28 34 Q 14 26 0 34 Q -14 26 -28 34 Q -42 26 -56 34 Z" fill="'+d+'"/>';
    s+='<path d="M-46 -14 Q 0 -46 46 -14 L44 12 Q 0 22 -44 12 Z" fill="'+c+'"/><path d="M-24 -30 v40 M0 -36 v50 M24 -30 v40" stroke="'+d+'" stroke-width="3" opacity=".6"/>';
  }
  if(l.wear==='dress')s+='<circle cx="'+(pose==='sit'||!pose?0:-6)+'" cy="'+(pose==='walk'?-2:pose==='lie'||pose==='sleep'?12:-6)+'" r="3.5" fill="#fff" opacity=".8"/>';
  return s;
}
/* the newer body outfits: the same cover as the sweater, then stripes, stars or raincoat buttons */
function coatWear(l,pose){
  const w=l.wear;if(w!=='stripes'&&w!=='pyjamas'&&w!=='raincoat')return '';
  const c=WCOLORS[l.wearColor],d=shade(c,.7),lie=pose==='sleep'||pose==='lie';
  /* centre and radii of the cover, per pose */
  const e=pose==='walk'?[-6,-4,46,25]:lie?[2,12,46,22]:[0,-6,44,20];let s;
  if(pose==='walk'||lie)s='<ellipse cx="'+e[0]+'" cy="'+e[1]+'" rx="'+e[2]+'" ry="'+e[3]+'" fill="'+c+'"/>';
  else s='<path d="M-46 -14 Q 0 -46 46 -14 L44 12 Q 0 22 -44 12 Z" fill="'+c+'"/>';
  const P=(fx,fy)=>[e[0]+fx*e[2],e[1]+fy*e[3]];
  if(w==='stripes')[-.55,-.05,.45].forEach(fy=>{const y=e[1]+fy*e[3],hw=e[2]*Math.sqrt(1-fy*fy)*.9;s+='<path d="M'+(e[0]-hw).toFixed(1)+' '+y.toFixed(1)+' H'+(e[0]+hw).toFixed(1)+'" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>';});
  else if(w==='pyjamas')[[-.5,-.3],[-.05,.4],[.3,-.45],[.62,.2],[.12,-.02],[-.38,.38]].forEach(q=>{const p=P(q[0],q[1]);s+='<polygon points="'+starPts(p[0],p[1],5.5,2.3)+'" fill="#fff" opacity=".9"/>';});
  else{const a=P(.05,-.8),b=P(.05,.75);s+='<path d="M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1]+'" stroke="'+d+'" stroke-width="2.5"/>';
    [-.3,0,.3].forEach(fy=>{const p=P(.17,fy);s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.2" fill="#f6efe2" stroke="'+d+'" stroke-width="1.2"/>';});
    const g=P(.55,-.4);s+='<ellipse cx="'+g[0]+'" cy="'+g[1]+'" rx="'+(e[2]*.3)+'" ry="'+(e[3]*.16)+'" fill="#fff" opacity=".3"/>';}
  return s;
}
function spots(f,list){if(!f.patches)return '';return list.map(p=>'<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="'+p[2]+'" ry="'+p[3]+'" fill="'+f.patches[p[4]||0]+'"/>').join('');}
/* The dog faces left by default; the bottom of every pose sits at y=40 so poses swap in place. */
function dogSVG(furKey,mood,o){
  o=o||{};const f=FURS[furKey]||FURS.golden;const pose=o.pose||'sit';const leg=o.leg||0;const look=o.look?lookOf({look:o.look}):LOOK0;
  let s='<g>';
  if(pose==='walk'){
    const a=[0,7,0,-7][leg%4];
    s+='<g class="tail"><path d="M50 -10 C 76 -14, 84 -48, 70 -70" fill="none" stroke="'+f.base+'" stroke-width="11" stroke-linecap="round"/></g>';
    s+='<rect x="'+(22+a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/><rect x="'+(-26-a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/>';
    s+='<ellipse cx="0" cy="-4" rx="58" ry="27" fill="'+f.base+'"/><ellipse cx="2" cy="8" rx="34" ry="13" fill="'+f.belly+'"/>';
    if(f.stripe)s+='<path d="M-10 -30 q 10 10 2 22 M10 -30 q 10 10 2 22 M30 -24 q 8 8 2 18" fill="none" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    s+=spots(f,[[16,-14,14,10],[40,2,9,7,1],[-14,-18,8,6,1]]);
    s+=bodyWear(look,'walk');
    s+='<rect x="'+(40-a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/><rect x="'+(-46+a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/>';
    if(f.tux)s+='<ellipse cx="'+(-40+a+6)+'" cy="38" rx="7" ry="4" fill="'+f.belly+'"/><ellipse cx="'+(-26-a+6)+'" cy="38" rx="7" ry="4" fill="'+f.belly+'"/>';
    s+=dogHead(f,mood,-52,-38,look);
  }else if(pose==='sleep'||pose==='lie'){
    s+='<ellipse cx="4" cy="14" rx="60" ry="26" fill="'+f.base+'"/>';
    if(f.stripe)s+='<path d="M0 -8 q 10 10 2 22 M20 -6 q 10 10 2 22 M38 0 q 8 8 2 18" fill="none" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    s+=spots(f,[[20,2,14,10],[46,20,9,7,1],[-10,20,7,5,1]]);
    s+=bodyWear(look,pose);
    s+='<path d="M52 24 C 80 30, 60 48, 10 44" fill="none" stroke="'+f.base+'" stroke-width="11" stroke-linecap="round"/>';
    s+='<ellipse cx="-26" cy="32" rx="12" ry="6" fill="'+f.base+'"/>';
    if(f.tux)s+='<ellipse cx="-26" cy="33" rx="9" ry="4" fill="'+f.belly+'"/>';
    s+=dogHead(f,pose==='lie'&&mood!=='sleep'?mood:'sleep',-40,-6,look);
    if(pose==='sleep')s+='<text class="zz" x="-6" y="-48">z</text><text class="zz zz2" x="10" y="-62">z</text>';
  }else{
    const rx=o.pregnant?58:50,ry=o.pregnant?44:40;
    s+='<g class="tail"><path d="M44 16 C 80 10, 88 -34, 64 -56" fill="none" stroke="'+f.base+'" stroke-width="12" stroke-linecap="round"/>';
    if(f.stripe)s+='<path d="M66 -30 l 10 4 M74 -8 l 11 2" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    s+='</g>';
    s+='<ellipse cx="0" cy="0" rx="'+rx+'" ry="'+ry+'" fill="'+f.base+'"/>';
    s+='<ellipse cx="-4" cy="10" rx="'+(rx*.5)+'" ry="'+(ry*.6)+'" fill="'+f.belly+'"/>';
    if(f.stripe)s+='<path d="M-4 -38 q 10 12 2 26 M14 -36 q 10 12 2 26 M30 -28 q 8 10 2 22" fill="none" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    s+=spots(f,[[22,-16,14,11],[36,16,9,8,1],[-30,-20,7,6,1]]);
    s+=bodyWear(look,'sit');
    /* front legs */
    s+='<rect x="-38" y="-2" width="14" height="42" rx="6" fill="'+f.base+'"/><rect x="-16" y="-2" width="14" height="42" rx="6" fill="'+f.base+'"/>';
    s+='<ellipse cx="-32" cy="37" rx="12" ry="6" fill="'+(f.tux?f.belly:f.base)+'"/><ellipse cx="-9" cy="38" rx="12" ry="6" fill="'+(f.tux?f.belly:f.base)+'"/>';
    s+=dogHead(f,mood,-34,-44,look);
  }
  return s+'</g>';
}
function moodOf(s){
  if(s.sick||s.health<30)return 'sick';
  const m=Math.min(s.stats.food,s.stats.water,s.stats.fun,s.stats.clean);
  if(m<25)return 'sad';
  if(s.stats.fun>55&&s.stats.bond>35)return 'happy';
  return 'ok';
}
/* The room is drawn isometric: a diamond floor seen from a high corner, so the whole room fits on screen.
   u runs along the right-hand wall (0 at the back corner), v along the left-hand wall. */
const ISO={cx:400,top:170,w:720,h:380,wall:150};
function isoP(u,v){return [ISO.cx+(u-v)*ISO.w/2,ISO.top+(u+v)*ISO.h/2];}
function isoZ(u,v,z){const p=isoP(u,v);return [p[0],p[1]-(z||0)];}
function isoUV(x,y){const a=(x-ISO.cx)/(ISO.w/2),b=(y-ISO.top)/(ISO.h/2);return [(a+b)/2,(b-a)/2];}
function P(u,v,z){const p=isoZ(u,v,z);return p[0].toFixed(1)+','+p[1].toFixed(1);}
function poly(pts,fill,extra){return '<polygon points="'+pts.join(' ')+'" fill="'+fill+'"'+(extra||'')+'/>';}
function seg(a,b,stroke,w){return '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';}
function isoBox(u0,v0,u1,v1,h,top,left,right){return poly([P(u0,v0,h),P(u1,v0,h),P(u1,v1,h),P(u0,v1,h)],top)+poly([P(u0,v1,0),P(u1,v1,0),P(u1,v1,h),P(u0,v1,h)],left)+poly([P(u1,v0,0),P(u1,v1,0),P(u1,v1,h),P(u1,v0,h)],right);}
function spotAt(u,v){const p=isoP(u,v);return {x:Math.round(p[0]),y:Math.round(p[1])};}
const SPOTS={lamp:spotAt(.06,.1),post:spotAt(.12,.42),toybox:spotAt(.36,.07),bed:spotAt(.5,.38),litter:spotAt(.06,.86),door:spotAt(.16,.96),nest:spotAt(.4,.85),food:spotAt(.82,.32),water:spotAt(.88,.44),kitchen:spotAt(.56,.15)};
const DOGSPOT={eat:{x:SPOTS.food.x-42,y:SPOTS.food.y+2,dir:-1},drink:{x:SPOTS.water.x-42,y:SPOTS.water.y+2,dir:-1},litter:{x:SPOTS.litter.x,y:SPOTS.litter.y+17,dir:1},bed:{x:SPOTS.bed.x,y:SPOTS.bed.y+2},post:{x:SPOTS.post.x+42,y:SPOTS.post.y+6,dir:1},nest:{x:SPOTS.nest.x+56,y:SPOTS.nest.y+4,dir:1},toybox:{x:SPOTS.toybox.x-30,y:SPOTS.toybox.y+22,dir:-1}};
function depthF(y){return .78+.3*(y-ISO.top)/ISO.h;}
/* Keep a point on the floor and out of the kitchen counter and the toilet booth. S is the room size (default: the current room). */
function clampFloor(x,y,S){
  S=S||roomS();const uv=isoUV(x,y),m=.48/S;let u=clamp(uv[0],m,1-m),v=clamp(uv[1],m,1-m);
  const K=kitchenZone(S),B=boothZone(S);
  if(u>K.u&&v<K.v){if(u-K.u<K.v-v)u=K.u;else v=K.v;}
  if(u<B.u&&v>B.v){if(B.u-u<v-B.v)u=B.u;else v=B.v;}
  u=Math.max(u,.62/S);
  const p=isoP(u,v);return [p[0],p[1]];
}
function onFloor(x,y){const uv=isoUV(x,y);return uv[0]>-.03&&uv[0]<1.03&&uv[1]>-.03&&uv[1]<1.03;}
function item(id,x,y,inner){const d=depthF(y);return '<g data-item="'+id+'" data-y="'+y+'" class="hot" transform="translate('+x+' '+y+') scale('+d.toFixed(3)+')">'+inner+'</g>';}
function drawBowl(kind,full){
  const rim=kind==='food'?'#d9c8b3':'#cfd8e3',inner=kind==='food'?(full?'#9c6b40':'#efe6d8'):(full?'#7fb0e6':'#efe6d8');
  let s='<ellipse cx="0" cy="2" rx="32" ry="11" fill="#1a1830" opacity=".35"/><path d="M-28 -9 q 0 14 28 14 q 28 0 28 -14 Z" fill="'+shade(rim,.72)+'"/><ellipse cx="0" cy="-9" rx="28" ry="10" fill="'+rim+'"/><ellipse cx="0" cy="-9" rx="22" ry="7" fill="'+inner+'"/>';
  if(kind==='food'&&full)s+='<circle cx="-8" cy="-11" r="2.3" fill="#6b4426"/><circle cx="4" cy="-8" r="2.3" fill="#6b4426"/><circle cx="12" cy="-12" r="2.3" fill="#6b4426"/><circle cx="-2" cy="-13" r="2.3" fill="#6b4426"/>';
  if(kind==='water'&&full)s+='<ellipse cx="-6" cy="-11" rx="6" ry="2" fill="#fff" opacity=".5"/>';
  return s;
}
function drawBed(lvl){
  let s='<ellipse cx="0" cy="4" rx="104" ry="30" fill="#1a1830" opacity=".35"/>';
  if(!lvl)s+='<path d="M-72 -44 L72 -44 L72 -12 L-72 -12 Z" fill="#7a5a40"/><path d="M-84 -12 L84 -12 L84 14 L-84 14 Z" fill="#9b7452"/><path d="M-84 -12 L-72 -44 L72 -44 L84 -12 Z" fill="#5e442f"/><ellipse cx="0" cy="-10" rx="62" ry="15" fill="#b58b6f"/><path d="M-30 6 h 60" stroke="#7a5a40" stroke-width="2" opacity=".6"/>';
  else if(lvl===1)s+='<path d="M-92 -8 a92 30 0 0 0 184 0 L92 6 a92 30 0 0 1 -184 0 Z" fill="#5c3b4e"/><ellipse cx="0" cy="-8" rx="92" ry="30" fill="#7a4e64"/><ellipse cx="0" cy="-12" rx="72" ry="20" fill="#b58b6f"/>';
  else s+='<path d="M-104 -10 a104 34 0 0 0 208 0 L104 6 a104 34 0 0 1 -208 0 Z" fill="#6a4258"/><ellipse cx="0" cy="-10" rx="104" ry="34" fill="#8a5a74"/><ellipse cx="0" cy="-14" rx="82" ry="23" fill="#d9b8a0"/><ellipse cx="-34" cy="-24" rx="26" ry="11" fill="#f1e2d3"/><path d="M78 -34 q 6 -8 12 0 q -6 8 -12 0 Z" fill="#ec8f9f"/>';
  return s;
}
/* The toilet corner: a puppy pad, then a dog flap in the wall, then a little garden run. */
function drawPad(lvl,clean){
  const pad=clean?'#dfe9f3':'#b9b39f';
  let s='<ellipse cx="0" cy="6" rx="58" ry="14" fill="#1a1830" opacity=".35"/>';
  if(!lvl)s+='<path d="M-52 -2 L52 -2 L44 -22 L-44 -22 Z" fill="'+pad+'"/><path d="M-48 -4 L48 -4 L41 -19 L-41 -19 Z" fill="none" stroke="#9fb6cf" stroke-width="2"/>'+(clean?'':'<ellipse cx="6" cy="-10" rx="12" ry="5" fill="#8c7b6a" opacity=".8"/>');
  else if(lvl===1)s+='<path d="M-50 0 L50 0 L50 -34 Q 0 -72 -50 -34 Z" fill="#b8c6d1"/><path d="M-50 0 L50 0 L50 10 L-50 10 Z" fill="#8a9aa7"/><path d="M-18 0 L18 0 L18 -30 Q 0 -46 -18 -30 Z" fill="#1a1830"/><path d="M-16 -2 L16 -2 L16 -28 Q 0 -40 -16 -28 Z" fill="'+(clean?'#9db0bd':'#6e7a84')+'" opacity=".8"/><rect x="-20" y="-44" width="40" height="5" rx="2" fill="#6b7280"/>';
  else s+='<rect x="-54" y="-30" width="108" height="34" rx="8" fill="'+(clean?'#4f8a4a':'#6f7a46')+'"/><path d="M-52 -30 h104 M-52 -18 h104" stroke="#8a6353" stroke-width="3"/>'+[-44,-30,-16,-2,12,26,40].map(x=>'<rect x="'+x+'" y="-40" width="5" height="26" fill="#a37a4f"/>').join('')+'<circle cx="-36" cy="-34" r="5" fill="'+(clean?'#8ccba0':'#ee6a6a')+'"/>';
  return s;
}
function drawChew(){return '<ellipse cx="0" cy="2" rx="36" ry="11" fill="#1a1830" opacity=".35"/><ellipse cx="0" cy="0" rx="34" ry="11" fill="#6f5238"/><g transform="translate(0 -6) rotate(-18)"><rect x="-26" y="-7" width="52" height="14" rx="7" fill="#e9dcc4"/><circle cx="-26" cy="-5" r="7" fill="#e9dcc4"/><circle cx="-26" cy="5" r="7" fill="#e9dcc4"/><circle cx="26" cy="-5" r="7" fill="#e9dcc4"/><circle cx="26" cy="5" r="7" fill="#e9dcc4"/><path d="M-16 -6 l 6 12 M-6 -6 l 6 12 M4 -6 l 6 12" stroke="#c9b48e" stroke-width="2"/></g><circle cx="26" cy="-24" r="9" fill="#f3b354"/><circle cx="26" cy="-24" r="3" fill="#2b1d08"/>';}
function drawNest(lvl){return lvl?'<ellipse cx="0" cy="2" rx="60" ry="18" fill="#1a1830" opacity=".35"/><path d="M-56 -6 a56 18 0 0 0 112 0 L56 6 a56 18 0 0 1 -112 0 Z" fill="#8a6a46"/><ellipse cx="0" cy="-6" rx="56" ry="18" fill="#b8905f"/><ellipse cx="0" cy="-8" rx="44" ry="12" fill="#e9d6bf"/>':'<ellipse cx="0" cy="2" rx="56" ry="16" fill="#1a1830" opacity=".35"/><ellipse cx="0" cy="-2" rx="54" ry="16" fill="#9a7b8c"/><ellipse cx="0" cy="-5" rx="44" ry="11" fill="#c4a0b3"/>';}
function drawLamp(){return '<ellipse cx="0" cy="2" rx="24" ry="8" fill="#1a1830" opacity=".35"/><ellipse cx="0" cy="0" rx="22" ry="7" fill="#4a3a2e"/><rect x="-3" y="-124" width="6" height="124" fill="#5b4a3c"/><path d="M-36 -120 H36 L26 -164 H-26 Z" fill="#f0b45a"/>';}
/* The toilet booth in the corner: a frame and a door that swings shut while she goes. */
function drawBooth(){
  return '<ellipse cx="0" cy="2" rx="74" ry="14" fill="#1a1830" opacity=".3"/><rect x="-68" y="-152" width="9" height="152" fill="#6b4a33"/><rect x="59" y="-152" width="9" height="152" fill="#6b4a33"/><rect x="-74" y="-160" width="148" height="12" rx="4" fill="#8a6353"/><text x="0" y="-167" text-anchor="middle" font-size="13" font-family="Nunito Sans,sans-serif" font-weight="700" fill="#aaa3c6">privacy, please</text>'
    +'<g id="padDoor" class="pdoor'+(anim.doorShut?' shut':'')+'"><rect x="-59" y="-148" width="118" height="144" rx="4" fill="#a87d55"/><path d="M-59 -112 h118 M-59 -76 h118 M-59 -40 h118" stroke="#8a6353" stroke-width="2"/><path d="M0 -122 c -9 -11 -22 0 0 15 c 22 -15 9 -26 0 -15 Z" fill="#ec8f9f"/></g>';
}
/* The kitchen counter on the right-hand wall. Food sacks and milk bottles show what is in stock. */
function drawKitchen(s){
  const k=s.kitchen;let g='<g data-item="kitchen" data-y="'+SPOTS.kitchen.y+'" class="hot">';
  g+=poly([P(.56,.15,0),P(.97,.15,0),P(1,.19,0),P(.53,.19,0)],'#1a1830',' opacity=".3"');
  g+=isoBox(.56,0,.97,.15,64,'#d9cbb5','#8a6a4f','#6f5640');
  g+=poly([P(.56,.15,64),P(.97,.15,64),P(.97,.15,58),P(.56,.15,58)],'#b8a68c');
  [.585,.685,.785,.885].forEach(u=>{g+=poly([P(u,.15,8),P(u+.08,.15,8),P(u+.08,.15,52),P(u,.15,52)],'#9c7a5c');const q=isoZ(u+.066,.15,32);g+='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="2.2" fill="#e9d6bf"/>';});
  g+=poly([P(.6,0,96),P(.94,0,96),P(.94,.05,96),P(.6,.05,96)],'#7a5a40')+poly([P(.6,.05,96),P(.94,.05,96),P(.94,.05,91),P(.6,.05,91)],'#5e442f');
  for(let i=0;i<Math.min(7,k.milk);i++){const q=isoZ(.63+i*.044,.025,96);g+='<rect x="'+(q[0]-3.5).toFixed(1)+'" y="'+(q[1]-16).toFixed(1)+'" width="7" height="16" rx="2" fill="#f6f2ea"/><rect x="'+(q[0]-2).toFixed(1)+'" y="'+(q[1]-20).toFixed(1)+'" width="4" height="5" rx="1" fill="#e9a3ad"/>';}
  const sacks=Math.min(6,Math.ceil(k.food/5));
  for(let i=0;i<sacks;i++){const q=isoZ(.61+i*.058,.075,64),x=q[0],y=q[1];g+='<path d="M'+(x-9).toFixed(1)+' '+y.toFixed(1)+' L'+(x+9).toFixed(1)+' '+y.toFixed(1)+' L'+(x+8).toFixed(1)+' '+(y-21).toFixed(1)+' Q'+x.toFixed(1)+' '+(y-27).toFixed(1)+' '+(x-8).toFixed(1)+' '+(y-21).toFixed(1)+' Z" fill="#c98b4e"/><rect x="'+(x-6).toFixed(1)+'" y="'+(y-14).toFixed(1)+'" width="12" height="5" fill="#f3e3b1"/>';}
  g+=poly([P(.62,0,120),P(.9,0,120),P(.9,0,146),P(.62,0,146)],'#1f2a24',' stroke="#8a6353" stroke-width="3"');
  {const q=isoZ(.635,0,126);g+='<text transform="matrix(.884 .467 0 1 '+q[0].toFixed(1)+' '+q[1].toFixed(1)+')" font-size="10.5" font-family="Nunito Sans,sans-serif" font-weight="700" fill="#f1e9d8">'+k.food+' meals · '+k.milk+' milk</text>';}
  return g+'</g>';
}
/* Toys: each sits on the floor at y=0, about 50 units wide. */
function toySVG(k){
  switch(k){
    case 'rope':return '<path d="M-24 -6 C -10 -16, 10 4, 24 -6" stroke="#e9dcc4" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-18 -10 l 4 8 M-8 -9 l 4 8 M2 -7 l 4 8 M12 -8 l 4 8" stroke="#c9b48e" stroke-width="2"/><circle cx="-26" cy="-6" r="7" fill="#d9534f"/><circle cx="26" cy="-6" r="7" fill="#3c7fb8"/>';
    case 'teddy':return '<circle cx="0" cy="-12" r="13" fill="#9c6b40"/><circle cx="0" cy="-32" r="11" fill="#a87447"/><circle cx="-9" cy="-41" r="4.5" fill="#9c6b40"/><circle cx="9" cy="-41" r="4.5" fill="#9c6b40"/><ellipse cx="0" cy="-29" rx="5" ry="4" fill="#e9d6bf"/><circle cx="0" cy="-30" r="1.6" fill="#2b1d08"/><circle cx="-4" cy="-35" r="1.4" fill="#2b1d08"/><circle cx="4" cy="-35" r="1.4" fill="#2b1d08"/><circle cx="-12" cy="-6" r="5" fill="#a87447"/><circle cx="12" cy="-6" r="5" fill="#a87447"/><path d="M-6 -20 l 6 3 l 6 -3" stroke="#d9534f" stroke-width="3" fill="none"/>';
    case 'fish':return '<ellipse cx="-4" cy="-10" rx="18" ry="9" fill="#f08a3c"/><path d="M12 -10 L26 -20 L26 0 Z" fill="#e06a2c"/><path d="M-6 -18 v16 M2 -18 v16" stroke="#fff" stroke-width="2.5" opacity=".8"/><circle cx="-14" cy="-12" r="2.2" fill="#1d1a26"/>';
    case 'giraffe':return '<ellipse cx="4" cy="-14" rx="14" ry="8" fill="#f3c24d"/><path d="M-6 -16 L-12 -40" stroke="#f3c24d" stroke-width="7" stroke-linecap="round"/><ellipse cx="-15" cy="-43" rx="7" ry="5" fill="#f3c24d"/><circle cx="-17" cy="-45" r="1.4" fill="#2b1d08"/><path d="M-12 -48 v -5 M-16 -48 v -5" stroke="#8a5a2a" stroke-width="2"/><rect x="-6" y="-8" width="4" height="8" fill="#f3c24d"/><rect x="10" y="-8" width="4" height="8" fill="#f3c24d"/><circle cx="2" cy="-16" r="2.5" fill="#a8652a"/><circle cx="10" cy="-12" r="2" fill="#a8652a"/><circle cx="-9" cy="-30" r="1.8" fill="#a8652a"/>';
    case 'frisbee':return '<ellipse cx="0" cy="-6" rx="20" ry="7" fill="#d9534f"/><ellipse cx="0" cy="-8" rx="12" ry="4" fill="none" stroke="#f3b354" stroke-width="2"/>';
    case 'duck':return '<ellipse cx="2" cy="-9" rx="15" ry="9" fill="#f6d743"/><circle cx="-8" cy="-22" r="8" fill="#f6d743"/><path d="M-15 -22 l -8 2 l 8 3 Z" fill="#f08a3c"/><circle cx="-9" cy="-24" r="1.6" fill="#1d1a26"/><path d="M8 -12 q 6 -4 10 2" stroke="#e5c22f" stroke-width="2" fill="none"/>';
    case 'bubbles':return '<rect x="-14" y="-18" width="28" height="18" rx="4" fill="#7fb0e6"/><circle cx="0" cy="-26" r="7" fill="none" stroke="#cfe8ff" stroke-width="2"/><circle cx="10" cy="-36" r="4" fill="none" stroke="#cfe8ff" stroke-width="1.5"/><rect x="-8" y="-12" width="16" height="4" rx="2" fill="#2b4a6b"/>';
    case 'puzzle':return '<path d="M-24 0 L24 0 L20 -10 L-20 -10 Z" fill="#b8905f"/><circle cx="-12" cy="-6" r="3.5" fill="#d9534f"/><circle cx="0" cy="-6" r="3.5" fill="#3c7fb8"/><circle cx="12" cy="-6" r="3.5" fill="#f3b354"/>';
  }
  return '';
}
function propSVG(kind){
  if(kind==='bottle')return '<rect x="-8" y="-40" width="16" height="40" rx="5" fill="#fff" opacity=".9"/><rect x="-6" y="-30" width="12" height="26" rx="3" fill="#f3e3b1"/><rect x="-4" y="-50" width="8" height="12" rx="3" fill="#e9a3ad"/>';
  if(kind==='treat')return '<rect x="-10" y="-4" width="20" height="8" rx="4" fill="#c98b4e"/><circle cx="-10" cy="-3" r="4" fill="#c98b4e"/><circle cx="-10" cy="3" r="4" fill="#c98b4e"/><circle cx="10" cy="-3" r="4" fill="#c98b4e"/><circle cx="10" cy="3" r="4" fill="#c98b4e"/>';
  return toySVG(kind);
}
function drawToybox(s){
  const owned=TOY_KEYS.filter(k=>s.toys[k]);
  let g='<ellipse cx="0" cy="2" rx="42" ry="10" fill="#1a1830" opacity=".35"/>';
  owned.slice(-3).forEach((k,i)=>{g+='<g transform="translate('+(-18+i*18)+' -30) scale(.6)">'+toySVG(k)+'</g>';});
  g+='<path d="M-36 -36 L36 -36 L32 0 L-32 0 Z" fill="#3c7fb8"/><path d="M-37 -38 L37 -38 L37 -31 L-37 -31 Z" fill="#5a9ad0"/><text x="0" y="-11" text-anchor="middle" font-size="12" font-weight="700" fill="#f3e3b1" font-family="Nunito Sans,sans-serif">TOYS</text>';
  return g;
}
function sceneSVG(s){
  const t=s.apMax?s.ap/s.apMax:1,W=ISO.wall;
  const sky=t>.66?'#8fc0ea':t>.33?'#e2a16f':'#141b3d';
  const pt=(p,extra)=>'cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'"'+(extra||'');
  let g='<svg viewBox="0 0 800 580" role="img" aria-label="'+esc(s.name)+' at home, the whole room seen from above">';
  g+='<defs><linearGradient id="lwall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#211f3d"/><stop offset="1" stop-color="#2c2a4e"/></linearGradient><linearGradient id="rwall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#35325c"/><stop offset="1" stop-color="#29264a"/></linearGradient></defs>';
  g+='<rect width="800" height="580" fill="#121126"/>';
  /* the floor slab, cut away at the front like a dollhouse */
  g+=poly([P(1,0,0),P(1,1,0),P(1,1,-16),P(1,0,-16)],'#2a2132')+poly([P(0,1,0),P(1,1,0),P(1,1,-16),P(0,1,-16)],'#211a29');
  g+=poly([P(0,0),P(1,0),P(1,1),P(0,1)],'#3b303e');
  for(let i=1;i<10;i++)g+=seg(isoP(i/10,0),isoP(i/10,1),'#46384a',1.3);
  /* two back walls with skirting and a top edge */
  g+=poly([P(0,0,0),P(0,1,0),P(0,1,W),P(0,0,W)],'url(#lwall)')+poly([P(0,0,0),P(1,0,0),P(1,0,W),P(0,0,W)],'url(#rwall)');
  g+=poly([P(0,0,0),P(0,1,0),P(0,1,9),P(0,0,9)],'#4f4052')+poly([P(0,0,0),P(1,0,0),P(1,0,9),P(0,0,9)],'#5a4a5e');
  g+=poly([P(0,0,W),P(0,1,W),P(-.04,1,W),P(-.04,-.04,W)],'#4a4570')+poly([P(0,0,W),P(1,0,W),P(1,-.04,W),P(-.04,-.04,W)],'#57527e');
  g+=poly([P(0,1,0),P(-.04,1,0),P(-.04,1,W),P(0,1,W)],'#3a3662')+poly([P(1,0,0),P(1,-.04,0),P(1,-.04,W),P(1,0,W)],'#3a3662');
  /* window on the right-hand wall; its sky follows the time of day */
  const win=[P(.16,0,62),P(.42,0,62),P(.42,0,130),P(.16,0,130)];
  g+=poly(win,sky);
  if(t<=.33)[[.2,120],[.25,80],[.37,110],[.4,74]].forEach(q=>{g+='<circle '+pt(isoZ(q[0],0,q[1]))+' r="1.4" fill="#fff"/>';});
  g+='<circle '+pt(isoZ(t>.66?.22:.35,0,t>.33?108:112))+' r="10" fill="'+(t<=.33?'#f3e3b1':'#fff2b3')+'" opacity=".95"/>';
  g+=poly(win,'none',' stroke="#6e5a62" stroke-width="6" stroke-linejoin="round"')+seg(isoZ(.29,0,62),isoZ(.29,0,130),'#6e5a62',4)+seg(isoZ(.16,0,96),isoZ(.42,0,96),'#6e5a62',4);
  g+=poly([P(.14,0,58),P(.44,0,58),P(.44,.04,58),P(.14,.04,58)],'#7a6670');
  {const p=isoZ(.2,.02,58);g+='<rect x="'+(p[0]-7).toFixed(1)+'" y="'+(p[1]-14).toFixed(1)+'" width="14" height="14" fill="#b86a4b"/><circle '+pt([p[0],p[1]-20])+' r="11" fill="#5f9a6a"/>';}
  /* a picture and the front door on the left-hand wall */
  g+=poly([P(0,.2,72),P(0,.32,72),P(0,.32,118),P(0,.2,118)],'#5a4653')+poly([P(0,.215,78),P(0,.305,78),P(0,.305,112),P(0,.215,112)],'#8fc0ea',' opacity=".45"');
  g+='<circle '+pt(isoZ(0,.26,98))+' r="6" fill="#fff2b3" opacity=".7"/>';
  g+=poly([P(0,.4,0),P(0,.54,0),P(0,.54,112),P(0,.4,112)],'#5b4636')+poly([P(0,.42,60),P(0,.52,60),P(0,.52,104),P(0,.42,104)],'#6b5442')+poly([P(0,.42,10),P(0,.52,10),P(0,.52,52),P(0,.42,52)],'#6b5442');
  g+='<circle '+pt(isoZ(0,.515,56))+' r="3" fill="#f3b354"/>';
  g+=poly([P(.02,.4),P(.12,.4),P(.12,.54),P(.02,.54)],'#6b4a5a');
  /* lamp glow and the rug */
  g+='<circle cx="'+SPOTS.lamp.x+'" cy="'+(SPOTS.lamp.y-120)+'" r="180" fill="#f3b354" opacity=".06"/>';
  {const c=isoP(.56,.58);g+='<ellipse '+pt(c)+' rx="200" ry="106" fill="#5a3a4d"/><ellipse '+pt(c)+' rx="160" ry="84" fill="none" stroke="#7a4e64" stroke-width="4"/>';}
  const items=[];
  items.push([SPOTS.kitchen.y,drawKitchen(s)]);
  items.push([SPOTS.lamp.y,item('lamp',SPOTS.lamp.x,SPOTS.lamp.y,drawLamp())]);
  if(s.post)items.push([SPOTS.post.y,item('post',SPOTS.post.x,SPOTS.post.y,drawChew())]);
  if(TOY_KEYS.some(k=>s.toys[k]))items.push([SPOTS.toybox.y,item('toybox',SPOTS.toybox.x,SPOTS.toybox.y,drawToybox(s))]);
  items.push([SPOTS.bed.y,item('bed',SPOTS.bed.x,SPOTS.bed.y,drawBed(s.bed||0))]);
  items.push([SPOTS.litter.y,item('litter',SPOTS.litter.x,SPOTS.litter.y,drawPad(s.litterLvl||0,s.stats.clean>40))]);
  items.push([SPOTS.door.y,item('booth',SPOTS.door.x,SPOTS.door.y,drawBooth())]);
  if(s.litter){
    items.push([SPOTS.nest.y,item('nest',SPOTS.nest.x,SPOTS.nest.y,drawNest(s.kittenBed?1:0))]);
    s.litter.kittens.forEach((k,i)=>items.push([SPOTS.nest.y+1,'<g id="ex_p'+i+'" data-key="p'+i+'" data-item="kittens" data-y="'+(SPOTS.nest.y+1)+'" class="hot"></g>']));
  }
  /* the dogs who stayed, and the puppies, move on their own: their groups are filled by the animation loop */
  s.household.forEach((h,i)=>items.push([300,'<g id="ex_h'+i+'" data-key="h'+i+'" data-item="house" data-y="300" class="hot"></g>']));
  items.push([SPOTS.food.y,item('food',SPOTS.food.x,SPOTS.food.y,drawBowl('food',s.stats.food>30))]);
  items.push([SPOTS.water.y,item('water',SPOTS.water.x,SPOTS.water.y,drawBowl('water',s.stats.water>30))]);
  items.sort((a,b)=>a[0]-b[0]);
  g+='<g id="floor">'+items.map(i=>i[1]).join('');
  g+='<g id="ball" style="display:none"><circle r="11" fill="#d9534f"/><path d="M-9 -5 q 9 6 18 0 M-9 5 q 9 -6 18 0 M0 -10 q 5 10 0 20" stroke="#f3b354" stroke-width="2" fill="none"/></g>';
  g+='<g id="prop" style="display:none"></g>';
  g+='<g id="dogG" transform="'+dogTransform()+'">'+dogInner()+'</g>';
  g+='</g>';
  const dim=t<=.33?.2:t<=.66?.07:0;if(dim)g+='<rect width="800" height="580" fill="#0a0920" opacity="'+dim+'" pointer-events="none"/>';
  g+='<g id="tags" pointer-events="none"></g><g id="fx"></g><g id="overlay"></g>';
  return g+'</svg>';
}
function thoughtOf(s){
  if(s.sick)return 'She coughs. Her nose is warm and dry and she will not eat much.';
  const st=s.stats;
  const low=[['food',st.food,'Her bowl is empty. She keeps looking at it, then at you.'],['water',st.water,'She nudges the dry water bowl across the floor.'],['clean',st.clean,'The puppy pad needs changing. She has been giving you a look.'],['fun',st.fun,'She is chewing the same sock for the hundredth time. She is bored.']].sort((a,b)=>a[1]-b[1])[0];
  if(low[1]<35)return low[2];
  if(s.litter){const ag=s.day-s.litter.born;return ag<5?'She hardly leaves the nest. Tiny squeaks come from the basket.':ag<10?'The puppies wobble after her everywhere. She pretends to mind.':'The puppies race round the room and she keeps one eye on every one of them.';}
  if(s.pregnant)return 'She naps a lot now, belly round, and asks for second dinner.';
  if(s.stats.bond<20)return 'She watches you from under the table, tail tucked. Not ready to come closer yet.';
  const list=IDLE[stageOf(s)];return list[(s.day+s.ap)%list.length];
}

