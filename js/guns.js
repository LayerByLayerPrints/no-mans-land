/* No Man's Land — real firearms. Each war gives each side the weapons it actually carried, and every
   gun is modelled after the real one: its length, stock, sights, lock or bolt, magazine and furniture.
   Models keep the anchors the game animates with: grip, fore, muzzle, mag, bolt, lever, rod, cock,
   eject, and sl (the sight line: rear y, rear z, front y, front z, eye relief). Forward is -z. */
(()=>{
const A=window.NMLA,PI=Math.PI,V3=THREE.Vector3,BY=.03;
const T=()=>A.tex||{};
const M=(c,o={})=>A.mat(c,o);
let GR=null;function grain(){if(GR)return GR;const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#d8d0c6';x.fillRect(0,0,512,256);
  for(let i=0;i<70;i++){const y0=Math.random()*256,a=Math.random()*6,f=.004+Math.random()*.01,w=.6+Math.random()*2.2;x.strokeStyle=`rgba(${60+Math.random()*30|0},${35+Math.random()*20|0},${20},${.12+Math.random()*.28})`;x.lineWidth=w;x.beginPath();
    for(let X=0;X<=512;X+=8){const y=y0+Math.sin(X*f+a)*6+Math.sin(X*f*3.1+a)*2;X?x.lineTo(X,y):x.moveTo(X,y)}x.stroke()}
  for(let i=0;i<900;i++){x.fillStyle=`rgba(40,22,10,${Math.random()*.18})`;x.fillRect(Math.random()*512,Math.random()*256,2+Math.random()*7,1)}
  GR=new THREE.CanvasTexture(c);GR.wrapS=GR.wrapT=THREE.RepeatWrapping;GR.repeat.set(1.6,5);GR.anisotropy=4;GR.encoding=THREE.sRGBEncoding;return GR}
let MT=null;function mats(){if(MT)return MT;const t=T(),gw=grain();MT={
  wood:M(0x7a4e30,{map:gw,r:.55}),wood2:M(0x9a6a40,{map:gw,r:.55}),dark:M(0x4a2e1c,{map:gw,r:.5}),walnut:M(0x5e3a24,{map:gw,r:.42}),birch:M(0x9a5a30,{map:gw,r:.55}),
  blued:M(0x1d2024,{m:.8,r:.3}),park:M(0x2e302f,{m:.5,r:.58}),steel:M(0x5e6166,{m:.85,r:.3}),bright:M(0xb8bcc2,{m:.95,r:.18}),
  iron:M(0x3c3b38,{m:.75,r:.42}),brass:M(0xb08a3a,{m:.9,r:.3}),poly:M(0x18191b,{r:.62}),plum:M(0x5a2a22,{r:.55}),tan:M(0x9a8a68,{r:.7}),odg:M(0x4a4e3a,{r:.7}),
  rubber:M(0x101010,{r:.95}),sling:M(0x4a3a24,{r:.85,map:t.fabric}),web:M(0x5a5a40,{r:.9,map:t.fabric}),bake:M(0x3a1c12,{r:.4}),glass:new THREE.MeshStandardMaterial({color:0x223344,metalness:.9,roughness:.05,transparent:true,opacity:.35}),
  black:M(0x070707,{r:1}),ember:new THREE.MeshBasicMaterial({color:0xff7a20})};return MT}
const box=(w,h,d,m,p,x=0,y=0,z=0)=>A.box(w,h,d,m,p,x,y,z),cyl=(rt,rb,h,m,p,x=0,y=0,z=0,s=10)=>A.cyl(rt,rb,h,m,p,x,y,z,s),prof=(pts,w,m,p,b=.003)=>A.prof(pts,w,m,p,b);
const tube=(len,r,m,p,x,y,z,s=12)=>{const o=cyl(r,r,len,m,p,x,y,z,s);o.rotation.x=PI/2;return o};
const tubeT=(len,r0,r1,m,p,x,y,z,s=12)=>{const o=cyl(r1,r0,len,m,p,x,y,z,s);o.rotation.x=PI/2;return o};   // r0 at the rear, r1 at the front
const ring=(z,r,w,m,p,y=BY)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(r,w,6,16),m);o.position.set(0,y,z);p.add(o);o.castShadow=true;return o};
const sph=(r,m,p,x,y,z,s=8)=>A.mesh(new THREE.SphereGeometry(r,s,Math.max(4,s-2)),m,p,x,y,z);
function guard(p,z0,z1,m,depth=.034,y=-.036){const g=new THREE.Group();p.add(g);const L=z1-z0;
  const c=new THREE.Mesh(new THREE.TorusGeometry(L/2,.0032,5,14,PI),m);c.rotation.y=PI/2;c.position.set(0,y,(z0+z1)/2);c.scale.set(1,depth/(L/2),1);c.rotation.z=PI;g.add(c);
  const tr=box(.005,.024,.006,MT.steel,g,0,y-.008,(z0+z1)/2+.004);tr.rotation.x=.25;return g}
function anchor(P,g,n,x,y,z){const o=new THREE.Object3D();o.position.set(x,y,z);g.add(o);P[n]=o;return o}
function bore(g,z,r,y=BY){const b=new THREE.Mesh(new THREE.CircleGeometry(r*.55,12),MT.black);b.rotation.y=PI;b.position.set(0,y,z-.001);g.add(b)}
function swivel(g,y,z){const s=new THREE.Mesh(new THREE.TorusGeometry(.01,.0022,5,10),MT.steel);s.rotation.y=PI/2;s.position.set(0,y,z);g.add(s)}
function slingStrap(g,z0,y0,z1,y1){const L=Math.hypot(z1-z0,y1-y0),s=box(.016,.003,L,MT.sling,g,0,(y0+y1)/2,(z0+z1)/2);s.rotation.x=Math.atan2(y1-y0,z0-z1)}

// classic one-piece rifle stock in side profile; z = rearward
function stock(g,o,m){const bz=o.bz,wz=o.wz,fz=o.fz,top=o.top==null?BY:o.top,deep=o.deep||.112,rz=o.rz==null?-.06:o.rz;
  const pts=[[bz,.026],[wz+.07,.016],[wz-.01,.012],[wz-.07,top],[fz+.012,top],[fz,top-.006],[fz+.004,BY-.034],[fz+.1,BY-.04],[rz,-.022],[wz-.11,-.03]];
  if(o.pistol)pts.push([wz-.07,-.036],[wz-.03,-.105],[wz+.02,-.11],[wz+.03,-.055],[wz+.1,-.06]);
  else if(o.semiPistol)pts.push([wz-.06,-.036],[wz-.01,-.07],[wz+.05,-.058]);
  else pts.push([wz-.05,-.035],[wz+.05,-.05]);
  pts.push([bz,-deep]);const s=prof(pts,o.w||.044,m,g,.005);return s}
function buttplate(g,z,top,bot,m,w=.046){const b=box(w,top-bot,.008,m,g,0,(top+bot)/2,z+.004);return b}

/* ===================================================================== families ===================================================================== */
// MUSKETS and rifled muskets: flint, percussion or matchlock; brass or iron furniture; pinned or banded
function musket(o){const g=new THREE.Group(),P={},m=mats();const bl=o.bl,mz=-bl+.06,furn=o.brass?m.brass:m.iron,wd=o.wood||m.wood;
  stock(g,{bz:.47,wz:.17,fz:mz+(o.forend||.08),top:.018,deep:.115,rz:-.02},wd);buttplate(g,.47,.03,-.13,furn);
  tubeT(bl,.0165,.0125,o.bright?m.bright:m.iron,g,0,BY+.006,.06-bl/2);bore(g,mz,.0125,BY+.006);
  // tang and breech
  box(.016,.006,.07,m.iron,g,0,BY+.02,.1);
  // lock on the right side
  const lp=box(.004,.032,.13,o.brass&&o.lock==='flint'?m.iron:m.iron,g,.027,BY-.002,.03);
  const cock=new THREE.Group();cock.position.set(.032,BY+.004,.075);g.add(cock);P.cock=cock;
  if(o.lock==='flint'){const neck=prof([[0,0],[.012,.0],[-.01,.05],[-.024,.052],[-.012,.036]],.006,m.steel,cock,.001);
    box(.012,.012,.018,m.steel,cock,0,.05,-.028);box(.011,.004,.016,M(0x2a2a26),cock,0,.042,-.03);           // jaws and flint
    box(.008,.026,.018,m.steel,g,.033,BY+.028,-.02);box(.016,.006,.024,m.steel,g,.034,BY+.012,-.02);            // frizzen and pan
    const spr=box(.004,.006,.045,m.steel,g,.032,BY-.008,-.05);spr.rotation.x=.15}
  else if(o.lock==='perc'){prof([[0,0],[.014,0],[-.005,.045],[-.026,.05],[-.012,.03]],.008,m.steel,cock,.001);box(.01,.01,.014,m.steel,cock,0,.044,-.028);
    const bol=box(.012,.014,.016,m.iron,g,.022,BY+.012,.035);const nip=cyl(.0032,.0042,.012,m.steel,g,.024,BY+.024,.035,6)}
  else{const ser=new THREE.Group();cock.add(ser);const a=box(.005,.07,.008,m.steel,ser,0,.02,-.01);a.rotation.x=.45;const tip=box(.006,.012,.014,m.steel,ser,0,.05,-.028);
    const match=tube(.06,.0028,M(0x6a5a3a,{r:1}),ser,0,.056,-.05,5);sph(.0035,m.ember,ser,0,.056,-.081,5);P.ember=1;
    box(.016,.006,.024,m.brass,g,.034,BY+.012,-.025);box(.018,.003,.026,m.brass,g,.034,BY+.017,-.02)}
  // side plate, trigger guard, trigger
  box(.003,.02,.1,furn,g,-.026,BY-.006,.04);guard(g,.075,.155,furn,.032,-.038);
  // bands or pins and ramrod pipes
  if(o.bands)for(const z of o.bands)ring(mz+z,.019,.0035,furn,g,BY-.002);
  else for(const z of[.3,.6,.9])if(z<bl-.15){box(.004,.004,.004,m.brass,g,.026,BY-.006,mz+z);}
  box(.03,.03,.03,furn,g,0,BY-.004,mz+(o.forend||.08)+.01).scale.set(1.2,1,1);                                 // nose cap
  for(const z of[.2,.45,.75])if(z<bl-.2){const pp=tube(.03,.0065,furn,g,0,BY-.024,mz+z)}
  const rod=new THREE.Group();g.add(rod);tube(bl-.04,.0042,o.lock==='match'?m.dark:m.steel,rod,0,BY-.024,mz+.02+(bl-.04)/2);sph(.0065,m.steel,rod,0,BY-.024,mz+.02);P.rod=rod;
  // sights: a blade near the muzzle; rifled muskets add a leaf
  box(.003,.008,.012,o.brass?m.brass:m.steel,g,0,BY+.024,mz+.03);
  if(o.leaf){box(.02,.012,.03,m.iron,g,0,BY+.025,-.05);const lf=box(.016,.03,.004,m.iron,g,0,BY+.035,-.04);lf.rotation.x=-1.1}
  if(o.stud)box(.006,.008,.012,m.steel,g,0,BY+.008,mz+.06);
  swivel(g,BY-.03,mz+.35);swivel(g,-.06,.32);slingStrap(g,mz+.35,BY-.038,.32,-.07);
  anchor(P,g,'grip',0,-.04,.17);anchor(P,g,'fore',0,-.01,-.25);anchor(P,g,'muzzle',0,BY+.006,mz);
  P.sl=[BY+.026,.07,BY+.03,mz+.03,.3];return{g,P}}

