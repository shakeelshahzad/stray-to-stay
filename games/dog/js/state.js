'use strict';
/* Constants, game data, the state (newState, migrate) and saving to localStorage. The small helpers ($, clamp, rnd, chance, esc, shade) are in shared/helpers.js. */
const DAYS_PER_MONTH=5;
const SAVE_KEY='stray-to-stay-dog-v1';
const GESTATION=10;
const PUP_DAYS=15; /* puppies are 3 months old after 15 game days */
const KITCHEN_CAP=40,MILK_CAP=12;

const FURS={
  golden:{label:'golden, like a little retriever',base:'#d9a757',stripe:null,belly:'#f3dfb7'},
  black:{label:'all black, with a white chest',base:'#2e2e3a',stripe:null,belly:'#f1ecdf'},
  brown:{label:'chocolate brown',base:'#6b4a33',stripe:null,belly:'#c9a98a'},
  spotted:{label:'white with black spots',base:'#f3ece0',stripe:null,belly:'#f3ece0',patches:['#2e2e3a','#2e2e3a']},
  brindle:{label:'a brindle',base:'#a67b50',stripe:'#5a3a22',belly:'#ead5b8'},
  collie:{label:'black and white, like a small collie',base:'#2e2e3a',stripe:null,belly:'#f1ecdf',tux:true},
  /* coats used only by the neighbours' dogs */
  beagle:{label:'a beagle',base:'#b8763e',stripe:null,belly:'#f3ece0',patches:['#3a2a20','#3a2a20']},
  grey:{label:'a grey whippet',base:'#8b8f9c',stripe:null,belly:'#d9dbe2'},
  red:{label:'a red setter',base:'#b5532c',stripe:null,belly:'#d98a5c'},
  /* extra coats that only puppies can be born with */
  cream:{label:'cream',base:'#ead7ae',stripe:null,belly:'#f8efdc'},
  merle:{label:'blue merle',base:'#9aa0ad',stripe:null,belly:'#ecebef',patches:['#3b3f4a','#3b3f4a']},
  tan:{label:'black and tan',base:'#2e2e3a',stripe:null,belly:'#c98a4b'}
};
const PUP_FURS=Object.keys(FURS);
/* wardrobe: collars, tags and colours are free; outfits are bought at the shop once per size. Choices are saved on each dog */
const WCOLORS={red:'#d9534f',pink:'#ec8f9f',orange:'#ef8a3c',gold:'#f3b354',green:'#5fae6e',blue:'#5b8def',purple:'#9b6cd1',black:'#2e2e3a',white:'#f4efe6'};
const WTAGS={none:'No tag',round:'Round',heart:'Heart',star:'Star',bone:'Bone'};
const WWEAR={none:'Nothing',bandana:'Bandana',bow:'Bow',hat:'Party hat',sweater:'Sweater',dress:'Dress',stripes:'Striped shirt',pyjamas:'Star pyjamas',raincoat:'Raincoat'};
const WEAR_PRICE={bandana:10,bow:10,hat:12,sweater:18,dress:20,stripes:16,pyjamas:22,raincoat:25};
/* outfit sizes follow the age stage: Small for babies and puppies, Medium for young dogs, Large for grown dogs */
const SIZE_KEYS=['small','medium','large'],SIZE_LABEL={small:'Small',medium:'Medium',large:'Large'};
function sizeOf(stage){return stage==='adult'?'large':stage==='young'?'medium':'small';}
/* the size of the main dog, a puppy or a household dog, from the real state (also inside migrate and subject views) */
function dogSize(st,o){const r=st.__real||st;if(o&&o.__rec)o=o.__rec;if(o===r)return sizeOf(stageOf(r));return sizeOf(stageOf({__pupAge:r.day-(typeof o.born==='number'?o.born:r.litter.born)}));}
function allDogs(st){return [st].concat(st.litter?st.litter.kittens||[]:[],st.household||[]);}
const LOOK0={collar:'red',tag:'round',tagColor:'gold',wear:'none',wearColor:'blue'};
function lookOf(o){const l=Object.assign({},LOOK0,(o&&o.look)||{});if(!WCOLORS[l.collar])l.collar='red';if(!WTAGS[l.tag])l.tag='round';if(!WCOLORS[l.tagColor])l.tagColor='gold';if(!WWEAR[l.wear])l.wear='none';if(!WCOLORS[l.wearColor])l.wearColor='blue';return l;}
function lookKey(o){const l=lookOf(o);return l.collar+l.tag+l.tagColor+l.wear+l.wearColor;}
const FUR_KEYS=['golden','black','brown','spotted','brindle','collie'];
const STAGES={
  baby:{label:'Baby puppy',scale:.52,note:'About a month old. She can only drink puppy milk, and she tires fast.'},
  kitten:{label:'Puppy',scale:.7,note:'Two to six months. Solid food now, endless play, and she is due her vaccine.'},
  young:{label:'Young dog',scale:.88,note:'Six months to a year. Bold and curious. Old enough to be spayed, if you choose.'},
  adult:{label:'Grown dog',scale:1,note:'A year and up. Settled and devoted. If she is not spayed, puppies are possible.'}
};
const PUP_NAMES=['Pip','Mochi','Biscuit','Juniper','Olive','Pepper','Clove','Nori','Tofu','Maple','Fig','Bean','Pebble','Sprout','Dot','Wren'];
const IDLE={
  baby:['She is asleep in your slipper, which is bigger than she is.','She tries to climb onto the sofa, gets one paw up, and slides back down.','She is chewing on your shoelace with great seriousness.'],
  kitten:['She is carrying a sock around the room and will not say where she found it.','She has discovered her own tail. It is a worthy opponent.','She is asleep upside down in the bed, paws in the air, snoring.'],
  young:['She sits by the window at dusk and watches the street she came from.','She woofs, softly, at a pigeon on the sill.','She follows you from room to room, just to be near.'],
  adult:['She is stretched out on the rug, eyes half closed, tail thumping at nothing.','She greets you at the door with a shoe in her mouth, as a gift.','She has claimed the warm spot on the sofa and is pretending to be asleep.']
};
const STAGE_TEXT={
  kitten:n=>n+' is two months old. She can eat proper puppy food now and has discovered that chair legs are for chewing. The vet will want to see her for a vaccine.',
  young:n=>'Six months. '+n+' is long-legged and sure of herself. The bottle is a distant memory.',
  adult:n=>'A year since the rainy night. '+n+' is a grown dog, glossy and steady. The neighbourhood dogs have started to notice her.'
};
const EVENTS=[
  {w:3,text:n=>'You find a coin wedged in the sofa. Lucky.',fx:s=>{s.money+=5;}},
  {w:3,text:n=>'Mrs. Okafor from upstairs leaves a tin of dog food at your door with a note: "For the little one."',fx:s=>{s.kitchen.food=Math.min(KITCHEN_CAP,s.kitchen.food+1);}},
  {w:2,text:n=>n+' chewed the corner of the rug into a fringe. Fluff everywhere.',fx:s=>{s.stats.clean=clamp(s.stats.clean-15);}},
  {w:3,text:n=>n+' climbed onto the bed at dawn and licked your face until you woke.',fx:s=>{s.stats.bond=clamp(s.stats.bond+5);}},
  {w:2,text:n=>'An accident by the door. You find it with your foot.',fx:s=>{s.stats.clean=clamp(s.stats.clean-10);}},
  {w:2,text:n=>'Thunder all night. '+n+' hid in the bath and shook until morning.',fx:s=>{s.stats.fun=clamp(s.stats.fun-10);}},
  {w:3,text:n=>'Sun on the floor all morning. '+n+' lay in it on her back, legs in the air.',fx:s=>{s.stats.fun=clamp(s.stats.fun+10);}},
  {w:2,text:n=>'You slept well for once. There is time for one more thing today.',fx:s=>{s.ap+=1;}},
  {w:1,text:n=>'Fleas. You spot one on '+n+"'s belly. She needs a thorough brushing.",fx:s=>{s.stats.clean=clamp(s.stats.clean-25);}},
  {w:2,stage:'baby',text:n=>n+' took four wobbly steps across the rug, then sat down hard, surprised at herself.',fx:s=>{s.stats.bond=clamp(s.stats.bond+3);}},
  {w:2,stage:'kitten',text:n=>'Zoomies at 3 a.m. '+n+' ran laps round the sofa, the table, and your legs.',fx:s=>{s.stats.fun=clamp(s.stats.fun+12);}},
  {w:2,stage:'young',text:n=>n+' brought you a sock and set it on your pillow. A gift.',fx:s=>{s.stats.bond=clamp(s.stats.bond+6);}},
  {w:2,stage:'adult',text:n=>'The postman came. '+n+' barked at him, then wagged at him. Both, somehow.',fx:s=>{s.stats.fun=clamp(s.stats.fun+8);}}
];

