'use strict';
/* Pop-up windows, the laser mini-game and the intro screen. */
/* ---------- modals ---------- */
let modalHandlers={},lockModal=false;
function openModal(html,handlers,opts){modalHandlers=handlers||{};lockModal=!!(opts&&opts.lock);$('#modalBox').classList.toggle('wide',/id="(walkStage|strStage|playStage|bathStage)"/.test(html));$('#modalBox').innerHTML=himify(html);$('#modal').classList.add('open');const b=$('#modalBox button');if(b)b.focus();}
function closeModal(){subj=null;$('#modal').classList.remove('open');$('#modalBox').innerHTML='';modalHandlers={};lockModal=false;}
$('#modalBox').addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');if(!el)return;
  const k=el.getAttribute('data-do');
  if(k==='close'){closeModal();render();save();return;}
  if(modalHandlers[k])modalHandlers[k](el);
});

function openShop(){
  const s=state;if(s.phase!=='home')return;
  const items=[
    {k:'milk',name:'Kitten milk',sub:'One bottle. Only for babies under 2 months.',price:5,fx:()=>{s.inv.milk++;}},
    {k:'food',name:'Tin of cat food',sub:'3 meals. For cats 2 months and up.',price:10,fx:()=>{s.pantry+=3;}},
    {k:'bag',name:'Bag of kibble',sub:'10 meals for the kitchen. Cheaper per meal.',price:30,fx:()=>{s.pantry+=10;log('A bag of kibble goes in the kitchen. '+s.name+' hears it from two rooms away.');}},
    {k:'sack',name:'Big sack of kibble',sub:'30 meals. The cheapest way to buy food.',price:75,fx:()=>{s.pantry+=30;log('You haul a big sack of kibble home. The kitchen is stocked for weeks.','good');}},
    {k:'treats',name:'Treats',sub:'Three. A quick way to win trust.',price:6,fx:()=>{s.inv.treats+=3;}},
    {head:'Toys'},
    {k:'toy',name:'Feather wand',sub:s.inv.toys>0?'You already have one.':'Unlocks feather play. Lasts forever.',price:15,fx:()=>{s.inv.toys=1;},off:s.inv.toys>0},
    ...TOY_KEYS.map(id=>({k:'toy_'+id,name:TOYS[id].name,sub:s.toys.indexOf(id)>-1?'Already in the room. Tap it to play.':TOYS[id].sub,price:TOYS[id].price,off:s.toys.indexOf(id)>-1,fx:()=>{s.toys.push(id);log('A new toy: the '+TOYS[id].name.toLowerCase()+'. '+s.name+' sniffs it, then pretends not to care. For about a minute.','good');}})),
    {head:'For the home'},
    {k:'bed',name:(s.bed||0)===0?'Cosy round bed':(s.bed===1?'Plush bed with a pillow':'Her bed'),sub:(s.bed||0)===0?'Replaces the shoebox. Better sleep: health and fun +3 every night.':s.bed===1?'Deep and soft. Health and fun +6 every night.':'As good as a bed gets.',price:(s.bed||0)===0?40:90,fx:()=>{s.bed=(s.bed||0)+1;log(s.bed===1?'A proper bed. '+s.name+' sniffs every inch of it, then sleeps in the box it came in. By evening she has moved in.':'The plush bed arrives. '+s.name+' sinks into it and does not surface until dinner.','good');},off:(s.bed||0)>=2},
    {k:'litter',name:(s.litterLvl||0)===0?'Hooded litter box':(s.litterLvl===1?'Self-cleaning litter box':'Litter box'),sub:(s.litterLvl||0)===0?'Keeps the mess in. The room stays clean longer.':s.litterLvl===1?'Rakes itself. The room stays clean much longer.':'Nothing better exists.',price:(s.litterLvl||0)===0?35:120,fx:()=>{s.litterLvl=(s.litterLvl||0)+1;log(s.litterLvl===1?'A hooded litter box. Privacy at last, '+s.name+' seems to say.':'The self-cleaning box whirs after every visit. '+s.name+' watches it from a safe distance, deeply suspicious.','good');},off:(s.litterLvl||0)>=2},
    {k:'post',name:'Scratching post',sub:s.post?'Already in the corner.':'Something to scratch. Boredom builds slower.',price:30,fx:()=>{s.post=true;log('A scratching post goes in the corner. The sofa breathes a sigh of relief.','good');},off:!!s.post},
    {k:'kbed',name:'Kitten nest basket',sub:s.kittenBed?'Ready and waiting.':'For when kittens come. Keeps them warm and the nest cleaner.',price:45,fx:()=>{s.kittenBed=true;log('A lined basket for kittens, stored in the cupboard for now.','good');},off:!!s.kittenBed}
  ];
  const h={};
  let html='<h2>Corner shop</h2><p>You have <b id="shopMoney">'+s.money+'</b> coins. The kitchen has <b>'+s.pantry+'</b> meals of cat food.</p><h3 class="shophead">Food</h3>';
  items.forEach(it=>{if(it.head){html+='<h3 class="shophead">'+it.head+'</h3>';return;}html+='<div class="item"><div>'+it.name+'<small>'+it.sub+'</small></div><div class="row" style="margin:0"><span class="price">'+it.price+'</span><button class="btn" data-do="'+it.k+'"'+(it.off||s.money<it.price?' disabled':'')+'>Buy</button></div></div>';
    h[it.k]=()=>{if(s.money<it.price||it.off)return;s.money-=it.price;it.fx();save();openShop();};});
  /* clothes: each design is bought once per size, and every cat of that size can wear it */
  html+='<h3 class="shophead">Clothes</h3><p class="wnote">Small: up to 5 months. Medium: 6 to 11 months. Large: a year and up.</p>';
  Object.keys(OUTFITS).forEach(k=>{const price=OUTFIT_PRICE[k];
    html+='<div class="item clothes"><div>'+OUTFITS[k]+'</div><span class="price">'+price+'</span><div class="swrow">'+SIZE_KEYS.map(z=>{const has=s.clothes[z].indexOf(k)>-1;
      return '<button class="btn sw'+(has?' on':'')+'" data-do="cl_'+k+'_'+z+'"'+(has||s.money<price?' disabled':'')+'>'+(has?'✓ ':'')+SIZE_LABEL[z]+'</button>';}).join('')+'</div></div>';
    SIZE_KEYS.forEach(z=>{h['cl_'+k+'_'+z]=()=>{const a=s.clothes[z];if(a.indexOf(k)>-1||s.money<price)return;s.money-=price;a.push(k);log('A '+SIZE_LABEL[z].toLowerCase()+' '+OUTFITS[k].toLowerCase()+' from the corner shop. It is folded in the wardrobe, ready to wear.','good');save();openShop();};});});
  html+='<div class="row"><button class="btn primary" data-do="close">Back home</button></div>';
  openModal(html,h);
}
function openVet(){
  const s=subView(),st=stageOf(s);
  const services=[
    {k:'check',name:'Check-up',sub:s.sick?'Treats her illness. Health +30.':'Health +30.',price:40,ok:true,
     fx:()=>{s.sick=false;s.health=clamp(s.health+30);log('Dr. Mensah listens to '+s.name+"'s chest, checks her ears and teeth, and sends you home with a clean bill. 40 coins.");}},
    {k:'vax',name:'Kitten vaccine',sub:s.vaccinated?'Done.':st==='baby'?'From 2 months old.':'Protects her from the sneezes going round.',price:30,ok:!s.vaccinated&&st!=='baby',
     fx:()=>{s.vaccinated=true;log(s.name+' gets her vaccine. One offended yowl, then a treat, then she forgives you. 30 coins.','good');}},
    {k:'spay',name:subjMale()?'Neuter':'Spay',sub:s.spayed?'Done.':(st==='baby'||st==='kitten')?'From 6 months old.':s.pregnant?'Not while she is expecting.':s.litter?'Not while she is nursing.':'Permanent. No more litters, and fewer health risks for her.',price:80,
     ok:!s.spayed&&(st==='young'||st==='adult')&&!s.pregnant&&!s.litter,
     fx:()=>{s.spayed=true;s.health=clamp(s.health+10);log(s.name+' comes home from her spay groggy and wearing a cone she despises. In a week she is herself again, and there will be no more litters.','story');}}
  ];
  const h={};
  let html='<h2>Dr. Mensah, the vet</h2><p>You have <b>'+s.money+'</b> coins. The visit itself costs one energy.</p>';
  services.forEach(sv=>{html+='<div class="item"><div>'+sv.name+'<small>'+sv.sub+'</small></div><div class="row" style="margin:0"><span class="price">'+sv.price+'</span><button class="btn" data-do="'+sv.k+'"'+(!sv.ok||s.money<sv.price||s.ap<1?' disabled':'')+'>Book</button></div></div>';
    h[sv.k]=()=>{if(!sv.ok||s.money<sv.price||s.ap<1)return;s.money-=sv.price;s.ap-=1;sv.fx();closeModal();render();save();};});
  html+='<div class="row"><button class="btn primary" data-do="close">Leave</button></div>';
  openModal(html,h);
}
function kitPrice(L,k){return Math.round(20+40*(clamp(L.health)/100*.5+clamp(L.social)/100*.5)+(k&&k.st?k.st.bond/10:0));}
/* A household cat's price: like a kitten's, from health, trust, age, coat, vaccine and spay/neuter, 20 to 60 coins. */
function hhPrice(c){return clamp(Math.round(15+20*clamp(c.st.health)/100+15*clamp(c.st.bond)/100+(hhStage(c)!=='adult'?5:0)+(['calico','tortie','silver','white'].includes(c.fur)?5:0)+(c.vaccinated?5:0)+(c.spayed?5:0)),20,60);}
/* "New family" from a household cat's ring: a confirm pop-up, then the sale. */
function openSellHH(i){
  const s=state,c=s.household[i];if(!c||s.phase!=='home')return;fixHH(c,i);
  const price=hhPrice(c),n=esc(c.name);
  let html='<h2>A new family for '+n+'?</h2><div class="kitten-card"><svg viewBox="-90 -110 180 160">'+catSVG(c.fur,'happy')+'</svg><div><div class="kname">'+n+'</div>';
  html+='<p>A kind family would love to give '+n+' a home. They offer <b>'+price+'</b> coins.</p></div></div>';
  html+='<div class="row"><button class="btn primary" data-do="close">Keep '+n+'</button><button class="btn" data-do="sell">Sell for '+price+'</button></div>';
  openModal(html,{sell:()=>{
    if(s.phase!=='home'||s.household[i]!==c)return;
    s.money+=price;s.household.splice(i,1);log(c.name+' goes to a new family. '+price+' coins, and a promise of photos.','story');
    mom.hh=[];selectActor(mom);closeRing();if(pend){pend=null;setHint('');}
    closeModal();render();save();
  }});
}
function openAdoption(){
  const s=state,L=s.litter;
  L.kittens.forEach((k,i)=>{fixKitten(k,i);k.decision=k.decision||'';});
  const price=kitPrice(L),room=Math.max(0,3-s.household.length);
  function kept(){return L.kittens.filter(k=>k.decision==='keep').length;}
  function draw(){
    let html='<h2>Three months old</h2><p>The kittens are round, loud, and climbing everything. '+esc(s.name)+' has started walking away from them, which is her way of saying they are ready. Decide for each one.</p>';
    html+='<p class="stagenote"><b>Sell:</b> a family pays about '+price+' coins (healthy, friendly kittens you played with are worth more). <b>Gift:</b> a friend takes the kitten; you earn 15 friendship points and a thank-you present later. <b>Keep:</b> room for '+room+' more cat'+(room===1?'':'s')+' here.</p>';
    L.kittens.forEach((k,i)=>{
      html+='<div class="kitten-card"><svg viewBox="-90 -110 180 160">'+catSVG(k.fur,'happy')+'</svg><div><div class="kname">'+esc(k.name)+' <span class="sex">'+sexLabel(k)+'</span></div>';
      html+=k.decision?'<div class="decided">'+({keep:'Staying with you.',sell:'Going to a family for '+kitPrice(L,k)+' coins.',gift:'A gift to a friend. +15 friendship.'})[k.decision]+' <button class="linkbtn" data-do="undo'+i+'">Change</button></div>'
        :'<div class="choice"><button class="btn" data-do="sell'+i+'">Sell for '+kitPrice(L,k)+'</button><button class="btn" data-do="gift'+i+'">Gift to a friend</button><button class="btn" data-do="keep'+i+'"'+(kept()>=room?' disabled':'')+'>Keep</button></div>';
      html+='</div></div>';
    });
    const all=L.kittens.every(k=>k.decision);
    html+='<div class="row"><button class="btn primary" data-do="done"'+(all?'':' disabled')+'>'+(all?'Close the chapter':'Decide for every kitten')+'</button></div>';
    const h={done:()=>{if(L.kittens.every(k=>k.decision))finish();}};
    L.kittens.forEach((k,i)=>{
      h['sell'+i]=()=>{k.decision='sell';draw();};
      h['gift'+i]=()=>{k.decision='gift';draw();};
      h['keep'+i]=()=>{if(kept()>=room)return;k.decision='keep';draw();};
      h['undo'+i]=()=>{k.decision='';draw();};
    });
    openModal(html,h,{lock:true});
  }
  function finish(){
    const keep=L.kittens.filter(k=>k.decision==='keep'),sold=L.kittens.filter(k=>k.decision==='sell'),gift=L.kittens.filter(k=>k.decision==='gift');
    keep.forEach(k=>{const t=k.st||newKitStats();s.household.push({name:k.name,fur:k.fur,sex:k.sex,look:k.look||null,born:L.born,vaccinated:!!k.vaccinated,st:{food:t.food,water:t.water,fun:t.fun,clean:t.clean,bond:t.bond,health:L.health}});});mom.hh=[];
    if(sold.length){const got=sold.reduce((a,k)=>a+kitPrice(L,k),0);s.money+=got;log(sold.map(k=>k.name).join(', ')+' '+(sold.length===1?'goes':'go')+' to a new family. '+got+' coins, and a promise of photos.','story');}
    if(gift.length){s.friends=(s.friends||0)+15*gift.length;s.giftThanks=(s.giftThanks||0)+gift.length;log(gift.map(k=>k.name).join(', ')+' '+(gift.length===1?'goes':'go')+' to a friend as a gift. Friendship +'+(15*gift.length)+'.','story');}
    if(keep.length)log(keep.map(k=>k.name).join(', ')+' '+(keep.length===1?'stays':'stay')+'. '+s.name+' pretends not to care and then washes '+(keep.length===1?'their':'all their')+' ears.','story');
    s.litter=null;s.cooldown=12;mom.kits=[];
    log('Dr. Mensah mentions, gently, that '+s.name+' can be spayed whenever you are ready. Or not. It is your call.');
    closeModal();render();save();openDeath();
  }
  draw();
}