// SINGLE-SHOT BREECHLOADERS: needle gun, Chassepot and bolt types, Martini lever, Snider, rolling block
function breech(o){const g=new THREE.Group(),P={},m=mats(),k=o.kind,bl=o.bl,mz=.0-bl,wd=o.wood||m.wood;
  if(k==='martini'){prof([[.5,.03],[.14,.016],[.1,.0],[.1,-.07],[.5,-.13]],.044,wd,g,.005);buttplate(g,.5,.03,-.13,m.iron);
    prof([[.1,.03],[-.04,.03],[-.04,-.04],[.1,-.07]],.036,m.iron,g,.002);                                       // the box action
    prof([[-.04,.012],[mz+.22,.014],[mz+.2,-.01],[-.04,-.035]],.04,wd,g,.004)}
  else stock(g,{bz:.5,wz:.17,fz:mz+(o.forend||.16),top:.016,rz:-.02,deep:.125},wd),buttplate(g,.5,.03,-.125,m.iron);
  tubeT(bl+.02,.016,.0125,m.blued,g,0,BY+.004,mz/2+.02);bore(g,mz,.012,BY+.004);
  let lev=new THREE.Group();g.add(lev);
  if(k==='martini'){lev.position.set(0,-.05,.06);const a=box(.01,.012,.16,m.iron,lev,0,-.02,.08);a.rotation.x=-.25;box(.012,.03,.02,m.iron,lev,0,0,0)}
  else if(k==='rolling'||k==='snider'){box(.034,.04,.09,m.park,g,0,BY+.004,.07);const ham=new THREE.Group();ham.position.set(0,BY+.03,.11);g.add(ham);prof([[0,0],[.016,0],[.01,.035],[-.006,.045]],.01,m.steel,ham,.001);
    lev.position.set(0,BY+.018,.04);if(k==='snider'){const br=box(.03,.026,.05,m.steel,lev,-.004,0,0)}else{const blk=cyl(.016,.016,.03,m.steel,lev,0,0,0,10);blk.rotation.z=PI/2;box(.012,.012,.02,m.steel,lev,0,.016,-.004)}}
  else{box(.036,.038,.16,m.steel,g,0,BY+.004,.04);                                                              // bolt-action single shots
    lev.position.set(0,BY+.004,.1);tube(.13,.01,m.bright,lev,0,0,-.03,8);const h=cyl(.005,.005,.055,m.bright,lev,.03,0,0,6);h.rotation.z=PI/2+(k==='chassepot'?.6:0);
    sph(.012,m.bright,lev,.058,k==='chassepot'?-.018:0,0);if(k==='needle')sph(.014,m.steel,lev,0,0,.04)}
  P.lever=lev;P.leverBolt=!(k==='martini'||k==='rolling'||k==='snider');
  guard(g,.07,.15,o.brass?m.brass:m.iron,.032,-.038);
  for(const z of(o.bands||[.14,.4]))ring(mz+z,.0185,.0033,o.brass?m.brass:m.iron,g,BY-.004);
  box(.003,.012,.01,m.steel,g,0,BY+.026,mz+.03);box(.024,.012,.05,m.blued,g,0,BY+.026,-.08);const lf=box(.018,.03,.004,m.blued,g,0,BY+.036,-.07);lf.rotation.x=-1.2;
  tube(bl-.2,.0035,m.steel,g,0,BY-.024,mz+.1+(bl-.2)/2,6);
  swivel(g,BY-.03,mz+.3);swivel(g,-.06,.33);slingStrap(g,mz+.3,BY-.036,.33,-.07);
  anchor(P,g,'grip',0,-.045,.17);anchor(P,g,'fore',0,-.01,-.2);anchor(P,g,'muzzle',0,BY+.004,mz);
  P.sl=[BY+.042,-.07,BY+.034,mz+.03,.26];return{g,P}}

// BOLT-ACTION MAGAZINE RIFLES
function boltRifle(o){const g=new THREE.Group(),P={},m=mats(),bl=o.bl,mz=-bl+.02,wd=o.wood||m.wood,BR=.12;
  stock(g,{bz:o.bz||.54,wz:.17,fz:o.fz!=null?o.fz:mz+.1,top:.016,rz:o.box?-.05:-.03,deep:.115,pistol:o.pistol,semiPistol:o.semiPistol},wd);buttplate(g,o.bz||.54,.03,-.13,o.brassButt?m.brass:m.blued);
  // receiver and barrel
  if(o.hex)prof([[.14,BY+.018],[-.08,BY+.018],[-.08,BY-.018],[.14,BY-.018]],.034,m.blued,g,.004);else tube(.22,.017,m.blued,g,0,BY+.002,.03,12);
  tubeT(bl-.06,.0125,.0105,m.blued,g,0,BY+.002,mz/2-.04);bore(g,mz,.0105,BY+.002);
  // handguard over the barrel
  if(o.hg)prof([[-.08,BY+.017],[o.hg,BY+.015],[o.hg,BY-.002],[-.08,BY-.002]],.03,o.hgWood||wd,g,.004);
  // bolt
  const bolt=new THREE.Group();bolt.position.set(0,BY+.012,BR);g.add(bolt);tube(.11,.0095,m.bright,bolt,0,0,-.04,10);
  const hdl=new THREE.Group();hdl.position.set(.01,0,o.handleZ||0);bolt.add(hdl);const arm=cyl(.0048,.0048,.06,m.bright,hdl,.03,0,0,6);arm.rotation.z=PI/2;
  if(o.bent){arm.rotation.z=PI/2+.75;arm.position.set(.024,-.018,0)}
  const knob=sph(o.pear?.011:.012,m.bright,hdl,o.bent?.046:.058,o.bent?-.036:0,0);if(o.pear)knob.scale.set(1,1.3,1);
  if(o.cock)sph(.01,m.steel,bolt,0,0,.03,8);if(o.cockKnob){cyl(.012,.012,.012,m.steel,bolt,0,0,.025,10).rotation.x=PI/2}
  if(o.dust)box(.034,.006,.1,m.bright,g,0,BY+.026,.08);                                                        // Arisaka dust cover
  P.bolt=bolt;P.boltZ=BR;
  // magazine
  if(o.box)box(.034,.05,.075,m.blued,g,0,-.04,.02);else box(.03,.012,.07,m.blued,g,0,-.032,.02);
  guard(g,.08,.16,m.blued,.03,-.038);
  // furniture and sights
  for(const z of(o.bands||[]))ring(mz+z,.0165,.0034,m.blued,g,BY-.001);
  if(o.nosecap){box(.034,.04,.06,m.blued,g,0,BY-.004,mz+.03);box(.006,.03,.006,m.blued,g,0,BY+.03,mz+.05);for(const s of[-1,1])box(.003,.026,.012,m.blued,g,s*.009,BY+.03,mz+.05)}
  else if(o.hood){const h=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.02,10,1,true,-PI/2,PI),m.blued);h.rotation.x=PI/2;h.position.set(0,BY+.022,mz+.03);g.add(h);box(.003,.012,.006,m.steel,g,0,BY+.022,mz+.03)}
  else{box(.003,.012,.008,m.steel,g,0,BY+.022,mz+.02);if(o.ears)for(const s of[-1,1])box(.003,.014,.01,m.blued,g,s*.008,BY+.022,mz+.02)}
  // rear sight: ladder on the barrel or a peep on the receiver
  if(o.peep){box(.012,.01,.012,m.blued,g,0,BY+.026,.17);for(const sd of[-1,1])box(.003,.024,.012,m.blued,g,sd*.01,BY+.04,.17);ring(.17,.006,.0016,m.blued,g,BY+.04)}
  else{box(.026,.012,.06,m.blued,g,0,BY+.022,-.12);const lf=box(.02,.03,.004,m.blued,g,0,BY+.03,-.105);lf.rotation.x=-1.1}
  if(o.rod)tube(bl-.15,.0032,m.steel,g,0,BY-.02,mz+.06+(bl-.15)/2,6);
  if(o.lug)box(.006,.008,.03,m.steel,g,0,BY-.016,mz+.04);
  if(o.scope){const s=new THREE.Group();g.add(s);tube(.28,.012,m.blued,s,0,BY+.066,-.0);tubeT(.07,.012,.02,m.blued,s,0,BY+.066,-.17);tubeT(.05,.016,.012,m.blued,s,0,BY+.066,.16);
    for(const z of[-.06,.08])box(.016,.03,.014,m.blued,s,0,BY+.046,z);const lens=new THREE.Mesh(new THREE.CircleGeometry(.018,16),m.glass);lens.rotation.y=PI;lens.position.set(0,BY+.066,-.206);s.add(lens);P.scope=1}
  swivel(g,BY-.03,mz+.25);swivel(g,-.07,.38);slingStrap(g,mz+.25,BY-.034,.38,-.08);
  anchor(P,g,'grip',0,-.045,.18);anchor(P,g,'fore',0,-.012,-.16);anchor(P,g,'muzzle',0,BY+.002,mz);anchor(P,g,'eject',.03,BY+.03,.08);
  P.sl=o.peep?[BY+.04,.17,BY+.034,mz+.02,.12]:[BY+.04,-.105,BY+.034,mz+.02,.36];return{g,P}}

