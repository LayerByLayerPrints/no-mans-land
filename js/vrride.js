/* vrride.js: getting into things and working them with your own hands, as you would for real.
   In VR
     Getting in   walk up to a jeep, a tank, a gun or a horse and reach out: the door handle, the side of the hull, the gun's
                  handles or the saddle glows yellow. Squeeze the grip on it and you climb in (the picture dips to dark for a
                  moment so the move doesn't make you sick). X still works too.
     Sitting      you sit where the driver (gunner, rider) sits, facing the way the seat faces, and you go where it goes: it
                  turns, climbs and tilts and you with it. Sit down for real and the seat comes up under you. To get out of a
                  jeep, take hold of the door beside you and squeeze; or press X.
     Jeep         take the steering wheel in one hand or both (grip on the rim) and turn it; let go and it comes back to the
                  middle. Right trigger: accelerator (how far you squeeze is how hard). Left trigger: brake, then reverse.
                  The left stick still drives too.
     Tank         two steering levers in front of you: push both forward to go, pull back to reverse, one forward and one back to
                  turn on the spot. The turret turns where you look; right trigger fires the main gun, left trigger the
                  machine gun. The left stick drives too.
     Gun          take hold of its handles: it swings where your hands push it (push the handles left and the muzzle goes right,
                  as on the real thing) and fires on the trigger only while you are holding it. Let go and it stays put.
     Horse        take the reins in front of the saddle. Pull a hand out to the side to turn her; flick the reins down to urge her
                  on (once: walk, twice: gallop); pull them back to her to slow and stop. The left stick works too.
     Aircraft     right stick: the control column (pull back: nose up); left stick: throttle and rudder.
   Your weapons weigh what they weigh: a rifle in one hand swings a little behind your hand, a machine gun more; hold the
   fore-end with the other hand and it steadies. The headset runs at 90 frames a second when the battle is light enough,
   and drops back to 72 by itself when it isn't.
   On a computer, getting in and out is shown: you step up and duck into the seat (and climb down again), not a jump cut. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU,V3=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI;
const on=()=>!!(G.vr&&G.vr.on&&G.vr.on());
const cl=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},UP=new V3(0,1,0),QY=new Q().setFromAxisAngle(UP,PI);
const qy=y=>new Q().setFromAxisAngle(UP,y),dzn=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;
const yawOf=q=>{const f=new V3(0,0,-1).applyQuaternion(q);return Math.atan2(-f.x,-f.z)};
const _v=new V3(),_w=new V3(),_q=new Q();

/* ---------------- the seat: where your head goes while you ride ---------------- */
const E=new V3(),Qb=new Q(),camP=new V3(),camQ=new Q(),rq=new Q();let camOk=false,seatK=null,h0=null,qoff=new Q(),sitT=0,lastPT=0;
function rideObj(){return P.ride?P.ride.obj:P.seatV||null}
function seatOf(){const r=P.ride,o=rideObj();if(!o)return false;const t=r?r.type:'pass';
  if(t==='emp'){E.set(P.x,P.y+P.eye,P.z);Qb.copy(qy(o.yawP||0));return true}
  if(t==='horse'||t==='pass'){E.set(P.x,P.y+P.eye,P.z);if(o.g){o.g.updateWorldMatrix(true,false);o.g.getWorldQuaternion(Qb).multiply(QY)}else Qb.copy(qy(P.yaw));return true}
  if(t==='jeep'){o.g.updateWorldMatrix(true,false);E.copy(o.g.localToWorld(_v.set(.33,1.88,-.08)));o.g.getWorldQuaternion(Qb).multiply(QY);return true}
  if(G.vehicles&&G.vehicles.includes(o)&&o.g){o.g.updateWorldMatrix(true,false);
    if(o.turret)E.copy(o.turret.localToWorld(_v.set(0,o.light?1.0:o.kind==='modern'?1.55:1.6,0)));else E.copy(o.g.localToWorld(_v.set(0,3.2,1.2)));
    o.g.getWorldQuaternion(Qb).multiply(QY);return true}
  // aircraft: always your seat in the cockpit, whatever the screen game shows
  if(t==='jet'&&G.jetEye&&o.g&&o.C){const e=G.jetEye(o);E.copy(e.p);Qb.copy(e.q);return true}
  if(t==='liner'&&G.linerEye&&o.g){const e=G.linerEye(o);E.copy(e.p);Qb.copy(e.q);return true}
  if(!camOk)return false;E.copy(camP);Qb.copy(camQ);return true}
