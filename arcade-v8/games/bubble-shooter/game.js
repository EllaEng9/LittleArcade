(function(){
'use strict';
const E=window.BubbleEngine,S=window.ArcadeStorage,U=window.ArcadeUtils;
const modes={classic:{name:'Classic',short:'100 stages',desc:'Clear the field before your shots run out.',icon:'✦',color:'purple'},relaxed:{name:'Relaxed',short:'Unlimited shots',desc:'Take your time; keep bubbles above the danger line.',icon:'♡',color:'green'},endless:{name:'Endless',short:'Beat your score',desc:'Clear waves to unlock fresh bubble fields.',icon:'∞',color:'orange'},daily:{name:'Daily Challenge',short:'Same board today',desc:'A fresh shared challenge each UTC day.',icon:'☼',color:'blue'}};
const palette=['#e78baa','#74c8ab','#83bde9','#f2cb74','#a99ce8','#f4a584'],dark=['#bd567e','#339779','#4c8bb9','#bd8d35','#7961c6','#bd6b49'];
let aim=0,trail=null,ctx=null,drawSerial=0;
const remain=s=>s.board.filter(x=>x>=0).length;
function bubble(x,y,c,r=E.R){ctx.beginPath();ctx.arc(x,y,r-1,0,Math.PI*2);const grad=ctx.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);grad.addColorStop(0,'#fff');grad.addColorStop(.24,palette[c]);grad.addColorStop(1,dark[c]);ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=dark[c];ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#ffffff95';ctx.beginPath();ctx.ellipse(x-r*.29,y-r*.37,r*.23,r*.13,-.55,0,Math.PI*2);ctx.fill()}
function draw(a){if(!ctx)return;const s=a.data;ctx.clearRect(0,0,E.W,E.H);ctx.fillStyle='#f9f6ff';ctx.fillRect(0,0,E.W,E.H);ctx.fillStyle='#e9e1f7';for(let i=0;i<s.board.length;i++)if(E.legal(i)){const p=E.pos(i);ctx.beginPath();ctx.arc(p.x,p.y,2,0,Math.PI*2);ctx.fill()}
 ctx.strokeStyle='#d1a5b7';ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(0,409);ctx.lineTo(E.W,409);ctx.stroke();ctx.setLineDash([]);
 if(!a.blocked){const path=E.trace(s,aim).points;ctx.strokeStyle='#8069c880';ctx.lineWidth=2;ctx.setLineDash([4,7]);ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.setLineDash([])}
 s.board.forEach((c,i)=>{if(c>=0){const p=E.pos(i);bubble(p.x,p.y,c)}});
 if(trail){ctx.strokeStyle='#c29de4';ctx.lineWidth=4;ctx.beginPath();trail.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()}
 ctx.fillStyle='#d9cdef';ctx.beginPath();ctx.arc(E.ORIGIN.x,E.ORIGIN.y,29,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8c79c8';ctx.beginPath();ctx.ellipse(E.ORIGIN.x,E.ORIGIN.y+17,26,11,0,0,Math.PI*2);ctx.fill();bubble(E.ORIGIN.x,E.ORIGIN.y,s.current,19);bubble(284,500,s.next,13);ctx.fillStyle='#827497';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('NEXT',284,528);ctx.textAlign='left';
}
function shoot(a){if(a.blocked)return;const result=E.shot(a.data,aim);if(!result)return;trail=result.points;const serial=++drawSerial;a.commit(result.popped?'Pop! '+result.popped+' matched'+(result.dropped?' · '+result.dropped+' dropped':''):'Keep matching colors.');a.beep(result.popped?650:420);if(a.data.status!=='playing')a.finish(a.data.status);setTimeout(()=>{if(serial===drawSerial){trail=null;draw(a)}},150)}
const C={id:'bubbles',title:'Bubble Shooter',defaultMode:'classic',modes,
 create:(m,seed)=>{const p=S.get('little-arcade-bubbles-v1',{}),level=m==='classic'?Math.min(100,p.unlocked||1):m==='daily'?25:1;return E.create(m==='classic'?'bubble-stage-'+level:seed,level,m)},
 valid:r=>{const s=r.data;return s?.version===1&&s.status==='playing'&&Array.isArray(s.board)&&s.board.length===E.ROWS*E.COLS&&s.board.every(v=>Number.isInteger(v)&&v>=-1&&v<6)&&!r.pending},
 startText:()=> 'Aim at the matching color. Tap or click the field to shoot.',
 summary:r=>r.data.score.toLocaleString()+' points · '+remain(r.data)+' bubbles',
 stats:(r,t)=>({values:[r.data.score.toLocaleString(),r.mode==='relaxed'||r.mode==='endless'?'∞':Math.max(0,r.data.budget-r.data.shots),U.format(t)],percent:100*(1-remain(r.data)/Math.max(r.data.initial,remain(r.data)))}),
 record(p,r,t,event){const old=p.best[r.mode]||0;let change=false;if(r.data.score>old){p.best[r.mode]=r.data.score;change=true}if(event==='won'&&r.mode==='classic'){p.unlocked=Math.min(100,Math.max(p.unlocked||1,r.data.level+1));change=true}return change},
 bestText:(p,r)=>(p.best[r.mode]||0).toLocaleString()+' points'+(r.mode==='classic'?' · Stage '+(p.unlocked||1):''),
 outcome(r,event,t){const s=r.data,won=event==='won';return{won,continue:false,stars:s.shots<=s.initial?3:2,coins:12+Math.min(15,Math.floor(s.score/300)),title:won?'Field cleared!':r.mode==='endless'?'Great run!':'Out of room or shots',details:s.score.toLocaleString()+' points · '+s.shots+' shots · '+U.format(t),message:won?(r.mode==='classic'&&s.level<100?'Next stage unlocked!':'Amazing work!'):'Try again and aim for bigger clusters.'}},
 build(a){const board=a.$('board');aim=0;trail=null;drawSerial++;ctx=board.getContext('2d');function point(e){const b=board.getBoundingClientRect(),x=(e.clientX-b.left)*E.W/b.width,y=(e.clientY-b.top)*E.H/b.height;if(y>=E.ORIGIN.y-12)return false;aim=Math.max(-1.27,Math.min(1.27,Math.atan2(x-E.ORIGIN.x,E.ORIGIN.y-y)));draw(a);return true}
 board.onpointermove=e=>{if(!a.blocked)point(e)};board.onpointerdown=e=>{if(e.button!==0||a.blocked)return;e.preventDefault();if(point(e))shoot(a)};
 a.$('aimLeft').onclick=()=>{aim=Math.max(-1.27,aim-.1);draw(a)};a.$('aimRight').onclick=()=>{aim=Math.min(1.27,aim+.1);draw(a)};a.$('fire').onclick=()=>shoot(a);a.$('swap').onclick=()=>{if(!a.blocked){E.swap(a.data);a.commit('Bubbles swapped.',false)}};
 board.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();aim=Math.max(-1.27,Math.min(1.27,aim+(e.key==='ArrowLeft'?-.1:.1)));draw(a)}else if(e.key===' '||e.key==='Enter'){e.preventDefault();shoot(a)}};
 },
 draw(a){draw(a);a.$('bloomCount').textContent=(a.round.mode==='classic'?'Stage '+a.data.level+' / 100':a.round.mode==='endless'?'Wave '+a.data.wave:'Bubbles remaining: '+remain(a.data))+' · Best combo '+a.data.bestCombo;},
 controls(a){for(const id of ['fire','aimLeft','aimRight','swap'])a.$(id).disabled=a.blocked;a.$('again').textContent=a.round.mode==='classic'&&a.data.status==='won'&&a.data.level<100?'Next stage':'Play again'}
};
window.ArcadeAction.mount(C);
})();
