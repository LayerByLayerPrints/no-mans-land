/* No Man's Land — player controller, view model, weapon handling */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,{WEAPONS,MELEE,ERAS}=NMLDATA,V3=THREE.Vector3;
const rand=G.rand,clamp=G.clamp,lerp=G.lerp;
const P=G.P={x:0,y:0,z:40,alive:false,eye:1.65,yaw:Math.PI,pitch:0,prone:0};
const keys=G.keys={};G.mouse={l:false,r:false,dx:0,dy:0,pressed:false,released:false};
const ss=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t)};
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);

/* ---------------- springs ---------------- */
function spring(k=170,c=17){return{x:0,v:0,k,c,step(dt,target=0){const a=-this.k*(this.x-target)-this.c*this.v;this.v+=a*dt;this.x+=this.v*dt;return this.x}}}
const S={kz:spring(220,20),kp:spring(150,15),ky:spring(150,15),kr:spring(120,12),sx:spring(80,12),sy:spring(80,12),cam:spring(60,14),camY:spring(60,14)};
let trauma=0;G.shake=a=>{trauma=Math.min(1,trauma+a)};
G.suppress=a=>{P.supp=Math.min(1,(P.supp||0)+a)};

/* ---------------- view model ---------------- */
const vm=new THREE.Group();G.vm=vm;let gun=null,gp={},arms={},weap=null;
// skin, not paint: the skin texture with its fine bumps, a soft sheen, and light that comes through at the edges reddened
// (skin lets light in and scatters it back out warm), so a hand against the sun glows at its rim instead of going grey
const SKC={};function skinM(){const glove=G.war&&G.war.era===6,k=glove?'g':'s';if(SKC[k])return SKC[k];
  if(glove)return SKC[k]=A.mat(0x2a2a26,{r:.62});
  const m=A.mat(0xd09a7c,{r:.55,map:A.tex.skin}).clone();m.onBeforeCompile=sh=>{const C=THREE.ShaderChunk.lights_physical_pars_fragment,a='float dotNL = saturate( dot( geometry.normal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;';
    if(C.indexOf(a)<0)return;sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',C.replace(a,'float nlr=dot( geometry.normal, directLight.direction );float dotNL=saturate(nlr);\n\tvec3 irradiance=dotNL*directLight.color+directLight.color*vec3(.34,.1,.05)*smoothstep(-.45,.35,nlr)*(1.-dotNL);'))};
  m.customProgramCacheKey=()=>'nmlskin';return SKC[k]=m}
function armSeg(r0,r1,m){const g=new THREE.CylinderGeometry(r1,r0,1,16,4,true);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.5,b=1+Math.sin(y*Math.PI)*.12;p.setX(i,p.getX(i)*b);p.setZ(i,p.getZ(i)*b*.92)}g.computeVertexNormals()}g.translate(0,.5,0);const o=new THREE.Mesh(g,m);o.castShadow=false;vm.add(o);return o}
const nailM=()=>A.mat(0xe0b2a0,{r:.32});
function hand(m,cuff,side){const h=new THREE.Group(),sd=side==='l'?-1:1,sp=(r,x,y,z,sx,sy,sz,p=h)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o};
  sp(.05,0,-.055,0,.95,1.1,.48);sp(.03,sd*.02,-.035,.012,1,1,.8);                                   // palm and thenar pad
  const L=[.034,.038,.036,.03];
  for(let i=0;i<4;i++){const fx=sd*(-.033+i*.022);let p=h,y=-.1,z=.004;
    const k=new THREE.Group();k.position.set(fx,y,z);h.add(k);sp(.012,0,0,0,1,1,1,k);(h.userData.kn||(h.userData.kn=[])).push(k);
    let par=k;for(let j=0;j<3;j++){const seg=new THREE.Group();seg.rotation.x=-(j?1.05:.75);par.add(seg);(h.userData.segs||(h.userData.segs=[])).push([seg,j,i]);const len=L[i]*(1-j*.22);
      const r0=(i===3?.0082:.009)-j*.0011,c=new THREE.Mesh(new THREE.CylinderGeometry(r0*.94,r0*1.04,len,10),m);c.position.y=-len/2;c.scale.z=.88;seg.add(c);sp(r0*.94,0,-len,0,1,1,.88,seg);
      if(j===2){const nl=new THREE.Mesh(new THREE.SphereGeometry(r0*.82,10,6),nailM());nl.position.set(0,-len*.62,-r0*.62);nl.scale.set(1,1.25,.32);seg.add(nl)}
      const nx=new THREE.Group();nx.position.y=-len;seg.add(nx);par=nx}}
  const tb=new THREE.Group();tb.position.set(sd*.04,-.03,.022);tb.rotation.set(-.6,0,sd*.75);h.add(tb);h.userData.tb=tb;h.userData.sd=sd;
  for(let j=0;j<2;j++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.0105-j*.001,.0118-j*.001,.035,10),m);c.position.y=-.0175-j*.035;c.scale.z=.9;tb.add(c);sp(.0105-j*.001,0,-.035-j*.035,0,1,1,.9,tb)}
  {const nl=new THREE.Mesh(new THREE.SphereGeometry(.0085,10,6),nailM());nl.position.set(0,-.058,-.0072);nl.scale.set(1,1.2,.32);tb.add(nl)}
  if(cuff){const c=new THREE.Mesh(new THREE.CylinderGeometry(.047,.043,.045,16,1,true),cuff);c.position.y=.022;h.add(c)}
  vm.add(h);h.traverse(o=>{if(o.isMesh)o.castShadow=false});return h}
G.fpHand=(m,cuff,side)=>{const h=hand(m,cuff,side);vm.remove(h);return h};
// the same sleeves, skin and cuffs as your arms in play, for the hands that do everything else (fpanim.js)
G.fpArmKit=()=>{const era=G.war?G.war.era:4,UU=G.uniform&&G.war&&G.uniform(G.war,0),DD=!G.flip&&NMLDATA.dressFor&&G.war&&NMLDATA.dressFor(G.war,G.div),UC=DD&&DD.u!=null?DD.u:UU?UU.u:ERAS[era].uni[0],sl=A.mat(UC,{map:A.tex.fabric,r:.95}),sk=skinM(),cuff=A.mat(era===2?0xe8e4d8:era===0?0xa8803a:UC,{map:A.tex.fabric,r:.9});
  const seg=(a,b,m)=>{const o=armSeg(a,b,m);vm.remove(o);return o};return{sl,sk,cuff,era,seg,hand:(side)=>{const h=hand(sk,era===0?A.mat(0x5a3a22,{r:.7}):cuff,side);vm.remove(h);return h},fore:era===0?sk:sl}};G.fpCurl=(h,c,tg)=>setCurl(h,c,tg);G.fpSkin=()=>skinM();
function buildArms(){for(const k in arms){const a=arms[k];[a.u,a.f,a.h].forEach(o=>vm.remove(o))}
  const era=G.war.era,UU=G.uniform&&G.uniform(G.war,0),DD=!G.flip&&NMLDATA.dressFor&&NMLDATA.dressFor(G.war,G.div),UC=DD&&DD.u!=null?DD.u:UU?UU.u:ERAS[era].uni[0],sl=A.mat(UC,{map:A.tex.fabric,r:.95}),sk=skinM(),cuff=A.mat(era===2?0xe8e4d8:era===0?0xa8803a:UC,{map:A.tex.fabric,r:.9});
  for(const s of['r','l']){arms[s]={u:armSeg(.062,.054,sl),f:armSeg(.054,.04,era===0?sk:sl),h:hand(sk,era===0?A.mat(0x5a3a22,{r:.7}):cuff,s==='r'?'l':'r'),c:null}}
  arms.r.S=new V3(.3,-.48,.22);arms.l.S=new V3(-.18,-.5,.12)}
const _a=new V3(),_b=new V3(),UP=new V3(0,1,0);
function place(o,a,b){o.position.copy(a);const d=_a.copy(b).sub(a);const L=d.length();o.scale.set(1,L,1);o.quaternion.setFromUnitVectors(UP,d.normalize())}
function solveArm(arm,T,pole,lu=.36,lf=.38){const S0=arm.S,d=_b.copy(T).sub(S0);let L=clamp(d.length(),.05,lu+lf-.001);d.normalize();
  const ca=clamp((lu*lu+L*L-lf*lf)/(2*lu*L),-1,1),sa=Math.sqrt(1-ca*ca),pp=pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
  const E=S0.clone().addScaledVector(d,ca*lu).addScaledVector(pp,sa*lu);place(arm.u,S0,E);const W=E.clone().add(T.clone().sub(E).normalize().multiplyScalar(lf));place(arm.f,E,W);
  arm.h.position.copy(W);const fd=T.clone().sub(E).normalize();
  if(arm.palm){const y=(arm.fingers||fd).clone().negate(),z=arm.palm.clone().addScaledVector(y,-arm.palm.dot(y));if(z.lengthSq()>1e-4){z.normalize();const x=new V3().crossVectors(y,z);arm.h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));return}}
  arm.h.quaternion.setFromUnitVectors(new V3(0,-1,0),fd)}
const FM_TXT={semi:'SEMI',burst:'BURST',auto:'AUTO'};
function fmModes(w){if(!w||!w.auto)return[];if(w.type==='ar'&&G.war&&G.war.era>=6)return['semi','burst','auto'];return w.burst?['semi','burst']:['semi','auto']}
function fmDefault(w){const m=fmModes(w);return m.includes('auto')&&!w.burst?'auto':m.includes('burst')?'burst':m[0]||'semi'}
function fmShow(){const f=document.getElementById('fmode');if(f)f.textContent=!P.slot&&weap&&weap.auto?FM_TXT[P.fm]||'':''}
// the gun you carry, built one way only: the same model is on the rack in camp, in your hands as you take it, and in your view
function makeGun(){let gun,gp;const t=P.slot?MELEE[G.pm()].type:WEAPONS[G.pw()].type;
  const gid=!P.slot&&window.NMLGUNS&&G.war?(G.invGid&&G.invGid()!==undefined?G.invGid():NMLGUNS.playerGun(G.war,t,G.pw())):null;G.pgun=gid;G.pgunName=gid?NMLGUNS.nameOf(gid):null;
  gun=(gid&&A.gunModel(gid,G.pkitFor?G.pkitFor(gid):null))||A.weapon(t,{len:P.slot?MELEE[G.pm()].len:.6});gp=gun.userData.P;
  if(!P.slot&&WEAPONS[G.pw()].fov<30){const bl=A.mat(0x16181b,{m:.7,r:.35}),y=.105,tb=(r0,r1,len,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,len,20,1,true),bl);m.material.side=THREE.DoubleSide;m.rotation.x=Math.PI/2;m.position.set(0,y,z);gun.add(m);return m};
    tb(.017,.017,.2,-.08);tb(.017,.026,.06,-.21);tb(.026,.026,.06,-.27);tb(.021,.017,.04,.04);tb(.021,.021,.03,.075);
    const tur=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.03,10),bl);tur.position.set(0,y+.025,-.08);gun.add(tur);const tw=tur.clone();tw.rotation.z=Math.PI/2;tw.position.set(.025,y,-.08);gun.add(tw);
    for(const z of[-.02,-.15]){A.box(.014,.035,.02,bl,gun,0,y-.03,z)}
    const rm=new THREE.MeshBasicMaterial({color:0x050505});for(const [w,h] of[[.05,.0008],[.0008,.05]]){const c=new THREE.Mesh(new THREE.BoxGeometry(w,h,.0005),rm);c.position.set(0,y,-.24);gun.add(c)}
    const lens=new THREE.Mesh(new THREE.CircleGeometry(.025,20),new THREE.MeshStandardMaterial({color:0x334455,metalness:.9,roughness:.05,transparent:true,opacity:.18}));lens.position.set(0,y,-.299);gun.add(lens);gp.sight=y}
  if(!P.slot&&t==='ar'&&!gp.sight105&&!gp.sl){const bm=A.mat(0x1e2126,{m:.7,r:.35});A.box(.026,.05,.07,bm,gun,0,.118,.035);for(const sd of[-1,1])A.box(.004,.016,.012,bm,gun,sd*.009,.15,.03);const ring=new THREE.Mesh(new THREE.TorusGeometry(.0055,.0018,8,20),bm);ring.position.set(0,.15,.03);gun.add(ring)}
  gp.scoped=!P.slot&&WEAPONS[G.pw()].fov<30;
  if(G.gunDress)G.gunDress(gun);return gun}
