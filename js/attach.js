/* No Man's Land — attachments on the guns, as they were really fitted, and different from man to man.
   Each gun has its own list of what its army actually put on it in that year: optics (Aimpoint, EOTech, ACOG, the Colt 3x
   on the M16A1 carry handle, the SUIT on the SLR, the PSO-1 and Kobra on Kalashnikovs), muzzle devices (suppressors,
   compensators), what went under the barrel (foregrips, the M203 and M320, the GP-25, bipods), lights and lasers on rails,
   bayonets of the right pattern for the rifle (knife, sword, spike and socket), slings, tape and spray paint.
   Every soldier rolls his own; your rifle is set up afresh for each battle. On your gun they matter: magnified optics zoom,
   red dots steady your aim, suppressors hide the flash and most of the noise, brakes and grips cut the kick, a bipod steadies you
   prone, and a launcher or a long scope adds weight. */
(function(){
const A=window.NMLA,G=window.NMLG,PI=Math.PI,BY=.03,NG=window.NMLGUNS;
const MC={};const M=(c,o={})=>{const k=c+'|'+JSON.stringify(o);return MC[k]||(MC[k]=A.mat(c,o))};
const box=(w,h,d,m,p,x=0,y=0,z=0)=>A.box(w,h,d,m,p,x,y,z);
const cylZ=(r0,r1,len,m,p,x,y,z,s=16)=>{const o=A.cyl(r1,r0,len,m,p,x,y,z,s);o.rotation.x=PI/2;return o};   // r0 at the rear, r1 at the front
// an optic's body: a tube open at both ends and drawn inside and out, so you look through it, not at its end cap
const tubeO=(r0,r1,len,m,p,x,y,z,sg=20)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,len,sg,1,true),m.side===THREE.DoubleSide?m:(m.userData.ds||(m.userData.ds=Object.assign(m.clone(),{side:THREE.DoubleSide}))));o.rotation.x=PI/2;o.position.set(x,y,z);p.add(o);o.castShadow=true;return o};
const grp=p=>{const g=new THREE.Group();if(p)p.add(g);return g};
const blk=()=>M(0x17181a,{m:.35,r:.55}),fde=()=>M(0x8a7a5c,{r:.75}),odg=()=>M(0x454a38,{r:.75}),alu=()=>M(0x2a2c2e,{m:.6,r:.45}),steel=()=>M(0x5e6166,{m:.85,r:.3}),bright=()=>M(0xc4c8cc,{m:.95,r:.18});
const glass=()=>MC.gl||(MC.gl=new THREE.MeshStandardMaterial({color:0x8aa0b0,metalness:.6,roughness:.04,transparent:true,opacity:.16,depthWrite:false}));
const coat=()=>MC.coat||(MC.coat=new THREE.MeshStandardMaterial({color:0x6a4aa0,metalness:.9,roughness:.05,transparent:true,opacity:.28,depthWrite:false}));   // the purple-amber lens coating you see on optics
const lit=c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});
const yr=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:2000};
const R=(a)=>{let t=0;for(const x of a)t+=x[1];let r=Math.random()*t;for(const x of a){r-=x[1];if(r<=0)return x[0]}return a[0][0]};