let fadeM=null,fadeA=0;
function fadeIn(xc){if(!fadeM){fadeM=new THREE.Mesh(new THREE.SphereGeometry(.25,16,10),new THREE.MeshBasicMaterial({color:0,side:THREE.BackSide,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false}));fadeM.renderOrder=1000;fadeM.frustumCulled=false}
  if(fadeM.parent!==xc)xc.add(fadeM);fadeA=1}
function fadeTick(dt){if(!fadeM)return;fadeA=Math.max(0,fadeA-dt/.4);fadeM.material.opacity=Math.min(1,fadeA*1.6);fadeM.visible=fadeA>0}
function enter(xc){h0=xc.position.clone();qoff=qy(-yawOf(xc.quaternion));sitT=0;fadeIn(xc);for(const h of['l','r'])hold[h]=null;aim.ok=false}
function leave(rig,xc){seatK=null;G.vrDrive=null;for(const h of['l','r'])hold[h]=null;if(G.vr&&G.vr.setYaw0)G.vr.setYaw0(yawOf(rig.quaternion));if(xc)fadeIn(xc);if(levers)levers.visible=false}
function place(rig,xc){const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-(lastPT||now)));lastPT=now;fadeTick(dt);
  const k=rideObj();if(!k||!on()||!P.alive){if(seatK)leave(rig,xc);return false}
  if(!seatOf())return false;
  if(seatK!==k){enter(xc);seatK=k}
  // sit down for real (or stand up out of the hatch) and after a moment the seat meets you there
  const dy=xc.position.y-h0.y;if(dy<-.14||dy>.22){sitT+=dt;if(sitT>.5)h0.y+=(xc.position.y-h0.y)*Math.min(1,dt*2.5)}else sitT=0;
  // step away from where you sat in your room and you drift back into the seat
  const dx=xc.position.x-h0.x,dz=xc.position.z-h0.z;if(dx*dx+dz*dz>.35*.35){h0.x+=dx*Math.min(1,dt*1.5);h0.z+=dz*Math.min(1,dt*1.5)}
  rq.copy(Qb).multiply(qoff);rig.quaternion.copy(rq);rig.position.copy(E).sub(_v.copy(h0).applyQuaternion(rq));rig.updateMatrixWorld(true);
  if(levers)levers.visible=!!(P.ride&&G.vehicles&&G.vehicles.includes(P.ride.obj)&&P.ride.type!=='jeep'&&P.ride.type!=='horse');
  if(levers&&levers.visible){levers.position.copy(E);levers.quaternion.copy(Qb);levers.updateMatrixWorld(true)}
  return true}

/* ---------------- your hands ---------------- */
const hold={l:null,r:null},gr={l:false,r:false},grE={l:false,r:false},HP={l:new V3(),r:new V3()},hasH={l:false,r:false};
function hands(pd,ctl){for(const h of['l','r']){const g=pd[h==='l'?'left':'right'],b=!!(g&&g.buttons[1]&&g.buttons[1].pressed);grE[h]=b&&!gr[h];gr[h]=b;if(!b)hold[h]=null;
    const c=ctl&&ctl[h==='l'?'left':'right'];hasH[h]=!!(c&&c.grip);if(hasH[h]){c.grip.updateWorldMatrix(true,false);c.grip.getWorldPosition(HP[h])}}}
