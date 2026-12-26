/* vrhands.js: in VR you do things with your own hands instead of watching an animation.
   Reloading   A drops the magazine (or opens the breech). Reach to the pouches on your belt with your left hand, squeeze the grip to
               take a magazine, clip or cartridge, and push it into the rifle where it goes: the magazine well, the top of the open
               bolt, the breech, or the muzzle of a musket. Then work the action yourself: pull the charging handle back, close the
               bolt, or ram the charge down the barrel with two strokes.
   Bolt-action after each shot: take the bolt with your left hand, pull it back and push it home.
   Grenades    reach to your chest with the left hand, squeeze to take one, and throw it: let go of the grip as your arm comes over.
   Dressings   squeeze at your left hip to take a field dressing, and hold it against your body until the bleeding stops.
   Fighting    thrust or swing the rifle at a man to strike him with the bayonet or the butt; punch with your left fist.
   Two hands   hold the fore-end with the left grip and the rifle aims along both hands.
   Camp jobs   you do the work: grip and scrub, stir or work at the glowing spot; bring food and drink to your mouth; reach out and
               take your rifle, vest and helmet off the rack; salute with your right hand at your brow; put your hands together to pray. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU,V3=THREE.Vector3,PI=Math.PI;
const on=()=>!!(G.vr&&G.vr.on&&G.vr.on());
const era=()=>G.war?G.war.era:4;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const HS={l:mkH(),r:mkH()};
function mkH(){return{p:new V3(),last:new V3(),v:new V3(),grip:false,gripE:false,gripR:false,held:null,heldK:null,zone:null,mesh:null,curl:0,init:false}}
let R=null,CY=null,FX=null,band=null,rate=1,hitCD=0,lastF=null,drops=[],ring=null,mark=null,drillSay='',warnT=0;

/* ---------------- the controllers ---------------- */
function pad(h){const S=G.vr.session&&G.vr.session();if(!S)return null;for(const s of S.inputSources)if(s.handedness===(h==='l'?'left':'right')&&s.gamepad)return s.gamepad;return null}
function buzz(h,v,ms){try{const g=pad(h),a=g&&g.hapticActuators&&g.hapticActuators[0];a&&a.pulse&&a.pulse(v,ms)}catch(e){}}
function grip(h){const c=G.vr.ctl&&G.vr.ctl()[h==='l'?'left':'right'];return c&&c.grip}
// head and body: where your pouches and mouth are
const head=new V3(),fw=new V3(),rt=new V3(),_v=new V3();
function body(){const xc=G.vr.cam&&G.vr.cam();if(!xc)return false;xc.updateMatrixWorld(true);xc.getWorldPosition(head);xc.getWorldDirection(fw);fw.y=0;if(fw.lengthSq()<1e-4)fw.set(0,0,-1);fw.normalize();rt.set(-fw.z,0,fw.x);return true}
function loc(p){_v.copy(p).sub(head);return{x:_v.dot(rt),y:_v.y,z:_v.dot(fw)}}
const ZONE={
  belt:q=>q.y>-.95&&q.y<-.42&&q.z>-.12&&q.z<.42&&Math.abs(q.x)<.26,
  chest:q=>q.y>=-.42&&q.y<-.16&&q.z>-.08&&q.z<.38&&Math.abs(q.x)<.3,
  hip:q=>q.y>-1.05&&q.y<-.45&&q.x<-.2&&q.x>-.55&&q.z>-.3&&q.z<.3,
  mouth:q=>q.y>-.24&&q.y<-.02&&q.z>-.02&&q.z<.2&&Math.abs(q.x)<.11,
  brow:q=>q.y>-.04&&q.y<.14&&q.z>-.02&&q.z<.22&&Math.abs(q.x)<.16,
  hair:q=>q.y>-.08&&q.y<.22&&Math.hypot(q.x,q.z)<.2,
  torso:q=>q.y>-.8&&q.y<-.12&&q.z>-.12&&q.z<.38&&Math.abs(q.x)<.32};

