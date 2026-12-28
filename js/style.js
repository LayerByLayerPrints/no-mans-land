/* style.js: what the game is running on, and the blocky character look.
   At start the game checks the device. On a Meta Quest (its browser, with WebXR) it sets the graphics to medium (shadows, bloom-free) for the
   headset, switches the characters to the blocky look, and offers VR. Everywhere else nothing changes unless you choose the
   blocky look in Settings.
   Realistic men are the default. The rounded look (Settings) is the man on the turnaround sheet, in every period's uniform and kit: muted olive and tan,
   low-poly faceted cloth, a big square head with softened corners and a plain, serious face (two tall dark eyes and a short
   straight line of a mouth), shaggy dark hair under the helmet, square fists, baggy trousers and chunky laced boots.
   Settings can switch to the old cube look (flat facets, square edges) or to the realistic men. */
(function(){
const G=NMLG,A=NMLA,V3=THREE.Vector3;
const ua=(typeof navigator!=='undefined'&&navigator.userAgent)||'';
const DEV=G.device={quest:/OculusBrowser|Quest|Meta Quest/i.test(ua),mobile:/Android|iPhone|iPad|Mobile/i.test(ua)&&!/OculusBrowser|Quest/i.test(ua),xr:false,checked:false};
try{if(navigator.xr&&navigator.xr.isSessionSupported)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{DEV.xr=!!ok;DEV.checked=true;G.onDevice&&G.onDevice(DEV)}).catch(()=>{DEV.checked=true});else DEV.checked=true}catch(e){DEV.checked=true}
// the first time on a headset: graphics to suit it
function questInit(){try{if(DEV.quest&&G.set&&(G.set.questInit|0)<2){G.set.questInit=2;G.set.q='medium';localStorage.setItem('nml-settings',JSON.stringify(G.set))}}catch(e){}}
// the men look like real men by default; the sheet's rounded figures and the cubes are choices in Settings
G.charLook=()=>{const s=(G.set&&G.set.look)||'auto';return s==='sheet'||s==='cube'?'blocky':'real'};
G.cubeLook=()=>!!(G.set&&G.set.look==='cube');

/* ---------------- the blocky look ---------------- */
const FLAT=new Map();
function flatOf(m){if(!m||!m.isMeshStandardMaterial)return m;const fk=G.cubeLook()?m:m.uuid+'s';let f=FLAT.get(fk);if(f)return f;
  const c=m.color?m.color.clone():new THREE.Color(1,1,1),hsl={};c.getHSL(hsl);c.setHSL(hsl.h,hsl.s*.72,hsl.l*.94);
  f=new THREE.MeshStandardMaterial({color:c,roughness:1,metalness:Math.min(m.metalness||0,.15),flatShading:G.cubeLook()||!(m.userData&&m.userData.skin),transparent:m.transparent,opacity:m.opacity,side:m.side});
  f.userData=Object.assign({},m.userData);if(m.metalness>.5)f.metalness=.55;rim(f);FLAT.set(fk,f);return f}
/* the toy look: a soft light round the edge of every figure (as if lit from behind), so the men read clearly against the
   ground and look like solid, friendly toys rather than flat cut-outs */
function rim(m,k=.22){if(!m||m.userData.rim||G.cubeLook()||!(G.set&&G.set.rim))return m;m.userData.rim=1;const ob=m.onBeforeCompile;
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',
    '#include <dithering_fragment>\n{float rr=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);gl_FragColor.rgb+=vec3(1.0,.93,.8)*pow(rr,2.6)*'+k.toFixed(2)+';}')};
  m.customProgramCacheKey=()=>'rim'+k;m.needsUpdate=true;return m}
const M=(c,o={})=>{const cb=G.cubeLook(),k='b'+c+(o.sk?'s':'')+(cb?'c':'');return FLAT.get(k)||(FLAT.set(k,Object.assign(rim(new THREE.MeshStandardMaterial({color:c,roughness:o.sk&&!cb?.8:1,metalness:0,flatShading:cb||!o.sk})),{userData:Object.assign(o.sk?{skin:1}:{},{rim:cb?0:1})})),FLAT.get(k))};
// a rounded box: the corners and edges are quarter-rounds of radius r, with normals that run smoothly round them
const RB=new Map();
function rbox(w,h,d,r){r=Math.min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4);const k=[w,h,d,r].map(v=>v.toFixed(4)).join(',');let g=RB.get(k);if(g)return g;
  g=new THREE.BoxGeometry(w,h,d,3,3,3);const P=g.attributes.position,N=g.attributes.normal,v=new V3(),c=new V3(),n=new V3(),hx=w/2-r,hy=h/2-r,hz=d/2-r;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);c.set(Math.max(-hx,Math.min(hx,v.x)),Math.max(-hy,Math.min(hy,v.y)),Math.max(-hz,Math.min(hz,v.z)));n.subVectors(v,c);
    if(n.lengthSq()<1e-12)n.fromBufferAttribute(N,i);n.normalize();v.copy(c).addScaledVector(n,r);P.setXYZ(i,v.x,v.y,v.z);N.setXYZ(i,n.x,n.y,n.z)}
  g.userData.keep=1;RB.set(k,g);return g}
