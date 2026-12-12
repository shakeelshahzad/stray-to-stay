'use strict';
/* Outings: the walk, the wardrobe, ball on a string and neighbours. */
/* ---------- the walk: a random street, random weather, random passers-by ---------- */
const WEATHER={
  sunny:{sky:['#5aa7e8','#bfe0f7'],light:1,sun:true,label:'a bright morning'},
  cloudy:{sky:['#8a98a8','#c9d0d8'],light:.85,clouds:true,label:'a grey, soft afternoon'},
  rain:{sky:['#55636f','#8d99a7'],light:.7,clouds:true,rain:true,label:'the rain'},
  snow:{sky:['#9aa6b5','#e3e9ef'],light:.9,snow:true,white:true,label:'falling snow'},
  fog:{sky:['#aab3bd','#dde2e6'],light:.8,fog:true,label:'thick fog'},
  sunset:{sky:['#5b3a78','#f29a5c'],light:.9,sun:'low',label:'the sunset'},
  night:{sky:['#0c1130','#2a3368'],light:.5,night:true,label:'the dark'}
};
const WALK_PLACES={
  city:{name:'the high street',traffic:['car','car','bus','truck','bike'],rate:.9,people:.8,path:'#9a9aa3',road:true},
  park:{name:'the park',traffic:['bike'],rate:.25,people:.6,path:'#b9a98c',road:false,grass:'#4f8a4a'},
  seaside:{name:'the seafront',traffic:['bike','car'],rate:.3,people:.6,path:'#c9b28a',road:false,grass:'#d9c48f'},
  forest:{name:'the forest path',traffic:[],rate:0,people:.15,path:'#6e5a40',road:false,grass:'#2f5a35'},
  suburb:{name:'your street',traffic:['car','car','bike'],rate:.4,people:.4,path:'#a6a3a8',road:true},
  market:{name:'the Saturday market',traffic:[],rate:0,people:1,path:'#a89b86',road:false,grass:'#8f8470'},
  river:{name:'the riverside',traffic:['bike'],rate:.3,people:.5,path:'#b0a79a',road:false,grass:'#577f9c'},
  country:{name:'the lane past the farm',traffic:['tractor','car'],rate:.15,people:.1,path:'#8c7a5a',road:true}
};
function rr(a,b){return a+Math.random()*(b-a);}
function hexMix(a,b,k){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const ch=s=>Math.round(((pa>>s)&255)*(1-k)+((pb>>s)&255)*k);return '#'+((1<<24)+(ch(16)<<16)+(ch(8)<<8)+ch(0)).toString(16).slice(1);}
function treeSVG(x,base,h,dark){const c=dark?'#2f5a35':rnd(['#4f8a4a','#5f9a58','#3f7a40','#7aa052']);return '<rect x="'+(x-4)+'" y="'+(base-h*.45)+'" width="8" height="'+(h*.45)+'" fill="#5b4a3c"/><circle cx="'+x+'" cy="'+(base-h*.62)+'" r="'+(h*.3)+'" fill="'+c+'"/><circle cx="'+(x-h*.18)+'" cy="'+(base-h*.5)+'" r="'+(h*.22)+'" fill="'+c+'"/><circle cx="'+(x+h*.18)+'" cy="'+(base-h*.5)+'" r="'+(h*.22)+'" fill="'+c+'"/>';}
function pineSVG(x,base,h){const c=rnd(['#2f5a35','#27492c','#3a6b3f']);return '<rect x="'+(x-3)+'" y="'+(base-h*.3)+'" width="6" height="'+(h*.3)+'" fill="#4a3a2e"/><path d="M'+x+' '+(base-h)+' L'+(x-h*.28)+' '+(base-h*.3)+' L'+(x+h*.28)+' '+(base-h*.3)+' Z" fill="'+c+'"/><path d="M'+x+' '+(base-h*.85)+' L'+(x-h*.2)+' '+(base-h*.5)+' L'+(x+h*.2)+' '+(base-h*.5)+' Z" fill="'+hexMix(c,'#ffffff',.12)+'"/>';}
function houseSVG(x,base,w,h,night){const c=rnd(['#c9b8a3','#b7a08a','#d9c9b0','#a9b4c2','#c7a9a0']);let s='<rect x="'+x+'" y="'+(base-h)+'" width="'+w+'" height="'+h+'" fill="'+c+'"/><path d="M'+(x-6)+' '+(base-h)+' L'+(x+w/2)+' '+(base-h-w*.4)+' L'+(x+w+6)+' '+(base-h)+' Z" fill="'+rnd(['#7a4e44','#5a4653','#8a6353'])+'"/>';
  s+='<rect x="'+(x+w*.15)+'" y="'+(base-h*.7)+'" width="'+(w*.22)+'" height="'+(h*.28)+'" fill="'+(night?'#f3e3b1':'#8fc0ea')+'"/><rect x="'+(x+w*.6)+'" y="'+(base-h*.7)+'" width="'+(w*.22)+'" height="'+(h*.28)+'" fill="'+(night?'#f3e3b1':'#8fc0ea')+'"/><rect x="'+(x+w*.42)+'" y="'+(base-h*.35)+'" width="'+(w*.16)+'" height="'+(h*.35)+'" fill="#5a4653"/>';return s;}