/* ---------------- the hands you see ---------------- */
function handMesh(h){const g=new THREE.Group(),modern=era()>=5,col=modern?0x3e3b30:0xc49a78,m=new THREE.MeshStandardMaterial({color:col,roughness:.85,flatShading:true});
  const palm=new THREE.Mesh(new THREE.BoxGeometry(.075,.028,.09),m);palm.position.set(0,0,.01);g.add(palm);
  const fing=new THREE.Group();fing.position.set(0,0,-.035);g.add(fing);const f=new THREE.Mesh(new THREE.BoxGeometry(.072,.024,.07),m);f.position.set(0,0,-.035);fing.add(f);
  const th=new THREE.Mesh(new THREE.BoxGeometry(.022,.022,.055),m);th.position.set(h==='l'?.045:-.045,.004,-.005);th.rotation.y=h==='l'?-.5:.5;g.add(th);
  const cuff=new THREE.Mesh(new THREE.BoxGeometry(.085,.05,.05),new THREE.MeshStandardMaterial({color:modern?0x56553f:0x5d5a40,roughness:.9,flatShading:true}));cuff.position.set(0,0,.075);g.add(cuff);
  g.rotation.x=-.5;g.userData.fing=fing;return g}

/* ---------------- things you hold ---------------- */
function item(k){const gp=G.pgunP&&G.pgunP();let o;
  if(k==='mag'&&gp&&gp.mag){o=gp.mag.clone(true);o.visible=true;o.traverse(c=>c.visible=true);const s=new V3();gp.mag.getWorldScale(s);o.scale.copy(s);o.position.set(0,-.01,-.06);o.rotation.set(-1.2,0,0);return o}
  const M=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.6:r,metalness:r==null?0:.6});
  if(k==='clip'||k==='mag'){o=new THREE.Group();const c=new THREE.Mesh(new THREE.BoxGeometry(.05,.012,.065),M(0x9a8f70,.4));o.add(c);for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.06,6),M(0xb8903a,.35));b.rotation.x=PI/2;b.position.set(-.02+i*.01,.01,0);o.add(b)}}
  else if(k==='cart'){o=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.07,8),M(0xe8e0c8));o.rotation.x=PI/2}
  else if(k==='round'){o=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.065,8),M(0xb8903a,.35));o.rotation.x=PI/2}
  else if(k==='gren'){o=new THREE.Group();if(era()>=5){o.add(new THREE.Mesh(new THREE.SphereGeometry(.032,10,8),M(0x4b5236)))}else{const b=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.08,10),M(0x4b5236));o.add(b)}const lv=new THREE.Mesh(new THREE.BoxGeometry(.008,.07,.012),M(0x6a6a60,.4));lv.position.set(.03,.0,0);o.add(lv)}
  else if(k==='band'){o=new THREE.Mesh(new THREE.BoxGeometry(.075,.03,.1),M(0xd9d2bd))}
  else o=new THREE.Mesh(new THREE.BoxGeometry(.04,.04,.04),M(0x888888));
  o.position.set(0,-.01,-.06);return o}
function hold(h,k,o){const H=HS[h],g=grip(h);if(!g)return;drop(h,true);H.held=o||item(k);H.heldK=k;g.add(H.held);buzz(h,.5,40)}
function drop(h,quiet){const H=HS[h];if(!H.held)return;const o=H.held;H.held=null;const k=H.heldK;H.heldK=null;if(quiet||k==='band'||k==='gren'){o.parent&&o.parent.remove(o);return}
  // let it fall where it is
  o.updateWorldMatrix(true,true);const p=new V3(),q=new THREE.Quaternion(),s=new V3();o.matrixWorld.decompose(p,q,s);o.parent.remove(o);o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);G.scene.add(o);drops.push({o,v:H.v.clone(),t:0})}
function wp(o){return o?o.getWorldPosition(new V3()):null}

