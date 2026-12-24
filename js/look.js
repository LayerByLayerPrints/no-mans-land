/* No Man's Land — how light really looks.
   The sun: when it is low or in view, light shafts break through trees, smoke and doorways, and its glare veils the sky round it.
   Mist and dust scatter more of it; overcast and night have none, and a hill or roof between you and the sun cuts it off.
   Your eyes: step from daylight into a dark house or dugout and it looks black at first, then slowly opens up (about two seconds);
   step out and the light is harsh for a moment and settles quickly, as real eyes do. Staring toward the sun narrows them.
   Rain: in a downpour the ground, wood, cloth and metal darken and turn glossy, reflecting the grey sky, and dry again in sun. */
(function(){
const G=window.NMLG,V3=THREE.Vector3;
let base=1,adapt=1,occ=0,occT=0,encl=0,enclT=0,sunVis=0;const sp=new V3(),rd=new V3();

/* ---------------- wet surfaces in rain ---------------- */
const touched=new Set();let wetNow=false,wetT=0;
function wetMat(m,on){if(!m||!m.isMeshStandardMaterial||m.transparent||m.isMeshPhysicalMaterial&&m.transmission)return;
  const u=m.userData;if(!u.dry)u.dry={r:m.roughness,c:m.color?m.color.getHex():null,e:m.envMapIntensity==null?1:m.envMapIntensity};
  if(on){const d=u.dry,porous=d.r>.6;m.roughness=Math.max(.14,d.r*(porous?.5:.7));m.envMapIntensity=d.e*1.5;if(m.color&&d.c!=null){m.color.setHex(d.c);if(porous)m.color.multiplyScalar(.74)}u.wet=1;touched.add(m)}
  else if(u.wet){const d=u.dry;m.roughness=d.r;m.envMapIntensity=d.e;if(m.color&&d.c!=null)m.color.setHex(d.c);u.wet=0}}
function wetPass(on){if(!G.scene)return;if(!on){for(const m of touched)wetMat(m,false);touched.clear();return}
  G.scene.traverse(o=>{if(!o.material||o.isSprite||o.isPoints)return;if(Array.isArray(o.material))o.material.forEach(m=>wetMat(m,true));else wetMat(o.material,true)})}
G.wetPass=wetPass;

const _b=G.build;G.build=async function(war,progress,menu){wetPass(false);const r=await _b.apply(this,arguments);
  base=G.U&&G.U.exposure?G.U.exposure.value:1;adapt=1;occ=0;encl=0;
  wetNow=!menu&&war&&war.wx==='rain';if(wetNow)wetPass(true);return r};

/* ---------------- each frame: sun shafts, glare and the eye ---------------- */
const _r=G.render;G.render=function(){try{frame()}catch(e){}return _r.apply(this,arguments)};
let last=0;
function frame(){const U=G.U,cam=G.cam;if(!U||!U.sunA||!cam||!G.sunDir)return;const now=G.time!=null?G.time:performance.now()/1000,dt=Math.max(0,Math.min(.1,last?now-last:.016));last=now;
  const tod=G.tod||{},sd=G.sunDir,menu=G.menuView;
  // is the sun up, clear of cloud, and not behind a hill or a roof?
  const up=sd.y>-.02&&!tod.over;
  if(up&&(occT-=dt)<=0&&G.ray&&G.terrainHit){occT=.12;const o=cam.getWorldPosition(sp);const h=G.ray(o,sd,600,{soft:true});occ=h?1:0}
  // how enclosed you are: rays up and out at a slant; under a roof most of them stop close by
  if(G.ray&&(enclT-=dt)<=0){enclT=.25;const o=cam.getWorldPosition(sp);let n=0;const D=[[0,1,0],[.6,.8,0],[-.6,.8,0],[0,.8,.6],[0,.8,-.6],[.9,.3,0],[-.9,.3,0],[0,.3,.9],[0,.3,-.9]];
    for(const d of D){rd.set(d[0],d[1],d[2]).normalize();if(G.ray(o,rd,14,{}))n++}encl=n/D.length}
  const vis=up&&!menu?(1-occ):0;sunVis+=(vis-sunVis)*Math.min(1,dt*6);
  // the sun on screen (or just off its edge)
  const p=sp.copy(cam.getWorldPosition(rd)).addScaledVector(sd,1000).project(cam);const ahead=p.z<1;
  const sx=p.x*.5+.5,sy=p.y*.5+.5,off=Math.max(0,Math.max(Math.abs(p.x),Math.abs(p.y))-1);
  const low=1-Math.min(1,Math.max(0,sd.y)/.6);                                     // a low sun throws the longest shafts
  const haze=G.scene&&G.scene.fog&&G.scene.fog.density?Math.min(1.6,G.scene.fog.density*90):.3;   // more mist and dust, more scattering
  const want=ahead?sunVis*Math.max(0,1-off*1.4)*(.35+.65*low)*(.55+.45*haze)*(1-encl*.6):0;
  U.sunA.value+=(want-U.sunA.value)*Math.min(1,dt*5);U.sunP.value.set(sx,sy);U.asp.value=cam.aspect||1.7;
  if(G.sun&&U.sunC){const c=G.sun.color;U.sunC.value.set(c.r,c.g*.96,c.b*.88)}
  // the eye: open up in the dark, close down facing the sun
  const fwd=cam.getWorldDirection(rd),face=Math.max(0,fwd.dot(sd))**6*sunVis;
  const target=(1+encl*encl*.6)*(1-.28*face);
  const k=target>adapt?dt/1.8:dt/.45;adapt+=(target-adapt)*Math.min(1,k*2.2);
  if(U.exposure&&!menu)U.exposure.value=base*adapt;
  // dry out after rain stops, wet again if it starts (and catch things built since)
  if(wetNow&&(wetT-=dt)<=0){wetT=5;wetPass(true)}}
G.lookFx={get:()=>({adapt,encl,occ,sunA:G.U&&G.U.sunA.value,sunVis,base})};
})();
