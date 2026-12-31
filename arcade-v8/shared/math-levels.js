(function(g){
const E=g.EducationEngine,I=E.integer;
const levels=['Kindergarten','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Expert'];
const topics=[
['count','compare','add','subtract'],['add','subtract','compare'],['add','subtract','compare'],['multiply','divide','add','subtract'],['multiply','divide','add','subtract','fractions'],['decimals','fractions','multiply','divide'],['percent','negative','ratio','decimals','fractions'],['algebra','powers','negative','percent','ratio'],['algebra','powers','roots','percent','ratio'],['add','subtract','multiply','divide','percent','algebra','roots','decimals','powers']];
const names={mixed:'Mixed practice',count:'Counting',compare:'Compare numbers',add:'Addition',subtract:'Subtraction',multiply:'Multiplication',divide:'Division',fractions:'Fractions',decimals:'Decimals',percent:'Percentages',negative:'Negative numbers',ratio:'Ratios',algebra:'Algebra',powers:'Exponents',roots:'Square roots'};
function generate(s){
let l=s.level,t=s.operation==='mixed'?topics[l][I(s,0,topics[l].length-1)]:s.operation,a,b,answer,prompt,explanation;
const cap=[10,20,100,100,1000,1000,1000,1000,1000,10000][l],factor=[5,5,10,10,20,30,40,40,50,99][l];
switch(t){
case 'count': a=I(s,1,10);prompt='Count: '+Array(a).fill('●').join(' ');answer=a;explanation='There are '+a+' dots.';break;
case 'compare': a=I(s,0,cap);b=I(s,0,cap);prompt=a+' ? '+b;answer=a>b?'>':a<b?'<':'=';explanation=a+' '+answer+' '+b;break;
case 'add': a=I(s,0,cap);b=I(s,0,l<=2?cap-a:cap);answer=a+b;prompt=a+' + '+b+' = ?';break;
case 'subtract': a=I(s,0,cap);b=I(s,0,a);answer=a-b;prompt=a+' − '+b+' = ?';break;
case 'multiply': a=I(s,2,factor);b=I(s,2,l<=4?12:factor);answer=a*b;prompt=a+' × '+b+' = ?';break;
case 'divide': b=I(s,2,factor);answer=I(s,2,l<=4?12:factor);prompt=b*answer+' ÷ '+b+' = ?';break;
case 'fractions': b=I(s,2,12);a=I(s,1,b-1);{let c=I(s,1,b-1);answer=(a+c)/b;prompt=a+'/'+b+' + '+c+'/'+b+' = ?';explanation='Add numerators: '+(a+c)+'/'+b+'. Equivalent fractions or decimals work.';}break;
case 'decimals': a=I(s,1,999);b=I(s,1,999);answer=(a+b)/100;prompt=(a/100).toFixed(2)+' + '+(b/100).toFixed(2)+' = ?';break;
case 'percent': a=[5,10,15,20,25,30,40,50,75][I(s,0,8)];b=I(s,2,30)*20;answer=a*b/100;prompt=a+'% of '+b+' = ?';explanation=b+' × '+a+' ÷ 100 = '+answer;break;
case 'negative': a=I(s,-30,10);b=I(s,-30,30);answer=a+b;prompt='('+a+') + ('+b+') = ?';break;
case 'ratio': a=I(s,2,12);b=I(s,2,12);{let c=I(s,2,10);prompt=a+' : '+b+' = '+a*c+' : ?';answer=b*c;explanation='Multiply both parts by '+c+'.';}break;
case 'algebra': a=I(s,2,12);b=I(s,1,30);answer=I(s,-10,30);prompt=a+'x + '+b+' = '+(a*answer+b)+'. x = ?';explanation='Subtract '+b+', then divide by '+a+'. x = '+answer;break;
case 'powers': a=I(s,2,l===9?15:10);b=I(s,2,3);answer=a**b;prompt=a+(b===2?'²':'³')+' = ?';break;
case 'roots': a=I(s,2,l===9?40:20);answer=a;prompt='√'+a*a+' = ?';break;
}
return {prompt,answer,topic:t,explanation:explanation||prompt.replace('?',String(answer))};
}
function create(seed,level=3,operation='mixed',review=[]){level=Math.max(0,Math.min(9,Number(level)||0));if(!topics[level].includes(operation))operation='mixed';let s={rng:E.hash(seed),level,operation,correct:0,wrong:0,skipped:0,streak:0,bestStreak:0,score:0,history:[],review:review.slice(0,10)};s.question=s.review.shift()||generate(s);return s}
function parse(v){v=String(v).trim();if(/^[<>=]$/.test(v))return v;if(/^[-+]?\d+\s*\/\s*[-+]?\d+$/.test(v)){const [a,b]=v.split('/').map(Number);return b?a/b:NaN}return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v):NaN}
function grade(s,v,skip){const q=s.question,n=parse(v);const ok=!skip&&(typeof q.answer==='string'?n===q.answer:typeof n==='number'&&Math.abs(n-q.answer)<1e-8);if(ok){s.correct++;s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak);s.score+=10+Math.min(5,s.streak-1)*2}else{s[skip?'skipped':'wrong']++;s.streak=0}const row={...q,given:skip?null:v,ok,skip};s.history.push(row);s.question=s.review.shift()||generate(s);return row}
g.MathLevels={levels,topics,names,generate,create,parse,grade};
})(window);
