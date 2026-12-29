/* No Man's Land — your watch in VR. A futuristic watch on your left wrist: a titanium case on the back of the wrist, a
   glowing face with the time, your health as a ring round its edge and the rounds in your gun. Turn your wrist to look at it
   (the face toward your eyes) and a hologram rises out of it: your stats on the left (health, bleeding, the weapon and its
   rounds, grenades and dressings, kills, hits, how long you've fought, how each side stands, your heading, and in a vehicle
   its speed and armour) and on the right the controls for what you're doing now, on foot or in a vehicle. Look away and it
   folds back into the watch. It replaces the old flat wrist panel. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3,PI=Math.PI;
const on=()=>!!(G.vr&&G.vr.on&&G.vr.on());
let dbg=null,W=null,holo=null,beam=null,show=0,want=false,fT=0,hT=0,lastGrip=null;
// where the watch sits in the left controller's grip space: on the back of the wrist (the -x side for the left hand), just
// over the sleeve cuff, its face looking outward
const WX=-.067,WZ=.082,NRM=new V3(-1,0,0);
function canvasTex(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return{c,t}}
function build(){const g=new THREE.Group(),S=THREE.MeshStandardMaterial;
  const ti=new S({color:0x3a3d42,metalness:.9,roughness:.28}),band=new S({color:0x15171a,metalness:.2,roughness:.6}),acc=new THREE.MeshBasicMaterial({color:0x35e8ff,toneMapped:false});
  // the strap round the wrist (a little oval, like a wrist), and its link plates
  const st=new THREE.Mesh(new THREE.TorusGeometry(.047,.0055,8,40),band);st.position.set(-.02,0,WZ);st.scale.set(1,.86,2.2);g.add(st);
  // the case: a flat titanium puck with a bevelled bezel, two buttons on its side and a glowing accent line
  const cs=new THREE.Mesh(new THREE.CylinderGeometry(.021,.022,.011,32),ti);cs.rotation.z=PI/2;cs.position.set(WX,0,WZ);g.add(cs);
  const bz=new THREE.Mesh(new THREE.TorusGeometry(.0195,.0024,8,40),ti);bz.rotation.y=PI/2;bz.position.set(WX-.0058,0,WZ);g.add(bz);
  const ac=new THREE.Mesh(new THREE.TorusGeometry(.0212,.0007,4,48),acc);ac.rotation.y=PI/2;ac.position.set(WX-.002,0,WZ);g.add(ac);
  for(const z of[-.009,.009]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.0028,.0028,.006,10),ti);b.position.set(WX,.022,WZ+z);g.add(b)}
  // the face
  const F=canvasTex(256,256),face=new THREE.Mesh(new THREE.CircleGeometry(.0175,40),new THREE.MeshBasicMaterial({map:F.t,toneMapped:false}));face.rotation.y=-PI/2;face.position.set(WX-.0062,0,WZ);g.add(face);
  // a projector lens on the strap side that the hologram comes out of
  const ln=new THREE.Mesh(new THREE.SphereGeometry(.003,10,8),acc);ln.position.set(WX-.004,.016,WZ-.012);g.add(ln);
  g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.frustumCulled=false}});g.userData={F};return g}
function buildHolo(){const H=canvasTex(1024,720),m=new THREE.Mesh(new THREE.PlaneGeometry(.25,.176),new THREE.MeshBasicMaterial({map:H.t,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
  m.renderOrder=40;m.frustumCulled=false;m.userData={H};
  // the beam from the watch up to the picture: a faint cone of light
  const cg=new THREE.ConeGeometry(1,1,24,1,true);cg.translate(0,-.5,0);beam=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:0x35e8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
  beam.renderOrder=39;beam.frustumCulled=false;return m}
const pad=n=>String(n).padStart(2,'0');
function drawFace(){const F=W.userData.F,x=F.c.getContext('2d');if(!x)return;x.clearRect(0,0,256,256);
  const gr=x.createRadialGradient(128,128,20,128,128,128);gr.addColorStop(0,'#06222a');gr.addColorStop(1,'#010608');x.fillStyle=gr;x.beginPath();x.arc(128,128,128,0,7);x.fill();
  const hp=Math.max(0,Math.min(100,P.hp|0));x.lineWidth=14;x.strokeStyle='rgba(53,232,255,.15)';x.beginPath();x.arc(128,128,110,0,7);x.stroke();
  x.strokeStyle=hp>50?'#35e8ff':hp>25?'#ffc23a':'#ff4a3a';x.beginPath();x.arc(128,128,110,-PI/2,-PI/2+PI*2*hp/100);x.stroke();
  const d=new Date();x.fillStyle='#bff6ff';x.textAlign='center';x.font='bold 64px system-ui,sans-serif';x.fillText(pad(d.getHours())+':'+pad(d.getMinutes()),128,126);
  x.font='bold 30px system-ui,sans-serif';x.fillStyle='#35e8ff';x.fillText(P.mag!=null?P.mag+(P.res!=null?' | '+P.res:''):'',128,172);
  x.font='20px system-ui,sans-serif';x.fillStyle='rgba(191,246,255,.6)';x.fillText(P.bleed>0?'BLEEDING':'look to open',128,205);F.t.needsUpdate=true}
function side(t){let n=0;for(const u of G.units||[])if(u.alive&&u.team===t)n++;return n}
function ctrls(){const r=P.ride,t=r&&r.type;
  if(t==='jet'||t==='liner')return[['R trigger','throttle up'],['L trigger','throttle down / brake'],['R stick','fly: pitch and roll'],['L stick','rudder, throttle'],['A','guns'],['B','missiles · bombs'],['X','canopy · get out']];
  if(t==='horse')return[['Reins','flick: faster · pull: slower'],['Hands','left / right to turn'],['R trigger','faster'],['L trigger','slower'],['A','fire'],['B','reload'],['X','dismount']];
  if(t==='emp')return[['Handles','grip both to aim'],['Trigger','fire while holding'],['X','get off the gun']];
  if(r)return[['R trigger','throttle'],['L trigger','brake · hold to reverse'],['Wheel / levers','grip them to steer'],['L stick','steer'],['A','fire the main gun'],['B','second gun'],['R stick click','hatch (tanks)'],['X / door','get out']];
  return[['Trigger','fire'],['A','reload (for you)'],['B','throw a grenade'],['R grip','draw · put away a weapon'],['L stick','walk · click: run'],['R stick','turn · up: jump · down: crouch'],['X','use · open · get in'],['Y','dress your wound'],['L grip','grab: belt, bolt, walls']]}
function drawHolo(){const H=holo.userData.H,x=H.c.getContext('2d');if(!x)return;const w=1024,h=720;x.clearRect(0,0,w,h);
  x.fillStyle='rgba(2,30,40,.55)';x.fillRect(0,0,w,h);x.strokeStyle='rgba(53,232,255,.9)';x.lineWidth=4;
  // a cut-corner frame
  const k=34;x.beginPath();x.moveTo(k,2);x.lineTo(w-2,2);x.lineTo(w-2,h-k);x.lineTo(w-k,h-2);x.lineTo(2,h-2);x.lineTo(2,k);x.closePath();x.stroke();
  for(let y=0;y<h;y+=6){x.fillStyle='rgba(53,232,255,.035)';x.fillRect(0,y,w,2)}
  x.fillStyle='#35e8ff';x.font='bold 40px system-ui,sans-serif';x.fillText('STATUS',36,66);x.fillText('CONTROLS',560,66);x.fillRect(36,80,450,3);x.fillRect(560,80,430,3);
  x.fillRect(522,40,2,h-80);
  const hp=Math.max(0,Math.min(100,P.hp|0));let y=130;x.font='26px system-ui,sans-serif';x.fillStyle='#bff6ff';x.fillText('HEALTH',36,y);x.textAlign='right';x.fillText(hp+'%',486,y);x.textAlign='left';
  x.fillStyle='rgba(53,232,255,.18)';x.fillRect(36,y+12,450,18);x.fillStyle=hp>50?'#35e8ff':hp>25?'#ffc23a':'#ff4a3a';x.fillRect(36,y+12,450*hp/100,18);y+=70;
  if(P.bleed>0){x.fillStyle='#ff6a5a';x.font='bold 28px system-ui,sans-serif';x.fillText('BLEEDING — press Y to dress it',36,y);y+=44}
  const st=G.stats||{},sec=Math.max(0,(st.t||0)|0),yaw=((-(P.yaw||0)*180/PI)%360+360)%360,dirs=['N','NE','E','SE','S','SW','W','NW'];
  const rows=[['WEAPON',(G.pgunName||'—')+(P.fm?' · '+P.fm:'')],['ROUNDS',P.mag!=null?P.mag+' in the gun · '+(P.res!=null?P.res:0)+' more':'—'],['GRENADES',String(P.gren|0)],['DRESSINGS',String(P.band|0)],
    ['KILLS',String(st.kills|0)+(st.heads?' ('+st.heads+' head)':'')],['HITS',(st.hits|0)+' of '+(st.shots|0)+' shots'],['IN THE FIGHT',Math.floor(sec/60)+' min '+pad(sec%60)+' s'],
    ['SIDES',side(0)+' friendly · '+side(1)+' enemy'],['HEADING',dirs[Math.round(yaw/45)%8]+' '+Math.round(yaw)+'°']];
  const o=P.ride&&P.ride.obj;if(o&&o.spd!=null)rows.unshift(['VEHICLE',Math.abs(o.spd*3.6|0)+' km/h'+(o.hp!=null?' · '+(o.armor?'armour ':'health ')+Math.max(0,Math.round(100*o.hp/(o.hp0||(o.hp0=o.hp))))+'%':'')]);
  for(const[a,b]of rows){if(y>h-30)break;x.font='bold 22px system-ui,sans-serif';x.fillStyle='rgba(53,232,255,.85)';x.fillText(a,36,y);x.font='26px system-ui,sans-serif';x.fillStyle='#e6fbff';x.fillText(String(b).slice(0,30),196,y);y+=46}
  y=130;for(const[a,b]of ctrls()){x.font='bold 24px system-ui,sans-serif';x.fillStyle='#35e8ff';x.fillText(a,560,y);let fs=24;x.font=fs+'px system-ui,sans-serif';while(x.measureText(b).width>255&&fs>16){fs--;x.font=fs+'px system-ui,sans-serif'}x.fillStyle='#e6fbff';x.fillText(b,735,y);y+=52}
  const pr=(G.prompt||'').replace(/Press E( to)?/i,'X:');if(pr){x.fillStyle='#ffd23a';x.font='bold 26px system-ui,sans-serif';x.fillText(pr.slice(0,38),560,h-44)}
  H.t.needsUpdate=true}
const _wp=new V3(),_n=new V3(),_hd=new V3(),_hf=new V3(),_to=new V3(),_up=new V3(0,1,0),_q=new THREE.Quaternion();
function tick(dt){const ctl=G.vr.ctl&&G.vr.ctl(),xc=G.vr.cam&&G.vr.cam(),g=ctl&&ctl.left&&ctl.left.grip;if(!g||!xc){if(W)W.visible=false;return}
  if(!W){W=build();holo=buildHolo()}if(W.parent!==g){g.add(W);lastGrip=g}W.visible=true;if(holo.parent!==G.scene){G.scene.add(holo);G.scene.add(beam)}
  fT-=dt;if(fT<=0){fT=.5;drawFace()}
  // are you looking at it? the face turned toward your eyes, close enough, and in front of you
  g.updateMatrixWorld(true);_wp.set(WX,0,WZ).applyMatrix4(g.matrixWorld);g.getWorldQuaternion(_q);_n.copy(NRM).applyQuaternion(_q);
  xc.getWorldPosition(_hd);xc.getWorldDirection(_hf);_to.copy(_hd).sub(_wp);const d=_to.length();_to.divideScalar(d||1);
  const face=_n.dot(_to),inView=-_to.dot(_hf);want=want?(face>.38&&d<.8&&inView>.45):(face>.62&&d<.7&&inView>.65);
  dbg={face,d,inView,menu:!!G.vrMenu};if(G.vrMenu)want=false;show=Math.max(0,Math.min(1,show+(want?1:-1)*dt/.22));
  holo.visible=beam.visible=show>.01;if(!holo.visible)return;
  if(want){hT-=dt;if(hT<=0){hT=.25;drawHolo()}}
  // the picture rises from the watch, a little over it toward you, upright and turned to face you; it unfolds as it comes
  const e=show*show*(3-2*show),flick=.9+.1*Math.sin(performance.now()*.031)*Math.sin(performance.now()*.0071);
  const top=_wp.clone().addScaledVector(_n,.03).addScaledVector(_up,.04+.1*e).addScaledVector(_to,-.05*e);holo.position.copy(top);holo.lookAt(_hd);holo.scale.set(.35+.65*e,e,1);
  holo.material.opacity=e*flick*.97;
  // the beam: from the lens to the bottom edge of the picture
  const lens=_wp.clone().addScaledVector(_n,.005),bot=top.clone().addScaledVector(_up,-.088*e);const len=Math.max(.001,lens.distanceTo(bot));beam.position.copy(bot);
  beam.quaternion.setFromUnitVectors(new V3(0,-1,0),lens.clone().sub(bot).normalize());beam.scale.set(.11*e,len,.02*e);beam.material.opacity=.12*e*flick}
function hide(){if(W)W.visible=false;if(holo)holo.visible=false;if(beam)beam.visible=false;show=0;want=false}
const _fx=G.updateFX;G.updateFX=function(dt){const r=_fx.apply(this,arguments);try{if(on())tick(Math.min(.1,dt||.016));else if(W&&W.visible)hide()}catch(e){if(!G._vwErr){G._vwErr=1;console.error('vr watch',e)}}return r};
G.vrWatch={dbg:()=>dbg,looking:()=>want,shown:()=>show,hide};
})();
