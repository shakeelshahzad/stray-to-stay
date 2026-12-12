'use strict';
/* The walk, bedtime, toys, kitchen, ball on a string, neighbours, ambient sounds, full screen. */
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
  if(kind==='dog'){const dc=rnd(['#8a6353','#2e2e3a','#d9a757','#e9dcc4']);s+='<g transform="translate(34 0)"><ellipse cx="0" cy="-10" rx="16" ry="8" fill="'+dc+'"/><circle cx="14" cy="-16" r="7" fill="'+dc+'"/><path d="M-10 -4 v4 M-2 -4 v4 M4 -4 v4 M10 -4 v4" stroke="'+dc+'" stroke-width="3"/><path d="M-16 -12 l -8 -8" stroke="'+dc+'" stroke-width="3" stroke-linecap="round"/></g><path d="M16 -52 Q 26 -30 36 -18" stroke="#444" stroke-width="1.5" fill="none"/>';}
  return s;
}
let walk=null;
function openWalk(){
  const s=state,st=stageOf(s);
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
  g+='<g id="wPerson" transform="translate(250 318)">'+personSVG('adult')+(st==='baby'?'<g transform="translate(-10 -74) scale(.28)">'+dogSVG(s.fur,'happy',{look:s.look})+'</g>':'<path id="wLeash" d="M-16 -52 Q -40 -40 -70 -28" stroke="#d9534f" stroke-width="2" fill="none"/>')+'</g>';
  if(st!=='baby')g+='<g id="wDog" transform="translate(180 '+(318-40*sc)+') scale('+(-sc)+' '+sc+')">'+dogSVG(s.fur,'happy',{pose:'walk',leg:0,look:s.look})+'</g>';
  g+='<g id="wFront"></g>';
  const dark=1-wx.light;if(dark>0)g+='<rect width="600" height="340" fill="#0a0c20" opacity="'+(dark*.8).toFixed(2)+'"/>';
  if(wx.fog)g+='<rect width="600" height="340" fill="url(#wfog)"/>';
  if(wx.rain){g+='<g class="rainfall" stroke="#cfe3f5" stroke-width="1.2" opacity=".55">';for(let i=0;i<70;i++){const x=rr(0,600),y=rr(0,510);g+='<path d="M'+x+' '+y+' l -3 14"/>';}g+='</g>';}
  if(wx.snow){g+='<g class="snowfall" fill="#fff" opacity=".9">';for(let i=0;i<60;i++)g+='<circle cx="'+rr(0,600)+'" cy="'+rr(0,510)+'" r="'+rr(1.5,3.5)+'"/>';g+='</g>';}
  g+='</svg>';
  openModal('<h2>A walk to '+pl.name+'</h2><div id="walkStage">'+g+'</div><p class="walkcap" id="walkCap">'+esc(s.name)+(st==='baby'?' rides in your jacket, peeking out at '+wx.label+'.':' trots ahead on the lead, nose down, through '+wx.label+'.')+'</p><div class="row"><button class="btn" data-do="early">Head home early</button></div>',{early:()=>finishWalk()});
  walk={t0:performance.now(),dur:6500+Math.random()*3500,last:performance.now(),scroll:0,W:W,place:pKey,weather:wKey,pl:pl,wx:wx,vehicles:[],people:[],nextV:rr(.3,1.2),nextP:rr(.2,1.2),phase:0,dogX:180,sniff:0,nextSniff:rr(1.5,3),sc:sc,st:st,whoosh:0};
  SFX.patter();if(pKey==='park'||pKey==='forest')setTimeout(()=>SFX.woof(),800);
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
  if(w.sniff>0){w.sniff-=dt;w.dogX=Math.max(120,w.dogX-V*.6*dt);}else w.dogX=Math.min(180,w.dogX+V*.5*dt);
  const C=document.getElementById('wDog');
  if(C){const sc=w.sc,moving=w.sniff<=0||w.dogX>121;const leg=moving?Math.floor(w.phase*1.3)%4:0;if(leg!==w.leg){w.leg=leg;C.innerHTML=dogSVG(state.fur,'happy',{pose:'walk',leg:leg,look:state.look});}
    const bob=moving?Math.abs(Math.sin(w.phase*1.3))*2:0;C.setAttribute('transform','translate('+w.dogX.toFixed(1)+' '+(318-40*sc-bob+(w.sniff>0?3:0)).toFixed(1)+') scale('+(-sc)+' '+sc+')');
    const L=document.getElementById('wLeash');if(L)L.setAttribute('d','M-16 -52 Q '+((w.dogX-250)/2).toFixed(0)+' -30 '+(w.dogX-250+30*sc).toFixed(0)+' '+(-30*sc).toFixed(0));}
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
  const s=state,st=stageOf(s),n=s.name,wx=w.wx,pl=w.pl;
  let fun=25,clean=0,note='';
  if(w.weather==='rain'){fun=15;clean=-8;note=' Muddy paws all over the hall floor.';}
  if(w.weather==='snow'){fun=22;clean=-5;note=' She bit at the snowflakes and sneezed.';}
  if(w.weather==='fog')note=' She stayed very close in the fog.';
  if(w.weather==='night')note=' Her eyes shone in the lamplight.';
  const bits={city:[n+' barked once at every bus, then sat in a shop doorway like she owned it.',n+' watched the pigeons on the high street with professional interest and lunged at none of them. Progress.'],
    park:[n+' chased a leaf for a full minute and lost.',n+' met a spaniel in the park. They sniffed each other thoroughly. It was fine.'],
    seaside:[n+' tasted the sea air and sneezed twice.',n+' found a crab on the seafront. The crab found her first.'],
    forest:[n+' nosed something invisible between the pines.',n+' stood on a stump and surveyed the whole forest, tail going.'],
    suburb:[n+' said hello to every dog behind every gate on your street.',n+' was petted by a neighbour\'s kid and leaned into it until they both fell over.'],
    market:[n+' was offered a bit of sausage by the stallholder and accepted graciously.',n+' hid behind your legs from the market crowd, then forgot she was hiding.'],
    river:[n+' watched the ducks with every muscle trembling.',n+' trotted the whole riverside with her tail straight up.'],
    country:[n+' met a cow. Neither of them moved for a long time.',n+' sniffed a haybale and came back with straw on her nose.']};
  const text=(st==='baby'?n+' rode in your jacket through '+pl.name+' in '+wx.label+', peeking out at everything.':rnd(bits[w.place])+' That was '+pl.name+' in '+wx.label+'.')+note;
  s.stats.fun=clamp(s.stats.fun+fun);s.stats.bond=clamp(s.stats.bond+5);if(clean)s.stats.clean=clamp(s.stats.clean+clean);s.dayBond++;s.ap=Math.max(0,s.ap-1);
  log(text,'good');SFX.yip();
  openModal('<h2>Home again</h2><p>'+esc(text)+'</p><p>Fun +'+fun+', trust +5'+(clean?', clean '+clean:'')+'.</p><div class="row"><button class="btn primary" data-do="close">Back inside</button></div>');
  render();save();
}

