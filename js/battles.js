/* No Man's Land — real battlefields and operations.
   Each war has several battles that actually happened. Deploying picks one at random (or the one you choose):
   it sets the ground, the weather, the time of day and the year, and your division is given the operation or
   task that its arm really carried out there. Ops are written for your side (team 0 in the archive).
   B(name, year, place, terrain, time of day, weather, description, ops)
   ops: { _: 'Title|Objective', <division id or arm>: 'Title|Objective' }  arms: inf arch cav char art navy mar air para arm snp door aa */
(function(){
const B=(n,y,p,t,tod,wx,d,o)=>({n,y,p,t,tod,wx,d,o:o||{}});
const BAT={
"Wars of Lagash and Umma":[
 B("Eannatum's war for the Gu-edin",-2450,"Gu-edin plain, Sumer","desert","noon",null,"Lagash's king leads a dense spear phalanx against Umma over the fertile border fields.",{_:"Eannatum's phalanx|Advance behind the wall of shields and break Umma's line on the disputed fields.",char:"The battle-carts of Lagash|Drive your onager cart down the flank and break up their spearmen."}),
 B("Lugalzagesi takes Lagash",-2350,"Girsu, Lagash","desert","dusk","dust","Umma's king Lugalzagesi storms the cities of Lagash and burns their temples.",{_:"Defence of Girsu|Hold the city approach against three assaults from Umma."})],
"Akkadian conquests":[
 B("Sargon defeats Lugalzagesi",-2334,"Uruk, Sumer","desert","haze",null,"Sargon of Akkad's archers and spearmen beat the coalition of Sumerian cities and take their king in a neck-stock.",{_:"Sargon's campaign against Uruk|Break the Sumerian battle line in front of Uruk.",arch:"Akkadian bowmen|Shoot down the packed Sumerian phalanx before it reaches your spearmen."}),
 B("Naram-Sin's war on the Lullubi",-2250,"Zagros mountains","mountain","noon",null,"Naram-Sin climbs into the Zagros to crush the Lullubi hill tribes, the victory carved on his famous stele.",{_:"Naram-Sin's mountain campaign|Fight up the slopes and drive the Lullubi off the high ground."})],
"Expulsion of the Hyksos":[
 B("Siege of Avaris",-1550,"Avaris, Nile Delta","desert","noon",null,"Ahmose I besieges the Hyksos capital in the eastern Delta and drives its rulers out of Egypt.",{_:"Ahmose's assault on Avaris|Hold the siege lines against Hyksos sorties.",navy:"The river fleet at Avaris|Fight from the Nile boats in the canals around the city.",char:"Ahmose's chariotry|Cut down the Hyksos chariots that come out of the gates."}),
 B("Siege of Sharuhen",-1545,"Sharuhen, southern Canaan","sand","haze","dust","Ahmose follows the Hyksos into Canaan and besieges their last stronghold for three years.",{_:"Pursuit to Sharuhen|Hold the siege camp against the defenders' raids."})],
"Egyptian conquest of Canaan":[
 B("Battle of Megiddo",-1457,"Megiddo, Jezreel Valley","desert","dawn",null,"Thutmose III takes the narrow Aruna pass his generals feared and surprises the Canaanite coalition outside Megiddo.",{_:"Thutmose III's march through the Aruna pass|Come out of the pass and break the coalition camped before Megiddo.",char:"The chariots of Thutmose|Charge the Canaanite chariots drawn up by the Kina brook."}),
 B("Thutmose crosses the Euphrates",-1446,"Carchemish on the Euphrates","sand","noon",null,"In his eighth campaign Thutmose carries boats overland and crosses the Euphrates into Mitanni.",{_:"The eighth campaign|Hold the crossing against the Mitanni counterattack."})],
"Egyptian–Hittite War":[
 B("Battle of Kadesh",-1274,"Kadesh on the Orontes","desert","haze",null,"Ramesses II's Amun division is ambushed by massed Hittite chariots, and fights on until the Ne'arin arrive.",{_:"The Amun division at Kadesh|Hold the camp against the Hittite chariot charge until relief arrives.",char:"Ramesses' chariots|Counter-charge the Hittite chariots while they loot the camp.",arch:"Archers of the Amun division|Shoot into the heavy three-man Hittite chariots as they come on."}),
 B("Siege of Dapur",-1269,"Dapur, northern Syria","mountain","noon",null,"Ramesses II storms the Hittite-held fortress of Dapur, his sons fighting at the walls.",{_:"Storming of Dapur|Hold the foot of the walls while the ladders go up."})],
"Late Bronze Age collapse":[
 B("Battle of Djahy",-1178,"Djahy, Levant coast","sand","dusk",null,"Ramesses III meets the Sea Peoples' land column with its ox-carts and families on the coast road.",{_:"Ramesses III's stand at Djahy|Stop the Sea Peoples' column on the coast road."}),
 B("Battle of the Delta",-1175,"Nile Delta","sand","haze",null,"Ramesses III traps the Sea Peoples' fleet in the river mouths and shoots it to pieces from the banks.",{_:"Ambush in the river mouths|Hold the banks while the archers shoot the invaders' ships.",navy:"The Delta fleet|Grapple the Sea Peoples' ships and sweep their decks.",arch:"Archers on the riverbank|Shoot into the raiders' ships as they are driven ashore."})],
"Shang–Zhou War":[
 B("Battle of Muye",-1046,"Muye, central China","grass","dawn",null,"King Wu of Zhou attacks the far larger Shang army at dawn; Shang conscripts turn their weapons and the dynasty falls.",{_:"King Wu's attack at Muye|Advance behind the chariots into the Shang host.",char:"The Zhou chariot vanguard|Lead the charge of three hundred chariots."})],
"Neo-Assyrian conquests":[
 B("Battle of Qarqar",-853,"Qarqar on the Orontes","desert","noon",null,"Shalmaneser III fights a coalition of twelve kings, among them Ahab of Israel with two thousand chariots.",{_:"Shalmaneser's campaign west|Break the coalition's line on the Orontes."}),
 B("Siege of Lachish",-701,"Lachish, Judah","sand","haze","dust","Sennacherib builds a siege ramp against Lachish and storms it with rams and archers, as his palace reliefs show.",{_:"The ramp at Lachish|Hold the siege ramp against the defenders' counterattacks.",arch:"Assyrian archers at Lachish|Shoot the defenders off the walls from behind your shield-bearer."}),
 B("Fall of Nineveh",-612,"Nineveh, Assyria","desert","dusk",null,"Babylonians and Medes besiege the Assyrian capital; the river floods the walls and the city falls.",{_:"Last stand at Nineveh|Hold the breach against the Medes and Babylonians."})],
"Achaemenid conquests":[
 B("Battle of Thymbra",-547,"Thymbra, Lydia","grass","noon",null,"Cyrus puts camels in front of his line; the Lydian horses panic at their smell and Croesus is beaten.",{_:"Cyrus against Croesus|Hold the line against the Lydian lancers.",cav:"The camel line|Ride your camels at the Lydian horse and scatter it."}),
 B("Battle of Opis",-539,"Opis on the Tigris","desert","haze",null,"Cyrus defeats the Babylonian army at Opis; Babylon opens its gates soon after.",{_:"The road to Babylon|Break the Babylonian army on the Tigris."}),
 B("Battle of Pelusium",-525,"Pelusium, Egypt","sand","noon","dust","Cambyses II defeats Psamtik III at the gateway to Egypt.",{_:"Cambyses invades Egypt|Break the Egyptian and Greek mercenary line at Pelusium."})],
"Greco-Persian Wars":[
 B("Battle of Marathon",-490,"Plain of Marathon, Attica","sand","dawn",null,"The Athenians strengthen their wings, charge at a run across the plain and envelop the Persian centre.",{_:"Miltiades' charge|Run the last stretch under the arrows and close with the Persian line.",arch:"Plataean light troops|Cover the hoplites' charge across the plain."}),
 B("Battle of Thermopylae",-480,"Pass of Thermopylae","mountain","noon",null,"Leonidas and the Greek allies hold the coastal pass for three days against Xerxes.",{_:"The pass at Thermopylae|Hold the narrows by the Phocian wall against wave after wave.",navy:"Artemisium|Hold the strait off Artemisium so the pass cannot be turned by sea."}),
 B("Battle of Salamis",-480,"Strait of Salamis","sand","dawn",null,"Themistocles lures the Persian fleet into the narrow strait and the Greek triremes ram it apart.",{_:"The strait of Salamis|Hold the beach on Psyttaleia as the fleets fight.",navy:"Themistocles' triremes|Ram the crowded Persian ships in the narrows.",mar:"Aristides on Psyttaleia|Land on Psyttaleia and destroy the Persian garrison."}),
 B("Battle of Plataea",-479,"Plataea, Boeotia","grass","dusk",null,"The Spartans stand under Persian arrows until the omens are good, then charge and kill Mardonius.",{_:"Pausanias at Plataea|Hold behind your shields under the arrows, then break the Persian line."})],
"Warring States period":[
 B("Battle of Guiling",-354,"Guiling, Wei","grass","mist",null,"Sun Bin besieges Wei's capital to relieve Zhao and ambushes the returning Wei army.",{_:"Besiege Wei to save Zhao|Spring the ambush on the Wei army hurrying home."}),
 B("Battle of Maling",-342,"Maling, Qi","forest","dusk",null,"Sun Bin fakes a rout by cutting campfires, then massed crossbows destroy the pursuing Wei army at night.",{_:"Sun Bin's ambush at Maling|Hold the road while the crossbows shoot into the Wei column.",arch:"Ten thousand crossbows|Shoot when the torch is lit by the tree."}),
 B("Battle of Changping",-260,"Changping, Shanxi","mountain","overcast",null,"Qin's general Bai Qi encircles the Zhao army and starves it into surrender.",{_:"Bai Qi's encirclement|Hold the ring against the trapped Zhao army's breakout."})],
"Peloponnesian War":[
 B("Battle of Pylos and Sphacteria",-425,"Sphacteria, Messenia","sand","noon",null,"Athenian light troops wear down Spartans trapped on the island of Sphacteria until they surrender.",{_:"The island of Sphacteria|Hold the beach against the Spartan hoplites.",arch:"Demosthenes' light troops|Shoot and sling into the Spartan ranks; never let them close."}),
 B("Battle of Delium",-424,"Delium, Boeotia","grass","dusk",null,"The Thebans deepen their phalanx to twenty-five ranks and drive the Athenians from the field; Socrates retreats with them.",{_:"The deep Theban phalanx|Hold the line as the Boeotian column pushes."}),
 B("Battle of Mantinea",-418,"Mantinea, Arcadia","grass","noon",null,"The largest land battle of the war: Sparta restores its power by beating Argos and its allies.",{_:"Agis at Mantinea|Advance in step to the pipes and break the allied line."})],
"Samnite Wars":[
 B("Battle of the Caudine Forks",-321,"Caudine Forks, Samnium","mountain","noon",null,"A Roman army is trapped in a mountain defile by the Samnites and forced under the yoke.",{_:"Trapped in the forks|Fight for the pass against the Samnites on the heights."}),
 B("Battle of Bovianum",-305,"Bovianum, Samnium","mountain","overcast",null,"Rome takes the Samnite capital and ends the Second Samnite War.",{_:"The march on Bovianum|Break the Samnite army before their capital."}),
 B("Battle of Sentinum",-295,"Sentinum, Umbria","grass","dusk",null,"Rome beats Samnites and Gauls together; the consul Decius Mus devotes himself to the gods to save the line.",{_:"The Battle of the Nations at Sentinum|Hold the left wing against the Gallic chariots."})],
"Wars of Alexander the Great":[
 B("Battle of the Granicus",-334,"River Granicus, Hellespont","grass","dusk",null,"Alexander leads the Companions straight across the river into the Persian cavalry on the far bank.",{_:"Across the Granicus|Force the river and climb the bank into the Persian line.",cav:"Companion cavalry at the Granicus|Charge across the ford behind Alexander."}),
 B("Battle of Issus",-333,"Issus, Cilicia","sand","noon",null,"On a narrow coastal plain Alexander smashes Darius' left and drives straight for the king.",{_:"Issus|Push the phalanx across the Pinarus river.",cav:"The charge at Darius|Wheel off the right and ride for the Persian king."}),
 B("Battle of Gaugamela",-331,"Gaugamela, Mesopotamia","desert","haze","dust","Darius' scythed chariots and huge army on a levelled plain; Alexander opens a gap and breaks the Persian empire.",{_:"Gaugamela|Open ranks to let the scythed chariots through, then hold.",cav:"The wedge at Gaugamela|Ride into the gap that opens in the Persian centre."}),
 B("Battle of the Hydaspes",-326,"Hydaspes river, Punjab","jungle","overcast","rain","Alexander crosses the flooded river in a storm and fights King Porus and his war elephants.",{_:"Crossing the Hydaspes|Hold the sarissas against Porus' elephants.",arch:"Agrianian javelinmen|Kill the mahouts and turn the elephants."})],
"Wars of the Diadochi":[
 B("Battle of Paraitakene",-317,"Paraitakene, Persia","steppe","dusk",null,"Eumenes and Antigonus fight a hard draw on the Iranian plateau.",{_:"Eumenes at Paraitakene|Hold the phalanx line against Antigonus."}),
 B("Battle of Gaza",-312,"Gaza","sand","noon",null,"Ptolemy and Seleucus defeat Demetrius with spiked iron chains laid against his elephants.",{_:"The chains at Gaza|Hold behind the spiked chains as the elephants come."}),
 B("Battle of Ipsus",-301,"Ipsus, Phrygia","steppe","haze",null,"Seleucus' elephants cut Demetrius off and Antigonus the One-Eyed dies on the field.",{_:"The elephant screen at Ipsus|Hold the line while the elephants keep Demetrius away."})],
"Punic Wars":[
 B("Battle of Mylae",-260,"Off Mylae, Sicily","sand","noon",null,"Rome's new fleet uses the corvus boarding bridge to turn a sea battle into an infantry fight.",{_:"The corvus at Mylae|Hold the beach while the fleet fights offshore.",navy:"Duilius' fleet|Drop the corvus and board the Carthaginian ships.",mar:"Over the corvus|Cross the boarding bridge and take the enemy deck."}),
 B("Battle of the Trebia",-218,"River Trebia, Cisalpine Gaul","snow","dawn","snow","Hannibal lures the Romans across the freezing river before breakfast and springs an ambush from the gully.",{_:"The freezing Trebia|Fight your way out of Hannibal's trap toward Placentia."}),
 B("Battle of Cannae",-216,"Cannae, Apulia","sand","noon","dust","Hannibal's crescent gives way, then closes; his cavalry seals the rear and the Roman army is destroyed.",{_:"Varro's attack at Cannae|Hold the line as the Carthaginians close around you.",cav:"The Roman horse at Cannae|Hold the riverside against Hasdrubal's heavy cavalry."}),
 B("Battle of Zama",-202,"Zama, North Africa","sand","haze",null,"Scipio opens lanes in his maniples for Hannibal's elephants, and Masinissa's cavalry returns to strike the rear.",{_:"Scipio at Zama|Open the lanes for the elephants, then close and hold.",cav:"Laelius and Masinissa|Drive off the Carthaginian horse and come back on Hannibal's rear."}),
 B("Siege of Carthage",-146,"Carthage","sand","dusk",null,"After three years of siege Scipio Aemilianus storms Carthage street by street.",{_:"The storming of Carthage|Hold the breach in the harbour wall."})],
"Kalinga War":[
 B("Battle of Kalinga",-261,"Daya river, near Dhauli","jungle","haze",null,"Ashoka's Maurya army conquers Kalinga at a cost so terrible he turns to Buddhism.",{_:"Ashoka's conquest of Kalinga|Hold the Mauryan line by the Daya river."})],
"Qin wars of unification":[
 B("Qin conquest of Zhao",-229,"Handan, Zhao","grass","overcast",null,"Wang Jian takes Zhao after its great general Li Mu is removed by court intrigue.",{_:"Wang Jian against Zhao|Break the Zhao army before Handan."}),
 B("Qin conquest of Chu",-224,"Qi county, Chu","grass","mist",null,"Wang Jian waits in camp for a year with 600,000 men, then strikes the Chu army as it withdraws and kills Xiang Yan.",{_:"Wang Jian's waiting war|Fall on the Chu army as it pulls back."})],
"Chu–Han Contention":[
 B("Battle of Pengcheng",-205,"Pengcheng","grass","dawn",null,"Xiang Yu's 30,000 cavalry ride back and rout Liu Bang's huge army in the Chu capital.",{_:"Rout at Pengcheng|Hold the river line against Xiang Yu's cavalry."}),
 B("Battle of Jingxing",-204,"Jingxing pass","mountain","noon",null,"Han Xin puts his army with its back to a river so it cannot run, while a raiding party takes the Zhao camp.",{_:"Back to the river|Hold with no way to retreat until the Zhao camp falls.",cav:"The two thousand banners|Slip into the empty Zhao camp and raise the Han flags."}),
 B("Battle of Gaixia",-202,"Gaixia","grass","mist",null,"Xiang Yu is surrounded; at night his men hear the songs of Chu from the Han lines and lose heart.",{_:"Songs of Chu at Gaixia|Hold the ring around Xiang Yu's army."})],
"Han–Xiongnu War":[
 B("The ambush at Mayi",-133,"Mayi, northern frontier","steppe","dusk",null,"The Han lay a 300,000-man trap for the Xiongnu chanyu, who discovers it and turns back.",{_:"The Mayi ambush|Hold the hidden line as the Xiongnu horse come up."}),
 B("Hexi campaign",-121,"Hexi Corridor","desert","haze","dust","Huo Qubing's fast cavalry raids drive the Xiongnu out of the Hexi Corridor.",{_:"Huo Qubing's raids|Hold the oasis against the Xiongnu counterattack.",cav:"Huo Qubing's riders|Ride deep and strike the Xiongnu camps."}),
 B("Battle of Mobei",-119,"North of the Gobi","steppe","dusk","dust","Wei Qing circles his wagons in a sandstorm and destroys the chanyu's army.",{_:"Wei Qing's wagon fort|Hold the wagon ring in the sandstorm."})],
"Gallic Wars":[
 B("Battle of Bibracte",-58,"Bibracte, central Gaul","grass","noon",null,"Caesar's legions on a hillside break the migrating Helvetii and storm their wagon laager.",{_:"Against the Helvetii|Throw pila and hold the slope, then push to the wagons."}),
 B("Battle of the Sabis",-57,"River Sabis","forest","overcast",null,"The Nervii burst out of the woods while the legions are building camp; Caesar seizes a shield and fights in the line.",{_:"Surprised at the Sabis|Form up where you stand and hold the Nervii."}),
 B("Siege of Alesia",-52,"Alesia, Gaul","forest","mist",null,"Caesar builds two rings of walls and fights Vercingetorix inside and a relief army outside at once.",{_:"The double wall at Alesia|Hold the outer works against the relief army.",cav:"Germanic horse at Alesia|Ride out and fall on the relieving Gauls."}),
 B("Battle of Gergovia",-52,"Gergovia, Auvergne","mountain","noon",null,"An assault up the hill fortress goes too far and Caesar suffers one of his few defeats.",{_:"The slope at Gergovia|Hold the hillside as the Gauls counterattack."})],
"Caesar's Civil War":[
 B("Battle of Dyrrhachium",-48,"Dyrrhachium, Illyria","sand","overcast",null,"Caesar tries to wall in Pompey's larger army and is badly beaten when Pompey breaks out.",{_:"The siege lines at Dyrrhachium|Hold the works against Pompey's breakout."}),
 B("Battle of Pharsalus",-48,"Pharsalus, Thessaly","sand","noon",null,"Caesar's hidden fourth line breaks Pompey's great cavalry charge with their javelins held as spears.",{_:"The fourth line at Pharsalus|Stand fast against the cavalry and thrust at their faces."}),
 B("Battle of Munda",-45,"Munda, Hispania","sand","haze",null,"The last great battle against the Pompeians; Caesar says he fought for his life.",{_:"Munda|Hold the slope against the Pompeian legions."})],
"Roman–Germanic wars":[
 B("Battle of the Teutoburg Forest",9,"Teutoburg Forest","forest","overcast","rain","Arminius ambushes three of Varus' legions strung out on a forest track in the rain.",{_:"Arminius' ambush|Attack the column as it struggles along the track."}),
 B("Battle of Idistaviso",16,"Idistaviso on the Weser","forest","dawn",null,"Germanicus avenges Varus by beating Arminius on the plain by the Weser.",{_:"Idistaviso|Hold the woodland edge against Germanicus' legions."})],
"Roman conquest of Britain":[
 B("Battle of the Medway",43,"River Medway, Kent","grass","overcast",null,"Batavian auxiliaries swim the river in armour and a two-day battle opens Britain to Rome.",{_:"Crossing the Medway|Hold the far bank once the Batavians are across."}),
 B("Battle of Caer Caradoc",50,"Welsh Marches","mountain","overcast","rain","Caratacus makes his last stand on a hill fort; the legions lock shields and storm the ramparts.",{_:"Storming Caratacus' hill|Climb the ramparts under the testudo."}),
 B("Battle of Mons Graupius",83,"Mons Graupius, Caledonia","moor","mist",null,"Agricola's auxiliaries win the day against the Caledonians without the legions ever being committed.",{_:"Agricola at Mons Graupius|Push the auxiliaries up the hill into the Caledonians."})],
"Boudica's revolt":[
 B("Sack of Camulodunum",60,"Camulodunum (Colchester)","grass","dusk",null,"The rebels overrun the Roman colony; its last defenders hold out in the temple of Claudius for two days.",{_:"The temple of Claudius|Hold out against the rebels storming the colony."}),
 B("Battle of Watling Street",61,"Watling Street, the Midlands","grass","overcast",null,"Suetonius picks a narrow valley with a forest behind; his outnumbered legions throw pila and drive the Britons back on their own wagons.",{_:"Suetonius' wedge|Throw the pila, then advance in wedge."})],
"First Jewish–Roman War":[
 B("Siege of Jotapata",67,"Jotapata, Galilee","mountain","noon",null,"Josephus holds Jotapata for 47 days against Vespasian.",{_:"Vespasian at Jotapata|Hold the ramp against sorties from the walls."}),
 B("Siege of Jerusalem",70,"Jerusalem","desert","haze","dust","Titus breaches the walls of Jerusalem and the Temple burns.",{_:"Titus storms Jerusalem|Hold the breach in the third wall."}),
 B("Siege of Masada",73,"Masada, Judaean desert","desert","noon","dust","The Tenth Legion builds a huge ramp up to the rock fortress.",{_:"The ramp at Masada|Hold the ramp as it climbs to the walls."})],
"Dacian Wars":[
 B("Second Battle of Tapae",101,"Tapae, Iron Gates","mountain","overcast","rain","Trajan beats Decebalus in a bloody battle at the gates of Dacia.",{_:"Trajan at Tapae|Force the pass at the Iron Gates."}),
 B("Battle of Adamclisi",102,"Adamclisi, Moesia","grass","overcast","snow","A winter battle against Dacians and their allies, remembered by Trajan's great trophy monument.",{_:"Winter at Adamclisi|Hold the frozen line against the Dacian falxmen."}),
 B("Siege of Sarmizegetusa",106,"Sarmizegetusa Regia","mountain","mist",null,"Trajan takes the Dacian mountain capital and Decebalus kills himself.",{_:"The Dacian capital|Hold the terraces below the walls."})],
"Marcomannic Wars":[
 B("Battle of Carnuntum",170,"Carnuntum, Danube","forest","overcast",null,"The Marcomanni crush a Roman army and pour into Italy.",{_:"Carnuntum|Hold the Danube road as the Marcomanni break through."}),
 B("Battle on the frozen Danube",173,"The frozen Danube","snow","overcast","snow","Iazyges horsemen attack legionaries on the ice; the Romans brace their shields and drag riders from the saddle.",{_:"Fight on the ice|Brace your shield on the ice and pull the riders down."})],
"Three Kingdoms wars":[
 B("Battle of Guandu",200,"Guandu, Yellow River","grass","dawn",null,"Cao Cao raids Yuan Shao's grain depot at Wuchao and breaks a much larger army.",{_:"Guandu|Hold the earthworks until the grain stores burn.",cav:"The raid on Wuchao|Ride by night and burn Yuan Shao's grain."}),
 B("Battle of Red Cliffs",208,"Red Cliffs, Yangtze","forest","dusk",null,"Fireships set Cao Cao's chained fleet ablaze and the allies of Sun Quan and Liu Bei win.",{_:"Red Cliffs|Hold the shore as the fleet burns.",navy:"Huang Gai's fireships|Sail the burning ships into Cao Cao's chained fleet."}),
 B("Battle of Wuzhang Plains",234,"Wuzhang Plains","grass","mist",null,"Zhuge Liang's last northern expedition faces Sima Yi, who refuses to fight.",{_:"Zhuge Liang's last campaign|Hold the farmed plain against Wei."})],
"Roman–Sasanian wars":[
 B("Battle of Edessa",260,"Edessa","desert","haze",null,"Shapur I defeats and captures the emperor Valerian, the only Roman emperor taken alive.",{_:"Valerian at Edessa|Fight through the Persian cavalry toward Edessa."}),
 B("Siege of Amida",359,"Amida on the Tigris","desert","noon","dust","Shapur II besieges Amida for 73 days; Ammianus Marcellinus is inside.",{_:"Amida|Hold the walls against the Persian mounds and elephants."}),
 B("Battle of Nineveh",627,"Nineveh","desert","mist",null,"Heraclius fights all day in fog and kills the Persian general Rhahzadh in single combat.",{_:"Heraclius at Nineveh|Hold the line in the fog."})],
"Hunnic invasions":[
 B("Battle of the Utus",447,"River Utus, Moesia","steppe","dusk",null,"An Eastern Roman army is destroyed by Attila but bleeds the Huns badly.",{_:"The Utus|Hold the river against Attila's horsemen."}),
 B("Battle of the Catalaunian Plains",451,"Catalaunian Plains, Gaul","grass","dusk",null,"Aetius and the Visigoths stop Attila; the fighting goes on into the night.",{_:"Aetius' stand|Hold the ridge against the Huns and their allies.",cav:"Visigothic horse|Charge down the slope at Attila's flank."})],
"Gothic War of 376–382":[
 B("Battle of Ad Salices",377,"Ad Salices, Thrace","grass","overcast",null,"Romans and Goths fight a bloody draw around the Gothic wagon laager.",{_:"Ad Salices|Assault the wagon laager."}),
 B("Battle of Adrianople",378,"Adrianople, Thrace","grass","dusk","dust","The Gothic cavalry returns from foraging and crushes the army of Valens; the emperor dies.",{_:"Valens at Adrianople|Hold the line as the Gothic horse come back."})],
"Gothic War":[
 B("Siege of Rome",537,"Rome","mountain","overcast",null,"Belisarius holds Rome for a year against Vitiges and the Ostrogoths.",{_:"Belisarius holds Rome|Hold the Aurelian walls against the Gothic assault."}),
 B("Battle of Taginae",552,"Taginae, Apennines","mountain","noon",null,"Narses' dismounted lancers and archers in a crescent destroy Totila's cavalry charge.",{_:"Narses at Taginae|Hold the crescent as the Gothic cavalry charges.",arch:"The archers' crescent|Shoot into the flanks of the charging horse."}),
 B("Battle of Mons Lactarius",553,"Mons Lactarius, Campania","mountain","dawn",null,"The last Ostrogoths fight on foot to the end below Vesuvius.",{_:"Mons Lactarius|Break the last Gothic shield wall."})]
};
window.NMLBAT=BAT;window.NMLB=B;
})();
(function(){const B=window.NMLB;Object.assign(window.NMLBAT,{
"Arab–Byzantine wars":[
 B("Battle of the Yarmouk",636,"Yarmouk river, Syria","desert","haze","dust","Over six days Khalid ibn al-Walid's army destroys the Byzantine field army and Syria is lost to the empire.",{_:"Six days on the Yarmouk|Hold the line on the fifth day as the Arab cavalry strikes.",cav:"The mobile guard|Cut between the Byzantine horse and foot."}),
 B("Siege of Constantinople",717,"Constantinople","sand","overcast",null,"Greek fire burns the Umayyad fleet and the land walls hold through a terrible winter.",{_:"The Theodosian walls|Hold the land walls against the Umayyad assault.",navy:"Greek fire|Spray Greek fire into the Umayyad fleet."}),
 B("Battle of Akroinon",740,"Akroinon, Phrygia","mountain","noon",null,"Leo III and Constantine V beat an Umayyad raiding army deep in Anatolia.",{_:"Akroinon|Break the raiding army on the plateau."})],
"Byzantine–Bulgarian wars":[
 B("Battle of Pliska",811,"Varbitsa pass, Balkans","mountain","dawn",null,"Khan Krum traps Emperor Nikephoros' army in a walled pass and kills the emperor.",{_:"Krum's trap|Fight your way to the palisade blocking the pass."}),
 B("Battle of Achelous",917,"Achelous river, Thrace","grass","dusk",null,"Tsar Simeon's cavalry crushes a huge Byzantine army by the river.",{_:"Achelous|Hold the river bank as Simeon's horse strikes."}),
 B("Battle of Kleidion",1014,"Kleidion pass, Belasitsa","mountain","mist",null,"Basil II's troops climb over the mountain to take the Bulgarian walls in the pass from behind.",{_:"Kleidion|Storm the wall in the pass while Xiphias' men come over the ridge."})],
"Reconquista":[
 B("Battle of Covadonga",722,"Covadonga, Asturias","mountain","mist",null,"Pelagius and the Asturians beat an Umayyad force in a mountain valley.",{_:"Pelagius at Covadonga|Hold the narrow valley below the cave."}),
 B("Battle of Sagrajas",1086,"Sagrajas, Badajoz","sand","dawn",null,"The Almoravids under Yusuf ibn Tashfin defeat Alfonso VI with drums and a disciplined counterattack.",{_:"Sagrajas|Hold the camp against the Almoravid drums."}),
 B("Battle of Las Navas de Tolosa",1212,"Las Navas de Tolosa, Sierra Morena","mountain","dawn",null,"A shepherd guides the Christian kings over the mountains and they break the Almohad army.",{_:"Las Navas de Tolosa|Climb to the Almohad camp and break the chained guard.",cav:"The charge of the three kings|Lead the final charge into the Almohad reserve."}),
 B("Fall of Granada",1491,"Vega of Granada","sand","noon",null,"Ferdinand and Isabella besiege the last Muslim kingdom in Iberia; it surrenders in January 1492.",{_:"The Vega of Granada|Hold the siege camp at Santa Fe against sorties."})],
"An Lushan Rebellion":[
 B("Battle of Tong Pass",756,"Tong Pass","mountain","dusk",null,"Ordered out of their strong position, the Tang army is destroyed and the road to Chang'an opens.",{_:"Tong Pass|Hold the pass against the rebel army."}),
 B("Battle of Suiyang",757,"Suiyang","grass","overcast",null,"Zhang Xun holds Suiyang for ten months, stopping the rebels reaching the south.",{_:"Zhang Xun at Suiyang|Hold the city walls against the rebel assault."}),
 B("Battle of Xiangji Temple",757,"Xiangji Temple, near Chang'an","grass","dawn",null,"Tang troops and Uyghur cavalry retake Chang'an.",{_:"Retaking Chang'an|Hold the line by the temple while the Uyghur horse turns the flank.",cav:"Uyghur horsemen|Ride round and strike the rebels from behind."})],
"Saxon Wars":[
 B("Siege of the Eresburg",772,"Eresburg, Saxony","forest","overcast",null,"Charlemagne takes the Eresburg and cuts down the Saxon sacred pillar, the Irminsul.",{_:"Eresburg|Storm the Saxon fortress."}),
 B("Battle of the Süntel",782,"Süntel hills","forest","mist",null,"Widukind's Saxons destroy a Frankish army that attacks too eagerly.",{_:"Süntel|Hold the hillside against the Frankish charge."}),
 B("Battle of Detmold",783,"Detmold","forest","overcast","rain","Charlemagne himself leads the Franks against Widukind.",{_:"Detmold|Push the Saxon shield wall off the ridge."})],
"Viking raids":[
 B("Raid on Lindisfarne",793,"Lindisfarne, Northumbria","grass","dawn",null,"Norse raiders sack the island monastery; the Viking age begins.",{_:"Lindisfarne|Hold the shore as the longships land.",mar:"The longships at Lindisfarne|Run up the beach and into the monastery."}),
 B("Battle of Edington",878,"Edington, Wessex","grass","overcast",null,"Alfred comes out of the marshes and breaks Guthrum's Great Heathen Army.",{_:"Alfred at Edington|Lock shields and push the Danes off the down."}),
 B("Battle of Maldon",991,"Maldon, Essex","moor","overcast",null,"Byrhtnoth lets the Vikings cross the causeway to fight fairly, and dies; the poem remembers his men.",{_:"The causeway at Maldon|Hold the shield wall after the Vikings cross."}),
 B("Battle of Stamford Bridge",1066,"Stamford Bridge, Yorkshire","grass","noon",null,"Harold Godwinson surprises Harald Hardrada; a lone Norseman holds the bridge for a while.",{_:"Stamford Bridge|Hold the shield wall on the far side of the Derwent."})],
"Norman Conquest of England":[
 B("Battle of Hastings",1066,"Senlac Hill, Sussex","grass","dawn",null,"Harold's shield wall holds the ridge all day until feigned flights and arrows break it.",{_:"The shield wall on Senlac Ridge|Hold the ridge against the Norman knights.",arch:"Norman archers at Hastings|Shoot high over the shield wall.",cav:"Norman knights at Hastings|Charge up the slope, then feign a flight."}),
 B("Siege of Exeter",1068,"Exeter, Devon","moor","overcast",null,"William besieges Exeter for eighteen days.",{_:"Exeter|Hold the city walls against William."}),
 B("Harrying of the North",1069,"Yorkshire","snow","overcast","snow","William crushes the northern rising in winter.",{_:"The northern rising|Fight the Norman columns in the snow."})],
"The Crusades":[
 B("Battle of Dorylaeum",1097,"Dorylaeum, Anatolia","steppe","dawn",null,"Seljuk horse archers surround the first crusader column until the second arrives.",{_:"Dorylaeum|Hold the camp by the marsh until help comes."}),
 B("Siege of Jerusalem",1099,"Jerusalem","desert","noon","dust","The crusaders roll siege towers against the walls and take the city.",{_:"The siege towers at Jerusalem|Hold the foot of the tower until the bridge drops."}),
 B("Battle of Hattin",1187,"Horns of Hattin, Galilee","desert","haze","dust","Saladin traps the thirsty crusader army on a waterless plain and sets the scrub alight.",{_:"Hattin|Hold the Horns of Hattin as the smoke blows in."}),
 B("Battle of Arsuf",1191,"Arsuf, coast of Palestine","sand","noon",null,"Richard the Lionheart's column marches under arrows until the Hospitallers charge.",{_:"Arsuf|March in close order under the arrows, then charge.",cav:"The Hospitaller charge|Charge before the king's signal."})],
"Genpei War":[
 B("Battle of Kurikara",1183,"Kurikara pass","mountain","dusk",null,"Minamoto Yoshinaka drives oxen with torches on their horns into the Taira camp at night.",{_:"Kurikara|Hold the pass as the burning oxen come down."}),
 B("Battle of Ichi-no-Tani",1184,"Ichi-no-Tani, Settsu","sand","dawn",null,"Minamoto Yoshitsune leads horsemen down a cliff thought impossible to ride.",{_:"Ichi-no-Tani|Hold the beach fortress.",cav:"Down the cliff|Ride down the Hiyodorigoe cliff behind Yoshitsune."}),
 B("Battle of Dan-no-ura",1185,"Dan-no-ura strait","sand","noon",null,"The Minamoto win the final sea battle as the tide turns; the child emperor is lost.",{_:"Dan-no-ura|Hold the shore as the tide turns.",navy:"The turning tide|Shoot the Taira rowers and close in."})],
"Mongol invasions":[
 B("Battle of the Kalka River",1223,"Kalka River","steppe","dusk",null,"Subutai and Jebe feign retreat for days and then destroy the Rus princes.",{_:"Kalka|Turn on the pursuing Rus when the signal comes.",cav:"The feigned retreat|Ride away, then wheel and strike."}),
 B("Battle of Legnica",1241,"Legnica, Silesia","grass","overcast",null,"The Mongols use smoke and a feigned flight to destroy the army of Henry the Pious.",{_:"Legnica|Draw the knights into the smoke."}),
 B("Battle of Mohi",1241,"Sajó river, Hungary","steppe","dawn",null,"Batu and Subutai cross the Sajó at dawn and surround the Hungarian wagon camp.",{_:"Mohi|Take the bridge over the Sajó."}),
 B("Battle of Ain Jalut",1260,"Ain Jalut, Galilee","desert","haze",null,"The Mamluks under Qutuz and Baybars defeat a Mongol army with their own feigned retreat.",{_:"Ain Jalut|Hold the valley mouth against the Mamluk trap."})],
"Byzantine–Ottoman wars":[
 B("Battle of Bapheus",1302,"Bapheus, near Nicomedia","sand","noon",null,"Osman I defeats a Byzantine force; the Ottoman state begins.",{_:"Bapheus|Break the Byzantine line."}),
 B("Battle of Pelekanon",1329,"Pelekanon, Bithynia","grass","dusk",null,"Orhan defeats Andronikos III; Byzantine Asia falls away.",{_:"Pelekanon|Hold the hills against the Byzantine attack."}),
 B("Fall of Constantinople",1453,"Constantinople","sand","dawn",null,"Mehmed II's great cannon batter the land walls and the city falls on 29 May.",{_:"The last assault on Constantinople|Hold the stockade at the St Romanus gate.",art:"The Ottoman great guns|Keep the bombards firing on the land walls."})],
"Mongol invasions of Japan":[
 B("Bun'ei invasion",1274,"Hakata Bay, Kyushu","sand","overcast",null,"Mongol and Korean troops land at Hakata with exploding bombs and massed archery; samurai fight on the beaches.",{_:"Hakata Bay, 1274|Hold the beach against the landing.",mar:"The landing at Hakata|Get off the boats and up the beach."}),
 B("Kōan invasion",1281,"Takashima, Imari Bay","sand","overcast","rain","A huge fleet waits off the stone wall at Hakata until a typhoon, the kamikaze, wrecks it.",{_:"The stone wall at Hakata|Hold the bay wall; raid the fleet by night."})],
"Wars of Scottish Independence":[
 B("Battle of Stirling Bridge",1297,"Stirling Bridge","moor","overcast",null,"Wallace and Moray wait until half the English army is across the narrow bridge, then attack.",{_:"Stirling Bridge|Strike the English as they cross the bridge."}),
 B("Battle of Falkirk",1298,"Falkirk","moor","overcast",null,"Edward I's longbowmen break Wallace's schiltrons.",{_:"Falkirk|Hold the schiltron under the arrows."}),
 B("Battle of Bannockburn",1314,"Bannockburn, Stirling","moor","dawn",null,"Robert the Bruce's schiltrons advance and push the English knights into the burn.",{_:"Bannockburn|Advance the schiltron into the English horse."}),
 B("Battle of Halidon Hill",1333,"Halidon Hill, Berwick","moor","overcast",null,"Scots attack uphill through marsh into English archery.",{_:"Halidon Hill|Climb through the bog to the English line."})],
"Hundred Years' War":[
 B("Battle of Crécy",1346,"Crécy-en-Ponthieu","grass","dusk","rain","Edward III's longbowmen cut down the Genoese crossbowmen and fifteen French charges.",{_:"The longbows at Crécy|Hold the slope below the windmill.",arch:"English longbowmen at Crécy|Shoot down the crossbowmen and the charges."}),
 B("Battle of Poitiers",1356,"Poitiers","forest","dawn",null,"The Black Prince's army captures King John II of France.",{_:"Poitiers|Hold the hedge line and the vineyards."}),
 B("Battle of Agincourt",1415,"Agincourt, Artois","mud","overcast","rain","Henry V's archers behind sharpened stakes cut down French men-at-arms struggling through the mud.",{_:"Agincourt|Hold between the woods as the French wade through the mud.",arch:"Behind the stakes|Plant your stake and shoot into the advancing men-at-arms."}),
 B("Siege of Orléans",1429,"Orléans","grass","overcast",null,"Joan of Arc relieves Orléans and the English siege collapses.",{_:"Les Tourelles|Hold the bridge fort against Joan's assault."}),
 B("Battle of Castillon",1453,"Castillon, Gascony","forest","noon",null,"French guns destroy Talbot's attack and end the war.",{_:"Castillon|Charge the French artillery park."})],
"Ottoman–Hungarian wars":[
 B("Battle of Kosovo",1389,"Kosovo Field","steppe","noon",null,"Serbs and Ottomans fight to mutual ruin; both Prince Lazar and Sultan Murad die.",{_:"Kosovo Field|Hold the line on the field of blackbirds."}),
 B("Battle of Nicopolis",1396,"Nicopolis on the Danube","steppe","noon",null,"French knights charge uphill too early and the crusade is destroyed.",{_:"Nicopolis|Hold the stake line against the knights."}),
 B("Siege of Belgrade",1456,"Belgrade","grass","dusk",null,"John Hunyadi and the crusade of John of Capistrano break Mehmed II's siege.",{_:"Belgrade|Hold the walls, then sally out."}),
 B("Battle of Mohács",1526,"Mohács","steppe","dusk","rain","Suleiman the Magnificent destroys the Hungarian army in under two hours.",{_:"Mohács|Hold the line by the guns."})],
"Conquests of Timur":[
 B("Battle of the Terek River",1395,"Terek River, Caucasus","steppe","dusk",null,"Timur crushes Tokhtamysh of the Golden Horde.",{_:"Terek|Hold the line against the Golden Horde."}),
 B("Sack of Delhi",1398,"Delhi","desert","haze","dust","Timur beats the Delhi Sultanate's elephants with caltrops and burning camels.",{_:"Delhi|Hold the ditch and caltrops against the elephants."}),
 B("Battle of Ankara",1402,"Ankara","steppe","noon","dust","Timur captures Sultan Bayezid I.",{_:"Ankara|Break the Ottoman line after cutting their water."})],
"Hussite Wars":[
 B("Battle of Sudoměř",1420,"Sudoměř, Bohemia","grass","dusk",null,"Jan Žižka's wagons on a pond dam hold off armoured cavalry.",{_:"The pond dam at Sudoměř|Hold between the wagons and the pond."}),
 B("Battle of Vítkov Hill",1420,"Vítkov Hill, Prague","grass","noon",null,"Žižka holds the hill above Prague against the crusaders.",{_:"Vítkov|Hold the hilltop earthworks."}),
 B("Battle of Domažlice",1431,"Domažlice","forest","dusk",null,"The crusader army flees at the sound of the Hussites' battle hymn.",{_:"Domažlice|Advance the war wagons singing."}),
 B("Battle of Lipany",1434,"Lipany","grass","overcast",null,"Moderate Hussites lure the radicals out of their wagon fort and destroy them.",{_:"Lipany|Hold the wagon fort."})],
"Wars of the Roses":[
 B("First Battle of St Albans",1455,"St Albans","grass","noon",null,"The first battle of the wars is fought in the town's streets.",{_:"St Albans|Fight through the gardens into the market place."}),
 B("Battle of Towton",1461,"Towton, Yorkshire","snow","overcast","snow","The bloodiest battle on English soil: Yorkist archers shoot with the snowstorm at their backs.",{_:"Towton|Hold the plateau in the snowstorm.",arch:"Fauconberg's archers|Shoot with the wind, then step back and let them waste their arrows."}),
 B("Battle of Barnet",1471,"Barnet","grass","mist",null,"In thick fog Lancastrians attack their own men by mistake and Warwick is killed.",{_:"Barnet|Hold your line in the fog."}),
 B("Battle of Bosworth",1485,"Bosworth Field","grass","dawn",null,"Richard III charges at Henry Tudor and is killed when the Stanleys join the fight.",{_:"Bosworth|Hold the ridge by the marsh."})],
"Sengoku period wars":[
 B("Battle of Okehazama",1560,"Okehazama, Owari","forest","overcast","rain","Oda Nobunaga's small force attacks Imagawa Yoshimoto's camp in a rainstorm.",{_:"Okehazama|Attack the Imagawa camp in the storm."}),
 B("Fourth Battle of Kawanakajima",1561,"Kawanakajima plain","forest","mist",null,"Uesugi and Takeda armies meet in the morning fog.",{_:"Kawanakajima|Hold the plain as the fog lifts."}),
 B("Battle of Nagashino",1575,"Nagashino, Mikawa","forest","overcast",null,"Nobunaga's arquebusiers behind palisades break the Takeda cavalry.",{_:"Nagashino|Hold the palisade by the Rengo river.",cav:"The Takeda charge|Charge the palisades."}),
 B("Battle of Sekigahara",1600,"Sekigahara","forest","mist",null,"Kobayakawa's defection decides the battle for Tokugawa Ieyasu.",{_:"Sekigahara|Hold the line in the fog."})],
"Burgundian Wars":[
 B("Battle of Grandson",1476,"Grandson","grass","overcast",null,"The Swiss pike squares rout Charles the Bold.",{_:"Grandson|Advance the pike square."}),
 B("Battle of Murten",1476,"Murten","grass","overcast","rain","The Swiss storm the Burgundian hedge and drive Charles' army into the lake.",{_:"Murten|Storm the green hedge."}),
 B("Battle of Nancy",1477,"Nancy","snow","overcast","snow","In the snow, the Swiss outflank the Burgundians and Charles the Bold is killed.",{_:"Nancy|Hold the front while the Swiss go round."})]
});})();
(function(){const B=window.NMLB;Object.assign(window.NMLBAT,{
"Italian Wars":[
 B("Battle of Fornovo",1495,"Fornovo, Taro valley","grass","overcast","rain","Charles VIII fights his way home through the League of Venice in a rain-swollen river valley.",{_:"Fornovo|Hold the riverbank as the League crosses the Taro."}),
 B("Battle of Cerignola",1503,"Cerignola, Apulia","grass","dusk",null,"Gonzalo de Córdoba's arquebusiers behind a ditch win the first battle decided by gunpowder small arms.",{_:"The ditch at Cerignola|Hold the vineyard ditch and fire into the French charge."}),
 B("Battle of Marignano",1515,"Marignano, Lombardy","grass","dusk",null,"Two days of fighting: French guns and gendarmes break the Swiss pikes.",{_:"Marignano|Hold against the Swiss pike columns.",art:"Francis I's guns|Fire into the Swiss columns."}),
 B("Battle of Pavia",1525,"Pavia, Lombardy","grass","mist",null,"Imperial arquebusiers in the park of Mirabello destroy the French gendarmes; Francis I is captured.",{_:"The park at Pavia|Fire from the hedges as the gendarmes charge in the fog."})],
"Spanish conquest of the Aztec Empire":[
 B("La Noche Triste",1520,"Tlacopan causeway, Tenochtitlan","jungle","dusk","rain","Cortés' men flee the city at night along the causeway under attack from canoes.",{_:"The causeway|Fight along the causeway against the canoes."}),
 B("Battle of Otumba",1520,"Otumba","sand","noon",null,"The battered Spanish and Tlaxcalans break the Aztec army by killing its commander.",{_:"Otumba|Hold the square until the horsemen reach the standard."}),
 B("Siege of Tenochtitlan",1521,"Tenochtitlan","jungle","haze",null,"Brigantines on the lake and Tlaxcalan allies take the Aztec capital street by street.",{_:"Tenochtitlan|Hold the causeway breach.",navy:"The lake brigantines|Shoot from the brigantines into the war canoes."})],
"Ottoman–Habsburg wars":[
 B("Siege of Vienna",1529,"Vienna","grass","overcast","rain","Suleiman's first siege of Vienna fails in the autumn rains.",{_:"Vienna 1529|Hold the breach at the Kärntnertor."}),
 B("Siege of Szigetvár",1566,"Szigetvár","grass","dusk",null,"Nikola Zrinski holds Szigetvár to the death; Suleiman dies in his tent.",{_:"Szigetvár|Hold the inner fortress; sally at the end."}),
 B("Battle of Saint Gotthard",1664,"Saint Gotthard, Rába river","grass","noon",null,"Montecuccoli's imperial army throws the Ottomans back across the Rába.",{_:"Saint Gotthard|Throw the Ottomans back over the river."})],
"Spanish conquest of the Inca Empire":[
 B("Battle of Cajamarca",1532,"Cajamarca","mountain","dusk",null,"Pizarro's men burst out of the buildings around the square and seize Atahualpa.",{_:"Cajamarca|Hold the square until Atahualpa is taken."}),
 B("Siege of Cusco",1536,"Sacsayhuamán, Cusco","mountain","overcast",null,"Manco Inca's huge army besieges the Spanish in Cusco; they storm the fortress of Sacsayhuamán.",{_:"Sacsayhuamán|Storm the terraces of the fortress."})],
"Eighty Years' War":[
 B("Battle of Heiligerlee",1568,"Heiligerlee, Groningen","moor","overcast",null,"The first rebel victory of the Dutch Revolt.",{_:"Heiligerlee|Draw the Spanish into the marsh."}),
 B("Siege of Leiden",1574,"Leiden","mud","overcast","rain","The Dutch break the dikes and sail the relief fleet over the flooded land.",{_:"Leiden|Hold the walls until the water comes.",navy:"The Sea Beggars|Sail over the flooded fields to relieve Leiden."}),
 B("Battle of Nieuwpoort",1600,"Nieuwpoort dunes","sand","noon",null,"Maurice of Nassau's drilled army beats the Spanish veterans on the beach and dunes.",{_:"Nieuwpoort|Hold the dunes by the beach."}),
 B("Siege of Breda",1624,"Breda","mud","overcast",null,"Spínola takes Breda after a year.",{_:"Breda|Hold the siege lines."})],
"Imjin War":[
 B("Siege of Dongnae",1592,"Dongnae, near Busan","mountain","dawn",null,"Korean defenders face the first Japanese landing.",{_:"Dongnae|Hold the walls against the arquebuses."}),
 B("Battle of Hansan Island",1592,"Hansan Island","sand","noon",null,"Admiral Yi Sun-sin's crane-wing formation and turtle ships destroy a Japanese fleet.",{_:"Hansan Island|Hold the shore as the fleets meet.",navy:"Yi Sun-sin's crane wing|Close the crane wing and fire."}),
 B("Battle of Haengju",1593,"Haengju fortress","mountain","overcast",null,"Kwon Yul holds a hill fortress with hwacha rocket carts and women carrying stones.",{_:"Haengju|Hold the palisade on the hill.",art:"The hwacha|Fire the rocket carts into the assault."}),
 B("Siege of Pyongyang",1593,"Pyongyang","snow","overcast","snow","Ming and Korean forces retake Pyongyang in winter.",{_:"Pyongyang|Storm the gates."})],
"Thirty Years' War":[
 B("Battle of White Mountain",1620,"White Mountain, Prague","grass","mist",null,"The Catholic League crushes the Bohemian rebels in an hour.",{_:"White Mountain|Hold the hill."}),
 B("Battle of Breitenfeld",1631,"Breitenfeld","grass","dusk","dust","Gustavus Adolphus' flexible brigades and mobile guns beat Tilly's tercios.",{_:"Breitenfeld|Wheel to face the flank as the Saxons run.",art:"Swedish regimental guns|Turn the captured guns on the tercios."}),
 B("Battle of Lützen",1632,"Lützen","grass","mist",null,"Gustavus Adolphus is killed in the fog; the Swedes win anyway.",{_:"Lützen|Push through the fog to the windmill hill."}),
 B("Battle of Rocroi",1643,"Rocroi","forest","dawn",null,"The young Duke of Enghien breaks the Spanish tercios.",{_:"Rocroi|Charge the Spanish tercio."})],
"Ming–Qing transition":[
 B("Battle of Sarhū",1619,"Sarhū","snow","overcast","snow","Nurhaci destroys the four Ming columns one at a time.",{_:"Sarhū|Hold against the Manchu banners."}),
 B("Battle of Ningyuan",1626,"Ningyuan","snow","overcast",null,"Yuan Chonghuan's Portuguese cannon repel Nurhaci.",{_:"Ningyuan|Hold the walls by the cannon.",art:"The red barbarian cannon|Fire into the Manchu assault."}),
 B("Battle of Shanhai Pass",1644,"Shanhai Pass","mountain","haze","dust","Wu Sangui opens the pass and the Qing and Wu defeat Li Zicheng in a dust storm.",{_:"Shanhai Pass|Hold the pass until the banners come through."})],
"English Civil War":[
 B("Battle of Edgehill",1642,"Edgehill, Warwickshire","grass","dusk",null,"The first pitched battle; Rupert's cavalry charges off the field.",{_:"Edgehill|Hold the infantry fight in the centre."}),
 B("Battle of Marston Moor",1644,"Marston Moor","moor","dusk","rain","Cromwell's horse breaks the royalists in an evening thunderstorm.",{_:"Marston Moor|Advance in the storm.",cav:"Cromwell's Ironsides|Charge, then rally and charge again."}),
 B("Battle of Naseby",1645,"Naseby","grass","noon",null,"The New Model Army destroys Charles I's main army.",{_:"Naseby|Hold the centre on the ridge."})],
"Anglo-Dutch Wars":[
 B("Four Days' Battle",1666,"Off the Flanders coast","sand","overcast",null,"One of the longest naval battles in history.",{_:"Four days off Flanders|Hold the coast fort.",navy:"The line of battle|Keep your place in the line and fire broadsides."}),
 B("Raid on the Medway",1667,"Chatham, River Medway","mud","dawn",null,"The Dutch break the chain at Chatham and tow off the English flagship.",{_:"The chain at Chatham|Break the chain and take the ships.",mar:"Dutch marines at Sheerness|Land and take the fort at Sheerness."}),
 B("Battle of Texel",1673,"Off Texel","sand","overcast",null,"De Ruyter saves the Dutch Republic from invasion.",{_:"Texel|Hold the beach against the landing force."})],
"Great Turkish War":[
 B("Battle of Vienna",1683,"Kahlenberg, Vienna","forest","dusk",null,"Jan Sobieski leads the largest cavalry charge in history down the Kahlenberg.",{_:"Relief of Vienna|Advance through the vineyards.",cav:"The winged hussars|Charge down the Kahlenberg."}),
 B("Siege of Buda",1686,"Buda","grass","overcast",null,"The Holy League storms Buda.",{_:"Buda|Storm the breach."}),
 B("Battle of Zenta",1697,"Zenta, Tisza river","grass","dusk",null,"Prince Eugene catches the Ottoman army crossing the Tisza.",{_:"Zenta|Attack before the crossing is done."})],
"Great Northern War":[
 B("Battle of Narva",1700,"Narva","snow","overcast","snow","Charles XII attacks in a snowstorm that blows into the Russian faces.",{_:"Narva|Attack the Russian lines with the snow at your back."}),
 B("Battle of Fraustadt",1706,"Fraustadt","snow","overcast",null,"Rehnskiöld's double envelopment destroys a Saxon-Russian army.",{_:"Fraustadt|Close the envelopment."}),
 B("Battle of Poltava",1709,"Poltava","steppe","dawn",null,"Peter the Great's redoubts break the Swedish army.",{_:"Poltava|Get past the redoubts."})],
"War of the Spanish Succession":[
 B("Battle of Blenheim",1704,"Blenheim, Bavaria","grass","noon",null,"Marlborough and Eugene destroy the Franco-Bavarian army.",{_:"Blenheim|Hold the Nebel stream."}),
 B("Battle of Ramillies",1706,"Ramillies","grass","noon",null,"Marlborough feints on the right and breaks the centre.",{_:"Ramillies|Hold the right, then move."}),
 B("Battle of Malplaquet",1709,"Malplaquet","forest","mist",null,"The bloodiest battle of the century.",{_:"Malplaquet|Assault the woods."})],
"War of the Austrian Succession":[
 B("Battle of Mollwitz",1741,"Mollwitz, Silesia","snow","overcast","snow","Prussian infantry holds when Frederick has already ridden away.",{_:"Mollwitz|Hold in the snow."}),
 B("Battle of Dettingen",1743,"Dettingen","grass","noon",null,"George II leads his army in person.",{_:"Dettingen|Hold the line."}),
 B("Battle of Fontenoy",1745,"Fontenoy","grass","dawn",null,"The British column marches into the French centre.",{_:"Fontenoy|Hold the column under fire from three sides."})],
"Jacobite rising of 1745":[
 B("Battle of Prestonpans",1745,"Prestonpans","grass","mist",null,"A Highland charge at dawn breaks Cope's army in minutes.",{_:"Prestonpans|Hold the line when the Highlanders charge."}),
 B("Battle of Falkirk Muir",1746,"Falkirk Muir","moor","dusk","rain","A storm and a Highland charge.",{_:"Falkirk Muir|Hold in the rain."}),
 B("Battle of Culloden",1746,"Culloden Moor","moor","overcast","rain","The last pitched battle on British soil.",{_:"Culloden|Hold the line as the clans charge.",art:"The guns at Culloden|Fire grapeshot."})],
"Seven Years' War":[
 B("Battle of Plassey",1757,"Plassey, Bengal","jungle","overcast","rain","Clive keeps his powder dry in a monsoon downpour.",{_:"Plassey|Hold the mango grove in the rain."}),
 B("Battle of Leuthen",1757,"Leuthen","snow","overcast",null,"Frederick's oblique order.",{_:"Leuthen|Take Leuthen churchyard."}),
 B("Battle of Carillon",1758,"Fort Carillon, Ticonderoga","forest","noon",null,"Abercromby attacks the abatis frontally.",{_:"Carillon|Assault the abatis."}),
 B("Battle of Minden",1759,"Minden","grass","dawn",null,"British infantry attack cavalry and win.",{_:"Minden|Advance on the cavalry."}),
 B("Battle of the Plains of Abraham",1759,"Quebec","forest","dawn",null,"Wolfe's men climb the cliffs at night and form up before Quebec.",{_:"The Plains of Abraham|Hold your fire until forty paces.",mar:"Up the Anse au Foulon|Climb the cliff path."})],
"Anglo-Mysore Wars":[
 B("Battle of Pollilur",1780,"Pollilur","jungle","haze",null,"Mysore's rockets blow up the ammunition carts of Baillie's column.",{_:"Pollilur|Hold the square."}),
 B("Battle of Sholinghur",1781,"Sholinghur","jungle","noon",null,"Eyre Coote beats Hyder Ali.",{_:"Sholinghur|Hold the line."}),
 B("Siege of Seringapatam",1799,"Seringapatam","jungle","noon",null,"The British storm Tipu Sultan's capital.",{_:"Seringapatam|Storm the breach."})],
"American Revolutionary War":[
 B("Battles of Lexington and Concord",1775,"Concord, Massachusetts","forest","dawn",null,"Militia fight the redcoats at the North Bridge and harass them all the way back to Boston.",{_:"The North Bridge|Hold the bridge, then fire from the walls."}),
 B("Battle of Bunker Hill",1775,"Breed's Hill, Charlestown","grass","noon",null,"Colonial militia behind a redoubt throw back two British assaults.",{_:"Breed's Hill|Hold the redoubt."}),
 B("Battle of Trenton",1776,"Trenton, New Jersey","snow","dawn","snow","Washington crosses the Delaware on Christmas night.",{_:"Trenton|Take the town in the storm."}),
 B("Battle of Saratoga",1777,"Saratoga, New York","forest","overcast",null,"Burgoyne's army surrenders.",{_:"Freeman's Farm|Hold the woods.",snp:"Morgan's riflemen|Pick off the officers."}),
 B("Siege of Yorktown",1781,"Yorktown, Virginia","forest","dusk",null,"The French and Americans storm redoubts 9 and 10.",{_:"Redoubt 10|Storm the redoubt with the bayonet."})],
"Haitian Revolution":[
 B("Battle of Crête-à-Pierrot",1802,"Crête-à-Pierrot","jungle","noon",null,"Dessalines' fort holds out against Leclerc's army.",{_:"Crête-à-Pierrot|Hold the fort."}),
 B("Battle of Vertières",1803,"Vertières","jungle","haze","rain","The final victory of the revolution.",{_:"Vertières|Storm the blockhouse."})],
"French Revolutionary Wars":[
 B("Battle of Valmy",1792,"Valmy","mud","mist","rain","French artillery stops the Prussians.",{_:"Valmy|Hold the ridge.",art:"Kellermann's guns|Fire into the advancing Prussians."}),
 B("Battle of Rivoli",1797,"Rivoli","mountain","dawn",null,"Bonaparte defeats the Austrians in the Alps.",{_:"Rivoli|Hold the plateau."}),
 B("Battle of the Pyramids",1798,"Embabeh, Egypt","desert","noon","dust","French divisional squares beat the Mamluk cavalry.",{_:"The Pyramids|Form square and hold."}),
 B("Battle of Marengo",1800,"Marengo","grass","dusk",null,"Desaix's arrival turns defeat into victory.",{_:"Marengo|Hold until Desaix arrives."})],
"Napoleonic Wars":[
 B("Battle of Austerlitz",1805,"Pratzen Heights, Moravia","grass","mist",null,"Napoleon's army takes the Pratzen Heights as the sun breaks through the morning fog.",{_:"The sun of Austerlitz|Climb the Pratzen Heights out of the fog.",cav:"Murat at Austerlitz|Charge the allied cavalry.",art:"The guns on the Santon|Hold the hill with guns."}),
 B("Battle of Jena",1806,"Jena, Thuringia","grass","mist",null,"The French come out of the fog and break the Prussian army.",{_:"Jena|Advance out of the fog."}),
 B("Battle of Eylau",1807,"Eylau, East Prussia","snow","overcast","snow","Murat's great cavalry charge in a snowstorm.",{_:"Eylau|Hold in the snowstorm.",cav:"Murat's charge at Eylau|Charge through the Russian centre."}),
 B("Battle of Wagram",1809,"Wagram","grass","noon",null,"Napoleon crosses the Danube and wins a two-day battle.",{_:"Wagram|Hold the Danube crossing."}),
 B("Battle of Borodino",1812,"Borodino","grass","dawn",null,"The bloodiest day of the Napoleonic Wars.",{_:"The Great Redoubt|Storm the Raevsky redoubt."}),
 B("Battle of Waterloo",1815,"Waterloo, Belgium","mud","overcast",null,"Napoleon's last battle.",{_:"Hougoumont|Assault the farm.",cav:"Ney's charges|Charge the squares."})],
"Peninsular War":[
 B("Battle of Vimeiro",1808,"Vimeiro, Portugal","sand","noon",null,"Wellesley's line beats French columns.",{_:"Vimeiro|Hold the ridge."}),
 B("Battle of Talavera",1809,"Talavera","sand","haze","dust","A hard-fought two-day battle.",{_:"Talavera|Hold the Medellín hill."}),
 B("Battle of Bussaco",1810,"Bussaco ridge","mountain","mist",null,"French columns climb into the British line.",{_:"Bussaco|Hold the ridge."}),
 B("Battle of Salamanca",1812,"Salamanca","sand","noon","dust","Wellington's great attack.",{_:"Salamanca|Advance on the Arapiles."}),
 B("Battle of Vitoria",1813,"Vitoria","mountain","dusk",null,"Joseph Bonaparte's army routed.",{_:"Vitoria|Cross the Zadorra."})],
"Latin American wars of independence":[
 B("Battle of Chacabuco",1817,"Chacabuco, Chile","mountain","dawn",null,"San Martín crosses the Andes.",{_:"Chacabuco|Attack the royalists."}),
 B("Battle of Boyacá",1819,"Boyacá bridge","mountain","noon",null,"Bolívar wins New Granada.",{_:"Boyacá|Take the bridge."}),
 B("Battle of Carabobo",1821,"Carabobo","grass","noon",null,"The British Legion saves the day.",{_:"Carabobo|Hold the British Legion's line."}),
 B("Battle of Ayacucho",1824,"Ayacucho","mountain","dawn",null,"The end of Spanish rule in South America.",{_:"Ayacucho|Hold the slope."})],
"War of 1812":[
 B("Battle of Queenston Heights",1812,"Queenston Heights","forest","dawn",null,"An American invasion is thrown back.",{_:"Queenston Heights|Hold the heights."}),
 B("Battle of Lake Erie",1813,"Lake Erie","forest","noon",null,"We have met the enemy and they are ours.",{_:"Lake Erie|Hold the shore.",navy:"Perry's squadron|Fire into the British squadron."}),
 B("Battle of Lundy's Lane",1814,"Lundy's Lane, Niagara","forest","dusk",null,"The bloodiest battle of the war, fought into the night.",{_:"Lundy's Lane|Take the guns on the hill."}),
 B("Battle of New Orleans",1815,"Chalmette, New Orleans","mud","mist",null,"Jackson's line behind the Rodriguez canal.",{_:"New Orleans|Hold the canal line."})],
"Greek War of Independence":[
 B("Siege of Tripolitsa",1821,"Tripolitsa","mountain","noon",null,"Greek rebels take the Ottoman capital of the Morea.",{_:"Tripolitsa|Storm the walls."}),
 B("Battle of Dervenakia",1822,"Dervenakia pass","mountain","noon",null,"Kolokotronis ambushes Dramali's army in the passes.",{_:"Dervenakia|Ambush the column in the pass."}),
 B("Third Siege of Missolonghi",1826,"Missolonghi","mud","overcast",null,"The defenders break out.",{_:"Missolonghi|Break out."})],
"Texas Revolution":[
 B("Battle of Gonzales",1835,"Gonzales","grass","dawn",null,"Come and take it.",{_:"Gonzales|Hold the cannon."}),
 B("Battle of the Alamo",1836,"The Alamo, San Antonio","desert","dawn",null,"Santa Anna storms the mission.",{_:"The Alamo|Hold the walls."}),
 B("Battle of San Jacinto",1836,"San Jacinto","grass","dusk",null,"Remember the Alamo! The Texians win in eighteen minutes.",{_:"San Jacinto|Charge the camp at siesta."})],
"First Opium War":[
 B("First Battle of Chuenpi",1839,"Chuenpi, Pearl River","grass","haze",null,"British frigates fight war junks.",{_:"Chuenpi|Hold the shore.",navy:"HMS Volage|Fire into the war junks."}),
 B("Battle of Canton",1841,"Canton","grass","haze",null,"The British take the heights over Canton.",{_:"Canton|Take the heights."}),
 B("Battle of Zhenjiang",1842,"Zhenjiang","grass","noon",null,"The Manchu garrison fights to the last.",{_:"Zhenjiang|Storm the walls."})],
"Mexican–American War":[
 B("Battle of Palo Alto",1846,"Palo Alto, Texas","grass","noon",null,"Flying artillery wins the first battle.",{_:"Palo Alto|Hold the line.",art:"Ringgold's flying artillery|Fire and move."}),
 B("Battle of Buena Vista",1847,"Buena Vista","desert","haze",null,"Taylor holds against Santa Anna.",{_:"Buena Vista|Hold the plateau."}),
 B("Battle of Chapultepec",1847,"Chapultepec castle","mountain","dawn",null,"US troops storm the castle.",{_:"Chapultepec|Climb the ladders."})],
"Taiping Rebellion":[
 B("Battle of Sanhe",1858,"Sanhe","grass","mist",null,"The Taiping destroy a Xiang army.",{_:"Sanhe|Hold."}),
 B("Siege of Anqing",1861,"Anqing","grass","overcast",null,"Zeng Guofan takes Anqing.",{_:"Anqing|Hold the siege lines."}),
 B("Third Battle of Nanjing",1864,"Nanjing","grass","dusk",null,"The Heavenly Capital falls.",{_:"Nanjing|Storm the breach."})],
"Crimean War":[
 B("Battle of the Alma",1854,"Alma river","grass","noon",null,"The allies storm the heights.",{_:"The Alma|Climb to the Great Redoubt."}),
 B("Battle of Balaclava",1854,"Balaclava","grass","dawn",null,"The thin red line and the charge of the Light Brigade.",{_:"The thin red line|Hold against the Russian cavalry.",cav:"The Light Brigade|Charge down the valley."}),
 B("Battle of Inkerman",1854,"Inkerman","mountain","mist",null,"The soldiers' battle, fought in fog.",{_:"Inkerman|Hold the Sandbag Battery in the fog."}),
 B("Malakoff",1855,"Malakoff, Sevastopol","snow","overcast",null,"The French take the Malakoff.",{_:"Malakoff|Storm the fort."})],
"Indian Rebellion of 1857":[
 B("Siege of Delhi",1857,"Delhi","desert","noon",null,"The British storm Delhi.",{_:"Kashmir Gate|Blow the gate."}),
 B("Siege of Lucknow",1857,"Lucknow residency","desert","haze",null,"The residency holds out.",{_:"Lucknow|Hold the residency."}),
 B("Battle of Gwalior",1858,"Gwalior","desert","noon",null,"Rani Lakshmibai dies.",{_:"Gwalior|Take the fort."})],
"Second Italian War of Independence":[
 B("Battle of Magenta",1859,"Magenta","grass","noon",null,"The French and Piedmontese beat Austria.",{_:"Magenta|Take the town."}),
 B("Battle of Solferino",1859,"Solferino","grass","haze",null,"A vast bloody battle that inspires the Red Cross.",{_:"Solferino|Take the hill."})],
"American Civil War":[
 B("First Battle of Bull Run",1861,"Manassas, Virginia","grass","noon",null,"The first big battle of the war ends in a Union rout.",{_:"Henry House Hill|Take the hill from Jackson's brigade."}),
 B("Battle of Shiloh",1862,"Shiloh, Tennessee","forest","dawn",null,"A surprise attack on Grant's camps.",{_:"The Hornet's Nest|Hold the sunken road."}),
 B("Battle of Antietam",1862,"Sharpsburg, Maryland","grass","mist",null,"The bloodiest single day in American history.",{_:"The Cornfield|Push through the cornfield.",art:"Union guns on the ridge|Fire on the cornfield."}),
 B("Battle of Fredericksburg",1862,"Fredericksburg, Virginia","snow","overcast",null,"Union assaults on Marye's Heights.",{_:"Marye's Heights|Assault the stone wall."}),
 B("Battle of Gettysburg",1863,"Gettysburg, Pennsylvania","grass","noon",null,"Three days that turn the war.",{_:"Little Round Top|Hold the hill.",art:"Cemetery Ridge|Fire on Pickett's charge.",snp:"Devil's Den|Pick off the sharpshooters."}),
 B("Battle of the Wilderness",1864,"The Wilderness, Virginia","forest","haze",null,"The woods catch fire.",{_:"The Wilderness|Fight through the burning woods."})],
"Paraguayan War":[
 B("Battle of Riachuelo",1865,"Riachuelo, Paraná river","jungle","noon",null,"The Brazilian navy wins.",{_:"Riachuelo|Hold the bank.",navy:"Barroso's ships|Ram the Paraguayan steamers."}),
 B("Battle of Tuyutí",1866,"Tuyutí","jungle","haze",null,"The biggest battle in South American history.",{_:"Tuyutí|Hold the camp."}),
 B("Battle of Curupayty",1866,"Curupayty","jungle","overcast","rain","Allied assault fails.",{_:"Curupayty|Assault the trench."})],
"Austro-Prussian War":[
 B("Battle of Königgrätz",1866,"Königgrätz, Bohemia","grass","mist","rain","Prussian needle guns and the Crown Prince's arrival decide the war.",{_:"Königgrätz|Hold the Swiepwald wood until the Crown Prince arrives."}),
 B("Battle of Trautenau",1866,"Trautenau","forest","noon",null,"Austrian bayonet charges.",{_:"Trautenau|Hold."})],
"Franco-Prussian War":[
 B("Battle of Mars-la-Tour",1870,"Mars-la-Tour","grass","noon",null,"Von Bredow's death ride.",{_:"Mars-la-Tour|Hold the line with the chassepot.",cav:"The death ride|Charge the guns."}),
 B("Battle of Gravelotte",1870,"Gravelotte, Lorraine","grass","dusk",null,"French chassepots slaughter the Prussian Guard at St Privat.",{_:"St Privat|Hold the village."}),
 B("Battle of Sedan",1870,"Sedan","grass","mist",null,"Napoleon III surrenders.",{_:"Bazeilles|Hold the last cartridges house."})],
"Russo-Turkish War":[
 B("Siege of Plevna",1877,"Plevna","mountain","overcast",null,"Osman Pasha's trenches hold for months.",{_:"Plevna|Assault the Grivitsa redoubt."}),
 B("Battle of Shipka Pass",1877,"Shipka Pass","snow","overcast","snow","Russians and Bulgarians hold the pass.",{_:"Shipka|Hold the peak."})],
"Anglo-Zulu War":[
 B("Battle of Isandlwana",1879,"Isandlwana","veld","noon",null,"The Zulu horns surround the British camp.",{_:"Isandlwana|Hold the firing line as the horns close."}),
 B("Battle of Rorke's Drift",1879,"Rorke's Drift","veld","dusk",null,"About 150 men hold the mission station against 3,000-4,000 Zulu warriors.",{_:"Rorke's Drift|Hold the biscuit-box wall."}),
 B("Battle of Ulundi",1879,"Ulundi","veld","noon",null,"The British square ends the war.",{_:"Ulundi|Hold the square."})],
"War of the Pacific":[
 B("Battle of Iquique",1879,"Iquique","desert","noon",null,"The Huáscar rams the Esmeralda.",{_:"Iquique|Hold the port.",navy:"The Huáscar|Ram the Esmeralda."}),
 B("Battle of Tarapacá",1879,"Tarapacá","desert","haze",null,"The Peruvian army beats the Chileans in a ravine.",{_:"Tarapacá|Hold the ravine."}),
 B("Battle of Arica",1880,"Morro de Arica","desert","dawn",null,"Bolognesi fights to the last cartridge.",{_:"Morro de Arica|Hold the morro."})],
"Mahdist War":[
 B("Battle of Abu Klea",1885,"Abu Klea","desert","noon","dust","The Ansar break into the British square.",{_:"Abu Klea|Hold the square."}),
 B("Siege of Khartoum",1884,"Khartoum","desert","haze",null,"Gordon holds out for ten months.",{_:"Khartoum|Hold the walls."}),
 B("Battle of Omdurman",1898,"Omdurman","desert","dawn",null,"Maxim guns and the charge of the 21st Lancers.",{_:"Omdurman|Hold the zariba.",cav:"The 21st Lancers|Charge the khor."})],
"First Sino-Japanese War":[
 B("Battle of Pyongyang",1894,"Pyongyang","mountain","overcast","rain","Japan takes Pyongyang.",{_:"Pyongyang|Storm the walls."}),
 B("Battle of the Yalu River",1894,"Off the Yalu","sand","noon",null,"Japanese cruisers beat the Beiyang fleet.",{_:"Yalu|Hold the coast.",navy:"The flying squadron|Fire into the Chinese line."}),
 B("Battle of Port Arthur",1894,"Port Arthur","snow","overcast",null,"Japan takes the fortress.",{_:"Port Arthur|Storm the forts."})]
});})();
(function(){const B=window.NMLB;Object.assign(window.NMLBAT,{
"Spanish–American War":[
 B("Battle of San Juan Hill",1898,"San Juan Heights, Santiago de Cuba","jungle","noon",null,"US regulars and the Rough Riders storm the heights under Spanish Mauser fire, with Gatling guns in support.",{_:"San Juan Heights|Climb the hill under fire and take the blockhouse.",mg:"Parker's Gatlings|Sweep the Spanish trenches on the crest."}),
 B("Battle of El Caney",1898,"El Caney","jungle","dawn",null,"520 Spaniards hold the stone fort at El Caney for most of the day.",{_:"El Caney|Take the stone fort."}),
 B("Battle of Manila Bay",1898,"Manila Bay","jungle","dawn",null,"Dewey's squadron destroys the Spanish fleet: You may fire when ready, Gridley.",{_:"Manila Bay|Hold the shore battery.",navy:"Dewey's squadron|Fire when ready."})],
"Boxer Rebellion":[
 B("Siege of the International Legations",1900,"Legation Quarter, Peking","grass","haze","dust","Diplomats, marines and volunteers hold the legations for 55 days.",{_:"The Tartar Wall|Hold the wall of the Legation Quarter.",mar:"The legation guards|Hold the barricade on the Tartar Wall."}),
 B("Battle of Tientsin",1900,"Tientsin","grass","noon",null,"The allied force storms the walled city of Tientsin.",{_:"Tientsin|Storm the south gate."}),
 B("Relief of Peking",1900,"Peking","grass","dawn",null,"The Eight-Nation Alliance breaks into Peking.",{_:"The relief of Peking|Climb the walls at the Tung Pien gate."})],
"Second Boer War":[
 B("Battle of Magersfontein",1899,"Magersfontein","veld","dawn",null,"The Highland Brigade, advancing in the dark, is caught by Boer trenches at the foot of the hills.",{_:"Magersfontein|Lie flat under fire and work forward."}),
 B("Battle of Colenso",1899,"Colenso, Tugela river","veld","noon",null,"Buller's attempt to cross the Tugela fails; the guns are lost.",{_:"Colenso|Save the guns.",art:"Long's guns at Colenso|Keep firing until the teams come."}),
 B("Battle of Spion Kop",1900,"Spion Kop","veld","mist",null,"British troops take the summit in fog and find themselves under fire from three sides.",{_:"Spion Kop|Hold the summit trench."}),
 B("Battle of Paardeberg",1900,"Paardeberg Drift","veld","noon",null,"Cronjé's laager on the Modder river is surrounded and surrenders.",{_:"Paardeberg|Close on the laager."})],
"Philippine–American War":[
 B("Battle of Manila",1899,"Manila","jungle","noon",null,"The war opens with fighting along the Manila lines.",{_:"Manila 1899|Hold the blockhouse line."}),
 B("Battle of Tirad Pass",1899,"Tirad Pass","mountain","mist",null,"Gregorio del Pilar's rearguard holds the pass.",{_:"Tirad Pass|Climb the pass."}),
 B("Balangiga",1901,"Balangiga, Samar","jungle","dawn",null,"Townspeople attack the US garrison at breakfast.",{_:"Balangiga|Hold the mess."})],
"Russo-Japanese War":[
 B("Siege of Port Arthur",1904,"Port Arthur, 203 Metre Hill","snow","overcast",null,"Japanese assaults on 203 Metre Hill; machine guns and barbed wire.",{_:"203 Metre Hill|Hold the summit against the assault.",mg:"The Maxims on 203|Sweep the slope."}),
 B("Battle of Mukden",1905,"Mukden","snow","overcast","snow","The largest land battle in history to that date.",{_:"Mukden|Hold the trench line."}),
 B("Battle of Tsushima",1905,"Tsushima Strait","snow","mist",null,"Togo crosses the T on the Baltic Fleet.",{_:"Tsushima|Hold the coast.",navy:"The Baltic Fleet|Fight your way to Vladivostok."})],
"Mexican Revolution":[
 B("First Battle of Ciudad Juárez",1911,"Ciudad Juárez","desert","noon",null,"Orozco and Villa take Juárez; Díaz falls.",{_:"Ciudad Juárez|Fight house to house."}),
 B("Battle of Zacatecas",1914,"Zacatecas","mountain","noon",null,"Villa's División del Norte storms the hills around Zacatecas.",{_:"Zacatecas|Take La Bufa hill.",cav:"Villa's cavalry|Charge the hills."}),
 B("Battle of Celaya",1915,"Celaya","desert","haze","dust","Obregón's trenches and machine guns break Villa's cavalry.",{_:"Celaya|Hold the trenches."})],
"Italo-Turkish War":[
 B("Landing at Tripoli",1911,"Tripoli","desert","noon",null,"Italian sailors land and take Tripoli.",{_:"Tripoli|Hold the oasis.",mar:"The naval landing|Take the forts."}),
 B("Battle of Shar al-Shatt",1911,"Shar al-Shatt","desert","dawn","dust","Ottoman and Arab fighters surprise an Italian line.",{_:"Shar al-Shatt|Hold the oasis."}),
 B("First aerial bombing",1911,"Ain Zara","desert","noon",null,"Giulio Gavotti drops grenades from his monoplane, the first bombs from an aircraft.",{_:"Ain Zara|Hold the oasis.",air:"Gavotti's bombing run|Drop the grenades on Ain Zara."})],
"Balkan Wars":[
 B("Battle of Kumanovo",1912,"Kumanovo","mountain","mist","rain","Serbia defeats the Ottoman Vardar army.",{_:"Kumanovo|Hold the line in the rain."}),
 B("Battle of Lule Burgas",1912,"Lule Burgas","grass","overcast","rain","Bulgaria routs the Ottomans in Thrace.",{_:"Lule Burgas|Advance."}),
 B("Siege of Adrianople",1913,"Adrianople","grass","overcast","snow","Bulgaria and Serbia storm Adrianople, with aerial bombing.",{_:"Adrianople|Storm the forts."})],
"World War I":[
 B("Battle of the Somme",1916,"Beaumont-Hamel, the Somme","mud","dawn",null,"After a week-long bombardment, the British go over the top at 7.30 a.m. on 1 July.",{_:"First day of the Somme|Cross no man's land and take the German front trench.",mg:"Vickers gunners on the Somme|Cover the advance with overhead fire.",air:"RFC over the Somme|Keep the German two-seaters off the artillery."}),
 B("Battle of Vimy Ridge",1917,"Vimy Ridge","snow","dawn","snow","The Canadian Corps takes the ridge behind a creeping barrage in sleet and snow.",{_:"Vimy Ridge|Follow the creeping barrage up the ridge.",mg:"The machine-gun barrage|Fire over the advancing infantry."}),
 B("Third Battle of Ypres",1917,"Passchendaele","mud","overcast","rain","The offensive drowns in rain and mud before Passchendaele.",{_:"Passchendaele|Hold the shell-hole line in the mud."}),
 B("Battle of Cambrai",1917,"Cambrai","mud","mist",null,"Massed tanks break the Hindenburg Line for the first time.",{_:"Cambrai|Follow the tanks through the wire.",arm:"The tank attack at Cambrai|Crush the wire and cross the trench."}),
 B("Battle of Amiens",1918,"Amiens","grass","mist",null,"The black day of the German army: tanks, aircraft and infantry in combined attack.",{_:"Amiens|Advance in the fog.",air:"Amiens air attack|Bomb the Somme bridges."}),
 B("Gallipoli",1915,"Anzac Cove","mountain","dawn",null,"The ANZACs land on the wrong beach and fight up the ridges.",{_:"Anzac Cove|Get off the beach and up the ridge.",mar:"The landing at Anzac Cove|Row ashore and climb."})],
"Russian Civil War":[
 B("Battle of Kazan",1918,"Kazan","snow","overcast",null,"The Red Army retakes Kazan.",{_:"Kazan|Take the city."}),
 B("Battle of Tsaritsyn",1919,"Tsaritsyn","steppe","overcast",null,"Whites and Reds fight for the Volga city.",{_:"Tsaritsyn|Hold the line."}),
 B("Perekop–Chongar operation",1920,"Perekop isthmus","snow","overcast","snow","The Red Army wades the Syvash and breaks into Crimea.",{_:"Perekop|Wade the Syvash and take the wall."})],
"Polish–Soviet War":[
 B("Battle of Warsaw",1920,"Radzymin, Warsaw","grass","dusk",null,"The Miracle on the Vistula: the Polish counterstroke saves Warsaw.",{_:"Radzymin|Hold the bridgehead."}),
 B("Battle of Komarów",1920,"Komarów","grass","noon",null,"The last great cavalry battle: Polish cavalry routs Budyonny's First Cavalry Army.",{_:"Komarów|Hold.",cav:"Komarów|Charge Budyonny's cavalry."}),
 B("Battle of the Niemen River",1920,"Niemen river","forest","overcast",null,"The Poles break the Red Army.",{_:"Niemen|Cross the river."})],
"Irish War of Independence":[
 B("Kilmichael ambush",1920,"Kilmichael, County Cork","moor","dusk",null,"Tom Barry's flying column ambushes an Auxiliary patrol.",{_:"Kilmichael|Spring the ambush on the lorries."}),
 B("Crossbarry ambush",1921,"Crossbarry","moor","dawn",null,"A flying column fights its way out of an encirclement.",{_:"Crossbarry|Break out."})],
"Rif War":[
 B("Battle of Annual",1921,"Annual","mountain","noon",null,"Abd el-Krim's Riffians destroy the Spanish army.",{_:"Annual|Fight from the ridges."}),
 B("Alhucemas landing",1925,"Alhucemas Bay","mountain","dawn",null,"The first amphibious landing with tanks and air support.",{_:"Alhucemas|Get off the beach.",mar:"Alhucemas|Land with the tanks."})],
"Chaco War":[
 B("Battle of Boquerón",1932,"Boquerón","veld","haze","dust","A long siege in the waterless scrub.",{_:"Boquerón|Hold the fort."}),
 B("Battle of Nanawa",1933,"Nanawa","veld","haze",null,"Bolivian assaults on Paraguayan fortifications.",{_:"Nanawa|Hold the line."}),
 B("Battle of Campo Vía",1933,"Campo Vía","veld","noon",null,"Paraguay surrounds two Bolivian divisions.",{_:"Campo Vía|Close the ring."})],
"Second Italo-Ethiopian War":[
 B("Battle of Amba Aradam",1936,"Amba Aradam","mountain","haze",null,"Italian artillery and aircraft break the Ethiopian army.",{_:"Amba Aradam|Hold the mountain."}),
 B("Second Battle of Tembien",1936,"Tembien","mountain","noon",null,"Ethiopian forces fight in the mountains.",{_:"Tembien|Hold the pass."}),
 B("Battle of Maychew",1936,"Maychew","mountain","dawn",null,"Emperor Haile Selassie leads the last attack.",{_:"Maychew|Attack the Italian positions."})],
"Spanish Civil War":[
 B("Siege of Madrid",1936,"University City, Madrid","sand","overcast",null,"No pasarán: Madrid holds.",{_:"University City|Hold the buildings."}),
 B("Battle of Jarama",1937,"Jarama valley","sand","noon",null,"The International Brigades on Suicide Hill.",{_:"Suicide Hill|Hold the hill."}),
 B("Battle of Teruel",1937,"Teruel","snow","overcast","snow","Fighting in the worst winter in twenty years.",{_:"Teruel|Hold the town in the snow."}),
 B("Battle of the Ebro",1938,"Ebro river","sand","haze",null,"The Republic's last great offensive.",{_:"The Ebro|Cross the river."})],
"Second Sino-Japanese War":[
 B("Battle of Shanghai",1937,"Shanghai","grass","overcast",null,"Three months of fighting in the city; the Sihang Warehouse.",{_:"Sihang Warehouse|Hold the warehouse."}),
 B("Battle of Taierzhuang",1938,"Taierzhuang","grass","dawn",null,"The first big Chinese victory.",{_:"Taierzhuang|Hold the town."}),
 B("Battle of Wuhan",1938,"Wuhan","grass","haze",null,"Four months of battle.",{_:"Wuhan|Hold."}),
 B("Battle of Changsha",1939,"Changsha","grass","overcast","rain","China repels the attack.",{_:"Changsha|Hold."})],
"Winter War":[
 B("Battle of Suomussalmi",1939,"Suomussalmi","snow","overcast","snow","Finnish ski troops cut Soviet divisions into motti pockets.",{_:"Suomussalmi|Cut the road and destroy the motti."}),
 B("Battle of Raate Road",1940,"Raate Road","snow","overcast","snow","The Soviet 44th Division is destroyed in the forest.",{_:"Raate Road|Ambush the column."}),
 B("Battle of Summa",1940,"Summa, Mannerheim Line","snow","overcast",null,"The Red Army breaks the Mannerheim Line.",{_:"Summa|Hold the bunkers."})],
"World War II":[
 B("Omaha Beach",1944,"Omaha Beach, Normandy","sand","overcast",null,"6 June 1944: the 1st and 29th Infantry Divisions land under the bluffs and fight their way up the draws.",{_:"Operation Overlord: Omaha Beach|Get off the beach, up the bluff and hold it against the counterattacks.",mar:"Operation Neptune: the landing craft|Hit the beach and get through the obstacles.",navy:"Operation Neptune: naval fire support|Fire on the bunkers above the beach.",para:"Mission Albany: the 101st Airborne|Jump behind Utah Beach and hold the causeway exits.",air:"Operation Overlord: air support|Strike the German reserves moving to the coast.",arm:"Duplex-drive tanks at Omaha|Get ashore and knock out the bunkers.",art:"The guns at Pointe du Hoc|Hold the cliff top."}),
 B("Pegasus Bridge",1944,"Bénouville, Normandy","grass","dawn",null,"British glider troops take the Orne bridges intact minutes after midnight.",{_:"Operation Deadstick|Hold the bridges until relieved.",para:"Operation Tonga|Jump east of the Orne and hold the bridges."}),
 B("Operation Cobra",1944,"Saint-Lô, Normandy","grass","noon",null,"The Allies break out of the bocage after a massive bombing.",{_:"Operation Cobra|Push through the hedgerows.",arm:"Operation Cobra|Break out with the rhino tanks.",air:"Operation Cobra bombing|Carpet-bomb the line west of Saint-Lô."}),
 B("Operation Market Garden",1944,"Arnhem and Nijmegen, Netherlands","grass","overcast",null,"Airborne divisions seize bridges for the armour to drive across.",{_:"Market Garden: Nijmegen|Take the bridge.",para:"Operation Market: the 82nd at Nijmegen|Jump, take the bridge and hold.",arm:"Operation Garden|Drive up Hell's Highway to the bridges.",air:"Operation Market|Drop the paratroopers on the zones."}),
 B("Battle of the Bulge",1944,"Bastogne, Ardennes","snow","overcast","snow","The 101st holds the crossroads at Bastogne: Nuts!",{_:"The Siege of Bastogne|Hold the perimeter in the snow.",arm:"Patton's relief of Bastogne|Break through to Bastogne.",air:"Bastogne air resupply|Drop supplies and strike the Panzers."}),
 B("Operation Husky",1943,"Gela, Sicily","sand","noon",null,"The Allied invasion of Sicily.",{_:"Operation Husky|Hold the beachhead at Gela.",para:"Operation Husky: the 505th|Hold Piano Lupo."}),
 B("Anzio",1944,"Anzio","grass","overcast","rain","Operation Shingle: a landing behind the Gustav line.",{_:"Operation Shingle|Hold the beachhead."}),
 B("Operation Varsity",1945,"Wesel, Rhine","grass","haze",null,"The largest airborne drop in a single day.",{_:"Operation Plunder|Cross the Rhine.",para:"Operation Varsity|Drop across the Rhine and take the woods."}),
 B("Guadalcanal",1942,"Guadalcanal","jungle","mist","rain","Operation Watchtower: Henderson Field.",{_:"Operation Watchtower|Hold Henderson Field.",mar:"Operation Watchtower|Land and take the airfield."}),
 B("Iwo Jima",1945,"Iwo Jima","sand","overcast",null,"Operation Detachment: the Marines on the black sand.",{_:"Operation Detachment|Take Mount Suribachi.",mar:"Operation Detachment|Get off the black sand."}),
 B("Okinawa",1945,"Okinawa","jungle","overcast","rain","Operation Iceberg.",{_:"Operation Iceberg|Take the Shuri line."}),
 B("Battle of Midway",1942,"Midway Atoll","sand","noon",null,"US carriers sink four Japanese carriers.",{_:"Midway|Hold the atoll.",air:"Midway|Dive-bomb the carriers.",navy:"Midway|Defend the task force."})],
"Chinese Civil War":[
 B("Battle of Siping",1946,"Siping","steppe","overcast",null,"Nationalist forces drive the Communists out of Siping.",{_:"Siping|Take the city."}),
 B("Huaihai campaign",1948,"Xuzhou","grass","overcast","snow","The decisive battle: huge Nationalist armies encircled.",{_:"Huaihai|Hold the pocket."}),
 B("Battle of Kuningtou",1949,"Kinmen","sand","dawn",null,"Nationalists destroy the Communist landing on Kinmen.",{_:"Kuningtou|Hold the beach.",arm:"The Bear of Kinmen|Fight the landing with the M5 tanks."})],
"Greek Civil War":[
 B("Battle of Konitsa",1947,"Konitsa","mountain","overcast","snow","The Democratic Army fails to take Konitsa.",{_:"Konitsa|Hold the town."}),
 B("Operation Pyrsos",1949,"Grammos and Vitsi","mountain","noon",null,"The government army ends the war.",{_:"Operation Torch (Pyrsos)|Take the mountain positions.",air:"Helldivers over Grammos|Strike the bunkers."})],
"First Indochina War":[
 B("Battle of Route Coloniale 4",1950,"RC4, Cao Bằng","jungle","mist","rain","The Việt Minh destroy French columns along the road.",{_:"RC4|Hold the ridge."}),
 B("Battle of Vĩnh Yên",1951,"Vĩnh Yên","jungle","haze",null,"De Lattre's napalm and paratroopers stop Giáp.",{_:"Vĩnh Yên|Hold the hill.",para:"Vĩnh Yên reinforcement|Drop and hold."}),
 B("Dien Bien Phu",1954,"Dien Bien Phu","jungle","mist","rain","The French base in the valley falls after 57 days.",{_:"Dien Bien Phu|Hold Eliane 2.",para:"Operation Castor|Drop into the valley and take it."})],
"Indo-Pakistani War of 1947":[
 B("Srinagar airlift",1947,"Srinagar airfield","mountain","overcast",null,"Indian troops are flown into Srinagar.",{_:"Srinagar|Hold the airfield."}),
 B("Battle of Shalateng",1947,"Shalateng","mountain","noon",null,"Armoured cars break the raiders.",{_:"Shalateng|Attack."}),
 B("Operation Bison",1948,"Zoji La","snow","overcast","snow","Tanks at 11,500 feet surprise the defenders.",{_:"Operation Bison|Take the pass.",arm:"Operation Bison|Drive the Stuarts over Zoji La."})],
"1948 Arab–Israeli War":[
 B("Operation Nachshon",1948,"Road to Jerusalem","mountain","overcast",null,"Opening the road to Jerusalem.",{_:"Operation Nachshon|Hold the road."}),
 B("Battle of Latrun",1948,"Latrun","desert","haze","dust","Repeated attacks on the police fort.",{_:"Latrun|Assault the fort."}),
 B("Operation Yoav",1948,"Negev","desert","haze","dust","Opening the road to the Negev.",{_:"Operation Yoav|Break through."})],
"Korean War":[
 B("Battle of the Pusan Perimeter",1950,"Naktong river","mountain","haze",null,"UN forces hold the last corner of Korea.",{_:"The Pusan Perimeter|Hold the Naktong line."}),
 B("Battle of Inchon",1950,"Inchon","mud","dusk",null,"Operation Chromite: the landing at the tides.",{_:"Operation Chromite|Climb the seawall.",mar:"Operation Chromite|Land on Red Beach.",navy:"Operation Chromite|Bombard Wolmido."}),
 B("Battle of Chosin Reservoir",1950,"Chosin Reservoir","snow","overcast","snow","Marines fight out of the encirclement at forty below.",{_:"Chosin Reservoir|Hold the perimeter at Yudam-ni.",mar:"Chosin|Break out to Hagaru-ri.",air:"Close air support at Chosin|Hit the hills around the column."}),
 B("Battle of the Imjin River",1951,"Imjin River","mountain","dawn",null,"The Glosters hold Hill 235.",{_:"Gloster Hill|Hold Hill 235."}),
 B("Battle of Heartbreak Ridge",1951,"Heartbreak Ridge","mountain","overcast",null,"A month-long battle for the ridge.",{_:"Heartbreak Ridge|Take the ridge."}),
 B("Pork Chop Hill",1953,"Pork Chop Hill","mountain","dusk",null,"Holding the outpost.",{_:"Pork Chop Hill|Hold the hill."})],
"Algerian War":[
 B("Battle of Algiers",1957,"Casbah, Algiers","desert","noon",null,"Paratroopers fight in the Casbah.",{_:"The Casbah|Search the Casbah."}),
 B("Battle of Souk Ahras",1958,"Souk Ahras","mountain","overcast",null,"The Battle of the Frontiers at the Morice Line.",{_:"Souk Ahras|Hold the Morice Line."}),
 B("Operation Jumelles",1959,"Kabylia","mountain","noon",null,"The Challe Plan.",{_:"Operation Jumelles|Sweep the mountains.",door:"Operation Jumelles|Put the troops on the ridge from the helicopters."})],
"Vietnam War":[
 B("Operation Starlite",1965,"Van Tuong peninsula","jungle","noon",null,"The first major US regimental action.",{_:"Operation Starlite|Advance on Van Tuong.",mar:"Operation Starlite|Land and push inland."}),
 B("Battle of Ia Drang",1965,"LZ X-Ray, Ia Drang valley","jungle","haze",null,"The 1st Cavalry Division fights the first big battle at LZ X-Ray.",{_:"LZ X-Ray|Hold the landing zone.",door:"Hueys into X-Ray|Bring the troops in under fire.",art:"Fire support at X-Ray|Fire the broken arrow."}),
 B("Operation Junction City",1967,"Tay Ninh province","jungle","noon",null,"The only US combat jump of the war.",{_:"Operation Junction City|Sweep War Zone C.",para:"Junction City: the 173rd|Jump at Katum."}),
 B("Battle of Hue",1968,"Hue","jungle","overcast","rain","The Tet Offensive: house-to-house fighting in the citadel.",{_:"Hue|Clear the streets.",mar:"Hue|Fight into the citadel."}),
 B("Khe Sanh",1968,"Khe Sanh","jungle","mist",null,"The siege of the Marine base.",{_:"Khe Sanh|Hold the hill.",air:"Operation Niagara|Bomb the hills around the base."}),
 B("Hamburger Hill",1969,"Dong Ap Bia","jungle","mist","rain","Operation Apache Snow.",{_:"Operation Apache Snow|Take the hill."}),
 B("Operation Linebacker II",1972,"Hanoi","jungle","overcast",null,"B-52 raids on Hanoi.",{_:"Linebacker II|Hold.",air:"Linebacker II|Bomb Hanoi through the SAMs."})],
"Suez Crisis":[
 B("Operation Musketeer",1956,"Port Said","desert","noon",null,"British and French paratroopers and commandos take Port Said.",{_:"Operation Musketeer|Fight through Port Said.",para:"Operation Telescope|Drop on Gamil airfield.",mar:"Operation Musketeer|Land at Port Said; 45 Commando by helicopter.",door:"The first helicopter assault|Lift 45 Commando ashore."})],
"Rhodesian Bush War":[
 B("Battle of Sinoia",1966,"Sinoia","veld","noon",null,"The start of the bush war.",{_:"Sinoia|Attack the group."}),
 B("Operation Dingo",1977,"Chimoio, Mozambique","veld","dawn",null,"An airborne raid on guerrilla bases.",{_:"Operation Dingo|Sweep the camp.",para:"Operation Dingo|Jump around Chimoio.",door:"Fireforce|Bring the stop groups in."})],
"Six-Day War":[
 B("Operation Focus",1967,"Egyptian airfields","desert","dawn",null,"The Israeli Air Force destroys the Egyptian air force on the ground.",{_:"Operation Focus|Hold.",air:"Operation Focus|Hit the runways at low level."}),
 B("Battle of Abu-Ageila",1967,"Abu-Ageila, Sinai","desert","haze","dust","Sharon's combined attack at night.",{_:"Abu-Ageila|Take the trenches.",para:"Abu-Ageila|Land by helicopter and take the guns."}),
 B("Battle of Ammunition Hill",1967,"Ammunition Hill, Jerusalem","mountain","dawn",null,"Paratroopers fight trench by trench.",{_:"Ammunition Hill|Clear the trenches.",para:"Ammunition Hill|Clear the trenches."}),
 B("Golan Heights",1967,"Tel Faher, Golan","mountain","noon",null,"The Golani brigade takes Tel Faher.",{_:"Tel Faher|Take the hill."})],
"Indo-Pakistani War of 1971":[
 B("Battle of Garibpur",1971,"Garibpur","jungle","mist",null,"Indian armour beats a Pakistani attack.",{_:"Garibpur|Hold.",arm:"Garibpur|Ambush the Chaffees."}),
 B("Battle of Longewala",1971,"Longewala","desert","dawn",null,"A company holds a post against a tank attack until the aircraft come.",{_:"Longewala|Hold the post.",air:"Hunters over Longewala|Strike the tanks."}),
 B("Tangail airdrop",1971,"Tangail","jungle","haze",null,"Indian paratroopers drop to cut off the retreat.",{_:"Tangail|Hold the bridge.",para:"Tangail|Jump and hold the Poongli bridge."}),
 B("Operation Trident",1971,"Karachi","desert","dusk",null,"Missile boats attack Karachi.",{_:"Karachi|Hold.",navy:"Operation Trident|Fire the missiles at Karachi."})],
"Yom Kippur War":[
 B("Valley of Tears",1973,"Golan Heights","mountain","noon",null,"The 7th Armoured Brigade holds against hundreds of Syrian tanks.",{_:"Valley of Tears|Hold the ramp.",arm:"Valley of Tears|Hold the ramps."}),
 B("Battle of the Chinese Farm",1973,"Chinese Farm, Sinai","desert","dusk","dust","Paratroopers fight to open the corridor to the canal.",{_:"Chinese Farm|Open the road.",para:"Chinese Farm|Clear the ditches."}),
 B("Operation Stouthearted Men",1973,"Suez Canal","desert","dawn",null,"The crossing of the canal.",{_:"Operation Stouthearted Men|Hold the bridgehead."}),
 B("Mount Hermon",1973,"Mount Hermon","mountain","overcast",null,"Operation Dessert.",{_:"Operation Dessert|Retake Hermon."})],
"Soviet–Afghan War":[
 B("Operation Storm-333",1979,"Tajbeg Palace, Kabul","mountain","dusk","snow","Soviet special forces storm the palace.",{_:"Operation Storm-333|Storm the palace."}),
 B("Panjshir offensive",1982,"Panjshir valley","mountain","haze",null,"Soviet forces push into Massoud's valley.",{_:"Panjshir|Take the valley.",door:"Panjshir|Land the troops on the ridges."}),
 B("Battle for Hill 3234",1988,"Hill 3234, Khost","mountain","dusk",null,"Paratroopers of the 9th Company hold a hill.",{_:"Hill 3234|Hold the hilltop.",para:"9th Company|Hold the hill."})],
"Iran–Iraq War":[
 B("Operation Beit ol-Moqaddas",1982,"Khorramshahr","desert","haze","dust","Iran liberates Khorramshahr.",{_:"Operation Beit ol-Moqaddas|Take back Khorramshahr."}),
 B("Operation Dawn 8",1986,"Al-Faw","mud","mist",null,"Iran crosses the Shatt al-Arab.",{_:"Operation Dawn 8|Hold Al-Faw."}),
 B("Operation Karbala-5",1987,"Basra","mud","overcast",null,"Assaults east of Basra.",{_:"Operation Karbala-5|Cross the Fish Lake."})],
"Falklands War":[
 B("Battle of Goose Green",1982,"Goose Green","moor","dawn",null,"2 Para attacks a larger force across open ground.",{_:"Goose Green|Take Darwin Hill.",para:"2 Para at Goose Green|Take Darwin Hill."}),
 B("Battle of Mount Longdon",1982,"Mount Longdon","moor","overcast",null,"3 Para's night fight on the mountain.",{_:"Mount Longdon|Take the ridge."}),
 B("Battle of Mount Tumbledown",1982,"Mount Tumbledown","moor","overcast","snow","The Scots Guards in the snow.",{_:"Tumbledown|Take the mountain."}),
 B("San Carlos landings",1982,"San Carlos Water","moor","overcast",null,"Operation Sutton.",{_:"Operation Sutton|Hold the beachhead.",navy:"Bomb Alley|Defend the ships against air attack.",air:"Black Buck|Bomb Stanley airfield."})],
"Gulf War":[
 B("Battle of Khafji",1991,"Khafji","desert","haze",null,"Iraqi forces take Khafji and are thrown out.",{_:"Khafji|Take the town back."}),
 B("Battle of 73 Easting",1991,"73 Easting","desert","overcast","dust","US cavalry destroys an Iraqi brigade in a sandstorm.",{_:"73 Easting|Hold.",arm:"73 Easting|Engage the T-72s."}),
 B("Battle of Medina Ridge",1991,"Medina Ridge","desert","overcast",null,"The largest tank battle of the war.",{_:"Medina Ridge|Advance.",arm:"Medina Ridge|Destroy the dug-in tanks."}),
 B("Operation Desert Storm",1991,"Kuwait","desert","haze",null,"Air campaign and ground war.",{_:"Desert Storm|Advance into Kuwait.",air:"Desert Storm air campaign|Hit the targets in Iraq."})],
"Yugoslav Wars":[
 B("Battle of Vukovar",1991,"Vukovar","forest","overcast",null,"An 87-day siege.",{_:"Vukovar|Hold the town."}),
 B("Siege of Sarajevo",1992,"Sarajevo","forest","overcast","snow","The longest siege of a capital in modern history.",{_:"Sarajevo|Hold the line."}),
 B("Operation Storm",1995,"Krajina","forest","noon",null,"Croatia retakes the Krajina.",{_:"Operation Storm|Advance."})],
"Chechen Wars":[
 B("First Battle of Grozny",1994,"Grozny","snow","overcast","snow","Armoured columns ambushed in the city.",{_:"Grozny|Fight through the city.",arm:"Grozny|Push the column to the station."}),
 B("Second Battle of Grozny",1999,"Grozny","snow","overcast","snow","Russian forces take Grozny.",{_:"Grozny|Take the city."}),
 B("Battle for Height 776",2000,"Height 776, Argun Gorge","snow","mist","snow","Pskov paratroopers fight to the last.",{_:"Height 776|Hold the height.",para:"6th Company|Hold the height."})],
"Kosovo War":[
 B("Battle of Košare",1999,"Košare","mountain","overcast",null,"Fighting at the border post.",{_:"Košare|Take the border post."}),
 B("Operation Allied Force",1999,"Kosovo","grass","overcast",null,"NATO air campaign.",{_:"Allied Force|Hold.",air:"Allied Force|Strike targets."})],
"War in Afghanistan":[
 B("Battle of Tora Bora",2001,"Tora Bora","mountain","overcast","snow","Air strikes and Afghan militias in the mountains.",{_:"Tora Bora|Take the caves.",air:"Tora Bora|Strike the cave complexes."}),
 B("Operation Anaconda",2002,"Shahi-Kot valley","mountain","overcast","snow","Takur Ghar and the Shahi-Kot valley.",{_:"Operation Anaconda|Hold the blocking position.",door:"Takur Ghar|Insert on the peak."}),
 B("Operation Medusa",2006,"Panjwayi","mountain","haze","dust","Canadian-led offensive.",{_:"Operation Medusa|Clear the compounds."}),
 B("Battle of Wanat",2008,"Wanat, Kunar","mountain","dawn",null,"A new combat outpost attacked at dawn.",{_:"Wanat|Hold the outpost."}),
 B("Battle of Kamdesh",2009,"COP Keating","mountain","dawn",null,"COP Keating attacked from the heights.",{_:"COP Keating|Hold the outpost."}),
 B("Operation Moshtarak",2010,"Marjah, Helmand","desert","haze",null,"Helicopter assault into Marjah.",{_:"Operation Moshtarak|Clear Marjah.",door:"Moshtarak|Land the troops in Marjah."})],
"Iraq War":[
 B("Battle of Nasiriyah",2003,"Nasiriyah","desert","haze","dust","Marines fight for the bridges in Nasiriyah.",{_:"Ambush Alley|Take the bridges.",mar:"Task Force Tarawa|Take the bridges."}),
 B("Thunder Run",2003,"Baghdad","desert","noon",null,"Armoured raids into Baghdad.",{_:"Thunder Run|Hold the objectives.",arm:"Thunder Run|Drive into Baghdad."}),
 B("Operation Northern Delay",2003,"Bashur airfield","mountain","dusk","rain","The 173rd Airborne Brigade jumps into northern Iraq.",{_:"Northern Delay|Hold.",para:"Northern Delay|Jump on Bashur."}),
 B("Second Battle of Fallujah",2004,"Fallujah","desert","overcast",null,"Operation Phantom Fury.",{_:"Operation Phantom Fury|Clear Fallujah."}),
 B("Battle of Ramadi",2006,"Ramadi","desert","haze",null,"Combat outposts in Ramadi.",{_:"Ramadi|Hold the outpost.",snp:"Ramadi|Overwatch."})],
"Russo-Georgian War":[
 B("Battle of Tskhinvali",2008,"Tskhinvali","mountain","overcast",null,"Georgian forces enter Tskhinvali.",{_:"Tskhinvali|Hold."})],
"Syrian Civil War":[
 B("Battle of Aleppo",2012,"Aleppo","desert","haze","dust","Four years of urban fighting.",{_:"Aleppo|Hold."}),
 B("Siege of Kobanî",2014,"Kobanî","desert","haze","dust","Kurdish fighters hold Kobanî.",{_:"Kobanî|Hold."}),
 B("Battle of Raqqa",2017,"Raqqa","desert","noon","dust","The fall of the ISIS capital.",{_:"Raqqa|Clear."})],
"Russo-Ukrainian War":[
 B("Second Battle of Donetsk Airport",2014,"Donetsk Airport","snow","overcast","snow","The cyborgs hold the airport terminals for 242 days.",{_:"Donetsk Airport|Hold the new terminal."}),
 B("Battle of Debaltseve",2015,"Debaltseve","snow","overcast","snow","A fighting withdrawal.",{_:"Debaltseve|Hold."}),
 B("Battle of Hostomel",2022,"Hostomel airport","forest","overcast",null,"Ukrainian forces fight to deny the airport to the air assault.",{_:"Hostomel|Deny the airport.",art:"Hostomel|Shell the runway."}),
 B("Battle of Kyiv",2022,"Irpin and Bucha","forest","overcast","snow","The defence of Kyiv.",{_:"Defence of Kyiv|Hold the Irpin line."}),
 B("Kharkiv counteroffensive",2022,"Balakliia, Kharkiv oblast","grass","noon",null,"A breakthrough.",{_:"Kharkiv counteroffensive|Advance.",arm:"Kharkiv counteroffensive|Break through."}),
 B("Battle of Bakhmut",2023,"Bakhmut","mud","overcast",null,"Months of fighting.",{_:"Bakhmut|Hold."}),
 B("Battle of Avdiivka",2024,"Avdiivka","mud","overcast","snow","The coke plant.",{_:"Avdiivka|Hold."})],
"Second Nagorno-Karabakh War":[
 B("Battle of Hadrut",2020,"Hadrut","mountain","noon",null,"Fighting for Hadrut.",{_:"Hadrut|Hold."}),
 B("Battle of Shusha",2020,"Shusha","mountain","mist",null,"Light infantry in the forests and cliffs.",{_:"Shusha|Hold the town."})]
});})();
