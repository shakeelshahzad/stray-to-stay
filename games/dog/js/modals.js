'use strict';
/* Pop-up windows, the treat mini-game and the intro screen. */
/* ---------- modals ---------- */
let modalHandlers={};
function openModal(html,handlers){html=subjSex()==='boy'?html.replace(/(<span class="sex[^"]*">[^<]*<\/span>)|>([^<]+)(?=<)/g,(m,keep,x)=>keep?keep:'>'+forSex(x,'boy')):html;clearTimeout(G3.endT);closeRing();closeDogMenu();modalHandlers=handlers||{};$('#modalBox').classList.toggle('wide',/id="(walkStage|strStage|visitStage|bathStage)"/.test(html));$('#modalBox').innerHTML=html;$('#modal').classList.add('open');const b=$('#modalBox button');if(b)b.focus();}
function closeModal(){$('#modal').classList.remove('open');$('#modalBox').innerHTML='';modalHandlers={};if(state&&state.__real){clearTimeout(G3.endT);G3.endT=setTimeout(endSubject,0);}}
$('#modalBox').addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');if(!el)return;
  const k=el.getAttribute('data-do');
  if(k==='close'){closeModal();render();save();return;}
  if(modalHandlers[k])modalHandlers[k](el);
});

function discount(s){return Math.min(.25,Math.floor((s.friendship||0)/20)*.05);}
function priceOf(s,p){return Math.max(1,Math.round(p*(1-discount(s))));}
function openShop(){
  const s=state;if(s.phase!=='home')return;
  const kf=s.kitchen.food,km=s.kitchen.milk;
  const sections=[
    ['For the kitchen',[
      {k:'milk1',name:'Puppy milk, 1 bottle',sub:'For babies under 2 months.',price:5,off:km+1>MILK_CAP,full:'Shelf full',fx:()=>{s.kitchen.milk+=1;}},
      {k:'milk6',name:'Crate of puppy milk, 6 bottles',sub:'4 coins a bottle.',price:24,off:km+6>MILK_CAP,full:'No room',fx:()=>{s.kitchen.milk+=6;}},
      {k:'food5',name:'Bag of dog food, 5 meals',sub:'3 coins a meal. For dogs 2 months and up.',price:15,off:kf+5>KITCHEN_CAP,full:'Kitchen full',fx:()=>{s.kitchen.food+=5;}},
      {k:'food15',name:'Big sack, 15 meals',sub:'2.6 coins a meal.',price:39,off:kf+15>KITCHEN_CAP,full:'No room',fx:()=>{s.kitchen.food+=15;}},
      {k:'food30',name:'Wholesale crate, 30 meals',sub:'2.3 coins a meal. Fills most of the cupboard.',price:70,off:kf+30>KITCHEN_CAP,full:'No room',fx:()=>{s.kitchen.food+=30;}},
      {k:'treats',name:'Jar of treats, 5',sub:'A quick way to win trust.',price:9,fx:()=>{s.inv.treats+=5;}}
    ]],
    ['Toys',TOY_KEYS.map(t=>({k:'toy_'+t,name:TOYS[t].name,sub:s.toys[t]?'In the toy box.':TOYS[t].sub,price:TOYS[t].price,off:!!s.toys[t],full:'Owned',
      fx:()=>{s.toys[t]=true;log('A new toy: the '+TOYS[t].name.toLowerCase()+'. '+s.name+' carries it straight to the middle of the rug.','good');}}))],
    ['For the home',[
      {k:'bed',name:(s.bed||0)===0?'Cosy round bed':(s.bed===1?'Plush bed with a pillow':'Her bed'),sub:(s.bed||0)===0?'Replaces the cardboard box. Better sleep: health and fun +3 every night.':s.bed===1?'Deep and soft. Health and fun +6 every night.':'As good as a bed gets.',price:(s.bed||0)===0?40:90,fx:()=>{s.bed=(s.bed||0)+1;log(s.bed===1?'A proper bed. '+s.name+' sniffs every inch of it, then sleeps in the box it came in. By evening she has moved in.':'The plush bed arrives. '+s.name+' sinks into it and does not surface until dinner.','good');},off:(s.bed||0)>=2,full:'Done'},
      {k:'litter',name:(s.litterLvl||0)===0?'Dog flap':(s.litterLvl===1?'Garden run':'Toilet corner'),sub:(s.litterLvl||0)===0?'She can let herself out. The room stays clean longer.':s.litterLvl===1?'A fenced patch of grass out back. The room stays clean much longer.':'Nothing better exists.',price:(s.litterLvl||0)===0?35:120,fx:()=>{s.litterLvl=(s.litterLvl||0)+1;log(s.litterLvl===1?'A dog flap in the back door. '+s.name+' goes through it eleven times in a row, just because she can.':'A fenced run on the grass. '+s.name+' patrols the whole fence line, then lies down in the middle of it, satisfied.','good');},off:(s.litterLvl||0)>=2,full:'Done'},
      {k:'post',name:'Chew bone and squeaky toy',sub:s.post?'Already in the corner.':'Something to chew that is not the furniture. Boredom builds slower.',price:30,fx:()=>{s.post=true;log('A chew bone goes in the corner. The chair legs breathe a sigh of relief.','good');},off:!!s.post,full:'Owned'},
      {k:'kbed',name:'Puppy nest basket',sub:s.kittenBed?'Ready and waiting.':'For when puppies come. Keeps them warm and the nest cleaner.',price:45,fx:()=>{s.kittenBed=true;log('A lined basket for puppies, stored in the cupboard for now.','good');},off:!!s.kittenBed,full:'Owned'}
    ]]
  ];
  const h={},dc=discount(s);
  let html='<h2>Corner shop</h2><p>You have <b>'+s.money+'</b> coins. Kitchen stock: '+kf+' of '+KITCHEN_CAP+' meals, '+km+' of '+MILK_CAP+' milk.'+(dc?' Your friends get you a '+Math.round(dc*100)+'% discount.':'')+'</p>';
  sections.forEach(sec=>{html+='<h3 class="shophead">'+sec[0]+'</h3>';sec[1].forEach(it=>{const p=priceOf(s,it.price);
    html+='<div class="item"><div>'+it.name+'<small>'+it.sub+'</small></div><div class="row" style="margin:0"><span class="price">'+(it.off?it.full:p)+'</span><button class="btn" data-do="'+it.k+'"'+(it.off||s.money<p?' disabled':'')+'>Buy</button></div></div>';
    h[it.k]=()=>{if(s.money<p||it.off)return;s.money-=p;it.fx();save();const sc=$('#modalBox').scrollTop;openShop();$('#modalBox').scrollTop=sc;SFX.jingle();};});
    if(sec[0]!=='Toys')return;
    /* clothes: each design is bought once per size, and every dog of that size can wear it */
    html+='<h3 class="shophead">Clothes</h3><p class="small">Small: under 6 months. Medium: 6 to 11 months. Large: a year and up.</p>';
    Object.keys(WEAR_PRICE).forEach(k=>{const p=priceOf(s,WEAR_PRICE[k]);
      html+='<div class="item clothes"><div>'+WWEAR[k]+'</div><span class="price">'+p+'</span><div class="swrow">'+SIZE_KEYS.map(z=>{const has=s.clothes[z].indexOf(k)>-1;
        return '<button class="btn sw'+(has?' on':'')+'" data-do="cl_'+k+'_'+z+'"'+(has||s.money<p?' disabled':'')+'>'+(has?'✓ ':'')+SIZE_LABEL[z]+'</button>';}).join('')+'</div></div>';
      SIZE_KEYS.forEach(z=>{h['cl_'+k+'_'+z]=()=>{const a=s.clothes[z];if(a.indexOf(k)>-1||s.money<p)return;s.money-=p;a.push(k);
        log('A '+SIZE_LABEL[z].toLowerCase()+' '+WWEAR[k].toLowerCase()+' from the corner shop. It is folded in the wardrobe, ready to wear.','good');save();const sc=$('#modalBox').scrollTop;openShop();$('#modalBox').scrollTop=sc;SFX.jingle();};});});});
  html+='<div class="row"><button class="btn primary" data-do="close">Back home</button></div>';
  openModal(html,h);
}
function openVet(){
  const s=state,st=stageOf(s);
  const services=[
    {k:'check',name:'Check-up',sub:s.sick?'Treats her illness. Health +30.':'Health +30.',price:40,ok:true,
     fx:()=>{s.sick=false;s.health=clamp(s.health+30);log('Dr. Mensah listens to '+s.name+"'s chest, checks her ears and teeth, and sends you home with a clean bill. 40 coins.");}},
    {k:'vax',name:'Puppy vaccine',sub:s.vaccinated?'Done.':st==='baby'?'From 2 months old.':'Protects her from the cough going round.',price:30,ok:!s.vaccinated&&st!=='baby',
     fx:()=>{s.vaccinated=true;missionEvent('vax');log(s.name+' gets her vaccine. One offended yelp, then a treat, then she forgives you. 30 coins.','good');}},
    {k:'spay',name:s.sex==='boy'?'Neuter':'Spay',sub:s.spayed?'Done.':(st==='baby'||st==='kitten')?'From 6 months old.':s.pregnant?'Not while she is expecting.':s.litter?'Not while she is nursing.':'Permanent. No more litters, and fewer health risks for her.',price:80,
     ok:!s.spayed&&(st==='young'||st==='adult')&&!s.pregnant&&!s.litter,
     fx:()=>{s.spayed=true;s.health=clamp(s.health+10);log(s.name+' comes home from her spay groggy and wearing a cone she walks into every doorframe. In a week she is herself again, and there will be no more litters.','story');}}
  ];
  if(s.__rec)services.pop();
  const h={};
  let html='<h2>Dr. Mensah, the vet</h2><p>You have <b>'+s.money+'</b> coins. The visit itself costs one energy.</p>';
  services.forEach(sv=>{html+='<div class="item"><div>'+sv.name+'<small>'+sv.sub+'</small></div><div class="row" style="margin:0"><span class="price">'+sv.price+'</span><button class="btn" data-do="'+sv.k+'"'+(!sv.ok||s.money<sv.price||s.ap<1?' disabled':'')+'>Book</button></div></div>';
    h[sv.k]=()=>{if(!sv.ok||s.money<sv.price||s.ap<1)return;s.money-=sv.price;s.ap-=1;sv.fx();closeModal();render();save();};});
  html+='<div class="row"><button class="btn primary" data-do="close">Leave</button></div>';
  openModal(html,h);
}
/* base price from the litter's care, plus up to 25 coins for this puppy's own bond with you */
function pupPrice(k,L){return Math.round((40+L.social*.5+L.health*.3+(k.fur==='spotted'||k.fur==='collie'?15:0)+(k.bond||0)*.25)/5)*5;}
/* a household dog's price: coat, care, bond and vaccine, easing with age from 6 months to a 0.6 floor */
function housePrice(h,s){const st=ensurePupStats(h),care=(st.food+st.water+st.fun+st.clean)/4,raw=40+care*.5+(h.fur==='spotted'||h.fur==='collie'?15:0)+st.bond*.25+(h.vaccinated?10:0),age=s.day-h.born,ageF=age<=30?1:Math.max(.6,1-(age-30)*.01);return Math.round(raw*ageF/5)*5;}
/* "New family" from a household dog's Care ring: a confirm pop-up, then the sale. */
function openSellHouse(i){
  const s=R(),h=s.household[i];if(!h||s.phase!=='home')return;
  const price=housePrice(h,s),n=esc(h.name);
  let html='<h2>A new family for '+n+'?</h2><div class="pup-card"><svg viewBox="-90 -110 180 160">'+dogSVG(h.fur,'happy',{look:h.look})+'</svg><div><b>'+n+'</b>';
  html+='<p>A kind family would love to give '+n+' a home. They offer <b>'+price+'</b> coins, and '+forSex('promise to send photos of her new garden.',h.sex)+'</p></div></div>';
  html+='<div class="row"><button class="btn primary" data-do="close">Keep '+n+'</button><button class="btn" data-do="sell">Sell for '+price+' coins</button></div>';
  openModal(html,{sell:()=>{
    if(s.phase!=='home'||s.household[i]!==h)return;
    s.money+=price;s.household.splice(i,1);log(h.name+' goes to a new family. '+price+' coins, and a promise of photos.','story');
    sel='main';closeModal();render();save();
  }});
}
function giftBonus(k){return (k.bond||0)>=50?5:0;}
function openDecision(){
  const s=state,L=s.litter;
  L.kittens.forEach(k=>{k.decision=k.decision||'';});
  const room=3-s.household.length,social=L.social>=60;
  function keptSoFar(){return L.kittens.filter(k=>k.decision==='keep').length;}
  function draw(){
    let html='<h2>Three months old</h2><p>The puppies are round, loud, and chewing everything. '+esc(s.name)+' has started walking away from them, which is her way of saying they are ready.</p>';
    html+='<p>'+(social?'You and '+esc(s.name)+' raised them well. They are bold and friendly, and buyers will pay more.':'They are still a little shy of hands, so they fetch a lower price.')+' Sell a puppy, give it to a friend for a thank-you gift, or keep it. There is room for '+room+' more dog'+(room===1?'':'s')+' here.</p>';
    L.kittens.forEach((k,i)=>{
      const price=pupPrice(k,L);
      html+='<div class="pup-card"><svg viewBox="-90 -110 180 160">'+dogSVG(k.fur,'happy',{look:k.look})+'</svg><div><div style="display:flex;align-items:center;gap:6px"><input type="text" id="kn'+i+'" value="'+esc(k.name)+'" maxlength="14" aria-label="Puppy name" '+(k.decision?'disabled':'')+'>'+sexTag(k)+'<span class="bondtag">bond '+Math.round(k.bond||0)+'</span></div>';
      if(k.decision)html+='<div class="decided">'+(k.decision==='keep'?'Staying with you.':k.decision==='sell'?'Sold to a kind family for '+k.price+' coins.':'Going to '+esc(k.friend.name)+', who will send '+esc(k.friend.text)+(giftBonus(k)?'. You two are close, so friendship +'+(15+giftBonus(k)):'')+'.')+' <button class="linkbtn" data-do="undo'+i+'">Change</button></div>';
      else html+='<div class="choice"><button class="btn" data-do="sell'+i+'">Sell for '+price+' coins</button><button class="btn" data-do="gift'+i+'">Gift to a friend</button><button class="btn" data-do="keep'+i+'"'+(keptSoFar()>=room?' disabled':'')+'>Keep</button></div>';
      html+='</div></div>';
    });
    const all=L.kittens.every(k=>k.decision);
    html+='<div class="row"><button class="btn primary" data-do="done"'+(all?'':' disabled')+'>'+(all?'Close the chapter':'Decide for every puppy')+'</button></div>';
    const h={done:finish};
    L.kittens.forEach((k,i)=>{
      const nm=()=>{const el=$('#kn'+i);if(el)k.name=(el.value.trim()||k.name).slice(0,14);};
      h['sell'+i]=()=>{nm();k.decision='sell';k.price=pupPrice(k,L);draw();};
      h['gift'+i]=()=>{nm();const used=L.kittens.filter(o=>o.friend).map(o=>o.friend.name);const pool=FRIENDS.filter(f=>used.indexOf(f.name)<0);k.friend=rnd(pool.length?pool:FRIENDS);k.decision='gift';draw();};
      h['keep'+i]=()=>{if(keptSoFar()>=room)return;nm();k.decision='keep';draw();};
      h['undo'+i]=()=>{k.decision='';k.friend=null;draw();save();};
    });
    openModal(html,h);save();
  }
  function finish(){
    const kept=L.kittens.filter(k=>k.decision==='keep'),sold=L.kittens.filter(k=>k.decision==='sell'),gifted=L.kittens.filter(k=>k.decision==='gift');
    kept.forEach(k=>s.household.push({name:k.name,fur:k.fur,sex:k.sex,born:L.born,look:k.look,stats:k.stats,bond:k.bond,vaccinated:!!k.vaccinated,lifespan:rollLife()}));
    if(sold.length){const total=sold.reduce((a,k)=>a+k.price,0);s.money+=total;log(sold.map(k=>k.name).join(', ')+' '+(sold.length===1?'goes to a new family. ':'go to new families. ')+total+' coins in all, and a promise of photos.','story');}
    gifted.forEach(k=>{const f=k.friend;let txt=f.text;const fs=15+giftBonus(k);s.friendship+=fs;
      if(f.gift==='food')s.kitchen.food=Math.min(KITCHEN_CAP,s.kitchen.food+8);
      else if(f.gift==='treats')s.inv.treats+=6;
      else if(f.gift==='coins')s.money+=20;
      else{const left=TOY_KEYS.filter(t=>!s.toys[t]);if(left.length)s.toys[rnd(left)]=true;else{s.inv.treats+=6;txt='a jar of treats, since you already have every toy';}}
      log(k.name+' goes to '+f.name+', who cried a little and sent '+txt+'. Friendship +'+fs+'.','story');});
    if(kept.length)log(kept.map(k=>k.name).join(', ')+' '+(kept.length===1?'stays':'stay')+'. '+s.name+' pretends not to care and then washes '+(kept.length===1?(kept[0].sex==='girl'?'her':'his'):'all their')+' ears.','story');
    s.litter=null;s.cooldown=12;anim.care=null;sel='main';missionEvent('litter');
    log('Dr. Mensah mentions, gently, that '+s.name+' can be spayed whenever you are ready. Or not. It is your call.');
    closeModal();render();save();openDeath();
  }
  draw();
}

