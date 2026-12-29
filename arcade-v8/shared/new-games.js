window.ArcadeUtils=(()=>{
const day=()=>new Date().toISOString().slice(0,10);
function previousDay(date){const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
function streak(daily){let date=day(),n=0;if(!daily[date])date=previousDay(date);while(daily[date]){n++;date=previousDay(date)}return n}
function format(s){s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
let audio;
function beep(on,f=500,seconds=.07){if(!on)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audio ||= new C();if(audio.state==='suspended')audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+seconds);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+seconds)}catch{}}
async function share(title,text){const url=location.protocol.startsWith('http')?location.origin+location.pathname:'';if(navigator.share)try{await navigator.share({title,text,url:url||undefined});return true}catch(e){if(e.name==='AbortError')return false}try{await navigator.clipboard.writeText(text+(url?'\n'+url:''));return true}catch{window.prompt('Copy your result:',text+(url?'\n'+url:''));return false}}
return {day,streak,format,beep,share};
})();
