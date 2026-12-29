/* vrride.js: getting into things and working them with your own hands, as you would for real.
   In VR
     Getting in   walk up to a jeep, a tank, a gun or a horse and reach out: the door handle, the side of the hull, the gun's
                  handles or the saddle glows yellow. Squeeze the grip on it and you climb in (the picture dips to dark for a
                  moment so the move doesn't make you sick). X still works too.
     Sitting      you sit where the driver (gunner, rider) sits, facing the way the seat faces, and you go where it goes: it
                  turns, climbs and tilts and you with it. Sit down for real and the seat comes up under you. To get out of a
                  jeep, take hold of the door beside you and squeeze; or press X.
     Jeep         take the steering wheel in one hand or both (grip on the rim) and turn it; let go and it comes back to the
                  middle. Right trigger: accelerator (how far you squeeze is how hard). Left trigger: brake, then reverse.
                  The left stick still drives too.
     Tank         two steering levers in front of you: push both forward to go, pull back to reverse, one forward and one back to
                  turn on the spot. The turret turns where you look; right trigger fires the main gun, left trigger the
                  machine gun. The left stick drives too.
     Gun          take hold of its handles: it swings where your hands push it (push the handles left and the muzzle goes right,
                  as on the real thing) and fires on the trigger only while you are holding it. Let go and it stays put.
     Horse        take the reins in front of the saddle. Pull a hand out to the side to turn her; flick the reins down to urge her
                  on (once: walk, twice: gallop); pull them back to her to slow and stop. The left stick works too.
     Aircraft     right stick: the control column (pull back: nose up); left stick: throttle and rudder.
   Your weapons weigh what they weigh: a rifle in one hand swings a little behind your hand, a machine gun more; hold the
   fore-end with the other hand and it steadies. The headset runs at 90 frames a second when the battle is light enough,
   and drops back to 72 by itself when it isn't.
   On a computer, getting in and out is shown: you step up and duck into the seat (and climb down again), not a jump cut. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU,V3=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI;
const on=()=>!!(G.vr&&G.vr.on&&G.vr.on());
const cl=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},UP=new V3(0,1,0),QY=new Q().setFromAxisAngle(UP,PI);
const qy=y=>new Q().setFromAxisAngle(UP,y),dzn=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;
const yawOf=q=>{const f=new V3(0,0,-1).applyQuaternion(q);return Math.atan2(-f.x,-f.z)};
const _v=new V3(),_w=new V3(),_q=new Q();

/* ---------------- the seat: where your head goes while you ride ---------------- */
const E=new V3(),Qb=new Q(),camP=new V3(),camQ=new Q(),rq=new Q();let camOk=false,seatK=null,h0=null,qoff=new Q(),sitT=0,lastPT=0;
function rideObj(){return P.ride?P.ride.obj:P.seatV||null}
function seatOf(){const r=P.ride,o=rideObj();if(!o)return false;const t=r?r.type:'pass';
  if(t==='emp'){E.set(P.x,P.y+P.eye,P.z);Qb.copy(qy(o.yawP||0));return true}
  if(t==='horse'||t==='pass'){E.set(P.x,P.y+P.eye,P.z);if(o.g){o.g.updateWorldMatrix(true,false);o.g.getWorldQuaternion(Qb).multiply(QY)}else Qb.copy(qy(P.yaw));return true}
  if(t==='jeep'){o.g.updateWorldMatrix(true,false);E.copy(o.g.localToWorld(_v.set(.33,1.88,-.08)));o.g.getWorldQuaternion(Qb).multiply(QY);return true}
  if(G.vehicles&&G.vehicles.includes(o)&&o.g){o.g.updateWorldMatrix(true,false);
    // inside the hull at the driver's seat, looking out through the vision slit (click the right stick to put your head out of the hatch)
    if(!o.light&&!hatchUp){const c=cabin(o);cabShow(o,true);E.copy(o.g.localToWorld(_v.copy(c.userData.eye)));o.g.getWorldQuaternion(Qb).multiply(QY);return true}
    cabShow(o,false);
    if(o.turret)E.copy(o.turret.localToWorld(_v.set(0,o.light?1.0:o.kind==='modern'?1.55:1.6,0)));else E.copy(o.g.localToWorld(_v.set(0,3.2,1.2)));
    o.g.getWorldQuaternion(Qb).multiply(QY);return true}
  // aircraft: always your seat in the cockpit, whatever the screen game shows
  if(t==='jet'&&G.jetEye&&o.g&&o.C){const e=G.jetEye(o);E.copy(e.p);Qb.copy(e.q);return true}
  if(t==='liner'&&G.linerEye&&o.g){const e=G.linerEye(o);E.copy(e.p);Qb.copy(e.q);return true}
  if(!camOk)return false;E.copy(camP);Qb.copy(camQ);return true}
/* ---------------- inside a tank ----------------
   The crew compartment, built round the driver's seat the first time you climb in: armour walls painted the way they were
   (white enamel in the 1910s-40s so the crew could see, pale green later), the vision slit in the front plate with its
   armoured glass block and the armour's thickness round it, a periscope in the roof, the closed hatch over your head, the
   instrument panel with its dials on your left, the seat, shells racked behind you, pipes and cables, a caged lamp. While
   you're inside the outer hull is not drawn (the walls are your view now), so the slit is your window on the battle; the
   turret still turns where you look and fires with A. Click the right stick to open the hatch and stand up in it. */
