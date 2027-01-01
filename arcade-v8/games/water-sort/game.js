(()=>{
'use strict';
const E=window.WaterEngine,U=window.ArcadeUtils,S=window.ArcadeStorage,$=id=>document.getElementById(id),key='little-arcade-water-v1';
const colors=['','#e7a3bb','#85cabb','#a99bdd','#edbe76','#83b9ed','#e98e76','#a9cc83','#d292c8','#79c5d3','#a99179'];
const colorNames=['','pink','mint','lavender','gold','blue','coral','lime','orchid','teal','brown'];
const p={coins:0,wins:0,unlocked:1,stars:{},daily:{},sound:true,skin:'classic',scene:'garden',records:{},...S.get(key,{})};
for(const k of ['stars','daily','records'])if(!p[k]||typeof p[k]!=='object')p[k]={};
p.unlocked=Math.max(1,Math.min(150,Number(p.unlocked)||1));if(p.unlocked===100&&p.stars[100])p.unlocked=101;p.coins=Math.max(0,Number(p.coins)||0);p.wins=Math.max(0,Number(p.wins)||0);
S.bindWallet(p);S.touch('water');
let mode='classic',level=p.unlocked,tier=1,round=null,serial=0,clock=null,toastTimer=null,pourTimer=null,hintTimer=null,sound=!!p.sound,seedCounter=0;
const skins=[['classic','Glass',0],['flask','Round',12],['tall','Tall',30],['crystal','Crystal',60]];
const scenes=[['garden','Garden'],['ocean','Ocean'],['night','Twilight']];
const totalStars=()=>Object.values(p.stars).reduce((a,b)=>a+(Number(b)||0),0);
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400)}
function persist(){if(!S.set(key,p))toast('Progress cannot be saved in this browser.')}
function profile(){
 $('coins').textContent=p.coins;$('starsTotal').textContent=totalStars()+' / 450 stars';$('wins').textContent=p.wins+' wins';$('streak').textContent=U.streak(p.daily)+' days';$('date').textContent=U.day()+' (UTC)';
 $('daily').textContent=p.daily[U.day()]?'Replay today’s puzzle ↻':'Play today’s puzzle →';$('sound').textContent=sound?'♪':'♪̸';$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound');
 $('skins').replaceChildren(...skins.map(([id,label,cost])=>{const b=document.createElement('button');b.disabled=totalStars()<cost;b.className=p.skin===id?'active':'';b.innerHTML=label+(b.disabled?'<small>'+cost+' ★</small>':'');b.setAttribute('aria-pressed',String(p.skin===id));b.onclick=()=>{if(round?.locked)return;p.skin=id;persist();profile();draw()};return b}));
}
function sceneUI(){if(!scenes.some(([id])=>id===p.scene))p.scene='garden';$('stage').dataset.scene=p.scene;$('scenes').replaceChildren(...scenes.map(([id,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=p.scene===id?'active':'';b.setAttribute('aria-pressed',String(p.scene===id));b.onclick=()=>{p.scene=id;persist();sceneUI()};return b}));}
function controls(){
 document.querySelectorAll('[data-mode]').forEach(b=>{const a=b.dataset.mode===mode;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});
 $('levelPicker').hidden=mode!=='classic';$('tierPicker').hidden=!['relaxed','time'].includes(mode);
 $('level').replaceChildren(...Array.from({length:150},(_,i)=>{const opt=document.createElement('option');opt.value=i+1;opt.textContent='Level '+(i+1)+(p.stars[i+1]?' · '+'★'.repeat(p.stars[i+1]):i+1>p.unlocked?' · Locked':'');opt.disabled=i+1>p.unlocked;return opt}));$('level').value=level;$('tier').value=tier;
 $('title').textContent=mode==='classic'?'Classic · Level '+level:mode==='daily'?'Daily Puzzle':mode==='time'?'Time Challenge':'Relaxed';
 $('subtitle').textContent=mode==='time'?'Solve the puzzle in three minutes.':mode==='daily'?'Everyone gets the same board today.':'Sort every color into its own bottle.';
}
function clearRound(){serial++;clearInterval(clock);clearTimeout(pourTimer);clearTimeout(hintTimer);clock=null;$('stream').hidden=true}
function checkpoint(){const r=round;if(!r||r.done||r.locked||E.solved(r.b)||(!r.moves&&!r.extra&&!r.assists&&r.selected<0&&r.started===null&&!S.loadSession('water')))return;
 S.saveSession('water',{mode,level,tier,day:r.day,seed:r.seed,b:r.b,history:r.history,moves:r.moves,assists:r.assists,hints:r.hints,extra:r.extra,selected:r.selected,active:r.started!==null,elapsed:elapsed()},r.b.filter(E.complete).length+'/'+r.colorCount+' sorted · '+r.moves+' moves');}
function start(fresh=true,snap=null){
 if(snap){mode=snap.mode;level=snap.level;tier=snap.tier}else S.clearSession('water');
 clearRound();const day=U.day(),difficulty=mode==='classic'?E.difficulty(level):mode==='daily'?3:tier;
 const seed=snap?snap.seed:mode==='classic'?'water-level-'+level:mode==='daily'?'water-daily-'+day:!fresh&&round?round.seed:'water-'+Date.now()+'-'+(++seedCounter);
 const puzzle=E.generate(seed,difficulty),route=new Map();let b=E.copy(puzzle.board);for(const move of puzzle.solution){route.set(E.key(b),move);b=E.pour(b,...move).board}
 round={b:E.copy(puzzle.board),route,seed,day,difficulty,selected:-1,history:[],moves:0,assists:0,hints:0,extra:false,locked:false,done:false,started:null,elapsed:0,hint:null,colorCount:new Set(puzzle.board.flat()).size};
 if(snap){Object.assign(round,{b:snap.b,history:snap.history,moves:snap.moves,assists:snap.assists,hints:snap.hints,extra:snap.extra,selected:snap.selected,elapsed:snap.elapsed});if(snap.active)startClock(snap.elapsed)}$('result').hidden=true;controls();profile();sceneUI();draw();stats();status(snap?'Saved game restored.':'Choose a bottle to begin.');
}
function elapsed(){return round.started===null?round.elapsed:Math.floor((Date.now()-round.started)/1000)}
function startClock(offset=0){if(round.started!==null)return;round.started=Date.now()-offset*1000;const id=serial;clock=setInterval(()=>{if(id!==serial||round.done)return;stats();if(mode==='time'&&elapsed()>=180)finish(false)},200)}
function status(t){$('status').textContent=t}
function stats(){const r=round;$('moves').textContent=r.moves;const rec=mode==='classic'?p.records[level]:null;$('waterRecord').textContent=mode==='classic'?'Best moves: '+(rec?.moves??'—')+(rec?' · '+U.format(rec.time):''):'Sort all bottles · '+(r.b.filter(E.complete).length)+' completed';const n=r.b.filter(E.complete).length;$('sorted').textContent=n+'/'+r.colorCount;$('progress').style.width=100*n/r.colorCount+'%';$('timeLabel').textContent=mode==='time'?'TIME LEFT':'TIME';$('time').textContent=U.format(mode==='time'?180-elapsed():elapsed());$('undo').disabled=r.done||r.locked||!r.history.length;$('hint').disabled=r.done||r.locked||mode==='daily'||(r.hints>0&&p.coins<4);$('hintCost').textContent=mode==='daily'?'OFF':r.hints?'4 COINS':'FREE';$('extra').disabled=r.done||r.locked||r.extra||mode==='daily';checkpoint()}
function draw(){
 const r=round,container=$('bottles');container.dataset.skin=skins.some(([id,,cost])=>id===p.skin&&totalStars()>=cost)?p.skin:'classic';
 container.replaceChildren(...r.b.map((tube,i)=>{const b=document.createElement('button');b.className='bottle'+(i===r.selected?' selected':'')+(E.complete(tube)?' completed':'')+(r.hint?.includes(i)?' hinted':'');b.type='button';b.disabled=r.done||r.locked;b.setAttribute('aria-label','Bottle '+(i+1)+': '+(tube.length?tube.map(c=>colorNames[c]).join(', ')+' from bottom to top':'empty'));b.setAttribute('aria-pressed',String(i===r.selected));const glass=document.createElement('span');glass.className='glass';for(const c of tube){const liquid=document.createElement('span');liquid.className='liquid';liquid.style.setProperty('--liquid',colors[c]);glass.append(liquid)}const num=document.createElement('span');num.className='bottle-number';num.textContent=i+1;b.append(glass,num);b.onclick=()=>choose(i);return b}));
}
function choose(i){
 const r=round;if(r.done||r.locked)return;if(mode==='time'&&elapsed()>=180){finish(false);return}
 r.hint=null;
 if(r.selected<0){if(!r.b[i].length){status('Select a bottle with liquid first.');return}r.selected=i;draw();checkpoint();status('Choose a matching or empty bottle.');return}
 if(r.selected===i){r.selected=-1;draw();checkpoint();status('Choose a bottle.');return}
 const from=r.selected,res=E.pour(r.b,from,i);
 if(!res){if(r.b[i].length){r.selected=i;draw();checkpoint();status('Those colors cannot mix. Try another bottle.')}else status('That bottle cannot accept this liquid.');U.beep(sound,250);return}
 startClock();r.locked=true;r.history.push({b:E.copy(r.b),moves:r.moves,extra:r.extra});stats();
 const els=$('bottles').children,source=els[from],target=els[i],stage=$('stage').getBoundingClientRect(),a=source.getBoundingClientRect(),b=target.getBoundingClientRect(),stream=$('stream'),x1=a.left+a.width/2-stage.left,y1=a.top+12-stage.top,x2=b.left+b.width/2-stage.left,y2=b.top+17-stage.top;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;source.classList.add('pouring');const sign=x2>=x1?1:-1;const dx=x2-x1-sign*24,dy=y2-y1-40;
 if(!reduce&&source.animate)source.animate([{transform:'translate(0,-11px)'},{transform:'translate('+dx+'px,'+dy+'px) rotate('+sign*62+'deg)',offset:.46},{transform:'translate('+dx+'px,'+dy+'px) rotate('+sign*62+'deg)',offset:.76},{transform:'translate(0,0)'}],{duration:570,easing:'ease-in-out'});
 stream.style.left=(x2-3)+'px';stream.style.top=(y2-36)+'px';stream.style.width='42px';stream.style.transform='rotate(90deg)';stream.style.setProperty('--liquid',colors[res.color]);stream.hidden=reduce;const id=serial;target.classList.add('receiving');
 pourTimer=setTimeout(()=>{if(id!==serial||r.done)return;stream.hidden=true;r.b=res.board;r.moves++;r.selected=-1;r.locked=false;draw();stats();if(E.complete(r.b[i]))$('bottles').children[i].classList.add('newly-sorted');U.beep(sound,E.complete(r.b[i])?730:470,.085);status(E.complete(r.b[i])?'Beautiful! One bottle sorted.':'Nice pour. Keep sorting!');if(E.solved(r.b))finish(true)},reduce?0:570);
}
function undo(){const r=round;if(r.done||r.locked||!r.history.length)return;const old=r.history.pop();r.b=old.b;r.moves=old.moves;r.extra=old.extra;r.assists++;r.selected=-1;r.hint=null;draw();stats();status('Last move undone.')}
function extra(){const r=round;if(r.done||r.locked||r.extra||mode==='daily')return;r.history.push({b:E.copy(r.b),moves:r.moves,extra:r.extra});r.b.push([]);r.extra=true;r.assists++;r.selected=-1;r.hint=null;draw();stats();status('An extra empty bottle is ready.')}
function hint(){
 const r=round;if(r.done||r.locked||mode==='daily'||(r.hints&&p.coins<4))return;
 const step=r.route.get(E.key(r.b))||E.solve(r.b)?.[0];if(!step){status('No solution found from here within the search limit. Try undo or an extra bottle.');return}
 if(r.hints)p.coins-=4;r.hints++;r.assists++;persist();profile();r.selected=step[0];r.hint=step;draw();stats();status('Try pouring bottle '+(step[0]+1)+' into bottle '+(step[1]+1)+'.');
}
function finish(won){const r=round;if(r.done)return;S.clearSession('water');r.elapsed=elapsed();r.started=null;r.done=true;r.locked=false;clearRound();const stars=won?Math.max(1,3-Math.min(2,r.assists)):0;let coins=0;
 if(won){p.wins++;const eligible=mode!=='daily'||!p.daily[r.day];coins=eligible?5+stars*3+(mode==='daily'?10:0):0;p.coins+=coins;if(mode==='classic'){p.stars[level]=Math.max(p.stars[level]||0,stars);const old=p.records[level];if(!old||r.moves<old.moves||(r.moves===old.moves&&r.elapsed<old.time))p.records[level]={moves:r.moves,time:r.elapsed};p.unlocked=Math.min(150,Math.max(p.unlocked,level+1))}if(mode==='daily'&&eligible)p.daily[r.day]=true;persist();U.beep(sound,860,.2)}
 r.outcome={won,stars,coins};profile();controls();draw();stats();$('stars').textContent=won?'★'.repeat(stars)+'☆'.repeat(3-stars):'◷';$('resultTitle').textContent=won?'Perfectly sorted!':'Time is up!';$('resultText').textContent=r.moves+' moves · '+U.format(r.elapsed)+(won?' · +'+coins+' coins':'');$('result').hidden=false;$('next').hidden=!(won&&mode==='classic'&&level<150);$('share').hidden=!won;status(won?'Every color is home.':'Try again with a fresh start.')}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;if(mode==='classic')level=p.unlocked;start()});
$('level').onchange=()=>{level=Number($('level').value);start()};$('tier').onchange=()=>{tier=Number($('tier').value);start()};
$('restart').onclick=()=>start(false);$('again').onclick=()=>start(mode!=='classic'&&mode!=='daily');$('next').onclick=()=>{level=Math.min(150,level+1);start()};$('undo').onclick=undo;$('hint').onclick=hint;$('extra').onclick=extra;$('daily').onclick=()=>{mode='daily';start()};$('sound').onclick=()=>{sound=!sound;p.sound=sound;persist();profile();U.beep(sound)};
$('share').onclick=()=>window.ArcadeShare.show('Water Sort',(mode==='classic'?'Level '+level:mode)+' · '+round.moves+' moves · '+U.format(round.elapsed)+' · '+ '★'.repeat(round.outcome.stars));window.addEventListener?.('pagehide',checkpoint);start(true,S.loadSession('water')?.state);
})();
