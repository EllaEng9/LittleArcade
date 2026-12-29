const assert=require('node:assert/strict'),E=require('../games/block-puzzle/engine.js');
const mono={cells:[[0,0]],color:3};
function setup(mode){const s=E.create({mode,seed:42});s.board=Array.from({length:8},()=>Array(8).fill(0));s.tray=[mono,{cells:[[0,0],[0,1]],color:2},mono];return s}
// Two cleared bottom rows shift every row above them by two positions; blocks below other clear rows stay.
let s=setup('gravity');s.board[7]=[1,1,1,1,1,1,1,1];s.board[6]=[2,2,2,2,2,2,2,0];s.board[5][3]=4;s.board[2][0]=5;
let r=E.place(s,0,6,7);assert.equal(r.lines,2);assert.equal(r.moved,2);assert.equal(s.board[7][3],4);assert.equal(s.board[4][0],5);assert.equal(s.board[5][3],0);assert.equal(s.board.flat().filter(Boolean).length,2);
s=setup('gravity');s.board[3]=[1,1,1,1,1,1,1,0];s.board[2][1]=4;s.board[6][2]=5;E.place(s,0,3,7);assert.equal(s.board[3][1],4);assert.equal(s.board[6][2],5);
// Full columns clear without horizontal sliding or vertical row-shift.
s=setup('gravity');for(let y=0;y<7;y++)s.board[y][3]=1;s.board[1][6]=4;r=E.place(s,0,7,3);assert.equal(r.lines,1);assert.equal(r.moved,0);assert.equal(s.board[1][6],4);assert.ok(s.board.every(row=>row[3]===0));
// Simultaneous row and column: their intersection is counted only once; then remaining row positions shift.
s=setup('gravity');for(let i=0;i<8;i++){s.board[5][i]=i===4?0:2;s.board[i][4]=i===5?0:1}s.board[4][1]=6;s.board[7][2]=4;r=E.place(s,0,5,4);assert.equal(r.lines,2);assert.equal(r.cleared.length,15);assert.equal(s.board[5][1],6);assert.equal(s.board[7][2],4);assert.ok(s.board.every(row=>row[4]===0));
// Cascade: initial full bottom row clears; scattered blocks fall into a second full row and clear it.
s=setup('cascade');s.board[7]=[1,1,1,1,1,1,1,0];for(let x=0;x<8;x++)s.board[1+x%3][x]=2;
r=E.place(s,0,7,7);assert.equal(r.chain,2);assert.equal(r.lines,2);assert.equal(r.chainBonus,30);assert.equal(r.points,112);assert.equal(s.score,112);assert.equal(s.lines,2);assert.ok(s.board.flat().every(v=>v===0));
// After a line clear, remaining individual cells settle in their columns preserving bottom-to-top order.
s=setup('cascade');s.board[7]=[1,1,1,1,1,1,1,0];s.board[1][2]=4;s.board[4][2]=6;r=E.place(s,0,7,7);assert.equal(r.chain,1);assert.equal(s.board[7][2],6);assert.equal(s.board[6][2],4);assert.equal(s.board[1][2],0);
// No line, no gravity: user can still manually place shapes wherever intended.
for(const mode of ['gravity','cascade']){s=setup(mode);r=E.place(s,0,0,0);assert.equal(s.board[0][0],3);assert.equal(r.chain,0);assert.equal(r.moved,0);assert.equal(s.rotations,-1);const prior=E.clone(s);E.place(s,1,1,1);assert.equal(prior.board[1][1],0)}
// Existing classic modes retain stationary rows.
s=setup('classic');s.board[7]=[1,1,1,1,1,1,1,0];s.board[4][0]=6;r=E.place(s,0,7,7);assert.equal(r.moved,0);assert.equal(s.board[4][0],6);assert.equal(s.board[5][0],0);
console.log('PASS: gravity row shifts, stable lower rows, column clearing, simultaneous clears, multi-wave cascade, chain scoring, column order, no-clear behavior, classic compatibility.');