const trig=(g)=>g&&g.buttons[0]?(g.buttons[0].value!=null?g.buttons[0].value:g.buttons[0].pressed?1:0):0;
function buzz(h,a,ms){try{const S=G.vr.session&&G.vr.session();if(!S)return;for(const s of S.inputSources)if(s.handedness===(h==='l'?'left':'right')&&s.gamepad&&s.gamepad.hapticActuators&&s.gamepad.hapticActuators[0])s.gamepad.hapticActuators[0].pulse(a,ms)}catch(e){}}
// one yellow glow for the thing your hand is near
let glow=null;function glowAt(p,a){if(!glow){glow=new THREE.Group();const Y=new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.55,depthTest:false,toneMapped:false});
    const s=new THREE.Mesh(new THREE.SphereGeometry(.035,14,10),Y),r=new THREE.Mesh(new THREE.TorusGeometry(.065,.005,6,28),Y.clone());s.renderOrder=r.renderOrder=30;glow.add(s,r);glow.userData.r=r}
  if(!p){if(glow.parent)glow.parent.remove(glow);return}if(glow.parent!==G.scene)G.scene.add(glow);glow.position.copy(p);const xc=G.vr.cam&&G.vr.cam();if(xc){xc.getWorldPosition(_w);glow.lookAt(_w)}
  const t=G.time||0;glow.children[0].material.opacity=(.35+.25*Math.sin(t*9))*(a==null?1:a);glow.userData.r.scale.setScalar(1+.15*Math.sin(t*6))}

/* ---------------- getting in by taking hold ---------------- */
function handles(){const out=[];if(!P.alive||P.ride||P.seatV||P.swim||P.chute)return out;const near=(x,z)=>Math.abs(x-P.x)<4.5&&Math.abs(z-P.z)<4.5;
  for(const v of G.vehicles||[]){if(!v.alive||v.team!==0||!near(v.x,v.z)||!v.g)continue;v.g.updateWorldMatrix(true,false);
    if(v.crew){out.push({p:v.g.localToWorld(new V3(.98,1.12,-.05)),n:{o:v,type:'jeep',seat:'drive'}},{p:v.g.localToWorld(new V3(-.98,1.12,-.05)),n:{o:v,type:'jeep',seat:'pass'}},{p:v.g.localToWorld(new V3(0,1.25,-1.95)),n:{o:v,type:'jeep',seat:'gun'}});continue}
    const c=Math.cos(v.yaw),s=Math.sin(v.yaw),sd=((P.x-v.x)*c-(P.z-v.z)*s)>=0?1:-1,y=(v.y||0)+Math.min(1.35,(v.h||2)*.6);
    out.push({p:new V3(v.x+c*sd*(v.hw+.08),y,v.z-s*sd*(v.hw+.08)),n:{o:v,type:v.type}})}
  for(const e of G.emps||[]){if(e.jeep||!near(e.x,e.z))continue;const H=empGrips(e);if(H)out.push({p:H.c,n:{o:e,type:'emp'}})}
  for(const h of G.horses||[]){if(!near(h.x,h.z)||h.dead)continue;const d=_v.set(P.x-h.x,0,P.z-h.z);if(d.lengthSq()>1e-4)d.normalize().multiplyScalar(.3);out.push({p:new V3(h.x+d.x,(h.y||0)+1.35,h.z+d.z),n:{o:h,type:'horse'}})}
  return out}
function boarding(){const H=handles();let best=null,bd=.36,bh=null;
  for(const c of H)for(const h of['l','r']){if(!hasH[h])continue;const d=HP[h].distanceTo(c.p);if(d<bd){bd=d;best=c;bh=h}}
  glowAt(best?best.p:null,best?cl(1.4-bd*2.5,.3,1):0);
  if(best&&bd<.22&&grE[bh]&&G.board){if(G.board(best.n)){buzz(bh,.8,60);glowAt(null)}}}

