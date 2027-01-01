(function(){
'use strict';const E=window.MineEngine,S=window.ArcadeStorage,U=window.ArcadeUtils;
const modes={
 easy:{name:'Easy',short:'8 × 8 · 10 mines',desc:'A breezy meadow with 10 hidden mines.',n:8,mines:10,icon:'✿',color:'green'},
 medium:{name:'Medium',short:'12 × 12 · 22 mines',desc:'A larger meadow, 22 mines to avoid.',n:12,mines:22,icon:'▦',color:'purple'},
 expert:{name:'Expert',short:'16 × 16 · 45 mines',desc:'Find every safe square in this dense field.',n:16,mines:45,icon:'★',color:'orange'},
 pocket:{name:'Pocket',short:'6 × 6 · 5 mines',desc:'A smaller field for quick practice.',n:6,mines:5,icon:'◇',color:'green'},
 daily:{name:'Daily Challenge',short:'12 × 12 · 22 mines',desc:'Begin at the marked square. Everyone plays the same board today.',n:12,mines:22,icon:'☼',color:'blue'}
};
let cells=[],focus=0,coach=null;
const center=s=>Math.floor(s.n/2)*s.n+Math.floor(s.n/2);
function flag(a,i){if(a.blocked)return;coach=null;a.$("coachNote").textContent="";const d=a.data,s=d.state;if(E.flag(s,i)){a.commit(s.flags[i]?'Flag placed.':'Flag removed.',s.initialized);a.beep(400)}}
function reveal(a,i){if(a.blocked)return;coach=null;a.$("coachNote").textContent="";const d=a.data,s=d.state;if(a.round.mode==='daily'&&!s.initialized&&i!==center(s)){a.status('Start on the purple ✦ square to unlock today’s board.');return}if(s.flags[i]){a.status('Remove the flag before revealing this square.');return}
 const wasRevealed=s.revealed[i],changed=wasRevealed?E.chord(s,i):E.reveal(s,i);if(!changed){if(wasRevealed&&s.numbers[i]>0)a.status('Place the indicated number of flags around this square to open its neighbors.');return}
 a.commit(s.status==='lost'?'You found a mine.':s.status==='won'?'All safe squares found!':'Look at the numbered clues.');
 if(s.status!=='playing')a.finish(s.status);else a.beep(510);
}
function act(a,i){focus=i;if(a.data.flagMode)flag(a,i);else reveal(a,i)}
function hint(a){if(a.blocked||a.round.mode==='daily')return;const d=a.data,s=d.state;if(!s.initialized){a.status('Reveal your first square to use a hint.');return}if(d.hints>0&&S.wallet()<5){a.status('You need 5 coins for another hint.');return}const i=E.hint(s);if(i<0)return;if(d.hints++)S.changeCoins(-5);s.flags[i]=false;focus=i;reveal(a,i);if(!a.blocked)a.status('A safe square was revealed.')}
const C={id:'mines',title:'Minesweeper',defaultMode:'easy',modes,
 create:(m,seed)=>({state:E.create(modes[m].n,modes[m].mines,seed),flagMode:false,hints:0}),
 valid:r=>{const d=r.data,s=d?.state,m=modes[r.mode];return !!s&&s.n===m.n&&s.mineCount===m.mines&&s.status==='playing'&&['mines','numbers','revealed','flags'].every(k=>Array.isArray(s[k])&&s[k].length===s.n*s.n)&&!r.pending},
 startText:r=>r.mode==='daily'?'Reveal the highlighted ✦ square to begin.':'Your first reveal and all surrounding squares are safe.',
 summary:r=>r.data.state.revealed.filter(Boolean).length+'/'+(r.data.state.n**2-r.data.state.mineCount)+' safe squares',
 stats:(r,t)=>{const s=r.data.state,opened=s.revealed.filter(Boolean).length-(s.status==='lost'?1:0),total=s.n*s.n-s.mineCount;return{values:[s.mineCount-s.flags.filter(Boolean).length,U.format(t),opened+'/'+total],percent:100*opened/total}},
 record(p,r,t,event){if(event==='won'){const old=p.best[r.mode];if(old===undefined||t<old){p.best[r.mode]=t;return true}}return false},
 bestText:(p,r)=>p.best[r.mode]!==undefined?U.format(p.best[r.mode])+' best time':'—',
 outcome(r,event,t){const s=r.data.state,won=event==='won';return{won,continue:false,stars:r.data.hints===0?3:r.data.hints===1?2:1,coins:8+(r.data.hints===0?9:6)+(r.mode==='expert'?8:r.mode==='medium'?4:r.mode==='daily'?8:0),title:won?'Meadow cleared!':'Oh no — a mine!',details:s.n+'×'+s.n+' · '+s.revealed.filter((v,i)=>v&&!s.mines[i]).length+' safe squares · '+U.format(t),message:won?'You found every safe square. Wonderful work!':'Try a fresh field. Your first move is always safe.'}},
 build(a){const $=a.$,s=a.data.state,n=s.n,board=$('board');board.replaceChildren();board.style.setProperty('--n',n);board.dataset.size=n;cells=[];coach=null;$('coachNote').textContent='';focus=a.round.mode==='daily'?center(s):0;for(let i=0;i<n*n;i++){const cell=document.createElement('button');cell.type='button';cell.setAttribute('role','gridcell');cell.onclick=()=>act(a,i);cell.oncontextmenu=e=>{e.preventDefault();focus=i;flag(a,i)};cell.onfocus=()=>{focus=i;cells.forEach((x,j)=>x.tabIndex=j===focus?0:-1)};cell.onkeydown=e=>{let j=i;if(e.key.toLowerCase()==='f'){e.preventDefault();flag(a,i);return}if(e.key==='ArrowLeft'&&i%n>0)j--;else if(e.key==='ArrowRight'&&i%n<n-1)j++;else if(e.key==='ArrowUp'&&i>=n)j-=n;else if(e.key==='ArrowDown'&&i<n*n-n)j+=n;else return;e.preventDefault();focus=j;cells[j].focus()};board.append(cell);cells.push(cell)}
 $('revealMode').onclick=()=>{if(!a.blocked){a.data.flagMode=false;a.update();a.status('Reveal mode — tap a square to open it.');a.checkpoint()}};$('flagMode').onclick=()=>{if(!a.blocked){a.data.flagMode=true;a.update();a.status('Flag mode — tap a square to mark or unmark it.');a.checkpoint()}};$('hint').onclick=()=>hint(a);$('logicCoach').onclick=()=>{if(a.blocked||a.round.mode==='daily')return;coach=window.PuzzleCoach.mines(a.data.state,E);a.update();$('coachNote').textContent=coach?(coach.mark==='flag'?'Flag: ':'Reveal: ')+coach.why:'No basic deduction found. Check flags or reveal your first square.'};
 },
 draw(a){const d=a.data,s=d.state,lost=s.status==='lost',won=s.status==='won';cells.forEach((cell,i)=>{const revealed=s.revealed[i],isMine=s.mines[i],flagged=s.flags[i],wrong=lost&&flagged&&!isMine,start=a.round.mode==='daily'&&!s.initialized&&i===center(s);let text='',label='hidden',classes='mine-cell';if(lost&&isMine){text='✹';label='mine';classes+=' mine'+(i===s.exploded?' exploded':'')}else if(wrong){text='×';label='incorrect flag';classes+=' wrongflag'}else if(revealed){text=s.numbers[i]||'';label=s.numbers[i]?' '+s.numbers[i]+' nearby mines':'empty';classes+=' revealed'}else if(flagged||won&&isMine){text='⚑';label='flagged';classes+=' flag'}else if(start){text='✦';label='daily starting square';classes+=' start'}cell.className=classes+(coach?.i===i?' coach-target':'')+(coach?.source===i?' coach-source':'');cell.textContent=text;cell.dataset.number=revealed?s.numbers[i]:'';cell.setAttribute('aria-label','Row '+(Math.floor(i/s.n)+1)+', column '+(i%s.n+1)+': '+label);cell.tabIndex=i===focus?0:-1;cell.disabled=a.blocked;});
 },
 controls(a){const d=a.data,off=a.blocked;a.$('revealMode').classList.toggle('active',!d.flagMode);a.$('flagMode').classList.toggle('active',d.flagMode);a.$('revealMode').setAttribute('aria-pressed',String(!d.flagMode));a.$('flagMode').setAttribute('aria-pressed',String(d.flagMode));a.$('revealMode').disabled=off;a.$('flagMode').disabled=off;a.$('hint').disabled=off||a.round.mode==='daily'||!d.state.initialized||d.hints>0&&S.wallet()<5;a.$('logicCoach').disabled=off||a.round.mode==='daily'||!d.state.initialized;a.$('hintCost').textContent=a.round.mode==='daily'?'OFF':d.hints?'5 COINS':'FREE';}
};
window.ArcadeAction.mount(C);
})();
