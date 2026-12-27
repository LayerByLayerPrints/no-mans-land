/* vr.js: playing in a Meta Quest headset (WebXR).
   When the device can do VR, an "Enter VR" button appears while you are in a battle or a camp day. In the headset:
   It plays like the game on the screen: the same arms, animations, reloads and camp jobs, the same graphics.
     left stick   walk (click it or squeeze the left grip to run)       right stick  left/right: turn in 30° steps
     right trigger  fire           A  reload        B  throw a grenade           up: jump   down: crouch (hold: prone)
     left trigger   bayonet / melee     X  use · board · get in      Y  bandage        right stick click: fire mode
   The rifle is in your right hand and fires where it points. Your health, ammunition and what you can do are on a panel on
   your left wrist; messages appear in front of you. When the battle ends the headset hands back to the screen. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3,PI=Math.PI;
let S=null,rig=null,xc=null,ctl={},yaw0=0,turnArm=true,jumpArm=true,crArm=true,crT=0,prev={},wrist=null,msg=null,msgT=0,endT=0,saved=null;
const on=()=>!!(S&&G.R&&G.R.xr&&G.R.xr.isPresenting);

/* ---------------- the button ---------------- */
function btn(){let b=document.getElementById('vrbtn');if(b)return b;b=document.createElement('button');b.id='vrbtn';b.type='button';b.textContent='Enter VR';
  b.style.cssText='position:fixed;right:18px;bottom:18px;z-index:60;padding:12px 18px;font:600 15px system-ui,sans-serif;background:#e8e2d0;color:#1a1a18;border:0;border-radius:6px;display:none;cursor:pointer';
  b.onclick=()=>start();document.body.appendChild(b);return b}
setInterval(()=>{try{const D=G.device||{},b=btn(),st=window.NML&&NML.state&&NML.state();b.style.display=D.xr&&!S&&(st==='play'||st==='pause')?'block':'none'}catch(e){}},500);

/* ---------------- starting and stopping ---------------- */
async function start(){if(S||!navigator.xr)return;try{G.xrStarting=1;const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});
    const R=G.R;R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');try{R.xr.setFramebufferScaleFactor(1)}catch(e){}await R.xr.setSession(s);try{R.xr.setFoveation&&R.xr.setFoveation(1)}catch(e){}
    S=s;s.addEventListener('end',stop);setup();saved={tm:R.toneMapping,oe:R.outputEncoding};R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;
    G.xrLoop=true;R.setAnimationLoop(t=>G._loop(t));yaw0=P.yaw;G.vrWant=1;G.banner&&G.banner('In VR','Left stick to walk, right stick to turn, trigger to fire. Your status is on your left wrist.')}
  catch(e){console.error(e);G.banner&&G.banner('VR could not start',String(e&&e.message||e))}finally{G.xrStarting=0}}
function stop(){const R=G.R;S=null;G.vrMenu=false;G.vrMenuClose&&G.vrMenuClose();G.xrLoop=false;try{R.setAnimationLoop(null)}catch(e){}if(saved){R.toneMapping=saved.tm;R.outputEncoding=saved.oe;saved=null}
  if(G.vm)G.vm.children.forEach(c=>{if(c.userData._vrHid){c.visible=true;delete c.userData._vrHid}});requestAnimationFrame(t=>G._loop(t));for(const k of['KeyW','KeyS','KeyA','KeyD','ShiftLeft','Space'])G.keys[k]=false;G.mouse.l=false}
// the headset taking the screen must not pause the game
addEventListener('blur',e=>{if(S||G.xrStarting){e.stopImmediatePropagation&&e.stopImmediatePropagation()}},true);

function panel(w,h,W,H){const c=document.createElement('canvas');c.width=W;c.height=H;const t=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));m.renderOrder=20;m.userData.c=c;m.userData.t=t;return m}
function setup(){const R=G.R;if(!rig){rig=new THREE.Group();xc=new THREE.PerspectiveCamera(70,1,.03,2000);rig.add(xc);
    for(const i of[0,1]){const c=R.xr.getController(i),g=R.xr.getControllerGrip(i);rig.add(c,g);c.addEventListener('connected',e=>{const h=e.data&&e.data.handedness;if(h){ctl[h]={ray:c,grip:g,src:e.data}}});c.addEventListener('disconnected',()=>{for(const k in ctl)if(ctl[k].ray===c)delete ctl[k]})}
    wrist=panel(.16,.08,512,256);msg=panel(.9,.25,1024,280);xc.add(msg);msg.position.set(0,-.12,-1.3);msg.visible=false}
  if(rig.parent!==G.scene)G.scene.add(rig)}

