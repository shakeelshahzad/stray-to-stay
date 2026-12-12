'use strict';
/* Constants and the saved state: newState, save, load, toast. */
const DAYS_PER_MONTH=5;
const SAVE_KEY='stray-to-stay-rabbit-v1';
const GESTATION=6;      /* rabbits carry for about a month */
const WEANING=10;       /* kits leave at about eight weeks */
const MAX_WARREN=4;
const KIT_DECIDE=15;    /* three months: time to choose sell, gift or keep */

const FURS={
  agouti:{label:'wild brown, like a little hare',base:'#a8845c',belly:'#efe0c6'},
  white:{label:'snow white',base:'#f6f1e7',belly:'#ffffff'},
  dutch:{label:'black and white, like a Dutch rabbit',base:'#34313a',belly:'#f6f1e7',tux:true,dark:true},
  lop:{label:'soft grey, with ears that hang down',base:'#9c9aa8',belly:'#e9e7ee',lop:true},
  sandy:{label:'sandy gold',base:'#dba75e',belly:'#f8e9c9'},
  spotted:{label:'white with cocoa spots',base:'#f6f1e7',belly:'#ffffff',patches:'#7a5338'},
  black:{label:'glossy black',base:'#2e2a30',belly:'#4a4550',dark:true},
  chocolate:{label:'rich chocolate brown',base:'#6b4a36',belly:'#a88a72',dark:true},
  silver:{label:'chinchilla silver',base:'#b8b6bc',belly:'#eeeef0'},
  harlequin:{label:'harlequin, orange with black patches',base:'#e09a4a',belly:'#f6e2c4',patches:'#3a3038'}
};
const FUR_KEYS=Object.keys(FURS);
const STAGES={
  kit:{label:'Baby kit',scale:.44,note:'About a month old. She can only drink kit milk from a bottle, and she tires fast.'},
  junior:{label:'Young bunny',scale:.62,note:'Two to four months. Hay and pellets now, zoomies and binkies, and she is due her vaccine.'},
  young:{label:'Teen rabbit',scale:.82,note:'Four to six months. Bold and nosy. Old enough to be spayed, if you choose.'},
  adult:{label:'Grown doe',scale:1,note:'Six months and up. A grown doe. If she is not spayed, kits are very likely. Rabbits are rabbits.'}
};
const KIT_NAMES=['Clover','Thistle','Hazel','Bramble','Pip','Nettle','Fern','Dandy','Acorn','Barley','Sorrel','Burdock','Poppy','Bean','Mallow','Rye','Sage','Tansy'];
const IDLE={
  kit:['She is asleep in your gardening glove, which is bigger than she is.','She tries to wash her own ears, loses her balance, and tips over.','She is nibbling a single blade of hay with great seriousness.'],
  junior:['She has found the wheelbarrow and will not come out from under it.','She does a binky for no reason at all: a jump, a twist, a very proud landing.','She is flat out in the sun like a small furry pancake.'],
  young:['She stands up tall on her back legs to see over the fence.','She has dug a hole. It is a very good hole and she would like you to look at it.','She follows you across the yard, nudging your boot with her nose.'],
  adult:['She is loafed by the hutch, eyes half closed, nose still going.','She runs a slow circle round your feet and honks softly. That means she likes you.','She has rearranged all the hay in the hutch. It was wrong before.']
};
const STAGE_TEXT={
  junior:n=>n+' is two months old. She eats hay and pellets now, and this morning she did her first binky: a jump with a twist in the air. The farm vet will want to see her for a vaccine.',
  young:n=>'Four months. '+n+' is long-eared and sure of herself, and the whole yard is hers. The bottle is a distant memory.',
  adult:n=>'Six months since the storm. '+n+' is a grown doe, sleek and steady. The buck from the next farm has started sitting by the fence.'
};
const EVENTS=[
  {w:3,text:n=>'You find a coin in the pocket of the old barn coat. Lucky.',fx:s=>{s.money+=5;}},
  {w:3,text:n=>'Mr. Abara from the next farm leaves a bag of hay at the gate with a note: "For the little one."',fx:s=>{s.inv.food++;}},
  {w:2,text:n=>n+' dug under the hutch overnight. There is straw and soil everywhere.',fx:s=>{s.stats.clean=clamp(s.stats.clean-15);}},
  {w:3,text:n=>n+' was waiting at the hutch door at dawn, standing on her back legs to see you coming.',fx:s=>{s.stats.bond=clamp(s.stats.bond+5);}},
  {w:2,text:n=>'It rained on the straw corner in the night. It is a soggy mess.',fx:s=>{s.stats.clean=clamp(s.stats.clean-10);}},
  {w:2,text:n=>'A fox barked past the hedge all night. '+n+' thumped her back foot until morning.',fx:s=>{s.stats.fun=clamp(s.stats.fun-10);}},
  {w:3,text:n=>'Warm sun on the yard all morning. '+n+' lay stretched out flat, back legs kicked out behind her.',fx:s=>{s.stats.fun=clamp(s.stats.fun+10);}},
  {w:2,text:n=>'You slept well for once. There is time for one more thing today.',fx:s=>{s.ap+=1;}},
  {w:1,text:n=>'Moulting. '+n+' is shedding fur in clumps. She needs a thorough brushing.',fx:s=>{s.stats.clean=clamp(s.stats.clean-25);}},
  {w:2,text:n=>'The hens laid well. You sell the spare eggs at the gate.',fx:s=>{s.money+=8;}},
  {w:2,stage:'kit',text:n=>n+' took three real hops across the grass, then sat down hard, surprised at herself.',fx:s=>{s.stats.bond=clamp(s.stats.bond+3);}},
  {w:2,stage:'junior',text:n=>'Zoomies at dawn. '+n+' ran laps of the yard and threw in three binkies.',fx:s=>{s.stats.fun=clamp(s.stats.fun+12);}},
  {w:2,stage:'young',text:n=>n+' dropped a dandelion on your boot. A gift.',fx:s=>{s.stats.bond=clamp(s.stats.bond+6);}},
  {w:2,stage:'adult',text:n=>'The hens wandered into her yard. '+n+' chased them out, then sat looking very pleased.',fx:s=>{s.stats.fun=clamp(s.stats.fun+8);}}
];

