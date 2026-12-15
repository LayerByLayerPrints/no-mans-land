/* No Man's Land — more real battles for every war, searchable in the battle picker.
   One line per battle:  name | year (negative = BC) | place | terrain | stance
   terrain: d desert, m mountain, s sand, g grass, f forest, j jungle, t steppe, w snow, o moor, u mud, v veld
   stance: a = your side attacks a position, d = your side holds one, m = the armies meet in the open (default)
   The ground is read from the place and the name (rivers, passes, heights, towns, walls, coasts). */
(function(){
const W={};const add=(war,txt)=>{W[war]=(W[war]||'')+'\n'+txt};
add("Wars of Lagash and Umma",`Ur-Nanshe's war with Ur|-2490|Lagash, Sumer|d|m
Eannatum's victory over Elam|-2450|Eastern border of Sumer|d|d
Entemena's war with Umma|-2400|Gu-edin canal, Sumer|d|a`);
add("Akkadian conquests",`Sargon's campaign against Mari|-2320|Mari on the Euphrates|d|a
Sargon's conquest of Elam|-2320|Susa, Elam|d|a
Great Revolt against Naram-Sin|-2250|Kish, Sumer|d|m
Siege of Ebla|-2250|Ebla, Syria|d|a`);
add("Expulsion of the Hyksos",`Seqenenre Tao's war on the Hyksos|-1560|Thebes, Upper Egypt|d|m
Kamose's raid on Avaris|-1555|Avaris, Nile Delta|d|a
Ahmose takes Memphis|-1552|Memphis on the Nile|d|a`);
add("Egyptian conquest of Canaan",`Siege of Joppa|-1450|Joppa on the coast of Canaan|s|a
Siege of Kadesh (Thutmose III)|-1447|Kadesh on the Orontes|d|a
Thutmose III at Megiddo's siege lines|-1457|Megiddo, Jezreel Valley|d|a
Amenhotep II's Syrian campaign|-1420|Orontes valley|d|m`);
add("Egyptian–Hittite War",`Seti I takes Kadesh|-1290|Kadesh on the Orontes|d|a
Ramesses II storms Dapur|-1269|Dapur, Amurru|d|a
Siege of Ashkelon (Merneptah)|-1208|Ashkelon, Canaan|s|a`);
add("Late Bronze Age collapse",`Battle of Perire|-1208|Western Delta|d|d
Fall of Ugarit|-1185|Ugarit on the Syrian coast|s|d
Sea battle off Alashiya|-1190|Coast of Cyprus|s|m
Siege of Troy (Troy VIIa)|-1180|Troy, the Hellespont|g|d
Tollense valley battle|-1250|Tollense river valley|u|m`);
add("Shang–Zhou War",`Zhou conquest of Li|-1059|Li, Shanxi|g|a
Zhou attack on Chong|-1057|Chong, Wei valley|g|a
Wu Ding's war on the Guifang|-1200|Northern frontier of Shang|t|a`);
add("Neo-Assyrian conquests",`Battle of Halule|-691|Halule on the Tigris|d|m
Siege of Samaria|-722|Samaria hill, Israel|m|a
Siege of Damascus|-732|Damascus|d|a
Sack of Babylon (689 BC)|-689|Babylon on the Euphrates|d|a
Battle of the Ulai river|-653|Ulai river, Elam|d|m
Siege of Susa|-647|Susa, Elam|d|a
Siege of Tyre (Shalmaneser V)|-724|Tyre on the coast|s|a
Battle of Carchemish|-605|Carchemish on the Euphrates|d|m
Siege of Harran|-610|Harran|d|d`);
add("Achaemenid conquests",`Battle of Pteria|-547|Pteria, Cappadocia|g|m
Siege of Sardis|-546|Sardis, Lydia|m|a
Siege of Babylon (Cyrus)|-539|Babylon on the Euphrates|d|a
Battle of Behistun|-522|Behistun, Media|m|m
Siege of Barca|-515|Barca, Libya|d|a
Scythian campaign of Darius|-513|Pontic steppe|t|m`);
add("Greco-Persian Wars",`Battle of Lade|-494|Off Miletus|s|m
Siege of Naxos|-499|Naxos, Aegean|s|d
Battle of Artemisium|-480|Cape Artemisium, Euboea|s|d
Battle of Mycale|-479|Mycale peninsula, Ionia|s|a
Battle of the Eurymedon|-466|Eurymedon river mouth, Pamphylia|s|a
Siege of Sestos|-479|Sestos on the Hellespont|s|a
Battle of Ephesus (498 BC)|-498|Ephesus, Ionia|g|m
Battle of Salamis in Cyprus|-450|Salamis, Cyprus|s|m`);
add("Warring States period",`Battle of Yique|-293|Yique pass, Henan|m|m
Battle of Handan|-259|Handan, Zhao|g|d
Battle of Yanying|-279|Yanying, Chu|g|a
Battle of Jimo|-279|Jimo, Qi|s|d
Battle of Yanyu|-269|Yanyu pass|m|d
Battle of Huayang|-273|Huayang, Wei|g|m
Battle of Fei|-233|Fei, Zhao|g|d`);
add("Peloponnesian War",`Battle of Naupactus|-429|Gulf of Corinth|s|m
Siege of Plataea|-429|Plataea, Boeotia|g|d
Battle of Olpae|-426|Olpae, Amphilochia|m|d
Battle of Amphipolis|-422|Amphipolis, Thrace|g|m
Sicilian Expedition: Syracuse|-413|Syracuse, Sicily|s|a
Battle of Cyzicus|-410|Cyzicus, Propontis|s|a
Battle of Notium|-406|Off Notium, Ionia|s|m
Battle of Arginusae|-406|Arginusae islands|s|m
Battle of Aegospotami|-405|Aegospotami, the Hellespont|s|d`);
add("Samnite Wars",`Battle of Mount Gaurus|-342|Mount Gaurus, Campania|m|m
Battle of Saticula|-343|Saticula, Samnium|m|m
Battle of Lautulae|-315|Lautulae pass, Latium|m|d
Battle of Aquilonia|-293|Aquilonia, Samnium|m|a
Battle of Camerinum|-295|Camerinum, Umbria|m|d`);
add("Wars of Alexander the Great",`Siege of Halicarnassus|-334|Halicarnassus, Caria|s|a
Siege of Tyre|-332|Island city of Tyre|s|a
Siege of Gaza|-332|Gaza|s|a
Battle of the Persian Gate|-330|Persian Gate pass, Zagros|m|a
Siege of the Sogdian Rock|-327|Sogdian Rock, Sogdiana|m|a
Battle of the Jaxartes|-329|Jaxartes river|t|a
Siege of Aornos|-326|Aornos rock, Hindu Kush|m|a
Mallian campaign|-325|Malli citadel, Punjab|d|a
Battle of Chaeronea|-338|Chaeronea, Boeotia|g|m
Siege of Thebes|-335|Thebes, Boeotia|g|a`);
add("Wars of the Diadochi",`Battle of Gabiene|-316|Gabiene, Persia|d|m
Battle of Salamis (306 BC)|-306|Off Salamis, Cyprus|s|m
Siege of Rhodes|-305|Rhodes harbour|s|d
Battle of Corupedium|-281|Corupedium, Lydia|g|m
Battle of Raphia|-217|Raphia, near Gaza|d|m
Battle of Panium|-200|Panium, Golan|m|m
Battle of Magnesia|-190|Magnesia, Lydia|g|m
Battle of Pydna|-168|Pydna, Macedonia|g|m
Battle of Cynoscephalae|-197|Cynoscephalae hills, Thessaly|m|m`);
add("Punic Wars",`Battle of Ecnomus|-256|Off Cape Ecnomus, Sicily|s|m
Battle of Bagradas River|-255|Bagradas river, Africa|d|m
Battle of Drepana|-249|Drepana harbour, Sicily|s|a
Battle of the Aegates|-241|Aegates islands|s|m
Siege of Saguntum|-219|Saguntum, Iberia|s|a
Battle of Ticinus|-218|Ticinus river|g|m
Battle of Lake Trasimene|-217|Lake Trasimene, Etruria|f|d
Battle of the Metaurus|-207|Metaurus river|g|m
Battle of Ilipa|-206|Ilipa, Iberia|g|m
Siege of Syracuse|-213|Syracuse, Sicily|s|a
Battle of the Great Plains|-203|Great Plains, Bagradas valley|d|m
Battle of Dertosa|-215|Dertosa on the Ebro|g|m
Battle of Herdonia|-210|Herdonia, Apulia|g|m`);
add("Kalinga War",`Siege of Tosali|-261|Tosali, Kalinga|j|a
Battle on the Daya river|-261|Daya river, Dhauli hill|g|m`);
add("Qin wars of unification",`Qin conquest of Han|-230|Xinzheng, Han|g|a
Siege of Handan|-228|Handan, Zhao|g|a
Qin conquest of Yan|-226|Ji, Yan|g|a
Siege of Daliang|-225|Daliang on the Yellow River|u|a
Qin conquest of Qi|-221|Linzi, Qi|g|a`);
add("Chu–Han Contention",`Battle of Julu|-207|Julu, Zhao|g|m
Battle of Xingyang|-204|Xingyang on the Yellow River|g|d
Battle of Wei River|-204|Wei river, Qi|g|m
Battle of Chenggao|-203|Chenggao pass|m|d
Battle of Anyi|-205|Anyi, Wei|g|a`);
add("Han–Xiongnu War",`Battle of Baideng|-200|Baideng mountain, Pingcheng|w|d
Battle of Longcheng|-129|Longcheng, Mongolia|t|a
Battle of Henan|-127|Ordos loop of the Yellow River|t|a
Battle of Mobei (Huo Qubing)|-119|Northern Gobi|t|a
Battle of the Altai Mountains|89|Altai mountains|m|a
Battle of Ikh Bayan|89|Ikh Bayan, Mongolia|t|m`);
add("Gallic Wars",`Battle of the Vosges|-58|Vosges foothills, Alsace|f|m
Battle of the Axona|-57|Aisne river|g|d
Battle of Morbihan|-56|Gulf of Morbihan|s|m
Siege of Avaricum|-52|Avaricum, Gaul|g|a
Battle of the Lutetia|-52|Lutetia on the Seine|u|m
Siege of Uxellodunum|-51|Uxellodunum hill fort|m|a
Caesar's invasion of Britain|-55|Kent coast|s|a
Battle of Atuatuca|-54|Atuatuca, Belgica|f|d`);
add("Caesar's Civil War",`Siege of Massilia|-49|Massilia harbour|s|a
Battle of Ilerda|-49|Ilerda on the Sicoris|g|m
Battle of the Bagradas (49 BC)|-49|Bagradas river, Africa|d|m
Battle of the Nile|-47|Nile delta|s|m
Battle of Zela|-47|Zela, Pontus|m|a
Battle of Thapsus|-46|Thapsus, Africa|s|m
Battle of Ruspina|-46|Ruspina, Africa|d|d`);
add("Roman–Germanic wars",`Battle of Arausio|-105|Arausio on the Rhône|g|m
Battle of Aquae Sextiae|-102|Aquae Sextiae, Provence|m|d
Battle of Vercellae|-101|Raudine Plain, Vercellae|g|m
Battle of the Angrivarian Wall|16|Angrivarian earthwork, Weser|f|a
Battle at the Harzhorn|235|Harzhorn ridge, Lower Saxony|f|a
Battle of Argentoratum|357|Argentoratum (Strasbourg)|g|m`);
add("Roman conquest of Britain",`Battle of the Thames|43|Thames crossing|u|a
Siege of Maiden Castle|44|Maiden Castle hill fort, Dorset|g|a
Anglesey massacre|60|Menai Strait, Mona|s|a
Battle of Cefn Carnedd|50|Welsh borderland hills|m|a`);
add("Boudica's revolt",`Ambush of the Ninth Legion|60|Road to Camulodunum|f|d
Sack of Londinium|60|Londinium on the Thames|g|a
Sack of Verulamium|60|Verulamium|g|a`);
add("First Jewish–Roman War",`Battle of Beth Horon|66|Beth Horon pass|m|a
Siege of Gamla|67|Gamla ridge, Golan|m|a
Siege of Yodfat|67|Yodfat hill, Galilee|m|d
Siege of Machaerus|72|Machaerus fortress|d|a
Siege of Tarichaea|67|Tarichaea on the Sea of Galilee|s|a`);
add("Dacian Wars",`First Battle of Tapae|87|Tapae, Iron Gates pass|m|d
Battle of Tapae (101)|101|Tapae pass|f|a
Battle of Nicopolis ad Istrum|102|Moesia|g|m
Siege of Costesti|102|Costesti hill fort|m|a`);
add("Marcomannic Wars",`Siege of Aquileia (170)|170|Aquileia|g|d
Battle of Opitergium|170|Opitergium, Italy|g|d
Miracle of the Rain|172|Quadi territory|f|d
Battle of Laugaricio|179|Laugaricio (Trenčín)|f|a`);
add("Three Kingdoms wars",`Battle of Xiaoting|222|Xiaoting, Yangtze gorges|f|d
Battle of Hefei|215|Hefei|g|d
Battle of Mount Dingjun|219|Mount Dingjun, Hanzhong|m|a
Battle of Fancheng|219|Fancheng on the Han river|u|a
Battle of Changban|208|Changban|g|d
Battle of Jieting|228|Jieting|m|d
Battle of Bowang|202|Bowang slope|f|d
Battle of Shiting|228|Shiting|f|d
Battle of Xiakou|208|Xiakou on the Yangtze|s|a`);
add("Roman–Sasanian wars",`Battle of Misiche|244|Misiche, Euphrates|d|m
Battle of Barbalissos|253|Barbalissos on the Euphrates|d|m
Battle of Singara|344|Singara|d|m
Battle of Samarra|363|Samarra on the Tigris|d|d
Battle of Ctesiphon (363)|363|Ctesiphon|d|a
Battle of Dara|530|Dara fortress|d|d
Battle of Callinicum|531|Callinicum on the Euphrates|d|m
Siege of Petra (Lazica)|551|Petra on the Black Sea|s|a
Battle of Solachon|586|Solachon|d|m`);
add("Hunnic invasions",`Siege of Naissus|443|Naissus|g|d
Siege of Aquileia|452|Aquileia|g|a
Battle of Nedao|454|Nedao river, Pannonia|g|m
Siege of Orléans (451)|451|Aurelianum on the Loire|g|d
Battle of Chersonesus|447|Thracian Chersonese|s|m`);
add("Gothic War of 376–382",`Battle of Marcianople|376|Marcianople, Moesia|g|m
Battle of Dibaltum|377|Dibaltum, Thrace|g|m
Siege of Adrianople (378)|378|Adrianople walls|g|d`);
add("Gothic War",`Siege of Naples (536)|536|Naples|s|a
Battle of Scalae Veteres|537|Scalae Veteres, Africa|d|m
Siege of Ariminum|538|Ariminum|s|d
Siege of Ravenna|540|Ravenna marshes|u|a
Battle of Faventia|542|Faventia|g|m
Battle of the Volturnus|554|Casilinum on the Volturnus|g|d
Battle of Sena Gallica|551|Off Sena Gallica|s|m`);
add("Arab–Byzantine wars",`Battle of Ajnadayn|634|Ajnadayn, Palestine|d|m
Battle of Fahl|635|Pella, Jordan valley|u|m
Siege of Damascus (634)|634|Damascus|d|a
Battle of the Masts|654|Off Phoenix, Lycia|s|m
Siege of Constantinople (717–718)|717|Theodosian Walls|s|d
Battle of Lalakaon|863|Lalakaon river, Paphlagonia|g|a
Sack of Amorium|838|Amorium, Phrygia|g|d
Battle of Anzen|838|Dazimon, Anatolia|g|m
Siege of Melitene|934|Melitene|d|a`);
add("Byzantine–Bulgarian wars",`Battle of Anchialus (763)|763|Anchialus on the Black Sea|s|m
Battle of Versinikia|813|Versinikia, Thrace|g|m
Battle of Boulgarophygon|896|Boulgarophygon, Thrace|g|m
Battle of Katasyrtai|917|Katasyrtai near Constantinople|g|m
Battle of the Gates of Trajan|986|Gates of Trajan pass|m|d
Battle of Spercheios|997|Spercheios river|g|a
Battle of Skopje|1004|Vardar river, Skopje|g|m`);
add("Reconquista",`Battle of Alcácer do Sal|1217|Alcácer do Sal|g|a
Battle of Zalaca|1086|Sagrajas, Badajoz|g|m
Siege of Toledo (1085)|1085|Toledo on the Tagus|m|a
Siege of Lisbon|1147|Lisbon on the Tagus|s|a
Battle of Alarcos|1195|Alarcos, La Mancha|g|m
Battle of Ourique|1139|Ourique, Alentejo|g|m
Battle of Río Salado|1340|Río Salado, Tarifa|s|m
Siege of Seville|1248|Seville on the Guadalquivir|g|a
Battle of Toro|1476|Toro on the Douro|g|m
Siege of Málaga|1487|Málaga|s|a
Battle of Clavijo|844|Clavijo, La Rioja|m|m`);
add("An Lushan Rebellion",`Battle of Yongqiu|756|Yongqiu|g|d
Siege of Taiyuan|757|Taiyuan|g|d
Battle of Changshan|756|Changshan|m|d
Recapture of Chang'an|757|Chang'an|g|a
Battle of Luoyang (762)|762|Luoyang|g|a`);
add("Saxon Wars",`Siege of Syburg|776|Syburg hill fort|f|d
Massacre of Verden|782|Verden on the Aller|f|a
Battle on the Hase|783|Hase river|u|m
Battle of Bornhöved (798)|798|Bornhöved, Holstein|g|m`);
add("Viking raids",`Siege of Paris (845)|845|Paris on the Seine|g|d
Siege of Paris (885–886)|885|Île de la Cité, Paris|g|d
Battle of Ashdown|871|Ashdown ridge, Berkshire|g|m
Battle of Brunanburh|937|Brunanburh|g|m
Battle of Svolder|1000|Svolder strait|s|m
Battle of Clontarf|1014|Clontarf, Dublin Bay|s|m
Battle of Fulford|1066|Fulford on the Ouse|u|d
Battle of Hjörungavágr|986|Hjörungavágr fjord|s|m
Battle of Nesjar|1016|Off Nesjar, Oslofjord|s|m
Battle of Largs|1263|Largs, Firth of Clyde|s|d
Siege of Dublin (1171)|1171|Dublin|s|d`);
add("Norman Conquest of England",`Battle of Fulford (Norman)|1066|Fulford on the Ouse|u|d
Siege of Dover|1066|Dover castle|s|a
Battle of Southwark|1066|London Bridge|g|a
Siege of Ely|1071|Isle of Ely fens|u|a
Siege of York (1069)|1069|York on the Ouse|g|a`);
add("The Crusades",`Siege of Nicaea|1097|Nicaea, Anatolia|g|a
Siege of Antioch|1098|Antioch on the Orontes|m|a
Battle of Ascalon|1099|Ascalon|s|m
Battle of Harran|1104|Harran|d|m
Battle of the Field of Blood|1119|Ager Sanguinis, Sarmada|d|d
Siege of Edessa|1144|Edessa|d|d
Siege of Damascus (1148)|1148|Damascus orchards|d|a
Battle of Montgisard|1177|Montgisard|d|m
Siege of Acre|1189|Acre|s|a
Battle of Jaffa|1192|Jaffa|s|d
Siege of Damietta|1218|Damietta on the Nile|s|a
Battle of Mansurah|1250|Mansurah on the Nile|u|a
Battle of La Forbie|1244|La Forbie, Gaza|d|m
Fall of Acre|1291|Acre walls|s|d
Siege of Krak des Chevaliers|1271|Krak des Chevaliers|m|d`);
add("Genpei War",`Battle of Uji (1180)|1180|Uji river bridge|g|d
Battle of Ishibashiyama|1180|Ishibashiyama, Sagami|m|d
Battle of Fujigawa|1180|Fuji river|g|d
Battle of Shinohara|1183|Shinohara, Kaga|g|m
Battle of Mizushima|1183|Off Mizushima|s|m
Battle of Awazu|1184|Awazu, Lake Biwa|g|m
Battle of Yashima|1185|Yashima, Shikoku|s|a
Second Battle of Uji|1184|Uji river|g|a`);
add("Mongol invasions",`Battle of Parwan|1221|Parwan valley|m|m
Battle of the Indus|1221|Indus river|d|d
Siege of Samarkand|1220|Samarkand|d|a
Siege of Bukhara|1220|Bukhara|d|a
Siege of Ryazan|1237|Ryazan on the Oka|w|d
Siege of Vladimir|1238|Vladimir|w|d
Battle of the Sit River|1238|Sit river|w|m
Siege of Kiev (1240)|1240|Kiev|f|d
Siege of Baghdad (1258)|1258|Baghdad|d|a
Siege of Xiangyang|1268|Xiangyang on the Han|g|a
Battle of Yamen|1279|Off Yamen|s|m
Battle of Köse Dağ|1243|Köse Dağ pass|m|m
Siege of Kozelsk|1238|Kozelsk|f|d`);
add("Byzantine–Ottoman wars",`Siege of Bursa|1326|Bursa|m|a
Siege of Nicaea (1331)|1331|Nicaea|g|a
Siege of Nicomedia|1337|Nicomedia|s|a
Siege of Thessalonica (1422)|1422|Thessalonica|s|a
Siege of Constantinople (1422)|1422|Theodosian Walls|g|d
Siege of Gallipoli (1354)|1354|Gallipoli|s|a`);
add("Mongol invasions of Japan",`Battle of Torikai-Gata|1274|Torikai-Gata beach, Hakata|s|d
Battle of Akasaka|1274|Akasaka hill, Hakata Bay|s|d
Battle of Shikanoshima|1281|Shikanoshima island|s|a
Battle of Takashima|1281|Takashima island, Imari Bay|s|a
Battle on the Hakata stone wall|1281|Stone wall at Hakata Bay|s|d`);
add("Wars of Scottish Independence",`Battle of Dunbar (1296)|1296|Dunbar|s|m
Siege of Berwick (1296)|1296|Berwick-upon-Tweed|s|d
Battle of Roslin|1303|Roslin|f|m
Battle of Methven|1306|Methven wood|f|d
Battle of Loudoun Hill|1307|Loudoun Hill|o|d
Battle of Glen Trool|1307|Glen Trool|m|d
Battle of Myton|1319|Myton on the Swale|g|m
Battle of Dupplin Moor|1332|Dupplin Moor|o|d
Battle of Neville's Cross|1346|Neville's Cross, Durham|g|m
Battle of Otterburn|1388|Otterburn|o|m`);
add("Hundred Years' War",`Battle of Sluys|1340|Sluys harbour|s|a
Battle of Morlaix|1342|Morlaix|f|d
Battle of Auberoche|1345|Auberoche|f|a
Siege of Calais|1346|Calais|s|a
Battle of Mauron|1352|Mauron|g|d
Battle of Auray|1364|Auray|g|m
Battle of Nájera|1367|Nájera|g|m
Battle of La Rochelle|1372|Off La Rochelle|s|m
Siege of Harfleur|1415|Harfleur|s|a
Siege of Rouen|1418|Rouen on the Seine|g|a
Battle of Baugé|1421|Baugé|g|m
Battle of Verneuil|1424|Verneuil|g|m
Battle of the Herrings|1429|Rouvray|g|d
Battle of Patay|1429|Patay|g|m
Battle of Formigny|1450|Formigny|g|m
Battle of Jargeau|1429|Jargeau on the Loire|g|a`);
add("Ottoman–Hungarian wars",`Battle of Varna|1444|Varna|s|m
Second Battle of Kosovo|1448|Kosovo Field|g|m
Battle of Breadfield|1479|Breadfield, Transylvania|g|m
Siege of Šabac|1476|Šabac on the Sava|g|a
Battle of Krbava Field|1493|Krbava Field|g|m
Siege of Jajce|1463|Jajce|m|a
Siege of Belgrade (1521)|1521|Belgrade|g|d
Battle of Zlatica|1443|Zlatica pass|w|a`);
add("Conquests of Timur",`Battle of the Kondurcha River|1391|Kondurcha river|t|m
Siege of Baghdad (1401)|1401|Baghdad|d|a
Siege of Aleppo (1400)|1400|Aleppo|d|a
Siege of Damascus (1400)|1400|Damascus|d|a
Siege of Smyrna|1402|Smyrna|s|a
Siege of Urganch|1388|Urganch|d|a
Battle of Panipat (1398)|1398|Delhi plain|d|m`);
add("Hussite Wars",`Battle of Kutná Hora|1421|Kutná Hora|g|d
Battle of Deutschbrod|1422|Německý Brod|w|a
Battle of Ústí nad Labem|1426|Ústí nad Labem|g|d
Battle of Tachov|1427|Tachov|f|m
Battle of Malešov|1424|Malešov|g|m
Battle of Hořice|1423|Hořice|g|m`);
add("Wars of the Roses",`Battle of Blore Heath|1459|Blore Heath|o|d
Battle of Northampton (1460)|1460|Northampton|u|a
Battle of Wakefield|1460|Wakefield|w|m
Battle of Mortimer's Cross|1461|Mortimer's Cross|w|m
Second Battle of St Albans|1461|St Albans|w|m
Battle of Hexham|1464|Hexham|o|a
Battle of Edgecote Moor|1469|Edgecote Moor|o|m
Battle of Tewkesbury|1471|Tewkesbury|g|a
Battle of Stoke Field|1487|East Stoke|g|m
Battle of Ferrybridge|1461|Ferrybridge on the Aire|w|a`);
add("Sengoku period wars",`Siege of Kawagoe|1545|Kawagoe castle|g|d
Battle of Itsukushima|1555|Itsukushima island|s|a
Battle of Anegawa|1570|Ane river|g|m
Battle of Mikatagahara|1573|Mikatagahara|w|d
Siege of Nagashima|1574|Nagashima|u|a
Battle of Tedorigawa|1577|Tedori river|g|m
Battle of Yamazaki|1582|Yamazaki|g|m
Battle of Shizugatake|1583|Shizugatake|m|a
Battle of Komaki and Nagakute|1584|Nagakute|f|m
Siege of Odawara|1590|Odawara castle|s|a
Siege of Osaka|1614|Osaka castle|g|a
Battle of Tennōji|1615|Tennōji, Osaka|g|a
Siege of Takamatsu|1582|Takamatsu castle|u|a`);
add("Burgundian Wars",`Battle of Héricourt|1474|Héricourt|w|m
Battle of Giornico|1478|Giornico, Leventina|m|d
Siege of Neuss|1474|Neuss on the Rhine|g|d
Battle of the Planta|1475|The Planta, Sion|m|d`);
add("Italian Wars",`Battle of Seminara|1495|Seminara, Calabria|g|m
Battle of Garigliano|1503|Garigliano river|u|a
Battle of Agnadello|1509|Agnadello|g|m
Battle of Ravenna (1512)|1512|Ravenna on the Ronco|g|d
Battle of Novara (1513)|1513|Novara|g|m
Battle of Bicocca|1522|Bicocca|g|d
Sack of Rome|1527|Rome|g|a
Battle of Ceresole|1544|Ceresole|g|m
Battle of Marciano|1554|Marciano|g|m
Battle of St. Quentin|1557|Saint-Quentin|g|m
Battle of Gravelines|1558|Gravelines|s|m
Siege of Florence|1529|Florence|g|d`);
add("Spanish conquest of the Aztec Empire",`Battle of Centla|1519|Centla, Tabasco|j|m
Battle of Tlaxcala|1519|Tlaxcala|m|m
Cholula Massacre|1519|Cholula|g|a
Battle of Cempoala|1520|Cempoala|j|a
Massacre in the Great Temple|1520|Tenochtitlan temple precinct|g|a
Siege of Xochimilco|1521|Xochimilco causeway|u|a`);
add("Ottoman–Habsburg wars",`Siege of Güns|1532|Kőszeg|g|d
Siege of Buda (1541)|1541|Buda on the Danube|g|a
Siege of Eger|1552|Eger castle|m|d
Siege of Malta|1565|Grand Harbour, Malta|s|d
Battle of Lepanto|1571|Gulf of Patras|s|m
Battle of Sisak|1593|Sisak on the Kupa|g|d
Battle of Mezőkeresztes|1596|Mezőkeresztes|g|m
Siege of Esztergom|1595|Esztergom|g|a
Battle of Preveza|1538|Off Preveza|s|m
Siege of Rhodes (1522)|1522|Rhodes|s|d
Battle of Djerba|1560|Djerba|s|d`);
add("Spanish conquest of the Inca Empire",`Battle of Puná|1531|Puná island|s|a
Battle of Vilcaconga|1533|Vilcaconga pass|m|d
Battle of Sacsayhuamán|1536|Sacsayhuamán fortress|m|a
Siege of Lima (1536)|1536|Lima|s|d
Battle of Ollantaytambo|1537|Ollantaytambo terraces|m|a
Battle of Las Salinas|1538|Las Salinas, Cusco|m|m
Battle of Chupas|1542|Chupas|m|m
Battle of Iñaquito|1546|Iñaquito, Quito|m|m`);
add("Eighty Years' War",`Battle of Jemmingen|1568|Jemmingen on the Ems|u|d
Siege of Haarlem|1572|Haarlem|u|d
Capture of Brielle|1572|Brielle harbour|s|a
Siege of Alkmaar|1573|Alkmaar|u|d
Battle of Mookerheyde|1574|Mookerheyde on the Maas|o|m
Battle of Gembloux|1578|Gembloux|g|m
Siege of Maastricht|1579|Maastricht|g|d
Siege of Antwerp|1584|Antwerp on the Scheldt|u|a
Battle of Turnhout|1597|Turnhout heath|o|m
Siege of Ostend|1601|Ostend dunes|s|d
Battle of Gibraltar (1607)|1607|Gibraltar Bay|s|a
Siege of 's-Hertogenbosch|1629|'s-Hertogenbosch marshes|u|a
Battle of the Downs|1639|The Downs, off Kent|s|m
Battle of Kallo|1638|Kallo near Antwerp|u|m`);
add("Imjin War",`Siege of Busan|1592|Busan harbour|s|d
Battle of Chungju|1592|Tangeumdae, Chungju|g|d
Battle of Okpo|1592|Okpo harbour|s|a
Battle of Sacheon|1592|Sacheon bay|s|a
First Siege of Jinju|1592|Jinju fortress|m|d
Battle of Byeokjegwan|1593|Byeokjegwan|g|m
Second Siege of Jinju|1593|Jinju fortress|m|d
Battle of Chilcheollyang|1597|Chilcheollyang strait|s|m
Battle of Myeongnyang|1597|Myeongnyang strait|s|d
Siege of Ulsan|1597|Ulsan castle|w|a
Battle of Noryang|1598|Noryang strait|s|m
Battle of Busan (1592)|1592|Busan harbour|s|a`);
add("Thirty Years' War",`Battle of Wimpfen|1622|Wimpfen on the Neckar|g|m
Battle of Höchst|1622|Höchst on the Main|g|m
Battle of Stadtlohn|1623|Stadtlohn|o|m
Battle of Dessau Bridge|1626|Dessau bridge on the Elbe|g|d
Battle of Lutter|1626|Lutter am Barenberge|f|m
Siege of Stralsund|1628|Stralsund|s|d
Sack of Magdeburg|1631|Magdeburg on the Elbe|g|a
Battle of Rain|1632|Lech river at Rain|f|a
Battle of the Alte Veste|1632|Alte Veste hill, Fürth|f|a
First Battle of Nördlingen|1634|Albuch hill, Nördlingen|g|m
Battle of Wittstock|1636|Wittstock|f|m
Battle of Jankau|1645|Jankov|w|m
Battle of Zusmarshausen|1648|Zusmarshausen|f|m
Battle of Freiburg|1644|Freiburg im Breisgau|m|a
Second Battle of Breitenfeld|1642|Breitenfeld|g|m
Battle of Tuttlingen|1643|Tuttlingen|w|d`);
add("Ming–Qing transition",`Battle of Ningjin|1627|Ningjin|w|d
Battle of Songjin|1641|Songshan and Jinzhou|g|m
Siege of Yangzhou|1645|Yangzhou|g|d
Siege of Jiangyin|1645|Jiangyin|g|d
Battle of Nanjing (1659)|1659|Nanjing walls|g|a
Siege of Fort Zeelandia|1661|Fort Zeelandia, Taiwan|s|a
Battle of Penghu|1683|Penghu islands|s|m
Battle of Hunhe|1621|Hun river|w|m
Siege of Shenyang|1621|Shenyang|w|a`);
add("English Civil War",`Battle of Powick Bridge|1642|Powick Bridge on the Teme|g|m
Battle of Adwalton Moor|1643|Adwalton Moor|o|m
Battle of Lansdowne|1643|Lansdowne Hill|g|a
Battle of Roundway Down|1643|Roundway Down|g|m
First Battle of Newbury|1643|Wash Common, Newbury|g|m
Battle of Cheriton|1644|Cheriton|g|m
Battle of Cropredy Bridge|1644|Cropredy Bridge on the Cherwell|g|m
Battle of Langport|1645|Langport|u|a
Battle of Preston (1648)|1648|Preston on the Ribble|u|a
Battle of Dunbar (1650)|1650|Dunbar|s|m
Battle of Worcester|1651|Worcester on the Severn|g|a
Battle of Tippermuir|1644|Tippermuir|o|m
Battle of Inverlochy (1645)|1645|Inverlochy|w|m
Siege of Drogheda|1649|Drogheda|g|a`);
add("Anglo-Dutch Wars",`Battle of Dover (1652)|1652|Off Dover|s|m
Battle of the Kentish Knock|1652|Kentish Knock|s|m
Battle of Dungeness|1652|Off Dungeness|s|m
Battle of Portland|1653|Off Portland|s|m
Battle of the Gabbard|1653|The Gabbard shoal|s|m
Battle of Scheveningen|1653|Off Scheveningen|s|m
Battle of Lowestoft|1665|Off Lowestoft|s|m
St. James's Day Battle|1666|Off the North Foreland|s|m
Battle of Solebay|1672|Solebay|s|d
Battle of Schooneveld|1673|Schooneveld|s|d
Holmes's Bonfire|1666|Vlie and Terschelling|s|a`);
add("Great Turkish War",`Battle of Párkány|1683|Párkány on the Danube|g|m
Battle of Mohács (1687)|1687|Harsány mountain|m|m
Siege of Belgrade (1688)|1688|Belgrade|g|a
Battle of Slankamen|1691|Slankamen on the Danube|g|m
Battle of Patačin|1689|Batočina|g|m
Siege of Azov (1696)|1696|Azov on the Don|t|a
Siege of Érsekújvár|1685|Érsekújvár|u|a
Battle of Nish (1689)|1689|Niš|g|a`);
add("Great Northern War",`Battle of Kliszów|1702|Kliszów|g|m
Battle of Erastfer|1701|Erastfer|w|a
Battle of Holowczyn|1708|Holowczyn on the Vabich|u|a
Battle of Lesnaya|1708|Lesnaya|f|m
Battle of Gangut|1714|Hanko peninsula|s|a
Battle of Gadebusch|1712|Gadebusch|g|m
Battle of Storkyro|1714|Storkyro|w|m
Siege of Fredriksten|1718|Fredriksten fortress|w|a
Battle of Grengam|1720|Grengam|s|m
Battle of Düna|1701|Daugava crossing at Riga|g|a
Siege of Nöteborg|1702|Nöteborg on the Neva|s|a`);
add("War of the Spanish Succession",`Battle of Vigo Bay|1702|Vigo Bay|s|a
Battle of Schellenberg|1704|Schellenberg hill, Donauwörth|g|a
Capture of Gibraltar|1704|Gibraltar|s|a
Battle of Vélez-Málaga|1704|Off Málaga|s|m
Battle of Almansa|1707|Almansa|d|m
Battle of Oudenarde|1708|Oudenarde on the Scheldt|g|m
Siege of Lille (1708)|1708|Lille|g|a
Battle of Turin|1706|Turin|g|a
Battle of Denain|1712|Denain on the Scheldt|g|a
Battle of Brihuega|1710|Brihuega|m|d
Battle of Luzzara|1702|Luzzara|g|m
Battle of Höchstädt (1703)|1703|Höchstädt|g|m`);
add("War of the Austrian Succession",`Battle of Chotusitz|1742|Chotusitz|g|m
Battle of Hohenfriedberg|1745|Hohenfriedberg|g|a
Battle of Soor|1745|Soor|f|d
Battle of Kesselsdorf|1745|Kesselsdorf|w|a
Battle of Rocoux|1746|Rocoux|g|a
Battle of Lauffeld|1747|Lauffeld|g|a
Battle of Piacenza|1746|Piacenza|g|m
Siege of Louisbourg (1745)|1745|Louisbourg|s|a
Siege of Madras|1746|Madras|s|a
Battle of Toulon (1744)|1744|Off Toulon|s|m
Battle of Assietta|1747|Colle dell'Assietta|m|d
Siege of Bergen-op-Zoom|1747|Bergen op Zoom|u|d`);
add("Jacobite rising of 1745",`Battle of Clifton Moor|1745|Clifton Moor|o|d
Siege of Carlisle|1745|Carlisle|g|a
Battle of Inverurie|1745|Inverurie|w|m
Siege of Fort William|1746|Fort William|m|d
Skirmish of Keith|1746|Keith|o|a
Siege of Blair Castle|1746|Blair Castle|m|a`);
add("Seven Years' War",`Battle of Lobositz|1756|Lobositz|g|m
Battle of Prague (1757)|1757|Prague|g|a
Battle of Kolín|1757|Kolín|g|a
Battle of Rossbach|1757|Rossbach|g|m
Battle of Zorndorf|1758|Zorndorf|f|m
Battle of Hochkirch|1758|Hochkirch|f|d
Battle of Kunersdorf|1759|Kunersdorf|f|a
Battle of Quiberon Bay|1759|Quiberon Bay|s|m
Battle of Lagos|1759|Off Lagos|s|m
Battle of Torgau|1760|Torgau|f|a
Battle of Fort Necessity|1754|Great Meadows|f|d
Battle of the Monongahela|1755|Monongahela river|f|d
Siege of Fort William Henry|1757|Lake George|f|d
Siege of Louisbourg (1758)|1758|Louisbourg|s|a
Battle of Wandiwash|1760|Wandiwash|d|m
Battle of Sainte-Foy|1760|Sainte-Foy, Quebec|w|m
Battle of Burkersdorf|1762|Burkersdorf heights|m|a
Siege of Havana|1762|Havana|s|a`);
add("Anglo-Mysore Wars",`Battle of Chengam|1767|Chengam|d|m
Battle of Porto Novo|1781|Porto Novo|s|d
Second Battle of Pollilur|1781|Pollilur|d|m
Siege of Bangalore|1791|Bangalore|d|a
Battle of Arakere|1791|Arakere|g|m
Siege of Seringapatam (1792)|1792|Seringapatam island|g|a
Battle of Mallavalli|1799|Mallavalli|g|m
Battle of Sedaseer|1799|Sedaseer|f|d
Siege of Mangalore|1783|Mangalore|s|d`);
add("American Revolutionary War",`Capture of Fort Ticonderoga|1775|Fort Ticonderoga|f|a
Siege of Boston|1775|Dorchester Heights|w|d
Battle of Quebec (1775)|1775|Quebec|w|a
Battle of Long Island|1776|Brooklyn Heights|g|d
Battle of Harlem Heights|1776|Harlem Heights|g|m
Battle of White Plains|1776|Chatterton's Hill|g|d
Battle of Valcour Island|1776|Lake Champlain|s|d
Battle of Princeton|1777|Princeton|w|a
Battle of Brandywine|1777|Brandywine Creek|g|d
Battle of Germantown|1777|Germantown|f|a
Battle of Oriskany|1777|Oriskany ravine|f|d
Battle of Bennington|1777|Walloomsac river|g|a
Battle of Monmouth|1778|Monmouth Court House|g|m
Siege of Savannah|1779|Savannah|s|a
Battle of Stony Point|1779|Stony Point on the Hudson|f|a
Siege of Charleston|1780|Charleston|s|d
Battle of Camden|1780|Camden|f|m
Battle of Kings Mountain|1780|Kings Mountain ridge|f|a
Battle of Cowpens|1781|Cowpens|g|d
Battle of Guilford Court House|1781|Guilford Court House|f|d
Battle of the Chesapeake|1781|Mouth of the Chesapeake|s|m
Battle of Eutaw Springs|1781|Eutaw Springs|f|m
Battle of Bunker Hill (Breed's Hill)|1775|Breed's Hill, Charlestown|g|d`);
add("Haitian Revolution",`Battle of Ravine-à-Couleuvres|1802|Ravine-à-Couleuvres|j|d
Siege of Cap-Français|1803|Cap-Français|s|a
Battle of Snake Gully|1802|Ravine aux Couleuvres|j|d
Burning of Cap-Français|1802|Cap-Français harbour|s|d
Siege of Jacmel|1800|Jacmel|s|a
Battle of Butte-Charrier|1803|Butte-Charrier, Cap-Français|j|a`);
add("French Revolutionary Wars",`Battle of Jemappes|1792|Jemappes|g|a
Battle of Neerwinden|1793|Neerwinden|g|m
Siege of Toulon|1793|Toulon harbour|s|a
Battle of Hondschoote|1793|Hondschoote|u|a
Battle of Wattignies|1793|Wattignies|g|a
Glorious First of June|1794|Atlantic, off Ushant|s|m
Battle of Fleurus|1794|Fleurus|g|d
Battle of Montenotte|1796|Montenotte|m|a
Battle of Lodi|1796|Lodi bridge on the Adda|g|a
Battle of Arcole|1796|Arcole bridge|u|a
Battle of Castiglione|1796|Castiglione|g|m
Battle of Cape St Vincent|1797|Off Cape St Vincent|s|m
Battle of Camperdown|1797|Off Camperdown|s|m
Battle of the Nile|1798|Aboukir Bay|s|a
Siege of Acre (1799)|1799|Acre|s|a
Battle of Mount Tabor|1799|Mount Tabor plain|d|m
Battle of the Trebbia (1799)|1799|Trebbia river|g|m
Battle of Novi|1799|Novi|m|m
Battle of Zurich|1799|Zurich|m|m
Battle of Hohenlinden|1800|Hohenlinden forest|w|m
Battle of Copenhagen (1801)|1801|Copenhagen roads|s|a
Battle of Alexandria (1801)|1801|Alexandria|s|d`);
add("Napoleonic Wars",`Battle of Trafalgar|1805|Off Cape Trafalgar|s|m
Battle of Ulm|1805|Ulm on the Danube|g|a
Battle of Dürenstein|1805|Dürenstein on the Danube|m|m
Battle of Schöngrabern|1805|Schöngrabern|g|d
Battle of Auerstedt|1806|Auerstedt|g|m
Battle of Friedland|1807|Friedland on the Alle|g|a
Battle of Heilsberg|1807|Heilsberg|g|d
Battle of Abensberg|1809|Abensberg|f|a
Battle of Eckmühl|1809|Eckmühl|g|a
Battle of Aspern-Essling|1809|Aspern and Essling on the Danube|g|d
Battle of Raab|1809|Raab|g|m
Battle of Smolensk (1812)|1812|Smolensk on the Dnieper|g|a
Battle of Maloyaroslavets|1812|Maloyaroslavets|g|m
Battle of the Berezina|1812|Berezina river crossing|w|d
Battle of Lützen (1813)|1813|Lützen|g|m
Battle of Bautzen|1813|Bautzen on the Spree|g|a
Battle of Dresden|1813|Dresden|g|d
Battle of Kulm|1813|Kulm|m|m
Battle of Leipzig|1813|Leipzig|g|d
Battle of Hanau|1813|Hanau|f|a
Battle of Brienne|1814|Brienne|w|m
Battle of La Rothière|1814|La Rothière|w|m
Battle of Montmirail|1814|Montmirail|g|a
Battle of Laon|1814|Laon hill|g|d
Battle of Paris (1814)|1814|Montmartre heights|g|d
Battle of Ligny|1815|Ligny|g|m
Battle of Quatre Bras|1815|Quatre Bras crossroads|g|d
Battle of Wavre|1815|Wavre on the Dyle|g|a
Battle of Aspern (Danube crossing)|1809|Lobau island|g|a`);
add("Peninsular War",`Battle of Bailén|1808|Bailén|d|m
Siege of Zaragoza (1808)|1808|Zaragoza|d|d
Battle of Corunna|1809|Corunna|s|d
Battle of Oporto|1809|Oporto on the Douro|g|a
Battle of Ocaña|1809|Ocaña|d|m
Battle of the Côa|1810|Côa bridge|m|d
Battle of Fuentes de Oñoro|1811|Fuentes de Oñoro|g|d
Battle of Albuera|1811|Albuera|g|d
Siege of Badajoz (1812)|1812|Badajoz breaches|g|a
Siege of Ciudad Rodrigo|1812|Ciudad Rodrigo|g|a
Battle of Sorauren|1813|Sorauren|m|m
Siege of San Sebastián|1813|San Sebastián|s|a
Battle of the Bidassoa|1813|Bidassoa river|m|a
Battle of the Nivelle|1813|Nivelle river|m|a
Battle of Orthez|1814|Orthez|g|a
Battle of Toulouse (1814)|1814|Toulouse|g|a
Battle of Barrosa|1811|Barrosa ridge|s|m
Battle of Maida|1806|Maida, Calabria|g|m
Battle of Roliça|1808|Roliça|m|a`);
add("Latin American wars of independence",`Battle of Suipacha|1810|Suipacha|m|m
Battle of Tucumán|1812|Tucumán|g|d
Battle of Salta|1813|Salta|m|a
Battle of Rancagua|1814|Rancagua|g|d
Battle of Maipú|1818|Maipú|g|m
Battle of Pichincha|1822|Pichincha volcano|m|a
Battle of Junín|1824|Junín plain|m|m
Battle of Las Queseras del Medio|1819|Arauca river|g|d
Battle of Pantano de Vargas|1819|Pantano de Vargas|u|m
Battle of Lake Maracaibo|1823|Lake Maracaibo|s|m
Battle of Ituzaingó|1827|Ituzaingó|g|m
Battle of San Lorenzo|1813|San Lorenzo on the Paraná|g|d`);
add("War of 1812",`Siege of Detroit|1812|Fort Detroit|f|d
Battle of Frenchtown|1813|River Raisin|w|m
Battle of York|1813|York, Upper Canada|f|a
Battle of Stoney Creek|1813|Stoney Creek|f|a
Battle of Fort George|1813|Fort George|s|a
Battle of Beaver Dams|1813|Beaver Dams|f|d
Battle of the Thames|1813|Thames river|f|m
Battle of Châteauguay|1813|Châteauguay river|f|d
Battle of Crysler's Farm|1813|Crysler's Farm|g|d
Battle of Chippawa|1814|Chippawa|g|m
Battle of Bladensburg|1814|Bladensburg|g|d
Battle of Baltimore|1814|North Point, Baltimore|f|d
Battle of Plattsburgh|1814|Plattsburgh Bay|s|d
Battle of Horseshoe Bend|1814|Horseshoe Bend, Tallapoosa|f|a
Siege of Fort Erie|1814|Fort Erie|f|d
USS Constitution vs HMS Guerriere|1812|North Atlantic|s|m`);
add("Greek War of Independence",`Battle of Alamana|1821|Alamana bridge, Spercheios|m|d
Battle of Gravia Inn|1821|Gravia inn|m|d
Battle of Valtetsi|1821|Valtetsi|m|d
Battle of Peta|1822|Peta|m|d
Battle of Karpenisi|1823|Karpenisi|m|a
Battle of Gerontas|1824|Off Gerontas|s|m
Battle of Maniaki|1825|Maniaki|m|d
Battle of Navarino|1827|Navarino Bay|s|a
Battle of Arachova|1826|Arachova|w|a
Battle of Phaleron|1827|Phaleron|g|a`);
add("Texas Revolution",`Siege of Béxar|1835|San Antonio de Béxar|g|a
Battle of Goliad|1835|Presidio La Bahía|g|a
Battle of Coleto|1836|Coleto Creek|g|d
Battle of Refugio|1836|Refugio mission|g|d
Battle of Concepción|1835|Mission Concepción|f|d
Grass Fight|1835|Alazan creek|g|m`);
add("First Opium War",`Battle of Kowloon|1839|Kowloon|s|m
Second Battle of Chuenpi|1841|Chuenpi forts, Pearl River|s|a
Battle of the Bogue|1841|Bogue forts|s|a
Battle of Amoy|1841|Amoy|s|a
Battle of Chinhai|1841|Chinhai|s|a
Battle of Ningpo|1842|Ningpo|g|d
Battle of Woosung|1842|Woosung forts|s|a
Battle of Chapu|1842|Chapu|s|a
Battle of First Bar|1841|Pearl River|s|a`);
add("Mexican–American War",`Battle of Resaca de la Palma|1846|Resaca de la Palma|g|a
Battle of Monterrey|1846|Monterrey|m|a
Battle of Sacramento River|1847|Sacramento river, Chihuahua|d|a
Siege of Veracruz|1847|Veracruz|s|a
Battle of Cerro Gordo|1847|Cerro Gordo pass|m|a
Battle of Contreras|1847|Padierna|m|a
Battle of Churubusco|1847|Churubusco convent|g|a
Battle of Molino del Rey|1847|Molino del Rey|g|a
Battle of San Pasqual|1846|San Pasqual valley|g|m
Battle of Mexico City|1847|Belén and San Cosme gates|g|a`);
add("Taiping Rebellion",`Siege of Changsha (1852)|1852|Changsha|g|d
Capture of Nanjing (1853)|1853|Nanjing walls|g|a
Battle of Xiangtan|1854|Xiangtan|g|m
Battle of Hukou|1855|Hukou on the Yangtze|s|m
Battle of Sanhe (Huang)|1858|Sanhe|g|d
Battle of Cixi|1862|Cixi|g|a
Siege of Shanghai (1860)|1860|Shanghai|s|d
Battle of Shanghai (1862)|1862|Shanghai|s|d
Battle of Changzhou|1864|Changzhou|g|a
Northern Expedition at Tianjin|1853|Approaches to Tianjin|w|a`);
add("Crimean War",`Battle of Sinop|1853|Sinop harbour|s|a
Siege of Silistra|1854|Silistra on the Danube|g|d
Battle of Kurekdere|1854|Kürük Dere|g|m
Bombardment of Bomarsund|1854|Bomarsund, Åland|s|a
Siege of Petropavlovsk|1854|Petropavlovsk|s|d
Battle of Eupatoria|1855|Eupatoria|s|d
Battle of the Chernaya|1855|Chernaya river|g|d
The Great Redan|1855|The Great Redan, Sevastopol|g|a
Siege of Kars|1855|Kars|m|d
Battle of Kinburn|1855|Kinburn spit|s|a
The Charge of the Light Brigade|1854|North Valley, Balaclava|g|a
The Thin Red Line|1854|Kadikoi, Balaclava|g|d`);
add("Indian Rebellion of 1857",`Siege of Cawnpore|1857|Wheeler's entrenchment, Cawnpore|d|d
Battle of Badli-ki-Serai|1857|Badli-ki-Serai|d|a
Relief of Lucknow|1857|Sikandar Bagh, Lucknow|g|a
Second Relief of Lucknow|1857|Lucknow|g|a
Second Battle of Cawnpore|1857|Cawnpore|g|m
Siege of Jhansi|1858|Jhansi fort|d|a
Battle of Betwa|1858|Betwa river|d|m
Battle of Kotah-ki-Serai|1858|Kotah-ki-Serai|d|m
Storming of the Kashmir Gate|1857|Kashmir Gate, Delhi|d|a
Battle of Najafgarh|1857|Najafgarh|u|a`);
add("Second Italian War of Independence",`Battle of Montebello (1859)|1859|Montebello|g|a
Battle of Palestro|1859|Palestro|u|d
Battle of Varese|1859|Varese|m|d
Battle of San Fermo|1859|San Fermo|m|a
Battle of Treponti|1859|Treponti|g|m
Battle of San Martino|1859|San Martino ridge|g|a
Battle of Calatafimi|1860|Calatafimi|m|a
Battle of the Volturnus (1860)|1860|Volturno river|g|d`);
add("American Civil War",`Battle of Fort Sumter|1861|Fort Sumter, Charleston harbor|s|d
Battle of Wilson's Creek|1861|Wilson's Creek|f|m
Battle of Ball's Bluff|1861|Ball's Bluff on the Potomac|f|d
Battle of Fort Donelson|1862|Fort Donelson|w|d
Battle of Pea Ridge|1862|Pea Ridge|f|m
Battle of Hampton Roads|1862|Hampton Roads|s|m
Battle of Glorieta Pass|1862|Glorieta Pass|m|m
Battle of Seven Pines|1862|Seven Pines|f|m
Battle of Gaines' Mill|1862|Gaines' Mill|f|a
Battle of Malvern Hill|1862|Malvern Hill|g|d
Second Battle of Bull Run|1862|Manassas|g|m
Battle of Harpers Ferry|1862|Harpers Ferry|m|a
Battle of Perryville|1862|Perryville|g|m
Battle of Stones River|1862|Stones River|w|m
Battle of Chancellorsville|1863|Chancellorsville|f|m
Battle of Champion Hill|1863|Champion Hill|f|a
Siege of Vicksburg|1863|Vicksburg|f|a
Second Battle of Fort Wagner|1863|Fort Wagner, Morris Island|s|a
Battle of Chickamauga|1863|Chickamauga Creek|f|m
Battle of Lookout Mountain|1863|Lookout Mountain|m|a
Battle of Missionary Ridge|1863|Missionary Ridge|m|a
Battle of Spotsylvania Court House|1864|Spotsylvania|f|a
Battle of Cold Harbor|1864|Cold Harbor|f|a
Battle of Kennesaw Mountain|1864|Kennesaw Mountain|m|a
Battle of Mobile Bay|1864|Mobile Bay|s|a
Battle of Atlanta|1864|Atlanta|f|m
Battle of the Crater|1864|Petersburg mine crater|g|a
Battle of Cedar Creek|1864|Cedar Creek|g|m
Battle of Franklin|1864|Franklin|g|a
Battle of Nashville|1864|Nashville|w|a
Second Battle of Fort Fisher|1865|Fort Fisher|s|a
Battle of Five Forks|1865|Five Forks|f|a
Third Battle of Petersburg|1865|Petersburg lines|g|a
Battle of Sailor's Creek|1865|Sailor's Creek|f|m
Battle of Appomattox Court House|1865|Appomattox|g|m
Battle of Brandy Station|1863|Brandy Station|g|m
Battle of Antietam: the Cornfield|1862|Miller's Cornfield, Sharpsburg|g|m
Battle of Gettysburg: Pickett's Charge|1863|Cemetery Ridge|g|a`);
add("Paraguayan War",`Battle of Yatay|1865|Yatay|g|m
Siege of Uruguaiana|1865|Uruguaiana|g|a
Battle of Estero Bellaco|1866|Estero Bellaco|u|m
Battle of Boquerón (1866)|1866|Boquerón|u|a
Siege of Humaitá|1868|Humaitá fortress|u|a
Battle of Itororó|1868|Itororó bridge|g|a
Battle of Avay|1868|Avay|g|m
Battle of Lomas Valentinas|1868|Lomas Valentinas|g|a
Battle of Acosta Ñu|1869|Acosta Ñu|g|d
Battle of Piribebuy|1869|Piribebuy|g|a`);
add("Austro-Prussian War",`Battle of Langensalza|1866|Langensalza|g|m
Battle of Náchod|1866|Náchod|m|m
Battle of Skalice|1866|Skalice|g|m
Battle of Münchengrätz|1866|Münchengrätz|g|m
Battle of Jičín|1866|Jičín|g|a
Battle of Custoza (1866)|1866|Custoza hills|g|m
Battle of Lissa|1866|Off Lissa|s|m
Battle of Blumenau|1866|Blumenau|g|m
Battle of Bezzecca|1866|Bezzecca|m|m`);
add("Franco-Prussian War",`Battle of Wissembourg|1870|Wissembourg|f|a
Battle of Spicheren|1870|Spicheren heights|f|a
Battle of Wörth|1870|Wörth|f|m
Battle of Borny-Colombey|1870|Borny|g|m
Siege of Metz|1870|Metz|g|d
Battle of Beaumont|1870|Beaumont|f|a
Siege of Strasbourg|1870|Strasbourg|g|a
Siege of Paris (1870)|1870|Paris forts|w|d
Battle of Coulmiers|1870|Coulmiers|g|m
Battle of Loigny|1870|Loigny|w|m
Battle of Le Mans|1871|Le Mans|w|m
Battle of the Lisaine|1871|Lisaine river|w|d
Battle of Bazeilles|1870|Bazeilles village|g|d`);
add("Russo-Turkish War",`Battle of Svistov|1877|Danube crossing at Svistov|g|a
Battle of Stara Zagora|1877|Stara Zagora|g|m
Battle of Lovcha|1877|Lovcha|m|a
Battle of Kızıl Tepe|1877|Kızıl Tepe|m|m
Battle of Aladzha|1877|Aladzha heights|m|a
Battle of Kars (1877)|1877|Kars forts|w|a
Battle of Gorni Dubnik|1877|Gorni Dubnik|g|a
Battle of Tashkessen|1877|Tashkessen pass|w|d
Battle of Philippopolis|1878|Philippopolis|w|m
Battle of Sheinovo|1878|Sheinovo|w|a`);
add("Anglo-Zulu War",`Battle of Inyezane|1879|Inyezane river|v|d
Battle of Intombe|1879|Intombe river|v|d
Battle of Hlobane|1879|Hlobane mountain|m|a
Battle of Kambula|1879|Kambula hill|v|d
Battle of Gingindlovu|1879|Gingindlovu|v|d
Siege of Eshowe|1879|Eshowe mission|v|d`);
add("War of the Pacific",`Battle of Topáter|1879|Topáter|d|a
Battle of Pisagua|1879|Pisagua beach|s|a
Battle of Angamos|1879|Off Point Angamos|s|m
Battle of San Francisco (Dolores)|1879|Dolores hill|d|d
Battle of Tacna|1880|Alto de la Alianza|d|a
Battle of San Juan and Chorrillos|1881|Chorrillos|s|a
Battle of Miraflores|1881|Miraflores|g|m
Battle of Huamachuco|1883|Huamachuco|m|m
Battle of Concepción (1882)|1882|Concepción, Peru|m|d
Battle of Punta Gruesa|1879|Punta Gruesa|s|m`);
add("Mahdist War",`Battle of Shaykan|1883|Shaykan forest|d|d
First Battle of El Teb|1884|El Teb|d|d
Second Battle of El Teb|1884|El Teb|d|a
Battle of Tamai|1884|Tamai|d|d
Battle of Kirbekan|1885|Kirbekan|d|a
Battle of Tofrek|1885|Tofrek|d|d
Battle of Ginnis|1885|Ginnis|d|a
Battle of Toski|1889|Toski|d|m
Battle of Atbara|1898|Atbara river zariba|d|a
Battle of Umm Diwaykarat|1899|Umm Diwaykarat|d|a
Siege of Kassala|1885|Kassala|d|d`);
add("First Sino-Japanese War",`Battle of Pungdo|1894|Off Pungdo island|s|m
Battle of Seonghwan|1894|Seonghwan|g|m
Battle of Jiuliancheng|1894|Yalu crossing at Jiuliancheng|g|a
Battle of Weihaiwei|1895|Weihaiwei|w|a
Battle of Yingkou|1895|Yingkou|w|a
Battle of Pescadores|1895|Pescadores islands|s|a
Battle of Haicheng|1894|Haicheng|w|m`);
add("Spanish–American War",`Battle of Las Guasimas|1898|Las Guasimas|j|a
Battle of Santiago de Cuba|1898|Off Santiago de Cuba|s|m
Battle of Guantánamo Bay|1898|Guantánamo Bay|s|a
Battle of Asomante|1898|Asomante hills, Puerto Rico|m|a
Battle of Manila (1898)|1898|Manila|s|a
Battle of Kettle Hill|1898|Kettle Hill|g|a
Battle of Tayacoba|1898|Tayacoba|j|a`);
add("Boxer Rebellion",`Seymour Expedition|1900|Railway to Peking|g|d
Battle of the Taku Forts|1900|Taku Forts|s|a
Battle of Langfang|1900|Langfang|g|d
Battle of Beicang|1900|Beicang|g|a
Battle of Yangcun|1900|Yangcun|g|a
Siege of the Peitang|1900|Beitang cathedral|g|d`);
add("Second Boer War",`Battle of Talana Hill|1899|Talana Hill|v|a
Battle of Elandslaagte|1899|Elandslaagte|v|a
Siege of Ladysmith|1899|Ladysmith|v|d
Siege of Mafeking|1899|Mafeking|v|d
Siege of Kimberley|1899|Kimberley|v|d
Battle of Modder River|1899|Modder river|v|a
Battle of Stormberg|1899|Stormberg|m|a
Battle of Vaal Krantz|1900|Vaal Krantz|m|a
Battle of the Tugela Heights|1900|Tugela Heights|m|a
Battle of Sanna's Post|1900|Sanna's Post|v|d
Battle of Diamond Hill|1900|Diamond Hill|v|a
Battle of Bergendal|1900|Bergendal|v|a
Battle of Bakenlaagte|1901|Bakenlaagte|v|d
Battle of Tweebosch|1902|Tweebosch|v|d`);
add("Philippine–American War",`Battle of Caloocan|1899|Caloocan|g|a
Battle of Quingua|1899|Quingua|g|m
Battle of Zapote Bridge|1899|Zapote bridge|g|a
Battle of Paye|1899|Paye|m|m
Battle of Pulang Lupa|1900|Pulang Lupa, Marinduque|j|d
Battle of Bud Dajo|1906|Bud Dajo volcano|j|a
Battle of Bud Bagsak|1913|Bud Bagsak|j|a
Battle of Santa Cruz (1899)|1899|Santa Cruz, Laguna|g|a`);
add("Russo-Japanese War",`Battle of Chemulpo Bay|1904|Chemulpo Bay|s|m
Battle of the Yalu River (1904)|1904|Yalu river|g|a
Battle of Nanshan|1904|Nanshan hill|g|a
Battle of Te-li-Ssu|1904|Te-li-Ssu|m|m
Battle of the Yellow Sea|1904|Yellow Sea|s|m
Battle of Liaoyang|1904|Liaoyang|g|a
Battle of Shaho|1904|Shaho river|g|m
Battle of 203 Metre Hill|1904|203 Metre Hill, Port Arthur|m|a
Battle of Sandepu|1905|Sandepu|w|m
Battle of Motien Pass|1904|Motien pass|m|d`);
add("Mexican Revolution",`Battle of Casas Grandes|1911|Casas Grandes|d|a
Battle of Cuautla|1911|Cuautla|g|a
Ten Tragic Days|1913|Mexico City|g|m
Battle of Torreón|1914|Torreón|d|a
Occupation of Veracruz|1914|Veracruz|s|a
Second Battle of Ojinaga|1914|Ojinaga|d|a
Battle of Trinidad|1915|Trinidad, Guanajuato|g|m
Battle of Agua Prieta|1915|Agua Prieta|d|a
Battle of Columbus|1916|Columbus, New Mexico|d|a
Battle of Tierra Blanca|1913|Tierra Blanca|d|m`);
add("Italo-Turkish War",`Battle of Sciara Sciatt|1911|Sciara Sciatt oasis|d|d
Battle of Derna|1912|Derna|s|a
Battle of Tobruk (1911)|1911|Tobruk|s|a
Battle of Beirut (1912)|1912|Beirut harbour|s|a
Battle of Kunfuda Bay|1912|Kunfuda Bay|s|a
Battle of Zanzur|1912|Zanzur oasis|d|a
Capture of Rhodes (1912)|1912|Rhodes|s|a`);
add("Balkan Wars",`Battle of Sarantaporo|1912|Sarantaporo pass|m|a
Battle of Kirk Kilisse|1912|Kirk Kilisse|g|a
Battle of Prilep|1912|Prilep|m|m
Battle of Bitola|1912|Bitola|m|a
Battle of Çatalca|1912|Çatalca lines|g|a
Battle of Elli|1912|Off the Dardanelles|s|m
Battle of Bulair|1913|Bulair isthmus|s|d
Battle of Bizani|1913|Bizani heights|m|a
Siege of Scutari|1913|Scutari|m|a
Battle of Kilkis|1913|Kilkis|g|a
Battle of Bregalnica|1913|Bregalnica river|m|m
Battle of Kresna Gorge|1913|Kresna Gorge|m|m`);
add("World War I",`Battle of the Frontiers|1914|Lorraine border|f|m
Battle of Liège|1914|Liège forts|g|d
Battle of Mons|1914|Mons canal|g|d
Battle of Le Cateau|1914|Le Cateau|g|d
First Battle of the Marne|1914|Marne river|g|m
Battle of Tannenberg|1914|Tannenberg forests|f|m
Battle of Galicia|1914|Galicia|g|m
First Battle of Ypres|1914|Ypres salient|u|d
Battle of the Falkland Islands|1914|Off the Falklands|s|m
Christmas truce|1914|No man's land, Flanders|w|d
Battle of Neuve Chapelle|1915|Neuve Chapelle|u|a
Second Battle of Ypres|1915|Ypres salient|u|d
Landing at Anzac Cove|1915|Anzac Cove, Gallipoli|s|a
Landing at Cape Helles|1915|V Beach, Cape Helles|s|a
Battle of Chunuk Bair|1915|Chunuk Bair ridge|m|a
Battle of the Nek|1915|The Nek, Gallipoli|m|a
Battle of Loos|1915|Loos|u|a
Battle of Gorlice–Tarnów|1915|Gorlice|g|a
Battle of Verdun|1916|Verdun, Fort Douaumont|u|d
Battle of Fromelles|1916|Fromelles|u|a
Battle of Jutland|1916|North Sea off Jutland|s|m
Brusilov Offensive|1916|Volhynia|g|a
Battle of Pozières|1916|Pozières ridge|u|a
Battle of Flers–Courcelette|1916|Flers|u|a
Battle of Beaumont-Hamel|1916|Beaumont-Hamel|u|a
Battle of Arras|1917|Arras|w|a
Nivelle Offensive|1917|Chemin des Dames ridge|u|a
Battle of Messines|1917|Messines ridge|u|a
Battle of Passchendaele|1917|Passchendaele ridge|u|a
Battle of Caporetto|1917|Caporetto, Isonzo|m|d
Battle of Beersheba|1917|Beersheba wells|d|a
Battle of Cambrai (1917)|1917|Flesquières ridge|g|a
Battle of Mount Ortigara|1917|Mount Ortigara|m|a
Battle of the Isonzo|1916|Isonzo river|m|a
Spring Offensive|1918|St Quentin|g|d
Battle of the Lys|1918|Lys river|u|d
Battle of Villers-Bretonneux|1918|Villers-Bretonneux|g|a
Battle of Belleau Wood|1918|Belleau Wood|f|a
Second Battle of the Marne|1918|Marne river|g|m
Battle of Hamel|1918|Le Hamel|g|a
Battle of Saint-Mihiel|1918|Saint-Mihiel salient|f|a
Meuse–Argonne offensive|1918|Argonne forest|f|a
Battle of Megiddo (1918)|1918|Megiddo, Jezreel Valley|d|a
Battle of Vittorio Veneto|1918|Piave river|m|a
Battle of the Piave River|1918|Piave river|g|d
Battle of the St Quentin Canal|1918|Riqueval bridge|g|a
Battle of Kut|1916|Kut on the Tigris|d|d
Battle of Ctesiphon (1915)|1915|Ctesiphon|d|a
Battle of Sarikamish|1914|Sarıkamış|w|m
Battle of Tanga|1914|Tanga|j|a
Battle of Romani|1916|Romani dunes|s|d
Zeebrugge Raid|1918|Zeebrugge mole|s|a`);
add("Russian Civil War",`Battle of Kiev (1918)|1918|Kiev|w|a
Ice March|1918|Kuban steppe|w|m
Battle of Ekaterinodar|1918|Ekaterinodar|g|a
Battle of Simbirsk|1918|Simbirsk on the Volga|g|a
Battle of Tsaritsyn (1919)|1919|Tsaritsyn on the Volga|t|a
Battle of Orel–Kromy|1919|Orel|g|m
Battle of Petrograd (1919)|1919|Pulkovo heights|g|d
Battle of Tobol|1919|Tobol river|t|m
Kronstadt rebellion|1921|Kronstadt, frozen Gulf of Finland|w|a
Battle of Volochayevka|1922|Volochayevka|w|a
Battle of Kakhovka bridgehead|1920|Kakhovka|t|d`);
add("Polish–Soviet War",`Battle of Radzymin|1920|Radzymin|g|d
Battle of Zadwórze|1920|Zadwórze|g|d
Battle of Kiev (1920)|1920|Kiev|g|a
Battle of Brody|1920|Brody|g|m
Battle of Dyneburg|1920|Daugavpils|w|a
Battle of Wieprz|1920|Wieprz river|g|a
Battle of Lwów (1920)|1920|Lwów|g|d
Battle of Ossów|1920|Ossów|f|d`);
add("Irish War of Independence",`Soloheadbeg ambush|1919|Soloheadbeg|g|a
Burning of Cork|1920|Cork|g|m
Battle of Ballyseedy|1921|Ballyseedy|g|m
Clonmult ambush|1921|Clonmult|g|d
Upton ambush|1921|Upton railway station|g|a
Burning of the Custom House|1921|Custom House, Dublin|g|a
Rineen ambush|1920|Rineen|g|a
Headford ambush|1921|Headford junction|g|a`);
add("Rif War",`Battle of Abarran|1921|Mount Abarran|m|d
Siege of Monte Arruit|1921|Monte Arruit|m|d
Battle of Igueriben|1921|Igueriben outpost|m|d
Battle of Tizzi Azza|1922|Tizzi Azza|m|d
Siege of Chefchaouen|1924|Chefchaouen|m|d
Battle of Bibane|1925|Bibane ridge|m|d`);
add("Chaco War",`Battle of Pitiantutá|1932|Pitiantutá lagoon|j|d
Battle of Alihuatá|1933|Alihuatá|j|a
Battle of Gondra|1933|Gondra|j|m
Battle of Campo Grande|1933|Campo Grande|j|a
Battle of Cañada Strongest|1934|Cañada Strongest|j|a
Battle of El Carmen|1934|El Carmen|j|a
Battle of Picuiba|1934|Picuiba|d|a
Battle of Ingavi|1935|Ingavi|j|a
Battle of Villamontes|1935|Villamontes|m|d`);
add("Second Italo-Ethiopian War",`Battle of Genale Doria|1936|Genale Doria river|d|a
Christmas Offensive|1935|Dembeguina pass|m|a
First Battle of Tembien|1936|Tembien|m|m
Battle of Shire|1936|Shire|m|a
Battle of the Ogaden|1936|Ogaden|d|m
Battle of Dembeguina Pass|1935|Dembeguina pass|m|d
Battle of Addis Ababa|1936|Addis Ababa|m|d`);
add("Spanish Civil War",`Siege of the Alcázar|1936|Alcázar of Toledo|m|d
Battle of Guadarrama|1936|Guadarrama pass|m|d
Battle of Irún|1936|Irún|s|a
Battle of Málaga|1937|Málaga|s|a
Battle of Guadalajara|1937|Guadalajara|w|d
Battle of Brunete|1937|Brunete|d|a
Battle of Belchite|1937|Belchite|d|a
Battle of Santander|1937|Santander|m|a
Bombing of Guernica|1937|Guernica|g|d
Battle of Bilbao|1937|Iron Ring, Bilbao|m|d
Battle of Cape Palos|1938|Off Cape Palos|s|m
Battle of Ciudad Universitaria|1936|University City, Madrid|g|d`);
add("Second Sino-Japanese War",`Marco Polo Bridge Incident|1937|Lugou bridge|g|d
Battle of Pingxingguan|1937|Pingxing pass|m|a
Battle of Taiyuan|1937|Taiyuan|m|d
Battle of Xinkou|1937|Xinkou|m|d
Battle of Nanjing|1937|Nanjing walls|g|d
Battle of Xuzhou|1938|Xuzhou|g|d
Battle of Lanfeng|1938|Lanfeng|g|m
Battle of Wanjialing|1938|Wanjialing|m|a
Battle of Kunlun Pass|1939|Kunlun pass|m|a
Battle of Suixian–Zaoyang|1939|Suixian|g|d
Battle of Zaoyang–Yichang|1940|Yichang|m|d
Hundred Regiments Offensive|1940|Shanxi railways|m|a
Battle of Shanggao|1941|Shanggao|m|d
Battle of Changde|1943|Changde|g|d
Battle of Hengyang|1944|Hengyang|g|d
Battle of West Hunan|1945|Xuefeng mountains|m|d
Defense of Sihang Warehouse|1937|Sihang warehouse, Shanghai|g|d`);
add("Winter War",`Battle of Tolvajärvi|1939|Tolvajärvi lakes|w|a
Battle of Kollaa|1939|Kollaa river|w|d
Battle of Taipale|1939|Taipale|w|d
Battle of Salla|1939|Salla|w|d
Battle of Petsamo|1939|Petsamo|w|d
Battle of Honkaniemi|1940|Honkaniemi|w|a
Battle of Kelja|1939|Kelja|w|d
Battle of Lake Ladoga motti|1940|Kitelä|w|a`);
add("World War II",`Invasion of Poland: Westerplatte|1939|Westerplatte, Danzig|s|d
Battle of the Bzura|1939|Bzura river|g|m
Siege of Warsaw (1939)|1939|Warsaw|g|d
Battle of Wizna|1939|Wizna bunkers|g|d
Battle of the River Plate|1939|River Plate estuary|s|m
Battle of Narvik|1940|Narvik fjord|w|a
Battle of Fort Eben-Emael|1940|Fort Eben-Emael|g|a
Battle of Sedan (1940)|1940|Meuse crossing at Sedan|f|a
Battle of Hannut|1940|Hannut|g|m
Battle of Arras (1940)|1940|Arras|g|a
Battle of Dunkirk|1940|Dunkirk beaches|s|d
Battle of Britain: Biggin Hill|1940|Biggin Hill airfield|g|d
Operation Compass|1940|Sidi Barrani|d|a
Battle of Crete|1941|Maleme airfield, Crete|m|m
Siege of Tobruk|1941|Tobruk perimeter|d|d
Operation Crusader|1941|Sidi Rezegh|d|m
Battle of Brest Fortress|1941|Brest Fortress|g|d
Battle of Smolensk (1941)|1941|Smolensk|g|d
Battle of Kiev (1941)|1941|Kiev|g|d
Siege of Leningrad|1941|Leningrad|w|d
Battle of Moscow|1941|Approaches to Moscow|w|d
Attack on Pearl Harbor|1941|Pearl Harbor|s|d
Battle of Wake Island|1941|Wake Island|s|d
Battle of Hong Kong|1941|Hong Kong island|s|d
Battle of Malaya|1941|Malayan jungle|j|d
Battle of Singapore|1942|Singapore island|j|d
Battle of Bataan|1942|Bataan peninsula|j|d
Battle of Corregidor|1942|Corregidor island|s|d
Battle of the Coral Sea|1942|Coral Sea|s|m
Battle of Gazala|1942|Gazala line|d|d
Battle of Bir Hakeim|1942|Bir Hakeim|d|d
Dieppe Raid|1942|Dieppe beaches|s|a
Battle of Kokoda Track|1942|Kokoda Track, Owen Stanley Range|j|d
Battle of Milne Bay|1942|Milne Bay|j|d
First Battle of El Alamein|1942|El Alamein|d|d
Second Battle of El Alamein|1942|El Alamein|d|a
Battle of Stalingrad|1942|Stalingrad, Volga|w|d
Pavlov's House|1942|Pavlov's House, Stalingrad|w|d
Battle of Edson's Ridge|1942|Edson's Ridge, Guadalcanal|j|d
Operation Torch|1942|Beaches near Casablanca|s|a
Battle of Kasserine Pass|1943|Kasserine pass|m|d
Battle of Tarawa|1943|Betio, Tarawa atoll|s|a
Battle of Kursk|1943|Prokhorovka|g|m
Battle of Prokhorovka|1943|Prokhorovka|g|m
Battle of Salerno|1943|Salerno beaches|s|a
Battle of Ortona|1943|Ortona|g|a
Battle of Monte Cassino|1944|Monte Cassino|m|a
Battle of Kohima|1944|Kohima ridge|j|d
Battle of Imphal|1944|Imphal|j|d
Utah Beach|1944|Utah Beach, Normandy|s|a
Gold Beach|1944|Gold Beach, Normandy|s|a
Juno Beach|1944|Juno Beach, Normandy|s|a
Sword Beach|1944|Sword Beach, Normandy|s|a
Pointe du Hoc|1944|Pointe du Hoc cliffs|s|a
Battle of Carentan|1944|Carentan|u|a
Battle of Brécourt Manor|1944|Brécourt Manor|g|a
Battle of Villers-Bocage|1944|Villers-Bocage|g|m
Battle of Caen|1944|Caen|g|a
Operation Goodwood|1944|Bourguébus ridge|g|a
Falaise Pocket|1944|Falaise gap|g|a
Battle of Saipan|1944|Saipan|s|a
Battle of the Philippine Sea|1944|Philippine Sea|s|m
Battle of Guam|1944|Guam|s|a
Battle of Peleliu|1944|Peleliu, Umurbrogol ridges|s|a
Operation Bagration|1944|Belarus|f|a
Warsaw Uprising|1944|Warsaw|g|d
Battle of Arnhem|1944|Arnhem bridge|g|d
Battle of Hürtgen Forest|1944|Hürtgen Forest|f|a
Battle of Aachen|1944|Aachen|g|a
Battle of Leyte Gulf|1944|Leyte Gulf|s|m
Siege of Bastogne|1944|Bastogne|w|d
Battle of Elsenborn Ridge|1944|Elsenborn ridge|w|d
Battle of the Scheldt|1944|Scheldt estuary|u|a
Battle of Manila (1945)|1945|Manila|g|a
Battle of Remagen|1945|Ludendorff bridge, Remagen|g|a
Battle of the Seelow Heights|1945|Seelow heights|g|a
Battle of Berlin|1945|Berlin|g|a
Battle of Halbe|1945|Halbe forest|f|m
Battle of Meiktila|1945|Meiktila|d|a
Battle of Shuri Castle|1945|Shuri line, Okinawa|j|a
Battle of Castle Itter|1945|Castle Itter|m|d
Battle of Ramree Island|1945|Ramree island|j|a
Operation August Storm|1945|Manchuria|t|a
Battle of Shumshu|1945|Shumshu island|s|a
Battle of Ortona: the streets|1943|Ortona streets|g|a
Battle of Keren|1941|Keren|m|a
Battle of Sidi Bou Zid|1943|Sidi Bou Zid|d|d
Battle of Hill 609|1943|Hill 609, Tunisia|m|a
Battle of Anzio: Cisterna|1944|Cisterna|u|a
Battle of Hill 112|1944|Hill 112, Normandy|g|a
Battle of Mortain|1944|Mortain hill 314|g|d
Battle of Metz|1944|Metz forts|g|a
Battle of Bloody Gulch|1944|Carentan causeway|u|d
Battle of the Java Sea|1942|Java Sea|s|m
Battle of Savo Island|1942|Savo Island|s|m
Battle of Tassafaronga|1942|Off Tassafaronga|s|m
Battle of Bougainville|1943|Empress Augusta Bay|j|a
Battle of Kwajalein|1944|Kwajalein atoll|s|a
Battle of Tinian|1944|Tinian|s|a
Battle of Angaur|1944|Angaur island|s|a
Battle of Mount Austen|1942|Mount Austen, Guadalcanal|j|a
Battle of Cape Esperance|1942|Cape Esperance|s|m
Battle of Medenine|1943|Medenine|d|d
Battle of Mareth Line|1943|Mareth line|d|a
Battle of Primosole Bridge|1943|Primosole bridge, Sicily|g|a
Battle of the Moro River|1943|Moro river|u|a
Battle of Ponyri|1943|Ponyri station, Kursk|g|d
Battle of the Dnieper|1943|Dnieper crossing|g|a
Battle of Korsun–Cherkassy|1944|Korsun pocket|w|a
Battle of Narva (1944)|1944|Narva bridgehead|f|d
Battle of Tali–Ihantala|1944|Ihantala|f|d
Battle of Debrecen|1944|Debrecen|g|m
Siege of Budapest|1944|Budapest|w|a
Battle of Königsberg|1945|Königsberg|g|a
Battle of Iwo Jima: Mount Suribachi|1945|Mount Suribachi|s|a
Battle of Okinawa: Sugar Loaf Hill|1945|Sugar Loaf Hill|j|a
Battle of Arnhem: Oosterbeek|1944|Oosterbeek perimeter|f|d`);
add("Chinese Civil War",`Liaoshen campaign|1948|Jinzhou|g|a
Pingjin campaign|1948|Tianjin|w|a
Battle of Tianjin|1949|Tianjin|w|a
Yangtze River Crossing campaign|1949|Yangtze river|g|a
Battle of Shanghai (1949)|1949|Shanghai|g|a
Battle of Menglianggu|1947|Menglianggu|m|a
Battle of Linfen|1948|Linfen|g|a
Battle of Jinan|1948|Jinan|g|a
Battle of Taiyuan (1948)|1948|Taiyuan|m|a
Battle of Hainan Island|1950|Hainan island|s|a
Battle of Dengbu Island|1949|Dengbu island|s|a
Battle of Shangdang|1945|Shangdang|m|m`);
add("Greek Civil War",`Battle of Grammos|1948|Grammos mountains|m|a
Battle of Vitsi|1949|Vitsi mountains|m|a
Battle of Florina|1949|Florina|m|d
Battle of Naousa|1949|Naousa|m|d
Battle of Karpenisi (1949)|1949|Karpenisi|w|d
Dekemvriana|1944|Athens|g|d
Battle of Metsovo|1947|Metsovo|m|d`);
add("First Indochina War",`Battle of Hanoi (1946)|1946|Hanoi|g|d
Operation Léa|1947|Viet Bac|j|a
Battle of Mạo Khê|1951|Mạo Khê|j|d
Battle of the Day River|1951|Day river|u|d
Battle of Hòa Bình|1951|Hòa Bình|j|m
Battle of Nà Sản|1952|Nà Sản airstrip|j|d
Operation Lorraine|1952|Phú Thọ|j|a
Battle of Mang Yang Pass|1954|Mang Yang pass|j|d
Battle of Dong Khe|1950|Đông Khê|j|a
Dien Bien Phu: Béatrice|1954|Strongpoint Béatrice|j|a
Dien Bien Phu: Éliane|1954|Strongpoint Éliane|j|d`);
add("Indo-Pakistani War of 1947",`Battle of Badgam|1947|Badgam|g|d
Battle of Shalateng|1947|Shalateng|g|a
Battle of Naushera|1948|Naushera|m|d
Siege of Poonch|1947|Poonch|m|d
Battle of Uri|1947|Uri|m|m
Battle of Jhangar|1948|Jhangar|m|a
Battle of Zoji La|1948|Zoji La pass|w|a
Siege of Skardu|1948|Skardu|m|d`);
add("1948 Arab–Israeli War",`Battle of Mishmar HaEmek|1948|Mishmar HaEmek|g|d
Battle of Haifa|1948|Haifa|s|a
Battle of Jaffa (1948)|1948|Jaffa|s|a
Battle of Jerusalem (1948)|1948|Jerusalem|m|d
Battle of Degania|1948|Degania|g|d
Battle of Yad Mordechai|1948|Yad Mordechai|s|d
Battle of Jenin (1948)|1948|Jenin|m|a
Operation Danny|1948|Lydda and Ramle|g|a
Operation Hiram|1948|Upper Galilee|m|a
Operation Horev|1948|Negev|d|a
Battle of Ein Gev|1948|Ein Gev|g|d
Battle of Nitzanim|1948|Nitzanim|s|d`);
add("Korean War",`Battle of Osan|1950|Osan ridge|g|d
Battle of Taejon|1950|Taejon|g|d
Battle of Hadong|1950|Hadong pass|m|d
Battle of the Naktong Bulge|1950|Naktong river|g|d
Battle of the Bowling Alley|1950|Bowling Alley valley|g|d
Battle of Haman|1950|Haman|m|d
Second Battle of Seoul|1950|Seoul|g|a
Battle of Unsan|1950|Unsan|m|d
Battle of the Ch'ongch'on River|1950|Ch'ongch'on river|w|d
Battle of Kunu-ri|1950|Kunu-ri gauntlet|w|d
Battle of Chipyong-ni|1951|Chipyong-ni|w|d
Battle of Hoengsong|1951|Hoengsong|w|d
Battle of Kapyong|1951|Kapyong valley|m|d
Battle of Bloody Ridge|1951|Bloody Ridge|m|a
Battle of the Punchbowl|1951|The Punchbowl|m|a
Battle of Triangle Hill|1952|Triangle Hill|m|d
Battle of Old Baldy|1952|Old Baldy|m|d
Battle of the Hook|1953|The Hook ridge|m|d
Battle of Outpost Harry|1953|Outpost Harry|m|d
Battle of Hill 303|1950|Hill 303|g|d
Battle of Twin Tunnels|1951|Twin Tunnels|w|d
Battle of Hill 355|1951|Hill 355|m|a`);
add("Algerian War",`Philippeville massacre|1955|Philippeville|s|d
Battle of El Djorf|1955|El Djorf|m|a
Battle of Agounennda|1956|Agounennda|m|a
Battle of the Frontiers (Morice Line)|1958|Morice Line|d|d
Operation Challe|1959|Ouarsenis mountains|m|a
Operation Binoculars|1959|Kabylia|m|a
Battle of Bab El Oued|1962|Bab El Oued, Algiers|g|d`);
add("Vietnam War",`Battle of Ap Bac|1963|Ap Bac|u|a
Battle of Binh Gia|1964|Binh Gia|j|m
Battle of Dong Xoai|1965|Dong Xoai|j|d
Battle of Plei Me|1965|Plei Me camp|j|d
Battle of Long Tan|1966|Long Tan rubber plantation|j|d
Operation Hastings|1966|DMZ hills|j|a
Battle of Dak To|1967|Hill 875, Dak To|j|a
Battle of Con Thien|1967|Con Thien|u|d
Battle of Lang Vei|1968|Lang Vei camp|j|d
Tet Offensive: US Embassy|1968|US Embassy, Saigon|g|d
Battle of Kham Duc|1968|Kham Duc|j|d
Battle of Coral–Balmoral|1968|Fire Support Base Coral|j|d
Battle of Firebase Ripcord|1970|Firebase Ripcord|j|d
Operation Lam Son 719|1971|Route 9, Laos|j|a
Battle of An Lộc|1972|An Lộc|j|d
Battle of Kontum|1972|Kontum|j|d
Battle of Quang Tri (1972)|1972|Quang Tri citadel|g|a
Battle of Xuan Loc|1975|Xuan Loc|j|d
Battle of Duc Co|1965|Duc Co|j|d
Operation Cedar Falls|1967|Iron Triangle|j|a
Battle of Hill 881|1967|Hill 881|j|a
Battle of Khe Sanh: Hill 861|1968|Hill 861|j|d
Battle of Suoi Tre|1967|Firebase Gold|j|d
Battle of Dai Do|1968|Dai Do|u|a
Battle of Ngok Tavak|1968|Ngok Tavak|j|d
Battle of Binh Ba|1969|Binh Ba|j|a`);
add("Suez Crisis",`Battle of Mitla Pass|1956|Mitla pass|d|a
Battle of Abu-Ageila (1956)|1956|Abu-Ageila|d|a
Port Said landings|1956|Port Said beaches|s|a
Operation Telescope|1956|Gamil airfield|s|a
Battle of Rafah (1956)|1956|Rafah|s|a
Operation Kadesh|1956|Sinai|d|a`);
add("Rhodesian Bush War",`Battle of Sinoia (Chinhoyi)|1966|Chinhoyi|v|a
Operation Nickel|1967|Zambezi valley|v|a
Operation Hurricane|1972|North-east Rhodesia|v|a
Operation Dingo (Chimoio)|1977|Chimoio|v|a
Operation Gatling|1978|Westlands Farm|v|a
Battle of Mavonde|1979|Mavonde|m|a
Operation Uric|1979|Mapai|v|a`);
add("Six-Day War",`Battle of Rafah (1967)|1967|Rafah|s|a
Battle of Jerusalem (1967)|1967|Jerusalem Old City walls|m|a
Battle of Tel Faher|1967|Tel Faher|m|a
Battle of Jenin (1967)|1967|Jenin|m|a
Battle of Um Katef|1967|Um Katef|d|a
Battle of Mitla Pass (1967)|1967|Mitla pass|d|d
Battle of Ras Sedr|1967|Ras Sedr|d|a`);
add("Indo-Pakistani War of 1971",`Battle of Hilli|1971|Hilli|g|a
Battle of Basantar|1971|Basantar river|g|a
Battle of Chamb|1971|Chamb|g|d
Battle of Kushtia|1971|Kushtia|g|a
Battle of Boyra|1971|Boyra|g|m
Battle of Sylhet|1971|Sylhet|j|a
Battle of Dhaka|1971|Dhaka|g|a
Battle of Gazipur|1971|Gazipur|j|a
Operation Python|1971|Karachi harbour|s|a`);
add("Yom Kippur War",`Crossing of the Suez Canal|1973|Suez Canal, Bar Lev line|d|a
Battle of the Bar Lev Line|1973|Bar Lev line|d|d
Battle of Ismailia|1973|Ismailia|s|d
Battle of the Sinai (1973)|1973|Sinai|d|m
Battle of Suez|1973|Suez city|d|a
Battle of Nafakh|1973|Nafakh camp|m|d
Battle of Latakia|1973|Off Latakia|s|m
Battle of Hermonit|1973|Hermonit ridge|m|d
Battle of the Chinese Farm: Tirtur Road|1973|Tirtur road|d|a`);
add("Soviet–Afghan War",`Battle of Maravar Pass|1985|Maravar pass|m|d
Battle of Jaji|1987|Jaji|m|d
Operation Magistral|1987|Khost road|m|a
Siege of Khost|1983|Khost|m|d
Battle of Zhawar|1986|Zhawar|m|a
Battle of Arghandab|1987|Arghandab|g|a
Battle of Jalalabad|1989|Jalalabad|g|d
Battle of Konduz Pass|1984|Panjshir valley|m|a
Battle of Kunar|1985|Kunar valley|m|a`);
add("Iran–Iraq War",`Battle of Khorramshahr (1980)|1980|Khorramshahr|d|d
Siege of Abadan|1980|Abadan|d|d
Battle of Dezful|1981|Dezful|d|m
Operation Morvarid|1980|Persian Gulf|s|a
Operation Undeniable Victory|1982|Dezful|d|a
Operation Ramadan|1982|Basra|d|a
Battle of the Marshes|1984|Hawizeh marshes|u|a
Operation Badr|1985|Hawizeh marshes|u|a
First Battle of al-Faw|1986|al-Faw peninsula|s|a
Second Battle of al-Faw|1988|al-Faw peninsula|s|a
Battle of Majnoon Island|1984|Majnoon islands|u|a
Operation Mersad|1988|Islamabad-e Gharb|m|d`);
add("Falklands War",`Invasion of the Falkland Islands|1982|Stanley|w|d
Battle of Grytviken|1982|King Edward Point|w|d
Raid on Pebble Island|1982|Pebble Island airstrip|w|a
Battle of Two Sisters|1982|Two Sisters|w|a
Battle of Mount Harriet|1982|Mount Harriet|w|a
Battle of Wireless Ridge|1982|Wireless Ridge|w|a
Sinking of HMS Sheffield|1982|South Atlantic|s|d
Bluff Cove|1982|Fitzroy and Bluff Cove|w|d
Battle of Top Malo House|1982|Top Malo House|w|a`);
add("Gulf War",`Battle of Norfolk|1991|Objective Norfolk|d|a
Battle of Wadi Al-Batin|1991|Wadi Al-Batin|d|a
Battle of Phase Line Bullet|1991|Phase Line Bullet|d|a
Battle of Kuwait International Airport|1991|Kuwait International Airport|d|a
Battle of Bubiyan|1991|Bubiyan island|s|a
Battle of Rumaila|1991|Rumaila oil field|d|a
Battle of Al Busayyah|1991|Al Busayyah|d|a
Highway of Death|1991|Mutla ridge|d|a
Battle of Kuwait City|1991|Kuwait City|s|a`);
add("Yugoslav Wars",`Battle of the Barracks|1991|JNA barracks, Croatia|g|a
Siege of Dubrovnik|1991|Dubrovnik|s|d
Battle of Gospić|1991|Gospić|m|d
Battle of Kusonje|1991|Kusonje|f|d
Operation Maslenica|1993|Maslenica bridge|m|a
Battle of Mostar|1993|Mostar|m|d
Battle of Žepče|1993|Žepče|m|d
Siege of Bihać|1994|Bihać pocket|m|d
Operation Flash|1995|Western Slavonia|g|a
Siege of Srebrenica|1995|Srebrenica|m|d
Battle of Mount Igman|1995|Mount Igman|m|d
Battle of Kupres|1994|Kupres plateau|w|a
Battle of Vukovar: the water tower|1991|Vukovar water tower|g|d`);
add("Chechen Wars",`Battle of Bamut|1995|Bamut|m|a
Battle of Shatoy|1996|Shatoy|m|a
Battle of Grozny (August 1996)|1996|Grozny|g|a
Battle of Komsomolskoye|2000|Komsomolskoye|m|a
Battle of Argun Gorge|1999|Argun gorge|m|a
Battle of Hill 776 (Ulus-Kert)|2000|Ulus-Kert heights|w|d
Budyonnovsk hospital raid|1995|Budyonnovsk|g|a
Battle of Kizlyar|1996|Kizlyar|g|a
Battle for Minutka Square|1995|Minutka Square, Grozny|g|a
Battle of Gudermes|1999|Gudermes|g|a`);
add("Kosovo War",`Battle of Košare (frontier post)|1999|Košare border post|m|d
Battle of Paštrik|1999|Mount Paštrik|m|a
Battle of Rugovo|1999|Rugovo gorge|m|m
Battle of Junik|1998|Junik|m|d
Battle of Lođa|1998|Lođa|g|m
Battle of Glodjane|1998|Glodjane|g|m`);
add("War in Afghanistan",`Battle of Qala-i-Jangi|2001|Qala-i-Jangi fortress|d|a
Battle of Mazar-i-Sharif|2001|Mazar-i-Sharif|d|a
Fall of Kandahar|2001|Kandahar|d|a
Battle of Shok Valley|2008|Shok valley|m|a
Battle of Musa Qala|2007|Musa Qala|d|a
Battle of Kamdesh (COP Keating)|2009|COP Keating|m|d
Battle of Marjah|2010|Marjah|g|a
Battle of Kandahar (2011)|2011|Kandahar|d|d
Battle of Kunduz|2015|Kunduz|g|d
Battle of Sangin|2010|Sangin|g|a
Battle of Ganjgal|2009|Ganjgal valley|m|d
Operation Red Wings|2005|Sawtalo Sar|m|d
Battle of Takur Ghar|2002|Takur Ghar|w|a
Battle of Now Zad|2006|Now Zad|d|d
Siege of Musa Qala district centre|2006|Musa Qala|d|d
Battle of Bari Alai|2009|Bari Alai|m|d
Fall of Kabul (2021)|2021|Kabul airport|d|d`);
add("Iraq War",`Battle of Umm Qasr|2003|Umm Qasr port|s|a
Battle of Al Faw (2003)|2003|al-Faw peninsula|s|a
Battle of Basra (2003)|2003|Basra|d|a
Battle of Najaf (2003)|2003|Najaf|d|a
Battle of Samawah|2003|Samawah bridges|d|a
Battle of Karbala Gap|2003|Karbala gap|d|a
Battle of Debecka Pass|2003|Debecka pass|d|d
Battle of Baghdad Airport|2003|Baghdad International Airport|d|a
First Battle of Fallujah|2004|Fallujah|d|a
Battle of Najaf (2004)|2004|Old City cemetery, Najaf|d|a
Battle of Sadr City|2008|Sadr City|d|a
Battle of Haditha|2005|Haditha|d|a
Battle of Tal Afar|2005|Tal Afar|d|a
Battle of Donkey Island|2007|Donkey Island, Ramadi|d|d
Battle of Basra (2008)|2008|Basra|d|a
Battle of Hit|2006|Hit|d|a`);
add("Russo-Georgian War",`Battle of Gori|2008|Gori|g|d
Battle of Kodori Valley|2008|Kodori gorge|m|a
Battle off the coast of Abkhazia|2008|Black Sea|s|m
Battle of Zemo Nikozi|2008|Zemo Nikozi|g|d
Battle of Khetagurovo|2008|Khetagurovo|g|a`);
add("Syrian Civil War",`Battle of Homs|2011|Homs|g|d
Battle of Damascus (2012)|2012|Damascus|g|a
Battle of al-Qusayr|2013|al-Qusayr|g|a
Siege of Kuweires airbase|2013|Kuweires airbase|d|d
Battle of Palmyra (2016)|2016|Palmyra|d|a
Battle of Manbij|2016|Manbij|d|a
Battle of Deir ez-Zor|2017|Deir ez-Zor|d|d
Battle of Afrin|2018|Afrin|m|d
Battle of Baghuz Fawqani|2019|Baghuz|d|a
Battle of Tabqa|2017|Tabqa dam|d|a
Siege of Eastern Ghouta|2018|Eastern Ghouta|g|a
Battle of Khasham|2018|Khasham, Conoco plant|d|d`);
add("Russo-Ukrainian War",`Siege of Sloviansk|2014|Sloviansk|g|d
Battle of Ilovaisk|2014|Ilovaisk|g|d
Battle of Shyrokyne|2015|Shyrokyne|s|d
Battle of Mariupol|2022|Azovstal, Mariupol|s|d
Battle of Chernihiv|2022|Chernihiv|f|d
Battle of Sumy|2022|Sumy|g|d
Battle of Voznesensk|2022|Voznesensk bridge|g|d
Battle of Moshchun|2022|Moshchun|f|d
Battle of Irpin|2022|Irpin bridge|f|d
Battle of the Siverskyi Donets|2022|Bilohorivka crossing|f|d
Battle of Sievierodonetsk|2022|Sievierodonetsk|g|d
Battle of Lysychansk|2022|Lysychansk|g|d
Battle of Snake Island|2022|Snake Island|s|d
Kherson counteroffensive|2022|Kherson|g|a
Battle of Soledar|2023|Soledar salt mines|w|d
Battle of Vuhledar|2023|Vuhledar|w|d
Battle of Robotyne|2023|Robotyne|g|a
Battle of Krynky|2023|Krynky bridgehead|u|a
Battle of Kreminna|2023|Kreminna forest|f|a
Battle of Chasiv Yar|2024|Chasiv Yar canal|g|d
Battle of Pokrovsk|2024|Pokrovsk|g|d
Battle of Vovchansk|2024|Vovchansk|g|d
Kursk incursion|2024|Sudzha|g|a
Battle of Toretsk|2024|Toretsk|g|d
Battle of Hostomel airport|2022|Antonov airport|g|a`);
add("Second Nagorno-Karabakh War",`Battle of Sugovushan|2020|Sugovushan|m|a
Battle of Jabrayil|2020|Jabrayil|m|a
Battle of Fuzuli|2020|Fuzuli|m|a
Battle of Zangilan|2020|Zangilan|m|a
Battle of Gubadli|2020|Gubadli|m|a
Battle of Murovdag|2020|Murovdag ridge|w|a
Battle of Lachin corridor|2020|Lachin corridor|m|d`);
/* named places on the most famous fields: 'feature:Name' (hill1, ridge2, town1, river1, wall1, woods1, steep1...) or 'x,z:Name' */
window.NMLPOS={
"Battle of Gettysburg":"hill1:Little Round Top|hill2:Big Round Top|ridge1:Cemetery Ridge|woods1:Devil's Den|town1:Gettysburg",
"Battle of Waterloo":"ridge1:Mont-Saint-Jean ridge|town1:Hougoumont|town2:La Haye Sainte|ridge2:La Belle Alliance",
"Battle of Hastings":"ridge1:Senlac Hill|0,-60:Norman start line",
"Battle of Thermopylae":"wall1:The Phocian Wall|0,-60:The Middle Gate|-25,-30:The coast road",
"Omaha Beach":"steep1:The bluffs|-60,-40:Les Moulins draw|60,-40:Vierville draw|0,30:Dog Green",
"Pegasus Bridge":"river1:Pegasus Bridge|0,-60:Café Gondrée",
"Battle of Austerlitz":"hill1:Pratzen Heights|lake1:Satschan ponds|town1:Telnitz",
"Battle of Agincourt":"woods1:Agincourt wood|woods2:Tramecourt wood|0,36:English stakes",
"Battle of Stirling Bridge":"river1:Stirling Bridge|hill1:Abbey Craig",
"Battle of Bunker Hill":"hill1:Breed's Hill redoubt|wall1:The rail fence",
"Battle of the Alamo":"wall1:The Alamo walls|town1:The chapel",
"Battle of Rorke's Drift":"wall1:The mealie-bag wall|hill1:Shiyane hill",
"Battle of Isandlwana":"hill1:Isandlwana hill|0,-80:Nyoni ridge",
"Battle of Balaclava":"hill1:The Causeway Heights|0,-120:The Russian guns",
"Battle of the Somme":"ridge1:Thiepval ridge|town1:La Boisselle",
"Battle of Vimy Ridge":"ridge1:Hill 145|0,-60:The Pimple",
"Gallipoli":"steep1:Chunuk Bair|0,40:Anzac Cove",
"Operation Market Garden":"river1:Arnhem bridge|town1:Oosterbeek",
"Battle of the Bulge":"town1:Bastogne|woods1:Bois Jacques",
"Iwo Jima":"hill1:Mount Suribachi|0,20:Green Beach",
"Battle of Chosin Reservoir":"lake1:Chosin Reservoir|-90,-40:Fox Hill",
"Dien Bien Phu":"hill1:Strongpoint Éliane|-80,-60:Béatrice|80,-60:Gabrielle",
"Battle of Ia Drang":"hill1:Chu Pong massif|0,40:LZ X-Ray",
"Battle of Hue":"town1:The Citadel|river1:Perfume River bridge",
"Khe Sanh":"hill1:Khe Sanh combat base|-110,-30:Hill 881 South|110,-30:Hill 861",
"Hamburger Hill":"hill1:Hill 937",
"Battle of Mount Tumbledown":"ridge1:Tumbledown summit",
"Battle of Goose Green":"town1:Goose Green settlement|ridge1:Darwin Hill",
"Battle of Kadesh":"town1:Kadesh|river1:The Orontes ford",
"Battle of Marathon":"marsh1:The Great Marsh|0,-80:Persian camp",
"Battle of Cannae":"river1:Aufidus river|0,-60:Carthaginian centre",
"Battle of Crécy":"ridge1:The windmill ridge|woods1:Crécy forest",
"Battle of Bannockburn":"marsh1:The Carse|woods1:New Park",
"Battle of Borodino":"hill1:Raevsky redoubt|woods1:Utitsa wood|-60,-40:The Bagration flèches",
"Battle of Fredericksburg":"wall1:The stone wall at Marye's Heights|ridge1:Marye's Heights|town1:Fredericksburg",
"Battle of Antietam":"woods1:The West Woods|river1:Burnside's Bridge|0,-40:The Sunken Road",
"Battle of Shiloh":"woods1:The Hornet's Nest|0,-60:Shiloh church",
"Battle of Spion Kop":"hill1:Spion Kop summit",
"Battle of Inchon":"wall1:Red Beach sea wall|town1:Inchon",
"Okinawa":"ridge1:The Shuri line|0,-40:Sugar Loaf Hill",
"Battle of Plataea":"ridge1:Asopus ridge|river1:The Asopus",
"Battle of Blenheim":"town1:Blenheim village|town2:Oberglau|river1:The Nebel",
"Battle of Fontenoy":"town1:Fontenoy|woods1:Barry wood",
"Battle of Saratoga":"woods1:Freeman's Farm|ridge1:Bemis Heights",
"Siege of Yorktown":"wall1:Redoubt 10|town1:Yorktown",
"Battle of Talavera":"hill1:The Cerro de Medellín|town1:Talavera",
"Battle of New Orleans":"wall1:Line Jackson|river1:Rodriguez canal",
"Battle of Bosworth":"hill1:Ambion Hill|marsh1:The marsh",
"Battle of Towton":"ridge1:Towton ridge|ridge2:The Lancastrian line",
"Battle of Sekigahara":"0,-80:Mount Matsuo|0,40:Ieyasu's camp",
"Battle of Nagashino":"palisade1:The palisade|river1:Rengogawa stream",
"Battle of Marston Moor":"ridge1:The ridge|0,-60:The ditch",
"Battle of Naseby":"ridge1:Mill Hill|ridge2:Dust Hill",
"Battle of the Plains of Abraham":"steep1:Anse-au-Foulon cliffs|town1:Quebec",
"Battle of San Juan Hill":"ridge1:San Juan Heights|river1:San Juan river",
"Battle of Heartbreak Ridge":"ridge1:Heartbreak Ridge",
"Pork Chop Hill":"hill1:Pork Chop Hill",
"Battle of Ammunition Hill":"hill1:Ammunition Hill|town1:Police school",
"Golan Heights":"steep1:Golan escarpment",
"Battle of Mount Longdon":"ridge1:Mount Longdon summit",
"Battle of Kyiv":"river1:Irpin bridge|town1:Kyiv",
"Battle of Bakhmut":"town1:Bakhmut|-60,-40:Artemivsk winery",
"Second Battle of Fallujah":"town1:Jolan district|0,30:The cloverleaf",
"Battle of Nasiriyah":"river1:Euphrates bridge|town1:Ambush Alley",
"Battle of Tora Bora":"0,-60:The caves",
"Battle of Hattin":"hill1:Horns of Hattin|hill2:The northern horn",
"Siege of Alesia":"hill1:Alesia oppidum|wall1:Caesar's circumvallation",
"Battle of Teutoburg Forest":"marsh1:The great bog|wall1:The Germanic rampart",
"Fall of Constantinople":"wall1:The Theodosian Walls|town1:Gate of St Romanus",
"Battle of Vienna":"ridge1:Kahlenberg|town1:Vienna"};
const BAT=window.NMLBAT||(window.NMLBAT={});const TT={d:'desert',m:'mountain',s:'sand',g:'grass',f:'forest',j:'jungle',t:'steppe',w:'snow',o:'moor',u:'mud',v:'veld'};
const key=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,' ').replace(/^(the )?(battle|siege|battles) of (the )?/,'').trim();
const yrs=y=>y<0?(-y)+' BC':String(y);
let n=0;for(const war in W){const L=BAT[war];if(!L)continue;const have=new Set(L.map(b=>key(b.n)));
  for(const line of W[war].split('\n')){const f=line.split('|').map(s=>s.trim());if(f.length<4||!f[0])continue;if(have.has(key(f[0])))continue;have.add(key(f[0]));
    const [name,y,place,t,st]=f,yy=+y,tt=TT[t]||t,where=place.split(',')[0];
    const op=st==='a'?`${name}|Advance on the enemy position at ${where}, take it and hold it.`:st==='d'?`${name}|Hold your ground at ${where} against three assaults.`:`${name}|Meet the enemy at ${where} and break their line.`;
    L.push({n:name,y:yy,p:place,t:tt,tod:null,wx:undefined,d:`${name}, ${yrs(yy)}: ${war}. Fought at ${place}.`,o:{_:op},st:st||'m'});n++}
  L.sort((a,b)=>a.y-b.y)}
window.NMLBAT_EXTRA=n;
})();
