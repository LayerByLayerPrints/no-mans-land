/* No Man's Land — division preview backdrops: the ground, sky, light, weather and works of the war (or the chosen battle) behind each soldier */
(function(){
const T=THREE,D=window.NMLDATA,PI=Math.PI;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>{let a=seed||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const lin2s=c=>Math.round(255*Math.pow(Math.max(0,Math.min(1,c)),1/2.2));
const rgb=a=>`rgb(${lin2s(a[0])},${lin2s(a[1])},${lin2s(a[2])})`;
const col=a=>new T.Color(a[0],a[1],a[2]);
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.95,metalness:0},o||{}));
const box=(g,w,h,d,m,x,y,z,ry)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(ry)b.rotation.y=ry;b.castShadow=b.receiveShadow=true;g.add(b);return b};
const cyl=(g,r1,r2,h,m,x,y,z,seg)=>{const b=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg||8),m);b.position.set(x,y,z);b.castShadow=true;g.add(b);return b};

function skyTex(td,wx,dust){const c=document.createElement('canvas');c.width=8;c.height=256;const x=c.getContext('2d');const gr=x.createLinearGradient(0,0,0,256);
  let z=td.zen.slice(),h=td.hor.slice();if(dust){z=[.5,.4,.28];h=[.78,.62,.42]}if(wx==='snow'){z=z.map(v=>v*.5+.32);h=h.map(v=>v*.5+.42)}if(wx==='rain'){z=z.map(v=>v*.6+.12);h=h.map(v=>v*.6+.18)}
  gr.addColorStop(0,rgb(z));gr.addColorStop(.72,rgb(h));gr.addColorStop(1,rgb(h));x.fillStyle=gr;x.fillRect(0,0,8,256);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return{t,h}}

function groundTex(ter,t,r){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=ter.g.map(v=>'#'+v.toString(16).padStart(6,'0'));
  x.fillStyle=g[0];x.fillRect(0,0,256,256);for(let i=0;i<900;i++){x.fillStyle=g[1+(i%2)];x.globalAlpha=.25+r()*.4;const s=2+r()*14;x.beginPath();x.ellipse(r()*256,r()*256,s,s*.6,r()*PI,0,7);x.fill()}
  if(t==='mud')for(let i=0;i<14;i++){x.globalAlpha=.55;x.fillStyle='#2b2a26';x.beginPath();x.ellipse(r()*256,r()*256,8+r()*18,5+r()*9,r()*PI,0,7);x.fill()}
  x.globalAlpha=1;const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(10,10);tx.encoding=T.sRGBEncoding;return tx}

/* trees, by the kind the terrain grows */
function tree(g,kind,x,z,s,r,snow){const bark=M(0x4a3a2a),leaf=M(kind==='jungle'?0x2f5a22:kind==='acacia'?0x6a7a38:kind==='palm'?0x4a6a2a:0x2e4a2a);const w=new T.Group();w.position.set(x,0,z);w.scale.setScalar(s);g.add(w);
  if(kind==='pine'){cyl(w,.12,.18,1.4,bark,0,.7,0,6);for(let k=0;k<4;k++){const c=new T.Mesh(new T.ConeGeometry(1.5-k*.3,1.7,7),snow&&k%2?M(0xe8edf2):leaf);c.position.y=1.5+k*.85;c.castShadow=true;w.add(c)}}
  else if(kind==='palm'){const tr=cyl(w,.12,.2,5,bark,.3,2.5,0,6);tr.rotation.z=-.12;for(let k=0;k<7;k++){const f=new T.Mesh(new T.BoxGeometry(2.4,.04,.45),leaf);f.position.set(.6+Math.cos(k*.9)*1,5,Math.sin(k*.9)*1);f.rotation.set(0,-k*.9,-.35);w.add(f)}}
  else if(kind==='acacia'){const tr=cyl(w,.1,.16,2.6,bark,0,1.3,0,6);tr.rotation.z=.15;const c=new T.Mesh(new T.CylinderGeometry(2.4,1.8,.55,9),leaf);c.position.y=2.9;c.scale.z=.8;c.castShadow=true;w.add(c)}
  else if(kind==='dead'){const tr=cyl(w,.07,.2,3.4*(.5+r()*.6),M(0x2e2620),0,1.5,0,5);tr.rotation.z=(r()-.5)*.25;for(let k=0;k<2;k++){const b=cyl(w,.03,.06,1.1,M(0x2e2620),(k?.3:-.3),2+k*.5,0,4);b.rotation.z=k?-.8:.8}}
  else if(kind==='jungle'){cyl(w,.15,.3,4,bark,0,2,0,6);for(let k=0;k<5;k++){const c=new T.Mesh(new T.IcosahedronGeometry(1.3+r()*.6,0),leaf);c.position.set((r()-.5)*2.2,3.6+r()*1.6,(r()-.5)*1.6);c.castShadow=true;w.add(c)}
    for(let k=0;k<4;k++){const f=new T.Mesh(new T.BoxGeometry(1.6,.03,.6),M(0x3d6a28));f.position.set((r()-.5)*2,.5,(r()-.5)*2);f.rotation.set(-.5,r()*6,.3);w.add(f)}}
  else{cyl(w,.12,.22,2,bark,0,1,0,6);for(let k=0;k<3;k++){const c=new T.Mesh(new T.IcosahedronGeometry(1.2+r()*.5,0),leaf);c.position.set((r()-.5)*1.3,2.6+r()*.9,(r()-.5)*1.2);c.castShadow=true;w.add(c)}}
  return w}

