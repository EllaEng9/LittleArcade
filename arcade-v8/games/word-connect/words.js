/* Original curated word groups. First word is the letter bank; subsequent words
   are puzzle targets. Other valid words in this finite curated bank count as bonuses. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordData=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const raw=`
CAT ACT AT
TEA EAT ATE
DOG GOD GO
TAP PAT APT
TOP POT OPT
RAT TAR ART
PAN NAP AN
NET TEN
NOW OWN WON
ROW OR
CUP UP
SUN US
BEE BE
ARE EAR ERA
FIT IF IT
PIN NIP IN
TIN NIT IN
MAP AMP AM
HAT AT AH
BAT TAB AT
STAR ARTS RATS TARS SAT
EAST EATS SEAT TEAS SET
LATE TALE TEAL ALE TEA
TEAM MEAT MATE TAME TEA
STOP POTS TOPS OPTS POT
POST SPOT TOPS STOP TOP
SALT LAST SLAT SAT
TRAP PART TARP RAP ART
CARE RACE ACRE CAR EAR
DEAR READ DARE RED EAR
LION LOIN OIL ION
BOAT BAT OAT TAB
MILE LIME LIE ELM
NOTE TONE ONE TOE NET
RING GRIN RIG GIN
SAND AND SAD
COLD COD OLD DOC
FIRE FIR IRE
WIND WIN DIN
CART CAR CAT RAT
APPLE PEA PALE LEAP PLEA
PEARL PEAR PALE LEAP EAR
PLANT PLAN PANT ANT TAN
STONE TONE NOTE ONES TOE
HEART EARTH HATER HEAT HARE
LIGHT LIT HIT
SMILE MILES LIME MILE LIE
BREAD BEARD BARED READ DEAR
CLOUD COLD LOUD COD OLD
WATER WEAR TEAR RATE EAT
MUSIC SUM
CHAIR HAIR AIR CAR
GRAPE GEAR RAGE PEAR PAGE
TRAIN RAIN RANT ART TIN
SNAKE SAKE SANE ASK SEA
HOUSE SHOE HOSE USE SHE
SPOON SOON SNOOP SON ON
LEMON MELON LONE MOLE MEN
TIGER TIER TIRE RITE GET
DREAM DEAR READ DARE RAM
FLOWER LOWER FLOW FOWL WORE
GARDEN DANGER RANGED GRADE READ
PLANET PLANE PLANT PANEL LATE
SILVER LIVER LIVE VEIL
FOREST FORT STORE FROST ROSE
ORANGE RANGE ORGAN ANGER GEAR
STREAM MASTER SMART TEAM
SUMMER SUM MUSE RUM USER
WINTER WRITE INERT TWIN WIRE
POETRY POET TYPE TORE ROPE
FRIEND FIND FINE RIDE DINE
PIRATE TAPER TRIPE PEAR TIRE
CAMERA CARE CAME RACE ACRE
JACKET JACK TAKE CAKE TEAK
CANDLE CLEAN LANCE LACE DEAL
BASKET BASTE SKATE BEAST BAKE
MONKEY MONEY MONK YOKE KEY
SPRING RING GRIN SPIN SIGN
AUTUMN AUNT TUNA NUT
BOTTLE BOLT BELT TOE LOT
PICTURE CRUET CUTE PURE TRIP
MORNING MINOR GROIN RING IRON
FLOWERS FLOWER LOWER FOWLS ROSE WORE
JOURNEY JURY YOUR JUNE ORE
GARDENS GARDEN DANGERS GRADES READS RAGES
PAINTER PAINT TRAIN TAPER PEAR TIRE
READING GRAIN DRAIN GAIN RIDE
TEACHER TEACH CHEAT HEART REACH EACH
IMAGINE IMAGE MAIN GAIN GAME MINE
PIANIST PAINT PINT PAST ANTS
SANDALS SAND LAND SALAD AND
BICYCLE CYCLE BILE ICY LIE
STORAGE STORE GREAT GATE RAGE
PLAYERS PLAYER PLAYS PEARL YEARS
MIRACLE CLAIM CRIME LIME RACE
CAMPING CAMP GAIN MAIN PING
STATION STAIN SATIN SAINT TIN
BALANCE CANAL CLEAN LANCE CAB
HARVEST HEART EARTH SHARE STAR
KITCHEN THICK CHIN KITE THEN
`.trim();
const groups=raw.split('\n').map(line=>{const [bank,...words]=line.trim().split(/\s+/);return {bank,words:[...new Set([bank,...words])]}}); 
const definitions={CAT:'A small domesticated feline.',ACT:'To do something or perform.',TEA:'A drink made by infusing leaves.',EAT:'To consume food.',DOG:'A domesticated canine.',TAP:'To touch lightly or a device that controls water.',PAT:'A gentle touch with the hand.',ART:'Creative expression through images, objects, or performance.',STAR:'A luminous object in the night sky.',RACE:'A competition to see who is fastest.',CARE:'Attention or concern for something.',LION:'A large wild cat.',MILE:'A unit of distance.',NOTE:'A short written message or a musical sound.',WIND:'Air moving across the ground.',HEART:'The organ that pumps blood; also a symbol of love.',EARTH:'Our planet or the ground beneath us.',LIGHT:'Brightness that makes objects visible.',SMILE:'A facial expression of pleasure.',BREAD:'Food baked from dough.',CLOUD:'A visible mass of tiny water droplets or ice crystals.',WATER:'A liquid essential to life.',MUSIC:'Organized sounds used for expression.',CHAIR:'A seat for one person.',GRAPE:'A small round fruit that grows in bunches.',TRAIN:'A series of railway cars or to practice a skill.',HOUSE:'A building people live in.',LEMON:'A yellow citrus fruit.',TIGER:'A large striped wild cat.',DREAM:'Thoughts or images during sleep, or a hope for the future.',FLOWER:'The part of a plant that may produce seeds.',GARDEN:'A space for growing plants.',PLANET:'A large celestial body orbiting a star.',SILVER:'A shiny metallic element.',FOREST:'A large area covered with trees.',ORANGE:'A round citrus fruit or its color.',STREAM:'A small flowing body of water.',SUMMER:'The warmest season of the year.',WINTER:'The coldest season of the year.',POETRY:'Writing that uses rhythm and imagery.',FRIEND:'Someone you know and trust.',CAMERA:'A device for taking pictures.',CANDLE:'Wax with a wick that burns to produce light.',BASKET:'A container used to carry things.',MONKEY:'A primate often able to climb trees.',SPRING:'The season after winter.',AUTUMN:'The season between summer and winter.',BOTTLE:'A container with a narrow opening.',PICTURE:'An image or photograph.',MORNING:'The early part of the day.',PAINTER:'A person who paints.',TEACHER:'Someone who helps others learn.',IMAGINE:'To form a mental picture or idea.',BICYCLE:'A human-powered vehicle with two wheels.',TRIANGLE:'A shape with three sides.',MIRACLE:'An extraordinary event.',CAMPING:'Staying outdoors in a tent or shelter.',STATION:'A designated place for transport or a service.',BALANCE:'A state of steadiness or equality.',HARVEST:'The gathering of mature crops.',KITCHEN:'A room for preparing food.',STORAGE:'Space or a method for keeping things.',SANDALS:'Open shoes held on by straps.',JOURNEY:'Travel from one place to another.'};
return {groups,definitions};
});