const TOYS={
  rope:{name:'Tug rope',price:15,fun:22,bond:4,sub:'Tug of war. She growls like a much bigger dog.',log:n=>n+' grabs the rope, growls like a much bigger dog, and will not let go.'},
  teddy:{name:'Teddy bear',price:18,fun:14,bond:6,sub:'She carries it to bed and cuddles it.',log:n=>n+' carries the teddy to her bed, very carefully, and lies down with her chin on it.'},
  fish:{name:'Plush fish',price:12,fun:18,bond:3,sub:'Shake it, toss it, pounce on it.',log:n=>n+' shakes the fish until it is definitely dead, throws it, and pounces on it again.'},
  giraffe:{name:'Squeaky giraffe',price:16,fun:20,bond:3,sub:'Very squeaky. She prances with it.',log:n=>n+' prances round the room with the giraffe, squeaking it with every step.'},
  frisbee:{name:'Frisbee',price:14,fun:24,bond:4,sub:'Sails across the room. She leaps to catch it.',log:n=>'You throw the frisbee. '+n+' launches herself after it and snatches it out of the air.'},
  duck:{name:'Rubber duck',price:8,fun:15,bond:2,sub:'Quacks when she noses it along.',log:n=>n+' pushes the rubber duck across the floor with her nose. Quack. Quack. Quack.'},
  bubbles:{name:'Bubble machine',price:28,fun:26,bond:3,sub:'She snaps at every bubble. None survive.',log:n=>'Bubbles fill the room. '+n+' leaps and snaps at every one until none are left.'},
  puzzle:{name:'Treat puzzle',price:22,fun:16,bond:3,sub:'She noses the sliders until treats fall out. Food +4.',log:n=>n+' noses at the treat puzzle with total focus until every treat is out.'}
};
const TOY_KEYS=Object.keys(TOYS);
const NEIGHBOURS=[
  {id:'okafor',who:'Mrs. Okafor upstairs',short:'Mrs. Okafor',dog:'Biscuit',fur:'beagle',sex:'boy',bark:230,note:'An old beagle who thinks he is still a puppy'},
  {id:'tomas',who:'Tomás next door',short:'Tomás',dog:'Rocket',fur:'grey',sex:'boy',bark:260,note:'A lanky grey whippet who never walks anywhere'},
  {id:'priya',who:'Priya across the road',short:'Priya',dog:'Mango',fur:'red',sex:'girl',bark:210,note:'A red setter with strong opinions about squirrels'}
];
const FRIENDS=[
  {name:'Amara from work',gift:'food',text:'a sack of food, 8 meals'},
  {name:'Jun and his kids',gift:'treats',text:'a big jar of treats'},
  {name:'Grandma Rose',gift:'coins',text:'a card with 20 coins in it'},
  {name:'the Hendersons',gift:'toy',text:'a new toy'},
  {name:'your cousin Sam',gift:'food',text:'a sack of food, 8 meals'}
];
const MOTHER_CARE=[
  n=>n+' washed every puppy from nose to tail, twice, while they complained.',
  n=>n+' taught the boldest puppy to sit by doing it herself, over and over, until it copied her.',
  n=>n+' nursed the litter in a heap by the radiator. Small, contented grunts all evening.',
  n=>n+' played tag with the puppies round the rug and let them win.',
  n=>n+' carried a wandering puppy back to the nest by the scruff, very gently.'
];

