/* vr.js: playing in a Meta Quest headset (WebXR).
   When the device can do VR, an "Enter VR" button appears while you are in a battle or a camp day, and "Play in VR" on the menu
   starts the battle in the headset. The controls:
     LEFT hand                                         RIGHT hand
       stick        walk where you look (click: run)     trigger      fire
       grip/trigger grab: magazines at your belt,        stick        up: jump · down: crouch (hold: lie down)
                    grenades at your chest, the bolt,    A            reload        B   throw a grenade
                    the rifle's fore-end, a wall top     stick click  fire mode
       X            use · open · get in · board          grip         draw a weapon from your body (it glows yellow):
                                                                       rifle over the right shoulder, pistol at the
                                                                       right hip, knife on the left shoulder strap
       Y            dress your wound
   Put a weapon away the same way: bring it back to its place on your body and squeeze. Getting into vehicles, guns and onto
   horses, and driving and working them with your hands, is in vrride.js.
   To turn, turn your body (stick turning can be chosen in Settings). Squat low and spring up to jump. You can also really crouch, walk about your room, swing the rifle or punch to hit a man close by. Your health, ammunition
   and what you can do are on your left wrist; turn it to look, and the controls card is there too. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3,PI=Math.PI;
let lastH=null,hvy=0,sqT=0,sqJ=0,sqCool=0,help=null,helpT=0,S=null,rig=null,xc=null,ctl={},yaw0=0,turnArm=true,jumpArm=true,crArm=true,crT=0,prev={},wrist=null,msg=null,msgT=0,endT=0,saved=null;
const on=()=>!!(S&&G.R&&G.R.xr&&G.R.xr.isPresenting);

/* ---------------- the button ---------------- */
function btn(){let b=document.getElementById('vrbtn');if(b)return b;b=document.createElement('button');b.id='vrbtn';b.type='button';b.textContent='Enter VR';
  b.style.cssText='position:fixed;right:18px;bottom:18px;z-index:60;padding:12px 18px;font:600 15px system-ui,sans-serif;background:#e8e2d0;color:#1a1a18;border:0;border-radius:6px;display:none;cursor:pointer';
  b.onclick=()=>start();document.body.appendChild(b);return b}
setInterval(()=>{try{const D=G.device||{},b=btn(),st=window.NML&&NML.state&&NML.state();b.style.display=D.xr&&!S&&(st==='play'||st==='pause')?'block':'none'}catch(e){}},500);

/* ---------------- starting and stopping ---------------- */
async function start(){if(S||!navigator.xr)return;try{G.xrStarting=1;const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});
    const R=G.R;R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');try{R.xr.setFramebufferScaleFactor(1)}catch(e){}
    // smooth edges in the headset: the page's canvas has no anti-aliasing (it is cheaper on a monitor), but the headset's own
    // picture can have it almost for free, so ask for it when the headset's layer is made
    const gl=R.getContext(),ga=gl.getContextAttributes;try{gl.getContextAttributes=function(){return Object.assign({},ga.call(gl),{antialias:true})}}catch(e){}
    try{await R.xr.setSession(s)}finally{try{gl.getContextAttributes=ga}catch(e){}}try{R.xr.setFoveation&&R.xr.setFoveation(1)}catch(e){}
    S=s;s.addEventListener('end',stop);setup();saved={tm:R.toneMapping,oe:R.outputEncoding};R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;
    G.xrLoop=true;R.setAnimationLoop(t=>G._loop(t));yaw0=P.yaw;G.vrWant=1;try{drawHelp();help.userData.fol=0;helpT=G.set&&G.set.vrSeen>2?7:16;G.set.vrSeen=(G.set.vrSeen|0)+1;localStorage.setItem('nml-settings',JSON.stringify(G.set))}catch(e){}}
  catch(e){console.error(e);G.banner&&G.banner('VR could not start',String(e&&e.message||e))}finally{G.xrStarting=0}}