/* ---------------- the jeep: the wheel and the pedals ---------------- */
let ring=null;
function jeep(v,pd,dt,lx,ly){const sw=v.sw,par=sw&&sw.parent;let n=0,da=0,near=false;
  if(par){par.updateWorldMatrix(true,false);
    for(const h of['l','r']){if(!hasH[h])continue;const lp=par.worldToLocal(_v.copy(HP[h])),a=Math.atan2(lp.x,lp.y),rad=Math.hypot(lp.x,lp.y),onRim=rad>.09&&rad<.32&&Math.abs(lp.z)<.13;
      if(onRim&&!hold[h])near=true;
      if(grE[h]&&!hold[h]&&onRim){hold[h]={k:'wheel',a};buzz(h,.5,30)}
      if(hold[h]&&hold[h].k==='wheel'){da+=wrap(a-hold[h].a);hold[h].a=a;n++}}}
  if(v._vrSt==null)v._vrSt=0;
  if(n)v._vrSt=cl(v._vrSt+da/n/2.4,-.5,.5);
  else if(Math.abs(lx)>.2)v._vrSt+=(-dzn(lx)*.5-v._vrSt)*Math.min(1,dt*4);
  else v._vrSt*=1-Math.min(1,dt*(1.2+Math.abs(v.spd||0)*.15));     // the wheel comes back to the middle when you let go
  // the rim lights up when your hand is on it but not holding
  if(!ring&&v.swG){ring=new THREE.Mesh(new THREE.TorusGeometry(.19,.012,6,36),new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.4,depthTest:false,toneMapped:false}));ring.renderOrder=30}
  if(ring){if(near&&!n){if(ring.parent!==v.swG)v.swG.add(ring);ring.material.opacity=.25+.2*Math.sin((G.time||0)*9)}else if(ring.parent)ring.parent.remove(ring)}
  let thr=trig(pd.right)-trig(pd.left);if(Math.abs(ly)>.2)thr=-dzn(ly);
  G.vrDrive={thr:cl(thr,-1,1),steer:v._vrSt};
  // the door beside you: take hold of it to get out
  v.g.updateWorldMatrix(true,false);const door=v.g.localToWorld(new V3(.98,1.12,-.05));let dn=null;for(const h of['l','r'])if(hasH[h]&&HP[h].distanceTo(door)<.2&&!hold[h])dn=h;
  if(dn){glowAt(door,.8);if(grE[dn]&&G.exitRide){G.exitRide();buzz(dn,.6,40);glowAt(null)}}else glowAt(null)}

/* ---------------- a tank: two steering levers ---------------- */
let levers=null;const LV={l:0,r:0};
function leverMake(){if(levers)return levers;levers=new THREE.Group();const st=new THREE.MeshStandardMaterial({color:0x2a2a26,metalness:.6,roughness:.5}),gp=new THREE.MeshStandardMaterial({color:0x3a2a1a,roughness:.8});
  for(const s of[-1,1]){const pv=new THREE.Group();pv.position.set(s*.2,-.62,-.3);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,.24,8),st);sh.position.y=.12;const hd=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.1,10),gp);hd.rotation.z=PI/2;hd.position.y=.25;
    pv.add(sh,hd);levers.add(pv);levers.userData[s<0?'l':'r']={pv,hd}}
  levers.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});return levers}
function tank(v,pd,dt,lx,ly,xc){const L=leverMake();if(L.parent!==G.scene)G.scene.add(L);L.position.copy(E);L.quaternion.copy(Qb);L.updateMatrixWorld(true);let any=false,near=null;
  for(const s of['l','r']){const lv=L.userData[s],top=lv.hd.getWorldPosition(new V3());
    for(const h of['l','r']){if(!hasH[h])continue;if(grE[h]&&!hold[h]&&HP[h].distanceTo(top)<.13){hold[h]={k:'lever',s,z0:L.worldToLocal(HP[h].clone()).z,v0:LV[s]};buzz(h,.45,25)}
      if(!hold[h]&&HP[h].distanceTo(top)<.18)near=top}}
  for(const h of['l','r']){const H=hold[h];if(H&&H.k==='lever'){const z=L.worldToLocal(HP[h].clone()).z;LV[H.s]=cl(H.v0-(z-H.z0)/.14,-1,1);any=true}}
  for(const s of['l','r']){const held=(hold.l&&hold.l.s===s)||(hold.r&&hold.r.s===s);if(!held)LV[s]*=1-Math.min(1,dt*6);L.userData[s].pv.rotation.x=-LV[s]*.45}
  glowAt(near,.7);
  let thr=(LV.l+LV.r)/2,st=(LV.r-LV.l)/2;if(!any){const pt=trig(pd.right)-trig(pd.left);thr=Math.abs(pt)>.05?pt:-dzn(ly);st=-dzn(lx)}
  G.vrDrive={thr,st};
  // the turret goes where you look; the triggers fire
  xc.updateMatrixWorld(true);xc.getWorldDirection(_v);P.yaw=Math.atan2(-_v.x,-_v.z);P.pitch=Math.asin(cl(_v.y,-1,1));G.keys.Space=!!(pd.right&&pd.right.buttons[5]&&pd.right.buttons[5].pressed)}