/* ---------- treat mini-game ---------- */
function openLaser(){
  const s=state,st=stageOf(s);
  openModal('<h2>Catch the treat</h2><p>Tap the treat before it bounces away. 10 seconds.</p><div id="laser"><div id="dot"></div><div id="chaser"><svg viewBox="-90 -110 180 160">'+dogSVG(s.fur,'ok',{look:s.look})+'</svg></div></div><div class="score"><span id="lScore">0 catches</span><span id="lTime">10.0 s</span></div><div class="row"><button class="btn" data-do="quit">Stop early</button></div>',
    {quit:()=>{finishLaser(true);}});
  const area=$('#laser'),dot=$('#dot'),chaser=$('#chaser');
  laser={hits:0,left:10000,last:Date.now(),timer:null,mover:null};
  function move(){const x=8+Math.random()*84,y=10+Math.random()*80;chaser.style.left=dot.style.left||'50%';chaser.style.top=dot.style.top||'50%';dot.style.left=x+'%';dot.style.top=y+'%';}
  move();
  dot.addEventListener('pointerdown',e=>{e.preventDefault();laser.hits++;$('#lScore').textContent=laser.hits+' catches';move();});
  laser.mover=setInterval(move,st==='baby'?1300:st==='kitten'?950:800);
  laser.timer=setInterval(()=>{const now=Date.now();laser.left-=now-laser.last;laser.last=now;$('#lTime').textContent=Math.max(0,laser.left/1000).toFixed(1)+' s';if(laser.left<=0)finishLaser(false);},100);
}
function finishLaser(early){
  if(!laser)return;clearInterval(laser.timer);clearInterval(laser.mover);
  const s=state,hits=laser.hits;laser=null;
  const gain=early?Math.min(10,hits*2):clamp(12+hits*4,0,45);
  s.stats.fun=clamp(s.stats.fun+gain);s.stats.bond=clamp(s.stats.bond+(early?1:3));s.dayBond++;s.ap-=1;
  log(hits>=8?s.name+' caught the treat '+hits+' times and is now lying on her side, panting and pleased.':hits>0?s.name+' bounded after the treat all round the room. '+hits+' catches, and one lamp.':s.name+' watched the treat with great suspicion and did not move.');
  if(hits>0)SFX.yip();
  openModal('<h2>'+(hits>=8?'Worn out and happy':hits>0?'Good game':'Not today')+'</h2><p>'+hits+' catches. Fun +'+gain+'.</p><div class="row"><button class="btn primary" data-do="close">Back to the room</button></div>');
}

