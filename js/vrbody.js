/* No Man's Land — your body in VR. Look down and you see yourself: the same blocky soldier as everyone else, in your
   uniform, standing where you stand and turned the way you face. Its arms reach for your real hands (two-bone IK from the
   shoulder through the elbow to the controller), so whatever your hands do, your arms do. When the game plays one of its
   own animations (a reload you asked your soldier to do, a camp job), the game's arms take over until it ends. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI;
const on=()=>!!(G.vr&&G.vr.on&&G.vr.on());
const QY=new Q().setFromAxisAngle(new V3(0,1,0),PI),DOWN=new V3(0,-1,0),_a=new V3(),_b=new V3(),_c=new V3(),_q=new Q(),_q2=new Q(),_m=new THREE.Matrix4();
let saved=null,lens=null;
// turn joint j so its -Y (the way the limb hangs) points along world direction d
function aim(j,d){j.parent.updateMatrixWorld(true);j.parent.getWorldQuaternion(_q2);_q.setFromUnitVectors(DOWN,_a.copy(d).normalize());j.quaternion.copy(_q2.invert().multiply(_q));j.updateMatrixWorld(true)}
function ik(sh,el,hd,T,pole){const S=sh.getWorldPosition(new V3()),a=lens.a,b=lens.b;const dv=T.clone().sub(S);let d=dv.length();if(d<1e-4)return;const dir=dv.divideScalar(d);d=Math.min(d,a+b-.002);d=Math.max(d,Math.abs(a-b)+.01);
  const ca=(a*a+d*d-b*b)/(2*a*d),al=a*ca,h=Math.sqrt(Math.max(0,a*a-al*al));const pd=pole.clone().addScaledVector(dir,-pole.dot(dir));if(pd.lengthSq()<1e-6)pd.set(0,-1,0);pd.normalize();
  const E=S.clone().addScaledVector(dir,al).addScaledVector(pd,h);aim(sh,E.clone().sub(S));const Tc=S.clone().addScaledVector(dir,d);aim(el,Tc.sub(E))}
function arms(B,show){const J=B.J,s=show?1:.0001;for(const k of['lsh','rsh'])if(J[k])J[k].scale.setScalar(s);for(const k of['lhd','rhd'])if(J[k])J[k].scale.setScalar(show?.0001:1)}
function place(){const B=G.fpBody&&G.fpBody(),xc=G.vr.cam&&G.vr.cam();if(!B||!xc||!B.root.visible)return;const J=B.J;
  if(saved&&saved.B!==B){saved=null;lens=null}
  if(!saved){saved={B,s:B.root.scale.clone()};const k=Math.max(B.root.scale.x,B.root.scale.y);B.root.scale.setScalar(k)}
  // the body under your headset, facing the way your head faces (level)
  xc.updateMatrixWorld(true);const head=xc.getWorldPosition(new V3()),fw=xc.getWorldDirection(new V3());fw.y=0;if(fw.lengthSq()<1e-4)fw.set(0,0,-1);fw.normalize();const yaw=Math.atan2(-fw.x,-fw.z);
  if(!P.ride&&!P.swim&&!(P.prone>.5)){B.root.quaternion.setFromAxisAngle(_a.set(0,1,0),yaw).multiply(QY);B.root.updateMatrixWorld(true);
    const N=head.clone().addScaledVector(fw,-.11).add(_b.set(0,-.12,0));if(J.neck){J.neck.getWorldPosition(_c);B.root.position.add(N.sub(_c))}
    // feet stay on the ground: if you crouch for real, the body sinks into a crouch rather than floating
    const gy=P.y!=null?P.y:B.root.position.y;if(B.root.position.y>gy+.05)B.root.position.y=gy+.05;B.root.updateMatrixWorld(true)}
  const anim=G.vrAnimMode?G.vrAnimMode():false;arms(B,!anim);if(anim)return;
  if(!lens&&J.lsh&&J.lel&&J.lhd){const s=B.root.scale.x;lens={a:J.lel.position.length()*s,b:J.lhd.position.length()*s}}if(!lens)return;
  const ctl=G.vr.ctl&&G.vr.ctl(),rt=new V3(-fw.z,0,fw.x);
  for(const h of['left','right']){const c=ctl&&ctl[h],sd=h==='left'?'l':'r';if(!c||!J[sd+'sh'])continue;c.grip.updateMatrixWorld(true);const T=c.grip.getWorldPosition(new V3());
    // the wrist sits a little behind where you grip
    T.add(new V3(0,0,.06).applyQuaternion(c.grip.getWorldQuaternion(new Q())));
    const side=h==='left'?-1:1,pole=new V3(0,-.8,0).addScaledVector(rt,side*.55).addScaledVector(fw,-.25);ik(J[sd+'sh'],J[sd+'el'],J[sd+'hd'],T,pole)}}
function restore(){const B=G.fpBody&&G.fpBody();if(!B)return;if(saved){B.root.scale.copy(saved.s);saved=null}const J=B.J;for(const k of['lsh','rsh'])if(J[k])J[k].scale.setScalar(.0001);for(const k of['lhd','rhd'])if(J[k])J[k].scale.setScalar(1);lens=null}
let was=false;
const _fx=G.updateFX;G.updateFX=function(dt){const r=_fx.apply(this,arguments);try{const o=on();if(o)place();else if(was)restore();was=o}catch(e){if(!G._vbErr){G._vbErr=1;console.error('vr body',e)}}return r};
G.vrBody={place,restore};
})();
