/* No Man's Land — a soldier's day in camp, as it was really lived. Reveille, dress, wash and shave, fall in for roll call,
   breakfast, clean your weapon, stand inspection, draw ammunition and rations, fill your water, get your orders, then board
   for the front. Each duty takes time (hold the use key), each is shaped by the era, and each teaches what it was for.
   Around you the rest of the camp keeps the same routine: men fall in, wash, eat, clean rifles, dig and stand sentry. */
(function(){
const G=NMLG,A=NMLA,P=G.P,AU=NMLAU,V3=THREE.Vector3,PI=Math.PI;
const LN=()=>window.NMLLEARN;
const era=()=>G.war?G.war.era:4;
const pickE=o=>{const e=era();for(const k of Object.keys(o).sort((a,b)=>b-a))if(e>=+k)return o[k];return o[0]};
const note=(id,title,text)=>{try{LN()&&LN().read('rt:'+id+':'+era(),title,text)}catch(e){}};
const say=(a,b)=>G.banner&&G.banner(a,b);
const key=()=>G.keyName?G.keyName('leanR'):'E';
const hm=m=>{m=Math.round(m);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};

/* ---------------- what each duty is, by era ---------------- */
const WHO=()=>pickE({0:'the optio',1:'the sergeant',2:'the sergeant',4:'the sergeant',6:'the platoon sergeant'});
const TIER=()=>G.rank?G.rank.tier():0;
const STEPS=()=>{const s=STEPS0();try{if(G.morningSteps){const add=G.morningSteps(era(),TIER());const ie=s.findIndex(x=>x.id==='eat'),ib=s.findIndex(x=>x.id==='board');
  s.splice(ib<0?s.length:ib,0,...add.filter(x=>x.at==='late'));s.splice(ie<0?1:ie,0,...add.filter(x=>x.at!=='late'))}}catch(e){console.error(e)}return s};
const STEPS0=()=>{const e=era(),tr=TIER();return[
 {id:'wake',req:1,min:12,anim:'dress',title:pickE({0:'Get dressed: armour and helmet',2:'Get dressed: cross-belts and hat',4:'Get dressed: webbing and helmet',6:'Get dressed: vest and helmet'}),how:'at the peg by your bunk',hold:6,label:pickE({0:'Armour on, helmet on, strap tied…',2:'Cross-belts over the shoulders, hat on…',4:'Webbing on, helmet on, chinstrap done up…',6:'Body armour on, helmet on, chinstrap clipped…'}),
  fact:['Reveille',pickE({0:'Roman soldiers were woken by trumpet at first light. The day\'s watchword came down from the commander through the tribunes and centurions.',2:'Drummers beat reveille at dawn. Before parade a soldier had to be dressed, his kit in order and, in the 1700s, his hair dressed and powdered.',4:'In the front line every man "stood to" at dawn, rifle ready, because dawn was the favourite time to attack. Behind the lines a bugle sounded reveille.',5:'Reveille came by bugle or a sergeant\'s shout, usually before six. A soldier had minutes to dress, roll his bedding and be ready.',6:'Modern units stand to at first and last light: everyone awake, armed and at their position, because attacks so often come then.'})]},
 {id:'arms',req:1,min:3,anim:'rifle',title:pickE({0:'Take up your arms',2:'Take your musket',4:'Take your rifle'}),how:'from the rack in your tent',hold:2.2,label:'Taking it from the rack…',
  fact:['Your weapon',pickE({0:'A soldier\'s weapons were his own responsibility. Losing them in battle was a disgrace, and in Rome could be punished severely.',2:'Each musket was numbered to its man. Losing or damaging it was charged against his pay.',4:'A soldier\'s rifle is numbered and issued to him alone. He knows its serial number by heart and it stays within reach day and night.'})]},
 {id:'wash',req:1,min:10,anim:'wash',title:e>=4?'Wash and shave':'Wash',how:'at the wash stand by the tents',hold:4,label:e>=4?'Cold water, soap, razor…':'Washing in the cold water…',snd:'splash',
  fact:['Keeping clean',pickE({0:'A Roman camp was laid out with latrines and a water supply. Keeping men clean and fed kept an army alive.',2:'Disease killed far more soldiers than the enemy in these wars. In many campaigns several men died of illness for every one killed in battle.',4:'Soldiers had to shave even at the front, for discipline and because a gas mask only seals on a clean-shaven face.',5:'Daily shaving was required in most armies. Lice, dysentery and trench foot were fought with washing, dry socks and foot powder.',6:'Field hygiene (clean hands, clean water, foot care) is drilled because disease and injury away from combat still take more soldiers out of action than the enemy.'})]},
 {id:'roll',req:1,min:15,title:tr>=3?'Take the roll-call report':tr>=2?'Call the roll':'Fall in for roll call',how:tr>=3?'stand in front of the parade, behind '+WHO():tr>=2?'stand in front of the section, where '+WHO()+' stands':'stand on your place in the ranks, in front of '+WHO(),roll:1,
  fact:['Roll call',pickE({0:'The optio kept the century\'s roster. Daily strength reports written on wooden tablets survive from the Roman fort of Vindolanda: so many present, so many sick, so many away.',2:'Morning parade accounted for every man: present, sick, absent or deserted. Desertion was a constant drain on armies of this era.',4:'Roll call accounted for every man: present, sick, on leave, absent or dead. The numbers went up the chain so commanders knew their real strength.'})]},
 {id:'eat',req:1,min:20,anim:'breakfast',wait:1,title:'Breakfast',how:'hot water from the cook fire'+(G.fpAnim&&G.fpAnim.meal?' for your '+G.fpAnim.meal().n:''),hold:5,label:'Breakfast',snd:'rustle',
  fact:['Breakfast in the field',(G.fpAnim&&G.fpAnim.mealFact&&G.fpAnim.mealFact())||(()=>{const y=(G.war&&(G.war.by!=null?G.war.by:G.war.s))||1900,e=era();return y>=1981?'The Meal, Ready-to-Eat replaced canned rations in the early 1980s. Much of it is dried to save weight, and is made up with water. Too little and it stays hard; too much and it is soup.':y>=1966&&e>=5?'Freeze-dried long-range patrol rations were made for troops who had to carry many days of food. They weighed little, but were useless without water, and eaten dry they swelled in the stomach.':e<=1?'Roman soldiers were issued grain, not bread. Much of it was ground and boiled with water into puls, a thick porridge, over the fire of the tent group.':e<=3?'Hard biscuit kept for months but could break teeth. Soldiers crumbled it into hot water, coffee or fat to make it edible.':e===4?'Troops at the front lived on tinned bully beef and hard biscuit. Hot water turned them into a stew of sorts, when there was a fire.':'Rations were made to be light and to keep. Oatmeal and dried soup needed only hot water, when the cooks could get it forward.'})()]},
 {id:'cook',req:0,min:15,anim:'cook',title:'Help the cook: feed the fire',how:'keep the water on the boil at the cook fire',hold:5,label:'Feeding sticks under the pot…',
  fact:['Feeding an army',pickE({0:'Each Roman tent group of eight cooked for itself, grinding its own grain for bread and porridge.',2:'Soldiers of this era usually cooked for themselves in small messes over open fires, from rations of bread, meat and dried peas.',4:'Field kitchens on wheels, with a boiler and fire box, brought hot stew and tea as close to the front as they could get. Hot food was a huge boost to morale.',6:'Modern armies feed men in the field from central kitchens when they can, and from ready-to-eat ration packs when they cannot.'})]},
 {id:'clean',req:1,min:25,anim:'clean',title:e<=1?'Sharpen and oil your weapon':'Clean your weapon',how:'at the cleaning table',hold:6,label:pickE({0:'Whetstone, oil, rag…',2:'Water down the barrel, oil the lock, check the flint…',3:'Scrub out the barrel, oil the lock…',4:'Pull-through, oil, check the bolt…',6:'Strip, brush, lubricate, check function…'}),snd:'out',
  fact:['Weapon care',pickE({0:'A blade or spear point left wet rusts overnight. Soldiers sharpened, oiled and covered their weapons.',2:'Black powder leaves heavy fouling. Muskets were washed out with water, the lock oiled and the flint checked, because a worn flint meant misfires.',4:'Most cartridges of the world wars used corrosive primers. A rifle not cleaned with hot water and oil the day it was fired began to rust inside the barrel.',6:'Dust and carbon jam modern rifles. Soldiers clean and lubricate them daily; in the desert only lightly, because too much oil holds sand.'})]},
 {id:'inspect',req:1,min:10,title:tr>=2?'Inspect your men\'s weapons':'Weapon and kit inspection',how:tr>=2?'at the cleaning table':'report to '+WHO(),insp:1,
  fact:['Inspection','Inspections were more than discipline. A sergeant checking every weapon, water bottle and pair of feet caught problems before they cost lives in battle.']},
 {id:'draw',req:1,min:15,anim:'ammo',title:e<=1?'Draw rations':'Draw ammunition and rations',how:'from the quartermaster',hold:3,label:e<=1?'Grain, bread, salt…':e>=6?'Magazines, grenades, your knife…':'Counting out rounds, your bayonet…',snd:'out',
  fact:['What a soldier carried',pickE({0:'A legionary carried several days\' grain and ground it himself. Each tent group of eight shared a hand mill, a mule and a cooking pot.',2:'Cartridges were paper tubes of powder and ball. A soldier carried about 60 in his cartridge box, kept dry under a flap.',4:'A British infantryman usually carried 150 rounds of rifle ammunition in his webbing, and more before an attack.',5:'An American rifleman carried 80 rounds in clips on his belt, plus cloth bandoliers before an attack.',6:'A modern infantryman usually carries about seven magazines (210 rounds), plus water, armour, radio batteries and grenades: often 30 to 45 kg in all.'})]},
 {id:'water',req:0,min:5,anim:'water',title:e<=3?'Fill your water flask':'Fill your water bottle',how:'at the water barrel',hold:2.5,label:'Filling…',snd:'splash',
  fact:['Water','A soldier needs several litres of water a day, far more in heat. Bad water spread dysentery and typhoid, so water was boiled, chlorinated or drawn from guarded sources.']},
 {id:'brief',req:1,min:20,title:tr>=3?'Give your orders':'Get your orders',how:tr>=3?'at the map in headquarters':'from the officer at headquarters',brief:1},
 {id:'range',req:0,min:20,title:e<=1?'Weapons drill':'Practice at the range',how:e<=1?'at the training ground at the edge of camp':'at the firing point at the edge of camp',
  fact:['Training',pickE({0:'Roman recruits cut at a wooden post, the palus, with wicker shields and wooden swords twice the weight of real ones, so the real ones felt light.',2:'Musketeers fired few live rounds in training: powder and lead were expensive. Drill, loading and firing by numbers mattered more than aim.',4:'Musketry training taught aimed rapid fire. A trained British rifleman of 1914 was expected to put fifteen aimed rounds a minute into a target at 300 yards.',6:'Modern marksmanship training uses pop-up targets at unknown distances that drop when hit, closer to what a soldier sees in combat than a paper bull\'s-eye.'})]},
 {id:'letter',req:0,min:15,anim:'letterhome',wait:1,title:'Write home',how:'write it at your bed, then give it to the messenger by the road',hold:5,label:'Writing…',snd:'rustle'},
 {id:'dig',req:0,min:30,anim:'dig',title:'Fatigue duty: dig',how:'take a spade',hold:6,label:'Digging…',snd:'out',
  fact:['Fatigues',pickE({0:'On the march a Roman army built a fortified camp every night: ditch, rampart and palisade, dug by the legionaries themselves.',2:'Soldiers spent far more time digging, carrying and building than fighting. Work parties, called fatigues, filled every army\'s days.',4:'Behind the lines, "rest" meant work parties: carrying ammunition and wire forward, filling sandbags, digging and repairing trenches.',6:'Soldiers still spend much of their time building and improving positions: filling sandbags, digging in vehicles, laying wire.'})]},
 {id:'sentry',req:0,min:60,anim:'sentry',title:'Stand sentry',how:'at the sentry post on the road',hold:7,label:'On watch…',
  fact:['Sentry duty','Sentries guard the camp in shifts. Sleeping on sentry duty was among the most serious offences in almost every army, once punishable by death.']},
 e<=1?{id:'board',req:1,min:0,title:'March to the front',how:'where the column forms up on the road',last:1}:{id:'board',req:1,min:0,title:'Board for the front',how:'at the transport on the road out of camp',last:1}]};

/* ---------------- state ---------------- */
let R=null;const UI={};
function ui(){if(UI.p&&document.body.contains(UI.p))return;const st=document.createElement('style');st.textContent=`
#rtn{position:fixed;right:18px;top:118px;width:250px;padding:12px 14px;background:rgba(12,13,12,.62);border:1px solid rgba(255,255,255,.12);border-radius:8px;color:#ece8dc;font:12px/1.35 system-ui;pointer-events:none;z-index:7;backdrop-filter:blur(4px);display:none}
#rtn h5{margin:0 0 6px;font:600 11px/1 system-ui;letter-spacing:.16em;text-transform:uppercase;opacity:.75;display:flex;justify-content:space-between}#rtn h5 b{font:400 18px/1 'Bebas Neue',sans-serif;letter-spacing:.04em;opacity:1}
#rtn li{list-style:none;display:flex;gap:7px;padding:2px 0;opacity:.75}#rtn li i{width:12px;flex:none;font-style:normal}#rtn li.now{opacity:1;color:#fff;font-weight:600}#rtn li.done{opacity:.45;text-decoration:line-through}#rtn li.opt span:after{content:' (optional)';opacity:.6;font-weight:400}
#rtn ul{margin:0;padding:0}#rtnb{position:fixed;left:50%;top:62%;transform:translateX(-50%);width:260px;text-align:center;color:#fff;font:600 13px/1.4 system-ui;text-shadow:0 1px 3px #000;pointer-events:none;z-index:7;display:none}
#rtnb div{height:4px;margin-top:6px;background:rgba(255,255,255,.2)}#rtnb div i{display:block;height:100%;width:0;background:#e9e4d8}`;document.head.appendChild(st);
  const p=document.createElement('div');p.id='rtn';document.body.appendChild(p);const b=document.createElement('div');b.id='rtnb';b.innerHTML='<span></span><div><i></i></div>';document.body.appendChild(b);UI.p=p;UI.b=b}
function draw(){if(!R||!UI.p)return;const nx=next();UI.p.innerHTML=`<h5><span>Today</span><b>${hm(R.min)}</b></h5><div style="font-size:11px;opacity:.85;margin:-2px 0 4px">${depName()} leaves at <b>${hm(R.dep)}</b>${R.dep-R.min<=20&&R.dep>R.min?` · ${Math.ceil(R.dep-R.min)} min`:''}</div><ul>${R.steps.map(s=>`<li class="${s.done?'done':s===nx?'now':''}${s.req?'':' opt'}"><i>${s.done?'✓':s===nx?'›':''}</i><span>${s.title}</span></li>`).join('')}</ul>`}
const next=()=>R&&(R.steps.find(s=>s.req&&!s.done&&!s.last&&(s.id!=='inspect'||ready4insp().length===0))||R.steps.find(s=>s.req&&!s.done&&!s.last)||R.steps.find(s=>s.last));
const step=id=>R&&R.steps.find(s=>s.id===id);
const ready4insp=()=>['wash','clean'].filter(id=>!step(id).done);
function done(id,quiet){const s=step(id);if(!s||s.done)return;s.done=1;R.min+=s.min;if(s.fact)note(id,s.fact[0],s.fact[1]);draw();const n=next();if(!quiet&&n)say(s.title+': done','Next: '+n.title.toLowerCase()+', '+n.how+'.')}

/* ---------------- doing things takes time ---------------- */
function act(o){if(!R||R.act||R.wk)return;if(o.anim&&G.fpAnim&&G.fpAnim.durOf){const d=G.fpAnim.durOf(o.anim);if(d)o.dur=Math.max(o.dur||0,d)}const a=R.act=Object.assign({t:0},o);UI.b.style.display=o.wait?'none':'block';UI.b.firstChild.textContent=o.label;
  // a drill: you do the job step by step; the animation keeps going until you have finished
  const spec=o.drill&&G.drill&&G.drill.lib[o.drill]&&G.drill.lib[o.drill]();if(spec){a.wait=true;UI.b.style.display='none';const loop=()=>{if(R&&R.act===a&&o.anim&&G.fpAnim)G.fpAnim.play(o.anim,{done:loop})};loop();
    G.drill.run(Object.assign({id:o.drill},spec),d=>{if(R&&R.act===a){G.fpAnim&&G.fpAnim.stop();R.act=null;a.done&&a.done(d)}});o.start&&o.start();return}
  if(o.anim&&G.fpAnim){const ok=G.fpAnim.play(o.anim,o.wait?{done:res=>{if(R&&R.act===a){R.act=null;a.done&&a.done(res)}}}:{dur:o.dur});if(!ok)a.wait=false}else AU.mech&&AU.mech(o.snd||'rustle');o.start&&o.start()}
const _up=G.updatePlayer;G.updatePlayer=function(dt){if(R&&R.wk&&P.alive){const K=G.keys,save={};for(const k in K)if(K[k]){save[k]=1;K[k]=false}try{_up.apply(this,arguments)}finally{for(const k in save)K[k]=true}wakeCam(dt);return}
  if(!R||!R.act||!P.alive)return _up.apply(this,arguments);const a=R.act;a.t+=dt*(G.vrWork?G.vrWork():1);
  const K=G.keys,save={};for(const k in K)if(K[k]){save[k]=1;K[k]=false}try{_up.apply(this,arguments)}finally{for(const k in save)K[k]=true}
  UI.b.lastChild.firstChild.style.width=Math.min(100,a.t/a.dur*100)+'%';if(a.snd==='splash'&&Math.random()<dt*1.5)AU.splash&&AU.splash(null,null,null,.25);else if(a.snd&&Math.random()<dt*.9)AU.mech&&AU.mech(a.snd==='out'?'in':'rustle');
  if(!a.wait&&a.t>=a.dur){R.act=null;UI.b.style.display='none';a.done&&a.done()}};
// no weapon until you take it from the rack; no knife or bayonet until the quartermaster issues one
const WPN=new Set(['slot0','slot1','melee','grenade','reload','fmode','bandage']);
const _pa=G.playerAction;G.playerAction=function(a){if(R&&(R.act||R.wk))return;if(P.unarmed&&WPN.has(a)&&!(P.holst&&(a==='bandage'||a==='grenade')))return;if(P.noMelee&&(a==='slot1'||a==='melee'))return;return _pa.apply(this,arguments)};

/* ---------------- camp soldiers keep the same routine ---------------- */
// the soldiers' own movements: phased like the real thing (scoop, raise, chew, pause), smooth (minimum-jerk between key poses),
// each man on his own timing, and alive between actions: breathing, a shift of weight, a glance about
const mjE=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
function KF(k,keys){if(k<=keys[0][0])return keys[0].slice(1);for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];if(k<=b[0]){const u=mjE((k-a[0])/Math.max(1e-6,b[0]-a[0])),o=[];for(let j=1;j<a.length;j++)o.push(a[j]+(b[j]-a[j])*u);return o}}return keys[keys.length-1].slice(1)}
const rs=(J,b,x,y,z)=>{J[b]&&J[b].rotation.set(x,y,z)};
function alive(u,t,look){const J=u.J,b=Math.sin(t*1.7+u.id);J.spine&&(J.spine.scale.y=1+b*.008);J.neck&&(J.neck.rotation.x=b*.02);
  if(look&&J.head){const g=Math.floor((t+u.id*3.7)/4.3),ph=((t+u.id*3.7)/4.3)%1,yaw=Math.sin(g*12.9898+u.id)*.5;J.head.rotation.y+=yaw*mjE(Math.min(1,ph*4))*(ph<.55?1:mjE((1-ph)*2.2))}}