const sandbags=(g,x,z,len,rows,ry,c)=>{const w=new T.Group();w.position.set(x,0,z);w.rotation.y=ry||0;g.add(w);const m=M(new T.Color(c||0x8a7a58).multiplyScalar(.72));for(let y=0;y<rows;y++)for(let i=0;i<len;i++){const b=box(w,.52,.2,.3,m,(i-len/2)*.5+(y%2)*.25,.1+y*.19,0);b.scale.y=.95;b.rotation.y=(i*37%7-3)*.02}return w};
function wire(g,x0,x1,z,r){const pk=M(0x3a3026),wm=new T.LineBasicMaterial({color:0x2a2a26});for(let x=x0;x<=x1;x+=1.8){const p=cyl(g,.03,.03,1.1,pk,x,.5,z+(r()-.5)*.3,4);p.rotation.z=(r()-.5)*.3}
  for(let k=0;k<3;k++){const pts=[];for(let x=x0;x<=x1;x+=.25)pts.push(new T.Vector3(x,.25+k*.3+Math.sin(x*7+k)*.12,z+Math.cos(x*5+k)*.18));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),wm))}}
function smoke(g,x,z,h,c,r){const m=new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear(),transparent:true,opacity:.45,depthWrite:false,fog:true});for(let k=0;k<9;k++){const s=new T.Mesh(new T.IcosahedronGeometry(1,1),m);const t=k/9;s.position.set(x+t*t*6+(r()-.5),.8+t*h,z);s.scale.setScalar(1.2+t*3.2);g.add(s)}}
function hull(g,x,z,ry,era,c){const w=new T.Group();w.position.set(x,0,z);w.rotation.y=ry;g.add(w);const m=M(c||0x4b5238);box(w,3.4,1,6.4,m,0,.85,0);box(w,3.6,.7,6.6,M(0x2a2a26),0,.4,0);box(w,2.1,.75,2.6,m,0,1.7,-.2);const gun=cyl(w,.08,.1,era>=6?4.6:3.4,m,0,1.75,-2.8,6);gun.rotation.x=PI/2;return w}
function fieldGun(g,x,z,ry,era){const w=new T.Group();w.position.set(x,0,z);w.rotation.y=ry;g.add(w);const m=M(era<=3?0x5a4630:0x4e553a),dk=M(0x2a2622);
  for(const s of[-.85,.85]){const wh=new T.Mesh(new T.TorusGeometry(.55,.07,6,16),era<=3?M(0x5a4630):dk);wh.position.set(s,.55,0);wh.rotation.y=PI/2;w.add(wh)}
  const b=cyl(w,.09,.13,2.6,era<=2?M(0x6a5a3a):M(0x3a3e34),0,.95,-1,8);b.rotation.x=PI/2-.08;box(w,.25,.25,2.6,m,0,.45,1.2).rotation.x=-.25;if(era>=4)box(w,1.6,.9,.06,m,0,1.1,-.1);return w}
