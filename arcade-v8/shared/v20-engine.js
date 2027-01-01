(function(g){
'use strict';
function rng(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296}}
function shuffle(a,R){for(let i=a.length-1;i>0;i--){let j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const rank=c=>c%13+1,suit=c=>Math.floor(c/13),red=c=>suit(c)===1||suit(c)===2;
function freecell(seed){const deck=shuffle(Array.from({length:52},(_,i)=>i),rng(seed)),cols=Array.from({length:8},()=>[]);deck.forEach((c,i)=>cols[i%8].push(c));return {cols,cells:Array(4).fill(null),found:[0,0,0,0],moves:0}}
function cardAt(d,p){return p.t==='col'?d.cols[p.i]?.at(-1):p.t==='cell'?d.cells[p.i]:null}
function freeMove(d,a,b){const c=cardAt(d,a);if(c==null||a.t===b.t&&a.i===b.i)return false;let ok=false;if(b.t==='found')ok=suit(c)===b.i&&rank(c)===d.found[b.i]+1;else if(b.t==='cell')ok=d.cells[b.i]===null;else if(b.t==='col'){const t=d.cols[b.i].at(-1);ok=t==null||red(c)!==red(t)&&rank(c)+1===rank(t)}if(!ok)return false;if(a.t==='col')d.cols[a.i].pop();else d.cells[a.i]=null;if(b.t==='found')d.found[b.i]++;else if(b.t==='cell')d.cells[b.i]=c;else d.cols[b.i].push(c);d.moves++;return true}
function freeWon(d){return d.found.every(n=>n===13)}
function matchLines(b){const hits=new Set();for(let y=0;y<7;y++)for(let x=0;x<7;x++){const i=y*7+x,c=b[i];if(x<5&&c===b[i+1]&&c===b[i+2]){hits.add(i);hits.add(i+1);hits.add(i+2)}if(y<5&&c===b[i+7]&&c===b[i+14]){hits.add(i);hits.add(i+7);hits.add(i+14)}}return hits}
function adjacent(a,b){return Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7))===1}
function matchHint(b){for(let a=0;a<49;a++)for(const i of [a+1,a+7])if(i<49&&adjacent(a,i)){const c=b.slice();[c[a],c[i]]=[c[i],c[a]];if(matchLines(c).size)return[a,i]}return null}
function matchBoard(R){for(let tries=0;tries<200;tries++){const b=[];for(let i=0;i<49;i++){let opts=[0,1,2,3,4,5].filter(v=>!(i%7>=2&&b[i-1]===v&&b[i-2]===v)&&!(i>=14&&b[i-7]===v&&b[i-14]===v));b.push(opts[Math.floor(R()*opts.length)])}if(matchHint(b))return b}throw Error('Board generation')}
function matchSwap(d,a,b){if(!adjacent(a,b)||d.left<=0)return false;[d.board[a],d.board[b]]=[d.board[b],d.board[a]];let hit=matchLines(d.board);if(!hit.size){[d.board[a],d.board[b]]=[d.board[b],d.board[a]];return false}d.left--;d.combo=0;const R=rng(d.seed+'-'+d.left);while(hit.size){d.combo++;d.score+=hit.size*10*d.combo;for(let x=0;x<7;x++){const remain=[];for(let y=6;y>=0;y--)if(!hit.has(y*7+x))remain.push(d.board[y*7+x]);while(remain.length<7)remain.push(Math.floor(R()*6));for(let y=6;y>=0;y--)d.board[y*7+x]=remain[6-y]}hit=matchLines(d.board)}if(!matchHint(d.board))d.board=matchBoard(R);return true}
function parkingMove(d,i,step){const c=d.cars[i];if(!c||![-1,1].includes(step))return false;const nx=c.x+(c.h?step:0),ny=c.y+(c.h?0:step);if(nx<0||ny<0||nx+(c.h?c.n:1)>6||ny+(c.h?1:c.n)>6)return false;const cells=(q)=>Array.from({length:q.n},(_,j)=>(q.y+(q.h?0:j))*6+q.x+(q.h?j:0));let occupied=new Set(d.cars.flatMap((q,j)=>j===i?[]:cells(q)));if(cells({...c,x:nx,y:ny}).some(p=>occupied.has(p)))return false;c.x=nx;c.y=ny;d.moves++;return true}
function parking(seed,level){const R=rng(seed);const templates=[
[{x:4,y:2,h:true,n:2},{x:2,y:0,h:false,n:3},{x:4,y:3,h:false,n:3},{x:0,y:0,h:true,n:2},{x:0,y:4,h:true,n:3},{x:5,y:0,h:false,n:2}],
[{x:4,y:2,h:true,n:2},{x:2,y:0,h:false,n:3},{x:3,y:3,h:false,n:3},{x:0,y:3,h:true,n:2},{x:0,y:0,h:true,n:2},{x:4,y:4,h:true,n:2},{x:5,y:0,h:false,n:2},{x:1,y:4,h:false,n:2} ],
[{x:4,y:2,h:true,n:2},{x:2,y:0,h:false,n:3},{x:3,y:3,h:false,n:3},{x:0,y:3,h:true,n:2},{x:0,y:0,h:true,n:2},{x:4,y:4,h:true,n:2},{x:5,y:0,h:false,n:2},{x:1,y:4,h:false,n:2},{x:0,y:1,h:true,n:2},{x:3,y:0,h:false,n:2}]];
// Scramble a solved board by reversible moves; record inverse path for testing.
const d={cars:structuredClone(templates[level]),moves:0};const rev=[];for(let k=0;k<150;k++){let i=Math.floor(R()*d.cars.length),s=R()<.5?-1:1;if(parkingMove(d,i,s))rev.unshift([i,-s]);}if(d.cars[0].x===4){for(let j=0;j<100&&d.cars[0].x===4;j++){let i=Math.floor(R()*d.cars.length),s=R()<.5?-1:1;if(parkingMove(d,i,s))rev.unshift([i,-s]);}}if(d.cars[0].x>=3){
 const fallback={cars:[{x:0,y:2,h:true,n:2},{x:3,y:1,h:false,n:2},{x:0,y:0,h:true,n:2},{x:4,y:4,h:true,n:2},{x:1,y:4,h:false,n:2}],moves:0};
 if(level>0)fallback.cars.push({x:5,y:0,h:false,n:2});
 if(level>1)fallback.cars.push({x:2,y:4,h:false,n:2});
 return {d:fallback,rev:[[1,-1],[0,1],[0,1],[0,1],[0,1]]};
 }d.moves=0;return {d,rev}}
const parkingWon=d=>d.cars[0].x===4;
function numberPairs(b){const out=[];for(let a=0;a<b.length;a++)if(b[a])for(let j=a+1;j<b.length;j++)if(b[j]&&(b[a]===b[j]||b[a]+b[j]===10)){let delta=j-a,step=0;if(Math.floor(a/8)===Math.floor(j/8))step=1;else if(delta%8===0)step=8;else if(!b.slice(a+1,j).some(Boolean))step=1;if(step){let ok=true;for(let k=a+step;k<j;k+=step)if(b[k])ok=false;if(ok)out.push([a,j])}}return out}
function numberBoard(seed,rows){const R=rng(seed),b=[];for(let i=0;i<rows*4;i++){let n=1+Math.floor(R()*9);b.push(n,R()<.5?n:10-n)}return b}
function wordScore(guess,target){const out=Array(5).fill('absent'),left={};for(let i=0;i<5;i++){if(guess[i]===target[i])out[i]='exact';else left[target[i]]=(left[target[i]]||0)+1}for(let i=0;i<5;i++)if(out[i]!=='exact'&&left[guess[i]]){out[i]='near';left[guess[i]]--}return out}
const golfMaps=[
{ball:[45,145],hole:[350,145],walls:[[175,35,18,75],[175,180,18,75]],sand:[[245,100,65,90]]},
{ball:[45,235],hole:[350,50],walls:[[125,0,18,182],[245,110,18,180]],sand:[[150,190,80,55]]},
{ball:[45,55],hole:[350,235],walls:[[105,100,190,18],[105,185,190,18]],sand:[[305,115,65,70]]},
{ball:[55,145],hole:[335,145],walls:[[140,0,18,125],[140,175,18,115],[245,0,18,90],[245,140,18,150]],sand:[[165,115,60,60]]},
{ball:[45,245],hole:[355,45],walls:[[95,65,18,225],[190,0,18,200],[285,90,18,200]],sand:[[115,15,65,80],[205,205,70,60]]}
];
function golfShot(d,angle,power){const m=golfMaps[d.course],r=6;let [x,y]=d.ball,vx=Math.cos(angle*Math.PI/180)*power*.14,vy=Math.sin(angle*Math.PI/180)*power*.14,trail=[];d.strokes++;
const blocked=(x,y)=>m.walls.some(([a,b,w,h])=>x+r>a&&x-r<a+w&&y+r>b&&y-r<b+h);
for(let i=0;i<600&&Math.hypot(vx,vy)>.05;i++){let nx=x+vx,ny=y+vy;if(nx<r||nx>400-r||blocked(nx,y)){vx*=-.72;nx=x}if(ny<r||ny>290-r||blocked(nx,ny)){vy*=-.72;ny=y}x=nx;y=ny;if(i%4===0)trail.push([x,y]);if(Math.hypot(x-m.hole[0],y-m.hole[1])<10&&Math.hypot(vx,vy)<5){d.ball=m.hole.slice();d.holed=true;return trail}let friction=m.sand.some(([a,b,w,h])=>x>a&&x<a+w&&y>b&&y<b+h)?.91:.974;vx*=friction;vy*=friction}d.ball=[x,y];return trail}
g.ArcadeV20Engine={rng,shuffle,rank,suit,red,freecell,cardAt,freeMove,freeWon,adjacent,matchLines,matchHint,matchBoard,matchSwap,parkingMove,parking,parkingWon,numberPairs,numberBoard,wordScore,golfMaps,golfShot};
})(typeof window==='undefined'?globalThis:window);
