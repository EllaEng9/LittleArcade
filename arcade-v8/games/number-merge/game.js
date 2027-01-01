(function(){
'use strict';
const E=window.MergeEngine,S=window.ArcadeStorage,U=window.ArcadeUtils;
const modes={
 pocket:{name:'Pocket',short:'3 × 3 · Reach 256',desc:'Quick, compact challenge. Reach the 256 tile.',n:3,goal:256,icon:'▦',color:'green'},
 classic:{name:'Classic',short:'4 × 4 · Reach 2048',desc:'Slide and merge matching tiles. Aim for 2048.',n:4,goal:2048,icon:'✦',color:'purple'},
 bloom:{name:'Bloom',short:'5 × 5 · Reach 4096',desc:'More space, larger chains, bigger bloom bonuses.',n:5,goal:4096,icon:'✿',color:'orange'},
 grand:{name:'Grand',short:'6 × 6 · Reach 8192',desc:'Room for spectacular multi-merge chains.',n:6,goal:8192,icon:'▩',color:'green'},
 endless:{name:'Endless',short:'4 × 4 · High score',desc:'No target or finish screen until no moves remain.',n:4,goal:0,icon:'∞',color:'purple'},
 daily:{name:'Daily Challenge',short:'4 × 4 · Reach 1024',desc:'Same opening and tile sequence for everyone today. No undo.',n:4,goal:1024,icon:'☼',color:'blue'}
};
let cells=[],animated=[],activeAnimations=[];
function cancelMotion(){for(const a of activeAnimations)a?.cancel?.();activeAnimations=[]}
function slideMotion(a,m){if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;const seen=new Set();for(const motion of m.motions){if(motion.from===motion.to||seen.has(motion.to))continue;seen.add(motion.to);const from=cells[motion.from].getBoundingClientRect(),to=cells[motion.to].getBoundingClientRect(),x=from.left-to.left,y=from.top-to.top;const anim=cells[motion.to].animate?.([{transform:"translate("+x+"px,"+y+"px)",opacity:.8,zIndex:2},{transform:"translate(0,0)",opacity:1,zIndex:2}],{duration:130,easing:"ease-out"});if(anim)activeAnimations.push(anim)}}
function act(a,dir){if(a.blocked)return;const r=a.round,d=a.data,move=E.move(d.state,dir);if(!move){a.status('No tiles moved. Try another direction.');return}
 cancelMotion();d.previous=d.state;d.state=move.state;animated=[...move.merges,move.spawned];a.commit(move.bloom?'Bloom! Multiple merges · +'+move.gain+' points':move.gain?'+'+move.gain+' points':'Keep merging.');slideMotion(a,move);a.beep(move.gain?610:385);
 const reached=d.state.goal>0&&E.maxTile(d.state)>=d.state.goal;
 if(reached&&!r.rewarded){a.finish('goal');return}if(!E.canMove(d.state))a.finish('stuck');
}
function undo(a){const r=a.round,d=a.data;if(a.blocked||r.mode==='daily'||!d.previous||d.undos>0&&S.wallet()<5)return;if(d.undos>0)S.changeCoins(-5);cancelMotion();d.undos++;d.state=d.previous;d.previous=null;animated=[];a.commit('Last slide undone.');}
const C={id:'merge',title:'Number Merge',defaultMode:'classic',modes,
 create:(m,seed)=>({state:E.create(modes[m].n,seed,modes[m].goal),previous:null,undos:0}),
 valid:r=>{const s=r.data?.state,m=modes[r.mode];return !!s&&s.n===m.n&&s.goal===m.goal&&Array.isArray(s.board)&&s.board.length===m.n*m.n&&s.board.every(v=>v===0||Number.isInteger(Math.log2(v))&&v>=2)&&Number.isFinite(s.score)&&Number.isInteger(s.rng)&&(!r.pending||r.pending==='goal'&&r.rewarded&&r.award)},
 startText:()=> 'Swipe, use arrow keys or tap a direction.',
 summary:r=>r.data.state.score.toLocaleString()+' points · tile '+E.maxTile(r.data.state),
 stats:(r,t,p)=>({values:[r.data.state.score.toLocaleString(),E.maxTile(r.data.state),U.format(t)],percent:100*Math.log2(E.maxTile(r.data.state))/Math.log2(r.data.state.goal||2048)}),
 record(p,r){const s=r.data.state,b=p.best[r.mode]||{score:0,tile:0};const next={score:Math.max(b.score,s.score),tile:Math.max(b.tile,E.maxTile(s))};if(next.score!==b.score||next.tile!==b.tile){p.best[r.mode]=next;return true}return false},
 bestText:(p,r)=>p.best[r.mode]?p.best[r.mode].score.toLocaleString()+' points · tile '+p.best[r.mode].tile:'—',
 outcome(r,event,t){const d=r.data,s=d.state,isGoal=event==='goal',won=isGoal||r.rewarded;return{won:isGoal,continue:isGoal&&E.canMove(s),stars:d.undos===0?3:d.undos<=2?2:1,coins:10+(d.undos===0?9:6)+(r.mode==='daily'?8:0),title:isGoal?'You reached '+s.goal+'!':won||r.mode==='endless'?'Great run!':'No more moves',details:s.score.toLocaleString()+' points · highest tile '+E.maxTile(s)+' · '+s.moves+' slides · '+U.format(t),message:isGoal?(E.canMove(s)?'Goal reached! Keep merging for a bigger score.':'Goal reached on your final move!'):'Start a new board to beat your record.'}},
 build(a){cancelMotion();let $=a.$,board=$('board'),n=a.data.state.n;const theme=$('mergeTheme');theme.value=S.get('little-arcade-merge-theme','pastel');board.dataset.theme=theme.value;theme.onchange=()=>{S.set('little-arcade-merge-theme',theme.value);board.dataset.theme=theme.value};board.replaceChildren();board.style.setProperty('--n',n);board.dataset.size=n;cells=[];animated=[];for(let i=0;i<n*n;i++){const el=document.createElement('div');el.className='merge-tile empty';el.setAttribute('role','gridcell');board.append(el);cells.push(el)}let point=null;
 board.onpointerdown=e=>{if(e.button!==0||a.blocked)return;point={x:e.clientX,y:e.clientY,id:e.pointerId};try{board.setPointerCapture(e.pointerId)}catch{}};
 board.onpointerup=e=>{if(!point||e.pointerId!==point.id)return;const x=e.clientX-point.x,y=e.clientY-point.y;point=null;if(Math.max(Math.abs(x),Math.abs(y))<22)return;act(a,Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up')};board.onpointercancel=()=>{point=null};
 document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>act(a,b.dataset.dir));$('undo').onclick=()=>undo(a);
 document.onkeydown=e=>{if(e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||document.querySelector('dialog[open]'))return;const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'}[e.key];if(dir){e.preventDefault();act(a,dir)}};
 },
 draw(a){const s=a.data.state;cells.forEach((el,i)=>{const v=s.board[i],power=v?Math.log2(v):0;el.className='merge-tile'+(!v?' empty':'')+(power>11?' high':'')+(animated.includes(i)?' '+(i===animated.at(-1)?'spawn':'merged'):'');el.textContent=v||'';el.dataset.power=power;el.setAttribute('aria-label','Row '+(Math.floor(i/s.n)+1)+', column '+(i%s.n+1)+': '+(v||'empty'))});animated=[];a.$('bloomCount').textContent=s.combo>1?s.combo+' merges in your last slide!':'Best bloom: '+s.bestBloom+' merges';a.$('moves').textContent=s.moves+' slides';},
 controls(a){const d=a.data,r=a.round;a.$('undo').disabled=a.blocked||r.mode==='daily'||!d.previous||d.undos>0&&S.wallet()<5;a.$('undoCost').textContent=r.mode==='daily'?'OFF':d.undos?'5 COINS':'FREE';document.querySelectorAll('[data-dir]').forEach(b=>b.disabled=a.blocked);}
};
window.ArcadeAction.mount(C);
})();