let hatchUp=false,cabV=null,cabHid=[];
const DIALT={};function dialTex(k){if(DIALT[k])return DIALT[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='#e9e4d2';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.strokeStyle='#1a1a18';x.lineWidth=5;x.beginPath();x.arc(64,64,59,0,7);x.stroke();x.lineWidth=3;
  for(let i=0;i<=10;i++){const a=Math.PI*.75+i/10*Math.PI*1.5;x.beginPath();x.moveTo(64+Math.cos(a)*50,64+Math.sin(a)*50);x.lineTo(64+Math.cos(a)*(i%5?42:36),64+Math.sin(a)*(i%5?42:36));x.stroke()}
  x.fillStyle='#1a1a18';x.font='bold 17px sans-serif';x.textAlign='center';x.fillText(k,64,98);const a=Math.PI*.75+(.25+Math.random()*.5)*Math.PI*1.5;x.strokeStyle='#b0201a';x.lineWidth=4;x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*44,64+Math.sin(a)*44);x.stroke();
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return DIALT[k]=t}
// the textures of the inside, drawn once: enamel paint worn to primer and bare steel where hands and boots go, with grime
// and rust runs; diamond checker plate for the floor; a first-aid box's cross; an LCD for a modern driver's panel
const CT={};function ctex(k,f,n=512){if(CT[k])return CT[k];const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');f(x,n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return CT[k]=t}
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
function paintTex(base){return ctex('p'+base,(x,n)=>{x.fillStyle=base;x.fillRect(0,0,n,n);
  for(let i=0;i<500;i++){const r=rnd()*26+6;x.fillStyle=`rgba(${rnd()<.5?'255,255,255':'60,50,40'},${rnd()*.022})`;x.beginPath();x.arc(rnd()*n,rnd()*n,r,0,7);x.fill()}
  for(let i=0;i<70;i++){x.strokeStyle=`rgba(40,36,30,${.04+rnd()*.09})`;x.lineWidth=rnd()*1.1+.3;const a=rnd()*n,b=rnd()*n,l=rnd()*40+6,an=rnd()*6.28;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(an)*l,b+Math.sin(an)*l);x.stroke()}
  for(let i=0;i<10;i++){const a=rnd()*n,b=rnd()*n,r=rnd()*4+1.5;x.fillStyle='rgba(110,102,92,.45)';x.beginPath();x.ellipse(a,b,r,r*(.4+rnd()*.6),rnd()*3,0,7);x.fill();x.fillStyle='rgba(150,150,150,.35)';x.beginPath();x.ellipse(a,b,r*.5,r*.3,0,0,7);x.fill()}
  for(let i=0;i<14;i++){const a=rnd()*n,b=rnd()*n*.8,l=rnd()*90+30,g=x.createLinearGradient(0,b,0,b+l);g.addColorStop(0,'rgba(120,64,30,.28)');g.addColorStop(1,'rgba(120,64,30,0)');x.fillStyle=g;x.fillRect(a,b,rnd()*4+2,l)}})}
const floorTex=()=>ctex('floor',(x,n)=>{x.fillStyle='#4a4a46';x.fillRect(0,0,n,n);const s=n/12;
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){const cx=(i+.5)*s,cy=(j+.5)*s;x.save();x.translate(cx,cy);x.rotate((i+j)%2?.785:-.785);const g=x.createLinearGradient(-s*.3,0,s*.3,0);g.addColorStop(0,'#77776f');g.addColorStop(1,'#2e2e2a');x.fillStyle=g;x.fillRect(-s*.32,-s*.06,s*.64,s*.12);x.restore()}
  for(let i=0;i<300;i++){x.fillStyle=`rgba(${rnd()<.4?'90,60,30':'20,20,18'},${rnd()*.25})`;x.beginPath();x.arc(rnd()*n,rnd()*n,rnd()*16+3,0,7);x.fill()}});
const crossTex=()=>ctex('cross',(x,n)=>{x.fillStyle='#5a5e3e';x.fillRect(0,0,n,n);x.fillStyle='#f2efe6';x.fillRect(n*.3,n*.3,n*.4,n*.4);x.fillStyle='#b01c14';x.fillRect(n*.45,n*.34,n*.1,n*.32);x.fillRect(n*.34,n*.45,n*.32,n*.1)},128);
const lcdTex=()=>ctex('lcd',(x,n)=>{x.fillStyle='#04140a';x.fillRect(0,0,n,n/2);x.fillStyle='#57ff8a';x.font='bold 64px monospace';x.fillText('24 km/h',24,80);x.font='34px monospace';x.fillText('RPM 1850   GEAR 3',24,140);x.fillText('FUEL 72%  OIL OK',24,190);
  x.strokeStyle='#57ff8a';x.lineWidth=3;x.strokeRect(370,30,120,60);x.fillRect(374,34,84,52)},512);