/* ---------------- reloading by hand ---------------- */
function kind(){const w=G.weap&&G.weap(),gp=G.pgunP&&G.pgunP();if(!w||!gp)return null;const t=w.type;
  if(t==='musket')return'musket';if(t==='bolt')return'bolt';if(t==='breech')return'single';if(t==='bow'||t==='xbow')return null;if(gp.mag)return'mag';return w.mag===1?'single':'clip'}
function begin(){const w=G.weap(),gp=G.pgunP(),k=kind();if(!k||P.res<=0||P.mag>=w.mag)return false;
  R={k,stage:'fetch',t:0};
  if(k==='mag'){const empty=P.mag<=0;if(P.mag>0){P.res+=P.mag-1;P.mag=1}R.rack=empty&&w.type!=='semi';
    if(gp.mag&&gp.mag.visible){const o=gp.mag.clone(true);const p=new V3(),q=new THREE.Quaternion(),s=new V3();gp.mag.updateWorldMatrix(true,true);gp.mag.matrixWorld.decompose(p,q,s);o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);G.scene.add(o);drops.push({o,v:new V3(P.vx||0,-.5,P.vz||0),t:0});gp.mag.visible=false}
    AU.mech&&AU.mech('out')}
  else if(k==='bolt'){R.stage='open'}
  say(k==='mag'?'Magazine out: take a fresh one from your belt with your left hand':k==='bolt'?'Pull the bolt back with your left hand':k==='musket'?'Take a cartridge from your belt pouch':'Take a round from your belt');return true}
function loadPt(){const gp=G.pgunP();if(!R||!gp)return null;if(R.k==='musket')return wp(gp.muzzle);if(R.k==='mag')return wp(gp.mag)||wp(gp.eject);return wp(gp.eject)||wp(gp.bolt)||wp(gp.mag)}
function boltPt(){const gp=G.pgunP();return gp&&(wp(gp.bolt)||wp(gp.eject))}
function gunBack(){const gp=G.pgunP();const a=wp(gp.muzzle),b=wp(gp.grip);return a&&b?b.sub(a).normalize():new V3(0,0,1)}
// pull the action back, then push it home: tracked along the rifle's own axis
function work(H,dir,need,push){const pt=boltPt();if(!pt)return true;if(!H.wk){if(H.gripE&&H.p.distanceTo(pt)<.13){H.wk={o:H.p.clone()};buzz('l',.3,25)}return false}
  if(!H.grip){H.wk=null;return false}const d=_v.copy(H.p).sub(H.wk.o).dot(dir);if(d>need){H.wk={o:H.p.clone()};return true}return false}
