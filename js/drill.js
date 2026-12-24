/* No Man's Land — drills. The everyday jobs of a soldier, done step by step with your own hands, each step teaching what it was
   for: hold the mouse button to work (pour, oil, fill), press at the right moment, work the mouse back and forth (scrub, sharpen,
   pull through), or answer the sergeant (keys 1, 2, 3). What you learn goes into your notebook. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const era=()=>G.war?G.war.era:4;
const yr=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
const wt=()=>{const W=NMLDATA.WEAPONS[G.pw&&G.pw()];return W?W.type:null};
let D=null,el=null;
function ui(){if(el)return el;if(!document.createElement)return null;el=document.createElement('div');el.id='drill';
  el.style.cssText='position:fixed;left:50%;bottom:118px;transform:translateX(-50%);width:min(560px,92vw);z-index:40;pointer-events:none;background:rgba(14,14,12,.78);border:1px solid rgba(240,220,170,.25);border-radius:10px;padding:12px 16px;font:500 14px/1.4 system-ui,sans-serif;color:#efe6cf;text-shadow:0 1px 2px #000;display:none';
  el.innerHTML='<div class="h" style="font:600 11px/1 system-ui;letter-spacing:.14em;text-transform:uppercase;opacity:.7;display:flex;justify-content:space-between"><span class="t"></span><span class="n"></span></div><div class="s" style="font-weight:650;font-size:16px;margin:8px 0 6px"></div><div class="bar" style="height:8px;background:rgba(255,255,255,.12);border-radius:4px;position:relative;overflow:hidden"><div class="f" style="height:100%;width:0;background:#d8b860"></div><div class="z" style="position:absolute;top:0;height:100%;background:rgba(120,220,120,.45);display:none"></div><div class="m" style="position:absolute;top:-2px;width:3px;height:12px;background:#fff;display:none"></div></div><div class="o" style="margin-top:8px"></div><div class="x" style="margin-top:8px;font-size:13px;opacity:.88;font-style:italic"></div>';
  document.body.appendChild(el);return el}
const $=s=>el&&el.querySelector(s);
function show(){const S=D.steps[D.i];if(!ui())return;el.style.display='block';$('.t').textContent=D.title;$('.n').textContent=(D.i+1)+' / '+D.steps.length;$('.s').textContent=S.say;
  $('.bar').style.display=S.t==='quiz'?'none':'block';$('.z').style.display=S.t==='tap'?'block':'none';$('.m').style.display=S.t==='tap'?'block':'none';
  if(S.t==='tap'){const z=zoneOf(S);$('.z').style.left=(z[0]*100)+'%';$('.z').style.width=((z[1]-z[0])*100)+'%'}
  $('.o').innerHTML=S.t==='quiz'?S.opts.map((o,k)=>`<div style="margin:3px 0"><b style="display:inline-block;width:22px;text-align:center;border:1px solid rgba(255,255,255,.4);border-radius:4px;margin-right:8px">${k+1}</b>${o}</div>`).join(''):
    `<span style="opacity:.75;font-size:12px">${{hold:'Hold the left mouse button',tap:'Click when the marker is in the green',wiggle:'Move the mouse left and right (or hold the left button)'}[S.t]}</span>`;
  $('.x').textContent=D.last||''}
function next(fact){const S=D.steps[D.i];D.last=fact||S.fact||'';if(S.fact)D.learned.push(S.fact);D.i++;D.p=0;D.ph=0;D.miss=0;D.armed=false;AU.mech&&AU.mech('click');
  if(D.i>=D.steps.length){const d=D;D=null;setTimeout(()=>{if(el&&!D)el.style.display='none'},2600);if(el){$('.s').textContent='Done.'+(d.quiz?` You answered ${d.right} of ${d.quiz} correctly.`:'');$('.o').innerHTML='';$('.bar').style.display='none';$('.x').textContent=d.last}
    try{const LN=G.learn||window.NMLLEARN;if(d.learned.length&&LN&&LN.read)LN.read('drill:'+d.id+':'+era(),d.title,d.learned.join(' '))}catch(e){}d.done&&d.done(d);return}show()}
const ZW=.2;const zoneOf=S=>{const c=(S.zone[0]+S.zone[1])/2,h=Math.max((S.zone[1]-S.zone[0])/2,ZW);return[Math.max(0,c-h),Math.min(1,c+h)]};
function run(spec,done){D=Object.assign({i:0,p:0,ph:0,last:'',learned:[],right:0,quiz:0,armed:false,done},spec);show();return true}
function tick(dt){if(!D)return;const S=D.steps[D.i];if(!S)return;const l=!!(G.mouse&&G.mouse.l);if(!l)D.armed=true;const press=l&&D.armed;
  if(S.t==='hold'){if(press){D.p+=dt/(S.dur||2);if(Math.random()<dt*2)AU.mech&&AU.mech(S.snd||'rustle')}if(el)$('.f').style.width=Math.min(100,D.p*100)+'%';if(D.p>=1)next()}
  else if(S.t==='tap'){D.ph+=dt*Math.max(.22,(S.spd||.7)*.62*Math.pow(.8,D.miss||0));const m=(Math.sin(D.ph*Math.PI*2-Math.PI/2)+1)/2;if(el){$('.m').style.left=(m*100)+'%';$('.f').style.width=(D.p*100)+'%'}
    if(press&&!D.down){D.down=1;const z=zoneOf(S);if(m>=z[0]-.03&&m<=z[1]+.03){D.p+=1/(S.n||1);AU.mech&&AU.mech(S.snd||'in');if(D.p>=.999)next()}else{D.miss=(D.miss||0)+1;AU.mech&&AU.mech('click');if(el)$('.x').textContent=(S.miss||'Too early or too late. Again.')+(D.miss>1?' (slowing it down)':'')}}if(!l)D.down=0}
  else if(S.t==='wiggle'){if(press){D.p+=dt/((S.work||2400)/650);if(Math.random()<dt*3)AU.mech&&AU.mech(S.snd||'rustle')}if(el)$('.f').style.width=Math.min(100,D.p*100)+'%';if(D.p>=1)next()}}
function mouse(dx){if(!D)return false;const S=D.steps[D.i];if(!S||S.t!=='wiggle')return false;D.p+=Math.abs(dx)/(S.work||2400);if(Math.sign(dx)!==D.sd&&Math.abs(dx)>6){D.sd=Math.sign(dx);if(Math.random()<.5)AU.mech&&AU.mech(S.snd||'rustle')}return true}
function key(code){if(!D)return false;const S=D.steps[D.i];if(!S||S.t!=='quiz')return false;const k={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2}[code];if(k==null||k>=S.opts.length)return false;
  D.quiz++;const ok=k===S.ans;if(ok)D.right++;next((ok?'Right. ':'No: '+S.opts[S.ans]+'. ')+(S.fact||''));return true}
if(typeof addEventListener==='function')addEventListener('keydown',e=>{if(D&&!e.repeat&&key(e.code)){e.preventDefault();e.stopImmediatePropagation()}},true);
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{tick(dt)}catch(e){console.error(e)}return r};

/* ---------------- what each job is, by age and weapon ---------------- */
const Q=(say,opts,ans,fact)=>({t:'quiz',say,opts,ans,fact});
const H=(say,dur,fact,snd)=>({t:'hold',say,dur,fact,snd});
const W=(say,work,fact,snd)=>({t:'wiggle',say,work,fact,snd});
const T=(say,n,fact,zone,snd)=>({t:'tap',say,n,fact,zone:zone||[.42,.58],snd});
const LIB={
 clean(){const e=era(),t=wt();
  if(e<=1||!t||t==='bow'||t==='xbow')return{title:e<=1?'Sharpen and oil':'Care of your weapons',steps:[
    W('Draw the edge along the whetstone, from heel to point',2600,'A whetstone was spat on or wetted; dragging the edge across it, always at the same angle, raises a fresh, keen edge.','out'),
    H('Wipe the blade with the oiled rag',1.6,'Iron rusts overnight in dew and sweat. Olive oil or tallow kept a film between the blade and the air.'),
    t==='bow'?H('Wax the bowstring',1.4,'Beeswax kept a linen or hemp bowstring from fraying and from soaking up water; archers carried spares under their caps, out of the rain.'):H('Check the rivets of your shield rim and grip',1.2,'A loose shield boss or split rim could cost your life; soldiers mended their own kit and paid for what they lost.'),
    Q('The centurion asks: why oil the blade?',['To make it shine for parade','To keep the air and wet off it, so it does not rust','To make it cut deeper'],1,'Rust pits the iron and weakens the edge; a blade left wet for a night could be ruined.')]};
  if(e<=3)return{title:'Clean your musket',steps:[
    H('Pour hot water down the barrel',2,'Black powder leaves a fouling of salts that draws water from the air and eats the barrel; hot water dissolves it.','pour'),
    W('Work the rag on the ramrod up and down the bore',2800,'A worm or jag on the rod held a rag to scrub the bore. Fouling also made the next ball harder to ram home.','ram'),
    H('Oil the lock: the frizzen, the springs, the cock',1.6,'A dry or rusty lock misfires. On a flintlock, a worn flint was knapped or replaced every 20 or 30 shots.'),
    Q('The sergeant asks: why does black powder fouling ruin a barrel?',['It is acid and eats the steel at once','It draws moisture from the air, and the barrel rusts','It sets hard like cement'],1,'The fouling is hygroscopic: it soaks up water, and the wet salts rust the iron. Muskets were cleaned the same day they were fired.')]};
  if(e<=5)return{title:'Clean your rifle',steps:[
    T('Lift the bolt handle and draw the bolt out',1,'The bolt is cleaned on its own, and taking it out lets you clean the bore from the breech.',[.4,.6],'bolt'),
    W('Pull the cord through the bore with the flannel patch',2600,'British soldiers used a weighted cord called a pull-through, with a 4-by-2 inch flannel patch; American soldiers, a jointed rod.','rustle'),
    H('Oil the bolt and the working parts lightly',1.5,'Too much oil picks up dust and sand; too little and the bolt rusts or sticks. A thin film is right.'),
    Q('The sergeant asks: why clean from the breech, not the muzzle?',['It is quicker','A rod at the muzzle can wear the crown, and that spoils accuracy','The bore only gets dirty at the back'],1,'The crown, the very end of the bore, is where the bullet leaves. A nick or wear there throws shots off.')]};
  return{title:'Clean your weapon',steps:[
    T('Clear it first: magazine out, bolt back, look in the chamber',1,'Every cleaning starts by making the weapon safe. Many accidents happen with weapons thought to be empty.',[.35,.65],'cock'),
    T('Push out the takedown pin and open the receiver',1,'Field stripping takes the weapon into its main groups: upper and lower receiver, bolt carrier, charging handle.',[.42,.58],'click'),
    W('Scrub the carbon off the bolt and carrier',2600,'Rifles that work by gas blow hot gas and carbon back into the action; the bolt tail and the carrier get the worst of it.','rustle'),
    H('Lubricate the bolt and carrier',1.5,'In sand and dust soldiers argued over oil: enough to run, not so much that it picks up grit.'),
    Q('The sergeant asks: the first thing before cleaning any weapon?',['Take off the sling','Make it safe: magazine out and the chamber checked empty','Wipe it down'],1,'Clearing first, every time, is the rule because the one time you skip it is the time there is a round in the chamber.')]}},
 water(){const e=era(),y=yr();const st=[H(e<=3?'Hold the flask under the water':'Fill the water bottle',1.6,'Water was the soldier\'s first need: on a hot march a man could need several litres a day.','pour')];
  if(e>=5&&y>=1940)st.push(T('Drop in the purification tablets',1,y>=1980?'Iodine and later chlorine-based tablets kill most germs in water; the water tastes of them.':'From the Second World War, soldiers were issued tablets (such as halazone) to make doubtful water safe.',[.4,.6],'in'),
    Q('How long before you drink it?',['Straight away','About thirty minutes, after shaking it','A full day'],1,'Tablets need time to work: about half an hour, longer in very cold or dirty water.'));
  else if(e===4)st.push(Q('The water cart\'s water tastes of chlorine. Why?',['It is chlorinated, to kill typhoid and dysentery','It has been stored in tin','It is sea water'],0,'Water carts were dosed with chloride of lime. Typhoid inoculation and clean water cut disease on the Western Front far below earlier wars.'));
  else st.push(Q('Where do you fill from?',['Downstream of the camp, where it is easy','Upstream of the camp and the horse lines','Any still pond'],1,'Disease killed more soldiers than battle in many wars before the twentieth century. Dysentery and typhoid came from fouled water.'));
  return{title:'Water',steps:st}},
 draw(){const e=era(),t=wt();if(e<=1)return null;
  if(e<=3)return{title:'Draw cartridges',steps:[T('Take the paper cartridges into your cartridge box',3,'A paper cartridge held the powder and the ball together. You bit it open, primed the pan, and rammed the rest down.',[.4,.62],'in'),
    Q('How many rounds a minute could a trained musketman fire?',['About three','About ten','One'],0,'A well-drilled soldier could load and fire three times a minute; in battle, smoke, fear and fouling made it fewer.')]};
  if(e<=5)return{title:'Draw ammunition',steps:[T('Press the rounds into the clips: five to a clip',5,'Rounds came in clips (chargers) of five, so a rifle could be loaded from the top in seconds instead of one round at a time.',[.42,.6],'in'),
    Q('How many rounds did a rifleman usually carry?',['About 20','About 120 to 150 in pouches and a bandolier','About 1,000'],1,'Infantrymen carried roughly 100 to 150 rounds into an attack, more if a bandolier was handed out.')]};
  return{title:'Load your magazines',steps:[T('Press the rounds into the magazine',6,'Many soldiers loaded a 30-round magazine with one or two fewer, to ease the spring and make it seat reliably.',[.42,.6],'in'),
    Q('Why tap the magazine after you put it in?',['For luck','To make sure it is seated and locked, so it does not drop or misfeed','To settle the rounds'],1,'A magazine that is not fully seated can fall out or fail to feed the next round.')]}},
 inspect(){const e=era(),y=yr();const qs={0:Q('The centurion asks: what is the pilum for?',['Stabbing at close quarters','Throwing before contact; its thin iron shank bends on impact','Planting as a stake'],1,'The soft iron shank bent when it struck, so the enemy could not throw it back, and a pilum stuck in a shield dragged it down.'),
   1:Q('The captain asks: who keeps the watch at night?',['Nobody, the camp is behind the lines','Sentries, relieved through the night','Only the officers'],1,'Every army kept sentries and watchwords; sleeping on watch could be punished by death.'),
   2:Q('The sergeant asks: why do we fight in lines and fire together?',['It looks good','Muskets were inaccurate; many fired at once hit more and broke the enemy','To save ammunition'],1,'A smoothbore musket ball rarely hit a single man aimed at beyond about 80 metres; volleys made up for it.'),
   3:Q('The sergeant asks: what changed with the rifled musket and Minié ball?',['Nothing','Accurate range grew several times over, and frontal charges became slaughter','It fired faster'],1,'Rifled muskets were accurate to several hundred metres, which made close-order assaults far more costly.'),
   4:Q('The sergeant asks: what is the "mad minute"?',['A rum ration','Fifteen aimed shots in a minute at a target 300 yards away','A charge across no man\'s land'],1,'Pre-war British regulars trained to fire at least fifteen aimed rounds a minute with the bolt-action Lee-Enfield.'),
   5:Q('The sergeant asks: why spread out on the move?',['To look bigger','So one shell or burst does not hit the whole section','To get lost less'],1,'Artillery and machine guns made bunched men easy targets; spacing of several metres between men became the rule.'),
   6:Q('The sergeant asks: your rifle stops firing. What do you do?',['Shake it','Tap the magazine, rack the charging handle, fire again','Call for another rifle'],1,'The immediate action drill: tap (seat the magazine), rack (chamber a fresh round), and bang (try to fire).')};
  return{title:'Inspection',steps:[qs[Math.min(6,e)]]}},
 wash(){const e=era();return{title:e>=4?'Wash and shave':'Wash',steps:[H('Splash water on your face and neck',1.2,'Lice, scabies and skin infections spread fast in crowded camps; a daily wash was an order, not a choice.','pour'),
   e<=1?W('Scrape the oil and dirt off with the strigil',2000,'Romans cleaned themselves with oil scraped off with a curved strigil; soap was used as a medicine, not for washing.','rustle'):W('Shave: short strokes, with the grain',2000,e>=4?'Soldiers had to be clean-shaven: in the First World War partly so a gas mask could seal against the face.':'A daily shave was part of a soldier\'s turnout, inspected on parade.','rustle')]}},
 cook(){const e=era();return{title:'The cook fire',steps:[W('Blow on the embers to bring the fire up',1800,'Cooks kept fires small and hot. A big, smoky fire shows the enemy where you are.','rustle'),
   T('Feed a stick in under the pot',3,'Dry hardwood burns hot with little smoke; green wood smokes and spits.',[.4,.62],'drop'),
   Q('Why boil the water before it is drunk or used?',['To make it taste better','Boiling kills the germs of dysentery and typhoid','It cools quicker'],1,'Boiling water for a minute or more kills almost all the germs that cause disease.')]}},
 sentry(){const e=era();const pw=e<=1?'the watchword':e<=3?'the parole and countersign':'the password';return{title:'Sentry',steps:[
   T('Someone is coming up the road in the half light. Bring your weapon up',1,'A sentry\'s first job is to see and hear; the second to stop anyone, friend or not, until they are known.',[.35,.65],'cock'),
   Q('What do you do?',['Shoot at once','Challenge: "Halt! Who goes there?", and ask for '+pw,'Let him pass: he is probably ours'],1,'Sentries challenged anyone approaching and asked for '+pw+', which was changed daily, so spies and stragglers could be told apart.'),
   Q('He gives the right answer. Then?',['Let him come forward to be seen, one at a time','Ask him to go round','Fire a warning shot'],0,'Even with the right word, the sentry has him advance to be recognised before he is let through.')]}},
 brief(){const c=G.war||{};return{title:'Orders',steps:[Q('The officer asks: if I fall, who commands?',['Nobody: fall back','The next senior: the sergeant, then the corporal','The youngest soldier'],1,'Every army sets out the chain of command before an attack, so a unit keeps fighting when its leader is hit.'),
   Q('And what do you do if you are separated from your section?',['Go back to camp','Join the nearest unit of your side and keep going to the objective','Wait where you are'],1,'Soldiers were told to attach themselves to the nearest friendly unit: a man alone is no use and in danger.')]}},
 dig(){const e=era();return{title:e>=4?'Dig in':'Fatigue duty',steps:[W('Dig: blade in, foot down, lever, throw',3200,e>=4?'A fire trench was dug deep enough to stand in, with a fire step to shoot from and the spoil thrown forward as a parapet.':'Roman legionaries dug a ditch and rampart around every marching camp, every night.','dirt'),
   Q(e>=4?'Why is a trench dug in zig-zags (traverses)?':'Why fortify a camp every night?',e>=4?['To drain the rain','So a shell or an enemy in the trench cannot hit everyone along it','To make it longer']:['For exercise','So the army can never be caught by surprise in the open','To store food'],1,
   e>=4?'Traverses stopped blast and splinters travelling along the trench, and stopped an enemy who got in from firing straight along it.':'A marching camp with ditch and palisade let a Roman army rest safely in hostile country.')]}}};
G.drill={run,on:()=>!!D,state:()=>D,mouse,key,lib:LIB,stop:()=>{D=null;if(el)el.style.display='none'}};
})();
