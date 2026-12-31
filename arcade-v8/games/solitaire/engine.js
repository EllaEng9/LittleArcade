/* Original implementation of traditional Klondike patience rules. */
(function(g){
'use strict';
const SUITS=['♠','♥','♣','♦'],RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const rank=id=>id%13+1,suit=id=>Math.floor(id/13),red=id=>suit(id)%2===1;
function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0||1}
function rng(seed){let n=hash(seed);return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296}}
const copy=s=>JSON.parse(JSON.stringify(s));
function create(seed,draw=1,deck=null){if(!deck){deck=Array.from({length:52},(_,i)=>i);let r=rng(seed);for(let i=51;i>0;i--){let j=Math.floor(r()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}}else deck=deck.slice();const tableau=Array.from({length:7},(_,i)=>Array.from({length:i+1},(_,j)=>({id:deck.pop(),up:i===j})));return{tableau,stock:deck,waste:[],foundation:[[],[],[],[]],draw,moves:0,passes:0,status:'playing',seed}}
function cards(s,from){if(from.type==='waste')return s.waste.length?[s.waste.at(-1)]:[];if(from.type==='foundation'){let f=s.foundation[from.col];return f?.length?[f.at(-1)]:[]}if(from.type==='tableau'){let c=s.tableau[from.col];if(!c||!c[from.index]?.up)return[];let seq=c.slice(from.index);if(!seq.every((x,j)=>x.up&&(!j||rank(seq[j-1].id)===rank(x.id)+1&&red(seq[j-1].id)!==red(x.id))))return[];return seq.map(x=>x.id)}return[]}
function legal(s,from,to){if(s.status!=='playing'||from.type===to.type&&from.col===to.col)return false;const ids=cards(s,from);if(!ids.length)return false;const id=ids[0];if(to.type==='foundation')return ids.length===1&&suit(id)===to.col&&rank(id)===s.foundation[to.col].length+1;
if(to.type==='tableau'){const t=s.tableau[to.col];if(!t)return false;return t.length? t.at(-1).up&&rank(t.at(-1).id)===rank(id)+1&&red(t.at(-1).id)!==red(id):rank(id)===13}return false}
function move(s,from,to){if(!legal(s,from,to))return false;const ids=cards(s,from);if(from.type==='waste')s.waste.pop();else if(from.type==='foundation')s.foundation[from.col].pop();else{const c=s.tableau[from.col];c.splice(from.index);if(c.length)c.at(-1).up=true}
if(to.type==='foundation')s.foundation[to.col].push(ids[0]);else s.tableau[to.col].push(...ids.map(id=>({id,up:true})));s.moves++;if(s.foundation.every(f=>f.length===13))s.status='won';return true}
function draw(s){if(s.status!=='playing')return false;if(!s.stock.length){if(!s.waste.length)return false;s.stock=s.waste.reverse();s.waste=[];s.passes++}else for(let i=0;i<s.draw&&s.stock.length;i++)s.waste.push(s.stock.pop());s.moves++;return true}
function options(s,back=false){let out=[],sources=[{type:'waste'}];for(let c=0;c<7;c++)for(let i=0;i<s.tableau[c].length;i++)if(s.tableau[c][i].up)sources.push({type:'tableau',col:c,index:i});if(back)for(let c=0;c<4;c++)sources.push({type:'foundation',col:c});for(const f of sources){let ids=cards(s,f);if(!ids.length)continue;let to={type:'foundation',col:suit(ids[0])};if(legal(s,f,to))out.push({from:f,to,weight:100+(f.type==='tableau'&&f.index>0&&!s.tableau[f.col][f.index-1].up?20:0)});for(let c=0;c<7;c++){to={type:'tableau',col:c};if(!legal(s,f,to))continue;if(f.type==='tableau'&&f.index===0&&!s.tableau[c].length)continue;let w=f.type==='tableau'&&f.index>0&&!s.tableau[f.col][f.index-1].up?80:f.type==='waste'?30:f.type==='foundation'?-20:10;out.push({from:f,to,weight:w})}}
if(s.stock.length||s.waste.length)out.push({draw:true,weight:0});return out.sort((a,b)=>b.weight-a.weight)}
function step(s,o){return o.draw?draw(s):move(s,o.from,o.to)}
function key(s){return s.tableau.map(c=>c.map(x=>(x.up?'u':'d')+x.id).join(',')).join('|')+';'+s.stock.join(',')+';'+s.waste.join(',')+';'+s.foundation.map(f=>f.length).join(',')}
function hint(s){return options(s)[0]||null}
const api={SUITS,RANKS,rank,suit,red,copy,create,cards,legal,move,draw,options,step,key,hint};if(typeof module!=='undefined')module.exports=api;else g.SolitaireEngine=api
})(typeof window!=='undefined'?window:globalThis);
