/* First-click-safe, seeded minefield with flood reveal and chord. */
(function(g){
'use strict';
function seed(text){let n=2166136261;for(const c of String(text))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0||1}
function rng(text){let n=seed(text);return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296}}
function neighbors(n,i){const r=Math.floor(i/n),c=i%n,out=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&r+dr>=0&&r+dr<n&&c+dc>=0&&c+dc<n)out.push((r+dr)*n+c+dc);return out}
function create(n,mineCount,seedText){return{n,mineCount,seed:seedText,initialized:false,mines:Array(n*n).fill(false),numbers:Array(n*n).fill(0),revealed:Array(n*n).fill(false),flags:Array(n*n).fill(false),status:'playing',exploded:-1,actions:0}}
function initialize(s,first){if(s.initialized)return;const excluded=new Set([first,...neighbors(s.n,first)]),available=s.mines.map((_,i)=>i).filter(i=>!excluded.has(i)),rand=rng(s.seed+'|'+first);for(let i=available.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[available[i],available[j]]=[available[j],available[i]]}for(const i of available.slice(0,s.mineCount))s.mines[i]=true;s.numbers=s.mines.map((m,i)=>m?-1:neighbors(s.n,i).filter(j=>s.mines[j]).length);s.initialized=true}
function check(s){if(s.status==='playing'&&s.revealed.filter(Boolean).length===s.n*s.n-s.mineCount)s.status='won';return s.status}
function reveal(s,i){if(s.status!=='playing'||!Number.isInteger(i)||i<0||i>=s.n*s.n||s.flags[i]||s.revealed[i])return false;if(!s.initialized)initialize(s,i);s.actions++;
 if(s.mines[i]){s.status='lost';s.exploded=i;s.revealed[i]=true;return true}
 const queue=[i];while(queue.length){const j=queue.pop();if(s.revealed[j]||s.flags[j]||s.mines[j])continue;s.revealed[j]=true;if(s.numbers[j]===0)queue.push(...neighbors(s.n,j))}check(s);return true}
function flag(s,i){if(s.status!=='playing'||!Number.isInteger(i)||i<0||i>=s.n*s.n||s.revealed[i])return false;s.flags[i]=!s.flags[i];s.actions++;return true}
function chord(s,i){if(s.status!=='playing'||!s.initialized||!s.revealed[i]||s.numbers[i]<=0)return false;const around=neighbors(s.n,i);if(around.filter(j=>s.flags[j]).length!==s.numbers[i])return false;let changed=false;for(const j of around){if(s.status!=='playing')break;if(!s.flags[j]&&!s.revealed[j])changed=reveal(s,j)||changed}return changed}
function hint(s){if(!s.initialized||s.status!=='playing')return -1;let i=s.revealed.findIndex((v,j)=>!v&&!s.mines[j]&&!s.flags[j]);if(i<0)i=s.revealed.findIndex((v,j)=>!v&&!s.mines[j]);return i}
const api={seed,neighbors,create,initialize,reveal,flag,chord,hint,check};if(typeof module!=='undefined')module.exports=api;else g.MineEngine=api;
})(typeof window!=='undefined'?window:globalThis);
