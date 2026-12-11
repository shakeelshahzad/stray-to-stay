'use strict';
/* Flat SVG art: rabbits, kits, outfits and moods. */
/* ---------- drawing ---------- */
function shade(hex,k){const n=parseInt(hex.slice(1),16);const r=Math.min(255,Math.round(((n>>16)&255)*k)),g=Math.min(255,Math.round(((n>>8)&255)*k)),b=Math.min(255,Math.round((n&255)*k));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);}
function hexMix(a,b,k){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const ch=s=>Math.round(((pa>>s)&255)*(1-k)+((pb>>s)&255)*k);return '#'+((1<<24)+(ch(16)<<16)+(ch(8)<<8)+ch(0)).toString(16).slice(1);}
function rabbitEars(f,mode){
  const out=shade(f.base,.92),inn='#eaa7a8';
  if(f.lop)return '<g class="lear"><ellipse cx="-27" cy="8" rx="9.5" ry="26" transform="rotate(10 -27 -14)" fill="'+out+'"/></g><g class="lear e2"><ellipse cx="27" cy="8" rx="9.5" ry="26" transform="rotate(-10 27 -14)" fill="'+out+'"/></g>';
  const one=(x,r,cls)=>'<g class="'+cls+'"><ellipse cx="'+x+'" cy="-50" rx="9" ry="29" transform="rotate('+r+' '+x+' -22)" fill="'+out+'"/><ellipse cx="'+x+'" cy="-47" rx="4.5" ry="21" transform="rotate('+r+' '+x+' -22)" fill="'+inn+'"/></g>';
  const up=one(-11,-9,'ear')+one(11,9,'ear e2');
  return mode==='back'?'<g transform="rotate(64 0 -8)">'+up+'</g>':up;
}
function rabbitHead(f,mood,cx,cy,earMode){
  const ink='#2a1c14',line=f.dark?'#f3ece0':ink;
  let s='<g transform="translate('+cx+' '+cy+')">'+rabbitEars(f,earMode);
  s+='<circle r="26" fill="'+f.base+'"/>';
  if(f.tux)s+='<path d="M-5 -25 Q0 -27 5 -25 L17 14 L-17 14 Z" fill="'+f.belly+'"/>';
  if(f.patches)s+='<ellipse cx="-12" cy="-6" rx="9" ry="10" fill="'+f.patches+'"/><ellipse cx="15" cy="-17" rx="6" ry="5" fill="'+f.patches+'"/>';
  s+='<ellipse cx="-9" cy="10" rx="12" ry="9.5" fill="'+f.belly+'"/><ellipse cx="9" cy="10" rx="12" ry="9.5" fill="'+f.belly+'"/>';
  s+='<g class="whisk" stroke="'+shade(f.belly,.72)+'" stroke-width="1" stroke-linecap="round"><path d="M-15 9 l-17 -4 M-15 12 l-17 3 M15 9 l17 -4 M15 12 l17 3"/></g>';
  if(mood==='happy'){
    s+='<path d="M-17 -4 q 5.5 -7 11 0 M6 -4 q 5.5 -7 11 0" fill="none" stroke="'+line+'" stroke-width="2.8" stroke-linecap="round"/>';
  }else if(mood==='sleep'){
    s+='<path d="M-17 -6 q 5.5 6 11 0 M6 -6 q 5.5 6 11 0" fill="none" stroke="'+line+'" stroke-width="2.4" stroke-linecap="round"/>';
  }else{
    s+='<g class="eyes">'+(f.dark?'<ellipse cx="-11.5" cy="-5" rx="5.8" ry="7.2" fill="#f3ece0"/><ellipse cx="11.5" cy="-5" rx="5.8" ry="7.2" fill="#f3ece0"/>':'');
    s+='<ellipse cx="-11.5" cy="-5" rx="4.6" ry="6" fill="'+ink+'"/><ellipse cx="11.5" cy="-5" rx="4.6" ry="6" fill="'+ink+'"/><circle cx="-13" cy="-7.5" r="1.7" fill="#fff"/><circle cx="10" cy="-7.5" r="1.7" fill="#fff"/></g>';
    if(mood==='sad'||mood==='sick')s+='<path d="M-20 -16 L-7 -12.5 M20 -16 L7 -12.5" stroke="'+(f.dark?'#f3ece0':shade(f.base,.55))+'" stroke-width="3" stroke-linecap="round"/>';
  }
  s+='<path class="nose" d="M-3.6 2.4 h7.2 l-3.6 4.6 Z" fill="#e58a98"/>';
  if(mood==='sad'||mood==='sick')s+='<path d="M-5 13.5 q 5 -4 10 0" fill="none" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round"/>';
  else{
    s+='<path d="M0 7 v3.5 M0 10.5 q -4 4 -8 1 M0 10.5 q 4 4 8 1" fill="none" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round"/>';
    if(mood==='happy')s+='<rect x="-2.7" y="11.6" width="5.4" height="4.6" rx="1" fill="#fff" stroke="'+ink+'" stroke-width=".6"/>';
  }
  if(mood==='sick')s+='<path d="M25 -24 q 6 9 0 12 q -6 -3 0 -12 Z" fill="#7fb0e6"/>';
  return s+'</g>';
}
function spots(f,list){if(!f.patches)return '';return list.map(p=>'<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="'+p[2]+'" ry="'+p[3]+'" fill="'+f.patches+'"/>').join('');}
/* The rabbit faces left by default; the bottom of every pose sits at y=40 so poses swap in place. */
function rabbitSVG(furKey,mood,o){
  o=o||{};const f=FURS[furKey]||FURS.agouti,pose=o.pose||'sit';
  const b=f.base,d=shade(b,.92),w=f.belly,foot=f.tux?w:d;
  const tail=(x,y)=>'<circle class="tail" cx="'+x+'" cy="'+y+'" r="11" fill="#fffdf8" stroke="rgba(60,40,20,.14)" stroke-width="1"/>';
  let s='<g>',H=[-30,-28,0];const W=o.outfit;
  if(pose==='hop'){
    if(!o.frame){ /* in the air, stretched out */
      s+=tail(58,-4);
      s+='<ellipse cx="50" cy="20" rx="25" ry="8" transform="rotate(24 50 20)" fill="'+foot+'"/>';
      s+='<ellipse cx="2" cy="2" rx="54" ry="25" fill="'+b+'"/><ellipse cx="-2" cy="13" rx="34" ry="11" fill="'+w+'"/>';
      s+=spots(f,[[18,-10,14,9],[-14,-12,8,6]]);
      s+='<ellipse cx="-46" cy="24" rx="18" ry="6.5" transform="rotate(-28 -46 24)" fill="'+foot+'"/>';
      H=[-50,-16,0];s+=wearBody(W,[2,2,54,25])+rabbitHead(f,mood,-50,-16,'back');
    }else{ /* gathered, about to spring */
      s+=tail(48,8);
      s+='<ellipse cx="4" cy="9" rx="45" ry="30" fill="'+b+'"/><ellipse cx="24" cy="16" rx="24" ry="22" fill="'+d+'"/><ellipse cx="-18" cy="20" rx="16" ry="16" fill="'+w+'"/>';
      s+=spots(f,[[20,-8,13,9],[-6,-12,8,6]]);
      s+='<ellipse cx="22" cy="35" rx="24" ry="6.5" fill="'+foot+'"/><ellipse cx="-36" cy="35" rx="9" ry="5.5" fill="'+foot+'"/><ellipse cx="-21" cy="36" rx="9" ry="5.5" fill="'+foot+'"/>';
      H=[-38,-18,0];s+=wearBody(W,[4,9,45,30])+rabbitHead(f,mood,-38,-18,'up');
    }
  }else if(pose==='sleep'){
    s+=tail(57,20);
    s+='<ellipse cx="6" cy="13" rx="54" ry="27" fill="'+b+'"/><ellipse cx="26" cy="16" rx="26" ry="22" fill="'+d+'"/>';
    s+=spots(f,[[20,0,14,9],[-8,2,8,6]]);
    s+='<ellipse cx="-34" cy="36" rx="11" ry="5" fill="'+foot+'"/>';
    H=[-36,4,0];s+=wearBody(W,[6,13,54,27])+rabbitHead(f,'sleep',-36,4,'back');
    s+='<text class="zz" x="-6" y="-34">z</text><text class="zz zz2" x="10" y="-48">z</text>';
  }else if(pose==='flop'){ /* on her side, legs out: the happiest a rabbit gets */
    s+=tail(62,14);
    s+='<ellipse cx="4" cy="18" rx="58" ry="22" fill="'+b+'"/><ellipse cx="0" cy="27" rx="42" ry="12" fill="'+w+'"/>';
    s+=spots(f,[[22,6,14,8],[-10,6,8,5]]);
    s+='<ellipse cx="40" cy="35" rx="22" ry="6" transform="rotate(-6 40 35)" fill="'+foot+'"/><ellipse cx="14" cy="37" rx="18" ry="5" fill="'+foot+'"/><ellipse cx="-24" cy="36" rx="13" ry="5" fill="'+foot+'"/>';
    H=[-50,12,-16];s+=wearBody(W,[4,18,58,22])+'<g transform="rotate(-16 -50 14)">'+rabbitHead(f,'happy',-50,12,'back')+'</g>';
  }else if(pose==='stand'){ /* up on her back legs for a good look round */
    s+=tail(36,24);
    s+='<ellipse cx="10" cy="14" rx="30" ry="26" fill="'+d+'"/><ellipse cx="0" cy="-22" rx="24" ry="42" fill="'+b+'"/><ellipse cx="-8" cy="-16" rx="13" ry="32" fill="'+w+'"/>';
    s+=spots(f,[[10,-20,9,12]]);
    s+='<ellipse cx="4" cy="35" rx="25" ry="6.5" fill="'+foot+'"/>';
    H=[-6,-78,0];s+=wearBody(W,[0,-22,24,42])+rabbitHead(f,mood,-6,-78,'up');
    s+='<ellipse cx="-21" cy="-34" rx="6" ry="10" fill="'+foot+'"/><ellipse cx="-10" cy="-31" rx="6" ry="10" fill="'+foot+'"/>';
  }else{
    const rx=o.pregnant?54:46,ry=o.pregnant?38:34;
    s+=tail(52,16);
    s+='<ellipse cx="6" cy="'+(40-ry)+'" rx="'+rx+'" ry="'+ry+'" fill="'+b+'"/><ellipse cx="24" cy="14" rx="26" ry="24" fill="'+d+'"/><ellipse cx="-18" cy="16" rx="17" ry="20" fill="'+w+'"/>';
    s+=spots(f,[[22,-12,14,10],[36,16,8,7],[-2,-20,7,5]]);
    s+='<ellipse cx="20" cy="35" rx="24" ry="6.5" fill="'+foot+'"/>';
    if(pose==='dig')s+='<g class="digp"><ellipse cx="-34" cy="33" rx="9" ry="5.5" fill="'+foot+'"/><ellipse cx="-20" cy="35" rx="9" ry="5.5" fill="'+foot+'"/></g>';
    else if(pose!=='groom')s+='<ellipse cx="-32" cy="35" rx="9" ry="5.5" fill="'+foot+'"/><ellipse cx="-16" cy="36" rx="9" ry="5.5" fill="'+foot+'"/>';
    H=[-30,pose==='dig'?-18:-28,0];s+=wearBody(W,[6,o.pregnant?2:6,o.pregnant?54:46,o.pregnant?38:34])+rabbitHead(f,pose==='groom'?'sleep':mood,-30,pose==='dig'?-18:-28,'up');
    if(pose==='groom')s+='<g class="wash"><ellipse cx="-39" cy="-12" rx="6.5" ry="10" fill="'+foot+'"/><ellipse cx="-23" cy="-10" rx="6.5" ry="10" fill="'+foot+'"/></g>';
  }
  return s+wearHead(W,H)+'</g>';
}
/* the wardrobe: body clothes go under the head, neck and head things on top */
function wearBody(w,b){
  if(!w||!w.wear||(w.wear!=='dress'&&w.wear!=='sweater'))return '';
  const c=w.wearColor||'#c9506b',cx=b[0],cy=b[1],rx=b[2],ry=b[3];
  if(w.wear==='sweater'){const ex=cx-rx*.28,erx=rx*.6;return '<ellipse cx="'+ex+'" cy="'+cy+'" rx="'+erx+'" ry="'+(ry*.9)+'" fill="'+c+'"/><path d="M'+(ex-erx*.8)+' '+(cy-ry*.25)+' h'+(erx*1.6)+' M'+(ex-erx*.85)+' '+(cy+ry*.25)+' h'+(erx*1.7)+'" stroke="'+shade(c,1.3)+'" stroke-width="3" opacity=".75"/><path d="M'+(ex+erx*.92)+' '+(cy-ry*.6)+' v'+(ry*1.2)+'" stroke="'+shade(c,.72)+'" stroke-width="5" stroke-linecap="round"/>';}
  const x0=cx-rx*.72,x1=cx+rx*.5,y0=cy-ry*.35,y1=cy+ry*.92,n=5,step=(x1-x0+16)/n;
  let hem='';for(let k=0;k<n;k++)hem+=' q '+(-step/2)+' 7 '+(-step)+' 0';
  let d='<path d="M'+(x0+6)+' '+y0+' L'+(x1-6)+' '+y0+' L'+(x1+8)+' '+y1+hem+' Z" fill="'+c+'"/><path d="M'+(x0+6)+' '+(y0+4)+' L'+(x1-6)+' '+(y0+4)+'" stroke="'+shade(c,.75)+'" stroke-width="4"/>';
  [[.25,.3],[.55,.55],[.4,.8],[.75,.75],[.15,.65]].forEach(p=>{d+='<circle cx="'+(x0+(x1-x0)*p[0])+'" cy="'+(y0+(y1-y0)*p[1])+'" r="3" fill="#fff" opacity=".85"/>';});
  return d;
}
const TAG_PATH={heart:'M0 3 C -9 -4 -5 -10 0 -5 C 5 -10 9 -4 0 3 Z',star:'M0 -8 L2.4 -2.5 L8 -2.5 L3.5 1 L5 7 L0 3.5 L-5 7 L-3.5 1 L-8 -2.5 L-2.4 -2.5 Z',bone:'M-7 -4 a3 3 0 1 1 3 3 h8 a3 3 0 1 1 3 -3 a3 3 0 1 1 -3 -3 h-8 a3 3 0 1 1 -3 3 Z',carrot:'M-2 -8 L2 -8 L1 6 Q0 8 -1 6 Z'};
function wearHead(w,H){
  if(!w)return '';const hx=H[0],hy=H[1],c=w.wearColor||'#c9506b';let s='';
  if(w.wear==='bandana'){s+='<path d="M'+(hx-19)+' '+(hy+17)+' L'+(hx+20)+' '+(hy+16)+' L'+(hx+1)+' '+(hy+44)+' Z" fill="'+c+'"/><circle cx="'+(hx-4)+'" cy="'+(hy+24)+'" r="2.2" fill="#fff"/><circle cx="'+(hx+7)+'" cy="'+(hy+25)+'" r="2.2" fill="#fff"/><circle cx="'+(hx+1)+'" cy="'+(hy+34)+'" r="2.2" fill="#fff"/>';}
  if(w.collar)s+='<path d="M'+(hx-17)+' '+(hy+19)+' Q'+(hx+1)+' '+(hy+31)+' '+(hx+19)+' '+(hy+17)+'" stroke="'+w.collar+'" stroke-width="5.5" stroke-linecap="round" fill="none"/>';
  if(w.tag){const tc=w.tagColor||'#f6c531';s+='<g transform="translate('+(hx+1)+' '+(hy+(w.collar?33:30))+')">'+(w.collar?'':'<path d="M-6 -6 L0 -2 L6 -6" stroke="#8a6238" stroke-width="1.2" fill="none"/>')+'<path d="'+TAG_PATH[w.tag]+'" fill="'+tc+'" stroke="'+shade(tc,.6)+'" stroke-width="1.2"/>'+(w.tag==='carrot'?'<path d="M0 -8 l -3 -4 M0 -8 l 3 -4 M0 -8 v -5" stroke="#3f9a3a" stroke-width="1.6"/>':'')+'</g>';}
  if(w.wear==='bow')s+='<g transform="translate('+(hx+13)+' '+(hy-21)+') rotate(18)"><path d="M0 0 l -11 -8 v 16 Z M0 0 l 11 -8 v 16 Z" fill="'+c+'"/><circle r="4" fill="'+shade(c,.78)+'"/></g>';
  if(w.wear==='hat')s+='<g transform="translate('+(hx+8)+' '+(hy-20)+') rotate(22)"><path d="M-11 0 L0 -30 L11 0 Z" fill="'+c+'"/><path d="M-7 -10 L7 -10 M-4 -20 L4 -20" stroke="#fff" stroke-width="2.5" opacity=".8"/><circle cy="-31" r="4.5" fill="#fff"/><path d="M-12 0 h24" stroke="'+shade(c,.7)+'" stroke-width="3" stroke-linecap="round"/></g>';
  return H[2]?'<g transform="rotate('+H[2]+' '+hx+' '+(hy+2)+')">'+s+'</g>':s;
}
function outSig(o){return o?[o.collar,o.tag,o.tagColor,o.wear,o.wearColor].join(','):'';}
/* kits change as they grow: pink beans, then fuzz, then tiny rabbits */
function kitSVG(k,age,i){
  if(age<3)return '<g class="kit" style="animation-delay:'+(i*.37)+'s"><ellipse cx="0" cy="26" rx="34" ry="20" fill="#eab9b0"/><circle cx="-26" cy="20" r="15" fill="#eab9b0"/><ellipse cx="-22" cy="6" rx="5" ry="9" fill="#e3a59c"/><ellipse cx="-34" cy="8" rx="5" ry="9" fill="#e3a59c"/><path d="M-33 20 q 3 3 6 0" stroke="#8a5a52" stroke-width="2" fill="none"/></g>';
  return '<g class="'+(age>=6?'popcorn':'kit')+'" style="animation-delay:'+(i*.53)+'s">'+rabbitSVG(k.fur,'happy')+'</g>';
}
function moodOf(s){
  if(s.sick||s.health<30)return 'sick';
  const m=Math.min(s.stats.food,s.stats.water,s.stats.fun,s.stats.clean);
  if(m<25)return 'sad';
  if(s.stats.fun>55&&s.stats.bond>35)return 'happy';
  return 'ok';
}
