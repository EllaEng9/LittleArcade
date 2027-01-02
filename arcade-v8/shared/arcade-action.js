/* Lifecycle shared by Number Merge and Minesweeper. */
(function(g){
'use strict';
const S=g.ArcadeStorage,U=g.ArcadeUtils,$=id=>document.getElementById(id);
function mount(C){
 const key='little-arcade-'+C.id+'-v1',p={best:{},stars:{},daily:{},wins:0,sound:true,...S.get(key,{})};
 let r,clock=null,elapsedBase=0,timer=null,done=false,serial=0;
 S.touch(C.id);
 const day=()=>U.day(),mode=()=>C.modes[r.mode],elapsed=()=>elapsedBase+(clock===null?0:Math.floor((Date.now()-clock)/1000));
 function startClock(){if(clock!==null||done||r.pending)return;clock=Date.now();r.started=true;timer=setInterval(()=>{stats();checkpoint()},1000)}
 function stopClock(){elapsedBase=elapsed();clock=null;clearInterval(timer);timer=null}
 function status(t){$('status').textContent=t}
 function persist(){S.set(key,p)}
 function profile(){$('coins').textContent=S.wallet();$('wins').textContent=p.wins+' wins';$('starsTotal').textContent=Object.values(p.stars).reduce((a,v)=>a+v,0)+' stars';$('streak').textContent=U.streak(p.daily)+' days';$('date').textContent=day()+' (UTC)';$('daily').textContent=p.daily[day()]?'Replay today’s puzzle':'Play today’s puzzle';$('sound').textContent=p.sound?'♪':'♪̸';$('sound').setAttribute('aria-pressed',String(p.sound));$('sound').setAttribute('aria-label',p.sound?'Mute sound':'Enable sound');$('best').textContent=C.bestText(p,r)}
 function checkpoint(){if(!r?.dirty||done)return;r.elapsed=elapsed();const ok=S.saveSession(C.id,r,mode().name+' · '+C.summary(r));$('saveNote').textContent=ok?'Progress auto-saved on this browser.':'Browser storage unavailable. Progress may be lost.'}
 function stats(){if(!r)return;const d=C.stats(r,elapsed(),p);for(let i=0;i<3;i++)$('stat'+i).textContent=d.values[i];$('progressFill').style.width=Math.min(100,Math.max(0,d.percent))+'%';$('coins').textContent=S.wallet();C.controls(api)}
 function update(){C.draw(api);stats()}
 function chooseMode(m){if(r?.dirty&&!done&&!confirm('Start a new game? Your unfinished round will be replaced.'))return;start(m)}
 function start(m=C.defaultMode,snap=null,extra=null){
  stopClock();elapsedBase=0;done=false;serial++;const d=day();const seed=m==='daily'?C.id+'-daily-'+d:C.id+'-'+Date.now()+'-'+Math.random();r={mode:m,day:d,seed,data:C.create(m,seed,extra),dirty:false,started:false,elapsed:0,pending:null,rewarded:false,award:null};
  if(snap&&snap.mode===m&&C.valid(snap)){r=snap;elapsedBase=Math.max(0,Number(r.elapsed)||0)}else{snap=null;S.clearSession(C.id)}
  $('result').hidden=true;$('title').textContent=mode().name;$('subtitle').textContent=mode().desc;
  $('modes').replaceChildren(...Object.entries(C.modes).map(([id,m])=>{const b=document.createElement('button');b.className='mode'+(id===r.mode?' active':'');b.setAttribute('aria-pressed',String(id===r.mode));const icon=document.createElement('span');icon.className='mode-icon '+m.color;icon.textContent=m.icon;const t=document.createElement('span'),title=document.createElement('b'),desc=document.createElement('small');title.textContent=m.name;desc.textContent=m.short;t.append(title,desc);b.append(icon,t);b.onclick=()=>chooseMode(id);return b}));
  $('saveNote').textContent=S.available()?'Progress is saved automatically.':'Browser storage unavailable.';
  C.build(api);profile();update();if(snap){status('Saved game restored.');if(r.pending)showResult(r.pending);else if(r.started)startClock()}else status(C.startText(r));
 }
 function commit(message,timerOn=true){if(done||r.pending)return;r.dirty=true;if(timerOn)startClock();if(C.record(p,r,elapsed(),null))persist();profile();update();if(message)status(message);checkpoint()}
 function finish(event){
  if(done||r.pending)return;
  stopClock();const info=C.outcome(r,event,elapsed());r.pending=event;
  if(info.won&&!r.rewarded){const eligible=r.mode!=='daily'||!p.daily[r.day];const coins=eligible?info.coins:0;const stars=info.stars;S.changeCoins(coins);p.wins++;if(r.mode==='daily')p.daily[r.day]=true;else p.stars[r.mode]=Math.max(p.stars[r.mode]||0,stars);r.rewarded=true;r.award={coins,stars};}
  C.record(p,r,elapsed(),event);persist();
 if(['mathsprint','spelling','flags','trivia','fractions','grammar','vocabulary','wordsearch'].includes(C.id)&&['done','won'].includes(event)){const key='little-arcade-learning-days-v30',log=S.get(key,{})||{},d=day();log[d]=[...new Set([...(log[d]||[]),C.id])];for(const k of Object.keys(log).sort().slice(0,-366))delete log[k];S.set(key,log);}done=!info.continue;profile();update();if(done){S.clearSession(C.id);$('saveNote').textContent='Round result saved.'}else{r.dirty=true;checkpoint()}showResult(event);U.beep(p.sound,info.won?880:270,.15)
 }
 function showResult(event){const info=C.outcome(r,event,elapsed());$('result').classList.toggle('lost',!info.won&&!r.rewarded);$('resultStars').textContent=r.rewarded?'★'.repeat(r.award?.stars||0)+'☆'.repeat(3-(r.award?.stars||0)):info.won?'★':'✦';$('resultTitle').textContent=info.title;$('resultText').textContent=info.details+(r.rewarded?' · +'+(r.award?.coins||0)+' coins':'');$('continue').hidden=!info.continue;$('result').hidden=false;$('result').focus();status(info.message);$('share').onclick=()=>g.ArcadeShare.show(C.title,mode().name+' · '+info.details+(r.rewarded?' · '+'★'.repeat(r.award?.stars||0):''))}
 function continueGame(){if(!r.pending||done)return;r.pending=null;$('result').hidden=true;status('Keep going!');startClock();update();checkpoint()}
 const api={get round(){return r},get data(){return r.data},get mode(){return mode()},get blocked(){return done||!!r.pending},get done(){return done},get serial(){return serial},get profile(){return p},elapsed,commit,finish,status,update,checkpoint,newRound(extra){if(r?.dirty&&!done&&!confirm('Start a new game? Your unfinished round will be replaced.'))return false;start(r.mode,null,extra);return true},beep:(f=510)=>U.beep(p.sound,f),$};
 $('restart').onclick=()=>chooseMode(r.mode);$('again').onclick=()=>start(r.mode);$('continue').onclick=continueGame;$('daily').onclick=()=>chooseMode('daily');$('sound').onclick=()=>{p.sound=!p.sound;persist();profile();api.beep()};
 window.addEventListener('pagehide',checkpoint);window.addEventListener('storage',()=>{profile();stats()});document.addEventListener('visibilitychange',()=>{if(document.hidden){checkpoint();if(clock!==null)stopClock()}else if(r?.started&&!done&&!r.pending){startClock();stats()}});
 const snap=S.loadSession(C.id)?.state;let preset=null;
 try{const params=new URLSearchParams(g.location.search);if(params.get('learn')==='1'&&C.preset)preset=C.preset(params);if(preset&&!C.modes[preset.mode])preset=null;}catch{}
 if(preset&&(!snap||!snap.dirty||confirm('Open this learning activity? Your unfinished round in this game will be replaced.'))){C.onPreset?.(preset);start(preset.mode,null,preset.config);try{g.history.replaceState(null,'',g.location.pathname+g.location.hash)}catch{}}
 else start(snap&&C.modes[snap.mode]?snap.mode:C.defaultMode,snap&&C.modes[snap.mode]?snap:null)
}
g.ArcadeAction={mount};
})(window);