const POSE={
 attention:(u,t)=>{const J=u.J;if(J.wpn)J.wpn.visible=false;for(const b of['lsh','rsh','lel','rel','spine','head'])rs(J,b,0,0,0);rs(J,'lsh',0,0,-.06);rs(J,'rsh',0,0,.06);J.hips&&(J.hips.rotation.z=Math.sin(t*.5+u.id)*.012);alive(u,t,false)},
 wash:(u,t)=>{const J=u.J,c=((t+u.id*1.3)/4.2)%1;if(J.wpn)J.wpn.visible=false;
   // cup the water, lift it to the face, rub, down again
   const[sp,sh,el,hd]=KF(c,[[0,.6,-1.0,-1.0,.35],[.2,.65,-.95,-.6,.4],[.42,.45,-1.55,-2.3,.55],[.62,.45,-1.6,-2.35,.6],[.8,.55,-1.1,-1.2,.4],[1,.6,-1.0,-1.0,.35]]);const rub=c>.42&&c<.62?Math.sin(t*16)*.08:0;
   rs(J,'spine',sp,0,0);rs(J,'head',hd,0,0);rs(J,'lsh',sh+rub,0,-.12);rs(J,'rsh',sh-rub,0,.12);rs(J,'lel',el,0,0);rs(J,'rel',el,0,0);alive(u,t,false)},
 clean:(u,t)=>{const J=u.J,c=((t+u.id*2.1)/9)%1;if(J.wpn)J.wpn.visible=false;
   // a rag along the rifle across his lap; now and then it is lifted to look down the bore
   const look=c>.8,st=Math.sin(t*4.5+u.id)*(look?0:1);const[sp,hd,lsh,lel]=look?KF((c-.8)/.2,[[0,.3,.45,-.85,-1.2],[.3,.1,-.05,-1.5,-1.5],[.7,.1,-.05,-1.5,-1.5],[1,.3,.45,-.85,-1.2]]):[.3,.45,-.85,-1.2];
   rs(J,'spine',sp,0,0);rs(J,'head',hd,st*.05,0);rs(J,'lsh',lsh,0,-.15);rs(J,'lel',lel,0,0);rs(J,'rsh',look?lsh+.1:-.7+st*.18,st*.12,.15);rs(J,'rel',look?lel:-1.3,0,0);alive(u,t,!look)},
 eat:(u,t)=>{const J=u.J,c=((t+u.id*1.7)/5.2)%1;if(J.wpn)J.wpn.visible=false;
   // scoop, raise the spoon, mouth, chew while it goes back down, a pause between bites
   const[rsh,rel,hd]=KF(c,[[0,-.6,-1.2,.3],[.12,-.55,-1.05,.35],[.3,-1.05,-2.25,.05],[.38,-1.05,-2.3,.02],[.55,-.62,-1.25,.15],[1,-.6,-1.2,.3]]);const chew=c>.38&&c<.7?Math.sin(t*12)*.03:0;
   rs(J,'lsh',-.75,0,-.1);rs(J,'lel',-1.35,0,0);rs(J,'rsh',rsh,0,.1);rs(J,'rel',rel,0,0);rs(J,'head',hd+chew,0,0);alive(u,t,c>.7)},
 dig:(u,t)=>{const J=u.J,c=((t+u.id*.9)/3.2)%1;if(J.wpn)J.wpn.visible=false;
   // blade in, foot on it, lever back, lift the earth, turn and throw it, back again
   const[sp,sh,el,tw,hy]=KF(c,[[0,.45,-.9,-.5,0,0],[.2,.7,-.55,-.35,0,-.06],[.32,.75,-.5,-.3,0,-.08],[.45,.5,-.8,-.6,0,0],[.6,.3,-1.25,-.9,-.1,0],[.72,.3,-1.2,-.6,.6,0],[.8,.35,-.9,-.3,.65,0],[1,.45,-.9,-.5,0,0]]);
   rs(J,'spine',sp,tw,0);rs(J,'lsh',sh,0,-.1);rs(J,'rsh',sh-.15,0,.1);rs(J,'lel',el,0,0);rs(J,'rel',el-.2,0,0);rs(J,'head',.3,0,0);J.hips&&(J.hips.position.y=(J.hips.userData.y0??(J.hips.userData.y0=J.hips.position.y))+hy);alive(u,t,false)},
 sleep:(u,t)=>{const J=u.J;if(J.wpn)J.wpn.visible=false;J.hips.rotation.set(-PI/2,0,0);J.hips.position.set(0,.6,-.1);for(const b of['lth','rth','lkn','rkn','lft','rft','spine','neck'])rs(J,b,0,0,0);
   rs(J,'lsh',.1,0,-.12);rs(J,'rsh',.1,0,.12);rs(J,'lel',-.3,0,0);rs(J,'rel',-.3,0,0);
   // slow sleeping breath, and every so often he shifts
   const sh=Math.max(0,Math.sin((t+u.id*5)/23))**8;rs(J,'head',-.15+Math.sin(t*.4+u.id)*.03,.3*Math.sin(u.id)+sh*.4,0);rs(J,'rkn',sh*.5,0,0);J.spine&&(J.spine.scale.y=1+Math.sin(t*1.1+u.id)*.014)},
 dressSit:(u,t)=>{const J=u.J,k=u.dk||0;if(J.wpn)J.wpn.visible=false;
   // reaches for the helmet beside him, lifts it, sets it on his head, does up the strap, hands to his knees
   const[sh,el,hd,shz]=KF(k,[[0,-.5,-.6,.35,.1],[.2,-.6,-.9,.45,.35],[.45,-2.6,-.6,-.1,.25],[.65,-2.5,-.7,-.05,.25],[.75,-1.2,-2.2,.1,.15],[.9,-1.2,-2.2,.15,.15],[1,-.5,-.6,.1,.1]]);
   rs(J,'lsh',sh,0,-shz);rs(J,'rsh',sh,0,shz);rs(J,'lel',el,0,0);rs(J,'rel',el,0,0);rs(J,'head',hd,0,0);rs(J,'spine',.15,0,0)},
 serve:(u,t)=>{const J=u.J,k=6.2-(R&&R.serveT||0);if(J.wpn)J.wpn.visible=false;
   // dips the ladle in the pot, brings it over, tips it into your cup, back
   const[rsh,rel,sp,rz]=KF(k/6.2,[[0,-1.1,-.7,.35,.15],[.15,-.9,-.6,.5,.15],[.4,-1.45,-.35,.15,.1],[.55,-1.45,-.35,.15,.1],[.7,-1.45,-.35,.15,-.5],[.85,-1.1,-.6,.3,.15],[1,-1.1,-.7,.35,.15]]);
   rs(J,'spine',sp,0,0);rs(J,'rsh',rsh,0,rz);rs(J,'rel',rel,0,0);rs(J,'lsh',-.4,0,-.15);rs(J,'lel',-.9,0,0);rs(J,'head',.25,0,0);alive(u,t,false)},
 stir:(u,t)=>{const J=u.J,c=((t+u.id)/11)%1;if(J.wpn)J.wpn.visible=false;
   // round and round the pot with the ladle; now and then a taste
   const taste=c>.85,a=t*2.4+u.id;const[rsh,rel,hd]=taste?KF((c-.85)/.15,[[0,-1.1,-.7,.45],[.4,-1.0,-2.1,.05],[.7,-1.0,-2.1,.05],[1,-1.1,-.7,.45]]):[-1.1+Math.sin(a)*.22,-.7+Math.cos(a)*.15,.45];
   rs(J,'spine',.35,taste?0:Math.sin(a)*.06,0);rs(J,'rsh',rsh,taste?0:Math.cos(a)*.3,.15);rs(J,'rel',rel,0,0);rs(J,'lsh',-.6,0,-.2);rs(J,'lel',-1.2,0,0);rs(J,'head',hd,0,0);alive(u,t,false)},
 write:(u,t)=>{const J=u.J,c=((t+u.id*2.3)/12)%1;if(J.wpn)J.wpn.visible=false;
   // line by line; a pause to think, looking up, then on again
   const think=c>.78,ln=((t*.35+u.id)%1),x=think?0:Math.sin(t*9)*.04+ln*.25;rs(J,'head',think?.05:.5,think?.3*Math.sin(u.id):0,0);rs(J,'spine',.25,0,0);
   rs(J,'rsh',think?-.9:-.8,x*.5,.1);rs(J,'rel',think?-1.9:-1.1+Math.sin(t*6)*.06,0,0);rs(J,'lsh',-.6,0,-.1);rs(J,'lel',-1,0,0);alive(u,t,false)}};
