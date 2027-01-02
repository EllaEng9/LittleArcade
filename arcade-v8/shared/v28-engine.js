/* Original game simulations. Fixed logical coordinates; no third-party runtime. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.V28=api})(typeof window!=='undefined'?window:globalThis,()=>{
'use strict';
const W=800,H=450,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
function random(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const games={
 'island-dash':{name:'Island Dash',levels:12,action:'Jump',desc:'Dodge obstacles, jump fallen logs and collect shells on an island trail.',controls:'Left/right or A/D to change lanes. Space or Up to jump. Touch buttons work too.',stat:'Shells'},
 'stunt-truck':{name:'Stunt Truck Challenge',levels:12,action:'Accelerate',desc:'Balance your truck over hills, jump ridges and reach the finish.',controls:'Right/D to accelerate; Left/A to brake. Up/W and Down/S tilt in the air. Use touch buttons.',stat:'Distance'},
 'fox-adventure':{name:'Fox Adventure',levels:12,action:'Jump',desc:'Explore scenic woodland trails, collect crystals and find the exit key.',controls:'Left/right or A/D to move. Space, Up or W to jump. Touch buttons work too.',stat:'Crystals'},
 'basketball-challenge':{name:'Basketball Challenge',levels:12,action:'Shoot',desc:'Find the perfect arc, make consecutive baskets and beat the clock.',controls:'Adjust angle and power with sliders or arrow keys. Space or Shoot releases the ball.',stat:'Baskets'}
};
function create(id,level=1,mode='campaign',day=''){
 level=clamp(level|0,1,12);const r=random(id+'-'+level+'-'+(mode==='daily'?day:'base'));
 let s={id,level,mode,day,elapsed:0,score:0,over:false,won:false,stat:0};
 if(id==='island-dash'){
  let objects=[];const goal=mode==='endless'?1e9:620+level*95;
  for(let z=115;z<goal+100&&objects.length<1000;z+=39+level*1.4){let lane=Math.floor(r()*3);objects.push({z,lane,type:r()<.55?'log':'rock'});for(let i=0;i<3;i++)objects.push({z:z+8+i*8,lane:(lane+1)%3,type:'coin'});}
  Object.assign(s,{distance:0,lane:1,visualLane:1,jump:0,lives:3,inv:0,objects,goal,skin:0});
 }else if(id==='stunt-truck'){
  const goal=1850+level*135,terrain=[];for(let x=0;x<=goal+700;x+=55){const wave=x<220?0:Math.sin((x-220)/(80-level*2))*(20+level*2)+Math.sin((x-220)/35)*(7+level*.7);terrain.push({x,y:340-wave});}
  Object.assign(s,{x:90,y:304,v:0,vy:0,angle:0,ground:true,terrain,goal,health:3,inv:0,checkpoint:90,limit:65+level*4});
  s.y=height(s,s.x)-27;
 }else if(id==='fox-adventure'){
  const platforms=[{x:0,y:382,w:250}],gems=[],spikes=[];let x=250;
  const n=8+level;for(let i=0;i<n;i++){x+=38+Math.floor(r()*37);const y=382-(i%3===1?45:i%3===2?23:0)-Math.floor(r()*13);const w=132+Math.floor(r()*70);platforms.push({x,y,w});gems.push({x:x+w/2,y:y-34});if(i%3===2&&i<n-1)spikes.push({x:x+w-35,y:y-10,w:19});x+=w;}
  platforms.push({x:x+52,y:382,w:220});const key={x:platforms[n-1].x+45,y:platforms[n-1].y-35};
  Object.assign(s,{x:65,y:350,vx:0,vy:0,ground:false,platforms,gems,spikes,key,hasKey:false,goal:x+52+156,lives:3,inv:0,checkpoint:0});
 }else{
  Object.assign(s,{angle:54,power:68,ball:null,hoop:610,hoopY:190,lastHoop:610,streak:0,shots:0,limit:mode==='endless'?90:65+level*2,target:mode==='endless'?1e9:3+Math.floor((level-1)/2),feedback:'Aim for the rim'});
 }
 return s
}
function height(s,x){const i=clamp(Math.floor(x/55),0,s.terrain.length-2),a=s.terrain[i],b=s.terrain[i+1];return mix(a.y,b.y,clamp((x-a.x)/55,0,1))}
function end(s,won){s.over=true;s.won=won}
function press(s,key){if(s.over)return;if(s.id==='island-dash'){if(key==='left')s.lane=Math.max(0,s.lane-1);if(key==='right')s.lane=Math.min(2,s.lane+1);if(key==='action'&&s.jump<=0)s.jump=.88}
 else if(s.id==='fox-adventure'&&key==='action'&&s.ground){s.vy=-425;s.ground=false}
 else if(s.id==='basketball-challenge'&&key==='action'&&!s.ball){let a=s.angle*Math.PI/180,v=s.power*8.7;s.ball={x:108,y:365,vx:Math.cos(a)*v,vy:-Math.sin(a)*v,age:0,scored:false};s.shots++;s.feedback='In flight';}}
function step(s,dt,k={}){
 if(s.over)return;s.elapsed+=dt;
 if(s.id==='island-dash'){
  const old=s.distance,speed=82+5*s.level+Math.min(46,s.elapsed*.35);s.distance+=speed*dt;s.score+=Math.floor(s.distance/5)-Math.floor(old/5);s.visualLane=mix(s.visualLane,s.lane,Math.min(1,dt*15));s.jump=Math.max(0,s.jump-dt);s.inv=Math.max(0,s.inv-dt);
  if(s.mode==='endless'&&s.objects.at(-1)?.z<s.distance+600){let r=random(Math.floor(s.distance)+'end');let z=s.objects.at(-1).z+48;for(let i=0;i<15;i++,z+=52){let lane=Math.floor(r()*3);s.objects.push({z,lane,type:r()<.6?'log':'rock'},{z:z+10,lane:(lane+1)%3,type:'coin'})}}
  for(const o of s.objects){if(o.done||o.z<old||o.z>s.distance)continue;o.done=true;if(o.lane!==s.lane)continue;if(o.type==='coin'){s.stat++;s.score+=25}else if(!s.inv&&(o.type==='rock'||s.jump<.12||s.jump>.78)){s.lives--;s.inv=1.4}}
  s.objects=s.objects.filter(o=>o.z>s.distance-30);s.score=Math.max(s.score,0);if(s.lives<=0)end(s,false);else if(s.distance>=s.goal)end(s,true);
 }else if(s.id==='stunt-truck'){
  s.inv=Math.max(0,s.inv-dt);const prev=s.x,oldGround=s.ground;let slope=Math.atan2(height(s,s.x+22)-height(s,s.x-22),44);
  s.v=clamp(s.v+(k.right?155:k.left?-240:-40)*dt-(s.ground?Math.sin(slope)*65*dt:0),0,285);s.x+=s.v*dt;const floor=height(s,s.x)-27,prior=height(s,prev)-27;
  if(oldGround&&s.v>155&&floor-prior>1.0&&slope>.22){s.ground=false;s.vy=-55-Math.min(65,s.v*.15)}
  if(s.ground){s.y=floor;s.angle=mix(s.angle,slope,Math.min(1,dt*9));s.vy=0}else{
   s.vy+=420*dt;s.y+=s.vy*dt;s.angle+=(k.up?-2.7:k.down?2.7:0)*dt;
   if(s.y>=floor&&s.vy>=0){s.ground=true;s.y=floor;if(Math.abs(s.angle-slope)>.46&&!s.inv){s.health--;s.inv=2;s.x=s.checkpoint;s.v=0;s.y=height(s,s.x)-27;s.angle=0}else s.angle=slope}
  }
  if(s.ground&&s.x>s.checkpoint+370){s.checkpoint=s.x}
  s.stat=Math.floor(s.x/10);s.score=Math.max(s.score,s.stat);if(s.health<=0||s.elapsed>=s.limit)end(s,false);else if(s.x>=s.goal)end(s,true);
 }else if(s.id==='fox-adventure'){
  s.inv=Math.max(0,s.inv-dt);let dir=(k.right?1:0)-(k.left?1:0);s.vx=mix(s.vx,dir*220,Math.min(1,dt*16));s.x=clamp(s.x+s.vx*dt,16,s.goal+50);const old=s.y;s.vy+=920*dt;s.y+=s.vy*dt;s.ground=false;
  for(let i=0;i<s.platforms.length;i++){let p=s.platforms[i];if(s.x+12>p.x&&s.x-12<p.x+p.w&&old+15<=p.y+1&&s.y+15>=p.y&&s.vy>=0){s.y=p.y-15;s.vy=0;s.ground=true;if(i>s.checkpoint&&i%3===0)s.checkpoint=i;break}}
  function hurt(){if(s.inv)return;s.lives--;s.inv=1.3;const p=s.platforms[s.checkpoint];s.x=p.x+25;s.y=p.y-24;s.vy=0;s.vx=0}
  if(s.y>H+55){s.inv=0;hurt()}
  for(const p of s.spikes)if(Math.abs(s.y+12-p.y)<16&&s.x>p.x-12&&s.x<p.x+p.w+12)hurt();
  for(const g of s.gems)if(!g.done&&Math.hypot(s.x-g.x,s.y-g.y)<34){g.done=true;s.stat++;s.score+=50}
  if(!s.hasKey&&Math.hypot(s.x-s.key.x,s.y-s.key.y)<35){s.hasKey=true;s.score+=150}
  if(s.lives<=0)end(s,false);else if(s.x>s.goal-25&&s.hasKey){s.score+=300;end(s,true)}
 }else{
  s.lastHoop=s.hoop;s.hoop=610+(s.level>2?Math.sin(s.elapsed*(.62+s.level*.035))*Math.min(110,20+s.level*7):0);s.hoopY=190+(s.level>6?Math.sin(s.elapsed*.8)*20:0);
  if(s.ball){let b=s.ball,oldY=b.y;b.age+=dt;b.vy+=490*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(!b.scored&&b.vy>0&&oldY<s.hoopY&&b.y>=s.hoopY&&Math.abs(b.x-s.hoop)<34){b.scored=true;s.stat++;s.streak++;s.score+=100+s.streak*20;s.feedback='Nice shot! ×'+s.streak}
   if(b.x>W+40||b.y>H+30||b.age>5){if(!b.scored){s.streak=0;s.feedback='Try adjusting your aim'}s.ball=null}
  }
  if(s.stat>=s.target)end(s,true);else if(s.elapsed>=s.limit)end(s,s.mode==='endless'&&s.stat>0);
 }
}
return {W,H,games,create,step,press,height,clamp}
});
