/* No Man's Land — airliners on the apron.
   A narrow-body twinjet you can walk up to: climb the airstairs, open the forward door (E), go forward past the galley and the
   lavatory, open the flight-deck door (E) and take the captain's seat. Soldiers may be hiding aboard: clear her first.
   The aeroplane: a drooped nose with a six-pane windscreen, real cabin windows, swept wings with flaps, ailerons and spoilers that
   move, a fin with a rudder and a tailplane with elevators, two turbofans whose fans turn and whose reversers open, gear that
   retracts into its wells, nav lights, beacons and strobes. All the glass breaks: shoot it, blast it or smash it.
   Flying her (fly-by-wire "normal law": she holds the attitude you leave her in, limits bank and pitch, won't let you stall):
     Shift / Ctrl  thrust up / down (Ctrl at idle: reversers on the ground, speed brakes in the air)
     W / S  yoke (nose down / up)      A / D  roll (on the ground: nose-wheel steering)
     F / R  flaps down / up (UP·1·2·3·FULL)     G  gear     Space  brakes     P  autopilot     V  cockpit / outside view
     E  on the ground: leave the seat (she brakes to a stop for you); in the air: engage the autopilot, run back and jump
   She helps you: flaps are set for take-off when you sit down, the first officer calls the speeds, the gear comes up on a
   positive climb and goes down on approach if you forget, flap load relief stops you tearing the flaps off, alpha floor
   gives you full thrust before a stall. */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,V3=THREE.Vector3,PI=Math.PI,P=G.P;
const rand=G.rand,clamp=G.clamp,lerp=G.lerp;
const FL=3.2;                 // cabin floor above the ground (door sill height)
const AX=FL+.6;               // the fuselage's axis
const DOORX=12.3;             // forward left door, local x
const CDX=13.9;               // the flight-deck bulkhead and its door
const EYE=new V3(15.05,FL+1.25,-.55);
G.airliners=[];
let LH=null,CUE=null;         // the flight HUD, the big cue in the middle of the screen
const KT=1.944,FT=3.281,GRAV=9.81;
const FLN=['UP','1','2','3','FULL'],FDEF=[0,.17,.26,.35,.6],VFE=[999,118,103,95,91];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const say=(k,t,p=6,gap=6)=>{try{G.vws&&G.vws.say(k,t,p,gap,false)}catch(e){}};
// the cabin windows: stations along the fuselage, none where the doors are
const WINS=[];for(let lx=-13.4;lx<11.6;lx+=.53){if(Math.abs(lx-DOORX)<.75||Math.abs(lx-4.2)<.2||Math.abs(lx-1.4)<.2)continue;WINS.push(+lx.toFixed(3))}
const WA=.2513;               // window centre: this far above the horizontal, round the fuselage

/* ---------------- textures ---------------- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctex=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
// u: round the fuselage (0 right side, .25 top, .5 left side, .75 belly); v: along it (canvas top = tail, bottom = nose)
const UV={py:lx=>(1-((-1-lx)+15)/30)*1024,u:(a,side)=>side>0?((a/(2*PI))+1)%1:(PI-a)/(2*PI)};
function rectU(x,u0,u1,y0,y1,fn){if(u1<u0)u1+=1;for(const o of[-1,0,1])fn((u0+o)*1024,y0,(u1-u0)*1024,y1-y0)}
function liveryTex(burnt){const W=1024,H=1024,c=cv(W,H),x=c.getContext('2d');
  x.fillStyle=burnt?'#3a3632':'#f2f2ee';x.fillRect(0,0,W,H);x.fillStyle=burnt?'#26231f':'#b8bcc0';x.fillRect(W*.6,0,W*.3,H);
  if(!burnt){x.fillStyle='#24468c';x.fillRect(W*.955,0,W*.03,H);x.fillRect(W*.515,0,W*.03,H);x.fillStyle='#c83a2c';x.fillRect(W*.985,0,W*.008,H);x.fillRect(W*.545,0,W*.008,H);
    // panel lines at the frame stations
    x.strokeStyle='rgba(120,124,130,.22)';x.lineWidth=1;for(let lx=-15.5;lx<14;lx+=.53){const y=UV.py(lx);x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}}
  // doors (both sides) and overwing exits: outlines; the forward left door is cut right out so it can open
  const door=(lx,w,a0,a1,cut)=>{for(const sd of[1,-1]){const u0=UV.u(sd>0?a0:a1,sd),u1=UV.u(sd>0?a1:a0,sd),y=UV.py(lx),hw=w/30*1024/2;
    rectU(x,u0,u1,y-hw,y+hw,(X,Y,w2,h2)=>{x.strokeStyle=burnt?'#111':'#7e8286';x.lineWidth=3;x.strokeRect(X,Y,w2,h2);if(cut&&sd<0)x.clearRect(X+1,Y+1,w2-2,h2-2)})}};
  door(DOORX,.9,-.305,.74,true);door(-14.6,.9,-.305,.74,false);door(4.2,.55,-.125,.385,false);door(1.4,.55,-.125,.385,false);
  // the cabin windows: a grey frame, then cut through so the glass (and what is behind it) shows
  const hw=4.3,a0=.161,a1=.336;
  for(const sd of[1,-1])for(const lx of WINS.concat([4.2,1.4])){const y=UV.py(lx),u0=UV.u(sd>0?a0:a1,sd),u1=UV.u(sd>0?a1:a0,sd);
    rectU(x,u0-.004,u1+.004,y-hw-2,y+hw+2,(X,Y,w2,h2)=>{x.fillStyle=burnt?'#141210':'#9a9ea4';x.beginPath();x.roundRect?x.roundRect(X,Y,w2,h2,5):x.rect(X,Y,w2,h2);x.fill()});
    rectU(x,u0,u1,y-hw,y+hw,(X,Y,w2,h2)=>{x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.roundRect?x.roundRect(X,Y,w2,h2,4):x.rect(X,Y,w2,h2);x.fill();x.restore()})}
  // a made-up carrier's name above the windows
  if(!burnt){x.fillStyle='#24468c';x.font='bold 44px Georgia,serif';for(const sd of[1,-1]){x.save();x.translate(UV.u(.62,sd)*W,UV.py(sd>0?-2:6));x.rotate(sd>0?PI/2:-PI/2);x.textAlign='left';x.fillText('NORTHWIND',0,0);x.restore()}}
  if(burnt){for(let k=0;k<40;k++){x.fillStyle=`rgba(0,0,0,${.3+Math.random()*.5})`;x.beginPath();x.ellipse(Math.random()*W,Math.random()*H,20+Math.random()*90,30+Math.random()*140,0,0,PI*2);x.fill()}}
  return ctex(c)}
// the cabin lining: an alpha map with the window reveals and the door opening cut out of it
function liningAlpha(){const c=cv(1024,1024),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1024,1024);x.fillStyle='#000';
  for(const sd of[1,-1])for(const lx of WINS.concat([4.2,1.4])){const y=UV.py(lx),u0=UV.u(sd>0?.14:.36,sd),u1=UV.u(sd>0?.36:.14,sd);rectU(x,u0,u1,y-5.5,y+5.5,(X,Y,w,h)=>x.fillRect(X,Y,w,h))}
  {const y=UV.py(DOORX),hw=.9/30*1024/2;rectU(x,UV.u(.74,-1),UV.u(-.305,-1),y-hw,y+hw,(X,Y,w,h)=>x.fillRect(X,Y,w,h))}
  return ctex(c,false)}
function glowTex(){const c=cv(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.75)');g.addColorStop(.5,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return ctex(c)}
let GLOW=null;
function switches(w,h,seed){const c=cv(w,h),x=c.getContext('2d');x.fillStyle='#2b3034';x.fillRect(0,0,w,h);let r=seed;const R=()=>(r=(r*9301+49297)%233280)/233280;
  for(let py=6;py<h-14;py+=Math.round(h/7)){x.strokeStyle='rgba(255,255,255,.35)';x.strokeRect(4,py-3,w-8,h/7-4);for(let px=10;px<w-20;px+=26){x.fillStyle='#111';x.fillRect(px,py+4,18,14);const on=R();x.fillStyle=on<.15?'#ffb020':on<.25?'#40d0ff':on<.3?'#40ff60':'#1c1c1c';x.fillRect(px+3,py+6,12,4);x.fillStyle='#ddd';x.fillRect(px+4,py+12,10,1)}}
  return ctex(c)}

/* ---------------- shapes ---------------- */
function mat(hex,o={}){return A.mat(hex,o)}
// a surface swept round the fuselage axis: pt(s, t) gives the point; keep(s, t) says which cells stay
function tube(N,M,pt,keep,col){const pos=[],idx=[],cl=[];for(let i=0;i<=N;i++){const s=i/N;for(let j=0;j<=M;j++){const t=-PI+2*PI*j/M,p=pt(s,t);pos.push(p[0],p[1],p[2]);if(col){const c=col(s,t);cl.push(c[0],c[1],c[2])}}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){if(keep&&!keep((i+.5)/N,-PI+2*PI*(j+.5)/M))continue;const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();return g}
// the nose, 4.4 m from the cabin's front frame to the radome tip: the crown runs forward over the flight deck, drops steeply down
// the raked windscreen, then the radome droops to the tip. Knots: [s, crown, keel, half-width], relative to the fuselage axis
const NL=4.4,NK=[[0,2,-2,2],[.15,1.97,-1.99,1.99],[.28,1.8,-1.96,1.95],[.36,1.55,-1.93,1.88],[.45,1.0,-1.88,1.72],[.53,.5,-1.8,1.5],[.65,.2,-1.68,1.2],[.77,-.08,-1.5,.86],[.88,-.38,-1.22,.55],[.96,-.62,-1.0,.25],[1,-.78,-.86,.04]];
const cr=(p0,p1,p2,p3,t)=>.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
function nk(s){let i=0;while(i<NK.length-2&&s>NK[i+1][0])i++;const a=NK[Math.max(0,i-1)],b=NK[i],c=NK[i+1],d=NK[Math.min(NK.length-1,i+2)],t=clamp((s-b[0])/(c[0]-b[0]),0,1);return[cr(a[1],b[1],c[1],d[1],t),cr(a[2],b[2],c[2],d[2],t),cr(a[3],b[3],c[3],d[3],t)]}
const noseP=d=>(s,t)=>{const[tp,bt,hw]=nk(s),rv=Math.max(0,(tp-bt)/2+d),rh=Math.max(0,hw+d);return[14+NL*s,AX+(tp+bt)/2+rv*Math.cos(t),rh*Math.sin(t)]};
// the flight-deck glazing: two windscreens, two sliding side windows, two aft side windows; the posts between stay skin
function paneOf(s,t){const[tp,bt]=nk(s),yr=(tp+bt)/2+(tp-bt)/2*Math.cos(t),at=Math.abs(t),sd=t>0?1:0;
  if(s>.37&&s<.53&&yr>.3&&at>.03&&at<1.15)return sd;
  if(s>.2&&s<.35&&yr>.45&&yr<1.35&&at>.6)return 2+sd;
  if(s>.06&&s<.18&&yr>.5&&yr<1.3&&at>.6)return 4+sd;return -1}
// the tail cone sweeps up to the APU exhaust
const TL=7.6,tR=s=>2*(1-.82*Math.pow(s,1.15)),tY=s=>1.05*Math.pow(s,1.4);
const tailP=(s,t)=>{const r=tR(s);return[-16-TL*s,AX+tY(s)+r*Math.cos(t),r*Math.sin(t)]};
// lifting surfaces: an aerofoil lofted between stations {le, te, n (thickness direction), t (thickness / chord)}, over a chord range
function foilT(xi,t){xi=clamp(xi,0,1);return 5*t*(.2969*Math.sqrt(xi)-.126*xi-.3516*xi*xi+.2843*xi*xi*xi-.1036*xi*xi*xi*xi)}
function foilPt(s,xi,up){const ch=s.le.distanceTo(s.te),cam=.1*xi*(1-xi)*ch*(s.cam==null?1:s.cam),th=foilT(xi,s.t)*ch;return s.le.clone().lerp(s.te,xi).addScaledVector(s.n,cam+(up?th:-th))}
function loft(st,x0,x1,nc,cap){const K=nc*2,pos=[],idx=[];
  for(const s of st)for(let k=0;k<K;k++){const up=k<nc,j=up?nc-1-k:k-nc,u=j/(nc-1),xi=x0+(x1-x0)*(.5-.5*Math.cos(PI*u)),p=foilPt(s,xi,up);pos.push(p.x,p.y,p.z)}
  for(let i=0;i<st.length-1;i++)for(let k=0;k<K;k++){const a=i*K+k,b=i*K+(k+1)%K,c=a+K,d=b+K;idx.push(a,b,c,b,d,c)}
  if(cap)for(const i of cap===2?[0,st.length-1]:[st.length-1]){const c0=pos.length/3;let cx=0,cy=0,cz=0;for(let k=0;k<K;k++){cx+=pos[(i*K+k)*3];cy+=pos[(i*K+k)*3+1];cz+=pos[(i*K+k)*3+2]}pos.push(cx/K,cy/K,cz/K);for(let k=0;k<K;k++)idx.push(c0,i*K+k,i*K+(k+1)%K)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// a control surface hung on a hinge along its leading edge, so it can be deflected
function hinged(g,geo,s0,s1,x0,m,kind,sd){const a=foilPt(s0,x0,true).lerp(foilPt(s0,x0,false),.5),b=foilPt(s1,x0,true).lerp(foilPt(s1,x0,false),.5);
  const pv=new THREE.Group();pv.position.copy(a);g.add(pv);const me=new THREE.Mesh(geo,m);me.position.copy(a).negate();pv.add(me);
  const ax=b.clone().sub(a).normalize();return{pv,ax,kind,sd,sgn:kind==='rudder'?Math.sign(ax.y):Math.sign(ax.z)||1}}
const surface=(g,s0,s1,x0,x1,m,kind,sd)=>hinged(g,loft([s0,s1],x0,x1,6,2),s0,s1,x0,m,kind,sd);
// a spoiler: a thin panel lying on the upper surface, hinged at its front edge
function spoiler(g,s0,s1,m,sd){const p=[foilPt(s0,.56,true),foilPt(s1,.56,true),foilPt(s1,.735,true),foilPt(s0,.735,true)].map(v=>v.add(new V3(0,.012,0))),geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([...p[0].toArray(),...p[1].toArray(),...p[2].toArray(),...p[0].toArray(),...p[2].toArray(),...p[3].toArray()],3));geo.computeVertexNormals();
  const pv=new THREE.Group();pv.position.copy(p[0]);g.add(pv);const me=new THREE.Mesh(geo,m);me.position.copy(p[0]).negate();pv.add(me);const ax=p[1].clone().sub(p[0]).normalize();return{pv,ax,kind:'spl',sd,sgn:Math.sign(ax.z)||1}}
// a lathe about the x axis: pts are [radius, x]
function lathe(pts,seg,m){const g=new THREE.LatheGeometry(pts.map(([r,a])=>new THREE.Vector2(Math.max(.001,r),a)),seg);const me=new THREE.Mesh(g,m);me.rotation.z=-PI/2;return me}
const box=(w,h,d,m,par,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);par.add(b);return b};
const cyl=(r0,r1,h,m,par,seg=12)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,seg),m);par.add(c);return c};

