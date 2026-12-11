'use strict';
/* Old 2D SVG art for pop-ups, walk and playdate scenes, plus the floor maths. */
/* ---------- drawing ---------- */
/* Clothes and collars. Drawn in the cat's own coordinates, so they scale with kittens and flip with the cat. */
const WEAR_COLORS=['#d9534f','#f3b354','#8ccba0','#7fb0e6','#b39ddb','#ec8f9f','#ffffff','#33333f'];
const TAG_SHAPES={heart:'Heart',star:'Star',fish:'Fish',bell:'Bell'};
const OUTFITS={sweater:'Sweater',dress:'Dress',bandana:'Bandana',bow:'Bow',hat:'Party hat',shirt:'Striped shirt',pyjamas:'Star pyjamas',flowers:'Flower dress'};
/* Corner shop prices in coins, the same in every size. */
const OUTFIT_PRICE={bow:10,bandana:12,hat:12,sweater:18,shirt:18,dress:20,pyjamas:22,flowers:25};
/* A lighter shade of a colour, for stripes and frills (white turns pale grey so it still shows). */
function lite(c){if(c==='#ffffff')return '#d6d3e0';const n=parseInt(c.slice(1),16),m=v=>Math.round(v+(255-v)*.45);return '#'+((1<<24)+(m((n>>16)&255)<<16)+(m((n>>8)&255)<<8)+m(n&255)).toString(16).slice(1);}
function starPath(x,y,r){let p='';for(let i=0;i<10;i++){const q=i%2?r*.42:r,a=-Math.PI/2+i*Math.PI/5;p+=(i?' L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1);}return p+' Z';}
const WEAR_AT={sit:{n:[-32,-15],h:[-34,-44],b:[0,0,50,40]},walk:{n:[-50,-9],h:[-52,-38],b:[0,-4,56,28]},sleep:{n:[-36,22],h:[-40,-6],b:null},reach:{n:[-5,-33],h:[-6,-62],b:[0,-8,34,46]}};
function lookKey(l){return l?[l.collar||'',l.tag?l.tag.shape+l.tag.color:'',l.outfit?l.outfit.kind+l.outfit.color:''].join('.'):'';}
function tagShape(shape,color,x,y){
  const st=' stroke="#1d1a26" stroke-width="1.2"';
  switch(shape){
    case 'heart':return '<path d="M'+x+' '+(y+7)+' C '+(x-10)+' '+(y)+', '+(x-6)+' '+(y-7)+', '+x+' '+(y-2)+' C '+(x+6)+' '+(y-7)+', '+(x+10)+' '+y+', '+x+' '+(y+7)+' Z" fill="'+color+'"'+st+'/>';
    case 'star':{let p='';for(let i=0;i<10;i++){const r=i%2?3.4:8,a=-Math.PI/2+i*Math.PI/5;p+=(i?' L':'M')+(x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1);}return '<path d="'+p+' Z" fill="'+color+'"'+st+'/>';}
    case 'fish':return '<path d="M'+(x-8)+' '+y+' Q '+x+' '+(y-6)+' '+(x+5)+' '+y+' Q '+x+' '+(y+6)+' '+(x-8)+' '+y+' Z M'+(x+5)+' '+y+' l5 -4 l0 8 Z" fill="'+color+'"'+st+'/>';
    default:return '<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+color+'"'+st+'/><circle cx="'+x+'" cy="'+(y+3)+'" r="1.4" fill="#1d1a26"/>';
  }
}
function wear(l,pose,part){
  if(!l)return '';const W=WEAR_AT[pose]||WEAR_AT.sit;let s='';
  if(part==='body'){
    const o=l.outfit,b=W.b;if(!o||!b)return '';const c=o.color,x=b[0],y=b[1],rx=b[2],ry=b[3];
    if(o.kind==='sweater'){s+='<ellipse cx="'+(x+rx*.08)+'" cy="'+(y-ry*.08)+'" rx="'+(rx*.84)+'" ry="'+(ry*.74)+'" fill="'+c+'"/>';for(let k=-2;k<=2;k++)s+='<path d="M'+(x+k*rx*.28)+' '+(y-ry*.7)+' v'+(ry*1.3)+'" stroke="'+shade(c,.8)+'" stroke-width="3" opacity=".7"/>';s+='<path d="M'+(x-rx*.7)+' '+(y+ry*.45)+' h'+(rx*1.5)+'" stroke="'+shade(c,.75)+'" stroke-width="5"/>';}
    if(o.kind==='dress'){s+='<path d="M'+(x-rx*.62)+' '+(y-ry*.5)+' Q '+x+' '+(y-ry*.85)+' '+(x+rx*.62)+' '+(y-ry*.5)+' L'+(x+rx*1.02)+' '+(y+ry*.82)+' Q '+x+' '+(y+ry*1.05)+' '+(x-rx*1.02)+' '+(y+ry*.82)+' Z" fill="'+c+'"/>';
      [[-.4,.1],[.1,-.2],[.5,.2],[-.1,.5],[.6,.6],[-.6,.6]].forEach(d=>{s+='<circle cx="'+(x+d[0]*rx)+'" cy="'+(y+d[1]*ry)+'" r="3" fill="#fff" opacity=".85"/>';});
      s+='<path d="M'+(x-rx*.98)+' '+(y+ry*.8)+' Q '+x+' '+(y+ry*1.02)+' '+(x+rx*.98)+' '+(y+ry*.8)+'" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>';}
    if(o.kind==='shirt'){const ex=rx*.84,ey=ry*.74,cx=x+rx*.08,cy=y-ry*.08;s+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+ex+'" ry="'+ey+'" fill="'+c+'"/>';
      [-.5,0,.5].forEach(f=>{const hw=ex*Math.sqrt(1-f*f)*.96;s+='<path d="M'+(cx-hw)+' '+(cy+f*ey)+' h'+(hw*2)+'" stroke="'+lite(c)+'" stroke-width="'+(ey*.24)+'"/>';});}
    if(o.kind==='pyjamas'){s+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(rx*.94)+'" ry="'+(ry*.82)+'" fill="'+c+'"/>';
      [[-.5,-.3],[0,-.45],[.5,-.25],[-.25,.15],[.3,.2],[-.6,.45],[.05,.55],[.6,.55]].forEach(d=>{s+='<path d="'+starPath(x+d[0]*rx,y+d[1]*ry,4.5)+'" fill="#fffbe8" opacity=".9"/>';});
      s+='<path d="M'+(x-rx*.8)+' '+(y+ry*.55)+' Q '+x+' '+(y+ry*.95)+' '+(x+rx*.8)+' '+(y+ry*.55)+'" stroke="'+shade(c,.75)+'" stroke-width="4" fill="none"/>';}
    if(o.kind==='flowers'){s+='<path d="M'+(x-rx*.62)+' '+(y-ry*.5)+' Q '+x+' '+(y-ry*.85)+' '+(x+rx*.62)+' '+(y-ry*.5)+' L'+(x+rx*1.02)+' '+(y+ry*.82)+' Q '+x+' '+(y+ry*1.05)+' '+(x-rx*1.02)+' '+(y+ry*.82)+' Z" fill="'+c+'"/>';
      [[-.35,-.1],[.25,-.3],[.5,.3],[-.1,.45],[-.6,.5]].forEach(d=>{const fx=x+d[0]*rx,fy=y+d[1]*ry;for(let k=0;k<5;k++){const a=k*Math.PI*.4;s+='<circle cx="'+(fx+Math.cos(a)*3.4).toFixed(1)+'" cy="'+(fy+Math.sin(a)*3.4).toFixed(1)+'" r="2.4" fill="#fff4f8"/>';}s+='<circle cx="'+fx+'" cy="'+fy+'" r="2" fill="#f3b354"/>';});
      let fr='M'+(x-rx*1.02)+' '+(y+ry*.82);for(let k=0;k<6;k++){const x0=x-rx*1.02+k*rx*.34;fr+=' Q '+(x0+rx*.17)+' '+(y+ry*1.12)+' '+(x0+rx*.34)+' '+(y+ry*.82);}
      s+='<path d="'+fr+'" stroke="'+lite(c)+'" stroke-width="4" fill="none"/>';}
    return s;
  }
  const n=W.n,h=W.h,o=l.outfit;
  if(o&&o.kind==='bandana')s+='<path d="M'+(n[0]-20)+' '+(n[1]-4)+' L'+(n[0]+20)+' '+(n[1]-4)+' L'+(n[0]+2)+' '+(n[1]+20)+' Z" fill="'+o.color+'"/><circle cx="'+(n[0]-4)+'" cy="'+(n[1]+4)+'" r="2" fill="#fff" opacity=".8"/><circle cx="'+(n[0]+7)+'" cy="'+(n[1]+2)+'" r="2" fill="#fff" opacity=".8"/>';
  if(l.collar)s+='<path d="M'+(n[0]-19)+' '+(n[1]-5)+' Q '+n[0]+' '+(n[1]+6)+' '+(n[0]+19)+' '+(n[1]-5)+'" stroke="'+l.collar+'" stroke-width="6" stroke-linecap="round" fill="none"/>';
  if(l.tag)s+=tagShape(l.tag.shape,l.tag.color,n[0],n[1]+(l.collar?9:6));
  if(o&&o.kind==='bow')s+='<g transform="translate('+(h[0]+18)+' '+(h[1]-26)+')"><path d="M0 0 L-12 -8 L-12 8 Z M0 0 L12 -8 L12 8 Z" fill="'+o.color+'"/><circle r="4" fill="'+shade(o.color,.8)+'"/></g>';
  if(o&&o.kind==='hat')s+='<path d="M'+(h[0]-13)+' '+(h[1]-26)+' L'+(h[0]+1)+' '+(h[1]-64)+' L'+(h[0]+15)+' '+(h[1]-26)+' Z" fill="'+o.color+'"/><path d="M'+(h[0]-7)+' '+(h[1]-42)+' L'+(h[0]+9)+' '+(h[1]-40)+'" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="'+(h[0]+1)+'" cy="'+(h[1]-65)+'" r="5" fill="#fff"/>';
  return s;
}
function meSVG(mood,o){o=Object.assign({},o||{});const v=subView();o.look=v.look;return catSVG(v.fur,mood,o);}
function catHead(f,mood,cx,cy){
  const eye='#9fd48a';
  let s='<g transform="translate('+(cx+34)+' '+(cy+44)+')">';
  s+='<path d="M-62 -54 L-60 -96 L-38 -70 Z" fill="'+f.base+'"/><path d="M-30 -70 L-8 -96 L-6 -54 Z" fill="'+f.base+'"/>';
  s+='<path d="M-57 -60 L-56 -84 L-44 -69 Z" fill="#e9a3ad"/><path d="M-24 -69 L-12 -84 L-11 -60 Z" fill="#e9a3ad"/>';
  s+='<circle cx="-34" cy="-44" r="31" fill="'+f.base+'"/>';
  if(f.patches)s+='<ellipse cx="-52" cy="-60" rx="14" ry="11" fill="'+f.patches[1]+'"/><ellipse cx="-14" cy="-50" rx="11" ry="12" fill="'+f.patches[0]+'"/>';
  if(f.stripe)s+='<path d="M-42 -74 l 2 10 M-34 -75 l 0 10 M-26 -74 l -2 10" stroke="'+f.stripe+'" stroke-width="4" stroke-linecap="round"/>';
  s+='<ellipse cx="-34" cy="-30" rx="13" ry="9" fill="'+f.belly+'" opacity=".92"/>';
  if(mood==='happy'){
    s+='<path d="M-52 -46 q 7 -8 14 0 M-30 -46 q 7 -8 14 0" fill="none" stroke="#1d1a26" stroke-width="3" stroke-linecap="round"/>';
  }else if(mood==='sleep'){
    s+='<path d="M-52 -48 q 7 7 14 0 M-30 -48 q 7 7 14 0" fill="none" stroke="#1d1a26" stroke-width="2.6" stroke-linecap="round"/>';
  }else{
    const pr=mood==='ok'?1.6:2.6;
    s+='<g class="eyes"><ellipse cx="-45" cy="-47" rx="5.5" ry="6.5" fill="'+eye+'"/><ellipse cx="-23" cy="-47" rx="5.5" ry="6.5" fill="'+eye+'"/>';
    s+='<ellipse cx="-45" cy="-47" rx="'+pr+'" ry="6" fill="#1d1a26"/><ellipse cx="-23" cy="-47" rx="'+pr+'" ry="6" fill="#1d1a26"/></g>';
    if(mood==='sad'||mood==='sick')s+='<path d="M-52 -55 L-38 -50 M-16 -55 L-30 -50" stroke="'+f.base+'" stroke-width="5" stroke-linecap="round"/>';
  }
  s+='<path d="M-37 -36 L-31 -36 L-34 -32 Z" fill="#e58a98"/>';
  s+=(mood==='sad'||mood==='sick')
    ?'<path d="M-38 -26 q 4 -4 8 0" fill="none" stroke="#1d1a26" stroke-width="1.6"/>'
    :'<path d="M-34 -32 q -4 5 -8 1 M-34 -32 q 4 5 8 1" fill="none" stroke="#1d1a26" stroke-width="1.6"/>';
  s+='<path d="M-46 -32 L-76 -36 M-46 -29 L-76 -26 M-22 -32 L8 -36 M-22 -29 L8 -26" stroke="#f1ecdf" stroke-width="1.3" opacity=".8"/>';
  if(mood==='sick')s+='<ellipse cx="-70" cy="-80" rx="9" ry="6" fill="#aab" opacity=".7"/><ellipse cx="-80" cy="-76" rx="7" ry="5" fill="#aab" opacity=".7"/>';
  return s+'</g>';
}
/* The cat faces left by default; the bottom of every pose sits at y=40 so poses swap in place. */
function catSVG(furKey,mood,o){
  o=o||{};const f=FURS[furKey]||FURS.grey;const pose=o.pose||'sit';const leg=o.leg||0;
  let s='<g>';
  if(pose==='walk'){
    const a=[0,7,0,-7][leg%4];
    s+='<g class="tail"><path d="M48 -6 C 78 -16, 86 -56, 66 -72" fill="none" stroke="'+f.base+'" stroke-width="12" stroke-linecap="round"/></g>';
    s+='<rect x="'+(22+a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/><rect x="'+(-26-a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/>';
    s+='<ellipse cx="0" cy="-4" rx="56" ry="28" fill="'+f.base+'"/><ellipse cx="2" cy="8" rx="34" ry="13" fill="'+f.belly+'"/>';
    if(f.stripe)s+='<path d="M-10 -30 q 10 10 2 22 M10 -30 q 10 10 2 22 M30 -24 q 8 8 2 18" fill="none" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    if(f.patches)s+='<ellipse cx="16" cy="-14" rx="20" ry="13" fill="'+f.patches[0]+'"/><ellipse cx="38" cy="4" rx="11" ry="9" fill="'+f.patches[1]+'"/>';
    s+='<rect x="'+(40-a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/><rect x="'+(-46+a)+'" y="6" width="13" height="34" rx="6" fill="'+f.base+'"/>';
    if(f.tux)s+='<ellipse cx="'+(-40+a+6)+'" cy="38" rx="7" ry="4" fill="'+f.belly+'"/><ellipse cx="'+(-26-a+6)+'" cy="38" rx="7" ry="4" fill="'+f.belly+'"/>';
    s+=wear(o.look,'walk','body')+catHead(f,mood,-52,-38)+wear(o.look,'walk','head');
  }else if(pose==='sleep'){
    s+='<ellipse cx="4" cy="14" rx="58" ry="26" fill="'+f.base+'"/>';
    if(f.stripe)s+='<path d="M0 -8 q 10 10 2 22 M20 -6 q 10 10 2 22 M38 0 q 8 8 2 18" fill="none" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    if(f.patches)s+='<ellipse cx="20" cy="2" rx="20" ry="13" fill="'+f.patches[0]+'"/><ellipse cx="44" cy="20" rx="11" ry="9" fill="'+f.patches[1]+'"/>';
    s+='<path d="M50 28 C 76 36, 40 48, -14 42" fill="none" stroke="'+f.base+'" stroke-width="12" stroke-linecap="round"/>';
    s+='<ellipse cx="-26" cy="32" rx="12" ry="6" fill="'+f.base+'"/>';
    if(f.tux)s+='<ellipse cx="-26" cy="33" rx="9" ry="4" fill="'+f.belly+'"/>';
    s+=catHead(f,o.lie?'happy':'sleep',-40,-6)+wear(o.look,'sleep','head');
    if(!o.noZ)s+='<text class="zz" x="-6" y="-48">z</text><text class="zz zz2" x="10" y="-62">z</text>';
  }else if(pose==='reach'){
    s+='<g class="tail"><path d="M30 30 C 70 30, 82 -10, 62 -30" fill="none" stroke="'+f.base+'" stroke-width="12" stroke-linecap="round"/></g>';
    s+='<ellipse cx="-16" cy="34" rx="14" ry="8" fill="'+f.base+'"/><ellipse cx="14" cy="34" rx="14" ry="8" fill="'+f.base+'"/>';
    s+='<ellipse cx="0" cy="-8" rx="34" ry="46" fill="'+f.base+'"/><ellipse cx="-4" cy="2" rx="19" ry="30" fill="'+f.belly+'"/>';
    if(f.stripe)s+='<path d="M14 -40 q 10 8 6 20 M20 -14 q 8 6 4 18" fill="none" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    if(f.patches)s+='<ellipse cx="18" cy="-20" rx="13" ry="17" fill="'+f.patches[0]+'"/>';
    s+=wear(o.look,'reach','body')+catHead(f,mood,-6,-62)+wear(o.look,'reach','head');
    const pc=f.tux?f.belly:f.base;
    s+='<path d="M-22 -40 L-50 -110 M10 -40 L22 -114" stroke="'+f.base+'" stroke-width="13" stroke-linecap="round"/><circle cx="-50" cy="-112" r="8" fill="'+pc+'"/><circle cx="22" cy="-116" r="8" fill="'+pc+'"/>';
  }else{
    const rx=o.pregnant?58:50,ry=o.pregnant?44:40;
    s+='<g class="tail"><path d="M44 20 C 84 12, 90 -42, 62 -54" fill="none" stroke="'+f.base+'" stroke-width="13" stroke-linecap="round"/>';
    if(f.stripe)s+='<path d="M64 -30 l 10 4 M72 -8 l 11 2" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    s+='</g>';
    s+='<ellipse cx="0" cy="0" rx="'+rx+'" ry="'+ry+'" fill="'+f.base+'"/>';
    s+='<ellipse cx="0" cy="10" rx="'+(rx*.56)+'" ry="'+(ry*.55)+'" fill="'+f.belly+'"/>';
    if(f.stripe)s+='<path d="M-4 -38 q 10 12 2 26 M14 -36 q 10 12 2 26 M30 -28 q 8 10 2 22" fill="none" stroke="'+f.stripe+'" stroke-width="5" stroke-linecap="round"/>';
    if(f.patches)s+='<ellipse cx="18" cy="-18" rx="20" ry="15" fill="'+f.patches[0]+'"/><ellipse cx="34" cy="14" rx="12" ry="10" fill="'+f.patches[1]+'"/>';
    s+='<ellipse cx="-30" cy="36" rx="12" ry="7" fill="'+f.base+'"/><ellipse cx="-8" cy="37" rx="12" ry="7" fill="'+f.base+'"/>';
    if(f.tux)s+='<ellipse cx="-30" cy="37" rx="9" ry="5" fill="'+f.belly+'"/><ellipse cx="-8" cy="38" rx="9" ry="5" fill="'+f.belly+'"/>';
    s+=wear(o.look,'sit','body')+catHead(f,mood,-34,-44)+wear(o.look,'sit','head');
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
const VW=800,VH=520,ORX=400,ORY=170,WALLH=150;let FL=340;
function fp(U,V){return {x:ORX+U-V,y:ORY+(U+V)/2};}
function toUV(x,y){return {U:(y-ORY)+(x-ORX)/2,V:(y-ORY)-(x-ORX)/2};}
function onFloor(x,y){const p=toUV(x,y);return p.U>=0&&p.V>=0&&p.U<=FL&&p.V<=FL;}
function A(U,V){const p=fp(U,V);return p.x.toFixed(1)+' '+p.y.toFixed(1);}
function WL(V,z){return [ORX-V,ORY+V/2-z];}
function WR(U,z){return [ORX+U,ORY+U/2-z];}
function pt(a){return a[0].toFixed(1)+' '+a[1].toFixed(1);}
function quadL(v0,v1,z0,z1,fill,extra){return '<path d="M'+pt(WL(v0,z0))+' L'+pt(WL(v1,z0))+' L'+pt(WL(v1,z1))+' L'+pt(WL(v0,z1))+' Z" fill="'+fill+'"'+(extra||'')+'/>';}
function quadR(u0,u1,z0,z1,fill,extra){return '<path d="M'+pt(WR(u0,z0))+' L'+pt(WR(u1,z0))+' L'+pt(WR(u1,z1))+' L'+pt(WR(u0,z1))+' Z" fill="'+fill+'"'+(extra||'')+'/>';}
function P2(u,v,z){return [u-v,(u+v)/2-(z||0)];}
function P(u,v,z){return pt(P2(u,v,z));}
function poly(pts,fill,extra){return '<path d="M'+pts.join(' L')+' Z" fill="'+fill+'"'+(extra||'')+'/>';}
/* An isometric box centred on its floor spot: a along the room's U axis, b along V, h tall. */
function isoBox(a,b,h,top,fl,fr){return poly([P(-a,b,0),P(a,b,0),P(a,b,h),P(-a,b,h)],fl)+poly([P(a,-b,0),P(a,b,0),P(a,b,h),P(a,-b,h)],fr)+poly([P(-a,-b,h),P(a,-b,h),P(a,b,h),P(-a,b,h)],top);}
function isoShadow(a,b){return poly([P(-a-3,-b-3,0),P(a+7,-b-3,0),P(a+7,b+7,0),P(-a-3,b+7,0)],'#120f22',' opacity=".35"');}
const SPOTS={};
const CATSPOT={};
const TOYS={
  teddy:{name:'Teddy bear',sub:'Soft and huggable. She wrestles it and kicks it.',price:18,at:fp(236,112)},
  fish:{name:'Toy fish',sub:'Flops about when she pounces on it.',price:12,at:fp(290,196)},
  giraffe:{name:'Plush giraffe',sub:'Tall and wobbly. She knocks it over.',price:20,at:fp(306,126)},
  crinkle:{name:'Crinkle ball',sub:'Crackles and rolls when she bats it.',price:8,at:fp(244,304)},
  mouse:{name:'Toy mouse',sub:'She carries it to her bed like a prize.',price:8,at:fp(180,214)},
  spring:{name:'Springy spiral',sub:'Boings when she jumps on it.',price:10,at:fp(318,254)}
};
const TOY_KEYS=Object.keys(TOYS);
function depthF(){return .8;}
function clampFloor(x,y){const p=toUV(x,y);const q=fp(clamp(p.U,36,FL-18),clamp(p.V,36,FL-18));return [q.x,q.y];}
function item(id,x,y,inner,sc){return '<g data-item="'+id+'" data-y="'+y.toFixed(1)+'" class="hot" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')'+(sc&&sc!==1?' scale('+sc+')':'')+'">'+inner+'</g>';}
function drawBowl(kind,full){
  const rim=kind==='food'?'#d9c8b3':'#cfd8e3',inner=kind==='food'?(full?'#9c6b40':'#efe6d8'):(full?'#7fb0e6':'#efe6d8');
  let s='<ellipse cx="0" cy="2" rx="32" ry="11" fill="#1a1830" opacity=".35"/><path d="M-28 -9 q 0 14 28 14 q 28 0 28 -14 Z" fill="'+shade(rim,.72)+'"/><ellipse cx="0" cy="-9" rx="28" ry="10" fill="'+rim+'"/><ellipse cx="0" cy="-9" rx="22" ry="7" fill="'+inner+'"/>';
  if(kind==='food'&&full)s+='<circle cx="-8" cy="-11" r="2.3" fill="#6b4426"/><circle cx="4" cy="-8" r="2.3" fill="#6b4426"/><circle cx="12" cy="-12" r="2.3" fill="#6b4426"/><circle cx="-2" cy="-13" r="2.3" fill="#6b4426"/>';
  if(kind==='water'&&full)s+='<ellipse cx="-6" cy="-11" rx="6" ry="2" fill="#fff" opacity=".5"/>';
  return s;
}
function drawBed(lvl){
  if(!lvl)return isoShadow(36,28)+isoBox(36,28,20,'#5e442f','#9b7452','#7a5a40')+poly([P(-31,-23,20),P(31,-23,20),P(31,23,20),P(-31,23,20)],'#3e2c1f')+'<ellipse cx="0" cy="-16" rx="30" ry="13" fill="#b58b6f"/><path d="M-14 -20 q 14 -8 28 0" stroke="#8a6353" stroke-width="2" fill="none"/>';
  if(lvl===1)return '<ellipse cx="0" cy="8" rx="68" ry="34" fill="#120f22" opacity=".35"/><ellipse cx="0" cy="4" rx="62" ry="31" fill="#5c3b4e"/><rect x="-62" y="-8" width="124" height="12" fill="#5c3b4e"/><ellipse cx="0" cy="-8" rx="62" ry="31" fill="#7a4e64"/><ellipse cx="0" cy="-11" rx="46" ry="22" fill="#b58b6f"/>';
  return '<ellipse cx="0" cy="8" rx="80" ry="40" fill="#120f22" opacity=".35"/><ellipse cx="0" cy="4" rx="74" ry="37" fill="#6a4258"/><rect x="-74" y="-12" width="148" height="16" fill="#6a4258"/><ellipse cx="0" cy="-12" rx="74" ry="37" fill="#8a5a74"/><ellipse cx="0" cy="-15" rx="56" ry="27" fill="#d9b8a0"/><ellipse cx="-22" cy="-30" rx="22" ry="10" fill="#f1e2d3"/><path d="M48 -40 q 6 -8 12 0 q -6 8 -12 0 Z" fill="#ec8f9f"/>';
}
/* A litter house against the wall. Its door faces the room and closes while she is inside. */
function drawLitter(lvl,clean){
  lvl=lvl||0;
  const c=[['#c9a579','#a8865c','#8c6c46'],['#b8c6d1','#97a8b5','#7d8f9c'],['#efeae3','#d6d0c8','#bdb6ad']][lvl];
  const a=30,b=36,h=lvl===2?52:46,sand=clean?'#d8cbb3':'#8c7b6a';
  let s=isoShadow(a,b)+isoBox(a,b,h,c[0],c[2],c[1]);
  if(lvl===1)s+=poly([P(-a,-b,h),P(a,-b,h),P(0,-b,h+14)],c[1])+poly([P(-a,b,h),P(a,b,h),P(0,b,h+14)],c[2]);
  const open=[P(a,-18,0),P(a,18,0),P(a,18,34),P(a,-18,34)];
  s+=poly(open,'#1a1626')+poly([P(a,-16,0),P(a,16,0),P(a,16,5),P(a,-16,5)],sand);
  s+='<clipPath id="litClip"><path d="M'+open.join(' L')+' Z"/></clipPath><g clip-path="url(#litClip)">';
  const k1=P2(a,-4,17),k2=P2(a,4,17);
  s+='<g class="leaf" style="transform:translate(16px,-8px)">'+poly([P(a,-18,0),P(a,0,0),P(a,0,34),P(a,-18,34)],c[0],' stroke="'+c[2]+'" stroke-width="1.5"')+'<circle cx="'+k1[0].toFixed(1)+'" cy="'+k1[1].toFixed(1)+'" r="2" fill="'+c[2]+'"/></g>';
  s+='<g class="leaf" style="transform:translate(-16px,8px)">'+poly([P(a,0,0),P(a,18,0),P(a,18,34),P(a,0,34)],c[0],' stroke="'+c[2]+'" stroke-width="1.5"')+'<circle cx="'+k2[0].toFixed(1)+'" cy="'+k2[1].toFixed(1)+'" r="2" fill="'+c[2]+'"/></g></g>';
  const paw=P2(0,0,h);s+='<g transform="translate('+paw[0].toFixed(1)+' '+paw[1].toFixed(1)+') scale(1 .5)" fill="'+c[2]+'" opacity=".7"><circle r="6"/><circle cx="-7" cy="-8" r="3"/><circle cx="0" cy="-10" r="3"/><circle cx="7" cy="-8" r="3"/></g>';
  if(lvl===2){const l=P2(a,-26,40);s+='<circle cx="'+l[0].toFixed(1)+'" cy="'+l[1].toFixed(1)+'" r="4" fill="'+(clean?'#8ccba0':'#ee6a6a')+'"/>';}
  return s;
}
function sackSVG(x,y){return '<path d="M'+(x-10).toFixed(1)+' '+y.toFixed(1)+' q -2 -18 3 -24 h 14 q 5 6 3 24 Z" fill="#c98b4e"/><path d="M'+(x-7).toFixed(1)+' '+(y-24).toFixed(1)+' h14" stroke="#8a5a3a" stroke-width="3"/><circle cx="'+x.toFixed(1)+'" cy="'+(y-11).toFixed(1)+'" r="4" fill="#f3e3b1"/>';}
function drawKitchen(s){
  const a=26,b=62,h=62;
  let g=isoShadow(a,b)+isoBox(a,b,h,'#e3d6c3','#7a5a48','#9c7458');
  [[-56,-22],[-18,18],[22,56]].forEach(d=>{g+=poly([P(a,d[0],8),P(a,d[1],8),P(a,d[1],50),P(a,d[0],50)],'#b08766',' stroke="#6b4a36" stroke-width="1.2"');const k=P2(a,d[1]-6,30);g+='<circle cx="'+k[0].toFixed(1)+'" cy="'+k[1].toFixed(1)+'" r="2" fill="#f3e3b1"/>';});
  const sacks=Math.min(4,Math.ceil((s.pantry||0)/10));
  for(let i=0;i<sacks;i++){const c=P2(2,-46+i*22,h);g+=sackSVG(c[0],c[1]);}
  const milk=Math.min(4,s.inv.milk||0);
  for(let i=0;i<milk;i++){const c=P2(-8,38+i*7,h);g+='<rect x="'+(c[0]-3).toFixed(1)+'" y="'+(c[1]-15).toFixed(1)+'" width="7" height="15" rx="2" fill="#fbf7ef"/><rect x="'+(c[0]-2).toFixed(1)+'" y="'+(c[1]-19).toFixed(1)+'" width="5" height="5" rx="1" fill="#e9a3ad"/>';}
  if(!sacks){const c=P2(0,-20,h);g+='<text x="'+c[0].toFixed(1)+'" y="'+(c[1]-4).toFixed(1)+'" font-size="11" font-weight="700" fill="#ee6a6a" text-anchor="middle">empty</text>';}
  return g;
}
function drawPost(){return '<ellipse cx="0" cy="2" rx="36" ry="11" fill="#1a1830" opacity=".35"/><ellipse cx="0" cy="0" rx="34" ry="11" fill="#6f5238"/><rect x="-9" y="-92" width="18" height="92" fill="#c9a579"/><path d="M-9 -80 h18 M-9 -68 h18 M-9 -56 h18 M-9 -44 h18 M-9 -32 h18 M-9 -20 h18" stroke="#a37a4f" stroke-width="2"/><ellipse cx="0" cy="-92" rx="24" ry="8" fill="#8a6353"/>';}
function drawNest(lvl){return lvl?'<ellipse cx="0" cy="2" rx="60" ry="18" fill="#1a1830" opacity=".35"/><path d="M-56 -6 a56 18 0 0 0 112 0 L56 6 a56 18 0 0 1 -112 0 Z" fill="#8a6a46"/><ellipse cx="0" cy="-6" rx="56" ry="18" fill="#b8905f"/><ellipse cx="0" cy="-8" rx="44" ry="12" fill="#e9d6bf"/>':'<ellipse cx="0" cy="2" rx="56" ry="16" fill="#1a1830" opacity=".35"/><ellipse cx="0" cy="-2" rx="54" ry="16" fill="#9a7b8c"/><ellipse cx="0" cy="-5" rx="44" ry="11" fill="#c4a0b3"/>';}
function drawLamp(){return '<ellipse cx="0" cy="2" rx="24" ry="8" fill="#1a1830" opacity=".35"/><ellipse cx="0" cy="0" rx="22" ry="7" fill="#4a3a2e"/><rect x="-3" y="-124" width="6" height="124" fill="#5b4a3c"/><path d="M-36 -120 H36 L26 -164 H-26 Z" fill="#f0b45a"/>';}
function toyInner(id){
  switch(id){
    case 'teddy':return '<ellipse cx="0" cy="-12" rx="13" ry="12" fill="#a0703f"/><circle cx="0" cy="-30" r="10" fill="#a0703f"/><circle cx="-8" cy="-38" r="4" fill="#a0703f"/><circle cx="8" cy="-38" r="4" fill="#a0703f"/><ellipse cx="0" cy="-27" rx="4.5" ry="3.5" fill="#e0bf94"/><circle cx="0" cy="-28" r="1.6" fill="#2b1d08"/><circle cx="-4" cy="-32" r="1.3" fill="#2b1d08"/><circle cx="4" cy="-32" r="1.3" fill="#2b1d08"/><ellipse cx="-11" cy="-2" rx="5" ry="4" fill="#8a5a30"/><ellipse cx="11" cy="-2" rx="5" ry="4" fill="#8a5a30"/><path d="M-6 -21 h12" stroke="#ec8f9f" stroke-width="3"/>';
    case 'fish':return '<path d="M-18 -6 Q -2 -18 12 -6 Q -2 6 -18 -6 Z" fill="#4fa3d9"/><path d="M12 -6 L22 -13 L22 1 Z" fill="#f3b354"/><circle cx="-11" cy="-8" r="1.8" fill="#1d1a26"/><path d="M-4 -12 q 3 6 0 12 M2 -11 q 3 5 0 10" stroke="#2f7fb3" stroke-width="1.5" fill="none"/>';
    case 'giraffe':return '<path d="M-8 -6 v6 M-2 -6 v6 M6 -6 v6 M12 -6 v6" stroke="#e0b44a" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="2" cy="-12" rx="14" ry="8" fill="#f1c75a"/><path d="M-6 -16 L-12 -50" stroke="#f1c75a" stroke-width="8" stroke-linecap="round"/><ellipse cx="-15" cy="-53" rx="8" ry="5.5" fill="#f1c75a"/><path d="M-15 -58 v-6 M-10 -58 v-6" stroke="#8a5a30" stroke-width="2"/><circle cx="-18" cy="-54" r="1.3" fill="#2b1d08"/><circle cx="2" cy="-14" r="3" fill="#b9782e"/><circle cx="9" cy="-10" r="2.4" fill="#b9782e"/><circle cx="-9" cy="-34" r="2.2" fill="#b9782e"/><circle cx="-4" cy="-10" r="2.2" fill="#b9782e"/><path d="M16 -12 l5 4" stroke="#e0b44a" stroke-width="2"/>';
    case 'crinkle':return '<circle cx="0" cy="-9" r="9" fill="#c9d3de"/><path d="M-6 -14 l5 4 l4 -6 l3 7 M-7 -5 l6 -2 l5 4" stroke="#8a9aa7" stroke-width="1.2" fill="none"/><circle cx="-3" cy="-12" r="2.2" fill="#fff"/>';
    case 'mouse':return '<ellipse cx="0" cy="-6" rx="11" ry="7" fill="#9d9cb3"/><circle cx="-8" cy="-12" r="4" fill="#e9a3ad"/><circle cx="-2" cy="-13" r="4" fill="#e9a3ad"/><circle cx="-11" cy="-7" r="1.4" fill="#1d1a26"/><path d="M10 -5 q 10 -2 12 -10" stroke="#e9a3ad" stroke-width="2" fill="none"/>';
    case 'spring':return ['#ec8f9f','#f3b354','#fff2b3','#8ccba0','#7fb0e6','#b39ddb'].map((c,i)=>'<ellipse cx="0" cy="'+(-4-i*5)+'" rx="10" ry="3.5" fill="none" stroke="'+c+'" stroke-width="3"/>').join('');
  }
  return '';
}
function drawToy(id){return '<ellipse cx="0" cy="2" rx="16" ry="7" fill="#120f22" opacity=".3"/><g class="toyIn">'+toyInner(id)+'</g>';}
function nestSlot(i,n){const c=SPOTS.nest;return {x:c.x-30+(n>1?i*60/(n-1):30),y:c.y-3+(i%2)*6};}
function sceneSVG(s){
  const t=s.apMax?s.ap/s.apMax:1;
  const sky=t>.66?'#8fc0ea':t>.33?'#e2a16f':'#141b3d';
  let g='<svg viewBox="0 0 '+VW+' '+VH+'" role="img" aria-label="'+esc(s.name)+' in the living room, seen from above">';
  g+='<rect width="'+VW+'" height="'+VH+'" fill="#141228"/>';
  g+=quadL(0,FL,0,WALLH,'#2b2850')+quadR(0,FL,0,WALLH,'#211e44');
  for(let v=20;v<FL;v+=40)g+='<path d="M'+pt(WL(v,10))+' L'+pt(WL(v,WALLH-6))+'" stroke="#34305e" stroke-width="12" opacity=".55"/>';
  g+=quadL(0,FL,0,10,'#4f4052')+quadR(0,FL,0,10,'#463a4b')+quadL(0,FL,WALLH-6,WALLH,'#3a355f')+quadR(0,FL,WALLH-6,WALLH,'#332f57');
  g+='<path d="M'+pt(WL(0,0))+' L'+pt(WL(0,WALLH))+'" stroke="#1a1733" stroke-width="2"/>';
  g+='<path d="M'+A(0,0)+' L'+A(FL,0)+' L'+A(FL,FL)+' L'+A(0,FL)+' Z" fill="#3b303e"/>';
  for(let u=34;u<FL;u+=34)g+='<path d="M'+A(u,0)+' L'+A(u,FL)+'" stroke="#4a3a4b" stroke-width="1.5"/>';
  g+='<path d="M'+A(FL,0)+' L'+A(FL,FL)+' L'+A(0,FL)+' L'+pt([ORX-FL,ORY+FL/2+10])+' L'+pt([ORX,ORY+FL+10])+' L'+pt([ORX+FL,ORY+FL/2+10])+' Z" fill="#2a2233"/>';
  // window on the right wall
  g+=quadR(100,230,52,128,sky);
  if(t<=.33){const m=WR(205,112);g+='<circle cx="'+m[0]+'" cy="'+m[1]+'" r="11" fill="#f3e3b1"/>';[[120,118],[150,80],[185,95],[222,70]].forEach(q=>{const p=WR(q[0],q[1]);g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.6" fill="#fff"/>';});}
  else{const m=WR(t>.66?130:205,108);g+='<circle cx="'+m[0]+'" cy="'+m[1]+'" r="12" fill="#fff2b3" opacity=".9"/>';}
  g+=quadR(100,230,52,128,'none',' stroke="#6e5a62" stroke-width="6"')+'<path d="M'+pt(WR(165,52))+' L'+pt(WR(165,128))+' M'+pt(WR(100,90))+' L'+pt(WR(230,90))+'" stroke="#6e5a62" stroke-width="4"/>';
  g+=quadR(94,236,44,52,'#7a6670');
  const pot=WR(108,52);g+='<rect x="'+(pot[0]-7)+'" y="'+(pot[1]-14)+'" width="14" height="14" fill="#b86a4b"/><circle cx="'+pot[0]+'" cy="'+(pot[1]-20)+'" r="10" fill="#5f9a6a"/>';
  s.household.forEach((c,i)=>{const p=WR(132+i*32,52);g+='<g data-item="hh:'+i+'" class="hot" transform="translate('+p[0]+' '+p[1]+') scale(.2)"><rect x="-90" y="-130" width="180" height="175" fill="transparent"/>'+catSVG(c.fur,'happy',{look:c.look})+'</g><text class="tag hh" x="'+(p[0]-6)+'" y="'+(p[1]-(c.look&&c.look.outfit&&c.look.outfit.kind==='hat'?26:22))+'">'+esc(c.name)+'</text>';});
  // kitchen cupboard and a picture on the left wall
  g+=quadL(92,208,98,140,'#7a5a48')+'<path d="M'+pt(WL(150,98))+' L'+pt(WL(150,140))+'" stroke="#5a4036" stroke-width="2"/>';
  g+=quadL(250,306,66,114,'#5a4653')+quadL(256,300,72,108,'#8fc0ea',' opacity=".45"');
  const lp=fp(30,30);g+='<circle cx="'+lp.x+'" cy="'+(lp.y-110)+'" r="150" fill="#f3b354" opacity=".06"/>';
  const rug=fp(200,180);g+='<ellipse cx="'+rug.x+'" cy="'+rug.y+'" rx="150" ry="75" fill="#5a3a4d"/><ellipse cx="'+rug.x+'" cy="'+rug.y+'" rx="118" ry="59" fill="none" stroke="#7a4e64" stroke-width="4"/>';
  const items=[];
  items.push([SPOTS.lamp.y,item('lamp',SPOTS.lamp.x,SPOTS.lamp.y,drawLamp(),.8)]);
  if(s.post)items.push([SPOTS.post.y,item('post',SPOTS.post.x,SPOTS.post.y,drawPost(),.8)]);
  items.push([SPOTS.bed.y,item('bed',SPOTS.bed.x,SPOTS.bed.y,drawBed(s.bed||0))]);
  items.push([SPOTS.litter.y,item('litter',SPOTS.litter.x,SPOTS.litter.y,drawLitter(s.litterLvl||0,s.stats.clean>40))]);
  items.push([SPOTS.kitchen.y,item('kitchen',SPOTS.kitchen.x,SPOTS.kitchen.y,drawKitchen(s))]);
  (s.toys||[]).forEach(id=>{if(TOYS[id])items.push([TOYS[id].at.y,item('toy:'+id,TOYS[id].at.x,TOYS[id].at.y,drawToy(id))]);});
  if(s.litter){
    items.push([SPOTS.nest.y,item('nest',SPOTS.nest.x,SPOTS.nest.y,drawNest(s.kittenBed?1:0),.8)]);
    s.litter.kittens.forEach((k,i)=>{const p=(mom.kits&&mom.kits[i])||nestSlot(i,s.litter.kittens.length);items.push([p.y,'<g id="kit'+i+'" class="kitG hot" data-item="kittens" data-y="'+p.y.toFixed(1)+'"></g>']);});
  }
  items.push([SPOTS.food.y,item('food',SPOTS.food.x,SPOTS.food.y,drawBowl('food',s.stats.food>30),.8)]);
  items.push([SPOTS.water.y,item('water',SPOTS.water.x,SPOTS.water.y,drawBowl('water',s.stats.water>30),.8)]);
  items.sort((a,b)=>a[0]-b[0]);
  g+='<g id="floor">'+items.map(i=>i[1]).join('');
  g+='<g id="ball" style="display:none">'+BALL_RED+'</g>';
  g+='<g id="prop" style="display:none"></g>';
  g+='<g id="catG" transform="'+catTransform()+'">'+catInner()+'</g>';
  g+='</g><g id="fx"></g><g id="overlay"></g><g id="tags"></g><rect id="nightFx" width="'+VW+'" height="'+VH+'" fill="#070614" opacity="0" style="transition:opacity 1.2s;pointer-events:none"/>';
  return g+'</svg>';
}
const BALL_RED='<circle r="11" fill="#d9534f"/><path d="M-9 -5 q 9 6 18 0 M-9 5 q 9 -6 18 0 M0 -10 q 5 10 0 20" stroke="#f3b354" stroke-width="2" fill="none"/>';
const BALL_CRINKLE='<circle r="10" fill="#c9d3de"/><path d="M-6 -5 l5 4 l4 -6 l3 7 M-7 4 l6 -2 l5 4" stroke="#8a9aa7" stroke-width="1.2" fill="none"/><circle cx="-3" cy="-3" r="2.2" fill="#fff"/>';
function thoughtOf(s){
  if(s.sick)return 'She sneezes. Her nose is warm and she will not eat much.';
  const st=s.stats;
  const low=[['food',st.food,'Her bowl is empty. She keeps looking at it, then at you.'],['water',st.water,'She paws at the dry water bowl.'],['clean',st.clean,'The litter box needs scooping. She has told you so, loudly.'],['fun',st.fun,'She is batting a bottle cap around for the hundredth time. She is bored.']].sort((a,b)=>a[1]-b[1])[0];
  if(low[1]<35)return low[2];
  if(s.litter)return 'She hardly leaves the nest. Tiny squeaks come from the bed.';
  if(s.pregnant)return 'She naps a lot now, belly round, and asks for second dinner.';
  if(s.stats.bond<20)return 'She watches you from under the chair. Not ready to come closer yet.';
  const list=IDLE[stageOf(s)];return list[(s.day+s.ap)%list.length];
}

