/* No Man's Land — a fuller countryside around every battle, and things in it to use.
   1. Scenery: each battle's ground gets flanks and a hinterland of its own, seeded by its name and fitted to its terrain: a stream
      with a ford or bridge running back on one flank, low hills, woods, a farm hamlet, a pond or marsh. All of it stays clear of
      the ground the battle is fought over, and nothing is added where the real geography already says what was there.
   2. Things to use on the field: water to drink and fill your canteen; packs left by the fallen to search; at your post a field
      telephone or radio to call down artillery and field glasses or a telescope to look through; livestock grazing out on the
      flanks that bolt from gunfire, and birds that lift off it. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>{let a=seed||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* ---------------- 1. scenery ---------------- */
function scenery(b,geo,warT){const R=rng(hash(b.n||'x')),r=(a,c)=>a+R()*(c-a),side=()=>R()<.5?-1:1,t=b.t||warT||'grass',g=[];
  const dry=/desert|sand|veld|steppe/.test(t),snow=t==='snow',wet=/mud|moor|jungle|forest|grass|hills/.test(t);
  const has=re=>re.test(geo||''),sea=has(/(^|\|)\s*sea\b/),mtnL=has(/mtn -1|pass/),mtnR=has(/mtn 1|pass/);
  const tSide=side(),rSide=-tSide;   // the hamlet on one flank, the water on the other
  // a stream running back from the enemy's side to yours, with a ford, or a bridge once there were roads to need one
  if(!has(/\briver/)&&!(sea)&&!dry&&R()<.7){const x=rSide*r(190,250),w=r(5,10).toFixed(1);if(!(rSide<0?mtnL:mtnR))g.push(`riverx ${x.toFixed(0)} ${w} ${(b.y||0)>=1000&&R()<.6?'bridge':'ford'} ${r(-60,20).toFixed(0)}`)}
  else if(dry&&R()<.35){g.push(`marsh ${(rSide*r(200,260)).toFixed(0)} ${r(-260,-140).toFixed(0)} ${r(16,26).toFixed(0)}`)}   // an oasis or a wadi pool
  // low hills out on the flanks
  const nh=1+Math.floor(R()*3);for(let i=0;i<nh;i++){const s=side();if(s<0?mtnL:mtnR)continue;g.push(`hill ${(s*r(160,300)).toFixed(0)} ${r(-300,40).toFixed(0)} ${r(28,60).toFixed(0)} ${r(5,dry?12:16).toFixed(0)}`)}
  // woods
  if(!dry&&!snow||t==='snow'&&R()<.5){const nw=t==='forest'||t==='jungle'?3:1+Math.floor(R()*2);for(let i=0;i<nw;i++)g.push(`woods ${(side()*r(140,290)).toFixed(0)} ${r(-300,30).toFixed(0)} ${r(22,40).toFixed(0)}`)}
  // a farm hamlet
  if(!has(/\btown\b/)&&R()<.7){g.push(`town ${(tSide*r(170,240)).toFixed(0)} ${r(-220,10).toFixed(0)} ${3+Math.floor(R()*3)}`)}
  // a pond or a marsh in the hinterland
  if(wet&&!has(/\blake|marsh/)&&R()<.45)g.push(`${R()<.5?'lake':'marsh'} ${(side()*r(170,280)).toFixed(0)} ${r(-320,-200).toFixed(0)} ${r(18,32).toFixed(0)}`);
  return g.join('|')}