function rl(dt){const L=HS.l,w=G.weap();if(!R)return;R.t+=dt;P.fireT=Math.max(P.fireT||0,.08);{const gp=G.pgunP();if(R.k==='mag'&&gp&&gp.mag&&(R.stage==='fetch'||R.stage==='seat'))gp.mag.visible=false}
  const back=gunBack(),fwd=back.clone().negate();
  if(R.stage==='open'){if(work(L,back,.045)){AU.mech&&AU.mech('cock');buzz('l',.6,40);R.stage='fetch';say('Bolt open. Take a clip from your belt')}return}
  if(R.stage==='fetch'){if(!L.held&&L.gripE&&L.zone==='belt'){hold('l',R.k==='mag'?'mag':R.k==='musket'?'cart':R.k==='bolt'?'clip':'round');R.stage='seat';AU.mech&&AU.mech('rustle')}return}
  if(R.stage==='seat'){if(!L.held){R.stage='fetch';return}const lp=loadPt();if(lp&&L.held.getWorldPosition(new V3()).distanceTo(lp)<(R.k==='musket'?.09:.1)){drop('l',true);buzz('l',.8,50);buzz('r',.6,50);
      const gp=G.pgunP();if(R.k==='mag'){AU.mech&&AU.mech('in');if(gp.mag)gp.mag.visible=true;const n=Math.min(w.mag,P.res);P.res-=n;if(R.rack){R.pend=n;R.stage='rack';say('Pull the charging handle back')}else{P.mag+=n;done()}}
      else if(R.k==='bolt'){AU.mech&&AU.mech('in');const n=Math.min(w.mag-P.mag,P.res,w.clip||5);P.mag+=n;P.res-=n;if(P.mag<w.mag&&P.res>0){R.stage='fetch';say('Another clip')}else{R.stage='close';say('Push the bolt home')}}
      else if(R.k==='musket'){AU.mech&&AU.mech('out');R.stage='ram';R.n=0;R.up=true;say('Ram it down: two strokes at the muzzle')}
      else{AU.mech&&AU.mech('in');P.mag=Math.min(w.mag,P.mag+1);P.res--;if(P.mag<w.mag&&P.res>0&&R.k==='clip'){R.stage='fetch'}else{AU.mech&&AU.mech('lever');done()}}}return}
  if(R.stage==='rack'){if(work(L,back,.05)){AU.mech&&AU.mech('bolt');buzz('l',.8,40);P.mag+=R.pend||0;R.pend=0;done()}return}
  if(R.stage==='close'){if(work(L,fwd,.04)){AU.mech&&AU.mech('bolt');buzz('l',.8,40);done()}return}
  if(R.stage==='ram'){const mz=wp(G.pgunP().muzzle);if(!mz)return done(1);const d=L.p.distanceTo(mz),down=L.v.y;
    if(d<.22&&L.grip){if(R.up&&down<-.6&&L.p.y<mz.y-.02){R.up=false;R.n++;AU.mech&&AU.mech('ram');buzz('l',.7,35)}else if(!R.up&&down>.4)R.up=true}
    if(R.n>=2){P.mag=1;P.res--;AU.mech&&AU.mech('cock');done()}}}
function done(){R=null;say('')}
// a bolt-action after the shot: work the bolt yourself
function cycle(){const w=G.weap();if(!w||w.type!=='bolt')return;if(P.state!=='cycle'){CY=null;return}if(!CY){CY={s:'back'}}
  const L=HS.l,back=gunBack();if(CY.s!=='go')P.st=Math.min(P.st,.02);
  if(CY.s==='back'&&work(L,back,.045)){CY.s='fwd';AU.mech&&AU.mech('cock');buzz('l',.6,30)}
  else if(CY.s==='fwd'&&work(L,back.clone().negate(),.035)){CY.s='go';P.st=.34;buzz('l',.8,40)}}

/* ---------------- grenades, dressings, blows ---------------- */
function grenades(){const L=HS.l;if(L.heldK==='gren'){if(L.gripR){const sp=L.v.length();if(sp<1.2){drop('l',true);P.gren++;say('');return}
      const p=wp(L.held);drop('l',true);const v=L.v.clone().multiplyScalar(1.35);G.throwGrenade(p.x,p.y,p.z,v.x+(P.vx||0),v.y+1,v.z+(P.vz||0),0,'frag',G.PT);AU.mech&&AU.mech('click');say('')}return}
  if(!L.held&&!R&&L.gripE&&L.zone==='chest'&&P.gren>0&&era()>=4&&!P.slot){P.gren--;hold('l','gren');AU.mech&&AU.mech('click');say('Throw it, and let go of the grip')}}
function dressing(dt){const L=HS.l;if(L.heldK==='band'){if(L.gripR){drop('l',true);band=null;say('');return}
    if(ZONE.torso(loc(L.p))){band=(band||0)+dt;if(Math.random()<dt*3)buzz('l',.2,20);if(band>2.6){drop('l',true);band=null;P.band--;P.bleed=0;P.hp=Math.min(100,P.hp+12);AU.mech&&AU.mech('rustle');G.banner&&G.banner('Wound dressed','The bleeding has stopped.')}}return}
  if(!L.held&&!R&&L.gripE&&L.zone==='hip'){if((P.band||0)<=0){if(G.time-warnT>3){warnT=G.time;say('No field dressings left')}return}if(!(P.bleed>0)&&P.hp>=100){if(G.time-warnT>3){warnT=G.time;say('You are not wounded')}return}hold('l','band');AU.mech&&AU.mech('out');say('Press it against your body until the bleeding stops')}}
