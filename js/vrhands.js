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
/* your hands: life-size, with a palm, four fingers of three joints each and a two-jointed thumb, nails, skin that takes
   the light like skin, and your sleeve's cuff. The fingers do what yours do on the controller: the index finger lies along
   the trigger when it touches it and closes as you squeeze; the other three close with the grip; the thumb comes down
   when it rests on a button, the stick or the thumb rest, and stands up when it doesn't. Holding the rifle or the pistol,
   your hand is wrapped round its grip with the finger on the trigger. Built for the right hand in the controller's own
   space (fingers forward, palm toward the handle, thumb up) and mirrored for the left. */
const FING=[{y:.026,L:[.042,.025,.02],r:.0094,sp:.07},{y:.0085,L:[.046,.029,.021],r:.0098,sp:.02},{y:-.0095,L:[.043,.027,.02],r:.0093,sp:-.03},{y:-.0265,L:[.034,.021,.018],r:.0082,sp:-.09}];
const TH_REST=new V3(-.25,.8,-.55).normalize(),TH_BTN=new V3(-.12,.32,-.94).normalize(),TH_WRAP=new V3(-.72,.18,-.67).normalize(),Z_=new V3(0,0,-1);
function handMesh(h){const kit=G.fpArmKit?G.fpArmKit():null,sk=kit?kit.sk:new THREE.MeshStandardMaterial({color:0xd09a7c,roughness:.55}),nail=NMLA.mat(0xe0b2a0,{r:.32}),
    cuffM=kit&&kit.cuff?kit.cuff:new THREE.MeshStandardMaterial({color:0x5d5a40,roughness:.9});
  const root=new THREE.Group();if(h==='l')root.scale.x=-1;const H=new THREE.Group();H.position.set(.014,0,.004);root.add(H);
  const ball=(r,x,y,z,sx,sy,sz,p,m)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m||sk);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o};
  const seg=(r0,r1,L,p)=>{const g=new THREE.CylinderGeometry(r1,r0,L,12,2);g.rotateX(-Math.PI/2);g.translate(0,0,-L/2);const o=new THREE.Mesh(g,sk);o.scale.x=.88;p.add(o);return o};
  // the palm: thick at the heel, thinner toward the knuckles; the pad under the thumb
  ball(1,.004,-.001,-.008,.017,.045,.05,H);ball(.02,.005,-.016,.03,.95,1.45,.9,H);ball(.017,-.004,.022,.01,.85,1,1.35,H);
  const F=[];
  for(const f of FING){const k=new THREE.Group();k.position.set(.004,f.y,-.05);H.add(k);ball(f.r*1.08,0,0,0,.95,1,1,k);const ch=[];let par=k;
    for(let j=0;j<3;j++){const g=new THREE.Group();par.add(g);const r0=f.r*(1-j*.1),r1=f.r*(1-(j+1)*.1);seg(r0,r1,f.L[j],g);ball(r1*1.02,0,0,-f.L[j],.88,1,1,g);
      if(j===2)ball(r1*.85,r1*.62,0,-f.L[j]*.58,.3,1,1.3,g,nail);const nx=new THREE.Group();nx.position.z=-f.L[j];g.add(nx);ch.push(g);par=nx}
    k.rotation.x=f.sp;F.push(ch)}
  // the thumb, from the heel of the hand on the index side
  const tb=new THREE.Group();tb.position.set(-.006,.03,.012);H.add(tb);const t1=new THREE.Group();tb.add(t1);seg(.0118,.011,.034,t1);ball(.011,0,0,-.034,.9,1,1,t1);
  const t2=new THREE.Group();t2.position.z=-.034;t1.add(t2);seg(.011,.0098,.03,t2);ball(.0098,0,0,-.03,.9,1,1,t2);ball(.0085,.0068,0,-.019,.3,1,1.3,t2,nail);
  tb.quaternion.setFromUnitVectors(Z_,TH_REST);
  // the cuff of your sleeve at the wrist
  {const g=new THREE.CylinderGeometry(.04,.043,.06,18,1,true);g.rotateX(Math.PI/2);const c=new THREE.Mesh(g,cuffM);c.position.set(.006,0,.085);c.material.side=THREE.DoubleSide;H.add(c);const cap=new THREE.Mesh(new THREE.CircleGeometry(.041,18),sk);cap.position.set(.006,0,.07);H.add(cap)}
  root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});
  root.userData={F,tb,t1,t2,H,cur:{i:0,m:0,th:0,w:0}};return root}
