/* style.js: what the game is running on, and the blocky character look.
   At start the game checks the device. On a Meta Quest (its browser, with WebXR) it turns graphics down to suit the
   headset, switches the characters to the blocky look, and offers VR. Everywhere else nothing changes unless you choose the
   blocky look in Settings.
   The blocky look keeps every uniform, helmet and piece of kit of each period, but makes the men low-poly and flat-coloured:
   faceted cloth, square fists, a square head with a plain face (two tall dark eyes and a short line of a mouth) and dark tufts
   of hair under the helmet. */
(function(){
const G=NMLG,A=NMLA,V3=THREE.Vector3;
const ua=(typeof navigator!=='undefined'&&navigator.userAgent)||'';
const DEV=G.device={quest:/OculusBrowser|Quest|Meta Quest/i.test(ua),mobile:/Android|iPhone|iPad|Mobile/i.test(ua)&&!/OculusBrowser|Quest/i.test(ua),xr:false,checked:false};
try{if(navigator.xr&&navigator.xr.isSessionSupported)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{DEV.xr=!!ok;DEV.checked=true;G.onDevice&&G.onDevice(DEV)}).catch(()=>{DEV.checked=true});else DEV.checked=true}catch(e){DEV.checked=true}
// the first time on a headset: graphics to suit it
function questInit(){try{if(DEV.quest&&G.set&&!G.set.questInit){G.set.questInit=1;G.set.q='low';localStorage.setItem('nml-settings',JSON.stringify(G.set))}}catch(e){}}
G.charLook=()=>{const s=(G.set&&G.set.look)||'auto';return s==='auto'?(DEV.quest?'blocky':'real'):s};

/* ---------------- the blocky look ---------------- */
const FLAT=new Map();
function flatOf(m){if(!m||!m.isMeshStandardMaterial)return m;let f=FLAT.get(m);if(f)return f;
  const c=m.color?m.color.clone():new THREE.Color(1,1,1),hsl={};c.getHSL(hsl);c.setHSL(hsl.h,hsl.s*.78,hsl.l*.96);
  f=new THREE.MeshStandardMaterial({color:c,roughness:1,metalness:Math.min(m.metalness||0,.15),flatShading:true,transparent:m.transparent,opacity:m.opacity,side:m.side});
  f.userData=Object.assign({},m.userData);if(m.metalness>.5)f.metalness=.55;FLAT.set(m,f);return f}
const M=(c,o={})=>{const k='b'+c+(o.sk?'s':'');return FLAT.get(k)||(FLAT.set(k,Object.assign(new THREE.MeshStandardMaterial({color:c,roughness:1,metalness:0,flatShading:true}),{userData:o.sk?{skin:1}:{}})),FLAT.get(k))};
const bx=(w,h,d,m,p,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;p.add(o);return o};
function blocky(r,o){const J=r.J;if(!J||!J.head)return r;let skinC=null,gloveC=null,hairC=0x221a14;
  // what colours the realistic man had
  J.head.traverse(m=>{if(m.isMesh&&m.userData.face&&m.material&&m.material.userData&&m.material.userData.skin&&!skinC)skinC=m.material.color.getHex()});
  for(const s of['l','r'])if(J[s+'hd'])J[s+'hd'].children.forEach(m=>{if(m.isMesh&&m.material&&!(m.material.userData&&m.material.userData.skin))gloveC=m.material.color.getHex()});
  J.head.children.forEach(m=>{if(m.isMesh&&m.userData.face&&m.geometry&&m.geometry.parameters&&m.geometry.parameters.phiLength!=null&&m.geometry.parameters.thetaLength<2&&!(m.material.userData&&m.material.userData.skin))hairC=m.material.color.getHex()});
  skinC=skinC||0xc8996f;const sk=M(skinC,{sk:1}),skD=M(new THREE.Color(skinC).multiplyScalar(.72).getHex(),{sk:1}),dk=M(0x15110e),hr=M(hairC);
  // the face and the round head go; the square head comes in
  for(const m of J.head.children.slice())if(m.userData.face){J.head.remove(m);m.geometry&&m.geometry.dispose&&!m.geometry.userData.keep&&m.geometry.dispose()}
  const H=J.head;bx(.18,.2,.17,sk,H,0,.1,.005);
  for(const s of[-1,1])bx(.022,.052,.006,dk,H,s*.038,.112,.093);bx(.034,.007,.005,skD,H,0,.052,.093);
  // hair: a fringe of tufts over the brow, tufts over the ears, the back and the crown (under any helmet)
  bx(.186,.035,.176,hr,H,0,.205,.0);bx(.186,.1,.03,hr,H,0,.15,-.08);
  for(let i=0;i<5;i++){const x=-.07+i*.035;bx(.042,.05+((i*7)%3)*.008,.02,hr,H,x,.178,.087,-.15,0,(i-2)*.12)}
  for(const s of[-1,1]){bx(.025,.07,.06,hr,H,s*.095,.15,.02,0,0,s*.15);bx(.022,.045,.04,hr,H,s*.098,.11,-.03,0,0,s*.1)}
  // square fists
  for(const s of['l','r']){const h=J[s+'hd'];if(!h)continue;for(const m of h.children.slice())if(m.userData.hand)h.remove(m);bx(.07,.085,.068,gloveC!=null?M(gloveC):sk,h,0,-.055,.008)}
  // everything else (not the weapon) goes flat and faceted
  const wp=J.wpnObj;r.root.traverse(m=>{if(!m.isMesh)return;let p=m;while(p){if(p===wp)return;p=p.parent}if(Array.isArray(m.material))return;m.material=flatOf(m.material)});
  return r}
const _s=A.soldier;A.soldier=function(o){const r=_s.apply(this,arguments);try{if(G.charLook()==='blocky')blocky(r,o)}catch(e){console.error(e)}return r};

// the shared materials of the men on the battlefield: flat and plain for the blocky look, as they were for the realistic one
let saved=null;
function shared(){const L=G.soldierMats;if(!L)return;const on=G.charLook()==='blocky';
  if(!saved)saved=L.map(m=>({map:m.map,normalMap:m.normalMap,r:m.roughness,e:m.emissiveIntensity}));
  L.forEach((m,i)=>{const s=saved[i];m.flatShading=on;m.map=on?null:s.map;m.normalMap=on?null:s.normalMap;m.roughness=on?1:s.r;if(m.emissiveIntensity!=null)m.emissiveIntensity=on?s.e*.4:s.e;m.needsUpdate=true})}
const _b=G.build;G.build=async function(){questInit();const r=await _b.apply(this,arguments);try{shared()}catch(e){}return r};
const _sp=G.spawn;if(_sp)G.spawn=function(){const u=_sp.apply(this,arguments);if(!saved||G.soldierMats&&G.soldierMats[0].flatShading!==(G.charLook()==='blocky'))try{shared()}catch(e){}return u};
G.style={blocky,shared,DEV};
})();