/* ---------------- the aeroplane ---------------- */
function build(burnt){const g=new THREE.Group(),liv=liveryTex(burnt);GLOW=GLOW||glowTex();
  const DS=THREE.DoubleSide,white=burnt?0x3a3632:0xf2f2ee;
  const skin=new THREE.MeshStandardMaterial({map:liv,roughness:burnt?.9:.38,metalness:burnt?.1:.25,alphaTest:.5}),
    paint=new THREE.MeshStandardMaterial({color:white,roughness:burnt?.9:.38,metalness:burnt?.1:.25,side:DS}),
    lining=new THREE.MeshStandardMaterial({color:burnt?0x3a3530:0xd8d2c4,emissive:burnt?0:0x3c3a34,roughness:.9}),grey=mat(burnt?0x2a2724:0xc4c8cc,{map:A.tex.metal,r:.45,m:.35}),wingM=new THREE.MeshStandardMaterial({color:burnt?0x2a2724:0xbcc2c8,map:A.tex.metal,roughness:.42,metalness:.45,side:DS}),
    dark=mat(0x1b1c1e,{r:.7}),blue=new THREE.MeshStandardMaterial({color:burnt?0x1e1c1a:0x24468c,map:A.tex.metal,roughness:.5,metalness:.2,side:DS}),tyre=mat(0x161616,{r:.95}),
    chrome=mat(0xd8dde2,{m:.9,r:.15}),gearM=mat(burnt?0x2a2724:0x9aa0a6,{m:.6,r:.35}),cockpitM=new THREE.MeshStandardMaterial({color:burnt?0x1a1816:0x3c4146,roughness:.85,side:DS});
  const glassOn=!burnt&&G.glass;
  // --- the fuselage: the barrel, its lining, the nose and the tail cone ---
  const fus=new THREE.Mesh(new THREE.CylinderGeometry(2,2,30,48,1,true),skin);fus.rotation.z=PI/2;fus.position.set(-1,AX,0);g.add(fus);
  const inner=new THREE.Mesh(new THREE.CylinderGeometry(1.94,1.94,30,32,1,true),new THREE.MeshStandardMaterial({color:burnt?0x2c2824:0xe4dfd2,emissive:burnt?0:0x4a4740,roughness:.9,side:THREE.BackSide,alphaMap:liningAlpha(),alphaTest:.5}));inner.rotation.z=PI/2;inner.position.copy(fus.position);g.add(inner);
  const nose=new THREE.Mesh(tube(80,192,noseP(0),(s,t)=>paneOf(s,t)<0,(s,t)=>{const y=Math.cos(t);return burnt?[.23,.21,.2]:s>.93?[.55,.57,.6]:y<-.59?[.66,.68,.71]:(y>-.28&&y<-.09&&s<.7)?[.08,.17,.42]:[.89,.89,.86]}),
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:burnt?.9:.38,metalness:burnt?.1:.25,side:DS}));g.add(nose);
  g.add(new THREE.Mesh(tube(80,192,noseP(-.05),(s,t)=>paneOf(s,t)<0&&s<.86),cockpitM));
  // the six windscreen panes, each its own piece of glass
  const wsM=new THREE.MeshStandardMaterial({color:0x9fb8c8,roughness:.03,metalness:.55,transparent:true,opacity:.24,side:DS,depthWrite:false});
  const panes=[];if(!burnt)for(let id=0;id<6;id++){const me=new THREE.Mesh(tube(80,192,noseP(-.012),(s,t)=>paneOf(s,t)===id),wsM);g.add(me);panes.push(me);if(glassOn)G.glass.mesh(me,{w:.8,h:.6})}
  const tail=new THREE.Mesh(tube(30,64,tailP,null,(s,t)=>{const y=Math.cos(t);return burnt?[.23,.21,.2]:y<-.59?[.66,.68,.71]:[.89,.89,.86]}),nose.material);g.add(tail);
  {const apu=lathe([[.36,0],[.34,-.25],[.28,-.3],[.2,-.3]],16,mat(0x3a3c40,{m:.5,r:.5}));apu.position.set(-16-TL,AX+tY(1),0);g.add(apu)}
  // the wing-to-body fairing
  {const bf=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),paint);bf.scale.set(7.2,.62,2.35);bf.position.set(-.6,2.25,0);g.add(bf)}
  // --- the wings: lofted aerofoils with a kinked trailing edge, dihedral, sharklets; flaps, ailerons and spoilers move ---
  const surf=[],wingSt=(eta,sd)=>{const z=16.6*eta,y=2.1+.105*z,le=4.0-10.4*eta,te=eta<.36?-4.4:-4.4-3.6*(eta-.36)/.64;return{le:new V3(le,y,sd*z),te:new V3(te,y-.03,sd*z),n:new V3(0,1,0),t:.15-.05*eta}};
  const wing=[],ETA=[0,.06,.12,.2,.28,.36,.44,.52,.6,.68,.76,.84,.92,1];
  for(const sd of[1,-1]){const w=new THREE.Mesh(loft(ETA.map(e=>wingSt(e,sd)),0,.74,14,1),wingM);g.add(w);wing.push(w);
    for(const[a,b]of[[0,.1],[.36,.38],[.64,.66],[.92,1]])g.add(new THREE.Mesh(loft([wingSt(a,sd),wingSt(b,sd)],.74,1,5,b===1?1:0),wingM));
    surf.push(surface(g,wingSt(.1,sd),wingSt(.36,sd),.74,1,wingM,'flap',sd),surface(g,wingSt(.38,sd),wingSt(.64,sd),.74,1,wingM,'flap',sd),surface(g,wingSt(.66,sd),wingSt(.92,sd),.74,1,wingM,'ail',sd));
    for(const[a,b]of[[.2,.3],[.3,.33],[.4,.5],[.5,.62]])surf.push(spoiler(g,wingSt(a,sd),wingSt(b,sd),wingM,sd));
    // the sharklet
    const tip=wingSt(1,sd),top={le:new V3(-7.9,tip.le.y+1.9,sd*16.95),te:new V3(-8.85,tip.le.y+1.9,sd*16.95),n:new V3(0,0,sd),t:.08,cam:0};tip.n=new V3(0,0,sd);tip.t=.08;tip.cam=0;
    g.add(new THREE.Mesh(loft([tip,top],0,1,8,2),blue));
    // flap-track fairings under the trailing edge
    for(const e of[.2,.44,.58,.74]){const s=wingSt(e,sd),ft=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),wingM);ft.scale.set(1.3,.2,.14);ft.position.copy(s.te).add(new V3(.6,-.2,0));g.add(ft)}}
  // --- the engines: inlet lip, fan with its blades and spinner, fan cowl, reverser sleeve, core and exhaust plug, pylon ---
  const engines=[],nacM=new THREE.MeshStandardMaterial({color:burnt?0x26231f:0xdadcde,roughness:.38,metalness:.4,side:DS}),inM=new THREE.MeshStandardMaterial({color:0x3a3d40,roughness:.5,metalness:.6,side:DS});
  for(const sd of[1,-1]){const eg=new THREE.Group();eg.position.set(2.3,1.45,sd*5.64);g.add(eg);
    eg.add(lathe([[.86,2.02],[.95,1.96],[1.0,1.8],[1.03,1.3],[1.02,.6],[.97,-.1],[.93,-.32]],28,nacM));
    eg.add(lathe([[.86,2.02],[.83,1.9],[.8,1.4],[.78,1.2]],28,inM));
    const fan=new THREE.Group();fan.position.x=1.2;eg.add(fan);const bm=mat(burnt?0x202020:0x8a9096,{m:.8,r:.3});
    for(let i=0;i<22;i++){const p=new THREE.Group();p.rotation.x=i*2*PI/22;fan.add(p);const b=box(.02,.62,.17,bm,p,0,.47,0);b.rotation.y=.55}
    const spin=new THREE.Mesh(new THREE.ConeGeometry(.24,.5,18),mat(burnt?0x222222:0xe8e8e8,{m:.3,r:.3}));spin.rotation.z=-PI/2;spin.position.x=.27;fan.add(spin);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(.79,24),mat(0x121314,{r:.8}));disc.rotation.y=PI/2;disc.position.x=1.1;eg.add(disc);
    const sleeve=lathe([[.93,-.3],[.88,-.6],[.8,-.95]],28,nacM);eg.add(sleeve);eg.add(lathe([[.85,-.28],[.85,-.6]],28,mat(0x1a1a1a,{r:.8})));
    eg.add(lathe([[.66,-.8],[.64,-1.3],[.52,-1.85],[.47,-1.95]],24,mat(burnt?0x262321:0x9ea2a6,{m:.7,r:.35})));
    eg.add(lathe([[.4,-1.75],[.26,-2.25],[.04,-2.6]],18,mat(0x4a4038,{m:.6,r:.5})));
    const py=new THREE.Mesh(new THREE.BoxGeometry(3.4,.75,.24),wingM);py.position.set(-.5,1.02,0);py.rotation.z=.07;eg.add(py);
    engines.push({eg,fan,sleeve})}
  // --- the tail: the fin and rudder, the tailplanes and elevators ---
  const finSt=e=>({le:new V3(-15.2-5.8*e,AX+1.3+6.3*e,0),te:new V3(-21.4-2.2*e,AX+1.3+6.3*e,0),n:new V3(0,0,1),t:.12-.03*e,cam:0});
  g.add(new THREE.Mesh(loft([0,.25,.5,.75,1].map(finSt),0,.68,10,1),blue));surf.push(surface(g,finSt(.03),finSt(.97),.68,1,blue,'rudder',0));
  g.add(new THREE.Mesh(loft([finSt(.97),finSt(1)],.68,1,5,1),blue));g.add(new THREE.Mesh(loft([finSt(0),finSt(.03)],.68,1,5,0),blue));
  const stabSt=(e,sd)=>{const z=6.3*e;return{le:new V3(-18.0-4.2*e,AX+.45+.07*z,sd*z),te:new V3(-21.9-1.8*e,AX+.45+.07*z,sd*z),n:new V3(0,1,0),t:.11-.02*e,cam:0}};
  for(const sd of[1,-1]){g.add(new THREE.Mesh(loft([0,.33,.66,1].map(e=>stabSt(e,sd)),0,.68,10,1),wingM));surf.push(surface(g,stabSt(.1,sd),stabSt(.98,sd),.68,1,wingM,'elev',sd))}
  // --- landing gear: the nose leg folds forward, the mains fold inboard into the belly ---
  const gearG={nose:null,mains:[],wheels:[],doors:[]};
  const wheel=(par,x,y,z,r,w)=>{const wg=new THREE.Group();wg.position.set(x,y,z);par.add(wg);const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,20),tyre);t.rotation.x=PI/2;wg.add(t);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.55,w+.02,10),gearM);hub.rotation.x=PI/2;wg.add(hub);box(r*.9,.05,w+.04,dark,wg,0,0,0);gearG.wheels.push({wg,r});return wg};
  {const pv=new THREE.Group();pv.position.set(11.6,1.95,0);g.add(pv);gearG.nose=pv;const L=1.57;
    cyl(.09,.09,.95,gearM,pv).position.y=-.47;cyl(.065,.065,.75,chrome,pv).position.y=-L+.5;
    box(.08,.04,.5,gearM,pv,0,-L+.02,0);for(const z of[-.22,.22])wheel(pv,0,-L,z,.38,.22);box(.3,.05,.06,gearM,pv,.12,-L+.35,0);
    const br=cyl(.035,.035,1.1,gearM,pv);br.position.set(-.45,-.45,0);br.rotation.z=-.85;
    for(const sd of[1,-1]){const h=new THREE.Group();h.position.set(12.3,1.86,sd*.36);g.add(h);box(1.6,.03,.34,paint,h,0,-.01,-sd*.17);gearG.doors.push({h,sd})}}
  for(const sd of[1,-1]){const pv=new THREE.Group();pv.position.set(-1.2,2.25,sd*2.9);g.add(pv);const L=1.67;
    cyl(.12,.12,1.05,gearM,pv).position.y=-.52;cyl(.085,.085,.75,chrome,pv).position.y=-L+.42;
    box(.14,.1,.95,gearM,pv,0,-L,0);for(const z of[-.42,.42])wheel(pv,0,-L,z,.58,.36);
    box(.5,.05,.07,gearM,pv,.18,-L+.5,0);const br=cyl(.05,.05,1.5,gearM,pv);br.position.set(0,-.55,-sd*.55);br.rotation.x=sd*.9;
    box(.8,1.05,.03,paint,pv,0,-.62,sd*.2);gearG.mains.push({pv,sd})}
  // --- lights: red to port, green to starboard, white on the tail; red beacons; white strobes; landing lights ---
  const spr=(hex,s,x,y,z)=>{const m=new THREE.SpriteMaterial({map:GLOW,color:hex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});const sp=new THREE.Sprite(m);sp.scale.setScalar(s);sp.position.set(x,y,z);g.add(sp);return sp};
  const tipY=2.1+.105*16.6;const lights=burnt?null:{nav:[spr(0xff2020,.9,-7.0,tipY,-16.75),spr(0x20ff40,.9,-7.0,tipY,16.75),spr(0xffffff,.8,-16-TL-.35,AX+tY(1),0)],
    bcn:[spr(0xff2a10,1.4,-2,AX+2.04,0),spr(0xff2a10,1.4,3,1.66,0)],str:[spr(0xffffff,3,-7.3,tipY,-16.8),spr(0xffffff,3,-7.3,tipY,16.8),spr(0xffffff,2.2,-16-TL-.4,AX+tY(1),0)],
    land:[spr(0xfff4dc,2.2,3.0,2.2,-2.8),spr(0xfff4dc,2.2,3.0,2.2,2.8),spr(0xfff4dc,1.4,11.75,.7,0)]};
  // --- the cabin: carpet, seat rows (instanced), bins, the service strip, galleys and lavatories, exit signs ---
  const flo=new THREE.Mesh(new THREE.PlaneGeometry(29.6,3.7),mat(burnt?0x221f1c:0x3a4a6a,{map:A.tex.fabric,r:.95}));flo.rotation.x=-PI/2;flo.position.set(-1.1,FL+.01,0);g.add(flo);
  const ais=new THREE.Mesh(new THREE.PlaneGeometry(25,.55),mat(burnt?0x1c1a18:0x6a2a34,{map:A.tex.fabric,r:.95}));ais.rotation.x=-PI/2;ais.position.set(-1.6,FL+.012,0);g.add(ais);
  {const seatM=mat(burnt?0x1c1a18:0xffffff,{map:A.tex.fabric,r:.9}),headM=mat(burnt?0x221f1c:0xe8e6e0,{map:A.tex.fabric,r:.9}),frameM=mat(burnt?0x1a1816:0x4a4e54,{m:.5,r:.5}),scrM=mat(0x0a0c10,{r:.2,m:.3});
    const seats=[];for(let x=-13.8;x<7;x+=.81)for(const z of[-1.55,-1.05,-.55,.55,1.05,1.55])seats.push([x,z,1,0]);for(const x of[7.75,8.8,9.85])for(const z of[-1.38,-.8,.8,1.38])seats.push([x,z,1.25,1]);const N=seats.length;
    const parts=[[new THREE.BoxGeometry(.48,.13,.46),seatM],[new THREE.BoxGeometry(.09,.74,.46),seatM],[new THREE.BoxGeometry(.1,.2,.4),headM],[new THREE.BoxGeometry(.3,.32,.05),frameM],[new THREE.BoxGeometry(.42,.05,.05),frameM],[new THREE.BoxGeometry(.01,.12,.18),scrM]].map(([ge,m])=>new THREE.InstancedMesh(ge,m,N));
    const mm=new THREE.Matrix4(),tl=new THREE.Matrix4(),up3=new THREE.Matrix4().makeTranslation(0,.3,0),scr=new THREE.Matrix4().makeTranslation(-.05,.12,0);let n=0;
    const wsc=new THREE.Matrix4(),eco=new THREE.Color(0x2a3e72),biz=new THREE.Color(0x4a3a34);for(const[x,z,w,b]of seats){wsc.makeScale(1,1,w);tl.makeRotationZ(burnt?rand(-.5,.4):b?-.2:-.12);mm.makeTranslation(x,FL+.44,z).multiply(wsc);parts[0].setMatrixAt(n,mm);if(!burnt)for(const pi of[0,1])parts[pi].setColorAt(n,b?biz:eco);
      mm.makeTranslation(x-.27,FL+.93,z).multiply(tl).multiply(wsc);parts[1].setMatrixAt(n,mm);parts[2].setMatrixAt(n,mm.clone().multiply(up3));parts[5].setMatrixAt(n,mm.clone().multiply(scr));
      mm.makeTranslation(x,FL+.2,z);parts[3].setMatrixAt(n,mm);mm.makeTranslation(x-.02,FL+.68,z+(z>0?.24:-.24)*w);parts[4].setMatrixAt(n,mm);n++}
    for(const p of parts){p.castShadow=false;p.receiveShadow=true;g.add(p)}}
  // overhead bins, tucked up under the curve of the roof, and the passenger service strip beneath them
  for(const s of[-1,1]){const bn=new THREE.Mesh(new THREE.BoxGeometry(25,.4,.5),lining);bn.position.set(-1.6,AX+1.3,s*1.05);bn.rotation.x=s*.45;g.add(bn);const ps=box(25,.03,.3,mat(burnt?0x2a2622:0xb8b4aa,{r:.7}),g,-1.6,AX+1.06,s*.92);ps.rotation.x=s*.45}
  if(!burnt){const lm=new THREE.MeshBasicMaterial({color:0xfff3dc});const ls=new THREE.Mesh(new THREE.PlaneGeometry(25,.18),lm);ls.rotation.x=PI/2;ls.position.set(-1.6,FL+2.3,0);g.add(ls);
    const ex=new THREE.MeshBasicMaterial({color:0x20e070});for(const[x,z]of[[DOORX,-.85],[DOORX,.85],[-14.6,-.85],[-14.6,.85],[4.2,-.85],[4.2,.85],[1.4,-.85],[1.4,.85]])box(.04,.08,.24,ex,g,x,FL+2.2,z)}
  const galM=mat(burnt?0x2a2622:0xb8bcc0,{map:A.tex.metal,m:.4,r:.4}),lavM=mat(burnt?0x2a2622:0xd8d4ca,{r:.7});
  for(const s of[-1,1]){box(1.1,2.1,.9,galM,g,-14.85,FL+1.05,s*1.35);box(.02,1.8,.55,lavM,g,-14.29,FL+.95,s*1.3)}
  box(.9,2.1,.9,galM,g,13.4,FL+1.05,1.35);box(.9,2.1,.9,lavM,g,13.4,FL+1.05,-1.35);box(.02,1.85,.6,mat(burnt?0x2a2622:0xc8c2b4,{r:.6}),g,12.94,FL+.97,-1.3);
  if(!burnt)box(.02,.06,.16,new THREE.MeshBasicMaterial({color:0x30d050}),g,12.93,FL+1.95,-1.3);
  // the flight-deck bulkhead and its door (hinged on the right, swings back into the cabin)
  const bh=mat(burnt?0x2a2622:0xc8c4b8,{r:.8});for(const s of[-1,1])box(.1,2.3,1.5,bh,g,CDX,FL+1.15,s*1.2);box(.1,.3,.9,bh,g,CDX,FL+2.15,0);
  const cdoor=new THREE.Group();cdoor.position.set(CDX-.02,FL,.45);g.add(cdoor);{const dm=mat(burnt?0x252220:0xb4b0a4,{r:.6,m:.2});box(.06,2.0,.9,dm,cdoor,0,1.0,-.45);box(.08,.04,.12,mat(0x9a9ea2,{m:.7}),cdoor,-.05,1.0,-.8);
    const ph=new THREE.Mesh(new THREE.CircleGeometry(.02,8),dark);ph.rotation.y=-PI/2;ph.position.set(-.035,1.55,-.45);cdoor.add(ph)}
  // --- the flight deck ---
  box(2.6,.04,2.6,mat(burnt?0x1a1816:0x2e3236,{map:A.tex.fabric,r:.95}),g,15.25,FL-.01,0);
  const pan={c:cv(1600,320)};pan.t=ctex(pan.c);const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.44),new THREE.MeshBasicMaterial({map:pan.t,toneMapped:false}));panel.position.set(16.0,FL+.74,0);panel.rotation.set(0,-PI/2,0);panel.rotateX(-.12);g.add(panel);
  box(.12,.62,2.2,cockpitM,g,16.08,FL+.59,0);
  const fcu={c:cv(1024,64)};fcu.t=ctex(fcu.c);box(.22,.08,1.6,cockpitM,g,16.01,FL+1.0,0);{const fm=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.07),new THREE.MeshBasicMaterial({map:fcu.t,toneMapped:false}));fm.position.set(15.915,FL+.995,0);fm.rotation.y=-PI/2;g.add(fm)}
  // the pedestal with its MCDUs, the thrust levers (with reversers), the flap and speed-brake levers
  box(1.05,.62,.48,cockpitM,g,15.42,FL+.31,0);{const pt=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.46),new THREE.MeshStandardMaterial({map:switches(256,128,7),roughness:.6}));pt.rotation.set(-PI/2,0,-PI/2);pt.position.set(15.42,FL+.625,0);g.add(pt)}
  const thr=new THREE.Group();thr.position.set(15.7,FL+.64,0);g.add(thr);const revs=[];
  for(const s of[-1,1]){box(.04,.3,.05,mat(0x9a9ea2,{m:.6}),thr,0,.15,s*.07);box(.1,.05,.07,dark,thr,0,.3,s*.07);revs.push(box(.06,.04,.04,mat(0xd02020),thr,-.04,.22,s*.07))}
  const flapL=new THREE.Group();flapL.position.set(15.3,FL+.64,.18);g.add(flapL);box(.03,.2,.03,mat(0x9a9ea2,{m:.6}),flapL,0,.1,0);box(.08,.04,.06,mat(0xe8e8e8),flapL,0,.2,0);
  const sbL=new THREE.Group();sbL.position.set(15.3,FL+.64,-.18);g.add(sbL);box(.03,.18,.03,mat(0x9a9ea2,{m:.6}),sbL,0,.09,0);box(.06,.04,.08,dark,sbL,0,.18,0);
  // the overhead panel and the side consoles
  {const ov=new THREE.Mesh(new THREE.BoxGeometry(1.4,.1,1.2),[cockpitM,cockpitM,cockpitM,new THREE.MeshStandardMaterial({map:switches(256,256,3),roughness:.6}),cockpitM,cockpitM]);ov.position.set(14.85,FL+2.1,0);ov.rotation.z=.28;g.add(ov)}
  for(const s of[-1,1]){box(1.3,.14,.3,cockpitM,g,15.2,FL+.62,s*1.32);if(s<0)cyl(.07,.07,.03,dark,g).position.set(15.45,FL+.71,-1.28)}
  // the two seats and the control columns
  const yokes=[],seatC=mat(burnt?0x1a1816:0x3a3c40,{map:A.tex.fabric,r:.9});
  for(const s of[-1,1]){const z=s*.55;box(.5,.14,.5,seatC,g,15.0,FL+.5,z);cyl(.06,.09,.43,gearM,g).position.set(15.0,FL+.215,z);
    box(.14,.85,.52,seatC,g,14.7,FL+1.0,z).rotation.z=-.12;box(.12,.24,.34,seatC,g,14.62,FL+1.55,z);for(const a of[-1,1])box(.38,.05,.06,seatC,g,14.95,FL+.8,z+a*.29);
    const yk=new THREE.Group();yk.position.set(15.72,FL+.25,z);g.add(yk);const col=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.62,8),dark);col.position.y=.31;yk.add(col);
    const wh=new THREE.Group();wh.position.y=.64;yk.add(wh);box(.04,.06,.34,dark,wh,0,0,0);for(const t of[-1,1])box(.04,.18,.05,dark,wh,0,.07,t*.17);yokes.push({yk,wh});
    for(const t of[-1,1])box(.1,.18,.06,dark,g,16.0,FL+.12,z+t*.12)}
  box(.06,.06,.06,dark,g,16.12,FL+1.18,0);   // the standby compass on the centre post
  // --- the forward door, hinged at its front edge, curved to the fuselage ---
  const door=new THREE.Group();door.position.set(DOORX+.45,0,-1.62);g.add(door);
  {const dp=new THREE.Mesh(new THREE.CylinderGeometry(2.005,2.005,.9,14,1,true,2.40,1.05),paint);dp.rotation.z=PI/2;dp.position.set(-.45,AX,1.62);door.add(dp);
    const din=new THREE.Mesh(new THREE.CylinderGeometry(1.95,1.95,.86,14,1,true,2.42,1.0),new THREE.MeshStandardMaterial({color:burnt?0x2a2622:0xcfcabd,roughness:.8,side:THREE.BackSide}));din.rotation.z=PI/2;din.position.copy(dp.position);door.add(din);
    const nrm=new V3(0,.425,-.905),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),nrm),wp=new V3(-.45,AX,1.62).addScaledVector(nrm,2.0);
    const back=new THREE.Mesh(new THREE.PlaneGeometry(.2,.24),dark);back.quaternion.copy(q);back.position.copy(wp).addScaledVector(nrm,-.006);door.add(back);if(glassOn)G.glass.flat(door,wp.clone().addScaledVector(nrm,.006),q,.21,.25);
    box(.2,.05,.05,grey,door,-.75,FL+1.0,-.12)}
  // --- the escape slide, packed away until it's needed ---
  const slide=new THREE.Group();slide.position.set(DOORX,FL,-2.0);slide.visible=false;g.add(slide);
  {const sm=mat(0xf0c020,{r:.6}),L=Math.hypot(5.4,FL),ang=Math.atan2(FL,5.4);const bed=new THREE.Group();bed.rotation.x=-ang;slide.add(bed);
    box(1.0,.1,L,sm,bed,0,0,-L/2);for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,L,10),sm);t.rotation.x=PI/2;t.position.set(s*.6,.12,-L/2);bed.add(t)}}
  // the cabin windows themselves
  if(glassOn)for(const sd of[1,-1])for(const lx of WINS){const nrm=new V3(0,Math.sin(WA),sd*Math.cos(WA)),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),nrm);G.glass.flat(g,new V3(lx,AX,0).addScaledVector(nrm,1.965),q,.26,.36)}
  // --- the details a real one has ---
  const rod=(a,b,r,m,par=g)=>{const d=b.clone().sub(a),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),m);c.position.copy(a).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());par.add(c);return c};
  const NP=(s,t,d=0)=>new V3(...noseP(d)(s,t));
  // leading-edge slats, outboard of the engines and inboard: they run forward and droop when the flaps go down
  for(const sd of[1,-1])for(const[a,b]of[[.07,.31],[.38,.52],[.52,.66],[.66,.8],[.8,.93]]){const s0=wingSt(a,sd),s1=wingSt(b,sd);for(const s of[s0,s1]){s.t*=1.07;s.le.x+=.012}
    const h=hinged(g,loft([s0,s1],0,.13,7,2),s0,s1,.13,wingM,'slat',sd);h.base=h.pv.position.clone();h.fwd=s0.le.clone().sub(s0.te).setY(0).normalize();surf.push(h)}
  // windscreen wipers, parked along the bottom of the front panes
  const wipM=mat(0x161718,{r:.6});for(const sd of[1,-1]){const p=NP(.535,sd*.56,.03),q=NP(.545,sd*.1,.03);rod(p,q,.012,wipM);rod(p.clone().add(new V3(-.02,.02,0)),q.clone().add(new V3(-.01,.03,0)),.006,wipM);cyl(.03,.03,.03,wipM,g).position.copy(p)}
  // pitot probes and angle-of-attack vanes on the nose; static ports
  for(const sd of[1,-1]){const p=NP(.74,sd*1.72,.0);rod(p,p.clone().add(new V3(.16,0,sd*.05)),.012,chrome);rod(p.clone().add(new V3(.12,0,sd*.04)),p.clone().add(new V3(.26,0,sd*.06)),.007,chrome);
    const v=NP(.66,sd*1.42,.0);const vn=box(.12,.008,.05,chrome,g,v.x-.04,v.y,v.z+sd*.03);vn.rotation.x=sd*.4;
    const st=NP(.3,sd*1.9,.004);const sp=new THREE.Mesh(new THREE.CircleGeometry(.05,10),mat(0x9a9ea4,{m:.6}));sp.position.copy(st);sp.lookAt(st.clone().add(new V3(0,0,sd)));g.add(sp)}
  // blade antennas on the crown and the belly; the static dischargers trailing from the wing tips and the tail
  const antM=mat(burnt?0x2a2724:0xe8e8e4,{r:.5});for(const[x,up]of[[9.5,1],[3.5,1],[-6,1],[6.5,-1],[-4,-1],[-10,-1]]){const a=box(.28,.22,.03,antM,g,x,AX+up*2.1,0);a.rotation.z=up*-.35}
  const dsM=mat(0x202224,{r:.6});for(const sd of[1,-1]){for(const e of[.8,.88,.96]){const t=wingSt(e,sd).te;rod(t,t.clone().add(new V3(-.28,-.01,0)),.008,dsM)}
    for(const e of[.8,.95]){const t=stabSt(e,sd).te;rod(t,t.clone().add(new V3(-.24,0,0)),.007,dsM)}}
  for(const e of[.7,.85,.98]){const t=finSt(e).te;rod(t,t.clone().add(new V3(-.26,0,0)),.007,dsM)}
  // the logo lights on the tailplanes shine up on the fin; a taxi light on the nose leg
  if(lights){lights.nav.push(spr(0xfff0d8,.5,-19.3,AX+.75,1.6),spr(0xfff0d8,.5,-19.3,AX+.75,-1.6));lights.land.push(spr(0xfff4dc,1.0,11.85,1.1,0))}
  // the cabin: shades in the windows (some pulled down), floor-path lighting, a curtain between business and economy
  if(!burnt){const shM=new THREE.MeshStandardMaterial({color:0xe8e4da,roughness:.8,side:DS}),shN=WINS.length*2,shI=new THREE.InstancedMesh(new THREE.PlaneGeometry(.3,.4),shM,shN),mm=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new V3();let n=0;
    for(const sd of[1,-1])for(const lx of WINS){const h=((Math.sin(lx*12.9898+sd*78.233)*43758.5453)%1+1)%1,k=h<.55?.02:h<.8?.5:h<.92?.8:1;const nrm=new V3(0,Math.sin(WA),sd*Math.cos(WA));q.setFromUnitVectors(new V3(0,0,1),nrm);
      const pos=new V3(lx,AX,0).addScaledVector(nrm,1.948).add(new V3(0,.2*(1-k),0).applyQuaternion(q).multiplyScalar(1));sc.set(1,Math.max(.02,k),1);mm.compose(pos,q,sc);shI.setMatrixAt(n++,mm)}
    shI.count=n;g.add(shI);
    const flM=new THREE.MeshBasicMaterial({color:0xffe6b0});for(const z of[-.29,.29])box(24.5,.005,.025,flM,g,-1.6,FL+.016,z);
    const cuM=new THREE.MeshStandardMaterial({color:0x22305a,map:A.tex.fabric,roughness:.95,side:DS});for(const s of[-1,1]){const cu=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.95),cuM);cu.rotation.y=PI/2;cu.position.set(7.05,FL+1.2,s*1.0);g.add(cu)}
    // the seat-belt and no-smoking signs glowing along the service strip
    const sg=new THREE.MeshBasicMaterial({color:0xc8e0ff});for(let x=-13;x<10.5;x+=2.43)for(const s of[-1,1])box(.08,.02,.05,sg,g,x,AX+1.0,s*.86)}
  // the flight deck: sun visors, wipers seen from inside, a dome light
  for(const s of[-1,1]){const v=new THREE.Mesh(new THREE.PlaneGeometry(.5,.28),new THREE.MeshStandardMaterial({color:0x2a2c20,transparent:true,opacity:.55,roughness:.4,side:DS}));v.position.set(15.9,FL+1.78,s*.55);v.rotation.set(0,-PI/2,0);v.rotateX(.5);g.add(v)}
  if(!burnt)box(.25,.02,.12,new THREE.MeshBasicMaterial({color:0xfff2d8}),g,15.0,FL+2.24,0);
  g.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent&&!o.isInstancedMesh;o.receiveShadow=true}});
  return{g,gearG,door,cdoor,slide,yokes,thr,revs,flapL,sbL,pan,fcu,wing,engines,surf,lights,panes}}
