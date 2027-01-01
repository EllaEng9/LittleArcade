(function(){
'use strict';
const E=window.BubbleEngine,S=window.ArcadeStorage,U=window.ArcadeUtils;
const modes={classic:{name:'Classic',short:'100 stages',desc:'Clear the field before your shots run out.',icon:'✦',color:'purple'},relaxed:{name:'Relaxed',short:'Unlimited shots',desc:'Take your time; keep bubbles above the danger line.',icon:'♡',color:'green'},endless:{name:'Endless',short:'Beat your score',desc:'Clear waves to unlock fresh bubble fields.',icon:'∞',color:'orange'},daily:{name:'Daily Challenge',short:'Same board today',desc:'A fresh shared challenge each UTC day.',icon:'☼',color:'blue'}};
const palette=['#e78baa','#74c8ab','#83bde9','#f2cb74','#a99ce8','#f4a584'],dark=['#bd567e','#339779','#4c8bb9','#bd8d35','#7961c6','#bd6b49'];
let aim=0,ctx=null,drawSerial=0,flight=null,busy=false,armed=false,raf=0,particles=[],pointer=null;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const remain=s=>s.board.filter(x=>x>=0).length;
function bubble(x,y,c,r=E.R){ctx.beginPath();ctx.arc(x,y,r-1,0,Math.PI*2);const grad=ctx.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);grad.addColorStop(0,'#fff');grad.addColorStop(.24,palette[c]);grad.addColorStop(1,dark[c]);ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=dark[c];ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#ffffff95';ctx.beginPath();ctx.ellipse(x-r*.29,y-r*.37,r*.23,r*.13,-.55,0,Math.PI*2);ctx.fill()}
function draw(a){if(!ctx)return;const s=a.data;ctx.clearRect(0,0,E.W,E.H);const bg=ctx.createLinearGradient(0,0,0,E.H);bg.addColorStop(0,'#2d2857');bg.addColorStop(.58,'#514677');bg.addColorStop(1,'#8172b0');ctx.fillStyle=bg;ctx.fillRect(0,0,E.W,E.H);ctx.fillStyle='#ffffff1c';for(let i=0;i<s.board.length;i++)if(E.legal(i)){const p=E.pos(i);ctx.beginPath();ctx.arc(p.x,p.y,2,0,Math.PI*2);ctx.fill()}
 ctx.strokeStyle='#f8bac0';ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(0,409);ctx.lineTo(E.W,409);ctx.stroke();ctx.setLineDash([]);
 if(!a.blocked&&!busy){const t=E.trace(s,aim),path=t.points;ctx.strokeStyle=armed?'#ffe7a4':'#ffffffa8';ctx.lineWidth=2;ctx.setLineDash([3,8]);ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.setLineDash([]);if(t.target>=0){const p=E.pos(t.target);ctx.beginPath();ctx.arc(p.x,p.y,E.R-2,0,Math.PI*2);ctx.strokeStyle='#fff9';ctx.stroke()}}
 s.board.forEach((c,i)=>{if(c>=0){const p=E.pos(i);bubble(p.x,p.y,c)}});
 particles.forEach(p=>{const age=Math.min(1,(performance.now()-p.at)/420);ctx.globalAlpha=1-age;ctx.fillStyle=palette[p.color];ctx.beginPath();ctx.arc(p.x+p.dx*age,p.y+p.dy*age+(p.drop?220*age*age:0),Math.max(1,(1-age)*p.r),0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
 if(flight){bubble(flight.x,flight.y,flight.color,18);if(flight.burst){ctx.strokeStyle='#ffe7a4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(flight.x,flight.y,20,0,Math.PI*2);ctx.stroke()}}
 ctx.fillStyle='#d9cdef';ctx.beginPath();ctx.arc(E.ORIGIN.x,E.ORIGIN.y,29,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8c79c8';ctx.beginPath();ctx.ellipse(E.ORIGIN.x,E.ORIGIN.y+17,26,11,0,0,Math.PI*2);ctx.fill();if(!flight){bubble(E.ORIGIN.x,E.ORIGIN.y,s.current,19);if(armed){ctx.strokeStyle='#ffe7a4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(E.ORIGIN.x,E.ORIGIN.y,22,0,Math.PI*2);ctx.stroke()}}bubble(284,500,s.next,13);ctx.fillStyle='#f4eafa';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('NEXT',284,528);ctx.textAlign='left';
}
function shoot(a){
 if(a.blocked||busy)return;const angle=aim,burst=armed,serial=drawSerial,t=E.trace(a.data,angle),path=t.points;
 const lengths=[0];for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y));
 const duration=reduced()?0:Math.max(110,Math.min(420,lengths.at(-1)/1.65)),start=performance.now();busy=true;armed=false;flight={...path[0],color:a.data.current,burst};C.controls(a);
 function impact(){if(serial!==drawSerial)return;flight=null;busy=false;const result=E.shot(a.data,angle,burst);if(!result){draw(a);C.controls(a);return}
 const now=performance.now();if(!reduced())for(const v of result.removed||[]){const p=E.pos(v.i);for(let j=0;j<(v.drop?1:5);j++)particles.push({...p,color:v.color,drop:v.drop,at:now,r:v.drop?12:4,dx:Math.cos(j*1.26)*35,dy:v.drop?18:Math.sin(j*1.26)*35})}
 a.commit(result.burst?'Star burst! '+result.popped+' cleared · '+result.dropped+' dropped':result.popped?'Pop! '+result.popped+' matched'+(result.dropped?' · '+result.dropped+' dropped':'')+(a.data.combo>1?' · '+a.data.combo+'× combo!':''):'Keep matching colors.');a.beep(result.popped?650:420);
 if(a.data.status!=='playing')a.finish(a.data.status);
 function animatePop(){if(serial!==drawSerial)return;particles=particles.filter(p=>performance.now()-p.at<420);draw(a);if(particles.length&&!busy)raf=requestAnimationFrame(animatePop)}if(particles.length)raf=requestAnimationFrame(animatePop);
 }
 function tick(now){if(serial!==drawSerial)return;const progress=duration?Math.min(1,(now-start)/duration):1;if(progress===1){impact();return}const pos=progress*lengths.at(-1);let i=1;while(i<lengths.length-1&&lengths[i]<pos)i++;const f=(pos-lengths[i-1])/Math.max(.001,lengths[i]-lengths[i-1]);flight.x=path[i-1].x+(path[i].x-path[i-1].x)*f;flight.y=path[i-1].y+(path[i].y-path[i-1].y)*f;particles=particles.filter(p=>now-p.at<420);draw(a);raf=requestAnimationFrame(tick)}
 cancelAnimationFrame(raf);if(duration===0)impact();else raf=requestAnimationFrame(tick)
 }
const C={id:'bubbles',title:'Bubble Shooter',defaultMode:'classic',modes,
 create:(m,seed)=>{const p=S.get('little-arcade-bubbles-v1',{}),level=m==='classic'?Math.min(100,p.unlocked||1):m==='daily'?25:1;return E.create(m==='classic'?'bubble-stage-'+level:seed,level,m)},
 valid:r=>{const s=r.data;return s?.version===1&&s.status==='playing'&&Array.isArray(s.board)&&s.board.length===E.ROWS*E.COLS&&s.board.every(v=>Number.isInteger(v)&&v>=-1&&v<6)&&!r.pending},
 startText:()=> 'Aim at the matching color. Tap or click the field to shoot.',
 summary:r=>r.data.score.toLocaleString()+' points · '+remain(r.data)+' bubbles',
 stats:(r,t)=>({values:[r.data.score.toLocaleString(),r.mode==='relaxed'||r.mode==='endless'?'∞':Math.max(0,r.data.budget-r.data.shots),U.format(t)],percent:100*(1-remain(r.data)/Math.max(r.data.initial,remain(r.data)))}),
 record(p,r,t,event){const old=p.best[r.mode]||0;let change=false;if(r.data.score>old){p.best[r.mode]=r.data.score;change=true}if(event==='won'&&r.mode==='classic'){p.unlocked=Math.min(100,Math.max(p.unlocked||1,r.data.level+1));change=true}return change},
 bestText:(p,r)=>(p.best[r.mode]||0).toLocaleString()+' points'+(r.mode==='classic'?' · Stage '+(p.unlocked||1):''),
 outcome(r,event,t){const s=r.data,won=event==='won';return{won,continue:false,stars:s.shots<=s.initial?3:2,coins:12+Math.min(15,Math.floor(s.score/300)),title:won?'Field cleared!':r.mode==='endless'?'Great run!':'Out of room or shots',details:s.score.toLocaleString()+' points · '+s.shots+' shots · '+U.format(t),message:won?(r.mode==='classic'&&s.level<100?'Next stage unlocked!':'Amazing work!'):'Try again and aim for bigger clusters.'}},
 build(a){const board=a.$('board');aim=0;cancelAnimationFrame(raf);flight=null;busy=false;armed=false;pointer=null;particles=[];drawSerial++;ctx=board.getContext('2d');function point(e){const b=board.getBoundingClientRect(),x=(e.clientX-b.left)*E.W/b.width,y=(e.clientY-b.top)*E.H/b.height;if(y>=E.ORIGIN.y-12)return false;aim=Math.max(-1.27,Math.min(1.27,Math.atan2(x-E.ORIGIN.x,E.ORIGIN.y-y)));draw(a);return true}
 board.onpointermove=e=>{if(!a.blocked&&!busy)point(e)};board.onpointerdown=e=>{if(e.button!==0||a.blocked||busy)return;e.preventDefault();if(point(e)){pointer=e.pointerId;try{board.setPointerCapture(e.pointerId)}catch{}}};board.onpointerup=e=>{if(pointer!==e.pointerId)return;pointer=null;e.preventDefault();if(!busy&&!a.blocked&&point(e))shoot(a)};board.onpointercancel=()=>{pointer=null};board.onlostpointercapture=()=>{pointer=null};
 a.$('aimLeft').onclick=()=>{aim=Math.max(-1.27,aim-.1);draw(a)};a.$('aimRight').onclick=()=>{aim=Math.min(1.27,aim+.1);draw(a)};a.$('fire').onclick=()=>shoot(a);a.$('swap').onclick=()=>{if(!a.blocked&&!busy){E.swap(a.data);a.commit('Bubbles swapped.',false)}};
 a.$('burst').onclick=()=>{if(a.blocked||busy||a.round.mode==='daily'||(a.data.charge||0)<3)return;armed=!armed;C.controls(a);draw(a)};
 board.onkeydown=e=>{if(busy||a.blocked)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();aim=Math.max(-1.27,Math.min(1.27,aim+(e.key==='ArrowLeft'?-.1:.1)));draw(a)}else if(e.key===' '||e.key==='Enter'){e.preventDefault();shoot(a)}};
 },
 draw(a){draw(a);a.$('bloomCount').textContent=(a.round.mode==='classic'?'Stage '+a.data.level+' / 100':a.round.mode==='endless'?'Wave '+a.data.wave:'Bubbles remaining: '+remain(a.data))+' · Best combo '+a.data.bestCombo;},
 controls(a){for(const id of ['fire','aimLeft','aimRight','swap'])a.$(id).disabled=a.blocked||busy;const charge=a.round.mode==='daily'?0:Math.min(3,a.data.charge||0);a.$('burstFill').style.width=(charge/3*100)+'%';a.$('burst').disabled=a.blocked||busy||charge<3;a.$('burst').setAttribute('aria-pressed',String(armed));a.$('burst').textContent=armed?'✦ Armed':'✦ Arm';a.$('burstText').textContent=a.round.mode==='daily'?'Off in Daily mode':armed?'Next shot clears neighbors':charge===3?'Ready! Arm your next shot.':charge+'/3 groups popped';a.$('again').textContent=a.round.mode==='classic'&&a.data.status==='won'&&a.data.level<100?'Next stage':'Play again'}
};
window.ArcadeAction.mount(C);
})();