function strikes(dt){hitCD-=dt;if(hitCD>0||!G.units)return;const gp=G.pgunP();if(!gp||!gp.muzzle||P.slot)return;
  const R_=HS.r,L=HS.l,mz=wp(gp.muzzle),tip=mz.clone().addScaledVector(gunBack(),-(P.melee&&P.melee.type==='bayonet'&&gp.kitSpec&&gp.kitSpec.bay?.3:0));
  const tryHit=(pt,sp,dmg,h,kindS)=>{if(sp<2.2)return false;for(const u of G.units){if(!u.alive||u.team!==1)continue;const c=new V3(u.x,u.y+1.2,u.z);if(c.distanceTo(pt)<.5||new V3(u.x,u.y+1.6,u.z).distanceTo(pt)<.3){
      const dir=new V3(u.x-P.x,0,u.z-P.z).normalize();const r=G.hitUnit(u,dmg,pt.y>u.y+1.5?'head':'torso',dir,G.PT);if(r==='block'){AU.clang&&AU.clang()}else{AU.impact&&AU.impact('flesh',u.x,u.y+1.2,u.z);G.impact&&G.impact(c,dir.negate(),'flesh');G.onPlayerHit&&G.onPlayerHit(u,'torso')}
      buzz(h,1,90);hitCD=.45;return true}}return false};
  const bay=P.melee&&P.melee.type==='bayonet'&&gp.kitSpec&&gp.kitSpec.bay;if(tryHit(tip,R_.v.length(),bay?P.melee.dmg:40,'r'))return;if(!L.held)tryHit(L.p,L.v.length(),22,'l')}
// two hands on the rifle: it points along both
const _aim=new V3();
function aimDir(V){if(!on()||R||CY&&CY.s!=='go')return;const L=HS.l,gp=G.pgunP&&G.pgunP();if(!L.grip||L.held||!gp||!gp.muzzle||!gp.grip)return;
  const a=wp(gp.grip),m=wp(gp.muzzle),ax=m.clone().sub(a),len=ax.length();if(len<.2)return;ax.divideScalar(len);const rel=L.p.clone().sub(a),t=rel.dot(ax);if(t<.18||t>len+.05)return;if(rel.addScaledVector(ax,-t).length()>.11)return;
  const want=L.p.clone().sub(HS.r.p);if(want.lengthSq()<.01)return;want.normalize();V.add(want.sub(ax)).normalize();return true}

