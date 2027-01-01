(function(){
'use strict';
const E=window.ArcadeV20Engine,M=window.MatchBloom,S=window.ArcadeStorage;
const mode=(name,short,icon,color,desc=short)=>({name,short,icon,color,desc});
const modes={relaxed:mode('Relaxed','35 moves · 650 points','✿','green'),classic:mode('Classic','30 moves · 1,000 points','✦','purple'),expert:mode('Expert','25 moves · 1,600 points','◇','blue'),journey:mode('Gem Journey','12 gem collection levels','♛','purple','Collect gems and reach the score goal to unlock the next level.'),daily:mode('Daily challenge','Same puzzle each UTC day','☼','orange')};
const levelCount=12,icons=['◆','✿','●','★','⬟','✦'],names=['Amethyst','Rose','Aquamarine','Amber','Jade','Coral'];
const colors=['#9065da','#dc638c','#359ccf','#e8ac38','#42ad81','#ed8050'];
let selected=null,hint=null,armed=false,effect=[],theme='jewel',currentLevel=1;
const el=(t,c,txt)=>{const e=document.createElement(t);e.className=c||'';if(txt!=null)e.textContent=txt;return e};
const button=(txt,fn,cls='tool')=>{const e=el('button',cls,txt);e.type='button';e.onclick=fn;return e};
function target(level){return {goal:450+level*100,left:32-Math.floor((level-1)/3),gem:(level-1)%6,need:8+Math.floor((level-1)/2)*2}}
function unlocked(p){return Math.min(levelCount,Math.max(1,Number(p.journeyUnlocked)||1))}
function won(d){return d.score>=d.goal&&(!d.need||d.collected[d.gem]>=d.need)}
function finish(a,frames,label){selected=null;hint=null;armed=false;effect=frames.flatMap(f=>f.hit);a.beep(a.data.combo>1?700:520);a.commit(label+' · '+a.data.combo+' cascade'+(a.data.combo===1?'':'s'));if(won(a.data))a.finish('win');else if(a.data.left===0)a.finish('loss')}
function choose(a,i){if(a.blocked)return;const d=a.data;if(armed){const f=M.burst(d,i);if(f)finish(a,f,'Bloom burst!');return}
if(selected===null||!E.adjacent(selected,i)){selected=selected===i?null:i;hint=null;a.update();return}const prev=selected,frames=M.swap(d,prev,i,a.round.mode!=='daily');if(frames)finish(a,frames,'Match complete');else{selected=null;hint=[prev,i];a.update();a.status('Swap must create a line of three or more.')}}
const C={id:'match3',title:'Match 3',defaultMode:'classic',modes,
create(m,s,extra){let i=m==='relaxed'?0:m==='expert'?2:1,level=m==='journey'?Math.max(1,Math.min(levelCount,Number(extra?.level)||currentLevel)):0;
const t=level?target(level):{left:[35,30,25][i],goal:[650,1000,1600][i]};const seed=level?'match3-journey-'+level:s;
return M.init({board:E.matchBoard(E.rng(seed)),seed,score:0,left:t.left,goal:t.goal,combo:0,level,gem:t.gem,need:t.need})},
valid:r=>{const d=r.data;return !!d&&!r.pending&&typeof d.seed==='string'&&Array.isArray(d.board)&&d.board.length===49&&d.board.every(v=>Number.isInteger(v)&&v>=0&&v<6)&&Number.isFinite(d.score)&&Number.isInteger(d.left)&&d.left>0&&Number.isFinite(d.goal)&&d.goal>0&&(r.mode!=='journey'||Number.isInteger(d.level)&&d.level>=1&&d.level<=levelCount&&d.gem===target(d.level).gem&&d.need===target(d.level).need)},
summary:r=>r.data.score+' points',
stats:r=>({values:[r.data.score,r.data.left,r.data.goal],percent:100*Math.min(r.data.score/r.data.goal,r.data.need?r.data.collected[r.data.gem]/r.data.need:1)}),
record(p,r,t,event){const d=r.data;p.scores=p.scores||{};const k=r.mode==='journey'?'journey-'+d.level:r.mode;let changed=false;if(d.score>(p.scores[k]||0)){p.scores[k]=d.score;changed=true}if(event==='win'){p.best.win=d.score+' points';if(r.mode==='journey')p.journeyUnlocked=Math.min(levelCount,Math.max(unlocked(p),d.level+1));p.bestCombo=Math.max(p.bestCombo||0,d.bestCombo);changed=true}return changed},
bestText:(p,r)=>{let k=r.mode==='journey'?'journey-'+r.data.level:r.mode;return p.scores?.[k]?p.scores[k]+' points'+(p.bestCombo?' · best cascade '+p.bestCombo:''):p.best.win?'Last win: '+p.best.win:'No completed challenges yet'},
outcome(r,event){const d=r.data,success=event==='win';return {won:success,continue:false,stars:success?(d.left>=8?3:d.left>=3?2:1):0,coins:success?15:0,title:success?'Challenge complete!':'Out of moves',details:d.score+' points · '+d.bestCombo+' best cascade',message:success?(r.mode==='journey'&&d.level<levelCount?'Next journey level unlocked! Choose it above.':'Nicely done!'):'Try another round.'}},
startText:()=> 'Select two neighboring gems to swap.',
build(a){M.init(a.data);if(a.round.mode==='journey')currentLevel=a.data.level;selected=hint=null;armed=false;effect=[];theme=S.get('little-arcade-match3-theme','jewel');if(!['jewel','ocean','candy'].includes(theme))theme='jewel';const sel=a.$('gemTheme');sel.value=theme;sel.onchange=()=>{theme=sel.value;S.set('little-arcade-match3-theme',theme);a.update()};const level=a.$('journeyLevel');level.onchange=()=>{if(a.round.mode!=='journey'||+level.value>unlocked(a.profile))return;if(!a.newRound({level:+level.value}))level.value=a.data.level};},
draw(a){const d=a.data,b=a.$('v20Board');b.replaceChildren();b.className='v20-grid jewels bloom-gems';b.dataset.theme=theme;d.board.forEach((v,i)=>{const q=button('',()=>choose(a,i),'v20-tile jewel gem-'+v+(selected===i?' picked':'')+(hint?.includes(i)?' hinted':'')+(effect.includes(i)?' gem-bloom':''));const span=el('span','gem-shape',icons[v]);q.append(span);q.style.setProperty('--jewel',colors[v]);q.setAttribute('aria-label',names[v]+', row '+(Math.floor(i/7)+1)+', column '+(i%7+1));q.setAttribute('aria-pressed',String(selected===i));q.disabled=a.blocked;b.append(q)});effect=[];
const tool=a.$('v20Tools');tool.replaceChildren();const h=button('✦ Find move',()=>{if(a.blocked)return;armed=false;hint=E.matchHint(d.board);selected=null;a.update();a.status('Try the highlighted move.')});h.disabled=a.blocked;tool.append(h);
const burst=button(armed?'✦ Select a gem':'✦ Bloom burst '+d.charge+'/5',()=>{if(a.blocked||d.charge<5||a.round.mode==='daily')return;armed=!armed;selected=hint=null;a.update();a.status(armed?'Choose a gem to clear its surrounding 3 × 3 area.':'Burst cancelled.')});burst.disabled=a.blocked||d.charge<5||a.round.mode==='daily';burst.setAttribute('aria-pressed',String(armed));tool.append(burst);
a.$('gemCharge').textContent=a.round.mode==='daily'?'Daily: classic rules, no bursts.':'Match 4+ gems or cascade to charge a burst. '+d.charge+'/5';a.$('gemObjective').textContent=d.need?'Collect '+names[d.gem]+' · '+Math.min(d.collected[d.gem],d.need)+'/'+d.need:'Best cascade: '+d.bestCombo;
const wrap=a.$('journeyPicker'),level=a.$('journeyLevel');wrap.hidden=a.round.mode!=='journey';level.replaceChildren();for(let i=1;i<=levelCount;i++){const o=el('option','', 'Level '+i+(i>unlocked(a.profile)?' · Locked':''));o.value=i;o.disabled=i>unlocked(a.profile);level.append(o)}level.value=d.level||1;},
controls(){}
};window.ArcadeAction.mount(C)
})();
