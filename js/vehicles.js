/* No Man's Land — vehicles, mounted weapons, aircraft and transport intros */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,V3=THREE.Vector3,PI=Math.PI,P=G.P;
const rand=G.rand,clamp=G.clamp,lerp=G.lerp,ri=(a,b)=>Math.floor(rand(a,b+1)),ad=(a,b)=>G.angDiff(a,b);
const grp=()=>new THREE.Group(),M=(h,o)=>A.mat(h,o||{}),box=A.box,cyl=A.cyl;
const cylX=(r0,r1,l,m,p,x,y,z,s=14)=>{const c=cyl(r0,r1,l,m,p,x,y,z,s);c.rotation.z=-PI/2;return c};
const cylZ=(r0,r1,l,m,p,x,y,z,s=14)=>{const c=cyl(r0,r1,l,m,p,x,y,z,s);c.rotation.x=PI/2;return c};
const sprof=(pts,w,m,p,x=0,y=0,z=0)=>{const o=A.prof(pts.map(([zz,yy])=>[zz,yy]),w,m,p,0);o.position.set(x,y,z);return o};
const plan=(pts,t,m,p,x=0,y=0,z=0)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});g.translate(0,0,-t/2);g.rotateX(PI/2);return A.mesh(g,m,p,x,y,z)};
const _q=new THREE.Quaternion(),_v=new V3();
G.vehicles=[];G.emps=[];G.horses=[];G.air=[];G.prompt='';G.gunMark=null;
const CHAR=()=>M(0x1d1b18,{r:.95,map:A.tex.metal});

/* ================= models ================= */
function wheel(r,w,m,p,x,y,z,spk,hub){const g=grp();g.position.set(x,y,z);p.add(g);
  if(spk){const rim=new THREE.Mesh(new THREE.TorusGeometry(r-.035,.04,6,22),m);rim.rotation.y=PI/2;rim.castShadow=true;g.add(rim);
    for(let i=0;i<spk;i++){const s=box(w*.45,r*2-.1,.04,m,g,0,0,0);s.rotation.x=i/spk*PI}cylX(.09,.09,w+.04,hub||m,g,0,0,0,8)}
  else{cylX(r,r,w,m,g,0,0,0,18);cylX(r*.55,r*.55,w+.03,hub||m,g,0,0,0,10)}
  return g}
const HCOL=[0x5a3a22,0x3a2618,0x7a5532,0x2a2420,0x8a8478,0x6b4a2e,0xa08868];
function horse(o={}){
  const g=grp(),col=o.col!=null?o.col:HCOL[ri(0,HCOL.length-1)],coat=M(col,{r:.55}),cl=new THREE.Color(col),lowC=cl.clone().multiplyScalar(.55),dark=M(0x16120e,{r:.7}),
    low=M(lowC.getHex(),{r:.6}),hoofM=M(0x1a1612,{r:.45}),tack=M(0x3a2414,{r:.55}),metal=M(0x9a9a96,{m:.85,r:.35}),eyeM=M(0x050403,{r:.15});
  const body=grp();g.add(body);
  // barrel, chest and quarters as one smooth body
  loft([[-1.04,.06,.06,1.5,2.2],[-.98,.34,.42,1.47,2.3],[-.86,.52,.64,1.43,2.4],[-.66,.6,.76,1.42,2.4,1.06],[-.4,.58,.72,1.38,2.5],[-.1,.57,.74,1.37,2.5],[.2,.6,.78,1.4,2.4],[.46,.56,.8,1.44,2.3,1.08],[.66,.46,.74,1.48,2.2],[.82,.32,.54,1.52,2.1],[.9,.08,.12,1.55,2]],coat,body,24);
  // neck: thick at the shoulder, crested on top, rising to the poll
  const neck=grp();neck.position.set(0,1.62,.64);neck.rotation.x=-1.02;body.add(neck);
  loft([[0,.36,.56,0,2.2,1.1],[.25,.3,.48,.02,2.2,1.15],[.5,.24,.38,.04,2.2,1.2],[.72,.2,.3,.04,2.2],[.86,.18,.26,.02,2.2]],coat,neck,18);
  // mane along the crest
  loft([[.02,.05,.08,.24,2],[.3,.06,.1,.21,2],[.6,.05,.09,.17,2],[.86,.04,.06,.13,2]],dark,neck,8);
  for(let i=0;i<14;i++){const m=box(.008,.1,.07,dark,neck,(i%2?.025:-.025),.19-i*.008,.04+i*.06);m.rotation.z=(i%2?1:-1)*.28}
  // head: wide jowl tapering to the muzzle, angled down from the poll
  const head=grp();head.position.set(0,0,.86);head.rotation.x=1.9;neck.add(head);
  loft([[-.06,.14,.2,0,2.2],[.04,.2,.28,-.02,2.2,.9],[.2,.17,.24,-.02,2.3],[.38,.14,.19,-.01,2.4],[.52,.13,.16,0,2.4],[.6,.12,.13,0,2.3],[.64,.06,.07,0,2]],coat,head,18);
  for(const sd of[-1,1]){const e=A.mesh(new THREE.SphereGeometry(.022,10,8),eyeM,head,sd*.095,.05,.12);
    const ear=new THREE.Mesh(new THREE.ConeGeometry(.035,.13,8),coat);ear.position.set(sd*.06,.12,-.04);ear.rotation.set(-.4,0,sd*-.25);head.add(ear);
    A.mesh(new THREE.SphereGeometry(.018,8,6),dark,head,sd*.04,.02,.63).scale.set(1,1.3,.6)}
  // bridle and bit
  box(.22,.022,.022,tack,head,0,.0,.42);box(.012,.022,.42,tack,head,.11,.0,.25);box(.012,.022,.42,tack,head,-.11,.0,.25);box(.2,.022,.022,tack,head,0,.08,.05);cyl(.006,.006,.18,metal,head,0,-.06,.55,6).rotation.z=PI/2;
  // tail: a dock and a fall of hair
  const tail=grp();tail.position.set(0,1.62,-.98);tail.rotation.x=-2.75;body.add(tail);cyl(.035,.06,.3,dark,tail,0,.15,0,8);
  const hair=grp();hair.position.y=.28;tail.add(hair);for(let i=0;i<7;i++){const st=cyl(.01,.035,.62,dark,hair,(i-3)*.012,.3,(i%3-1)*.012,5);st.rotation.z=(i-3)*.04;st.rotation.x=(i%2?.05:-.05)}
  // legs: muscled forearm and gaskin, slim cannon, fetlock, angled pastern, hoof
  const legs=[],socks=Math.random()<.35;
  for(const[x,z,front]of[[.17,.56,1],[-.17,.56,1],[.17,-.62,0],[-.17,-.62,0]]){
    const hip=grp();hip.position.set(x,1.3,z);body.add(hip);
    if(front){loft([[0,.2,.24,0,2.2],[.2,.15,.2,.0,2.2],[.45,.1,.12,0,2.2],[.6,.08,.09,0,2]].map(a=>[a[0],a[1],a[2],a[3],a[4]]),coat,(()=>{const q=grp();q.rotation.x=PI/2;hip.add(q);return q})(),12)}
    else{const q=grp();q.rotation.x=PI/2;hip.add(q);loft([[0,.24,.42,.03,2.2],[.25,.18,.3,-.03,2.2],[.5,.11,.15,-.02,2.2],[.62,.08,.1,0,2]],coat,q,12)}
    const knee=grp();knee.position.set(0,-.6,0);hip.add(knee);A.mesh(new THREE.SphereGeometry(.055,10,8),low,knee,0,0,0);
    cyl(.04,.05,.36,socks&&Math.random()<.5?M(0xe8e2d6,{r:.6}):low,knee,0,-.19,0,8);A.mesh(new THREE.SphereGeometry(.052,10,8),low,knee,0,-.38,.0);
    const pst=cyl(.038,.042,.12,low,knee,0,-.44,.03,8);pst.rotation.x=-.45;const hf=cyl(.06,.075,.09,hoofM,knee,0,-.53,.06,10);hf.rotation.x=-.12;
    legs.push({hip,knee,front})}
  if(o.saddle!==false){const sd=grp();sd.position.set(0,1.775,-.02);body.add(sd);
    loft([[-.3,.46,.16,0,2.4,.6],[-.2,.5,.12,-.01,2.4,.5],[.1,.48,.08,-.02,2.4,.4],[.24,.44,.14,0,2.4,.7],[.3,.3,.08,0,2]],tack,sd,16);
    box(.62,.02,.66,M(o.blanket||[0x6a2020,0x20304a,0x5a5030][ri(0,2)],{map:A.tex.fabric}),body,0,1.735,-.02);
    for(const s2 of[-1,1]){box(.02,.42,.05,tack,sd,s2*.27,-.25,.02);box(.09,.02,.07,metal,sd,s2*.28,-.47,.02)}
  }
  A.shade(g);return{g,body,legs,neck,head,ph:Math.random(),lq:0,spd:0}}
function animHorse(h,dt,spd,x,y,z){const gal=spd>6,a=Math.abs(spd);h.ph+=a*dt/(gal?3.4:1.7);
  const offs=gal?[0,.1,.55,.65]:[0,.5,.25,.75],amp=a<.15?0:Math.min(.62,.2+a*.05);
  h.legs.forEach((l,i)=>{const c=(h.ph+offs[i])*PI*2;l.hip.rotation.x=Math.sin(c)*amp;l.knee.rotation.x=Math.max(0,Math.cos(c))*amp*1.5});
  h.body.position.y=a<.15?0:Math.abs(Math.sin(h.ph*PI*(gal?2:4)))*(gal?.11:.035);h.body.rotation.x=gal?Math.sin(h.ph*PI*2)*.05:0;
  h.neck.rotation.x=-1.02+(gal?Math.sin(h.ph*PI*2+1)*.14:a<.15?Math.sin(G.time*.7+h.ph*9)*.05:Math.sin(h.ph*PI*4)*.05);
  const q=Math.floor(h.ph*4);if(a>.2&&q!==h.lq){h.lq=q;if(x!=null)AU.hoof(x,y,z,gal)}}
function crew(parent,x,y,z,ry,pose){const u=G.spawn(0,G.war.era<=1?'melee':'rifle',0,0,{style:'hold'});const i=G.units.indexOf(u);if(i>=0)G.units.splice(i,1);
  parent.add(u.root);u.root.position.set(x,y,z);u.root.rotation.set(0,ry||0,0);const J=u.J;const rx=(b,a)=>{if(J[b])J[b].rotation.x+=a},rz=(b,a)=>{if(J[b])J[b].rotation.z+=a};
  if(pose==='sit'||pose==='ride'){rx('lth',-1.5);rx('rth',-1.5);rx('lkn',1.5);rx('rkn',1.5);if(pose==='ride'){rz('lth',.32);rz('rth',-.32);rx('lth',.5);rx('rth',.5);rx('lkn',-.3);rx('rkn',-.3)}u.root.position.y-=.83}
  rx('lsh',-.5);rx('rsh',-.4);rx('lel',-.8);rx('rel',-.7);if(J.head){J.head.rotation.y=rand(-.5,.5);J.head.rotation.x=rand(-.15,.25)}if(J.spine)J.spine.rotation.x=rand(0,.12);
  return u}
function chariot(){const g=grp(),wd=M(0x7a5532,{map:A.tex.wood}),dk=M(0x3a2a1a,{r:.8}),br=M(0xa8803a,{m:.8,r:.4});
  box(1.1,.08,.85,wd,g,0,.78,-.2);box(1.1,.62,.06,wd,g,0,1.1,.22);box(1.12,.06,.1,br,g,0,1.42,.22);for(const s of[-1,1])box(.06,.45,.8,wd,g,s*.55,1.0,-.2);
  const wh=[wheel(.58,.09,dk,g,-.7,.58,-.2,6,br),wheel(.58,.09,dk,g,.7,.58,-.2,6,br)];cylX(.04,.04,1.5,dk,g,0,.58,-.2,6);
  const pole=cylZ(.04,.04,2.8,dk,g,0,.95,1.5,6);pole.rotation.x=PI/2-.12;box(1.5,.07,.07,dk,g,0,1.68,2.75);
  const hs=[horse({saddle:false}),horse({saddle:false})];hs[0].g.position.set(-.48,0,2.45);hs[1].g.position.set(.48,0,2.45);g.add(hs[0].g,hs[1].g);
  A.shade(g);return{g,wheels:wh,horses:hs,hl:1.8,hw:.8}}
function wagon(){const g=grp(),wd=M(0x6e5034,{map:A.tex.wood}),dk=M(0x3a2a1c,{r:.8}),cv=M(0xd9d0b4,{map:A.tex.fabric,side:THREE.DoubleSide,r:.95});
  box(1.5,.12,3.4,wd,g,0,1.0,-.4);for(const s of[-1,1])box(.06,.5,3.4,wd,g,s*.75,1.3,-.4);box(1.5,.5,.06,wd,g,0,1.3,1.3);box(1.5,.5,.06,wd,g,0,1.3,-2.1);
  box(1.4,.08,.42,wd,g,0,1.55,1.05);box(1.4,.35,.06,wd,g,0,1.75,.85);
  const c=A.mesh(new THREE.CylinderGeometry(.82,.82,2.7,16,1,true,PI/2,PI),cv,g,0,1.5,-.75);c.rotation.x=PI/2;
  for(let i=0;i<4;i++){const h=new THREE.Mesh(new THREE.TorusGeometry(.83,.025,5,14,PI),wd);h.position.set(0,1.5,.55-i*.88);g.add(h)}
  const wh=[];for(const s of[-1,1]){wh.push(wheel(.52,.09,dk,g,s*.86,.52,.85,10,dk));wh.push(wheel(.66,.09,dk,g,s*.86,.66,-1.65,12,dk))}
  const pole=cylZ(.045,.045,2.4,dk,g,0,.85,2.4,6);pole.rotation.x=PI/2-.1;
  const hs=[horse({saddle:false}),horse({saddle:false})];hs[0].g.position.set(-.48,0,3.5);hs[1].g.position.set(.48,0,3.5);g.add(hs[0].g,hs[1].g);
  A.shade(g);return{g,wheels:wh,horses:hs,hl:2.3,hw:.9}}
function locomotive(){const g=grp(),bk=M(0x1d1d1f,{m:.55,r:.45,map:A.tex.metal}),rd=M(0x7a2018,{r:.6}),br=M(0xb08a3a,{m:.85,r:.35}),gr=M(0x22382a,{r:.6,map:A.tex.metal}),wd=M(0x5a4030,{map:A.tex.wood});
  box(2.3,.35,8.6,bk,g,0,1.05,0);cylZ(.8,.8,4.7,bk,g,0,2.2,1.15,18);for(const z of[-.8,.6,2.0,3.2])cylZ(.82,.82,.07,br,g,0,2.2,z,18);
  cylZ(.84,.84,.6,bk,g,0,2.2,3.75,18);cyl(.42,.24,1.25,bk,g,0,3.4,3.55,12);cyl(.3,.36,.5,br,g,0,3.1,1.5,12);box(.3,.3,.25,br,g,0,2.9,4.15);
  box(2.6,2.2,2.0,gr,g,0,2.55,-1.95);box(2.85,.1,2.5,bk,g,0,3.7,-1.95);
  sprof([[3.9,.25],[4.7,.25],[4.3,1.05],[3.9,1.05]],2.2,rd,g);
  const wh=[];for(const s of[-1,1]){for(const z of[1.9,.15,-1.6])wh.push(wheel(.82,.12,rd,g,s*1.12,.82,z,12,bk));wh.push(wheel(.45,.12,rd,g,s*1.12,.45,3.7,8,bk))}
  for(const s of[-1,1])box(.08,.08,3.6,M(0x8a8a88,{m:.9,r:.3}),g,s*1.22,.85,.15);
  const smoke=new THREE.Object3D();smoke.position.set(0,4.05,3.55);g.add(smoke);A.shade(g);return{g,wheels:wh,smoke,hl:4.4,hw:1.3}}
function tender(){const g=grp(),bk=M(0x1d1d1f,{m:.5,r:.5,map:A.tex.metal}),gr=M(0x22382a,{r:.6,map:A.tex.metal});box(2.3,.3,4.4,bk,g,0,1.0,0);box(2.4,1.6,4.2,gr,g,0,2.0,0);
  A.mesh(new THREE.SphereGeometry(1,10,6,0,PI*2,0,PI/2),M(0x111111,{r:1}),g,0,2.8,0).scale.set(1.1,.35,1.9);
  const wh=[];for(const s of[-1,1])for(const z of[1.4,-1.4])wh.push(wheel(.45,.12,bk,g,s*1.12,.45,z,0,bk));A.shade(g);return{g,wheels:wh,hl:2.2,hw:1.3}}
function flatcar(){const g=grp(),bk=M(0x2a2622,{m:.4,r:.6,map:A.tex.metal}),wd=M(0x6a4c34,{map:A.tex.wood});box(2.6,.18,8.2,wd,g,0,1.15,0);
  for(const s of[-1,1]){box(.08,.7,8.2,wd,g,s*1.3,1.55,0);box(.3,.07,7.6,wd,g,s*.95,1.62,0)}box(2.6,.7,.08,wd,g,0,1.55,4.1);box(2.6,.7,.08,wd,g,0,1.55,-4.1);
  const wh=[];for(const s of[-1,1])for(const z of[2.9,2.0,-2.0,-2.9])wh.push(wheel(.42,.12,bk,g,s*1.1,.42,z,0,bk));A.shade(g);return{g,wheels:wh,hl:4.1,hw:1.35}}
function truck(o={}){const g=grp(),c=M(o.col||0x4b5131,{map:A.tex.metal,r:.7,m:.25}),dk=M(0x1b1a18,{r:.9}),wd=M(0x6a5038,{map:A.tex.wood,r:.9}),gl=M(0x223038,{r:.15,m:.5});
  box(1.1,.25,6.2,dk,g,0,.75,0);box(1.5,.85,1.5,c,g,0,1.3,2.35);box(1.32,.78,.08,dk,g,0,1.3,3.12);for(const s of[-1,1])box(.5,.08,1.3,c,g,s*.98,1.05,2.4);
  if(o.ww1){box(2.0,.7,1.3,c,g,0,1.25,.95);box(1.9,.06,.06,dk,g,0,2.05,1.55);for(const s of[-1,1])box(.06,.9,.06,dk,g,s*.95,1.65,1.55)}
  else{box(2.0,1.35,1.45,c,g,0,1.72,.9);box(1.75,.55,.05,gl,g,0,2.05,1.63);if(G.glass){G.glass.flat(g,new THREE.Vector3(0,2.05,1.665),new THREE.Quaternion(),1.75,.55);for(const sd of[-1,1]){box(.05,.5,.7,gl,g,sd*1.0,2.0,1.05);G.glass.flat(g,new THREE.Vector3(sd*1.035,2.0,1.05),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2),.7,.5)}}}
  box(2.3,.12,4.0,wd,g,0,1.2,-1.3);for(const s of[-1,1]){box(.06,.55,4.0,wd,g,s*1.15,1.5,-1.3);box(.32,.06,3.8,wd,g,s*.85,1.6,-1.3)}box(2.3,.55,.06,wd,g,0,1.5,.68);
  const wh=[];for(const s of[-1,1])for(const z of[2.3,-1.55,-2.65])wh.push(wheel(.5,.32,dk,g,s*1.0,.5,z,o.ww1?8:0,M(0x2a2a26)));
  A.shade(g);return{g,wheels:wh,hl:3.2,hw:1.2}}
function heli(o={}){const g=grp(),c=M(o.col||0x48502f,{map:A.tex.metal,r:.6,m:.3}),dk=M(0x1a1a1a,{r:.8}),gl=M(0x2b3a44,{r:.1,m:.6});
  box(2.2,.1,3.3,c,g,0,.65,0);box(2.2,.12,3.3,c,g,0,2.45,0);box(2.2,1.8,.1,c,g,0,1.55,-1.6);for(const s of[-1,1]){box(.1,1.8,.18,c,g,s*1.05,1.55,1.55);box(.06,1.6,1.25,c,g,s*1.14,1.5,-1.0)}
  const n=A.mesh(new THREE.SphereGeometry(1,16,12,0,PI*2,0,PI*.62),gl,g,0,1.45,1.6);n.rotation.x=PI/2;n.scale.set(1.08,1.15,.95);
  box(2.15,.9,.5,c,g,0,1.0,1.75);cylZ(.55,.22,6.6,c,g,0,1.95,-4.85,12);box(1.3,.65,2.5,c,g,0,2.8,-.3);cyl(.08,.08,.55,dk,g,0,3.3,0,8);
  box(.08,1.4,.9,c,g,0,2.55,-7.9);box(1.6,.06,.5,c,g,0,2.0,-6.8);
  const rotor=grp();rotor.position.set(0,3.55,0);g.add(rotor);box(14.4,.04,.42,dk,rotor,0,0,0);box(.42,.04,14.4,dk,rotor,0,0,0).visible=false;
  const tr=grp();tr.position.set(.18,2.75,-8.0);g.add(tr);box(.04,1.7,.16,dk,tr,0,0,0);
  for(const s of[-1,1]){cylZ(.05,.05,3.6,dk,g,s*.98,.08,.1,6);for(const z of[.9,-.8]){const st=cyl(.04,.04,.6,dk,g,s*.9,.38,z,6);st.rotation.z=s*.3}}
  A.shade(g);return{g,rotor,tr,hl:3,hw:1.2}}
let JD=null;function jeepDash(){if(JD)return JD;const c=document.createElement('canvas');c.width=512;c.height=132;const x=c.getContext('2d');x.fillStyle='#3d4230';x.fillRect(0,0,512,132);
  const dial=(cx,r,lab,ticks)=>{x.fillStyle='#0e0f0c';x.beginPath();x.arc(cx,66,r,0,7);x.fill();x.strokeStyle='#8a8a80';x.lineWidth=4;x.stroke();x.fillStyle='#e8e4d0';x.strokeStyle='#e8e4d0';x.lineWidth=2;
    for(let i=0;i<=ticks;i++){const a=-2.2+i*4.4/ticks;x.beginPath();x.moveTo(cx+Math.sin(a)*r*.82,66-Math.cos(a)*r*.82);x.lineTo(cx+Math.sin(a)*r*.95,66-Math.cos(a)*r*.95);x.stroke()}x.font='bold 13px sans-serif';x.textAlign='center';x.fillText(lab,cx,66+r*.55)};
  dial(80,56,'MPH',12);dial(205,34,'FUEL',4);dial(300,34,'TEMP',4);dial(395,34,'AMP',4);x.fillStyle='#c8c2a8';x.font='bold 12px sans-serif';x.fillText('LIGHTS',470,40);x.fillText('IGN',470,96);
  x.fillStyle='#222';x.beginPath();x.arc(470,60,9,0,7);x.fill();x.beginPath();x.arc(470,112,9,0,7);x.fill();JD=new THREE.CanvasTexture(c);JD.encoding=THREE.sRGBEncoding;return JD}
function jeep(col){const g=grp(),c=M(col,{map:A.tex.metal,r:.7,m:.2}),dk=M(0x1a1a18,{r:.9}),st=M(0x2a2a26,{r:.6});
  // the tub: floor pan, the sections ahead of and behind the doorways, and between the seats; the doors themselves are in doors.js
  box(1.55,.12,2.2,c,g,0,.735,-.3);box(1.55,.43,.95,c,g,0,1.01,-.925);box(1.55,.43,.45,c,g,0,1.01,.575);box(1.1,.43,.8,c,g,0,1.01,-.05);box(1.3,.45,1.1,c,g,0,1.0,1.25);box(1.22,.5,.06,dk,g,0,.95,1.82);for(const s of[-1,1]){box(.34,.08,.95,c,g,s*.72,1.02,1.2);box(.34,.08,.8,c,g,s*.72,1.02,-1.15)}
  const ws=grp();ws.position.set(0,1.24,.68);ws.rotation.x=-.12;g.add(ws);box(1.42,.05,.05,c,ws,0,0,0);box(1.42,.05,.05,c,ws,0,.48,0);for(const s of[-1,1])box(.05,.5,.05,c,ws,s*.69,.24,0);box(.04,.46,.04,c,ws,0,.24,0);if(G.glass)for(const s of[-1,1])G.glass.flat(ws,new THREE.Vector3(s*.345,.24,.0),new THREE.Quaternion(),.62,.43);
  for(const s of[-1,1]){box(.45,.1,.45,st,g,s*.33,1.12,-.05);box(.45,.45,.08,st,g,s*.33,1.36,-.3)}box(1.2,.1,.4,st,g,0,1.12,-1.0);
  // the driver's place: dashboard and gauges, a three-spoke wheel on its column, gear and transfer levers, floor and pedals
  box(1.38,.22,.08,c,g,0,1.3,.66);box(1.3,.05,.2,c,g,0,1.42,.6);const gt=jeepDash();const dp=new THREE.Mesh(new THREE.PlaneGeometry(.62,.16),new THREE.MeshStandardMaterial({map:gt,roughness:.6}));dp.position.set(.08,1.31,.615);dp.rotation.y=PI;g.add(dp);
  const ndl=grp();ndl.position.set(.27,1.31,.61);g.add(ndl);box(.004,.045,.004,M(0xffffff,{r:.4}),ndl,0,.02,0);
  box(1.4,.04,1.3,M(0x2a2a26,{r:.9}),g,0,.72,.05);for(const x of[.42,.24,.0])box(.06,.03,.1,st,g,x,.82,.48);
  const col0=cylZ(.025,.03,.5,dk,g,.33,1.32,.52,8);col0.rotation.x=PI/2-1.1+PI/2;
  const sw=grp();sw.position.set(.33,1.47,.36);sw.rotation.x=-1.0;g.add(sw);const swi=grp();sw.add(swi);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.19,.016,8,28),M(0x151514,{r:.5}));swi.add(rim);cyl(.035,.035,.04,dk,swi,0,0,0,10).rotation.x=PI/2;
  for(let i=0;i<3;i++){const sp=box(.012,.17,.01,M(0x4a4a46,{m:.6,r:.4}),swi,0,0,0);const a=i*2*PI/3+PI;sp.position.set(Math.sin(a)*.095,Math.cos(a)*.095,0);sp.rotation.z=-a}
  for(const[x,z,r]of[[-.05,.05,.2],[.05,-.05,-.15]]){const l=cyl(.012,.012,.42,st,g,x,1.0,z,6);l.rotation.x=r;cyl(.03,.03,.04,dk,g,x,1.2,z+r*.4,8)}
  const lvr=cyl(.012,.012,.38,st,g,.04,.98,.15,6);lvr.rotation.x=.25;
  const wh=[];for(const s of[-1,1])for(const z of[1.2,-1.15])wh.push(wheel(.38,.26,dk,g,s*.74,.38,z,0,M(0x3a3a34)));
  A.shade(g);return{g,wheels:wh,hl:1.9,hw:.9,h:1.8,sw:swi,swG:sw,ndl}}

/* ---------- tanks after the Great War, modelled on the real machines of each side ----------
   WWII: a cast-turret medium with vertical-volute bogies (Sherman type) for your side; a slab-sided medium with small paired
   road wheels, return rollers, side skirts and a long muzzle-braked 75 mm (Panzer IV type) for the enemy.
   Modern: an angular-turret MBT with full skirts and a 120 mm (Abrams type) for your side; a dome-turret MBT with reactive
   armour blocks, fuel drums and an unditching log (T-72 type) for the enemy. Forward is +z. */
let TRK=null;function trackTex(){if(TRK)return TRK;const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='#1d1c1a';x.fillRect(0,0,64,64);
  for(let i=0;i<4;i++){x.fillStyle='#34322e';x.fillRect(0,i*16+2,64,10);x.fillStyle='#4a4741';x.fillRect(4,i*16+4,24,3);x.fillRect(36,i*16+4,24,3);x.fillStyle='#121110';x.fillRect(30,i*16,4,16)}
  TRK=new THREE.CanvasTexture(c);TRK.wrapS=TRK.wrapT=THREE.RepeatWrapping;TRK.encoding=THREE.sRGBEncoding;return TRK}
// a closed track run through the given side-profile points [z,y]
function trackLoop(g,x,pts,w,th){const t=trackTex();for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const m=new THREE.MeshStandardMaterial({color:0xffffff,map:t.clone(),roughness:.95,metalness:.2});m.map.needsUpdate=true;m.map.repeat.set(1,L/.16);
    const s=box(w,th,L,m,g,x,(a[1]+b[1])/2,(a[0]+b[0])/2);s.rotation.x=-Math.atan2(b[1]-a[1],b[0]-a[0])}}
function rwheel(g,x,y,z,r,w,mat,hub,wheels){const wg=grp();wg.position.set(x,y,z);g.add(wg);cylX(r,r,w,mat,wg,0,0,0,16);cylX(r*.92,r*.92,w+.02,M(0x161616,{r:.95}),wg,0,0,0,16);cylX(r*.55,r*.55,w+.04,hub,wg,0,0,0,10);
  for(let i=0;i<5;i++){const b=box(w+.05,r*.1,r*.1,hub,wg,0,Math.cos(i*1.257)*r*.38,Math.sin(i*1.257)*r*.38)}wheels.push(wg);return wg}
