/* Shared deterministic generators and scoring for the learning arcade. */
(function(g){
'use strict';
function hash(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0||1}
function random(s){let n=s.rng>>>0||1;n^=n<<13;n^=n>>>17;n^=n<<5;s.rng=n>>>0;return s.rng/4294967296}
function shuffle(s,list){list=list.slice();for(let i=list.length-1;i>0;i--){let j=Math.floor(random(s)*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
const integer=(s,min,max)=>min+Math.floor(random(s)*(max-min+1));
function mathQuestion(s,operation,difficulty){const ops=['add','subtract','multiply','divide'];let op=operation==='mixed'?ops[integer(s,0,3)]:operation;let cap=[10,50,150][difficulty],factor=[5,12,20][difficulty],a,b,answer,sign;
 if(op==='add'){a=integer(s,1,cap);b=integer(s,1,cap);answer=a+b;sign='+'}
 else if(op==='subtract'){a=integer(s,1,cap);b=integer(s,0,a);answer=a-b;sign='−'}
 else if(op==='multiply'){a=integer(s,1,factor);b=integer(s,1,factor);answer=a*b;sign='×'}
 else{b=integer(s,1,factor);answer=integer(s,1,factor);a=b*answer;sign='÷'}
 return {a,b,sign,answer,op}
}
function createMath(seed,operation='mixed',difficulty=1){let s={rng:hash(seed),operation,difficulty,correct:0,wrong:0,skipped:0,streak:0,bestStreak:0,score:0,history:[],question:null};s.question=mathQuestion(s,operation,difficulty);return s}
function gradeMath(s,value,skip=false){let q=s.question,ok=!skip&&Number(value)===q.answer&&String(value).trim()!=='';if(skip){s.skipped++;s.streak=0}else if(ok){s.correct++;s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak);s.score+=10+Math.min(5,s.streak-1)*2}else{s.wrong++;s.streak=0}const row={...q,given:skip?null:Number(value),ok,skip};s.history.push(row);s.question=mathQuestion(s,s.operation,s.difficulty);return row}
function makeQuiz(seed,bank,count=10){const s={rng:hash(seed),questions:[],index:0,answers:[],correct:0,hints:0};s.questions=shuffle(s,bank).slice(0,count).map(q=>({...q,options:q.options?shuffle(s,[...q.options]):undefined}));return s}
function gradeQuiz(s,value){let q=s.questions[s.index];if(!q||s.answers.length!==s.index)return null;const normalized=String(value).trim().toLowerCase();const ok=[q.answer,...(q.acceptable||[])].some(x=>String(x).trim().toLowerCase()===normalized);s.answers.push({given:String(value),ok});if(ok)s.correct++;return {ok,q}}
function nextQuiz(s){if(s.answers.length!==s.index+1)return false;s.index++;return true}
const api={hash,random,shuffle,integer,mathQuestion,createMath,gradeMath,makeQuiz,gradeQuiz,nextQuiz};if(typeof module!=='undefined')module.exports=api;else g.EducationEngine=api
})(typeof window!=='undefined'?window:globalThis);
