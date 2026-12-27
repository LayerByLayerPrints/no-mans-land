/* pistols.js: a sidearm for every era that had one, carried as well as your rifle.
   You start each battle with all your weapons: the rifle (or other main weapon), the pistol and your blade, in slots 1, 2 and 3.
   The pistol is a real gun like the rifles, with everything they have: its own model, cartridge and muzzle velocity, sights you
   aim down, recoil, its own reload drill (a magazine change and the slide racked when it ran dry, a revolver's cylinder loaded
   round by round, a flintlock pistol loaded down the muzzle), and in VR it reloads by hand like the rifle.
     Gunpowder era       flintlock pistol
     Rifled era          Colt 1851 Navy (percussion) until the 1870s, then the Colt Single Action Army, or the Webley for Britain
     Early 1900s         Webley, Colt M1911, Luger P08, Nagant M1895
     Mid 1900s           M1911, Webley / Enfield, Luger or Walther P38, Tokarev TT-33, Nambu Type 14, Browning Hi-Power
     Modern              M1911 (until the mid-1980s) then Beretta M9, Browning Hi-Power, Makarov, Glock 17
   Before guns there is no pistol: you carry your bow or crossbow and your sword. */
(function(){
const G=NMLG,A=NMLA,P=G.P,PI=Math.PI,BY=.03,{WEAPONS}=NMLDATA,NG=window.NMLGUNS;
if(!NG)return;
let MT=null;const mats=()=>MT||(MT={blued:A.mat(0x1d2024,{m:.8,r:.3}),park:A.mat(0x2e302f,{m:.5,r:.58}),steel:A.mat(0x6a6d72,{m:.85,r:.28}),bright:A.mat(0xb8bcc2,{m:.95,r:.18}),
  brass:A.mat(0xb08a3a,{m:.9,r:.3}),iron:A.mat(0x3c3b38,{m:.75,r:.42}),poly:A.mat(0x18191b,{r:.62}),bake:A.mat(0x3a1c12,{r:.4}),black:A.mat(0x070707,{r:1}),
  walnut:A.mat(0x5e3a24,{map:A.tex&&A.tex.wood,r:.45}),wood:A.mat(0x7a4e30,{map:A.tex&&A.tex.wood,r:.55}),horn:A.mat(0x2a2420,{r:.5})});
const box=(w,h,d,m,p,x=0,y=0,z=0)=>A.box(w,h,d,m,p,x,y,z),cyl=(rt,rb,h,m,p,x=0,y=0,z=0,s=10)=>A.cyl(rt,rb,h,m,p,x,y,z,s),prof=(pts,w,m,p,b=.002)=>A.prof(pts,w,m,p,b);
const tube=(len,r,m,p,x,y,z,s=12)=>{const o=cyl(r,r,len,m,p,x,y,z,s);o.rotation.x=PI/2;return o};
function anchor(P_,g,n,x,y,z){const o=new THREE.Object3D();o.position.set(x,y,z);g.add(o);P_[n]=o;return o}
function bore(g,z,r){const b=new THREE.Mesh(new THREE.CircleGeometry(r,10),mats().black);b.rotation.y=PI;b.position.set(0,BY,z-.001);g.add(b)}
// a trigger guard: a bar under the frame and a bow in front, with the trigger inside
function tguard(g,z0,z1,y,m){box(.006,.005,z1-z0,m,g,0,y-.03,(z0+z1)/2);const f=box(.006,.03,.005,m,g,0,y-.016,z0);f.rotation.x=-.25;const t=box(.004,.018,.005,mats().steel,g,0,y-.012,(z0+z1)/2+.004);t.rotation.x=.3}

/* ---------- semi-automatic pistols ---------- */
function auto(o){const g=new THREE.Group(),P_={},m=mats(),L=o.L||.2,zb=.06,fr=o.frame||m.blued,sl=o.slide||fr,gr=o.grip||m.walnut,ang=o.ang||.03;
  const ch=new THREE.Group();g.add(ch);P_.bolt=ch;P_.boltZ=0;
  if(o.toggle){// Luger: a fixed barrel and receiver, the toggle on top folds up and back
    tube(L*.55,.0085,m.blued,g,0,BY,zb-L+L*.275,12);box(.024,.026,L*.48,fr,g,0,BY-.004,zb-L*.24);
    box(.016,.012,.07,m.steel,ch,0,BY+.014,zb-.035);cyl(.009,.009,.03,m.steel,ch,0,BY+.014,zb+.004,10).rotation.z=PI/2;
    box(.004,.008,.006,m.blued,g,0,BY+.013,zb-L+.006)}
  else{box(.026,.028,L,sl,ch,0,BY+.002,zb-L/2);box(.022,.004,L*.92,sl,ch,0,BY+.017,zb-L/2);                        // slide
    for(let i=0;i<5;i++)for(const s of[-1,1])box(.001,.02,.003,m.black,ch,s*.0135,BY+.002,zb-.012-i*.007);          // grip serrations
    box(.002,.012,.03,m.black,ch,.0131,BY+.008,zb-L*.42);                                                              // ejection port
    box(.008,.008,.008,m.black,ch,0,BY+.022,zb-.008);box(.003,.007,.006,m.black,ch,0,BY+.022,zb-L+.01);               // sights
    tube(.01,.0066,m.steel,g,0,BY,zb-L-.002,10)}
  box(.023,.016,L*.78,fr,g,0,BY-.021,zb-L*.42);                                                                       // frame and dust cover
  prof([[zb-.05,BY-.028],[zb+.006,BY-.028],[zb+.02+ang,BY-.135],[zb-.028+ang,BY-.135]],.03,fr,g);                  // grip frame
  for(const s of[-1,1]){const p=box(.003,.08,.036,gr,g,s*.0155,BY-.08,zb-.012+ang*.45);p.rotation.x=-ang*3.2}       // grip panels
  tguard(g,zb-.075,zb-.035,BY-.026,fr);if(o.hammer)box(.008,.016,.01,m.blued,g,0,BY+.016,zb+.006);
  if(o.safety)box(.006,.004,.014,m.blued,g,.014,BY-.012,zb-.01);
  const mg=new THREE.Group();g.add(mg);mg.position.set(0,BY-.04,zb-.012+ang*.25);mg.rotation.x=-ang*3.2;box(.021,.1,.03,m.blued,mg,0,-.05,0);box(.026,.008,.036,o.base||m.poly,mg,0,-.1,0);P_.mag=mg;
  anchor(P_,g,'grip',0,BY-.07,zb-.012+ang*.5);anchor(P_,g,'fore',-.004,BY-.1,zb-.034);anchor(P_,g,'muzzle',0,BY,zb-L);anchor(P_,g,'eject',.016,BY+.012,zb-L*.42);
  bore(g,zb-L-.003,.0045);P_.sl=[BY+.026,zb-.008,BY+.026,zb-L+.01,.46];P_.pistol=1;return{g,P:P_}}

/* ---------- revolvers ---------- */
function revolver(o){const g=new THREE.Group(),P_={},m=mats(),bl=o.bl||.16,fr=o.frame||m.blued,gr=o.grip||m.walnut,z0=-.04;
  if(o.oct){const b=cyl(.0105,.0105,bl,fr,g,0,BY,z0-bl/2,8);b.rotation.x=PI/2;b.rotation.y=PI/8}else tube(bl,.0085,fr,g,0,BY,z0-bl/2,12);
  bore(g,z0-bl,.0045);const ff=o.brassFrame?m.brass:fr;box(.024,.05,.02,ff,g,0,BY-.012,.026);box(.02,.012,.074,ff,g,0,BY-.04,-.004);box(.02,.03,.014,ff,g,0,BY-.01,-.034);box(.016,.006,.07,fr,g,0,BY+.018,-.005);      // recoil shield, lower frame, front of the frame, top strap
  const cy=new THREE.Group();g.add(cy);cy.position.set(0,BY-.012,-.006);const c=cyl(.021,.021,.042,fr,cy,0,0,0,12);c.rotation.x=PI/2;
  for(let i=0;i<6;i++){const a=i/6*PI*2,h=new THREE.Mesh(new THREE.CircleGeometry(.0045,8),m.black);h.position.set(Math.cos(a)*.013,Math.sin(a)*.013,-.0215);h.rotation.y=PI;cy.add(h)}P_.cyl=cy;
  if(o.lever){const lv=box(.006,.008,bl*.6,fr,g,0,BY-.018,z0-bl*.3);P_.lever=lv}else if(o.ejector)tube(bl*.7,.003,m.steel,g,.007,BY-.012,z0-bl*.35,6);
  const ck=new THREE.Group();ck.position.set(0,BY+.012,.038);g.add(ck);box(.007,.022,.012,m.steel,ck,0,.006,0).rotation.x=-.4;P_.cock=ck;
  const gp=o.bird?[[.03,BY-.03],[.055,BY-.03],[.07,BY-.07],[.085,BY-.115],[.06,BY-.125],[.04,BY-.1],[.028,BY-.05]]:[[.028,BY-.03],[.055,BY-.03],[.08,BY-.08],[.088,BY-.12],[.066,BY-.13],[.04,BY-.1],[.028,BY-.05]];
  prof(gp,.026,o.brassFrame?m.brass:fr,g);for(const s of[-1,1])prof(gp.map(([z,y])=>[z+(z<.04?.004:-.003),y+.004]),.004,gr,g).position.x=s*.0135;
  tguard(g,.01,.04,BY-.034,o.brassFrame?m.brass:fr);box(.006,.006,.006,m.steel,g,0,BY+.024,z0-bl+.006);
  anchor(P_,g,'grip',0,BY-.075,.06);anchor(P_,g,'fore',-.004,BY-.105,.045);anchor(P_,g,'muzzle',0,BY,z0-bl);anchor(P_,g,'eject',.02,BY-.008,-.006);
  P_.sl=[BY+.022,.03,BY+.022,z0-bl+.006,.46];P_.pistol=1;return{g,P:P_}}

/* ---------- the flintlock pistol ---------- */
function flint(){const g=new THREE.Group(),P_={},m=mats(),bl=.23,mz=-bl;
  tube(bl,.0105,m.iron,g,0,BY,-bl/2,12);bore(g,mz,.007);cyl(.013,.013,.012,m.brass,g,0,BY,mz+.006,12).rotation.x=PI/2;
  prof([[mz+.02,BY-.008],[.0,BY-.005],[.03,BY-.02],[.11,BY-.09],[.12,BY-.115],[.085,BY-.125],[.04,BY-.06],[0,BY-.035],[mz+.02,BY-.025]],.026,m.walnut,g,.004);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.02,10,8),m.brass);cap.position.set(0,BY-.112,.108);cap.scale.set(.8,1,1);g.add(cap);
  box(.004,.026,.07,m.iron,g,.014,BY-.004,.0);const ck=new THREE.Group();ck.position.set(.016,BY+.016,.022);g.add(ck);box(.005,.03,.01,m.steel,ck,0,0,0).rotation.x=-.5;box(.006,.008,.012,m.black,ck,0,.016,-.006);P_.cock=ck;
  box(.006,.022,.006,m.steel,g,.016,BY+.012,-.012);P_.ember=1;
  const rod=new THREE.Group();g.add(rod);tube(.2,.0028,m.wood,rod,0,BY-.02,-.11,6);P_.rod=rod;
  tguard(g,.02,.06,BY-.03,m.brass);
  anchor(P_,g,'grip',0,BY-.07,.06);anchor(P_,g,'fore',-.004,BY-.1,.045);anchor(P_,g,'muzzle',0,BY,mz);anchor(P_,g,'eject',.014,BY+.01,.01);
  P_.sl=[BY+.016,.01,BY+.016,mz+.01,.46];P_.pistol=1;return{g,P:P_}}

