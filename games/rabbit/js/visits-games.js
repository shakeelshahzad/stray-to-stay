'use strict';
/* Visiting the neighbours, ball on a string (with fixState) and the clover mini-game. */
/* ---------- visiting the neighbours: a play date with their rabbit ---------- */
let visit=null;
function openVisit(){
  const s=state;
  let html='<h2>Visit a neighbour</h2><p>Pop '+esc(actor().name)+' in the carrier and take her over to play with a neighbour\'s rabbit. It costs one energy.</p>';html=forA(html);
  Object.keys(NEIGHBOURS).forEach(k=>{const nb=NEIGHBOURS[k],f=s.friends[k]||0;
    html+='<div class="item"><div class="nb"><svg viewBox="-90 -150 180 200" width="64" height="64" aria-hidden="true">'+rabbitSVG(nb.fur,'happy')+'</svg><div>'+nb.rabbit+', '+nb.who+'\'s '+(nb.sex==='doe'?'doe':'buck')+'<small>At '+nb.place+'. Friendship '+'♥'.repeat(Math.min(5,1+Math.floor(f/20)))+' ('+f+')</small></div></div><button class="btn primary" data-do="go_'+k+'">Visit</button></div>';});
  html+='<div class="row"><button class="btn" data-do="close">Stay home</button></div>';
  const h={};Object.keys(NEIGHBOURS).forEach(k=>{h['go_'+k]=()=>playVisit(k);});
  html=html.replace('data-do="close">Stay home','data-do="stayhome">Stay home');h.stayhome=()=>{endPlay();closeModal();render();};
  openModal(html,h);
}
function gardenSVG(key){
  let g='<rect width="600" height="260" fill="#bfe4f6"/><path d="M0 150 Q 150 110 300 140 T 600 130 V260 H0 Z" fill="#9ccf80"/><rect y="200" width="600" height="60" fill="#8cc763"/>';
  if(key==='abara')g+='<g transform="translate(470 170)"><rect x="-70" y="-70" width="140" height="70" fill="#b8473a"/><path d="M-80 -68 L-40 -110 H40 L80 -68 Z" fill="#7d2f28"/><rect x="-20" y="-44" width="40" height="44" fill="#8f3329" stroke="#f6eedc" stroke-width="3"/></g><rect x="60" y="176" width="60" height="30" rx="4" fill="#e0c66a"/><rect x="70" y="150" width="44" height="28" rx="4" fill="#e6cf7a"/>';
  else if(key==='lina')g+='<g transform="translate(120 190)"><path d="M-30 0 L-22 -110 H22 L30 0 Z" fill="#e9dcc0"/><path d="M-26 -110 L0 -140 L26 -110 Z" fill="#7a5636"/><g transform="translate(0 -100)"><g class="spin"><path d="M-3 0 L-5 -60 H5 L3 0 Z M0 -3 L60 -5 V5 L0 3 Z M3 0 L5 60 H-5 L-3 0 Z M0 3 L-60 5 V-5 L0 -3 Z" fill="#fff" stroke="#b9ab8c"/></g></g></g>'+[300,340,380,420,460,500,540].map((x,i)=>'<path d="M'+x+' 204 v -18" stroke="#3f9a3a" stroke-width="2.5"/><circle cx="'+x+'" cy="184" r="6" fill="'+['#ec8f9f','#f6c531','#c9a0e8','#fff'][i%4]+'"/>').join('');
  else g+='<g transform="translate(480 168)"><rect x="-60" y="-60" width="120" height="60" fill="#f1e2b0"/><path d="M-70 -58 L0 -100 L70 -58 Z" fill="#5f88ad"/><rect x="-14" y="-36" width="28" height="36" fill="#7a5636"/><rect x="-46" y="-46" width="22" height="18" fill="#bcd5ea"/></g><g transform="translate(130 200)"><path d="M-40 0 L-30 -90 M40 0 L30 -90 M-34 -88 H34" stroke="#c9506b" stroke-width="5" fill="none"/><path d="M-6 -88 V-30 M6 -88 V-30" stroke="#8a6238" stroke-width="2"/><rect x="-12" y="-32" width="24" height="5" fill="#8a6238"/></g><circle cx="250" cy="196" r="9" fill="#e0456a"/><path d="M243 192 q 7 5 14 0" stroke="#fff" stroke-width="2" fill="none"/>';
  return g;
}
function playVisit(key){
  const s=state,nb=NEIGHBOURS[key],A=actor(),n=A.name;
  const G=230,scA=STAGES[A.stage].scale*.5,scB=.5;
  const box=chance(.4);
  const race=chance(.5);
  const beats=[
    {cap:n+' and '+nb.rabbit+' spot each other across '+nb.garden+'.',A:[{k:'hop',to:240,ms:2000}],B:[{k:'hop',to:360,ms:2000}]},
    {cap:'Nose to nose. A long, careful sniff.',on:()=>SFX.sniff(),A:[{k:'wait',ms:1600,face:-1,bob:true}],B:[{k:'wait',ms:1600,face:1,bob:true}],end:()=>vFx('heart',300,G-70)},
    {cap:nb.rabbit+' runs. '+n+' chases.',on:()=>SFX.patter(),A:[{k:'wait',ms:250},{k:'hop',to:470,ms:1100,h:20},{k:'hop',to:140,ms:1700,h:20},{k:'hop',to:300,ms:900,h:20}],B:[{k:'hop',to:540,ms:1100,h:20},{k:'hop',to:90,ms:1700,h:20},{k:'hop',to:240,ms:900,h:20}]},
    {cap:'Then they swap, and '+nb.rabbit+' chases '+n+'.',A:[{k:'hop',to:540,ms:1300,h:22},{k:'hop',to:350,ms:1000,h:22}],B:[{k:'wait',ms:250},{k:'hop',to:470,ms:1100,h:22},{k:'hop',to:260,ms:1100,h:22}]},
    {cap:'Binkies, side by side. Twist, kick, land, again.',on:()=>SFX.boing(),A:[{k:'jump',h:70,ms:560,twist:1},{k:'wait',ms:150},{k:'jump',h:80,ms:560,twist:-1}],B:[{k:'wait',ms:280},{k:'jump',h:70,ms:560,twist:-1},{k:'wait',ms:150},{k:'jump',h:80,ms:560,twist:1}]}
  ];
  if(race){const aWins=chance(.5);
    beats.push({cap:'A race to the far fence.',A:[{k:'hop',to:90,ms:1300}],B:[{k:'hop',to:70,ms:1300}]});
    beats.push({cap:(aWins?n:nb.rabbit)+' wins by a whisker, then pretends it was not a race.',on:()=>SFX.patter(),A:[{k:'hop',to:aWins?530:500,ms:aWins?1500:1800,h:18},{k:'wait',ms:aWins?700:400,pose:'stand'}],B:[{k:'hop',to:aWins?500:530,ms:aWins?1800:1500,h:18},{k:'wait',ms:aWins?400:700,pose:'stand'}],end:()=>vFx('spark',520,G-80)});}
  if(box){
    beats.push({cap:'They meet in the middle and stand up.',A:[{k:'hop',to:280,ms:1000}],B:[{k:'hop',to:330,ms:1000}]});
    beats.push({cap:'Boxing! Paws flying, both on tiptoe. It is only play: nobody gets hurt.',on:()=>{SFX.grunt();setTimeout(()=>SFX.grunt(),700);},A:[{k:'box',ms:1900,face:-1}],B:[{k:'box',ms:1900,face:1}]});
    beats.push({cap:'And it ends the way it always does: a little nose bump.',A:[{k:'hop',to:292,ms:300},{k:'wait',ms:1400,face:-1}],B:[{k:'hop',to:318,ms:300},{k:'wait',ms:1400,face:1}],end:()=>{vFx('heart',305,G-60);SFX.honk();}});
  }
  beats.push({cap:'Worn out, they flop side by side in the sun.',A:[{k:'hop',to:270,ms:900},{k:'wait',ms:2400,pose:'flop',face:1}],B:[{k:'hop',to:345,ms:900},{k:'wait',ms:2400,pose:'flop',face:-1}],end:()=>SFX.purr(1400)});
  let svg='<svg viewBox="0 0 600 260" role="img" aria-label="'+esc(n)+' playing with '+nb.rabbit+'">'+gardenSVG(key)+'<g id="vB"></g><g id="vA"></g><g id="vFx"></g></svg>';
  openModal('<h2>A play date at '+nb.place+'</h2><div id="playStage">'+svg+'</div><p class="walkcap" id="playCap"></p><div class="row"><button class="btn" data-do="early">Head home early</button></div>',{early:()=>finishVisit(true)});
  const mk=(x,fur,sc,base)=>({x:x,hop:0,rot:0,sy:1,pose:'hop',frame:1,dir:1,fur:fur,sc:sc,base:base,key:''});
  visit={key:key,box:box,beat:-1,A:Object.assign(mk(70,A.fur,scA,G),{outfit:A.outfit}),B:mk(530,nb.fur,scB,G-8),beats:beats,qa:[],qb:[],last:performance.now()};
  visit.A.dir=-1;
  nextBeat();requestAnimationFrame(visitTick);
}
function vFx(kind,x,y){const fx=document.getElementById('vFx');if(!fx)return;for(let i=0;i<3;i++){const el=document.createElementNS(NS,'text');el.setAttribute('x',(x+Math.random()*30-15).toFixed(0));el.setAttribute('y',y.toFixed(0));el.setAttribute('class','fx '+kind);el.style.animationDelay=(i*.15)+'s';el.textContent=FXCH[kind];fx.appendChild(el);setTimeout(()=>el.remove(),1700);}}
function nextBeat(){
  const v=visit;if(v.beat>=0&&v.beats[v.beat].end)v.beats[v.beat].end();
  v.beat++;if(v.beat>=v.beats.length){finishVisit(false);return false;}
  const b=v.beats[v.beat];const c=$('#playCap');if(c)c.textContent=b.cap;if(b.on)b.on();
  v.qa=b.A.map(m=>Object.assign({},m));v.qb=b.B.map(m=>Object.assign({},m));v.ma=null;v.mb=null;return true;
}
function vRun(r,q,cur,now){
  if(!cur){if(!q.length)return null;cur=q.shift();cur.t0=now;cur.x0=r.x;if(cur.to===undefined)cur.to=r.x;}
  const p=Math.min(1,(now-cur.t0)/cur.ms);
  r.x=cur.x0+(cur.to-cur.x0)*p;r.rot=0;r.sy=1;r.hop=0;
  if(Math.abs(cur.to-cur.x0)>2)r.dir=cur.to<cur.x0?1:-1;if(cur.face)r.dir=cur.face;
  if(cur.k==='hop'){const n=Math.max(1,Math.round(Math.abs(cur.to-cur.x0)/36));const h=Math.abs(Math.sin(p*n*Math.PI));r.hop=h*(cur.h||14);r.pose='hop';r.frame=h>.32?0:1;}
  else if(cur.k==='jump'){r.hop=4*(cur.h||60)*p*(1-p);r.pose='hop';r.frame=p>.88?1:0;r.rot=cur.twist?Math.sin(p*Math.PI)*34*cur.twist:0;}
  else if(cur.k==='box'){r.pose='stand';r.hop=Math.abs(Math.sin(p*Math.PI*7))*9;r.x=cur.x0+Math.sin(p*Math.PI*7)*6*(r.dir===1?-1:1);r.rot=Math.sin(p*Math.PI*14)*4;}
  else{r.pose=cur.pose||'sit';if(cur.bob)r.sy=.95+.04*Math.sin((now-cur.t0)/70);}
  return p>=1?null:cur;
}
function vDraw(id,r){const el=document.getElementById(id);if(!el)return;const key=r.pose+r.frame;if(key!==r.key){r.key=key;el.innerHTML=rabbitSVG(r.fur,r.pose==='sleep'?'sleep':'happy',{pose:r.pose,frame:r.frame,outfit:r.outfit});}
  el.setAttribute('transform','translate('+r.x.toFixed(1)+' '+(r.base-40*r.sc-r.hop).toFixed(1)+')'+(r.rot?' rotate('+r.rot.toFixed(1)+')':'')+' scale('+(r.sc*r.dir).toFixed(3)+' '+(r.sc*r.sy).toFixed(3)+')');}
