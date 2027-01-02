(function(){
'use strict';
const $=id=>document.getElementById(id),cards=[...document.querySelectorAll('.learn-tile')];
function normalize(s){return s.toLowerCase().replace(/[–—]/g,'-').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim()}
function gradeFits(card,n){const g=card.querySelector('.learn-meta').textContent.split(' · ')[1];if(/All ages|Kids–adult/.test(g))return true;if(/Teen/.test(g))return n>=7;if(/^K/.test(g)){const max=Number(g.match(/–(\d+)/)?.[1]||0);return n<=max}const m=g.match(/Grades? (\d+)(?:–(\d+))?/);return !!m&&n>=Number(m[1])&&n<=Number(m[2]||m[1])}
function render(){let q=normalize($('learnSearch').value),subject=$('learnSubject').value;const grade=q.match(/\bgrade\s*(\d{1,2})\b/);if(grade)q=q.replace(grade[0],'').trim();let n=0;for(const c of cards){const data=normalize(c.dataset.search);const words=q.split(/\s+/).filter(Boolean);c.hidden=!(subject==='all'||c.dataset.subject===subject)||!!grade&&!gradeFits(c,Number(grade[1]))||!words.every(w=>data.includes(w));if(!c.hidden)n++}$('learnCount').textContent=n+' matching activities';$('learnEmpty').hidden=n!==0}
$('learnSearch').addEventListener('input',render);$('learnSubject').addEventListener('change',render);render();
const plans=[
 [['mathsprint','Math Sprint','math-sprint','daily'],['spelling','Spelling Challenge','spelling-challenge','daily'],['flags','Guess the Flag','guess-the-flag','daily']],
 [['fractions','Fraction Lab','fraction-lab','daily'],['grammar','Grammar Quest','grammar-quest','daily'],['trivia','Daily Trivia','daily-trivia','daily']],
 [['mathsprint','Math Sprint','math-sprint','daily'],['vocabulary','Vocabulary Builder','vocabulary-builder','daily'],['wordsearch','Word Search','word-search','daily&theme=animals']],
 [['fractions','Fraction Lab','fraction-lab','daily'],['spelling','Spelling Challenge','spelling-challenge','daily'],['trivia','Daily Trivia','daily-trivia','daily']],
 [['mathsprint','Math Sprint','math-sprint','daily'],['grammar','Grammar Quest','grammar-quest','daily'],['flags','Guess the Flag','guess-the-flag','daily']],
 [['fractions','Fraction Lab','fraction-lab','daily'],['vocabulary','Vocabulary Builder','vocabulary-builder','daily'],['wordsearch','Word Search','word-search','daily&theme=animals']]
];
function daily(){const now=new Date(),day=now.toISOString().slice(0,10),plan=plans[Math.floor(now.getTime()/86400000)%plans.length],log=window.ArcadeStorage.get('little-arcade-learning-days-v30',{})||{},done=log[day]||[];const count=plan.filter(p=>done.includes(p[0])).length;let streak=0;let d=Math.floor(now.getTime()/86400000)-(done.length?0:1);while(log[new Date(d*86400000).toISOString().slice(0,10)]?.length){streak++;d--} $('learnProgress').textContent=count+' of 3 activities completed today · '+streak+' day'+(streak===1?'':'s')+' learning streak';$('dailyPlan').replaceChildren(...plan.map(([id,title,slug,mode])=>{const a=document.createElement('a'),sub=document.createElement('small');a.href='../../games/'+slug+'/index.html?learn=1&mode='+mode;a.textContent=title;a.classList.toggle('done',done.includes(id));sub.textContent=done.includes(id)?'✓ Completed today':'Play daily challenge';a.append(sub);return a}))}
daily();window.addEventListener('pageshow',daily);window.addEventListener('storage',daily);
})();