/* ---------------- what each gun could carry ---------------- */
// slots: optic, muzzle, under, side, bay (bayonet), sling, finish. Each is a list of [choice, weight]; null is "nothing".
function pool(id,team){const y=yr(),w=G.war||{},n=w.n||'',P={};
  const ar=/^m16|^m4/.test(id),ak=/^ak|^type56/.test(id),modernAK=id==='ak74m'||(ak&&y>=2010);
  if(id==='m4'||id==='m4iron'){
    P.optic=y<2000?[[null,1]]:y<2004?[['m68',6],['acog',2],['eotech',1],[null,1]]:[['m68',4],['acog',5],['eotech',3],['acogrmr',1],['eotechmag',1.2],[null,.4]];
    P.muzzle=[[null,9],['supp',y>=2005?1.2:.5]];P.under=[[null,4],['vfg',4],['afg',y>=2010?2:0],[y>=2009?'m320':'m203',2.5]];
    P.side=y<2004?[[null,5],['peq2',3],['light',2]]:[[null,2],['peq15',5],['light',2],['peq15light',3]];
    P.bay=[[null,20],['m9',1]];P.sling=[['2pt',8],[null,1]];P.finish=[[null,6],['tan',2],['tape',1]];P.ris=1}
  else if(id==='m16a2'){P.optic=y>=2003?[[null,5],['acog',3]]:[[null,1]];P.under=[[null,6],['m203',2.5]];P.bay=[[null,8],['m9',1]];P.sling=[['2pt',5],['leather',1],[null,2]];P.finish=[[null,8],['tape',1]];P.side=y>=2003?[[null,3],['light',1]]:[[null,1]]}
  else if(id==='m16a1'){P.optic=[[null,40],['colt3x',1]];P.under=[[null,6],[y>=1969||/Vietnam/.test(n)?'m203':null,1.2]];P.bay=[[null,6],['m7',1]];P.sling=[['web',5],[null,3]];P.finish=[[null,5],['tape',2]];P.muzzle=[[null,1]]}
  else if(ak){
    P.optic=modernAK?[[null,3],['kobra',2],['pka',1],['pso',.5],['eotech',y>=2014?.8:0]]:y>=1975?[[null,30],['pso',1]]:[[null,1]];
    P.muzzle=modernAK?[[null,8],['pbs',1]]:id==='akm'?[[null,20],['pbs',1]]:[[null,1]];
    P.under=modernAK?[[null,4],['gp25',2],['vfg',2.5]]:(id==='ak74'||id==='akm')&&y>=1978?[[null,6],['gp25',1.5]]:[[null,1]];
    P.side=modernAK?[[null,4],['light',1.5],['peq15',y>=2014?1:0]]:[[null,1]];
    P.bay=[[null,7],[y>=1960?'6h4':'6h3',1]];P.sling=[['ak',8],[null,1]];P.finish=modernAK?[[null,6],['tan',1.5],['tape',1]]:[[null,6],['tape',1],['jungle',1.2]]}
  else if(id==='fal'||id==='l1a1'||id==='falwood'){P.optic=id==='l1a1'&&y>=1975?[[null,12],['suit',1]]:[[null,1]];P.bay=[[null,6],['fal',1]];P.sling=[['web',6],[null,1]];P.under=[[null,8],['bipod',1]];P.finish=[[null,6],['tape',1]]}
  else if(id==='g3'||id==='galil'){P.optic=[[null,20],['zf',1]];P.bay=[[null,6],['g3',1]];P.sling=[['web',6],[null,1]];P.under=[[null,6],['bipod',id==='galil'?3:1]]}
  else if(id==='m14'){P.optic=[[null,15],['art',1]];P.bay=[[null,5],['m6',1]];P.sling=[['web',6],[null,1]];P.under=[[null,8],['bipod',1]]}
  else if(id==='mosin'||id==='mosin91')P.bay=[['spike',6],[null,1]],P.sling=[['canvas',5],[null,1]];
  else if(id==='sks')P.sling=[['canvas',5],[null,1]];
  else if(id==='k98'||id==='gew98'||id==='mauser93')P.bay=[['s84',2],[null,3]],P.sling=[['leather',6],[null,1]];
  else if(id==='smle'||id==='leemetford')P.bay=[['p1907',3],[null,3]],P.sling=[['web',6],[null,1]];
  else if(id==='garand'||id==='m1903')P.bay=[[y<1943?'m1905':'m1',2],[null,4]],P.sling=[['m1907',3],['web',4],[null,1]],P.under=id==='garand'?[[null,12],['m7gl',1]]:[[null,1]];
  else if(id==='m1carbine')P.bay=[[y>=1944?'m4bay':null,1],[null,4]],P.sling=[['web',5],[null,1]];
  else if(id==='arisaka'||id==='arisaka99')P.bay=[['type30',3],[null,2]],P.sling=[['leather',5],[null,1]];
  else if(id==='lebel')P.bay=[['rosalie',3],[null,2]],P.sling=[['leather',5],[null,1]];
  else if(id==='carcano'||id==='mas36'||id==='hanyang'||id==='krag'||id==='m1903')P.bay=[['knife',2],[null,3]],P.sling=[['leather',5],[null,1]];
  else if(id==='svt40'||id==='g43'||id==='mas49')P.bay=[[id==='svt40'?'knife':null,1],[null,3]],P.sling=[['leather',5],[null,1]],P.optic=[[null,15],['pu',1]];
  else if(/charleville|brownbess|springfield61|enfield53|russianmusket|minie|percussion|flintlock/.test(id))P.bay=[['socket',4],[null,2]],P.sling=[['leather',4],['whitened',2],[null,2]];
  else if(/martini|snider|rolling|gras|chassepot|dreyse|berdan|murata/.test(id))P.bay=[[/chassepot|gras/.test(id)?'yataghan':'socket',3],[null,3]],P.sling=[['leather',5],[null,1]];
  else{const f=NG&&NG.famOf(id);if(f==='smg')P.sling=[['web',4],['leather',1],[null,2]],P.finish=[[null,8],['tape',1]];else return null}
  return P}
function roll(id,o={}){const P=pool(id,o.team);if(!P)return null;const k={id};for(const s of['optic','muzzle','under','side','bay','sling','finish'])k[s]=P[s]?R(P[s]):null;
  if(o.bay&&P.bay){const b=P.bay.find(x=>x[0]);if(b)k.bay=b[0]}            // the soldier is ordered to fix bayonets
  if(k.under==='m203'||k.under==='m320'||k.under==='gp25')k.bay=null;          // a launcher sits where the bayonet would go
  if(k.optic==='colt3x'||k.optic==='pso')k.finish=k.finish==='tan'?null:k.finish;k.ris=P.ris&&(k.side||k.under==='vfg'||k.under==='afg');return k}