G.myGunModel=function(){try{const g=makeGun();g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}catch(e){return null}};
function buildGun(){if(gun)vm.remove(gun);gun=makeGun();gp=gun.userData.P;
  gun.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});vm.add(gun);
  if(gp.mag)gp.magRest=gp.mag.position.clone();if(gp.rod)gp.rodRest=gp.rod.position.clone();if(gp.string)gp.strRest=gp.string.position?gp.string.position.clone():null;if(gp.arrow)gp.arrowRest=gp.arrow.position.clone()}
G.pgunP=()=>gp;G.pw=()=>{if(G.div&&G.div.w)return G.div.w;const NG=window.NMLGUNS,a=NG&&G.war&&G.war.era>=2?NG.armsFor(G.war,0):null,f=a&&a.r?NG.famOf(a.r):null;return f&&WEAPONS[f]?f:ERAS[G.war.era].w};G.pm=()=>(G.div&&G.div.m)||ERAS[G.war.era].m;
G.equip=function(slot){const wasSlot=P.slot;P.slot=slot||0;if(P.slot&&!wasSlot&&G.war&&AU.draw&&MELEE[G.pm()]&&MELEE[G.pm()].type==='sword')AU.draw();if(props.gren){props.gren.parent&&props.gren.parent.remove(props.gren);delete props.gren}weap=WEAPONS[G.pw()];P.melee=MELEE[G.pm()];buildArms();buildGun();if(!P.slot&&window.NMLRL)weap=NMLRL.stats(G.pgun,WEAPONS[G.pw()]);
  if(!fmModes(weap).includes(P.fm)){P.fm=fmDefault(weap);P.semi=P.fm==='semi'}fmShow();if(!vm.parent)G.cam.add(vm)};
G.weap=()=>weap;

/* ---------------- spawn ---------------- */
G.spawnPlayer=function(x,z,yaw){Object.assign(P,{x,z,y:G.H(x,z),vy:0,vx:0,vz:0,yaw,pitch:0,eye:1.65,stance:0,crouch:0,prone:0,hp:100,stam:100,alive:true,moving:false,lean:0,ads:0,slot:0,breath:1,climb:0,held:false,swayX:0,swayY:0,
  ride:null,off:false,state:'ready',st:0,draw:0,hurtT:9,supp:0,gren:G.war.era>=4?2:0,bleed:0,bandT:0,band:G.div&&G.div.id==='med'?8:G.war.era>=4?2:1,mantle:null,bob:0,deadT:0,land:0,lastStep:0,block:0,fired:0,head:0});
  weap=WEAPONS[G.pw()];P.melee=MELEE[G.pm()];G.equip();P.mag=weap.mag;P.res=weap.res;P.burstN=0;P.graceT=G.diff&&G.diff.hard?0:4;trauma=0;for(const k in S){S[k].x=0;S[k].v=0}};

/* ---------------- damage ---------------- */
G.hurtPlayer=function(d,dir,src,kind){if(!P.alive||G.god)return;
  if(P.ride&&P.ride.type==='tank'){if(kind!=='blast')return;d*=.12}
  if(kind==='melee'&&P.block>.5&&dir){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(-(dir.x*fx+dir.z*fz)>.4){d*=.2;AU.clang();G.shake(.15);return}}
  // surviving is easier (except on Realistic): hits hurt less, a few seconds' grace after spawning, and a hit that would
  // kill you from healthy leaves you on your feet with a moment to get to cover instead
  if(!G.diff.hard&&kind!=='drown'&&kind!=='crash'){if((P.graceT||0)>0)return;d*=.6;if(d>=P.hp&&P.hp>30&&d<300){d=P.hp-8;P.graceT=1.2;G.banner&&G.banner('Badly hurt','Get to cover!')}}
  P.hp-=d;P.hurtT=0;AU.hurt();G.shake(Math.min(.6,d/60));G.U.hurt.value=Math.min(1,G.U.hurt.value+d/45);S.camY.v+=(Math.random()-.5)*d*.08;S.cam.v+=d*.05;
  if(dir)G.onHurtDir&&G.onHurtDir(Math.atan2(-dir.x,-dir.z));
  if(P.hp<=0){P.hp=0;P.alive=false;P.deadT=0;G.onPlayerDeath&&G.onPlayerDeath(src,kind)}};

/* ---------------- movement ---------------- */
// walls and buildings stop you; bare ground never does: any hillside or mountain can be climbed, just slowly when it is steep
function tryMove(nx,nz){const fl=G.floorAt(nx,nz,P.y),step=P.y<=P.ground+.02?.5:.95;if(fl>P.y+step){const th=G.H(nx,nz);if(fl-th<.05&&th<P.y+2.5&&!P.swim)return true;return false}return true}
function climbK(dx,dz){const d=Math.hypot(dx,dz);if(d<1e-4)return 1;const ux=dx/d,uz=dz/d,g=(G.H(P.x+ux*.8,P.z+uz*.8)-G.H(P.x,P.z))/.8;P.scramble=g>.85;return g>0?Math.max(.32,1-g*.55):Math.max(.7,1+g*.25)}
function movement(dt){
  const sprintKey=keys.ShiftLeft||keys.ShiftRight;let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0),mz=(keys.KeyS?1:0)-(keys.KeyW?1:0);const VM=G.vrMove;if(VM){mx=VM.x;mz=VM.z}const l=Math.hypot(mx,mz);if(l>1||l&&!VM){mx/=l;mz/=l}
  P.sprint=!P.swim&&sprintKey&&mz<0&&P.stance===0&&P.stam>5&&!((P.legW||0)>.5)&&P.state!=='reload'&&P.ads<.3&&!G.mouse.l;
  if(P.sprint){P.stam=Math.max(0,P.stam-16*(P.loadD||1)*dt);if(P.state==='draw')P.state='ready'}else P.stam=Math.min(100,P.stam+(l?9:15)*dt);
  const tired=P.stam<25?.82+P.stam/25*.18:1,base=P.stance===2?.8:P.stance===1?2.1:P.sprint?6.6*tired:3.9;const sp=(P.swim?(sprintKey?2.6:1.9)/base:1)*base*(1-P.ads*.5)*(P.state==='reload'&&weap.type==='musket'?.5:1)*(mz>0?.82:1)*(P.hp<35?.85:1)*(1-(P.legW||0)*.45)*(P.stun>0?.5:1)*(P.swim?1:(P.loadK||1));
  let inWire=false;for(const w of G.wire)if(P.x>w.x0&&P.x<w.x1&&P.z>w.z0&&P.z<w.z1){inWire=true;break}
  const my=VM?VM.yaw:P.yaw,s=Math.sin(my),c=Math.cos(my);const ck=P.swim?1:climbK(mx*c+mz*s,-mx*s+mz*c);const tx=(mx*c+mz*s)*sp*(inWire?.35:1)*ck,tz=(-mx*s+mz*c)*sp*(inWire?.35:1)*ck;if(P.scramble&&P.sprint)P.stam=Math.max(0,P.stam-10*dt);
  const air=P.y>P.ground+.05,acc=air?1.6:(Math.hypot(tx,tz)<Math.hypot(P.vx,P.vz)?11:P.sprint?5.5:8.5);P.vx+=(tx-P.vx)*Math.min(1,acc*dt);P.vz+=(tz-P.vz)*Math.min(1,acc*dt);
  if(P.mantle){const m=P.mantle;m.t+=dt/.55;const k=ss(0,1,m.t);P.x=lerp(m.x0,m.x1,k);P.z=lerp(m.z0,m.z1,k);P.y=lerp(m.y0,m.y1,Math.min(1,k*1.6));if(m.t>=1){P.mantle=null;P.ground=P.y}P.vx=P.vz=0;P.vy=0;S.kp.v+=dt*3;return}
  const nx=P.x+P.vx*dt,nz=P.z+P.vz*dt;let blocked=false;
  if(tryMove(nx,P.z))P.x=nx;else{blocked=true;P.vx=0}if(tryMove(P.x,nz))P.z=nz;else{blocked=true;P.vz=0}
  G.pushOut(P,.32,P.y);
  // mantle: space against a ledge
  if(keys.Space&&!P.jumpLock&&P.stance===0){const fx=-s,fz=-c;let top=null;for(let d=.45;d<=1.0;d+=.15){const fl=G.floorAt(P.x+fx*d,P.z+fz*d,P.y+1.6);if(fl>P.y+.45&&fl<P.y+1.75){top=[fl,d];break}}
    if(top&&(blocked||P.vx*fx+P.vz*fz<1)){const d=top[1]+.45;P.mantle={t:0,x0:P.x,z0:P.z,y0:P.y,x1:P.x+fx*d,z1:P.z+fz*d,y1:G.floorAt(P.x+fx*d,P.z+fz*d,P.y+1.8)};P.jumpLock=true;AU.step(G.war.t,true);return}}
  // ledge grab: a jump that comes up just short of the far side of a trench pulls you up onto it
  if(P.jumpAir&&P.vy<2&&P.stance===0){const hs=Math.hypot(P.vx,P.vz);if(hs>1.2){const ux=P.vx/hs,uz=P.vz/hs,below=G.floorAt(P.x,P.z,P.y+.3);
    for(let d=.3;d<=.9;d+=.15){const fl=G.floorAt(P.x+ux*d,P.z+uz*d,P.y+1.9);if(fl>P.y-.35&&fl<P.y+1.6&&fl>below+.7){const x1=P.x+ux*(d+.35),z1=P.z+uz*(d+.35);P.mantle={t:0,x0:P.x,z0:P.z,y0:P.y,x1,z1,y1:G.floorAt(x1,z1,fl+.6)};P.jumpAir=false;AU.step(G.war.t,true);return}}}}
  P.ground=G.floorAt(P.x,P.z,P.y+.3);
  // deep water: you swim, floating with your head above the surface
  {const L=G.L&&G.L(),wd=L&&(L.sea||L.inland)&&!G.carrier?G.SEA-P.ground:0,was=P.swim;P.wade=wd>.15?Math.min(1,wd/1.3):0;P.swim=wd>1.3;if(P.swim){P.ground=G.SEA-1.32;if(P.stance)P.stance=0;if(!was){AU.splash&&AU.splash(P.x,G.SEA,P.z,1);P.vy*=.2}}else if(was)AU.splash&&AU.splash(P.x,G.SEA,P.z,.5)}
  P.vy-=15*dt;P.y+=P.vy*dt;
  if(P.y<=P.ground){if(P.vy<-6){P.land=Math.min(1,-P.vy/12);AU.step(G.war.t,true)}P.y=P.ground;P.vy=0;P.jumpAir=false;if(keys.Space&&!P.jumpLock&&P.stance===0&&P.stam>8&&!P.swim){const run=Math.hypot(P.vx,P.vz);P.vy=run>5?5.3:4.9;if(run>1.5){const k=Math.min(1.25,(run+1.2)/run);P.vx*=k;P.vz*=k}P.jumpLock=true;P.jumpAir=true;P.stam-=8}}
  if(!keys.Space)P.jumpLock=false;
  const spd=Math.hypot(P.vx,P.vz);P.moving=spd>.5;
  if(!air&&spd>.5){P.bob+=dt*spd*(P.sprint?1.55:1.9);const st=Math.floor(P.bob/Math.PI);if(st!==P.lastStep){P.lastStep=st;if(P.wade&&AU.splash)AU.splash(P.x,G.SEA,P.z,P.swim?.7:.25+P.wade*.3);else AU.step(G.war.t,P.sprint)}}
  const target=P.stance===2?.42:P.stance===1?1.08:1.66;P.eye+=(target-P.eye)*Math.min(1,dt*(P.stance===2?3:9));P.prone=lerp(P.prone,P.stance===2?1:0,Math.min(1,dt*3));
  P.lean=lerp(P.lean,P.stance===2?0:(keys.KeyE?1:0)-(keys.KeyQ?1:0),Math.min(1,dt*8));
}