/* ---------------- camp jobs by hand ---------------- */
const GEST={eat:'mouth',breakfast:'mouth',drink:'mouth',groom:'hair',salute:'brow',kneel:'pray',attention:'still',sentry:'still',map:'still',read:'still',radio:'still',tabletUp:'still',tabletDown:'still',fit:'still',bandage:'still',letterhome:'work',write:'work'};
const HINT={work:'Use your hands: squeeze the grip and work at the glowing spot',mouth:'Bring it up to your mouth',hair:'Run your hand over your hair',brow:'Salute: right hand to your brow',pray:'Put your hands together in front of you',take:'Reach out and take it: squeeze the grip on it'};
function jobs(dt){const F=G.fpAnim&&G.fpAnim._F&&G.fpAnim._F();if(!F){if(lastF){clearJob()}rate=1;return}
  if(F!==lastF){clearJob();lastF=F;const g=GEST[F.kind]||'work';FX={g,from:F.from?Object.values(F.from).filter(Boolean):[],got:0,props:[]};
    if(FX.from.length)FX.g2=g,FX.g='take';
    // what you work with, in your hands
    if(FX.g!=='take'&&FX.g!=='still'){let i=0;for(const n in F.P){if(i>1)break;const o=F.P[n]&&F.P[n].o;if(!o)continue;try{const bx=new THREE.Box3().setFromObject(o),sz=bx.getSize(new V3());if(sz.length()>.7||sz.length()<.005)continue}catch(e){}const c=o.clone(true);c.visible=true;c.position.set(0,-.01,-.06);c.rotation.set(0,0,0);const g_=grip(i===0?'r':'l');if(g_){g_.add(c);FX.props.push(c)}i++}}
    if(HINT[FX.g])say(HINT[FX.g])}
  if(F.g)F.g.visible=false;const L=HS.l,Rh=HS.r;let r=0;
  if(FX.g==='take'){// the thing stays where it is until you take it
    for(const s of FX.from){if(s.userData._vrGot)continue;s.visible=true;const p=wp(s);for(const h of['l','r']){const H=HS[h];if(H.gripE&&H.p.distanceTo(p)<.35){s.userData._vrGot=1;const c=s.clone(true);c.position.set(0,-.02,-.1);c.rotation.set(0,0,0);const sc=new V3();s.getWorldScale(sc);c.scale.copy(sc);const gg=grip(h);if(gg){gg.add(c);FX.props.push(c)}s.visible=false;FX.got++;buzz(h,.6,50);AU.mech&&AU.mech('rustle');break}}}
    if(FX.got>=FX.from.length){r=1;if(FX.g2&&FX.g2!=='work'&&FX.g2!=='still'){FX.g=FX.g2}else FX.g='still'}else r=0;mark=FX.from.find(s=>!s.userData._vrGot)}
  else if(FX.g==='still')r=1;
  else if(FX.g==='mouth'){r=(L.zone==='mouth'||Rh.zone==='mouth')?1.5:0;if(r&&Math.random()<dt*2)buzz(L.zone==='mouth'?'l':'r',.2,20)}
  else if(FX.g==='hair'){r=(L.zone==='hair'||Rh.zone==='hair')?cl(Math.max(L.v.length(),Rh.v.length())/.3,0,1.3):0}
  else if(FX.g==='brow'){r=Rh.zone==='brow'?1.2:0}
  else if(FX.g==='pray'){r=L.p.distanceTo(Rh.p)<.13&&ZONE.torso(loc(L.p))?1.1:0}
  else{const sp=spot();let best=0;for(const H of[L,Rh])if(H.grip&&H.p.distanceTo(sp)<.32)best=Math.max(best,cl(H.v.length()/.32,0,1.3));r=best;if(r>.2&&Math.random()<dt*4)buzz(L.grip?'l':'r',.15,15)}
  rate=r;showRing()}
function spot(){return head.clone().addScaledVector(fw,.42).add(new V3(0,-.42,0))}
function showRing(){if(!ring){ring=new THREE.Mesh(new THREE.TorusGeometry(.11,.006,6,32),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.6,toneMapped:false,depthTest:false}));ring.renderOrder=25}
  const want=FX&&(FX.g==='work'||FX.g==='take');if(!want){ring.visible=false;return}if(ring.parent!==G.scene)G.scene.add(ring);ring.visible=true;
  if(FX.g==='take'&&mark)ring.position.copy(wp(mark));else ring.position.copy(spot());ring.lookAt(head);const s=1+Math.sin(performance.now()/260)*.08+(rate>.2?.15:0);ring.scale.setScalar(s);ring.material.opacity=rate>.2?.85:.5}
function clearJob(){if(FX){for(const c of FX.props)c.parent&&c.parent.remove(c);for(const s of FX.from)if(s.userData._vrGot){delete s.userData._vrGot}}FX=null;lastF=null;mark=null;if(ring)ring.visible=false;say('')}
G.vrWork=()=>on()?rate:1;

