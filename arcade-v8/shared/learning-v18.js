/* Original learning activities; no imported question banks. */
(function(g){
'use strict';const E=g.EducationEngine;
const levels={1:'Foundation · Grades 2–3',2:'Developing · Grades 4–5',3:'Advanced · Grades 6–8'};
const languageLevels={1:'Beginner · Grades 1–3',2:'Elementary · Grades 4–5',3:'Intermediate · Grades 6–8',4:'Upper intermediate · Grades 9–12',5:'Advanced · Adult ESL'};
const modes={practice:{name:'Practice',short:'Choose level and topic',desc:'Ten questions with explanations. Learn at your own pace.',icon:'✿',color:'green'},challenge:{name:'Mastery Challenge',short:'20 questions',desc:'Build confidence with a longer set of twenty questions.',icon:'✦',color:'purple'},review:{name:'Mistake Review',short:'Retry saved misses',desc:'Review missed questions or practice a fresh round.',icon:'↻',color:'blue'},daily:{name:'Daily Challenge',short:'10 shared questions',desc:'A new deterministic mixed quiz each UTC day.',icon:'☼',color:'orange'}};
function question(level,category,prompt,answer,others,explanation,visual){let options=[String(answer),...others.map(String)];if(options.length!==4||new Set(options).size!==4)throw Error('Duplicate choices: '+prompt+' '+options);return {level:String(level),category,prompt,answer:String(answer),options,explanation,...(visual?{visual}: {})}}
function gcd(a,b){while(b){[a,b]=[b,a%b]}return Math.abs(a)||1}
function frac(a,b){if(b<0){a=-a;b=-b}let d=gcd(a,b);a/=d;b/=d;return b===1?String(a):a+'/'+b}
function alternatives(answer,items){return [...new Set(items.map(String))].filter(x=>x!==String(answer)).slice(0,3)}
function fBank(){const bank=[],add=(...a)=>bank.push(question(...a));
 for(let l=1;l<=3;l++){
  let max=[0,8,12,16][l];for(let d=3;d<=max;d++)for(let n=1;n<d;n++){
   const a=n+'/'+d;
   add(l,'Visual fractions','What fraction of the bar is shaded?',a,alternatives(a,[(d-n)+'/'+d,(n+1)+'/'+d,n+'/'+(d+1),d+'/'+n,(n-1)+'/'+d]),n+' of '+d+' equal parts are shaded.',{n,d});
   let k=l+1,answer=(n*k)+'/'+(d*k);
   add(l,'Equivalent fractions','Which fraction is equivalent to '+a+'?',answer,[(n*k+1)+'/'+(d*k),(n*k)+'/'+(d*k+1),(n*k+2)+'/'+(d*k)],'Multiply both numerator and denominator by '+k+': '+answer+'.');
   if(n+1<d){add(l,'Compare fractions','Which fraction is largest?',(n+1)+'/'+d,[a,n+'/'+(d+1),n+'/'+(d+2)],'With equal denominators, the larger numerator gives the larger fraction; increasing the denominator alone makes a positive fraction smaller.')}
   let b=Math.max(1,d-n-1),sum=frac(n+b,d),diff=frac(n-b,d);
   add(l,'Add & subtract','Calculate '+a+' + '+b+'/'+d+'.',sum,alternatives(sum,[frac(n+b,d*2),frac(n-b,d),frac(n+b+1,d),frac(n+b+2,d)]),'Add the numerators and keep the common denominator: '+frac(n+b,d)+'.');
   if(l>=2){add(l,'Add & subtract','Calculate '+a+' − '+b+'/'+d+'.',diff,alternatives(diff,[frac(n+b,d),frac(n-b+1,d),frac(n-b-1,d),frac(n-b+2,d)]),'Subtract the numerators, then simplify: '+diff+'.');
    let product=frac(n*b,d*(d+1));add(l,'Multiply & divide','Calculate '+a+' × '+b+'/'+(d+1)+'.',product,alternatives(product,[frac(n+b,d*(d+1)),frac(n*b,d+d+1),frac(n*b+1,d*(d+1)),frac(n*b+2,d*(d+1))]),'Multiply numerators and denominators, then simplify: '+product+'.');
    let div=frac(n*(d+1),d*b);add(l,'Multiply & divide','Calculate '+a+' ÷ '+b+'/'+(d+1)+'.',div,alternatives(div,[product,frac(n*b,d*(d+1)+1),frac(n*(d+1)+1,d*b),frac(n*(d+1)+2,d*b)]),'Multiply by the reciprocal of the second fraction: '+div+'.');
   }
  }
  for(let d of [2,4,5,10,20,25,50,100].slice(0,l===1?4:l===2?6:8))for(let n=1;n<d;n++){
   let decimal=String(n/d),percent=String(n/d*100).replace(/(\.\d{1,8})\d+$/,'$1')+'%';percent=(Math.round(n/d*10000)/100)+'%';
   add(l,'Decimals & percentages','Write '+n+'/'+d+' as a decimal.',decimal,alternatives(decimal,[String(n/d/10),String(n/d*10),String((n+1)/d),String((n+2)/d)]),'Divide '+n+' by '+d+' to get '+decimal+'.');
   add(l,'Decimals & percentages','Write '+n+'/'+d+' as a percentage.',percent,alternatives(percent,[Math.round(n/d*1000)/100+'%',Math.round(n/d*100000)/100+'%',Math.round((n+1)/d*10000)/100+'%',Math.round((n+2)/d*10000)/100+'%']),'Multiply the decimal '+decimal+' by 100 to get '+percent+'.');
  }
 }return bank}
const grammar=[];
function gr(l,t,p,a,b,c,d,e){grammar.push(question(l,t,p,a,[b,c,d],e))}
const subjects=['Mia','Leo','The dog','My sister','The teacher','A rabbit','Our neighbor','The robot','The bird','My uncle','The team captain','A gardener'];
const verbs=[['walk','walks','walked','walking','to the park'],['read','reads','read','reading','a story'],['play','plays','played','playing','outside'],['wash','washes','washed','washing','the dishes'],['carry','carries','carried','carrying','a bag'],['watch','watches','watched','watching','a movie'],['study','studies','studied','studying','English'],['build','builds','built','building','a model']];
for(let i=0;i<subjects.length;i++)for(let j=0;j<verbs.length;j++){let s=subjects[i],[base,third,past,ing,obj]=verbs[j];gr(1,'Verbs & agreement',s+' ___ '+obj+' every day. (Present simple)',third,base,ing,'will '+ing,'A singular third-person subject takes the present-tense form '+third+'.');if(past!==base)gr(2,'Tenses',s+' ___ '+obj+' yesterday.',past,third,ing,'will '+base,'Yesterday indicates a completed past action.')}
const nouns=['apple','orange','umbrella','egg','elephant','artist','animal','idea','island','owl','book','cat','desk','flower','garden','pencil','window','tree','robot','university','hour','honest person','yellow balloon','one-time event'];
for(const [i,n] of nouns.entries()){let an=i<10||n==='hour'||n==='honest person';gr(1,'Articles & nouns','Choose the indefinite article: ___ '+n+'.',an?'an':'a',an?'a':'an','some','many','Use '+(an?'an':'a')+' before the '+(an?'vowel':'consonant')+' sound at the beginning of '+n+'.')}
const pronouns=[['Mia and I','We','She','He','They'],['My brother','He','We','They','It'],['My aunt','She','He','We','It'],['The books','They','It','He','She'],['The lamp','It','We','She','They']];
for(const [s,a,...opts] of pronouns)for(const ending of ['are here','came early','will leave soon','need attention']){let end=ending;if(a==='He'||a==='She'||a==='It'){if(end==='are here')end='is here';if(end==='need attention')end='needs attention'}gr(1,'Pronouns','Replace the subject with a pronoun: '+s+' '+end+'.',a,...opts,a+' is the matching subject pronoun.')}
const prep=[['The ball is ___ the box; the lid is closed.','inside','at','to','between'],['The picture hangs ___ the wall.','on','into','at','between'],['We will meet ___ noon.','at','in','on','from'],['She was born ___ July.','in','on','at','to'],['The meeting is ___ Monday.','on','at','in','from'],['He walked ___ the room through the doorway.','into','on','at','between'],['The bridge goes ___ the river.','over','in','at','from'],['I am interested ___ science.','in','on','at','to'],['The gift is ___ you.','for','at','on','into'],['The train travels ___ Paris to Lyon.','from','on','at','into']];
for(const [p,a,b,c,d] of prep)gr(2,'Prepositions',p,a,b,c,d,'In this context, '+a+' expresses the intended relationship.');
const plural=[['child','children','childs','childes','childrens'],['mouse','mice','mouses','mousees','mices'],['person','people','personsies','persones','peopleses'],['tooth','teeth','tooths','toothes','teeths'],['foot','feet','foots','feets','footes'],['city','cities','citys','cityes','citis'],['leaf','leaves','leafsies','leafes','leavs'],['knife','knives','knifes','knifees','knivs']];
for(let [n,a,b,c,d] of plural)gr(2,'Articles & nouns','Choose the standard plural of '+n+'.',a,b,c,d,'The usual plural of '+n+' is '+a+'.');
for(let i=0;i<subjects.length;i++)for(let [base,third,past,ing,obj] of verbs.slice(0,6)){gr(3,'Tenses',subjects[i]+' has been ___ '+obj+' for an hour.',ing,base,third,'to '+base,'The present perfect continuous uses has been + the -ing form.');gr(4,'Conditionals','If '+subjects[i]+' had had more time, '+subjects[i]+' would have ___ '+obj+'.',base==='read'?'read':past,third,ing,'to '+base,'A third conditional uses would have + past participle.')}
const fixed=[
[3,'Pronouns','The person ___ called you left a message.','who','which','where','when','Use who for the person acting as subject.'],
[3,'Pronouns','This is the book ___ cover is blue.','whose','who','whom','where','Whose indicates possession.'],
[3,'Verbs & agreement','Neither of the two answers ___ correct.','is','be','being','will being','Neither takes a singular verb in this formal sentence.'],
[3,'Verbs & agreement','The list of ingredients ___ on the table.','is','are being','be','being','List is the singular subject.'],
[3,'Punctuation','Choose the correctly punctuated greeting.','Hello, Mia!','Hello Mia!','Hello; Mia!','Hello: Mia!','Use a comma to separate a direct address.'],
[3,'Punctuation','Choose the correctly punctuated possessive for one dog.','The dog’s bowl','The dogs bowl','The dogs’ bowl','The dog bowl’s','A single possessor takes apostrophe-s.'],
[4,'Conditionals','If I ___ you, I would apologize. (Formal hypothetical)','were','am','will be','being','Were is the traditional subjunctive for a hypothetical.'],
[4,'Conditionals','Had we left earlier, we ___ the train.','would have caught','will caught','would catching','had catch','Inversion replaces if in the past unreal conditional.'],
[4,'Sentence structure','Which is a complete sentence?','Although it rained, we played.','Although it rained.','Because we played.','While the rain.','A dependent clause needs an independent clause.'],
[4,'Sentence structure','Choose the parallel list.','She likes reading, swimming, and cycling.','She likes reading, swim, and cycling.','She likes to reads, swimming, and cycle.','She likes read, swimming, and cycling.','Parallel items use the same grammatical form.'],
[4,'Punctuation','Choose the standard semicolon use.','It was late; we went home.','It was; late we went home.','It; was late we went home.','It was late we; went home.','A semicolon may join two related independent clauses.'],
[5,'Verbs & agreement','The committee recommends that the report ___ revised.','be','is being','been','being','The mandative subjunctive uses the base form be.'],
[5,'Verbs & agreement','Not only ___ the experiment fail, but it also damaged the sensor.','did','was','has been','is','Not only at the beginning triggers auxiliary inversion.'],
[5,'Sentence structure','Choose the sentence without a dangling modifier.','Walking home, I saw the moon.','Walking home, the moon appeared.','Walking home, the road was wet.','Walking home, a light flickered.','The subject I performs the action walking.'],
[5,'Conditionals','Were the temperature to drop, the liquid ___ freeze.','would','had','has','was','Formal conditional inversion uses would in the result.'],
[5,'Tenses','By next June, she ___ the course.','will have completed','has completing','had complete','will completed','Future perfect describes completion before a future point.'],
[5,'Prepositions','The decision was contingent ___ approval.','on','at','with','from','Contingent on means dependent on.'],
[5,'Punctuation','Choose the sentence with a colon introducing a list.','Bring three things: paper, pens, and water.','Bring: three things paper, pens and water.','Bring three: things paper, pens and water.','Bring three things paper: pens and water.','A colon follows a complete introductory clause.'],
];
for(const a of fixed)gr(...a);
// Advanced original sentence templates, with explicit formal cues.
for(const s of subjects){gr(5,'Verbs & agreement','It is essential that '+s+' ___ present. (Formal subjunctive)','be','being','been','will being','After essential that, the formal mandative subjunctive uses the bare verb.');gr(5,'Tenses','By tomorrow, '+s+' ___ the task.','will have finished','will finishing','has finish','had finishing','Future perfect marks completion before a future time.')}
const comparisons=[['small','smaller','smallest'],['tall','taller','tallest'],['bright','brighter','brightest'],['cold','colder','coldest'],['fast','faster','fastest'],['large','larger','largest'],['nice','nicer','nicest'],['wide','wider','widest'],['heavy','heavier','heaviest'],['happy','happier','happiest'],['easy','easier','easiest'],['busy','busier','busiest']];
for(const [base,comp,sup] of comparisons){gr(2,'Comparatives & superlatives','Choose the comparative form of '+base+'.',comp,base,sup,'most '+base,'Use the comparative form for comparing two things.');gr(2,'Comparatives & superlatives','Choose the superlative form of '+base+'.',sup,base,comp,'more '+base,'Use the superlative form to identify the highest degree.')}
const passive=[['painted','the fence'],['washed','the car'],['fixed','the bicycle'],['opened','the door'],['cleaned','the room'],['delivered','the parcel'],['printed','the report'],['closed','the gate']];
for(const [verb,obj] of passive){gr(3,'Active & passive voice','Choose the passive sentence: The workers '+verb+' '+obj+'.',obj[0].toUpperCase()+obj.slice(1)+' was '+verb+' by the workers.','The workers were '+verb+' '+obj+'.',obj[0].toUpperCase()+obj.slice(1)+' '+verb+' the workers.','The workers '+verb+' '+obj+'.','In passive voice, the object becomes the subject and uses was + past participle.')}
const vocabRaw=`
1|happy|glad|sad|Feeling pleasure or joy
1|large|big|small|Taking up much space
1|quick|fast|slow|Moving with little delay
1|quiet|silent|noisy|Making very little sound
1|clean|tidy|dirty|Free from dirt
1|begin|start|finish|To do the first part
1|near|close|far|A short distance away
1|kind|caring|cruel|Considerate toward others
1|strong|powerful|weak|Able to exert much force
1|empty|vacant|full|Containing nothing
1|warm|heated|cold|Having a comfortably high temperature
1|soft|gentle|hard|Not firm or stiff
1|inside|within|outside|In the interior of something
1|bright|shining|dim|Giving off much light
1|easy|simple|difficult|Requiring little effort
1|young|youthful|old|Having lived a short time
1|wet|damp|dry|Covered with moisture
1|brave|courageous|fearful|Ready to face danger
1|tall|lofty|short|Of great height
1|early|ahead of time|late|Before the expected time
2|ancient|old|modern|Dating from a very distant past
2|generous|giving|stingy|Willing to share with others
2|narrow|slim|wide|Limited in width
2|polite|courteous|rude|Showing good manners
2|rare|uncommon|common|Not often found
2|fragile|delicate|sturdy|Easily broken
2|rapid|swift|sluggish|Happening very quickly
2|honest|truthful|dishonest|Telling the truth
2|eager|keen|reluctant|Very willing to do something
2|calm|peaceful|agitated|Free from agitation
2|ordinary|usual|extraordinary|Not special or unusual
2|vacant|unoccupied|occupied|Not being used
2|rough|uneven|smooth|Having an irregular surface
2|major|important|minor|Of greater importance
2|dull|boring|exciting|Not interesting
2|abundant|plentiful|scarce|Present in large quantities
2|simple|uncomplicated|complex|Easy to understand
2|permit|allow|forbid|To give permission
2|expand|enlarge|shrink|To increase in size
2|repair|mend|damage|To restore something broken
3|resilient|adaptable|fragile|Able to recover after difficulties
3|precise|exact|approximate|Accurate in detail
3|conceal|hide|reveal|To keep something out of sight
3|timid|shy|bold|Lacking courage in social situations
3|diverse|varied|uniform|Containing many different kinds
3|genuine|authentic|fake|Real rather than imitation
3|optional|elective|required|Not compulsory
3|cautious|careful|reckless|Taking care to avoid danger
3|temporary|short-lived|permanent|Lasting only a limited time
3|vague|unclear|specific|Not expressed in definite terms
3|optimistic|hopeful|pessimistic|Expecting favorable outcomes
3|scarce|limited|abundant|Insufficient or in short supply
3|beneficial|helpful|harmful|Having a positive effect
3|accurate|correct|inaccurate|Free from errors
3|consistent|steady|erratic|Remaining similar over time
3|complex|intricate|simple|Having many connected parts
3|visible|observable|invisible|Able to be seen
3|neglect|disregard|attend to|To fail to give needed care
3|frequent|regular|rare|Occurring often
3|sincere|genuine|insincere|Expressing real feelings
4|meticulous|painstaking|careless|Very attentive to detail
4|ambiguous|equivocal|unambiguous|Open to more than one interpretation
4|coherent|logical|incoherent|Forming a clear connected whole
4|pragmatic|practical|idealistic|Concerned with realistic solutions
4|obsolete|outdated|current|No longer in use
4|conspicuous|noticeable|inconspicuous|Standing out clearly
4|alleviate|ease|aggravate|To make suffering or a problem less severe
4|endorse|approve|oppose|To express public support
4|arbitrary|capricious|reasoned|Based on personal whim rather than reason
4|subtle|understated|obvious|Not immediately apparent
4|impartial|unbiased|biased|Not favoring one side unfairly
4|versatile|adaptable|inflexible|Able to perform many functions
4|credible|believable|implausible|Worthy of belief
4|inherent|intrinsic|extrinsic|Naturally part of something
4|tentative|provisional|definite|Not yet final
4|detrimental|damaging|beneficial|Causing harm
4|profound|deep|superficial|Having great depth of meaning
4|consolidate|combine|separate|To unite parts into a stronger whole
4|dispute|contest|accept|To challenge a claim
4|fluctuate|vary|stabilize|To change irregularly
5|ephemeral|fleeting|lasting|Existing for a very brief time
5|ubiquitous|omnipresent|rare|Found everywhere
5|lucid|clear|obscure|Easy to understand
5|stringent|strict|lenient|Demanding exact compliance
5|equanimity|composure|agitation|Mental calmness under pressure
5|magnanimous|forgiving|petty|Generous toward a rival or someone who has wronged you
5|perfunctory|mechanical|thorough|Done with little care or interest
5|ostentatious|showy|modest|Designed to impress through display
5|reticent|reserved|talkative|Unwilling to reveal thoughts
5|intransigent|unyielding|flexible|Unwilling to change a position
5|assiduous|diligent|negligent|Showing persistent careful effort
5|sagacious|wise|foolish|Showing good judgment
5|immutable|unchangeable|mutable|Incapable of being changed
5|anomalous|atypical|typical|Departing from what is expected
5|benevolent|charitable|malevolent|Intending good toward others
5|cogent|convincing|unpersuasive|Clear and compelling in reasoning
5|salient|prominent|trivial|Especially noticeable or important
5|exacerbate|worsen|mitigate|To make an existing problem worse
5|rectify|correct|worsen|To put something right
5|scrupulous|conscientious|careless|Careful to act accurately and ethically
`.trim().split('\n').map(x=>x.split('|'));
// Additional vocabulary across five learning bands.
const extraVocab=`
1|tiny|small|huge|Very small in size
1|brave|courageous|fearful|Ready to face danger
1|gentle|mild|harsh|Showing a light or careful touch
1|fresh|new|stale|Recently made or gathered
1|wide|broad|narrow|Having a large distance from side to side
1|simple|easy|complex|Not difficult to understand
2|ancient|old|modern|From the distant past
2|repair|mend|damage|To restore something broken
2|gather|collect|scatter|To bring things together
2|generous|giving|selfish|Willing to share with others
2|swift|rapid|slow|Moving very quickly
2|fragile|delicate|durable|Easily broken
3|accurate|precise|inaccurate|Correct and free from error
3|reluctant|hesitant|eager|Unwilling or unsure about doing something
3|scarce|rare|abundant|Available in small quantities
3|expand|enlarge|shrink|To increase in size
3|genuine|authentic|fake|Real rather than an imitation
3|transparent|clear|opaque|Allowing light to pass through
4|coherent|logical|incoherent|Clear and consistently organized
4|provisional|temporary|permanent|Arranged for the time being
4|resilient|adaptable|vulnerable|Able to recover after difficulty
4|meticulous|careful|careless|Paying close attention to detail
4|ambiguous|unclear|explicit|Having more than one possible interpretation
4|prudent|sensible|reckless|Showing good judgment about risks
5|ubiquitous|widespread|rare|Present in many places
5|concise|brief|verbose|Expressing meaning in few words
5|tenacious|persistent|yielding|Holding firmly to a goal
5|impartial|unbiased|biased|Not favoring one side unfairly
5|plausible|believable|implausible|Appearing reasonable or possible
5|lucid|clear|obscure|Easy to understand
`.trim().split('\n').map(x=>x.split('|'));
vocabRaw.push(...extraVocab);
const vocab=[];for(const [l,w,s,a,d] of vocabRaw){const peers=vocabRaw.filter(r=>r[0]===l&&r[1]!==w),rng={rng:E.hash(w)},other=E.shuffle(rng,peers);const distract=(answer,idx)=>alternatives(answer,other.map(r=>r[idx]).filter(v=>v!==s&&v!==a&&v!==w));vocab.push(question(l,'Synonyms','Which word is closest in meaning to “'+w+'”?',s,distract(s,2),w+' and '+s+' have similar meanings. '+d+'.'));vocab.push(question(l,'Antonyms','Which word is closest to the opposite of “'+w+'”?',a,distract(a,3),a+' contrasts with '+w+'. '+d+'.'));vocab.push(question(l,'Definitions','Which definition best matches “'+w+'”?',d,distract(d,4),w+': '+d+'.'))}
function bankFor(all,mode,cfg,seed){let pool=all.filter(q=>(cfg.level==='all'||q.level===cfg.level)&&(cfg.topic==='all'||q.category===cfg.topic));if(mode==='daily'){const rs={rng:E.hash(seed)},groups=[...new Set(all.map(q=>q.level))];return groups.flatMap(l=>E.shuffle(rs,all.filter(q=>q.level===l)).slice(0,Math.ceil(10/groups.length)))}if(!pool.length)pool=all.filter(q=>cfg.level==='all'||q.level===cfg.level);return pool.length?pool:all}
const fractions=fBank(),topics=a=>({all:'All topics',...Object.fromEntries([...new Set(a.map(q=>q.category))].map(x=>[x,x]))});
const unique=a=>[...new Map(a.map(q=>[q.level+'|'+q.category+'|'+q.prompt+'|'+q.answer,q])).values()];
const datasets={fractions:unique(fractions),grammar:unique(grammar),vocabulary:unique(vocab)};
function mount(id){const all=datasets[id],title={fractions:'Fraction Lab',grammar:'Grammar Quest',vocabulary:'Vocabulary Builder'}[id];g.EducationQuiz.mount({id,title,type:'multiple',defaultMode:'practice',modes,review:true,defaults:{level:'all',topic:'all'},settings:{level:{label:'Difficulty',values:{all:'All levels',...(id==='fractions'?levels:languageLevels)}},topic:{label:'Topic',values:topics(all)}},count:m=>m==='challenge'?20:10,bank:(m,c,s)=>bankFor(all,m,c,s)})}
g.LearningV18={mount,datasets,gcd,frac};
})(window);