// SEMI-AUTOMATIC RIFLES: Garand en-bloc, SKS stripper clips, SVT and G43 box magazines, M1 carbine
function semiRifle(o){const g=new THREE.Group(),P={},m=mats(),bl=o.bl,mz=-bl+.04,wd=o.wood||m.wood;
  stock(g,{bz:o.bz||.53,wz:.17,fz:o.fz!=null?o.fz:mz+.12,top:.016,rz:o.mag?-.06:-.04,deep:.112,semiPistol:o.semiPistol},wd);buttplate(g,o.bz||.53,.03,-.125,m.park);
  box(.036,.04,.24,m.park,g,0,BY+.006,.05);                                                                       // receiver
  tubeT(bl-.1,.0125,.0105,m.park,g,0,BY+.002,mz/2-.06);bore(g,mz,.0105,BY+.002);
  if(o.hg)prof([[-.08,BY+.017],[o.hg,BY+.015],[o.hg,BY-.002],[-.08,BY-.002]],.032,wd,g,.004);
  if(o.gas==='under')tube(.2,.009,m.park,g,0,BY-.018,mz+.14,8);else if(o.gas==='over')tube(o.gasL||.32,.008,m.park,g,0,BY+.018,mz+.2,8);
  const bolt=new THREE.Group();bolt.position.set(.024,BY+.01,.07);g.add(bolt);box(.012,.014,.05,m.steel,bolt,0,0,0);box(.016,.012,.012,m.steel,bolt,.008,0,-.01);P.bolt=bolt;P.boltZ=.07;
  if(o.clip==='enbloc'){const c=new THREE.Group();g.add(c);c.position.set(0,BY+.012,.05);box(.026,.026,.056,m.brass,c,0,0,0);for(let i=0;i<4;i++)sph(.006,m.brass,c,i%2?.006:-.006,.012,-.02+i*.013,6);P.mag=c;P.clip=1}
  else if(o.clip==='strip'){const c=new THREE.Group();g.add(c);c.position.set(0,BY+.025,.05);box(.016,.004,.058,m.steel,c,0,0,0);for(let i=0;i<5;i++)box(.009,.016,.009,m.brass,c,0,-.01,-.024+i*.012);P.mag=c;P.clip=1;
    box(.03,.03,.07,m.park,g,0,-.04,.02)}
  if(o.mag){const mg=new THREE.Group();g.add(mg);mg.position.set(0,-.02,o.magZ||.0);const h=o.mag;prof([[-.035,0],[.035,0],[.04,-h],[-.03,-h]],.026,m.park,mg,.002);box(.03,.006,.08,m.park,mg,0,-h,.003);P.mag=mg}
  guard(g,.08,.16,m.park,.03,-.038);
  for(const z of(o.bands||[]))ring(mz+z,.0165,.0034,m.park,g,BY-.001);
  if(o.brake){tube(.05,.014,m.park,g,0,BY+.002,mz-.01,8);for(let i=0;i<3;i++)for(const s of[-1,1])box(.004,.01,.006,m.black,g,s*.014,BY+.002,mz-.025+i*.014)}
  if(o.bayonet==='fold'){const b=box(.006,.016,.28,m.bright,g,0,BY-.03,mz+.12)}
  // sights: hooded or winged front post, peep or tangent rear
  for(const s of[-1,1])box(.003,.022,.014,m.park,g,s*.009,BY+.03,mz+.02);box(.003,.018,.006,m.steel,g,0,BY+.03,mz+.02);
  if(o.peep){box(.03,.012,.024,m.park,g,0,BY+.026,.17);for(const sd of[-1,1])box(.004,.03,.02,m.park,g,sd*.013,BY+.044,.17);ring(.17,.0065,.0018,m.park,g,BY+.044)}
  else{box(.024,.012,.05,m.park,g,0,BY+.024,-.08);box(.018,.008,.03,m.park,g,0,BY+.03,-.07)}
  if(o.rod)tube(bl-.2,.0032,m.steel,g,0,BY-.024,mz+.08+(bl-.2)/2,6);
  swivel(g,BY-.03,mz+.25);swivel(g,-.07,.38);slingStrap(g,mz+.25,BY-.034,.38,-.08);
  anchor(P,g,'grip',0,-.045,.18);anchor(P,g,'fore',0,-.012,-.17);anchor(P,g,'muzzle',0,BY+.002,mz);anchor(P,g,'eject',.03,BY+.03,.07);
  P.sl=o.peep?[BY+.044,.17,BY+.04,mz+.02,.12]:[BY+.036,-.07,BY+.04,mz+.02,.34];return{g,P}}

// ASSAULT AND BATTLE RIFLES
function assault(o){const g=new THREE.Group(),P={},m=mats(),k=o.kind,bl=o.bl,mz=-o.mz,fur=o.fur||m.poly;let sh=BY+.06;
  if(k==='ak'){ // stamped receiver, wooden or polymer furniture, gas tube over the barrel, curved magazine
    prof([[.15,BY+.026],[-.1,BY+.026],[-.12,BY+.012],[-.12,BY-.034],[.15,BY-.034]],.036,m.park,g,.003);           // receiver
    box(.03,.006,.24,m.park,g,0,BY+.03,.03);                                                                      // dust cover
    prof(o.fold?[[.15,BY+.004],[.5,BY-.02],[.5,BY-.04],[.15,BY-.02]]:[[.14,BY+.016],[.5,BY-.002],[.5,BY-.115],[.3,BY-.08],[.14,BY-.034]],o.fold?.012:.04,o.fold?m.park:fur,g,.004);
    buttplate(g,.5,BY,BY-.115,m.park,.04);
    prof([[.16,BY-.034],[.2,BY-.034],[.24,BY-.12],[.2,BY-.125],[.17,BY-.06]],.03,fur,g,.003);                     // pistol grip
    prof([[-.12,BY+.0],[-.31,BY+.0],[-.31,BY-.03],[-.12,BY-.036]],.044,fur,g,.004);                               // lower handguard
    prof([[-.13,BY+.03],[-.3,BY+.03],[-.3,BY+.012],[-.13,BY+.012]],.03,fur,g,.004);                               // upper handguard / gas tube cover
    tube(.18,.009,m.park,g,0,BY+.02,-.39,8);box(.02,.026,.024,m.park,g,0,BY+.012,-.47);                          // gas tube and block
    tubeT(bl,.012,.0095,m.park,g,0,BY,mz+bl/2);bore(g,mz,.0095);
    box(.02,.034,.03,m.park,g,0,BY+.012,mz+.06);for(const s of[-1,1])box(.003,.03,.01,m.park,g,s*.009,BY+.044,mz+.06);box(.003,.02,.004,m.steel,g,0,BY+.04,mz+.06);   // front sight with ears
    if(o.brake==='74'){tube(.075,.013,m.park,g,0,BY,mz-.03,8);for(let i=0;i<2;i++)box(.03,.004,.01,m.black,g,0,BY+.012,mz-.02-i*.02)}else if(o.brake==='slant'){const b=tube(.03,.011,m.park,g,0,BY,mz-.012,8)}
    box(.028,.012,.06,m.park,g,0,BY+.038,-.1);box(.022,.008,.012,m.park,g,0,BY+.05,-.08);                         // tangent rear sight
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.034,.0);
    prof([[-.06,0],[.0,0],[-.005,-.07],[-.04,-.16],[-.08,-.21],[-.13,-.19],[-.09,-.13],[-.065,-.06]],.026,o.magM||m.park,mg,.002);
    if(o.ribs)for(let i=0;i<3;i++)box(.028,.004,.03,o.magM||m.park,mg,0,-.05-i*.045,-.035-i*.012);P.mag=mg;
    const ch=new THREE.Group();ch.position.set(.022,BY+.018,.02);g.add(ch);box(.012,.012,.03,m.steel,ch,0,0,0);box(.026,.012,.012,m.steel,ch,.01,0,-.012);P.bolt=ch;P.boltZ=.02;
    guard(g,.06,.13,m.park,.03,BY-.04);sh=BY+.05;
    P.sl=[BY+.052,-.08,BY+.05,mz+.06,.4];
    anchor(P,g,'grip',0,BY-.08,.19);anchor(P,g,'fore',0,BY-.02,-.15);anchor(P,g,'eject',.025,BY+.02,.0)}
  else if(k==='ar15'){ // M16 family: upper and lower receivers, carry handle or flat top, triangular or round handguards
    const a1=o.v==='a1',m4=o.v==='m4';
    prof([[.25,BY-.002],[-.02,BY-.002],[-.03,BY-.046],[.25,BY-.046]],.034,m.park,g,.003);                         // lower
    prof([[.28,BY+.034],[-.06,BY+.034],[-.07,BY+.0],[.28,BY+.0]],.036,m.park,g,.003);                             // upper
    box(.022,.024,.04,m.park,g,.0,BY-.03,.02);                                                                     // magwell
    // buffer tube and stock
    tube(.2,.016,m.poly,g,0,BY+.012,.36,12);
    if(m4){prof([[.36,BY+.03],[.56,BY+.03],[.56,BY-.095],[.5,BY-.095],[.4,BY-.03],[.36,BY-.02]],.044,m.poly,g,.004);box(.048,.13,.012,m.rubber,g,0,BY-.03,.565)}
    else{prof([[.28,BY+.03],[.6,BY+.02],[.6,BY-.12],[.45,BY-.085],[.28,BY-.03]],.044,m.poly,g,.005);box(.05,.14,.012,m.rubber,g,0,BY-.05,.605)}
    prof([[.16,BY-.046],[.2,BY-.046],[.24,BY-.14],[.2,BY-.145],[.17,BY-.08]],.03,m.poly,g,.003);                  // grip
    guard(g,.07,.15,m.park,.03,BY-.05);
    // handguard
    const hgL=m4?.18:.3,hz=-.07-hgL/2;
    if(m4){prof([[-.07,BY+.034],[-.07-hgL,BY+.034],[-.07-hgL,BY-.034],[-.07,BY-.034]],.05,m.park,g,.003);for(let i=0;i<10;i++)box(.054,.004,.008,m.black,g,0,BY+.032,-.08-i*.017);for(const s of[-1,1])for(let i=0;i<10;i++)box(.004,.03,.008,m.black,g,s*.027,BY,-.08-i*.017)}
    else if(a1){const hg=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,hgL,3),m.poly);hg.rotation.x=PI/2;hg.rotation.z=PI;hg.position.set(0,BY+.002,hz);g.add(hg);hg.castShadow=true;ring(-.07,.032,.006,m.park,g,BY)}
    else{tube(hgL,.031,m.poly,g,0,BY,hz,14);for(let i=0;i<9;i++)ring(-.09-i*.03,.0315,.0022,m.black,g,BY);ring(-.07,.034,.006,m.park,g,BY)}
    tubeT(bl,.0115,.0085,m.park,g,0,BY,mz+bl/2);bore(g,mz,.0085);
    // birdcage flash hider
    tube(.05,.011,m.park,g,0,BY,mz-.02,8);for(let i=0;i<5;i++){const b=box(.004,.004,.034,m.black,g,Math.sin(i*1.26)*.011,BY+Math.cos(i*1.26)*.011,mz-.02)}
    // triangle front sight base
    const fz=m4?-.29:-.385;prof([[fz+.012,BY+.0],[fz-.012,BY+.0],[fz-.008,BY+.06],[fz+.008,BY+.06]],.016,m.park,g,.002);box(.003,.012,.003,m.steel,g,0,BY+.064,fz);for(const s of[-1,1])box(.003,.02,.008,m.park,g,s*.01,BY+.056,fz);
    // sights / optic
    if(o.optic){for(let i=0;i<14;i++)box(.024,.004,.006,m.black,g,0,BY+.038,-.04+i*.02);P.sl=null;const op=new THREE.Group();op.name='optic';g.add(op);
      {const tb=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.12,20,1,true),A.mat(0x202224,{m:.5,r:.5}));tb.material.side=THREE.DoubleSide;tb.rotation.x=PI/2;tb.position.set(0,BY+.07,.08);op.add(tb);ring(.14,.018,.0025,m.park,op,BY+.07);ring(.02,.018,.0025,m.park,op,BY+.07)}for(const z of[.04,.12])box(.026,.03,.016,m.park,op,0,BY+.048,z);tube(.008,.011,m.park,op,.02,BY+.07,.08,8).rotation.z=PI/2;
      const lens=new THREE.Mesh(new THREE.CircleGeometry(.015,18),m.glass);lens.rotation.y=PI;lens.position.set(0,BY+.07,.019);op.add(lens);
      const dot=new THREE.Mesh(new THREE.CircleGeometry(.0011,10),new THREE.MeshBasicMaterial({color:0xff2010}));dot.position.set(0,BY+.07,.02);dot.rotation.y=PI;op.add(dot);dot.renderOrder=5;
      P.sl=[BY+.07,.14,BY+.07,.02,.1];P.optic=1}
    else{box(.022,.008,.15,m.park,g,0,BY+.084,.1);box(.022,.05,.026,m.park,g,0,BY+.058,.035);for(const sd of[-1,1])box(.005,.05,.026,m.park,g,sd*.0105,BY+.058,.175);box(.022,.016,.026,m.park,g,0,BY+.042,.175);ring(.175,.006,.0018,m.park,g,BY+.064);
      P.sl=[BY+.064,.18,BY+.064,fz,.1]}
    const ch=new THREE.Group();ch.position.set(0,BY+.04,.27);g.add(ch);box(.03,.006,.02,m.park,ch,0,0,0);P.bolt=ch;P.boltZ=.27;
    box(.014,.016,.03,m.park,g,.02,BY+.016,.1);                                                                    // forward assist
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.046,.02);const ml=o.mag30?.19:.13;
    prof([[-.022,0],[.022,0],[.022+(o.mag30?.03:.0),-ml],[-.022+(o.mag30?.03:.0),-ml]],.024,m.park,mg,.002);box(.026,.008,.05,m.park,mg,o.mag30?0:0,-ml,(o.mag30?.03:0)+0);P.mag=mg;
    anchor(P,g,'grip',0,BY-.09,.2);anchor(P,g,'fore',0,BY-.03,m4?-.12:-.16);anchor(P,g,'eject',.024,BY+.02,.07);P.sight105=1}
  else{ // FAL, G3, M14, Galil: battle rifles
    const fal=k==='fal',m14=k==='m14';
    if(m14){stock(g,{bz:.53,wz:.17,fz:-.32,top:.016,rz:-.07,deep:.112,semiPistol:1},o.fur||m.wood);buttplate(g,.53,.03,-.125,m.park);box(.038,.04,.24,m.park,g,0,BY+.006,.05);prof([[-.08,BY+.024],[-.3,BY+.02],[-.3,BY+.004],[-.08,BY+.004]],.034,m.poly,g,.003)}
    else{prof([[.2,BY+.03],[-.12,BY+.03],[-.12,BY-.03],[.2,BY-.03]],.042,m.park,g,.003);
      prof([[.2,BY+.02],[.56,BY+.0],[.56,BY-.13],[.42,BY-.09],[.2,BY-.03]],.044,o.fur||m.poly,g,.005);buttplate(g,.56,BY,BY-.13,m.rubber);
      prof([[.13,BY-.03],[.17,BY-.03],[.21,BY-.125],[.17,BY-.13],[.14,BY-.07]],.03,o.fur||m.poly,g,.003);
      prof([[-.12,BY+.024],[-.36,BY+.02],[-.36,BY-.03],[-.12,BY-.035]],.05,o.fur||m.poly,g,.004);
      if(fal){box(.016,.012,.08,m.park,g,0,BY+.044,-.02);box(.008,.026,.012,m.park,g,0,BY+.034,-.02)}
      else{tube(-.12-(mz+.1),.011,m.park,g,0,BY+.03,(-.12+mz+.1)/2,10);const dr=cyl(.016,.016,.022,m.park,g,0,BY+.05,.12,12);dr.rotation.z=PI/2;box(.014,.012,.02,m.park,g,-.02,BY+.036,-.13)}}
    guard(g,.04,.12,m.park,.03,BY-.04);
    tubeT(bl,.0125,.0095,m.park,g,0,BY,mz+bl/2);bore(g,mz,.0095);tube(.07,.013,m.park,g,0,BY,mz-.02,8);
    for(const s of[-1,1])box(.003,.028,.012,m.park,g,s*.01,BY+.04,mz+.06);box(.003,.022,.004,m.steel,g,0,BY+.04,mz+.06);
    box(.024,.012,.03,m.park,g,0,BY+.032,.12);for(const sd of[-1,1])box(.004,.028,.026,m.park,g,sd*.012,BY+.05,.12);ring(.12,.006,.0018,m.park,g,BY+.05);
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.03,-.01);prof([[-.03,0],[.03,0],[.036,-.11],[-.026,-.11]],.026,m.park,mg,.002);box(.03,.006,.064,m.park,mg,0,-.11,.003);P.mag=mg;
    const ch=new THREE.Group();ch.position.set(-.024,BY+.02,-.06);g.add(ch);box(.01,.01,.03,m.steel,ch,0,0,0);box(.022,.01,.01,m.steel,ch,-.01,0,-.012);P.bolt=ch;P.boltZ=-.06;
    P.sl=[BY+.05,.12,BY+.05,mz+.06,.14];anchor(P,g,'grip',0,BY-.08,.18);anchor(P,g,'fore',0,BY-.03,-.17);anchor(P,g,'eject',.03,BY+.02,.03)}
  swivel(g,BY-.03,mz+.2);anchor(P,g,'muzzle',0,BY,mz-.04);return{g,P}}

