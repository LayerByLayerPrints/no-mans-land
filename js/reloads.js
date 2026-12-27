/* No Man's Land — how each real gun was actually loaded, step by step, in real seconds.
   A reload is a timeline: the gun's pose, where each hand goes (a gun part, a pouch, the mouth), what moves on the gun
   (bolt, charging handle, lever, hammer, rammer), what is in the hand (a magazine, a stripper clip, a cartridge, a cap),
   the sounds, and the moments rounds actually go in. player.js plays it.
   Targets: 'F' rest fore-hand, 'G' rest grip, ['g',x,y,z] on the gun, ['a',anchor,x,y,z] on a part, ['rod',dz] on the rammer, ['v',x,y,z] on the body. */
(function(){
const NG=window.NMLGUNS;
// gun poses: [dx,dy,dz, rx,ry,rz] added to the held pose
const PO={hip:[0,0,0,0,0,0],mag:[-.09,.1,.02,.32,.12,.55],magL:[-.06,.07,0,.22,.1,.38],port:[-.03,-.05,-.08,.14,.1,.45],portUp:[-.04,-.02,-.06,.3,.1,.5],
  open:[-.03,-.06,-.06,.28,.12,.38],roll:[-.03,-.04,-.06,.25,.1,1.25],prime:[-.06,-.1,.02,.15,-.25,.7],muz:[-.21,-.86,.14,1.3,-.2,0],hk:[-.07,.08,0,.28,.12,.5]};
// body points (view space): belt pouches, chest rig, mouth, cartridge box, cap pouch
const BD={chest:['v',-.06,-.46,-.2],beltL:['v',-.16,-.62,-.08],beltR:['v',.14,-.6,-.06],belly:['v',.04,-.56,-.2],mouth:['v',.03,-.2,-.26],box:['v',.24,-.62,.1],caps:['v',.2,-.5,-.08],flask:['v',.12,-.42,-.12],drop:['v',-.1,-.9,-.2]};

/* the timeline builder: everything in seconds */
function T(){const p={gun:[[0,...PO.hip]],L:[[0,'F']],R:[[0,'G']],ch:{},props:[],curl:[],snd:[],ev:[],magHand:[],magHide:[],t:0};
  const self={p,
    pose(t,k){p.gun.push([t,...(typeof k==='string'?PO[k]:k)]);return self},
    L(t,g){p.L.push([t,g]);return self},R(t,g){p.R.push([t,g]);return self},
    c(name,t,v){(p.ch[name]||(p.ch[name]=[])).push([t,v]);return self},
    prop(t0,t1,k,side){p.props.push([t0,t1,k,side]);return self},
    curl(t0,t1,side,v){p.curl.push([t0,t1,side,v]);return self},
    s(t,k){p.snd.push([t,k]);return self},
    ev(t,k,a){p.ev.push([t,k,a]);return self},
    mh(t0,t1){p.magHand.push([t0,t1]);return self},mx(t0,t1){p.magHide.push([t0,t1]);return self},
    end(t){p.rl=t;// normalise to 0..1 and close every track at the rest pose
      const n=x=>x/t;p.gun.push([t*.97,...PO.hip],[t,...PO.hip]);p.L.push([t,'F']);p.R.push([t,'G']);
      p.gun.forEach(f=>f[0]=n(f[0]));p.L.forEach(f=>f[0]=n(f[0]));p.R.forEach(f=>f[0]=n(f[0]));for(const k in p.ch)p.ch[k].forEach(f=>f[0]=n(f[0]));
      for(const a of[p.props,p.curl,p.magHand,p.magHide])a.forEach(f=>{f[0]=n(f[0]);f[1]=n(f[1])});p.snd.forEach(f=>f[0]=n(f[0]));p.ev.forEach(f=>f[0]=n(f[0]));
      for(const k of['gun','L','R'])p[k].sort((a,b)=>a[0]-b[0]);for(const k in p.ch)p.ch[k].sort((a,b)=>a[0]-b[0]);return p}};return self}
const MG=['m',.035,-.07,0],MB=['m',.035,-.1,0],MD=['m',.035,-.24,.02];

/* ---------- detachable magazines ---------- */
// AK pattern: the new magazine's lip knocks the paddle and sweeps the old one out; hook the front lug, rock it back to the click; empty, the right hand reaches over to the charging handle on the right and racks it
function ak(empty){const r=T();r.pose(.22,'mag').L(.3,MG).s(.42,'click').c('magRX',.32,0).c('magRX',.55,.4).mh(.45,.7).L(.62,MD).ev(.7,'dropMag').mx(.7,1.05).s(.8,'drop')
  .L(.98,BD.chest).mh(1.05,1.45).L(1.3,['m',.03,-.1,-.05]).c('magRX',1.05,-.4).c('magRX',1.45,-.4).L(1.45,MG).c('magRX',1.72,0).L(1.72,MB).s(1.7,'in').s(1.74,'click');
  if(!empty)return akk();
  return r.pose(1.85,'mag').L(2.05,'F').R(2.05,['a','bolt',.02,-.01,.0]).c('boltZ',2.2,0).c('boltZ',2.32,1).s(2.3,'bolt').c('boltZ',2.42,0).s(2.42,'bolt').R(2.4,['a','bolt',.02,-.01,.09]).R(2.7,'G').pose(2.85,'hip').end(3.05)}
// AR-15 pattern: right index on the release, the empty falls free; seat the new one, tap it; empty, slap the bolt catch on the left side
const TUG=['m',.035,-.13,0];
// with rounds left, nobody throws a magazine away: the partial one goes back in the pouch, and the round in the chamber stays (30+1)
function ar15k(){const r=T();r.p.plus1=1;r.pose(.2,'magL').L(.32,MG).s(.36,'click').mh(.36,.78).L(.5,MD).ev(.62,'keepMag').L(.74,BD.beltL).s(.76,'flap').mx(.62,1.12).L(.98,BD.chest).mh(1.12,1.5).L(1.14,MD).L(1.36,MG).s(1.37,'in').L(1.44,MB).s(1.46,'click').L(1.53,TUG).L(1.6,MB).pose(1.68,'hip').L(1.82,'F').end(2.25);return r.p}
// AK, not empty: thumb the paddle, rock the partial one forward and out, pouch it; hook and rock in a fresh one; tug
function akk(){const r=T();r.p.plus1=1;r.pose(.22,'mag').L(.3,MG).s(.42,'click').c('magRX',.32,0).c('magRX',.55,.4).mh(.45,.85).L(.62,MD).ev(.7,'keepMag').L(.84,BD.beltL).s(.86,'flap').mx(.7,1.25).L(1.1,BD.chest).mh(1.25,1.62).L(1.42,['m',.03,-.1,-.05]).c('magRX',1.25,-.4).c('magRX',1.58,-.4).L(1.58,MG).c('magRX',1.84,0).L(1.84,MB).s(1.82,'in').s(1.86,'click').L(1.93,TUG).L(2.0,MB).pose(2.08,'hip').L(2.2,'F').end(2.55);return r.p}
function ar15(empty){const r=T();r.pose(.2,'magL').s(.28,'click').ev(.3,'dropMag').mx(.3,.95).s(.5,'drop').L(.45,BD.chest).mh(.95,1.25).L(.95,['m',.035,-.26,.03]).L(1.15,MD).L(1.25,MG).s(1.25,'in').L(1.32,MB).s(1.34,'click');
  if(!empty)return ar15k();
  return r.L(1.5,['g',-.04,.01,.06]).s(1.55,'bolt').curl(1.45,1.6,'l',.2).L(1.75,'F').pose(1.8,'hip').end(2.25)}
// FAL / M14: rock in like the AK, the charging handle is on the left for the FAL (left hand reaches over)
function fal(empty){const r=T();r.pose(.22,'mag').L(.3,MG).s(.4,'click').c('magRX',.32,0).c('magRX',.55,.35).mh(.45,.72).L(.62,MD).ev(.72,'dropMag').mx(.72,1.1).s(.82,'drop')
  .L(1.0,BD.chest).mh(1.1,1.5).L(1.35,['m',.03,-.1,-.05]).c('magRX',1.1,-.35).c('magRX',1.5,-.35).L(1.5,MG).c('magRX',1.75,0).L(1.75,MB).s(1.76,'click');
  if(!empty)return r.pose(1.9,'hip').L(2.1,'F').end(2.4);
  return r.L(1.95,['a','bolt',-.02,-.01,0]).c('boltZ',2.05,0).c('boltZ',2.18,1).s(2.17,'bolt').c('boltZ',2.28,0).s(2.28,'bolt').L(2.5,'F').pose(2.6,'hip').end(2.85)}
// G3: the "HK slap" — cock the handle back and lock it up first, change the magazine, then slap the handle down
function g3(empty){const r=T();let t=0;if(empty){r.pose(.2,'hk').L(.3,['a','bolt',-.02,0,0]).c('boltZ',.35,0).c('boltZ',.5,1).s(.48,'bolt');t=.65}
  r.pose(t+.2,'mag').L(t+.3,MG).s(t+.35,'click').mh(t+.35,t+.6).L(t+.55,MD).ev(t+.6,'dropMag').mx(t+.6,t+.95).s(t+.7,'drop').L(t+.85,BD.chest).mh(t+.95,t+1.25).L(t+1.1,MD).L(t+1.25,MG).L(t+1.32,MB).s(t+1.32,'in');
  if(empty)r.L(t+1.5,['a','bolt',-.02,.03,.08]).s(t+1.62,'slap').s(t+1.64,'bolt').c('boltZ',t+1.58,1).c('boltZ',t+1.64,0).curl(t+1.5,t+1.7,'l',.1);if(!empty)r.c('boltZ',0,0);
  return r.L(t+1.85,'F').pose(t+1.9,'hip').end(t+2.2)}
// box-magazine semi-automatics (M1 carbine, G43, SVT-40, MAS-49): press the catch, pull the magazine, stow it, seat a full one; empty, rack the operating handle
function boxsemi(empty){const r=T();r.pose(.2,'magL').L(.3,MG).s(.36,'click').mh(.36,.62).L(.58,MD).L(.75,BD.beltL).ev(.75,'stowMag').mx(.62,1.15).L(1.0,BD.chest).mh(1.15,1.42).L(1.15,MD).L(1.32,MG).L(1.42,MB).s(1.42,'in').s(1.45,'click');
  if(!empty)return r.pose(1.6,'hip').L(1.75,'F').end(2.0);
  return r.R(1.65,['a','bolt',.03,-.01,0]).c('boltZ',1.75,0).c('boltZ',1.88,1).s(1.86,'bolt').c('boltZ',1.96,0).s(1.96,'bolt').R(2.25,'G').L(1.8,'F').pose(2.3,'hip').end(2.5)}

/* ---------- the M1 Garand: eight rounds in an en-bloc clip ---------- */
// empty, the clip has already pinged out and the bolt is locked open; the right hand fetches a clip, the thumb presses it down,
// and the hand chops away to the side as the bolt slams forward (keeping the thumb out of its way)
function garand(empty){const r=T();let t=0;if(!empty){// partly fired: pull the operating rod back, and the clip and its rounds spring out
    r.pose(.2,'portUp').R(.25,['a','bolt',.04,0,.0]).c('boltZ',.3,0).c('boltZ',.45,1).ev(.45,'clipOut').s(.45,'ping');t=.55}
  else r.c('boltZ',0,1);
  r.pose(t+.2,'portUp').R(t+.3,'G').R(t+.6,BD.beltR).prop(t+.62,t+1.18,'clip','r').R(t+.95,['g',0,.19,.06]).R(t+1.12,['g',0,.1,.06]).s(t+1.12,'in').ev(t+1.12,'add',8)
   .R(t+1.2,['a','bolt',.07,.02,-.04]).c('boltZ',t+1.18,1).c('boltZ',t+1.24,0).s(t+1.24,'bolt').curl(t+1.1,t+1.3,'r',.15).R(t+1.5,'G').pose(t+1.6,'hip');return r.end(t+1.8)}

/* ---------- bolt-action rifles ---------- */
function boltOpen(r,t){r.pose(t+.12,'port').R(t+.14,['a','bolt',.065,-.03,.02]).c('boltR',t+.16,0).c('boltR',t+.26,1).s(t+.24,'cock').c('boltZ',t+.28,0).c('boltZ',t+.42,1).s(t+.42,'bolt').ev(t+.42,'case');return t+.5}
function boltClose(r,t,clipFly){r.R(t,['a','bolt',.065,-.03,.02]).c('boltZ',t+.04,1).c('boltZ',t+.2,0).s(t+.2,'bolt');if(clipFly)r.ev(t+.12,'stripOff');r.c('boltR',t+.22,1).c('boltR',t+.32,0).s(t+.32,'cock').R(t+.55,'G').pose(t+.6,'hip');return t+.75}
// one stripper clip: right hand from the pouch to the charger guides, thumb strips the rounds down into the magazine
function strip(r,t,n,keepClip){r.R(t+.1,BD.belly).prop(t+.3,t+(keepClip?1.45:1.2),'strip','r').R(t+.55,['g',0,.2,.09]).R(t+.68,['g',0,.17,.09]).s(t+.68,'in')
  .R(t+.95,['g',0,.12,.09]).s(t+.9,'rounds').ev(t+.95,'add',n).curl(t+.68,t+1.0,'r',.25);
  if(keepClip)r.R(t+1.25,['g',.01,.21,.09]).ev(t+1.45,'stripDrop').R(t+1.45,['g',.06,.2,.2]);return t+(keepClip?1.5:1.0)}
function single(r,t,where){r.R(t+.1,BD.belly).prop(t+.32,t+.72,'round','r').R(t+.5,where||['g',.0,.11,.08]).R(t+.66,['g',0,.085,.07]).s(t+.66,'in').ev(t+.68,'add',1);return t+.78}
function boltStrip(n,o){const r=T();let t=boltOpen(r,0);
  if(n>=5){t=strip(r,t,5,o.keep);if(n>5)t=strip(r,t,n-5,o.keep)}else for(let i=0;i<n;i++)t=single(r,t);
  return r.end(boltClose(r,t,!o.keep&&n>=5))}
function boltSingles(n,o){const r=T();let t=boltOpen(r,0);for(let i=0;i<n;i++)t=single(r,t,o.gate?['g',.05,.0,.02]:null);return r.end(boltClose(r,t,false))}
// Mannlicher-type en-bloc (Carcano, Gewehr 88, Hanyang): the whole clip goes in with its rounds and stays in the magazine
// partly fired: the left thumb presses the clip latch at the front of the trigger guard and the packet springs up out of the action
// (the hand catches it and the loose rounds go back in the pouch). Then: open the pouch flap, take a fresh packet, turn it the right way
// (the packet only goes in one way up), start it into the open action, thumb down on the top round against the follower spring
// until the clip latch clicks over it, slide the thumb off, and close the bolt, which strips the top round off the packet.
function boltEnbloc(n,partial){const r=T();let t=boltOpen(r,0);
  if(partial){r.L(t+.05,['g',0,-.055,.1]).curl(t+.05,t+.4,'l',.6).s(t+.28,'latch').ev(t+.3,'clipOut').R(t+.32,['g',.02,.2,.08]).curl(t+.32,t+.6,'r',.55).R(t+.6,BD.belly).s(t+.62,'rounds').L(t+.55,'F');t+=.7}
  r.R(t+.1,BD.belly).s(t+.12,'flap').curl(t+.18,t+.3,'r',.8)            // into the pouch
   .prop(t+.3,t+1.55,'clip','r').R(t+.5,['g',.02,.3,.12])                // out, lifted to the eye
   .R(t+.62,['g',0,.24,.09]).R(t+.72,['g',0,.2,.085]).s(t+.72,'in')         // turned, lined up, started into the well
   .R(t+.95,['g',0,.15,.08]).s(t+.95,'rounds').curl(t+.72,t+1.3,'r',.3)    // thumb on the top round, pressing against the spring
   .R(t+1.15,['g',0,.115,.08]).R(t+1.25,['g',0,.105,.08]).s(t+1.25,'latch').ev(t+1.27,'add',n) // the latch clicks over the clip
   .R(t+1.45,['g',.05,.13,.05]);                                          // the thumb slides off sideways
  r.pose(t+.35,'portUp').pose(t+1.4,'port');
  return r.end(boltClose(r,t+1.55,false))}

/* ---------- single-shot breechloaders ---------- */
const MZL=['a','muzzle',-.03,-.03,.34],LV=['a','lever',0,-.06,.03],HAM=['g',.03,.06,.1];
function martini(){const r=T();r.pose(.12,'open').R(.15,LV).c('lever',.2,0).c('lever',.4,1).s(.38,'lever').ev(.42,'case').R(.5,BD.beltR).prop(.75,1.2,'round','r').R(1.0,['g',0,.1,.1]).R(1.15,['g',0,.07,.07]).s(1.15,'in').ev(1.15,'add',1).R(1.3,LV).c('lever',1.35,1).c('lever',1.5,0).s(1.5,'lever');return r.end(1.85)}
function rolling(cap){const r=T();r.pose(.12,'open').R(.15,HAM).c('cock',.18,0).c('cock',.3,1).s(.3,'cock').R(.38,['a','lever',0,.02,.02]).c('lever',.42,0).c('lever',.55,1).s(.55,'lever').ev(.58,'case')
  .R(.75,BD.beltR).prop(1.0,1.4,cap?'paper':'round','r').R(1.25,['g',0,.1,.1]).R(1.38,['g',0,.07,.07]).s(1.38,'in').ev(1.38,'add',1).R(1.5,['a','lever',0,.02,.02]).c('lever',1.55,1).c('lever',1.68,0).s(1.68,'lever');
  let t=1.75;if(cap){r.R(t+.2,BD.caps).prop(t+.4,t+.75,'cap','r').R(t+.65,['g',.035,.05,.09]).s(t+.7,'click');t+=.85}return r.end(t+.35)}
function snider(roll){const r=T();r.pose(.12,'open').R(.15,HAM).c('cock',.18,0).c('cock',.3,1).s(.3,'cock').R(.38,['a','lever',.02,.03,0]).c('lever',.42,0).c('lever',.6,1).s(.6,'lever').R(.7,['a','lever',.02,.03,.06]).s(.72,'out');
  let t=.8;if(roll){r.pose(.8,'roll').ev(.95,'case').pose(1.05,'open');t=1.1}else r.ev(.75,'case');
  r.R(t+.2,BD.beltR).prop(t+.45,t+.85,'round','r').R(t+.7,['g',0,.1,.1]).R(t+.82,['g',0,.07,.07]).s(t+.82,'in').ev(t+.82,'add',1).R(t+.95,['a','lever',.02,.03,0]).c('lever',t+1.0,1).c('lever',t+1.15,0).s(t+1.15,'lever');return r.end(t+1.5)}
// turn-bolt single shots (Dreyse, Chassepot, Gras, Berdan, Murata); the needle guns take a paper cartridge and cock separately
function turnbolt(paper,needle){const r=T();let t=0;r.pose(.12,'open');if(needle){r.R(.15,['a','lever',0,0,.08]).s(.25,'cock');t=.3}
  r.R(t+.12,['a','lever',0,0,.02]).c('lever',t+.15,0).c('lever',t+.4,1).s(t+.38,'bolt');if(!paper)r.ev(t+.4,'case');
  r.R(t+.55,BD.beltR).prop(t+.8,t+1.2,paper?'paper':'round','r').R(t+1.05,['g',0,.1,.12]).R(t+1.18,['g',0,.07,.08]).s(t+1.18,'in').ev(t+1.18,'add',1).R(t+1.3,['a','lever',0,0,.06]).c('lever',t+1.33,1).c('lever',t+1.6,0).s(t+1.6,'bolt');
  t+=1.65;if(needle){r.R(t+.15,['a','lever',0,0,.12]).s(t+.3,'cock');t+=.35}return r.end(t+.35)}

/* ---------- muzzle-loaders ---------- */
// rammer out, turned and started in the muzzle, rammed home (more strokes for a patched rifle ball), drawn and returned
function ram(r,t,strokes){r.R(t,['rod',-.5]).c('rod',t,0).c('rod',t+.5,1.05).s(t+.15,'out').R(t+.62,['rod',-.98]);for(let i=0;i<=strokes;i++){const a=t+.7+i*.38;r.c('rod',a,.45).c('rod',a+.19,.75).s(a+.19,'ram')}
  const e=t+.9+strokes*.38;r.R(e+.05,['rod',-.98]).R(e+.2,['rod',-.5]).c('rod',e+.1,1.05).c('rod',e+.6,0).s(e+.62,'in');return e+.7}
// flintlock drill: half-cock, open the pan, bite the cartridge, prime, shut the pan, cast about, powder, ball and paper down the barrel, ram, return the rammer, full cock
function flint(rifled){const r=T();r.pose(.35,'prime').R(.45,['a','cock',0,.03,0]).c('cock',.4,0).c('cock',.55,.5).s(.55,'cock').s(.75,'click')
  .R(.95,BD.box).prop(1.15,3.6,'paper','r').R(1.45,BD.mouth).s(1.55,'paper').R(1.9,['g',.04,.045,-.02]).s(2.0,'pour').R(2.15,['g',.035,.06,-.01]).s(2.2,'click')
  .pose(2.5,'prime').pose(2.9,'muz').L(2.55,'F').L(2.95,MZL).R(3.15,['a','muzzle',0,.06,0]).s(3.25,'pour').R(3.55,['a','muzzle',0,.04,0]);
  let t=ram(r,3.85,rifled?4:1);r.pose(t+.1,'muz').L(t+.12,MZL).L(t+.55,'F').pose(t+.55,'prime').R(t+.65,['a','cock',0,.03,0]).c('cock',t+.7,.5).c('cock',t+.85,1).s(t+.85,'cock').ev(t+.85,'add',1);return r.end(t+1.15)}
// percussion rifle-musket (Springfield, Enfield, Minié): no priming; cap the nipple at the end
function perc(){const r=T();r.pose(.4,'muz').L(.45,MZL).R(.6,BD.box).prop(.8,2.2,'paper','r').R(1.1,BD.mouth).s(1.2,'paper').R(1.6,['a','muzzle',0,.06,0]).s(1.7,'pour').R(2.05,['a','muzzle',0,.04,0]);
  let t=ram(r,2.35,1);r.pose(t+.2,'muz').L(t+.22,MZL).L(t+.6,'F').pose(t+.6,'prime').R(t+.7,['a','cock',0,.03,0]).c('cock',t+.7,0).c('cock',t+.85,.5).s(t+.85,'cock').R(t+1.15,BD.caps).prop(t+1.35,t+1.75,'cap','r').R(t+1.6,['a','cock',.0,.0,-.03]).s(t+1.65,'click')
   .R(t+1.8,['a','cock',0,.03,0]).c('cock',t+1.85,.5).c('cock',t+1.98,1).s(t+1.98,'cock').ev(t+1.98,'add',1);return r.end(t+2.25)}
// matchlock: take the burning match off, prime from the flask, shut the pan, a charge from the bandolier, a ball from the mouth, ram, match back on and blow it bright
function match(){const r=T();r.pose(.35,'prime').R(.5,['a','cock',0,.04,-.02]).c('cock',.5,1).c('cock',.75,0).s(.75,'click').R(1.0,BD.flask).R(1.4,['g',.04,.045,-.02]).s(1.45,'pour').R(1.7,['g',.035,.06,-.01]).s(1.75,'click')
  .pose(2.1,'muz').L(1.8,'F').L(2.15,MZL).R(2.4,BD.chest).R(2.8,['a','muzzle',0,.06,0]).s(2.9,'pour').R(3.3,BD.mouth).prop(3.45,3.9,'round','r').R(3.85,['a','muzzle',0,.04,0]);
  let t=ram(r,4.15,1);r.pose(t+.2,'muz').L(t+.22,MZL).L(t+.6,'F').pose(t+.6,'prime').R(t+.8,['a','cock',0,.04,-.02]).c('cock',t+.8,0).c('cock',t+1.0,1).s(t+1.0,'click').R(t+1.25,BD.mouth).s(t+1.35,'pour').ev(t+1.4,'add',1);return r.end(t+1.7)}

/* ---------- pistols ---------- */
// a magazine pistol: thumb the catch, the empty one falls; a fresh one from the belt up into the grip, heel it home;
// run dry, the slide is locked back: pull it and let it fly forward
function pmag(empty){const r=T();r.pose(.14,'magL').s(.2,'click').ev(.24,'dropMag').mx(.24,.86).s(.4,'drop').L(.36,BD.beltL).mh(.82,1.04).L(.66,['m',0,-.2,.01]).L(.88,['m',0,-.12,0]).L(1.0,['m',0,-.07,0]).s(1.0,'in').s(1.03,'click');
  if(!empty){r.p.plus1=1;return r.L(1.2,'F').pose(1.25,'hip').end(1.45)}   // a round stays in the chamber: 7 + 1
  r.c('boltZ',0,.35).c('boltZ',1.1,.35).L(1.2,['a','bolt',-.012,.012,-.01]).c('boltZ',1.26,.35).c('boltZ',1.34,.4).s(1.34,'bolt').c('boltZ',1.4,0).L(1.5,'F');return r.pose(1.55,'hip').end(1.75)}
// a revolver: open the gate (or swing the cylinder, or break the frame), the empties out, then round by round from the belt
function pcyl(need,gid){const r=T();const fast=gid==='webley';r.pose(.18,'open').L(.3,['a','eject',.01,0,0]).s(.34,'click');let t=.4;
  if(fast){r.pose(.5,'port').s(.55,'drop');t=.7}else{for(let i=0;i<Math.min(3,need);i++){r.R(t,['a','eject',.02,-.005,-.02]).s(t+.1,'drop');t+=.22}}
  for(let i=0;i<need;i++){r.L(t+.05,BD.beltL).prop(t+.12,t+.42,'round','l').L(t+.3,['a','eject',.012,.004,.0]).s(t+.38,'in').ev(t+.38,'add',1);t+=fast?.34:.48}
  return r.L(t+.1,'F').s(t+.12,'click').pose(t+.2,'hip').end(t+.4)}

/* which drill a gun gets */
const STY={ak47:'ak',akm:'ak',type56:'ak',ak74:'ak',ak74m:'ak',aks74u:'ak',galil:'ak',svd:'ak',m16a1:'ar15',m16a2:'ar15',m4:'ar15',m4iron:'ar15',fal:'fal',l1a1:'fal',falwood:'fal',m14:'fal',g3:'g3',
  garand:'garand',m1carbine:'boxsemi',g43:'boxsemi',svt40:'boxsemi',mas49:'boxsemi',sks:'stripsemi',
  smle:'strip',gew98:'strip',k98:'strip',mauser93:'strip',m1903:'strip',arisaka:'strip',arisaka99:'strip',mas36:'strip',mosin:'stripKeep',mosin91:'stripKeep',
  carcano:'enbloc',hanyang:'enbloc',lebel:'singles',krag:'gate',leemetford:'singles',m1903scope:'singles',
  martini:'martini',rolling:'rolling',springfield73:'trapdoor',sharps:'sharps',snider:'snider',dreyse:'needle',chassepot:'paperbolt',gras:'turnbolt',berdan:'turnbolt',murata:'turnbolt',
  springfield61:'perc',enfield53:'perc',minie:'perc',percussion:'perc',baker:'rifle',longrifle:'rifle',arquebus:'match',tanegashima:'match',matchlock:'match'};
function styleOf(gid,w,scoped){if(scoped&&w.type==='bolt')return'singles';if(gid&&STY[gid])return STY[gid];if(w&&w.pistol)return w.type==='musket'?'flint':NG&&NG.loadOf&&NG.loadOf(gid)==='cyl'?'pcyl':'pmag';
  return{ar:'ar15',semi:'garand',bolt:'strip',breech:'martini',musket:'flint'}[w.type]||null}
// a reload for this gun, given how many rounds it needs; null keeps the old generic animation
function plan(gid,w,mag,res,scoped){const st=styleOf(gid,w,scoped);if(!st)return null;const need=Math.min(w.mag-mag,res),empty=mag<=0;let p;
  switch(st){case'ak':p=ak(empty);break;case'ar15':p=ar15(empty);break;case'fal':p=fal(empty);break;case'g3':p=g3(empty);break;case'boxsemi':p=boxsemi(empty);break;
    case'garand':p=garand(empty);p.refill=1;break;
    case'stripsemi':p=boltStrip(Math.min(need,10)>=10?10:need,{keep:false});p.semi=1;break;
    case'strip':p=boltStrip(need,{keep:false});break;case'stripKeep':p=boltStrip(need,{keep:true});break;
    case'enbloc':p=boltEnbloc(empty?need:Math.min(w.mag,res+mag),!empty);break;
    case'singles':p=boltSingles(need,{});break;case'gate':p=boltSingles(need,{gate:1});break;
    case'martini':p=martini();break;case'rolling':p=rolling(false);break;case'sharps':p=rolling(true);break;case'trapdoor':p=snider(false);break;case'snider':p=snider(true);break;
    case'needle':p=turnbolt(true,true);break;case'paperbolt':p=turnbolt(true,false);break;case'turnbolt':p=turnbolt(false,false);break;
    case'pmag':p=pmag(empty);break;case'pcyl':p=pcyl(need,gid);break;
    case'perc':p=perc();break;case'flint':p=flint(false);break;case'rifle':p=flint(true);break;case'match':p=match();break}
  if(p){p.style=st;p.empty=empty;try{p.fing=fingers(p)}catch(e){p.fing=[]}}return p}
// the fingers, read off what the hands are doing: hooking a bolt or charging handle, the index laid along a fresh magazine,
// the index or thumb on the release, the heel of the hand driving a magazine home, the thumb stripping rounds off a clip,
// a finger and thumb pinching a single round, cap or cartridge
function fingers(p){const F=[],st=p.style;
  for(const side of['L','R']){const K=p[side];for(let i=0;i<K.length;i++){const g=K[i][1];if(!Array.isArray(g))continue;const nx=i+1<K.length?K[i+1][0]:K[i][0]+.1,t0=Math.max(0,K[i][0]-.05),t1=K[i][0]+(nx-K[i][0])*.6;
    if(g[0]==='a'&&g[1]==='bolt')F.push([t0,t1,side.toLowerCase(),'hook']);else if(g[0]==='a')F.push([t0,t1,side.toLowerCase(),'grip']);else if(g[0]==='rod')F.push([t0,t1,side.toLowerCase(),'pinch'])}}
  for(const[a,b]of p.magHand)F.push([a,b,'l','magGrip']);
  for(const[a,b,k,sd]of p.props){const s=sd||'l';if(k==='strip'||k==='clip'){F.push([a,a+(b-a)*.4,s,'pinch']);F.push([a+(b-a)*.4,b,s,'thumbPress'])}
    else if(/round|cart|cap|paper|ball|bullet/.test(k))F.push([a,b,s,'pinch']);else F.push([a,b,s,'grip'])}
  const fin=p.snd.find(e=>e[1]==='in');
  for(const[t,k]of p.snd){if(k==='in'){if(/^(ak|fal|g3|boxsemi|ar15)$/.test(st))F.push([t-.035,t+.04,'l','heel']);else if(/garand|enbloc/.test(st))F.push([t-.06,t+.03,'r','thumbPress'])}else if(k==='slap')F.push([t-.05,t+.05,'l','open']);else if(k==='latch')F.push([t-.05,t+.03,'r','thumbPress']);
    else if(k==='rounds'){const pr=p.props.find(q=>t>=q[0]-.02&&t<=q[1]+.02);F.push([t-.06,t+.02,pr&&pr[3]||'r','thumbPress'])}
    else if(k==='click'&&(!fin||t<fin[0])&&/^(ak|fal|g3|boxsemi|ar15)$/.test(st))F.push([t-.06,t+.03,st==='ar15'?'r':'l',st==='ar15'?'pressIdx':'thumbPress']);
    else if(k==='bolt'&&st==='ar15')F.push([t-.06,t+.03,'l','thumbPress'])}
  return F}

/* the guns as fired: real magazine, cyclic rate and fire modes */
const ST={m16a1:{rate:.075,auto:1},m16a2:{rate:.07,auto:1,burst:3},m4:{rate:.067,auto:1,burst:3},m4iron:{rate:.067,auto:1,burst:3},ak47:{rate:.1,auto:1},akm:{rate:.1,auto:1},type56:{rate:.1,auto:1},
  ak74:{rate:.09,auto:1},ak74m:{rate:.09,auto:1},aks74u:{rate:.085,auto:1},fal:{rate:.09,auto:1},falwood:{rate:.09,auto:1},l1a1:{rate:.12,auto:0},g3:{rate:.1,auto:1},galil:{rate:.09,auto:1},m14:{rate:.12,auto:0},
  garand:{rate:.15},m1carbine:{rate:.12},sks:{rate:.15},svt40:{rate:.15},g43:{rate:.16},mas49:{rate:.16},
  smle:{rate:.85},leemetford:{rate:.9},mosin:{rate:1.15},mosin91:{rate:1.15},lebel:{rate:1.2},carcano:{rate:1.0},krag:{rate:1.0},gew98:{rate:1.05},k98:{rate:1.05},m1903:{rate:1.0}};
function stats(gid,w){if(!gid||!NG)return w;const o=Object.assign({},w),s=ST[gid];if(NG.MAGS&&NG.MAGS[gid])o.mag=NG.MAGS[gid];else if(gid==='carcano')o.mag=6;else if(gid==='lebel')o.mag=8;
  if(s){if(s.rate)o.rate=s.rate;if(s.auto!=null)o.auto=!!s.auto;o.burst=s.burst||0}if(o.mag!==w.mag)o.res=Math.round(w.res*o.mag/w.mag);return o}
window.NMLRL={plan,stats,styleOf,PO,BD};
})();