function sprocket(g,x,y,z,r,w,mat,wheels){const wg=grp();wg.position.set(x,y,z);g.add(wg);cylX(r,r,w,mat,wg,0,0,0,18);for(let i=0;i<12;i++){const t=box(w*.7,.09,.06,mat,wg,0,Math.cos(i*PI/6)*(r+.03),Math.sin(i*PI/6)*(r+.03));t.rotation.x=-i*PI/6}cylX(r*.45,r*.45,w+.06,M(0x2a2a26,{m:.5,r:.5}),wg,0,0,0,10);wheels.push(wg);return wg}
function hatch(p,x,y,z,r,m){cyl(r,r,.06,m,p,x,y,z,14);const h=box(r*.15,.04,r*.5,m,p,x,y+.05,z-r*.5)}
function tankModel2(kind,team){const g=grp(),modern=kind==='modern',desert=/desert|sand/.test(G.war.t);
  const col=team?(modern?0x6e6a4c:0x5e6158):(desert?0xa8946c:modern?0x4d5236:0x4e5434);
  const c=M(col,{map:A.tex.metal,r:.62,m:.3}),dk=M(0x2a2926,{r:.85,map:A.tex.metal}),wm=M(new THREE.Color(col).multiplyScalar(.9).getHex(),{r:.6,m:.3,map:A.tex.metal}),st=M(0x3a3a36,{m:.6,r:.45}),gl=M(0x1a2228,{r:.1,m:.6});
  const wheels=[];let turret=grp(),gun=grp(),muzzle=new THREE.Object3D(),coax=new THREE.Object3D(),d;
  if(!modern&&!team){// ---- Sherman type ----
    const TX=1.12;for(const s of[-1,1]){const x=s*TX;trackLoop(g,x,[[-2.75,.62],[-2.45,.06],[2.25,.06],[2.95,.66],[2.7,1.05],[-2.5,1.02]],.42,.09);
      for(const bz of[-1.55,0,1.55]){box(.22,.42,.62,st,g,x,.62,bz);rwheel(g,x,.33,bz-.32,.27,.2,wm,st,wheels);rwheel(g,x,.33,bz+.32,.27,.2,wm,st,wheels);cylX(.09,.09,.16,st,g,x,.97,bz-.15,10)}
      sprocket(g,x,.7,2.62,.36,.3,st,wheels);rwheel(g,x,.6,-2.55,.28,.2,wm,st,wheels)}
    sprof([[-2.7,.42],[2.4,.42],[2.95,1.0],[-2.85,1.0]],1.7,c,g);
    sprof([[-2.85,.98],[2.95,.98],[2.98,1.12],[1.45,1.98],[-2.55,1.98],[-2.88,1.6]],2.62,c,g);
    for(const s of[-1,1]){box(.12,.12,.12,gl,g,s*1.0,1.25,2.7);box(.2,.04,.2,st,g,s*1.0,1.33,2.7);hatch(g,s*.45,1.99,1.25,.3,c)}
    const bm=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),c);bm.position.set(.55,1.55,2.3);g.add(bm);cylZ(.025,.025,.4,dk,g,.55,1.55,2.55,6);
    box(2.3,.06,1.6,dk,g,0,2.01,-1.8);for(let i=0;i<5;i++)box(1.9,.03,.08,st,g,0,2.05,-1.2-i*.25);box(1.6,.3,.25,st,g,0,1.1,-2.95);
    box(.08,.08,1.3,M(0x5a4630,{r:.8}),g,1.2,2.02,-.4);box(.18,.05,.5,st,g,-1.2,2.02,.6);
    turret.position.set(0,1.98,.05);g.add(turret);const tm=new THREE.Mesh(new THREE.SphereGeometry(1,20,12,0,PI*2,0,PI/2),c);tm.scale.set(.92,.72,1.18);tm.position.z=-.15;turret.add(tm);
    cyl(.95,.98,.1,c,turret,0,.04,-.1,20);box(.95,.55,.3,c,turret,0,.36,1.0);box(.3,.25,.25,c,turret,0,.36,1.2);
    cyl(.32,.34,.22,c,turret,-.38,.78,-.35,14);hatch(turret,-.38,.9,-.35,.28,c);hatch(turret,.4,.73,-.25,.24,c);
    cyl(.02,.02,.5,dk,turret,-.38,1.1,-.05,6);const mg=box(.06,.08,.6,dk,turret,-.38,1.12,.15);
    gun.position.set(0,.36,1.2);turret.add(gun);const bl=2.4;cylZ(.065,.075,bl,st,gun,0,0,bl/2+.1,12);cylZ(.08,.08,.14,st,gun,0,0,bl+.05,12);muzzle.position.set(0,0,bl+.15);coax.position.set(.22,.02,.15);
    d={hl:3.05,hw:1.4,h:2.75}}
  else if(!modern){// ---- Panzer IV type ----
    const TX=1.22;for(const s of[-1,1]){const x=s*TX;trackLoop(g,x,[[-2.75,.66],[-2.45,.06],[2.4,.06],[2.95,.72],[2.7,1.0],[-2.55,1.0]],.4,.08);
      for(let i=0;i<4;i++){const bz=-1.85+i*1.12;box(.1,.3,.6,st,g,x-s*.2,.48,bz);rwheel(g,x,.28,bz-.26,.235,.18,wm,st,wheels);rwheel(g,x,.28,bz+.26,.235,.18,wm,st,wheels)}
      for(let i=0;i<4;i++)cylX(.095,.095,.16,st,g,x,.93,-1.7+i*1.08,10);sprocket(g,x,.72,2.65,.34,.28,st,wheels);rwheel(g,x,.62,-2.6,.3,.18,wm,st,wheels);
      // side skirts on their rails
      box(.03,.62,5.0,c,g,s*1.5,.98,.05);for(let i=0;i<5;i++)box(.04,.05,.05,st,g,s*1.48,1.31,-2+i*1)}
    box(1.75,.55,5.4,c,g,0,.72,0);box(2.85,.06,5.5,c,g,0,1.02,.05);box(2.05,.75,3.4,c,g,0,1.42,.65);box(2.05,.6,2.0,c,g,0,1.35,-1.7);
    sprof([[2.35,1.0],[2.95,.72],[2.95,1.0]],1.75,c,g);box(.4,.1,.08,gl,g,-.55,1.62,2.36);const bm=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),c);bm.position.set(.55,1.55,2.37);g.add(bm);
    for(const s of[-1,1])hatch(g,s*.55,1.81,1.5,.22,c);box(1.9,.04,1.4,dk,g,0,1.66,-1.8);box(.5,.3,.3,st,g,.7,1.0,-2.85);
    turret.position.set(0,1.8,.2);g.add(turret);sprof([[-1.3,0],[1.05,0],[1.1,.62],[.85,.82],[-1.2,.82],[-1.35,.5]],1.75,c,turret);
    for(const s of[-1,1])box(.03,.62,2.2,c,turret,s*1.1,.42,-.15);box(1.7,.04,.04,st,turret,0,.75,-1.25);
    cyl(.3,.32,.32,c,turret,0,.98,-.75,14);hatch(turret,0,1.15,-.75,.26,c);box(.6,.45,.3,c,turret,0,.38,1.15);
    gun.position.set(0,.38,1.3);turret.add(gun);const bl=3.4;cylZ(.055,.065,bl,st,gun,0,0,bl/2+.1,12);cylZ(.1,.1,.3,st,gun,0,0,bl+.2,12);box(.26,.13,.24,st,gun,0,0,bl+.2);muzzle.position.set(0,0,bl+.35);coax.position.set(.2,.02,.1);
    d={hl:3.05,hw:1.55,h:2.7}}
  else if(!team){// ---- Abrams type ----
    const TX=1.52;for(const s of[-1,1]){const x=s*TX;trackLoop(g,x,[[-3.75,.72],[-3.35,.06],[3.3,.06],[3.85,.62],[3.6,.98],[-3.55,1.0]],.62,.1);
      for(let i=0;i<7;i++)rwheel(g,x,.36,-2.75+i*.94,.32,.24,wm,st,wheels);sprocket(g,x,.72,-3.6,.36,.36,st,wheels);rwheel(g,x,.6,3.55,.3,.24,wm,st,wheels);
      box(.08,.72,6.6,c,g,s*1.86,.82,.2);box(.14,.76,1.5,c,g,s*1.88,.82,3.05)}
    sprof([[-3.8,.5],[3.2,.5],[3.95,.85],[3.6,1.05],[2.4,1.42],[-3.7,1.45],[-3.9,1.1]],2.85,c,g);box(3.7,.08,7.2,c,g,0,1.05,0);
    box(2.6,.06,1.7,dk,g,0,1.47,-2.7);for(let i=0;i<6;i++)box(2.3,.03,.06,st,g,0,1.5,-2.0-i*.25);box(.7,.08,.22,gl,g,0,1.44,2.35);
    turret.position.set(0,1.45,-.35);g.add(turret);
    sprof([[-2.0,0],[1.55,0],[2.35,.22],[2.2,.72],[1.1,.85],[-2.0,.85],[-2.15,.4]],2.9,c,turret);sprof([[-3.0,.12],[-2.0,.12],[-2.0,.8],[-3.0,.8]],2.4,dk,turret);
    for(const s of[-1,1]){box(.04,.5,1.0,st,turret,s*1.2,.5,-2.5);for(let i=0;i<6;i++){const t=cylZ(.035,.035,.16,dk,turret,s*(1.25+i%2*.08),.7+(i/2|0)*.06,1.25);t.rotation.y=s*.4}}
    box(.4,.3,.38,c,turret,.75,.98,.8);box(.32,.18,.04,gl,turret,.75,1.0,1.0);box(.3,.34,.3,c,turret,-.3,1.0,.3);
    cyl(.36,.38,.22,c,turret,.7,.96,-.5,14);hatch(turret,.7,1.08,-.5,.3,c);box(.1,.12,1.1,dk,turret,.7,1.22,-.2);hatch(turret,-.7,.88,-.5,.3,c);box(.08,.1,.9,dk,turret,-.7,1.02,-.25);cyl(.015,.015,.6,dk,turret,-.1,1.15,-1.6,6);
    box(1.1,.62,.42,c,turret,0,.42,2.2);
    gun.position.set(0,.42,2.3);turret.add(gun);const bl=5.0;cylZ(.1,.115,bl,c,gun,0,0,bl/2+.1,14);cylZ(.15,.15,.7,c,gun,0,0,2.4,14);for(const z of[1.0,3.6])cylZ(.122,.122,.06,dk,gun,0,0,z,14);muzzle.position.set(0,0,bl+.15);coax.position.set(.3,.08,.1);
    d={hl:3.95,hw:1.95,h:2.45}}
  else{// ---- T-72 type ----
    const TX=1.42;for(const s of[-1,1]){const x=s*TX;trackLoop(g,x,[[-3.35,.72],[-3.05,.06],[2.85,.06],[3.4,.62],[3.15,1.0],[-3.2,1.0]],.58,.09);
      for(let i=0;i<6;i++)rwheel(g,x,.4,-2.55+i*.98,.37,.22,wm,st,wheels);for(let i=0;i<3;i++)cylX(.1,.1,.2,st,g,x,.93,-1.6+i*1.3,10);sprocket(g,x,.72,-3.2,.34,.32,st,wheels);rwheel(g,x,.6,3.1,.3,.22,wm,st,wheels);
      const sk=box(.03,.32,6.3,M(0x1c1c1a,{r:.95}),g,s*1.73,.98,0);for(let i=0;i<6;i++)box(.06,.14,.24,c,g,s*1.76,.98,-2.6+i*1.04)}
    sprof([[-3.4,.5],[2.75,.5],[3.45,.85],[3.15,1.15],[2.2,1.42],[-3.3,1.42],[-3.45,1.1]],3.25,c,g);box(3.55,.06,6.6,c,g,0,1.05,0);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){const b=box(.55,.08,.34,c,g,-1.2+i*.6,1.2+j*.1,2.85-j*.32);b.rotation.x=-.85}
    box(.5,.3,1.0,st,g,0,1.3,2.15);for(const s of[-1,1]){const dr=cylX(.28,.28,.95,M(0x4a4a40,{m:.4,r:.6}),g,s*.6,1.72,-3.3,14)}cylX(.13,.13,3.3,M(0x5a4630,{r:.9}),g,0,1.62,-3.62,8);
    turret.position.set(0,1.42,-.1);g.add(turret);const tm=new THREE.Mesh(new THREE.SphereGeometry(1,22,12,0,PI*2,0,PI/2),c);tm.scale.set(1.18,.66,1.32);tm.position.z=-.1;turret.add(tm);cyl(1.15,1.18,.1,c,turret,0,.04,0,22);
    for(const s of[-1,1])for(let i=0;i<4;i++){const b=box(.32,.3,.12,c,turret,s*(.35+i*.18),.42,1.08-i*.12);b.rotation.y=s*(.25+i*.12)}
    box(.26,.2,.26,M(0x2a2a26,{r:.4}),turret,-.62,.62,.85);cyl(.12,.12,.04,gl,turret,-.62,.62,1.0,12);
    cyl(.32,.34,.2,c,turret,-.45,.68,-.35,14);hatch(turret,-.45,.8,-.35,.28,c);cyl(.02,.02,.3,dk,turret,-.45,.95,-.1,6);box(.08,.1,1.2,dk,turret,-.45,1.02,.2);hatch(turret,.5,.64,-.4,.26,c);
    cyl(.07,.07,1.4,M(0x4a4a40,{r:.6}),turret,.9,.5,-.95,10).rotation.x=PI/2;
    gun.position.set(0,.42,1.3);turret.add(gun);box(.7,.5,.3,c,gun,0,0,0);const bl=5.6;cylZ(.1,.12,bl,c,gun,0,0,bl/2+.1,14);cylZ(.16,.16,.75,c,gun,0,0,2.1,14);for(const z of[1.2,3.9])cylZ(.125,.125,.06,dk,gun,0,0,z,14);muzzle.position.set(0,0,bl+.15);coax.position.set(.3,.05,.1);
    d={hl:3.55,hw:1.8,h:2.25}}
  gun.add(muzzle);gun.add(coax);A.shade(g);return Object.assign({g,turret,gun,muzzle,muzzle2:null,coax,wheels},d)}
function tankModel(kind,team){if(kind==='ww2'||kind==='modern')return tankModel2(kind,team);const g=grp(),era=G.war.era,col=team?(kind==='modern'?0x7d735c:0x5b5e57):(G.war.t==='desert'?0xa8946c:kind==='modern'?0x4d5236:0x4b5131);
  const c=M(col,{map:A.tex.metal,r:.65,m:.3}),dk=M(0x1f1e1b,{r:.9,map:A.tex.metal}),wm=M(0x2c2c28,{r:.7,m:.3});let turret=null,gun=null,muzzle=new THREE.Object3D(),muzzle2=null,coax=new THREE.Object3D(),wheels=[],d;
  if(kind==='ww1'){for(const s of[-1,1])sprof([[-2.8,0],[2.4,0],[4.0,2.35],[3.3,2.6],[-3.4,2.45],[-3.9,1.2]],.62,dk,g,s*1.32,0,0);
    box(2.0,1.6,5.4,c,g,0,1.45,0);box(1.3,.6,1.4,c,g,0,2.5,1.6);for(const s of[-1,1]){box(.75,1.0,1.8,c,g,s*1.95,1.35,.3);const b=cylZ(.06,.07,1.1,dk,g,s*2.15,1.45,1.6,8);b.rotation.y=s*.15}
    muzzle.position.set(2.2,1.45,2.2);g.add(muzzle);muzzle2=new THREE.Object3D();muzzle2.position.set(-2.2,1.45,2.2);g.add(muzzle2);coax.position.set(0,2.4,2.4);g.add(coax);d={hl:3.9,hw:2.3,h:2.6}}
  else{const big=kind==='modern',L=big?7.2:6,Wd=big?2.6:2.1,trW=big?.6:.55;
    for(const s of[-1,1]){box(trW,1.0,L-.2,dk,g,s*(Wd/2+trW/2-.05),.55,0);for(let i=0;i<(big?6:5);i++)wheels.push(cylX(.34,.34,.14,wm,g,s*(Wd/2+trW-.02),.45,-L/2+.9+i*(L-1.8)/(big?5:4),12));
      cylX(.4,.4,.16,wm,g,s*(Wd/2+trW-.02),.72,L/2-.35,10);box(trW+.1,.05,L,c,g,s*(Wd/2+trW/2-.05),1.08,0);if(big)box(.08,.62,L-.6,c,g,s*(Wd/2+trW+.06),.86,0)}
    sprof(big?[[-3.6,.5],[3.1,.5],[3.7,1.05],[3.2,1.55],[-3.4,1.6],[-3.7,1.2]]:[[-2.9,.55],[2.5,.55],[3.0,1.0],[2.4,1.7],[-2.7,1.7],[-3.0,1.2]],Wd,c,g);
    turret=grp();turret.position.set(0,big?1.58:1.7,big?-.4:-.2);g.add(turret);
    sprof(big?[[-2.3,0],[1.4,0],[2.1,.25],[1.9,.72],[-2.0,.78],[-2.45,.45]]:[[-1.3,0],[1.1,0],[1.3,.35],[1.0,.82],[-1.2,.82],[-1.4,.4]],big?2.5:1.85,c,turret);
    cyl(.3,.32,.28,c,turret,.45,big?.92:.96,-.4,10);box(.5,.06,.5,dk,turret,.45,big?1.07:1.1,-.4);
    gun=grp();gun.position.set(0,big?.42:.44,big?1.9:1.2);turret.add(gun);box(big?.8:.7,big?.5:.46,.4,c,gun,0,0,.05);
    const bl=big?5.2:3.1;cylZ(big?.075:.075,big?.085:.095,bl,c,gun,0,0,.2+bl/2,10);if(big)cylZ(.13,.13,.6,c,gun,0,0,2.8,10);else cylZ(.1,.1,.32,c,gun,0,0,.2+bl,10);
    muzzle.position.set(0,0,.3+bl);gun.add(muzzle);coax.position.set(.32,.05,.4);gun.add(coax);d={hl:L/2+.1,hw:Wd/2+trW,h:big?2.4:2.55}}
  A.shade(g);return Object.assign({g,turret,gun,muzzle,muzzle2,coax,wheels},d)}
function lightModel(kind,team){const g=grp(),col=team?0x5b5e57:(G.war.t==='desert'?0xa8946c:0x4b5131),c=M(col,{map:A.tex.metal,r:.65,m:.3}),dk=M(0x1f1e1b,{r:.9,map:A.tex.metal}),wm=M(0x2a2a26,{r:.7,m:.3});
  const turret=grp(),gun=grp(),muzzle=new THREE.Object3D(),coax=new THREE.Object3D(),wheels=[];let d;
  if(kind==='armoredcar'){box(2.0,1.3,4.4,c,g,0,1.3,-.2);box(1.7,.5,1.2,c,g,0,1.1,2.4);for(const s of[-1,1])for(const z of[1.5,-1.4])wheels.push(wheel(.55,.22,dk,g,s*1.05,.55,z,10,wm));
    turret.position.set(0,1.95,-.4);g.add(turret);cyl(.62,.68,.6,c,turret,0,.3,0,12);gun.position.set(0,.32,.62);turret.add(gun);cylZ(.05,.05,.5,dk,gun,0,0,.2,8);cylZ(.025,.03,.6,dk,gun,0,0,.6,8);d={hl:2.4,hw:1.15,h:2.5,hp:300}}
  else if(kind==='halftrack'){box(2.0,.9,3.8,c,g,0,1.35,-1.1);box(1.8,1.0,2.0,c,g,0,1.25,1.8);box(1.8,.5,.06,M(0x2a3640,{r:.2,m:.5}),g,0,2.0,1.0);for(const s of[-1,1])box(.06,.5,3.8,c,g,s*1.0,2.05,-1.1);
    for(const s of[-1,1]){box(.42,.85,2.9,dk,g,s*.82,.45,-1.4);for(let i=0;i<4;i++)wheels.push(cylX(.3,.3,.1,wm,g,s*1.06,.38,-2.6+i*.8,10));wheels.push(wheel(.48,.24,dk,g,s*.95,.48,2.2,0,wm))}
    turret.position.set(0,1.8,-.4);g.add(turret);cyl(.06,.08,.8,dk,turret,0,.4,0,8);gun.position.set(0,.88,0);turret.add(gun);box(.16,.16,.45,dk,gun,0,0,-.1);cylZ(.045,.045,.6,dk,gun,0,0,.4,8);cylZ(.018,.018,1.0,dk,gun,0,0,.55,6);d={hl:3.1,hw:1.1,h:2.4,hp:260}}
  else{sprof([[-2.6,.45],[2.2,.45],[2.9,1.2],[2.5,2.0],[-2.6,2.0]],2.6,c,g);for(const s of[-1,1]){box(.45,.85,5.2,dk,g,s*1.45,.5,0);for(let i=0;i<5;i++)wheels.push(cylX(.32,.32,.12,wm,g,s*1.7,.42,-2+i,10))}
    turret.position.set(-.4,2.0,.5);g.add(turret);cyl(.38,.42,.35,c,turret,0,.18,0,10);gun.position.set(0,.35,.2);turret.add(gun);box(.18,.16,.5,dk,gun,0,0,0);cylZ(.025,.03,1.1,dk,gun,0,0,.75,8);d={hl:2.95,hw:1.8,h:2.3,hp:450}}
  muzzle.position.set(0,0,1.25);gun.add(muzzle);coax.position.set(0,0,1.25);gun.add(coax);A.shade(g);return Object.assign({g,turret,gun,muzzle,coax,wheels},d)}
function addLight(x,z,yaw,kind,team,o={}){const m=lightModel(kind,team);G.world.add(m.g);
  const v=Object.assign(m,{type:'tank',light:true,kick:0,kind,team,x,z,yaw,spd:0,armor:true,blastK:.8,alive:true,tr:0,gp:0,cd:0,mgT:0,burst:0,scanT:0,tgt:null,shells:0,coaxA:1500,shellSpd:600,ap:0,maxSpd:4.6,stopZ:o.stopZ!=null?o.stopZ:4,lane:x,name:{armoredcar:'Armoured car',halftrack:'Halftrack',apc:'Armoured personnel carrier'}[kind]});
  v.max=v.hp;v.y=G.H(x,z);align(v,0,true);v.hud=()=>({name:v.name+' · turret machine gun',mag:v.coaxA,res:'',xh:true});G.vehicles.push(v);if(team===1)v.snd=AU.loop('truck');return v}
G.addLight=addLight;
/* ---------- aircraft paint: camouflage, panel lines, rivets, stencils, weathering ---------- */
const SCH={
  f16:{base:'#8f969d',camo:[['#7b838b',.56]],f:2.2,belly:'#a2a8ad',r:.55,m:.22},
  f22:{base:'#878d94',camo:[['#7c8289',.6]],f:1.1,belly:'#8a9097',r:.58,m:.2},
  f35:{base:'#5d6369',camo:[['#555b61',.5],['#656b71',.62]],f:3.2,belly:'#5d6369',r:.72,m:.12},
  a10:{base:'#626a6a',camo:[['#4c5454',.54]],f:1.4,belly:'#626a6a',r:.66,m:.14},
  f4sea:{base:'#a89470',camo:[['#596a3a',.5],['#3a4630',.62]],f:2,belly:'#c6c6be',r:.7,m:.08},
  f4grey:{base:'#80888f',camo:[['#6c747b',.56]],f:2,belly:'#9aa0a6',r:.6,m:.2},
  flanker:{base:'#a7b6c4',camo:[['#7d93a8',.5],['#5e7590',.62]],f:1.3,belly:'#c2ccd6',r:.55,m:.24},
  mig:{base:'#8e938a',camo:[['#6e7a68',.52]],f:1.5,belly:'#b6bec2',r:.55,m:.24},
  p51:{base:'#b9bdc1',camo:[],belly:'#b9bdc1',r:.26,m:.88,metal:1},
  p51od:{base:'#5c6042',camo:[['#545a3c',.55]],f:4,belly:'#a9aba6',r:.72,m:.08},
  bf:{base:'#737b66',camo:[['#5a644f',.52],['#4a5243',.62]],f:3,belly:'#9db1c0',r:.66,m:.08,mottle:1},
  camel:{base:'#6a6644',camo:[],belly:'#cdc4a2',r:.85,m:0,fabric:1},
  fokker:{base:'#6f6450',camo:[],belly:'#a8b0b8',r:.85,m:0,fabric:1,lozenge:['#5a6a44','#6e4a42','#4a5a6a','#7a6a4a','#5a4a5e']}};
let PANEL=null,RIB=null;
function lcg(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function nrmFromCanvas(h,str){const S=h.width,d=h.getContext('2d').getImageData(0,0,S,S).data,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),o=x.createImageData(S,S),D=o.data;
  const at=(i,j)=>d[(((j+S)%S)*S+((i+S)%S))*4]/255;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const dx=(at(i+1,j)-at(i-1,j))*str,dy=(at(i,j+1)-at(i,j-1))*str,l=Math.hypot(dx,dy,1),k=(j*S+i)*4;D[k]=(-dx/l*.5+.5)*255;D[k+1]=(-dy/l*.5+.5)*255;D[k+2]=(1/l*.5+.5)*255;D[k+3]=255}
  x.putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function panelLayer(){if(PANEL)return PANEL;const S=1024,rnd=lcg(77),c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=S;
  const x=c.getContext('2d'),hx=h.getContext('2d');hx.fillStyle='#808080';hx.fillRect(0,0,S,S);
  const WORDS=['NO STEP','NO STEP','RESCUE','DANGER','JACK PT','FUEL','GND','O2','EJECT','HOIST','DRAIN'];
  let y=0;while(y<S){const rh=Math.min(S-y,70+rnd()*150);let xx=0;while(xx<S){const cw=Math.min(S-xx,90+rnd()*230);
      {const k=rnd()<.5?0:255;x.fillStyle=`rgba(${k},${k},${k},${rnd()*.018})`;x.fillRect(xx,y,cw,rh)}
      x.strokeStyle='rgba(18,20,22,.5)';x.lineWidth=1.6;x.strokeRect(xx+.5,y+.5,cw,rh);hx.strokeStyle='#2a2a2a';hx.lineWidth=2.6;hx.strokeRect(xx+.5,y+.5,cw,rh);
      if(rnd()<.65){x.fillStyle='rgba(12,12,12,.3)';hx.fillStyle='#b0b0b0';for(let t=5;t<cw-3;t+=7){x.fillRect(xx+t,y+4,1.6,1.6);hx.fillRect(xx+t,y+4,2,2)}for(let t=5;t<rh-3;t+=7){x.fillRect(xx+4,y+t,1.6,1.6);hx.fillRect(xx+4,y+t,2,2)}}
      if(rnd()<.16){const hw=18+rnd()*40,hh=14+rnd()*30,hx0=xx+8+rnd()*(cw-hw-16),hy0=y+8+rnd()*(rh-hh-16);x.strokeStyle='rgba(18,20,22,.45)';x.lineWidth=1.2;x.strokeRect(hx0,hy0,hw,hh);hx.strokeStyle='#3a3a3a';hx.lineWidth=2;hx.strokeRect(hx0,hy0,hw,hh);
        x.fillStyle='rgba(10,10,10,.45)';for(const[a,b]of[[2,2],[hw-4,2],[2,hh-4],[hw-4,hh-4]])x.fillRect(hx0+a,hy0+b,2,2)}
      if(rnd()<.09){x.font=`bold ${7+rnd()*4|0}px Arial`;x.fillStyle=rnd()<.5?'rgba(240,240,232,.4)':'rgba(20,20,20,.35)';x.fillText(WORDS[rnd()*WORDS.length|0],xx+6,y+rh/2)}
      xx+=cw}y+=rh}
  // oil streaks and exhaust staining run fore-and-aft
  for(let i=0;i<70;i++){const sx=rnd()*S,sy=rnd()*S,len=40+rnd()*200;const gr=x.createLinearGradient(sx,sy,sx+len,sy);gr.addColorStop(0,'rgba(28,24,20,.09)');gr.addColorStop(1,'rgba(28,24,20,0)');x.fillStyle=gr;x.fillRect(sx,sy,len,1.5+rnd()*4)}
  for(let i=0;i<40;i++){x.fillStyle=`rgba(255,255,255,${.02+rnd()*.03})`;x.fillRect(rnd()*S,rnd()*S,2+rnd()*30,1+rnd()*2)}
  return PANEL={detail:c,nrm:nrmFromCanvas(h,3)}}
