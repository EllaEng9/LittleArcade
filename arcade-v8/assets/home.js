(function(){
'use strict';
const S=window.ArcadeStorage,$=id=>document.getElementById(id),cards=[...document.querySelectorAll('.game-card')],key='little-arcade-favorites-v1';
const icons={memory:'🐾',blocks:'▦',water:'◒',words:'Aa',sudoku:'9',nonogram:'▧',merge:'2ⁿ',mines:'⚑',bubbles:'◉',wordsearch:'Aa',solitaire:'♠',pixelart:'✿',mathsprint:'×',spelling:'Aa',flags:'⚑',trivia:'?',neonhop:'◇',galaxy:'✦',snake:'●',racing:'▰',fractions:'¾',grammar:'Aa',vocabulary:'Aa',chess:'♟',mahjong:'◇',fruit:'●',tower:'▥',crossword:'Aa',match3:'✦',parking:'▰',freecell:'♣',wordguess:'Aa',numbermatch:'10',minigolf:'◉',rolling3d:'●',racing3d:'▰','island-dash':'☀','stunt-truck':'▰','fox-adventure':'✦','basketball-challenge':'●','little-cafe-tycoon':'☕','happy-fishing':'🎣','fashion-studio':'👗','my-little-pet':'🐾'};
const learning=new Set(["mathsprint", "spelling", "flags", "trivia", "fractions", "grammar", "vocabulary", "chess", "wordsearch", "words", "wordguess", "crossword", "numbermatch", "sudoku"]);
let filter='all';
function favorites(){const f=S.get(key,[]);return new Set(Array.isArray(f)?f:[])}
function metadata(card){const a=card.querySelector('a');return {id:card.dataset.id,url:a.getAttribute('href'),title:a.querySelector('h2').textContent,desc:a.querySelector('p').textContent}}
const byId=id=>cards.find(c=>c.dataset.id===id);
function renderCatalog(){
 const f=favorites(),q=$('searchGames').value.trim().toLowerCase().replace(/maths/g,'math').replace(/kindergarten/g,'grade 0');let count=0;
 for(const card of cards){const m=metadata(card),b=card.querySelector('.favorite'),isFav=f.has(m.id);b.textContent=isFav?'♥':'♡';b.setAttribute('aria-pressed',String(isFav));b.setAttribute('aria-label',(isFav?'Remove ':'Save ')+m.title+(isFav?' from favorites':' to favorites'));card.hidden=!(filter==='all'||filter==='favorites'&&isFav||card.dataset.category===filter||filter==='relaxing'&&['happy-fishing','my-little-pet','fashion-studio'].includes(m.id)||filter==='art'&&m.id==='fashion-studio'||filter==='action'&&card.dataset.category==='3d'||filter==='sports'&&['minigolf','racing','racing3d'].includes(m.id)||filter==='learning'&&learning.has(m.id))||!q.replace(/grade\s+(\d+)/g,'grade-$1').split(/\s+/).every(word=>word.startsWith('grade-')?new RegExp('(?:^| )grade '+word.slice(6)+'(?: |$)').test(card.dataset.search):card.dataset.search.includes(word));if(!card.hidden)count++}
 document.querySelectorAll('.filter').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
 $('gameCount').textContent=count+' '+(count===1?'game':'games');$('emptyState').hidden=count!==0;$('emptyTitle').textContent=filter==='favorites'&&!q?'No favorites yet':'No games found';$('emptyText').textContent=filter==='favorites'&&!q?'Tap the heart on any game to save it here.':'Try a different search or category.';
}
function chooseFilter(value,clear=false){filter=value;if(clear)$('searchGames').value='';renderCatalog()}
for(const card of cards){const b=card.querySelector('.favorite');b.onclick=()=>{const f=favorites(),id=card.dataset.id;if(f.has(id))f.delete(id);else f.add(id);S.set(key,[...f]);renderCatalog()}}
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>chooseFilter(b.dataset.filter));$('searchGames').addEventListener('input',renderCatalog);$('clearFilter').onclick=()=>chooseFilter('all',true);$('navFav').onclick=()=>{chooseFilter('favorites',true);$('catalog').scrollIntoView({behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
$('surprise').onclick=()=>{const choices=cards.filter(c=>!c.hidden);const list=choices.length?choices:cards;const card=list[Math.floor(Math.random()*list.length)];location.href=metadata(card).url};
function art(id,indices){for(const i of indices){const img=document.createElement('img');img.src=window.AnimalArt[i].src;img.alt='';$(id).append(img)}}
art('cover',[0,2,3]);art('heroAnimal',[0]);
function linkFor(id){const card=byId(id);return card?metadata(card):null}
function spotlight(){const day=Math.floor(Date.now()/86400000),m=metadata(cards[day%cards.length]);$('spotIcon').textContent=icons[m.id];$('spotTitle').textContent=m.title;$('spotText').textContent=m.desc+' A different featured game every day.';$('spotLink').href=m.url}
function renderHomeProgress(){
 $('homeCoins').textContent=S.wallet();$('storageNote').textContent=S.available()?'Progress and favorites are saved on this browser.':'Browser storage unavailable. Saved progress and favorites may be lost.';
 const resume=cards.map(card=>({m:metadata(card),session:S.loadSession(card.dataset.id)})).filter(x=>x.session).sort((a,b)=>b.session.updatedAt-a.session.updatedAt);
 $('continueCards').replaceChildren(...resume.map(({m,session})=>{const a=document.createElement('a'),icon=document.createElement('span'),info=document.createElement('span'),title=document.createElement('strong'),desc=document.createElement('small'),arrow=document.createElement('span');a.href=m.url;a.className='resume-card';icon.className='resume-icon';icon.textContent=icons[m.id];title.textContent=m.title;desc.textContent=session.summary;arrow.className='arrow';arrow.textContent='→';info.append(title,desc);a.append(icon,info,arrow);return a}));
 $('continueSection').hidden=!resume.length;
 const recent=S.recent().map(x=>linkFor(x.id)).filter(Boolean);$('recentCards').replaceChildren(...recent.map(m=>{const a=document.createElement('a');a.href=m.url;a.textContent=icons[m.id]+' '+m.title;return a}));$('recentSection').hidden=!recent.length;
 spotlight();renderCatalog()
}
window.renderHomeProgress=renderHomeProgress;renderHomeProgress();window.addEventListener('pageshow',renderHomeProgress);window.addEventListener('storage',renderHomeProgress);
})();