/* ---------- bedtime: tap the bed, she goes to sleep, the day ends on its own ---------- */
function veil(on){const v=$('#veil');if(v)v.classList.toggle('on',!!on);}
function goToBed(){
  const s=state;if(s.phase!=='home'||bedtime)return;closeDogMenu();
  if(reducedMotion){endDay();return;}
  bedtime=true;SFX.yip();
  enqueue([walkTo(DOGSPOT.bed,1.3),{t:'wait',ms:900,pose:'sleep',on:()=>SFX.sigh()},{t:'fn',fn:()=>{veil(true);setTimeout(()=>SFX.snore(),600);}},{t:'wait',ms:2400,pose:'sleep'},{t:'fn',fn:()=>{bedtime=false;endDay();setTimeout(()=>veil(false),500);}}],{interrupt:true});
}

/* ---------- toys ---------- */
function playToy(k){
  const s=state,T=TOYS[k];if(!T||s.phase!=='home'||bedtime)return;
  if(!s.toys[k]){toast('Buy the '+T.name.toLowerCase()+' at the corner shop first.');return;}
  if(s.ap<1){toast('No energy left today. Tap her bed to end the day.');return;}
  s.ap-=1;s.stats.fun=clamp(s.stats.fun+T.fun);s.stats.bond=clamp(s.stats.bond+T.bond);s.dayBond++;
  if(k==='puzzle')s.stats.food=clamp(s.stats.food+4);
  log(T.log(s.name));missionEvent('toy');render();save();
  if(!reducedMotion)enqueue(toySteps(k),{interrupt:true});
}

/* ---------- the kitchen ---------- */
function openKitchen(){
  const s=state,k=s.kitchen,baby=stageOf(s)==='baby',hh=s.household.length;
  const can=(baby?k.milk>0:k.food>0)&&s.ap>=1;
  let html='<h2>The kitchen</h2><p>Everything for '+esc(s.name)+' lives in the cupboard by the counter. Buying in bulk at the corner shop is cheaper per meal.</p>';
  html+='<div class="item"><div>Dog food<small>'+k.food+' of '+KITCHEN_CAP+' meals stored. For dogs 2 months and up.'+(hh?' The '+hh+' other dog'+(hh>1?'s eat':' eats')+' from it every night too.':'')+'</small></div><span class="price">'+k.food+'</span></div>';
  html+='<div class="item"><div>Puppy milk<small>'+k.milk+' of '+MILK_CAP+' bottles. For babies under 2 months.</small></div><span class="price">'+k.milk+'</span></div>';
  html+='<div class="item"><div>Treats<small>In the jar on the counter.</small></div><span class="price">'+s.inv.treats+'</span></div>';
  html+='<div class="row"><button class="btn primary" data-do="feed"'+(can?'':' disabled')+'>'+(baby?'Warm a bottle':'Fill her bowl')+' (1 energy)</button><button class="btn" data-do="shop">Go to the shop</button><button class="btn" data-do="close">Close</button></div>';
  openModal(html,{feed:()=>{closeModal();act('feed');},shop:()=>{closeModal();openShop();}});
}