function stop(){const R=G.R;S=null;try{G.vrWatch&&G.vrWatch.hide();G.vrRide&&G.vrRide.cabOff&&G.vrRide.cabOff()}catch(e){}if(P.holst){P.holst=false;P.unarmed=false}try{MQ.length=0;cur=null;helpT=0;for(const m of[msg,help])if(m){m.visible=false;m.material.opacity=0;m.parent&&m.parent.remove(m)}}catch(e){}G.vrMove=null;G.vrSpread=1;lastHL=null;G.vrMenu=false;G.vrMenuClose&&G.vrMenuClose();G.xrLoop=false;try{R.setAnimationLoop(null)}catch(e){}if(saved){R.toneMapping=saved.tm;R.outputEncoding=saved.oe;saved=null}
  if(G.vm)G.vm.children.forEach(c=>{if(c.userData._vrHid){c.visible=true;delete c.userData._vrHid}});requestAnimationFrame(t=>G._loop(t));for(const k of['KeyW','KeyS','KeyA','KeyD','ShiftLeft','Space'])G.keys[k]=false;G.mouse.l=false}
// the headset taking the screen must not pause the game
addEventListener('blur',e=>{if(S||G.xrStarting){e.stopImmediatePropagation&&e.stopImmediatePropagation()}},true);

function panel(w,h,W,H){const c=document.createElement('canvas');c.width=W;c.height=H;const t=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));m.renderOrder=20;m.userData.c=c;m.userData.t=t;return m}
function setup(){const R=G.R;if(!rig){rig=new THREE.Group();xc=new THREE.PerspectiveCamera(70,1,.03,2000);rig.add(xc);
    for(const i of[0,1]){const c=R.xr.getController(i),g=R.xr.getControllerGrip(i);rig.add(c,g);c.addEventListener('connected',e=>{const h=e.data&&e.data.handedness;if(h){ctl[h]={ray:c,grip:g,src:e.data}}});c.addEventListener('disconnected',()=>{for(const k in ctl)if(ctl[k].ray===c)delete ctl[k]})}
    wrist=panel(.17,.13,512,392);msg=panel(.9,.25,1024,280);msg.visible=false;help=panel(1.15,.73,1400,900);help.visible=false;for(const m of[msg,help]){m.userData.pop=1;m.material.opacity=0}}
  for(const m of[msg,help])if(m.parent!==G.scene)G.scene.add(m);
  if(rig.parent!==G.scene)G.scene.add(rig)}

/* ---------------- messages and the wrist panel ---------------- */
function draw(m,lines,big){const c=m.userData.c,x=c.getContext('2d');if(!x)return;x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(12,13,11,.78)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#ece6d6';
  lines.forEach((l,i)=>{x.font=(i===0?'bold ':'')+(i===0?big:big*.62)+'px system-ui,sans-serif';const words=String(l).split(' ');let line='',y=i===0?big*1.1:big*1.1+i*big*.75;for(const w of words){if(x.measureText(line+w).width>c.width-30){x.fillText(line,16,y);line='';y+=big*.7}line+=w+' '}x.fillText(line,16,y)});m.userData.t.needsUpdate=true}
/* popups in the headset: they float in the world in front of you, a little below your eyes so they don't cover your aim, and
   glide back in front of you when you turn away. They come one after another (the same message twice just stays longer),
   fade in and out, and never stick to your face. */
const MQ=[];let cur=null;
const _bn=G.banner;G.banner=function(a,b){const r=_bn.apply(this,arguments);try{if(on()&&msg){const t=a?[a,b||'']:[b||''],k=t.join('|');if(!k.replace('|','').trim())return r;
    if(cur&&cur.k===k){cur.left=Math.max(cur.left,2.5);return r}if(MQ.some(m=>m.k===k))return r;MQ.push({t,k,left:Math.min(6,2.6+k.length*.035)});while(MQ.length>3)MQ.shift();
    if(cur&&cur.left>1.2&&MQ.length>1)cur.left=1.2}}catch(e){}return r};
const _ph=new V3(),_hf=new V3();
function follow(m,dist,dy,dt,snap){xc.updateMatrixWorld(true);xc.getWorldPosition(_ph);xc.getWorldDirection(_hf);_hf.y=0;if(_hf.lengthSq()<1e-4)_hf.set(0,0,-1);_hf.normalize();
  const tgt=_ph.clone().addScaledVector(_hf,dist);tgt.y=_ph.y+dy;
  if(snap||!m.userData.fol){m.position.copy(tgt);m.userData.fol=1}else{const to=m.position.clone().sub(_ph);to.y=0;const ang=to.lengthSq()>1e-4?to.normalize().angleTo(_hf):PI;
    if(ang>.5)m.userData.mv=1;if(m.userData.mv){m.position.lerp(tgt,Math.min(1,dt*4.5));if(m.position.distanceTo(tgt)<.03)m.userData.mv=0}else m.position.y+=(tgt.y-m.position.y)*Math.min(1,dt*3)}
  m.lookAt(_ph)}
