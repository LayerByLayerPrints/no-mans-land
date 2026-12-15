/* No Man's Land — glass you can break.
   Window panes in houses, the airport terminal's glass walls, the airliner's cabin and flight-deck windows, vehicle
   windscreens. A bullet (or an arrow) through a pane shatters it; a grenade or shell bursting nearby blows out every pane
   in reach of the blast wave; a swing of a blade, bayonet or rifle butt into one smashes it. The pieces fly in the
   direction of the blow, bounce and tinkle on the floor, and lie there for a while before they fade.
   Flat panes are drawn in batches (one instanced mesh per house, aircraft or vehicle) so a town full of windows costs a
   handful of draw calls; curved glass (the airliner's windscreen) is registered as its own mesh. */
(function(){
const G=NMLG,AU=NMLAU,V3=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4;
const MAT=new THREE.MeshStandardMaterial({color:0xb4ccd8,roughness:.03,metalness:.4,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false});
const UNIT=new THREE.PlaneGeometry(1,1),ZERO=new M4().makeScale(0,0,0),CELL=5;
const batches=[],meshes=[];let frame=0;
function batchFor(parent){let b=batches.find(b=>b.parent===parent);if(!b){b={parent,panes:[],im:null,dirty:true,grid:null,inv:new M4(),invF:-1,r:0,ctr:new V3()};batches.push(b)}return b}
G.glass={
  // a flat pane: centre and orientation in the parent's space (the pane faces its local +z), width and height in metres
  flat(parent,pos,quat,w,h,o={}){const b=batchFor(parent),q=quat.clone();b.panes.push({c:pos.clone(),q,qi:q.clone().invert(),w,h,broken:false,o});b.dirty=true;return b.panes.length-1},
  // an existing mesh (curved glass, or a big plane) that should break when hit
  mesh(mesh,o={}){mesh.geometry.computeBoundingSphere();mesh.renderOrder=Math.max(mesh.renderOrder,2);meshes.push({mesh,broken:false,o});return mesh},
  material:MAT,
  clear(){for(const b of batches)if(b.im&&b.im.parent)b.im.parent.remove(b.im);batches.length=0;meshes.length=0;for(const s of shards)s.t=99;kill()},
  dbg(){return{batches,meshes,shards:shards.length}},
  count(){let n=0,k=0;for(const b of batches)for(const p of b.panes){n++;if(p.broken)k++}for(const m of meshes){n++;if(m.broken)k++}return{n,broken:k}}};
function rebuild(b){if(b.im&&b.im.parent)b.im.parent.remove(b.im);const n=b.panes.length;if(!n){b.im=null;b.dirty=false;return}
  const im=new THREE.InstancedMesh(UNIT,b.panes[0].o.mat||MAT,n),m=new M4();im.frustumCulled=false;im.renderOrder=2;im.castShadow=false;im.receiveShadow=false;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;b.grid=new Map();
  b.panes.forEach((p,i)=>{im.setMatrixAt(i,p.broken?ZERO:m.compose(p.c,p.q,new V3(p.w,p.h,1)));const r=Math.hypot(p.w,p.h)/2;x0=Math.min(x0,p.c.x-r);x1=Math.max(x1,p.c.x+r);y0=Math.min(y0,p.c.y-r);y1=Math.max(y1,p.c.y+r);z0=Math.min(z0,p.c.z-r);z1=Math.max(z1,p.c.z+r);
    for(let gx=Math.floor((p.c.x-r)/CELL);gx<=Math.floor((p.c.x+r)/CELL);gx++)for(let gz=Math.floor((p.c.z-r)/CELL);gz<=Math.floor((p.c.z+r)/CELL);gz++){const k=gx*8192+gz;if(!b.grid.has(k))b.grid.set(k,[]);b.grid.get(k).push(i)}});
  im.instanceMatrix.needsUpdate=true;b.parent.add(im);b.im=im;b.ctr.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.r=Math.hypot(x1-x0,y1-y0,z1-z0)/2+.5;b.dirty=false}
function invOf(b){if(b.invF!==frame){b.parent.updateMatrixWorld(true);b.inv.copy(b.parent.matrixWorld).invert();b.invF=frame}return b.inv}
const _o=new V3(),_d=new V3(),_a=new V3(),_e=new V3(),_c=new V3(),_dl=new V3(),_hit=new V3();
// segment against one batch, in the parent's space: which panes does it pass through
function batchRay(b,o,d,len,out){if(!b.im||!b.panes.length)return;const inv=invOf(b);_o.copy(o).applyMatrix4(inv);_d.copy(d).transformDirection(inv);
  // quick reject: the segment against the batch's bounding sphere
  _c.copy(b.ctr).sub(_o);const t0=Math.max(0,Math.min(len,_c.dot(_d)));_a.copy(_o).addScaledVector(_d,t0);if(_a.distanceToSquared(b.ctr)>b.r*b.r)return;
  _e.copy(_o).addScaledVector(_d,len);const seen=new Set();
  for(let gx=Math.floor(Math.min(_o.x,_e.x)/CELL)-1;gx<=Math.floor(Math.max(_o.x,_e.x)/CELL)+1;gx++)for(let gz=Math.floor(Math.min(_o.z,_e.z)/CELL)-1;gz<=Math.floor(Math.max(_o.z,_e.z)/CELL)+1;gz++){const L=b.grid.get(gx*8192+gz);if(!L)continue;
    for(const i of L){if(seen.has(i))continue;seen.add(i);const p=b.panes[i];if(p.broken)continue;
      _a.copy(_o).sub(p.c).applyQuaternion(p.qi);_dl.copy(_d).applyQuaternion(p.qi);if(Math.abs(_dl.z)<1e-6)continue;const t=-_a.z/_dl.z;if(t<0||t>len)continue;
      const hx=_a.x+_dl.x*t,hy=_a.y+_dl.y*t;if(Math.abs(hx)<=p.w/2&&Math.abs(hy)<=p.h/2)out.push({b,i,t})}}}
const RC=new THREE.Raycaster();
function meshRay(o,d,len,out){for(const g of meshes){if(g.broken||!g.mesh.visible||!g.mesh.parent)continue;const m=g.mesh;m.updateMatrixWorld();const bs=m.geometry.boundingSphere;_c.copy(bs.center).applyMatrix4(m.matrixWorld);const s=m.matrixWorld.getMaxScaleOnAxis(),r=bs.radius*s;
    const t0=Math.max(0,Math.min(len,_a.copy(_c).sub(o).dot(d)));if(_a.copy(o).addScaledVector(d,t0).distanceToSquared(_c)>r*r)continue;
    RC.set(o,d);RC.near=0;RC.far=len;const h=RC.intersectObject(m,false);if(h.length)out.push({g,t:h[0].distance,p:h[0].point})}}
// a shot (or a swing) along o + d·t for t in [0, len]: break whatever glass it passes through
G.glassRay=function(o,d,len,b){if(!batches.length&&!meshes.length)return 0;const out=[];for(const bt of batches)batchRay(bt,o,d,len,out);meshRay(o,d,len,out);
  for(const h of out){const p=h.p||_hit.copy(o).addScaledVector(d,h.t).clone();if(h.g)breakMesh(h.g,p,d,b&&b.melee?.6:1);else breakPane(h.b,h.i,p,d,b&&b.melee?.6:1)}return out.length};
function paneWorld(b,i){const p=b.panes[i];b.parent.updateMatrixWorld(true);return p.c.clone().applyMatrix4(b.parent.matrixWorld)}
function breakPane(b,i,hitP,dir,k,blast){const p=b.panes[i];if(p.broken)return;p.broken=true;b.im.setMatrixAt(i,ZERO);b.im.instanceMatrix.needsUpdate=true;
  b.parent.updateMatrixWorld(true);const mw=b.parent.matrixWorld,q=new Q().setFromRotationMatrix(mw).multiply(p.q),c=p.c.clone().applyMatrix4(mw);
  spray(c,q,p.w,p.h,hitP||c,dir,k,blast);AU.glass&&AU.glass(c.x,c.y,c.z,p.w*p.h);if(p.o.onBreak)p.o.onBreak(p)}
function breakMesh(g,hitP,dir,k,blast){if(g.broken)return;g.broken=true;const m=g.mesh;m.visible=false;m.updateMatrixWorld(true);const bs=m.geometry.boundingSphere,c=bs.center.clone().applyMatrix4(m.matrixWorld),r=bs.radius*m.matrixWorld.getMaxScaleOnAxis();
  const q=new Q();m.getWorldQuaternion(q);const w=g.o.w||r*1.4,h=g.o.h||r*1.4;spray(hitP||c,q,Math.min(w,3),Math.min(h,3),hitP||c,dir,k,blast);AU.glass&&AU.glass(c.x,c.y,c.z,Math.min(4,w*h));if(g.o.onBreak)g.o.onBreak(g)}
/* ---------- the pieces ---------- */
const MAXS=1400,SH=new THREE.BufferGeometry();SH.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.4,0,.5,-.5,0,.05,.55,0],3));SH.computeVertexNormals();
const SMAT=new THREE.MeshStandardMaterial({color:0xcfe0e8,roughness:.05,metalness:.5,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
let SIM=null;const shards=[];let next=0;
const inScene=o=>{while(o){if(o===G.scene)return true;o=o.parent}return false};
function pool(){if(SIM&&inScene(SIM))return SIM;if(SIM&&SIM.parent)SIM.parent.remove(SIM);shards.length=0;if(!G.world)return null;SIM=new THREE.InstancedMesh(SH,SMAT,MAXS);SIM.frustumCulled=false;SIM.renderOrder=3;for(let i=0;i<MAXS;i++)SIM.setMatrixAt(i,ZERO);SIM.instanceMatrix.needsUpdate=true;G.world.add(SIM);return SIM}
function kill(){if(SIM){for(let i=0;i<MAXS;i++)SIM.setMatrixAt(i,ZERO);SIM.instanceMatrix.needsUpdate=true}shards.length=0}
function spray(c,q,w,h,hitP,dir,k,blast){if(!pool())return;const n=Math.max(8,Math.min(42,Math.round(w*h*55))),nrm=new V3(0,0,1).applyQuaternion(q),ax=new V3(1,0,0).applyQuaternion(q),ay=new V3(0,1,0).applyQuaternion(q);
  const push=dir?dir.clone():nrm.clone();const side=Math.sign(push.dot(nrm))||1;
  for(let j=0;j<n;j++){const u=(Math.random()-.5)*w,v=(Math.random()-.5)*h,p=c.clone().addScaledVector(ax,u).addScaledVector(ay,v);
    // pieces near the strike fly fastest; the rest drop out of the frame
    const near=hitP?Math.max(0,1-p.distanceTo(hitP)/Math.max(.3,Math.hypot(w,h)*.6)):.5,sp=(blast?rand(6,14):rand(.6,2.2)+near*rand(2,5))*k;
    const v3=nrm.clone().multiplyScalar(side*sp).add(new V3(rand(-1,1),rand(-.2,1.2),rand(-1,1)).multiplyScalar(sp*.35));
    const s=rand(.03,.11)*Math.min(1.6,.6+Math.sqrt(w*h));
    const idx=next;next=(next+1)%MAXS;const o=shards.find(x=>x.i===idx);if(o)o.t=99;
    shards.push({i:idx,p,v:v3,r:new V3(rand(0,6),rand(0,6),rand(0,6)),w:new V3(rand(-14,14),rand(-14,14),rand(-14,14)),s,t:0,floor:null,rest:false})}}
const _m=new M4(),_q=new Q(),_eu=new THREE.Euler(),_sc=new V3();
function tickShards(dt){if(!SIM||!shards.length)return;let dirty=false;
  for(let k=shards.length-1;k>=0;k--){const s=shards[k];s.t+=dt;if(s.t>14){SIM.setMatrixAt(s.i,ZERO);shards.splice(k,1);dirty=true;continue}
    if(!s.rest){if(s.floor==null)s.floor=G.floorAt?G.floorAt(s.p.x,s.p.z,s.p.y+.3):G.H(s.p.x,s.p.z);s.v.y-=9.8*dt;s.v.multiplyScalar(1-dt*.6);s.p.addScaledVector(s.v,dt);s.r.addScaledVector(s.w,dt);
      if(s.p.y<s.floor+.01){s.p.y=s.floor+.01;if(Math.abs(s.v.y)>1.2){s.v.y*=-.25;s.v.x*=.4;s.v.z*=.4;s.w.multiplyScalar(.5)}else{s.rest=true;s.r.x=-Math.PI/2+rand(-.15,.15);s.r.y=0}}}
    const fade=s.t>11?Math.max(.001,1-(s.t-11)/3):1;_q.setFromEuler(_eu.set(s.r.x,s.r.y,s.r.z));SIM.setMatrixAt(s.i,_m.compose(s.p,_q,_sc.setScalar(s.s*fade)));dirty=true}
  if(dirty)SIM.instanceMatrix.needsUpdate=true}
const rand=(a,b)=>a+Math.random()*(b-a);
/* ---------- blasts: the pressure wave blows windows in ---------- */
function blastGlass(x,y,z,r){const R=Math.min(12,Math.max(5,(r||4)*1.8)),c=new V3(x,y,z);
  for(const b of batches){if(!b.im)continue;b.parent.updateMatrixWorld(true);const ctr=b.ctr.clone().applyMatrix4(b.parent.matrixWorld);if(ctr.distanceTo(c)>R+b.r)continue;
    for(let i=0;i<b.panes.length;i++){const p=b.panes[i];if(p.broken)continue;const w=p.c.clone().applyMatrix4(b.parent.matrixWorld),d=w.distanceTo(c);if(d>R)continue;
      // near panes always go; further out it depends on the pane catching the wave
      if(d<R*.55||Math.random()<1-(d-R*.55)/(R*.45))breakPane(b,i,null,w.clone().sub(c).normalize(),1,true)}}
  for(const g of meshes){if(g.broken||!g.mesh.parent)continue;g.mesh.updateMatrixWorld(true);const w=g.mesh.geometry.boundingSphere.center.clone().applyMatrix4(g.mesh.matrixWorld);if(w.distanceTo(c)<R)breakMesh(g,null,w.clone().sub(c).normalize(),1,true)}}
const _bl=G.blast;G.blast=function(x,y,z,r){const res=_bl.apply(this,arguments);try{blastGlass(x,y,z,r)}catch(e){}return res};
/* ---------- a swing of a blade or a rifle butt ---------- */
// (melee: the player's meleeHit casts G.glassRay along the blow)
/* ---------- every frame ---------- */
let sweepT=0;const _fx=G.updateFX;G.updateFX=function(dt){frame++;for(const b of batches)if(b.dirty)rebuild(b);
  // glass belonging to a battlefield that has been torn down goes with it
  if((sweepT-=dt)<=0){sweepT=2;for(let i=batches.length-1;i>=0;i--){const b=batches[i];if(!inScene(b.parent)){if(b.im&&b.im.parent)b.im.parent.remove(b.im);batches.splice(i,1)}}for(let i=meshes.length-1;i>=0;i--)if(!inScene(meshes[i].mesh))meshes.splice(i,1)}
  tickShards(dt);return _fx.apply(this,arguments)};
})();
