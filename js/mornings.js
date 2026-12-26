/* No Man's Land — the morning as each age really lived it. The hour you are woken, the jobs that come before the march, what
   stands about the camp, and what carries you up to the front all follow the period:
   - Rome: up at first light to the trumpet; the watchword from the tesserarius; grain ground at the contubernium's hand mill;
     a marching camp behind its bank and palisade; the legion marches out in column.
   - The Middle Ages: Mass at a field altar before battle; helping a man-at-arms into his harness; pavilions and banners.
   - The musket age: hair queued and powdered (until 1808), belts pipeclayed, flints checked; arms piled in tripods by the drums;
     the column marches to fife and drum. In the 1800s coffee beans are ground for breakfast.
   - The Great War: stand-to on the fire-step before dawn, the rum (or wine) ration, foot inspection against trench foot,
     hunting lice in the seams; duckboards, sandbags, a coke brazier; British troops ride up in old London buses.
   - The Second World War: dry socks, a brew-up for the British; jerrycans and field telephones; the truck.
   - Vietnam: the malaria pill, the latrine-barrel burning detail, checking boots; sandbagged bunkers; the Huey.
   - Iraq and Afghanistan: pre-combat checks, the tourniquet; HESCO walls, containers, generators; the MRAP. */
(function(){
const G=window.NMLG,A=window.NMLA,P=G.P,AU=window.NMLAU,PI=Math.PI;
const era=()=>G.war?G.war.era:4;
const yr=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
const nat=()=>{try{return G.medals&&G.medals.nation?G.medals.nation():null}catch(e){return null}};
const pickE=o=>{const e=era();for(const k of Object.keys(o).sort((a,b)=>b-a))if(e>=+k)return o[k];return o[0]};
const LN=()=>window.NMLLEARN;const note=(id,t,x)=>{try{LN()&&LN().note&&LN().note('mo:'+id,t,x)}catch(e){}};
const viet=()=>era()>=6&&yr()>=1962&&yr()<=1975;
const gwot=()=>era()>=6&&yr()>=2001;

/* ---------------- the hour you are woken ---------------- */
G.morningStart=function(){const e=era();if(e===0)return 5*60;if(e===1)return 4*60+30;if(e<=3)return 4*60+45;if(e===4)return 4*60+30;if(e===5)return 5*60+45;return 5*60+30};

/* ---------------- the jobs of the morning, by age ---------------- */
// at: 'early' goes before breakfast, 'late' before the march
G.morningSteps=function(e){const y=yr(),n=nat(),L=[];const S=o=>L.push(Object.assign({req:0,min:10,hold:5,at:'early'},o));
  if(e===0){S({id:'tessera',anim:'read',req:1,min:5,hold:3,title:'Get the watchword',how:'from the tesserarius by the standard',label:'You read the tablet and pass it on…',
      fact:['The watchword','Each day a wooden tablet, the tessera, carried the watchword from the tribune down through every unit, and had to come back to him marked by each, so he knew it had reached them all (Polybius).']});
    S({id:'quern',anim:'grind',min:20,hold:7,title:'Grind your grain at the hand mill',how:'at the quern by the cook fire',label:'Turning the top stone, feeding in wheat…',
      fact:['The grain ration','A legionary was issued about a kilo of wheat a day, not bread. Each tent-group of eight ground it on their own hand mill and baked it as flat bread or boiled it as porridge (puls).']})}
  if(e===1){S({id:'mass',anim:'kneel',req:1,min:25,hold:8,title:'Hear Mass at the field altar',how:'where the priest stands by the altar',label:'Kneeling, the priest says the Mass…',
      fact:['Before battle','Medieval armies confessed and heard Mass before a battle. At Agincourt in 1415 Henry V heard three Masses, and English archers knelt, kissed the ground and put a little earth in their mouths.']});
    S({id:'arm',anim:'rub',min:15,hold:6,title:'Help a man-at-arms into his harness',how:'at the armour stand by the pavilion',label:'Lacing the points, buckling the straps…',
      fact:['Arming','Plate armour was laced to an arming doublet by waxed cords called points. With a helper it took only a few minutes; a man alone could not do the back.']})}
  if(e===2||e===3){if(y<1808)S({id:'hair',anim:'groom',min:15,hold:6,title:'Queue and powder your hair',how:'at your tent, with your comrade',label:'Tallow, flour, the leather queue tied tight…',
      fact:['The queue','Soldiers wore their hair long, greased with tallow, powdered with flour and tied in a queue. Men did each other\'s. The British army abolished the queue in 1808, to great relief.']});
    if(y<1850)S({id:'pipeclay',anim:'rub',min:10,hold:5,title:'Pipeclay your cross-belts',how:'at your tent',label:'Rubbing the white clay into the buff leather…',
      fact:['Pipeclay','White buff-leather belts were kept white with pipeclay paste, and shoes black with blackball. Inspection expected both, even on campaign.']});
    if(y<1850)S({id:'flint',anim:'rub',min:5,hold:4,title:'Check your flint',how:'at the piled arms',label:'Knapping the edge, screwing it tight in the jaws…',
      fact:['The flint','A good gunflint gave twenty or thirty shots before it needed knapping or replacing. Every man carried spares, wrapped in leather or lead.']});
    else S({id:'coffee',anim:'grind',min:10,hold:5,title:'Grind your coffee ration',how:'at the cook fire',label:'Crushing the roasted beans…',
      fact:['Coffee','In the American Civil War the Union soldier was issued green coffee beans, which he roasted in his mess tin and crushed with a rifle butt. Diaries mention coffee more often than rifles, battles or Lincoln.']})}
  if(e===4){S({id:'standto',anim:'sentry',req:1,min:30,hold:8,title:'Stand to on the fire-step',how:'at the sandbagged fire-step',label:'Bayonet fixed, watching the wire in the grey light…',
      fact:['Stand-to','An hour before dawn every man in the line stood on the fire-step, rifle loaded and bayonet fixed, until full light: dawn was the favourite hour for an attack. "Stand down" came with the morning rum.']});
    S({id:'rum',anim:'drink',min:5,hold:3,title:n==='fr'?'Draw your wine ration':n==='de'?'Draw your coffee and schnapps':'Draw your rum ration',how:n==='fr'?'from the barrel by the sergeant':'from the jar by the sergeant',label:'A splash in your mug…',
      fact:n==='fr'?['Le pinard','The French poilu was issued wine, "pinard": a quarter litre a day in 1914, half a litre by 1916, more before an attack. Soldiers sang songs about it.']:n==='de'?['Coffee','German soldiers began the day with ersatz coffee from the field kitchen; schnapps was issued in the cold and before attacks.']:['SRD','The rum came up in stoneware jars marked SRD (Service Rum Diluted, or "Seldom Reaches Destination"). A sixteenth of a pint per man after stand-to.']});
    S({id:'feet',anim:'feet',req:n==='uk'?1:0,min:15,hold:6,title:'Foot inspection: dry socks and whale oil',how:'at your bunk',label:'Boots off, rubbing whale oil into your feet…',
      fact:['Trench foot','Standing for days in cold water rotted feet. From 1915 British officers inspected their men\'s feet daily; men rubbed each other\'s feet with whale oil and changed into dry socks, and a battalion with many cases was blamed for poor discipline.']});
    S({id:'lice',anim:'rub',min:10,hold:5,at:'late',title:'"Chatting": hunt the lice in your seams',how:'at your bunk',label:'Running a candle flame along the seams…',
      fact:['Lice','Almost every man at the front had lice ("chats"). Men ran a candle along shirt seams to crack the eggs. Lice spread trench fever, which put tens of thousands out of action.']})}
  if(e===5){S({id:'socks',anim:'feet',min:5,hold:4,title:'Change into dry socks',how:'at your bunk',label:'Wringing out the wet pair, tucking it inside your shirt to dry…',
      fact:['Dry socks','In the winter of 1944 the US Army lost about 45,000 men to trench foot. Sergeants checked that men changed socks daily, drying the spare pair against their bodies.']});
    if(n==='uk')S({id:'brew',anim:'cook',min:10,hold:5,title:'Brew up',how:'at the cook fire',label:'Water on the Tommy cooker, tea, sugar and tinned milk in…',
      fact:['The brew-up','British soldiers brewed tea at every halt. Tanks were fitted with boiling vessels after crews were caught outside brewing up.']})}
  if(e>=6&&viet()){S({id:'pill',anim:'drink',req:1,min:5,hold:3,title:'Take your malaria pill',how:'from the medic by the bunker',label:'Swallowing the big orange Monday pill…',
      fact:['Malaria','Malaria put more US soldiers out of action in Vietnam than enemy fire in some years. Men took a weekly chloroquine-primaquine pill (the "Monday pill") and, in many areas, a daily dapsone tablet.']});
    S({id:'burn',anim:'stir',min:20,hold:7,at:'late',title:'Latrine detail: burn the barrels',how:'at the burn barrels behind the latrine',label:'Diesel in, a match, stirring with a pole…',
      fact:['Burning detail','Latrines on bases sat over half oil drums. Each morning someone pulled them out, poured in diesel and burned the contents, stirring until it was gone. The smoke hung over every firebase.']});
    S({id:'boots',anim:'feet',min:5,hold:4,title:'Check your boots and feet',how:'at your bunk',label:'Shaking out the boots, checking for leeches…',
      fact:['Jungle boots','Wet paddies and jungle caused "immersion foot". The jungle boot had canvas sides and drain vents, and men were told to dry their feet whenever they could.']})}
  if(e>=6&&gwot()){S({id:'pcc',anim:'radio',req:1,min:15,hold:6,at:'late',title:'Pre-combat checks',how:'at the vehicles, with your team leader',label:'Radio check, batteries, night-vision, water, ammunition…',
      fact:['PCCs','Before any patrol the team leader checks every man: radio working, spare batteries, night-vision goggles, water, ammunition, first-aid kit. Missing kit is found here, not outside the wire.']});
    S({id:'tq',anim:'rub',min:3,hold:3,title:'Put your tourniquet where you can reach it',how:'at your bunk',label:'Strapping it to the same spot on your vest as everyone else…',
      fact:['The tourniquet','Combat tourniquets carried on every soldier, worn where either hand can reach them, are credited with saving hundreds of lives in Iraq and Afghanistan. Bleeding from limbs had been a leading cause of preventable death.']})}
  return L};

/* ---------------- what stands about the camp, and where each job is done ---------------- */
G.morningBuild=function(K,C,duty,R){const e=era(),y=yr(),n=nat();const T=G.things;
  const free=(x,z,r)=>{for(let k=0;k<14;k++){const xx=x+(k?(Math.random()-.5)*k*2.2:0),zz=z+(k?(Math.random()-.5)*k*2.2:0);if(!K.blocked(xx,zz,r))return[xx,zz]}return[x,z]};
  const H=(x,z)=>G.H(x,z);const has=id=>R.steps.some(s=>s.id===id);
  const at=(id,x,z,yy,verb)=>{if(!has(id))return;const s=R.steps.find(q=>q.id===id);K.thing({x,y:yy,z,r:1.8,kind:'job',duty:id,verb:verb||s.title.toLowerCase(),act:()=>duty(id)})};
  const fire=C.fire||{x:-4,z:4},sg=R.sg&&R.sg.unit?{x:R.sg.unit.x,z:R.sg.unit.z}:{x:-9,z:-6},bed=C.bed||{x:P.x,z:P.z},tent=C.tent?{x:C.tent.x,z:C.tent.z}:bed;
  const stone=K.mat(0x86827a,'stone'),wood=K.mat(0x6a4a2e,'wood'),dwood=K.mat(0x4a3420,'wood'),iron=K.mat(0x2a2a28,'metal'),cloth=K.mat(0xd8d0b8,'fabric'),sand=K.mat(0xa8936a,'burlap'),earth=K.mat(0x6a5a40,'stone');
  if(e===0){// the marching camp: a bank and a palisade of stakes along the road side; the standard; the hand mill
    {const g=K.grp(),z0=fire.z-34;for(let i=-10;i<=10;i++){const x=i*2.2,yy=H(x,z0);K.box(2.3,1.1,2.4,earth,g,x,yy+.4,z0);for(let k=-1;k<=1;k++){const s=K.box(.09,1.3,.09,wood,g,x+k*.7,yy+1.4,z0-.3);s.rotation.z=(k*.25)}}}
    {const q=free(sg.x+2.2,sg.z+.5,.6),g=K.grp(),yy=H(q[0],q[1]);K.box(.06,3.2,.06,wood,g,q[0],yy+1.6,q[1]);K.box(.5,.05,.05,wood,g,q[0],yy+2.9,q[1]);for(let i=0;i<5;i++){const d=A.cyl(.11,.11,.02,K.mat(0xb8913a,'metal'),g,q[0],yy+2.6-i*.3,q[1]+.04,14);d.rotation.x=PI/2}
      const hd=K.box(.12,.16,.03,K.mat(0xb8913a,'metal'),g,q[0],yy+3.3,q[1]);at('tessera',q[0],q[1]+.6,yy+1.2,'get the watchword at the standard')}
    {const q=free(fire.x+2.4,fire.z+1.6,.6),g=K.grp(),yy=H(q[0],q[1]);A.cyl(.26,.28,.12,stone,g,q[0],yy+.06,q[1],16);A.cyl(.25,.26,.1,stone,g,q[0],yy+.17,q[1],16);K.box(.03,.2,.03,wood,g,q[0]+.2,yy+.3,q[1]);
      K.box(.4,.25,.3,K.mat(0xc8a858,'burlap'),g,q[0]-.5,yy+.12,q[1]);at('quern',q[0],q[1],yy+.4,'grind your grain at the hand mill')}}
  if(e===1){// the field altar and the priest; an armour stand by a striped pavilion; banners
    {const q=free(sg.x-5,sg.z+2,1.2),g=K.grp(),yy=H(q[0],q[1]);K.box(1.4,.9,.6,dwood,g,q[0],yy+.45,q[1]);K.box(1.5,.02,.7,K.mat(0xf0ece0,'fabric'),g,q[0],yy+.91,q[1]);
      K.box(.03,.36,.03,K.mat(0xc8a24a,'metal'),g,q[0],yy+1.1,q[1]);K.box(.18,.03,.03,K.mat(0xc8a24a,'metal'),g,q[0],yy+1.2,q[1]);for(const s of[-.45,.45])A.cyl(.02,.02,.22,K.mat(0xeeeedd),g,q[0]+s,yy+1.03,q[1],6);
      try{const pr=K.person('chaplain',q[0],q[1]-.9,0,'stand',()=>duty('mass'));pr.verb='hear Mass';pr.duty='mass'}catch(er){}at('mass',q[0],q[1]-1.6,yy+.8,'kneel and hear Mass')}
    {const q=free(tent.x+3,tent.z-2,1),g=K.grp(),yy=H(q[0],q[1]);K.box(.06,1.5,.06,wood,g,q[0],yy+.75,q[1]);K.box(.5,.06,.06,wood,g,q[0],yy+1.35,q[1]);K.box(.42,.55,.26,K.mat(0x9aa0a8,'metal'),g,q[0],yy+1.1,q[1]);
      const hm=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),K.mat(0x9aa0a8,'metal'));hm.position.set(q[0],yy+1.6,q[1]);g.add(hm);at('arm',q[0],q[1]+.6,yy+1,'help a man-at-arms arm')}
    for(let i=0;i<3;i++){const q=free(-20+i*14,fire.z+14,.6),g=K.grp(),yy=H(q[0],q[1]);K.box(.05,4,.05,wood,g,q[0],yy+2,q[1]);const c=[0xb8221e,0x1e3c8c,0xd8b030][i];K.box(.02,.8,.6,K.mat(c,'fabric'),g,q[0],yy+3.5,q[1]+.32)}}
  if(e===2||e===3){// muskets piled in tripods; the drums; a coffee pot at the fire in the 1800s
    {const q=free(sg.x+4,sg.z-1,1.5),g=K.grp(),yy=H(q[0],q[1]);for(let p=0;p<3;p++){const cx=q[0]+p*1.3;for(let k=0;k<3;k++){const a=k/3*PI*2,m=K.box(.04,1.5,.04,K.mat(0x5a3a22,'wood'),g,cx+Math.cos(a)*.18,yy+.72,q[1]+Math.sin(a)*.18);m.rotation.z=-Math.cos(a)*.16;m.rotation.x=Math.sin(a)*.16}}
      at('flint',q[0]+1.3,q[1]+.6,yy+1,'check your flint at the piled arms')}
    {const q=free(sg.x-3,sg.z+.5,.8),g=K.grp(),yy=H(q[0],q[1]);for(let k=0;k<2;k++){A.cyl(.22,.22,.32,K.mat(k?0x1e3c8c:0xb8221e,'wood'),g,q[0]+k*.5,yy+.16,q[1],16);A.cyl(.23,.23,.03,K.mat(0xd8d0b8,'fabric'),g,q[0]+k*.5,yy+.33,q[1],16)}}
    if(has('coffee')){const g=K.grp(),yy=H(fire.x,fire.z);A.cyl(.08,.1,.22,K.mat(0x8a8a86,'metal'),g,fire.x+.5,yy+.5,fire.z+.4,10);at('coffee',fire.x+.9,fire.z+.9,yy+.6,'grind your coffee at the fire')}
    at('hair',tent.x+1.2,tent.z-1.6,H(tent.x,tent.z)+.9,'queue and powder your hair');at('pipeclay',tent.x-1.2,tent.z-1.6,H(tent.x,tent.z)+.9,'pipeclay your belts')}
  if(e===4){// a sandbagged fire-step and duckboards; the brazier; the rum jar by the sergeant
    {const z0=sg.z-14,g=K.grp();for(let i=-6;i<=6;i++){const x=sg.x+i*.62,yy=H(x,z0);for(let r=0;r<4;r++)K.box(.6,.24,.38,sand,g,x+(r%2)*.3,yy+.12+r*.24,z0);K.box(.6,.28,.5,wood,g,x,yy+.14,z0+.5)}
      at('standto',sg.x,z0+.9,H(sg.x,z0)+1.2,'stand to on the fire-step')}
    {const g=K.grp();for(let i=0;i<14;i++){const z=fire.z-4-i*1.1,yy=H(fire.x-2.5,z);for(let k=0;k<5;k++)K.box(.6,.04,.08,dwood,g,fire.x-2.5,yy+.06,z-.4+k*.2);for(const s of[-.27,.27])K.box(.06,.06,1,dwood,g,fire.x-2.5+s,yy+.03,z)}}
    {const q=free(fire.x+3,fire.z-1,.6),g=K.grp(),yy=H(q[0],q[1]);A.cyl(.2,.18,.5,iron,g,q[0],yy+.45,q[1],12);for(const a of[0,2.1,4.2])K.box(.03,.4,.03,iron,g,q[0]+Math.cos(a)*.15,yy+.2,q[1]+Math.sin(a)*.15);
      A.cyl(.17,.17,.04,new THREE.MeshBasicMaterial({color:0xff6a1a}),g,q[0],yy+.69,q[1],10);G.fires&&G.fires.push({x:q[0],y:yy+.7,z:q[1],r:.15,s:.25})}
    {const q=free(sg.x+1.4,sg.z+1,.4),g=K.grp(),yy=H(q[0],q[1]);A.cyl(.13,.15,.36,K.mat(n==='fr'?0x6a4a2e:0xb89a6a,'stone'),g,q[0],yy+.18,q[1],12);A.cyl(.05,.08,.1,K.mat(0x6a5a40),g,q[0],yy+.41,q[1],8);at('rum',q[0],q[1]+.5,yy+.5)}
    at('feet',bed.x+.6,bed.z+.7,H(bed.x,bed.z)+.5);at('lice',bed.x-.6,bed.z+.7,H(bed.x,bed.z)+.5)}
  if(e===5){// jerrycans and a field telephone
    {const q=free(fire.x+3,fire.z+2,.8),g=K.grp(),yy=H(q[0],q[1]);for(let k=0;k<6;k++){K.box(.165,.47,.34,K.mat(n==='de'?0x6a6a50:0x4d5538,'metal'),g,q[0]+(k%3)*.18,yy+.24+(k>=3?.47:0),q[1])}}
    {const q=free(sg.x+1.6,sg.z+.8,.4),g=K.grp(),yy=H(q[0],q[1]);K.box(.26,.16,.12,K.mat(0x4a4a3a),g,q[0],yy+.08,q[1]);K.box(.18,.04,.04,K.mat(0x1a1a1a),g,q[0],yy+.2,q[1])}
    at('socks',bed.x+.6,bed.z+.7,H(bed.x,bed.z)+.5);if(has('brew'))at('brew',fire.x+1,fire.z+1,H(fire.x,fire.z)+.6)}
  if(e>=6&&viet()){// a sandbagged bunker, the burn barrels with their smoke, the medic
    {const q=free(sg.x+6,sg.z+2,3),g=K.grp(),yy=H(q[0],q[1]);for(let r=0;r<5;r++)for(let i=0;i<6;i++)K.box(.6,.24,.38,sand,g,q[0]-1.5+i*.6+(r%2)*.3,yy+.12+r*.24,q[1]);K.box(3.8,.12,2.4,K.mat(0x5a5040,'metal'),g,q[0],yy+1.3,q[1]+1)}
    {const q=free(fire.x+26,fire.z+18,1.2),g=K.grp(),yy=H(q[0],q[1]);for(let k=0;k<3;k++){A.cyl(.29,.29,.45,K.mat(0x3a3a30,'metal'),g,q[0]+k*.75,yy+.22,q[1],14)}R.burnAt={x:q[0]+.75,y:yy+.6,z:q[1]};at('burn',q[0]+.75,q[1]+.8,yy+.6)}
    {try{const q=free(sg.x+3,sg.z+2.5,.6),m=K.person('comrade',q[0],q[1],PI,'stand',()=>duty('pill'));m.verb='take your malaria pill from the medic';m.duty='pill'}catch(er){}}
    at('boots',bed.x+.6,bed.z+.7,H(bed.x,bed.z)+.5)}
  if(e>=6&&gwot()){// HESCO walls, a container, a generator
    {const z0=fire.z+32,g=K.grp();for(let i=-8;i<=8;i++){const x=i*1.06,yy=H(x,z0);K.box(1.05,2.1,1.05,K.mat(0xb8a27a,'burlap'),g,x,yy+1.05,z0);for(const s of[-1,1])K.box(1.06,2.12,.02,K.mat(0x7a7a72,'metal',{r:.6}),g,x,yy+1.06,z0+s*.53)}}
    {const q=free(sg.x+8,sg.z+4,3),g=K.grp(),yy=H(q[0],q[1]);K.box(2.44,2.59,6.06,K.mat(0x8a6a48,'metal'),g,q[0],yy+1.3,q[1]);for(let i=0;i<14;i++)K.box(.03,2.4,.06,K.mat(0x7a5c3e,'metal'),g,q[0]+1.23,yy+1.3,q[1]-2.8+i*.43)}
    {const q=free(sg.x-6,sg.z+3,1.2),g=K.grp(),yy=H(q[0],q[1]);K.box(1.6,1.1,.9,K.mat(0x4d5538,'metal'),g,q[0],yy+.55,q[1]);K.box(.08,.5,.08,iron,g,q[0]+.6,yy+1.35,q[1]);R.gen={x:q[0],y:yy+1,z:q[1]}}
    {const rd=C.ride;if(rd)at('pcc',rd.x-1.8,rd.z+1.5,rd.y+1,'do pre-combat checks with your team leader');at('tq',bed.x+.6,bed.z+.7,H(bed.x,bed.z)+.5)}}
};
// a little life in the camp: the burn barrels smoke, the generator hums
let tk=0;const _up=G.updatePlayer;G.updatePlayer=function(dt){_up(dt);if((tk-=dt)>0)return;tk=.35;try{const R=G.routine&&G.routine.R&&G.routine.R();if(!R)return;
  if(R.burnAt&&G.smoke)G.smoke(R.burnAt.x+(Math.random()-.5),R.burnAt.y,R.burnAt.z,{s:.5,s1:2.6,life:6,a:.35,c:.22,vy:.9})}catch(e){}};

