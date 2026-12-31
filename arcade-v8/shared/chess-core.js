/* Original chess rules for composed tactical positions. No external engine.
   Puzzles have no castling or en-passant rights; all four promotions supported. */
(function(g){
'use strict';const xy=i=>[i%8,i>>3],sq=(x,y)=>y*8+x,inside=(x,y)=>x>=0&&x<8&&y>=0&&y<8,white=p=>p&&p===p.toUpperCase(),opp=c=>!c;
const knight=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],diag=[[1,1],[1,-1],[-1,1],[-1,-1]],orth=[[1,0],[-1,0],[0,1],[0,-1]],all=[...diag,...orth];
function attacked(b,i,byWhite){let [x,y]=xy(i),p=byWhite?'P':'p',k=byWhite?'K':'k',n=byWhite?'N':'n';const py=y+(byWhite?1:-1);for(let dx of [-1,1])if(inside(x+dx,py)&&b[sq(x+dx,py)]===p)return true;for(const [dx,dy] of knight)if(inside(x+dx,y+dy)&&b[sq(x+dx,y+dy)]===n)return true;for(const [dx,dy] of all){for(let r=1;inside(x+dx*r,y+dy*r);r++){const q=b[sq(x+dx*r,y+dy*r)];if(!q)continue;if(white(q)===byWhite){const t=q.toUpperCase();if((r===1&&q===k)||t==='Q'||(dx&&dy?t==='B':t==='R'))return true}break}}return false}
function check(b,c){const i=b.indexOf(c?'K':'k');return i<0||attacked(b,i,!c)}
function apply(b,m){let a=b.slice(),p=a[m.from];a[m.to]=m.promotion?(white(p)?m.promotion:m.promotion.toLowerCase()):p;a[m.from]='';return a}
function pseudo(b,c){const out=[];for(let i=0;i<64;i++){const p=b[i];if(!p||white(p)!==c)continue;let [x,y]=xy(i);const t=p.toUpperCase();function push(tx,ty){if(!inside(tx,ty))return false;let j=sq(tx,ty),q=b[j];if(q&&(white(q)===c||q.toUpperCase()==='K'))return false;if(t==='P'&&(ty===0||ty===7)){for(let promotion of ['Q','R','B','N'])out.push({from:i,to:j,promotion})}else out.push({from:i,to:j});return !q}
 if(t==='P'){let dy=c?-1:1;if(inside(x,y+dy)&&!b[sq(x,y+dy)]){push(x,y+dy);if(y===(c?6:1)&&!b[sq(x,y+dy*2)])push(x,y+dy*2)}for(let dx of [-1,1])if(inside(x+dx,y+dy)&&b[sq(x+dx,y+dy)]&&white(b[sq(x+dx,y+dy)])!==c)push(x+dx,y+dy)}
 else{const dirs=t==='N'?knight:t==='B'?diag:t==='R'?orth:all;for(let [dx,dy] of dirs)for(let r=1;r<=(t==='K'||t==='N'?1:7);r++){if(!push(x+dx*r,y+dy*r))break}}
 }return out}
function legal(b,c){return pseudo(b,c).filter(m=>!check(apply(b,m),c))}
function mates(b,c=true){return legal(b,c).filter(m=>{let a=apply(b,m);return check(a,!c)&&!legal(a,!c).length})}
function solve2(b){if(mates(b).length)return [];let out=[];for(let m of legal(b,true)){let a=apply(b,m),replies=legal(a,false);if(!replies.length)continue;let lines=[],ok=true;for(let r of replies){const end=apply(a,r),mm=mates(end);if(!mm.length){ok=false;break}lines.push({reply:r,mates:mm})}if(ok)out.push({move:m,lines})}return out}
const same=(a,b)=>!!a&&!!b&&a.from===b.from&&a.to===b.to&&(a.promotion||'')===(b.promotion||'');
const coord=i=>'abcdefgh'[i%8]+(8-(i>>3));
function notation(board,m){let p=board[m.from]?.toUpperCase()||'',cap=board[m.to]?'×':'–';return (p==='P'?'':p)+coord(m.from)+cap+coord(m.to)+(m.promotion?'='+m.promotion:'')}
const symbols={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const api={xy,sq,white,attacked,check,apply,legal,mates,solve2,same,coord,notation,symbols};if(typeof module!=='undefined')module.exports=api;else g.ChessCore=api
})(typeof window==='undefined'?globalThis:window);
