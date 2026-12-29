/* No Man's Land — doors, hatches, tailgates and ramps. Every vehicle you can get into has a real way in, and it has to be
   opened first.
     Jeep          a door on each side, hinged at the front. Go to it, take the handle and swing it open; then get in.
                   The back has a tailgate (the spare wheel rides on it): pull it down and you go up to the machine gun.
     Tank          the driver's hatch on the hull top. In the headset you take the grab rail on the hull side to climb up onto
                   the deck, crouch, take the hatch handle and swing the lid up, then take the rim and drop in. On the screen,
                   E opens it from the ground.
     Halftrack     the rear door: swing it open, then you go to the gun.
     Carrier       the rear ramp: pull it down, then you go to the gun.
     Armoured car  a door on each side.
   How you get in is yours to choose (Settings): hop in (you climb in, the view travelling up and in) or teleport in (a blink
   to the seat). Going up to a gun in the back is always a teleport. Once you're in, the door stays as you left it (open)
   until you close it: take the handle on the inside and swing it shut, or press O. Or choose "close it behind me" and it
   shuts on its own. To get out, the door has to be open: swing it open (or E or O on the screen, X in the headset), then
   take the door frame (E or X again).
   In the headset the doors swing with your hand like real ones: the door turns on its hinge to follow the handle, and stays
   where you let go. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3,PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const isVR=()=>!!(G.vr&&G.vr.on&&G.vr.on());
const mode=()=>(G.set&&G.set.enterMode)==='teleport'?'teleport':'hop';
const autoClose=()=>(G.set&&G.set.doorClose)==='auto';
const wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
const ALL=[];
function bodyMat(v){let m=null;v.g.traverse(o=>{if(!m&&o.isMesh&&o.material&&o.material.map&&!o.userData.cab&&!o.userData.door)m=o.material});return m||new THREE.MeshStandardMaterial({color:0x4b5131,roughness:.7})}
let DKM=null,HDM=null;const dark=()=>DKM||(DKM=new THREE.MeshStandardMaterial({color:0x0c0c0b,roughness:1})),hmat=()=>HDM||(HDM=new THREE.MeshStandardMaterial({color:0x2a2a26,metalness:.65,roughness:.38}));
// one door: a panel on a pivot at its hinge; handles outside (and inside); a dark opening behind it that shows when it opens
function make(v,s){const piv=new THREE.Group();piv.position.copy(s.hinge);v.g.add(piv);const m=s.mat||bodyMat(v);
  const pan=s.disc?new THREE.Mesh(new THREE.CylinderGeometry(s.disc,s.disc,.05,22),m):new THREE.Mesh(new THREE.BoxGeometry(...s.size),m);pan.position.copy(s.panel);piv.add(pan);
  pan.castShadow=pan.receiveShadow=true;
  const hd=(p)=>{const h=new THREE.Mesh(new THREE.BoxGeometry(s.axis==='y'?.02:.14,s.axis==='y'?.03:.025,s.axis==='y'?.12:.025),hmat());h.position.copy(p);piv.add(h);return h};
  hd(s.handle);if(s.inner)hd(s.inner);if(s.extra)s.extra(piv);
  let hole=null;if(s.hole){hole=new THREE.Mesh(s.hole.disc?new THREE.CircleGeometry(s.hole.disc,20):new THREE.PlaneGeometry(s.hole.w,s.hole.h),dark());hole.position.copy(s.hole.p);hole.rotation.set(...(s.hole.r||[0,0,0]));v.g.add(hole);hole.visible=false}
  piv.traverse(o=>{o.userData.door=1});
  const e=Object.assign({v,piv,hole,ang:0,tgt:null},s);ALL.push(e);return e}
function apply(e){e.piv.rotation[e.axis]=e.sign*e.ang;if(e.hole)e.hole.visible=e.ang>.04}
// the ways into each kind of vehicle, in its own frame (forward is +z, the driver's side +x)
function entries(v){if(v._ent)return v._ent;if(!v.g)return[];v.g.updateMatrixWorld(true);const E=[];
  if(v.crew){// the jeep: two side doors hinged at the front, the tailgate with the spare wheel on it
    for(const sd of[1,-1])E.push(make(v,{kind:'door',seat:sd>0?'drive':'pass',axis:'y',sign:-sd,max:1.3,hinge:new V3(sd*.775,1.01,.35),size:[.04,.43,.8],panel:new V3(0,0,-.4),
      handle:new V3(sd*.03,.11,-.68),inner:new V3(-sd*.03,.11,-.68),frame:new V3(sd*.7,1.3,.3),approach:new V3(sd*1.25,0,-.1),inP:new V3(sd*.33,.72,-.05)}));
    E.push(make(v,{kind:'tailgate',seat:'gun',axis:'x',sign:-1,max:1.45,hinge:new V3(0,.8,-1.42),size:[1.2,.42,.04],panel:new V3(0,.21,0),handle:new V3(0,.39,-.035),teleport:true,
      frame:new V3(0,1.05,-1.5),approach:new V3(0,0,-2.3),hole:{w:1.08,h:.34,p:new V3(0,1.01,-1.405),r:[0,PI,0]},
      extra:p=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.24,16),new THREE.MeshStandardMaterial({color:0x1a1a18,roughness:.9}));t.rotation.x=PI/2;t.position.set(0,.2,-.16);p.add(t);const hb=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.25,10),hmat());hb.rotation.x=PI/2;hb.position.set(0,.2,-.17);p.add(hb)}}))}
  else if(!v.light){// a tank: the driver's hatch over the driver's seat, hinged on its outer side
    const ww1=!v.turret,ty=ww1?2.8:v.turret.position.y,hx=ww1?0:.42,hz=ww1?1.6:(v.hl||3.05)-1.3;
    E.push(make(v,{kind:'hatch',axis:'z',sign:1,max:1.9,hinge:new V3(hx-.3,ty+.03,hz),disc:.29,panel:new V3(.3,0,0),handle:new V3(.5,.05,0),inner:new V3(.3,-.05,0),
      frame:new V3(hx,ty+.12,hz),deckY:ty,hatchP:new V3(hx,ty,hz),hole:{disc:.27,p:new V3(hx,ty+.008,hz),r:[-PI/2,0,0]},
      extra:p=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.29,.02,6,22),hmat());r.rotation.x=PI/2;r.position.set(.3,0,0);p.add(r)}}))}
  else if(v.kind==='halftrack')E.push(make(v,{kind:'rear',axis:'y',sign:1,max:1.6,hinge:new V3(-.35,1.35,-3.02),size:[.7,.86,.04],panel:new V3(.35,0,0),handle:new V3(.62,0,-.035),inner:new V3(.62,0,.035),teleport:true,
      frame:new V3(0,1.35,-2.92),approach:new V3(0,0,-3.7),hole:{w:.66,h:.8,p:new V3(0,1.35,-3.005),r:[0,PI,0]}}));
  else if(v.kind==='armoredcar'){for(const sd of[1,-1])E.push(make(v,{kind:'door',axis:'y',sign:-sd,max:1.3,hinge:new V3(sd*1.02,1.3,.2),size:[.04,.9,.75],panel:new V3(0,0,-.375),handle:new V3(sd*.03,0,-.65),inner:new V3(-sd*.03,0,-.65),
      frame:new V3(sd*.95,1.6,.15),approach:new V3(sd*1.7,0,-.2),inP:new V3(sd*.3,.9,-.2),hole:{w:.7,h:.85,p:new V3(sd*1.005,1.3,-.175),r:[0,sd*PI/2,0]}}))}
  else E.push(make(v,{kind:'ramp',axis:'x',sign:-1,max:1.35,hinge:new V3(0,.5,-2.62),size:[1.4,1.3,.05],panel:new V3(0,.65,0),handle:new V3(0,1.2,-.04),inner:new V3(0,1.2,.04),teleport:true,
      frame:new V3(0,1.1,-2.5),approach:new V3(0,0,-3.4),hole:{w:1.3,h:1.2,p:new V3(0,1.15,-2.605),r:[0,PI,0]}}));
  return v._ent=E}
const isOpen=e=>e.ang>e.max*.55,nameOf=e=>({door:'door',hatch:'hatch',tailgate:'tailgate',rear:'rear door',ramp:'ramp'})[e.kind];
function sound(e){try{const p=e.v.g.localToWorld(e.hinge.clone());window.NMLAU&&NMLAU.metal&&NMLAU.metal(p.x,p.y,p.z)}catch(x){}}
function open(e){e.tgt=e.max;e.closeAt=0;sound(e)}
function close(e){e.tgt=0;e.closeAt=0}
function toggle(e){if(e.ang>e.max*.3)close(e);else open(e)}
// the headset: take hold of the handle and the door follows your hand round its hinge
const H=new V3();function handAng(e,w){e.v.g.updateMatrixWorld(true);H.copy(w);e.v.g.worldToLocal(H).sub(e.hinge);
  return e.axis==='y'?Math.atan2(H.x,H.z):e.axis==='x'?Math.atan2(H.z,H.y):Math.atan2(H.y,H.x)}
function grab(e,w){e.tgt=null;e.closeAt=0;e.gOff=handAng(e,w)-e.sign*e.ang}
function drag(e,w){const a=wrap(handAng(e,w)-e.gOff),was=e.ang;e.ang=cl(e.sign*a,0,e.max);apply(e);if(was>.02&&e.ang<=.02||was<e.max-.02&&e.ang>=e.max-.02)sound(e)}
// which door is yours, wherever you are
function vehNear(r){const out=[];for(const v of G.vehicles||[])if(v.alive&&v.team===0&&v.g&&Math.hypot(v.x-P.x,v.z-P.z)<r)out.push(v);return out}
function nearest(R){let best=null,bd=R||2.6;for(const v of vehNear(7))for(const e of entries(v)){let d;
    if(e.kind==='hatch')d=Math.max(0,Math.hypot(v.x-P.x,v.z-P.z)-Math.max(v.hw||1.4,v.hl||3)*.85);
    else{const p=v.g.localToWorld(e.approach.clone());d=Math.hypot(p.x-P.x,p.z-P.z)}
    if(d<bd){bd=d;best=e}}return best}
function mine(){if(P.seatV)return(entries(P.seatV)||[]).find(e=>e.seat==='pass');const r=P.ride;if(!r)return null;const o=r.obj;
  if(r.type==='jeep')return entries(o).find(e=>e.seat==='drive');if(r.type==='emp'&&o.jeep)return null;
  if(G.vehicles&&G.vehicles.includes(o)){const E=entries(o);if(E.length<2)return E[0]||null;// the side door nearer to your seat
    return E.slice().sort((a,b)=>Math.abs(a.frame.x)-Math.abs(b.frame.x))[0]}return null}
// getting in: a hop (you travel up and in) or a teleport (a blink to the seat)
let hop=null,fadeEl=null;
function blink(){if(isVR()){G.vrRide&&G.vrRide.fade&&G.vrRide.fade();return}if(!fadeEl){fadeEl=document.createElement('div');fadeEl.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:30;transition:opacity .28s'}if(!fadeEl.parentNode)document.body.appendChild(fadeEl);fadeEl.style.transition='none';fadeEl.style.opacity='1';requestAnimationFrame(()=>requestAnimationFrame(()=>{fadeEl.style.transition='opacity .35s';fadeEl.style.opacity='0'}))}
function seat(e){const v=e.v;P.deck=null;const ok=G.board(e.seat?{o:v,type:'jeep',seat:e.seat}:{o:v,type:v.type});if(ok!==false&&autoClose())e.closeAt=(G.time||0)+.7;return ok}
function enter(e){if(hop||!isOpen(e))return false;if(e.teleport||mode()==='teleport'){blink();seat(e);return true}
  const b=e.inP?e.v.g.localToWorld(e.inP.clone()):e.v.g.localToWorld(e.frame.clone()).add(new V3(0,-.9,0));hop={a:new V3(P.x,P.y,P.z),b,t:0,dur:.7,up:.55,done:()=>seat(e)};return true}
// a tank in the headset: climb up onto the deck beside the hatch first
function climbOn(v,sd){const e=entries(v)[0];if(!e||e.kind!=='hatch')return false;const hw=Math.max(.3,(v.hw||1.4)-.45),lp=new V3(cl(e.hatchP.x+sd*.55,-hw,hw),e.deckY,e.hatchP.z);
  const done=()=>{P.deck={v,lp,sd,walkT:0,px:P.x,pz:P.z}};if(mode()==='teleport'){blink();done();return true}
  hop={a:new V3(P.x,P.y,P.z),b:v.g.localToWorld(lp.clone()),t:0,dur:.8,up:.6,done};return true}
function stepOff(){const d=P.deck;if(!d)return;P.deck=null;const v=d.v,p=v.g.localToWorld(new V3(d.sd*((v.hw||1.4)+.8),0,d.lp.z));P.x=p.x;P.z=p.z;P.y=G.floorAt(P.x,P.z,(v.y||P.y)+3);P.ground=P.y;P.vx=P.vz=P.vy=0}
// E (and X in the headset): open what's shut, go through what's open
let viaE=false;const _brd=G.board;G.board=function(n){if(viaE&&n&&n.o&&n.o.g&&!(n.o.jeep)&&(n.type==='jeep'||n.type==='tank')){const E=entries(n.o);if(E.length){
    // the door for that seat, or the nearest
    let e=n.seat?E.find(x=>x.seat===n.seat):null;if(!e){let bd=1e9;for(const x of E){const p=x.approach?n.o.g.localToWorld(x.approach.clone()):n.o.g.localToWorld(x.hatchP.clone());const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<bd){bd=d;e=x}}}
    if(!isOpen(e)){open(e);hint(e);return true}return enter(e)}}return _brd.apply(this,arguments)};
const _int0=G.interact,_int=function(){viaE=true;try{return _int0.apply(this,arguments)}finally{viaE=false}};G.interact=function(){if(!P.alive)return _int.apply(this,arguments);if(hop)return true;if(P.deck){stepOff();return true}
  if(!P.ride&&!P.seatV){const e=nearest(2.6);if(e){if(!isOpen(e)){open(e);hint(e,true);return true}return enter(e)}return _int.apply(this,arguments)}
  const e=mine();if(e&&!isOpen(e)){open(e);G.banner&&G.banner(e.kind==='hatch'?'Hatch open':'Door open','Press '+(isVR()?'X':'E')+' again to get out');return true}
  return _int.apply(this,arguments)};
function hint(e,opened){const w=nameOf(e);G.banner&&G.banner(w[0].toUpperCase()+w.slice(1)+' open',(isVR()?'X':'E')+' again to '+(e.teleport?'go up to the gun':'get in'))}
// O: open or shut the door (yours if you're in, the nearest if you're not)
addEventListener('keydown',e=>{if(e.code!=='KeyO'||e.repeat||isVR())return;const st=window.NML&&NML.state&&NML.state();if(st!=='play')return;const d=(P.ride||P.seatV)?mine():nearest();if(d)toggle(d)});
// every frame: doors move toward where they're going; the hop carries you in; on a tank's deck you stay on it
const _up=G.updatePlayer;G.updatePlayer=function(dt){const K=G.keys;let saved=null;if(hop){saved={};for(const k of['KeyW','KeyA','KeyS','KeyD','Space'])if(K){saved[k]=K[k];K[k]=false}}
  const r=_up.apply(this,arguments);try{if(saved)for(const k in saved)K[k]=saved[k];tick(dt)}catch(e){if(!G._drErr){G._drErr=1;console.error('doors',e)}}return r};
function tick(dt){dt=Math.min(.1,dt||.016);
  for(const v of G.vehicles||[])if(v.g&&!v._ent)entries(v);
  for(const e of ALL){if(e.closeAt&&(G.time||0)>e.closeAt)close(e);if(e.tgt!=null){const s=Math.sign(e.tgt-e.ang),n=e.ang+s*dt*3.2;e.ang=(s>0?Math.min(n,e.tgt):Math.max(n,e.tgt));if(e.ang===e.tgt){if(e.tgt===0)sound(e);e.tgt=null}apply(e)}}
  if(hop){hop.t+=dt;const k=Math.min(1,hop.t/hop.dur),s=k*k*(3-2*k);P.x=hop.a.x+(hop.b.x-hop.a.x)*s;P.z=hop.a.z+(hop.b.z-hop.a.z)*s;P.y=hop.a.y+(hop.b.y-hop.a.y)*s+Math.sin(PI*k)*hop.up;P.vx=P.vz=P.vy=0;P.ground=P.y;
    if(k>=1){const h=hop;hop=null;h.done()}return}
  const d=P.deck;if(d){if(!d.v.alive||P.ride||!P.alive){P.deck=null;return}const VM=G.vrMove,K=G.keys||{},walk=VM?Math.hypot(VM.x,VM.z)>.5:!!(K.KeyW||K.KeyA||K.KeyS||K.KeyD);d.walkT=walk?d.walkT+dt:Math.max(0,d.walkT-dt);if(d.walkT>.45){stepOff();return}
    d.v.g.updateMatrixWorld(true);const w=d.v.g.localToWorld(d.lp.clone());P.x=w.x;P.z=w.z;P.y=w.y;P.ground=P.y;P.vx=P.vz=P.vy=0}
}
// the prompt on the screen says what E will do here (vehicles.js writes its own each frame, so this goes after it)
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{
  if(P.deck)G.prompt='E — climb down · open the hatch to get in';
  else if(!P.ride&&!P.seatV&&P.alive){const e=nearest(3.2);if(e)G.prompt='E — '+(isOpen(e)?(e.teleport?'go up to the gun':'get in'):'open the '+nameOf(e))+' · O — '+(isOpen(e)?'close':'open')+' it'}
  else{const e=mine();if(e&&!isOpen(e))G.prompt='E — open the '+nameOf(e)+' to get out · O — open it'}}catch(e){}return r};
// what the headset needs: points to take hold of, round you
function vrPoints(){const out=[];if(!P.alive)return out;const W=(v,p)=>v.g.localToWorld(p.clone());
  if(!P.ride&&!P.seatV){for(const v of vehNear(5))for(const e of entries(v)){v.g.updateMatrixWorld(true);
      if(e.kind==='hatch'&&!(P.deck&&P.deck.v===v)){const c=Math.cos(v.yaw),s=Math.sin(v.yaw),sd=((P.x-v.x)*c-(P.z-v.z)*s)>=0?1:-1;// the grab rail on the hull side, to climb up
        out.push({kind:'climb',p:W(v,new V3(sd*((v.hw||1.4)+.06),Math.min(1.35,(v.h||2)*.55),e.hatchP.z)),act:()=>climbOn(v,sd)});continue}
      e.piv.updateMatrixWorld(true);out.push({kind:'drag',e,p:e.piv.localToWorld(e.handle.clone())});
      if(isOpen(e))out.push({kind:'enter',e,p:W(v,e.frame),act:()=>enter(e)})}}
  else{const e=mine();if(e){e.piv.updateMatrixWorld(true);if(e.inner)out.push({kind:'drag',e,p:e.piv.localToWorld(e.inner.clone())});
      if(isOpen(e))out.push({kind:'exit',e,p:W(e.v,e.frame),act:()=>G.interact()})}}
  return out}
G.doors={entries,open,close,toggle,isOpen,grab,drag,enter,climbOn,stepOff,nearest,mine,vrPoints,hopping:()=>!!hop,onDeck:()=>!!P.deck,all:()=>ALL};
})();
