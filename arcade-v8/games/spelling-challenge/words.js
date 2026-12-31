/* Original clue sentences; four difficulty tiers, not formal curriculum grades. */
window.SpellingWords=`
Starter|apple|A round fruit that can be red, green or yellow.|I ate an ___ for lunch.
Starter|happy|Feeling glad or pleased.|The puppy made me ___.
Starter|water|The liquid we drink to stay hydrated.|Please fill my glass with ___.
Starter|tiger|A large striped wild cat.|The ___ prowled through the forest.
Starter|music|Organized sounds with rhythm or melody.|We listened to ___.
Starter|plant|A living thing that often grows in soil.|I watered the ___.
Starter|bread|Food commonly made from flour and baked.|We toasted a slice of ___.
Starter|cloud|A visible mass of tiny water droplets in the sky.|A fluffy ___ floated overhead.
Starter|train|A vehicle made of connected cars on rails.|We caught the ___ to town.
Starter|smile|A happy expression made with the mouth.|She gave me a warm ___.
Starter|green|The color of most fresh grass.|The leaves were bright ___.
Starter|house|A building people live in.|They painted their ___ blue.
Starter|chair|A seat for one person.|Please sit on the ___.
Starter|clock|An object that tells time.|The ___ struck noon.
Starter|sleep|To rest with eyes closed and reduced awareness.|I need to ___.
Starter|beach|A sandy or pebbly shore.|We built a castle at the ___.
Starter|horse|A large animal often ridden by people.|The ___ galloped away.
Starter|river|A natural stream of flowing water.|A bridge crossed the ___.
Starter|light|Brightness that allows us to see.|Turn on the ___.
Starter|stone|A small piece of rock.|A smooth ___ lay by the path.
Growing|animal|A living creature such as a dog or bird.|A rabbit is an ___.
Growing|garden|A place where flowers or vegetables grow.|We planted seeds in the ___.
Growing|window|An opening with glass that lets in light.|Look through the ___.
Growing|basket|A woven or open container with a handle.|Put the fruit in the ___.
Growing|family|A group of related people.|My ___ shared dinner.
Growing|planet|A large body orbiting a star.|Earth is a ___.
Growing|forest|A large area covered by trees.|We walked through the ___.
Growing|orange|A citrus fruit with a thick peel.|I peeled an ___.
Growing|winter|The coldest season of the year in many places.|Snow often falls in ___.
Growing|pencil|A tool with graphite used for writing.|Use a ___ to draw the line.
Growing|library|A place where books can be read or borrowed.|I borrowed a book from the ___.
Growing|rabbit|A small animal with long ears.|The ___ hopped across the lawn.
Growing|journey|Travel from one place to another.|Our long ___ began at dawn.
Growing|rainbow|An arc of colors caused by sunlight and water droplets.|A ___ appeared after the storm.
Growing|sandwich|Filling placed between slices of bread.|I packed a cheese ___.
Growing|picture|An image made by drawing, painting or photography.|I hung a ___ on the wall.
Growing|teacher|A person who helps students learn.|The ___ explained the lesson.
Growing|mystery|Something difficult to explain or solve.|The missing key was a ___.
Growing|island|Land surrounded by water.|The boat reached the ___.
Growing|kitchen|A room where food is prepared.|Dad cooked in the ___.
Advanced|beautiful|Very pleasing to look at.|The sunset was ___.
Advanced|necessary|Needed or required.|Water is ___ for life.
Advanced|separate|To divide into distinct parts.|Please ___ the clean clothes.
Advanced|calendar|A chart showing days, weeks and months.|Mark the date on your ___.
Advanced|exercise|Physical activity used to improve fitness.|Walking is good ___.
Advanced|rhythm|A repeating pattern of beats or movement.|Clap along to the ___.
Advanced|language|A system of communication using words or signs.|She learned a new ___.
Advanced|through|Moving from one side to the other.|We walked ___ the tunnel.
Advanced|knowledge|Information and understanding gained through learning.|Reading expands your ___.
Advanced|different|Not the same as something else.|These two colors are ___.
Advanced|tomorrow|The day after today.|We will meet ___.
Advanced|because|A word introducing the reason for something.|I stayed inside ___ it rained.
Advanced|surprise|Something unexpected.|The party was a ___.
Advanced|neighbor|A person who lives nearby; use US spelling.|Our ___ brought cookies.
Advanced|attention|Focused awareness or concentration.|Please pay ___ to the instructions.
Advanced|believe|To accept something as true.|I ___ you can do it.
Advanced|quietly|In a way that makes little noise.|She entered the room ___.
Advanced|adventure|An exciting or unusual experience.|The hike was an ___.
Advanced|curiosity|A desire to learn or discover things.|His ___ led him to ask questions.
Advanced|delicious|Very pleasant to taste.|The soup was ___.
Expert|accommodation|A place to stay, or adjustment to meet a need.|We booked ___ near the station.
Expert|conscientious|Careful and diligent about doing what is right.|She is a ___ student.
Expert|entrepreneur|Someone who starts and operates a business.|The ___ launched a company.
Expert|pronunciation|The way a word is spoken.|Practice the correct ___.
Expert|miscellaneous|Consisting of various unrelated things.|The drawer held ___ items.
Expert|perseverance|Continued effort despite difficulties.|Success required ___.
Expert|environment|The surroundings in which something exists.|Protecting the ___ matters.
Expert|questionnaire|A written set of questions used to collect information.|Complete the online ___.
Expert|embarrass|To make someone feel self-conscious.|Don't ___ your friend.
Expert|occurrence|An event or something that happens.|The eclipse was a rare ___.
Expert|independent|Not relying on another person for support or control.|She became more ___.
Expert|exaggerate|To describe something as greater than it really is.|Do not ___ the story.
Expert|privilege|A special right or advantage.|It was a ___ to attend.
Expert|millennium|A period of one thousand years.|A ___ is ten centuries.
Expert|recommend|To suggest something as suitable.|I ___ this book.
Expert|maintenance|Work done to keep something in good condition.|The car needs regular ___.
Expert|architecture|The art and practice of designing buildings.|We studied the city's ___.
Expert|encyclopedia|A reference work containing information on many subjects.|Look it up in an ___.
Expert|hierarchy|A system arranged in levels of rank.|The company has a clear ___.
Expert|imagination|The ability to form new ideas or mental images.|Use your ___ to invent a story.
`.trim().split('\n').map(line=>{const [category,answer,clue,example]=line.split('|');return {category,answer,prompt:'Spell the word',clue,example,explanation:example.replace('___',answer)}})