function hesco(g,x,z,n,ry){const w=new T.Group();w.position.set(x,0,z);w.rotation.y=ry||0;g.add(w);const m=M(0x9a8a62),f=M(0x6a6a60,{wireframe:true});for(let i=0;i<n;i++){box(w,1,1.3,1,m,i*1.02,.65,0);const fm=new T.Mesh(new T.BoxGeometry(1.02,1.32,1.02),f);fm.position.set(i*1.02,.65,0);w.add(fm)}return w}
function banner(g,x,z,c,h){const p=cyl(g,.03,.03,h||3.2,M(0x5a4630),x,(h||3.2)/2,z,5);const f=new T.Mesh(new T.PlaneGeometry(.9,.6),M(c,{side:T.DoubleSide}));f.position.set(x+.47,(h||3.2)-.4,z);g.add(f)}
function tent(g,x,z,s,c){const t=new T.Mesh(new T.ConeGeometry(1.4*s,1.8*s,4),M(c||0xd8cdb0));t.position.set(x,.9*s,z);t.rotation.y=PI/4;t.castShadow=true;g.add(t)}
function plane(g,x,y,z,era,s){const w=new T.Group();w.position.set(x,y,z);w.scale.setScalar(s||1);g.add(w);const m=M(era>=6?0x6a6e70:0x4e553a,{fog:true});
  const f=cyl(w,.35,.15,6,m,0,0,0,8);f.rotation.z=PI/2;box(w,1.4,.08,8,m,.4,0,0);box(w,.6,.06,2.6,m,-2.7,0,0);box(w,.6,1.1,.06,m,-2.7,.5,0);return w}
function ship(g,x,z,ry,era){const w=new T.Group();w.position.set(x,0,z);w.rotation.y=ry;g.add(w);const m=M(era<=2?0x4a3a2a:0x6a7078);box(w,18,2.2,3.4,m,0,.6,0);box(w,5,2.4,2.4,m,1,2.8,0);
  if(era<=2){for(const mx of[-5,0,5]){cyl(w,.12,.15,11,M(0x3a2e22),mx,6.5,0,5);const s=new T.Mesh(new T.PlaneGeometry(3.4,4.2),M(0xe6dfcc,{side:T.DoubleSide}));s.position.set(mx,7,.1);s.rotation.y=PI/2;w.add(s)}}
  else{cyl(w,.5,.6,3,m,-2,4.8,0,8);cyl(w,.12,.12,6,m,4,6,0,5)}return w}

