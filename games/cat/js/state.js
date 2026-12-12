'use strict';
/* Constants and the saved state: newState, migrate, save, load. The helpers are in shared/helpers.js. */
const DAYS_PER_MONTH=5;
const SAVE_KEY='stray-to-stay-v1';
const GESTATION=10;
const KITTEN_DECIDE=15; /* kittens decide at 3 months: 15 days at 5 days a month */

const FURS={
  orange:{label:'an orange tabby',base:'#e8963c',stripe:'#b8651f',belly:'#f9dfc0'},
  grey:{label:'a soft grey',base:'#9d9cb3',stripe:'#75748f',belly:'#dedcec'},
  black:{label:'all black, with a white chin',base:'#33333f',stripe:null,belly:'#f1ecdf'},
  calico:{label:'a calico',base:'#f3ece0',stripe:null,belly:'#f3ece0',patches:['#e8963c','#33333f']},
  tabby:{label:'a brown tabby',base:'#a67b50',stripe:'#664528',belly:'#ead5b8'},
  tuxedo:{label:'a tuxedo cat',base:'#33333f',stripe:null,belly:'#f1ecdf',tux:true},
  cream:{label:'a cream tabby',base:'#f0d3a4',stripe:'#d4a565',belly:'#fbecd2'},
  white:{label:'snow white',base:'#f4f1ea',stripe:null,belly:'#ffffff'},
  silver:{label:'a silver tabby',base:'#c5c8d2',stripe:'#7d8190',belly:'#eceef3'},
  tortie:{label:'a tortoiseshell',base:'#3a2f2a',stripe:null,belly:'#5a4030',patches:['#d9822b','#8a5a30']},
  ginger:{label:'a ginger and white',base:'#f4f1ea',stripe:null,belly:'#ffffff',patches:['#e8963c','#e8963c']}
};
const FUR_KEYS=Object.keys(FURS);
const STAGES={
  baby:{label:'Baby kitten',scale:.52,note:'About a month old. She can only drink kitten milk, and she tires fast.'},
  kitten:{label:'Kitten',scale:.7,note:'Two to six months. Solid food now, endless play, and she is due her vaccine.'},
  young:{label:'Young cat',scale:.88,note:'Six months to a year. Confident and curious. Old enough to be spayed, if you choose.'},
  adult:{label:'Grown cat',scale:1,note:'A year and up. Settled and affectionate. If she is not spayed, kittens are possible.'}
};
const KITTEN_NAMES=['Pip','Mochi','Biscuit','Juniper','Olive','Pepper','Clove','Nori','Tofu','Maple','Fig','Bean','Pebble','Sprout','Dot','Wren','Button','Ziggy','Luna','Pickle','Hazel','Socks','Momo','Kiwi','Toffee','Sunny','Ollie','Peanut','Ruby','Basil'];
const IDLE={
  baby:['She is asleep in your slipper.','She tries to climb the curtain, gets one foot up, and falls over.','She is chewing on your shoelace with great seriousness.'],
  kitten:['She is stalking a dust mote across the floor.','She has found the top of the fridge. She is very proud.','She is asleep upside down in the cat bed, paws in the air.'],
  young:['She sits in the window at dusk and watches the street she came from.','She chirps at a pigeon on the sill.','She follows you from room to room, just to be near.'],
  adult:['She is loafed on the rug, eyes half closed, purring at nothing.','She greets you at the door, tail straight up.','She has claimed the warm spot on your laptop.']
};
const STAGE_TEXT={
  kitten:n=>n+' is two months old. She can eat proper kitten food now and has discovered that curtains are for climbing. The vet will want to see her for a vaccine.',
  young:n=>'Six months. '+n+' is long-legged and sure of herself. The bottle is a distant memory.',
  adult:n=>'A year since the rainy night. '+n+' is a grown cat, sleek and steady. The neighbourhood cats have started to notice her.'
};
const EVENTS=[
  {w:3,text:n=>'You find a coin wedged in the sofa. Lucky.',fx:s=>{s.money+=5;}},
  {w:3,text:n=>'Mrs. Okafor from upstairs leaves a tin of cat food at your door with a note: "For the little one." It goes in the kitchen.',fx:s=>{s.pantry=(s.pantry||0)+3;}},
  {w:2,text:n=>n+' knocked the plant off the sill. Soil everywhere.',fx:s=>{s.stats.clean=clamp(s.stats.clean-15);}},
  {w:3,text:n=>n+' climbed onto your chest at dawn and purred until you woke.',fx:s=>{s.stats.bond=clamp(s.stats.bond+5);}},
  {w:2,text:n=>'A hairball on the rug. You find it with your foot.',fx:s=>{s.stats.clean=clamp(s.stats.clean-10);}},
  {w:2,text:n=>'Thunder all night. '+n+' hid under the bed and would not come out.',fx:s=>{s.stats.fun=clamp(s.stats.fun-10);}},
  {w:3,text:n=>'Sun on the windowsill all morning. '+n+' stretched out in it like a loaf.',fx:s=>{s.stats.fun=clamp(s.stats.fun+10);}},
  {w:2,text:n=>'You slept well for once. There is time for one more thing today.',fx:s=>{s.ap+=1;}},
  {w:1,text:n=>'Fleas. You spot one on '+n+"'s belly. She needs a thorough brushing.",fx:s=>{s.stats.clean=clamp(s.stats.clean-25);}},
  {w:2,stage:'baby',text:n=>n+' took four wobbly steps across the rug, then sat down hard, surprised at herself.',fx:s=>{s.stats.bond=clamp(s.stats.bond+3);}},
  {w:2,stage:'kitten',text:n=>'Zoomies at 3 a.m. '+n+' ran laps over the bed, the dresser, and your face.',fx:s=>{s.stats.fun=clamp(s.stats.fun+12);}},
  {w:2,stage:'young',text:n=>n+' brought you a sock and set it on your pillow. A gift.',fx:s=>{s.stats.bond=clamp(s.stats.bond+6);}},
  {w:2,stage:'adult',text:n=>'A parcel came. '+n+' has claimed the box. The box is hers now.',fx:s=>{s.stats.fun=clamp(s.stats.fun+8);}}
];