// SUBMACHINE GUNS
function smg(o){const g=new THREE.Group(),P={},m=mats(),k=o.kind;let mz;
  if(k==='thompson'){prof([[.13,BY+.03],[-.12,BY+.03],[-.12,BY-.03],[.13,BY-.03]],.04,m.blued,g,.003);
    prof([[.14,BY+.01],[.5,BY-.01],[.5,BY-.12],[.36,BY-.08],[.14,BY-.04]],.042,m.walnut,g,.005);buttplate(g,.5,BY-.01,BY-.12,m.blued);
    prof([[.07,BY-.03],[.11,BY-.03],[.15,BY-.13],[.11,BY-.135],[.08,BY-.07]],.03,m.walnut,g,.003);
    tube(.26,.0105,m.blued,g,0,BY,-.25,10);for(let i=0;i<12;i++)ring(-.14-i*.016,.0165,.0035,m.blued,g,BY);                          // finned barrel
    tube(.05,.019,m.blued,g,0,BY,-.4,10);for(let i=0;i<3;i++)box(.04,.004,.006,m.black,g,0,BY+.012,-.39-i*.012);                      // compensator
    prof([[-.17,BY-.03],[-.2,BY-.03],[-.21,BY-.12],[-.17,BY-.12]],.03,m.walnut,g,.003);                                              // vertical foregrip
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.03,-.04);
    if(o.drum){const d=cyl(.07,.07,.03,m.blued,mg,0,-.07,0,18);d.rotation.z=PI/2}else{prof([[-.02,0],[.02,0],[.02,-.2],[-.02,-.2]],.024,m.blued,mg,.002)}
    P.mag=mg;box(.01,.012,.01,m.steel,g,0,BY+.034,-.38);box(.014,.016,.012,m.blued,g,0,BY+.038,.1);
    const ch=new THREE.Group();ch.position.set(0,BY+.032,-.02);g.add(ch);sph(.008,m.bright,ch,0,0,0);P.bolt=ch;P.boltZ=-.02;
    mz=-.43;P.sl=[BY+.048,.1,BY+.04,-.38,.2];anchor(P,g,'grip',0,BY-.08,.11);anchor(P,g,'fore',0,BY-.07,-.19)}
  else if(k==='mp40'){tube(.26,.02,m.blued,g,0,BY,.0,12);for(let i=0;i<10;i++)ring(-.03+i*.02,.021,.002,m.black,g,BY);
    box(.034,.03,.1,m.blued,g,0,BY-.012,.08);prof([[.1,BY-.02],[.15,BY-.02],[.17,BY-.12],[.13,BY-.125],[.11,BY-.06]],.03,m.bake,g,.003);
    prof([[-.02,BY-.022],[.1,BY-.022],[.1,BY-.05],[-.02,BY-.05]],.03,m.bake,g,.003);                                                // bakelite lower
    for(const s of[-1,1]){const r=box(.006,.006,.26,m.blued,g,s*.022,BY-.03,.29)}box(.05,.04,.008,m.blued,g,0,BY-.05,.42);              // folding stock arms and butt
    tube(.14,.0105,m.blued,g,0,BY,-.2,10);box(.016,.024,.03,m.blued,g,0,BY-.024,-.23);                                                 // barrel and rest bar
    const h=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.018,10,1,true,-PI/2,PI),m.blued);h.rotation.x=PI/2;h.position.set(0,BY+.016,-.26);g.add(h);
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.02,-.06);prof([[-.014,0],[.014,0],[.014,-.24],[-.014,-.24]],.022,m.blued,mg,.002);box(.03,.034,.05,m.blued,g,0,BY-.03,-.06);P.mag=mg;
    const ch=new THREE.Group();ch.position.set(-.024,BY,.04);g.add(ch);box(.022,.01,.01,m.steel,ch,0,0,0);P.bolt=ch;P.boltZ=.04;
    box(.012,.018,.012,m.blued,g,0,BY+.026,.1);mz=-.27;P.sl=[BY+.032,.1,BY+.028,-.26,.2];anchor(P,g,'grip',0,BY-.08,.14);anchor(P,g,'fore',0,BY-.04,-.07)}
  else if(k==='ppsh'){prof([[.13,BY+.0],[.48,BY-.015],[.48,BY-.13],[.3,BY-.08],[.18,BY-.05],[-.1,BY-.04],[-.1,BY-.012],[.13,BY-.012]],.044,m.birch,g,.005);buttplate(g,.48,BY-.015,BY-.13,m.blued);
    box(.036,.034,.24,m.blued,g,0,BY+.012,.02);tube(.2,.021,m.blued,g,0,BY+.01,-.2,12);for(let i=0;i<5;i++)for(const s of[-1,1])box(.004,.012,.024,m.black,g,s*.021,BY+.01,-.13-i*.035);
    const comp=box(.04,.03,.03,m.blued,g,0,BY+.01,-.31);
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.03,-.03);if(o.drum!==false){const d=cyl(.085,.085,.03,m.blued,mg,0,-.08,0,20);d.rotation.z=PI/2}else prof([[-.02,0],[.02,0],[.05,-.18],[.01,-.19]],.024,m.blued,mg,.002);P.mag=mg;
    box(.012,.012,.012,m.blued,g,0,BY+.036,-.3);box(.016,.018,.016,m.blued,g,0,BY+.034,.06);guard(g,.05,.12,m.blued,.03,BY-.045);
    const ch=new THREE.Group();ch.position.set(.024,BY+.01,.05);g.add(ch);box(.012,.008,.012,m.steel,ch,0,0,0);P.bolt=ch;P.boltZ=.05;
    mz=-.33;P.sl=[BY+.044,.06,BY+.042,-.3,.24];anchor(P,g,'grip',0,BY-.07,.16);anchor(P,g,'fore',0,BY-.05,-.08)}
  else if(k==='sten'){tube(.32,.019,m.park,g,0,BY,-.02,12);tube(.1,.012,m.park,g,0,BY,-.22,10);for(let i=0;i<6;i++)box(.04,.004,.006,m.black,g,0,BY+.012,-.2-i*.012);
    const b1=box(.008,.008,.3,m.park,g,0,BY-.04,.28);b1.rotation.x=-.12;box(.008,.06,.008,m.park,g,0,BY-.045,.42);box(.05,.012,.008,m.park,g,0,BY-.075,.42);        // skeleton stock
    const mg=new THREE.Group();g.add(mg);mg.position.set(-.02,BY,-.1);const mm=box(.06,.02,.03,m.park,mg,-.04,0,0);const m2=box(.18,.022,.03,m.park,mg,-.1,0,0);P.mag=mg;
    prof([[.06,BY-.02],[.12,BY-.02],[.12,BY-.03],[.06,BY-.03]],.008,m.park,g);guard(g,.06,.12,m.park,.026,BY-.026);
    mz=-.27;P.sl=[BY+.03,.1,BY+.03,-.22,.2];box(.01,.012,.008,m.park,g,0,BY+.024,-.22);box(.012,.012,.01,m.park,g,0,BY+.024,.1);
    const ch=new THREE.Group();ch.position.set(.024,BY,.04);g.add(ch);box(.024,.008,.008,m.steel,ch,0,0,0);P.bolt=ch;P.boltZ=.04;
    anchor(P,g,'grip',0,BY-.04,.12);anchor(P,g,'fore',0,BY-.02,-.12)}
  else{ // M3 grease gun, Uzi, MAT-49, Suomi, Type 100, PPS: boxy stamped guns
    const L=o.L||.3;prof([[.12,BY+.026],[.12-L,BY+.026],[.12-L,BY-.03],[.12,BY-.03]],.042,o.wood?m.wood:m.park,g,.004);
    if(o.wood){prof([[.12,BY+.01],[.46,BY-.01],[.46,BY-.12],[.3,BY-.07],[.12,BY-.04]],.042,m.wood,g,.005)}
    else{const b=box(.008,.008,.3,m.park,g,0,BY,.27);box(.05,.05,.008,m.park,g,0,BY-.02,.42)}
    if(o.gripMag)prof([[.03,BY-.03],[.1,BY-.03],[.115,BY-.13],[.045,BY-.13]],.036,m.poly,g,.004);else prof([[.05,BY-.03],[.09,BY-.03],[.12,BY-.12],[.08,BY-.125],[.06,BY-.07]],.03,m.park,g,.003);
    tube(o.bl||.12,.0105,m.park,g,0,BY,.12-L-(o.bl||.12)/2,10);
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.03,o.magZ||-.06);prof([[-.016,0],[.016,0],[.016+(o.curve||0),-.2],[-.016+(o.curve||0),-.2]],.024,m.park,mg,.002);P.mag=mg;
    const ch=new THREE.Group();ch.position.set(0,BY+.03,.0);g.add(ch);box(.012,.008,.02,m.steel,ch,0,0,0);P.bolt=ch;P.boltZ=0;
    mz=.12-L-(o.bl||.12);box(.004,.014,.008,m.park,g,0,BY+.032,mz+.04);box(.014,.014,.012,m.park,g,0,BY+.034,.08);
    P.sl=[BY+.04,.08,BY+.04,mz+.04,.2];anchor(P,g,'grip',0,BY-.08,.1);anchor(P,g,'fore',0,BY-.04,o.magZ||-.06)}
  bore(g,mz,.009);anchor(P,g,'muzzle',0,BY,mz);anchor(P,g,'eject',.025,BY+.02,.02);P.sight105=1;return{g,P}}

