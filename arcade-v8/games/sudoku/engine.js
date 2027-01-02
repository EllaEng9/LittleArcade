/* Original Sudoku generator, deterministic seed and uniqueness check. */
(function(g){
'use strict';
function rng(seed){let a=2166136261;for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const box=i=>Math.floor(i/27)*3+Math.floor(i%9/3);
function count(input,limit=2){const a=input.slice(),rows=Array(9).fill(0),cols=rows.slice(),boxes=rows.slice();for(let i=0;i<81;i++){let v=a[i];if(!v)continue;let r=i/9|0,c=i%9,b=box(i),bit=1<<v;if((rows[r]|cols[c]|boxes[b])&bit)return 0;rows[r]|=bit;cols[c]|=bit;boxes[b]|=bit}let result=0;
function solve(){if(result>=limit)return;let best=-1,bits=0,min=10;for(let i=0;i<81;i++){if(a[i])continue;const mask=0x3fe&~(rows[i/9|0]|cols[i%9]|boxes[box(i)]);if(!mask)return;let n=0;for(let m=mask;m;m&=m-1)n++;if(n<min){min=n;best=i;bits=mask;if(n===1)break}}if(best<0){result++;return}const r=best/9|0,c=best%9,b=box(best);for(let m=bits;m&&result<limit;m&=m-1){const bit=m&-m,v=31-Math.clz32(bit);a[best]=v;rows[r]|=bit;cols[c]|=bit;boxes[b]|=bit;solve();a[best]=0;rows[r]^=bit;cols[c]^=bit;boxes[b]^=bit}}
solve();return result}
function generateBase(seed,tier){const random=rng(seed),nums=shuffle([1,2,3,4,5,6,7,8,9],random),bands=()=>shuffle([0,1,2],random).flatMap(b=>shuffle([0,1,2],random).map(i=>b*3+i)),rr=bands(),cc=bands();const solution=rr.flatMap(r=>cc.map(c=>nums[(r*3+Math.floor(r/3)+c)%9])),givens=solution.slice(),target=[42,35,28,25,23][tier]||35;let remaining=81;for(const i of shuffle([...Array(81).keys()],random)){const v=givens[i];givens[i]=0;if(count(givens)!==1)givens[i]=v;else remaining--;if(remaining<=target)break}return{givens,solution,remaining}}
function peers(i,j){return i!==j&&(Math.floor(i/9)===Math.floor(j/9)||i%9===j%9||box(i)===box(j))}
function candidates(board,index){return [1,2,3,4,5,6,7,8,9].filter(n=>!board.some((v,i)=>v===n&&peers(i,index)))}
// Count empty cells left after applying naked and hidden singles.
function singlesRemaining(input){const b=input.slice(),units=[];for(let n=0;n<9;n++){units.push(Array.from({length:9},(_,i)=>9*n+i),Array.from({length:9},(_,i)=>9*i+n),Array.from({length:9},(_,i)=>27*Math.floor(n/3)+3*(n%3)+9*Math.floor(i/3)+i%3))}
while(true){const opts=b.map((v,i)=>v?[]:candidates(b,i));let i=opts.findIndex(a=>a.length===1);if(i>=0){b[i]=opts[i][0];continue}
let found=false;for(const u of units){for(let n=1;n<=9;n++){const spots=u.filter(i=>opts[i].includes(n));if(spots.length===1){b[spots[0]]=n;found=true;break}}if(found)break}if(!found)return b.filter(v=>!v).length}}
function generate(seed,tier){if(tier<3)return generateBase(seed,tier);let best=null,rank=-Infinity;for(let i=0;i<5;i++){const p=generateBase(seed+'-advanced-'+i,tier),remaining=singlesRemaining(p.givens),score=(tier===4?remaining*4:remaining*2)-p.remaining;if(score>rank){best=p;rank=score}if(remaining>=25&&p.remaining<=(tier===4?24:26))break}return best}
const api={generate,count,peers,candidates,rng,singlesRemaining};if(typeof module!=='undefined')module.exports=api;else g.SudokuEngine=api;
})(typeof window!=='undefined'?window:globalThis);
