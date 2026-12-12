'use strict';
/* Pop-up windows: the shop, the vet and the kit decisions. */
/* ---------- modals ---------- */
let modalHandlers={};
function openModal(html,handlers){modalHandlers=handlers||{};$('#modalBox').classList.toggle('wide',/id="(walkStage|playStage|stringStage|bathStage)"/.test(html));$('#modalBox').innerHTML=html;$('#modal').classList.add('open');const b=$('#modalBox button');if(b)b.focus();}
function closeModal(){$('#modal').classList.remove('open');$('#modalBox').innerHTML='';modalHandlers={};}
$('#modalBox').addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');if(!el)return;
  const k=el.getAttribute('data-do');
  if(k==='close'){closeModal();render();save();return;}
  if(modalHandlers[k])modalHandlers[k](el);
});

/* credits for the models, sounds and music (full list in assets/CREDITS.md) */
function openCredits(){const L=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
  openModal('<h2>Credits</h2><p>'+L('https://poly.pizza/m/Km89u3twcR','"Rabbit"')+' 3D model by Sherkiz, from Poly Pizza, licensed '+L('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')+'. Recoloured and posed for this game.</p>'+
    '<p class="stagenote">With thanks for free (CC0) work: farm models by Quaternius and Kenney; sounds by kessir, BeeProductive, jsbarrett, Breviceps, qubodup, Setzilla, vilmuhametshin, mario1298, recklessgoomba, BlondPanda, BenDrain and TheKingOfGeeks360 (Freesound) and Kenney; music "Happy Lullaby" by cynicmusic and "Apple Cider" by Zane Little Music (OpenGameArt).</p>'+
    '<div class="row"><button class="btn primary" data-do="close">Close</button></div>');}
