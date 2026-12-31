/* Local-only arcade storage, shared wallet and resumable sessions. */
(()=>{
'use strict';
// The bundled launcher owns the storage when embedded games can access it.
try{if(window.parent&&window.parent!==window&&window.parent.ArcadeStorage){window.ArcadeStorage=window.parent.ArcadeStorage;return}}catch{}
const memory=new Map(),keys=['little-arcade-memory-v2','little-arcade-block-v1','little-arcade-water-v1','little-arcade-word-v1'];
const walletKey='little-arcade-wallet-v1',recentKey='little-arcade-recent-v1';
function get(key,fallback){try{const raw=localStorage.getItem(key);return raw===null?(memory.has(key)?memory.get(key):fallback):JSON.parse(raw)}catch{return memory.has(key)?memory.get(key):fallback}}
function set(key,value){let serialized;try{serialized=JSON.stringify(value);memory.set(key,JSON.parse(serialized));localStorage.setItem(key,serialized);return true}catch{return false}}
let availability;
function available(){if(availability!==undefined)return availability;try{const k='little-arcade-probe';localStorage.setItem(k,'1');if(typeof localStorage.removeItem==='function')localStorage.removeItem(k);return availability=true}catch{return availability=false}}
function wallet(){let w=get(walletKey,null);if(!w||w.version!==1){const balance=keys.reduce((sum,key)=>sum+Math.max(0,Math.floor(Number((get(key,{})||{}).coins)||0)),0);w={version:1,balance};set(walletKey,w)}return Math.max(0,Math.floor(Number(w.balance)||0))}
function changeCoins(delta){const current=wallet(),next=Math.max(0,current+Math.trunc(Number(delta)||0));set(walletKey,{version:1,balance:next});return next}
// Accessors keep every game on the same balance. Legacy coins are migrated once.
function bindWallet(profile){wallet();Object.defineProperty(profile,'coins',{configurable:true,enumerable:false,get:wallet,set(value){changeCoins(Number(value)-wallet())}});return profile}
function touch(id){const list=get(recentKey,[]),now=Date.now();set(recentKey,[{id,at:now},...(Array.isArray(list)?list:[]).filter(x=>x.id!==id)].slice(0,28))}
const sessionKey=id=>'little-arcade-session-v1-'+id;
function loadSession(id){const value=get(sessionKey(id),null);if(!value||value.version!==1||!value.state)return null;if(value.state.mode==='daily'&&value.state.day!==new Date().toISOString().slice(0,10)){clearSession(id);return null}return value}
function saveSession(id,state,summary){const old=get(sessionKey(id),null),serialized=JSON.stringify(state);if(old&&JSON.stringify(old.state)===serialized&&old.summary===summary)return available();return set(sessionKey(id),{version:1,state,summary,updatedAt:Date.now()})}
function clearSession(id){return set(sessionKey(id),null)}
function recent(){return get(recentKey,[])}
function gameURL(win=window){try{const loc=win.location;if(/^https?:$/.test(loc.protocol)&&!['localhost','127.0.0.1','[::1]'].includes(loc.hostname))return loc.origin+loc.pathname+loc.search+loc.hash;if(win.parent&&win.parent!==win){const p=win.parent.location;if(/^https?:$/.test(p.protocol)&&!['localhost','127.0.0.1','[::1]'].includes(p.hostname))return p.href}}catch{}return ''}
function resultText(title,text,url){return 'Little Arcade · '+title+'\n'+text+'\nCan you beat my score?'+(url?'\n'+url:'')}
window.ArcadeStorage={get,set,available,wallet,changeCoins,bindWallet,touch,loadSession,saveSession,clearSession,recent,gameURL,resultText};
})();
