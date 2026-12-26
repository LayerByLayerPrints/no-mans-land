/* laser.js: the laser and weapon light on your rifle's rail, switched on and off with the laser key.
   - The PEQ-15's visible red laser puts a dot where the barrel points, not where your eyes look: it wanders with the sway and
     the recoil, sits low and to the side when the rifle is carried at your side, and so lets you aim from the hip. The dot
     grows with range as the beam spreads; the beam itself shows only faintly, more in fog, dust and smoke.
   - The PEQ-2 has only an infrared laser: invisible without night-vision goggles, which this game does not give you.
   - The SureFire light throws a white cone ahead of the muzzle. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3;
let on=false,was=false,beam=null,dot=null,spot=null,told={};const REST={};
const o=new V3(),a=new V3(),f=new V3(),q=new THREE.Quaternion(),qi=new THREE.Quaternion(),dir=new V3(),hp=new V3();
function dotTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext&&c.getContext('2d');if(!x||!x.createRadialGradient)return null;
  const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,60,40,1)');g.addColorStop(.5,'rgba(255,0,0,.35)');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
function make(){if(beam&&beam.parent===G.scene)return;
  beam=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xff2010,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));beam.frustumCulled=false;beam.visible=false;
  dot=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),color:0xff3020,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));dot.visible=false;dot.renderOrder=6;
  spot=new THREE.SpotLight(0xf2f4ff,0,45,.26,.55,1.6);spot.castShadow=false;G.scene.add(beam,dot,spot,spot.target)}
function say(a,b){G.banner&&G.banner(a,b)}
function gun(){const gp=G.pgunP&&G.pgunP();return gp&&(gp.laser||gp.laserIR||gp.wlight)?gp:null}
function off(){if(beam){beam.visible=false;dot.visible=false;spot.intensity=0}}
// the rifle's own axis in the camera's frame
function axis(gp){const cam=G.cam,vm=G.vm;cam.updateMatrixWorld(true);cam.getWorldQuaternion(q);qi.copy(q).invert();let root=(gp.laser||gp.wlight||gp.laserIR);while(root.parent&&root.parent!==vm)root=root.parent;
  root.updateWorldMatrix(true,true);a.set(0,0,-1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(qi)}
const rest=gp=>REST[G.pgun]||(REST[G.pgun]={hip:new V3(0,0,-1),ads:new V3(0,0,-1),n:0});
// learn how this rifle lies at the ready and in the shoulder, all the time, whether the laser is on or not
function learn(gp,dt){axis(gp);const R=rest(gp),ok=(G.lowReady?G.lowReady()<.02:true)&&(P.sprintB||0)<.03&&(P.state==='ready'||P.state==='idle')&&(G.time-(P.lastShot||-9))>.5;if(!ok)return;
  const r=Math.min(1,dt*(R.n<60?12:2));if((P.ads||0)<.04){R.hip.lerp(a,r);R.n++}else if((P.ads||0)>.97)R.ads.lerp(a,r)}
function hit(org,d,len){let h=G.ray(org,d,len,{units:G.rayUnits?(aa,bb,l)=>G.rayUnits(aa,bb,l,0,G.PT):undefined});const v=G.rayVehicles&&G.rayVehicles(org,d,h?h.t:len,{team:0,owner:G.PT});if(v)h=v;return h?h.t:null}
const _up=G.updatePlayer;G.updatePlayer=function(dt){const r=_up.apply(this,arguments);try{
    const k=!!G.keys.KeyL;if(k&&!was){const gp=gun();if(!gp)say('Nothing to switch on','This weapon has no laser or light fitted.');else{on=!on;NMLAU.mech&&NMLAU.mech('click');
      if(on&&gp.laserK==='ir'&&!gp.wlight&&!told.ir){told.ir=1;say('Infrared only','The PEQ-2 laser is infrared: invisible to the eye. Soldiers saw it through night-vision goggles.')}}}was=k;
    frame(dt)}catch(e){}return r};
function frame(dt){const gp=gun(),vm=G.vm;if(gp&&vm&&vm.visible&&!P.slot&&!P.ride)try{learn(gp,dt)}catch(e){}if(!on||!gp||!P.alive||P.slot||P.ride||!vm||!vm.visible||(G.drone&&G.drone.state&&G.drone.state())||(G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy())){off();return}make();
  const cam=G.cam;cam.updateMatrixWorld(true);cam.getWorldQuaternion(q);qi.copy(q).invert();f.set(0,0,-1).applyQuaternion(q);
  const L=gp.laser||gp.wlight||gp.laserIR;L.getWorldPosition(o);axis(gp);const R=rest(gp),k=P.ads||0;
  // what the dot shows is the barrel's departure from how the rifle sits at the ready (or in the shoulder, when aiming):
  // its sway and recoil, and the carry at your side; at the ready and aimed it sits on the point of aim, as a zeroed laser does
  const c=R.hip.clone().lerp(R.ads,k);dir.set(0,0,-1).add(a).sub(c).normalize().applyQuaternion(q);
  const t=hit(o,dir,400);const vis=gp.laser&&gp.laserK==='vis';
  if(vis&&t!=null){hp.copy(o).addScaledVector(dir,t-.03);dot.position.copy(hp);const s=.014+t*.0007;dot.scale.set(s,s,1);dot.material.opacity=Math.max(.25,1-t/350);dot.visible=true}else dot.visible=false;
  if(vis){const len=t!=null?t:400,wx=G.war&&G.war.wx,haze=(wx==='fog'||wx==='dust'||wx==='rain'||wx==='snow')?3:1;beam.position.copy(o).addScaledVector(dir,len/2);beam.scale.set(.0018,.0018,len);beam.lookAt(o.x+dir.x*len,o.y+dir.y*len,o.z+dir.z*len);
    beam.material.opacity=Math.min(.35,.05*haze);beam.visible=true}else beam.visible=false;
  if(gp.wlight){gp.wlight.updateWorldMatrix(true,false);gp.wlight.getWorldPosition(hp);spot.position.copy(hp);spot.target.position.copy(hp).addScaledVector(dir,12);spot.target.updateMatrixWorld();spot.intensity=2.4}else spot.intensity=0}
G.laser={on:()=>on,set:v=>{on=!!v},dot:()=>dot,beam:()=>beam,spot:()=>spot};
})();
