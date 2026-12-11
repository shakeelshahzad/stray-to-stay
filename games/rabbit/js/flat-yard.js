'use strict';
/* The farm seen from above: the flat yard used when 3D cannot open. */
/* ---------- the farm seen from above: an isometric yard, 12 by 12 tiles ---------- */
let YARD=12;const BASE=.62,NS='http://www.w3.org/2000/svg';
const SHADOW='rgba(40,60,20,.28)';
function P(u,v,z){return [500+(u-v)*40,110+(u+v)*20-(z||0)];}
function UV(x,y){const a=(x-500)/40,b=(y-110)/20;return [(a+b)/2,(b-a)/2];}
function PP(u,v){const p=P(u,v);return {x:p[0],y:p[1]};}
function pts(list){return list.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');}
function poly(list,fill,extra){return '<polygon points="'+pts(list)+'" fill="'+fill+'"'+(extra||'')+'/>';}
/* a box: right face (u+w), left face (v+d), then the top */
function box(u,v,w,d,h,c,z0){z0=z0||0;
  return poly([P(u+w,v,z0),P(u+w,v+d,z0),P(u+w,v+d,z0+h),P(u+w,v,z0+h)],c.r)
    +poly([P(u,v+d,z0),P(u+w,v+d,z0),P(u+w,v+d,z0+h),P(u,v+d,z0+h)],c.l)
    +poly([P(u,v,z0+h),P(u+w,v,z0+h),P(u+w,v+d,z0+h),P(u,v+d,z0+h)],c.t);}
/* a piece of the left face (v+d), from u+a to u+b, height z0 to z1 */
function fl(u,v,w,d,a,b,z0,z1){return [P(u+a,v+d,z0),P(u+b,v+d,z0),P(u+b,v+d,z1),P(u+a,v+d,z1)];}
/* a piece of the right face (u+w), from v+a to v+b */
function fr(u,v,w,d,a,b,z0,z1){return [P(u+w,v+a,z0),P(u+w,v+b,z0),P(u+w,v+b,z1),P(u+w,v+a,z1)];}
function roof(u,v,w,d,h,rh,c,o){o=o||0;const U0=u-o,U1=u+w+o,V0=v-o,V1=v+d+o,vm=v+d/2;
  return poly([P(U0,V0,h),P(U1,V0,h),P(U1,vm,h+rh),P(U0,vm,h+rh)],c.a)
    +poly([P(u+w,v,h),P(u+w,v+d,h),P(u+w,vm,h+rh)],c.g)
    +poly([P(U0,V1,h),P(U1,V1,h),P(U1,vm,h+rh),P(U0,vm,h+rh)],c.b,' stroke="'+shade(c.b,.7)+'" stroke-width="1.5"');}
function isoShadow(u,v,w,d){return poly([P(u-.15,v-.15),P(u+w+.3,v-.15),P(u+w+.3,v+d+.3),P(u-.15,v+d+.3)],SHADOW);}
function leftText(x,y,txt,size,fill){return '<text transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') skewY(26.57)" font-family="Nunito Sans,system-ui,sans-serif" font-weight="800" font-size="'+size+'" fill="'+fill+'" text-anchor="middle">'+txt+'</text>';}
function meshL(u,v,w,d,a,b,z0,z1){let s=poly(fl(u,v,w,d,a,b,z0,z1),'#3d2f22');
  for(let k=a+.15;k<b;k+=.15){const p=P(u+k,v+d,z0),q=P(u+k,v+d,z1);s+='<path d="M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' L'+q[0].toFixed(1)+' '+q[1].toFixed(1)+'" stroke="#cdbb94" stroke-width="1" opacity=".55"/>';}
  for(let z=z0+7;z<z1;z+=7){const p=P(u+a,v+d,z),q=P(u+b,v+d,z);s+='<path d="M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' L'+q[0].toFixed(1)+' '+q[1].toFixed(1)+'" stroke="#cdbb94" stroke-width="1" opacity=".55"/>';}
  return s;}
const HUTCH={u:1,v:1,w:3,d:2};
function hutchIso(lvl,night){
  const u=HUTCH.u,v=HUTCH.v,w=HUTCH.w,d=HUTCH.d;let s=isoShadow(u,v,w,d);
  if(!lvl){
    s+=box(u,v,w,d,16,{t:'#e3c56a',l:'#b98d57',r:'#a37a48'});
    for(let i=0;i<6;i++){const p=P(u+.4+(i%3)*.95,v+.4+Math.floor(i/3)*.9,16);s+='<path d="M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' l -9 -7 M'+(p[0]+6).toFixed(1)+' '+p[1].toFixed(1)+' l 6 -8" stroke="#c9a94a" stroke-width="2.5" stroke-linecap="round"/>';}
    return s;
  }
  const z0=12,h=lvl===1?46:86;
  [[u+.1,v+d-.25],[u+w-.25,v+d-.25],[u+w-.25,v+.1]].forEach(p=>{s+=box(p[0],p[1],.15,.15,z0,{t:'#6b4a2c',l:'#6b4a2c',r:'#5a3d24'});});
  s+=box(u,v,w,d,h,lvl===1?{t:'#c69a62',l:'#b3854f',r:'#9c7040'}:{t:'#d8a86c',l:'#c3925a',r:'#a97b45'},z0);
  s+=meshL(u,v,w,d,.2,1.8,z0+6,z0+(lvl===1?h-8:38));
  if(lvl===2){
    s+=meshL(u,v,w,d,1.2,2.8,z0+48,z0+h-8);
    s+=poly(fl(u,v,w,d,.25,1.0,z0+50,z0+60),'#7a5636');
    for(let i=0;i<4;i++){const p=P(u+.35+i*.18,v+d,z0+62);s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" fill="'+['#c9506b','#f6c531','#fff','#ec8f9f'][i]+'"/>';}
  }
  s+=poly(fr(u,v,w,d,.6,1.4,z0+2,z0+30),night?'#f6dc8a':'#2a1c14');
  s+=poly([P(u+w,v+.6,z0+2),P(u+w,v+1.4,z0+2),P(u+w+1.1,v+1.4,0),P(u+w+1.1,v+.6,0)],'#a87a48',' stroke="#7a5636" stroke-width="1"');
  for(let k=1;k<4;k++){const a=P(u+w+k*.27,v+.6,z0+2-k*3.5),b=P(u+w+k*.27,v+1.4,z0+2-k*3.5);s+='<path d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+b[0].toFixed(1)+' '+b[1].toFixed(1)+'" stroke="#7a5636" stroke-width="1.5"/>';}
  s+=roof(u,v,w,d,z0+h,lvl===1?24:32,lvl===1?{a:'#6a4330',b:'#8f5d40',g:'#b3854f'}:{a:'#8c332a',b:'#b8473a',g:'#c3925a'},.2);
  return s;
}
const SHED={u:8,v:.6,w:2.6,d:2.2,h:64};
function shedIso(s,night){
  const u=SHED.u,v=SHED.v,w=SHED.w,d=SHED.d,h=SHED.h;let g=isoShadow(u,v,w,d);
  g+=box(u,v,w,d,h,{t:'#c9a46a',l:'#7f9a6a',r:'#6d8659'});
  for(let z=9;z<h;z+=9){const a=P(u,v+d,z),b=P(u+w,v+d,z),c=P(u+w,v,z);g+='<path d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+b[0].toFixed(1)+' '+b[1].toFixed(1)+' L'+c[0].toFixed(1)+' '+c[1].toFixed(1)+'" stroke="#5c7349" stroke-width="1" opacity=".55" fill="none"/>';}
  g+=poly(fl(u,v,w,d,.8,1.8,0,46),'#5b4630');
  g+=poly(fl(u,v,w,d,.84,1.3,1,45),'#6e5638')+poly(fl(u,v,w,d,1.34,1.76,1,45),'#6e5638');
  const dc=P(u+1.3,v+d,23);g+='<circle cx="'+(dc[0]+4).toFixed(1)+'" cy="'+dc[1].toFixed(1)+'" r="2" fill="#e6c966"/>';
  g+=poly(fl(u,v,w,d,.7,1.9,49,61),'#f1e2b0');
  const tp=P(u+1.3,v+d,51);g+=leftText(tp[0],tp[1],'FEED',10,'#7a2f28');
  g+=poly(fr(u,v,w,d,.7,1.5,28,48),night?'#f6dc8a':'#33443a',' stroke="#f1e2b0" stroke-width="2"');
  g+=roof(u,v,w,d,h,34,{a:'#6d2a24',b:'#8c332a',g:'#7f9a6a'},.2);
  /* what is in stock sits by the door: sacks, a crate of milk, the treat tin */
  const sacks=Math.min(8,Math.ceil((s.inv.food||0)/2));
  for(let i=0;i<sacks;i++){const row=Math.floor(i/3),col=i%3,p=P(u+.12+col*.22+row*.11,v+d+.28,row*13);
    g+='<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><path d="M-9 0 q -2 -14 2 -16 h 14 q 4 2 2 16 Z" fill="#d9c18a" stroke="#a88c58" stroke-width="1"/><path d="M-5 -16 l 2 -4 h 6 l 2 4" fill="#c2a86c"/><rect x="-6" y="-9" width="12" height="4" fill="#5f9a4a"/></g>';}
  if(s.inv.milk>0){const p=P(u+2.15,v+d+.3);g+='<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><rect x="-12" y="-10" width="24" height="10" fill="#a87a48"/>';for(let i=0;i<Math.min(4,s.inv.milk);i++)g+='<rect x="'+(-10+i*6)+'" y="-20" width="4.5" height="12" rx="2" fill="#fff" stroke="#c9b48e" stroke-width=".8"/>';g+='</g>';}
  if(s.inv.treats>0){const p=P(u+2.5,v+d+.15);g+='<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><rect x="-7" y="-12" width="14" height="12" rx="2" fill="#c9506b"/><rect x="-7" y="-14" width="14" height="3" rx="1" fill="#e9a3ad"/></g>';}
  return g;
}
const PRIVY={u:.5,v:6,w:1.4,d:1.4,h:58};
let privyShut=false;
function privyIso(lvl,clean){
  const u=PRIVY.u,v=PRIVY.v,w=PRIVY.w,d=PRIVY.d,h=PRIVY.h;let g=isoShadow(u,v,w,d);
  g+=box(u,v,w,d,h,{t:'#d8b07a',l:'#c69a62',r:'#b3854f'});
  for(let k=.28;k<w;k+=.28){const a=P(u+k,v+d,0),b=P(u+k,v+d,h);g+='<path d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+b[0].toFixed(1)+' '+b[1].toFixed(1)+'" stroke="#a37a48" stroke-width="1" opacity=".6"/>';}
  const inner=lvl>=1?'#5f88ad':'#e6c966';
  g+='<g id="privyOpen"'+(privyShut?' style="display:none"':'')+'>'+poly(fr(u,v,w,d,.3,1.1,0,42),'#2a1c14')+poly(fr(u,v,w,d,.34,1.06,0,7),inner)
    +poly([P(u+w,v+.3,0),P(u+w+.75,v+.3,0),P(u+w+.75,v+.3,42),P(u+w,v+.3,42)],'#c08d55',' stroke="#8a6238" stroke-width="1.2"')+'</g>';
  const mc=P(u+w,v+.7,32);
  g+='<g id="privyClosed"'+(privyShut?'':' style="display:none"')+'>'+poly(fr(u,v,w,d,.3,1.1,0,42),'#b98d57',' stroke="#8a6238" stroke-width="1.2"')
    +'<path d="M'+(mc[0]-3).toFixed(1)+' '+(mc[1]-5).toFixed(1)+' a5 5 0 1 0 6 8 a4 4 0 1 1 -6 -8 Z" fill="#2a1c14"/><circle cx="'+(mc[0]-9).toFixed(1)+'" cy="'+(mc[1]+16).toFixed(1)+'" r="1.8" fill="#e6c966"/></g>';
  if(lvl>=2){const r=fl(u,v,w,d,.2,1.2,26,40);g+=poly(r,'#e6c966',' stroke="#7a5636" stroke-width="1.5"');}
  g+=roof(u,v,w,d,h,18,{a:'#4f6a42',b:'#5f7d4f',g:'#c69a62'},.15);
  if(!clean){const f=P(u+w+.3,v+.7,50);g+='<g transform="translate('+f[0].toFixed(1)+' '+f[1].toFixed(1)+')"><circle class="buzz" r="2" fill="#2a1c14"/><circle class="buzz" style="animation-delay:-.7s" cx="8" cy="6" r="2" fill="#2a1c14"/></g>';}
  return g;
}
function setPrivy(open){privyShut=!open;const o=document.getElementById('privyOpen'),c=document.getElementById('privyClosed');if(o)o.style.display=open?'':'none';if(c)c.style.display=open?'none':'';}
const PATCH={u:9,v:6,w:2.4,d:3};
function patchIso(ready){
  const u=PATCH.u,v=PATCH.v,w=PATCH.w,d=PATCH.d;let g=isoShadow(u,v,w,d);
  g+=box(u,v,w,d,8,{t:'#7a5a3c',l:'#8a6238',r:'#7a5636'});
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){const p=P(u+.4+i*.8,v+.4+j*.75,8),big=ready||(i+j)%2===0;
    g+='<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')">'+(ready?'<ellipse cx="0" cy="0" rx="5" ry="3" fill="#e07a2f"/>':'')+'<g class="sway" style="animation-delay:'+((i+j)*.3)+'s"><path d="M0 0 q -7 -'+(big?11:5)+' -3 -'+(big?18:8)+' M0 0 q 0 -'+(big?13:6)+' 0 -'+(big?22:9)+' M0 0 q 7 -'+(big?11:5)+' 3 -'+(big?18:8)+'" stroke="#3f9a3a" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>';}
  const sp=P(u+w+.15,v+.2);g+='<rect x="'+(sp[0]-2).toFixed(1)+'" y="'+(sp[1]-34).toFixed(1)+'" width="4" height="34" fill="#8a6238"/><rect x="'+(sp[0]-13).toFixed(1)+'" y="'+(sp[1]-46).toFixed(1)+'" width="26" height="15" rx="2" fill="#f1e2b0"/><path d="M'+(sp[0]-5).toFixed(1)+' '+(sp[1]-35).toFixed(1)+' l 9 -7 l -2 9 Z" fill="#e07a2f"/>';
  return g;
}
const CASTLE={u:.9,v:3.8,w:1.1,d:1.1,h:44};
function castleIso(){
  const u=CASTLE.u,v=CASTLE.v,w=CASTLE.w,d=CASTLE.d,h=CASTLE.h;let g='<g class="ti">'+isoShadow(u,v,w,d);
  const c={t:'#e2c497',l:'#cfae7e',r:'#b9966a'};
  g+=box(u,v,w,d,h,c);
  [[0,0],[w-.3,0],[w-.3,d-.3],[0,d-.3],[.4,d-.3],[w-.3,.4]].forEach(p=>{g+=box(u+p[0],v+p[1],.3,.3,9,c,h);});
  const a=P(u+w,v+.3,0),b=P(u+w,v+.8,0);g+='<path d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+b[0].toFixed(1)+' '+b[1].toFixed(1)+' l 0 -18 q -10 -14 -20 -10 Z" fill="#2a1c14"/>';
  g+=poly(fl(u,v,w,d,.35,.75,22,34),'#2a1c14');
  const fp=P(u+.15,v+.15,h+9);g+='<path d="M'+fp[0].toFixed(1)+' '+fp[1].toFixed(1)+' v -22" stroke="#7a5636" stroke-width="2"/><path d="M'+fp[0].toFixed(1)+' '+(fp[1]-22).toFixed(1)+' l 14 4 l -14 5 Z" fill="#c9506b"/>';
  return g+'</g>';
}
/* the toys, drawn standing on the grass (base at y=0) */
const TOY_ART={
  teddy:'<ellipse cx="0" cy="2" rx="22" ry="6" fill="'+SHADOW+'"/><g class="ti"><ellipse cx="0" cy="-16" rx="17" ry="16" fill="#a8743f"/><ellipse cx="0" cy="-12" rx="10" ry="9" fill="#d9b48a"/><ellipse cx="-14" cy="-2" rx="7" ry="5" fill="#8f5f30"/><ellipse cx="14" cy="-2" rx="7" ry="5" fill="#8f5f30"/><circle cx="0" cy="-40" r="14" fill="#a8743f"/><circle cx="-11" cy="-51" r="6" fill="#a8743f"/><circle cx="11" cy="-51" r="6" fill="#a8743f"/><circle cx="-11" cy="-51" r="3" fill="#d9b48a"/><circle cx="11" cy="-51" r="3" fill="#d9b48a"/><ellipse cx="0" cy="-35" rx="6.5" ry="5" fill="#d9b48a"/><circle cx="0" cy="-37" r="2" fill="#2a1c14"/><circle cx="-5" cy="-43" r="1.8" fill="#2a1c14"/><circle cx="5" cy="-43" r="1.8" fill="#2a1c14"/><path d="M-7 -26 l 7 4 l 7 -4 l -2 6 h -10 Z" fill="#c9506b"/></g>',
  fish:'<ellipse cx="0" cy="2" rx="24" ry="5" fill="'+SHADOW+'"/><g class="ti"><path d="M-22 -6 q 16 -16 34 0 q -18 14 -34 0 Z" fill="#4f9ad1"/><path d="M12 -6 l 12 -9 v 18 Z" fill="#e07a2f"/><path d="M-8 -14 q 3 8 0 16 M0 -14 q 3 8 0 16" stroke="#f6c531" stroke-width="2.5" fill="none"/><circle cx="-15" cy="-8" r="2.6" fill="#fff"/><circle cx="-15" cy="-8" r="1.3" fill="#2a1c14"/></g>',
  giraffe:'<ellipse cx="0" cy="2" rx="22" ry="5" fill="'+SHADOW+'"/><g class="ti"><path d="M-12 0 v -24 M-4 0 v -22 M6 0 v -22 M13 0 v -24" stroke="#e3b45a" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="-30" rx="19" ry="11" fill="#f0c56a"/><path d="M8 -36 L14 -74 L22 -72 L18 -32 Z" fill="#f0c56a"/><ellipse cx="20" cy="-76" rx="10" ry="6.5" fill="#f0c56a"/><path d="M16 -82 v -6 M22 -82 v -6" stroke="#a8743f" stroke-width="2.5" stroke-linecap="round"/><circle cx="16" cy="-89" r="2.2" fill="#a8743f"/><circle cx="22" cy="-89" r="2.2" fill="#a8743f"/><circle cx="23" cy="-77" r="1.6" fill="#2a1c14"/><ellipse cx="-8" cy="-32" rx="4" ry="3" fill="#b8743a"/><ellipse cx="4" cy="-27" rx="4" ry="3" fill="#b8743a"/><ellipse cx="-2" cy="-36" rx="3" ry="2.4" fill="#b8743a"/><ellipse cx="15" cy="-52" rx="2.5" ry="3.5" fill="#b8743a"/><ellipse cx="17" cy="-64" rx="2.4" ry="3" fill="#b8743a"/><path d="M-19 -30 q -6 4 -5 12" stroke="#a8743f" stroke-width="2" fill="none"/></g>',
  carrot:'<ellipse cx="0" cy="2" rx="28" ry="5" fill="'+SHADOW+'"/><g class="ti"><path d="M-22 -10 q 0 -10 12 -10 l 30 7 q 5 3 0 7 l -30 6 q -12 0 -12 -10 Z" fill="#ef8a3a"/><path d="M-4 -19 v 4 M6 -16 v 4 M14 -14 v 3" stroke="#c9631f" stroke-width="2" stroke-linecap="round"/><path d="M-22 -12 q -12 -12 -8 -20 M-22 -10 q -16 -4 -18 -12 M-20 -14 q -2 -16 4 -18" stroke="#3f9a3a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-12" r="1.8" fill="#2a1c14"/><circle cx="-5" cy="-12" r="1.8" fill="#2a1c14"/><path d="M-11 -7 q 2.5 2.5 5 0" stroke="#2a1c14" stroke-width="1.2" fill="none"/></g>',
  jingle:'<ellipse cx="0" cy="2" rx="14" ry="4" fill="'+SHADOW+'"/><g class="ti"><g transform="translate(0 -11)"><circle r="11" fill="#d9b36a"/><path d="M-9 -5 q 9 6 18 0 M-9 5 q 9 -6 18 0 M0 -10 q 5 10 0 20 M-6 -9 q -5 9 0 18 M6 -9 q 5 9 0 18" stroke="#8a6238" stroke-width="1.6" fill="none"/><circle r="4" fill="#f6c531" stroke="#b8902a"/></g></g>'
};
const TOYS={
  teddy:{name:'Teddy bear',price:14,sub:'A soft bear to snuggle up to at nap time.',at:[4.6,6.0]},
  fish:{name:'Felt fish',price:12,sub:'Crinkly inside. She grabs it and flings it.',at:[7.8,4.2]},
  giraffe:{name:'Plush giraffe',price:16,sub:'Taller than her, even when she stands up. She keeps checking.',at:[2.6,10]},
  carrot:{name:'Giant carrot plush',price:10,sub:'The only carrot she is allowed to dig at.',at:[10.4,10.4]},
  jingle:{name:'Jingle ball',price:8,sub:'Willow, with a bell inside. She rolls it with her nose.',at:[4,11]},
  castle:{name:'Cardboard castle',price:25,sub:'A door to dash into and a tower to pop out of.',at:[1.45,4.35]}
};
const TOY_KEYS=Object.keys(TOYS);
function toyCount(s){return TOY_KEYS.filter(k=>s.toys&&s.toys[k]).length;}
function toyPos(id){return PP(TOYS[id].at[0],TOYS[id].at[1]);}
const SPOTS={bed:PP(2.5,2),shed:PP(9.3,1.7),litter:PP(1.2,6.7),patch:PP(10.2,7.5),post:PP(5.6,4.4),hen:PP(11.3,4.2),nest:PP(4.4,8.6),food:PP(7,9.2),water:PP(8.3,10.1),gate:PP(5.6,0)};
const RSPOT={eat:{x:SPOTS.food.x+44,y:SPOTS.food.y+6,dir:1},drink:{x:SPOTS.water.x+44,y:SPOTS.water.y+6,dir:1},litter:Object.assign(PP(2.5,6.7),{dir:1}),nest:{x:SPOTS.nest.x+70,y:SPOTS.nest.y+6,dir:1},patch:Object.assign(PP(8.6,7.6),{dir:-1}),shed:PP(9.3,3.6),ramp:PP(5.3,2.0),hutchDoor:PP(4.15,2.0),nap:PP(5.4,2.8)};
function bedSpot(){return (state.bed||0)?RSPOT.nap:(RSPOT.bedLow||PP(2.6,2.1));}
const BLOCKS=[[1,1,3,2],[8,.6,2.6,2.2],[.5,6,1.4,1.4],[9,6,2.4,3]];
function blocked(u,v){if(state.toys&&state.toys.castle&&u>CASTLE.u-.3&&u<CASTLE.u+CASTLE.w+.3&&v>CASTLE.v-.3&&v<CASTLE.v+CASTLE.d+.3)return true;return BLOCKS.some(b=>u>b[0]-.3&&u<b[0]+b[2]+.3&&v>b[1]-.3&&v<b[1]+b[3]+.3);}
function clampFloor(x,y){const q=UV(x,y);return P(clamp(q[0],.5,YARD-.5),clamp(q[1],.5,YARD-.5));}
function randomFloor(){let u,v,i=0;do{u=1+Math.random()*(YARD-2);v=1+Math.random()*(YARD-2);i++;}while(blocked(u,v)&&i<12);return P(u,v);}
function nearPoint(x,y,r){const a=Math.random()*Math.PI*2,d=Math.random()*r;return clampFloor(x+Math.cos(a)*d,y+Math.sin(a)*d*.5);}
function item(id,key,inner,tx,ty,sc,extra){return '<g data-item="'+id+'" data-y="'+key.toFixed(1)+'" class="hot"'+(extra||'')+'>'+(tx===undefined?inner:'<g transform="translate('+tx.toFixed(1)+' '+ty.toFixed(1)+') scale('+(sc||.8)+')">'+inner+'</g>')+'</g>';}
function drawBowl(kind,full){
  const rim=kind==='food'?'#c9764a':'#8fb4d6',inner=kind==='food'?(full?'#d9bf62':'#f1e6cf'):(full?'#6fb1e6':'#f1e6cf');
  let s='<ellipse cx="0" cy="2" rx="32" ry="11" fill="'+SHADOW+'"/><path d="M-28 -9 q 0 14 28 14 q 28 0 28 -14 Z" fill="'+shade(rim,.78)+'"/><ellipse cx="0" cy="-9" rx="28" ry="10" fill="'+rim+'"/><ellipse cx="0" cy="-9" rx="22" ry="7" fill="'+inner+'"/>';
  if(kind==='food'&&full)s+='<path d="M-14 -10 l 6 -12 M-6 -9 l 2 -15 M2 -9 l 8 -13 M10 -10 l 10 -8 M-10 -12 l -8 -7" stroke="#c9a94a" stroke-width="2.4" stroke-linecap="round"/><circle cx="-4" cy="-8" r="2.3" fill="#8a6a36"/><circle cx="8" cy="-7" r="2.3" fill="#8a6a36"/>';
  if(kind==='water'&&full)s+='<ellipse cx="-6" cy="-11" rx="6" ry="2" fill="#fff" opacity=".6"/>';
  return s;
}
function drawTunnel(){return '<ellipse cx="0" cy="3" rx="66" ry="12" fill="'+SHADOW+'"/><rect x="-56" y="-42" width="112" height="44" rx="21" fill="#b8905f"/><g stroke="#8a6a46" stroke-width="2.5" fill="none" opacity=".8"><path d="M-30 -42 q 8 22 0 44 M-8 -42 q 8 22 0 44 M14 -42 q 8 22 0 44 M36 -42 q 8 22 0 44"/></g><ellipse cx="-48" cy="-20" rx="12" ry="19" fill="#2a1c14"/><ellipse cx="50" cy="-20" rx="7" ry="19" fill="#8a6a46"/><g stroke="#7a5636" stroke-width="5" stroke-linecap="round"><path d="M64 0 l 20 -5 M68 -8 l 16 6"/></g>';}
function drawNest(lvl,hay){
  let s='<ellipse cx="0" cy="3" rx="62" ry="17" fill="'+SHADOW+'"/>';
  if(lvl)s+='<path d="M-60 -6 L60 -6 L54 6 L-54 6 Z" fill="#8a6238"/><rect x="-60" y="-30" width="120" height="26" fill="#b4854f"/><rect x="-60" y="-34" width="120" height="6" fill="#8a6238"/><ellipse cx="0" cy="-6" rx="50" ry="13" fill="#e6c966"/>';
  else s+='<ellipse cx="0" cy="-3" rx="56" ry="16" fill="#d2b455"/><path d="M-50 -4 l -8 -8 M-34 -14 l -6 -10 M34 -14 l 8 -10 M50 -4 l 10 -6 M-10 -17 l -2 -10 M14 -17 l 4 -10" stroke="#c2a244" stroke-width="3" stroke-linecap="round"/>';
  s+='<ellipse cx="0" cy="-7" rx="'+(30+hay*4)+'" ry="'+(8+hay)+'" fill="#f1e2b0"/>';
  if(hay>0)s+='<circle cx="-18" cy="-9" r="7" fill="#fff" opacity=".9"/><circle cx="-4" cy="-12" r="8" fill="#fff" opacity=".9"/><circle cx="12" cy="-9" r="7" fill="#fff" opacity=".9"/>'+(hay>1?'<circle cx="24" cy="-7" r="6" fill="#fff" opacity=".9"/><circle cx="-28" cy="-6" r="6" fill="#fff" opacity=".9"/>':'');
  return s;
}
function drawHen(){return '<ellipse cx="0" cy="2" rx="20" ry="5" fill="'+SHADOW+'"/><path d="M-6 -2 v-8 M5 -2 v-8" stroke="#d98a2b" stroke-width="2.5"/><ellipse cx="0" cy="-20" rx="19" ry="14" fill="#f7efe2"/><path d="M14 -26 q 14 -10 12 6 q -6 -2 -12 -6 Z" fill="#e9dcc4"/><g class="peck"><circle cx="-16" cy="-34" r="9" fill="#f7efe2"/><path d="M-20 -43 q 2 -6 5 0 q 2 -6 5 0 Z" fill="#d9453a"/><path d="M-25 -34 l -8 3 l 8 2 Z" fill="#e8a02c"/><circle cx="-19" cy="-36" r="1.6" fill="#2a1c14"/><path d="M-22 -28 q -1 6 2 6 Z" fill="#d9453a"/></g>';}
function treeAt(x,y,h,apples){const c=['#4f8a4a','#5f9a58','#3f7a40','#6aa052'][Math.floor(x+y)%4];let s='<ellipse cx="'+x+'" cy="'+(y+2)+'" rx="'+(h*.42)+'" ry="'+(h*.16)+'" fill="'+SHADOW+'"/><rect x="'+(x-4)+'" y="'+(y-h*.45)+'" width="8" height="'+(h*.45)+'" fill="#6b5236"/><circle cx="'+x+'" cy="'+(y-h*.66)+'" r="'+(h*.32)+'" fill="'+c+'"/><circle cx="'+(x-h*.2)+'" cy="'+(y-h*.52)+'" r="'+(h*.22)+'" fill="'+c+'"/><circle cx="'+(x+h*.2)+'" cy="'+(y-h*.5)+'" r="'+(h*.23)+'" fill="'+shade(c,1.08)+'"/>';
  if(apples)[[-.18,-.7],[.12,-.8],[.22,-.55],[-.05,-.5]].forEach(a=>{s+='<circle cx="'+(x+a[0]*h).toFixed(1)+'" cy="'+(y+a[1]*h).toFixed(1)+'" r="3.4" fill="#d9453a"/>';});return s;}
/* past the fence: the barn, the fields, the pond, the windmill */
function outsideSVG(){
  let g='<rect x="-400" y="-300" width="1800" height="1240" fill="#8fbf63"/>';
  for(let k=-6;k<20;k++){const a=P(k,-8),b=P(k,22);g+='<path d="M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1]+'" stroke="#86b85b" stroke-width="22" opacity=".45"/>';}
  g+=poly([P(1,13.4),P(8.5,13.4),P(8.5,17.5),P(1,17.5)],'#e0c66a');
  for(let k=13.8;k<17.5;k+=.5){const a=P(1,k),b=P(8.5,k);g+='<path d="M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1]+'" stroke="#c9ab4a" stroke-width="3"/>';}
  g+='<ellipse cx="850" cy="560" rx="130" ry="58" fill="#6fb1d6"/><ellipse cx="850" cy="556" rx="112" ry="46" fill="#7fc0e2"/><path d="M800 548 q 12 -5 24 0 M870 572 q 12 -5 24 0" stroke="#d6eef8" stroke-width="2.5" fill="none"/>';
  for(let i=0;i<9;i++){const x=730+i*30,y=520+((i*37)%30);g+='<path d="M'+x+' '+y+' q 2 -14 0 -24" stroke="#4f8a4a" stroke-width="2.5" fill="none"/>';}
  g+='<g class="flutter" style="animation-duration:22s"><g transform="translate(820 552)"><path d="M-3 -2 v-6" stroke="#e8a02c"/><ellipse cx="0" cy="-10" rx="11" ry="6" fill="#fff"/><circle cx="9" cy="-17" r="5" fill="#fff"/><path d="M13 -18 h7 l -6 3 Z" fill="#e8a02c"/></g></g>';
  const bu=-3.6,bv=3.4,bw=2.4,bd=3.6,bh=72;
  g+=isoShadow(bu,bv,bw,bd)+box(bu,bv,bw,bd,bh,{t:'#b8473a',l:'#a33e33',r:'#8f3329'});
  g+=poly(fr(bu,bv,bw,bd,1.1,2.5,0,46),'#7d2f28',' stroke="#f6eedc" stroke-width="3"');
  g+=roof(bu,bv,bw,bd,bh,44,{a:'#5d2620',b:'#6d2a24',g:'#a33e33'},.2);
  g+=treeAt(380,72,78,true)+treeAt(628,70,70,false)+treeAt(872,190,86,true)+treeAt(948,282,66,false)+treeAt(76,262,74,true)+treeAt(48,438,64,false)+treeAt(950,462,70,false)+treeAt(110,590,80,true)+treeAt(640,632,70,false);
  g+='<g transform="translate(930 128)"><path d="M-10 0 L-6 -58 H6 L10 0 Z" fill="#efe6d2"/><path d="M-8 -58 L0 -70 L8 -58 Z" fill="#b8473a"/><g transform="translate(0 -60)"><g class="spin"><path d="M-2 0 L-4 -34 H4 L2 0 Z M0 -2 L34 -4 V4 L0 2 Z M2 0 L4 34 H-4 L-2 0 Z M0 2 L-34 4 V-4 L0 -2 Z" fill="#fff" stroke="#b9ab8c" stroke-width="1"/></g></g></g>';
  return g;
}
function yardSVG(){
  let g=poly([P(-.2,-.2),P(12.2,-.2),P(12.2,12.2),P(-.2,12.2)],'#7aa84f');
  for(let u=0;u<YARD;u++)for(let v=0;v<YARD;v++)g+=poly([P(u,v),P(u+1,v),P(u+1,v+1),P(u,v+1)],(u+v)%2?'#a6d47a':'#9ecd72');
  g+='<ellipse cx="'+P(6,5.6)[0]+'" cy="'+P(6,5.6)[1]+'" rx="200" ry="100" fill="#d8bd86" opacity=".42"/><ellipse cx="'+P(6,5.6)[0]+'" cy="'+P(6,5.6)[1]+'" rx="140" ry="70" fill="#e2c995" opacity=".38"/>';
  g+=poly([P(5,0),P(6.2,0),P(6.4,3),P(5.6,4)],'#d8bd86',' opacity=".42"');
  [[2,3],[6,1.2],[3.4,8],[7,7],[10.4,3],[11,11],[6.4,11.4],[1.2,11],[8.6,5.2],[3,5.6],[11.2,8.6],[9.6,11.6],[0.8,2.6]].forEach((q,i)=>{const p=P(q[0],q[1]);g+='<g transform="translate('+p[0]+' '+p[1]+')"><g class="sway" style="animation-delay:'+(i*.31)+'s"><path d="M0 0 l -4 -9 M0 0 l 0 -12 M0 0 l 4 -9" stroke="#5fa84f" stroke-width="2.2" stroke-linecap="round"/>'+(i%3===0?'<circle cx="0" cy="-14" r="3.2" fill="#fff"/><circle cx="0" cy="-14" r="1.3" fill="#f6c531"/>':i%3===1?'<circle cx="0" cy="-14" r="2.8" fill="#f6c531"/>':'')+'</g></g>';});
  return g;
}
/* fence posts and rails along an edge; gap is [t0,t1] in tiles where the gate sits */
function fenceEdge(a,b,gap){
  const at=t=>[a[0]+(b[0]-a[0])*t/YARD,a[1]+(b[1]-a[1])*t/YARD];let g='';
  const segs=gap?[[0,gap[0]],[gap[1],YARD]]:[[0,YARD]];
  segs.forEach(sg=>{[10,21].forEach(z=>{const p=P(...at(sg[0]),z),q=P(...at(sg[1]),z);g+='<path d="M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' L'+q[0].toFixed(1)+' '+q[1].toFixed(1)+'" stroke="#f1e6cf" stroke-width="4" stroke-linecap="round"/>';});});
  for(let t=0;t<=YARD;t++){if(gap&&t>gap[0]&&t<gap[1])continue;const p=P(...at(t));g+='<rect x="'+(p[0]-3).toFixed(1)+'" y="'+(p[1]-28).toFixed(1)+'" width="6" height="28" rx="2" fill="#f6eedc" stroke="#cdbb94" stroke-width="1"/>';}
  return g;
}
function gateSVG(){
  const a=P(5,0),b=P(6.2,0),a2=P(5,0,24),b2=P(6.2,0,24);
  let g='<g data-item="gate" class="hot"><polygon points="'+pts([a,b,b2,a2])+'" fill="rgba(0,0,0,0)"/>';
  g+='<path d="M'+P(5,0,6)[0]+' '+P(5,0,6)[1]+' L'+P(6.2,0,6)[0]+' '+P(6.2,0,6)[1]+' M'+a2[0]+' '+a2[1]+' L'+b2[0]+' '+b2[1]+' M'+P(5,0,6)[0]+' '+P(5,0,6)[1]+' L'+b2[0]+' '+b2[1]+' M'+P(5.4,0,6)[0]+' '+P(5.4,0,6)[1]+' L'+P(5.4,0,24)[0]+' '+P(5.4,0,24)[1]+' M'+P(5.8,0,6)[0]+' '+P(5.8,0,6)[1]+' L'+P(5.8,0,24)[0]+' '+P(5.8,0,24)[1]+'" stroke="#a87a48" stroke-width="4" stroke-linecap="round"/>';
  [a,b].forEach(p=>{g+='<rect x="'+(p[0]-4).toFixed(1)+'" y="'+(p[1]-34).toFixed(1)+'" width="8" height="34" rx="2" fill="#8a6238"/>';});
  g+='<g transform="translate('+(b[0]+14).toFixed(1)+' '+(b[1]-40).toFixed(1)+')"><rect x="-2" y="0" width="4" height="34" fill="#8a6238"/><path d="M-30 -2 h52 l 8 9 l -8 9 h-52 Z" fill="#f1e2b0" stroke="#a88c58"/><text x="-4" y="11" font-family="Nunito Sans,system-ui,sans-serif" font-size="10" font-weight="800" fill="#7a2f28" text-anchor="middle">Neighbours</text></g>';
  return g+'</g>';
}
function beanSVG(i,fur){const f=FURS[fur]||FURS.agouti,b=hexMix('#eab9b0',f.base,.45),d=shade(b,.9);
  return '<g class="kit" style="animation-delay:'+(i*.37)+'s"><ellipse cx="0" cy="26" rx="34" ry="20" fill="'+b+'"/>'+(f.patches?'<ellipse cx="8" cy="20" rx="12" ry="8" fill="'+hexMix('#eab9b0',f.patches,.5)+'"/>':'')+(f.tux?'<ellipse cx="-4" cy="30" rx="18" ry="9" fill="'+hexMix('#eab9b0',f.belly,.5)+'"/>':'')+'<circle cx="-26" cy="20" r="15" fill="'+b+'"/><ellipse cx="-22" cy="6" rx="5" ry="9" fill="'+d+'"/><ellipse cx="-34" cy="8" rx="5" ry="9" fill="'+d+'"/><path d="M-33 20 q 3 3 6 0" stroke="#5a3a32" stroke-width="2" fill="none"/></g>';}
/* a sprite's size in the yard: the main rabbit, a kit (by age), or a rabbit who stayed (by age) */
function houseStage(h){const m=h.born===undefined?6:Math.floor((state.day-h.born)/DAYS_PER_MONTH);return m<2?'kit':m<4?'junior':m<6?'young':'adult';}
function sceneSVG(s){
  const t=s.apMax?s.ap/s.apMax:1;
  const tod=t>.66?'day':t>.33?'eve':'night',night=tod==='night';
  let g='<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+esc(s.name)+' in the farmyard, seen from above">';
  g+=outsideSVG()+yardSVG();
  g+=fenceEdge([0,0],[0,YARD])+fenceEdge([0,0],[YARD,0],[5,6.2])+gateSVG();
  if(!night)g+='<g class="cloud" style="animation-duration:150s"><ellipse cx="0" cy="260" rx="150" ry="60" fill="#203010" opacity=".07"/></g><g class="cloud" style="animation-duration:190s;animation-delay:-90s"><ellipse cx="0" cy="470" rx="120" ry="48" fill="#203010" opacity=".06"/></g>';
  const items=[];
  const H=HUTCH;
  {const k=(s.bed||0)?P(H.u+H.w/2,H.v+H.d/2)[1]:P(2.5,1.4)[1];items.push([k,item('bed',k,hutchIso(s.bed||0,night))]);}
  {const k=P(SHED.u+SHED.w/2,SHED.v+SHED.d/2)[1];items.push([k,item('shed',k,shedIso(s,night))]);}
  {const k=P(PRIVY.u+PRIVY.w/2,PRIVY.v+PRIVY.d/2)[1];items.push([k,item('litter',k,privyIso(s.litterLvl||0,s.stats.clean>40))]);}
  {const k=P(9.5,6.2)[1];items.push([k,item('patch',k,patchIso(s.picked!==s.day))]);}
  items.push([SPOTS.hen.y,item('hen',SPOTS.hen.y,drawHen(),SPOTS.hen.x,SPOTS.hen.y,.8)]);
  if(s.post)items.push([SPOTS.post.y,item('post',SPOTS.post.y,drawTunnel(),SPOTS.post.x,SPOTS.post.y,.7)]);
  if(s.litter||s.pregnant)items.push([SPOTS.nest.y-4,item('nest',SPOTS.nest.y-4,drawNest(s.kittenBed?1:0,s.litter?2:(s.pregnant.nest||0)),SPOTS.nest.x,SPOTS.nest.y,.8)]);
  items.push([SPOTS.food.y,item('food',SPOTS.food.y,drawBowl('food',s.stats.food>30),SPOTS.food.x,SPOTS.food.y,.8)]);
  items.push([SPOTS.water.y,item('water',SPOTS.water.y,drawBowl('water',s.stats.water>30),SPOTS.water.x,SPOTS.water.y,.8)]);
  TOY_KEYS.forEach(k=>{if(!s.toys||!s.toys[k])return;
    if(k==='castle'){const ck=P(CASTLE.u+CASTLE.w/2,CASTLE.v+CASTLE.d/2)[1];items.push([ck,item('toy',ck,castleIso(),undefined,undefined,undefined,' id="toy-castle" data-toy="castle"')]);return;}
    const p=toyPos(k);items.push([p.y,item('toy',p.y,TOY_ART[k],p.x,p.y,.85,' id="toy-'+k+'" data-toy="'+k+'"')]);});
  syncAgents(s);
  kitAg.forEach((a,i)=>{a.key='';items.push([a.y,'<g id="kit'+i+'" data-item="kit" data-k="'+i+'" class="hot" transform="'+agTransform(a)+'">'+agInner(a)+'</g>']);});
  houseAg.forEach((a,i)=>{a.key='';items.push([a.y,'<g id="hb'+i+'" data-item="house" data-h="'+i+'" class="hot" transform="'+agTransform(a)+'">'+agInner(a)+'</g>']);});
  items.sort((a,b)=>a[0]-b[0]);
  g+='<g id="floor">'+items.map(i=>i[1]).join('');
  g+='<g id="ball" style="display:none"><circle r="11" fill="#d9b36a"/><path d="M-9 -5 q 9 6 18 0 M-9 5 q 9 -6 18 0 M0 -10 q 5 10 0 20 M-6 -9 q -5 9 0 18 M6 -9 q 5 9 0 18" stroke="#8a6238" stroke-width="1.6" fill="none"/></g>';
  g+='<g id="prop" style="display:none"></g>';
  anim.key='';
  g+='<g id="rabbitG" transform="'+agTransform(anim)+'">'+agInner(anim)+'</g>';
  g+='</g>';
  g+=fenceEdge([0,YARD],[YARD,YARD])+fenceEdge([YARD,0],[YARD,YARD]);
  if(night){g+='<rect x="-400" y="-300" width="1800" height="1240" fill="#0c1238" opacity=".42" pointer-events="none"/>';[[300,300],[620,420],[760,260],[200,420],[480,520],[860,360]].forEach((p,i)=>{g+='<circle class="twinkle" style="animation-delay:'+(i*.4)+'s" cx="'+p[0]+'" cy="'+p[1]+'" r="2.4" fill="#f6ec8a" pointer-events="none"/>';});}
  if(tod==='eve')g+='<rect x="-400" y="-300" width="1800" height="1240" fill="#f08a3c" opacity=".1" pointer-events="none"/>';
  g+='<g id="tags">'+'<text class="nametag" id="tag-main" text-anchor="middle">'+esc(s.name)+'</text>'+kitAg.map((a,i)=>'<text class="nametag kitn" id="tag-k'+i+'" text-anchor="middle">'+esc((s.litter.kittens[i]||{}).name||'')+'</text>').join('')+houseAg.map((a,i)=>'<text class="nametag" id="tag-h'+i+'" text-anchor="middle">'+esc((s.household[i]||{}).name||'')+'</text>').join('')+'</g>';
  g+='<g id="fx"></g><g id="overlay"></g>';
  return g+'</svg>';
}
function thoughtOf(s){
  if(s.sick)return 'She sits hunched in the corner of the hutch and will not touch her hay. A quiet rabbit is a poorly rabbit.';
  const st=s.stats;
  const low=[['food',st.food,'Her hay bowl is empty. She picks it up in her teeth and throws it.'],['water',st.water,'She noses the dry water bowl across the yard.'],['clean',st.clean,'The privy needs cleaning out. She thumps at it, pointedly.'],['fun',st.fun,'She has chewed the same bit of hutch for an hour. She is bored.']].sort((a,b)=>a[1]-b[1])[0];
  if(low[1]<35)return low[2];
  if((s.teeth||0)>=70)return 'She drops her food and paws at her mouth. Her front teeth have grown too long.';
  if(s.litter){const a=s.day-s.litter.born;return a<6?'She visits the nest only twice a day to feed the kits. That is normal for rabbits: it keeps the nest secret.':a<WEANING?'The kits follow her everywhere. She is teaching them what is good to eat and what to run from.':'The kits are weaned, bold and noisy. At three months you will decide where each one goes.';}
  if(stageOf(s)!=='kit'&&s.inv.food<2)return 'The feed shed is nearly empty. She sits by it, looking at the door.';
  if(s.pregnant)return (s.pregnant.nest||0)>0?'She carries hay in her mouth like a big moustache, and pulls soft fur from her chest to line the nest.':'She is restless and round, and keeps digging in one corner. She wants nesting hay.';
  if(s.stats.bond<20)return 'She watches you from the back of the hutch, ears flat. Not ready to come closer yet.';
  const list=IDLE[stageOf(s)];return list[(s.day+s.ap)%list.length];
}