const _tq=new THREE.Quaternion(),_td=new V3();
// set the fingers from what your real fingers are doing on the controller
function fingers(H,h,dt){const U=H.mesh&&H.mesh.userData;if(!U||!U.F)return;const g=pad(h),b=i=>g&&g.buttons[i]||{value:0,pressed:false,touched:false};
  const tr=b(0),gr=b(1),thT=!!(b(3).touched||b(4).touched||b(5).touched||(g&&g.buttons[6]&&g.buttons[6].touched)||b(3).pressed||b(4).pressed||b(5).pressed);
  let idx=tr.touched||tr.pressed||tr.value>.02?.32+.62*(tr.value||(tr.pressed?1:0)):.04,mid=.12+.86*(gr.value||(gr.pressed?1:0)),th=thT?1:0,w=0;
  const gun=h==='r'&&!P.unarmed&&!G.fpHide&&!P.ride&&!(G.vrAnimMode&&G.vrAnimMode())&&!!(G.pgunP&&G.pgunP());
  if(gun){mid=Math.max(mid,.9);idx=Math.max(idx,.3+.42*(tr.value||0));w=Math.max(w,.75)}
  if(H.held){mid=Math.max(mid,.85);idx=Math.max(idx,.7);w=Math.max(w,.6)}
  if(H.grip&&!H.held)w=Math.max(w,mid*.8);
  const C=U.cur,k=Math.min(1,dt*22);C.i+=(idx-C.i)*k;C.m+=(mid-C.m)*k;C.th+=(th-C.th)*k;C.w+=(w-C.w)*k;
  U.F.forEach((ch,i)=>{const c=i===0?C.i:C.m*(1+i*.04);ch[0].rotation.y=c*1.25;ch[1].rotation.y=c*1.55;ch[2].rotation.y=c*1.05});
  _td.copy(TH_REST).lerp(TH_BTN,C.th).lerp(TH_WRAP,C.w).normalize();U.tb.quaternion.slerp(_tq.setFromUnitVectors(Z_,_td),k);
  U.t1.rotation.y=C.w*.35;U.t2.rotation.y=C.th*.25+C.w*.55;U.H.position.x=.014+.024*C.w}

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
function begin(fromBelt){const w=G.weap(),gp=G.pgunP(),k=kind();if(!k||P.res<=0||P.mag>=w.mag)return false;
  R={k,stage:'fetch',t:0,belt:!!fromBelt};
  if(k==='mag'){const empty=P.mag<=0;if(P.mag>0){P.res+=P.mag-1;P.mag=1}R.rack=empty&&w.type!=='semi';
    if(gp.mag&&gp.mag.visible){const o=gp.mag.clone(true);const p=new V3(),q=new THREE.Quaternion(),s=new V3();gp.mag.updateWorldMatrix(true,true);gp.mag.matrixWorld.decompose(p,q,s);o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);G.scene.add(o);drops.push({o,v:new V3(P.vx||0,-.5,P.vz||0),t:0});gp.mag.visible=false}
    AU.mech&&AU.mech('out')}
  else if(k==='bolt'){if(fromBelt){AU.mech&&AU.mech('cock')}else R.stage='open'}
  if(!fromBelt)say(k==='mag'?'Magazine out: take a fresh one from your belt with your left hand':k==='bolt'?'Pull the bolt back with your left hand':k==='musket'?'Take a cartridge from your belt pouch':'Take a round from your belt');return true}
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
function aimDir(V){if(!on()||R||CY&&CY.s!=='go'||G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy()||P.state==='reload')return;const L=HS.l,gp=G.pgunP&&G.pgunP();if(!L.grip||L.held||!gp||!gp.muzzle||!gp.grip)return;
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
    const gpd=pad(h),gr=!!(gpd&&gpd.buttons[1]&&gpd.buttons[1].pressed)||h==='l'&&!!(gpd&&gpd.buttons[0]&&gpd.buttons[0].pressed);H.gripE=gr&&!H.grip;H.gripR=!gr&&H.grip;H.grip=gr;
    const q=loc(H.p);const z=ZONE.mouth(q)?'mouth':ZONE.brow(q)?'brow':ZONE.chest(q)?'chest':ZONE.belt(q)?'belt':ZONE.hip(q)?'hip':ZONE.hair(q)?'hair':ZONE.torso(q)?'torso':null;
    if(z!==H.zone){H.zone=z;if(z&&(z==='belt'||z==='chest'||z==='hip'))buzz(h,.12,12)}
    if(!H.mesh||H.meshEra!==era()){if(H.mesh&&H.mesh.parent)H.mesh.parent.remove(H.mesh);H.mesh=handMesh(h);H.meshEra=era()}if(H.mesh.parent!==g)g.add(H.mesh);H.curl+=((H.grip||H.held?1:0)-H.curl)*Math.min(1,dt*18);fingers(H,h,dt);
    H.mesh.visible=true}}