/* ---------------- the parts ---------------- */
function reticleDot(p,x,y,z,r=.0011){const d=new THREE.Mesh(new THREE.CircleGeometry(r,10),lit(0xff2a14));d.position.set(x,y,z);d.rotation.y=PI;d.renderOrder=6;p.add(d);return d}
function lens(p,r,x,y,z,coated){const l=new THREE.Mesh(new THREE.CircleGeometry(r,24),coated?coat():glass());l.position.set(x,y,z);l.rotation.y=PI;l.renderOrder=5;p.add(l);return l}
function picRail(p,len,y,z,x=0,rot=0,m){const g=grp(p);g.position.set(x,y,z);g.rotation.z=rot;box(.021,.006,len,m||blk(),g,0,0,0);for(let i=0;i<Math.floor(len/.01);i++)box(.022,.0035,.005,M(0x0a0a0a,{r:1}),g,0,.0035,-len/2+.005+i*.01);return g}
const OPT={
  // Aimpoint CompM2 / M68 CCO on a quick-release mount: a 30 mm tube, flip covers open, the dot knob on the right
  m68(g,T){const o=grp(g),y=T+.042;box(.03,.014,.05,blk(),o,0,T+.007,.08);box(.008,.02,.018,blk(),o,.018,T+.01,.08);tubeO(.019,.019,.115,alu(),o,0,y,.08,24);
    tubeO(.021,.021,.012,blk(),o,0,y,.03,24);tubeO(.021,.021,.012,blk(),o,0,y,.13,24);const kn=A.cyl(.009,.009,.016,blk(),o,.024,y,.085,12);kn.rotation.z=PI/2;
    for(const z of[.02,.14]){const c=box(.042,.003,.036,M(0x1a1a1a,{r:.8}),o,0,y+.028,z+(z<.08?-.012:.012));c.rotation.x=z<.08?-1.1:1.1}
    lens(o,.016,0,y,.023,true);lens(o,.016,0,y,.137);reticleDot(o,0,y,.03);return{sl:[y,.14,y,.02,.09],spr:.88,name:'Aimpoint M68 red-dot sight'}},
  // EOTech 553 holographic: a boxy housing, a window under a hood, the ring-and-dot reticle, buttons at the back
  eotech(g,T){const o=grp(g),y=T+.036;box(.036,.016,.1,blk(),o,0,T+.008,.08);box(.04,.012,.04,blk(),o,0,T+.022,.11);
    for(const s of[-1,1])box(.004,.036,.05,blk(),o,s*.019,y,.06);box(.042,.005,.05,blk(),o,0,y+.02,.06);lens(o,.014,0,y,.04,true).scale.set(1.05,.85,1);lens(o,.014,0,y,.084).scale.set(1.05,.85,1);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.0058,.0066,28),lit(0xff2a14));ring.position.set(0,y,.045);ring.rotation.y=PI;ring.renderOrder=6;o.add(ring);reticleDot(o,0,y,.045,.0008);
    for(let i=0;i<2;i++)box(.008,.004,.006,M(0x333333,{r:.5}),o,-.008+i*.016,T+.029,.128);return{sl:[y,.09,y,.04,.11],spr:.86,name:'EOTech holographic sight'}},
  // EOTech with the G33 3x magnifier flipped out to the side behind it
  eotechmag(g,T){const r=OPT.eotech(g,T);const o=grp(g);o.position.set(.035,T+.03,.18);o.rotation.z=-1.3;tubeO(.016,.016,.09,blk(),o,0,.0,0,20);tubeO(.018,.018,.02,M(0x111111,{r:.9}),o,0,0,.05,20);box(.03,.014,.03,blk(),o,-.012,-.02,0);
    r.name='EOTech with flipped magnifier';return r},
  // Trijicon ACOG TA31: 4x, the fibre-optic strip on top, the chevron lit red, thumbscrews on a flat-top mount
  acog(g,T,rmr){const o=grp(g),y=T+.04;box(.028,.016,.075,blk(),o,0,T+.008,.08);for(const s of[-1,1])A.cyl(.006,.006,.008,blk(),o,s*.018,T+.01,.06,8).rotation.z=PI/2;
    tubeO(.016,.024,.07,M(0x2a2622,{m:.4,r:.5}),o,0,y,.035,24);tubeO(.02,.02,.05,M(0x2a2622,{m:.4,r:.5}),o,0,y,.085,24);box(.034,.012,.05,M(0x2a2622,{m:.4,r:.5}),o,0,y+.022,.085);tubeO(.014,.017,.05,M(0x2a2622,{m:.4,r:.5}),o,0,y,.13,20);
    tubeO(.025,.025,.01,blk(),o,0,y,.0,24);box(.004,.004,.06,lit(0x8a1a10),o,0,y+.02,.07);lens(o,.021,0,y,-.006,true);lens(o,.012,0,y,.156);
    const ch=new THREE.Mesh(new THREE.ConeGeometry(.0016,.0024,3),lit(0xff2a14));ch.position.set(0,y-.0012,.06);ch.renderOrder=6;o.add(ch);
    if(rmr){box(.024,.016,.03,blk(),o,0,y+.032,.08);lens(o,.008,0,y+.034,.068).scale.y=.7}
    return{sl:[y,.16,y,-.006,.07],ret:'acog',spr:.72,fov:16,kick:1.02,name:rmr?'ACOG 4x with an RMR on top':'Trijicon ACOG 4x sight'}},
  acogrmr(g,T){return OPT.acog(g,T,1)},
  // the Colt 3x scope on the M16A1 carry handle, Vietnam
  colt3x(g,T){const o=grp(g),y=T+.088;box(.012,.01,.06,steel(),o,0,T+.07,.1);tubeO(.013,.016,.2,blk(),o,0,y,.08,20);lens(o,.014,0,y,-.02,true);lens(o,.011,0,y,.18);
    return{sl:[y,.18,y,-.02,.07],ret:'cross',spr:.78,fov:22,name:'Colt 3x scope'}},
  // Kalashnikov side-rail optics: the PSO-1 4x, the Kobra and PK-A collimators
  pso(g,T){const o=grp(g),y=T+.075;box(.008,.06,.08,blk(),o,-.024,T+.02,.04);box(.03,.008,.05,blk(),o,-.01,T+.05,.04);tubeO(.017,.019,.27,M(0x1e2022,{m:.4,r:.5}),o,0,y,.03,22);
    tubeO(.019,.022,.06,M(0x1a1a1a,{r:.9}),o,0,y,.19,20);box(.026,.02,.04,M(0x1e2022,{m:.4,r:.5}),o,0,y+.028,.02);A.cyl(.007,.007,.02,blk(),o,.02,y,.03,10).rotation.z=PI/2;lens(o,.016,0,y,-.105,true);lens(o,.013,0,y,.22);
    return{sl:[y,.22,y,-.105,.068],ret:'pso',spr:.7,fov:15,kick:1.05,name:'PSO-1 4x scope'}},
  kobra(g,T){const o=grp(g),y=T+.06;box(.008,.06,.07,blk(),o,-.024,T+.02,.04);box(.04,.02,.08,blk(),o,0,T+.04,.04);for(const s of[-1,1])box(.004,.03,.03,blk(),o,s*.019,y,.02);box(.04,.004,.03,blk(),o,0,y+.017,.02);
    lens(o,.013,0,y,.02,true).scale.set(1.2,1,1);reticleDot(o,0,y,.025);return{sl:[y,.08,y,.02,.12],spr:.88,name:'Kobra red-dot sight'}},
  pka(g,T){const o=grp(g),y=T+.064;box(.008,.06,.07,blk(),o,-.024,T+.02,.04);tubeO(.022,.022,.07,M(0x1c1c1c,{r:.85}),o,0,y,.06,20);tubeO(.024,.024,.02,M(0x111111,{r:.95}),o,0,y,.1,20);lens(o,.018,0,y,.025,true);reticleDot(o,0,y,.03);
    return{sl:[y,.11,y,.025,.1],spr:.88,name:'PK-A red-dot sight'}},
  // the SUIT on the SLR: a prism sight with the eyepiece offset down at the back
  suit(g,T){const o=grp(g),y=T+.06;box(.03,.012,.06,blk(),o,0,T+.006,.08);tubeO(.019,.019,.08,M(0x2a2a26,{m:.35,r:.55}),o,0,y,.07,20);box(.034,.02,.08,M(0x2a2a26,{m:.35,r:.55}),o,0,y+.026,.07);tubeO(.017,.017,.04,M(0x2a2a26,{m:.35,r:.55}),o,0,y,.0,20);tubeO(.012,.014,.03,M(0x111111,{r:.9}),o,0,y,.13,16);
    lens(o,.015,0,y,-.02,true);return{sl:[y,.145,y,-.02,.07],ret:'post',spr:.75,fov:18,name:'SUIT 4x sight'}},
  zf(g,T){const o=grp(g),y=T+.07;box(.034,.03,.06,blk(),o,0,T+.02,.06);tubeO(.015,.02,.26,blk(),o,0,y,.04,20);lens(o,.018,0,y,-.09,true);lens(o,.012,0,y,.17);return{sl:[y,.17,y,-.09,.07],ret:'pso',spr:.75,fov:16,kick:1.04,name:'Hensoldt 4x scope'}},
  art(g,T){const o=grp(g),y=T+.075;box(.01,.05,.08,blk(),o,-.022,T+.02,.05);tubeO(.016,.02,.3,blk(),o,0,y,.03,20);lens(o,.018,0,y,-.12,true);lens(o,.013,0,y,.18);return{sl:[y,.18,y,-.12,.075],ret:'cross',spr:.74,fov:15,kick:1.05,name:'ART scope'}},
  // the PU on a Soviet semi-auto: a short 3.5x tube on a side mount
  pu(g,T){const o=grp(g),y=T+.07;box(.008,.05,.06,steel(),o,-.022,T+.02,.05);tubeO(.013,.016,.17,M(0x1c1d1f,{m:.6,r:.4}),o,0,y,.06,18);lens(o,.014,0,y,-.025,true);lens(o,.011,0,y,.145);return{sl:[y,.145,y,-.025,.07],ret:'post',spr:.76,fov:20,name:'PU 3.5x scope'}}};
