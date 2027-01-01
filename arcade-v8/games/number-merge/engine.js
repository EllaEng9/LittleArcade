/* Original sliding-number puzzle engine, with multi-merge bloom bonuses. */
(function(g){
'use strict';
function seed(text){let n=2166136261;for(const c of String(text))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0||1}
function random(s){let x=s.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296}
function spawn(s){const empty=[];s.board.forEach((v,i)=>{if(!v)empty.push(i)});if(!empty.length)return -1;const i=empty[Math.floor(random(s)*empty.length)];s.board[i]=random(s)<.88?2:4;return i}
function create(n,seedText,goal){const s={n,goal,board:Array(n*n).fill(0),rng:seed(seedText),score:0,moves:0,combo:0,bestBloom:0};spawn(s);spawn(s);return s}
function collapse(line){const nonzero=line.filter(Boolean),out=[],merged=[];let gain=0;for(let i=0;i<nonzero.length;i++){let v=nonzero[i];if(v===nonzero[i+1]){v*=2;i++;gain+=v;merged.push(out.length)}out.push(v)}while(out.length<line.length)out.push(0);return {line:out,gain,merged}}
function indices(n,d,k){const out=[];for(let j=0;j<n;j++){const i=d==='left'?k*n+j:d==='right'?k*n+(n-1-j):d==='up'?j*n+k:(n-1-j)*n+k;out.push(i)}return out}
function move(s,d){if(!['left','right','up','down'].includes(d))return null;const next={...s,board:s.board.slice()},merges=[],motions=[];let gain=0;for(let k=0;k<s.n;k++){const ids=indices(s.n,d,k),r=collapse(ids.map(i=>s.board[i]));const occupied=ids.filter(i=>s.board[i]);let target=0;for(let j=0;j<occupied.length;j++){const from=occupied[j],to=ids[target++];motions.push({from,to,value:s.board[from]});if(j+1<occupied.length&&s.board[from]===s.board[occupied[j+1]]){const second=occupied[++j];motions.push({from:second,to,value:s.board[second]})}}gain+=r.gain;for(let j=0;j<ids.length;j++)next.board[ids[j]]=r.line[j];merges.push(...r.merged.map(i=>ids[i]))}if(next.board.every((v,i)=>v===s.board[i]))return null;const bloom=merges.length>1?Math.round(gain*(merges.length-1)/4):0;next.score+=gain+bloom;next.moves++;next.combo=merges.length;next.bestBloom=Math.max(next.bestBloom||0,merges.length);const spawned=spawn(next);return {state:next,gain:gain+bloom,bloom,merges,spawned,motions}}
function canMove(s){for(let i=0;i<s.board.length;i++){const v=s.board[i];if(!v)return true;if(i%s.n!==s.n-1&&s.board[i+1]===v)return true;if(i+s.n<s.board.length&&s.board[i+s.n]===v)return true}return false}
const maxTile=s=>Math.max(...s.board);const api={seed,create,collapse,move,canMove,maxTile,spawn};if(typeof module!=='undefined')module.exports=api;else g.MergeEngine=api;
})(typeof window!=='undefined'?window:globalThis);