/* ---------------- a gun: its handles ---------------- */
const aim={ok:false,rel:0,p:0,g0:null,n:0};
function empGrips(e){if(!e.pivot||!e.muzzle)return null;e.g.updateWorldMatrix(true,true);const pv=e.pivot.getWorldPosition(new V3()),mz=e.muzzle.getWorldPosition(new V3()),b=pv.clone().sub(mz);const L=b.length();if(L<1e-3)return null;b.divideScalar(L);
  const c=pv.clone().addScaledVector(b,Math.min(.6,.25+L*.18)),sd=new V3(-b.z,0,b.x);if(sd.lengthSq()<1e-4)sd.set(1,0,0);sd.normalize();return{c,pv,l:c.clone().addScaledVector(sd,.08),r:c.clone().addScaledVector(sd,-.08)}}
function emp(e,pd){const H=empGrips(e);if(!aim.ok){aim.ok=true;aim.rel=wrap(P.yaw-(e.yawP||0));aim.p=P.pitch;aim.n=0}
  if(!H){aim.rel=wrap(P.yaw-(e.yawP||0));aim.p=P.pitch;return}let near=null;
  for(const h of['l','r']){if(!hasH[h])continue;const d=Math.min(HP[h].distanceTo(H.l),HP[h].distanceTo(H.r),HP[h].distanceTo(H.c));if(grE[h]&&!hold[h]&&d<.16){hold[h]={k:'gun'};buzz(h,.5,30)}if(!hold[h]&&d<.25)near=H.c}
  const hs=['l','r'].filter(h=>hold[h]&&hold[h].k==='gun');
  if(hs.length){const mid=new V3();hs.forEach(h=>mid.add(HP[h]));mid.divideScalar(hs.length);const d=H.pv.clone().sub(mid),hy=Math.atan2(-d.x,-d.z),hp=Math.asin(cl(d.y/Math.max(1e-4,d.length()),-1,1));
    if(aim.n!==hs.length||!aim.g0){aim.g0={hy,hp,rel:aim.rel,p:aim.p};aim.n=hs.length}
    aim.rel=wrap(aim.g0.rel+wrap(hy-aim.g0.hy));aim.p=cl(aim.g0.p+(hp-aim.g0.hp),-1.2,1.2)}else{aim.n=0;aim.g0=null}
  const C=e.cfg||{};if(C.arc!=null)aim.rel=cl(aim.rel,-C.arc,C.arc);if(C.pmin!=null)aim.p=cl(aim.p,C.pmin,C.pmax);
  P.yaw=(e.yawP||0)+aim.rel;P.pitch=aim.p;
  // it fires only while you hold it
  if(!hs.length){G.mouse.l=false;G.mouse.pressed=false}
  glowAt(hs.length?null:near,.7)}

/* ---------------- a horse: the reins ---------------- */
const RN={gait:0,cd:0,vy:0,lastY:null,back:0};
function horse(h,pd,dt,K,lx,ly){const Rp=E.clone().add(_v.set(0,-.5,-.42).applyQuaternion(Qb));let near=null;
  for(const k of['l','r']){if(!hasH[k])continue;const d=HP[k].distanceTo(Rp);if(grE[k]&&!hold[k]&&d<.24){hold[k]={k:'rein'};buzz(k,.4,25)}if(!hold[k]&&d<.32)near=Rp}
  const hs=['l','r'].filter(k=>hold[k]&&hold[k].k==='rein');RN.cd=Math.max(0,RN.cd-dt);
  if(!hs.length){RN.lastY=null;RN.g0=null;RN.gait=0;glowAt(near,.7);return}glowAt(null);
  const mid=new V3();hs.forEach(k=>mid.add(HP[k]));mid.divideScalar(hs.length);const inv=Qb.clone().invert(),loc=mid.clone().sub(E).applyQuaternion(inv);
  if(!RN.g0||RN.n!==hs.length){RN.g0=loc.clone();RN.n=hs.length}const d=loc.clone().sub(RN.g0);
  if(RN.lastY!=null&&dt>0)RN.vy+=((loc.y-RN.lastY)/dt-RN.vy)*Math.min(1,dt*20);RN.lastY=loc.y;
  // a flick of the reins: on she goes, a pace faster
  if(RN.vy<-1.3&&!RN.cd){RN.gait=Math.min(2,RN.gait+1);RN.cd=.5;AU.mech&&AU.mech('rustle')}
  // pulled back to you: a pace slower, then halt, then back up
  if(d.z>.1){RN.back+=dt;if(RN.back>.5){RN.back=0;RN.gait=Math.max(-1,RN.gait-1)}}else RN.back=0;
  K.KeyW=RN.gait>=1;K.ShiftLeft=RN.gait>=2;K.KeyS=RN.gait<0;K.KeyA=d.x<-.07;K.KeyD=d.x>.07;
  if(Math.abs(ly)>.35||Math.abs(lx)>.35){K.KeyW=ly<-.35;K.KeyS=ly>.35;K.KeyA=lx<-.35;K.KeyD=lx>.35}
  if(hold.r)P.yaw=(h.yaw||0)+PI}  // the right hand is on the reins, not aiming: she doesn't turn to follow it

