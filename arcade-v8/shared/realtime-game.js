/* One animation loop per page. State is checkpointed; restoring always pauses. */
(function(g){
'use strict';
const E=g.RealEngine,A=g.RealArt,S=g.ArcadeStorage,U=g.ArcadeUtils;
function mount(type){
 const $=id=>document.getElementById(id),hop=type==='hop',id=hop?'neonhop':'galaxy',name=hop?'Neon Hop':'Galaxy Defender',key='little-arcade-'+id+'-v1';
 const p={unlocked:1,best:{},stars:{},daily:{},skin:0,sound:true,wins:0,...S.get(key,{})};p.unlocked=E.clamp(Number(p.unlocked)||1,1,50);
 const stage=$('stage'),canvas=$('field'),c=canvas.getContext('2d');const W=hop?E.HW:E.SW,H=hop?E.HH:E.SH;canvas.width=W;canvas.height=H;
 const modes={campaign:'Adventure',endless:'Endless',daily:'Daily Challenge'},skinNames=['Mint Prism','Solar Gold','Orchid Pulse','Violet Nova','Ice Comet'],skinReq=[0,5,12,25,40];
 let round=null,playing=false,finished=false,started=false,keys={},pointer=null,pendingJump=false,last=0,acc=0,savedTime=0,lastSfx=0,mode='campaign',level=p.unlocked;
 const persist=()=>S.set(key,p),today=()=>E.day();
 const starsTotal=()=>Object.values(p.stars).reduce((n,v)=>n+v,0);
 function label(){return mode==='campaign'?'Level '+level:mode==='daily'?'Daily · '+round.day:'Endless'}
 function summary(){return label()+' · '+round.data.score.toLocaleString()+' points'}
 function checkpoint(){if(!round||!started||finished)return;const ok=S.saveSession(id,round,summary());$('saveNote').textContent=ok?'Progress saved on this browser.':'Local storage unavailable.'}
 function resetInput(){keys={};pointer=null;pendingJump=false}
 function profile(){
  $('coins').textContent=S.wallet();$('wins').textContent=p.wins+' clears';$('starsTotal').textContent=starsTotal()+' stars';$('streak').textContent=U.streak(p.daily)+' days';$('date').textContent=today()+' · UTC';$('best').textContent=(p.best[mode==='campaign'?'level'+level:mode]||0).toLocaleString()+' points';$('unlocked').textContent=p.unlocked+' / 50 levels unlocked';
  $('sound').textContent=p.sound?'♪':'♪̸';$('sound').setAttribute('aria-pressed',String(p.sound));$('sound').setAttribute('aria-label',p.sound?'Mute sound':'Enable sound');
 }
 function picker(){
  stage.replaceChildren();for(let i=1;i<=50;i++){let o=document.createElement('option');o.value=i;o.disabled=i>p.unlocked;o.textContent='Level '+i+(hop&&i%5===0?' · Gate run':!hop&&i%5===0?' · Boss sector':'')+(p.stars[i]?' · '+'★'.repeat(p.stars[i]):i>p.unlocked?' · Locked':'');stage.append(o)}
  stage.value=String(level);stage.disabled=mode!=='campaign';
  const select=$('skin');select.replaceChildren();for(let i=0;i<skinNames.length;i++){let o=document.createElement('option');o.value=i;o.textContent=skinNames[i]+(p.unlocked-1<skinReq[i]?' · Clear '+skinReq[i]+' levels':'');o.disabled=p.unlocked-1<skinReq[i];select.append(o)}
  if(p.unlocked-1<skinReq[p.skin]||!A.skins[p.skin])p.skin=0;select.value=String(p.skin);
  for(const b of document.querySelectorAll('[data-mode]')){b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode))}
 }
 function status(text){$('status').textContent=text}
 function board(){
  if(!round)return;const d=round.data;
  hop?A.runner(c,d,p.skin):A.galaxy(c,d,p.skin);
  $('score').textContent=d.score.toLocaleString();$('stat2').textContent=hop?d.coins:(d.lives+' / 3');$('stat3').textContent=hop?d.combo:d.kills;
  let percent=mode==='endless'?Math.min(100,d.t%30/30*100):hop?(d.finish?Math.min(100,(d.distance+E.PX)/d.finish*100):Math.min(95,d.generated?d.passed/(12+Math.floor(d.level/3))*100:0)):Math.min(99,100*d.spawned/E.shooterTotal(d)*(E.shooterBoss(d)?.8:1)+(d.bossKilled?20:0));
  if(d.event==='won')percent=100;$('progressFill').style.width=percent+'%';
  $('progressLabel').textContent=mode==='endless'?'Survive as long as you can':hop?Math.min(100,Math.round(percent))+'% to finish':d.bossSpawned&&!d.bossKilled?'Boss battle':d.spawned+' / '+E.shooterTotal(d)+' incoming';
  $('roundLabel').textContent=label();$('powerLabel').textContent=hop?(d.shield?'Shield active':'No shield'):(d.shield?'Shield · ':'')+(d.spread>0?'Spread '+Math.ceil(d.spread)+'s':'Auto fire');
 }
 function overlay(title,desc,button){$('overlay').hidden=false;$('overlayTitle').textContent=title;$('overlayText').textContent=desc;$('start').textContent=button}
 function newRound(nextMode,nextLevel,restore=null){
  playing=false;finished=false;started=false;resetInput();acc=0;last=0;mode=nextMode;
  const date=today();level=mode==='campaign'?E.clamp(Number(nextLevel)||1,1,p.unlocked):mode==='daily'?8+E.hash(id+date)%28:1;
  const seed=mode==='daily'?id+'-'+date:mode==='campaign'?id+'-stage-'+level:id+'-endless-'+Date.now()+'-'+Math.random();
  round={version:1,mode,day:date,level,seed,data:hop?E.runnerCreate(mode,level,seed):E.shooterCreate(mode,level,seed)};
  if(restore){round=restore;mode=round.mode;level=round.level;started=true;savedTime=round.data.t;overlay('Welcome back', 'Your last run is saved. Continue when you are ready.','Resume run');status('Saved run is paused.')}
  else{S.clearSession(id);savedTime=0;overlay(mode==='campaign'?'Ready for level '+level:mode==='daily'?'Today’s challenge':'Ready to play?',hop?'Time your jumps. Collect crystals and keep moving.':'Steer your ship. Lasers fire automatically.','Start game');status('Press Start when you are ready.')}
  $('result').hidden=true;$('pause').disabled=true;$('pause').textContent='Pause';$('restart').disabled=false;picker();profile();board()
 }
 function confirmChange(){return !started||finished||confirm('Replace your unfinished run?')}
 function startPlay(){if(finished)return;if(p.sound)U.beep(true,510,.04);lastSfx=-1;playing=true;started=true;resetInput();last=0;acc=0;$('overlay').hidden=true;$('pause').disabled=false;$('pause').textContent='Pause';status(hop?'Tap, click, Space or ↑ to jump.':'Move with arrows, WASD or touch-drag. Automatic fire.');checkpoint()}
 function pause(reason='Paused'){if(!playing)return;playing=false;resetInput();checkpoint();$('pause').textContent='Resume';overlay(reason,'Your progress is safe. Resume when ready.','Resume run');status('Run paused.')}
 function toggle(){if(finished)return;if(playing)pause();else startPlay()}
 function sound(events){
  if(!p.sound||!events?.length)return;
  // Short UI/gameplay cues only, not a musical soundtrack.
  const e=events.find(x=>['hit','win','bossKill','power','gem','jump','kill'].includes(x));if(!e)return;
  if(round.data.t-lastSfx<.07&&e!=='hit'&&e!=='win')return;lastSfx=round.data.t;
  U.beep(true,({hit:170,win:870,bossKill:700,power:770,gem:660,jump:430,kill:390})[e],e==='win'?.16:.055)
 }
 function finish(){
  if(finished)return;playing=false;finished=true;resetInput();const d=round.data,won=d.event==='won',k=mode==='campaign'?'level'+level:mode,old=p.best[k]||0,record=d.score>old;
  p.best[k]=Math.max(old,d.score);let reward=0,stars=0;
  if(won){p.wins++;stars=hop?(d.coins>=Math.ceil(d.passed*.8)?3:d.coins>=Math.ceil(d.passed*.42)?2:1):(d.lives===3&&d.escaped<=1?3:d.lives>=2&&d.escaped<=4?2:1);
   if(mode==='campaign'){if(!p.stars[level])reward=8+stars*4+Math.min(12,hop?d.coins:d.pickups*2);p.stars[level]=Math.max(p.stars[level]||0,stars);p.unlocked=Math.max(p.unlocked,Math.min(50,level+1))}
   else if(mode==='daily'&&!p.daily[round.day]){p.daily[round.day]=true;reward=18+stars*3}
  }else if(mode==='endless'&&record&&d.score>=100)reward=Math.min(20,Math.floor((d.score-old)/100));
  if(reward)S.changeCoins(reward);persist();S.clearSession(id);$('overlay').hidden=true;$('pause').disabled=true;$('result').hidden=false;
  $('resultStars').textContent=won?'★'.repeat(stars)+'☆'.repeat(3-stars):record?'✦ New personal best':'✦';
  $('resultTitle').textContent=won?(mode==='daily'?'Daily challenge complete!':'Level cleared!'):(mode==='endless'?'Run complete':'Try again!');
  const result=d.score.toLocaleString()+' points · '+(hop?d.coins+' crystals · '+d.passed+' obstacles':d.kills+' ships stopped · '+d.lives+' lives')+(reward?' · +'+reward+' coins':'');$('resultText').textContent=result;
  $('next').hidden=!(won&&mode==='campaign'&&level<50);$('share').onclick=()=>g.ArcadeShare.show(name,label()+' · '+result);
  status(won?'Excellent! Your result was saved.':'Your best score is saved.');$('saveNote').textContent='Round complete.';picker();profile();board();$('result').focus();
 }
 function frame(now){
  const delta=last?Math.min(.1,Math.max(0,(now-last)/1000)):0;last=now;
  if(playing&&!finished){acc+=delta;let n=0;while(acc>=E.STEP&&n++<8&&playing){
    const input={...keys,target:pointer,jump:pendingJump};pendingJump=false;
    let events=hop?E.runnerStep(round.data,input):E.shooterStep(round.data,input);sound(events);acc-=E.STEP;if(round.data.event){finish();break}
   }if(playing){board();if(round.data.t-savedTime>=2){savedTime=round.data.t;checkpoint()}}
  }
  g.requestAnimationFrame(frame);
 }
 function move(x,y){if(hop)return;pointer={x:E.clamp(x,20,W-20),y:E.clamp(y,H*.53,H-22)}}
 function canvasTarget(e){const r=canvas.getBoundingClientRect();move((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H)}
 canvas.addEventListener('pointerdown',e=>{if(!playing)return;e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch{}if(hop)pendingJump=true;else canvasTarget(e)});
 canvas.addEventListener('pointermove',e=>{if(playing&&!hop&&(e.buttons||e.pointerType==='mouse'))canvasTarget(e)});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>{pointer=null});
 canvas.addEventListener('pointerleave',()=>{pointer=null});
 const keyMap={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down'};
 g.addEventListener('keydown',e=>{if(e.target?.tagName==='SELECT'||e.target?.tagName==='INPUT')return;if(e.key==='Escape'||e.key.toLowerCase()==='p'){if(started&&!finished){e.preventDefault();toggle()}return}if(!playing)return;if(hop&&[' ','ArrowUp','w','W'].includes(e.key)){e.preventDefault();if(!e.repeat)pendingJump=true;return}if(!hop&&keyMap[e.key]){e.preventDefault();pointer=null;keys[keyMap[e.key]]=true}});
 g.addEventListener('keyup',e=>{if(keyMap[e.key])keys[keyMap[e.key]]=false});
 $('jump').onclick=()=>{if(playing)pendingJump=true};
 for(const b of document.querySelectorAll('[data-direction]')){const dir=b.dataset.direction;const down=e=>{e.preventDefault();if(!playing)return;pointer=null;keys[dir]=true;try{b.setPointerCapture(e.pointerId)}catch{}};const up=()=>{keys[dir]=false};b.addEventListener('pointerdown',down);for(let ev of ['pointerup','pointercancel','lostpointercapture','pointerleave'])b.addEventListener(ev,up);b.addEventListener('click',e=>{if(playing&&e.detail===0){pointer=null;const d=round.data;const step=20;if(dir==='left')d.x=E.clamp(d.x-step,20,W-20);if(dir==='right')d.x=E.clamp(d.x+step,20,W-20);if(dir==='up')d.y=E.clamp(d.y-step,H*.53,H-22);if(dir==='down')d.y=E.clamp(d.y+step,H*.53,H-22);board()}})}
 $('start').onclick=startPlay;$('pause').onclick=toggle;$('restart').onclick=()=>{if(confirmChange())newRound(mode,level)};$('again').onclick=()=>newRound(mode,level);$('next').onclick=()=>newRound('campaign',Math.min(50,level+1));$('daily').onclick=()=>{if(confirmChange())newRound('daily',1)};
 stage.onchange=()=>{if(confirmChange())newRound('campaign',Number(stage.value));else stage.value=String(level)};
 $('skin').onchange=()=>{let i=Number($('skin').value);if(p.unlocked-1>=skinReq[i]){p.skin=i;persist();board()}else $('skin').value=String(p.skin)};
 $('sound').onclick=()=>{p.sound=!p.sound;persist();profile();if(p.sound)U.beep(true,520,.06)};
 for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{if(confirmChange())newRound(b.dataset.mode,p.unlocked)};
 $('jump').hidden=!hop;$('dpad').hidden=hop;
 g.addEventListener('blur',()=>pause('Paused'));g.addEventListener('pagehide',()=>{pause('Paused');checkpoint()});g.addEventListener('storage',profile);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause('Paused');checkpoint()}});
 S.touch(id);const snap=S.loadSession(id)?.state;
 const valid=snap&&snap.version===1&&['campaign','endless','daily'].includes(snap.mode)&&snap.data?.kind===type&&Number.isFinite(snap.data.t)&&!snap.data.event&&Number.isInteger(snap.level)&&snap.level>=1&&snap.level<=50;
 if(valid)newRound(snap.mode,snap.level,snap);else newRound('campaign',p.unlocked);
 g.requestAnimationFrame(frame)
}
g.RealGame={mount};
})(window)
