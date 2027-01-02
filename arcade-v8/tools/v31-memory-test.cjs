const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
function memory(stored=new Map()){
 let now=Date.now(),id=0,queue=new Map(),els={};
 class E{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.dataset={};this.handlers={};this.hidden=false;this.disabled=false;this.style={setProperty(){}};this.classes=new Set();this.classList={add:(...a)=>a.forEach(x=>this.classes.add(x)),remove:(...a)=>a.forEach(x=>this.classes.delete(x)),contains:x=>this.classes.has(x),toggle:(x,v)=>v?this.classes.add(x):this.classes.delete(x)}}
 set className(v){this.classes=new Set(v.split(' '))}get className(){return [...this.classes].join(' ')}
 append(...a){for(const x of a){this.children.push(x);x.parentNode=this}}replaceChildren(...a){this.children=[];this.append(...a)}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}click(){if(!this.disabled)this.handlers.click?.({})}remove(){}querySelector(sel){if(sel==='img')return this.img||(this.img=new E('img'));return null}}
 const html=fs.readFileSync(path.join(root,'games/memory-match/index.html'),'utf8');for(const [,name] of html.matchAll(/id="([^"]+)"/g))els[name]=new E();els.progressFill.parentNode=new E();
 const modes=[...html.matchAll(/data-mode="([^"]+)"/g)].map(([,m])=>{let e=new E('button');e.dataset.mode=m;return e});
 const doc={getElementById:k=>els[k],createElement:t=>new E(t),querySelectorAll:s=>s==='.mode'?modes:[],body:new E(),hidden:false};
 function schedule(f,ms,repeat){let n=++id;queue.set(n,{f,at:now+ms,ms,repeat});return n}
 function advance(ms){const end=now+ms;while(true){let v=[...queue].filter(([,x])=>x.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!v)break;const [k,t]=v;now=t.at;if(t.repeat)t.at+=t.ms;else queue.delete(k);t.f()}now=end}
 class D extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
 const ctx={document:doc,Date:D,Math,console,localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},setTimeout:(f,t)=>schedule(f,t,false),clearTimeout:k=>queue.delete(k),setInterval:(f,t)=>schedule(f,t,true),clearInterval:k=>queue.delete(k),matchMedia:()=>({matches:true}),addEventListener(){},AnimalArt:Array.from({length:18},(_,i)=>({name:'Animal '+i,src:'animal'+i})),ArcadeShare:{show(){}}};ctx.window=ctx;vm.createContext(ctx);
 for(const f of ['shared/storage.js','games/memory-match/game.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
 return{els,stored,ctx,advance,mode:m=>modes.find(x=>x.dataset.mode===m).click(),session:()=>ctx.ArcadeStorage.loadSession('memory')?.state,click:i=>els.board.children[i].click()}
}
let h=memory();h.mode('precision');assert.equal(h.els.hintBtn.disabled,true);assert.equal(h.els.extraLabel.textContent,'MOVES LEFT');h.click(0);let deck=h.session().deck;let other=deck.findIndex(v=>v!==deck[0]);h.click(other);h.advance(1000);let left=Number(h.els.extra.textContent);for(let n=0;n<left;n++){h.click(0);h.click(other);h.advance(1000)}assert.equal(h.els.resultTitle.textContent,'Out of moves!');h.els.restartBtn.click();assert.equal(h.els.result.hidden,true);
h.mode('switch');h.click(0);deck=h.session().deck;other=deck.findIndex((v,i)=>i!==0&&v===deck[0]);h.click(other);const after=h.session().deck;assert.equal(after.filter((v,i)=>v!==deck[i]).length,2);assert.equal(h.els.board.children.filter(b=>b.classList.contains('switch-mark')).length,2);assert.equal(h.els.hintBtn.disabled,true);h.advance(1200);assert.equal(h.els.hintBtn.disabled,false);
h=memory(h.stored);assert.equal(JSON.stringify(h.session().deck),JSON.stringify(after));assert.equal(h.session().matched,1);h.mode('adventure');assert.equal(h.els.levels.children.length,20);console.log('Precision move exhaustion, Switcheroo swap, cooldown, restore, and adventure level count verified');
