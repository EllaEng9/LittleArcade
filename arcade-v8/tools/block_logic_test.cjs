const assert=require('node:assert/strict'),E=require('../games/block-puzzle/engine.js');
const p=(cells,color=1)=>({cells,color});
function empty(){const s=E.create({seed:42});s.board=Array.from({length:8},()=>Array(8).fill(0));s.tray=[p([[0,0]]),p([[0,0],[0,1]]),p([[0,0]])];return s}
let s=empty();assert.equal(E.fits(s.board,s.tray[1],0,7),false);assert.equal(E.fits(s.board,s.tray[1],-1,0),false);assert.equal(E.place(s,1,0,7),null);
assert.ok(E.place(s,1,0,0));assert.equal(s.score,4);assert.equal(s.board[0][1],1);assert.equal(s.tray[1],null);assert.equal(E.place(s,0,0,0),null);
s=empty();s.board[3]=[1,1,1,1,1,1,1,0];let r=E.place(s,0,3,7);assert.equal(r.lines,1);assert.equal(s.score,42);assert.equal(s.combo,1);assert.ok(s.board[3].every(v=>!v));
s=empty();for(let i=0;i<8;i++){s.board[4][i]=i===5?0:1;s.board[i][5]=i===4?0:2}r=E.place(s,0,4,5);assert.equal(r.lines,2);assert.equal(r.cleared.length,15);assert.equal(s.score,107);assert.equal(s.lines,2);assert.equal(s.maxCombo,1);
s=empty();s.board[1]=[1,1,1,1,1,1,1,0];s.board[2]=[1,1,1,1,1,1,1,0];E.place(s,0,1,7);r=E.place(s,2,2,7);assert.equal(s.combo,2);assert.equal(r.points,57);
s=empty();s.tray=[p([[0,0]]),p([[0,0]]),p([[0,0]])];for(let i=0;i<3;i++)E.place(s,i,0,i);assert.equal(s.tray.length,3);assert.ok(s.tray.every(Boolean));
s=empty();s.board=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r+c)%2?1:0));s.tray=[p([[0,0],[0,1]]),p([[0,0],[1,0]]),p([[0,0],[1,0],[0,1],[1,1]])];assert.equal(E.anyMove(s),false);
s=empty();s.board=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r+c)%2?1:0));s.tray=[p([[0,0]]),p([[0,0],[0,1]]),p([[0,0],[1,0]])];E.place(s,0,0,0);assert.equal(s.status,'lost');assert.equal(E.place(s,1,1,1),null);
s=E.create({seed:'adventure',mode:'adventure',level:1});s.score=99;s.tray[0]=p([[0,0]]);E.place(s,0,0,0);assert.equal(s.status,'won');
const a=E.create({seed:'daily-date',mode:'daily'}),b=E.create({seed:'daily-date',mode:'daily'});assert.deepEqual(a,b);
const c=E.clone(a);assert.deepEqual(c,a);const move=()=>{for(let i=0;i<3;i++)for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(E.fits(a.board,a.tray[i],r,c)){E.place(a,i,r,c);E.place(b,i,r,c);assert.deepEqual(a,b);return true}return false};for(let i=0;i<40&&a.status==='play';i++)assert.ok(move());
console.log('PASS: bounds, collision, placement, single/double line clear, intersection count, combos, tray refill, game over, adventure goal, daily deterministic replay and state clone');
// Rotation: policy, normalization, budgets, symmetric shapes and rotation-aware game over.
const tri=p([[0,0],[0,1],[0,2]]);
assert.deepEqual(E.rotated(tri).cells,[[0,0],[1,0],[2,0]]);
let q=p([[0,0],[1,0],[2,0],[2,1]]);for(let i=0;i<4;i++)q=E.rotated(q);
assert.deepEqual(q.cells,[[0,0],[1,0],[2,0],[2,1]]);
for(const mode of ['relaxed','time','classic','daily']){const v=E.create({mode,seed:1});v.tray[0]=tri;assert.equal(E.canRotate(v,0),mode==='relaxed'||mode==='time')}
let v=E.create({mode:'adventure',level:4});v.tray[0]=tri;
assert.equal(v.rotations,3);for(let i=0;i<3;i++)assert.equal(E.rotate(v,0),true);assert.equal(v.rotations,0);assert.equal(E.rotate(v,0),false);
v=E.create({mode:'adventure',level:1});assert.equal(v.rotations,-1);v.tray[0]=p([[0,0],[0,1],[1,0],[1,1]]);assert.equal(E.rotate(v,0),false);assert.equal(v.rotations,-1);
v=E.create({mode:'relaxed'});v.board=Array.from({length:8},()=>Array(8).fill(1));for(let i=0;i<3;i++)v.board[i][0]=0;v.tray=[tri,null,null];assert.equal(E.hasPlacement(v.board,tri),false);assert.equal(E.anyMove(v),true);v.rotations=0;assert.equal(E.anyMove(v),false);v.rotations=1;assert.equal(E.rotate(v,0),true);assert.equal(E.hasPlacement(v.board,v.tray[0]),true);assert.equal(v.rotations,0);
v=E.create({mode:'relaxed'});v.tray[0]=tri;assert.equal(E.rotate(v,0),true);assert.equal(E.place(v,0,0,0).placed.length,3);assert.equal(v.board[2][0],1);
console.log('PASS: clockwise rotation, four-turn identity, mode restrictions, limited rotations, symmetric shape handling, rotated fit, and game-over detection.');