/* ---------------- 2. things on the field ---------------- */
const era=()=>G.war?G.war.era:4,year=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
const note=(id,t,x)=>{try{window.NMLLEARN&&window.NMLLEARN.read('land:'+id,t,x)}catch(e){}};
const say=(a,b)=>G.banner&&G.banner(a,b);
let B=null,mine=[],herd=[],birds=null,look=null;
function thing(o){o.r=o.r||1.8;o.field=1;G.things.push(o);mine.push(o);return o}
function clear(){post=0;G.things=(G.things||[]).filter(t=>!t.field);mine=[];herd=[];birds=null;look=null}
const onLand=(x,z)=>G.H(x,z)>G.SEA+.45&&!(G.coast&&G.coast(x,z)>.75);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:o.r!=null?o.r:.9,metalness:o.m||0});
const box=(w,h,d,m,par,x,y,z)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);e.position.set(x,y,z);e.castShadow=true;par.add(e);return e};
function put(g,x,z,rot){g.position.set(x,G.H(x,z),z);g.rotation.y=rot||0;G.world.add(g);return g}
// --- water
const WATER=[
 [0,'Water on campaign','Roman soldiers drank posca, sour wine cut with water, partly because the vinegar made doubtful water safer.'],
 [1,'Water on campaign','Medieval armies drank ale and wine where they could: water from a camp\'s stream soon carried disease.'],
 [2,'Water on campaign','Disease killed far more soldiers than battle in this age; dysentery from fouled water emptied whole regiments.'],
 [4,'Water on campaign','In 1914–18 water was carried up in petrol cans and treated with chloride of lime; men still drank from shell holes when desperate.'],
 [5,'Water on campaign','Second World War soldiers dropped halazone or iodine tablets in their canteens and waited half an hour before drinking.'],
 [6,'Water on campaign','Modern troops use filters and purification tablets; in the heat a soldier may need over ten litres of water a day.']];
const pickE=(L)=>{let best=L[0];for(const x of L)if(x[0]<=era())best=x;return best};
function water(x,z){thing({x,y:G.H(x,z)+.4,z,r:2.6,kind:'water',verb:'drink and fill your canteen',anim:'drink',snd:'pour',act:()=>{P.stam=100;P.thirst=0;const f=pickE(WATER);say('You drink',f[2]);note('water',f[1],f[2])}})}
// --- packs left by the fallen
const LETTERS=[
 [0,'"...the centurion says we will winter at the fort. Send the cloak if you can, and tell mother the pay came."'],
 [1,'"...pray for me at the feast of St Martin. The lord has not paid us since the harvest."'],
 [2,'"...we have marched every day this month. My shoes are worn through. Kiss the children for me."'],
 [3,'"...the boys say it will be over by spring. Your last letter took three weeks to find me."'],
 [4,'"...don\'t worry about me, the food is all right and the lads are a good crowd. Write soon. All my love."'],
 [5,'"...we have seen a lot of country since I last wrote. I can\'t say where. Keep the porch light on for me."'],
 [6,'"...the internet is down again so I\'m writing this the old way. Only a few more weeks of this tour."']];
function pack(x,z,i){const g=new THREE.Group(),m=M(era()>=4?0x5a5a40:0x6a5034);box(.42,.3,.24,m,g,0,.15,0);const roll=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.5,8),M(0x4a4a3a));roll.rotation.z=Math.PI/2;roll.position.set(0,.34,0);g.add(roll);put(g,x,z,i);
  thing({x,y:G.H(x,z)+.3,z,r:1.8,kind:'kit',verb:'search the pack',botUse:()=>{if(g.userData.done)return false;g.userData.done=1;roll.visible=false;return true},anim:'pickup',snd:'rustle',spent:()=>g.userData.done,act:()=>{if(g.userData.done){say('Already searched','Nothing more in it.');return}g.userData.done=1;roll.visible=false;
    const W=NMLDATA.WEAPONS[G.pw&&G.pw()]||{},k=Math.floor(Math.random()*4);
    if(k===0&&W.mag&&W.type!=='bow'){const n=Math.max(W.mag,era()<=3?10:W.mag*2);P.res=(P.res||0)+n;say('Ammunition','You take '+n+' rounds. Soldiers stripped the dead of ammunition: nothing on a battlefield was scarcer.')}
    else if(k===1&&era()>=3){P.band=(P.band||0)+1;say('A field dressing','Every soldier carried one, sewn into his tunic or in a pouch, to be used on him by whoever found him.')}
    else if(k===2){P.stam=100;say('Food',era()===0?'Hard wheat biscuit and a lump of cheese, wrapped in a cloth. You eat it standing up.':era()<=2?'A heel of dark bread and an onion. You eat it standing up.':era()===3?'A square of hardtack and a strip of salt pork. You eat it standing up.':'Biscuits and something in a tin. You eat it standing up.')}
    else{const L=pickE(LETTERS);say('A letter',L[1]+' It is not signed.');note('letter','Letters on the field','Soldiers carried letters from home, and unfinished letters of their own; comrades often collected them from the dead to send on.')}}})}