let state=null;
let laser=null;

function newState(){
  return {
    phase:'intro',intro:0,day:1,ap:5,apMax:5,name:'',fur:rnd(FUR_KEYS),
    stats:{food:45,water:40,fun:30,clean:30,bond:8},
    health:55,money:60,inv:{milk:2,food:0,toys:0,treats:0},
    vaccinated:false,sick:false,pregnant:null,litter:null,household:[],
    spayed:false,litters:0,cooldown:0,dayBond:0,log:[],
    pantry:0,toys:[],friends:0,catches:0,giftThanks:0,
    layout:{},roomSize:0,missions:{},counts:{},event:null,music:false,
    clothes:{small:[],medium:[],large:[]},
    lifespan:rollLife(),bornDay:null,sex:'f',deaths:[]
  };
}
/* Every cat lives 300 to 400 days, picked once. A cat already that old gets 10 more days, so an update never takes a cat overnight. */
function rollLife(){return 300+Math.floor(Math.random()*101);}
function graceLife(age){const l=rollLife();return age>=l?age+10:l;}
/* The main cat's age in days: the day count, or days since her own birth once a kept cat has taken over. */
function mainAge(st){return st.bornDay!=null?st.day-st.bornDay:st.day;}
/* Fill in anything an older save does not have. Old food tins move into the new kitchen. */
function migrate(st){
  if(st.pantry===undefined){st.pantry=(st.inv&&st.inv.food)||0;if(st.inv)st.inv.food=0;}
  if(st.lifespan===undefined)st.lifespan=graceLife(mainAge(st));
  const base=newState();for(const k in base)if(st[k]===undefined)st[k]=base[k];
  if(!Array.isArray(st.toys))st.toys=[];
  if(!FURS[st.fur])st.fur='grey';
  if(st.litter){st.litter.kittens.forEach((k,i)=>fixKitten(k,i,st));if(st.litter.momCare===undefined)st.litter.momCare=0;}
  (st.household||[]).forEach((c,i)=>fixHH(c,i,st));
  if(!st.clothes||typeof st.clothes!=='object')st.clothes={};
  SIZE_KEYS.forEach(z=>{if(!Array.isArray(st.clothes[z]))st.clothes[z]=[];});
  /* whatever a cat already wears counts as bought in its size, so nothing comes off on load */
  allCats(st).forEach(c=>{const o=c.look&&c.look.outfit,a=o&&st.clothes[catSize(st,c)];if(a&&a.indexOf(o.kind)<0)a.push(o.kind);});
  return st;
}
function fixHH(c,i,st){st=st||state;if(!c.sex)c.sex=chance(.5)?'f':'m';if(!FURS[c.fur])c.fur=rnd(FUR_KEYS);if(c.born===undefined)c.born=st.day-90;if(c.lifespan===undefined)c.lifespan=graceLife(st.day-c.born);
  if(!c.st)c.st={food:70,water:70,fun:60,clean:70,bond:40,health:90};const t=c.st;['food','water','fun','clean','bond'].forEach(k=>{if(t[k]===undefined)t[k]=60;});if(t.health===undefined)t.health=90;}
