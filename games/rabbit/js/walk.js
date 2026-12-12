'use strict';
/* Exploring the farm. */
/* ---------- exploring the farm: a random corner, random weather, whoever wanders past ---------- */
const WEATHER={
  sunny:{sky:['#5aa7e8','#cfe9f9'],light:1,sun:true,label:'a bright morning'},
  cloudy:{sky:['#8a98a8','#c9d0d8'],light:.88,clouds:true,label:'a grey, soft afternoon'},
  rain:{sky:['#55636f','#8d99a7'],light:.74,clouds:true,rain:true,label:'the rain'},
  snow:{sky:['#9aa6b5','#e3e9ef'],light:.92,snow:true,white:true,label:'falling snow'},
  fog:{sky:['#aab3bd','#dde2e6'],light:.84,fog:true,label:'a morning mist'},
  sunset:{sky:['#5b3a78','#f29a5c'],light:.9,sun:'low',label:'the sunset'},
  dusk:{sky:['#141a3e','#44508c'],light:.6,night:true,label:'the blue dusk'}
};
const FARM_PLACES={
  orchard:{name:'the orchard',movers:['hen','butterfly','bird','farmer','butterfly'],rate:.7,path:'#b9a67a',grass:'#7fb85a'},
  meadow:{name:'the top meadow',movers:['sheep','butterfly','butterfly','bird','sheep'],rate:.8,path:'#a8be68',grass:'#8cc35f'},
  pond:{name:'the duck pond',movers:['duck','duck','bird','butterfly'],rate:.8,path:'#b9a98c',grass:'#6fae62'},
  veg:{name:'the vegetable garden',movers:['hen','butterfly','farmer','cat'],rate:.7,path:'#a88a62',grass:'#7fb85a'},
  barnyard:{name:'the barnyard',movers:['hen','hen','cat','farmer','sheep','cow'],rate:1,path:'#c2a878',grass:'#9aa86a'},
  lane:{name:'the lane by the hedge',movers:['tractor','bird','butterfly','sheep','cow'],rate:.6,path:'#a8946e',grass:'#7fb85a'}
};
function rr(a,b){return a+Math.random()*(b-a);}
function treeSVG(x,base,h,apples){const c=rnd(['#4f8a4a','#5f9a58','#3f7a40','#6aa052']);let s='<rect x="'+(x-4)+'" y="'+(base-h*.45)+'" width="8" height="'+(h*.45)+'" fill="#6b5236"/><circle cx="'+x+'" cy="'+(base-h*.62)+'" r="'+(h*.3)+'" fill="'+c+'"/><circle cx="'+(x-h*.18)+'" cy="'+(base-h*.5)+'" r="'+(h*.22)+'" fill="'+c+'"/><circle cx="'+(x+h*.18)+'" cy="'+(base-h*.5)+'" r="'+(h*.22)+'" fill="'+c+'"/>';
  if(apples)for(let i=0;i<5;i++)s+='<circle cx="'+(x+rr(-h*.3,h*.3))+'" cy="'+(base-h*rr(.42,.8))+'" r="3.4" fill="#d9453a"/>';return s;}
