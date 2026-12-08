/* No Man's Land — the wider armies. Hundreds of soldiers per side, drawn as instanced figures,
   fight along the whole front beyond your sector: they march, hold, fire and fall in the style
   of the era, and your bullets, bombs and shells kill them like anyone else. */
(()=>{
const G=window.NMLG,A=window.NMLA,AU=window.NMLAU,V3=THREE.Vector3,PI=Math.PI;
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let C=null;
const N_BY_Q=sh=>sh<=1024?260:sh<=2048?520:820;   // soldiers per side

// one low-poly soldier; legs are tagged so the shader can swing them
function figGeo(){const parts=[],add=(w,h,d,x,y,z,col,leg)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);const n=g.attributes.position.count,c=new Float32Array(n*3),l=new Float32Array(n);for(let i=0;i<n;i++){c[i*3]=col[0];c[i*3+1]=col[1];c[i*3+2]=col[2];l[i]=leg}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aLeg',new THREE.BufferAttribute(l,1));parts.push(g)};
  const U=[1,1,1],T=[.82,.82,.82],K=[.12,.11,.1],B=[.2,.17,.14];
  add(.36,.56,.24,0,1.2,0,U,0);add(.4,.14,.26,0,1.46,0,U,0);           // torso, shoulders
  add(.13,.5,.13,-.24,1.18,.06,U,0);add(.13,.5,.13,.24,1.18,.1,U,0);   // arms
  add(.15,.46,.16,-.1,.68,0,T,-1);add(.15,.46,.16,.1,.68,0,T,1);       // thighs
  add(.13,.42,.14,-.1,.26,0,T,-1);add(.13,.42,.14,.1,.26,0,T,1);       // shins
  add(.14,.09,.26,-.1,.045,.04,B,-1);add(.14,.09,.26,.1,.045,.04,B,1); // boots
  add(.06,.06,1.0,.12,1.22,.35,K,0);                                   // weapon
  const g=THREE.BufferGeometryUtils?THREE.BufferGeometryUtils.mergeBufferGeometries(parts):merge(parts);return g}
function merge(gs){let n=0;for(const g of gs)n+=g.attributes.position.count;const out=new THREE.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),Co=new Float32Array(n*3),L=new Float32Array(n),idx=[];let o=0;
  for(const g of gs){const pos=g.attributes.position,nor=g.attributes.normal,col=g.attributes.color,leg=g.attributes.aLeg;P.set(pos.array,o*3);N.set(nor.array,o*3);Co.set(col.array,o*3);L.set(leg.array,o);for(const i of g.index.array)idx.push(i+o);o+=pos.count}
  out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));out.setAttribute('color',new THREE.BufferAttribute(Co,3));out.setAttribute('aLeg',new THREE.BufferAttribute(L,1));out.setIndex(idx);return out}
function headGeo(){const g=new THREE.SphereGeometry(.12,8,6);g.scale(1,1.12,1.05);g.translate(0,1.66,0);return g}
function hatGeo(era){let g;if(era<=1){g=new THREE.SphereGeometry(.15,8,5,0,PI*2,0,PI/2);g.translate(0,1.7,0)}else if(era<=3){g=new THREE.CylinderGeometry(.11,.12,.2,8);g.translate(0,1.83,0)}else{g=new THREE.SphereGeometry(.155,9,5,0,PI*2,0,PI/2);g.scale(1,.85,1.08);g.translate(0,1.72,0)}return g}