function physics(dt){while(drops.length>36){const d=drops.shift();d.o.parent&&d.o.parent.remove(d.o)}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;if(d.t>60){d.o.parent&&d.o.parent.remove(d.o);drops.splice(i,1);continue}if(d.rest)continue;
    const o=d.o,p=o.position;if(!d.w)d.w=new V3((Math.random()-.5)*9,(Math.random()-.5)*5,(Math.random()-.5)*9);
    for(let s=0;s<2;s++){const h=dt/2,ox=p.x,oz=p.z;d.v.y-=9.8*h;d.v.multiplyScalar(1-.08*h);p.addScaledVector(d.v,h);o.rotation.x+=d.w.x*h;o.rotation.y+=d.w.y*h;o.rotation.z+=d.w.z*h;
      // walls: it bounces off
      if(G.blocked&&G.blocked(p.x,p.z,.03)&&!G.blocked(ox,oz,.03)){const bx=G.blocked(p.x,oz,.03),bz=G.blocked(ox,p.z,.03);if(bx){p.x=ox;d.v.x*=-.35}if(bz){p.z=oz;d.v.z*=-.35}if(!bx&&!bz){p.x=ox;p.z=oz;d.v.x*=-.35;d.v.z*=-.35}d.w.multiplyScalar(.6)}
      const gy=(G.floorAt?G.floorAt(p.x,p.z,p.y+.2):G.H(p.x,p.z))+.018;
      if(p.y<gy){p.y=gy;if(d.v.y<-1.1){d.v.y*=-.3;d.v.x*=.55;d.v.z*=.55;d.w.multiplyScalar(.45);if(G.time-(d.snd||0)>.12){d.snd=G.time;AU.mech&&AU.mech('rustle')}}
        else{d.v.y=0;const f=1-Math.min(1,h*7);d.v.x*=f;d.v.z*=f;d.w.multiplyScalar(1-Math.min(1,h*9));
          // it lies down flat on one side
          const flat=a=>Math.round(a/(PI/2))*(PI/2);o.rotation.x+=(flat(o.rotation.x)-o.rotation.x)*Math.min(1,h*10);o.rotation.z+=(flat(o.rotation.z)-o.rotation.z)*Math.min(1,h*10);
          if(d.v.lengthSq()<.0025&&d.w.lengthSq()<.04)d.rest=true}}}}}
// VR plays like the game on the screen: the game's own arms and animations do the reloads, the bolt, grenades, dressings,
// blows and camp jobs. What stays from here is the drill panel (the timing bar you can't see otherwise) and two-handed aim.
const GAME=true;
/* working the bolt by hand, shown step by step: the bolt glows yellow, a yellow arrow shows which way it goes, and a card
   says what to do. Grab it with the left grip, pull it back, push it forward. Or press A and your soldier does it for you. */
let GD=null,boltBase=null,aWas=false,toldBolt=false,boltN=0;
// the cards that say what to do show the first two times for each step; after that only the yellow glow and the arrow
const SEEN={};let seenK='';function cardOK(k){if(k!==seenK){seenK=k;SEEN[k]=(SEEN[k]||0)+1}return SEEN[k]<=2}
function guideMake(){if(GD)return GD;const Y=new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.6,depthTest:false,toneMapped:false});
  const glow=new THREE.Mesh(new THREE.SphereGeometry(.03,14,10),Y);glow.renderOrder=30;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.05,.004,6,28),Y.clone());ring.renderOrder=30;
  const arrow=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.12,8),Y.clone()),hd=new THREE.Mesh(new THREE.ConeGeometry(.018,.04,10),Y.clone());sh.position.y=.06;hd.position.y=.14;arrow.add(sh,hd);arrow.children.forEach(m=>m.renderOrder=30);
  const c=document.createElement('canvas');c.width=720;c.height=300;const t=new THREE.CanvasTexture(c);const card=new THREE.Mesh(new THREE.PlaneGeometry(.3,.125),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));card.renderOrder=31;card.userData={c,t,k:''};
  GD={glow,ring,arrow,card};return GD}
function guideCard(step,title,line,hdr,foot){hdr=hdr||'WORK THE BOLT';foot=foot||'or press A: your soldier works it for you';const C=GD.card.userData,k=hdr+step+title+line;if(C.k===k)return;C.k=k;const x=C.c.getContext('2d');if(!x)return;x.clearRect(0,0,720,300);
  x.fillStyle='rgba(16,16,12,.86)';x.fillRect(0,0,720,300);x.strokeStyle='#ffd23a';x.lineWidth=6;x.strokeRect(3,3,714,294);
  x.fillStyle='#ffd23a';x.font='bold 30px system-ui,sans-serif';x.fillText(hdr+'  '+step,24,48);x.fillStyle='#fff';x.font='bold 40px system-ui,sans-serif';x.fillText(title,24,108);
  x.font='28px system-ui,sans-serif';x.fillStyle='#e8e2d0';wrap(x,line,24,156,672,34);x.fillStyle='#bfb8a4';x.font='italic 24px system-ui,sans-serif';x.fillText(foot,24,280);C.t.needsUpdate=true}
function guideHide(){if(!GD)return;for(const k of['glow','ring','arrow','card'])GD[k].parent&&GD[k].parent.remove(GD[k])}
function boltMove(d){const gp=G.pgunP&&G.pgunP();if(!gp||!gp.bolt||!gp.bolt.parent)return;if(!boltBase)boltBase=gp.bolt.position.clone();
  const par=gp.bolt.parent;par.updateMatrixWorld(true);const w=wp(gp.bolt),b=gunBack();const lp=par.worldToLocal(w.clone().addScaledVector(b,1)),l0=par.worldToLocal(w.clone()),ax=lp.sub(l0).normalize();
  gp.bolt.position.copy(boltBase).addScaledVector(ax,Math.max(0,Math.min(.075,d))/(par.getWorldScale(new V3()).x||1))}
