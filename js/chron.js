/* No Man's Land — when and in what weather. Real dates, start times and weather for well-known battles, from the historical
   record; a date and clock on screen through the battle; the temperature, which the cold and heat already in the game respond
   to; and a short fact sheet on each major war in the briefing. Where the record gives no date or weather for a battle, the game
   says so rather than invent one. */
(function(){
const G=NMLG,P=G.P;
// name: [date, start, tod (light preset), weather (rain | snow | dust | null), °C, what it was like]
const B={
"Battle of Kadesh":['about 1274 BC','morning','haze',null,30,'Hot, dry country on the Orontes river in Syria.'],
"Battle of Marathon":['August or September 490 BC','early morning','dawn',null,26,'Late summer on the Attic coast. The Athenians crossed the plain at the run.'],
"Battle of Thermopylae":['August or September 480 BC','over three days','noon',null,30,'Late summer in the narrow pass between the mountains and the sea.'],
"Battle of Issus":['November 333 BC','afternoon','noon',null,18,'A narrow coastal plain cut by the Pinarus river.'],
"Battle of Gaugamela":['1 October 331 BC','morning','haze','dust',28,'A wide dusty plain in northern Mesopotamia, levelled by the Persians for their scythed chariots.'],
"Battle of Cannae":['2 August 216 BC','morning','noon','dust',32,'High summer in Apulia. Ancient writers say a hot, dusty wind blew into the Romans\' faces.'],
"Battle of Zama":['October 202 BC','morning','haze',null,24,'Open plain in North Africa.'],
"Siege of Alesia":['September 52 BC','weeks of siege','mist',null,14,'Early autumn in Gaul.'],
"Battle of Pharsalus":['9 August 48 BC','morning','noon',null,31,'Summer heat on the plain of Thessaly.'],
"Battle of the Teutoburg Forest":['September AD 9','over three days','overcast','rain',13,'Storms and heavy rain soaked the Roman column strung out along forest tracks, according to Cassius Dio.'],
"Battle of Adrianople":['9 August 378','afternoon','dusk','dust',34,'A scorching day. The Roman army had marched for hours without water before it attacked.'],
"Battle of Hastings":['14 October 1066','about 9 am','dawn',null,12,'An autumn day. The fighting lasted until dusk.'],
"Battle of Hattin":['4 July 1187','morning','haze','dust',38,'The crusaders had spent a night without water, and Saladin\'s men set the dry grass alight so the smoke blew into them.'],
"Battle of Stirling Bridge":['11 September 1297','late morning','overcast',null,14,'A narrow bridge over the Forth with soft ground beyond it.'],
"Battle of Bannockburn":['23–24 June 1314','dawn on the second day','dawn',null,15,'Midsummer. The English camped overnight on wet ground among streams.'],
"Battle of Crécy":['26 August 1346','late afternoon','dusk','rain',19,'A sudden shower fell just before the battle; the Genoese crossbowmen advanced with the low sun in their eyes.'],
"Battle of Poitiers":['19 September 1356','morning','dawn',null,14,'Early autumn among hedges and vineyards.'],
"Battle of Agincourt":['25 October 1415','morning','overcast',null,9,'It had rained heavily all night. The French men-at-arms struggled through a freshly ploughed, muddy field.'],
"Battle of Towton":['29 March 1461','morning','overcast','snow',1,'Palm Sunday. A snowstorm blew into the Lancastrians\' faces, cutting the range of their arrows and blinding them.'],
"Battle of Bosworth":['22 August 1485','morning','dawn',null,18,'Late summer near a marsh in Leicestershire.'],
"Battle of Lepanto":['7 October 1571','late morning','noon',null,22,'Calm water off western Greece; the galleys fought by oar.'],
"Battle of Naseby":['14 June 1645','morning','noon',null,18,'Early summer on rolling open ground.'],
"Battle of Blenheim":['13 August 1704','early afternoon','noon',null,26,'High summer on the Danube.'],
"Battle of Culloden":['16 April 1746','about 1 pm','overcast','rain',5,'Sleet and rain drove into the Jacobites\' faces on the open moor.'],
"Battle of Plassey":['23 June 1757','morning','overcast','rain',30,'A monsoon downpour at midday soaked the Nawab\'s powder; the British had covered theirs.'],
"Battle of the Plains of Abraham":['13 September 1759','about 10 am','overcast',null,12,'Wolfe\'s army had climbed the cliffs in darkness. Light showers fell in the morning.'],
"Battles of Lexington and Concord":['19 April 1775','about 5 am','dawn',null,8,'A cool spring dawn.'],
"Battle of Bunker Hill":['17 June 1775','afternoon','noon',null,29,'A hot June day. British regulars climbed the hill carrying heavy packs.'],
"Battle of Bunker Hill (Breed's Hill)":['17 June 1775','afternoon','noon',null,29,'A hot June day. British regulars climbed the hill carrying heavy packs.'],
"Battle of Trenton":['26 December 1776','about 8 am','dawn','snow',-1,'Washington\'s men had crossed the icy Delaware overnight in a storm of sleet and snow.'],
"Battle of Saratoga":['19 September and 7 October 1777','afternoon','overcast',null,14,'Autumn among farm clearings and woods.'],
"Siege of Yorktown":['28 September – 19 October 1781','a three-week siege','dusk',null,18,'Autumn on the Virginia coast.'],
"Battle of Austerlitz":['2 December 1805','about 8 am','mist',null,-2,'Dense fog filled the valleys at dawn. When it lifted over the Pratzen Heights the sun broke through: "the sun of Austerlitz".'],
"Battle of Borodino":['7 September 1812','6 am','dawn',null,10,'An early autumn morning west of Moscow.'],
"Battle of Leipzig":['16–19 October 1813','over four days','overcast',null,8,'The largest battle in Europe before the First World War.'],
"Battle of Waterloo":['18 June 1815','about 11:30 am','overcast',null,16,'Torrential rain the night before turned the fields to mud. Napoleon waited for the ground to dry before attacking.'],
"Battle of New Orleans":['8 January 1815','dawn','mist',null,6,'Morning fog lifted as the British advanced on Jackson\'s line.'],
"Battle of the Alamo":['6 March 1836','about 5:30 am','dawn',null,4,'The final assault went in before dawn on a cold morning.'],
"Battle of San Jacinto":['21 April 1836','about 4:30 pm','dusk',null,25,'Houston attacked in the late afternoon, while the Mexican camp rested.'],
"Battle of Balaclava":['25 October 1854','morning','dawn',null,12,'A clear autumn morning above the valley.'],
"Battle of Inkerman":['5 November 1854','dawn','mist','rain',6,'Thick fog and drizzle hid the Russian attack. It became a "soldiers\' battle" of small groups fighting blind.'],
"First Battle of Bull Run":['21 July 1861','morning','noon',null,32,'A hot, dusty summer day. Spectators came out from Washington to watch.'],
"Battle of Shiloh":['6 April 1862','about 6 am','dawn',null,15,'The Confederates surprised Union camps at breakfast. Heavy rain fell that night.'],
"Battle of Antietam":['17 September 1862','about 5:30 am','mist',null,17,'Morning fog lay over the Cornfield as the first attack went in.'],
"Battle of Antietam: the Cornfield":['17 September 1862','about 5:30 am','mist',null,17,'Morning fog lay over the Cornfield as the first attack went in.'],
"Battle of Fredericksburg":['13 December 1862','morning','mist',null,4,'Fog hid the field until late morning, then lifted on Union troops crossing open ground below Marye\'s Heights.'],
"Battle of Chancellorsville":['2 May 1863','about 5:15 pm','dusk',null,20,'Jackson\'s flank march ended in a late-afternoon attack. He was shot by his own men in the dark.'],
"Battle of Gettysburg":['1–3 July 1863','over three days','noon',null,30,'Hot, humid summer weather.'],
"Battle of Gettysburg: Pickett's Charge":['3 July 1863','about 3 pm','noon',null,30,'A hot, humid afternoon, after a two-hour artillery bombardment.'],
"Battle of Königgrätz":['3 July 1866','morning','mist','rain',17,'Rain and mist hid the Austrian guns through the morning.'],
"Battle of Sedan":['1 September 1870','dawn','mist',null,15,'Morning fog along the Meuse.'],
"Battle of Isandlwana":['22 January 1879','about noon','noon',null,30,'A hot summer day. A partial eclipse of the sun darkened the sky during the afternoon.'],
"Battle of Rorke's Drift":['22–23 January 1879','from 4:30 pm into the night','dusk',null,25,'The defence went on through the night by the light of the burning hospital.'],
"Battle of Omdurman":['2 September 1898','dawn','dawn','dust',32,'Desert heat on the Nile.'],
"Battle of San Juan Hill":['1 July 1898','morning','noon',null,33,'Tropical heat. Many men collapsed from heat exhaustion during the advance.'],
"Battle of Spion Kop":['24 January 1900','before dawn','mist',null,20,'The British took the summit in fog. When it lifted, their trench was overlooked by Boer riflemen.'],
"Battle of Tsushima":['27 May 1905','afternoon','mist',null,16,'Mist and a heavy swell in the strait.'],
"Battle of Mons":['23 August 1914','morning','noon',null,22,'A warm summer Sunday along the canal.'],
"First Battle of the Marne":['5–12 September 1914','over a week','noon',null,20,'Late-summer heat after weeks of marching.'],
"Battle of Tannenberg":['26–30 August 1914','over five days','noon',null,24,'Late summer among the lakes and forests of East Prussia.'],
"First Battle of Ypres":['19 October – 22 November 1914','over five weeks','overcast','rain',8,'Autumn rain on the Flanders plain.'],
"Second Battle of Ypres":['22 April 1915','about 5 pm','dusk',null,14,'A light north-east wind carried the first large chlorine gas cloud onto the French and Algerian lines.'],
"Gallipoli":['25 April 1915','about 4:30 am','dawn',null,14,'A calm, dark night. The boats came ashore in the half-light before sunrise.'],
"Landing at Anzac Cove":['25 April 1915','about 4:30 am','dawn',null,14,'A calm, dark night. The boats came ashore in the half-light before sunrise.'],
"Battle of the Somme":['1 July 1916','7:30 am','dawn',null,22,'A fine summer morning. Mist lifted from the valleys as the whistles blew.'],
"Battle of Verdun":['21 February 1916','7:15 am','overcast','snow',-2,'Bitter cold with snow on the ground when the German bombardment began.'],
"Battle of Vimy Ridge":['9 April 1917','5:30 am','dawn','snow',0,'Sleet and snow blew into the German defenders\' faces as the Canadians advanced.'],
"Third Battle of Ypres":['31 July 1917','3:50 am','overcast','rain',12,'Rain began on the first afternoon and hardly stopped through August, turning shelled ground into swamp.'],
"Battle of Passchendaele":['12 October – 10 November 1917','autumn','overcast','rain',8,'Rain and mud. Men and horses drowned in flooded shell holes.'],
"Battle of Cambrai":['20 November 1917','6:20 am','mist',null,4,'A cold, misty morning. With no preliminary bombardment, the tanks came out of the mist by surprise.'],
"Battle of Cambrai (1917)":['20 November 1917','6:20 am','mist',null,4,'A cold, misty morning. With no preliminary bombardment, the tanks came out of the mist by surprise.'],
"Battle of Amiens":['8 August 1918','4:20 am','mist',null,14,'Thick fog covered the advance.'],
"Second Battle of the Marne":['15 July 1918','night and morning','noon',null,22,'High summer.'],
"Battle of Sedan (1940)":['13 May 1940','afternoon','noon',null,22,'Fine spring weather: ideal for the German dive bombers.'],
"Attack on Pearl Harbor":['7 December 1941','7:48 am','dawn',null,24,'A clear Sunday morning with scattered cloud.'],
"Battle of Midway":['4 June 1942','morning','noon',null,22,'Scattered cloud over open ocean.'],
"First Battle of El Alamein":['1–27 July 1942','high summer','haze','dust',35,'Desert heat, flies and dust.'],
"Second Battle of El Alamein":['23 October 1942','9:40 pm','dusk',null,24,'The battle opened at night under a full moon, with a barrage from nearly 900 guns.'],
"Battle of Stalingrad":['August 1942 – February 1943','five months','overcast','snow',-20,'The winter of 1942–43 brought temperatures far below freezing to men fighting in ruins.'],
"Battle of Kursk":['5 July 1943','dawn','haze','dust',28,'Hot summer weather, with thunderstorms that turned roads to mud.'],
"Omaha Beach":['6 June 1944','6:30 am','overcast',null,14,'Low cloud, a strong wind and rough seas. Many landing craft were swamped and men were seasick.'],
"Utah Beach":['6 June 1944','6:30 am','overcast',null,14,'Low cloud, a strong wind and rough seas.'],
"Battle of the Bulge":['16 December 1944','5:30 am','mist','snow',-5,'Fog and low cloud grounded Allied aircraft for the first week. Snow and bitter cold followed.'],
"Iwo Jima":['19 February 1945','9 am','overcast',null,20,'Soft black volcanic ash on the beaches bogged down men and vehicles.'],
"Battle of Iwo Jima: Mount Suribachi":['23 February 1945','morning','overcast',null,20,'The flag went up on the summit on the fifth day.'],
"Okinawa":['1 April 1945','8:30 am','overcast','rain',20,'Heavy rains in May later turned the battlefield to mud.'],
"Battle of Okinawa: Sugar Loaf Hill":['May 1945','over a week','overcast','rain',22,'Heavy rain and deep mud.'],
"Battle of Inchon":['15 September 1950','evening tide','dusk',null,22,'The landings were timed to huge tides that left only a few hours of deep water.'],
"Battle of Chosin Reservoir":['27 November 1950','night','overcast','snow',-30,'Temperatures fell to around −30 °C. Weapons froze, and medics thawed morphine in their mouths.'],
"Battle of the Naktong Bulge":['August 1950','two weeks','haze',null,32,'Summer heat along the river.'],
"Dien Bien Phu":['13 March 1954','about 5 pm','mist','rain',22,'Rain and low cloud often grounded the aircraft the French garrison depended on.'],
"Dien Bien Phu: Béatrice":['13 March 1954','about 5 pm','mist',null,22,'Béatrice was the first strongpoint attacked.'],
"Dien Bien Phu: Éliane":['March – May 1954','weeks of fighting','mist','rain',24,'The monsoon rains began in April and flooded the trenches.'],
"Battle of Ia Drang":['14 November 1965','late morning','haze',null,30,'Dry, hot weather in the Central Highlands.'],
"Battle of Hue":['31 January 1968','before dawn','overcast','rain',14,'Cold drizzle and low cloud of the north-east monsoon limited air support for weeks.'],
"Khe Sanh":['21 January 1968','early morning','mist',null,16,'Fog and low cloud often closed in, hampering resupply flights.'],
"Battle of Khe Sanh: Hill 861":['21 January 1968','early morning','mist',null,16,'Fog and low cloud.'],
"Battle of Goose Green":['28 May 1982','before dawn','dawn',null,3,'A cold South Atlantic autumn.'],
"Battle of Mount Tumbledown":['13–14 June 1982','night','overcast','snow',-3,'A freezing night with snow showers.'],
"Battle of 73 Easting":['26 February 1991','about 4 pm','overcast','dust',12,'Rain and blowing sand cut visibility; thermal sights let US tanks see the Iraqis first.'],
"Second Battle of Fallujah":['7 November 2004','night','overcast',null,18,'The assault began at night.']};
// the major wars at a glance
const WAR={
"Greco-Persian Wars":['499–449 BC','Marathon in 490 BC; Thermopylae and Salamis in 480 BC; Plataea in 479 BC.','The Greek city-states kept their independence from Persia.'],
"Peloponnesian War":['431–404 BC','Fought between Athens and Sparta and their allies; the historian Thucydides served in it.','Sparta won; Athens lost its empire.'],
"Punic Wars":['264–146 BC','Three wars between Rome and Carthage over a century; Hannibal crossed the Alps in the second.','Carthage was destroyed in 146 BC.'],
"Gallic Wars":['58–50 BC','Julius Caesar\'s conquest of Gaul, described in his own Commentaries.','Gaul became a Roman province.'],
"Norman Conquest of England":['1066–1071','Hastings, 14 October 1066; William crowned on Christmas Day 1066.','Norman rule; the Domesday Book surveyed England in 1086.'],
"The Crusades":['1096–1291','The First Crusade took Jerusalem in 1099; Saladin retook it in 1187.','The last crusader stronghold, Acre, fell in 1291.'],
"Hundred Years' War":['1337–1453','In fact 116 years of war and truce between England and France; Crécy, Poitiers, Agincourt, Joan of Arc.','France won; England kept only Calais.'],
"Wars of the Roses":['1455–1487','Civil war between the houses of Lancaster and York.','Henry Tudor won at Bosworth in 1485 and founded the Tudor dynasty.'],
"Thirty Years' War":['1618–1648','Began over religion in the Holy Roman Empire and drew in most of Europe; millions died, many from famine and disease.','The Peace of Westphalia, 1648.'],
"English Civil War":['1642–1651','King against Parliament.','Charles I was executed in 1649; England became a republic until 1660.'],
"Seven Years' War":['1756–1763','Fought in Europe, North America, India and at sea.','Britain gained Canada from France at the Treaty of Paris, 1763.'],
"American Revolutionary War":['1775–1783','The Declaration of Independence, 4 July 1776; Yorktown, 1781.','American independence, recognised at the Treaty of Paris, 1783.'],
"Napoleonic Wars":['1803–1815','France against a series of European coalitions; millions of soldiers and civilians died.','Napoleon defeated at Waterloo in 1815 and exiled to St Helena.'],
"War of 1812":['1812–1815','The United States against Britain; Washington was burned in 1814.','The Treaty of Ghent, December 1814, restored the pre-war borders.'],
"Mexican–American War":['1846–1848','The United States invaded Mexico; Mexico City fell in 1847.','Mexico gave up about half its territory at the Treaty of Guadalupe Hidalgo.'],
"Crimean War":['1853–1856','Britain, France and the Ottoman Empire against Russia; Florence Nightingale\'s nursing at Scutari.','The Treaty of Paris, 1856.'],
"American Civil War":['1861–1865','The deadliest war in American history: an estimated 620,000 to 750,000 soldiers died.','Lee surrendered at Appomattox on 9 April 1865; slavery was abolished.'],
"Franco-Prussian War":['1870–1871','Prussian-led German states against France.','The German Empire was proclaimed at Versailles on 18 January 1871.'],
"Second Boer War":['1899–1902','Britain against the Boer republics; Boer families were held in camps where many thousands died.','The Treaty of Vereeniging, 1902.'],
"Russo-Japanese War":['1904–1905','Fought in Manchuria and at sea; Tsushima destroyed the Russian fleet.','The first defeat of a European great power by an Asian one in modern times.'],
"World War I":['1914–1918','About 9 to 10 million soldiers died; machine guns, artillery and gas made the trenches.','The Armistice took effect at 11 am on 11 November 1918; the Treaty of Versailles followed in 1919.'],
"Spanish Civil War":['1936–1939','Republicans against Franco\'s Nationalists; Guernica was bombed in 1937.','Franco won and ruled Spain until 1975.'],
"Winter War":['1939–1940','The Soviet Union invaded Finland on 30 November 1939.','Finland lost territory but kept its independence (peace on 13 March 1940).'],
"World War II":['1939–1945','The deadliest war in history: some 70 to 85 million people died.','Germany surrendered on 8 May 1945; Japan on 2 September 1945.'],
"Korean War":['1950–1953','North Korea invaded the South on 25 June 1950; China entered in late 1950.','An armistice on 27 July 1953; no peace treaty has ever been signed.'],
"Vietnam War":['1955–1975','About 58,000 Americans and well over a million Vietnamese died.','Saigon fell on 30 April 1975; Vietnam was reunified.'],
"Six-Day War":['5–10 June 1967','Israel against Egypt, Jordan and Syria.','Israel took Sinai, Gaza, the West Bank, East Jerusalem and the Golan Heights.'],
"Yom Kippur War":['6–25 October 1973','Egypt and Syria attacked on the Jewish holy day of Yom Kippur.','A ceasefire; Egypt and Israel made peace in 1979.'],
"Falklands War":['2 April – 14 June 1982','74 days; 255 British and 649 Argentine servicemen were killed.','Argentina surrendered at Stanley.'],
"Gulf War":['1990–1991','Iraq invaded Kuwait on 2 August 1990; the ground war lasted about 100 hours.','Kuwait was liberated in February 1991.'],
"War in Afghanistan":['2001–2021','Began after the attacks of 11 September 2001.','US and NATO forces withdrew in August 2021 and the Taliban returned to power.'],
"Iraq War":['2003–2011','The invasion began on 20 March 2003; an insurgency followed.','US forces withdrew in December 2011.'],
"Russo-Ukrainian War":['2014–','Russia seized Crimea in 2014 and launched a full-scale invasion on 24 February 2022.','Still being fought.']};
const of=w=>w&&(B[w.bn]||null);
function apply(w){const c=of(w);if(!c)return w;return Object.assign(w,{tod:c[2],wx:c[3],chron:c})}
// a temperature for battles without a record: rough, from the ground and the light, and labelled as typical
function typical(w){const t=w.t,wx=w.wx;if(wx==='snow'||t==='snow')return-6;if(t==='desert'||t==='sand')return w.tod==='dawn'?18:35;if(t==='jungle')return 29;if(wx==='rain'||t==='mud')return 9;if(t==='mountain')return 8;return w.tod==='noon'||w.tod==='haze'?22:14}
function wxWord(w){const tod=w.tod,wx=w.wx;return(wx==='rain'?'rain':wx==='snow'?'snow':wx==='dust'?'blowing dust':tod==='mist'?'fog':tod==='overcast'?'overcast':tod==='haze'?'hot and hazy':'clear')}
const START={dawn:6,mist:7,noon:12,overcast:11,haze:13,dusk:18.5};
function startHour(c,w){if(c){const m=/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(c[1]);if(m){let h=+m[1]%12+(m[3].toLowerCase()==='pm'?12:0);return h+(m[2]?+m[2]/60:0)}}return START[w.tod]||9}
function briefHTML(w){const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const c=of(w),base=w.base||w,f=WAR[base.n]||WAR[w.n];
  let h='<dl class="kit">';if(c){h+=`<dt>Date</dt><dd>${esc(c[0])}</dd><dt>Began</dt><dd>${esc(c[1])}</dd><dt>Weather</dt><dd>${esc(wxWord(w))}, about ${c[4]} °C. ${esc(c[5])}</dd>`}
  else h+=`<dt>Year</dt><dd>${esc(w.by!=null?(w.by<0?-w.by+' BC':w.by):'')}</dd><dt>Weather</dt><dd>${esc(wxWord(w))}, around ${typical(w)} °C (typical for the ground; the record gives no exact date or weather for this one)</dd>`;
  if(f)h+=`<dt>The war</dt><dd>${esc(f[0])}. ${esc(f[1])} ${esc(f[2])}</dd>`;return h+'</dl>'}
/* ---------------- on screen: date, clock and weather ---------------- */
let el=null,t0=0,lastB=null;
function hud(){if(!el){el=document.createElement('div');el.id='chron';el.style.cssText='position:absolute;left:50%;transform:translateX(-50%);top:52px;font:600 12px/1.3 system-ui,sans-serif;color:#efe6cf;text-shadow:0 1px 2px #000;text-align:center;pointer-events:none;opacity:.85;white-space:nowrap';(document.getElementById('hud')||document.body).appendChild(el)}return el}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{const b=G.battle,w=G.war;
    if(!b||b.camp||!w||G.menuView){if(el)el.style.display='none';return r}
    if(b!==lastB){lastB=b;t0=0;const c=of(w);w.tempC=c?c[4]:typical(w);w.chronStart=startHour(c,w)}
    t0+=dt;const e=hud();e.style.display='block';const c=of(w);
    // a battle-minute for each real second: an hour passes in an hour of play
    const h=(w.chronStart+t0/60)%24,hh=Math.floor(h),mm=Math.floor((h-hh)*60);const clock=(c&&/\d/.test(c[1])?'':'about ')+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
    const date=c?c[0]:(w.by!=null?(w.by<0?-w.by+' BC':String(w.by)):'');
    e.textContent=`${date} · ${clock} · ${wxWord(w)}, ${w.tempC} °C`;
  }catch(e){console.error(e)}return r};
window.NMLCHRON={hudEl:()=>el,apply,briefHTML,of,WAR,B,typical,wxWord};
})();