function fade(m,want,dt){const o=m.material.opacity+(want?1:-1)*dt/.22;m.material.opacity=Math.max(0,Math.min(1,o));m.visible=m.material.opacity>.01}
function popups(dt){if(!msg||!xc)return;
  if(!cur&&MQ.length){cur=MQ.shift();draw(msg,cur.t,64);msg.userData.k=cur.k;if(!msg.visible)follow(msg,1.4,-.32,dt,true)}
  if(cur){cur.left-=dt;if(cur.left<=0&&msg.material.opacity<=.01)cur=null}
  fade(msg,!!cur&&cur.left>0,dt);if(msg.visible)follow(msg,1.4,help.visible?-.52:-.32,dt);
  fade(help,helpT>0,dt);if(help.visible)follow(help,1.5,-.02,dt)}
// the controls card: two controllers, what each button does
const CTRL={L:[['Stick','walk where you look · click: run'],['Grip / trigger','grab: belt, bolt, walls'],['X','use · open · get in'],['Y','dress your wound']],
  R:[['Trigger','fire'],['Stick','turn · up: jump · down: crouch'],['A','reload (for you)'],['B','throw a grenade'],['Grip','draw a weapon (below)']]};
function drawHelp(){const c=help.userData.c,x=c.getContext('2d');if(!x)return;x.clearRect(0,0,1400,900);x.fillStyle='rgba(14,15,12,.9)';x.fillRect(0,0,1400,900);x.strokeStyle='#ffd23a';x.lineWidth=6;x.strokeRect(3,3,1394,894);
  x.fillStyle='#ffd23a';x.font='bold 46px system-ui,sans-serif';x.fillText('CONTROLS',40,70);x.fillStyle='#bfb8a4';x.font='28px system-ui,sans-serif';x.fillText('Look at the watch on your left wrist: your stats and controls come up over it.',300,68);
  const col=(t,L,X)=>{x.fillStyle='#fff';x.font='bold 36px system-ui,sans-serif';x.fillText(t,X,140);let y=200;for(const[k,v]of L){x.fillStyle='#ffd23a';x.font='bold 32px system-ui,sans-serif';x.fillText(k,X,y);x.fillStyle='#e8e2d0';x.font='30px system-ui,sans-serif';x.fillText(v,X+230,y);y+=62}};
  col('LEFT HAND',CTRL.L,40);col('RIGHT HAND',CTRL.R,720);
  x.fillStyle='#e8e2d0';x.font='27px system-ui,sans-serif';const tips=['Reload by hand: take a magazine from your belt with your left hand and push it into the gun where it glows.','Hold the fore-end with your left hand to aim steadier. Swing the rifle, or punch, to hit a man close by.','Draw with the right grip: rifle over your right shoulder, pistol at your right hip, knife on your left strap. Bring it back there and squeeze to put it away.','Get in by taking hold of a door, the hull, a gun\'s handles or the saddle. Then drive with the wheel or the levers, aim by the handles, ride with the reins.','In a vehicle: right trigger is the throttle, left trigger the brake (hold it to back up), A fires and B fires the second gun. Turn with the right stick or your body; squat and spring up to jump.'];
  let y=500;for(const t of tips){y=wrapT(x,'•  '+t,40,y,1320,32)+46}help.userData.t.needsUpdate=true}