/* ---------- laser mini-game ---------- */
function openLaser(){
  const s=subView(),st=stageOf(s);
  openModal('<h2>Chase the light</h2><p>Tap the red dot before it moves. 10 seconds.</p><div id="laser"><div id="dot"></div><div id="chaser"><svg viewBox="-90 -110 180 160">'+meSVG('ok')+'</svg></div></div><div class="score"><span id="lScore">0 catches</span><span id="lTime">10.0 s</span></div><div class="row"><button class="btn" data-do="quit">Stop early</button></div>',
    {quit:()=>{finishLaser(true);}});
  const area=$('#laser'),dot=$('#dot'),chaser=$('#chaser');
  laser={hits:0,left:10000,last:Date.now(),timer:null,mover:null};
  function move(){const x=8+Math.random()*84,y=10+Math.random()*80;chaser.style.left=dot.style.left||'50%';chaser.style.top=dot.style.top||'50%';dot.style.left=x+'%';dot.style.top=y+'%';}
  move();
  dot.addEventListener('pointerdown',e=>{e.preventDefault();laser.hits++;$('#lScore').textContent=laser.hits+' catches';move();});
  laser.mover=setInterval(move,st==='baby'?1300:st==='kitten'?950:800);
  laser.timer=setInterval(()=>{if(!$('#lTime')){finishLaser(true);return;}const now=Date.now();laser.left-=now-laser.last;laser.last=now;$('#lTime').textContent=Math.max(0,laser.left/1000).toFixed(1)+' s';if(laser.left<=0)finishLaser(false);},100);
}
function finishLaser(early){
  if(!laser)return;clearInterval(laser.timer);clearInterval(laser.mover);
  const s=subView(),hits=laser.hits;laser=null;
  const gain=early?Math.min(10,hits*2):clamp(12+hits*4,0,45);
  s.stats.fun=clamp(s.stats.fun+gain);s.stats.bond=clamp(s.stats.bond+(early?1:3));s.dayBond++;s.ap-=1;
  log(hits>=8?s.name+' caught the light '+hits+' times and is now lying on her side, panting and pleased.':hits>0?s.name+' chased the light around the room. '+hits+' catches, and one wall.':s.name+' watched the light with great suspicion and did not move.');
  if(hits>0)SFX.chirp();
  openModal('<h2>'+(hits>=8?'Worn out and happy':hits>0?'Good game':'Not today')+'</h2><p>'+hits+' catches. Fun +'+gain+'.</p><div class="row"><button class="btn primary" data-do="close">Back to the room</button></div>');
}