/* ---------------- every frame, from the headset's controls ---------------- */
let lastRide=null,pA=false,pB=false;
function input(dt,pd,ctl,K){pd={left:pd.left,right:pd.right};hands(pd,ctl);const r=P.ride,xc=G.vr.cam&&G.vr.cam();
  if(rideObj()!==lastRide){lastRide=rideObj();for(const h of['l','r'])hold[h]=null;aim.ok=false;RN.gait=0;LV.l=LV.r=0}
  const ax=g=>g?[g.axes[2]||0,g.axes[3]||0]:[0,0],[lx,ly]=ax(pd.left),[rx,ry]=ax(pd.right);
  if(!r){G.vrDrive=null;if(ring&&ring.parent)ring.parent.remove(ring);if(!P.seatV)boarding();else{// a passenger: the door beside you lets you out
      const v=P.seatV;v.g.updateWorldMatrix(true,false);const door=v.g.localToWorld(new V3(-.98,1.12,-.05));let dn=null;for(const h of['l','r'])if(hasH[h]&&HP[h].distanceTo(door)<.2)dn=h;glowAt(dn?door:null,.8);if(dn&&grE[dn]&&G.interact){G.interact();buzz(dn,.6,40);glowAt(null)}}
    return}
  // the left stick steers whatever you are in, as W A S D do on the keyboard; the right trigger is the throttle and the left
  // the brake (and, held, reverse); A fires the main weapon and B the second (the triggers are your feet now)
  const RT=trig(pd.right),LT=trig(pd.left),bA=!!(pd.right&&pd.right.buttons[4]&&pd.right.buttons[4].pressed),bB=!!(pd.right&&pd.right.buttons[5]&&pd.right.buttons[5].pressed);
  K.KeyW=ly<-.35||RT>.25;K.KeyS=ly>.35||LT>.25;K.KeyA=lx<-.35;K.KeyD=lx>.35;
  if(r.type!=='emp'){G.mouse.l=bA;G.mouse.pressed=bA&&!pA;G.mouse.r=false;K.Space=false;K.KeyF=false}pA=bA;
  const t=r.type,o=r.obj;if(t!=='jeep'&&t!=='tank'&&!(G.vehicles&&G.vehicles.includes(o)&&t!=='horse'))G.vrDrive=null;
  if(t==='jeep')jeep(o,pd,dt,lx,ly);
  else if(t==='emp')emp(o,pd);
  else if(t==='horse'){horse(o,pd,dt,K,lx,ly);if(bB&&!pB)G.playerAction&&G.playerAction('reload');K.KeyW=K.KeyW||RT>.25;K.KeyS=K.KeyS||LT>.25}
  else if(t==='jet'){o.mx=(o.mx||0)+dzn(rx)*dt*650;o.my=(o.my||0)-dzn(ry)*dt*650;G.vrDrive=null;K.KeyF=bB;K.Space=bB}
  else if(G.vehicles&&G.vehicles.includes(o)&&xc)tank(o,pd,dt,lx,ly,xc);
  else G.vrDrive=null;pB=bB}
// the right stick is the control column in an aircraft, not jump and crouch
const stickBusy=()=>!!(P.ride&&(P.ride.type==='jet'||P.ride.type==='liner'));

