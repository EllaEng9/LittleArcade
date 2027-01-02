/* Deterministic original themed word-search generator. */
(function(g){
'use strict';
const THEMES={
 geography:'COUNTRY CAPITAL BORDER EQUATOR LATITUDE MAP ATLAS DESERT ISLAND CONTINENT REGION VALLEY OCEAN CITY COAST RIVER',
 mathematics:'NUMBER DIGIT SUM TOTAL ARRAY PRIME FACTOR FRACTION ANGLE CIRCLE SQUARE TRIANGLE RATIO DECIMAL PERCENT GRAPH AREA',
 reading:'AUTHOR STORY CHAPTER POEM VERSE TITLE THEME PLOT HERO READER NOVEL COMIC RHYME FICTION LANGUAGE SENTENCE BOOK',
 weather:'CLOUD RAIN SNOW WIND STORM THUNDER LIGHTNING FROST HAIL FOG DRIZZLE RAINBOW SUNSHINE BREEZE CYCLONE SEASON',
 body:'HEART LUNG BRAIN BONE MUSCLE NERVE SKIN BLOOD LIVER TOOTH ELBOW KNEE ANKLE WRIST FINGER SPINE TONGUE',
 music:'PIANO DRUM FLUTE VIOLIN GUITAR NOTES CHORD TUNE RHYTHM MELODY TEMPO CHOIR SONG BASS HARP CELLO ORGAN',
 transport:'BUS TRAIN TRUCK FERRY BICYCLE SCOOTER TAXI SUBWAY TRAM CANOE SAILBOAT HELICOPTER AIRPLANE ENGINE WHEEL ROUTE TRACK',
 jobs:'DOCTOR NURSE PILOT CHEF FARMER TEACHER ARTIST DENTIST SCIENTIST WRITER BAKER DRIVER BUILDER ENGINEER ACTOR SINGER',
 animals:'TIGER RABBIT PANDA OTTER ZEBRA KOALA FALCON DOLPHIN GIRAFFE MONKEY TURTLE EAGLE FOX WOLF BEAR SEAL WHALE LION HORSE DEER',
 nature:'FOREST RIVER CLOUD MEADOW OCEAN FLOWER MOUNTAIN VALLEY LEAF STONE RAIN WIND SNOW LAKE ISLAND CORAL SHELL SUNSET',
 food:'APPLE PEACH MANGO BREAD PASTA CHEESE CARROT ORANGE TOMATO BANANA LEMON BERRY MELON PEPPER RICE HONEY SALAD',
 travel:'TRAIN PLANE HOTEL BEACH TICKET ISLAND MARKET CAMERA PASSPORT JOURNEY MAP ROAD PARK CITY TRIP BRIDGE STATION',
 science:'ATOM PLANET STAR COMET ENERGY ORBIT GRAVITY CELL MAGNET LIGHT SOUND QUARTZ CRYSTAL MOLECULE NEURON LASER WATER',
 sports:'SOCCER TENNIS HOCKEY SKATING RUNNING GOLF SWIM RACE COACH TEAM SCORE COURT FIELD RACKET MEDAL TRACK CYCLING',
 space:'GALAXY NEBULA ROCKET SATURN VENUS MARS COMET ORBIT COSMOS LUNAR METEOR ASTEROID ECLIPSE COSMIC PLANET STARLIGHT MOON SOLAR',
 school:'PENCIL PAPER BOOK RULER ERASER LESSON DESK CLASS TEACHER STUDENT SCIENCE HISTORY MUSIC ART READING WRITING LIBRARY SCHOOL',
 ocean:'OCTOPUS SHARK CORAL REEF DOLPHIN WHALE SEAHORSE TURTLE SHELL CRAB LOBSTER KELP TIDE WAVE ANCHOR SAND FISH SEAL',
 garden:'DAISY TULIP ROSE PEONY IRIS LILY MINT BASIL THYME FERN MOSS SEED STEM ROOT PETAL BLOOM SOIL PANSY'
};
const dirs=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
function seed(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0||1}
function random(s){let n=s.rng>>>0||1;n^=n<<13;n^=n>>>17;n^=n<<5;s.rng=n>>>0;return s.rng/4294967296}
function shuffled(s,arr){arr=arr.slice();for(let i=arr.length-1;i>0;i--){let j=Math.floor(random(s)*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function line(n,a,b){if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=n*n||b>=n*n)return [];const ar=Math.floor(a/n),ac=a%n,br=Math.floor(b/n),bc=b%n,dr=br-ar,dc=bc-ac;if(dr&&dc&&Math.abs(dr)!==Math.abs(dc))return [];let out=[];for(let k=0;k<=Math.max(Math.abs(dr),Math.abs(dc));k++)out.push((ar+Math.sign(dr)*k)*n+ac+Math.sign(dc)*k);return out}
function create(n,count,theme,seedText,difficulty=1){const s={n,theme,rng:seed(seedText),board:Array(n*n).fill(''),words:[],found:{},hints:0,status:'playing',selected:null};const words=shuffled(s,THEMES[theme].split(' ').filter(w=>w.length<=n)).slice(0,count).sort((a,b)=>b.length-a.length);
 for(const word of words){const options=[];for(let i=0;i<n*n;i++)for(const [dr,dc] of dirs.slice(0,difficulty===0?2:difficulty===1?4:8)){const r=Math.floor(i/n)+dr*(word.length-1),c=i%n+dc*(word.length-1);if(r<0||r>=n||c<0||c>=n)continue;const path=line(n,i,r*n+c);if(path.every((k,j)=>!s.board[k]||s.board[k]===word[j]))options.push(path)}
 if(!options.length)continue;const path=options[Math.floor(random(s)*options.length)];path.forEach((i,j)=>s.board[i]=word[j]);s.words.push({word,path})}
 s.words.sort((a,b)=>a.word.localeCompare(b.word));s.board=s.board.map(v=>v||String.fromCharCode(65+Math.floor(random(s)*26)));return s}
function select(s,a,b){if(s.status!=='playing')return null;const path=line(s.n,a,b),letters=path.map(i=>s.board[i]).join(''),rev=[...letters].reverse().join('');const w=s.words.find(w=>!s.found[w.word]&&(w.word===letters||w.word===rev));if(!w)return null;s.found[w.word]=path;if(Object.keys(s.found).length===s.words.length)s.status='won';return w.word}
const api={THEMES,create,line,select};if(typeof module!=='undefined')module.exports=api;else g.WordSearchEngine=api;
})(typeof window!=='undefined'?window:globalThis);
