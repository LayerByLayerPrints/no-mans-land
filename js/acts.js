/* No Man's Land — a note in the corner for nearly everything you do: each action, the first time you do it in a battle, gets a
   short true note on how soldiers of that age did the same thing. They wait for a lull like the others, and go in your journal. */
(function(){
const G=NMLG,P=G.P;
const era=()=>G.war?G.war.era:4;
// [title, text by age: function of era]
const A={
fwd:['On the move',e=>e<=1?'Infantry marched in step to keep formation; Roman legionaries trained to cover about 30 km in five hours carrying their kit.':e<=3?'Armies marched at about 100 paces a minute. On a long march soldiers dropped from heat and exhaustion.':'Infantry move in single file or spread out, a few metres apart, so a single shell or burst cannot hit many.'],
jump:['Over the obstacle',e=>e<=3?'Ditches, hedges and walls broke up formations; men crossing them were most exposed.':'Soldiers train on assault courses of walls, ditches and wire, so climbing under fire becomes habit.'],
crouch:['Making yourself small',e=>'A crouching man is a smaller target and steadier when he shoots. Soldiers learn to move bent low between pieces of cover.'],
prone:['Lying flat',e=>e<=2?'Musket infantry rarely lay down: a man on the ground could not reload a muzzle-loader easily.':'Lying flat is the steadiest firing position and the safest from shell splinters, which fly up and outward.'],
leanL:['Looking around cover',e=>'Soldiers are taught to fire around the side of cover, not over the top, and from the side that shows the least of them.'],
fmode:['Choosing the fire mode',e=>'Most armies teach aimed single shots. Automatic fire empties a magazine in a few seconds and is hard to control, so it is kept for close range or suppression.'],
nade:['Throwing a grenade',e=>e<=4?'Trench fighters threw grenades into bays and dugouts before going in; bombers were specially trained for it.':'A grenade is thrown from cover with a shout of warning to friends, and the thrower ducks at once: fragments fly far.'],
melee:['Close quarters',e=>e<=1?'Most killing in ancient and medieval battles happened when one side broke and men turned their backs.':e<=3?'The bayonet charge usually ended before the bayonets met: one side ran.':'Hand-to-hand fighting was rare in modern war, but trench raiders carried clubs, knives and sharpened spades.'],
scope:['Aiming',e=>e<=2?'Muskets had no real sights; soldiers were taught to level the barrel at the enemy, not to aim at one man.':'Aimed fire means breathing out, holding still and squeezing the trigger slowly so the shot does not pull.'],
order:['Giving orders',e=>e<=1?'Orders on an ancient field were given by voice, trumpet and standard; men watched the standard more than the general.':e<=3?'Drums and bugles carried orders through the noise; each call had a meaning every soldier knew.':'Junior leaders give short, clear orders: who, what, where. In the noise, hand signals often work better than shouting.'],
bandage:['First aid',e=>e<=2?'Most wounded men were tended by comrades or left until after the battle; field hospitals were often a barn or a tent.':e<=4?'Every soldier carried a field dressing, usually sewn into his tunic, and was taught to put it on himself or a friend.':'Modern soldiers learn to stop bleeding first: pressure, a dressing, and a tourniquet on a limb.'],
strike:['Calling for air support',e=>'Ground troops mark their own position with smoke or panels so pilots can tell friend from foe; mistakes still happened.'],
drone:['Drones',e=>'Cheap drones now give every unit its own eye in the sky, and can drop grenades or fly into targets.'],
sprint_breath:['Holding your breath',e=>'Marksmen breathe out and pause at the bottom of the breath for the shot; held too long, the sights start to shake.']};
// things that happen rather than keys you press
const S={
first_shot:['Firing',e=>e<=1?'Archers shot in volleys on command to drop a cloud of arrows on the enemy.':e<=3?'A smoothbore musket kicked hard and made a cloud of smoke; after a few volleys you could hardly see the enemy.':'A rifle shot cracks past the target faster than sound; soldiers learn to judge where fire comes from by the crack and the thump.'],
hit:['Hit',e=>'Wounded men often felt a blow like a punch or a kick, not pain, at first. Shock and blood loss come later.'],
mantle:['Climbing',e=>'Getting over a wall or parapet under fire was one of the most dangerous moments of an attack; men went over together.'],
swim:['In the water',e=>'Most soldiers in history could not swim, and heavy kit drowned many at river crossings and landings.'],
ride:['Mounted',e=>e<=3?'A soldier\'s horse needed about 10 kg of fodder a day; feeding horses was a huge part of an army\'s supply.':'Motor vehicles freed armies from the horse but tied them to fuel; a tank could burn several litres a kilometre.'],
fall:['A hard landing',e=>'Soldiers learn to land with bent knees and roll; twisted ankles and broken legs put many men out of action, especially paratroopers.'],
talk:['Comrades',e=>'Soldiers fight above all for the men beside them. Studies of combat motivation keep finding that loyalty to the small group matters most.'],
water:['Water',e=>'A soldier needs several litres of water a day, far more in heat. Thirst was a constant torment in summer campaigns.'],
kit:['Picking over the field',e=>'Soldiers took food, ammunition and boots from the dead; after big battles, local people did the same.'],
radio:['Signals',e=>e===4?'In 1914–18 the telephone was the main link to the guns; lines were laid and mended under fire by signallers.':'The radio operator was a priority target: cut communications and a unit cannot call for help.'],
map:['Observation',e=>'Observers watched the enemy for hours, noting every movement and new piece of earthwork; good intelligence saved lives.'],
horse:['Animals',e=>'Armies used horses, mules, oxen, dogs and pigeons. Millions of animals died in the world wars alone.'],
person:['The men beside you',e=>'Soldiers fight above all for the men beside them. Many kept up friendships with their comrades for the rest of their lives.']};
let sent={};const note=(id,X)=>{if(sent[id])return;sent[id]=1;try{const L=window.NMLLEARN;if(L&&L.note)L.note('act:'+id+':'+era(),X[0],X[1](era()))}catch(e){}};
const _pa=G.playerAction;G.playerAction=function(a){const r=_pa.apply(this,arguments);try{if(G.battle&&!G.battle.camp&&P.alive){const W=G.weap&&G.weap();const ok=!(a==='nade'&&era()<4)&&!(a==='fmode'&&!(W&&(W.auto||W.burst)));if(A[a]&&ok)note(a,A[a]);if(a==='leanR'&&!G.prompt)note('leanL',A.leanL)}}catch(e){}return r};
const _ot=G.onThing;G.onThing=function(t){try{if(t&&S[t.kind])note(t.kind,S[t.kind]);if(t&&t.bot)note('person',S.person)}catch(e){}return _ot?_ot.apply(this,arguments):undefined};
let mag0=null,hp0=null,air=false,vy=0,lastB=null;
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{const b=G.battle;if(!b||b.camp||!P.alive){mag0=null;return r}
    if(b!==lastB){lastB=b;mag0=null;hp0=P.hp;sent={}}
    if(mag0!=null&&P.mag<mag0&&P.state!=='reload')note('first_shot',S.first_shot);mag0=P.mag;
    if(hp0!=null&&P.hp<hp0-4)note('hit',S.hit);hp0=P.hp;
    if(P.mantle)note('mantle',S.mantle);if(P.swim)note('swim',S.swim);if(P.ride)note('ride',S.ride);
    if(P.ads>.9&&G.keys&&(G.keys.ShiftLeft||G.keys.ShiftRight))note('breath',A.sprint_breath);
    const inAir=P.y>(P.ground||P.y)+.1;if(inAir)vy=Math.min(vy,P.vy||0);if(air&&!inAir&&vy<-7)note('fall',S.fall);if(!inAir)vy=0;air=inAir;
    if(G.keys&&G.keys.KeyW)note('fwd',A.fwd);
  }catch(e){console.error(e)}return r};
G.acts={A,S};
})();