/* ---------------- messages and the wrist panel ---------------- */
function draw(m,lines,big){const c=m.userData.c,x=c.getContext('2d');if(!x)return;x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(12,13,11,.78)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#ece6d6';
  lines.forEach((l,i)=>{x.font=(i===0?'bold ':'')+(i===0?big:big*.62)+'px system-ui,sans-serif';const words=String(l).split(' ');let line='',y=i===0?big*1.1:big*1.1+i*big*.75;for(const w of words){if(x.measureText(line+w).width>c.width-30){x.fillText(line,16,y);line='';y+=big*.7}line+=w+' '}x.fillText(line,16,y)});m.userData.t.needsUpdate=true}
const _bn=G.banner;G.banner=function(a,b){const r=_bn.apply(this,arguments);try{if(on()&&msg){draw(msg,[a||'',b||''],64);msg.visible=true;msgT=4.5}}catch(e){}return r};
let wT=0;function wristTick(dt){wT-=dt;if(wT>0||!wrist)return;wT=.25;const g=ctl.left&&ctl.left.grip;if(!g)return;if(wrist.parent!==g){g.add(wrist);wrist.position.set(0,.03,.07);wrist.rotation.set(-PI/2.4,0,0)}
  draw(wrist,[(G.pgunName||'Weapon')+'  '+(P.mag!=null?P.mag:'')+(P.res!=null?' / '+P.res:''),'Health '+Math.max(0,Math.round(P.hp)),(G.prompt||'').replace(/Press E/,'X'),P.fm?'Fire: '+P.fm:''],52)}

/* ---------------- the controllers ---------------- */
const V=new V3(),Q=new THREE.Quaternion(),_hp=new V3();
function pads(){const out={};if(!S)return out;for(const s of S.inputSources){if(s.gamepad&&s.handedness)out[s.handedness]=s.gamepad}return out}
function edge(k,v){const w=prev[k];prev[k]=v;return v&&!w}
function input(dt){const pd=pads(),L=pd.left,Rr=pd.right,K=G.keys;
  const ax=g=>g?[g.axes[2]||0,g.axes[3]||0]:[0,0],bt=(g,i)=>!!(g&&g.buttons[i]&&g.buttons[i].pressed);
  const [lx,ly]=ax(L),[rx,ry]=ax(Rr);K.KeyW=ly<-.35;K.KeyS=ly>.35;K.KeyA=lx<-.35;K.KeyD=lx>.35;K.ShiftLeft=bt(L,3)||bt(L,1);
  if(Math.abs(rx)>.7&&turnArm){turnArm=false;yaw0-=Math.sign(rx)*PI/6}else if(Math.abs(rx)<.3)turnArm=true;
  K.Space=false;if(ry<-.7&&jumpArm){jumpArm=false;K.Space=true}else if(ry>-.3)jumpArm=true;
  if(ry>.7){if(crArm){crArm=false;crT=0;G.playerAction('crouch')}else{crT+=dt;if(crT>.4&&P.stance===1){G.playerAction('prone');crT=-99}}}else if(ry<.3)crArm=true;
  const tr=bt(Rr,0);if(edge('rt',tr))G.mouse.pressed=true;G.mouse.l=tr||!!(G.drill&&G.drill.on()&&(bt(L,1)||bt(Rr,1)));G.mouse.r=false;
  const dr=!!(G.drill&&G.drill.on());if(dr){edge('A',bt(Rr,4));edge('X',bt(L,4))}if(edge('A',bt(Rr,4))&&P.state!=='cycle'&&!G.vrAnimMode)G.playerAction('reload');if(edge('B',bt(Rr,5)))G.playerAction('grenade');if(edge('rs',bt(Rr,3)))G.playerAction('fmode');
  if(edge('lt',bt(L,0)))G.playerAction('melee');if(edge('Y',bt(L,5)))G.playerAction('bandage');
  if(edge('X',bt(L,4))){if(!(G.interact&&G.interact())&&G.battle&&G.battle.camp&&window.NML&&NML.moveUp)NML.moveUp()}
  // the rifle points where your right hand points
  const c=ctl.right&&ctl.right.ray;if(c){c.updateMatrixWorld(true);c.getWorldQuaternion(Q);V.set(0,0,-1).applyQuaternion(Q);try{G.vrHands&&G.vrHands.aimDir(V)}catch(e){}P.yaw=Math.atan2(-V.x,-V.z);P.pitch=Math.asin(Math.max(-1,Math.min(1,V.y)))}}