/* ---------------- weapon state machine ---------------- */
let swingHit=false,throwDone=false,swapTo=0,boltShot=false;
function fire(){const w=weap;
  if(P.mag<=0){if(P.res>0)startReload();else AU.mech('click');return}
  if(G.misfire&&G.misfire(w))return;
  P.mag--;P.fired=G.time;G.stats.shots++;
  if(P.mag===0&&gp.clip&&(G.pgun==='garand'||G.pgun==='carcano'||G.pgun==='hanyang')){const up=G.pgun==='garand';setTimeout(()=>{AU.mech(up?'ping':'out');if(gp.mag){dropProp(gp.mag);const d=drops[drops.length-1];if(d)d.v.set(up?.35:.05,up?1.7:-.6,up?.25:0)}},60)}
  const o=G.cam.getWorldPosition(new V3()),dir=new V3(0,0,-1).applyQuaternion(G.cam.getWorldQuaternion(new THREE.Quaternion()));
  const hs=Math.hypot(P.vx,P.vz),spr=w.spread*(1-P.ads*.8)*(G.vrSpread||1)*(1+Math.min(2.2,hs/3.2*1.3))*(P.y>P.ground+.1?3.5:1)*(P.stance===2?.5:P.stance===1?.75:1)*(1+(P.supp||0)*.8)*(w.type==='bow'?(1.6-P.draw*.6):1)*(gp.kit?(P.ads>.5?gp.kit.spr:Math.sqrt(gp.kit.spr))*(gp.kit.bip&&P.stance===2?.6:1):1);
  dir.x+=(Math.random()-.5)*2*spr;dir.y+=(Math.random()-.5)*2*spr;dir.z+=(Math.random()-.5)*2*spr;dir.normalize();
  const mz=gp.muzzle.getWorldPosition(new V3());
  if(w.type==='bow'||w.type==='xbow'){const sp=w.proj*(w.type==='bow'?(.45+.55*P.draw):1);G.fireBullet({x:o.x+dir.x*.4,y:o.y+dir.y*.4-.03,z:o.z+dir.z*.4,dx:dir.x,dy:dir.y,dz:dir.z,speed:sp,team:0,dmg:w.dmg*(w.type==='bow'?.4+.6*P.draw:1),owner:G.PT,kind:'arrow'});AU.twang();if(gp.arrow)gp.arrow.visible=false;S.kz.v+=1.5;S.kp.v+=1}
  else{G.fireBullet({x:o.x,y:o.y-.02,z:o.z,dx:dir.x,dy:dir.y,dz:dir.z,speed:{musket:400,breech:420,bolt:760,semi:820,ar:900}[w.type]||800,team:0,dmg:w.dmg,owner:G.PT,kind:w.type,tracer:w.type==='ar'&&P.mag%4===0});
    const KT=gp.kit||{};if(KT.sup){AU.gun(w.type,0,0,0,true,1);G.smoke&&G.smoke(mz.x,mz.y,mz.z,{s:.03,s1:.15,life:.5,a:.12,c:.85,vy:.2})}else{G.muzzle(mz,dir,w.type,w.type==='musket');AU.gun(w.type,0,0,0,true);G.flashLight(mz.x,mz.y,mz.z,w.type==='musket'?14:7,.06)}
    const k=(w.kick||1)*(KT.kick||1)*(KT.bip&&P.stance===2?.6:1);{const st=P.stance===2?.45:P.stance===1?.75:1,ad=1-P.ads*.25,cl=(w.type==='ar'?.0042:w.type==='semi'?.006:w.type==='bolt'?.011:w.type==='musket'?.014:.009)*k*st*ad;P.pitch=Math.min(1.5,P.pitch+cl);P.climb=(P.climb||0)+cl;P.yaw+=(Math.random()-.42)*cl*.55;P.lastShot=G.time}S.kz.v+=6*k;S.kp.v+=9*k*(1-P.ads*.5);S.ky.v+=(Math.random()-.5)*6*k;S.kr.v+=(Math.random()-.5)*5*k;S.cam.v+=(2.2+Math.random())*k*(P.stance===2?.5:1);S.camY.v+=(Math.random()-.5)*1.6*k;G.shake(.04*k);
    if(gp.eject&&w.type!=='bolt'){const e=gp.eject.getWorldPosition(new V3()),r=new V3(1,.5,.2).applyQuaternion(G.cam.quaternion);G.casings.push({x:e.x,y:e.y,z:e.z,vx:r.x*rand(1.5,2.5)+P.vx,vy:rand(1.5,2.5),vz:r.z*rand(1.5,2.5)+P.vz,rx:0,ry:rand(0,6),wr:rand(15,25),t:0})}}
  if(w.type==='bolt'&&P.mag>0){P.state='cycle';P.st=0;boltShot=true}
  else if(w.mag===1&&P.res>0&&w.type!=='bow')setTimeout(()=>{if(P.alive&&P.state==='ready'&&P.mag===0)startReload()},350);
  if(w.type==='bow'){P.state='nock';P.st=0;P.draw=0}
}
function startReload(){if(P.slot||P.state!=='ready'||P.mag>=weap.mag||P.res<=0||weap.type==='bow')return;
  const pl=window.NMLRL?NMLRL.plan(G.pgun,weap,P.mag,P.res,gp.scoped):null;if(pl&&pl.refuse){if(!P.refT||G.time-P.refT>3){P.refT=G.time;G.banner&&G.banner('Not yet',pl.refuse)}return}
  P.rlp=pl;P.state='reload';P.st=0;P.ads=Math.min(P.ads,.3);P.rlSnd={};P.rlEv={};P.rlVar=.93+Math.random()*.14;P.rlF=null;
  if(pl&&pl.snd){const ins=pl.snd.find(e=>e[1]==='in'),stress=(P.supp||0)>.35||P.hp<45||(P.stun||0)>0||(P.cold||0)>.5;if(ins&&Math.random()<(stress?.3:.04))P.rlF={at:Math.max(0,ins[0]-.015),t:0,dur:.45+Math.random()*.35}}}
function rlEvent(k,a){const w=weap;
  if(k==='add'){const n=Math.min(a,w.mag-P.mag,P.res);P.mag+=n;P.res-=n}
  else if(k==='dropMag'&&gp.mag){dropProp(gp.mag)}
  else if(k==='keepMag'){const c=P.mag>0?1:0;P.res+=P.mag-c;P.mag=c}
  else if(k==='clipOut'){P.res+=P.mag;P.mag=0;if(gp.mag){dropProp(gp.mag);const d=drops[drops.length-1];if(d)d.v.set(.35,1.6,.25)}}
  else if((k==='stripOff'||k==='stripDrop')&&props.strip){const pr=props.strip;pr.updateWorldMatrix(true,false);const c=pr.clone();if(c.children[0])c.children[0].visible=false;c.position.copy(toVm2(pr.getWorldPosition(new V3())));c.quaternion.copy(gun.quaternion);dropProp(c,true);const d=drops[drops.length-1];if(d&&k==='stripOff')d.v.set(.4,.9,.2)}
  else if(k==='case'){const e=(gp.eject||gp.grip).getWorldPosition(new V3()),r=new V3(.8,.7,.3).applyQuaternion(G.cam.quaternion);G.casings.push({x:e.x,y:e.y,z:e.z,vx:r.x*1.6+P.vx,vy:1.4,vz:r.z*1.6+P.vz,rx:0,ry:0,wr:14,t:0})}}