// bayonets: [blade length, kind]
const BAY={m9:[.18,'knife'],m7:[.17,'knife'],'6h3':[.16,'knife'],'6h4':[.15,'knife'],fal:[.17,'knife'],g3:[.16,'knife'],m6:[.17,'knife'],m4bay:[.17,'knife'],knife:[.2,'knife'],
  s84:[.25,'sword'],p1907:[.43,'sword'],m1905:[.4,'sword'],m1:[.25,'sword'],type30:[.4,'sword'],yataghan:[.57,'sword'],spike:[.43,'spike'],rosalie:[.52,'spike'],socket:[.43,'socket']};
function bayonet(g,k,mz){const[L,t]=BAY[k];const o=grp(g),bm=bright(),hm=k==='6h4'?M(0x6a3a28,{r:.6}):k==='m9'||k==='m7'?blk():M(0x5a3a22,{r:.7});
  if(t==='spike'){// a cruciform needle on a socket over the muzzle
    A.cyl(.0115,.0115,.05,steel(),o,0,BY,mz+.02,12).rotation.x=PI/2;const s=new THREE.Mesh(new THREE.ConeGeometry(.0055,L,4),steel());s.rotation.x=-PI/2;s.position.set(0,BY-.012,mz-L/2);o.add(s);box(.006,.016,.012,steel(),o,0,BY-.008,mz)}
  else if(t==='socket'){// socket, elbow, then the triangular blade alongside the barrel
    A.cyl(.0125,.0125,.07,steel(),o,0,BY,mz+.03,12).rotation.x=PI/2;box(.006,.006,.03,steel(),o,0,BY-.012,mz-.005).rotation.x=.4;
    const b=new THREE.Mesh(new THREE.ConeGeometry(.009,L,3),bright());b.rotation.x=-PI/2;b.position.set(0,BY-.022,mz-L/2-.01);o.add(b)}
  else{// a knife or sword bayonet: muzzle ring on the crossguard, handle along the barrel below, blade forward
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.0105,.003,6,14),steel());ring.position.set(0,BY,mz+.008);o.add(ring);box(.008,.03,.008,steel(),o,0,BY-.014,mz+.008);
    box(.016,.026,.11,hm,o,0,BY-.028,mz+.065);box(.018,.008,.014,steel(),o,0,BY-.028,mz+.125);
    const sh=new THREE.Shape(),w=t==='sword'?.022:.028;sh.moveTo(0,0);sh.lineTo(L*.85,0);sh.lineTo(L,w*.45);sh.lineTo(L*.85,w);sh.lineTo(0,w);sh.lineTo(0,0);
    const bl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.003,bevelEnabled:true,bevelThickness:.0012,bevelSize:.0012,bevelSegments:1}),bm);bl.rotation.y=PI/2;bl.position.set(-.0015,BY-.04,mz);o.add(bl);
    if(k==='6h4'||k==='m9')box(.0035,.003,L*.5,M(0x222222,{m:.6}),o,0,BY-.012,mz-L*.4)}
  o.traverse(m=>{if(m.isMesh)m.castShadow=true});const BN={m9:'M9 bayonet',m7:'M7 bayonet','6h3':'6Kh3 bayonet','6h4':'6Kh4 bayonet',fal:'FAL bayonet',g3:'G3 bayonet',m6:'M6 bayonet',m4bay:'M4 bayonet',knife:'knife bayonet',s84:'S84/98 bayonet',p1907:'Pattern 1907 sword bayonet',m1905:'M1905 bayonet',m1:'M1 bayonet',type30:'Type 30 bayonet',yataghan:'yataghan sword bayonet',spike:'spike bayonet',rosalie:'"Rosalie" needle bayonet',socket:'socket bayonet'};
  return{name:BN[k]||t+' bayonet',melee:t==='sword'||t==='spike'||t==='socket'?1.25:1.15,kick:1.03}}