function guided(dt){const w=G.weap&&G.weap(),pa=pad('r'),a=!!(pa&&pa.buttons[4]&&pa.buttons[4].pressed),aE=a&&!aWas;aWas=a;const L=HS.l;
  if(!w||w.type!=='bolt'||P.state!=='cycle'||!P.alive){if(CY){CY=null;const gp=G.pgunP&&G.pgunP();if(gp&&gp.bolt&&boltBase)gp.bolt.position.copy(boltBase);boltBase=null}if(!R)guideHide();return}
  if(!CY){CY={s:'free',d:0};boltN++}
  // the bolt works itself, as on the screen; but take it with your left hand in time and you work it yourself
  if(CY.s==='free'){const pt=boltPt();if(pt&&!L.held&&!R&&L.gripE&&L.p.distanceTo(pt)<.14&&P.st<.3){CY.s='back';P.st=Math.min(P.st,.02);L.wk={o:L.p.clone()};buzz('l',.4,25);if(!toldBolt){toldBolt=true;say('Working the bolt yourself: pull it back, then push it forward.')}}
    else{if(pt&&boltN<=4&&P.st<.3){const gd=guideMake();if(gd.glow.parent!==G.scene)G.scene.add(gd.glow);gd.glow.position.copy(pt);gd.glow.material.opacity=.3+.2*Math.sin((G.time||0)*9);for(const k of['ring','arrow','card'])gd[k].parent&&gd[k].parent.remove(gd[k])}else guideHide();return}}
  if(CY.s==='auto'||CY.s==='go'){guideHide();return}
  if(aE){CY.s='auto';L.wk=null;P.st=Math.max(P.st,.04);const gp=G.pgunP();if(gp&&gp.bolt&&boltBase)gp.bolt.position.copy(boltBase);boltBase=null;return}   // the game's own animation carries on
  P.st=Math.min(P.st,.02);
  const gd=guideMake(),pt=boltPt();if(!pt)return;const back=gunBack(),fwd=back.clone().negate(),t=G.time||0;
  for(const k of['glow','ring','arrow'])if(gd[k].parent!==G.scene)G.scene.add(gd[k]);if(cardOK('bolt'+CY.s)){if(gd.card.parent!==G.scene)G.scene.add(gd.card)}else if(gd.card.parent)gd.card.parent.remove(gd.card);
  const held=!!L.wk,near=L.p.distanceTo(pt)<.13,pulse=.45+.35*Math.sin(t*8);
  gd.glow.position.copy(pt);gd.glow.material.opacity=held?.25:pulse;gd.glow.scale.setScalar(near&&!held?1.4:1);
  gd.ring.position.copy(pt);gd.ring.lookAt(head);gd.ring.material.opacity=held?0:pulse*.8;
  const dir=CY.s==='back'?back:fwd,slide=((t*1.6)%1)*.05;gd.arrow.position.copy(pt).addScaledVector(dir,.03+slide).add(_v.set(0,.05,0));gd.arrow.quaternion.setFromUnitVectors(new V3(0,1,0),dir);
  gd.card.position.copy(pt).add(new V3(0,.2,0)).addScaledVector(fw,-.05);gd.card.lookAt(head);
  if(CY.s==='back'){guideCard('1 / 2',held?'Pull it BACK':'Grab the yellow bolt',held?'Keep the left grip squeezed and draw the bolt straight back toward you, along the arrow.':'Reach your LEFT hand to the glowing bolt handle and squeeze the grip button.');
    if(held)boltMove(_v.copy(L.p).sub(L.wk.o).dot(back));
    if(work(L,back,.045)){CY.s='fwd';AU.mech&&AU.mech('cock');buzz('l',.6,30);boltMove(.075)}}
  else if(CY.s==='fwd'){guideCard('2 / 2','Push it FORWARD',held?'Push the bolt forward and home: that chambers the next round.':'Squeeze the left grip on the bolt again and push it forward, along the arrow.');
    if(held)boltMove(.075-Math.max(0,_v.copy(L.p).sub(L.wk.o).dot(fwd)));
    if(work(L,fwd,.035)){CY.s='go';P.st=.9;buzz('l',.8,40);AU.mech&&AU.mech('bolt');const gp=G.pgunP();if(gp&&gp.bolt&&boltBase)gp.bolt.position.copy(boltBase);boltBase=null;guideHide()}}}
/* ---------------- hands-on, the way VR games do it ----------------
   Your hands are your hands: the left one is always there and grabs things, the right one holds the weapon. Pouches and
   slots on your body glow yellow when a hand is close enough to take from them: magazines or clips at the front of the belt,
   grenades on the chest, dressings at the left hip, your rifle over your right shoulder, the sidearm at your right hip.
   Reloading is done by hand, one step at a time: the part to use glows yellow, an arrow shows the way, a card says what to
   do. Tap A to start a reload; hold A and your soldier does it for you, animated, as on the screen. */