function seat(u,x,z,yaw,pose,fn,walk,props,y){if(!u||!u.alive)return;const p=new V3(x,y!=null?y:G.floorAt(x,z,G.H(x,z)+.6),z);if(pose==='sit'&&y==null)stool(x,z,yaw);
  G.unitSeat(u,{walk:!!walk,door:{x,z},spd:1.5,p,yaw,pose,fire:false,poseFn:fn||null});hold(u,props)}
// nobody sits on air: a log or a stool goes under anyone sitting where there is no furniture
const STOOLS=new Set();function stool(x,z,yaw){const g0=G.H(x,z);if(G.floorAt(x,z,g0+.6)>g0+.3)return;const k=Math.round(x*4)+','+Math.round(z*4);if(STOOLS.has(k))return;STOOLS.add(k);const K=G.lifeWorld.kit,g=K.grp();
  if(era()<=3||Math.random()<.5){const l=A.cyl(.2,.22,.9,K.mat(0x5a4030,'wood'),g,x,g0+.2,z,9);l.rotation.z=PI/2;l.rotation.y=yaw+PI/2;l.castShadow=true}else{K.box(.42,.08,.36,K.mat(0x6a4a2e,'wood'),g,x,g0+.42,z);for(const a of[-1,1])K.box(.38,.38,.04,K.mat(0x6a4a2e,'wood'),g,x,g0+.19,z+a*.15)}}