function sling(g,k,P){const mz=P.muzzle?P.muzzle.position.z:-.5;const col={leather:0x5a3a20,whitened:0xd8d4c8,m1907:0x6a4424,web:0x6a6448,canvas:0x6e6a4e,ak:0x5a5a40,'2pt':0x2a2c26}[k]||0x5a5a40;
  const m=M(col,{r:.85,map:A.tex&&A.tex.fabric});const z0=Math.max(mz+.2,-.45),z1=.42,pts=[[z0,BY-.035],[(z0+z1)*.6,BY-.09],[z1,BY-.08]];
  for(let i=0;i<2;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),s=box(.02,.0025,L,m,g,-.026,(a[1]+b[1])/2,(a[0]+b[0])/2);s.rotation.x=Math.atan2(b[1]-a[1],a[0]-b[0])}
  if(k==='2pt'){box(.022,.01,.02,blk(),g,-.026,BY-.07,(z0+z1)*.6)}return{name:k==='2pt'?'padded two-point sling':k==='whitened'?'pipeclayed sling':'sling'}}
function under(g,k,P,id){const fz=P.fore?P.fore.position.z:-.15,fy=BY-.036,mz=P.muzzle?P.muzzle.position.z+.04:-.5;
  if(k==='vfg'){const o=grp(g);box(.022,.01,.04,blk(),o,0,fy-.005,fz-.02);A.cyl(.013,.015,.1,blk(),o,0,fy-.06,fz-.02,14);for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.0145,.002,4,14),blk());r.rotation.x=PI/2;r.position.set(0,fy-.03-i*.016,fz-.02);o.add(r)}
    if(P.fore)P.fore.position.set(0,fy-.06,fz-.02);return{name:'vertical foregrip',kick:.86,spr:.95}}
  if(k==='afg'){const o=grp(g);const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.09,0);s.lineTo(.07,-.035);s.lineTo(.0,-.012);s.lineTo(0,0);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),blk());m.rotation.y=PI/2;m.position.set(-.01,fy,fz+.03);o.add(m);
    if(P.fore)P.fore.position.set(0,fy-.02,fz-.01);return{name:'angled foregrip',kick:.9,spr:.95}}
  if(k==='m203'||k==='m320'){const o=grp(g),ty=fy-.03,m=k==='m320'?M(0x2a2a26,{r:.6}):alu();
    cylZ(.022,.022,.3,m,o,0,ty,fz-.08,18);box(.05,.035,.1,m,o,0,ty+.01,fz+.08);box(.012,.03,.012,m,o,0,ty-.035,fz+.1);const ring=new THREE.Mesh(new THREE.CircleGeometry(.018,16),M(0x050505,{r:1}));ring.rotation.y=PI;ring.position.set(0,ty,fz-.23);o.add(ring);
    if(k==='m320'){box(.02,.07,.04,blk(),o,0,ty-.055,fz+.1)}else{const leaf=box(.004,.035,.025,M(0x1a1a1a),o,-.026,BY+.03,fz-.02)}
    if(P.fore)P.fore.position.set(0,ty-.01,fz-.06);return{name:k==='m320'?'M320 grenade launcher':'M203 grenade launcher',kick:.85,weight:1.4,spr:.97}}
  if(k==='gp25'){const o=grp(g),ty=fy-.032;cylZ(.023,.023,.2,M(0x262826,{m:.4,r:.5}),o,0,ty,fz-.11,18);box(.04,.05,.07,M(0x262826,{m:.4,r:.5}),o,0,ty-.005,fz+.01);box(.024,.06,.03,M(0x4a2a1e,{r:.6}),o,0,ty-.05,fz+.04);
    const ring=new THREE.Mesh(new THREE.CircleGeometry(.019,16),M(0x050505,{r:1}));ring.rotation.y=PI;ring.position.set(0,ty,fz-.21);o.add(ring);return{name:'GP-25 grenade launcher',kick:.85,weight:1.5,spr:.97}}
  if(k==='bipod'){const o=grp(g);box(.03,.02,.03,blk(),o,0,fy-.01,mz+.14);for(const s of[-1,1]){const l=box(.008,.008,.2,blk(),o,s*.012,fy-.022,mz+.24);l.rotation.y=s*.02}return{name:'folding bipod',bip:1,weight:.5}}
  if(k==='m7gl'){const o=grp(g);cylZ(.014,.014,.2,M(0x3a3c36,{m:.5,r:.5}),o,0,BY,mz-.06,14);box(.01,.03,.02,steel(),o,0,BY-.02,mz+.02);return{name:'M7 grenade launcher',kick:1.1,weight:.3}}
  return null}