// MACHINE GUNS
function mgun(o){const g=new THREE.Group(),P={},m=mats(),k=o.kind,L=o.L||.95;let mz=-L+.3;
  const recv=(len,h,mat=m.park)=>prof([[.16,BY+h],[.16-len,BY+h],[.16-len,BY-.04],[.16,BY-.04]],o.rw||.05,mat,g,.003);
  const wstock=(mat)=>{prof([[.16,BY+.012],[.52,BY-.01],[.52,BY-.13],[.36,BY-.08],[.16,BY-.04]],.042,mat,g,.005);buttplate(g,.52,BY-.01,BY-.13,m.park)};
  const pgrip=(mat,z=.08)=>prof([[z,BY-.04],[z+.04,BY-.04],[z+.08,BY-.14],[z+.04,BY-.145],[z+.01,BY-.08]],.03,mat,g,.003);
  const bipod=(z,len=.26)=>{box(.03,.016,.02,m.park,g,0,BY-.02,z);for(const s of[-1,1]){const l=cyl(.0045,.0045,len,m.park,g,s*.012,BY-.032,z-len/2+.01,6);l.rotation.x=PI/2-.05;box(.014,.012,.018,m.park,g,s*.012,BY-.036,z-len+.01)}};
  const belt=(z)=>{for(let i=0;i<8;i++){const c=cyl(.0055,.0055,.05,m.brass,g,-.04-i*.011,BY-.005-i*i*.0018,z,6);c.rotation.x=PI/2}};
  if(k==='water'){ // Maxim / Vickers / MG08: water jacket
    recv(.3,.05,o.brass?m.brass:m.park);tube(.42,.042,o.brass?m.brass:m.park,g,0,BY+.005,-.35,16);for(const z of[-.15,-.56])ring(z,.044,.005,m.park,g,BY+.005);
    tube(.06,.016,m.park,g,0,BY+.005,-.59,8);box(.02,.03,.03,m.brass,g,0,BY+.05,-.2);                                   // filler cap
    for(const s of[-1,1]){const h=box(.012,.012,.08,m.wood,g,s*.035,BY-.01,.2);}box(.08,.012,.012,m.park,g,0,BY-.01,.24);        // spade grips
    belt(.0);mz=-.62;P.sl=[BY+.07,.1,BY+.06,-.5,.3];anchor(P,g,'grip',.035,BY-.01,.22);anchor(P,g,'fore',-.035,BY-.01,.22)}
  else if(k==='lewis'){recv(.22,.05);wstock(m.wood);pgrip(m.wood);tube(.5,.04,m.park,g,0,BY,-.3,16);for(let i=0;i<14;i++)ring(-.08-i*.032,.041,.003,m.black,g,BY);
    tube(.06,.014,m.park,g,0,BY,-.58,8);const pan=cyl(.11,.11,.03,m.park,g,0,BY+.07,.0,22);sph(.02,m.park,g,0,BY+.09,0);P.mag=pan;bipod(-.45);
    mz=-.61;P.sl=[BY+.06,.12,BY+.05,-.5,.3];anchor(P,g,'grip',0,BY-.08,.11);anchor(P,g,'fore',0,BY-.04,-.15)}
  else if(k==='chauchat'){recv(.3,.04);wstock(m.wood);pgrip(m.wood);tube(.5,.026,m.park,g,0,BY,-.36,12);
    const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.04,-.08);const hm=new THREE.Mesh(new THREE.TorusGeometry(.1,.016,6,16,PI*.55),m.park);hm.rotation.set(0,PI/2,-.2);hm.position.set(0,-.1,-.02);mg.add(hm);P.mag=mg;bipod(-.45);
    mz=-.62;P.sl=[BY+.05,.1,BY+.04,-.55,.3];anchor(P,g,'grip',0,BY-.08,.11);anchor(P,g,'fore',0,BY-.03,-.25)}
  else if(k==='mg42'||k==='mg34'){recv(.42,.05);prof([[.16,BY+.02],[.46,BY-.0],[.46,BY-.11],[.33,BY-.07],[.16,BY-.035]],.04,m.bake,g,.005);buttplate(g,.46,BY,BY-.11,m.park);pgrip(m.bake,.04);
    if(k==='mg42'){prof([[-.26,BY+.03],[-.62,BY+.03],[-.62,BY-.03],[-.26,BY-.03]],.05,m.park,g,.002);for(let i=0;i<6;i++){box(.052,.014,.03,m.black,g,0,BY+.012,-.3-i*.05);box(.052,.014,.03,m.black,g,0,BY-.012,-.32-i*.05)}box(.04,.04,.03,m.park,g,0,BY,-.64)}
    else{tube(.36,.026,m.park,g,0,BY,-.44,12);for(let i=0;i<9;i++)for(const s of[-1,1])box(.004,.012,.02,m.black,g,s*.026,BY,-.3-i*.035)}
    box(.06,.02,.24,m.park,g,0,BY+.06,.02);belt(.0);bipod(-.5);mz=-.68;P.sl=[BY+.08,.08,BY+.07,-.6,.3];anchor(P,g,'grip',0,BY-.09,.08);anchor(P,g,'fore',0,BY+.04,.0)}
  else if(k==='m1919'||k==='m60'||k==='pkm'||k==='fnmag'||k==='m249'||k==='rpd'||k==='dp'){
    const mod=k==='m60'||k==='pkm'||k==='fnmag'||k==='m249';recv(.34,.045);
    if(k==='m1919'){tube(.4,.026,m.park,g,0,BY,-.42,12);for(let i=0;i<10;i++)for(const s of[-1,1])box(.004,.01,.02,m.black,g,s*.026,BY,-.26-i*.032);prof([[.16,BY+.01],[.46,BY-.01],[.46,BY-.1],[.16,BY-.04]],.04,m.wood,g,.004);pgrip(m.park,.04)}
    else if(k==='dp'){wstock(m.wood);tube(.42,.03,m.park,g,0,BY,-.4,12);for(let i=0;i<12;i++)ring(-.22-i*.03,.031,.002,m.black,g,BY);const pan=cyl(.12,.12,.024,m.park,g,0,BY+.06,.0,24);P.mag=pan;}
    else if(k==='rpd'){wstock(m.wood);prof([[-.18,BY+.02],[-.4,BY+.016],[-.4,BY-.03],[-.18,BY-.035]],.04,m.wood,g,.004);tube(.26,.012,m.park,g,0,BY,-.53,10);const d=cyl(.06,.06,.05,m.park,g,0,BY-.1,-.06,18);d.rotation.z=PI/2;P.mag=d;}
    else{const fs=k==='pkm'?m.wood:m.poly;prof([[.16,BY+.016],[.5,BY-.0],[.5,BY-.12],[.36,BY-.08],[.16,BY-.035]],.042,fs,g,.005);buttplate(g,.5,BY,BY-.12,m.rubber);pgrip(m.poly,.06);
      prof([[-.18,BY+.024],[-.36,BY+.02],[-.36,BY-.03],[-.18,BY-.034]],.05,m.poly,g,.004);tube(.32,.012,m.park,g,0,BY,-.52,10);tube(.06,.014,m.park,g,0,BY,-.7,8);
      if(k==='m249'){box(.08,.1,.1,m.tan,g,.0,BY-.1,-.02);P.mag=g.children[g.children.length-1]}else{const bx=box(.06,.1,.1,k==='pkm'?m.odg:m.odg,g,.04,BY-.09,.0);P.mag=bx}
      box(.014,.02,.03,m.park,g,0,BY+.05,-.1)}
    belt(.02);bipod(-.4);mz=k==='m1919'?-.64:k==='dp'||k==='rpd'?-.68:-.73;P.sl=[BY+.06,.1,BY+.05,mz+.05,.3];box(.004,.02,.006,m.park,g,0,BY+.035,mz+.05);
    anchor(P,g,'grip',0,BY-.09,.1);anchor(P,g,'fore',0,BY-.03,-.25)}
  else if(k==='bar'||k==='bren'||k==='type99'){recv(.32,.045);wstock(k==='bren'?m.wood2:m.wood);pgrip(m.wood,.04);tube(.36,.02,m.park,g,0,BY,-.42,12);
    if(k==='bar'){prof([[-.16,BY+.02],[-.38,BY+.016],[-.38,BY-.03],[-.16,BY-.035]],.04,m.wood,g,.004);const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.04,-.02);prof([[-.03,0],[.03,0],[.03,-.09],[-.03,-.09]],.03,m.park,mg,.002);P.mag=mg}
    else{const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY+.04,-.04);prof([[-.04,0],[.04,0],[.07,.15],[-.02,.17]],.026,m.park,mg,.002);P.mag=mg;for(let i=0;i<8;i++)ring(-.3-i*.025,.022,.002,m.black,g,BY);box(.03,.03,.04,m.park,g,0,BY+.02,-.18)}
    bipod(-.48);mz=-.64;box(.004,.02,.006,m.park,g,k==='bren'?-.04:0,BY+.035,-.58);P.sl=k==='bren'?null:[BY+.05,.1,BY+.05,-.58,.3];anchor(P,g,'grip',0,BY-.09,.1);anchor(P,g,'fore',0,BY-.04,-.25)}
  else if(k==='gatling'){for(let i=0;i<6;i++){const a=i/6*PI*2;tube(.75,.007,m.steel,g,Math.cos(a)*.03,BY+Math.sin(a)*.03,-.32,8)}for(const z of[-.05,-.4,-.68])ring(z,.04,.006,m.brass,g,BY);
    box(.1,.1,.18,m.brass,g,0,BY,.1);const cr=box(.012,.1,.012,m.steel,g,.07,BY-.02,.12);box(.03,.08,.06,m.park,g,0,BY+.09,.04);mz=-.7;P.sl=[BY+.06,.12,BY+.05,-.6,.3];
    anchor(P,g,'grip',.07,BY-.06,.12);anchor(P,g,'fore',-.05,BY,.08)}
  bore(g,mz,.009);anchor(P,g,'muzzle',0,BY,mz);if(!P.mag){const bx=box(.06,.1,.1,m.odg,g,.06,BY-.07,.0);P.mag=bx}
  const ch=new THREE.Group();ch.position.set(.03,BY+.01,.0);g.add(ch);box(.012,.012,.02,m.steel,ch,0,0,0);P.bolt=ch;P.boltZ=0;P.sight105=1;return{g,P}}

