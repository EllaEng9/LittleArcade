/* Pure 8x8 puzzle engine, shared by UI and tests. No external dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlockEngine=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const N=8;
 const SHAPES=[
  [[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],
  [[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],
  [[0,0],[0,1],[1,0]],[[0,1],[1,0],[1,1]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,0]],[[0,0],[0,1],[1,1],[1,2]],
  [[0,0],[0,1],[0,2],[1,1]],[[0,1],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]],
  [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],
  [[0,0],[0,1],[0,2],[0,3],[0,4]],[[0,0],[1,0],[2,0],[3,0],[4,0]]
 ];
 const LEVELS=[{goal:100,preset:0},{goal:180,preset:0},{goal:250,preset:1},{goal:350,preset:2},{goal:450,preset:3},{goal:550,preset:4},{goal:650,preset:5},{goal:800,preset:6},{goal:950,preset:7},{goal:1100,preset:8},...Array.from({length:10},(_,i)=>({goal:1150+i*75,preset:Math.min(8,4+Math.floor(i/2))}))];
 LEVELS.push(...Array.from({length:20},(_,i)=>({goal:1400+i*65,preset:Math.min(8,5+Math.floor(i/3)),lineGoal:14+i,rotations:Math.max(2,7-Math.floor(i/4))})));
 const clone=o=>JSON.parse(JSON.stringify(o));
 function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
 function random(s){s.seed=(s.seed+0x6D2B79F5)>>>0;let t=s.seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
 function makeBoard(){return Array.from({length:N},()=>Array(N).fill(0))}
 const ADVANCED=SHAPES.concat([[[0,0],[0,1],[0,2],[1,0],[2,0]],[[0,0],[0,1],[0,2],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1],[2,2]],[[0,0],[0,2],[1,0],[1,1],[1,2]],[[0,0],[0,1],[1,1],[2,1],[2,2]]]);
 function shape(s){const pool=s.mode==='pressure'||(s.mode==='adventure'&&s.level>20)?ADVANCED:SHAPES;const index=Math.floor(random(s)*pool.length);return {cells:pool[index].map(p=>p.slice()),color:1+Math.floor(random(s)*6)}}
 function refill(s){s.tray=Array.from({length:3},()=>shape(s))}
 function fits(board,p,r,c){return !!p&&Number.isInteger(r)&&Number.isInteger(c)&&p.cells.every(([y,x])=>r+y>=0&&r+y<N&&c+x>=0&&c+x<N&&!board[r+y][c+x])}
 function hasPlacement(board,p){if(!p)return false;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(fits(board,p,r,c))return true;return false}
 // Clockwise 90 degrees, normalized so top-left origin stays at (0,0).
 function rotated(p){if(!p)return null;const maxY=Math.max(...p.cells.map(([y])=>y));return {...p,cells:p.cells.map(([y,x])=>[x,maxY-y]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])}}
 function shapeKey(p){return p.cells.map(([r,c])=>r+','+c).sort().join(';')}
 function canRotate(s,index){const p=s.tray[index];return s.status==='play'&&s.rotations!==0&&!!p&&shapeKey(p)!==shapeKey(rotated(p))}
 function anyMove(s){const limit=s.rotations===-1?3:Math.min(3,Math.max(0,s.rotations||0));return s.tray.some(p=>{if(!p)return false;let q=p;for(let turn=0;turn<=limit;turn++){if(hasPlacement(s.board,q))return true;q=rotated(q)}return false})}
 function rotate(s,index){if(!canRotate(s,index))return false;s.tray[index]=rotated(s.tray[index]);if(s.rotations>0)s.rotations--;if(!anyMove(s))s.status='lost';return true}
 function create({seed=Date.now(),mode='classic',level=1}={}){
  const s={seed:hash(seed),mode,level,board:makeBoard(),tray:[],score:0,combo:0,maxCombo:0,lines:0,placed:0,status:'play',rotations:['relaxed','gravity','cascade','time'].includes(mode)||(mode==='adventure'&&level<=3)?-1:mode==='adventure'?(LEVELS[level-1].rotations??(level>10?6:3)):mode==='pressure'?3:0,goal:mode==='adventure'?LEVELS[level-1].goal:null};
  // Sparse fixed starting tiles in adventure, avoiding already full lines.
  const count=mode==='adventure'?LEVELS[level-1].preset:0;
  const positions=level<=10?[[1,1],[6,6],[1,6],[6,1],[3,3],[4,4],[2,5],[5,2]]:level%2?[[1,2],[6,5],[1,5],[6,2],[3,1],[4,6],[2,4],[5,3]]:[[0,3],[7,4],[2,1],[5,6],[3,5],[4,2],[1,6],[6,1]];
  for(let i=0;i<count;i++){const [r,c]=positions[i];s.board[r][c]=7}
  if(mode==='adventure'&&LEVELS[level-1].lineGoal)s.lineGoal=LEVELS[level-1].lineGoal;
  refill(s);return s;
 }
 // Resolve one simultaneous wave. Columns clear in place; only full rows shift in Gravity.
 function fullLines(board){const rows=[],cols=[];for(let i=0;i<N;i++){if(board[i].every(Boolean))rows.push(i);if(board.every(row=>row[i]))cols.push(i)}return {rows,cols}}
 function clearLines(board,rows,cols){const cleared=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(rows.includes(y)||cols.includes(x)){if(board[y][x])cleared.push([y,x,board[y][x]]);board[y][x]=0}return cleared}
 function shiftRows(board,rows){
  if(!rows.length)return 0;
  const keep=board.filter((_,i)=>!rows.includes(i)),moved=keep.reduce((count,row,i)=>count+(board.indexOf(row)!==i+rows.length?row.filter(Boolean).length:0),0);
  board.splice(0,N,...Array.from({length:rows.length},()=>Array(N).fill(0)),...keep);
  return moved;
 }
 function settleColumns(board){
  let moved=0;for(let x=0;x<N;x++){let write=N-1;for(let y=N-1;y>=0;y--){const color=board[y][x];if(!color)continue;if(write!==y){board[write][x]=color;board[y][x]=0;moved++}write--}for(let y=write;y>=0;y--)board[y][x]=0}
  return moved;
 }
 function addPressure(s){let added=0;let candidates=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!s.board[y][x])candidates.push([y,x]);while(added<3&&candidates.length){const i=Math.floor(random(s)*candidates.length),[y,x]=candidates.splice(i,1)[0];if(s.board[y].filter(Boolean).length>=N-1||s.board.filter(row=>row[x]).length>=N-1)continue;s.board[y][x]=7;added++}return added}
 function place(s,index,r,c){
  if(s.status!=='play'||!fits(s.board,s.tray[index],r,c))return null;
  const p=s.tray[index], cells=p.cells.map(([y,x])=>[r+y,c+x]);
  cells.forEach(([y,x])=>s.board[y][x]=p.color);s.tray[index]=null;s.placed++;
  const first=fullLines(s.board),waves=[];let current=first,lines=0,simultaneousBonus=0,moved=0;
  while(current.rows.length||current.cols.length){
   const {rows,cols}=current,cleared=clearLines(s.board,rows,cols),count=rows.length+cols.length;
   lines+=count;simultaneousBonus+=Math.max(0,count-1)*25;
   let falling=0;
   if(s.mode==='gravity')falling=shiftRows(s.board,rows);
   if(s.mode==='cascade')falling=settleColumns(s.board);
   moved+=falling;waves.push({rows,cols,cleared,moved:falling});
   // Every wave removes at least eight occupied squares; a cascade always terminates.
   if(s.mode!=='cascade')break;
   current=fullLines(s.board);
  }
  s.combo=lines?s.combo+1:0;s.maxCombo=Math.max(s.combo,s.maxCombo);s.lines+=lines;
  const chainBonus=Math.max(0,waves.length-1)*30;
  const points=p.cells.length*2+lines*40+simultaneousBonus+chainBonus+(lines?Math.max(0,s.combo-1)*15:0);s.score+=points;
  let pressureAdded=0;if(s.mode==='pressure'){if(lines)s.rotations=Math.min(5,s.rotations+lines);if(s.placed%4===0)pressureAdded=addPressure(s)}
  if(s.tray.every(p=>!p))refill(s);
  if(s.goal!==null&&s.score>=s.goal&&(!s.lineGoal||s.lines>=s.lineGoal))s.status='won';else if(!anyMove(s))s.status='lost';
  return {points,rows:first.rows,cols:first.cols,cleared:waves.flatMap(w=>w.cleared),lines,placed:cells,waves,chain:waves.length,chainBonus,moved,pressureAdded};
 }
 return {N,SHAPES,LEVELS,create,place,fits,anyMove,hasPlacement,rotated,canRotate,rotate,clone,hash};
});
