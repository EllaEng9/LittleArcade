(function(g){
'use strict';
function clues(line){const out=[];let run=0;for(const n of line){if(n===1)run++;else if(run){out.push(run);run=0}}if(run)out.push(run);return out.length?out:[0]}
function lines(board,n){return {rows:Array.from({length:n},(_,r)=>clues(board.slice(r*n,r*n+n))),cols:Array.from({length:n},(_,c)=>clues(Array.from({length:n},(_,r)=>board[r*n+c])))}}
function patterns(n,clue){if(clue[0]===0)return [Array(n).fill(0)];const out=[];function go(k,at,arr){if(k===clue.length){out.push([...arr,...Array(n-arr.length).fill(0)]);return}const need=clue.slice(k).reduce((a,b)=>a+b,0)+clue.length-k-1;for(let start=at;start<=n-need;start++){const next=[...arr,...Array(start-arr.length).fill(0),...Array(clue[k]).fill(1)];go(k+1,next.length+1,next)}}go(0,0,[]);return out}
function propagate(rowClues,colClues){const n=rowClues.length,board=Array(n*n).fill(-1),lists=[rowClues.map(c=>patterns(n,c)),colClues.map(c=>patterns(n,c))];let changed=true;while(changed){changed=false;for(let axis=0;axis<2;axis++)for(let i=0;i<n;i++){const idx=k=>axis?k*n+i:i*n+k;let options=lists[axis][i].filter(p=>p.every((v,k)=>board[idx(k)]<0||v===board[idx(k)]));if(!options.length)return null;lists[axis][i]=options;for(let k=0;k<n;k++){const pos=idx(k),v=options[0][k];if(board[pos]<0&&options.every(p=>p[k]===v)){board[pos]=v;changed=true}}}}return board}
function solved(marks,solution){return marks.every((v,i)=>(v===1)===(solution[i]===1))}
const api={clues,lines,patterns,propagate,solved};if(typeof module!=='undefined')module.exports=api;else g.NonogramEngine=api;
})(typeof window!=='undefined'?window:globalThis);