// the self-propelled airstairs that stand at the forward door
function stairs(burnt){const g=new THREE.Group(),m=mat(burnt?0x2a2622:0xe0e2e4,{map:A.tex.metal,r:.5,m:.3}),y=mat(burnt?0x241f1b:0xe8c020,{r:.6}),d=mat(0x1b1c1e,{r:.7}),N=13,rise=FL/N,run=.32;
  for(let i=1;i<N;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(1.1,.06,run),m);s.position.set(0,i*rise,-(3.4+(N-i)*run-run/2)+0);g.add(s)}
  const pf=new THREE.Mesh(new THREE.BoxGeometry(1.2,.1,1.4),m);pf.position.set(0,FL,-2.7);g.add(pf);
  for(const s of[-1,1]){const rl=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,Math.hypot(N*run,FL)+.4),y);rl.position.set(s*.58,FL/2+1,-(3.4+N*run/2));rl.rotation.x=-Math.atan2(FL,N*run);g.add(rl);
    for(let k=0;k<=4;k++){const p=new THREE.Mesh(new THREE.BoxGeometry(.04,1,.04),y);const t=k/4;p.position.set(s*.58,FL*(1-t)+.5,-(3.4+N*run*t));g.add(p)}
    const pr=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,1.4),y);pr.position.set(s*.62,FL+1,-2.7);g.add(pr)}
  const ch=new THREE.Mesh(new THREE.BoxGeometry(1.9,.6,N*run+1.6),m);ch.position.set(0,.75,-(3.4+N*run/2));g.add(ch);const cab=new THREE.Mesh(new THREE.BoxGeometry(1.9,1.3,1.4),y);cab.position.set(0,1.5,-(3.4+N*run+.9));g.add(cab);
  // the little cab has windows too
  if(!burnt&&G.glass){G.glass.flat(g,new V3(0,1.75,-(3.4+N*run+1.61)),new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),PI),1.5,.5);for(const s of[-1,1])G.glass.flat(g,new V3(s*.96,1.75,-(3.4+N*run+.9)),new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),s*PI/2),1.0,.5)}
  for(const z of[-3.9,-(3.4+N*run+.4)])for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.25,12),d);w.rotation.z=PI/2;w.position.set(s*.95,.35,z);g.add(w)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}