// put the rifle in your right hand: the game draws it at the camera, so move the camera so the grip lands on the controller
// the game's own arms show while one of its animations plays (a reload you asked your soldier to do, a grenade, a camp job);
// the rest of the time your body's arms reach for your real hands and the gun alone sits in your right hand
function toHand(){const gp=G.pgunP&&G.pgunP(),g=ctl.right&&ctl.right.grip;if(!gp||!g||!G.vm)return;
  const anim=G.vrAnimMode?G.vrAnimMode():true;G.vm.children.forEach(c=>{if(c.userData.P)return;if(anim){if(c.userData._vrHid){c.visible=true;delete c.userData._vrHid}}else if(c.visible){c.visible=false;c.userData._vrHid=1}});
  // a job with the hands (eating, dressing, washing, a map): it plays in front of your eyes, as on the screen
  if(G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy()){xc.updateMatrixWorld(true);xc.getWorldPosition(_hp);xc.getWorldQuaternion(Q);G.cam.position.copy(_hp);G.cam.quaternion.copy(Q);G.cam.updateMatrixWorld(true);return}
  const a=gp.grip||gp.fore;if(!a)return;G.cam.updateMatrixWorld(true);const gw=a.getWorldPosition(new V3()),hw=g.getWorldPosition(new V3());G.cam.position.add(hw.sub(gw));G.cam.updateMatrixWorld(true)}

const _up=G.updatePlayer;G.updatePlayer=function(dt){if(!on())return _up.apply(this,arguments);try{input(dt)}catch(e){if(!G._vrInErr){G._vrInErr=1;console.error('vr input',e)}}const r=_up.apply(this,arguments);try{place();toHand();try{G.vrHands&&G.vrHands.tick(dt)}catch(e){console.error(e)}wristTick(dt);if(msgT>0){msgT-=dt;if(msgT<=0)msg.visible=false}}catch(e){}return r};
function place(){if(!rig)return;rig.position.set(P.x,(P.y!=null?P.y:0),P.z);rig.rotation.set(0,yaw0,0);rig.updateMatrixWorld(true)}
// the menus are the game's own: you choose in the Quest browser's window exactly as on a computer, and the headset comes on
// when the battle (or the camp morning) starts; at the end it hands back to the window for the results and the next choice
document.addEventListener('click',e=>{try{const t=e.target&&e.target.closest&&e.target.closest('#go');if(t&&G.vrWant&&G.device&&G.device.xr&&!S)start()}catch(x){}},true);
const _lk=G.look;G.look=function(){if(on())return;return _lk.apply(this,arguments)};
const _rd=G.render;G.render=function(){if(!on())return _rd.apply(this,arguments);
  try{if(G.vrMenu&&G.vrMenuTick){G.vrMenuTick(rig,xc,ctl)}else{place();const st=window.NML&&NML.state&&NML.state();if(st==='end'||st==='menu'){endT+=1/72;if(endT>1.2){endT=0;S&&S.end()}}else if(st==='brief'){endT+=1/72;if(endT>1.5){endT=0;const b=document.getElementById('go');b&&b.onclick&&b.onclick()}}else endT=0}
    G.R.render(G.scene,xc)}catch(e){console.error(e)}};
G.vr={start,stop,on,ctl:()=>ctl,cam:()=>xc,end:()=>{S&&S.end()},session:()=>S,resetYaw:()=>{yaw0=P.yaw}};
})();