function visitTick(now){
  const v=visit;if(!v)return;
  v.ma=vRun(v.A,v.qa,v.ma,now);v.mb=vRun(v.B,v.qb,v.mb,now);
  vDraw('vA',v.A);vDraw('vB',v.B);
  if(!v.ma&&!v.mb&&!v.qa.length&&!v.qb.length){if(!nextBeat())return;}
  requestAnimationFrame(visitTick);
}
function finishVisit(early){
  const v=visit;if(!v)return;visit=null;
  const s=state,nb=NEIGHBOURS[v.key],n=actor().name;
  const fun=early?8:20+(v.box?5:0),fr=early?4:10,before=s.friends[v.key]||0;
  gainA('fun',fun);gainA('bond',3);endPlay();track('visit');s.dayBond++;s.ap=Math.max(0,s.ap-1);
  s.friends[v.key]=before+fr;
  const text=early?n+' and '+nb.rabbit+' had a quick sniff and a short chase before you headed home.':n+' spent the afternoon with '+nb.rabbit+' at '+nb.place+': chasing, binkies'+(v.box?', a bit of friendly boxing':'')+' and a long flop in the sun.';
  log(text,'good');
  let gift='';
  [40,80].forEach(t=>{if(before<t&&s.friends[v.key]>=t){nb.gift(s);gift=nb.thanks;log(nb.who+' and '+nb.rabbit+' are real friends now. '+nb.thanks,'good');}});
  SFX.honk();
  openModal('<h2>Home again</h2><p>'+esc(text)+'</p><p>Fun +'+fun+', trust +3, friendship with '+nb.rabbit+' +'+fr+'.</p>'+(gift?'<p><b>'+esc(gift)+'</b></p>':'')+'<div class="row"><button class="btn primary" data-do="close">Back to the yard</button></div>');
  render();save();
}