/* ---------------- the displays ---------------- */
function drawPanel(pl){const{c,t}=pl.m.pan,x=c.getContext('2d'),W=c.width,H=c.height,f=pl.f||{thr:0,n1:0,eng:0,flaps:pl.burnt?0:1,flapPos:0,gearPos:1,hdg:pl.yaw,pitch:0,bank:0,spd:0,y:pl.gy,x:pl.x,z:pl.z};
  x.fillStyle='#24282c';x.fillRect(0,0,W,H);if(pl.burnt){x.fillStyle='#0a0a0a';for(const ox of[40,290,690,1090,1340])x.fillRect(ox,50,220,220);t.needsUpdate=true;return}
  const kt=(f.spd||0)*KT,alt=Math.max(0,((f.y||0)-G.H(f.x,f.z))*FT),hdg=((-(f.hdg||0)*180/PI+90)%360+360)%360,ap=f.ap;
  const scr=(ox,fn)=>{x.save();x.fillStyle='#050608';x.fillRect(ox,50,220,220);x.beginPath();x.rect(ox,50,220,220);x.clip();fn(ox+110,160);x.restore();x.strokeStyle='#111';x.lineWidth=8;x.strokeRect(ox,50,220,220)};
  for(const ox of[40,1340])scr(ox,(cx,cy)=>{x.save();x.translate(cx,cy+6);x.rotate(-(f.bank||0));const py=(f.pitch||0)*300;x.fillStyle='#2a7fd6';x.fillRect(-300,-300+py,600,300);x.fillStyle='#8a5a2a';x.fillRect(-300,py,600,300);
      x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(-300,py);x.lineTo(300,py);x.stroke();for(let k=-4;k<=4;k++){if(!k)continue;const w=k%2?12:24;x.beginPath();x.moveTo(-w,py-k*26);x.lineTo(w,py-k*26);x.stroke()}x.restore();
      x.strokeStyle='#f0d020';x.lineWidth=5;x.beginPath();x.moveTo(cx-55,cy+6);x.lineTo(cx-16,cy+6);x.lineTo(cx-16,cy+16);x.moveTo(cx+55,cy+6);x.lineTo(cx+16,cy+6);x.lineTo(cx+16,cy+16);x.stroke();
      // speed and altitude tapes, heading below, the flight-mode annunciator along the top
      x.fillStyle='rgba(60,64,70,.85)';x.fillRect(cx-110,cy-80,38,190);x.fillRect(cx+72,cy-80,38,190);x.fillStyle='#fff';x.font='bold 14px monospace';x.textAlign='center';
      for(let k=-3;k<=3;k++){const v=Math.round(kt/10)*10+k*10,yy=cy+6-(v-kt)*2.4;if(v>=0&&yy>cy-78&&yy<cy+108)x.fillText(String(v),cx-91,yy+5);const a=Math.round(alt/100)*100+k*100,ya=cy+6-(a-alt)*.24;if(a>=0&&ya>cy-78&&ya<cy+108)x.fillText(String(a),cx+91,ya+5)}
      const vls=vsOf(f.flapPos||0)*1.23*KT;x.fillStyle='#e0a020';const yv=cy+6-(vls-kt)*2.4;if(yv<cy+108)x.fillRect(cx-74,Math.max(cy-80,yv),4,cy+110-Math.max(cy-80,yv));
      x.fillStyle='#000';x.fillRect(cx-110,cy-6,40,24);x.fillRect(cx+70,cy-6,42,24);x.fillStyle='#ff0';x.fillText(Math.round(kt),cx-90,cy+12);x.fillText(Math.round(alt/10)*10,cx+91,cy+12);
      x.fillStyle='#fff';x.fillText(String(Math.round(hdg)).padStart(3,'0'),cx,cy+104);
      x.fillStyle='#000';x.fillRect(cx-110,cy-110,220,26);x.font='bold 12px monospace';x.fillStyle='#4f4';x.fillText((ap&&ap.at?'SPEED':f.thr>.95?'TOGA':'MAN THR')+'   '+(ap?'ALT   HDG':''),cx,cy-100);x.fillStyle='#fff';x.fillText((ap?'AP1 ':'')+(ap&&ap.at?'A/THR':''),cx,cy-88)});
  for(const ox of[290,1090])scr(ox,(cx,cy)=>{x.save();x.translate(cx,cy+40);x.strokeStyle='#ddd';x.lineWidth=2;x.beginPath();x.arc(0,0,120,PI*1.05,PI*1.95);x.stroke();
      for(let d=0;d<360;d+=10){const a=(d-hdg)*PI/180-PI/2;if(Math.sin(a)>-.25)continue;const r0=d%30?112:104;x.beginPath();x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);x.lineTo(Math.cos(a)*120,Math.sin(a)*120);x.stroke();if(!(d%30)){x.fillStyle='#fff';x.font='13px monospace';x.textAlign='center';x.fillText(d/10,Math.cos(a)*90,Math.sin(a)*90+5)}}
      x.strokeStyle='#f0d020';x.lineWidth=3;x.beginPath();x.moveTo(0,-10);x.lineTo(0,14);x.moveTo(-14,0);x.lineTo(14,0);x.moveTo(-6,12);x.lineTo(6,12);x.stroke();
      if(ap){const a=wrap((f.hdg||0)-ap.hdg)-PI/2;x.fillStyle='#38f';x.beginPath();x.arc(Math.cos(a)*120,Math.sin(a)*120,6,0,PI*2);x.fill()}x.restore();
      x.fillStyle='#4f4';x.font='bold 14px monospace';x.textAlign='left';x.fillText('GS '+Math.round(kt),cx-102,cy-88);x.fillText('TAS '+Math.round(kt*1.02),cx-102,cy-72);x.textAlign='right';x.fillStyle='#fff';x.fillText('HDG '+String(Math.round(hdg)).padStart(3,'0'),cx+102,cy-88)});
  scr(690,(cx,cy)=>{x.textAlign='center';for(const s of[-1,1]){const ex=cx+s*52,ey=cy-40,n1=(f.n1||0)*100;x.strokeStyle='#ddd';x.lineWidth=3;x.beginPath();x.arc(ex,ey,38,PI*.75,PI*2.0);x.stroke();
      const a=PI*.75+PI*1.25*Math.min(1.05,n1/100);x.strokeStyle='#4f4';x.beginPath();x.moveTo(ex,ey);x.lineTo(ex+Math.cos(a)*36,ey+Math.sin(a)*36);x.stroke();x.fillStyle='#4f4';x.font='bold 15px monospace';x.fillText(n1.toFixed(1),ex+8,ey+26);
      if((f.rev||0)>.1){x.fillStyle=f.rev>.9?'#4f4':'#fb0';x.fillText('REV',ex,ey-8)}}
    x.fillStyle='#ddd';x.font='12px monospace';x.fillText('N1 %',cx,cy-36);
    x.fillStyle='#4af';x.font='bold 14px monospace';x.fillText('FLAP',cx-60,cy+44);x.fillStyle='#4f4';x.fillText(FLN[f.flaps|0]+(Math.abs((f.flapPos||0)-FDEF[f.flaps|0])>.01?' …':''),cx-60,cy+62);
    const gp=f.gearPos==null?1:f.gearPos;for(let i=0;i<3;i++){x.fillStyle=gp>.99?'#2d2':gp<.01?'#222':'#d22';x.fillRect(cx+20+i*24,cy+40,18,18)}x.fillStyle='#ddd';x.fillText('GEAR',cx+44,cy+76);
    if((f.spl||0)>.1){x.fillStyle='#4f4';x.fillText('SPD BRK',cx,cy+96)}if(f.afloor){x.fillStyle='#fb0';x.fillText('A.FLOOR',cx,cy+96)}});
  t.needsUpdate=true;
  const F=pl.m.fcu,y=F.c.getContext('2d');y.fillStyle='#2b3034';y.fillRect(0,0,1024,64);y.fillStyle='#111';y.fillRect(20,10,984,44);y.font='bold 30px monospace';y.fillStyle='#ffb030';y.textAlign='center';
  y.fillText('SPD '+(ap&&ap.at?Math.round(ap.spd*KT):'---'),180,44);y.fillText('HDG '+(ap?String(Math.round(((-(ap.hdg)*180/PI+90)%360+360)%360)).padStart(3,'0'):'---'),440,44);y.fillText('ALT '+(ap?Math.round((ap.alt-G.H(f.x,f.z))*FT/100)*100:'-----'),720,44);
  y.fillStyle=ap?'#4f4':'#333';y.fillText('AP1',940,44);F.t.needsUpdate=true}