// the UVs of a box in metres (so a texture is never stretched), and the vertex colours that darken it toward the floor
function boxUV(g,w,h,d,sc){const uv=g.attributes.uv,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/sc,uv.getY(i)*dims[f][1]/sc)}uv.needsUpdate=true}
function grime(g,y0,yC){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i)+yC,t=Math.max(0,Math.min(1,(y-y0)/.75)),k=.5+.5*t*t*(3-2*t);c[i*3]=c[i*3+1]=c[i*3+2]=k}g.setAttribute('color',new THREE.BufferAttribute(c,3))}
function cabin(o){if(o.cab)return o.cab;const era=G.war?G.war.era:5,ww1=!o.turret,modern=era>=6,g=new THREE.Group(),S=THREE.MeshStandardMaterial;
  const pt=paintTex(modern?'#b7c0ad':'#dcd7c6'),paint=new S({color:0xffffff,map:pt,vertexColors:true,roughness:.68,metalness:.12}),
    floor=new S({map:floorTex(),roughness:.55,metalness:.6,vertexColors:true}),dk=new S({color:0x2b2b27,roughness:.75,metalness:.35}),
    steel=new S({color:0x62625b,roughness:.4,metalness:.75}),brass=new S({color:0xb8913c,roughness:.3,metalness:.9}),pad=new S({color:modern?0x2e3328:0x3b2b1c,roughness:.95}),
    olive=new S({color:0x4a4f36,roughness:.8}),rub=new S({color:0x161614,roughness:.9}),
    glass=new S({color:0x9db4ae,roughness:.04,metalness:.1,transparent:true,opacity:.14,depthWrite:false}),lamp=new THREE.MeshBasicMaterial({color:0xffe2a0,toneMapped:false});
  const X0=-.58,X1=.47,Y0=-1.05,Y1=.21,Z0=-.8,Z1=.43,T=.04,sy0=-.035,sy1=.045,sx=.21;
  // the hatch over you (doors.js) and where it is from your eyes: the roof has its opening there, with a collar up to the lid
  const ty0=o.turret?o.turret.position.y:2.25,eyeL=ww1?new V3(0,ty0-.05,(o.hl||3.9)-2.15):new V3(.42,ty0-.32,(o.hl||3.05)-1.3),hE=G.doors&&G.doors.entries(o).find(e=>e.kind==='hatch'),
    HR=hE?hE.hatchP.clone().sub(eyeL):new V3(0,.32,0),hx=cl(HR.x,X0+.32,X1-.32),hz=cl(HR.z,Z0+.32,Z1-.32),HW=.3;
  const box=(w,h,d,m,x,y,z)=>{const geo=new THREE.BoxGeometry(w,h,d);if(m===paint||m===floor){boxUV(geo,w,h,d,m===floor?.5:.9);grime(geo,Y0,y)}const b=new THREE.Mesh(geo,m);b.position.set(x,y,z);g.add(b);return b},
    cyl=(r,l,m,x,y,z,ax,seg=14)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,seg),m);c.position.set(x,y,z);if(ax==='x')c.rotation.z=Math.PI/2;if(ax==='z')c.rotation.x=Math.PI/2;g.add(c);return c};
  // the shell: floor plate, roof, side walls, back wall, the front plate round the slit
  box(X1-X0,T,Z1-Z0,floor,(X0+X1)/2,Y0,(Z0+Z1)/2);box(X1-X0,T,Z1-(hz+HW),paint,(X0+X1)/2,Y1,(hz+HW+Z1)/2);box(X1-X0,T,(hz-HW)-Z0,paint,(X0+X1)/2,Y1,(Z0+hz-HW)/2);box(X1-(hx+HW),T,2*HW,paint,(hx+HW+X1)/2,Y1,hz);box((hx-HW)-X0,T,2*HW,paint,(X0+hx-HW)/2,Y1,hz);
  box(T,Y1-Y0,Z1-Z0,paint,X1,(Y0+Y1)/2,(Z0+Z1)/2);box(T,Y1-Y0,Z1-Z0,paint,X0,(Y0+Y1)/2,(Z0+Z1)/2);box(X1-X0,Y1-Y0,T,paint,(X0+X1)/2,(Y0+Y1)/2,Z0);
  box(X1-X0,sy0-Y0,T,paint,(X0+X1)/2,(Y0+sy0)/2,Z1);box(X1-X0,Y1-sy1,T,paint,(X0+X1)/2,(sy1+Y1)/2,Z1);box(X1-sx,sy1-sy0,T,paint,(sx+X1)/2,(sy0+sy1)/2,Z1);box(-sx-X0,sy1-sy0,T,paint,(X0-sx)/2,(sy0+sy1)/2,Z1);
  // the frames: angle-iron ribs up the walls and across the roof, a stringer along each side, rivets in rows along them
  const rivP=[];const rib=(x,z,dir)=>{box(.03,Y1-Y0-.04,.05,paint,x,(Y0+Y1)/2,z);for(let y=Y0+.12;y<Y1-.05;y+=.1)rivP.push([x-dir*.016,y,z+.016],[x-dir*.016,y,z-.016])};
  for(const z of[-.55,-.2,.15]){rib(X1-.035,z,1);rib(X0+.035,z,-1);if(Math.abs(z-hz)>HW+.03)box(X1-X0-.08,.03,.05,paint,(X0+X1)/2,Y1-.035,z)}
  for(const x of[X1-.03,X0+.03]){box(.025,.05,Z1-Z0,paint,x,-.46,(Z0+Z1)/2);for(let z=Z0+.08;z<Z1-.04;z+=.09)rivP.push([x-(x>0?.014:-.014),-.44,z])}
  for(let x=X0+.08;x<X1-.04;x+=.09){rivP.push([x,sy1+.07,Z1-.022],[x,sy0-.07,Z1-.022])}
  {const rg=new THREE.SphereGeometry(.0065,8,5,0,Math.PI*2,0,Math.PI/2);rg.rotateX(Math.PI/2);const im=new THREE.InstancedMesh(rg,steel,rivP.length),M4=new THREE.Matrix4(),q=new THREE.Quaternion();
    rivP.forEach((p,i)=>{const n=Math.abs(p[0]-X1)<.08?new V3(-1,0,0):Math.abs(p[0]-X0)<.08?new V3(1,0,0):new V3(0,0,-1);q.setFromUnitVectors(new V3(0,0,1),n);M4.compose(new V3(...p),q,new V3(1,1,1));im.setMatrixAt(i,M4)});g.add(im)}
  // the vision port: the armour's depth round the slit, the armoured glass block in a bolted frame, the visor flap above
  const D=.11;box(2*sx,.012,D,steel,0,sy0,Z1+D/2);box(2*sx,.012,D,steel,0,sy1,Z1+D/2);box(.012,sy1-sy0,D,steel,sx,(sy0+sy1)/2,Z1+D/2);box(.012,sy1-sy0,D,steel,-sx,(sy0+sy1)/2,Z1+D/2);
  box(2*sx,sy1-sy0,.035,glass,0,(sy0+sy1)/2,Z1-.03);
  for(const [w,h,x,y] of[[2*sx+.07,.03,0,sy1+.015],[2*sx+.07,.03,0,sy0-.015],[.035,sy1-sy0+.06,sx+.017,(sy0+sy1)/2],[.035,sy1-sy0+.06,-sx-.017,(sy0+sy1)/2]])box(w,h,.03,dk,x,y,Z1-.035);
  for(const x of[-sx-.017,sx+.017])for(const y of[sy0-.015,sy1+.015])cyl(.008,.012,steel,x,y,Z1-.055,'z',8);
  cyl(.012,2*sx+.08,steel,0,sy1+.065,Z1-.025,'x');for(const x of[sx+.06,-sx-.06])box(.05,.05,.04,steel,x,sy1+.065,Z1-.03);box(.03,.09,.02,dk,sx+.03,sy1+.03,Z1-.06).rotation.z=.4;
  // the periscope over the slit, rubber brow pad on it
  box(.2,.07,.06,dk,-.02,Y1-.045,Z1-.05);box(.17,.035,.01,new S({color:0x6f8790,roughness:.05,metalness:.4,emissive:0x2a3a40}),-.02,Y1-.07,Z1-.085);box(.2,.02,.03,rub,-.02,Y1-.088,Z1-.1);
  // the hatch: a round lid with its hinge, a locking lever and a counter-spring, the padded rim
  {const ch=Math.max(.05,HR.y-Y1+.02),col=new THREE.Mesh(new THREE.CylinderGeometry(.285,.285,ch,24,1,true),paint.clone());col.material.side=THREE.DoubleSide;col.material.vertexColors=false;col.position.set(hx,Y1+ch/2-.02,hz);g.add(col);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.29,.025,8,32),pad);rim.rotation.x=Math.PI/2;rim.position.set(hx,Y1-.03,hz);g.add(rim);
    // a grab bar beside the opening, to pull yourself up and out by
    const gb=cyl(.012,.3,steel,hx-HW-.06,Y1-.05,hz,'z');for(const dz of[-.14,.14])box(.02,.05,.02,steel,hx-HW-.06,Y1-.02,hz+dz)}
  // the instrument panel on your left: gauges (1910s-90s) or a display (modern), switches with guards, a red starter button
  box(.035,.26,.42,dk,X1-.06,-.25,.14);
  if(modern){const s=new THREE.Mesh(new THREE.PlaneGeometry(.2,.1),new THREE.MeshBasicMaterial({map:lcdTex(),toneMapped:false}));s.material.map.repeat.set(1,.5);s.material.map.offset.set(0,.5);s.position.set(X1-.08,-.2,.18);s.rotation.y=-Math.PI/2;g.add(s)}
  else['km/h','RPM','OIL','TEMP','FUEL'].forEach((k,i)=>{const d=new THREE.Mesh(new THREE.CircleGeometry(i<2?.045:.03,24),new THREE.MeshBasicMaterial({map:dialTex(k),toneMapped:false}));
    d.position.set(X1-.08,-.2+(i<2?0:-.1),i<2?.24-i*.12:.3-(i-2)*.075);d.rotation.y=-Math.PI/2;g.add(d);const r=new THREE.Mesh(new THREE.TorusGeometry(i<2?.047:.032,.004,6,24),brass);r.position.copy(d.position);r.rotation.copy(d.rotation);g.add(r)});
  for(let i=0;i<4;i++){box(.02,.012,.012,steel,X1-.085,-.34,.05+i*.035);box(.012,.025,.03,dk,X1-.09,-.325,.05+i*.035)}box(.02,.02,.02,new S({color:0xb01c14,roughness:.4,emissive:0x400000}),X1-.085,-.34,-.06);
  // the seat with its cushion and back, its frame; the floor pedals; the gear lever with its knob and the handbrake
  box(.42,.07,.38,pad,0,-.72,-.32);box(.42,.42,.07,pad,0,-.48,-.53);box(.4,.02,.36,dk,0,-.77,-.32);for(const x of[.18,-.18])box(.04,.28,.04,steel,x,-.91,-.32);
  for(const x of[-.15,0,.15]){const pd=box(.07,.02,.12,steel,x,-.98,.18);pd.rotation.x=-.5}box(.5,.04,.04,steel,0,-1.0,.27);
  {const gl=cyl(.012,.42,steel,-.3,-.82,-.05);gl.rotation.x=.25;const kn=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),rub);kn.position.set(-.3,-.62,0);g.add(kn);box(.1,.03,.14,dk,-.3,-1.02,-.08)}
  {const hb=cyl(.011,.34,steel,.3,-.84,-.1);hb.rotation.x=-.35;box(.035,.08,.035,rub,.3,-.67,-.16)}
  // shells racked behind you on the right, with their fuse caps; the machine gun's ammunition box
  if(!ww1)for(let r=0;r<2;r++)for(let i=0;i<5;i++){cyl(.027,.46,brass,X0+.06+i*.058,-.93+r*.058,-.5,'z');cyl(.016,.07,steel,X0+.06+i*.058,-.93+r*.058,-.25,'z')}
  if(!ww1)for(let i=0;i<3;i++)box(.012,.14,.3,dk,X0+.02+i*.0,-.9,-.5).position.x=X0+.03+i*.12;
  box(.16,.12,.24,olive,X0+.12,-.55,.2);box(.17,.02,.25,olive,X0+.12,-.48,.2);box(.03,.012,.08,steel,X0+.12,-.47,.2);
  // things the crew keep in here: a first-aid box, a canteen on a hook, the intercom box and a crew headset on its cable, a map case
  {const fa=new THREE.Mesh(new THREE.BoxGeometry(.05,.14,.18),[olive,olive,olive,olive,olive,new S({map:crossTex(),roughness:.8})]);fa.position.set(X0+.045,-.05,.3);fa.rotation.y=Math.PI/2;g.add(fa);fa.material[4]=new S({map:crossTex(),roughness:.8});}
  {const ct=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.16,16),new S({color:0x5f6448,roughness:.85}));ct.scale.z=.45;ct.position.set(X0+.05,-.25,-.1);g.add(ct);cyl(.015,.03,dk,X0+.05,-.155,-.1)}
  box(.1,.08,.05,dk,X1-.04,.05,-.45);{const hs=new THREE.Mesh(new THREE.TorusGeometry(.08,.012,8,20,Math.PI),rub);hs.position.set(X1-.06,-.03,-.62);hs.rotation.y=Math.PI/2;g.add(hs);for(const z of[-.54,-.7]){const ear=cyl(.035,.03,rub,X1-.06,-.08,z,'z',14);ear.rotation.set(0,0,0);ear.rotation.x=Math.PI/2}
    for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.TorusGeometry(.02,.004,5,12),rub);c.position.set(X1-.05,-.16-i*.025,-.5);c.rotation.y=Math.PI/2;g.add(c)}}
  box(.02,.22,.3,new S({color:0x6a5a3a,roughness:.9}),X1-.035,-.02,-.2);box(.022,.03,.05,steel,X1-.04,.08,-.2);
  // pipes and cables along the roof and walls, clips on them; the caged lamp and its glow
  cyl(.014,Z1-Z0,steel,X1-.05,Y1-.05,(Z0+Z1)/2,'z');cyl(.01,Z1-Z0,dk,X0+.05,Y1-.06,(Z0+Z1)/2,'z');cyl(.012,X1-X0,steel,(X0+X1)/2,Y1-.05,Z0+.05,'x');cyl(.009,Y1-Y0,dk,X0+.06,(Y0+Y1)/2,Z0+.06);
  for(const z of[-.6,-.3,0,.3])box(.03,.03,.012,steel,X1-.05,Y1-.035,z);
  box(.06,.02,.06,steel,-.44,Y1-.03,.1);const lp=new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),lamp);lp.position.set(-.44,Y1-.065,.1);g.add(lp);
  for(let i=0;i<4;i++){const w=new THREE.Mesh(new THREE.TorusGeometry(.032,.0025,4,16,Math.PI),steel);w.position.set(-.44,Y1-.04,.1);w.rotation.set(Math.PI,i*Math.PI/4,0);g.add(w)}
  {const gc=document.createElement('canvas');gc.width=gc.height=64;const gx=gc.getContext('2d'),gr=gx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,220,150,.8)');gr.addColorStop(1,'rgba(255,220,150,0)');gx.fillStyle=gr;gx.fillRect(0,0,64,64);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.7}));sp.scale.set(.16,.16,1);sp.position.copy(lp.position);g.add(sp)}
  g.traverse(m=>{if(m.isMesh){m.castShadow=!m.material.transparent;m.receiveShadow=true}m.userData.cab=1});
  const ty=o.turret?o.turret.position.y:2.25;g.userData.eye=ww1?new V3(0,ty-.05,(o.hl||3.9)-2.15):new V3(.42,ty-.32,(o.hl||3.05)-1.3);g.position.copy(g.userData.eye);
  g.visible=false;o.g.add(g);return o.cab=g}