// small things in their hands: mess tin and spoon, rifle across the lap, spade, paper, ladle, helmet
const PM={};const pm=(c,o)=>PM[c]||(PM[c]=A.mat(c,Object.assign({r:.8},o||{})));
function propMesh(k){const fp=G.fpAnim&&G.fpAnim.prop&&({tin:'tin',spoon:'spoon',rifle:'rifle',spade:'spade',paper:'letter',ladle:'ladle'})[k];if(fp){const p=G.fpAnim.prop(fp);if(p){const g=new THREE.Group();g.add(p.o);if(k==='paper')p.o.rotation.x=-PI/2;p.o.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}}
  return propMesh0(k)}
function propMesh0(k){const g=new THREE.Group(),b=(w,h,d,c,x=0,y=0,z=0,o)=>{const m=A.box(w,h,d,pm(c,o),g,x,y,z);m.castShadow=true;return m};
  if(k==='tin'){b(.16,.05,.11,0x8a8c88,0,0,0,{m:.7});b(.14,.012,.09,0x6a4a2a,0,.02,0)}else if(k==='spoon'){b(.012,.006,.14,0xb0b0a8,0,0,.05,{m:.8})}
  else if(k==='rifle'){b(.05,.08,.5,era()>=6?0x2a2a28:0x6a4a2e,0,0,.1);b(.025,.025,.7,0x2a2a2c,0,.04,-.45,{m:.8})}else if(k==='spade'){b(.035,.035,.9,0x6a4a2e,0,0,0);b(.2,.012,.22,0x5a5a58,0,0,-.55,{m:.7})}
  else if(k==='paper'){b(.2,.004,.27,0xe8e2cc)}else if(k==='ladle'){b(.02,.02,.7,0x5a4632,0,0,.1);b(.1,.05,.1,0x8a8c88,0,-.03,-.26,{m:.6})}
  else if(k==='helmet'){try{A.helmet(R&&R.C&&R.C.helm||'brodie',g,{kit:era()>=6?'modern':era()>=5?'ww2':'ww1',team:0})}catch(e){}g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
  return g}
function hold(u,props){if(u.props)for(const m of u.props)m.parent&&m.parent.remove(m);u.props=[];if(!props)return;for(const[bone,k,x,y,z,rx]of props){const J=u.J[bone];if(!J)continue;const m=propMesh(k);m.position.set(x||0,y||0,z||0);m.rotation.set(rx||0,0,0);J.add(m);u.props.push(m)}}
const PROPS={eat:[['lhd','tin',0,-.05,.06],['rhd','spoon',0,-.03,.04,-.6]],clean:[['lhd','rifle',.05,-.05,.1,1.2]],dig:[['rhd','spade',0,-.05,0,1.1]],write:[['lhd','paper',0,-.04,.08,.3]],stir:[['rhd','ladle',0,-.05,0,1.0]],dressSit:[['rhd','helmet',-.12,.02,.08]]};

/* ---------------- stations ---------------- */
function build(){const K=G.lifeWorld.kit,C=G.lifeWorld.state();if(!C)return;const e=era();R.C=C;const T=G.things;
  const findT=f=>T.find(f);
  const free=(x,z,r)=>{for(let k=0;k<12;k++){const xx=x+(k?(Math.random()-.5)*k*2:0),zz=z+(k?(Math.random()-.5)*k*2:0);if(!K.blocked(xx,zz,r))return[xx,zz]}return[x,z]};
  // the parade ground: ranks in front of the sergeant
  let sg=findT(t=>t.unit&&t.unit.camp==='sergeant');if(!sg){const q=free(-9,-6,1.5);sg=K.person('sergeant',q[0],q[1],PI,'stand')}const sx=sg.unit.x,sz=sg.unit.z;R.sg=sg;
  if(sg)G.unitSeat(sg.unit,Object.assign({},sg.unit.seat,{yaw:PI,poseFn:null}));
  const slots=[];for(let r=0;r<2;r++)for(let c=0;c<5;c++)slots.push({x:sx-3.2+c*1.6,z:sz-4.2-r*1.5});R.slots=slots;const tr=TIER();R.tier=tr;
  // with rank you stand where the sergeant stands (and he takes your old place in the ranks), or as an officer behind him, taking his report
  const mine=tr>=3?{x:sx,z:sz+2.2}:tr>=2?{x:sx,z:sz}:slots[7];R.mark=mine;
  if(tr===2&&sg){const s7=slots[7];sg.r=0;sg.unit.camp='comrade';seat(sg.unit,s7.x,s7.z,0,'stand',POSE.attention)}
  {const g=K.grp(),ring=new THREE.Mesh(new THREE.RingGeometry(.32,.42,24),new THREE.MeshBasicMaterial({color:0xf2e6b0,transparent:true,opacity:.75,side:THREE.DoubleSide}));ring.rotation.x=-PI/2;ring.position.set(mine.x,G.H(mine.x,mine.z)+.04,mine.z);g.add(ring);R.ring=ring}
  // the men of your section are asleep in their bunks; your tentmate in the bunk across from yours
  R.men=[];R.crew=[];const free9=slots.map((s,i)=>i).filter(i=>i!==7);let si=0;if(tr===2&&sg)R.men.push(sg.unit);
  const sleeper=(u,b,door,rack)=>{R.crew.push({u,b,door,rack,slot:free9[si++],ph:'sleep',t:0,wake:R.crew.length===0?2.5:4+R.crew.length*1.6});seat(u,b.x,b.z,PI,'stand',POSE.sleep,false,null,b.y);R.men.push(u)};
  if(C.tent&&C.tent.mate)sleeper(C.tent.mate,{x:C.tent.mtX,y:C.tent.base,z:C.tent.cz},{x:C.tent.x,z:C.tent.z+2.8},C.tent.rif[1]);
  for(const b of(C.bunks||[])){if(si>=free9.length)break;const t=K.person('comrade',b.x,b.z,PI,'stand',null,{helm:'none'});sleeper(t.unit,b,b.door,null)}
  // anyone without a bunk is already up and in the ranks
  while(si<free9.length){const sl=slots[free9[si]];const t=K.person('comrade',sl.x,sl.z,0,'stand');R.crew.push({u:t.unit,ph:'ranks',slot:free9[si]});seat(t.unit,sl.x,sl.z,0,'stand',POSE.attention);R.men.push(t.unit);si++}
  // the rack in your tent, and the pot on the cook fire with the cook stirring it
  if(C.tent){const tt=C.tent;K.thing({x:tt.x+.55,y:tt.base+.8,z:tt.z-1.95,r:2.3,kind:'arms',duty:'arms',verb:step('arms').title.toLowerCase(),act:()=>duty('arms')})}
  else K.thing({x:P.x+.8,y:G.H(P.x,P.z)+.8,z:P.z,r:1.6,kind:'arms',duty:'arms',verb:step('arms').title.toLowerCase(),act:()=>duty('arms')});
  if(C.fire){const f=C.fire,g=K.grp(),y=G.H(f.x,f.z);const pt=A.cyl(.3,.27,.36,K.mat(0x2a2a2a,null,{m:.5,r:.6}),g,f.x,y+.45,f.z,14);pt.castShadow=true;A.cyl(.28,.28,.02,K.mat(0x8a9aa2,null,{r:.06,m:.35}),g,f.x,y+.62,f.z,14);
    for(const a of[-1,1]){K.box(.05,.9,.05,K.mat(0x3a3a38),g,f.x+a*.55,y+.45,f.z);}K.box(1.15,.04,.04,K.mat(0x3a3a38),g,f.x,y+.9,f.z);R.pot={x:f.x,y:y+.65,z:f.z};
    // a woodpile on the far side of the fire from the cook, where you can feed it
    {const wx=f.x-.85,wz=f.z+.25;for(let i=0;i<7;i++){const l=A.cyl(.03,.035,.6,K.mat(0x5a4030,'wood'),g,wx+(i%3-1)*.07,y+.04+Math.floor(i/3)*.06,wz,7);l.rotation.x=PI/2;l.rotation.z=(i%2)*.1;l.castShadow=true}
     K.thing({x:wx,y:y+.4,z:wz,r:1.4,kind:'cook',duty:'cook',verb:'help the cook: feed sticks under the pot',act:()=>duty('cook')})}
    const ck=T.find(t=>t.unit&&t.unit.camp==='cook');if(ck){const u=ck.unit,cx=f.x+.75,cz=f.z+.1;seat(u,cx,cz,Math.atan2(f.x-cx,f.z-cz),'stand',POSE.stir,false,PROPS.stir);R.cook=u;R.cookYaw=Math.atan2(f.x-cx,f.z-cz)}}
  // the men already sitting round the fire get logs to sit on
  for(const t of T)if(t.unit&&t.unit.seat&&t.unit.seat.pose==='sit')stool(t.unit.seat.p.x,t.unit.seat.p.z,t.unit.seat.yaw);
  // wash stand, cleaning table, sentry post
  const ws=free(12,22,1.5);{const g=K.grp(),y=G.H(ws[0],ws[1]),wd=K.mat(0x6a4a2e,'wood');K.box(2.4,.06,.5,wd,g,ws[0],y+.85,ws[1]);for(const a of[-1.1,1.1])K.box(.06,.85,.45,wd,g,ws[0]+a,y+.42,ws[1]);
    for(const a of[-.7,0,.7])A.cyl(.17,.12,.1,K.mat(e>=4?0x8a8e88:0x7a6a50,e>=4?null:'wood'),g,ws[0]+a,y+.93,ws[1],10);R.ws={x:ws[0],z:ws[1]};
    K.thing({x:ws[0],y:y+1,z:ws[1],r:1.8,kind:'wash',verb:step('wash').title.toLowerCase(),act:()=>duty('wash')})}
  const ct=free(-12,18,1.5);{const g=K.grp(),y=G.H(ct[0],ct[1]);K.table(g,ct[0],y,ct[1],2,.8);K.box(.9,.05,.05,K.mat(0x2a2a28),g,ct[0]-.2,y+.8,ct[1]);K.box(.15,.06,.1,K.mat(0x3a3a30),g,ct[0]+.6,y+.8,ct[1]+.15);R.ct={x:ct[0],z:ct[1]};
    K.thing({x:ct[0],y:y+.9,z:ct[1],r:1.8,kind:'clean',verb:step('clean').title.toLowerCase(),act:()=>duty('clean')})}
  const sp=free(8,-30,1);{const g=K.grp(),y=G.H(sp[0],sp[1]);if(e>=4){for(let i=0;i<5;i++)K.box(.7,.3,.4,K.mat(0x8a7a58,'burlap'),g,sp[0]-1+i*.5*(i%2?1:-1)*.8,y+.15+Math.floor(i/3)*.3,sp[1]-.8)}else{const pole=K.box(.1,2.2,.1,K.mat(0x5a4632,'wood'),g,sp[0]-.8,y+1.1,sp[1]-.6)}
    K.thing({x:sp[0],y:y+1,z:sp[1],r:1.8,kind:'sentry',verb:'stand sentry',act:()=>duty('sentry')});R.sp={x:sp[0],z:sp[1]}}
  // a sentry already on the far road, and one at the gate
  {const t=K.person('comrade',sp[0]+2.5,sp[1]-1,PI,'stand');R.sentry=t.unit}
  // hook the existing things into the routine
  for(const t of T){const v=t.verb||'';
    if(v==='check your kit')t.verb='get up and get dressed',t.duty='wake',t.act=()=>duty('wake');
    else if(t.kind==='letter'&&v.indexOf('read the letter')===0){const o=t.act;t.verb='write a letter home';t.act=()=>duty('letter',o)}
    else if(t.name==='breakfast'||(t.unit&&t.unit.camp==='cook')){const o=t.act;t.act=()=>duty('eat',o)}
    else if(v.indexOf('draw kit')===0||t.kind==='weapons'||(t.unit&&t.unit.camp==='clerk')){t.verb=step('draw').title.toLowerCase()+(t.unit?' from the quartermaster':'');t.duty='draw';t.act=()=>duty('draw')}
    else if(t.kind==='pay'&&!t.unit){const o=t.act,v0=t.verb;Object.defineProperty(t,'verb',{configurable:true,get:()=>step('draw').done?v0:step('draw').title.toLowerCase()});t.act=()=>{if(!step('draw').done)duty('draw');else o?o(t):G.lifeWorld.learnKind('pay')}}
    else if(t.name==='the water barrel'){t.verb=step('water').title.toLowerCase();t.act=()=>duty('water')}
    else if(t.kind==='spade'){t.verb='take a spade and dig';t.act=()=>duty('dig')}
    else if(t.unit&&t.unit.camp==='sergeant'){t.verb='report to '+WHO();t.duty='inspect';t.act=()=>sergeant()}
    else if(t.unit&&t.unit.camp==='officer'){t.verb='report to the officer for orders';t.duty='brief';t.act=()=>orders()}
    else if(t.kind==='map'){t.verb='study the map';const o=t.act;t.act=()=>{o?o(t):G.lifeWorld.learnKind('map');if(step('brief').done)return;say('The map','The officer will brief you on it. Report to him.')}}
    else if(t.kind==='ride'){const o=t.act;t.act=()=>{const w=blocker();if(w){say('Not yet',w);return}o&&o(t)}}}
  // a camp squeezed by the ground may have lost a tent or a post: whatever a required duty needs is set up on free ground
  const has=d=>T.some(t=>t.duty===d);
  if(!has('wake')){const b=C.bed||{x:P.x,z:P.z},g=K.grp(),y=G.H(b.x,b.z);K.box(.5,.3,.35,K.mat(0x5a5a44,'burlap'),g,b.x+.6,y+.15,b.z);K.thing({x:b.x+.6,y:y+.4,z:b.z,kind:'kit',duty:'wake',verb:'get up and get dressed',act:()=>duty('wake')})}
  if(!has('draw')){const q=free(30,-8,2.5),g=K.grp(),y=G.H(q[0],q[1]);K.crate(g,q[0],y,q[1]);K.crate(g,q[0]+.9,y,q[1]+.2,.5);K.crate(g,q[0]+.4,y+.6,q[1]+.1,.45);
    K.thing({x:q[0],y:y+.7,z:q[1],kind:'kit',duty:'draw',verb:step('draw').title.toLowerCase(),act:()=>duty('draw')});const c=K.person('clerk',q[0]+1.6,q[1]+1.2,PI,'stand',()=>duty('draw'));c.verb=step('draw').title.toLowerCase()+' from the quartermaster';c.duty='draw'}
  if(!has('inspect')&&!(R.tier>=2)){const q=free(-9,-6,1.5),t=K.person('sergeant',q[0],q[1],PI,'stand',()=>sergeant());t.verb='report to '+WHO();t.duty='inspect'}
  if(!has('brief')){const q=free(-24,4,1.5),g=K.grp(),y=G.H(q[0],q[1]);K.table(g,q[0]-1,y,q[1]-.6,1.4,.9);K.paper(g,q[0]-1,y+.79,q[1]-.6,0xd8cfa8,.5);const t=K.person('officer',q[0],q[1],PI,'stand',()=>orders());t.verb='report to the officer for orders';t.duty='brief'}
  // rank: you inspect the men yourself; as an officer you also give the orders, and the officer's place is yours
  if(R.tier>=2){const sgt=T.find(t=>t.unit&&t.unit.camp==='sergeant');if(sgt){sgt.duty=null;sgt.verb='speak to '+WHO();sgt.act=()=>say(WHO()[0].toUpperCase()+WHO().slice(1),R.tier>=3?pickE({0:'"Centurion."',2:'"Sir."',6:'"Sir. The men are ready when you are."'}):'"Sergeant."')}
    const ctp=R.ct||{x:P.x,z:P.z};K.thing({x:ctp.x,y:G.H(ctp.x,ctp.z)+.9,z:ctp.z+.6,r:2.2,kind:'inspect',duty:'inspect',verb:step('inspect').title.toLowerCase(),act:()=>inspectMen()})}
  if(R.tier>=3){const off=T.find(t=>t.unit&&t.unit.camp==='officer');const ox=off?off.unit.x:0,oz=off?off.unit.z:0,oy=off?G.H(ox,oz)+.9:1;if(off){off.r=0;off.duty=null;off.unit.root.visible=false;G.unitSeat(off.unit,null);off.unit.x=off.unit.z=9e3;off.unit.root.position.set(9e3,0,9e3)}
    const mp=T.find(t=>t.kind==='map')||(off&&K.thing({x:ox,y:oy,z:oz,r:2.2,kind:'map'}));if(mp){mp.verb=step('brief').title.toLowerCase();mp.duty='brief';mp.act=()=>orders()}}
  try{buildPost()}catch(e){console.error(e)}
  for(const t of T)if(t.duty)t.prio=()=>R&&step(t.duty)&&!step(t.duty).done&&(t.duty!=='arms'||step('wake').done);
  for(const t of T)if(t.duty==='wake'||t.duty==='arms')t.spent=()=>R&&step(t.duty).done;
  for(const t of T)if(t.name==='breakfast'||(t.unit&&t.unit.camp==='cook'))t.duty='eat';
}
function duty(id,orig){if(!R)return;const s=step(id);if(!s)return;
  if(id==='letter'&&R.env){say('Your letter','It is sealed. Take it to the messenger by the road.');return}
  if(s.done){if(id==='eat'||id==='water'||id==='letter')orig&&orig();else say(s.title,'Already done.');return}
  if(id==='eat'&&!step('roll').done){say('Not yet','Roll call first. Fall in with your section in front of '+WHO()+'.');return}
  if((id==='clean'||id==='sentry')&&!step('arms').done){say('Not yet','Take your '+(era()<=1?'weapons':era()<=3?'musket':'rifle')+' from the rack in your tent first.');return}
  if(id==='arms'&&!step('wake').done){say('Not yet','Get dressed first.');return}
  const T0=R.C&&R.C.tent;act({dur:s.hold,label:s.label,snd:s.snd,anim:s.anim||{roll:'attention',inspect:'attention',brief:'map',range:'pickup'}[id],wait:s.wait,drill:['clean','water','draw','dig','wash','cook','sentry'].includes(id)?id:null,start:()=>{if(id==='eat')serve();const anim=G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy();if(id==='wake'&&T0){if(anim&&T0.vestO){G.fpAnim._F&&G.fpAnim._F()&&(G.fpAnim._F().from={vest:T0.vestO,helmet:T0.helmO})}else T0.hang.visible=false}if(id==='arms'&&T0&&T0.rif[0]){if(anim&&G.fpAnim._F&&G.fpAnim._F())G.fpAnim._F().from={rifle:T0.rif[0]};else T0.rif[0].visible=false}},done:(res)=>{
    if(id==='arms'){P.unarmed=false;if(era()<=1)P.noMelee=false;P.state='ready'}
    if(id==='draw')P.noMelee=false;
    if(id==='eat'){orig&&orig();const info=G.fpAnim&&G.fpAnim.rationInfo?G.fpAnim.rationInfo():null;R.meal=res||'ok';
      if(res==='dry'||res==='wet'){P.stam=70;P.hp=Math.min(P.hp,90);say(res==='dry'?'Too dry':'Too watery',info?info[res]:'');}else{P.stam=100;info&&say('Breakfast',info.ok)}}
    if(id==='wake'){P.stance=0}
    if(id==='draw'){const w=G.weap&&G.weap();if(w&&R.ammo){P.mag=R.ammo.mag;P.res=R.ammo.res;P.gren=R.ammo.gren}}
    if(id==='water'){P.stam=100;P.water=1}
    if(id==='letter'){R.env=1;say('Sealed','Take it to the messenger by the road before he leaves.');return}
    done(id)}})}
// the sergeant: roll call is called from the front of the ranks; inspection only once you are washed and your weapon is clean
function sergeant(){if(!R)return;const r=step('roll'),i=step('inspect');
  if(!r.done){say(WHO()[0].toUpperCase()+WHO().slice(1),'Fall in! Your place is in the rear rank, marked on the ground.');return}
  if(i.done){say(WHO()[0].toUpperCase()+WHO().slice(1),pickE({0:'Move along, soldier.',4:'Carry on.',6:'Good to go. Carry on.'}));return}
  const miss=ready4insp();if(miss.length){const what=miss.map(id=>step(id).title.toLowerCase()).join(' and ');say('Inspection: not ready','"Look at the state of you. '+what[0].toUpperCase()+what.slice(1)+', then come back."');return}
  act({dur:3,label:'Standing for inspection…',anim:'attention',drill:'inspect',done:()=>{say('Inspection passed',pickE({0:'"Edge is good. Fall out."',2:'"Lock clean, flint sound. Fall out."',4:'"Bore\'s clean. Boots, water bottle, field dressing. Fall out."',6:'"Weapon clean, kit complete. Good."'}));done('inspect',true);const n=next();n&&setTimeout(()=>say('Next',n.title+', '+n.how+'.'),2200)}})}
function inspectMen(){if(!R)return;const r=step('roll'),i=step('inspect');if(!r.done){say('Not yet','Call the roll first.');return}if(i.done){say('Inspection','You have already been down the line.');return}
  const miss=ready4insp();if(miss.length){say('Set the example','Your own '+miss.map(id=>step(id).title.toLowerCase()).join(' and ')+' first: the men will notice.');return}
  act({dur:4.5,label:'Inspecting weapons and kit…',anim:'pickup',done:()=>{say('Inspection done',pickE({0:'"One blade is notched. Have it ground before we march."',2:'"One flint is worn: he draws a new one. The rest will do."',4:'"One rifle with a dirty bore: he cleans it again. Two men short of field dressings: drawn from the quartermaster."',6:'"One weapon with a dirty chamber, one man without his tourniquet. Fixed. The rest are good to go."'}));done('inspect',true)}})}
function orders(){if(!R)return;const b=step('brief');
  if(R.tier>=3&&!b.done){if(!step('roll').done){say('Not yet','Take the roll-call report first.');return}const c=G.war||{},txt=(c.opn?'Operation '+c.opn+'. ':'')+(c.opo||c.d||'Hold the line against the enemy attack.');
    act({dur:5,label:'Giving your orders: the situation, the mission, how it will be done…',anim:'map',done:()=>{note('brief','Your orders: '+(c.bn||c.n),txt+' You give them as you were taught: what the enemy is doing, what we will do, how, with what, and who commands.');done('brief')}});return}if(b.done){say('The officer','"You have your orders. Get your kit together."');return}
  if(!step('roll').done){say('The officer','"Roll call first, then come and see me."');return}
  const c=G.war||{},bn=c.bn||c.n,op=c.opn,txt=(op?'Operation '+op+'. ':'')+(c.opo||c.d||'Hold the line against the enemy attack.');
  act({dur:4,label:'Orders: the situation, the mission, how it will be done…',anim:'map',drill:'brief',done:()=>{
    note('brief','Orders: '+bn,txt+' '+pickE({0:'Orders passed from the commander through the tribunes and centurions, and the watchword was given to every man.',4:'An officer\'s orders followed a set pattern: the situation, the mission, how it will be carried out, supplies, and command and signals.',6:'Modern orders follow a fixed format (situation, mission, execution, service support, command and signals) so that nothing is forgotten.'}));
    done('brief')}})}
function blocker(){if(!R)return null;const left=R.steps.filter(s=>s.req&&!s.done&&!s.last);if(!left.length)return null;return'Before you go: '+left.map(s=>s.title.toLowerCase()).join(', ')+'.'}

/* ---------------- roll call ---------------- */
function rollTick(dt){const r=step('roll');if(r.done||!R.mark)return;const d=Math.hypot(P.x-R.mark.x,P.z-R.mark.z);
  if(!R.rc){if(d<.75&&!R.act){R.rc={t:0,i:0,me:R.tier===2};const L=pickE({0:[['Century, attention!',''],['First tent group?','All present, optio.'],['Second?','One sick.'],['Third?','All present.'],['The watchword is given.','']],
      2:[['Company… attention!',''],['First section?','All present, sergeant.'],['Second section?','One sick, one absent.'],['Third section?','All present, sergeant.'],['Stand easy.','']],
      6:[['Platoon… attention!',''],['First section?','All present, sergeant.'],['Second section?','One at the aid post.'],['Third section?','All present, sergeant.'],['Stand easy.','']]});if(R.tier>=3)L.push([WHO()[0].toUpperCase()+WHO().slice(1)+': "'+pickE({0:'All present or accounted for, centurion.',2:'All present or accounted for, sir.',6:'All present or accounted for, sir.'})+'"','You return the salute.']);R.rc.L=L;
      say(R.tier===2?'Calling the roll':R.tier>=3?'The parade':'Falling in',R.tier===2?'Stand in front of the section and call the roll.':R.tier>=3?'Stand while the roll is called; the report is made to you.':'Stand still in the ranks while the roll is called.')}return}
  const rc=R.rc;if(d>1.3){R.rc=null;say(R.tier>=2?'Roll call stopped':'"Back in the ranks!"',R.tier>=2?'Go back to your place in front of the parade to carry on.':'Roll call isn\'t over. Get back to your place.');return}
  rc.t+=dt;if(rc.t>1.7){rc.t=0;const l=rc.L[rc.i++];if(l){say(rc.me&&l[0]?'You: "'+l[0]+'"':l[0],l[1]);AU.shout&&AU.shout(rc.me||!R.sg?P.x:R.sg.unit.x,1,rc.me||!R.sg?P.z:R.sg.unit.z)}
    else{R.rc=null;R.ring&&(R.ring.visible=false);done('roll');
      // the section falls out and gets on with the day
      const jobs=[[R.ws,'stand','wash',.0],[R.ws,'stand','wash',.7],[R.ct,'sit','clean',-.5],[R.ct,'sit','clean',.5],[R.C.fire,'sit','eat',0],[R.C.fire,'sit','eat',1],[{x:14,z:-10},'stand','dig',0],[R.ct,'sit','write',1.2],[R.ws,'stand','wash',-.7]];
      R.men.forEach((u,i)=>{const j=jobs[i%jobs.length],p=j[0]||{x:0,z:0},a=i*1.3,x=p.x+(j[1]==='sit'&&j[2]==='eat'?Math.cos(a)*2:j[3]),z=p.z+(j[2]==='eat'?Math.sin(a)*2:j[1]==='sit'?.9:-.7);
        const yaw=j[2]==='eat'?Math.atan2(p.x-x,p.z-z):j[1]==='sit'?PI:0;setTimeout(()=>{if(R)seat(u,x,z,yaw,j[1],POSE[j[2]],true,PROPS[j[2]])},400+i*350)})}}}

/* ---------------- the cook fire: the water on the boil; the cook turns to you and ladles some into your cup ---------------- */
function serve(){if(!R||!R.cook||!R.cook.seat)return;R.serveT=6.2;R.cook.seat.poseFn=POSE.serve}
function potTick(dt){if(!R||!R.pot)return;R.steamT=(R.steamT||0)-dt;if(R.steamT<=0&&G.smoke&&Math.hypot(P.x-R.pot.x,P.z-R.pot.z)<60){R.steamT=.35;try{G.smoke(R.pot.x+(Math.random()-.5)*.3,R.pot.y+.1,R.pot.z+(Math.random()-.5)*.3,{s:.25,s1:1.4,life:2.2,c:.95,vy:.7})}catch(e){}}
  const u=R.cook;if(!u||!u.seat)return;if(R.serveT>0){R.serveT-=dt;u.seat.yaw=Math.atan2(P.x-u.x,P.z-u.z);if(R.serveT<=0){u.seat.poseFn=POSE.stir;u.seat.yaw=R.cookYaw}}}
/* ---------------- the section's morning: asleep, awake, dressed, out of the tent and into the ranks ---------------- */
function crewTick(dt){if(!R.awakeT&&R.awakeT!==0)return;const since=R.t-R.awakeT;
  for(const c of R.crew){const u=c.u;if(!u||!u.alive)continue;
    if(c.ph==='sleep'){if(since>c.wake){c.ph='sit';c.t=0;u.dk=0;const yaw=Math.abs(c.door.x-c.b.x)<.1?PI:Math.atan2(c.door.x-c.b.x,0);seat(u,c.b.x+(c.door.x>c.b.x?.12:-.12),c.b.z,yaw,'sit',POSE.dressSit,false,PROPS.dressSit,c.b.y)}}
    else if(c.ph==='sit'){c.t+=dt;u.dk=c.t/4.5;if(c.t>3.3&&!c.helm){c.helm=1;hold(u,null);G.redress(u,{helm:u.helm0||null});AU.metal&&Math.hypot(u.x-P.x,u.z-P.z)<12&&AU.metal(u.x,u.y+1.5,u.z)}
      if(c.t>5){if(c.rack)c.rack.visible=false;c.ph='door';seat(u,c.door.x,c.door.z,PI,'stand',null,true)}}
    else if(c.ph==='door'){if(u.seat&&!u.seat.walk){const sl=R.slots[c.slot];c.ph='going';seat(u,sl.x,sl.z,0,'stand',POSE.attention,true)}}
    else if(c.ph==='going'){if(u.seat&&!u.seat.walk)c.ph='ranks'}}}
/* ---------------- waking: you lie in your bunk, sit up, swing your legs out and stand ---------------- */
function wakeCam(dt){const w=R.wk,C=R.C,L=C.bed&&C.bed.lie;w.t+=dt;if(!L||w.t>4){R.wk=null;return}const t=w.t,e=P.y+P.eye;
  const sit=sm((t-1.5)/1.2),up=sm((t-2.8)/1.1);const lx=L.x,ly=L.y+.3,lz=L.z+.55;
  const x=lerp(lerp(lx,lx+.25,sit),P.x,up),y=lerp(lerp(ly,L.y+.95,sit),e,up),z=lerp(lerp(lz,L.z,sit),P.z,up);
  const pitch=lerp(lerp(1.3,.05,sit),P.pitch,up),yaw=lerp(lerp(PI,-PI/2,sit),P.yaw,up);G.cam.position.set(x,y,z);G.cam.rotation.set(pitch,yaw,lerp(.25*(1-sit),0,up))}
const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
/* ---------------- start, tick, stop ---------------- */
function start(){ui();const steps=STEPS();R={steps,min:G.morningStart?G.morningStart():5*60+30,act:null,rc:null,t:0};
  // the transport leaves at a fixed time: the required duties fit with some time to spare, not every optional one as well
  R.dep=Math.ceil((R.min+steps.filter(x=>x.req).reduce((a,x)=>a+(x.min||0),0)+70)/15)*15;
  // live rounds are drawn from the quartermaster, not carried in camp
  R.ammo={mag:P.mag,res:P.res,gren:P.gren};if(era()>=2){P.mag=0;P.res=0;P.gren=0}P.unarmed=true;P.noMelee=true;STOOLS.clear();
  try{build()}catch(e){console.error(e)}try{const tt=(R.C||G.lifeWorld.state()||{}).tent;tt&&tt.fixRack&&tt.fixRack()}catch(e){console.error(e)}try{G.morningBuild&&G.morningBuild(G.lifeWorld.kit,R.C||G.lifeWorld.state(),duty,R)}catch(e){console.error(e)}const T=R.C&&R.C.tent;if(T){P.yaw=Math.atan2(-(T.x-.45-P.x),-(T.z-1.75-P.z))}draw();UI.p.style.display='block'}
function wake(){if(!R)return;const e=era();R.wk={t:0};R.awakeT=R.t;if(e<=1)AU.horn&&AU.horn(P.x+30,3,P.z-20);else if(e<=3)AU.drum&&AU.drum(P.x+25,1,P.z-15,true);else AU.officerWhistle&&AU.officerWhistle(P.x+15,1,P.z-10);
  say('Reveille',pickE({0:'The trumpet sounds. First light. Get up and get your kit on.',2:'The drums beat reveille. Up, dressed, and on parade.',4:'Reveille. Up, dressed, and outside for roll call.',6:'Reveille. Up, kit on, and stand to.'})+' (Your duties are listed on the right.)')}
const depName=()=>{const k=G.lifeWorld.rideKind&&G.lifeWorld.rideKind();if(G.rideName&&G.rideName[k]){const n=G.rideName[k];return n[0].toUpperCase()+n.slice(1)}return k==='truck'?'The truck':k==='wagon'?'The wagon':'The column'};
function depTick(){if(R.gone)return;const left=R.dep-R.min;
  if(left<=30&&!R.w30){R.w30=1;say(depName()+' leaves at '+hm(R.dep),'Half an hour. Finish what you must do.')}
  if(left<=15&&!R.w15){R.w15=1;G.lifeWorld.gather&&G.lifeWorld.gather();say('Fifteen minutes','The men are getting aboard. '+depName()+' leaves at '+hm(R.dep)+'.')}
  if(left<=0){R.gone=1;G.lifeWorld.gather&&G.lifeWorld.gather();if(!G.lifeWorld.riding())say(depName()+' is leaving!','You are not on it. It will not wait.');G.lifeWorld.depart&&G.lifeWorld.depart()}}
/* ---------------- where to go next: the place glows yellow, a yellow line runs to it along the ground, and its distance is shown ---------------- */
function tgtOf(id){const T=G.things||[],pos=t=>t.unit?{x:t.unit.x,y:t.unit.y+1,z:t.unit.z}:{x:t.x,y:t.y,z:t.z};
  if(id==='roll')return R.mark?{x:R.mark.x,y:G.H(R.mark.x,R.mark.z)+.1,z:R.mark.z,flat:1}:null;
  const live=t=>!(t.r===0)&&(!t.unit||t.unit.alive&&t.unit.root.visible!==false);
  const by={eat:t=>t.name==='breakfast'||(t.unit&&t.unit.camp==='cook'),water:t=>t.name==='the water barrel',dig:t=>t.kind==='spade',sentry:t=>t.kind==='sentry',
    letter:t=>R.env?t.kind==='post':t.kind==='letter',wash:t=>t.kind==='wash',clean:t=>t.kind==='clean',cook:t=>t.duty==='cook',board:t=>t.kind==='ride'}[id];
  const c=T.filter(t=>live(t)&&(t.duty===id||(by&&by(t))));if(!c.length)return null;
  let b=null,bd=1e9;for(const t of c){const p=pos(t),d=Math.hypot(p.x-P.x,p.z-P.z)-(t.prio&&t.prio()?50:0);if(d<bd){bd=d;b=p}}return b}
let WP=null;function wpMake(){const g=new THREE.Group();G.world.add(g);
  const y=new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.72,32),y);ring.rotation.x=-PI/2;g.add(ring);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,3.2,8,1,true),y.clone());beam.material.opacity=.35;g.add(beam);
  const chev=new THREE.Mesh(new THREE.ConeGeometry(.22,.4,4),y.clone());chev.rotation.x=PI;g.add(chev);
  const N=48,pts=new Float32Array(N*3),lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(pts,3));
  const line=new THREE.Line(lg,new THREE.LineDashedMaterial({color:0xffd23a,dashSize:.6,gapSize:.35,transparent:true,opacity:.85,depthWrite:false,fog:false}));line.frustumCulled=false;G.world.add(line);
  const el=document.createElement('div');el.style.cssText='position:fixed;z-index:31;pointer-events:none;transform:translate(-50%,-100%);font:700 13px/1.2 system-ui,sans-serif;color:#ffd23a;text-shadow:0 1px 3px #000,0 0 2px #000;text-align:center;white-space:nowrap';document.body.appendChild(el);
  WP={g,ring,beam,chev,line,pts,N,el}}