/* ---------------- placing one on the apron: model, colliders, stairs ---------------- */
// yaw 0: nose to +x, the door and stairs on the -z side; yaw PI: nose to -x, door to +z
G.makeAirliner=function(px,pz,yaw,o={}){const W=o.parent||G.world,burnt=!!o.burnt,m=build(burnt),gy=G.H(px,pz);m.g.position.set(px,gy,pz);m.g.rotation.y=yaw;W.add(m.g);
  const c=Math.cos(yaw),s=Math.sin(yaw);const toW=(lx,lz)=>[px+c*lx+s*lz,pz-s*lx+c*lz];
  const cols=[];const col=(x0,x1,z0,z1,y0,y1,k,fl)=>{const a=toW(x0,z0),b=toW(x1,z1);const X0=Math.min(a[0],b[0]),X1=Math.max(a[0],b[0]),Z0=Math.min(a[1],b[1]),Z1=Math.max(a[1],b[1]);
    const cc=G.addCol((X0+X1)/2,(Z0+Z1)/2,(X1-X0)/2,(Z1-Z0)/2,1,k||'wood');cc.y0=gy+y0;cc.y1=gy+y1;cc.h=y1-y0;Object.assign(cc,fl||{hi:1});cc._y=[cc.y0,cc.y1];cols.push(cc);return cc};
  col(-16,17.6,-2,2,1.7,FL,'metal',{hi:1});                                       // the belly (and the cabin floor on top of it)
  col(-15.6,17.3,1.92,2.04,FL,FL+2.5,'metal');col(-15.6,DOORX-.45,-2.04,-1.92,FL,FL+2.5,'metal');col(DOORX+.45,17.3,-2.04,-1.92,FL,FL+2.5,'metal');
  const dc=col(DOORX-.45,DOORX+.45,-2.04,-1.92,FL,FL+2.5,'metal');col(DOORX-.45,DOORX+.45,-2.04,-1.92,FL+2.1,FL+2.5,'metal');
  col(-15.6,17.3,-2,2,FL+2.28,FL+2.7,'metal',{hi:1});col(-15.8,-15.5,-2,2,FL,FL+2.5,'metal');col(16.5,16.8,-1.0,1.0,FL,FL+.8,'metal');
  col(CDX-.05,CDX+.05,-2,-.45,FL,FL+2.5,'wood');col(CDX-.05,CDX+.05,.45,2,FL,FL+2.5,'wood');col(CDX-.05,CDX+.05,-.45,.45,FL+2.05,FL+2.5,'wood',{hi:1});
  const cdc=col(CDX-.05,CDX+.05,-.45,.45,FL,FL+2.05,'wood');                      // the flight-deck door
  col(12.95,13.85,.9,1.8,FL,FL+2.1,'metal');col(12.95,13.85,-1.8,-.9,FL,FL+2.1,'wood');   // forward galley, forward lavatory
  col(-15.4,-14.3,.9,1.8,FL,FL+2.1,'metal');col(-15.4,-14.3,-1.8,-.9,FL,FL+2.1,'metal'); // aft galleys
  col(-14.1,10.5,.4,1.9,FL,FL+1.05,'wood');col(-14.1,10.5,-1.9,-.4,FL,FL+1.05,'wood');       // seat banks: low cover either side of the aisle
  col(15.9,16.6,-1.3,1.3,FL,FL+1.05,'metal');                                      // the instrument panel and glareshield
  for(const z of[-5.64,5.64])col(-.7,4.3,z-1.0,z+1.0,.45,2.5,'metal',{});         // the engines
  const pl={m,g:m.g,x:px,z:pz,gy,yaw,cols,dc,cdc,toW,burnt,flyable:!burnt&&o.flyable!==false,doorOpen:false,doorA:0,cdOpen:burnt,cdA:0,home:true,team:1,crew:[],spawned:false,slideK:0};
  if(burnt)OFF(cdc);
  if(o.stairs!==false){const st=stairs(burnt);const[sx,sz]=toW(DOORX,0);st.position.set(sx,gy,sz);st.rotation.y=yaw;W.add(st);pl.st=st;const N=13,rise=FL/N,run=.32;
    col(DOORX-.6,DOORX+.6,-3.4,-2.04,0,FL,'metal',{floor:1});
    for(let i=1;i<N;i++){const z1=-(3.4+(N-1-i)*run),z0=z1-run;col(DOORX-.55,DOORX+.55,z0,z1,0,i*rise,'metal',{floor:1})}
    col(DOORX-1,DOORX+1,-(3.4+N*run+1.6),-(3.4+N*run+.2),0,2.2,'metal',{})}
  pose(pl);anim(pl,0);G.airliners.push(pl);return pl};
function OFF(c){c.y0=-999;c.y1=-998.5}
function colsOff(pl){for(const c of pl.cols)OFF(c)}
function colsOn(pl){for(const c of pl.cols){c.y0=c._y[0];c.y1=c._y[1]}if(pl.doorOpen)OFF(pl.dc);if(pl.cdOpen)OFF(pl.cdc)}
function setDoor(pl,open){pl.doorOpen=open;if(pl.home){if(open)OFF(pl.dc);else{pl.dc.y0=pl.dc._y[0];pl.dc.y1=pl.dc._y[1]}}AU.metal&&AU.metal(...doorW(pl))}
function setCDoor(pl,open){pl.cdOpen=open;if(pl.home){if(open)OFF(pl.cdc);else{pl.cdc.y0=pl.cdc._y[0];pl.cdc.y1=pl.cdc._y[1]}}const[x,z]=pl.toW(CDX,0);AU.metal&&AU.metal(x,pl.gy+FL+1,z)}
function doorW(pl){const[x,z]=pl.toW(DOORX,-2);return[x,pl.gy+FL+1,z]}
function local(pl,x,z){const dx=x-pl.x,dz=z-pl.z,c=Math.cos(pl.yaw),s=Math.sin(pl.yaw);return[c*dx-s*dz,s*dx+c*dz]}
const aboard=pl=>pl.crew.filter(u=>u.alive);

/* ---------------- soldiers hiding aboard ---------------- */
const HIDE=[[-14.0,.55],[-14.0,-.6],[13.4,-.2],[15.1,.62],[-6,0],[3.5,0],[15.1,-.62],[-11,0]];
function stowaways(pl){pl.spawned=true;if(pl.burnt&&Math.random()<.5)return;const n=Math.random()<.2?0:1+Math.floor(Math.random()*(pl.burnt?2:3));const spots=HIDE.slice().sort(()=>Math.random()-.5);
  for(let i=0;i<n;i++){const[lx,lz]=spots[i],[wx,wz]=pl.toW(lx,lz);const u=G.spawn(1,'rifle',wx,wz,{style:'hold',post:{x:wx,z:wz}});if(!u)continue;
    u.fl=1;u.flank=1;u.plane=pl;u.y=pl.gy+FL;u.x=wx;u.z=wz;u.ai.atPost=true;u.ai.kneel=1;u.yaw=Math.atan2(...(()=>{const[dx,dz]=pl.toW(DOORX,-2);return[dx-wx,dz-wz]})());if(u.root)u.root.position.set(wx,u.y,wz);pl.crew.push(u)}}

/* ---------------- flying ---------------- */
function newFlight(pl){return{x:pl.x,y:pl.gy,z:pl.z,hdg:pl.yaw,pitch:0,bank:0,spd:0,sink:0,vy:0,thr:0,n1:0,eng:0,rev:0,spl:0,flaps:1,flapPos:0,gear:1,gearPos:1,brake:0,ground:true,
  lkY:0,lkP:0,view:0,crashed:false,t:0,tAir:0,ap:null,gearMan:false,calls:{},acc:0,pin:0,rin:0}}
function startFlight(pl){if(!pl.f||pl.f.crashed)pl.f=newFlight(pl);const f=pl.f;
  colsOff(pl);pl.home=false;pl.ghost=false;pl.slideOut=false;f.autoOut=false;f.calls={};
  P.ride={type:'liner',obj:pl,hud:()=>({name:'Airliner · '+Math.round(f.spd*KT)+' kt · '+Math.round(Math.max(0,f.y-G.H(f.x,f.z))*FT)+' ft',mag:Math.round(f.thr*100)+'%',res:'',xh:false})};
  P.state='ready';P.ads=0;P.stance=0;P.lean=0;if(G.vm)G.vm.visible=false;
  if(AU.loop&&!pl.snd)pl.snd=AU.loop('jet');hud(true);
  G.banner&&G.banner('Captain\'s seat',f.eng<1?'Engines starting. Flaps 1 is set for take-off: full thrust (Shift), keep straight (A/D), and pull back (S) when she calls "Rotate". E leaves the seat; in the air, E jumps with a parachute.':'Back in the seat. P autopilot · V outside view · E to leave or jump.')}