// while you're inside: the interior shows and the outer hull (not the turret, which you still aim) is hidden; and back again
function cabShow(o,inside){if(inside&&cabV===o)return;if(!inside&&cabV!==o)return;cabRestore();if(!inside)return;cabV=o;
  const tur=o.turret;o.g.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.cab||m.userData.door)return;let p=m;while(p&&p!==o.g){if(p===tur)return;p=p.parent}cabHid.push(m);m.visible=false});if(o.cab)o.cab.visible=true}
function cabRestore(){for(const m of cabHid)m.visible=true;cabHid=[];if(cabV&&cabV.cab)cabV.cab.visible=false;cabV=null}
function hatch(){const r=P.ride,o=r&&r.obj;if(!o||!G.vehicles||!G.vehicles.includes(o)||o.light)return false;hatchUp=!hatchUp;{const he=G.doors&&G.doors.entries(o).find(e=>e.kind==='hatch');if(he&&hatchUp)G.doors.open(he)}const xc=G.vr.cam&&G.vr.cam();if(xc)fadeIn(xc);
  G.banner&&G.banner(hatchUp?'Head out of the hatch':'Inside, at the driver\'s seat',hatchUp?'Click the right stick to drop back inside':'Look out through the vision slit. Click the right stick to open the hatch');return true}