/* ---------- ball on a string: drag the ball, she crouches, wiggles and pounces ---------- */
let str=null;
function catchChance(s){const bond=PLAY?actor().bond:s.stats.bond;return Math.min(.85,.2+bond/100*.4+Math.min(s.stringExp||0,20)*.01);}
function openString(){
  const s=state,A=actor(),sc=STAGES[A.stage].scale*.62,G=262;
  const svg='<svg viewBox="0 0 600 300" role="img" aria-label="A ball on a string for '+esc(A.name)+'"><rect width="600" height="300" fill="#a6d47a"/><rect y="'+G+'" width="600" height="38" fill="#93c96a"/><path d="M0 '+G+' H600" stroke="#7fb85a" stroke-width="3"/>'
    +[40,130,250,380,470,560].map((x,i)=>'<path d="M'+x+' '+(G+20)+' l -4 -12 M'+x+' '+(G+20)+' l 4 -10" stroke="#5fa84f" stroke-width="2.4" stroke-linecap="round"/>').join('')
    +'<g id="sr"></g><path id="sStick" stroke="#8a6238" stroke-width="5" stroke-linecap="round"/><path id="sThread" stroke="#fff" stroke-width="1.6" fill="none"/><g id="sBall"><circle r="11" fill="#e0456a"/><path d="M-8 -4 q 8 6 16 0 M-8 4 q 8 -6 16 0" stroke="#ffd2dc" stroke-width="1.5" fill="none"/><path d="M0 -11 q 6 -10 14 -12 M0 -11 q -4 -12 2 -18" stroke="#f6c531" stroke-width="2.5" fill="none" stroke-linecap="round"/></g><g id="sFx"></g></svg>';
  openModal('<h2>Ball on a string</h2><p>'+forA('Move the ball with your finger or mouse. Dangle it low and she will crouch, wiggle and pounce. Whether she catches it is up to luck, and her luck gets better with trust and practice.',A)+'</p><div id="stringStage">'+svg+'</div><div class="score"><span id="sScore">0 caught</span><span id="sLeft">8 pounces left</span><span>Catch chance about '+Math.round(catchChance(s)*100)+'%</span></div><div class="row"><button class="btn" data-do="stop">Stop</button></div>',{stop:()=>finishString()});
  str={G:G,sc:sc,hx:430,hy:70,bx:430,by:180,vx:0,vy:0,rx:150,hop:0,dir:-1,state:'watch',t:0,timer:0,pounces:0,catches:0,max:8,last:performance.now(),key:'',pose:'sit',frame:1,sx:1,sy:1,rot:0,ends:performance.now()+45000};
  const el=$('#stringStage svg');
  const move=e=>{if(!str)return;const pt=el.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(el.getScreenCTM().inverse());str.hx=clamp(p.x,20,580);str.hy=clamp(p.y,10,G-40);};
  el.addEventListener('pointermove',move);el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId);}catch(_){}move(e);});
  requestAnimationFrame(stringTick);
}
function sFx(kind,x,y){const fx=document.getElementById('sFx');if(!fx)return;for(let i=0;i<3;i++){const el=document.createElementNS(NS,'text');el.setAttribute('x',(x+Math.random()*30-15).toFixed(0));el.setAttribute('y',y.toFixed(0));el.setAttribute('class','fx '+(kind==='ask'?'bang':kind));el.style.animationDelay=(i*.15)+'s';el.textContent=FXCH[kind];fx.appendChild(el);setTimeout(()=>el.remove(),1700);}}
function stringTick(now){
  const w=str;if(!w)return;
  const dt=Math.min(.05,(now-w.last)/1000);w.last=now;const G=w.G,sc=w.sc,L=110;
  /* the ball swings on its thread behind your hand */
  if(w.state!=='hold'){w.vx+=((w.hx-w.bx)*30-w.vx*5)*dt;w.vy+=((w.hy+L-w.by)*30-w.vy*5)*dt;w.bx+=w.vx*dt;w.by+=w.vy*dt;if(w.by>G-10){w.by=G-10;w.vy=Math.min(0,w.vy);}}
  const headX=()=>w.rx-w.dir*48*sc,headY=()=>G-45*sc-w.hop;
  w.rot=0;w.sx=w.sy=1;
  if(w.state==='watch'){
    w.dir=w.bx<w.rx?1:-1;const dx=w.bx-w.rx,low=w.by>G-170;
    if(low&&Math.abs(dx)>110){w.rx+=Math.sign(dx)*Math.min(Math.abs(dx)-100,230*dt);w.t+=dt*9;const h=Math.abs(Math.sin(w.t));w.hop=h*12;w.pose='hop';w.frame=h>.32?0:1;}
    else if(low){w.hop=0;w.pose='sit';w.state='crouch';w.timer=.5+Math.random()*.7;SFX.sniff();}
    else{w.hop=0;w.pose=Math.abs(dx)<140?'stand':'sit';}
  }else if(w.state==='crouch'){
    w.timer-=dt;w.pose='sit';w.sy=.84;w.sx=1.12;w.rot=Math.sin(now/35)*4;w.dir=w.bx<w.rx?1:-1;
    if(w.by<G-200){w.state='watch';}
    else if(w.timer<=0){w.state='pounce';w.p=0;w.x0=w.rx;w.tx=clamp(w.bx+w.vx*.25+w.dir*40*sc,30,570);w.h=clamp(G-45*sc-w.by,20,150);w.decided=false;w.pounces++;SFX.boing();}
  }else if(w.state==='pounce'){
    w.p=Math.min(1,w.p+dt/.55);w.rx=w.x0+(w.tx-w.x0)*w.p;w.hop=4*w.h*w.p*(1-w.p);w.pose='hop';w.frame=w.p>.88?1:0;
    if(w.p>=.45&&!w.decided){w.decided=true;const d=Math.hypot(w.bx-headX(),w.by-headY());const ch=catchChance(state)*(d<55?1:d<95?.4:.08);
      if(Math.random()<ch){w.state='hold';w.timer=1.1;w.catches++;SFX.pop();setTimeout(()=>SFX.honk(),200);sFx('heart',headX(),headY()-30);}
      else{SFX.whoosh();}}
    if(w.p>=1&&w.state==='pounce'){w.hop=0;SFX.land();w.state='shake';w.timer=.7;sFx('ask',w.rx,G-90*sc);}
  }else if(w.state==='hold'){
    w.timer-=dt;w.hop=Math.max(0,w.hop-dt*300);w.pose=w.hop>2?'hop':'sit';w.frame=1;w.bx=headX();w.by=headY()+6;w.vx=0;w.vy=0;
    if(w.timer<=0){w.state='watch';w.vy=-420;w.by-=20;}
  }else if(w.state==='shake'){
    w.timer-=dt;w.pose='sit';w.rot=Math.sin(now/40)*6;if(w.timer<=0)w.state='watch';
  }
  const R=document.getElementById('sr');
  if(R){const key=w.pose+w.frame;if(key!==w.key){w.key=key;{const A=actor();R.innerHTML=rabbitSVG(A.fur,w.state==='hold'?'happy':'ok',{pose:w.pose,frame:w.frame,outfit:A.outfit});}}
    R.setAttribute('transform','translate('+w.rx.toFixed(1)+' '+(G-40*sc*w.sy-w.hop).toFixed(1)+')'+(w.rot?' rotate('+w.rot.toFixed(1)+')':'')+' scale('+(sc*w.sx*w.dir).toFixed(3)+' '+(sc*w.sy).toFixed(3)+')');}
  const hx=w.state==='hold'?w.hx:w.hx,hy=w.hy;
  const st=document.getElementById('sStick');if(st)st.setAttribute('d','M'+(hx+70).toFixed(1)+' '+(hy-60).toFixed(1)+' L'+hx.toFixed(1)+' '+hy.toFixed(1));
  const th=document.getElementById('sThread');if(th)th.setAttribute('d','M'+hx.toFixed(1)+' '+hy.toFixed(1)+' Q '+((hx+w.bx)/2).toFixed(1)+' '+((hy+w.by)/2+12).toFixed(1)+' '+w.bx.toFixed(1)+' '+(w.by-11).toFixed(1));
  const b=document.getElementById('sBall');if(b)b.setAttribute('transform','translate('+w.bx.toFixed(1)+' '+w.by.toFixed(1)+')');
  const sc1=$('#sScore');if(sc1)sc1.textContent=w.catches+' caught';const sl=$('#sLeft');if(sl)sl.textContent=Math.max(0,w.max-w.pounces)+' pounces left';
  if((w.pounces>=w.max&&(w.state==='watch'||w.state==='crouch'))||now>w.ends){finishString();return;}
  requestAnimationFrame(stringTick);
}
function finishString(){
  const w=str;if(!w)return;str=null;
  const s=state,n=actor().name,c=w.catches,p=w.pounces;
  const fun=p?clamp(10+c*6+p*2,0,40):4;
  gainA('fun',fun);gainA('bond',2+Math.min(3,c));s.dayBond++;s.ap=Math.max(0,s.ap-1);track('catch',c);
  s.stringExp=(s.stringExp||0)+p;
  const text=forA(!p?n+' watched the ball swing and did not see the point today.':c===0?n+' pounced '+p+' times and missed every one. She is not discouraged.':n+' pounced '+p+' times and caught the ball '+c+(c===1?' time':' times')+'. She carried it off proudly each time.');
  log(text,c?'good':'',true);
  openModal('<h2>'+(c>=4?'A champion pouncer':c>0?'Got it!':'So close')+'</h2><p>'+esc(text)+'</p><p>Fun +'+fun+'. Practice: '+s.stringExp+' pounces so far. Catch chance is now about '+Math.round(catchChance(s)*100)+'%.</p><div class="row"><button class="btn primary" data-do="close">Back to the yard</button></div>');
  endPlay();render();save();
}
/* old saves: give new fields sensible values */
function fixState(s){
  if(!s.toys||typeof s.toys!=='object')s.toys={};
  if(!s.friends||typeof s.friends!=='object')s.friends={};
  if(typeof s.stringExp!=='number')s.stringExp=0;
  s.household.forEach(h=>{if(h.born===undefined)h.born=s.day-30;});
  if(s.litter)s.litter.kittens.forEach(k=>{if(!k.sex)k.sex=chance(.5)?'doe':'buck';if(!k.fur||!FURS[k.fur])k.fur=rnd(FUR_KEYS);['food','fun','clean'].forEach(x=>{if(typeof k[x]!=='number')k[x]=55;});if(typeof k.bond!=='number')k.bond=10;});
  s.household.forEach(h=>{if(!FURS[h.fur])h.fur=rnd(FUR_KEYS);Object.keys(HOUSE_DEF).forEach(k=>{if(typeof h[k]!=='number')h[k]=HOUSE_DEF[k];});});
  if(s.litter)s.litter.kittens.forEach(k=>{if(typeof k.water!=='number')k.water=60;if(typeof k.health!=='number')k.health=s.litter.health||60;});
  if(!s.layout||typeof s.layout!=='object')s.layout={};
  if(typeof s.yardLvl!=='number')s.yardLvl=0;
  if(!s.mis||typeof s.mis!=='object')s.mis={c:{},done:{}};
  if(s.event&&typeof s.event!=='object')s.event=null;
  /* old age (issue #44): an old save gets a fresh lifespan, or 10 more days when it is already past one */
  if(!s.sex)s.sex='doe';if(s.bornDay===undefined)s.bornDay=null;if(!Array.isArray(s.deaths))s.deaths=[];
  if(typeof s.lifespan!=='number')s.lifespan=graceLife(mainAge(s));
  s.household.forEach(h=>{if(typeof h.lifespan!=='number')h.lifespan=graceLife(s.day-h.born);});
  return s;
}
/* ---------- clover mini-game ---------- */
const CLOVER='<svg viewBox="-24 -24 48 48"><path d="M0 4 q 4 12 10 16" stroke="#2f7a2c" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#3fa53a" stroke="#2f7a2c" stroke-width="1.2"><path d="M0 0 c -8 -16 -22 -6 0 0 Z M0 0 c -16 -8 -6 -22 0 0 Z" transform="rotate(20)"/><path d="M0 0 c 8 -16 22 -6 0 0 Z M0 0 c 16 -8 6 -22 0 0 Z" transform="rotate(-20)"/><circle cx="-9" cy="-9" r="8"/><circle cx="9" cy="-9" r="8"/><circle cx="-9" cy="7" r="8"/><circle cx="9" cy="7" r="8"/></g><circle cx="0" cy="-1" r="3" fill="#bfe6a0"/></svg>';
function openClover(){
  const s=state,A=actor(),st=A.stage;
  openModal('<h2>Clover hunt with '+esc(A.name)+'</h2><p>Tap each clover before it hides in the grass. '+esc(A.name)+' will come and eat every one you find. 10 seconds.</p><div id="meadow"><div id="dot">'+CLOVER+'</div><div id="chaser"><svg viewBox="-90 -150 180 200">'+rabbitSVG(A.fur,'ok',{outfit:A.outfit})+'</svg></div></div><div class="score"><span id="lScore">0 clovers</span><span id="lTime">10.0 s</span></div><div class="row"><button class="btn" data-do="quit">Stop early</button></div>',
    {quit:()=>{finishClover(true);}});
  const dot=$('#dot'),chaser=$('#chaser');
  clover={hits:0,left:10000,last:Date.now(),timer:null,mover:null};
  function move(){const x=8+Math.random()*84,y=14+Math.random()*74;chaser.style.left=dot.style.left||'50%';chaser.style.top=dot.style.top||'50%';dot.style.left=x+'%';dot.style.top=y+'%';}
  move();
  dot.addEventListener('pointerdown',e=>{e.preventDefault();clover.hits++;$('#lScore').textContent=clover.hits+(clover.hits===1?' clover':' clovers');SFX.munch(1);move();});
  clover.mover=setInterval(move,st==='kit'?1300:st==='junior'?950:800);
  clover.timer=setInterval(()=>{const now=Date.now();clover.left-=now-clover.last;clover.last=now;$('#lTime').textContent=Math.max(0,clover.left/1000).toFixed(1)+' s';if(clover.left<=0)finishClover(false);},100);
}
function finishClover(early){
  if(!clover)return;clearInterval(clover.timer);clearInterval(clover.mover);
  const s=state,hits=clover.hits;clover=null;
  const gain=early?Math.min(10,hits*2):clamp(12+hits*4,0,45);
  const cn=actor().name;gainA('fun',gain);gainA('bond',early?1:3);s.dayBond++;s.ap-=1;endPlay();
  log(hits>=8?cn+' ate '+hits+' clovers and is now flopped out with green whiskers.':hits>0?cn+' hopped after you all round the meadow. '+hits+' clovers found.':cn+' watched you crawl about in the grass and did not see the point.');
  if(hits>0)SFX.honk();
  openModal('<h2>'+(hits>=8?'Full and happy':hits>0?'Good hunting':'Not today')+'</h2><p>'+hits+(hits===1?' clover':' clovers')+'. Fun +'+gain+'.</p><div class="row"><button class="btn primary" data-do="close">Back to the yard</button></div>');
}

