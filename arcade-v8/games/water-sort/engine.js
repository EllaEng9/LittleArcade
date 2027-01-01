/* Original deterministic sort puzzle engine. Tube arrays are bottom-to-top. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WaterEngine=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const CAP=4, copy=b=>b.map(t=>t.slice()), key=b=>b.map(t=>t.join(',')).join('|');
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rng(seed){let a=hash(seed);return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function run(t){let n=0;const c=t[t.length-1];for(let i=t.length-1;i>=0&&t[i]===c;i--)n++;return n}
function complete(t){return t.length===CAP&&t.every(c=>c===t[0])}
function solved(b){return b.every(t=>!t.length||complete(t))}
function amount(b,a,z){if(a===z||!b[a]?.length||!b[z]||b[z].length>=CAP)return 0;const from=b[a],to=b[z];if(to.length&&to[to.length-1]!==from[from.length-1])return 0;return Math.min(run(from),CAP-to.length)}
function pour(b,a,z){const count=amount(b,a,z);if(!count)return null;const next=copy(b);next[z].push(...next[a].splice(-count));return {board:next,count,color:next[z][next[z].length-1]}}
function difficulty(level){return level>100?6:Math.min(5,Math.max(1,Math.ceil(level/20)))}
const COLORS=[4,5,6,8,10,10],SCRAMBLE=[14,22,30,42,58,82];
// Reverse only moves whose exact forward inverse is legal. This construction certifies a solution.
function generate(seed,tier=1){
 tier=Math.max(1,Math.min(6,tier));const n=COLORS[tier-1],steps=SCRAMBLE[tier-1],rand=rng(seed);
 let best=null;
 for(let attempt=0;attempt<16;attempt++){
  let b=Array.from({length:n},(_,i)=>Array(CAP).fill(i+1)).concat([[],[]]),path=[],visited=new Set([key(b)]);
  for(let k=0;k<steps;k++){
   const options=[];
   for(let a=0;a<b.length;a++){const from=b[a];if(!from.length)continue;const color=from[from.length-1],top=run(from);
    for(let z=0;z<b.length;z++){const to=b[z];if(a===z||to.length>=CAP||(to.length&&to[to.length-1]===color))continue;
     for(let m=1;m<=Math.min(top,CAP-to.length);m++){
      if(m===top&&from.length!==top)continue;
      const next=copy(b);next[z].push(...next[a].splice(-m));const inv=pour(next,z,a);
      if(!inv||key(inv.board)!==key(b)||visited.has(key(next)))continue;
      // Prefer mixing, not simply shifting a uniform full tube into an empty one.
      const weight=(to.length?5:1)+(m<from.length?2:0);
      options.push({next,move:[z,a],weight});
     }
    }
   }
   if(!options.length)break;
   let draw=rand()*options.reduce((a,o)=>a+o.weight,0),chosen=options[options.length-1];for(const o of options){draw-=o.weight;if(draw<=0){chosen=o;break}}
   b=chosen.next;path.unshift(chosen.move);visited.add(key(b));
  }
  const mixed=b.filter(t=>new Set(t).size>1).length,score=mixed*10+path.length;
  if(!solved(b)&&(!best||score>best.score))best={board:b,solution:path,score};
  if(best&&mixed>=Math.max(2,n-2)&&path.length>=steps*.55)break;
 }
 if(!best)throw new Error('Could not generate a nontrivial board');
 return {board:best.board,solution:best.solution};
}
// Bounded DFS with tube permutation symmetry. Returns a certified path or null.
function solve(board,maxNodes=22000){
 const seen=new Set();let nodes=0;
 const canonical=b=>b.map(t=>t.join(',')).sort().join('|');
 function dfs(b,path){
  if(solved(b))return path;if(++nodes>maxNodes||path.length>120)return null;
  const sig=canonical(b);if(seen.has(sig))return null;seen.add(sig);
  const opts=[];
  for(let a=0;a<b.length;a++){const from=b[a];if(!from.length||complete(from))continue;let empty=false;
   for(let z=0;z<b.length;z++){const to=b[z];if(!to.length){if(empty)continue;empty=true;if(run(from)===from.length)continue}
    const res=pour(b,a,z);if(res)opts.push({a,z,res,rank:(complete(res.board[z])?20:0)+(to.length?6:0)+res.count+(res.board[a].length===0?3:0)})
   }
  }
  opts.sort((a,b)=>b.rank-a.rank);
  for(const o of opts){const answer=dfs(o.res.board,path.concat([[o.a,o.z]]));if(answer)return answer;if(nodes>maxNodes)return null}
  return null;
 }
 return dfs(copy(board),[]);
}
return {CAP,copy,key,hash,rng,run,complete,solved,amount,pour,generate,solve,difficulty};
});
