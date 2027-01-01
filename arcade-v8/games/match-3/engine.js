/* Original match puzzle extension. Classic scoring and daily seeds are unchanged. */
(function(g){
'use strict';
const E=g.ArcadeV20Engine;
function init(d){d.charge=Number.isInteger(d.charge)?Math.max(0,Math.min(5,d.charge)):0;d.collected=Array.isArray(d.collected)&&d.collected.length===6?d.collected:Array(6).fill(0);d.bestCombo=d.bestCombo||0;return d}
function resolve(d,hit,allowCharge){const R=E.rng(d.seed+'-'+d.left),frames=[];d.combo=0;while(hit.size){d.combo++;const before=d.board.slice();for(const i of hit)d.collected[before[i]]++;d.score+=hit.size*10*d.combo;if(allowCharge&&(hit.size>=4||d.combo>=2))d.charge=Math.min(5,d.charge+1);for(let x=0;x<7;x++){const remain=[];for(let y=6;y>=0;y--)if(!hit.has(y*7+x))remain.push(d.board[y*7+x]);while(remain.length<7)remain.push(Math.floor(R()*6));for(let y=6;y>=0;y--)d.board[y*7+x]=remain[6-y]}frames.push({hit:[...hit],before,after:d.board.slice()});hit=E.matchLines(d.board)}
d.bestCombo=Math.max(d.bestCombo,d.combo);if(!E.matchHint(d.board))d.board=E.matchBoard(R);return frames;}
function swap(d,a,b,allowCharge=true){if(!E.adjacent(a,b)||d.left<=0)return null;[d.board[a],d.board[b]]=[d.board[b],d.board[a]];const hit=E.matchLines(d.board);if(!hit.size){[d.board[a],d.board[b]]=[d.board[b],d.board[a]];return null}init(d);d.left--;return resolve(d,hit,allowCharge)}
function burst(d,i){init(d);if(d.charge<5||d.left<=0||!Number.isInteger(i)||i<0||i>=49)return null;d.charge=0;d.left--;const hit=new Set();for(let y=Math.max(0,Math.floor(i/7)-1);y<=Math.min(6,Math.floor(i/7)+1);y++)for(let x=Math.max(0,i%7-1);x<=Math.min(6,i%7+1);x++)hit.add(y*7+x);return resolve(d,hit,false)}
g.MatchBloom={init,swap,burst};
})(window);
