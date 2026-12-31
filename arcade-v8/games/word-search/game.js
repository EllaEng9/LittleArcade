(function(){
'use strict';const E=window.WordSearchEngine,S=window.ArcadeStorage,U=window.ArcadeUtils;
const modes={easy:{name:'Easy',short:'8×8 · 6 words',desc:'Horizontal and vertical words.',n:8,count:6,d:0,icon:'✿',color:'green'},medium:{name:'Medium',short:'10×10 · 9 words',desc:'Words in four directions, including diagonals.',n:10,count:9,d:1,icon:'▦',color:'purple'},hard:{name:'Hard',short:'12×12 · 12 words',desc:'Words in all eight directions.',n:12,count:12,d:2,icon:'★',color:'orange'},expert:{name:'Expert',short:'14×14 · 15 words',desc:'A larger board with longer searches.',n:14,count:15,d:2,icon:'◇',color:'purple'},timed:{name:'Timed',short:'10×10 · 3 minutes',desc:'Find all nine words within 3 minutes.',n:10,count:9,d:1,seconds:180,icon:'◷',color:'orange'},daily:{name:'Daily Challenge',short:'10×10 · fresh theme',desc:'Same board for everyone today; hints disabled.',n:10,count:9,d:1,icon:'☼',color:'blue'}};
let cells=[],start=null,preview=[],hintIndex=-1,drag=null;
const themes=Object.keys(E.THEMES),found=s=>Object.keys(s.found).length;
function select(a,i,j){if(a.blocked)return;const word=E.select(a.data,i,j);start=null;preview=[];hintIndex=-1;if(!word){a.update();a.status('No matching hidden word on that line. Try again.');return}
 a.commit('Found '+word+'!');a.beep(630);if(a.data.status==='won')a.finish('won')}
function tap(a,i){if(a.blocked)return;if(start===null){start=i;preview=[i];if(!a.round.started)a.commit('',true);else a.update();a.status('Select the last letter of the word.')}else if(start===i){start=null;preview=[];a.update()}else select(a,start,i)}
function hint(a){if(a.blocked||a.round.mode==='daily')return;const w=a.data.words.find(w=>!a.data.found[w.word]);if(!w||a.data.hints>0&&S.wallet()<5)return;if(a.data.hints>0)S.changeCoins(-5);a.data.hints++;hintIndex=w.path[0];a.commit('Hint: look at the glowing first letter.');}
const C={id:'wordsearch',title:'Word Search',defaultMode:'easy',modes,
 create:(m,seed)=>{const mode=modes[m];let theme=m==='daily'?themes[Math.floor(Date.now()/86400000)%themes.length]:(S.get('little-arcade-wordsearch-theme','animals'));if(!themes.includes(theme))theme='animals';return E.create(mode.n,mode.count,theme,seed,mode.d)},
 valid:r=>{const s=r.data,m=modes[r.mode];return s?.n===m.n&&s.status==='playing'&&Array.isArray(s.board)&&s.board.length===s.n*s.n&&Array.isArray(s.words)&&s.words.length>0&&s.found&&themes.includes(s.theme)&&!r.pending},
 startText:()=> 'Drag along a word, or tap its first and last letters.',
 summary:r=>found(r.data)+' / '+r.data.words.length+' words',
 stats:(r,t)=>({values:[found(r.data)+'/'+r.data.words.length,U.format(r.mode==='timed'?Math.max(0,180-t):t),r.data.hints],percent:100*found(r.data)/r.data.words.length}),
 record(p,r,t,event){if(event==='won'){const old=p.best[r.mode];if(old===undefined||t<old){p.best[r.mode]=t;return true}}return false},
 bestText:(p,r)=>p.best[r.mode]===undefined?'—':U.format(p.best[r.mode])+' best time',
 outcome(r,event,t){const won=event==='won';return{won,continue:false,stars:r.data.hints===0?3:r.data.hints<=2?2:1,coins:8+r.data.words.length+(r.data.hints===0?5:0),title:won?'Every word found!':'Time’s up!',details:found(r.data)+' / '+r.data.words.length+' words · '+U.format(t),message:won?'Beautiful work! Try another theme or difficulty.':'Try again or play without a timer.'}},
 build(a){const b=a.$('board'),s=a.data,theme=a.$('theme');start=null;preview=[];hintIndex=-1;drag=null;b.style.setProperty('--n',s.n);b.dataset.size=s.n;b.replaceChildren();cells=[];
 theme.replaceChildren(...themes.map(t=>{const o=document.createElement('option');o.value=t;o.textContent=t[0].toUpperCase()+t.slice(1);return o}));theme.value=s.theme;
 theme.onchange=()=>{if(a.blocked||a.round.mode==='daily')return;if(a.round.dirty&&!confirm('Start a new puzzle with this theme?')){theme.value=a.data.theme;return}const m=modes[a.round.mode];S.set('little-arcade-wordsearch-theme',theme.value);const next=E.create(m.n,m.count,theme.value,a.round.seed+'-'+theme.value+'-'+Date.now(),m.d);a.round.data=next;start=null;preview=[];hintIndex=-1;a.commit('New theme loaded.',false)};
 for(let i=0;i<s.n*s.n;i++){const el=document.createElement('button');el.type='button';el.dataset.i=i;el.setAttribute('role','gridcell');el.onclick=e=>{if(!e||e.detail===0)tap(a,i)};el.onkeydown=e=>{const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-s.n,ArrowDown:s.n};if(e.key in offsets){e.preventDefault();const n=i+offsets[e.key];if(n>=0&&n<cells.length)cells[n].focus()}};b.append(el);cells.push(el)}
 function index(e){const bounds=b.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;if(x<0||x>=1||y<0||y>=1)return -1;return Math.floor(y*s.n)*s.n+Math.floor(x*s.n)}
 b.onpointerdown=e=>{if(a.blocked||e.button!==0)return;const i=index(e);if(i<0)return;e.preventDefault();drag={i,id:e.pointerId};if(!a.round.started)a.commit('',true);try{b.setPointerCapture(e.pointerId)}catch{}};
 b.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const i=index(e);if(i>=0){preview=E.line(s.n,drag.i,i);a.update()}};
 b.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const i=index(e),first=drag.i;drag=null;if(i<0){preview=[];a.update();return}if(i===first)tap(a,i);else select(a,first,i)};b.onpointercancel=()=>{drag=null;preview=[];a.update()};a.$('hint').onclick=()=>hint(a)
 },
 draw(a){const s=a.data,marked=new Set(Object.values(s.found).flat());cells.forEach((el,i)=>{el.textContent=s.board[i];el.className='wordsearch-cell'+(marked.has(i)?' found':'')+(preview.includes(i)?' selected':'')+(i===hintIndex?' hint':'');el.setAttribute('aria-label',s.board[i]+' row '+(Math.floor(i/s.n)+1)+' column '+(i%s.n+1));el.disabled=a.blocked});
 a.$('wordList').replaceChildren(...s.words.map(w=>{const el=document.createElement('span');el.className='word-chip'+(s.found[w.word]?' found':'');el.textContent=(s.found[w.word]?'✓ ':'')+w.word;return el}));},
 controls(a){a.$('hint').disabled=a.blocked||a.round.mode==='daily'||a.data.hints>0&&S.wallet()<5;a.$('hintCost').textContent=a.round.mode==='daily'?'OFF':a.data.hints?'5 COINS':'FREE';a.$('theme').disabled=a.blocked||a.round.mode==='daily'||a.round.started;if(a.round.mode==='timed'&&a.round.started&&a.elapsed()>=180&&!a.blocked)a.finish('timeout')}
};window.ArcadeAction.mount(C);
})();