function wrapT(x,t,X,Y,W,lh){let line='';for(const w of String(t).split(' ')){if(x.measureText(line+w).width>W&&line){x.fillText(line,X,Y);line='';Y+=lh}line+=w+' '}x.fillText(line,X,Y);return Y}
let wT=0;function wristTick(dt){if(helpT>0)helpT-=dt;try{popups(dt)}catch(e){}wT-=dt;if(wT>0||!wrist)return;wT=.25;const g=ctl.left&&ctl.left.grip;if(!g)return;if(G.vrWatch){wrist.visible=false;return}if(wrist.parent!==g){g.add(wrist);wrist.position.set(0,.03,.07);wrist.rotation.set(-PI/2.4,0,0)}
  const c=wrist.userData.c,x=c.getContext('2d');if(!x)return;x.clearRect(0,0,512,392);x.fillStyle='rgba(12,13,11,.82)';x.fillRect(0,0,512,392);
  x.fillStyle='#ece6d6';x.font='bold 40px system-ui,sans-serif';x.fillText((P.mag!=null?P.mag:'')+(P.res!=null?' / '+P.res:''),18,48);x.font='26px system-ui,sans-serif';x.fillStyle='#bfb8a4';x.fillText((G.pgunName||'')+(P.fm?'  ·  '+P.fm:''),18,82);
  const hp=Math.max(0,Math.min(100,P.hp|0));x.fillStyle='rgba(255,255,255,.15)';x.fillRect(18,98,476,14);x.fillStyle=hp>50?'#7bbf5a':hp>25?'#e0b040':'#d8452f';x.fillRect(18,98,476*hp/100,14);
  let y=142;const pr=(G.prompt||'').replace(/Press E( to)?/i,'X:');if(pr){x.fillStyle='#ffd23a';x.font='bold 26px system-ui,sans-serif';x.fillText(pr.slice(0,34),18,y);y+=34}
  if(P.bleed>0){x.fillStyle='#ff7a5a';x.font='bold 26px system-ui,sans-serif';x.fillText('Bleeding: press Y',18,y);y+=34}
  x.fillStyle='#8f8a7a';x.font='22px system-ui,sans-serif';for(const l of['Trigger fire · A reload · B grenade','X use · Y dress wound','Left grip: grab (belt, bolt, walls)','R stick: turn · jump · crouch'])if(y<380){x.fillText(l,18,Math.max(y,262));y=Math.max(y,262)+30}
  wrist.userData.t.needsUpdate=true}