function leaveSeat(pl){const f=pl.f;P.ride=null;hud(false);if(pl.snd){pl.snd.stop&&pl.snd.stop();pl.snd=null}f.thr=0;f.eng=0;f.autoOut=false;f.view=0;
  const moved=Math.hypot(f.x-pl.x,f.z-pl.z)>.5||Math.abs(wrap(f.hdg-pl.yaw))>.01;
  if(!moved){f.x=pl.x;f.z=pl.z;f.hdg=pl.yaw;f.pitch=f.bank=0;f.y=pl.gy;pose(pl);pl.home=true;colsOn(pl);const[x,z]=pl.toW(14.45,0);P.x=x;P.z=z;P.y=pl.gy+FL;P.yaw=pl.yaw-PI/2}
  else{// away from the stairs: door open, the slide blows, and down you go
    pl.doorOpen=true;pl.m.slide.visible=true;pl.slideOut=true;pl.g.updateMatrixWorld(true);const foot=pl.g.localToWorld(new V3(DOORX,0,-7.0));P.x=foot.x;P.z=foot.z;P.y=G.floorAt(foot.x,foot.z,G.H(foot.x,foot.z)+1);P.yaw=f.hdg+PI;
    AU.mech&&AU.mech('out');G.banner&&G.banner('Door open, slide inflated','You pop the door and ride the slide to the ground. Press E at the foot of the slide to climb back up to the flight deck.')}
  P.ground=P.y;P.vx=P.vz=P.vy=0;P.eye=1.66;P.state='ready';if(G.vm)G.vm.visible=true;G.pushOut(P,.32,P.y)}
// leave her flying on the autopilot and jump from the forward door
function bailOut(pl){const f=pl.f,agl=f.y-G.H(f.x,f.z);if(agl<55){G.banner&&G.banner('Too low to jump','Climb above 200 feet first, or put her down on the ground.');return}
  if(!f.ap)apOn(f,true);f.ap.lvl=true;pl.ghost=true;pl.ghostT=rand(25,45);pl.doorOpen=true;f.view=0;
  P.ride=null;hud(false);pl.g.updateMatrixWorld(true);const out=pl.g.localToWorld(new V3(DOORX-.6,FL+1,-3.4)),side=new V3(0,0,-1).applyQuaternion(pl.g.quaternion);
  const fx=Math.cos(f.hdg),fz=-Math.sin(f.hdg),hs=f.spd*Math.cos(f.pitch),v=new V3(fx*hs,f.vy||0,fz*hs).multiplyScalar(.85).addScaledVector(side,4);
  P.x=out.x;P.y=out.y-1.45;P.z=out.z;P.yaw=f.hdg+PI/2;P.pitch=-.3;P.state='ready';P.eye=1.66;if(G.vm)G.vm.visible=true;
  if(G.paraJump)G.paraJump(v);G.shake&&G.shake(.6);AU.mech&&AU.mech('out');
  G.banner&&G.banner('You jumped','Autopilot holding her level. You ran back, heaved door 1L open and went out into the slipstream. The ripcord comes next.')}
function crash(pl,why,ghost){const f=pl.f;G._lastCrash=why;f.crashed=true;const x=f.x,y=f.y+2,z=f.z;G.blast&&G.blast(x,y,z,16,400,null);if(AU.boom)AU.boom(x,y,z,1);if(G.shake)G.shake(ghost?.5:1.2);
  for(let k=0;k<40;k++)G.smoke(x+rand(-14,14),y+rand(0,4),z+rand(-14,14),{s:2,s1:7,life:9,a:.7,c:.12,vy:3});
  pl.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.material.transparent&&!Array.isArray(o.material))o.material=o.material.clone(),o.material.color.multiplyScalar(.25)});if(pl.m.lights)for(const k in pl.m.lights)for(const s of pl.m.lights[k])s.visible=false;
  if(pl.snd){pl.snd.stop&&pl.snd.stop();pl.snd=null}pl.ghost=false;if(ghost){G.banner&&P.alive&&G.banner('She went in',why);return}
  hud(false);P.ride=null;P.x=x;P.z=z;P.y=G.H(x,z);G.hurtPlayer&&G.hurtPlayer(9999,new V3(0,1,0),null,'crash');G.banner&&G.banner('Crashed',why)}
function apOn(f,quiet){f.ap={alt:f.y,hdg:f.hdg,spd:clamp(f.spd,vsOf(f.flapPos)*1.35,150),at:true};if(!quiet){AU.mech&&AU.mech('in');cue('AP1 ON — holding '+String(Math.round(((-(f.hdg)*180/PI+90)%360+360)%360)).padStart(3,'0')+'° at '+Math.round(Math.max(0,f.y-G.H(f.x,f.z))*FT/100)*100+' ft',2.5)}}
function apOff(f,why){if(!f.ap)return;f.ap=null;cue('AUTOPILOT OFF'+(why?' — '+why:''),2)}
const _e=new THREE.Euler(0,0,0,'YZX'),_qy=new THREE.Quaternion(),QF=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),-PI/2),_lq=new THREE.Quaternion(),_le=new THREE.Euler(0,0,0,'YXZ'),Y=new V3(0,1,0),PV=new V3(-1.2,0,0);
// she pivots about the main wheels: rotating on the runway lifts the nose, it doesn't sink the tail through the ground
function pose(pl){const f=pl.f;if(!f){pl.g.position.set(pl.x,pl.gy,pl.z);pl.g.rotation.set(0,pl.yaw,0);return}
  _e.set(f.bank,f.hdg,f.pitch,'YZX');pl.g.quaternion.setFromEuler(_e);_qy.setFromAxisAngle(Y,f.hdg);
  const a=PV.clone().applyQuaternion(_qy),b=PV.clone().applyQuaternion(pl.g.quaternion);pl.g.position.set(f.x,f.y,f.z).add(a).sub(b)}
/* ---------------- the flight model ----------------
   A 60-tonne twinjet, flown by its forces rather than by rules: lift and drag from the wing's angle of attack (a lift slope, a stall,
   a drag polar with induced drag), flaps and slats that raise the maximum lift and the drag, gear and spoiler drag, two turbofans whose
   thrust falls with speed and height and lags the levers, air that thins as she climbs, ground effect, light turbulence. On the ground:
   rolling friction under the weight the wings aren't yet carrying, brakes and autobrake up to the tyres' grip, steering from the nose
   wheel (a tiller at taxi speed, a few degrees through the pedals at speed), rotation about the main wheels and the risk of a tail strike.
   In the air the fly-by-wire flies the stick: it commands load factor (stick free, she holds her flight path, even in a turn), limits
   pitch to +30/-15°, bank to 67° (back to 33° when you let go), the angle of attack to just short of the stall, and the g. */
const MASS=60000,SW=122.6,SPAN=34,CD0=.0235,KI=1/(PI*SPAN*SPAN/SW*.8),CLA=5.2,T0=2*118000,WB=12.8,VMO=180;
const CL0=fp=>.22+clamp(fp/.6,0,1)*.95,CLMX=fp=>1.48+clamp(fp/.6,0,1)*1.2,ASTALL=fp=>(CLMX(fp)-CL0(fp))/CLA;
const RHO=h=>1.225*Math.pow(Math.max(.3,1-2.2558e-5*Math.max(0,h)),4.256);
function aero(f,a,agl){// lift and drag coefficients at angle of attack a, with flaps, gear, spoilers and the ground under the wing
  const fp=f.flapPos,c0=CL0(fp),mx=CLMX(fp),as=(mx-c0)/CLA;let cl;
  if(a<as-.04)cl=c0+CLA*a;else if(a<as){const u=(a-(as-.04))/.04;cl=c0+CLA*(as-.04)+CLA*.04*(u-.5*u*u)*1.0}else cl=mx*(1-.42*Math.min(1,(a-as)/.1))-.1*Math.max(0,a-as-.1);
  cl*=1-.45*f.spl;const hb=(Math.max(0,agl)+2.3)/SPAN,ge=16*hb*hb/(1+16*hb*hb);cl*=1+.09*(1-ge);
  const cd=CD0+.085*Math.pow(clamp(fp/.6,0,1),1.25)+.019*f.gearPos+.045*f.spl+KI*ge*cl*cl+(a>as?.5*(a-as):0);return{cl,cd,as}}
function thrust(f,rho,V){const M=V/340,lapse=Math.pow(rho/1.225,.75)*(1-.45*M+.2*M*M),fr=.04+.96*Math.pow(clamp((f.n1-.2)/.8,0,1),1.5);
  return f.eng*T0*lapse*fr*(f.n1>.12?1:0)}
