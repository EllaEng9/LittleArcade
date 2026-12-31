/* Original, deterministic engines for V19. No imported assets or runtime dependencies. */
(function(g){
'use strict';const E=typeof module!=='undefined'?require('./education-engine'):g.EducationEngine;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pick=(s,a)=>a[Math.floor(E.random(s)*a.length)];
function free(tiles,t){return !t.gone&&!tiles.some(x=>!x.gone&&x.z>t.z&&x.x===t.x&&x.y===t.y)&&(!tiles.some(x=>!x.gone&&x.z===t.z&&x.y===t.y&&x.x===t.x-1)||!tiles.some(x=>!x.gone&&x.z===t.z&&x.y===t.y&&x.x===t.x+1))}
function mahjongCreate(seed,level){const rng={rng:E.hash(seed)},cols=[0,6,8,10][level],rows=[0,6,6,8][level];for(let attempt=0;attempt<80;attempt++){let tiles=[];const add=(x,y,z)=>tiles.push({id:tiles.length,x,y,z,kind:-1,gone:false});for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)add(x,y,0);if(level>1)for(let y=2;y<rows-2;y++)for(let x=2;x<cols-2;x++)add(x,y,1);if(level===3)for(let y=3;y<5;y++)for(let x=4;x<6;x++)add(x,y,2);
 const path=[];while(path.length<tiles.length/2){let fs=tiles.filter(t=>free(tiles,t));if(fs.length<2)break;let a=pick(rng,fs),b=pick(rng,fs.filter(t=>t!==a)),kind=path.length%18;a.kind=b.kind=kind;a.gone=b.gone=true;path.push([a.id,b.id])}
 if(path.length===tiles.length/2){tiles.forEach(t=>t.gone=false);return {tiles,path,cols,rows,level,selected:null,moves:[],hints:0,hint:[],matched:0,event:null,rng:rng.rng}}}throw Error('Mahjong layout failed')}
function mahjongPairs(s){const f=s.tiles.filter(t=>free(s.tiles,t));let pairs=[];for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(f[i].kind===f[j].kind)pairs.push([f[i].id,f[j].id]);return pairs}
function mahjongMatch(s,a,b){const x=s.tiles[a],y=s.tiles[b];if(!x||!y||a===b||x.kind!==y.kind||!free(s.tiles,x)||!free(s.tiles,y))return false;x.gone=y.gone=true;s.moves.push([a,b]);s.matched+=2;s.selected=null;s.hint=[];if(s.matched===s.tiles.length)s.event='won';return true}
function mahjongUndo(s){let last=s.moves.pop();if(!last)return false;last.forEach(i=>s.tiles[i].gone=false);s.matched-=2;s.hint=[];s.selected=null;s.event=null;return true}
function mahjongHint(s){let pairs=mahjongPairs(s),preferred=s.path.find(p=>pairs.some(q=>q.includes(p[0])&&q.includes(p[1])));return preferred||pairs[0]||null}
const FW=360,FH=480,fradii=[15,20,26,32,39,47,55,64,74],fruitNames=['Cherry','Lime','Plum','Peach','Orange','Pear','Apple','Melon','Sunfruit'],fruitColors=['#e95e76','#9bc96c','#a984d0','#f2a38f','#f2ad51','#b6c968','#dd7778','#62b994','#f8ca56'];
function fruitCreate(seed,level){let s={rng:E.hash(seed),level,fruits:[],next:0,after:0,x:FW/2,time:0,cooldown:0,score:0,merges:0,maxKind:0,danger:0,goal:[0,280,650,1200][level],event:null,uid:0};s.next=E.integer(s,0,3);s.after=E.integer(s,0,3);return s}
function fruitDrop(s,x){if(s.event||s.cooldown>0)return false;let r=fradii[s.next];x=clamp(x,r+2,FW-r-2);if(s.fruits.some(f=>Math.hypot(f.x-x,f.y-55)<f.r+r+1))return false;s.fruits.push({id:++s.uid,k:s.next,r,x,y:55,vx:0,vy:0});s.next=s.after;s.after=E.integer(s,0,3);s.cooldown=.32;return true}
function fruitStep(s,dt=1/60){if(s.event)return 0;s.time+=dt;s.cooldown=Math.max(0,s.cooldown-dt);let gained=0;
 for(let f of s.fruits){f.vy+=780*dt;f.vx*=.993;f.x+=f.vx*dt;f.y+=f.vy*dt}
 for(let i=0;i<5;i++){for(let a=0;a<s.fruits.length;a++)for(let b=a+1;b<s.fruits.length;b++){let p=s.fruits[a],q=s.fruits[b],dx=q.x-p.x,dy=q.y-p.y,dist=Math.hypot(dx,dy),min=p.r+q.r;if(dist>min)continue;
 if(p.k===q.k&&p.k<fradii.length-1){let k=p.k+1,r=fradii[k],f={id:++s.uid,k,r,x:clamp((p.x+q.x)/2,r,FW-r),y:Math.min(FH-r,(p.y+q.y)/2),vx:(p.vx+q.vx)*.35,vy:(p.vy+q.vy)*.25};s.fruits.splice(b,1);s.fruits.splice(a,1,f);s.score+=10*k*k;s.merges++;s.maxKind=Math.max(s.maxKind,k);gained++;a=-1;break}
 let nx=dist>.00001?dx/dist:1,ny=dist>.00001?dy/dist:0,over=min-dist+.08;const m1=p.r*p.r,m2=q.r*q.r,share=m2/(m1+m2);p.x-=nx*over*share;q.x+=nx*over*(1-share);p.y-=ny*over*share;q.y+=ny*over*(1-share);let v=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(v<0){let imp=-v*.95;p.vx-=imp*share*nx;p.vy-=imp*share*ny;q.vx+=imp*(1-share)*nx;q.vy+=imp*(1-share)*ny}}
 for(let f of s.fruits){if(f.x<f.r){f.x=f.r;f.vx=Math.abs(f.vx)*.25}if(f.x>FW-f.r){f.x=FW-f.r;f.vx=-Math.abs(f.vx)*.25}if(f.y>FH-f.r){f.y=FH-f.r;f.vy=Math.min(0,-f.vy*.12);f.vx*=.86}}}
 const top=s.fruits.some(f=>f.y-f.r<80&&Math.abs(f.vy)<45);s.danger=top?s.danger+dt:Math.max(0,s.danger-dt*2);if(s.danger>=2.4)s.event='lost';return gained
}
const TW=12,TH=8,TILE=44,towers={dart:{cost:65,range:2.7,damage:16,rate:.54,color:'#368f8b',name:'Dart'},cannon:{cost:95,range:2.35,damage:39,rate:1.05,color:'#d18b4a',name:'Cannon'},frost:{cost:85,range:2.65,damage:10,rate:.66,color:'#7c85c9',name:'Frost'}};
function route(points){const p=[points[0]];for(let i=1;i<points.length;i++){let [x,y]=p.at(-1),[ex,ey]=points[i];while(x!==ex||y!==ey){x+=Math.sign(ex-x);y+=Math.sign(ey-y);p.push([x,y])}}return p}
const paths=[route([[0,2],[4,2],[4,5],[8,5],[8,3],[11,3]]),route([[0,5],[3,5],[3,1],[7,1],[7,6],[11,6]]),route([[0,1],[5,1],[5,4],[2,4],[2,6],[9,6],[9,2],[11,2]])];
function towerCreate(seed,level){const s={rng:E.hash(seed),level,path:paths[String(seed).includes("-daily-")?E.hash(seed)%paths.length:(level-1)%paths.length].map(p=>p.slice()),wave:0,maxWaves:[0,6,8,10][level],gold:[0,235,245,255][level],lives:15,score:0,kills:0,towers:[],enemies:[],shots:[],active:false,left:0,cool:0,time:0,event:null};return s}
function placeTower(s,x,y,type){let t=towers[type];if(!t||!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=TW||y<0||y>=TH||s.event||s.gold<t.cost||s.towers.some(t=>t.x===x&&t.y===y)||s.path.some(p=>p[0]===x&&p[1]===y))return false;s.gold-=t.cost;s.towers.push({x,y,type,level:1,cool:0,spent:t.cost});return true}
function upgradeTower(s,i){let t=s.towers[i];if(!t||t.level>=3||s.gold<60||s.event)return false;s.gold-=60;t.spent+=60;t.level++;return true}
function sellTower(s,i){let t=s.towers[i];if(!t||s.event)return false;s.gold+=Math.floor(t.spent*.65);s.towers.splice(i,1);return true}
function startWave(s){if(s.active||s.event||s.wave>=s.maxWaves)return false;s.wave++;s.left=6+s.wave*2;s.cool=.2;s.active=true;return true}
function enemyXY(s,e){const n=Math.min(s.path.length-2,Math.floor(e.progress)),a=s.path[n],b=s.path[n+1],f=e.progress-n;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
function towerStep(s,dt=1/60){if(!s.active||s.event)return 0;s.time+=dt;s.cool-=dt;let events=0;
 if(s.left>0&&s.cool<=0){let boss=s.left===1&&s.wave%3===0,fast=(s.left%5===0||E.random(s)<.12)&&!boss,hp=(24+s.wave*9+s.level*5)*(boss?3.3:fast?.7:1)*[1,1,1.15,1.65][s.level];s.enemies.push({id:s.wave*100+s.left,progress:0,hp,max:hp,boss,speed:(boss?.58:fast?1.7:1.02)*(s.level===3?1.12:1),slow:0});s.left--;s.cool=.65}
 for(let e of s.enemies){e.slow=Math.max(0,e.slow-dt);e.progress+=e.speed*(e.slow>0?.58:1)*dt}
 for(let t of s.towers){t.cool=Math.max(0,t.cool-dt);if(t.cool>0)continue;let spec=towers[t.type],target=s.enemies.filter(e=>{let [x,y]=enemyXY(s,e);return e.hp>0&&Math.hypot(t.x-x,t.y-y)<=spec.range+t.level*.12}).sort((a,b)=>b.progress-a.progress)[0];if(!target)continue;target.hp-=spec.damage*(1+(t.level-1)*.62);if(t.type==='frost')target.slow=1.5;if(t.type==='cannon'){let [x,y]=enemyXY(s,target);for(let e of s.enemies){if(e===target||e.hp<=0)continue;let [a,b]=enemyXY(s,e);if(Math.hypot(a-x,b-y)<.85)e.hp-=spec.damage*.3*t.level}}t.cool=spec.rate/(1+(t.level-1)*.12);let [x,y]=enemyXY(s,target);s.shots.push({x:t.x,y:t.y,ex:x,ey:y,color:spec.color,ttl:.14})}
 for(let e of s.enemies){if(e.hp<=0){s.kills++;s.score+=e.boss?60:10;s.gold+=e.boss?35:s.level===3?10:12;events++}else if(e.progress>=s.path.length-1){e.escaped=true;s.lives-=e.boss?3:1}}
 s.enemies=s.enemies.filter(e=>e.hp>0&&!e.escaped);s.shots=s.shots.filter(x=>(x.ttl-=dt)>0);if(s.lives<=0){s.lives=0;s.event='lost'}else if(!s.left&&!s.enemies.length){s.active=false;s.gold+=30+s.wave*4;if(s.wave===s.maxWaves)s.event='won'}return events
}
const api={free,mahjongCreate,mahjongPairs,mahjongMatch,mahjongUndo,mahjongHint,fruitCreate,fruitDrop,fruitStep,fruitNames,fruitColors,fradii,FW,FH,TW,TH,TILE,towers,paths,towerCreate,placeTower,upgradeTower,sellTower,startWave,towerStep,enemyXY};
if(typeof module!=='undefined')module.exports=api;else g.ArcadeV19Engine=api
})(typeof window==='undefined'?globalThis:window)