// --- field telephone / radio: call fire on where you are looking
let fireCd=0;
function phone(x,z){const g=new THREE.Group();if(era()===4){box(.22,.18,.28,M(0x3a2a1a),g,0,.09,0);box(.04,.04,.2,M(0x111111),g,0,.2,0)}else{box(.28,.36,.14,M(0x4a5038),g,0,.18,0);const a=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,1.1,4),M(0x222222));a.position.set(.1,.9,0);g.add(a)}put(g,x,z,0);
  const nm=era()===4?'field telephone':'radio';
  thing({x,y:G.H(x,z)+.3,z,r:1.9,kind:'radio',verb:'call artillery on where you are looking ('+nm+')',anim:'radio',snd:'click',act:()=>{
    if(fireCd>0){say('The battery is busy','Next fire mission in '+Math.ceil(fireCd)+' s.');return}
    const d=new THREE.Vector3(0,0,-1).applyQuaternion(G.cam.quaternion),o=G.cam.position;let hit=null;for(let s=20;s<700;s+=4){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<=G.H(x,z)){hit={x,z,s};break}}
    if(!hit){say('No target','Look at the ground you want shelled.');return}if(hit.s<80){say('Too close','"Danger close": the battery will not fire this near you without an officer\'s order.');return}
    fireCd=75;const fl=era()===4?18:era()===5?12:7,del=era()===4?14:era()===5?9:6;for(let i=0;i<6;i++)G.shell(hit.x+(Math.random()-.5)*fl*2,hit.z+(Math.random()-.5)*fl*2,del+i*1.3,era()>=6?1.2:1);
    say('Fire mission','Rounds on the way in about '+del+' s, landing within '+fl+' m.');note('arty',era()===4?'Calling the guns':'Calling for fire',era()===4?'Forward observers ran telephone wire back to the batteries; shellfire kept cutting it, and then runners carried the message by hand.':era()===5?'By 1944 a forward observer with a radio could bring a whole battalion of guns down on a map reference in minutes.':'Modern fire missions give a grid, a description and the method of fire; GPS shells can land within a few metres.')}})}
// --- field glasses
function glasses(x,z){const g=new THREE.Group();box(.12,.06,.16,M(0x1a1a1a,{r:.4}),g,0,.75,0);const leg=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.75,5),M(0x5a4a30));leg.position.y=.37;g.add(leg);put(g,x,z,0);
  const nm=era()<=2?'telescope':'field glasses';
  thing({x,y:G.H(x,z)+.8,z,r:1.8,kind:'map',anim:null,verb:'look through the '+nm,snd:'click',act:()=>{look={x:P.x,z:P.z,fov:era()<=2?14:era()===3?22:12};say('Looking through the '+nm,'Move or press '+(G.keyName?G.keyName('leanR'):'E')+' to put them down.');note('glass','Seeing the enemy',era()<=2?'A spyglass gave a commander perhaps ten times magnification, enough to read regimental colours across a valley.':'Field glasses of 6 to 8 times magnification were carried by officers, NCOs and observers; snipers watched for their glint.')}})}
// --- livestock
function animal(x,z,kind){const g=new THREE.Group(),c=kind==='cow'?[0x5a3a28,0xe8e0d0,0x2a2420][Math.floor(Math.random()*3)]:kind==='goat'?0x7a5a3a:0xe4ddd0,m=M(c);
  const L=kind==='cow'?1:.6,body=box(.5*L*1.4,.5*L,1.2*L,m,g,0,.75*L,0),head=box(.3*L,.32*L,.4*L,M(kind==='sheep'?0x2a2420:c),g,0,.95*L,.7*L);const legs=[];
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const lg=new THREE.Group();lg.position.set(a*.22*L,.55*L,b*.4*L);box(.1*L,.55*L,.1*L,M(0x2a2420),lg,0,-.27*L,0);g.add(lg);legs.push(lg)}
  put(g,x,z,Math.random()*6.28);const a={g,head,legs,x,z,hx:x,hz:z,yaw:g.rotation.y,sp:0,fear:0,t:Math.random()*9,kind,L};herd.push(a);
  thing({unit:null,x,y:0,z,r:2,kind:'horse',anim:'pat',verb:'pat the '+kind,snd:'rustle',get_:a,act:()=>{const f=era()<=1?'Armies lived off the land: foraging parties drove off farmers\' flocks and herds to feed the soldiers.':era()<=3?'Armies requisitioned livestock as they marched; a herd might follow an army as its walking larder.':'Farms near the front lines were abandoned in a hurry; their animals wandered loose between the armies.';say('The '+kind+' lets you',f);note('stock','Animals in war',f)}})}
