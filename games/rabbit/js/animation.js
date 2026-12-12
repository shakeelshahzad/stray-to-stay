'use strict';
/* Rabbit animation: step queues and the actors. */
/* ---------- rabbit animation (visual only, never touches saved state) ---------- */
/* Every rabbit in the yard is an "agent": the main rabbit, each kit, and each rabbit who stayed. */
function mkAgent(o){return Object.assign({x:480,y:380,dir:1,pose:'sit',frame:1,leg:0,hop:0,sx:1,sy:1,rot:0,lift:0,hidden:false,key:'',queue:[],step:null,idleAt:0,ball:null},o);}
const anim=mkAgent({main:true,tagId:'tag-main'});
let kitAg=[],houseAg=[];
const reducedMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let mode='come',sleeping=false;
function kAge(){return state.litter?state.day-state.litter.born:0;}
function agScale(a){
  if(a.main)return STAGES[stageOf(state)].scale*BASE;
  if(a.kit!==undefined){const L=state.litter;if(!L)return .2;const age=state.day-L.born;
    return (age<3?.45:.24+.3*Math.min(age,KIT_DECIDE)/KIT_DECIDE)*BASE*(a.kit===L.runt&&L.runtStr<80?.86:1);}
  const h=state.household[a.h];return STAGES[h?houseStage(h):'adult'].scale*BASE;
}
function agFur(a){if(a.main)return state.fur;if(a.kit!==undefined){const k=state.litter&&state.litter.kittens[a.kit];return k?k.fur:'agouti';}const h=state.household[a.h];return h?h.fur:'agouti';}
function isBean(a){return a.kit!==undefined&&kAge()<3;}
function agOutfit(a){if(a.main)return state.outfit;if(a.kit!==undefined){const k=state.litter&&state.litter.kittens[a.kit];return k&&k.outfit;}const h=state.household[a.h];return h&&h.outfit;}
function agKey(a){return a.pose+'|'+a.frame+'|'+outSig(agOutfit(a))+'|'+(a.main?moodOf(state)+'|'+state.fur+'|'+(!!state.pregnant):agFur(a)+(isBean(a)?'b':''));}
function agInner(a){
  const p=a.pose;
  if(a.main)return rabbitSVG(state.fur,p==='sleep'?'sleep':p==='flop'?'happy':moodOf(state),{pregnant:!!state.pregnant,pose:p,frame:a.frame,outfit:state.outfit});
  if(isBean(a))return beanSVG(a.kit,agFur(a));
  return rabbitSVG(agFur(a),p==='sleep'?'sleep':'happy',{pose:p,frame:a.frame,outfit:agOutfit(a)});
}
function agTransform(a){const sc=agScale(a);return 'translate('+a.x.toFixed(1)+' '+(a.y-40*sc-a.hop-a.lift).toFixed(1)+')'+(a.rot?' rotate('+a.rot.toFixed(1)+')':'')+' scale('+(sc*a.sx*a.dir).toFixed(3)+' '+(sc*a.sy).toFixed(3)+')';}
function agTop(a){if(V3)return a.y-(29*ag3Scale(a)+(a.hop+(a.lift||0))*.56);return a.y-(a.pose==='stand'?200:150)*agScale(a)-a.hop-a.lift;}
function rabbitScale(){return agScale(anim);}
function rabbitTop(){return agTop(anim);}
function enqueueA(a,steps,o){
  if(o&&o.interrupt){a.queue=[];a.step=null;a.hop=0;a.rot=0;a.lift=0;a.sx=a.sy=1;a.hidden=false;
    if(a.main){a.ball=null;hideProp();if(privyShut)setPrivy(true);}}
  a.queue.push.apply(a.queue,steps);
}
function enqueue(steps,o){if(sleeping&&o&&o.interrupt)return;enqueueA(anim,steps,o);}
function syncAgents(s){
  const L=s.litter,n=L?L.kittens.length:0,age=L?s.day-L.born:0,ns=SPOTS.nest;
  if(kitAg.length!==n||(n&&kitAg[0].born!==L.born)){kitAg=[];for(let i=0;i<n;i++)kitAg.push(mkAgent({kit:i,born:L.born,idleAt:performance.now()+i*700}));}
  kitAg.forEach((a,i)=>{a.tagId='tag-k'+i;a.hx=ns.x-(n-1)*11+i*22;a.hy=ns.y-2+(i%2)*6;if(age<3||!a.placed){a.x=a.hx;a.y=a.hy;a.placed=true;a.queue=[];a.step=null;a.pose='sit';a.dir=1;}});
  if(houseAg.length!==s.household.length)houseAg=s.household.map((h,i)=>{const p=randomFloor();return mkAgent({h:i,x:p[0],y:p[1],idleAt:performance.now()+1000+i*900});});
  houseAg.forEach((a,i)=>{a.tagId='tag-h'+i;});
}
const FXCH={heart:'♥',note:'♪',spark:'✦',bang:'!',dirt:'●',leaf:'❧',ask:'?'};
function spawnFx(kind,x,y,n){
  if(V3){const p=projSvg(x,y,0);for(let i=0;i<(n||3);i++)fx3(FXCH[kind]||'✦',kind==='ask'?'bang':kind,p.x+Math.random()*40-20,p.y+Math.random()*10,1800,i*.16);return;}
  const fx=document.getElementById('fx');if(!fx)return;
  for(let i=0;i<(n||3);i++){const el=document.createElementNS(NS,'text');
    el.setAttribute('x',(x+Math.random()*50-25).toFixed(0));el.setAttribute('y',(y+Math.random()*10).toFixed(0));el.setAttribute('class','fx '+(kind==='ask'?'bang':kind));
    el.style.animationDelay=(i*.16)+'s';el.textContent=FXCH[kind]||'✦';fx.appendChild(el);setTimeout(()=>el.remove(),1800);}
}
function spawnLabel(text,x,y){if(V3){const p=projSvg(x,y,0);fx3(esc(text),'label',p.x,p.y,2300);return;}const fx=document.getElementById('fx');if(!fx)return;const el=document.createElementNS(NS,'text');el.setAttribute('x',x.toFixed(0));el.setAttribute('y',y.toFixed(0));el.setAttribute('text-anchor','middle');el.setAttribute('class','fx label');el.textContent=text;fx.appendChild(el);setTimeout(()=>el.remove(),2300);}
function spawnRing(x,y){if(V3){const p=projSvg(x,y,0);fx3('','ring',p.x,p.y,700);return;}const fx=document.getElementById('fx');if(!fx)return;const c=document.createElementNS(NS,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',10);c.setAttribute('class','ring');fx.appendChild(c);setTimeout(()=>c.remove(),700);}
function spawnOverlay(html,ms){if(V3){if(html.indexOf('class="zz"')>=0){const hb=foot('bed'),p=proj(hb.cu,2.4,hb.cv);fx3('z','zz',p.x,p.y,2400);fx3('z','zz',p.x+14,p.y-10,2400,.8);return;}overlaySvg(html,null,null,ms);return;}const o=document.getElementById('overlay');if(!o)return;const g=document.createElementNS(NS,'g');g.innerHTML=html;o.appendChild(g);setTimeout(()=>g.remove(),ms);}
/* something carried across the yard in a little arc: a sack from the shed, a bottle */
function carry(html,from,to,ms){if(V3){overlaySvg(html,from,to,ms);return;}const o=document.getElementById('overlay');if(!o)return;const g=document.createElementNS(NS,'g');g.innerHTML=html;o.appendChild(g);
  const t0=performance.now();(function step(now){const p=Math.min(1,(now-t0)/ms),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    g.setAttribute('transform','translate('+(from.x+(to.x-from.x)*e).toFixed(1)+' '+(from.y+(to.y-from.y)*e-Math.sin(p*Math.PI)*36).toFixed(1)+')');
    if(p<1)requestAnimationFrame(step);else setTimeout(()=>g.remove(),60);})(t0);}
let capT=null;
function cap(text){const c=$('#sceneCap');if(!c)return;c.textContent=text;c.classList.add('show');clearTimeout(capT);capT=setTimeout(()=>c.classList.remove('show'),3600);}
function veil(on){const v=$('#veil');if(v)v.classList.toggle('on',!!on);}
function toyFx(id,cls,ms){if(V3){V3.toyAnim[id]={cls:cls,t0:performance.now(),ms:ms};return;}const el=document.querySelector('#toy-'+id+' .ti');if(!el)return;el.classList.remove(cls);el.getBoundingClientRect();el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),ms);}
function showProp(kind,x,y){
  if(V3){prop3D(kind,x,y);anim.propY=y;return;}
  const p=document.getElementById('prop');if(!p)return;
  p.innerHTML=kind==='bottle'?'<rect x="-8" y="-40" width="16" height="40" rx="5" fill="#fff" stroke="#c9b48e"/><rect x="-6" y="-30" width="12" height="26" rx="3" fill="#f6ecc4"/><rect x="-4" y="-50" width="8" height="12" rx="3" fill="#e9a3ad"/>'
    :kind==='hay'?'<ellipse cx="0" cy="-6" rx="22" ry="9" fill="#e6c966"/><path d="M-16 -8 l -6 -10 M-4 -10 l -2 -12 M8 -10 l 6 -10 M18 -7 l 8 -6" stroke="#cfae4d" stroke-width="3" stroke-linecap="round"/>'
    :'<path d="M-14 -4 L12 -9 Q16 -4 12 1 Z" fill="#e07a2f"/><path d="M12 -4 q 8 -8 12 -6 M12 -4 q 10 0 13 3 M12 -4 q 6 -12 9 -12" stroke="#3f9a3a" stroke-width="3" fill="none" stroke-linecap="round"/>';
  p.setAttribute('transform','translate('+x+' '+y+') scale(.8)');p.style.display='';anim.propY=y;
}
function hideProp(){if(V3)prop3D(null);const p=document.getElementById('prop');if(p)p.style.display='none';anim.propY=-1;}
function rollBall(){const b=anim.ball,to=randomFloor();if(Math.hypot(to[0]-b.x,to[1]-b.y)<120){to[0]=b.x<500?b.x+180:b.x-180;}const c=clampFloor(to[0],to[1]);b.from={x:b.x,y:b.y};b.to={x:c[0],y:c[1]};b.t=0;b.dur=1.4;b.arc=false;b.by=0;}
function throwBall(x,y){const c=clampFloor(x,y);anim.ball={x:anim.x,y:anim.y,from:{x:anim.x,y:anim.y},to:{x:c[0],y:c[1]},t:0,dur:.8,arc:true,h:90,by:0};SFX.whoosh();}
function walkTo(spot,speed){return {t:'walk',x:spot.x,y:spot.y,speed:speed||1};}
function binkySteps(n,quiet){
  const steps=[];let x=anim.x,y=anim.y;
  for(let i=0;i<n;i++){const c=clampFloor(x+(Math.random()<.5?-1:1)*(50+Math.random()*60),y+Math.random()*40-20);x=c[0];y=c[1];steps.push({t:'jump',x:x,y:y,h:80,ms:560,twist:i%2?1:-1,quiet:quiet});}
  return steps;
}
function tunnelSteps(){
  const p=SPOTS.post,d=.7*58,fromLeft=anim.x<p.x;
  const a={x:p.x+(fromLeft?-d:d),y:p.y+4},b={x:p.x+(fromLeft?d:-d),y:p.y+4};
  return [walkTo(a,2),{t:'fn',fn:()=>{anim.hidden=true;SFX.rustle();}},{t:'wait',ms:900},{t:'fn',fn:()=>{anim.x=b.x;anim.y=b.y;anim.dir=fromLeft?-1:1;anim.hidden=false;SFX.pop();spawnFx('spark',b.x,b.y-30,3);}},{t:'jump',h:50,ms:480,twist:fromLeft?-1:1,quiet:true,x:b.x+(fromLeft?50:-50),y:b.y+14}];
}
/* the privy: she hops in, the door swings shut, and opens again when she is done */
function privySteps(){
  const d=RSPOT.litter,out=[RSPOT.privyOut.x,RSPOT.privyOut.y];
  return [walkTo(d,1.2),{t:'fn',fn:()=>{anim.hidden=true;setPrivy(false);SFX.door();cap('The privy door swings shut behind her. Some things are private.');}},
    {t:'wait',ms:2800,on:()=>setTimeout(()=>SFX.dig(),700)},
    {t:'fn',fn:()=>{setPrivy(true);SFX.door();anim.hidden=false;anim.dir=-1;}},{t:'walk',x:out[0],y:out[1],speed:1.4},{t:'wait',ms:900,pose:'stand',on:()=>SFX.sniff()}];
}
function toySteps(id){
  const t=toyPos(id),n=state.name;
  switch(id){
    case 'teddy':return [walkTo({x:t.x+34,y:t.y+4},1.3),{t:'wait',ms:400,dir:1,on:()=>toyFx('teddy','wob',1800)},{t:'wait',ms:300,sy:.9,dir:1},{t:'wait',ms:4200,pose:'flop',dir:1,on:()=>{cap(n+' snuggles up against her teddy bear.');SFX.purr(2600);spawnFx('heart',t.x+20,t.y-50,4);}}];
    case 'fish':return [walkTo({x:t.x+30,y:t.y+2},1.6),{t:'wait',ms:600,dir:1,bob:true,on:()=>SFX.rustle()},{t:'fn',fn:()=>{toyFx('fish','toss',900);SFX.whoosh();cap(n+' grabs the felt fish in her teeth and flings it over her shoulder.');}},{t:'jump',h:60,ms:520,twist:1,quiet:true},{t:'wait',ms:900,pose:'stand',on:()=>SFX.honk()}];
    case 'giraffe':return [walkTo({x:t.x+32,y:t.y+4},1.2),{t:'wait',ms:700,dir:1,on:()=>{toyFx('giraffe','wob',1800);SFX.sniff();}},{t:'wait',ms:2200,pose:'stand',dir:1,on:()=>cap(n+' stands up tall next to the giraffe. Still shorter. She checks again.')},{t:'wait',ms:500,dir:1},{t:'wait',ms:1600,pose:'stand',dir:1}];
    case 'carrot':return [walkTo({x:t.x+36,y:t.y+2},1.4),{t:'wait',ms:2600,pose:'dig',dir:1,dirt:true,on:()=>{toyFx('carrot','shake',1800);SFX.dig();cap(n+' digs at the giant carrot. It will not come up. She digs harder.');}},{t:'wait',ms:900,pose:'stand',dir:1}];
    case 'jingle':return [walkTo({x:t.x-26,y:t.y+2},1.4),{t:'wait',ms:300,dir:-1},{t:'fn',fn:()=>{toyFx('jingle','roll',1600);SFX.bell();cap(n+' noses the jingle ball. It rolls, it rings, she chases it.');}},{t:'walk',x:t.x+20,y:t.y+4,speed:2.2},{t:'wait',ms:400,dir:-1,on:()=>SFX.bell()},{t:'walk',x:t.x-20,y:t.y+2,speed:2},{t:'jump',h:40,ms:420,twist:-1,quiet:true}];
    case 'castle':{const door=P(CASTLE.u+CASTLE.w+.35,CASTLE.v+.55),top=P(CASTLE.u+.55,CASTLE.v+.6),out=P(CASTLE.u+CASTLE.w+1,CASTLE.v+1.5);
      return [walkTo({x:door[0],y:door[1]},1.4),{t:'fn',fn:()=>{anim.hidden=true;SFX.rustle();cap(n+' dives into the cardboard castle...');toyFx('castle','shake',1200);}},{t:'wait',ms:1300},
        {t:'fn',fn:()=>{anim.x=top[0];anim.y=top[1]+8;anim.hidden=false;anim.dir=-1;SFX.pop();cap('...and pops up out of the tower, ears first.');spawnFx('spark',top[0],top[1]-70,3);}},
        {t:'wait',ms:1500,pose:'stand',lift:CASTLE.h-6,dir:-1},{t:'jump',x:out[0],y:out[1],h:24,ms:620,quiet:true,on:()=>SFX.boing()},{t:'wait',ms:600,on:()=>SFX.land()}];}
  }
  return [];
}
function ownedToys(){return TOY_KEYS.filter(k=>state.toys&&state.toys[k]);}
const LESSONS={
  dig:{cap:n=>n+' shows the kits how to dig. They copy her, mostly in the wrong place.',mom:()=>[{t:'wait',ms:2600,pose:'dig',dirt:true,on:()=>SFX.dig()}],kid:()=>[{t:'wait',ms:1900,pose:'dig',dirt:true}]},
  stand:{cap:n=>n+' stands up tall to watch for hawks. One by one, the kits stand up too.',mom:()=>[{t:'wait',ms:2600,pose:'stand',on:()=>SFX.sniff()}],kid:()=>[{t:'wait',ms:1800,pose:'stand'}]},
  binky:{cap:n=>n+' does a binky. The kits try. One of them falls over.',mom:()=>[{t:'jump',h:80,ms:560,twist:1,quiet:true},{t:'wait',ms:500},{t:'jump',h:80,ms:560,twist:-1,quiet:true}],kid:(i,n)=>i===n-1?[{t:'jump',h:50,ms:480,twist:1,quiet:true},{t:'wait',ms:1300,pose:'flop'}]:[{t:'jump',h:60,ms:480,twist:i%2?1:-1,quiet:true},{t:'wait',ms:300},{t:'jump',h:50,ms:460,twist:i%2?-1:1,quiet:true}]},
  groom:{cap:n=>n+' washes her face. The kits wash theirs, very seriously.',mom:()=>[{t:'wait',ms:2600,pose:'groom'}],kid:()=>[{t:'wait',ms:1900,pose:'groom'}]}
};
function kitName(a){const k=state.litter&&state.litter.kittens[a.kit];return k&&k.name?k.name:'the smallest';}
function motherSteps(act){
  const s=state,n=s.name,age=kAge();
  switch(act){
    case 'nurse':
      if(age<3)return [walkTo(RSPOT.nest),{t:'wait',ms:3800,dir:1,bob:true,on:()=>{cap(n+' feeds the kits. Rabbit mothers only nurse twice a day.');SFX.kitSqueak();}}];
      return [walkTo(RSPOT.nest),{t:'fn',fn:()=>{cap(n+' lies down by the nest and the kits pile in to feed.');SFX.kitSqueak();
        kitAg.forEach((k,i)=>enqueueA(k,[{t:'walk',x:anim.x-34+i*13,y:anim.y+5+(i%2)*5,speed:1.6},{t:'wait',ms:3400,dir:1,bob:true}],{interrupt:true}));}},
        {t:'wait',ms:4200,dir:1,sy:.92,sx:1.05,on:()=>setTimeout(()=>SFX.kitHonk(),1500)},{t:'fn',fn:()=>spawnFx('heart',anim.x,rabbitTop(),3)}];
    case 'groomkit':{if(!kitAg.length)return [];const k=rnd(kitAg);
      return [{t:'fn',fn:()=>enqueueA(k,[{t:'wait',ms:7000,dir:-1}],{interrupt:true})},{t:'walk',x:k.x+40,y:k.y+2,speed:1.3},
        {t:'fn',fn:()=>{anim.dir=1;cap(n+' washes '+kitName(k)+'\'s ears. '+kitName(k)+' holds very still.');enqueueA(k,[{t:'wait',ms:3000,dir:-1,sy:.88,sx:1.08}],{interrupt:true});}},
        {t:'wait',ms:2800,pose:'groom',dir:1},{t:'fn',fn:()=>{spawnFx('heart',k.x,agTop(k),2);SFX.kitHonk();}}];}
    case 'chasekits':{const ps=[randomFloor(),randomFloor(),randomFloor()];
      return [{t:'fn',fn:()=>{cap('Follow the leader. '+n+' runs a lap of the yard and the kits pour after her.');
        kitAg.forEach((k,i)=>enqueueA(k,[{t:'wait',ms:200+i*260}].concat(ps.map(p=>({t:'walk',x:p[0]+(i%2?16:-16),y:p[1]+8+i*3,speed:2.3}))).concat([{t:'jump',h:60,ms:460,twist:1,quiet:true}]),{interrupt:true}));}}]
        .concat(ps.map(p=>({t:'walk',x:p[0],y:p[1],speed:1.9}))).concat([{t:'wait',ms:900,pose:'stand',on:()=>SFX.kitSqueak()}]);}
    case 'teach':{const L=rnd(Object.keys(LESSONS)),ls=LESSONS[L];
      return [{t:'fn',fn:()=>{cap(ls.cap(n));const cnt=kitAg.length;
        kitAg.forEach((k,i)=>{const side=i%2?1:-1,tx=anim.x+side*(46+Math.floor(i/2)*22),ty=anim.y+14+(i%3)*8;
          enqueueA(k,[{t:'walk',x:tx,y:ty,speed:1.7},{t:'wait',ms:1500+i*180,dir:tx<anim.x?-1:1}].concat(ls.kid(i,cnt)),{interrupt:true});});}},
        {t:'wait',ms:900}].concat(ls.mom()).concat([{t:'wait',ms:1600,on:()=>{SFX.kitHonk();}}]);}
  }
  return [];
}
function pickActivity(){
  const s=state,st=stageOf(s),m=moodOf(s);
  let w;
  if(m==='sick')w=[['sit',3],['sleep',4],['hop',1]];
  else if(s.litter){const age=kAge();
    w=[['sit',1],['sleep',1],['hop',1.5],['groom',1.5],['stand',1.5],['drink',s.stats.water>25?1:0],['eat',s.stats.food>25?1:0],['privy',.6],
      ['nurse',age<WEANING?(age<3?2.5:2):0],['nestvisit',age<6?1.5:0],['groomkit',age>=3?2:0],['chasekits',age>=6?2:0],['teach',age>=6?2.4:0]];}
  else{
    w=[['sit',2],['hop',3],['sleep',(s.stats.fun<30?1:1.5)+(s.pregnant?2:0)+(s.ap===0?2:0)],['drink',s.stats.water>25?1.2:0],['eat',s.stats.food>25?1.5:0],['play',st==='kit'?1:2],['stand',2.2],['groom',2.2],['dig',st==='kit'?.4:1.6],['privy',1],
      ['flop',m==='happy'?2.2:.3],['binky',(m==='happy'?2.6:m==='ok'?.9:0)*(st==='junior'?1.6:1)*(s.pregnant?.3:1)],['thump',m==='sad'?4:0],['toy',ownedToys().length?2.6:0]];
    if(st==='junior'||st==='young')w.push(['zoom',1.5]);
    if(s.post)w.push(['tunnel',2]);
    if(s.pregnant)w.push(['nestvisit',3]);
  }
  const tot=w.reduce((a,x)=>a+x[1],0);let r=Math.random()*tot;
  for(const x of w){r-=x[1];if(r<=0)return x[0];}
  return 'sit';
}
function randomSteps(){
  const act=pickActivity();
  switch(act){
    case 'hop':{const p=randomFloor();return [{t:'walk',x:p[0],y:p[1]}];}
    case 'zoom':{const a=randomFloor(),b=randomFloor(),c=randomFloor();return [{t:'walk',x:a[0],y:a[1],speed:3.2},{t:'walk',x:b[0],y:b[1],speed:3.2},{t:'walk',x:c[0],y:c[1],speed:3.2}].concat(binkySteps(1,true));}
    case 'drink':return [walkTo(RSPOT.drink),{t:'wait',ms:2500,dir:1,bob:true}];
    case 'eat':return [walkTo(RSPOT.eat),{t:'wait',ms:2800,dir:1,bob:true,on:()=>SFX.munch(6)}];
    case 'sleep':return [walkTo(bedSpot()),{t:'wait',ms:7000+Math.random()*7000,pose:'sleep'}];
    case 'tunnel':return tunnelSteps();
    case 'privy':return privySteps();
    case 'toy':return toySteps(rnd(ownedToys()));
    case 'stand':return [{t:'wait',ms:2400,pose:'stand',on:()=>SFX.sniff()}];
    case 'groom':return [{t:'wait',ms:2800,pose:'groom'}];
    case 'dig':return [{t:'wait',ms:2200,pose:'dig',dirt:true,on:()=>SFX.dig()}];
    case 'flop':return [{t:'wait',ms:500,sy:.9},{t:'wait',ms:5000+Math.random()*3000,pose:'flop'}];
    case 'binky':return binkySteps(1+Math.floor(Math.random()*2),true);
    case 'thump':return [{t:'wait',ms:1300,thump:true,on:()=>{SFX.thump();spawnFx('bang',anim.x,rabbitTop(),1);}}];
    case 'nestvisit':return [walkTo(RSPOT.nest),{t:'wait',ms:2600,dir:1,pose:state.pregnant?'dig':'sit',dirt:!!state.pregnant,bob:!state.pregnant}];
    case 'play':return [{t:'fn',fn:()=>{anim.ball={x:anim.x,y:anim.y,t:1,by:0};rollBall();}},{t:'chase',n:0}];
    case 'nurse':case 'groomkit':case 'chasekits':case 'teach':{const st=motherSteps(act);if(st.length)return st;break;}
  }
  return [{t:'wait',ms:2000+Math.random()*3000}];
}
/* kits: pink beans in the nest, then wobbly explorers, then popcorn-jumping bunnies */
function kitSteps(a){
  const age=kAge(),ns=SPOTS.nest,r=Math.random();
  if(age<6){
    if(r<.35){const p=nearPoint(ns.x,ns.y+6,60);return [{t:'walk',x:p[0],y:p[1],speed:.6}];}
    if(r<.55)return [{t:'wait',ms:2500,pose:'groom'}];
    if(r<.75)return [{t:'walk',x:a.hx,y:a.hy,speed:.6},{t:'wait',ms:5000,pose:'sleep'}];
    return [{t:'wait',ms:1500+Math.random()*2000}];
  }
  if(r<.12)return [{t:'jump',h:70,ms:460,twist:chance(.5)?1:-1,quiet:true}];
  if(r<.32){const p=chance(.6)?nearPoint(anim.x,anim.y,150):randomFloor();return [{t:'walk',x:p[0],y:p[1],speed:1.1}];}
  if(r<.45&&kitAg.length>1){const o=rnd(kitAg.filter(k=>k!==a));return [{t:'follow',who:o,ms:2600,speed:2.2,off:18},{t:'jump',h:40,ms:380,twist:1,quiet:true}];}
  if(r<.55)return [{t:'wait',ms:2000,pose:'stand'}];
  if(r<.66)return [{t:'wait',ms:2200,pose:'groom'}];
  if(r<.76)return [{t:'wait',ms:5000+Math.random()*4000,pose:'sleep'}];
  if(r<.86&&age>=WEANING)return [{t:'walk',x:RSPOT.eat.x+8+Math.random()*24,y:RSPOT.eat.y+Math.random()*14,speed:1},{t:'wait',ms:2400,dir:1,bob:true}];
  return [{t:'wait',ms:1500+Math.random()*2500}];
}
/* the rabbits who stayed live their own lives in the yard */
function houseSteps(a){
  const r=Math.random();
  if(r<.3){const p=randomFloor();return [{t:'walk',x:p[0],y:p[1],speed:.9+Math.random()*.6}];}
  if(r<.4)return [{t:'jump',h:70,ms:520,twist:chance(.5)?1:-1,quiet:true}];
  if(r<.5)return [{t:'follow',who:anim,ms:2800,speed:1.6,off:40}];
  if(r<.6)return [{t:'wait',ms:2400,pose:'groom'}];
  if(r<.7)return [{t:'wait',ms:2200,pose:'stand'}];
  if(r<.8)return [{t:'wait',ms:6000+Math.random()*5000,pose:chance(.5)?'flop':'sleep'}];
  if(r<.84)return [{t:'walk',x:RSPOT.drink.x+20,y:RSPOT.drink.y+10,speed:1},{t:'wait',ms:2200,dir:1,bob:true}];
  if(r<.92)return [{t:'walk',x:RSPOT.eat.x+22,y:RSPOT.eat.y+12,speed:1},{t:'wait',ms:2600,dir:1,bob:true}];
  if(r<.96){const toys=ownedToys().filter(t=>t!=='castle');if(toys.length){const t=rnd(toys),p=toyPos(t);return [{t:'walk',x:p.x+24,y:p.y+4,speed:1.6},{t:'fn',fn:()=>toyFx(t,t==='jingle'?'roll':'wob',1400)},{t:'jump',h:60,ms:460,twist:1,quiet:true}];}}
  return [{t:'wait',ms:2000+Math.random()*3000}];
}
function beginStep(a,st,now){
  st.t0=now;a.hop=0;a.rot=0;a.sx=a.sy=1;
  if(st.t==='jump'){st.l0=a.lift;}a.lift=st.lift||0;
  if(st.t==='walk'||st.t==='chase'||st.t==='catch'||st.t==='follow'){a.pose='hop';a.frame=1;}
  else if(st.t==='wait'){a.pose=st.pose||'sit';if(st.dir)a.dir=st.dir;if(st.sx)a.sx=st.sx;if(st.sy)a.sy=st.sy;}
  else if(st.t==='jump'){a.pose='hop';a.frame=0;st.x0=a.x;st.y0=a.y;if(st.x!==undefined&&Math.abs(st.x-a.x)>2)a.dir=st.x<a.x?1:-1;if(!st.quiet&&a.main)SFX.boing();}
  if(st.on)st.on();
}
function finishStep(a){const st=a.step;a.step=null;a.rot=0;if(a.pose==='hop'){a.pose='sit';a.hop=0;}if(st&&st.after)st.after();if(!a.queue.length)a.idleAt=performance.now()+(a.main?1500:1200)+Math.random()*2500;}
/* rabbits do not walk, they hop: each stride is a little arc with a stretch in the air */
function moveToward(a,tx,ty,speed,dt){
  const sc=agScale(a),dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy),sp=(64*sc+44)*speed*1.5;
  if(dist<=sp*dt+.5){a.x=tx;a.y=ty;a.hop=0;a.frame=1;return true;}
  a.x+=dx/dist*sp*dt;a.y+=dy/dist*sp*dt;if(Math.abs(dx)>4)a.dir=dx<0?1:-1;
  a.leg+=dt*(2.3+speed*.9);const h=Math.abs(Math.sin(a.leg*Math.PI));a.hop=h*(13+speed*3)*sc*1.4;a.frame=h>.32?0:1;return false;
}
function runStep(a,st,now,dt){
  const sc=agScale(a);
  switch(st.t){
    case 'walk':if(moveToward(a,st.x,st.y===undefined?a.y:st.y,st.speed||1,dt))finishStep(a);break;
    case 'follow':{const w=st.who,off=st.off||20;moveToward(a,w.x+(w.x>a.x?-off:off),w.y+4,st.speed||1.6,dt);if(now-st.t0>(st.ms||2500))finishStep(a);break;}
    case 'wait':{const el=now-st.t0;
      if(st.bob)a.sy=(st.sy||1)*(.95+.04*Math.sin(el/70));
      if(st.thump){a.hop=Math.max(0,5*sc*Math.sin(el/45));}
      if(st.dirt&&el-(st.ld||0)>320){st.ld=el;spawnFx('dirt',a.x-a.dir*30*sc,a.y-6,2);}
      if(el>=st.ms)finishStep(a);break;}
    case 'jump':{const p=Math.min(1,(now-st.t0)/(st.ms||600));const tx=st.x===undefined?st.x0:st.x,ty=st.y===undefined?st.y0:st.y;a.x=st.x0+(tx-st.x0)*p;a.y=st.y0+(ty-st.y0)*p;a.hop=4*((st.h||60)*sc+16)*p*(1-p)+(st.l0||0)*(1-p);
      a.frame=p>.88?1:0;
      if(st.twist){a.rot=Math.sin(p*Math.PI)*34*st.twist;if(p>.5&&!st.flipped){st.flipped=true;a.dir=-a.dir;}}
      if(p>=1){a.hop=0;a.rot=0;if(!st.quiet&&a.main)SFX.land();finishStep(a);}break;}
    case 'chase':{const b=a.ball;if(!b){finishStep(a);break;}
      if(moveToward(a,b.x+(b.x>a.x?-30*sc:30*sc),b.y,1.8,dt)){
        const n=(st.n||0)+1;
        if(n<3)a.queue.unshift({t:'jump',h:22,ms:380,quiet:true,on:()=>{SFX.pop();rollBall();}},{t:'chase',n:n});
        else a.queue.unshift({t:'jump',h:22,ms:380,quiet:true,on:()=>{SFX.pop();rollBall();}},{t:'wait',ms:1200,after:()=>{a.ball=null;}});
        finishStep(a);}
      break;}
    case 'catch':{const b=a.ball;if(!b){finishStep(a);break;}
      const reached=moveToward(a,b.to.x+(b.to.x>a.x?-26*sc:26*sc),b.to.y,2.4,dt);
      if(reached&&b.t>=1){a.queue.unshift({t:'jump',h:44,ms:480,twist:1,quiet:true,on:()=>{SFX.pop();spawnFx('heart',b.to.x,rabbitTop(),3);}},{t:'wait',ms:700,on:()=>SFX.honk(),after:()=>{a.ball=null;}});finishStep(a);}
      break;}
    case 'fn':st.fn();finishStep(a);break;
    default:finishStep(a);
  }
}
function stepAgent(a,now,dt,gen){
  if(!a.step){if(a.queue.length){a.step=a.queue.shift();beginStep(a,a.step,now);}else if(now>=a.idleAt){const st=gen();enqueueA(a,st.length?st:[{t:'wait',ms:1500}]);}}
  if(a.step)runStep(a,a.step,now,dt);
}
function drawAgent(a,el){if(!el)return;el.style.display=a.hidden?'none':'';el.setAttribute('transform',agTransform(a));const key=agKey(a);if(key!==a.key){a.key=key;el.innerHTML=agInner(a);}
}
function agentOfEl(el){if(el.id==='rabbitG')return anim;if(el.id.slice(0,3)==='kit')return kitAg[+el.getAttribute('data-k')];if(el.id.slice(0,2)==='hb')return houseAg[+el.getAttribute('data-h')];return null;}
function sortFloor(){
  const fl=document.getElementById('floor');if(!fl)return;
  const kids=Array.prototype.slice.call(fl.children);
  const yOf=el=>{const a=el.id?agentOfEl(el):null;if(a)return a.y+.01;return el.id==='ball'?(anim.ball?anim.ball.y:-1):el.id==='prop'?anim.propY:+el.getAttribute('data-y');};
  const sorted=kids.slice().sort((p,q)=>yOf(p)-yOf(q));
  for(let i=0;i<kids.length;i++)if(kids[i]!==sorted[i]){sorted.forEach(el=>fl.appendChild(el));return;}
}
/* now and then, a rabbit sound of its own: small and high for kits, soft honks and sniffs for grown rabbits */
function ambient(){
  const s=state,r=Math.random();
  if(kitAg.length&&r<.45){if(chance(.55))SFX.kitSqueak();else SFX.kitHonk();return;}
  if(houseAg.length&&r<.6){SFX.honk(.9+Math.random()*.2);return;}
  const m=moodOf(s),pick=rnd(m==='sad'||m==='sick'?['thump','sniff','grunt']:m==='happy'?['honk','honk','purr','sniff','munch']:['honk','sniff','sniff','munch']);
  if(pick==='purr')SFX.purr(900);else if(pick==='munch')SFX.munch(5);else SFX[pick]();
  if(chance(.3)){if(s.ap===0)SFX.cricket();else SFX.chirp();}
}
let lastTick=0,ambAt=0,layoutTagsLater=false;
/* name tags: start just above each head, then step up past any tag already placed, so huddled kits stay readable */
const tagW={};
function layoutTags(){
  const list=[];
  const add=a=>{const t=a.tagId&&document.getElementById(a.tagId);if(!t)return;if(a.hidden||!t.textContent){t.style.display='none';return;}t.style.display='';
    list.push({t:t,x:a.x,y:isBean(a)?a.y-12:agTop(a)-4,w:(tagW[t.id+t.textContent]||(tagW[t.id+t.textContent]=t.getComputedTextLength()||t.textContent.length*9))+10});};
  add(anim);kitAg.forEach(add);houseAg.forEach(add);
  list.sort((p,q)=>q.y-p.y);
  const placed=[];
  list.forEach(L=>{let y=L.y,g=0;while(g++<14&&placed.some(P=>Math.abs(P.x-L.x)<(P.w+L.w)/2&&Math.abs(P.y-y)<21))y-=21;
    placed.push({x:L.x,y:y,w:L.w});L.t.setAttribute('x',L.x.toFixed(1));L.t.setAttribute('y',y.toFixed(1));});
}
function tick(now){
  requestAnimationFrame(tick);
  if(!state||state.phase!=='home')return;
  const g=document.getElementById('rabbitG');if(!g&&!V3)return;
  const dt=Math.min(.05,(now-lastTick)/1000)||0;lastTick=now;
  musicTick(dt);
  if(walk3){walkFrame(now);return;}/* on a 3D walk the yard stands still and only the walk is drawn */
  const a=anim;
  if(actx&&now>ambAt){if(ambAt&&!$('#modal').classList.contains('open')&&!sleeping)ambient();ambAt=now+9000+Math.random()*14000;}
  const ballEl=document.getElementById('ball');
  if(a.ball){const b=a.ball;
    if(b.t<1){b.t=Math.min(1,b.t+dt/(b.dur||1.4));const e=b.arc?b.t:1-Math.pow(1-b.t,3);b.x=b.from.x+(b.to.x-b.from.x)*e;b.y=b.from.y+(b.to.y-b.from.y)*e;b.by=b.arc?4*(b.h||0)*b.t*(1-b.t):0;if(b.t>=1&&b.arc){b.arc=false;SFX.land();}}
    if(ballEl){ballEl.style.display='';ballEl.setAttribute('transform','translate('+b.x.toFixed(1)+' '+(b.y-9-(b.by||0)).toFixed(1)+') scale(.8) rotate('+(b.x*4).toFixed(0)+')');}}
  else if(ballEl)ballEl.style.display='none';
  if(reducedMotion){a.pose=sleeping?'sleep':'sit';a.hop=0;a.rot=0;a.hidden=false;if(!sleeping){a.queue=[];a.step=null;}else stepAgent(a,now,dt,()=>[]);}
  else{
    stepAgent(a,now,dt,randomSteps);
    const bean=kAge()<3;
    kitAg.forEach(k=>{if(bean){k.queue=[];k.step=null;return;}stepAgent(k,now,dt,()=>kitSteps(k));});
    houseAg.forEach(h=>stepAgent(h,now,dt,()=>houseSteps(h)));
  }
  if(V3){if(state.event)eventFrame(now);frame3D(now,dt);return;}
  drawAgent(a,g);layoutTagsLater=true;
  kitAg.forEach((k,i)=>drawAgent(k,document.getElementById('kit'+i)));
  houseAg.forEach((h,i)=>drawAgent(h,document.getElementById('hb'+i)));
  sortFloor();
  layoutTags();
}