/* ---------------- the controllers ---------------- */
const V=new V3(),Q=new THREE.Quaternion(),_hp=new V3();
function pads(){const out={};if(!S)return out;for(const s of S.inputSources){if(s.gamepad&&s.handedness)out[s.handedness]=s.gamepad}return out}
function edge(k,v){const w=prev[k];prev[k]=v;return v&&!w}
const dzn=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;
let sprintOn=false,hs=0,physCr=false,lastHL=null;
function input(dt){const pd=pads(),L=pd.left,Rr=pd.right,K=G.keys;
  const ax=g=>g?[g.axes[2]||0,g.axes[3]||0]:[0,0],bt=(g,i)=>!!(g&&g.buttons[i]&&g.buttons[i].pressed);
  const [lx,ly]=ax(L),[rx,ry]=ax(Rr);
  // walking: the left stick, the way you are looking (not the way the rifle points); click it to run until you stop
  xc.updateMatrixWorld(true);xc.getWorldDirection(V);const hy=Math.atan2(-V.x,-V.z),mx=dzn(lx),mz=dzn(ly);
  K.KeyW=K.KeyS=K.KeyA=K.KeyD=false;G.vrMove={x:mx,z:mz,yaw:hy};
  if(edge('ls',bt(L,3)))sprintOn=!sprintOn;if(Math.hypot(mx,mz)<.3||mz>.2)sprintOn=false;K.ShiftLeft=sprintOn;
  // turning: smooth with the right stick (or in steps, if you chose that in Settings)
  // turning: you turn yourself, for real (the stick doesn't turn you), unless you chose stick turning in Settings
  const tm=(G.set&&G.set.vrTurn)||'snap';if(tm==='snap'){if(Math.abs(rx)>.7&&turnArm){turnArm=false;yaw0-=Math.sign(rx)*PI/6}else if(Math.abs(rx)<.3)turnArm=true}
  else if(tm==='smooth'&&Math.abs(rx)>.2)yaw0-=dzn(rx)*dt*2.6;
  // up on the right stick: jump; down: crouch (hold to lie down). Or really crouch: your soldier gets down with you
  K.Space=false;const stk=!!(G.vrRide&&G.vrRide.stickBusy&&G.vrRide.stickBusy());if(stk){jumpArm=false;crArm=false}
  if(stk);else if(ry<-.7&&jumpArm&&(Math.abs(rx)<.6||!tm||tm==='body')){jumpArm=false;K.Space=true}else if(ry>-.3)jumpArm=true;
  if(stk);else if(ry>.7&&(Math.abs(rx)<.6||!tm||tm==='body')){if(crArm){crArm=false;crT=0;G.playerAction('crouch')}else{crT+=dt;if(crT>.4&&P.stance===1){G.playerAction('prone');crT=-99}}}else if(ry<.3)crArm=true;
  {const h=xc.position.y;if(h>hs)hs=h;else hs=Math.max(h,hs-dt*.004);if(hs>1.1){if(!physCr&&h<hs*.7&&P.stance===0){physCr=true;P.stance=1}else if(physCr&&h>hs*.8){physCr=false;if(P.stance===1)P.stance=0}}}
  // squat jump, as in the playground: crouch right down, then spring up quickly and your soldier jumps, higher the faster you rise
  {const h=xc.position.y;if(lastH!=null&&dt>0){const v=(h-lastH)/dt;hvy+=(v-hvy)*Math.min(1,dt*30)}lastH=h;sqCool=Math.max(0,sqCool-dt);
    if(hs>1.1){if(h<hs*.8)sqT+=dt;else if(h>hs*.95)sqT=Math.max(0,sqT-dt*3);
      if(sqT>.12&&hvy>1.15&&h>hs*.82&&!sqCool&&!P.ride&&!P.swim&&P.alive&&!(G.vrHands&&G.vrHands.climbing&&G.vrHands.climbing())){K.Space=true;sqJ=Math.min(1.3,Math.max(.85,hvy/1.6));sqT=0;sqCool=.6;if(P.stance===1&&physCr){physCr=false;P.stance=0}}}}
  // stepping about your room moves you in the battle too (walls stop you)
  {const hl=new V3(xc.position.x,0,xc.position.z);if(lastHL){const d=hl.clone().sub(lastHL).applyAxisAngle(new V3(0,1,0),yaw0);const n=d.length();
      if(n>1e-4&&n<.5&&!P.ride&&P.alive){const nx=P.x+d.x,nz=P.z+d.z;if(!(G.blocked&&G.blocked(nx,nz,.22,true))){P.x=nx;P.z=nz}}}lastHL=hl}
  if(helpT>0&&helpT<12&&(bt(Rr,4)||bt(Rr,5)||bt(L,4)||bt(L,5)))helpT=0;
  const tr=bt(Rr,0);if(edge('rt',tr))G.mouse.pressed=true;G.mouse.l=tr||!!(G.drill&&G.drill.on()&&(bt(L,1)||bt(Rr,1)));G.mouse.r=false;
  const dr=!!(G.drill&&G.drill.on());if(dr){edge('A',bt(Rr,4));edge('X',bt(L,4))}
  // A reload · B grenade · right stick click fire mode · X use · Y patch yourself up
  const inVeh=!!(P.ride&&P.ride.type!=='emp');if(inVeh){edge('A',bt(Rr,4));edge('B',bt(Rr,5))}
  if(!inVeh&&edge('A',bt(Rr,4))&&P.state!=='cycle'){if(G.vrHands&&G.vrHands.autoReload)G.vrHands.autoReload();else G.playerAction('reload')}
  if(!inVeh&&edge('B',bt(Rr,5)))G.playerAction('grenade');if(edge('rs',bt(Rr,3))){if(!(inVeh&&G.vrRide&&G.vrRide.hatch&&G.vrRide.hatch()))G.playerAction('fmode')}
  if(edge('Y',bt(L,5)))G.playerAction('bandage');
  if(edge('X',bt(L,4))){if(!(G.interact&&G.interact())&&G.battle&&G.battle.camp&&window.NML&&NML.moveUp)NML.moveUp()}
  // the rifle points where your right hand points
  const c=ctl.right&&ctl.right.ray;if(c){c.updateMatrixWorld(true);c.getWorldQuaternion(Q);V.set(0,0,-1).applyQuaternion(Q);let two=false;try{two=!!(G.vrHands&&G.vrHands.aimDir(V))}catch(e){}try{G.vrRide&&G.vrRide.weigh(V,two,dt)}catch(e){}P.yaw=Math.atan2(-V.x,-V.z);P.pitch=Math.asin(Math.max(-1,Math.min(1,V.y)));
    // a rifle held in two hands, or brought up to your eye, shoots straighter
    G.vrSpread=two?.35:.6}
  // driving, gunning, riding with your hands (vrride.js)
  try{G.vrRide&&G.vrRide.input(dt,pd,ctl,K)}catch(e){if(!G._vrRiErr){G._vrRiErr=1;console.error('vr ride',e)}}}
