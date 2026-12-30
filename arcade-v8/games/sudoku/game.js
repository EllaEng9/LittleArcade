(function(){
'use strict';
const E=window.SudokuEngine,tiers=[{label:'Easy',desc:'More starting numbers, a gentle warm-up.',count:30},{label:'Medium',desc:'Fewer clues, more deduction.',count:30},{label:'Hard',desc:'A sparse board for confident solvers.',count:30}];
let cells=[],digits=[],errorIndex=-1,errorTimer;
function enter(a,v){const r=a.round,i=a.selected,b=a.base;if(a.done||i<0||b.givens[i]||v&&r.board[i]===v&&!r.noteMode)return;
 if(r.noteMode&&v){if(r.board[i]){a.status('Erase the number before adding notes.');return}a.remember();r.notes[i]^=1<<v;a.action('Pencil note updated.',false);return}
 if(v&&v!==b.solution[i]){r.mistakes++;errorIndex=i;clearTimeout(errorTimer);a.action('That number is not correct. Try another.',false);a.beep(230);errorTimer=setTimeout(()=>{errorIndex=-1;a.update()},400);return}
 if(!v&&!r.board[i]&&!r.notes[i])return;
 a.remember();r.board[i]=v;r.notes[i]=0;if(v)for(let j=0;j<81;j++)if(E.peers(i,j))r.notes[j]&=~(1<<v);a.action(v?'Nicely placed.':'Cell cleared.');a.beep(v?590:380);
}
function select(a,i,focus=false){a.choose(i);if(focus)cells[i].focus()}
const C={id:'sudoku',title:'Sudoku',tiers,dailyTier:1,hintCost:5,startText:'Choose an empty cell, then a number.',hintText:'One correct number revealed.',
 make:(seed,tier)=>E.generate(seed,tier),initial:b=>({board:b.givens.slice(),notes:Array(81).fill(0),noteMode:false}),
 valid:(b,s)=>Array.isArray(s.board)&&s.board.length===81&&Array.isArray(s.notes)&&s.notes.length===81&&Array.isArray(s.history)&&s.board.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=9&&(!b.givens[i]||v===b.givens[i])&&(!v||v===b.solution[i])),
 progress:(b,r)=>{let total=b.givens.filter(v=>!v).length,filled=r.board.filter((v,i)=>v&&!b.givens[i]).length;return{label:filled+'/'+total,percent:filled/total*100}},
 other:r=>r.mistakes,snapshot:r=>({board:r.board.slice(),notes:r.notes.slice()}),restore:(r,s)=>{r.board=s.board;r.notes=s.notes},solved:(b,r)=>r.board.every((v,i)=>v===b.solution[i]),
 hintTarget:(b,r,i)=>i>=0&&!r.board[i]?i:r.board.findIndex(v=>!v),
 applyHint:(a,i)=>{a.round.board[i]=a.base.solution[i];a.round.notes[i]=0;for(let j=0;j<81;j++)if(E.peers(i,j))a.round.notes[j]&=~(1<<a.base.solution[i]);a.choose(i,false)},
 winTitle:()=> 'Sudoku solved!',
 build(a){clearTimeout(errorTimer);errorIndex=-1;const $=a.$,board=$('board');board.replaceChildren();cells=[];for(let i=0;i<81;i++){let b=document.createElement('button');b.className='sudoku-cell';b.setAttribute('role','gridcell');b.type='button';b.onclick=()=>select(a,i);b.onkeydown=e=>{let j=i;switch(e.key){case'ArrowLeft':j=i%9>0?i-1:i;break;case'ArrowRight':j=i%9<8?i+1:i;break;case'ArrowUp':j=Math.max(0,i-9);break;case'ArrowDown':j=Math.min(80,i+9);break;default:return}e.preventDefault();select(a,j,true)};board.append(b);cells.push(b)}$('numberPad').replaceChildren();digits=[];for(let v=1;v<=9;v++){const b=document.createElement('button');b.type='button';b.onclick=()=>enter(a,v);$('numberPad').append(b);digits.push(b)}
 $('notes').onclick=()=>{if(a.done)return;a.round.noteMode=!a.round.noteMode;a.action(a.round.noteMode?'Pencil mode: mark possible numbers.':'Number mode: enter your answer.',false)};$('erase').onclick=()=>enter(a,0);
 document.onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey||a.done||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)||document.querySelector('dialog[open]'))return;if(/^[1-9]$/.test(e.key)){e.preventDefault();enter(a,Number(e.key))}else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();enter(a,0)}else if(e.key.toLowerCase()==='n'){e.preventDefault();$('notes').click()}};
 },
 draw(a){const r=a.round,b=a.base,i=a.selected;cells.forEach((cell,j)=>{cell.className='sudoku-cell'+(j%9===2||j%9===5?' box-right':'')+([2,5].includes(Math.floor(j/9))?' box-bottom':'')+(b.givens[j]?' given':'')+(i===j?' selected':i>=0&&r.board[i]&&r.board[j]===r.board[i]?' same':i>=0&&E.peers(i,j)?' related':'')+(j===errorIndex?' error':'');cell.setAttribute('aria-label','Row '+(Math.floor(j/9)+1)+', column '+(j%9+1)+': '+(r.board[j]?r.board[j]+(b.givens[j]?' given':''):'empty'+(r.notes[j]?', pencil notes '+[1,2,3,4,5,6,7,8,9].filter(v=>r.notes[j]&(1<<v)).join(' '):'')));cell.setAttribute('aria-selected',String(j===i));cell.tabIndex=j===(i<0?0:i)?0:-1;cell.disabled=a.done;cell.replaceChildren();if(r.board[j])cell.textContent=r.board[j];else if(r.notes[j]){let n=document.createElement('span');n.className='notes';for(let v=1;v<=9;v++){let d=document.createElement('span');d.textContent=r.notes[j]&(1<<v)?v:'';n.append(d)}cell.append(n)}});
 digits.forEach((d,j)=>{const v=j+1,remain=9-r.board.filter(n=>n===v).length;d.innerHTML=v+'<small>'+remain+' left</small>';d.disabled=a.done||i<0||!!b.givens[i]||remain===0;d.setAttribute('aria-label','Enter '+v+', '+remain+' remaining')});a.$('notes').classList.toggle('active',r.noteMode);a.$('notes').setAttribute('aria-pressed',String(r.noteMode));a.$('notes').disabled=a.done;a.$('erase').disabled=a.done||i<0||!!b.givens[i]||(!r.board[i]&&!r.notes[i]);}
};
window.LogicGame.mount(C);
})();
