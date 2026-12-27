/* vrperf.js: keeping the headset smooth.
   A battlefield is built from thousands of small pieces (planks, sandbags, posts, stones, crates). The headset draws each eye
   separately and the sun's shadow once more, and the Quest's browser can only send a few hundred pieces a frame to its graphics
   chip before the picture stutters. So on a Quest (and whenever the game is played in VR) the battlefield is made lighter:
     - once the field is built and settled, every piece that stands still is merged, area by area, with the pieces of the same
       kind around it: thousands of pieces become a few dozen, and they look exactly the same;
     - anything that later moves, breaks, is blown away or changes colour is taken back out and drawn on its own again;
     - the grass is thinner, the ground and water meshes coarser, the clouds fewer and the shadow map smaller.
   G.lite() says whether this is on; G.vrPerf.stats() says what it did. */
(function(){
const G=NMLG,V3=THREE.Vector3;
const HIDE=31,CELL=110;
G.lite=()=>!!((G.device&&G.device.quest)||G.vrWant||(G.vr&&G.vr.on&&G.vr.on())||(G.set&&G.set.lite));

/* ---------------- lighter settings ---------------- */
const _q=G.quality;G.quality=function(){const q=_q.apply(this,arguments);if(!G.lite())return q;
  return Object.assign({},q,{pr:1,sh:Math.min(q.sh,1024),bloom:0,soft:0,grass:Math.round(q.grass*.22),veg:Math.min(q.veg,.45),lite:1})};

/* ---------------- merging what stands still ---------------- */
let B=null;           // {world, batches:[], items:[], sweep}
const st={pieces:0,batches:0,ejected:0,skipped:0,ms:0};
function sigOf(m){const t=m.type;if(!/^Mesh(Standard|Lambert|Phong|Basic)Material$/.test(t))return null;
  if(m.transparent||m.opacity<1||m.alphaMap||m.envMap||m.lightMap||m.aoMap||m.displacementMap||m.wireframe||m.morphTargets||m.skinning)return null;
  if(m.onBeforeCompile&&m.onBeforeCompile.toString().length>20)return 'u'+m.uuid;
  const id=x=>x?x.uuid.slice(0,8):'-',f=v=>v==null?'-':(+v).toFixed(3);
  return[t,id(m.map),id(m.normalMap),id(m.roughnessMap),id(m.metalnessMap),id(m.emissiveMap),id(m.bumpMap),m.normalScale?f(m.normalScale.x)+','+f(m.normalScale.y):'',
    (Math.round(m.roughness*10)/10).toFixed(1),(Math.round(m.metalness*5)/5).toFixed(1),m.emissive?m.emissive.getHex():'',f(m.emissiveIntensity),m.side,m.flatShading?1:0,m.fog?1:0,f(m.alphaTest),
    m.polygonOffset?m.polygonOffsetFactor+'/'+m.polygonOffsetUnits:'',m.depthWrite?1:0,m.toneMapped?1:0,f(m.shininess),f(m.bumpScale),m.dithering?1:0].join('|')}
function tris(g){return g.index?g.index.count/3:g.attributes.position?g.attributes.position.count/3:0}
function snap(o){const e=o.matrixWorld.elements;return[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10],e[12],e[13],e[14]]}
const IX=[0,1,2,4,5,6,8,9,10,12,13,14];
function same(a,b){for(let i=0;i<12;i++)if(Math.abs(a[i]-b[i])>1e-4)return false;return true}
function still(o,b){const e=o.matrixWorld.elements;for(let i=0;i<12;i++)if(Math.abs(e[IX[i]]-b[i])>1e-4)return false;return true}
function shown(o,top){let p=o;while(p){if(!p.visible)return false;if(p===top)return true;p=p.parent}return false}
function candidates(W){const out=[];W.updateMatrixWorld(true);
  W.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return;const g=o.geometry,m=o.material;
    if(!g||!g.attributes||!g.attributes.position||Array.isArray(m)||!m||o.frustumCulled===false||o.renderOrder||o.morphTargetInfluences||o.layers.mask!==1){st.skipped++;return}
    if(o.onBeforeRender&&o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender){st.skipped++;return}
    const n=tris(g);if(n>20000||n<1||g.attributes.position.itemSize!==3||g.morphAttributes&&Object.keys(g.morphAttributes).length){st.skipped++;return}
    const s=sigOf(m);if(!s){st.skipped++;return}
    out.push({o,s,m:snap(o)})});return out}
