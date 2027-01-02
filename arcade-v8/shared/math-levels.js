(function(g){
const E=g.EducationEngine,I=E.integer;
const levels=['Kindergarten','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Expert'];
const topics=[
['count','compare','add','subtract'],['add','subtract','compare'],['add','subtract','compare'],['multiply','divide','add','subtract'],['multiply','divide','add','subtract','fractions'],['decimals','fractions','multiply','divide'],['percent','negative','ratio','decimals','fractions'],['algebra','powers','negative','percent','ratio'],['algebra','powers','roots','percent','ratio'],['add','subtract','multiply','divide','percent','algebra','roots','decimals','powers']];
for(const [l,extra] of [[0,['pattern']],[1,['pattern','time']],[2,['pattern','place','time','money']],[3,['place','time','money','perimeter']],[4,['place','money','perimeter','area']],[5,['area','volume','money']],[6,['area','volume','order']],[7,['area','order']],[8,['order','geometry']],[9,['order','geometry','volume']]])topics[l].push(...extra);
const names={pattern:'Number patterns',place:'Place value',time:'Elapsed time',money:'Money (cents)',perimeter:'Perimeter',area:'Area',volume:'Volume',order:'Order of operations',geometry:'Angles',mixed:'Mixed practice',count:'Counting',compare:'Compare numbers',add:'Addition',subtract:'Subtraction',multiply:'Multiplication',divide:'Division',fractions:'Fractions',decimals:'Decimals',percent:'Percentages',negative:'Negative numbers',ratio:'Ratios',algebra:'Algebra',powers:'Exponents',roots:'Square roots'};
function generate(s){
let l=s.level,t=s.operation==='mixed'?topics[l][I(s,0,topics[l].length-1)]:s.operation,a,b,answer,prompt,explanation;
const cap=[10,20,100,100,1000,1000,1000,1000,1000,10000][l],factor=[5,5,10,10,20,30,40,40,50,99][l];
switch(t){
case 'pattern': a=I(s,0,l<=1?8:40);b=I(s,1,l<=1?3:10);prompt=a+', '+(a+b)+', '+(a+2*b)+', ?';answer=a+3*b;explanation='Add '+b+' each time: '+answer+'.';break;
case 'place': a=I(s,1,9);b=I(s,0,9);{let c=I(s,0,9);prompt='Value of the hundreds digit in '+(a*100+b*10+c)+'?';answer=a*100;explanation='The first digit is in the hundreds place: '+answer+'.';}break;
case 'time': a=I(s,1,5);b=I(s,1,11)*5;prompt='Minutes in '+a+' hour'+(a===1?'':'s')+' and '+b+' minutes?';answer=60*a+b;explanation=a+' × 60 + '+b+' = '+answer+' minutes.';break;
case 'money': a=I(s,1,9)*25;b=I(s,1,9)*10;prompt='Add '+a+' cents and '+b+' cents.';answer=a+b;explanation='Add the cents: '+answer+'.';break;
case 'perimeter': a=I(s,2,15);b=I(s,2,15);prompt='Rectangle '+a+' cm by '+b+' cm. Perimeter in cm?';answer=2*(a+b);explanation='2 × ('+a+' + '+b+') = '+answer+'.';break;
case 'area': a=I(s,2,20);b=I(s,2,20);prompt='Rectangle '+a+' cm by '+b+' cm. Area in cm²?';answer=a*b;explanation='Length × width = '+answer+'.';break;
case 'volume': a=I(s,2,12);b=I(s,2,12);{const c=I(s,2,12);prompt='Box '+a+' × '+b+' × '+c+' cm. Volume in cm³?';answer=a*b*c;explanation='Length × width × height = '+answer+'.';}break;
case 'order': a=I(s,2,15);b=I(s,2,12);{const c=I(s,2,12);prompt=a+' + '+b+' × '+c+' = ?';answer=a+b*c;explanation='Multiply first, then add: '+answer+'.';}break;
case 'geometry': a=I(s,20,75);b=I(s,20,75);prompt='Triangle angles '+a+'° and '+b+'°. Third angle in degrees?';answer=180-a-b;explanation='Triangle angles sum to 180°: '+answer+'°.';break;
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