function rs(at,k){if(P.st>=at&&!P.rlSnd[at]){P.rlSnd[at]=1;AU.mech(k)}}
function weaponUpdate(dt){
  const w=weap,M=G.mouse;
  if(P.state==='switch'){P.st+=dt/.5;if(P.st>=.5&&P.invTo!=null&&G.invApply){G.invApply();swapTo=P.slot}else if(P.st>=.5&&P.slot!==swapTo){P.slot=swapTo;buildGun()}if(P.st>=1)P.state='ready';return}
  if(P.state==='reload'&&P.rlp){const pl=P.rlp;let pace=(P.rlVar||1)*(P.stam<30?.88:1)*(1-(P.armW||0)*.4)*(P.prone>.5?.86:1)*(1-Math.min(.25,(P.cold||0)*.25));
    if(P.rlF&&P.st>=P.rlF.at&&P.rlF.t<P.rlF.dur){if(!P.rlF.t){AU.mech('click');S.kz.v+=1.2;S.kr.v+=2}P.rlF.t+=dt;if(P.rlF.t>=P.rlF.dur)P.rlF.t=P.rlF.dur+1;pace=0}
    P.st+=dt/pl.rl*pace;const st=P.st;
    // each part that goes home has weight: the gun jolts when a magazine seats, a bolt slams, a clip is stripped
    pl.snd.forEach((e,i)=>{if(st>=e[0]&&!P.rlSnd[i]){P.rlSnd[i]=1;AU.mech(e[1]);const J={in:[2.2,3,1.5],slap:[1.5,4,2],bolt:[3,2,1],latch:[1,1.5,.6],rounds:[.6,1.2,.4],cock:[.8,1,.8],out:[.6,-1.5,.6],ram:[1.5,1,.5],ping:[.5,.5,.3]}[e[1]];if(J){S.kz.v+=J[0];S.kp.v+=J[1];S.kr.v+=(Math.random()-.5)*J[2]*2}}});
    pl.ev.forEach((e,i)=>{if(st>=e[0]&&!P.rlEv[i]){P.rlEv[i]=1;rlEvent(e[1],e[2])}});
    if(st>=1){const n=Math.min(w.mag+(pl.plus1&&P.mag>0?1:0)-P.mag,P.res);if(!pl.ev.some(e=>e[1]==='add')||pl.refill){P.mag+=n;P.res-=n}P.state='ready';P.rlp=null}return}
  if(P.state==='reload'){P.st+=dt/w.rl;
    const t=w.type;if(t==='ar'){rs(.27,'click');rs(.33,'out');rs(.64,'in');rs(.69,'click');rs(.84,'bolt')}else if(t==='semi'){rs(.5,'in');rs(.54,'click');rs(.65,'bolt')}else if(t==='bolt'){rs(.1,'cock');rs(.18,'bolt');rs(.5,'in');rs(.58,'in');rs(.64,'click');rs(.76,'bolt');rs(.84,'cock')}
    else if(t==='breech'){rs(.14,'lever');rs(.2,'out');rs(.55,'in');rs(.74,'lever')}else if(t==='musket'){rs(.12,'out');rs(.45,'ram');rs(.53,'ram');rs(.61,'ram');rs(.9,'cock')}else if(t==='xbow'){rs(.3,'string');rs(.62,'click');rs(.82,'in')}
    if(P.st>=1){const n=Math.min(w.mag-P.mag,P.res);P.mag+=n;P.res-=n;P.state='ready';if(gp.arrow)gp.arrow.visible=true}return}
  if(P.state==='cycle'){P.st+=dt/.72;if(P.st>.35&&boltShot){boltShot=false;AU.mech('bolt');const e=(gp.eject||gp.muzzle).getWorldPosition(new V3()),r=new V3(1,.6,0).applyQuaternion(G.cam.quaternion);G.casings.push({x:e.x,y:e.y,z:e.z,vx:r.x*2+P.vx,vy:2,vz:r.z*2+P.vz,rx:0,ry:0,wr:20,t:0})}if(P.st>=1)P.state='ready';return}
  if(P.state==='nock'){P.st+=dt/.5;if(P.st>.5&&gp.arrow)gp.arrow.visible=P.res>0;if(P.st>=1){P.state='ready';if(P.res>0){P.res--;P.mag=1}}return}
  if(P.state==='swing'){const T=P.melee.type,was=P.st;P.st+=dt/(P.melee.rate*(T==='knife'?1.8:T==='sword'?1.3:1));
    if(T==='knife'){if(was<.76&&P.st>=.76&&AU.flip)AU.flip();if(was<.3&&P.st>=.3){if(P.mAtk)AU.stab&&AU.stab();else AU.slash&&AU.slash()}}
    if(T==='sword'&&was<.36&&P.st>=.36){if(P.mAtk)AU.stab&&AU.stab();else AU.slash&&AU.slash(null,0,0,true)}
    const hitAt=T==='knife'?.42:T==='sword'?.44:.38;if(P.st>hitAt&&!swingHit){swingHit=true;meleeHit()}if(P.st>=1)P.state='ready';return}
  if(P.state==='throw'){P.st+=dt/1.15;if(P.st>.62&&!throwDone){throwDone=true;const o=G.cam.getWorldPosition(new V3()),d=new V3(0,.18,-1).applyQuaternion(G.cam.quaternion).normalize();G.throwGrenade(o.x+d.x*.4,o.y+d.y*.4,o.z+d.z*.4,d.x*15+P.vx,d.y*15+2,d.z*15+P.vz,0,'frag',G.PT)}if(P.st>=1)P.state='ready';return}
  if(P.state==='lock'){P.st+=dt;if(P.st>=w.lock){P.state='ready';fire()}return}
  if(P.unarmed||G.fpHide){P.block=0;return}
  if(P.state!=='ready'&&P.state!=='draw')return;
  P.block=P.slot&&M.r?1:0;
  if(P.slot){if(M.pressed&&!P.sprint&&!P.swim){const T=P.melee.type;P.state='swing';P.st=0;swingHit=false;P.mAtk=(T==='sword'||T==='knife')?(P.mAtk?0:1):0;if(T==='knife')AU.flip&&AU.flip();else if(T!=='sword')AU.swing()}return}
  if(w.type==='bow'){if(M.l&&P.mag>0&&!P.sprint){P.state='draw';const was=P.draw;P.draw=Math.min(1,P.draw+dt/w.draw);if(was===0)AU.mech('string')}
    else if(P.state==='draw'){P.state='ready';if(P.draw>.25)fire();else P.draw=0}
    else P.draw=Math.max(0,P.draw-dt*3);return}
  if(P.sprint||P.swim)return;
  if(G.carrier&&!P.ride){M.pressed=false;return}   // no weapons on the flight deck
  if(M.pressed&&w.auto&&P.fm==='burst'&&!(P.burstN>0))P.burstN=w.burst||3;
  if(M.pressed||(M.l&&w.auto&&P.fm==='auto')||P.burstN>0){if(P.fireT>0)return;if(P.burstN>0){P.burstN--;if(P.mag<=0)P.burstN=0}P.fireT=w.rate;if(w.lock&&P.mag>0){P.state='lock';P.st=0;AU.flintPan();const pan=gp.muzzle.getWorldPosition(new V3());G.smoke(pan.x,pan.y,pan.z,{s:.3,s1:1.5,life:2,a:.4,c:.85});return}fire()}
}
function meleeHit(){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(G.glassRay){const cp=Math.cos(P.pitch);G.glassRay(new THREE.Vector3(P.x,P.y+P.eye,P.z),new THREE.Vector3(fx*cp,Math.sin(P.pitch),fz*cp),2.3,{melee:true})}let best=null,bd=2.6;
  for(const u of G.units)if(u.alive&&u.team===1){const dx=u.x-P.x,dz=u.z-P.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/d>.5){bd=d;best=u}}
  if(best){const dir=new V3(best.x-P.x,0,best.z-P.z).normalize();const r=G.hitUnit(best,P.melee.dmg*(P.melee.type!=='sword'&&gp&&gp.kitSpec&&gp.kitSpec.bay&&gp.kit?gp.kit.melee:1),Math.random()<.2?'head':'torso',dir,G.PT);
    if(r==='block'){AU.clang();G.shake(.2)}else{AU.impact('flesh',best.x,best.y+1.2,best.z);G.impact(new V3(best.x,best.y+1.2,best.z),dir.negate(),'flesh');G.onPlayerHit&&G.onPlayerHit(best,'torso')}}}
G.playerAction=function(a){if(!P.alive)return;if(a==='bandage'){if(!P.ride&&!P.chute&&!P.bandT&&P.state==='ready'){if((P.band||0)<=0){G.banner&&G.banner('No field dressings','Grab an ammunition crate to restock.');return}
    if(!(P.bleed>0)&&P.hp>=100)return;P.bandT=3.4;P.band--;AU.mech&&AU.mech('out')}return}
  if(P.bandT>0)return;if(P.ride&&(P.ride.type!=='horse'||a==='crouch'||a==='prone'))return;
  if(a==='reload')startReload();
  if(a==='fmode'&&weap.auto&&!P.slot){const m=fmModes(weap);P.fm=m[(m.indexOf(P.fm)+1)%m.length]||'semi';P.semi=P.fm==='semi';AU.mech('click');fmShow();G.toast&&G.toast(FM_TXT[P.fm])}
  if((a==='slot0'&&P.slot!==0)||(a==='slot1'&&P.slot!==1)||a==='swap'){if(P.state!=='ready'&&P.state!=='draw')return;swapTo=a==='slot0'?0:a==='slot1'?1:1-P.slot;P.state='switch';P.st=0;P.draw=0;AU.mech('out')}
  if(a==='grenade'&&P.gren>0&&P.state==='ready'&&!P.slot&&!G.carrier){P.gren--;P.state='throw';P.st=0;throwDone=false}
  if(a==='melee'&&P.state==='ready'){if(!P.slot){swapTo=1;P.state='switch';P.st=0}}
  if(a==='crouch')P.stance=P.stance===1?0:1;
  if(a==='prone')P.stance=P.stance===2?0:2;
};

/* ---------------- reload choreography ---------------- */
// gun pose keyframes [t, dx,dy,dz, rx,ry,rz]
const RKF={
  ar:[[0,0,0,0,0,0,0],[.12,-.03,.03,0,.2,.12,.55],[.36,-.03,.01,0,.24,.12,.6],[.6,-.03,.03,0,.22,.12,.56],[.66,-.03,.05,0,.27,.12,.6],[.71,-.03,.03,0,.22,.12,.56],[.8,-.05,.02,0,.12,.25,.15],[.84,-.05,.035,.012,.15,.25,.15],[.95,0,0,0,0,0,0],[1,0,0,0,0,0,0]],
  semi:[[0,0,0,0,0,0,0],[.12,-.02,.04,0,.12,.08,.45],[.46,-.02,.04,0,.12,.08,.45],[.53,-.02,.02,0,.08,.08,.45],[.62,-.02,.04,-.01,.12,.08,.4],[.66,-.02,.045,-.035,.16,.08,.4],[.85,0,0,0,0,0,0],[1,0,0,0,0,0,0]],
  bolt:[[0,0,0,0,0,0,0],[.1,-.02,.03,0,.1,.1,.42],[.44,-.02,.03,0,.1,.1,.42],[.62,-.02,.015,0,.08,.1,.42],[.72,-.02,.03,0,.1,.1,.4],[.82,-.01,.015,0,.05,.05,.2],[.95,0,0,0,0,0,0],[1,0,0,0,0,0,0]],
  breech:[[0,0,0,0,0,0,0],[.12,-.03,0,0,.28,.12,.35],[.56,-.03,-.01,0,.26,.12,.35],[.66,-.03,0,0,.28,.12,.35],[.85,0,0,0,0,0,0],[1,0,0,0,0,0,0]]};
for(const [k,dy,dz] of[['ar',.07,.02],['semi',-.08,-.07],['bolt',-.09,-.08],['breech',-.07,-.06]])for(const f of RKF[k])if(f.slice(1).some(v=>v)){f[2]+=dy;f[3]+=dz;if(k==='ar'){f[1]-=.06;f[4]+=.12}}
function kf(K,t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],k=ss(a[0],b[0],t),o=[];for(let j=1;j<7;j++)o.push(lerp(a[j],b[j],k));return o}
function kvB(){}

/* ---- blades held in the fist ----
   sword: upright in the right fist, edge forward. Attacks alternate: raise it over the shoulder and cut down across, or turn it level and thrust.
   knife: reverse grip, blade down out of the bottom of the fist. To attack it is spun up into a forward grip, stabs or slashes, then flips back. */
const _bx=new V3(),_by=new V3(),_bz=new V3(),_bm=new THREE.Matrix4();
// the hand's frame in the sword's: thumb toward the blade, knuckles along the edge, palm toward the body
const SWQOFF=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0,0,1),new V3(-1,0,0),new V3(0,-1,0)));
function bladeQ(B,E){// blade direction B (model -z) and edge direction E (model +x), in view space
  _bz.copy(B).normalize().negate();_bx.copy(E).addScaledVector(_bz,-E.dot(_bz)).normalize();_by.crossVectors(_bz,_bx);return new THREE.Quaternion().setFromRotationMatrix(_bm.makeBasis(_bx,_by,_bz))}
const BK={// keyframes: [t, hand pos, blade dir, edge dir]
  sIdle:[new V3(.13,-.3,-.54),new V3(-.22,.6,-.77),new V3(-.05,-.8,-.6)],
  sCut:[[0,'sIdle'],[.22,new V3(.25,-.06,-.3),new V3(.1,.72,.68),new V3(-.25,.55,-.8)],[.3,new V3(.24,-.03,-.32),new V3(.06,.86,.5),new V3(-.3,.45,-.84)],
        [.42,new V3(.1,-.12,-.52),new V3(-.55,.3,-.78),new V3(-.5,-.8,.1)],[.52,new V3(-.1,-.22,-.52),new V3(-.86,-.3,-.4),new V3(-.25,-.9,.35)],[.62,new V3(-.12,-.24,-.5),new V3(-.88,-.32,-.36),new V3(-.25,-.9,.35)],[1,'sIdle']],
  sStab:[[0,'sIdle'],[.24,new V3(.22,-.1,-.38),new V3(-.26,-.05,-1),new V3(0,-1,.1)],[.34,new V3(.22,-.09,-.37),new V3(-.26,-.05,-1),new V3(0,-1,.1)],
        [.46,new V3(.11,-.2,-.64),new V3(-.16,.13,-1),new V3(0,-1,.1)],[.6,new V3(.12,-.21,-.6),new V3(-.16,.13,-1),new V3(0,-1,.1)],[1,'sIdle']],
  kIdle:[new V3(.2,-.12,-.42),new V3(-.5,-.72,-.48),new V3(-.4,.4,-1)],
  kFlipIn:[[0,'kIdle'],[.07,new V3(.15,-.14,-.42),new V3(0,-.2,-1),new V3(0,1,-.1)],[.13,new V3(.15,-.12,-.42),new V3(0,.95,-.2),new V3(0,.2,1)],[.2,new V3(.15,-.16,-.44),new V3(-.06,.3,-.95),new V3(-1,0,0)]],
  kStab:[[.2,null],[.3,new V3(.18,-.2,-.34),new V3(-.04,.15,-1),new V3(-1,0,0)],[.46,new V3(.06,-.16,-.72),new V3(-.3,.3,-.9),new V3(-1,0,0)],[.62,new V3(.07,-.17,-.66),new V3(-.3,.3,-.9),new V3(-1,0,0)],[.76,new V3(.15,-.16,-.44),new V3(-.06,.3,-.95),new V3(-1,0,0)]],
  kSlash:[[.2,null],[.3,new V3(.3,-.1,-.42),new V3(.35,.2,-.9),new V3(-1,0,-.2)],[.48,new V3(-.14,-.2,-.5),new V3(-.6,.0,-.8),new V3(-.9,-.1,.4)],[.62,new V3(-.16,-.22,-.48),new V3(-.62,0,-.78),new V3(-.9,-.1,.4)],[.76,new V3(.15,-.16,-.44),new V3(-.06,.3,-.95),new V3(-1,0,0)]],
  kFlipOut:[[.76,null],[.83,new V3(.15,-.12,-.42),new V3(0,.95,-.2),new V3(0,.2,1)],[.9,new V3(.15,-.14,-.42),new V3(0,-.2,-1),new V3(0,1,-.1)],[1,'kIdle']]};