function petChips(s){
  syncKits();syncHH();const list=actorList();if(list.length<2)return '';
  return '<div class="sgn-cats" role="group" aria-label="Your cats">'+list.map(a=>{const r=petRec(a),fur=a===mom?s.fur:r&&r.fur;if(a!==mom&&!r)return '';const F=FURS[fur]||FURS.grey,id=actorId(a);
    return '<button class="petchip'+(a.hid===undefined&&a!==mom?' kit':'')+(a===selA?' on':'')+'" data-pet="'+id+'" title="Care for '+esc(nameOf(a))+'"><i style="background:linear-gradient(135deg,'+F.base+' 55%,'+F.belly+' 55%)"></i>'+esc(nameOf(a))+'</button>';}).join('')+'</div>';
}
function hhStage(c){return stageOf({day:state.day-c.born-4});}
/* Clothes sizes by age: Small up to 5 months, Medium 6-11, Large a year and up. */
const SIZE_KEYS=['small','medium','large'],SIZE_LABEL={small:'Small',medium:'Medium',large:'Large'};
function sizeOf(stage){return stage==='adult'?'large':stage==='young'?'medium':'small';}
/* The size of the main cat (st itself), a kitten or a household cat, read from st so it works inside migrate. */
function catSize(st,c){return sizeOf(stageOf({day:c===st?ageDay(st):c.born!==undefined?st.day-c.born-4:st.day-st.litter.born-4}));}
function allCats(st){return [st].concat(st.litter?st.litter.kittens:[],st.household||[]);}
function newKitStats(){return {food:70,water:70,fun:50,clean:70,bond:15};}
function fixKitten(k,i,st){if(!k.sex)k.sex=chance(.5)?'f':'m';if(!FURS[k.fur])k.fur=rnd(FUR_KEYS);if(!k.st)k.st=newKitStats();if(k.st.water===undefined)k.st.water=70;if(!k.name)k.name=KITTEN_NAMES[((st||state).day+i*3)%KITTEN_NAMES.length];}
function sexLabel(k){return k.sex==='m'?'boy \u2642':'girl \u2640';}
function kitAgeText(d){if(d<=0)return 'newborn';if(d<DAYS_PER_MONTH){const w=Math.max(1,Math.round(d*4/DAYS_PER_MONTH));return w+(w===1?' week':' weeks')+' old';}const m=Math.floor(d/DAYS_PER_MONTH);return m+(m===1?' month':' months')+' old';}
/* The day number a stage is read from. A promoted main cat counts like a household cat: days since birth, minus 4. */
function ageDay(s){return s.bornDay!=null?s.day-s.bornDay-4:s.day;}
function ageMonths(s){return 1+Math.floor((ageDay(s)-1)/DAYS_PER_MONTH);}
function stageOf(s){const m=ageMonths(s);return m<2?'baby':m<6?'kitten':m<12?'young':'adult';}
function ageText(s){
  const m=ageMonths(s);
  if(m<12)return m+(m===1?' month':' months');
  const y=Math.floor(m/12),r=m%12;
  return y+(y===1?' year':' years')+(r?' '+r+' mo':'');
}
function chapterOf(s){
  if(s.litter)return 'Chapter 6 · Small voices';
  if(s.pregnant)return 'Chapter 5 · Expecting';
  if(s.litters>0)return 'Chapter 7 · The house she built';
  const st=stageOf(s);
  return {baby:'Chapter 1 · The rainy night',kitten:'Chapter 2 · Growing pains',young:'Chapter 3 · Her own cat',adult:'Chapter 4 · Window season'}[st];
}
function subjMale(){try{const k=subjKit();return k?k.sex==='m':!!(state&&state.sex==='m');}catch(e){return false;}}
function himify(t){if(!subjMale())return t;return t.replace(/\bherself\b/g,'himself').replace(/\bShe\b/g,'He').replace(/\bshe\b/g,'he').replace(/\bHer\b/g,'His').replace(/\bher\b(?=( first| from|[.,!?]))/g,'him').replace(/\bher\b/g,'his');}
/* own: the text already has the right pronouns for the cat it is about, so himify leaves it alone */
function log(text,kind,own){if(!own)text=himify(text);state.log.unshift({day:state.day,text:text,kind:kind||''});if(state.log.length>120)state.log.length=120;}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}}
function load(){try{const r=localStorage.getItem(SAVE_KEY);return r?JSON.parse(r):null;}catch(e){return null;}}
let toastT=null;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2400);}

