(function(){
'use strict';
const A=window.CozyArt;
const S=window.ArcadeStorage,id=document.body.dataset.cozy,$=s=>document.getElementById(s),key='little-arcade-v29-'+id;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),integer=(n,min,max,fallback=min)=>typeof n==='number'&&Number.isFinite(n)?clamp(Math.trunc(n),min,max):fallback,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults={
'little-cafe-tycoon':{cash:0,served:0,level:1,streak:0,best:0,machine:0,decor:0,shift:null},
'happy-fishing':{cash:0,caught:0,rod:0,lake:0,collection:{},best:0},
'fashion-studio':{cash:0,shows:0,best:0,unlock:0,theme:0,look:[0,0,0,0],album:[]},
'my-little-pet':{species:'cat',name:'Mochi',cash:0,level:1,xp:0,care:0,needs:[85,80,85,85],room:0,game:null}
};
let p={...defaults[id],...S.get(key,{})},message='Welcome! Your progress is saved as you play.';
// Keep existing valid progress; repair missing/out-of-range fields in older saves.
const MAX=1e12,ints=(keys,limit=MAX)=>{for(const k of keys)p[k]=integer(p[k],0,limit,defaults[id][k]??0)};
ints(['cash'].filter(k=>k in p));
if(id==='little-cafe-tycoon'){
 ints(['served','streak','best','machine','decor']);p.level=integer(p.level,1,MAX,1);
 const v=p.shift;if(v&&typeof v==='object'){
  const goal=5+p.level,done=integer(v.done,0,goal),missed=integer(v.missed,0,3);
  p.shift=done>=goal||missed>=3?null:{goal,done,missed,recipe:integer(v.recipe,0,Math.min(6,p.level+1)),guest:integer(v.guest,0,5),left:typeof v.left==='number'&&Number.isFinite(v.left)?clamp(v.left,0,24+p.machine*5):24+p.machine*5,tray:Array.isArray(v.tray)?[...new Set(v.tray.filter(x=>Number.isInteger(x)&&x>=0&&x<=6))].slice(0,4):[]};
 }else p.shift=null;
}
if(id==='happy-fishing'){
 ints(['caught','best']);p.rod=integer(p.rod,0,5);p.lake=integer(p.lake,0,Math.min(2,Math.floor(p.caught/5)));
 const old=p.collection&&typeof p.collection==='object'?p.collection:{};p.collection={};for(let i=0;i<9;i++)if(integer(old[i],0,MAX)>0)p.collection[i]=integer(old[i],0,MAX);
}
if(id==='fashion-studio'){
 ints(['shows']);p.best=integer(p.best,0,100);p.unlock=integer(p.unlock,0,2);p.theme=integer(p.theme,0,3);
 const normalizeLook=v=>[0,1,2,3].map(i=>integer(v?.[i],0,3+p.unlock));
 p.look=normalizeLook(p.look);p.album=Array.isArray(p.album)?p.album.filter(a=>a&&typeof a==='object'&&Array.isArray(a.look)).slice(0,8).map(a=>({theme:integer(a.theme,0,3),look:normalizeLook(a.look),score:integer(a.score,0,100)})):[];
}
if(id==='my-little-pet'){
 ints(['care','xp']);p.level=integer(p.level,1,MAX,1);p.xp=integer(p.xp,0,p.level*40-1);p.room=integer(p.room,0,2);
 p.name=typeof p.name==='string'?p.name.trim().slice(0,20)||'Mochi':'Mochi';if(!['cat','dog','rabbit'].includes(p.species))p.species='cat';
 p.needs=[0,1,2,3].map(i=>integer(p.needs?.[i],0,100,defaults[id].needs[i]));
 const v=p.game;if(v&&typeof v==='object'&&Number.isInteger(v.round)&&v.round>=0&&v.round<5)p.game={round:v.round,score:integer(v.score,0,v.round),target:integer(v.target,0,2)};else p.game=null;
}
S.touch(id);
const titles={'little-cafe-tycoon':'Little Café Tycoon','happy-fishing':'Happy Fishing','fashion-studio':'Fashion Studio','my-little-pet':'My Little Pet'};
let summary=()=>'',draw=()=>{},frame=()=>{};
function save(){S.set(key,p);S.saveSession(id,{profile:p},summary());$('wallet').textContent=S.wallet();$('saveNote').textContent=S.available()?'Progress auto-saves on this browser.':'Storage unavailable — progress may be lost when you close the page.'}
function status(t){message=t;$('status').textContent=t}
function stats(a){$('stats').innerHTML=a.map(([label,value])=>'<div><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>').join('')}
function btn(label,fn,cls='',disabled=false){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.disabled=disabled;b.onclick=fn;return b}
function box(target,items){$(target).replaceChildren(...items)}
function panel(t,html){$('extras').innerHTML='<h2>'+t+'</h2>'+html}
function reward(n){p.cash+=n;S.changeCoins(Math.max(1,Math.floor(n/5)))}
function buy(cost,fn){if(p.cash<cost){status('Earn more game coins first.');return}p.cash-=cost;fn();draw();save()}
const item=(name,sub,buttonId,label)=>'<div class="cozy-item"><div><b>'+esc(name)+'</b><small>'+esc(sub)+'</small></div><button id="'+buttonId+'">'+esc(label)+'</button></div>';
function scene(w=640,h=320){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;$('scene').replaceChildren(c);const g=c.getContext('2d');g.scale(2,2);return g}
function rect(g,x,y,w,h,r,color){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function circle(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function ellipse(g,x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function line(g,x,y,x2,y2,color,width=4){g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}
function txt(g,s,x,y,size=22,color='#55476c'){g.font='800 '+size+'px system-ui';g.fillStyle=color;g.textAlign='center';g.fillText(s,x,y)}
function bg(g,top,bottom){const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,top);gr.addColorStop(1,bottom);g.fillStyle=gr;g.fillRect(0,0,640,320)}
function art(g,name,x,y,w,h,mode){return A?.image(g,name,x,y,w,h,mode)||false}
function backdrop(g,name){return A?.background(g,name)||false}
function artButton(label,fn,name,cls='',disabled=false){const b=btn(label,fn,cls,disabled);return A?A.decorate(b,name):b}
function artTag(name,cls,alt=''){return A?'<img class="'+cls+'" src="'+A.path(name)+'" alt="'+esc(alt)+'">':''}
function artLabel(g,label,x,y,w=134){rect(g,x,y,w,29,14,'#fff9f4e8');g.font='800 12px system-ui';g.fillStyle='#67506d';g.textAlign='center';g.fillText(label,x+w/2,y+19,w-12)}
function share(){ArcadeShare.show(titles[id],summary())}
$('share').onclick=share;
if(id==='little-cafe-tycoon'){
 const ingredients=[['☕','Espresso'],['🥛','Milk'],['🍫','Chocolate'],['🍵','Tea'],['🥐','Croissant'],['🍓','Berry'],['🧊','Ice']];
 const recipes=[['Latte',[0,1],14],['Mocha',[0,1,2],19],['Milk tea',[3,1],16],['Berry pastry',[4,5],18],['Iced latte',[0,1,6],20],['Berry milk tea',[3,1,5],23],['Iced mocha',[0,1,2,6],27]];
 const guests=['🐻','🐱','🐰','🦊','🐼','🐶'];
 let tray=p.shift?.tray||[],clock=performance.now(),g=scene(); 
 function newOrder(){const s=p.shift;s.recipe=Math.floor(Math.random()*Math.min(recipes.length,2+p.level));s.guest=Math.floor(Math.random()*guests.length);s.left=24+p.machine*5;tray=[];s.tray=tray}
 function start(){p.shift={done:0,missed:0,goal:5+p.level,recipe:0,guest:0,left:24};newOrder();clock=performance.now();status('Your café is open! Assemble the order.');draw();save()}
 function advance(ok){const s=p.shift;if(ok){s.done++;p.served++;p.streak++;p.best=Math.max(p.best,p.streak);reward(recipes[s.recipe][2]+Math.min(p.streak,5)+p.decor*2);status('Delicious! Customer served.')}else{s.missed++;p.streak=0;status('Customer left — keep trying!')}if(s.done>=s.goal){reward(30+p.level*8);p.level++;p.shift=null;status('Shift complete! New level unlocked and bonus earned.')}else if(s.missed>=3){p.shift=null;status('Shift closed after three missed orders. Your earnings are safe.')}else newOrder();draw();save()}
 function serve(){if(!p.shift)return;const want=recipes[p.shift.recipe][1];if(tray.length===want.length&&want.every(x=>tray.includes(x)))advance(true);else{p.streak=0;p.shift.left=Math.max(0,p.shift.left-4);if(p.shift.left===0){advance(false);return}status('Not quite right — check the recipe, then try again.');tray=[];p.shift.tray=tray;draw();save()}}
 summary=()=>p.shift?'Level '+p.level+' · '+p.shift.done+'/'+p.shift.goal+' orders':'Level '+p.level+' · '+p.served+' customers served';
 function paint(){
 if(backdrop(g,'cafe-room')){
   if(p.shift){ellipse(g,318,233,70,10,'#62433738');if(!art(g,'guest-'+p.shift.guest,240,59,156,174))txt(g,guests[p.shift.guest],320,190,84);artLabel(g,recipes[p.shift.recipe][0],253,236,134)}
   else{art(g,'food-7',245,115,150,130);artLabel(g,'Ready to open',253,241)}
   artLabel(g,'Café level '+p.level,16,15,115);
   if(p.decor>0)artLabel(g,'Décor '+p.decor,501,15,120);
   return
 }
 bg(g,'#fae5d7','#ead0b8');rect(g,35,18,570,166,12,'#fff1dc');for(let i=0;i<6;i++)rect(g,65+i*87,32,65,128,6,i%2?'#d6efe6':'#eedaf1');rect(g,0,206,640,114,0,'#d59d7e');rect(g,0,190,640,24,8,'#fae1c6');rect(g,430,103,128,92,13,'#78b7b2');rect(g,448,119,90,28,7,'#477a78');for(let i=0;i<3;i++)circle(g,458+i*32,132,6,'#f6d7a0');rect(g,461,152,56,40,6,'#f7f1e2');txt(g,'☕',489,181,28);txt(g,p.shift?guests[p.shift.guest]:'☕',300,158,83);txt(g,p.shift?'Order ready?':'Your little café',300,186,18);txt(g,'✦ '+p.decor,92,184,18)}
 draw=()=>{paint();stats([['Level',p.level],['Café coins',p.cash],['Combo',p.streak]]);let s=p.shift;$('play').innerHTML=s?'<div class="cozy-order">'+(artTag('guest-'+s.guest,'customer-art')||'<span class="face">'+guests[s.guest]+'</span>')+'<div><h3>'+recipes[s.recipe][0]+'</h3><p>Recipe: '+recipes[s.recipe][1].map(i=>ingredients[i][0]+' '+ingredients[i][1]).join(' + ')+'</p><p>'+s.done+'/'+s.goal+' served · '+s.missed+'/3 missed</p></div></div><div class="cozy-label"><span>Patience</span><span id="patience"></span></div><div class="cozy-meter"><i id="patienceBar"></i></div><div class="cozy-tray" id="tray"></div><div class="cozy-palette" id="ingredients"></div><div class="cozy-buttons" id="actions"></div>':'<h2>Open your café</h2><p>Make '+(5+p.level)+' orders in a shift to advance. Customers will wait while this tab is active.</p><div class="cozy-buttons" id="actions"></div>';if(s){function updateTray(){$('tray').innerHTML=tray.length?tray.map(i=>artTag('food-'+i,'ingredient-art',ingredients[i][1])||ingredients[i][0]).join(' '):'<small>Choose ingredients in any order</small>';p.shift.tray=tray;for(const [i,b] of [...$('ingredients').children].entries()){b.classList.toggle('selected',tray.includes(i));b.setAttribute('aria-pressed',String(tray.includes(i)));b.disabled=tray.length>=4&&!tray.includes(i)}$('actions').children[0].disabled=!tray.length;$('actions').children[1].disabled=!tray.length;save()}
 box('ingredients',ingredients.map((v,i)=>artButton(v[1],()=>{if(tray.includes(i))tray.splice(tray.indexOf(i),1);else if(tray.length<4)tray.push(i);updateTray()},'food-'+i,'cozy-choice')));box('actions',[btn('Serve order',serve,'main-action'),btn('Clear tray',()=>{tray=[];updateTray()}),btn('Close shift',()=>{p.shift=null;tray=[];p.streak=0;draw();save();status('Shift closed. Earnings saved.')})]);updateTray();}else box('actions',[btn('Open shift',start,'main-action')]);panel('Café upgrades',item('Espresso machine','More customer patience · level '+p.machine,'machine','Buy '+(60+p.machine*45))+item('Cozy décor','Extra tips · level '+p.decor,'decor','Buy '+(50+p.decor*35))+'<h3>Lifetime customers</h3><p>'+p.served+' served · Best combo '+p.best+'</p>');$('machine').onclick=()=>buy(60+p.machine*45,()=>{p.machine++;if(p.shift)p.shift.left+=5;status('Espresso machine upgraded: +5 seconds of patience.')});$('decor').onclick=()=>buy(50+p.decor*35,()=>{p.decor++;status('Café décor upgraded: +2 tips per order.')});};
 A?.preload(['cafe-room',...Array.from({length:6},(_,i)=>'guest-'+i),'food-7'],paint);
 document.addEventListener('visibilitychange',()=>{clock=performance.now()});
 frame=t=>{const dt=clamp((t-clock)/1000,0,.25);clock=t;if(p.shift&&!document.hidden){p.shift.left=Math.max(0,p.shift.left-dt);if($('patience')){$('patience').textContent=Math.ceil(p.shift.left)+'s';$('patienceBar').style.width=100*p.shift.left/(24+p.machine*5)+'%'}if(p.shift.left<=0)advance(false)}};setInterval(()=>{if(p.shift)save()},3000);
}
if(id==='happy-fishing'){
 const fish=[['Pond Perch','🐟',8],['Golden Carp','🐠',14],['Blue Gill','🐟',20],['Rainbow Trout','🐠',27],['Silver Salmon','🐟',35],['Lake Koi','🐠',48],['Moonfish','🐡',65],['Crystal Ray','🐟',85],['Sunset Sturgeon','🐠',110]];
 const lakes=['Willow Pond','Bluebell Lake','Moonlight Cove'];let phase='idle',start=0,bite=0,selected=0,pos=0,progress=0,g=scene(),last=performance.now(),target=.5,reelReadyAt=0;
 summary=()=>p.caught+' fish caught · '+Object.keys(p.collection).length+'/9 species';
 function paint(t){
 if(backdrop(g,'fishing-lake')){
   if(p.lake===2){g.fillStyle='#3f3e853c';g.fillRect(0,0,640,320);circle(g,542,44,19,'#fff1b8')}
   else if(p.lake===1){g.fillStyle='#438bd31a';g.fillRect(0,0,640,320)}
   const by=205+Math.sin(t/250)*(phase==='bite'?7:2);
   for(let i=0;i<5;i++){const x=(i*119+t/140)%640;line(g,x,212+(i%3)*34,x+23,212+(i%3)*34,'#e4ffff66',2)}
   line(g,147,185,280,96,'#7a563a',5);line(g,280,96,391,by,'#f4f6f0',1.8);
   ellipse(g,391,by+9,18,4,'#e4fff6a0');circle(g,391,by,phase==='bite'?11:8,'#ffffff');circle(g,391,by-4,phase==='bite'?7:5,'#ed7479');
   if(phase==='bite'){artLabel(g,'BITE!',349,by-47,84)}
   if(phase==='reel')txt(g,fish[selected][1],391,by+44,34);
   artLabel(g,lakes[p.lake],14,12,148);return
 }
 bg(g,p.lake===2?'#b7b6e8':'#d8f2fa','#e5f6dd');circle(g,520,65,32,p.lake===2?'#fff6d0':'#ffe3a0');ellipse(g,90,143,200,89,'#9dcdb5');ellipse(g,480,153,220,95,'#add9b9');g.fillStyle='#91cfd8';g.fillRect(0,166,640,154);for(let i=0;i<9;i++){const x=(i*81+t/120)%680;line(g,x,200+(i%4)*31,x+42,200+(i%4)*31,'#c5eced',3)}ellipse(g,130,231,100,22,'#7ab5c1');rect(g,55,197,155,34,15,'#b98157');rect(g,75,186,110,18,8,'#f1c490');txt(g,'🧢',130,187,37);line(g,168,185,280,112,'#84634c',6);line(g,280,112,391,204,'#667989',2);circle(g,391,203+Math.sin(t/220)*3,phase==='bite'?12:8,'#e78583');if(phase==='bite')txt(g,'!',391,185,30,'#dc606b');if(phase==='reel')txt(g,fish[selected][1],391,250,32);txt(g,lakes[p.lake],110,34,18)}
 function cast(){phase='wait';start=performance.now();bite=1400+Math.random()*2200;progress=0;status('Wait for the bobber to dip…');draw()}
 function action(){let t=performance.now();if(document.hidden)return;
 if(phase==='wait'&&t-start>=bite){if(t-start-bite>2400+p.rod*250){phase='idle';status('Missed the bite. Cast again.');draw();return}phase='bite';start+=bite}
 if(phase==='bite'&&t-start>2400+p.rod*250){phase='idle';status('Missed the bite. Cast again.');draw();return}if(phase==='idle'){cast();return}if(phase==='wait'){phase='idle';status('Too early! Cast again.');draw();return}if(phase==='bite'){phase='reel';start=t;selected=p.lake*3+Math.floor(Math.random()*3);progress=0;target=.2+Math.random()*.6;reelReadyAt=t+250;status('Tap Reel when the marker is in the green zone.');draw();return}if(phase==='reel'){if(t<reelReadyAt)return;pos=(Math.sin((t-start)/380)+1)/2;let span=.15+p.rod*.025;if(Math.abs(pos-target)<=span){progress++;if(progress>=3){phase='idle';p.caught++;p.collection[selected]=(p.collection[selected]||0)+1;p.best=Math.max(p.best,fish[selected][2]);reward(fish[selected][2]);status('Caught '+fish[selected][0]+'! +'+fish[selected][2]+' fishing coins');draw();save();return}target=.2+Math.random()*.6;reelReadyAt=t+300;status('Great timing! '+progress+'/3 reels.');draw()}else{phase='idle';status('The fish escaped. Try again!');draw()}}}
 draw=()=>{stats([['Caught',p.caught],['Fishing coins',p.cash],['Species',Object.keys(p.collection).length+'/9']]);$('play').innerHTML='<div class="cozy-label"><span>'+({idle:'Ready to cast',wait:'Waiting for a bite',bite:'BITE! Tap now!',reel:'Reel the fish'})[phase]+'</span><span>'+ (phase==='reel'?progress+'/3':'')+'</span></div><div class="cozy-timing" '+(phase==='reel'?'':'hidden')+'><i class="zone" id="zone"></i><i class="needle" id="needle"></i></div><div class="cozy-buttons" id="actions"></div>';box('actions',[btn(({idle:'Cast line',wait:'Hook fish',bite:'Hook fish!',reel:'Reel!'})[phase],action,'main-action',phase==='reel'&&performance.now()<reelReadyAt),btn('Cancel cast',()=>{phase='idle';draw();status('Ready for another cast.')},'',phase==='idle')]);panel('Fishing journal','<div class="cozy-collection">'+fish.map((f,i)=>'<div class="'+(p.collection[i]?'':'unknown')+'"><b>'+(p.collection[i]?f[1]:'?')+'</b>'+ (p.collection[i]?f[0]:'Undiscovered')+'</div>').join('')+'</div><h3>Gear & locations</h3>'+item('Better rod','Wider reel zone · level '+p.rod+'/5','rod',p.rod>=5?'Complete':'Buy '+(50+p.rod*40))+ '<div class="cozy-buttons" id="lakes"></div>');$('rod').disabled=p.rod>=5||phase!=='idle';$('rod').onclick=()=>{if(phase!=='idle')return status('Finish your cast first.');if(p.rod>=5)return status('Rod fully upgraded.');buy(50+p.rod*40,()=>p.rod++)};box('lakes',lakes.map((l,i)=>btn(l+(p.caught<i*5?' 🔒':''),()=>{if(phase!=='idle')return status('Finish your cast first.');p.lake=i;draw();save()},p.lake===i?'selected':'',p.caught<i*5||phase!=='idle')));};
 function pauseCast(){if(document.hidden&&phase!=='idle'){phase='idle';draw();status('Cast paused. Start a fresh cast when ready.')}}
 document.addEventListener('visibilitychange',pauseCast);
 frame=t=>{if(document.hidden){pauseCast();return}paint(t);if(phase==='wait'&&t-start>bite){phase='bite';start+=bite;status('A bite! Tap Hook fish!');draw()}else if(phase==='bite'&&t-start>2400+p.rod*250){phase='idle';status('Missed the bite. Cast again.');draw()}else if(phase==='reel'){pos=(Math.sin((t-start)/380)+1)/2;let z=$('zone'),n=$('needle'),span=.15+p.rod*.025;if(z){z.style.left=100*clamp(target-span,0,1)+'%';z.style.width=100*(clamp(target+span,0,1)-clamp(target-span,0,1))+'%';n.style.left=pos*99+'%';$('actions').children[0].disabled=t<reelReadyAt}}last=t};
}
if(id==='fashion-studio'){
 const themes=['Garden Party','City Chic','Beach Holiday','Evening Gala'];
 const options=[
 [['Rose bob','#8c5146'],['Honey waves','#d4a15e'],['Midnight braid','#4e3e5d'],['Lilac curls','#bda1d8'],['Chestnut bun','#794c37'],['Silver waves','#a6b0bc']],
 [['Floral dress','#e89ca8'],['City suit','#7384b0'],['Linen set','#f6cb8e'],['Velvet gown','#785eaf'],['Mint dress','#8bc5b0'],['Star gown','#5965a1']],
 [['Rose flats','#c86f81'],['City boots','#526c98'],['Sandals','#c59b61'],['Gold heels','#c8a45d'],['Mint sneakers','#79b6a5'],['Silver heels','#9aa4b9']],
 [['Flower pin','#ed9bad'],['Crossbody bag','#7792b8'],['Sun hat','#e0c185'],['Pearl necklace','#f6e8c9'],['Leaf purse','#82bba3'],['Star earrings','#c7b0e8']]];
 let g=scene(),slot=1,showSketch=false;
 const unlocked=i=>i<4+p.unlock;
 function paint(){
 if(!showSketch&&backdrop(g,'fashion-room')&&art(g,'outfit-'+p.look[1],148,9,315,302)){
   artLabel(g,themes[p.theme],15,14,133);
   const names=['hair','shoes','accessory'],indices=[0,2,3];
   for(let i=0;i<3;i++){const y=20+i*98,idx=indices[i];rect(g,505,y,119,91,13,'#fffbf6ed');art(g,names[i]+'-'+p.look[idx],526,y+3,77,58);txt(g,options[idx][p.look[idx]][0],564,y+78,10,'#68536b')}
   artLabel(g,'Outfit preview',16,276,127);return
 }
 bg(g,['#f5dce5','#d9e2f6','#f9e4ba','#e2daf6'][p.theme],'#fff4e6');rect(g,150,16,340,276,24,'#ffffff88');ellipse(g,320,282,105,19,'#c2afc844');for(let i=0;i<3;i++){circle(g,60+i*36,45+i*15,5,'#fff');circle(g,540+i*25,70+i*21,6,'#fff')}
 const hair=options[0][p.look[0]][1],dress=options[1][p.look[1]][1],shoe=options[2][p.look[2]][1],acc=options[3][p.look[3]][1],skin='#f0c3a1';
 ellipse(g,320,91,p.look[0]===2?37:48,p.look[0]===0?49:p.look[0]===4?45:66,hair);if(p.look[0]===4)circle(g,320,35,21,hair);if(p.look[0]===2){ellipse(g,354,128,12,37,hair);for(let j=0;j<4;j++)ellipse(g,354,103+j*17,12,9,hair)}if(p.look[0]===3||p.look[0]===5)for(let j=0;j<4;j++){circle(g,280,82+j*17,15,hair);circle(g,360,82+j*17,15,hair)}line(g,302,215,299,268,skin,15);line(g,338,215,341,268,skin,15);rect(g,281,262,33,14,7,shoe);rect(g,326,262,33,14,7,shoe);
 line(g,289,139,270,191,skin,13);line(g,351,139,369,191,skin,13);rect(g,308,107,24,28,7,skin);
 circle(g,320,80,35,skin);ellipse(g,306,55,25,14,hair);ellipse(g,336,53,23,12,hair);circle(g,308,80,3,'#554354');circle(g,332,80,3,'#554354');ellipse(g,302,92,6,4,'#e9a4a1');ellipse(g,338,92,6,4,'#e9a4a1');line(g,315,95,325,95,'#ad686c',3);
 rect(g,292,124,56,61,15,dress);g.fillStyle=dress;g.beginPath();g.moveTo(294,170);g.lineTo(346,170);g.lineTo(p.look[1]===1?352:381,p.look[1]===3||p.look[1]===5?258:222);g.lineTo(p.look[1]===1?288:259,p.look[1]===3||p.look[1]===5?258:222);g.closePath();g.fill();line(g,296,168,344,168,'#ffffff88',5);
 if(p.look[1]===0||p.look[1]===4||p.look[1]===5)for(let i=0;i<9;i++)circle(g,286+(i%3)*27,184+Math.floor(i/3)*12,3,'#ffffffaa');
 switch(p.look[3]){case 0:circle(g,345,51,8,acc);circle(g,345,51,3,'#fff1bf');break;case 1:case 4:line(g,350,128,285,189,acc,5);rect(g,270,178,29,32,7,acc);break;case 2:ellipse(g,320,49,57,12,acc);ellipse(g,320,40,33,18,acc);break;default:ellipse(g,320,126,18,7,acc);circle(g,320,132,5,acc)}txt(g,'✦',221,97,26,'#c6aad9');txt(g,'✦',424,129,23,'#c6aad9');}
 function saveLook(){
  let data,sketch=false;
  try{data=g.canvas.toDataURL('image/png')}catch{
   const oldG=g,oldMode=showSketch;
   try{const c=document.createElement('canvas');c.width=1280;c.height=640;g=c.getContext('2d');g.scale(2,2);showSketch=true;paint();data=c.toDataURL('image/png');sketch=true}
   catch{status('Image export is unavailable here. Try opening Little Arcade over HTTPS.');return}
   finally{g=oldG;showSketch=oldMode}
  }
  try{const a=document.createElement('a');a.download='little-arcade-look.png';a.href=data;a.click();status(sketch?'Style sketch saved. Use the online site to export rendered artwork.':'Your look board image is ready.')}
  catch{status('Download unavailable in this browser. Please try again on the online site.')}
 }
 function submit(){const score=p.look.reduce((a,v,i)=>a+(v===p.theme?25:v%2===p.theme%2?17:10),0);const earned=Math.floor(score/3);p.shows++;p.best=Math.max(p.best,score);reward(earned);p.album.unshift({theme:p.theme,look:[...p.look],score});p.album=p.album.slice(0,8);status('Runway score: '+score+'/100 · '+(score>=85?'Outstanding!':score>=65?'Lovely styling!':'Try matching the theme more closely.')+' +'+earned+' studio coins.');p.theme=(p.theme+1)%themes.length;draw();save()}
 summary=()=>p.shows+' looks shown · Best score '+p.best;
 A?.preload(['fashion-room',...['hair','outfit','shoes','accessory'].flatMap(k=>Array.from({length:6},(_,i)=>k+'-'+i))],paint);
 draw=()=>{paint();stats([['Shows',p.shows],['Studio coins',p.cash],['Best',p.best+'/100']]);$('play').innerHTML='<h2>Theme: '+themes[p.theme]+'</h2><p>Match the occasion with coordinated hair, clothes, shoes and accessories. See the rendered outfit with your chosen styling pieces alongside.</p><div class="cozy-buttons" id="tabs"></div><div class="cozy-palette" id="wardrobe"></div><div class="cozy-buttons" id="actions"></div>';box('tabs',['Hair','Outfit','Shoes','Accessory'].map((s,i)=>btn(s,()=>{slot=i;draw()},slot===i?'selected':'')));box('wardrobe',options[slot].map((v,i)=>{const b=artButton(v[0]+(unlocked(i)?'':' 🔒'),()=>{p.look[slot]=i;draw();save()},['hair','outfit','shoes','accessory'][slot]+'-'+i,'cozy-choice '+(p.look[slot]===i?'selected':''),!unlocked(i));b.style.borderLeft='8px solid '+v[1];return b}));box('actions',[btn('Show on runway',submit,'main-action'),btn('Random look',()=>{p.look=p.look.map(()=>Math.floor(Math.random()*(4+p.unlock)));draw();save()}),btn(showSketch?'Rendered outfit':'Style sketch',()=>{showSketch=!showSketch;draw()}),btn('Save look board',saveLook)]);panel('Studio collection',item('Wardrobe expansion','Unlock one item in each category ('+p.unlock+'/2)','unlock',p.unlock>=2?'Complete':'Buy '+(60+p.unlock*70))+'<h3>Recent runway looks</h3><div class="cozy-list" id="album"></div>');$('unlock').disabled=p.unlock>=2;$('unlock').onclick=()=>buy(60+p.unlock*70,()=>p.unlock++);box('album',p.album.length?p.album.map((a,i)=>btn(themes[a.theme]+' · '+a.score+' points',()=>{p.look=[...a.look];p.theme=a.theme;draw();save();status('Saved look and theme restored.')},'cozy-choice')):[document.createTextNode('Your looks will appear here.')]);};
}
if(id==='my-little-pet'){
 let g=scene(),emotion='happy',nameDraft=p.name;const needs=['Fullness','Happiness','Cleanliness','Energy'],care=[['Feed',0,24,'🍎'],['Play',1,25,'🧸'],['Wash',2,30,'🫧'],['Nap',3,32,'🌙']];
 summary=()=>p.name+' · Level '+p.level+' · '+p.care+' care activities';
 function paint(t=0){
 if(backdrop(g,'pet-room')){
   if(p.room===1){g.fillStyle='#b2a0ec28';g.fillRect(0,0,640,320)}else if(p.room===2){g.fillStyle='#a3d9b02d';g.fillRect(0,0,640,320)}
   const y=63+Math.sin(t/650)*2;
   ellipse(g,320,268,77,12,'#70534e40');if(!art(g,'pet-'+p.species,216,y,208,213))txt(g,({cat:'🐱',dog:'🐶',rabbit:'🐰'})[p.species],320,222,94);
   artLabel(g,p.name,254,14,132);
   const symbol=emotion==='sleep'?'z z':emotion==='clean'?'✧':emotion==='play'?'★':'♥';circle(g,420,99+Math.sin(t/420)*4,19,'#fffbf2e8');txt(g,symbol,420,106+Math.sin(t/420)*4,21,'#a17ec4');
   if(p.room)artLabel(g,'Room '+(p.room+1),14,15,96);return
 }
 bg(g,['#f9e5d9','#e2e6fb','#e0f0df'][p.room%3],'#fff3dc');rect(g,0,232,640,88,0,'#ead2b7');rect(g,425,30,150,135,15,'#fff8eb');rect(g,437,42,126,111,9,'#b4dce2');line(g,500,42,500,153,'#fff8eb',6);line(g,437,97,563,97,'#fff8eb',6);ellipse(g,320,265,167,41,['#e8aeb6','#bdb7e6','#acd4b6'][p.room%3]);ellipse(g,320,256,88,16,'#a18b8a44');
 let y=195+Math.sin(t/650)*2,fur=p.species==='cat'?'#e8b080':p.species==='dog'?'#c89267':'#f7f1e5',inner='#ecaeb2';ellipse(g,320,y+17,58,57,fur);ellipse(g,282,y+58,25,11,fur);ellipse(g,358,y+58,25,11,fur);
 if(p.species==='rabbit'){ellipse(g,285,y-91,16,54,fur);ellipse(g,355,y-91,16,54,fur);ellipse(g,285,y-91,8,41,inner);ellipse(g,355,y-91,8,41,inner)}else if(p.species==='dog'){ellipse(g,254,y-28,19,49,'#a77554');ellipse(g,386,y-28,19,49,'#a77554')}else{g.fillStyle=fur;for(let x of [270,370]){g.beginPath();g.moveTo(x-22,y-49);g.lineTo(x,y-99);g.lineTo(x+24,y-49);g.fill()}}
 circle(g,320,y-24,66,fur);ellipse(g,320,y-4,28,23,'#fff4e2');circle(g,296,y-30,6,'#493d48');circle(g,344,y-30,6,'#493d48');circle(g,320,y-12,6,'#9b6673');line(g,320,y-5,320,y+3,'#9b6673',2);ellipse(g,279,y-11,9,5,inner);ellipse(g,361,y-11,9,5,inner);if(p.species==='cat'){for(let k=0;k<3;k++){line(g,278,y-5+k*5,255,y-9+k*9,'#a87968',2);line(g,362,y-5+k*5,385,y-9+k*9,'#a87968',2)}}txt(g,emotion==='happy'?'♥':emotion==='sleep'?'z z':emotion==='clean'?'✧':'★',399,y-90,26,'#ad83c8');txt(g,'🧸',116,250,44);txt(g,'🥣',507,254,40);txt(g,p.name,320,30,21)}
 function activity(i){let old=p.needs[i];if(old>=98){status(p.name+' is already feeling great! Try a different activity.');return}p.needs[i]=clamp(old+care[i][2],0,100);for(let j=0;j<4;j++)if(j!==i)p.needs[j]=Math.max(35,p.needs[j]-(i===1?5:2));p.care++;p.xp+=12;reward(8);if(p.xp>=p.level*40){p.xp-=p.level*40;p.level++;reward(15);status(p.name+' leveled up!');}else status(p.name+' enjoyed '+care[i][0].toLowerCase()+' time! +8 pet coins.');emotion=['happy','play','clean','sleep'][i];draw();save()}
 function mini(){if(p.game!==null)return;p.game={round:0,score:0,target:Math.floor(Math.random()*3)};draw();save();status('Find the hidden treat!')}
 function guess(i){let m=p.game;if(!m)return;if(i===m.target){m.score++;status('Treat found!')}else status('No treat there this time.');m.round++;if(m.round===5){let earned=5+m.score*4;reward(earned);p.needs[1]=Math.min(100,p.needs[1]+15);p.game=null;status('Treat hunt complete! '+m.score+'/5 · +'+earned+' pet coins.')}else m.target=Math.floor(Math.random()*3);draw();save()}
 draw=()=>{paint();stats([['Pet level',p.level],['Pet coins',p.cash],['Care actions',p.care]]);$('play').innerHTML='<div class="cozy-buttons" id="care"></div><div class="cozy-field">'+needs.map((n,i)=>'<div><div class="cozy-label"><span>'+n+'</span><span>'+p.needs[i]+'%</span></div><div class="cozy-meter"><i style="width:'+p.needs[i]+'%"></i></div></div>').join('')+'</div><h3>Treat hunt</h3><p id="huntText">'+(p.game?'Round '+(p.game.round+1)+'/5 · Guess which basket hides a treat.':'Play a five-round guessing game with your pet.')+'</p><div class="cozy-buttons" id="hunt"></div>';box('care',care.map((c,i)=>btn(c[3]+' '+c[0],()=>activity(i),'cozy-choice')));box('hunt',p.game?[...[0,1,2].map(i=>btn('🧺 '+(i+1),()=>guess(i),'cozy-choice')),btn('Cancel hunt',()=>{p.game=null;draw();save();status('Treat hunt canceled. Start another whenever you like.')})]:[btn('Play treat hunt',mini,'main-action')]);panel('Your pet','<div class="cozy-field"><label for="petName">Pet name</label><input id="petName" maxlength="20" value="'+esc(nameDraft)+'"><button class="outline" id="rename">Save name</button></div><h3>Choose companion</h3><div class="cozy-buttons" id="species"></div>'+item('Room décor','Change room style · '+(p.room%3+1)+'/3','decor',p.room>=2?'Complete':'Buy '+(40+p.room*20))+'<h3>Next level</h3><div class="cozy-meter"><i style="width:'+100*p.xp/(p.level*40)+'%"></i></div><p>Your pet never loses needs while you are away.</p>');function rename(){p.name=$('petName').value.trim().slice(0,20)||'Mochi';nameDraft=p.name;draw();save();status('Pet name saved: '+p.name)}$('petName').oninput=e=>{nameDraft=e.target.value};$('petName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();rename()}};$('rename').onclick=rename;box('species',['cat','dog','rabbit'].map(v=>btn(v[0].toUpperCase()+v.slice(1),()=>{p.species=v;draw();save()},p.species===v?'selected':'')));$('decor').disabled=p.room>=2;$('decor').onclick=()=>buy(40+p.room*20,()=>{p.room++;status('New room décor unlocked!')});};
 frame=t=>{if(!document.hidden)paint(t)};
}
draw();save();status(message);window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});function tick(t){frame(t);requestAnimationFrame(tick)}requestAnimationFrame(tick);
})();