const bx=(w,h,d,m,p,x,y,z,rx=0,ry=0,rz=0,rr)=>{const cb=G.cubeLook(),o=new THREE.Mesh(cb||Math.min(w,h,d)<.012&&rr==null||Math.max(w,h,d)<.03?new THREE.BoxGeometry(w,h,d):rbox(w,h,d,rr!=null?rr:Math.min(w,h,d)*.42),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;p.add(o);return o};
const PI=Math.PI,CONE=new THREE.ConeGeometry(.03,.06,4),CONE6=new THREE.ConeGeometry(.03,.06,7,1);CONE6.userData.keep=1;CONE.userData.keep=1;
// the helmet net: cords laid over the dome both ways round, crossing in diamonds, made once per helmet and shared
const NETS={};
const PROF={m1:[[.158,.085],[.152,.09],[.145,.12],[.142,.16],[.13,.205],[.1,.24],[.055,.258],[0,.263]],brodie:[[.205,.155],[.15,.18],[.13,.2],[.11,.235],[.07,.255],[0,.262]],
  stahl:[[.165,.045],[.148,.07],[.142,.11],[.14,.16],[.128,.205],[.1,.24],[.055,.258],[0,.262]]};
function netGeo(k){if(NETS[k])return NETS[k];const pr=PROF[k]||PROF.m1,zs=k==='m1'?1.07:k==='stahl'?1.08:1,gs=[];
  const at=t=>{const f=t*(pr.length-1),i=Math.min(pr.length-2,Math.floor(f)),u=f-i;return[pr[i][0]+(pr[i+1][0]-pr[i][0])*u,pr[i][1]+(pr[i+1][1]-pr[i][1])*u]};
  for(const dir of[-1,1])for(let j=0;j<8;j++){const pts=[];for(let q=0;q<=12;q++){const t=q/12*.93,[r,y]=at(t),a=j/8*PI*2+dir*t*1.6;pts.push(new V3(Math.sin(a)*r*1.035,y+.004,Math.cos(a)*r*zs*1.035))}
    gs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),14,.0042,3,false))}
  {const[r,y]=at(.06),pts=[];for(let q=0;q<=24;q++){const a=q/24*PI*2;pts.push(new V3(Math.sin(a)*r*1.04,y+.006,Math.cos(a)*r*zs*1.04))}gs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),32,.005,3,true))}
  let n=0,ni=0;for(const g of gs){n+=g.attributes.position.count;ni+=g.index.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),I=new Uint32Array(ni);let o=0,oi=0;
  for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);const ix=g.index.array;for(let i=0;i<ix.length;i++)I[oi+i]=ix[i]+o;o+=g.attributes.position.count;oi+=ix.length;g.dispose()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(new THREE.BufferAttribute(I,1));g.userData.keep=1;return NETS[k]=g}