/* ===================================================================== the catalogue ===================================================================== */
const W=()=>mats();
const GUNS={
// muskets and rifled muskets
arquebus:{n:'Matchlock arquebus',f:'musket',b:()=>musket({bl:1.0,lock:'match',brass:0,wood:W().dark,forend:.06})},
tanegashima:{n:'Tanegashima matchlock',f:'musket',b:()=>musket({bl:.95,lock:'match',brass:1,wood:W().dark,forend:.03})},
matchlock:{n:'Matchlock musket',f:'musket',b:()=>musket({bl:1.12,lock:'match',brass:0,wood:W().wood})},
flintlock:{n:'Flintlock musket',f:'musket',b:()=>musket({bl:1.1,lock:'flint',brass:0,bands:[.06,.35,.7]})},
brownbess:{n:'Brown Bess musket',f:'musket',b:()=>musket({bl:1.17,lock:'flint',brass:1,bright:1,wood:W().walnut})},
charleville:{n:'Charleville musket',f:'musket',b:()=>musket({bl:1.13,lock:'flint',brass:0,bright:1,bands:[.06,.36,.72],stud:1})},
potsdam:{n:'Potsdam musket',f:'musket',b:()=>musket({bl:1.04,lock:'flint',brass:1,wood:W().dark})},
russianmusket:{n:'Tula flintlock musket',f:'musket',b:()=>musket({bl:1.08,lock:'flint',brass:1,bands:[.06,.4,.72]})},
jezail:{n:'Jezail',f:'musket',b:()=>musket({bl:1.2,lock:'flint',brass:1,wood:W().wood2})},
baker:{n:'Baker rifle',f:'musket',b:()=>musket({bl:.76,lock:'flint',brass:1,wood:W().walnut,leaf:1})},
longrifle:{n:'Pennsylvania long rifle',f:'musket',b:()=>musket({bl:1.1,lock:'flint',brass:1,wood:W().birch,forend:.02})},
springfield61:{n:'Springfield Model 1861',f:'musket',rifled:1,b:()=>musket({bl:1.02,lock:'perc',brass:0,bright:1,bands:[.06,.4,.75],leaf:1,stud:1,wood:W().walnut})},
enfield53:{n:'Pattern 1853 Enfield',f:'musket',rifled:1,b:()=>musket({bl:.99,lock:'perc',brass:1,bands:[.06,.38,.72],leaf:1,wood:W().walnut})},
minie:{n:'Minié rifle',f:'musket',rifled:1,b:()=>musket({bl:1.0,lock:'perc',brass:0,bands:[.06,.38,.72],leaf:1})},
percussion:{n:'Percussion musket',f:'musket',b:()=>musket({bl:1.04,lock:'perc',brass:0,bands:[.06,.38,.72]})},
// single-shot breechloaders
dreyse:{n:'Dreyse needle gun',f:'breech',b:()=>breech({kind:'needle',bl:.9,bands:[.12,.42],brass:1})},
chassepot:{n:'Chassepot',f:'breech',b:()=>breech({kind:'chassepot',bl:.82,bands:[.1,.4]})},
gras:{n:'Gras rifle',f:'breech',b:()=>breech({kind:'chassepot',bl:.82,bands:[.1,.4]})},
berdan:{n:'Berdan rifle',f:'breech',b:()=>breech({kind:'chassepot',bl:.83,bands:[.1,.42]})},
murata:{n:'Murata rifle',f:'breech',b:()=>breech({kind:'chassepot',bl:.8,bands:[.1,.4]})},
martini:{n:'Martini–Henry',f:'breech',b:()=>breech({kind:'martini',bl:.85,bands:[.12,.4],wood:W().walnut})},
snider:{n:'Snider–Enfield',f:'breech',b:()=>breech({kind:'snider',bl:.93,bands:[.1,.42,.72],brass:1,wood:W().walnut})},
rolling:{n:'Remington rolling block',f:'breech',b:()=>breech({kind:'rolling',bl:.9,bands:[.12,.44]})},
sharps:{n:'Sharps carbine',f:'breech',b:()=>breech({kind:'rolling',bl:.56,bands:[.1],brass:1,wood:W().walnut,forend:.2})},
springfield73:{n:'Springfield Model 1873',f:'breech',b:()=>breech({kind:'rolling',bl:.83,bands:[.12,.42],wood:W().walnut})},
// bolt-action rifles
smle:{n:'Lee–Enfield No. 1 Mk III',f:'bolt',b:()=>boltRifle({bl:.68,nosecap:1,fz:-.62,hg:-.6,box:1,cock:1,brassButt:1,semiPistol:1,rod:0,lug:0,wood:W().walnut})},
leemetford:{n:'Lee–Metford',f:'bolt',b:()=>boltRifle({bl:.82,box:1,cock:1,brassButt:1,semiPistol:1,hg:-.5,bands:[.1,.45],ears:1,wood:W().walnut})},
gew98:{n:'Gewehr 98',f:'bolt',b:()=>boltRifle({bl:.82,pistol:1,hg:-.45,bands:[.08,.38],ears:0,rod:1,lug:1,cockKnob:1,wood:W().walnut})},
k98:{n:'Karabiner 98k',f:'bolt',b:()=>boltRifle({bl:.66,bent:1,semiPistol:1,hg:-.38,bands:[.06,.25],hood:1,rod:1,cockKnob:1,wood:W().wood})},
mauser93:{n:'Mauser Model 1893',f:'bolt',b:()=>boltRifle({bl:.76,semiPistol:1,hg:-.4,bands:[.08,.36],rod:1,wood:W().walnut})},
mosin:{n:'Mosin–Nagant M1891/30',f:'bolt',b:()=>boltRifle({bl:.82,hex:1,hg:-.45,bands:[.1,.42],hood:1,cockKnob:1,box:1,rod:1,wood:W().birch})},
mosin91:{n:'Mosin–Nagant M1891',f:'bolt',b:()=>boltRifle({bl:.86,hex:0,hg:-.45,bands:[.1,.44],cockKnob:1,box:1,rod:1,wood:W().birch})},
m1903:{n:'M1903 Springfield',f:'bolt',b:()=>boltRifle({bl:.72,semiPistol:0,hg:-.45,bands:[.08,.32],cockKnob:1,rod:0,wood:W().walnut})},
krag:{n:'Krag–Jørgensen',f:'bolt',b:()=>boltRifle({bl:.76,hg:-.45,bands:[.08,.36],cock:1,wood:W().walnut})},
arisaka:{n:'Arisaka Type 38',f:'bolt',b:()=>boltRifle({bl:.84,dust:1,hg:-.48,bands:[.08,.42],cockKnob:1,rod:1,semiPistol:1,wood:W().wood2})},
arisaka99:{n:'Arisaka Type 99',f:'bolt',b:()=>boltRifle({bl:.72,dust:1,hg:-.4,bands:[.06,.32],cockKnob:1,rod:1,semiPistol:1,wood:W().wood2})},
lebel:{n:'Lebel Model 1886',f:'bolt',b:()=>boltRifle({bl:.86,hg:-.2,bands:[.1,.44],cockKnob:1,rod:1,wood:W().walnut})},
carcano:{n:'Carcano M91',f:'bolt',b:()=>boltRifle({bl:.76,hg:-.42,bands:[.08,.36],cock:1,box:1,rod:1,wood:W().wood})},
mas36:{n:'MAS-36',f:'bolt',b:()=>boltRifle({bl:.6,bent:1,hg:-.32,bands:[.06,.22],peep:1,rod:1,wood:W().wood})},
hanyang:{n:'Hanyang 88',f:'bolt',b:()=>boltRifle({bl:.8,hg:-.45,bands:[.08,.4],rod:1,wood:W().wood})},
m1903scope:{n:'M1903A4 sniper rifle',f:'bolt',b:()=>boltRifle({bl:.72,hg:-.45,bands:[.08,.32],cockKnob:1,scope:1,wood:W().walnut})},
// semi-automatic rifles and carbines
garand:{n:'M1 Garand',f:'semi',b:()=>semiRifle({bl:.79,hg:-.42,clip:'enbloc',gas:'under',peep:1,semiPistol:1,bands:[.12],wood:W().walnut})},
m1carbine:{n:'M1 carbine',f:'semi',b:()=>semiRifle({bl:.6,bz:.48,hg:-.3,mag:.1,magZ:.0,peep:1,semiPistol:1,bands:[.12],wood:W().walnut})},
sks:{n:'SKS',f:'semi',b:()=>semiRifle({bl:.74,hg:-.38,clip:'strip',gas:'over',gasL:.3,bayonet:'fold',bands:[.12],semiPistol:1,wood:W().birch})},
svt40:{n:'SVT-40',f:'semi',b:()=>semiRifle({bl:.84,hg:-.4,mag:.1,brake:1,gas:'over',gasL:.2,rod:1,semiPistol:1,wood:W().birch})},
g43:{n:'Gewehr 43',f:'semi',b:()=>semiRifle({bl:.8,hg:-.38,mag:.1,gas:'over',gasL:.3,semiPistol:1,wood:W().wood})},
mas49:{n:'MAS-49',f:'semi',b:()=>semiRifle({bl:.76,hg:-.36,mag:.1,peep:1,gas:'over',gasL:.25,semiPistol:1,wood:W().wood})},
// assault and battle rifles
m16a1:{n:'M16A1',f:'ar',b:()=>assault({kind:'ar15',v:'a1',bl:.52,mz:.46})},
m16a2:{n:'M16A2',f:'ar',b:()=>assault({kind:'ar15',v:'a2',bl:.52,mz:.46,mag30:1})},
m4:{n:'M4 carbine',f:'ar',b:()=>assault({kind:'ar15',v:'m4',bl:.38,mz:.33,mag30:1,optic:1})},
m4iron:{n:'M4 carbine',f:'ar',b:()=>assault({kind:'ar15',v:'m4',bl:.38,mz:.33,mag30:1})},
ak47:{n:'AK-47',f:'ar',b:()=>assault({kind:'ak',bl:.42,mz:.44,fur:W().wood})},
akm:{n:'AKM',f:'ar',b:()=>assault({kind:'ak',bl:.42,mz:.44,fur:W().wood2,brake:'slant',ribs:1})},
type56:{n:'Type 56',f:'ar',b:()=>assault({kind:'ak',bl:.42,mz:.44,fur:W().wood,ribs:0})},
ak74:{n:'AK-74',f:'ar',b:()=>assault({kind:'ak',bl:.42,mz:.46,fur:W().plum,brake:'74',ribs:1,magM:W().plum})},
ak74m:{n:'AK-74M',f:'ar',b:()=>assault({kind:'ak',bl:.42,mz:.46,fur:W().poly,brake:'74',ribs:1,magM:W().poly})},
aks74u:{n:'AKS-74U',f:'ar',b:()=>assault({kind:'ak',bl:.2,mz:.24,fur:W().plum,fold:1,magM:W().plum})},
fal:{n:'FN FAL',f:'ar',b:()=>assault({kind:'fal',bl:.53,mz:.52,fur:W().poly})},
l1a1:{n:'L1A1 SLR',f:'ar',b:()=>assault({kind:'fal',bl:.53,mz:.52,fur:W().poly})},
falwood:{n:'FN FAL',f:'ar',b:()=>assault({kind:'fal',bl:.53,mz:.52,fur:W().wood})},
g3:{n:'Heckler & Koch G3',f:'ar',b:()=>assault({kind:'g3',bl:.45,mz:.5,fur:W().poly})},
galil:{n:'IMI Galil',f:'ar',b:()=>assault({kind:'g3',bl:.46,mz:.46,fur:W().wood})},
m14:{n:'M14',f:'ar',b:()=>assault({kind:'m14',bl:.56,mz:.54,fur:W().wood})},
// submachine guns
thompson:{n:'Thompson M1928',f:'smg',b:()=>smg({kind:'thompson',drum:0})},
thompsondrum:{n:'Thompson with drum',f:'smg',b:()=>smg({kind:'thompson',drum:1})},
mp40:{n:'MP 40',f:'smg',b:()=>smg({kind:'mp40'})},
ppsh:{n:'PPSh-41',f:'smg',b:()=>smg({kind:'ppsh'})},
sten:{n:'Sten',f:'smg',b:()=>smg({kind:'sten'})},
m3:{n:'M3 grease gun',f:'smg',b:()=>smg({kind:'box',L:.22,bl:.2,magZ:-.04})},
mat49:{n:'MAT-49',f:'smg',b:()=>smg({kind:'box',L:.26,bl:.16,magZ:-.08})},
uzi:{n:'Uzi',f:'smg',b:()=>smg({kind:'box',L:.3,bl:.06,magZ:.072,gripMag:1})},
suomi:{n:'Suomi KP/-31',f:'smg',b:()=>smg({kind:'box',L:.2,bl:.26,wood:1,magZ:-.04})},
type100:{n:'Type 100',f:'smg',b:()=>smg({kind:'box',L:.18,bl:.22,wood:1,magZ:-.02,curve:.04})},
pps43:{n:'PPS-43',f:'smg',b:()=>smg({kind:'box',L:.26,bl:.14,magZ:-.04,curve:.05})},
// machine guns
maxim:{n:'Maxim gun',f:'mg',b:()=>mgun({kind:'water',brass:1})},
pm1910:{n:'PM M1910 Maxim',f:'mg',b:()=>mgun({kind:'water'})},
mg08:{n:'MG 08',f:'mg',b:()=>mgun({kind:'water'})},
vickers:{n:'Vickers gun',f:'mg',b:()=>mgun({kind:'water'})},
lewis:{n:'Lewis gun',f:'mg',b:()=>mgun({kind:'lewis'})},
chauchat:{n:'Chauchat',f:'mg',b:()=>mgun({kind:'chauchat'})},
m1919:{n:'Browning M1919',f:'mg',b:()=>mgun({kind:'m1919'})},
bar:{n:'Browning Automatic Rifle',f:'mg',b:()=>mgun({kind:'bar'})},
bren:{n:'Bren gun',f:'mg',b:()=>mgun({kind:'bren'})},
type99lmg:{n:'Type 99 light machine gun',f:'mg',b:()=>mgun({kind:'type99'})},
mg42:{n:'MG 42',f:'mg',b:()=>mgun({kind:'mg42'})},
mg34:{n:'MG 34',f:'mg',b:()=>mgun({kind:'mg34'})},
dp28:{n:'DP-28',f:'mg',b:()=>mgun({kind:'dp'})},
m60:{n:'M60',f:'mg',b:()=>mgun({kind:'m60'})},
rpd:{n:'RPD',f:'mg',b:()=>mgun({kind:'rpd'})},
pkm:{n:'PKM',f:'mg',b:()=>mgun({kind:'pkm'})},
fnmag:{n:'FN MAG',f:'mg',b:()=>mgun({kind:'fnmag'})},
m249:{n:'M249 SAW',f:'mg',b:()=>mgun({kind:'m249'})},
gatling:{n:'Gatling gun',f:'mg',b:()=>mgun({kind:'gatling'})}
};