/* ---------------- drills (cleaning the rifle, filling water) ---------------- */
let DP=null,dpT=0;
function dpanel(){if(DP)return DP;const c=document.createElement('canvas');c.width=900;c.height=420;const t=new THREE.CanvasTexture(c);DP=new THREE.Mesh(new THREE.PlaneGeometry(.62,.29),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));DP.renderOrder=26;DP.userData={c,t};return DP}
function dpDraw(D,S,m){const P_=dpanel(),c=P_.userData.c,x=c.getContext('2d');if(!x)return;x.clearRect(0,0,900,420);x.fillStyle='rgba(14,14,12,.84)';x.fillRect(0,0,900,420);x.strokeStyle='rgba(240,220,170,.3)';x.lineWidth=3;x.strokeRect(2,2,896,416);
  x.fillStyle='rgba(239,230,207,.7)';x.font='600 22px system-ui,sans-serif';x.fillText(String(D.title||'').toUpperCase(),28,44);x.textAlign='right';x.fillText((D.i+1)+' / '+D.steps.length,872,44);x.textAlign='left';
  x.fillStyle='#efe6cf';x.font='650 34px system-ui,sans-serif';wrap(x,S.say||'',28,96,844,40);
  if(S.t==='quiz'){x.font='500 28px system-ui,sans-serif';(S.opts||[]).forEach((o,k)=>{x.fillStyle='#d8452f';x.fillRect(28,170+k*62,44,44);x.fillStyle='#fff';x.font='700 26px system-ui';x.fillText(['A','B','X'][k]||'',40,201+k*62);x.fillStyle='#efe6cf';x.font='500 26px system-ui,sans-serif';wrap(x,o,88,201+k*62,780,30)})}
  else{const bx=28,by=200,bw=844,bh=26;x.fillStyle='rgba(255,255,255,.12)';x.fillRect(bx,by,bw,bh);if(S.t==='tap'){const z=zoneOf(S);x.fillStyle='rgba(110,190,90,.55)';x.fillRect(bx+z[0]*bw,by,(z[1]-z[0])*bw,bh);x.fillStyle='#fff';x.fillRect(bx+m*bw-4,by-8,8,bh+16)}
    x.fillStyle='#d8452f';x.fillRect(bx,by+bh+10,bw*Math.min(1,D.p||0),8);x.fillStyle='rgba(239,230,207,.75)';x.font='400 24px system-ui,sans-serif';
    x.fillText({hold:'Squeeze and hold a grip (or the trigger)',tap:'Squeeze the grip when the marker is in the green',wiggle:'Squeeze a grip and scrub back and forth'}[S.t]||'',bx,by+bh+56)}
  if(D.last){x.fillStyle='rgba(239,230,207,.6)';x.font='italic 22px system-ui,sans-serif';wrap(x,D.last,28,372,844,26)}P_.userData.t.needsUpdate=true}
function wrap(x,t,X,Y,W,lh){let line='';for(const w of String(t).split(' ')){if(x.measureText(line+w).width>W&&line){x.fillText(line,X,Y);line='';Y+=lh}line+=w+' '}x.fillText(line,X,Y)}
const zoneOf=S=>{const c=(S.zone[0]+S.zone[1])/2,h=Math.max((S.zone[1]-S.zone[0])/2,.2);return[Math.max(0,c-h),Math.min(1,c+h)]};
function drill(dt){if(!G.drill||!G.drill.on()){if(DP&&DP.parent)DP.parent.remove(DP);return false}const D=G.drill.state(),S=D&&D.steps&&D.steps[D.i];if(!S)return true;
  const xc=G.vr.cam();const P_=dpanel();if(P_.parent!==xc){xc.add(P_);P_.position.set(0,-.2,-.62);P_.rotation.set(-.25,0,0)}
  const m=(Math.sin((D.ph||0)*PI*2-PI/2)+1)/2;dpT-=dt;if(dpT<=0||S.t==='tap'){dpT=.1;dpDraw(D,S,m)}
  if(S.t==='tap'){const z=zoneOf(S);if(m>=z[0]&&m<=z[1]&&Math.random()<dt*20){buzz('l',.15,10);buzz('r',.15,10)}}
  if(S.t==='wiggle'){const sp=Math.max(HS.l.grip?HS.l.v.length():0,HS.r.grip?HS.r.v.length():0);if(sp>.1)G.drill.mouse((Math.sin(performance.now()/90)>0?1:-1)*sp*900/72)}
  if(S.t==='quiz'){const b=[pad('r'),pad('r'),pad('l')],idx=[4,5,4];for(let i=0;i<3;i++){const pr=!!(b[i]&&b[i].buttons[idx[i]]&&b[i].buttons[idx[i]].pressed),k='q'+i;if(pr&&!HS[k])G.drill.key('Digit'+(i+1));HS[k]=pr}}
  return true}