function farFarm(place,W,night){
  let s='<path d="M0 205 V172 Q '+(W*.15)+' 122 '+(W*.3)+' 166 T '+(W*.6)+' 160 T '+W+' 172 V205 Z" fill="#9ccf80"/><path d="M0 205 V190 Q '+(W*.25)+' 160 '+(W*.5)+' 186 T '+W+' 190 V205 Z" fill="#86bd6a"/>';
  if(place==='orchard'){for(let x=20;x<W;x+=rr(34,52))s+=treeSVG(x,206,rr(30,46),true);}
  else if(place==='meadow'){for(let i=0;i<9;i++){const x=rr(0,W),y=rr(176,200);s+='<ellipse cx="'+x+'" cy="'+y+'" rx="6" ry="4" fill="#fff"/><circle cx="'+(x-6)+'" cy="'+(y-1)+'" r="2.4" fill="#333"/>';}for(let x=0;x<W;x+=12)s+='<rect x="'+x+'" y="200" width="10" height="5" rx="2" fill="#9a968c"/>';}
  else if(place==='pond'){s+='<rect x="0" y="170" width="'+W+'" height="38" fill="#5fa3cf"/>';for(let x=0;x<W;x+=rr(30,70))s+='<path d="M'+x+' '+rr(176,202)+' q 10 -4 20 0" stroke="#bfe0f2" stroke-width="2" fill="none" opacity=".8"/>';for(let x=0;x<W;x+=rr(14,30))s+='<path d="M'+x+' 172 v -'+rr(10,22)+'" stroke="#4f8a4a" stroke-width="2"/>';}
  else if(place==='veg'){s+='<g transform="translate('+(W*.3)+' 205)"><rect x="-50" y="-36" width="100" height="36" fill="#cfe6ea" opacity=".85"/><path d="M-54 -36 L0 -62 L54 -36 Z" fill="#dff1f4" opacity=".9"/><path d="M-50 -18 h100 M-25 -36 v36 M0 -36 v36 M25 -36 v36" stroke="#8fa9b8" stroke-width="2"/></g>';for(let x=0;x<W;x+=24)s+='<ellipse cx="'+x+'" cy="200" rx="18" ry="10" fill="#3f7a40"/>';}
  else if(place==='barnyard'){s+='<g transform="translate('+(W*.25)+' 205)"><rect x="-50" y="-56" width="100" height="56" fill="#b8473a"/><path d="M-56 -54 L-28 -84 H28 L56 -54 Z" fill="#7d2f28"/><rect x="-14" y="-34" width="28" height="34" fill="#8f3329" stroke="#f6eedc" stroke-width="3"/></g><g transform="translate('+(W*.55)+' 205)"><rect x="-16" y="-80" width="32" height="80" fill="#c9cdd3"/><path d="M-16 -80 a16 12 0 0 1 32 0 Z" fill="#a9afb8"/></g><g transform="translate('+(W*.82)+' 205)"><rect x="-3" y="-66" width="6" height="66" fill="#8a8a8a"/><path d="M0 -66 l 18 -18 M0 -66 l 18 18 M0 -66 l -18 -18 M0 -66 l -18 18" stroke="#f1e9d8" stroke-width="4"/></g>';}
  else{let x=0;while(x<W){const bw=Math.min(rr(80,160),W-x);s+='<rect x="'+x+'" y="176" width="'+bw+'" height="30" fill="'+rnd(['#d6c463','#8fb04f','#6f9a46','#e0cf82'])+'" opacity=".9"/>';x+=bw;}}
  if(night)s+='<circle cx="'+(W*.7)+'" cy="60" r="1.6" fill="#fff"/><circle cx="'+(W*.2)+'" cy="40" r="1.4" fill="#fff"/><circle cx="'+(W*.45)+'" cy="80" r="1.5" fill="#fff"/>';
  return s;
}
function midFarm(place,W){
  let s='';
  if(place==='orchard'){for(let x=30;x<W-40;x+=rr(90,150))s+=treeSVG(x,222,rr(80,120),true);for(let x=rr(80,200);x<W-60;x+=rr(260,400))s+='<path d="M'+x+' 222 l 10 -60 M'+(x+22)+' 222 l -8 -60 M'+(x+3)+' 204 h 17 M'+(x+6)+' 186 h 12 M'+(x+8)+' 170 h 8" stroke="#8a6238" stroke-width="3"/><path d="M'+(x+34)+' 222 h 26 l -4 -14 h -18 Z" fill="#b8905f"/><circle cx="'+(x+42)+'" cy="206" r="4" fill="#d9453a"/><circle cx="'+(x+51)+'" cy="206" r="4" fill="#d9453a"/>';}
  else if(place==='meadow'){for(let x=rr(40,140);x<W-60;x+=rr(200,340))s+='<ellipse cx="'+x+'" cy="206" rx="26" ry="17" fill="#e0c66a"/><ellipse cx="'+x+'" cy="206" rx="15" ry="10" fill="none" stroke="#c2a244" stroke-width="2"/><ellipse cx="'+x+'" cy="206" rx="6" ry="4" fill="none" stroke="#c2a244" stroke-width="2"/>';for(let x=6;x<W;x+=rr(12,30)){const h=rr(8,20);s+='<path d="M'+x+' 222 v -'+h+'" stroke="#5fa84f" stroke-width="2"/><circle cx="'+x+'" cy="'+(222-h)+'" r="3.2" fill="'+rnd(['#fff','#f6c531','#ec8f9f','#c9a0e8'])+'"/>';}}
  else if(place==='pond'){for(let x=4;x<W;x+=rr(10,26)){const h=rr(20,46);s+='<path d="M'+x+' 222 q 3 -'+(h/2)+' 0 -'+h+'" stroke="#4f8a4a" stroke-width="2.4" fill="none"/>'+(Math.random()<.4?'<rect x="'+(x-2)+'" y="'+(222-h-8)+'" width="4" height="11" rx="2" fill="#7a5636"/>':'');}for(let x=rr(100,240);x<W-80;x+=rr(320,460)){s+='<rect x="'+(x-5)+'" y="150" width="10" height="72" fill="#6b5236"/>';for(let k=-4;k<=4;k++)s+='<path d="M'+x+' 150 q '+(k*12)+' 6 '+(k*14)+' '+rr(40,62)+'" stroke="#7fb85a" stroke-width="4" fill="none" stroke-linecap="round"/>';}}
  else if(place==='veg'){let x=10;while(x<W-30){const kind=rnd(['cab','bean','carrot']);const run=rr(80,150);for(let k=x;k<Math.min(x+run,W-20);k+=22){if(kind==='cab')s+='<circle cx="'+k+'" cy="214" r="9" fill="#6fae62"/><circle cx="'+k+'" cy="214" r="5" fill="#9ccf80"/>';else if(kind==='bean')s+='<path d="M'+(k-7)+' 222 L'+k+' 172 L'+(k+7)+' 222" stroke="#8a6238" stroke-width="2" fill="none"/><path d="M'+k+' 180 q -8 10 -4 20 q 8 4 6 16" stroke="#3f9a3a" stroke-width="4" fill="none" stroke-linecap="round"/>';else s+='<path d="M'+k+' 222 q -6 -10 -3 -15 M'+k+' 222 v -18 M'+k+' 222 q 6 -10 3 -15" stroke="#3f9a3a" stroke-width="3" fill="none" stroke-linecap="round"/>';}x+=run+rr(20,50);}
    const sx=W*.62;s+='<rect x="'+(sx-2)+'" y="160" width="4" height="62" fill="#8a6238"/><rect x="'+(sx-22)+'" y="176" width="44" height="4" fill="#8a6238"/><rect x="'+(sx-12)+'" y="174" width="24" height="26" fill="#b8473a"/><circle cx="'+sx+'" cy="164" r="10" fill="#e9d6a0"/><path d="M'+(sx-14)+' 156 h 28 l -6 -12 h -16 Z" fill="#8a6238"/>';}
  else if(place==='barnyard'){for(let x=0;x<W;x+=34)s+='<rect x="'+x+'" y="196" width="6" height="26" fill="#e9dcc0"/>';s+='<rect x="0" y="202" width="'+W+'" height="4" fill="#e9dcc0"/><rect x="0" y="212" width="'+W+'" height="4" fill="#e9dcc0"/>';for(let x=rr(60,160);x<W-80;x+=rr(260,380))s+='<rect x="'+x+'" y="196" width="46" height="26" rx="3" fill="#e0c66a"/><path d="M'+x+' 204 h46 M'+x+' 213 h46" stroke="#c2a244" stroke-width="2"/><rect x="'+(x+6)+'" y="172" width="34" height="24" rx="3" fill="#e6cf7a"/>';const hx=W*.7;s+='<rect x="'+(hx-24)+'" y="186" width="48" height="30" fill="#b4854f"/><path d="M'+(hx-30)+' 186 L'+hx+' 166 L'+(hx+30)+' 186 Z" fill="#7a4e36"/><rect x="'+(hx-6)+'" y="198" width="12" height="18" fill="#2a1c14"/><path d="M'+(hx-24)+' 222 l 6 -6 M'+(hx+24)+' 222 l -6 -6" stroke="#7a5636" stroke-width="4"/>';}
  else{for(let x=0;x<W;x+=20)s+='<circle cx="'+x+'" cy="'+rr(202,210)+'" r="'+rr(14,20)+'" fill="'+rnd(['#3f7a40','#4f8a4a','#3a6e3b'])+'"/>';for(let x=10;x<W;x+=rr(30,70))s+='<circle cx="'+x+'" cy="'+rr(196,212)+'" r="2.6" fill="'+rnd(['#fff','#ec8f9f','#d9453a'])+'"/>';const gx=W*.4;s+='<rect x="'+(gx-40)+'" y="184" width="80" height="38" fill="#86bd6a"/><path d="M'+(gx-38)+' 192 h76 M'+(gx-38)+' 204 h76 M'+(gx-38)+' 216 h76 M'+(gx-38)+' 190 l 76 28" stroke="#e9dcc0" stroke-width="3.5"/><rect x="'+(gx-42)+'" y="182" width="6" height="40" fill="#b9ab8c"/><rect x="'+(gx+36)+'" y="182" width="6" height="40" fill="#b9ab8c"/>';}
  return s;
}
function personSVG(colors){
  const sk=rnd(['#e6b89c','#c68642','#8d5524','#f1d3b9']),shirt=colors||rnd(['#6a5acd','#d9534f','#4f8a4a','#3c7fb8','#c9506b']),pants=rnd(['#2b2d42','#4a4e6e','#6b5a4a']);
  let s='<line class="lg" x1="-4" y1="-40" x2="-4" y2="0" stroke="'+pants+'" stroke-width="8" stroke-linecap="round"/><line class="lg2" x1="4" y1="-40" x2="4" y2="0" stroke="'+pants+'" stroke-width="8" stroke-linecap="round"/>';
  s+='<rect x="-12" y="-90" width="24" height="52" rx="8" fill="'+shirt+'"/><circle cx="0" cy="-102" r="12" fill="'+sk+'"/><path d="M-16 -106 h32 l -5 -8 h-22 Z" fill="#d9b36a"/><path d="M-10 -113 a10 8 0 0 1 20 0 Z" fill="#e6c57a"/>';
  s+='<path d="M-10 -78 l -6 26 M10 -78 l 6 26" stroke="'+sk+'" stroke-width="5" stroke-linecap="round"/>';
  return s;
}
/* everyone who wanders past faces right by default */
function moverSVG(kind){
  switch(kind){
    case 'hen':return '<path d="M-4 -2 v-8 M5 -2 v-8" stroke="#d98a2b" stroke-width="2.5"/><ellipse cx="0" cy="-18" rx="16" ry="12" fill="'+rnd(['#f7efe2','#b8743a','#3a3038'])+'"/><circle cx="14" cy="-30" r="7.5" fill="#f7efe2"/><path d="M11 -37 q 2 -5 4 0 q 2 -5 4 0 Z" fill="#d9453a"/><path d="M21 -30 l 7 2 l -7 2 Z" fill="#e8a02c"/><circle cx="16" cy="-31" r="1.4" fill="#2a1c14"/>';
    case 'duck':return '<path d="M-3 -2 v-6 M5 -2 v-6" stroke="#e8a02c" stroke-width="3"/><ellipse cx="0" cy="-14" rx="17" ry="10" fill="#fff"/><path d="M-16 -16 l -8 -6 l 4 10 Z" fill="#fff"/><circle cx="14" cy="-26" r="7.5" fill="#fff"/><path d="M20 -27 h 10 q 2 3 -1 4 h -9 Z" fill="#e8a02c"/><circle cx="16" cy="-28" r="1.4" fill="#2a1c14"/>';
    case 'sheep':return '<path d="M-14 -4 v 4 M-6 -4 v 4 M8 -4 v 4 M15 -4 v 4" stroke="#333" stroke-width="4" stroke-linecap="round"/><ellipse cx="0" cy="-20" rx="24" ry="16" fill="#fbf8f0"/><circle cx="-16" cy="-28" r="9" fill="#fbf8f0"/><circle cx="0" cy="-34" r="10" fill="#fbf8f0"/><circle cx="14" cy="-30" r="9" fill="#fbf8f0"/><ellipse cx="26" cy="-26" rx="9" ry="8" fill="#3a3038"/><path d="M22 -34 l -6 -3" stroke="#3a3038" stroke-width="4" stroke-linecap="round"/><circle cx="29" cy="-28" r="1.5" fill="#fff"/>';
    case 'cow':return '<path d="M-22 -6 v 6 M-12 -6 v 6 M12 -6 v 6 M22 -6 v 6" stroke="#3a3038" stroke-width="5" stroke-linecap="round"/><rect x="-32" y="-44" width="62" height="38" rx="14" fill="#fbf8f0"/><ellipse cx="-10" cy="-32" rx="12" ry="9" fill="#3a3038"/><ellipse cx="14" cy="-18" rx="9" ry="7" fill="#3a3038"/><rect x="26" y="-56" width="24" height="26" rx="9" fill="#fbf8f0"/><rect x="36" y="-40" width="16" height="12" rx="6" fill="#eab9b0"/><circle cx="40" cy="-47" r="1.8" fill="#2a1c14"/><path d="M28 -56 l -5 -6 M46 -56 l 5 -6" stroke="#d9c9a3" stroke-width="3" stroke-linecap="round"/><path d="M-32 -38 q -8 10 -4 22" stroke="#3a3038" stroke-width="2.5" fill="none"/>';
    case 'cat':return '<path d="M-10 -4 v 4 M-4 -4 v 4 M8 -4 v 4 M13 -4 v 4" stroke="#d98a2b" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="0" cy="-12" rx="17" ry="8" fill="#e09a3c"/><circle cx="17" cy="-19" r="8" fill="#e09a3c"/><path d="M11 -25 l 2 -8 l 5 6 Z M19 -27 l 4 -7 l 3 8 Z" fill="#e09a3c"/><path d="M-16 -14 q -12 -4 -8 -20" stroke="#e09a3c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="20" cy="-20" r="1.4" fill="#2a1c14"/>';
    case 'farmer':return personSVG()+'<g transform="translate(30 0)"><path d="M-14 -52 L4 -22" stroke="#6b5236" stroke-width="3"/><path d="M0 -34 h 34 l -6 20 h -22 Z" fill="#5f88ad"/><circle cx="20" cy="-6" r="7" fill="#333"/><ellipse cx="16" cy="-36" rx="14" ry="6" fill="#e6c966"/></g>';
    case 'butterfly':return '<g class="flap"><path d="M0 0 q -10 -12 -11 0 q 1 9 11 0 Z M0 0 q 10 -12 11 0 q -1 9 -11 0 Z" fill="'+rnd(['#f08fb0','#f6c531','#fff','#8fb4f0'])+'"/></g><rect x="-1" y="-4" width="2" height="9" rx="1" fill="#333"/>';
    case 'bird':return '<g class="wing"><path d="M-12 0 q 6 -9 12 0 q 6 -9 12 0" stroke="#3a3038" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>';
    case 'tractor':return '<rect x="-16" y="-34" width="36" height="20" fill="#3f9a3a"/><rect x="-8" y="-52" width="18" height="20" fill="#2f7a2c"/><rect x="-5" y="-49" width="12" height="11" fill="#bcd5ea"/><circle cx="-20" cy="-8" r="13" fill="#222"/><circle cx="-20" cy="-8" r="5" fill="#f6c531"/><circle cx="18" cy="-5" r="7" fill="#222"/><rect x="18" y="-46" width="3" height="14" fill="#333"/>';
  }
  return '';
}
const MOVER={hen:{sp:[30,60],snd:'cluck'},duck:{sp:[28,50],snd:'quack'},sheep:{sp:[18,40],snd:'baa',back:true,sc:1.1},cow:{sp:[14,30],snd:'moo',back:true,sc:1.25},cat:{sp:[60,110]},farmer:{sp:[70,100],legs:true},butterfly:{sp:[50,90],air:[236,300],sc:.9},bird:{sp:[170,250],air:[40,130],sc:.9,sky:true},tractor:{sp:[150,190],lane:true,sc:.9}};
let walk=null;
function openExplore(){
  const s=state,A=actor(),st=A.stage;
  /* in 3D, everyone but a kit-stage main rabbit (who rides in the basket) goes on the 3D walk round the farm */
  if(V3&&(A.kit||st!=='kit')){openWalk3();return;}
  const wKey=rnd(Object.keys(WEATHER)),pKey=rnd(Object.keys(FARM_PLACES)),wx=WEATHER[wKey],pl=FARM_PLACES[pKey];
  const night=!!wx.night,W=900;
  let g='<svg viewBox="0 0 600 340" role="img" aria-label="Exploring '+pl.name+'"><defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+wx.sky[0]+'"/><stop offset="1" stop-color="'+wx.sky[1]+'"/></linearGradient><linearGradient id="wfog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f3" stop-opacity=".15"/><stop offset="1" stop-color="#eef1f3" stop-opacity=".8"/></linearGradient></defs>';
  g+='<rect width="600" height="340" fill="url(#wsky)"/>';
  if(wx.sun===true)g+='<circle cx="'+rr(80,520)+'" cy="'+rr(40,80)+'" r="22" fill="#fff2b3"/>';
  if(wx.sun==='low')g+='<circle cx="'+rr(200,400)+'" cy="150" r="34" fill="#ffd27a"/>';
  if(night)g+='<circle cx="'+rr(80,520)+'" cy="'+rr(40,70)+'" r="16" fill="#f3e3b1"/>';
  let cl='';if(wx.clouds||Math.random()<.5)for(let i=0;i<5;i++){const cx=rr(40,W-60),cy=rr(30,110);cl+='<g transform="translate('+cx.toFixed(0)+' '+cy.toFixed(0)+')"><ellipse rx="40" ry="14" fill="#fff" opacity=".85"/><ellipse cx="22" cy="-6" rx="26" ry="14" fill="#fff" opacity=".85"/><ellipse cx="-20" cy="-4" rx="22" ry="11" fill="#fff" opacity=".85"/></g>';}
  g+='<g id="wClouds"><g>'+cl+'</g><g transform="translate('+W+' 0)">'+cl+'</g></g>';
  g+='<g id="wSky"></g>';
  const grass=wx.white?'#eef2f5':pl.grass;
  const far=farFarm(pKey,W,night),mid=midFarm(pKey,W);
  g+='<g id="wFar"><g>'+far+'</g><g transform="translate('+W+' 0)">'+far+'</g></g>';
  g+='<rect x="0" y="205" width="600" height="60" fill="'+grass+'"/>';
  g+='<g id="wMid"><g>'+mid+'</g><g transform="translate('+W+' 0)">'+mid+'</g></g>';
  g+='<g id="wLane"></g>';
  g+='<rect x="0" y="262" width="600" height="78" fill="'+(wx.white?'#e3e9ef':pl.path)+'"/><rect x="0" y="262" width="600" height="4" fill="'+hexMix(wx.white?'#e3e9ef':pl.path,'#000000',.2)+'"/>';
  g+='<g id="wBack"></g>';
  const sc=STAGES[st].scale*.5;
  g+='<g id="wPerson" transform="translate(170 318)">'+personSVG('#5f88ad')+(st==='kit'?'<g transform="translate(26 -44)"><g transform="translate(0 -8) scale(.17)">'+rabbitSVG(A.fur,'happy')+'</g><path d="M-16 -8 H16 L12 12 H-12 Z" fill="#b8905f"/><path d="M-14 -8 Q0 -34 14 -8" fill="none" stroke="#8a6238" stroke-width="2.5"/><path d="M-14 -2 h28 M-13 4 h26" stroke="#8a6238" stroke-width="1.5"/></g>':'')+'</g>';
  if(st!=='kit')g+='<g id="wRabbit" transform="translate(330 '+(318-40*sc)+') scale('+(-sc)+' '+sc+')">'+rabbitSVG(A.fur,'happy',{pose:'hop',frame:1,outfit:A.outfit})+'</g>';
  g+='<g id="wFront"></g>';
  const dark=1-wx.light;if(dark>0)g+='<rect width="600" height="340" fill="#0a0c20" opacity="'+(dark*.8).toFixed(2)+'"/>';
  if(wx.fog)g+='<rect width="600" height="340" fill="url(#wfog)"/>';
  if(wx.rain){g+='<g class="rainfall" stroke="#cfe3f5" stroke-width="1.2" opacity=".55">';for(let i=0;i<70;i++){const x=rr(0,600),y=rr(0,510);g+='<path d="M'+x.toFixed(0)+' '+y.toFixed(0)+' l -3 14"/>';}g+='</g>';}
  if(wx.snow){g+='<g class="snowfall" fill="#fff" opacity=".9">';for(let i=0;i<60;i++)g+='<circle cx="'+rr(0,600).toFixed(0)+'" cy="'+rr(0,510).toFixed(0)+'" r="'+rr(1.5,3.5).toFixed(1)+'"/>';g+='</g>';}
  g+='</svg>';
  openModal('<h2>Exploring '+pl.name+'</h2><div id="walkStage">'+g+'</div><p class="walkcap" id="walkCap">'+esc(A.name)+(st==='kit'?' rides in your basket, nose over the rim, through '+wx.label+'.':' hops ahead of you, stopping to stand up and sniff, through '+wx.label+'.')+'</p><div class="row"><button class="btn" data-do="early">Head back early</button></div>',{early:()=>finishExplore()});
  walk={t0:performance.now(),dur:7000+Math.random()*3500,last:performance.now(),scroll:0,W:W,place:pKey,weather:wKey,pl:pl,wx:wx,movers:[],nextM:rr(.3,1),phase:0,rx:330,sniff:0,nextSniff:rr(1.6,3),sc:sc,st:st,snd:0,key:''};
  SFX.patter();
  requestAnimationFrame(exploreTick);
}
function exploreTick(now){
  const w=walk;if(!w)return;
  const dt=Math.min(.05,(now-w.last)/1000);w.last=now;
  const V=110;w.scroll+=V*dt;w.phase+=dt*7;
  const tr=(id,f)=>{const el=document.getElementById(id);if(el)el.setAttribute('transform','translate('+(-(w.scroll*f)%w.W).toFixed(1)+' 0)');};
  tr('wFar',.25);tr('wMid',.6);tr('wClouds',.08);
  const sw=Math.sin(w.phase)*14;
  const P=document.getElementById('wPerson');
  if(P){const l1=P.querySelector('.lg'),l2=P.querySelector('.lg2');if(l1){l1.setAttribute('x2',(-4+sw).toFixed(1));l2.setAttribute('x2',(4-sw).toFixed(1));}P.setAttribute('transform','translate(170 '+(318-Math.abs(Math.sin(w.phase))*2).toFixed(1)+')');}
  /* she hops along, stops to stand up and sniff, then dashes to catch up */
  w.nextSniff-=dt;
  if(w.nextSniff<=0&&w.sniff<=0){w.sniff=1.1;w.nextSniff=rr(2.4,4);SFX.sniff();}
  let pose='hop',frame=1,hop=0;
  if(w.sniff>0){w.sniff-=dt;w.rx=Math.max(215,w.rx-V*dt);pose='stand';}
  else{const behind=w.rx<329;if(behind)w.rx=Math.min(330,w.rx+V*1.1*dt);const h=Math.abs(Math.sin(w.phase*(behind?.75:.5)));hop=h*(behind?20:14)*w.sc*2;frame=h>.32?0:1;}
  const C=document.getElementById('wRabbit');
  if(C){const sc=w.sc,key=pose+frame;if(key!==w.key){w.key=key;{const A=actor();C.innerHTML=rabbitSVG(A.fur,'happy',{pose:pose,frame:frame,outfit:A.outfit});}}
    C.setAttribute('transform','translate('+w.rx.toFixed(1)+' '+(318-40*sc-hop).toFixed(1)+') scale('+(-sc)+' '+sc+')');}
  /* whoever else is about */
  w.nextM-=dt;
  if(w.nextM<=0){w.nextM=rr(.9,2.6)/w.pl.rate;const kind=rnd(w.pl.movers),m=MOVER[kind],dir=Math.random()<.5?1:-1,speed=rr(m.sp[0],m.sp[1]);
    const scr=dir===1?speed-V:-(speed+V);const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=moverSVG(kind);
    const front=!m.back&&!m.air&&!m.lane&&Math.random()<.35;
    const layer=m.sky?'wSky':m.lane?'wLane':front?'wFront':'wBack';
    const y=m.air?rr(m.air[0],m.air[1]):m.lane?252:front?332:rr(286,300);
    document.getElementById(layer).appendChild(el);
    w.movers.push({el:el,x:scr>0?-80:680,v:scr,y:y,dir:dir,ph:rr(0,6),sc:(m.sc||1)*(front?1:m.air||m.lane?1:.85),legs:!!m.legs,air:!!m.air,kind:kind});
    if(m.snd&&now-w.snd>2200){w.snd=now;SFX[m.snd]();}
    if(kind==='tractor'&&now-w.snd>1500){w.snd=now;SFX.whoosh();}}
  w.movers=w.movers.filter(p=>{p.x+=p.v*dt;p.ph+=dt*8;if(p.x<-120||p.x>720){p.el.remove();return false;}
    if(p.legs){const sw2=Math.sin(p.ph)*12;const l1=p.el.querySelector('.lg'),l2=p.el.querySelector('.lg2');if(l1){l1.setAttribute('x2',(-4+sw2).toFixed(1));l2.setAttribute('x2',(4-sw2).toFixed(1));}}
    const bob=p.air?Math.sin(p.ph*.6)*8:Math.abs(Math.sin(p.ph))*1.6;
    p.el.setAttribute('transform','translate('+p.x.toFixed(1)+' '+(p.y-bob).toFixed(1)+') scale('+(p.dir*p.sc)+' '+p.sc+')');return true;});
  if(now-w.t0>=w.dur)finishExplore();else requestAnimationFrame(exploreTick);
}
function finishExplore(){
  const w=walk;if(!w)return;walk=null;
  const s=state,A=actor(),st=A.stage,n=A.name,wx=w.wx,pl=w.pl;
  let fun=25,clean=0,note='';
  if(w.weather==='rain'){fun=15;clean=-8;note=' She came back with muddy feet and a wet tail.';}
  if(w.weather==='snow'){fun=22;clean=-5;note=' She dug a tunnel in the snow and sneezed.';}
  if(w.weather==='fog')note=' She stayed very close in the mist.';
  if(w.weather==='dusk')note=' Rabbits love the dusk. She was wide awake the whole way.';
  const bits={orchard:[n+' found a windfall apple and rolled it along with her nose.',n+' stood up tall under the apple trees and sniffed every one.'],
    meadow:[n+' did four binkies in the long grass and vanished between each one.',n+' met the sheep. They stared at her. She stared back, then washed her face.'],
    pond:[n+' crept to the edge of the pond, touched the water with one paw, and shot backwards.',n+' watched the ducks with her ears straight up, then thumped at them.'],
    veg:[n+' walked along the cabbages very slowly, looking at you the whole time.',n+' ate exactly one bean leaf and pretended she had not.'],
    barnyard:[n+' hopped right through the hens and scattered them like skittles.',n+' found the warm spot by the barn door and flopped in it.'],
    lane:[n+' sniffed every gap in the hedge where the wild rabbits come through.',n+' froze when the tractor went by, then carried on as if nothing had happened.']};
  const found=st!=='kit'&&chance(.3);
  if(found)s.inv.treats++;
  const text=forA((st==='kit'?n+' rode in your basket round '+pl.name+' in '+wx.label+', nose twitching at everything.':rnd(bits[w.place])+' That was '+pl.name+' in '+wx.label+'.')+note+(found?' You picked a handful of dandelions on the way back: one treat.':''),A);
  gainA('fun',fun);gainA('bond',5);if(clean)gainA('clean',clean);s.dayBond++;s.ap=Math.max(0,s.ap-1);endPlay();track('explore');
  log(text,'good',true);SFX.honk();
  openModal('<h2>Back in the yard</h2><p>'+esc(text)+'</p><p>Fun +'+fun+', trust +5'+(clean?', clean '+clean:'')+'.</p><div class="row"><button class="btn primary" data-do="close">Back to the hutch</button></div>');
  render();save();
}