let fadeM=null,fadeA=0;
function fadeIn(xc){if(!fadeM){fadeM=new THREE.Mesh(new THREE.SphereGeometry(.25,16,10),new THREE.MeshBasicMaterial({color:0,side:THREE.BackSide,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false}));fadeM.renderOrder=1000;fadeM.frustumCulled=false}
  if(fadeM.parent!==xc)xc.add(fadeM);fadeA=1}
function fadeTick(dt){if(!fadeM)return;fadeA=Math.max(0,fadeA-dt/.4);fadeM.material.opacity=Math.min(1,fadeA*1.6);fadeM.visible=fadeA>0}
function enter(xc){h0=xc.position.clone();qoff=qy(-yawOf(xc.quaternion));sitT=0;fadeIn(xc);for(const h of['l','r'])hold[h]=null;aim.ok=false}
function leave(rig,xc){seatK=null;cabRestore();hatchUp=false;G.vrDrive=null;for(const h of['l','r'])hold[h]=null;if(G.vr&&G.vr.setYaw0)G.vr.setYaw0(yawOf(rig.quaternion));if(xc)fadeIn(xc);if(levers)levers.visible=false}
function place(rig,xc){const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-(lastPT||now)));lastPT=now;fadeTick(dt);
  const k=rideObj();if(!k||!on()||!P.alive){if(seatK)leave(rig,xc);return false}
  if(!seatOf())return false;
  if(seatK!==k){enter(xc);seatK=k}
  // sit down for real (or stand up out of the hatch) and after a moment the seat meets you there
  const dy=xc.position.y-h0.y;if(dy<-.14||dy>.22){sitT+=dt;if(sitT>.5)h0.y+=(xc.position.y-h0.y)*Math.min(1,dt*2.5)}else sitT=0;
  // step away from where you sat in your room and you drift back into the seat
  const dx=xc.position.x-h0.x,dz=xc.position.z-h0.z;if(dx*dx+dz*dz>.35*.35){h0.x+=dx*Math.min(1,dt*1.5);h0.z+=dz*Math.min(1,dt*1.5)}
  rq.copy(Qb).multiply(qoff);rig.quaternion.copy(rq);rig.position.copy(E).sub(_v.copy(h0).applyQuaternion(rq));rig.updateMatrixWorld(true);
  if(levers)levers.visible=!!(P.ride&&G.vehicles&&G.vehicles.includes(P.ride.obj)&&P.ride.type!=='jeep'&&P.ride.type!=='horse');
  if(levers&&levers.visible){levers.position.copy(E);levers.quaternion.copy(Qb);levers.updateMatrixWorld(true)}
  return true}

/* ---------------- your hands ---------------- */
const hold={l:null,r:null},gr={l:false,r:false},grE={l:false,r:false},HP={l:new V3(),r:new V3()},hasH={l:false,r:false};
function hands(pd,ctl){for(const h of['l','r']){const g=pd[h==='l'?'left':'right'],b=!!(g&&g.buttons[1]&&g.buttons[1].pressed);grE[h]=b&&!gr[h];gr[h]=b;if(!b)hold[h]=null;
    const c=ctl&&ctl[h==='l'?'left':'right'];hasH[h]=!!(c&&c.grip);if(hasH[h]){c.grip.updateWorldMatrix(true,false);c.grip.getWorldPosition(HP[h])}}}
const trig=(g)=>g&&g.buttons[0]?(g.buttons[0].value!=null?g.buttons[0].value:g.buttons[0].pressed?1:0):0;
function buzz(h,a,ms){try{const S=G.vr.session&&G.vr.session();if(!S)return;for(const s of S.inputSources)if(s.handedness===(h==='l'?'left':'right')&&s.gamepad&&s.gamepad.hapticActuators&&s.gamepad.hapticActuators[0])s.gamepad.hapticActuators[0].pulse(a,ms)}catch(e){}}
// one yellow glow for the thing your hand is near
let glow=null;function glowAt(p,a){if(!glow){glow=new THREE.Group();const Y=new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.55,depthTest:false,toneMapped:false});
    const s=new THREE.Mesh(new THREE.SphereGeometry(.035,14,10),Y),r=new THREE.Mesh(new THREE.TorusGeometry(.065,.005,6,28),Y.clone());s.renderOrder=r.renderOrder=30;glow.add(s,r);glow.userData.r=r}
  if(!p){if(glow.parent)glow.parent.remove(glow);return}if(glow.parent!==G.scene)G.scene.add(glow);glow.position.copy(p);const xc=G.vr.cam&&G.vr.cam();if(xc){xc.getWorldPosition(_w);glow.lookAt(_w)}
  const t=G.time||0;glow.children[0].material.opacity=(.35+.25*Math.sin(t*9))*(a==null?1:a);glow.userData.r.scale.setScalar(1+.15*Math.sin(t*6))}