/* ---------------- what a weapon weighs ---------------- */
const sv=new V3();let svOk=false;
function weigh(V,two,dt){const w=G.weap&&G.weap();let tau=0;
  if(!P.slot&&w&&!P.ride&&!P.unarmed){tau=w.pistol?.012:w.mag>=50?.09:w.type==='musket'?.065:w.type==='ar'?.04:w.type==='bow'?.02:.05;if(two)tau*=.35}
  if(!svOk||tau<=0||dt<=0){sv.copy(V);svOk=true;return V}
  sv.lerp(V,1-Math.exp(-dt/tau)).normalize();V.copy(sv);return V}

/* ---------------- 72 or 90 frames a second ---------------- */
let hz=0,fr=[],lastF=0,holdT=0;
function frame(){const S=G.vr.session&&G.vr.session();if(!S||!S.updateTargetFrameRate||!S.supportedFrameRates)return;const want=G.set&&G.set.vrHz||'auto',now=performance.now();
  const rates=Array.from(S.supportedFrameRates||[]);if(!hz)hz=S.frameRate||72;
  if(want!=='auto'){const t=+want;if(t!==hz&&rates.includes(t)){hz=t;S.updateTargetFrameRate(t).catch(()=>{})}return}
  if(lastF){const d=now-lastF;if(d<200)fr.push(d)}lastF=now;if(fr.length<150)return;
  const late=fr.filter(d=>d>1000/hz*1.45).length/fr.length;fr.length=0;
  if(hz>72&&late>.06){hz=72;holdT=now+25000;S.updateTargetFrameRate(72).catch(()=>{})}
  else if(hz<90&&late<.01&&now>holdT&&rates.includes(90)){hz=90;S.updateTargetFrameRate(90).catch(()=>{hz=72})}}
const _rd=G.render;G.render=function(){if(on())try{frame()}catch(e){}else{hz=0;lastF=0;fr.length=0}return _rd.apply(this,arguments)};

/* ---------------- on a computer: climbing in and out ---------------- */
let bl=null,prevCam=null,seatCam=null,was=null;const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const own=o=>!!o&&(P.ride?P.ride.type!=='jet'&&P.ride.type!=='liner':true);
const _up=G.updatePlayer;G.updatePlayer=function(dt){const r=_up.apply(this,arguments);try{
    const cur=rideObj();
    if(on()||!G.cam){bl=null;was=cur;prevCam=null;return r}
    if(cur!==was){if(cur&&own(cur)&&prevCam&&P.alive)bl={t:0,dur:P.ride&&P.ride.type==='emp'?.45:.8,p0:prevCam.p.clone(),q0:prevCam.q.clone(),dir:1};
      else if(!cur&&was&&seatCam&&P.alive&&!P.chute)bl={t:0,dur:.6,p0:seatCam.p.clone(),q0:seatCam.q.clone(),dir:-1};else bl=null;was=cur}
    if(bl){bl.t+=dt;const k=ease(cl(bl.t/bl.dur,0,1)),tp=G.cam.position.clone(),tq=G.cam.quaternion.clone();
      G.cam.position.lerpVectors(bl.p0,tp,k);G.cam.position.y+=(bl.dir>0?-.16:.1)*Math.sin(PI*k);G.cam.quaternion.copy(bl.q0).slerp(tq,k);G.cam.updateMatrixWorld(true);if(bl.t>=bl.dur)bl=null}
    if(cur)seatCam={p:G.cam.position.clone(),q:G.cam.quaternion.clone()};else prevCam={p:G.cam.position.clone(),q:G.cam.quaternion.clone()}}catch(e){if(!G._vrrErr){G._vrrErr=1;console.error('vrride',e)}}return r};
// the camera the game set for the seat this frame (before anything moves it for the hands)
const _ru=G.rideUpdate;G.rideUpdate=function(dt){const r=_ru.apply(this,arguments);try{camP.copy(G.cam.position);camQ.copy(G.cam.quaternion);camOk=true}catch(e){}return r};

G.vrRide={place,input,weigh,stickBusy,handsOn:()=>!!rideObj(),holding:()=>!!(hold.l||hold.r),hz:()=>hz};
})();
