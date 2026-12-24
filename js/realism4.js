/* realism4.js: how vehicles, things on the ground and men really behave
   - vehicles: gravity on slopes, tyre grip that runs out in a fast turn (less in rain and mud), the body squatting, diving and
     leaning on its springs (a tank rocks on its torsion bars when it stops), tyre and track marks left in the ground, dust in
     dry weather, mud thrown up in wet, exhaust smoke when the engine is worked hard
   - things: a grenade that lands on a slope keeps rolling down it; brass from automatic and self-loading weapons, the enemy's
     included, stays where it falls; a barrel worked hard smokes
   - men: soldiers jump out of the way of a vehicle coming at them; old hands hit the dirt at the whistle of a shell; a near
     blast throws a man off his aim */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,P=G.P,V3=THREE.Vector3,PI=Math.PI;
const cl=(v,a,b)=>v<a?a:v>b?b:v,rand=(a,b)=>a+Math.random()*(b-a);
const wet=()=>!!(G.war&&(G.war.wx==='rain'||G.war.wx==='snow'||G.war.wx==='mud'));
const dry=()=>!wet()&&!(G.war&&(G.war.wx==='fog'));
const near=(x,z,r)=>Math.abs(x-P.x)<r&&Math.abs(z-P.z)<r;

/* ---------------- tyre and track marks: a ring of flat dark strips laid on the ground ---------------- */
const NM=1600;let marks=null,mi=0;const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new V3(),Pp=new V3();
function markMesh(){if(marks&&marks.parent)return marks;if(!G.world)return null;
  const m=new THREE.MeshStandardMaterial({color:0x2a2218,roughness:1,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-PI/2);marks=new THREE.InstancedMesh(geo,m,NM);marks.count=0;marks.frustumCulled=false;marks.receiveShadow=true;marks.renderOrder=1;G.world.add(marks);mi=0;return marks}
function lay(x,z,yaw,w,l,dark){const mm=markMesh();if(!mm)return;const y=G.floorAt?G.floorAt(x,z,G.H(x,z)+.3):G.H(x,z);if(y>G.H(x,z)+.15)return;// not on a bridge or a deck
  const n=G.normal?G.normal(x,z):new V3(0,1,0);E.set(Math.atan2(-n.z,n.y)*0,yaw,0);Q.setFromEuler(E);const qn=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),n);Q.premultiply(qn);
  Pp.set(x,y+.025,z);S.set(w,1,l);M4.compose(Pp,Q,S);mm.setMatrixAt(mi,M4);mi=(mi+1)%NM;mm.count=Math.max(mm.count,mi===0?NM:mi);mm.instanceMatrix.needsUpdate=true}