/* ---------------- getting in by taking hold ---------------- */
function handles(){const out=[];if(!P.alive||P.ride||P.seatV||P.swim||P.chute)return out;const near=(x,z)=>Math.abs(x-P.x)<4.5&&Math.abs(z-P.z)<4.5;
  for(const e of G.emps||[]){if(e.jeep||!near(e.x,e.z))continue;const H=empGrips(e);if(H)out.push({p:H.c,n:{o:e,type:'emp'}})}
  for(const h of G.horses||[]){if(!near(h.x,h.z)||h.dead)continue;const d=_v.set(P.x-h.x,0,P.z-h.z);if(d.lengthSq()>1e-4)d.normalize().multiplyScalar(.3);out.push({p:new V3(h.x+d.x,(h.y||0)+1.35,h.z+d.z),n:{o:h,type:'horse'}})}
  return out}
function boarding(){if(doorPts())return;const H=handles();let best=null,bd=.36,bh=null;
  for(const c of H)for(const h of['l','r']){if(!hasH[h])continue;const d=HP[h].distanceTo(c.p);if(d<bd){bd=d;best=c;bh=h}}
  glowAt(best?best.p:null,best?cl(1.4-bd*2.5,.3,1):0);
  if(best&&bd<.22&&grE[bh]&&G.board){if(G.board(best.n)){buzz(bh,.8,60);glowAt(null)}}}
/* doors, hatches, tailgates and ramps (doors.js): take the handle and the door swings with your hand on its hinge; once it's
   open, take the door frame (or the hatch rim, or the tailgate's edge) to get in, or out. A grab rail on a tank's hull side
   climbs you up onto the deck. Returns true while it has something to show. */
function doorPts(){const D=G.doors;if(!D)return false;let busy=false;
  for(const h of['l','r'])if(hold[h]&&hold[h].k==='door'){D.drag(hold[h].e,HP[h]);busy=true;const a=hold[h].e.ang;if(Math.abs(a-(hold[h].la||0))>.12){buzz(h,.15,12);hold[h].la=a}}
  const pts=D.vrPoints();let best=null,bd=.3,bh=null;
  for(const c of pts)for(const h of['l','r']){if(!hasH[h]||hold[h])continue;const d=HP[h].distanceTo(c.p);if(d<bd){bd=d;best=c;bh=h}}
  if(!best){if(!busy)glowAt(null);else glowAt(null);return busy}
  glowAt(best.p,cl(1.4-bd*3,.35,1));
  if(bd<.2&&grE[bh]){if(best.kind==='drag'){hold[bh]={k:'door',e:best.e,la:best.e.ang};D.grab(best.e,HP[bh]);buzz(bh,.5,30)}else{best.act();buzz(bh,.8,60);glowAt(null)}}
  return true}

/* ---------------- the jeep: the wheel and the pedals ---------------- */
let ring=null;
function jeep(v,pd,dt,lx,ly){const sw=v.sw,par=sw&&sw.parent;let n=0,da=0,near=false;
  if(par){par.updateWorldMatrix(true,false);
    for(const h of['l','r']){if(!hasH[h])continue;const lp=par.worldToLocal(_v.copy(HP[h])),a=Math.atan2(lp.x,lp.y),rad=Math.hypot(lp.x,lp.y),onRim=rad>.09&&rad<.32&&Math.abs(lp.z)<.13;
      if(onRim&&!hold[h])near=true;
      if(grE[h]&&!hold[h]&&onRim){hold[h]={k:'wheel',a};buzz(h,.5,30)}
      if(hold[h]&&hold[h].k==='wheel'){da+=wrap(a-hold[h].a);hold[h].a=a;n++}}}
  if(v._vrSt==null)v._vrSt=0;
  if(n)v._vrSt=cl(v._vrSt+da/n/2.4,-.5,.5);
  else if(Math.abs(lx)>.2)v._vrSt+=(-dzn(lx)*.5-v._vrSt)*Math.min(1,dt*4);
  else v._vrSt*=1-Math.min(1,dt*(1.2+Math.abs(v.spd||0)*.15));     // the wheel comes back to the middle when you let go
  // the rim lights up when your hand is on it but not holding
  if(!ring&&v.swG){ring=new THREE.Mesh(new THREE.TorusGeometry(.19,.012,6,36),new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.4,depthTest:false,toneMapped:false}));ring.renderOrder=30}
  if(ring){if(near&&!n){if(ring.parent!==v.swG)v.swG.add(ring);ring.material.opacity=.25+.2*Math.sin((G.time||0)*9)}else if(ring.parent)ring.parent.remove(ring)}
  let thr=trig(pd.right)-trig(pd.left);if(Math.abs(ly)>.2)thr=-dzn(ly);
  G.vrDrive={thr:cl(thr,-1,1),steer:v._vrSt};
  // the door beside you: the handle inside swings it; once it's open, take the door frame to get out
  if(!doorPts())glowAt(null)}

/* ---------------- a tank: two steering levers ---------------- */
let levers=null;const LV={l:0,r:0};
function leverMake(){if(levers)return levers;levers=new THREE.Group();const st=new THREE.MeshStandardMaterial({color:0x2a2a26,metalness:.6,roughness:.5}),gp=new THREE.MeshStandardMaterial({color:0x3a2a1a,roughness:.8});
  for(const s of[-1,1]){const pv=new THREE.Group();pv.position.set(s*.2,-.62,-.3);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,.24,8),st);sh.position.y=.12;const hd=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.1,10),gp);hd.rotation.z=PI/2;hd.position.y=.25;
    pv.add(sh,hd);levers.add(pv);levers.userData[s<0?'l':'r']={pv,hd}}
  levers.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});return levers}
function tank(v,pd,dt,lx,ly,xc){const L=leverMake();if(L.parent!==G.scene)G.scene.add(L);L.position.copy(E);L.quaternion.copy(Qb);L.updateMatrixWorld(true);let any=false,near=null;
  for(const s of['l','r']){const lv=L.userData[s],top=lv.hd.getWorldPosition(new V3());
    for(const h of['l','r']){if(!hasH[h])continue;if(grE[h]&&!hold[h]&&HP[h].distanceTo(top)<.13){hold[h]={k:'lever',s,z0:L.worldToLocal(HP[h].clone()).z,v0:LV[s]};buzz(h,.45,25)}
      if(!hold[h]&&HP[h].distanceTo(top)<.18)near=top}}
  for(const h of['l','r']){const H=hold[h];if(H&&H.k==='lever'){const z=L.worldToLocal(HP[h].clone()).z;LV[H.s]=cl(H.v0-(z-H.z0)/.14,-1,1);any=true}}
  for(const s of['l','r']){const held=(hold.l&&hold.l.s===s)||(hold.r&&hold.r.s===s);if(!held)LV[s]*=1-Math.min(1,dt*6);L.userData[s].pv.rotation.x=-LV[s]*.45}
  glowAt(near,.7);
  let thr=(LV.l+LV.r)/2,st=(LV.r-LV.l)/2;if(!any){const pt=trig(pd.right)-trig(pd.left);thr=Math.abs(pt)>.05?pt:-dzn(ly);st=-dzn(lx)}
  G.vrDrive={thr,st};
  // the turret goes where you look; the triggers fire
  xc.updateMatrixWorld(true);xc.getWorldDirection(_v);P.yaw=Math.atan2(-_v.x,-_v.z);P.pitch=Math.asin(cl(_v.y,-1,1));G.keys.Space=!!(pd.right&&pd.right.buttons[5]&&pd.right.buttons[5].pressed)}