/* ---------- intro ---------- */
function introSVG(){
  return '<svg viewBox="0 0 600 260" role="img" aria-label="A wet street at night"><rect width="600" height="260" fill="#0f1024"/><rect y="200" width="600" height="60" fill="#1d1b33"/><rect x="60" y="60" width="140" height="140" fill="#1a1a34"/><rect x="80" y="80" width="30" height="36" fill="#f3b354" opacity=".75"/><rect x="150" y="80" width="30" height="36" fill="#f3b354" opacity=".4"/><rect x="430" y="40" width="110" height="160" fill="#1a1a34"/><rect x="455" y="70" width="26" height="30" fill="#f3b354" opacity=".55"/><rect x="300" y="60" width="6" height="140" fill="#4a4a66"/><circle cx="303" cy="56" r="14" fill="#f3e3b1"/><circle cx="303" cy="60" r="70" fill="#f3b354" opacity=".08"/><path d="M230 200 h120 l-10 -30 h-100 z" fill="#2c2c48"/><circle cx="262" cy="202" r="14" fill="#15152a"/><circle cx="318" cy="202" r="14" fill="#15152a"/><g transform="translate(290 212) scale(.22)">'+meSVG('sad')+'</g><g class="rain" stroke="#8fa3d8" stroke-width="1.2" opacity=".5"><path d="M40 0 l-6 30 M120 40 l-6 30 M200 10 l-6 30 M280 50 l-6 30 M360 20 l-6 30 M440 60 l-6 30 M520 0 l-6 30 M80 120 l-6 30 M160 160 l-6 30 M240 110 l-6 30 M330 150 l-6 30 M410 130 l-6 30 M490 170 l-6 30 M570 110 l-6 30 M20 210 l-6 30 M100 230 l-6 30 M380 220 l-6 30 M560 240 l-6 30"/></g></svg>';
}
/* The cat model is CC-BY 4.0: its credit line shows on the intro page and in the save menu. */
const CREDIT='<p class="stagenote credit" style="font-size:12px;opacity:.75;margin-top:14px">Cartoon Cat by PolyOne Studio (sketchfab.com/polyone), CC-BY 4.0. Other models, sounds and music are CC0; see assets/CREDITS.md.</p>';
function renderIntro(){
  const s=state,el=$('#intro');
  el.classList.remove('hidden');$('#game').classList.add('hidden');
  let html=introSVG();
  if(s.intro===0){
    html+='<p class="story">It is past midnight and the rain has not let up since dinner. You are nearly home when you hear it: a thin, ragged sound from under the parked car on Elm Street. It stops. Then it starts again.</p><div class="row"><button class="btn primary" id="iNext">Look closer</button></div>';
  }else if(s.intro===1){
    html+='<p class="story">A kitten. No bigger than your hand, soaked through, trying to make herself smaller against the kerb. No mother anywhere. Under the streetlight her fur is '+FURS[s.fur].label+', and she is maybe a month old.</p><p class="story">You tuck her inside your jacket. She is shaking. So are you, a little.</p><div class="row"><button class="btn primary" id="iNext">Take her home</button></div>';
  }else{
    html+='<p class="story">Dried off and wrapped in a tea towel, she falls asleep in a shoebox by the radiator. You sit on the floor and watch her breathe.</p><p class="story">She will need kitten milk, warmth, patience, and a name.</p><label for="catName">What will you call her?</label><input type="text" id="catName" maxlength="16" placeholder="Something that suits a small, loud cat" autocomplete="off"><div class="row"><button class="btn primary" id="iStart">Begin</button></div>';
  }
  html+='<p class="stagenote" style="margin-top:28px">Played before on another computer? <label class="btn filebtn" style="display:inline-block;vertical-align:middle;margin-left:6px">Load a save file<input type="file" id="introLoad" accept=".json,application/json,text/plain" aria-label="Load a save file"></label></p>';
  el.innerHTML=html+CREDIT;
  $('#introLoad').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)readFile(f);});
  const nx=$('#iNext');if(nx)nx.onclick=()=>{s.intro++;save();renderIntro();};
  const go=$('#iStart');
  if(go){
    const inp=$('#catName');inp.focus();
    const start=()=>{const n=inp.value.trim();if(!n){toast('She needs a name.');inp.focus();return;}
      s.name=n.slice(0,16);s.phase='home';
      log('You found '+s.name+' under a parked car on Elm Street, in the rain. She is about a month old and weighs almost nothing.','story');
      log('Two bottles of kitten milk and 60 coins. Start with the bottle, and keep her water fresh.');
      save();render();};
    go.onclick=start;inp.addEventListener('keydown',e=>{if(e.key==='Enter')start();});
  }
}