/* ---------------- vehicle dynamics ---------------- */
function grip(){return wet()?(G.war.wx==='snow'?.32:.5):.82}
function tick(v,dt){if(!v||!v.g||v.alive===false||(v.type!=='tank'&&v.type!=='jeep'))return;const tank=v.type==='tank',wheeled=!tank;
  const st=v._r4||(v._r4={sp:v.spd||0,yaw:v.yaw||0,bp:0,bpv:0,br:0,brv:0,ax:0,wx:null,wz:null,ap:0,ar:0,dist:0,ex:0});
  const sp=v.spd||0,a=(sp-st.sp)/Math.max(dt,1e-3),drv=P.ride&&P.ride.obj===v;let dyaw=(v.yaw-st.yaw);if(dyaw>PI)dyaw-=2*PI;if(dyaw<-PI)dyaw+=2*PI;
  // put somewhere new (a respawn, a scripted move): start afresh rather than fight it
  if(Math.abs(dyaw)>.35||st.x!=null&&Math.hypot(v.x-st.x,v.z-st.z)>4){st.sp=sp;st.yaw=v.yaw;st.x=v.x;st.z=v.z;return}
  // 1. gravity along a slope: up a hill you lose speed, down one you gather it (the engine and brakes take some of it)
  if(Math.abs(sp)>.5&&v.pitch!=null){v.spd-=9.8*Math.sin(v.pitch)*dt*(tank?.3:.5)}
  // 2. a tyre holds only so much sideways: past mu·g the front washes out and the car runs wide, scrubbing speed
  let slide=0;if(wheeled&&Math.abs(sp)>3){const lat=Math.abs(sp*dyaw/Math.max(dt,1e-3)),mx=grip()*9.8;if(lat>mx){slide=1-mx/lat;const back=dyaw*slide*.8;v.yaw-=back;if(drv)P.yaw-=back;v.spd*=1-Math.min(.3,dt*slide*1.2);dyaw-=back;
      if(Math.random()<dt*8&&near(v.x,v.z,60)&&!wet())G.smoke(v.x,v.y+.3,v.z,{s:.7,s1:2.2,life:1.6,a:.35,c:.72,vy:.3});if(!st.sq&&AU.skid){AU.skid(v.x,v.y,v.z)}st.sq=1}else st.sq=0}
  // 3. the body on its springs: squat under power, dive under braking, lean out in a turn, then settle (a tank pitches long and slow)
  const latA=sp*dyaw/Math.max(dt,1e-3),K=tank?16:55,C=tank?2.2:9,tp=cl(-a*(tank?.012:.007),-.07,.07),tr=cl(latA*(tank?.006:.012),-.08,.08);
  st.bpv+=(-K*(st.bp-tp)-C*st.bpv)*dt;st.bp+=st.bpv*dt;st.brv+=(-K*(st.br-tr)-C*st.brv)*dt;st.br+=st.brv*dt;
  // a moving wheel feels the ground: small quick bumps, more on rough ground and at speed
  const rough=Math.min(1,Math.abs(sp)/12)*(tank?.004:.009);const bump=(Math.sin(G.time*23+v.x)*.5+Math.sin(G.time*37+v.z)*.5)*rough;
  const R=v.g.rotation;const ranAlign=st.wx===null||Math.abs(R.x-st.wx)>1e-6||Math.abs(R.z-st.wz)>1e-6;// align() rewrote it this frame?
  const bx=ranAlign?R.x:R.x-st.ap,bz=ranAlign?R.z:R.z-st.ar;st.ap=-st.bp+bump;st.ar=st.br;R.x=bx+st.ap;R.z=bz+st.ar;st.wx=R.x;st.wz=R.z;
  if(drv&&G.cam){G.cam.rotation.x+=st.ap*.7;G.cam.rotation.z+=st.ar*.6}
  // 4. marks in the ground, dust or mud behind, smoke from the exhaust when the engine is pushed
  st.dist+=Math.abs(sp)*dt;const ce=Math.cos(v.yaw),se=Math.sin(v.yaw),hw=(v.hw||1)*.82,hl=(v.hl||2)*.8;
  if(st.dist>.45&&Math.abs(sp)>.4&&near(v.x,v.z,140)){st.dist=0;const w=tank?.5:.22,dk=wet()?1:0;for(const sd of[-1,1]){const x=v.x+ce*hw*sd-se*hl*.6,z=v.z-se*hw*sd-ce*hl*.6;lay(x,z,v.yaw,w,.5+(slide?.2:0),dk)}}
  if(Math.abs(sp)>3.5&&near(v.x,v.z,90)&&Math.random()<dt*Math.abs(sp)*(tank?1.1:.7)){const x=v.x-se*hl,z=v.z-ce*hl;
    if(dry())G.smoke(x+rand(-hw,hw),G.H(x,z)+.25,z,{s:1.1+Math.abs(sp)*.05,s1:3.5,life:3.5,a:.3,c:.7,vy:.5,vx:-se*sp*.15,vz:-ce*sp*.15});
    else G.smoke(x+rand(-hw,hw),G.H(x,z)+.15,z,{s:.35,s1:.6,life:.7,a:.6,c:.22,vy:2.2,vx:-se*sp*.25,vz:-ce*sp*.25})}
  st.ex-=dt;const work=a>1.2||(Math.abs(sp)>1&&v.pitch*Math.sign(sp)>.12);if(work&&st.ex<=0&&near(v.x,v.z,90)&&(G.war.era>=4)){st.ex=tank?.12:.25;const x=v.x-se*(hl+.2),z=v.z-ce*(hl+.2);
    G.smoke(x,v.y+(tank?1.4:.5),z,{s:tank?.9:.4,s1:tank?3:1.6,life:tank?3:1.8,a:tank?.5:.3,c:tank?.16:.4,vy:tank?1.6:.5})}
  st.sp=v.spd;st.yaw=v.yaw;st.x=v.x;st.z=v.z}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){_uv.apply(this,arguments);if(!dt)return;for(const v of(G.vehicles||[]))try{tick(v,dt)}catch(e){}
  // men get out of the way of a vehicle bearing down on them
  for(const v of(G.vehicles||[])){if(!v.alive||Math.abs(v.spd||0)<2.5)continue;const sp=v.spd,ce=Math.cos(v.yaw),se=Math.sin(v.yaw),dir=Math.sign(sp);
    for(const u of G.units){if(!u.alive||u.seat||!u.ai||u.ai.dodge)continue;const dx=u.x-v.x,dz=u.z-v.z;if(dx*dx+dz*dz>400)continue;const lz=(dx*se+dz*ce)*dir,lx=dx*ce-dz*se;
      if(lz<0||Math.abs(lx)>(v.hw||1)+1.1)continue;const tti=(lz-(v.hl||2))/Math.abs(sp);if(tti>1.8)continue;
      u.ai.dodge={t:rand(.15,.5)*(1.3-((u.mind&&u.mind.skill)||.5)*.6),d:(lx>=0?1:-1)*(Math.abs(lx)<.3&&Math.random()<.5?-1:1),ce,se,left:.85}}}};