function lampSVG(x,base,night){return '<rect x="'+(x-2)+'" y="'+(base-70)+'" width="4" height="70" fill="#444a5a"/><rect x="'+(x-7)+'" y="'+(base-78)+'" width="14" height="9" rx="3" fill="'+(night?'#f3e3b1':'#6b7280')+'"/>'+(night?'<circle cx="'+x+'" cy="'+(base-72)+'" r="34" fill="#f3b354" opacity=".16"/>':'');}
function walkFar(place,w,W,night){
  let s='';
  if(place==='city'){let x=-10;while(x<W){const bw=rr(36,70),bh=rr(60,130);s+='<rect x="'+x+'" y="'+(205-bh)+'" width="'+bw+'" height="'+bh+'" fill="'+rnd(['#3b3f5c','#4a4e6e','#2f3350','#565a7c'])+'"/>';for(let yy=205-bh+10;yy<195;yy+=16)for(let xx=x+6;xx<x+bw-8;xx+=12)if(Math.random()<.8)s+='<rect x="'+xx+'" y="'+yy+'" width="6" height="8" fill="'+(night?(Math.random()<.6?'#f3e3b1':'#2a2d44'):'#9fa8c0')+'" opacity=".9"/>';x+=bw+rr(3,10);}}
  else if(place==='park'||place==='forest'){for(let i=0;i<3;i++)s+='<ellipse cx="'+(W*(i+.5)/3)+'" cy="215" rx="'+(W/3)+'" ry="'+rr(30,60)+'" fill="'+(place==='forest'?'#1f3d27':'#3f7a40')+'"/>';for(let x=20;x<W;x+=rr(30,60))s+=place==='forest'?pineSVG(x,206,rr(60,100)):treeSVG(x,206,rr(40,70),true);}
  else if(place==='seaside'){s+='<rect x="0" y="150" width="'+W+'" height="60" fill="#3c7fb8"/>';for(let x=0;x<W;x+=rr(40,90))s+='<path d="M'+x+' '+rr(160,200)+' q 8 -5 16 0" stroke="#dbeaf6" stroke-width="2" fill="none"/>';for(let i=0;i<2;i++){const x=rr(0,W);s+='<path d="M'+x+' 180 l 6 -22 l 6 22 Z" fill="#fff"/><path d="M'+(x-8)+' 180 h 28 l -4 6 h -20 Z" fill="#8a4a3a"/>';}}
  else if(place==='suburb'){let x=0;while(x<W){const bw=rr(60,100);s+=houseSVG(x,210,bw,rr(45,70),night);x+=bw+rr(20,50);}}
  else if(place==='market'){let x=0;while(x<W){const bw=rr(70,110),c1=rnd(['#d9534f','#f3b354','#4f8a4a','#3c7fb8','#ec8f9f']);s+='<rect x="'+(x+6)+'" y="150" width="4" height="60" fill="#5b4a3c"/><rect x="'+(x+bw-10)+'" y="150" width="4" height="60" fill="#5b4a3c"/><path d="M'+x+' 152 h'+bw+' l -6 -26 h -'+(bw-12)+' Z" fill="'+c1+'"/>';for(let k=0;k<bw;k+=14)s+='<rect x="'+(x+k)+'" y="140" width="7" height="12" fill="#fff" opacity=".7"/>';s+='<rect x="'+(x+10)+'" y="180" width="'+(bw-20)+'" height="30" fill="#8a6353"/>';x+=bw+rr(10,30);}}
  else if(place==='river'){s+='<rect x="0" y="150" width="'+W+'" height="60" fill="#4a7a9c"/>';for(let x=0;x<W;x+=rr(30,70))s+='<path d="M'+x+' '+rr(160,200)+' q 10 -4 20 0" stroke="#9cc3dd" stroke-width="2" fill="none" opacity=".7"/>';s+='<path d="M'+(W*.3)+' 150 q 40 -40 80 0 q 40 -40 80 0" fill="none" stroke="#6b5a4a" stroke-width="8"/><rect x="'+(W*.3)+'" y="120" width="160" height="6" fill="#6b5a4a"/>';let x=0;while(x<W){const bw=rr(30,60);s+='<rect x="'+x+'" y="'+rr(90,120)+'" width="'+bw+'" height="60" fill="'+rnd(['#6a6a88','#7b7b9a','#5a5a78'])+'"/>';x+=bw+rr(4,14);}}
  else if(place==='country'){let x=0;while(x<W){const bw=rr(80,160);s+='<rect x="'+x+'" y="170" width="'+bw+'" height="40" fill="'+rnd(['#c9b45a','#8fb04f','#6f9a46','#d9c47a'])+'"/>';x+=bw;}s+='<rect x="'+(W*.5)+'" y="160" width="40" height="40" fill="#a8463c"/><path d="M'+(W*.5-4)+' 160 L'+(W*.5+20)+' 140 L'+(W*.5+44)+' 160 Z" fill="#6b3a30"/><rect x="'+(W*.8)+'" y="150" width="6" height="60" fill="#8a8a8a"/><path d="M'+(W*.8+3)+' 150 l 18 -18 M'+(W*.8+3)+' 150 l 18 18 M'+(W*.8+3)+' 150 l -18 -18 M'+(W*.8+3)+' 150 l -18 18" stroke="#e8e3dc" stroke-width="3"/>';}
  return s;
}
function walkMid(place,W,night){
  let s='';
  if(place==='city'){let x=0;while(x<W){const bw=rr(70,120),c=rnd(['#6b5a4a','#7a5a74','#5a6b7a','#8a6353']);s+='<rect x="'+x+'" y="150" width="'+bw+'" height="72" fill="'+c+'"/><rect x="'+(x+8)+'" y="170" width="'+(bw-16)+'" height="36" fill="'+(night?'#f3e3b1':'#bcd5ea')+'" opacity=".85"/><path d="M'+(x-2)+' 166 h'+(bw+4)+' l -5 -10 h-'+(bw-6)+' Z" fill="'+rnd(['#d9534f','#f3b354','#4f8a4a','#3c7fb8'])+'"/>';x+=bw+rr(0,6);}for(let x=50;x<W;x+=rr(160,260))s+=lampSVG(x,222,night);}
  else if(place==='park'){for(let x=10;x<W;x+=rr(50,120))s+=treeSVG(x,222,rr(60,110));for(let x=rr(60,200);x<W;x+=rr(260,400))s+='<rect x="'+x+'" y="206" width="40" height="6" fill="#8a6353"/><rect x="'+(x+3)+'" y="212" width="4" height="10" fill="#5b4a3c"/><rect x="'+(x+33)+'" y="212" width="4" height="10" fill="#5b4a3c"/>';for(let x=40;x<W;x+=rr(220,360))s+=lampSVG(x,222,night);}
  else if(place==='seaside'){for(let x=20;x<W;x+=rr(90,160)){s+='<path d="M'+x+' 222 q 6 -50 2 -90" stroke="#8a6353" stroke-width="7" fill="none"/>';for(let k=0;k<5;k++)s+='<path d="M'+(x+2)+' 132 q '+rr(-40,40)+' '+rr(-30,10)+' '+rr(-50,50)+' '+rr(10,30)+'" stroke="#4f8a4a" stroke-width="6" stroke-linecap="round" fill="none"/>';}for(let x=rr(60,300);x<W;x+=rr(300,500))s+='<rect x="'+x+'" y="180" width="44" height="42" fill="'+rnd(['#ec8f9f','#7fb0e6','#f3b354','#8ccba0'])+'"/><path d="M'+(x-4)+' 180 h52 l-26 -16 Z" fill="#fff"/>';}
  else if(place==='forest'){for(let x=0;x<W;x+=rr(30,70))s+=pineSVG(x,222,rr(90,150));}
  else if(place==='suburb'){for(let x=0;x<W;x+=rr(20,40))s+='<rect x="'+x+'" y="200" width="14" height="22" fill="#d9c9b0"/>';for(let x=rr(50,150);x<W;x+=rr(200,320))s+='<ellipse cx="'+x+'" cy="214" rx="26" ry="14" fill="#4f8a4a"/>';for(let x=rr(100,250);x<W;x+=rr(260,400))s+='<rect x="'+x+'" y="196" width="4" height="26" fill="#5b4a3c"/><rect x="'+(x-6)+'" y="190" width="16" height="10" rx="3" fill="#3c7fb8"/>';}
  else if(place==='market'){let x=0;while(x<W){const c=rnd(['#d9534f','#f3b354','#8ccba0','#e8963c','#ec8f9f']);s+='<rect x="'+x+'" y="190" width="54" height="32" fill="#8a6353"/>';for(let k=0;k<6;k++)s+='<circle cx="'+(x+8+k*8)+'" cy="'+(k%2?184:188)+'" r="5" fill="'+c+'"/>';s+='<rect x="'+(x+4)+'" y="164" width="46" height="12" fill="#f1e9d8"/>';x+=rr(70,130);}}
  else if(place==='river'){for(let x=0;x<W;x+=14)s+='<rect x="'+x+'" y="196" width="3" height="26" fill="#6b7280"/>';s+='<rect x="0" y="194" width="'+W+'" height="3" fill="#6b7280"/>';for(let x=80;x<W;x+=rr(220,360))s+=lampSVG(x,222,night);}
  else if(place==='country'){for(let x=0;x<W;x+=rr(30,60))s+='<rect x="'+x+'" y="200" width="4" height="22" fill="#6b5a4a"/><rect x="'+x+'" y="206" width="40" height="2" fill="#6b5a4a"/>';for(let x=rr(60,200);x<W;x+=rr(220,420))s+='<ellipse cx="'+x+'" cy="208" rx="22" ry="14" fill="#d9c47a"/><ellipse cx="'+x+'" cy="208" rx="12" ry="7" fill="none" stroke="#b9a44a" stroke-width="2"/>';for(let x=rr(100,400);x<W;x+=rr(300,600))s+='<ellipse cx="'+x+'" cy="206" rx="22" ry="12" fill="#fff"/><ellipse cx="'+(x+8)+'" cy="204" rx="8" ry="6" fill="#333"/><circle cx="'+(x-20)+'" cy="200" r="7" fill="#fff"/><rect x="'+(x-14)+'" y="214" width="3" height="8" fill="#333"/><rect x="'+(x+10)+'" y="214" width="3" height="8" fill="#333"/>';}
  return s;
}
function vehicleSVG(type,color){
  switch(type){
    case 'bus':return '<rect x="-46" y="-34" width="92" height="30" rx="5" fill="'+color+'"/><rect x="-40" y="-29" width="80" height="12" fill="#bcd5ea"/><circle cx="-28" cy="-2" r="7" fill="#222"/><circle cx="28" cy="-2" r="7" fill="#222"/>';
    case 'truck':return '<rect x="-44" y="-36" width="60" height="30" fill="'+color+'"/><rect x="16" y="-26" width="28" height="20" rx="3" fill="'+hexMix(color,'#000000',.3)+'"/><rect x="20" y="-23" width="14" height="9" fill="#bcd5ea"/><circle cx="-26" cy="-2" r="7" fill="#222"/><circle cx="30" cy="-2" r="7" fill="#222"/>';
    case 'tractor':return '<rect x="-14" y="-30" width="30" height="18" fill="'+color+'"/><rect x="-6" y="-44" width="16" height="16" fill="'+hexMix(color,'#000000',.3)+'"/><circle cx="-18" cy="-6" r="11" fill="#222"/><circle cx="16" cy="-4" r="6" fill="#222"/>';
    case 'bike':return '<circle cx="-12" cy="-4" r="8" fill="none" stroke="#333" stroke-width="2.5"/><circle cx="12" cy="-4" r="8" fill="none" stroke="#333" stroke-width="2.5"/><path d="M-12 -4 L-2 -18 L12 -4 M-2 -18 L6 -18" stroke="'+color+'" stroke-width="2.5" fill="none"/><circle cx="2" cy="-34" r="5" fill="#e6b89c"/><path d="M2 -29 L-2 -18 M2 -29 L8 -20" stroke="#444" stroke-width="4" stroke-linecap="round"/>';
    default:return '<rect x="-30" y="-20" width="60" height="16" rx="4" fill="'+color+'"/><path d="M-18 -20 L-10 -32 H12 L20 -20 Z" fill="'+color+'"/><path d="M-8 -30 H10 L15 -21 H-13 Z" fill="#bcd5ea"/><circle cx="-18" cy="-3" r="6" fill="#222"/><circle cx="18" cy="-3" r="6" fill="#222"/>';
  }
}
function personSVG(kind,colors){
  const sk=rnd(['#e6b89c','#c68642','#8d5524','#f1d3b9']),shirt=colors||rnd(['#6a5acd','#d9534f','#4f8a4a','#f3b354','#3c7fb8','#ec8f9f']),pants=rnd(['#2b2d42','#4a4e6e','#6b5a4a']);
  const sc=kind==='child'?.65:1;
  let s='<g transform="scale('+sc+')"><line class="lg" x1="-4" y1="-40" x2="-4" y2="0" stroke="'+pants+'" stroke-width="8" stroke-linecap="round"/><line class="lg2" x1="4" y1="-40" x2="4" y2="0" stroke="'+pants+'" stroke-width="8" stroke-linecap="round"/>';
  s+='<rect x="-12" y="-90" width="24" height="52" rx="8" fill="'+shirt+'"/><circle cx="0" cy="-102" r="12" fill="'+sk+'"/><path d="M-12 -104 a12 12 0 0 1 24 0 Z" fill="'+rnd(['#2b1d08','#5b3a1a','#d9b36a','#1a1a1a','#8a5a3a'])+'"/>';
  if(kind==='jogger')s+='<path d="M-10 -78 l -10 10 M10 -78 l 10 10" stroke="'+sk+'" stroke-width="5" stroke-linecap="round"/>';
  else s+='<path d="M-10 -78 l -6 26 M10 -78 l 6 26" stroke="'+sk+'" stroke-width="5" stroke-linecap="round"/>';
  s+='</g>';
  if(kind==='dog'){s+='<g transform="translate(34 0)"><ellipse cx="0" cy="-10" rx="16" ry="8" fill="#8a6353"/><circle cx="14" cy="-16" r="7" fill="#8a6353"/><path d="M-10 -4 v4 M-2 -4 v4 M4 -4 v4 M10 -4 v4" stroke="#8a6353" stroke-width="3"/><path d="M-16 -12 l -8 -8" stroke="#8a6353" stroke-width="3" stroke-linecap="round"/></g><path d="M16 -52 Q 26 -30 36 -18" stroke="#444" stroke-width="1.5" fill="none"/>';}
  return s;
}
let walk=null;
function openWalk(){
  const s=subView(),st=stageOf(s);
  const wKey=rnd(Object.keys(WEATHER)),pKey=rnd(Object.keys(WALK_PLACES)),wx=WEATHER[wKey],pl=WALK_PLACES[pKey];
  const night=!!wx.night,W=900;
  let g='<svg viewBox="0 0 600 340" role="img" aria-label="A walk through '+pl.name+'"><defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+wx.sky[0]+'"/><stop offset="1" stop-color="'+wx.sky[1]+'"/></linearGradient><linearGradient id="wfog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dde2e6" stop-opacity=".2"/><stop offset="1" stop-color="#dde2e6" stop-opacity=".85"/></linearGradient></defs>';
  g+='<rect width="600" height="340" fill="url(#wsky)"/>';
  if(wx.stars)for(let i=0;i<40;i++)g+='<circle cx="'+rr(0,600)+'" cy="'+rr(0,140)+'" r="'+rr(.6,1.6)+'" fill="#fff" opacity="'+rr(.4,1)+'"/>';
  if(wx.sun===true)g+='<circle cx="'+rr(80,520)+'" cy="'+rr(40,80)+'" r="22" fill="#fff2b3"/>';
  if(wx.sun==='low')g+='<circle cx="'+rr(200,400)+'" cy="150" r="34" fill="#ffd27a"/>';
  if(night)g+='<circle cx="'+rr(80,520)+'" cy="'+rr(40,70)+'" r="16" fill="#f3e3b1"/>';
  g+='<g id="wClouds">';if(wx.clouds||Math.random()<.4)for(let i=0;i<5;i++){const cx=rr(0,W),cy=rr(30,110);g+='<g transform="translate('+cx+' '+cy+')"><ellipse rx="40" ry="14" fill="#fff" opacity=".85"/><ellipse cx="22" cy="-6" rx="26" ry="14" fill="#fff" opacity=".85"/><ellipse cx="-20" cy="-4" rx="22" ry="11" fill="#fff" opacity=".85"/></g>';}g+='</g>';
  const ground=wx.white?'#eef2f5':(pl.grass||'#6b7280');
  g+='<rect x="0" y="205" width="600" height="17" fill="'+(wx.white?'#dfe6ee':(pl.grass||'#54596b'))+'"/>';
  g+='<g id="wFar"><g>'+walkFar(pKey,0,W,night)+'</g><g transform="translate('+W+' 0)">'+walkFar(pKey,0,W,night)+'</g></g>';
  g+='<g id="wMid"><g>'+walkMid(pKey,W,night)+'</g><g transform="translate('+W+' 0)">'+walkMid(pKey,W,night)+'</g></g>';
  if(pl.road)g+='<rect x="0" y="222" width="600" height="40" fill="'+(wx.white?'#6b7280':'#3a3d4a')+'"/><g id="wDash"><path d="M0 242 H1200" stroke="#d9d9d9" stroke-width="2" stroke-dasharray="18 22"/></g>';
  else g+='<rect x="0" y="222" width="600" height="40" fill="'+ground+'"/>';
  g+='<g id="wTraffic"></g>';
  g+='<rect x="0" y="262" width="600" height="78" fill="'+(wx.white?'#e3e9ef':pl.path)+'"/><rect x="0" y="262" width="600" height="4" fill="'+hexMix(pl.path,'#000000',.25)+'"/>';
  g+='<g id="wBack"></g>';
  const sc=STAGES[st].scale*.5;
  g+='<g id="wPerson" transform="translate(250 318)">'+personSVG('adult')+(st==='baby'?'<g transform="translate(-10 -74) scale(.28)">'+meSVG('happy')+'</g>':'<path id="wLeash" d="M-16 -52 Q -40 -40 -70 -28" stroke="#d9534f" stroke-width="2" fill="none"/>')+'</g>';
  if(st!=='baby')g+='<g id="wCat" transform="translate(180 '+(318-40*sc)+') scale('+(-sc)+' '+sc+')">'+meSVG('happy',{pose:'walk',leg:0})+'</g>';
  g+='<g id="wFront"></g>';
  const dark=1-wx.light;if(dark>0)g+='<rect width="600" height="340" fill="#0a0c20" opacity="'+(dark*.8).toFixed(2)+'"/>';
  if(wx.fog)g+='<rect width="600" height="340" fill="url(#wfog)"/>';
  if(wx.rain){g+='<g class="rainfall" stroke="#cfe3f5" stroke-width="1.2" opacity=".55">';for(let i=0;i<70;i++){const x=rr(0,600),y=rr(0,510);g+='<path d="M'+x+' '+y+' l -3 14"/>';}g+='</g>';}
  if(wx.snow){g+='<g class="snowfall" fill="#fff" opacity=".9">';for(let i=0;i<60;i++)g+='<circle cx="'+rr(0,600)+'" cy="'+rr(0,510)+'" r="'+rr(1.5,3.5)+'"/>';g+='</g>';}
  g+='</svg>';
  openModal('<h2>A walk to '+pl.name+'</h2><div id="walkStage">'+g+'</div><p class="walkcap" id="walkCap">'+esc(s.name)+(st==='baby'?' rides in your jacket, peeking out at '+wx.label+'.':' trots behind you through '+wx.label+'.')+'</p><div class="row"><button class="btn" data-do="early">Head home early</button></div>',{early:()=>finishWalk()});
  walk={t0:performance.now(),dur:6500+Math.random()*3500,last:performance.now(),scroll:0,W:W,place:pKey,weather:wKey,pl:pl,wx:wx,vehicles:[],people:[],nextV:rr(.3,1.2),nextP:rr(.2,1.2),phase:0,catX:180,sniff:0,nextSniff:rr(1.5,3),sc:sc,st:st,whoosh:0};
  SFX.patter();if(pKey==='park'||pKey==='forest')setTimeout(()=>SFX.chirp(),800);
  requestAnimationFrame(walkTick);
}
function walkTick(now){
  const w=walk;if(!w)return;
  const dt=Math.min(.05,(now-w.last)/1000);w.last=now;
  const V=130;w.scroll+=V*dt;w.phase+=dt*7;
  const tr=(id,f)=>{const el=document.getElementById(id);if(el)el.setAttribute('transform','translate('+(-(w.scroll*f)%w.W).toFixed(1)+' 0)');};
  tr('wFar',.25);tr('wMid',.55);tr('wClouds',.08);
  const dash=document.getElementById('wDash');if(dash)dash.setAttribute('transform','translate('+(-(w.scroll)%40).toFixed(1)+' 0)');
  const sw=Math.sin(w.phase)*14;
  const P=document.getElementById('wPerson');
  if(P){const l1=P.querySelector('.lg'),l2=P.querySelector('.lg2');if(l1){l1.setAttribute('x2',(-4+sw).toFixed(1));l2.setAttribute('x2',(4-sw).toFixed(1));}P.setAttribute('transform','translate(250 '+(318-Math.abs(Math.sin(w.phase))*2).toFixed(1)+')');}
  w.nextSniff-=dt;
  if(w.nextSniff<=0){w.sniff=.9;w.nextSniff=rr(1.8,3.5);}
  if(w.sniff>0){w.sniff-=dt;w.catX=Math.max(120,w.catX-V*.6*dt);}else w.catX=Math.min(180,w.catX+V*.5*dt);
  const C=document.getElementById('wCat');
  if(C){const sc=w.sc,moving=w.sniff<=0||w.catX>121;const leg=moving?Math.floor(w.phase*1.3)%4:0;if(leg!==w.leg){w.leg=leg;C.innerHTML=meSVG('happy',{pose:'walk',leg:leg});}
    const bob=moving?Math.abs(Math.sin(w.phase*1.3))*2:0;C.setAttribute('transform','translate('+w.catX.toFixed(1)+' '+(318-40*sc-bob+(w.sniff>0?3:0)).toFixed(1)+') scale('+(-sc)+' '+sc+')');
    const L=document.getElementById('wLeash');if(L)L.setAttribute('d','M-16 -52 Q '+((w.catX-250)/2).toFixed(0)+' -30 '+(w.catX-250+30*sc).toFixed(0)+' '+(-30*sc).toFixed(0));}
  // traffic
  w.nextV-=dt;
  if(w.pl.rate>0&&w.nextV<=0){w.nextV=rr(.6,2.4)/w.pl.rate;const type=rnd(w.pl.traffic),dir=Math.random()<.5?1:-1,speed=type==='bike'?rr(90,140):type==='tractor'?rr(40,70):rr(150,260);
    const scr=dir===1?speed-V:-(speed+V);const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=vehicleSVG(type,rnd(['#d9534f','#3c7fb8','#f3b354','#e8e3dc','#4f8a4a','#2b2d42','#ec8f9f','#8a6353']));
    const lane=dir===1?256:240;document.getElementById('wTraffic').appendChild(el);w.vehicles.push({el:el,x:scr>0?-80:680,v:scr,y:lane,dir:dir,passed:false});}
  w.vehicles=w.vehicles.filter(v=>{v.x+=v.v*dt;if(!v.passed&&Math.abs(v.x-300)<30&&Math.abs(v.v)>60){v.passed=true;if(now-w.whoosh>1500){w.whoosh=now;SFX.whoosh();}}
    if(v.x<-120||v.x>720){v.el.remove();return false;}v.el.setAttribute('transform','translate('+v.x.toFixed(1)+' '+v.y+') scale('+(v.dir*(v.y===240?.78:.9))+' '+(v.y===240?.78:.9)+')');return true;});
  // people
  w.nextP-=dt;
  if(w.pl.people>0&&w.nextP<=0){w.nextP=rr(.8,2.6)/w.pl.people;const kind=rnd(['adult','adult','child','jogger','dog']),dir=Math.random()<.45?1:-1,speed=kind==='jogger'?rr(190,240):kind==='child'?rr(60,110):rr(70,110);
    const scr=dir===1?speed-V:-(speed+V);const front=Math.random()<.4;const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=personSVG(kind);
    document.getElementById(front?'wFront':'wBack').appendChild(el);w.people.push({el:el,x:scr>0?-60:660,v:scr,y:front?330:300,dir:dir,ph:rr(0,6),sc:front?1:.82});}
  w.people=w.people.filter(p=>{p.x+=p.v*dt;p.ph+=dt*(Math.abs(p.v)>120?12:7);if(p.x<-100||p.x>700){p.el.remove();return false;}
    const sw2=Math.sin(p.ph)*12;const l1=p.el.querySelector('.lg'),l2=p.el.querySelector('.lg2');if(l1){l1.setAttribute('x2',(-4+sw2).toFixed(1));l2.setAttribute('x2',(4-sw2).toFixed(1));}
    p.el.setAttribute('transform','translate('+p.x.toFixed(1)+' '+p.y+') scale('+(p.dir*p.sc)+' '+p.sc+')');return true;});
  if(now-w.t0>=w.dur)finishWalk();else requestAnimationFrame(walkTick);
}
function finishWalk(){
  const w=walk;if(!w)return;walk=null;
  const s=subView(),st=stageOf(s),n=s.name,wx=w.wx,pl=w.pl;
  let fun=25,clean=0,note='';
  if(w.weather==='rain'){fun=15;clean=-8;note=' Muddy paws all over the hall floor.';}
  if(w.weather==='snow'){fun=22;clean=-5;note=' She bit at the snowflakes and sneezed.';}
  if(w.weather==='fog')note=' She stayed very close in the fog.';
  if(w.weather==='night')note=' Her eyes shone in the lamplight.';
  const bits={city:[n+' flattened herself at every bus, then sat in a shop doorway like she owned it.',n+' watched the pigeons on the high street with professional interest.'],
    park:[n+' chased a leaf for a full minute and lost.',n+' met a spaniel in the park. They touched noses. It was fine.'],
    seaside:[n+' tasted the sea air and sneezed twice.',n+' found a crab on the seafront. The crab found her first.'],
    forest:[n+' stalked something invisible between the pines.',n+' climbed a stump and surveyed the whole forest.'],
    suburb:[n+' said hello to every cat in every window on your street.',n+' was petted by a neighbour\'s kid and tolerated it.'],
    market:[n+' was offered a bit of fish by the stallholder and accepted graciously.',n+' hid under a stall from the market crowd, then forgot she was hiding.'],
    river:[n+' watched the ducks with her tail twitching.',n+' trotted the whole riverside with her tail straight up.'],
    country:[n+' met a cow. Neither of them moved for a long time.',n+' sniffed a haybale and came back with straw on her nose.']};
  const text=(st==='baby'?n+' rode in your jacket through '+pl.name+' in '+wx.label+', peeking out at everything.':rnd(bits[w.place])+' That was '+pl.name+' in '+wx.label+'.')+note;
  s.stats.fun=clamp(s.stats.fun+fun);s.stats.bond=clamp(s.stats.bond+5);if(clean)s.stats.clean=clamp(s.stats.clean+clean);s.dayBond++;s.ap=Math.max(0,s.ap-1);
  log(text,'good');SFX.chirp();
  openModal('<h2>Home again</h2><p>'+esc(text)+'</p><p>Fun +'+fun+', trust +5'+(clean?', clean '+clean:'')+'.</p><div class="row"><button class="btn primary" data-do="close">Back inside</button></div>');
  render();save();
}