function bkey(k,prev){if(k==null)return prev;return typeof k==='string'?BK[k]:k}
function bladeTrack(K,st,prev){let i=0;while(i<K.length-2&&st>K[i+1][0])i++;const a=K[i],b=K[i+1];const A=a[1]==null?prev:(typeof a[1]==='string'?BK[a[1]]:a.slice(1)),Bk=b[1]==null?prev:(typeof b[1]==='string'?BK[b[1]]:b.slice(1));
  const k=ss(a[0],b[0],st);return[A[0].clone().lerp(Bk[0],k),A[1].clone().lerp(Bk[1],k).normalize(),A[2].clone().lerp(Bk[2],k).normalize()]}
function bladePose(T,st){const swing=P.state==='swing';
  if(T==='sword'){if(!swing)return BK.sIdle;return bladeTrack(P.mAtk?BK.sStab:BK.sCut,st)}
  if(!swing)return BK.kIdle;const fwd=bladeTrack(BK.kFlipIn,Math.min(st,.2));
  if(st<=.2)return fwd;if(st<=.76)return bladeTrack(P.mAtk?BK.kStab:BK.kSlash,st,fwd);return bladeTrack(BK.kFlipOut,st,fwd)}
// reading a reload timeline: bracketing keys and the eased fraction between them
function rlK(K,t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1]||a;return[a,b,b[0]>a[0]?ss(a[0],b[0],clamp(t,a[0],b[0])):1]}
function rlCh(K,t,d){if(!K||!K.length)return d;if(t<=K[0][0])return K[0][1];const[a,b,k]=rlK(K,t);return lerp(a[1],b[1],k)}
function rlIn(I,t){return I.some(r=>t>=r[0]&&t<r[1])}
function rlTgt(g,F,Gp){if(g==='F')return F.clone();if(g==='G')return Gp.clone();const k=g[0];
  if(k==='v')return new V3(g[1],g[2],g[3]);if(k==='g')return toVm2(gun.localToWorld(new V3(g[1],g[2],g[3])));
  if(k==='m'){const m=gp.magRest||new V3();return toVm2(gun.localToWorld(new V3(m.x+g[1],m.y+g[2],m.z+g[3])))}
  if(k==='a'){const o=gp[g[1]];if(!o||!o.isObject3D)return Gp.clone();o.updateWorldMatrix(true,false);return toVm2(o.localToWorld(new V3(g[2],g[3],g[4])))}
  if(k==='rod'){if(!gp.rod)return Gp.clone();gp.rod.updateWorldMatrix(true,false);return toVm2(gp.rod.localToWorld(new V3(0,-.012,gp.rodRest.z+g[1])))}return Gp.clone()}
// smooth paths: a time-aware Hermite spline through the keys (monotone per axis, so nothing overshoots into the gun), so hands
// and the gun flow through each key instead of stopping dead at it; real stops only where a key repeats (a hold)
function herm(K,t,get){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1]||a;if(!(b[0]>a[0])||t<=a[0])return get(i);
  const u0=clamp((t-a[0])/(b[0]-a[0]),0,1),u=lerp(u0,u0*u0*(3-2*u0),.35),d12=b[0]-a[0];
  const p1=get(i),p2=get(i+1),p0=i>0?get(i-1):null,p3=i+2<K.length?get(i+2):null,d01=i>0?a[0]-K[i-1][0]:1,d23=i+2<K.length?K[i+2][0]-b[0]:1;
  const h00=2*u*u*u-3*u*u+1,h10=u*u*u-2*u*u+u,h01=-2*u*u*u+3*u*u,h11=u*u*u-u*u,o=new Array(p1.length);
  for(let j=0;j<p1.length;j++){const s12=(p2[j]-p1[j])/d12,s01=p0&&d01>1e-4?(p1[j]-p0[j])/d01:0,s23=p3&&d23>1e-4?(p3[j]-p2[j])/d23:0;
    const m1=s01*s12<=0?0:d12*Math.min(Math.abs(s01),Math.abs(s12))*Math.sign(s12)*1,m2=s12*s23<=0?0:d12*Math.min(Math.abs(s12),Math.abs(s23))*Math.sign(s12);
    o[j]=h00*p1[j]+h10*m1+h01*p2[j]+h11*m2}return o}
function rlHand(K,t,F,Gp){const c={};const g=i=>c[i]||(c[i]=rlTgt(K[i][1],F,Gp).toArray());return new V3().fromArray(herm(K,t,g))}
function kv(K,t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1];return a[1].clone().lerp(b[1],ss(a[0],b[0],t))}
const toVm2=w=>w.applyMatrix4(new THREE.Matrix4().copy(vm.matrixWorld).invert());
const props={};let drops=[];
function makeProp(k){const g=new THREE.Group(),br=A.mat(0xc8a040,{m:.9,r:.3}),cu=A.mat(0xb87a40,{m:.9,r:.35}),st=A.mat(0x3a3c40,{m:.85,r:.4});
  const rnd=(p,x,y,z,len=.075,r=.0055)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),br);c.position.set(x,y,z);p.add(c);const b=new THREE.Mesh(new THREE.ConeGeometry(r*.95,.022,8),cu);b.position.set(x,y+len/2+.011,z);p.add(b);c.userData.round=b.userData.round=1;return c};
  if(k==='strip'){const r=new THREE.Group();g.add(r);for(let i=0;i<5;i++)rnd(r,0,0,-.026+i*.013);r.rotation.x=0;const sb=new THREE.Mesh(new THREE.BoxGeometry(.016,.006,.07),st);sb.position.y=-.04;g.add(sb);props._rounds=r}
  else if(k==='clip'){for(let i=0;i<4;i++)rnd(g,(i%2?.006:-.006),0,-.024+i*.016);const c=new THREE.Mesh(new THREE.BoxGeometry(.028,.03,.07),br);c.position.y=-.03;g.add(c)}
  else if(k==='round'){rnd(g,0,0,0,.085,.0075);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.0095,.0095,.004,10),br);rim.position.y=-.044;g.add(rim)}
  else if(k==='gren'){const gm=A.grenadeModel(window.NMLGUNS&&G.war?NMLGUNS.grenadeKind(G.war,0):'mk2');gm.rotation.x=-.3;g.add(gm)}
  else if(k==='pin'){const r=new THREE.Mesh(new THREE.TorusGeometry(.012,.0018,6,14),st);g.add(r);const p2=new THREE.Mesh(new THREE.CylinderGeometry(.0012,.0012,.04,4),st);p2.position.y=-.02;g.add(p2)}
  else if(k==='cap'){const c=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.004,.006,8),cu);g.add(c)}
  else if(k==='paper'){const c=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.07,8),A.mat(0xe8e0cc,{map:A.tex.fabric,r:1}));g.add(c);const t=new THREE.Mesh(new THREE.ConeGeometry(.009,.02,8),A.mat(0xe8e0cc,{r:1}));t.position.y=.045;g.add(t)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=false});vm.add(g);return g}
const PROPP={cap:[0,-.095,.03,0,0,0],gren:[0,-.1,.035,0,0,0],pin:[0,-.09,.04,1.2,0,0],strip:[0,-.1,.045,1.5,0,0],clip:[0,-.1,.045,1.5,0,0],round:[0,-.1,.035,1.4,0,.3],paper:[0,-.1,.035,1.4,0,.4]};
function showProp(k,side){const g=props[k]||(props[k]=makeProp(k)),h=arms[side].h;if(g.parent!==h)h.add(g);const q=PROPP[k];g.position.set(q[0],q[1],q[2]);g.rotation.set(q[3],q[4],q[5]);g.visible=true;curl[side]=.55;return g}
const curl={l:1,r:1},fing={l:null,r:null};let trig=-1;
// what the hands do in a reload: each finger and the thumb on their own
const FP={grip:{f:[.92,.9,.88,.85],th:.3},magGrip:{f:[.86,.82,.76,.1],th:.5},hook:{f:[.95,.92,.5,.42],th:.1},pressIdx:{f:[.9,.9,.88,.5],th:.25},
  thumbPress:{f:[.72,.7,.68,.66],th:1},heel:{f:[.3,.26,.24,.22],th:-.25,sp:.5},open:{f:[.06,.05,.04,.04],th:-.35,sp:1},pinch:{f:[.96,.93,.72,.56],th:.85},
  discipline:{f:[.9,.9,.88,.04],th:.35},rake:{f:[.55,.5,.5,.5],th:.2,sp:.3}};
function setCurl(h,c,tg,fp){const S=h.userData.segs;if(!S)return;const sd=h.userData.sd||1;
  for(const [g,j,i] of S){let cc=fp?fp.f[i]*(j===2?1.08:1):c;if(!fp&&tg!=null&&tg>=0&&i===3)cc=tg;g.rotation.x=lerp(g.rotation.x,-(j?1.05:.75)*cc,.35)}
  const kn=h.userData.kn;if(kn)kn.forEach((k,i)=>{k.rotation.z=lerp(k.rotation.z,fp&&fp.sp?(i-1.5)*.11*fp.sp*sd:0,.3)});
  const tb=h.userData.tb;if(tb){const th=fp?fp.th:0;tb.rotation.x=lerp(tb.rotation.x,-.6-.7*th,.35);tb.rotation.z=lerp(tb.rotation.z,sd*(.75-.5*th),.35)}}
function dropProp(src,isClone){const o=isClone?src:src.clone();o.visible=true;if(!isClone){o.position.copy(toVm2(src.getWorldPosition(new V3())));o.quaternion.copy(gun.quaternion)}else o.position.copy(src.position);
  vm.add(o);drops.push({o,v:new V3(rand(-.3,.2),-.4,rand(-.1,.2)),w:new V3(rand(-4,4),rand(-3,3),rand(-6,6)),t:0})}
function updDrops(dt){drops=drops.filter(d=>{d.t+=dt;d.v.y-=6*dt;d.o.position.addScaledVector(d.v,dt);d.o.rotation.x+=d.w.x*dt;d.o.rotation.y+=d.w.y*dt;d.o.rotation.z+=d.w.z*dt;if(d.t>1.4){vm.remove(d.o);return false}return true})}
G.clearVmDrops=()=>{drops.forEach(d=>vm.remove(d.o));drops=[]};

