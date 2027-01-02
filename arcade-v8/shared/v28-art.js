/* Hand-drawn vector shapes rendered on canvas, designed for Little Arcade. */
window.V28Art=(function(){
'use strict';
const W=800,H=450;
function rect(g,x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
function circle(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function poly(g,pts,c){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function line(g,x,y,a,b,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
function sky(g,a,b){const d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,a);d.addColorStop(1,b);rect(g,0,0,W,H,d)}
function cloud(g,x,y,k=1){oval(g,x,y,38*k,12*k,'#ffffffa8');circle(g,x-12*k,y-8*k,14*k,'#ffffffb8');circle(g,x+9*k,y-12*k,18*k,'#ffffffb8')}
function hills(g,t,colors){for(let i=0;i<2;i++){let pts=[[0,H]];for(let x=0;x<=W;x+=20)pts.push([x,185+i*80+Math.sin((x+t*(i+1)*.14)/90)*35+Math.cos((x+t*.1)/45)*11]);pts.push([W,H]);poly(g,pts,colors[i])}}
function palm(g,x,y,k){g.save();g.translate(x,y);g.scale(k,k);line(g,0,0,12,-73,'#a36b46',9);for(let i=0;i<5;i++){g.save();g.translate(12,-73);g.rotate((i-2)*.59);oval(g,0,-15,7,31,i%2?'#268b69':'#43b27a');g.restore()}circle(g,10,-65,5,'#704d35');g.restore()}
function fox(g,x,y,k=1,back=false,skin=0){g.save();g.translate(x,y);g.scale(k,k);let fur=['#e99147','#a49bdf','#e3c3a3'][skin]||'#e99147';oval(g,0,17,15,4,'#29394a35');oval(g,18,3,16,7,fur);oval(g,27,0,7,5,'#fff2d9');oval(g,0,5,12,13,fur);poly(g,[[-13,-4],[-11,-24],[0,-12]],fur);poly(g,[[13,-4],[11,-24],[0,-12]],fur);circle(g,0,-7,14,fur);if(!back){oval(g,0,-1,10,8,'#fff0d9');circle(g,-5,-9,2,'#3c3342');circle(g,5,-9,2,'#3c3342');circle(g,0,-3,2.5,'#593b42')}else{oval(g,0,7,8,9,'#fff2d9');}g.restore()}
function island(g,s){sky(g,'#68c5e5','#fef0c1');circle(g,690,65,39,'#ffeab2');cloud(g,135,66,1.4);cloud(g,480,90);rect(g,0,130,W,320,'#59c9c4');hills(g,s.distance,['#9edeb2','#60b68f']);poly(g,[[352,151],[448,151],[760,450],[40,450]],'#e9ce94');poly(g,[[365,151],[435,151],[678,450],[122,450]],'#fbdfab');for(let l=1;l<=2;l++)line(g,365+70*l/3,151,122+556*l/3,450,'#ffefcb',3);
 for(let i=0;i<9;i++){let t=((i*47-s.distance*.7)%423+423)%423/423;t=t*t;let y=155+t*300,w=54+t*344;palm(g,400-w-25*t,y,.12+t*.72);palm(g,400+w+25*t,y,.12+t*.58)}
 const projection=z=>{let t=1-z/250;t=Math.max(0,Math.min(1.05,t));let d=t*t;return{y:151+d*243,w:34+d*232,k:.12+d*.95}};
 for(const o of [...s.objects].reverse()){let z=o.z-s.distance;if(z<0||z>250)continue;let p=projection(z),x=400+(o.lane-1)*p.w*.75,y=p.y,k=p.k;g.save();g.translate(x,y);g.scale(k,k);if(o.type==='coin'){circle(g,0,-14,11,'#f8a333');circle(g,0,-14,8,'#fff3ab');line(g,-4,-14,4,-14,'#f6bd52',2)}else if(o.type==='rock'){poly(g,[[-22,0],[-16,-23],[2,-34],[20,-22],[27,0]],'#577d85');poly(g,[[-16,-23],[2,-34],[8,-12],[-12,-5]],'#80a9a5')}else{rect(g,-34,-17,68,23,'#9b633e',8);rect(g,-30,-13,62,5,'#d09b68',3);oval(g,29,-6,8,12,'#e8b77b')}g.restore()}
 let jump=s.jump?Math.sin(s.jump/.88*Math.PI)*84:0;oval(g,400+(s.visualLane-1)*174,403,27,9,'#695d4d44');if(!s.inv||Math.floor(s.inv*10)%2===0)fox(g,400+(s.visualLane-1)*174,375-jump,1.65,true,s.skin)
}
function truck(g,s){sky(g,'#a6d9f1','#fff1d6');circle(g,655,58,36,'#ffe4a2');cloud(g,160,65);cloud(g,515,83,1.2);hills(g,s.x,['#aabbdc','#99b9a6']);let cam=Math.max(0,s.x-210),pts=[[0,H]];for(let x=0;x<=W;x+=5)pts.push([x,V28.height(s,x+cam)]);pts.push([W,H]);poly(g,pts,'#996848');g.beginPath();for(let x=0;x<=W;x+=5){let y=V28.height(s,x+cam);if(!x)g.moveTo(x,y);else g.lineTo(x,y)}g.strokeStyle='#71a35a';g.lineWidth=11;g.stroke();for(let x=0;x<W;x+=29){let xx=x+cam%29;line(g,xx,V28.height(s,xx+cam)+18,xx+10,V28.height(s,xx+cam)+25,'#b98c65',3)}
 if(s.goal-cam<W){let x=s.goal-cam,y=V28.height(s,s.goal);line(g,x,y,x,y-90,'#fdfbf2',5);for(let i=0;i<4;i++)for(let j=0;j<3;j++)rect(g,x+i*12,y-90+j*12,12,12,(i+j)%2?'#403853':'#fff')}
 g.save();g.translate(s.x-cam,s.y);g.rotate(s.angle);if(!s.inv||Math.floor(s.inv*8)%2===0){rect(g,-38,-15,76,24,'#d66d4a',6);rect(g,-10,-37,37,25,'#ef9b62',6);rect(g,-5,-32,27,14,'#c8e7ed',4);rect(g,-36,-11,20,5,'#fbb66f',2);for(let x of [-25,27]){circle(g,x,15,17,'#3b3746');circle(g,x,15,9,'#72798b');circle(g,x,15,4,'#e5c9a5')}}g.restore();
}
function foxWorld(g,s){let theme=Math.floor((s.level-1)/4),pal=[['#b7e5d6','#f8e7bd','#a1c9a5','#77a88a','#739d55','#aa7951'],['#b5b9db','#f3d8c1','#9b9fbd','#777e9c','#927fa1','#655b78'],['#b9d9ef','#f8f7f2','#b4d2e1','#8fb3cb','#edf7fc','#809ab7']][theme];sky(g,pal[0],pal[1]);cloud(g,130,58);cloud(g,540,88);hills(g,s.x,pal.slice(2,4));let cam=Math.max(0,s.x-240);for(let i=0;i<18;i++){let x=i*105-(cam*.45%105),y=270+Math.sin(i*2)*20;line(g,x,y,x,y-86,'#526d6b',8);poly(g,[[x-35,y-20],[x,y-110],[x+35,y-20]],theme===2?'#b4d4df':'#608d80')}
 for(const p of s.platforms){let x=p.x-cam;if(x+p.w<0||x>W)continue;rect(g,x,p.y,p.w,80,pal[5],8);rect(g,x,p.y,p.w,13,pal[4],5);for(let i=12;i<p.w;i+=24)circle(g,x+i,p.y+30,3,'#ffffff25')}
 for(const p of s.spikes){let x=p.x-cam;poly(g,[[x,p.y+10],[x+7,p.y-12],[x+13,p.y+10],[x+18,p.y-12],[x+23,p.y+10]],'#645a77')}
 for(const a of s.gems)if(!a.done){let x=a.x-cam,y=a.y;poly(g,[[x,y-10],[x+9,y],[x,y+13],[x-9,y]],'#b575de');poly(g,[[x,y-10],[x,y+13],[x-9,y]],'#e5c1ff')}
 if(!s.hasKey){let x=s.key.x-cam,y=s.key.y;circle(g,x,y,8,'#f7be51');circle(g,x,y,3,'#a97d32');rect(g,x+5,y-2,17,4,'#f7be51');rect(g,x+16,y,4,7,'#f7be51')}
 let x=s.goal-cam;rect(g,x-21,317,42,65,'#6c6082',15);rect(g,x-15,323,30,59,s.hasKey?'#f8d77b':'#a39bb5',11);circle(g,x+7,354,3,'#625573');
 if(!s.inv||Math.floor(s.inv*9)%2===0){g.save();g.translate(s.x-cam,s.y);if(s.vx<0)g.scale(-1,1);fox(g,0,-4,1.1);g.restore()}
}
function ball(g,x,y,r=16){circle(g,x,y,r,'#ed8b47');g.save();g.translate(x,y);g.strokeStyle='#8e4c39';g.lineWidth=2;g.beginPath();g.arc(0,0,r-1,0,Math.PI*2);g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.restore()}
function basketball(g,s){sky(g,'#9fbbdb','#ffe6c5');circle(g,700,70,45,'#fff1c8');for(let i=0;i<11;i++){let x=i*81,ht=45+Math.sin(i*8)*35;rect(g,x,290-ht,65,ht,'#8798b4',3);for(let j=8;j<ht-7;j+=13)rect(g,x+9,290-ht+j,8,6,'#c6cfdd',1)}rect(g,0,290,W,160,'#bd8c7b');poly(g,[[0,345],[800,345],[800,450],[0,450]],'#ce9b84');line(g,0,345,800,345,'#f4d8bf',3);g.beginPath();g.ellipse(392,420,190,53,0,0,Math.PI*2);g.strokeStyle='#f3ddc8';g.lineWidth=3;g.stroke();
 let x=s.hoop,y=s.hoopY;rect(g,x+42,y-78,8,224,'#6c748c',3);rect(g,x-5,y-72,68,50,'#fcf6eb',4);g.strokeStyle='#be7770';g.lineWidth=3;g.strokeRect(x+13,y-52,29,29);for(let i=0;i<6;i++)line(g,x-31+i*12,y+3,x-18+i*7,y+39,'#eee7db',1.6);line(g,x-18,y+39,x+17,y+39,'#eee7db',2);if(!s.ball){let a=s.angle*Math.PI/180,v=s.power*8.7;for(let t=.1;t<1.9;t+=.10){let xx=108+Math.cos(a)*v*t,yy=365-Math.sin(a)*v*t+245*t*t;if(yy>440||xx>W)break;circle(g,xx,yy,3.5,'#fff6d6b0')}ball(g,108,365)}else ball(g,s.ball.x,s.ball.y);
 line(g,x-36,y,x+36,y,'#d65543',6)
}
function draw(g,s){g.clearRect(0,0,W,H);({ 'island-dash':island,'stunt-truck':truck,'fox-adventure':foxWorld,'basketball-challenge':basketball}[s.id])(g,s)}
return {draw}
})();
