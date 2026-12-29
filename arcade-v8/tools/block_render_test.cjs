const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),E=require('../games/block-puzzle/engine.js');
const source=fs.readFileSync(path.resolve(__dirname,'../games/block-puzzle/game.js'),'utf8');
const draw=source.slice(source.indexOf('function drawBoard('),source.indexOf('function render(',source.indexOf('function drawBoard(')));
function cell(){return {className:'',dataset:{},setAttribute(k,v){this[k]=v},classList:{add(){throw new Error('not initialized')}}}}
const cells=Array.from({length:64},()=>{const b=cell();b.classList.add=(...a)=>b.className+=' '+a.join(' ');return b});
const s=E.create({seed:1});s.board=Array.from({length:8},()=>Array(8).fill(0));s.board[3]=[1,1,1,1,1,1,1,0];s.tray[0]={cells:[[0,0]],color:2};s.tray[1]={cells:[[0,0]],color:3};
const result=E.place(s,0,3,7);
const context={E,s,cells,selected:-1,hover:null};vm.createContext(context);vm.runInContext(draw+';drawBoard('+JSON.stringify(result.cleared)+')',context);
assert.equal(result.lines,1);
for(let i=24;i<32;i++){assert.equal(cells[i].dataset.filled,'false');assert.equal(cells[i].className,'cell just-cleared');assert.match(cells[i]['aria-label'],/empty/)}
assert.ok(E.fits(s.board,s.tray[1],3,7));
E.place(s,1,3,7);vm.runInContext('drawBoard()',context);assert.equal(cells[31].className,'cell filled c3');assert.equal(cells[31].dataset.filled,'true');
console.log('PASS: cleared cells immediately lose all block colors/filled classes and accept new shapes.');