let autoReq=false,aT=-1,aDown=false,SL=null,climb=null,toldSlots=false;
G.vrAnimMode=()=>{if(!on())return true;const F=G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy();return!!(F||P.state==='reload'&&!R||P.state==='switch'||P.state==='throw'||P.bandT>0||P.state==='cycle'&&CY&&CY.s==='auto'||P.ride&&!(G.vrRide&&G.vrRide.handsOn()))};
function slotPt(k){const p=head.clone();if(k==='belt')p.addScaledVector(fw,.17).addScaledVector(rt,-.06).y-=.6;else if(k==='chest')p.addScaledVector(fw,.17).addScaledVector(rt,.01).y-=.36;
  else if(k==='hip')p.addScaledVector(fw,.02).addScaledVector(rt,-.3).y-=.72;else if(k==='back')p.addScaledVector(fw,-.14).addScaledVector(rt,.18).y-=.08;else if(k==='side')p.addScaledVector(fw,.03).addScaledVector(rt,.27).y-=.74;
  else if(k==='strap')p.addScaledVector(fw,.13).addScaledVector(rt,-.14).y-=.36;return p}
function slotMake(){if(SL)return SL;SL={};const mk=c=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.09,.07,.05),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.45,depthTest:false,toneMapped:false}));m.renderOrder=29;return m};
  for(const k of['belt','chest','hip'])SL[k]=mk(0xffd23a);return SL}
/* what you carry, where you carry it: the rifle slung across your back over the right shoulder, the pistol in its holster on
   your right hip, the knife (or bayonet) strapped to the shoulder strap on your left side. Reach for one with your right hand
   and it lights up yellow; squeeze the grip to draw it. The one in your hand is not on your body. */
const STOW={};
function invIdx(){const I=P.inv||[];return{back:I.findIndex(i=>i&&i.k==='gun'&&!i.pistol),side:I.findIndex(i=>i&&i.pistol),strap:I.findIndex(i=>i&&i.k==='melee')}}
function stowModel(k,it){const key=(it.gid||it.key)+'|'+k;let S=STOW[k];if(S&&S.key===key)return S;if(S&&S.o.parent)S.o.parent.remove(S.o);
  let o=null;try{if(it.k==='gun')o=it.gid&&NMLA.gunModel(it.gid);if(!o)o=it.k==='melee'?NMLA.weapon((NMLDATA.MELEE[it.key]||{}).type||'knife',{len:(NMLDATA.MELEE[it.key]||{}).len||.2}):NMLA.weapon(WEAP_T(it),{len:.6})}catch(e){o=null}
  if(!o)return null;const g=new THREE.Group();g.add(o);
  // a holster round the pistol, a sheath round the blade
  if(k==='side'){const h=new THREE.Mesh(new THREE.BoxGeometry(.04,.06,.16),new THREE.MeshStandardMaterial({color:era()>=6?0x2a2a24:0x4a3220,roughness:.85}));h.position.set(0,.03,-.07);g.add(h)}
  if(k==='strap'){const h=new THREE.Mesh(new THREE.BoxGeometry(.035,.022,.16),new THREE.MeshStandardMaterial({color:era()>=6?0x2a2a24:0x3a2a1a,roughness:.85}));h.position.set(0,0,-.06);g.add(h)}
  const mats=[];g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.material=m.material.clone();mats.push({m:m.material,e:m.material.emissive?m.material.emissive.clone():null,ei:m.material.emissiveIntensity})}});
  S=STOW[k]={key,o:g,mats,lit:false};return S}
const WEAP_T=it=>(NMLDATA.WEAPONS[it.key]||{}).type||'semi';
function light(S,on){if(S.lit===on)return;S.lit=on;for(const q of S.mats){if(!q.e)continue;if(on){q.m.emissive.setHex(0xffc21a);q.m.emissiveIntensity=.9}else{q.m.emissive.copy(q.e);q.m.emissiveIntensity=q.ei}}}
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
function placeStow(k,S){const p=slotPt(k),yaw=Math.atan2(-fw.x,-fw.z);S.o.position.copy(p);
  // the rifle: muzzle up over the right shoulder, slanting across the back; the pistol: muzzle down, grip forward; the knife: point down, handle up
  if(k==='back')_e.set(-1.25,yaw+PI*.06,.55,'YXZ');else if(k==='side')_e.set(-PI/2,yaw+PI,0,'YXZ');else _e.set(-PI/2,yaw+PI*.92,0,'YXZ');
  S.o.quaternion.setFromEuler(_e);if(k==='back')S.o.position.addScaledVector(fw,-.04)}