function wpKill(){if(!WP)return;G.world.remove(WP.g);G.world.remove(WP.line);WP.el.remove&&WP.el.remove();WP=null}
const pv=new THREE.Vector3();
function wpTick(dt){const n=next(),hide=!n||R.act||R.wk||R.rc||G.lifeWorld.riding()||!P.alive||(G.set&&G.set.waypoint===false);const t=hide?null:tgtOf(n.id);
  if(!t){if(WP){WP.g.visible=WP.line.visible=false;WP.el.style.display='none'}return}if(!WP)wpMake();
  const gy=G.H(t.x,t.z),fy=t.flat?t.y:(G.floorAt?G.floorAt(t.x,t.z,Math.min(t.y,gy+3)):gy),d=Math.hypot(t.x-P.x,t.z-P.z),pu=.5+.5*Math.sin(R.t*4);
  WP.g.visible=true;WP.g.position.set(t.x,fy+.05,t.z);WP.ring.scale.setScalar(1+pu*.15);WP.ring.material.opacity=.5+.35*pu;
  WP.beam.position.y=1.6;WP.beam.visible=d>4;WP.chev.position.y=2.3+pu*.2;WP.chev.rotation.y+=dt*2;
  // the line along the ground from your feet to the place, a little above the grass so it is not buried
  const N=WP.N,a=WP.pts,L=Math.max(0,d-.8),sc=L/Math.max(d,.01);for(let i=0;i<N;i++){const k=i/(N-1),x=P.x+(t.x-P.x)*k*sc,z=P.z+(t.z-P.z)*k*sc,hy=G.H(x,z);
    const f=G.floorAt?G.floorAt(x,z,hy+1.2):hy;a[i*3]=x;a[i*3+1]=Math.max(f,hy)+.08;a[i*3+2]=z}
  WP.line.geometry.attributes.position.needsUpdate=true;WP.line.computeLineDistances();WP.line.visible=d>=1.2;
  // the label: name and distance over the place, or at the edge of the screen pointing the way
  pv.set(t.x,fy+2.9,t.z).project(G.cam);const W=innerWidth,H=innerHeight;let sx=(pv.x*.5+.5)*W,sy=(-pv.y*.5+.5)*H;const behind=pv.z>1;if(behind){sx=W-sx;sy=H-sy}
  const off=behind||sx<0||sx>W||sy<0||sy>H;if(off){const cx=W/2,cy=H/2,dx=sx-cx,dy=sy-cy,k=Math.min((W/2-70)/Math.abs(dx||1),(H/2-50)/Math.abs(dy||1));sx=cx+dx*k;sy=cy+dy*k}
  WP.el.style.display='block';WP.el.style.left=sx+'px';WP.el.style.top=sy+'px';
  const ar=off?(Math.abs(sx-W/2)/W>Math.abs(sy-H/2)/H?(sx<W/2?'◀ ':'▶ '):(sy<H/2?'▲ ':'▼ ')):'';
  WP.el.innerHTML=`${ar}${n.title}<br><span style="font-size:15px">${d<10?d.toFixed(1):Math.round(d)} m</span>`}