/* ---------- ball on a string ---------- */
function catchChance(s){const st=stageOf(s);return clamp(.16+s.stats.bond*.0045+Math.min(40,s.stringXP||0)*.009+(st==='baby'?-.06:(st==='young'||st==='adult')?.05:0),.1,.88);}
function openString(){
  const s=state,st=stageOf(s);
  const g='<svg viewBox="0 0 600 340" id="strSvg" role="img" aria-label="Ball on a string"><rect width="600" height="340" fill="#2c2949"/><path d="M0 250 H600 V340 H0 Z" fill="#3b303e"/><path d="M0 250 H600" stroke="#4f4052" stroke-width="6"/><ellipse cx="300" cy="300" rx="250" ry="30" fill="#5a3a4d"/>'
    +'<g id="strDog"></g><line id="strLine" stroke="#f1e9d8" stroke-width="1.6"/><g id="strBall"><circle r="13" fill="#ec8f9f"/><path d="M-9 -6 q 9 6 18 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></g>'
    +'<g id="strHand"><rect x="-4" y="-46" width="8" height="48" rx="4" fill="#8a6353"/><circle cy="-50" r="7" fill="#e6b89c"/></g><text id="strMsg" x="300" y="60" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="28" fill="#f3b354" opacity="0"></text></svg>';
  openModal('<h2>Ball on a string</h2><p>Move your mouse or finger over the room to swing the ball. Dangle it near '+esc(s.name)+'\'s nose. She lunges, and sometimes she gets it. 20 seconds.</p><div id="strStage">'+g+'</div><div class="score"><span id="sScore">0 catches</span><span id="sChance">Catch chance '+Math.round(catchChance(s)*100)+'%</span><span id="sTime">20.0 s</span></div><div class="row"><button class="btn" data-do="quit">Stop early</button></div>',{quit:()=>finishString(true)});
  strg={left:20000,last:performance.now(),ax:430,ay:90,bx:430,by:205,px:430,py:205,L:118,dogX:150,dir:-1,leg:0,hop:0,rot:0,pose:'sit',lunge:null,hold:0,cool:1.2,catches:0,tries:0,sc:STAGES[st].scale*.9,rk:'',msgT:0};
  const svg=$('#strSvg');
  const mv=e=>{if(!strg)return;const p=svgPt(svg,e.clientX,e.clientY);strg.ax=clamp(p.x,20,580);strg.ay=clamp(p.y,30,230);};
  svg.addEventListener('pointermove',mv);svg.addEventListener('pointerdown',e=>{mv(e);try{svg.setPointerCapture(e.pointerId);}catch(_){}});
  requestAnimationFrame(strTick);
}
function strMouth(){const g=strg,m=g.pose==='walk'?[-54,-14]:[-36,-20];return [g.dogX+m[0]*g.sc*g.dir,300-40*g.sc-g.hop+m[1]*g.sc];}
function strMsg(t){const el=$('#strMsg');if(el)el.textContent=t;if(strg)strg.msgT=1.3;}
function strTick(now){
  const g=strg;if(!g)return;
  const dt=Math.min(.033,(now-g.last)/1000);g.last=now;g.left-=dt*1000;
  const s=state;
  /* the ball swings on its thread: simple verlet physics with a fixed-length string */
  if(g.hold>0){g.hold-=dt;const m=strMouth();g.bx=g.px=m[0];g.by=g.py=m[1]+6;g.rot=14*Math.sin(now/45);if(g.hold<=0){g.rot=0;g.by-=24;g.py=g.by+10;SFX.pop();}}
  else{
    const vx=(g.bx-g.px)*.985,vy=(g.by-g.py)*.985;g.px=g.bx;g.py=g.by;g.bx+=vx;g.by+=vy+900*dt*dt;
    const dx=g.bx-g.ax,dy=g.by-g.ay,dd=Math.hypot(dx,dy);if(dd>g.L){g.bx=g.ax+dx/dd*g.L;g.by=g.ay+dy/dd*g.L;}
    if(g.by>292){const v=g.by-g.py;g.by=292;g.py=292+v*.4;}
  }
  /* the dog follows the ball and lunges when it is in reach */
  if(g.lunge){const L=g.lunge;L.t+=dt;const p=Math.min(1,L.t/L.dur);g.dogX=L.x0+(L.tx-L.x0)*p;g.hop=4*L.h*p*(1-p);g.pose='sit';
    if(!L.decided&&p>=.5){L.decided=true;const mm=strMouth();const near=Math.hypot(g.bx-mm[0],g.by-mm[1])<50*Math.max(.7,g.sc)+16;g.tries++;
      if(near&&Math.random()<catchChance(s)){g.catches++;g.hold=1.2;SFX.squeak();setTimeout(()=>SFX.woof(0,1),250);strMsg('Got it!');$('#sScore').textContent=g.catches+(g.catches===1?' catch':' catches');}
      else{SFX.pop();strMsg(near?'So close!':'Missed!');}}
    if(p>=1){g.lunge=null;g.hop=0;g.cool=.8;SFX.land();}}
  else{
    g.cool-=dt;
    const m=strMouth(),want=g.bx+(g.bx>g.dogX?-60:60)*g.sc,dx=want-g.dogX;
    if(Math.abs(dx)>6&&g.hold<=0){const sp=160*g.sc+60;g.dogX+=Math.sign(dx)*Math.min(Math.abs(dx),sp*dt);g.leg+=dt*10;g.pose='walk';g.hop=Math.abs(Math.sin(g.leg*Math.PI/2))*2;}
    else{g.pose='sit';g.hop=0;}
    if(g.hold<=0&&Math.abs(g.bx-g.dogX)>10)g.dir=g.bx<g.dogX?1:-1;
    const reach=Math.abs(g.bx-m[0])<80&&g.by>m[1]-110&&g.by<m[1]+40;
    if(g.cool<=0&&g.hold<=0&&reach){g.lunge={t:0,dur:.5,x0:g.dogX,tx:g.dogX+(g.bx-m[0])*.8,h:clamp(m[1]-g.by+20,15,110),decided:false};SFX.boing();}
  }
  g.dogX=clamp(g.dogX,50,550);
  const D=$('#strDog');
  if(D){const leg=Math.floor(g.leg)%4,rk=g.pose+'|'+leg+'|'+(g.hold>0);if(rk!==g.rk){g.rk=rk;D.innerHTML=dogSVG(s.fur,g.hold>0?'happy':'ok',{pose:g.pose,leg:leg,look:s.look});}
    D.setAttribute('transform','translate('+g.dogX.toFixed(1)+' '+(300-40*g.sc-g.hop).toFixed(1)+') rotate('+g.rot.toFixed(1)+') scale('+(g.sc*g.dir).toFixed(3)+' '+g.sc.toFixed(3)+')');}
  const ln=$('#strLine');if(ln){ln.setAttribute('x1',g.ax.toFixed(1));ln.setAttribute('y1',g.ay.toFixed(1));ln.setAttribute('x2',g.bx.toFixed(1));ln.setAttribute('y2',g.by.toFixed(1));}
  const B=$('#strBall');if(B)B.setAttribute('transform','translate('+g.bx.toFixed(1)+' '+g.by.toFixed(1)+')');
  const H=$('#strHand');if(H)H.setAttribute('transform','translate('+g.ax.toFixed(1)+' '+g.ay.toFixed(1)+')');
  g.msgT-=dt;const M=$('#strMsg');if(M)M.setAttribute('opacity',clamp(g.msgT,0,1).toFixed(2));
  const T=$('#sTime');if(T)T.textContent=Math.max(0,g.left/1000).toFixed(1)+' s';
  if(g.left<=0)finishString(false);else requestAnimationFrame(strTick);
}
function finishString(early){
  const g=strg;if(!g)return;strg=null;
  const s=state;s.stringXP=(s.stringXP||0)+g.tries;if(g.catches>=3)setTimeout(()=>missionEvent('string3'),0);
  const gain=early?Math.min(10,g.catches*3):clamp(10+g.catches*6+Math.min(6,g.tries),0,45);
  s.stats.fun=clamp(s.stats.fun+gain);s.stats.bond=clamp(s.stats.bond+(early?1:3));s.dayBond++;s.ap=Math.max(0,s.ap-1);
  log(g.catches>=4?s.name+' caught the ball on the string '+g.catches+' times and paraded each one round the room.':g.catches>0?s.name+' lunged '+g.tries+' times and caught the ball '+g.catches+(g.catches===1?' time':' times')+'. She is getting quicker.':g.tries>0?s.name+' lunged '+g.tries+' times and caught nothing but air. Next time.':s.name+' watched the ball swing and did not see the point.');
  openModal('<h2>'+(g.catches>=4?'Champion grabber':g.catches>0?'Good game':'Not this time')+'</h2><p>'+g.catches+(g.catches===1?' catch':' catches')+' from '+g.tries+(g.tries===1?' lunge':' lunges')+'. Fun +'+gain+'.</p><p>Every try teaches her, and trust helps too. Her catch chance is now <b>'+Math.round(catchChance(s)*100)+'%</b>.</p><div class="row"><button class="btn primary" data-do="close">Back to the room</button></div>');
  render();save();
}