function slots(){const S=slotMake(),L=HS.l,Rh=HS.r,t=G.time||0;const use={
   belt:L.p.distanceTo(slotPt('belt'))<.3&&(R&&R.stage==='fetch'),
   chest:L.p.distanceTo(slotPt('chest'))<.26&&era()>=4&&P.gren>0&&!L.held,
   hip:L.p.distanceTo(slotPt('hip'))<.3&&(P.band||0)>0&&(P.bleed>0||P.hp<100)&&!L.held};
  for(const k in S){const m=S[k];if(use[k]){if(m.parent!==G.scene)G.scene.add(m);m.position.copy(slotPt(k));m.lookAt(head);m.material.opacity=.3+.25*Math.sin(t*9);if(!toldSlots){toldSlots=true;say('Yellow glow: grab it with that hand\'s grip button')}}else if(m.parent)m.parent.remove(m)}
  // the weapons on your body
  const ix=invIdx(),busy=!!R||P.state!=='ready'&&P.state!=='draw'||!P.alive||P.ride;
  for(const k of['back','side','strap']){const i=ix[k],it=i>=0?P.inv[i]:null;const St=STOW[k];
    if(!it||i===P.cur&&!P.holst||!P.alive||P.ride){if(St&&St.o.parent)St.o.parent.remove(St.o);continue}
    const M_=stowModel(k,it);if(!M_)continue;if(M_.o.parent!==G.scene)G.scene.add(M_.o);placeStow(k,M_);
    const near=Rh.p.distanceTo(k==='back'?slotPt('back').add(_v.set(0,.06,0)):slotPt(k))<(k==='back'?.26:.2);light(M_,near&&!busy);
    if(near&&!busy&&!M_.buzzed){buzz('r',.25,20);M_.buzzed=1}else if(!near)M_.buzzed=0;
    if(near&&!busy&&Rh.gripE){if(P.holst&&i===P.cur){P.holst=false;P.unarmed=false;P.state='ready'}else{G.invSelect&&G.invSelect(i);if(P.holst&&P.invTo===i){P.holst=false;P.unarmed=false}}Rh.gripE=false;buzz('r',.7,45);AU.mech&&AU.mech('rustle')}}
  holster(busy)}
/* putting it away: bring the weapon in your hand to where it is carried (the rifle over your right shoulder, the pistol down
   to its holster, the blade to the strap) and the place shows yellow; squeeze the grip and it goes in. Your hand is free:
   for the wheel, a ladder, a wall. Reach back to it and squeeze to draw it again. */
let HG=null,toldHol=false;
function holGhost(k){if(!HG)HG={};if(HG[k])return HG[k];const sz=k==='back'?[.07,.07,.95]:k==='side'?[.055,.09,.22]:[.04,.035,.26];
  const m=new THREE.Mesh(new THREE.BoxGeometry(...sz),new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.35,depthTest:false,toneMapped:false}));m.renderOrder=29;
  const g=new THREE.Group();g.add(m);m.position.z=k==='back'?-.2:-.04;HG[k]={o:g,m};return HG[k]}
function holster(busy){const Rh=HS.r,it=P.inv&&P.inv[P.cur];let show=null;
  if(it&&!P.holst&&!P.unarmed&&!busy&&P.state==='ready'&&!P.slot===(it.k!=='melee')){const k=it.k==='melee'?'strap':it.pistol?'side':'back',pt=k==='back'?slotPt('back').add(_v.set(0,.06,0)):slotPt(k);
    if(Rh.p.distanceTo(pt)<(k==='back'?.3:.22)){show=k;if(Rh.gripE){P.holst=true;P.unarmed=true;Rh.gripE=false;buzz('r',.8,50);AU.mech&&AU.mech('in');
        if(!toldHol){toldHol=true;say('Put away. Reach for it and squeeze the grip to draw it again.')}show=null}}}
  for(const k of['back','side','strap']){const g=HG&&HG[k];if(k===show){const H=holGhost(k);if(H.o.parent!==G.scene)G.scene.add(H.o);placeStow(k,H.o.userData.S||(H.o.userData.S={o:H.o}));H.m.material.opacity=.22+.18*Math.sin((G.time||0)*9)}else if(g&&g.o.parent)g.o.parent.remove(g.o)}}
function stowHide(){for(const k in STOW){const S=STOW[k];if(S.o.parent)S.o.parent.remove(S.o)}}
function guideAt(pt,dir,step,title,line,hdr,held){const gd=guideMake(),t=G.time||0,cd=cardOK(hdr+title);for(const k of['glow','ring'])if(gd[k].parent!==G.scene)G.scene.add(gd[k]);if(cd){if(gd.card.parent!==G.scene)G.scene.add(gd.card)}else if(gd.card.parent)gd.card.parent.remove(gd.card);
  const pulse=.45+.35*Math.sin(t*8);gd.glow.position.copy(pt);gd.glow.material.opacity=held?.22:pulse;gd.ring.position.copy(pt);gd.ring.lookAt(head);gd.ring.material.opacity=held?0:pulse*.8;
  if(dir){if(gd.arrow.parent!==G.scene)G.scene.add(gd.arrow);const sl=((t*1.6)%1)*.05;gd.arrow.position.copy(pt).addScaledVector(dir,.03+sl).add(_v.set(0,.05,0));gd.arrow.quaternion.setFromUnitVectors(new V3(0,1,0),dir)}else if(gd.arrow.parent)gd.arrow.parent.remove(gd.arrow);
  gd.card.position.copy(pt).add(new V3(0,.2,0)).addScaledVector(fw,-.05);if(gd.card.position.distanceTo(head)<.35)gd.card.position.addScaledVector(fw,.2);gd.card.lookAt(head);if(cd)guideCard(step,title,line,hdr,'or press A: your soldier does it for you')}