function openShop(){
  const s=state;if(s.phase!=='home')return;
  const food=[
    {k:'milk',name:'Kit milk',sub:'One bottle. For babies under 2 months, and top-ups for a small kit.',price:5,fx:()=>{s.inv.milk++;}},
    {k:'milk6',name:'Crate of kit milk',sub:'Six bottles. Cheaper by the crate.',price:24,fx:()=>{s.inv.milk+=6;}},
    {k:'food',name:'Bag of hay and pellets',sub:'Three servings. For rabbits 2 months and up. Hay keeps teeth short.',price:10,fx:()=>{s.inv.food+=3;}},
    {k:'food12',name:'Big sack of hay and pellets',sub:'Twelve servings for the price of ten. Stored in the feed shed.',price:32,fx:()=>{s.inv.food+=12;}},
    {k:'treats',name:'Dried apple treats',sub:'Three. A quick way to win trust.',price:6,fx:()=>{s.inv.treats+=3;}},
    {k:'treats10',name:'Tin of treats',sub:'Ten dried apple treats.',price:16,fx:()=>{s.inv.treats+=10;}}
  ];
  const toys=[{k:'toy',name:'Willow ball',sub:s.inv.toys>0?'You already have one.':'For tossing games. Lasts forever.',price:15,fx:()=>{s.inv.toys=1;},off:s.inv.toys>0}]
    .concat(TOY_KEYS.map(k=>({k:'t_'+k,name:TOYS[k].name,sub:s.toys[k]?'Already in the yard.':TOYS[k].sub+' Every toy slows boredom a little.',price:TOYS[k].price,off:!!s.toys[k],
      fx:()=>{s.toys[k]=true;log(TOYS[k].name+' for the yard. '+s.name+' sniffs it all over, then decides it is hers.','good');}})));
  const homes=[
    {k:'bed',name:(s.bed||0)===0?'Wooden hutch':(s.bed===1?'Two-storey hutch':'Her hutch'),sub:(s.bed||0)===0?'Replaces the hay box. Better sleep: health and fun +3 every night.':s.bed===1?'An upstairs, a ramp and a flower box. Health and fun +6 every night.':'As good as a hutch gets.',price:(s.bed||0)===0?40:90,fx:()=>{s.bed=(s.bed||0)+1;log(s.bed===1?'A proper wooden hutch. '+s.name+' sniffs every corner, rubs her chin on the door to claim it, and moves in.':'The two-storey hutch arrives. '+s.name+' runs up the ramp, down the ramp, up the ramp, and then sleeps upstairs.','good');},off:(s.bed||0)>=2},
    {k:'litter',name:(s.litterLvl||0)===0?'Litter tray for the privy':(s.litterLvl===1?'Hay rack in the privy':'Her privy'),sub:(s.litterLvl||0)===0?'A proper tray behind the privy door. The yard stays clean longer.':s.litterLvl===1?'She eats hay while she sits there. The yard stays clean much longer.':'Nothing better exists.',price:(s.litterLvl||0)===0?35:120,fx:()=>{s.litterLvl=(s.litterLvl||0)+1;log(s.litterLvl===1?'A litter tray in the privy. '+s.name+' hops in, turns round three times, and approves.':'A hay rack in the privy. '+s.name+' now spends a lot of time in there, chewing and thinking.','good');},off:(s.litterLvl||0)>=2},
    {k:'post',name:'Willow tunnel and chew sticks',sub:s.post?'Already in the yard.':'A tunnel to dash through and sticks to gnaw. Boredom and teeth grow slower.',price:30,fx:()=>{s.post=true;log('A willow tunnel in the yard. '+s.name+' shoots through it like a cork from a bottle.','good');},off:!!s.post},
    {k:'kbed',name:'Wooden nest box',sub:s.kittenBed?'Ready and waiting.':'For when kits come. Keeps them warm and the nest cleaner.',price:45,fx:()=>{s.kittenBed=true;log('A snug wooden nest box, kept in the barn for now.','good');},off:!!s.kittenBed}
  ];
  const h={};
  const row=it=>{h[it.k]=()=>{if(s.money<it.price||it.off)return;s.money-=it.price;it.fx();SFX.jingle();save();openShop();toast(/^(milk|food|treats)/.test(it.k)?'Stacked in the feed shed.':'Bought.');};
    return '<div class="item"><div>'+it.name+'<small>'+it.sub+'</small></div><div class="row" style="margin:0"><span class="price">'+it.price+'</span><button class="btn" data-do="'+it.k+'"'+(it.off||s.money<it.price?' disabled':'')+'>Buy</button></div></div>';};
  let html='<h2>Hollow Lane feed store</h2><p>You have <b>'+s.money+'</b> coins. Food goes straight into your feed shed: '+s.inv.food+' hay servings, '+s.inv.milk+' kit milk, '+s.inv.treats+' treats in stock.</p>';
  html+='<h3>Food, by the bag or in bulk</h3>'+food.map(row).join('')+'<h3>Toys</h3>'+toys.map(row).join('')+'<h3>For the yard</h3>'+homes.map(row).join('');
  html+='<div class="row"><button class="btn primary" data-do="close">Back to the farm</button></div>';
  openModal(html,h);
}
/* the feed shed: everything bought at the store is kept here, and feeding comes out of it */
function openShed(){
  const s=state;if(s.phase!=='home')return;const st=stageOf(s);
  const stock=(n,cls)=>{let p='';for(let i=0;i<Math.min(n,24);i++)p+='<i></i>';return '<div class="stock '+(cls||'')+'">'+p+(n>24?' +'+(n-24):'')+'</div>';};
  const L=s.litter;
  let html='<h2>The feed shed</h2><p>Everything you buy at Hollow Lane is stacked in here. Bulk sacks last longer and cost less.</p>';
  html+='<div class="item"><div>Hay and pellets: <b>'+s.inv.food+'</b> servings'+stock(s.inv.food)+'</div><button class="btn" data-do="feed"'+(st==='kit'||!s.inv.food||s.ap<1?' disabled':'')+'>Fill her bowl</button></div>';
  html+='<div class="item"><div>Kit milk: <b>'+s.inv.milk+'</b> bottles'+stock(s.inv.milk,'milk')+'</div><div class="row" style="margin:0">'+(st==='kit'?'<button class="btn" data-do="feed"'+(!s.inv.milk||s.ap<1?' disabled':'')+'>Bottle-feed</button>':'')+(L&&L.runtStr<80?'<button class="btn" data-do="runt"'+(!s.inv.milk||s.ap<1?' disabled':'')+'>Top up the smallest kit</button>':'')+'</div></div>';
  html+='<div class="item"><div>Treats: <b>'+s.inv.treats+'</b>'+stock(s.inv.treats,'treat')+'</div><button class="btn" data-do="treat"'+(!s.inv.treats?' disabled':'')+'>Give a treat</button></div>';
  if((st==='kit'?s.inv.milk:s.inv.food)<3)html+='<p class="stagenote">Running low. A sack from the feed store will keep her going for days.</p>';
  html+='<div class="row"><button class="btn primary" data-do="shop">Order from the feed store</button><button class="btn" data-do="close">Close the shed</button></div>';
  openModal(html,{feed:()=>{closeModal();act('feed');},runt:()=>{closeModal();act('runt');},treat:()=>{closeModal();act('treat');},shop:()=>openShop()});
  SFX.door();
}
function vetSVG(s){
  return '<svg viewBox="0 0 600 150" role="img" aria-label="'+esc(s.name)+' on the vet table"><rect width="600" height="150" fill="#dcefe6"/><rect y="112" width="600" height="38" fill="#b9d6c8"/><rect x="170" y="100" width="260" height="12" rx="4" fill="#8fa9b8"/><rect x="190" y="112" width="10" height="38" fill="#6f8796"/><rect x="400" y="112" width="10" height="38" fill="#6f8796"/><g transform="translate(300 '+(100-40*.5)+') scale(.5)">'+rabbitSVG(s.fur,s.sick?'sick':'ok',{pregnant:!!s.pregnant})+'</g><rect x="456" y="20" width="118" height="62" rx="8" fill="#17323a"/><path class="beat" d="M464 52 h20 l6 -18 l8 34 l7 -24 l5 8 h20 l6 -18 l8 34 l7 -24 l5 8 h10" fill="none" stroke="#7df0a6" stroke-width="2.5"/><g transform="translate(70 138)"><rect x="-16" y="-70" width="32" height="56" rx="10" fill="#fff"/><circle cx="0" cy="-84" r="13" fill="#c68642"/><path d="M-13 -86 a13 13 0 0 1 26 0 Z" fill="#2b1d08"/><path d="M-8 -64 q 8 14 16 0" fill="none" stroke="#3f86bd" stroke-width="2.5"/><circle cx="0" cy="-54" r="4" fill="#3f86bd"/></g></svg>';
}
function openVet(){
  const s=state,st=stageOf(s),L=s.litter,age=L?s.day-L.born:0;
  const services=[
    {k:'check',name:'Check-up',sub:s.sick?'Treats her illness. Health +30.':'Ears, eyes, heart and tummy. Health +30.',price:40,ok:true,
     fx:()=>{s.sick=false;s.health=clamp(s.health+30);log('Dr. Adeyemi listens to '+s.name+'\'s fast little heart, checks her ears and feels her tummy, and gives her a clean bill of health. 40 coins.');}},
    {k:'vax',name:'Rabbit vaccine',sub:s.vaccinated?'Done.':st==='kit'?'From 2 months old.':'Protects her from the sickness going round the farms.',price:30,ok:!s.vaccinated&&st!=='kit',
     fx:()=>{s.vaccinated=true;log(s.name+' gets her vaccine. One offended thump, then a sprig of parsley, then she forgives you. 30 coins.','good');}},
    {k:'teeth',name:'Tooth trim',sub:(s.teeth||0)<40?'Her teeth are fine for now.':'Rabbit teeth never stop growing. Trims them back to comfortable.',price:20,ok:(s.teeth||0)>=40,
     fx:()=>{s.teeth=0;log('A quick, gentle tooth trim. '+s.name+' goes straight home and eats an entire bowl of hay to celebrate. 20 coins.','good');}},
    {k:'scan',name:'Pregnancy scan',sub:!s.pregnant?'Only when she is expecting.':s.pregnant.scanned?'Done: '+s.pregnant.count+' kits on the way.':'Count the kits before they arrive, and check she is well.',price:15,show:!!s.pregnant,ok:!!s.pregnant&&!s.pregnant.scanned,
     fx:()=>{s.pregnant.scanned=true;s.health=clamp(s.health+8);log('Dr. Adeyemi runs the scanner over '+s.name+'\'s round belly. '+s.pregnant.count+' tiny heartbeats, all strong. "Give her extra hay and a deep nest," she says. 15 coins.','story');}},
    {k:'kits',name:'Kit health check',sub:!L?'':L.checked?'Done. All kits checked.':age<3?'From 3 days old.':'Weighs every kit and checks eyes, ears and bellies.',price:25,show:!!L,ok:!!L&&!L.checked&&age>=3,
     fx:()=>{L.checked=true;L.health=clamp(L.health+25);L.runtStr=clamp(L.runtStr+15);const does=L.kittens.filter(k=>k.sex==='doe').length;log('Dr. Adeyemi weighs each kit in a kitchen scale and checks eyes, ears and bellies. '+does+' '+(does===1?'doe':'does')+' and '+(L.kittens.length-does)+' '+(L.kittens.length-does===1?'buck':'bucks')+', all healthy. The smallest gets a vitamin drop. 25 coins.','good');}},
    {k:'spay',name:'Spay',sub:s.spayed?'Done.':(st==='kit'||st==='junior')?'From 4 months old.':s.pregnant?'Not while she is expecting.':s.litter?'Not while she is nursing.':'Permanent. No more litters, and a longer, healthier life for her.',price:80,
     ok:!s.spayed&&(st==='young'||st==='adult')&&!s.pregnant&&!s.litter,show:s.bornDay==null,
     fx:()=>{s.spayed=true;s.health=clamp(s.health+10);log(s.name+' comes home from her spay sleepy and wearing a soft little vest so she cannot nibble the stitches. In a week she is binkying again, and there will be no more litters.','story');}}
  ].filter(sv=>sv.show===undefined||sv.show);
  const h={};
  let html='<h2>Dr. Adeyemi, the farm vet</h2><div class="vetpic">'+vetSVG(s)+'</div><p>You have <b>'+s.money+'</b> coins. A visit costs one energy.</p>';
  services.forEach(sv=>{html+='<div class="item"><div>'+sv.name+'<small>'+sv.sub+'</small></div><div class="row" style="margin:0"><span class="price">'+sv.price+'</span><button class="btn" data-do="'+sv.k+'"'+(!sv.ok||s.money<sv.price||s.ap<1?' disabled':'')+'>Book</button></div></div>';
    h[sv.k]=()=>{if(!sv.ok||s.money<sv.price||s.ap<1)return;s.money-=sv.price;s.ap-=1;sv.fx();SFX.sparkle();closeModal();render();save();};});
  html+='<div class="row"><button class="btn primary" data-do="close">Leave</button></div>';
  openModal(html,h);
}
const NEIGHBOURS={
  abara:{who:'Mr. Abara',place:'the next farm',rabbit:'Jasper',fur:'agouti',sex:'buck',garden:'Mr. Abara\'s farmyard',thanks:'Mr. Abara sends over a sack of hay "for the mother". Six servings, now in your feed shed.',gift:s=>{s.inv.food+=6;}},
  lina:{who:'Lina',place:'the old mill',rabbit:'Biscuit',fur:'lop',sex:'doe',garden:'the mill garden',thanks:'Lina sends a jar of dried apple. Four treats.',gift:s=>{s.inv.treats+=4;}},
  okoro:{who:'the Okoro twins',place:'the house on the lane',rabbit:'Pepper',fur:'dutch',sex:'buck',garden:'the Okoro twins\' lawn',thanks:'The Okoro twins bring a basket of dandelions and a drawing of your rabbit. Three treats, and a very pleased rabbit.',gift:s=>{s.inv.treats+=3;s.stats.fun=clamp(s.stats.fun+10);}}
};
function suggestNames(n){const used=new Set(state.household.map(h=>h.name));const pool=KIT_NAMES.filter(x=>!used.has(x)).sort(()=>Math.random()-.5);const out=[];for(let i=0;i<n;i++)out.push(pool[i%pool.length]);return out;}
function ensureKitNames(){const L=state.litter;if(!L)return;const sug=suggestNames(L.kittens.length);L.kittens.forEach((k,i)=>{if(!k.name)k.name=k.sug||sug[i];if(!k.sex)k.sex=chance(.5)?'doe':'buck';});}
function sexBadge(sex){return '<span class="sex '+sex+'">'+(sex==='doe'?'♀ girl (doe)':'♂ boy (buck)')+'</span>';}
function birth(){
  const s=state,p=s.pregnant;s.pregnant=null;s.litters++;
  const count=p.count||(3+Math.floor(Math.random()*4)),nest=p.nest||0;
  const sug=suggestNames(count),kits=[];
  const coats=FUR_KEYS.slice().sort(()=>Math.random()-.5);
  for(let i=0;i<count;i++)kits.push({fur:coats[i%coats.length],name:'',sug:sug[i],sex:chance(.5)?'doe':'buck',decision:'',food:60,fun:40,clean:60,bond:10,water:60,health:65+nest*10});
  s.litter={kittens:kits,born:s.day,clean:55+nest*12,social:10,health:65+nest*10,runt:Math.floor(Math.random()*count),runtStr:45,runtFed:false,checked:false};
  log(s.name+' had her kits just before dawn, in the nest'+(nest>=2?' you helped her build':' she scraped together')+'. '+count+' of them, pink and blind and no bigger than your thumb. She has covered them with her own fur.','story');
  const does=kits.filter(k=>k.sex==='doe').length;
  let html='<h2>'+count+' kits</h2><p>At first light the nest is moving. Under a blanket of '+esc(s.name)+'\'s own soft fur there are '+count+' tiny kits, pink, eyes shut, squeaking. '+does+' '+(does===1?'girl':'girls')+' and '+(count-does)+' '+(count-does===1?'boy':'boys')+'. One is smaller than the rest.</p><p>Give each one a name.</p>';
  kits.forEach((k,i)=>{html+='<div class="pup-card"><svg viewBox="-46 -6 86 58" aria-hidden="true">'+beanSVG(i,k.fur)+'</svg><div>'+sexBadge(k.sex)+(i===s.litter.runt?'<span class="tag">The smallest</span>':'')+'<small style="display:block;color:var(--muted)">Coat: '+FURS[k.fur].label+'</small><input type="text" id="bn'+i+'" maxlength="14" placeholder="'+esc(k.sug)+'" aria-label="Name for kit '+(i+1)+'"></div></div>';});
  html+='<p class="stagenote">'+(nest>=2?'The deep nest you helped build is warm and dry. A good start. ':'The nest is thin. Keeping it clean and warm will matter. ')+'For the first weeks they need a clean nest, a well-fed mother and gentle hands, and the smallest needs top-up feeds. They are weaned at two months. At three months you decide where each one goes.</p><div class="row"><button class="btn primary" data-do="names">Welcome them</button></div>';
  openModal(html,{names:()=>{kits.forEach((k,i)=>{const el=$('#bn'+i);k.name=((el&&el.value||'').trim()||k.sug).slice(0,14);delete k.sug;});
    log('Their names: '+kits.map(k=>k.name+(k.sex==='doe'?' ♀':' ♂')).join(', ')+'.','good');closeModal();render();save();SFX.kitSqueak();openDeath();}});
  SFX.kitSqueak();
}
function kitPrice(L,i){return Math.round(18+L.health*.14+L.social*.18+(L.kittens[i].bond||0)*.12+(i===L.runt?(L.runtStr>=70?2:-6):0));}
/* "New family" from a household rabbit's care list: price, then a confirm pop-up */
function housePrice(h){const m=h.born===undefined?6:Math.floor((state.day-h.born)/DAYS_PER_MONTH);
  return clamp(Math.round(12+clamp(17-m,4,14)+(['spotted','harlequin','silver','chocolate'].includes(h.fur)?4:0)+h.health*.10+h.bond*.12+(h.food+h.water+h.fun+h.clean)/4*.10),15,60);}