/* ---------- wardrobe: free collars and neck tags, and the outfits bought at the shop, for every cat ---------- */
function wardTarget(t){
  const s=state;
  if(t.kind==='kit'){const k=s.litter&&s.litter.kittens[t.i];return k?{obj:k,name:k.name,fur:k.fur}:null;}
  if(t.kind==='hh'){const c=s.household[t.i];return c?{obj:c,name:c.name,fur:c.fur}:null;}
  return {obj:s,name:s.name,fur:s.fur};
}
function openWardrobeList(){
  const s=state,all=[{kind:'cat'}];
  (s.litter?s.litter.kittens:[]).forEach((k,i)=>all.push({kind:'kit',i:i}));
  s.household.forEach((c,i)=>all.push({kind:'hh',i:i}));
  let html='<h2>Wardrobe</h2><p>Pick a cat to dress up. Collars and tags are free. Outfits come from the corner shop.</p>';const h={};
  all.forEach((t,j)=>{const w=wardTarget(t);if(!w)return;html+='<div class="nbcard"><svg viewBox="-100 -150 200 200">'+catSVG(w.fur,'happy',{look:w.obj.look})+'</svg><div><b>'+esc(w.name)+'</b><small style="display:block;color:var(--muted)">'+(t.kind==='cat'?'Your cat':t.kind==='kit'?'Kitten':'Lives here too')+'</small></div><button class="btn" data-do="w'+j+'">Dress up</button></div>';h['w'+j]=()=>openWardrobe(t);});
  html+='<div class="row"><button class="btn primary" data-do="close">Done</button></div>';
  openModal(html,h);
}
function openWardrobe(t){
  const w=wardTarget(t);if(!w)return;const o=w.obj;if(!o.look)o.look={collar:null,tag:null,outfit:null};const L=o.look;
  const size=catSize(state,o),owns=k=>state.clothes[size].indexOf(k)>-1;
  const sw=(pre,cur,none)=>(none?'<button class="btn sw'+(!cur?' on':'')+'" data-do="'+pre+'none">None</button>':'')+WEAR_COLORS.map((c,i)=>'<button class="sw dot'+(cur===c?' on':'')+'" data-do="'+pre+i+'" style="background:'+c+'" aria-label="Colour '+(i+1)+'"></button>').join('');
  const opt=(pre,map,cur)=>'<button class="btn sw'+(!cur?' on':'')+'" data-do="'+pre+'none">None</button>'+Object.keys(map).map(k=>'<button class="btn sw'+(cur===k?' on':'')+'" data-do="'+pre+k+'">'+map[k]+'</button>').join('');
  let html='<h2>Dress up '+esc(w.name)+'</h2><div class="wardrobe"><svg viewBox="-110 -160 220 210" class="wprev">'+catSVG(w.fur,'happy',{look:L})+'</svg><div>';
  html+='<h3 class="shophead">Collar</h3><div class="swrow">'+sw('c',L.collar,true)+'</div>';
  html+='<h3 class="shophead">Neck tag</h3><div class="swrow">'+opt('ts',TAG_SHAPES,L.tag&&L.tag.shape)+'</div>'+(L.tag?'<div class="swrow">'+sw('tc',L.tag.color,false)+'</div>':'');
  const cur=L.outfit&&L.outfit.kind,outs='<button class="btn sw'+(!cur?' on':'')+'" data-do="osnone">None</button>'+Object.keys(OUTFITS).map(k=>owns(k)?'<button class="btn sw'+(cur===k?' on':'')+'" data-do="os'+k+'">'+OUTFITS[k]+'</button>':'<button class="btn sw" data-do="os'+k+'" disabled aria-label="'+OUTFITS[k]+', not bought in '+SIZE_LABEL[size]+'">🔒 '+OUTFITS[k]+'</button>').join('');
  html+='<h3 class="shophead">Outfit</h3><div class="swrow">'+outs+'</div>'+(L.outfit?'<div class="swrow">'+sw('oc',L.outfit.color,false)+'</div>':'')+'<p class="wnote">'+esc(w.name)+' wears <b>'+SIZE_LABEL[size]+'</b>. More outfits are sold at the corner shop.</p>';
  html+='</div></div><div class="row"><button class="btn primary" data-do="close">Done</button><button class="btn" data-do="all">All cats</button></div>';
  const h={all:()=>openWardrobeList()};
  const done=()=>{SFX.sparkle();bump('dress');save();render();openWardrobe(t);};
  h.cnone=()=>{L.collar=null;done();};h.tsnone=()=>{L.tag=null;done();};h.osnone=()=>{L.outfit=null;done();};
  WEAR_COLORS.forEach((c,i)=>{h['c'+i]=()=>{L.collar=c;done();};h['tc'+i]=()=>{if(L.tag)L.tag.color=c;done();};h['oc'+i]=()=>{if(L.outfit)L.outfit.color=c;done();};});
  Object.keys(TAG_SHAPES).forEach(k=>{h['ts'+k]=()=>{L.tag={shape:k,color:(L.tag&&L.tag.color)||'#f3b354'};done();};});
  Object.keys(OUTFITS).forEach(k=>{h['os'+k]=()=>{if(!owns(k))return;L.outfit={kind:k,color:(L.outfit&&L.outfit.color)||'#ec8f9f'};done();};});
  openModal(html,h);
}