// a first look: what stands still over a second (soldiers, vehicles and smoke move and stay out)
function first(W){return{W,t:0,seen:new Map(candidates(W).map(c=>[c.o,c.m]))}}
function build(pre){const t0=performance.now(),W=pre.W,keep=[];
  for(const c of candidates(W)){const a=pre.seen.get(c.o);if(a&&same(a,c.m))keep.push(c);else st.skipped++}
  const groups=new Map(),bb=new THREE.Box3(),ctr=new V3();
  for(const c of keep){const g=c.o.geometry;if(!g.boundingBox)g.computeBoundingBox();bb.copy(g.boundingBox).applyMatrix4(c.o.matrixWorld);bb.getCenter(ctr);
    const k=Math.floor(ctr.x/CELL)+','+Math.floor(ctr.z/CELL)+'|'+(c.o.castShadow?1:0)+(c.o.receiveShadow?1:0)+'|'+c.s;let L=groups.get(k);if(!L)groups.set(k,L=[]);L.push(c)}
  const batches=[],items=[];
  for(const[k,L]of groups){if(L.length<2)continue;
    let nv=0,ni=0;for(const c of L){const g=c.o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
    const m0=L[0].o.material,uv=!!(m0.map||m0.normalMap||m0.roughnessMap||m0.metalnessMap||m0.emissiveMap||m0.bumpMap);
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),uvs=uv?new Float32Array(nv*2):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    let vo=0,io=0;const v=new V3(),nm=new THREE.Matrix3();
    for(const c of L){const o=c.o,g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,C=g.attributes.color,M=o.matrixWorld,mc=o.material.color||{r:1,g:1,b:1},vc=o.material.vertexColors&&C;
      nm.getNormalMatrix(M);const flip=M.determinant()<0;
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);pos[(vo+i)*3]=v.x;pos[(vo+i)*3+1]=v.y;pos[(vo+i)*3+2]=v.z;
        if(N){v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize()}else v.set(0,1,0);nor[(vo+i)*3]=v.x;nor[(vo+i)*3+1]=v.y;nor[(vo+i)*3+2]=v.z;
        const cr=vc?C.getX(i):1,cg=vc?C.getY(i):1,cb=vc?C.getZ(i):1;col[(vo+i)*3]=mc.r*cr;col[(vo+i)*3+1]=mc.g*cg;col[(vo+i)*3+2]=mc.b*cb;
        if(uvs&&U){uvs[(vo+i)*2]=U.getX(i);uvs[(vo+i)*2+1]=U.getY(i)}}
      const i0=io;if(g.index){const I=g.index.array;for(let j=0;j<I.length;j+=3){if(flip){idx[io++]=I[j]+vo;idx[io++]=I[j+2]+vo;idx[io++]=I[j+1]+vo}else{idx[io++]=I[j]+vo;idx[io++]=I[j+1]+vo;idx[io++]=I[j+2]+vo}}}
      else for(let j=0;j<P.count;j+=3){if(flip){idx[io++]=vo+j;idx[io++]=vo+j+2;idx[io++]=vo+j+1}else{idx[io++]=vo+j;idx[io++]=vo+j+1;idx[io++]=vo+j+2}}
      items.push({o,mat:o.material,hex:mc.getHex?mc.getHex():0,em:o.material.emissive?o.material.emissive.getHex():0,geo:g,m:c.m,b:batches.length,i0,i1:io,out:false});vo+=P.count}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    if(uvs)g.setAttribute('uv',new THREE.BufferAttribute(uvs,2));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeBoundingSphere();g.computeBoundingBox();
    const mat=m0.clone();mat.vertexColors=true;if(mat.color)mat.color.setRGB(1,1,1);if(m0.onBeforeCompile)mat.onBeforeCompile=m0.onBeforeCompile;
    const mesh=new THREE.Mesh(g,mat);mesh.matrixAutoUpdate=false;mesh.castShadow=L[0].o.castShadow;mesh.receiveShadow=L[0].o.receiveShadow;mesh.raycast=()=>{};mesh.userData.batch=1;
    W.add(mesh);batches.push(mesh)}
  // the originals stay where they are, for the game to use, but are no longer drawn
  for(const it of items)it.o.layers.set(HIDE);
  st.pieces=items.length;st.batches=batches.length;st.ms=Math.round(performance.now()-t0);
  return{W,batches,items,cur:0}}