/* ---------------- a gun: its handles ---------------- */
const aim={ok:false,rel:0,p:0,g0:null,n:0};
function empGrips(e){if(!e.pivot||!e.muzzle)return null;e.g.updateWorldMatrix(true,true);const pv=e.pivot.getWorldPosition(new V3()),mz=e.muzzle.getWorldPosition(new V3()),b=pv.clone().sub(mz);const L=b.length();if(L<1e-3)return null;b.divideScalar(L);
  const c=pv.clone().addScaledVector(b,Math.min(.6,.25+L*.18)),sd=new V3(-b.z,0,b.x);if(sd.lengthSq()<1e-4)sd.set(1,0,0);sd.normalize();return{c,pv,l:c.clone().addScaledVector(sd,.08),r:c.clone().addScaledVector(sd,-.08)}}
function emp(e,pd){const H=empGrips(e);if(!aim.ok){aim.ok=true;aim.rel=wrap(P.yaw-(e.yawP||0));aim.p=P.pitch;aim.n=0}
  if(!H){aim.rel=wrap(P.yaw-(e.yawP||0));aim.p=P.pitch;return}let near=null;
  for(const h of['l','r']){if(!hasH[h])continue;const d=Math.min(HP[h].distanceTo(H.l),HP[h].distanceTo(H.r),HP[h].distanceTo(H.c));if(grE[h]&&!hold[h]&&d<.16){hold[h]={k:'gun'};buzz(h,.5,30)}if(!hold[h]&&d<.25)near=H.c}
  const hs=['l','r'].filter(h=>hold[h]&&hold[h].k==='gun');
  if(hs.length){const mid=new V3();hs.forEach(h=>mid.add(HP[h]));mid.divideScalar(hs.length);const d=H.pv.clone().sub(mid),hy=Math.atan2(-d.x,-d.z),hp=Math.asin(cl(d.y/Math.max(1e-4,d.length()),-1,1));
    if(aim.n!==hs.length||!aim.g0){aim.g0={hy,hp,rel:aim.rel,p:aim.p};aim.n=hs.length}
    aim.rel=wrap(aim.g0.rel+wrap(hy-aim.g0.hy));aim.p=cl(aim.g0.p+(hp-aim.g0.hp),-1.2,1.2)}else{aim.n=0;aim.g0=null}
  const C=e.cfg||{};if(C.arc!=null)aim.rel=cl(aim.rel,-C.arc,C.arc);if(C.pmin!=null)aim.p=cl(aim.p,C.pmin,C.pmax);
  P.yaw=(e.yawP||0)+aim.rel;P.pitch=aim.p;
  // it fires only while you hold it
  if(!hs.length){G.mouse.l=false;G.mouse.pressed=false}
  glowAt(hs.length?null:near,.7)}

/* ---------------- a horse: the reins ---------------- */
const RN={gait:0,cd:0,vy:0,lastY:null,back:0};
function horse(h,pd,dt,K,lx,ly){const Rp=E.clone().add(_v.set(0,-.5,-.42).applyQuaternion(Qb));let near=null;
  for(const k of['l','r']){if(!hasH[k])continue;const d=HP[k].distanceTo(Rp);if(grE[k]&&!hold[k]&&d<.24){hold[k]={k:'rein'};buzz(k,.4,25)}if(!hold[k]&&d<.32)near=Rp}
  const hs=['l','r'].filter(k=>hold[k]&&hold[k].k==='rein');RN.cd=Math.max(0,RN.cd-dt);
  if(!hs.length){RN.lastY=null;RN.g0=null;RN.gait=0;glowAt(near,.7);return}glowAt(null);
  const mid=new V3();hs.forEach(k=>mid.add(HP[k]));mid.divideScalar(hs.length);const inv=Qb.clone().invert(),loc=mid.clone().sub(E).applyQuaternion(inv);
  if(!RN.g0||RN.n!==hs.length){RN.g0=loc.clone();RN.n=hs.length}const d=loc.clone().sub(RN.g0);
  if(RN.lastY!=null&&dt>0)RN.vy+=((loc.y-RN.lastY)/dt-RN.vy)*Math.min(1,dt*20);RN.lastY=loc.y;
  // a flick of the reins: on she goes, a pace faster
  if(RN.vy<-1.3&&!RN.cd){RN.gait=Math.min(2,RN.gait+1);RN.cd=.5;AU.mech&&AU.mech('rustle')}
  // pulled back to you: a pace slower, then halt, then back up
  if(d.z>.1){RN.back+=dt;if(RN.back>.5){RN.back=0;RN.gait=Math.max(-1,RN.gait-1)}}else RN.back=0;
  K.KeyW=RN.gait>=1;K.ShiftLeft=RN.gait>=2;K.KeyS=RN.gait<0;K.KeyA=d.x<-.07;K.KeyD=d.x>.07;
  if(Math.abs(ly)>.35||Math.abs(lx)>.35){K.KeyW=ly<-.35;K.KeyS=ly>.35;K.KeyA=lx<-.35;K.KeyD=lx>.35}
  if(hold.r)P.yaw=(h.yaw||0)+PI}  // the right hand is on the reins, not aiming: she doesn't turn to follow it

