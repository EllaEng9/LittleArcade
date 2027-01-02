/* The two reasoning games use exactly the same progress, wallet and result system. */
(function(g){
'use strict';
const S=g.ArcadeStorage,U=g.ArcadeUtils,$=id=>document.getElementById(id);
function mount(C){
 const profileKey='little-arcade-'+C.id+'-v1',p={stars:{},daily:{},wins:0,sound:true,best:{},...S.get(profileKey,{})};
 let round,base,selected=-1,done=false,timerStart=null,interval,clockElapsed=0;S.touch(C.id);
 const tiers=C.tiers,day=()=>U.day(),key=(t,l)=>t+'-'+l;
 const starsTotal=()=>Object.values(p.stars).reduce((a,b)=>a+b,0),total=tiers.reduce((a,b)=>a+b.count,0);
 function unlocked(t){let level=1;while(level<tiers[t].count&&p.stars[key(t,level)])level++;return level}
 function elapsed(){return clockElapsed+(timerStart===null?0:Math.floor((Date.now()-timerStart)/1000))}
 function startClock(){if(timerStart===null&&!done){timerStart=Date.now();interval=setInterval(()=>{stats();checkpoint()},1000)}}
 function stopClock(){clockElapsed=elapsed();timerStart=null;clearInterval(interval)}
 function label(){return round.mode==='daily'?'Daily puzzle · '+round.day:tiers[round.tier].label+' · Level '+round.level}
 function status(s){$('status').textContent=s}
 function profileUI(){$('coins').textContent=S.wallet();$('starsTotal').textContent=starsTotal()+' / '+total*3+' stars';$('wins').textContent=p.wins+' wins';$('streak').textContent=U.streak(p.daily)+' days';$('date').textContent=day()+' (UTC)';$('daily').textContent=p.daily[day()]?'Replay today’s puzzle':'Play today’s puzzle';$('sound').textContent=p.sound?'♪':'♪̸';$('sound').setAttribute('aria-pressed',String(p.sound));$('sound').setAttribute('aria-label',p.sound?'Mute sound':'Enable sound');$('best').textContent=p.best[key(round.tier,round.level)]!=null?U.format(p.best[key(round.tier,round.level)]):'—'}
 function saveProfile(){S.set(profileKey,p)}
 function checkpoint(){if(done||!round?.dirty)return;round.elapsed=elapsed();round.selected=selected;const summary=label()+' · '+C.progress(base,round).label;const ok=S.saveSession(C.id,round,summary);$('saveNote').textContent=ok?'Progress auto-saved on this browser.':'Storage unavailable — progress may be lost when you close.'}
 function stats(){if(!round)return;const prog=C.progress(base,round);$('statProgress').textContent=prog.label;$('statTime').textContent=U.format(elapsed());$('statOther').textContent=C.other(round);$('progressFill').style.width=prog.percent+'%';$('undo').disabled=done||!round.history.length;$('hint').disabled=done||round.mode==='daily'||C.allowHints?.(round)===false||(round.hints>0&&S.wallet()<C.hintCost);$('hintCost').textContent=round.mode==='daily'||C.allowHints?.(round)===false?'OFF':round.hints===0?'FREE':C.hintCost+' COINS';$('coins').textContent=S.wallet()}
 function update(){C.draw(api);stats()}
 function switchControls(){$('title').textContent=label();$('subtitle').textContent=round.mode==='daily'?'Same puzzle for everyone, every UTC day.':tiers[round.tier].desc;$('levelPicker').hidden=round.mode==='daily';$('tierChooser').hidden=round.mode==='daily';$('classic').classList.toggle('active',round.mode!=='daily');$('dailyMode').classList.toggle('active',round.mode==='daily');$('classic').setAttribute('aria-pressed',String(round.mode!=='daily'));$('dailyMode').setAttribute('aria-pressed',String(round.mode==='daily'));$('tiers').replaceChildren(...tiers.map((t,i)=>{let b=document.createElement('button');b.textContent=t.label;b.classList.toggle('active',i===round.tier);b.setAttribute('aria-pressed',String(i===round.tier));b.onclick=()=>start('classic',i,unlocked(i));return b}));$('level').replaceChildren(...Array.from({length:tiers[round.tier].count},(_,i)=>{const o=document.createElement('option'),level=i+1;o.value=level;o.disabled=level>unlocked(round.tier);o.textContent='Level '+level+(p.stars[key(round.tier,level)]?' · '+'★'.repeat(p.stars[key(round.tier,level)]):o.disabled?' · Locked':'');return o}));$('level').value=round.level}
 function start(mode='classic',tier=0,level=1,snap=null){clearInterval(interval);timerStart=null;clockElapsed=0;done=false;selected=-1;const d=day(),seed=mode==='daily'?C.id+'-daily-'+d:C.id+'-'+tier+'-'+level;
  base=C.make(seed,tier,level,mode);round={mode,tier,level,day:d,seed,...C.initial(base),history:[],hints:0,mistakes:0,checks:0,selected:-1,elapsed:0,dirty:false};
  if(snap&&C.valid(base,snap)){round=snap;clockElapsed=Math.max(0,Number(snap.elapsed)||0);selected=snap.selected??-1}else{snap=null;S.clearSession(C.id)}
  $('result').hidden=true;$('picture').hidden=true;$('saveNote').textContent=S.available()?'Progress is saved automatically.':'Storage unavailable — progress may be lost.';
  switchControls();profileUI();C.build(api);update();if(snap){status('Saved puzzle restored.');if(round.dirty)startClock()}else status(C.startText);
 }
 function finish(){if(done)return;done=true;stopClock();const stars=round.hints===0&&round.mistakes===0&&round.checks===0?3:round.hints+round.mistakes+round.checks<=3?2:1,rec=key(round.tier,round.level),eligible=round.mode==='daily'?!p.daily[round.day]:!p.stars[rec],coins=eligible?5+stars*3+(round.mode==='daily'?8:0):0;
  S.clearSession(C.id);if(round.mode==='daily')p.daily[round.day]=true;else{p.stars[rec]=Math.max(p.stars[rec]||0,stars);p.best[rec]=Math.min(p.best[rec]??Infinity,elapsed())}p.wins++;S.changeCoins(coins);saveProfile();profileUI();switchControls();update();U.beep(p.sound,880,.2);
  $('resultStars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('resultTitle').textContent=C.winTitle(base);$('resultText').textContent=label()+' · '+U.format(elapsed())+' · +'+coins+' coins';$('next').hidden=round.mode==='daily'||round.level>=tiers[round.tier].count;C.reveal?.(api);$('result').hidden=false;$('result').focus();$('saveNote').textContent='Completed puzzle and rewards saved.';status('Beautiful work! Puzzle complete.');$('share').onclick=()=>g.ArcadeShare.show(C.title,label()+' · '+U.format(elapsed())+' · '+'★'.repeat(stars)+' · +'+coins+' coins');
 }
 function action(message,check=true){if(done)return;round.dirty=true;startClock();update();if(message)status(message);checkpoint();if(check&&C.solved(base,round))finish()}
 function remember(){round.history.push(C.snapshot(round));if(round.history.length>100)round.history.shift()}
 function undo(){if(done||!round.history.length)return;C.restore(round,round.history.pop());action('Last move undone.',false)}
 function hint(){if(done||round.mode==='daily'||C.allowHints?.(round)===false||(round.hints&&S.wallet()<C.hintCost))return;const h=C.hintTarget(base,round,selected);if(h<0)return;remember();if(round.hints)S.changeCoins(-C.hintCost);round.hints++;C.applyHint(api,h);action(C.hintText);U.beep(p.sound,690)}
 function choose(i,draw=true){selected=i;if(draw)update()}
 function beep(freq=510){U.beep(p.sound,freq)}
 const api={get base(){return base},get round(){return round},get selected(){return selected},get done(){return done},choose,action,remember,update,status,beep,finish,$};
 $('classic').onclick=()=>start('classic',round.tier,unlocked(round.tier));$('dailyMode').onclick=$('daily').onclick=()=>start('daily',C.dailyTier,1);$('restart').onclick=$('again').onclick=()=>{if(round.dirty&&!done&&!confirm('Restart this puzzle? Your unfinished moves will be discarded.'))return;start(round.mode,round.tier,round.level)};
 $('next').onclick=()=>start('classic',round.tier,Math.min(round.level+1,tiers[round.tier].count));$('level').onchange=()=>start('classic',round.tier,Number($('level').value));$('undo').onclick=undo;$('hint').onclick=hint;$('sound').onclick=()=>{p.sound=!p.sound;saveProfile();profileUI();beep()};
 window.addEventListener('pagehide',checkpoint);document.addEventListener('visibilitychange',()=>{if(document.hidden){checkpoint();if(timerStart!==null)stopClock()}else if(round?.dirty&&!done){startClock();stats()}});
 window.addEventListener('storage',()=>{stats();profileUI()});
 let saved=S.loadSession(C.id)?.state;if(saved&&tiers[saved.tier]&&saved.level>=1&&saved.level<=tiers[saved.tier].count&&['classic','daily'].includes(saved.mode)){start(saved.mode,saved.tier,saved.level,saved)}else start('classic',0,unlocked(0));
}
g.LogicGame={mount};
})(window);