/* ============================================ who carried what: [rifle, smg, machine gun, share of riflemen with smgs] ============================================ */
const S=(r,s,m,k=0)=>({r,s,m,k});
const ARMS=[
 ["Italian Wars",S('arquebus',null,null),S('arquebus',null,null)],["Spanish conquest",S('arquebus',null,null),null],["Ottoman–Habsburg",S('matchlock',null,null),S('matchlock',null,null)],
 ["Eighty Years",S('matchlock',null,null),S('matchlock',null,null)],["Imjin",S('matchlock',null,null),S('tanegashima',null,null)],["Thirty Years",S('matchlock',null,null),S('matchlock',null,null)],
 ["Ming–Qing",S('matchlock',null,null),S('matchlock',null,null)],["English Civil",S('matchlock',null,null),S('matchlock',null,null)],["Anglo-Dutch",S('matchlock',null,null),S('matchlock',null,null)],
 ["Great Turkish",S('flintlock',null,null),S('matchlock',null,null)],["Great Northern",S('flintlock',null,null),S('russianmusket',null,null)],
 ["War of the Spanish",S('brownbess',null,null),S('charleville',null,null)],["War of the Austrian",S('flintlock',null,null),S('potsdam',null,null)],["Jacobite",S('brownbess',null,null),S('charleville',null,null)],
 ["Seven Years",S('brownbess',null,null),S('charleville',null,null)],["Anglo-Mysore",S('brownbess',null,null),S('jezail',null,null)],
 ["American Revolutionary",S('charleville',null,null),S('brownbess',null,null)],["Haitian",S('charleville',null,null),S('charleville',null,null)],
 ["French Revolutionary",S('charleville',null,null),S('brownbess',null,null)],["Napoleonic",S('charleville',null,null),S('brownbess',null,null)],["Peninsular",S('brownbess',null,null),S('charleville',null,null)],
 ["Latin American",S('brownbess',null,null),S('flintlock',null,null)],["War of 1812",S('charleville',null,null),S('brownbess',null,null)],["Greek War",S('flintlock',null,null),S('jezail',null,null)],
 ["Texas",S('longrifle',null,null),S('brownbess',null,null)],["First Opium",S('brownbess',null,null),S('matchlock',null,null)],["Mexican–American",S('percussion',null,null),S('brownbess',null,null)],
 ["Taiping",S('matchlock',null,null),S('matchlock',null,null)],
 ["Crimean",S('enfield53',null,null),S('russianmusket',null,null)],["Indian Rebellion",S('enfield53',null,null),S('brownbess',null,null)],["Second Italian War",S('minie',null,null),S('minie',null,null)],
 ["American Civil",S('springfield61',null,'gatling'),S('enfield53',null,null)],["Paraguayan",S('minie',null,null),S('flintlock',null,null)],
 ["Austro-Prussian",S('dreyse',null,null),S('minie',null,null)],["Franco-Prussian",S('chassepot',null,'gatling'),S('dreyse',null,null)],["Russo-Turkish",S('berdan',null,'gatling'),S('snider',null,null)],
 ["Anglo-Zulu",S('martini',null,'gatling'),S('brownbess',null,null)],["War of the Pacific",S('rolling',null,'gatling'),S('gras',null,null)],["Mahdist",S('martini',null,'maxim'),S('rolling',null,null)],
 ["First Sino-Japanese",S('murata',null,'gatling'),S('hanyang',null,null)],
 ["Spanish–American",S('krag',null,'gatling'),S('mauser93',null,null)],["Philippine–American",S('krag',null,'gatling'),S('mauser93',null,null)],["Second Boer",S('leemetford',null,'maxim'),S('mauser93',null,null)],
 ["Boxer",S('leemetford',null,'maxim'),S('hanyang',null,null)],["Russo-Japanese",S('mosin91',null,'pm1910'),S('arisaka',null,null)],["Mexican Revolution",S('mauser93',null,'maxim'),S('mauser93',null,null)],
 ["Italo-Turkish",S('carcano',null,'maxim'),S('mauser93',null,null)],["Balkan",S('mosin91',null,'maxim'),S('mauser93',null,'maxim')],
 ["World War I",S('smle',null,'lewis'),S('gew98',null,'mg08')],["Russian Civil",S('mosin91',null,'pm1910'),S('mosin91',null,'pm1910')],["Polish–Soviet",S('gew98',null,'mg08'),S('mosin91',null,'pm1910')],
 ["Irish War",S('smle',null,'lewis'),S('smle',null,'lewis')],["Rif",S('mauser93',null,null),S('lebel',null,'chauchat')],["Chaco",S('mauser93','suomi','maxim',.1),S('mauser93',null,'maxim')],
 ["Second Italo-Ethiopian",S('mauser93',null,null),S('carcano',null,'maxim')],["Spanish Civil",S('mosin',null,'dp28'),S('mauser93',null,'mg34')],
 ["Winter War",S('mosin','suomi','pm1910',.15),S('mosin',null,'dp28')],
 ["Second Sino-Japanese",S('hanyang',null,'mg34'),S('arisaka',null,'type99lmg')],["World War II",S('garand','thompson','bar',.15),S('k98','mp40','mg42',.2)],
 ["Chinese Civil",S('garand','thompson','bar',.15),S('arisaka',null,'dp28')],["Greek Civil",S('smle','sten','bren',.1),S('mosin',null,'dp28')],
 ["First Indochina",S('mas36','mat49','fnmag',.15),S('mosin','ppsh','dp28',.15)],["Indo-Pakistani War of 1947",S('smle','sten','bren',.1),S('smle',null,'bren')],
 ["1948 Arab–Israeli",S('smle','sten','bren',.1),S('k98','sten','mg34',.1)],["Korean",S('garand','thompson','bar',.15),S('mosin','ppsh','dp28',.3)],
 ["Algerian",S('mas49','mat49','fnmag',.15),S('mas36',null,'mg34')],["Vietnam War",S('m16a1',null,'m60'),S('ak47','type56','rpd',.2)],["Suez",S('l1a1','sten','bren',.1),S('akm',null,'rpd')],
 ["Rhodesian",S('fal',null,'fnmag'),S('akm',null,'rpd')],["Six-Day",S('falwood','uzi','fnmag',.2),S('akm',null,'rpd')],["Indo-Pakistani War of 1971",S('l1a1','sten','bren',.1),S('g3',null,'mg42')],
 ["Yom Kippur",S('galil','uzi','fnmag',.15),S('akm',null,'pkm')],["Soviet–Afghan",S('ak74','aks74u','pkm',.1),S('ak47',null,'pkm')],["Iran–Iraq",S('g3',null,'mg42'),S('akm',null,'pkm')],
 ["Falklands",S('l1a1',null,'fnmag'),S('fal',null,'fnmag')],["Gulf War",S('m16a2',null,'m249'),S('akm',null,'pkm')],["Yugoslav",S('akm',null,'pkm'),S('akm',null,'pkm')],
 ["Chechen",S('ak74',null,'pkm'),S('akm',null,'pkm')],["Kosovo",S('m16a2',null,'m249'),S('akm',null,'pkm')],["War in Afghanistan",S('m4',null,'m249'),S('akm',null,'pkm')],
 ["Iraq War",S('m4',null,'m249'),S('akm',null,'pkm')],["Russo-Georgian",S('m4',null,'m249'),S('ak74m',null,'pkm')],["Syrian",S('ak74m',null,'pkm'),S('akm',null,'pkm')],
 ["Russo-Ukrainian",S('ak74m',null,'pkm'),S('ak74m',null,'pkm')],["Second Nagorno",S('ak74m',null,'pkm'),S('ak74m',null,'pkm')]];