const _uu=G.updateUnits;G.updateUnits=function(dt){_uu.apply(this,arguments);if(!dt)return;
  for(const u of G.units){const d=u.ai&&u.ai.dodge;if(!d)continue;if(!u.alive){u.ai.dodge=null;continue}if(d.t>0){d.t-=dt;continue}// the moment it takes to see it and move
    const s=6.2*dt,nx=u.x+d.ce*d.d*s,nz=u.z-d.se*d.d*s;if(!(G.blocked&&G.blocked(nx,nz,.3))){u.x=nx;u.z=nz;u.root&&u.root.position.set(u.x,u.y,u.z)}d.left-=dt;if(d.left<=0){u.ai.dodge=null;if(Math.random()<.5)u.ai.dive=G.time}}
  // a grenade on a slope keeps rolling; it stops when the slope is too gentle to beat the grass and stones
  for(const g of G.grenades){if(!g.rest||g.done4)continue;if(!g.rv){g.rv={x:g.vx||0,z:g.vz||0}}const n=G.normal(g.x,g.z),s=Math.sqrt(Math.max(0,1-n.y*n.y)),hz=Math.hypot(n.x,n.z)||1;
    const crr=.16;const v=Math.hypot(g.rv.x,g.rv.z);g.rv.x+=n.x/hz*9.8*s*(5/7)*dt;g.rv.z+=n.z/hz*9.8*s*(5/7)*dt;
    const f=crr*9.8*dt;const v2=Math.hypot(g.rv.x,g.rv.z);if(v2<=f&&s<crr*1.1){g.done4=1;continue}if(v2>0){const k=Math.max(0,v2-f)/v2;g.rv.x*=k;g.rv.z*=k}
    const nx=g.x+g.rv.x*dt,nz=g.z+g.rv.z*dt;const c=G.blocked&&G.blocked(nx,nz,.05);if(c&&g.y<c.y1){g.rv.x*=-.3;g.rv.z*=-.3;if(Math.hypot(g.rv.x,g.rv.z)<.2)g.done4=1;continue}
    g.x=nx;g.z=nz;g.y=(G.floorAt?G.floorAt(g.x,g.z,g.y+.3):G.H(g.x,g.z))+.04;if(g.mesh){g.mesh.position.set(g.x,g.y,g.z);const sp=Math.hypot(g.rv.x,g.rv.z);g.mesh.rotation.y=Math.atan2(g.rv.x,g.rv.z);g.mesh.rotation.x+=sp*dt/.03}}
  // the whistle of a shell: men who know the sound go flat before it lands
  for(const s of G.shells){if(s.r4||s.t>1.5)continue;s.r4=1;for(const u of G.units){if(!u.alive||u.seat||!u.ai)continue;const d=Math.hypot(u.x-s.x,u.z-s.z);if(d>45)continue;const sk=(u.mind&&u.mind.skill)||.5;
      if(Math.random()<.35+sk*.6){u.ai.supp=Math.min(1,(u.ai.supp||0)+.6);if(!u.ai.cover)u.ai.dive=G.time-rand(0,.3)}}}};