function ribLayer(){if(RIB)return RIB;const S=1024,rnd=lcg(19),c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=S;const x=c.getContext('2d'),hx=h.getContext('2d');hx.fillStyle='#808080';hx.fillRect(0,0,S,S);
  for(let u=0;u<S;u+=48){x.fillStyle='rgba(255,250,230,.07)';x.fillRect(u,0,7,S);x.fillStyle='rgba(20,15,10,.12)';x.fillRect(u+7,0,2,S);hx.fillStyle='#b8b8b8';hx.fillRect(u,0,7,S);hx.fillStyle='#606060';hx.fillRect(u+7,0,3,S);
    x.fillStyle='rgba(20,15,10,.2)';for(let v=4;v<S;v+=9)x.fillRect(u+3,v,1,3)}
  for(let i=0;i<500;i++){x.fillStyle=`rgba(${rnd()<.5?20:240},${rnd()<.5?18:230},10,${rnd()*.05})`;x.fillRect(rnd()*S,rnd()*S,4+rnd()*30,2+rnd()*12)}
  for(let i=0;i<30;i++){x.fillStyle='rgba(30,22,14,.12)';x.beginPath();x.ellipse(rnd()*S,rnd()*S,4+rnd()*10,3+rnd()*8,0,0,PI*2);x.fill()}
  return RIB={detail:c,nrm:nrmFromCanvas(h,2)}}
const SKM={};
function skinMat(key){if(SKM[key])return SKM[key];const sc=SCH[key],S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  x.fillStyle=sc.base;x.fillRect(0,0,S,S);
  if(sc.lozenge){const r=56;let k=0;for(let j=-1;j<S/r/1.5+1;j++)for(let i=-1;i<S/r/1.7+1;i++){const cx=i*r*1.74+(j%2?r*.87:0),cy=j*r*1.5;x.fillStyle=sc.lozenge[(k++*7+j*3)%sc.lozenge.length];x.beginPath();for(let a=0;a<6;a++){const t=a*PI/3+PI/6;x.lineTo(cx+Math.cos(t)*r,cy+Math.sin(t)*r)}x.fill()}}
  if(sc.camo.length){const N=256,m=document.createElement('canvas');m.width=m.height=N;const mx=m.getContext('2d'),id=mx.createImageData(N,N),d=id.data;const cols=sc.camo.map(([h,t])=>[new THREE.Color(h),t]);const b=new THREE.Color(sc.base);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){let col=b;for(let q=0;q<cols.length;q++){const n=A.fbm2(i/N*sc.f*4+q*13.7,j/N*sc.f*4+q*5.1,4);if(n>cols[q][1])col=cols[q][0]}const k=(j*N+i)*4;d[k]=col.r*255;d[k+1]=col.g*255;d[k+2]=col.b*255;d[k+3]=255}
    mx.putImageData(id,0,0);x.imageSmoothingEnabled=true;x.drawImage(m,0,0,S,S)}
  if(sc.mottle){const rnd=lcg(5);for(let i=0;i<900;i++){x.fillStyle=sc.camo[i%sc.camo.length][0];x.globalAlpha=.35+rnd()*.3;x.beginPath();x.arc(rnd()*S,rnd()*S,3+rnd()*9,0,PI*2);x.fill()}x.globalAlpha=1}
  {const N=128,m=document.createElement('canvas');m.width=m.height=N;const mx=m.getContext('2d'),id=mx.createImageData(N,N),d=id.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const n=A.fbm2(i/12,j/12,3),k=(j*N+i)*4;const v=n>.5?255:0;d[k]=d[k+1]=d[k+2]=v;d[k+3]=Math.abs(n-.5)*60}mx.putImageData(id,0,0);x.drawImage(m,0,0,S,S)}
  const L=sc.fabric?ribLayer():panelLayer();x.drawImage(L.detail,0,0);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  const mat=new THREE.MeshStandardMaterial({map:t,normalMap:L.nrm,normalScale:new THREE.Vector2(sc.fabric?.7:.55,sc.fabric?.7:.55),roughness:sc.r,metalness:sc.m,vertexColors:true,envMapIntensity:sc.metal?1.3:.85});
  const b=new THREE.Color(sc.base),bl=new THREE.Color(sc.belly);mat.userData.belly=[bl.r/b.r,bl.g/b.g,bl.b/b.b];return SKM[key]=mat}
// box-projected texture coordinates in the aircraft's own frame, plus a lighter belly where the paint scheme has one
function skinUV(g,mats,scale=1/6){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),m4=new THREE.Matrix4(),nm=new THREE.Matrix3(),p=new V3(),n=new V3();
  g.traverse(o=>{if(!o.isMesh||!mats.includes(o.material))return;const geo=o.geometry.clone();o.geometry=geo;m4.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m4);const P=geo.attributes.position,N=geo.attributes.normal;if(!N)return;
    const bel=o.material.userData.belly||[1,1,1],uv=new Float32Array(P.count*2),col=new Float32Array(P.count*3);
    for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(m4);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);let u,v;
      if(ay>=ax&&ay>=az){u=p.x;v=p.z}else if(ax>=az){u=p.z;v=p.y}else{u=p.x;v=p.y}uv[i*2]=u*scale;uv[i*2+1]=v*scale;const k=clamp((-n.y-.1)/.55,0,1);for(let q=0;q<3;q++)col[i*3+q]=1+(bel[q]-1)*k}
    geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setAttribute('color',new THREE.BufferAttribute(col,3))})}
// merge every static part that shares a material into one mesh (far fewer draw calls)
const X_KEEP={on:false};
function bake(g){if(X_KEEP.on&&!g.userData.storeBaked){const st=[];g.traverse(o=>{if(o.name&&o.name.startsWith('st_'))st.push(o)});for(const q of st){q.userData.storeBaked=1;q.userData.dyn=1;bake(q);q.traverse(m=>{if(m.isMesh)m.userData.anim=1})}}
  g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),list=[];
  const ok=o=>o.isMesh&&o.name!=='canopy'&&o.name!=='pilot'&&!o.userData.anim&&!o.material.transparent&&!o.material.isMeshBasicMaterial;
  const stat=o=>{for(let p=o.parent;p&&p!==g;p=p.parent)if(p.userData.dyn||p.name==='fixgear'||p.name==='canopy'||p.name==='pilot')return false;return true};
  g.traverse(o=>{if(ok(o)&&stat(o))list.push(o)});
  for(const o of list){for(const ch of o.children.slice())if(!list.includes(ch))g.attach(ch)}
  for(const o of list){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push({geo:o.geometry,matrix:new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)})}
  for(const o of list)o.parent&&o.parent.remove(o);
  const prune=o=>{for(const ch of o.children.slice())prune(ch);if(o!==g&&o.isGroup&&!o.children.length&&!o.userData.dyn)o.parent.remove(o)};prune(g);
  for(const[mat,parts]of by){const geo=G.merge(parts);if(!mat.vertexColors)geo.deleteAttribute('color');const m=new THREE.Mesh(geo,mat);g.add(m)}}