/* ---------- the neighbours and their dogs ---------- */
function openVisit(){
  const s=state;
  let html='<h2>Next door</h2><p>Three neighbours have dogs, and all of them have said "bring her round any time".</p>';
  NEIGHBOURS.forEach(nb=>{const f=s.neighbours[nb.id]||0,h=Math.min(5,Math.floor(f/20));
    html+='<div class="nb"><svg viewBox="-90 -110 180 160">'+dogSVG(nb.fur,'happy')+'</svg><div><b>'+nb.dog+'</b>'+sexTag(nb)+'<small style="display:block;color:var(--muted)">'+nb.who+'. '+nb.note+'.</small><span class="hearts" aria-label="Friendship '+h+' of 5">'+'♥'.repeat(h)+'<span style="opacity:.3">'+'♥'.repeat(5-h)+'</span></span></div><button class="btn primary" data-do="v_'+nb.id+'"'+(s.ap<1?' disabled':'')+'>Visit</button></div>';});
  html+='<div class="row"><button class="btn" data-do="close">Stay home</button></div>';
  const h={};NEIGHBOURS.forEach(nb=>{h['v_'+nb.id]=()=>playVisit(nb);});
  openModal(html,h);
}
function visitSVG(nb){
  let g='<svg viewBox="0 0 600 320" role="img" aria-label="'+esc(nb.short)+'\'s back garden"><defs><linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb7e6"/><stop offset="1" stop-color="#cfe6f5"/></linearGradient></defs>';
  g+='<rect width="600" height="320" fill="url(#vsky)"/><circle cx="530" cy="48" r="22" fill="#fff2b3"/>';
  g+=houseSVG(20,200,180,120,false);
  g+='<rect x="0" y="196" width="600" height="124" fill="#5f9a58"/>';
  for(let y=214;y<320;y+=26)g+='<rect x="0" y="'+y+'" width="600" height="12" fill="#6aa862" opacity=".5"/>';
  for(let x=220;x<600;x+=22)g+='<rect x="'+x+'" y="148" width="14" height="52" rx="3" fill="#e8dcc4"/>';
  g+='<rect x="214" y="160" width="386" height="6" fill="#d9cbb5"/><rect x="214" y="184" width="386" height="6" fill="#d9cbb5"/>';
  g+=treeSVG(470,200,130);
  [[240,206,'#ec8f9f'],[262,210,'#f3b354'],[286,205,'#fff'],[560,208,'#ec8f9f'],[584,204,'#f3b354']].forEach(f=>{g+='<circle cx="'+f[0]+'" cy="'+f[1]+'" r="5" fill="'+f[2]+'"/>';});
  g+='<g transform="translate(150 222) scale(.75)">'+personSVG('adult')+'</g><g transform="translate(560 222) scale(.75)">'+personSVG('adult')+'</g>';
  g+='<g id="vA"></g><g id="vB"></g><g id="vStick" style="display:none"><line id="vStickL" stroke="#8a6353" stroke-width="6" stroke-linecap="round"/></g><g id="vFx"></g></svg>';
  return g;
}
function playVisit(nb){
  const s=state,st=stageOf(s);
  openModal('<h2>Playing with '+nb.dog+'</h2><div id="visitStage">'+visitSVG(nb)+'</div><p class="walkcap" id="visitCap">'+esc(s.name)+' squeezes through the gate. '+nb.dog+' is already waiting.</p>',{});
  visit={nb:nb,t0:performance.now(),fight:chance(.5),scA:STAGES[st].scale*.62,scB:.62,rkA:'',rkB:'',cues:{}};
  requestAnimationFrame(visitTick);
}
/* Where each dog is at time t: arrive, sniff, chase in circles, jump, then a play-fight or a tug of war, then flop down. */
function vPose(t,who,fight){
  const gy=282,face=who?1:-1;
  if(t<1.6){const p=t/1.6;return {x:who?660-312*p:-60+312*p,y:gy,dir:face,pose:'walk',leg:t*10,hop:Math.abs(Math.sin(t*10*Math.PI/2))*2};}
  if(t<2.6)return {x:who?336:264,y:gy,dir:face,pose:'sit',hop:Math.max(0,Math.sin(t*12))*2};
  if(t<5){const r=t<3.2?36+114*(t-2.6)/.6:t>4.5?150-100*(t-4.5)/.5:150,th=(t-2.6)*2.8+(who?0:Math.PI);return {x:300+r*Math.cos(th),y:gy+22*Math.sin(th)*r/150,dir:Math.sin(th)>0?1:-1,pose:'walk',leg:t*14,hop:Math.abs(Math.sin(t*14*Math.PI/2))*4};}
  if(t<6.4){const ph=(t-5)-(who?.35:0);return {x:who?345:255,y:gy,dir:face,pose:'sit',hop:ph>0?60*Math.abs(Math.sin(ph*Math.PI/.7)):0};}
  if(t<8.4){
    if(fight){
      if(t<7){const p=(t-6.4)/.6;return {x:who?330:270,y:gy,dir:face,pose:'sit',rot:(who?25:-25)*Math.sin(p*Math.PI),hop:18*Math.sin(p*Math.PI)};}
      if(t<7.8){const p=(t-7)/.8;return {x:who?330-40*p:270+40*p,y:gy,dir:face,pose:'sit',rot:(who?360:-360)*p,hop:14*Math.sin(p*Math.PI)};}
      return {x:who?290:310,y:gy,dir:-face,pose:'sit',rot:9*Math.sin((t-7.8)*40),hop:0};
    }
    const sh=10*Math.sin((t-6.4)*6);return {x:(who?338:262)+sh,y:gy,dir:face,pose:'sit',rot:(who?1:-1)*4*Math.sin((t-6.4)*6),hop:0};
  }
  return {x:fight?(who?288:312):(who?330:270),y:gy+4,dir:fight?-face:face,pose:'lie',mood:t>9.6?'sleep':'happy',hop:0};
}
function vMouth(p,sc){const m=p.pose==='walk'?[-54,-14]:[-36,-20];return [p.x+m[0]*sc*p.dir,p.y-40*sc-(p.hop||0)+m[1]*sc];}
function drawV(id,p,fur,sc,v,k,look){
  const el=document.getElementById(id);if(!el)return;
  const leg=Math.floor(p.leg||0)%4,mood=p.mood||'happy',rk=p.pose+'|'+leg+'|'+mood;
  if(v[k]!==rk){v[k]=rk;el.innerHTML=dogSVG(fur,mood,{pose:p.pose,leg:leg,look:look});}
  el.setAttribute('transform','translate('+p.x.toFixed(1)+' '+(p.y-40*sc-(p.hop||0)).toFixed(1)+') rotate('+(p.rot||0).toFixed(1)+') scale('+(sc*p.dir).toFixed(3)+' '+sc.toFixed(3)+')');
}
function vCap(t){const el=$('#visitCap');if(el)el.textContent=t;}
const VCUES=[
  [0.2,v=>SFX.patter()],
  [1.7,v=>{SFX.woof(0,1);setTimeout(()=>SFX.woof(v.nb.bark,1),260);vCap(state.name+' and '+v.nb.dog+' sniff each other thoroughly. Tails start going.');}],
  [2.7,v=>{SFX.yip();vCap('Then they are off, round and round the garden.');}],
  [5.0,v=>{vCap('Jumping now, for no reason at all.');SFX.boing();}],
  [5.7,v=>SFX.boing()],
  [6.4,v=>{vCap(v.fight?'A play-fight: lots of noise, big soft teeth, nobody hurt.':'A stick turns up. Tug of war, obviously.');SFX.growlPlay();}],
  [7.0,v=>{if(v.fight){SFX.tumble();spawnDust(300,286,'vFx');}}],
  [7.35,v=>{if(v.fight)spawnDust(300,290,'vFx');else SFX.growlPlay();}],
  [7.7,v=>{if(v.fight){spawnDust(300,286,'vFx');SFX.tumble();}}],
  [8.0,v=>{if(v.fight){SFX.yip();vCap('They shake it off and wag. Best friends.');}}],
  [8.4,v=>{vCap('They flop down in the grass side by side, panting.');SFX.pant(1800);spawnFx('heart',300,236,4,'vFx');}]
];
function visitTick(now){
  const v=visit;if(!v)return;
  const t=(now-v.t0)/1000;
  const A=vPose(t,0,v.fight),B=vPose(t,1,v.fight);
  drawV('vA',A,state.fur,v.scA,v,'rkA',state.look);drawV('vB',B,v.nb.fur,v.scB,v,'rkB');
  const stick=$('#vStick');
  if(stick){const on=!v.fight&&t>=6.4&&t<8.4;stick.style.display=on?'':'none';if(on){const ma=vMouth(A,v.scA),mb=vMouth(B,v.scB),l=$('#vStickL');l.setAttribute('x1',ma[0].toFixed(1));l.setAttribute('y1',ma[1].toFixed(1));l.setAttribute('x2',mb[0].toFixed(1));l.setAttribute('y2',mb[1].toFixed(1));}}
  VCUES.forEach((c,i)=>{if(t>=c[0]&&!v.cues[i]){v.cues[i]=1;c[1](v);}});
  if(t>=10.6)finishVisit();else requestAnimationFrame(visitTick);
}
function finishVisit(){
  const v=visit;if(!v)return;visit=null;
  const s=state,nb=v.nb,n=s.name;
  const before=s.neighbours[nb.id]||0;s.neighbours[nb.id]=before+10;s.friendship+=2;
  s.stats.fun=clamp(s.stats.fun+25);s.stats.bond=clamp(s.stats.bond+4);s.stats.clean=clamp(s.stats.clean-6);s.dayBond++;s.ap=Math.max(0,s.ap-1);
  let text=v.fight?n+' and '+nb.dog+' chased, jumped and wrestled in the grass. They rolled over twice and came up grinning. Nobody was hurt, just very grassy.':n+' and '+nb.dog+' chased, jumped, and played tug with a stick until both of them flopped down panting.';
  if(before<30&&before+10>=30){const left=TOY_KEYS.filter(t=>!s.toys[t]);if(left.length){const t=rnd(left);s.toys[t]=true;text+=' '+nb.short+' gives you a '+TOYS[t].name.toLowerCase()+' that '+nb.dog+' never plays with.';}else{s.inv.treats+=5;text+=' '+nb.short+' sends you home with a bag of treats.';}}
  if(before<60&&before+10>=60){s.kitchen.food=Math.min(KITCHEN_CAP,s.kitchen.food+10);text+=' '+nb.short+' insists you take a sack of dog food, 10 meals. "For your girl."';}
  log(text,'good');SFX.yip();
  openModal('<h2>Home again</h2><p>'+esc(text)+'</p><p>Fun +25, trust +4, clean -6. Friendship with '+esc(nb.short)+' and '+esc(nb.dog)+' +10.</p><div class="row"><button class="btn primary" data-do="close">Back inside</button></div>');
  render();save();
}