let state=null;
let clover=null;

function newState(){
  return {
    phase:'intro',intro:0,day:1,ap:5,apMax:5,name:'',fur:rnd(FUR_KEYS),
    stats:{food:45,water:40,fun:30,clean:30,bond:8},
    health:55,money:60,inv:{milk:2,food:0,toys:0,treats:0},
    vaccinated:false,sick:false,pregnant:null,litter:null,household:[],
    spayed:false,litters:0,cooldown:0,dayBond:0,teeth:10,picked:0,log:[],
    toys:{},friends:{},stringExp:0,music:true,
    sex:'doe',lifespan:rollLife(),bornDay:null,deaths:[]
  };
}
/* old age: every grown rabbit lives 300 to 400 days. A rabbit already past a fresh roll gets 10 more days. */
function rollLife(){return 300+Math.floor(Math.random()*101);}
function graceLife(age){const l=rollLife();return l<=age?age+10:l;}
/* the main rabbit's age in days for old age: from day 1, or from her own birth day once a household rabbit took over */
function mainAge(s){return s.bornDay!=null?s.day-s.bornDay:s.day;}
function ageMonths(s){return s.bornDay!=null?Math.floor((s.day-s.bornDay)/DAYS_PER_MONTH):1+Math.floor((s.day-1)/DAYS_PER_MONTH);}
function stageOf(s){const m=ageMonths(s);return m<2?'kit':m<4?'junior':m<6?'young':'adult';}
function ageText(s){return monthsText(ageMonths(s));}
function monthsText(m){
  if(m<12)return m+(m===1?' month':' months');
  const y=Math.floor(m/12),r=m%12;
  return y+(y===1?' year':' years')+(r?' '+r+' mo':'');
}
function stageLabel(s){const l=STAGES[stageOf(s)].label;return s.sex==='buck'?l.replace('doe','buck'):l;}
function chapterOf(s){
  if(s.litter)return 'Chapter 6 · A nest full of kits';
  if(s.pregnant)return 'Chapter 5 · Pulling fur';
  if(s.litters>0)return 'Chapter 7 · The warren she built';
  const st=stageOf(s);
  return {kit:'Chapter 1 · After the storm',junior:'Chapter 2 · First binkies',young:'Chapter 3 · Queen of the yard',adult:'Chapter 4 · Farm rabbit'}[st];
}
/* own: the text already has the right pronouns for the rabbit it is about, so a buck main rabbit's he/his leaves it alone */
function log(text,kind,own){if(!own&&state.sex==='buck')text=forMain(text);state.log.unshift({day:state.day,text:text,kind:kind||''});if(state.log.length>120)state.log.length=120;}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}}
function load(){try{const r=localStorage.getItem(SAVE_KEY);return r?JSON.parse(r):null;}catch(e){return null;}}
let toastT=null;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2400);}