/* ---------- ball on a string: drag the ball, she leaps to grab it ---------- */
let strGame=null;
function strChance(){const s=subView();return Math.min(.85,.25+s.stats.bond/400+.02*(s.catches||0));}
function openString(){
  const s=subView(),st=stageOf(s),sc=STAGES[st].scale*.62;
  let g='<svg viewBox="0 0 600 340" id="strSvg" role="img" aria-label="'+esc(s.name)+' leaping at a ball on a string">';
  g+='<rect width="600" height="340" fill="#2c2949"/><rect x="380" y="40" width="120" height="96" rx="5" fill="#8fc0ea" opacity=".35"/><path d="M0 250 H600 V340 H0 Z" fill="#3b303e"/><path d="M0 250 H600" stroke="#4f4052" stroke-width="6"/>';
  g+='<ellipse cx="300" cy="300" rx="240" ry="30" fill="#5a3a4d"/>';
  g+='<line id="strLine" stroke="#f1e9d8" stroke-width="1.8"/><g id="strCat"></g><g id="strBall"><circle r="13" fill="#ec8f9f"/><path d="M-10 -4 q10 8 20 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g><circle id="strHand" r="10" fill="#e6b89c" stroke="#b98a6c" stroke-width="2"/><g id="strFx"></g></svg>';
  openModal('<h2>Ball on a string</h2><p>Move your finger or mouse over the picture. The ball swings on its string and '+esc(s.name)+' leaps to grab it. Her catch chance right now: <b>'+Math.round(strChance()*100)+'%</b>. It grows with trust and practice.</p><div id="strStage">'+g+'</div><div class="score"><span id="sScore">0 catches</span><span id="sTime">30.0 s</span></div><div class="row"><button class="btn" data-do="quit">Stop early</button></div>',{quit:()=>finishString(true)});
  const now=performance.now();
  strGame={t0:now,last:now,dur:30000,sc:sc,st:st,A:{x:300,y:70},T:{x:300,y:70},B:{x:300,y:190},Bp:{x:300,y:190},L:120,cat:{x:140,dir:-1,pose:'walk',leg:0,hop:0},lunge:null,next:1.6,hold:0,hits:0,tries:0,key:''};
  const svg=$('#strSvg');
  const move=e=>{if(!strGame)return;e.preventDefault();const M=svg.getScreenCTM().inverse();strGame.T.x=clamp(M.a*e.clientX+M.c*e.clientY+M.e,20,580);strGame.T.y=clamp(M.b*e.clientX+M.d*e.clientY+M.f,20,170);};
  svg.addEventListener('pointermove',move);svg.addEventListener('pointerdown',move);
  SFX.chirp();requestAnimationFrame(strTick);
}
function strFx(txt,x,y,cls){const fx=document.getElementById('strFx');if(!fx)return;const el=document.createElementNS('http://www.w3.org/2000/svg','text');el.setAttribute('x',x.toFixed(0));el.setAttribute('y',y.toFixed(0));el.setAttribute('class','fx '+cls);el.setAttribute('text-anchor','middle');el.textContent=txt;fx.appendChild(el);setTimeout(()=>el.remove(),1500);}
function strTick(now){
  const G=strGame;if(!G)return;
  const dt=Math.min(.04,(now-G.last)/1000);G.last=now;
  const gy=300,sc=G.sc,c=G.cat;
  G.A.x+=(G.T.x-G.A.x)*Math.min(1,dt*14);G.A.y+=(G.T.y-G.A.y)*Math.min(1,dt*14);
  const pawX=()=>c.x-14*sc*c.dir,pawY=()=>gy-40*sc-c.hop-114*sc;
  if(G.hold>0){G.hold-=dt;G.B.x=pawX();G.B.y=pawY();G.Bp.x=G.B.x;G.Bp.y=G.B.y;if(G.hold<=0){G.Bp.x=G.B.x+5*c.dir;G.Bp.y=G.B.y+2;}}
  else{
    const vx=(G.B.x-G.Bp.x)*.995,vy=(G.B.y-G.Bp.y)*.995;G.Bp.x=G.B.x;G.Bp.y=G.B.y;
    G.B.x+=vx;G.B.y+=vy+1300*dt*dt;
    const dx=G.B.x-G.A.x,dy=G.B.y-G.A.y,len=Math.hypot(dx,dy)||1;if(len>G.L){G.B.x=G.A.x+dx/len*G.L;G.B.y=G.A.y+dy/len*G.L;}
    if(G.B.y>gy-12)G.B.y=gy-12;
  }
  if(G.lunge){const Lg=G.lunge;Lg.t+=dt;const p=Math.min(1,Lg.t/Lg.dur);c.x=Lg.x0+(Lg.tx-Lg.x0)*p;c.hop=4*Lg.H*p*(1-p);c.pose='reach';
    if(p>=.5&&!Lg.done){Lg.done=true;G.tries++;
      if(Math.random()<strChance()){G.hits++;G.hold=.9;SFX.pop();SFX.sparkle();strFx('Got it!',pawX(),pawY()-24,'note');$('#sScore').textContent=G.hits+(G.hits===1?' catch':' catches');}
      else{SFX.whoosh();G.Bp.x-=(Math.random()<.5?-1:1)*7;G.Bp.y+=4;strFx('Missed!',pawX(),pawY()-24,'spark');}}
    if(p>=1){G.lunge=null;c.hop=0;c.pose='sit';G.next=1.3+Math.random()*1.5;SFX.land();}}
  else{
    const tx=clamp(G.B.x+(G.B.x>c.x?-10:10),40,560),dx=tx-c.x;
    if(Math.abs(dx)>6){c.x+=Math.sign(dx)*Math.min(Math.abs(dx),(120+120*sc)*dt);c.dir=dx<0?1:-1;c.leg+=dt*10;c.pose='walk';}else c.pose='sit';
    G.next-=dt;
    if(G.next<=0&&G.hold<=0&&Math.abs(G.B.x-c.x)<170){const H=clamp(gy-154*sc-G.B.y,20,150);G.lunge={t:0,dur:.62,x0:c.x,tx:clamp(G.B.x+14*sc*(G.B.x<c.x?1:-1),40,560),H:H,done:false};c.dir=G.B.x<c.x?1:-1;SFX.boing();}
  }
  const key=c.pose+'|'+(c.pose==='walk'?Math.floor(c.leg)%4:0);
  const C=document.getElementById('strCat');if(!C)return;
  if(key!==G.key){G.key=key;C.innerHTML=meSVG(c.pose==='reach'?'happy':'ok',{pose:c.pose,leg:Math.floor(c.leg)%4});}
  C.setAttribute('transform','translate('+c.x.toFixed(1)+' '+(gy-40*sc-c.hop).toFixed(1)+') scale('+(sc*c.dir).toFixed(3)+' '+sc.toFixed(3)+')');
  const ln=document.getElementById('strLine');ln.setAttribute('x1',G.A.x.toFixed(1));ln.setAttribute('y1',G.A.y.toFixed(1));ln.setAttribute('x2',G.B.x.toFixed(1));ln.setAttribute('y2',G.B.y.toFixed(1));
  document.getElementById('strBall').setAttribute('transform','translate('+G.B.x.toFixed(1)+' '+G.B.y.toFixed(1)+')');
  const hd=document.getElementById('strHand');hd.setAttribute('cx',G.A.x.toFixed(1));hd.setAttribute('cy',G.A.y.toFixed(1));
  const left=Math.max(0,G.dur-(now-G.t0));$('#sTime').textContent=(left/1000).toFixed(1)+' s';
  if(left<=0&&!G.lunge&&G.hold<=0){finishString(false);return;}
  requestAnimationFrame(strTick);
}
function finishString(early){
  const G=strGame;if(!G)return;strGame=null;
  const s=subView(),hits=G.hits;
  s.catches=(s.catches||0)+hits;
  const gain=early?Math.min(10,hits*3):clamp(10+hits*5,0,45);
  s.stats.fun=clamp(s.stats.fun+gain);s.stats.bond=clamp(s.stats.bond+(early?1:3));s.dayBond++;s.ap=Math.max(0,s.ap-1);
  log(hits>=5?s.name+' caught the ball on the string '+hits+' times and strutted off like a champion.':hits>0?s.name+' leapt for the ball on the string and caught it '+hits+(hits===1?' time.':' times.'):s.name+' swiped at the ball on the string and never quite got it. Next time.');
  SFX.chirp();
  openModal('<h2>'+(hits>=5?'Champion catcher':hits>0?'Good game':'So close')+'</h2><p>'+hits+(hits===1?' catch':' catches')+' from '+G.tries+(G.tries===1?' leap':' leaps')+'. Fun +'+gain+'.</p><p class="stagenote">Her catch chance is now '+Math.round(strChance()*100)+'%. Practice and trust make it go up.</p><div class="row"><button class="btn primary" data-do="close">Back to the room</button></div>');
  render();save();
}