/* ---------------- the post: the messenger takes your letter, gets on his horse, motorcycle or jeep, and goes ---------------- */
function postRide(){const e=era(),y=(G.war&&(G.war.by!=null?G.war.by:G.war.s))||1900;return e>=6||y>=1941?'jeep':e>=4&&y>=1910?'moto':'horse'}
function mkMount(kind){const K=G.lifeWorld.kit,g=new THREE.Group(),dk=K.mat(0x1a1a1a),ol=K.mat(era()>=6?0x5a5f48:0x4d5538,'metal');
  if(kind==='horse'){const hs=K.mat(0x5a3a24,null,{r:.8}),bl=K.mat(0x1a120c);K.box(.5,.55,1.4,hs,g,0,1.3,0);const nk=K.box(.3,.7,.3,hs,g,0,1.72,-.72);nk.rotation.x=-.55;K.box(.26,.26,.55,hs,g,0,1.98,-1.0);
    K.box(.06,.4,.5,bl,g,0,1.95,-.62).rotation.x=-.5;K.box(.08,.4,.08,bl,g,0,1.25,.72).rotation.x=.6;K.box(.52,.12,.5,K.mat(0x4a2e1a),g,0,1.62,.05);g.legs=[];for(const a of[-1,1])for(const c of[-1,1])g.legs.push(K.box(.12,1.05,.12,hs,g,a*.17,.52,c*.55));g.seatY=1.68;g.seatZ=.05}
  else if(kind==='moto'){const w=[];for(const z of[-.7,.7]){const t=A.cyl(.33,.33,.1,dk,g,0,.33,z,14);t.rotation.z=PI/2;w.push(t)}K.box(.08,.08,1.3,ol,g,0,.6,0);K.box(.25,.22,.45,ol,g,0,.78,-.2);
    K.box(.22,.06,.3,K.mat(0x3a2616),g,0,.85,.22);K.box(.6,.03,.03,dk,g,0,1.0,-.6);K.box(.05,.5,.05,dk,g,0,.75,-.62).rotation.x=-.3;K.box(.3,.3,.4,K.mat(0x4a3a22),g,.28,.62,.55);g.wheels=w;g.seatY=.88;g.seatZ=.2}
  else{const w=[];for(const z of[-1.0,1.0])for(const sd of[-1,1]){const t=A.cyl(.36,.36,.22,dk,g,sd*.68,.36,z,14);t.rotation.z=PI/2;w.push(t)}K.box(1.4,.55,3.2,ol,g,0,.75,0);K.box(1.3,.05,.9,ol,g,0,1.05,-.9);
    K.box(1.3,.45,.04,K.mat(0x223040,null,{m:.3,r:.2}),g,0,1.3,-.5);K.box(.5,.12,.45,K.mat(0x3a3020),g,.35,1.05,.2);K.box(.5,.12,.45,K.mat(0x3a3020),g,-.35,1.05,.2);
    const sp=A.cyl(.34,.34,.2,dk,g,0,.85,1.7,14);sp.rotation.x=PI/2;g.wheels=w;g.seatY=.85;g.seatZ=.2;g.seatX=-.35}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function buildPost(){const C=G.lifeWorld.state();if(!C||!C.ride)return;const K=G.lifeWorld.kit,x=C.ride.x+7,z=C.ride.z+4,kind=postRide();
  const g=mkMount(kind);g.position.set(x+1.2,G.H(x+1.2,z),z);G.world.add(g);
  const t=K.person('comrade',x,z,-PI/2,'stand',()=>postLetter());t.verb='give your letter to the messenger';t.kind='post';t.unit.camp='messenger';t.duty=null;
  R.post={u:t.unit,t,g,kind,x,z,ph:'wait'};
  if(kind==='horse')hold(t.unit,null)}
function postLetter(){if(!R||!R.post)return;const p=R.post;
  if(p.ph!=='wait'){say('The messenger','He has gone with the post.');return}
  if(!R.env){say('The messenger',pickE({0:'"Anything for home? Write it first; I leave when I am ready."',4:'"Got a letter for home? Write it and bring it over. I leave soon."',6:'"Mail goes out with me. Write it and bring it over."'}));return}
  act({dur:2.2,label:'Handing over your letter…',anim:'pickup',done:()=>{R.env=0;p.ph='mount';p.t=0;
    say('The messenger',pickE({0:'He tucks your letter into his satchel with the others and goes to his horse.',4:'"It\'ll be censored, mind. Nothing about where we are." He puts it in his dispatch bag.',6:'He drops it in the mail sack. "Goes out tonight."'}));
    hold(p.u,[['lhd','paper',0,-.05,.04,0]]);done('letter');G.lifeWorld.learnKind&&G.lifeWorld.learnKind('letter')}})}
function postTick(dt){const p=R&&R.post;if(!p||p.ph==='wait'||p.ph==='gone')return;p.t+=dt;const u=p.u,g=p.g;
  if(p.ph==='mount'){if(p.t<.2){G.unitSeat(u,{walk:true,door:{x:g.position.x-.8,z:g.position.z},spd:1.6,p:new V3(g.position.x-.8,G.H(g.position.x,g.position.z),g.position.z),yaw:PI,pose:'stand',fire:false})}
    else if(u.seat&&!u.seat.walk){hold(u,null);p.ph='ride';p.t=0;if(p.kind!=='horse'){AU.mech&&AU.mech('cock',g.position.x,1,g.position.z)}p.snd=p.kind!=='horse'&&AU.loop?AU.loop('truck'):null}}
  else if(p.ph==='ride'){const sp=p.kind==='horse'?Math.min(7,p.t*2):p.kind==='moto'?Math.min(14,p.t*4):Math.min(12,p.t*3);p.d=(p.d||0)+sp*dt;
    const x=g.position.x,z=g.userData.z0==null?(g.userData.z0=g.position.z):g.userData.z0;const nz=z-p.d,y=G.H(x,nz);g.position.set(x,y,nz);g.rotation.y=0;
    u.seat.p.set(x+(g.seatX||0),y+g.seatY-.45,nz+(g.seatZ||0));u.seat.pose='sit';u.seat.yaw=PI;
    if(g.legs)g.legs.forEach((l,i)=>l.rotation.x=Math.sin(p.t*11+i*1.7)*.6);if(g.wheels)g.wheels.forEach(w=>w.rotation.x-=sp*dt/.34);
    if(p.snd)p.snd.set(x,y+1,nz,.4,1);if(p.d>160){p.ph='gone';G.world.remove(g);u.root.visible=false;G.unitSeat(u,null);u.alive=false;p.snd&&p.snd.stop()}}}
function stop(){wpKill();G.drill&&G.drill.on()&&G.drill.stop();if(R&&R.post&&R.post.snd)R.post.snd.stop();R=null;if(UI.p)UI.p.style.display='none';if(UI.b)UI.b.style.display='none'}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);if(R){if(!G.battle||!G.battle.camp||!G.lifeWorld.inCamp()){stop();return r}
    R.t+=dt;R.min+=dt*(G.lifeWorld.riding()&&!G.lifeWorld.leaving()?(R.dep-R.min>16?6:.9):.25);depTick();if(Math.floor(R.t)!==R.lt){R.lt=Math.floor(R.t);draw()}try{postTick(dt)}catch(e){console.error(e)}try{wpTick(dt)}catch(e){console.error(e)}rollTick(dt);crewTick(dt);potTick(dt);
    if(R.ring)R.ring.material.opacity=.45+.3*Math.sin(R.t*4)}return r};
const _cv=G.clearVehicles;G.clearVehicles=function(){stop();return _cv.apply(this,arguments)};
const AN2POSE={dress:'dressSit',eat:'eat',wash:'wash',clean:'clean',dig:'dig',write:'write',cook:'stir',attention:'attention',sentry:null,map:null};
G.routine={R:()=>R,start,wake,stop,blocker,on:()=>!!R,busy:()=>!!(R&&(R.act||R.wk)),npcPose:(u,an,t)=>{const k=AN2POSE[an];if(k&&POSE[k]){u.dk=.5;POSE[k](u,t)}},
  hud:()=>{if(!R)return'';if(R.act)return R.act.label;const n=next();return n?(n.last?n.how[0].toUpperCase()+n.how.slice(1)+': '+n.title.toLowerCase():n.title+': '+n.how)+' · '+key()+' to use':''},
  clock:()=>R?hm(R.min):'',depart:()=>R?hm(R.dep):null,men:()=>R?(R.men||[]).concat((R.crew||[]).map(c=>c.u||c.unit||c).filter(u=>u&&u.root)):[],_done:id=>done(id,true),_R:()=>R};
})();