/* ---------------- a blast close by throws a man off ---------------- */
const _bl=G.blast;G.blast=function(x,y,z,r){const o=_bl.apply(this,arguments);try{for(const u of G.units){if(!u.alive||!u.ai)continue;const d=Math.hypot(u.x-x,u.y-y,u.z-z),R=(r||6)*2.6;if(d>R)continue;const k=1-d/R;
    u.ai.supp=Math.min(1,(u.ai.supp||0)+k*.8);u.ai.rec=(u.ai.rec||0)+k*.035;if(k>.45&&!u.ai.cover)u.ai.dive=G.time}}catch(e){}return o};

/* ---------------- brass: self-loaders and automatics throw their empties out to the right; the empties stay ---------------- */
const EJ={semi:1,ar:1,mg:1};
const _fb=G.fireBullet;G.fireBullet=function(o){const r=_fb.apply(this,arguments);try{const u=o&&o.owner;if(u&&u.ai&&EJ[o.kind]&&G.casings&&near(u.x,u.z,45)){const yaw=Math.atan2(o.dx,o.dz),rx=Math.cos(yaw),rz=-Math.sin(yaw);
    G.casings.push({x:o.x-o.dx*.25+rx*.05,y:o.y-.02,z:o.z-o.dz*.25+rz*.05,vx:rx*rand(1.5,2.8)+(u.vx||0),vy:rand(1.2,2.4),vz:rz*rand(1.5,2.8)+(u.vz||0),rx:0,ry:rand(0,6),wr:rand(15,25),t:0,bot:1})}}catch(e){}return r};

/* ---------------- a hot barrel: after a long string of shots it smokes, and goes on smoking a while ---------------- */
let heat=0,lastShots=0,wisp=0;
const _up=G.updatePlayer;G.updatePlayer=function(dt){const r=_up.apply(this,arguments);try{if(!dt||dt<.001)return r;const sh=(G.stats&&G.stats.shots)||0;const n=sh-lastShots;lastShots=sh;
    if(n>0&&n<20){const w=window.NMLDATA&&NMLDATA.WEAPONS&&NMLDATA.WEAPONS[G.pw&&G.pw()],t=w&&w.type;heat+=n*(t==='mg'?.9:t==='ar'||t==='smg'?.7:t==='musket'?3:.5);
      // a prone shot blows a puff of dust off the ground in front of the muzzle
      if(P.prone>.5&&dry()){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);for(let i=0;i<2;i++)G.smoke(P.x+fx*1.1+rand(-.2,.2),G.H(P.x+fx*1.1,P.z+fz*1.1)+.1,P.z+fz*1.1+rand(-.2,.2),{s:.6,s1:1.6,life:1.4,a:.35,c:.7,vy:.25})}}
    heat=Math.max(0,heat-dt*(wet()?1.6:1));heat=Math.min(heat,60);
    if(heat>12&&!P.slot&&P.alive&&!P.ride){wisp-=dt;if(wisp<=0){wisp=cl(.6-heat*.008,.12,.6);const gp=G.pgunP&&G.pgunP();if(gp&&gp.muzzle){const m=gp.muzzle.getWorldPosition(new V3());
      G.smoke(m.x,m.y+.01,m.z,{s:.08+heat*.002,s1:1.8,life:2.2,a:cl(.08+heat*.006,.1,.35),c:.85,vy:.35,drag:.9})}}}}catch(e){}return r};
G.realism4={heat:()=>heat,marks:()=>marks?marks.count:0,tick};
})();