const vsOf=fp=>Math.sqrt(2*MASS*GRAV/(1.225*SW*CLMX(fp)));   // the 1-g stall speed (m/s) for the flaps as they actually are
function fly(pl,dt,ctl){const f=pl.f,k=ctl?G.keys:{};f.t+=dt;if(f.crashed)return;dt=Math.min(dt,.05);
  const edge=code=>{const d=!!k[code],e=d&&!f['k'+code];f['k'+code]=d;return e};
  f.eng=Math.min(1,f.eng+dt/5);if(f.aoa==null){f.aoa=f.pitch||0;f.gam=0;f.p=0;f.nz=1;f.steer=0;f.gust=0}
  const up=k.ShiftLeft||k.ShiftRight,dn=k.ControlLeft||k.ControlRight;
  if((up||dn)&&f.ap&&f.ap.at){f.ap.at=false;cue('A/THR OFF — manual thrust',1.5)}
  if(up)f.thr=Math.min(1,f.thr+dt*.45);if(dn)f.thr=Math.max(0,f.thr-dt*.6);
  if(edge('KeyF')&&f.flaps<4){f.flaps++;AU.mech&&AU.mech('in');if(!f.ground&&f.spd>VFE[f.flaps]+3)cue('TOO FAST FOR FLAPS '+FLN[f.flaps]+' — slow below '+Math.round(VFE[f.flaps]*KT)+' kt',2)}
  if(edge('KeyR')&&f.flaps>0){f.flaps--;AU.mech&&AU.mech('in')}
  if(edge('KeyG')){if(f.ground)G.banner&&G.banner('Gear','The gear stays down on the ground: a squat switch on the leg stops it coming up.');else{f.gear=f.gear?0:1;f.gearMan=true;AU.mech&&AU.mech('out')}}
  if(edge('KeyP')){if(f.ap)apOff(f);else if(f.ground)cue('AUTOPILOT — take off first',1.5);else apOn(f)}
  if(edge('KeyV')){f.view=f.view?0:1;f.lkY=0;f.lkP=0}
  f.brake=k.Space?1:0;
  const pin=(k.KeyS?1:0)-(k.KeyW?1:0),rin=(k.KeyD?1:0)-(k.KeyA?1:0);if((pin||rin)&&f.ap&&!f.ground)apOff(f,'you took the controls');
  if(pl.ghost){pl.ghostT-=dt;if(pl.ghostT<=0&&f.ap){f.ap=null;f.trimA=f.aoa}}
  const ap=f.ap;
  if(ap&&!f.ground&&ap.at)f.thr=clamp(f.thr+((ap.spd-f.spd)*.04-f.acc*.3)*dt,.02,1);
  // the engines lag the levers; reversers, flaps (with the slats), gear and spoilers take their time
  const revCmd=f.ground&&f.thr<=0&&dn&&f.spd>3?1:0;f.rev+=clamp(revCmd-f.rev,-dt*.7,dt*.7);
  const tgt=f.eng*(.2+.8*(f.rev>.9&&dn?.7:f.thr));f.n1+=(tgt-f.n1)*Math.min(1,dt*(tgt>f.n1?.38:.6));
  f.flapPos+=clamp(FDEF[f.flaps]-f.flapPos,-dt*.05,dt*.05);f.gearPos+=clamp(f.gear-f.gearPos,-dt/7,dt/7);
  const splCmd=f.ground?(f.td&&f.spd>1&&f.thr<.1?1:0):(dn&&f.thr<=0?.6:0);f.spl+=clamp(splCmd-f.spl,-dt*1.5,dt*(f.ground?4:1.5));
  if(!f.ground&&f.flaps>0&&f.spd>VFE[f.flaps]+6){f.flaps--;cue('FLAP LOAD RELIEF — too fast, flaps going to '+FLN[f.flaps],2)}
  const gh=G.H(f.x,f.z),agl=f.y-gh,rho=RHO(f.y),V=Math.max(f.spd,.01),qS=.5*rho*V*V*SW,W=MASS*GRAV,sp0=f.spd,vs=vsOf(f.flapPos),fx=Math.cos(f.hdg),fz=-Math.sin(f.hdg);
  // light turbulence, stronger near the ground on a windy day
  f.gust+=((Math.random()-.5)*.05-f.gust*1.5)*dt*4;const gA=f.ground?0:f.gust*(agl<600?1:.5);
  if(f.ground){
    f.gam=0;f.vy=0;f.bank=lerp(f.bank,0,Math.min(1,dt*6));f.p=0;
    const belly=f.gearPos<.5;
    // rotation: the elevator can lift the nose once there's air enough over the tail; let go and she lowers it
    const auth=clamp((V/(vs*.9))**2-.72,0,1),pr=pin>0?.055*auth*pin:pin<0?-.08:(f.pitch>.003?-.035:0);
    f.pitch=clamp(f.pitch+pr*dt,0,.24);f.aoa=f.pitch;
    if(f.pitch>.2&&!belly&&V>20){if(!f.tsk){f.tsk=1;f.tailstrike=true;AU.impact&&AU.impact('metal',f.x,f.y,f.z);G.shake&&G.shake(.4);G.banner&&G.banner('Tail strike','You over-rotated: the tail scraped the runway (more than 11.5° nose up on the ground). Rotate gently, about 3° a second.')}
      if(Math.random()<dt*30){const p=pl.g.localToWorld(new V3(-19,.2,0));G.smoke(p.x,p.y,p.z,{s:.4,s1:1.6,life:.6,a:.5,c:.9,vy:.4})}}else f.tsk=0;
    const A=aero(f,f.aoa,0),L=A.cl*qS,D=A.cd*qS,T=thrust(f,rho,V)*(1-1.38*f.rev),N=Math.max(0,W-L-Math.max(0,T)*Math.sin(f.aoa));
    // brakes: yours, or the autobrake after touchdown (3 m/s²), never more than the tyres will hold
    if(f.td&&f.thr>.6&&f.rev<.1){f.td=false;f.calls={}}const auto=f.td&&f.spl>.5&&f.thr<.1;let bF=f.brake?.42*N:0;if(auto)bF=Math.max(bF,Math.min(.42*N,Math.max(0,MASS*3-D-.015*N)));if(f.autoOut){bF=.42*N;f.thr=0}
    const fr=belly?.45*N:.015*N+(f.spd>.05?bF:0);
    f.spd+=((T*Math.cos(f.aoa)-D-fr)/MASS)*dt;if(f.spd<0)f.spd=f.spd>-.5&&T>0?f.spd:0;f.spd=Math.max(0,f.spd);
    if(belly&&f.spd>3&&Math.random()<dt*20){const r=rand(-6,6);G.smoke(f.x-fx*r,f.y+.3,f.z-fz*r,{s:.8,s1:3,life:1.5,a:.5,c:.6,vy:.5})}
    // steering: the tiller turns the nose wheel up to 70° at walking pace; at speed the pedals give only a few degrees
    if(!belly){const v=f.spd,dmax=Math.min(1.2/(1+v/3),.1*clamp(1-(v-20)/50,.15,1));f.steer+=(rin*dmax-f.steer)*Math.min(1,dt*3);f.hdg-=v*Math.tan(f.steer)/WB*dt}
    if(f.thr>.5&&!f.td){const kt=f.spd*KT,vr=vs*1.06;if(kt>100&&!f.calls.c100){f.calls.c100=1;say('c100','One hundred knots',6,20)}if(f.spd>vr*.97&&!f.calls.v1){f.calls.v1=1;say('v1','V one',6,20)}
      if(f.spd>vr&&!f.calls.vr){f.calls.vr=1;say('vr','Rotate',5,20)}if(f.spd>vr&&ctl&&f.pitch<.12)cue('ROTATE — hold S: bring the nose up to about 10°',.4)}
    f.nz=1;f.stall=false;f.afloor=false;
    if(L+Math.max(0,T)*Math.sin(f.aoa)>W*1.005&&!belly&&f.pitch>.02&&(!f.td||f.thr>.5)){f.ground=false;f.td=false;f.tAir=0;f.gam=.005;f.y=gh+.05}
    else f.y=gh;
    if(f.autoOut&&f.spd<.6&&ctl){pose(pl);return leaveSeat(pl)}}
  else{
    f.tAir+=dt;
    // what the stick asks for: load factor. Stick free she holds the flight path, compensating for the bank up to 33°
    const cb=Math.cos(Math.min(Math.abs(f.bank),.576)),hold=Math.cos(f.gam)/cb;let nz;
    if(ap){const vsC=clamp((ap.alt-f.y)*.1,-8,8),gc=Math.asin(clamp(vsC/V,-.3,.3));nz=hold+clamp((gc-f.gam)*1.4*V/GRAV,-.25,.25);
      const want=ap.lvl?0:clamp(-wrap(ap.hdg-f.hdg)*1.6,-.44,.44);f.p=clamp((want-f.bank)*.8,-.09,.09)}
    else if(pl.ghost){// nobody flying: trim holds an angle of attack that slowly falls off, a wing slowly drops, the engines wind back
      f.trimA=(f.trimA==null?f.aoa:f.trimA)-dt*.003;f.thr=Math.max(0,f.thr-dt*.03);f.p+=(.05-f.p)*dt;nz=null}
    else{const lim=f.flapPos>.05?[0,2]:[-1,2.5];nz=clamp(hold+pin*.75,lim[0],lim[1]);
      // pitch attitude protection: +30° / -15°; high-speed protection: the nose comes up past VMO
      const th=f.gam+f.aoa;if(th>.45&&pin>=0)nz=Math.min(nz,hold-(th-.45)*3);if(th<-.22&&pin<=0)nz=Math.max(nz,hold+(-.22-th)*3);if(V>VMO)nz=Math.max(nz,hold+(V-VMO)*.03);
      // roll: 15°/s; she holds any bank to 33° and rolls back to 33° from beyond it when you let go; 67° at most
      const pc=rin?rin*.26:Math.abs(f.bank)>.576?-Math.sign(f.bank)*.09:0;f.p+=(pc-f.p)*Math.min(1,dt*4);if(Math.abs(f.bank)>1.17&&Math.sign(f.p)===Math.sign(f.bank))f.p=0}
    f.bank=clamp(f.bank+f.p*dt,-1.5,1.5);
    // the angle of attack the commanded g needs, held just short of the stall by alpha protection; the short-period lag
    const fp=f.flapPos,as=ASTALL(fp),amax=as-.035;let ac;
    if(nz==null)ac=f.trimA;else{const clr=nz*W/qS/((1-.45*f.spl)||1);ac=clamp((clr-CL0(fp))/CLA,-.12,pl.ghost?.5:amax)}
    f.aoa+=clamp((ac-f.aoa)*2.2,-.12,.12)*dt;
    // the forces, in the wind axes
    const A=aero(f,f.aoa+gA,agl),L=A.cl*qS,D=A.cd*qS,T=thrust(f,rho,V),Ln=L+T*Math.sin(f.aoa);
    f.nz=Ln/W;f.stall=f.aoa+gA>A.as;
    f.afloor=!pl.ghost&&(f.aoa>as-.05||f.spd<vs*1.02)&&agl>3;if(f.afloor){f.thr=1;if(!f._af){f._af=1;say('afl','Speed, speed, speed',2,4)}}else f._af=0;
    f.spd=Math.max(5,f.spd+((T*Math.cos(f.aoa)-D)/MASS-GRAV*Math.sin(f.gam))*dt);
    f.gam=clamp(f.gam+(Ln*Math.cos(f.bank)/(MASS*V)-GRAV*Math.cos(f.gam)/V)*dt,-1.4,1.4);
    f.hdg-=Ln*Math.sin(f.bank)/(MASS*V*Math.max(.2,Math.cos(f.gam)))*dt;
    f.pitch=f.gam+f.aoa;f.vy=f.spd*Math.sin(f.gam);f.y+=f.vy*dt;
    if(f.gear&&!f.gearMan&&f.vy>2&&agl>12&&f.tAir>1.5&&!pl.ghost){f.gear=0;say('pr','Positive rate. Gear up.',5,10);AU.mech&&AU.mech('out')}
    if(!f.gear&&agl<230&&f.vy<-1&&f.spd<95&&f.tAir>20&&!pl.ghost){f.gear=1;f.gearMan=false;say('gd','Gear down.',5,10);AU.mech&&AU.mech('out')}
    if(agl<7&&f.vy<-.3&&f.thr>.15&&!f.calls.ret&&ctl){f.calls.ret=1;say('ret','Retard. Retard.',4,6)}if(agl>60)f.calls.ret=0;
    const g2=G.H(f.x,f.z);if(f.y<=g2){const vy=f.vy;
      const geared=f.gearPos>.9,ok=geared?vy>-4.2&&Math.abs(f.bank)<.3&&f.pitch>-.06:vy>-3&&Math.abs(f.bank)<.25&&f.pitch>-.06;
      if(!ok||pl.ghost){crash(pl,pl.ghost?'With nobody at the controls she flew into the ground.':!geared?'Gear up, and too hard to slide her in.':vy<=-4.2?'Too hard: you came down at '+Math.round(-vy*196.85)+' feet a minute.':f.pitch<=-.06?'Nose first: the nose gear collapsed.':'A wing tip caught the ground.',pl.ghost);return}
      f.y=g2;f.ground=true;f.td=true;f.gam=0;f.vy=0;f.calls={};apOff(f);f.spd*=Math.cos(f.gam);f.pitch=Math.max(0,f.pitch);G.shake&&G.shake(.25+Math.max(0,-vy)*.06);AU.impact&&AU.impact('metal',f.x,g2,f.z);
      if(f.pitch>.2){f.tailstrike=true;G.banner&&G.banner('Tail strike','Too much nose up at touchdown: the tail hit first. Flare only to about 5°.')}
      else if(Math.abs(f.bank)>.14)G.banner&&G.banner('Engine pod strike','Too much bank at touchdown: a nacelle scraped. Wings level before the wheels touch.');
      if(!geared){pl.flyable=false;G.banner&&G.banner('Belly landing','No wheels: she scrapes along on her engines and belly. Nobody will fly her again.')}
      else if(vy<-2.6)G.banner&&G.banner('Firm landing','A solid arrival, '+Math.round(-vy*196.85)+' feet a minute. Ground spoilers up: Ctrl at idle for reverse, Space for the brakes.');
      else cue('Touchdown — '+Math.round(-vy*196.85)+' ft/min. Ctrl at idle for reverse thrust, Space to brake',3)}}
  f.acc=(f.spd-sp0)/Math.max(dt,1e-3);
  const hs=f.spd*Math.cos(f.gam||0);f.x+=fx*hs*dt;f.z+=fz*hs*dt;
  // buildings
  const c=G.blocked(f.x+fx*18,f.z+fz*18,2.5);if(c&&c.y1>f.y+1.2&&c.y0<f.y+6){if(f.ground&&f.spd<12){f.x-=fx*hs*dt;f.z-=fz*hs*dt;f.spd=0;if(ctl&&(!f.bumpT||f.t-f.bumpT>2)){f.bumpT=f.t;G.banner&&G.banner('Obstruction','Something is in the way: steer round it.')}}else{crash(pl,pl.ghost?'With nobody at the controls she flew into a building.':'You hit an obstacle at '+Math.round(f.spd*KT)+' knots.',pl.ghost);return}}
  pose(pl);f.pin=pin;f.rin=rin;
  if(pl.snd&&pl.snd.set)pl.snd.set(f.x,f.y+3,f.z,Math.max(f.n1,f.rev*.8),.5);
  if(f.ground&&f.spd>1&&Math.random()<dt*f.spd*.1)G.smoke(f.x-fx*2,f.y+.3,f.z-fz*2,{s:.5,s1:2,life:.8,a:.3,c:.8,vy:.3});
  if(f.rev>.6&&f.spd>8&&Math.random()<dt*14)for(const sd of[-1,1]){const p=pl.g.localToWorld(new V3(1.3,1.0,sd*6.6));G.smoke(p.x,p.y,p.z,{s:.6,s1:3,life:.8,a:.25,c:.75,vy:.4})}}
// everything that moves on her, flown or parked
const IDLE={n1:0,eng:0,thr:0,flaps:1,flapPos:0,gearPos:1,spl:0,rev:0,pin:0,rin:0,spd:0,ground:true};
function anim(pl,dt){const m=pl.m,f=pl.f||IDLE,t=G.time||0;
  // gear: legs, doors, wheels
  const k=1-f.gearPos;m.gearG.nose.rotation.z=k*1.62;for(const mg of m.gearG.mains)mg.pv.rotation.x=mg.sd*k*1.6;
  const open=f.gearPos>.01&&f.gearPos<.99?1:0;for(const d of m.gearG.doors){d.o=(d.o||0)+clamp(open-(d.o||0),-dt*1.5,dt*1.5);d.h.rotation.x=d.sd*d.o*1.4}
  if(f.ground&&f.spd>0)for(const w of m.gearG.wheels)w.wg.rotation.z-=f.spd/w.r*dt;
  // control surfaces
  const pin=f.pin||0,rin=f.rin||0,ap=f.ap;const elev=ap?clamp((ap.alt-(f.y||0))*-.01,-.1,.1):-pin*.32,ail=rin*.3,rud=f.ground?rin*.35:rin*.06;
  const slk=clamp((f.flapPos||0)/.17,0,1)*.75+clamp((f.flapPos||0)/.6,0,1)*.25;
  for(const s of m.surf){if(s.kind==='slat'){s.d=(s.d||0)+clamp(slk-(s.d||0),-dt*.6,dt*.6);s.pv.position.copy(s.base).addScaledVector(s.fwd,.3*s.d).add(new V3(0,-.12*s.d,0));s.pv.quaternion.setFromAxisAngle(s.ax,-s.sgn*s.d*.32);continue}let d=0;if(s.kind==='flap')d=f.flapPos;else if(s.kind==='ail')d=-s.sd*ail;else if(s.kind==='elev')d=elev;else if(s.kind==='rudder')d=rud;else if(s.kind==='spl')d=-(f.spl*.85+Math.max(0,s.sd*rin)*(!f.ground?.35:0));
    s.d=(s.d||0)+clamp(d-(s.d||0),-dt*1.2,dt*1.2);s.pv.quaternion.setFromAxisAngle(s.ax,s.sgn*s.d)}
  // engines: fans turning (and running down after shutdown), reversers opening
  if(pl.f&&!(P.ride&&P.ride.obj===pl)&&!pl.ghost)f.n1=Math.max(0,f.n1-dt*.04);
  for(const e of m.engines){e.fan.rotation.x+=dt*f.n1*55;e.sleeve.position.x=-.45*f.rev}
  // the flight deck's levers and yokes
  for(const y of m.yokes){y.yk.rotation.z=-pin*.22;y.wh.rotation.x=rin*.6}
  m.thr.rotation.z=-.45+f.thr*.85;for(const r of m.revs)r.position.y=.22+f.rev*.06;m.flapL.rotation.z=-.1-f.flaps*.12;m.sbL.rotation.z=-f.spl*.6;
  // doors and the slide
  const want=pl.doorOpen?2.5:0;if(Math.abs(pl.doorA-want)>.001){pl.doorA+=clamp(want-pl.doorA,-dt*1.6,dt*1.6);m.door.rotation.y=-pl.doorA}
  const cw=pl.cdOpen?1.5:0;if(!dt)pl.cdA=cw;else pl.cdA+=clamp(cw-pl.cdA,-dt*2.2,dt*2.2);m.cdoor.rotation.y=pl.cdA;
  if(m.slide.visible){pl.slideK=Math.min(1,pl.slideK+dt*1.4);m.slide.scale.set(1,1,Math.max(.05,pl.slideK))}
  // the lights
  const L=m.lights;if(L){const run=f.eng>.3||f.n1>.25,air=!f.ground,bl=run&&(t*1.1%1)<.12,ph=t%1.2,st=(air||(f.thr>.5&&f.spd>5))&&(ph<.05||(ph>.12&&ph<.17)),ld=(air&&((f.y||0)-G.H(f.x,f.z))<900)||(f.ground&&f.thr>.4);
    for(const s of L.bcn)s.visible=bl;for(const s of L.str)s.visible=st;for(const s of L.land)s.visible=ld;for(const s of L.nav)s.visible=!(pl.f&&pl.f.crashed)}}