/* the scene: one per war or battle, reused for every card */
function build(war,div){const ter=D.TER[war.t]||D.TER.grass,td=D.TOD[war.tod]||D.TOD.noon,wx=war.wx,era=war.era,tac=war.tac,r=rng(hash(war.n+'|'+(war.bn||'')+'|'+war.t));
  const g=new T.Group(),out={g,div:new T.Group()};const dust=wx==='dust';const sea=!!(war.battle?war.coastal:false);
  const sk=skyTex(td,wx,dust);out.bg=sk.t;out.fogC=col(sk.h).multiplyScalar(1);out.fog=[7,(wx==='snow'||wx==='rain'||dust||war.tod==='mist')?48:war.tod==='overcast'?70:95];
  out.sun=col(td.sun);out.sunI=Math.max(1.3,td.sunI*.75);out.amb=td.amb;out.zen=col(td.zen);out.el=td.el;out.az=td.az;
  const gm=new T.MeshStandardMaterial({map:groundTex(ter,war.t,r),roughness:1,color:new T.Color(1,1,1).multiplyScalar(ter.dry||ter.snow?.72:.9)});const gp=new T.Mesh(new T.PlaneGeometry(120,120),gm);gp.rotation.x=-PI/2;gp.receiveShadow=true;g.add(gp);
  const T_=war.t,snow=T_==='snow'||wx==='snow',trench=tac==='trench'||(era===4&&T_==='mud');
  // the lie of the land on the horizon
  if(T_==='mountain'||T_==='moor'){const rm=M(T_==='moor'?0x5e5a3e:0x6e6a5a,{flatShading:true});for(let k=0;k<6;k++){const m=new T.Mesh(new T.IcosahedronGeometry(14+r()*10,1),rm);m.position.set(-55+k*22+r()*8,-6,-48-r()*12);m.scale.y=T_==='moor'?.45:.9+r()*.5;g.add(m)}if(snow)for(const c of g.children.slice(-6)){const cap=c.clone();cap.material=M(0xeef2f6,{flatShading:true});cap.scale.multiplyScalar(.55);cap.position.y+=c.scale.y*9;g.add(cap)}}
  if(T_==='desert'||T_==='sand'){const dm=M(ter.g[0]);for(let k=0;k<7;k++){const m=new T.Mesh(new T.SphereGeometry(9+r()*6,12,8),dm);m.position.set(-40+k*13,-6.5,-22-r()*14);m.scale.set(1,.55,.6);m.receiveShadow=true;g.add(m)}}
  if(sea){const w=new T.Mesh(new T.PlaneGeometry(200,60),M(0x3a5a6a,{roughness:.35,metalness:.1}));w.rotation.x=-PI/2;w.position.set(0,.05,-48);g.add(w)}
  // what grows there
  const kind=trench?'dead':ter.trees==='none'?(T_==='grass'?'broad':null):ter.trees;const nT=trench?6:kind==='jungle'?9:kind?7:0;
  for(let i=0;i<nT;i++){const x=(r()-.5)*34,z=-7-r()*24;if(Math.abs(x)<2.5&&z>-12)continue;tree(g,kind,x,z,(kind==='jungle'?1.1:.9)+r()*.5,r,snow)}
  if(ter.grass>.3&&!snow){const gr=M(T_==='steppe'||T_==='veld'?0xa89a5a:T_==='moor'?0x6a5a44:0x5e7a34);for(let i=0;i<70;i++){const b=new T.Mesh(new T.ConeGeometry(.08,.5+r()*.5,3),gr);b.position.set((r()-.5)*14,.25,-1-r()*10);b.rotation.z=(r()-.5)*.5;g.add(b)}}
  if(T_==='mud'||trench){const cm=M(0x3a3026);for(let i=0;i<5;i++){const c=new T.Mesh(new T.TorusGeometry(1.4+r(),.35,5,14),cm);c.rotation.x=-PI/2;c.position.set((r()-.5)*20,.05,-6-r()*16);c.scale.z=.4;g.add(c)}}
  // the works of the age
  const blue=0x2f4f8a;
  if(era<=1){if(tac==='knights'||era===1)for(let i=0;i<9;i++){const s=cyl(g,.05,.02,1.6,M(0x6a5236),-6+i*.7,.6,-4.2,4);s.rotation.x=-.6}
    for(let k=0;k<3;k++)banner(g,-5+k*4.5+r(),-9-r()*6,k%2?0x8a2525:blue,3+r());for(let k=0;k<3;k++)tent(g,-10+k*7+r()*2,-16-r()*6,1,era?0xd8cdb0:0xc8b48a)}
  else if(era<=3){const fm=M(0x6a5236);for(let i=0;i<6;i++){cyl(g,.05,.05,1.1,fm,-6+i*1.6,.55,-4.5,4)}for(const y of[.5,.9])box(g,8,.07,.07,fm,-2,y,-4.5);
    for(let k=0;k<3;k++){const gb=cyl(g,.45,.45,.9,M(0x7a6a44),3+k*.95,.45,-5,10)}banner(g,-6,-11,blue,3.6);if(war.tod!=='mist')smoke(g,9,-22,7,0xb8b0a0,r)}
  else if(trench){sandbags(g,-4.5,-5.5,9,2,.25,0x7a6a48);wire(g,-12,12,-7.5,r);wire(g,-10,10,-11,r);smoke(g,-9,-24,9,0x4a4642,r);smoke(g,11,-28,11,0x5a5650,r)}
  else if(era===5){sandbags(g,-5,-5.5,7,2,.25);const hm=M(0x3a3a36);if(sea)for(let i=0;i<4;i++){const h=new T.Group();h.position.set(-8+i*5,.7,-14);for(let a=0;a<3;a++){const b=box(h,.15,.15,1.9,hm,0,0,0);b.rotation.set(a===0?PI/4:0,a===1?PI/4:0,a===2?PI/2:0);b.rotateX(a===2?PI/4:0)}g.add(h)}
    else{const wm=M(0xa09a8a);for(let i=0;i<5;i++)box(g,1.4,.5+r()*1.3,.5,wm,4+i*1.35,.5,-7,.1)}smoke(g,10,-26,12,0x3a3836,r);if(r()<.7)hull(g,-10,-17,.9,5)}
  else{const ukr=/ukrain|donbas|crimea/i.test(war.n+' '+war.p);if(ukr){sandbags(g,-5,-5.5,7,2,.25,0x5a5a40);for(let i=0;i<10;i++)tree(g,'broad',-18+i*3.6+r(),-26,1+r()*.3,r,snow);hull(g,9,-17,2.2,6,0x4a4a3a);smoke(g,-10,-30,12,0x2e2e2c,r)}
    else if(T_==='desert'||T_==='sand'||dust){hesco(g,-8,-7,6,.2);const tw=M(0xaaa290);for(let i=0;i<3;i++){const b=box(g,1.4,3.2,.3,tw,-8+i*1.5,1.6,-9)}hull(g,10,-17,2.4,6,0xa08a5a);smoke(g,-12,-30,10,0x3a3632,r)}
    else{sandbags(g,-5,-5.5,7,2,.25,0x6a6648);hull(g,10,-17,2.4,6);smoke(g,-11,-28,10,0x3a3836,r)}}
  // the battle's own landmarks, read from its map
  const geo=war.geo||'';for(const part of geo.split('|')){const t=part.trim().split(/\s+/),k=t[0],v=t.slice(1).map(Number);
    if(k==='airport'){const dmg=v[2]>0,gm2=M(dmg?0x4a4c50:0x8a9098),gl=M(dmg?0x1e2226:0x2a4a66,{roughness:.2,metalness:.5}),w=new T.Group();w.position.set(-2,0,-38);g.add(w);
      box(w,34,6,10,gm2,0,3,0);box(w,33.6,3.4,.2,gl,0,3.2,5.05);const roof=box(w,36,.5,11,M(0x6a6e74),0,6.25,0);if(dmg){roof.scale.x=.45;roof.position.x=-9;for(let i=0;i<6;i++){const d=box(w,2+r()*3,.4,2+r()*2,gm2,6+r()*10,.4,6+r()*4);d.rotation.set(r(),r()*3,r())}}
      cyl(w,.9,1.2,dmg?11:19,gm2,22,dmg?5.5:9.5,-2,8);if(!dmg){cyl(w,2.4,2,2.2,gl,22,19.6,-2,8);box(w,40,.05,3,M(0x2e2e30),0,.03,12)}else{smoke(g,-6,-36,14,0x262626,r);smoke(g,10,-40,12,0x2e2e2e,r)}}
    else if(k==='town'){const n=Math.min(7,3+Math.round((v[2]||7)/5)),ruin=era>=4;for(let i=0;i<n;i++){const x=-24+i*(48/n)+r()*3,z=-24-r()*10,w2=3+r()*2,h=3+r()*(era>=5?6:3),wm=M(era<=2?0xb8aa88:0x9a9488);
      const b=box(g,w2,h,4,wm,x,h/2,z);if(!ruin||r()<.4){const rf=new T.Mesh(new T.ConeGeometry(w2*.78,1.8,4),M(era<=3?0x7a4a32:0x5a4a42));rf.position.set(x,h+.9,z);rf.rotation.y=PI/4;rf.scale.z=1.4;g.add(rf)}else{b.scale.y=.6+r()*.3;b.position.y=b.scale.y*h/2}}if(ruin)smoke(g,-14,-30,10,0x3a3632,r)}
    else if(k==='river'||k==='riverx'){const z=k==='river'?Math.min(-12,v[0]):-16,wd=Math.min(14,Math.max(5,v[1]||10));const w=new T.Mesh(new T.PlaneGeometry(160,wd),M(0x3e5a64,{roughness:.25,metalness:.15}));w.rotation.x=-PI/2;w.position.set(0,.04,z-wd/2);g.add(w);
      if(/bridge/.test(part)){const bm=M(era>=4?0x7a7a74:0x8a7a5a);box(g,4,.5,wd+4,bm,-6,1.2,z-wd/2);for(const s of[-1,1])box(g,.15,.6,wd+4,bm,-6+s*1.9,1.7,z-wd/2)}}
    else if(k==='wall'&&era<=3){const wm=M(0x8a8272),z=Math.min(-14,v[0]||-14);box(g,60,5,2,wm,0,2.5,z);for(let x=-29;x<30;x+=2.4)box(g,1.2,1,2,wm,x,5.5,z);box(g,5,9,5,wm,-8,4.5,z)}
    else if((k==='hill'||k==='ridge')&&!/mountain|moor/.test(war.t)){const hm=M(new T.Color(ter.g[1]).multiplyScalar(.85),{flatShading:true});const m=new T.Mesh(new T.SphereGeometry(30,16,8),hm);m.position.set(k==='hill'?(v[0]||0)*.2:0,-22,-62);m.scale.set(k==='ridge'?3:1.2,1,1);g.add(m)}
    else if(k==='woods'&&kind!=='jungle'){for(let i=0;i<8;i++)tree(g,kind&&kind!=='dead'?kind:'broad',(v[0]>0?6:-26)+r()*20,-18-r()*12,1+r()*.4,r,snow)}}
  // weather
  if(wx==='rain'||wx==='snow'){const n=wx==='snow'?500:600,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(r()-.5)*8;pos[i*3+1]=r()*5;pos[i*3+2]=-r()*10+1.2}const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(pos,3));
    if(wx==='snow')g.add(new T.Points(bg,new T.PointsMaterial({color:0xffffff,size:.045,transparent:true,opacity:.9})));else{const lp=new Float32Array(n*6);for(let i=0;i<n;i++){lp.set([pos[i*3],pos[i*3+1],pos[i*3+2],pos[i*3]+.02,pos[i*3+1]-.28,pos[i*3+2]],i*6)}const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(lp,3));g.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:0xb8c4cc,transparent:true,opacity:.45})))}}
  if(snow){const sm=M(0xeef2f6);for(let i=0;i<6;i++){const d=new T.Mesh(new T.SphereGeometry(1.2+r(),10,6),sm);d.position.set((r()-.5)*16,-.7,-3-r()*10);d.scale.y=.4;g.add(d)}}
  out.era=era;out.sea=sea;return out}