function fallback(war,team){const y=war.s,e=war.era;if(e<2)return null;
  if(e===2)return y<1690?S('matchlock',null,null):S(team?'brownbess':'charleville',null,null);
  if(e===3)return y<1866?S('enfield53',null,null):S(team?'rolling':'martini',null,'gatling');
  if(e===4)return S(team?'mauser93':'smle',null,team?'mg08':'maxim');
  if(e===5)return team?S('mosin','ppsh','dp28',.25):S('garand','thompson','bar',.15);
  return team?S('akm',null,'pkm'):S(y<1980?'m16a1':y<2000?'m16a2':'m4',null,y<1985?'m60':'m249')}
function armsFor(war,team){if(!war)return null;team=team^((window.NMLG&&window.NMLG.flip)|0);let e=null;for(const x of ARMS)if(war.n.startsWith(x[0])&&(!e||x[0].length>e[0].length))e=x;const a=e&&e[1+team];return a||fallback(war,team)}

// a gun for a soldier: rifle, or now and then the side's submachine gun
function pickGun(war,team,role){const a=armsFor(war,team);if(!a)return null;if(role==='mg')return a.m||null;if(a.s&&Math.random()<a.k)return a.s;return a.r}
// the player's gun: the side's gun of the same family as the player's weapon, else the family's typical gun
const FAMDEF={musket:'charleville',breech:'martini',bolt:'smle',semi:'garand',ar:'m16a2',smg:'thompson',mg:'m1919'};
function playerGun(war,type,wkey){const a=armsFor(war,0)||{};
  if(/sniper|sharp/.test(wkey||''))return null;
  const ok=id=>id&&GUNS[id]&&(GUNS[id].f===type||(GUNS[id].f==='musket'&&type==='musket'))?id:null;
  if(wkey==='carbine5')return ok(war.n.startsWith('World War II')||war.n.startsWith('Korean')||war.n.startsWith('Chinese Civil')?'m1carbine':null);
  if(wkey==='carbine6')return ok(war.s>=1995?'m4iron':'m16a2');
  if(type==='breech'&&a.r&&GUNS[a.r]&&GUNS[a.r].f==='musket')return null;
  if(wkey==='rifle2')return war.n.startsWith('American Rev')||war.n.startsWith('Texas')?'longrifle':'baker';
  if(wkey==='carbine3')return war.n.startsWith('American Civil')?'sharps':null;
  if(wkey==='carbine2'||wkey==='dmr')return null;
  for(const id of[a.r,a.s])if(id&&GUNS[id]&&GUNS[id].f===type)return id;
  return null}

/* ---------- magazine sizes and handling ---------- */
const MAGS={smle:10,leemetford:10,krag:5,garand:8,sks:10,m1carbine:15,svt40:10,g43:10,mas49:10,m16a1:20,m16a2:30,m4:30,m4iron:30,ak47:30,akm:30,type56:30,ak74:30,ak74m:30,aks74u:30,
  fal:20,l1a1:20,falwood:20,g3:20,galil:35,m14:20,thompson:20,thompsondrum:50,mp40:32,ppsh:71,sten:32,m3:30,mat49:32,uzi:32,suomi:70,type100:30,pps43:35,
  lewis:47,bar:20,bren:30,type99lmg:30,dp28:47,chauchat:20,rpd:100,mg42:50,mg34:50,m60:100,pkm:100,fnmag:100,m249:100,m1919:250,maxim:250,pm1910:250,mg08:250,vickers:250,gatling:40};
// how each gun is loaded, for the reload animations
const LOADS={garand:'enbloc',sks:'strip',lewis:'pan',dp28:'pan',bren:'topmag',type99lmg:'topmag',chauchat:'mag',bar:'mag',maxim:'belt',pm1910:'belt',mg08:'belt',vickers:'belt',m1919:'belt',mg42:'belt',mg34:'belt',m60:'belt',pkm:'belt',fnmag:'belt',m249:'belt',rpd:'belt',gatling:'hopper'};
function loadOf(id){const f=GUNS[id]?GUNS[id].f:null;if(LOADS[id])return LOADS[id];if(f==='bolt')return 'strip';if(f==='musket')return 'muzzle';if(f==='breech')return 'single';return 'mag'}
// bot ballistics per gun: the family's numbers with the real magazine, smgs short-ranged and fast-firing, rifled muskets accurate
function nwFor(base,id){const d=GUNS[id];if(!d)return base;const o=Object.assign({},base);
  if(d.f==='smg')Object.assign(o,{spd:400,cd:[.07,.095],rl:2.6,dmg:24,spread:.026,burst:[4,9],bcd:[.45,1.1],kind:'ar',smg:1});
  if(d.rifled)o.spread=.016;
  if(id==='bar'||id==='chauchat'){o.burst=[3,6];o.rl=3.2;o.spread=.024}
  if(LOADS[id]==='belt')o.rl=Math.max(o.rl,6.5);
  if(MAGS[id])o.mag=MAGS[id];return o}

/* ---------- grenades: each army's own ---------- */
const GREN={smle:'mills',leemetford:'mills',l1a1:'m67',gew98:'stick',k98:'stick',garand:'mk2',m1903:'mk2',krag:'mk2',m1carbine:'mk2',mosin:'f1',mosin91:'f1',sks:'f1',svt40:'f1',
  arisaka:'type97',arisaka99:'type97',lebel:'f1',mas36:'f1',mas49:'f1',m16a1:'m67',m16a2:'m67',m4:'m67',ak47:'rgd5',akm:'rgd5',type56:'rgd5',ak74:'rgd5',ak74m:'rgd5',fal:'m67',g3:'m67',galil:'m67',carcano:'mills',mauser93:'stick',hanyang:'stick'};
function grenadeKind(war,team){const a=armsFor(war,team);if(a&&GREN[a.r])return GREN[a.r];return war&&war.era>=6?'m67':war&&war.era===5?'mk2':'mills'}
const GM={};
A.grenadeModel=function(kind){const m=mats(),g=new THREE.Group();const od=GM.od||(GM.od=M(0x4a5236,{r:.6})),gr=GM.gr||(GM.gr=M(0x3e4636,{r:.55})),ir=GM.ir||(GM.ir=M(0x3a3a34,{m:.5,r:.6})),sp=GM.sp||(GM.sp=M(0x7a7c78,{m:.8,r:.4}));
  const fuse=(y)=>{cyl(.008,.009,.02,sp,g,0,y,0,8);const lv=box(.012,.07,.006,sp,g,.014,y-.03,0);lv.rotation.z=-.15;const ring=new THREE.Mesh(new THREE.TorusGeometry(.011,.0015,5,12),sp);ring.position.set(-.016,y+.004,0);ring.rotation.y=PI/2;g.add(ring)};
  if(kind==='stick'){cyl(.034,.034,.075,M(0x4a4e46,{m:.4,r:.6}),g,0,.13,0,14);cyl(.013,.013,.27,m.wood2,g,0,-.04,0,8);cyl(.016,.016,.012,sp,g,0,-.17,0,8)}
  else if(kind==='m67'){sph(.031,od,g,0,0,0,12);fuse(.034)}
  else if(kind==='rgd5'){const b=sph(.03,M(0x3e4a34,{r:.55}),g,0,0,0,12);b.scale.set(1,1.25,1);fuse(.04)}
  else if(kind==='type97'){cyl(.024,.024,.07,ir,g,0,0,0,12);for(let i=0;i<4;i++)ring(0,.025,.003,ir,g,-.024+i*.016);fuse(.04)}
  else{const body=sph(.03,kind==='mills'?M(0x3a3e30,{m:.3,r:.7}):kind==='f1'?M(0x4a5040,{m:.3,r:.7}):od,g,0,0,0,10);body.scale.set(1,kind==='mills'?1.35:1.25,1);
    for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.0305,.003,4,14),body.material);r.position.y=-.024+i*.016;r.rotation.x=PI/2;r.scale.set(1,1,1);g.add(r)}
    for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.036,.0025,4,14),body.material);r.rotation.y=i*PI/4;r.scale.set(.85,1.15,1);g.add(r)}fuse(.042)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};

A.gunModel=function(id){const d=GUNS[id];if(!d)return null;const r=d.b();r.g.userData.P=r.P;r.g.userData.gun=id;r.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return r.g};
A.GUNS=GUNS;
window.NMLGUNS={GUNS,ARMS,MAGS,armsFor,pickGun,playerGun,nwFor,loadOf,grenadeKind,famOf:id=>GUNS[id]?GUNS[id].f:null,nameOf:id=>GUNS[id]?GUNS[id].n:null};
})();