G.linerEye=pl=>{pl.g.updateMatrixWorld(true);return{p:pl.g.localToWorld(EYE.clone()),q:pl.g.quaternion.clone().multiply(QF)}};
function cam(pl,dt){const f=pl.f;pl.g.updateMatrixWorld(true);let e;if(G.vr&&G.vr.on&&G.vr.on())f.view=0;
  if(f.view){// outside: behind and above; swing round with the mouse
    const c=pl.g.localToWorld(new V3(-2,3,0)),yaw=f.hdg+PI+f.lkY,pit=.2-f.lkP,d=58;e=new V3(c.x+Math.cos(yaw)*Math.cos(pit)*d,c.y+Math.sin(pit)*d,c.z-Math.sin(yaw)*Math.cos(pit)*d);
    const gh=G.H(e.x,e.z)+2;if(e.y<gh)e.y=gh;G.cam.position.copy(e);G.cam.up.set(0,1,0);G.cam.lookAt(c)}
  else{e=pl.g.localToWorld(EYE.clone());G.cam.position.copy(e);_le.set(f.lkP,f.lkY,0,'YXZ');_lq.setFromEuler(_le);G.cam.quaternion.copy(pl.g.quaternion).multiply(QF).multiply(_lq);
    if(!f.ground&&f.spd>40){const j=.0009;G.cam.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((Math.random()-.5)*j,(Math.random()-.5)*j,0)))}
    if(f.ground&&f.spd>2)G.cam.position.y+=(Math.random()-.5)*.005*Math.min(1,f.spd/40)}
  const fv=72*(G.set.fov/75);G.cam.fov+=(fv-G.cam.fov)*Math.min(1,dt*4);G.cam.far=Math.max(G.cam.far,6000);G.cam.updateProjectionMatrix();G.cam.updateMatrixWorld(true);
  AU.listener&&AU.listener(e.x,e.y,e.z,f.hdg+PI/2);const sp=pl.g.localToWorld(EYE.clone());P.x=sp.x;P.z=sp.z;P.y=sp.y-1.3;P.ground=P.y;P.eye=1.3;P.vx=P.vz=0;P.yaw=f.hdg+PI/2;P.pitch=f.pitch}

/* ---------------- the flight HUD ---------------- */
function hud(on){if(!LH){LH=document.createElement('div');LH.id='lhud';LH.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:20;pointer-events:none;display:none;font:600 13px Inter,sans-serif;color:var(--ink,#efe9d8);background:var(--glass,rgba(14,16,11,.84));border:1px solid var(--line,rgba(239,233,216,.14));border-radius:10px;padding:10px 16px;text-align:center;min-width:620px';document.body.appendChild(LH)}LH.style.display=on?'block':'none';if(!on&&CUE)CUE.style.opacity=0}
function cue(txt,sec){if(!CUE){CUE=document.createElement('div');CUE.style.cssText='position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:21;pointer-events:none;font:700 17px Inter,system-ui;letter-spacing:.08em;color:#9fe08a;text-shadow:0 0 8px #000,0 0 2px #000;transition:opacity .3s;opacity:0;text-align:center';document.body.appendChild(CUE)}
  CUE.textContent=txt;CUE.style.opacity=1;clearTimeout(CUE._t);CUE._t=setTimeout(()=>{CUE.style.opacity=0},sec*1000)}
function hudTick(pl){const f=pl.f,gh=G.H(f.x,f.z),alt=Math.max(0,(f.y-gh)*FT),vsi=(f.vy||0)*196.85,hdg=((-(f.hdg)*180/PI+90)%360+360)%360,kt=f.spd*KT;
  const w=[];if(f.stall)w.push('<b style="color:#ff4a3a">STALL — LOWER THE NOSE, ADD THRUST</b>');if(f.afloor)w.push('<b style="color:#ffb02a">A.FLOOR — TOGA THRUST</b>');
  if(!f.ground&&f.flaps>0&&f.spd>VFE[f.flaps])w.push('<b style="color:#ffb02a">FLAP OVERSPEED — MAX '+Math.round(VFE[f.flaps]*KT)+' KT</b>');
  if(!f.ground&&f.gearPos<.9&&alt<800&&vsi<-200)w.push('<b style="color:#ffb02a">TOO LOW — GEAR (G)</b>');if(!f.ground&&alt<500&&vsi<-1500)w.push('<b style="color:#ff4a3a">SINK RATE · PULL UP</b>');
  // what to do next, for someone who has never flown one
  let tip='';if(f.ground&&!f.td){tip=f.eng<1?'Engines starting…':f.thr<.9?'Full thrust: hold Shift':f.spd<vsOf(f.flapPos)*1.06?'Keep her straight with A/D — rotate at '+Math.round(vsOf(f.flapPos)*1.06*KT)+' kt':'ROTATE: hold S'}
  else if(!f.ground&&f.tAir<40&&alt<1500){tip=f.pitch<.12?'Climb: hold about 12–15° nose up (S)':f.gearPos>.5?'Gear coming up…':f.flaps>0&&kt>165?'Flaps up: R':'Climbing — P engages the autopilot'}
  else if(!f.ground&&alt<2000&&vsi<-300){tip=f.flaps<3?'Approach: flaps down (F) below '+Math.round(VFE[f.flaps+1]*KT)+' kt':f.gearPos<.9?'Gear down (G)':kt>160?'Slow down: Ctrl':'Aim for −500 to −800 ft/min; flare (S) just before touchdown'}
  else if(f.ground&&f.td&&f.spd>3)tip='Ctrl at idle for reverse thrust · Space to brake · E to stop and get out';
  const cell=(a,b)=>`<span style="display:inline-block;margin:0 8px"><span style="color:var(--dim,#b3ad99);font-weight:500">${a}</span> ${b}</span>`;
  LH.innerHTML=cell('IAS',Math.round(kt)+' kt')+cell('ALT',Math.round(alt/10)*10+' ft')+cell('V/S',(vsi>0?'+':'')+Math.round(vsi/50)*50)+cell('HDG',String(Math.round(hdg)).padStart(3,'0')+'°')+cell('N1',Math.round(f.n1*100)+'%')+cell('α',((f.aoa||0)*180/PI).toFixed(1)+'°')+cell('G',(f.nz||1).toFixed(2))+cell('FLAPS',FLN[f.flaps])+cell('GEAR',f.gearPos>.99?'DOWN':f.gearPos<.01?'UP':'…')
    +(f.ap?cell('','<b style="color:#4f4">AP</b>'+(f.ap.at?' <b style="color:#4f4">A/THR</b>':'')):'')+(f.spl>.1?cell('','SPD BRK'):'')+(f.rev>.1?cell('','REV'):'')+(f.brake?cell('','BRAKES'):'')
    +(w.length?'<div style="margin-top:6px">'+w.join(' · ')+'</div>':'')+(tip?'<div style="margin-top:6px;color:#9fe08a">'+tip+'</div>':'')
    +'<div style="margin-top:6px;font-weight:500;color:var(--dim,#b3ad99);font-size:12px">Shift/Ctrl thrust'+(f.ground?' (Ctrl at idle: reverse)':' (Ctrl at idle: speed brakes)')+' · W/S pitch · A/D '+(f.ground?'steer':'roll')+' · F/R flaps · G gear · Space brakes · P autopilot · V view · '+(f.ground?'E leave the seat':(alt>180?'<b style="color:#ffc890">E bail out</b>':'E bail out (above 200 ft)'))+'</div>';
  drawPanel(pl)}

/* ---------------- hooks into the game ---------------- */
function nearThing(){if(!P.alive||P.ride||!G.airliners.length)return null;for(const pl of G.airliners){
    if(!pl.home){if(pl.slideOut&&pl.flyable&&!(pl.f&&pl.f.crashed)&&!pl.ghost&&pl.f.spd<1){pl.g.updateMatrixWorld(true);const ft=pl.g.localToWorld(new V3(DOORX,0,-7.0));if(Math.hypot(P.x-ft.x,P.z-ft.z)<3.5)return{pl,what:'climb'}}continue}
    if(Math.abs(P.y-(pl.gy+FL))<.6){const[lx,lz]=local(pl,P.x,P.z);if(lx>14.25&&lx<16.8&&Math.abs(lz)<1.4)return{pl,what:'seat'};if(lx>12.85&&lx<14.9&&Math.abs(lz)<.9)return{pl,what:'cdoor'}}
    const[dx,dy,dz]=doorW(pl);if(Math.hypot(P.x-dx,P.z-dz)<2.1&&Math.abs(P.y+1-dy)<1.6)return{pl,what:'door'}}return null}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){_uv(dt);
  for(const pl of G.airliners){if(!pl.spawned&&G.battle&&G.battle.wave&&G.time>1){try{stowaways(pl)}catch(e){pl.spawned=true;G._stowErr=e.message}}
    // an aeroplane nobody is flying: on the autopilot after you jumped, or rolling to a stop
    if(pl.f&&!pl.f.crashed&&!(P.ride&&P.ride.obj===pl)&&(pl.ghost||pl.f.spd>0||!pl.f.ground)){if(!pl.ghost&&pl.f.ground){pl.f.thr=0;pl.f.brake=1}fly(pl,dt,false)}
    try{anim(pl,dt)}catch(e){G._aErr=e.message}
    if(!pl._drawn){pl._drawn=1;drawPanel(pl)}}
  if(P.ride&&P.ride.type==='liner')return;const n=nearThing();
  if(n){const pl=n.pl;if(n.what==='door')G.prompt=pl.doorOpen?'Press E to close the door':'Press E to open the door';
    else if(n.what==='cdoor')G.prompt=pl.cdOpen?'Press E to close the flight-deck door':'Press E to open the flight-deck door';
    else if(n.what==='climb')G.prompt='Press E to climb back up the slide to the flight deck';
    else G.prompt=!pl.flyable?(pl.burnt?'Burned out: the controls are dead':'The controls are dead'):aboard(pl).length?'Clear the aircraft first: there are still enemy aboard':'Press E to take the captain\'s seat'}};
const _ia=G.interact;G.interact=function(){
  if(P.ride&&P.ride.type==='liner'){const pl=P.ride.obj,f=pl.f;
    if(f.ground){if(f.spd<1)leaveSeat(pl);else if(f.spd<31){f.autoOut=true;f.thr=0;G.banner&&G.banner('Stopping','Thrust idle, brakes on: you get up as soon as she stops.')}else G.banner&&G.banner('Still rolling fast','Brake (Space) and reverse (Ctrl at idle) below 60 knots, then E again.')}
    else bailOut(pl);return true}
  const n=nearThing();if(n){const pl=n.pl;if(n.what==='door'){setDoor(pl,!pl.doorOpen);return true}if(n.what==='cdoor'){setCDoor(pl,!pl.cdOpen);return true}
    if(n.what==='climb'){startFlight(pl);return true}
    if(pl.flyable&&!aboard(pl).length){if(!pl.cdOpen)setCDoor(pl,true);startFlight(pl);return true}return true}
  return _ia()};
const _ru=G.rideUpdate;G.rideUpdate=function(dt){const r=P.ride;if(r&&r.type==='liner'){const pl=r.obj;fly(pl,dt,true);if(P.ride&&P.ride.obj===pl){cam(pl,dt);pl._ht=(pl._ht||0)-dt;if(pl._ht<=0){pl._ht=.1;hudTick(pl)}}G.mouse.dx=G.mouse.dy=0;G.mouse.pressed=false;return true}return _ru(dt)};
const _lk=G.look;G.look=function(dx,dy){if(P.ride&&P.ride.type==='liner'){const f=P.ride.obj.f,k=.0021*G.set.sens;f.lkY=f.view?f.lkY-dx*k:clamp(f.lkY-dx*k,-2.2,2.2);f.lkP=clamp(f.lkP-dy*k*(G.set.inv?-1:1),f.view?-1.2:-1.1,f.view?.6:1);return}return _lk(dx,dy)};
// the airliner's own keys mean nothing to your rifle while you are flying her
const _pa=G.playerAction;G.playerAction=function(a){if(P.ride&&P.ride.type==='liner')return;return _pa.apply(this,arguments)};
// a new battlefield clears the old aircraft
G.clearAirliners=function(){for(const pl of G.airliners){if(pl.snd){pl.snd.stop&&pl.snd.stop()}}G.airliners=[];hud(false)};
G._linerDbg={startFlight,leaveSeat,bailOut,fly,anim,pose,nearThing,setCDoor,setDoor,paneOf};
})();
