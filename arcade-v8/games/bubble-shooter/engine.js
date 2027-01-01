/* Original six-color hex-field bubble puzzle. Deterministic seeded boards. */
(function(g){
'use strict';
const W=360,H=540,R=18,ROWS=12,COLS=9,ORIGIN={x:180,y:500},colors=['berry','mint','sky','gold','grape','coral'];
function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0||1}
function random(s){let n=s.rng>>>0||1;n^=n<<13;n^=n>>>17;n^=n<<5;s.rng=n>>>0;return s.rng/4294967296}
function pos(i){let r=Math.floor(i/COLS),c=i%COLS;return {x:20+40*c+20*(r%2),y:25+34*r}}
function legal(i){return Number.isInteger(i)&&i>=0&&i<ROWS*COLS&&(i%COLS<9-Math.floor(i/COLS)%2)}
function neighbors(i){const r=Math.floor(i/COLS),c=i%COLS,side=r%2?1:-1;return [[r,c-1],[r,c+1],[r-1,c],[r-1,c+side],[r+1,c],[r+1,c+side]].filter(([a,b])=>a>=0&&a<ROWS&&b>=0&&b<9-a%2).map(([a,b])=>a*COLS+b)}
const active=s=>[...new Set(s.board.filter(x=>x>=0))];
function pick(s){const a=active(s);return a.length?a[Math.floor(random(s)*a.length)]:0}
function create(seed,level=1,mode='classic'){const rows=Math.min(8,4+Math.floor((level-1)/15)),palette=Math.min(6,3+Math.floor((level-1)/20)),s={version:1,rng:hash(seed),level,mode,board:Array(ROWS*COLS).fill(-1),score:0,shots:0,combo:0,bestCombo:0,wave:1,status:'playing',misses:0,charge:0,initial:0,current:0,next:0,budget:Math.max(26,rows*10)};
 fill(s,rows,palette);return s}
function fill(s,rows,palette){s.board.fill(-1);const shift=Math.floor(random(s)*palette);for(let r=0;r<rows;r++)for(let c=0;c<9-r%2;c++){let i=r*COLS+c;s.board[i]=(Math.floor(c/2)+Math.floor(r/2)+shift+Math.floor(random(s)*2))%palette} s.initial=s.board.filter(x=>x>=0).length;s.current=pick(s);s.next=pick(s)}
function trace(s,angle){angle=Math.max(-1.27,Math.min(1.27,Number(angle)||0));let x=ORIGIN.x,y=ORIGIN.y,dx=Math.sin(angle)*4,dy=-Math.cos(angle)*4,points=[{x,y}],hit=-1,target=-1;
 const occupied=s.board.map((v,i)=>v>=0?i:-1).filter(i=>i>=0).map(i=>({i,...pos(i)}));
 function candidates(ids){return ids.filter(i=>legal(i)&&s.board[i]===-1).sort((a,b)=>{const A=pos(a),B=pos(b);return Math.hypot(A.x-x,A.y-y)-Math.hypot(B.x-x,B.y-y)})}
 for(let step=0;step<1000;step++){x+=dx;y+=dy;if(x<R){x=2*R-x;dx=-dx;points.push({x:R,y})}else if(x>W-R){x=2*(W-R)-x;dx=-dx;points.push({x:W-R,y})}const touches=occupied.filter(p=>Math.hypot(x-p.x,y-p.y)<=R*2-1).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y));if(touches.length){hit=touches[0].i;target=candidates([...new Set(touches.flatMap(p=>neighbors(p.i)))])[0]??-1;break}if(y<=25){target=candidates(Array.from({length:9},(_,i)=>i))[0]??-1;break}if(step%5===0)points.push({x,y})}
 points.push({x,y});return {points,target,hit}}
function flood(board,starts,allowed){const seen=new Set(),queue=[...starts];while(queue.length){const i=queue.pop();if(seen.has(i)||!legal(i)||!allowed(i))continue;seen.add(i);queue.push(...neighbors(i))}return seen}
function shot(s,angle,useBurst=false){if(s.status!=='playing')return null;const t=trace(s,angle),target=t.target;if(target<0){s.status='lost';return {popped:0,dropped:0,target,points:t.points}}
 s.shots++;s.board[target]=s.current;const burst=!!useBurst&&s.mode!=='daily'&&(s.charge||0)>=3;
 const matched=burst?new Set([target,...neighbors(target).filter(i=>s.board[i]>=0)]):flood(s.board,[target],i=>s.board[i]===s.current);let popped=0,dropped=0;const removed=[];
 if(burst||matched.size>=3){popped=matched.size;for(const i of matched){removed.push({i,color:s.board[i],drop:false});s.board[i]=-1}const supported=flood(s.board,Array.from({length:9},(_,i)=>i),i=>s.board[i]>=0);for(let i=0;i<s.board.length;i++)if(s.board[i]>=0&&!supported.has(i)){removed.push({i,color:s.board[i],drop:true});s.board[i]=-1;dropped++}s.combo++;s.bestCombo=Math.max(s.combo,s.bestCombo);s.score+=(popped*10+dropped*25)*Math.min(5,s.combo);s.misses=0;
 if(s.mode!=='daily')s.charge=burst?0:Math.min(3,(s.charge||0)+1);
 }else{s.combo=0;s.misses++}
 if(!active(s).length){if(s.mode==='endless'){s.wave++;fill(s,Math.min(8,3+s.wave),Math.min(6,3+Math.floor(s.wave/2)))}else s.status='won'}
 else if(s.board.slice((ROWS-1)*COLS).some(x=>x>=0)||s.mode!=='relaxed'&&s.mode!=='endless'&&s.shots>=s.budget)s.status='lost';
 if(s.status==='playing'){const a=active(s);s.current=a.includes(s.next)?s.next:pick(s);s.next=pick(s)}
 return {popped,dropped,target,points:t.points,removed,burst}}
function swap(s){if(s.status!=='playing')return;[s.current,s.next]=[s.next,s.current]}
const api={W,H,R,ROWS,COLS,ORIGIN,colors,create,pos,legal,neighbors,trace,shot,swap,flood,active};if(typeof module!=='undefined')module.exports=api;else g.BubbleEngine=api
})(typeof window!=='undefined'?window:globalThis);
