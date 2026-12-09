/* No Man's Land — ragdolls.
   When a soldier dies his skeleton goes limp: a particle sits on every joint, held together at the bone lengths,
   with a stiff torso, knees and elbows that only bend the right way, gravity, ground contact and friction.
   The shot that killed him pushes the joint it hit (and the body a little), so men fall away from the shot,
   buckle when hit in the leg and snap back from a head shot. Blasts throw the whole body. You can shove bodies
   by walking into them, and explosions move them. Settled bodies go to sleep until something disturbs them. */
(function(){
const G=window.NMLG,AU=window.NMLAU,V3=THREE.Vector3,Q=THREE.Quaternion;
const PTS=['hips','spine','neck','head','lsh','lel','lhd','rsh','rel','rhd','lth','lkn','lft','rth','rkn','rft'];
const RAD={wa:.03,wb:.03,hips:.13,spine:.14,neck:.1,head:.11,lsh:.08,rsh:.08,lel:.06,rel:.06,lhd:.05,rhd:.05,lth:.09,rth:.09,lkn:.07,rkn:.07,lft:.06,rft:.06};
// bones that follow a single child joint, and the joint they point at
const CHAIN=[['neck','head'],['lsh','lel'],['lel','lhd'],['rsh','rel'],['rel','rhd'],['lth','lkn'],['lkn','lft'],['rth','rkn'],['rkn','rft']];
// the torso is nearly rigid: brace every pair of these
const TORSO=['hips','spine','neck','lsh','rsh','lth','rth'];
const LIVE=[];const _v=new V3(),_w=new V3(),_q=new Q(),_q2=new Q(),_m=new THREE.Matrix4();
const MAXAWAKE=26;

function frameQ(up,side){// a rotation whose basis is (side, up, side×up)
  const y=up.clone().normalize(),x=side.clone().addScaledVector(y,-side.dot(y)).normalize(),z=new V3().crossVectors(x,y);
  return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}

function start(u,dir,zone,blast,pt){if(!u.J||!u.J.hips)return;clear(u,true);
  const J=u.J;u.root.updateMatrixWorld(true);const P={},R={};
  for(const k of PTS){if(!J[k])return;P[k]=J[k].getWorldPosition(new V3())}
  // what he was doing: running men pitch forward
  const mv=new V3(u.vx||0,0,u.vz||0);if(mv.length()>7)mv.setLength(7);
  const K=PTS.slice(),hasW=J.wpn&&J.wpn.isBone&&u.w;if(hasW){const a=J.wpn.getWorldPosition(new V3()),ax=new V3(0,0,1).applyQuaternion(J.wpn.getWorldQuaternion(new Q()));P.wa=a;P.wb=a.clone().addScaledVector(ax,.8);K.push('wa','wb')}
  const p={},o={};for(const k of K){p[k]=P[k].clone();o[k]=P[k].clone().addScaledVector(mv,-1/60)}
  if(hasW){const v=new V3(rand(-1,1),rand(.5,2),rand(-1,1));o.wa.addScaledVector(v,-1/60);o.wb.addScaledVector(v,-1/60).addScaledVector(new V3(rand(-2,2),0,rand(-2,2)),-1/60)}
  const kick=(k,v)=>{o[k].addScaledVector(v,-1/60)};
  const d=dir?new V3(dir.x,dir.y||0,dir.z):new V3(Math.sin(u.yaw+Math.PI),0,Math.cos(u.yaw+Math.PI));if(d.lengthSq()<1e-6)d.set(0,0,1);d.normalize();
  if(blast){const s=dir?rand(5,9):3;for(const k of PTS){const v=d.clone().multiplyScalar(s*rand(.7,1.2));v.y=rand(3,6.5)*(k==='hips'||k==='spine'?1:rand(.8,1.3));kick(k,v)}}
  else{// the hit joint takes the blow; the rest of him is nudged
    let hit=zone==='head'?'head':zone==='limb'?null:'spine';
    if(pt){let bd=1e9;for(const k of PTS){const dd=P[k].distanceTo(pt);if(dd<bd){bd=dd;hit=k}}}
    if(!hit)hit=Math.random()<.5?(Math.random()<.5?'lkn':'rkn'):(Math.random()<.5?'lel':'rel');
    const s=hit==='head'?rand(3.2,4.4):rand(2.2,3.4);kick(hit,d.clone().multiplyScalar(s));
    for(const k of PTS)if(k!==hit)kick(k,d.clone().multiplyScalar(rand(.35,.6)));
    // a leg shot takes that leg out from under him
    if(hit==='lkn'||hit==='lft'||hit==='lth')kick('lkn',d.clone().multiplyScalar(1.5).add(new V3(0,-1,0)));
    if(hit==='rkn'||hit==='rft'||hit==='rth')kick('rkn',d.clone().multiplyScalar(1.5).add(new V3(0,-1,0)))}
  // constraints at the death pose's lengths
  const C=[];const add=(a,b,s)=>C.push([a,b,P[a].distanceTo(P[b]),s]);
  add('hips','spine',1);add('spine','neck',1);add('neck','head',1);add('neck','lsh',1);add('neck','rsh',1);add('spine','lsh',1);add('spine','rsh',1);
  add('lsh','lel',1);add('lel','lhd',1);add('rsh','rel',1);add('rel','rhd',1);add('hips','lth',1);add('hips','rth',1);add('lth','lkn',1);add('lkn','lft',1);add('rth','rkn',1);add('rkn','rft',1);
  for(let i=0;i<TORSO.length;i++)for(let j=i+1;j<TORSO.length;j++){const a=TORSO[i],b=TORSO[j];if(!C.some(c=>(c[0]===a&&c[1]===b)||(c[0]===b&&c[1]===a)))add(a,b,.9)}
  add('spine','head',.5);if(hasW)add('wa','wb',1);
  // how each bone is oriented now, so it can be re-aimed as the joints move
  const W={},L0={};const B=Object.values(J).filter(b=>b&&b.isBone);for(const b of B){W[b.name]=b.getWorldQuaternion(new Q());L0[b.name]={q:b.quaternion.clone(),p:b.position.clone()}}
  const up0={hips:P.spine.clone().sub(P.hips),spine:P.neck.clone().sub(P.spine)},side0={hips:P.lth.clone().sub(P.rth),spine:P.lsh.clone().sub(P.rsh)};
  const F0={hips:frameQ(up0.hips,side0.hips),spine:frameQ(up0.spine,side0.spine)};
  const v0={};for(const[a,b]of CHAIN)v0[a]=P[b].clone().sub(P[a]).normalize();
  // limits: how far a joint may fold
  const ext=(a,b,c)=>P[a].distanceTo(P[b])+P[b].distanceTo(P[c]);
  const lim=[['lth','lft',ext('lth','lkn','lft')],['rth','rft',ext('rth','rkn','rft')],['lsh','lhd',ext('lsh','lel','lhd')],['rsh','rhd',ext('rsh','rel','rhd')]];
  u.rag={K,hasW,wax:hasW?P.wb.clone().sub(P.wa).normalize():null,p,o,C,W,L0,F0,v0,lim,t:0,still:0,sleep:false,thud:0,hp:P.hips.clone(),feet:{}};u.dT=0;
  if(LIVE.indexOf(u)<0)LIVE.push(u);
  // too many awake: the oldest lie still
  const aw=LIVE.filter(x=>x.rag&&!x.rag.sleep);if(aw.length>MAXAWAKE)aw.slice(0,aw.length-MAXAWAKE).forEach(x=>x.rag.sleep=true);
  if(AU.cry&&Math.random()<(zone==='head'?.15:.75))AU.cry(P.head.x,P.head.y,P.head.z,blast)}

function clear(u,keep){const r=u.rag;if(!r)return;if(!keep)for(const n in r.L0){const b=u.J[n]||Object.values(u.J).find(x=>x&&x.name===n);if(b){b.quaternion.copy(r.L0[n].q);b.position.copy(r.L0[n].p)}}u.rag=null;const i=LIVE.indexOf(u);if(i>=0)LIVE.splice(i,1)}

function rand(a,b){return a+Math.random()*(b-a)}

function step(u,dt){const r=u.rag,p=r.p,o=r.o,g=-9.8*dt*dt;let moved=0,landed=0;
  for(const k of r.K){const a=p[k],b=o[k];const vx=(a.x-b.x)*.995,vy=(a.y-b.y)*.995,vz=(a.z-b.z)*.995;b.copy(a);a.x+=vx;a.y+=vy+g;a.z+=vz}
  for(let it=0;it<8;it++){
    for(const[a,b,L,s]of r.C){const A=p[a],B=p[b];_v.subVectors(B,A);const d=_v.length()||1e-6,e=(d-L)/d*.5*s;A.addScaledVector(_v,e);B.addScaledVector(_v,-e)}
    // limbs can't fold through themselves or stretch past straight
    for(const[a,c,max]of r.lim){const A=p[a],Cc=p[c];_v.subVectors(Cc,A);const d=_v.length()||1e-6;if(d>max){const e=(d-max)/d*.5;A.addScaledVector(_v,e);Cc.addScaledVector(_v,-e)}else if(d<max*.28){const e=(d-max*.28)/d*.5;A.addScaledVector(_v,e);Cc.addScaledVector(_v,-e)}}
    // knees bend forward, elbows back
    const up=_w.subVectors(p.neck,p.hips).normalize(),side=new V3().subVectors(p.lth,p.rth).normalize(),fwd=new V3().crossVectors(side,up).normalize();
    for(const[a,b,c,sg]of[['lth','lkn','lft',1],['rth','rkn','rft',1],['lsh','lel','lhd',-1],['rsh','rel','rhd',-1]]){const m=_v.addVectors(p[a],p[c]).multiplyScalar(.5),off=new V3().subVectors(p[b],m).dot(fwd)*sg;if(off<0)p[b].addScaledVector(fwd,-off*sg*.6)}
    // the ground, crates and walls
    for(const k of r.K){const a=p[k],rr=RAD[k];const h=G.floorAt(a.x,a.z,a.y+.25)+rr;if(a.y<h){a.y=h;landed++;const b=o[k];b.x=a.x-(a.x-b.x)*.55;b.z=a.z-(a.z-b.z)*.55;if(b.y<a.y-.001&&it===0&&a.y-b.y>.06)r.hard=Math.max(r.hard||0,a.y-b.y)}
      const q={x:a.x,z:a.z};G.pushOut(q,rr,a.y-rr);a.x=q.x;a.z=q.z}}
  for(const k of r.K)moved=Math.max(moved,p[k].distanceToSquared(o[k]));
  return{moved:Math.sqrt(moved),landed}}

function pose(u){const r=u.rag,p=r.p,J=u.J;
  const root=J.root;root.updateMatrixWorld(true);
  const parentQ=b=>b.parent?b.parent.getWorldQuaternion(new Q()):new Q();
  const setW=(b,qw)=>{const pq=parentQ(b);b.quaternion.copy(pq.invert().multiply(qw));b.updateMatrixWorld(true)};
  // pelvis: placed at its joint, turned with the hips' frame
  const H=J.hips;H.parent.updateMatrixWorld(true);_m.copy(H.parent.matrixWorld).invert();H.position.copy(p.hips).applyMatrix4(_m);
  const fH=frameQ(_v.subVectors(p.spine,p.hips),_w.subVectors(p.lth,p.rth));setW(H,fH.clone().multiply(r.F0.hips.clone().invert()).multiply(r.W.hips));
  const fS=frameQ(_v.subVectors(p.neck,p.spine),_w.subVectors(p.lsh,p.rsh));setW(J.spine,fS.clone().multiply(r.F0.spine.clone().invert()).multiply(r.W.spine));
  // each limb bone rides on its parent, then swings to aim at its joint
  for(const[a,b]of CHAIN){const bn=J[a];if(!bn)continue;const par=bn.parent,pn=par&&par.name;const pq=par.getWorldQuaternion(new Q()),pw0=r.W[pn]||pq;
    const carry=pq.clone().multiply(pw0.clone().invert());const pred=r.v0[a].clone().applyQuaternion(carry),now=_v.subVectors(p[b],p[a]).normalize();
    setW(bn,_q2.setFromUnitVectors(pred,now).multiply(carry).multiply(r.W[a]))}
  if(r.hasW&&J.wpn){const w=J.wpn;setW(w,new Q().setFromUnitVectors(r.wax,_v.subVectors(p.wb,p.wa).normalize()).multiply(r.W.wpn));w.parent.updateMatrixWorld(true);_m.copy(w.parent.matrixWorld).invert();w.position.copy(p.wa).applyMatrix4(_m);w.updateMatrixWorld(true)}}

function tick(u,dt){const r=u.rag;if(!r)return false;u.dT+=dt;r.t+=dt;if(r.sleep)return true;
  const n=dt>1/45?2:1,h=Math.min(dt,1/30)/n;let s;for(let i=0;i<n;i++)s=step(u,h);
  pose(u);r.hp.copy(r.p.hips);
  if(r.hard&&r.hard>.05&&r.t-r.thud>.25&&AU.thud){r.thud=r.t;AU.thud(r.p.hips.x,r.p.hips.y,r.p.hips.z,Math.min(1,r.hard*6))}r.hard=0;
  if(s.moved<.0025*60*h&&s.landed>3){r.still+=dt;if(r.still>1.2)r.sleep=true}else r.still=0;
  if(r.t>14&&!r.pushed)r.sleep=true;
  return true}

function wake(u){if(u.rag){u.rag.sleep=false;u.rag.still=0;u.rag.t=Math.min(u.rag.t,8)}}

// walking into a body shoves it; a blast throws it
let dragT=0;
function playerPush(dt){const P=G.P;if(!P||P.ride||!P.alive)return;dragT-=dt;const R=.42;
  for(const u of LIVE){const r=u.rag;if(!r||Math.abs(r.hp.x-P.x)>2.4||Math.abs(r.hp.z-P.z)>2.4)continue;let any=0;
    for(const k of PTS){const a=r.p[k];if(a.y<P.y-.25||a.y>P.y+1.6)continue;const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);if(d<R&&d>1e-4){const e=R-d,ux=dx/d,uz=dz/d;a.x+=ux*e;a.z+=uz*e;r.o[k].x+=ux*e*.4;r.o[k].z+=uz*e*.4;any++}}
    if(any){if(r.sleep)wake(u);r.pushed=1;r.t=Math.min(r.t,10);if(dragT<=0&&AU.drag){dragT=.35;AU.drag(r.hp.x,r.hp.y,r.hp.z,Math.min(1,Math.hypot(P.vx,P.vz)/4))}}}}
function blast(x,y,z,rad,pow){for(const u of LIVE){const r=u.rag;if(!r)continue;const d=Math.hypot(r.hp.x-x,r.hp.y-y,r.hp.z-z);if(d>rad)continue;const k=(1-d/rad)*Math.min(9,pow/14);
  for(const kk of PTS){const a=r.p[kk];_v.set(a.x-x,Math.max(.4,a.y-y+.6),a.z-z).normalize().multiplyScalar(k*rand(.8,1.2)/60);r.o[kk].sub(_v)}wake(u);r.pushed=1}}

G.rag={start,clear,tick,wake,blast,live:LIVE,
  update(dt){playerPush(dt);for(let i=LIVE.length-1;i>=0;i--){const u=LIVE[i];if(!u.rag||u.gone||!u.root.parent){LIVE.splice(i,1)}}},
  at(u){return u.rag?u.rag.hp:null}};
})();