function blocky(r,o){const J=r.J;if(!J||!J.head)return r;let skinC=null,gloveC=null,hairC=0x221a14;
  // what colours the realistic man had
  J.head.traverse(m=>{if(m.isMesh&&m.userData.face&&m.material&&m.material.userData&&m.material.userData.skin&&!skinC)skinC=m.material.color.getHex()});
  for(const s of['l','r'])if(J[s+'hd'])J[s+'hd'].children.forEach(m=>{if(m.isMesh&&m.material&&!(m.material.userData&&m.material.userData.skin))gloveC=m.material.color.getHex()});
  J.head.children.forEach(m=>{if(m.isMesh&&m.userData.face&&m.geometry&&m.geometry.parameters&&m.geometry.parameters.phiLength!=null&&m.geometry.parameters.thetaLength<2&&!(m.material.userData&&m.material.userData.skin))hairC=m.material.color.getHex()});
  skinC=skinC||0xc8996f;const sk=M(skinC,{sk:1}),skD=M(new THREE.Color(skinC).multiplyScalar(.72).getHex(),{sk:1}),dk=M(0x15110e),hr=M(hairC);
  // the face and the round head go; the square head comes in
  for(const m of J.head.children.slice())if(m.userData.face){J.head.remove(m);m.geometry&&m.geometry.dispose&&!m.geometry.userData.keep&&m.geometry.dispose()}
  const H=J.head,kit=o.kit,hk=o.helm,seed=((o.skin|0)*13+(o.team|0)*7+((o.uni|0)%97))%100;
  // the head: big and square, as on the sheet (about a fifth of the man's height with the helmet)
  // the helmet rides a little higher, so the whole face shows under the brim as on the sheet
  for(const m of H.children)m.position.y+=.035;
  bx(.18,.19,.17,sk,H,0,.075,.005,0,0,0,.03);if(G.cubeLook())bx(.16,.03,.15,sk,H,0,-.03,.01);else bx(.16,.045,.14,sk,H,0,-.012,.005,0,0,0,.018);
  for(const s of[-1,1])bx(.027,.06,.008,dk,H,s*.039,.074,.09,0,0,0,.006);
  bx(.032,.0055,.005,M(0x2a1d16),H,0,.014,.0925);
  // shaggy dark hair: a fringe of points down over the brow, locks over the ears, the back down to the collar
  const cone=(r,h,x,y,z,rz=0,rx=0)=>{const c=new THREE.Mesh(G.cubeLook()?CONE:CONE6,hr);c.scale.set(r/.03,h/.06,r/.03*.6);c.position.set(x,y,z);c.rotation.set(rx,0,PI+rz);c.castShadow=true;H.add(c);return c};
  bx(.19,.05,.18,hr,H,0,.165,0,0,0,0,.024);bx(.19,.15,.035,hr,H,0,.1,-.08,0,0,0,.017);
  for(let i=0;i<6;i++){const x=-.078+i*.031,l=.05+((i*5+seed)%4)*.008;cone(.024,l,x,.142-l*.5,.093,(i-2.5)*.1,-.1)}
  for(const s of[-1,1]){bx(.026,.07,.11,hr,H,s*.094,.12,.0);for(let i=0;i<3;i++)cone(.021,.055+i*.012,s*.097,.07-i*.006,.055-i*.045,s*.1)}
  for(let i=0;i<5;i++)cone(.024,.05+(i%2)*.02,-.072+i*.036,.02,-.085,0,.15);
  // a chin strap hanging from the helmet, and the net over the M1 the way the sheet has it
  if(['m1','brodie','stahl','adrian','ssh','japanese','ach'].includes(hk)){const st=M(0x4a3a26);for(const s of[-1,1]){bx(.012,.13,.008,st,H,s*.096,.05,.05,0,0,-s*.1);bx(.012,.075,.008,st,H,s*.06,-.04,.07,0,0,s*.95)}}
  if(hk==='m1'&&(kit==='ww2'||seed<60)||hk==='brodie'&&seed<35||hk==='stahl'&&seed<30){const n=new THREE.Mesh(netGeo(hk),M(0x6e6242));n.position.y=.035;H.add(n)}
  H.scale.setScalar(G.cubeLook()?1.4:1.0);   // life size: the head about a seventh of his height, the helmet as wide as a real one
  // square fists, big as on the sheet, with a thumb
  for(const s of['l','r']){const h=J[s+'hd'];if(!h)continue;for(const m of h.children.slice())if(m.userData.hand)h.remove(m);const fm=gloveC!=null?M(gloveC):sk;
    const K=G.cubeLook()?1:.86;bx(.1*K,.11*K,.096*K,fm,h,0,-.066*K,.01,0,0,0,.016);bx(.034*K,.05*K,.036*K,fm,h,(s==='l'?1:-1)*.055*K,-.045*K,.034*K,0,0,0,.01)}
  // baggy trousers bloused over chunky laced boots; sleeves rolled to the forearm; the dark undershirt at the collar
  for(const s of['l','r']){const th=J[s+'th'],kn=J[s+'kn'],ft=J[s+'ft'];if(!th||!kn)continue;
    const lf=G.cubeLook()?1:0;th.children.forEach(m=>{if(m.isMesh&&m.geometry.type==='LatheGeometry')m.scale.set(lf?1.38:1.14,1,lf?1.32:1.1)});
    let lm=null;kn.children.forEach(m=>{if(m.isMesh&&m.geometry.type==='LatheGeometry'){if(G.cubeLook())m.scale.set(1.3,1,1.26);else m.scale.set(1.1,1,1.08);lm=lm||m.material}});
    if(ft){if(G.cubeLook())ft.scale.set(1.24,1.12,1.14);else ft.scale.set(1.06,1.06,1.04);
      if(kit==='ww2'||kit==='modern'||kit==='medieval'){const bc=kit==='modern'?null:M(0x2e1d12),lace=M(0x8a7a5e);
        if(bc)ft.children.forEach(m=>{if(m.isMesh&&m.geometry.type!=='BoxGeometry'||m.isMesh&&m.geometry.parameters&&m.geometry.parameters.height>.03)m.material=bc});
        if(kit==='ww2'){for(let i=0;i<4;i++)bx(.05,.006,.006,lace,ft,0,.02+i*.032,.056,0,0,i%2?.5:-.5);if(lm){const b=new THREE.Mesh(G.cubeLook()?new THREE.CylinderGeometry(.085,.07,.09,7):new THREE.CylinderGeometry(.07,.06,.08,9),lm);b.position.y=-.32;b.castShadow=true;kn.add(b)}}}}}
  if(!G.cubeLook()){for(const s of['l','r']){for(const j of[J[s+'sh'],J[s+'el']]){if(!j)continue;j.children.forEach(m=>{if(!m.isMesh)return;const t=m.geometry.type;if(t==='LatheGeometry'){m.scale.x*=1.08;m.scale.z*=1.08}else if(t==='SphereGeometry'){m.scale.multiplyScalar(1.05)}else if(t==='CylinderGeometry'){m.scale.x*=1.08;m.scale.z*=1.08}})}}
    
}
  if(kit==='ww2'||kit==='modern'||kit==='ww1'){for(const s of['l','r']){const el=J[s+'el'];if(!el)continue;let fm=null;el.children.forEach(m=>{if(!fm&&m.isMesh&&m.geometry.type==='LatheGeometry')fm=m.material});const ck=G.cubeLook()?1:1.08,c=new THREE.Mesh(new THREE.CylinderGeometry(.06*ck,.056*ck,.08,G.cubeLook()?7:12),fm||M(new THREE.Color(o.uni||0x4a5236).multiplyScalar(.8).getHex()));c.position.set(0,-.13,0);c.castShadow=true;el.add(c)}
    if(J.spine)bx(.07,.05,.02,dk,J.spine,0,.47,.1,-.3,0,0)}
  // everything else (not the weapon) goes flat and faceted
  const wp=J.wpnObj;r.root.traverse(m=>{if(!m.isMesh)return;let p=m;while(p){if(p===wp)return;p=p.parent}if(Array.isArray(m.material))return;m.material=flatOf(m.material)});
  return r}
