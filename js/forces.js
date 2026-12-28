/* No Man's Land — divisions and roles, naval and air platforms, extra transport intros */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,V3=THREE.Vector3,PI=Math.PI,P=G.P,X=G.VX;
const {grp,M,box,cyl,cylX,cylZ,sprof,plan,crew}=X;
const rand=G.rand,clamp=G.clamp,lerp=G.lerp,ad=(a,b)=>G.angDiff(a,b);
const {WEAPONS,ERAS}=NMLDATA;
const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

/* ================= who fought where ================= */
const has=(w,l)=>l.some(n=>w.n.startsWith(n));
const NAV=['Late Bronze','Mongol invasions of Japan','Anglo-Dutch','War of the Pacific','First Sino-Japanese','Philippine','Boxer','Italo-Turkish','Suez','Indo-Pakistani War of 1971','Iraq War','Greco-Persian','Peloponnesian','Punic','Caesar','Roman conquest','Wars of the Diadochi','Viking','Norman','The Crusades','Byzantine–Ottoman','Hundred','Arab–Byzantine',
  'Eighty','Imjin','Great Northern','War of the Spanish','War of the Austrian','Seven Years','American Revolutionary','French Revolutionary','Napoleonic','War of 1812','Greek War','First Opium',
  'Mexican–American','Latin American','Crimean','American Civil','Paraguayan','Russo-Turkish','Spanish–American','Russo-Japanese','World War','Spanish Civil','Second Sino','Korean','First Indochina',
  'Vietnam','Falklands','Gulf','Iran–Iraq'];
const CHAR=['Egyptian','Neo-Assyrian','Qin','Chu','Expulsion','Shang','Late Bronze','Akkadian','Wars of Lagash'],GREEK=['Greco','Peloponnesian','Wars of Alexander','Wars of the Diadochi'];
const PARA=['World War II','Korean','First Indochina'];
const TR={march:'Marching in column',chariot:'Chariot',horse:'On horseback',wagon:'Ox cart or supply wagon',train:'Troop train',truck:'Truck convoy',heli:'Helicopter',
  galley:'Galley run up onto the beach',longship:'Longship run up onto the beach',boat:'Ship\'s boats rowed to the beach',lcvp:'Landing craft to the beach',para:'Transport aircraft and parachute',
  drive:'Driving your own vehicle up',ship:'Aboard ship, offshore',air:'Aboard an aircraft over the field',gunboat:'You steer your own boat to the island',flight:'You fly your own aircraft'};

G.divisionsFor=function(w){const e=w.era,t=w.tac,L=[],nav=has(w,NAV),add=o=>{o.tr=o.tr||TR[o.intro];L.push(o)};
  if(e===0){
    const inf=t==='legion'?['Legionary','Heavy infantry of the cohort: mail, a big curved shield and a short sword for the press of the line.']:t==='shieldwall'?['Warband warrior','A tribal warrior fighting shoulder to shoulder behind a wall of shields.']
      :t==='horde'?['Foot levy','Infantry raised to hold ground against the horse archers.']:has(w,GREEK)?['Hoplite','A bronze-armoured spearman of the phalanx, locked shield to shield.']:['Spearman','Close-order spear infantry in the main battle line.'];
    add({id:'inf',b:'Infantry',n:inf[0],d:inf[1]+' Heavier armour: you take less damage.',intro:'march',start:'front',armor:.7});
    add({id:'arch',b:'Archers',n:t==='legion'?'Auxiliary archer':'Archer',d:'Light troops who shoot over the heads of the line from behind it. More arrows and a stronger bow, but little armour.',intro:'march',start:'rear',w:'warbow',armor:1.15});
    if(has(w,CHAR))add({id:'char',b:'Chariotry',n:'Chariot archer',d:'An archer carried to the fight on a two-horse chariot.',intro:'chariot',start:'line'});
    const cav=has(w,['Wars of Alexander','Wars of the Diadochi'])?'Companion cavalry':w.n.startsWith('Punic')?'Numidian cavalry':t==='horde'?'Hunnic horse archer':w.n.startsWith('Roman–Sasanian')?'Cataphract':t==='legion'?'Equites':'Horseman';
    add({id:'cav',b:'Cavalry',n:cav,d:'You start mounted. Ride down archers and stragglers, and use your bow from the saddle.',intro:'horse',start:'horse',w:t==='horde'?'hbow':undefined,mel:t!=='horde'});
    add({id:'art',b:'Artillery',n:'Scorpion crew',d:'You crew a torsion bolt-thrower behind the line. Its bolts go through a shield and the man behind it.',intro:'wagon',start:'gun',gun:'scorpion'});
    if(nav){add({id:'navy',b:'Navy',n:has(w,GREEK)?'Trireme crew':'War galley crew',d:'At anchor off the beach, firing a bolt-thrower from the deck into the enemy flank.',intro:'ship',start:'ship',sea:1,far:1,plat:'galley',gun:'scorpion'});
      add({id:'mar',b:'Marines',n:has(w,GREEK)?'Epibatai (ship\'s marines)':'Ship\'s marines',d:'Soldiers carried by galley, run up onto the beach and sent straight into the fight.',intro:'galley',start:'beach',sea:1})}
  }
  else if(e===1){
    const inf=t==='knights'?['Man-at-arms','A dismounted knight or professional soldier in plate and mail.',.55]:t==='shieldwall'?[w.n.startsWith('Norman')?'Housecarl':'Shield-wall warrior','A warrior in the shield wall, with a mail shirt if he is lucky.',.7]
      :t==='phalanx'?['Schiltron spearman','A spearman in the tight schiltron ring.',.7]:['Foot soldier','Infantry in the main line.',.75];
    add({id:'inf',b:'Infantry',n:inf[0],d:inf[1]+' You take less damage.',intro:'march',start:'front',armor:inf[2]});
    const lb=has(w,['Hundred','Wars of the Roses','Wars of Scottish']);
    if(t!=='horde')add({id:'arch',b:'Archers',n:lb?'Longbowman':w.n.startsWith('Sengoku')?'Ashigaru archer':'Crossbowman',d:lb?'The longbow outranges almost everything on the field. Shoot volleys from behind the stakes.':'Shoots from behind the line. Little armour.',intro:'march',start:'rear',w:lb?'longbow':w.n.startsWith('Sengoku')?'warbow':undefined,armor:1.15});
    if(!w.n.startsWith('Viking'))add({id:'cav',b:'Cavalry',n:t==='horde'?'Horse archer':w.n.startsWith('Sengoku')?'Mounted samurai':t==='knights'||w.n.startsWith('Norman')?'Knight':'Horseman',
      d:t==='horde'?'Shoot from the saddle and never stand still.':'You start mounted. Charge into the enemy line and trample anything in your way.',intro:'horse',start:'horse',w:t==='horde'?'hbow':undefined,m:t==='knights'?'lance':undefined,armor:t==='knights'?.6:.85,mel:t!=='horde'});
    add({id:'art',b:'Siege engines',n:'Springald crew',d:'You crew a giant crossbow that throws bolts as long as a man is tall.',intro:'wagon',start:'gun',gun:'springald'});
    if(nav){const vik=has(w,['Viking','Norman']);
      if(!vik)add({id:'navy',b:'Navy',n:w.n.startsWith('Hundred')?'Cog crew':'War galley crew',d:'Aboard a ship close inshore, shooting a springald into the enemy flank.',intro:'ship',start:'ship',sea:1,far:1,plat:w.n.startsWith('Hundred')?'cog':'galley',gun:'springald'});
      add({id:'mar',b:vik?'Raiders':'Landing party',n:vik?'Longship crew':'Seaborne landing',d:vik?'Run the longships onto the beach and go over the side with the rest of the crew.':'Carried along the coast and landed on the beach behind the line.',intro:vik?'longship':'galley',start:'beach',sea:1})}
  }
  else if(e===2){
    add({id:'inf',b:'Infantry',n:w.n.startsWith('Imjin')?'Arquebusier':w.s<1660?'Musketeer':'Line infantryman',d:'Stand in line, fire on command, reload under fire, and close with the bayonet.',intro:'march',start:'line'});
    if(w.s>=1740)add({id:'lt',b:'Light infantry',n:w.n.startsWith('American Rev')?'Rifleman':'Light infantry rifleman',d:'Skirmish ahead of the line with a rifled flintlock. Far more accurate, far slower to load.',intro:'wagon',start:'front',w:'rifle2'});
    add({id:'cav',b:'Cavalry',n:w.s<1680?'Cuirassier':w.s>=1790?'Hussar':'Dragoon',d:'You start mounted with a short carbine and a sabre. Charge broken infantry, never a formed square.',intro:'horse',start:'horse',w:'carbine2',m:'sabre',armor:.9});
    add({id:'art',b:'Artillery',n:'Gun crew',d:'You lay and fire a smoothbore field gun. Round shot bounces through ranks of men.',intro:'wagon',start:'gun',gun:'cannon'});
    if(nav){add({id:'navy',b:'Navy',n:w.n.startsWith('Imjin')?'Panokseon gun crew':w.s<1650?'Galleon gun crew':'Ship-of-the-line gun crew',d:'Anchored offshore, firing a broadside cannon at the enemy ashore. Slow, heavy and very long-ranged.',intro:'ship',start:'ship',sea:1,far:1,plat:'shipline',gun:'broadside'});
      add({id:'mar',b:'Marines',n:'Marine',d:'Rowed ashore in the ship\'s boats and landed on the beach.',intro:'boat',start:'beach',sea:1})}
  }
  else if(e===3){
    add({id:'inf',b:'Infantry',n:'Infantryman',d:'Rifled weapons, open order, and finding cover wherever there is any.',intro:'train',start:'line'});
    add({id:'sharp',b:'Sharpshooters',n:'Sharpshooter',d:'A marksman with a long-range rifle and telescopic sight, sent ahead of the line.',intro:'wagon',start:'front',w:'sharp3'});
    add({id:'cav',b:'Cavalry',n:'Cavalry trooper',d:'You start mounted with a breech-loading carbine and a sabre.',intro:'horse',start:'horse',w:'carbine3',m:'sabre'});
    add({id:'art',b:'Artillery',n:'Field artillery crew',d:'You crew a rifled field gun firing explosive shell.',intro:'wagon',start:'gun',gun:'fieldgun'});
    if(w.s>=1861)add({id:'mg',b:'Gatling battery',n:'Gatling gun crew',d:'You turn the crank of an early hand-cranked machine gun.',intro:'wagon',start:'gun',gun:'gatling'});
    if(nav){add({id:'navy',b:'Navy',n:w.s>=1861?'Ironclad gun crew':'Steam frigate gun crew',d:'Offshore aboard an armoured steam warship, firing explosive shell at the enemy line.',intro:'ship',start:'ship',sea:1,far:1,plat:'ironclad',gun:'deckgun'});
      add({id:'mar',b:'Marines',n:'Marine',d:'Landed from the fleet in the ship\'s boats.',intro:'boat',start:'beach',sea:1})}
  }
  else if(e===4){
    add({id:'inf',b:'Army',n:'Infantry',d:'A rifleman of the line, carried up to the front by lorry.',intro:'truck',start:'line'});
    add({id:'mg',b:'Army',n:'Machine-gun company',d:'You man a water-cooled heavy machine gun. It decides the battle if it keeps firing.',intro:'truck',start:'gun',gun:'hmg'});
    add({id:'art',b:'Army',n:'Field artillery',d:'You crew a quick-firing field gun.',intro:'truck',start:'gun',gun:'fieldgun'});
    add({id:'snp',b:'Army',n:'Sniper',d:'A marksman with a scoped rifle, picking off officers and machine gunners.',intro:'truck',start:'front',w:'sniper4'});
    if(has(w,['World War I','Russian Civil','Polish–Soviet','Spanish Civil','Winter War','Rif War','Second Italo'])&&!w.n.startsWith('World War II'))add({id:'tank',b:'Army',n:w.s<1925?'Tank Corps':'Tank crew',d:w.s<1925?'You command an early rhomboid landship. Slow, deafening, and very hard to stop with bullets.':'You command a light tank with a turret gun.',intro:'drive',start:'tank',veh:w.s<1925?'ww1':'light'});
    if(t!=='trench'&&!w.n.startsWith('Spanish Civil'))add({id:'cav',b:'Army',n:w.n.startsWith('Second Boer')?'Mounted infantry':'Cavalry',d:'You start mounted. Ride hard, dismount and fight with the rifle.',intro:'horse',start:'horse',m:'sabre'});
    if(nav){add({id:'navy',b:'Navy',n:'Cruiser gun crew',d:'Offshore aboard a steel cruiser, firing a deck gun in support of the troops ashore.',intro:'ship',start:'ship',sea:1,far:1,plat:'cruiser',gun:'deckgun'});
      add({id:'mar',b:'Marines',n:'Marines',d:'Landed from the fleet in towed ship\'s boats, straight onto a defended beach.',intro:'boat',start:'beach',sea:1})}
    if(w.e>=1911)add({id:'air',b:w.s<1918?'Air Service':'Air Force',n:'Observer gunner',d:'In the rear cockpit of a biplane circling the battle, firing a drum-fed machine gun at the enemy below.',intro:'air',start:'air',far:1,plat:'biplane',gun:'lewis'});
  }
  else if(e===5){
    add({id:'inf',b:'Army',n:'Infantry',d:'A rifleman in a rifle squad, trucked up to the line.',intro:'truck',start:'line'});
    if(t!=='guerrilla')add({id:'arm',b:'Army',n:'Armoured',d:'You command a medium tank. Main gun with the mouse, coaxial machine gun with Space.',intro:'drive',start:'tank',veh:'ww2'});
    if(t!=='guerrilla')add({id:'mech',b:'Army',n:'Armoured infantry',d:'Carried up in a halftrack. It stays nearby with a heavy machine gun you can use.',intro:'drive',start:'line',veh:'halftrack'});
    if(w.s>=1936||has(w,PARA))add({id:'para',b:'Army',n:'Airborne',d:'Dropped by parachute from a transport aircraft. Lighter weapon, more rounds.',intro:'para',start:'line',w:'carbine5'});
    add({id:'snp',b:'Army',n:'Scout sniper',d:'A scoped rifle and a position ahead of the line.',intro:'truck',start:'front',w:'sniper5'});
    if(nav){add({id:'mar',b:'Marines',n:'Marine rifleman',d:'An amphibious assault: landing craft, a lowered ramp, and a defended beach.',intro:'lcvp',start:'beach',sea:1});
      add({id:'navy',b:'Navy',n:'Destroyer gun crew',d:'Close inshore aboard a destroyer, firing the deck gun in support of the troops ashore.',intro:'ship',start:'ship',sea:1,far:1,plat:'destroyer',gun:'deckgun'})}
    add({id:'air',b:'Air Force',n:'Waist gunner',d:'At the waist gun of a twin-engine bomber circling low over the battle.',intro:'air',start:'air',far:1,plat:'bomber',gun:'waist'});
  }
  else{
    add({id:'inf',b:'Army',n:'Infantry',d:'A rifleman in a rifle squad, trucked up to the line.',intro:'truck',start:'line'});
    if(!has(w,['Falklands','Iran','Suez','Six-Day','Indo-Pakistani']))add({id:'aa',b:'Army',n:'Air assault',d:'Inserted by helicopter straight onto a hot landing zone.',intro:'heli',start:'line',w:'carbine6'});
    add({id:'para',b:'Army',n:'Paratrooper',d:'Jump from a transport aircraft over the island and steer your parachute down to the fighting.',intro:'para',start:'line',w:'carbine6'});
    add({id:'mech',b:'Army',n:'Mechanized infantry',d:'Carried up in an armoured personnel carrier. It stays nearby with a turret machine gun you can use.',intro:'drive',start:'line',veh:'apc'});
    if(t!=='guerrilla')add({id:'arm',b:'Army',n:'Armor',d:'You command a main battle tank.',intro:'drive',start:'tank',veh:'modern'});
    add({id:'snp',b:'Army',n:'Designated marksman',d:'A semi-automatic marksman rifle and a position ahead of the line.',intro:'truck',start:'front',w:'dmr'});
    if(nav){add({id:'mar',b:'Marines',n:'Marine rifleman',d:'An amphibious assault in a landing craft, onto the beach.',intro:'lcvp',start:'beach',sea:1,w:'carbine6'});
      add({id:'navy',b:'Navy',n:'Destroyer gun crew',d:'Offshore aboard a destroyer, firing the deck gun at enemy positions.',intro:'ship',start:'ship',sea:1,far:1,plat:'destroyer',gun:'deckgun'})}
    add({id:'air',b:'Air Force',n:'Door gunner',d:'At the door gun of a helicopter circling the battlefield.',intro:'air',start:'air',far:1,plat:'gunship',gun:'doorgun'});
  }
  {const air6=L.find(o=>o.id==='air'&&e===6);for(let i=L.length-1;i>=0;i--)if(L[i].id==='navy'||L[i].id==='air')L.splice(i,1);
    if(air6)L.push(Object.assign(air6,{id:'door',b:'Army',n:'Helicopter door gunner'}));
    if(!L.some(o=>o.id==='mar'))add({id:'mar',b:e>=4?'Marines':'Landing party',n:e>=4?'Marine rifleman':'Seaborne landing',d:'Carried round the island and landed on the beach behind the line.',intro:e<=1?'galley':e<=4?'boat':'lcvp',start:'beach',sea:1});
    add({id:'navy',b:'Navy',n:BOATN[e],d:BOATD[e],intro:'gunboat',start:'boat',far:1,kit:'Bow gun and crew'});
    {const SH=[['galley','scorpion','Trireme deck crew','A trireme at anchor off the beach. Work the bolt-thrower on her deck into the enemy flank.'],
      ['galley','springald','War galley crew','A galley lying close inshore. The springald on her forecastle shoots into the enemy ranks.'],
      ['shipline','broadside','Ship-of-the-line gunner','Anchored offshore in a two-decker. Lay a broadside gun on the enemy ashore.'],
      ['ironclad','deckgun','Ironclad gunner','An armoured steamer close inshore, firing explosive shell at the enemy line.'],
      ['cruiser','deckgun','Cruiser gun crew','A steel cruiser offshore, firing her deck gun in support of the troops.'],
      ['destroyer','deckgun','Destroyer gun crew','A destroyer close inshore, giving the troops direct fire support.'],
      ['destroyer','deckgun','Destroyer gun crew','A destroyer offshore, firing her deck gun on call from the troops ashore.']][e];
     add({id:'ship',b:'Navy',n:SH[2],d:SH[3],intro:'ship',start:'ship',sea:1,far:1,plat:SH[0],gun:SH[1],kit:'Ship\'s gun'});
     if(e>=4)add({id:'bb',b:'Navy',n:e===4?'Dreadnought main battery':e===5?'Battleship main battery':'Naval gunfire support',d:'Far out to sea with a heavy naval gun. Its shells flatten buildings and leave huge craters. Slow to reload, but devastating when they land.',intro:'ship',start:'ship',sea:1,far:1,plat:'battleship',gun:'navalgun',kit:'Heavy naval gun'});
     if(e>=4)add({id:'cox',b:'Navy',n:e>=5?'Landing craft coxswain':'Motor launch coxswain',d:'Steer a boat packed with troops through the surf, run her up on the beach, drop the ramp and go ashore with them under fire.',intro:'gunboat',start:'boat',cox:1,far:1,tr:'You steer the landing craft to the beach',kit:'Landing craft and a boatload of troops'})}
    if(e>=5||(e===4&&w.e>=1911))add({id:'air',b:e===4&&w.s<1918?'Air Service':'Air Force',n:PILOTN[e],d:e===4?'Fly a biplane scout over the island. Strafe the enemy lines with the machine guns and drop small bombs.':e===5?'Fly a piston-engined fighter. Strafe and bomb the enemy, and shoot down their fighters.':'Fly a jet fighter. Cannon and rockets on the enemy positions, and enemy jets to fight.',intro:'carrier',tr:e===4?'Airfield, then the flight in':'Aircraft carrier, then the flight in',start:'pilot',far:1,kit:e===6?'Cannon and rockets':'Machine guns and bombs'})}
  if(e>=3){const inf=L.find(o=>o.id==='inf')||L.find(o=>o.start==='line')||L[0];if(inf)add({id:'med',b:'Army',n:e>=5?'Combat medic':e===4?'Stretcher bearer':'Hospital orderly',
    d:'Keep your men alive. Wounded comrades shout for a medic and show on your compass: reach them under fire and press E to treat them. You carry eight field dressings and a '+(e>=4?'rifle':'musket')+' for self-defence.',
    intro:inf.intro,start:inf.start||'line',tr:inf.tr,kit:'Medical bag, 8 dressings, '+(e>=4?'rifle':'musket')})}
  L.forEach(o=>{o.wn=WEAPONS[o.w||ERAS[e].w].n;if(!o.kit&&['ship','air','gun'].includes(o.start))o.kit='Mounted gun';if(!o.kit&&o.start==='tank')o.kit='Vehicle'});return L};

/* ================= models ================= */
const DS=THREE.DoubleSide;
function oarSet(g,n,Bm,L,y,mat,len){const oars=[];for(const s of[-1,1])for(let i=0;i<n;i++){const p=grp();p.position.set(s*Bm/2,y,-L/2+3+i*(L-6)/Math.max(1,n-1));g.add(p);box(len,.05,.08,mat,p,s*len/2,0,0);box(.4,.04,.22,mat,p,s*(len-.2),0,0);oars.push({p,s,i})}return oars}
function galleyModel(kind){const g=grp(),wd=M(kind==='longship'?0x5a4630:0x6a4a2c,{map:A.tex.wood}),dk=M(0x2e2418,{map:A.tex.wood,r:.9}),
  sail=M(kind==='longship'?0xb8a888:0xd8cfb4,{map:A.tex.fabric,r:.95,side:DS});let L,Bm,deck,oars=[];
  if(kind==='cog'){L=18;Bm=6;sprof([[-8,0],[7.5,0],[9.5,3.4],[-9.5,3.6],[-9.2,1.2]],Bm,wd,g,0,-1.2,0);deck=2.0;box(Bm-.5,.15,L-2.5,dk,g,0,deck,0);
    box(Bm,1.5,3.5,wd,g,0,deck+.75,-6.8);box(Bm-1,1.3,2.6,wd,g,0,deck+.65,7.2);cyl(.18,.25,13,dk,g,0,deck+6.5,0,8);box(7,6.5,.08,sail,g,0,deck+7.5,.3)}
  else{const lg=kind==='longship';L=lg?20:26;Bm=lg?4.4:3.8;
    sprof(lg?[[-9,0],[9,0],[10.6,3.2],[10,3.4],[9.2,1.6],[-9.2,1.6],[-10,3.4],[-10.6,3.2]]:[[-12,0],[11,0],[13.5,.6],[12,1.9],[-11,1.9],[-12.8,3.2],[-13.2,3.0]],Bm,wd,g,0,-.6,0);
    deck=.95;box(Bm-.5,.1,L-3,dk,g,0,deck,0);cyl(.12,.16,9,dk,g,0,deck+4.5,1,8);box(6,4.4,.06,sail,g,0,deck+5.8,1.2);
    if(lg){const red=M(0x8a2a22,{map:A.tex.fabric,side:DS});for(const x of[-2,0,2])box(.8,4.4,.07,red,g,x,deck+5.8,1.22);
      for(const s of[-1,1])for(let i=0;i<9;i++){const sh=cyl(.45,.45,.06,M([0x2f4f8a,0xb8a050,0x6a4a2c][i%3],{map:A.tex.wood}),g,s*(Bm/2+.04),1.15,-7+i*1.75,14);sh.rotation.z=PI/2}}
    else{cylZ(.12,.3,1.8,M(0xa07a38,{m:.8,r:.4}),g,0,-.25,13.3,8);box(.06,.5,.5,M(0xe8e0d0),g,Bm/2+.01,.9,11.5);box(.06,.5,.5,M(0xe8e0d0),g,-Bm/2-.01,.9,11.5)}
    oars=oarSet(g,lg?8:12,Bm,L,.9,dk,lg?4.2:4.8)}
  A.shade(g);return{g,oars,L,Bm,deck}}
function sailShip(){const g=grp(),hull=M(0x2a2420,{map:A.tex.wood}),och=M(0xb08a3a,{map:A.tex.wood}),blk=M(0x111111,{r:.9}),dk=M(0x6a5034,{map:A.tex.wood}),sail=M(0xe0d8c4,{map:A.tex.fabric,r:.95,side:DS}),L=44,B=11;
  sprof([[-21,0],[19,0],[23,5.5],[22,8],[-20,8.8],[-22.5,9.6],[-22,4]],B,hull,g,0,-3,0);for(const y of[1.3,4.0])box(B+.06,.55,38,och,g,0,y-1.3,0);
  for(const s of[-1,1])for(const y of[.75,3.4])for(let i=0;i<13;i++)box(.1,.55,.62,blk,g,s*(B/2+.03),y-1.3+.3,-16+i*2.6);
  const deck=5.1;box(B-.5,.15,38,dk,g,0,deck,0);for(const[z,h]of[[12,30],[0,34],[-12,26]]){cyl(.35,.5,h,dk,g,0,deck+h/2,z,8);for(let k=0;k<3;k++){const sw=13-k*3;box(sw,h*.22,.1,sail,g,0,deck+h*(.3+k*.25),z+.6)}}
  const bs=cyl(.25,.3,14,dk,g,0,deck+3,24);bs.rotation.x=PI/2-.3;box(B-1,2,6,hull,g,0,deck+1,-18);A.shade(g);return{g,deck,L,Bm:B}}
function ironclad(){const g=grp(),ir=M(0x2a2c2e,{map:A.tex.metal,r:.6,m:.5}),blk=M(0x151515,{r:.8}),B=10;
  sprof([[-22,0],[21,0],[23.5,2.2],[-23,2.2]],B,ir,g,0,-1.6,0);sprof([[-8,0],[8,0],[6,2.2],[-6,2.2]],B-3,ir,g,0,.6,0);cyl(.9,.9,5,blk,g,0,4.5,-1,12);cyl(.2,.25,12,blk,g,0,6,9,8);
  A.shade(g);return{g,deck:.6,L:46,Bm:B}}
function warship(kind){const g=grp(),c=M(kind==='cruiser'?0x5a6066:0x7a8088,{map:A.tex.metal,r:.55,m:.4}),dk=M(0x3a3c3e,{map:A.tex.metal}),blk=M(0x1a1a1a,{r:.8}),B=10,L=kind==='cruiser'?84:96;
  sprof([[-L/2,0],[L/2-4,0],[L/2+2,7.5],[-L/2,6.4]],B,c,g,0,-3,0);const deck=3.6;box(B-.4,.12,L-6,dk,g,0,deck,-1);
  box(6,3.2,12,c,g,0,deck+1.6,L*.18);box(4.5,2.4,6,c,g,0,deck+4.4,L*.2);box(3.6,1,3,M(0x2a3640,{r:.2,m:.5}),g,0,deck+6,L*.2+1);
  const nf=kind==='cruiser'?2:1;for(let i=0;i<nf;i++){cyl(1.3,1.4,7,c,g,0,deck+3.5,L*.02-i*8,12);box(2.8,.3,2.8,blk,g,0,deck+7.1,L*.02-i*8)}
  cyl(.25,.35,16,dk,g,0,deck+8,L*.1,8);box(6,.2,.2,dk,g,0,deck+13,L*.1);box(5,2.2,9,c,g,0,deck+1.1,-L*.22);
  for(const z of[L*.36,-L*.36]){const tu=grp();tu.position.set(0,deck,z);g.add(tu);box(3,1.6,3.6,c,tu,0,.8,0);const b=cylZ(.18,.2,5,dk,tu,0,1.0,z>0?3.6:-3.6,8)}
  A.shade(g);return{g,deck,L,Bm:B}}
function rowboat(){const g=grp(),wd=M(0x5a4a34,{map:A.tex.wood}),dk=M(0x3a2e20,{map:A.tex.wood});sprof([[-3.8,0],[3.4,0],[4.4,1.1],[-4,1.1]],2.3,wd,g,0,-.4,0);
  box(2.1,.06,6.8,dk,g,0,.12,0);const oars=oarSet(g,3,2.3,7.4,.65,dk,2.6);A.shade(g);return{g,oars,L:8,Bm:2.3,deck:.12}}
function lcvp(dark){const g=grp(),c=M(dark?0x4a5040:0x5a6a6a,{map:A.tex.metal,r:.65,m:.35,side:DS}),wd=M(0x5a4a34,{map:A.tex.wood});
  box(3.2,.2,10.4,c,g,0,-.2,0);for(const s of[-1,1])box(.12,1.9,10.4,c,g,s*1.6,.75,0);box(3.2,2.3,.12,c,g,0,.95,-5.2);box(1.3,.6,1.2,c,g,0,2.25,-4.7);
  const ramp=grp();ramp.position.set(0,-.1,5.2);g.add(ramp);box(3.2,2.1,.14,c,ramp,0,1.05,0);box(3.2,.06,.4,wd,ramp,0,.2,-.15);A.shade(g);return{g,ramp,L:10.4,Bm:3.2,deck:-.08}}
/* ---------- transport and bomber fuselages, outside and in ----------
   A rounded hull (outer skin and an inner lining 5 cm inside it) with real openings: the jump door or the waist gun window, and
   cabin windows with glass. Inside, frames every half metre and stringers along the walls, a floor with tread strips, troop seats
   along both sides (aluminium bucket seats in the 1940s, red nylon webbing later), bulkheads fore and aft with a door to the flight
   deck, extinguisher, first-aid box and lamps. The bomber's waist has ammunition boxes, oxygen bottles and the ball-turret housing,
   and a bulkhead hides the wing spar that runs through the hull ahead of it. */
const HULL={a:1.32,b:1.2,cy:.05,r:.5};
// the outline of a rounded-rectangle section, counter-clockwise from the bottom middle, inset by d
function hullSec(d,extraY){const a=HULL.a-d,b=HULL.b-d,r=HULL.r-d,cy=HULL.cy,pts=[],arc=(cx,cyc,a0,a1)=>{for(let i=1;i<=16;i++){const t=a0+(a1-a0)*i/16;pts.push([cx+Math.cos(t)*r,cyc+Math.sin(t)*r])}};
  const ys=[];for(let y=-(b-r);y<(b-r)-1e-6;y+=.1)ys.push(y);(extraY||[]).forEach(v=>{const y=v-cy;if(y>-(b-r)&&y<b-r)ys.push(y)});ys.sort((p,q)=>p-q);
  for(let x=0;x<a-r-1e-6;x+=.2)pts.push([x,cy-b]);pts.push([a-r,cy-b]);arc(a-r,cy-(b-r),-PI/2,0);ys.forEach(y=>pts.push([a,cy+y]));pts.push([a,cy+b-r]);arc(a-r,cy+(b-r),0,PI/2);
  for(let x=a-r-.2;x>-(a-r)+1e-6;x-=.2)pts.push([x,cy+b]);pts.push([-(a-r),cy+b]);arc(-(a-r),cy+(b-r),PI/2,PI);ys.slice().reverse().forEach(y=>pts.push([-a,cy+y]));pts.push([-a,cy-(b-r)]);arc(-(a-r),cy-(b-r),PI,PI*1.5);
  for(let x=-(a-r)+.2;x<-1e-6;x+=.2)pts.push([x,cy-b]);return pts}
// where the wall is at height y on one side
function hullX(y,d=0){const a=HULL.a-d,b=HULL.b-d,r=HULL.r-d,dy=Math.abs(y-HULL.cy)-(b-r);return dy<=0?a:a-r+Math.sqrt(Math.max(0,r*r-dy*dy))}
function hullShell(d,z0,z1,holes,mat,extraZ,extraY){const S=hullSec(d,extraY),n=S.length,zs=[];for(let z=z0;z<z1-1e-6;z+=.2)zs.push(z);zs.push(z1);(extraZ||[]).forEach(z=>{if(z>z0&&z<z1)zs.push(z)});zs.sort((p,q)=>p-q);
  const pos=[],uv=[],idx=[];for(const z of zs)for(let i=0;i<=n;i++){const p=S[i%n];pos.push(p[0],p[1],z);uv.push(i/n*8,z)}
  const R=n+1;for(let j=0;j<zs.length-1;j++)for(let i=0;i<n;i++){const p=S[i],q=S[(i+1)%n],cx=(p[0]+q[0])/2,cyy=(p[1]+q[1])/2,cz=(zs[j]+zs[j+1])/2;
    if(holes.some(h=>Math.sign(cx)===h.s&&Math.abs(cx)>.6&&cz>h.z0&&cz<h.z1&&cyy>h.y0&&cyy<h.y1))continue;const A0=j*R+i,B0=A0+R;idx.push(A0,A0+1,B0,A0+1,B0+1,B0)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return new THREE.Mesh(g,mat)}
// a frame round an opening, bridging skin and lining so the cut never shows
function holeFrame(h,m,p){const t=.07,dep=.09;const xs=y=>h.s*(hullX(y)-.025);
  for(let y=h.y0;y<h.y1-1e-6;y+=.1){const y2=Math.min(h.y1,y+.1),ym=(y+y2)/2;for(const z of[h.z0,h.z1]){const b=box(dep,y2-y+.01,t,m,p,xs(ym),ym,z)}}
  for(const y of[h.y0,h.y1])box(dep,t,h.z1-h.z0+t,m,p,xs(y),y,(h.z0+h.z1)/2)}
function cabinTex(col,quilt){const T=canvasTex(512,512),x=T.c,W=512;x.fillStyle=col;x.fillRect(0,0,W,W);
  for(let i=0;i<1400;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';x.fillRect(Math.random()*W,Math.random()*W,2+Math.random()*8,1+Math.random()*3)}
  if(quilt){x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2;for(let i=0;i<=W;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,W);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke()}
    for(let i=0;i<W;i+=64)for(let j=0;j<W;j+=64){const g=x.createRadialGradient(i+32,j+32,4,i+32,j+32,40);g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,.08)');x.fillStyle=g;x.fillRect(i,j,64,64)}}
  else{x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=1.5;for(let i=0;i<W;i+=128){x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke()}x.fillStyle='rgba(0,0,0,.3)';for(let i=0;i<W;i+=128)for(let k=4;k<W;k+=16){x.beginPath();x.arc(k,i,1.6,0,7);x.fill()}}
  T.t.wrapS=T.t.wrapT=THREE.RepeatWrapping;T.t.repeat.set(1,1);T.t.needsUpdate=true;return T.t}
function bulkhead(z,d,m,p,door){const S=hullSec(d),sh=new THREE.Shape();S.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
  if(door){const h=new THREE.Path();h.moveTo(door[0],door[2]);h.lineTo(door[1],door[2]);h.lineTo(door[1],door[3]);h.lineTo(door[0],door[3]);h.lineTo(door[0],door[2]);sh.holes.push(h)}
  const o=new THREE.Mesh(new THREE.ShapeGeometry(sh),m);o.position.z=z;p.add(o);return o}
function airframe(type){const g=grp(),era=G.war.era,bomber=type==='bomber',modern=era>=6,col=bomber?0x5a6048:modern?0x6a7078:0x4b5131,c=M(col,{map:A.tex.metal,r:.55,m:.35,side:DS}),
  dk=M(0x1a1a1a,{r:.8}),gl=M(0x2b3a44,{r:.1,m:.6}),props=[],FLOOR=-1.04,ZF=bomber?.6:6.6,ZA=-8.0;
  const inCol=bomber?'#8c908a':modern?'#8a9086':'#6b7a3a',inner=new THREE.MeshStandardMaterial({map:cabinTex(inCol,modern&&!bomber),roughness:.75,metalness:bomber?.45:.15,side:DS}),
    rib=M(bomber?0x7a7e78:modern?0x7a8078:0x5a6830,{r:.6,m:.35}),glass=new THREE.MeshStandardMaterial({color:0xa8c0d0,transparent:true,opacity:.22,roughness:.05,metalness:.6,depthWrite:false,side:DS});
  // the openings: the jump door or the waist gun window on the right, cabin windows along both sides
  const holes=[];if(bomber){holes.push({s:1,z0:-4.4,z1:-1.6,y0:-.35,y1:.95,open:1},{s:-1,z0:-3.6,z1:-1.2,y0:-.2,y1:.8});for(const z of[-6.6,1.8])for(const s of[-1,1])holes.push({s,z0:z-.17,z1:z+.17,y0:.25,y1:.6})}
  else{holes.push({s:1,z0:-6.2,z1:-4.2,y0:FLOOR,y1:1.0,open:1});for(const z of[-2.6,-1.0,.6,2.2,3.8,5.4])for(const s of[-1,1])holes.push({s,z0:z-.17,z1:z+.17,y0:.25,y1:.6});holes.push({s:-1,z0:-5.37,z1:-5.03,y0:.25,y1:.6})}
  const eZ=[],eY=[];holes.forEach(h=>{eZ.push(h.z0,h.z1);eY.push(h.y0,h.y1)});
  g.add(hullShell(0,-9,9,holes,c,eZ,eY));g.add(hullShell(.05,ZA,ZF,holes,inner,eZ,eY));
  for(const h of holes){holeFrame(h,rib,g);if(!h.open){const ym=(h.y0+h.y1)/2;for(const d of[.012,.038]){const pn=new THREE.Mesh(new THREE.PlaneGeometry(h.z1-h.z0,h.y1-h.y0),glass);pn.rotation.y=PI/2;pn.position.set(h.s*(hullX(ym)-d),ym,(h.z0+h.z1)/2);g.add(pn)}}}
  // the ends: an outer cap behind, and the bulkheads inside
  bulkhead(-9,0,c,g);const bm=M(bomber?0x7a7e78:modern?0x7f857c:0x5f6c34,{r:.7,m:.3,side:DS});bulkhead(ZA,.05,bm,g);
  bulkhead(ZF,.05,bm,g,[-.36,.36,FLOOR,.78]);
  {const dr=grp();dr.position.set(-.36,0,ZF-.035);g.add(dr);box(.72,1.82,.04,bm,dr,.36,FLOOR+.91,.02);box(.3,.22,.045,M(0x2b3a44,{r:.1,m:.6}),dr,.36,.4,.02);box(.03,.1,.06,M(0x9a9c98,{m:.8,r:.3}),dr,.64,-.05,.05)}
  // frames and stringers
  const ribZ=[];for(let z=ZA+.5;z<ZF-.2;z+=.5)ribZ.push(z);
  for(const z of ribZ){const cut=holes.filter(h=>z>h.z0-.06&&z<h.z1+.06);const S=hullSec(.075).filter(([x,y])=>y>FLOOR+.02&&!cut.some(h=>Math.sign(x)===h.s&&Math.abs(x)>.6&&y>h.y0-.06&&y<h.y1+.06));
    // break the frame into runs where it is cut by an opening
    let run=[];const flush=()=>{if(run.length>1){const cv=new THREE.CatmullRomCurve3(run.map(([x,y])=>new V3(x,y,z)));const t=new THREE.Mesh(new THREE.TubeGeometry(cv,run.length*2,.022,4,false),rib);g.add(t)}run=[]};
    const all=hullSec(.075);let prev=-2;for(const p of S){const i=all.indexOf(p);if(i!==prev+1)flush();run.push(p);prev=i}flush()}
  for(const [s,y] of [[1,-.4],[1,.3],[1,.85],[-1,-.4],[-1,.3],[-1,.85]]){const x=s*(hullX(y,.05)-.03),segs=[[ZA,ZF]];
    for(const h of holes)if(h.s===s&&y>h.y0-.05&&y<h.y1+.05){for(let i=segs.length-1;i>=0;i--){const[a,b]=segs[i];if(h.z1<a||h.z0>b)continue;segs.splice(i,1);if(h.z0-.05>a)segs.push([a,h.z0-.05]);if(h.z1+.05<b)segs.push([h.z1+.05,b])}}
    for(const[a,b]of segs)if(b-a>.1)box(.03,.04,b-a,rib,g,x,y,(a+b)/2)}
  // the floor: plate with tread strips
  const fw=hullX(FLOOR,.05)*2-.02;box(fw,.1,ZF-ZA,M(modern?0x3a3c38:0x4a4a40,{map:A.tex.metal,r:.8,m:.3}),g,0,FLOOR-.05,(ZF+ZA)/2);
  for(let x=-fw/2+.15;x<fw/2-.1;x+=.3)box(.03,.012,ZF-ZA-.1,M(0x8a8c88,{m:.7,r:.35}),g,x,FLOOR+.006,(ZF+ZA)/2);
  if(!bomber){// troop seats down both sides, clear of the door
    const alu=M(0x9a9c98,{m:.7,r:.35}),web=M(0x8a2a20,{map:A.tex.fabric,r:.95}),tube=M(0x8a8c88,{m:.8,r:.3});
    for(const s of[-1,1]){const zs=s>0?[-3.9,ZF-.3]:[ZA+.6,ZF-.3],x=s*(hullX(-.45,.05)-.24);
      if(modern){box(.42,.03,zs[1]-zs[0],web,g,x,-.5,(zs[0]+zs[1])/2);for(let z=zs[0];z<zs[1];z+=.12)box(.02,.5,.035,web,g,s*(hullX(-.2,.05)-.03),-.25,z);
        for(let z=zs[0];z<=zs[1];z+=1)box(.03,.5,.03,tube,g,x+s*-.18,-.77,z)}
      else{for(let z=zs[0]+.25;z<zs[1]-.2;z+=.5){const se=grp();se.position.set(x,-.5,z);g.add(se);box(.42,.03,.42,alu,se,0,0,0);box(.42,.08,.03,alu,se,0,.03,.21);box(.42,.08,.03,alu,se,0,.03,-.21);box(.03,.45,.42,alu,se,s*.2,.22,0);
          box(.03,.5,.03,tube,se,-s*.18,-.27,0)}}}
    // the jump lights by the door, a red and a green lens in a box
    const jl=box(.04,.22,.14,dk,g,hullX(.9,.05)-.03,.9,-3.95);jl.castShadow=false;
    // dim red cabin lamps overhead
    for(let z=ZA+1;z<ZF-.5;z+=2.6){const l=box(.16,.03,.1,new THREE.MeshBasicMaterial({color:0x7a1a10}),g,0,HULL.cy+HULL.b-.07,z);l.castShadow=false}}
  else{// the waist: ammunition boxes under the window, the feed chute up to the gun, oxygen bottles, the ball-turret housing
    const ol=M(0x4a5236,{r:.7,m:.2}),yl=M(0xc8a020,{r:.5,m:.3});for(let i=0;i<3;i++)box(.3,.22,.42,ol,g,hullX(-.6,.05)-.2,FLOOR+.11,-4.0+i*.5);
    box(.12,.7,.06,M(0x6a6a66,{m:.7,r:.4}),g,hullX(-.2,.05)-.18,-.55,-3.0).rotation.z=.3;
    for(const z of[-5.6,-5.0])for(const s of[-1,1]){const b2=cyl(.11,.11,.6,yl,g,s*(hullX(.1,.05)-.14),.15,z,12)}
    cyl(.55,.55,.28,M(0x3a3e3a,{m:.5,r:.45}),g,0,FLOOR+.14,-.2,24);cyl(.3,.3,.06,M(0x1a1a1a,{r:.4,m:.5}),g,0,FLOOR+.31,-.2,18);
    for(let z=ZA+1;z<ZF-.5;z+=2.2){const l=box(.16,.03,.1,new THREE.MeshBasicMaterial({color:0xb8a070}),g,0,HULL.cy+HULL.b-.07,z);l.castShadow=false}}
  // extinguisher and first-aid box on the forward bulkhead
  {const ex=cyl(.07,.07,.42,M(0xb01a10,{r:.45,m:.2}),g,.75,-.35,ZF-.1,12);box(.3,.22,.12,M(0xd8d4c8,{r:.6}),g,-.78,.2,ZF-.08);box(.08,.02,.125,M(0xc01010),g,-.78,.2,ZF-.08);box(.02,.08,.125,M(0xc01010),g,-.78,.2,ZF-.08)}
  // outside: nose, tail, wings, engines
  A.mesh(new THREE.SphereGeometry(1,14,10),bomber?gl:c,g,0,0,9.1).scale.set(1.3,1.2,2);A.mesh(new THREE.SphereGeometry(1,10,8),gl,g,0,.9,8.6).scale.set(.9,.5,1.1);
  cylZ(1.25,.35,7,c,g,0,.3,-12.5,10);box(.12,3.2,2.6,c,g,0,2.3,-14.6);box(7.4,.08,1.9,c,g,0,.5,-14.6);
  // a high wing on the transport, clear of the cabin roof; the bomber's mid wing passes behind the radio-room bulkhead
  plan([[-13.5,1.6],[13.5,1.6],[13,-1.4],[-13,-1.4]],.24,c,g,0,bomber?-.2:1.4,2.5);
  for(const s of[-1,1]){cylZ(.65,.55,3.4,c,g,s*4.3,bomber?-.1:.85,3.8,12);const p=grp();p.userData.dyn=1;p.position.set(s*4.3,bomber?-.1:.85,5.6);g.add(p);for(let k=0;k<3;k++){const pv=grp();pv.rotation.z=k*PI*2/3;p.add(pv);box(.16,1.6,.05,dk,pv,0,.8,0)}props.push(p)}
  {const lamp=box(.12,.06,.12,new THREE.MeshBasicMaterial({color:bomber?0xffe0b0:0xff5a3a}),g,0,HULL.cy+HULL.b+.03,-2);lamp.castShadow=false}   // a glowing lens, not a light: adding lights recompiles every shader
  if(X.bake)X.bake(g);A.shade(g);g.traverse(m=>{if(m.isMesh&&m.material&&m.material.transparent)m.castShadow=false});return{g,props}}
function chute(col){const g=grp(),cm=M(col||0x6a6e58,{map:A.tex.fabric,r:.95,side:DS}),ln=M(0x2a2a26);
  const can=A.mesh(new THREE.SphereGeometry(3.6,18,8,0,PI*2,0,PI*.42),cm,g,0,7.4,0);can.scale.y=.55;
  for(let i=0;i<8;i++){const a=i*PI/4,l=box(.02,5.6,.02,ln,g,Math.sin(a)*1.3,4.6,Math.cos(a)*1.3);l.rotation.z=-Math.sin(a)*.42;l.rotation.x=Math.cos(a)*.42}return{g,can}}
/* ================= parachutes: a real round canopy, staged deployment, pendulum swing, bullet holes ================= */
G.chutes=G.chutes||[];
const CH_R=3.5,CH_H=2.1,CH_N=24,CH_L=6.3;      // canopy radius, crown height, gores, harness->skirt drop
function canopyGeo(){const M2=11,pos=[],col=[],idx=[],cA=new THREE.Color(),cB=new THREE.Color();
  for(let i=0;i<=CH_N*4;i++){const a=i/(CH_N*4)*PI*2,f=(i%4)/4,gs=Math.sin(f*PI);             // fraction across the gore: bulge between seams
    for(let j=0;j<=M2;j++){const u=.07+.93*j/M2,prof=Math.pow(1-u,1.6),r=CH_R*u*(1+.055*gs*(.35+u)),sk=j===M2?-.12*gs:0;
      pos.push(Math.cos(a)*r,CH_H*(1-Math.pow(u,2.3))+sk,Math.sin(a)*r);col.push(0,0,0)}}
  for(let i=0;i<CH_N*4;i++)for(let j=0;j<M2;j++){const a=i*(M2+1)+j,b=a+M2+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
// colours per gore: olive military, or orange/white on aircrew ejection chutes
function paintCanopy(geo,kind){const c=geo.attributes.color,M2=11,A1=new THREE.Color(kind==='eject'?0xd8641c:0x5f6548),B1=new THREE.Color(kind==='eject'?0xe8e4da:0x6a7052),cc=new THREE.Color();
  for(let i=0;i<=CH_N*4;i++){const gore=Math.floor(i/4)%CH_N,base=(gore%2?A1:B1);for(let j=0;j<=M2;j++){cc.copy(base);if(i%4===0)cc.multiplyScalar(.72);if(j>=M2-1)cc.multiplyScalar(.85);if(j<=1&&kind==='eject')cc.copy(A1);c.setXYZ(i*(M2+1)+j,cc.r,cc.g,cc.b)}}c.needsUpdate=true}
let _canGeo=null;
function makeChute(kind){const g=grp();G.world.add(g);
  const geo=canopyGeo();paintCanopy(geo,kind);const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide,map:A.tex.fabric});
  const cg=grp();g.add(cg);const can=new THREE.Mesh(geo,mat);can.castShadow=true;cg.add(can);
  const vent=new THREE.Mesh(new THREE.CircleGeometry(CH_R*.07,16),M(0x1a1a18,{r:.9,side:DS}));vent.rotation.x=PI/2;vent.position.y=CH_H*.995;cg.add(vent);
  const skirt=new THREE.Mesh(new THREE.TorusGeometry(CH_R*1.0,.025,4,64),M(0x3a3a30,{r:.9}));skirt.rotation.x=PI/2;skirt.position.y=-.03;cg.add(skirt);
  // suspension lines (24) to four risers, risers to the shoulders; rebuilt every frame
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array((CH_N+4)*6),3));
  const lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x2a2a24,transparent:true,opacity:.85}));lines.frustumCulled=false;G.world.add(lines);
  // deployment bag and pilot chute, seen only while the lines pay out
  const bag=box(.32,.45,.22,M(0x4a4e3a,{map:A.tex.fabric,r:.9}),g,0,0,0);const pc=A.mesh(new THREE.SphereGeometry(.45,10,6,0,PI*2,0,PI*.5),M(kind==='eject'?0xd8641c:0x5f6548,{r:.9,side:DS}),g,0,0,0);
  const C={g,cg,can,lines,bag,pc,kind,holes:0,holeM:[],st:0,col:0,sp:new V3(),top:new V3(),yaw:0,tilt:[0,0],t:0,alive:true,hp:new V3()};
  C.hole=function(wp){if(C.holes>40)return;C.holes++;const lp=C.cg.worldToLocal(wp.clone());const r=Math.hypot(lp.x,lp.z),u=clamp(r/CH_R,.1,1),a=Math.atan2(lp.z,lp.x),y=CH_H*(1-Math.pow(u,2.3));
    const h=new THREE.Mesh(new THREE.CircleGeometry(.09+Math.random()*.08,7),M(0x0a0a08,{r:1,side:DS}));h.position.set(Math.cos(a)*r*1.005,y+.02,Math.sin(a)*r*1.005);h.lookAt(h.position.clone().multiplyScalar(2).add(new V3(0,1,0)));C.cg.add(h);C.holeM.push(h);
    if(C.holes>=8&&!C.torn){C.torn=1;}};
  C.remove=function(){C.alive=false;g.parent&&g.parent.remove(g);lines.parent&&lines.parent.remove(lines);const i=G.chutes.indexOf(C);if(i>=0)G.chutes.splice(i,1)};
  G.chutes.push(C);return C}
// draw the system: harness at hp (world), swing angles, stage st: 0-1 bag pays out, 1-2 lines stretch, 2-3 canopy fills; col: landing collapse 0-1
const _m4=new THREE.Matrix4(),_qq=new THREE.Quaternion(),_ee=new THREE.Euler();
function chuteDraw(C,dt){C.t+=dt;const st=C.st,hp=C.hp,yaw=C.yaw,[tx,tz]=C.tilt;_qq.setFromEuler(_ee.set(tx,yaw,tz,'YXZ'));
  const up=new V3(0,1,0).applyQuaternion(_qq),drop=CH_L+.1;
  // the bag and pilot chute ride up the lines first
  const pay=clamp(st,0,1),bagY=pay*drop;C.bag.visible=st>.02&&st<1.6&&C.col===0&&!(C.self&&st<.35);C.pc.visible=st>.02&&st<2.6&&C.col===0;C.g.position.copy(hp);C.g.quaternion.copy(_qq);C.g.position.set(hp.x,hp.y,hp.z);
  C.bag.position.set(0,.3+bagY,0);C.pc.position.set(0,.7+bagY+Math.min(st,2)*1.2,0);C.pc.rotation.z=Math.sin(C.t*17)*.25;
  // canopy shape through the opening: a long thin streamer, then the mouth opens and overshoots, then it breathes
  let sx=1,sy=1,ty=drop;if(st<1){sx=.001;sy=.001}else if(st<2){const k=st-1;sx=.06+.06*k;sy=.6+1.6*k;ty=drop-.2}else if(st<3){const k=st-2,o=Math.sin(k*PI)*.12;sx=.12+.88*Math.pow(k,.7)+o;sy=2.2-1.2*k-o*.6}
  else{const b=Math.sin(C.t*2.4)*.025+Math.sin(C.t*.9)*.012;sx=1+b;sy=1-b*1.4}
  if(C.torn){sx*=.86+.05*Math.sin(C.t*3.1);sy*=1.08}
  C.cg.visible=st>=1;C.cg.position.set(0,ty,0);C.cg.scale.set(sx,sy,sx*(C.torn?.92:1));C.cg.rotation.set(0,C.t*(C.torn?.35:.04),0);
  if(C.col>0){const k=C.col,e=k*k*(3-2*k);C.cg.rotation.set(0,0,Math.sin(e*PI)*1.15);C.cg.position.set(-drop*.62*e,lerp(ty,-.12,e),0);C.cg.scale.set(lerp(sx,1.25,e),lerp(sy,.05,e),lerp(sx,.62,e))}
  C.g.updateMatrixWorld(true);C.top.copy(C.cg.localToWorld(new V3(0,CH_H*.4,0)));C.sp.copy(C.top);
  // lines: skirt seams -> four riser tops -> shoulders
  const a=C.lines.geometry.attributes.position.array,sh=[new V3(-.2,0,0),new V3(.2,0,0)].map(v=>C.g.localToWorld(v));const rt=[];for(let r=0;r<4;r++){const sd=r<2?0:1,f=r%2?-.08:.08;rt.push(C.g.localToWorld(new V3((sd?.22:-.22)*(1+.2*(st<3?0:1)),1.05,f)))}
  let k=0;const put=v=>{a[k++]=v.x;a[k++]=v.y;a[k++]=v.z};const sk=new V3();
  for(let i=0;i<CH_N;i++){const ang=i/CH_N*PI*2;sk.set(Math.cos(ang)*CH_R,-.03,Math.sin(ang)*CH_R);C.cg.localToWorld(sk);if(st<1)sk.copy(C.bag.getWorldPosition(new V3()));const ri=(Math.cos(ang)<0?0:2)+(Math.sin(ang)<0?0:1);put(sk);put(rt[ri])}
  for(let r=0;r<4;r++){put(rt[r]);put(sh[r<2?0:1])}
  C.lines.geometry.attributes.position.needsUpdate=true;C.lines.visible=st>.05}
// pendulum + drag model shared by the player and bot jumpers
function chuteSim(C,s,dt,inp){// s: {p:V3 harness, v:V3, th:[x,z], om:[x,z], open:t since deploy}
  s.open+=dt;C.st=Math.max(0,Math.min(3,s.open<.28?s.open/.28:s.open<.55?1+(s.open-.28)/.27:2+(s.open-.55)/.45));
  const gh=Math.max(G.SEA,G.H(s.p.x,s.p.z)),hgt=s.p.y-1.45-gh;
  const fill=C.st<2?0:Math.min(1,C.st-2);const holes=C.holes;
  let vt=(hgt>120&&!C.para?13:C.para?6.5:6.2)*(1+.13*Math.min(holes,12));if(C.torn)vt=Math.max(vt,hgt>120?24:15);
  const free=55;const tv=lerp(free,vt,fill);const prev=s.v.clone();
  // vertical: drag pulls toward the canopy's sink rate; the opening shock is a hard deceleration
  if(C.para&&fill===0)s.v.y=Math.max(-22,s.v.y-9.8*dt);else s.v.y+=(-tv-s.v.y)*Math.min(1,dt*(fill>0?3.2:.35))-(fill>0?0:9.8*dt*.15);
  // horizontal: steering (round canopies only crab slowly), wind drift, torn canopies spin and slide
  const wind=G.wind||{x:1.1,z:.5};const ctl=Math.max(0,1-holes*.06)*(C.torn?.3:1);
  const drv=C.para?3.2:hgt>120?9:4.2,tx=(inp?inp.x:0)*drv*ctl+wind.x*fill,tz=(inp?inp.z:0)*drv*ctl+wind.z*fill;
  const hr=fill>0?1.1:.25;s.v.x+=(tx-s.v.x)*Math.min(1,dt*hr);s.v.z+=(tz-s.v.z)*Math.min(1,dt*hr);
  if(C.torn){const sp=C.t*.35;s.v.x+=Math.cos(sp)*2.2*dt;s.v.z+=Math.sin(sp)*2.2*dt}
  s.p.addScaledVector(s.v,dt);
  // swing: the jumper hangs under the canopy and swings with every change of speed
  const ax=(s.v.x-prev.x)/Math.max(dt,1e-3),az=(s.v.z-prev.z)/Math.max(dt,1e-3),Lp=CH_L,wn=9.8/Lp;
  const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),fa=-(ax*sy+az*cy),ra=ax*cy-az*sy;  // in the canopy's frame
  s.om[0]+=(-wn*s.th[0]-.9*s.om[0]+(fill>0?fa/Lp*.6:0))*dt;s.om[1]+=(-wn*s.th[1]-.9*s.om[1]-(fill>0?ra/Lp*.6:0))*dt;
  if(C.torn){s.om[0]+=Math.sin(C.t*2.1)*.6*dt;s.om[1]+=Math.cos(C.t*1.7)*.6*dt}
  s.th[0]=clamp(s.th[0]+s.om[0]*dt,-.7,.7);s.th[1]=clamp(s.th[1]+s.om[1]*dt,-.7,.7);C.tilt=[-s.th[0],-s.th[1]];
  C.hp.copy(s.p);return{hgt,fill,vt}}
// landed: the canopy keeps going downwind, tips over and settles on the ground
// landed: the canopy becomes real cloth. Every vertex is a particle with Verlet integration, held together by its edges
// (stretch) and skip-one edges (bend), pushed by gravity, residual air and wind, resting on the terrain with friction.
// The 24 suspension lines are ropes of particles from the skirt seams to the harness, so the canopy can only drift a line's length downwind.
const LAID=[],CL_DT=1/60;
function clothFrom(C,anchor){C.g.updateMatrixWorld(true);const geo=C.can.geometry,src=geo.attributes.position,n=src.count,rows=12,cols=CH_N*4+1,LS=5,nL=CH_N;
  const N=n+nL*(LS-1)+1,P=new Float32Array(N*3),Q=new Float32Array(N*3),W=new Float32Array(N).fill(1),GH=new Float32Array(N),v=new V3(),w=C.can.matrixWorld;
  for(let i=0;i<n;i++){v.fromBufferAttribute(src,i).applyMatrix4(w);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
  const A0=N-1;P[A0*3]=anchor.x;P[A0*3+1]=anchor.y;P[A0*3+2]=anchor.z;W[A0]=0;
  const wd=new V3((G.wind||{x:1.1}).x,0,(G.wind||{z:.5}).z);const ws=Math.max(2.4,wd.length());wd.normalize();if(wd.lengthSq()<.5)wd.set(1,0,0);
  const E=[],seen=new Set(),d=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);
  const add=(a,b,r,k=1)=>{const lo=Math.min(a,b),hi=Math.max(a,b),key=lo*8192+hi;if(seen.has(key))return;seen.add(key);E.push(a,b,r==null?d(a,b):r,k)};
  const ix=geo.index.array;for(let t=0;t<ix.length;t+=3){add(ix[t],ix[t+1]);add(ix[t+1],ix[t+2]);add(ix[t+2],ix[t])}
  for(let j=0;j<rows;j++)add(j,(cols-1)*rows+j,0);                                   // close the seam where the strip wraps round
  for(let i=0;i<cols;i++)for(let j=0;j+2<rows;j++)add(i*rows+j,i*rows+j+2,null,.06);   // weak bend springs: fabric folds, but not into a pile of needles
  for(let i=0;i+2<cols;i++)for(let j=0;j<rows;j++)add(i*rows+j,(i+2)*rows+j,null,.06);
  // suspension lines: skirt seam vertex -> 4 rope particles -> harness anchor
  const ropes=[];const segL=7.1/LS;for(let k=0;k<nL;k++){const sk=(k*4)*rows+(rows-1);let prev=sk;const r=[sk];
    for(let s2=1;s2<LS;s2++){const id=n+k*(LS-1)+(s2-1),f=s2/LS;for(let c=0;c<3;c++)P[id*3+c]=lerp(P[sk*3+c],P[A0*3+c],f);add(prev,id,segL);r.push(id);prev=id}add(prev,A0,segL);r.push(A0);ropes.push(r)}
  // starting motion: the canopy is still carrying the air it came down with, so it keeps going downwind and sags
  for(let i=0;i<N;i++){const u=i<n?(i%rows)/(rows-1):1,sp=i<n?ws*(1+2.6*(1-u)):ws*.6,j2=i<n?.9:0,vx=wd.x*sp+(Math.random()-.5)*j2,vz=wd.z*sp+(Math.random()-.5)*j2,vy=(i<n?-1.6-1.4*(1-u):-.5)+(Math.random()-.5)*j2;Q[i*3]=P[i*3]-vx*CL_DT;Q[i*3+1]=P[i*3+1]-vy*CL_DT;Q[i*3+2]=P[i*3+2]-vz*CL_DT}
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));g2.setAttribute('color',geo.attributes.color.clone());g2.setAttribute('uv',geo.attributes.uv?geo.attributes.uv.clone():new THREE.Float32BufferAttribute(new Float32Array(n*2),2));g2.setIndex(geo.index.clone());
  const mesh=new THREE.Mesh(g2,C.can.material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;G.world.add(mesh);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(nL*LS*6),3));const lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x2a2a24,transparent:true,opacity:.9}));lines.frustumCulled=false;G.world.add(lines);
  C.remove();const L={n,N,P,Q,W,GH,E,ropes,mesh,lines,wd,ws,t:0,acc:0,steps:0,still:0,sleep:false,kind:C.kind,anchor:A0};clothDraw(L);LAID.push(L);return L}
function clothStep(L){const{P,Q,W,GH,E,N,n}=L,t=L.t,dt2=CL_DT*CL_DT;
  if(L.steps%8===0)for(let i=0;i<N;i++)GH[i]=Math.max(G.SEA-.3,G.H(P[i*3],P[i*3+2]));
  // air: a fading bellyful of air lifts and pushes it for the first seconds, then just the wind catching raised fabric
  const lift=7.5*Math.exp(-t/.9),push=L.ws*(1.6*Math.exp(-t/2.2)+.35),gust=1+.4*Math.sin(t*1.7)+.25*Math.sin(t*4.3);let mv=0;
  for(let i=0;i<N;i++){if(!W[i])continue;const a=i*3;const x=P[a],y=P[a+1],z=P[a+2],up=y-GH[i];
    const air=i<n?Math.min(1,up/.8):0,ax=L.wd.x*push*gust*air,az=L.wd.z*push*gust*air,ay=-9.8+(i<n?lift*air:0);
    const dmp=i<n?.975:.96;let vx=(x-Q[a])*dmp,vy=(y-Q[a+1])*dmp,vz=(z-Q[a+2])*dmp;Q[a]=x;Q[a+1]=y;Q[a+2]=z;
    P[a]=x+vx+ax*dt2;P[a+1]=y+vy+ay*dt2;P[a+2]=z+vz+az*dt2;mv=Math.max(mv,Math.abs(vx)+Math.abs(vy)+Math.abs(vz))}
  for(let it=0;it<4;it++){for(let e=0;e<E.length;e+=4){const a=E[e],b=E[e+1],r=E[e+2],k=E[e+3],wa=W[a],wb=W[b],ws=wa+wb;if(!ws)continue;
      const ia=a*3,ib=b*3,dx=P[ib]-P[ia],dy=P[ib+1]-P[ia+1],dz=P[ib+2]-P[ia+2],dl=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
      // lines only pull (a slack rope pushes nothing)
      if(a>=n||b>=n){if(dl<=r)continue}const f=(dl-r)/dl*k/ws;P[ia]+=dx*f*wa;P[ia+1]+=dy*f*wa;P[ia+2]+=dz*f*wa;P[ib]-=dx*f*wb;P[ib+1]-=dy*f*wb;P[ib+2]-=dz*f*wb}
    // ground: fabric rests just on top of the terrain and drags on it
    for(let i=0;i<N;i++){if(!W[i])continue;const a=i*3,gy=GH[i]+(i<n?.035:.02);if(P[a+1]<gy){P[a+1]=gy;const fr=.55;Q[a]+=(P[a]-Q[a])*fr;Q[a+2]+=(P[a+2]-Q[a+2])*fr;if(Q[a+1]<gy)Q[a+1]=gy}}}
  L.steps++;L.still=mv<.0025?L.still+CL_DT:0;if((L.still>1.2&&t>4)||t>22)L.sleep=true}
function clothDraw(L){const{P,n,mesh,lines,ropes}=L,a=mesh.geometry.attributes.position.array;a.set(P.subarray(0,n*3));mesh.geometry.attributes.position.needsUpdate=true;
  if(L.steps%3===0||L.sleep){mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere()}
  const la=lines.geometry.attributes.position.array;let k=0;for(const r of ropes)for(let s2=0;s2+1<r.length;s2++){const p=r[s2]*3,q=r[s2+1]*3;la[k++]=P[p];la[k++]=P[p+1];la[k++]=P[p+2];la[k++]=P[q];la[k++]=P[q+1];la[k++]=P[q+2]}
  lines.geometry.attributes.position.needsUpdate=true}
function clothRemove(L){[L.mesh,L.lines,L.pack].forEach(o=>{if(o){o.parent&&o.parent.remove(o);o.geometry&&o.geometry.dispose()}})}
function chuteDown(C,anchor){const i=G.chutes.indexOf(C);if(i>=0)G.chutes.splice(i,1);const a=(anchor||C.hp).clone();a.y=Math.max(G.SEA,G.H(a.x,a.z))+.25;return clothFrom(C,a)}
function laidTick(dt){let active=0;for(let i=LAID.length-1;i>=0;i--){const L=LAID[i];L.t+=dt;L.life=(L.life||0)+dt;
    if(!L.sleep&&active<3){active++;L.acc=Math.min(L.acc+dt,CL_DT*3);let did=false;while(L.acc>=CL_DT){L.acc-=CL_DT;clothStep(L);did=true}if(did)clothDraw(L)}
    if(L.life>120){clothRemove(L);LAID.splice(i,1)}}
  while(LAID.length>6){clothRemove(LAID[0]);LAID.shift()}}
/* first person: the ripcord. Right hand goes to the pouch on the right hip, takes the handle, and pulls it out to full arm's length */
let RIP=null,SHED=null;
function fpGloves(){return[M(0x4a4535,{r:.85,map:A.tex.fabric}),M(0x59604a,{r:.9,map:A.tex.fabric})]}
function ripMake(){const g=grp();G.cam.add(g);const[gm,sm]=fpGloves();const H=handOn(1,gm,sm,.024,[.1,-.34,.32]);g.add(H.h);
  const olive=M(0x4a5038,{map:A.tex.fabric,r:.95}),met=M(0xb8b8b0,{m:.85,r:.3});
  const pouch=grp();pouch.position.set(.2,-.33,-.44);g.add(pouch);box(.13,.09,.07,olive,pouch,0,0,0);box(.135,.03,.075,M(0x3a3d2c,{map:A.tex.fabric}),pouch,0,.045,0);
  const ring=grp();const dr=new THREE.Mesh(new THREE.TorusGeometry(.03,.007,8,20,PI*1.3),met);dr.rotation.z=-PI*.15;ring.add(dr);box(.06,.008,.008,met,ring,0,-.012,0);g.add(ring);
  const cg=new THREE.BufferGeometry().setFromPoints([new V3(),new V3()]);const cord=new THREE.Line(cg,new THREE.LineBasicMaterial({color:0xc8c8c0}));cord.frustumCulled=false;g.add(cord);
  g.traverse(o=>{if(o.isMesh){o.renderOrder=6;o.castShadow=false}});RIP={g,H,pouch,ring,cord,snd:0};return RIP}
// k: 0..1 through the pull
function ripPose(k){const R0=RIP||ripMake(),hp=R0.H.h.position,sme=x=>x*x*(3-2*x);
  const p0=new V3(.34,-.62,-.28),p1=new V3(.2,-.31,-.4),p2=new V3(.42,-.05,-.52);
  if(k<.38){hp.copy(p0).lerp(p1,sme(k/.38));R0.H.h.rotation.set(-.4,.3,-.6)}
  else if(k<.62){const q=(k-.38)/.24,e=1-Math.pow(1-q,3);hp.copy(p1).lerp(p2,e);R0.H.h.rotation.set(-.4+e*.5,.3,-.6+e*.4);if(!R0.snd){R0.snd=1;AU.mech&&AU.mech('out');G.shake&&G.shake(.25)}}
  else hp.copy(p2).add(new V3(0,Math.sin((k-.62)*9)*.01,0));
  const grip=k>=.36;R0.ring.visible=true;if(grip)R0.ring.position.copy(hp).add(new V3(-.02,.02,-.05));else R0.ring.position.set(.2,-.29,-.43);
  const a=R0.cord.geometry.attributes.position.array;a[0]=.2;a[1]=-.3;a[2]=-.43;a[3]=R0.ring.position.x;a[4]=R0.ring.position.y;a[5]=R0.ring.position.z;R0.cord.geometry.attributes.position.needsUpdate=true;R0.cord.visible=grip;
  R0.H.fingers.forEach(f=>f.rotation.x=grip?-.9:-.2)}
function ripEnd(){if(RIP){RIP.g.parent&&RIP.g.parent.remove(RIP.g);RIP=null}}
/* after landing: both hands to the chest, squeeze the quick-release, the harness slides off the shoulders and the pack drops beside you */
function shedTick(dt){const S=G.shed;if(!S)return;S.t+=dt;const t=S.t-1.15;if(t<0)return;
  if(!SHED){const g=grp();G.cam.add(g);const[gm,sm]=fpGloves();const hl=handOn(-1,gm,sm,.024,[-.12,-.34,.3]),hr=handOn(1,gm,sm,.024,[.12,-.34,.3]);g.add(hl.h);g.add(hr.h);
    const web=M(0x4e5440,{map:A.tex.fabric,r:.95}),met=M(0xa8a8a0,{m:.8,r:.35});const st=grp();g.add(st);for(const sx of[-1,1]){const b=box(.024,.4,.008,web,st,sx*.11,-.36,-.5);b.rotation.set(-.5,0,sx*.1)}box(.26,.03,.008,web,st,0,-.3,-.47).rotation.x=-.5;const bk=box(.05,.04,.014,met,st,0,-.3,-.46);
    g.traverse(o=>{if(o.isMesh){o.renderOrder=6;o.castShadow=false}});SHED={g,hl,hr,st,bk,clk:0}}
  const H=SHED,sme=x=>x*x*(3-2*x);
  if(t<.45){const k=sme(t/.45);H.hl.h.position.set(lerp(-.3,-.06,k),lerp(-.6,-.27,k),-.44);H.hr.h.position.set(lerp(.3,.06,k),lerp(-.6,-.27,k),-.44);H.hl.h.rotation.set(-1,0,.6);H.hr.h.rotation.set(-1,0,-.6)}
  else if(t<.75){if(!H.clk){H.clk=1;AU.mech&&AU.mech('click')}H.bk.scale.setScalar(.85)}
  else if(t<1.7){const k=sme((t-.75)/.95);H.hl.h.position.set(-.06-k*.25,-.27-k*.2,-.44);H.hr.h.position.set(.06+k*.25,-.27-k*.2,-.44);H.st.position.y=-k*.5;H.st.position.z=k*.1;
    if(!S.dropped&&k>.5){S.dropped=1;dropPack(S.L,S.x-Math.sin(S.yaw)*-.8+Math.cos(S.yaw)*.4,S.z-Math.cos(S.yaw)*-.8-Math.sin(S.yaw)*.4,S.yaw+rand(-.5,.5));AU.step&&AU.step('dirt',true)}}
  else{H.g.parent&&H.g.parent.remove(H.g);SHED=null;G.shed=null;G.banner&&G.banner('Harness off','You shed the parachute. Get to cover and keep fighting.')}}
// a dropped harness and container: the rope anchor once the jumper has shed it
function dropPack(L,x,z,yaw){const g=grp(),gy=Math.max(G.SEA,G.H(x,z));const olive=M(0x4a5038,{map:A.tex.fabric,r:.95}),web=M(0x3a3d2c,{map:A.tex.fabric,r:.95}),met=M(0x9a9a92,{m:.8,r:.35});
  box(.36,.14,.48,olive,g,0,.07,0);box(.3,.08,.18,olive,g,0,.18,.1);for(const s of[-1,1]){box(.05,.02,.9,web,g,s*.12,.02,-.1).rotation.y=s*.15;box(.04,.012,.04,met,g,s*.12,.04,-.5)}
  box(.5,.015,.05,web,g,0,.02,-.55);const rc=new THREE.Mesh(new THREE.TorusGeometry(.03,.006,6,12),met);rc.position.set(.14,.08,.22);rc.rotation.x=PI/2;g.add(rc);
  g.position.set(x,gy,z);g.rotation.y=yaw;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});G.world.add(g);if(L){L.pack=g;const a=L.anchor*3;L.P[a]=x;L.P[a+1]=gy+.15;L.P[a+2]=z;L.sleep=false;L.still=0;L.t=Math.min(L.t,3)}return g}
// bullets tear through the canopy (they don't stop)
G._laid=()=>LAID;G.chuteRay=function(o,d,len){for(const C of G.chutes){if(!C.alive||C.st<2.2)continue;const c=C.sp,cx=c.x-o.x,cy=c.y-o.y,cz=c.z-o.z,t=cx*d.x+cy*d.y+cz*d.z;if(t<0||t>len)continue;
    const px=cx-d.x*t,py=(cy-d.y*t)*1.7,pz=cz-d.z*t;if(px*px+py*py+pz*pz<CH_R*CH_R*.92){const p=o.clone().addScaledVector(d,t);C.hole(p);if(C.onHit)C.onHit()}}};

/* ================= platforms: ships and aircraft that carry your gun ================= */
let PL=null;
function shoreZ(x){for(let z=36;z<180;z+=.5)if(G.H(x,z)<G.SEA+.1)return z;return 90}
function deepZ(x,d){for(let z=50;z<320;z+=1)if(G.H(x,z)<G.SEA-d)return z;return 200}
function makePlat(d,sp){const k=d.plat,o={kind:k,t:0,air:false,yaw:PI/2,pitch:0,roll:0};let m;
  if(k==='galley'||k==='cog'){m=galleyModel(k==='cog'?'cog':'trireme');o.draft=k==='cog'?.3:.2;o.mpos=[m.Bm/2-.9,m.deck,m.L*.22]}
  else if(k==='shipline'){m=sailShip();o.draft=1.2;o.mpos=[m.Bm/2-1.6,m.deck,2]}
  else if(k==='ironclad'){m=ironclad();o.draft=.2;o.mpos=[2.2,m.deck,13]}
  else if(k==='cruiser'||k==='destroyer'){m=warship(k);o.draft=1.2;o.mpos=[2.4,m.deck,-6]}
  else if(k==='battleship'){m=warship('cruiser');o.draft=1.4;o.mpos=[2.4,m.deck,-6];o.bb=1}
  else if(k==='biplane'){m=X.plane('biplane');o.air=true;o.R=74;o.alt=44;o.spd=26;o.bank=.34;o.mpos=[.15,.62,-1.25];o.snd='plane'}
  else if(k==='bomber'){m=airframe('bomber');o.air=true;o.R=92;o.alt=52;o.spd=36;o.bank=.3;o.mpos=[1.1,-.05,-3.0];o.snd='plane'}
  else{m=X.heli();o.air=true;o.R=56;o.alt=27;o.spd=16;o.bank=.2;o.mpos=[.92,1.75,.2];o.snd='heli'}
  o.m=m;o.g=m.g;G.world.add(o.g);o.g.rotation.order='YXZ';
  if(!o.air){o.sx=sp.x;o.sz=deepZ(sp.x,o.draft+2.5)+m.Bm/2+(k==='galley'||k==='cog'?6:14)+(o.bb?260:0)}
  else{o.cx=sp.x*.3;o.cz=-24;let gm=-1e9;for(let a=0;a<12;a++)gm=Math.max(gm,G.H(o.cx+Math.sin(a*.52)*o.R,o.cz+Math.cos(a*.52)*o.R));o.gy=Math.max(gm,G.H(o.cx,o.cz))}
  const mt=grp();mt.position.set(...o.mpos);mt.rotation.y=PI/2;o.g.add(mt);o.mount=mt;
  const mode=['hmg','doorgun','waist','lewis'].includes(d.gun)?'mount':'field';const e=X.addEmp(d.gun,0,0,0,mode,mt);e.locked=true;o.emp=e;
  if(k==='biplane')box(.5,.04,.5,M(0x2a2a26),mt,0,-.05,0);
  pose(o,0);if(o.snd)o.sl=AU.loop(o.snd);return o}
function pose(o,dt){o.t+=dt;const t=o.t,arr=sm(t/13);
  if(!o.air){o.x=o.sx-150*(1-arr);o.z=o.sz;o.y=G.SEA-o.draft+Math.sin(t*.7)*.22;o.yaw=PI/2;o.pitch=Math.sin(t*.37)*.012;o.roll=Math.sin(t*.53)*.028*(o.kind==='shipline'?.7:1);
    o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(-o.pitch,o.yaw,o.roll);
    if(o.m.oars)o.m.oars.forEach(r=>{const ph=t*(arr<1?2.4:.0)+r.i*.05;r.p.rotation.y=r.s*Math.sin(ph)*.32*(1-arr*.9);r.p.rotation.z=r.s*(-.22+(arr<1?Math.cos(ph)*.1:-.25))})}
  else{const r=o.R*(1+1.8*(1-arr)),a=-.9+t*o.spd/o.R;o.x=o.cx+Math.sin(a)*r;o.z=o.cz+Math.cos(a)*r;o.y=o.gy+o.alt+(1-arr)*40+Math.sin(t*.4)*1.5;
    o.yaw=Math.atan2(Math.cos(a),-Math.sin(a));o.roll=-o.bank*arr-Math.sin(t*.6)*.02;o.pitch=0;o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(o.kind==='gunship'?.06:0,o.yaw,o.roll);
    if(o.m.prop)o.m.prop.rotation.z+=dt*40;if(o.m.props)o.m.props.forEach(p=>p.rotation.z+=dt*45);if(o.m.rotor)o.m.rotor.rotation.y+=dt*26;if(o.m.tr)o.m.tr.rotation.x+=dt*40}
  if(o.sl)o.sl.set(o.x,o.y,o.z,1,o.air?1.1:.4)}
function updatePlat(dt){if(PL){if(PL.kind==='gunboat')boatMove(PL,dt);else if(PL.kind==='jet'){flyMove(PL,dt);if(!G._intro&&soloOf(PL))flyFire(PL,dt)}else pose(PL,dt)}if(!G._intro&&(STICK.length||POSTP.length))stickTick(dt);if(!G._intro){if(G.jets.length||G.missiles.length||G.flares.length||G._airOn||G.strikes.length)updateEnemyJets(dt);chuteTick(dt);ejTick(dt);casKey()}}
const _up=G.updatePlayer;G.updatePlayer=function(dt){updatePlat(dt);_up(dt);if(!P.ride&&P.alive&&!P.chute){P.lx=P.x;P.lz=P.z}};   // no wall at the water's edge: you wade in and swim
const _si=G.startIntro;G.startIntro=function(w,sp,done){G._intro=true;return _si(w,sp,()=>{G._intro=false;done&&done()})};
const _uv=G.updateVehicles;G.updateVehicles=function(dt){_uv(dt);laidTick(dt);shedTick(dt);canopyVis();if(PL&&PL.kind==='jet')ladAnim(PL,dt);if(PL&&PL.kind==='jet'&&PL.landed&&!CV&&!(P.ride&&P.ride.obj===PL))plAnim(PL,dt);if(P.chute&&P.chute.msg)G.prompt=P.chute.msg;if(nearPlane())G.prompt='E — climb into the plane';if(P.ride&&P.ride.obj.locked)G.prompt=P.ride.type==='jet'?(PL&&PL.landed?(role(PL)==='wso'?(PL.spd<3?'E get out':'Your pilot is braking'):PL.spd<3?'E get out · to take off: W full throttle, then pull the mouse up (the hills are inland, take off toward the sea)':'S brake · A/D steer'):PL&&PL.t>15?'':role(PL)==='wso'?'BACK SEAT (weapons officer) · Mouse look · F, click or right-click '+(PL&&PL.C?PL.C.mname:'rockets')+' · Space bomb · T air/ground · X flares · G ask pilot to land · E eject':role(PL)==='pilot'?'FRONT SEAT (pilot) · Mouse steer · W/S throttle · A/D roll · G gear · Click guns (red button) · your back-seater fires missiles, bombs and flares · J flight assist '+(G.fAssist===false?'OFF':'ON')+' · E eject':'Mouse steer · W/S throttle · A/D roll · G gear · Click guns · F or right-click '+(PL&&PL.C?PL.C.mname:'rockets')+' · Space bomb · T air/ground · X flares · J flight assist '+(G.fAssist===false?'OFF':'ON')+' · E eject')+(PL&&(P.hp<90||PL.dying)?'   ⚠ DAMAGED — E to eject':''):PL&&PL.kind==='gunboat'?'W/S throttle · A/D steer · mouse aims the gun · click to fire · R to reload':'Mouse to aim · click to fire · R to reload · right-click to zoom'};
const _cv=G.clearVehicles;G.clearVehicles=function(){stickClear();for(const C of [...G.chutes])C.remove();for(const L of LAID)clothRemove(L);LAID.length=0;if(RIP){RIP.g.parent&&RIP.g.parent.remove(RIP.g);RIP=null}if(SHED){SHED.g.parent&&SHED.g.parent.remove(SHED.g);SHED=null}G.shed=null;G.chuteSway=null;G.introPlay=false;G.carrier=null;if(CV){for(const p of CV.launch)if(p.sl){p.sl.stop();p.sl=null}CV.g.parent&&CV.g.parent.remove(CV.g);CV=null}if(PL){PL.sl&&PL.sl.stop();PL.g.parent&&PL.g.parent.remove(PL.g);PL=null}G.jets.forEach(v=>{v.sl&&v.sl.stop();v.g.parent&&v.g.parent.remove(v.g)});G.jets=[];if(UI)UI.r.style.display='none';G.missiles.forEach(m=>G.world.remove(m.g));G.missiles=[];G.flares.forEach(f=>G.world.remove(f.spr));G.flares=[];G._toldMis=G._toldFlare=0;G._airOn=false;G._casT=null;if(G.casReq){G.world.remove(G.casReq.spr);G.casReq=null}G.strikes.forEach(s=>G.world.remove(s.spr));G.strikes=[];G._strikeCD=0;if(P.chute){G.world.remove(P.chute.c.g);P.chute=null}P.off=false;P.lx=null;G._intro=false;_cv()};
const _mv=G.muteVehicles;G.muteVehicles=function(){if(PL&&PL.sl){PL.sl.stop();PL.sl=null}G.jets.forEach(v=>{if(v.sl){v.sl.stop();v.sl=null}});_mv()};
const _hp=G.hurtPlayer;G.hurtPlayer=function(d,...a){const D=G.div;if(D&&D.armor)d*=D.armor;if(P.off)d*=.6;return _hp(d,...a)};

/* ================= spawning by role ================= */
function rideObj(o,type){P.ride={type,obj:o,hud:o.hud||null};P.state='ready';P.ads=0;P.stance=0;P.lean=0;if(type==='emp'){o.rel=0;P.yaw=o.yawP;P.pitch=0}}
G.roleSpawn=function(w,sp){const d=G.div;if(!d)return sp;const tr=w.tac==='trench';
  if(d.start==='front'&&!tr)return{x:sp.x+rand(-3,3),z:sp.z-7.5};
  if(d.start==='rear')return{x:sp.x+rand(-3,3),z:sp.z+(tr?0:6.5)};
  if(d.start==='beach'){const x=sp.x+rand(-6,6),sz=shoreZ(x);let z=sz-5;for(let i=0;i<20&&(G.H(x,z)<G.SEA+.3||G.blocked(x,z,.6));i++)z-=1;return{x,z}}
  return sp};
G.setupRole=function(w,sp){const d=G.div;P.off=false;if(!d)return;const tr=w.tac==='trench',E={x:sp.x+2.5,z:sp.z+(tr?13:9)};d._veh=null;
  if(d.start==='gun'){let best=null,bd=1e9;for(const e of G.emps){const dd=Math.hypot(e.x-P.x,e.z-P.z)+(e.type===d.gun?0:500);if(dd<bd){bd=dd;best=e}}if(best)rideObj(best,'emp')}
  else if(d.start==='horse'){const h=X.addHorse(P.x,P.z,PI);rideObj(h,'horse');h.spd=0;if(d.mel)G.equip(1)}
  else if(d.veh){const v=['halftrack','apc'].includes(d.veh)?X.addLight(E.x,E.z,PI,d.veh,0):X.addTank(E.x,E.z,PI,d.veh,0);d._veh=v;
    if(d.start==='tank'){rideObj(v,'tank');v.snd=AU.loop(v.light?'truck':'tank')}}
  else if(d.start==='ship'||d.start==='air'){PL=makePlat(d,sp);P.off=true;rideObj(PL.emp,'emp');PL.emp.lastY=null}
  else if(d.start==='boat'){PL=makeGunboat(d,sp);P.off=true;rideObj(PL.emp,'emp');PL.emp.lastY=null}
  else if(d.start==='pilot'){PL=makeJet(d,sp);PL.alive=true;P.off=true;P.ride={type:'jet',obj:PL,hud:PL.hud};P.state='ready'}};

/* ================= extra transport intros ================= */
const CAPS={march0:['Marching to the field','The column has been on the road since dawn. The enemy is drawn up ahead.'],march1:['On the march','The levy marches under its banners toward the field.'],
  march2:['Marching to the drum','The battalion moves up in column. It will form line when it reaches the field.'],galley:['Galley to the beach','The rowers drive the ship hard onto the sand. Be ready to jump.'],
  longship:['Longships to the shore','Shields along the rail. Beach the ships and go over the side.'],boat:['Ship\'s boats to the beach','The sailors pull hard for the shore. The ships cover the landing.'],
  lcvp5:['Landing craft to the beach','Keep your head down until the ramp drops.'],lcvp6:['Amphibious assault','The ramp drops on the beach. Get up the sand fast.'],para:['Airborne drop','Green light over the drop zone. Out the door.'],
  tank:['Moving up','Drive to the start line. The enemy is somewhere beyond the ridge.'],mech:['Mounted infantry','The carrier brings the squad right up to the line.'],
  ship:['Fleet support','Your ship takes station off the beach. Support the troops ashore.'],air:['Air support','Over the battlefield. Support the troops on the ground.']};
G.INTRO={};
// marching column on foot
G.INTRO.march=function(I,E,w){const curve=X.groundPath(E),Lt=curve.getLength(),spd=w.era===2?1.7:1.5,dur=15,L=Math.min(spd*dur,Lt-2);I.dur=dur;I.cap=CAPS['march'+Math.min(2,w.era)];
  const men=[];const pos=[];for(let r=-5;r<=3;r++)if(r!==0)for(const l of[-.85,.85])pos.push([r*1.45,l]);pos.push([0,.95]);
  pos.forEach(([g,l],i)=>{const u=crew(G.world,0,0,0,0,'stand');I.objs.push(u.root);u.root.position.y=0;men.push({u,g,l,ph:rand(0,6)});
    if(i===2){const pole=cyl(.03,.03,3.4,M(0x5a4030,{map:A.tex.wood}),u.root,.32,1.7,0,6);box(.02,.85,1.3,M(w.era===2?0x2f4f8a:0x2a4a8a,{map:A.tex.fabric,side:DS}),u.root,.32,3.0,-.65)}});
  let dr=0;I.custom=(dt,T,uu)=>{const s0=Lt-L;const sc=s0+uu*L,mv=dt?Math.max(0,uu*L-(I.pl||0))/dt:0;I.pl=uu*L;I.pm=mv;
    for(const m of men){const s=clamp(sc-m.g,0,Lt),u=s/Lt,p=curve.getPointAt(clamp(u,0,1)),tn=curve.getTangentAt(clamp(u,.001,.999));const x=p.x+tn.z*m.l,z=p.z-tn.x*m.l;
      m.ph+=mv*dt*2.1;const sw=Math.sin(m.ph)*.42*Math.min(1,mv);const J=m.u.J;J.lth.rotation.x=sw;J.rth.rotation.x=-sw;J.lkn.rotation.x=Math.max(0,-Math.cos(m.ph))*.6*Math.min(1,mv);J.rkn.rotation.x=Math.max(0,Math.cos(m.ph))*.6*Math.min(1,mv);
      m.u.root.position.set(x,G.H(x,z)+Math.abs(Math.sin(m.ph))*.035,z);m.u.root.rotation.y=Math.atan2(tn.x,tn.z)}
    I.wp=(I.wp||0)+mv*dt*2.1;if(w.era===2&&dt){dr-=dt;if(dr<=0){dr=.48;AU.drum(I.cx||0,1,I.cz||0,Math.random()<.15)}}
    if(w.era<=1&&dt&&Math.random()<dt*.06)AU.horn&&AU.horn((I.cx||0)+rand(-20,20),2,(I.cz||0)-20)};
  I.camFn=dt=>{const s=Lt-L+easeVal(I)*L,u=clamp(s/Lt,0,1),p=curve.getPointAt(u),tn=curve.getTangentAt(clamp(u,.001,.999)),yaw=Math.atan2(tn.x,tn.z);I.cx=p.x;I.cz=p.z;
    const bob=Math.sin((I.wp||0))*.035*Math.min(1,I.pm||0),y=G.H(p.x,p.z)+1.65+Math.abs(bob);G.cam.position.set(p.x,y,p.z);G.cam.rotation.set(I.lp+bob*.3,yaw+PI+I.ly,Math.sin((I.wp||0)*.5)*.006);
    G.cam.fov+=(70*(G.set.fov/75)-G.cam.fov)*.1;G.cam.updateProjectionMatrix();AU.listener(p.x,y,p.z,yaw+PI+I.ly)}};
function easeVal(I){return X.easeU(clamp(I.t/I.dur,0,1))}
// boats run in from the sea
function seaIntro(kind){return function(I,E,w,sp){const d=G.div,end=G.roleSpawn?{x:P.x,z:P.z}:sp,sx=end.x,sz=shoreZ(sx),dur=kind==='lcvp'?17:kind==='boat'?16:15;I.dur=dur;
  I.cap=kind==='lcvp'?CAPS['lcvp'+Math.min(6,w.era)]:CAPS[kind];const boats=[],mk=()=>kind==='lcvp'?lcvp(w.era>=6):kind==='boat'?rowboat():galleyModel(kind==='longship'?'longship':'trireme');
  const lats=kind==='lcvp'?[0,-16,15,-30]:kind==='boat'?[0,-9,10]:[0,-22];
  lats.forEach((l,i)=>{const m=mk();m.g.rotation.order='YXZ';G.world.add(m.g);I.objs.push(m.g);const b={m,g:m.g,l,lag:i?rand(.02,.06):0,yaw:PI,pitch:0,roll:0,ph:rand(0,6)};boats.push(b);
    if(kind==='lcvp'){for(let r=0;r<4;r++)for(const x of[-.75,0,.75])if(!(i===0&&r===0&&x===0))crew(m.g,x+rand(-.08,.08),0,-3.6+r*1.5+rand(-.1,.1),0,'stand')}
    else if(kind==='boat'){for(let r=0;r<3;r++)for(const s of[-1,1]){crew(m.g,s*.5,.62,-2+r*1.6,PI,'sit');box(2,.08,.32,M(0x5a4a34,{map:A.tex.wood}),m.g,0,.5,-2+r*1.6+.1)}for(const x of[-.5,.5])crew(m.g,x,.12,2.6,0,'stand')}
    else{for(let r=0;r<(kind==='longship'?6:7);r++)for(const s of[-1,1])crew(m.g,s*.9,m.deck,-6+r*2,0,'stand')}});
  const ms=kind==='lcvp'?warship('destroyer'):kind==='boat'?(w.era===2?sailShip():w.era===3?ironclad():warship('cruiser')):null;
  if(ms){ms.g.position.set(sx+40,G.SEA-1.2,deepZ(sx,6)+70);ms.g.rotation.y=PI/2;G.world.add(ms.g);I.objs.push(ms.g)}
  const z0=deepZ(sx,4)+140,ze=sz+(kind==='lcvp'?.5:kind==='boat'?.8:-1.5);I.snd.push(AU.loop(kind==='lcvp'?'truck':'wheels'));let fire=1.5;
  I.custom=(dt,T,uu)=>{for(const b of boats){const u=clamp(uu-b.lag,0,1),x=sx+b.l,z=lerp(z0,ze-(b.l?2:0),u),gy=G.H(x,z);const beached=gy>G.SEA-1.2;b.ph+=dt;
      b.x=x;b.z=z;b.y=Math.max(G.SEA+(kind==='lcvp'?.42:kind==='boat'?.2:.05)+Math.sin(b.ph*1.6)*.16*(1-u*.7),beached?gy+.25:-99);b.pitch=Math.sin(b.ph*1.25)*.045*(1-u*.6)+(kind==='lcvp'?.035*(1-u):0);b.roll=Math.sin(b.ph*.9)*.05*(1-u*.5);
      b.g.position.set(x,b.y,z);b.g.rotation.set(-b.pitch,PI,b.roll);b.spd=dt?Math.abs(z-(b.pz==null?z:b.pz))/dt:0;b.pz=z;
      if(b.m.oars)b.m.oars.forEach(r=>{const ph=b.ph*2.6+r.i*.02;r.p.rotation.y=r.s*Math.sin(ph)*.38*(1-sm((T-.85)/.1));r.p.rotation.z=r.s*(-.2+Math.cos(ph)*.12)});
      if(b.m.ramp&&T>.88)b.m.ramp.rotation.x=lerp(b.m.ramp.rotation.x,1.35,Math.min(1,dt*2.4));
      if(dt&&b.spd>1&&Math.random()<dt*6)G.smoke(x+rand(-1.6,1.6),G.SEA+.1,z-(b.m.L/2),{s:.7,s1:1.8,life:1.2,a:.55,c:.95,vy:.6,vz:-b.spd*.3})}
    I.snd.forEach(s=>s&&s.set(boats[0].x,boats[0].y,boats[0].z,Math.min(1,boats[0].spd/6+.3),.9));
    if(dt&&w.era>=4){fire-=dt;if(fire<=0){fire=rand(.9,2.4);const b=boats[0],x=b.x+rand(-35,35),z=b.z+rand(-40,30);if(G.H(x,z)<G.SEA-.5){for(let k=0;k<5;k++)G.smoke(x,G.SEA+k*1.4,z,{s:1.2+k*.3,s1:3,life:2+k*.3,a:.7,c:.95,vy:6-k});AU.boom(x,G.SEA,z,.7)}
      if(ms&&Math.random()<.35){const mz=ms.g.localToWorld(new V3(4,7,ms.L*.36+3));G.muzzle(mz,new V3(0,.2,-1),'musket',true);AU.cannon(mz.x,mz.y,mz.z,1.2)}}}
    else if(dt&&ms&&w.era<=3&&Math.random()<dt*.25){const mz=ms.g.localToWorld(new V3(ms.Bm/2,2,rand(-14,14)));G.muzzle(mz,new V3(-1,.1,0),'musket',true);for(let i=0;i<6;i++)G.smoke(mz.x+i*.8,mz.y,mz.z-i*.4,{s:2,s1:5,life:8,a:.6,c:.85,vx:-2});AU.cannon(mz.x,mz.y,mz.z,1)}};
  const cb=boats[0];I.cam={o:cb,off:kind==='lcvp'?new V3(.1,1.68,-4.6):kind==='boat'?new V3(0,1.32,-3.2):new V3(-.4,cb.m.deck+1.62,-9)};I.lp=kind==='lcvp'?.02:-.04;I.vib=0}}
G.INTRO.galley=seaIntro('galley');G.INTRO.longship=seaIntro('longship');G.INTRO.boat=seaIntro('boat');G.INTRO.lcvp=seaIntro('lcvp');
// paratroopers: a static-line jump as it was really done. Red light and the jumpmaster's commands, the stick shuffles to the door,
// green light, out one a second; the static line opens your canopy for you, you check it, then you steer it down yourself.
// No lights are added (each new light makes every shader recompile) and every figure is made before the jump starts.
const STICK=[],POSTP=[];
function stickTick(dt){for(let i=STICK.length-1;i>=0;i--){const b=STICK[i];if(!b.sim)continue;const C=b.c;
    const tx=b.goal?clamp((b.goal.x-b.sim.p.x)/40,-1,1):0,tz=b.goal?clamp((b.goal.z-b.sim.p.z)/40,-1,1):0;const r=chuteSim(C,b.sim,dt,{x:tx,z:tz});
    if(Math.hypot(tx,tz)>.1)C.yaw+=ad(Math.atan2(tx,tz),C.yaw)*Math.min(1,dt*.6);
    const far=G.cam&&b.sim.p.distanceToSquared(G.cam.position)>220*220;if(!far||(b.skip=(b.skip||0)+1)%3===0)chuteDraw(C,far?dt*3:dt);
    const x=b.sim.p.x,y=b.sim.p.y-1.45,z=b.sim.p.z;b.fg.position.set(x,y,z);b.fg.rotation.set(b.sim.th[0]*.8,C.yaw+PI,b.sim.th[1]*.8);
    if(!far)poseSet(b.f,poseMix(PS.arch,PS.hang,clamp((C.st-1)/1.6,0,1)));
    if(r.hgt<.25){const gy=G.H(x,z);if(LAID.length<6){const LC=chuteDown(C,new V3(x,0,z));dropPack(LC,x+rand(-.4,.4),z+rand(-.4,.4),rand(0,PI*2))}else C.remove();
      b.fg.parent&&b.fg.parent.remove(b.fg);STICK.splice(i,1);if(gy>G.SEA+.2&&!b.noUnit&&G.battle&&!G.battle.camp)G.spawn(0,'rifle',x,z,{dressDiv:G.div||null})}}
  for(let i=POSTP.length-1;i>=0;i--){const p=POSTP[i];p.t+=dt;p.x+=p.v*dt;p.g.position.x=p.x;p.a.props.forEach(q=>q.rotation.z+=dt*45);p.snd&&p.snd.set(p.x,p.y,p.z,1,.9);
    if(p.t>28){p.snd&&p.snd.stop();p.g.parent&&p.g.parent.remove(p.g);POSTP.splice(i,1)}}}
function stickClear(){for(const b of STICK){b.c&&b.c.remove();b.fg&&b.fg.parent&&b.fg.parent.remove(b.fg)}STICK.length=0;for(const p of POSTP){p.snd&&p.snd.stop();p.g.parent&&p.g.parent.remove(p.g)}POSTP.length=0}
G.INTRO.para=function(I,E,w,sp){const S={x:P.x,z:P.z},gy=G.H(S.x,S.z),agl=w.era>=6?250:150,alt=gy+agl,v=46,me=4,gap=1.05,tg=7,tj=tg+me*gap,dur=tj+5.6;I.dur=dur;I.cap=CAPS.para;I.seamless=1;
  stickClear();
  const wd=G.wind||new V3(1,0,.3),fall=agl/6.5;const ex={x:S.x-92-wd.x*fall,z:S.z-wd.z*fall};   // exit upwind of the drop zone, so the drift carries you onto it
  const planes=[];for(const[ox,oz]of[[0,0],[-38,-26],[-38,26]]){const a=airframe('transport');a.g.rotation.order='YXZ';G.world.add(a.g);planes.push({a,ox,oz,g:a.g,x:0,y:0,z:0})}
  const pa=planes[0],x0=ex.x+5.2-v*tj,dmat=new THREE.MeshBasicMaterial({color:0xff2a1a});
  // inside: the anchor-line cable, the jump light by the door, a stick of eight standing and hooked up
  box(.03,.03,11,M(0x8a8a86,{m:.8,r:.3}),pa.g,.35,1.06,-.5);const lamp=box(.1,.07,.05,dmat,pa.g,1.15,.95,-3.95);lamp.castShadow=false;
  const men=[];for(let k=0;k<8;k++){const f=crewFig();pa.g.add(f.root);f.root.scale.copy(f.sc0);poseSet(f,{rsh:[-2.5,0,.15],rel:[-.5,0,0],lsh:[-.25,0,-.1],lel:[-.6,0,0]});
    men.push({f,k,z:-3.5+k*.92,x:.2,ry:PI,out:false})}
  const extra=[];for(const p of planes.slice(1))for(let k=0;k<3;k++){const f=crewFig();f.root.visible=false;extra.push({f,p,k})}
  // static lines: shoulder to cable inside; after each exit the line and empty bag stream from the door
  const sl=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(16*6),3)),new THREE.LineBasicMaterial({color:0xc9c2a0}));sl.frustumCulled=false;pa.g.add(sl);
  I.snd.push(AU.loop('plane'),AU.loop('plane'));let wind=null;
  const say=(b,s)=>{const ic=document.getElementById('icap');if(!ic)return;ic.querySelector('b').textContent=b;ic.querySelector('span').textContent=s};
  const CMD=[[.5,'Get ready!','The jumpmaster shouts over the engines. The red light is on: a few minutes to the drop zone.'],[1.6,'Stand up! Hook up!','Each man clips his static line to the cable overhead. It will open his parachute for him.'],
    [3.1,'Check equipment!','Every man checks the harness and static line of the man in front of him.'],[4.4,'Sound off!','From the back: "Eight OK! Seven OK!…" down to the door.'],[5.7,'Stand in the door!','The first man faces the open door, hands outside on the skin of the plane.'],[tg,'GO!','Green light. One man a second, out into the slipstream.']];
  const pool=[];for(let i=0;i<14;i++){const c=makeChute('mil');c.g.visible=false;c.lines.visible=false;pool.push(c)}
  let ci=0;const mkJumper=(f,wp,vel,goal,noUnit)=>{const fg=grp();G.world.add(fg);fg.add(f.root);f.root.position.set(0,0,0);f.root.rotation.set(0,0,0);f.root.visible=true;poseSet(f,PS.arch);
    const c=pool.pop()||makeChute('mil');c.g.visible=true;c.para=1;c.yaw=PI/2+rand(-.3,.3);const b={f,fg,c,goal,noUnit,sim:{p:new V3(wp.x,wp.y+1.45,wp.z),v:vel.clone(),th:[0,0],om:[0,0],open:-1.1}};STICK.push(b);return b};
  let mine=null;
  I.custom=(dt,T)=>{const t=I.t;dt=dt||0;
    for(const p of planes){p.x=x0+v*t+p.ox;p.y=alt+p.oz*.08+Math.sin(t*.7+p.oz)*.5;p.z=ex.z+p.oz;p.g.position.set(p.x,p.y,p.z);p.g.rotation.set(Math.sin(t*1.3)*.006,PI/2,Math.sin(t*.5+p.oz)*.025);p.a.props.forEach(q=>q.rotation.z+=dt*45)}
    I.snd[0]&&I.snd[0].set(pa.x,pa.y,pa.z,1,t<tj?1.6:1);I.snd[1]&&I.snd[1].set(planes[1].x,planes[1].y,planes[1].z,1,.8);
    while(ci<CMD.length&&t>=CMD[ci][0]){say(CMD[ci][1],CMD[ci][2]);if(AU.shout)AU.shout(pa.x,pa.y,pa.z);ci++}
    if(t>=tg&&!I.green){I.green=1;dmat.color.setHex(0x2aff4a)}
    pa.g.updateMatrixWorld(true);const pv=new V3(v,0,0);
    // the stick: everyone moves up one place as each man goes; at the door he turns, steps and is gone
    const gone=men.filter(m=>m.out).length;
    for(const m of men){if(m.out)continue;const slot=m.k-gone,tgt=-3.5+slot*.92,jt=tg+m.k*gap;
      if(t>=tg+m.k*gap-.5&&slot===0){m.ry+=ad(PI/2,m.ry)*Math.min(1,dt*8);m.x+=(1.05-m.x)*Math.min(1,dt*6)}
      m.z+=clamp(tgt-m.z,-1.6*dt,1.6*dt);m.f.root.position.set(m.x,-1.1+Math.abs(Math.sin(m.z*7))*.02,m.z);m.f.root.rotation.y=m.ry;
      if(t>=jt&&m.k!==me){m.out=true;const wp=pa.g.localToWorld(new V3(1.4,-1.0,-5.2));mkJumper(m.f,wp,pv.clone().add(new V3(0,-.5,-1.6)),{x:S.x+rand(-30,30),z:S.z+rand(-18,18)})}
      if(t>=jt&&m.k===me&&!mine){m.out=true;m.f.root.visible=false;const wp=pa.g.localToWorld(new V3(1.4,-1.0,-5.2));mine=mkJumper(m.f,wp,pv.clone().add(new V3(0,-.5,-1.6)),null,true);mine.f.root.visible=false;STICK.splice(STICK.indexOf(mine),1);mine.c.self=1;
        AU.mech&&AU.mech('out');G.shake&&G.shake(.4);wind=AU.wind&&AU.wind();say('One thousand… two thousand…','Count. The static line pulls the bag off your back and the canopy out behind you.')}}
    for(const e of extra){const jt=tg+.4+e.k*gap*1.1;if(!e.out&&t>=jt){e.out=1;e.p.g.updateMatrixWorld(true);const wp=e.p.g.localToWorld(new V3(1.4,-1.0,-5.2));mkJumper(e.f,wp,pv.clone().add(new V3(0,-.5,-1.6)),{x:S.x+rand(-60,60),z:S.z+rand(-40,30)})}}
    // static lines
    const a=sl.geometry.attributes.position.array;let q=0;const put=(x,y,z)=>{a[q++]=x;a[q++]=y;a[q++]=z};
    for(const m of men){if(m.out||!m.f.root.visible){continue}put(m.x-.05,.5,m.z);put(.35,1.05,m.z+.35)}
    for(let i=0;i<gone;i++){const ph=t*9+i;put(.35,1.05,-4.6);put(1.6+.4*Math.sin(ph),-.2+.3*Math.cos(ph*1.3),-6.4-i*.08)}
    while(q<a.length)a[q++]=0;sl.geometry.attributes.position.needsUpdate=true;
    stickTick(dt);
    if(mine){const r=chuteSim(mine.c,mine.sim,dt,null);chuteDraw(mine.c,dt);if(wind)wind.set(mine.sim.v.length());
      if(mine.c.st>=2.3&&!I.shock){I.shock=1;AU.canopy&&AU.canopy();G.shake&&G.shake(.9);say('Check canopy!','A full round canopy above you. Look around: other jumpers everywhere, and keep clear of them.')}}};
  I.camFn=dt=>{const t=I.t;let cx,cy,cz,yaw,pitch=I.lp,roll=0;
    if(!mine){const m=men[me];pa.g.updateMatrixWorld(true);const wp=pa.g.localToWorld(new V3(m.x-.02,.52,m.z+.05));cx=wp.x+(Math.random()-.5)*.006;cy=wp.y+(Math.random()-.5)*.006;cz=wp.z;
      yaw=PI/2+m.ry+PI;roll=Math.sin(t*.5)*.025}
    else{const s=mine.sim,tt=t-tj;cx=s.p.x;cy=s.p.y+.2;cz=s.p.z;yaw=PI/2+PI*.5;
      // out the door: the slipstream turns you, you snap round to look up at the canopy as it fills, then down to pick a landing spot
      const look=tt<.9?.5*Math.sin(tt*3):tt<2.2?lerp(.5,1.15,sm((tt-.9)/1.1)):lerp(1.15,-.35,sm((tt-3.2)/1.6));pitch+=look;roll=tt<1.2?Math.sin(tt*9)*.25*(1-tt/1.2):s.th[1]*.6;
      if(tt<2.4)G.shake&&G.shake(.03)}
    G.cam.position.set(cx,cy,cz);G.cam.rotation.set(pitch,yaw+I.ly,roll);G.cam.fov+=(70*(G.set.fov/75)-G.cam.fov)*.1;G.cam.updateProjectionMatrix();AU.listener(cx,cy,cz,yaw+I.ly)};
  // the intro ends with your canopy open and you steering it; the planes fly on
  I.finish=()=>{wind&&wind.stop();G._seamless=I.fadeOut<0;
    for(const p of planes){const snd=p===pa?AU.loop('plane'):null;POSTP.push({g:p.g,a:p.a,x:p.x,y:p.y,z:p.z,v,t:0,snd})}sl.parent&&sl.parent.remove(sl);
    for(const m of men)if(!m.out){m.f.root.parent&&m.f.root.parent.remove(m.f.root)}
    for(const e of extra)if(!e.out){const wp=e.p.g.localToWorld(new V3(1.4,-1.0,-5.2));mkJumper(e.f,wp,new V3(v,-.5,-1.6),{x:S.x+rand(-60,60),z:S.z+rand(-40,30)})}
    if(!mine){const wp=pa.g.localToWorld(new V3(1.4,-1.0,-5.2));const f=men[me].f;mine=mkJumper(f,wp,new V3(v,-.5,-1.6),null,true);STICK.splice(STICK.indexOf(mine),1);f.root.parent&&f.root.parent.remove(f.root);mine.sim.open=1.2;mine.c.self=1;mine.c.st=3}
    else{mine.f.root.parent&&mine.f.root.parent.remove(mine.f.root)}
    for(const c of pool)c.remove();pool.length=0;mine.fg.parent&&mine.fg.parent.remove(mine.fg);mine.c.self=1;
    const s=mine.sim;P.x=s.p.x;P.z=s.p.z;P.y=s.p.y-1.45;P.yaw=PI/2+PI*.5+I.ly;P.pitch=-.3;P.chute={t:3,c:mine.c,sim:s,ripDone:1,shock:1};
    if(window.NMLLEARN)NMLLEARN.read('r:static','Static-line jumps','Military paratroopers jump low, from about 150 to 400 metres, so they spend as little time in the air as possible. A static line hooked inside the aircraft pulls the parachute open automatically a few seconds after the jump. A round military canopy comes down at about 5 to 7 metres a second, and every jumper is taught to land feet together and roll.')};
  I.ly=0;I.lp=-.08};
// drive your own vehicle up to the line
G.INTRO.drive=function(I,E,w){const d=G.div,v=d&&d._veh;if(!v){I.dur=1;I.custom=()=>{};I.camFn=()=>{};return}
  const curve=X.groundPath(E),Lt=curve.getLength(),dur=15,L=Math.min((v.light?7:v.kind==='ww1'?2.6:5.5)*dur*.95,Lt-1);I.dur=dur;I.cap=d.start==='tank'?CAPS.tank:CAPS.mech;
  if(v.light)for(const[x,z]of[[.6,-1.2],[-.6,-1.6],[.6,-2.2],[-.6,-2.6]])crew(v.g,x,v.kind==='apc'?1.0:1.35,z,x>0?-PI/2:PI/2,'sit');const ps=v.snd||AU.loop(v.light?'truck':'tank');if(!v.snd)I.snd.push(ps);
  I.custom=(dt,T,uu)=>{const s=Lt-L+uu*L,u=clamp(s/Lt,0,1),p=curve.getPointAt(u),tn=curve.getTangentAt(clamp(u,.001,.999));v.spd=dt?Math.hypot(p.x-v.x,p.z-v.z)/dt:0;v.x=p.x;v.z=p.z;v.yaw=Math.atan2(tn.x,tn.z);
    X.align(v,dt||.016,!dt);v.ps=1;if(v.wheels)v.wheels.forEach(wh=>wh.rotation.x+=v.spd*(dt||0)/.4);if(v.turret){v.turret.rotation.y=0;v.tr=0}ps&&ps.set(v.x,v.y+1,v.z,Math.min(1,v.spd/6+.25),1)};
  I.finish=()=>{v.spd=0;const p=curve.getPointAt(1),tn=curve.getTangentAt(.999);v.x=p.x;v.z=p.z;v.yaw=Math.atan2(tn.x,tn.z);X.align(v,.016,true)};I.cam={o:v,off:v.kind==='ww1'?new V3(0,3.2,1.2):v.kind==='halftrack'?new V3(.4,2.55,-2.4):v.kind==='apc'?new V3(-.4,2.85,-1.6):v.kind==='modern'?new V3(.45,3.05,-.8):new V3(.45,3.2,-.6)};I.vib=.012};
// arrive aboard your own ship or aircraft
function platIntro(I,E,w){I.dur=13;I.cap=CAPS[PL&&PL.air?'air':'ship'];I.vib=0;if(PL){PL.t=0;pose(PL,0)}I.ly=0;I.lp=PL&&PL.air?-.5:-.04;
  I.custom=dt=>updatePlat(dt);I.finish=()=>{if(PL&&PL.t<13){PL.t=13;pose(PL,0)}};
  I.camFn=dt=>{if(!PL)return;const e=PL.emp;e.g.updateWorldMatrix(true,false);const p=e.g.getWorldPosition(new V3()),f=new V3(0,0,1).applyQuaternion(e.g.getWorldQuaternion(new THREE.Quaternion()));
    const yp=Math.atan2(f.x,f.z)+PI;e.x=p.x;e.y=p.y;e.z=p.z;e.yawP=yp;const s=X.seatPos(e);G.cam.position.set(s.x,p.y+e.eyeH,s.z);G.cam.rotation.set(I.lp,yp+I.ly,0);
    G.cam.fov+=(72*(G.set.fov/75)-G.cam.fov)*.1;G.cam.updateProjectionMatrix();AU.listener(s.x,p.y+e.eyeH,s.z,yp+I.ly);P.yaw=yp+clamp(I.ly,-e.cfg.arc,e.cfg.arc);P.pitch=clamp(I.lp,e.cfg.pmin,e.cfg.pmax);e.lastY=yp}}
G.INTRO.ship=platIntro;G.INTRO.air=platIntro;
function seatCam(I,dt){if(!PL||!PL.emp)return;const e=PL.emp;e.g.updateWorldMatrix(true,false);const p=e.g.getWorldPosition(new V3()),f=new V3(0,0,1).applyQuaternion(e.g.getWorldQuaternion(new THREE.Quaternion()));
  const yp=Math.atan2(f.x,f.z)+PI;e.x=p.x;e.y=p.y;e.z=p.z;e.yawP=yp;const s=X.seatPos(e);G.cam.position.set(s.x,p.y+e.eyeH,s.z);G.cam.rotation.set(I.lp,yp+I.ly,0);
  G.cam.fov+=(72*(G.set.fov/75)-G.cam.fov)*.1;G.cam.updateProjectionMatrix();AU.listener(s.x,p.y+e.eyeH,s.z,yp+I.ly);P.yaw=yp+clamp(I.ly,-e.cfg.arc,e.cfg.arc);P.pitch=clamp(I.lp,e.cfg.pmin,e.cfg.pmax);e.lastY=yp}
const GBCAP=[['Out to sea','Your trireme rows for the island. Steer with W A S D. Your marines will shoot at anything on the shore.'],['Galley at sea','Steer for the island with W A S D. The crossbowmen on deck will shoot at the shore.'],
  ['Under sail','Steer the sloop in with W A S D and fire the bow gun. Your marines fire from the rail.'],['Steam up','Steer for the island with W A S D. The crew will open fire once the shore is in range.'],
  ['Gunboat patrol','Run in to the island with W A S D. The crew fire on anything in range.'],['Torpedo boat','Open the throttle with W and close the island fast. The gunners fire on the shore.'],['River patrol','Run in close with W A S D and rake the treeline with the fifty.']];
G.INTRO.gunboat=function(I,E,w){I.dur=6;I.cap=GBCAP[w.era];I.vib=0;I.ly=0;I.lp=-.03;I.custom=dt=>{if(PL&&PL.kind==='gunboat'){PL.auto=.55;boatMove(PL,dt)}};I.camFn=dt=>seatCam(I,dt);I.finish=()=>{if(PL)PL.auto=0}};
const FLCAP=[null,null,null,null,['Dawn patrol','Point the mouse where you want to fly. Enemy planes lock automatically: F fires rockets, X drops flares.'],['Fighter sweep','Enemy fighters lock automatically. F fires heat-seeking rockets, X drops flares.'],['Air superiority','Enemy jets lock automatically. F fires missiles, X drops flares, Space drops bombs.']];
G.INTRO.flight=function(I,E,w){I.dur=6;I.cap=FLCAP[w.era]||FLCAP[5];I.custom=dt=>{if(PL&&PL.kind==='jet')flyMove(PL,dt)};I.camFn=dt=>{if(PL&&PL.kind==='jet')flyCam(PL,dt)}};

/* ================= carrier start for pilots ================= */
// Era-appropriate carrier far offshore: walk to your plane, climb in, take off down the deck, then cut to the approach.
const CARR={4:{L:172,W:22,dh:14,isl:false,col:0x8a8e90},5:{L:250,W:30,dh:17,isl:true,col:0x7a8794},6:{L:320,W:40,dh:19,isl:true,col:0xaab0b6}};
function deckTex(era,L,W){const c=document.createElement('canvas'),S=4,cw=Math.round(W*S*2),ch=Math.round(L*S*2);c.width=cw;c.height=ch;const x=c.getContext('2d');
  const px=v=>(v+W/2)*S*2,pz=v=>(v+L/2)*S*2,u=S*2;
  if(era===4){x.fillStyle='#6b5a42';x.fillRect(0,0,cw,ch);for(let i=0;i<cw;i+=u*.3){x.fillStyle=`rgba(${40+Math.random()*30},${30+Math.random()*20},20,.14)`;x.fillRect(i,0,2,ch)}
    for(let j=0;j<ch;j+=u*6){x.fillStyle='rgba(30,20,10,.3)';x.fillRect(0,j,cw,1)}}
  else{x.fillStyle=era===5?'#4a4d50':'#3b3e42';x.fillRect(0,0,cw,ch);const id=x.getImageData(0,0,cw,ch),d=id.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*16;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(id,0,0);
    for(let k=0;k<60;k++){{const k=Math.random()<.6?18:70;x.fillStyle=`rgba(${k},${k},${k+4},${.05+Math.random()*.1})`}x.beginPath();x.ellipse(Math.random()*cw,Math.random()*ch,u*(1+Math.random()*4),u*(3+Math.random()*10),0,0,PI*2);x.fill()}}
  const line=(x0,z0,x1,z1,w,col,dash)=>{x.strokeStyle=col;x.lineWidth=w*u;x.setLineDash(dash?dash.map(v=>v*u):[]);x.beginPath();x.moveTo(px(x0),pz(z0));x.lineTo(px(x1),pz(z1));x.stroke();x.setLineDash([])};
  const W2=W/2;line(0,-L/2+6,0,L/2-6,.35,'#e8e8e0',[6,6]);line(-W2+1.2,-L/2+4,-W2+1.2,L/2-4,.22,'#e8e8e0');line(W2-1.2,-L/2+4,W2-1.2,L/2-4,.22,'#e8e8e0');
  if(era>=5){line(-W2+2,L*.3,W2-2,L*.3,.3,'#a8902e');line(-W2+2,-L*.25,W2-2,-L*.25,.3,'#a8902e');}
  if(era===6){line(-W*.05,L*.46,-W*.42,-L*.12,.35,'#e8e8e0');line(W*.12,L*.46,-W*.18,-L*.12,.3,'#e8e8e0',[4,3]);line(-W*.06,L*.42,-W*.32,-L*.02,.35,'#e8d040',[2,2]);
    for(const cx of[-W*.34,W*.0])line(cx,-L*.08,cx,-L/2+3,.25,'#202224');for(let i=0;i<4;i++){line(-W*.32+i*.4,L*.22+i*5,W*.06+i*.4,L*.22+i*5,.12,'#18191a')}
    for(const[ex,ez,ew,el]of[[W2-5,L*.12,9,10],[-W2+5,L*.05,9,10],[W2-5,-L*.2,9,10]]){x.strokeStyle='#d8b83a';x.lineWidth=.25*u;x.strokeRect(px(ex-ew/2),pz(ez-el/2),ew*u,el*u)}
    x.save();x.translate(px(0),pz(-L*.38));x.rotate(PI);x.fillStyle='rgba(232,232,224,.9)';x.font=`bold ${Math.round(12*u)}px Arial`;x.textAlign='center';x.fillText('08',0,6*u);x.restore();
    x.fillStyle='rgba(232,232,224,.85)';for(let i=0;i<12;i++)x.fillRect(px(W2-3),pz(L*.4-i*3),u*.6,u*1.2)}
  if(era===5){for(let i=0;i<cw;i+=u*.55){x.fillStyle=`rgba(${20+Math.random()*25},${22+Math.random()*25},${30+Math.random()*25},.18)`;x.fillRect(i,0,1,ch)}for(let j=0;j<ch;j+=u*7){x.fillStyle='rgba(15,15,20,.22)';x.fillRect(Math.random()*cw,j,u*3,1)}
    for(const ez of[-L*.28,0,L*.25]){x.strokeStyle='rgba(20,20,22,.55)';x.lineWidth=.3*u;x.strokeRect(px(-7),pz(ez-7),14*u,14*u)}line(0,-L*.1,0,-L/2+4,.25,'#d8b83a',[3,3]);x.save();x.translate(px(0),pz(-L*.36));x.rotate(PI);x.fillStyle='rgba(232,232,224,.85)';x.font=`bold ${Math.round(10*u)}px Arial`;x.textAlign='center';x.fillText('12',0,5*u);x.restore()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
function textTex(txt,w,h,col='#e8e8e0',bg=null){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.fillStyle=col;x.font=`bold ${h*.8}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function deckCrew(g,x,y,z,ry,col,role){const u=crew(g,x,y,z,ry,'stand');const J=u.J;if(J.wpn)J.wpn.scale.setScalar(1e-4);
  const vest=new THREE.Mesh(new THREE.BoxGeometry(.47,.46,.36),M(col,{r:.8,map:A.tex.fabric}));vest.position.set(0,.16,0);(J.spine||J.chest||u.root).add(vest);
  const hel=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8,0,PI*2,0,PI*.6),M(col,{r:.5}));hel.position.set(0,.13,0);if(J.head){J.head.add(hel);for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.05,10),M(0x1a1a1a,{r:.6}));e.rotation.z=PI/2;e.position.set(s*.1,.06,0);J.head.add(e)}}
  if(J.lsh)J.lsh.rotation.x=0;if(J.rsh)J.rsh.rotation.x=0;if(J.lel)J.lel.rotation.x=-.2;if(J.rel)J.rel.rotation.x=-.2;u.role=role;u.ph=rand(0,6);return u}
// landing-gear legs for deck and AI planes
function deckGear(m,type){if(type==='biplane'&&m.marked)return grp();const st=M(0x2a2c2e,{m:.6,r:.5}),ty=M(0x161616,{r:.9}),gg=grp();m.g.add(gg);const h=GEARH[type]||1.9;
  const L=type==='jet'?[[0,3.6,.26],[1.35,-1.4,.32],[-1.35,-1.4,.32]]:type==='fighter'?[[1.5,1.3,.32],[-1.5,1.3,.32],[0,-3.9,.15]]:[[.85,.9,.27],[-.85,.9,.27]];
  for(const[x,z,r]of L){const top=type==='fighter'&&z<0?-.4:-.45,len=h-r+top;box(.1,Math.max(.2,len),.1,st,gg,x,top-len/2,z);const w=cyl(r,r,.16,ty,gg,x,-h+r,z,12);w.rotation.z=PI/2}
  return gg}
function escort(){const g=grp(),c=M(0x6e767c,{map:A.tex.metal,r:.7}),d=M(0x4a5055,{map:A.tex.metal,r:.7}),dk=M(0x1c1d1f,{r:.6});
  const s=new THREE.Shape();s.moveTo(-6,60);s.lineTo(6,60);s.lineTo(7,-20);s.quadraticCurveTo(5,-60,0,-75);s.quadraticCurveTo(-5,-60,-7,-20);s.lineTo(-6,60);
  const hg=new THREE.ExtrudeGeometry(s,{depth:9,bevelEnabled:false});hg.rotateX(-PI/2);A.mesh(hg,c,g,0,G.SEA-5,0);
  box(11,.3,130,d,g,0,G.SEA+4.1,-5);box(9,6,26,c,g,0,G.SEA+7,-10);box(7,4,12,c,g,0,G.SEA+12,-14);box(7.2,1.2,.2,M(0x223040,{r:.1,m:.6}),g,0,G.SEA+12.6,-20.1);
  cyl(.3,.4,14,dk,g,0,G.SEA+20,-12,8);box(5,.25,.4,dk,g,0,G.SEA+25,-12);cyl(1.3,1.6,6,d,g,0,G.SEA+13,2,10);box(4,1.6,5,c,g,0,G.SEA+5,-42);cylZ(.18,.18,6,dk,g,0,G.SEA+5.6,-47,8);
  box(5,3,10,c,g,0,G.SEA+5.5,28);g.traverse(o=>{if(o.isMesh){o.castShadow=true}});return g}
/* ---- the rest of the fleet: warships of the era steaming in a screen, more carriers flying off their own aircraft, fighters on CAP ---- */
const SHIPK={dd5:{L:115,B:12,f:2,t:[[-.36,1],[-.26,1],[.28,1],[.36,1],[.2,1]],s:'dd'},ca5:{L:205,B:21,f:2,t:[[-.3,3],[-.2,3],[.3,3]],s:'ca'},bb5:{L:270,B:33,f:2,t:[[-.3,3],[-.18,3],[.3,3]],s:'bb'},
  dd6:{L:155,B:20,f:2,t:[[-.33,1]],s:'ddg'},cg6:{L:173,B:17,f:2,t:[[-.38,1],[.4,1]],s:'cg'},aoe6:{L:230,B:32,f:1,t:[],s:'aoe'}};
function warship(kind,era,num){const K=SHIPK[kind],L=K.L,B=K.B,g=grp(),hc=era===6?0xa6acb2:0x6e7a88,hull=M(hc,{map:A.tex.metal,r:.7}),sup=M(new THREE.Color(hc).multiplyScalar(1.12).getHex(),{map:A.tex.metal,r:.7}),
    dk=M(0x1b1c1e,{r:.6}),deck=M(era===6?0x45494d:0x6a5e4a,{map:era===6?A.tex.concrete:A.tex.wood,r:.9}),gun=M(new THREE.Color(hc).multiplyScalar(.92).getHex(),{map:A.tex.metal,r:.55,m:.35}),glass=M(0x1a2a36,{r:.1,m:.6});
  const b=B/2,fb=kind==='bb5'?9:kind==='aoe6'?11:6.5;const sh=new THREE.Shape();sh.moveTo(-b*.8,L*.5);sh.lineTo(b*.8,L*.5);sh.lineTo(b,L*.2);sh.lineTo(b,-L*.12);sh.quadraticCurveTo(b*.8,-L*.4,0,-L*.5);sh.quadraticCurveTo(-b*.8,-L*.4,-b,-L*.12);sh.lineTo(-b,L*.2);sh.lineTo(-b*.8,L*.5);
  const hg=new THREE.ExtrudeGeometry(sh,{depth:fb+5,bevelEnabled:false});hg.rotateX(-PI/2);A.mesh(hg,hull,g,0,G.SEA-5,0);const top=G.SEA+fb;
  box(B*.9,.6,L*.92,M(0x5a2a24,{r:.8}),g,0,G.SEA+.1,0);const dg=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});dg.rotateX(-PI/2);A.mesh(dg,deck,g,0,top,0).scale.set(.97,1,.97);
  if(kind!=='aoe6'){if(K.s!=='cg'&&K.s!=='ddg')box(B*.92,1.4,L*.18,hull,g,0,top+.7,-L*.36)}   // forecastle break
  // superstructure and bridge
  const ss=K.s==='bb'?[B*.5,14,L*.22]:K.s==='ca'?[B*.5,10,L*.2]:K.s==='dd'?[B*.55,6,L*.22]:K.s==='aoe'?[B*.85,14,L*.14]:[B*.62,9,L*.24];const sz=K.s==='aoe'?L*.34:-L*.08;
  box(ss[0],ss[1],ss[2],sup,g,0,top+ss[1]/2,sz);box(ss[0]*.8,3.5,ss[2]*.45,sup,g,0,top+ss[1]+1.75,sz-ss[2]*.2);box(ss[0]*.82,1,ss[2]*.46,glass,g,0,top+ss[1]+2.3,sz-ss[2]*.2);
  if(K.s==='bb'||K.s==='ca'){box(ss[0]*.5,6,ss[0]*.5,sup,g,0,top+ss[1]+6,sz-ss[2]*.25);box(ss[0]*.6,1,ss[0]*.6,glass,g,0,top+ss[1]+8.6,sz-ss[2]*.25)}
  if(K.s==='cg'||K.s==='ddg'){const sp=M(0x5c6268,{r:.5,m:.3});for(const sd of[-1,1]){const pn=new THREE.Mesh(new THREE.CircleGeometry(2.4,8),sp);pn.position.set(sd*(ss[0]/2+.02),top+ss[1]-1.5,sz-ss[2]*.3);pn.rotation.y=sd*PI/2;g.add(pn)}
    const pf=new THREE.Mesh(new THREE.CircleGeometry(2.4,8),sp);pf.position.set(0,top+ss[1]-1.5,sz-ss[2]/2-.02);pf.rotation.y=PI;g.add(pf);
    for(const z of[-L*.27,L*.3])for(let i=0;i<8;i++)box(1,.25,1,dk,g,-1.8+(i%4)*1.2,top+.15,z+Math.floor(i/4)*1.2);const hp=box(B*.85,.15,L*.14,M(0x3a3c3e,{r:.9}),g,0,top+.1,L*.42);
    const ring=new THREE.Mesh(new THREE.RingGeometry(3,3.4,24),M(0xe4e4dc,{r:.6}));ring.rotation.x=-PI/2;ring.position.set(0,top+.2,L*.42);g.add(ring)}
  // masts and funnels
  const mz=sz-ss[2]*.1,mh=K.s==='bb'?32:K.s==='aoe'?26:22;cyl(.35,.55,mh,dk,g,0,top+ss[1]+mh/2,mz,8);box(B*.5,.25,.3,dk,g,0,top+ss[1]+mh*.75,mz);
  if(era===6){const r=box(4,1.2,.15,M(0x2a2c2e,{m:.4}),g,0,top+ss[1]+mh+.6,mz);g.userData.rad=r}
  for(let i=0;i<K.f;i++){const fz=sz+ss[2]*.5+5+i*(K.s==='bb'?14:9),fr=K.s==='bb'?3.4:K.s==='ca'?2.6:K.s==='aoe'?2.8:1.8;if(K.s==='aoe'&&i>0)break;
    if(era===6)box(fr*1.8,ss[1]*.9,fr*2.4,sup,g,0,top+ss[1]*.6,fz);else{const f=cyl(fr,fr*1.1,ss[1]+5,sup,g,0,top+(ss[1]+5)/2,fz,14);f.rotation.x=-.06;cyl(fr*.95,fr*.95,.3,dk,g,0,top+ss[1]+5.1,fz,14)}}
  // gun turrets
  for(const[t,n]of K.t){const tz=t*L,big=K.s==='bb'?1:K.s==='ca'?.62:.35,tr=grp();tr.position.set(0,top+(Math.abs(t)>.33?0:2.2*big),tz);tr.rotation.y=t>0?PI:0;g.add(tr);
    const tw=11*big+1.5,tl=13*big+1.5,th=4*big+1;box(tw,th,tl,gun,tr,0,th/2,0);box(tw*.9,.3,tl*.9,gun,tr,0,th+.1,-.4);
    if(era===6)cylZ(.22,.3,6,gun,tr,0,th*.6,-tl/2-3,8);else for(let k=0;k<n;k++)cylZ(.25*big+.12,.4*big+.15,16*big+3,gun,tr,(k-(n-1)/2)*2.6*big,th*.6,-tl/2-(8*big+1.5),8)}
  // the replenishment ship's kingposts and hoses
  if(K.s==='aoe'){for(let i=0;i<4;i++){const z=-L*.32+i*L*.12;box(.8,16,.8,dk,g,0,top+8,z);box(B*.9,.5,.5,dk,g,0,top+15,z)}box(B*.9,4,L*.42,M(0x6a7076,{map:A.tex.metal,r:.7}),g,0,top+2,-L*.14)}
  if(num){const t=new THREE.Mesh(new THREE.PlaneGeometry(6,3.4),new THREE.MeshStandardMaterial({map:textTex(String(num),256,140),transparent:true,roughness:.8}));for(const sd of[-1,1]){const m=t.clone();m.position.set(sd*(b*.97+.06),top-2.4,-L*.36);m.rotation.y=sd*PI/2;g.add(m)}}
  // the wake and the bow wave
  const fm=new THREE.MeshBasicMaterial({map:foamTex(),transparent:true,depthWrite:false});const wk=new THREE.Mesh(new THREE.PlaneGeometry(B*1.5,L*1.6),fm);wk.rotation.x=-PI/2;wk.position.set(0,G.SEA+.12,L*.5+L*.8);g.add(wk);
  for(const sd of[-1,1]){const bw=new THREE.Mesh(new THREE.PlaneGeometry(5,L*.5),fm);bw.rotation.x=-PI/2;bw.rotation.z=sd*.25;bw.position.set(sd*(b+2),G.SEA+.13,-L*.25);g.add(bw)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g}
function deckPlane(type,v,team){const m=X.plane(type,v,team||0);if(!m.marked)teamMark(m.g,type,team||0);m.g.rotation.order='YXZ';deckGear(m,type);return m}
// the fleet round the player's carrier, all in its frame: they steam the same way, bows toward the battle
function buildFleet(c,era){const F=c.fleet={ships:[],cvs:[],cap:[],helo:null,t:0},type=era===6?'jet':'fighter',set=type==='jet'?jetSet()[0]:[null];
  const yr=G.war?G.war.s:1944;const hn=n=>era===6?n:null;
  const plan=era===6?[['cg6',-560,-520,60],['dd6',620,-820,80],['dd6',-1150,250,95],['dd6',1350,-150,102],['aoe6',260,1500,8]]:[['bb5',-720,-380,61],['ca5',700,-760,68],['dd5',-420,-1150,557],['dd5',380,-1300,659],['dd5',-1300,300,470],['dd5',1450,350,684],['ca5',-1600,-700,34]];
  for(const[k,x,z,n]of plan){const sh=warship(k,era,hn(n));sh.position.set(x,0,z);c.g.add(sh);F.ships.push(sh)}
  // two more carriers off the beam and astern, each flying off its own strike
  for(const[x,z,num]of[[-1500,700,era===6?'72':'18'],[1700,1150,era===6?'69':'10']]){const k=carrierModel(era,true);k.g.position.set(x,0,z);c.g.add(k.g);
    if(era===6&&k.g){const hn2=new THREE.Mesh(new THREE.PlaneGeometry(14,9),new THREE.MeshStandardMaterial({map:textTex(num,256,160),transparent:true,roughness:.8}));hn2.rotation.set(-PI/2,0,PI);hn2.position.set(0,k.deckY+.05,-k.L*.38);k.g.add(hn2)}
    const cv={k,x,z,q:[],t:rand(1,5),park:[]};
    // a deck park along the starboard side and aft
    for(let i=0;i<6;i++){const m=deckPlane(type,set[i%set.length]);m.g.position.set(k.W/2-6-(i%2)*7,k.deckY+GEARH[type],k.L*.18+Math.floor(i/2)*15);m.g.rotation.set(-PITCH0[type],PI*1.25,0);k.g.add(m.g);cv.park.push(m)}
    F.cvs.push(cv)}
  // fighters on combat air patrol over the fleet, and the plane-guard helicopter off the carrier's quarter
  for(let i=0;i<4;i++){const m=deckPlane(type,set[i%set.length]);c.g.add(m.g);F.cap.push({m,a:i*PI/2+(i>1?.25:0),r:1300+(i%2)*160,y:260+i*35,w:type==='jet'?.09:.075})}
  if(era===6&&X.heli){const h=X.heli({col:0x7a8086});c.g.add(h.g);F.helo=h}
  // a deck park on the player's own carrier, forward on the starboard bow, out of the way of the catapults and your walk
  for(let i=0;i<3;i++){const m=deckPlane(type,set[(i+2)%set.length]);m.g.position.set(c.W*.33,c.deckY+GEARH[type],-c.L*(.3+i*.07));m.g.rotation.set(-PITCH0[type],PI*.72,0);c.g.add(m.g)}}
function fleetTick(dt){const c=CV,F=c&&c.fleet;if(!F)return;F.t+=dt;const era=G.war.era,type=era===6?'jet':'fighter',set=type==='jet'?jetSet()[0]:[null],ox=c.g.position.x,oz=c.g.position.z;
  for(const sh of F.ships)if(sh.userData.rad)sh.userData.rad.rotation.y+=dt*1.6;
  for(const p of F.cap){p.a+=p.w*dt;const x=Math.cos(p.a)*p.r,z=-500+Math.sin(p.a)*p.r*.7;p.m.g.position.set(x,G.SEA+p.y,z);const yaw=Math.atan2(-Math.sin(p.a)*p.r,Math.cos(p.a)*p.r*.7);p.m.g.rotation.set(0,yaw+PI,.45);X.animPlane(p.m,dt,{ab:0,roll:.4})}
  if(F.helo){const a=F.t*.12;F.helo.g.position.set(c.W*.5+120+Math.cos(a)*60,G.SEA+40+Math.sin(F.t*.7)*2,c.L*.3+Math.sin(a)*80);F.helo.g.rotation.y=a+PI/2;F.helo.rotor.rotation.y+=dt*30;if(F.helo.tr)F.helo.tr.rotation.x+=dt*40}
  for(const cv of F.cvs){const k=cv.k;cv.t-=dt;
    if(cv.t<=0&&cv.q.filter(p=>p.st!=='fly').length===0){cv.t=era===6?rand(9,14):rand(12,18);const m=deckPlane(type,set[Math.floor(Math.random()*set.length)]);const lx=era===6?(Math.random()<.5?-k.W*.34:0):-k.W*.15;
      m.g.position.set(lx,k.deckY+GEARH[type],-k.L*.08);m.g.rotation.set(-PITCH0[type],PI,0);k.g.add(m.g);cv.q.push({m,x:lx,z:-k.L*.08,y:k.deckY+GEARH[type],spd:0,st:'hold',t:0,pitch:PITCH0[type],climb:0,yaw:PI})}
    for(let i=cv.q.length-1;i>=0;i--){const p=cv.q[i];p.t+=dt;
      if(p.st==='hold'){if(era===6&&Math.random()<dt*10)G.smoke(ox+cv.x+p.x+rand(-.4,.4),k.deckY+.3,oz+cv.z+p.z+rand(-6,2),{s:.6,life:1.4,vy:.8});if(p.t>(era===6?3:2)){p.st='roll';p.t=0;if(era===6&&AU.boom)AU.boom(ox+cv.x+p.x,k.deckY,oz+cv.z+p.z,.15)}}
      else if(p.st==='roll'){p.spd+=(era===6?48:10)*dt;p.z-=p.spd*dt;if(era===6&&Math.random()<dt*20)G.smoke(ox+cv.x+p.x,k.deckY+.3,oz+cv.z+p.z+3,{s:.8,life:1.2,vy:.5});if(p.z<-k.L/2||(era<6&&p.spd>40)){p.st='fly';p.t=0}}
      else{p.spd=Math.min(era===6?170:110,p.spd+dt*(era===6?12:5));p.pitch=lerp(p.pitch,-.18,Math.min(1,dt*1.2));p.climb=lerp(p.climb,.16,dt*.8);p.y+=p.spd*p.climb*dt;p.z-=p.spd*dt*Math.cos(p.t*.03);p.x-=p.spd*dt*Math.sin(p.t*.03)*(cv.x<0?-1:1);
        if(p.t>28){k.g.remove(p.m.g);cv.q.splice(i,1);continue}}
      p.m.g.position.set(p.x,p.y,p.z);p.m.g.rotation.set(-p.pitch,PI+(p.st==='fly'?p.t*.03*(cv.x<0?1:-1):0),p.st==='fly'&&p.t>4?.3*(cv.x<0?1:-1):0);X.animPlane(p.m,dt,{ab:p.st==='hold'?.6:1})}}}
function foamTex(){const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d'),id=x.createImageData(128,512),d=id.data;
  for(let j=0;j<512;j++)for(let i=0;i<128;i++){const u=Math.abs(i/64-1),v=j/512,n=A.fbm2(i/12,j/20,4),w=1-u/(.25+v*.75);const a=Math.max(0,w)*(1-v)*(.4+n*.9);const k=(j*128+i)*4;d[k]=d[k+1]=d[k+2]=245;d[k+3]=Math.min(255,a*255)}
  x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);return t}
// a real airfield behind the lines, in the style of its war: see airbase.js. Built in its own frame: runway along z, take-off toward -z (the battle).
const AFS={grass:{L:420,W:60},snow:{L:520,W:60},ww2:{L:1000,W:46},alg:{L:1000,W:40},psp:{L:900,W:46},jet:{L:1500,W:46},viet:{L:1400,W:46},desert:{L:1400,W:46}};
let _rwTex={};
function rwTex(kind){if(_rwTex[kind])return _rwTex[kind];const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  if(kind==='psp'){x.fillStyle='#6c6e68';x.fillRect(0,0,S,S);for(let j=0;j<8;j++){x.fillStyle='#5a5c56';x.fillRect(0,j*32,S,3);for(let i=0;i<4;i++){x.fillStyle='#2a2b26';x.beginPath();x.ellipse(i*64+32+(j%2)*32,j*32+17,14,9,0,0,7);x.fill();x.fillStyle='#808278';x.fillRect(i*64+(j%2)*32,j*32+4,3,26)}}}
  else if(kind==='mesh'){x.fillStyle='#5c6a3a';x.fillRect(0,0,S,S);x.strokeStyle='#4a4c44';x.lineWidth=3;for(let i=0;i<=S;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,S);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(S,i);x.stroke()}}
  else{const base=kind==='asphalt'?52:kind==='snow'?214:132;const id=x.createImageData(S,S),d=id.data;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const n=A.fbm2(i/18,j/18,4),k=(j*S+i)*4,v=base*(.86+n*.26)+(Math.random()-.5)*10;d[k]=v;d[k+1]=v*(kind==='snow'?1:.99);d[k+2]=v*(kind==='snow'?1.02:.95);d[k+3]=255}
    x.putImageData(id,0,0);if(kind==='concrete'||kind==='asphalt'){x.strokeStyle=kind==='asphalt'?'rgba(20,20,20,.5)':'rgba(60,60,55,.55)';x.lineWidth=2;for(let i=0;i<=S;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,S);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(S,i);x.stroke()}}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return _rwTex[kind]=t}
function surfMat(kind,rx,ry,col){const t=rwTex(kind).clone();t.needsUpdate=true;t.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:t,color:col||0xffffff,roughness:kind==='psp'?.6:.9,metalness:kind==='psp'?.3:0})}
function numTex(txt){const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.font='bold 300px Arial Narrow, Arial';x.textAlign='center';x.textBaseline='middle';
  x.save();x.scale(1,1.7);x.fillText(txt,128,150);x.restore();const t=new THREE.CanvasTexture(c);return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:0xd8d8d0})}
function airfieldModel(spec,w,cx,cz){spec=spec||{n:'Airfield',s:'grass',rw:'',d:''};const st=spec.s,D=AFS[st]||AFS.grass,L=D.L,W=D.W,g=grp(),inland=!!(w&&w.inland);
  const T=NMLDATA.TER[(w&&w.t)||'grass']||NMLDATA.TER.grass,snow=st==='snow'||!!T.snow,dry=st==='desert'||!!T.dry,trop=/jungle|swamp|island|tropic|palm/i.test((w&&w.t)||'')||st==='psp'||st==='viet';
  const hw=W/2+(st==='grass'||st==='snow'?60:st==='ww2'?L*.42:190),hl=L/2+70,SZ=Math.ceil((L+1400)/100)*100,SEG=Math.min(240,Math.round(SZ/11));
  const nz=(x,z)=>.5+.28*Math.sin(x*.011+1.3)*Math.cos(z*.009-.4)+.14*Math.sin(x*.027-z*.021+2)+.08*Math.sin(x*.061+z*.047);
  let top=G.SEA+2.6;
  if(inland)top=Math.max(G.SEA+2,_H(cx,260)+2);
  const hf=(x,z)=>{const dx=Math.max(Math.abs(x)-hw,0),dz=Math.max(Math.abs(z)-hl,0),d=Math.hypot(dx,dz),k=d<=0?0:Math.min(1,d/260);const e=k*k*(3-2*k);
    if(inland){const own=top+e*(4+nz(x,z)*45*Math.min(1,d/500)),b=1-sm((z+SZ/2-80)/520);return b>0?lerp(own,_H(cx+x,cz+z)-.4,b):own}
    let h=top+e*(6+nz(x,z)*70*Math.min(1,d/420))+(d>0?Math.min(d,30)*.04:0);const th=Math.atan2(z,x),r=Math.hypot(x,z*.82),edge=SZ*.4+45*Math.sin(3*th+.7)+28*Math.sin(7*th+1.9)+14*Math.sin(13*th);
    const f=Math.min(1,Math.max(0,(r-(edge-150))/190));const fe=f*f*(3-2*f);return lerp(h,G.SEA-16,fe)};
  // the land: the farmland, steppe, desert or jungle the base was cut out of
  const gc=T.g||[0x5b7a33,0x7a8f45,0x6a5a3a],tg=new THREE.PlaneGeometry(SZ,SZ,SEG,SEG);tg.rotateX(-PI/2);const tp=tg.attributes.position,col=[];
  const cG=new THREE.Color(snow?0xe4e6ea:gc[0]),cG2=new THREE.Color(snow?0xd0d4da:gc[1]),cD=new THREE.Color(snow?0x9aa0a4:gc[2]),cS=new THREE.Color(0xc2b07c),cR=new THREE.Color(0x7a776c),cMown=new THREE.Color(snow?0xeef0f2:dry?0xc8b48a:0x6f8a44),cc=new THREE.Color();
  for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),y=hf(x,z);tp.setY(i,y-top);const sl=Math.abs(hf(x+3,z)-y)+Math.abs(hf(x,z+3)-y);
    cc.copy(cG).lerp(cG2,(Math.sin(x*.05)*Math.cos(z*.043)+1)*.5).lerp(cD,Math.min(1,Math.max(0,(y-top-20)/50)));if(Math.abs(x)<hw&&Math.abs(z)<hl)cc.lerp(cMown,.45);
    if(sl>3.2)cc.lerp(cR,Math.min(1,(sl-3.2)/3));if(!inland&&y<G.SEA+2.4)cc.lerp(cS,Math.min(1,(G.SEA+2.4-y)/1.6));cc.convertSRGBToLinear();col.push(cc.r,cc.g,cc.b)}
  tg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));tg.computeVertexNormals();const land=new THREE.Mesh(tg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97,map:A.tex.grass||null}));land.position.y=top;land.receiveShadow=true;g.add(land);
  const y0=top,wh=M(0xe8e6de,{r:.7}),yel=M(0xd8b030,{r:.7}),conc=M(0x9a9890,{map:A.tex.concrete,r:.9}),metal=M(0x7a7e78,{map:A.tex.metal,r:.55,m:.45}),dkm=M(0x4a5048,{map:A.tex.metal,r:.6,m:.35}),
    wood=M(0x6a4a2a,{map:A.tex.wood,r:.85}),canvas=M(snow?0xd8d4c8:0xb8ad8e,{map:A.tex.fabric,r:.95,side:DS}),olive=M(0x5a5e40,{map:A.tex.fabric,r:.95,side:DS}),sand=M(0xa89a72,{map:A.tex.burlap||A.tex.fabric,r:1}),
    glass=M(0x1e2a30,{r:.15,m:.6}),red=M(0xb83a2a,{r:.6}),blk=M(0x1a1a1a,{r:.8}),rend=M(0xd8d4c8,{map:A.tex.concrete,r:.85});
  const surf=st==='grass'?null:st==='snow'?'snow':st==='psp'||(st==='viet'&&/Khe Sanh|Biên Phủ|Dien Bien/.test(spec.n))?'psp':st==='alg'?'mesh':st==='jet'?'asphalt':'concrete';
  const strip=(w2,l2,x,z,ry,kind)=>{const m=kind?surfMat(kind,w2/8,l2/8,kind==='concrete'&&dry?0xe4dccb:null):M(snow?0xf2f2f0:0x7a8a4a,{map:A.tex.grass||A.tex.fabric,r:.95});const b=box(w2,.08,l2,m,g,x,y0+.04,z);b.rotation.y=ry||0;b.receiveShadow=true;return b};
  // runways: one, or the wartime RAF triangle of three
  strip(W,L,0,0,0,surf);if(st==='ww2'){for(const a of[1.05,-1.05])strip(W,L*.72,0,-L*.05,a,surf)}
  if(!surf){for(let z=-L/2+10;z<L/2;z+=30)for(const sx of[-1,1])box(.6,.3,.6,wh,g,sx*W*.47,y0+.15,z)}   // the mown strip and its white boundary markers
  // markings on a modern runway: piano keys, the real designators, touchdown bars, centreline, edge lines and lights
  if(surf==='asphalt'||surf==='concrete'&&(st==='viet'||st==='desert'||st==='ww2')){const modern=st!=='ww2';const rw=(spec.rw||'36/18').split('/');
    for(const e of[1,-1]){const z0=e*(L/2-6);if(modern){for(let i=0;i<12;i++){const x=(i<6?-1:1)*(4+(i%6)*3);box(1.8,.1,30,wh,g,x,y0+.09,z0-e*15)}
        box(W-2,.1,1.5,wh,g,0,y0+.09,z0+e*2);for(const dz of[150,300])for(const sx of[-1,1])box(3,.1,22,wh,g,sx*8,y0+.09,z0-e*dz)}
      const num=new THREE.Mesh(new THREE.PlaneGeometry(9,18),numTex(e>0?rw[0]:(rw[1]||rw[0])));num.rotation.set(-PI/2,0,e>0?0:PI);num.position.set(0,y0+.1,z0-e*(modern?48:20));g.add(num)}
    for(let z=-L/2+80;z<L/2-80;z+=60)box(.9,.1,36,wh,g,0,y0+.09,z);if(modern)for(const sx of[-1,1])box(.9,.1,L-10,wh,g,sx*(W/2-1.5),y0+.09,0);
    const lt=M(0xfff6d8,{r:.3,emissive:0x887744});for(let z=-L/2;z<=L/2;z+=60)for(const sx of[-1,1])box(.35,.4,.35,lt,g,sx*(W/2+1.5),y0+.2,z);
    for(let i=0;i<8;i++)box(.4,.4,.4,M(0x60e070,{emissive:0x206020}),g,-W/2+3+i*(W-6)/7,y0+.2,L/2+2)}
  // taxiway and apron
  const tx=W/2+55,ax=W/2+110;if(st!=='grass'&&st!=='snow'){strip(st==='ww2'?16:23,L*.9,tx,0,0,surf==='mesh'?'mesh':surf);for(const zz of[-L*.42,0,L*.42])strip(tx-W/2+6,st==='ww2'?16:23,(tx+W/2)/2,zz,0,surf==='mesh'?'mesh':surf);
    if(surf==='asphalt'||surf==='concrete')box(.4,.1,L*.9,yel,g,tx,y0+.09,0);
    if(st!=='alg')strip(130,320,ax+40,L/2-230,0,surf==='psp'?'psp':'concrete');}
  const bx=ax+130;   // the building line
  const half=(r,len,m2,x,z,ry)=>{const h=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,18,1,true,-PI/2,PI),m2);const o=grp();o.position.set(x,y0,z);o.rotation.y=ry||0;h.rotation.set(-PI/2,0,0);o.add(h);
    const e=new THREE.Mesh(new THREE.CircleGeometry(r,18,0,PI),m2);e.position.z=-len/2;o.add(e);g.add(o);return o};
  const tower=()=>{if(st==='jet'||st==='desert'||st==='viet'){const tw=grp();tw.position.set(bx-40,y0,L/2-420);g.add(tw);box(5,st==='viet'?14:20,5,st==='viet'?metal:conc,tw,0,(st==='viet'?14:20)/2,0);const hy=st==='viet'?14:20;
      const cab=new THREE.Mesh(new THREE.CylinderGeometry(4.6,3.8,3.4,8),glass);cab.position.y=hy+1.7;tw.add(cab);if(G.glass)G.glass.mesh(cab,{w:6,h:3.4});box(10,.4,10,conc,tw,0,hy+3.6,0);box(1,6,1,metal,tw,2,hy+6.5,2);box(12,4,12,conc,tw,0,2,8)}
    else if(st==='ww2'){const tw=grp();tw.position.set(bx-30,y0,L/2-380);g.add(tw);box(14,7,9,rend,tw,0,3.5,0);for(let i=0;i<5;i++)for(const yy of[5.2,2]){const w=box(1.8,1.6,.1,glass,tw,-5+i*2.5,yy,4.55);if(G.glass&&w&&w.isMesh)G.glass.mesh(w,{w:1.8,h:1.6})}box(14.6,.3,10,rend,tw,0,7.1,.3);
      for(let i=0;i<14;i++)box(.06,1,.06,blk,tw,-7+i,7.7,5.2);box(4,2.2,4,rend,tw,0,8.3,-2);for(let i=0;i<4;i++)for(let k=0;k<4;k++)box(3,.05,3,(i+k)%2?wh:blk,tw,-20+i*3,.05,6+k*3)}
    else{const h=grp();h.position.set(W/2+30,y0,60);g.add(h);box(6,3,4,wood,h,0,1.5,0);box(6.6,.2,4.6,M(0x3a2a1a),h,0,3.1,0)}};
  tower();
  // hangars and shelters
  if(st==='grass'||st==='snow'){for(let i=0;i<3;i++){const h=grp();h.position.set(W*.5+26,y0,-60+i*34);g.add(h);const ar=new THREE.Mesh(new THREE.CylinderGeometry(9,9,22,16,1,true,0,PI),canvas);ar.rotation.set(PI/2,0,PI/2);h.add(ar);
      const back=new THREE.Mesh(new THREE.CircleGeometry(9,16,0,PI),canvas);back.position.z=-11;h.add(back);for(let k=-1;k<=1;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(9,.12,4,16,PI),wood);r.position.z=k*10.5;h.add(r)}h.rotation.y=-PI/2}}
  if(st==='ww2'){for(let i=0;i<2;i++){const h=grp();h.position.set(bx+20,y0,L/2-180-i*95);g.add(h);box(36,11,72,dkm,h,0,5.5,0);const rf=box(37,.4,73,dkm,h,0,13,0);rf.scale.x=1;for(const s of[-1,1]){const r=box(19.5,.4,73,dkm,h,s*9.2,12.2,0);r.rotation.z=s*-.22}box(30,9.5,.3,M(0x2a2c28,{m:.4}),h,0,4.8,36.1)}
    for(let i=0;i<8;i++){const o=half(2.8,11,dkm,bx+80+(i%4)*9,L/2-120-Math.floor(i/4)*22,0);o.position.y=y0}
    for(let i=0;i<6;i++){const px=-W/2-60-(i%2)*40,pz=-L*.3+i*L*.12;for(const s of[-1,1])box(1.6,2.6,14,sand,g,px+s*9,y0+1.3,pz);box(18,2.6,1.6,sand,g,px,y0+1.3,pz-7)}}
  if(st==='jet'||st==='desert'){for(let i=0;i<8;i++){const sx=i<4?-1:1,px=sx<0?-W/2-120:bx+60,pz=-L*.35+(i%4)*L*.2;const o=half(9,32,conc,px,pz,sx<0?PI/2:-PI/2);o.position.y=y0;}
    {const h=grp();h.position.set(bx+30,y0,L/2-250);g.add(h);const ar=new THREE.Mesh(new THREE.CylinderGeometry(22,22,70,24,1,true,0,PI),dry?M(0xb8ae98,{map:A.tex.metal,r:.6}):metal);ar.rotation.set(PI/2,0,PI/2);ar.position.y=0;h.add(ar);h.rotation.y=PI/2}
    for(let i=0;i<4;i++)cyl(7,7,9,M(0xc8c8c0,{r:.5,m:.3}),g,bx+120,y0+4.5,L/2-600-i*18,20)}
  if(st==='viet'){for(let i=0;i<10;i++){const px=i<5?-W/2-70:bx-10,pz=-L*.35+(i%5)*L*.16;for(const s of[-1,1])box(1.2,4,18,M(0x6a6e62,{map:A.tex.metal,m:.4,r:.6}),g,px+s*10,y0+2,pz);box(21,4,1.2,M(0x6a6e62,{map:A.tex.metal,m:.4,r:.6}),g,px,y0+2,pz-9)}
    for(let i=0;i<4;i++){const o=half(8,24,metal,bx+50,L/2-200-i*40,-PI/2);o.position.y=y0}for(let i=0;i<6;i++)box(6,2.2,6,sand,g,bx+90+(i%3)*12,y0+1.1,L/2-120-Math.floor(i/3)*14)}
  if(st==='psp'){for(let i=0;i<10;i++){const o=half(3.2,14,M(0x6a6c62,{map:A.tex.metal,m:.35,r:.6}),bx+30+(i%5)*10,L/2-140-Math.floor(i/5)*24,0);o.position.y=y0}
    for(let i=0;i<8;i++){const px=(i%2?-1:1)*(W/2+40),pz=-L*.35+Math.floor(i/2)*L*.2;for(const s of[-1,1])box(2.4,2.4,14,sand,g,px+s*9,y0+1.2,pz);box(20,2.4,2.4,sand,g,px,y0+1.2,pz-7)}}
  if(st==='alg'||st==='psp'||st==='grass'||st==='snow'||st==='desert'){const n=st==='alg'?18:8;for(let i=0;i<n;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(3.4,3.6,4),st==='alg'?olive:canvas);t.position.set(W/2+70+(i%6)*9,y0+1.8,L/2-90-Math.floor(i/6)*12);t.rotation.y=PI/4;g.add(t)}
    for(let i=0;i<3;i++){const px=-W/2-35,pz=-L*.25+i*L*.25;const r=new THREE.Mesh(new THREE.TorusGeometry(4,1,6,16),sand);r.rotation.x=PI/2;r.position.set(px,y0+.6,pz);g.add(r);cyl(.18,.18,3.2,blk,g,px,y0+2,pz,6).rotation.x=-.6}}
  // windsock, fuel drums, a bowser, the road in
  {const pole=box(.15,8,.15,wood,g,-W*.5-12,y0+4,L*.25);const sock=new THREE.Mesh(new THREE.CylinderGeometry(.5,.18,3,10,1,true),M(0xe06a20,{r:.8,side:DS}));sock.rotation.z=PI/2;sock.position.set(-W*.5-10.4,y0+7.6,L*.25);g.add(sock)}
  for(let i=0;i<12;i++)cyl(.3,.3,.9,M(i%2?0x5a3a2a:0x3a4a3a,{m:.4,r:.6}),g,W/2+14+(i%4)*.7,y0+.45,L/2-40+Math.floor(i/4)*.7,10);
  if(st!=='grass'&&st!=='snow'){const tr=grp();tr.position.set(W/2+24,y0,L/2-70);g.add(tr);box(2.4,1.6,6,M(st==='desert'?0xb8a478:0x4a5236,{map:A.tex.metal,r:.6}),tr,0,1.4,0);cylZ(1,1,4,M(st==='desert'?0xb8a478:0x4a5236,{r:.5,m:.3}),tr,0,1.8,-.6,12);for(const sx of[-1,1])for(const zz of[-2,2])cylX(.45,.45,.3,blk,tr,sx*1.1,.45,zz,10)}
  // trees, palms or nothing: what grew round this field
  if(!dry||trop){const N=trop?420:snow?520:480,tr=new THREE.InstancedMesh(trop?new THREE.ConeGeometry(3,1.2,7):new THREE.IcosahedronGeometry(1,1),M(snow?0x2a3d2c:trop?0x3f6a2a:0x3d5428,{r:.9}),N),tk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.26,1,6),M(0x4a3626,{r:.9}),N),mm=new THREE.Matrix4(),qq=new THREE.Quaternion();let ni=0;
    for(let t=0;t<6000&&ni<N;t++){const x=rand(-SZ/2,SZ/2),z=rand(-SZ/2,SZ/2),y=hf(x,z);if(y<G.SEA+3)continue;const dx=Math.max(Math.abs(x)-hw,0),dz=Math.max(Math.abs(z)-hl,0),d=Math.hypot(dx,dz);if(d<14)continue;
      const hedge=d<40&&Math.random()<.5,wd=nz(x*1.7,z*1.7)>.55;if(!hedge&&!wd&&Math.random()>.12)continue;const s2=rand(2.2,4.6);
      if(trop){mm.compose(new V3(x,y-top+s2*2.6,z),qq,new V3(s2*.7,s2*.5,s2*.7));tr.setMatrixAt(ni,mm);mm.compose(new V3(x,y-top+s2*1.3,z),qq,new V3(.9,s2*2.6,.9))}
      else if(snow){mm.compose(new V3(x,y-top+s2*1.6,z),qq,new V3(s2*.6,s2*1.8,s2*.6));tr.setMatrixAt(ni,mm);mm.compose(new V3(x,y-top+s2*.5,z),qq,new V3(1,s2,1))}
      else{mm.compose(new V3(x,y-top+s2*1.4,z),qq,new V3(s2,s2*1.25,s2));tr.setMatrixAt(ni,mm);mm.compose(new V3(x,y-top+s2*.6,z),qq,new V3(1,s2*1.3,1))}tk.setMatrixAt(ni,mm);ni++}
    tr.count=tk.count=ni;tr.position.y=tk.position.y=top;tr.castShadow=true;g.add(tr);g.add(tk)}
  g.traverse(o=>{if(o.isMesh){if(!o.material.transparent)o.castShadow=true;o.receiveShadow=true}});
  return{g,C:{L,W,dh:top},L,W,deckY:top,radar:null,radar2:null,crew:[],jbd:null,escorts:[],launch:[],choice:[],field:true,spec,SZ,hf,inland}}
function carrierModel(era,lite){if(era===4)return airfieldModel(null,null);const C=CARR[era]||CARR[5],g=grp(),hull=M(C.col,{r:.7,map:A.tex.metal}),hullD=M(new THREE.Color(C.col).multiplyScalar(.7).getHex(),{r:.75,map:A.tex.metal}),
    wh=M(0xd8d8d0,{r:.8}),dk=M(0x1c1d1f,{r:.6}),glass=M(0x1a2a36,{r:.08,m:.7}),net=M(0x2a2a26,{r:.9,transparent:true,opacity:.75});
  const L=C.L,W=C.W,dh=C.dh-G.SEA,base=G.SEA,top=base+dh;
  // hull: flared, tapered bow and rounded stern, overhanging deck, hangar openings and sponsons
  const hw=W*.42,s=new THREE.Shape();s.moveTo(-hw,L*.48);s.lineTo(hw,L*.48);s.lineTo(hw,-L*.28);s.bezierCurveTo(hw*.9,-L*.44,hw*.3,-L*.53,0,-L*.56);s.bezierCurveTo(-hw*.3,-L*.53,-hw*.9,-L*.44,-hw,-L*.28);s.lineTo(-hw,L*.48);
  const hg=new THREE.ExtrudeGeometry(s,{depth:dh+6-2.5,bevelEnabled:true,bevelThickness:2.5,bevelSize:W*.06,bevelSegments:3});hg.rotateX(-PI/2);A.mesh(hg,hull,g,0,base-6,0);
  box(W*.88,1.0,L*.95,M(0x5a2a24,{r:.8}),g,0,base-.2,0);box(W*.9,.25,L*.95,M(0x1e1e1e,{r:.8}),g,0,base+.45,0);
  const deckGeo=new THREE.PlaneGeometry(W,L);deckGeo.rotateX(-PI/2);const deckM=new THREE.MeshStandardMaterial({map:deckTex(era,L,W),roughness:.93,metalness:era===4?0:.15});const dm=new THREE.Mesh(deckGeo,deckM);dm.position.y=top+.02;g.add(dm);
  box(W,1.1,L,hullD,g,0,top-.55,0);
  if(era>=5){for(const sd of[-1,1]){for(let i=0;i<5;i++){const z=-L*.3+i*L*.15;box(.2,3.2,7,dk,g,sd*(hw+W*.06+.05),top-4.2,z)}
      box(2.4,.15,L*.8,net,g,sd*(W/2+1.1),top-.6,0);box(.1,.6,L*.8,dk,g,sd*(W/2+2.2),top-.35,0)}
    for(const[x,z,w,l]of[[W*.45,L*.25,5,22],[-W*.45,-L*.05,5,18],[W*.45,-L*.3,5,14]])box(w,2.5,l,hullD,g,x,top-2.3,z);
    if(era===6){const hn=new THREE.Mesh(new THREE.PlaneGeometry(8,5),new THREE.MeshStandardMaterial({map:textTex('08',256,160),transparent:true,roughness:.8}));for(const sd of[-1,1]){const m=hn.clone();m.position.set(sd*(hw+W*.065),top-6,-L*.38);m.rotation.y=sd*PI/2;g.add(m)}}}
  else{for(const sd of[-1,1])box(.3,.6,L*.92,hullD,g,sd*(W/2-.1),top+.3,0)}
  // island superstructure: tiers, bridge windows, mast, rotating radars, funnel for the WWII carrier
  let radar=null,radar2=null;
  if(C.isl){const ix=W/2-3.5,iz=-L*.08,il=L*.18;box(5.5,9,il,hull,g,ix,top+4.5,iz);box(5,4,il*.75,hull,g,ix,top+10.5,iz-il*.08);box(4.6,3,il*.5,hull,g,ix,top+14,iz-il*.15);
    box(5.62,.9,il*.75+.1,glass,g,ix,top+11.4,iz-il*.08);box(4.72,.8,il*.5+.1,glass,g,ix,top+14.6,iz-il*.15);box(5.2,.3,il*.55,hullD,g,ix,top+15.6,iz-il*.15);
    for(let i=0;i<3;i++)box(5.55,.12,il*.95,hullD,g,ix,top+2+i*2.6,iz);
    const mast=grp();mast.position.set(ix,top+15.7,iz-il*.15);g.add(mast);cyl(.3,.45,12,dk,mast,0,6,0,8);box(5,.2,.3,dk,mast,0,9,0);box(3,.2,.3,dk,mast,0,11.2,0);cyl(.05,.05,4,dk,mast,0,14,0,4);
    radar=grp();radar.position.set(0,12.4,0);mast.add(radar);box(5,1.6,.15,M(0x2a2c2e,{m:.5,r:.5}),radar,0,0,.3);box(.3,.3,.6,dk,radar,0,-.6,0);
    if(era===6){radar2=grp();radar2.position.set(0,3,-il*.4);mast.add(radar2);const dish=new THREE.Mesh(new THREE.SphereGeometry(1.2,12,8,0,PI*2,0,PI*.35),M(0xd8d8d0,{r:.5}));dish.rotation.x=-PI/2;radar2.add(dish);
      const tt=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.8),new THREE.MeshStandardMaterial({map:textTex('08',256,160),transparent:true,roughness:.8}));tt.position.set(ix-2.78,top+7,iz+il*.2);tt.rotation.y=-PI/2;g.add(tt)}
    if(era===5){const fn=cyl(1.8,2.1,8,hullD,g,ix,top+13,iz+il*.32,14);fn.rotation.z=.12;cyl(1.6,1.6,.2,dk,g,ix+.5,top+17.05,iz+il*.32,14).rotation.z=.12}
    else{box(3.5,2.5,4,hullD,g,ix,top+16.8,iz+il*.22);cyl(.9,.9,1.2,dk,g,ix,top+18.6,iz+il*.22,10)}}
  else{box(5,3,6,hull,g,W/2-2,top+1.5,-L*.36);box(5,.4,6.4,hullD,g,W/2-2,top+3.1,-L*.36);cyl(.15,.2,9,dk,g,W/2-2,top+7,-L*.36,6);box(3,.12,.12,dk,g,W/2-2,top+9.5,-L*.36)}
  // jet blast deflectors and catapult shuttles (jet era), arresting wires
  const jbd=[];if(era===6){const cx=-W*.34,cz=-L*.08;const pv=grp();pv.position.set(cx,top,cz+12);g.add(pv);const panel=box(11,3.6,.3,M(0x5a5e62,{map:A.tex.metal,r:.6,m:.4}),pv,0,1.8,0);pv.rotation.x=0;jbd.push(pv);
    box(.5,.25,1.2,M(0x9a9a92,{m:.8,r:.3}),g,cx,top+.12,cz);for(let i=0;i<4;i++)box(W*.4,.08,.08,dk,g,-W*.12,top+.08,L*.22+i*5)}
  // the details that make her read as a real carrier
  {const gun=M(0x5a6066,{map:A.tex.metal,r:.55,m:.4}),wht=M(0xe4e4dc,{r:.45}),blk=M(0x18191a,{r:.6}),dkd=M(era===6?0x3b3e42:0x4a4d50,{r:.9,map:A.tex.concrete});
    // anchors and hawse pipes, a row of scuttles down each side
    for(const sd of[-1,1]){box(.3,1.6,1.4,blk,g,sd*(hw*.78),top-5,-L*.44);for(let i=0;i<26;i++)box(.12,.5,.5,blk,g,sd*(hw+W*.06+.02),top-8.5,-L*.4+i*L*.032)}
    if(era===6){
      // the angled landing deck sponson out to port, the deck-edge elevators, CIWS and Sea Sparrow, the LSO platform
      const sp=box(W*.32,1,L*.46,dkd,g,-W/2-W*.1,top-.5,L*.12);sp.rotation.y=-.14;box(W*.3,2.6,L*.42,hullD,g,-W/2-W*.08,top-2.3,L*.12).rotation.y=-.14;
      for(const[sd,z]of[[1,-L*.2],[1,-L*.06],[1,L*.26],[-1,L*.3]]){box(14,.5,17,dkd,g,sd*(W/2+7.2),top-.25,z);box(14,1.8,.3,hullD,g,sd*(W/2+7.2),top-1.2,z-8.5)}
      for(const[x,z]of[[W*.48,-L*.47],[-W*.5,-L*.44],[W*.5,L*.44],[-W*.55,L*.46]]){const cw=grp();cw.position.set(x,top-1.5,z);g.add(cw);cyl(1.2,1.4,1.2,gun,cw,0,.6,0,12);cyl(.9,.9,1.4,wht,cw,0,1.9,0,12);
        const dm=new THREE.Mesh(new THREE.SphereGeometry(.9,12,8,0,PI*2,0,PI/2),wht);dm.position.y=2.6;cw.add(dm);cylZ(.12,.12,2.2,blk,cw,0,1.6,-1.6,8)}
      for(const[x,z]of[[W*.46,L*.47],[-W*.42,-L*.47]]){box(2.4,1.8,3.6,wht,g,x,top+.2,z);for(let i=0;i<8;i++)box(.5,.5,.1,blk,g,x-.9+(i%4)*.6,top+.4+Math.floor(i/4)*.6,z-1.85)}
      box(3,.3,3,dkd,g,-W/2-W*.2,top-.4,L*.4);box(3,1,.1,blk,g,-W/2-W*.2,top+.1,L*.4+1.5);
      // a lattice of antennas aft of the island and the boat bays
      for(const sd of[-1,1])box(.2,3,8,blk,g,sd*(hw+W*.065),top-9,L*.36)}
    else if(era===5){
      // Essex-class: twin 5-inch/38 turrets fore and aft of the island, single 5-inch on the port quarter, 40 mm quad Bofors tubs down the galleries
      const tur=(x,z,ry)=>{const t=grp();t.position.set(x,top,z);t.rotation.y=ry;g.add(t);box(4.2,2.2,5.2,gun,t,0,1.1,0);box(4.4,.3,5.6,gun,t,0,2.25,-.2);for(const sx of[-.7,.7])cylZ(.16,.2,6.5,gun,t,sx,1.4,-5.2,8);return t};
      const ix=W/2-3.5;tur(ix,-L*.08-L*.13,0);tur(ix,-L*.08-L*.2,0);tur(ix,-L*.08+L*.13,PI);tur(ix,-L*.08+L*.2,PI);
      const bof=(x,z)=>{const t=grp();t.position.set(x,top-2.4,z);g.add(t);const ring=new THREE.Mesh(new THREE.CylinderGeometry(2,2,1.4,16,1,true),gun);ring.position.y=.7;t.add(ring);box(1.4,.8,1.4,gun,t,0,.9,0);for(let k=0;k<4;k++){const b=cylZ(.07,.07,3,blk,t,-.45+k*.3,1.5,-1.4,6);b.rotation.x=PI/2-.45}};
      for(const sd of[-1,1])for(let i=0;i<4;i++)bof(sd*(hw+W*.11),-L*.36+i*L*.22);bof(0,-L*.52);bof(0,L*.5);
      // wooden flight deck planks show through the deck blue; the forward and aft round-downs
      for(const z of[-L/2+1,L/2-1])box(W*.96,.35,2,dkd,g,0,top-.2,z)}}
  // the wake behind the stern and the bow wave
  const fm=new THREE.MeshBasicMaterial({map:foamTex(),transparent:true,depthWrite:false});const wk=new THREE.Mesh(new THREE.PlaneGeometry(W*1.6,L*2.4),fm);wk.rotation.x=-PI/2;wk.position.set(0,base+.12,L*.5+L*1.2);g.add(wk);
  for(const sd of[-1,1]){const bw=new THREE.Mesh(new THREE.PlaneGeometry(8,L*.7),fm);bw.rotation.x=-PI/2;bw.rotation.z=sd*.25;bw.position.set(sd*(hw+3),base+.13,-L*.2);g.add(bw)}
  // deck crew in their jersey colours
  const crewM=[],jersey=[[0xe8c820,'dir'],[0x2f8a3a,'cat'],[0x6a3aa0,'fuel'],[0xc8281e,'ord'],[0xe8e8e8,'safe'],[0x6a4a2a,'chock'],[0x2a4ab0,'tow']];
  const N=lite?0:era===6?14:era===5?10:6;for(let i=0;i<N;i++){const j=era===4?[0x5a5a48,'deck']:jersey[i%jersey.length];crewM.push(deckCrew(g,rand(-W*.35,W*.3),top,rand(-L*.3,L*.4),rand(0,6),j[0],j[1]))}
  g.traverse(c=>{if(c.isMesh&&!c.material.transparent){c.castShadow=true;c.receiveShadow=true}});
  return{g,C,L,W,deckY:top,radar,radar2,crew:crewM,jbd,escorts:[],launch:[],choice:[]}}
let CV=null,CI=null,CW=null;
const DECKSPOT=[[-.13,.34,'dir'],[.2,.36,'safe'],[-.22,.45,'chock'],[.24,.44,'fuel'],[-.12,-.12,'cat'],[-.1,-.04,'cat'],[.25,.08,'ord'],[.3,.2,'tow'],[.24,-.3,'ord'],[.26,-.4,'safe'],[-.24,.25,'fuel'],[.22,.28,'dir'],[.28,-.15,'chock'],[-.25,.4,'tow']];
const JCOL={dir:0xe8c820,cat:0x2f8a3a,fuel:0x6a3aa0,ord:0xc8281e,safe:0xe8e8e8,chock:0x6a4a2a,tow:0x2a4ab0};
function setupDeck(era){const c=CV,type=['','','','','biplane','fighter','jet'][era],set=type==='jet'?jetSet()[0]:[null],L=c.L,W=c.W;
  const mk=v=>{const m=X.plane(type,v,0);if(!m.marked)teamMark(m.g,type,0);m.g.rotation.order='YXZ';const gg=deckGear(m,type);c.g.add(m.g);return{m,gg}};
  // aircraft you can choose from, parked on the starboard side aft of the island
  const nC=era===6?4:3;for(let i=0;i<nC;i++){const v=set[i%set.length],{m}=mk(v),px=W/2-(era===6?7:era===5?6:5),pz=era===4?-L*.05-i*13:12+i*(era===6?17:13);
    let ppx=px,ppz=pz,ry=PI*1.2;if(c.field&&era>4){ppx=W/2+14;ppz=L/2-70-i*24;ry=-PI*.62}m.g.position.set(ppx,c.deckY+GEARH[type],ppz);m.g.rotation.set(-PITCH0[type],ry,0);c.choice.push({m,v,lx:ppx,lz:ppz})}
  // the launch queue on the port bow
  const lx=-W*(era===6?.34:.3),sz0=-L*(era===6?.08:era===5?.05:.1),sp=era===6?20:15;c.lane={lx,sz0,sp};c.lt=2.5;
  for(let i=0;i<(era===6?4:3);i++){const v=set[(i+1)%set.length],{m,gg}=mk(v);m.g.position.set(lx,c.deckY+GEARH[type],sz0+i*sp);m.g.rotation.set(-PITCH0[type],PI,0);
    let flame=null;
    c.launch.push({m,gg,flame,type,v,x:lx,z:sz0+i*sp,y:c.deckY+GEARH[type],spd:0,st:'wait',t:0,pitch:PITCH0[type],yaw:PI,climb:0,sl:null})}
  // crew in jersey colours at their stations
  const N=era===6?14:era===5?10:6;for(let i=0;i<N;i++){const[fx,fz,role]=DECKSPOT[i];c.crew.push(deckCrew(c.g,c.field?(fx>0?W/2+rand(4,22):-W/2-rand(4,14)):fx*W,c.deckY,c.field?L/2-rand(20,140):fz*L,rand(0,6),c.field?[0x4a5040,0x3a4a5a,0x6a6a5a][i%3]:era===4?0x5a5a48:JCOL[role],role))}
  // escort ships
  if(!c.field)buildFleet(c,era)}
function deckUpdate(dt){const c=CV;if(!c)return;canopyVis();clearDeck(dt);fleetTick(dt);if(PL)ladAnim(PL,dt);if(PL&&PL.landed&&PL.m.fx)plAnim(PL,dt);const era=G.war.era,ox=c.g.position.x,oz=c.g.position.z;c.t=(c.t||0)+dt;
  if(c.radar)c.radar.rotation.y+=dt*1.7;if(c.radar2)c.radar2.rotation.y-=dt*.8;
  for(const u of c.crew){const J=u.J,a=Math.sin(c.t*2.6+u.ph);if(u.role==='dir'){if(J.rsh)J.rsh.rotation.z=-1.4-a*.6;if(J.lsh)J.lsh.rotation.z=1.4-a*.6}else if(u.role==='cat'){if(J.rsh)J.rsh.rotation.z=-1.1-Math.max(0,a)*.9}}
  const ln=c.lane,vmax=c.launch[0]?(c.launch[0].type==='jet'?160:c.launch[0].type==='fighter'?110:50):100;let rank=0;c.lt-=dt;
  for(const p of c.launch){if(p.st==='gone')continue;const m=p.m;if(m.prop)m.prop.rotation.z+=dt*(p.st==='wait'?18:60);
    if(p.st==='wait'){const tz=ln.sz0+rank*ln.sp;p.z=Math.max(tz,p.z-dt*3.5);if(rank===0&&p.z<=tz+.05&&c.lt<=0){p.st='hold';p.t=0}rank++}
    else if(p.st==='hold'){p.t+=dt;if(!p.sl&&AU.loop){p.sl=AU.loop(p.type==='jet'?'jet':'plane')}if(p.flame)p.flame.material.opacity=Math.min(.8,p.t*.6);
      if(era===6&&Math.random()<dt*14)G.smoke(ox+p.x+rand(-.4,.4),c.deckY+.3,oz+p.z+rand(-6,2),{s:.6,life:1.6,vy:.8});
      if(p.t>(era===6?2.2:1.2)){p.st='roll';p.t=0;c.lt=era===6?7:9;if(AU.boom&&era===6)AU.boom(ox+p.x,c.deckY,oz+p.z,.25)}}
    else if(p.st==='roll'){p.t+=dt;const acc=era===6?44:era===5?9:6;p.spd+=acc*dt;p.z-=p.spd*dt;
      if(era===6&&p.z>-c.L/2&&Math.random()<dt*20)G.smoke(ox+p.x,c.deckY+.3,oz+p.z+3,{s:.8,life:1.4,vy:.5});
      const vlo=era===6?68:era===5?40:22;if(p.z<-c.L/2||((era<6||c.field)&&p.spd>vlo)){p.st='fly';p.t=0}}
    else if(p.st==='fly'){p.t+=dt;p.spd=Math.min(vmax,p.spd+dt*(era===6?14:5));p.pitch=lerp(p.pitch,-.2,Math.min(1,dt*1.2));p.climb=lerp(p.climb,.17,dt*.8);p.y+=p.spd*p.climb*dt;
      if(p.t>3)p.yaw+=dt*.08;p.x+=Math.sin(p.yaw)*p.spd*dt;if(p.t>1.4&&p.gg)p.gg.visible=false;p.roll=lerp(p.roll||0,p.t>3?.35:0,dt);
      if(p.t>25){c.g.remove(m.g);if(p.sl)p.sl.stop();p.sl=null;p.st='gone';continue}}
    if(p.st==='fly'){p.z+=Math.cos(p.yaw)*p.spd*dt}
    m.g.position.set(p.x,p.y,p.z);m.g.rotation.set(-p.pitch,p.yaw,p.roll||0);X.animPlane(m,dt,{ab:p.st==='wait'?0:p.st==='fly'&&p.t>6?.35:1,pitch:p.st==='fly'&&p.t<3?-.8:0,roll:p.st==='fly'&&p.t>3?.5:0});
    if(p.sl)p.sl.set(ox+p.x,p.y,oz+p.z,p.st==='wait'?.2:1,1)}}
function nearChoice(){if(!CV||P.ride||!PL)return null;let b=null,bd=12;for(const c of CV.choice){const d=Math.hypot(P.x-(CV.g.position.x+c.lx),P.z-(CV.g.position.z+c.lz));if(d<bd&&c.v&&c.v!==PL.v){bd=d;b=c}}return b}
function placeOnDeck(o,era){o.eng=0;o.engT=0;o.aiStartT=0;setTimeout(()=>{o.g.updateMatrixWorld(true);const lp=o.g.worldToLocal(new V3(P.x,P.y+1,P.z));buildLadder(o,lp.x<0?-1:1)},0);const cx=CV.g.position.x,cz=CV.g.position.z;o.landed=true;o.crashed=false;o.gear=o.gearT=1;if(o.gearG)setGear(o);o.spd=0;o.thr=0;o.autoB=true;o.yaw=PI;o.x=cx;o.z=cz+CV.L/2-(era===4?22:30);o.y=CV.deckY+GEARH[o.type];
  o.q.setFromEuler(new THREE.Euler(-PITCH0[o.type],PI,0,'YXZ'));o.w.set(0,0,0);derive(o);o.aY=PI;o.aP=0;flyPoseQ(o);if(o.sl)o.sl.set(o.x,o.y,o.z,.2,1)}
function swapTo(c){if(CV.swapping)return;CV.swapping={t:0,c};AU.mech&&AU.mech('lever');AU.rustle&&AU.rustle();capSet('Swapping jets','The handlers tow your '+PL.C.name+' off the spot and bring the '+JETV[c.v].name+' up.')}
function swapTick(dt){const S=CV&&CV.swapping;if(!S)return;S.t+=dt;const U=G.U&&G.U.fade;if(U)U.value=S.t<.45?S.t/.45:S.t<.9?1:Math.max(0,1-(S.t-.9)/.45);
  if(S.t>=.45&&!S.done){S.done=1;const c=S.c,old=PL,ov=old.v;if(old.sl)old.sl.stop();if(old.lad)old.lad.g.parent&&old.lad.g.parent.remove(old.lad.g);old.g.parent&&old.g.parent.remove(old.g);
    PL=makeJet(null,{x:G._spX},c.v);PL.alive=true;placeOnDeck(PL,G.war.era);if(PL.fig)crewStart(PL,'board');
    const pos=c.m.g.position.clone(),rot=c.m.g.rotation.clone();CV.g.remove(c.m.g);const m=X.plane('jet',ov,0);m.g.rotation.order='YXZ';deckGear(m,'jet');m.g.position.copy(pos);m.g.rotation.copy(rot);CV.g.add(m.g);c.m=m;c.v=ov;
    // you walk over with it: stand at its ladder side, facing the jet
    const sd=P.x>PL.x?1:-1;P.x=PL.x+sd*5.5;P.z=PL.z-2;P.y=CV.deckY;P.ground=P.y;P.vx=P.vz=0;P.yaw=Math.atan2(P.x-PL.x,P.z-PL.z);P.pitch=-.05;
    if(CI)CI.nearP=null;capSet('Your '+PL.C.name,'On the spot and ready. Press E to climb in.')}
  if(S.t>1.35){CV.swapping=null;if(U)U.value=0}}
function capSet(a,b){const ic=document.getElementById('icap');if(!ic)return;const q=ic.querySelector('b'),r=ic.querySelector('span');if(q)q.textContent=a;if(r)r.textContent=b;ic.className='show'}
function crewFinish(o){const f=o&&o.fig;if(!f||!o.bot)return;if(f.st==='board'||f.st==='seat'){if(o.lad&&o.lad.state!=='gone'){o.lad.state='gone';o.lad.g.visible=false}f.st='seat';f.root.position.copy(seatedRoot(f));f.root.rotation.set(0,0,0);poseSet(f,PS.sit);seatHelmet(f);if(f.helm)f.helm.position.y=0}}
function donFinish(){if(!DON)return;const D=DON;D.t=99;donTick(0)}
function carrierToAir(I,w){if(!CV)return;const o=PL;crewFinish(o);{const sm=document.querySelector('#icap small');if(sm)sm.innerHTML='<kbd>Space</kbd> to skip · move the mouse to look around'}
  if(!P.ride){boardPlane()}
  for(const p of CV.launch)if(p.sl){p.sl.stop();p.sl=null}G.world.remove(CV.g);G.carrier=null;CV=null;G.introPlay=false;G._intro=true;
  o.eng=1;o.engT=0;o.landed=false;o.crashed=false;o.x=G._spX;o.z=shoreZ(G._spX)+o.C.vmax*6;o.y=330;o.spd=o.C.vmax*.7;o.thr=.7;o.q.setFromAxisAngle(UPV,PI);o.w.set(0,0,0);o.autoB=false;
  derive(o);o.aim=new V3(0,0,1).applyQuaternion(o.q);o.aY=o.yaw;o.aP=o.pitch;if(o.type!=='biplane'){o.gearT=0}flyPoseQ(o);
  I.t=0;I.dur=6;I.fadeOut=-1;I.custom=dt=>{if(PL&&PL.kind==='jet')flyMove(PL,dt)};I.camFn=dt=>{if(PL&&PL.kind==='jet')flyCam(PL,dt)};I.finish=null;
  const c=FLCAP[w.era]||FLCAP[5];capSet(c[0],c[1])}
G.INTRO.carrier=function(I,E,w,sp){
  const field=w.inland||w.era===4,spec=field?(window.NMLBASES&&NMLBASES.base(w))||{n:'Airfield',s:'grass',d:''}:null;if(spec&&w.era===4&&spec.s!=='grass'&&spec.s!=='snow')spec.s='grass';if(spec&&w.era>=5&&(spec.s==='grass'))spec.s=w.era>=6?'jet':'ww2';
  let cx=sp.x,cz;if(field&&w.inland){const sz=Math.ceil(((AFS[spec.s]||AFS.grass).L+1400)/100)*100;cz=1300+sz/2-150}else cz=shoreZ(sp.x)+(w.era===4?1600:2400);
  CV=field?airfieldModel(spec,w,cx,cz):carrierModel(w.era);CI=I;CW=w;G._spX=sp.x;CV.g.position.set(cx,0,cz);G.world.add(CV.g);
  G.carrier={x:cx,z:cz,hw:CV.W/2,hl:CV.L/2,dh:CV.deckY,fh:CV.hf?((x,z)=>Math.abs(x)<CV.SZ/2&&Math.abs(z)<CV.SZ/2?CV.hf(x,z):null):null};setupDeck(w.era);
  const o=PL;placeOnDeck(o,w.era);if(o.fig)crewStart(o,'board');
  P.ride=null;P.off=false;P.alive=true;P.x=cx+CV.W/2-(CV.field?(w.era===4?4:-12):8);P.z=o.z-(CV.field&&w.era>4?26:34);P.y=CV.deckY;P.ground=P.y;P.vx=P.vz=P.vy=0;P.yaw=Math.atan2(P.x-o.x,P.z-o.z);P.pitch=-.05;P.lx=null;P.state='ready';
  G.introPlay=true;G._intro=false;I.dur=1e9;let phase=0,airT=0;
  const yr=w.era===4?'The mechanics have the engine warm. ':'';
  const where=CV.field?CV.spec.n:'Aboard '+((window.NMLBASES&&NMLBASES.carrier(w))||'the carrier');G._base=where;
  I.cap=[where,CV.field?`${CV.spec.d}. ${yr}Walk to your plane at the end of the runway and press E to climb in.`:`${yr}Walk to your plane at the stern and press E to climb in.`];
  I.camFn=()=>{};
  const many=CV.choice.some(c=>c.v&&c.v!==PL.v);
  if(many)I.cap=[where,`Your ${PL.C.name} is ready ${CV.field?'on the runway':'at the stern'}. Walk up to any parked jet to fly that one instead, or go to yours and press E.`];
  {const sm=document.querySelector('#icap small');if(sm)sm.innerHTML='WASD to walk · E to climb in · no skipping on the deck'}
  I.custom=dt=>{if(!CV)return;if(!CV.swapping)G.updatePlayer(dt);deckUpdate(dt);swapTick(dt);if(!P.ride&&G.vm)G.vm.visible=false;
    if(phase===0&&!P.ride){const d=Math.hypot(P.x-PL.x,P.z-PL.z),near=d<12,ch=nearChoice(),key=near?'p':ch?ch.v:'';
      if(key!==I.nearP){I.nearP=key;if(near)capSet('Your '+PL.C.name,'Press E to climb in.');else if(ch)capSet(JETV[ch.v].name,'Press E to fly this one instead.');else capSet(G._base||'Aboard the carrier',`Walk to your ${PL.C.name} ${CV.field?'on the runway':'at the stern'} (${Math.round(d)} m)${many?' or to another jet':''} and press E.`)}}
    if(phase===0&&P.ride&&P.ride.obj===PL&&PL.cleared&&!PL.seq&&PL.eng>=1){phase=1;capSet('Ladder away — '+PL.C.name+' cleared for take-off',CV.field?(role(PL)==='wso'?'You are in the back seat. Your pilot rolls her down the runway and lifts off.':'Tower clears you. W for full throttle down the runway, pull the mouse up to rotate.'):role(PL)==='wso'?'You are in the back seat. Your pilot runs her down the deck and lifts off. Weapons are yours once you are clear of the ship.':'The director waves you forward. W for full throttle down the deck, pull the mouse up to lift off before the bow.')}
    if(phase===1&&!PL.landed){phase=2;airT=0;capSet('Airborne','Gear up with G. Heading for '+(G.war&&G.war.bn||'the battle')+'.')}
    if(phase===2){airT+=dt;if(airT>4.5||PL.y>CV.deckY+(CV.field?40:60)){G.U.fade.value=Math.min(1,(airT-3.8)/.7);if(airT>4.5)carrierToAir(I,w)}}
    if(PL&&PL.crashed&&CV){P.alive=true;P.hp=100;G.U.fade.value=1;carrierToAir(I,w)}};
  I.finish=()=>{if(CV)carrierToAir(I,w);crewFinish(PL);donFinish();if(PL&&PL.type==='jet'&&!PL.donned){PL.donned=1}if(PL){PL.masked=1;PL.eng=1}};
  if(G.vm)G.vm.visible=false};
// on the carrier deck the terrain height is the flight deck; walking past the bow edge rotates the plane into the air
const _H=G.H;G.H=function(x,z){const c=G.carrier;if(c){if(c.fh){const r=c.fh(x-c.x,z-c.z);if(r!=null)return r}else if(Math.abs(x-c.x)<c.hw&&Math.abs(z-c.z)<c.hl)return c.dh}return _H(x,z)};

/* ================= navy: gunboats you steer ================= */
const BOATN=['Trireme captain','War galley captain','Armed sloop captain','Steam gunboat captain','Motor gunboat captain','Torpedo boat captain','River patrol boat captain'];
const BOATD=['Row your trireme to the island and work the bow bolt-thrower while marines on deck shoot arrows ashore.','Row your galley to the island and work the bow springald while crossbowmen on deck shoot at the shore.',
  'Sail an armed sloop to the island and fire the bow cannon while your marines fire muskets from the rail.','Steam to the island and fire the bow gun while your crew fire rifles at the shore.',
  'Run your motor gunboat in to the island and work the deck gun while the crew fire rifles and a machine gun.','A fast torpedo boat. Close the island at speed and rake the shore with the machine guns.','A fast patrol boat. Run in close and hose the shoreline with the heavy machine gun.'];
const PILOTN=['','','','','Scout pilot','Fighter pilot','Jet fighter pilot'];
const CREWW=[{proj:'arrow',spd:55,dmg:70,cd:[2.4,3.6],spread:.028,range:120},{proj:'arrow',spd:70,dmg:90,cd:[4,5.5],spread:.02,range:140},
  {kind:'musket',spd:400,dmg:75,cd:[9,13],spread:.03,range:110,snd:'musket'},{kind:'breech',spd:420,dmg:65,cd:[2.5,4],spread:.014,range:220,snd:'breech'},
  {kind:'bolt',spd:740,dmg:60,cd:[1.6,2.6],spread:.012,range:280,snd:'bolt'},{kind:'mg',spd:790,dmg:32,cd:[.09,.11],burst:[8,14],bcd:[.8,1.6],spread:.03,range:320,snd:'mg'},
  {kind:'mg',spd:840,dmg:32,cd:[.08,.1],burst:[8,16],bcd:[.7,1.4],spread:.028,range:320,snd:'mg'}];
function gunboatModel(era){const m=gunboatBase(era);if(era>=2)boatKit(m,era);return m}
// the fittings that make a working boat: rails, ensign, life rings, fenders, anchor, navigation lights, radar and aerials, exhausts, a boot-top stripe
function boatKit(m,era){const g=m.g,L=m.L,B=m.Bm,dk=era===5?.85:era===6?.55:m.deck,bk=M(0x1c1c1c,{r:.7}),st=M(0x9a9c9e,{m:.7,r:.35}),wht=M(0xe8e6e0,{r:.6}),org=M(0xd8501e,{r:.6});
  const hb=B/2-.12;if(era>=3){box(B+.06,.22,L*.78,M(era===3?0x6a2a20:0x3a2a26,{r:.7}),g,0,m.draft+.06,-L*.02)}
  if(era>=3){const n=Math.floor(L*.7/1.5);for(const sd of[-1,1]){for(let i=0;i<=n;i++)box(.05,.75,.05,st,g,sd*hb,dk+.37,-L*.38+i*1.5);for(const y of[.4,.74])box(.03,.03,n*1.5,st,g,sd*hb,dk+y,-L*.38+n*.75)}}
  else for(const sd of[-1,1])box(.18,.25,L*.8,M(0x4a3626,{map:A.tex.wood}),g,sd*hb,dk+.5,0);
  // the ensign on the staff at the stern, the jack forward
  const fs=cyl(.03,.04,2.6,st,g,0,dk+1.3,-L*.47,6);const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.9,6,1),M(0x2546b0,{r:.8,side:THREE.DoubleSide}));fl.position.set(0,dk+2.1,-L*.47-.72);fl.rotation.y=PI/2;g.add(fl);m.flag=fl;
  box(.02,.3,1.4,wht,fl,0,0,0).position.set(0,0,.005);
  // life rings on the cabin sides, fenders over the side, the anchor at the bow
  for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.34,.08,6,14),org);r.position.set(sd*(hb-.05),dk+.95,-L*.12);r.rotation.y=PI/2;g.add(r);
    for(let i=0;i<3;i++){const f=cyl(.13,.13,.7,era>=4?bk:M(0x8a6a40,{map:A.tex.burlap}),g,sd*(hb+.12),dk-.35,-L*.25+i*L*.2,8)}}
  {const an=grp();an.position.set(B*.32,dk-.3,L*.42);g.add(an);box(.08,.8,.08,bk,an,0,0,0);box(.5,.08,.08,bk,an,0,-.38,0);box(.06,.6,.06,bk,an,0,.1,0).rotation.x=PI/2}
  if(era>=4){box(.08,.12,.2,M(0xff2a1a,{r:.3,em:0xc01000}),g,-hb+.02,dk+1.35,L*.02);box(.08,.12,.2,M(0x1aff4a,{r:.3,em:0x00a020}),g,hb-.02,dk+1.35,L*.02);
    for(const sd of[-.6,.6]){const e=cylZ(.1,.12,.5,bk,g,sd,m.draft+.4,-L*.5-.05,8)}}
  if(era===5){const ms=cyl(.08,.1,5,st,g,0,dk+2.6+2.5,-.5,6);box(1.6,.06,.06,st,g,0,dk+6.6,-.5);const rd=grp();rd.position.set(0,dk+7.2,-.5);g.add(rd);box(1.2,.35,.12,M(0x3a3c3e,{m:.5}),rd,0,0,0);m.radar=rd;
    for(let i=0;i<2;i++){const dc=cyl(.32,.32,.55,M(0x2a3028,{r:.6}),g,i?.8:-.8,dk+.3,-L*.44,10);dc.rotation.z=PI/2}
    for(let i=0;i<4;i++)box(.5,.35,.35,M(0x4a5236,{r:.7}),g,-1.6+i*.3,dk+.2,-L*.2)}
  if(era===6){const rd=grp();rd.position.set(0,dk+2.25,-1.4);g.add(rd);const dm=new THREE.Mesh(new THREE.SphereGeometry(.42,12,8,0,PI*2,0,PI/2),M(0xd8d8d0,{r:.5}));rd.add(dm);m.radar=null;
    for(const sd of[-1,1]){const w=cyl(.015,.03,4.5,bk,g,sd*1.1,dk+2.2+2,-2.6,4);w.rotation.x=-.25}
    for(const sd of[-1,1])box(.06,.9,1.8,M(0x4b5a3a,{map:A.tex.metal,m:.4}),g,sd*.9,dk+1.2,.2);
    for(let i=0;i<5;i++)box(.4,.3,.25,M(0x4a5236,{r:.7}),g,-.9+i*.45,dk+.15,-3.6)}
  if(era===3){m.funnel=[0,dk+6.2,1.2]}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true}})}
function gunboatBase(era){const D=THREE.DoubleSide;let g,L,Bm,deck,mz,crewP,eng;
  if(era<=1){const m=galleyModel('trireme');g=m.g;L=m.L;Bm=m.Bm;deck=m.deck;mz=[0,deck,L/2-3.2];crewP=[[1.1,0],[-1.1,-2],[1.1,-5],[-1.1,3]];return{g,L,Bm,deck,mz,crewP,oars:m.oars,vmax:5.5,turn:.42,draft:.35}}
  g=grp();const wd=M(0x5a4430,{map:A.tex.wood}),dk=M(0x7a6448,{map:A.tex.wood}),gr=M(era>=5?(era===6?0x4b5a3a:0x4a5a52):0x5c6268,{map:A.tex.metal,r:.6,m:.35}),bk=M(0x1e1e1e,{r:.8}),sail=M(0xe0d8c4,{map:A.tex.fabric,side:D});
  if(era===2){L=17;Bm=4.6;sprof([[-8.2,0],[7,0],[9.6,2.6],[-8.6,2.9]],Bm,wd,g,0,-1.2,0);deck=1.35;box(Bm-.4,.12,15,dk,g,0,deck,0);cyl(.18,.24,14,wd,g,0,deck+7,.8,8);box(7.5,6.5,.06,sail,g,0,deck+7,.4);
    const j=box(.06,6,5,sail,g,0,deck+4.6,5.6);j.rotation.x=.45;crewP=[[1.4,-1],[-1.4,-3],[1.4,-5]];return{g,L,Bm,deck,mz:[0,deck,6],crewP,vmax:6.5,turn:.36,draft:.6}}
  if(era===3){L=24;Bm=5.4;sprof([[-11.5,0],[10.5,0],[12.5,2.6],[-12,2.4]],Bm,bk,g,0,-1.3,0);deck=1.1;box(Bm-.4,.12,21,dk,g,0,deck,0);box(3.4,2.2,5,wd,g,0,deck+1.1,-2.5);cyl(.6,.6,5,bk,g,0,deck+3.6,1.2,12);cyl(.12,.15,11,bk,g,0,deck+5.5,4.5,8);
    crewP=[[1.8,-6],[-1.8,-7],[1.8,3],[-1.8,3.5]];return{g,L,Bm,deck,mz:[0,deck,8.4],crewP,vmax:8,turn:.34,draft:.7,eng:'truck'}}
  if(era===4){L=20;Bm=4.4;sprof([[-9.5,0],[8.6,0],[10.4,2.4],[-9.8,2.2]],Bm,gr,g,0,-1.2,0);deck=1.0;box(Bm-.4,.1,18,M(0x6a5a44,{map:A.tex.wood}),g,0,deck,0);box(2.6,1.8,3.2,gr,g,0,deck+.9,-1);box(2.4,.5,.06,M(0x2a3640,{r:.2,m:.5}),g,0,deck+1.5,.62);cyl(.1,.12,6,bk,g,0,deck+3,-1,6);
    crewP=[[1.5,-5],[-1.5,-6],[1.5,2.5]];return{g,L,Bm,deck,mz:[0,deck,6.8],crewP,vmax:12,turn:.42,draft:.6,eng:'truck'}}
  if(era===5){L=24;Bm=6;sprof([[-12,0],[10,0],[12.4,2.2],[-12,2.0]],Bm,gr,g,0,-1.2,0);deck=.85;box(Bm-.4,.1,22,M(0x5a5048,{map:A.tex.wood}),g,0,deck,0);box(3,1.7,4.2,gr,g,0,deck+.85,1);box(2.8,.5,.06,M(0x2a3640,{r:.2,m:.5}),g,0,deck+1.4,3.12);
    for(const s of[-1,1])cylZ(.28,.28,5.5,gr,g,s*2.4,deck+.45,-4,10);box(1.6,.9,1.6,gr,g,0,deck+.45,7.6);crewP=[[1.9,-7],[-1.9,-7],[1.9,-1.5]];return{g,L,Bm,deck:deck+.9,mz:[0,deck+.9,7.6],crewP:crewP.map(([x,z])=>[x,z,deck]),vmax:18,turn:.5,draft:.5,eng:'truck'}}
  L=10;Bm=3.6;sprof([[-4.8,0],[4,0],[5.2,1.5],[-4.9,1.4]],Bm,gr,g,0,-.7,0);deck=.55;box(Bm-.3,.08,9,M(0x3a3a34),g,0,deck,0);for(const s of[-1,1])box(.08,1.8,.08,bk,g,s*1.4,deck+.9,-1.2);box(3,.06,2.4,M(0x3a4a2a,{map:A.tex.fabric}),g,0,deck+1.8,-1.4);
  box(1.2,.9,.9,gr,g,0,deck+.45,3.6);crewP=[[1.2,-3.2],[-1.2,-3.2],[0,-.4]];return{g,L,Bm,deck:deck+.9,mz:[0,deck+.9,3.6],crewP:crewP.map(([x,z])=>[x,z,deck]),vmax:13,turn:.6,draft:.3,eng:'truck'}}
function coxModel(era){const b=lcvp(era>=6);return{g:b.g,ramp:b.ramp,L:b.L,Bm:b.Bm,deck:b.deck,mz:[.95,1.25,-4.1],crewP:[],vmax:era>=5?6:5,turn:.5,draft:.45,eng:'truck'}}
function coxLand(o){o.landed=1;o.lt=0;o.spd=0;AU.metal&&AU.metal(o.x,G.SEA,o.z);G.shake&&G.shake(.5);if(P.ride&&P.ride.obj===o.emp&&G.banner)G.banner('Beached!','Ramp going down…')}
function coxUnload(o){o.g.updateMatrixWorld(true);const n=o.pass?o.pass.length:0;
  (o.pass||[]).forEach((u,i)=>{const w=o.g.localToWorld(new V3(rand(-1.2,1.2),0,7+i*.5));u.root&&u.root.parent&&u.root.parent.remove(u.root);if(u.g&&u.g.parent)u.g.parent.remove(u.g);setTimeout(()=>G.spawn(0,'rifle',w.x,w.z,{dressDiv:G.div||null}),i*180)});o.pass=[];
  if(P.ride&&P.ride.obj===o.emp){const w=o.g.localToWorld(new V3(0,0,6.6));P.ride=null;P.off=false;P.state='ready';P.x=w.x;P.z=w.z;P.y=Math.max(G.SEA-1.2,G.H(w.x,w.z));P.vx=P.vz=P.vy=0;P.yaw=o.yaw+PI;P.pitch=0;P.lx=null;G.equip(0);
    G.banner&&G.banner('Ramp down!','Go, go, go! Your '+n+' men are off. Get up the beach and into cover.')}}
function makeGunboat(d,sp){const era=G.war.era,m=d&&d.cox?coxModel(era):gunboatModel(era);m.g.rotation.order='YXZ';G.world.add(m.g);const o={kind:'gunboat',m,g:m.g,t:0,air:false,spd:0,auto:0,draft:m.draft,crew:[],yaw:PI,pitch:0,roll:0};
  const mt=grp();mt.position.set(...m.mz);o.g.add(mt);o.mount=mt;const gt=d&&d.cox?'hmg':['scorpion','springald','cannon','deckgun','deckgun','hmg','hmg'][era];
  const e=X.addEmp(gt,0,0,0,gt==='hmg'?'mount':'field',mt);e.locked=true;o.emp=e;if(gt==='hmg'){box(.5,.9,.5,M(0x2a2a26),mt,0,-.45,0);e.eyeH+=.05}
  e.cfg=Object.assign({},e.cfg,{arc:2.2});e.hud=()=>({name:e.cfg.n+(e.rl>0?' — reloading':'')+' · '+Math.round(Math.abs(o.spd)*1.94)+' knots',mag:e.mag,res:e.res,xh:true});
  const W=CREWW[era];for(const c of m.crewP){const y=c[2]!=null?c[2]:m.deck;const u=crew(o.g,c[0],y,c[1],c[0]>0?PI/2:-PI/2,'stand');o.crew.push({u,lx:c[0],lz:c[1],ly:y,cd:rand(1,3),burst:0,W})}
  if(d&&d.cox){o.cox=1;o.pass=[];for(let i=0;i<10;i++)o.pass.push(crew(o.g,i%2?-.75:.75,m.deck,-2.6+Math.floor(i/2)*1.45,0,'stand'))}
  let sx=d&&d.cox?sp.x:sp.x+40,sz=shoreZ(sx)+(d&&d.cox?230:150);o.x=sx;o.z=sz;o.y=G.SEA-o.draft;boatMove(o,0);if(m.eng)o.sl=AU.loop(m.eng);return o}
function deep(x,z){return G.SEA-G.H(x,z)}
function boatMove(o,dt){const ctl=!G._intro&&P.ride&&P.ride.obj===o.emp&&P.alive,k=G.keys,m=o.m;
  if(o.landed){o.lt+=dt||0;if(m.ramp)m.ramp.rotation.x+=(1.35-m.ramp.rotation.x)*Math.min(1,(dt||0)*2.4);if(o.lt>1.1&&!o.out){o.out=1;coxUnload(o)}}
  const thr=o.landed?0:ctl?(k.KeyW?1:0)-(k.KeyS?1:0):o.auto,tgt=thr>0?m.vmax*thr:thr<0?-m.vmax*.35:0;o.spd+=(tgt-o.spd)*Math.min(1,dt*(thr?.32:.22));
  const turn=ctl?(k.KeyA?1:0)-(k.KeyD?1:0):0;o.yaw+=turn*dt*m.turn*clamp(Math.abs(o.spd)/(m.vmax*.35),.18,1)*(o.spd<-.1?-1:1);
  const fx=Math.sin(o.yaw),fz=Math.cos(o.yaw),nx=o.x+fx*o.spd*dt,nz=o.z+fz*o.spd*dt,dir=o.spd>=0?1:-1,px=nx+fx*m.L/2*dir,pz=nz+fz*m.L/2*dir;
  if(deep(px,pz)<o.draft+.5&&o.cox&&!o.landed&&o.spd>0){coxLand(o)}else if(deep(px,pz)<o.draft+.5){if(Math.abs(o.spd)>2){G.shake&&G.shake(.35);AU.metal(px,G.SEA,pz)}o.spd*=-.15}else{o.x=nx;o.z=nz}
  o.turnV=turn;if(m.oars)m.oars.forEach(r=>{const ph=o.t*2.6*Math.min(1,Math.abs(o.spd)/2+.2)+r.i*.04;r.p.rotation.y=r.s*Math.sin(ph)*.36*Math.min(1,Math.abs(o.spd)/2);r.p.rotation.z=r.s*(-.2+Math.cos(ph)*.12)});
  const sp=Math.abs(o.spd);if(dt&&sp>1.5&&Math.random()<dt*sp*.8){const bx=o.x-fx*m.L*.45,bz=o.z-fz*m.L*.45;G.smoke(bx+rand(-1,1),G.SEA+.15,bz,{s:.8,s1:2.4,life:1.6,a:.5,c:.96,vy:.5});if(sp>6)G.smoke(o.x+fx*m.L*.45+rand(-1,1),G.SEA+.3,o.z+fz*m.L*.45,{s:.6,s1:1.6,life:.8,a:.45,c:.97,vy:1.4})}
  o.t+=dt;const sw=(x,z)=>.22*Math.sin(x*.21+o.t*1.3)+.15*Math.sin(z*.17-o.t*1.05)+.08*Math.sin((x+z)*.43+o.t*2.1),hl=m.L*.45,hb=m.Bm*.5,f=sp/m.vmax,era=G.war.era;
  const hB=sw(o.x+fx*hl,o.z+fz*hl),hS=sw(o.x-fx*hl,o.z-fz*hl),hP=sw(o.x-fz*hb,o.z+fx*hb),hR=sw(o.x+fz*hb,o.z-fx*hb);
  const plane=era>=4?(f<.5?f*.13:.065-(f-.5)*.05):f*.02,wp=Math.atan2(hB-hS,m.L*.9)*(1-f*.35);
  o.y=G.SEA-o.draft+(hB+hS+hP+hR)*.25*(1-f*.3)+f*(era>=4?.25:.1);const np=wp+plane+Math.sin(o.t*1.2)*.008;
  // slamming: the bow falls off a crest at speed, spray bursts up and the hull shudders
  if(dt&&o.pv!=null&&(o.pv-np)/dt>.12&&f>.55&&era>=4){const bx=o.x+fx*hl,bz=o.z+fz*hl;for(let k=0;k<6;k++)G.smoke(bx+rand(-1.5,1.5),G.SEA+.6,bz+rand(-1.5,1.5),{s:.7,s1:2.6,life:1.1,a:.6,c:.98,vy:3+Math.random()*2});
    if(P.ride&&P.ride.obj===o.emp&&G.shake)G.shake(.18*f);if(AU.impact&&Math.random()<.5)AU.impact('water',bx,G.SEA,bz)}
  o.pv=np;o.pitch=np;o.roll=Math.atan2(hR-hP,m.Bm)*.8+Math.sin(o.t*.85)*.02-turn*.07*f*(era>=4?1.4:1);
  if(m.flag){m.flag.rotation.y=PI/2+Math.sin(o.t*7)*.25*(.4+f);m.flag.rotation.x=Math.sin(o.t*5.3)*.08}if(m.radar)m.radar.rotation.y+=dt*2.5;
  if(m.funnel&&dt&&Math.random()<dt*(2+f*4)){const w=o.g.localToWorld(new V3(...m.funnel));G.smoke(w.x,w.y,w.z,{s:1,s1:3.4,life:6,a:.55,c:.25,vy:1.4})}
  o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(-o.pitch,o.yaw,o.roll);if(o.sl)o.sl.set(o.x,o.y+1,o.z,Math.min(1,.25+sp/m.vmax),.9);
  if(dt)crewFire(o,dt)}
function crewFire(o,dt){const foes=G.units.filter(u=>u.alive&&u.team===1);if(!foes.length)return;o.g.updateMatrixWorld(true);
  for(const c of o.crew){c.cd-=dt;if(c.cd>0)continue;const W=c.W,me=o.g.localToWorld(new V3(c.lx,c.ly+1.45,c.lz));let best=null,bd=W.range;
    for(const u of foes){const d=Math.hypot(u.x-me.x,u.z-me.z);if(d<bd&&G.los(me.x,me.y,me.z,u.x,u.y+1.2,u.z,false)){bd=d;best=u}}
    if(!best){c.cd=rand(.6,1.2);c.tg=null;continue}if(best!==c.tg){c.tg=best;c.cd=rand(.35,.8)+bd/400;c.err=.04+Math.random()*.05;continue}c.err=(c.err||0)*.75;const p=G.chest(best,{}),dx=p.x-me.x,dz=p.z-me.z,dh=Math.hypot(dx,dz),dy=p.y-me.y;let ang=Math.atan2(dy,dh);
    if(W.proj){const v2=W.spd*W.spd,disc=v2*v2-9.8*(9.8*dh*dh+2*dy*v2);ang=disc>0?Math.atan((v2-Math.sqrt(disc))/(9.8*dh)):PI/4}
    const sp=W.spread*G.diff.spread*(1+Math.abs(o.spd)*.06)+(c.err||0)+Math.abs(o.pitch-(o.pv0||0))*.5,yaw=Math.atan2(dx,dz)+(Math.random()-.5)*2*sp,pit=ang+(Math.random()-.5)*2*sp,d=new V3(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));
    c.u.root.rotation.y=yaw-o.yaw;
    if(W.proj){G.fireBullet({x:me.x,y:me.y,z:me.z,dx:d.x,dy:d.y,dz:d.z,speed:W.spd,team:0,owner:null,dmg:W.dmg,kind:'arrow'});AU.twang(me.x,me.y,me.z)}
    else{G.fireBullet({x:me.x,y:me.y,z:me.z,dx:d.x,dy:d.y,dz:d.z,speed:W.spd,team:0,owner:null,dmg:W.dmg,kind:W.kind,tracer:W.kind==='mg'&&Math.random()<.35});G.muzzle(me,d,W.kind==='mg'?'mg':'musket',W.kind==='musket');AU.gun(W.snd,me.x,me.y,me.z,false);
      if(W.kind==='musket')G.smoke(me.x+d.x,me.y,me.z+d.z,{s:.8,s1:2.6,life:5,a:.5,c:.85,vy:.2})}
    if(W.burst){if(c.burst<=0)c.burst=Math.round(rand(W.burst[0],W.burst[1]));c.burst--;c.cd=c.burst>0?rand(W.cd[0],W.cd[1]):rand(W.bcd[0],W.bcd[1])}else c.cd=rand(W.cd[0],W.cd[1])}}

/* ================= air force: fly your own fighter ================= */
// Full 6-axis flight: the mouse places a steering point anywhere around you (loops, rolls, inverted all allowed);
// the plane flies itself toward it. Nothing stops you flying into the ground.
const PLANES={
  biplane:{vmin:20,vmax:58,pr:2.5,rr:4.2,yr:.8,mname:'none',flares:0,rate:.075,dmg:48,ammo:700,bombs:4,mis:0,bomb:{ex:5,exd:150,big:.7},eye:[0,.74,-1.0],guns:[[.14,.63,.45],[-.14,.63,.45]],snd:'plane',name:'Biplane scout'},
  fighter:{vmin:36,vmax:130,pr:2.3,rr:5,yr:.7,mname:'rockets',flares:30,rate:.05,dmg:55,ammo:1400,bombs:2,mis:6,bomb:{ex:9,exd:300,big:1.4},eye:[0,1.05,.1],guns:[[2.4,-.3,1.4],[-2.4,-.3,1.4]],snd:'plane',name:'Fighter'},
  jet:{vmin:50,vmax:205,pr:2.6,rr:5.8,yr:.65,mname:'missiles',flares:40,rate:.04,dmg:60,ammo:1200,bombs:6,mis:6,bomb:{ex:8,exd:260,big:1.2},eye:[0,1.18,3.35],guns:[[.75,-.25,4.6],[-.75,-.25,4.6]],snd:'jet',name:'Jet fighter'}};
G.jets=[];G.missiles=[];G.flares=[];
// real aircraft by the war's year: [friendly types, enemy types]
const JETV={f4:{name:'F-4 Phantom II',eye:[0,1.2,3.75],vmax:200,guns:[[0,-.75,1.5]]},
  f16:{name:'F-16 Fighting Falcon',eye:[0,1.12,3.3],vmax:210,guns:[[-.75,.3,4.2]]},
  a10:{name:'A-10 Thunderbolt II',eye:[0,1.45,3.95],vmax:150,vmin:38,pr:2.3,rr:4.6,bombs:10,ammo:1800,dmg:85,rate:.03,mis:4,guns:[[0,-.4,9.2]]},
  f22:{name:'F-22 Raptor',eye:[0,1.22,3.55],vmax:230,mis:8,guns:[[.9,.3,3.2]]},
  f35:{name:'F-35 Lightning II',eye:[0,1.26,3.45],vmax:205,bombs:8,mis:6,guns:[[-.9,.35,2.6]]}};
// the jets of the battle's own year: the Phantom flew in combat until 1991; the F-22 from 2014 and the F-35 from 2018
const jetSet=()=>{const w=G.war||{},y=w.by!=null?w.by:w.s!=null?w.s:2000;return y<1975?[['f4'],['mig']]:y<1992?[['f16','a10','f4'],['mig','flanker']]:y<2014?[['f16','a10'],['mig','flanker']]:y<2018?[['f22','f16','a10'],['flanker','mig']]:[['f22','f35','f16','a10'],['flanker','mig']]};
G.jetSet=jetSet;const pick=a=>a[Math.floor(Math.random()*a.length)];
const jetC=v=>v&&JETV[v]?Object.assign({},PLANES.jet,JETV[v]):PLANES.jet;
const QFLIP=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),PI),UPV=new V3(0,1,0);
function derive(o){const f=new V3(0,0,1).applyQuaternion(o.q),u=new V3(0,1,0).applyQuaternion(o.q),r=new V3(-1,0,0).applyQuaternion(o.q);
  o.f=f;o.u=u;o.r=r;o.yaw=Math.atan2(f.x,f.z);o.pitch=Math.asin(clamp(f.y,-1,1));o.roll=Math.atan2(-r.y,u.y)}
function makeJet(d,sp,v){const type=['','','','','biplane','fighter','jet'][G.war.era];if(type==='jet'&&!v)v=jetSet()[0][0];X.X_KEEP.on=true;let m;try{m=X.plane(type,v,0)}finally{X.X_KEEP.on=false}const C=Object.assign({},type==='jet'?jetC(v):PLANES[type]);G.world.add(m.g);
  // two seats: a crewman already sits in one, picked at random; you take the other
  let seat=0,bot=null;if(m.seats&&m.seats.length>1){seat=Math.random()<.5?0:1;const near=m.pil0.reduce((a,b)=>Math.abs(b.z-C.eye[2])<Math.abs(a.z-C.eye[2])?b:a),dE=type==='fighter'?[0,.1,-.02]:[C.eye[0]-near.x,C.eye[1]-near.y,C.eye[2]-near.z],sp=m.seats[seat].position;
    m.dE=dE;C.eye=[sp.x+dE[0],sp.y+dE[1],sp.z+dE[2]];bot=m.seats[1-seat];bot.visible=true;m.seats[seat].visible=false;m.seats[seat].name='pilotMe'}
  const canM=[];m.g.traverse(c=>{if(c.isMesh&&c.name==='canopy')canM.push(c);if(c.name==='fixgear'||(c.name==='pilot'&&!bot))c.visible=false;else if(!m.marked&&c.isMesh&&c.geometry&&c.geometry.type==='SphereGeometry'&&!c.userData.keep)c.visible=false});
  const o={kind:'jet',canM,type,v,C,m,g:m.g,t:0,air:true,locked:true,x:sp.x,z:shoreZ(sp.x)+C.vmax*6,y:330,spd:C.vmax*.7,thr:.7,mx:0,my:0,ammo:C.ammo,bombs:C.bombs,mis:C.mis,
    cd:0,bcd:0,mcd:0,n:0,fuel:1,name:C.name,q:new THREE.Quaternion().setFromAxisAngle(UPV,PI),w:new V3(),lock:null,lockC:null,lockT:0,toneT:0,flares:C.flares,fcd:0,mwT:0,inc:null};
  o.aim=new V3(0,0,1).applyQuaternion(o.q);derive(o);o.aY=o.yaw;o.aP=o.pitch;
  o.sl=AU.loop(C.snd);o.hud=()=>({name:`${Math.round(o.spd*3.6)} km/h · ${Math.round(o.y-Math.max(G.SEA,G.H(o.x,o.z)))} m · bombs ${o.bombs} · ${C.mname} ${o.mis} · flares ${o.flares}`,mag:o.ammo,res:o.bombs,xh:false});o.hud0=o.hud;o.hud=()=>{const h=o.hud0();if(o.type!=='biplane')h.name+=o.gear>.98?' · GEAR DOWN':o.gear>.02?' · gear moving':'';return h};
  o.seat=seat;o.bot=bot;o.cano=m.cano;o.gear=type==='biplane'?1:0;o.gearT=o.gear;buildGear(o);buildCockpit(o);canopyHinge(o);cockpitExterior(o);attachCrew(o);collectStores(o);flyPoseQ(o);return o}
const GEARH={biplane:1.25,fighter:1.75,jet:1.95},PITCH0={biplane:.16,fighter:.13,jet:0};
function buildGear(o){const t=o.type,g=grp(),st=M(0x2a2c2e,{m:.6,r:.5}),tyre=M(0x161616,{r:.9}),legs=[];o.g.add(g);o.gearG=g;
  const L=t==='jet'?[[0,-.55,3.6,1.1,.26],[1.35,-.45,-1.4,1.2,.32],[-1.35,-.45,-1.4,1.2,.32]]:t==='fighter'?[[1.5,-.45,1.3,1.0,.32],[-1.5,-.45,1.3,1.0,.32],[0,-.4,-3.9,.4,.15]]:[[.85,-.35,.9,.6,.27],[-.85,-.35,.9,.6,.27]];
  for(const[x,y,z,len,r]of L){const pv=grp();pv.position.set(x,y,z);g.add(pv);box(.1,len,.1,st,pv,0,-len/2,0);const w=cyl(r,r,.16,tyre,pv,0,-len,0,12);w.rotation.z=PI/2;legs.push(pv)}
  if(t==='biplane'){box(.06,.5,.06,st,g,0,-.35,-2.9).rotation.x=.5;bar([.85,-.35,.9],[-.85,-.35,.9],.05,st,g)}
  o.legs=legs;setGear(o)}
function setGear(o){const k=o.gear;o.gearG.visible=k>.03;o.legs.forEach((l,i)=>{l.rotation.x=(1-k)*(i===0&&o.type==='jet'?-1.5:1.5);l.scale.y=.25+.75*k})}
function crashPlane(o,gh){o.crashed=true;o.landed=false;const wet=G.SEA>=G.H(o.x,o.z);G.explosion(o.x,gh+.5,o.z,3);AU.cannon(o.x,gh,o.z,1.8);G.flashLight(o.x,gh+3,o.z,40,.4);
  if(wet)for(let i=0;i<12;i++)G.smoke(o.x+rand(-4,4),G.SEA+1,o.z+rand(-4,4),{s:1.5,s1:5,life:2.5,a:.7,c:.95,vy:6});
  o.g.visible=false;if(o.sl){o.sl.stop();o.sl=null}if(P.ride&&P.ride.obj===o&&P.alive){P.hp=1;G.hurtPlayer(999,null,null,'blast')}o.spd=0;o.vx=o.vy=o.vz=0}
function touchdown(o,gh){const hard=o.vy<-6;o.comp=Math.min(1,.25+Math.max(0,-o.vy)/7);o.cv=0;o.landed=true;o.thr=0;o.autoB=true;o.y=gh+GEARH[o.type];o.vy=0;o.w.set(0,0,0);G.shake&&G.shake(hard?.5:.2);AU.metal(o.x,o.y,o.z);
  for(let i=0;i<6;i++)G.smoke(o.x+rand(-2,2),gh+.3,o.z+rand(-2,2),{s:.6,s1:2.5,life:1.6,a:.45,c:.75,vy:.5});
  if(P.ride&&P.ride.obj===o&&G.banner)G.banner(hard?'Hard landing':'Touchdown','Brakes are on. Once stopped, press E to get out.')}
// nothing turns until the pilot is in the seat with helmet and mask on and starts the engine: you with I, or your pilot when you're in the back
const engRPM=o=>o.eng>=1||o.eng==null?60+o.thr*45:o.eng*62;
function engMsg(o,key,a,b){if(o.engMsgK===key)return;o.engMsgK=key;if(CV)capSet(a,b);else G.banner&&G.banner(a,b)}
function engBegin(o){o.engT=.001;AU.engStart&&AU.engStart(o.type==='jet');AU.mech&&AU.mech('click');o.engMsgK=null}
function engTick(o,dt){if(o.eng==null||o.eng>=1)return;const r=role(o),me=r==='pilot'||r==='all',ins=P.ride&&P.ride.obj===o&&!o.seq&&P.alive;
  if(o.engT>0){o.engT+=dt;const T=o.type==='jet'?6.2:4.4;o.eng=Math.min(.99,o.engT/T);
    if(ins){if(o.engT>T*.45&&!o.engLit){o.engLit=1;G.shake&&G.shake(.08)}engMsg(o,'spool',o.type==='jet'?'Engine start':'Contact!',o.type==='jet'?'Starter winding up… igniters… light-off. Watch the RPM climb.':'The starter grinds, she coughs… and catches.')}
    if(o.engT>=T){o.eng=1;o.engT=0;o.engLit=0;if(ins){if(me)engMsg(o,'run','Engine running',CV?'The director waves you forward: W for throttle down the deck.':'W for throttle to taxi and take off.');else{engMsg(o,'run','Engine running','Your pilot runs her up. Hang on.');say('Pilot','Good start. Here we go.',0)}}}
    return}
  if(!ins||o.cleared===false)return;
  if(me){const masked=o.type!=='jet'||!!o.masked;if(!masked){engMsg(o,'mask','Helmet and mask','Strap in: helmet on, mask on, oxygen flowing.');return}
    engMsg(o,'ready','Start the engine','Helmet on, mask on. Press I to start the engine.');if(G.keys.KeyI&&!o.iWas)engBegin(o);o.iWas=!!G.keys.KeyI}
  else{const f=o.fig,ready=!f||(f.st==='seat'&&f.helmOn>=1&&f.maskOn);if(!ready){engMsg(o,'aimask','Strapping in','Your pilot is getting his helmet and mask on.');return}
    o.aiStartT=(o.aiStartT||0)+dt;if(o.aiStartT>1.2){say('Pilot','Helmet on, mask on. Starting the engine.',0);engBegin(o)}else engMsg(o,'aiready','Strapped in','Your pilot is starting the engine.')}}
function groundRoll(o,dt){engTick(o,dt);const C=o.C,k=G.keys,ctl=!G._intro&&P.ride&&P.ride.obj===o&&P.alive&&!o.abandoned&&!o.seq&&o.cleared!==false;o.cr=0;o.cp=clamp((o.aP||0)*1.6,-1,1);let steer=0,brake=!ctl;const aiP=ctl&&role(o)==='wso';
  if(aiP){if(CV){o.thr=Math.min(1,o.thr+dt*.5);o.autoB=false;o.aY=o.yaw;o.aP=o.spd>C.vmin*.62?.3:0}else{brake=true;o.thr=Math.max(0,o.thr-dt)}}
  else if(ctl){if(k.KeyW){o.thr=Math.min(1,o.thr+dt*.5);o.autoB=false}if(k.KeyS){o.thr=Math.max(0,o.thr-dt*.8);brake=true}if(o.autoB||o.autoOut){brake=true;o.thr=0}if(o.autoOut&&o.spd<3&&!o.seq){o.autoOut=0;startExit(o)}steer=(k.KeyA?1:0)-(k.KeyD?1:0);
    const s=.0029*G.set.sens;o.aY-=o.mx*s;o.aP=clamp(o.aP-o.my*s*(G.set.inv?-1:1),-.35,.7);if(steer)o.aY=o.yaw;else steer=clamp(ad(o.yaw,o.aY)*2.5,-1,1)}
  else o.thr=Math.max(0,o.thr-dt*.5);o.mx=o.my=0;
  if(!(o.eng>=1)){o.thr=0;brake=true}const thrust=o.thr*C.vmax*.2,drag=o.spd*.03+(o.spd>0?(brake?15:.8):0);o.spd=Math.max(0,o.spd+(thrust-drag)*dt);
  o.yaw+=steer*clamp(o.spd/5,0,1)*clamp(28/Math.max(o.spd,1),.06,.75)*dt;
  o.x+=Math.sin(o.yaw)*o.spd*dt;o.z+=Math.cos(o.yaw)*o.spd*dt;const gh=G.H(o.x,o.z);
  if(gh<G.SEA+.02){if(G.carrier&&o.spd>C.vmin*.75){o.landed=false;o.y=G.carrier.dh+GEARH[o.type];o.q.setFromEuler(new THREE.Euler(-.12,o.yaw,0,'YXZ'));o.w.set(0,0,0);derive(o);o.vy=0;o.aP=Math.max(o.aP,.15);return}crashPlane(o,G.SEA);return}
  const fx=Math.sin(o.yaw),fz=Math.cos(o.yaw),sl=Math.atan2(G.H(o.x+fx*2.5,o.z+fz*2.5)-G.H(o.x-fx*2.5,o.z-fz*2.5),5);
  if(Math.abs(sl)>.7&&o.spd>25){crashPlane(o,gh);return}if(sl>.25)o.spd=Math.max(0,o.spd-dt*(sl-.25)*80)
  o.y=gh+GEARH[o.type];let pitch=PITCH0[o.type]+sl;
  if(ctl&&o.spd>C.vmin*1.05&&o.aP>.06){o.landed=false;o.y+=.5;pitch=Math.max(pitch,clamp(o.aP,.12,.32))}
  o.q.setFromEuler(new THREE.Euler(-pitch,o.yaw,0,'YXZ'));o.w.set(0,0,0);derive(o);
  o.vx=fx*o.spd;o.vz=fz*o.spd;o.vy=o.landed?0:2;o.stall=false;o.t+=dt;
  o.aim.set(Math.sin(o.aY)*Math.cos(o.aP),Math.sin(o.aP),Math.cos(o.aY)*Math.cos(o.aP));flyPoseQ(o);
  const ek=o.eng>=1?1:(o.eng||0);if(o.m.prop)o.m.prop.rotation.z+=dt*(ek<1?ek*ek*40:8+o.thr*50);plAnim(o,dt);if(o.sl)o.sl.set(o.x,o.y,o.z,ek<1?ek*.4:.25+o.thr*.75,ek<1?1.3*Math.min(1,ek*1.6):1.3);
  if(o.spd>3&&Math.random()<dt*o.spd*.3)G.smoke(o.x-fx*3,gh+.2,o.z-fz*3,{s:.5,s1:2.2,life:1.5,a:.35,c:.75,vy:.3})}
function flyPose(o){o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(-o.pitch,o.yaw,o.roll);if(o.m.prop)o.m.prop.rotation.z+=.6}
// the player's own aircraft: glass canopy shows whenever you're not sitting in it; engines and tail surfaces animate
function canopyVis(){if(!PL||PL.kind!=='jet'||!PL.canM)return;const ins=seatedIn(PL);if(ins!==PL._ins){PL._ins=ins;PL.canM.forEach(m=>m.visible=!ins);carveUpdate(PL)}}
// canopy on a rear hinge: open on the ground while nobody's strapped in, closes a moment after you board and before take-off
G.playerPlane=()=>PL;G._cv=()=>CV;
function canopyHinge(o){if(o.type==='biplane'||!o.cano)return;const c=o.cano,h=grp();h.position.set(c[0],c[1],c[2]-c[5]*.92);o.g.add(h);
  for(const m of o.canM){if(m.geometry.type==='TorusGeometry'&&Math.abs(m.rotation.x-PI/2)<.01)continue;h.attach(m)}o.hinge=h;o.canK=1;o.inT=0}
function canopyAnim(o,dt){if(!o.hinge)return;const ins=P.ride&&P.ride.obj===o;if(ins&&!o.seq)o.inT+=dt;else if(!ins)o.inT=0;
  const want=o.landed&&!o.crashed&&o.spd<1.5&&o.thr<.2&&(!ins||o.inT<1.6||!!o.seq)?1:0;const was=o.canK;o.canK+=Math.sign(want-o.canK)*Math.min(Math.abs(want-o.canK),dt/1.4);
  if((was<.02&&o.canK>=.02)||(was>.98&&o.canK<=.98))AU.mech&&AU.mech(want?'lever':'in');const e=o.canK*o.canK*(3-2*o.canK);o.hinge.rotation.x=-.72*e;if(o.ckH)o.ckH.rotation.x=o.hinge.rotation.x}
function plAnim(o,dt){if(!o.m.fx||o._pf===G.time)return;o._pf=G.time;if(o.bot&&!o.botOut&&!o.landed&&o.dying){o.botT=(o.botT||0)+dt;if(o.botT>(o.abandoned?.4:1.3))botEject(o)}canopyAnim(o,dt);
  // gear struts compress on touchdown and spring back; the crewman looks around
  if(o.comp){o.cv=(o.cv||0)+(-o.comp*90-(o.cv||0)*9)*dt;o.comp=Math.max(-.2,Math.min(1,o.comp+o.cv*dt));if(Math.abs(o.comp)<.004&&Math.abs(o.cv)<.02)o.comp=0;if(o.legs)o.legs.forEach(l=>l.scale.y=Math.max(.3,(.25+.75*o.gear)*(1-.22*o.comp)))}
  if(o.bot){const t=G.time+o.x*.01;o.bot.rotation.y=Math.sin(t*.37)*.45+Math.sin(t*1.3)*.08;o.bot.rotation.x=Math.sin(t*.23+1)*.08}X.animPlane(o.m,dt,{ab:o.crashed?0:o.thr>.85?1:o.thr*.35,pitch:clamp((o.aP-o.pitch)*3,-1,1),roll:clamp(-(o.roll||0),-1,1)});canopyVis()}
function flyPoseQ(o){o.g.position.set(o.x,o.y,o.z);o.g.quaternion.copy(o.q)}
function aimAngles(o){const v=o.aim,p1=Math.asin(clamp(v.y,-1,1)),y1=Math.atan2(v.x,v.z);if(Math.abs(Math.cos(p1))<1e-3)return;
  const dy=a=>Math.abs(Math.atan2(Math.sin(a-o.aY),Math.cos(a-o.aY)));if(dy(y1)<=dy(y1+PI)){o.aP=p1;o.aY=y1}else{o.aP=(p1>=0?PI:-PI)-p1;o.aY=y1+PI}}
/* ---------- two-seat crew: front seat flies and shoots the guns, back seat runs missiles, flares and bombs ---------- */
// whoever is left aboard runs everything: you after your crewman ejects, or your crewman ('solo') after you eject
function role(o){if(o&&o.abandoned&&o.bot&&!o.botOut)return'solo';return(!o||!o.bot||o.botOut)?'all':o.seat===0?'pilot':'wso'}
const soloOf=o=>!!(o&&o.abandoned&&o.bot&&!o.botOut&&!o.dying&&!o.crashed);
let _sayEl=null,_sayLast={};function say(who,t,gap=2.5){const now=performance.now();if(_sayLast[t]&&now-_sayLast[t]<gap*1000)return;_sayLast[t]=now;
  if(!_sayEl){_sayEl=document.createElement('div');_sayEl.style.cssText='position:fixed;left:50%;bottom:21%;transform:translateX(-50%);z-index:6;pointer-events:none;font:600 15px/1.35 Inter,system-ui,sans-serif;color:#e9f2e2;text-shadow:0 1px 3px #000,0 0 8px #000;text-align:center;transition:opacity .4s';document.body.appendChild(_sayEl)}
  _sayEl.innerHTML='<span style="color:#9fd08a;letter-spacing:.08em;font-size:11px;text-transform:uppercase">'+who+'</span><br>'+t;_sayEl.style.opacity=1;clearTimeout(_sayEl._t);_sayEl._t=setTimeout(()=>{_sayEl.style.opacity=0},2600);AU.tick&&AU.tick(false)}
const BCX=0,BCZ=-20;
function terrAhead(o,dist){let h=G.SEA;for(const d of[0,120,260,450,700])if(d<=dist){const x=o.x+o.f.x*d,z=o.z+o.f.z*d;h=Math.max(h,G.H(x,z))}return h}
// the AI pilot (you are in the back seat)
function pilotAI(o,dt){const p=new V3(o.x,o.y,o.z),agl=o.y-Math.max(G.SEA,G.H(o.x,o.z));o.aiGun=false;o.strafe=0;o.fight=0;let tgt=null,thr=.8;
  if(CV){o.thr=Math.min(1,o.thr+dt*.6);o.aim.set(o.f.x,0,o.f.z).normalize();o.aim.y=.32;o.aim.normalize();if(o.y>CV.deckY+25&&o.gearT){o.gearT=0;AU.mech('in')}return}
  if(o.aiLand){const T=new V3(BCX,0,BCZ+60);T.y=G.H(T.x,T.z);const A=new V3(BCX,T.y+230,BCZ+1900),B=new V3(BCX,T.y+55,BCZ+560);
    if(!o.aiLS)o.aiLS=1;
    if(o.aiLS===1){tgt=A;thr=.7;if(p.distanceTo(A)<260||(o.z>BCZ+1500&&o.f.z<-.6))o.aiLS=2}
    if(o.aiLS===2){tgt=B;thr=.55;if(!o.gearT){o.gearT=1;AU.mech('out');say('Pilot','Gear down. Setting her down on the battlefield.')}if(o.z<B.z+120)o.aiLS=3;if(o.f.z>0)o.aiLS=1}
    if(o.aiLS===3){const fp=new V3(BCX,T.y,o.z-Math.max(110,agl*7));fp.y=G.H(fp.x,fp.z)-3;if(agl<16){const h=Math.hypot(o.f.x,o.f.z)||1;fp.set(o.x+o.f.x/h*70,o.y-(agl<4.5?2.6:agl*.55),o.z+o.f.z/h*70)}tgt=fp;thr=.35;if(o.f.z>-.3)o.aiLS=1}}
  else{if(o.gearT&&o.type!=='biplane'){o.gearT=0;AU.mech('in')}
    const vel=v=>new V3(v.vx||0,v.vy||0,v.vz||0),me=vel(o).lengthSq()>1?vel(o):o.f.clone().multiplyScalar(o.spd);
    // 1. check six: an enemy close behind with its nose on us means break hard into him
    let thr8=null;for(const v of G.jets){if(!v.alive||v.team!==1||!v.isJet)continue;const d=new V3(v.x-o.x,v.y-o.y,v.z-o.z),L=d.length();if(L>700)continue;const vv=vel(v),vs=vv.length()||1;
      if(d.dot(o.f)/L<-.5&&d.clone().negate().dot(vv)/(L*vs)>.94){thr8=v;break}}
    o.brkCd=(o.brkCd||0)-dt;if(thr8&&!(o.brk>0)&&o.brkCd<=0){o.brk=2;o.brkCd=9;o.brkS=Math.sign(new V3(thr8.x-o.x,0,thr8.z-o.z).dot(new V3(o.f.z,0,-o.f.x)))||1;say('Pilot',o.brkS>0?'Bandit on our six, breaking left!':'Bandit on our six, breaking right!',6)}
    if(o.brk>0){o.brk-=dt;const side=new V3(o.f.z*o.brkS,0,-o.f.x*o.brkS).normalize();tgt=p.clone().addScaledVector(side,500).addScaledVector(o.f,700);tgt.y=o.y+40;thr=1}
    else{
    // 2. pick a target: keep the one we're on unless it's gone; prefer bandits in front and close
    let best=o.aiT&&o.aiT.alive&&Math.hypot(o.aiT.x-o.x,o.aiT.z-o.z)<3800?o.aiT:null;
    if(!best){let bs=1e9;for(const v of G.jets){if(!v.alive||v.team!==1||!v.isJet)continue;const d=new V3(v.x-o.x,v.y-o.y,v.z-o.z),L=d.length();if(L>3600)continue;const sc=L/1000-d.dot(o.f)/L*1.4;if(sc<bs){bs=sc;best=v}}o.aiT=best}
    if(best){const tp=new V3(best.x,best.y,best.z),tv=vel(best),dv=tp.clone().sub(p),L=dv.length(),vb=(o.C.bv||1000)+o.spd*.3;
      // intercept point for the guns: two passes of time-of-flight
      let t=L/vb,lead=tp.clone();for(let k=0;k<2;k++){lead.copy(tp).addScaledVector(tv,t);t=lead.distanceTo(p)/vb}
      const close=-(tv.clone().sub(me)).dot(dv)/L;   // closing speed
      if(L>1300){tgt=tp.clone().addScaledVector(tv,.8);thr=1}                                  // pure pursuit to close the range
      else if(L<380&&close>55){tgt=lead.clone().add(new V3(0,90,0));thr=.25}                   // overshooting: high yo-yo, throttle back
      else{tgt=lead.clone();thr=clamp(.5+(L-320)/700+close*-.004,.35,1)}                      // lead pursuit, hold a gun range
      const aimD=lead.clone().sub(p).normalize(),cs=aimD.dot(o.f);o.fight=L<1500?(1-cs):0;
      // short, controlled bursts when the pipper is on
      o.brst=(o.brst||0)-dt;if(L<1150&&cs>(L<500?.94:.965)&&o.ammo>0){if(o.brst<=0&&o.brst>-.45){}else if(o.brst<=-.45)o.brst=rand(.9,1.4);if(o.brst>0){o.aiGun=true;o.gunSay=(o.gunSay||0)+dt;if(o.gunSay>.25){o.gunSay=-6;say('Pilot','Guns, guns!',5)}}}}
    else{// 3. no bandits: work the battle like an attack pilot. Hold a wide circle round the field (the wheel), roll in on a target from
      //    wherever you are on it, pull off to the side with a jink, climb back out and rejoin the circle. Never just shuttle back and forth over it.
      const cr=G.casReq&&G.casReq.tg&&G.casReq.tg.alive!==false?G.casReq.tg:(o.lock&&!o.lock.isJet&&o.lock.alive!==false?o.lock:null);
      let gt=cr;if(!gt||gt.team===0){let bd2=1e9;for(const u of G.units){if(!u.alive||u.team!==1)continue;const dd=Math.hypot(u.x-o.x,u.z-o.z);if(dd<bd2){bd2=dd;gt=u}}}
      const gx=gt?gt.x:BCX,gz=gt?gt.z:BCZ,gy=G.H(gx,gz),hd=Math.hypot(gx-o.x,gz-o.z),fh=new V3(o.f.x,0,o.f.z).normalize();
      if(!o.run||o.run.m==null)o.run={m:'wheel',dir:Math.random()<.5?1:-1,rad:rand(1700,2300),alt:rand(420,650),wait:rand(3,6),t:0};const R=o.run;R.t+=dt;
      const cx=BCX,cz=BCZ-30,dC=Math.hypot(o.x-cx,o.z-cz);
      if(R.m==='wheel'){const ang=Math.atan2(o.x-cx,o.z-cz),la=ang+R.dir*(dC>R.rad*1.5?.15:.5),rad=R.rad*(1+.07*Math.sin(R.t*.11));
        tgt=new V3(cx+Math.sin(la)*rad,0,cz+Math.cos(la)*rad);tgt.y=Math.max(G.SEA,G.H(tgt.x,tgt.z),G.H(o.x,o.z))+R.alt+Math.sin(R.t*.27)*50;thr=.74;
        R.wait-=dt;if(R.wait<=0&&gt&&(o.ammo>0||o.bombs>0||o.mis>0)&&dC>R.rad*.6){const to=new V3(gx-o.x,0,gz-o.z).normalize(),cs=fh.dot(to);
          if(cs>-.3&&cs<.8){R.m='in';R.t=0;say('Pilot',['Rolling in.','Tally the target, in hot.','Turning in, guns hot.'][Math.floor(Math.random()*3)],6)}}}
      if(R.m==='in'){if(hd>1500){tgt=new V3(gx,gy+Math.min(420,R.alt*.8),gz);thr=.85}else{tgt=new V3(gx,gy+1.2,gz);thr=.62;o.strafe=1;const aimD=tgt.clone().sub(p).normalize();if(hd<1050&&aimD.dot(o.f)>.97&&o.ammo>0&&agl>90)o.aiGun=true}
        if(agl<150&&hd<900||hd<240||R.t>45){R.m='off';R.t=0;o.strafe=0;const side=new V3(fh.z,0,-fh.x).multiplyScalar(R.dir);R.pt=new V3(o.x,0,o.z).addScaledVector(fh,700).addScaledVector(side,1500);R.pt.y=gy+320;R.jk=rand(0,6);say('Pilot','Off target, '+(R.dir>0?'breaking left.':'breaking right.'),7)}}
      if(R.m==='off'){tgt=R.pt.clone();const jx=new V3(fh.z,0,-fh.x).multiplyScalar(Math.sin(R.t*1.6+R.jk)*90);tgt.add(jx);tgt.y+=Math.min(1,R.t/4)*R.alt*.6;thr=1;
        if(R.t>10||Math.hypot(R.pt.x-o.x,R.pt.z-o.z)<350){R.m='wheel';R.t=0;R.wait=rand(8,16);R.alt=rand(420,650);R.rad=rand(1700,2300);if(Math.random()<.25)R.dir=-R.dir}}}}}
  // never fly into the ground
  const ah=terrAhead(o,o.aiLand&&o.aiLS===3?120:700),floor=ah+(o.aiLand&&o.aiLS>=2?50:o.strafe?75:110);
  if(!(o.aiLand&&o.aiLS===3)&&!o.strafe&&tgt.y<floor)tgt.y=floor+40;
  const d=tgt.clone().sub(p).normalize();if(!(o.aiLand&&o.aiLS===3)&&o.y<floor){d.y=Math.max(d.y,.45);d.normalize()}
  const pm=o.aiLand&&o.aiLS===3?-.21:-.55;if(d.y<Math.sin(pm)){const h=Math.hypot(d.x,d.z)||1;d.x*=Math.cos(pm)/h;d.z*=Math.cos(pm)/h;d.y=Math.sin(pm)}
  {const land=o.aiLand&&o.aiLS===3;
    // terrain first: if the ground is close below or ahead, pull up hard with no smoothing
    const sink=o.f.y<0?-o.f.y*o.spd*4:0,danger=!land&&(o.y-sink<floor||agl<90&&o.f.y<-.05);
    if(danger){const up=new V3(o.f.x,0,o.f.z).normalize();up.y=.55;up.normalize();d.copy(up)}
    const hard=!land&&!danger&&o.fight>.08&&o.spd>110,maxOff=land?.35:danger?.7:hard?.75:.49,rate=(land?.5:danger?3:hard?1.7:.75)*dt;
    const ang=o.aim.angleTo(d);if(ang>1e-4){const k=Math.min(1,rate/ang);o.aim.lerp(d,k).normalize()}
    const off=o.aim.angleTo(o.f);if(off>maxOff){const ax=new V3().crossVectors(o.f,o.aim).normalize();if(ax.lengthSq()>.5)o.aim.copy(o.f).applyAxisAngle(ax,maxOff)}}
  o.thr+=(thr-o.thr)*Math.min(1,dt*1.4)}
// the AI weapons officer (you are flying)
function wsoAI(o,dt){o.aiMis=o.aiFlare=o.aiBomb=false;if(CV)return;o.wT=(o.wT||0)-dt;const p=new V3(o.x,o.y,o.z);
  if(o.inc){o.incT=(o.incT||0)+dt;const d=o.inc.p.distanceTo(p);if(o.incT>.35&&d<2400&&o.fcd<=0&&o.flares>0){o.aiFlare=true;say('Back seat','Missile! Flares, flares!')}}else o.incT=0;
  if(o.lock&&o.mis>0&&o.mcd<=0&&o.wT<=0){const L=o.lock,ly=L.isJet?L.y:((L.y!=null?L.y:G.H(L.x,L.z))+1),dv=new V3(L.x-o.x,ly-o.y,L.z-o.z),d=dv.length(),cs=dv.dot(o.f)/d;
    if(L.isJet?(d<2600&&cs>.55):(d<2300&&cs>.82)){o.aiMis=true;o.wT=L.isJet?2.4:4.5;say('Back seat',L.isJet?'Locked. Fox two!':'Rifle, rifle! Missile on the ground target.')}}
  if(o.bombs>0&&o.bcd<=0&&o.type!=='biplane'||o.bombs>0&&o.bcd<=0){const vy=o.vy||0,gh=G.H(o.x,o.z),h=o.y-gh;if(h>15&&h<900){const t=(vy+Math.sqrt(vy*vy+19.6*h))/9.8,ix=o.x+(o.vx||0)*t,iz=o.z+(o.vz||0)*t;
    const tg=[];if(G.casReq&&G.casReq.tg&&G.casReq.tg.alive!==false)tg.push([G.casReq.tg,30]);if(o.lock&&!o.lock.isJet&&o.lock.alive!==false)tg.push([o.lock,22]);for(const v of G.vehicles)if(v.team===1&&v.alive!==false)tg.push([v,18]);
    let n=0;for(const u of G.units)if(u.alive&&u.team===1&&Math.hypot(u.x-ix,u.z-iz)<14)n++;
    if(tg.some(([u,r])=>Math.hypot(u.x-ix,u.z-iz)<r)||n>=3){o.aiBomb=true;say('Back seat','Bombs away!',4)}}}}
function flyMove(o,dt){if(!dt||o.crashed)return;if(o.gearG&&o.gear!==o.gearT){o.gear=clamp(o.gear+Math.sign(o.gearT-o.gear)*dt*.6,0,1);setGear(o)}if(o.landed){groundRoll(o,dt);return}const C=o.C,k=G.keys,solo=soloOf(o),alive=(P.alive&&!o.abandoned)||solo,ctl=!G._intro&&P.ride&&P.ride.obj===o&&alive&&!solo;
  const f=o.f,up=o.u,rt=o.r;let pc=0,yc=0,rc=0;
  const RL=role(o);if(ctl&&RL==='wso'){const s=.0029*G.set.sens;o.lkY=clamp((o.lkY||0)-o.mx*s,-2.4,2.4);o.lkP=clamp((o.lkP||0)-o.my*s*(G.set.inv?-1:1),-.7,1.1);o.mx=o.my=0;pilotAI(o,dt)}
  else if(ctl){if(k.KeyW)o.thr=Math.min(1,o.thr+dt*.5);if(k.KeyS)o.thr=Math.max(0,o.thr-dt*.5);const s=.0029*G.set.sens;
    if(o.mx||o.my){o.aY-=o.mx*s*(Math.cos(o.aP)<0?-1:1);o.aP-=o.my*s*(G.set.inv?-1:1);if(o.aP>PI)o.aP-=2*PI;if(o.aP<-PI)o.aP+=2*PI}
    o.aim.set(Math.sin(o.aY)*Math.cos(o.aP),Math.sin(o.aP),Math.cos(o.aY)*Math.cos(o.aP));
    const a=f.angleTo(o.aim);if(a>1.15){const ax=new V3().crossVectors(f,o.aim);if(ax.lengthSq()>1e-8){ax.normalize();o.aim.copy(f).applyAxisAngle(ax,1.15);aimAngles(o)}}}
  else if(solo){pilotAI(o,dt)}
  else if(alive){o.aim.set(f.x,0,f.z).normalize();o.aY=Math.atan2(f.x,f.z);o.aP=0}
  o.mx=o.my=0;
  if(alive){const L=o.aim.clone().applyQuaternion(o.q.clone().invert()),off=Math.acos(clamp(L.z,-1,1));
    pc=clamp(L.y*7,-1,1);yc=clamp(L.x*4.5,-1,1);
    const lvl=clamp(rt.y*2.5,-1,1),agg=(L.y<0&&off<.4)?clamp(-L.x*4,-1,1):clamp(Math.atan2(-L.x,L.y)*1.6,-1,1),bl=clamp((off-.05)/.2,0,1);
    rc=lvl*(1-bl)+agg*bl;
    if(ctl&&RL!=='wso'){const kr=(k.KeyD?1:0)-(k.KeyA?1:0);if(kr)rc=kr}}
  else{pc=-.25;rc=.7}
  // flight assist (J toggles): no stalls, levels the wings, brings you back to the island
  if(G.fAssist===undefined)G.fAssist=true;
  if(ctl&&k.KeyJ&&!o.jWas){G.fAssist=!G.fAssist;G.banner&&G.banner(G.fAssist?'Flight assist on':'Flight assist off',G.fAssist?'Stall protection and wing levelling. J to turn off.':'Full manual control. You can stall and crash. J to turn the assist back on.')}o.jWas=ctl&&!!k.KeyJ;
  o.fa=null;if(ctl&&RL!=='wso'&&G.fAssist&&!o.dying&&o.gear<.5){
    const C0=o.C;if(o.spd<C0.vmin*1.15){o.thr=Math.min(1,o.thr+dt*1.5);if(pc>0)pc*=clamp((o.spd-C0.vmin*.9)/(C0.vmin*.25),0,1);o.fa='SPEED'}
    const need=0;   // no automatic pull-up: you fly into the ground if you don't pull up yourself
    {const L2=o.aim.clone().applyQuaternion(o.q.clone().invert());if(Math.acos(clamp(L2.z,-1,1))<.12){rc=lerp(rc,clamp(rt.y*3,-1,1),.6)}}
    const dI=Math.hypot(o.x,o.z+45);if(dI>4200&&!need){const back=new V3(-o.x,0,-(o.z+45)).normalize();back.y=.05;o.aim.lerp(back.normalize(),Math.min(1,dt*.8));aimAngles(o);o.fa=o.fa||'RETURNING'}}
  const aglA=o.y-Math.max(G.SEA,G.H(o.x,o.z));o.assist=ctl&&(RL!=='wso'||o.aiLand)&&o.gear>.98&&!o.dying&&aglA<110&&(o.vy||0)<=3;
  if(o.assist){const near=clamp((110-aglA)/60,0,1),kr=RL==='wso'?0:(k.KeyD?1:0)-(k.KeyA?1:0);if(!kr)rc=lerp(rc,clamp(rt.y*3,-1,1),near);
    o.spd+=(C.vmin*1.12-o.spd)*Math.min(1,dt*.5*near);if(!k.KeyW)o.thr=Math.max(.12,o.thr-dt*.4);if(aglA<(RL==='wso'?2.8:10))pc=Math.max(pc,.15)}
  if(o.pd&&alive){rc=clamp(rc+o.pd.roll,-1,1);pc+=o.pd.pitch;if(o.pd.noThr)o.thr=Math.max(0,o.thr-dt*.7)}
  if(o.dying&&alive){rc=clamp(rc+.75,-1,1);pc-=.3;o.thr=Math.max(0,o.thr-dt*.15)}
  const wreck=o.dying||(o.abandoned&&!solo);if(wreck||(P.ride&&P.ride.obj===o&&P.hp<60)){if(Math.random()<dt*(wreck?45:14))G.smoke(o.x,o.y,o.z,{s:1,s1:3.2,life:3.5,a:.65,c:.15,vy:.5});if(wreck&&Math.random()<dt*20)G.explosion&&Math.random()<.05&&G.explosion(o.x,o.y,o.z,.3)}
  const stall=o.spd<C.vmin*.8&&!(ctl&&G.fAssist&&RL!=='wso'&&!o.dying&&o.gear<.5),auth=stall?.3:clamp(o.spd/(C.vmin*1.2),.4,1);
  o.cp=pc;o.cr=rc;{const ea=ctl&&G.fAssist&&RL!=='wso'?1.25:1;o.w.lerp(new V3(pc*C.pr*auth*ea,yc*C.yr*auth*ea,rc*C.rr*Math.max(auth,.5)*ea),Math.min(1,dt*(ea>1?10:8)))}
  o.q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-o.w.x*dt,o.w.y*dt,o.w.z*dt,'XYZ'))).normalize();
  if(stall){const f2=new V3(0,0,1).applyQuaternion(o.q),ax=new V3().crossVectors(f2,new V3(0,-1,0));if(ax.lengthSq()>1e-4){ax.normalize();o.q.premultiply(new THREE.Quaternion().setFromAxisAngle(ax,((1-o.spd/(C.vmin*.8))*1.4+.3)*dt))}}
  const F=new V3(0,0,1).applyQuaternion(o.q),tgt=lerp(C.vmin*.85,C.vmax,o.thr)*(1-(o.type==='biplane'?0:.22*o.gear));
  o.spd+=(tgt-o.spd)*Math.min(1,dt*.25)-F.y*9.8*dt*.9-Math.max(0,Math.abs(o.w.x)-1.1)*o.spd*.02*dt;o.spd=clamp(o.spd,C.vmin*.35,C.vmax*1.4);
  const sink=stall?(1-o.spd/(C.vmin*.8))*14+3:0;o.vx=F.x*o.spd;o.vy=F.y*o.spd-sink;o.vz=F.z*o.spd;if(o.assist){const mx=1.6+aglA*.1;if(o.vy<-mx)o.vy=-mx}
  o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.stall=stall;o.fuel=Math.max(0,o.fuel-dt*o.thr*.0012);o.t+=dt;derive(o);flyPoseQ(o);
  if(o.m.prop)o.m.prop.rotation.z+=dt*(20+o.thr*40);plAnim(o,dt);if(o.sl)o.sl.set(o.x,o.y,o.z,.4+o.thr*.6,1.3);
  const gh=Math.max(G.SEA,G.H(o.x,o.z));
  if(o.gear>.98&&!o.abandoned&&!o.dying&&o.y<gh+GEARH[o.type]+.25&&G.H(o.x,o.z)>G.SEA+.06&&o.vy>-12&&o.spd<C.vmax*.85&&Math.abs(o.roll)<.75&&o.pitch>-.5&&G.normal(o.x,o.z).y>(o.assist?.74:.82)){touchdown(o,gh);return}
  if(o.y<gh+1.2)crashPlane(o,gh);
  if(ctl){const d=Math.hypot(o.x,o.z+45);if(d>4800&&!o.warned&&G.banner){o.warned=1;G.banner('Leaving the battle area','The island is behind you.')}if(d<4400)o.warned=0}}

/* ---------- cockpit ---------- */
function canvasTex(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return{cv,c:cv.getContext('2d'),t}}
function bar(a,b,t,mat,p){const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),L=d.length(),m=new THREE.Mesh(new THREE.BoxGeometry(t,L,t),mat);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UPV,d.normalize());p.add(m);return m}
function facing(mesh){mesh.rotation.y=PI;return mesh}
// canopy shapes match the outside models: [x,y,z,sx,sy,sz] in the aircraft frame
const CANO={f16:[0,.82,3.55,.46,.5,1.55],f22:[0,.92,3.75,.55,.52,1.95],f35:[0,.96,3.7,.56,.52,1.85],a10:[0,1.1,4.1,.6,.6,1.4],f4:[0,.9,3.4,.5,.5,2.4],fighter:[0,.6,.15,.36,.42,1.05]};
let SMUDGE=null;function smudgeTex(){if(SMUDGE)return SMUDGE;const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,S,S);
  for(let i=0;i<140;i++){const r=4+Math.random()*28,px=Math.random()*S,py=Math.random()*S,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(255,255,255,${.05+Math.random()*.12})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
  x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=.6;for(let i=0;i<60;i++){const px=Math.random()*S,py=Math.random()*S,a=Math.random()*PI,l=10+Math.random()*60;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
  for(let i=0;i<40;i++){x.fillStyle='rgba(255,255,255,.25)';x.fillRect(Math.random()*S,Math.random()*S,1.5,1.5)}
  return SMUDGE=new THREE.CanvasTexture(c)}
function domeGlass(ck,D,gold){const geo=new THREE.SphereGeometry(1,48,24,0,PI*2,0,PI*.56);
  const gl=new THREE.MeshPhysicalMaterial({color:gold?0xd8b468:0xb8ccd8,metalness:gold?.6:.1,roughness:.03,transparent:true,opacity:gold?.17:.08,envMapIntensity:1.6,clearcoat:1,clearcoatRoughness:.02,side:THREE.DoubleSide,depthWrite:false});
  const d=new THREE.Mesh(geo,gl);d.scale.set(D.sx,D.sy,D.sz);d.position.set(0,D.cy,D.cz);d.renderOrder=5;ck.add(d);
  const sm=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffffff,alphaMap:smudgeTex(),transparent:true,opacity:.5,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending}));sm.scale.set(D.sx*.995,D.sy*.995,D.sz*.995);sm.position.copy(d.position);sm.renderOrder=6;ck.add(sm);
  // the glass gets visibly thicker and greener toward the sill
  const edge=new THREE.Mesh(new THREE.SphereGeometry(1,48,4,0,PI*2,PI*.42,PI*.14),new THREE.MeshBasicMaterial({color:0x6a8a80,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide}));edge.scale.copy(d.scale);edge.position.copy(d.position);ck.add(edge)}
const domePt=(D,z,ang,ins=.985)=>{const k=Math.sqrt(Math.max(.0001,1-((z-D.cz)/D.sz)**2));return new V3(Math.cos(ang)*D.sx*k*ins,D.cy+Math.sin(ang)*D.sy*k*ins,z)};
function tube(pts,r,m,p){const c=new THREE.CatmullRomCurve3(pts);const o=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(8,pts.length*3),r,8,false),m);p.add(o);return o}
function bow(ck,D,z,r,m,a0=.06,a1=PI-.06){const pts=[];for(let i=0;i<=24;i++)pts.push(domePt(D,z,a0+(a1-a0)*i/24));return tube(pts,r,m,ck)}
function post(ck,D,z0,a0,z1,a1,r,m){const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(domePt(D,z0+(z1-z0)*t,a0+(a1-a0)*t))}return tube(pts,r,m,ck)}
function sills(ck,D,m,z0,z1){for(const s of[-1,1]){const pts=[];for(let i=0;i<=16;i++){const z=z0+(z1-z0)*i/16,p=domePt(D,z,s>0?.02:PI-.02,1.0);pts.push(p)}tube(pts,.018,m,ck);
    const geo=new THREE.BoxGeometry(.045,.028,z1-z0);const b=new THREE.Mesh(geo,m);b.position.set(s*(D.sx*.97),D.cy-.03,(z0+z1)/2);ck.add(b)}}
function glareShield(ck,w,y,z,m){const g=grp();g.position.set(0,y,z);ck.add(g);const h=box(w*.9,.016,.15,m,g,0,0,-.05);h.rotation.x=.16;const lip=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,w,10),m);lip.rotation.z=PI/2;lip.position.set(0,-.006,.04);g.add(lip);return g}
function mirror(ck,p,ry,rx){const g=grp();g.position.copy(p);g.rotation.set(rx,ry,0);ck.add(g);box(.085,.03,.01,M(0x2a2d30,{r:.5,m:.4}),g,0,0,.004);const mm=new THREE.Mesh(new THREE.PlaneGeometry(.077,.024),new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.04,envMapIntensity:1.8}));mm.position.z=-.008;mm.rotation.y=PI;g.add(mm);return g}
const FRAMES={f16:{bows:[-.6],arch:false},f22:{bows:[],arch:false},f35:{bows:[-.55],arch:false},a10:{bows:[-.5,.9],arch:true},f4:{bows:[-.9,.3,1.3],arch:true},fighter:{bows:[],arch:true}};
// the cockpit tub: lower panel, side consoles with switches, throttle and stick, so the floor is closed in
function cockpitTub(ck,pw,ph,py,pz){const gr=M(0x2c3034,{r:.8,m:.2}),dk=M(0x111214,{r:.9}),lo=py-ph/2;
  box(pw+.12,.5,.04,gr,ck,0,lo-.25,pz+.01).rotation.x=.18;box(pw+.5,.04,1.1,dk,ck,0,lo-.52,pz-.45);
}
function canopyRig(ck,o){const t=o.type,key=t==='jet'?o.v:'fighter',E=o.C.eye;let D;
  const c0=o.cano||(t==='jet'?CANO[key]||CANO.f16:null);if(c0)D={cy:c0[1]-E[1],cz:c0[2]-E[2],sx:c0[3]*1.02,sy:c0[4]*1.02,sz:c0[5]*1.02};else D={cy:-.3,cz:.08,sx:.43,sy:.5,sz:1.12};
  const gold=key==='f22'||key==='f35';const n0=ck.children.length;domeGlass(ck,D,gold);
  const fr=M(0x1d2023,{r:.45,m:.55}),seal=M(0x0c0d0e,{r:.95}),F=FRAMES[key]||FRAMES.f16;
  for(const fz of F.bows){bow(ck,D,D.cz+fz*1.02,.024,fr);bow(ck,D,D.cz+fz*1.02+.03,.012,seal)}
  if(F.arch){const z=D.cz+D.sz*.62;bow(ck,D,z,.03,fr);for(const s of[-1,1])post(ck,D,z,s>0?.5:PI-.5,D.cz+D.sz*.93,s>0?1.2:PI-1.2,.022,fr)}
  bow(ck,D,D.cz+D.sz*.93,.016,seal);bow(ck,D,D.cz-D.sz*.86,.026,fr);for(const s2 of[-1,1]){box(.02,.022,D.sz*1.75,fr,ck,s2*D.sx*.985,D.cy+.012,D.cz+.02)}
  const n1=ck.children.length;sills(ck,D,fr,D.cz-D.sz*.85,D.cz+D.sz*.9);const n2=ck.children.length;
  // rear-view mirrors on the forward frame, the headrest and canopy actuator behind the pilot
  if(F.arch){const mz=D.cz+D.sz*.6;for(const s of[-1,1])mirror(ck,domePt(D,mz,s>0?.95:PI-.95,.95),s*.45,-.2)}
  const n3=ck.children.length;
  box(.36,.42,.12,M(0x2b2e2a,{r:.85}),ck,0,-.08,-.42);box(.3,.16,.1,M(0x3a3d36,{r:.9}),ck,0,.17,-.42);
  if(t==='jet')for(const s of[-1,1]){const yy=-.24;box(.03,.03,.9,M(0x8a8f92,{m:.8,r:.35}),ck,s*(D.sx*.9),yy,D.cz-.1)}
  {const mv=[...ck.children.slice(n0,n1),...ck.children.slice(n2,n3)];const hg=grp();hg.position.set(0,D.cy,D.cz-D.sz*.92);ck.add(hg);ck.updateMatrixWorld(true);for(const c of mv)hg.attach(c);o.ckH=hg}
  return D}
function carveCockpit(o,D){const hx=(D?D.sx*.97:.42),loc=[[1,0,0,-hx],[-1,0,0,-hx],[0,1,0,-.6],[0,-1,0,-.8],[0,0,1,-.78],[0,0,-1,-.6]].map(a=>new THREE.Plane(new V3(a[0],a[1],a[2]),a[3]));
  const wp=loc.map(p=>p.clone());o.clip={loc,wp};G.R.localClippingEnabled=true;
  o.g.traverse(c=>{if(!c.isMesh)return;let q=c;while(q&&q!==o.g){if(q===o.ck||q===o.gearG)return;q=q.parent}const ms=Array.isArray(c.material)?c.material:[c.material];
    c.material=Array.isArray(c.material)?ms.map(m=>clipM(m,wp)):clipM(c.material,wp)})}
// clipped surfaces draw both faces: where the cut goes through a thin part you see its inside, never a sliver of sky
function clipM(m,wp){if(!m||m.transparent)return m;const n=m.clone();n.clippingPlanes=wp;n.clipIntersection=true;n.clipShadows=false;n.side=THREE.DoubleSide;return n}
function seatedIn(o){return !!(P.ride&&P.ride.obj===o)&&!(o.seq&&(o.seq.kind==='in'?o.seq.t<o.seq.dur-.45:o.seq.t>.45))}
function carveUpdate(o){if(!o.clip)return;const ins=seatedIn(o);if(o.clipE)o.clipE.forEach((p,i)=>{if(ins){o.ck.updateMatrixWorld(true);p.copy(o.clip.loc[i]).applyMatrix4(o.ck.matrixWorld)}else p.set(new V3(0,1,0),1e6)});if(!ins&&o.extCk){carveOutside(o);return}o.ck.updateMatrixWorld(true);const mw=o.ck.matrixWorld;
  o.clip.loc.forEach((p,i)=>{if(ins)o.clip.wp[i].copy(p).applyMatrix4(mw);else o.clip.wp[i].set(new V3(0,1,0),1e6)})}
/* ---------- the cockpit's inner walls ----------
   Seated, the fuselage skin is cut away in a box round your head so it never blocks the view. Below the canopy sill that box is lined:
   side walls, a front wall behind the panel, a back wall behind the seat and a floor, each wall's top edge following the real skin of
   this aircraft (found by casting rays down onto the model), so there is never a gap to the sky or into the fuselage. Then consoles,
   pedals and the seat on top of it. The biplane gets a real open cockpit: an opening cut in the top decking with a padded rim. */
const LRC=new THREE.Raycaster();
function skinList(o){const L=[];o.g.updateMatrixWorld(true);
  o.g.traverse(c=>{if(!c.isMesh)return;const ms=Array.isArray(c.material)?c.material:[c.material];if(ms.some(m=>!m||m.transparent))return;if(c.name==='canopy'||c.name==='coaming')return;
    let q=c;while(q&&q!==o.g){if(!q.visible||q===o.ck||q===o.gearG||q.name==='pilot'||q.name==='pilotMe'||q===o.extCk)return;q=q.parent}L.push(c)});return L}
// the height of the skin under (x,z) in the cockpit frame, looking down from yTop; null if there is none
function skinY(o,L,x,z,yTop,yMin){const ck=o.ck;ck.updateMatrixWorld(true);const a=ck.localToWorld(new V3(x,yTop,z)),b=ck.localToWorld(new V3(x,yMin,z)),d=b.clone().sub(a),len=d.length();
  LRC.set(a,d.normalize());LRC.far=len;LRC.near=0;const h=LRC.intersectObjects(L,false);return h.length?yTop-h[0].distance:null}
// a wall: a run of [x,z,yBottom,yTop] points, uv in metres so a 1 m texture tiles
function wallGeo(pts){const pos=[],uv=[],idx=[];let d=0;pts.forEach((p,i)=>{if(i)d+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);pos.push(p[0],p[2],p[1],p[0],p[3],p[1]);uv.push(d,p[2],d,p[3])});
  for(let i=0;i<pts.length-1;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
// what the inside of the cockpit is painted: modern dark gull grey, American interior green or German grey-black in the 1940s, doped linen in 1914-18
function linerScheme(o){if(o.type==='biplane')return{base:'#b9a57c',rib:'#6a4a2a',wood:true,col:0xb9a57c};if(o.type==='fighter'){const en=o.m&&o.m.g&&o.m.g.userData.en;return en?{base:'#3a3d3c',rib:'#2a2c2b',col:0x3a3d3c}:{base:'#5d6a3c',rib:'#45502c',col:0x5d6a3c}}
  return{base:'#43484d',rib:'#33373b',col:0x43484d}}
const LTEX={};function linerTex(S){const k=S.base+S.rib;if(LTEX[k])return LTEX[k];const T=canvasTex(512,512),x=T.c,W=512;x.fillStyle=S.base;x.fillRect(0,0,W,W);
  for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.03)':'rgba(0,0,0,.05)';x.fillRect(Math.random()*W,Math.random()*W,2+Math.random()*6,1+Math.random()*3)}
  if(S.wood){// linen over the frame: the wooden longerons and uprights show through as darker bands, with lacing
    for(const yy of[.18,.72]){x.fillStyle=S.rib;x.fillRect(0,W*(1-yy)-14,W,28);x.fillStyle='rgba(255,230,180,.15)';x.fillRect(0,W*(1-yy)-14,W,4)}
    for(const xx of[.1,.6]){x.fillStyle=S.rib;x.fillRect(W*xx-10,0,20,W)}x.strokeStyle='rgba(60,40,20,.6)';x.lineWidth=1.2;for(let i=0;i<W;i+=12){x.beginPath();x.moveTo(i,W*.5-3);x.lineTo(i+6,W*.5+3);x.stroke()}}
  else{// frames every 25 cm and a stringer, riveted
    for(let i=0;i<4;i++){const fx=i*W/4+20;x.fillStyle=S.rib;x.fillRect(fx,0,18,W);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(fx,0,3,W);x.fillStyle='rgba(0,0,0,.35)';for(let r=6;r<W;r+=14){x.beginPath();x.arc(fx+9,r,1.6,0,7);x.fill()}}
    x.fillStyle=S.rib;x.fillRect(0,W*.55,W,10);x.fillStyle='rgba(0,0,0,.3)';for(let r=4;r<W;r+=13){x.beginPath();x.arc(r,W*.55+5,1.4,0,7);x.fill()}
    x.fillStyle='rgba(225,215,170,.85)';x.fillRect(W*.32,W*.18,80,34);x.fillStyle='#222';x.font='bold 11px system-ui';x.fillText('NO STEP',W*.32+12,W*.18+14);x.font='9px system-ui';x.fillText('HYD LINE 3000 PSI',W*.32+4,W*.18+28)}
  T.t.wrapS=T.t.wrapT=THREE.RepeatWrapping;T.t.needsUpdate=true;return LTEX[k]=T.t}
// a console top: panels of switches, knobs and lights, drawn in a canvas and given real switches and knobs where the drawing shows them
function consoleTop(o,ck,cx,cz,w,L,y,side){const jet=o.type==='jet',ww2=o.type==='fighter',T=canvasTex(256,Math.round(256*L/w)),x=T.c,W=T.cv.width,H=T.cv.height;
  x.fillStyle=jet?'#16181a':ww2?'#262826':'#3a2818';x.fillRect(0,0,W,H);x.save();x.translate(W,H);x.rotate(PI);
  const parts=[],N=jet?6:4,LBL=jet?(side>0?['FUEL','ENG','EXT LT','COMM 1','IFF','ANTI-ICE','AUX','JETT']:['ECS','OXY','INS','LIGHTS','SENSOR','ELEC','TEST','AVIONICS']):ww2?(side>0?['FUEL','TRIM','MIX','PROP']:['RADIO','OXYGEN','IGN','GUNS']):['MAG','FUEL','AIR','OIL'];
  for(let i=0;i<N;i++){const y0=i*H/N+6,y1=(i+1)*H/N-6;x.fillStyle=jet?'#1f2224':'#2e302c';x.fillRect(8,y0,W-16,y1-y0);x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;x.strokeRect(8,y0,W-16,y1-y0);
    for(const[sx,sy]of[[16,y0+8],[W-16,y0+8],[16,y1-8],[W-16,y1-8]]){x.fillStyle='#777';x.beginPath();x.arc(sx,sy,3,0,7);x.fill()}
    x.fillStyle=jet?'#e8e8e0':'#e8dcb8';x.font=`bold ${jet?17:15}px system-ui`;x.textAlign='center';x.fillText(LBL[i%LBL.length],W/2,y0+26);
    const n=jet?3:2;for(let k=0;k<n;k++){const px=W*(k+1)/(n+1),py=(y0+y1)/2+10,kind=(i+k)%3;x.font='11px system-ui';x.fillText(kind===0?'ON  OFF':kind===1?'NORM':'',px,py+30);parts.push({kind,px,py})}}
  x.restore();T.t.needsUpdate=true;
  const top=new THREE.Mesh(new THREE.PlaneGeometry(w,L),new THREE.MeshStandardMaterial({map:T.t,roughness:.7,metalness:.15}));top.rotation.x=-PI/2;top.position.set(cx,y+.002,cz);ck.add(top);
  const sw=M(0xc8c8c0,{m:.7,r:.3}),kn=M(0x1a1a1a,{r:.5}),lens=[0x30ff60,0xffb020,0xff3020];
  for(const p of parts){const lx=cx+w/2-p.px/W*w,lz=cz+L/2-p.py/H*L;
    if(p.kind===0){cyl(.008,.008,.006,sw,ck,lx,y+.003,lz,10);const lv=cyl(.0025,.0035,.028,sw,ck,lx,y+.016,lz,6);lv.rotation.x=Math.random()<.5?.35:-.35}
    else if(p.kind===1){cyl(.016,.018,.016,kn,ck,lx,y+.008,lz,14);box(.003,.004,.014,M(0xe8e8e0,{r:.5}),ck,lx,y+.017,lz+.002)}
    else{const c=lens[Math.floor(Math.random()*3)];cyl(.007,.007,.006,M(c,{em:c,ei:.35,r:.3}),ck,lx,y+.003,lz,10)}}}
function cockpitLiner(o,box6){const ck=o.ck,S=linerScheme(o),tex=linerTex(S),wm=new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.82,metalness:.12,side:DS}),
  fm=new THREE.MeshStandardMaterial({color:S.wood?0x5a3c22:0x1c1e20,map:S.wood?A.tex.wood:A.tex.metal,roughness:.9,metalness:S.wood?0:.3,side:DS}),L=skinList(o),g=grp();g.name='liner';ck.add(g);
  const{poly,yF,yTop,cap}=box6,n=poly.length,tops=[],cx0=poly.reduce((q,p)=>q+p[0],0)/n,cz0=poly.reduce((q,p)=>q+p[1],0)/n;
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n],seg=Math.max(3,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.06)),pts=[];
    for(let k=0;k<=seg;k++){const t=k/seg,px=a[0]+(b[0]-a[0])*t,pz=a[1]+(b[1]-a[1])*t;
      // the skin anywhere just inside this wall is cut away too, so the wall rises to the highest skin within 25 cm inward of it
      const ix=cx0-px,iz=cz0-pz,il=Math.hypot(ix,iz)||1;let y=null;for(let j=0;j<=5;j++){const d=j*.05,h=skinY(o,L,px+ix/il*d,pz+iz/il*d,yTop,yF);if(h!=null&&(y==null||h>y))y=h}
      y=y==null?cap(px,pz):Math.min(y+.004,cap(px,pz));pts.push([px,pz,yF,Math.max(yF,y)])}
    tops.push(pts);g.add(new THREE.Mesh(wallGeo(pts),wm))}
  // the floor
  const sh=new THREE.Shape();poly.forEach(([px,pz],i)=>i?sh.lineTo(px,-pz):sh.moveTo(px,-pz));const fl=new THREE.Mesh(new THREE.ShapeGeometry(sh),fm);fl.rotation.x=-PI/2;fl.position.y=yF+.002;g.add(fl);
  g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true}});o.liner={g,tops};return g}
// jets and the 1940s fighter: the box that is cut away, and what goes in it
function jetLiner(o,D,pw,ph,py,pz){const hx=D.sx*.97-.004,z0=-.6+.004,z1=.78-.004,yF=-.8+.004,sill=D.cy,ck=o.ck;
  const poly=[[hx,z1],[-hx,z1],[-hx,z0],[hx,z0]];
  cockpitLiner(o,{poly,yF,yTop:.9,cap:(px,pz)=>pz>z1-.01?Math.max(sill,py+ph/2+.03):sill});
  // consoles along both walls, at elbow height, with the throttle quadrant on the left one
  const yc=Math.min(-.47,sill-.06),inn=Math.min(.24,hx-.12),w=hx-inn,cz=-.04,Lc=1.0,dk=M(0x202326,{r:.6,m:.3}),jet=o.type==='jet';
  for(const s of[-1,1]){const cx=s*(inn+w/2);box(w,yc-yF,Lc,dk,ck,cx,(yc+yF)/2,cz);consoleTop(o,ck,cx,cz,w-.01,Lc-.01,yc,s)}
  o.ckIn={hx,yc,inn};
  // rudder pedals, and (jets) the ejection handle at the front of the seat
  for(const s of[-1,1]){const pv=grp();pv.position.set(s*.13,yF+.12,.62);pv.rotation.x=-.35;ck.add(pv);box(.08,.14,.012,M(0x2a2c2e,{m:.5,r:.5}),pv,0,0,0);for(let i=0;i<3;i++)box(.08,.006,.004,M(0x111111),pv,0,-.04+i*.04,-.008);box(.012,.012,.12,M(0x555,{m:.6}),pv,0,-.07,.06)}
  if(jet){const yl=M(0xd8b020,{r:.5}),bk=M(0x111111,{r:.6});const r=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,6,18,PI),yl);r.position.set(0,yF+.2,-.05);r.rotation.x=-.3;ck.add(r);
    for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.TorusGeometry(.0455,.0085,6,3,PI/12),bk);b.rotation.set(-.3,0,i*PI/5+.1);b.position.copy(r.position);ck.add(b)}
    // the ejection seat's sides either side of you, yellow-and-black firing handles on top of them
    for(const s of[-1,1]){box(.05,.32,.5,M(0x26282a,{r:.6,m:.3}),ck,s*.25,yF+.16,-.33);const hd=box(.03,.05,.12,yl,ck,s*.25,yF+.35,-.2);for(let i=0;i<3;i++)box(.031,.051,.012,bk,ck,s*.25,yF+.35,-.25+i*.04)}}
  else{// the 1940s: a trim wheel on the left wall, the canopy crank on the right, a compass on the floor, the seat bucket with its harness
    const tw=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.02,20),M(0x161616,{r:.5}));tw.rotation.z=PI/2;tw.position.set(hx-.012,yc-.1,.18);ck.add(tw);
    const cr=grp();cr.position.set(-hx+.02,sill-.1,-.05);ck.add(cr);box(.02,.02,.1,M(0x2a2a2a,{m:.6}),cr,0,0,.05);cyl(.012,.012,.05,M(0x8a1a10,{r:.5}),cr,-.03,0,.1,8).rotation.z=PI/2;
    const cp=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10,0,PI*2,0,PI/2),M(0x1a1a1a,{r:.3,m:.3}));cp.position.set(0,yF+.02,.5);ck.add(cp);
    const bucket=M(0x3a3c38,{r:.6,m:.4});box(.42,.04,.36,bucket,ck,0,yF+.24,-.3);box(.42,.4,.03,bucket,ck,0,yF+.44,-.5);for(const s of[-1,1])box(.03,.2,.36,bucket,ck,s*.21,yF+.34,-.3);
    const web=M(0x8a7a5a,{map:A.tex.fabric,r:.95});for(const s of[-1,1]){box(.05,.006,.4,web,ck,s*.1,yF+.27,-.15);box(.05,.006,.3,web,ck,s*.18,yF+.3,-.35).rotation.y=s*.4}}}
// the biplane: cut an opening in the decking with chamfered corners, lined with doped linen over the wooden frame, floorboards,
// a wicker seat, and a padded leather rim round the edge
function biplaneCockpit(o){const ck=o.ck,a=.25,z0=-.3,z1=.42,c=.09,yF=-.7;
  const poly=[[a,z1-c],[a-c,z1],[-a+c,z1],[-a,z1-c],[-a,z0+c],[-a+c,z0],[a-c,z0],[a,z0+c]];
  // the round coaming ring of the model is replaced by a rim that follows this opening
  o.g.traverse(m=>{if(m.isMesh&&m.geometry&&m.geometry.type==='TorusGeometry'&&Math.abs((m.geometry.parameters.radius||0)-.32)<.001){m.visible=false;o.ring0=m}});
  cockpitLiner(o,{poly,yF,yTop:.5,cap:()=>-.08});const tops=o.liner.tops;
  const rim=[];for(const t of tops)for(let k=0;k<t.length-1;k++){const p=t[k];rim.push(new V3(p[0]*1.04,p[3]+.012,p[1]+(p[1]>0?.02:-.02)*Math.abs(p[1]/z1)))}
  const curve=new THREE.CatmullRomCurve3(rim,true),lth=M(0x3a2214,{r:.7});const rm=new THREE.Mesh(new THREE.TubeGeometry(curve,96,.032,8,true),lth);rm.name='coaming';ck.add(rm);
  // planes cut: four sides and four chamfers, from the floor up through the decking
  const r2=Math.SQRT1_2,planes=[[1,0,0,-a],[-1,0,0,-a],[0,0,1,-z1],[0,0,-1,z0],[r2,0,r2,-(a-c+z1)*r2],[-r2,0,r2,-(a-c+z1)*r2],[r2,0,-r2,-(a-c-z0)*r2],[-r2,0,-r2,-(a-c-z0)*r2],[0,1,0,-.6],[0,-1,0,yF+.004]];
  const loc=planes.map(p=>new THREE.Plane(new V3(p[0],p[1],p[2]),p[3]));const wp=loc.map(p=>p.clone());o.clip={loc,wp};G.R.localClippingEnabled=true;
  o.g.traverse(m=>{if(!m.isMesh)return;let q=m;while(q&&q!==o.g){if(q===o.ck||q===o.gearG)return;q=q.parent}m.material=Array.isArray(m.material)?m.material.map(x=>clipM(x,wp)):clipM(m.material,wp)});
  // floorboards, a wicker seat behind you, and the hand pump for the fuel pressure
  const wd=M(0x6a4a2a,{map:A.tex.wood,r:.7});for(let i=-1;i<=1;i++)box(.14,.02,.6,wd,ck,i*.15,yF+.012,.05);
  const wk=M(0x9a7a48,{map:A.tex.fabric,r:.95});const sb=new THREE.Mesh(new THREE.CylinderGeometry(.21,.19,.34,18,1,true,-PI*.75,PI*1.5),new THREE.MeshStandardMaterial({color:0x9a7a48,map:A.tex.fabric,roughness:.95,side:DS}));sb.position.set(0,yF+.3,-.12);sb.rotation.y=PI;ck.add(sb);
  cyl(.2,.2,.04,wk,ck,0,yF+.16,-.12,18);box(.02,.16,.02,M(0x2a2a2a,{m:.6}),ck,a-.05,yF+.25,.25);cyl(.015,.015,.05,wd,ck,a-.05,yF+.35,.25,8).rotation.z=PI/2}
function buildCockpit(o){const t=o.type,ck=grp();ck.position.set(...o.C.eye);o.g.add(ck);o.ck=ck;
  const frame=M(t==='biplane'?0x4a3a2a:0x2a2d30,{r:.55,m:t==='biplane'?0:.5}),dark=M(0x18191a,{r:.8}),leather=M(0x3a2618,{r:.9}),
    glass=new THREE.MeshStandardMaterial({color:0xa8c0d0,transparent:true,opacity:t==='biplane'?.12:.06,roughness:.05,metalness:.9,depthWrite:false,side:THREE.DoubleSide});
  const pw=t==='biplane'?.36:.64,ph=t==='biplane'?.2:.31,pz=t==='biplane'?.36:.66,py=t==='biplane'?-.4:-.33;
  o.panel=canvasTex(1024,Math.round(1024*ph/pw));
  const pm=new THREE.MeshStandardMaterial({map:o.panel.t,emissive:0xffffff,emissiveMap:o.panel.t,emissiveIntensity:.38,roughness:.75});
  const pnl=facing(new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),pm));pnl.position.set(0,py,pz);pnl.rotation.x=.12;ck.add(pnl);
  box(pw+.05,ph+.04,.03,t==='biplane'?M(0x5a3c22,{map:A.tex.wood}):dark,ck,0,py,pz+.02).rotation.x=.12;
  box(pw+.1,.04,.14,t==='biplane'?leather:dark,ck,0,py+ph/2+.03,pz+.1);
  if(t==='jet'){
    o.D=canopyRig(ck,o);glareShield(ck,pw,py+ph/2+.012,pz-.02,M(0x141516,{r:.97}));cockpitTub(ck,pw,ph,py,pz);
    for(const s of[-1,1])bar([s*.075,-.15,.55],[s*.075,-.07,.55],.012,frame,ck);
    o.hudC=canvasTex(512,512);const hm=new THREE.MeshBasicMaterial({map:o.hudC.t,transparent:true,depthWrite:false,toneMapped:false});
    const hg=facing(new THREE.Mesh(new THREE.PlaneGeometry(.17,.17),hm));hg.position.set(0,0,.55);ck.add(hg);
    const cmb=facing(new THREE.Mesh(new THREE.PlaneGeometry(.17,.17),glass));cmb.position.set(0,0,.551);ck.add(cmb);
    box(.11,.025,.05,dark,ck,0,-.095,.56)}
  else if(t==='fighter'){
    o.D=canopyRig(ck,o);glareShield(ck,pw,py+ph/2+.012,pz-.02,M(0x1a1714,{r:.95}));cockpitTub(ck,pw,ph,py,pz);
    const ap=new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),new THREE.MeshPhysicalMaterial({color:0x9fb2a8,transparent:true,opacity:.1,roughness:.02,clearcoat:1,depthWrite:false,side:THREE.DoubleSide}));ap.position.set(0,-.02,.6);ap.rotation.x=-.5;ap.rotation.y=PI;ck.add(ap);
    box(.05,.03,.1,dark,ck,0,-.07,.52);const sc=canvasTex(256,256);drawReflector(sc.c);sc.t.needsUpdate=true;
    const sm=new THREE.MeshBasicMaterial({map:sc.t,transparent:true,depthWrite:false,toneMapped:false});
    const sg=facing(new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),sm));sg.position.set(0,0,.5);ck.add(sg);const sgl=facing(new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),glass));sgl.position.set(0,0,.501);ck.add(sgl)}
  else{ // biplane: twin guns on the cowling, ring-and-bead sight, little windscreen
    const gm=M(0x1e1f1f,{m:.7,r:.45});for(const s of[-1,1]){box(.075,.085,.55,gm,ck,s*.14,-.13,.72);cylZ(.035,.035,.5,gm,ck,s*.14,-.11,1.2,10);box(.02,.05,.06,M(0x8a7a5a,{m:.6}),ck,s*.18,-.07,.55)}
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.05,.004,6,28),gm);ring.position.set(0,0,.95);ck.add(ring);bar([0,-.05,.95],[0,-.085,.95],.006,gm,ck);
    for(const a of[0,PI/2])bar([Math.cos(a)*.05,Math.sin(a)*.05,.95],[-Math.cos(a)*.05,-Math.sin(a)*.05,.95],.0025,gm,ck);
    A.mesh(new THREE.SphereGeometry(.007,8,6),gm,ck,0,0,1.65);bar([0,0,1.65],[0,-.1,1.65],.006,gm,ck);
    const ws=facing(new THREE.Mesh(new THREE.PlaneGeometry(.34,.13),glass));ws.position.set(0,-.08,.42);ws.rotation.x=-.3;ck.add(ws);bar([-.17,-.15,.44],[-.17,-.02,.4],.012,frame,ck);bar([.17,-.15,.44],[.17,-.02,.4],.012,frame,ck)}
  if(t==='jet'&&GLASS(o.v))glassControls(o,pnl,pw,ph);o.pT=0;drawPanel(o);if(o.D){jetLiner(o,o.D,pw,ph,py,pz);carveCockpit(o,o.D)}else if(t==='biplane')biplaneCockpit(o);buildControls(o)}
function drawReflector(c){c.clearRect(0,0,256,256);c.shadowColor='rgba(40,10,0,.8)';c.shadowBlur=4;c.strokeStyle='rgba(255,150,60,.95)';c.fillStyle='rgba(255,150,60,.95)';c.lineWidth=3;
  c.beginPath();c.arc(128,128,86,0,7);c.stroke();c.lineWidth=2;c.beginPath();c.arc(128,128,30,0,7);c.stroke();c.beginPath();c.arc(128,128,4,0,7);c.fill();
  for(const[a,b,x,y]of[[128,10,128,60],[128,196,128,246],[10,128,60,128],[196,128,246,128]]){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()}}
function dial(c,x,y,r,v0,v1,val,label,o={}){c.save();c.translate(x,y);const g=c.createRadialGradient(0,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#24262a');g.addColorStop(1,'#0c0d0e');
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.lineWidth=r*.09;c.strokeStyle=o.bezel||'#4a4c50';c.stroke();
  const sw=o.full?PI*2:PI*1.5,st=o.full?-PI/2:PI*.75,n=o.ticks||10;c.strokeStyle='#e8e4d8';c.fillStyle='#e8e4d8';c.font=`600 ${Math.round(r*.2)}px system-ui`;c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<=n*2;i++){if(o.full&&i===n*2)break;const a=st+i/(n*2)*sw,maj=i%2===0;c.lineWidth=maj?r*.045:r*.025;c.beginPath();c.moveTo(Math.cos(a)*r*(maj?.7:.78),Math.sin(a)*r*(maj?.7:.78));c.lineTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86);c.stroke();
    if(maj&&o.nums){const v=o.nums[i/2];if(v!=null)c.fillText(v,Math.cos(a)*r*.52,Math.sin(a)*r*.52)}}
  c.fillStyle='#b8b4a8';c.font=`600 ${Math.round(r*.15)}px system-ui`;c.fillText(label,0,r*.4);
  if(o.redFrom!=null){c.strokeStyle='#c8302a';c.lineWidth=r*.07;c.beginPath();c.arc(0,0,r*.82,st+o.redFrom*sw,st+sw);c.stroke()}
  const tt=o.full?((val-v0)/(v1-v0))%1:clamp((val-v0)/(v1-v0),0,1),a=st+tt*sw;c.strokeStyle=o.needle||'#ffffff';c.lineWidth=r*.07;c.lineCap='round';
  c.beginPath();c.moveTo(-Math.cos(a)*r*.15,-Math.sin(a)*r*.15);c.lineTo(Math.cos(a)*r*.78,Math.sin(a)*r*.78);c.stroke();
  if(o.n2!=null){const a2=st+((o.n2-v0)/(v1-v0))%1*sw;c.lineWidth=r*.1;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a2)*r*.48,Math.sin(a2)*r*.48);c.stroke()}
  c.fillStyle='#333';c.beginPath();c.arc(0,0,r*.09,0,7);c.fill();c.restore()}
function adi(c,x,y,r,pitch,bank){c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,7);c.clip();c.rotate(-bank);const py=pitch*r*1.5;
  c.fillStyle='#3d7fc4';c.fillRect(-r*2,-r*3+py,r*4,r*3);c.fillStyle='#7a5230';c.fillRect(-r*2,py,r*4,r*3);c.strokeStyle='#fff';c.lineWidth=r*.035;c.beginPath();c.moveTo(-r*2,py);c.lineTo(r*2,py);c.stroke();
  c.lineWidth=r*.025;for(let d=-30;d<=30;d+=10){if(!d)continue;const yy=py-d*PI/180*r*1.5,w=r*(d%20?.18:.32);c.beginPath();c.moveTo(-w,yy);c.lineTo(w,yy);c.stroke()}
  c.restore();c.save();c.translate(x,y);c.lineWidth=r*.09;c.strokeStyle='#4a4c50';c.beginPath();c.arc(0,0,r,0,7);c.stroke();
  c.strokeStyle='#ffa020';c.lineWidth=r*.06;c.beginPath();c.moveTo(-r*.55,0);c.lineTo(-r*.18,0);c.lineTo(-r*.08,r*.1);c.moveTo(r*.55,0);c.lineTo(r*.18,0);c.lineTo(r*.08,r*.1);c.stroke();
  c.fillStyle='#ffa020';c.beginPath();c.arc(0,0,r*.04,0,7);c.fill();c.restore()}
function lamp(c,x,y,w,h,txt,on,col){c.fillStyle=on?col:'#2a2a28';c.fillRect(x,y,w,h);c.strokeStyle='#555';c.lineWidth=2;c.strokeRect(x,y,w,h);c.fillStyle=on?'#111':'#666';c.font=`700 ${Math.round(h*.42)}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x+w/2,y+h/2+1)}
function screws(c,W,H){c.fillStyle='#6a6a66';for(const[x,y]of[[14,14],[W-14,14],[14,H-14],[W-14,H-14]]){c.beginPath();c.arc(x,y,6,0,7);c.fill()}}
function drawPanel(o){if(o.type==='jet'&&GLASS(o.v)&&o.cau)return drawGlass(o);const P2=o.panel,c=P2.c,W=P2.cv.width,H=P2.cv.height,t=o.type,kmh=o.spd*3.6,alt=Math.max(0,o.y-G.SEA),hdg=((PI-o.yaw)/(2*PI)*360+720)%360,vs=o.vy||0,gl=1+o.w.x*o.spd/9.81;
  if(t==='biplane'){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7a5432');g.addColorStop(1,'#5a3a20');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.strokeStyle='rgba(40,20,8,.25)';c.lineWidth=2;for(let i=0;i<30;i++){c.beginPath();c.moveTo(0,i*16+Math.sin(i)*4);c.bezierCurveTo(W*.3,i*16+8,W*.6,i*16-6,W,i*16+3);c.stroke()}
    dial(c,150,H/2,120,0,200,kmh,'KM/H',{nums:[0,40,80,120,160,200],ticks:5,bezel:'#8a7a5a'});dial(c,400,H/2,120,0,1000,alt%1000,'ALT m',{full:1,nums:[0,2,4,6,8],ticks:5,bezel:'#8a7a5a'});
    dial(c,650,H/2,120,0,1600,(o.eng>=1||o.eng==null?600+o.thr*1000:o.eng*600),'R.P.M.',{nums:[0,4,8,12,16],ticks:5,redFrom:.85,bezel:'#8a7a5a'});dial(c,890,H/2,105,0,360,hdg,'COMPASS',{full:1,nums:['N','E','S','W'],ticks:4,bezel:'#8a7a5a',needle:'#ffb040'});screws(c,W,H)}
  else{c.fillStyle=t==='jet'?'#2c3033':'#161616';c.fillRect(0,0,W,H);c.fillStyle=t==='jet'?'#353a3e':'#1d1d1d';c.fillRect(10,10,W-20,H-20);screws(c,W,H);
    const top=H*.33,bot=H*.76;
    dial(c,150,top,105,0,t==='jet'?1000:700,kmh,'KM/H',{nums:t==='jet'?[0,200,400,600,800,1000]:[0,140,280,420,560,700],ticks:5,redFrom:.9});
    adi(c,W/2,top+10,130,o.pitch,o.roll);
    dial(c,W-150,top,105,0,1000,alt%1000,'ALT',{full:1,nums:[0,2,4,6,8],ticks:5,n2:(alt/10)%1000});
    dial(c,150,bot,85,-50,50,vs,'CLIMB',{nums:[-50,-25,0,25,50].map(v=>v/5),ticks:4});
    dial(c,W/2,bot+18,88,0,360,hdg,'HDG',{full:1,nums:['N','E','S','W'],ticks:4,needle:'#ffb040'});
    dial(c,W/2-205,bot,70,0,110,engRPM(o),t==='jet'?'RPM %':'RPM',{nums:[0,,,,,110],ticks:5,redFrom:.9});
    dial(c,W/2+205,bot,70,-3,9,gl,'G',{nums:[-3,0,3,6,9],ticks:4,redFrom:.8,needle:gl>6?'#ff5040':'#fff'});
    dial(c,W-150,bot,85,0,1,o.fuel,'FUEL',{nums:['E',,'½',,'F'],ticks:4,redFrom:null});
    const ly=16;lamp(c,40,ly,120,32,'ARM',o.ammo>0,'#4ad06a');lamp(c,170,ly,120,32,'STALL',o.stall,'#ff4a3a');lamp(c,W-290,ly,120,32,t==='jet'?'LOCK':'GUNS',t==='jet'?!!o.lock:o.ammo>0,'#ffb02a');lamp(c,W-160,ly,120,32,'BOMB '+o.bombs,o.bombs>0,'#d0c060');const bl=(G.time*6|0)%2;lamp(c,300,ly,120,32,'PULL UP',o.gpw&&bl,'#ff3a2a');if(t==='jet')lamp(c,W-420,ly,120,32,'MISSILE',!!o.inc&&bl,'#ff3a2a')}
  P2.t.needsUpdate=true}
function drawHud(o){const H=o.hudC,c=H.c,S=512,k=1656,pitch=o.pitch,bank=o.roll;c.clearRect(0,0,S,S);const col='rgba(110,255,150,.98)';c.shadowColor='rgba(0,30,10,.85)';c.shadowBlur=4;c.strokeStyle=col;c.fillStyle=col;c.lineWidth=3.5;c.font='700 24px system-ui';c.textAlign='center';c.textBaseline='middle';
  c.save();c.translate(256,256);c.rotate(-bank);for(let d=-90;d<=90;d+=5){const a=pitch-d*PI/180;if(Math.abs(a)>.16)continue;const y=Math.tan(a)*k;
    if(d===0){c.beginPath();c.moveTo(-230,y);c.lineTo(-40,y);c.moveTo(40,y);c.lineTo(230,y);c.stroke()}
    else{c.setLineDash(d<0?[10,8]:[]);c.beginPath();c.moveTo(-120,y+(d<0?-10:10));c.lineTo(-120,y);c.lineTo(-45,y);c.moveTo(45,y);c.lineTo(120,y);c.lineTo(120,y+(d<0?-10:10));c.stroke();c.setLineDash([]);c.fillText(Math.abs(d),-148,y);c.fillText(Math.abs(d),148,y)}}
  c.restore();
  c.beginPath();c.moveTo(256-22,256);c.lineTo(256-7,256);c.moveTo(256+7,256);c.lineTo(256+22,256);c.moveTo(256,256-22);c.lineTo(256,256-7);c.moveTo(256,256+7);c.lineTo(256,256+22);c.stroke();
  const hdg=((PI-o.yaw)/(2*PI)*360+720)%360;c.save();c.beginPath();c.rect(110,8,292,56);c.clip();for(let d=Math.floor(hdg/5)*5-30;d<=hdg+30;d+=5){const x=256+(d-hdg)*9.5;c.beginPath();c.moveTo(x,50);c.lineTo(x,d%10?42:36);c.stroke();if(d%10===0)c.fillText(String(((d%360)+360)%360).padStart(3,'0'),x,22)}c.restore();
  c.beginPath();c.moveTo(250,62);c.lineTo(256,54);c.lineTo(262,62);c.stroke();
  c.strokeRect(14,236,96,40);c.strokeRect(402,236,96,40);c.fillText(Math.round(o.spd*3.6),62,257);c.fillText(Math.round(Math.max(0,o.y-G.SEA)),450,257);
  c.font='600 18px system-ui';c.textAlign='left';c.fillText('G '+(1+o.w.x*o.spd/9.81).toFixed(1),18,300);c.fillText(o.lockG?'GND':'AIR',18,422);c.fillText('FLR '+o.flares,18,446);c.fillText('MSL '+o.mis,18,470);if(o.inc&&(G.time*5|0)%2){c.textAlign='center';c.font='700 30px system-ui';c.fillText('MISSILE',256,150);c.textAlign='left';c.font='600 18px system-ui'}c.fillText('BMB '+o.bombs,18,494);c.textAlign='right';c.fillText('GUN '+o.ammo,494,470);
  if(o.lock){c.textAlign='center';c.font='700 26px system-ui';c.fillText('LOCK',256,420)}else if(o.lockC){c.textAlign='center';c.font='600 20px system-ui';c.fillText('SEEKING',256,420)}
  if(o.stall){c.textAlign='center';c.font='700 30px system-ui';c.fillStyle='rgba(255,120,90,.95)';c.fillText('STALL',256,380)}
  if(o.gpw&&(G.time*6|0)%2){c.textAlign='center';c.font='800 44px system-ui';c.fillStyle='rgba(255,90,70,.98)';c.fillText('PULL UP',256,190);c.lineWidth=4;c.strokeStyle='rgba(255,90,70,.98)';c.beginPath();c.moveTo(220,222);c.lineTo(256,206);c.lineTo(292,222);c.stroke();c.strokeStyle=col;c.fillStyle=col}
  if(o.lock){const L=o.lock,ly=L.isJet?L.y:((L.y!=null?L.y:G.H(L.x,L.z))+1),d=Math.hypot(L.x-o.x,ly-o.y,L.z-o.z);c.textAlign='right';c.font='600 18px system-ui';c.fillText('RNG '+(d/1000).toFixed(1)+' km',494,422);
    const br=Math.atan2(L.x-o.x,L.z-o.z)-o.yaw,bb=Math.atan2(Math.sin(br),Math.cos(br));if(Math.abs(bb)>.35){c.textAlign='center';c.font='700 22px system-ui';c.fillText(bb>0?'TGT ◀':'TGT ▶',256,456)}}
  {const agl=o.y-Math.max(G.SEA,G.H(o.x,o.z));c.textAlign='right';c.font='600 18px system-ui';c.fillText('R '+Math.round(agl),494,300)}
  H.t.needsUpdate=true}

G.jetEye=o=>{o.g.updateMatrixWorld(true);return{p:o.g.localToWorld(new V3(...o.C.eye)),q:(o.q?o.q.clone():o.g.quaternion.clone()).multiply(QFLIP)}};
function flyCam(o,dt){o.g.updateMatrixWorld(true);carveUpdate(o);if(o.seq){const r=seqCam(o,dt);ctlAnim(o,dt);if(r||!P.ride||P.ride.obj!==o)return}ctlAnim(o,dt);const e=o.g.localToWorld(new V3(...o.C.eye));
  const gl=1+o.w.x*o.spd/9.81;e.y-=clamp(gl-1,-2,8)*.006;G.cam.position.copy(e);const q=o.q.clone().multiply(QFLIP);
  if(!G._intro){const j=.0012+Math.min(.004,o.spd/o.C.vmax*.0015)+(o.stall?.006:0);q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((Math.random()-.5)*j,(Math.random()-.5)*j,0)))}if(role(o)==='wso'&&!o.landed){o.lkYs=lerp(o.lkYs||0,o.lkY||0,Math.min(1,dt*12));o.lkPs=lerp(o.lkPs||0,o.lkP||0,Math.min(1,dt*12));q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(o.lkPs,o.lkYs,0,'YXZ')))}else{o.lkY=o.lkP=0;o.lkYs=lerp(o.lkYs||0,0,Math.min(1,dt*6));o.lkPs=lerp(o.lkPs||0,0,Math.min(1,dt*6));if(Math.abs(o.lkYs)+Math.abs(o.lkPs)>.002)q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(o.lkPs,o.lkYs,0,'YXZ')))}G.cam.quaternion.copy(q);
  const fv=72*(G.set.fov/75)+o.spd/o.C.vmax*5;G.cam.fov+=(fv-G.cam.fov)*Math.min(1,dt*4);G.cam.updateProjectionMatrix();G.cam.updateMatrixWorld(true);
  AU.listener(e.x,e.y,e.z,o.yaw+PI);P.x=o.x;P.z=o.z;P.y=o.y-1;P.eye=1;P.ground=P.y;P.vx=o.vx||0;P.vz=o.vz||0;P.yaw=o.yaw+PI;P.pitch=o.pitch;
  G.U&&G.U.hurt&&gl>6.5&&(G.U.hurt.value=Math.min(.6,G.U.hurt.value+dt*(gl-6.5)*.08));
  if(!G._cmist){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;background:radial-gradient(ellipse at center,rgba(236,240,244,.94),rgba(214,222,230,.98));transition:none';document.body.appendChild(d);G._cmist=d;G._cm=0}
  {const cd=G.cloudAt?G.cloudAt(e):0;G._cm+=(Math.min(.97,cd*1.8)-G._cm)*Math.min(1,dt*(cd>G._cm?5:2.5));G._cmist.style.opacity=G._cm.toFixed(3);G._cmist.style.display=G._cm>.005?'block':'none'}G._cmT=performance.now();
  gpws(o,dt);o.pT-=dt;if(o.pT<=0){o.pT=.1;drawPanel(o)}if(o.hudC)drawHud(o);
  flyUI(o)}
// ground proximity warning: looks along your flight path; it warns, it never flies the plane for you
function gpws(o,dt){o.gpw=false;if(role(o)==='wso'||o.landed||o.crashed||G._intro||(o.gear>.98&&o.spd<o.C.vmin*1.6))return;const vx=o.vx||0,vy=o.vy||0,vz=o.vz||0;let tti=99;
  for(const t of[.5,1,1.5,2.2,3,4,5,6.5]){const gh=Math.max(G.SEA,G.H(o.x+vx*t,o.z+vz*t));if(o.y+vy*t-gh<18){tti=t;break}}
  o.gpw=tti<(o.spd>150?6.5:4.5);o.gpT=(o.gpT||0)-dt;if(o.gpw&&o.gpT<=0){o.gpT=tti<2.5?.18:.32;AU.tick&&AU.tick(false);say('Warning','PULL UP · TERRAIN',1.8)}}

/* ---------- on-screen flight aids: steering circle, enemy markers, gun lead, bomb impact ---------- */
let UI=null;function ui(){if(UI)return UI;const r=document.createElement('div');r.id='flyUI';r.innerHTML='<div id="flyAim"></div><div id="flyPip"></div><div id="flyBomb"></div><div id="flyWarn"></div>';document.body.appendChild(r);
  const st=document.createElement('style');st.textContent=`#flyUI{position:fixed;inset:0;pointer-events:none;z-index:5;display:none}
#flyAim{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border:2px solid rgba(255,255,255,.75);border-radius:50%;box-shadow:0 0 3px #000}
#flyPip{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border:2px solid #ffd36a;transform:rotate(45deg);display:none;box-shadow:0 0 3px #000}
#flyBomb{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;display:none}#flyBomb:before,#flyBomb:after{content:"";position:absolute;background:#ffe27a;box-shadow:0 0 2px #000}#flyBomb:before{left:10px;top:0;width:2px;height:22px}#flyBomb:after{top:10px;left:0;height:2px;width:22px}
#flyWarn{position:absolute;left:50%;top:66%;transform:translateX(-50%);font:700 20px system-ui;letter-spacing:.2em;color:#ff5a3a;text-shadow:0 0 6px #000}
.ejm{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border:2px solid #ff4a3a;box-shadow:0 0 3px #000}
.ejm span{position:absolute;top:32px;left:50%;transform:translateX(-50%);font:600 11px system-ui;color:#ff9a8a;white-space:nowrap;text-shadow:0 0 3px #000}
.ejm.lock{border-color:#ffb02a;border-radius:50%;border-width:3px}.ejm.lock span{color:#ffb02a}
.mwm{position:absolute;width:0;height:0;margin:-12px 0 0 -10px;border-left:10px solid transparent;border-right:10px solid transparent;border-bottom:20px solid #ff8a1a;filter:drop-shadow(0 0 3px #000)}
.mwm span{position:absolute;top:22px;left:-30px;width:60px;text-align:center;font:700 11px system-ui;color:#ffb04a;text-shadow:0 0 3px #000}
.gjm{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px dashed #ffd23a;display:none;box-shadow:0 0 3px #000}.gjm span,.cjm span{position:absolute;top:30px;left:50%;transform:translateX(-50%);font:700 11px system-ui;white-space:nowrap;text-shadow:0 0 3px #000}.gjm span{color:#ffd23a}
.cjm{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border:2px solid #ff7a2a;border-radius:50%;display:none}.cjm span{color:#ff9a4a}
.ajm{position:absolute;width:9px;height:9px;margin:-5px 0 0 -5px;background:#4a8aff;transform:rotate(45deg);box-shadow:0 0 3px #000}
.ejm.edge{width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#ff4a3a;border-color:#fff}`;document.head.appendChild(st);
  const gl=document.createElement('div');gl.className='gjm';gl.innerHTML='<span></span>';r.appendChild(gl);const cj=document.createElement('div');cj.className='cjm';cj.innerHTML='<span></span>';r.appendChild(cj);
  UI={r,gl,cj,am:[],aim:r.querySelector('#flyAim'),pip:r.querySelector('#flyPip'),bomb:r.querySelector('#flyBomb'),warn:r.querySelector('#flyWarn'),m:[],mm:[]};return UI}
function scr(p){const q=p.clone().applyMatrix4(G.cam.matrixWorldInverse),W=innerWidth,H=innerHeight;if(q.z<-.1){const v=p.clone().project(G.cam),x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;if(x>20&&x<W-20&&y>20&&y<H-20)return{x,y,on:true}}
  let dx=q.x,dy=-q.y;if(q.z>=-.1&&Math.hypot(dx,dy)<1e-3)dy=1;const a=Math.atan2(dy,dx);return{x:W/2+Math.cos(a)*W*.44,y:H/2+Math.sin(a)*H*.4,on:false}}
function flyUI(o){const u=ui();const show=!G._intro&&!o.crashed&&P.alive&&P.ride&&P.ride.obj===o;u.r.style.display=show?'block':'none';if(!show)return;
  const me=new V3(o.x,o.y,o.z),a=scr(me.clone().addScaledVector(o.aim,500));u.aim.style.left=a.x+'px';u.aim.style.top=a.y+'px';
  const foes=G.jets.filter(v=>v.alive&&v.team===1);while(u.m.length<foes.length){const d=document.createElement('div');d.className='ejm';d.innerHTML='<span></span>';u.r.appendChild(d);u.m.push(d)}
  u.m.forEach((d,i)=>{const v=foes[i];if(!v){d.style.display='none';return}const s=scr(new V3(v.x,v.y,v.z));d.style.display='block';d.style.left=s.x+'px';d.style.top=s.y+'px';d.className='ejm'+(s.on?'':' edge')+(o.lock===v?' lock':'');
    d.firstChild.textContent=s.on?(o.lock===v?'LOCKED · ':'')+(v.heli?'HELO ':'')+(Math.hypot(v.x-o.x,v.y-o.y,v.z-o.z)/1000).toFixed(1)+' km':''});
  const fr=G.jets.filter(v=>v.alive&&v.team===0&&Math.hypot(v.x-o.x,v.z-o.z)<3000);while(u.am.length<fr.length){const d=document.createElement('div');d.className='ajm';u.r.appendChild(d);u.am.push(d)}
  u.am.forEach((d,i)=>{const v=fr[i];if(!v){d.style.display='none';return}const s=scr(new V3(v.x,v.y,v.z));d.style.display=s.on?'block':'none';d.style.left=s.x+'px';d.style.top=s.y+'px'});
  const gl=o.lock&&!o.lock.isJet?o.lock:null;if(gl){const gy=(gl.y!=null?gl.y:G.H(gl.x,gl.z))+1,s=scr(new V3(gl.x,gy,gl.z));u.gl.style.display=s.on?'block':'none';u.gl.style.left=s.x+'px';u.gl.style.top=s.y+'px';u.gl.firstChild.textContent='LOCKED · '+(gl.name&&G.vehicles.includes(gl)?gl.name.toLowerCase()+' · ':'')+(Math.hypot(gl.x-o.x,gy-o.y,gl.z-o.z)/1000).toFixed(1)+' km'}else u.gl.style.display='none';
  if(G.casReq){const c=G.casReq,s=scr(new V3(c.x,c.y+1,c.z));u.cj.style.display='block';u.cj.style.left=s.x+'px';u.cj.style.top=s.y+'px';u.cj.firstChild.textContent=s.on?'AIR SUPPORT · '+(Math.hypot(c.x-o.x,c.y-o.y,c.z-o.z)/1000).toFixed(1)+' km':''}else u.cj.style.display='none';
  const inc=G.missiles.filter(m=>m.team===1&&m.tg===o);while(u.mm.length<inc.length){const d=document.createElement('div');d.className='mwm';d.innerHTML='<span></span>';u.r.appendChild(d);u.mm.push(d)}
  u.mm.forEach((d,i)=>{const m=inc[i];if(!m){d.style.display='none';return}const s=scr(m.p);d.style.display='block';d.style.left=s.x+'px';d.style.top=s.y+'px';d.firstChild.textContent='MSL '+(m.p.distanceTo(me)/1000).toFixed(1)});
  const tg=leadTarget(o);if(tg){const s=scr(tg.lead);u.pip.style.display=s.on?'block':'none';u.pip.style.left=s.x+'px';u.pip.style.top=s.y+'px'}else u.pip.style.display='none';
  let bp=null;if(o.bombs>0){let x=o.x,y=o.y,z=o.z,vx=o.vx,vy=o.vy,vz=o.vz;for(let i=0;i<200;i++){vy-=9.8*.1;x+=vx*.1;y+=vy*.1;z+=vz*.1;if(y<=Math.max(G.SEA,G.H(x,z))){bp=new V3(x,y,z);break}}}
  if(bp&&o.y-bp.y<1500){const s=scr(bp);u.bomb.style.display=s.on?'block':'none';u.bomb.style.left=s.x+'px';u.bomb.style.top=s.y+'px'}else u.bomb.style.display='none';
  let w='';if(o.assist&&!o.inc)w='LANDING ASSIST · '+Math.round(o.y-Math.max(G.SEA,G.H(o.x,o.z)))+' m · just descend onto flat ground';else if(o.inc)w=((G.time*4|0)%2?'⚠ MISSILE ':'')+(o.inc.p.distanceTo(me)/1000).toFixed(1)+' km — PRESS X FOR FLARES';else if(o.stall)w='STALL';else if(o.fa)w=o.fa==='PULL UP'?'ASSIST · PULLING UP':o.fa==='SPEED'?'ASSIST · LOW SPEED, THROTTLE UP':'ASSIST · TURNING BACK TO THE ISLAND';else{const gh=Math.max(G.SEA,G.H(o.x+o.vx*3,o.z+o.vz*3));if(o.vy<-5&&o.y-gh<350&&(o.y-gh)/-o.vy<3)w='PULL UP'}if(o.dying||(o.pd&&o.pd.fire))w=((G.time*3|0)%2?'⚠ ':'')+'PRESS E TO EJECT'+(w?' · '+w:'');u.warn.textContent=w;
  // the handle is always within reach: a quiet reminder under the gunsight
  if(!u.ej){u.ej=document.createElement('div');u.ej.style.cssText='position:absolute;right:18px;bottom:120px;font:600 12px Inter,system-ui;color:rgba(255,190,150,.85);background:rgba(20,8,4,.55);border:1px solid rgba(255,120,80,.35);border-radius:6px;padding:4px 9px;letter-spacing:.06em';u.r.appendChild(u.ej)}u.ej.innerHTML=o.landed?(o.spd<8?'<b>E</b> — CLIMB OUT':'<b>E</b> — BRAKE &amp; CLIMB OUT'):'<b>E</b> — EJECT'}
function leadTarget(o){let best=null,bs=-1;if(o.lock&&o.lock.alive&&o.lock.isJet){const v=o.lock,d=new V3(v.x-o.x,v.y-o.y,v.z-o.z),L=d.length(),cs=d.dot(o.f)/L;if(cs>.3&&L<2000)best={v,L,cs}}if(!best)for(const v of G.jets){if(!v.alive||v.team!==1)continue;const d=new V3(v.x-o.x,v.y-o.y,v.z-o.z),L=d.length();if(L>1400)continue;const cs=d.dot(o.f)/L;if(cs<.5)continue;const sc=cs-L/4000;if(sc>bs){bs=sc;best={v,L,cs}}}
  if(!best)return null;const v=best.v,tf=best.L/(880+o.spd);best.lead=new V3(v.x+(v.vx||0)*tf,v.y+(v.vy||0)*tf,v.z+(v.vz||0)*tf);return best}

/* ---------- weapons: guns with strong aim assist, bombs, lock-on missiles ---------- */
function flyFire(o,dt){if(o.seq)return;if(CV&&(G.mouse.l||G.mouse.r||G.keys.Space||G.keys.KeyF)){if(!o.safeT||G.time-o.safeT>4){o.safeT=G.time;G.banner&&G.banner('Weapons safe','No firing on or over the carrier. Weapons arm once you are clear of the ship.')}}const C=o.C,RL=role(o),SO=RL==='solo',Mo=SO?{}:G.mouse,f=o.f,K=SO?{}:G.keys;if(RL==='pilot'||SO)wsoAI(o,dt);else{o.aiMis=o.aiFlare=o.aiBomb=false}if(RL!=='wso'&&!SO)o.aiGun=false;
  const gunIn=RL==='wso'||SO?!!o.aiGun:Mo.l,bombIn=RL==='pilot'||SO?o.aiBomb:(K.Space||(Mo.r&&!C.mis)),misIn=RL==='pilot'||SO?o.aiMis:(K.KeyF||Mo.r||(RL==='wso'&&Mo.l)),flIn=RL==='pilot'||SO?o.aiFlare:(K.KeyX||K.KeyQ);
  o.myGun=RL!=='wso'&&Mo.l;o.myPick=RL==='pilot'?Mo.l:RL==='wso'?(K.Space||K.KeyF||Mo.r||Mo.l):(Mo.l||K.Space||K.KeyF||Mo.r);o.myFl=RL!=='pilot'&&(K.KeyX||K.KeyQ);o.myMis=RL==='wso'&&(K.KeyF||Mo.r||Mo.l);o.myBomb=RL==='wso'&&!!K.Space;o.myT=RL==='wso'&&!!K.KeyT;
  if(SO){}
  else if(RL==='wso'&&G.keys.KeyG&&!o.gWas){if(o.landed)say('Pilot','We are down. Climb out with E when we stop.');else{o.aiLand=!o.aiLand;o.aiLS=0;say('Pilot',o.aiLand?'Copy, taking us down onto the battlefield. Hang on.':'Copy, aborting the landing. Back to the fight.')}}
  else if(G.keys.KeyG&&!o.gWas){if(o.type==='biplane')G.banner&&G.banner('Fixed undercarriage','The biplane\'s wheels are always down.');else if(!o.landed){o.gearT=o.gearT?0:1;AU.mech(o.gearT?'out':'in');G.banner&&G.banner(o.gearT?'Gear down':'Gear up',o.gearT?'Landing assist is on below 110 m: it slows you, levels the wings and limits your sink rate. Just point down at flat ground.':'Landing gear retracted.')}}o.gWas=!!G.keys.KeyG;o.cd-=dt;o.bcd-=dt;o.mcd-=dt;o.g.updateMatrixWorld(true);
  if(gunIn&&!CV&&o.cd<=0&&o.ammo>0){o.cd=C.rate;let aim=new V3(o.x,o.y,o.z).addScaledVector(f,350);
    const tg=leadTarget(o);if(tg&&tg.lead.clone().sub(new V3(o.x,o.y,o.z)).normalize().dot(f)>.9)aim=tg.lead;
    else if(o.lock&&!o.lock.isJet&&o.lock.alive!==false&&new V3(o.lock.x-o.x,(o.lock.y||0)+1-o.y,o.lock.z-o.z).normalize().dot(f)>.93)aim=new V3(o.lock.x,(o.lock.y||0)+1,o.lock.z);
    else{let bc=.975,b2=null;for(const u of G.units){if(!u.alive||u.team!==1)continue;const d=new V3(u.x-o.x,u.y+1-o.y,u.z-o.z),L=d.length();if(L>900)continue;const cs=d.dot(f)/L;if(cs>bc){bc=cs;b2=u}}if(b2)aim=new V3(b2.x,b2.y+1,b2.z)}
    for(const gp of C.guns){if(o.ammo<=0)break;o.ammo--;o.n++;G.stats.shots++;const mz=o.g.localToWorld(new V3(...gp)),d=aim.clone().sub(mz).normalize();d.x+=(Math.random()-.5)*.008;d.y+=(Math.random()-.5)*.008;d.z+=(Math.random()-.5)*.008;d.normalize();
      G.fireBullet({x:mz.x,y:mz.y,z:mz.z,dx:d.x,dy:d.y,dz:d.z,speed:880+o.spd,team:0,owner:G.PT,dmg:C.dmg,kind:'mg',tracer:o.n%3===0});if(o.type!=='biplane'||o.n%2)G.muzzle(mz,d,'mg')}AU.gun('mg',o.x,o.y,o.z,true);G.shake&&G.shake(.015)}
  if(!CV&&bombIn){if(o.bcd<=0&&o.bombs>0){o.bombs--;o.bcd=.6;const B=C.bomb,v=new V3(o.vx,o.vy,o.vz).add(new V3(0,-1,0).applyQuaternion(o.q).multiplyScalar(4)),sp=Math.max(1,v.length()),mz=storePoint(o,'bomb');
    const bg=new THREE.Group(),bm=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,1.1,8),M(0x3a3e34,{m:.5,r:.5}));bm.rotation.x=PI/2;bg.add(bm);
    G.fireBullet({x:mz.x,y:mz.y,z:mz.z,dx:v.x/sp,dy:v.y/sp,dz:v.z/sp,speed:sp,team:0,owner:G.PT,dmg:250,kind:'shell',ex:B.ex,exd:B.exd,ap:300,big:B.big,meshObj:bg});AU.mech('out')}}
  // instant all-aspect lock: the best enemy fighter is always locked
  const lf=RL==='wso'?G.cam.getWorldDirection(new V3()):f;if(C.mis){if(RL!=='pilot'&&!SO&&G.keys.KeyT&&!o.tWas){o.lockMode=o.lockMode==='ground'?'air':'ground';o.lock=null;G.banner&&G.banner(o.lockMode==='ground'?'Ground targets':'Air targets',o.lockMode==='ground'?'Point near troops or vehicles to lock them. T switches back.':'Locking enemy aircraft. T switches to ground targets.')}o.tWas=!!G.keys.KeyT;
    const scA=v=>{if(!v||!v.isJet||!v.alive||v.team!==1)return -9;const d=new V3(v.x-o.x,v.y-o.y,v.z-o.z),L=d.length();if(L>4500)return -9;return d.dot(lf)/L*2-L/1800};
    const scG=t=>{if(!t||t.isJet||t.alive===false||t.team!==1)return -9;const ty=(t.y!=null?t.y:G.H(t.x,t.z))+1,d=new V3(t.x-o.x,ty-o.y,t.z-o.z),L=d.length();if(L>3500)return -9;const cs=d.dot(lf)/L;if(cs<.55)return -9;return cs*2-L/1800+(G.vehicles.includes(t)?.35:0)+(G.casReq&&G.casReq.tg===t?1.5:0)};
    let mode=o.lockMode||'air',best=null,bs=-9;
    if(mode==='air'){for(const v of G.jets){const k=scA(v);if(k>bs){bs=k;best=v}}if(!best)mode='ground'}
    if(mode==='ground'){for(const u of G.units){const k=scG(u);if(k>bs){bs=k;best=u}}for(const u of G.vehicles){const k=scG(u);if(k>bs){bs=k;best=u}}}
    const sc=mode==='air'?scA:scG,cur=sc(o.lock);if(!o.lock||cur<=-9||(best&&best!==o.lock&&bs>cur+.6)){if(best&&best!==o.lock)AU.tick(true);o.lock=best&&bs>-9?best:null}o.lockG=mode==='ground';
    o.toneT-=dt;if(!SO&&o.lock&&o.toneT<=0&&o.mis>0){o.toneT=.45;AU.tick(true)}
    if(!CV&&misIn&&o.mcd<=0&&o.mis>0){o.mis--;o.mcd=.55;const mz=storePoint(o,'aam');
      launchMissile(mz,f.clone().multiplyScalar(o.spd+8).add(new V3(0,-1,0).applyQuaternion(o.q).multiplyScalar(5)),o.lock,0,G.PT)}}
  // flares
  o.fcd-=dt;if(!CV&&flIn&&o.fcd<=0&&o.flares>0){o.flares--;o.fcd=.5;for(let j=0;j<4;j++)spawnFlare(o,j);AU.mech('out');if(G.flashLight)G.flashLight(o.x,o.y-2,o.z,30,.3)}
  o.inc=null;let nd=1e9;for(const m of G.missiles)if(m.team===1&&m.tg===o){const d=m.p.distanceTo(new V3(o.x,o.y,o.z));if(d<nd){nd=d;o.inc=m}}
  o.mwT-=dt;if(!SO&&o.inc&&o.mwT<=0){o.mwT=clamp(nd/2500,.08,.4);AU.tick(false)}}
let flareTex=null;function fTex(){if(!flareTex){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.2,'rgba(255,240,190,.95)');gr.addColorStop(.5,'rgba(255,170,60,.45)');gr.addColorStop(1,'rgba(255,120,20,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);flareTex=new THREE.CanvasTexture(c)}return flareTex}
function spawnFlare(o,j){if(AU.flare&&j%2===0)AU.flare(o.x,o.y,o.z);
  const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:fTex(),color:new THREE.Color(6,4.5,3),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));
  const side=j%2?1:-1,p=new V3(o.x,o.y,o.z).addScaledVector(o.f,-5).addScaledVector(o.u,-1.2),v=new V3(o.vx,o.vy,o.vz).multiplyScalar(.55).addScaledVector(o.u,-14-j*3).addScaledVector(o.r,side*(10+j*4));
  spr.position.copy(p);spr.scale.setScalar(4);G.world.add(spr);G.flares.push({isFlare:true,alive:true,x:p.x,y:p.y,z:p.z,vx:v.x,vy:v.y,vz:v.z,t:0,spr})}
function updateFlares(dt){for(let i=G.flares.length-1;i>=0;i--){const fl=G.flares[i];fl.t+=dt;const dr=Math.max(0,1-dt*.7);fl.vx*=dr;fl.vz*=dr;fl.vy=fl.vy*dr-9.8*dt*.6;fl.x+=fl.vx*dt;fl.y+=fl.vy*dt;fl.z+=fl.vz*dt;
    fl.spr.position.set(fl.x,fl.y,fl.z);fl.spr.scale.setScalar((3.2+Math.random()*1.6)*Math.max(.2,1-fl.t/4.5));if(Math.random()<dt*30)G.smoke(fl.x,fl.y,fl.z,{s:.5,s1:2.4,life:2.5,a:.5,c:.95,vy:.3});
    if(fl.t>4.5){G.world.remove(fl.spr);fl.spr.material.dispose();fl.alive=false;G.flares.splice(i,1)}}
  // heat-seekers aimed at the player go for any burning flare
  const live=G.flares.filter(f=>f.t<3.2);if(live.length&&PL)for(const m of G.missiles){if(m.team!==1||m.tg!==PL||m.p.distanceTo(new V3(PL.x,PL.y,PL.z))>3500)continue;let b=null,bd=1e9;for(const f of live){const d=m.p.distanceTo(new V3(f.x,f.y,f.z));if(d<bd){bd=d;b=f}}m.tg=b}}
G.launchMissile=(...a)=>launchMissile(...a);function launchMissile(p,vel,tg,team,src){const m=new THREE.Group(),body=team?0x6a6e62:0xe8e8e0;
  cylZ(.09,.09,2.2,M(body,{r:.5}),m,0,0,0,8);cylZ(.0,.09,.3,M(team?0x8a2a20:0x444444),m,0,0,1.25,8);for(let i=0;i<4;i++){const fn=box(.02,.22,.25,M(0xcccccc),m,0,0,-.9);fn.rotation.z=i*PI/2;fn.geometry.translate(0,.12,0)}
  const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:fTex(),color:new THREE.Color(8,5,2.2),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));fl.position.z=-1.4;fl.scale.setScalar(2.2);m.add(fl);
  G.world.add(m);G.missiles.push({g:m,p:p.clone(),v:vel.clone(),t:0,tg,team,src});AU.cannon(p.x,p.y,p.z,.45)}
function updateMissiles(dt){for(let i=G.missiles.length-1;i>=0;i--){const m=G.missiles[i];m.t+=dt;const en=m.team===1,sp=Math.min(en?340:500,m.v.length()+dt*(en?120:180));let dir=m.v.clone().normalize();
    if(m.tg&&!m.tg.isFlare&&m.tg.alive===false)m.tg=null;if(m.tg&&m.tg===PL&&!flying())m.tg=null;
    if(m.tg&&m.t>.2){const tg=m.tg,gy=tg.isJet||tg.isFlare||tg===PL?0:1,tf=Math.min(3,m.p.distanceTo(new V3(tg.x,tg.y,tg.z))/sp),tp=new V3(tg.x+(tg.vx||0)*tf,(tg.y!=null?tg.y:G.H(tg.x,tg.z))+gy+(tg.vy||0)*tf,tg.z+(tg.vz||0)*tf),want=tp.sub(m.p).normalize(),ang=dir.angleTo(want),mx=(en?(tg.isFlare?6:2.1):5.5)*dt;
      if(ang>1e-4){const ax=new V3().crossVectors(dir,want);if(ax.lengthSq()>1e-10){ax.normalize();dir.applyAxisAngle(ax,Math.min(ang,mx))}}}
    m.v.copy(dir).multiplyScalar(sp);m.p.addScaledVector(m.v,dt);m.g.position.copy(m.p);m.g.quaternion.setFromUnitVectors(new V3(0,0,1),dir);
    if(Math.random()<dt*40)G.smoke(m.p.x-dir.x*1.3,m.p.y-dir.y*1.3,m.p.z-dir.z*1.3,{s:.4,s1:1.8,life:2.2,a:.55,c:.9,vy:.2});
    let boom=false,air=false;
    for(const v of G.jets){if(v.alive&&v.team!==m.team&&m.p.distanceTo(new V3(v.x,v.y,v.z))<(en?16:20)){G.hitVehicle(v,9999,'ap',m.src);boom=true;break}}
    if(!boom&&m.tg&&!m.tg.isJet&&!m.tg.isFlare&&m.tg!==PL){const t=m.tg,ty=(t.y!=null?t.y:G.H(t.x,t.z))+1;if(m.p.distanceTo(new V3(t.x,ty,t.z))<6){boom=true;if(G.vehicles.includes(t))G.hitVehicle(t,700,'ap',m.src);G.blast(m.p.x,m.p.y,m.p.z,8,300,m.src)}}
    if(!en){}
    if(en&&!boom){const tg=m.tg;if(tg&&tg.isFlare&&m.p.distanceTo(new V3(tg.x,tg.y,tg.z))<12){boom=air=true;if(!G._toldFlare&&G.banner){G._toldFlare=1;G.banner('Missile decoyed','It blew up on your flares.')}}
      else if(flying()&&m.p.distanceTo(new V3(PL.x,PL.y,PL.z))<13){boom=true;const d=new V3(PL.x-m.p.x,0,PL.z-m.p.z).normalize();G.shake&&G.shake(.9);G.hurtPlayer(95*(G.diff.dmg||1),d,null,'blast')}}
    const gh=Math.max(G.SEA,G.H(m.p.x,m.p.z));if(m.p.y<gh+.5){boom=true;G.blast(m.p.x,gh+.5,m.p.z,en?6:8,en?140:260,m.src)}
    if(boom||m.t>(en?11:9)){G.explosion(m.p.x,m.p.y,m.p.z,air?1.8:1.4);AU.cannon(m.p.x,m.p.y,m.p.z,1);if(air&&G.flashLight)G.flashLight(m.p.x,m.p.y,m.p.z,40,.25);G.world.remove(m.g);G.missiles.splice(i,1)}}}
const _ru=G.rideUpdate;G.rideUpdate=function(dt){const r=P.ride;if(r&&r.type==='jet'){flyCam(r.obj,dt);if(!r.obj.crashed)flyFire(r.obj,dt);return true}return _ru(dt)};
const _lk=G.look;G.look=function(dx,dy){if(P.ride&&P.ride.type==='jet'){P.ride.obj.mx+=dx;P.ride.obj.my+=dy;return}return _lk(dx,dy)};

/* ---------- the air war: fighters and helicopters on both sides ---------- */
const AIRERA=()=>!!G.war&&(G.war.era>=5||(G.war.era===4&&G.war.e>=1915));
const HELIOK=()=>!!G.war&&G.war.era>=6&&G.war.e>=1955;
const flying=()=>!!(PL&&PL.kind==='jet'&&!PL.crashed&&!PL.abandoned&&P.alive&&P.ride&&P.ride.obj===PL);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));const AIRN={biplane:'scout',fighter:'fighter',jet:'jet',heli:'helicopter'};
let BOMBM=null;
function teamMark(g,type,team){const m=M(team?0xb3261e:0x2546b0,{r:.6}),geo=new THREE.CylinderGeometry(.55,.55,.03,16);
  const S=type==='biplane'?[[3.4,1.0,.7,.06]]:type==='fighter'?[[3.8,-.3,.9,.12]]:type==='jet'?[[3.6,-.15,-2.1,.12]]:[];
  for(const[x,y,z,t]of S)for(const sx of[-1,1])for(const sy of[-1,1]){const d=new THREE.Mesh(geo,m);d.position.set(sx*x,y+sy*t,z);g.add(d)}
  if(type==='heli')for(const sx of[-1,1]){const d=new THREE.Mesh(geo,m);d.rotation.z=PI/2;d.position.set(sx*.47,1.95,-3.6);d.scale.setScalar(.8);g.add(d)}}
function spawnAir(team,o={}){const heli=!!o.heli,type=heli?'heli':['','','','','biplane','fighter','jet'][G.war.era],jv=type==='jet'?pick(jetSet()[team?1:0]):null,C=heli?{vmax:55,snd:'heli'}:jv?jetC(JETV[jv]?jv:null):PLANES[type],m=X.plane(type,jv,team);
  m.g.rotation.order='YXZ';if(!m.marked)teamMark(m.g,type,team);G.world.add(m.g);
  const x=o.x!=null?o.x:rand(-700,700),z=o.z!=null?o.z:heli?(team?rand(-650,-450):rand(220,380)):(team?rand(-1500,-1100):rand(700,1000)),gh=Math.max(G.SEA,G.H(x,z));
  const v={isJet:true,team,heli,type,C,m,g:m.g,x,y:gh+(heli?rand(60,90):rand(180,280)),z,yaw:team?0:PI,pitch:0,roll:0,vx:0,vy:0,vz:0,spd:heli?30:C.vmax*(team?.6:.62),
    hp:heli?160:120,max:heli?160:120,alive:true,wave:!!o.wave,hw:heli?4:5,hl:heli?6:4,h:2.2,armor:false,cd:rand(1,3),burst:0,name:(team?'Enemy ':'Allied ')+(jv?(JETV[jv]?JETV[jv].name:jv==='mig'?'MiG fighter':'Flanker fighter'):AIRN[type]),t:0,jink:rand(0,9),
    mis:heli?0:o.wave?(G.war.era>=6?2:1):(G.war.era>=6?1:0),mcd:rand(7,12),tgt:null,tT:0,role:o.role||(heli?'attack':Math.random()<(team?.35:.45)?'attack':'fighter'),bombs:heli?0:2,rk:heli?12:0,rkT:rand(3,6),brk:0,cas:null};
  if(G.jets.filter(j=>j.sl).length<10)v.sl=AU.loop(heli?'heli':C.snd);G.jets.push(v);flyPose(v);return v}
function spawnEnemyJet(i){return spawnAir(1,{wave:true,role:'fighter',x:rand(-250,250)+i*70,z:-900-i*90})}
function startAir(){if(G._airOn||!AIRERA())return;G._airOn=true;const e=G.war.era;G._airQ={p:e>=5?5:3,h:HELIOK()?2:0};
  for(const team of[0,1]){if(team===1&&G.war.tac==='guerrilla')continue;for(let i=0;i<G._airQ.p;i++)spawnAir(team);for(let i=0;i<G._airQ.h;i++)spawnAir(team,{heli:true})}
  G._airNext=[G.time+15,G.time+15];G._heliNext=[G.time+25,G.time+25];
  if(!flying())setTimeout(()=>{if(G._airOn&&!flying()&&G.banner)G.banner('Air support available','Aim at the ground and press '+(G.keyName?G.keyName('strike'):'M')+' to call in an air strike.')},9000)}
function ambientAir(){if(!G._airOn)return;for(const team of[0,1]){if(team===1&&G.war&&G.war.tac==='guerrilla')continue;   // guerrillas had no aircraft
    const cur=G.jets.filter(v=>v.alive&&!v.wave&&v.team===team),q=G._airQ;
  if(cur.filter(v=>!v.heli).length<q.p&&G.time>G._airNext[team]){spawnAir(team);G._airNext[team]=G.time+rand(10,20)}
  if(cur.filter(v=>v.heli).length<q.h&&G.time>G._heliNext[team]){spawnAir(team,{heli:true});G._heliNext[team]=G.time+rand(20,35)}}}
function killAir(v,src){if(!v.alive)return;v.alive=false;v.hp=0;v.vy=v.vy||0;G.explosion(v.x,v.y,v.z,1.6);AU.cannon(v.x,v.y,v.z,1.2);
  if(v.team===1)G.onVehicleKill&&G.onVehicleKill(v,src);else G.onVehicleLost&&G.onVehicleLost(v)}
function pickTarget(v){
  if(v.cas&&G.time-v.cas.t<32){v.tgt={pt:v.cas};return}v.cas=null;
  if(v.wave&&flying()){v.tgt={pl:1};return}
  if(!v.heli&&(v.role==='fighter'||v.wave||Math.random()<.3)){let b=null,bd=5000;for(const j of G.jets){if(!j.alive||j.team===v.team)continue;const d=Math.hypot(j.x-v.x,j.y-v.y,j.z-v.z);if(d<bd){bd=d;b=j}}
    if(v.team===1&&flying()){const d=Math.hypot(PL.x-v.x,PL.y-v.y,PL.z-v.z),busy=G.jets.filter(j=>j.alive&&j.team===1&&!j.wave&&j.tgt&&j.tgt.pl).length;if(!b||(d<2500&&busy<1&&Math.random()<.35)){v.tgt={pl:1};return}}if(b){v.tgt={air:b};return}}
  if(v.team===1&&P.alive&&!P.off&&!P.chute&&Math.random()<.12){v.tgt={me:1};return}
  const c=[];for(const u of G.units)if(u.alive&&u.team!==v.team&&(v.team===1||Math.hypot(u.x-P.x,u.z-P.z)>40))c.push(u);
  const vs=G.vehicles.filter(u=>u.alive&&u.team!==undefined&&u.team!==v.team&&(v.team===1||Math.hypot(u.x-P.x,u.z-P.z)>40));
  if(vs.length&&Math.random()<.45){v.tgt={gr:vs[ri(0,vs.length-1)]};return}if(c.length){v.tgt={gr:c[ri(0,c.length-1)]};return}v.tgt=null}
function tpos(v){const t=v.tgt;if(!t)return null;
  if(t.pl)return flying()?{x:PL.x,y:PL.y,z:PL.z,vx:PL.vx,vy:PL.vy,vz:PL.vz,air:1}:null;
  if(t.air)return t.air.alive?{x:t.air.x,y:t.air.y,z:t.air.z,vx:t.air.vx,vy:t.air.vy,vz:t.air.vz,air:1}:null;
  if(t.me)return P.alive&&!P.off&&!P.ride?{x:P.x,y:P.y+1,z:P.z}:null;
  if(t.gr)return t.gr.alive?{x:t.gr.x,y:(t.gr.y!=null?t.gr.y:G.H(t.gr.x,t.gr.z))+1,z:t.gr.z}:null;
  if(t.pt)return{x:t.pt.x,y:t.pt.y,z:t.pt.z};return null}
function gunBurst(v,to,gnd,T){if(v.burst<=0)v.burst=gnd?10:8;v.burst--;v.cd=v.burst>0?.08:rand(1.4,2.6);
  const me=!!(v.tgt&&v.tgt.me),mz=new V3(v.x+to.x*5,v.y+to.y*5,v.z+to.z*5),sp=gnd?(me?.04:.024):.03,d=to.clone();d.x+=(Math.random()-.5)*sp;d.y+=(Math.random()-.5)*sp;d.z+=(Math.random()-.5)*sp;d.normalize();
  G.fireBullet({x:mz.x,y:mz.y,z:mz.z,dx:d.x,dy:d.y,dz:d.z,speed:860,team:v.team,owner:v,dmg:gnd?(me?16:26):0,kind:'mg',tracer:true});if(Math.random()<.5)AU.gun('mg',mz.x,mz.y,mz.z,false);
  if(gnd)return;const tg=v.tgt,dist=Math.hypot(T.x-v.x,T.y-v.y,T.z-v.z);
  if(tg.pl){if(Math.random()<.1*(1-dist/450)/G.diff.spread){G.hurtPlayer(4*G.diff.dmg,new V3(-to.x,0,-to.z),null,'bullet');AU.metal(PL.x,PL.y,PL.z)}}
  else if(tg.air&&Math.random()<.2){tg.air.hp-=9;if(Math.random()<.4)G.smoke(tg.air.x,tg.air.y,tg.air.z,{s:.6,s1:1.6,life:1,a:.5,c:.3});if(tg.air.hp<=0)killAir(tg.air,v)}}
function dropBomb(v,aim){v.bombs--;AU.release&&AU.release(v.x,v.y,v.z);const B=PLANES[v.type].bomb,sp=Math.max(1,Math.hypot(v.vx,v.vy,v.vz)),D=aim||new V3(v.vx/sp,v.vy/sp,v.vz/sp);if(!BOMBM)BOMBM=M(0x3a3e34,{m:.5,r:.5});
  const bg=new THREE.Group(),bm=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,1.1,8),BOMBM);bm.rotation.x=PI/2;bg.add(bm);
  G.fireBullet({x:v.x,y:v.y-1.2,z:v.z,dx:D.x,dy:D.y+.012*Math.min(1,520/Math.max(1,sp))*0,dz:D.z,speed:sp+40,team:v.team,owner:v,dmg:250,kind:'shell',ex:B.ex,exd:B.exd,ap:300,big:B.big,meshObj:bg})}
function airPlane(v,dt){const T=tpos(v);if(!T&&v.tgt)v.tT=0;
  const gh0=Math.max(G.SEA,G.H(v.x,v.z)),gh=Math.max(gh0,G.H(v.x+v.vx*4,v.z+v.vz*4),G.H(v.x+v.vx*8,v.z+v.vz*8));
  let tp,mode='patrol';
  if(!T){const a=v.t*.08+v.jink;tp={x:Math.cos(a)*800,y:Math.max(gh,150)+200,z:-45+(v.team?-250:250)+Math.sin(a)*450}}
  else if(T.air){mode='air';tp={x:T.x+(T.vx||0)*.6,y:T.y+(T.vy||0)*.6,z:T.z+(T.vz||0)*.6}}
  else{mode='gnd';const hd=Math.hypot(T.x-v.x,T.z-v.z);
    if(v.brk>0){v.brk-=dt;tp={x:v.x+Math.sin(v.yaw)*600,y:Math.max(gh,T.y)+260,z:v.z+Math.cos(v.yaw)*600}}
    else if(hd>1100)tp={x:T.x,y:Math.max(gh,T.y)+220,z:T.z};else tp=T}
  const dx=tp.x-v.x,dy=tp.y-v.y,dz=tp.z-v.z,dh=Math.hypot(dx,dz),dist=Math.hypot(dh,dy);let wy=Math.atan2(dx,dz),wp=clamp(Math.atan2(dy,dh),mode==='gnd'?-.7:-.6,.6);
  const floor=mode==='gnd'&&v.brk<=0?40:70;if(v.y<gh+floor)wp=Math.max(wp,v.y<gh+floor*.5?.6:.35);
  if(mode==='air'&&dist<90)wy+=1.3;if(mode!=='gnd'&&(v.t+v.jink)%14>11)wy+=.9;
  const yd=ad(v.yaw,wy),rate=v.wave?.55:.7;v.yaw+=clamp(yd,-rate*dt,rate*dt);v.pitch+=clamp(wp-v.pitch,-.6*dt,.6*dt);v.roll+=(clamp(-yd*2.2,-1.2,1.2)-v.roll)*Math.min(1,dt*2);
  const cp=Math.cos(v.pitch);v.vx=Math.sin(v.yaw)*cp*v.spd;v.vy=Math.sin(v.pitch)*v.spd;v.vz=Math.cos(v.yaw)*cp*v.spd;v.x+=v.vx*dt;v.y+=v.vy*dt;v.z+=v.vz*dt;
  if(v.y<gh0+2){killAir(v,null);return}
  v.cd-=dt;v.mcd-=dt;if(!T)return;
  const fw=new V3(Math.sin(v.yaw)*cp,Math.sin(v.pitch),Math.cos(v.yaw)*cp),tx=T.x-v.x,ty=T.y-v.y,tz=T.z-v.z,td=Math.max(.1,Math.hypot(tx,ty,tz)),to=new V3(tx/td,ty/td,tz/td),al=fw.dot(to);
  if(mode==='gnd'){if(v.brk<=0&&(td<230||(v.y<gh0+45&&al<.9)))v.brk=rand(4,6);
    if(v.brk<=0&&td<750&&al>.97&&v.cd<=0)gunBurst(v,to,true,T);
    if(v.bombs>0&&v.brk<=0&&al>.95&&td<520&&td>120&&v.cd<=0){dropBomb(v,to);v.cd=.4;if(v.bombs<=0&&v.tgt&&v.tgt.pt)v.brk=rand(4,6)}}
  else{const tgP=v.tgt.pl;if(td<(tgP?420:520)&&al>.985&&v.cd<=0)gunBurst(v,to,false,T);
    if(v.mis>0&&v.type!=='biplane'&&v.mcd<=0&&td<2400&&td>350&&al>.8&&(!tgP||G.missiles.filter(m=>m.team===1&&m.tg===PL).length<2)){v.mis--;v.mcd=rand(14,22);
      launchMissile(new V3(v.x+fw.x*5,v.y-1,v.z+fw.z*5),fw.clone().multiplyScalar(v.spd+15),tgP?PL:v.tgt.air,v.team,null);
      if(tgP&&!G._toldMis&&G.banner){G._toldMis=1;G.banner('Missile launch!','Heat-seeker inbound. Press X to drop flares.')}}}}
function airHeli(v,dt){const T=tpos(v);if(!T&&v.tgt)v.tT=0;const gh0=Math.max(G.SEA,G.H(v.x,v.z));let hx,hz,hy;
  if(T){const side=v.team?-1:1,off=v.tgt.pt?240:330;hx=T.x+Math.sin(v.jink)*120;hz=T.z+side*off;hy=Math.max(G.SEA,G.H(hx,hz))+45}
  else{const a=v.t*.05+v.jink;hx=Math.cos(a)*300;hz=-45+(v.team?-220:220)+Math.sin(a)*120;hy=Math.max(G.SEA,G.H(hx,hz))+70}
  const dx=hx-v.x,dz=hz-v.z,dh=Math.hypot(dx,dz),want=Math.min(50,dh*.25),dir=Math.atan2(dx,dz),k=Math.min(1,dt*.6);
  v.vx+=(Math.sin(dir)*want-v.vx)*k;v.vz+=(Math.cos(dir)*want-v.vz)*k;
  const minY=Math.max(gh0,G.H(v.x+v.vx*3,v.z+v.vz*3))+25;v.vy=clamp((Math.max(hy,minY)-v.y)*.6,-8,10);
  v.x+=v.vx*dt;v.y+=v.vy*dt;v.z+=v.vz*dt;v.spd=Math.hypot(v.vx,v.vz);
  const face=T&&dh<500?Math.atan2(T.x-v.x,T.z-v.z):dh>5?dir:v.yaw;v.yaw+=clamp(ad(v.yaw,face),-dt,dt);
  const fwd=v.vx*Math.sin(v.yaw)+v.vz*Math.cos(v.yaw),lat=v.vx*Math.cos(v.yaw)-v.vz*Math.sin(v.yaw);v.pitch+=(-clamp(fwd/50,-1,1)*.25-v.pitch)*Math.min(1,dt*2);v.roll+=(clamp(lat/40,-.4,.4)-v.roll)*Math.min(1,dt*2);
  if(v.m.rotor)v.m.rotor.rotation.y+=dt*28;if(v.m.tr)v.m.tr.rotation.x+=dt*40;
  v.cd-=dt;v.rkT-=dt;if(!T)return;const tx=T.x-v.x,ty=T.y-v.y,tz=T.z-v.z,td=Math.max(.1,Math.hypot(tx,ty,tz)),to=new V3(tx/td,ty/td,tz/td),al=Math.cos(ad(v.yaw,Math.atan2(tx,tz)));
  if(T.air)return;if(td<800&&al>.9&&v.cd<=0)gunBurst(v,to,true,T);
  if(v.rk>0&&v.rkT<=0&&td<900&&al>.95){v.rkT=rand(5,8);for(let i=0;i<2;i++){v.rk--;const d=to.clone();d.x+=(Math.random()-.5)*.03;d.y+=(Math.random()-.5)*.02;d.z+=(Math.random()-.5)*.03;d.normalize();
    G.fireBullet({x:v.x+d.x*4,y:v.y+.6,z:v.z+d.z*4,dx:d.x,dy:d.y,dz:d.z,speed:320,team:v.team,owner:v,dmg:200,kind:'shell',ex:4.5,exd:140,ap:200,big:.8});G.smoke(v.x,v.y+.6,v.z,{s:.5,s1:2,life:1.2,a:.5,c:.9})}AU.cannon(v.x,v.y,v.z,.4)}}
/* ---------- calling in air support ---------- */
function markSpr(p){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fTex(),color:new THREE.Color(5,.7,.3),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));s.position.set(p.x,p.y+2,p.z);s.scale.setScalar(7);G.world.add(s);return s}
G.strikes=[];let bWas=false;
function casKey(){const b=!!G.keys.KeyB;if(b&&!bWas)callStrike();bWas=b}
function callStrike(){if(!AIRERA()||!P.alive||(P.ride&&P.ride.type==='jet')||!G._airOn)return;const bn=(a,b)=>G.banner&&G.banner(a,b);
  if(G.time<(G._strikeCD||0)){bn('Air support busy','Next strike ready in '+Math.ceil(G._strikeCD-G.time)+' s.');return}
  const o=G.cam.getWorldPosition(new V3()),d=G.cam.getWorldDirection(new V3());let hit=null;
  for(let s=4;s<1400;s+=3){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s,g=Math.max(G.SEA,G.H(x,z));if(y<=g){hit=new V3(x,g,z);break}}
  if(!hit){bn('No target','Aim at the ground where you want the strike.');return}
  const al=G.jets.filter(v=>v.alive&&v.team===0&&!v.cas);if(!al.length){bn('No aircraft free','Try again in a moment.');return}
  al.sort((a,b)=>Math.hypot(a.x-hit.x,a.z-hit.z)-Math.hypot(b.x-hit.x,b.z-hit.z));
  const pick=al.filter(v=>!v.heli).slice(0,2).concat(al.filter(v=>v.heli).slice(0,1));
  const cas={x:hit.x,y:hit.y+1,z:hit.z,t:G.time};for(const v of pick){v.cas=cas;v.bombs=Math.max(v.bombs,2);v.brk=0;v.tT=rand(2,4);v.tgt={pt:cas}}
  G._strikeCD=G.time+40;G.strikes.push({p:hit,t:0,spr:markSpr(hit)});AU.mech('out');
  bn('Air strike called',Math.hypot(hit.x-P.x,hit.z-P.z)<45?'Danger close! Get clear of the smoke.':pick.length+' aircraft coming in on your smoke.')}
function casTick(dt){
  for(let i=G.strikes.length-1;i>=0;i--){const s=G.strikes[i];s.t+=dt;if(Math.random()<dt*8)G.smoke(s.p.x+rand(-1,1),s.p.y+.5,s.p.z+rand(-1,1),{s:.8,s1:4.5,life:5,a:.6,c:.6,vy:2.5});s.spr.scale.setScalar(6+Math.sin(s.t*9));if(s.t>28){G.world.remove(s.spr);G.strikes.splice(i,1)}}
  if(!flying()){return}
  if(G._casT==null)G._casT=G.time+25;
  const c=G.casReq;if(c){const p=c.tg;if(p.alive){c.x=p.x;c.z=p.z;c.y=(p.y!=null?p.y:G.H(p.x,p.z))}c.spr.position.set(c.x,c.y+2,c.z);if(Math.random()<dt*8)G.smoke(c.x+rand(-2,2),c.y+.5,c.z+rand(-2,2),{s:.8,s1:5,life:5,a:.6,c:.6,vy:2.5});
    if(!p.alive){G.banner&&G.banner('Target destroyed','Good effect on target. The ground troops are moving up.');G.world.remove(c.spr);G.casReq=null;G._casT=G.time+rand(30,45)}
    else if(G.time-c.t>80){G.world.remove(c.spr);G.casReq=null;G._casT=G.time+30}return}
  if(G.time<G._casT)return;G._casT=G.time+20;
  const vs=G.vehicles.filter(v=>v.alive&&v.team===1);let tg=vs.length?vs[ri(0,vs.length-1)]:null;
  if(!tg){let bs=0;for(const u of G.units){if(!u.alive||u.team!==1)continue;let n=0;for(const w of G.units)if(w.alive&&w.team===1&&Math.hypot(w.x-u.x,w.z-u.z)<16)n++;if(n>bs){bs=n;tg=u}}}
  if(!tg)return;const y=tg.y!=null?tg.y:G.H(tg.x,tg.z);G.casReq={tg,x:tg.x,y,z:tg.z,t:G.time,spr:markSpr({x:tg.x,y,z:tg.z})};
  G.banner&&G.banner('Air support requested','Ground troops marked an enemy '+(vs.includes(tg)?tg.name.toLowerCase():'position')+' with smoke. Press '+(G.keyName?G.keyName('lockm'):'V')+' for ground targets.')}
/* ---------- ejecting and the parachute ---------- */
/* ---------- ejection: canopy blows off, the seat fires on its rockets, a short fall, then the chute ---------- */
const FLY=[];  // loose pieces: jettisoned canopies, empty seats
function seatModel(){const g=grp(),dk=M(0x26282a,{r:.6,m:.3}),pad=M(0x3a3c34,{map:A.tex.fabric,r:.95}),yl=M(0xd8b020,{r:.5}),bk=M(0x111111,{r:.6});
  box(.5,.07,.48,dk,g,0,0,.05);box(.46,.06,.42,pad,g,0,.05,.06);box(.5,.85,.08,dk,g,0,.45,-.2);box(.44,.7,.05,pad,g,0,.45,-.15);box(.4,.22,.14,dk,g,0,.95,-.17);
  for(const s of[-1,1])box(.04,1.05,.06,dk,g,s*.26,.38,-.22);for(let i=0;i<4;i++)box(.035,.03,.04,i%2?yl:bk,g,-.04+i*.025,1.08,-.08);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,6,14),yl);ring.position.set(0,.02,.33);ring.rotation.x=PI/2;g.add(ring);
  const noz=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,.16,10),bk);noz.position.set(0,-.1,-.12);g.add(noz);g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g}
function rocketFx(p,down,k){for(let i=0;i<2;i++)G.smoke(p.x+rand(-.2,.2),p.y+rand(-.2,.2),p.z+rand(-.2,.2),{s:.8,s1:2.6,life:1.6,a:.55*k,c:.8,vy:-1});
  if(G.fxB)for(let i=0;i<2;i++)G.fxB.add({x:p.x,y:p.y-.1,z:p.z,vx:down.x*18+rand(-1,1),vy:down.y*18,vz:down.z*18+rand(-1,1),life:.14,s0:.8*k,s1:.25,f:2,r:8,g:4,b:1.5,a:1,fin:.001})}
function canopyBlow(o){if(!o.hinge)return;const h=o.hinge;o.g.updateMatrixWorld(true);G.world.attach(h);const up=new V3(0,1,0).applyQuaternion(o.q);
  FLY.push({g:h,v:new V3(o.vx||0,o.vy||0,o.vz||0).multiplyScalar(.7).addScaledVector(up,22),w:new V3(rand(-6,-3),rand(-1,1),rand(-1,1)),t:0});o.hinge=null;if(o.ckH)o.ckH.visible=false;
  AU.cannon(o.x,o.y,o.z,.35);G.smoke(o.x,o.y+1,o.z,{s:.8,s1:2.5,life:1,a:.5,c:.8,vy:2})}
// fires a seat from the given cockpit-frame position; returns its state
function fireSeat(o,eye,rocket,legs){o.g.updateMatrixWorld(true);const up=new V3(0,1,0).applyQuaternion(o.q),p=o.g.localToWorld(new V3(eye[0],eye[1]-.95,eye[2]));
  const g=seatModel();g.position.copy(p);g.quaternion.copy(o.q);G.world.add(g);
  let fig=null;if(legs){fig=pilotFig(o.type==='jet',true);const h=grp();h.position.set(0,.95,0);g.add(h);h.add(fig.root);fig.root.position.copy(seatedRoot(fig));poseSet(fig,PS.ejsit)}
  const v=new V3(o.vx||0,o.vy||0,o.vz||0).multiplyScalar(.85).addScaledVector(up,rocket?18:7);if(!rocket)v.addScaledVector(new V3(1,0,0).applyQuaternion(o.q),5);
  AU.cannon(p.x,p.y,p.z,rocket?.9:.3);return{g,p,v,up,t:0,rocket,fig,spin:new V3(rand(-.6,.6),rand(-.4,.4),rand(-.6,.6))}}
// catapult kick, then the rocket sustainer burns ~0.4 s and carries the seat roughly 90 m up; it pitches forward a little as it climbs, as the real stabiliser does
function seatStep(S,dt){S.t+=dt;if(S.rocket&&S.t<.42){S.v.addScaledVector(S.up,118*dt);rocketFx(S.p,S.up.clone().negate(),1);if(S.t>.06)rocketFx(S.p.clone().addScaledVector(S.up,-1.2),S.up.clone().negate(),.6)}
  if(S.rocket&&S.t>.42&&S.t<3&&Math.random()<.5)G.smoke(S.p.x,S.p.y-.6,S.p.z,{s:.5,s1:1.6,life:2.2,a:.3,c:.78});
  S.v.y-=9.8*dt;S.v.multiplyScalar(Math.max(0,1-dt*(S.t<.6?.12:S.rocket?.32:.9)));S.p.addScaledVector(S.v,dt);S.g.position.copy(S.p);if(S.t>.35){S.g.rotation.x+=S.spin.x*dt;S.g.rotation.z+=S.spin.z*dt}}
function eject(){const o=PL;if(!o||o.abandoned||o.crashed)return;if(CV&&o.landed)return;
  o.abandoned=true;AU.ejectBang&&AU.ejectBang();o.thr=.3;P.ride=null;P.off=false;P.state='ready';if(UI)UI.r.style.display='none';setCtlVis(o,false);
  const jet=o.type==='jet',had=!!o.hinge;canopyBlow(o);
  const S=fireSeat(o,o.C.eye,jet,true);S.del=jet?(had?.32:.12):.55;S.jet=jet;S.player=1;
  // what the seat (or the jump) is up against: height, sink rate, attitude and airspeed
  {const up=new V3(0,1,0).applyQuaternion(o.q),agl=o.y-Math.max(G.SEA,G.H(o.x,o.z)),sink=Math.max(0,-(o.vy||0)),spd=o.spd||0;S.agl=agl;
   const margin=jet?agl+up.y*48-sink*2.6:agl-sink*3.2-(up.y<-.3?0:10);S.env=margin>12?'ok':margin>-8?'marginal':'out';
   let hurt=jet?6:0,why=[];if(jet){why.push('the seat kicks like a mule: about 15 g up the spine')}
   if(spd>175){hurt+=Math.min(35,(spd-175)*.45);why.push('the windblast at '+Math.round(spd*3.6)+' km/h flails your arms')}
   if(!jet&&spd>62&&up.y>-.3&&Math.random()<.4){hurt+=30;why.push('you clip the tailplane on the way out')}S.hurt=hurt;S.why=why}
  if(!jet){S.spin.set(rand(-2,2),rand(-1,1),rand(-2,2))}
  P.x=S.p.x;P.y=S.p.y-.55;P.z=S.p.z;P.vy=0;P.vx=P.vz=0;P.yaw=o.yaw+PI;P.pitch=-.75;P.hp=Math.max(P.hp,65);P.lx=null;
  const c=makeChute('eject');c.self=1;chuteDraw(c,0);P.chute={t:0,c,seat:S};G.equip(0);o.botT=0;
  for(const v of G.jets)if(v.wave)v.wave=false;G.shake&&G.shake(1.2);
  const crew=o.bot&&!o.botOut&&!o.dying;G.banner&&G.banner(jet?'Ejecting!':'Bailing out!',(jet?(had?'Handle pulled: canopy blows, then the seat fires up the rails.':'Handle pulled: the seat fires straight through the canopy.'):'Canopy back, roll her over and drop out clear of the tail.')+(S.env==='out'?' Too low and sinking: you are outside the envelope.':S.env==='marginal'?' Very low: it will be close.':'')+(crew?' Your crewman has the plane and keeps fighting.':''))}
// the punch of the seat: white flash, tunnel vision while the rocket burns, then a tumble until the drogue steadies you
function ejFx(k){const c=G.R&&G.R.domElement;if(!c)return;if(k<=0){c.style.filter='';return}c.style.filter=`brightness(${1+k*.9}) blur(${(k*2.2).toFixed(2)}px) saturate(${1-k*.7})`}
// the crewman: ejects when the plane is lost, or climbs down to fight once you're down on the ground
const BOTS=[];
function botEject(o){if(!o.bot||o.botOut)return;o.botOut=true;const sp=o.bot.position,eye=[sp.x,sp.y+.12,sp.z];
  if(o.hinge)canopyBlow(o);const S=fireSeat(o,eye,o.type==='jet');const body=o.bot;S.g.add(body);body.position.set(0,.95,0);body.rotation.set(0,0,0);body.visible=true;o.bot=null;
  BOTS.push({S,body,t:0,c:null,drift:new V3(rand(-2,2),0,rand(-2,2))});if(G.banner&&!P.chute)G.banner('Your crewman ejected',P.ride&&P.ride.obj===o?'You have the plane now: fly with the mouse and W/S, and you run the guns, missiles, bombs and flares yourself.':'His chute should open in a moment.')}
function botOut(o,lp){if(!o.bot)return;o.g.updateMatrixWorld(true);const w=o.g.localToWorld(lp);o.bot.visible=false;o.bot=null;o.botOut=true;
  G.spawn(0,'rifle',w.x,w.z,{dressDiv:G.div||null});G.banner&&G.banner('Crewman out','Your crewman climbs down and joins the fight.')}
function ejTick(dt){
  for(let i=FLY.length-1;i>=0;i--){const f=FLY[i];f.t+=dt;f.v.y-=9.8*dt;f.v.multiplyScalar(1-dt*.4);f.g.position.addScaledVector(f.v,dt);f.g.rotation.x+=f.w.x*dt;f.g.rotation.y+=f.w.y*dt;f.g.rotation.z+=f.w.z*dt;
    const gh=Math.max(G.SEA,G.H(f.g.position.x,f.g.position.z));if(f.t>12||f.g.position.y<gh){f.g.parent&&f.g.parent.remove(f.g);FLY.splice(i,1)}}
  for(let i=BOTS.length-1;i>=0;i--){const b=BOTS[i];b.t+=dt;const S=b.S;
    if(!b.c){seatStep(S,dt);if(b.t>(S.rocket?2.1:.9)){b.x=S.p.x;b.y=S.p.y+.4;b.z=S.p.z;b.vy=S.v.y;b.vh=new V3(S.v.x,0,S.v.z);
      const fig=grp();G.world.add(fig);fig.position.set(b.x,b.y,b.z);S.g.updateMatrixWorld(true);fig.attach(b.body);b.body.position.set(0,0,0);b.body.rotation.set(0,0,0);b.fig=fig;b.f=b.body.userData.fig;if(b.f){b.f.root.position.set(0,0,0);b.f.root.rotation.set(0,0,0);poseSet(b.f,PS.arch)}
      FLY.push({g:S.g,v:S.v.clone(),w:S.spin.clone().multiplyScalar(3),t:0});b.c=makeChute('eject');b.sim={p:new V3(b.x,b.y+1.45,b.z),v:new V3(b.vh.x,b.vy,b.vh.z),th:[0,0],om:[0,0],open:-.5};b.c.yaw=rand(0,6)}}
    else{const C=b.c,r=chuteSim(C,b.sim,dt,{x:-b.sim.p.x/(Math.hypot(b.sim.p.x,b.sim.p.z+20)+1)*.6,z:-(b.sim.p.z+20)/(Math.hypot(b.sim.p.x,b.sim.p.z+20)+1)*.6});chuteDraw(C,dt);
      b.x=b.sim.p.x;b.y=b.sim.p.y-1.45;b.z=b.sim.p.z;b.fig.position.set(b.x,b.y,b.z);b.fig.rotation.set(b.sim.th[0]*.8,C.yaw,b.sim.th[1]*.8);if(b.f)poseSet(b.f,poseMix(PS.arch,PS.hang,clamp((C.st-1)/1.6,0,1)));
      if(r.hgt<.25){{const LC=chuteDown(C,new V3(b.x,0,b.z));dropPack(LC,b.x+rand(-.4,.4),b.z+rand(-.4,.4),rand(0,PI*2))}G.world.remove(b.fig);BOTS.splice(i,1);if(G.H(b.x,b.z)>G.SEA+.2){G.spawn(0,'rifle',b.x,b.z,{dressDiv:G.div||null});G.banner&&G.banner('Crewman down safe','He is on the ground and fighting.')}}}}}
G.paraJump=function(v){if(P.chute)return;P.vx=v.x;P.vy=v.y;P.vz=v.z;const c=makeChute('eject');c.self=1;chuteDraw(c,0);P.chute={t:0,c};G.equip&&G.equip(0)};
function chuteTick(dt){const c=P.chute;if(!c){if(G._wind){G._wind.stop();G._wind=null}return}c.t+=dt;
  if(AU.wind){if(!G._wind)G._wind=AU.wind();const v=c.seat?c.seat.v:c.sim&&c.sim.v;if(G._wind&&v)G._wind.set(v.length())}
  if(!P.alive){if(c.figG){G.world.remove(c.figG);c.figG=null}c.c.remove();ejFx(0);G.ejTumble=null;if(c.seat)FLY.push({g:c.seat.g,v:c.seat.v,w:new V3(1,0,1),t:0});P.chute=null;return}
  if(c.seat){const S=c.seat;if(S.del>0){S.del-=dt;c.t=0;if(G.shake)G.shake(.15);c.msg=S.jet?'Canopy gone… windblast…':'Climbing out over the side…';return}
    if(!S.fired){S.fired=1;if(S.jet){AU.ejectBang&&AU.ejectBang();G.shake&&G.shake(1.3)}if(S.hurt>0){P.hp=Math.max(1,P.hp-S.hurt);G.U&&G.U.hurt&&(G.U.hurt.value=Math.min(1,S.hurt/25))}}
    seatStep(S,dt);P.x=S.p.x;P.y=S.p.y-.55;P.z=S.p.z;P.vy=0;P.vx=P.vz=0;if(S.t<.35&&G.shake)G.shake(.5);
    ejFx(S.jet?(S.t<.42?1:Math.max(0,1-(S.t-.42)/1.1)):0);
    // tumbling until the little drogue chute comes out and steadies the seat
    if(S.jet&&S.t>.6&&!S.dro){S.dro=1;AU.mech&&AU.mech('out');const d=new THREE.Mesh(new THREE.ConeGeometry(.45,.6,10,1,true),M(0xd8d0b8,{side:THREE.DoubleSide,map:A.tex.fabric}));d.rotation.x=PI;d.position.set(0,2.6,-1.2);S.g.add(d);S.drogue=d}
    if(S.dro)S.spin.multiplyScalar(Math.exp(-dt*3.5));G.ejTumble=G.ejTumble||{x:0,z:0};if(S.t>.42){G.ejTumble.x+=S.spin.x*dt*(S.jet?2.2:1.2);G.ejTumble.z+=S.spin.z*dt*(S.jet?2.2:1.2)}
    if(S.drogue)S.drogue.position.y=2.6+Math.sin(S.t*20)*.08;
    // hit the ground before the chute: you were outside the envelope
    const gy=Math.max(G.SEA,G.H(P.x,P.z));if(P.y<gy+.3){ejFx(0);G.ejTumble=null;c.c.remove();P.chute=null;G.explosion(P.x,gy,P.z,.4);P.hp=1;G.hurtPlayer(999,null,null,'fall');G.banner&&G.banner('Out of the envelope','Too low and sinking too fast for the seat to save you.');return}
    if(S.t>(S.jet?2.3:1.1)){ejFx(0);FLY.push({g:S.g,v:S.v.clone().add(new V3(0,-2,0)),w:S.spin.clone().multiplyScalar(3),t:0});P.vy=S.v.y;P.x+=S.up.x*.3;P.z+=S.up.z*.3;c.seat=null;c.t=.9;AU.mech&&AU.mech('out');if(S.fig){const fg=grp();G.world.add(fg);fg.add(S.fig.root);S.fig.root.position.set(0,0,0);S.fig.root.rotation.set(0,0,0);poseSet(S.fig,PS.arch);c.fig=S.fig;c.figG=fg;S.fig=null}c.sim={p:new V3(P.x,P.y+1.45,P.z),v:S.v.clone(),th:[0,0],om:[0,0],open:S.jet?-.2:-.45};c.c.yaw=P.yaw;
      if(S.why&&S.why.length&&G.banner)G.banner(S.jet?'Seat separation':'Clear of the plane',S.why.join('; ').replace(/^./,m=>m.toUpperCase())+'. Main chute coming out.')}
    c.c.hp.set(P.x,P.y+1.45,P.z);c.c.st=0;chuteDraw(c.c,dt);c.msg=S.jet?(S.t<.06?'CATAPULT':S.t<.42?'ROCKET — 14 g':S.dro?'Drogue out, man-seat separation…':'Tumbling…'):'Falling clear of the plane…';return}
  if(G.ejTumble){G.ejTumble.x*=Math.exp(-dt*2.5);G.ejTumble.z*=Math.exp(-dt*2.5);if(Math.abs(G.ejTumble.x)+Math.abs(G.ejTumble.z)<.01)G.ejTumble=null}
  if(!c.sim)c.sim={p:new V3(P.x,P.y+1.45,P.z),v:new V3(P.vx||0,P.vy||0,P.vz||0),th:[0,0],om:[0,0],open:-.3};
  const K=G.keys,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);let mx=0,mz=0;
  if(K.KeyW){mx+=fx;mz+=fz}if(K.KeyS){mx-=fx;mz-=fz}if(K.KeyD){mx+=rx;mz+=rz}if(K.KeyA){mx-=rx;mz-=rz}const n=Math.hypot(mx,mz)||1;
  if(!c.ripDone){c.rip=(c.rip||0)+dt/1.05;ripPose(Math.min(1,c.rip));c.sim.open=Math.min(c.sim.open,-.02);if(c.rip>=1){c.ripDone=1;c.sim.open=0;ripEnd();AU.canopy&&AU.canopy()}}
  const C=c.c,s0=C.st;if(Math.hypot(mx,mz)>.1)C.yaw+=ad(Math.atan2(mx,mz),C.yaw)*Math.min(1,dt*.8);
  const r=chuteSim(C,c.sim,dt,{x:mx/n,z:mz/n});chuteDraw(C,dt);
  if(s0<2.3&&C.st>=2.3&&!c.shock){c.shock=1;AU.mech&&AU.mech('lever');G.shake&&G.shake(.9);G.banner&&!c.b1&&(c.b1=1)}
  P.x=c.sim.p.x;P.z=c.sim.p.z;P.y=c.sim.p.y-1.45;P.vx=P.vz=0;P.vy=0;if(c.fig){const kk=clamp((C.st-1)/1.6,0,1),ah=G.vmVis?1e-4:1;c.fig.J.lsh.scale.setScalar(ah);c.fig.J.rsh.scale.setScalar(ah);poseSet(c.fig,poseMix(PS.arch,PS.hang,kk));c.figG.position.set(P.x,P.y,P.z);c.figG.rotation.set(kk*c.sim.th[0]*.8,P.yaw+PI,kk*c.sim.th[1]*.8);c.figG.rotation.order='YXZ'}G.chuteSway={x:c.sim.th[0],z:c.sim.th[1],shake:C.st<2.6&&C.st>2?.02:0};
  const hgt=r.hgt;
  c.msg=!c.ripDone?'Free fall — pulling the ripcord… '+Math.round(hgt)+' m':C.st<1?'Free fall… '+Math.round(hgt)+' m':C.st<3?'Canopy opening…':(C.torn?'⚠ CANOPY TORN — falling fast · ':C.holes?'⚠ '+C.holes+' hole'+(C.holes>1?'s':'')+' in the canopy · ':'Parachute · ')+'WASD to steer · '+Math.round(hgt)+' m · sink '+(-c.sim.v.y).toFixed(1)+' m/s · battle '+(Math.hypot(P.x,P.z+20)/1000).toFixed(1)+' km';
  if(hgt<.25){if(c.figG){G.world.remove(c.figG);c.figG=c.fig=null}const vs=-c.sim.v.y,vh=Math.hypot(c.sim.v.x,c.sim.v.z);P.y=Math.max(G.SEA,G.H(P.x,P.z));G.chuteSway=null;const LC=chuteDown(C,new V3(P.x,P.y,P.z));P.chute=null;P.lx=null;G.shed={t:0,L:LC,x:P.x,z:P.z,yaw:P.yaw};
    // parachute landing fall: feet, calf, thigh, roll; hard landings hurt
    G.plf={t:0,dir:Math.atan2(c.sim.v.x,c.sim.v.z)};G.shake&&G.shake(Math.min(1.2,.3+vs*.06));AU.step&&AU.step('rock',true);const imp=Math.hypot(vs,vh*.5);if(imp>8.5)G.hurtPlayer((imp-8.5)*10,null,null,'fall');
    if(G.H(P.x,P.z)<G.SEA-1){const x=clamp(P.x,-150,150),z=shoreZ(x)-4;P.x=x;P.z=z;P.y=G.H(x,z);P.vy=0;G.banner&&G.banner('Pulled from the water','A boat picked you up and put you ashore.')}
    else G.banner&&G.banner(imp>8.5?'Hard landing':'On the ground',imp>8.5?'Your torn canopy brought you in too fast. Get to cover.':'Feet, roll, up. Get to cover and keep fighting.')}}
function updateEnemyJets(dt){ambientAir();casTick(dt);
  for(let i=G.jets.length-1;i>=0;i--){const v=G.jets[i];v.t+=dt;
    if(v.alive){v.tT-=dt;if(v.tT<=0){v.tT=rand(2,4);pickTarget(v)}if(v.heli)airHeli(v,dt);else airPlane(v,dt)}
    if(!isFinite(v.x+v.y+v.z+(v.yaw||0)+(v.pitch||0))){v.g.parent&&v.g.parent.remove(v.g);if(v.sl)v.sl.stop();G.jets.splice(i,1);continue}
    else{if(v.heli){v.yaw+=dt*3.2;v.vy-=9.8*dt;v.y+=v.vy*dt;v.x+=v.vx*dt*.5;v.z+=v.vz*dt*.5;v.roll+=dt*.6;if(v.m.rotor)v.m.rotor.rotation.y+=dt*8}
      else{v.pitch=Math.max(-1.1,v.pitch-dt*.5);v.roll+=dt*2.5;const cp=Math.cos(v.pitch);v.x+=Math.sin(v.yaw)*cp*v.spd*dt;v.y+=Math.sin(v.pitch)*v.spd*dt;v.z+=Math.cos(v.yaw)*cp*v.spd*dt}
      if(Math.random()<dt*25)G.smoke(v.x,v.y,v.z,{s:1.4,s1:3.5,life:4,a:.7,c:.2,vy:.5});const gh=Math.max(G.SEA,G.H(v.x,v.z));
      if(v.y<gh+1){G.explosion(v.x,gh+.5,v.z,3);AU.cannon(v.x,gh,v.z,1.6);v.g.parent&&v.g.parent.remove(v.g);if(v.sl)v.sl.stop();G.jets.splice(i,1);continue}}
    flyPose(v);if(v.m.fx){const pr=(v.pitch-(v._pp==null?v.pitch:v._pp))/Math.max(dt,.001);v._pp=v.pitch;X.animPlane(v.m,dt,{ab:v.spd>v.C.vmax*.8?1:.3,pitch:clamp(pr,-1,1),roll:clamp(v.roll||0,-1,1)})}if(v.m.prop)v.m.prop.rotation.z+=dt*50;if(v.sl)v.sl.set(v.x,v.y,v.z,1,1.1)}
  if(G.missiles.length)updateMissiles(dt);if(G.flares.length)updateFlares(dt)}
const _rv=G.rayVehicles;G.rayVehicles=function(o,d,len,b){let best=_rv(o,d,len,b);
  for(const v of G.jets){if(!v.alive||v.team===b.team||v===b.owner)continue;const cx=v.x-o.x,cy=v.y-o.y,cz=v.z-o.z,t=cx*d.x+cy*d.y+cz*d.z;if(t<-12||t>len+12)continue;const px=cx-d.x*t,py=cy-d.y*t,pz=cz-d.z*t;if(px*px+py*py+pz*pz>260)continue;
    const th=airHit(v,o,d,best?best.t:len);if(th!=null&&(!best||th<best.t))best={t:th,kind:'veh',v,p:o.clone().addScaledVector(d,th),n:d.clone().negate()}}return best};
// aircraft hitboxes: a fuselage box and a wing box in the airframe's own frame, sized from the model
function airBoxes(v){if(v._hb)return v._hb;const g=v.g||(v.m&&v.m.g);if(!g)return null;const q=g.quaternion.clone(),p=g.position.clone();g.quaternion.identity();g.position.set(0,0,0);g.updateMatrixWorld(true);
  const B=new THREE.Box3().setFromObject(g);g.quaternion.copy(q);g.position.copy(p);g.updateMatrixWorld(true);if(B.isEmpty())return null;const sx=(B.max.x-B.min.x)/2,sz=(B.max.z-B.min.z)/2,cz=(B.max.z+B.min.z)/2,cy=(B.max.y+B.min.y)/2,sy=(B.max.y-B.min.y)/2;
  v._hb=[new THREE.Box3(new V3(-sx*.16,B.min.y,B.min.z),new V3(sx*.16,B.max.y,B.max.z)),new THREE.Box3(new V3(-sx,cy-sy*.3,cz-sz*.22),new V3(sx,cy+sy*.3,cz+sz*.22))];return v._hb}
const _ray=new THREE.Ray(),_ip=new V3(),_inv=new THREE.Matrix4();
function airHit(v,o,d,len){const hb=airBoxes(v);const g=v.g||(v.m&&v.m.g);if(!hb||!g)return null;g.updateMatrixWorld(true);_inv.copy(g.matrixWorld).invert();
  _ray.origin.copy(o).applyMatrix4(_inv);_ray.direction.copy(d).transformDirection(_inv);let best=null;
  for(const b of hb){if(_ray.intersectBox(b,_ip)){const t=_ip.applyMatrix4(g.matrixWorld).distanceTo(o);if(t<=len&&(best==null||t<best))best=t}}return best}
const _hv=G.hitVehicle;G.hitVehicle=function(v,dmg,kind,src){if(!v.isJet)return _hv(v,dmg,kind,src);if(!v.alive||!(dmg>0))return;if(src===G.PT&&v.team===0)return;v.hp-=dmg*(kind==='bullet'?2.2:1);
  if(Math.random()<.5)G.smoke(v.x,v.y,v.z,{s:.6,s1:1.6,life:1,a:.5,c:.3});if(src===G.PT&&G.onPlayerHit)G.onPlayerHit(v,v.hp<=0?"head":"torso");
  if(v.hp<=0){killAir(v,src);if(src===G.PT&&G.banner)G.banner(v.heli?'Helicopter down':'Enemy down',v.heli?'Scratch one helo.':'Splash one.')}};
const _el2=G.enemiesLeft;G.enemiesLeft=()=>_el2()+G.jets.filter(v=>v.alive&&v.wave).length;
const _sw2=G.startWave;G.startWave=function(n){_sw2(n);startAir();if(flying()){const c=n===1?2:3;for(let i=0;i<c;i++)spawnEnemyJet(i);setTimeout(()=>G.banner&&G.banner('Enemy fighters','Coming in from the north. The red boxes mark them.'),3500)}};
/* ---------- glass cockpit: three multifunction displays, bezel buttons, keypad, caution lights, master arm ---------- */
const GLASS=v=>v&&v!=='f4';
const MFD=[[18,72],[347,72],[676,72]],MS=330,MI=22;   // bezel origin in canvas px, bezel size, screen inset
function mfdFrame(c,x,y,labels){const g=c.createLinearGradient(x,y,x,y+MS);g.addColorStop(0,'#24272a');g.addColorStop(1,'#16181a');c.fillStyle=g;c.beginPath();c.roundRect?c.roundRect(x,y,MS,MS,14):c.rect(x,y,MS,MS);c.fill();
  c.fillStyle='#000';c.fillRect(x+MI,y+MI,MS-MI*2,MS-MI*2);c.font='600 13px ui-monospace,monospace';c.fillStyle='#8ee88e';c.textAlign='center';c.textBaseline='middle';
  const s=(MS-MI*2)/5;for(let i=0;i<5;i++){const t=labels[0][i],b=labels[1][i];if(t)c.fillText(t,x+MI+s*(i+.5),y+MI+12);if(b)c.fillText(b,x+MI+s*(i+.5),y+MS-MI-12)}}
function drawGlass(o){const P2=o.panel,c=P2.c,W=P2.cv.width,H=P2.cv.height,kmh=o.spd*3.6,alt=Math.max(0,o.y-G.SEA),hdg=((PI-o.yaw)/(2*PI)*360+720)%360,gl=1+o.w.x*o.spd/9.81,t=G.time||0;
  c.fillStyle='#2b2f32';c.fillRect(0,0,W,H);c.fillStyle='#33383c';c.fillRect(8,8,W-16,H-16);screws(c,W,H);
  const ly=34;lamp(c,40,ly,120,30,'MASTER ARM',!o.landed,'#4ad06a');lamp(c,170,ly,120,30,'STALL',o.stall,'#ff4a3a');lamp(c,W-290,ly,120,30,'LOCK',!!o.lock,'#ffb02a');lamp(c,W-160,ly,120,30,'GEAR',o.gear>.02&&o.gear<.98||(o.gear>.98&&!o.landed),'#ffb02a');{const bl=(t*6|0)%2;lamp(c,W/2-125,ly,120,30,'PULL UP',o.gpw&&bl,'#ff3a2a');lamp(c,W/2+5,ly,120,30,'MISSILE',!!o.inc&&bl,'#ff3a2a')}
  // left: radar B-scope, 20 km range
  {const[x,y]=MFD[0];mfdFrame(c,x,y,[['RDR','RWS','20','AUTO','CNTL'],['SWAP','FCR','TGP','DCLT','SMS']]);const sx=x+MI,sy=y+MI,S=MS-MI*2,cx=sx+S/2,by=sy+S-30,R=S-70;c.save();c.beginPath();c.rect(sx,sy,S,S);c.clip();
    c.strokeStyle='rgba(120,230,120,.35)';c.lineWidth=1;for(let i=1;i<=4;i++){c.beginPath();c.moveTo(sx+20,by-R*i/4);c.lineTo(sx+S-20,by-R*i/4);c.stroke()}for(const a of[-1,-.5,0,.5,1]){c.beginPath();c.moveTo(cx+a*(S/2-20),by);c.lineTo(cx+a*(S/2-20),by-R);c.stroke()}
    const sw=Math.sin(t*1.6);c.strokeStyle='rgba(140,255,140,.55)';c.lineWidth=2;c.beginPath();c.moveTo(cx+sw*(S/2-20),by);c.lineTo(cx+sw*(S/2-20),by-R);c.stroke();
    const cy=Math.cos(o.yaw),sy2=Math.sin(o.yaw);for(const v of G.jets){if(v===o||v.crashed||v.alive===false)continue;const dx=v.x-o.x,dz=v.z-o.z,fw=dx*sy2+dz*cy,rt=dx*cy-dz*sy2;if(fw<0||fw>20000)continue;const az=Math.atan2(rt,fw);if(Math.abs(az)>1.05)continue;
      const px=cx-az/1.05*(S/2-20),py=by-fw/20000*R;c.fillStyle=v.team===1?'#ffd24a':'#7ad0ff';if(v.team===1)c.fillRect(px-5,py-5,10,10);else{c.beginPath();c.arc(px,py,5,0,7);c.fill()}
      if(o.lock===v){c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(px-10,py-10,20,20)}}
    for(const m of G.missiles){if(m.team!==1||m.tg!==o)continue;const dx=m.p.x-o.x,dz=m.p.z-o.z,fw=dx*sy2+dz*cy,rt=dx*cy-dz*sy2,az=Math.atan2(rt,fw),dd=Math.hypot(dx,dz);const px=cx-clamp(az/1.05,-1,1)*(S/2-20),py=by-Math.min(1,dd/20000)*R;
      if((t*8|0)%2){c.fillStyle='#ff4a3a';c.beginPath();c.moveTo(px,py-8);c.lineTo(px-7,py+6);c.lineTo(px+7,py+6);c.fill()}}
    {const g=G.casReq&&G.casReq.tg&&G.casReq.tg.alive!==false?G.casReq.tg:(o.lock&&!o.lock.isJet?o.lock:null);if(g){const dx=g.x-o.x,dz=g.z-o.z,fw=dx*sy2+dz*cy,rt=dx*cy-dz*sy2,az=Math.atan2(rt,fw);if(fw>0&&Math.abs(az)<1.05){const px=cx-az/1.05*(S/2-20),py=by-Math.min(1,fw/20000)*R;c.strokeStyle='#ff9a3a';c.lineWidth=2;c.beginPath();c.moveTo(px,py-8);c.lineTo(px+8,py);c.lineTo(px,py+8);c.lineTo(px-8,py);c.closePath();c.stroke()}}}
    c.fillStyle='#8ee88e';c.beginPath();c.moveTo(cx,by-8);c.lineTo(cx-7,by+6);c.lineTo(cx+7,by+6);c.fill();
    c.font='600 12px ui-monospace,monospace';c.textAlign='left';c.fillStyle='#8ee88e';if(o.lock){const L=o.lock,d=Math.hypot(L.x-o.x,(L.y!=null?L.y:0)-o.y,L.z-o.z),cl=-((L.vx||0)-(o.vx||0))*(L.x-o.x)/d-((L.vz||0)-(o.vz||0))*(L.z-o.z)/d;c.fillText('TGT '+(d/1000).toFixed(1)+'KM  CLS '+Math.round(cl*3.6),sx+8,sy+32)}else c.fillText(o.lockG?'GND MODE':'AIR MODE',sx+8,sy+32);
    let nb=0;for(const v of G.jets)if(v.alive!==false&&!v.crashed&&v.team===1)nb++;c.textAlign='right';c.fillText('BANDITS '+nb,sx+S-8,sy+32);c.restore()}
  // centre: primary flight display
  {const[x,y]=MFD[1];mfdFrame(c,x,y,[['PFD','','HSI','','DTE'],['','FUEL','ENG','','']]);const sx=x+MI,sy=y+MI,S=MS-MI*2,cx=sx+S/2,cy=sy+S/2-8,r=88;c.save();c.beginPath();c.arc(cx,cy,r,0,7);c.clip();
    c.translate(cx,cy);c.rotate(-o.roll);const ph=o.pitch*160;c.fillStyle='#2e78c8';c.fillRect(-200,-400+ph,400,400);c.fillStyle='#7a5228';c.fillRect(-200,ph,400,400);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(-200,ph);c.lineTo(200,ph);c.stroke();
    c.font='600 11px system-ui';c.fillStyle='#fff';for(let d=-30;d<=30;d+=10){if(!d)continue;const yy=ph-d*160*PI/180;c.beginPath();c.moveTo(-26,yy);c.lineTo(26,yy);c.stroke();c.fillText(Math.abs(d),36,yy+4)}c.restore();
    c.strokeStyle='#ffc23a';c.lineWidth=4;c.beginPath();c.moveTo(cx-48,cy);c.lineTo(cx-16,cy);c.lineTo(cx-10,cy+8);c.moveTo(cx+48,cy);c.lineTo(cx+16,cy);c.lineTo(cx+10,cy+8);c.stroke();
    c.font='700 15px ui-monospace,monospace';c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='#8ee88e';c.lineWidth=1.5;
    c.strokeRect(sx+8,cy-14,58,28);c.fillText(Math.round(kmh),sx+37,cy+1);c.strokeRect(sx+S-66,cy-14,58,28);c.fillText(Math.round(alt),sx+S-37,cy+1);
    c.font='600 11px ui-monospace,monospace';c.fillStyle='#8ee88e';c.fillText('KM/H',sx+37,cy-24);c.fillText('ALT m',sx+S-37,cy-24);c.fillText('G '+gl.toFixed(1),sx+37,cy+32);c.fillText('VS '+Math.round((o.vy||0)),sx+S-37,cy+32);
    c.save();c.beginPath();c.rect(sx+20,sy+S-44,S-40,24);c.clip();c.font='600 12px ui-monospace,monospace';c.fillStyle='#fff';for(let d=-40;d<=40;d+=10){const hv=Math.round(hdg/10)*10+d,xx=cx+(hv-hdg)*2.6;c.fillText(String(((hv%360)+360)%360).padStart(3,'0'),xx,sy+S-30)}c.restore();
    c.fillStyle='#ffc23a';c.beginPath();c.moveTo(cx,sy+S-46);c.lineTo(cx-6,sy+S-54);c.lineTo(cx+6,sy+S-54);c.fill()}
  // right: stores and engine
  {const[x,y]=MFD[2];mfdFrame(c,x,y,[['SMS','INV','A-A','A-G','JETT'],['','ENG','FUEL','','HSD']]);const sx=x+MI,sy=y+MI,S=MS-MI*2,cx=sx+S/2;c.fillStyle='#8ee88e';c.strokeStyle='#8ee88e';c.lineWidth=2;
    // moving map, heading up: the island, the battle, enemy troops, aircraft, incoming missiles and the target you were sent for
    {const mt=sy+28,mh=150,mcx=cx,mcy=mt+mh*.68,sc=118/5000,img=mapImg();c.save();c.beginPath();c.rect(sx+2,mt,S-4,mh);c.clip();c.fillStyle='#06121c';c.fillRect(sx+2,mt,S-4,mh);
      const fx=Math.sin(o.yaw),fz=Math.cos(o.yaw),th=-PI/2-Math.atan2(fz,fx),tr=(wx,wz)=>{const rx=(wx-o.x)*sc,rz=(wz-o.z)*sc;return[mcx+rx*Math.cos(th)-rz*Math.sin(th),mcy+rx*Math.sin(th)+rz*Math.cos(th)]};
      c.save();c.translate(mcx,mcy);c.rotate(th);c.globalAlpha=.85;c.imageSmoothingEnabled=true;c.drawImage(img.cv,(img.x0-o.x)*sc,(img.z0-o.z)*sc,img.w*sc,img.h*sc);c.globalAlpha=1;
      c.strokeStyle='rgba(255,210,90,.8)';c.lineWidth=1.5;c.setLineDash([4,3]);c.strokeRect((-240-o.x)*sc,(-250-o.z)*sc,480*sc,330*sc);c.setLineDash([]);c.restore();
      c.strokeStyle='rgba(142,232,142,.35)';c.lineWidth=1;for(const rr of[1,2.5,5]){c.beginPath();c.arc(mcx,mcy,rr*1000*sc,0,7);c.stroke()}
      let n=0;for(const u of G.units){if(!u.alive||(n++%3))continue;const[px,py]=tr(u.x,u.z);c.fillStyle=u.team===1?'#ff5a4a':'#5ab0ff';c.fillRect(px-1.5,py-1.5,3,3)}
      for(const v of G.vehicles){if(v.alive===false)continue;const[px,py]=tr(v.x,v.z);c.fillStyle=v.team===1?'#ff8a3a':'#7ad0ff';c.fillRect(px-3,py-3,6,6)}
      for(const v of G.jets){if(v===o||v.crashed||v.alive===false)continue;const[px,py]=tr(v.x,v.z);c.fillStyle=v.team===1?'#ffd24a':'#7ad0ff';if(v.team===1)c.fillRect(px-4,py-4,8,8);else{c.beginPath();c.arc(px,py,4,0,7);c.fill()}}
      for(const m of G.missiles){if(m.team!==1)continue;const[px,py]=tr(m.p.x,m.p.z);c.fillStyle='#ff3a2a';c.beginPath();c.arc(px,py,3,0,7);c.fill()}
      {const g=G.casReq&&G.casReq.tg&&G.casReq.tg.alive!==false?G.casReq.tg:null;if(g&&(t*3|0)%2){const[px,py]=tr(g.x,g.z);c.strokeStyle='#ff9a3a';c.lineWidth=2;c.beginPath();c.arc(px,py,8,0,7);c.stroke()}}
      if(G.carrier){const[px,py]=tr(G.carrier.x||0,G.carrier.z||0);c.strokeStyle='#7ad0ff';c.lineWidth=2;c.strokeRect(px-6,py-3,12,6)}
      {const[px,py]=tr(0,-20);const d=Math.hypot(o.x,o.z+20),br=((Math.atan2(-o.x,-(o.z+20))*180/PI-((PI-o.yaw)/(2*PI)*360)+720)%360);c.fillStyle='#ffd24a';c.font='600 11px ui-monospace,monospace';c.textAlign='left';c.fillText('BATTLE '+(d/1000).toFixed(1)+'KM',sx+8,mt+14)}
      c.fillStyle='#8ee88e';c.beginPath();c.moveTo(mcx,mcy-8);c.lineTo(mcx-6,mcy+6);c.lineTo(mcx,mcy+3);c.lineTo(mcx+6,mcy+6);c.closePath();c.fill();c.font='600 10px ui-monospace,monospace';c.textAlign='right';c.fillText('5 KM',sx+S-8,mt+14);c.restore()}
    c.font='700 13px ui-monospace,monospace';c.textAlign='center';const mis=o.mis||0,bm=o.bombs||0;
    c.fillStyle='#8ee88e';c.fillText(o.C.mname?o.C.mname.toUpperCase():'MSL',cx-70,sy+190);c.fillText(String(mis),cx-70,sy+206);c.fillText('BOMB',cx,sy+190);c.fillText(String(bm),cx,sy+206);c.fillText('GUN',cx+70,sy+190);c.fillText(String(o.ammo),cx+70,sy+206);
    c.fillText('FLR '+(o.flares||0),cx-70,sy+232);c.fillText('RPM '+Math.round(engRPM(o))+'%',cx+50,sy+232);
    c.strokeRect(sx+30,sy+246,S-60,14);c.fillStyle=o.fuel<.2?'#ff5a3a':'#8ee88e';c.fillRect(sx+32,sy+248,(S-64)*Math.max(0,o.fuel||0),10);
    for(let i=0;i<3;i++){const gx=cx-36+i*36,gy=sy+268,dn=o.gear>.98,mv=o.gear>.02&&o.gear<.98;c.fillStyle=dn?'#3ad04a':mv?'#ff4a3a':'#1a2a1a';c.fillRect(gx-12,gy,24,10)}}
  P2.t.needsUpdate=true}
// a top-down picture of the island for the moving map, built once per battlefield
function mapImg(){if(G._mapI&&G._mapI.w0===G.world)return G._mapI;const N=150,x0=-7500,z0=-7545,st=100,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),id=x.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const wx=x0+i*st,wz=z0+j*st,h=G.H(wx,wz),k=(j*N+i)*4;let r,g,b;if(h<G.SEA){r=8;g=28;b=52}else if(h<G.SEA+1.2){r=150;g=140;b=96}else{const e=Math.min(1,h/120);r=40+e*90;g=78+e*50;b=36+e*60}id.data[k]=r;id.data[k+1]=g;id.data[k+2]=b;id.data[k+3]=255}
  x.putImageData(id,0,0);return G._mapI={cv,x0,z0,w:N*st,h:N*st,w0:G.world}}
// 3-D parts of the glass cockpit
function glassControls(o,pnl,pw,ph){const ck=o.ck,W=1024,H=Math.round(1024*ph/pw),toP=(px,py)=>[(px/W-.5)*pw,(.5-py/H)*ph],dk=M(0x2a2c2e,{r:.5,m:.3}),bt=M(0x55595c,{r:.45,m:.2});
  for(const[x,y]of MFD){const s=(MS-MI*2)/5;for(let i=0;i<5;i++){for(const yy of[y+MI*.45,y+MS-MI*.45]){const[a,b]=toP(x+MI+s*(i+.5),yy);const k=box(.016,.008,.007,bt,pnl,a,b,.004)}
      for(const xx of[x+MI*.45,x+MS-MI*.45]){const[a,b]=toP(xx,y+MI+s*(i+.5));box(.008,.014,.007,bt,pnl,a,b,.004)}}
    for(const[cxp,cyp]of[[x+8,y+8],[x+MS-8,y+8]]){const[a,b]=toP(cxp,cyp);const r=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.008,10),dk);r.rotation.x=PI/2;r.position.set(a,b,.005);pnl.add(r)}}
  // up-front keypad and scratchpad under the HUD
  const uf=grp();uf.position.set(0,-.145,.585);uf.rotation.x=-.35;ck.add(uf);box(.25,.075,.03,M(0x24272a,{r:.6}),uf,0,0,.01);
  const sp=canvasTex(256,48);const x2=sp.c;x2.fillStyle='#071007';x2.fillRect(0,0,256,48);x2.fillStyle='#7aff7a';x2.font='700 22px ui-monospace,monospace';x2.fillText('UHF 251.00   TCN 72X',10,32);sp.t.needsUpdate=true;
  const spm=facing(new THREE.Mesh(new THREE.PlaneGeometry(.1,.018),new THREE.MeshBasicMaterial({map:sp.t,toneMapped:false})));spm.position.set(0,.022,-.006);uf.add(spm);
  for(let r=0;r<3;r++)for(let cI=0;cI<4;cI++)box(.013,.011,.008,bt,uf,-.03+cI*.017,.0-r*.015,-.006);for(const s of[-1,1])for(let r=0;r<3;r++)box(.022,.01,.008,dk,uf,s*.085,.015-r*.016,-.006);
  // master caution (amber) and fire/warning (red) push-lights on the glareshield
  const lamp3=(x,col)=>{const m=new THREE.MeshStandardMaterial({color:0x221a10,emissive:col,emissiveIntensity:0,roughness:.4});const b=box(.035,.022,.012,m,ck,x,-.162,.6);return m};
  o.mc=lamp3(.2,0xffa020);o.mw=lamp3(-.2,0xff2010);
  // caution panel to the right of the main panel
  o.cau=canvasTex(256,192);const cm=facing(new THREE.Mesh(new THREE.PlaneGeometry(.09,.068),new THREE.MeshStandardMaterial({map:o.cau.t,emissive:0xffffff,emissiveMap:o.cau.t,emissiveIntensity:.6,roughness:.6})));cm.position.set(-.375,-.26,.6);cm.rotation.y=PI+.35;ck.add(cm);
  box(.1,.078,.01,M(0x1e2022,{r:.6}),ck,-.375,-.26,.606).rotation.y=.35;
  // master arm toggle and jettison button beside the gear handle
  const ab=grp();ab.position.set(.375,-.205,.6);ab.rotation.y=-.35;ck.add(ab);box(.06,.04,.012,M(0x1e2022,{r:.6}),ab,0,0,.006);
  const tg=grp();ab.add(tg);limb([0,0,0],[0,.024,-.01],.0035,M(0xc8c8c0,{m:.8,r:.3}),tg);o.armSw=tg;
  const guard=box(.022,.028,.004,M(0xb02020,{r:.5}),ab,.018,.006,-.006);
  const jb=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.01,14),M(0xd8c020,{r:.5}));jb.rotation.x=PI/2;jb.position.set(-.018,-.004,-.004);ab.add(jb);
  o.cauT=0}
function glassTick(o,dt){if(!o.cau)return;const t=G.time||0,blink=Math.sin(t*9)>0;
  const msl=G.missiles&&G.missiles.some(m=>m.team===1&&m.tg===o),dmg=(P.ride&&P.ride.obj===o&&P.hp<60)||o.dying;
  o.mc.emissiveIntensity=(o.stall||o.fuel<.15||(o.gear>.02&&o.gear<.98))?(blink?2.5:.6):0;o.mw.emissiveIntensity=(msl||dmg||o.gpw)?(blink?3:.5):0;
  if(o.armSw){const want=o.landed?.5:-.5;o.armSw.rotation.x+=(want-o.armSw.rotation.x)*Math.min(1,dt*10);if((o.landed?1:0)!==o.armWas){if(o.armWas!==undefined&&o.ctl)o.ctl.reachTo=o.armSw;o.armWas=o.landed?1:0}}
  o.cauT-=dt;if(o.cauT>0)return;o.cauT=.15;const c=o.cau.c;c.fillStyle='#111';c.fillRect(0,0,256,192);
  const L=[['ENGINE',dmg||(o.eng!=null&&o.eng<1)],['TERRAIN',!!o.gpw],['FUEL LOW',o.fuel<.2],['GEAR',o.gear>.02&&o.gear<.98],['STALL',o.stall],['MSL LNCH',msl],['LOCK',!!o.lock],['FLARE',(o.flares||0)<4]];
  c.font='700 18px system-ui';c.textAlign='center';c.textBaseline='middle';L.forEach(([n,on],i)=>{const x=(i%2)*128,y=Math.floor(i/2)*48;c.fillStyle=on?(i===5||i===0||i===1?'#ff4a2a':'#ffb030'):'#2a2620';c.fillRect(x+4,y+4,120,40);c.fillStyle=on?'#1a0800':'#5a5040';c.fillText(n,x+64,y+25)});o.cau.t.needsUpdate=true}

/* ---------- pilot's hands and controls: stick, throttle, gear handle, trigger and buttons all move with what you do ---------- */
function limb(a,b,r,mat,p){const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),L=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.02,L,9),mat);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UPV,d.normalize());p.add(m);
  const e=new THREE.Mesh(new THREE.SphereGeometry(r,9,7),mat);e.position.copy(B);p.add(e);return m}
// a gloved hand wrapped round a vertical grip of radius gr at the origin; s=-1 is the pilot's right hand (pilot's right is local -x)
function handOn(s,gm,sm,gr,elbow){const h=grp();const R=.0105;
  const palm=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10),gm);palm.scale.set(.42,1,.85);palm.position.set(s*(gr+.016),-.004,-.012);h.add(palm);
  const back=new THREE.Mesh(new THREE.SphereGeometry(.045,12,9),gm);back.scale.set(.5,.9,.7);back.position.set(s*(gr+.03),-.002,-.03);h.add(back);
  const fingers=[];
  for(let i=0;i<4;i++){const y=.036-i*.023,r=R*(i===3?.82:i===0?1:.98),K=new V3(s*(gr+.012),y,gr*.55),f=grp();f.position.copy(K);h.add(f);
    const p1=new V3(s*gr*.25,y-.002,gr+.011).sub(K),p2=new V3(-s*(gr+.006),y-.004,gr*.35).sub(K);
    const k=new THREE.Mesh(new THREE.SphereGeometry(r*1.08,8,6),gm);f.add(k);limb([0,0,0],p1.toArray(),r,gm,f);limb(p1.toArray(),p2.toArray(),r*.93,gm,f);fingers.push(f)}
  const thumb=grp();thumb.position.set(s*(gr+.014),.035,-.02);h.add(thumb);limb([0,0,0],[s*.002,.024,.008],R*1.15,gm,thumb);limb([s*.002,.024,.008],[-s*.008,.038,.022],R*1.05,gm,thumb);
  // gauntlet, cuff and forearm running back to the elbow
  limb([s*(gr+.03),-.04,-.04],[s*(gr+.04),-.08,-.07],.032,gm,h);const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.03,12),sm);
  limb([s*(gr+.04),-.08,-.07],elbow,.042,sm,h);
  const wr=new V3(s*(gr+.04),-.08,-.07),d=new V3(...elbow).sub(wr).normalize();cuff.position.copy(wr).addScaledVector(d,.01);cuff.quaternion.setFromUnitVectors(UPV,d);h.add(cuff);
  return{h,fingers,thumb}}
function buildControls(o){const ck=o.ck,t=o.type,ww1=t==='biplane',jet=t==='jet';
  const gm=M(ww1?0x3a2a1a:jet?0x7a6a4e:0x4a3524,{r:.85,map:A.tex.fabric}),sm=M(ww1?0x4a3222:jet?0x59604a:0x5a3c26,{r:.9,map:A.tex.fabric}),
    rub=M(0x151515,{r:.7}),blk=M(0x1e1f20,{r:.5,m:.4}),red=M(0xa01010,{r:.5}),wood=M(0x5a3a22,{map:A.tex.wood,r:.7});
  const C={};
  // centre stick: pivot near the floor, grip in the bottom of your view
  if(ww1)o.ckIn={hx:.25,yc:-.5};const st=grp();st.position.set(-.06,ww1?-.68:-.62,ww1?.2:.25);ck.add(st);C.stick=st;const gpos=new V3(0,.38,.1);
  limb([0,0,0],gpos.toArray(),.014,ww1?wood:blk,st);const boot=new THREE.Mesh(new THREE.CylinderGeometry(.03,.07,.1,12),M(0x1a1a18,{r:1}));boot.position.set(0,.04,.01);st.add(boot);
  const gr=grp();gr.position.copy(gpos);gr.rotation.x=.18;st.add(gr);C.grip=gr;
  if(ww1){const sp=new THREE.Mesh(new THREE.TorusGeometry(.04,.009,8,20),wood);sp.position.y=.06;gr.add(sp);const g=new THREE.Mesh(new THREE.CylinderGeometry(.02,.022,.1,12),M(0x2a1a10,{r:.8}));gr.add(g);
    C.trig=box(.012,.02,.012,M(0x8a7a5a,{m:.7,r:.3}),gr,0,.03,.024)}
  else{const g=new THREE.Mesh(new THREE.CylinderGeometry(.021,.024,.11,14),rub);gr.add(g);const top=new THREE.Mesh(new THREE.SphereGeometry(.026,12,8),rub);top.scale.set(1,.6,1.15);top.position.set(0,.058,.004);gr.add(top);
    C.trig=box(.012,.026,.014,blk,gr,0,.025,.028);C.pkM=new THREE.MeshStandardMaterial({color:0xb01010,emissive:0xff2010,emissiveIntensity:0,roughness:.45});const pk=new THREE.Mesh(new THREE.CylinderGeometry(.0095,.0095,.009,14),C.pkM);pk.position.set(-.022,.071,.004);gr.add(pk);C.pickle=pk;
    const hat=box(.012,.008,.012,M(0x3a3a3a,{m:.5}),gr,.012,.068,-.008);if(jet){box(.03,.012,.016,blk,gr,0,.03,-.026)}}
  C.R=handOn(-1,gm,sm,.022,[-.2,-.34,-.42]);gr.add(C.R.h);
  // throttle quadrant on the left
  const CI=o.ckIn,tq=grp();tq.position.set(CI?Math.min(.27,CI.hx-.07):.27,CI?CI.yc+.025:-.44,.3);ck.add(tq);box(.06,.05,.2,blk,tq,0,0,.02);for(let i=0;i<5;i++)box(.062,.004,.004,M(0xd0d0c8),tq,0,.026,-.06+i*.035);
  const lv=grp();tq.add(lv);C.thr=lv;const tg=new V3(0,.24,.06);limb([0,0,0],tg.toArray(),.012,ww1?wood:blk,lv);
  const tgr=grp();tgr.position.copy(tg);lv.add(tgr);if(ww1){const k=new THREE.Mesh(new THREE.SphereGeometry(.024,12,9),wood);tgr.add(k)}
  else{const g=new THREE.Mesh(new THREE.BoxGeometry(.044,.1,.06),rub);tgr.add(g);const tb=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.008,8),M(0xb0b0a8,{m:.5}));tb.position.set(-.012,.052,.012);tgr.add(tb)}
  C.L=handOn(1,gm,sm,.022,[.26,-.36,-.4]);ck.add(C.L.h);C.tgr=tgr;
  // landing-gear handle on the left of the panel (fixed wheels on the biplane)
  if(!ww1){const gb=grp();gb.position.set(o.ckIn?Math.min(.37,o.ckIn.hx-.04):.37,-.3,.6);ck.add(gb);box(.05,.1,.02,blk,gb,0,0,.012);const gl=grp();gb.add(gl);C.gear=gl;limb([0,0,0],[0,0,-.075],.006,M(0xc0c0b8,{m:.7,r:.3}),gl);
    const wh=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.012,16),M(0xe8e4d8,{r:.5}));wh.position.set(0,0,-.08);wh.rotation.z=PI/2;gl.add(wh);C.gearK=wh;
    for(const s of[-1,1])box(.012,.005,.006,M(s>0?0x20a020:0xc02020,{em:s>0?0x20a020:0xc02020,ei:.6}),gb,.035,s*.03,.0)}
  C.pilotParts=[st,tq,C.gear&&C.gear.parent].filter(Boolean);
  // back seat: no stick, throttle or gear. Two side-console weapons controllers instead
  if(!ww1){const W={};const mk=(sx)=>{const b=grp();b.position.set(sx,-.44,.4);ck.add(b);box(.11,.06,.22,blk,b,0,-.02,0);const pv=grp();pv.position.set(0,.02,0);b.add(pv);
      const g=new THREE.Mesh(new THREE.CylinderGeometry(.022,.026,.12,14),rub);g.position.y=.07;g.rotation.x=.25;pv.add(g);const top=new THREE.Mesh(new THREE.SphereGeometry(.028,12,8),rub);top.scale.set(1,.6,1.1);top.position.set(0,.13,.016);pv.add(top);return{b,pv}};
    const r=mk(-.2),l=mk(.22);
    // right: trigger = missile release, thumb hat = target select
    W.rTrig=box(.012,.028,.014,M(0xa01010,{r:.5}),r.pv,0,.07,.045);W.hatM=new THREE.MeshStandardMaterial({color:0x3a3a3a,emissive:0x40ff60,emissiveIntensity:0,metalness:.4});W.hat=new THREE.Mesh(new THREE.BoxGeometry(.016,.01,.016),W.hatM);W.hat.position.set(0,.148,.02);r.pv.add(W.hat);
    // left: index pickle = bomb release, thumb button = flares/chaff
    W.bkM=new THREE.MeshStandardMaterial({color:0xb01010,emissive:0xff2010,emissiveIntensity:0,roughness:.45});W.bomb=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.01,14),W.bkM);W.bomb.rotation.x=PI/2;W.bomb.position.set(0,.09,.043);l.pv.add(W.bomb);
    W.flM=new THREE.MeshStandardMaterial({color:0xc8a020,emissive:0xffb020,emissiveIntensity:0});W.fl=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.01,12),W.flM);W.fl.position.set(-.012,.15,.012);l.pv.add(W.fl);
    // labelled placards on the consoles
    W.R=handOn(-1,gm,sm,.024,[-.24,-.3,-.4]);W.R.h.position.set(0,.08,0);r.pv.add(W.R.h);W.L=handOn(1,gm,sm,.024,[.24,-.3,-.4]);W.L.h.position.set(0,.08,0);l.pv.add(W.L.h);
    W.r=r;W.l=l;W.parts=[r.b,l.b];W.parts.forEach(p=>p.visible=false);W.t=[0,0,0,0];C.W=W}
  o.ctl=C;C.vis=false;setCtlVis(o,false);C.gk=0;C.lt=0;C.fire=0;C.th=0;C.tl=0}
function setCtlVis(o,v){const C=o.ctl;if(!C||C.vis===v)return;C.vis=v;C.R.h.visible=v;C.L.h.visible=v;if(C.W)C.W.R.h.visible=C.W.L.h.visible=v}
function ctlAnim(o,dt){const C=o.ctl;if(!C)return;glassTick(o,dt);const ins=P.ride&&P.ride.obj===o&&!o.seq;setCtlVis(o,!!ins);
  // the back seat has its own job: weapons and countermeasures only, nothing that flies the jet
  const wso=role(o)==='wso';if(C.wsoOn!==wso){C.wsoOn=wso;C.pilotParts.forEach(p=>p.visible=!wso);C.R.h.visible=C.L.h.visible=!wso&&C.vis;if(C.W)C.W.parts.forEach(p=>p.visible=wso)}
    if(wso&&C.W){const W=C.W,lv=ins&&!G._intro&&!o.crashed,a=[lv&&o.myMis,lv&&o.myT,lv&&o.myBomb,lv&&o.myFl];for(let i=0;i<4;i++)W.t[i]=lerp(W.t[i],a[i]?1:0,Math.min(1,dt*25));
    W.rTrig.position.z=.045-W.t[0]*.006;W.R.fingers[0].rotation.x=-W.t[0]*.5;W.hat.position.y=.148-W.t[1]*.004;W.hatM.emissiveIntensity=W.t[1]*2;W.R.thumb.position.y=.035-W.t[1]*.009;W.R.thumb.rotation.x=W.t[1]*.3;
    W.bomb.position.z=.043-W.t[2]*.005;W.bkM.emissiveIntensity=W.t[2]*2.5;W.L.fingers[0].rotation.x=-W.t[2]*.5;W.flM.emissiveIntensity=W.t[3]*2.5;W.L.thumb.position.y=.035-W.t[3]*.009;W.L.thumb.rotation.x=W.t[3]*.3;
    // a little shake as stores leave the rails
    const sh=(W.t[0]+W.t[2])*(Math.random()-.5)*.006;W.r.pv.rotation.set(.1+sh,0,0);W.l.pv.rotation.set(.1-sh,0,0);return}
  const k=G.keys,Mo=G.mouse,live=ins&&!G._intro&&!o.crashed;
  // stick follows the actual pitch and roll demands
  const cp=live?(o.cp||0):0,cr=live?(o.cr||0):0;C.sp=lerp(C.sp||0,cp,Math.min(1,dt*14));C.sr=lerp(C.sr||0,cr,Math.min(1,dt*14));
  C.fire=live&&o.myGun&&o.ammo>0?1:0;const buzz=C.fire?(Math.random()-.5)*.012:0;
  C.stick.rotation.set(-C.sp*.2+buzz,0,C.sr*.2+buzz*.6);
  // trigger finger squeezes, thumb hits the bomb/missile button
  const pick=live&&!!o.myPick;C.th=lerp(C.th,pick?1:0,Math.min(1,dt*25));C.R.thumb.position.y=.035-C.th*.009;C.R.thumb.rotation.x=C.th*.25;if(C.pickle){C.pickle.position.y=.071-C.th*.004;C.pkM.emissiveIntensity=C.th*2.5}
  // throttle lever slides with the throttle; left thumb works the flare/countermeasure switch
  C.thr.rotation.x=lerp(-.38,.32,o.thr||0);const fl=live&&!!o.myFl;C.tl=lerp(C.tl,fl?1:0,Math.min(1,dt*25));C.L.thumb.position.y=.035-C.tl*.009;C.L.thumb.rotation.x=C.tl*.3;
  // gear: handle moves, and the left hand leaves the throttle to throw it
  if(C.reachTo){C.rTgt=C.reachTo;C.reachTo=null;C.gk=1.1}if(C.gear){const tgt=o.gearT?0:-.9;C.gear.rotation.x=lerp(C.gear.rotation.x,tgt,Math.min(1,dt*(C.gk>0?6:12)));if(o.gearT!==C.lastG){if(C.lastG!==undefined&&ins){C.gk=1.1;C.rTgt=C.gearK}C.lastG=o.gearT}}
  C.gk=Math.max(0,C.gk-dt);const reach=C.gk>0?Math.sin(clamp((1.1-C.gk)/1.1,0,1)*PI):0;
  C.tgr.updateMatrixWorld(true);const tp=o.ck.worldToLocal(C.tgr.getWorldPosition(new V3()));let hp=tp;
  if(reach>0&&(C.rTgt||C.gearK)){const gp=o.ck.worldToLocal((C.rTgt||C.gearK).getWorldPosition(new V3()));hp=tp.clone().lerp(gp,reach);hp.y+=Math.sin(reach*PI)*.04}
  C.L.h.position.copy(hp);C.L.h.rotation.set(C.thr.rotation.x*.6+reach*.6,reach*-.5,reach*.3)}
/* ---------- boarding ladder, and the climb in and out ---------- */
function buildLadder(o,side=1){if(o.lad){o.lad.g.parent&&o.lad.g.parent.remove(o.lad.g);o.lad=null}const t=o.type,E=o.C.eye,gh=GEARH[t],sx=side*((o.cano?o.cano[3]:.5)+.08),ty=E[1]-.42,ez=E[2];
  const T=new V3(sx,ty,ez),B=new V3(sx+side*.95,-gh+.02,ez);const L=T.distanceTo(B);
  const mat=t==='jet'?M(0xd8b020,{m:.4,r:.5}):M(0x6a4a2a,{map:A.tex.wood,r:.8}),dk=M(0x1a1a1a,{r:.8});
  const g=grp(),inner=grp();g.add(inner);for(const z of[-.22,.22]){box(.045,L,.04,mat,inner,0,L/2,z);box(.06,.06,.06,dk,inner,0,.03,z)}
  for(let y=.28;y<L-.15;y+=.28)box(.03,.025,.44,mat,inner,0,y,0);
  for(const z of[-.22,.22]){box(.12,.022,.022,dk,inner,-.05,L+.005,z);box(.022,.07,.022,dk,inner,-.11,L-.03,z)}
  o.g.add(g);o.lad={g,inner,T,B,L,k:1,state:'down',off:0,side};ladPose(o)}
function ladPose(o){const l=o.lad;if(!l)return;const top=l.T,bot=top.clone().lerp(l.B,l.k);const d=bot.clone().sub(top);const len=Math.max(.05,d.length());
  l.g.position.copy(bot);l.g.quaternion.setFromUnitVectors(UPV,d.multiplyScalar(-1).normalize());l.inner.scale.y=len/l.L;l.g.visible=l.k>.02&&l.off<1}
function ladAnim(o,dt){const l=o.lad;if(!l||o._lf===G.time)return;o._lf=G.time;
  if(l.state==='carry'){ // a deck hand lifts it off and walks it away
    l.t+=dt;const a=clamp(l.t/.6,0,1),b=clamp((l.t-.6)/1.8,0,1);l.g.position.copy(l.B).add(new V3(.3*a+4.5*b*b,.12*a,0));
    const up=new V3(-.95+(.95)*Math.min(1,b*2),l.T.y-l.B.y,0).normalize();l.g.quaternion.setFromUnitVectors(UPV,up);l.inner.scale.y=1;if(b>=1){l.state='gone';l.g.visible=false;onLadderClear(o)}else l.g.visible=true}
  else if(l.state==='retract'||l.state==='extend'){const tg=l.state==='extend'?1:0;l.k+=Math.sign(tg-l.k)*Math.min(Math.abs(tg-l.k),dt/.9);if(Math.abs(l.k-tg)<.001){l.k=tg;l.state=tg?'down':'stowed';if(!tg)onLadderClear(o)}
    if(((l.ts=(l.ts||0)+dt)>.18)){l.ts=0;AU.tick&&AU.tick()}ladPose(o)}}
function ladDeploy(o){const l=o.lad;if(!l)return;AU.metal&&AU.metal(o.x,o.y,o.z);if(l.state==='gone'){l.k=0;l.off=0;l.state='extend';ladPose(o)}else if(l.state!=='down')l.state='extend'}
function onLadderClear(o){o.cleared=true;crewBrief(o);if(o.eng!=null&&o.eng<1){o.engMsgK=null;return}if(CV&&P.ride&&P.ride.obj===o){capSet('Ladder away','The director waves you forward: you are cleared to go. W for throttle.');AU.officerWhistle&&AU.officerWhistle()}
  else if(P.ride&&P.ride.obj===o&&G.banner)G.banner('Ladder stowed','Clear to taxi. W for throttle.')}
// camera path in the plane's frame: ground by the ladder, top of the ladder, over the sill, into the seat
function seqPts(o){const l=o.lad,E=new V3(...o.C.eye),sd=l.side||1;return{G0:new V3(l.B.x+sd*.55,l.B.y+1.62,l.B.z),G1:new V3(l.T.x+sd*.5,l.T.y+.62,l.T.z),G2:new V3(E.x+.05,E.y+.5,E.z-.05),E}}
// if you reach the jet before your crewman, you take whichever seat you are nearer to and he takes the other
function swapSeats(o){const m=o.m;if(!m.seats||m.seats.length<2||!o.bot||!m.dE)return;const ns=1-o.seat,mine=m.seats[ns],his=m.seats[o.seat],f=o.fig;
  const old=new V3(...o.C.eye),sp=mine.position,dE=m.dE;o.C.eye=[sp.x+dE[0],sp.y+dE[1],sp.z+dE[2]];const dv=new V3(...o.C.eye).sub(old);if(o.ck)o.ck.position.add(dv);
  his.visible=true;his.name='';his.traverse(c=>{if(c.isMesh)c.visible=false});mine.visible=false;mine.name='pilotMe';
  if(f){o.g.updateMatrixWorld(true);const wp=f.root.getWorldPosition(new V3());f.root.parent&&f.root.parent.remove(f.root);his.add(f.root);his.userData.fig=f;his.updateMatrixWorld(true);f.root.position.copy(his.worldToLocal(wp))}
  if(f&&f.hose){f.hose.parent&&f.hose.parent.remove(f.hose);his.add(f.hose)}
  o.bot=his;o.seat=ns;if(o.extCk){o.extCk.own=mine.userData.extSeat||o.extCk.own;if(his.userData.extSeat)his.userData.extSeat.visible=true}if(o.ctl)o.ctl.wsoOn=undefined}
function pickSeat(o){const f=o.fig,m=o.m;if(!f||!o.bot||!m.seats||m.seats.length<2||f.st!=='board'||f.t>=(f.wa||1.7))return;o.g.updateMatrixWorld(true);
  const d=i=>m.seats[i].getWorldPosition(new V3()).distanceTo(new V3(P.x,P.y+1.5,P.z));const want=d(0)<=d(1)?0:1;if(want!==o.seat){swapSeats(o);if(o.lad){const sd=o.lad.side;buildLadder(o,sd)}}}
function startBoard(o){pickSeat(o);o.g.updateMatrixWorld(true);const lp=o.g.worldToLocal(new V3(P.x,P.y+1,P.z)),sd=lp.x<0?-1:1;if(!o.lad||o.lad.side!==sd||o.lad.state!=='down')buildLadder(o,sd);
  const st=G.cam.position.clone(),q0=G.cam.quaternion.clone(),p=seqPts(o);o.g.updateMatrixWorld(true);const g0=o.g.localToWorld(p.G0.clone());const walk=clamp(st.distanceTo(g0)/3.2,.5,3.5);
  o.seq={kind:'in',t:0,st,q0,walk,dur:walk+1.6+.7+.5,steps:0};o.cleared=false;o.inT=0;P.ride={type:'jet',obj:o,hud:o.hud};P.off=true;o.aY=o.yaw;o.aP=0;o.mx=o.my=0;if(UI)UI.r.style.display='none';
  if(CV)capSet('Climbing in','Up the ladder and into the seat.')}
function startExit(o){if(!o.lad){buildLadder(o);o.lad.k=0;o.lad.state='stowed';ladPose(o)}ladDeploy(o);o.seq={kind:'out',t:0,wait:0,dur:.6+.7+1.5,steps:0};o.thr=0;if(UI)UI.r.style.display='none'}
const _lkq=new THREE.Object3D();
function lookQ(pos,tgt){_lkq.position.copy(pos);_lkq.up.set(0,1,0);_lkq.lookAt(tgt);return _lkq.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UPV,PI))}
function seqCam(o,dt){const s=o.seq;o.g.updateMatrixWorld(true);const W=v=>o.g.localToWorld(v.clone()),p=seqPts(o),fq=o.q.clone().multiply(QFLIP),cam=G.cam;
  const ease=x=>x*x*(3-2*x),ladTop=W(p.G1),side=W(new V3(p.E.x,p.G1.y-.2,p.E.z));let pos,q;
  if(s.kind==='in'){s.t+=dt;const t=s.t,a=s.walk,b=a+1.6,c=b+.7,d=c+.5;
    if(t<a){const k=ease(t/a);pos=s.st.clone().lerp(W(p.G0),k);pos.y+=Math.abs(Math.sin(t*9))*.035;q=s.q0.clone().slerp(lookQ(pos,ladTop),Math.min(1,t/a*2));stepSnd(s,t*9/PI)}
    else if(t<b){const k=(t-a)/1.6;pos=W(p.G0).lerp(W(p.G1),ease(k));const rung=k*8;pos.y+=Math.sin(rung*PI*2)*.03;q=lookQ(pos,side);stepSnd(s,rung,'metal')}
    else if(t<c){const k=ease((t-b)/.7);pos=W(p.G1).lerp(W(p.G2),k);pos.y+=Math.sin(k*PI)*.18;q=lookQ(W(p.G1),side).slerp(fq,k)}
    else if(t<d){const k=ease((t-c)/.5);pos=W(p.G2).lerp(W(p.E),k);q=fq.clone();if(!s.sat){s.sat=1;AU.mech('in')}}
    else{o.seq=null;o.inT=0;if(o.lad)o.lad.state=CV?'carry':'retract',o.lad.t=0;donStart(o);return false}}
  else{ // wait for the canopy to swing open, stand up, over the sill and down the ladder
    if(o.canK<.92&&o.hinge){s.wait+=dt;if(s.wait<3){pos=W(p.E);q=fq;cam.position.copy(pos);cam.quaternion.copy(q);return true}}
    s.t+=dt;const t=s.t;
    if(t<.6){const k=ease(t/.6);pos=W(p.E).lerp(W(p.G2),k);q=fq.clone().slerp(lookQ(W(p.G2),side),k*.5)}
    else if(t<1.3){const k=ease((t-.6)/.7);pos=W(p.G2).lerp(W(p.G1),k);pos.y+=Math.sin(k*PI)*.18;q=fq.clone().slerp(lookQ(W(p.G1),side),.5+k*.5)}
    else if(t<2.8){const k=(t-1.3)/1.5;pos=W(p.G1).lerp(W(p.G0),ease(k));pos.y+=Math.sin(k*8*PI*2)*.03;q=lookQ(pos,side);stepSnd(s,k*8,'metal')}
    else{o.seq=null;finishExit(o,W(p.G0));return false}}
  cam.position.copy(pos);cam.quaternion.copy(q);G.cam.updateMatrixWorld(true);AU.listener(pos.x,pos.y,pos.z,o.yaw+PI);return true}
function stepSnd(s,n,k){const i=Math.floor(n);if(i!==s.steps){s.steps=i;if(k==='metal'&&AU.rung)AU.rung();else AU.step&&AU.step(CV&&!CV.field?'rock':G.war&&G.war.t,false)}}
function finishExit(o,gp){if(o.eng>=1){o.eng=0;o.engT=0;AU.mech&&AU.mech('lever');}if(!CV&&o.bot&&o.lad){const sd=-(o.lad.side||1);botOut(o,new V3(sd*2.6,-(GEARH[o.type]||1.8)+.1,o.C.eye[2]-1))}P.ride=null;P.off=false;P.state='ready';if(UI)UI.r.style.display='none';o.thr=0;
  const gy=Math.max(G.H(gp.x,gp.z),o.y-(GEARH[o.type]||1.8));P.x=gp.x;P.z=gp.z;P.yaw=Math.atan2(gp.x-o.x,gp.z-o.z);P.y=gy;P.ground=gy;P.vx=P.vz=P.vy=0;P.pitch=0;P.lx=null;G.equip(0);
  for(const v of G.jets)if(v.wave)v.wave=false;G.banner&&G.banner('Out of the plane','Climb the ladder again with E to get back in.')}
function crewBrief(o){const r=role(o);if(r==='pilot')say('Back seat','You fly, I run the weapons. I\'ll fire missiles, bombs and flares. Guns are yours.',0);else if(r==='wso')say('Pilot','I\'ve got the stick and the guns. You run the missiles, bombs and flares. Look around with the mouse.',0)}
function boardPlane(){const o=PL;crewBrief(o);o.inT=0;o.seq=null;o.cleared=true;if(o.lad&&o.lad.state!=='gone'){o.lad.state='gone';o.lad.g.visible=false}P.ride={type:'jet',obj:o,hud:o.hud};P.off=true;o.aY=o.yaw;o.aP=0;o.mx=o.my=0;AU.mech('in')}
const nearPlane=()=>PL&&PL.kind==='jet'&&PL.landed&&!PL.crashed&&!P.ride&&P.alive&&Math.hypot(P.x-PL.x,P.z-PL.z)<12;
const _ia=G.interact;G.interact=function(){if(PL&&PL.seq)return true;if(CV&&!P.ride){const c=nearChoice();if(c&&!nearPlane()){swapTo(c);return true}}if(P.ride&&P.ride.type==='jet'&&P.ride.obj===PL){if(PL.landed){if(PL.seq)return true;if(PL.spd<3)startExit(PL);else if(PL.spd<40){PL.autoOut=1;G.banner&&G.banner('Stopping','Brakes on: you climb out as soon as she stops.')}else G.banner&&G.banner('Still rolling fast','Slow down first (S), or press E again under 75 knots.')}else eject();return true}
  if(nearPlane()){if(!PL.seq)startBoard(PL);return true}return _ia()};
const _hp3=G.hurtPlayer;G.hurtPlayer=function(d,dir,src,kind){if(flying()&&P.hp-d*.6<=1){if(!PL.dying){PL.dying=true;P.hp=Math.max(1,Math.min(P.hp,8));G.shake&&G.shake(1);AU.cannon(PL.x,PL.y,PL.z,1);G.explosion(PL.x,PL.y,PL.z,.8);
    G.banner&&G.banner("You're going down!",'Your plane is on fire. Press E to eject!')}return}return _hp3(d,dir,src,kind)};


/* ================= the cockpit seen from outside, and a real crewman who climbs in and out ================= */
// jet flight helmet: grey shell, smoked visor, visor knobs, rubber oxygen mask on bayonet fittings, ribbed hose
let HOSE_T=null;function hoseTex(){if(HOSE_T)return HOSE_T;const c=document.createElement('canvas');c.width=64;c.height=8;const x=c.getContext('2d');for(let i=0;i<64;i++){const v=Math.round(30+22*(.5+.5*Math.cos(i/64*PI*2*4)));x.fillStyle=`rgb(${v},${v},${v+2})`;x.fillRect(i,0,1,8)}
  HOSE_T=new THREE.CanvasTexture(c);HOSE_T.wrapS=HOSE_T.wrapT=THREE.RepeatWrapping;HOSE_T.repeat.set(26,1);return HOSE_T}
function flightHelmet(col){const g=grp(),sh=M(col,{r:.36,m:.04,side:DS}),bk=M(0x141516,{r:.55}),rub=M(0x1a1b1d,{r:.82}),gry=M(0x7c807e,{r:.6}),
    od=M(0x5f6a50,{r:.92,map:A.tex.fabric}),metal=M(0x2a2c2e,{m:.75,r:.32}),refl=M(0xb8bcb4,{m:.5,r:.25,emissive:0x202020});
  const C0=new V3(0,.112,-.014),SZ=1.12;
  // shell: lathed profile of a jet helmet: low crown, flared nape, ears and face cut out
  const prof=(r0,top,bot,n)=>{const p=[];for(let i=0;i<=n;i++){const a=lerp(top,bot,i/n);p.push(new THREE.Vector2(Math.max(.0005,Math.sin(a)*r0*(1+.05*Math.pow(i/n,3))),Math.cos(a)*r0))}return p.reverse()};
  const R=.172;const crown=new THREE.Mesh(new THREE.LatheGeometry(prof(R,0,1.02,14),44),sh);crown.position.copy(C0);crown.scale.set(1,1.02,SZ);g.add(crown);
  // the skirt round the back and over the ears, open at the face (lathe phi 0 = +z = front)
  const sk=new THREE.Mesh(new THREE.LatheGeometry(prof(R,1.02,1.86,10),44,.95,PI*2-1.9),sh);sk.position.copy(C0);sk.scale.set(1,1.02,SZ);g.add(sk);
  // rubber edge roll along the bottom of the skirt and up the face opening
  const edge=[];for(let i=0;i<=40;i++){const ph=.95+(PI*2-1.9)*i/40,a=1.86;edge.push(new V3(Math.sin(ph)*Math.sin(a)*R*1.05,Math.cos(a)*R,Math.cos(ph)*Math.sin(a)*R*1.05*SZ).add(C0))}
  const fo=[];for(let i=0;i<=16;i++){const a=lerp(1.86,1.02,i/16);fo.push(new V3(Math.sin(.95)*Math.sin(a)*R*1.04,Math.cos(a)*R*1.02,Math.cos(.95)*Math.sin(a)*R*1.04*SZ).add(C0))}
  const fo2=fo.map(v=>new V3(-v.x,v.y,v.z));const ring=[...fo2.slice().reverse(),...edge.slice().reverse(),...fo];
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...fo2.slice().reverse()]),12,.008,6,false),rub));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),48,.009,6,false),rub));g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fo),12,.008,6,false),rub));
  // the brow: visor housing band over the face opening, with the cover's centre track and lock knob
  const vhs=new THREE.Mesh(new THREE.LatheGeometry(prof(R*1.075,.78,1.12,6),30,-1.08,2.16),sh);vhs.position.copy(C0);vhs.scale.set(1,1.02,SZ);g.add(vhs);
  const trk=box(.024,.008,.1,M(new THREE.Color(col).multiplyScalar(.8).getHex(),{r:.45}),g,0,.268,.07);trk.rotation.x=.45;const knob=cyl(.011,.013,.016,bk,g,0,.232,.135,10);knob.rotation.x=.95;
  // tinted visor, down, wrapping round the face
  const vm=new THREE.MeshStandardMaterial({color:0x0a0c10,roughness:.04,metalness:.9,envMapIntensity:1.6,transparent:true,opacity:.94,side:THREE.DoubleSide});
  const vz=new THREE.Mesh(new THREE.LatheGeometry(prof(R*1.09,1.1,1.62,8),30,-1.0,2.0),vm);vz.position.copy(C0);vz.scale.set(1,1.02,SZ);g.add(vz);
  // ear cups bulging through the cut-outs, reflective tape at the back, nape strap
  for(const sd of[-1,1]){const ec=new THREE.Mesh(new THREE.CylinderGeometry(.04,.044,.03,18),rub);ec.rotation.z=PI/2;ec.position.set(sd*.164,.04,-.005);g.add(ec);
    const pv=cyl(.016,.016,.016,metal,g,sd*.185,.19,.06,12);pv.rotation.z=PI/2;
    // bayonet receivers on the shell for the mask straps
    const rc=box(.016,.032,.034,bk,g,sd*.17,-.005,.09);rc.rotation.y=sd*.35}
  const nape=box(.16,.02,.012,od,g,0,-.06,-.15);nape.rotation.x=.3;
  // the mask: hard olive shell over a black rubber face seal, exhale valve and inlet at the chin, a strap and bayonet each side
  const mk=grp();mk.position.set(0,-.012,.158);g.add(mk);const shellM=M(0x4a5040,{r:.5,m:.08,side:DS}),seal=M(0x101112,{r:.85});
  const mp=[];for(let i=0;i<=12;i++){const t=i/12;mp.push(new THREE.Vector2(.016+.036*Math.pow(Math.sin(t*PI/2),.7),.06-t*.07))}
  const cup=new THREE.Mesh(new THREE.LatheGeometry(mp,22),shellM);cup.rotation.x=PI/2+.18;cup.scale.set(1,1.35,1);cup.position.z=-.014;mk.add(cup);const cap=new THREE.Mesh(new THREE.CircleGeometry(.016,14),shellM);cap.position.set(0,-.011,.047);cap.rotation.x=.18;mk.add(cap);
  const sl=new THREE.Mesh(new THREE.TorusGeometry(.05,.009,8,22),seal);sl.rotation.x=.18;sl.scale.set(1,1.35,1);sl.position.z=-.018;mk.add(sl);
  const vl=cyl(.017,.019,.016,bk,mk,0,-.01,.05,14);vl.rotation.x=PI/2+.18;const inl=cyl(.013,.015,.03,metal,mk,0,-.06,.02,12);inl.rotation.x=.25;
  for(const sd of[-1,1]){const st=box(.01,.012,.06,od,mk,sd*.06,.005,-.035);st.rotation.y=sd*.75;const bay=box(.012,.026,.018,metal,mk,sd*.085,.004,-.058);bay.rotation.y=sd*.4}
  // chin strap and its buckle, done up once the helmet is on
  const chin=grp();g.add(chin);const cs=box(.21,.016,.022,od,chin,0,-.078,.085);cs.rotation.x=.35;box(.03,.02,.008,metal,chin,.06,-.08,.098);chin.visible=false;
  g.userData.mask=mk;g.userData.chin=chin;g.userData.mOn={p:mk.position.clone(),r:mk.rotation.clone()};g.userData.mOff={p:new V3(.15,-.05,.11),r:new THREE.Euler(.5,.95,.25)};
  g.userData.maskEnd=new V3(0,-.082,.18);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function maskSet(h,k){const u=h.userData,a=u.mOff,b=u.mOn,m=u.mask;m.position.lerpVectors(a.p,b.p,k);m.rotation.set(lerp(a.r.x,b.r.x,k),lerp(a.r.y,b.r.y,k),lerp(a.r.z,b.r.z,k))}
G.flightHelmet=flightHelmet;
function hoseMesh(pts){const c=new THREE.CatmullRomCurve3(pts);return new THREE.TubeGeometry(c,22,.014,7,false)}

// a real soldier model wearing your side's flight kit, posed by hand
function crewFig(){const u=G.spawn(0,'rifle',0,0,{style:'hold',dressDiv:G.div||null});const i=G.units.indexOf(u);if(i>=0)G.units.splice(i,1);
  if(u.root.parent)u.root.parent.remove(u.root);const sc0=u.root.scale.clone();u.root.scale.setScalar(1);const J=u.J;if(J.wpn)J.wpn.scale.setScalar(1e-4);const rest={};for(const k in J)if(J[k]&&J[k].isBone)rest[k]=J[k].quaternion.clone();
  const f={u,J,rest,root:u.root,cur:{},sc0};return f}
const _e=new THREE.Euler(),_q2=new THREE.Quaternion();
function poseSet(f,D){for(const k in f.rest){const d=D[k]||[0,0,0];f.J[k].quaternion.copy(f.rest[k]).multiply(_q2.setFromEuler(_e.set(d[0],d[1],d[2])))}}
function poseMix(a,b,t){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]||[0,0,0],y=b[k]||[0,0,0];o[k]=[lerp(x[0],y[0],t),lerp(x[1],y[1],t),lerp(x[2],y[2],t)]}return o}
const PS={sit:{lth:[-1.45,0,.08],rth:[-1.45,0,-.08],lkn:[1.35,0,0],rkn:[1.35,0,0],spine:[.04,0,0],rsh:[-.62,0,.06],rel:[-.85,0,0],lsh:[-.55,0,-.12],lel:[-.9,0,0]},
  stand:{lsh:[.05,0,-.06],rsh:[.05,0,.06],lel:[-.15,0,0],rel:[-.15,0,0]},
  don:{lth:[-1.45,0,.08],rth:[-1.45,0,-.08],lkn:[1.35,0,0],rkn:[1.35,0,0],spine:[.02,0,0],lsh:[-2.75,0,-.35],rsh:[-2.75,0,.35],lel:[-1.35,0,0],rel:[-1.35,0,0],neck:[.1,0,0]},
  sill:{lth:[-1.5,0,.3],rth:[-.35,0,0],lkn:[1.5,0,0],rkn:[.3,0,0],spine:[.35,0,0],lsh:[-1.1,0,-.1],rsh:[-1.1,0,.1],lel:[-.4,0,0],rel:[-.4,0,0]},
  chin:{lth:[-1.45,0,.08],rth:[-1.45,0,-.08],lkn:[1.35,0,0],rkn:[1.35,0,0],spine:[.02,0,0],lsh:[-1.55,0,-.32],rsh:[-1.55,0,.32],lel:[-1.95,0,0],rel:[-1.95,0,0],neck:[-.25,0,0]},
  mask:{lth:[-1.45,0,.08],rth:[-1.45,0,-.08],lkn:[1.35,0,0],rkn:[1.35,0,0],spine:[.02,0,0],lsh:[-.55,0,-.12],lel:[-.9,0,0],rsh:[-1.7,.2,.28],rel:[-1.85,0,0],neck:[-.1,0,0]},
  hang:{lth:[-.32,0,.1],rth:[-.18,0,-.1],lkn:[.42,0,0],rkn:[.3,0,0],lft:[.35,0,0],rft:[.3,0,0],spine:[-.06,0,0],neck:[.18,0,0],lsh:[-2.75,0,-.2],rsh:[-2.75,0,.2],lel:[-.35,0,0],rel:[-.35,0,0]},
  arch:{lth:[.25,0,.32],rth:[.25,0,-.32],lkn:[.9,0,0],rkn:[.9,0,0],spine:[-.35,0,0],neck:[-.5,0,0],lsh:[-.2,0,-1.45],rsh:[-.2,0,1.45],lel:[-.6,0,0],rel:[-.6,0,0]},
  ejsit:{lth:[-1.45,0,.08],rth:[-1.45,0,-.08],lkn:[1.2,0,0],rkn:[1.2,0,0],spine:[.02,0,0],neck:[.15,0,0],lsh:[-.25,0,-.05],rsh:[-.25,0,.05],lel:[-1.2,0,0],rel:[-1.2,0,0]},
  rise:{lth:[-.9,0,.08],rth:[-.9,0,-.08],lkn:[.9,0,0],rkn:[.9,0,0],spine:[.3,0,0],lsh:[-.6,0,-.2],rsh:[-.6,0,.2],lel:[-.5,0,0],rel:[-.5,0,0]}};
const walkP=ph=>{const s=Math.sin(ph);return{lth:[s*.5,0,0],rth:[-s*.5,0,0],lkn:[Math.max(0,-s)*.7+.08,0,0],rkn:[Math.max(0,s)*.7+.08,0,0],lsh:[-s*.4,0,-.06],rsh:[s*.4,0,.06],lel:[-.3,0,0],rel:[-.3,0,0],spine:[.05,0,0]}};
const climbP=ph=>{const s=Math.sin(ph);return{lsh:[-2.45+s*.35,0,-.15],rsh:[-2.45-s*.35,0,.15],lel:[-.55,0,0],rel:[-.55,0,0],lth:[-.85+s*.5,0,.05],rth:[-.85-s*.5,0,-.05],lkn:[1.05-s*.35,0,0],rkn:[1.05+s*.35,0,0],spine:[.12,0,0]}};

// flight kit hung on the soldier's bones: harness, survival vest, life preserver, G-suit, gloves, kneeboard
function pilotKit(f,jet){if(f.kit)return;const J=f.J,web=M(0x2a2a24,{map:A.tex.fabric,r:.95}),vest=M(jet?0x4e5440:0x5a4e3a,{map:A.tex.fabric,r:.92}),lpu=M(jet?0x6c6a48:0xc89a2a,{map:A.tex.fabric,r:.9}),
    gs=M(0x5a6248,{map:A.tex.fabric,r:.93}),met=M(0x9a9c98,{m:.8,r:.3}),glv=M(0x2a221c,{r:.7}),kb=M(0x3a3c36,{r:.6}),pap=M(0x9c988a,{r:.9});const K=[];
  const b=(w,h,d,m,p,x,y,z,rx,rz)=>{const o=box(w,h,d,m,p,x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;K.push(o);return o};
  const S=J.spine;
  // harness: straps over the shoulders, down the chest to the leg loops, chest strap and buckle
  for(const sx of[-1,1]){b(.045,.44,.022,web,S,sx*.085,.25,.118,0,sx*-.12);b(.045,.2,.022,web,S,sx*.1,.45,.02,-1.2,0);b(.045,.36,.02,web,S,sx*.1,.27,-.11);
    b(.06,.05,.03,met,S,sx*.11,.47,.085);}
  b(.26,.04,.022,web,S,0,.33,.125);b(.05,.05,.03,met,S,0,.33,.135);
  // survival vest with pockets, and the life preserver lobes round the waist
  b(.3,.24,.035,vest,S,0,.22,.105);for(const sx of[-1,1]){b(.09,.08,.03,vest,S,sx*.08,.17,.13);b(.06,.1,.03,vest,S,sx*.12,.3,.125)}
  for(const sx of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.18,10),lpu);l.position.set(sx*.15,.12,.03);l.scale.set(.75,1,.9);S.add(l);K.push(l)}
  {const pk=b(.24,.3,.1,vest,S,0,.24,-.15);}
  const H=J.hips;b(.08,.06,.03,met,H,0,.02,.14);
  for(const s of['l','r']){const th=J[s+'th'],sx=s==='l'?1:-1;
    // leg loops of the harness
    const lp=new THREE.Mesh(new THREE.TorusGeometry(.085,.014,6,16),web);lp.position.set(0,-.08,0);lp.rotation.x=PI/2;lp.scale.set(1,.85,1);th.add(lp);K.push(lp);
    if(jet){const g=new THREE.Mesh(new THREE.CylinderGeometry(.088,.07,.36,12),gs);g.position.set(0,-.24,0);th.add(g);K.push(g);b(.07,.12,.04,gs,th,sx*.06,-.2,.065);
      const c=new THREE.Mesh(new THREE.CylinderGeometry(.066,.058,.26,12),gs);c.position.set(0,-.2,0);J[s+'kn'].add(c);K.push(c);b(.05,.04,.03,met,th,0,-.08,.09)}
    else b(.08,.12,.04,vest,th,sx*.07,-.2,.06);
    // gloves
    const hd=J[s+'hd'];if(hd){const gl=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),glv);gl.scale.set(.9,1.25,.65);gl.position.set(0,-.06,0);hd.add(gl);K.push(gl);
      const cf=new THREE.Mesh(new THREE.CylinderGeometry(.045,.04,.06,10),glv);cf.position.set(0,.01,0);hd.add(cf);K.push(cf)}}
  // kneeboard strapped to the right thigh
  {const k=b(.13,.18,.012,kb,J.rth,0,-.24,.085,-.05);b(.11,.13,.004,pap,J.rth,0,-.24,.093,-.05)}
  for(const o of K){o.castShadow=true;o.userData.keep=1}f.kit=K}
// the flight suit and kit of whoever is in the seat; mine has no head so the camera sees out
function pilotFig(jet,mine){const f=crewFig();pilotKit(f,jet);f.sc=1;
  if(mine){f.J.head.scale.setScalar(1e-4);f.J.neck.scale.setScalar(.6)}
  else if(jet){f.helm=flightHelmet((G.war&&G.war.s<1985)?0xdcdcd4:0x8c9094);seatHelmet(f)}
  f.root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});return f}
// hang a figure from a harness point: feet below, shoulders at the risers
function figHang(f,k){poseSet(f,k)}
// the crewman of the player's plane: sits in his seat group so ejection carries him
function seatedRoot(f){// root offset that puts the seated head where the old figure's head was
  if(f.sitOff)return f.sitOff;poseSet(f,PS.sit);const osc=f.root.scale.x;f.root.scale.setScalar(1);f.root.position.set(0,0,0);f.root.rotation.set(0,0,0);f.root.updateMatrixWorld(true);
  const h=f.root.worldToLocal(f.J.head.getWorldPosition(new V3()));f.root.scale.setScalar(osc);f.sitOff=new V3(0,.06,0).sub(h.divideScalar(f.sc||1));return f.sitOff}
function attachCrew(o){if(!o.bot||o.fig||o.type==='biplane')return;const f=crewFig();pilotKit(f,o.type==='jet');o.fig=f;const sg=o.bot;sg.traverse(c=>{if(c.isMesh)c.visible=false});f.sc=sg.scale.x||1;sg.add(f.root);sg.userData.fig=f;
  const jet=o.type==='jet';f.helm=jet?flightHelmet((G.war&&G.war.s<1985)?0xdcdcd4:0x8c9094):null;if(f.helm){f.helm.visible=false;f.J.lhd.add(f.helm);f.helm.position.set(0,-.12,.06);f.helm.rotation.set(.3,0,0)}
  f.root.position.copy(seatedRoot(f));f.root.scale.setScalar(1/f.sc);poseSet(f,PS.sit);seatHelmet(f);f.st='seat'}
function seatHelmet(f,bare){if(!f.helm)return;f.J.head.add(f.helm);f.helm.position.set(0,0,0);f.helm.rotation.set(0,0,0);f.helm.visible=true;f.helmOn=1;f.maskOn=bare?0:1;maskSet(f.helm,f.maskOn);f.helm.userData.chin.visible=!bare}
function handHelmet(f){if(!f.helm)return;f.maskOn=0;maskSet(f.helm,0);f.helm.userData.chin.visible=false;f.J.lhd.add(f.helm);f.helm.position.set(0,-.13,.05);f.helm.rotation.set(.4,0,PI/2);f.helm.visible=true;f.helmOn=0;if(f.hose)f.hose.visible=false}
// plane-local points of the route between the deck and the seat
function crewRoute(o){const l=o.lad,sd=l?l.side:1,gh=GEARH[o.type]||1.9,sg=o.bot.position,top=l?l.T:new V3(sd*.55,o.C.eye[1]-.42,o.C.eye[2]),base=l?l.B:new V3(top.x+sd*.95,-gh,top.z);
  return{sd,D:new V3(base.x+sd*2.4,-gh,base.z+2.2),B:new V3(base.x+sd*.42,-gh,base.z),T:new V3(top.x+sd*.36,top.y-.62,top.z),W:new V3(top.x+sd*.3,top.y-.38,sg.z),S:new V3(sd*.12,top.y+.02,sg.z),Z:new V3(sg.x,top.y+.02,sg.z)}}
const toSeat=(o,v)=>{o.g.updateMatrixWorld(true);return o.bot.worldToLocal(o.g.localToWorld(v.clone()))};
function crewPlace(o,f,feet,yaw){f.root.position.copy(toSeat(o,feet));f.root.rotation.set(0,yaw,0)}
function crewStart(o,kind){const f=o.fig;if(!f)return;f.st=kind;f.t=0;f.steps=0;if(kind==='board'){handHelmet(f);o.bot.rotation.set(0,0,0);
    // he comes from somewhere different each time: the island, the catwalk, from behind the jet
    const R0=crewRoute(o),gh=GEARH[o.type]||1.9,a=rand(-1.2,1.2)+(R0.sd>0?PI/2:-PI/2),d=rand(11,26);f.D=new V3(R0.B.x+Math.sin(a)*d,-gh,R0.B.z+Math.cos(a)*d);
    // keep him clear of the wings and fuselage: start well out to the side
    if(Math.abs(f.D.x)<7)f.D.x=Math.sign(f.D.x||R0.sd)*rand(7,10);f.wa=f.D.distanceTo(R0.B)/1.55}}
G.crewStart=crewStart;
function crewTick(o,dt){const f=o.fig;if(!f||!o.bot)return;const R=crewRoute(o),sd=R.sd,face=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),e=t=>t*t*(3-2*t);
  if(f.st==='board'){if(f.D)R.D=f.D;if(!o.lad){crewPlace(o,f,R.D,face(R.D,R.B));poseSet(f,PS.stand);return}f.t+=dt;const aft=Math.abs(R.Z.z-R.T.z)>.35,t=f.t,a=f.wa||1.7,b=a+1.9,c=b+.8+(aft?.6+Math.abs(R.Z.z-R.T.z)/1.1:0),d=c+.6,h=d+.5,k=h+1.3;
    if(t<a){const p=R.D.clone().lerp(R.B,e(t/a));crewPlace(o,f,p,face(R.D,R.B));poseSet(f,walkP(t*8.5));stepT(f,t*8.5/PI,o)}
    else if(t<b){const q=(t-a)/(b-a),p=R.B.clone().lerp(R.T,q);crewPlace(o,f,p,-sd*PI/2);poseSet(f,climbP(q*PI*7));stepT(f,q*7,o,'metal')}
    else if(t<c){const q0=(t-b)/(c-b);
      // a seat behind the ladder: he walks aft along the outside of the fuselage, never through your cockpit, then steps in over the sill beside his own seat
      if(aft&&q0<.62){const q=e(q0/.62),p=R.T.clone().lerp(R.W,q);crewPlace(o,f,p,R.Z.z>R.T.z?0:PI);poseSet(f,walkP(q*PI*5));stepT(f,q*5,o,'metal')}
      else{const q=e(aft?(q0-.62)/.38:q0),p=(aft?R.W:R.T).clone().lerp(R.S,q);p.y+=Math.sin(q*PI)*.25;crewPlace(o,f,p,-sd*PI/2*(1-q));poseSet(f,PS.sill)}}
    else if(t<d){const q=e((t-c)/(d-c)),p=R.S.clone().lerp(R.Z,q);crewPlace(o,f,p,0);poseSet(f,poseMix(PS.stand,PS.rise,q))}
    else if(t<h){const q=e((t-d)/(h-d)),so=seatedRoot(f),p0=toSeat(o,R.Z);f.root.position.copy(p0.lerp(so,q));f.root.rotation.set(0,0,0);poseSet(f,poseMix(PS.rise,PS.sit,q))}
    else if(t<k+2.9){const tt=t-h;f.root.position.copy(seatedRoot(f));if(!f.helm){poseSet(f,PS.sit)}
      else if(tt<1.6){const q=tt/1.6;
        // both hands on the helmet's sides: lift it out of the lap, up over the head, and pull it down on
        const up=q<.4?q/.4:q<.75?1:1-(q-.75)/.25;poseSet(f,poseMix(PS.sit,PS.don,Math.sin(Math.min(1,up)*PI/2)));
        if(!f.helmOn){seatHelmet(f,1);f.helmOn=.5}const H=f.helm,hd=f.J.head;f.root.updateMatrixWorld(true);
        const mid=f.J.lhd.getWorldPosition(new V3()).add(f.J.rhd.getWorldPosition(new V3())).multiplyScalar(.5);const inHands=hd.worldToLocal(mid.clone()).add(new V3(0,-.1,0));
        const k=q<.4?0:Math.min(1,(q-.4)/.35),e2=k*k*(3-2*k);H.position.copy(inHands.lerp(new V3(0,0,0),e2));H.rotation.set((1-e2)*.35,0,0);
        if(q>.75&&f.helmOn<1){f.helmOn=1;AU.mech&&AU.mech('click')}}
      else if(tt<2.5){f.helm.position.set(0,0,0);f.helm.rotation.set(0,0,0);const q=(tt-1.6)/.9;poseSet(f,poseMix(PS.sit,PS.chin,Math.sin(q*PI)));if(q>.55&&!f.helm.userData.chin.visible){f.helm.userData.chin.visible=true;AU.mech&&AU.mech('click')}}
      else{const q=Math.min(1,(tt-2.5)/1.5);poseSet(f,poseMix(PS.sit,PS.mask,Math.sin(Math.min(1,q*1.25)*PI*.5)*(q<.8?1:1-(q-.8)/.2)));
        // the right hand takes the hanging mask, carries it to the face and holds it there while it clips in
        const H=f.helm,u=H.userData,mk=u.mask;f.root.updateMatrixWorld(true);const hand=H.worldToLocal(f.J.rhd.getWorldPosition(new V3())).add(new V3(-.02,.02,.03));
        const a=clamp(q/.25,0,1),b=clamp((q-.25)/.4,0,1),e2=b*b*(3-2*b);
        if(q<.25){mk.position.lerpVectors(u.mOff.p,hand,a*a);mk.rotation.copy(u.mOff.r)}else{mk.position.lerpVectors(hand,u.mOn.p,e2);mk.rotation.set(lerp(u.mOff.r.x,u.mOn.r.x,e2),lerp(u.mOff.r.y,u.mOn.r.y,e2),lerp(u.mOff.r.z,u.mOn.r.z,e2))}
        if(b>=1&&!f.maskOn){f.maskOn=1;AU.mech&&AU.mech('lever')}}}
    else{f.st='seat';if(!f.helmOn||!f.maskOn)seatHelmet(f);f.helm&&(f.helm.position.y=0);poseSet(f,PS.sit);f.root.position.copy(seatedRoot(f))}
    return}
  if(f.st==='exit'){f.t+=dt;const t=f.t,a=.7,b=a+.6,c=b+.8,d=c+1.7,h=d+1.2;if(f.hose)f.hose.visible=false;
    if(t<a){const q=e(t/a),p0=seatedRoot(f).clone(),p1=toSeat(o,R.Z);f.root.position.copy(p0.lerp(p1,q));f.root.rotation.set(0,0,0);poseSet(f,poseMix(PS.sit,PS.rise,q))}
    else if(t<b){const q=e((t-a)/(b-a)),p=R.Z.clone().lerp(R.S,q);crewPlace(o,f,p,-sd*PI/2*q);poseSet(f,poseMix(PS.rise,PS.stand,q))}
    else if(t<c){const q=e((t-b)/(c-b)),p=R.S.clone().lerp(R.T,q);p.y+=Math.sin(q*PI)*.25;crewPlace(o,f,p,-sd*PI/2);poseSet(f,PS.sill)}
    else if(t<d){const q=(t-c)/(d-c),p=R.T.clone().lerp(R.B,q);crewPlace(o,f,p,-sd*PI/2);poseSet(f,climbP((1-q)*PI*7));stepT(f,q*7,o,'metal')}
    else if(t<h){const q=e((t-d)/(h-d)),p=R.B.clone().lerp(R.D,q);crewPlace(o,f,p,face(R.B,R.D));poseSet(f,walkP(q*10));stepT(f,q*10/PI,o)}
    else{f.st='out';o.g.updateMatrixWorld(true);const w=o.bot.localToWorld(f.root.position.clone());o.bot=null;o.botOut=true;if(f.hose)f.hose.visible=false;if(f.helm)f.helm.visible=false;
      // the same man walks off and fights: hand him back to the battle as a soldier
      const u=f.u,y=G.H(w.x,w.z);f.root.parent&&f.root.parent.remove(f.root);G.world.add(f.root);poseSet(f,{});if(f.J.wpn)f.J.wpn.scale.setScalar(1);f.root.scale.copy(f.sc0);
      u.x=w.x;u.z=w.z;u.y=y;u.vx=u.vz=0;u.yaw=Math.atan2(w.x-o.x,w.z-o.z);f.root.position.set(w.x,y,w.z);f.root.rotation.set(0,u.yaw,0);u.alive=true;u.hp=100;G.units.push(u);G.banner&&G.banner('Crewman out','Your crewman climbs down and joins the fight.')}
    return}
  if(f.st==='seat'){// strapped in: looks around, hands on the controls, the mask hose runs down to the console
    const t=G.time+o.x*.01;f.J.head.rotation.y=Math.sin(t*.37)*.5+Math.sin(t*1.3)*.08;f.J.head.rotation.x=Math.sin(t*.23+1)*.1;
    if(f.helmOn&&f.helm&&f.maskOn){if(!f.hose){f.hose=new THREE.Mesh(hoseMesh([new V3(),new V3(0,-.1,0),new V3(0,-.2,0)]),M(0xffffff,{map:hoseTex(),r:.7}));f.hose.castShadow=false;o.bot.add(f.hose)}
      f.hose.visible=true;o.g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(o.bot.matrixWorld).invert(),m0=f.helm.localToWorld(f.helm.userData.maskEnd.clone()).applyMatrix4(inv);
      const end=new V3(-.24,-.62,.3),mid1=m0.clone().add(new V3(-.02,-.16,.02)),mid2=new V3(-.16,-.45,.22);f.hose.geometry.dispose();f.hose.geometry=hoseMesh([m0,mid1,mid2,end])}}}
function stepT(f,n,o,k){const i=Math.floor(n);if(i!==f.steps){f.steps=i;if(o.bot){const w=o.bot.getWorldPosition(new V3());if(k==='metal')AU.rung&&AU.rung(w.x,w.y,w.z);else AU.foot&&AU.foot(w.x,w.y-1,w.z,G.war&&G.war.t)}}}
// the player's own figure never shows; only the crewman and the cockpit tub do
let DON=null;
function donStart(o){if(o.type!=='jet'||o.donned||!G.cam)return;o.donned=1;AU.rustle&&AU.rustle(null,0,0,1.2);const h=flightHelmet((G.war&&G.war.s<1985)?0xdcdcd4:0x8c9094);G.cam.add(h);h.traverse(m=>{if(m.isMesh){m.castShadow=false;m.renderOrder=5}});
  const mk=h.userData.mask;h.remove(mk);G.cam.add(mk);mk.traverse(m=>{if(m.isMesh&&m.geometry.type==='TorusGeometry')m.material=M(0x202122,{r:.8})});
  // your own gloved hands carry the helmet up and over, then bring the mask to your face
  const gm=M(0x7a6a4e,{r:.85,map:A.tex.fabric}),sm=M(0x59604a,{r:.9,map:A.tex.fabric});const hL=handOn(1,gm,sm,.03,[.12,-.36,.3]),hR=handOn(-1,gm,sm,.03,[-.12,-.36,.3]);G.cam.add(hL.h);G.cam.add(hR.h);
  const hM=handOn(1,gm,sm,.03,[.2,-.38,.3]),hC=handOn(-1,gm,sm,.03,[-.2,-.38,.3]);G.cam.add(hM.h);G.cam.add(hC.h);[hL.h,hR.h,hM.h,hC.h].forEach(g=>g.traverse(m=>{if(m.isMesh){m.renderOrder=6;m.castShadow=false}}));DON={o,t:0,h,mk,s:0,hL,hR,hM,hC};if(o.hud)o.hud.style&&(o.hud.style.opacity=0)}
function donTick(dt){if(!DON)return;const D=DON;D.t+=dt;const t=D.t;
  // 0-1.6: you lift the helmet up in front of you, then pull it down over your head and out of sight
  const k1=clamp(t/1.6,0,1),e=k1*k1*(3-2*k1);D.h.position.set(0,lerp(.02,.32,e),lerp(-.62,-.02,e));D.h.rotation.set(lerp(.25,-.2,e),lerp(.35,PI,clamp((k1-.35)/.5,0,1)),0);D.h.visible=t<1.7;
  if(t>1.45&&D.s<1){D.s=1;AU.mech&&AU.mech('click');G.shake&&G.shake(.08)}
  if(t>2.2&&D.s<2){D.s=2;AU.mech&&AU.mech('click')}                       // chin strap
  // 2.5-3.5: the mask comes up and clips onto the helmet; its rim stays at the bottom of your view
  const k2=clamp((t-2.5)/1,0,1),e2=k2*k2*(3-2*k2),k3=clamp((t-3.7)/.5,0,1);D.mk.visible=t>2.4;
  // up into view in your right hand (you look at it), then onto your face, then it settles out of sight under your nose
  {const A0=new V3(.16,-.42,-.42),A1=new V3(.05,-.1,-.36),A2=new V3(0,-.17,-.2),u=k2<.55?k2/.55:(k2-.55)/.45,s2=u*u*(3-2*u),p=k2<.55?A0.clone().lerp(A1,s2):A1.clone().lerp(A2,s2);
   D.mk.position.set(p.x,p.y-k3*.06,p.z+k3*.2);D.mk.rotation.set(k2<.55?lerp(.9,.15,s2):lerp(.15,-.3,s2),PI+(k2<.55?lerp(.5,.1,s2):lerp(.1,0,s2)),k2<.55?lerp(.5,.15,s2):lerp(.15,0,s2))}
  if(t>3.45&&D.s<3){D.s=3;D.o.masked=1;AU.mech&&AU.mech('lever');G.banner&&G.banner('Helmet on, mask on','Chin strap clipped, oxygen flowing.')}
  // hands: both on the helmet's sides while it goes on, right hand to the chin strap, right hand carries the mask up
  const C=D.o.ctl,hp=D.h.position,ph=t<1.6?0:t<2.45?1:t<3.7?2:3;
  if(C&&C.R&&C.L){C.R.h.visible=ph===3;C.L.h.visible=ph>=2}
  D.hL.h.visible=ph===0&&t<1.5;D.hR.h.visible=(ph===0&&t<1.5)||ph===1;D.hM.h.visible=ph===2;D.hC.h.visible=ph===2&&t>3.05;const curl=(H,c)=>H.fingers.forEach((g,i)=>g.rotation.x=-c*(i===3?.8:1));
  if(ph===0){const k=clamp(t/1.5,0,1);D.hL.h.position.set(hp.x+.185,hp.y-.07,hp.z+.02);D.hR.h.position.set(hp.x-.185,hp.y-.07,hp.z+.02);D.hL.h.rotation.set(-.2-k*.5,-.35,.35);D.hR.h.rotation.set(-.2-k*.5,.35,-.35);curl(D.hL,1.05);curl(D.hR,1.05)}
  else if(ph===1){const q=(t-1.6)/.85,e3=Math.sin(q*PI);D.hR.h.position.set(-.05,-.3+e3*.06,-.3+e3*.05);D.hR.h.rotation.set(-.9,0,-.6)}
  else if(ph===2){const m=D.mk.position;D.hM.h.position.set(m.x+.035,m.y-.055,m.z+.03);D.hM.h.rotation.set(-.55,-.2,.15);curl(D.hM,.9);if(t>3.05){const q=clamp((t-3.05)/.35,0,1),e4=q*q*(3-2*q);D.hC.h.position.set(lerp(-.3,m.x-.075,e4),lerp(-.5,m.y-.01,e4),m.z+.03);D.hC.h.rotation.set(-.5,.2,-.15);curl(D.hC,.6)}}
  if(t>4.2){D.mk.visible=false;[D.h,D.mk,D.hL.h,D.hR.h,D.hM.h,D.hC.h].forEach(x=>x.parent&&x.parent.remove(x));if(C&&C.R){C.R.h.visible=C.L.h.visible=true}DON=null}}
G.donning=()=>!!DON;G._don=()=>DON;
const _pa=plAnim;plAnim=function(o,dt){if(o===PL&&DON)donTick(dt);const was=o._pf===G.time;_pa(o,dt);if(was)return;if(o===PL&&o.clip&&!seatedIn(o))carveOutside(o);if(!o.fig)return;if(o.bot)o.bot.rotation.set(0,0,0);crewTick(o,dt)};
const _bo=botOut;botOut=function(o,lp){if(o.fig&&o.fig.st==='seat'&&o.bot){crewStart(o,'exit');return}return _bo(o,lp)};

// the cockpit as you see it from outside: a dark tub, side consoles, the panel coaming and both ejection seats
// stores hung under the wings and belly: released one at a time, alternating sides, outboard first
function collectStores(o){const S={aam:[],bomb:[],pod:[]};o.g.traverse(q=>{if(q.name&&q.name.startsWith('st_')){const k=q.name.slice(3);if(S[k])S[k].push(q)}});
  for(const k in S){const L=S[k].sort((a,b)=>Math.abs(b.position.x)-Math.abs(a.position.x));const left=L.filter(q=>q.position.x<0),right=L.filter(q=>q.position.x>=0),out=[];while(left.length||right.length){if(right.length)out.push(right.shift());if(left.length)out.push(left.shift())}S[k]=out}o.stores=S}
function storePoint(o,kind){o.g.updateMatrixWorld(true);const L=o.stores&&o.stores[kind];const st=L&&L.find(q=>q.visible);if(st){st.visible=false;return st.getWorldPosition(new V3())}
  const hb=airBoxes(o);if(kind==='bomb'){const y=hb?hb[0].min.y+.25:-.9;return o.g.localToWorld(new V3(0,y,hb?(hb[0].min.z+hb[0].max.z)/2:0))}
  o.wingSide=-(o.wingSide||1);const x=hb?hb[1].max.x*.62:2.6,y=hb?hb[1].min.y-.1:-.5,z=hb?(hb[1].min.z+hb[1].max.z)/2:0;return o.g.localToWorld(new V3(o.wingSide*x,y,z))}
function cockpitExterior(o){if(o.type==='biplane'||!o.cano||o.extCk)return;const c=o.cano,g=grp(),dk=M(0x1b1d20,{r:.85}),wall=M(0x24272b,{r:.8,map:A.tex.metal}),gr=M(0x2c3034,{r:.7,m:.2}),pan=M(0x121315,{r:.45}),
  w=c[3]*.86,L=c[5]*1.72,sill=c[1]-.02,fl=sill-.78;o.g.add(g);o.extCk={g,own:null,box:{x:w+.02,y0:fl-.04,y1:sill+1.2,z0:c[2]-L/2-.02,z1:c[2]+L/2+.02,cx:c[0]}};
  box(w*2,.04,L,dk,g,c[0],fl,c[2]);                                   // floor
  for(const sd of[-1,1]){box(.03,sill-fl,L,wall,g,c[0]+sd*w,(sill+fl)/2,c[2]);  // side walls
    box(.16,.08,L*.9,gr,g,c[0]+sd*(w-.09),sill-.3,c[2]);                         // side consoles
    for(let i=0;i<10;i++)box(.025,.014,.025,i%3?M(0xc8c8c0,{r:.5}):M(0xd8b020,{r:.5}),g,c[0]+sd*(w-.09)+rand(-.04,.04),sill-.25,c[2]-L*.42+i*L*.09);
    box(.06,.05,L,M(0x15171a,{r:.6}),g,c[0]+sd*(w+.01),sill,c[2])}              // canopy sill rails
  for(const z of[c[2]-L/2,c[2]+L/2])box(w*2,sill-fl,.03,wall,g,c[0],(sill+fl)/2,z);
  const seats=o.m.seats||[];
  for(const st of seats){const pz=st.position.z+.68;if(pz<c[2]+L/2){const pn=box(w*1.8,.3,.06,pan,g,c[0],sill-.12,pz);pn.rotation.x=-.25;box(w*1.85,.06,.2,dk,g,c[0],sill+.05,pz+.02);
      for(let i=0;i<3;i++)box(.16,.12,.005,M(0x0d1a12,{r:.2,emissive:0x0a2a14,emissiveIntensity:.6}),g,c[0]-.2+i*.2,sill-.1,pz-.04)}
    const se=seatModel();se.position.set(st.position.x,fl+.02,st.position.z-.05);g.add(se);st.userData.extSeat=se;if(st.name==='pilotMe')o.extCk.own=se}
  g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true}});
  if(o.clip){const wpE=o.clip.loc.map(()=>new THREE.Plane(new V3(0,1,0),1e6));o.clipE=wpE;g.traverse(m=>{if(m.isMesh)m.material=Array.isArray(m.material)?m.material.map(x=>clipM(x,wpE)):clipM(m.material,wpE)})}}
// with nobody seated, open the fuselage skin over the whole tub so you can look in from outside
function carveOutside(o){if(!o.clip||!o.extCk)return;const b=o.extCk.box;o.g.updateMatrixWorld(true);const mw=o.g.matrixWorld,P0=[[1,0,0,-(b.cx+b.x)],[-1,0,0,b.cx-b.x],[0,1,0,-b.y1],[0,-1,0,b.y0],[0,0,1,-b.z1],[0,0,-1,b.z0]];
  P0.forEach((a,i)=>{o.clip.wp[i].set(new V3(a[0],a[1],a[2]),a[3]).applyMatrix4(mw)})}
const _cvX=canopyVis;canopyVis=function(){_cvX();if(PL&&PL.extCk){const ins=!!PL._ins;if(PL.extCk.ins===ins)return;PL.extCk.ins=ins;if(PL.ck)PL.ck.visible=ins;if(PL.extCk.own)PL.extCk.own.visible=!ins}};
G.cockpitExterior=cockpitExterior;G._makeJet=makeJet;G._airframe=airframe;G._hullX=hullX;

// deck hands walk clear of the take-off path once the ladder comes away
function clearDeck(dt){const c=CV;if(!c||!PL||!PL.cleared)return;const ox=c.g.position.x,oz=c.g.position.z,half=(PL.type==='jet'?6:7)+2.5;
  for(const u of c.crew){if(u.role==='dir'&&u.cleared)continue;const wx=ox+u.root.position.x,wz=oz+u.root.position.z;
    if(u.goX==null){if(Math.abs(wx-PL.x)<half&&wz<PL.z+4){const s=wx<PL.x?-1:1;u.goX=PL.x-ox+s*(half+rand(1.5,3.5));u.walkPh=0}else{u.goX=false}}
    if(u.goX===false||u.goX==null)continue;const dx=u.goX-u.root.position.x;if(Math.abs(dx)<.05){if(!u.stopped){u.stopped=1;u.root.rotation.y=dx>0?-PI/2:PI/2;const J=u.J;['lth','rth','lkn','rkn'].forEach(k=>J[k]&&(J[k].rotation.x=0))}continue}
    const st=Math.sign(dx)*Math.min(Math.abs(dx),dt*3.4);u.root.position.x+=st;u.root.rotation.y=Math.sign(dx)*PI/2;u.walkPh=(u.walkPh||0)+dt*10;const s=Math.sin(u.walkPh),J=u.J;
    if(J.lth){J.lth.rotation.x=s*.55;J.rth.rotation.x=-s*.55;J.lkn.rotation.x=Math.max(0,-s)*.8;J.rkn.rotation.x=Math.max(0,s)*.8}if(J.lsh&&u.role!=='dir'){J.lsh.rotation.x=-s*.45;J.rsh.rotation.x=s*.45}}}
G.clearDeck=clearDeck;


/* ---------- your plane, part by part: wings, tail and engine each take hits, smoke, catch fire and tear away ---------- */
// the airframe is one baked mesh per material; split its triangles by where they sit so each part can come off
const PARTN={wingL:'Left wing',wingR:'Right wing',tail:'Tail',engine:'Engine'};
function splitParts(o){if(o.parts)return;const g=o.g;g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();const box3=new THREE.Box3().setFromObject(g);
  const lo=box3.min.clone().applyMatrix4(inv),hi=box3.max.clone().applyMatrix4(inv),z0=Math.min(lo.z,hi.z),z1=Math.max(lo.z,hi.z),L=z1-z0,wx=o.type==='jet'?1.05:o.type==='fighter'?.75:.55,zT=z0+L*.24,zN=z1-L*.16;
  const yF=Math.min(lo.y,hi.y)+Math.abs(hi.y-lo.y)*.5,zM=z0+L*.5;const cls=(x,y,z)=>z<zT||(Math.abs(x)<wx&&y>yF&&z<zM)?'tail':x<-wx?'wingR':x>wx?'wingL':(o.type!=='jet'&&z>zN)?'engine':null;
  const P={wingL:{hp:100,m:[],c:new V3(),n:0},wingR:{hp:100,m:[],c:new V3(),n:0},tail:{hp:100,m:[],c:new V3(),n:0},engine:{hp:100,m:[],c:new V3(),n:0,fixed:1}};
  const meshes=[];g.traverse(m=>{if(m.isMesh&&m.parent===g&&!m.userData.anim&&m.name!=='canopy'&&m.name!=='pilot'&&m.geometry&&m.geometry.attributes.position)meshes.push(m)});
  const v=new V3(),a=new V3(),b=new V3(),c=new V3();
  for(const m of meshes){const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry,pos=geo.attributes.position,nT=pos.count/3,mw=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);
    const keys=Object.keys(geo.attributes),bins={};
    for(let t=0;t<nT;t++){a.fromBufferAttribute(pos,t*3).applyMatrix4(mw);b.fromBufferAttribute(pos,t*3+1).applyMatrix4(mw);c.fromBufferAttribute(pos,t*3+2).applyMatrix4(mw);v.copy(a).add(b).add(c).multiplyScalar(1/3);
      const k=cls(v.x,v.y,v.z)||'body';(bins[k]||(bins[k]=[])).push(t);if(P[k]){P[k].c.add(v);P[k].n++}}
    if(Object.keys(bins).length<2){const k=Object.keys(bins)[0];if(P[k])P[k].m.push(m);continue}
    for(const k in bins){const T=bins[k],ng=new THREE.BufferGeometry();for(const an of keys){const at=geo.attributes[an],sz=at.itemSize,arr=new at.array.constructor(T.length*3*sz);T.forEach((t,i)=>{for(let j=0;j<3*sz;j++)arr[i*3*sz+j]=at.array[t*3*sz+j]});ng.setAttribute(an,new THREE.BufferAttribute(arr,sz,at.normalized))}
      const nm=new THREE.Mesh(ng,m.material);nm.position.copy(m.position);nm.quaternion.copy(m.quaternion);nm.scale.copy(m.scale);nm.castShadow=m.castShadow;nm.receiveShadow=m.receiveShadow;g.add(nm);if(P[k])P[k].m.push(nm)}
    g.remove(m)}
  // anything already parented under a part (roundels, lights, stores) goes with it
  for(const k in P){const p=P[k];if(p.n)p.c.multiplyScalar(1/p.n);else if(k==='engine')p.c.set(0,0,o.type==='jet'?z0+L*.05:z1-L*.06);else p.c.set(k==='wingL'?2.5:k==='wingR'?-2.5:0,0,k==='tail'?z0+L*.1:0)}
  if(o.type==='jet')P.engine.c.set(0,P.engine.c.y,z0+L*.03);
  o.parts=P;o.partCls=cls;o.pd={roll:0,pitch:0,noThr:false}}
function partDamage(o,d,dir){if(!o.parts)splitParts(o);const P=o.parts;if(!P)return;
  // which side it came from: hits from the left find the left wing more often, from behind the tail and engine
  const loc=dir?dir.clone().applyQuaternion(o.q.clone().invert()):new V3(rand(-1,1),0,rand(-1,1)),w={wingL:1+Math.max(0,-loc.x)*2,wingR:1+Math.max(0,loc.x)*2,tail:.8+Math.max(0,loc.z)*1.6,engine:.9+Math.max(0,loc.z)*.8,body:1.3};
  const n=d>60?3:1;for(let i=0;i<n;i++){let sum=0;for(const k in w)if(k==='body'||(P[k]&&!P[k].gone))sum+=w[k];let r=Math.random()*sum,pick='body';for(const k in w){if(k!=='body'&&(!P[k]||P[k].gone))continue;r-=w[k];if(r<=0){pick=k;break}}
    if(pick==='body')continue;const p=P[pick],was=p.hp;p.hp-=d*(n>1?.9:1.6)*rand(.7,1.3);
    if(was>=65&&p.hp<65&&G.banner)G.banner(PARTN[pick]+' hit','Smoke trailing from the '+PARTN[pick].toLowerCase()+'.');
    if(was>=32&&p.hp<32&&G.banner){G.banner(PARTN[pick]+' on fire','Fire in the '+PARTN[pick].toLowerCase()+'! It will burn through.');AU.cannon(o.x,o.y,o.z,.3)}}}
function partOff(o,k){const p=o.parts[k];if(p.gone||p.fixed)return;p.gone=true;o.g.updateMatrixWorld(true);
  const grpP=grp();o.g.add(grpP);grpP.position.copy(p.c);for(const m of p.m){m.position.sub(p.c);grpP.add(m)}
  // pylons, stores, lights and markings that sit on that part go with it
  const own=new Set(Object.values(o.parts).flatMap(q=>q.m));for(const ch of o.g.children.slice()){if(ch===grpP||own.has(ch)||ch===o.gearG||ch.name==='canopy'||ch.name==='pilot'||ch.name==='pilotMe'||ch===o.hinge||ch===o.bot)continue;if(o.partCls&&o.partCls(ch.position.x,ch.position.y,ch.position.z)===k)grpP.attach(ch)}
  G.world.attach(grpP);
  const right=new V3(-1,0,0).applyQuaternion(o.q),side=k==='wingL'?1:k==='wingR'?-1:0;const v=new V3(o.vx||0,o.vy||0,o.vz||0).multiplyScalar(.82).addScaledVector(right,-side*6).add(new V3(0,3,0));
  FLY.push({g:grpP,v,w:new V3(rand(-3,3),rand(-4,4),side?side*8:rand(-6,6)),t:-8,burn:1});AU.cannon(o.x,o.y,o.z,.7);G.explosion&&G.explosion(o.g.localToWorld(p.c.clone()).x,o.y,o.g.localToWorld(p.c.clone()).z,.35);G.shake&&G.shake(.8);
  if(k==='wingL'){o.pd.roll+=1.6;o.pd.pitch-=.2}else if(k==='wingR'){o.pd.roll-=1.6;o.pd.pitch-=.2}else if(k==='tail'){o.pd.pitch-=.9;o.pd.roll+=rand(-.5,.5)}
  if(!o.dying&&P.ride&&P.ride.obj===o){o.dying=true;G.banner&&G.banner(PARTN[k]+' gone!','The '+PARTN[k].toLowerCase()+' has torn off. She will not fly: press E to eject!')}}
function partsTick(o,dt){const P=o.parts;if(!P||o.crashed||!o.g.visible)return;o.g.updateMatrixWorld(true);
  for(const k in P){const p=P[k];if(p.gone||p.hp>=65)continue;const w=o.g.localToWorld(p.c.clone()),fire=p.hp<32;
    if(Math.random()<dt*(fire?40:18))G.smoke(w.x,w.y,w.z,{s:fire?.9:.6,s1:fire?3.4:2.4,life:fire?3.2:2.6,a:fire?.75:.5,c:fire?.12:.55,vy:.3});
    if(fire){if(G.fxB)for(let i=0;i<2;i++)G.fxB.add({x:w.x+rand(-.3,.3),y:w.y+rand(-.2,.2),z:w.z+rand(-.3,.3),vx:-(o.vx||0)*.15,vy:rand(0,1),vz:-(o.vz||0)*.15,life:.22,s0:.9,s1:.3,f:2,r:9,g:3.5,b:.8,a:1,fin:.002});
      if(Math.random()<dt*6)G.flashLight&&G.flashLight(w.x,w.y,w.z,6,.05);
      // the fire eats the structure: a burning wing or tail comes away; a burning engine dies
      p.hp-=dt*(k==='engine'?3:4.5);if(k==='engine'&&p.hp<10&&!o.pd.noThr){o.pd.noThr=true;G.banner&&G.banner('Engine failure','The engine has seized. Glide, or eject.')}
      if(p.hp<=0)partOff(o,k)}}}
const _hp9=G.hurtPlayer;G.hurtPlayer=function(d,dir,src,kind){if(PL&&P.ride&&P.ride.obj===PL&&!PL.landed&&!PL.crashed&&kind!=='fall'&&kind!=='bleed'&&d<500)partDamage(PL,d,dir);return _hp9(d,dir,src,kind)};
const _uv9=G.updateVehicles;G.updateVehicles=function(dt){_uv9(dt);if(PL&&PL.kind==='jet'){if(!PL.parts&&PL.g&&PL.g.visible)try{splitParts(PL)}catch(e){PL.parts=null;PL.pd={roll:0,pitch:0}}partsTick(PL,dt)}};
// burning pieces keep smoking as they fall
const _ej9=ejTick;ejTick=function(dt){_ej9(dt);for(const f of FLY)if(f.burn&&Math.random()<dt*25){const p=f.g.position;G.smoke(p.x,p.y,p.z,{s:.8,s1:3,life:3,a:.7,c:.15,vy:.2})}};
G.planeParts=()=>PL&&PL.parts;G._pdbg={board:()=>boardPlane(),pl:()=>PL,dmg:partDamage,off:partOff,split:splitParts,tick:dt=>{partsTick(PL,dt);ejTick(dt)}};
})();