/* ---------------- view model pose ---------------- */
const pose={p:new V3(),r:new THREE.Euler()};
// shoulder points relative to the eyes, in the body's frame (yaw only): the posed first-person spot, and the true shoulder seen when you look down
const SHR=new V3(.3,-.48,.22),SHL=new V3(-.18,-.5,.12),SHRT=new V3(.2,-.26,.17),SHLT=new V3(-.2,-.26,.17);
// sight lines in gun space: [rear y, rear z, front y, front z, eye relief]
const SIGHTS={ar:[.15,.03,.153,-.44,.1],semi:[.064,.17,.083,-.77,.2],bolt:[.078,-.12,.086,-.85,.24],breech:[.075,.01,.079,-.75,.22],musket:[.05,0,.056,-1.08,.3],xbow:[.085,-.12,.08,-.54,.26]};
function vmPose(dt){
  if(G._fz!=null&&P.state===G._fzS)P.st=G._fz;
  // the arms hang from your body's shoulders, not from the camera: looking down, they stay joined to the chest you see
  {const pk=clamp((-P.pitch-.12)/.8,0,1),e=pk*pk*(3-2*pk);G.cam.updateMatrixWorld(true);vm.updateMatrixWorld(true);const cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),eye=G.cam.position;
    for(const[a,c,t]of[[arms.r,SHR,SHRT],[arms.l,SHL,SHLT]]){if(!a)continue;const o=c.clone().lerp(t,e),w=new V3(eye.x+o.x*cy+o.z*sy,eye.y+o.y,eye.z-o.x*sy+o.z*cy);a.S.copy(vm.worldToLocal(w));a.S0=a.S.clone()}}
  const w=weap,t=P.slot?'blade':w.type,ads=P.ads;let px=.155,py=-.2,pz=-.37,rx=.03,ry=-.06,rz=-.13;
  if(w.pistol&&!P.slot){px=.12;py=-.17;pz=-.43;rx=.02;ry=-.03;rz=-.03}   // a pistol is held out at arm's length, in both hands
  if(t==='bow'){px=-.02;py=-.1;pz=-.5;rz=.22}else if(t==='blade'){px=.24;py=-.24;pz=-.36;rx=.35;ry=-.1;rz=-.25}
  if(!P.slot){let ax,ay,az,arx=0;
    if(t==='bow'){ax=-.03;ay=-.03;az=-.46}
    else{// line the rear sight and front sight up on the eye: level the sight line, then put the rear sight at eye relief straight ahead
      const L=gp.scoped?[.105,.09,.105,-.3,.075]:gp.sl||SIGHTS[t]||[.07,0,.07,-.6,.28],th=Math.atan((L[2]-L[0])/(L[3]-L[1])),c=Math.cos(th),s_=Math.sin(th),ry_=L[0]*c-L[1]*s_,rz_=L[0]*s_+L[1]*c;
      ax=0;ay=-ry_;az=-L[4]-rz_;arx=th}
    px=lerp(px,ax,ads);py=lerp(py,ay,ads);pz=lerp(pz,az,ads);rx=lerp(rx,arx,ads);ry=lerp(ry,0,ads);rz=t==='bow'?lerp(rz,.35,ads):lerp(rz,0,ads)}
  // sprint
  const sk=P.sprintB||0;px+=-.06*sk;py+=-.06*sk;rx+=-.35*sk;ry+=.75*sk;rz+=.25*sk;
  // block
  if(P.slot&&P.block){px=.05;py=-.12;rz=-1.2;rx=.2}
  // bob and sway
  const b=P.bob,mv=Math.min(1,Math.hypot(P.vx,P.vz)/4)*(1-ads*.8);px+=Math.sin(b)*.012*mv*(1+sk);py+=-Math.abs(Math.cos(b))*.014*mv*(1+sk*1.5);rz+=Math.sin(b)*.02*mv;
  const br=Math.sin(G.time*1.3)*.003*(1-ads*.7);py+=br;rx+=br*.5;
  px+=S.sx.x;py+=S.sy.x;ry+=S.sx.x*1.5;rx+=-S.sy.x*1.5;
  // land and lean
  py-=P.land*.05;rz+=-P.lean*.15;
  // states
  const st=P.st;
  if(P.state==='switch'){const k=st<.5?ss(0,.5,st):1-ss(.5,1,st),it=P.inv&&P.inv[P.cur],kd=!it?'':it.k==='melee'?'k':it.pistol?'p':'r';
    // the rifle goes up over the right shoulder onto your back, the pistol down into the holster at your hip, the blade up to the
    // strap on your left shoulder; and the next one comes out of its own place the same way
    if(kd==='r'){px+=.16*k;py+=.2*k;pz+=.3*k;rx+=1.05*k;ry-=.35*k;rz-=.55*k}
    else if(kd==='p'){px+=.08*k;py-=.42*k;pz+=.16*k;rx-=1.15*k;rz-=.2*k}
    else if(kd==='k'){px-=.36*k;py+=.1*k;pz+=.14*k;rx+=.75*k;rz+=.8*k}
    else{py-=.35*k;rx-=.6*k}}
  if(P.state==='throw'){const k=st<.3?ss(0,.3,st):st>.75?1-ss(.75,1,st):1;py-=.4*k;rx-=.5*k}
  if(P.state==='reload'&&P.rlp){const K=P.rlp.gun,v=herm(K,st,i=>K[i].slice(1));px+=v[0];py+=v[1];pz+=v[2];rx+=v[3];ry+=v[4];rz+=v[5];
    // the head follows the hands: eyes down to the magazine well or the action as the gun is turned to the work
    P.rlLP=-(v[3]*.16+Math.max(0,-v[1])*.25);P.rlLR=v[5]*.035}
  else if(P.state==='reload'){const k=Math.min(ss(0,.12,st),1-ss(.88,1,st));
    if(t==='musket'){const v=Math.min(ss(0,.1,st),1-ss(.82,.95,st));rx+=1.25*v;px+=-.1*v;py+=-.25*v;pz+=-.12*v;ry+=-.2*v}
    else if(t==='xbow'){rx+=-.7*k;py+=-.12*k}
    else{const K=RKF[t];if(K){const v=kf(K,st);px+=v[0];py+=v[1];pz+=v[2];rx+=v[3];ry+=v[4];rz+=v[5]}}}
  if(P.state==='cycle'){const k=Math.sin(Math.min(1,st)*Math.PI);rz+=.3*k;py+=.02*k;rx+=.1*k}
  if(P.state==='swing'){const T=P.melee.type;if(T==='sword'){const w1=ss(0,.25,st),s1=ss(.25,.5,st),r1=ss(.55,1,st);rz+=-.6*w1+1.6*s1-1*r1;ry+=-.4*w1+1.4*s1-1*r1;rx+=-.5*w1+.6*s1-.1*r1;px+=-.1*s1}
    else{const th=Math.sin(seg(st,.1,.6)*Math.PI);pz+=-.32*th;py+=.05*th;rx+=-.2*th}}
  // recoil springs
  pz+=S.kz.x*.02;rx+=S.kp.x*.02;ry+=S.ky.x*.01;rz+=S.kr.x*.01;
  if(G.vmPose){try{const o=G.vmPose(dt);if(o){px+=o[0];py+=o[1];pz+=o[2];rx+=o[3];ry+=o[4];rz+=o[5]}}catch(e){}}
  {const mag=!gp.scoped&&gp.kit&&gp.kit.fov,sc=document.getElementById('scope'),on=(gp.scoped||mag)&&ads>.88&&P.state!=='reload';if(sc){const rt=mag?gp.kit.ret||'cross':'';if(sc.dataset.r!==rt)sc.dataset.r=rt;sc.style.display=on?'block':'none';if(on){sc.style.transform=`translate(${(S.sx.x*900).toFixed(1)}px,${(S.sy.x*-900).toFixed(1)}px)`}}if(on){vm.visible=false;P._scH=true}else if(P._scH){vm.visible=true;P._scH=false}}
  pose.p.set(px,py,pz);pose.r.set(rx,ry,rz);
  gun.position.lerp(pose.p,Math.min(1,dt*20));gun.rotation.x=lerp(gun.rotation.x,rx,Math.min(1,dt*20));gun.rotation.y=lerp(gun.rotation.y,ry,Math.min(1,dt*20));gun.rotation.z=lerp(gun.rotation.z,rz,Math.min(1,dt*20));
  const BT=P.slot&&P.melee&&(P.melee.type==='sword'||P.melee.type==='knife'||P.melee.type==='bayonet')?(P.melee.type==='sword'?'sword':'knife'):null;   // a bayonet off the rifle is held like a knife
  if(BT){let[H,Bd,Ed]=bladePose(BT,st);H=H.clone();
    if(P.block&&P.state!=='swing'){if(BT==='sword'){H.set(.04,-.16,-.44);Bd=new V3(-1,.18,-.12);Ed=new V3(0,1,.1)}else{H.set(.1,-.2,-.34);Bd=new V3(-.4,-.9,-.1);Ed=new V3(0,.2,-1)}}
    {const S0=arms.r.S0||(arms.r.S0=arms.r.S.clone()),lg=clamp((-H.z-.44)/.34,0,1);arms.r.S.copy(S0).add(new V3(-.14*lg,.08*lg,-.34*lg));const d=H.clone().sub(arms.r.S);if(d.length()>.7)H.copy(arms.r.S).addScaledVector(d.normalize(),.7)}
    H.x+=Math.sin(b)*.012*mv*(1+sk)+S.sx.x;H.y+=-Math.abs(Math.cos(b))*.014*mv*(1+sk*1.5)+br+S.sy.x-.08*sk-P.land*.05;
    const q=bladeQ(Bd,Ed);if(sk>.01)q.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5*sk,.3*sk,0)));
    const sw=P.state==='swing'?1:Math.min(1,dt*18);if(!P.bladeQ)P.bladeQ=q.clone();P.bladeQ.slerp(q,sw);if(!P.bladeH)P.bladeH=H.clone();P.bladeH.lerp(H,sw);
    gun.quaternion.copy(P.bladeQ);gun.position.copy(P.bladeH).sub(new V3(0,0,.07).applyQuaternion(P.bladeQ))}else{P.bladeQ=null;P.bladeH=null;if(arms.r.S0)arms.r.S.copy(arms.r.S0)}
  // parts
  if(gp.bolt){let br=0,bz=0;const s2=P.state==='cycle'?st:0;
    if(P.state==='reload'&&P.rlp){const c=P.rlp.ch;br=rlCh(c.boltR,st,0);bz=rlCh(c.boltZ,st,0)}
    else if(P.state==='reload'&&t==='bolt'){br=Math.min(ss(.06,.12,st),1-ss(.8,.86,st));bz=Math.min(ss(.12,.2,st),1-ss(.72,.8,st))}
    else if(s2>0){br=s2<.2?s2/.2:s2>.8?1-(s2-.8)/.2:1;bz=s2<.2?0:s2<.45?(s2-.2)/.25:s2<.6?1:s2<.8?1-(s2-.6)/.2:0;br=clamp(br,0,1)}gp.bolt.rotation.z=br*1.3;gp.bolt.position.z=(gp.boltZ!=null?gp.boltZ:.12)+bz*.09}
  if(gp.mag&&gp.magRest){gp.mag.position.copy(gp.magRest);if(!gp.magRot0)gp.magRot0=gp.mag.rotation.clone();gp.mag.rotation.copy(gp.magRot0);
    if(P.rlp&&P.state==='reload'){gp.mag.visible=gp.clip?P.mag>0:!rlIn(P.rlp.magHide,st);gp.mag.rotation.x+=rlCh(P.rlp.ch.magRX,st,0)}
    else gp.mag.visible=gp.clip?(P.mag>0||(P.state==='reload'&&st>.53)):true}
  if(gp.rod&&P.rlp&&P.state==='reload'){gp.rod.position.z=gp.rodRest.z-rlCh(P.rlp.ch.rod,st,0)}
  else if(gp.rod){let o=0;if(P.state==='reload'&&t==='musket'){if(st>.3&&st<.4)o=(st-.3)/.1*1.05;else if(st>=.4&&st<.65)o=.45+Math.abs(Math.sin((st-.4)/.25*Math.PI*3))*.3;else if(st>=.65&&st<.75)o=.75-(st-.65)/.1*.75}gp.rod.position.z=gp.rodRest.z-o;gp.rod.visible=!(P.state==='reload'&&st>.32&&st<.68&&false)}
  if(gp.lever){const lk=P.state==='reload'&&P.rlp?rlCh(P.rlp.ch.lever,st,0):P.state==='reload'&&t==='breech'?Math.min(ss(.06,.16,st),1-ss(.64,.76,st)):0;if(gp.leverBolt){if(!gp.leverRest)gp.leverRest=gp.lever.position.clone();gp.lever.rotation.z=lk*1.2;gp.lever.position.z=gp.leverRest.z+lk*.08}else gp.lever.rotation.x=lk*.95}
  if(gp.cock){gp.cock.rotation.x=P.state==='lock'?-.7:P.state==='reload'&&P.rlp&&P.rlp.ch.cock?-.7*(1-rlCh(P.rlp.ch.cock,st,0)):P.mag>0||P.state==='reload'&&st>.9?0:-.7}
  if(t==='xbow'&&gp.string){const drawn=P.mag>0?1:P.state==='reload'?ss(.2,.6,st):0;gp.string.position.z=lerp(-.36,-.2,drawn);if(gp.arrow)gp.arrow.visible=P.mag>0||(P.state==='reload'&&st>.75)}
  if(t==='bow'&&gp.string){const z=P.draw*.38+(P.state==='nock'?0:0);const a=gp.string.geometry.attributes.position;a.setZ(1,z);a.needsUpdate=true;if(gp.arrow){gp.arrow.position.z=z;gp.arrow.visible=P.mag>0}}
  // hands
  for(const k in props)props[k].visible=false;curl.l=curl.r=1;fing.l=fing.r=null;updDrops(dt);
  gun.updateMatrix();const toVm=o=>o.getWorldPosition(new V3()).applyMatrix4(new THREE.Matrix4().copy(vm.matrixWorld).invert());
  vm.updateMatrixWorld(true);
  let R=toVm(gp.grip),Lh=toVm(gp.fore);const cradle=!P.slot&&t!=='bow'&&P.state!=='throw'&&!w.pistol;if(cradle){gun.updateMatrixWorld(true);Lh=toVm2(gun.localToWorld(gp.fore.position.clone().add(new V3(-.062,-.022,.035))))}
  if(t==='bow'){Lh=toVm(gp.grip);R=gp.string?new V3(0,0,gp.arrow?gp.arrow.position.z:0).applyMatrix4(gun.matrix):R;if(P.state==='nock'){const k=Math.sin(seg(st,0,1)*Math.PI);R.add(new V3(.12*k,-.25*k,.15*k))}}
  if(P.state==='reload'&&P.rlp){const pl=P.rlp;gun.updateMatrixWorld(true);const F=Lh.clone(),Gp=R.clone();Lh=rlHand(pl.L,st,F,Gp);R=rlHand(pl.R,st,F,Gp);if(P.rlF&&P.rlF.t>0&&P.rlF.t<=P.rlF.dur){const j=P.rlF.t*40;Lh.add(new V3(Math.sin(j)*.012,-.02+Math.abs(Math.sin(j*.7))*.015,Math.cos(j*1.3)*.008))}
    if(gp.mag&&rlIn(pl.magHand,st)){gp.mag.visible=true;gp.mag.position.copy(gun.worldToLocal(vm.localToWorld(Lh.clone()))).add(new V3(-.035,.07,0))}
    for(const[a,b,k,sd]of pl.props)if(st>=a&&st<b){showProp(k,sd);if(k==='strip'&&props._rounds)props._rounds.visible=!pl.ev.some(e=>e[1]==='add'&&e[0]<=st&&e[0]>a)}
    for(const[a,b,sd,v]of pl.curl)if(st>=a&&st<b)curl[sd]=v;
    // the trigger finger lies straight along the frame through a reload; the rest from the plan
    fing.r=FP.discipline;if(pl.fing)for(const[a,b,sd,k]of pl.fing)if(st>=a&&st<b&&FP[k])fing[sd]=FP[k];
    if(rlIn(pl.magHand,st))curl.l=.55}
  else if(P.state==='reload'){
    const g2v=(x,y,z)=>toVm2(gun.localToWorld(new V3(x,y,z))),F=Lh.clone(),Gp=R.clone(),PO=new V3(-.16,-.66,-.08);
    if(t==='ar'&&gp.mag){const MG=g2v(gp.magRest.x+.035,gp.magRest.y-.07,gp.magRest.z),MD=g2v(gp.magRest.x+.035,gp.magRest.y-.23,gp.magRest.z+.02),MB=g2v(gp.magRest.x+.035,gp.magRest.y-.1,gp.magRest.z),BC=g2v(-.045,.0,.08);
      Lh=kv([[0,F],[.12,F],[.24,MG],[.36,MD],[.48,PO],[.6,MD],[.66,MG],[.69,MB],[.73,MG],[.8,BC],[.86,BC],[.95,F],[1,F]],st);
      const inHand=(st>=.24&&st<.36)||(st>=.48&&st<.66);if(inHand){gp.mag.position.copy(gun.worldToLocal(vm.localToWorld(Lh.clone()))).add(new V3(-.035,.07,0))}
      gp.mag.visible=!(st>=.36&&st<.48);if(st>=.66&&st<.74)curl.l=.25;if(st>=.76&&st<.88)curl.l=.4;if(st>=.36&&!P.rlSnd.drop){P.rlSnd.drop=1;dropProp(gp.mag)}}
    else if(t==='semi'){const TA=g2v(0,.17,.06),TP=g2v(0,.12,.06),TD=g2v(0,.085,.06),OP=g2v(.05,.04,.0),OB=g2v(.05,.04,.08);
      Lh=kv([[0,F],[.1,F],[.25,PO],[.4,TA],[.46,TP],[.53,TD],[.58,TA],[.63,OB],[.66,OP],[.85,F],[1,F]],st);
      if(st>=.25&&st<.53)showProp('clip','l');if(st>=.53&&st<.6)curl.l=.15}
    else if(t==='bolt'){const KN=gp.bolt?toVm2(gp.bolt.localToWorld(new V3(.065,0,0))).add(new V3(.0,-.03,.02)):Gp,SA=g2v(0,.17,.08),ST=g2v(0,.13,.08),SD=g2v(0,.09,.08);
      R=kv([[0,Gp],[.06,KN],[.86,KN],[.95,Gp],[1,Gp]],st);if(st>.06&&st<.86)R=KN;
      Lh=kv([[0,F],[.14,F],[.27,PO],[.38,SA],[.44,ST],[.62,SD],[.66,SA],[.78,F],[1,F]],st);
      if(st>=.44&&st<.64)curl.l=.2;if(st>=.27&&st<.65){showProp('strip','l');if(props._rounds)props._rounds.visible=st<.6}
      if(st>=.65&&!P.rlSnd.strip){P.rlSnd.strip=1;const pr=props.strip;if(pr){pr.updateWorldMatrix(true,false);const c=pr.clone();c.children[0].visible=false;c.position.copy(toVm2(pr.getWorldPosition(new V3())));c.quaternion.copy(gun.quaternion);dropProp(c,true)}}}
    else if(t==='breech'){const LV=gp.lever?toVm2(gp.lever.localToWorld(new V3(0,-.02,0))).add(new V3(0,-.05,.03)):Gp,BA=g2v(0,.16,.13),BR=g2v(0,.1,.13),BI=g2v(0,.07,.07);
      R=kv([[0,Gp],[.06,LV],[.7,LV],[.82,Gp],[1,Gp]],st);if(st>.06&&st<.7)R=LV;
      Lh=kv([[0,F],[.14,F],[.28,PO],[.42,BA],[.48,BR],[.56,BI],[.62,BA],[.76,F],[1,F]],st);
      if(st>=.28&&st<.56)showProp('round','l');if(st>=.5&&st<.6)curl.l=.3}
    else if(t==='musket'){const mz=toVm(gp.muzzle);let tg=R;if(st>.1&&st<.2)tg=new V3(.04,-.1,-.18);else if(st>=.2&&st<.3)tg=mz.clone().add(new V3(0,.06,0));else if(st>=.3&&st<.75&&gp.rod){const rp=new V3(0,-.012,gp.rodRest.z-.5+0).applyMatrix4(gp.rod.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(vm.matrixWorld).invert());tg=rp}
      else if(st>=.85)tg=toVm(gp.cock||gp.grip);R=R.clone().lerp(tg,Math.min(ss(.08,.14,st),1-ss(.9,1,st)));if(st>.1&&st<.29)showProp('paper','r')}
    else if(t==='xbow'){const sp=toVm(gp.string);R.lerp(sp,Math.min(ss(.15,.25,st),1-ss(.6,.7,st)))}}
  if(P.state==='cycle'&&gp.bolt){const bk=toVm(gp.bolt).add(new V3(.07,0,0));R.lerp(bk,Math.sin(Math.min(1,st)*Math.PI)*1.4>1?1:Math.sin(Math.min(1,st)*Math.PI)*1.4)}
  if(P.state==='throw'){// reach for the grenade, pull the pin against the other hand, wind up, throw, follow through
    const H0=new V3(.25,-.35,-.3),L0=new V3(-.15,-.45,-.2);
    R=kv([[0,H0],[.12,new V3(.22,-.58,-.12)],[.2,new V3(.2,-.5,-.18)],[.28,new V3(.04,-.22,-.34)],[.34,new V3(.02,-.2,-.34)],[.46,new V3(.34,.08,.06)],[.56,new V3(.34,.08,.06)],[.63,new V3(.1,.08,-.62)],[.76,new V3(.02,-.42,-.45)],[1,H0]],st);
    Lh=kv([[0,L0],[.22,L0],[.3,new V3(-.03,-.22,-.33)],[.36,new V3(-.22,-.15,-.3)],[.46,new V3(-.22,-.04,-.56)],[.6,new V3(-.22,-.04,-.56)],[.72,new V3(-.26,-.4,-.25)],[1,L0]],st);
    if(st>.12&&st<.62)showProp('gren','r');if(st>.31&&st<.42)showProp('pin','l')}
  if(P.slot){Lh=BT?new V3(-.2,-.62,-.1):new V3(-.12,-.5,-.15)}
  {const gq=gun.quaternion,rel=P.state==='reload'||P.state==='throw'||P.slot||t==='bow';
    arms.r.palm=rel?null:new V3(-1,.15,0).applyQuaternion(gq);arms.l.palm=rel?null:new V3(.1,1,0).applyQuaternion(gq);arms.l.fingers=rel?null:new V3(.85,.12,-.5).normalize().applyQuaternion(gq);
    trig=(!rel&&t!=='bow')?(G.mouse.l&&P.state==='ready'?.85:.32):-1;arms.r.fingers=null;
    // a pistol in two hands: the right fist high on the grip, its fingers round the front, the trigger finger along the frame;
    // the left hand wrapped over the right fingers, its heel against the grip (for revolvers and automatics alike)
    if(!rel&&weap.pistol&&P.state!=='cycle'){const G0=toVm(gp.grip).add(new V3(0,.018,.004).applyQuaternion(gq)),gv=(x,y,z)=>new V3(x,y,z).normalize().applyQuaternion(gq);
      const fR=gv(-.1,.42,-1),pR=gv(-1,.05,.1);R=G0.clone().addScaledVector(fR,-.068).addScaledVector(pR,-.03);arms.r.fingers=fR;arms.r.palm=pR;
      const fL=gv(.45,-.55,-.75),pL=gv(1,.35,-.1),TL=G0.clone().add(new V3(-.034,-.03,-.012).applyQuaternion(gq));Lh=TL.addScaledVector(fL,-.07).addScaledVector(pL,-.03);arms.l.fingers=fL;arms.l.palm=pL;curl.l=.95;curl.r=1}}
  const SWF=BT==='sword'&&P.bladeQ;let swQ=null;const SWC=new V3(0,-.086,.03),SWG=new V3(0,0,.055);
  if(SWF){swQ=P.bladeQ.clone().multiply(SWQOFF);const g0=gun.position.clone().add(SWG.clone().applyQuaternion(gun.quaternion));R=g0.sub(SWC.clone().applyQuaternion(swQ));arms.r.fingers=new V3(0,-1,0).applyQuaternion(swQ);arms.r.palm=new V3(0,0,1).applyQuaternion(swQ);trig=-1}
  else if(BT){const ga=new V3(0,0,1).applyQuaternion(gun.quaternion),fd=R.clone().sub(arms.r.S).normalize(),f=fd.addScaledVector(ga,-fd.dot(ga)).normalize();arms.r.fingers=f;arms.r.palm=new V3().crossVectors(ga.clone().multiplyScalar(G._fistS||1),f.clone().negate()).normalize();
    const hy=f.clone().negate(),hz=arms.r.palm,hx=new V3().crossVectors(hy,hz),hq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(hx,hy,hz));R=R.clone().sub(new V3(0,-.078,.03).applyQuaternion(hq))}
  solveArm(arms.r,R,new V3(.8,-1,.3));if(SWF){arms.r.h.quaternion.copy(swQ);gun.position.copy(arms.r.h.position).add(SWC.clone().applyQuaternion(swQ)).sub(SWG.clone().applyQuaternion(gun.quaternion));curl.r=1}solveArm(arms.l,Lh,new V3(-.8,-1,.2));if(P.slot){curl.l=.35}setCurl(arms.l.h,curl.l,null,fing.l);setCurl(arms.r.h,curl.r,trig,fing.r);
  // pistol thumbs lie forward along the frame, one over the other, instead of standing up
  if(weap.pistol&&!P.slot&&P.state!=='reload'&&P.state!=='throw'&&P.state!=='cycle'){const TB=G._tbP||[[0,0,-.6],[-1.5,.5,.2]];[arms.r.h,arms.l.h].forEach((h,i)=>{const tb=h.userData.tb,sd=h.userData.sd||1,v=TB[i];if(tb)tb.rotation.set(v[0],v[1]*sd,v[2]*sd)})}
}