// the reload, step by step
const STEPS={mag:['fetch','seat','rack'],bolt:['open','fetch','seat','close'],musket:['fetch','seat','ram'],single:['fetch','seat'],clip:['fetch','seat']};
function guideReload(){if(!R){return false}const gp=G.pgunP&&G.pgunP();if(!gp)return false;const L=HS.l,st=R.stage,list=STEPS[R.k]||[st],i=Math.max(0,list.indexOf(st)),n=R.rack===false&&R.k==='mag'?2:list.length,step=(i+1)+' / '+n;
  const back=gunBack(),fwd=back.clone().negate(),down=new V3(0,-1,0),held=!!L.wk,nm={mag:'a fresh magazine',bolt:'a clip of rounds',musket:'a paper cartridge',single:'a round',clip:'a round'}[R.k];
  if(st==='fetch')guideAt(slotPt('belt'),null,step,'Take '+nm,'Reach your LEFT hand down to the glowing pouch on your belt and squeeze the grip button.','RELOAD');
  else if(st==='seat'){const lp=loadPt();if(!lp)return false;const dir=R.k==='mag'?(wp(gp.bolt||gp.eject)||lp.clone().add(new V3(0,1,0))).sub(lp).normalize():down;
    guideAt(lp,dir,step,R.k==='mag'?'Push it into the gun':R.k==='musket'?'Into the muzzle':'Press it in',R.k==='mag'?'Bring the magazine to the glowing well under the gun and push it up into place.':R.k==='musket'?'Tear the cartridge, pour it in: bring it to the glowing muzzle.':'Bring it to the glowing opening on top of the gun and press it down.','RELOAD')}
  else if(st==='rack'){const bp=boltPt();if(bp)guideAt(bp,back,step,held?'Pull it BACK':'Grab the charging handle',held?'Keep the grip squeezed and draw it straight back, then let go.':'Squeeze your LEFT grip on the glowing handle.','RELOAD',held)}
  else if(st==='open'){const bp=boltPt();if(bp)guideAt(bp,back,step,held?'Pull it BACK':'Open the bolt',held?'Draw the bolt back as far as it goes.':'Squeeze your LEFT grip on the glowing bolt handle.','RELOAD',held)}
  else if(st==='close'){const bp=boltPt();if(bp)guideAt(bp,fwd,step,'Push the bolt home','Grab the glowing bolt and push it forward to close it.','RELOAD',held)}
  else if(st==='ram'){const mz=wp(gp.muzzle);if(mz)guideAt(mz,down,step,'Ram it down ('+(R.n||0)+' / 2)','Squeeze your LEFT grip at the glowing muzzle and push down hard, twice.','RELOAD')}
  return true}
// A: tap to start a reload by hand, hold for your soldier to do it
function buttonA(dt){const pa=pad('r'),a=!!(pa&&pa.buttons[4]&&pa.buttons[4].pressed);if(G.drill&&G.drill.on()){aDown=a;return}if(P.state==='cycle'){aDown=a;aT=-1;return}
  if(a&&!aDown)aT=0;else if(a&&aT>=0){aT+=dt;if(aT>.5){aT=-1;autoRel()}}else if(!a&&aDown&&aT>=0){aT=-1;if(!R&&P.state==='ready'&&kind())begin();else if(!R&&P.state==='ready')autoRel()}aDown=a}
function autoRel(){if(R){const gp=G.pgunP();if(gp&&gp.mag)gp.mag.visible=true;if(HS.l.held)drop('l',true);R=null}guideHide();autoReq=true;G.playerAction('reload')}
// climbing: grab the top of a wall, sandbags, a trench parapet or a vehicle with your free hand and pull yourself up and over
function climbs(dt){const L=HS.l;if(L.held||R||CY&&CY.s!=='go'){climb=null;return}
  if(!climb&&L.gripE){for(const c of(G.near?G.near(L.p.x,L.p.z,.3):[])){if(c.soft&&!c.hedge||c.hi||c.floor)continue;const top=c.y1,h=top-(P.y||0);if(h<.45||h>2.3)continue;
      if(L.p.x>c.x0-.12&&L.p.x<c.x1+.12&&L.p.z>c.z0-.12&&L.p.z<c.z1+.12&&Math.abs(L.p.y-top)<.16){climb={c,o:L.p.clone(),top};buzz('l',.7,40);break}}}
  if(climb){if(!L.grip){climb=null;return}const pull=climb.o.y-L.p.y;if(pull>Math.min(.35,(climb.top-(P.y||0))*.45)){const c=climb.c;climb=null;buzz('l',1,60);
      // over it: onto the far side of the thing you climbed, where there is room
      const along=(c.x1-c.x0)>(c.z1-c.z0),cx=along?Math.max(c.x0+.3,Math.min(c.x1-.3,P.x)):(c.x0+c.x1)/2,cz=along?(c.z0+c.z1)/2:Math.max(c.z0+.3,Math.min(c.z1-.3,P.z)),dx=cx-P.x,dz=cz-P.z,d=Math.hypot(dx,dz)||1,w=(Math.abs(dz)>Math.abs(dx)?c.z1-c.z0:c.x1-c.x0)/2+.5;
      for(const k of[w,w*.5,0]){const nx=cx+dx/d*k*(k?1:0),nz=cz+dz/d*k*(k?1:0);const onTop=!k;const ty=onTop?c.y1:G.H(nx,nz);if(!G.blocked(nx,nz,.3,true)||onTop){P.x=nx;P.z=nz;P.y=ty;if(P.vy!=null)P.vy=0;AU.mech&&AU.mech('rustle');break}}}}}
