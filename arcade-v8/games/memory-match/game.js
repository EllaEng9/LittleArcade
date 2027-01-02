(() => {
  'use strict';
  const $=id=>document.getElementById(id), art=window.AnimalArt, store=window.ArcadeStorage;
  const key='little-arcade-memory-v2';
  const defaults={coins:0,wins:0,unlocked:1,stars:{},best:{},daily:{},sound:true};
  const saved=store.get(key,{});
  const profile={...defaults,...(saved&&typeof saved==='object'?saved:{})};
  for(const k of ['stars','best','daily'])if(!profile[k]||typeof profile[k]!=='object')profile[k]={};
  if(!Number.isFinite(profile.coins)||profile.coins<0)profile.coins=0;
  if(!Number.isFinite(profile.wins)||profile.wins<0)profile.wins=0;
  profile.unlocked=Math.max(1,Math.min(20,Math.floor(Number(profile.unlocked)||1)));
  if(profile.unlocked===10&&profile.stars[10])profile.unlocked=11;
  store.bindWallet(profile);store.touch('memory');
  const difficulties=[
    {name:'Mini',cols:3,rows:2,time:30,hearts:3,preview:3},
    {name:'Easy',cols:4,rows:3,time:55,hearts:6,preview:4},
    {name:'Normal',cols:4,rows:4,time:90,hearts:8,preview:5},
    {name:'Hard',cols:5,rows:4,time:130,hearts:10,preview:6},
    {name:'Expert',cols:6,rows:6,time:250,hearts:16,preview:8}
  ];
  const adventures=[
    {d:0,mode:'classic'},{d:1,mode:'classic'},{d:2,mode:'classic'},
    {d:1,mode:'time'},{d:2,mode:'flash'},{d:2,mode:'survival'},
    {d:3,mode:'classic'},{d:3,mode:'time'},{d:4,mode:'flash'},{d:4,mode:'survival'},
    {d:1,mode:'precision'},{d:2,mode:'switch'},{d:2,mode:'precision'},{d:3,mode:'switch'},{d:3,mode:'precision'},{d:4,mode:'classic'},{d:4,mode:'time'},{d:4,mode:'switch'},{d:4,mode:'precision'},{d:4,mode:'precision'}
  ];
  const modes={
    classic:['Classic','Take your time and find every pair.'],
    time:['Time Attack','Match every pair before the timer runs out.'],
    survival:['Survival','Each wrong pair costs one heart.'],
    flash:['Flash Memory','Study the cards, then match from memory.'],
    precision:['Precision','Match every pair within a limited number of moves. Hints are off.'],
    switch:['Switcheroo','After each match, two hidden cards swap positions. Watch the marked squares!'],
    daily:['Daily Challenge','The same puzzle for everyone, every UTC day.'],
    adventure:['Adventure','Win levels to unlock the next challenge.']
  };
  let mode='classic',difficulty=2,level=profile.unlocked,round=null,serial=0,timers=new Set(),clock=null,audioCtx=null,toastTimer=null;
  const board=$('board');
  const dayKey=()=>new Date().toISOString().slice(0,10);
  const yesterday=(date,n=1)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10)};
  function streak(){let d=dayKey(),n=0;if(!profile.daily[d])d=yesterday(d);while(profile.daily[d]){n++;d=yesterday(d)}return n}
  function persist(){const ok=store.set(key,profile);if(!ok)toast('Progress cannot be saved in this browser session.');return ok}
  function format(s){s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
  function beep(f=510,len=.07){
    if(!profile.sound)return;
    try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx ||= new AC();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+len);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+len)}catch{}
  }
  function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
  function later(fn,ms){const id=serial;const t=setTimeout(()=>{timers.delete(t);if(serial===id)fn()},ms);timers.add(t);return t}
  function stopPending(){serial++;for(const t of timers)clearTimeout(t);timers.clear();clearInterval(clock);clock=null;document.querySelectorAll('.confetti').forEach(el=>el.remove())}
  function rng(seed){let a=2166136261;for(const c of seed)a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
  function shuffled(arr,random){for(let i=arr.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
  function profileUI(){
    $('wallet').textContent=profile.coins;$('wins').textContent=profile.wins+' wins';
    $('totalStars').textContent=Object.values(profile.stars).reduce((a,b)=>a+(Number(b)||0),0)+' / '+(adventures.length*3)+' stars';
    $('streak').textContent=streak()+' days';$('dailyDate').textContent=dayKey()+' (UTC)';
    $('dailyBtn').textContent=profile.daily[dayKey()]?'Replay today’s puzzle ↻':'Play today’s puzzle →';
    $('soundBtn').textContent=profile.sound?'♪':'♪̸';$('soundBtn').setAttribute('aria-pressed',String(profile.sound));$('soundBtn').setAttribute('aria-label',profile.sound?'Turn sound off':'Turn sound on');
  }
  function recordKey(r=round){return r.mode==='adventure'?'adventure-'+r.level:r.mode==='daily'?'daily-'+r.day:r.mode+'-'+r.d}
  function bestUI(){const b=profile.best[recordKey()];$('best').textContent=b?format(b.seconds)+' · '+b.moves+' moves':'—';$('bestCaption').textContent=b?'Fastest completion, then fewest moves.':'Finish a round to set a record.'}
  function controls(){
    document.querySelectorAll('.mode').forEach(b=>{const a=b.dataset.mode===mode;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});
    $('difficultyRow').hidden=mode==='adventure'||mode==='daily';$('levelRow').hidden=mode!=='adventure';
    $('difficulty').replaceChildren(...difficulties.map((d,i)=>{
      const b=document.createElement('button');b.type='button';b.className=i===difficulty?'active':'';b.setAttribute('aria-pressed',String(i===difficulty));b.innerHTML=d.name+'<span>'+d.cols+'×'+d.rows+'</span>';b.addEventListener('click',()=>{difficulty=i;newRound()});return b}));
    $('levels').replaceChildren(...adventures.map((a,i)=>{const n=i+1,b=document.createElement('button');b.type='button';b.disabled=n>profile.unlocked;b.className=n===level?'active':'';b.setAttribute('aria-label','Level '+n+(b.disabled?' locked':''));b.setAttribute('aria-pressed',String(n===level));const star=profile.stars[n]||0;b.innerHTML=n+'<small>'+(b.disabled?'🔒':star?'★'.repeat(star)+'☆'.repeat(3-star):'☆☆☆')+'</small>';b.addEventListener('click',()=>{level=n;newRound()});return b}));
  }
  function checkpoint(){const r=round;if(!r||r.done||r.matched===r.count||(!r.started&&r.phase!=='preview'&&!r.moves))return;
    store.saveSession('memory',{mode:r.mode,d:r.d,level:r.level,day:r.day,deck:r.deck,first:r.first,matchedIndices:r.cards.map((b,i)=>b.classList.contains('matched')?i:-1).filter(i=>i>=0),matched:r.matched,moves:r.moves,combo:r.combo,maxCombo:r.maxCombo,hints:r.hints,hearts:r.hearts,elapsed:seconds(r),active:r.started!==null,phase:r.phase},r.matched+'/'+r.count+' pairs · '+r.moves+' moves');}
  function newRound(snap){
    snap=snap&&Array.isArray(snap.deck)&&modes[snap.mode]?snap:null;
    if(snap){mode=snap.mode;difficulty=snap.d;level=snap.level}else store.clearSession('memory');
    stopPending();const a=adventures[level-1], d=mode==='daily'?2:mode==='adventure'?a.d:difficulty, rules=mode==='daily'?'classic':mode==='adventure'?a.mode:mode, config=difficulties[d];
    const day=snap?.day||dayKey(), random=mode==='daily'?rng('memory-v2-'+day):Math.random;
    const count=config.cols*config.rows/2, ids=shuffled(Array.from({length:art.length},(_,i)=>i),random).slice(0,count), deck=snap?snap.deck:shuffled(ids.concat(ids),random);
    round={mode,d,level,rules,config,day,count,deck,moveLimit:Math.ceil(count*(mode==='adventure'&&level===20?2:2.5)),first:null,matched:0,moves:0,combo:0,maxCombo:0,hints:0,hearts:config.hearts,lock:false,done:false,started:null,elapsed:0,phase:rules==='flash'?'ready':'play',cards:[]};
    const r=round;
    if(snap)Object.assign(r,{first:snap.first,matched:snap.matched,moves:snap.moves,combo:snap.combo,maxCombo:snap.maxCombo,hints:snap.hints,hearts:snap.hearts,elapsed:snap.elapsed,phase:snap.phase==='preview'?'play':snap.phase});
    $('gameTitle').textContent=mode==='adventure'?'Adventure · Level '+level:modes[mode][0];
    $('modeDescription').textContent=mode==='adventure'?modes[rules][0]+' · '+config.name+' · '+modes[rules][1]:modes[mode][1];
    $('result').hidden=true;$('nextBtn').hidden=true;$('flashOverlay').hidden=r.phase!=='ready';$('flashMessage').textContent='You have '+config.preview+' seconds to study the board.';$('flashStart').hidden=false;
    board.replaceChildren();board.style.setProperty('--cols',config.cols);board.style.setProperty('--board-width',config.cols===3?'365px':config.cols===4?'445px':config.cols===5?'485px':'515px');
    deck.forEach((id,i)=>{
      const b=document.createElement('button');b.className='card';b.type='button';b.setAttribute('aria-label','Hidden card '+(i+1));b.dataset.index=i;
      const inner=document.createElement('span');inner.className='card-inner';inner.innerHTML='<span class="face back"><span aria-hidden="true">✦</span></span><span class="face front"><img alt="" draggable="false"></span>';inner.querySelector('img').src=art[id].src;b.append(inner);b.addEventListener('click',()=>flip(i));board.append(b);r.cards.push(b);
    });
    if(snap){for(const i of snap.matchedIndices){reveal(i);r.cards[i].classList.add('matched');r.cards[i].disabled=true;r.cards[i].setAttribute('aria-label','Matched '+art[r.deck[i]].name)}if(r.first!==null)reveal(r.first);if(snap.active||snap.phase==='preview')startClock(snap.elapsed);}
    controls();profileUI();bestUI();stats();status(snap?'Saved game restored.':rules==='flash'?'Start the memorization preview.':'Choose any card to begin.');if(snap&&r.rules==='survival'&&r.hearts<=0)finish(false,'Out of hearts!');if(snap&&r.rules==='precision'&&r.moves>=r.moveLimit)finish(false,'Out of moves!');
  }
  function status(str){$('status').textContent=str}
  function seconds(r=round){return r.started===null?r.elapsed:Math.max(0,Math.floor((Date.now()-r.started)/1000))}
  function startClock(offset=0){const r=round;if(r.started!==null)return;r.started=Date.now()-offset*1000;clock=setInterval(()=>{if(r!==round||r.done)return;stats();if(r.rules==='time'&&seconds(r)>=r.config.time)finish(false,'Time is up!')},150)}
  function stats(){
    const r=round,elapsed=seconds(r);
    $('timeLabel').textContent=r.rules==='time'?'TIME LEFT':'TIME';$('time').textContent=format(r.rules==='time'?r.config.time-elapsed:elapsed);
    $('moves').textContent=r.moves;$('pairs').textContent=r.matched+'/'+r.count;
    $('extraLabel').textContent=r.rules==='survival'?'HEARTS':r.rules==='precision'?'MOVES LEFT':'COMBO';$('extra').textContent=r.rules==='survival'?'♥ '+r.hearts:r.rules==='precision'?Math.max(0,r.moveLimit-r.moves):r.combo+'×';
    $('progressFill').style.width=100*r.matched/r.count+'%';const p=$('progressFill').parentNode;p.setAttribute('aria-valuemax',String(r.count));p.setAttribute('aria-valuenow',String(r.matched));
    $('hintCost').textContent=r.mode==='daily'||r.rules==='precision'?'OFF':r.hints===0?'FREE':'8 COINS';
    $('hintBtn').disabled=r.done||r.lock||r.phase!=='play'||r.mode==='daily'||r.rules==='precision'||(r.hints>0&&profile.coins<8);checkpoint();
  }
  function reveal(i,open=true){const r=round,b=r.cards[i];if(!b||b.classList.contains('matched'))return;b.classList.toggle('open',open);b.setAttribute('aria-label',open?'Revealed '+art[r.deck[i]].name:'Hidden card '+(i+1))}
  function flip(i){
    const r=round,b=r.cards[i];if(r.done||r.lock||r.phase!=='play'||b.classList.contains('matched')||b.classList.contains('open'))return;
    if(r.rules==='time'&&seconds(r)>=r.config.time){finish(false,'Time is up!');return}
    startClock();reveal(i);beep(440);if(r.first===null){r.first=i;checkpoint();status('Find this animal’s twin!');return}
    const a=r.first;r.first=null;r.moves++;
    if(r.deck[a]===r.deck[i]){
      for(const j of [a,i]){r.cards[j].classList.add('matched');r.cards[j].disabled=true;r.cards[j].setAttribute('aria-label','Matched '+art[r.deck[j]].name)}
      r.matched++;r.combo++;r.maxCombo=Math.max(r.maxCombo,r.combo);
      beep(700,.12);status(r.combo>1?r.combo+'× combo! Keep it going.':'Nice match!');stats();
      if(r.matched===r.count){finish(true);return}if(r.rules==='precision'&&r.moves>=r.moveLimit){finish(false,'Out of moves!');return}if(r.rules==='switch')swapHidden(r);return;
    }
    r.combo=0;if(r.rules==='survival')r.hearts--;r.lock=true;stats();status(r.rules==='survival'?'Not a match. One heart lost.':'Not quite — remember their positions!');
    if(r.rules==='precision'&&r.moves>=r.moveLimit){later(()=>finish(false,'Out of moves!'),650);return}
    if(r.rules==='survival'&&r.hearts===0){later(()=>finish(false,'Out of hearts!'),650);return}
    later(()=>{reveal(a,false);reveal(i,false);r.lock=false;status('Try another pair.');stats()},720);
  }
  function swapHidden(r){
    const available=r.cards.map((b,i)=>b.classList.contains('matched')?-1:i).filter(i=>i>=0);
    if(available.length<4)return;
    const a=available[Math.floor(Math.random()*available.length)],others=available.filter(i=>i!==a&&r.deck[i]!==r.deck[a]);if(!others.length)return;const b=others[Math.floor(Math.random()*others.length)];
    [r.deck[a],r.deck[b]]=[r.deck[b],r.deck[a]];r.lock=true;
    for(const i of [a,b]){r.cards[i].querySelector('img').src=art[r.deck[i]].src;r.cards[i].classList.add('switch-mark');}
    status('Switch! Cards '+(a+1)+' and '+(b+1)+' traded places.');stats();
    later(()=>{for(const i of [a,b])r.cards[i].classList.remove('switch-mark');r.lock=false;stats();status('Find the next pair.')},1100);
  }
  function preview(){
    const r=round;if(r.phase!=='ready'||r.done)return;r.phase='preview';r.lock=true;$('flashOverlay').hidden=true;
    r.cards.forEach((_,i)=>reveal(i));let remaining=r.config.preview;status('Memorize! '+remaining+' seconds');
    const tick=()=>{remaining--;if(remaining<=0){r.cards.forEach((_,i)=>reveal(i,false));r.phase='play';r.lock=false;status('Go! Match the animals.');stats();startClock()}else{status('Memorize! '+remaining+' seconds');later(tick,1000)}};
    later(tick,1000);stats();
  }
  function hint(){
    const r=round;if(r.done||r.phase!=='play'||r.lock||r.mode==='daily'||r.rules==='precision')return;
    if(r.hints>0&&profile.coins<8){toast('You need 8 coins for another hint.');return}
    const available=r.cards.map((b,i)=>b.classList.contains('matched')?-1:i).filter(i=>i>=0);
    const first=r.first===null?available[0]:r.first,second=available.find(i=>i!==first&&r.deck[i]===r.deck[first]);if(second===undefined)return;
    if(r.hints>0){profile.coins-=8;persist()}r.hints++;profileUI();startClock();r.lock=true;stats();status('Hint revealed! Remember the matching pair.');
    reveal(first);reveal(second);r.cards[first].classList.add('hinted');r.cards[second].classList.add('hinted');
    later(()=>{for(const i of [first,second]){r.cards[i].classList.remove('hinted');if(i!==r.first)reveal(i,false)}r.lock=false;stats();status('Now match them yourself!')},1200);
  }
  function finish(won,reason=''){
    const r=round;if(r.done)return;store.clearSession('memory');r.elapsed=seconds(r);r.started=null;r.done=true;r.lock=true;clearInterval(clock);clock=null;for(const t of timers)clearTimeout(t);timers.clear();
    r.cards.forEach(b=>b.disabled=true);let stars=0,coins=0;
    if(won){
      stars=r.moves<=Math.ceil(r.count*1.6)&&r.hints===0?3:r.moves<=Math.ceil(r.count*2.4)&&r.hints<=1?2:1;
      const dailyNew=r.mode!=='daily'||!profile.daily[r.day];
      coins=dailyNew?r.count+stars*3+Math.max(0,r.maxCombo-1)+(r.mode==='daily'?10:0):0;
      profile.coins+=coins;profile.wins++;
      if(r.mode==='adventure'){profile.stars[r.level]=Math.max(profile.stars[r.level]||0,stars);if(r.level<adventures.length)profile.unlocked=Math.max(profile.unlocked,r.level+1)}
      if(r.mode==='daily'&&dailyNew)profile.daily[r.day]={seconds:r.elapsed,moves:r.moves,stars};
      const k=recordKey(r),b=profile.best[k];
      if(!b||r.elapsed<b.seconds||(r.elapsed===b.seconds&&r.moves<b.moves))profile.best[k]={seconds:r.elapsed,moves:r.moves};
      persist();profileUI();bestUI();controls();celebrate();beep(880,.2);
    }
    r.outcome={won,stars,coins};stats();$('resultStars').textContent=won?'★'.repeat(stars)+'☆'.repeat(3-stars):'♡';
    $('resultTitle').textContent=won?'Beautiful match!':reason;
    $('resultText').textContent=won?format(r.elapsed)+' · '+r.moves+' moves · +'+coins+' coins · Best combo '+r.maxCombo+'×'+(r.mode==='daily'&&coins===0?' · Daily reward already collected':''):'You found '+r.matched+' of '+r.count+' pairs. Give it another try!';
    $('nextBtn').hidden=!(won&&r.mode==='adventure'&&r.level<adventures.length);$('shareBtn').hidden=!won;$('result').hidden=false;
    status(won?'All friends found!':reason);
  }
  function celebrate(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(let i=0;i<32;i++){const c=document.createElement('span');c.className='confetti';c.style.left=Math.random()*100+'vw';c.style.background=['#b29ae6','#ffd283','#87d4b6','#f3a5bd','#8ebbe8'][i%5];c.style.animationDelay=Math.random()*.35+'s';document.body.append(c);later(()=>c.remove(),2300)}
  }
  async function share(){
    const r=round;if(!r.outcome?.won)return;
    const label=r.mode==='adventure'?'Adventure level '+r.level:r.mode==='daily'?'Daily '+r.day:modes[r.mode][0]+' '+r.config.name;
    const text='Animal Memory Match • '+label+'\n'+'★'.repeat(r.outcome.stars)+'☆'.repeat(3-r.outcome.stars)+' | '+format(r.elapsed)+' | '+r.moves+' moves | '+r.maxCombo+'× combo';
    window.ArcadeShare.show('Animal Memory Match',text);return;

  }
  function selectMode(m){mode=m;if(m==='adventure')level=profile.unlocked;newRound()}
  document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>selectMode(b.dataset.mode)));
  $('restartBtn').addEventListener('click',newRound);$('againBtn').addEventListener('click',newRound);
  $('nextBtn').addEventListener('click',()=>{level=Math.min(adventures.length,level+1);newRound()});
  $('hintBtn').addEventListener('click',hint);$('flashStart').addEventListener('click',preview);$('shareBtn').addEventListener('click',share);
  $('dailyBtn').addEventListener('click',()=>selectMode('daily'));$('soundBtn').addEventListener('click',()=>{profile.sound=!profile.sound;persist();profileUI();beep()});
  [0,2,3].forEach(i=>{const img=document.createElement('img');img.src=art[i].src;img.alt='';$('heroArt').append(img)});
  window.addEventListener?.('pagehide',checkpoint);newRound(store.loadSession('memory')?.state);
})();