/* ---------- intro ---------- */
function introSVG(){
  return '<svg viewBox="0 0 600 260" role="img" aria-label="A wet street at night"><rect width="600" height="260" fill="#0f1024"/><rect y="200" width="600" height="60" fill="#1d1b33"/><rect x="60" y="60" width="140" height="140" fill="#1a1a34"/><rect x="80" y="80" width="30" height="36" fill="#f3b354" opacity=".75"/><rect x="150" y="80" width="30" height="36" fill="#f3b354" opacity=".4"/><rect x="430" y="40" width="110" height="160" fill="#1a1a34"/><rect x="455" y="70" width="26" height="30" fill="#f3b354" opacity=".55"/><rect x="300" y="60" width="6" height="140" fill="#4a4a66"/><circle cx="303" cy="56" r="14" fill="#f3e3b1"/><circle cx="303" cy="60" r="70" fill="#f3b354" opacity=".08"/><path d="M230 200 h120 l-10 -30 h-100 z" fill="#2c2c48"/><circle cx="262" cy="202" r="14" fill="#15152a"/><circle cx="318" cy="202" r="14" fill="#15152a"/><g transform="translate(290 212) scale(.22)">'+dogSVG(state.fur,'sad')+'</g><g class="rain" stroke="#8fa3d8" stroke-width="1.2" opacity=".5"><path d="M40 0 l-6 30 M120 40 l-6 30 M200 10 l-6 30 M280 50 l-6 30 M360 20 l-6 30 M440 60 l-6 30 M520 0 l-6 30 M80 120 l-6 30 M160 160 l-6 30 M240 110 l-6 30 M330 150 l-6 30 M410 130 l-6 30 M490 170 l-6 30 M570 110 l-6 30 M20 210 l-6 30 M100 230 l-6 30 M380 220 l-6 30 M560 240 l-6 30"/></g></svg>';
}
function renderIntro(){
  const s=state,el=$('#intro');
  el.classList.remove('hidden');$('#game').classList.add('hidden');
  let html=introSVG();
  if(s.intro===0){
    html+='<p class="story">It is past midnight and the rain has not let up since dinner. You are nearly home when you hear it: a small, hoarse whimper from under the parked car on Elm Street. It stops. Then it starts again.</p><div class="row"><button class="btn primary" id="iNext">Look closer</button></div>';
  }else if(s.intro===1){
    html+='<p class="story">A puppy. Small enough to hold in two hands, soaked through, pressed against the kerb with her tail tucked under her. No mother anywhere. Under the streetlight her coat is '+FURS[s.fur].label+', and she is maybe a month old.</p><p class="story">You tuck her inside your jacket. She is shaking. So are you, a little.</p><div class="row"><button class="btn primary" id="iNext">Take her home</button></div>';
  }else{
    html+='<p class="story">Dried off and wrapped in a tea towel, she falls asleep in a cardboard box by the radiator. You sit on the floor and watch her breathe.</p><p class="story">She will need puppy milk, warmth, patience, and a name.</p><label for="dogName">What will you call her?</label><input type="text" id="dogName" maxlength="16" placeholder="Something that suits a small, loud dog" autocomplete="off"><div class="row"><button class="btn primary" id="iStart">Begin</button></div>';
  }
  html+='<p class="stagenote" style="margin-top:28px">Played before on another computer? <label class="btn filebtn" style="display:inline-block">Load a save file<input type="file" id="introLoad" accept=".json,application/json,text/plain" aria-label="Load a save file"></label></p>';
  el.innerHTML=html;
  $('#introLoad').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)readFile(f);});
  const nx=$('#iNext');if(nx)nx.onclick=()=>{s.intro++;save();renderIntro();};
  const go=$('#iStart');
  if(go){
    const inp=$('#dogName');inp.focus();
    const start=()=>{const n=inp.value.trim();if(!n){toast('She needs a name.');inp.focus();return;}
      s.name=n.slice(0,16);s.phase='home';
      log('You found '+s.name+' under a parked car on Elm Street, in the rain. She is about a month old and weighs almost nothing.','story');
      log('Two bottles of puppy milk in the kitchen and 60 coins. Start with the bottle, keep her water fresh, and tap her bed when the day is done.');
      save();render();};
    go.onclick=start;inp.addEventListener('keydown',e=>{if(e.key==='Enter')start();});
  }
}

