/* No Man's Land — decorations. What you do in battle can win you the real awards of your army in that year, for the deeds they
   were really given for: the Victoria Cross and Military Medal, the Medal of Honor, Silver Star and Purple Heart, the Iron Cross,
   the Croix de guerre, the Cross of St George and Order of Glory, the oak crown a Roman got for saving a comrade's life.
   During the battle you are "recommended" when your conduct earns one; it is awarded afterwards, as real ones were — and only
   posthumously where that army allowed it (a British soldier who died could receive only the VC or a mention in despatches).
   Each award comes with its real history, and where no award existed for a man of your time and rank, you are told that too.
   Everything you win is kept in your medal case. */
(function(){
const G=window.NMLG,P=G.P;
const yr=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
const era=()=>G.war?G.war.era:4;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let CASE=[];try{CASE=JSON.parse(localStorage.getItem('nml-medals')||'[]')||[]}catch(e){}
const save=()=>{try{localStorage.setItem('nml-medals',JSON.stringify(CASE.slice(-400)))}catch(e){}};

/* ---------------- whose army are you in ---------------- */
function nation(){const w=G.war;if(!w)return null;let n='';try{n=(window.NMLSIDES&&NMLSIDES.name(w,G.flip?1:0))||''}catch(e){}
  const y=yr();if(/^Rome$|Roman|Caesar|legion/i.test(n))return'rome';if(era()<=1)return era()===1?'med':null;if(/Confedera/.test(n))return'csa';if(/Ukrain/.test(n))return y>=1996?'ua':null;
  if(/United States|Continental|^The Union|Union army|American|U\.S\.|US-led|^The Coalition|NATO|ISAF|^The UN/.test(n))return'us';
  if(/Brit|England|English|East India|Commonwealth|Anzac|Australia|Canad/.test(n))return'uk';
  if(/Soviet|Red Army|Russia|Muscov/.test(n))return y>=1918&&y<1992?'su':'ru';
  if(/German|Prussia|Wehrmacht|Reich|Holy Roman|Bundes/.test(n))return'de';
  if(/France|French|Napoleon|Free French/.test(n))return'fr';
  if(/Japan|Kamakura|Minamoto|Taira|Oda|daimyo/.test(n))return y>=1868?'jp':null;
  if(/^Rome$|Roman|Caesar|legion/i.test(n))return'rome';
  return era()===1?'med':null}

/* ---------------- the awards ---------------- */
// st: kills, heads, long, wounds, aid (comrades' wounds dressed), melee, tanks; win; alive. post: can it be given to the dead?
// ribbon: stripes [colour, width]
const D={
 // United States
 moh:{nat:'us',from:1862,n:'Medal of Honor',post:1,rib:[['#5ba3dc',1]],stars:1,ok:s=>(s.kills>=14&&(s.aid>=1||s.wounds>=1))||(s.kills>=10&&s.wounds>=2)||(s.aid>=3&&s.wounds>=1),
   why:'For conspicuous gallantry at the risk of life above and beyond the call of duty.',h:'Created for the Union Army in 1862, it is the highest US award for valour. More than half of those given since the Second World War went to men who died for it.'},
 dsc:{nat:'us',from:1918,n:'Distinguished Service Cross',post:1,rib:[['#c8102e',1],['#fff',1],['#1e3c8c',10],['#fff',1],['#c8102e',1]],ok:s=>s.kills>=10||(s.aid>=2&&s.wounds>=1),
   why:'For extraordinary heroism in action against an enemy.',h:'Created in 1918 when the AEF needed an award below the Medal of Honor. It is the Army\'s second-highest award for valour.'},
 silver:{nat:'us',from:1918,n:'Silver Star',post:1,rib:[['#1e3c8c',3],['#fff',1],['#1e3c8c',2],['#fff',1],['#c8102e',2],['#fff',1],['#1e3c8c',2],['#fff',1],['#1e3c8c',3]],ok:s=>s.kills>=6||s.aid>=2,
   why:'For gallantry in action.',h:'Began in 1918 as the Citation Star, a small silver star pinned on a campaign ribbon. It became a medal of its own in 1932.'},
 bronze:{nat:'us',from:1944,n:'Bronze Star Medal',post:1,rib:[['#c8102e',7],['#fff',1],['#1e3c8c',2],['#fff',1],['#c8102e',7]],ok:(s,w)=>w&&(s.kills>=3||s.aid>=1),
   why:'For heroic or meritorious achievement in ground combat.',h:'Created in 1944, partly so that infantrymen, who suffered most of the casualties, could be recognised as airmen were with the Air Medal.'},
 purple:{nat:'us',from:1917,n:'Purple Heart',post:1,rib:[['#fff',1],['#5b1f8a',14],['#fff',1]],ok:s=>s.wounds>=1,
   why:'For being wounded by enemy action.',h:'Washington\'s Badge of Military Merit of 1782 was revived as the Purple Heart in 1932, on his 200th birthday, and was given retroactively for wounds from 1917 on.'},
 cib:{nat:'us',from:1943,n:'Combat Infantryman Badge',post:1,once:1,badge:'#2f5fa8',ok:(s,w)=>s.kills>=1||w,
   why:'For an infantryman who has fought in active ground combat.',h:'Created in 1943: infantry had the hardest job and the least recognition. It is worn with pride above all ribbons.'},
 // Britain
 vc:{nat:'uk',from:1856,n:'Victoria Cross',post:1,rib:[['#8a1a1e',1]],ok:s=>(s.kills>=14&&(s.aid>=1||s.wounds>=1))||(s.kills>=10&&s.wounds>=2)||(s.aid>=3&&s.wounds>=1),
   why:'For most conspicuous bravery in the presence of the enemy.',h:'Instituted by Queen Victoria in 1856 for the Crimean War, open to every rank. The bronze is traditionally said to come from Russian guns captured at Sevastopol. Until 1979 it was, with a mention in despatches, the only award a British serviceman could receive after death.'},
 dcm:{nat:'uk',from:1854,n:'Distinguished Conduct Medal',post:0,rib:[['#b22234',3],['#1c2f6e',2],['#b22234',3]],ok:s=>s.kills>=8||(s.aid>=2&&s.wounds>=1),
   why:'For distinguished conduct in the field by a soldier below officer rank.',h:'Created in 1854 for the Crimea: the first British gallantry medal for ordinary soldiers.'},
 mm:{nat:'uk',from:1916,n:'Military Medal',post:0,rib:[['#1c2f6e',5],['#fff',1],['#c8102e',1],['#fff',1],['#c8102e',1],['#fff',1],['#1c2f6e',5]],ok:s=>s.kills>=5||s.aid>=2,
   why:'For bravery in the field by other ranks.',h:'Created in 1916, as the Somme made the DCM far too rare for the scale of bravery. About 115,000 were given in the Great War.'},
 mid:{nat:'uk',from:1914,n:'Mentioned in Despatches',post:1,leaf:1,rib:[['#2a2a2a',1]],ok:(s,w)=>s.kills>=3||s.aid>=1,
   why:'Your name appeared in a commander\'s official report for gallant or distinguished service.',h:'The oldest form of British recognition: commanders named men in their despatches for centuries. From 1920 a bronze oak leaf on the campaign ribbon marked it.'},
 wstripe:{nat:'uk',from:1916,n:'Wound Stripe',post:0,badge:'#c4a23a',ok:s=>s.wounds>=1,
   why:'A thin brass stripe sewn on the left sleeve, one for each wound.',h:'Introduced in 1916. Men wore them with quiet pride; a sleeve with three or four was not unusual by 1918.'},
 waterloo:{nat:'uk',from:1815,to:1815,n:'Waterloo Medal',post:1,once:1,rib:[['#1c2f6e',2],['#b22234',8],['#1c2f6e',2]],battle:/Waterloo/,ok:()=>true,
   why:'Given to every man present at Ligny, Quatre Bras or Waterloo.',h:'The first British medal given to every soldier of a battle, whatever his rank. Each man was also credited with two extra years of service, and known ever after as a "Waterloo man".'},
 // France
 legion:{nat:'fr',from:1802,n:'Légion d\'honneur',post:1,rib:[['#c8102e',1]],ok:s=>s.kills>=12||(s.kills>=8&&s.wounds>=1)||(s.aid>=3),
   why:'For eminent merit, military or civil.',h:'Founded by Napoleon in 1802 and open, unusually for its time, to private soldiers. "It is with baubles that men are led," he is supposed to have said.'},
 medmil:{nat:'fr',from:1852,n:'Médaille militaire',post:1,rib:[['#2e7d32',2],['#f2c21b',8],['#2e7d32',2]],ok:s=>s.kills>=6||s.aid>=2,
   why:'For bravery by soldiers and NCOs (and, unusually, for generals who had commanded in the field).',h:'Created by Louis-Napoléon in 1852 for the ranks.'},
 cdg:{nat:'fr',from:1915,n:'Croix de guerre',post:1,rib:[['#2e7d32',1],['#c8102e',.5],['#2e7d32',1],['#c8102e',.5],['#2e7d32',1],['#c8102e',.5],['#2e7d32',1],['#c8102e',.5],['#2e7d32',1]],ok:s=>s.kills>=3||s.aid>=1,
   why:'For a citation for bravery in the orders of your unit.',h:'Created in April 1915. A small bronze star or palm on the ribbon showed whether the citation came from the regiment, the division or the whole army.'},
 blesse:{nat:'fr',from:1916,n:'Insigne des blessés',post:0,badge:'#c8102e',ok:s=>s.wounds>=1,
   why:'A red enamel star for a wound in action.',h:'Granted by law in 1916; a white star marked a soldier killed in action.'},
 // Prussia and Germany
 ek2:{nat:'de',from:1813,n:'Iron Cross 2nd Class',post:0,rib:[['#111',2],['#fff',1],['#111',2]],years:[[1813,1815],[1870,1871],[1914,1918],[1939,1945]],ok:s=>s.kills>=4||s.aid>=1,
   why:'For bravery in the field.',h:'Founded by King Frederick William III in 1813 for the war against Napoleon, and revived for 1870, 1914 and 1939. Plain iron, not gold, was the point: "Gold gave I for iron."'},
 ek1:{nat:'de',from:1813,n:'Iron Cross 1st Class',post:0,needs:'ek2',badge:'#111',years:[[1813,1815],[1870,1871],[1914,1918],[1939,1945]],ok:s=>s.kills>=10||(s.kills>=6&&s.wounds>=1),
   why:'For further bravery, after the 2nd Class: a pinback cross worn on the left breast.',h:'It could only be given to a man who already held the 2nd Class.'},
 vwab:{nat:'de',from:1918,n:'Wound Badge',post:0,badge:'#2a2a2a',years:[[1918,1918],[1939,1945]],ok:s=>s.wounds>=1,
   why:'Black for one or two wounds, silver for three or four, gold for five or more.',h:'Created in March 1918; most German soldiers of the later Second World War earned at least the black.'},
 isa:{nat:'de',from:1939,to:1945,n:'Infantry Assault Badge',post:0,once:1,badge:'#8a8f96',ok:(s,w)=>w&&s.kills>=2,
   why:'For taking part in three infantry assaults or counter-attacks.',h:'Created in December 1939, an oak wreath with a rifle and bayonet.'},
 nks:{nat:'de',from:1942,to:1945,n:'Close Combat Clasp',post:0,badge:'#7a6040',ok:s=>s.melee>=1,
   why:'For fighting hand to hand, at close quarters, with the enemy.',h:'Created in 1942. The bronze clasp needed 15 days of close combat; the gold, 50, was so rare Hitler reserved the right to present it himself.'},
 pvab:{nat:'de',from:1942,to:1945,n:'Tank Destruction Badge',post:0,badge:'#888',ok:s=>s.tanks>=1,
   why:'For a man who destroyed a tank single-handed with close-range weapons.',h:'A silver strip with a black tank, worn on the upper right sleeve; one for each tank.'},
 // Imperial Russia and the Soviet Union
 stgeo:{nat:'ru',from:1807,to:1917,n:'Cross of St George',post:0,rib:[['#e88a1a',1],['#111',1],['#e88a1a',1],['#111',1],['#e88a1a',1]],ok:s=>s.kills>=6||s.aid>=2,
   why:'The soldiers\' cross, for bravery in the face of the enemy.',h:'Created in 1807 for the lower ranks, in four classes. Its orange-and-black ribbon survives today as the Ribbon of St George.'},
 courage:{nat:'su',from:1938,n:'Medal "For Courage"',post:1,rib:[['#2a3f8a',1],['#9aa0a6',6],['#2a3f8a',1]],ok:s=>s.kills>=4||s.aid>=1,
   why:'For personal courage in defence of the Motherland.',h:'Created in 1938, it was the most prized medal of the ordinary frontovik, because it was given only for courage under fire.'},
 redstar:{nat:'su',from:1930,n:'Order of the Red Star',post:1,rib:[['#8a1a24',3],['#9aa0a6',1],['#8a1a24',3]],ok:s=>s.kills>=8||(s.aid>=2&&s.wounds>=1),
   why:'For outstanding service in combat.',h:'Created in 1930; more than 3.8 million were given in the Second World War.'},
 glory:{nat:'su',from:1943,to:1945,n:'Order of Glory 3rd Class',post:1,rib:[['#e88a1a',1],['#111',1],['#e88a1a',1],['#111',1],['#e88a1a',1]],ok:(s,w)=>s.kills>=6&&w,
   why:'For privates and sergeants only: for bravery such as being first into an enemy position.',h:'Created in 1943, with the ribbon of the old soldiers\' Cross of St George, given only to enlisted men.'},
 hero:{nat:'su',from:1934,n:'Hero of the Soviet Union',post:1,rib:[['#c8102e',1]],ok:s=>(s.kills>=14&&(s.wounds>=1||s.aid>=1))||(s.kills>=10&&s.wounds>=2),
   why:'The highest Soviet distinction, for a heroic feat.',h:'A gold star, created in 1934. About 11,600 were awarded in the Second World War, many of them posthumously.'},
 ordcour:{nat:'ru',from:1994,n:'Order of Courage',post:1,rib:[['#c8102e',1],['#fff',1],['#c8102e',6],['#fff',1],['#c8102e',1]],ok:s=>s.kills>=8||s.aid>=2,
   why:'For courage and self-sacrifice in the line of duty.',h:'Created in 1994.'},
 // Rome: dona militaria
 civica:{nat:'rome',n:'Corona civica',post:0,crown:'#4a6a2a',ok:s=>s.aid>=1,
   why:'An oak-leaf crown, for saving the life of a fellow citizen in battle.',h:'Perhaps the most honoured Roman military award. Its holder could wear it at games, where the Senate stood when he entered.'},
 phalerae:{nat:'rome',n:'Phalerae',post:0,crown:'#b8913a',ok:s=>s.kills>=5,
   why:'Embossed metal discs worn on a harness over the armour, for bravery.',h:'Rome gave dona militaria, not medals. Centurions\' tombstones show them in rows of nine on their chests.'},
 torques:{nat:'rome',n:'Torques and armillae',post:0,crown:'#c8a24a',ok:(s,w)=>w&&s.kills>=8,
   why:'Neck-rings and arm-bands, for outstanding bravery.',h:'The Romans took the torc from the Gauls and Celts they fought, and gave it back to their own brave men.'},
 // the medieval field
 dub:{nat:'med',n:'Knighted on the field',post:0,crown:'#9a9ea6',ok:(s,w)=>w&&s.kills>=10,
   why:'For great prowess, a commander dubs you a knight before or after the battle.',h:'Field knighthoods were real: Edward the Black Prince, aged 16, was knighted on landing in Normandy in 1346, and many squires were dubbed before Agincourt.'},
 // Ukraine
 uacour:{nat:'ua',from:1996,n:'Order "For Courage", 3rd Class',post:1,badge:'#c9a23a',ok:s=>s.kills>=5||s.aid>=2,
   why:'For personal courage and heroism in defence of Ukraine.',h:'Created in 1996. Since 2022 it has been awarded to tens of thousands of soldiers, often posthumously.'},
 uahero:{nat:'ua',from:1998,n:'Hero of Ukraine',post:1,badge:'#e0b83a',ok:s=>(s.kills>=14&&(s.wounds>=1||s.aid>=1))||(s.kills>=10&&s.wounds>=2),
   why:'The highest title of Ukraine, for a heroic deed; soldiers receive it with the Order of the Golden Star.',h:'Created in 1998.'},
 // Japan
 kite:{nat:'jp',from:1890,to:1945,n:'Order of the Golden Kite',post:1,rib:[['#2e7d32',2],['#fff',1],['#2e7d32',2]],ok:s=>s.kills>=10,
   why:'Japan\'s only order purely for military bravery.',h:'Created in 1890 and abolished in 1947. In the later Pacific war most awards to soldiers were posthumous.'}};
// a note when no award existed for you
const NONE={uk:y=>y<1854?'Before 1854 a British private could receive no medal for bravery at all; officers sometimes got a gold medal or a promotion. Brave men were rewarded with promotion to corporal or sergeant, or a few shillings.':null,
 de:y=>y<1813?'Before 1813 Prussian gallantry orders such as the Pour le Mérite were for officers only; a brave private might be promoted or given a small cash reward.':null,
 us:y=>y<1862?'Before 1862 the United States had no medal for bravery at all; a soldier might be given a "brevet" promotion, or, from 1847, a Certificate of Merit.':null,
 fr:y=>y<1802?'Before 1802 a French soldier\'s reward for bravery was an "arme d\'honneur": a sabre or musket of honour with his name engraved on it.':null,
 csa:()=>'The Confederacy authorised medals for bravery in 1862 but never made them; the names of brave men were read out and published on a "Roll of Honor".'};
function inYears(d,y){if(d.years)return d.years.some(r=>y>=r[0]&&y<=r[1]);return(d.from==null||y>=d.from)&&(d.to==null||y<=d.to)}
function holds(id){return CASE.some(c=>c.id===id)}
function eligible(st,win,alive){const nat=nation(),y=yr(),bn=(G.war&&(G.war.bn||G.war.n))||'',wn=G.war&&(G.war.base?G.war.base.n:G.war.n);const out=[];if(!nat)return out;
  for(const id in D){const d=D[id];if(d.nat!==nat||!inYears(d,y))continue;if(d.battle&&!d.battle.test(bn))continue;if(d.needs&&!holds(d.needs)&&!out.includes(d.needs))continue;
    if(d.once&&CASE.some(c=>c.id===id&&c.war===wn))continue;if(!d.ok(st,win))continue;if(!alive&&!d.post)continue;out.push(id)}
  // only the highest gallantry award for one deed, as with real citations; badges and wound awards come alongside
  const GAL=['uahero','uacour','moh','dsc','silver','bronze','vc','dcm','mm','mid','legion','medmil','cdg','hero','redstar','glory','courage','ordcour','stgeo','ek1','ek2','torques','phalerae','kite','dub'];
  const g=out.filter(i=>GAL.includes(i)),top=g.sort((a,b)=>GAL.indexOf(a)-GAL.indexOf(b))[0];
  return out.filter(i=>!GAL.includes(i)||i===top||(i==='ek2'&&top==='ek1'&&!holds('ek2')))}

/* ---------------- what you did ---------------- */
function st(){const s=G.stats||{};if(!s._md)s._md={wounds:0,aid:0,melee:0,tanks:0,lastW:-9,rec:{}};const m=s._md;return Object.assign(m,{kills:s.kills||0,heads:s.heads||0,long:s.long||0})}
const _hp=G.hurtPlayer;G.hurtPlayer=function(d,dir,src,kind){const h0=P.hp,al=P.alive;const r=_hp.apply(this,arguments);try{const m=st();if(al&&P.hp<h0-8&&G.time-m.lastW>4&&kind!=='fall'){m.wounds++;m.lastW=G.time}}catch(e){}return r};
const _ok=G.onKill;G.onKill=function(u,src,zone){try{if(src===G.PT&&u&&u.team===1&&zone!=='rout'&&(P.slot||P.state==='swing'||zone==='melee'||Math.hypot(u.x-P.x,u.z-P.z)<2.2))st().melee++}catch(e){}return _ok.apply(this,arguments)};
if(G.hitVehicle){const _hv=G.hitVehicle;G.hitVehicle=function(v,dm,kind,src){const was=v&&(v.dead||v.hp<=0);const r=_hv.apply(this,arguments);try{if(v&&!was&&(v.dead||v.hp<=0)&&src===G.PT&&!P.ride&&v.team!==0)st().tanks++}catch(e){}return r}}
const _bn=G.banner;G.banner=function(a,b){try{if(typeof a==='string'&&/^You dress (his|her|their) wound/i.test(a))st().aid++}catch(e){}return _bn&&_bn.apply(this,arguments)};
// recommended in the field, as soon as your conduct earns it
let tk=0;const _up=G.updatePlayer;G.updatePlayer=function(dt){_up(dt);if((tk-=dt)>0)return;tk=1.5;try{if(!G.battle||G.battle.camp||!P.alive)return;const m=st();
  for(const id of eligible(m,false,true)){if(m.rec[id])continue;m.rec[id]=1;const d=D[id];if(d.badge&&d.once)continue;G.banner&&G.banner('Recommended: '+d.n,'Your conduct has been noted by your officer.')}}catch(e){}};

/* ---------------- after the battle ---------------- */
function ribbon(d){if(d.rib){const tot=d.rib.reduce((a,b)=>a+b[1],0);let x=0;const g=d.rib.map(([c,w])=>{const a=x/tot*100;x+=w;return`${c} ${a.toFixed(1)}% ${(x/tot*100).toFixed(1)}%`}).join(',');
    return`<i class="md-rib" style="background:linear-gradient(90deg,${g})">${d.stars?'<b>★ ★ ★</b>':''}${d.leaf?'<b>❧</b>':''}</i>`}
  if(d.crown)return`<i class="md-rib md-crown" style="border-color:${d.crown}"></i>`;return`<i class="md-rib md-badge" style="background:${d.badge}"></i>`}
function card(id,extra){const d=D[id];return`<div class="md-card">${ribbon(d)}<div><b>${esc(d.n)}</b>${extra?`<em>${esc(extra)}</em>`:''}<p>${esc(d.why)}</p><small>${esc(d.h)}</small></div></div>`}
const css=`.md-sec{margin:14px 0 6px;text-align:left}.md-sec h3{font-size:15px;letter-spacing:.08em;text-transform:uppercase;opacity:.8;margin:0 0 8px}
.md-card{display:flex;gap:12px;align-items:flex-start;background:rgba(255,255,255,.05);border-radius:8px;padding:10px 12px;margin:6px 0}
.md-card b{display:block;font-size:15px}.md-card em{display:block;font-size:12px;opacity:.75;font-style:normal;margin:2px 0}.md-card p{margin:3px 0;font-size:13px}.md-card small{display:block;font-size:12px;opacity:.7;line-height:1.4}
.md-rib{flex:0 0 auto;width:44px;height:15px;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35),0 1px 2px rgba(0,0,0,.5);margin-top:3px;position:relative;display:block}
.md-rib b{position:absolute;inset:0;font-size:7px;line-height:15px;color:#fff;text-align:center;letter-spacing:1px}
.md-crown{width:24px;height:24px;border-radius:50%;border:4px solid;background:transparent;margin:0 10px}.md-badge{width:30px;height:20px;border-radius:40% 40% 50% 50%;margin:0 7px}
.md-none{font-size:13px;opacity:.8;margin:6px 0}#mdcase{position:fixed;inset:0;z-index:200;background:rgba(8,9,7,.94);overflow:auto;padding:40px max(20px,calc(50vw - 380px));color:#e8e4d8;font:14px/1.45 system-ui,sans-serif}
#mdcase h2{margin:0 0 4px}#mdcase .row{margin:14px 0}`;
function addCss(){if(document.getElementById('mdcss')||!document.createElement)return;const s=document.createElement('style');s.id='mdcss';s.textContent=css;document.head&&document.head.appendChild(s)}
function award(){const m0=st();if(m0.awarded)return m0.awarded;const m=m0,alive=P.alive,win=alive&&G.battle&&(G.battle.wave>=3||G.battle.won);const ids=eligible(m,win,alive);const wn=G.war&&(G.war.base?G.war.base.n:G.war.n),bn=(G.war&&(G.war.bn||G.war.n))||'',y=yr();
  for(const id of ids)CASE.push({id,war:wn,battle:bn,y,post:!alive?1:0});if(ids.length)save();m0.awarded=ids;return ids}
function section(){addCss();const ids=award(),nat=nation(),y=yr(),alive=P.alive;let h='<div class="md-sec"><h3>Decorations</h3>';
  if(ids.length)h+=ids.map(id=>card(id,!alive?'Awarded posthumously':null)).join('');
  else{const m=st(),n=nat&&NONE[nat]&&NONE[nat](y);const brave=m.kills>=5||m.aid>=1;
    if(n&&brave)h+=`<p class="md-none">${esc(n)}</p>`;
    else if(!nat)h+=`<p class="md-none">The armies of this war had no medals for ordinary soldiers that this game knows of; reward came as loot, land, pay or promotion.</p>`;
    else if(!alive&&brave)h+=`<p class="md-none">Your deeds would have earned an award, but this army did not give it to the dead.</p>`;
    else h+=`<p class="md-none">No award this time. Decorations went to men who downed many of the enemy, held on while wounded, or dressed comrades' wounds under fire.</p>`}
  h+=`<p class="md-none"><a href="#" id="mdopen" style="color:inherit">Your medal case (${CASE.length})</a></p></div>`;
  setTimeout(()=>{const a=document.getElementById('mdopen');if(a)a.onclick=e=>{e.preventDefault();openCase()}},0);return h}
function openCase(){addCss();let el=document.getElementById('mdcase');if(!el){el=document.createElement('div');el.id='mdcase';document.body.appendChild(el)}
  const by={};for(const c of CASE){(by[c.war]||(by[c.war]=[])).push(c)}
  el.innerHTML=`<h2>Your medal case</h2><p style="opacity:.75">${CASE.length?CASE.length+' award'+(CASE.length>1?'s':'')+', in the order you won them.':'Empty. Fight well, save your comrades, and keep going when wounded.'}</p>`+
    Object.keys(by).map(w=>`<h3 style="margin:18px 0 4px">${esc(w)}</h3>`+by[w].map(c=>D[c.id]?card(c.id,c.battle+(c.y!=null?', '+(c.y<0?(-c.y)+' BC':c.y):'')+(c.post?' · posthumous':'')):'').join('')).join('')+
    `<div class="row"><button id="mdclose">Close</button></div>`;el.style.display='block';document.getElementById('mdclose').onclick=()=>{el.style.display='none'}}
G.medals={D,eligible,nation,open:openCase,case:()=>CASE,st};
const L=window.NMLLEARN;if(L&&L.after){const _af=L.after;L.after=function(){let h=_af.apply(this,arguments)||'';try{if(G.battle&&!G.battle.camp)h+=section()}catch(e){console.error(e)}return h}}
})();
