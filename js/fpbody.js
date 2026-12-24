/* No Man's Land — your own body in first person, and your eyes on its neck, all the time.
   Every frame, after everything else has placed the camera (on foot, prone, swimming, under a parachute, at a gun, on a horse,
   driving, in a tank, in a jet or an airliner), the camera point is treated as your eyes with your head held straight. A neck
   pivot sits just below and behind that point; the head turns and nods about it, and your body hangs from that same neck in
   the pose of what you are doing: standing, crouched, lying, swimming, hanging, seated or astride.
   The head is hidden (the camera is your eyes) and so are the body's own arms: the arms you see are the first-person arms,
   or in a vehicle the hands on its controls. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI;let B=null,frame=false;
const OFF=new V3(0,.1,-.12),QY=new Q().setFromAxisAngle(new V3(0,1,0),PI),_e=new THREE.Euler(0,0,0,'YXZ'),_q=new Q(),_q2=new Q(),_v=new V3();
function drop(){if(B){B.root.parent&&B.root.parent.remove(B.root);B=null}}
function make(){drop();if(!G.war||!G.previewSoldier||!G.world)return;let m;try{m=G.previewSoldier(G.war,G.div)}catch(e){return}if(!m||!m.J)return;
  const J=m.J,z=.0001;for(const k of['neck','head','lsh','rsh','wpn','shield'])if(J[k])J[k].scale.setScalar(z);
  m.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});G.world.add(m.root);
  const rest={};for(const k of['hips','lth','rth','lkn','rkn','lft','rft','spine'])if(J[k])rest[k]=J[k].rotation.clone();
  // stretch the body to your eye height so its neck sits right under your eyes with the boots on the ground
  m.root.position.set(0,0,0);m.root.rotation.set(0,0,0);m.root.updateMatrixWorld(true);const nh=J.neck?J.neck.getWorldPosition(new V3()).y:1.45,sy=Math.max(.9,Math.min(1.2,(1.66-.1)/nh));m.root.scale.y*=sy;
  B={root:m.root,J,rest,ph:0}}
const _sp=G.spawnPlayer;G.spawnPlayer=function(...a){const r=_sp.apply(this,a);try{make()}catch(e){B=null}return r};
const _cl=G.clearUnits;if(_cl)G.clearUnits=function(...a){const r=_cl.apply(this,a);if(B&&G.world&&!B.root.parent)G.world.add(B.root);return r};
function rot(j,r,x,y,z){if(j&&r)j.rotation.set(r.x+x,r.y+(y||0),r.z+(z||0))}
const clampN=v=>Math.max(0,Math.min(1,v||0));
// the way your seat faces (the camera's frame with your head held straight), and the pose that goes with it
function seat(){const r=P.ride,o=r&&r.obj;
  if(P.seatV&&P.seatV.g){P.seatV.g.getWorldQuaternion(_q2);return{mode:'sit',Qs:_q2.clone().multiply(QY)}}
  if(!r){if(P.swim)return{mode:'swim'};if(P.chute)return{mode:'hang'};return{mode:(P.prone||0)>.05?'prone':'stand'}}
  if(r.type==='emp')return{mode:'stand'};
  if(r.type==='horse'&&o&&o.g){o.g.getWorldQuaternion(_q2);return{mode:'astride',Qs:_q2.clone().multiply(QY)}}
  if(r.type==='tank'){if(G.mouse&&G.mouse.r)return null;// in the gunsight you look through the optics, not your eyes
    const t=o&&(o.turret||o.g);if(!t)return null;t.getWorldQuaternion(_q2);return{mode:'hatch',Qs:_q2.clone().multiply(QY)}}
  if(r.type==='jet'&&o){if(o.seq)return{mode:'stand'};if(o.q)return{mode:'sit',Qs:o.q.clone().multiply(QY),jet:true};return null}
  if(r.type==='liner'&&o&&o.f){if(o.f.view)return null;_e.set(o.f.lkP||0,o.f.lkY||0,0,'YXZ');return{mode:'sit',Qs:G.cam.quaternion.clone().multiply(_q.setFromEuler(_e).invert())}}
  if(o&&o.g){o.g.getWorldQuaternion(_q2);return{mode:'sit',Qs:_q2.clone().multiply(QY)}}
  return null}
const _up=G.updatePlayer;G.updatePlayer=function(dt){_up(dt);frame=true};
// runs after the vehicles have placed their cameras
const _fx=G.updateFX;G.updateFX=function(dt){if(frame){frame=false;try{neck(dt)}catch(e){if(B)B.root.visible=false}}return _fx.apply(this,arguments)};
// a figure that stands for you while you ride out an ejection: the pilot strapped in the seat, then hanging under the canopy
function ownFig(){const c=P.chute;if(!c||!P.alive)return null;const f=(c.seat&&c.seat.fig)||c.fig;return f&&f.J&&f.J.neck&&f.root?f:null}
function neck(dt){if(!B)return;
  // when the game is drawing your body as its own figure, your eyes go on that figure's neck and its head is hidden
  const F=ownFig();if(F){B.root.visible=false;if(!F._hd){F._hd=1;for(const k of['head','neck'])if(F.J[k])F.J[k].scale.setScalar(.0001)}
    F.root.updateMatrixWorld(true);const n=F.J.neck.getWorldPosition(new V3());G.cam.position.copy(n).add(OFF.clone().applyQuaternion(G.cam.quaternion));G.cam.updateMatrixWorld(true);return}
  const S=P.alive&&!G.plf?seat():null;if(!S){B.root.visible=false;return}
  if(B.root.parent!==G.world&&G.world)G.world.add(B.root);B.root.visible=true;const J=B.J,R=B.rest,cam=G.cam;
  // seat frame: on foot it is simply the way you face
  let Qs=S.Qs;if(!Qs){_e.setFromQuaternion(cam.quaternion,'YXZ');Qs=new Q().setFromEuler(_e.set(0,_e.y,0,'YXZ'))}
  // how your head is turned and tipped relative to the seat
  _e.setFromQuaternion(_q.copy(Qs).invert().multiply(cam.quaternion),'YXZ');const hy=_e.y,hp=_e.x;
  const Qb=Qs.clone().multiply(_q.setFromAxisAngle(_v.set(0,1,0),hy)),E=cam.position.clone(),N=E.clone().sub(OFF.clone().applyQuaternion(Qb));
  cam.position.copy(N).add(OFF.clone().applyQuaternion(cam.quaternion)).add(new V3(0,0,-1).applyQuaternion(Qb).multiplyScalar(.07*Math.sin(Math.max(0,-hp))));
  // the body, in the pose of what you are doing
  const cr=S.mode==='stand'&&!P.ride?clampN((1.66-(P.eye||1.66))/.58):0,spd=Math.hypot(P.vx||0,P.vz||0),mv=Math.min(1,spd/3.6),t=G.time||0;
  let lean=0;if(S.mode==='prone')lean=PI/2*.97*clampN(P.prone);else if(S.mode==='swim')lean=1.25;
  B.root.quaternion.copy(Qs).multiply(QY).multiply(_q.setFromAxisAngle(_v.set(1,0,0),lean));
  const air=!P.ride&&!P.swim&&P.y>(P.ground||P.y)+.15;B.ph=P.bob||0;const s=Math.sin(B.ph),c=Math.cos(B.ph),run=P.sprint?1.35:1;
  if(S.mode==='stand'){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),fwd=spd>.2?((P.vx||0)*fx+(P.vz||0)*fz)/spd:1,sw=P.ride?0:.55*mv*run*(fwd<-.3?-1:1);
    rot(J.lth,R.lth,(air?-.5:-s*sw)-cr*1.25,0,0);rot(J.rth,R.rth,(air?-.2:s*sw)-cr*.35,0,0);
    rot(J.lkn,R.lkn,(air?.9:Math.max(0,-c)*.9*mv*run)+cr*1.55,0,0);rot(J.rkn,R.rkn,(air?.5:Math.max(0,c)*.9*mv*run)+cr*1.85,0,0);
    rot(J.lft,R.lft,-cr*.3,0,0);rot(J.rft,R.rft,cr*.9,0,0);rot(J.spine,R.spine,(P.sprint?.22:.05)+cr*.15,0,0)}
  else if(S.mode==='prone'){const cw=Math.sin(t*6)*.25*mv;rot(J.lth,R.lth,cw,0,.12);rot(J.rth,R.rth,-cw,0,-.12);rot(J.lkn,R.lkn,Math.max(0,cw)*1.2,0,0);rot(J.rkn,R.rkn,Math.max(0,-cw)*1.2,0,0);rot(J.lft,R.lft,.9,0,0);rot(J.rft,R.rft,.9,0,0);rot(J.spine,R.spine,-.15,0,0)}
  else if(S.mode==='swim'){const k=Math.sin(t*7)*.35;rot(J.lth,R.lth,k,0,.08);rot(J.rth,R.rth,-k,0,-.08);rot(J.lkn,R.lkn,.25+Math.max(0,k)*.6,0,0);rot(J.rkn,R.rkn,.25+Math.max(0,-k)*.6,0,0);rot(J.lft,R.lft,.8,0,0);rot(J.rft,R.rft,.8,0,0);rot(J.spine,R.spine,-.1,0,0)}
  else if(S.mode==='hang'){const k=Math.sin(t*1.3)*.08;rot(J.lth,R.lth,-.15+k,0,.06);rot(J.rth,R.rth,-.05-k,0,-.06);rot(J.lkn,R.lkn,.3,0,0);rot(J.rkn,R.rkn,.2,0,0);rot(J.lft,R.lft,.5,0,0);rot(J.rft,R.rft,.5,0,0);rot(J.spine,R.spine,0,0,0)}
  else if(S.mode==='astride'){rot(J.lth,R.lth,-1.0,0,.32);rot(J.rth,R.rth,-1.0,0,-.32);rot(J.lkn,R.lkn,1.2,0,0);rot(J.rkn,R.rkn,1.2,0,0);rot(J.lft,R.lft,0,0,0);rot(J.rft,R.rft,0,0,0);
    // over a jump you fold forward off the saddle and let her come up to you
    const hs=P.ride&&P.ride.obj||{},lw=hs.leap?.42:hs.land>0?.25*hs.land:0;B.lw=(B.lw||0)+(lw-(B.lw||0))*Math.min(1,dt*10);rot(J.spine,R.spine,.05+B.lw,0,0)}
  else if(S.mode==='hatch'){// commander standing in the turret hatch
    rot(J.lth,R.lth,-.1,0,0);rot(J.rth,R.rth,-.1,0,0);rot(J.lkn,R.lkn,.2,0,0);rot(J.rkn,R.rkn,.2,0,0);rot(J.lft,R.lft,0,0,0);rot(J.rft,R.rft,0,0,0);rot(J.spine,R.spine,.1,0,0)}
  else{// seated: thighs forward, shins down to the pedals or the rudder bar
    const kn=S.jet?1.25:1.4;rot(J.lth,R.lth,-1.5,0,.05);rot(J.rth,R.rth,-1.5,0,-.05);rot(J.lkn,R.lkn,kn,0,0);rot(J.rkn,R.rkn,kn,0,0);rot(J.lft,R.lft,-.2,0,0);rot(J.rft,R.rft,-.2,0,0);rot(J.spine,R.spine,.05,0,0)}
  // hang it all from the neck
  B.root.position.copy(N);B.root.updateMatrixWorld(true);if(J.neck){J.neck.getWorldPosition(_v);B.root.position.add(N.clone().sub(_v))}
  // standing on the ground the boots stay on it: the walking bob moves the neck, not the feet
  if(S.mode==='stand'&&!P.ride&&!air&&cr<.05&&P.y!=null)B.root.position.y+=Math.max(-.08,Math.min(.08,P.y-B.root.position.y))}
G.fpBody=()=>B;
})();