/* ---------- the guns ---------- */
const PG={
  flintpistol:{n:'Flintlock pistol',b:()=>flint(),w:{type:'musket',dmg:85,mag:1,res:14,rl:4.6,rate:.4,spread:.03,fov:62,lock:.1,sight:.016,kick:1.4},c:[230,.0036,25,'round lead ball']},
  colt1851:{n:'Colt 1851 Navy',b:()=>revolver({bl:.19,oct:1,lever:1,brassFrame:1}),w:{type:'semi',dmg:55,mag:6,res:30,rl:4.2,rate:.45,spread:.014,fov:62,sight:.022,kick:1.1},c:[300,.0022,25,'.36 round ball'],load:'cyl'},
  colt1873:{n:'Colt Single Action Army',b:()=>revolver({bl:.14,ejector:1}),w:{type:'semi',dmg:60,mag:6,res:36,rl:3.6,rate:.4,spread:.013,fov:62,sight:.022,kick:1.2},c:[300,.0018,25,'.45 Colt'],load:'cyl'},
  webley:{n:'Webley Mk VI',b:()=>revolver({bl:.15,bird:1}),w:{type:'semi',dmg:58,mag:6,res:36,rl:2.4,rate:.32,spread:.013,fov:62,sight:.022,kick:1.15},c:[190,.0018,25,'.455 Webley'],load:'cyl'},
  nagant:{n:'Nagant M1895',b:()=>revolver({bl:.115,ejector:1,bird:1}),w:{type:'semi',dmg:42,mag:7,res:35,rl:4.2,rate:.32,spread:.012,fov:62,sight:.022,kick:.9},c:[272,.0016,25,'7.62×38mmR'],load:'cyl'},
  m1911:{n:'Colt M1911',b:()=>auto({L:.21,hammer:1,safety:1,ang:.035}),w:{type:'semi',dmg:52,mag:7,res:35,rl:1.9,rate:.17,spread:.012,fov:62,sight:.026,kick:1.1},c:[253,.0016,25,'.45 ACP']},
  luger:{n:'Luger P08',b:()=>auto({L:.21,toggle:1,ang:.06,grip:mats().walnut}),w:{type:'semi',dmg:40,mag:8,res:40,rl:2,rate:.15,spread:.011,fov:62,sight:.024,kick:.85},c:[350,.0016,25,'9×19mm Parabellum']},
  p38:{n:'Walther P38',b:()=>auto({L:.2,hammer:1,ang:.03,grip:mats().bake}),w:{type:'semi',dmg:40,mag:8,res:40,rl:1.9,rate:.15,spread:.011,fov:62,sight:.026,kick:.85},c:[350,.0016,25,'9×19mm Parabellum']},
  tt33:{n:'Tokarev TT-33',b:()=>auto({L:.19,hammer:1,ang:.03,grip:mats().bake}),w:{type:'semi',dmg:40,mag:8,res:40,rl:1.9,rate:.15,spread:.011,fov:62,sight:.026,kick:.95},c:[420,.0016,25,'7.62×25mm Tokarev']},
  nambu:{n:'Nambu Type 14',b:()=>auto({L:.22,toggle:1,ang:.05,grip:mats().wood}),w:{type:'semi',dmg:30,mag:8,res:40,rl:2.1,rate:.17,spread:.013,fov:62,sight:.024,kick:.7},c:[290,.0016,25,'8×22mm Nambu']},
  hipower:{n:'Browning Hi-Power',b:()=>auto({L:.2,hammer:1,safety:1,ang:.03,grip:mats().walnut}),w:{type:'semi',dmg:40,mag:13,res:52,rl:1.9,rate:.14,spread:.011,fov:62,sight:.026,kick:.85},c:[350,.0016,25,'9×19mm Parabellum']},
  makarov:{n:'Makarov PM',b:()=>auto({L:.16,hammer:1,ang:.025,grip:mats().bake}),w:{type:'semi',dmg:32,mag:8,res:40,rl:1.8,rate:.14,spread:.012,fov:62,sight:.026,kick:.8},c:[315,.0017,25,'9×18mm Makarov']},
  m9:{n:'Beretta M9',b:()=>auto({L:.21,hammer:1,safety:1,ang:.03,grip:mats().poly}),w:{type:'semi',dmg:40,mag:15,res:60,rl:1.9,rate:.13,spread:.01,fov:62,sight:.026,kick:.8},c:[375,.0016,25,'9×19mm NATO']},
  glock:{n:'Glock 17',b:()=>auto({L:.19,ang:.04,frame:mats().poly,slide:mats().park,grip:mats().poly}),w:{type:'semi',dmg:40,mag:17,res:68,rl:1.8,rate:.12,spread:.01,fov:62,sight:.026,kick:.8},c:[375,.0016,25,'9×19mm']}};
