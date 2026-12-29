/* No Man's Land — a VR headset simulated in the browser. It stands in for a Meta Quest: the game sees a headset and two
   Touch controllers and runs its real VR mode (your hands, the watch, holstering, the vehicle interiors, the in-headset
   menus), while you play it with the mouse and keyboard and watch it the way the headset shows it, one picture per eye
   through two round lenses. It only switches on when the page sets window.NML_VRSIM or the address ends in #vrsim.

   Your body
     mouse            turn your head (click the picture first to capture the mouse; Esc lets it go)
     C or Ctrl        squat for real (squat, then let go quickly to jump, as in the headset)
     hold Q + mouse   move your right hand; the wheel moves it nearer or further.  hold Z + mouse: your left hand
     Backspace        hands back to where they rest
   Buttons (as on the controllers)
     left click       right trigger (fire; in a vehicle, throttle)   right click   left trigger (in a vehicle, brake)
     F                right grip (draw, put away, grab)              G             left grip (grab: belt, bolt, fore-end, walls)
     R                A (reload; in a vehicle, fire)                 B             B (grenade; in a vehicle, second gun)
     X                X (use, open, get in)                          Y             Y (dress your wound)
     WASD             left stick (walk) · Shift: left stick click (run)
     arrows / Space   right stick (left / right turn, up or Space jump, down crouch) · H: right stick click (hatch)
   Reaching (the hand goes there and takes hold while you hold the key)
     1 over your right shoulder (rifle)   2 right hip (pistol)   3 left strap (knife)   4 belt (magazine)   T look at your watch
   View
     P one eye full screen / both eyes     ? this list
*/
(function(){
const want=()=>!!window.NML_VRSIM||/^#vrsim$/i.test(location.hash);
if(!want())return;
// ---------------- the pretend headset and controllers, in place before the game asks whether VR is there ----------------
const mkPad=()=>({axes:[0,0,0,0],buttons:Array.from({length:7},()=>({pressed:false,touched:false,value:0})),hapticActuators:[{pulse(){return Promise.resolve(true)}}],mapping:'xr-standard'});
const pads={left:mkPad(),right:mkPad()};
const L={end:[]};
const sess={inputSources:[{handedness:'left',gamepad:pads.left,targetRayMode:'tracked-pointer'},{handedness:'right',gamepad:pads.right,targetRayMode:'tracked-pointer'}],
  supportedFrameRates:new Float32Array([72,90]),frameRate:72,updateTargetFrameRate(r){this.frameRate=r;return Promise.resolve()},
  addEventListener(t,f){(L[t]||(L[t]=[])).push(f)},removeEventListener(t,f){if(L[t])L[t]=L[t].filter(x=>x!==f)},
  end(){simOn=false;R_xr&&(R_xr.isPresenting=false);for(const f of L.end.splice(0))try{f({})}catch(e){console.error(e)}overlay(false);return Promise.resolve()}};
const fakeXR={isSessionSupported:async()=>true,requestSession:async()=>{L.end=[];return sess},addEventListener(){},removeEventListener(){}};
try{if(window.XRSystem){XRSystem.prototype.isSessionSupported=fakeXR.isSessionSupported;XRSystem.prototype.requestSession=fakeXR.requestSession}
  if(!navigator.xr)Object.defineProperty(navigator,'xr',{configurable:true,value:fakeXR})}catch(e){try{Object.defineProperty(navigator,'xr',{configurable:true,value:fakeXR})}catch(x){}}

const CNT={st:0,other:0};let simOn=false,R_xr=null,loopFn=null,raf=0,G=null,T=null;
const ctrls=[],grips=[];
function patchRenderer(){G=window.NMLG;T=window.THREE;if(!G||!G.R||G.R.__sim)return false;const R=G.R;R.__sim=1;
  for(let i=0;i<2;i++){ctrls.push(new T.Group());grips.push(new T.Group())}
  R_xr={enabled:false,isPresenting:false,setReferenceSpaceType(){},setFramebufferScaleFactor(){},setFoveation(){},getFoveation(){return 1},
    async setSession(s){this.isPresenting=true;simOn=true;setTimeout(connect,0);overlay(true)},getSession(){return simOn?sess:null},
    getController:i=>ctrls[i],getControllerGrip:i=>grips[i],getHand:i=>new T.Group(),getCamera:c=>c,addEventListener(){},removeEventListener(){}};
  R.xr=R_xr;
  R.setAnimationLoop=f=>{loopFn=f;cancelAnimationFrame(raf);if(f){const step=t=>{raf=requestAnimationFrame(step);try{tickSim(t);loopFn&&loopFn(t)}catch(e){console.error(e)}};raf=requestAnimationFrame(step)}};
  // the headset's picture: one view per eye, 64 mm apart, side by side, each through a round lens
  const rr=R.render.bind(R);R.render=function(scene,cam){const xc=G.vr&&G.vr.cam&&G.vr.cam();if(!simOn||cam!==xc){CNT.other++;return rr(scene,cam)}CNT.st++;return stereo(rr,scene,cam)};
  return true}
function connect(){ctrls.forEach((c,i)=>c.dispatchEvent({type:'connected',data:{handedness:i?'right':'left',gamepad:pads[i?'right':'left'],targetRayMode:'tracked-pointer'}}))}
let eyeL=null,eyeR=null,mono=false;
function stereo(rr,scene,cam){const R=G.R,c=R.domElement,w=c.width,h=c.height,pr=R.getPixelRatio(),W=w/pr,H=h/pr;
  cam.updateMatrixWorld(true);
  if(mono){cam.aspect=W/H;cam.fov=82;cam.updateProjectionMatrix();R.setScissorTest(false);R.setViewport(0,0,W,H);return rr(scene,cam)}
  if(!eyeL){eyeL=new T.PerspectiveCamera();eyeR=new T.PerspectiveCamera()}
  const sm=R.shadowMap,au=sm.autoUpdate;R.setScissorTest(true);
  [[eyeL,-1],[eyeR,1]].forEach(([e,s],k)=>{e.near=cam.near;e.far=cam.far;e.fov=96;e.aspect=(W/2)/H;e.updateProjectionMatrix();
    e.matrixWorld.copy(cam.matrixWorld).multiply(new T.Matrix4().makeTranslation(s*.032,0,0));
    e.matrixWorld.decompose(e.position,e.quaternion,e.scale);e.updateMatrixWorld(true);
    R.setViewport(k*W/2,0,W/2,H);R.setScissor(k*W/2,0,W/2,H);if(k===1)sm.autoUpdate=false;rr(scene,e)});
  sm.autoUpdate=au;R.setScissorTest(false);R.setViewport(0,0,W,H)}

// ---------------- your head and hands ----------------
const K={},M={l:false,r:false};let yaw=0,pitch=-.08,squat=0,sqT=0,hoff={l:{x:0,y:0,z:0},r:{x:0,y:0,z:0}},reach=null,reachT=0,locked=false;
const REST={r:[.17,-.24,-.36],l:[-.19,-.36,-.3]};
// where the reaching keys take a hand, in your body's frame (x right, y up, z back from your eyes)
const REACH={Digit1:['r',[.18,-.02,.16],'grip'],Digit2:['r',[.28,-.74,-.02],'grip'],Digit3:['r',[-.14,-.36,-.12],'grip'],Digit4:['l',[-.06,-.6,-.17],'grip'],KeyT:['l',[-.04,-.2,-.3],'watch']};
function v3(a){return new T.Vector3(a[0],a[1],a[2])}
function tickSim(t){const xc=G.vr&&G.vr.cam&&G.vr.cam();if(!xc||!simOn)return;const dt=1/72;
  // head: standing height, a real squat, the look from the mouse
  const sq=K.KeyC||K.ControlLeft||K.ControlRight?1:0;squat+=(sq-squat)*Math.min(1,dt*(sq?7:16));
  xc.position.set(0,1.65-.48*squat,0);xc.rotation.set(pitch,yaw,0,'YXZ');xc.updateMatrixWorld(true);
  const qh=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')),qb=new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0,'YXZ')),head=xc.position.clone();
  // hands: they rest where they would holding a gun up, and follow your aim; the reaching keys take one somewhere
  for(const[h,i]of[['l',0],['r',1]]){let p,q;
    if(reach&&reach.h===h){const k=Math.min(1,reachT/.22),rp=v3(reach.p).applyQuaternion(qb).add(head),base=v3(REST[h]).add(new T.Vector3(hoff[h].x,hoff[h].y,hoff[h].z)).applyQuaternion(qh).add(head);p=base.lerp(rp,k*k*(3-2*k));
      if(reach.kind==='watch'){// the back of the wrist (where the watch is) turned to your eyes
        const to=head.clone().sub(p).normalize();q=new T.Quaternion().setFromUnitVectors(new T.Vector3(-1,0,0),to)}else q=qb.clone()}
    else{p=v3(REST[h]).add(new T.Vector3(hoff[h].x,hoff[h].y,hoff[h].z)).applyQuaternion(qh).add(head);q=qh.clone();if(h==='l')q.multiply(new T.Quaternion().setFromEuler(new T.Euler(.1,.15,0)))}
    for(const o of[ctrls[i],grips[i]]){o.position.copy(p);o.quaternion.copy(q);o.updateMatrixWorld(true)}}
  if(reach){reachT+=dt;const P=pads[reach.h==='l'?'left':'right'];if(reach.kind==='grip'){const g=reachT>.26;P.buttons[1].pressed=g||!!K[reach.h==='l'?'KeyG':'KeyF'];P.buttons[1].value=P.buttons[1].pressed?1:0}}
  pads.left.axes[2]=(K.KeyD?1:0)-(K.KeyA?1:0);pads.left.axes[3]=(K.KeyS?1:0)-(K.KeyW?1:0);
  pads.right.axes[2]=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);pads.right.axes[3]=(K.ArrowDown?1:0)-(K.ArrowUp||K.Space?1:0);
  const set=(p,i,on,val)=>{const b=p.buttons[i];b.pressed=!!on;b.value=val!=null?val:on?1:0;b.touched=b.pressed||b.touched&&i===0};
  set(pads.right,0,M.l);set(pads.left,0,M.r);
  if(!reach||reach.h!=='r')set(pads.right,1,K.KeyF);if(!reach||reach.h!=='l')set(pads.left,1,K.KeyG);
  set(pads.right,4,K.KeyR);set(pads.right,5,K.KeyB);set(pads.left,4,K.KeyX);set(pads.left,5,K.KeyY);set(pads.left,3,K.ShiftLeft||K.ShiftRight);set(pads.right,3,K.KeyH);
  // the thumbs rest on the stick or the buttons when you're pressing anything there, so the fingers show it
  pads.right.buttons[3].touched=!!(K.KeyR||K.KeyB||K.ArrowLeft||K.ArrowRight||K.ArrowUp||K.ArrowDown);pads.left.buttons[3].touched=!!(K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.KeyX||K.KeyY);
  pads.right.buttons[0].touched=true;
  drawPads()}

// ---------------- the keyboard and mouse ----------------
const typing=e=>{const t=e.target;return t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT')};
addEventListener('keydown',e=>{if(!simOn||typing(e))return;if(e.code==='Escape')return;K[e.code]=true;
  if(REACH[e.code]&&!e.repeat){const[h,p,kind]=REACH[e.code];reach={h,p,kind,key:e.code};reachT=0}
  if(e.code==='Backspace'){hoff={l:{x:0,y:0,z:0},r:{x:0,y:0,z:0}}}
  if(e.code==='KeyP'&&!e.repeat){mono=!mono;lensCss()}
  if((e.key==='?'||e.code==='Slash')&&!e.repeat)help.classList.toggle('on');
  e.stopImmediatePropagation();e.preventDefault()},true);
addEventListener('keyup',e=>{if(!simOn)return;K[e.code]=false;if(reach&&reach.key===e.code){const P=pads[reach.h==='l'?'left':'right'];P.buttons[1].pressed=false;P.buttons[1].value=0;reach=null}e.stopImmediatePropagation()},true);
addEventListener('blur',()=>{for(const k in K)K[k]=false;M.l=M.r=false});
addEventListener('mousemove',e=>{if(!simOn||!(locked||freeLook))return;const dx=e.movementX||0,dy=e.movementY||0,k=.0024;
  if(K.KeyQ||K.KeyZ){const H=hoff[K.KeyQ?'r':'l'];H.x=Math.max(-.6,Math.min(.6,H.x+dx*.0012));H.y=Math.max(-.7,Math.min(.6,H.y-dy*.0012));return}
  yaw-=dx*k;pitch=Math.max(-1.45,Math.min(1.45,pitch-dy*k))},true);
addEventListener('wheel',e=>{if(!simOn)return;const h=K.KeyZ?'l':'r';hoff[h].z=Math.max(-.35,Math.min(.45,hoff[h].z+Math.sign(e.deltaY)*.03));e.preventDefault()},{passive:false,capture:true});
const inPic=e=>{const t=e.target;if(!t||!t.closest)return true;return !t.closest('#vrsimhelp,button,input,select,textarea,a,label,.panel,#title,#menu,#pause,.ov,#brief')};let freeLook=false;
addEventListener('mousedown',e=>{if(!simOn||!inPic(e))return;if(!locked&&!freeLook){try{const p=G.R.domElement.requestPointerLock();p&&p.catch&&p.catch(()=>{freeLook=true;hint.style.display='none'})}catch(x){freeLook=true}return}
  if(e.button===0)M.l=true;if(e.button===2)M.r=true;e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('mouseup',e=>{if(e.button===0)M.l=false;if(e.button===2)M.r=false},true);
addEventListener('contextmenu',e=>{if(simOn)e.preventDefault()},true);
document.addEventListener('pointerlockerror',()=>{freeLook=true;hint.style.display='none'});document.addEventListener('pointerlockchange',e=>{if(simOn)e.stopImmediatePropagation();locked=!!document.pointerLockElement;hint.style.display=simOn&&!locked?'block':'none'});

// ---------------- what you see round the picture: the lenses, the two controllers, the key list ----------------
const css=`#vrsimlens{position:fixed;inset:0;pointer-events:none;z-index:40;display:none}
#vrsimlens .eye{position:absolute;top:0;bottom:0;width:50%;background:radial-gradient(ellipse 47% 62% at 50% 50%,transparent 70%,rgba(0,0,0,.55) 86%,#000 100%)}
#vrsimlens .eye.l{left:0}#vrsimlens .eye.r{right:0}#vrsimlens .nose{position:absolute;left:50%;top:0;bottom:0;width:6px;margin-left:-3px;background:#000}
#vrsimlens.mono .eye{width:100%;background:radial-gradient(ellipse 60% 70% at 50% 50%,transparent 75%,rgba(0,0,0,.45) 100%)}#vrsimlens.mono .eye.r,#vrsimlens.mono .nose{display:none}
#vrsimpads{position:fixed;left:0;right:0;bottom:10px;display:none;justify-content:space-between;padding:0 16px;z-index:41;pointer-events:none}
#vrsimpads canvas{width:170px;height:120px}
#vrsimhint{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);z-index:42;display:none;background:rgba(10,12,12,.82);color:#e8f8ff;border:1px solid #35e8ff;border-radius:10px;padding:16px 22px;font:16px/1.45 system-ui,sans-serif;text-align:center;pointer-events:none}
#vrsimhint b{color:#35e8ff}
#vrsimhelp{position:fixed;right:16px;top:16px;z-index:42;display:none;max-width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 160px);overflow:auto;background:rgba(6,16,20,.9);color:#e8f8ff;border:1px solid #35e8ff;border-radius:10px;padding:14px 18px;font:14px/1.5 system-ui,sans-serif}
#vrsimhelp.on{display:block}#vrsimhelp h3{margin:.2em 0 .4em;color:#35e8ff;font-size:15px}#vrsimhelp td{padding:2px 10px 2px 0;vertical-align:top}#vrsimhelp td:first-child{color:#35e8ff;white-space:nowrap;font-weight:600}
#vrsimbadge{position:fixed;left:16px;top:14px;z-index:42;display:none;background:rgba(6,16,20,.85);color:#bff6ff;border:1px solid #35e8ff;border-radius:999px;padding:6px 14px;font:600 13px/1 system-ui,sans-serif}`;
const st=document.createElement('style');st.textContent=css;
const lens=document.createElement('div');lens.id='vrsimlens';lens.innerHTML='<div class="eye l"></div><div class="eye r"></div><div class="nose"></div>';
const padsEl=document.createElement('div');padsEl.id='vrsimpads';const cvL=document.createElement('canvas'),cvR=document.createElement('canvas');cvL.width=cvR.width=340;cvL.height=cvR.height=240;padsEl.append(cvL,cvR);
const hint=document.createElement('div');hint.id='vrsimhint';hint.innerHTML='<b>Click the picture</b> to put the headset on<br>Mouse: look · WASD: walk · left click: trigger · <b>?</b> all the controls';
const help=document.createElement('div');help.id='vrsimhelp';
const badge=document.createElement('div');badge.id='vrsimbadge';badge.textContent='Simulated headset · ? for controls';
const rows=[['Look','mouse (click the picture first; Esc lets the mouse go)'],['Walk','W A S D · Shift runs'],['Turn','← → (steps) or just look'],['Jump · crouch','Space or ↑ · ↓ · C squats for real'],
  ['Right trigger','left click: fire · in a vehicle, throttle'],['Left trigger','right click: in a vehicle, brake · hold to reverse'],['Right grip','F: draw, put away, grab'],['Left grip','G: grab belt, bolt, fore-end, walls'],
  ['A','R: reload · in a vehicle, fire'],['B','B: grenade · in a vehicle, second gun'],['X','X: use, open, get in'],['Y','Y: dress your wound'],['Right stick click','H: hatch (tanks) · fire mode'],
  ['Right hand','hold Q and move the mouse · wheel: nearer, further'],['Left hand','hold Z and move the mouse'],['Hands back','Backspace'],
  ['Reach','1 shoulder (rifle) · 2 hip (pistol) · 3 strap (knife) · 4 belt (magazine)'],['Watch','T: raise your wrist and look at it'],['View','P: one eye or both']];
help.innerHTML='<h3>Simulated headset: controls</h3><table>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table>';
function mount(){if(lens.parentNode)return;document.head.appendChild(st);document.body.append(lens,padsEl,hint,help,badge)}
function lensCss(){lens.classList.toggle('mono',mono)}
// the screen game's own read-outs (banners, compass, ammo, hints) are not in a headset: hide them while it's on
function screenHud(on){const keep=new Set();let e=G&&G.R&&G.R.domElement;while(e&&e!==document.body){keep.add(e);e=e.parentElement}for(const k of[lens,padsEl,hint,help,badge])keep.add(k);
  for(const c of Array.from(document.body.children)){if(c.tagName==='SCRIPT'||c.tagName==='STYLE')continue;if(on){if(!keep.has(c)&&!c.dataset.vrsimHid){c.dataset.vrsimHid=c.style.visibility||'-';c.style.visibility='hidden'}}else if(c.dataset.vrsimHid){c.style.visibility=c.dataset.vrsimHid==='-'?'':c.dataset.vrsimHid;delete c.dataset.vrsimHid}}}
let hudT=0;setInterval(()=>{if(simOn)screenHud(true)},700);
function overlay(on){mount();screenHud(on);for(const e of[lens,badge])e.style.display=on?'block':'none';padsEl.style.display=on?'flex':'none';hint.style.display=on&&!locked?'block':'none';if(!on){help.classList.remove('on');try{document.exitPointerLock()}catch(e){}}}
// the two Touch controllers, drawn with what's pressed lit up
function drawPad(cv,P,side){const x=cv.getContext('2d');if(!x)return;x.clearRect(0,0,340,240);const L=side==='l',cx=170,cy=120,acc='#35e8ff',off='rgba(232,248,255,.22)';
  x.fillStyle='rgba(6,16,20,.72)';x.strokeStyle='rgba(53,232,255,.6)';x.lineWidth=2;x.beginPath();x.ellipse(cx,cy+6,118,92,0,0,7);x.fill();x.stroke();
  x.font='600 18px system-ui,sans-serif';x.fillStyle='#bff6ff';x.textAlign='center';x.fillText(L?'LEFT':'RIGHT',cx,36);
  // stick
  const sx=cx+(L?-38:38),sy=cy+4;x.strokeStyle=off;x.lineWidth=3;x.beginPath();x.arc(sx,sy,30,0,7);x.stroke();x.fillStyle=P.buttons[3].pressed?acc:'#9fb7bf';x.beginPath();x.arc(sx+P.axes[2]*20,sy+P.axes[3]*20,13,0,7);x.fill();
  // face buttons
  const bx=cx+(L?34:-34),lab=L?['X','Y']:['A','B'];[[4,bx+(L?-4:4),sy+24],[5,bx+(L?14:-14),sy-14]].forEach(([i,X,Y],k)=>{const on=P.buttons[i].pressed;x.fillStyle=on?acc:off;x.beginPath();x.arc(X,Y,15,0,7);x.fill();x.fillStyle=on?'#021':'#e8f8ff';x.font='700 15px system-ui,sans-serif';x.fillText(lab[k],X,Y+5)});
  // trigger and grip bars
  const bar=(lbl,v,y)=>{x.fillStyle=off;x.fillRect(cx-86,y,172,10);x.fillStyle=acc;x.fillRect(cx-86,y,172*v,10);x.fillStyle='#bff6ff';x.font='13px system-ui,sans-serif';x.textAlign='left';x.fillText(lbl,cx-86,y-4);x.textAlign='center'};
  bar('trigger',P.buttons[0].value,170);bar('grip',P.buttons[1].value,200)}
let pdT=0;function drawPads(){if((pdT=(pdT+1)%3))return;drawPad(cvL,pads.left,'l');drawPad(cvR,pads.right,'r')}

// ---------------- start ----------------
const boot=setInterval(()=>{if(patchRenderer()){clearInterval(boot);mount()}},100);
window.NML_VRSIM_API={cnt:CNT,pads,K,M,head:()=>({yaw,pitch}),setHead:(y,p)=>{yaw=y;pitch=p},hands:hoff,reach:(code,on)=>{if(on){const[h,p,kind]=REACH[code];reach={h,p,kind,key:code};reachT=0}else reach=null},mono:v=>{mono=!!v;lensCss()},on:()=>simOn};
})();
