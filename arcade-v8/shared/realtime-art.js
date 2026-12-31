/* Original geometric arcade artwork, rendered directly into the canvas. */
(function(g){
'use strict';
const E=g.RealEngine,TAU=Math.PI*2;
const palettes=[['#55eadc','#7c7dff','#ff83cd'],['#ffcf70','#ff886f','#72e9d8'],['#9c8bff','#e98cff','#63cfff'],['#70f3a2','#55bae7','#ffe1a1'],['#eaa7ff','#63e6e8','#fda2a7']];
const skins=['#64ffe0','#ffcf70','#ff94de','#b3a2ff','#8cddff'];
function poly(c,pts,fill,stroke,w=1){c.beginPath();for(let i=0;i<pts.length;i++)i?c.lineTo(...pts[i]):c.moveTo(...pts[i]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function circle(c,x,y,r,fill,stroke,w=1){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function line(c,x,y,x2,y2,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function label(c,t,x,y,size=12,color='#c2bddd',align='left'){c.font='700 '+size+'px system-ui,sans-serif';c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y)}
function bg(c,W,H,top,bottom){let gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,top);gr.addColorStop(1,bottom);c.fillStyle=gr;c.fillRect(0,0,W,H)}
function glow(c,color,blur=12){c.shadowColor=color;c.shadowBlur=blur}
function diamond(c,x,y,r,color){poly(c,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],color,'#fff8',1.3)}
function runner(c,s,skin){
 const W=E.HW,H=E.HH,G=E.GROUND,p=palettes[Math.floor((s.level-1)/10)%5],tone=skins[skin]||skins[0];
 bg(c,W,H,'#16172f','#35234f');
 // Layered skyline and glowing horizon, each form scrolls at a different speed.
 for(let i=0;i<46;i++){let x=((i*79-s.distance*.12)%W+W)%W,y=28+(i*67)%148;circle(c,x,y,i%9===0?2:1,i%5===0?p[0]:'#c3caef66')}
 c.save();c.globalAlpha=.22;circle(c,570,94,65,p[1]);circle(c,570,94,78,null,p[2],1);c.restore();
 for(let layer=0;layer<2;layer++){let base=G-9-layer*20,step=64+layer*21;for(let i=-1;i<14;i++){let scroll=s.distance*(.21+layer*.16),j=i+Math.floor(scroll/step),x=i*step-scroll%step;let h=26+((Math.abs(j*17+layer*11))%7)*15;c.fillStyle=layer?'#292248':'#24243e';c.fillRect(x,base-h,step-9,h+22);if(layer&&j%3===0){c.fillStyle='#c0a7ff29';c.fillRect(x+10,base-h+13,4,h/3)}}}
 // perspective floor
 c.fillStyle='#161a2f';c.fillRect(0,G,W,H-G);glow(c,p[0],8);line(c,0,G,W,G,p[0],2);c.shadowBlur=0;
 for(let i=-2;i<16;i++){let x=i*65-s.distance%65;line(c,x,G,x+(x-W/2)*.16,H,'#5c6ca03f')}
 for(let i=1;i<=5;i++){let y=G+((H-G)*i*i/25);line(c,0,y,W,y,'#61588958')}
 for(const o of s.objects){let x=o.x-s.distance;if(x<-70||x>W+70||o.hit)continue;
  if(o.kind==='hazard'||o.kind==='gate'){const h=o.h,w=o.w,color=o.kind==='gate'?p[2]:p[1];glow(c,color,13);poly(c,[[x,G],[x+4,G-h+8],[x+w*.5,G-h],[x+w-4,G-h+8],[x+w,G]],'#282244',color,2);c.shadowBlur=0;line(c,x+8,G-9,x+w-8,G-9,color,2);if(o.kind==='gate')label(c,'✦',x+w*.5,G-h/2+4,15,p[2],'center')}
  else if(o.kind==='gem'){glow(c,'#ffe08a',10);diamond(c,x,o.y,9,'#ffdf7e');c.shadowBlur=0}
  else{glow(c,p[0]);circle(c,x,o.y,12,'#244d5a',p[0],2);label(c,'+',x,o.y+5,15,p[0],'center');c.shadowBlur=0}
 }
 if(s.finish){let x=s.finish-s.distance;if(x<W+40){glow(c,p[0],18);line(c,x,G,x,87,p[0],4);c.shadowBlur=0;label(c,'FINISH',x-9,77,11,p[0],'right')}}
 // Player: faceted floating prism with an illuminated face.
 let x=E.PX,y=s.y-17;for(let i=5;i>=1;i--){c.globalAlpha=.09*(6-i);circle(c,x-i*9,y+i*1.6,11-i,tone)}c.globalAlpha=1;
 c.save();c.translate(x,y);c.rotate(clamp(s.vy/2200,-.22,.22));glow(c,tone,13);poly(c,[[-16,-6],[-8,-16],[9,-16],[17,-5],[17,9],[8,16],[-9,16],[-17,7]],'#252348',tone,2.5);c.shadowBlur=0;poly(c,[[-8,-12],[8,-12],[13,-5],[8,6],[-8,6],[-13,-5]],tone+'55');circle(c,-5,-1,2.7,'#fff');circle(c,5,-1,2.7,'#fff');line(c,-4,8,4,8,tone,2);c.restore();
 if(s.shield){glow(c,p[0],13);circle(c,x,y,24,null,p[0],2);c.shadowBlur=0}
 label(c,'SECTOR '+String(s.level).padStart(2,'0'),22,27,12,p[0]);label(c,'✦ '+s.coins,W-22,27,14,'#ffe29a','right');
 if(s.flash){c.fillStyle='rgba(255,120,140,'+(s.flash*.15)+')';c.fillRect(0,0,W,H)}
}
function clamp(n,a,b){return Math.min(b,Math.max(a,n))}
function galaxy(c,s,skin){
 const W=E.SW,H=E.SH,tone=skins[skin]||skins[0],p=palettes[Math.floor((s.level-1)/10)%5];bg(c,W,H,'#10142d','#24204a');
 // Planet and dust, drawn in a single palette.
 c.save();c.globalAlpha=.16;circle(c,530,92,68,p[1]);c.translate(530,92);c.rotate(-.26);c.scale(1,.36);circle(c,0,0,93,null,p[2],3);c.restore();
 for(let i=0;i<82;i++){let x=(i*83+97)%W,y=(i*67+s.t*(12+(i%3)*11))%H;circle(c,x,y,i%13===0?2:1,i%7===0?p[0]:'#b5c4fa80')}
 for(let i=0;i<8;i++){line(c,i*98-22,0,i*98+22,H,'#a8a0ff12')}
 for(const e of s.enemies){
  const boss=e.type==='boss',r=e.r,x=e.x,y=e.y,col=boss?'#ff9f82':e.type==='armor'?'#a591ff':'#ff87cb';
  glow(c,col,9);
  if(boss){poly(c,[[x-r,y],[x-r*.7,y-r*.7],[x-r*.24,y-r],[x+r*.24,y-r],[x+r*.7,y-r*.7],[x+r,y],[x+r*.65,y+r*.48],[x,y+r*.64],[x-r*.65,y+r*.48]],'#483050',col,2.4);circle(c,x,y-4,14,'#ffc4ac',col,2);for(let d of [-1,1])circle(c,x+d*22,y+4,5,col)}
  else{poly(c,[[x,y-r],[x+r,y-4],[x+r*.68,y+r*.75],[x,y+r*.45],[x-r*.68,y+r*.75],[x-r,y-4]],'#42294f',col,2);circle(c,x,y,5,col);line(c,x-r*.65,y+5,x-r*.9,y+12,col,2);line(c,x+r*.65,y+5,x+r*.9,y+12,col,2)}
  c.shadowBlur=0;if(e.hp<e.maxHp||boss){c.fillStyle='#604968';c.fillRect(x-r,y-r-9,r*2,4);c.fillStyle=col;c.fillRect(x-r,y-r-9,r*2*e.hp/e.maxHp,4)}
 }
 glow(c,tone,8);for(let b of s.bullets)line(c,b.x,b.y+7,b.x,b.y-5,tone,3);
 glow(c,'#ffd0a1',6);for(let b of s.shots)circle(c,b.x,b.y,4.5,'#ffb39e');c.shadowBlur=0;
 for(let d of s.drops){const color=d.type==='shield'?'#6be8ff':d.type==='spread'?'#f7b8ff':'#91f4a7';glow(c,color,12);circle(c,d.x,d.y,11,'#26334d',color,2);label(c,d.type==='shield'?'◇':d.type==='spread'?'✦':'+',d.x,d.y+5,15,color,'center');c.shadowBlur=0}
 let x=s.x,y=s.y;
 c.save();if(s.invul>0&&Math.floor(s.invul*8)%2===0)c.globalAlpha=.55;
 glow(c,tone,13);poly(c,[[x-18,y+10],[x-10,y-5],[x,y-23],[x+10,y-5],[x+18,y+10],[x+7,y+6],[x,y+12],[x-7,y+6]],'#28425f',tone,2.5);c.shadowBlur=0;poly(c,[[x,y-13],[x+5,y-3],[x,y+2],[x-5,y-3]],'#eefcff');poly(c,[[x-6,y+9],[x,y+22+Math.sin(s.t*30)*5],[x+6,y+9]],tone);c.restore();
 if(s.shield){glow(c,tone,10);circle(c,x,y,26,null,tone,2);c.shadowBlur=0}
 label(c,'SECTOR '+String(s.level).padStart(2,'0'),18,24,12,p[0]);label(c,'AUTO FIRE',W-18,24,11,'#a5a4d5','right');
 if(s.flash){c.fillStyle='rgba(255,120,140,'+(s.flash*.18)+')';c.fillRect(0,0,W,H)}
}
g.RealArt={runner,galaxy,skins};
})(window)