for(const id in PG){const d=PG[id];NG.GUNS[id]={n:d.n,f:'pistol',b:d.b};NG.MAGS[id]=d.w.mag;WEAPONS['p_'+id]=Object.assign({n:d.n,pistol:1},d.w);
  if(G.ballistics&&G.ballistics.C)G.ballistics.C[id]=d.c}
const _lo=NG.loadOf;NG.loadOf=id=>PG[id]?(PG[id].load||(PG[id].w.type==='musket'?'muzzle':'mag')):_lo(id);
G.pistols=PG;
// each shot throws the slide back and it springs home; on the last round it stays locked open until you reload
let lastMag=null,kick=0;
const _up=G.updatePlayer;G.updatePlayer=function(dt){const r=_up.apply(this,arguments);try{const w=G.weap&&G.weap(),gp=G.pgunP&&G.pgunP();
    if(w&&w.pistol&&w.type==='semi'&&gp&&gp.bolt&&!(G.loadOf&&0)&&NG.loadOf(G.pgun)==='mag'){if(lastMag!=null&&P.mag<lastMag&&P.state!=='reload')kick=1;lastMag=P.mag;
      kick=Math.max(0,kick-dt/.07);const lock=P.mag<=0&&P.state!=='reload'?.032:0,k=Math.max(lock,Math.sin(Math.min(1,kick)*PI)*.032);if(P.state!=='reload')gp.bolt.position.z=(gp.boltZ||0)+k}
    else lastMag=null}catch(e){}return r};