// put the rifle in your right hand: the game draws it at the camera, so move the camera so the grip lands on the controller
// the game's own arms show while one of its animations plays (a reload you asked your soldier to do, a grenade, a camp job);
// the rest of the time your body's arms reach for your real hands and the gun alone sits in your right hand
function toHand(){const gp=G.pgunP&&G.pgunP(),g=ctl.right&&ctl.right.grip;if(!gp||!g||!G.vm)return;
  const anim=G.vrAnimMode?G.vrAnimMode():true;G.vm.children.forEach(c=>{if(c.userData.P)return;if(anim){if(c.userData._vrHid){c.visible=true;delete c.userData._vrHid}}else if(c.visible){c.visible=false;c.userData._vrHid=1}});
  // a job with the hands (eating, dressing, washing, a map): it plays in front of your eyes, as on the screen
  if(G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy()){xc.updateMatrixWorld(true);xc.getWorldPosition(_hp);xc.getWorldQuaternion(Q);G.cam.position.copy(_hp);G.cam.quaternion.copy(Q);G.cam.updateMatrixWorld(true);return}
  const a=gp.grip||gp.fore;if(!a)return;G.cam.updateMatrixWorld(true);const gw=a.getWorldPosition(new V3()),hw=g.getWorldPosition(new V3());G.cam.position.add(hw.sub(gw));G.cam.updateMatrixWorld(true)}

const _up=G.updatePlayer;G.updatePlayer=function(dt){if(!on())return _up.apply(this,arguments);try{input(dt)}catch(e){if(!G._vrInErr){G._vrInErr=1;console.error('vr input',e)}}const r=_up.apply(this,arguments);if(sqJ){if(P.vy>3)P.vy*=sqJ;sqJ=0}try{place();toHand();try{G.vrHands&&G.vrHands.tick(dt)}catch(e){console.error(e)}wristTick(dt);}catch(e){}return r};
// your soldier stands where your head is: the play space is laid round him so that turning turns you about your own head
function place(){if(!rig)return;if(G.vrRide&&G.vrRide.place&&G.vrRide.place(rig,xc))return;const o=xc?new V3(xc.position.x,0,xc.position.z).applyAxisAngle(new V3(0,1,0),yaw0):new V3();rig.position.set(P.x-o.x,(P.y!=null?P.y:0),P.z-o.z);rig.rotation.set(0,yaw0,0);rig.updateMatrixWorld(true)}
// the menus are the game's own: you choose in the Quest browser's window exactly as on a computer, and the headset comes on
// when the battle (or the camp morning) starts; at the end it hands back to the window for the results and the next choice
document.addEventListener('click',e=>{try{const t=e.target&&e.target.closest&&e.target.closest('#go');if(t&&G.vrWant&&G.device&&G.device.xr&&!S)start()}catch(x){}},true);
const _lk=G.look;G.look=function(){if(on())return;return _lk.apply(this,arguments)};
const _rd=G.render;G.render=function(){if(!on())return _rd.apply(this,arguments);
  try{if(G.vrMenu&&G.vrMenuTick){G.vrMenuTick(rig,xc,ctl)}else{place();const st=window.NML&&NML.state&&NML.state();if(st==='end'||st==='menu'){endT+=1/72;if(endT>1.2){endT=0;S&&S.end()}}else if(st==='brief'){endT+=1/72;if(endT>1.5){endT=0;const b=document.getElementById('go');b&&b.onclick&&b.onclick()}}else endT=0}
    G.R.render(G.scene,xc)}catch(e){console.error(e)}};
G.vr={start,stop,on,ctl:()=>ctl,cam:()=>xc,end:()=>{S&&S.end()},session:()=>S,resetYaw:()=>{yaw0=P.yaw},setYaw0:y=>{yaw0=y;lastHL=null}};
})();
