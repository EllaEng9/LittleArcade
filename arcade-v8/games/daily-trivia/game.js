(function(){const E=window.EducationEngine,C=window.ArcadeCountries;
const levels={all:'All levels',kids:'Kids',junior:'Junior',teen:'Teen',adult:'Adult',genius:'Genius'};
const categories=['Science','Geography','Animals','History','Space','Sports','Movies & entertainment','Music & art','Technology','Human body','Food','Numbers & logic'];
const B=window.TriviaQuestions.map((q,i)=>{
 let category=q.category;
 if(category==='World')category='Geography';if(category==='Numbers')category='Numbers & logic';
 if(category==='Science'){if(/planet|Sun|orbit|daylight/.test(q.prompt))category='Space';else if(/organ|blood/.test(q.prompt))category='Human body'}
 if(category==='Culture')category=/sport|shuttlecock|puck|goalkeeper/.test(q.prompt)?'Sports':/game|board/.test(q.prompt)?'Numbers & logic':'Music & art';
 const originalLevels=[
 'junior','junior','teen','junior','junior','kids','junior','teen','junior','kids','teen','junior','teen','kids','teen','teen',
 'junior','junior','teen','kids','junior','junior','adult','adult','junior','junior','junior','teen','junior','adult','junior','junior',
 'junior','junior','junior','kids','junior','kids','junior','kids','junior','kids','junior','kids','teen','teen','genius','kids',
 'teen','teen','junior','kids','junior','teen','junior','junior','adult','junior','adult','junior','kids','kids','junior','junior',
 'junior','junior','kids','teen','junior','junior','junior','junior','junior','junior','junior','junior','kids','teen','kids','junior'];
 let level=originalLevels[i]||'junior';
 if(/trunk|web to catch|black-and-white stripes|hard outer covering|lays eggs|natural daylight|pumps blood|cannot fly/.test(q.prompt))level='kids';
 if(/chemical symbol|molten rock|atom|cetacean|capital|mountain range/.test(q.prompt.toLowerCase()))level='teen';
 return {...q,category,level}
}).concat(window.ExtraTrivia);
function push(category,level,prompt,answer,others,explanation){const options=[String(answer),...others.map(String)];if(new Set(options).size===4)B.push({category,level,prompt,answer:String(answer),options,explanation})}
const popular=new Set('CA US GB FR DE IT JP CN IN AU BR MX ES RU KR NZ EG'.split(' '));
const capitals=C.filter(c=>c.capital);
for(const f of capitals){const peers=capitals.filter(x=>x.code!==f.code&&x.capital!==f.capital),s={rng:E.hash(f.code+'-trivia')};
 const opts=E.shuffle(s,peers).slice(0,3),level=popular.has(f.code)?'junior':f.region==='Oceania'||f.region==='Africa'?'genius':'adult';
 push('Geography',level,'What is the capital of '+f.name+'?',f.capital,opts.map(x=>x.capital),f.capital+' is the capital of '+f.name+'.');
 push('Geography',level,'Which country has the capital '+f.capital+'?',f.name,opts.map(x=>x.name),f.capital+' is the capital of '+f.name+'.');
}
// Element names and symbols: stable factual pairs, two independent recall directions.
const elements='H:Hydrogen He:Helium Li:Lithium Be:Beryllium B:Boron C:Carbon N:Nitrogen O:Oxygen F:Fluorine Ne:Neon Na:Sodium Mg:Magnesium Al:Aluminium Si:Silicon P:Phosphorus S:Sulfur Cl:Chlorine Ar:Argon K:Potassium Ca:Calcium Sc:Scandium Ti:Titanium V:Vanadium Cr:Chromium Mn:Manganese Fe:Iron Co:Cobalt Ni:Nickel Cu:Copper Zn:Zinc Ga:Gallium Ge:Germanium As:Arsenic Se:Selenium Br:Bromine Kr:Krypton Rb:Rubidium Sr:Strontium Y:Yttrium Zr:Zirconium Nb:Niobium Mo:Molybdenum Tc:Technetium Ru:Ruthenium Rh:Rhodium Pd:Palladium Ag:Silver Cd:Cadmium In:Indium Sn:Tin Sb:Antimony Te:Tellurium I:Iodine Xe:Xenon Cs:Caesium Ba:Barium La:Lanthanum Ce:Cerium Pr:Praseodymium Nd:Neodymium Pm:Promethium Sm:Samarium Eu:Europium Gd:Gadolinium Tb:Terbium Dy:Dysprosium Ho:Holmium Er:Erbium Tm:Thulium Yb:Ytterbium Lu:Lutetium Hf:Hafnium Ta:Tantalum W:Tungsten Re:Rhenium Os:Osmium Ir:Iridium Pt:Platinum Au:Gold Hg:Mercury Tl:Thallium Pb:Lead Bi:Bismuth Po:Polonium At:Astatine Rn:Radon Fr:Francium Ra:Radium Ac:Actinium Th:Thorium Pa:Protactinium U:Uranium Np:Neptunium Pu:Plutonium Am:Americium Cm:Curium Bk:Berkelium Cf:Californium Es:Einsteinium Fm:Fermium Md:Mendelevium No:Nobelium Lr:Lawrencium Rf:Rutherfordium Db:Dubnium Sg:Seaborgium Bh:Bohrium Hs:Hassium Mt:Meitnerium Ds:Darmstadtium Rg:Roentgenium Cn:Copernicium Nh:Nihonium Fl:Flerovium Mc:Moscovium Lv:Livermorium Ts:Tennessine Og:Oganesson'.split(' ').map((x,i)=>{let [symbol,name]=x.split(':');return{symbol,name,number:i+1}});
for(const f of elements){const s={rng:E.hash(f.symbol)},opts=E.shuffle(s,elements.filter(x=>x!==f)).slice(0,3),level=f.number<=20?'teen':f.number<=56?'adult':'genius';
 push('Science',level,'What is the chemical symbol for '+f.name+'?',f.symbol,opts.map(x=>x.symbol),f.name+' has symbol '+f.symbol+' and atomic number '+f.number+'.');
 push('Science',level,'Which element has the symbol '+f.symbol+'?',f.name,opts.map(x=>x.name),f.symbol+' represents '+f.name+'.');
}
// Deterministic math and logic prompts, not duplicated identical question strings.
for(let n=2;n<=100;n++){
 const p=n*n;
 push('Numbers & logic',n<=10?'junior':n<=25?'teen':'adult','What is '+n+' squared?',p,[p+n,p-n,p+1],n+' × '+n+' = '+p+'.');
 push('Numbers & logic',n<=10?'junior':n<=25?'teen':'genius','What is the positive square root of '+p+'?',n,[n+1,n-1,n+2],n+' × '+n+' = '+p+'.');
}
for(let n=2;n<=60;n++){let seconds=n*60;push('Numbers & logic',n<=10?'kids':'junior','How many seconds are in '+n+' minutes?',seconds,[seconds+60,seconds-60,seconds+30],n+' × 60 = '+seconds+'.');}
for(let n=2;n<=40;n++){let val=n*25;push('Numbers & logic',n<=10?'teen':'adult','What is 25% of '+n*100+'?',val,[val+25,val-25,val+50],n*100+' ÷ 4 = '+val+'.');}
const uniq=[...new Map(B.map(q=>[q.prompt.toLowerCase(),q])).values()];
window.TriviaV15=uniq;
const practice=[...new Map([...uniq,...window.TriviaPracticeV27].map(q=>[q.prompt.toLowerCase(),q])).values()];
const modes={daily:{name:'Daily Trivia',short:'10 shared questions',desc:'A fresh, balanced mixed quiz every UTC day.',icon:'☼',color:'orange'},mixed:{name:'Practice Quiz',short:'Choose a level and topic',desc:'Practice general knowledge at your preferred level. Short topic banks include nearby levels.',icon:'✦',color:'purple'},review:{name:'Mistake Review',short:'Retry missed questions',desc:'Practice your saved misses, or a fresh quiz if none are saved.',icon:'↻',color:'green'}};
function bank(m,cfg,seed){if(m==='daily'){const s={rng:E.hash(seed)};return E.shuffle(s,categories).slice(0,10).map(c=>{let pool=practice.filter(q=>q.category===c);return pool[E.integer(s,0,pool.length-1)]})}
 let pool=cfg.category==='all'?practice:practice.filter(q=>q.category===cfg.category);
 if(cfg.level!=='all'){const exact=pool.filter(q=>q.level===cfg.level);const need=[10,20,30].includes(Number(cfg.roundLength))?Number(cfg.roundLength):10;if(exact.length>=need)return exact;const s={rng:E.hash(seed+'-nearby')};return [...exact,...E.shuffle(s,pool.filter(q=>q.level!==cfg.level)).slice(0,Math.max(0,need-exact.length))]}
 // For general mixed practice, sample a balanced bank from all categories.
 if(cfg.category==='all'){const s={rng:E.hash(seed)};return E.shuffle(s,categories).flatMap(c=>E.shuffle(s,practice.filter(q=>q.category===c)).slice(0,5))}
 return pool
}
window.EducationQuiz.mount({id:'trivia',title:'Daily Trivia',type:'multiple',defaultMode:'daily',modes,bank,review:true,defaults:{level:'all',category:'all'},settings:{level:{label:'Difficulty',values:levels},category:{label:'Topic',values:{all:'All topics',...Object.fromEntries(categories.map(c=>[c,c]))}}}})
})();