function side(g,k,P){const fz=P.fore?P.fore.position.z:-.15,out={name:[]};
  if(k==='peq15'||k==='peq15light'){const o=grp(g);box(.045,.032,.075,fde(),o,0,BY+.064,fz-.04);P.laser=lens(o,.006,-.01,BY+.066,fz-.078);P.laserIR=lens(o,.006,.01,BY+.066,fz-.078);P.laserK='vis';box(.01,.008,.01,M(0x2a2a2a),o,.012,BY+.083,fz-.02);out.name.push('PEQ-15 laser');out.spr=.9}
  if(k==='peq2'){const o=grp(g);box(.05,.04,.09,M(0x3a3a34,{r:.6}),o,0,BY+.07,fz-.03);P.laserIR=lens(o,.008,-.01,BY+.07,fz-.076);P.laserK=P.laserK||'ir';out.name.push('PEQ-2 laser');out.spr=.92}
  if(k==='light'||k==='peq15light'){const o=grp(g),x=.034;box(.012,.02,.03,blk(),o,x-.008,BY,fz-.06);cylZ(.011,.014,.1,blk(),o,x,BY,fz-.1,16);const l=new THREE.Mesh(new THREE.CircleGeometry(.012,16),M(0xe8f0ff,{em:0x9aaabb,ei:.6,r:.1}));l.rotation.y=PI;l.position.set(x,BY,fz-.151);o.add(l);P.wlight=l;out.name.push('SureFire weapon light')}
  out.name=out.name.join(' and ');return out.name?out:null}