/* ---------- neighbours and their cats: a playdate in the garden ---------- */
const NEIGHBOURS=[
  {who:'Mrs. Okafor upstairs',cat:'Duchess',fur:'calico',sex:'f',note:'a dignified old calico who still likes a chase'},
  {who:'Tomás next door',cat:'Rocket',fur:'tuxedo',sex:'m',note:'a tuxedo cat who never walks when he can run'},
  {who:'the Chen twins across the road',cat:'Noodle',fur:'orange',sex:'m',note:'a big orange cat, soft as a pillow'}
];
function nbFur(n){const f=subView().fur;return n.fur===f?(n.fur==='grey'?'tabby':'grey'):n.fur;}
let playdate=null;
function openNeighbours(){
  const s=subView();
  let html='<h2>Visit the neighbours</h2><p>Three neighbours have cats of their own. Pick one to visit and take '+esc(s.name)+' along to play.</p>';
  NEIGHBOURS.forEach((n,i)=>{html+='<div class="nbcard"><svg viewBox="-90 -110 180 160">'+catSVG(nbFur(n),'happy')+'</svg><div><b>'+n.cat+'</b> '+'<span class="sex">'+sexLabel(n)+'</span><small style="display:block;color:var(--muted)">Lives with '+n.who+'. '+n.note[0].toUpperCase()+n.note.slice(1)+'.</small></div><button class="btn" data-do="nb'+i+'">Visit</button></div>';});
  html+='<div class="row"><button class="btn" data-do="close">Stay home</button></div>';
  const h={};NEIGHBOURS.forEach((n,i)=>{h['nb'+i]=()=>startPlaydate(i);});
  openModal(html,h);
}
function startPlaydate(i){
  const s=subView(),st=stageOf(s),nb=NEIGHBOURS[i],t=s.apMax?s.ap/s.apMax:1;
  const sky=t>.66?['#5aa7e8','#bfe0f7']:t>.33?['#5b3a78','#f29a5c']:['#0c1130','#2a3368'];
  let g='<svg viewBox="0 0 600 300" role="img" aria-label="'+esc(s.name)+' playing with '+nb.cat+' in a garden"><defs><linearGradient id="pdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sky[0]+'"/><stop offset="1" stop-color="'+sky[1]+'"/></linearGradient></defs>';
  g+='<rect width="600" height="300" fill="url(#pdsky)"/>'+houseSVG(380,200,150,90,t<=.33);
  for(let x=0;x<600;x+=22)g+='<rect x="'+x+'" y="160" width="16" height="50" rx="3" fill="#d9c9b0"/>';
  g+='<rect x="0" y="176" width="600" height="5" fill="#c9b8a3"/><rect x="0" y="198" width="600" height="102" fill="#4f8a4a"/>';
  g+=treeSVG(70,205,110)+'<ellipse cx="520" cy="210" rx="40" ry="20" fill="#3f7a40"/>';
  for(let k=0;k<26;k++)g+='<circle cx="'+rr(0,600)+'" cy="'+rr(215,295)+'" r="2.4" fill="'+rnd(['#f3b354','#ec8f9f','#fff2b3'])+'"/>';
  g+='<g transform="translate(470 238) scale(.75)">'+personSVG('adult')+'</g>';
  g+='<path d="M286 262 h28 l-4 -22 h-20 Z" fill="#b86a4b"/><ellipse cx="300" cy="240" rx="14" ry="4" fill="#8a4a3a"/><circle cx="294" cy="230" r="6" fill="#ec8f9f"/><circle cx="305" cy="228" r="5" fill="#f3b354"/><path d="M300 240 v-8" stroke="#4f8a4a" stroke-width="2"/>';
  g+='<g id="pdB"></g><g id="pdA"></g><g id="pdCloud" style="display:none"><g class="spin"><circle r="30" fill="'+FURS[s.fur].base+'"/><circle cx="18" cy="-10" r="22" fill="'+FURS[nbFur(nb)].base+'"/><circle cx="-16" cy="12" r="18" fill="'+FURS[nbFur(nb)].base+'"/><circle cx="-8" cy="-20" r="14" fill="'+FURS[s.fur].belly+'"/></g><text x="-36" y="-34" class="zz">✦</text><text x="24" y="-40" class="zz zz2">✦</text></g><g id="pdFx"></g></svg>';
  openModal('<h2>Playdate with '+nb.cat+'</h2><div id="playStage">'+g+'</div><p class="walkcap" id="pdCap">'+esc(s.name)+' and '+nb.cat+' sniff noses. Then they are off!</p>',{},{lock:true});
  playdate={t0:performance.now(),i:i,nb:nb,tumble:chance(.55),scA:STAGES[st].scale*.5,scB:.5,phase:-1,ka:'',kb:'',crossA:false,crossB:false,done:false};
  SFX.voice();requestAnimationFrame(pdTick);
}
function pdCat(id,fur,sc,c,key,mood){
  const el=document.getElementById(id);if(!el)return key;
  if(c.hidden){el.style.display='none';return key;}el.style.display='';
  const k=c.pose+'|'+(c.leg|0)%4;if(k!==key){el.innerHTML=catSVG(fur,mood||'happy',{pose:c.pose,leg:(c.leg|0)%4});}
  el.setAttribute('transform','translate('+c.x.toFixed(1)+' '+(262-40*sc-(c.hop||0)).toFixed(1)+') scale('+(sc*c.dir).toFixed(3)+' '+sc.toFixed(3)+')');
  return k;
}
function pdTick(now){
  const P=playdate;if(!P)return;
  const t=(now-P.t0)/1000,s=subView(),nb=P.nb;
  const pot=x=>Math.max(0,1-Math.pow((x-300)/52,2))*70;
  const A={pose:'walk',dir:-1,leg:t*12,hop:0},B={pose:'walk',dir:-1,leg:t*12+1,hop:0};let cloud=false,ph,cap;
  if(t<2.4){ph=0;const p=t/2.4;A.x=90+410*p;B.x=40+400*p;cap='They race along the fence, '+nb.cat+' right behind.';}
  else if(t<4.4){ph=1;const p=(t-2.4)/2;A.x=520-390*p;B.x=560-390*p;A.dir=B.dir=1;A.hop=pot(A.x);B.hop=pot(B.x);cap='Over the flowerpot! Both of them jump it.';
    if(!P.crossA&&A.x<300){P.crossA=true;SFX.boing();}if(!P.crossB&&B.x<300){P.crossB=true;SFX.boing();}}
  else if(t<5.9){ph=2;const p=(t-4.4)/1.5;
    if(P.tumble){const q=Math.min(1,p*3);A.x=130+160*q;B.x=170+140*q;A.dir=-1;B.dir=1;if(p>.33){A.hidden=B.hidden=true;cloud=true;}cap='A friendly tumble! Nobody is hurt; they are just playing.';}
    else{A.x=130+200*Math.max(0,p-.5)*2;A.pose='sit';A.dir=1;A.hop=p>.5?Math.sin((p-.5)*2*Math.PI)*30:0;if(p>.5)A.pose='walk';B.x=170+100*Math.min(1,p*2);B.dir=-1;B.pose='sit';B.hop=p<.5?Math.sin(p*2*Math.PI)*40:0;cap=nb.cat+' pounces at '+s.name+'’s tail. She bounces away.';}}
  else{ph=3;const p=Math.min(1,(t-5.9)/.7);const ax=P.tumble?290:330,bx=P.tumble?310:270;A.x=ax+(270-ax)*p;B.x=bx+(340-bx)*p;A.dir=-1;B.dir=1;A.pose=B.pose=p<1?'walk':'sit';cap='Best friends. They sit side by side, purring.';}
  if(ph!==P.phase){P.phase=ph;$('#pdCap').textContent=himify(cap);
    if(ph===0)SFX.patter();
    if(ph===2){if(P.tumble){SFX.chirp();SFX.swish();setTimeout(()=>SFX.voice(),600);}else{SFX.pop();setTimeout(()=>SFX.mew(),300);}}
    if(ph===3){setTimeout(()=>SFX.purr(1800),500);setTimeout(()=>{const fx=document.getElementById('pdFx');if(!fx)return;for(let i=0;i<4;i++){const el=document.createElementNS('http://www.w3.org/2000/svg','text');el.setAttribute('x',(285+Math.random()*40).toFixed(0));el.setAttribute('y','200');el.setAttribute('class','fx heart');el.style.animationDelay=(i*.18)+'s';el.textContent='♥';fx.appendChild(el);}},600);}}
  const cl=document.getElementById('pdCloud');if(cl){cl.style.display=cloud?'':'none';cl.setAttribute('transform','translate(300 238)');}
  P.ka=pdCat('pdA',s.fur,P.scA,A,P.ka);P.kb=pdCat('pdB',nbFur(nb),P.scB,B,P.kb);
  if(t>=7.6){finishPlaydate();return;}
  requestAnimationFrame(pdTick);
}
function finishPlaydate(){
  const P=playdate;if(!P)return;playdate=null;
  const s=subView(),nb=P.nb;
  s.stats.fun=clamp(s.stats.fun+20);s.stats.bond=clamp(s.stats.bond+3);s.friends=(s.friends||0)+3;s.dayBond++;s.ap=Math.max(0,s.ap-1);
  const text='A playdate with '+nb.cat+', who lives with '+nb.who+'. They raced, jumped the flowerpot'+(P.tumble?', had a friendly tumble (nobody hurt)':' and played pounce')+', and ended up purring side by side.';
  log(text,'good');SFX.chirp();
  openModal('<h2>Home again</h2><p>'+esc(text)+'</p><p>Fun +20, trust +3, friendship +3.</p><div class="row"><button class="btn primary" data-do="close">Back inside</button></div>');
  render();save();
}