/* ---------------- every frame, from the headset's controls ---------------- */
let lastRide=null,pA=false,pB=false;
function input(dt,pd,ctl,K){pd={left:pd.left,right:pd.right};hands(pd,ctl);const r=P.ride,xc=G.vr.cam&&G.vr.cam();
  if(rideObj()!==lastRide){lastRide=rideObj();for(const h of['l','r'])hold[h]=null;aim.ok=false;RN.gait=0;LV.l=LV.r=0}
  const ax=g=>g?[g.axes[2]||0,g.axes[3]||0]:[0,0],[lx,ly]=ax(pd.left),[rx,ry]=ax(pd.right);
  if(!r){G.vrDrive=null;if(ring&&ring.parent)ring.parent.remove(ring);if(!P.seatV)boarding();else{// a passenger: swing your door open from the inside, then take the frame to get out
      if(!doorPts())glowAt(null)}
    return}
  // the left stick steers whatever you are in, as W A S D do on the keyboard; the right trigger is the throttle and the left
  // the brake (and, held, reverse); A fires the main weapon and B the second (the triggers are your feet now)
  const RT=trig(pd.right),LT=trig(pd.left),bA=!!(pd.right&&pd.right.buttons[4]&&pd.right.buttons[4].pressed),bB=!!(pd.right&&pd.right.buttons[5]&&pd.right.buttons[5].pressed);
  K.KeyW=ly<-.35||RT>.25;K.KeyS=ly>.35||LT>.25;K.KeyA=lx<-.35;K.KeyD=lx>.35;
  if(r.type!=='emp'){G.mouse.l=bA;G.mouse.pressed=bA&&!pA;G.mouse.r=false;K.Space=false;K.KeyF=false}pA=bA;
  const t=r.type,o=r.obj;if(t!=='jeep'&&t!=='tank'&&!(G.vehicles&&G.vehicles.includes(o)&&t!=='horse'))G.vrDrive=null;
  if(t==='jeep')jeep(o,pd,dt,lx,ly);
  else if(t==='emp')emp(o,pd);
  else if(t==='horse'){horse(o,pd,dt,K,lx,ly);if(bB&&!pB)G.playerAction&&G.playerAction('reload');K.KeyW=K.KeyW||RT>.25;K.KeyS=K.KeyS||LT>.25}
  else if(t==='jet'){o.mx=(o.mx||0)+dzn(rx)*dt*650;o.my=(o.my||0)-dzn(ry)*dt*650;G.vrDrive=null;K.KeyF=bB;K.Space=bB}
  else if(G.vehicles&&G.vehicles.includes(o)&&xc)tank(o,pd,dt,lx,ly,xc);
  else G.vrDrive=null;pB=bB}
// the right stick is the control column in an aircraft, not jump and crouch
const stickBusy=()=>!!(P.ride&&(P.ride.type==='jet'||P.ride.type==='liner'));

/* ---------------- what a weapon weighs ---------------- */
const sv=new V3();let svOk=false;
function weigh(V,two,dt){const w=G.weap&&G.weap();let tau=0;
  if(!P.slot&&w&&!P.ride&&!P.unarmed){tau=w.pistol?.012:w.mag>=50?.09:w.type==='musket'?.065:w.type==='ar'?.04:w.type==='bow'?.02:.05;if(two)tau*=.35}
  if(!svOk||tau<=0||dt<=0){sv.copy(V);svOk=true;return V}
  sv.lerp(V,1-Math.exp(-dt/tau)).normalize();V.copy(sv);return V}

/* ---------------- 72 or 90 frames a second ---------------- */
let hz=0,fr=[],lastF=0,holdT=0;
function frame(){const S=G.vr.session&&G.vr.session();if(!S||!S.updateTargetFrameRate||!S.supportedFrameRates)return;const want=G.set&&G.set.vrHz||'auto',now=performance.now();
  const rates=Array.from(S.supportedFrameRates||[]);if(!hz)hz=S.frameRate||72;
  if(want!=='auto'){const t=+want;if(t!==hz&&rates.includes(t)){hz=t;S.updateTargetFrameRate(t).catch(()=>{})}return}
  if(lastF){const d=now-lastF;if(d<200)fr.push(d)}lastF=now;if(fr.length<150)return;
  const late=fr.filter(d=>d>1000/hz*1.45).length/fr.length;fr.length=0;
  if(hz>72&&late>.06){hz=72;holdT=now+25000;S.updateTargetFrameRate(72).catch(()=>{})}
  else if(hz<90&&late<.01&&now>holdT&&rates.includes(90)){hz=90;S.updateTargetFrameRate(90).catch(()=>{hz=72})}}
const _rd=G.render;G.render=function(){if(on())try{frame()}catch(e){}else{hz=0;lastF=0;fr.length=0}return _rd.apply(this,arguments)};

/* ---------------- on a computer: climbing in and out ---------------- */
let bl=null,prevCam=null,seatCam=null,was=null;const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const own=o=>!!o&&(P.ride?P.ride.type!=='jet'&&P.ride.type!=='liner':true);
const _up=G.updatePlayer;G.updatePlayer=function(dt){const r=_up.apply(this,arguments);try{
    const cur=rideObj();
    if(on()||!G.cam){bl=null;was=cur;prevCam=null;return r}
    if(cur!==was){if(cur&&own(cur)&&prevCam&&P.alive)bl={t:0,dur:P.ride&&P.ride.type==='emp'?.45:.8,p0:prevCam.p.clone(),q0:prevCam.q.clone(),dir:1};
      else if(!cur&&was&&seatCam&&P.alive&&!P.chute)bl={t:0,dur:.6,p0:seatCam.p.clone(),q0:seatCam.q.clone(),dir:-1};else bl=null;was=cur}
    if(bl){bl.t+=dt;const k=ease(cl(bl.t/bl.dur,0,1)),tp=G.cam.position.clone(),tq=G.cam.quaternion.clone();
      G.cam.position.lerpVectors(bl.p0,tp,k);G.cam.position.y+=(bl.dir>0?-.16:.1)*Math.sin(PI*k);G.cam.quaternion.copy(bl.q0).slerp(tq,k);G.cam.updateMatrixWorld(true);if(bl.t>=bl.dur)bl=null}
    if(cur)seatCam={p:G.cam.position.clone(),q:G.cam.quaternion.clone()};else prevCam={p:G.cam.position.clone(),q:G.cam.quaternion.clone()}}catch(e){if(!G._vrrErr){G._vrrErr=1;console.error('vrride',e)}}return r};
// the camera the game set for the seat this frame (before anything moves it for the hands)
const _ru=G.rideUpdate;G.rideUpdate=function(dt){const r=_ru.apply(this,arguments);try{camP.copy(G.cam.position);camQ.copy(G.cam.quaternion);camOk=true}catch(e){}return r};

G.vrRide={fade:()=>{const xc=G.vr.cam&&G.vr.cam();if(xc)fadeIn(xc)},cabOff:()=>{cabRestore();hatchUp=false},hatch,place,input,weigh,stickBusy,handsOn:()=>!!rideObj(),holding:()=>!!(hold.l||hold.r),hz:()=>hz};
})();