function muzzle(g,k,P,id){const mz=P.muzzle?P.muzzle.position.z+.04:-.5,ak=/^ak|^type56/.test(id);
  if(k==='supp'||k==='pbs'){const L=k==='pbs'?.2:.165,r=k==='pbs'?.019:.0195,o=grp(g);cylZ(r,r,L,k==='pbs'?M(0x24262a,{m:.4,r:.55}):M(0x3a3832,{m:.3,r:.65}),o,0,BY,mz-L/2+.03,20);
    const f=new THREE.Mesh(new THREE.RingGeometry(.005,r,20),M(0x111111,{r:.8}));f.rotation.y=PI;f.position.set(0,BY,mz-L+.029);o.add(f);
    if(P.muzzle)P.muzzle.position.z=mz-L-.01;return{name:k==='pbs'?'PBS-1 suppressor':'suppressor',sup:1,kick:.85,weight:.5}}
  return null}
// a tape wrap, spray paint, the "jungle" taped pair of magazines
function finish(g,k,P){if(k==='tan'){g.traverse(m=>{if(!m.isMesh||!m.material||Array.isArray(m.material))return;const c=m.material.color;if(!c)return;const l=c.r+c.g+c.b;if(l<.35&&!m.material.transparent&&!m.material.isMeshBasicMaterial){m.material=m.material.clone();m.material.color.setHex(Math.random()<.5?0x8a7a5c:0x7a6c50);m.material.roughness=.8;m.material.metalness=.05}});return{name:'spray-painted tan'}}
  if(k==='tape'){const t=M(Math.random()<.5?0x3a3e2e:0x1c1c1c,{r:.9});const z=P.fore?P.fore.position.z:-.15;for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.03,.006,4,14),t);r.position.set(0,BY,z+.02-i*.018);r.scale.set(.85,1,1);g.add(r)}return{name:'taped handguard'}}
  if(k==='jungle'&&P.mag){const c=P.mag.clone(true);c.position.set(.03,0,0);P.mag.add(c);c.position.set(.028,0,.0);c.rotation.z=PI;c.position.y=-.21;const t=M(0x2a2a2a,{r:.9});box(.06,.012,.05,t,P.mag,.014,-.08,-.04);return{name:'two magazines taped together'}}
  return null}

/* ---------------- fitting a kit to a gun ---------------- */
function fit(g,kit){const P=g.userData.P||{},id=kit.id,ar=/^m16|^m4/.test(id),ak=/^ak|^type56/.test(id),fx={spr:1,kick:1,weight:0,fov:null,sup:0,bip:0,melee:1,names:[]};
  const add=r=>{if(!r)return;if(r.name)fx.names.push(r.name);if(r.spr)fx.spr*=r.spr;if(r.kick)fx.kick*=r.kick;if(r.weight)fx.weight+=r.weight;if(r.fov)fx.fov=r.fov;if(r.ret)fx.ret=r.ret;if(r.sup)fx.sup=1;if(r.bip)fx.bip=1;if(r.melee)fx.melee=r.melee;if(r.sl)P.sl=r.sl;if(r.sl)fx.optic=1};
  const tag=(slot,fn)=>{const n0=g.children.length;fn();for(let i=n0;i<g.children.length;i++)g.children[i].userData.slot=slot};
  {const b=g.children.find(c=>c.name==='optic');if(b)b.userData.slot='optic'}
  tag('optic',()=>{
  if(kit.optic){// clear the built-in optic first
    const old=g.children.find(c=>c.name==='optic');if(old)g.remove(old);
    const handle=id==='m16a2'||id==='m4iron';const T=ar?(id==='m16a1'?BY+.07:handle?BY+.097:BY+.041):ak?BY+.04:BY+.034;
    if(ar&&handle)picRail(g,.12,BY+.094,.1);
    if(!ar&&!ak&&/acog|eotech|m68/.test(kit.optic))picRail(g,.12,T-.003,.06);
    if(OPT[kit.optic])add(OPT[kit.optic](g,T));
    if(ar&&id==='m4'){// back-up iron sights folded flat behind the optic
      box(.02,.008,.02,blk(),g,0,BY+.045,.19);box(.016,.004,.018,blk(),g,0,BY+.051,.19)}}
  else if(id==='m4'&&g.children.find(c=>c.name==='optic')){fx.names.push('Aimpoint M68 red-dot sight');fx.spr*=.88;fx.optic=1}});
  tag('ris',()=>{if(kit.ris&&ar){const z0=-.07,z1=id==='m4'||id==='m4iron'?-.25:-.37,L=z0-z1,zc=(z0+z1)/2;picRail(g,L,BY+.04,zc);picRail(g,L,BY-.04,zc,0,PI);picRail(g,L,BY,zc,.03,-PI/2);picRail(g,L,BY,zc,-.03,PI/2);
    box(.056,.07,L-.004,M(0x1b1c1e,{r:.7}),g,0,BY,zc);fx.names.push('rail handguard')}});
  tag('muzzle',()=>add(muzzle(g,kit.muzzle,P,id)));tag('under',()=>add(under(g,kit.under,P,id)));tag('side',()=>add(side(g,kit.side,P)));
  tag('bay',()=>{if(kit.bay&&BAY[kit.bay]){const mz=P.muzzle?P.muzzle.position.z+.04:-.6;add(bayonet(g,kit.bay,mz))}});
  tag('sling',()=>{if(kit.sling)add(sling(g,kit.sling,P))});tag('finish',()=>add(finish(g,kit.finish,P)));
  g.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.castShadow=true});
  P.kit=fx;P.kitSpec=kit;g.userData.P=P;return fx}