/* ---------- bath: water, soap, shampoo, dryer and towel in a little tub ---------- */
let bath=null;
const BATH_TOOLS=[['water','🚿','Water'],['soap','🧼','Soap'],['shampoo','🧴','Shampoo'],['dry','💨','Dryer'],['towel','🧣','Towel'],['carry','🏠','Carry back']];
const BATH_PLANS={clean:['water','dry','towel'],grubby:['water','soap','dry','towel'],dirty:['water','soap','shampoo','dry','towel']};
function bathDone(b,step){return step==='dry'?!b.wet&&!!b.done.water:step==='towel'?b.wrapped:!!b.done[step];}
function bathNext(b){return BATH_PLANS[b.band].find(x=>!bathDone(b,x))||'carry';}
function bathHint(id,n){return {water:'Start with Water: a warm rinse for '+n+'.',soap:'Now a little Soap on her wet coat.',shampoo:'Some Shampoo next, for a really fresh coat.',dry:'All washed! The Dryer makes '+n+' warm and fluffy.',towel:'Wrap '+n+' up snug in the Towel.',carry:'All done! Carry '+n+' back to the room.'}[id];}
/* a happy little sound: a squeak from a puppy, a yip from a grown dog */
function bathHappy(){const st=stageOf(state);if(st==='baby'||st==='kitten')SFX.puppySqueak();else SFX.yip();}
function openBath(){
  const s=state,c0=s.stats.clean,band=c0>=70?'clean':c0>=40?'grubby':'dirty';
  bath={band:band,wet:false,wrapped:false,fluffy:false,soap:false,shampoo:false,done:{},taps:0,sc:.6+.5*STAGES[stageOf(s)].scale};
  let g='<svg viewBox="0 0 600 340" role="img" aria-label="'+esc(s.name)+' sitting in a little tub">';
  g+='<rect width="600" height="340" fill="#cfe6ee"/>';
  for(let x=0;x<=600;x+=40)g+='<path d="M'+x+' 0 V262" stroke="#b7d4df" stroke-width="2"/>';
  for(let y=0;y<=262;y+=40)g+='<path d="M0 '+y+' H600" stroke="#b7d4df" stroke-width="2"/>';
  g+='<rect x="430" y="50" width="110" height="80" rx="40" fill="#eef7fa" stroke="#9fb8c4" stroke-width="4"/><rect x="70" y="120" width="90" height="8" rx="4" fill="#a87b5a"/><rect x="82" y="96" width="16" height="24" rx="5" fill="#ec8f9f"/><rect x="106" y="90" width="14" height="30" rx="5" fill="#8fc0ea"/><circle cx="138" cy="110" r="10" fill="#f3d36b"/>';
  g+='<rect x="0" y="262" width="600" height="78" fill="#e9dccb"/><path d="M0 262 H600" stroke="#cdbba6" stroke-width="4"/>';
  g+='<ellipse cx="300" cy="222" rx="150" ry="20" fill="#9fc7d8"/>';
  g+='<g id="bathDog"></g>';
  g+='<path d="M150 222 H450 Q446 292 380 296 H220 Q154 292 150 222 Z" fill="#fbfbfd" stroke="#d5dde3" stroke-width="3"/><path d="M146 222 H454" stroke="#e5ebef" stroke-width="10" stroke-linecap="round"/><rect x="214" y="294" width="16" height="18" rx="5" fill="#c9a24b"/><rect x="370" y="294" width="16" height="18" rx="5" fill="#c9a24b"/>';
  g+='<g id="bathFx"></g></svg>';
  const word={clean:'quite clean',grubby:'a bit grubby',dirty:'rather dirty'}[band],h={carry:()=>finishBath()};
  BATH_TOOLS.slice(0,5).forEach(t=>{h[t[0]]=()=>bathTap(t[0]);});
  openModal('<h2>Bath time for '+esc(s.name)+'</h2><p>'+esc(s.name)+' is '+word+' today. Tap the tools in any order.</p><div id="bathStage">'+g+'</div><p class="walkcap" id="bathHint"></p><div class="bathtools">'+BATH_TOOLS.map(t=>'<button class="btn" data-do="'+t[0]+'"><i>'+t[1]+'</i>'+t[2]+'</button>').join('')+'</div>',h);
  drawBath();bathHappy();
}
function bathTap(id){
  const b=bath;if(!b)return;b.taps++;
  if(id==='water'){b.wet=true;b.wrapped=false;b.fluffy=false;b.soap=b.shampoo=false;b.done.water=1;SFX.pourWater();}
  else if(id==='soap'||id==='shampoo'){if(b.wet)b.done[id]=1;b[id]=true;SFX.pop();}
  else if(id==='dry'){b.wet=false;b.wrapped=false;b.fluffy=true;b.soap=b.shampoo=false;SFX.whoosh();}
  else if(id==='towel'){b.wrapped=true;SFX.swish();}
  bathFx(id);drawBath();
  if(b.taps%3===0){bathFx('heart');bathHappy();}
}
/* The dog in the tub, drawn from the bath state: wet and flat, bubbly, fluffy or wrapped. */
function drawBath(){
  const b=bath,C=document.getElementById('bathDog');if(!b||!C)return;
  const s=state,f=FURS[s.fur]||FURS.golden,nx=bathNext(b);
  let h='';
  if(b.fluffy&&!b.wet){for(let i=0;i<18;i++){const a=i/18*Math.PI*2;h+='<circle cx="'+(Math.cos(a)*52).toFixed(1)+'" cy="'+(Math.sin(a)*42).toFixed(1)+'" r="10" fill="'+f.base+'"/>';}
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;h+='<circle cx="'+(-34+Math.cos(a)*31).toFixed(1)+'" cy="'+(-44+Math.sin(a)*31).toFixed(1)+'" r="8" fill="'+f.base+'"/>';}}
  h+='<g'+(b.wet?' transform="translate(0 5) scale(.93 .9)"':'')+'>'+dogSVG(s.fur,'happy',{look:s.look})+'</g>';
  if(b.wet)[[-56,-60],[-14,-70],[10,-20],[34,-6],[-20,10],[24,20],[-46,-22]].forEach(p=>{h+='<path d="M'+p[0]+' '+(p[1]-6)+' q 5 7 0 10 q -5 -3 0 -10 Z" fill="#7fb8e0" opacity=".85"/>';});
  const bub=(col,pts)=>pts.forEach(p=>{h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" fill="'+col+'" stroke="#fff" stroke-width="1.5" opacity=".92"/>';});
  if(b.soap)bub('#f4fbff',[[-70,-58,9],[-66,-40,8],[4,-60,10],[6,-34,10],[20,-36,8],[34,-26,9]]);
  if(b.shampoo)bub('#f7c6dc',[[-74,-48,7],[0,-48,8],[8,-70,7],[14,-28,9],[40,-18,7],[26,-42,7]]);
  if(b.wrapped)h+='<path d="M-64 -8 Q -34 -20 -6 -12 Q 28 -52 60 -18 L 62 44 L -64 44 Z" fill="#9fd3c7" stroke="#7fb8aa" stroke-width="3"/><path d="M-60 18 H58 M-60 28 H58" stroke="#fff" stroke-width="3" opacity=".7"/>';
  C.innerHTML=h;C.setAttribute('transform','translate(300 210) scale('+b.sc.toFixed(3)+')');
  $('#modalBox').querySelectorAll('.bathtools [data-do]').forEach(el=>el.classList.toggle('suggest',el.getAttribute('data-do')===nx));
  const hint=$('#bathHint');if(hint)hint.textContent=forSex(bathHint(nx,s.name),subjSex());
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
  const s=state,n=s.name,good=BATH_PLANS[b.band].every(x=>bathDone(b,x));
  const clean=(b.done.water?10:0)+(b.done.soap?15:0)+(b.done.shampoo?15:0),coins=good?{dirty:10,grubby:6,clean:2}[b.band]:0;
  s.stats.clean=clamp(s.stats.clean+clean);s.stats.bond=clamp(s.stats.bond+3);s.dayBond++;s.money+=coins;s.ap=Math.max(0,s.ap-1);
  const text=good?rnd([n+' had a lovely warm bath and came out fluffy, dry and smelling of flowers.',n+' wagged her tail all through the bath, then snuggled in the towel like a fluffy little cloud.'])
    :!b.done.water?n+' sat in the empty tub looking puzzled, then hopped out for a cuddle instead.'
    :b.wet?n+' was carried back still damp'+(b.soap||b.shampoo?' and bubbly':'')+', and gave a big happy shake all over the rug.'
    :n+' had a quick splash and a rub, then rolled about on the rug to fluff up her coat.';
  log(text,'good');SFX.sparkle();
  openModal('<h2>Bath time</h2><p>'+esc(text)+'</p><p>Clean +'+clean+', trust +3, coins +'+coins+'.</p><div class="row"><button class="btn primary" data-do="close">Back to the room</button></div>');
  render();save();
}

/* ---------- sounds at random moments: grown-dog barks, or small puppy squeaks ---------- */
let nextAmbient=0;
function ambientTick(){
  const s=state;if(!s||walk3||s.phase!=='home'||s.sound===false||document.hidden||!actx||$('#modal').classList.contains('open'))return;
  const now=performance.now();
  if(!nextAmbient){nextAmbient=now+rr(12000,30000);return;}
  if(now<nextAmbient)return;
  nextAmbient=now+rr(18000,48000)*(s.litter?.65:1);
  const st=stageOf(s);
  if(s.litter&&chance(.55)){SFX.puppySqueak();const e=crowd.find(c=>c.kind==='pup');if(e)spawnFx('note',e.x,e.y-26,1);return;}
  const house=crowd.filter(c=>c.kind==='house');
  if(house.length&&chance(.3)){const e=rnd(house),ag=entAge(e);if(ag<30){if(chance(.5))SFX.yip();else SFX.whimper();}else SFX.woof(ag<60?250:200,chance(.5)?1:2);spawnFx('note',e.x,e.y-50,1);return;}
  if(anim.pose==='sleep'){SFX.snore();return;}
  if(st==='baby'||st==='kitten')rnd([()=>SFX.yip(),()=>SFX.whimper(),()=>SFX.puppySqueak(),()=>SFX.whine()])();
  else rnd([()=>SFX.woof(),()=>SFX.woof(0,1),()=>SFX.growlPlay(),()=>SFX.sigh(),()=>SFX.whine()])();
  spawnFx('note',anim.x,dogTop(),1);
}

/* ---------- full screen ---------- */
function toggleFull(){
  const on=!document.body.classList.contains('focus');
  document.body.classList.toggle('focus',on);
  try{
    if(on&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});
    else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  }catch(e){}
  render();
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('focus')){document.body.classList.remove('focus');render();}});