function animMat(base){base.onBeforeCompile=sh=>{sh.uniforms.uT=G.windU;
  sh.vertexShader='uniform float uT;\nattribute float aLeg;\nattribute vec3 aAnim;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    if(aLeg!=0.){float s=sin(uT*aAnim.z+aAnim.x)*.55*aAnim.y*aLeg;float yy=transformed.y-.92;float zz=transformed.z;transformed.y=.92+yy*cos(s)-zz*sin(s);transformed.z=yy*sin(s)+zz*cos(s);}
    transformed.y+=abs(sin(uT*aAnim.z+aAnim.x))*.05*aAnim.y;`)};return base}
function inst(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;return m}

function build(){clear();const war=G.war;if(!war||!G.world||!G.battle)return;const q=G.quality?G.quality():{sh:2048},n=N_BY_Q(q.sh),era=war.era;
  const anim=new THREE.InstancedBufferAttribute(new Float32Array(n*2*3),3);anim.setUsage(THREE.DynamicDrawUsage);
  const bg=figGeo();bg.setAttribute('aAnim',anim);const hg=headGeo(),hag=hatGeo(era);
  const body=inst(bg,animMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,map:A.tex&&A.tex.fabric||null})),n*2),
    head=inst(hg,new THREE.MeshStandardMaterial({color:0xc89878,roughness:.7}),n*2),hat=inst(hag,new THREE.MeshStandardMaterial({roughness:.6,metalness:era<=1?.5:.15}),n*2);
  const cols=[0,1].map(t=>{const u=G.uniform&&G.uniform(war,t);return{u:new THREE.Color(u&&u.u!=null?u.u:(t?0x6a3a32:0x4a5a3a)),h:new THREE.Color(u&&u.hc!=null?u.hc:(t?0x50463a:0x4a5236))}});
  const M=[];for(let i=0;i<n*2;i++){const team=i<n?0:1;M.push({i,team,x:0,z:0,y:0,tx:0,tz:0,yaw:team?0:PI,ph:Math.random()*6.28,walk:0,dead:0,dt:0,fall:0,fy:0,fire:rand(2,12),prone:0,lane:0});
    body.setColorAt(i,cols[team].u);hat.setColorAt(i,cols[team].h);head.setColorAt(i,new THREE.Color().setHSL(.07,rand(.3,.5),rand(.42,.68)))}
  body.instanceColor.needsUpdate=hat.instanceColor.needsUpdate=head.instanceColor.needsUpdate=true;
  G.world.add(body);G.world.add(head);G.world.add(hat);
  C={war,world:G.world,n,M,body,head,hat,anim,era,t:0,grid:new Map(),fxT:0,sndT:0,shotT:0,volT:rand(8,14),front:-55};
  for(const m of M)spawn(m,true);
  G.crowd=C}
function clear(){if(!C)return;for(const k of['body','head','hat'])if(C[k]){C[k].parent&&C[k].parent.remove(C[k]);C[k].geometry.dispose()}C=null;G.crowd=null}

// where each side stands: the flat valley behind the lines, and the ridges on both flanks
function land(x,z){const h=G.H(x,z);return h>G.SEA+.6&&h<48?h:null}
function slot(m,init){for(let k=0;k<30;k++){const r=Math.random();let x,z;
    if(r<.62){const s=Math.random()<.5?-1:1;x=s*rand(225,470);z=m.team?rand(-250,-150):rand(-10,60)}      // flank armies
    else if(r<.8){x=rand(-240,240);z=m.team?rand(-262,-228):rand(64,82)}                                  // reserve lines
    else{const s=Math.random()<.5?-1:1;x=s*rand(150,235);z=m.team?rand(-240,-180):rand(30,70)}              // the edges of your sector
    if(!init){z+=m.team?-25:20}
    if(land(x,z)!=null)return[x,z]}return[m.team?-300:300,m.team?-240:60]}
function spawn(m,init){const[x,z]=slot(m,init);m.x=x;m.z=z;m.lane=x;m.dead=0;m.fall=0;m.dt=0;m.prone=0;m.reserve=Math.abs(x)<240&&(m.team?z<-225:z>62);m.y=G.H(x,z);pickTarget(m)}
function frontZ(x,t){return C.front+Math.sin(t*.012+x*.006)*28+Math.sin(t*.031+x*.017)*9}
function pickTarget(m){const era=C.era,gap=era<=1?2:era<=3?55:era===4?95:120,f=frontZ(m.lane,C.t);
  if(m.reserve){m.tx=m.x+rand(-3,3);m.tz=m.z+rand(-2,2);return}
  let tz=m.team?f-gap/2-rand(0,era<=1?6:30):f+gap/2+rand(0,era<=1?6:30);if(Math.abs(m.lane)<240&&Math.abs(m.lane)>140)tz=m.team?Math.min(tz,-150):Math.max(tz,25);
  m.tx=clamp(m.lane+rand(-8,8),-480,480);m.tz=tz}

function nearestFoe(m){let best=null,bd=1e9;const ks=key(m.x,m.z);for(let dx=-3;dx<=3;dx++)for(let dz=-6;dz<=6;dz++){const b=C.grid.get(ks+dx*10000+dz);if(!b)continue;for(const o of b){if(o.team===m.team||o.dead)continue;const d=(o.x-m.x)**2+(o.z-m.z)**2;if(d<bd){bd=d;best=o}}}return best}
const CELL=24;function key(x,z){return Math.floor(x/CELL)*10000+Math.floor(z/CELL)}

const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3(1,1,1);
function update(dt){if(!G.war||!G.world||!G.battle)return;if(!C||C.world!==G.world||C.war!==G.war)build();if(!C)return;
  C.t+=dt;const era=C.era,P=G.P,melee=era<=1,musket=era===2||era===3;
  // the front drifts as the battle sways
  C.front+=Math.sin(C.t*.02)*dt*.8;
  C.grid.clear();for(const m of C.M){if(m.dead)continue;const k=key(m.x,m.z);let b=C.grid.get(k);if(!b)C.grid.set(k,b=[]);b.push(m)}
  // musket lines fire together
  let volley=-1;if(musket){C.volT-=dt;if(C.volT<=0){C.volT=rand(9,16);volley=Math.random()<.5?0:1}}
  const sp=melee?1.6:musket?1.25:2.2,live=[0,0];
  for(const m of C.M){
    if(m.dead){m.dt+=dt;m.fall=Math.min(1,m.fall+dt*2.2);if(m.dt>28)spawn(m,false);continue}
    live[m.team]++;
    const dx=m.tx-m.x,dz=m.tz-m.z,d=Math.hypot(dx,dz);
    if(d>1.2){const s=Math.min(d,sp*(m.reserve?.5:1)*dt);m.x+=dx/d*s;m.z+=dz/d*s;m.walk=Math.min(1,m.walk+dt*3);m.yaw=Math.atan2(dx,dz);m.prone=Math.max(0,m.prone-dt*2)}
    else{m.walk=Math.max(0,m.walk-dt*3);if(era>=4&&!m.reserve)m.prone=Math.min(1,m.prone+dt*1.5);if(Math.random()<dt*.06)pickTarget(m)}
    // face the enemy and shoot
    m.fire-=dt;const fire=volley===m.team?!m.reserve&&d<3:m.fire<=0&&!m.reserve&&!musket;
    if(fire){m.fire=melee?rand(3,8):rand(2.5,9);const foe=nearestFoe(m);
      if(foe){const fd=Math.hypot(foe.x-m.x,foe.z-m.z);m.yaw=Math.atan2(foe.x-m.x,foe.z-m.z);
        const reach=melee?2.6:musket?140:260;
        if(fd<reach||(melee&&fd<70&&Math.random()<.4)){shoot(m,foe,fd,melee,musket)}
        else if(melee&&fd<120){m.tx=foe.x;m.tz=foe.z}}}
    m.y=G.H(m.x,m.z)}
  // refill the lines: fresh troops arrive from the rear
  // instance matrices
  const B=C.body,H=C.head,T=C.hat,an=C.anim.array;
  for(const m of C.M){let rx=0,ry=m.yaw,yo=0;
    if(m.dead){rx=-PI/2*easeOut(m.fall)*(m.fy?-1:1);yo=.05}else if(m.prone>0){rx=-PI/2*m.prone*.92;yo=.12*m.prone}
    _e.set(rx,ry,0,'YXZ');_q.setFromEuler(_e);_p.set(m.x,m.y+yo,m.z);_m.compose(_p,_q,_s);B.setMatrixAt(m.i,_m);H.setMatrixAt(m.i,_m);T.setMatrixAt(m.i,_m);
    an[m.i*3]=m.ph;an[m.i*3+1]=m.dead?0:m.walk*(1-m.prone);an[m.i*3+2]=melee?8:7}
  B.instanceMatrix.needsUpdate=H.instanceMatrix.needsUpdate=T.instanceMatrix.needsUpdate=true;C.anim.needsUpdate=true;
  // distant battle sound
  C.sndT-=dt;if(C.sndT<=0){C.sndT=rand(.15,.6);const m=C.M[(Math.random()*C.M.length)|0];if(!m.dead&&!m.reserve&&!melee&&Math.hypot(m.x-P.x,m.z-P.z)>40)AU.gun(musket?'musket':Math.random()<.25&&era>=4?'mg':'rifle',m.x,m.y+1.4,m.z,false)}}
function easeOut(k){return 1-(1-k)*(1-k)}

function shoot(m,foe,fd,melee,musket){const sx=m.x,sy=m.y+1.42,sz=m.z,fx=foe.x,fy=foe.y+1.1,fz=foe.z;
  if(melee){if(fd<2.6){if(Math.random()<.35)kill(foe,null,new V3(fx-sx,0,fz-sz).normalize());return}
    // archers loose an arrow you can see arc
    const d=new V3(fx-sx,0,fz-sz),L=d.length();d.normalize();const vy=.55;const dir=new V3(d.x,vy,d.z).normalize();
    const spd=Math.sqrt(9.8*L/Math.sin(2*Math.atan2(vy,1)))||40;
    if(Math.random()<.5&&C.shotT<40){C.shotT++;G.fireBullet({x:sx,y:sy,z:sz,dx:dir.x,dy:dir.y,dz:dir.z,speed:Math.min(60,spd),team:m.team,owner:{crowd:1},dmg:18,kind:'arrow'})}
    else if(Math.random()<.18)kill(foe,null,d);return}
  const dir=new V3(fx-sx,fy-sy,fz-sz).normalize();
  const mp=new V3(sx+dir.x*.9,sy,sz+dir.z*.9);
  if(Math.hypot(sx-G.P.x,sz-G.P.z)<420){if(musket)G.smoke(mp.x,mp.y,mp.z,{s:.9,s1:3,life:3.5,a:.5,c:.86,vy:.2});G.fxB&&G.fxB.add({x:mp.x,y:mp.y,z:mp.z,life:.06,s0:.35,s1:.55,f:2,r:7,g:4,b:1.5,a:1,fin:.001})}
  // a few real rounds fly (tracers you can see); most outcomes are rolled
  if(C.shotT<30&&Math.random()<.22){C.shotT++;const sp=(musket?.035:.02);G.fireBullet({x:mp.x,y:mp.y,z:mp.z,dx:dir.x+rand(-sp,sp),dy:dir.y+rand(-sp,sp),dz:dir.z+rand(-sp,sp),speed:musket?420:820,team:m.team,owner:{crowd:1},dmg:musket?40:30,kind:musket?'ball':'rifle',tracer:!musket&&Math.random()<.5})}
  const p=musket?.1*(1-fd/160):.05*(1-fd/300)*(foe.prone>.5?.4:1);if(Math.random()<p)kill(foe,null,dir)}
setInterval(()=>{if(C)C.shotT=0},1000);

function kill(m,src,dir){if(m.dead)return;m.dead=1;m.dt=0;m.fall=0;m.fy=dir?((Math.sin(m.yaw)*dir.x+Math.cos(m.yaw)*dir.z)>0?1:0):0;m.walk=0;
  if(src===G.PT&&G.onKill)G.onKill({team:m.team,x:m.x,z:m.z,y:m.y},G.PT,'body')}

// your bullets (and everyone's) can hit them
G.crowdRay=function(o,d,len,team){if(!C)return null;let best=null,bt=len;const steps=Math.ceil(len/CELL)+1,seen=new Set();
  for(let s=0;s<=steps;s++){const t=Math.min(len,s*CELL),px=o.x+d.x*t,pz=o.z+d.z*t;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const k=key(px+dx*CELL,pz+dz*CELL);if(seen.has(k))continue;seen.add(k);const b=C.grid.get(k);if(!b)continue;
      for(const m of b){if(m.dead||m.team===team)continue;const h=m.prone>.5?.45:1.75,cy=m.y+h/2,wx=m.x-o.x,wy=cy-o.y,wz=m.z-o.z,tt=wx*d.x+wy*d.y+wz*d.z;if(tt<0||tt>bt)continue;
        const ex=o.x+d.x*tt-m.x,ey=o.y+d.y*tt-cy,ez=o.z+d.z*tt-m.z;if(ex*ex+ez*ez<.12&&Math.abs(ey)<h/2){bt=tt;best=m}}}}
  return best?{t:bt,m:best,p:new V3(o.x+d.x*bt,o.y+d.y*bt,o.z+d.z*bt)}:null};
G.crowdHit=function(h,dir,src){kill(h.m,src,dir);G.impact&&G.impact(h.p,dir.clone().negate(),'flesh')};
// explosions throw them down
const _bl=G.blast;G.blast=function(x,y,z,r,dmg,src){const res=_bl.apply(this,arguments);if(C){const R=(r||4)*1.15;for(const m of C.M){if(m.dead)continue;const dd=(m.x-x)**2+(m.z-z)**2;if(dd<R*R&&Math.abs(m.y-y)<R)kill(m,src,new V3(m.x-x,0,m.z-z).normalize())}}return res};

const _uu=G.updateUnits;G.updateUnits=function(dt){_uu(dt);try{const st=window.NML&&NML.state?NML.state():'';if(st!=='play'&&st!=='intro'&&st!=='pause'&&st!=='dead'&&st!=='end'){if(C)clear();return}update(Math.min(dt,.1))}catch(e){console.error(e)}};
G.crowdCount=()=>C?C.M.filter(m=>!m.dead).length:0;
})();