/* ---------------- what takes you up to the front ---------------- */
G.rideKindFor=function(e){const y=yr(),n=nat();if(e<=2)return'march';if(e===3)return y>=1850?'wagon':'march';
  if(e===4)return n==='uk'&&y>=1914&&y<=1918?'bus':'truck';if(e===5)return'truck';
  if(viet()&&n==='us')return'huey';if(gwot()&&(n==='us'||n==='uk')&&y>=2007)return'mrap';return'truck'};
G.rideName={bus:'the bus',huey:'the helicopter',mrap:'the MRAP'};
G.rideFact={
 bus:['The London buses','In 1914 hundreds of London motor buses, many still in red livery with their advertisements, were sent to France with their drivers to carry troops up to the line. Later they were painted khaki and their windows boarded over. Over a thousand served.'],
 huey:['The Huey','The UH-1 "Huey" made the air assault the US Army\'s way of war in Vietnam. A troop-carrying "slick" took seven to ten men, who sat on the floor with the doors open and their legs over the side; door gunners with M60s covered the landing zone. Over 7,000 served in the war.'],
 mrap:['The MRAP','From 2007 the US rushed more than 10,000 Mine-Resistant Ambush Protected vehicles to Iraq in about a year. Their V-shaped hulls throw a roadside bomb\'s blast outward, away from the men inside, and deaths from such bombs fell sharply.'],
 march0:['On the march','A legion marched about 30 km (20 Roman miles) in five hours at the regular pace, every man carrying around 30 kg of kit on a pole across his shoulder. Soldiers were nicknamed "Marius\' mules".'],
 march1:['On the march','Medieval armies moved at walking pace, rarely more than 15 to 25 km a day, slowed by their baggage carts, herds and camp followers.'],
 march2:['On the march','Infantry marched in step to the drum. British regulations of 1792 set the ordinary pace at 75 paces a minute and the quick at 108; Napoleon\'s men were famous for marching 25 km a day and more on campaign.']};