/* ---------- bath: water, soap, shampoo, dryer and towel in a little tub ---------- */
let bath=null;
const BATH_TOOLS=[['water','🚿','Water'],['soap','🧼','Soap'],['shampoo','🧴','Shampoo'],['dry','💨','Dryer'],['towel','🧣','Towel'],['carry','🏠','Carry back']];
const BATH_PLANS={clean:['water','dry','towel'],grubby:['water','soap','dry','towel'],dirty:['water','soap','shampoo','dry','towel']};
function bathDone(b,step){return step==='dry'?!b.wet&&!!b.done.water:step==='towel'?b.wrapped:!!b.done[step];}
function bathNext(b){return BATH_PLANS[b.band].find(x=>!bathDone(b,x))||'carry';}
function bathHint(id,n){return {water:'Start with Water: a warm rinse for '+n+'.',soap:'Now a little Soap on the wet fur.',shampoo:'Some Shampoo next, for a really fresh coat.',dry:'All washed! The Dryer makes '+n+' warm and fluffy.',towel:'Wrap '+n+' up snug in the Towel.',carry:'All done! Carry '+n+' back to the room.'}[id];}
function openBath(){
  const s=subView(),c0=s.stats.clean,band=c0>=70?'clean':c0>=40?'grubby':'dirty';
  bath={band:band,wet:false,wrapped:false,fluffy:false,soap:false,shampoo:false,done:{},taps:0,sc:.6+.5*STAGES[stageOf(s)].scale};
  let g='<svg viewBox="0 0 600 340" role="img" aria-label="'+esc(s.name)+' sitting in a little tub">';
  g+='<rect width="600" height="340" fill="#cfe6ee"/>';
  for(let x=0;x<=600;x+=40)g+='<path d="M'+x+' 0 V262" stroke="#b7d4df" stroke-width="2"/>';
  for(let y=0;y<=262;y+=40)g+='<path d="M0 '+y+' H600" stroke="#b7d4df" stroke-width="2"/>';
  g+='<rect x="430" y="50" width="110" height="80" rx="40" fill="#eef7fa" stroke="#9fb8c4" stroke-width="4"/><rect x="70" y="120" width="90" height="8" rx="4" fill="#a87b5a"/><rect x="82" y="96" width="16" height="24" rx="5" fill="#ec8f9f"/><rect x="106" y="90" width="14" height="30" rx="5" fill="#8fc0ea"/><circle cx="138" cy="110" r="10" fill="#f3d36b"/>';
  g+='<rect x="0" y="262" width="600" height="78" fill="#e9dccb"/><path d="M0 262 H600" stroke="#cdbba6" stroke-width="4"/>';
  g+='<ellipse cx="300" cy="222" rx="150" ry="20" fill="#9fc7d8"/>';
  g+='<g id="bathCat"></g>';
  g+='<path d="M150 222 H450 Q446 292 380 296 H220 Q154 292 150 222 Z" fill="#fbfbfd" stroke="#d5dde3" stroke-width="3"/><path d="M146 222 H454" stroke="#e5ebef" stroke-width="10" stroke-linecap="round"/><rect x="214" y="294" width="16" height="18" rx="5" fill="#c9a24b"/><rect x="370" y="294" width="16" height="18" rx="5" fill="#c9a24b"/>';
  g+='<g id="bathFx"></g></svg>';
  const word={clean:'quite clean',grubby:'a bit grubby',dirty:'rather dirty'}[band],h={carry:()=>finishBath()};
  BATH_TOOLS.slice(0,5).forEach(t=>{h[t[0]]=()=>bathTap(t[0]);});
  openModal('<h2>Bath time for '+esc(s.name)+'</h2><p>'+esc(s.name)+' is '+word+' today. Tap the tools in any order.</p><div id="bathStage">'+g+'</div><p class="walkcap" id="bathHint"></p><div class="bathtools">'+BATH_TOOLS.map(t=>'<button class="btn" data-do="'+t[0]+'"><i>'+t[1]+'</i>'+t[2]+'</button>').join('')+'</div>',h,{lock:true});
  drawBath();SFX.chirp();
}
function bathTap(id){
  const b=bath;if(!b)return;b.taps++;
  if(id==='water'){b.wet=true;b.wrapped=false;b.fluffy=false;b.soap=b.shampoo=false;b.done.water=1;SFX.pourWater();}
  else if(id==='soap'||id==='shampoo'){if(b.wet)b.done[id]=1;b[id]=true;SFX.pop();}
  else if(id==='dry'){b.wet=false;b.wrapped=false;b.fluffy=true;b.soap=b.shampoo=false;SFX.whoosh();}
  else if(id==='towel'){b.wrapped=true;SFX.swish();}
  bathFx(id);drawBath();
  if(b.taps%3===0){bathFx('heart');SFX.purr(1400);}
}
/* The cat in the tub, drawn from the bath state: wet and flat, bubbly, fluffy or wrapped. */
function drawBath(){
  const b=bath,C=document.getElementById('bathCat');if(!b||!C)return;
  const s=subView(),f=FURS[s.fur]||FURS.grey,nx=bathNext(b);
  let h='';
  if(b.fluffy&&!b.wet){for(let i=0;i<18;i++){const a=i/18*Math.PI*2;h+='<circle cx="'+(Math.cos(a)*52).toFixed(1)+'" cy="'+(Math.sin(a)*42).toFixed(1)+'" r="10" fill="'+f.base+'"/>';}
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;h+='<circle cx="'+(-34+Math.cos(a)*31).toFixed(1)+'" cy="'+(-44+Math.sin(a)*31).toFixed(1)+'" r="8" fill="'+f.base+'"/>';}}
  h+='<g'+(b.wet?' transform="translate(0 5) scale(.93 .9)"':'')+'>'+meSVG('happy')+'</g>';
  if(b.wet)[[-56,-60],[-14,-70],[10,-20],[34,-6],[-20,10],[24,20],[-46,-22]].forEach(p=>{h+='<path d="M'+p[0]+' '+(p[1]-6)+' q 5 7 0 10 q -5 -3 0 -10 Z" fill="#7fb8e0" opacity=".85"/>';});
  const bub=(col,pts)=>pts.forEach(p=>{h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" fill="'+col+'" stroke="#fff" stroke-width="1.5" opacity=".92"/>';});
  if(b.soap)bub('#f4fbff',[[-70,-58,9],[-66,-40,8],[4,-60,10],[6,-34,10],[20,-36,8],[34,-26,9]]);
  if(b.shampoo)bub('#f7c6dc',[[-74,-48,7],[0,-48,8],[8,-70,7],[14,-28,9],[40,-18,7],[26,-42,7]]);
  if(b.wrapped)h+='<path d="M-64 -8 Q -34 -20 -6 -12 Q 28 -52 60 -18 L 62 44 L -64 44 Z" fill="#9fd3c7" stroke="#7fb8aa" stroke-width="3"/><path d="M-60 18 H58 M-60 28 H58" stroke="#fff" stroke-width="3" opacity=".7"/>';
  C.innerHTML=h;C.setAttribute('transform','translate(300 210) scale('+b.sc.toFixed(3)+')');
  $('#modalBox').querySelectorAll('.bathtools [data-do]').forEach(el=>el.classList.toggle('suggest',el.getAttribute('data-do')===nx));
  const hint=$('#bathHint');if(hint)hint.textContent=bathHint(nx,s.name);
}
/* A short effect for each tool: falling drops, rising bubbles, warm air, a sparkle or a heart. */
function bathFx(id){
  const fx=document.getElementById('bathFx');if(!fx||!bath)return;
  const sc=bath.sc,hx=300-34*sc,hy=210-44*sc;let h='';
  if(id==='water'){h+='<path d="M'+(hx-30)+' 40 h60 l-8 16 h-44 Z" fill="#9fb8c4"/>';for(let i=0;i<9;i++)h+='<ellipse class="bfall" style="animation-delay:'+(i%3)*.15+'s" cx="'+(hx-24+i*6)+'" cy="'+(64+(i%2)*8)+'" rx="2.5" ry="5" fill="#5fa3d6"/>';}
  else if(id==='soap'||id==='shampoo'){const col=id==='soap'?'#f4fbff':'#f7c6dc';for(let i=0;i<7;i++)h+='<circle class="brise" style="animation-delay:'+(i*.1).toFixed(1)+'s" cx="'+(hx-30+i*14)+'" cy="'+(hy-20+(i%3)*10)+'" r="'+(5+i%3*2)+'" fill="'+col+'" stroke="#fff" stroke-width="1.5"/>';}
  else if(id==='dry'){h+='<g transform="translate(470 150)"><rect x="-10" y="-14" width="56" height="28" rx="12" fill="#ec8f9f"/><rect x="-26" y="-9" width="20" height="18" rx="4" fill="#d9748a"/><rect x="24" y="10" width="14" height="36" rx="5" fill="#ec8f9f"/></g>';for(let i=0;i<4;i++)h+='<path class="bwind" style="animation-delay:'+(i*.12).toFixed(2)+'s" d="M430 '+(136+i*9)+' q -14 -5 -28 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>';}
  else if(id==='towel')h+='<text class="fx spark" x="'+(hx+70)+'" y="'+(hy-10)+'">✦</text><text class="fx spark" x="'+(hx-40)+'" y="'+(hy-30)+'">✦</text>';
  else if(id==='heart')h+='<text class="fx heart" x="'+(hx+10)+'" y="'+(hy-40)+'">♥</text>';
  const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=h;fx.appendChild(el);setTimeout(()=>el.remove(),1600);
}
function finishBath(){
  const b=bath;if(!b)return;bath=null;
  const s=subView(),n=s.name,good=BATH_PLANS[b.band].every(x=>bathDone(b,x));
  const clean=(b.done.water?10:0)+(b.done.soap?15:0)+(b.done.shampoo?15:0),coins=good?{dirty:10,grubby:6,clean:2}[b.band]:0;
  s.stats.clean=clamp(s.stats.clean+clean);s.stats.bond=clamp(s.stats.bond+3);s.dayBond++;s.money+=coins;s.ap=Math.max(0,s.ap-1);
  const text=good?rnd([n+' had a lovely warm bath and came out fluffy, dry and smelling of flowers.',n+' purred all through the bath, then sat in the towel like a little iced bun.'])
    :!b.done.water?n+' sat in the empty tub looking puzzled, then hopped out for a cuddle instead.'
    :b.wet?n+' was carried back still damp'+(b.soap||b.shampoo?' and bubbly':'')+', and gave a big happy shake all over the rug.'
    :n+' had a quick splash and a rub, and went off to finish the job with a few good licks.';
  log(text,'good');SFX.sparkle();
  openModal('<h2>Bath time</h2><p>'+esc(text)+'</p><p>Clean +'+clean+', trust +3, coins +'+coins+'.</p><div class="row"><button class="btn primary" data-do="close">Back to the room</button></div>');
  render();save();
}