function herdTick(dt){for(const a of herd){a.t+=dt;const th=mine.find(t=>t.get_===a);
    if(a.fear>0){a.fear-=dt;a.sp+=(5.5*a.L-a.sp)*Math.min(1,dt*3)}else{if(Math.random()<dt*.15)a.yaw+=(Math.random()-.5)*1.6;const hd=Math.hypot(a.x-a.hx,a.z-a.hz);if(hd>25)a.yaw=Math.atan2(a.hx-a.x,a.hz-a.z);a.sp+=((Math.sin(a.t*.3)>.4?.6:0)-a.sp)*Math.min(1,dt*2)}
    const nx=a.x+Math.sin(a.yaw)*a.sp*dt,nz=a.z+Math.cos(a.yaw)*a.sp*dt;if(onLand(nx,nz)&&!(G.blocked&&G.blocked(nx,nz,.6))){a.x=nx;a.z=nz}else a.yaw+=2;
    a.g.position.set(a.x,G.H(a.x,a.z),a.z);a.g.rotation.y=a.yaw;const sw=Math.sin(a.t*a.sp*3)*Math.min(.6,a.sp*.25);a.legs.forEach((l,i)=>l.rotation.x=(i%3?1:-1)*sw);
    a.head.position.y=(a.sp<.2&&Math.sin(a.t*.7)>0?.55:.95)*a.L;if(th){th.x=a.x;th.z=a.z;th.y=G.H(a.x,a.z)+.8}}}
function scare(x,z,R){for(const a of herd){const d=Math.hypot(a.x-x,a.z-z);if(d<R){a.fear=5+Math.random()*3;a.yaw=Math.atan2(a.x-x,a.z-z)+(Math.random()-.5)*.6}}
  if(birds&&Math.hypot(birds.x-x,birds.z-z)<R*1.6)birds.up=Math.max(birds.up,8)}
// --- birds: a flock feeding on a field that lifts and wheels at gunfire, and settles again
function flock(x,z){const n=18,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([-.18,0,0,.18,0,0,0,0,.12],3));
  const im=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.DoubleSide}),n);G.world.add(im);
  birds={im,n,x,z,up:0,t:0,b:[...Array(n)].map(()=>({a:Math.random()*6.28,r:2+Math.random()*6,h:0,ph:Math.random()*6.28}))}}
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1);
function birdTick(dt){const F=birds;if(!F)return;F.t+=dt;F.up=Math.max(0,F.up-dt);const gy=G.H(F.x,F.z);
  F.b.forEach((b,i)=>{const air=F.up>0;b.h+=((air?18+Math.sin(b.ph)*6:0)-b.h)*Math.min(1,dt*(air?1.2:.35));b.a+=dt*(air?.6+.1*Math.sin(b.ph):.02);const rr=air?b.r*4+10:b.r;
    _v.set(F.x+Math.cos(b.a+b.ph)*rr,gy+.1+b.h,F.z+Math.sin(b.a+b.ph)*rr);_e.set(0,-b.a,b.h>1?Math.sin(F.t*14+b.ph)*.7:0);_q.setFromEuler(_e);_m4.compose(_v,_q,_s);F.im.setMatrixAt(i,_m4)});F.im.instanceMatrix.needsUpdate=true}