function openHouseSell(i){
  const s=state;if(s.phase!=='home'||!s.household[i])return;const h=houseRec(i),price=housePrice(h),n=esc(h.name);
  let html='<h2>A new family for '+n+'?</h2><div class="pup-card"><svg viewBox="-90 -150 180 200" aria-hidden="true">'+rabbitSVG(h.fur,'happy',{outfit:h.outfit})+'</svg><div><b>'+n+'</b> '+sexBadge(h.sex);
  html+='<p>A kind family from the feed store noticeboard would love to give '+n+' a home. They offer <b>'+price+'</b> coins.</p></div></div>';
  html+='<div class="row"><button class="btn primary" data-do="close">Keep '+n+'</button><button class="btn" data-do="sell">Sell for '+price+' coins</button></div>';
  openModal(html,{sell:()=>{
    if(s.household[i]!==h)return;
    s.money+=price;s.household.splice(i,1);
    log(h.name+' goes to a good family from the feed store noticeboard. '+price+' coins, and a photo of '+h.name+' asleep in a child\'s lap.','story');
    SFX.jingle();houseAg=[];sel=anim;PLAY=null;closeAllBubbles();
    closeModal();render();save();
  }});
}
function giftTarget(){const s=state;return Object.keys(NEIGHBOURS).sort((a,b)=>(s.friends[a]||0)-(s.friends[b]||0))[0];}
/* three months: sell, give to a neighbour as a gift, or keep */
function openKitDecision(){
  const s=state,L=s.litter;ensureKitNames();
  L.kittens.forEach(k=>{k.decision=k.decision||'';});
  const room=MAX_WARREN-s.household.length;
  function keptSoFar(){return L.kittens.filter(k=>k.decision==='keep').length;}
  function draw(){
    let html='<h2>Three months old</h2><p>The kits are nearly as big as '+esc(s.name)+', fast and into everything. It is time to decide where each one goes. You can sell a kit to a good family through the feed store noticeboard, give one to a neighbour as a gift, or keep it on the farm.</p>';
    html+='<p>'+(L.social>=60?'Because you handled them often, they are bold and friendly, and families will pay more.':'They are still a little shy of hands, so they will fetch a little less.')+' You can keep up to '+room+' more rabbit'+(room===1?'':'s')+'.</p>';
    const g=giftTarget(),nb=NEIGHBOURS[g];
    L.kittens.forEach((k,i)=>{
      html+='<div class="pup-card"><svg viewBox="-90 -150 180 200" aria-hidden="true">'+rabbitSVG(k.fur,'happy')+'</svg><div><b>'+esc(k.name)+'</b> '+sexBadge(k.sex)+(i===L.runt?'<span class="tag">The smallest one</span>':'')+'<small style="display:block;color:var(--muted)">'+FURS[k.fur].label+', trust '+Math.round(k.bond||0)+'</small>';
      if(k.decision)html+='<div class="decided">'+(k.decision==='keep'?'Staying on the farm.':k.decision==='sell'?'Going to a family for '+k.price+' coins.':'A gift for '+NEIGHBOURS[k.to].who+'. Friendship +25.')+'</div>';
      else html+='<div class="choice"><button class="btn" data-do="sell'+i+'">Sell for '+kitPrice(L,i)+' coins</button><button class="btn" data-do="gift'+i+'">Gift to '+nb.who+'</button><button class="btn" data-do="keep'+i+'"'+(keptSoFar()>=room?' disabled':'')+'>Keep</button></div>';
      html+='</div></div>';
    });
    const all=L.kittens.every(k=>k.decision);
    html+='<div class="row"><button class="btn primary" data-do="done"'+(all?'':' disabled')+'>'+(all?'Close the chapter':'Decide for every kit')+'</button></div>';
    const h={done:finish};
    L.kittens.forEach((k,i)=>{
      h['sell'+i]=()=>{k.decision='sell';k.price=kitPrice(L,i);SFX.jingle();draw();};
      h['gift'+i]=()=>{k.decision='gift';k.to=g;SFX.sparkle();draw();};
      h['keep'+i]=()=>{if(keptSoFar()>=room)return;k.decision='keep';SFX.honk();draw();};
    });
    openModal(html,h);
  }
  function finish(){
    const kept=L.kittens.filter(k=>k.decision==='keep'),sold=L.kittens.filter(k=>k.decision==='sell'),gifts=L.kittens.filter(k=>k.decision==='gift');
    kept.forEach(k=>s.household.push({name:k.name,fur:k.fur,sex:k.sex,born:L.born,lifespan:rollLife()}));
    if(sold.length){const tot=sold.reduce((a,k)=>a+k.price,0);s.money+=tot;log(sold.map(k=>k.name).join(', ')+' '+(sold.length===1?'goes':'go')+' to families from the feed store noticeboard. '+tot+' coins, and a photo of '+sold[0].name+' asleep in a child\'s jumper.','story');}
    gifts.forEach(k=>{const nb=NEIGHBOURS[k.to];s.friends[k.to]=(s.friends[k.to]||0)+25;nb.gift(s);log(k.name+' goes to '+nb.who+' at '+nb.place+', as a gift and a friend for '+nb.rabbit+'. '+nb.thanks,'good');});
    if(kept.length)log(kept.map(k=>k.name).join(', ')+' '+(kept.length===1?'stays':'stay')+' on the farm. '+s.name+' pretends not to care and then washes '+(kept.length===1?'their':'all their')+' ears.','story');
    if(L.runtStr>=70)log('The smallest kit, the one you fed by dropper, is now the first to the hay and the last to bed.','good');
    s.litter=null;s.cooldown=6;kitAg=[];
    log('Dr. Adeyemi mentions, gently, that '+s.name+' can be spayed whenever you are ready. Otherwise there will be more kits, and soon. It is your call.');
    closeModal();render();save();openDeath();
  }
  draw();
}

