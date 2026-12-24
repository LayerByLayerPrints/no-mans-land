/* No Man's Land — more field notes for the corner. In the lulls of a battle, notes on how soldiers of that age really lived and
   fought, taken in turn across battles so each battle shows ones you have not seen; notes on the ground, the light and the weather
   you are fighting in; and more moments explained the first time they happen to you. All go in your journal. */
(function(){
const G=NMLG,P=G.P;
const LN=()=>window.NMLLEARN;
const era=()=>G.war?G.war.era:4;
const AGE={
0:[['The legionary\'s pay','A Roman legionary was paid in coin, but food, clothing and his weapons were deducted from it. Many saved for the land promised on discharge after 25 years.'],
 ['Marching camps','Every night on campaign a Roman army dug a ditch and rampart around its camp, laid out to the same plan everywhere, so each man knew his place in the dark.'],
 ['The pilum','The Roman javelin had a long soft iron shank. It bent on impact, so an enemy could not throw it back and a shield it pierced became useless.'],
 ['Bronze and iron','Bronze Age armies fought with copper and tin alloys. Iron was harder to work but far more plentiful, and it armed much larger armies.'],
 ['Slings','A lead or stone sling bullet could kill at over 100 metres. Roman army doctors had special tongs to pull sling bullets out of wounds.'],
 ['Chariots','Chariots ruled Bronze Age battlefields for centuries. Egyptians and Hittites fought perhaps the largest chariot battle of all at Kadesh in about 1274 BC.'],
 ['Most of a war is walking','Ancient armies marched about 20 to 30 km a day. Feeding men and animals on the way decided campaigns more often than battles did.'],
 ['Signals','Armies gave orders with horns, trumpets and standards. Standards also marked where a unit was meant to be, and losing one was a disgrace.']],
1:[['Who fought','Most medieval soldiers were not knights. They were spearmen, archers and crossbowmen, many of them paid professionals rather than feudal levies.'],
 ['Mail','A mail shirt held about 30,000 riveted rings and took weeks to make. It stopped cuts well but not crushing blows, so men wore a padded coat underneath.'],
 ['Ransom','Knights were often captured rather than killed, because a captive could be ransomed. Common soldiers had no such value and were rarely spared.'],
 ['Sieges','Far more medieval warfare was sieges than battles. Most castles fell to hunger, disease, or treachery rather than assault.'],
 ['The stirrup','Stirrups reached Europe from Asia around the 700s. They helped a rider stay on his horse while fighting, though historians argue about how much they changed war.'],
 ['Disease on campaign','Dysentery killed more medieval soldiers than any weapon. Henry V lost a large part of his army to it before Agincourt.'],
 ['Pay and plunder','Soldiers were paid irregularly and made up the difference by plunder. Armies that went unpaid for long often mutinied or deserted.'],
 ['Heraldry','Coats of arms grew up partly so men could be recognised in full armour. Heralds later recorded them, and counted the dead after a battle.']],
2:[['Pike and shot','For more than a century infantry mixed pikemen and musketeers. The pikes kept off cavalry while the slow-loading musketeers fired.'],
 ['Smoke','Black powder made thick white smoke. After a few volleys soldiers could often see only a few metres, and officers judged the battle by sound.'],
 ['Drill','Soldiers drilled for hours a day so loading and firing became automatic. Under fire, men did what their hands had learned, not what they thought.'],
 ['The colours','Regimental flags marked the rally point in the smoke. Carrying them was an honour, and the colour party drew fire.'],
 ['Cavalry and the square','Infantry facing cavalry formed a hollow square with bayonets outward. Horses would not charge into a steady hedge of steel.'],
 ['Camp followers','Armies travelled with wives, children, sutlers and servants, sometimes as many as there were soldiers. They cooked, nursed, laundered and sold.'],
 ['Recruitment','Many soldiers enlisted for a bounty, for bread, or to escape debt or the law. Some were pressed into service against their will.'],
 ['Surgeons','Wound surgery meant probing for the ball and, for shattered limbs, amputation. A fast surgeon could take off a leg in under a minute, without anaesthetic.']],
3:[['The Minié ball','A hollow-based conical bullet expanded into the rifling when fired. It made rifles as quick to load as muskets and accurate to several hundred metres.'],
 ['Railways and telegraph','Trains moved armies and supplies at unheard-of speed, and the telegraph let generals command fronts hundreds of kilometres long.'],
 ['Photography','The Crimean and American Civil Wars were among the first to be photographed. Long exposures meant pictures of camps and the dead, not of fighting.'],
 ['Nursing','Florence Nightingale\'s work in the Crimea, and nurses in the American Civil War, began modern military nursing. Hygiene saved more lives than surgery.'],
 ['Breech-loaders','The Prussian needle gun let soldiers reload lying down. In 1866 it gave Prussia a decisive edge over Austria\'s muzzle-loaders.'],
 ['Entrenching','As rifles grew deadlier, soldiers learned to dig in whenever they stopped. By 1864 armies in Virginia fought from trench lines.'],
 ['Smokeless powder','In the late 1880s smokeless powder arrived. Riflemen no longer gave themselves away with a cloud of smoke, and the air of battle cleared.'],
 ['Letters home','Literate armies wrote millions of letters. They are why we know how ordinary soldiers of this age felt about their war.']],
4:[['Life in the trenches','Men rotated through the front line for a few days at a time, then support and reserve lines, then rest. Most of their time was spent digging, carrying and waiting.'],
 ['Trench foot','Standing for days in cold water rotted feet. Dry socks, whale oil rubbed on the feet, and inspections by officers cut the cases.'],
 ['Gas','Gas caused fewer deaths than shellfire, but it terrified men. By 1918 gas masks were part of every soldier\'s kit and alarms hung in every trench.'],
 ['Stand-to','At dawn and dusk both sides manned the fire step, because those were the likeliest times for an attack.'],
 ['Runners','Telephone wires were cut by shellfire constantly, so messages often went by runner, by pigeon or by dog.'],
 ['The creeping barrage','Artillery fire moved forward in timed lifts, with infantry following close behind. Keeping to the timetable was everything.'],
 ['Steel helmets','Steel helmets were brought in from 1915 and cut head wounds from shell fragments sharply.'],
 ['Rats and lice','Trenches swarmed with rats, and almost every soldier had lice. Lice spread trench fever, which put tens of thousands of men out of action.']],
5:[['The scale of it','The Second World War mobilised about 70 million people in uniform. Far more soldiers worked in supply and support than fought at the front.'],
 ['The jerrycan','The German-designed jerrycan carried 20 litres of fuel without leaking. The Allies copied it, and it is still made today.'],
 ['Penicillin','Penicillin was mass-produced from 1943. It saved huge numbers of wounded from infection, which had killed so many in earlier wars.'],
 ['Radio','Portable radios let small units call for artillery and air support directly, changing how infantry fought.'],
 ['Dog tags','Identity discs let the dead and wounded be named. Many soldiers wore two: one stayed with the body, one went to record the death.'],
 ['Combat fatigue','Armies learned that most men broke down after long enough in combat. Treating them close to the front, with rest and food, returned many to duty.'],
 ['Camouflage','Uniforms, helmets and vehicles were painted and netted to blend in. Being seen from the air could bring down artillery within minutes.'],
 ['Mail','Letters were often censored, and some were photographed onto microfilm to save shipping space, then printed out again at home.']],
6:[['Body armour','Ceramic plates stop rifle rounds that would have killed a soldier in any earlier war. The weight they add is the price.'],
 ['The golden hour','Getting a casualty to surgery within about an hour sharply raises survival. Helicopter evacuation was built around it.'],
 ['Tourniquets','Modern soldiers carry a tourniquet they can put on with one hand. Their return to use saved many lives in Iraq and Afghanistan.'],
 ['Night vision','Image intensifiers and thermal sights let soldiers fight at night as well as by day, and see heat through smoke and thin foliage.'],
 ['GPS','Satellite positioning tells every soldier and vehicle exactly where it is. Jamming it has become a weapon in its own right.'],
 ['IEDs','Roadside bombs caused a large share of coalition casualties in Iraq and Afghanistan, and drove the shift to mine-resistant vehicles.'],
 ['Drones','Cheap drones now watch most front lines constantly. Movement in the open is spotted within minutes, so soldiers dig in and move at night.'],
 ['Rules of engagement','Modern soldiers act under written rules on when they may open fire, shaped by the laws of war and the mission.']]};
const GROUND={
mud:['Mud','In wet ground a man sinks to the ankles or deeper; guns, wagons and later tanks bogged down. At Passchendaele men and horses drowned in shell holes.'],
snow:['Fighting in snow','Cold kills by itself. Soldiers needed layers, dry socks and hot food; frostbite and exposure took as many men as the enemy in some winter campaigns.'],
desert:['Desert war','The desert has little cover and no water. Armies there were tied to their supply lines, and the side that ran out of fuel and water lost.'],
sand:['Sand','Sand gets into everything: food, eyes and weapons. Soldiers cleaned their weapons several times a day and covered the muzzles.'],
jungle:['Jungle','In jungle, fights happen at a few metres. Heat, rain, insects and disease such as malaria often caused more casualties than combat.'],
forest:['Fighting in woods','Woods break up formations and hide movement. Shells bursting in the treetops send down splinters, so men under trees dug covered holes.'],
mountain:['Mountains','Mountain troops carry everything up by mule or on their backs. Whoever holds the high ground sees everything below.'],
moor:['Open moorland','Moorland gives long views and little cover except folds in the ground and stone walls. Rain and mist come in fast.'],
steppe:['The steppe','Open grassland favours whoever moves fastest: for centuries, horsemen; later, tanks and motor columns.'],
veld:['The veld','On the open veld, riflemen with smokeless powder could hit men they could barely see, from hundreds of metres away.']};
const LIGHT={dawn:['Attacking at dawn','Dawn attacks came while defenders were tired and the light was poor. That is why armies "stood to" at first light.'],
 dusk:['Dusk','Failing light makes judging distance hard. Many attacks were timed so the attackers arrived as darkness fell and could dig in unseen.'],
 mist:['Mist','Mist hides an attack but makes it easy to get lost. Units lost touch with each other and sometimes fired on their own men.'],
 night:['Night','Soldiers move and work at night when they can: carrying parties, wiring, patrols and reliefs. A flare lights everything, so men freeze when it goes up.']};
const WX={rain:['Rain','Rain soaked powder in the musket age, filled trenches, and grounded aircraft. Wet wool uniforms doubled in weight.'],snow:['Snowfall','Falling snow muffles sound and hides movement, and footprints give away where men have been.'],dust:['Dust','Dust storms halt movement, choke engines and wear out weapons. They also hide an attack.']};
/* ---------------- more first-time moments ---------------- */
const MOM={
wire:['Barbed wire','Wire belts were built to slow attackers in front of the guns. Wiring parties went out at night to build and repair them; attackers carried cutters.'],
low:['Running low','Soldiers counted every round. Ammunition carried forward under fire was one of the most dangerous jobs on a battlefield.'],
hurt:['Wounded','Many wounded men kept fighting at first, without feeling much pain. Shock and blood loss come later, which is why a dressing must go on at once.'],
tired:['Exhausted','Fear and exertion burn energy fast. Men in battle often reported being more tired than after any day of work.'],
scope:['The sniper','Snipers fired from hides, often working in pairs, one with a spotting scope. Patience mattered more than the shot itself.'],
long:['A long shot','At long range a bullet drops and drifts. Riflemen adjusted their sights for distance and aimed off for the wind.'],
reload_ads:['Reloading','Soldiers try to reload behind cover, and call out when they do, so others cover for them.']};
/* ---------------- rotation, so each battle brings new notes ---------------- */
let R={};try{R=JSON.parse(localStorage.getItem('nml-n2')||'{}')||{}}catch(e){}
const save=()=>{try{localStorage.setItem('nml-n2',JSON.stringify(R))}catch(e){}};
function nextAge(){const e=era(),L=AGE[e]||AGE[4];const i=(R['a'+e]||0)%L.length;R['a'+e]=i+1;save();return['n2:a'+e+':'+i,L[i]]}
let B=null,t=0,gap=40,done={};
const q=(id,x)=>{if(done[id])return;done[id]=1;const L=LN();L&&L.note&&L.note(id,x[0],x[1])};
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{
    const b=G.battle;if(!b||b.camp||!G.war){return r}
    if(b!==B){B=b;t=0;gap=35+Math.random()*15;done={};const w=G.war,g=GROUND[w.t];if(g)setTimeout(()=>q('n2:g:'+w.t,g),20000);const l=LIGHT[w.tod];if(l)setTimeout(()=>q('n2:l:'+w.tod,l),45000);const x=WX[w.wx];if(x)setTimeout(()=>q('n2:w:'+w.wx,x),70000)}
    if(!P.alive)return r;t+=dt;
    // a note on the age every minute or so of fighting
    gap-=dt;if(gap<=0){gap=70+Math.random()*30;const[id,x]=nextAge();q(id,x)}
    // moments
    if(G.wire&&G.wire.some(w=>P.x>w.x0&&P.x<w.x1&&P.z>w.z0&&P.z<w.z1))q('n2:wire',MOM.wire);
    const W=G.weap&&G.weap();if(W&&W.mag>1&&(P.res||0)===0&&P.mag<=Math.max(1,W.mag/4))q('n2:low',MOM.low);
    if(P.hp<45)q('n2:hurt',MOM.hurt);if(P.stam<8)q('n2:tired',MOM.tired);
    if(W&&W.fov<30&&P.ads>.9)q('n2:scope',MOM.scope);if(G.stats&&G.stats.long>220)q('n2:long',MOM.long);
    if(P.state==='reload'&&(P.supp||0)>.3)q('n2:rel',MOM.reload_ads);
  }catch(e){console.error(e)}return r};
G.notes2={age:AGE,ground:GROUND,next:nextAge};
})();
