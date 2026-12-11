'use strict';
/* Small helpers shared word for word by the games: $, clamp, rnd, chance, esc and shade. */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a===undefined?0:a,Math.min(b===undefined?100:b,v));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function shade(hex,k){const n=parseInt(hex.slice(1),16);const r=Math.min(255,Math.round(((n>>16)&255)*k)),g=Math.min(255,Math.round(((n>>8)&255)*k)),b=Math.min(255,Math.round((n&255)*k));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);}