/* ---------- which pistol: the war, the year and your side's rifle say it ---------- */
function pistolFor(war,team=0){if(!war||war.era<2)return null;const y=war.s||1900,e=war.era;
  if(e===2)return y>=1600?'flintpistol':null;
  const a=NG.armsFor(war,team)||{},r=a.r||'',brit=/smle|leemetford|l1a1|enfield|martini|snider|lee/.test(r),us=/garand|m16|m4|krag|springfield|m1903|sharps|rolling/.test(r),
    ger=/gew98|k98|mauser|dreyse|g3|g43/.test(r),rus=/mosin|ak|sks|svt|berdan|pkm/.test(r),jp=/arisaka|murata|type99/.test(r);
  if(e===3)return brit&&y>=1887?'webley':y<1873?'colt1851':'colt1873';
  if(e===4)return brit?'webley':ger?'luger':rus?'nagant':jp?'nambu':'m1911';
  if(e===5)return brit?(y>=1942?'hipower':'webley'):ger?(y>=1940?'p38':'luger'):rus?'tt33':jp?'nambu':'m1911';
  return rus?'makarov':brit||/fal|falwood|galil/.test(r)?'hipower':us?(y>=1986?'m9':'m1911'):y>=1990?'glock':'hipower'}
G.pistolFor=pistolFor;

/* ---------- you start with all your weapons: rifle, pistol, blade ---------- */
const _sp=G.spawnPlayer;G.spawnPlayer=function(){const r=_sp.apply(this,arguments);try{
    if(P.inv&&G.war&&!(G.div&&G.div.noPistol)&&!G.battle?.camp){const id=pistolFor(G.war,G.flip?1:0);if(id&&!P.inv.some(i=>i&&i.gid===id)){const w=WEAPONS['p_'+id];
      const it={k:'gun',key:'p_'+id,gid:id,name:PG[id].n,mag:w.mag,res:w.res,pistol:1};
      // slot 2 is the pistol; the blade moves to slot 3
      const mi=P.inv.findIndex(i=>i&&i.k==='melee'),mel=mi>=0?P.inv[mi]:null;if(mi>=0)P.inv[mi]=null;P.inv[1]=it;if(mel){const f=P.inv.findIndex((x,k)=>k>=2&&!x);P.inv[f>=0?f:2]=mel}}}}catch(e){console.error('pistol',e)}return r};
})();