// the models: each sets the seats, the boarding point and the floor
G.rideModel=function(kind,g,e){const K=G.lifeWorld.kit,M=(c,t,o)=>K.mat(c,t,o),B=(w,h,d,m,x,y,z)=>K.box(w,h,d,m,g,x,y,z);
  const rub=M(0x161616,null,{r:.95}),dk=M(0x1a1a1a),gl=new THREE.MeshStandardMaterial({color:0x7a8a90,metalness:.2,roughness:.1,transparent:true,opacity:.35});
  g.wheels=[];const wheel=(x,z,r,w,m)=>{const o=A.cyl(r,r,w,m||rub,g,x,r,z,16);o.rotation.z=PI/2;g.wheels.push(o);return o};
  if(kind==='bus'){// a B-type omnibus: bonnet and open driver's seat at the front, a lower saloon with benches along the sides, an open top deck with garden seats, the open rear platform and stair
    const red=yr()<=1915,body=M(red?0x9a1e1a:0x5a5a3c,'metal'),cream=M(red?0xd8ccae:0x5a5a3c,'metal'),wd=M(0x6a4a2e,'wood'),FL=.78,Z0=-1.5,Z1=3.4;
    B(1.3,.7,1.3,body,0,1.05,-2.3);B(1.1,.8,.08,dk,0,1.05,-2.98);for(let i=0;i<8;i++)B(1.0,.04,.02,M(0x8a8a86,'metal'),0,.75+i*.09,-3.0);   // bonnet, radiator
    wheel(-.85,-2.4,.45,.14,M(0x3a2a1a,'wood'));wheel(.85,-2.4,.45,.14,M(0x3a2a1a,'wood'));for(const s of[-1,1]){wheel(s*.82,2.3,.5,.16,M(0x3a2a1a,'wood'));wheel(s*1.0,2.3,.5,.14,M(0x3a2a1a,'wood'))}
    B(2.1,.12,Z1-Z0+.4,dk,0,FL-.06,(Z0+Z1)/2);                                     // floor
    for(const s of[-1,1]){B(.05,1.0,Z1-Z0,body,s*1.05,FL+.5,(Z0+Z1)/2);B(.05,.15,Z1-Z0,cream,s*1.05,FL+1.12,(Z0+Z1)/2);
      for(let i=0;i<5;i++){const z=Z0+.5+i*.95;if(red)B(.03,.6,.8,gl,s*1.06,FL+1.5,z);else B(.04,.6,.8,M(0x4a3a24,'wood'),s*1.07,FL+1.5,z)}  // windows (boarded once khaki)
      B(.05,.3,Z1-Z0,body,s*1.05,FL+1.95,(Z0+Z1)/2)}
    B(2.1,1.9,.06,body,0,FL+.95,Z0);B(2.14,.06,Z1-Z0+.6,cream,0,FL+2.1,(Z0+Z1)/2+.2);                // front wall, upper floor
    for(const s of[-1,1]){B(.04,.9,Z1-Z0+.6,M(0x2a2a28,'metal'),s*1.06,FL+2.55,(Z0+Z1)/2+.2)}            // top-deck rails
    for(let i=0;i<6;i++){const z=Z0+.4+i*.75;for(const s of[-1,1])B(.85,.08,.36,wd,s*.48,FL+2.55,z)}        // garden seats up top
    if(!red)B(2.12,.42,Z1-Z0+.6,M(0x5a5a3c,'fabric'),0,FL+2.4,(Z0+Z1)/2+.2);
    else for(const s of[-1,1])B(.02,.35,2.6,M(0xe8d8a0,'fabric'),s*1.08,FL+2.35,(Z0+Z1)/2);               // advertisement boards
    for(let k=0;k<6;k++)B(.5,.06,.25,wd,.6,FL+.15+k*.36,Z1+.35+k*.05).rotation.y=-k*.3;                  // the stair up the back
    B(2.0,.08,.8,dk,0,FL-.02,Z1+.4);B(.05,2.0,.05,M(0x8a8a86,'metal'),-.6,FL+1,Z1+.75);                       // platform and its pole
    B(.5,.1,.5,wd,.4,1.55,-1.3);B(.5,.5,.06,wd,.4,1.8,-1.05);A.cyl(.2,.2,.03,dk,g,.4,1.75,-1.65,12).rotation.x=1.2;   // open driver's seat and wheel
    g.seats=[];for(const s of[-1,1]){B(.4,.06,Z1-Z0-.3,M(0x4a3420,'fabric'),s*.82,FL+.42,(Z0+Z1)/2);for(let k=0;k<5;k++)g.seats.push({x:s*.8,z:Z0+.4+k*.85,yaw:-s*PI/2,side:s})}
    g.FL=FL;g.board={x:0,z:Z1+1};g.seat={x:.8,y:FL+.64,z:Z1-.5,yaw:-PI/2};g.seats=g.seats.filter(q=>!(q.side===1&&q.z>Z1-.9));g.driver={x:.4,z:-1.3,y:1.15,yaw:PI}}
  else if(kind==='huey'){// a UH-1 slick: cabin with both doors slid open, cockpit with its bubble windows, the tail boom and fin, skids, the two-bladed rotor, door guns
    const od=M(0x464a36,'metal',{r:.8}),od2=M(0x3a3e2e,'metal',{r:.8}),FL=.7;
    B(2.4,1.5,2.8,od,0,FL+.75,.2);B(2.3,.1,3.0,dk,0,FL-.04,.2);                                       // cabin shell, floor
    for(const s of[-1,1]){B(.06,1.5,.25,od,s*1.2,FL+.75,-1.15);B(.06,1.5,.25,od,s*1.2,FL+.75,1.55);B(.08,1.5,1.0,od2,s*1.3,FL+.75,2.1)}   // door posts; slid-back doors
    B(2.4,.06,2.8,od,0,FL+1.52,.2);B(2.2,1.1,1.8,od,0,FL+.55,-2.0);                                  // cabin roof; cockpit
    {const nose=new THREE.Mesh(new THREE.SphereGeometry(1.1,14,10,0,PI*2,0,PI/2),gl);nose.rotation.x=-PI/2;nose.scale.set(1,1,.8);nose.position.set(0,FL+.6,-2.85);g.add(nose)}
    B(1.4,.6,2.0,od,0,FL+1.85,.6);                                                                    // engine and transmission housing
    {const bm=A.cyl(.25,.45,7.2,od,g,0,FL+1.2,5.2,12);bm.rotation.x=PI/2}B(.06,1.6,1.0,od,0,FL+1.8,8.6);B(1.2,.06,.4,od,0,FL+1.25,7.2);  // tail boom, fin, stabiliser
    {const tr=new THREE.Group();tr.position.set(-.12,FL+2.2,8.8);g.add(tr);B;const b=K.box(.03,2.6,.2,dk,tr,0,0,0);g.trotor=tr}
    for(const s of[-1,1]){const sk=A.cyl(.04,.04,4.4,M(0x2a2a28,'metal'),g,s*1.25,.08,0,8);sk.rotation.x=PI/2;for(const z of[-1.0,1.3]){const st=K.box(.05,.66,.05,M(0x2a2a28,'metal'),g,s*1.15,.38,z);st.rotation.z=-s*.25}}
    {const r=new THREE.Group();r.position.set(0,FL+2.55,.4);g.add(r);A.cyl(.08,.08,.5,dk,r,0,-.2,0,8);K.box(14.6,.05,.53,dk,r,0,.05,0);g.rotor=r}
    for(const s of[-1,1]){const gun=K.box(.05,.08,1.0,dk,g,s*1.12,FL+1.0,1.2);gun.rotation.y=s*.3;K.box(.04,.5,.04,dk,g,s*1.12,FL+.7,1.35)}
    g.seats=[];for(const s of[-1,1])for(let k=0;k<3;k++)g.seats.push({x:s*.95,z:-.7+k*.75,y:FL-.42,yaw:s*PI/2,side:s});
    g.FL=FL;g.board={x:1.9,z:.2};g.seat={x:.95,y:FL+.35,z:.75,yaw:PI/2};g.seats=g.seats.filter(q=>!(q.side===1&&q.z>.7));g.driver={x:.55,z:-2.1,y:FL,yaw:PI};g.heli=1}
  else if(kind==='mrap'){// a MaxxPro-type MRAP: the V-hull, a high armoured body with small thick windows, a roof turret with its gun shield, the rear door and step
    const tan=M(0xb09a72,'metal',{r:.75}),tan2=M(0x9a865e,'metal',{r:.75}),FL=1.35,Z0=-.6,Z1=2.8;
    for(const s of[-1,1]){wheel(s*1.1,-2.0,.6,.42);wheel(s*1.1,2.0,.6,.42)}
    {const v=K.box(1.4,.5,5.6,tan2,g,0,.95,0);v.scale.x=1}for(const s of[-1,1]){const h=K.box(.8,.5,5.6,tan2,g,s*.55,1.05,0);h.rotation.z=s*.55}   // the V
    B(2.5,1.9,Z1-Z0,tan,0,FL+.95,(Z0+Z1)/2);B(2.4,1.3,1.8,tan,0,FL+.45,-1.6);B(2.4,.8,.9,tan,0,1.5,-2.85);        // body, cab, bonnet
    for(const s of[-1,1]){for(let i=0;i<2;i++)B(.03,.35,.45,gl,s*1.26,FL+1.35,.2+i*1.2);B(.03,.45,.7,gl,s*1.21,FL+.75,-1.6)}B(1.8,.5,.03,gl,0,FL+.8,-2.51);
    {const t=new THREE.Group();t.position.set(0,FL+1.95,.9);g.add(t);A.cyl(.55,.55,.25,tan,t,0,.12,0,14);for(const a of[-.8,0,.8]){const p=K.box(.6,.55,.04,tan,t,Math.sin(a)*.6,.5,-Math.cos(a)*.6);p.rotation.y=-a}K.box(.05,.06,.9,dk,t,0,.45,-.5)}
    B(1.2,1.7,.12,tan2,.4,FL+.9,Z1+.04);for(let k=0;k<3;k++)B(.5,.04,.2,dk,.4,.45+k*.3,Z1+.35);                    // rear door, step ladder
    B(2.2,.06,Z1-Z0,dk,0,FL,(Z0+Z1)/2);g.seats=[];for(const s of[-1,1]){B(.45,.08,Z1-Z0-.4,M(0x2a2a26,'fabric'),s*.85,FL+.45,(Z0+Z1)/2);for(let k=0;k<3;k++)g.seats.push({x:s*.82,z:Z0+.4+k*.85,yaw:-s*PI/2,side:s})}
    g.FL=FL;g.board={x:.4,z:Z1+1};g.seat={x:.82,y:FL+.66,z:Z1-.5,yaw:-PI/2};g.seats=g.seats.filter(q=>!(q.side===1&&q.z>Z1-.9));g.driver={x:-.5,z:-1.7,y:FL-.1,yaw:PI}}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true})};
})();
