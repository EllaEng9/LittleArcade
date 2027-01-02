const E=require('../shared/v28-engine'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm'),path=require('path');
const art={window:{},V28:E};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../shared/v28-art.js'),'utf8'),art);
for(const id of Object.keys(E.games)){
 const c=createCanvas(800,450),s=E.create(id);art.window.V28Art.draw(c.getContext('2d'),s);fs.writeFileSync(path.join(__dirname,'../assets',id+'-cover.png'),c.toBuffer('image/png'));
}
for(let l=1;l<=12;l++){
 let s=E.create('island-dash',l);
 for(let i=0;i<10000&&!s.over;i++){const o=s.objects.find(o=>!o.done&&o.type!=='coin'&&o.z>=s.distance);if(o&&o.z-s.distance<45){s.lane=(o.lane+1)%3}else{const c=s.objects.find(o=>!o.done&&o.type==='coin'&&o.z>=s.distance);if(c)s.lane=c.lane}E.step(s,1/60)}assert.ok(s.won);assert.ok(s.score>0)
 s=E.create('stunt-truck',l);let air=0;for(let i=0;i<10000&&!s.over;i++){let slope=Math.atan2(E.height(s,s.x+22)-E.height(s,s.x-22),44);if(!s.ground)air++;E.step(s,1/60,{right:true,up:!s.ground&&s.angle>slope+.08,down:!s.ground&&s.angle<slope-.08})}assert.ok(s.won&&air>0)
 s=E.create('fox-adventure',l);let target=0;for(let i=0;i<30000&&!s.over;i++){let p=s.platforms.findIndex(p=>s.x>=p.x-12&&s.x<=p.x+p.w+12&&Math.abs(s.y+15-p.y)<3);if(s.ground&&p>=0){let here=s.platforms[p];let spike=s.spikes.find(a=>a.x>s.x&&a.x-s.x<70&&Math.abs(s.y+15-a.y)<20);if(!s.hasKey&&s.key.x>=here.x&&s.key.x<here.x+here.w&&s.x>s.key.x+20){E.step(s,1/60,{left:true});continue}if(p<s.platforms.length-1&&(spike||here.x+here.w-s.x<22)){let next=s.platforms[p+1];target=next.x+45;E.press(s,'action')}else target=here.x+here.w-8;}let dir=target-s.x;E.step(s,1/60,{right:dir>11,left:dir< -11})}
 assert.ok(s.won,'fox '+l+' x '+s.x+' key '+s.hasKey+' lives '+s.lives);
 s=E.create('basketball-challenge',l);
 for(let i=0;i<14000&&!s.over;i++){if(!s.ball){let best;for(let p=45;p<=100;p++)for(let a=35;a<=75;a+=2){let v=p*8.7,rad=a*Math.PI/180,vy=-Math.sin(rad)*v,vx=Math.cos(rad)*v;let disc=vy*vy-2*490*(365-s.hoopY);if(disc<0)continue;let t=(-vy+Math.sqrt(disc))/490;let target=610+(l>2?Math.sin((s.elapsed+t)*(.62+l*.035))*Math.min(110,20+l*7):0),yy=190+(l>6?Math.sin((s.elapsed+t)*.8)*20:0);let x=108+vx*t,y=365+vy*t+245*t*t;let error=Math.abs(target-x)+Math.abs(yy-y);if(!best||error<best.error)best={a,p,error}}if(best){s.angle=best.a;s.power=best.p;E.press(s,'action')}}E.step(s,1/120)}assert.ok(s.won,'basketball '+l+' '+s.stat)
 console.log('PASS four campaign levels',l)
}
console.log('PASS 48 campaign levels; 4 PNG covers rendered by actual game drawing functions');