let state=null;
let laser=null;
let strg=null,visit=null,bedtime=false,crowd=[];

function newState(){
  return {
    v:4,phase:'intro',intro:0,day:1,music:true,ap:5,apMax:5,name:'',fur:rnd(FUR_KEYS),
    stats:{food:45,water:40,fun:30,clean:30,bond:8},
    health:55,money:60,inv:{treats:0},kitchen:{food:0,milk:2},toys:{},
    vaccinated:false,sick:false,pregnant:null,litter:null,household:[],
    spayed:false,litters:0,cooldown:0,dayBond:0,log:[],
    neighbours:{},friendship:0,stringXP:0,room:{size:0,layout:{},rot:{}},missions:{},event:null,
    clothes:{small:[],medium:[],large:[]},
    sex:'girl',lifespan:rollLife(),bornDay:null,deaths:[]
  };
}
/* old age: every grown dog lives 300 to 400 days. A dog already past a fresh roll gets 10 more days. */
function rollLife(){return 300+Math.floor(Math.random()*101);}
function graceLife(age){const l=rollLife();return l<=age?age+10:l;}
/* the main dog's age in days for old age: from day 1, or from her own birth day once a household dog took over */
function mainAge(s){return s.bornDay!=null?s.day-s.bornDay:s.day;}
/* Older saves kept food, milk and the tug rope in inv. Move them to the kitchen and the toy box. */
function migrate(st){
  if(!st)return st;
  st.inv=st.inv||{};
  if(!st.kitchen)st.kitchen={food:st.inv.food||0,milk:st.inv.milk||0};
  if(!st.toys){st.toys={};if(st.inv.toys>0)st.toys.rope=true;}
  delete st.inv.food;delete st.inv.milk;delete st.inv.toys;
  if(typeof st.inv.treats!=='number')st.inv.treats=0;
  st.household=(st.household||[]).map(h=>Object.assign({},h,{name:h.name,fur:FURS[h.fur]?h.fur:'golden',sex:h.sex||(chance(.5)?'girl':'boy'),born:typeof h.born==='number'?h.born:st.day-60,look:h.look}));
  if(!st.sex)st.sex='girl';if(st.bornDay===undefined)st.bornDay=null;if(!Array.isArray(st.deaths))st.deaths=[];
  if(typeof st.lifespan!=='number')st.lifespan=graceLife(mainAge(st));
  st.household.forEach(h=>{if(typeof h.lifespan!=='number')h.lifespan=graceLife(st.day-h.born);});
  if(st.litter){const L=st.litter;(L.kittens||[]).forEach((k,i)=>{if(!k.sex)k.sex=chance(.5)?'girl':'boy';if(!FURS[k.fur])k.fur=rnd(PUP_FURS);if(typeof k.bond!=='number')k.bond=0;if(!k.name)k.name=PUP_NAMES[(L.born+i*3)%PUP_NAMES.length];if(k.decision==='home')k.decision='';});}
  if(!st.neighbours)st.neighbours={};
  if(typeof st.music!=='boolean')st.music=true;
  if(typeof st.friendship!=='number')st.friendship=0;
  if(typeof st.stringXP!=='number')st.stringXP=0;
  roomOf(st);msOf(st);if(st.event===undefined)st.event=null;
  /* outfits: owned per size; an outfit a dog already wears counts as owned in its size, so old saves keep it */
  if(!st.clothes||typeof st.clothes!=='object')st.clothes={};
  SIZE_KEYS.forEach(z=>{if(!Array.isArray(st.clothes[z]))st.clothes[z]=[];});
  allDogs(st).forEach(d=>{const w=d.look&&d.look.wear,a=w&&w!=='none'&&WWEAR[w]&&st.clothes[dogSize(st,d)];if(a&&a.indexOf(w)<0)a.push(w);});
  if(st.litter)(st.litter.kittens||[]).forEach(k=>ensurePupStats(k));
  /* v4: the flats got bigger (Studio 6 to 8 units). Moved pieces keep their place by their walls, like "Make bigger". */
  if(!(st.v>=4)){const rm=st.room,So=[6,7.2,8.4,9.8][rm.size]||6,Sn=ROOM_SIZES[rm.size].s,f=So/Sn;
    for(const k in rm.layout){const uv=rm.layout[k].map(x=>+(x*f+(x>.5?1-f:0)).toFixed(3)),p=isoP(uv[0],uv[1]),c=clampFloor(p[0],p[1],Sn),q=isoUV(c[0],c[1]);
      rm.layout[k]=[+q[0].toFixed(3),+q[1].toFixed(3)];}}
  st.v=4;return st;
}
/* the main dog's day count for her age; a promoted dog counts from her own birth day */
function ageDay(s){return s.bornDay!=null?s.day-s.bornDay-4:s.day;}
function ageMonths(s){if(s.__pupAge!==undefined)return Math.floor(s.__pupAge/DAYS_PER_MONTH);return 1+Math.floor((ageDay(s)-1)/DAYS_PER_MONTH);}
function stageOf(s){if(s.__pupAge!==undefined){const a=s.__pupAge;return a<10?'baby':a<30?'kitten':a<60?'young':'adult';}const m=ageMonths(s);return m<2?'baby':m<6?'kitten':m<12?'young':'adult';}
function ageText(s){
  if(s.__pupAge!==undefined&&s.__pupAge<5)return s.__pupAge+(s.__pupAge===1?' day':' days');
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
  return {baby:'Chapter 1 · The rainy night',kitten:'Chapter 2 · Growing pains',young:'Chapter 3 · Finding her feet',adult:'Chapter 4 · Good dog'}[st];
}
function log(text,kind){text=forSex(text,subjSex());state.log.unshift({day:state.day,text:text,kind:kind||''});if(state.log.length>120)state.log.length=120;}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state.__real||state));}catch(e){}}
function load(){try{const r=localStorage.getItem(SAVE_KEY);return r?JSON.parse(r):null;}catch(e){return null;}}
let toastT=null;
function toast(msg,ms){const t=$('#toast');t.textContent=forSex(msg,subjSex());t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),ms||2400);}

