/* Original fixed-step 3D arcade simulation and software perspective renderer. */
(function(g){
'use strict';
const E=g.RealEngine,STEP=E.STEP,LANE=3.1,WIDTH=9.3,MAX=12;
const laneX=i=>(i-1)*LANE;
const presets=[
 {name:'Cloud coast',sky:'#7dbfdb',horizon:'#d6eddf',ground:'#68a79a',road:'#3f6682',edge:'#9cf5e4',accent:'#ffe7a3',mountain:'#83a8b8'},
 {name:'Amber canyon',sky:'#a16d92',horizon:'#ffce99',ground:'#a96c59',road:'#4a415e',edge:'#ffc36b',accent:'#fff2b8',mountain:'#bb827b'},
 {name:'Midnight circuit',sky:'#15234c',horizon:'#55558a',ground:'#242b58',road:'#2b3557',edge:'#59e7f3',accent:'#f4a2ff',mountain:'#424578'}
];
function create(kind,mode,level,seed){
 const road=kind==='racing3d',speed=road?24+level*.7:17+level*.63;
 const s={kind,mode,level,rng:E.hash(seed),t:0,distance:0,goal:Math.round(420+level*43),baseSpeed:speed,speed,lane:1,x:0,jumpY:0,vy:0,roll:0,lives:3,shield:0,flash:0,coins:0,passed:0,score:0,boost:100,boostTime:0,rows:[],nextZ:55,generated:0,event:null,theme:Math.floor((level-1)/4),deadline:Math.ceil((420+level*43)/speed+7)};
 fill(s);return s;
}
function fill(s){
 while(s.nextZ<s.distance+155&&(s.mode==='endless'||s.nextZ<s.goal-12)){
  const safe=Math.floor(E.rnd(s)*3),blocked=[0,1,2].filter(i=>i!==safe),obstacles=[];
  const count=s.level<4?1+(s.generated%3===2?1:0):2;
  for(let n=0;n<count;n++){
   let i=blocked.splice(Math.floor(E.rnd(s)*blocked.length),1)[0];
   let type=s.kind==='racing3d'?'car':(s.generated%4===2&&n===0?'gap':'block');
   obstacles.push({lane:i,type,color:Math.floor(E.rnd(s)*5),done:false});
  }
  s.rows.push({z:s.nextZ,safe,obstacles,token:s.generated%6===5?'shield':'coin',collected:false,checked:false});
  s.generated++;
  s.nextZ+=Math.max(24,34-s.level*.55)+E.rnd(s)*7;
 }
}
function step(s,input={}){
 if(s.event)return [];
 const out=[],isCar=s.kind==='racing3d';
 if(Number.isInteger(input.lane))s.lane=E.clamp(input.lane,0,2);
 if(input.action){
  if(isCar&&s.boost>=35&&!s.boostTime){s.boost-=35;s.boostTime=1.5;out.push('power')}
  if(!isCar&&s.jumpY<=.001){s.vy=9.4;s.jumpY=.002;out.push('jump')}
 }
 s.t+=STEP;s.flash=Math.max(0,s.flash-STEP);s.boostTime=Math.max(0,s.boostTime-STEP);if(isCar)s.boost=Math.min(100,s.boost+8*STEP);
 s.speed=s.baseSpeed+(s.mode==='endless'?Math.min(12,s.t*.15):0)+(s.boostTime>0?13:0);
 s.x+=E.clamp(laneX(s.lane)-s.x,-9.8*STEP,9.8*STEP);
 if(!isCar&&s.jumpY>0){s.jumpY+=s.vy*STEP;s.vy-=19*STEP;if(s.jumpY<=0){s.jumpY=0;s.vy=0}}
 if(isCar){s.nextZ+=4*STEP;for(const r of s.rows)r.z+=4*STEP;s.rows=s.rows.filter(r=>s.mode==='endless'||r.z<s.goal-7)}
 s.distance+=s.speed*STEP;s.roll+=s.speed*STEP/.68;
 fill(s);
 for(const r of s.rows){
  const dz=r.z-s.distance;
  for(const o of r.obstacles){
   if(!o.done&&Math.abs(dz)<(o.type==='gap'?3.6:o.type==='car'?2.35:1.25)&&Math.abs(s.x-laneX(o.lane))<(o.type==='gap'?1.28:1.31)){
    if(!isCar&&s.jumpY>(o.type==='gap'?.35:1.08))continue;
    o.done=true;
    if(!s.flash){if(s.shield){s.shield=0;out.push('power')}else{s.lives--;out.push('hit')}s.flash=1.1}
   }
  }
  if(!r.collected&&Math.abs(dz)<1.55&&Math.abs(s.x-laneX(r.safe))<1.15&&s.jumpY<1.7){r.collected=true;if(r.token==='shield'){s.shield=1;out.push('power')}else{s.coins++;out.push('gem')}}
  if(!r.checked&&dz<-4){r.checked=true;s.passed++;out.push('pass')}
 }
 s.rows=s.rows.filter(r=>r.z>s.distance-18);
 s.score=Math.floor(s.distance)+s.coins*35+s.passed*12;
 if(s.lives<=0||(isCar&&s.mode!=='endless'&&s.t>s.deadline))s.event='lost';
 else if(s.mode!=='endless'&&s.distance>=s.goal){s.event='won';out.push('win')}
 return out;
}
const palette=['#61c9e3','#ffba69','#a58cf5','#ef7f9f','#7bdfaa'];
function trackX(z,theme){return Math.sin(z*.014+theme*.8)*3.5+Math.sin(z*.032+theme)*1.25}
function scene(c,s,skin=0){
 const W=720,H=460,P=presets[s.theme%3],z0=s.distance,car=s.kind==='racing3d',camZ=z0-11,camX=trackX(z0,s.theme)+s.x*.38,camY=5.8,tilt=.24,ct=Math.cos(tilt),st=Math.sin(tilt),f=405;
 let faces=[];
 function project(p){const x=p[0]-camX,y=p[1]-camY,z=p[2]-camZ,D=z*ct-y*st;if(D<=.25)return null;return [W/2+x*f/D,H*.48-(y*ct+z*st)*f/D,D]}
 function face(v,color,layer=3){const p=v.map(project);if(p.some(q=>!q))return;faces.push({p,color,layer,depth:p.reduce((a,b)=>a+b[2],0)/p.length})}
 function world(x,y,z){return [trackX(z,s.theme)+x,y,z]}
 function shade(hex,k){let v=parseInt(hex.slice(1),16);return '#'+[v>>16,(v>>8)&255,v&255].map(a=>Math.round(Math.min(255,a*k)).toString(16).padStart(2,'0')).join('')}
 function box(x,y,z,w,h,d,col){let cx=trackX(z,s.theme)+x,vs=[[cx-w/2,y,z-d/2],[cx+w/2,y,z-d/2],[cx+w/2,y,z+d/2],[cx-w/2,y,z+d/2],[cx-w/2,y+h,z-d/2],[cx+w/2,y+h,z-d/2],[cx+w/2,y+h,z+d/2],[cx-w/2,y+h,z+d/2]];for(let [a,b,e,k,m] of [[0,1,5,4,.72],[3,2,6,7,.64],[0,3,7,4,.82],[1,2,6,5,.93],[4,5,6,7,1.13]])face([vs[a],vs[b],vs[e],vs[k]],shade(col,m))}
 function prism(x,y,z,w,h,d,col){const a=world(x-w/2,y,z-d/2),b=world(x+w/2,y,z-d/2),e=world(x+w/2,y,z+d/2),j=world(x-w/2,y,z+d/2),top=world(x,y+h,z);face([a,b,top],shade(col,.85));face([b,e,top],shade(col,1.05));face([e,j,top],shade(col,.9));face([j,a,top],shade(col,.72))}
 function strip(a,b,z1,z2,y,col){face([world(a,y,z1),world(b,y,z1),world(b,y,z2),world(a,y,z2)],col,y<-.10?0:y<=0?1:2)}
 function sphere(x,y,z,r,col,roll=0){const cx=trackX(z,s.theme)+x,n=12,m=7;function vertex(k,j){const phi=k*Math.PI/m,theta=j*2*Math.PI/n;let px=Math.sin(phi)*Math.cos(theta),py=Math.cos(phi),pz=Math.sin(phi)*Math.sin(theta);let Y=py*Math.cos(roll)-pz*Math.sin(roll),Z=py*Math.sin(roll)+pz*Math.cos(roll);return [[cx+px*r,y+Y*r,z+Z*r],[px,Y,Z]]}
 for(let k=0;k<m;k++)for(let j=0;j<n;j++){let a=vertex(k,j),b=vertex(k,j+1),d=vertex(k+1,j+1),e=vertex(k+1,j),nx=(a[1][0]+d[1][0])/2,ny=(a[1][1]+d[1][1])/2,nz=(a[1][2]+d[1][2])/2;if(nz>.65&&ny<.25)continue;let light=.72+.25*(ny+1)/2+.16*(-nx+1)/2;face([a[0],b[0],d[0],e[0]],shade(k===2||k===4?shade(col,1.22):col,light))}}
 function vehicle(x,z,color,player=false){box(x,.18,z,1.87,.62,3.0,color);box(x,.80,z+.13,1.44,.43,1.45,'#304964');box(x,.87,z+.12,1.15,.42,1.0,color);for(const side of [-1,1]){for(const end of [-1,1])box(x+side*.90,.04,z+end*.93,.34,.50,.58,'#18223a');box(x+side*.55,.40,z-1.5,.45,.18,.08,'#ff747c');box(x+side*.55,.40,z+1.5,.45,.18,.08,'#e8efff');}if(player&&s.boostTime>0){prism(x-.55,.20,z-2.0,.4,.42,.8,'#ffb536');prism(x+.55,.20,z-2.0,.4,.42,.8,'#ffb536')}}
 // World surfaces are projected from true XYZ coordinates. Track gaps are empty sections.
 const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,P.sky);sky.addColorStop(.66,P.horizon);sky.addColorStop(1,P.ground);c.fillStyle=sky;c.fillRect(0,0,W,H);
 c.fillStyle=s.theme===2?'#e9b6ff':'#fff0c5';c.beginPath();c.arc(W*.79,68,s.theme===2?19:31,0,Math.PI*2);c.fill();
 for(let i=0;i<12;i++){let a=i*74-80,peak=70+Math.sin(i*1.8)*35;c.fillStyle= i%2?P.mountain:shade(P.mountain,.88);c.beginPath();c.moveTo(a,180);c.lineTo(a+45,peak);c.lineTo(a+109,180);c.fill()}
 const start=Math.floor((z0-7)/2)*2;for(let z=start;z<z0+150;z+=2){const end=z+2;if(z<camZ+1)continue;
  if(car)strip(-36,36,z,end,-.13,P.ground);
  for(let i=0;i<3;i++){let gap=!car&&s.rows.some(r=>r.obstacles.some(o=>o.type==='gap'&&o.lane===i)&&Math.abs(r.z-(z+1))<3.5);if(!gap)strip(laneX(i)-LANE/2,laneX(i)+LANE/2,z,end,0,(Math.floor(z/4)%2===0)?P.road:shade(P.road,1.025));else {strip(laneX(i)-LANE/2,laneX(i)-1.40,z,end,-.05,shade(P.road,.7));strip(laneX(i)+1.40,laneX(i)+LANE/2,z,end,-.05,shade(P.road,.7));}}
  for(const side of [-1,1]){strip(side*WIDTH/2-.07,side*WIDTH/2+.07,z,end,.015,P.edge);if(!car)strip(side*WIDTH/2-.12,side*WIDTH/2+.12,z,end,-.36,shade(P.edge,.55))}
  if(Math.floor(z/4)%2===0)for(const x of [-LANE/2,LANE/2])strip(x-.055,x+.055,z+.25,z+1.8,.022,car?'#c8d7d6':shade(P.edge,.75));
 }
 // Original scenery and checkpoint gates.
 for(let z=Math.ceil((z0-4)/14)*14;z<z0+140;z+=14){for(const side of [-1,1]){let n=Math.floor(z/14),x=side*(7+(n%3)*1.6);if(s.theme===2){box(x,-.12,z,2.5,2.5+(n%4)*1.3,3,P.mountain);box(x,1,z,2.55,.12,3.05,P.edge)}else if(car){box(x,-.1,z,.2,1.1,.2,'#806a5f');prism(x,.8,z,2.2,2.6,2.2,'#4c977b')}else prism(x,-2.5,z,3.0,3.0+(n%3),3.2,P.mountain)}}
 for(const r of s.rows){if(r.z<z0-5||r.z>z0+145)continue;
  for(const o of r.obstacles){if(o.type==='gap')continue;let x=laneX(o.lane);if(car)vehicle(x,r.z,palette[o.color]);else{box(x,.02,r.z,1.9,1.15,1.5,palette[o.color]);box(x,.96,r.z,2.02,.19,1.6,P.edge)}}
  if(!r.collected){let x=laneX(r.safe),y=.72+Math.sin(s.t*3+r.z)*.12;prism(x,y-.33,r.z,.85,.72,.72,r.token==='shield'?'#5be8f5':'#ffd37b')}
 }
 if(s.mode!=='endless'&&s.goal-z0<135){for(const x of [-4.45,4.45])box(x,.02,s.goal,.25,3.4,.28,P.edge);box(0,3.13,s.goal,9.1,.32,.3,P.edge);for(let i=0;i<12;i++)strip(-4.65+i*.775,-4.65+(i+1)*.775,s.goal-.5,s.goal+.5,.04,i%2?'#eefafa':'#263c50')}
 if(car||!s.rows.some(r=>Math.abs(r.z-z0)<3.6&&r.obstacles.some(o=>o.type==='gap'&&Math.abs(s.x-laneX(o.lane))<1.4))){let shadow=[];for(let j=0;j<14;j++){let a=j*2*Math.PI/14;shadow.push(world(s.x+Math.cos(a)*(car?1.12:.77),.035,z0+Math.sin(a)*(car?1.65:.73)))}face(shadow,car?'#263e57':'#31465d',2)}
 if(!s.flash||Math.floor(s.t*14)%2===0){if(car)vehicle(s.x,z0,palette[skin]||palette[0],true);else sphere(s.x,.68+s.jumpY,z0,.68,palette[skin]||palette[0],s.roll)}
 if(s.shield){let p=project(world(s.x,car?1:.68+s.jumpY,z0));if(p){/* shell is shown after geometry below */}}
 faces.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);for(const q of faces){c.fillStyle=q.color;c.beginPath();q.p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill()}
 if(s.shield){let p=project(world(s.x,car?1:.68+s.jumpY,z0));if(p){c.strokeStyle='#a3ffff';c.lineWidth=3;c.beginPath();c.ellipse(p[0],p[1],car?47:34,car?29:34,0,0,2*Math.PI);c.stroke()}}
 c.fillStyle='rgba(12,26,50,.72)';c.fillRect(12,12,190,56);c.fillStyle='#f5fbff';c.font='700 14px system-ui';c.fillText(P.name.toUpperCase(),23,33);c.font='600 13px system-ui';c.fillText(car?Math.round(s.speed*4)+' km/h  •  Boost '+Math.round(s.boost)+'%':'Level '+s.level+'  •  '+Math.round(s.distance)+' m',23,54);
}
g.Arcade3D={create,step,scene,laneX,trackX,presets,MAX,STEP};
})(typeof window==='undefined'?globalThis:window);