const _up=new V3(0,1,0);function rod(a,b,r,m,p,seg=6){const a0=new V3(...a),b0=new V3(...b),d=b0.clone().sub(a0),L=d.length();const o=cyl(r,r,L,m,p,(a0.x+b0.x)/2,(a0.y+b0.y)/2,(a0.z+b0.z)/2,seg);o.quaternion.setFromUnitVectors(_up,d.normalize());return o}
const DEC={},DECM={};
function decTex(key,draw,w=256,h=256){if(DEC[key])return DEC[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return DEC[key]=t}
function roundelTex(team,low){return decTex('r'+team+(low?'l':''),(x,w)=>{const cs=team===1?(low?['#6e3e3a','#8f9498','#6e3e3a']:['#a8302a','#e8e4dc','#a8302a']):(low?['#3e4c64','#8f9498','#3e4c64']:['#24408a','#e8e4dc','#24408a']);
  [[.49,cs[0]],[.33,cs[1]],[.17,cs[2]]].forEach(([r,c])=>{x.fillStyle=c;x.beginPath();x.arc(w/2,w/2,w*r,0,PI*2);x.fill()})})}
function textTex2(txt,col){return decTex('t'+txt+col,(x,w,h)=>{x.font=`bold ${h*.62}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(txt,w/2,h/2)},512,128)}
function decal(tex,w,h,p,pos,rot,op=1){const k=tex.uuid+op;const m=DECM[k]||(DECM[k]=new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.6,metalness:.05,polygonOffset:true,polygonOffsetFactor:-4,depthWrite:false,opacity:op}));
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(...pos);o.rotation.set(...rot);p.add(o);return o}
function wingRoundels(g,team,low,x,y,z,d,t,dih=0){const tx=roundelTex(team,low);for(const s of[-1,1]){const yy=y+x*Math.tan(dih);decal(tx,d,d,g,[s*x,yy+t/2+.012,z],[-PI/2,0,0]);decal(tx,d,d,g,[s*x,yy-t/2-.012,z],[PI/2,0,0])}}
function sideRoundels(g,team,low,x,y,z,d){const tx=roundelTex(team,low);for(const s of[-1,1])decal(tx,d,d,g,[s*x,y,z],[0,s*PI/2,0])}
function glassM(gold){return new THREE.MeshPhysicalMaterial({color:gold?0x7a6034:0x30404c,metalness:gold?.7:.25,roughness:.05,transparent:true,opacity:gold?.8:.42,envMapIntensity:gold?1.1:2.2,clearcoat:1,clearcoatRoughness:.05,depthWrite:false})}
function pilot(p,x,y,z,s=1,ww1=false){const q=grp();q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);const suit=M(ww1?0x5a4030:0x5d6248,{r:.85,map:A.tex.fabric}),hel=M(ww1?0x4a3020:0xdcdcd4,{r:ww1?.7:.35}),dk=M(0x15171a,{r:.5});
  box(.48,.3,.3,suit,q,0,-.24,0);A.mesh(new THREE.SphereGeometry(.14,16,12),hel,q,0,.06,0);
  if(!ww1){A.mesh(new THREE.SphereGeometry(.147,16,8,PI*.18,PI*.64,PI*.3,PI*.28),M(0x0c1014,{r:.03,m:.9}),q,0,.06,0);const mk=cylZ(.045,.055,.12,M(0x3c4044,{r:.6}),q,0,-.035,.12,8);mk.rotation.x=PI/2+.4;rod([0,-.06,.15],[.12,-.2,.12],.012,dk,q)}
  else{box(.22,.05,.05,dk,q,0,.07,.12);for(const s2 of[-1,1])A.mesh(new THREE.SphereGeometry(.035,8,6),M(0x6a8090,{r:.05,m:.6}),q,s2*.06,.07,.145);box(.3,.08,.02,M(0xe8e0d0,{r:.9}),q,0,-.12,.13)}
  box(.36,.46,.1,dk,q,0,-.08,-.2);q.name='pilot';q.traverse(o=>{if(o.isMesh)o.name='pilot'});return q}
function canopy(g,x,y,z,sx,sy,sz,gold,frames=[]){const gl=glassM(gold),c=A.mesh(new THREE.SphereGeometry(1,24,14,0,PI*2,0,PI*.55),gl,g,x,y,z);c.scale.set(sx,sy,sz);c.name='canopy';c.renderOrder=2;
  const fr=M(0x22262a,{r:.5,m:.4});for(const fz of frames){const k=Math.sqrt(Math.max(.05,1-(fz/sz)**2)),t=new THREE.Mesh(new THREE.TorusGeometry(1,.03/Math.max(sx,.2),6,20,PI),fr);t.scale.set(sx*k*1.01,sy*k*1.01,1);t.position.set(x,y,z+fz);g.add(t);t.name='canopy'}
  const sill=new THREE.Mesh(new THREE.TorusGeometry(1,.025,6,28),fr);sill.rotation.x=PI/2;sill.scale.set(sx*1.01,sz*1.01,1);sill.position.set(x,y+.01,z);g.add(sill);sill.name='canopy';return c}
// stores
function aim9(p,x,y,z,s=1){const q=grp();q.name='st_aam';q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);const w=M(0xdcdcd4,{r:.45}),dk=M(0x15171a,{r:.4,m:.5}),l=2.9,r=.064;cylZ(r,r,l,w,q,0,0,0,12);
  const n=new THREE.Mesh(new THREE.ConeGeometry(r,.26,12),w);n.rotation.x=PI/2;n.position.z=l/2+.13;q.add(n);A.mesh(new THREE.SphereGeometry(r*.75,10,8),dk,q,0,0,l/2+.24);
  cylZ(r*1.02,r*1.02,.06,M(0xd8b83a,{r:.6}),q,0,0,l/2-.45,12);cylZ(r*1.02,r*1.02,.06,M(0x6a4a2a,{r:.6}),q,0,0,-l/2+.9,12);
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4,cx=Math.cos(a),cy=Math.sin(a);const f=box(.006,.16,.14,w,q,cx*(r+.075),cy*(r+.075),l/2-.42);f.rotation.z=a-PI/2;const t=box(.006,.22,.3,w,q,cx*(r+.1),cy*(r+.1),-l/2+.2);t.rotation.z=a-PI/2;
    const ro=A.mesh(new THREE.CylinderGeometry(.04,.04,.01,10),dk,q,cx*(r+.19),cy*(r+.19),-l/2+.08);ro.rotation.set(0,0,a)}
  box(.05,.05,l*.6,dk,q,0,r+.04,0);return q}
function aim120(p,x,y,z,s=1){const q=grp();q.name='st_aam';q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);const w=M(0xd4d6d2,{r:.45}),dk=M(0x2a2c2e,{r:.4,m:.5}),l=3.65,r=.089;cylZ(r,r,l,w,q,0,0,0,12);
  const n=new THREE.Mesh(new THREE.ConeGeometry(r,.55,12),w);n.rotation.x=PI/2;n.position.z=l/2+.27;q.add(n);cylZ(r*1.02,r*1.02,.05,M(0xd8b83a,{r:.6}),q,0,0,l/2-.6,12);
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4,cx=Math.cos(a),cy=Math.sin(a);const f=box(.006,.12,.45,w,q,cx*(r+.06),cy*(r+.06),.25);f.rotation.z=a-PI/2;const t=box(.006,.17,.32,w,q,cx*(r+.085),cy*(r+.085),-l/2+.2);t.rotation.z=a-PI/2}
  box(.06,.08,l*.4,dk,q,0,r+.05,0);return q}
function bombMk(p,x,y,z,l=2.2,r=.14,col=0x5a6046,gbu=false){const q=grp();q.name='st_bomb';q.position.set(x,y,z);p.add(q);const b=M(col,{r:.6}),dk=M(0x2a2c2e,{r:.5,m:.4});
  loft([[l/2+.1,0,0,0,2],[l/2,r*.9,r*.9,0,2],[l/4,r*2,r*2,0,2],[-l/6,r*2,r*2,0,2],[-l/2+.15,r*.9,r*.9,0,2],[-l/2,r*.5,r*.5,0,2]],b,q,16);cylZ(r*.35,r*.25,.16,dk,q,0,0,l/2+.12,8);
  cylZ(r*2.02,r*2.02,.05,M(0xd8b83a,{r:.6}),q,0,0,l/3,14);for(let k=0;k<4;k++){const a=k*PI/2+PI/4,f=box(.008,r*1.6,.38,b,q,Math.cos(a)*r*1.2,Math.sin(a)*r*1.2,-l/2+.2);f.rotation.z=a-PI/2}
  if(gbu){for(let k=0;k<4;k++){const a=k*PI/2+PI/4,f=box(.008,.12,.28,dk,q,Math.cos(a)*(r+.06),Math.sin(a)*(r+.06),l/2-.15);f.rotation.z=a-PI/2}cylZ(r*.6,r*.5,.3,dk,q,0,0,l/2+.15,10)}
  box(.05,.1,.5,dk,q,0,r*2+.02,0);return q}
function tank(p,x,y,z,l=4.2,r=.33,mat){const q=grp();q.position.set(x,y,z);p.add(q);loft([[l/2,.02,.02,0,2],[l/2-.5,r*1.2,r*1.2,0,2],[l/4,r*2,r*2,0,2],[-l/5,r*2,r*2,0,2],[-l/2+.4,r*1.1,r*1.1,0,2],[-l/2,.04,.04,0,2]],mat,q,16);
  for(const a of[PI/4,3*PI/4,-PI/4,-3*PI/4]){const f=box(.012,.32,.4,mat,q,Math.cos(a)*r*.6,Math.sin(a)*r*.6,-l/2+.45);f.rotation.z=a-PI/2}return q}
function pylon(p,x,ytop,z,h=.3,l=1.4,mat){const s=new THREE.Shape();s.moveTo(l/2,0);s.lineTo(-l/2,0);s.lineTo(-l/2+.2,-h);s.lineTo(l/2-.35,-h);s.lineTo(l/2,0);const geo=new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false});geo.translate(0,0,-.04);geo.rotateY(-PI/2);
  const o=A.mesh(geo,mat,p,x,ytop,z);return o}
function rocketPod(p,x,y,z){const q=grp();q.name='st_pod';q.position.set(x,y,z);p.add(q);const w=M(0x5a6046,{r:.6}),dk=M(0x0c0c0c,{r:.9});cylZ(.21,.21,2.2,w,q,0,0,0,14);
  const n=new THREE.Mesh(new THREE.ConeGeometry(.21,.4,14,1,true),w);n.rotation.x=PI/2;n.position.z=1.3;q.add(n);for(let i=0;i<7;i++){const a=i/6*PI*2,rr=i?.12:0;cylZ(.045,.045,.05,dk,q,Math.cos(a)*rr,Math.sin(a)*rr,1.1,8)}return q}
// engine exhaust: nozzle petals, turbine face and an afterburner plume with shock diamonds
function nozzle(g,fx,x,y,z,r,l,mat,ab=true){cylZ(r,r*.94,l,mat,g,x,y,z,18);const q=grp();q.position.set(x,y,z-l/2);g.add(q);
  for(let i=0;i<16;i++){const pv=grp();pv.rotation.z=i/16*PI*2;q.add(pv);const b=box(2*PI*r/16*1.12,.025,l*.55,mat,pv,0,r*.86,-l*.25);b.rotation.x=-.14}
  cylZ(r*.8,r*.8,.05,M(0x0a0a0a,{r:.9}),g,x,y,z-l*.2,16);const tf=cylZ(r*.55,r*.55,.04,M(0xff8a40,{em:0xff6a20,ei:1.2}),g,x,y,z-l*.15,14);tf.userData.anim=1;
  const fl=grp();fl.userData.dyn=1;fl.position.set(x,y,z-l/2-l*.5);fl.visible=false;g.add(fl);
  const add=(rr,len,col,op,zz=0,s=null)=>{const geo=s?new THREE.SphereGeometry(rr,10,8):new THREE.ConeGeometry(rr,len,16,1,true);const m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const o=new THREE.Mesh(geo,m);if(s){o.scale.set(1,1,s);o.position.z=zz}else{o.rotation.x=-PI/2;o.position.z=-len/2+zz}o.userData.op=op;fl.add(o);return o};
  if(ab){add(r*.95,r*8,0xff7830,.3);add(r*.7,r*5.5,0xffb070,.45);add(r*.5,r*3,0xa8c4ff,.55);for(let i=0;i<4;i++)add(r*.3*(1-i*.15),0,0xfff2d8,.5,-r*(1.3+i*1.25),1.9)}
  else{add(r*.8,r*2.5,0xff9a50,.15)}
  fx.flames.push(fl);return fl}
function stabs(g,fx,pts,t,mat,y,zc,dih=0){const out=[];for(const s of[-1,1]){const pv=grp();pv.userData.dyn=1;pv.position.set(0,y,zc);pv.rotation.z=s*dih;g.add(pv);const ps=pts.map(([x,z])=>[s*x,z-zc]);wingP(ps,t,mat,pv,0,false);pv.userData.side=s;fx.stabs.push(pv);out.push(pv)}return out}
function navLights(g,fx,xl,y,z){const nl=(x,c)=>{const o=A.mesh(new THREE.SphereGeometry(.07,8,6),M(c,{em:c,ei:2.5}),g,x,y,z);return o};nl(xl,0x30ff60);nl(-xl,0xff3030)}
function beacon(g,fx,x,y,z){const b=A.mesh(new THREE.SphereGeometry(.09,8,6),M(0xff2020,{em:0xff1010,ei:6}),g,x,y,z);b.userData.anim=1;fx.beacon=b}
function slime(g,x,y,z,len,rot=[0,0,0]){const s=box(.05,.012,len,M(0x8aff9a,{em:0x40ff60,ei:.6}),g,x,y,z);s.rotation.set(...rot);return s}
function tailCode(fin,x,ym,zm,team,txt){const col=team===1?'rgba(60,40,40,.75)':'rgba(40,44,50,.7)';const t=textTex2(txt,col);for(const s of[-1,1])decal(t,1.3,.33,fin,[s*x,ym,zm],[0,s*PI/2,0])}
/* ---------- modern jets (nose toward +z, cockpit at z≈3.4) ---------- */
function loft(secs,m,p,N=32){const pos=[],idx=[],R=N+1;
  for(const [z,w,h,y,e,top] of secs)for(let k=0;k<=N;k++){const a=k/N*PI*2,c=Math.cos(a),s=Math.sin(a),ex=2/(e||2),px=w/2*Math.sign(c)*Math.pow(Math.abs(c),ex);let py=h/2*Math.sign(s)*Math.pow(Math.abs(s),ex);if(top!=null&&s>0)py*=top;pos.push(px,y+py,z)}
  for(let i=0;i<secs.length-1;i++)for(let k=0;k<N;k++){const a=i*R+k,b=a+R;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const uv=[];for(let i=0;i<secs.length;i++)for(let k=0;k<=N;k++)uv.push(k/N*2,i/(secs.length-1)*4);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  return A.mesh(g,m,p)}
function wingP(pts,t,m,p,y=0,mirror=true,dih=0){const full=mirror?pts.concat(pts.slice().reverse().map(([x,z])=>[-x,z])):pts;const s=new THREE.Shape();full.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));
  const g=new THREE.ExtrudeGeometry(s,{depth:t*.4,bevelEnabled:true,bevelThickness:t*.3,bevelSize:Math.min(.12,t*.6),bevelSegments:3,curveSegments:2});g.translate(0,0,-t*.2);g.rotateX(-PI/2);const o=A.mesh(g,m,p,0,y,0);if(dih)o.rotation.z=dih;return o}
function finP(pts,t,m,p,x,cant=0,y=0){const s=new THREE.Shape();pts.forEach(([z,yy],i)=>i?s.lineTo(z,yy):s.moveTo(z,yy));const g=new THREE.ExtrudeGeometry(s,{depth:t*.4,bevelEnabled:true,bevelThickness:t*.3,bevelSize:Math.min(.1,t*.6),bevelSegments:3});
  g.translate(0,0,-t*.2);g.rotateY(-PI/2);const o=A.mesh(g,m,p,x,y,0);o.rotation.z=cant;return o}
const halfWing=(g,pts,t,m,y,dih)=>{for(const s of[-1,1]){const o=wingP(pts.map(([x,z])=>[s*x,z]),t,m,g,y,false);o.rotation.z=s*dih}};
function jetModel(v,team){const g=grp(),en=team===1,yr=G.war?G.war.s:2000,key=v==='f4'?(yr<1980?'f4sea':'f4grey'):v,c=skinMat(key),
    dk=M(0x111214,{r:.6,m:.3}),noz=M(0x5a524c,{m:.9,r:.32,map:A.tex.metal}),nozT=M(0x8a8a8c,{m:.95,r:.25,map:A.tex.metal}),inner=M(0x050505,{r:1}),fx={flames:[],stabs:[],beacon:null};
  const low=!(v==='f4'&&yr<1980),code=en?String(10+ri(0,89)):(['AF','AR','NA','WA','CV'][ri(0,4)]+' '+(100+ri(0,899)));
  if(v==='f16'){
    loft([[8.3,.02,.02,.2,2],[7.6,.36,.34,.2,2],[6.2,.78,.72,.22,2.2],[4.6,.98,.9,.27,2.4],[3,1.12,1.08,.3,2.6,1.1],[1.2,1.3,1.35,.2,3],[-1,1.36,1.38,.15,3.2],[-3.2,1.26,1.28,.12,3],[-5.2,1.06,1.06,.12,2.4],[-6.2,.98,.98,.12,2]],c,g);
    loft([[2.75,1.08,.82,-.62,3.4],[2.2,1.06,.82,-.6,3.4],[1,1.1,.84,-.6,3.4],[-1.5,1.0,.7,-.5,3],[-3,.6,.4,-.4,2]],c,g,16);box(.96,.68,.6,inner,g,0,-.62,2.5);
    wingP([[0,4.2],[.55,3.1],[1.1,1.0],[4.95,-2.4],[4.95,-3.5],[1.3,-3.9]],.14,c,g,.05);
    stabs(g,fx,[[.9,-4.7],[3.3,-6.3],[3.3,-7.1],[.9,-6.9]],.08,c,.05,-5.9);
    const fin=finP([[-3.5,.65],[-6.3,3.7],[-7.2,3.7],[-6.9,.65]],.14,c,g,0);tailCode(fin,.08,2.2,-6.1,team,code);for(const s of[-1,1])finP([[-3.6,-.45],[-4.8,-1.1],[-5.4,-1.1],[-5.2,-.45]],.06,c,g,s*.55,s*.45);
    canopy(g,0,.82,3.55,.46,.5,1.55,false,[-.6]);pilot(g,0,.98,3.35,1);nozzle(g,fx,0,.12,-6.6,.55,.9,noz);beacon(g,fx,0,3.75,-6.8);
    for(const s of[-1,1]){aim9(g,s*5.05,.02,-2.4);aim120(g,s*4.15,-.32,-2.7);pylon(g,s*4.15,-.02,-2.7,.18,1.2,c);tank(g,s*2.45,-.72,-1.4,4.2,.3,c);pylon(g,s*2.45,-.02,-1.4,.36,1.6,c);bombMk(g,s*3.35,-.58,-2.6,2.2,.13,0x5a6046,true);pylon(g,s*3.35,-.02,-2.6,.28,1.3,c)}
    cylZ(.015,.015,.8,dk,g,0,.2,8.6,4);slime(g,0,.98,-1.5,1.4);box(.03,.2,.3,dk,g,0,.95,.5);box(.03,.15,.25,dk,g,0,-.95,-2);
    wingRoundels(g,team,low,3.2,.05,-2.3,.9,.14);sideRoundels(g,team,low,.68,.4,-2.2,.75);navLights(g,fx,4.95,.05,-2.6)}
  else if(v==='f22'){
    // F-22: flat chined diamond nose, wide blended body, caret intakes beside the cockpit, diamond wing, canted twin tails, 2-D nozzles
    loft([[8.75,.04,.03,.12,1.3],[8.25,.46,.26,.13,1.35],[7.5,.92,.5,.16,1.4],[6.5,1.32,.74,.22,1.45],[5.5,1.58,1.02,.24,1.55,1.15],[4.4,1.76,1.14,.26,1.65,1.12],[3.3,2.4,1.2,.22,2],[2.2,3.35,1.2,.16,2.5],[.8,3.85,1.14,.14,2.8],[-1.6,3.95,1.08,.15,2.9],[-4,3.7,1.0,.15,2.8],[-6,3.1,.88,.15,2.6],[-7.6,2.55,.7,.15,2.5],[-8.5,2.35,.56,.15,2.5]],c,g,28);
    for(const s2 of[-1,1]){const q=grp();q.position.set(s2*1.42,.02,0);q.rotation.z=s2*.12;g.add(q);
      loft([[3.55,.92,1.18,-.1,1.6],[3.1,1.0,1.24,-.1,1.8],[1.8,1.02,1.18,-.06,2.2],[0,.8,.9,.02,2.4],[-1.4,.4,.45,.1,2]],c,q,16);
      const lip=new THREE.Mesh(new THREE.PlaneGeometry(.7,.8),inner);lip.position.set(0,-.1,3.54);lip.scale.y=1.2;lip.rotation.y=s2*-.25;q.add(lip)}
    // chine line and a dark radar-absorbent edge along the leading edges
    wingP([[1.7,2.5],[6.75,-2.55],[6.75,-3.55],[3.9,-4.4],[1.7,-5.95]],.15,c,g,.1);
    stabs(g,fx,[[1.9,-5.9],[4.75,-8.05],[4.75,-8.85],[1.9,-9.45]],.1,c,.12,-7.6);
    for(const s2 of[-1,1]){const fin=finP([[-4.7,.42],[-6.75,3.15],[-8.0,3.15],[-8.65,.42]],.12,c,g,s2*1.58,-s2*.49);if(s2>0)tailCode(fin,.075,1.9,-6.9,team,code)}
    canopy(g,0,.92,3.75,.55,.52,1.95,true,[]);pilot(g,0,1.06,3.55,1);
    for(const s2 of[-1,1]){box(1.02,.46,1.2,noz,g,s2*.76,.15,-8.95);box(.86,.3,.06,inner,g,s2*.76,.15,-9.53);for(const yy of[-.25,.25])box(1.04,.04,.5,nozT,g,s2*.76,.15+yy,-9.3);
      const fl=grp();fl.userData.dyn=1;fl.position.set(s2*.76,.15,-9.58);fl.visible=false;g.add(fl);
      for(const[w,h,l,col,op]of[[.8,.3,5,0xff7830,.3],[.6,.2,3.4,0xffb070,.45],[.42,.14,1.8,0xa8c4ff,.55]]){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));o.position.z=-l/2;o.userData.op=op;fl.add(o)}fx.flames.push(fl)}
    slime(g,0,1.03,-2,1.6);beacon(g,fx,0,.9,-3);
    wingRoundels(g,team,low,4,.1,-2.6,1.0,.16);navLights(g,fx,6.7,.1,-3.4)}
  else if(v==='f35'){
    loft([[7.9,.02,.02,.2,1.7],[6.9,.66,.5,.2,1.8],[5.2,1.3,.95,.25,2],[3.6,1.75,1.15,.32,2.1,1.2],[2,2.5,1.3,.28,2.4],[.5,3.2,1.35,.2,2.6],[-2,3.3,1.3,.15,2.8],[-4.6,2.8,1.15,.15,2.6],[-6.4,1.7,1.0,.15,2.2],[-7.1,1.3,1.05,.15,2]],c,g);
    for(const s of[-1,1]){const d=A.mesh(new THREE.SphereGeometry(1,16,10),c,g,s*1.25,.25,2.3);d.scale.set(.22,.3,.55);box(.06,.8,1.0,c,g,s*1.55,.1,1.7).rotation.y=-s*.5;box(.4,.55,.4,inner,g,s*1.4,.1,1.3)}
    A.mesh(new THREE.SphereGeometry(.18,10,8),M(0x8a6a30,{m:.9,r:.1}),g,0,-.32,5.3);
    wingP([[1.6,.9],[5.4,-2.6],[5.4,-3.4],[1.6,-4.4]],.18,c,g,.06);
    stabs(g,fx,[[1.1,-5.2],[3.4,-6.7],[3.4,-7.6],[1.1,-7.4]],.1,c,.1,-6.3);
    for(const s of[-1,1]){const fin=finP([[-3.9,.5],[-5.8,2.6],[-6.8,2.6],[-6.6,.5]],.12,c,g,s*1.25,-s*.44);if(s>0)tailCode(fin,.075,1.6,-5.9,team,code)}
    canopy(g,0,.96,3.7,.56,.52,1.85,true,[]);pilot(g,0,1.08,3.5,1);nozzle(g,fx,0,.15,-7.5,.64,1.0,nozT);beacon(g,fx,0,.85,-2);
    slime(g,0,1.05,-1.5,1.4);wingRoundels(g,team,low,3.4,.06,-2.6,.95,.18);navLights(g,fx,5.35,.06,-3)}
  else if(v==='a10'){
    loft([[8.1,.02,.02,-.05,2],[7.7,.55,.6,0,2],[6.2,1.15,1.35,.12,2.2],[4.4,1.4,1.62,.2,2.4,1.1],[1.5,1.6,1.75,.12,2.4],[-1.5,1.45,1.55,.15,2.2],[-4.5,1.0,1.05,.3,2],[-7.6,.6,.6,.4,2]],c,g);
    cylZ(.11,.11,1.3,dk,g,0,-.4,8.55,10);for(let i=0;i<7;i++){const a=i/7*PI*2;cylZ(.022,.022,1.5,M(0x2a2a2a,{m:.8,r:.3}),g,Math.cos(a)*.075,-.4+Math.sin(a)*.075,8.75,6)}
    halfWing(g,[[1.2,1.4],[8.8,.55],[8.8,-.55],[1.2,-1.05]],.3,c,-.42,.0);for(const s of[-1,1]){const tip=box(.6,.08,1.2,c,g,s*9.0,-.32,0);tip.rotation.z=s*-.3}
    for(const s of[-1,1]){const pod=grp();pod.position.set(s*1.3,1.2,0);g.add(pod);loft([[-2.2,.9,.9,0,2],[-2.5,1.22,1.22,0,2],[-3.5,1.28,1.28,0,2],[-5.2,1.1,1.1,0,2],[-5.6,.9,.9,0,2]],c,pod,24);
      cylZ(.47,.47,.05,inner,pod,0,0,-2.3,16);A.mesh(new THREE.SphereGeometry(.16,10,8),M(0x6a6a6a,{m:.8,r:.3}),pod,0,0,-2.4);box(.25,.5,1.6,c,g,s*1.0,.75,-3.8);nozzle(g,fx,s*1.3,1.2,-5.75,.45,.4,noz,false)}
    stabs(g,fx,[[0,-6.3],[3.3,-6.3],[3.3,-7.8],[0,-7.8]],.14,c,.55,-7);
    for(const s of[-1,1]){const fin=finP([[-6.5,-.6],[-6.9,1.7],[-8.0,1.75],[-8.2,-.6]],.12,c,g,s*3.3,0,.55);if(s>0)tailCode(fin,.075,.65,-7.4,team,code)}
    canopy(g,0,1.1,4.1,.6,.6,1.4,false,[-.5,.9]);pilot(g,0,1.26,3.95,1);
    for(const s of[-1,1]){pylon(g,s*2.6,-.57,.3,.25,1.4,c);bombMk(g,s*2.6,-1.05,.3,2.2,.14,0x5a6046,false);pylon(g,s*4.4,-.57,.3,.25,1.4,c);aim120(g,s*4.4,-.95,.3,1.6);
      pylon(g,s*6.4,-.57,.3,.25,1.4,c);rocketPod(g,s*6.4,-1.0,.3);pylon(g,s*7.6,-.57,.2,.2,1,c);aim9(g,s*7.6,-.85,.2)}
    beacon(g,fx,0,1.95,-7.6);wingRoundels(g,team,low,5.5,-.42,0,1.1,.3);sideRoundels(g,team,low,.7,.2,-3,.8);navLights(g,fx,9.25,-.34,0)}
  else if(v==='f4'){
    loft([[8.6,.02,.02,.1,2],[7.6,.6,.6,.12,2],[5.6,1.05,1.05,.18,2.2],[3.6,1.3,1.25,.25,2.6,1.15],[1.5,2.6,1.3,.15,3],[-1.5,2.8,1.3,.1,3],[-4.5,2.2,1.1,.1,2.8],[-6.3,1.8,.9,.12,2.6]],c,g);
    for(const s of[-1,1]){box(.08,.9,1.2,c,g,s*1.35,.05,2.4);box(.5,.7,.3,inner,g,s*1.15,.05,2.2);nozzle(g,fx,s*.62,.0,-6.6,.5,.8,noz)}
    halfWing(g,[[0,1.6],[4.6,-1.4],[4.6,-2.5],[0,-3.6]],.18,c,-.1,0);for(const s of[-1,1]){const o=wingP([[0,0],[1.8,-.9],[1.8,-1.4],[0,-1.4]].map(([x,z])=>[s*x,z]),.12,c,g,-.1,false);o.position.x=s*4.55;o.position.z=-1.1;o.rotation.z=s*.2}
    stabs(g,fx,[[0,-5.2],[2.6,-6.6],[2.6,-7.3],[0,-7.0]],.08,c,.2,-6.2,-.4);
    const fin=finP([[-3.8,.6],[-6.3,3.0],[-7.3,3.0],[-7.1,.6]],.14,c,g,0);tailCode(fin,.08,1.9,-6.4,team,code);
    canopy(g,0,.9,3.4,.5,.5,2.4,false,[-.9,.3,1.3]);pilot(g,0,1.02,4.1,1);pilot(g,0,1.02,2.6,1);
    tank(g,0,-1.05,-.5,4.2,.36,c);for(const s of[-1,1]){aim120(g,s*.8,-.72,1.6);aim120(g,s*.8,-.72,-2.6);pylon(g,s*3.4,-.19,-1.2,.3,1.6,c);tank(g,s*3.4,-.85,-1.2,4,.3,c);pylon(g,s*2.1,-.19,-1.4,.25,1.2,c);aim9(g,s*2.1,-.55,-1.4)}
    beacon(g,fx,0,3.05,-7);wingRoundels(g,team,low,3,-.1,-1.5,1,.18);sideRoundels(g,team,low,1.12,.15,-4.2,.9);navLights(g,fx,6.2,.25,-2.2)}
  else{ // twin-engine, twin-tail enemy fighter; the MiG version is a smaller airframe
    loft([[8.6,.02,.02,.4,2],[7.6,.55,.55,.4,2],[5.6,1.0,.95,.45,2.2],[3.6,1.2,1.15,.5,2.3,1.15],[1.5,1.3,1.0,.45,2.4],[-1,1.3,.8,.4,2.4]],c,g);
    for(const s of[-1,1]){const e=grp();e.position.x=s*1.0;g.add(e);loft([[2.6,1.0,.95,-.1,3],[0,1.15,1.0,-.1,2.6],[-4,1.1,.95,-.05,2.2],[-6.6,.95,.9,0,2]],c,e,20);box(.85,.8,.3,inner,e,0,-.1,2.5);nozzle(g,fx,s*1.0,0,-6.95,.46,.8,noz)}
    wingP([[1.2,3.8],[2.3,1.0],[7.2,-3.2],[7.2,-4.0],[2.3,-4.4]],.16,c,g,.15);
    stabs(g,fx,[[2.2,-5.4],[4.8,-7.2],[4.8,-8.0],[2.2,-7.8]],.1,c,.05,-6.6);
    for(const s of[-1,1]){const fin=finP([[-3.6,.45],[-5.8,3.3],[-6.8,3.3],[-6.5,.45]],.13,c,g,s*1.75,-s*.08);tailCode(fin,.08,1.6,-5.8,team,code)}
    canopy(g,0,1.08,3.75,.5,.5,1.5,false,[-.55]);pilot(g,0,1.22,3.55,1);A.mesh(new THREE.SphereGeometry(.14,8,6),M(0x2a2c2e,{r:.2,m:.6}),g,.35,1.0,4.9);
    for(const s of[-1,1]){aim9(g,s*7.25,.1,-2.8,1.1);pylon(g,s*5.4,.07,-2.6,.25,1.2,c);aim9(g,s*5.4,-.28,-2.6);pylon(g,s*3.6,.07,-1.6,.3,1.6,c);aim120(g,s*3.6,-.35,-1.6,1.1)}
    beacon(g,fx,0,.95,-1);for(const s of[-1,1])decal(textTex2(code,'rgba(150,40,40,.85)'),1.1,.28,g,[s*.62,.75,5.4],[0,s*PI/2,0]);
    wingRoundels(g,team,false,4.6,.15,-2.6,1.05,.16);navLights(g,fx,7.2,.15,-3.6);if(v==='mig')g.userData.scale=.82}
  skinUV(g,[c]);bake(g);A.shade(g);g.traverse(o=>{if(o.isMesh&&o.material.transparent)o.castShadow=false});if(g.userData.scale)g.scale.setScalar(g.userData.scale);
  return{g,prop:null,rotor:null,tr:null,v,fx,marked:true}}
/* ---------- WWII single-engine fighters ---------- */
function propeller(n,len,mat,tip,spinCol,r=.36){const prop=grp();prop.userData.dyn=1;const s=new THREE.Shape();s.moveTo(-.07,0);s.lineTo(.12,.12);s.lineTo(.13,len*.55);s.quadraticCurveTo(.12,len*.95,.03,len);s.lineTo(-.04,len);s.quadraticCurveTo(-.1,len*.6,-.07,0);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:1});geo.translate(0,0,-.0175);
  for(let i=0;i<n;i++){const pv=grp();pv.rotation.z=i/n*PI*2;prop.add(pv);const b=new THREE.Mesh(geo,mat);b.rotation.y=.35;pv.add(b);if(tip){const t=box(.17,.16,.05,tip,pv,.04,len-.1,0);t.rotation.y=.35}}
  const sp=new THREE.Mesh(new THREE.ConeGeometry(r,r*1.7,20),M(spinCol,{r:.4,m:.3}));sp.rotation.x=PI/2;sp.position.z=r*.6;prop.add(sp);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(len,32),new THREE.MeshBasicMaterial({color:0x202020,transparent:true,opacity:.1,depthWrite:false}));disc.position.z=.02;prop.add(disc);prop.userData.disc=disc;return prop}
function fighterModel(team){const g=grp(),en=team===1,key=en?'bf':(Math.random()<.55?'p51':'p51od'),c=skinMat(key),dk=M(0x141414,{r:.7}),inner=M(0x080808,{r:1}),fx={flames:[],stabs:[],beacon:null};
  if(!en){loft([[4.4,.84,.88,0,2],[3.8,1.0,1.08,0,2.2],[2.4,1.0,1.16,.05,2.4],[1,.96,1.22,.08,2.4],[-.5,.86,1.25,.05,2.3],[-2,.68,1.12,.05,2.2],[-3.4,.44,.88,.15,2],[-4.4,.18,.6,.3,2],[-4.75,.06,.42,.35,2]],c,g);
    loft([[-.1,.5,.1,-.58,2],[-.6,.62,.44,-.74,2.4],[-2.3,.6,.42,-.72,2.4],[-3.1,.3,.12,-.58,2]],c,g,20);box(.52,.32,.06,inner,g,0,-.76,-.62);
    halfWing(g,[[0,1.55],[5.6,.45],[5.65,-.2],[5.45,-.42],[0,-1.25]],.2,c,-.4,.09);
    for(const s of[-1,1])for(let i=0;i<3;i++)cylZ(.028,.028,.55,dk,g,s*(2.2+i*.22),-.4+(2.2+i*.22)*Math.tan(.09),1.2,6);
    stabs(g,fx,[[0,-3.55],[2.2,-4.0],[2.25,-4.35],[2.0,-4.55],[0,-4.65]],.1,c,.2,-4.1);
    const fin=finP([[-3.0,.35],[-3.6,.75],[-4.15,1.55],[-4.55,1.65],[-4.8,1.4],[-4.85,.3]],.1,c,g,0);tailCode(fin,.06,.85,-4.2,team,String(ri(10,99))+'-'+String.fromCharCode(65+ri(0,25)));
    canopy(g,0,.6,.15,.36,.42,1.05,false,[]);box(.6,.05,.05,M(0x22262a,{r:.5}),g,0,.62,.92);pilot(g,0,.74,.05,.95);
    for(const s of[-1,1])for(let i=0;i<6;i++){const e=box(.08,.07,.13,M(0x2a2420,{r:.8,m:.4}),g,s*.47,.22,2.1+i*.26);e.rotation.y=s*.3}
    const prop=propeller(4,1.65,M(0x1a1a1a,{r:.6}),M(0xd8b83a,{r:.6}),0x2a4ab0);prop.position.set(0,0,4.5);g.add(prop);fx.prop=prop;
    cyl(.012,.012,.5,dk,g,0,.95,-.9,4);wingRoundels(g,team,false,3.6,-.4,.1,.95,.2,.09);sideRoundels(g,team,false,.36,.1,-2.4,.8);navLights(g,fx,5.65,.12,-.1)}
  else{loft([[4.35,.76,.84,.02,2.2],[3.6,.92,1.1,0,2.5],[2,.94,1.18,.05,2.7],[.6,.9,1.15,.05,2.7],[-1,.75,1.02,.06,2.5],[-2.6,.5,.8,.12,2.2],[-3.9,.26,.56,.2,2],[-4.5,.08,.38,.24,2]],c,g);
    halfWing(g,[[0,1.3],[4.6,.55],[4.9,.25],[4.9,-.25],[4.6,-.45],[0,-1.0]],.2,c,-.35,.08);
    for(const s of[-1,1]){box(.6,.2,1.0,c,g,s*1.9,-.58+1.9*Math.tan(.08),-.25);box(.56,.16,.05,inner,g,s*1.9,-.58+1.9*Math.tan(.08),.26)}
    for(const s of[-1,1])cylZ(.03,.03,.6,dk,g,s*.18,.45,3.0,6);
    stabs(g,fx,[[0,-3.6],[1.65,-3.95],[1.7,-4.3],[1.5,-4.45],[0,-4.5]],.1,c,.45,-4.05);for(const s of[-1,1])rod([s*.15,.1,-4.0],[s*.9,.42,-4.05],.02,c,g);
    const fin=finP([[-3.6,.4],[-4.1,1.3],[-4.4,1.5],[-4.7,1.4],[-4.75,.3]],.1,c,g,0);tailCode(fin,.06,.8,-4.25,team,String(ri(1,19)));
    canopy(g,0,.58,.15,.34,.38,.95,false,[-.55,0,.55]);rod([0,.96,-.6],[0,.96,.7],.02,M(0x22262a,{r:.5}),g);pilot(g,0,.72,.05,.95);
    for(const s of[-1,1])for(let i=0;i<6;i++){const e=box(.07,.06,.12,M(0x2a2420,{r:.8,m:.4}),g,s*.46,.08,1.9+i*.24);e.rotation.y=s*.3}
    const prop=propeller(3,1.5,M(0x22261e,{r:.7}),null,0xd8d0b0,.3);prop.position.set(0,0,4.45);g.add(prop);fx.prop=prop;
    cyl(.012,.012,.45,dk,g,0,.95,-.95,4);rod([0,1.17,-.95],[0,1.4,-4.4],.004,dk,g);wingRoundels(g,team,false,3.3,-.35,.15,.85,.2,.08);sideRoundels(g,team,false,.37,.1,-2.6,.75);navLights(g,fx,4.9,.04,0)}
  const prop=fx.prop;skinUV(g,[c]);bake(g);A.shade(g);g.traverse(o=>{if(o.isMesh&&o.material.transparent)o.castShadow=false});return{g,prop,rotor:null,tr:null,fx,marked:true}}
/* ---------- WWI biplanes ---------- */
function biplaneModel(team){const g=grp(),en=team===1,c=skinMat(en?'fokker':'camel'),wd=M(0x6a4a2a,{map:A.tex.wood,r:.55}),mt=M(0x3e3e3e,{m:.75,r:.4,map:A.tex.metal}),dk=M(0x161616,{r:.8}),wire=M(0x2a2a2a,{m:.7,r:.4}),inner=M(0x080808,{r:1}),fx={flames:[],stabs:[],beacon:null};
  if(!en){loft([[3.0,.96,.96,0,2],[2.7,.98,.98,0,2.2],[2.2,.86,1.0,.02,3],[1,.8,1.0,.05,3.4],[-.6,.66,.88,.08,3.4],[-2.2,.42,.62,.15,3.2],[-3.4,.12,.3,.25,3],[-3.6,.04,.16,.27,2.5]],c,g);
    cylZ(.5,.52,.42,mt,g,0,0,2.98,22);cylZ(.36,.36,.05,inner,g,0,0,3.2,18);for(let i=0;i<9;i++){const a=i/9*PI*2;const cy=box(.12,.16,.2,mt,g,Math.cos(a)*.3,Math.sin(a)*.3,3.1);cy.rotation.z=a}
    loft([[1.9,.3,.02,.5,2],[1.5,.42,.3,.5,2],[.6,.4,.32,.46,2],[.1,.2,.1,.44,2]],c,g,16)}
  else{loft([[3.15,.7,.86,.06,3.6],[2.6,.8,1.0,.03,3.6],[1.2,.78,1.02,.05,3.8],[-.6,.66,.9,.08,3.8],[-2.2,.42,.62,.15,3.4],[-3.4,.12,.3,.25,3],[-3.6,.04,.16,.27,2.5]],c,g);
    box(.66,.76,.06,M(0x2a2a2a,{m:.6,r:.5}),g,0,.06,3.17);for(let i=0;i<9;i++)box(.6,.02,.02,M(0x6a6a6a,{m:.8,r:.4}),g,0,-.27+i*.075,3.2);rod([.42,.2,2.4],[.42,.2,.3],.05,mt,g);for(let i=0;i<6;i++)box(.1,.12,.12,mt,g,.18,.5,2.5-i*.3)}
  const up=[[0,1.45],[4.3,1.45],[4.5,1.3],[4.55,.25],[4.4,.05],[0,.05]],lo=[[.45,1.3],[4.0,1.3],[4.2,1.15],[4.2,.2],[4.05,.05],[.45,.05]];
  wingP(up,.12,c,g,1.0);halfWing(g,lo,.11,c,-.38,en?0:.08);
  for(const s of[-1,1]){const xs=s*3.4,yl=-.38+3.4*Math.tan(en?0:.08);for(const z of[1.15,.3]){const st=rod([xs,yl,z],[xs,.97,z],.035,wd,g,8);st.scale.x=.55}rod([xs,yl,1.15],[xs,.97,.3],.02,wd,g);
    for(const z of[1.15,.3]){rod([s*.45,-.4,z],[xs,.96,z],.006,wire,g,4);rod([s*.45,.96,z],[xs,yl+.04,z],.006,wire,g,4)}
    for(const z of[1.2,.25])rod([s*.3,.42,z],[s*.55,.96,z],.025,mt,g)}
  for(const s of[-1,1]){rod([s*.35,-.45,1.45],[s*.62,-1.0,1.18],.03,mt,g);rod([s*.35,-.45,.55],[s*.62,-1.0,1.18],.03,mt,g)}
  const fg=grp();fg.name='fixgear';g.add(fg);rod([-.7,-1.0,1.18],[.7,-1.0,1.18],.025,mt,fg);for(const s of[-1,1]){const w=cyl(.32,.32,.12,dk,fg,s*.8,-1.0,1.18,20);w.rotation.z=PI/2;const h=cyl(.26,.26,.125,M(en?0x6a6450:0x5a5a40,{r:.7,map:A.tex.fabric}),fg,s*.8,-1.0,1.18,18);h.rotation.z=PI/2}
  rod([0,-.1,-3.2],[0,-.45,-3.45],.02,wd,g);
  stabs(g,fx,en?[[0,-2.8],[1.5,-2.95],[1.55,-3.5],[0,-3.6]]:[[0,-2.8],[1.5,-2.9],[1.6,-3.3],[1.4,-3.6],[0,-3.6]],.06,c,.22,-3.2);
  const fin=finP(en?[[-2.9,.3],[-3.3,.95],[-3.8,1.0],[-3.8,.25]]:[[-2.9,.3],[-3.2,.75],[-3.5,.95],[-3.8,.8],[-3.8,.2]],.06,c,g,0);
  for(const s of[-1,1]){cylZ(.055,.055,.95,M(0x2a2a2a,{m:.7,r:.4}),g,s*.13,.56,1.8,10);for(let i=0;i<5;i++)box(.06,.02,.08,inner,g,s*.13,.62,1.5+i*.12)}
  A.mesh(new THREE.TorusGeometry(.32,.05,8,20),M(0x3a2414,{r:.7}),g,0,.5,-1.0).rotation.x=PI/2;box(.42,.3,.03,glassM(false),g,0,.66,-.62).name='canopy';pilot(g,0,.62,-1.05,.95,true);
  const prop=grp();prop.userData.dyn=1;prop.position.set(0,0,3.3);g.add(prop);const s=new THREE.Shape();s.moveTo(-.06,0);s.lineTo(.08,.15);s.quadraticCurveTo(.13,.7,.07,1.25);s.lineTo(-.05,1.25);s.quadraticCurveTo(-.11,.6,-.06,0);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1});geo.translate(0,0,-.03);for(let i=0;i<2;i++){const pv=grp();pv.rotation.z=i*PI;prop.add(pv);const b=new THREE.Mesh(geo,wd);b.rotation.y=.3;pv.add(b)}
  cylZ(.12,.14,.2,mt,prop,0,0,0,12);const disc=new THREE.Mesh(new THREE.CircleGeometry(1.25,32),new THREE.MeshBasicMaterial({color:0x2a1a10,transparent:true,opacity:.1,depthWrite:false}));prop.add(disc);prop.userData.disc=disc;
  wingRoundels(g,team,false,3.0,1.0,.75,1.25,.12);for(const s2 of[-1,1]){const tx=roundelTex(team,false);decal(tx,1.15,1.15,g,[s2*2.9,-.38+2.9*Math.tan(en?0:.08)-.07,.68],[PI/2,0,0])}
  sideRoundels(g,team,false,.37,.12,-1.9,.75);for(const s2 of[-1,1])decal(roundelTex(team,false),.8,.8,fin,[s2*.045,.62,-3.45],[0,s2*PI/2,0]);
  skinUV(g,[c],1/4);bake(g);A.shade(g);g.traverse(o=>{if(o.isMesh&&o.material.transparent)o.castShadow=false});return{g,prop,rotor:null,tr:null,fx,marked:true}}
function animPlane(m,dt,o={}){const fx=m.fx;if(!fx)return;fx.t=(fx.t||0)+dt;const k=o.ab||0;
  for(const f of fx.flames){f.visible=k>.03;if(f.visible){const fl=.88+Math.random()*.24;f.scale.set(1,1,(.35+k*.75)*fl);for(const c of f.children)c.material.opacity=c.userData.op*Math.min(1,k*1.2)*(.8+Math.random()*.35)}}
  for(const s of fx.stabs){const tg=clamp((o.pitch||0)*.3+(o.roll||0)*.18*s.userData.side,-.32,.32);s.rotation.x+=(tg-s.rotation.x)*Math.min(1,dt*6)}
  if(fx.beacon)fx.beacon.visible=(fx.t%1.3)<.12;if(m.prop&&m.prop.userData.disc){const d=m.prop.userData.disc;d.material.opacity=o.spin==null?.12:.12*o.spin}}

// two crew per aircraft: a second seat behind the first, with the canopy stretched over both
const SEATGAP={jet:1.05,fighter:.95};
function twoSeat(m,type){const g=m.g,gap=SEATGAP[type];if(!gap)return m;let pil=g.children.filter(c=>c.name==='pilot'&&!c.isMesh).sort((a,b)=>b.position.z-a.position.z);
  if(!pil.length)return m;m.pil0=pil.map(p=>p.position.clone());
  if(pil.length<2){const r=pil[0].clone();r.position.z-=gap;r.position.y+=type==='jet'?.1:0;g.add(r);pil=[pil[0],r];
    const can=g.children.filter(c=>c.isMesh&&c.name==='canopy'),dome=can.find(c=>c.geometry.type==='SphereGeometry');
    if(dome&&type!=='biplane'){const cz=dome.position.z,sz=dome.scale.z,nsz=sz+gap/2,ncz=cz-gap/2;
      for(const c of can){if(c===dome){c.position.z=ncz;c.scale.z=nsz}else if(c.geometry.type==='TorusGeometry'&&Math.abs(c.rotation.x-Math.PI/2)<.01){c.position.z=ncz;c.scale.y*=nsz/sz}else c.position.z=ncz+(c.position.z-cz)*(nsz/sz)}}}
  const dome=g.children.find(c=>c.isMesh&&c.name==='canopy'&&c.geometry.type==='SphereGeometry');if(dome)m.cano=[dome.position.x,dome.position.y,dome.position.z,dome.scale.x,dome.scale.y,dome.scale.z];
  m.seats=pil;return m}
function planeTwo(type,v,team){return twoSeat(plane(type,v,team),type==='jet'||type==='fighter'||type==='biplane'?type:'')}
function plane(type,v,team){if(type==='jet'&&v&&v!=='jet')return jetModel(v,team);if(type==='fighter')return fighterModel(team||0);if(type==='biplane')return biplaneModel(team||0);const g=grp(),dk=M(0x1a1a1a,{r:.8});let prop=null,rotor=null,tr=null;
  if(type==='biplane'){const c=M([0x6a6a4a,0x5a5248,0x7a6a50][ri(0,2)],{map:A.tex.fabric,r:.85});cylZ(.5,.15,6,c,g,0,0,0,10);cylZ(.52,.52,.5,M(0x3a3a3a,{m:.6}),g,0,0,3.1,12);
    box(9,.08,1.5,c,g,0,1.0,.7);box(8.4,.08,1.4,c,g,0,-.35,.7);for(const s of[-1,1])for(const z of[.2,1.2])cyl(.025,.025,1.35,dk,g,s*3,.33,z,5);
    box(3,.06,.9,c,g,0,.12,-2.8);box(.06,1,.9,c,g,0,.55,-2.9);prop=grp();prop.position.set(0,0,3.42);g.add(prop);box(.12,2.5,.06,M(0x5a3a22,{map:A.tex.wood}),prop,0,0,0)}
  else if(type==='fighter'){const c=M([0x5a6048,0x6a6a62,0x4a4f3a][ri(0,2)],{map:A.tex.metal,r:.5,m:.35});cylZ(.62,.28,8.5,c,g,0,0,0,12);cylZ(.64,.62,1.3,c,g,0,0,3.9,14);
    plan([[-5.6,.3],[0,1.3],[5.6,.3],[5.4,-.45],[0,-1.1],[-5.4,-.45]],.16,c,g,0,-.3,.9);A.mesh(new THREE.SphereGeometry(1,12,8),M(0x2a3a44,{r:.1,m:.6}),g,0,.58,.3).scale.set(.38,.36,.95);
    plan([[-2,-.1],[2,-.1],[1.8,-.8],[-1.8,-.8]],.08,c,g,0,.1,-3.4);box(.08,1.3,1.1,c,g,0,.7,-3.8);prop=grp();prop.position.set(0,0,4.65);g.add(prop);for(let i=0;i<3;i++){const b=box(.16,1.5,.05,dk,prop,0,.75,0);b.geometry.translate(0,0,0);const pv=grp();pv.rotation.z=i*PI*2/3;prop.add(pv);pv.add(b)}}
  else if(type==='jet'){const c=M([0x6a7078,0x7a7a70,0x5a6058][ri(0,2)],{map:A.tex.metal,r:.45,m:.5});cylZ(.72,.62,11,c,g,0,0,0,14);cylZ(.02,.72,3.2,c,g,0,0,7.1,14);
    plan([[-6.4,-3.4],[0,2.6],[6.4,-3.4],[6.4,-4.2],[-6.4,-4.2]],.18,c,g,0,-.15,0);for(const s of[-1,1]){const f=box(.1,1.8,1.6,c,g,s*.9,1.1,-4.6);f.rotation.z=s*-.3}
    A.mesh(new THREE.SphereGeometry(1,12,8),M(0x2a3a44,{r:.1,m:.6}),g,0,.62,3.4).scale.set(.45,.4,1.3);cylZ(.5,.5,.2,M(0xffa040,{em:0xff8020,ei:3}),g,0,0,-5.55,12)}
  else{const h=heli({col:0x48502f});return{g:h.g,rotor:h.rotor,tr:h.tr}}
  A.shade(g);return{g,prop,rotor,tr}}

/* ================= mounted weapons ================= */
const EMP={
  scorpion:{n:'Scorpion bolt thrower',proj:'jav',speed:78,dmg:220,pierce:2,rl:3.2,mag:1,res:24,spread:.004,arc:1,pmin:-.25,pmax:.45},
  springald:{n:'Springald',proj:'jav',speed:72,dmg:240,pierce:2,rl:3.8,mag:1,res:22,spread:.004,arc:1,pmin:-.25,pmax:.45},
  cannon:{n:'Field cannon',proj:'ball',speed:175,dmg:400,pierce:6,bounce:2,rl:8,mag:1,res:14,spread:.006,arc:.75,pmin:-.15,pmax:.35,big:1.2},
  fieldgun:{n:'Field gun',proj:'he',speed:270,ex:7,exd:240,ap:260,rl:4.5,mag:1,res:16,spread:.003,arc:.8,pmin:-.12,pmax:.4,big:1},
  gatling:{n:'Gatling gun',proj:'bullet',kind:'semi',speed:500,dmg:55,rate:.07,mag:240,res:480,rl:6,spread:.013,arc:1,pmin:-.25,pmax:.3,auto:1},
  hmg:{n:'Heavy machine gun',proj:'bullet',kind:'mg',speed:800,dmg:52,rate:.095,mag:250,res:500,rl:6,spread:.009,arc:1.15,pmin:-.3,pmax:.35,auto:1,tracer:4},
  doorgun:{n:'Door gun',proj:'bullet',kind:'mg',speed:800,dmg:52,rate:.09,mag:250,res:1250,rl:5,spread:.01,arc:1.45,pmin:-1.35,pmax:.3,auto:1,tracer:3},
  waist:{n:'Waist gun',proj:'bullet',kind:'mg',speed:820,dmg:55,rate:.1,mag:200,res:1000,rl:5,spread:.011,arc:1.35,pmin:-1.35,pmax:.3,auto:1,tracer:3},
  lewis:{n:'Observer\'s machine gun',proj:'bullet',kind:'mg',speed:740,dmg:48,rate:.1,mag:97,res:680,rl:4,spread:.012,arc:2.3,pmin:-1.35,pmax:.5,auto:1,tracer:3},
  broadside:{n:'Broadside cannon',proj:'ball',speed:180,dmg:400,pierce:6,bounce:2,rl:6,mag:1,res:30,spread:.006,arc:.6,pmin:-.25,pmax:.32,big:1.2},
  navalgun:{n:'Main battery',proj:'he',speed:520,ex:16,exd:620,ap:900,rl:8.5,mag:1,res:20,spread:.0035,arc:1.4,pmin:-.12,pmax:.5,big:2.6},
  deckgun:{n:'Deck gun',proj:'he',speed:330,ex:8,exd:260,ap:320,rl:3.4,mag:1,res:40,spread:.003,arc:1.5,pmin:-.25,pmax:.45,big:1.25},
  mortar:{n:'Mortar',proj:'mortar',speed:98,ex:6.5,exd:220,ap:200,rl:2.6,mag:1,res:24,spread:.012,arc:1.6,pmin:-.45,pmax:.2,big:.9},
  atgun:{n:'Anti-tank gun',proj:'he',speed:560,ex:5,exd:170,ap:380,rl:3.6,mag:1,res:18,spread:.0015,arc:.6,pmin:-.12,pmax:.3,big:.8}};
function empModel(type,mode){const g=grp(),pivot=grp(),elev=grp(),muzzle=new THREE.Object3D(),wd=M(0x6e5034,{map:A.tex.wood}),dk=M(0x2a2622,{r:.7,m:.4,map:A.tex.metal}),
  st=M(0x3e4234,{map:A.tex.metal,r:.6,m:.45}),br=M(0xa07a38,{m:.85,r:.35}),ir=M(0x1e1e1e,{m:.7,r:.45});g.add(pivot);let spin=null,ph=1,back=1,eye=1.4,shield=false;
  const tri=(h,m)=>{for(let i=0;i<3;i++){const a=i*PI*2/3+PI/3;const l=cyl(.03,.045,h*1.08,m,g,Math.sin(a)*h*.28,h*.5,Math.cos(a)*h*.28,6);l.rotation.x=-Math.cos(a)*.32;l.rotation.z=Math.sin(a)*.32}};
  if(type==='scorpion'||type==='springald'){ph=1.12;tri(1.12,wd);elev.position.y=ph;pivot.add(elev);
    box(.14,.1,1.5,wd,elev,0,0,-.1);box(.07,.05,1.35,wd,elev,0,.07,-.1);box(.62,.34,.16,wd,elev,0,0,.45);for(const s of[-1,1]){cyl(.06,.06,.48,M(0x5a4a3a,{map:A.tex.fabric}),elev,s*.2,0,.45,8);
      const arm=box(.6,.05,.06,wd,elev,s*.56,0,.36);arm.rotation.y=s*.38;const str=box(.012,.012,1.0,M(0xcfc6a8),elev,s*.4,.03,-.05);str.rotation.y=s*.62}
    cylZ(.015,.015,.95,wd,elev,0,.11,.25,5);const tip=cyl(.0,.03,.12,ir,elev,0,.11,.78,5);tip.rotation.x=PI/2;muzzle.position.set(0,.11,.8);elev.add(muzzle);back=1.05;eye=1.45}
  else if(type==='cannon'||type==='fieldgun'||type==='broadside'){const fg=type==='fieldgun';ph=0;
    for(const s of[-1,1])sprof([[-2.1,.05],[-1.8,.05],[.35,.72],[.35,.92],[-.1,.92],[-2.1,.24]],.1,fg?st:wd,pivot,s*.26,0,0);
    cylX(.06,.06,1.3,ir,pivot,0,.72,.3,8);for(const s of[-1,1])wheel(.72,.1,fg?st:wd,pivot,s*.64,.72,.3,12,ir);
    elev.position.set(0,.96,.3);pivot.add(elev);
    if(fg){cylZ(.06,.085,2.3,st,elev,0,0,.75,12);box(.18,.16,1.3,st,elev,0,-.14,.2);for(const s of[-1,1])box(.62,.95,.05,st,pivot,s*.42,1.12,.72);box(1.5,.25,.05,st,pivot,0,.72,.72);muzzle.position.set(0,0,1.95);back=1.9;eye=1.42;shield=true}
    else{cylZ(.1,.17,2.1,ir,elev,0,0,.45,14);A.mesh(new THREE.SphereGeometry(.14,10,8),ir,elev,0,0,-.66);cylZ(.13,.13,.12,ir,elev,0,0,1.45,14);muzzle.position.set(0,0,1.55);back=2.05;eye=1.38}
    elev.add(muzzle)}
  else if(type==='gatling'){ph=0;for(const s of[-1,1])sprof([[-1.6,.05],[-1.35,.05],[.3,.62],[.3,.8],[-.1,.8],[-1.6,.2]],.08,st,pivot,s*.24,0,0);for(const s of[-1,1])wheel(.62,.09,wd,pivot,s*.58,.62,.25,12,ir);
    elev.position.set(0,1.02,.2);pivot.add(elev);box(.32,.3,.5,br,elev,0,0,-.32);spin=grp();elev.add(spin);for(let i=0;i<6;i++){const a=i*PI/3;cylZ(.022,.022,1.05,ir,spin,Math.cos(a)*.075,Math.sin(a)*.075,.45,6)}
    for(const z of[.1,.55,.92])cylZ(.11,.11,.04,br,spin,0,0,z,10);box(.12,.28,.18,br,elev,0,.26,-.25);box(.04,.04,.3,ir,elev,.22,0,-.4);muzzle.position.set(0,0,1.0);elev.add(muzzle);back=1.2;eye=1.32}
  else if(type==='doorgun'){ph=0;const pk=M(0x23252a,{m:.75,r:.4,map:A.tex.metal}),bl=M(0x16171a,{m:.8,r:.32,map:A.tex.metal}),od=M(0x4a4f36,{r:.7,map:A.tex.metal}),brs=M(0xc8a040,{m:.9,r:.3});
    cyl(.025,.03,.2,bl,pivot,0,-.15,-.05,10);box(.12,.05,.2,bl,pivot,0,-.06,-.08);
    elev.position.y=0;pivot.add(elev);
    box(.09,.11,.42,pk,elev,0,0,-.14);box(.094,.02,.3,bl,elev,0,-.06,-.12);
    const cv=grp();cv.position.set(0,.056,-.26);elev.add(cv);box(.092,.026,.22,pk,cv,0,.013,.11);box(.03,.012,.04,bl,cv,0,.03,.2);
    box(.02,.04,.09,bl,elev,.0,.07,.06);box(.07,.012,.012,bl,elev,0,.09,.06);
    cylZ(.017,.017,.82,bl,elev,0,.01,.48,12);cylZ(.011,.011,.44,pk,elev,0,-.028,.3,10);
    for(let i=0;i<6;i++)cylZ(.021,.021,.008,pk,elev,0,.01,.12+i*.025,12);
    cylZ(.024,.019,.09,bl,elev,0,.01,.92,10);for(let i=0;i<4;i++){const sl=box(.004,.05,.06,M(0x050505),elev,0,.01,.92);sl.rotation.z=i*PI/4}
    box(.006,.035,.012,bl,elev,0,.04,.86);const ring=new THREE.Mesh(new THREE.TorusGeometry(.03,.003,6,18),bl);ring.position.set(0,.1,-.2);elev.add(ring);box(.004,.04,.004,bl,elev,0,.06,-.2);
    for(const sd of[-1,1]){cyl(.016,.016,.12,M(0x1a1a1a,{r:.8}),elev,sd*.075,-.045,-.44,10)}
    box(.17,.018,.02,pk,elev,0,.02,-.44);box(.17,.018,.02,pk,elev,0,-.11,-.44);box(.05,.04,.008,bl,elev,0,-.04,-.425);
    box(.13,.17,.27,od,elev,.17,-.13,-.1);box(.135,.02,.275,od,elev,.17,-.04,-.1);box(.06,.02,.02,pk,elev,.17,-.03,-.24);
    const belt=grp();elev.add(belt);const bp=[];for(let i=0;i<14;i++){const r=grp();belt.add(r);cylZ(.0055,.0055,.06,brs,r,0,0,0,6);const tip=new THREE.Mesh(new THREE.ConeGeometry(.0055,.016,6),M(0xb87a40,{m:.9,r:.35}));tip.rotation.x=PI/2;tip.position.z=.038;r.add(tip);box(.016,.004,.014,bl,r,0,-.006,-.01);bp.push(r)}
    cyl(.006,.006,.7,M(0x111111),elev,0,.4,-.05,5);
    muzzle.position.set(0,.01,.97);elev.add(muzzle);back=.92;eye=.15;
    elev.userData.dg={cover:cv,belt,bp}}
  else if(type==='hmg'||type==='doorgun'||type==='waist'||type==='lewis'){const tr=mode==='trench',mt=mode==='mount';ph=mt?0:tr?1.46:.8;const ww1=G.war.era===4;
    if(tr){cyl(.09,.12,ph-.1,wd,g,0,(ph-.1)/2,0,8);box(.6,.08,.6,wd,g,0,ph-.12,0)}else if(!mt)tri(.8,dk);
    elev.position.y=ph;pivot.add(elev);box(.16,.17,.48,dk,elev,0,0,-.12);for(const s of[-1,1])box(.03,.12,.03,dk,elev,s*.08,-.02,-.42);
    if(ww1){cylZ(.068,.068,.78,M(0x5a5a50,{m:.6,r:.4}),elev,0,0,.5,12);cylZ(.02,.02,.2,ir,elev,0,0,.98,6)}else{cylZ(.045,.045,.7,dk,elev,0,0,.45,10);cylZ(.018,.018,1.05,ir,elev,0,0,.62,6)}
    box(.14,.18,.24,M(0x4a4f3a,{map:A.tex.metal}),elev,.18,-.08,-.05);muzzle.position.set(0,0,1.12);elev.add(muzzle);back=mt?.72:.85;eye=ph+(mt?.36:.2)}
  else if(type==='deckgun'||type==='navalgun'){ph=0;cyl(.35,.45,.7,st,pivot,0,.35,0,12);elev.position.set(0,1.05,.1);pivot.add(elev);cylZ(.08,.1,3.4,st,elev,0,0,1.6,12);box(.5,.45,.9,st,elev,0,0,-.1);
    box(1.9,.95,.06,st,pivot,0,.82,1.05);for(const s of[-1,1]){const sd=box(.06,.95,.55,st,pivot,s*.95,.82,.8);sd.rotation.y=s*.12}box(1.9,.06,.5,st,pivot,0,1.32,.82);muzzle.position.set(0,0,3.35);elev.add(muzzle);back=1.15;eye=1.62;shield=true}
  else if(type==='atgun'){ph=0;for(const s of[-1,1]){const t=box(.12,.12,1.9,st,pivot,s*.35,.3,-1.0);t.rotation.y=s*.22}for(const s of[-1,1])wheel(.45,.18,M(0x1a1a18,{r:.9}),pivot,s*.82,.45,.2,0,st);
    elev.position.set(0,.92,.25);pivot.add(elev);cylZ(.05,.07,3.0,st,elev,0,0,1.25,12);cylZ(.08,.08,.26,st,elev,0,0,2.75,10);box(.24,.22,.9,st,elev,0,-.12,.0);
    for(const s of[-1,1]){const sh=box(.72,.95,.05,st,pivot,s*.44,.98,.62);sh.rotation.x=-.18}box(1.6,.22,.05,st,pivot,0,.55,.66);muzzle.position.set(0,0,2.9);elev.add(muzzle);back=1.35;eye=1.16;shield=true}
  else if(type==='mortar'){ph=0;const ww1=G.war.era===4;
    // baseplate dug into the ground, tube at a fixed high angle (the crew sets range by the elevation screw), bipod with traverse handwheel
    cyl(.34,.38,.06,st,pivot,0,.03,0,16);for(let i=0;i<6;i++){const r=box(.04,.05,.32,st,pivot,0,.04,0);r.rotation.y=i*PI/3}
    const tb=grp();tb.position.set(0,.08,0);tb.rotation.x=-1.05;pivot.add(tb);cylZ(ww1?.055:.045,ww1?.055:.045,1.25,ir,tb,0,0,.62,14);cylZ(.06,.06,.06,dk,tb,0,0,1.24,14);
    A.mesh(new THREE.SphereGeometry(.07,10,8),dk,tb,0,0,0);
    const cl=grp();cl.position.set(0,0,.82);tb.add(cl);box(.12,.1,.1,dk,cl,0,0,0);
    for(const s2 of[-1,1]){const lg=grp();lg.position.set(0,.54,.42);pivot.add(lg);cyl(.02,.025,.68,dk,lg,s2*.16,-.27,.18,6).rotation.set(.35,0,s2*.35);box(.08,.02,.08,dk,lg,s2*.3,-.55,.28)}
    cylZ(.012,.012,.12,dk,pivot,0,.62,.32,6);const hw=new THREE.Mesh(new THREE.TorusGeometry(.06,.008,6,16),dk);hw.position.set(.12,.5,.4);hw.rotation.y=PI/2;pivot.add(hw);
    // a few bombs laid out on a crate beside it
    box(.5,.2,.32,wd,pivot,.75,.1,-.3);for(let i=0;i<4;i++){const b=cylZ(.04,.04,.3,M(0x4a5038,{m:.3,r:.6}),pivot,.6+i*.1,.24,-.3,8);b.rotation.x=0}
    muzzle.position.set(0,0,1.28);tb.add(muzzle);elev.position.y=1.2;pivot.add(elev);back=1.5;eye=1.62}
  A.shade(g);return{g,pivot,elev,muzzle,spin,ph,back,eye,shield}}
function addEmp(type,x,z,yawP,mode,mountG){const C=EMP[type],m=empModel(type,mode),y=mountG?0:G.H(x,z);if(mountG)mountG.add(m.g);else{m.g.position.set(x,y,z);m.g.rotation.y=yawP+PI;G.world.add(m.g)}
  if(type==='hmg'&&mode!=='trench'&&!mountG){const bm=M(0x7d6c4e,{map:A.tex.burlap,r:.97});for(let r=0;r<2;r++)for(let i=-3;i<=3;i++){const a=i*.34,b=box(.56,.2,.32,bm,m.g,Math.sin(a)*1.25,.1+r*.2,Math.cos(a)*1.25);b.rotation.y=a}
    G.addCol(x+(-Math.sin(yawP))*1.25,z+(-Math.cos(yawP))*1.25,1.2,.4,.45,'sand')}
  const e={type,cfg:C,g:m.g,pivot:m.pivot,elev:m.elev,muzzle:m.muzzle,spin:m.spin,x,z,y,yawP,back:m.back,eyeH:m.eye,mag:C.mag,res:C.res,rl:0,cd:0,kick:0,spinV:0,name:C.n,mount:mountG||null};
  e.hud=()=>({name:C.n+(e.rl>0?' — reloading':''),mag:e.mag,res:e.res,xh:true});G.emps.push(e);return e}
function empLine(w){const e=w.era,g=w.tac==='guerrilla';if(e===0)return['scorpion','scorpion','scorpion','scorpion','scorpion','scorpion'];if(e===1)return['springald','springald','springald','springald','springald','springald'];
  if(e===2)return['cannon','cannon','cannon','cannon','cannon','cannon','cannon','cannon'];if(e===3)return['fieldgun','gatling','cannon','fieldgun','gatling','fieldgun','cannon','gatling','fieldgun','cannon'];
  if(e===4)return['hmg','mortar','fieldgun','hmg','mortar','hmg','fieldgun','mortar','hmg','fieldgun','mortar','hmg'];
  return g?['hmg','mortar','hmg','mortar','hmg','mortar','hmg','hmg','mortar','hmg']:['hmg','mortar','atgun','hmg','mortar','atgun','hmg','mortar','fieldgun','hmg','atgun','mortar']}
function empTypes(w){const e=w.era;if(e===0)return['scorpion','scorpion'];if(e===1)return['springald','springald'];if(e===2)return['cannon','cannon'];if(e===3)return['gatling','fieldgun'];if(e===4)return['hmg','fieldgun'];return w.tac==='guerrilla'?['hmg','hmg']:['hmg','atgun']}

/* ================= vehicle records ================= */
function align(v,dt,snap){const s=Math.sin(v.yaw),c=Math.cos(v.yaw),L=v.hl*.8,W=v.hw*.8;
  const hf=G.H(v.x+s*L,v.z+c*L),hb=G.H(v.x-s*L,v.z-c*L),hr=G.H(v.x+c*W,v.z-s*W),hl=G.H(v.x-c*W,v.z+s*W);
  const ty=(hf+hb+hr+hl)/4,tp=Math.atan2(hf-hb,2*L),tr=Math.atan2(hr-hl,2*W),k=snap?1:Math.min(1,dt*8);
  v.y=(v.y==null?ty:v.y+(ty-v.y)*k);v.pitch=lerp(v.pitch||0,tp,k);v.roll=lerp(v.roll||0,tr,k);
  v.g.rotation.order='YXZ';v.g.position.set(v.x,v.y,v.z);v.g.rotation.set(-v.pitch-(v.kick||0)*.05,v.yaw,v.roll)}
function addTank(x,z,yaw,kind,team,o={}){const m=tankModel(kind,team);G.world.add(m.g);
  const v=Object.assign(m,{type:'tank',kind,team,x,z,yaw,spd:0,hp:kind==='ww1'?450:kind==='modern'?(team?1000:1500):(team?700:1100),armor:true,blastK:kind==='ww1'?.9:kind==='modern'?.3:.5,alive:true,
    tr:0,gp:0,kick:0,cd:rand(3,5),mgT:0,burst:0,scanT:0,tgt:null,shells:kind==='modern'?36:30,coaxA:600,shellSpd:kind==='modern'?650:kind==='ww1'?220:420,ap:kind==='modern'?520:380,
    maxSpd:kind==='ww1'?1.3:kind==='modern'?4.2:3.2,stopZ:o.stopZ!=null?o.stopZ:10,lane:x,counts:team===1,name:kind==='modern'?'Main battle tank':kind==='ww1'?'Landship':'Medium tank'});
  v.max=v.hp;align(v,0,true);
  v.hud=()=>({name:(v.cd>0?'Main gun — loading':'Main gun — ready')+' · Space: machine gun',mag:v.shells,res:v.coaxA,xh:true});
  G.vehicles.push(v);if(team===1){v.snd=AU.loop('tank')}return v}
function jeepHandsOff(){for(const v of G.vehicles)if(v.hands&&v.handT!==G.time&&!(P.ride&&P.ride.obj===v))v.hands.H.visible=false}
function addJeep(x,z,yaw){const m=jeep(G.war.t==='desert'?0xa8946c:0x4b5131);G.world.add(m.g);
  const v=Object.assign(m,{type:'jeep',team:0,x,z,yaw,spd:0,steer:0,hp:260,armor:false,blastK:1,alive:true,counts:false,name:'Jeep'});v.max=v.hp;align(v,0,true);
  v.hud=()=>({name:'Jeep · '+Math.round(Math.abs(v.spd)*3.6)+' km/h',mag:'—',res:'',xh:false});G.vehicles.push(v);
  // a pedestal-mounted heavy machine gun between the front seats and the back, fired standing in the rear
  {const pm=M(0x2a2a26,{m:.6,r:.5,map:A.tex.metal});cyl(.045,.06,1.24,pm,m.g,0,1.36,-.45,10);cyl(.12,.14,.04,pm,m.g,0,.76,-.45,12);
   const e=addEmp('hmg',0,0,0,'mount',m.g);e.g.position.set(0,1.98,-.45);e.jeep=v;e.name='Jeep machine gun';v.mg=e;A.shade(e.g)}
  v.crew={drive:null,pass:null,gun:null};return v}
function addHorse(x,z,yaw){const h=horse();h.x=x;h.z=z;h.yaw=yaw;h.y=G.H(x,z);h.g.position.set(x,h.y,z);h.g.rotation.y=yaw;G.world.add(h.g);h.type='horse';h.name='horse';G.horses.push(h);return h}

/* ================= bullets vs vehicles ================= */
G.rayVehicles=function(o,d,len,b){let best=null;
  for(const v of G.vehicles){if(v===b.owner)continue;if(v.alive&&v.team===b.team)continue;if(b.owner===G.PT&&P.ride&&P.ride.obj===v)continue;
    const dx=o.x-v.x,dz=o.z-v.z;if(Math.abs(dx)>len+9||Math.abs(dz)>len+9)continue;
    const c=Math.cos(v.yaw),s=Math.sin(v.yaw),lx=dx*c-dz*s,lz=dx*s+dz*c,ly=o.y-(v.y+v.h/2),qx=d.x*c-d.z*s,qz=d.x*s+d.z*c,qy=d.y;
    let t0=0,t1=len,ok=true;for(const[p,q,e]of[[lx,qx,v.hw],[ly,qy,v.h/2],[lz,qz,v.hl]]){if(Math.abs(q)<1e-8){if(Math.abs(p)>e){ok=false;break}continue}let a=(-e-p)/q,bb=(e-p)/q;if(a>bb){const t=a;a=bb;bb=t}t0=Math.max(t0,a);t1=Math.min(t1,bb);if(t0>t1){ok=false;break}}
    if(ok&&t0<len&&(!best||t0<best.t))best={t:t0,kind:'veh',v,p:o.clone().addScaledVector(d,t0),n:d.clone().negate()}}
  return best};
G.hitVehicle=function(v,dmg,kind,src){if(!v.alive||!(dmg>0))return;v.hp-=dmg;v.hitT=G.time;
  if(P.ride&&P.ride.obj===v){G.shake(Math.min(.8,dmg/250));if(kind!=='bullet'){AU.metal(v.x,v.y+1,v.z);G.U.hurt.value=Math.min(1,G.U.hurt.value+dmg/700)}}
  if(v.hp<=0)destroyVeh(v,src)};
function destroyVeh(v,src){v.alive=false;v.spd=0;G.explosion(v.x,v.y+1.3,v.z,2);AU.cannon(v.x,v.y+1,v.z,1.6);G.flashLight(v.x,v.y+2,v.z,30,.3);
  const ch=CHAR();v.g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.material=ch});if(v.turret){v.turret.position.y+=.18;v.turret.rotation.z+=rand(-.25,.25);v.turret.rotation.y+=rand(-.6,.6)}
  G.fires.push({x:v.x,y:v.y+v.h*.8,z:v.z,r:.8,s:1.3});if(v.snd){v.snd.stop();v.snd=null}
  const c=Math.abs(Math.cos(v.yaw)),s=Math.abs(Math.sin(v.yaw));G.addCol(v.x,v.z,v.hw*c+v.hl*s,v.hw*s+v.hl*c,v.h,'metal');
  if(P.ride&&P.ride.obj===v){exitRide();G.hurtPlayer(55,null,src,'blast')}
  G.blast(v.x,v.y+1,v.z,6,110,src);
  if(v.team===1)G.onVehicleKill&&G.onVehicleKill(v,src);else G.onVehicleLost&&G.onVehicleLost(v)}

/* ================= riding ================= */
function seatPos(e){const u=e.yawP+PI+(e.rel||0);return{x:e.x-Math.sin(u)*e.back,z:e.z-Math.cos(u)*e.back}}
function exitRide(){const r=P.ride;if(!r)return;const o=r.obj;let ex,ez;
  if(r.type==='emp'&&o.jeep){const v=o.jeep,c=Math.cos(v.yaw),s=Math.sin(v.yaw);ex=v.x-s*2.6;ez=v.z-c*2.6;if(o.hands)o.hands.H.visible=false;jeepCrewOff(v)}
  else if(r.type==='emp'){const s=seatPos(o);ex=s.x;ez=s.z;if(o.hands)o.hands.H.visible=false}else{const c=Math.cos(o.yaw),s=Math.sin(o.yaw),off=(o.hw||.6)+.9;ex=o.x-c*off;ez=o.z+s*off;if(G.blocked(ex,ez,.4)){ex=o.x+c*off;ez=o.z-s*off}}
  if(o.snd&&o.team===0&&!(o.crew&&o.crew.drive)){o.snd.stop();o.snd=null}if(o.crew&&r.type==='jeep')jeepCrewOff(o);
  P.ride=null;P.x=ex;P.z=ez;G.pushOut(P,.32,P.y);P.y=G.floorAt(P.x,P.z,(o.y||P.y)+2);P.ground=P.y;P.eye=1.66;P.vx=P.vz=P.vy=0;P.state='ready';P.stance=0;P.ads=0;G.gunMark=null;AU.mech('out');
  if(G.vm)G.vm.visible=true}
G.exitRide=exitRide;
function nearest(){let best=null,bd=2.4;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
  const test=(x,z,r,o,type,verb)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)-r;if(d<bd&&(d<.8||(dx*fx+dz*fz)/Math.max(.01,Math.hypot(dx,dz))>.2)){bd=d;best={o,type,verb}}};
  for(const e of G.emps){if(e.jeep)continue;const s=seatPos(e);test(s.x,s.z,0,e,'emp',`man the ${e.name.toLowerCase()}`)}
  for(const h of G.horses)test(h.x,h.z,.7,h,'horse','mount the horse');
  for(const v of G.vehicles)if(v.alive&&v.team===0&&v.crew){for(const k of['drive','pass','gun']){const d=jeepDoor(v,k);const b0=best;test(d.x,d.z,.2,v,'jeep',JVERB[k]);if(best!==b0&&best)best.seat=k}}
  for(const v of G.vehicles)if(v.alive&&v.team===0&&!v.crew)test(v.x,v.z,Math.min(v.hw,v.hl)+.6,v,v.type,v.light?'climb into the '+v.name.toLowerCase():v.type==='tank'?'climb into the '+(v.kind==='ww1'?'landship':'tank'):'drive the jeep');
  return best}
G.interact=function(){if(!P.alive)return false;if(P.seatV){jeepLeave();return true}if(P.ride){if(!P.ride.obj.locked)exitRide();return true}const n=nearest();if(!n)return false;return G.board(n)};
G.board=n=>board(n);G.jeepDoor=jeepDoor;
function board(n){if(!P.alive||P.ride||P.seatV)return false;
  if(n.seat){jeepTake(n.o,n.seat);return true}
  P.ride={type:n.type,obj:n.o,hud:n.o.hud||null};P.state='ready';P.ads=0;P.stance=0;P.lean=0;
  if(n.type==='emp'){const e=n.o;e.rel=0;P.yaw=e.yawP;P.pitch=0;AU.mech('in')}
  else if(n.type==='horse'){AU.neigh(n.o.x,n.o.y+2,n.o.z);n.o.spd=0;n.o.rt=0;n.o.jl=1}
  else{if(!n.o.snd)n.o.snd=AU.loop(n.o.light?'truck':n.o.type==='tank'?'tank':'jeep');AU.mech('in')}
  return true};
function regen(dt){P.hurtT+=dt;const hd=G.diff&&G.diff.hard;if(P.hurtT>(hd?4.5:3)&&P.hp<100)P.hp=Math.min(hd?60:100,P.hp+(hd?9:18)*dt);P.supp=Math.max(0,(P.supp||0)-dt*.35)}
function camShake(){return(Math.random()-.5)*.004}
G.rideUpdate=function(dt){const r=P.ride,o=r.obj;
  if(r.type==='horse')return horseRide(o,dt);
  regen(dt);if(r.type==='emp')empRide(o,dt);else if(r.type==='jeep')jeepRide(o,dt);else tankRide(o,dt);
  G.mouse.dx=G.mouse.dy=0;G.mouse.pressed=false;return true};
/* riding. Space gathers the horse and she leaps: hindquarters drive, forelegs fold, she arcs over, reaches down and lands on the
   forelegs first. How high and how far depends on the pace you bring to it: a hop from a standstill, about nine metres at the gallop. */
const HG=14,HPIV=1.35;
function horseFloor(h){const base=G.H(h.x,h.z),f=G.floorAt(h.x,h.z,h.y-.3);if(f<=base+.05)return base;
  const c=G.blocked(h.x,h.z,.01);return c&&Math.min(c.x1-c.x0,c.z1-c.z0)<1.6?base:f}   // she clears a fence, she doesn't perch on it
function horseLaunch(h){const run=clamp(h.spd/10.5,0,1);h.vy=h.v0=4.6+run*1.5;h.spd=Math.max(h.spd+.6,2.8);h.air=1;h.at=0;h.leap=1;h.locked=true;h.leaps=(h.leaps||0)+1;
  AU.hoof(h.x,h.y,h.z,true);AU.hoof(h.x,h.y,h.z,true);horseDust(h,3)}
function horseDust(h,n){for(let i=0;i<n;i++)G.smoke(h.x+rand(-.5,.5),h.y+.1,h.z+rand(-.5,.5),{s:.5,s1:1.8,life:1.4,a:.3,c:.6,vy:.4})}
// airborne: gravity, and the far side of whatever you jumped
function horseFly(h,dt){h.at+=dt;h.vy-=HG*dt;h.y+=h.vy*dt;const f=horseFloor(h);
  if(h.vy<=0&&h.y<=f){const v=-h.vy;h.y=f;h.vy=0;h.air=0;h.locked=false;h.land=1;h.lk=h.leap?Math.min(1,v/6):Math.min(.6,v/9);h.jcd=.18;h.bl=h.leap?1:0;h.leap=0;
    AU.hoof(h.x,h.y,h.z,true);setTimeout(()=>AU.hoof(h.x,h.y,h.z,true),90);horseDust(h,4);return true}return false}
// the leap itself, posed from how far through the arc she is (k: 0 leaving the ground, 1 touching down)
function leapPose(h,dt){const vk=clamp(h.vy/(h.v0||5),-1,1),k=(1-vk)/2,e=Math.min(1,dt*18),mid=1-Math.abs(vk);
  const set=(o,x)=>{o.rotation.x+=(x-o.rotation.x)*e};
  h.legs.forEach((l,i)=>{const o=(i%2?.08:-.08);
    if(l.front){set(l.hip,(k<.5?lerp(-.75,-1.1,k*2):lerp(-1.1,-.4,(k-.5)*2))+o);set(l.knee,k<.5?lerp(1.5,1.8,k*2):lerp(1.8,.08,(k-.5)*2))}
    else{set(l.hip,(k<.5?lerp(.9,.5,k*2):lerp(.5,.1,(k-.5)*2))+o);set(l.knee,k<.5?lerp(.1,1.15,k*2):lerp(1.15,.6,(k-.5)*2))}});
  set(h.neck,-1.12+mid*.34);const pw=.3+.14*clamp(h.spd/10.5,0,1);h.pit=lerp(h.pit||0,-pw*vk,Math.min(1,dt*14));horsePitch(h)}
function horsePitch(h){const p=h.pit||0;h.body.rotation.x=p;h.body.position.y=HPIV*(1-Math.cos(p));h.body.position.z=-HPIV*Math.sin(p)}
// after landing: the legs flow out of the leap into the stride, and she sinks on her forehand as she takes the weight
function horseSettle(h,dt,from){if(h.bl>0){h.bl=Math.max(0,h.bl-dt*5.5);const k=h.bl*h.bl;h.legs.forEach((l,i)=>{l.hip.rotation.x=lerp(l.hip.rotation.x,from[i][0],k);l.knee.rotation.x=lerp(l.knee.rotation.x,from[i][1],k)})}
  h.body.position.z=0;h.pit=0;if(h.land>0){h.land=Math.max(0,h.land-dt*3.2);const q=Math.sin(h.land*PI)*(h.lk||1);h.body.position.y-=q*.13;h.body.rotation.x+=q*.1;h.neck.rotation.x+=q*.16}
  if(h.gath>0){const q=Math.sin(PI*(1-h.gath/.11));h.body.position.y-=q*.08;h.body.rotation.x-=q*.1;h.neck.rotation.x-=q*.12}}
function horseRide(h,dt){const k=G.keys,thr=(k.KeyW?1:0)-(k.KeyS?1:0),gal=(k.ShiftLeft||k.ShiftRight)&&thr>0;h.rt=(h.rt||0)+dt;h.jcd=Math.max(0,(h.jcd||0)-dt);
  const tgt=thr>0?(gal?10.5:3.8):thr<0?-1.6:0;if(!h.air)h.spd+=(tgt-h.spd)*Math.min(1,dt*(tgt>h.spd?1.2:2.4));
  const turn=(k.KeyA?1:0)-(k.KeyD?1:0),tk=h.air?.2:1;h.yaw+=turn*dt*1.9*tk;if(thr>0&&!turn){const want=P.yaw+PI;h.yaw+=clamp(ad(h.yaw,want),-1.1*dt*tk,1.1*dt*tk)}
  if(k.Space){if(!h.jl&&!h.air&&!h.jcd&&!(h.gath>0)&&h.spd>-.8){h.gath=.11;h.jl=1}}else h.jl=0;
  if(h.gath>0&&!h.air){h.gath-=dt;if(h.gath<=0){h.gath=0;horseLaunch(h)}}
  let inWire=false;if(!h.air)for(const w of G.wire)if(h.x>w.x0&&h.x<w.x1&&h.z>w.z0&&h.z<w.z1){inWire=true;break}if(inWire)h.spd=Math.min(h.spd,1.2);
  const fx=Math.sin(h.yaw),fz=Math.cos(h.yaw),nx=h.x+fx*h.spd*dt,nz=h.z+fz*h.spd*dt,lift=h.air?.35:0;   // hooves tucked up under her
  if(G.floorAt(nx,nz,h.y+.6)>h.y+.7+lift){h.spd*=h.air?-.1:-.2}else{h.x=nx;h.z=nz}G.pushOut(h,.6,h.y+lift);
  if(h.air){if(horseFly(h,dt))G.shake&&G.shake(.1)}
  else{const f=G.floorAt(h.x,h.z,h.y+.6);if(f<h.y-.65){h.air=1;h.at=0;h.leap=0;h.vy=0;h.v0=5;h.locked=true}else h.y=f}
  const hf=G.H(h.x+fx,h.z+fz),hb=G.H(h.x-fx,h.z-fz);h.g.rotation.order='YXZ';h.g.position.set(h.x,h.y,h.z);
  h.slope=h.air?lerp(h.slope||0,0,Math.min(1,dt*6)):lerp(h.slope||0,-Math.atan2(hf-hb,2),Math.min(1,dt*14));h.g.rotation.set(h.slope,h.yaw,0);
  if(h.air)leapPose(h,dt);else{const from=h.bl>0?h.legs.map(l=>[l.hip.rotation.x,l.knee.rotation.x]):null;animHorse(h,dt,h.spd,h.x,h.y,h.z);horseSettle(h,dt,from)}
  if(h.spd>6)for(const u of G.units){if(!u.alive||u.team!==1)continue;if(h.y-u.y>1)continue;const dx=u.x-h.x,dz=u.z-h.z;if(Math.hypot(dx,dz)<1.4&&dx*fx+dz*fz>0)G.hitUnit(u,90,'torso',new V3(fx,0,fz),G.PT,true)}
  P.x=h.x-fx*.1;P.z=h.z-fz*.1;P.y=h.y;P.ground=P.y;P.vy=0;P.eye=2.5+h.body.position.y;P.vx=fx*h.spd;P.vz=fz*h.spd;P.moving=Math.abs(h.spd)>.5;P.sprint=false;P.stance=0;P.lean=0;if(!h.air)P.bob+=dt*Math.abs(h.spd)*.6;
  return false}
// a horse left in mid-air (her rider was shot off her) still comes down
function horseIdle(h,dt){if(h.air){horseFly(h,dt);h.g.position.set(h.x,h.y,h.z);leapPose(h,dt);if(h.air)return}const from=h.bl>0?h.legs.map(l=>[l.hip.rotation.x,l.knee.rotation.x]):null;animHorse(h,dt,0);horseSettle(h,dt,from)}
function empRide(e,dt){const C=e.cfg,Mo=G.mouse;if(e.mount){e.g.updateWorldMatrix(true,false);const p=e.g.getWorldPosition(new V3()),q=e.g.getWorldQuaternion(_q),f=new V3(0,0,1).applyQuaternion(q);e.x=p.x;e.y=p.y;e.z=p.z;const ny=Math.atan2(f.x,f.z)+PI;if(e.lastY!=null)P.yaw+=ad(e.lastY,ny);e.lastY=ny;e.yawP=ny}let rel=clamp(ad(e.yawP,P.yaw),-C.arc,C.arc);P.yaw=e.yawP+rel;P.pitch=clamp(P.pitch,C.pmin,C.pmax);e.rel=rel;
  e.pivot.rotation.y=rel;e.elev.rotation.x=-P.pitch;e.kick=Math.max(0,e.kick-dt*3.5);e.elev.position.z=(e.elev.userData.z0!=null?e.elev.userData.z0:(e.elev.userData.z0=e.elev.position.z))-e.kick*.18;
  const s=seatPos(e);P.x=s.x;P.z=s.z;P.y=e.mount?e.y:G.H(s.x,s.z);P.ground=P.y;P.eye=e.y+e.eyeH-P.y;P.vx=P.vz=0;P.moving=false;
  if(e.rl>0){e.rl-=dt;if(e.rl<=0){const n=Math.min(C.mag-e.mag,e.res);e.mag+=n;e.res-=n;AU.mech(C.proj==='bullet'?'bolt':'ram')}}
  else if(e.mag===0&&e.res>0){e.rl=C.rl;AU.mech('out')}
  if(G.keys.KeyR&&e.rl<=0&&e.mag<C.mag&&e.res>0&&C.mag>1){e.rl=C.rl;AU.mech('out')}
  e.cd-=dt;const want=C.auto?Mo.l:Mo.pressed;if(e.spin){e.spinV=lerp(e.spinV,want&&e.mag>0?24:0,Math.min(1,dt*5));e.spin.rotation.z+=e.spinV*dt}
  if(want&&e.cd<=0&&e.mag>0&&e.rl<=0&&(!e.spin||e.spinV>12))fireEmp(e);
  const fov=72*(G.set.fov/75),z=Mo.r?(C.proj==='bullet'?42:32):fov;G.cam.fov+=(z-G.cam.fov)*Math.min(1,dt*10);G.cam.updateProjectionMatrix();
  G.cam.position.set(P.x,P.y+P.eye,P.z);G.cam.rotation.set(P.pitch+e.kick*.06+camShake()*e.kick,P.yaw,0);if(e.elev.userData.dg){e.elev.updateWorldMatrix(true,false);G.cam.position.copy(e.elev.localToWorld(new V3(0,.12,-.8)))}AU.listener(P.x,P.y+P.eye,P.z,P.yaw);gunHands(e,dt)}
const BELT=new THREE.CatmullRomCurve3([new V3(.15,-.04,-.1),new V3(.13,.02,-.1),new V3(.09,.035,-.1),new V3(.045,.02,-.1)]);
function gunHands(e,dt){const MG=['hmg','doorgun','waist','lewis'];if(!MG.includes(e.type)||!G.fpHand)return;const el=e.elev;
  if(!e.hands){const era=G.war.era,sl=M(era>=5?0x4f5338:NMLDATA.ERAS[era].uni[0],{map:A.tex.fabric,r:.95}),gl=era>=5?M(0x3a3a2c,{r:.85,map:A.tex.fabric}):G.fpSkin(),cf=M(era>=5?0x45482f:0x6a5a3a,{map:A.tex.fabric,r:.95});
    const H=grp();el.add(H);const seg=(r0,r1,m)=>{const g=new THREE.CylinderGeometry(r1,r0,1,14,3);g.translate(0,.5,0);const o=new THREE.Mesh(g,m);H.add(o);return o};
    const mk=sd=>({h:G.fpHand(gl,cf,sd>0?'r':'l'),f:seg(.05,.038,sl),u:seg(.058,.05,sl),sd});
    e.hands={H,L:mk(1),R:mk(-1)};H.add(e.hands.L.h,e.hands.R.h);e.hands.L.h.scale.setScalar(.85);e.hands.R.h.scale.setScalar(.85);
    H.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}})}
  const Hs=e.hands;Hs.H.visible=!(G.vr&&G.vr.on&&G.vr.on());const dg=el.userData.dg,k=e.rl>0?1-e.rl/e.cfg.rl:0,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  const shake=e.kick*.006,gz=dg?-.44:-.36,gy=dg?-.045:-.02;
  for(const A_ of[Hs.L,Hs.R]){const sd=A_.sd;let W=new V3(sd*.075,gy+(Math.random()-.5)*shake,gz-.055+(Math.random()-.5)*shake);let c=1;
    if(sd>0&&e.rl>0&&dg){const cvT=new V3(.0,.11,-.1),can=new V3(.17,.0,-.16),tray=new V3(.06,.07,-.12),g0=W.clone();
      const K=[[0,g0],[.08,cvT],[.18,cvT],[.32,can],[.42,can],[.56,tray],[.66,tray],[.74,cvT],[.82,cvT],[.92,g0],[1,g0]];let i=0;while(i<K.length-2&&k>K[i+1][0])i++;W=K[i][1].clone().lerp(K[i+1][1],ss(K[i][0],K[i+1][0],k));c=k>.32&&k<.66?.6:.3}
    if(sd>0&&e.rl>0&&!dg){W.add(new V3(0,.1*Math.sin(k*PI),.1*Math.sin(k*PI)));c=.4}
    const E=dg?new V3(sd*.2,-.25,-.74):new V3(sd*.24,-.24,-.7),S=dg?new V3(sd*.2,-.04,-1.02):new V3(sd*.22,.06,-.95);
    const pl=(o,a,b)=>{o.position.copy(a);const d=b.clone().sub(a);o.scale.set(1,d.length(),1);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize())};
    A_.u.visible=!dg;pl(A_.u,S,E);pl(A_.f,E,W);
    const fw=new V3(0,-.12,1).normalize(),inw=new V3(-sd,0,0),y=fw.clone().negate(),x=new V3().crossVectors(y,inw);
    A_.h.position.copy(W);A_.h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,inw));G.fpCurl(A_.h,c)}
  if(dg){const open=e.rl>0?Math.min(ss(.08,.18,k),1-ss(.74,.82,k)):0;dg.cover.rotation.x=-.85*open;
    dg.belt.visible=e.mag>0||(e.rl>0&&k>.56);const n=dg.bp.length;
    dg.bp.forEach((r,i)=>{const t=clamp((i+(e.beltPh||0)%1)/n,0,1);r.position.copy(BELT.getPoint(t));r.visible=!(i<3&&e.mag<3-i)})}}
function fireEmp(e){const C=e.cfg;e.mag--;e.beltPh=(e.beltPh||0)+.5;e.cd=C.rate||.3;G.stats.shots++;
  const cd=new V3(0,0,-1).applyQuaternion(G.cam.quaternion),aim=G.cam.position.clone().addScaledVector(cd,300);
  const mz=e.muzzle.getWorldPosition(new V3()),d=aim.sub(mz).normalize();d.x+=(Math.random()-.5)*2*C.spread;d.y+=(Math.random()-.5)*2*C.spread;d.z+=(Math.random()-.5)*2*C.spread;d.normalize();
  const b={x:mz.x,y:mz.y,z:mz.z,dx:d.x,dy:d.y,dz:d.z,speed:C.speed,team:0,owner:G.PT,dmg:C.dmg||200};
  if(C.proj==='jav'){G.fireBullet(Object.assign(b,{kind:'jav',pierce:C.pierce}));AU.twang();AU.mech('string');e.kick=.4;G.shake(.08)}
  else if(C.proj==='ball'){const m=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),M(0x1a1a1a,{m:.7,r:.4}));G.fireBullet(Object.assign(b,{kind:'ball',meshObj:m,pierce:C.pierce,bounce:C.bounce}));bigShot(e,mz,d,1.3)}
  else if(C.proj==='he'){G.fireBullet(Object.assign(b,{kind:'shell',ex:C.ex,exd:C.exd,ap:C.ap,big:C.big,tracer:true}));bigShot(e,mz,d,C.big)}
  else if(C.proj==='mortar'){// indirect fire: find where you are looking on the ground, then lob the bomb on a high arc to land there
    const hit=G.ray(G.cam.position,cd,900);const T=hit?hit.p:G.cam.position.clone().addScaledVector(cd,400);const dx=T.x-mz.x,dz=T.z-mz.z,R=Math.max(8,Math.hypot(dx,dz)),dh=T.y-mz.y,v=C.speed,g=9.8;
    const th=1.05,den=2*Math.cos(th)**2*(R*Math.tan(th)-dh),sp=den>0?Math.min(v*1.2,Math.sqrt(g*R*R/den)):v;b.speed=sp;const hd=new V3(dx/R,0,dz/R);
    const jit=(Math.random()-.5)*C.spread;const dd=new V3(hd.x*Math.cos(th),Math.sin(th),hd.z*Math.cos(th));dd.x+=jit;dd.z+=jit*.7;dd.normalize();
    const bm=new THREE.Group(),bb=new THREE.Mesh(new THREE.CylinderGeometry(.045,.03,.32,8),M(0x4a5038,{m:.3,r:.6}));bb.rotation.x=PI/2;bm.add(bb);
    G.fireBullet(Object.assign(b,{dx:dd.x,dy:dd.y,dz:dd.z,kind:'shell',ex:C.ex,exd:C.exd,ap:C.ap,big:C.big,meshObj:bm}));G.muzzle&&G.muzzle(mz,dd,'he');G.smoke&&G.smoke(mz.x,mz.y,mz.z,{s:.6,s1:2.4,life:2.2,a:.5,c:.8,vy:1});
    AU.cannon&&AU.cannon(mz.x,mz.y,mz.z,.5);e.kick=.6;G.shake&&G.shake(.15);G.banner&&!e.told&&(e.told=1,G.banner('Mortar','Look at the spot you want to hit and fire. The bomb arcs up and drops on it. Range '+Math.round(R)+' m.'));e.lastR=R}
  else{G.fireBullet(Object.assign(b,{kind:C.kind,tracer:C.tracer?e.mag%C.tracer===0:Math.random()<.2}));G.muzzle(mz,d,C.kind);AU.gun(C.kind==='mg'?'mg':'semi',mz.x,mz.y,mz.z,false);G.flashLight(mz.x,mz.y,mz.z,6,.05);e.kick=Math.min(1,e.kick+.25);G.shake(.03);
    if(Math.random()<.7)G.casings.push({x:mz.x,y:mz.y-.1,z:mz.z,vx:rand(-1.5,1.5),vy:rand(1,2.4),vz:rand(-1.5,1.5),rx:0,ry:rand(0,6),wr:rand(10,20),t:0})}}
function bigShot(e,mz,d,big){G.muzzle(mz,d,'musket',true);AU.cannon(mz.x,mz.y,mz.z,big);G.flashLight(mz.x,mz.y,mz.z,26,.12);if(e)e.kick=1;G.shake(.32*big);
  for(let i=0;i<(G.war.era<=3?14:6);i++)G.smoke(mz.x+d.x*i*.5,mz.y+d.y*i*.5,mz.z+d.z*i*.5,{s:1.5+i*.15,s1:4,life:G.war.era<=3?9:4,a:.6,c:.82,vx:d.x*(6-i*.4),vz:d.z*(6-i*.4),vy:.3})}
function driveCam(v,local,limit){const w=v.g.localToWorld(local.clone());G.cam.position.set(w.x,w.y,w.z);
  const base=v.yaw+PI;let rel=clamp(ad(base,P.yaw),-limit,limit);P.yaw=base+rel;P.pitch=clamp(P.pitch,-.7,.6);
  G.cam.rotation.set(P.pitch-(v.pitch||0)*Math.cos(rel)+camShake()*Math.min(1,Math.abs(v.spd)/6),P.yaw,(v.roll||0)*Math.cos(rel));
  P.x=v.x;P.z=v.z;P.y=v.y;P.ground=P.y;P.eye=w.y-v.y;P.vx=Math.sin(v.yaw)*v.spd;P.vz=Math.cos(v.yaw)*v.spd;P.moving=Math.abs(v.spd)>.5;
  const fov=72*(G.set.fov/75);G.cam.fov+=(fov-G.cam.fov)*Math.min(1,.2);G.cam.updateProjectionMatrix();AU.listener(w.x,w.y,w.z,P.yaw)}
function moveVeh(v,dt,r){const fx=Math.sin(v.yaw),fz=Math.cos(v.yaw),nx=v.x+fx*v.spd*dt,nz=v.z+fz*v.spd*dt;
  const ox=v.x,oz=v.z;v.x=nx;v.z=nz;G.pushOut(v,r,(v.y||0)+.3);const blocked=Math.hypot(v.x-nx,v.z-nz)>.02;
  if(Math.abs(v.x)>185||Math.abs(v.z)>185){v.x=ox;v.z=oz;v.spd=0}
  return blocked}
function jeepRide(v,dt){const k=G.keys,VD=G.vrDrive,thr=VD?VD.thr:(k.KeyW?1:0)-(k.KeyS?1:0),st=(k.KeyA?1:0)-(k.KeyD?1:0);if(VD&&VD.steer!=null)v.steer=clamp(VD.steer,-.5,.5);else v.steer=lerp(v.steer,st*.5,Math.min(1,dt*4));
  if(thr>0)v.spd=Math.min(17,v.spd+(v.spd<0?14:6.5)*dt*thr);else if(thr<0)v.spd=Math.max(-5,v.spd-(v.spd>0?14:4)*dt*-thr);else v.spd*=1-Math.min(1,dt*.7);
  const pyaw=v.yaw;v.yaw+=v.spd/2.4*Math.tan(v.steer)*dt;P.yaw+=v.yaw-pyaw;
  if(moveVeh(v,dt,1.25)&&Math.abs(v.spd)>3){G.shake(Math.min(.6,Math.abs(v.spd)/20));AU.metal(v.x,v.y+1,v.z);G.hitVehicle(v,Math.abs(v.spd)*3,'crash');v.spd*=-.25}
  align(v,dt);v.wheels.forEach(w=>w.rotation.x+=v.spd*dt/.38);crush(v,dt);
  if(v.snd)v.snd.set(v.x,v.y+1,v.z,Math.min(1,Math.abs(v.spd)/15),1);jeepCab(v,dt);driveCam(v,new V3(.33,1.88,-.08),2.3)}
// the wheel turns about three times the road-wheel angle; both hands stay on the rim at ten-to-two, arms back to the shoulders
function jeepCab(v,dt){if(!v.sw)return;const ang=-v.steer*2.4;v.sw.rotation.z=ang;if(v.ndl)v.ndl.rotation.z=-(-2.2+Math.min(1,Math.abs(v.spd)/22)*4.4);
  if(!v.hands&&G.fpHand){const era=G.war.era,sl=M(era>=5?0x4f5338:NMLDATA.ERAS[era].uni[0],{map:A.tex.fabric,r:.95}),gl=era>=6?M(0x3a3a2c,{r:.85,map:A.tex.fabric}):G.fpSkin(),cf=M(era>=5?0x45482f:0x6a5a3a,{map:A.tex.fabric,r:.95});
    const H=grp();v.g.add(H);const seg=(r0,r1,m)=>{const g=new THREE.CylinderGeometry(r1,r0,1,14,3,true);g.translate(0,.5,0);const o=new THREE.Mesh(g,m);H.add(o);return o};
    const mk=sd=>({h:G.fpHand(gl,cf,sd>0?'l':'r'),f:seg(.05,.038,sl),u:seg(.058,.05,sl),sd});v.hands={H,L:mk(-1),R:mk(1)};H.add(v.hands.L.h,v.hands.R.h);v.hands.L.h.scale.setScalar(.8);v.hands.R.h.scale.setScalar(.8);
    H.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}})}
  const Hs=v.hands;if(!Hs)return;if(G.vr&&G.vr.on&&G.vr.on()){Hs.H.visible=false;return}Hs.H.visible=true;v.handT=G.time;v.g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(v.g.matrixWorld).invert();
  const pl=(o,a,b)=>{o.position.copy(a);const d=b.clone().sub(a);o.scale.set(1,d.length(),1);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize())};
  const ctr=v.swG.localToWorld(new V3()).applyMatrix4(inv),axis=new V3(0,0,1).applyQuaternion(v.swG.quaternion).normalize();
  // the hands turn with the wheel up to about 35 degrees, then slide on the rim (push-pull steering), so neither comes up into your face
  const ha=clamp(ang,-.3,.3)-ang;
  for(const A_ of[Hs.L,Hs.R]){const sd=A_.sd,a=sd*1.05+ha,r=.19;
    const W=v.sw.localToWorld(new V3(Math.sin(a)*r,Math.cos(a)*r,0)).applyMatrix4(inv);
    const S=new V3(.33+sd*.21,1.6,-.25),E=S.clone().lerp(W,.5).add(new V3(sd*.1,-.16,-.02));pl(A_.u,S,E);
    // the hand wraps the rim: fingers run around it toward the centre-front, palm on the rim, forearm into the wrist
    // knuckles toward you, fingers reaching over the rim and curling round behind it, palm against the rim facing the hub
    const toC=ctr.clone().sub(W).normalize(),away=axis.clone();if(away.z<0)away.negate();
    const fing=away.clone().multiplyScalar(.8).addScaledVector(toC,.35).normalize(),palm=toC.clone().addScaledVector(fing,-toC.dot(fing)).normalize(),wr=W.clone().addScaledVector(fing,-.075).addScaledVector(toC,-.03);
    pl(A_.f,E,wr.clone().addScaledVector(fing,-.02));const yl=fing.clone().negate(),xl=new V3().crossVectors(yl,palm);
    A_.h.position.copy(wr);A_.h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xl,yl,palm));G.fpCurl(A_.h,.85)}}
function tankRide(v,dt){const k=G.keys,Mo=G.mouse,VD=G.vrDrive,thr=VD?VD.thr:(k.KeyW?1:0)-(k.KeyS?1:0),st=VD?VD.st:(k.KeyA?1:0)-(k.KeyD?1:0),mx=v.light?12:v.kind==='modern'?11:v.kind==='ww1'?2.2:8;
  if(thr>.05)v.spd=Math.min(mx*Math.min(1,thr*1.15),v.spd+3*dt*Math.min(1,thr*1.5));else if(thr<-.05)v.spd=Math.max(-3,v.spd-4*dt*Math.min(1,-thr*1.5));else v.spd*=1-Math.min(1,dt*1.5);
  v.yaw+=st*dt*(.75-Math.abs(v.spd)/mx*.25);if(moveVeh(v,dt,2.3))v.spd*=.6;align(v,dt);v.wheels.forEach(w=>w.rotation.x+=v.spd*dt/.34);crush(v,dt);
  v.kick=Math.max(0,v.kick-dt*2.5);
  if(v.turret){const want=ad(v.yaw,P.yaw+PI),rate=v.light?2.2:v.kind==='modern'?1.4:.9;v.tr+=clamp(ad(v.tr,want),-rate*dt,rate*dt);v.turret.rotation.y=v.tr;
  v.gp+=clamp(clamp(P.pitch,v.light?-.25:-.12,v.light?.6:.35)-v.gp,-(v.light?1.5:.5)*dt,(v.light?1.5:.5)*dt);v.gun.rotation.x=-v.gp}v.g.updateMatrixWorld(true);
  v.cd-=dt;if(v.cd<=0&&v.cdWas>0)AU.mech('ram');v.cdWas=v.cd;
  let gd,mz;if(v.turret){gd=new V3(0,0,1).applyQuaternion(v.gun.getWorldQuaternion(_q));mz=v.muzzle.getWorldPosition(new V3())}
  else{gd=new V3(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch));const lx=gd.x*Math.cos(v.yaw)-gd.z*Math.sin(v.yaw);mz=(lx>=0||!v.muzzle2?v.muzzle:v.muzzle2).getWorldPosition(new V3())}
  const canFire=!!v.turret||Math.abs(ad(v.yaw,Math.atan2(gd.x,gd.z)))<1.45;
  if(!v.light&&canFire&&Mo.pressed&&v.cd<=0&&v.shells>0){v.shells--;v.cd=v.kind==='modern'?3.6:4.6;G.stats.shots++;const d=gd.clone();d.x+=(Math.random()-.5)*.003;d.y+=(Math.random()-.5)*.003;d.normalize();
    G.fireBullet({x:mz.x,y:mz.y,z:mz.z,dx:d.x,dy:d.y,dz:d.z,speed:v.shellSpd,team:0,owner:G.PT,dmg:220,kind:'shell',ex:6,exd:210,ap:v.ap,big:1,tracer:true});bigShot(null,mz,d,1.1);v.kick=1;
    for(let i=0;i<10;i++){const a=i/10*PI*2;G.smoke(v.x+Math.sin(a)*3,v.y+.3,v.z+Math.cos(a)*3,{s:1.4,s1:3,life:3,a:.4,c:.7,vx:Math.sin(a)*3,vz:Math.cos(a)*3,vy:.2})}}
  v.mgT-=dt;if((v.light?Mo.l:k.Space)&&canFire&&v.mgT<=0&&v.coaxA>0){v.mgT=.09;v.coaxA--;const cp=v.coax.getWorldPosition(new V3()),d=gd.clone();d.x+=(Math.random()-.5)*.018;d.y+=(Math.random()-.5)*.014;d.z+=(Math.random()-.5)*.018;d.normalize();
    G.fireBullet({x:cp.x,y:cp.y,z:cp.z,dx:d.x,dy:d.y,dz:d.z,speed:800,team:0,owner:G.PT,dmg:40,kind:'mg',tracer:v.coaxA%4===0});G.muzzle(cp,d,'mg');AU.gun('mg',cp.x,cp.y,cp.z,false)}
  const ap=mz.clone().addScaledVector(gd,160).project(G.cam);G.gunMark=ap.z<1?{x:(ap.x*.5+.5)*innerWidth,y:(-ap.y*.5+.5)*innerHeight}:null;
  if(v.snd)v.snd.set(v.x,v.y+1,v.z,Math.min(1,Math.abs(v.spd)/mx+.15),1);
  if(Mo.r&&v.gun){const cp=v.gun.localToWorld(new V3(.3,.3,.2));G.cam.position.copy(cp);const gyw=Math.atan2(-gd.x,-gd.z);P.pitch=clamp(P.pitch,-.12,.35);G.cam.rotation.set(Math.asin(clamp(gd.y,-1,1)),gyw,0);G.cam.fov+=(22-G.cam.fov)*Math.min(1,dt*10);G.cam.updateProjectionMatrix();
    P.x=v.x;P.z=v.z;P.y=v.y;P.ground=v.y;P.eye=cp.y-v.y;AU.listener(cp.x,cp.y,cp.z,gyw)}
  else{const w=v.turret?v.turret.localToWorld(new V3(v.light?0:.45,v.light?1.0:v.kind==='modern'?1.55:1.6,v.light?-.55:-.42)):v.g.localToWorld(new V3(0,3.2,1.2));G.cam.position.copy(w);P.pitch=clamp(P.pitch,-.6,.6);G.cam.rotation.set(P.pitch+camShake()*Math.min(1,Math.abs(v.spd)/4)+v.kick*.03,P.yaw,0);
    const fov=72*(G.set.fov/75);G.cam.fov+=(fov-G.cam.fov)*Math.min(1,dt*10);G.cam.updateProjectionMatrix();P.x=v.x;P.z=v.z;P.y=v.y;P.ground=v.y;P.eye=w.y-v.y;AU.listener(w.x,w.y,w.z,P.yaw)}
  P.moving=Math.abs(v.spd)>.5}
function crush(v,dt){const c=Math.cos(v.yaw),s=Math.sin(v.yaw),ex=v.hw+.35,ez=v.hl+.35,mine=P.ride&&P.ride.obj===v;
  for(const u of G.units){if(!u.alive)continue;const dx=u.x-v.x,dz=u.z-v.z;if(Math.abs(dx)>ez+1||Math.abs(dz)>ez+1)continue;const lx=dx*c-dz*s,lz=dx*s+dz*c;
    if(Math.abs(lx)<ex&&Math.abs(lz)<ez){if(Math.abs(v.spd)>1.5&&u.team!==v.team&&lz*v.spd>0){G.hitUnit(u,500,'torso',new V3(s,0,c),mine?G.PT:v,true);continue}
      let nlx=lx,nlz=lz;if(ex-Math.abs(lx)<ez-Math.abs(lz))nlx=(lx<0?-1:1)*ex;else nlz=(lz<0?-1:1)*ez;u.x=v.x+nlx*c+nlz*s;u.z=v.z-nlx*s+nlz*c}}
  if(P.alive&&(!P.ride||P.ride.type==='horse')&&P.seatV!==v){const dx=P.x-v.x,dz=P.z-v.z,lx=dx*c-dz*s,lz=dx*s+dz*c;
    if(Math.abs(lx)<ex&&Math.abs(lz)<ez){if(Math.abs(v.spd)>1.5&&lz*v.spd>0&&v.team===1&&(G.time-(v.crT||0))>.7){v.crT=G.time;G.hurtPlayer(45,new V3(s,0,c),v,'melee')}
      let nlx=lx,nlz=lz;if(ex-Math.abs(lx)<ez-Math.abs(lz))nlx=(lx<0?-1:1)*ex;else nlz=(lz<0?-1:1)*ez;P.x=v.x+nlx*c+nlz*s;P.z=v.z-nlx*s+nlz*c}}}

/* ================= enemy armour ================= */
function pickTarget(v,from){const c=[];if(P.alive)c.push({isP:true,x:P.x,y:P.y+(P.ride&&P.ride.type!=='horse'?Math.min(2,P.eye):P.prone>.5?.3:P.eye-.35),z:P.z,veh:P.ride&&G.vehicles.includes(P.ride.obj)});
  for(const u of G.units)if(u.alive&&u.team===0)c.push({u,x:u.x,y:u.y+1.2,z:u.z});for(const o of G.vehicles)if(o.alive&&o.team===0&&!(P.ride&&P.ride.obj===o))c.push({veh:true,o,x:o.x,y:o.y+1.2,z:o.z});
  c.forEach(t=>t.d=Math.hypot(t.x-v.x,t.z-v.z)*(t.veh?.7:t.isP?.85:1));c.sort((a,b)=>a.d-b.d);
  for(let i=0;i<Math.min(5,c.length);i++){if(c[i].d>170)break;if(G.los(from.x,from.y,from.z,c[i].x,c[i].y,c[i].z,true))return c[i]}return null}
function aiTank(v,dt){if(!v.alive)return;
  const tgtSpd=v.z<v.stopZ-.5?v.maxSpd:0;v.spd+=(tgtSpd-v.spd)*Math.min(1,dt*.8);
  const fx=Math.sin(v.yaw),fz=Math.cos(v.yaw);let want=Math.atan2(clamp(v.lane-v.x,-6,6)*.15,1);if(G.blocked(v.x+fx*(v.hl+2),v.z+fz*(v.hl+2),2))v.dodge=(v.dodge||0)+dt*.7;else v.dodge=Math.max(0,(v.dodge||0)-dt*.3);
  want+=v.dodge;v.yaw+=clamp(ad(v.yaw,want),-.25*dt,.25*dt);if(moveVeh(v,dt,Math.max(v.hw,v.hl*.7)))v.lane+=rand(-3,3);align(v,dt);v.wheels.forEach(w=>w.rotation.x+=v.spd*dt/.34);crush(v,dt);
  v.kick=Math.max(0,(v.kick||0)-dt*2.5);v.g.updateMatrixWorld(true);
  const tp=v.turret?v.turret.getWorldPosition(new V3()).add(new V3(0,.6,0)):new V3(v.x,v.y+2.4,v.z);
  v.scanT-=dt;if(v.scanT<=0){v.scanT=.7;const t=pickTarget(v,tp);if(t!==v.tgt&&(!t||!v.tgt||t.u!==v.tgt.u||t.isP!==v.tgt.isP))v.settle=G.time;v.tgt=t}
  const t=v.tgt;if(t){if(t.isP){t.x=P.x;t.z=P.z}else if(t.u){if(!t.u.alive){v.tgt=null;return}t.x=t.u.x;t.z=t.u.z;t.y=t.u.y+1.2}else if(t.o&&!t.o.alive){v.tgt=null;return}
    const mz=v.muzzle.getWorldPosition(new V3()),dx=t.x-mz.x,dz=t.z-mz.z,dh=Math.hypot(dx,dz),wy=Math.atan2(dx,dz);let aligned;
    const pit=Math.atan2(t.y-mz.y,dh)+Math.atan(9.8*dh/(2*v.shellSpd*v.shellSpd));
    if(v.turret){const rel=ad(v.yaw,wy);v.tr+=clamp(ad(v.tr,rel),-.6*dt,.6*dt);v.turret.rotation.y=v.tr;v.gp+=clamp(clamp(pit,-.15,.35)-v.gp,-.4*dt,.4*dt);v.gun.rotation.x=-v.gp;aligned=Math.abs(ad(v.tr,rel))<.03}
    else aligned=Math.abs(ad(v.yaw,wy))<1.3;
    v.cd-=dt;if(aligned&&v.cd<=0&&v.shells>0){v.cd=rand(7,10.5)*(t.isP?1.15:1);v.shells--;let d;
      if(v.turret)d=new V3(0,0,1).applyQuaternion(v.gun.getWorldQuaternion(_q));else d=new V3(Math.sin(wy)*Math.cos(pit),Math.sin(pit),Math.cos(wy)*Math.cos(pit));
      const settle=1+2*Math.max(0,1-(G.time-(v.settle||0))/8),sp=.006*G.diff.spread*(t.isP?1.8:1)*settle;d.x+=(Math.random()-.5)*2*sp;d.y+=(Math.random()-.5)*sp;d.z+=(Math.random()-.5)*2*sp;d.normalize();
      const big=v.kind==='ww1'?.6:1;G.fireBullet({x:mz.x,y:mz.y,z:mz.z,dx:d.x,dy:d.y,dz:d.z,speed:v.shellSpd,team:1,owner:v,dmg:150,kind:'shell',ex:v.kind==='ww1'?4:6,exd:v.kind==='ww1'?120:190,ap:v.ap*.8,big,tracer:true});
      bigShot(null,mz,d,big);v.kick=1}
    v.mgT-=dt;if(!t.veh&&dh<100){if(v.burst>0&&v.mgT<=0){v.burst--;v.mgT=.1;const cp=v.coax.getWorldPosition(new V3());const tc=G.chest(t.isP?G.PT:t.u,{});const d=new V3(tc.x-cp.x,tc.y-cp.y,tc.z-cp.z).normalize();const sp=.035*G.diff.spread*(t.isP?1.5:1);
        d.x+=(Math.random()-.5)*2*sp;d.y+=(Math.random()-.5)*sp;d.z+=(Math.random()-.5)*2*sp;d.normalize();G.fireBullet({x:cp.x,y:cp.y,z:cp.z,dx:d.x,dy:d.y,dz:d.z,speed:780,team:1,owner:v,dmg:30,kind:'mg',tracer:Math.random()<.35});G.muzzle(cp,d,'mg');AU.gun('mg',cp.x,cp.y,cp.z,false)}
      else if(v.burst<=0&&v.mgT<=0){v.burst=ri(6,12);v.mgT=rand(1.2,2.4)}}}
  if(v.snd)v.snd.set(v.x,v.y+1,v.z,Math.min(1,v.spd/v.maxSpd*.8+.2),1)}
function armorFor(n){const w=G.war,e=w.era,t=w.tac;if(['guerrilla','horde','phalanx','legion','shieldwall','knights','volley'].includes(t))return null;
  if(e===4&&w.s>=1916)return n===3?[w.s<1925?'ww1':'light',1]:n===2&&w.s>=1918?['armoredcar',1]:null;if(e===5)return n===1?['halftrack',1]:n===2?['ww2',1]:n===3?['ww2',2]:null;if(e===6)return n===1?['apc',1]:n===2?['modern',1]:n===3?['modern',2]:null;return null}
const LIGHT={armoredcar:1,halftrack:1,apc:1};
const _sw=G.startWave;G.startWave=function(n){_sw(n);const a=armorFor(n);if(!a)return;
  for(let i=0;i<a[1];i++){const x=(i?1:-1)*rand(10,30)+rand(-6,6);const tr=G.L().trenches[0];const sz=tr?G.trenchZ(tr,x)-(a[0]==='ww1'?7:12):rand(-4,12);
    const v=LIGHT[a[0]]?addLight(x,-108-i*14,0,a[0],1,{stopZ:sz+4}):addTank(x,-108-i*14,0,a[0],1,{stopZ:sz});v.cd=rand(4,7)}
  G.banner&&setTimeout(()=>G.banner(LIGHT[a[0]]?'Enemy '+{armoredcar:'armoured car',halftrack:'halftrack',apc:'APC'}[a[0]]:a[1]>1?'Enemy armour':'Enemy tank',LIGHT[a[0]]?'A lightly armoured vehicle with a machine gun. Grenades or heavy weapons will stop it.':G.war.era===4?'A landship is crawling toward the wire. Use the field gun or grenades.':'Armour advancing. Use the anti-tank gun, grenades, or a tank of your own.'),2500)};
const _el=G.enemiesLeft;G.enemiesLeft=()=>_el()+G.vehicles.filter(v=>v.team===1&&v.alive).length;

/* ================= aircraft ================= */
function spawnAir(){const w=G.war,e=w.era;let type,team=Math.random()<.5?0:1,strafe=false;
  if(e===4)type='biplane',strafe=team===1&&Math.random()<.3;else if(e===5)type='fighter',strafe=team===1&&Math.random()<.6;
  else{type=Math.random()<.5?'heli':'jet';team=0;if(w.tac!=='guerrilla'&&Math.random()<.4){team=1;type='jet';strafe=Math.random()<.5}}
  if(!(G.battle.wave>=1))strafe=false;
  const m=plane(type),spd={biplane:42,fighter:115,jet:230,heli:48}[type];let a,b;
  if(strafe){const x=P.x+rand(-14,14);a=new V3(x+rand(-30,30),G.H(x,-150)+60,-420);b=new V3(x,G.H(x,0)+30,420)}
  else{const ang=rand(0,PI*2),cx=P.x+rand(-60,60),cz=P.z+rand(-80,40),alt=type==='heli'?rand(30,55):type==='jet'?rand(90,150):rand(70,130);a=new V3(cx-Math.sin(ang)*450,alt,cz-Math.cos(ang)*450);b=new V3(cx+Math.sin(ang)*450,alt,cz+Math.cos(ang)*450)}
  G.world.add(m.g);const f={...m,type,team,strafe,a,b,t:0,len:a.distanceTo(b),spd,fireT:0,snd:AU.loop(type==='jet'?'jet':type==='heli'?'heli':'plane'),warned:false};G.air.push(f)}
function updateAir(dt){for(let i=G.air.length-1;i>=0;i--){const f=G.air[i];f.t+=dt*f.spd/f.len;const k=f.t;
  const p=f.a.clone().lerp(f.b,k);if(f.strafe){const zz=p.z;const dive=Math.exp(-Math.pow(zz/90,2));p.y=lerp(f.a.y,G.H(p.x,zz)+24,dive)+(1-dive)*20}
  const prev=f.g.position.clone();f.g.position.copy(p);const dir=p.clone().sub(prev);if(dir.lengthSq()>1e-6){f.g.lookAt(p.clone().add(dir));f.g.rotateZ(Math.sin(G.time*.5+i)*.08)}
  if(f.prop)f.prop.rotation.z+=dt*60;if(f.rotor)f.rotor.rotation.y+=dt*28;if(f.tr)f.tr.rotation.x+=dt*40;
  if(f.snd)f.snd.set(p.x,p.y,p.z,.8,f.type==='jet'?1.6:1.2);
  if(f.strafe){if(!f.warned&&p.z>-260){f.warned=true;G.banner&&G.banner('Aircraft!','Enemy plane on a strafing run — get down',2.2)}
    if(p.z>-70&&p.z<80){f.fireT-=dt;if(f.fireT<=0){f.fireT=.06;const az=p.z+65,ax=p.x+rand(-2.5,2.5),ay=G.H(ax,az);const d=new V3(ax-p.x,ay-p.y,az-p.z).normalize();
      G.fireBullet({x:p.x,y:p.y-.5,z:p.z,dx:d.x,dy:d.y,dz:d.z,speed:700,team:1,owner:null,dmg:45,kind:'mg',tracer:Math.random()<.4});if(Math.random()<.35)AU.gun('mg',p.x,p.y,p.z,false)}}}
  if(k>=1){G.world.remove(f.g);if(f.snd)f.snd.stop();G.air.splice(i,1)}}}

/* ================= battlefield setup and update ================= */
G.clearVehicles=function(){[...G.vehicles,...G.air].forEach(v=>{if(v.snd){v.snd.stop();v.snd=null}v.g&&v.g.parent&&v.g.parent.remove(v.g)});G.emps.forEach(e=>e.g.parent&&e.g.parent.remove(e.g));G.horses.forEach(h=>h.g.parent&&h.g.parent.remove(h.g));
  G.vehicles=[];G.emps=[];G.horses=[];G.air=[];G.prompt='';G.gunMark=null;if(I)endIntro(true);if(P.ride)P.ride=null};
G.muteVehicles=()=>{[...G.vehicles,...G.air].forEach(v=>{if(v.snd){v.snd.stop();v.snd=null}});if(I)I.snd.forEach(s=>s&&s.stop()),I.snd=[]};
G.setupVehicles=function(w,sp){const e=w.era,trench=w.tac==='trench';
  const spots=trench?[[-8,0],[9,7]]:[[-11,1.5],[12,1.5]];
  empTypes(w).forEach((t,i)=>{let x=sp.x+spots[i][0],z=sp.z+spots[i][1],mode='field';
    if(trench&&t==='hmg'){const tr=G.L().trenches[0];z=G.trenchZ(tr,x)-.72;mode='trench'}
    for(let k=0;k<10&&G.blocked(x,z,1.4);k++)x+=(i?1:-1)*1.6;addEmp(t,x,z,0,mode)});
  // and many more along the whole friendly line: what each army of the period actually had at the front
  const X=[...empLine(w)];const slots=[-96,-78,-60,-42,-27,27,42,60,78,96,-112,112];X.forEach((t,i)=>{if(i>=slots.length)return;let x=sp.x+slots[i]+rand(-3,3),z=sp.z+(t==='mortar'?rand(11,16):rand(1,6)),mode='field';
    if(trench&&t==='hmg'){const tr=G.L().trenches[0];if(tr){z=G.trenchZ(tr,x)-.72;mode='trench'}}
    for(let k=0;k<12&&G.blocked(x,z,1.6);k++)x+=x>sp.x?1.8:-1.8;if(G.H(x,z)<G.SEA+.3)return;addEmp(t,x,z,rand(-.15,.15),mode)});
  const free=(x,z)=>{for(let k=0;k<12&&G.blocked(x,z,2.6);k++)x+=2;return x};
  if(e<=3&&!trench)[[5,7],[-5,8]].forEach(([dx,dz])=>addHorse(free(sp.x+dx,sp.z+dz),sp.z+dz,rand(-.4,.4)+PI));
  if(e<=3&&!trench)[[-34,9],[36,8],[-70,10],[72,9],[-100,8],[104,10]].forEach(([dx,dz])=>addHorse(free(sp.x+dx,sp.z+dz),sp.z+dz,rand(-.4,.4)+PI));
  if(e>=5){addJeep(free(sp.x+15,sp.z+11),sp.z+11,PI+.3);if(w.tac!=='guerrilla')addTank(free(sp.x-16,sp.z+13),sp.z+13,PI,e===6?'modern':'ww2',0);
    // a troop of tanks and a few more light vehicles spread along the line
    const tk=w.tac==='guerrilla'?1:3;for(let i=0;i<tk;i++){const dx=[-52,48,-88,86][i];addTank(free(sp.x+dx,sp.z+15),sp.z+15,PI+rand(-.2,.2),e===6?'modern':'ww2',0)}
    for(const dx of[-35,34,70])addJeep(free(sp.x+dx,sp.z+12),sp.z+12,PI+rand(-.4,.4))}
  G.airT=rand(20,40)};
G.updateVehicles=function(dt){jeepHandsOff();crewTick(dt);
  for(const v of G.vehicles){if(v.team===1)aiTank(v,dt);else if(v.crew&&v.crew.drive&&v.alive&&!(P.ride&&P.ride.obj===v))botDrive(v,dt);else if(!(P.ride&&P.ride.obj===v)&&v.alive){v.spd*=1-Math.min(1,dt*2);if(Math.abs(v.spd)>.05){moveVeh(v,dt,v.type==='tank'?2.3:1.25);align(v,dt)}crush(v,dt)}}
  for(const h of G.horses)if(!(P.ride&&P.ride.obj===h))horseIdle(h,dt);
  for(const e of G.emps)if(!(P.ride&&P.ride.obj===e)&&e.spin&&e.spinV>0){e.spinV=Math.max(0,e.spinV-dt*20);e.spin.rotation.z+=e.spinV*dt}
  const w=G.war;if((w.era>=5||(w.era===4&&w.s>=1914))){G.airT-=dt;if(G.airT<=0){G.airT=rand(24,48);spawnAir()}}updateAir(dt);
  if(P.seatV)G.prompt='E to get out · C to change seat · aim to lean out of the window';else if(!P.ride){const n=nearest();G.prompt=n?`Press E to ${n.verb}`:''}else G.prompt=P.ride.type==='horse'?(P.ride.obj.rt<9&&G.keyName?G.keyName('jump')+' to leap · '+G.keyName('sprint')+' to gallop · '+G.keyName('leanR')+' to dismount':''):P.ride.type==='emp'?'E to leave · R to reload · right-click to zoom':P.ride.type==='tank'?'WASD drive · mouse aims the turret · right-click gunner sight · E to get out':'WASD drive · E to get out';
  if(!P.ride||P.ride.type!=='tank')G.gunMark=null};

/* ================= transport intros ================= */
let I=null;
const CAPS={chariot:['By chariot to the field','The host is drawn up ahead. Your driver whips the team on.'],horse:['Riding out with the column','The banners are already up on the field ahead.'],
  wagon:['Supply wagon to the line','Two days on the road. The guns can be heard from here.'],train:['Troop train to the railhead','The line is a short march from the siding.'],
  truck4:['Lorry convoy to the front','The last few miles. Shells are falling somewhere ahead.'],truck5:['Truck convoy to the line','Dismount at the assembly area and move up.'],truck6:['Convoy to the line','The trucks stop short of the contact line. Dismount and push forward on foot.'],heli:['Helicopter insertion','The landing zone is hot. Get off the aircraft and find cover.']};
function groundPath(E){const R=(G.route||[[-80,68],[-30,64],[E.x,E.z+8]]).filter(p=>p[1]>E.z+4).map(p=>new V3(p[0],0,p[1]));R.push(new V3(E.x,0,E.z));return new THREE.CatmullRomCurve3(R,false,'centripetal')}
function easeU(t){return t<.78?(t/.78)*.86:.86+.14*(1-Math.pow(1-(t-.78)/.22,2))}
G.startIntro=function(w,sp,done){const e=w.era,kind=(G.div&&G.div.intro)||['chariot','horse','wagon','train','truck','truck','heli'][e];
  I={kind,t:0,done,objs:[],movers:[],snd:[],ly:0,lp:-.05,fadeOut:-1,cam:null};const trench=w.tac==='trench';
  const E={x:sp.x+2.5,z:sp.z+(trench?13:9)};
  const add=o=>{G.world.add(o.g);I.objs.push(o.g);return o};
  if(G.INTRO&&G.INTRO[kind]){G.INTRO[kind](I,E,w,sp)}
  else if(kind==='train'){buildTrain(E)}
  else if(kind==='heli'){buildHeli(E)}
  else{const sp0={chariot:8,horse:5.2,wagon:3.6,truck:7.5}[kind],dur=13;let L=sp0*dur*.95;const gaps=kind==='horse'?[0,0,0,7,7,14]:kind==='chariot'?[0,0,10]:[0,12,24];const lats=kind==='horse'?[0,-2.6,2.6,-1.3,1.3,0]:kind==='chariot'?[0,4.5,-4.5]:[0,0,0];
    const gmax=Math.max(...gaps),curve=groundPath(E),Lt=curve.getLength();L=Math.min(L,Lt-gmax);I.curve=curve;I.Lt=Lt;I.dur=dur;I.L=L;I.gmax=gmax;I.s0=Lt-L-gmax;
    gaps.forEach((gp,i)=>{let o;
      if(kind==='horse'){const h=horse();o={g:grp(),horse:h,hl:1.1,hw:.4};o.g.add(h.g);if(i>0)crew(o.g,0,1.86,0,0,'ride')}
      else if(kind==='chariot'){o=chariot();crew(o.g,-.25,.82,-.05,0,'stand');if(i>0)crew(o.g,.25,.82,-.3,0,'stand')}
      else if(kind==='wagon'){o=wagon();crew(o.g,-.38,1.6,1.05,0,'sit');for(const[x,z,r]of[[.42,-.3,-PI/2],[-.42,-1.0,PI/2],[.42,-1.6,-PI/2]])crew(o.g,x,1.45,z,r,'sit');if(i===0)o.cam=new V3(.38,2.42,1.05)}
      else{o=truck({ww1:e===4,col:e===4?0x5a5a3c:0x4b5131});crew(o.g,-.45,1.45,.95,0,'sit');for(const[x,z]of[[.85,-.5],[.85,-1.4],[.85,-2.3],[-.85,-.6],[-.85,-1.5],[-.85,-2.4]])crew(o.g,x,1.63,z,x>0?-PI/2:PI/2,'sit');if(i===0)o.cam=new V3(.45,2.92,.15)}
      add(o);o.gap=gp;o.lat=lats[i];o.spd=0;I.movers.push(o)});
    const pm=I.movers[0];I.cam={o:pm,off:pm.cam||(kind==='horse'?new V3(0,2.62,.05):new V3(.28,2.42,-.3))};
    if(kind==='truck')I.snd.push(AU.loop('truck'));else if(kind!=='horse')I.snd.push(AU.loop('wheels'))}
  if(G.vm)G.vm.visible=false;posIntro(0);G.U.fade.value=1;return I.cap||CAPS[kind==='truck'?'truck'+e:kind]};
function buildTrain(E){const zr=70,x1=E.x-6,x0=-86,ys=[];const yAt=x=>{let s=0,n=0;for(let d=-14;d<=14;d+=2){s+=Math.max(G.H(x+d,zr),G.H(x+d,zr-1.5),G.H(x+d,zr+1.5));n++}return s/n+.25};
  const rails=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M(0x6a6a66,{m:.9,r:.35,map:A.tex.metal}),400),sl=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M(0x4a3a2a,{map:A.tex.wood}),600),m4=new THREE.Matrix4(),q=new THREE.Quaternion();let ri_=0,si=0;
  for(let x=x0-40;x<x1+40;x+=4){const ya=yAt(x),yb=yAt(x+4),pit=Math.atan2(yb-ya,4);q.setFromEuler(new THREE.Euler(0,0,pit));for(const s of[-.72,.72]){m4.compose(new V3(x+2,(ya+yb)/2+.1,zr+s),q,new V3(4.05,.12,.08));rails.setMatrixAt(ri_++,m4)}
    for(let k=0;k<6&&si<600;k++){const xx=x+k*.68,yy=ya+(yb-ya)*k/6;m4.compose(new V3(xx,yy-.02,zr),q,new V3(.22,.12,2.4));sl.setMatrixAt(si++,m4)}}
  rails.count=ri_;sl.count=si;rails.castShadow=sl.receiveShadow=true;G.world.add(rails,sl);I.objs.push(rails,sl);
  const parts=[locomotive(),tender(),flatcar(),flatcar(),flatcar()],offs=[0,-6.7,-13.4,-22,-30.6];parts.forEach((p,i)=>{G.world.add(p.g);I.objs.push(p.g);p.off=offs[i];
    if(i>=2)for(let k=0;k<6;k++)crew(p.g,k%2?.95:-.95,1.65,-3+k*1.15+(k%2)*.4,k%2?-PI/2:PI/2,'sit')});
  I.train={parts,zr,x0,x1,yAt};I.dur=17;I.cam={o:parts[2],off:new V3(-.95,2.5,2.6)};I.ly=PI/2-.15;I.snd.push(AU.loop('train'))}
function buildHeli(E){const h1=heli(),h2=heli();G.world.add(h1.g,h2.g);I.objs.push(h1.g,h2.g);for(const[x,z,r]of[[.7,.4,-PI/2],[.7,-.5,-PI/2],[0,-1.2,0],[-.75,-.75,PI/2]])crew(h1.g,x,.95,z,r,'sit');
  const gy=G.H(E.x,E.z);I.heli={h1,h2,curve:new THREE.CubicBezierCurve3(new V3(E.x-330,gy+190,E.z+40),new V3(E.x-150,gy+120,E.z+30),new V3(E.x-30,gy+22,E.z+8),new V3(E.x,gy,E.z)),gy};
  I.dur=15;I.cam={o:h1,off:new V3(-.8,1.78,.3)};I.ly=-1.15;I.lp=-.15;I.snd.push(AU.loop('heli'),AU.loop('heli'))}
function placeMover(o,s,dt){const c=I.curve,u=clamp(s/I.Lt,0,1),p=c.getPointAt(u),tn=c.getTangentAt(Math.min(.999,u));  o.x=p.x+tn.z*o.lat;o.z=p.z-tn.x*o.lat;o.yaw=Math.atan2(tn.x,tn.z);
  if(o.horse){o.y=G.H(o.x,o.z);o.g.position.set(o.x,o.y,o.z);o.g.rotation.y=o.yaw;animHorse(o.horse,dt,o.spd,o===I.movers[0]?o.x:null,o.y,o.z)}
  else{align(o,dt||.016,!dt);if(o.wheels)o.wheels.forEach(w=>w.rotation.x+=o.spd*(dt||0)/.55);if(o.horses)o.horses.forEach(h=>animHorse(h,dt||0,o.spd,o===I.movers[0]?o.x:null,o.y,o.z))}}
function posIntro(dt){const T=clamp(I.t/I.dur,0,1),uu=easeU(T);
  if(I.curve){for(const o of I.movers){const s=I.s0+I.gmax+uu*I.L-o.gap,ps=o.ps==null?s:o.ps;o.spd=dt?(s-ps)/dt:0;o.ps=s;placeMover(o,s,dt)}
    const lead=I.movers[0];I.snd.forEach(sn=>sn&&sn.set(lead.x,lead.y+1,lead.z,Math.min(1,lead.spd/8),1));if(Math.random()<dt*.15&&I.kind!=='truck')AU.neigh(lead.x,lead.y+2,lead.z+3)}
  else if(I.train){const tr=I.train,xh=lerp(tr.x0,tr.x1,uu),spd=dt?(xh-(tr.px==null?xh:tr.px))/dt:0;tr.px=xh;
    tr.parts.forEach(p=>{p.x=xh+p.off;p.z=tr.zr;p.yaw=PI/2;const ya=tr.yAt(p.x-p.hl*.8),yb=tr.yAt(p.x+p.hl*.8);p.y=(ya+yb)/2-.25;p.g.rotation.order='YXZ';p.g.position.set(p.x,p.y,p.z);p.g.rotation.set(-Math.atan2(yb-ya,p.hl*1.6),PI/2,0);p.spd=spd;p.wheels.forEach(w=>w.rotation.x+=spd*(dt||0)/.6)});
    const loco=tr.parts[0];if(dt&&Math.random()<dt*(4+spd)){const s=loco.smoke.getWorldPosition(new V3());G.smoke(s.x,s.y,s.z,{s:1.6,s1:4,life:7,a:.6,c:.25,vy:3,vx:-spd*.6})}
    if(dt&&spd<2&&Math.random()<dt*3){G.smoke(loco.x+2,loco.y+.6,loco.z+1.4,{s:.8,s1:2.5,life:3,a:.5,c:.92,vy:.4})}
    I.snd.forEach(sn=>sn&&sn.set(loco.x,loco.y+2,loco.z,Math.min(1,spd/10),1.2));if(dt&&!tr.wh&&I.t>I.dur-2){tr.wh=1;AU.officerWhistle&&AU.officerWhistle()}}
  else if(I.custom){I.custom(dt,T,uu)}
  else if(I.heli){const H=I.heli,p=H.curve.getPointAt(uu),p2=H.curve.getPointAt(Math.min(1,uu+.01)),d=p2.clone().sub(p);const yaw=d.lengthSq()>1e-6?Math.atan2(d.x,d.z):(H.yaw||0);H.yaw=yaw;
    const spd=dt?p.distanceTo(H.pp||p)/dt:0;H.pp=p.clone();const flare=T>.7?Math.sin((T-.7)/.3*PI)*.22:0;
    for(const[h,ox,oz,lag]of[[H.h1,0,0,0],[H.h2,-16,18,.04]]){const q=lag?H.curve.getPointAt(Math.max(0,uu-lag)):p;const x=q.x+ox,z=q.z+oz,gy=G.H(x,z);const y=Math.max(q.y-H.gy+gy,gy);
      h.g.rotation.order='YXZ';h.g.position.set(x,y,z);h.g.rotation.set(Math.min(.2,spd*.004)-flare,yaw,Math.sin(I.t*.6)*.03);h.rotor.rotation.y+=(dt||0)*26;h.tr.rotation.x+=(dt||0)*40;h.x=x;h.y=y;h.z=z;h.yaw=yaw;h.spd=spd;
      if(dt&&y-gy<12&&Math.random()<dt*10){const a=rand(0,PI*2);G.smoke(x+Math.sin(a)*4,gy+.3,z+Math.cos(a)*4,{s:2,s1:3.5,life:2.5,a:.45,c:.78,vx:Math.sin(a)*6,vz:Math.cos(a)*6,vy:.4})}}
    I.snd[0]&&I.snd[0].set(H.h1.x,H.h1.y,H.h1.z,1,1.3);I.snd[1]&&I.snd[1].set(H.h2.x,H.h2.y,H.h2.z,1,1)}
  if(I.camFn){I.camFn(dt);return}
  const c=I.cam,o=c.o;o.g.updateMatrixWorld(true);const w=o.g.localToWorld(c.off.clone());const base=(I.train?PI/2:o.yaw||0)+PI;
  const vib=I.vib!=null?I.vib*(dt?1:0):(I.kind==='truck'?.02:I.kind==='wagon'?.025:I.kind==='horse'?.0:I.kind==='chariot'?.03:I.kind==='train'?.008:.006)*Math.min(1,Math.abs(o.spd||(I.train&&I.train.parts[0].spd)||0)/4+(I.kind==='heli'?1:0));
  const hb=o.horse?o.horse.body.position.y:0;G.cam.position.set(w.x,w.y+hb+(Math.random()-.5)*vib,w.z);
  G.cam.rotation.set(I.lp-(o.pitch||0)*Math.cos(I.ly)+(Math.random()-.5)*vib*.5,base+I.ly,(o.roll||0)*Math.cos(I.ly));
  G.cam.fov+=(70*(G.set.fov/75)-G.cam.fov)*.1;G.cam.updateProjectionMatrix();AU.listener(w.x,w.y,w.z,base+I.ly)}
G.updateIntro=function(dt){if(!I)return;I.t+=dt;if(I.fadeOut<0)G.U.fade.value=Math.max(0,1-I.t/1.2);posIntro(dt);
  if(I.fadeOut<0&&I.seamless&&I.t>I.dur){endIntro(false);return}
  if(I.fadeOut<0&&I.t>I.dur+1.3)I.fadeOut=0;if(I.fadeOut>=0){I.fadeOut+=dt;G.U.fade.value=Math.min(1,I.fadeOut/.7);if(I.fadeOut>=.8)endIntro(false)}};
G.skipIntro=()=>{if(G.carrier)return;if(I&&I.fadeOut<0)I.fadeOut=0};
G.introLook=(dx,dy)=>{if(!I)return;const k=.0021*G.set.sens;I.ly=clamp(I.ly-dx*k,-2.6,2.6);I.lp=clamp(I.lp-dy*k*(G.set.inv?-1:1),-.9,.7)};
G.VX={X_KEEP,bake,animPlane,grp,M,box,cyl,cylX,cylZ,sprof,plan,crew,heli,truck,jeep,horse,animHorse,wheel,plane:planeTwo,addEmp,addTank,addLight,addHorse,align,groundPath,easeU,EMP,seatPos,bigShot,introLook:()=>I&&{ly:I.ly,lp:I.lp},endIntro:s=>I&&endIntro(s)};
function endIntro(silent){const i=I;I=null;if(i.finish)try{i.finish()}catch(e){}i.snd.forEach(s=>s&&s.stop());i.objs.forEach(o=>o.parent&&o.parent.remove(o));if(!silent&&i.done)i.done()}

/* ================= jeep crew: a driver, a man in the passenger seat leaning out to shoot, and a gunner on the pedestal MG =================
   You can take any of the three seats (walk up to that side and press E; C switches seats once aboard). While you are in a
   jeep, friendly soldiers nearby come over and fill the empty seats: a driver takes the wheel if you are not driving, the
   passenger leans out of the window to fire his own weapon, and the gunner works the machine gun. They get out when you do.
   The same seats also let soldiers crew the guns that stand about the field: an idle soldier near an unmanned gun will man it. */
const JVERB={drive:'drive the jeep',pass:'ride in the passenger seat',gun:"man the jeep's machine gun"};
const JL={drive:new V3(.33,.67,-.05),pass:new V3(-.33,.67,-.05)};
function jeepDoor(v,k){v.g.updateMatrixWorld(true);return v.g.localToWorld(k==='drive'?new V3(1.25,0,0):k==='pass'?new V3(-1.25,0,0):new V3(0,0,-2.35))}
function mySeat(v){if(P.seatV===v)return'pass';if(P.ride&&P.ride.obj===v)return'drive';if(P.ride&&v.mg&&P.ride.obj===v.mg)return'gun';return null}
function jeepTake(v,k){const was=mySeat(v);if(was===k)return;
  // whoever is in that seat moves over, or gets out if there is nowhere to go
  const b=v.crew[k];if(b){v.crew[k]=null;const free=['drive','pass','gun'].find(q=>q!==k&&!v.crew[q])||null;if(free)v.crew[free]=b;else{G.unitSeat(b,null);b.x=jeepDoor(v,k).x;b.z=jeepDoor(v,k).z}}
  // leave the seat you were in
  if(was==='pass')P.seatV=null;else if(was==='drive'||was==='gun'){if(was==='gun'&&v.mg.hands)v.mg.hands.H.visible=false;P.ride=null}
  P.state='ready';P.ads=0;P.lean=0;P.vx=P.vz=P.vy=0;
  if(k==='drive'){P.ride={type:'jeep',obj:v,hud:v.hud};P.stance=0;if(!v.snd)v.snd=AU.loop('jeep')}
  else if(k==='gun'){const e=v.mg;e.rel=0;mountSync(e);P.ride={type:'emp',obj:e,hud:e.hud};P.yaw=e.yawP;P.pitch=0;P.stance=0}
  else{P.seatV=v;P.stance=1;P.seatLean=0;if(G.vm)G.vm.visible=true}
  AU.mech('in');v.wantCrew=G.time+.6}
function jeepLeave(){const v=P.seatV;if(!v)return;P.seatV=null;const c=Math.cos(v.yaw),s=Math.sin(v.yaw);let ex=v.x+c*1.6,ez=v.z-s*1.6;if(G.blocked(ex,ez,.4)){ex=v.x-c*1.6;ez=v.z+s*1.6}
  P.x=ex;P.z=ez;P.y=G.floorAt(P.x,P.z,(v.y||P.y)+2);P.ground=P.y;P.eye=1.66;P.vx=P.vz=P.vy=0;P.state='ready';P.stance=0;P.ads=0;AU.mech('out');jeepCrewOff(v)}
// everybody out (when you get out, so do they)
function jeepCrewOff(v){if(!v.crew)return;let i=0;for(const k of['drive','pass','gun']){const u=v.crew[k];if(!u)continue;v.crew[k]=null;if(u.alive){const d=jeepDoor(v,k);u.x=d.x+(i++)*.4;u.z=d.z;G.unitSeat(u,null)}}
  if(v.snd&&!(P.ride&&P.ride.obj===v)){v.snd.stop();v.snd=null}v.spd*=.3}
function mountSync(e){e.g.updateWorldMatrix(true,false);const p=e.g.getWorldPosition(new V3()),q=e.g.getWorldQuaternion(new THREE.Quaternion()),f=new V3(0,0,1).applyQuaternion(q);e.x=p.x;e.y=p.y;e.z=p.z;e.yawP=Math.atan2(f.x,f.z)+PI}
// seat changes from inside: C moves you to the next seat round
const _paJ=G.playerAction;G.playerAction=function(a){if(a==='crouch'){const v=P.seatV||(P.ride&&P.ride.obj&&(P.ride.obj.crew?P.ride.obj:P.ride.obj.jeep));if(v&&v.crew){const ks=['drive','pass','gun'],i=ks.indexOf(mySeat(v));jeepTake(v,ks[(i+1)%3]);return}}return _paJ(a)};
function recruit(v,k,near){// the nearest friendly soldier who is free comes over and climbs in
  let best=null,bd=near;for(const u of G.units){if(!u.alive||u.team!==0||u.seat||u.medic||u.medBy||!u.ai||u.ai.style==='charge'||u.ai.style==='form'||u.ai.style==='rout'||!u.nw)continue;const d=Math.hypot(u.x-v.x,u.z-v.z);if(d<bd){bd=d;best=u}}
  if(!best)return;v.crew[k]=best;G.unitSeat(best,{walk:true,door:jeepDoor(v,k),p:new V3(),yaw:v.yaw,pose:k==='gun'?'stand':'sit',fire:k==='pass',v,k});if(AU.shout&&Math.random()<.5)AU.shout(best.x,best.y+1.6,best.z)}
function crewTick(dt){
  for(const v of G.vehicles){if(!v.crew)continue;const me=mySeat(v);if(v.mg&&!(P.ride&&P.ride.obj===v.mg))mountSync(v.mg);
    if(!v.alive){if(me==='pass')jeepLeave();jeepCrewOff(v);continue}
    // fill the empty seats while you are aboard and the jeep is (nearly) stopped
    if(me&&G.time>(v.wantCrew||0)&&Math.abs(v.spd)<2.5){v.wantCrew=G.time+1;for(const k of['drive','pass','gun'])if(k!==me&&!v.crew[k])recruit(v,k,32)}
    v.g.updateMatrixWorld(true);
    for(const k of['drive','pass','gun']){const u=v.crew[k];if(!u)continue;if(!u.alive||!u.seat||u.seat.v!==v){v.crew[k]=null;continue}const st=u.seat;
      if(st.walk){st.door=jeepDoor(v,k);if(Math.abs(v.spd)>3.5||Math.hypot(u.x-v.x,u.z-v.z)>45){v.crew[k]=null;G.unitSeat(u,null)}continue}
      st.k=k;st.pose=k==='gun'?'stand':'sit';st.fire=k==='pass';
      if(k==='gun'){const e=v.mg;st.p.copy(v.g.localToWorld(new V3(0,.74,-1.17)));const sp=seatPos(e);st.p.x=sp.x;st.p.z=sp.z;st.yaw=e.yawP+(e.rel||0)+PI;if(u.J.wpn)u.J.wpn.visible=false;if(!(P.ride&&P.ride.obj===e))botGun(e,u,dt)}
      else{// the passenger leans out of the window while he has someone in his sights
        const lean=k==='pass'?(u.leanK=lerp(u.leanK||0,u.ai.vis&&u.aimB>.3?1:0,Math.min(1,dt*4))):0;st.p.copy(v.g.localToWorld(JL[k].clone().add(new V3(-lean*.32,lean*.1,0))));st.yaw=v.yaw;if(k==='drive'&&u.J.wpn)u.J.wpn.visible=false}
      u.x=st.p.x;u.z=st.p.z;u.y=st.p.y;u.root.position.copy(st.p)}}
  // soldiers crew the guns standing about the field
  G._gunT=(G._gunT||0)-dt;if(G._gunT<=0){G._gunT=1.5;for(const e of G.emps){if(e.jeep||e.mount||(P.ride&&P.ride.obj===e)||e.crewU&&e.crewU.alive&&e.crewU.seat)continue;e.crewU=null;if(!['bullet','ball','he','jav'].includes(e.cfg.proj))continue;
    let best=null,bd=30;for(const u of G.units){if(!u.alive||u.team!==0||u.seat||u.medic||!u.ai||!['hold','free','trench','skirm'].includes(u.ai.style))continue;const d=Math.hypot(u.x-e.x,u.z-e.z);if(d<bd){bd=d;best=u}}
    if(best){const sp=seatPos(e);e.crewU=best;G.unitSeat(best,{walk:true,door:{x:sp.x,z:sp.z},p:new V3(sp.x,G.H(sp.x,sp.z),sp.z),yaw:e.yawP+PI,pose:'stand',fire:false,emp:e})}}}
  for(const e of G.emps){const u=e.crewU;if(!u)continue;if(!u.alive||!u.seat||u.seat.emp!==e||(P.ride&&P.ride.obj===e)){if(u.alive&&u.seat&&u.seat.emp===e)G.unitSeat(u,null);e.crewU=null;continue}
    if(u.seat.walk)continue;const sp=seatPos(e);u.seat.p.set(sp.x,G.H(sp.x,sp.z),sp.z);u.seat.yaw=e.yawP+(e.rel||0)+PI;if(u.J.wpn)u.J.wpn.visible=false;botGun(e,u,dt)}
  // you in the passenger seat
  if(P.seatV&&(!P.alive||!P.seatV.alive))jeepLeave()}
// a soldier working a gun: pick a target he can see, traverse and elevate onto it, fire in bursts, reload when empty
function botGun(e,u,dt){const C=e.cfg;e.ai=e.ai||{t:0,tgt:null,cd:0,burst:0};const ai=e.ai;ai.t-=dt;e.cd-=dt;e.kick=Math.max(0,(e.kick||0)-dt*3.5);
  if(e.rl>0){e.rl-=dt;if(e.rl<=0){const n=Math.min(C.mag-e.mag,e.res);e.mag+=n;e.res-=n;AU.mech(C.proj==='bullet'?'bolt':'ram',e.x,e.y+1,e.z)}return}
  if(e.mag<=0){if(e.res>0)e.rl=C.rl*1.3;return}
  const mz=e.muzzle.getWorldPosition(new V3()),range=C.proj==='bullet'?260:C.proj==='jav'?160:420;
  if(ai.t<=0){ai.t=.5;ai.tgt=null;let bd=range;for(const t of G.units){if(!t.alive||t.team===u.team)continue;const d=Math.hypot(t.x-mz.x,t.z-mz.z);if(d>=bd)continue;const py=Math.atan2(-(t.x-mz.x),-(t.z-mz.z));if(Math.abs(ad(e.yawP,py))>C.arc+.05)continue;if(!G.los(mz.x,mz.y,mz.z,t.x,t.y+1.2,t.z,true))continue;bd=d;ai.tgt=t}
    if(!ai.tgt)for(const v of G.vehicles){if(!v.alive||v.team===u.team||C.proj==='bullet'&&v.type==='tank')continue;const d=Math.hypot(v.x-mz.x,v.z-mz.z);if(d<bd&&G.los(mz.x,mz.y,mz.z,v.x,(v.y||0)+1.4,v.z,true)){bd=d;ai.tgt=v}}}
  const t=ai.tgt;if(!t||t.alive===false){e.rel=lerp(e.rel||0,0,Math.min(1,dt*.8));e.pivot.rotation.y=e.rel;return}
  const tp=new V3(t.x,(t.y||G.H(t.x,t.z))+(t.type?1.4:1.15),t.z),dx=tp.x-mz.x,dz=tp.z-mz.z,dh=Math.hypot(dx,dz);
  const py=Math.atan2(-dx,-dz),rel=clamp(ad(e.yawP,py),-C.arc,C.arc);let pt=Math.atan2(tp.y-mz.y,dh);if(C.proj==='ball'||C.proj==='he'||C.proj==='jav')pt+=Math.asin(clamp(9.8*dh/(C.speed*C.speed),0,1))/2;pt=clamp(pt,C.pmin,C.pmax);
  const er=ad(e.rel||0,rel),ep=pt-(e.pt||0);e.rel=(e.rel||0)+clamp(er,-dt*1.8,dt*1.8);e.pt=(e.pt||0)+clamp(ep,-dt*1.2,dt*1.2);e.pivot.rotation.y=e.rel;e.elev.rotation.x=-e.pt;
  if(Math.abs(er)<.05&&Math.abs(ep)<.04&&e.cd<=0){
    if(C.auto){if(ai.burst<=0){ai.burst=ri(6,14)}ai.burst--;fireAI(e,u,tp);e.cd=ai.burst>0?(C.rate||.1):rand(.5,1.2)}else{fireAI(e,u,tp);e.cd=(C.rl||3)*.6+rand(.3,1)}}}
function fireAI(e,u,tp){const C=e.cfg;e.mag--;const mz=e.muzzle.getWorldPosition(new V3()),d=tp.clone().sub(mz).normalize(),sp=C.spread*2.2;d.x+=(Math.random()-.5)*2*sp;d.y+=(Math.random()-.5)*2*sp;d.z+=(Math.random()-.5)*2*sp;d.normalize();
  const b={x:mz.x,y:mz.y,z:mz.z,dx:d.x,dy:d.y,dz:d.z,speed:C.speed,team:u.team,owner:u,dmg:C.dmg||200};
  if(C.proj==='bullet'){G.fireBullet(Object.assign(b,{kind:C.kind,tracer:C.tracer?e.mag%C.tracer===0:Math.random()<.2}));G.muzzle(mz,d,C.kind);AU.gun(C.kind==='mg'?'mg':'semi',mz.x,mz.y,mz.z,false);G.flashLight(mz.x,mz.y,mz.z,6,.05);e.kick=Math.min(1,e.kick+.25)}
  else if(C.proj==='jav'){G.fireBullet(Object.assign(b,{kind:'jav',pierce:C.pierce}));AU.twang&&AU.twang()}
  else{if(C.proj==='ball')G.fireBullet(Object.assign(b,{kind:'ball',meshObj:new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),M(0x1a1a1a,{m:.7,r:.4})),pierce:C.pierce,bounce:C.bounce}));else G.fireBullet(Object.assign(b,{kind:'shell',ex:C.ex,exd:C.exd,ap:C.ap,big:C.big,tracer:true}));
    G.muzzle(mz,d,'musket',true);AU.cannon(mz.x,mz.y,mz.z,C.big||1);G.flashLight(mz.x,mz.y,mz.z,20,.1);e.kick=1;for(let i=0;i<5;i++)G.smoke(mz.x+d.x*i*.5,mz.y+d.y*i*.5,mz.z+d.z*i*.5,{s:1.3+i*.15,s1:3.6,life:G.war.era<=3?8:4,a:.55,c:.82,vx:d.x*(5-i*.4),vz:d.z*(5-i*.4),vy:.3})}}
// a soldier at the wheel: drive toward the fight, then hold off at fighting range and work round the enemy, with pauses
// to give the gunners a steady platform; turn away from obstacles, back off if he hits something
function botDrive(v,dt){const u=v.crew.drive;if(!u.seat||u.seat.walk){v.spd*=1-Math.min(1,dt*2);moveVeh(v,dt,1.25);align(v,dt);crush(v,dt);return}
  const D=v.drv||(v.drv={mode:'go',t:0,side:Math.random()<.5?1:-1,rev:0});D.t-=dt;
  let tgt=null,td=1e9;for(const t of G.units){if(!t.alive||t.team===0)continue;const d=Math.hypot(t.x-v.x,t.z-v.z);if(d<td){td=d;tgt=t}}
  let want=v.yaw,thr=0;
  if(D.rev>0){D.rev-=dt;thr=-1;want=v.yaw+D.side*.6}
  else if(!tgt){thr=0}
  else{const to=Math.atan2(tgt.x-v.x,tgt.z-v.z);
    if(D.mode==='stop'){thr=0;if(D.t<=0){D.mode='go';D.t=rand(5,9)}}
    else{if(td>85)want=to;else if(td<40)want=to+PI;else want=to+D.side*PI/2;thr=1;if(D.t<=0&&td<110){D.mode='stop';D.t=rand(3,6);if(Math.random()<.3)D.side=-D.side}}
    // keep away from the map edge
    if(Math.abs(v.x)>150||Math.abs(v.z)>150)want=Math.atan2(-v.x,-v.z)}
  // look ahead for walls and vehicles
  if(thr>0){const fx=Math.sin(v.yaw),fz=Math.cos(v.yaw);for(const r of[3,6]){const x=v.x+fx*r,z=v.z+fz*r;if(G.blocked(x,z,1)||G.vehicles.some(o=>o!==v&&o.g&&o.g.parent&&Math.hypot(o.x-x,o.z-z)<(o.hl||2)+1)){want=v.yaw+D.side*1.2;break}}}
  const err=ad(v.yaw,want),st=clamp(err*1.6,-1,1)*(thr<0?-1:1);v.steer=lerp(v.steer||0,st*.5,Math.min(1,dt*4));
  const top=D.mode==='stop'?0:13;if(thr>0)v.spd=Math.min(top,v.spd+6*dt);else if(thr<0)v.spd=Math.max(-4,v.spd-8*dt);else v.spd*=1-Math.min(1,dt*1.5);
  const py=v.yaw;v.yaw+=v.spd/2.4*Math.tan(v.steer)*dt;if(P.seatV===v||(P.ride&&v.mg&&P.ride.obj===v.mg))P.yaw+=v.yaw-py;
  if(moveVeh(v,dt,1.25)&&Math.abs(v.spd)>2){AU.metal(v.x,v.y+1,v.z);v.spd*=-.2;D.rev=1.2;D.side=-D.side}
  align(v,dt);v.wheels.forEach(w=>w.rotation.x+=v.spd*dt/.38);crush(v,dt);if(v.sw)v.sw.rotation.z=-v.steer*2.4;
  if(!v.snd)v.snd=AU.loop('jeep');v.snd.set(v.x,v.y+1,v.z,Math.min(1,Math.abs(v.spd)/15),1)}
// you in the passenger seat: you stay in the seat (no walking), you can turn and use your own weapon, and while you aim
// you lean out of the window
let seatUpd=false;const _fa=G.floorAt;G.floorAt=function(x,z,y){if(seatUpd&&P.seatV)return P.seatY;return _fa.apply(this,arguments)};
const _upJ=G.updatePlayer;G.updatePlayer=function(dt){const v=P.seatV;if(!v||!P.alive)return _upJ(dt);
  const K=G.keys,save={};for(const k of['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','KeyQ','KeyE','KeyC'])if(K[k]){save[k]=1;K[k]=false}
  const M_=G.mouse,lean=P.seatLean=lerp(P.seatLean||0,(M_&&(M_.r||M_.l))?1:0,Math.min(1,dt*5));v.g.updateMatrixWorld(true);
  const w=v.g.localToWorld(new V3(-.33-lean*.42,.8+lean*.08,-.05));P.stance=1;P.x=w.x;P.z=w.z;P.y=w.y;P.seatY=w.y;P.ground=P.y;P.vy=0;P.vx=P.vz=0;
  seatUpd=true;try{_upJ(dt)}finally{seatUpd=false;for(const k in save)K[k]=true}
  P.x=w.x;P.z=w.z;P.y=w.y;P.ground=P.y;P.vy=0;P.vx=Math.sin(v.yaw)*v.spd;P.vz=Math.cos(v.yaw)*v.spd;
  if(P.alive){G.cam.position.set(w.x,w.y+P.eye,w.z)}};
G.jeepCrew=v=>v&&v.crew;G._jeep={take:jeepTake,leave:jeepLeave};
})();