/* ---------------- placing it all when a battle starts ---------------- */
function setup(){clear();const L=G.landL&&G.landL();if(!L||!G.world)return;const R=rng(hash((G.war&&(G.war.bn||G.war.n))||'x')+7),r=(a,c)=>a+R()*(c-a);
  // water: along each stream or river, at the edge of each lake or marsh
  for(const f of L.geo||[]){if(f.k==='river'||f.k==='riverx'){for(let i=0;i<4;i++){const along=r(-200,120),c=f.p+Math.sin(along*.013+f.ph)*f.wob,off=f.w/2+5.5;for(const s of[-1,1]){const[x,z]=f.k==='river'?[along,c+s*off]:[c+s*off,along];if(onLand(x,z)){water(x,z);break}}}}
    else if(f.k==='lake'||f.k==='marsh'){for(let a=0;a<6.28;a+=.4){const x=f.x+Math.cos(a)*(f.r+9),z=f.z+Math.sin(a)*(f.r+9);if(onLand(x,z)){water(x,z);break}}}}
  // a well in each village
  for(const p of L.gp||[])if(p.k==='town'){const x=p.n[0]+4,z=p.n[1]+3;if(!onLand(x,z))continue;const g=new THREE.Group(),st=M(0x8a8478);const ring=new THREE.Mesh(new THREE.CylinderGeometry(.8,.85,.8,12,1,true),st);ring.material.side=THREE.DoubleSide;ring.position.y=.4;g.add(ring);box(.08,1.6,.08,M(0x5a4030),g,-.75,.8,0);box(.08,1.6,.08,M(0x5a4030),g,.75,.8,0);box(1.7,.08,.08,M(0x5a4030),g,0,1.6,0);put(g,x,z,0);water(x+1.2,z)}
  // packs in the field and behind the lines
  for(let i=0,n=0;i<40&&n<12;i++){const x=r(-150,150),z=r(-160,70);if(!onLand(x,z)||(G.blocked&&G.blocked(x,z,.8)))continue;pack(x,z,R()*6.28);n++}
  // at your post
  post=1;
  // livestock out on the flanks, birds on a field
  const t=G.war&&G.war.t||'grass';if(t!=='snow'){const kind=/desert|sand|mountain|steppe/.test(t)?'goat':R()<.5?'sheep':'cow';for(let h=0;h<2;h++){const sx=(R()<.5?-1:1)*r(140,230),sz=r(-200,40);if(!onLand(sx,sz))continue;const n=kind==='cow'?4:7;for(let i=0;i<n;i++){const x=sx+r(-10,10),z=sz+r(-10,10);if(onLand(x,z))animal(x,z,kind)}}}
  {for(let i=0;i<10;i++){const x=(R()<.5?-1:1)*r(90,200),z=r(-180,40);if(onLand(x,z)){flock(x,z);break}}}}
let post=0;
function postTick(){if(!post||!P.alive||P.ride||P.seatV||P.chute||P.swim||G.fpAnim&&G.fpAnim.busy())return;post=0;const s=Math.sin(P.yaw),c=Math.cos(P.yaw),side=(k,f)=>[P.x+c*k-s*f,P.z-s*k-c*f];
  if(era()>=4){const[x,z]=side(1.6,-.6);phone(x,z)}if(era()>=2){const[x,z]=side(-1.6,-.4);glasses(x,z)}}
/* ---------------- hooks ---------------- */
const _fb=G.fireBullet;G.fireBullet=function(o){if(o&&o.x!=null)scare(o.x,o.z,o.owner===G.PT?140:90);return _fb.apply(this,arguments)};
const _bl=G.blast;G.blast=function(x,y,z){scare(x,z,220);return _bl.apply(this,arguments)};
let wait=0;
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const res=_uv.apply(this,arguments);try{
    if(G.battle!==B){B=G.battle;wait=B&&!B.camp&&Object.keys(B).length?1.2:0;if(!wait)clear()}
    if(wait>0){wait-=dt;if(wait<=0)setup()}
    fireCd=Math.max(0,fireCd-dt);postTick();herdTick(dt);birdTick(dt);
    if(look&&(Math.hypot(P.x-look.x,P.z-look.z)>.4||!P.alive))look=null;
  }catch(e){console.error(e)}return res};
// looking through the glass: narrow the view after the player's own camera has been set
const _up=G.updatePlayer;G.updatePlayer=function(dt){const r=_up.apply(this,arguments);if(look&&G.cam){G.cam.fov=look.fov;G.cam.updateProjectionMatrix()}return r};
const _ia=G.interact;G.interact=function(){if(look){look=null;return true}return _ia.apply(this,arguments)};
G.land={scenery,state:()=>({post,things:mine.length,herd:herd.length,birds:!!birds,look:!!look,cd:fireCd}),setup,mine:()=>mine,scare};
window.NMLLAND={scenery};
})();