/* ---------------- each frame ---------------- */
function say(t){if(!t)return;G.banner&&G.banner('',t)}
function hands(dt){for(const h of['l','r']){const H=HS[h],g=grip(h);if(!g)continue;g.updateMatrixWorld(true);H.last.copy(H.p);g.getWorldPosition(H.p);if(!H.init){H.last.copy(H.p);H.init=true}
    const iv=_v.copy(H.p).sub(H.last).divideScalar(Math.max(dt,1/120));if(iv.length()<12)H.v.lerp(iv,.45);
    const gpd=pad(h),gr=!!(gpd&&gpd.buttons[1]&&gpd.buttons[1].pressed);H.gripE=gr&&!H.grip;H.gripR=!gr&&H.grip;H.grip=gr;
    const q=loc(H.p);const z=ZONE.mouth(q)?'mouth':ZONE.brow(q)?'brow':ZONE.chest(q)?'chest':ZONE.belt(q)?'belt':ZONE.hip(q)?'hip':ZONE.hair(q)?'hair':ZONE.torso(q)?'torso':null;
    if(z!==H.zone){H.zone=z;if(z&&(z==='belt'||z==='chest'||z==='hip'))buzz(h,.12,12)}
    if(!H.mesh){H.mesh=handMesh(h);}if(H.mesh.parent!==g)g.add(H.mesh);H.curl+=((H.grip||H.held?1:0)-H.curl)*Math.min(1,dt*18);H.mesh.userData.fing.rotation.x=-H.curl*1.3;
    H.mesh.visible=!(h==='r'&&!G.fpHide&&!P.unarmed)}}
function physics(dt){for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;if(d.t>8){d.o.parent&&d.o.parent.remove(d.o);drops.splice(i,1);continue}const gy=G.H(d.o.position.x,d.o.position.z)+.02;
  if(d.o.position.y>gy){d.v.y-=9.8*dt;d.o.position.addScaledVector(d.v,dt);d.o.rotation.x+=dt*3;if(d.o.position.y<=gy){d.o.position.y=gy;d.v.set(0,0,0);AU.mech&&AU.mech('rustle')}}}}
function tick(dt){if(!on()||!body())return;hands(dt);physics(dt);
  if(drill(dt)){rate=1;return}
  const busy=G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy();if(busy){jobs(dt);return}if(lastF)clearJob();rate=1;
  if(!P.alive){if(R)R=null;for(const h of['l','r'])drop(h,true);return}
  if(P.state==='reload'&&kind()){P.state='ready';P.rlp=null;P.st=0;if(!R)begin()}
  rl(dt);cycle();grenades();dressing(dt);strikes(dt);
  if(R&&(R.stage==='fetch')&&!HS.l.held)mark=null;}
G.vrHands={tick,aimDir,reload:()=>R,cycle:()=>CY,hands:HS,_begin:begin};
// the old animations stay for the screen; in VR these come from your hands instead
const _pa=G.playerAction;G.playerAction=function(a){if(on()&&(a==='grenade'||a==='bandage'||a==='melee'))return;return _pa.apply(this,arguments)};
})();
