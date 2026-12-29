// No browser dependency: simulate DOM events and virtual time to exercise game logic.
// A separate Playwright smoke test checks actual browser rendering and behavior.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../games/memory-match');
let now=Date.parse('2026-12-29T12:00:00Z'),nextId=0,scheduled=new Map();
function schedule(fn,ms,repeat=false){const n=++nextId;scheduled.set(n,{fn,time:now+ms,ms,repeat});return n}
function advance(ms){const end=now+ms;while(true){let next=[...scheduled].filter(([,v])=>v.time<=end).sort((a,b)=>a[1].time-b[1].time)[0];if(!next)break;const [id,t]=next;now=t.time;if(t.repeat)t.time+=t.ms;else scheduled.delete(id);t.fn()}now=end}
class El{
 constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.dataset={};this.attributes={};this.hidden=false;this.disabled=false;this.textContent='';this.style={setProperty:(k,v)=>this.style[k]=v};this._classes=new Set();this.classList={add:(...a)=>a.forEach(x=>this._classes.add(x)),remove:(...a)=>a.forEach(x=>this._classes.delete(x)),contains:x=>this._classes.has(x),toggle:(x,v)=>{if(v===undefined)v=!this._classes.has(x);v?this._classes.add(x):this._classes.delete(x);return v}}}
 set className(x){this._classes=new Set(x.split(' ').filter(Boolean))}get className(){return [...this._classes].join(' ')}
 set innerHTML(x){this._html=x;if(x.includes('<img')){this.img=new El('img');this.children=[this.img]}}get innerHTML(){return this._html||''}
 setAttribute(k,v){this.attributes[k]=v}addEventListener(k,fn){this.listeners[k]=fn}
 click(){if(!this.disabled)this.listeners.click?.()}
 append(...a){for(const el of a){this.children.push(el);el.parentNode=this}}
 replaceChildren(...a){this.children=[];this.append(...a)}
 querySelector(s){if(s==='img')return this.img}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(e=>e!==this)}
}
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),els={};
for(const [,id] of html.matchAll(/id="([^"]+)"/g))els[id]=new El();
els.progressFill.parentNode=new El();
const modeButtons=['classic','time','survival','flash','daily','adventure'].map(mode=>{const b=new El('button');b.dataset.mode=mode;return b});
const values=new Map();
const document={getElementById:id=>els[id],createElement:t=>new El(t),querySelectorAll:q=>q==='.mode'?modeButtons:[],body:new El('body')};
class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
const ctx={document,Date:FakeDate,Math,console,matchMedia:()=>({matches:true}),setTimeout:(f,ms)=>schedule(f,ms),clearTimeout:id=>scheduled.delete(id),setInterval:(f,ms)=>schedule(f,ms,true),clearInterval:id=>scheduled.delete(id),localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},AnimalArt:Array.from({length:18},(_,i)=>({name:'animal '+i,src:'animal-'+i}))};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir,'../../shared/storage.js'),'utf8'),ctx);
const js=fs.readFileSync(path.join(dir,'game.js'),'utf8');vm.runInContext(js,ctx);
const cards=()=>els.board.children,deck=()=>cards().map(b=>b.children[0].img.src);
const mode=m=>modeButtons.find(b=>b.dataset.mode===m).click();
const difficulty=i=>els.difficulty.children[i].click();
const txt=id=>els[id].textContent;
const wrong=()=>{const d=deck();cards()[0].click();cards()[d.findIndex(x=>x!==d[0])].click()};
function matchAll(){const d=deck();for(let i=0;i<d.length;i++){if(cards()[i].disabled)continue;cards()[i].click();cards()[d.findIndex((x,j)=>x===d[i]&&j!==i)].click()}}
assert.equal(cards().length,16);assert.equal(new Set(deck()).size,8);
wrong();els.restartBtn.click();cards()[0].click();advance(900);assert.equal(cards().filter(b=>b.classList.contains('open')).length,1);assert.match(txt('status'),/twin/);
els.restartBtn.click();matchAll();assert.equal(txt('pairs'),'8/8');assert.equal(txt('wins'),'1 wins');assert.match(txt('resultTitle'),/Beautiful/);assert.ok(Number(txt('wallet'))>0);
const persisted=JSON.parse(values.get('little-arcade-memory-v2'));assert.equal(persisted.wins,1);assert.ok(persisted.best['classic-2']);
mode('daily');const daily=deck();assert.equal(els.hintBtn.disabled,true);matchAll();const coins=txt('wallet');els.restartBtn.click();assert.deepEqual(deck(),daily);matchAll();assert.equal(txt('wallet'),coins);assert.equal(txt('streak'),'1 days');
mode('adventure');assert.equal(cards().length,6);matchAll();assert.equal(txt('totalStars'),'3 / 30 stars');els.nextBtn.click();assert.equal(cards().length,12);
mode('flash');els.flashStart.click();assert.equal(cards().filter(b=>b.classList.contains('open')).length,16);mode('classic');cards()[0].click();advance(5500);assert.equal(cards().filter(b=>b.classList.contains('open')).length,1);
mode('flash');els.flashStart.click();advance(5000);assert.equal(cards().filter(b=>b.classList.contains('open')).length,0);matchAll();assert.match(txt('resultTitle'),/Beautiful/);
mode('classic');let before=Number(txt('wallet'));els.hintBtn.click();advance(1300);assert.equal(Number(txt('wallet')),before);els.hintBtn.click();advance(1300);assert.equal(Number(txt('wallet')),before-8);
mode('survival');difficulty(0);for(let i=0;i<3;i++){wrong();advance(850)}assert.equal(txt('resultTitle'),'Out of hearts!');
mode('time');cards()[0].click();advance(31000);assert.equal(txt('resultTitle'),'Time is up!');
mode('classic');difficulty(4);assert.equal(cards().length,36);assert.equal(new Set(deck()).size,18);
console.log('PASS: deck integrity, mismatch restart, completion, persistence, daily replay reward, streak, adventure unlock, flash preview and cancellation, hints, survival loss, time expiry, expert board.');
mode('classic');difficulty(1);let initial=deck();cards()[0].click();cards()[initial.findIndex((x,i)=>i&&x===initial[0])].click();const open=cards().findIndex(b=>!b.disabled);cards()[open].click();advance(2100);scheduled.clear();vm.runInContext(js,ctx);assert.deepEqual(deck(),initial);assert.equal(txt('pairs'),'1/6');assert.equal(cards().filter(b=>b.disabled).length,2);assert.equal(cards()[open].classList.contains('open'),true);assert.match(txt('status'),/restored/);assert.equal(txt('time'),'00:02');els.restartBtn.click();assert.equal(ctx.ArcadeStorage.loadSession('memory'),null);console.log('PASS: Memory Match restores full deck, matching pairs, open card and elapsed time; restart discards snapshot.');
