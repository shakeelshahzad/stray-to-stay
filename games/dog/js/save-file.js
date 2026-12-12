'use strict';
/* Save to a file, load from a file, paste a code, drag and drop. */
/* ---------- save to a file, load from a file ---------- */
function saveBlob(){return JSON.stringify({game:'stray-to-stay-dog',version:1,savedAt:new Date().toISOString(),state:state.__real||state},null,0);}
function saveFilename(){const n=(state.name||'dog').replace(/[^\w\- ]+/g,'').trim()||'dog';return 'stray-to-stay-dog-'+n+'-day'+state.day+'.json';}
const inViewer=!!(window.claude&&typeof window.claude.use==='function');
async function saveToFile(){
  const data=saveBlob(),name=saveFilename();
  if(inViewer){
    let dl=null;try{dl=await window.claude.use('downloads');}catch(e){dl=null;}
    if(dl){try{await dl.save({filename:name,data:data});toast('Saved as '+name);return;}catch(e){if(e&&e.code==='declined'){toast('Save cancelled.');return;}}}
    showSaveCode(data,name);return;
  }
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Saved as '+name);}
  catch(e){showSaveCode(data,name);}
}
function showSaveCode(data,name){
  openModal('<h2>Your save code</h2><p>Downloads are not available here, so copy this code and keep it somewhere safe (a note, an email to yourself). Paste it under Load to continue in any browser.</p><textarea class="code" id="saveCode" readonly></textarea><div class="row"><button class="btn primary" data-do="copy">Copy code</button><button class="btn" data-do="close">Done</button></div>',
    {copy:()=>{const ta=$('#saveCode');ta.select();const done=()=>toast('Copied. Paste it into Load on the other browser.');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(ta.value).then(done,()=>{try{document.execCommand('copy');done();}catch(e){toast('Select the code and copy it by hand.');}});else{try{document.execCommand('copy');done();}catch(e){toast('Select the code and copy it by hand.');}}}});
  $('#saveCode').value=data;
}
function parseSave(text){
  let obj;try{obj=JSON.parse(text);}catch(e){return null;}
  const st=obj&&obj.game==='stray-to-stay-dog'&&obj.state?obj.state:(obj&&obj.day&&obj.stats?obj:null);
  if(!st||typeof st.day!=='number'||!st.stats||!st.inv)return null;
  const base=newState();for(const k in base)if(st[k]===undefined&&k!=='v')st[k]=base[k];
  if(FUR_KEYS.indexOf(st.fur)<0)st.fur='golden';
  return migrate(st);
}
function loadFromText(text){
  const st=parseSave(text);
  if(!st){toast('That is not a Stray to Stay save file.');return;}
  const apply=()=>{if(state&&state.__real)state=state.__real;state=st;if(state.phase==='over')state=newState();lastSceneKey='';sel='main';G3.build=false;document.body.classList.remove('building');anim.queue=[];anim.step=null;anim.ball=null;anim.care=null;anim.x=400;anim.y=380;crowd=[];bedtime=false;veil(false);hideProp();padDoor(false);save();closeModal();render();toast('Loaded '+(state.name||'your game')+', day '+state.day+'.');SFX.yip();openDeath();};
  if(state&&state.phase==='home'&&state.day>1){
    openModal('<h2>Replace the current game?</h2><p>This loads '+esc(st.name||'a dog')+' at day '+st.day+' and replaces '+esc(state.name)+'\'s game at day '+state.day+' in this browser. Save the current game first if you want to keep it.</p><div class="row"><button class="btn primary" data-do="yes">Load it</button><button class="btn" data-do="close">Keep playing</button></div>',{yes:apply});
  }else apply();
}
function readFile(file){const r=new FileReader();r.onload=()=>loadFromText(String(r.result||''));r.onerror=()=>toast('Could not read that file.');r.readAsText(file);}
function openSaveMenu(){
  const s=state;
  openModal('<h2>Save and load</h2><p>Your game saves itself in this browser. To carry it to another computer or browser, save it to a file here and load that file there.</p>'
    +'<div class="item"><div>Save to a file<small>'+esc(s.name)+', day '+s.day+', '+ageText(s)+' old.</small></div><button class="btn primary" data-do="save">Save</button></div>'
    +'<div class="item"><div>Load from a file<small>Pick a save file from this computer.</small></div><label class="btn filebtn">Choose file<input type="file" id="loadFile" accept=".json,application/json,text/plain" aria-label="Load a save file"></label></div>'
    +'<div class="item" style="display:block"><div>Or paste a save code<small>From Copy code on another browser.</small></div><textarea class="code" id="loadCode" placeholder="Paste the save code here" style="margin-top:8px;min-height:70px"></textarea><div class="row" style="margin-top:8px"><button class="btn" data-do="paste">Load code</button></div></div>'
    +'<div class="row"><button class="btn" data-do="close">Back</button></div>',
    {save:()=>{saveToFile();},paste:()=>{const t=$('#loadCode').value.trim();if(!t){toast('Paste a save code first.');return;}loadFromText(t);}});
  $('#loadFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)readFile(f);});
}
document.addEventListener('dragover',e=>{e.preventDefault();});
document.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f&&/\.(json|txt)$/i.test(f.name))readFile(f);});

