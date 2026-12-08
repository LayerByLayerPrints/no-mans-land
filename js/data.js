/* No Man's Land — war archive, eras, terrain and time-of-day presets */
(function(){
// tac: phalanx | legion | shieldwall | horde | knights | volley | skirmish | trench | maneuver | guerrilla
// tod: noon | dawn | dusk | overcast | haze | mist      wx: rain | snow | dust | null
const W=(n,s,e,era,t,tod,tac,p,d,x)=>Object.assign({n,s,e,era,t,tod,tac,p,d},x||{});
const WARS=[
W("Egyptian–Hittite War",-1274,-1259,0,"desert","haze","phalanx","Orontes valley, Syria","Bronze Age armies of Egypt and the Hittites clash around Kadesh.",{h:"cap"}),
W("Neo-Assyrian conquests",-911,-609,0,"desert","noon","phalanx","Upper Mesopotamia","Assyrian spearmen and archers expand an empire across the Near East.",{h:"cone"}),
W("Greco-Persian Wars",-499,-449,0,"sand","noon","phalanx","Aegean coast","Greek hoplite phalanxes face Persian archers and infantry."),
W("Peloponnesian War",-431,-404,0,"sand","dusk","phalanx","Boeotian plain","Athens and Sparta fight for mastery of the Greek world."),
W("Samnite Wars",-343,-290,0,"mountain","noon","legion","Apennine hills","Rome fights the hill peoples of central Italy."),
W("Wars of Alexander the Great",-336,-323,0,"desert","haze","phalanx","Mesopotamian plain","Macedonian pike phalanxes march east across Persia."),
W("Wars of the Diadochi",-322,-281,0,"steppe","dusk","phalanx","Anatolian plateau","Alexander's generals carve up his empire."),
W("Punic Wars",-264,-146,0,"sand","noon","legion","North African coast","Roman legions and Carthaginian armies clash across the Mediterranean."),
W("Qin wars of unification",-230,-221,0,"grass","dawn","phalanx","Yellow River plain","The state of Qin conquers its rivals to unify China.",{h:"cap"}),
W("Chu–Han Contention",-206,-202,0,"grass","mist","phalanx","Central China","Two warlords fight to found a new dynasty after the fall of Qin.",{h:"cap"}),
W("Gallic Wars",-58,-50,0,"forest","mist","legion","Gaulish woodland","Roman legions campaign through the forests of Gaul."),
W("Caesar's Civil War",-49,-45,0,"sand","noon","legion","Thessalian plain","Roman legion fights Roman legion for control of the Republic."),
W("Roman conquest of Britain",43,84,0,"grass","overcast","legion","British lowlands","Legions push north across the island of Britain.",{wx:"rain"}),
W("Dacian Wars",101,106,0,"mountain","overcast","legion","Carpathian passes","Rome storms the mountain kingdom of Dacia.",{wx:"snow"}),
W("Marcomannic Wars",166,180,0,"forest","overcast","shieldwall","Danube frontier","Germanic shield walls press the Roman frontier on the Danube."),
W("Three Kingdoms wars",184,280,0,"grass","dawn","phalanx","Central China","Rival states battle to reunify China after the Han collapse.",{h:"cap"}),
W("Roman–Sasanian wars",230,628,0,"desert","haze","legion","Mesopotamian frontier","Four centuries of war between Rome and Persia."),
W("Hunnic invasions",370,469,0,"steppe","dusk","horde","Pannonian steppe","Fast-moving horse archers sweep into Europe from the east."),
W("Gothic War",535,554,1,"mountain","overcast","shieldwall","Italian hills","Byzantine armies fight the Ostrogoths for Italy.",{h:"cone"}),
W("Arab–Byzantine wars",629,1050,1,"desert","haze","knights","Syrian frontier","Centuries of frontier warfare between the Caliphates and Byzantium.",{h:"cone"}),
W("Reconquista",718,1492,1,"sand","noon","knights","Iberian plateau","Christian and Muslim kingdoms contest Iberia for nearly 800 years."),
W("Saxon Wars",772,804,1,"forest","mist","shieldwall","Saxon forests","Charlemagne's Franks campaign against the Saxons.",{h:"cone"}),
W("Viking raids",793,1066,1,"grass","overcast","shieldwall","North Sea coast","Norse raiders form shield walls on the beaches of Europe.",{h:"cone"}),
W("Norman Conquest of England",1066,1071,1,"grass","dawn","shieldwall","Sussex downs","Norman archers and knights against the English shield wall.",{h:"cone"}),
W("The Crusades",1096,1291,1,"desert","noon","knights","Levantine desert","Two centuries of campaigns across the Levant."),
W("Mongol invasions",1206,1294,1,"steppe","dusk","horde","Open steppe","Mongol horse archers harass, wheel away and strike again.",{h:"cone"}),
W("Wars of Scottish Independence",1296,1357,1,"moor","overcast","phalanx","Scottish lowlands","Scottish spear schiltrons stand against English knights.",{wx:"rain"}),
W("Byzantine–Ottoman wars",1265,1479,1,"sand","dusk","knights","Thracian plain","The Ottomans steadily conquer the last of Byzantium.",{h:"cone"}),
W("Hundred Years' War",1337,1453,1,"grass","overcast","knights","Northern France","Longbow volleys rain on armoured men-at-arms in the mud.",{wx:"rain"}),
W("Hussite Wars",1419,1434,1,"grass","dawn","knights","Bohemian hills","Hussite armies fight crusaders with war wagons and early guns."),
W("Wars of the Roses",1455,1487,1,"grass","mist","knights","English Midlands","Lancaster and York fight for the English crown in the fog."),
W("Sengoku period wars",1467,1615,1,"forest","dawn","knights","Japanese hill country","Warring daimyo struggle for control of Japan.",{h:"cone"}),
W("Italian Wars",1494,1559,2,"grass","noon","volley","Lombard plain","Pike and shot decide battles across Italy.",{h:"morion"}),
W("Eighty Years' War",1568,1648,2,"grass","overcast","volley","Flemish lowlands","The Dutch Revolt against Habsburg Spain.",{h:"morion",wx:"rain"}),
W("Imjin War",1592,1598,2,"mountain","dawn","volley","Korean mountains","Japan invades Korea; arquebus volleys meet stubborn defence.",{h:"cone"}),
W("Thirty Years' War",1618,1648,2,"forest","overcast","volley","Central European woodland","A devastating war tears through central Europe.",{h:"hat"}),
W("English Civil War",1642,1651,2,"grass","dusk","volley","English Midlands","Royalists and Parliamentarians fight with pike and musket.",{h:"morion"}),
W("Great Northern War",1700,1721,2,"snow","overcast","volley","Baltic winter fields","Sweden fights a coalition for the Baltic in brutal winters.",{h:"tricorn",wx:"snow"}),
W("War of the Spanish Succession",1701,1714,2,"grass","dawn","volley","Flanders fields","Europe's great powers battle over the Spanish throne.",{h:"tricorn"}),
W("War of the Austrian Succession",1740,1748,2,"grass","noon","volley","Silesian fields","Prussia and Austria fight over Silesia.",{h:"tricorn"}),
W("Jacobite rising of 1745",1745,1746,2,"moor","overcast","volley","Highland moor","Highland charges against disciplined musket volleys.",{h:"hat",wx:"rain"}),
W("Seven Years' War",1756,1763,2,"forest","mist","volley","Frontier woodland","A global war fought from Europe to the North American frontier.",{h:"tricorn"}),
W("American Revolutionary War",1775,1783,2,"forest","dusk","volley","New England woods","Thirteen colonies fight for independence from Britain.",{h:"tricorn"}),
W("French Revolutionary Wars",1792,1802,2,"grass","overcast","volley","Rhine valley","Revolutionary France fights the monarchies of Europe.",{h:"shako"}),
W("Napoleonic Wars",1803,1815,2,"grass","dawn","volley","Belgian farmland","Lines of musketeers trade volleys through banks of smoke.",{h:"shako"}),
W("Peninsular War",1807,1814,2,"sand","haze","volley","Spanish sierra","War across Spain and Portugal, regulars and guerrillas alike.",{h:"shako"}),
W("Latin American wars of independence",1808,1833,2,"mountain","noon","volley","Andean valleys","Independence armies fight Spanish royalists across a continent.",{h:"shako"}),
W("War of 1812",1812,1815,2,"forest","overcast","volley","Great Lakes frontier","The United States and Britain fight along the Canadian border.",{h:"shako"}),
W("Greek War of Independence",1821,1829,2,"mountain","noon","skirmish","Peloponnese hills","Greek revolutionaries fight Ottoman rule from the hills.",{h:"hat"}),
W("Texas Revolution",1835,1836,2,"desert","dusk","volley","Texas plains","Texian rebels fight the Mexican army.",{h:"shako"}),
W("First Opium War",1839,1842,2,"grass","haze","volley","Pearl River delta","Britain wages war on Qing China over the opium trade.",{h:"shako"}),
W("Mexican–American War",1846,1848,2,"desert","haze","volley","Northern Mexico","Campaigns across the deserts of northern Mexico.",{h:"kepi"}),
W("Taiping Rebellion",1850,1864,2,"grass","mist","volley","Yangtze valley","One of history's deadliest civil wars engulfs southern China.",{h:"cap"}),
W("Crimean War",1853,1856,3,"snow","overcast","skirmish","Crimean heights","A long winter siege with the first rifled muskets.",{wx:"snow"}),
W("Second Italian War of Independence",1859,1859,3,"grass","noon","skirmish","Lombardy","France and Piedmont-Sardinia fight Austria in northern Italy."),
W("American Civil War",1861,1865,3,"grass","dusk","skirmish","Pennsylvania farmland","Union and Confederacy fight with rifled arms across the US."),
W("Paraguayan War",1864,1870,3,"jungle","haze","skirmish","Paraguayan wetlands","Paraguay fights Brazil, Argentina and Uruguay."),
W("Austro-Prussian War",1866,1866,3,"grass","overcast","skirmish","Bohemian fields","Prussian breech-loaders outpace Austrian muzzle-loaders.",{h:"spike"}),
W("Franco-Prussian War",1870,1871,3,"grass","overcast","skirmish","Lorraine fields","Prussian-led armies advance swiftly into France.",{h:"spike"}),
W("Russo-Turkish War",1877,1878,3,"mountain","overcast","skirmish","Balkan passes","Russia fights the Ottomans across the Balkans.",{wx:"snow"}),
W("Spanish–American War",1898,1898,4,"jungle","noon","skirmish","Cuban hills","A short war fought in Cuba and the Philippines.",{h:"hat"}),
W("Second Boer War",1899,1902,4,"veld","noon","guerrilla","Open veld","Boer marksmen fire from cover at long range across the veld.",{h:"hat"}),
W("Russo-Japanese War",1904,1905,4,"snow","dawn","trench","Manchurian hills","Frozen trench lines and frontal assaults in Manchuria.",{h:"kepi",wx:"snow"}),
W("Mexican Revolution",1910,1920,4,"desert","haze","skirmish","Chihuahua desert","A decade of revolution across Mexico.",{h:"hat"}),
W("Balkan Wars",1912,1913,4,"mountain","overcast","skirmish","Macedonian hills","The Balkan states fight the Ottomans, then each other.",{h:"kepi"}),
W("World War I",1914,1918,4,"mud","overcast","trench","Western Front","Shell-torn mud between the trenches: the original no man's land.",{wx:"rain"}),
W("Russian Civil War",1917,1922,4,"snow","overcast","skirmish","Siberian steppe","Reds and Whites fight across the ruins of the Russian Empire.",{h:"cap",wx:"snow"}),
W("Polish–Soviet War",1919,1921,4,"grass","dusk","skirmish","Vistula plain","Poland and Soviet Russia fight over the borderlands."),
W("Chaco War",1932,1935,4,"veld","haze","guerrilla","Gran Chaco scrub","Bolivia and Paraguay fight in waterless thorn scrub."),
W("Spanish Civil War",1936,1939,4,"sand","haze","skirmish","Aragon hills","Republicans and Nationalists fight across the Spanish hills."),
W("Winter War",1939,1940,4,"snow","overcast","guerrilla","Karelian forest","Finnish ski troops ambush columns in the frozen forest.",{wx:"snow"}),
W("Second Sino-Japanese War",1937,1945,5,"grass","mist","maneuver","Yangtze plain","Eight years of war across China."),
W("World War II",1939,1945,5,"grass","dusk","maneuver","Norman bocage","Squads advance by fire and movement through hedgerows and ruins."),
W("First Indochina War",1946,1954,5,"jungle","mist","guerrilla","Tonkin highlands","Viet Minh forces fight French Union troops in the jungle."),
W("Chinese Civil War",1945,1949,5,"steppe","overcast","maneuver","Manchurian plain","Communists and Nationalists fight for control of China."),
W("Korean War",1950,1953,5,"snow","overcast","maneuver","Korean hills in winter","Bitter winter fighting on the Korean peninsula.",{wx:"snow"}),
W("Algerian War",1954,1962,6,"mountain","noon","guerrilla","Aurès mountains","Algeria fights for independence from France."),
W("Vietnam War",1955,1975,6,"jungle","mist","guerrilla","Central Highlands","Close, confused ambushes under the jungle canopy."),
W("Soviet–Afghan War",1979,1989,6,"mountain","haze","guerrilla","Hindu Kush valleys","Mujahideen ambush Soviet forces from the mountainsides."),
W("Iran–Iraq War",1980,1988,6,"desert","haze","trench","Shatt al-Arab marshes","A modern war of trenches and human-wave assaults.",{wx:"dust"}),
W("Falklands War",1982,1982,6,"moor","overcast","maneuver","East Falkland moorland","A short, hard war across wind-scoured moorland."),
W("Gulf War",1990,1991,6,"desert","haze","maneuver","Kuwaiti desert","A coalition fights across the open desert of Kuwait and Iraq.",{wx:"dust"}),
W("Wars of Lagash and Umma",-2500,-2350,0,"desert","noon","phalanx","Sumer, southern Mesopotamia","The first war in the written record: city-state spearmen in close order fight over irrigated fields.",{h:"cap"}),
W("Akkadian conquests",-2334,-2279,0,"desert","haze","phalanx","Mesopotamia","Sargon of Akkad's archers and spearmen forge the first empire.",{h:"cone"}),
W("Expulsion of the Hyksos",-1560,-1530,0,"desert","noon","phalanx","Nile Delta, Egypt","Egyptian chariots and archers drive the Hyksos out of the Nile Delta.",{h:"cap"}),
W("Egyptian conquest of Canaan",-1457,-1425,0,"desert","dawn","phalanx","Megiddo, Canaan","Thutmose III's chariot army falls on the coalition camped at Megiddo.",{h:"cap"}),
W("Late Bronze Age collapse",-1200,-1150,0,"sand","haze","phalanx","Eastern Mediterranean coast","Raiders from the sea fall on the kingdoms of the Bronze Age.",{h:"cap"}),
W("Shang–Zhou War",-1050,-1046,0,"grass","dawn","phalanx","Muye, central China","Zhou chariots and spearmen overthrow the Shang dynasty.",{h:"cone"}),
W("Achaemenid conquests",-550,-525,0,"desert","noon","phalanx","Lydia and Babylonia","Cyrus the Great's archers and cavalry build the Persian Empire.",{h:"cap"}),
W("Warring States period",-475,-221,0,"mountain","mist","phalanx","Central China","Crossbows and massed infantry in the long wars between the Chinese states.",{h:"cone"}),
W("Kalinga War",-262,-261,0,"jungle","haze","phalanx","Kalinga, eastern India","The Mauryan army of Ashoka conquers Kalinga at terrible cost.",{h:"cap"}),
W("Han–Xiongnu War",-133,89,0,"steppe","dusk","horde","Northern steppe frontier","Han armies push out against the horse archers of the Xiongnu.",{h:"cone"}),
W("Roman–Germanic wars",-12,16,0,"forest","mist","shieldwall","Teutoburg Forest, Germania","Roman legions are ambushed in the German forests."),
W("Boudica's revolt",60,61,0,"grass","overcast","legion","Roman Britain","The Iceni and their allies rise against Rome and meet the legions in open battle."),
W("First Jewish–Roman War",66,73,0,"desert","noon","legion","Judaea","Roman legions fight to put down the revolt in Judaea."),
W("Gothic War of 376–382",376,382,0,"grass","dusk","shieldwall","Adrianople, Thrace","Gothic warriors and cavalry destroy an eastern Roman army at Adrianople."),
W("Byzantine–Bulgarian wars",680,1018,1,"mountain","overcast","knights","Balkan mountain passes","Byzantine cataphracts and Bulgar warriors fight for the Balkans."),
W("An Lushan Rebellion",755,763,1,"grass","dusk","knights","Northern China","A rebel general's cavalry nearly topples the Tang dynasty.",{h:"cone"}),
W("Genpei War",1180,1185,1,"forest","mist","knights","Honshu, Japan","Samurai of the Taira and Minamoto clans fight for control of Japan.",{h:"cone"}),
W("Mongol invasions of Japan",1274,1281,1,"sand","overcast","horde","Hakata Bay, Kyushu","Mongol and Korean landings meet samurai on the beaches of Kyushu.",{h:"cone"}),
W("Ottoman–Hungarian wars",1366,1526,1,"steppe","noon","knights","Hungarian plain","Ottoman sipahis and janissaries against Hungarian knights.",{h:"cone"}),
W("Conquests of Timur",1370,1405,1,"steppe","haze","horde","Central Asia and Anatolia","Timur's horse armies sweep from Samarkand to Anatolia.",{h:"cone"}),
W("Burgundian Wars",1474,1477,1,"grass","overcast","phalanx","Swiss plateau","Swiss pike squares smash the knights of Burgundy."),
W("Spanish conquest of the Aztec Empire",1519,1521,2,"jungle","haze","volley","Valley of Mexico","Spanish arquebusiers and their Tlaxcalan allies march on Tenochtitlan.",{h:"morion"}),
W("Ottoman–Habsburg wars",1526,1791,2,"grass","noon","volley","Danube frontier","Janissaries and Habsburg musketeers fight along the Danube for two and a half centuries."),
W("Spanish conquest of the Inca Empire",1532,1572,2,"mountain","noon","volley","Andes, Peru","Conquistadors and their allies fight through the Andes.",{h:"morion"}),
W("Ming–Qing transition",1618,1683,2,"snow","overcast","volley","Liaodong, Manchuria","Manchu banner armies overrun the Ming frontier.",{wx:"snow"}),
W("Anglo-Dutch Wars",1652,1674,2,"sand","overcast","volley","North Sea coast","Wars for trade, fought by fleets and landing parties along the North Sea coast."),
W("Great Turkish War",1683,1699,2,"grass","dawn","volley","Vienna and Hungary","The siege of Vienna fails and the Holy League pushes the Ottoman frontier back."),
W("Anglo-Mysore Wars",1767,1799,2,"jungle","haze","volley","Mysore, southern India","Mysore's rocket troops and infantry against the East India Company."),
W("Haitian Revolution",1791,1804,2,"jungle","noon","skirmish","Saint-Domingue","Enslaved people rise up and defeat colonial armies to found Haiti."),
W("Indian Rebellion of 1857",1857,1858,3,"desert","noon","skirmish","Northern India","Sepoy regiments rise against East India Company rule."),
W("Anglo-Zulu War",1879,1879,3,"veld","noon","skirmish","Zululand","Zulu regiments charge British rifle lines."),
W("War of the Pacific",1879,1884,3,"desert","haze","skirmish","Atacama Desert","Chile, Peru and Bolivia fight over the nitrate deserts of the Pacific coast."),
W("Mahdist War",1881,1899,3,"desert","noon","skirmish","Sudan","Mahdist warriors face rifles and machine guns along the Nile."),
W("First Sino-Japanese War",1894,1895,3,"snow","overcast","skirmish","Korea and Manchuria","Japan's modernised army and navy defeat Qing China."),
W("Philippine–American War",1899,1902,4,"jungle","noon","guerrilla","Luzon, Philippines","Filipino revolutionaries fight a guerrilla war against American troops."),
W("Boxer Rebellion",1899,1901,4,"grass","haze","skirmish","Northern China","An eight-nation relief force fights its way to Beijing.",{h:"hat"}),
W("Italo-Turkish War",1911,1912,4,"desert","noon","skirmish","Tripolitania, Libya","Italy invades Libya. The first bombs are dropped from an aircraft."),
W("Irish War of Independence",1919,1921,4,"moor","overcast","guerrilla","County Cork, Ireland","Flying columns ambush crown forces in the Irish countryside.",{h:"cap",wx:"rain"}),
W("Rif War",1921,1926,4,"mountain","noon","guerrilla","Rif mountains, Morocco","Riffian fighters take on Spanish and French armies in the mountains."),
W("Second Italo-Ethiopian War",1935,1937,4,"mountain","haze","skirmish","Ethiopian highlands","Italian columns with tanks and aircraft invade Ethiopia."),
W("Greek Civil War",1946,1949,5,"mountain","noon","guerrilla","Grammos mountains","Government troops and communist guerrillas fight in the northern mountains."),
W("Indo-Pakistani War of 1947",1947,1948,5,"mountain","overcast","maneuver","Kashmir","India and Pakistan fight over Kashmir after partition.",{wx:"snow"}),
W("1948 Arab–Israeli War",1948,1949,5,"desert","haze","maneuver","Former Mandatory Palestine","The war that followed the end of the British Mandate."),
W("Suez Crisis",1956,1956,6,"desert","noon","maneuver","Suez Canal, Egypt","Paratroopers and seaborne landings on the canal zone."),
W("Rhodesian Bush War",1964,1979,6,"veld","noon","guerrilla","Rhodesia (Zimbabwe)","A guerrilla war in the bush that ends white minority rule."),
W("Six-Day War",1967,1967,6,"desert","haze","maneuver","Sinai Peninsula","Armoured columns race across the Sinai in six days."),
W("Indo-Pakistani War of 1971",1971,1971,6,"jungle","mist","maneuver","East Pakistan (Bangladesh)","Indian forces and Bangladeshi fighters defeat Pakistan's army in the east."),
W("Yom Kippur War",1973,1973,6,"desert","dusk","maneuver","Golan Heights and Sinai","Surprise attacks across the Suez Canal and onto the Golan Heights."),
W("Yugoslav Wars",1991,2001,6,"forest","overcast","guerrilla","Bosnia and Croatia","The breakup of Yugoslavia brings war back to the Balkans."),
W("Chechen Wars",1994,2009,6,"snow","overcast","maneuver","Grozny, Chechnya","Armour and infantry fight separatists through ruined streets and mountain valleys.",{wx:"snow"}),
W("Kosovo War",1998,1999,6,"grass","overcast","guerrilla","Kosovo","Guerrilla fighting in the hills and a NATO air campaign."),
W("War in Afghanistan",2001,2021,6,"mountain","haze","guerrilla","Helmand and Kunar, Afghanistan","Twenty years of patrols, ambushes and helicopter assaults.",{wx:"dust"}),
W("Iraq War",2003,2011,6,"desert","noon","maneuver","Mesopotamian plain, Iraq","An armoured invasion followed by years of insurgency."),
W("Russo-Georgian War",2008,2008,6,"mountain","overcast","maneuver","South Ossetia","A five-day war in the Caucasus."),
W("Syrian Civil War",2011,2024,6,"desert","haze","guerrilla","Northern Syria","A many-sided war across Syria's towns and open plains.",{wx:"dust"}),
W("Russo-Ukrainian War",2014,2026,6,"mud","overcast","trench","Donbas, eastern Ukraine","Trench lines, artillery and drones across the farmland of eastern Ukraine.",{ongoing:1}),
W("Second Nagorno-Karabakh War",2020,2020,6,"mountain","noon","maneuver","Nagorno-Karabakh","Drones and artillery dominate a six-week war in the mountains."),
];
WARS.sort((a,b)=>a.s-b.s||a.e-b.e);

const ERAS=[
{name:"Ancient",w:"bow",m:"gladius",kit:"ancient",helm:"crest",uni:[0x8c2a20,0xe0d6bd],leg:0xc99a72,acc:.42,ed:22},
{name:"Medieval",w:"xbow",m:"longsword",kit:"medieval",helm:"great",uni:[0x2f4f8a,0x8a2525],leg:0x4d4a44,acc:.42,ed:30},
{name:"Gunpowder",w:"musket",m:"bayonet",kit:"coat",helm:"tricorn",uni:[0x26355e,0xa8322b],leg:0xe2dccb,acc:.30,ed:45},
{name:"Rifled",w:"breech",m:"bayonet",kit:"frock",helm:"kepi",uni:[0x2c3858,0x76726a],leg:0x3b3d4a,acc:.38,ed:40},
{name:"Early 1900s",w:"bolt",m:"trench",kit:"ww1",helm:"brodie",uni:[0x75663f,0x606a60],leg:0x5c5a3c,acc:.44,ed:42},
{name:"Mid 1900s",w:"semi",m:"bayonet2",kit:"ww2",helm:"m1",uni:[0x5b5a38,0x6a6d5e],leg:0x55573a,acc:.40,ed:28},
{name:"Modern",w:"ar",m:"knife",kit:"modern",helm:"pasgt",uni:[0x55603e,0xa38f6a],leg:0x55603e,acc:.32,ed:17}
];
// Player weapons. rate = seconds between shots, rl = reload seconds, sight = height of iron sight above bore
const WEAPONS={
bow:{n:"Composite bow",type:"bow",dmg:90,proj:62,mag:1,res:40,rl:0,rate:.25,draw:.75,spread:.002,fov:52},
xbow:{n:"Crossbow",type:"xbow",dmg:120,proj:88,mag:1,res:30,rl:2.6,rate:.3,spread:.0015,fov:46,sight:.035},
musket:{n:"Flintlock musket",type:"musket",dmg:120,mag:1,res:30,rl:5.2,rate:.4,spread:.016,fov:55,lock:.12,sight:.03,kick:1.6},
breech:{n:"Breech-loading rifle",type:"breech",dmg:110,mag:1,res:40,rl:1.7,rate:.4,spread:.005,fov:44,sight:.035,kick:1.3},
bolt:{n:"Bolt-action rifle",type:"bolt",dmg:105,mag:5,res:45,rl:2.8,rate:1.05,spread:.0025,fov:36,sight:.034,kick:1.3},
semi:{n:"Semi-automatic rifle",type:"semi",dmg:62,mag:8,res:72,rl:2.3,rate:.15,spread:.005,fov:40,sight:.04,kick:1},
ar:{n:"Assault rifle",type:"ar",dmg:34,mag:30,res:210,rl:2.4,rate:.086,auto:true,spread:.009,fov:46,sight:.06,kick:.55},
warbow:{n:"Recurve war bow",type:"bow",dmg:105,proj:68,mag:1,res:60,rl:0,rate:.22,draw:.7,spread:.0018,fov:48},
longbow:{n:"Longbow",type:"bow",dmg:125,proj:72,mag:1,res:48,rl:0,rate:.3,draw:.95,spread:.0016,fov:46},
hbow:{n:"Horse bow",type:"bow",dmg:80,proj:58,mag:1,res:60,rl:0,rate:.18,draw:.5,spread:.003,fov:54},
rifle2:{n:"Flintlock rifle",type:"musket",dmg:125,mag:1,res:30,rl:7.5,rate:.4,spread:.006,fov:42,lock:.12,sight:.03,kick:1.5},
carbine2:{n:"Cavalry carbine",type:"musket",dmg:105,mag:1,res:20,rl:4.6,rate:.4,spread:.022,fov:58,lock:.1,sight:.03,kick:1.4},
carbine3:{n:"Breech-loading carbine",type:"breech",dmg:95,mag:1,res:40,rl:1.4,rate:.35,spread:.008,fov:50,sight:.035,kick:1.2},
sharp3:{n:"Sharpshooter's rifle",type:"breech",dmg:135,mag:1,res:30,rl:2.2,rate:.4,spread:.0025,fov:20,sight:.035,kick:1.4},
sniper4:{n:"Scoped bolt-action rifle",type:"bolt",dmg:130,mag:5,res:35,rl:3,rate:1.2,spread:.0012,fov:16,sight:.034,kick:1.4},
carbine5:{n:"Semi-automatic carbine",type:"semi",dmg:44,mag:15,res:90,rl:2,rate:.12,spread:.007,fov:48,sight:.04,kick:.8},
sniper5:{n:"Scoped sniper rifle",type:"bolt",dmg:140,mag:5,res:35,rl:3,rate:1.2,spread:.001,fov:14,sight:.034,kick:1.4},
dmr:{n:"Marksman rifle",type:"semi",dmg:72,mag:20,res:120,rl:2.6,rate:.18,spread:.0028,fov:20,sight:.04,kick:1.1},
carbine6:{n:"Carbine",type:"ar",dmg:30,mag:30,res:240,rl:2.2,rate:.075,auto:true,spread:.011,fov:50,sight:.06,kick:.5}
};
const MELEE={
gladius:{n:"Short sword",type:"sword",len:.55,dmg:80,rate:.55},
longsword:{n:"Arming sword",type:"sword",len:.78,dmg:90,rate:.65},
bayonet:{n:"Bayonet",type:"bayonet",len:.42,dmg:85,rate:.6},
trench:{n:"Trench knife",type:"knife",len:.2,dmg:90,rate:.45},
bayonet2:{n:"Bayonet",type:"bayonet",len:.26,dmg:85,rate:.55},
knife:{n:"Combat knife",type:"knife",len:.18,dmg:90,rate:.42},
sabre:{n:"Cavalry sabre",type:"sword",len:.82,dmg:95,rate:.6},
lance:{n:"Long sword",type:"sword",len:.9,dmg:100,rate:.7}
};
// colours are display sRGB hex; the renderer converts them
const TER={
grass:{n:"Open farmland",g:[0x5b7a33,0x7a8f45,0x6a5a3a],grass:1,trees:"broad",tn:22,relief:1.6},
forest:{n:"Woodland",g:[0x4a6a2c,0x5f6e33,0x4a3d2a],grass:.8,trees:"mixed",tn:70,relief:2},
sand:{n:"Dry scrubland",g:[0xbfa274,0xa08a5e,0x8f8a5a],grass:.25,trees:"olive",tn:12,relief:2.2,dry:1},
desert:{n:"Open desert",g:[0xd9b97f,0xc9a66c,0xe3c896],grass:0,trees:"palm",tn:4,relief:2.6,dry:1},
steppe:{n:"Grass steppe",g:[0x9a9558,0x8a8a4c,0x7a6a45],grass:.9,trees:"none",tn:0,relief:1.4,dry:1},
mud:{n:"Shell-torn mud",g:[0x4e4031,0x5e4d3a,0x3d3328],grass:0,trees:"dead",tn:16,relief:1.2,wet:1},
snow:{n:"Frozen ground",g:[0xe6ebf0,0xd5dde5,0x9aa0a0],grass:0,trees:"pine",tn:30,relief:1.8,snow:1},
jungle:{n:"Jungle",g:[0x3a5a22,0x4a6a28,0x4a3a22],grass:1,trees:"jungle",tn:120,relief:1.6,wet:1},
moor:{n:"Moorland",g:[0x6e6a45,0x7a6a4a,0x5a6038],grass:.7,trees:"none",tn:0,relief:2.4},
veld:{n:"Open veld",g:[0xb09658,0xa08a4c,0x8a7a4a],grass:.7,trees:"acacia",tn:10,relief:1.4,dry:1},
mountain:{n:"Rocky hills",g:[0x8a8270,0x6e6a58,0x7a7458],grass:.3,trees:"pine",tn:14,relief:5,rocky:1}
};
// light presets: linear-space colours
const TOD={
noon:{el:58,az:30,sun:[1,.95,.86],sunI:3.4,zen:[.13,.28,.66],hor:[.55,.66,.82],amb:.55,cloud:.35,over:0,fog:.0045},
dawn:{el:9,az:100,sun:[1,.6,.34],sunI:2.6,zen:[.17,.22,.42],hor:[.95,.62,.45],amb:.45,cloud:.45,over:0,fog:.007},
dusk:{el:7,az:-70,sun:[1,.5,.26],sunI:2.6,zen:[.1,.12,.3],hor:[.9,.48,.34],amb:.42,cloud:.5,over:0,fog:.0065},
overcast:{el:38,az:20,sun:[.75,.76,.8],sunI:1.1,zen:[.42,.45,.49],hor:[.58,.6,.62],amb:.8,cloud:1,over:1,fog:.0085},
haze:{el:42,az:-20,sun:[1,.9,.75],sunI:3,zen:[.3,.44,.66],hor:[.86,.76,.6],amb:.55,cloud:.15,over:0,fog:.0055},
mist:{el:18,az:70,sun:[1,.85,.65],sunI:2,zen:[.36,.44,.5],hor:[.66,.7,.66],amb:.65,cloud:.6,over:.5,fog:.0105}
};
const TACTIC={
phalanx:"Close-order phalanxes advance behind a wall of shields and spears while archers loose volleys overhead. Hold your ground, shoot into the block, then fight hand to hand when it reaches you.",
legion:"Legions advance in tight cohorts, hurl a volley of javelins at close range, then charge with swords. Archers support from the rear.",
shieldwall:"Two shield walls grind toward each other. Archers loose arcing volleys before the walls meet, then it comes down to the sword.",
horde:"Horse-archer tactics: loose skirmishers close in, shoot, wheel away when you advance, and strike again. Keep moving and don't get surrounded.",
knights:"Massed archers loose volleys at long range while armoured men-at-arms advance and charge. Shoot the advancing line before it reaches you.",
volley:"Line infantry marches to the drum, halts, presents and fires a volley on command, reloads, then advances again. After a few volleys they fix bayonets and charge.",
skirmish:"Loose skirmish lines advance in rushes, kneel to fire, and use fences and walls for cover before closing with the bayonet.",
trench:"Hold your trench. An artillery barrage comes first: stay low. When the whistles blow, the enemy goes over the top and crosses no man's land through the wire.",
maneuver:"Fire and movement: one fire team pins you down while the other bounds forward from cover to cover. Expect grenades, smoke and a machine gun.",
guerrilla:"Ambush. The enemy is already hidden in the terrain around you. They fire from concealment, move after a few shots and try to flank."
};
// What each side actually wore: [coat, trousers, headgear, headgear colour] for your side, then the enemy. Colours only, no badges or flags.
const UNI=[
 ["Egyptian–Hittite",[0xe8e0c8,null,'cap',0x1a1612],[0x8a6a44,null,'cone']],
 ["Expulsion of the Hyksos",[0xe8e0c8,null,'cap',0x1a1612],[0x9a7a4a,null,'cone']],["Egyptian conquest",[0xe8e0c8,null,'cap',0x1a1612],[0x7a5a3a,null,'cone']],
 ["Neo-Assyrian",[0x7a3a2a,null,'cone'],[0xd8ccb0,null,'cap',0x5a4a38]],["Akkadian",[0xd8ccb0,null,'cap',0x2a2018],[0xb8a888,null,'cap',0x2a2018]],["Late Bronze Age",[0xd8ccb0,null,"crest"],[0x7a5a3a,null,"cone"]],["Wars of Lagash",[0xd8ccb0,null,'cone'],[0xb8a888,null,'cone']],
 ["Greco-Persian",[0x9a2a20,null,'crest'],[0xc89a3a,0x3a4a7a,'cap',0xe0d0b0]],["Achaemenid",[0xc89a3a,0x3a4a7a,'cap',0xe0d0b0],[0xd8ccb0,null,'cone']],
 ["Peloponnesian",[0x9a2a20,null,'crest'],[0x6a2a3a,null,'crest']],["Wars of Alexander",[0xd8ccb0,null,'crest'],[0xc89a3a,0x3a4a7a,'cap',0xe0d0b0]],["Wars of the Diadochi",[0xd8ccb0,null,'crest'],[0x9a2a20,null,'crest']],
 ["Punic",[0xa02a20,null,'crest'],[0xe8e0d0,null,'crest']],["Samnite",[0xa02a20,null,'crest'],[0xd8ccb0,null,'crest']],
 ["Gallic",[0xa02a20,null,'crest'],[0x6a7a3a,0x8a5a2a,'cap',0x6a4a2a]],["Caesar's",[0xa02a20,null,'crest'],[0x6e2a24,null,'crest']],
 ["Roman conquest of Britain",[0xa02a20,null,'crest'],[0x4a6a3a,0x7a4a2a,'cap',0x8a5a2a]],["Boudica",[0xa02a20,null,'crest'],[0x4a6a3a,0x7a4a2a,'cap',0x8a5a2a]],
 ["Roman–Germanic",[0xa02a20,null,'crest'],[0x6a5a3a,0x5a4a32,'cap',0x8a6a3a]],["Marcomannic",[0xa02a20,null,'crest'],[0x6a5a3a,0x5a4a32,'cap',0x8a6a3a]],["Dacian",[0xa02a20,null,'crest'],[0xd8ccb0,0x8a7a6a,'cap',0xb0a080]],
 ["First Jewish–Roman",[0xa02a20,null,'crest'],[0xd8ccb0,null,'cap',0xe0d8c8]],["Gothic War of 376",[0xa02a20,null,'crest'],[0x6a5a3a,0x5a4a32,'cone']],["Hunnic",[0xa02a20,null,'crest'],[0x6a4a2a,0x5a4030,'cone']],
 ["Roman–Sasanian",[0xa02a20,null,'crest'],[0x6a2a4a,0x3a3a5a,'cone']],
 ["Qin",[0x2a2a2a,0x3a3a38,'cap',0x1a1a1a],[0x8a3020,0x3a3a38,'cap',0x1a1a1a]],["Chu–Han",[0x2a2a2a,0x3a3a38,'cap',0x1a1a1a],[0x8a3020,0x3a3a38,'cap',0x1a1a1a]],
 ["Warring States",[0x2a2a2a,0x3a3a38,'cap',0x1a1a1a],[0x8a3020,0x3a3a38,'cap',0x1a1a1a]],["Three Kingdoms",[0x3a4a6a,0x3a3a38,'cone'],[0x8a3020,0x3a3a38,'cone']],["Shang–Zhou",[0x6a4a2a,null,'cone'],[0x8a3020,null,'cone']],
 ["Han–Xiongnu",[0x8a3020,0x3a3a38,'cone'],[0x6a4a2a,0x5a4030,'cap',0x5a3a22]],["Kalinga",[0xe8e0c8,null,'turban',0xe8e0c8],[0xd8b060,null,'turban',0xd8b060]],
 ["Gothic War",[0x7a2a4a,0x4a4a44,'cone'],[0x6a5a3a,0x5a4a32,'cone']],["Arab–Byzantine",[0x7a2a4a,0x4a4a44,'cone'],[0x2a6a4a,0xe8e0d0,'turban',0xf0ece0]],
 ["Reconquista",[0xe8e4d8,0x4d4a44,'great'],[0x2a6a4a,0xe8e0d0,'turban',0xf0ece0]],["The Crusades",[0xe8e4d8,0x4d4a44,'great'],[0x2a6a4a,0xe8e0d0,'turban',0xf0ece0]],
 ["Saxon",[0x8a6a3a,0x4d4a44,'nasal'],[0x6a5a3a,0x5a4a32,'cap',0x6a4a2a]],["Viking",[0x5a6a7a,0x5a4a3a,'nasal'],[0x6a5a3a,0x4a4030,'nasal']],["Norman",[0x7a5a3a,0x4d4a44,'nasal'],[0x5a6a3a,0x4d4a44,'nasal']],
 ["Byzantine–Bulgarian",[0x7a2a4a,0x4a4a44,'cone'],[0x6a5a3a,0x5a4a32,'cone']],["An Lushan",[0x8a3020,0x3a3a38,'cone'],[0x3a3a3a,0x3a3a38,'cone']],
 ["Mongol invasions of Japan",[0x2a2a3a,0x2a2a2a,'kabuto',0x1a1a1a],[0x7a5a2a,0x5a4030,'cone']],["Mongol",[0x2f4f8a,0x4d4a44,'great'],[0x7a5a2a,0x5a4030,'cone']],["Conquests of Timur",[0x2a6a4a,0x4d4a44,'cone'],[0x7a5a2a,0x5a4030,'cone']],
 ["Genpei",[0x7a2020,0x3a3030,'kabuto',0x5a1a1a],[0xe8e4d8,0x3a3030,'kabuto',0x2a2a2a]],["Sengoku",[0x2a2a3a,0x3a3030,'kabuto',0x1a1a1a],[0x7a2020,0x3a3030,'kabuto',0x5a1a1a]],
 ["Wars of Scottish",[0x3a4a6a,0x4d4a44,'cone'],[0xd8d0c0,0x4d4a44,'great']],["Hundred Years",[0xd8d0c0,0x4d4a44,'great'],[0x2f4f8a,0x4d4a44,'great']],
 ["Wars of the Roses",[0x8a2525,0x4d4a44,'great'],[0xd8d0c0,0x4d4a44,'great']],["Hussite",[0x6a6a5a,0x4d4a44,'morion'],[0xd8d0c0,0x4d4a44,'great']],["Burgundian",[0xd8d0c0,0x4d4a44,'morion'],[0x2f4f8a,0x4d4a44,'great']],
 ["Byzantine–Ottoman",[0x7a2a4a,0x4a4a44,'cone'],[0x9a2a20,0xe8e0d0,'turban',0xf0ece0]],["Ottoman–Hungarian",[0x2a4a3a,0x4d4a44,'cone'],[0x9a2a20,0xe8e0d0,'turban',0xf0ece0]],
 ["Italian Wars",[0xd8c890,0x8a2a2a,'morion'],[0x2f4f8a,0xd8c890,'morion']],["Eighty Years",[0x8a6a3a,0x5a5040,'morion'],[0x8a2a2a,0x5a5040,'morion']],["Imjin",[0x3a4a6a,0x3a3a38,'cone'],[0x2a2a3a,0x3a3030,'kabuto',0x1a1a1a]],
 ["Thirty Years",[0x8a7a5a,0x4a4a44,'morion'],[0x5a4a3a,0x4a4a44,'hat']],["English Civil",[0x8a2525,0x5a5040,'morion'],[0x5a4a6a,0x5a5040,'hat']],
 ["Spanish conquest of the Aztec",[0x8a7a5a,0x4a4a44,'morion'],[0xd8b060,0xd8b060,'cap',0x2a6a4a]],["Spanish conquest of the Inca",[0x8a7a5a,0x4a4a44,'morion'],[0xb8402a,0xb8402a,'cap',0xd8b060]],
 ["Ottoman–Habsburg",[0xe8e4d8,0x8a2a2a,'tricorn'],[0x9a2a20,0x2a3a6a,'turban',0xf0ece0]],["Great Turkish",[0x8a7a5a,0x4a4a44,'hat'],[0x9a2a20,0x2a3a6a,'turban',0xf0ece0]],
 ["Ming–Qing",[0x8a3020,0x3a3a38,'cone'],[0xd8b060,0x3a3a38,'cone']],["Anglo-Dutch",[0xa8322b,0x5a5040,'hat'],[0x8a6a3a,0x5a5040,'hat']],
 ["Great Northern",[0x2a4a8a,0xd8c890,'tricorn'],[0x2a5a3a,0xc8b890,'tricorn']],["War of the Spanish",[0xa8322b,0xe2dccb,'tricorn'],[0xe8e4d8,0xe2dccb,'tricorn']],["War of the Austrian",[0xe8e4d8,0xe2dccb,'tricorn'],[0x2a3a6a,0xe2dccb,'tricorn']],
 ["Jacobite",[0xa8322b,0xe2dccb,'tricorn'],[0x4a5a3a,0x5a4a3a,'cap',0x2a3a6a]],["Seven Years",[0xa8322b,0xe2dccb,'tricorn'],[0xe8e4d8,0xe2dccb,'tricorn']],
 ["American Revolutionary",[0x26355e,0xe2dccb,'tricorn'],[0xa8322b,0xe2dccb,'tricorn']],["Anglo-Mysore",[0xa8322b,0xe2dccb,'tricorn'],[0x6a4a8a,0xe8e0d0,'turban',0xe8e0d0]],
 ["Haitian",[0x26355e,0xe2dccb,'tricorn'],[0xe8e4d8,0xe2dccb,'tricorn']],["French Revolutionary",[0x26355e,0xe2dccb,'tricorn'],[0xe8e4d8,0xe2dccb,'tricorn']],
 ["Napoleonic",[0x26355e,0xe2dccb,'shako'],[0xa8322b,0x8a8a8a,'shako']],["Peninsular",[0xa8322b,0x8a8a8a,'shako'],[0x26355e,0xe2dccb,'shako']],
 ["Latin American",[0x26355e,0xe2dccb,'shako'],[0xe8e4d8,0x26355e,'shako']],["War of 1812",[0x26355e,0xe2dccb,'shako'],[0xa8322b,0x8a8a8a,'shako']],["Greek War of Independence",[0xe8e4d8,0xe8e4d8,'fez',0x9a1a1a],[0x9a2a20,0x2a3a6a,'turban',0xf0ece0]],
 ["Texas Revolution",[0x6a5a40,0x4a4030,'hat'],[0x26355e,0xe2dccb,'shako']],["First Opium",[0xa8322b,0x2a2a3a,'shako'],[0x2a4a8a,0x2a2a3a,'cone']],["Mexican–American",[0x3a4a6a,0x8aa0b8,'cap',0x2a3a5a],[0x26355e,0xe2dccb,'shako']],
 ["Taiping",[0xb8402a,0x3a3a38,'cap',0xb8402a],[0x2a4a8a,0x3a3a38,'cone']],
 ["Crimean",[0xa8322b,0x2a2a3a,'cap',0x1a1a2a],[0x5a5a54,0x3a3a38,'cap',0x2a4a2a]],["Second Italian War",[0x26355e,0xa8322b,'kepi',0xa8322b],[0xe8e4d8,0x5a6a8a,'cap',0x5a5a5a]],
 ["American Civil",[0x2c3858,0x7f97b5,'kepi',0x2c3858],[0x8a8478,0x8a7a5a,'slouch',0x5a4a38]],["Paraguayan",[0x2c3858,0xe8e4d8,'kepi',0x2c3858],[0xa8322b,0xe8e4d8,'kepi',0xa8322b]],
 ["Austro-Prussian",[0x2a3048,0x2a2a2a,'spike'],[0xe8e4d8,0x5a6a8a,'cap',0x5a5a5a]],["Franco-Prussian",[0x26355e,0xa8322b,'kepi',0xa8322b],[0x2a3048,0x2a2a2a,'spike']],
 ["Russo-Turkish",[0x2a3a2a,0x3a3a38,'cap',0x2a3a2a],[0x2a3048,0x2a3048,'fez',0x9a1a1a]],["Indian Rebellion",[0xa8322b,0x2a2a3a,'pith',0xf0ece0],[0xe8e0c8,0xe8e0c8,'turban',0xe8e0c8]],
 ["Anglo-Zulu",[0xa8322b,0x2a2a3a,'pith',0xf0ece0],[0x4a3424,0x4a3424,'cap',0x1a1410]],["War of the Pacific",[0x2c3858,0xa8322b,'kepi',0x2c3858],[0x8a8478,0xe8e4d8,'kepi',0x8a8478]],
 ["Mahdist",[0xc8b088,0xc8b088,'pith',0xf0ece0],[0xe8e4d8,0xe8e4d8,'turban',0xf0ece0]],["First Sino-Japanese",[0x1a1e2a,0x1a1e2a,'cap',0x1a1e2a],[0x2a4a8a,0x3a3a38,'cone']],
 ["Spanish–American",[0x3a4a6a,0xb8a070,'slouch',0x8a7a5a],[0xd8d0c0,0xd8d0c0,'hat']],["Philippine–American",[0x3a4a6a,0xb8a070,'slouch',0x8a7a5a],[0xd8d0c0,0xd8d0c0,'hat']],
 ["Second Boer",[0xb09a6a,0xb09a6a,'pith',0xc0a878],[0x6a5a40,0x5a4a38,'slouch',0x5a4a38]],["Boxer",[0xb09a6a,0xb09a6a,'pith',0xc0a878],[0xb8402a,0x2a2a3a,'cap',0xb8402a]],
 ["Russo-Japanese",[0x2a2e3a,0x2a2e3a,'cap',0x2a2e3a],[0x8a8a6a,0x3a3a38,'cap',0x5a5a48]],["Mexican Revolution",[0xd8d0c0,0xd8d0c0,'hat'],[0x5a6a5a,0x5a6a5a,'kepi',0x5a6a5a]],
 ["Balkan",[0x6a6a50,0x5a5a44,'cap',0x5a5a44],[0x2a3048,0x2a3048,'fez',0x9a1a1a]],["Italo-Turkish",[0x7a7a6a,0x6a6a5a,'pith',0xd8d0c0],[0x2a3048,0x2a3048,'fez',0x9a1a1a]],
 ["World War I",[0x7a6a42,0x6a5c3c,'brodie',0x5a5a40],[0x6a6e60,0x5a5e52,'stahl',0x5a5e50]],["Russian Civil",[0x6a6a4a,0x4a4a3a,'cap',0x4a4a38],[0x5a5a48,0x2a3a5a,'cap',0x6a6a4a]],
 ["Polish–Soviet",[0x6a6e60,0x5a5e52,'cap',0x6a6e60],[0x6a6a4a,0x5a5a44,'cap',0x5a5a44]],["Irish War",[0x4a4a40,0x3a3a34,'cap',0x3a3a34],[0x6a5c3c,0x5a5038,'cap',0x2a2a2a]],
 ["Rif",[0xd8ccb0,0xd8ccb0,'turban',0xe8e0d0],[0x8a7a4a,0x8a7a4a,'adrian',0x6a6a4a]],["Chaco",[0x8a7a5a,0x8a7a5a,'stahl',0x5a5a44],[0x6a6a50,0x6a6a50,'cap',0x6a6a50]],
 ["Second Italo-Ethiopian",[0xe8e4d8,0xe8e4d8,'cap',0xe8e4d8],[0x6a6a50,0x6a6a50,'adrian',0x5a5a44]],["Spanish Civil",[0x3a4a5a,0x3a4a5a,'cap',0x3a4a5a],[0x7a6a42,0x7a6a42,'adrian',0x5a5a40]],
 ["Winter War",[0xe8e8e4,0xe0e0dc,'cap',0xd8d8d4],[0x6a6a50,0x5a5a44,'ssh',0x4a5040]],
 ["Second Sino-Japanese",[0x5a6a7a,0x5a6a7a,'stahl',0x4a5a5a],[0x8a7a4a,0x8a7a4a,'japanese',0x6a6a40]],["World War II",[0x6b6a44,0x5a5338,'m1',0x4a4c34],[0x5f6455,0x5a5e52,'stahl',0x5a5e52]],
 ["Chinese Civil",[0x5a6a7a,0x5a6a7a,'stahl',0x4a5a5a],[0x6a6a4a,0x6a6a4a,'cap',0x6a6a4a]],["Greek Civil",[0x7a6a42,0x6a5c3c,'brodie',0x5a5a40],[0x6a6a50,0x5a5a44,'cap',0x5a5a44]],
 ["First Indochina",[0x5a6a3a,0x5a6a3a,'beret',0x2a2a2a],[0x4a5a3a,0x4a5a3a,'pith',0x5a6a3a]],["Korean",[0x55573a,0x55573a,'m1',0x4a4c34],[0xa89a6a,0xa89a6a,'cap',0x8a7a50]],
 ["Indo-Pakistani War of 1947",[0x8a7a4a,0x8a7a4a,'brodie',0x6a6a4a],[0x8a7a4a,0x8a7a4a,'turban',0x6a6a4a]],["1948 Arab–Israeli",[0x8a7a5a,0x8a7a5a,'cap',0x8a7a5a],[0x7a6a42,0x7a6a42,'brodie',0x5a5a40]],
 ["Algerian",[0x6a6a4a,0x6a6a4a,'beret',0x2a5a2a],[0x6a6a50,0x6a6a50,'cap',0x6a6a50]],["Suez",[0x6a6a48,0x6a6a48,'brodie',0x5a5a40],[0x8a7a50,0x8a7a50,'ssh',0x6a6a44]],
 ["Vietnam War",[0x4a5a3a,0x4a5a3a,'m1',0x4a5a38],[0x1c1c1c,0x1c1c1c,'conical',0xc8b080]],["Rhodesian",[0x6a6a4a,0x6a6a4a,'cap',0x6a6a4a],[0x5a5a48,0x5a5a48,'cap',0x5a5a48]],
 ["Six-Day",[0x6a6a48,0x6a6a48,'m1',0x5a5a40],[0x8a7a50,0x8a7a50,'ssh',0x6a6a44]],["Indo-Pakistani War of 1971",[0x5a6a4a,0x5a6a4a,'brodie',0x4a5a3a],[0x5a6a4a,0x5a6a4a,'brodie',0x4a4a3a]],
 ["Yom Kippur",[0x6a6a48,0x6a6a48,'m1',0x5a5a40],[0x8a7a50,0x8a7a50,'ssh',0x6a6a44]],["Soviet–Afghan",[0x9a8a60,0x9a8a60,'ssh',0x5a6040],[0x7a6a5a,0x5a5048,'turban',0xd8d0c0]],
 ["Iran–Iraq",[0x5a5a40,0x5a5a40,'ssh',0x4a4c34],[0x6a6a48,0x6a6a48,'ssh',0x5a5a40]],["Falklands",[0x5a5a3a,0x5a5a3a,'ach',0x4a4a30],[0x5a5a40,0x5a5a40,'m1',0x4a4c34]],
 ["Gulf War",[0xc8b48a,0xc8b48a,'pasgt',0xc0a880],[0x5a5a3a,0x5a5a3a,'ssh',0x4a4c34]],["Yugoslav",[0x5a6a4a,0x5a6a4a,'ach',0x4a5a3a],[0x5a5a48,0x5a5a48,'ssh',0x4a5040]],
 ["Chechen",[0x5a6044,0x5a6044,'ssh',0x4a5038],[0x4a4a40,0x3a3a34,'beret',0x1a1a1a]],["Kosovo",[0x5a6a4a,0x5a6a4a,'ach',0x4a5a3a],[0x5a5a48,0x5a5a48,'ssh',0x4a5040]],
 ["War in Afghanistan",[0x9a9070,0x9a9070,'ach',0x9a9070],[0x7a6a58,0x6a6050,'turban',0xd8d0c0]],["Iraq War",[0xb0a88a,0xb0a88a,'ach',0xb8a880],[0x6a6050,0x3a3a38,'turban',0xc8b8b0]],
 ["Russo-Georgian",[0x5a6a4a,0x5a6a4a,'ach',0x4a5a3a],[0x56603a,0x56603a,'ach',0x4a5038]],["Syrian",[0x5a6044,0x5a6044,'ach',0x4a5038],[0x4a4a40,0x3a3a34,'turban',0x1a1a1a]],
 ["Russo-Ukrainian",[0x5a6044,0x5a6044,'ach',0x5a6044],[0x56603a,0x56603a,'ach',0x4a5038]],["Second Nagorno",[0x5a6a4a,0x5a6a4a,'ach',0x4a5a3a],[0x56603a,0x56603a,'ach',0x4a5038]]];
const uniFor=(war,team)=>{let e=null;for(const x of UNI)if(war.n.startsWith(x[0])&&(!e||x[0].length>e[0].length))e=x;if(!e)return null;const[c,l,h,hc]=e[1+team];return{u:c,l,h,hc}};
// What each position actually wore, layered over the side's uniform. u coat, l trousers, h headgear, hc its colour, x extra kit, nogear drops packs and webbing.
const dressFor=(w,div)=>{if(!div)return null;const id=div.id,n=div.n||'',y=w.s,era=w.era,T=w.t,dry=T==='desert'||T==='sand'||T==='veld'||T==='steppe',snow=T==='snow',jung=T==='jungle';let d=null;
  const gh=snow?[0xe8eaec,0xd8dcdc,0xc8ccc8,0xb0b4b0]:dry?[0xc8b080,0xb09868,0x9a8458,0xd8c498,0x8a7a58]:jung?[0x3a4a22,0x4a5a2a,0x2a3a1a,0x5a5a30]:[0x4a5a2a,0x5a5a34,0x6a5a3a,0x3a4a24,0x7a6a44];
  switch(id){
  case'air':
    if(/door/i.test(n))d={u:0x4f5a3c,l:0x4f5a3c,h:'jethelm',hc:0x4a5038,x:['flak'],nogear:1};
    else if(/waist/i.test(n))d={u:0x6a4a2a,l:0x5a4a32,h:'flyhelm',hc:0x4a3020,x:['flak','harness'],vc:0x4a5034,nogear:1};
    else if(era<=4)d={u:0x5a3a22,l:0x6a5a3c,h:'flyhelm',hc:0x4a3020,x:['scarf'],nogear:1};
    else if(y<1950)d={u:0x5a3a24,l:0x9a8a62,h:'flyhelm',hc:0x4a3020,x:['lifevest','harness','scarf'],vc:0xc8a830,nogear:1};
    else d={u:0x6a6e52,l:0x6a6e52,h:'bare',hc:y<1985?0xdcdcd4:0x5a6050,x:['harness','survest','gsuit'],nogear:1,jet:1};break;
  case'navy':
    if(era===2)d={u:0x2a3a6a,l:0xe8e4d8,h:'roundhat',hc:0x1a1a1a,x:['scarf'],sc:0x1a1a1a,kit:'frock',nogear:1};
    else if(era===3)d={u:0x1e2a4a,l:0x1e2a4a,h:'cap',hc:0x1a2240,x:['scarf'],sc:0x1a1a1a,nogear:1};
    else if(era===4)d={u:0x8aa0c0,l:0x2c3a58,h:'dixie',hc:0xf0f0ec,nogear:1};
    else if(era===5)d={u:0x8aa0c0,l:0x2c3a58,h:y<1946?'brodie':'m1',hc:0x5e6468,x:['lifevest'],vc:0x8a8470,nogear:1};
    else if(y<1985)d={u:0x4f5a3c,l:0x4f5a3c,h:'beret',hc:0x1a1a1a,x:['flak'],vc:0x4a5034,nogear:1};
    else d={u:0x2e3c5c,l:0x2e3c5c,h:'ach',hc:0x5a6066,x:['flak','lifevest'],vc:0x3a4048};break;
  case'mar':
    if(era===4)d={u:0x4c5538,l:0x4c5538,h:'brodie',hc:0x4a5038};
    else if(era===5)d={u:0x6d755a,l:0x6d755a,h:'m1',hc:0x5b6a3a};
    else if(era===6&&y<1985)d={u:0x4f5a3c,l:0x4f5a3c,h:'m1',hc:0x5d6640,x:['flak'],vc:0x4a5034,nogear:1};
    else if(era===6&&y<2000)d={u:0xc8b48a,l:0xc8b48a,h:'pasgt',hc:0xc0a880,x:['flak'],vc:0xc0a880,nogear:1};
    else if(era===6)d=dry?{u:0xb5a57e,l:0xb5a57e,h:'ach',hc:0xb8a880}:{u:0x5a5e46,l:0x5a5e46,h:'ach',hc:0x5a5e46};
    else if(era===2)d={h:y<1800?'tricorn':'roundhat',hc:0x1a1a1a};break;
  case'para':
    if(y<1950)d={u:0xa8a07a,l:0xa8a07a,h:'m1',hc:0x55573a,x:['harness'],nogear:1};
    else if(y<1985)d={u:0x4f5a3c,l:0x4f5a3c,h:'m1',hc:0x55603a,x:['harness']};
    else d={u:dry?0xa89c78:0x6a6a4a,l:dry?0xa89c78:0x6a6a4a,h:'ach',hc:dry?0xa89c78:0x5a5e46,x:['harness']};break;
  case'aa':d={x:['harness']};break;
  case'tank':case'arm':
    if(era===4)d={h:'tanker',hc:0x3a2a1a,x:['holster'],nogear:1};
    else if(era===5)d={u:0x6a6e4c,l:0x6a6e4c,h:'tanker',hc:0x3a2e22,x:['holster'],nogear:1};
    else d={u:dry?0xc0aa80:0x5e6248,l:dry?0xc0aa80:0x5e6248,h:'cvc',hc:dry?0xb8a880:0x4a5038,x:['holster'],nogear:1};break;
  case'snp':
    if(era===6&&y>=1965)d={h:'boonie',hc:dry?0xb8a880:0x4f5a3c,x:['ghillie'],gc:gh,nogear:1};
    else d={x:['ghillie'],gc:gh,nogear:1};break;
  case'sharp':d={u:0x2b4030,l:0x2b4030,h:'kepi',hc:0x2b4030,x:['holster']};break;
  case'lt':
    if(w.n.startsWith('American Rev'))d={u:0xd8cba0,l:0xc8b890,h:'slouch',hc:0x3a3028,x:['fringe'],nogear:1};
    else d={u:0x1e3a24,l:0x1e3a24,h:'shako',hc:0x1a1a1a,x:['trim'],tc:0x111111};break;
  case'mg':d={x:['bandolier'],both:1};break;
  case'art':
    if(era===1)d={u:0xc0b088,h:'kettle',x:['gambeson']};
    else if(era===2)d={u:0x1e2a4a,l:0xe2dccb,x:['trim'],tc:0xa02020};
    else if(era===3)d={x:['trim'],tc:0xa02020};
    else if(era>=4)d={nogear:1,x:['holster']};break;
  case'cav':
    if(era===2&&/Hussar/.test(n))d={u:0x3a5a9a,l:0xa8322b,h:'busby',hc:0xa8322b,x:['braid'],pc:0x3a5a9a,tc:0xe0c060,nogear:1};
    else if(era===2&&/Cuirassier/.test(n))d={h:'dragoon',x:['cuirass'],nogear:1};
    else if(era===2)d={u:0x2a5a3a,l:0xe2dccb,h:'dragoon',x:['trim'],tc:0xc0a040,nogear:1};
    else if(era===3)d={h:'slouch',hc:0x1a1a1a,x:['trim'],tc:0xd8b030,nogear:1};
    else if(era===4)d={x:['bandolier']};break;
  case'arch':
    if(/Ashigaru/.test(n))d={u:0x2a2a3a,h:'jingasa',hc:0x1a1a1a};
    else if(era===1)d={u:/Longbow/.test(n)?0xd8ccb0:0xa89870,h:'kettle',x:['gambeson']};
    else if(era===0)d={u:0xd8ccb0,h:'cap',hc:0x5a4030};break;
  case'char':d={u:0xe8e0c8,x:['scale']};break;
  }
  if(d){d.x=d.x||[];d.key=id+'|'+JSON.stringify(d)}return d};
window.NMLDATA={WARS,ERAS,WEAPONS,MELEE,TER,TOD,TACTIC,uniFor,dressFor};
})();