// your free hand doesn't go through walls: it stops at the surface and buzzes
function solid(){const L=HS.l;if(!L.mesh||!L.mesh.visible)return;const g=grip('l');if(!g)return;let hit=null;for(const c of(G.near?G.near(L.p.x,L.p.z,.15):[])){if(c.soft&&!c.hedge||c.hi)continue;if(L.p.x>c.x0&&L.p.x<c.x1&&L.p.z>c.z0&&L.p.z<c.z1&&L.p.y>c.y0&&L.p.y<c.y1){hit=c;break}}
  if(!hit){L.mesh.position.set(0,0,0);L.touch=0;return}const c=hit,p=L.p,opts=[[c.x0-p.x,0,0],[c.x1-p.x,0,0],[0,0,c.z0-p.z],[0,0,c.z1-p.z],[0,c.y1-p.y,0]];let best=opts[0],bl=1e9;for(const o of opts){const l=Math.abs(o[0])+Math.abs(o[1])+Math.abs(o[2]);if(l<bl){bl=l;best=o}}
  const wv=new V3(best[0],best[1],best[2]);const inv=new THREE.Quaternion();g.getWorldQuaternion(inv).invert();L.mesh.position.copy(wv.applyQuaternion(inv));if(!L.touch){L.touch=1;buzz('l',.35,20)}}
// the rifle ran dry: say once what to do (and glow the belt pouch for a moment)
let emT=0,emWas=false;function emptyHint(dt){const w=G.weap&&G.weap(),em=!!(w&&kind()&&P.mag<=0&&P.res>0&&P.state==='ready'&&!R);if(em&&!emWas&&G.time-emT>20){emT=G.time;say('Empty: press A to reload, or take a magazine from your belt with your left hand')}emWas=em}
function handsMode(dt){const L=HS.l,Rh=HS.r,anim=G.vrAnimMode();
  // your hands: the left always (unless the game's own arms are playing an animation), the right when it holds nothing
  if(L.mesh)L.mesh.visible=!anim;if(Rh.mesh)Rh.mesh.visible=!anim;if(P.holst&&!P.unarmed)P.holst=false;
  if(P.state!=='reload')autoReq=false;
  // reaching to your belt and taking a magazine (a clip, a cartridge) starts a reload by hand; A does it for you instead
  {const w=G.weap&&G.weap();if(!R&&!L.held&&L.gripE&&L.zone==='belt'&&P.state==='ready'&&w&&kind()&&P.mag<w.mag&&P.res>0&&!G.drill?.on?.())begin(true)}
  if(R){rl(dt);if(R)guideReload();else guideHide()}else if(!(P.state==='cycle'))guideHide();
  emptyHint(dt);
  guided(dt);grenades();dressing(dt);if(!P.ride)strikes(dt);slots();if(!P.ride&&!P.seatV)climbs(dt);solid();
  if(R&&R.stage==='fetch'&&!L.held)mark=null}
function tick(dt){if(!on()||!body()){stowHide();return}hands(dt);physics(dt);
  if(GAME){rate=1;if(drill(dt)){stowHide();for(const h of['l','r'])if(HS[h].mesh)HS[h].mesh.visible=false;return}if(G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy()){guideHide();stowHide();for(const h of['l','r'])if(HS[h].mesh)HS[h].mesh.visible=false;return}handsMode(dt);return}
  if(drill(dt)){rate=1;return}
  const busy=G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy();if(busy){jobs(dt);return}if(lastF)clearJob();rate=1;
  if(!P.alive){if(R)R=null;for(const h of['l','r'])drop(h,true);return}
  if(P.state==='reload'&&kind()){P.state='ready';P.rlp=null;P.st=0;if(!R)begin()}
  rl(dt);cycle();grenades();dressing(dt);strikes(dt);
  if(R&&(R.stage==='fetch')&&!HS.l.held)mark=null;}
G.vrHands={guided:()=>!!GD&&!!GD.card.parent,tick,aimDir,reload:()=>R,cycle:()=>CY,hands:HS,_begin:begin,autoReload:()=>{if(P.state==='cycle')return;autoRel()},climbing:()=>climb};
// the old animations stay for the screen; in VR these come from your hands instead

})();