// gunModel(id) stays exactly as before; gunModel(id, kit) fits a kit, or rolls one with {rand:1}
const _gm=A.gunModel;A.gunModel=function(id,kit){const g=_gm(id);if(!g||!kit)return g;let k=kit;if(kit.rand){k=roll(id,kit);if(!k)return g}try{fit(g,k)}catch(e){console.error(e)}return g};
A.gunKit=roll;

/* ---------------- your rifle for this battle ---------------- */
let mine=null;
// the rifle you took from the rack in camp is the one you carry into the battle that follows
G.pkitFor=function(gid){if(!gid)return null;const b=G.war&&(G.war.bn||G.war.n),camp=!!(G.battle&&G.battle.camp);if(mine&&mine.gid===gid&&(mine.b===b||(mine.camp&&!camp))){if(mine.b!==b){mine.b=b;mine.camp=false}return mine.k}const k=roll(gid,{team:0});mine={gid,b,k,told:false,camp};return k};
G.pkitShuffle=function(){mine=null};
// what this rifle could carry in this war and year (each slot's choices), and setting what yours carries
A.gunPool=id=>{const p=pool(id,0);if(!p)return null;const o={};for(const s of['optic','muzzle','under','side','bay','sling','finish'])if(p[s]){const L=[];for(const[c,w]of p[s])if(w>0&&!L.includes(c))L.push(c);if(L.length>1||(L.length===1&&L[0]))o[s]=L.includes(null)?L:[null,...L]}o.ris=p.ris;return o};
G.setPkit=function(gid,kit){const b=G.war&&(G.war.bn||G.war.n),camp=!!(G.battle&&G.battle.camp);mine={gid,b,k:kit,told:false,camp}};
// tell the player once what is on the rifle, and teach what it does
const _up=G.updatePlayer;G.updatePlayer=function(dt){_up(dt);try{const gp=G.pgunP&&G.pgunP();if(mine&&!mine.told&&gp&&gp.kit&&G.battle&&!G.battle.camp){mine.told=true;const fx=gp.kit;
    if(fx.names.length&&G.banner)G.banner((G.pgunName||'Your rifle'),'Fitted with '+fx.names.join(', ')+'.');
    const L=window.NMLLEARN;if(L&&L.note){const k=mine.k||{};
      if(fx.fov)L.note('att:mag','Magnified optics','A 3x or 4x optic lets you see and hit men at long range, but it narrows your view; soldiers learn to keep both eyes open when using one.');
      else if(fx.optic)L.note('att:dot','Red-dot sights','A red-dot or holographic sight puts an aiming mark on the target with no need to line up front and rear sights. It made quick, accurate shooting far easier for ordinary soldiers.');
      if(fx.sup)L.note('att:sup','Suppressors','A suppressor does not make a rifle silent: the bullet still cracks as it breaks the sound barrier. It does hide the muzzle flash and make the shot much harder to place.');
      if(/M203|M320|GP-25/.test(fx.names.join()))L.note('att:gl','Grenade launchers','An under-barrel launcher gives a rifleman a small explosive round he can lob 150 to 400 metres. The grenadier was a key man in the fire team.');
      if(k.bay)L.note('att:bay','Fixed bayonets','Bayonets caused few wounds in modern war, but the order to fix them told men they were about to close with the enemy.');
      if(fx.bip)L.note('att:bip','Bipods','A bipod takes the weight of the rifle off your arms and makes it much steadier when you lie down to shoot.')}}}catch(e){}};
})();
