/* Pure fixed-step engines for Little Arcade's original action games. */
(function(g){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function hash(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0||1}
function rnd(s){let x=s.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296}
function rand(s,a,b){return a+rnd(s)*(b-a)}
const day=()=>new Date().toISOString().slice(0,10);
const STEP=1/60,HW=720,HH=360,GROUND=280,PX=118,SW=640,SH=460;
const hit=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
function runnerCreate(mode,level,seed){
 let speed=220+Math.min(150,(level-1)*3.1);
 let s={kind:'hop',rng:hash(seed),mode,level,t:0,distance:0,speed,baseSpeed:speed,y:GROUND,vy:0,shield:0,score:0,coins:0,passed:0,combo:0,bestCombo:0,objects:[],nextX:520,generated:0,finish:0,event:null,flash:0};
 runnerFill(s);return s
}
function runnerFill(s){
 const total=12+Math.floor(s.level/3),endless=s.mode==='endless';
 while(s.nextX<s.distance+HW+350&&(endless||s.generated<total)){
  let level=endless?Math.min(50,1+Math.floor(s.generated/6)):s.level;
  let h=rand(s,24,Math.min(64,30+level*.75)),w=rand(s,25,Math.min(57,34+level*.48));
  const special=(s.generated+1)%5===0&&level>=5;
  if(special){w=Math.min(64,40+level*.4);h=Math.min(56,34+level*.35)}
  const x=s.nextX;
  s.objects.push({kind:special?'gate':'hazard',x,w,h,passed:false,hit:false});
  // Collectible positioned above each obstacle on the natural arc.
  s.objects.push({kind:'gem',x:x+w/2,y:GROUND-h-27,r:11});
  if((s.generated+1)%9===0)s.objects.push({kind:'shield',x:x+w+100,y:GROUND-21,r:13});
  s.generated++;
  s.nextX+=w+rand(s,s.speed*1.06,s.speed*1.42)+20;
 }
 if(!endless&&s.generated===total&&!s.finish)s.finish=s.nextX-75;
}
function runnerStep(s,input,dt=STEP){
 if(s.event)return;let prev=s.distance;let events=[];
 s.t+=dt;s.flash=Math.max(0,s.flash-dt);
 if(s.mode==='endless')s.speed=Math.min(400,s.baseSpeed+s.t*2.2);
 if(input.jump&&s.y>=GROUND-.05){s.vy=-555;s.y=GROUND-.1;events.push('jump')}
 s.vy+=1380*dt;s.y=Math.min(GROUND,s.y+s.vy*dt);if(s.y>=GROUND)s.vy=0;
 s.distance+=s.speed*dt;runnerFill(s);
 let x=s.distance+PX,player={x,y:s.y-17};
 for(const o of s.objects){
  if(o.kind==='hazard'||o.kind==='gate'){
   if(!o.hit&&x+12>o.x&&x-12<o.x+o.w&&s.y>GROUND-o.h+3){
    o.hit=true;if(s.shield){s.shield=0;s.flash=.4;s.combo=0;events.push('hit')}else{s.event='lost';events.push('hit');break}
   }
   if(!o.passed&&x-12>o.x+o.w){o.passed=true;s.passed++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);s.score+=10+Math.min(10,s.combo);events.push('pass')}
  }else if(!o.hit&&hit(player,o,20)){o.hit=true;if(o.kind==='gem'){s.coins++;s.score+=25;events.push('gem')}else{s.shield=1;events.push('power')}}
 }
 s.objects=s.objects.filter(o=>o.x+(o.w||0)>s.distance-60);
 if(!s.event&&s.finish&&x>=s.finish){s.event='won';events.push('win')}
 return events;
}
function shooterCreate(mode,level,seed){
 return {kind:'galaxy',mode,level,rng:hash(seed),t:0,x:SW/2,y:SH-53,lives:3,shield:0,spread:0,invul:0,score:0,kills:0,escaped:0,combo:0,bestCombo:0,pickups:0,spawned:0,next:.7,fire:0,enemies:[],bullets:[],shots:[],drops:[],bossSpawned:false,bossKilled:false,event:null,flash:0};
}
function spawn(s,boss=false){
 const l=s.mode==='endless'?Math.min(50,1+Math.floor(s.spawned/7)):s.level;
 let type=boss?'boss':(l>=7&&rnd(s)<.25?'armor':l>=3&&rnd(s)<.4?'zig':'drone');
 let r=type==='boss'?40:type==='armor'?20:15;
 let hp=type==='boss'?18+Math.floor(l*.68):type==='armor'?3:2;
 let e={type,x:boss?SW/2:rand(s,55,SW-55),y:boss?-42:-26,r,hp,maxHp:hp,phase:rand(s,0,6.28),age:0,fire:rand(s,1.1,2.8),vx:rand(s,-30,30),vy:55+l*.85};
 s.enemies.push(e)
}
function shooterTotal(s){return 9+Math.floor(s.level*.39)}
function shooterBoss(s){return s.mode==='daily'||s.mode==='campaign'&&s.level%5===0}
function loseLife(s,events){
 if(s.invul>0)return;if(s.shield){s.shield=0;events.push('power')}else{s.lives--;s.combo=0;s.flash=.35;events.push('hit')}
 s.invul=2.15;if(s.lives<=0)s.event='lost';
}
function shooterStep(s,input,dt=STEP){
 if(s.event)return;let events=[];
 s.t+=dt;s.flash=Math.max(0,s.flash-dt);s.spread=Math.max(0,s.spread-dt);s.invul=Math.max(0,s.invul-dt);
 let dx=(input.right?1:0)-(input.left?1:0),dy=(input.down?1:0)-(input.up?1:0);
 if(input.target){let tx=input.target.x-s.x,ty=input.target.y-s.y,d=Math.hypot(tx,ty);if(d>2){let k=Math.min(1,390*dt/d);s.x+=tx*k;s.y+=ty*k}}
 else{let norm=Math.hypot(dx,dy)||1;s.x+=dx/norm*320*dt;s.y+=dy/norm*320*dt}
 s.x=clamp(s.x,20,SW-20);s.y=clamp(s.y,SH*.53,SH-22);
 s.fire-=dt;if(s.fire<=0){s.fire+=s.spread>0?.17:.23;s.bullets.push({x:s.x,y:s.y-17,vx:0,vy:-500});if(s.spread>0)for(let d of [-1,1])s.bullets.push({x:s.x,y:s.y-12,vx:d*125,vy:-485})}
 let endless=s.mode==='endless',total=shooterTotal(s);let l=endless?Math.min(50,1+Math.floor(s.spawned/7)):s.level;
 s.next-=dt;if(s.next<=0&&(endless||s.spawned<total)){
  spawn(s);s.spawned++;s.next=Math.max(.68,1.65-l*.017);
 }
 if(!endless&&s.spawned===total&&!s.enemies.length&&!s.bossSpawned&&shooterBoss(s)){spawn(s,true);s.bossSpawned=true;events.push('boss')}
 for(let e of s.enemies){
  e.age+=dt;
  if(e.type==='boss'){e.y=Math.min(86,e.y+65*dt);e.x=SW/2+Math.sin(e.age*.82)*Math.min(162,55+l*2)}
  else{e.y+=e.vy*dt;e.x=clamp(e.x+(e.type==='zig'?Math.sin(e.age*3+e.phase)*83:e.vx)*dt,e.r,SW-e.r)}
  e.fire-=dt;
  if(e.fire<=0&&e.y>0&&e.y<SH-130){
   e.fire=e.type==='boss'?1.45:Math.max(2.0,4.1-l*.028);
   let vx=s.x-e.x,vy=s.y-e.y,d=Math.hypot(vx,vy)||1,vel=e.type==='boss'?135:91+l*.64;
   if(e.type==='boss'){for(let off of [-.36,0,.36]){const ang=Math.atan2(vy,vx)+off;s.shots.push({x:e.x,y:e.y+e.r/2,vx:Math.cos(ang)*vel,vy:Math.sin(ang)*vel})}}
   else s.shots.push({x:e.x,y:e.y,vx:vx/d*vel,vy:vy/d*vel});
  }
 }
 for(let b of s.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;for(let e of s.enemies){if(!b.hit&&e.hp>0&&hit(b,e,e.r+4)){b.hit=true;e.hp--;if(e.hp<=0){s.kills++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);s.score+=(e.type==='boss'?500:80)+Math.min(150,10*s.combo);events.push(e.type==='boss'?'bossKill':'kill');if(e.type==='boss')s.bossKilled=true;if(s.kills%4===0)s.drops.push({x:e.x,y:e.y,type:['shield','spread','repair'][Math.floor(s.kills/4)%3]})}}}}
 for(let e of s.enemies)if(e.hp>0&&e.type!=='boss'){if(hit(e,s,e.r+10)){e.hp=0;loseLife(s,events)}else if(e.y>SH+30){e.hp=0;s.escaped++;s.combo=0}}
 for(let b of s.shots){b.x+=b.vx*dt;b.y+=b.vy*dt;if(!b.hit&&hit(b,s,12)){b.hit=true;loseLife(s,events)}}
 for(let d of s.drops){d.y+=95*dt;if(hit(d,s,32)){d.hit=true;s.pickups++;if(d.type==='shield')s.shield=1;if(d.type==='spread')s.spread=9;if(d.type==='repair')s.lives=Math.min(3,s.lives+1);events.push('power')}}
 s.enemies=s.enemies.filter(e=>e.hp>0);s.bullets=s.bullets.filter(b=>!b.hit&&b.y>-30&&b.x>-30&&b.x<SW+30);s.shots=s.shots.filter(b=>!b.hit&&b.y<SH+30&&b.y>-30&&b.x>-30&&b.x<SW+30);s.drops=s.drops.filter(d=>!d.hit&&d.y<SH+30);
 if(!s.event&&!endless&&s.spawned===total&&!s.enemies.length&&(!shooterBoss(s)||s.bossKilled)){s.event='won';events.push('win')}
 if(!s.event&&s.t>160&&!endless){s.event='lost';events.push('hit')}
 return events;
}
const api={clamp,hash,rnd,day,STEP,HW,HH,GROUND,PX,SW,SH,runnerCreate,runnerStep,runnerFill,shooterCreate,shooterStep,shooterTotal,shooterBoss};
if(typeof module!=='undefined')module.exports=api;else g.RealEngine=api;
})(typeof window!=='undefined'?window:globalThis)