const _s=A.soldier;A.soldier=function(o){const r=_s.apply(this,arguments);try{if(G.charLook()==='blocky')blocky(r,o)}catch(e){console.error(e)}return r};

// the shared materials of the men on the battlefield: flat and plain for the blocky look, as they were for the realistic one
let saved=null;
function shared(){const L=G.soldierMats;if(!L)return;const on=G.charLook()==='blocky';
  if(!saved)saved=L.map(m=>({map:m.map,normalMap:m.normalMap,r:m.roughness,e:m.emissiveIntensity}));
  L.forEach((m,i)=>{const s=saved[i];if(on&&!G.cubeLook())rim(m,.2);m.flatShading=on&&(G.cubeLook()||i!==2);m.map=on?null:s.map;m.normalMap=on?null:s.normalMap;m.roughness=on?1:s.r;if(m.emissiveIntensity!=null)m.emissiveIntensity=on?s.e*.4:s.e;m.needsUpdate=true})}
const _b=G.build;G.build=async function(){questInit();const r=await _b.apply(this,arguments);try{shared()}catch(e){}return r};
const _sp=G.spawn;if(_sp)G.spawn=function(){const u=_sp.apply(this,arguments);if(!saved||G.soldierMats&&(G.soldierMats[0].map==null)!==(G.charLook()==='blocky')||G.soldierMats&&G.soldierMats[0].flatShading!==(G.charLook()==='blocky'))try{shared()}catch(e){}return u};
G.style={blocky,shared,DEV,rbox,rim};
})();