/* ---------- bath ---------- */
/* Water, soap, shampoo, dryer and towel in a little wash-tub, for the main rabbit, a kit or a household rabbit (actor()). */
let bath=null;
const BATH_TOOLS=[['water','🚿','Water'],['soap','🧼','Soap'],['shampoo','🧴','Shampoo'],['dry','💨','Dryer'],['towel','🧣','Towel'],['carry','🏡','Carry back']];
const BATH_PLANS={clean:['water','dry','towel'],grubby:['water','soap','dry','towel'],dirty:['water','soap','shampoo','dry','towel']};
function bathDone(b,step){return step==='dry'?!b.wet&&!!b.done.water:step==='towel'?b.wrapped:!!b.done[step];}
function bathNext(b){return BATH_PLANS[b.band].find(x=>!bathDone(b,x))||'carry';}
function bathHint(id,n){return {water:'Start with Water: a gentle warm rinse for '+n+'.',soap:'Now a little Soap on her wet coat.',shampoo:'Some Shampoo next, for a really soft coat.',dry:'All washed! The Dryer makes her coat warm and fluffy.',towel:'Wrap '+n+' up snug in the Towel.',carry:'All done! Carry '+n+' back to the yard in her towel.'}[id];}
/* a happy little sound: a squeak from a kit, soft tooth purring from a grown rabbit */
function bathHappy(A){if(A.stage==='kit'||(A.kit&&!A.house))SFX.kitSqueak();else SFX.purr(1500);}
function openBath(){
  const s=state,A=actor(),c0=A.kit?A.k.clean:s.stats.clean,band=c0>=70?'clean':c0>=40?'grubby':'dirty';
  bath={A:A,band:band,wet:false,wrapped:false,fluffy:false,soap:false,shampoo:false,done:{},taps:0,sc:.6+.5*STAGES[A.stage].scale};
  let g='<svg viewBox="0 0 600 340" role="img" aria-label="'+esc(A.name)+' sitting in a little wash-tub">';
  g+='<rect width="600" height="340" fill="#cfe6ee"/>';
  for(let x=0;x<=600;x+=40)g+='<path d="M'+x+' 0 V262" stroke="#b7d4df" stroke-width="2"/>';
  for(let y=0;y<=262;y+=40)g+='<path d="M0 '+y+' H600" stroke="#b7d4df" stroke-width="2"/>';
  g+='<rect x="430" y="50" width="110" height="80" rx="40" fill="#eef7fa" stroke="#9fb8c4" stroke-width="4"/><rect x="70" y="120" width="90" height="8" rx="4" fill="#a87b5a"/><rect x="82" y="96" width="16" height="24" rx="5" fill="#ec8f9f"/><rect x="106" y="90" width="14" height="30" rx="5" fill="#8fc0ea"/><path d="M138 120 l-5 -18 q5 -6 10 0 Z" fill="#e07a2f"/><path d="M138 102 l-4 -8 M138 102 l4 -8" stroke="#3f9a3a" stroke-width="3" stroke-linecap="round"/>';
  g+='<rect x="0" y="262" width="600" height="78" fill="#e9dccb"/><path d="M0 262 H600" stroke="#cdbba6" stroke-width="4"/>';
  g+='<ellipse cx="300" cy="222" rx="150" ry="20" fill="#9fc7d8"/>';
  g+='<g id="bathRabbit"></g>';
  g+='<path d="M150 222 H450 Q446 292 380 296 H220 Q154 292 150 222 Z" fill="#fbfbfd" stroke="#d5dde3" stroke-width="3"/><path d="M146 222 H454" stroke="#e5ebef" stroke-width="10" stroke-linecap="round"/><rect x="214" y="294" width="16" height="18" rx="5" fill="#c9a24b"/><rect x="370" y="294" width="16" height="18" rx="5" fill="#c9a24b"/>';
  g+='<g id="bathFx"></g></svg>';
  const word={clean:'quite clean',grubby:'a bit grubby',dirty:'dirty'}[band],h={carry:()=>finishBath()};
  BATH_TOOLS.slice(0,5).forEach(t=>{h[t[0]]=()=>bathTap(t[0]);});
  openModal('<h2>Bath time for '+esc(A.name)+'</h2><p>'+esc(A.name)+' is '+word+' today. Tap the tools in any order.</p><div id="bathStage">'+g+'</div><p class="walkcap" id="bathHint"></p><div class="bathtools">'+BATH_TOOLS.map(t=>'<button class="btn" data-do="'+t[0]+'"><i>'+t[1]+'</i>'+t[2]+'</button>').join('')+'</div>',h);
  drawBath();bathHappy(A);
}
function bathTap(id){
  const b=bath;if(!b)return;b.taps++;
  if(id==='water'){b.wet=true;b.wrapped=false;b.fluffy=false;b.soap=b.shampoo=false;b.done.water=1;SFX.pourWater();}
  else if(id==='soap'||id==='shampoo'){if(b.wet)b.done[id]=1;b[id]=true;SFX.pop();}
  else if(id==='dry'){b.wet=false;b.wrapped=false;b.fluffy=true;b.soap=b.shampoo=false;SFX.whoosh();}
  else if(id==='towel'){b.wrapped=true;SFX.swish();}
  bathFx(id);drawBath();
  if(b.taps%3===0){bathFx('heart');bathHappy(b.A);}
}
/* The rabbit in the tub, drawn from the bath state: wet and flat, bubbly, fluffy or wrapped. Always calm and happy. */
function drawBath(){
  const b=bath,C=document.getElementById('bathRabbit');if(!b||!C)return;
  const A=b.A,f=FURS[A.fur]||FURS.agouti,nx=bathNext(b);
  let h='';
  if(b.fluffy&&!b.wet){for(let i=0;i<18;i++){const a=i/18*Math.PI*2;h+='<circle cx="'+(6+Math.cos(a)*46).toFixed(1)+'" cy="'+(8+Math.sin(a)*32).toFixed(1)+'" r="9" fill="'+f.base+'"/>';}
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;h+='<circle cx="'+(-30+Math.cos(a)*26).toFixed(1)+'" cy="'+(-28+Math.sin(a)*26).toFixed(1)+'" r="7" fill="'+f.base+'"/>';}}
  h+='<g'+(b.wet?' transform="translate(0 5) scale(.93 .9)"':'')+'>'+rabbitSVG(A.fur,'happy',{outfit:A.outfit})+'</g>';
  if(b.wet)[[-52,-40],[-12,-50],[14,-16],[38,-4],[-18,12],[30,22],[-44,-12]].forEach(p=>{h+='<path d="M'+p[0]+' '+(p[1]-6)+' q 5 7 0 10 q -5 -3 0 -10 Z" fill="#7fb8e0" opacity=".85"/>';});
  const bub=(col,pts)=>pts.forEach(p=>{h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" fill="'+col+'" stroke="#fff" stroke-width="1.5" opacity=".92"/>';});
  if(b.soap)bub('#f4fbff',[[-52,-48,8],[-14,-50,9],[4,-22,9],[20,-26,8],[36,-14,9],[44,4,7]]);
  if(b.shampoo)bub('#f7c6dc',[[-40,-56,7],[-24,-52,8],[10,-30,7],[28,-18,9],[48,-6,7],[16,-8,7]]);
  if(b.wrapped)h+='<path d="M-58 2 Q -30 -8 -6 -2 Q 30 -34 62 -8 L 62 42 L -58 42 Z" fill="#9fd3c7" stroke="#7fb8aa" stroke-width="3"/><path d="M-54 22 H58 M-54 32 H58" stroke="#fff" stroke-width="3" opacity=".7"/>';
  C.innerHTML=h;C.setAttribute('transform','translate(300 185) scale('+b.sc.toFixed(3)+')');
  $('#modalBox').querySelectorAll('.bathtools [data-do]').forEach(el=>el.classList.toggle('suggest',el.getAttribute('data-do')===nx));
  const hint=$('#bathHint');if(hint)hint.textContent=forA(bathHint(nx,A.name),A);
}
/* A short effect for each tool: falling drops, rising bubbles, warm air, a sparkle or a heart. */
function bathFx(id){
  const fx=document.getElementById('bathFx');if(!fx||!bath)return;
  const sc=bath.sc,hx=300-30*sc,hy=185-28*sc;let h='';
  if(id==='water'){h+='<path d="M'+(hx-30)+' 40 h60 l-8 16 h-44 Z" fill="#9fb8c4"/>';for(let i=0;i<9;i++)h+='<ellipse class="bfall" style="animation-delay:'+(i%3)*.15+'s" cx="'+(hx-24+i*6)+'" cy="'+(64+(i%2)*8)+'" rx="2.5" ry="5" fill="#5fa3d6"/>';}
  else if(id==='soap'||id==='shampoo'){const col=id==='soap'?'#f4fbff':'#f7c6dc';for(let i=0;i<7;i++)h+='<circle class="brise" style="animation-delay:'+(i*.1).toFixed(1)+'s" cx="'+(hx-30+i*14)+'" cy="'+(hy-20+(i%3)*10)+'" r="'+(5+i%3*2)+'" fill="'+col+'" stroke="#fff" stroke-width="1.5"/>';}
  else if(id==='dry'){h+='<g transform="translate(470 150)"><rect x="-10" y="-14" width="56" height="28" rx="12" fill="#ec8f9f"/><rect x="-26" y="-9" width="20" height="18" rx="4" fill="#d9748a"/><rect x="24" y="10" width="14" height="36" rx="5" fill="#ec8f9f"/></g>';for(let i=0;i<4;i++)h+='<path class="bwind" style="animation-delay:'+(i*.12).toFixed(2)+'s" d="M430 '+(136+i*9)+' q -14 -5 -28 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>';}
  else if(id==='towel')h+='<text class="fx spark" x="'+(hx+70)+'" y="'+(hy-10)+'">✦</text><text class="fx spark" x="'+(hx-40)+'" y="'+(hy-30)+'">✦</text>';
  else if(id==='heart')h+='<text class="fx heart" x="'+(hx+10)+'" y="'+(hy-40)+'">♥</text>';
  const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=h;fx.appendChild(el);setTimeout(()=>el.remove(),1600);
}
function finishBath(){
  const b=bath;if(!b)return;bath=null;
  const s=state,A=b.A,n=A.name,good=BATH_PLANS[b.band].every(x=>bathDone(b,x));
  const clean=(b.done.water?10:0)+(b.done.soap?15:0)+(b.done.shampoo?15:0),coins=good?{dirty:10,grubby:6,clean:2}[b.band]:0;
  if(A.kit){A.k.clean=clamp(A.k.clean+clean);A.k.bond=clamp(A.k.bond+3);}
  else{s.stats.clean=clamp(s.stats.clean+clean);s.stats.bond=clamp(s.stats.bond+3);s.dayBond++;}
  s.money+=coins;s.ap=Math.max(0,s.ap-1);
  const text=forA(good?rnd([n+' had a gentle warm bath and came out fluffy, dry and smelling of meadow flowers.',n+' sat calmly through her bath, then snuggled into the towel like a soft little cloud.'])
    :!b.done.water?n+' sat in the empty tub looking puzzled, then hopped out for a nose rub instead.'
    :b.wet?n+' was carried back still damp'+(b.soap||b.shampoo?' and bubbly':'')+', gave a little shake and dried off in the sun.'
    :n+' had a quick splash and a rub, then sat in the sun washing her ears until her coat was fluffy.',A);
  log(text,'good',true);SFX.sparkle();endPlay();
  render();save();
  openModal('<h2>Bath time</h2><p>'+esc(text)+'</p><p>Clean +'+clean+', trust +3, coins +'+coins+'.</p><div class="row"><button class="btn primary" data-do="close">Back to the yard</button></div>');
}
