/* Original word wheel and compact crossword layout engine. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordEngine=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rng(seed){let a=hash(seed);return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(letters,seed){const a=[...letters],r=rng(seed);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function canSpell(word,bank){const l=[...bank];return [...word].every(c=>{const i=l.indexOf(c);if(i<0)return false;l.splice(i,1);return true})}
const k=(r,c)=>r+','+c;
function coords(word,r,c,dir){return [...word].map((letter,i)=>({r:r+(dir==='down'?i:0),c:c+(dir==='across'?i:0),letter}))}
function bounds(grid){const a=[...grid.values()];return {minR:Math.min(...a.map(v=>v.r)),maxR:Math.max(...a.map(v=>v.r)),minC:Math.min(...a.map(v=>v.c)),maxC:Math.max(...a.map(v=>v.c))}}
function add(grid,word,r,c,dir){const next=new Map(grid);for(const pos of coords(word,r,c,dir)){const old=next.get(k(pos.r,pos.c));next.set(k(pos.r,pos.c),{...pos,dirs:[...(old?.dirs||[]),dir],words:[...(old?.words||[]),word]})}return next}
function valid(grid,word,r,c,dir){
 const dr=dir==='down'?1:0,dc=dir==='across'?1:0;
 if(grid.has(k(r-dr,c-dc))||grid.has(k(r+dr*word.length,c+dc*word.length)))return false;
 let crossings=0;
 for(const p of coords(word,r,c,dir)){const old=grid.get(k(p.r,p.c));if(old){if(old.letter!==p.letter||old.dirs.includes(dir))return false;crossings++}else if(grid.has(k(p.r-dc,p.c-dr))||grid.has(k(p.r+dc,p.c+dr)))return false}
 return crossings>0;
}
function candidates(grid,word){const out=[],seen=new Set();for(const pos of grid.values())for(let i=0;i<word.length;i++){if(pos.letter!==word[i])continue;for(const dir of ['across','down']){const r=pos.r-(dir==='down'?i:0),c=pos.c-(dir==='across'?i:0),id=r+','+c+','+dir;if(seen.has(id))continue;seen.add(id);if(!valid(grid,word,r,c,dir))continue;const next=add(grid,word,r,c,dir),b=bounds(next),w=b.maxC-b.minC+1,h=b.maxR-b.minR+1;out.push({grid:next,rank:w*h+Math.abs(w-h)*2})}}
 return out.sort((a,b)=>a.rank-b.rank);
}
function layout(words){
 const ordered=[...new Set(words)].sort((a,b)=>b.length-a.length);let attempts=0;
 function search(grid,rest){if(!rest.length)return grid;if(++attempts>2200)return null;const list=rest.map(word=>({word,opts:candidates(grid,word)})).filter(x=>x.opts.length).sort((a,b)=>a.opts.length-b.opts.length);
  for(const {word,opts} of list){for(const opt of opts.slice(0,35)){const final=search(opt.grid,rest.filter(w=>w!==word));if(final)return final;if(attempts>2200)return null}}return null;
 }
 let grid=add(new Map(),ordered[0],0,0,'across'),result=search(grid,ordered.slice(1)),connected=!!result;
 if(!result){ // rare fallback: preserve valid crossings and separate an unplaceable word with an empty row.
  for(const word of ordered.slice(1)){const opts=candidates(grid,word);if(opts.length)grid=opts[0].grid;else{const b=bounds(grid);grid=add(grid,word,b.maxR+2,b.minC,'across')}}result=grid;
 }
 const b=bounds(result);return {rows:b.maxR-b.minR+1,cols:b.maxC-b.minC+1,connected,cells:[...result.values()].map(p=>({...p,r:p.r-b.minR,c:p.c-b.minC}))};
}
function guess(word,group,found,bonus,lexicon){if(!canSpell(word,group.bank))return 'invalid';if(found.includes(word)||bonus.includes(word))return 'duplicate';if(group.words.includes(word))return 'target';if(word.length>=3&&lexicon.has(word))return 'bonus';return 'unknown'}
return {hash,rng,shuffle,canSpell,layout,guess};
});