/* ---------------- per-frame ---------------- */
G.updatePlayer=function(dt){
  const M=G.mouse;
  if(!P.alive){P.deadT+=dt;const k=Math.min(1,P.deadT/1.2);G.cam.position.set(P.x,P.y+lerp(P.eye,.25,k*k),P.z);G.cam.rotation.set(lerp(P.pitch,.4,k),P.yaw,lerp(0,1.2,k*k));vm.visible=false;return}
  if(P.ride&&G.rideUpdate(dt)){vm.visible=false;P.ads=0;S.cam.x=S.camY.x=0;return}
  vm.visible=!(P.chute&&(P.chute.t<1.9||(P.chute.c&&P.chute.c.st<3)))&&!G.plf&&!(G.shed&&G.shed.t<2.9)&&!P.unarmed&&!G.fpHide;G.vmVis=vm.visible;
  if(!P.ride)movement(dt);weaponUpdate(dt);P.fireT=(P.fireT||0)-dt;
  const wantAds=M.r&&!P.slot&&!P.sprint&&P.state!=='reload'&&P.state!=='switch'&&P.state!=='throw';P.ads=clamp(P.ads+(wantAds?dt*6:-dt*7),0,1);
  P.sprintB=lerp(P.sprintB||0,P.sprint||P.swim?1:0,Math.min(1,dt*8));P.land=Math.max(0,P.land-dt*3);
  // a real wound keeps bleeding until it is dressed; nothing heals while it does
  if(P.bandT>0){P.bandT-=dt;vm.visible=false;P.fireT=Math.max(P.fireT,.2);if(P.bandT<=0){P.bandT=0;P.bleed=0;P.hp=Math.min(100,P.hp+12);G.banner&&G.banner('Wound dressed','The bleeding has stopped.')}}
  if(G.god||P.ride)P.bleed=G.god?0:P.bleed;if(P.bleed>0&&!P.ride){P.hp-=P.bleed*dt*(G.diff.hard?1.4:1);P.hurtT=Math.min(P.hurtT,0);G.U.hurt.value=Math.max(G.U.hurt.value,.18+Math.sin((G.time||0)*5)*.06);
    if(!G.diff.hard&&P.bleed<1.2)P.bleed=Math.max(0,P.bleed-dt*.02);if(P.hp<=0){P.bleed=0;G.hurtPlayer(1,null,null,'bleed')}}
  P.hurtT+=dt;P.graceT=Math.max(0,(P.graceT||0)-dt);if(!(P.bleed>0)&&P.hurtT>(G.diff.hard?9:3)&&P.hp<100)P.hp=Math.min(G.diff.hard?60:100,P.hp+(G.diff.hard?9:18)*dt*(G.diff.regen||1));
  P.supp=Math.max(0,(P.supp||0)-dt*.35);
  for(const k in S)S[k].step(dt);
  S.sx.v+=-M.dx*.0009*(1-P.ads*.7);S.sy.v+=M.dy*.0009*(1-P.ads*.7);
  // camera
  trauma=Math.max(0,trauma-dt*1.2);const tr=trauma*trauma,tt=G.time*28;
  const sh=(o)=>(A.noise2(tt+o,o*3.1)-.5)*2*tr;
  const lean=P.lean*.35,cx=Math.cos(P.yaw),cz=-Math.sin(P.yaw);
  const bobY=(P.moving&&P.y<=P.ground+.02?Math.abs(Math.sin(P.bob))*.03*(P.sprint?1.6:1)*(1-P.ads*.6):0)*G.set.bob;
  // aim sway: breathing and muscle tremor move the sights (and the shot). Steadier crouched, prone or holding breath; worse winded or hurt
  {const wt={musket:1.35,breech:1.1,bolt:1,semi:1.05,ar:.85,bow:1.2,xbow:1.15}[weap.type]||1,stn=P.stance===2?.28:P.stance===1?.6:1,fat=1+(100-P.stam)/100*1.6+(P.hp<40?.6:0)+Math.min(1,Math.hypot(P.vx,P.vz)/3)*.8;
    const hold=(keys.ShiftLeft||keys.ShiftRight)&&P.ads>.6&&!P.slot;if(hold&&P.breath>0){P.breath=Math.max(0,P.breath-dt/5);P.held=true}else{P.held=false;P.breath=Math.min(1,(P.breath??1)+dt/(hold?9:3.5))}
    const out=P.breath<=0&&hold,bk=P.held?.15:out?1.8:1,amp=.0042*wt*stn*fat*bk*(1+(P.armW||0)*1.8+(P.stun>0?P.stun*2.5:0)+(P.cold||0)*.6)*(P.slot?0:1),t=G.time;
    P.swayX=(Math.sin(t*1.05)*.9+Math.sin(t*2.7+1.3)*.25+(A.noise2(t*3.1,7)-.5)*.6)*amp*(.35+P.ads*.65);P.swayY=(Math.sin(t*1.6+.6)*.6+Math.cos(t*.52)*.55+(A.noise2(t*3.4,19)-.5)*.6)*amp*(.35+P.ads*.65);
    if(G.time-(P.lastShot||-9)>.12&&P.climb>0){const back=Math.min(P.climb,P.climb*dt*3.2+dt*.004);P.pitch-=back*.62;P.climb-=back}
    const hb=document.getElementById('breath');if(hb){hb.style.opacity=P.ads>.6&&(P.held||P.breath<1)?1:0;hb.firstChild.style.width=(P.breath*100)+'%'}}
  G.cam.position.set(P.x+cx*lean,P.y+P.eye-bobY-P.land*.12-Math.abs(P.lean)*.06,P.z+cz*lean);
  const fov=72*(G.set.fov/75);const wfov=!P.slot&&gp&&gp.kit&&gp.kit.fov&&!gp.scoped?Math.min(weap.fov,gp.kit.fov):weap.fov;const zoom=P.slot?fov:lerp(fov,wfov*(G.set.fov/75),P.ads)*(weap.type==='bow'?1-P.draw*.06:1);
  G.cam.fov+=(zoom-G.cam.fov)*Math.min(1,dt*14);G.cam.updateProjectionMatrix();
  {const on=P.state==='reload'&&P.rlp,k=Math.min(1,G.dt*5);P.rlLPs=(P.rlLPs||0)+((on?P.rlLP||0:0)-(P.rlLPs||0))*k;P.rlLRs=(P.rlLRs||0)+((on?P.rlLR||0:0)-(P.rlLRs||0))*k}
  G.cam.rotation.set(P.pitch+(P.swayY||0)+S.cam.x*.01+sh(1)*.04+P.rlLPs,P.yaw+(P.swayX||0)+S.camY.x*.01+sh(2)*.04,-P.lean*.12+sh(3)*.05+P.rlLRs+(P.moving?Math.sin(P.bob)*.004:0));
  // hanging in the harness: the view swings with the canopy; the landing fall drops and rolls you
  // a camera strapped to your chest: it never sits still, wobbles with every step and lags a little behind your head
  if(G.set&&G.set.cam==='bodycam'&&P.alive){const t=G.time||0,mv=P.moving?(P.sprint?2.4:1.2):.35,bb=G.set.bob==null?1:G.set.bob;
    G.cam.rotation.x+=(Math.sin(t*1.7)*.0035+Math.sin(t*4.3+1)*.0016+(P.moving?Math.sin(P.bob*2)*.006:0))*mv*bb;
    G.cam.rotation.y+=(Math.sin(t*1.3+2)*.003+Math.sin(t*3.7)*.0013)*mv*bb;G.cam.rotation.z+=(Math.sin(t*1.1+4)*.006+(P.moving?Math.sin(P.bob)*.012:0))*mv*bb}
  if(G.ejTumble){G.cam.rotation.x+=Math.sin(G.ejTumble.x)*1.2;G.cam.rotation.z+=G.ejTumble.z}
  if(G.chuteSway){const w=G.chuteSway;G.cam.rotation.x+=w.x*.35;G.cam.rotation.z+=w.z*.45;if(w.shake){G.cam.rotation.x+=(Math.random()-.5)*w.shake;G.cam.rotation.z+=(Math.random()-.5)*w.shake}}
  if(G.plf){const f=G.plf;f.t+=dt;const k=f.t/1.1;if(k>=1)G.plf=null;else{const dn=k<.3?k/.3:k<.6?1:1-(k-.6)/.4,e=dn*dn*(3-2*dn);G.cam.position.y-=e*1.15;G.cam.rotation.z+=Math.sin(Math.min(1,k/.75)*Math.PI)*.95;G.cam.rotation.x-=e*.35}}
  vmPose(dt);M.dx=M.dy=0;M.pressed=false;
  AU.listener(P.x,P.y+P.eye,P.z,P.yaw);
};
G.look=function(dx,dy){if(!P.alive)return;const zr=G.cam.fov/(72*(G.set.fov/75)),k=.0021*G.set.sens*lerp(1,(G.set.adsSens||.8)*zr,P.ads);P.yaw-=dx*k;P.pitch=clamp(P.pitch-dy*k*(G.set.inv?-1:1),-1.5,1.5);G.mouse.dx+=dx;G.mouse.dy+=dy;
  // recoil recovery: absorb camera kick into aim
};
})();