/* what each arm brings into the picture behind its soldier */
function divProps(sc,div,war){const g=new T.Group(),id=div&&div.id,era=war.era;if(!id)return g;
  if((id==='art'||id==='aa')&&era>=2)fieldGun(g,2.4,-4.6,-.9,era);
  else if((id==='tank'||id==='arm'||id==='mech')&&era>=4)hull(g,4.6,-9,-.7,era,era>=6?(war.t==='desert'||war.t==='sand'?0xa08a5a:0x4a4a3a):0x4b5238);
  else if((id==='cav'||id==='char')){const h=new T.Group();h.position.set(2.8,0,-5);h.rotation.y=-1.1;g.add(h);const m=M(0x5a3a24);box(h,.6,.7,1.9,m,0,1.3,0);for(const[x,z]of[[-.2,-.7],[.2,-.7],[-.2,.7],[.2,.7]])box(h,.14,1,.14,m,x,.5,z);const n=box(h,.3,.9,.35,m,0,1.9,-1);n.rotation.x=-.6;box(h,.28,.3,.6,m,0,2.2,-1.35)}
  else if(id==='air'||id==='para'||id==='door'){if(era>=4)plane(g,-3,9,-26,era,1.4)}
  else if(id==='navy'||id==='bb'||id==='ship'||id==='cox'||id==='mar'){const w=new T.Mesh(new T.PlaneGeometry(200,40),M(0x3a5a6a,{roughness:.3}));w.rotation.x=-PI/2;w.position.set(0,.06,-34);g.add(w);ship(g,6,-36,-.3,era)}
  else if(id==='med'){const b=new T.Group();b.position.set(2.6,0,-4);b.rotation.y=-.4;g.add(b);box(b,.6,.12,2,M(0x6a6448),0,.35,0);for(const x of[-.32,.32])box(b,.05,.05,2.6,M(0x4a3a2a),x,.36,0)}
  else if(id==='mg'&&era>=4)sandbags(g,2.4,-2.6,5,2,-.3);
  return g}

window.NMLPV={build,divProps}})();