// take a piece back out of its batch: it moved, broke, went or changed
function eject(it){if(it.out)return;it.out=true;st.ejected++;const g=B.batches[it.b].geometry,I=g.index;I.array.fill(0,it.i0,it.i1);I.needsUpdate=true;it.o.layers.set(0)}
function sweep(){if(!B)return;const L=B.items,n=Math.min(L.length,240);
  for(let k=0;k<n;k++){B.cur=(B.cur+1)%L.length;const it=L[B.cur];if(it.out)continue;const o=it.o,m=o.material;
    if(!shown(o,B.W)||m!==it.mat||o.geometry!==it.geo||(m.color&&m.color.getHex()!==it.hex)||(m.emissive&&m.emissive.getHex()!==it.em)||m.transparent||m.opacity<1||o.layers.mask!==(1<<HIDE)||!still(o,it.m))eject(it)}}
function clear(){if(B){for(const it of B.items)if(!it.out)it.o.layers.set(0);for(const b of B.batches){b.parent&&b.parent.remove(b);b.geometry.dispose();b.material.dispose()}}B=null;pre=null}
// when: the first frames of a battle, after the clutter is down, and again never (until the next battlefield)
let pre=null,wait=0,builtFor=null;
const _uu=G.updateUnits;G.updateUnits=function(dt){const r=_uu.apply(this,arguments);try{
  const W=G.world,st0=window.NML&&NML.state&&NML.state();
  if(B&&B.W!==W)clear();
  if(W&&builtFor!==W&&G.lite()&&!G.noBatch&&(st0==='play'||st0==='intro'||st0==='pause')){
    if(!pre){wait+=dt;if(wait>.6){pre=first(W);wait=0}}
    else{pre.t+=dt;if(pre.t>1.2){B=build(pre);pre=null;builtFor=W}}}
  sweep()}catch(e){if(!G._vpErr){G._vpErr=1;console.error('vrperf',e)}}return r};
// raycasts (glass, aiming at aircraft) still see the original pieces
const _rcI=THREE.Raycaster.prototype.intersectObjects;THREE.Raycaster.prototype.intersectObjects=function(){this.layers.enable(HIDE);return _rcI.apply(this,arguments)};
const _rcO=THREE.Raycaster.prototype.intersectObject;THREE.Raycaster.prototype.intersectObject=function(){this.layers.enable(HIDE);return _rcO.apply(this,arguments)};

/* ---------------- the clouds: fewer, bigger puffs ---------------- */
function thinClouds(){const C=G.clouds;if(!C||!C.g||C.g.userData.thin)return;C.g.userData.thin=1;const kids=C.g.children.slice();
  kids.forEach((s,i)=>{if(!s.isSprite)return;if(i%3){s.visible=false}else s.scale.multiplyScalar(1.35)})}
const _b=G.build;if(_b)G.build=async function(){const r=await _b.apply(this,arguments);try{if(G.lite())thinClouds()}catch(e){}return r};

G.vrPerf={stats:()=>Object.assign({},st,{on:!!B}),clear,rebuild:()=>{clear();builtFor=null},batches:()=>B?B.batches:[],items:()=>B?B.items:[]};
})();
