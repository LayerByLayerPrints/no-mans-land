/* No Man's Land — drones you fly yourself. Press the drone key on foot, pick one, and the view becomes its camera while your
   body stays where you left it, kneeling over the controls and able to be shot.
   Three kinds: one you fly into the target, a small copter that drops grenades, and a large armed drone circling high above
   whose missiles follow the point you hold them on. Each is offered only in the wars and years where such drones were really
   used, unless the setting for every modern war is on. */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,P=G.P,V3=THREE.Vector3,PI=Math.PI,rand=G.rand,clamp=G.clamp;
const $=id=>document.getElementById(id),say=(a,b)=>G.banner&&G.banner(a,b);

/* ---------------- what existed where ---------------- */
const HISTORY={'War in Afghanistan':{arm:2001,loiter:2012},'Iraq War':{arm:2003},'Syrian Civil War':{arm:2014,drop:2016},'Second Nagorno-Karabakh War':{arm:2020,loiter:2020},'Russo-Ukrainian War':{arm:2022,drop:2015,loiter:2022,fpv:2023}};
const KIND={
  fpv:{n:'FPV attack drone',d:'You fly it into the target. It carries one charge.',stock:4,bat:95,cd:9,hp:1},
  loiter:{n:'Loitering munition',d:'It climbs and circles until you dive it onto a target.',stock:3,bat:150,cd:12,hp:1},
  drop:{n:'Grenade-dropping quadcopter',d:'It hovers over the target and drops grenades, four a flight.',stock:3,bat:150,cd:16,hp:2},
  arm:{n:'Armed drone',d:'It circles high above. You aim its camera and guide its missiles, three a flight.',stock:9,bat:100,cd:60,hp:9}};
function kinds(w){w=w||G.war;if(!w||w.era<6)return[];const y=w.by!=null?w.by:w.e,h=HISTORY[(w.base||w).n];
  if(G.set.dronesAll)return h&&h.loiter&&y>=h.loiter&&!(h.fpv&&y>=h.fpv)?['loiter','drop','arm']:['fpv','drop','arm'];
  if(!h)return[];const L=[];if(h.fpv&&y>=h.fpv)L.push('fpv');else if(h.loiter&&y>=h.loiter)L.push('loiter');if(h.drop&&y>=h.drop)L.push('drop');if(h.arm&&y>=h.arm)L.push('arm');return L}

/* ---------------- models ---------------- */
let GEO=null;const keep=g=>{g.userData.keep=1;return g};
function geos(){return GEO||(GEO={box:keep(new THREE.BoxGeometry(1,1,1)),disc:keep(new THREE.CircleGeometry(1,20)),cyl:keep(new THREE.CylinderGeometry(1,1,1,12)),cone:keep(new THREE.ConeGeometry(1,1,12)),ball:keep(new THREE.SphereGeometry(1,12,8))})}
function part(g,geo,m,sx,sy,sz,x,y,z,rx=0,ry=0,rz=0){const o=new THREE.Mesh(geos()[geo],m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=geo!=='disc';g.add(o);return o}
const blur=()=>new THREE.MeshBasicMaterial({color:0x202020,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});
// models face -z, like the camera
function model(kind){const g=new THREE.Group(),dk=A.mat(0x1c1d1f,{r:.6}),gy=A.mat(0x8e9296,{r:.55}),ol=A.mat(0x4a5238,{r:.6,m:.2}),yl=A.mat(0xc9a53a,{r:.5});g.rot=[];
  const props=(r,w,y)=>{const b=blur();for(const sx of[-1,1])for(const sz of[-1,1]){part(g,'cyl',dk,.016,.035,.016,sx*w,y-.01,sz*w);g.rot.push(part(g,'disc',b,r,r,r,sx*w,y+.02,sz*w,-PI/2))}};
  if(kind==='fpv'){part(g,'box',dk,.05,.012,.42,0,0,0,0,PI/4);part(g,'box',dk,.05,.012,.42,0,0,0,0,-PI/4);part(g,'box',dk,.06,.05,.16,0,.03,.02);part(g,'box',yl,.045,.035,.1,0,.07,.03);
    part(g,'cyl',ol,.035,.2,.035,0,-.06,-.08,PI/2);part(g,'cone',ol,.035,.11,.035,0,-.06,-.235,-PI/2);props(.09,.15,.02)}
  else if(kind==='loiter'){part(g,'cyl',gy,.045,.75,.045,0,0,0,PI/2);part(g,'ball',dk,.045,.045,.05,0,0,-.39);for(const z of[-.2,.26])part(g,'box',gy,.9,.012,.09,0,.04,z);part(g,'box',gy,.012,.14,.08,0,.1,.32);g.rot.push(part(g,'disc',blur(),.15,.15,.15,0,0,.4))}
  else if(kind==='drop'){part(g,'box',gy,.17,.08,.24,0,.04,0);part(g,'box',gy,.03,.02,.55,0,.06,0,0,PI/4);part(g,'box',gy,.03,.02,.55,0,.06,0,0,-PI/4);part(g,'ball',dk,.035,.035,.035,0,-.03,-.13);props(.13,.2,.08);
    g.load=[];for(let i=0;i<4;i++)g.load.push(shellModel(g,(i%2?1:-1)*.045,-.04,(i<2?-.02:.09)))}
  else{part(g,'cyl',gy,.45,7,.45,0,0,0,PI/2);part(g,'ball',gy,.6,.55,1,0,.12,-3.3);part(g,'box',gy,16,.09,1,0,.1,.3);for(const s of[-1,1])part(g,'box',gy,.08,1.6,.7,s*.6,.6,3.1,0,0,-s*.7);part(g,'ball',dk,.3,.3,.3,0,-.5,-2.9);g.rot.push(part(g,'disc',blur(),1.3,1.3,1.3,0,0,3.65))}
  return g}
function shellModel(p,x,y,z){const g=new THREE.Group(),ol=A.mat(0x4a5238,{r:.6,m:.2}),dk=A.mat(0x2a2a2a,{r:.6});part(g,'cyl',ol,.02,.07,.02,0,0,0);part(g,'ball',ol,.02,.025,.02,0,-.04,0);part(g,'cyl',dk,.018,.035,.018,0,.06,0);g.position.set(x,y,z);p.add(g);return g}

/* ---------------- state ---------------- */
let D=null,ME=null,used={},ready={},picker=0,DK={},M={l:false,r:false,hit:false,rp:false,dx:0,dy:0,wheel:0},MIS=[],DROPS=[];
const bind=(id,d)=>G.physKey?G.physKey(id,d):G.set.binds[id]||d,held=(id,d)=>!!DK[bind(id,d)];
const left=k=>Math.max(0,KIND[k].stock+Math.max(0,((G.battle&&G.battle.wave)||1)-1)*(k==='arm'?3:2)-(used[k]||0));
const fwd=(y,p)=>new V3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));
const ground=(x,z)=>Math.max(G.SEA,G.H(x,z));

/* ---------------- what is in the way ---------------- */
function trace(o,d,len){let h=G.ray(o,d,len,{units:(a,b,l)=>G.rayUnits(a,b,l,0,G.PT)});const v=G.rayVehicles(o,d,h?h.t:len,{team:0,owner:G.PT});if(v)h=v;
  if(G.crowdRay){const c=G.crowdRay(o,d,h?h.t:len,0);if(c)h={t:c.t,kind:'unit',p:c.p}}
  if(d.y<0){const t=(G.SEA-o.y)/d.y;if(t>=0&&t<=len&&(!h||t<h.t))h={t,kind:'water'}}
  if(h&&!h.p)h.p=o.clone().addScaledVector(d,h.t);return h}
function bang(p,h,big,r,dmg,ap){if(h&&h.kind==='water'){AU.splash&&AU.splash(p.x,p.y,p.z,1);AU.boom(p.x,p.y,p.z,big*.6);for(let i=0;i<12;i++)G.smoke(p.x,p.y,p.z,{s:1,s1:3,vy:rand(3,8),life:1.6,a:.6,c:.95});G.blast(p.x,p.y+.2,p.z,r*.6,dmg*.5,G.PT);return}
  const k0=G.stats?G.stats.kills:0;if(h&&h.kind==='veh')G.hitVehicle(h.v,ap,'ap',G.PT);
  G.explosion(p.x,p.y,p.z,big);AU.boom(p.x,p.y,p.z,big*1.3);G.blast(p.x,p.y+.35,p.z,r,dmg,G.PT);
  const n=G.stats?G.stats.kills-k0:0;if(D){D.msg=n?(n===1?'Target hit':n+' targets hit'):h&&h.kind==='veh'?'Hit. The vehicle is still in action':'No effect on target';D.msgT=2.5}}

/* ---------------- choosing and launching ---------------- */
const onFoot=()=>P.alive&&!P.ride&&!P.seatV&&!P.chute&&!P.swim&&!G.plf&&!G.carrier;
function openPicker(){const L=kinds();if(!L.length){say('No drones here',G.war&&G.war.era>=6?'Armed drones were not part of this battle. Try Ukraine, Nagorno-Karabakh, Syria, Iraq or Afghanistan, or allow them in Settings.':'Drone strikes belong to the wars after 2001.');return}
  if(!onFoot()){say('Not from here','Get on foot and on solid ground to fly a drone.');return}picker=9;drawPicker(L)}
function drawPicker(L){const e=$('dpick');e.innerHTML='<b>Launch a drone</b>'+L.map((k,i)=>{const n=left(k),w=Math.ceil((ready[k]||0)-G.time);return `<div class="${n&&w<=0?'':'off'}"><kbd>${i+1}</kbd><span>${KIND[k].n}<small>${KIND[k].d}</small></span><em>${!n?'None left':w>0?'Ready in '+w+' s':k==='arm'?n+' missiles':n+' left'}</em></div>`}).join('')+`<small>${G.keyName?G.keyName('drone'):'N'} closes this</small>`;e.style.display='block'}
const closePicker=()=>{picker=0;const e=$('dpick');if(e)e.style.display='none'};
let raising=0;
function launch(kind,opt={}){const K=KIND[kind];if(D||!onFoot()||(raising&&!opt.now))return false;if(!left(kind)){say('None left','You get more when the next wave comes.');return false}
  if(G.time<(ready[kind]||0)){say('Not ready',K.n+' ready in '+Math.ceil(ready[kind]-G.time)+' s.');return false}
  const f=fwd(P.yaw,0),o=new V3(P.x+f.x*.9,P.y+1.3,P.z+f.z*.9);
  if(kind!=='arm'&&(G.ray(new V3(P.x,P.y+1.5,P.z),new V3(0,1,0),9,{})||G.ray(new V3(P.x,P.y+1.5,P.z),f,1.1,{}))){say('No room to take off','Step out from under cover to launch it.');return false}
  closePicker();if(!opt.now&&G.fpAnim&&G.fpAnim.play){raising=1;const ok=G.fpAnim.play('tabletUp',{done:()=>{raising=0;if(onFoot()&&P.alive)launch(kind,{now:1})}});if(ok)return true;raising=0}
  D={kind,K,x:o.x,y:o.y,z:o.z,vx:0,vy:0,vz:0,yaw:P.yaw,pitch:0,bank:0,t:0,bat:K.bat,hp:K.hp,sig:1,n:kind==='drop'?4:kind==='arm'?Math.min(3,left(kind)):1,cd:0,th:kind==='arm',zoom:1,shotT:.5,stance:P.stance,hp0:P.hp,fov:72,seen:new Map(),lost:0,g:{rot:[]}};
  D.load0=D.n;if(kind!=='arm')used[kind]=(used[kind]||0)+1;
  if(kind==='arm'){D.cx=P.x;D.cz=P.z-70;D.a=rand(0,6.28);D.y=ground(D.cx,D.cz)+300;orbit(D,0);D.aim=new V3(P.x+f.x*80,0,P.z+f.z*80);D.aim.y=ground(D.aim.x,D.aim.z);look()}
  if(kind==='drop')D.pitch=-.75;
  D.g=model(kind);D.g.rotation.order='YXZ';G.world.add(D.g);D.snd=AU.loop('drone');
  D.fog=G.scene.fog;D.fog0=D.fog?D.fog.density:0;if(D.fog)setFog(D.fog0*(kind==='arm'?.16:.45));
  const U=G.U;D.u0={sat:U.sat.value,tint:U.tint&&U.tint.value&&U.tint.value.clone?U.tint.value.clone():null};
  for(const k in G.keys)G.keys[k]=false;G.mouse.l=G.mouse.r=G.mouse.pressed=false;M.l=M.r=M.hit=M.rp=false;M.dx=M.dy=M.wheel=0;
  if(P.stance===0)P.stance=1;P.ads=0;body();document.body.classList.add('droning');$('dfeed').style.display='block';$('dhelp').innerHTML=helpText(kind);AU.mech('click');view();return true}
function setFog(v){G.scene.fog.density=v;for(const s of[G.fxA,G.fxB])if(s&&s.u&&s.u.fogDensity)s.u.fogDensity.value=v}
function helpText(k){const n=(i,d)=>`<kbd>${G.keyName?G.keyName(i):d}</kbd>`,mv=`<kbd>${['fwd','left','back','right'].map(i=>G.keyName?G.keyName(i):i).join('')}</kbd>`,x=`${n('leanR','E')} `;
  return k==='fpv'?`Mouse to steer · ${mv} move · ${n('sprint','Shift')} full speed · ${n('jump','Space')}/${n('crouch','C')} up, down · click to set it off · ${x}give up the drone`
   :k==='loiter'?`Mouse to steer · ${n('fwd','W')} dive faster · ${n('back','S')} slow · click to set it off · ${n('fmode','V')} heat view · ${x}give up the drone`
   :k==='drop'?`Mouse to look · ${mv} move · ${n('jump','Space')}/${n('crouch','C')} up, down · click to drop · right-click to zoom · ${n('fmode','V')} heat view · ${x}bring it home`
   :`Mouse to aim · click to fire, then hold the cross on the target · right-click or wheel to zoom · ${n('fmode','V')} heat view · ${x}leave`}
function end(how){if(!D)return;const d=D,k=d.kind;D=null;d.snd&&d.snd.stop();d.g.parent&&d.g.parent.remove(d.g);
  if(d.fog&&G.scene.fog===d.fog)setFog(d.fog0);G.U.sat.value=d.u0.sat;if(d.u0.tint)G.U.tint.value.copy(d.u0.tint);
  if(k==='arm')used.arm=(used.arm||0)+(d.load0-d.n);else if(k==='drop'&&how==='home')used.drop--;
  ready[k]=G.time+(k==='arm'&&d.n===d.load0?8:d.K.cd);
  if(ME){ME.root.parent&&ME.root.parent.remove(ME.root);ME=null}if(HEAT)HEAT.visible=false;
  document.body.classList.remove('droning');$('dfeed').style.display='none';DK={};
  if(P.alive&&P.stance===1&&d.stance===0)P.stance=0;G.cam.fov=72*(G.set.fov/75);G.cam.updateProjectionMatrix();G.mouse.l=G.mouse.r=G.mouse.pressed=false;P.fireT=Math.max(P.fireT||0,.25);
  // the tablet comes down from in front of your face and goes back in its pouch
  if(P.alive&&how!=='dead'&&G.fpAnim&&G.fpAnim.play)try{G.fpAnim.play('tabletDown',{block:false})}catch(e){}}
function lose(why){if(!D||D.lost)return;D.lost=1.1;D.why=why;D.g.visible=false;AU.mech('click')}

/* ---------------- you, seen from outside, kneeling over the controls ---------------- */
function body(){ME=null;if(!G.previewSoldier)return;try{const m=G.previewSoldier(G.war,G.div),J=m.J;m.root.traverse(o=>{if(o.isMesh)o.castShadow=true});if(J.wpn)J.wpn.scale.setScalar(.0001);
    const add=(j,x)=>{if(J[j])J[j].rotation.x+=x};add('lth',-1.25);add('rth',-.35);add('lkn',1.55);add('rkn',1.85);add('lft',-.3);add('rft',.9);add('spine',.2);add('head',.25);
    part(m.root,'box',A.mat(0x1a1a1c,{r:.6}),.2,.05,.13,0,1.0,.33);G.world.add(m.root);ME=m}catch(e){ME=null}}
function placeMe(){const B=G.fpBody&&G.fpBody();if(B)B.root.visible=false;if(!ME)return;const r=ME.root;r.visible=true;r.position.set(P.x,P.y,P.z);r.rotation.set(0,P.yaw+PI,0);r.updateMatrixWorld(true);
  if(ME.J.neck){const v=ME.J.neck.getWorldPosition(new V3());r.position.y+=P.y+P.eye-.1-v.y;r.position.x+=P.x-v.x;r.position.z+=P.z-v.z}}

/* ---------------- flying ---------------- */
function orbit(d,dt){d.a+=dt*.16;const R=230;d.x=d.cx+Math.cos(d.a)*R;d.z=d.cz+Math.sin(d.a)*R}
function look(){const d=D,v=new V3(d.aim.x-d.x,d.aim.y-d.y,d.aim.z-d.z).normalize();d.yaw=Math.atan2(-v.x,-v.z);d.pitch=Math.asin(clamp(v.y,-1,1))}
function steer(dt){const d=D,k=.0021*G.set.sens*Math.max(.04,d.fov/72),dy=-M.dx*k,dp=-M.dy*k*(G.set.inv?-1:1);M.dx=M.dy=0;d.yaw+=dy;d.pitch+=dp;
  d.yr=(d.yr||0)+((dt>0?dy/dt:0)-(d.yr||0))*Math.min(1,dt*6)}
function move(dt){const d=D,o=new V3(d.x,d.y,d.z),to=new V3(d.vx*dt,d.vy*dt,d.vz*dt),L=to.length();if(L<1e-6)return null;to.divideScalar(L);const h=trace(o,to,L+.12);
  if(h){d.x=h.p.x-to.x*.15;d.y=h.p.y-to.y*.15;d.z=h.p.z-to.z*.15;return h}d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;return null}
function boom(h){const d=D,p=h&&h.p?h.p.clone():new V3(d.x,d.y,d.z);if(h&&h.kind==='ground')p.y+=.1;d.g.visible=false;bang(p,h,d.kind==='loiter'?.95:.85,7.5,190,1050);lose('')}
function flyIn(dt){const d=D,L=d.kind==='loiter';steer(dt);d.pitch=clamp(d.pitch,-1.5,1.2);const f=fwd(d.yaw,d.pitch),rx=Math.cos(d.yaw),rz=-Math.sin(d.yaw);let s,lat=0,up=0;
  if(L)s=held('fwd','KeyW')?44:held('back','KeyS')?15:23;
  else{s=held('fwd','KeyW')?(held('sprint','ShiftLeft')?38:23):held('back','KeyS')?-7:0;lat=(held('right','KeyD')?9:0)-(held('left','KeyA')?9:0);up=(held('jump','Space')?8:0)-(held('crouch','KeyC')?8:0)}
  let tx=f.x*s+rx*lat,ty=f.y*s+up,tz=f.z*s+rz*lat;
  // launched upward first, then it is yours
  const lt=L?2.2:.8;if(d.t<lt){tx*=L?.5:1;tz*=L?.5:1;ty=L?16:Math.max(ty,5)}
  const gy=ground(d.x,d.z),top=L?140:120;if(d.y>gy+top&&ty>0)ty=0;
  const k=Math.min(1,dt*(L?1.9:2.6));d.vx+=(tx-d.vx)*k;d.vy+=(ty-d.vy)*k;d.vz+=(tz-d.vz)*k;
  d.bank+=(clamp((d.yr||0)*.3-lat*.03,-.7,.7)-d.bank)*Math.min(1,dt*6);
  const h=move(dt);if(h){boom(h);return}if(M.hit&&d.t>lt){boom(null);return}
  // frightening to have one coming at you
  d.scT=(d.scT||0)-dt;if(d.scT<=0){d.scT=.3;for(const u of G.units){if(!u.alive||u.team!==1||!u.ai)continue;if(Math.hypot(u.x-d.x,u.y+1-d.y,u.z-d.z)<20){u.ai.supp=Math.max(u.ai.supp||0,.6);const m=G.mindOf&&G.mindOf(u);if(m)m.fear=Math.min(1,m.fear+.08)}}}}
function flyDrop(dt){const d=D;steer(dt);d.pitch=clamp(d.pitch,-1.565,.35);const rx=Math.cos(d.yaw),rz=-Math.sin(d.yaw),fx=-Math.sin(d.yaw),fz=-Math.cos(d.yaw),a=(held('fwd','KeyW')?1:0)-(held('back','KeyS')?1:0),b=(held('right','KeyD')?1:0)-(held('left','KeyA')?1:0),n=Math.hypot(a,b)||1,s=(held('sprint','ShiftLeft')?16:10)/n;
  let tx=(fx*a+rx*b)*s,tz=(fz*a+rz*b)*s,ty=(held('jump','Space')?7:0)-(held('crouch','KeyC')?6:0);if(d.t<2.6&&!ty)ty=8;
  const gy=ground(d.x,d.z);if(d.y>gy+120&&ty>0)ty=0;if(d.y<gy+1.2&&ty<=0)ty=2;
  const k=Math.min(1,dt*2.4);d.vx+=(tx-d.vx)*k;d.vy+=(ty-d.vy)*k;d.vz+=(tz-d.vz)*k;
  const h=move(dt);if(h){if(h.kind==='water'){lose('Lost in the water');return}if(Math.hypot(d.vx,d.vy,d.vz)>9){lose('Crashed');return}d.vx*=-.3;d.vy=1;d.vz*=-.3}
  d.cd-=dt;if(M.hit&&d.n>0&&d.cd<=0&&d.t>1){d.cd=.7;d.n--;const m=d.g.load[d.n];if(m)m.visible=false;const g=shellModel(G.world,d.x,d.y-.15,d.z);DROPS.push({g,p:new V3(d.x,d.y-.15,d.z),v:new V3(d.vx,d.vy,d.vz),t:0});AU.release(d.x,d.y,d.z)}
  // where one let go now would land
  let x=d.x,y=d.y-.15,z=d.z,vy=d.vy;for(let i=0;i<160;i++){vy-=9.8*.05;x+=d.vx*.05;y+=vy*.05;z+=d.vz*.05;if(y<=G.floorAt(x,z,y+.6))break}d.pip=new V3(x,ground(x,z),z)}
const ZOOM=[34,14,5.5];
function flyArm(dt){const d=D;orbit(d,dt);look();
  if(M.dx||M.dy||held('fwd','KeyW')||held('back','KeyS')||held('left','KeyA')||held('right','KeyD')){const s=dt*d.fov*9;M.dx+=((held('right','KeyD')?1:0)-(held('left','KeyA')?1:0))*s;M.dy+=((held('back','KeyS')?1:0)-(held('fwd','KeyW')?1:0))*s*(G.set.inv?-1:1);
    steer(dt);d.pitch=clamp(d.pitch,-1.5,-.22);const o=new V3(d.x,d.y,d.z),v=fwd(d.yaw,d.pitch),h=G.ray(o,v,1500,{});let p=h?h.p:null;if(!p||p.y<G.SEA){const t=(G.SEA-o.y)/v.y;p=o.clone().addScaledVector(v,t)}
    if(Math.hypot(p.x-d.cx,p.z-d.cz)<650)d.aim.copy(p);else look()}
  if(M.wheel)d.zoom=clamp(d.zoom+(M.wheel<0?1:-1),0,2);if(M.rp)d.zoom=(d.zoom+1)%3;
  d.pip=d.aim;d.cd-=dt;if(M.hit&&d.n>0&&d.cd<=0&&d.t>1){d.cd=2.5;d.n--;const g=new THREE.Group();part(g,'cyl',A.mat(0x4a4d45,{r:.5}),.09,1.6,.09,0,0,0,PI/2);part(g,'ball',A.mat(0x222222,{r:.3}),.09,.09,.12,0,0,-.8);G.world.add(g);
    const p=new V3(d.x,d.y-1,d.z),v=d.aim.clone().sub(p).normalize();MIS.push({g,p,d:v,sp:40,t:0,aim:d.aim.clone(),own:d});AU.cannon(d.x,d.y,d.z,.5)}
  if(d.n<=0&&!MIS.some(m=>m.own===d)&&d.cd<.5)lose('Missiles gone. It is going home to rearm.')}
function flyMissiles(dt){for(let i=MIS.length-1;i>=0;i--){const m=MIS[i];m.t+=dt;if(D&&D===m.own)m.aim.copy(D.aim);const to=m.aim.clone().sub(m.p),R=to.length();to.divideScalar(R||1);
    m.sp=Math.min(150,m.sp+130*dt);m.d.lerp(to,Math.min(1,dt*(2+m.t*3))).normalize();const L=m.sp*dt,h=trace(m.p,m.d,L);m.eta=R/m.sp;
    for(let k=0;k<2;k++)G.smoke(m.p.x-m.d.x*k*2,m.p.y-m.d.y*k*2,m.p.z-m.d.z*k*2,{s:.6,s1:2.5,life:2,a:.45,c:.9,vy:0});
    if(h||m.t>14||R<L){const p=h?h.p.clone():m.aim.clone();if(h&&h.kind==='ground')p.y+=.1;G.world.remove(m.g);MIS.splice(i,1);bang(p,h,1.6,11,330,1500);continue}
    m.p.addScaledVector(m.d,L);m.g.position.copy(m.p);m.g.lookAt(m.p.x-m.d.x,m.p.y-m.d.y,m.p.z-m.d.z)}}
function dropFall(dt){for(let i=DROPS.length-1;i>=0;i--){const g=DROPS[i];g.t+=dt;g.v.y-=9.8*dt;const L=g.v.length()*dt,d=g.v.clone().normalize(),h=trace(g.p,d,L);
    if(h||g.t>12){G.world.remove(g.g);DROPS.splice(i,1);bang(h?h.p.clone():g.p,h,.65,7.5,165,340);continue}g.p.addScaledVector(d,L);g.g.position.copy(g.p)}}

/* ---------------- the enemy shoots at what buzzes over them; the radio link has its limits ---------------- */
function threats(dt){const d=D;if(d.kind==='arm')return;d.shotT-=dt;if(d.shotT<=0){d.shotT=rand(.18,.5);const L=G.units.filter(u=>u.alive&&u.team===1&&u.nw&&!u.nw.proj&&!(u.mind&&u.mind.st)&&Math.hypot(u.x-d.x,u.y-d.y,u.z-d.z)<85);
    if(L.length&&d.t>1.5){const u=L[Math.floor(Math.random()*L.length)],m=new V3(u.x,u.y+1.45,u.z);if(G.los(m.x,m.y,m.z,d.x,d.y,d.z,false)){const v=new V3(d.x-m.x,d.y-m.y,d.z-m.z),R=v.length(),sp=Math.hypot(d.vx,d.vy,d.vz);v.normalize();
      m.addScaledVector(v,.8);const e=.03;G.fireBullet({x:m.x,y:m.y,z:m.z,dx:v.x+rand(-e,e),dy:v.y+rand(-e,e),dz:v.z+rand(-e,e),speed:u.nw.spd||800,team:1,dmg:u.nw.dmg||30,owner:u,kind:u.nw.kind,tracer:Math.random()<.35});G.muzzle(m,v,u.nw.kind);AU.gun(u.nw.kind,m.x,m.y,m.z,false);u.firedT=G.time;u.fireK=1;
      if(Math.random()<.03*clamp(1.15-R/70,0,1)/(1+sp/11)){d.hp--;d.jolt=.5;AU.metal(d.x,d.y,d.z);if(d.hp<=0){lose('Shot down');return}d.msg='Drone hit';d.msgT=2}}}}
  // the picture breaks up with distance, and when a hill comes between you and the drone
  d.sgT=(d.sgT||0)-dt;if(d.sgT<=0){d.sgT=.3;const R=Math.hypot(d.x-P.x,d.y-P.y,d.z-P.z),o=new V3(P.x,P.y+2.2,P.z),v=new V3(d.x-o.x,d.y-o.y,d.z-o.z),l=v.length();v.normalize();d.block=l>4&&G.terrainHit(o.x,o.y,o.z,v.x,v.y,v.z,l-1.5)>=0;d.sg=clamp(1.35-R/520,0,1)*(d.block?.5:1)}
  d.sig+=((d.sg==null?1:d.sg)-d.sig)*Math.min(1,dt*2);if(d.sig<.06)lose('Signal lost. You flew out of range.')}

/* ---------------- heat view ---------------- */
let HEAT=null;const HN=900;
function heat(on){if(!on){if(HEAT)HEAT.visible=false;return}if(!HEAT||HEAT.parent!==G.world){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(HN*3),3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');
    if(x&&x.createRadialGradient){const r=x.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,32,32)}
    HEAT=new THREE.Points(g,new THREE.PointsMaterial({size:1.15,map:new THREE.CanvasTexture(c),color:new THREE.Color(2.4,2.4,2.4),transparent:true,depthWrite:false,fog:false}));HEAT.frustumCulled=false;G.world.add(HEAT)}
  HEAT.visible=true;const a=HEAT.geometry.attributes.position,c=G.cam.position;let n=0;const put=(x,y,z)=>{if(n>=HN)return;const dx=c.x-x,dy=c.y-y,dz=c.z-z,l=Math.hypot(dx,dy,dz)||1;a.setXYZ(n++,x+dx/l*.6,y+dy/l*.6,z+dz/l*.6)};
  put(P.x,P.y+.7,P.z);for(const u of G.units)if(u.alive&&u.root&&u.root.visible!==false)put(u.x,u.y+(u.st===2?.3:1),u.z);for(const h of G.horses)put(h.x,h.y+1.1,h.z);for(const v of G.vehicles)if(v.alive)put(v.x,v.y+v.h*.6,v.z);if(G.crowd)for(const m of G.crowd.M)if(!m.dead)put(m.x,m.y+(m.prone>.5?.3:1),m.z);
  HEAT.geometry.setDrawRange(0,n);a.needsUpdate=true}

/* ---------------- camera and picture ---------------- */
function view(){const d=D,c=G.cam;let f=d.kind==='arm'?ZOOM[d.zoom]:d.kind==='drop'?(M.r?22:62):d.kind==='loiter'?68:92;d.fov+=(f-d.fov)*.25;c.fov=d.fov;c.updateProjectionMatrix();
  const j=d.jolt||0,hum=d.kind==='arm'?0:.0015,sx=rand(-1,1)*(hum+j*.05),sy=rand(-1,1)*(hum+j*.05);
  d.g.position.set(d.x,d.y,d.z);
  if(d.kind==='fpv'||d.kind==='loiter'){c.rotation.set(d.pitch+sx,d.yaw+sy,d.bank);c.position.set(d.x,d.y,d.z).add(new V3(0,.075,-.03).applyEuler(c.rotation));d.g.rotation.set(d.pitch,d.yaw,d.bank);d.g.visible=!d.lost&&d.kind==='fpv'}
  else{c.position.set(d.x,d.y-(d.kind==='arm'?.8:.1),d.z);c.rotation.set(d.pitch+sx,d.yaw+sy,0);d.g.visible=false}
  c.updateMatrixWorld(true);for(const r of d.g.rot)r.rotation.z+=1.7}
let nx=null,nT=0;function noise(a){const c=$('dsnow');c.style.opacity=a;if(a<.02)return;nT++;if(nT%2)return;if(!nx){c.width=192;c.height=108;nx=c.getContext&&c.getContext('2d')}if(!nx||!nx.createImageData)return;const im=nx.createImageData(192,108),b=im.data;if(!b)return;const bar=Math.floor(Math.random()*108);for(let i=0;i<b.length;i+=4){const y=(i/768)|0,v=Math.random()*200+(Math.abs(y-bar)<5?55:0);b[i]=b[i+1]=b[i+2]=v;b[i+3]=255}nx.putImageData(im,0,0)}
const MK=[],pv=new V3();
function marks(){const d=D,hard=G.diff&&G.diff.hard;let n=0;const put=(x,y,z,cls,txt)=>{pv.set(x,y,z).project(G.cam);if(pv.z>1||Math.abs(pv.x)>1||Math.abs(pv.y)>1)return;let e=MK[n];if(!e){e=document.createElement('i');e.appendChild(document.createElement('span'));$('dmk').appendChild(e);MK.push(e)}n++;e.style.display='block';e.className=cls;e.style.transform=`translate(${(pv.x*.5+.5)*innerWidth}px,${(-pv.y*.5+.5)*innerHeight}px)`;if(e._t!==txt){e._t=txt;e.lastChild.textContent=txt}};
  const see=(o,y)=>{let s=d.seen.get(o);if(!s||s.t<G.time){s={t:G.time+rand(.35,.6),v:G.los(d.x,d.y,d.z,o.x,y,o.z,false)};d.seen.set(o,s)}return s.v};
  put(P.x,P.y+1.2,P.z,'me','You');
  if(!hard){for(const u of G.units)if(u.alive&&n<70&&see(u,u.y+1.1))put(u.x,u.y+1,u.z,u.team?'foe':'own','');for(const v of G.vehicles)if(v.alive&&see(v,v.y+v.h+.3))put(v.x,v.y+v.h/2,v.z,v.team?'foe big':'own big',v.name)}
  let close=false;if(d.pip){if(d.kind==='drop')put(d.pip.x,d.pip.y,d.pip.z,'pip','');const r=d.kind==='arm'?13:8.5;close=Math.hypot(P.x-d.pip.x,P.z-d.pip.z)<r*1.15?'you':G.units.some(u=>u.alive&&u.team===0&&Math.hypot(u.x-d.pip.x,u.z-d.pip.z)<r)?'own':false}
  for(const m of MIS)if(m.own===d)d.eta=m.eta;
  for(let i=n;i<MK.length;i++)MK[i].style.display='none';return close}
function screen(dt){const d=D,close=marks(),R=Math.hypot(d.x-P.x,d.z-P.z),gy=ground(d.x,d.z);d.jolt=Math.max(0,(d.jolt||0)-dt);
  noise(d.lost?.95:clamp((.55-d.sig)*1.5,0,.8)+(d.jolt>0?.35:0));
  G.U.sat.value=d.th?0:d.u0.sat*(d.kind==='fpv'?.8:1);if(d.u0.tint){if(d.th)G.U.tint.value.set(.82,.82,.82);else G.U.tint.value.copy(d.u0.tint)}heat(d.th&&!d.lost);
  if(d.msgT>0){d.msgT-=dt;if(d.msgT<=0)d.msg=''}d.uiT=(d.uiT||0)-dt;if(d.uiT>0)return;d.uiT=.1;
  const spd=Math.hypot(d.vx,d.vy,d.vz);
  $('dname').textContent=d.K.n;$('dtel').textContent=`${Math.round(d.y-gy)} m up${d.kind==='arm'?'':' · '+Math.round(spd*3.6)+' km/h'} · ${Math.round(d.kind==='arm'?Math.hypot(d.aim.x-P.x,d.aim.z-P.z):R)} m from you`;
  $('dbat').textContent=d.kind==='arm'?'Time on station '+Math.ceil(d.bat)+' s':'Battery '+Math.ceil(d.bat/d.K.bat*100)+'% · Signal '+Math.round(d.sig*100)+'%';$('dbat').className=d.bat<15||d.sig<.4?'low':'';
  $('dload').textContent=d.kind==='arm'?d.n+(d.n===1?' missile':' missiles'):d.kind==='drop'?d.n+(d.n===1?' grenade':' grenades'):'Armed';
  const guiding=MIS.some(m=>m.own===d),under=P.hp<d.hp0-.5;if(P.hp>d.hp0)d.hp0=P.hp;
  let w='';if(d.lost)w=d.why||'';else if(under)w='You are being hit! Press '+(G.keyName?G.keyName('leanR'):'E')+' to drop the controls';else if(close==='you')w='Danger close: that will hit you';else if(close)w='Your own side is under the aim point';else if(guiding)w='Missile in flight · '+Math.max(0,d.eta||0).toFixed(1)+' s · hold the cross on the target';else if(d.msg)w=d.msg;else if(d.sig<.4)w=d.block?'A hill is blocking the signal. Climb or turn back':'Weak signal. Turn back';else if(d.bat<15)w=d.kind==='arm'?'Low on fuel':'Battery nearly empty';
  $('dwarn').textContent=w;$('dwarn').className=(under||close)&&!d.lost?'hot':''}

/* ---------------- one frame ---------------- */
function tick(dt){const d=D;d.t+=dt;
  if(d.lost){d.lost-=dt;M.hit=M.rp=false;M.dx=M.dy=0;if(d.lost<=0){const w=d.why;end('lost');if(w)say('Drone lost',w)}return}
  d.bat-=dt;if(d.bat<=0){lose(d.kind==='arm'?'Out of fuel. It is going home.':'The battery ran out');return}
  if(d.kind==='arm')flyArm(dt);else if(d.kind==='drop')flyDrop(dt);else flyIn(dt);
  M.hit=M.rp=false;M.wheel=0;if(D===d&&!d.lost)threats(dt);
  if(D===d&&d.snd){const dx=d.x-P.x,dy=d.y-P.y,dz=d.z-P.z,l=Math.hypot(dx,dy,dz)||1,k=Math.min(1,16/l);d.snd.set(P.x+dx*k,P.y+dy*k,P.z+dz*k,clamp(Math.hypot(d.vx,d.vy,d.vz)/30,0,1),d.kind==='arm'?.12:.5)}}
const _up=G.updatePlayer;G.updatePlayer=function(dt){
  if(D&&(!P.alive||P.ride))end('dead');
  const r=_up(dt);
  if(picker>0){const a=Math.ceil(picker*2);picker-=dt;if(picker<=0||!onFoot())closePicker();else if(Math.ceil(picker*2)!==a)drawPicker(kinds())}
  if(D&&dt>.0005)tick(dt);return r};
// after everything else has placed the camera
const _fx=G.updateFX;G.updateFX=function(dt){if(MIS.length)flyMissiles(dt);if(DROPS.length)dropFall(dt);const r=_fx.apply(this,arguments);if(D){placeMe();if(G.vm)G.vm.visible=false;view();screen(dt)}return r};
const _lk=G.look;G.look=function(dx,dy){if(D){M.dx+=dx;M.dy+=dy;return}return _lk.apply(this,arguments)};
const _pa=G.playerAction;G.playerAction=function(){if(D)return;return _pa.apply(this,arguments)};
const _ia=G.interact;G.interact=function(){if(D)return true;return _ia.apply(this,arguments)};
function wipe(){if(D)end('off');closePicker();for(const m of MIS)m.g.parent&&m.g.parent.remove(m.g);for(const m of DROPS)m.g.parent&&m.g.parent.remove(m.g);MIS=[];DROPS=[];HEAT=null;used={};ready={}}
const _cv=G.clearVehicles;G.clearVehicles=function(){wipe();return _cv.apply(this,arguments)};

/* ---------------- controls: while you fly, the drone gets the keys and your body gets none ---------------- */
const playing=()=>window.NML&&NML.state()==='play',eat=e=>{e.stopImmediatePropagation&&e.stopImmediatePropagation();e.preventDefault&&e.preventDefault()};
addEventListener('keydown',e=>{if(!playing())return;
  if(picker>0){const m=/^Digit([1-4])$/.exec(e.code);if(m){const k=kinds()[+m[1]-1];if(k){eat(e);if(!e.repeat)launch(k);return}}}
  // a held key repeating after you hand back the controls must not reopen or lean
  if(!D&&e.repeat&&(e.code===bind('drone','KeyN')||e.code===bind('leanR','KeyE'))&&G.time-(G._dEnd||0)<2){eat(e);return}
  if(!D&&e.code===bind('drone','KeyN')){if(!e.repeat&&P.alive){if(picker>0)closePicker();else openPicker()}return}
  if(!D||e.code==='Escape'||e.code===bind('help','KeyH'))return;eat(e);if(e.repeat)return;DK[e.code]=true;
  if(e.code===bind('leanR','KeyE')||e.code===bind('drone','KeyN')){if(D.lost)return;G._dEnd=G.time;const k=D.kind;end(k==='drop'?'home':'left');say(k==='drop'?'Flying home':k==='arm'?'Controls handed back':'Drone given up',k==='drop'?'Ready again in '+KIND.drop.cd+' s with a full load.':k==='arm'?'The crew keeps it circling.':'It comes down without you.')}
  else if(e.code===bind('fmode','KeyV')&&D.kind!=='fpv'){D.th=!D.th;AU.mech('click')}},true);
addEventListener('keyup',e=>{DK[e.code]=false},true);
addEventListener('blur',()=>{DK={};M.l=M.r=false});
addEventListener('mousedown',e=>{if(!D||!playing()||!document.pointerLockElement)return;eat(e);if(e.button===0){M.l=true;M.hit=true}if(e.button===2){M.r=true;M.rp=true}},true);
addEventListener('mouseup',e=>{if(e.button===0)M.l=false;if(e.button===2)M.r=false},true);
addEventListener('wheel',e=>{if(!D||!playing())return;e.stopImmediatePropagation();M.wheel=e.deltaY},{passive:true,capture:true});

/* ---------------- page pieces ---------------- */
{const st=document.createElement('style');st.textContent=`#dpick{display:none;position:absolute;left:50%;bottom:150px;transform:translateX(-50%);width:min(480px,90vw);background:rgba(14,16,11,.84);border-radius:8px;padding:14px 16px}
#dpick>b{display:block;font:400 26px/1 'Bebas Neue',sans-serif;margin-bottom:8px}#dpick div{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:8px 0;font-weight:600;font-size:15px}#dpick div.off{opacity:.45}#dpick em{font-style:normal;font-size:13px}#dpick small{display:block;font-weight:400;font-size:13px;opacity:.8}
body.droning #xh,body.droning #ammo,body.droning #compass,body.droning #scope,body.droning #breath,body.droning #gm,body.droning #prompt,body.droning #ally,body.droning #rl,body.droning #posm,body.droning #fnote,body.droning #nade,body.droning #bstamp,body.droning #card{display:none!important}
#dfeed{display:none;position:absolute;inset:7vh 9vw;font-weight:600}#dsnow{position:absolute;inset:0;width:100%;height:100%;opacity:0;image-rendering:pixelated;border-radius:1.2vw}#dbez{position:fixed;inset:7vh 9vw;border-radius:1.2vw;pointer-events:none;box-shadow:0 0 0 2.6vw #1d1f23,0 0 0 3.4vw #2f2d27,0 0 0 200vmax rgba(8,9,10,.93),inset 0 0 0 2px #000,inset 0 0 5vw rgba(0,0,0,.35);background:linear-gradient(125deg,rgba(255,255,255,.06),rgba(255,255,255,0) 38%)}#dbez b{position:fixed;width:11vw;height:30vh;top:42vh;border-radius:42% 42% 38% 38%/30% 30% 50% 50%;background:linear-gradient(90deg,#5a4b38,#76644b 55%,#5e4f3b);box-shadow:inset 0 -1vh 2vh rgba(0,0,0,.35)}#dbez b.l{left:2.2vw;transform:rotate(8deg)}#dbez b.r{right:2.2vw;transform:rotate(-8deg)}#dbez i{position:fixed;left:50%;top:calc(7vh - 1.6vw);width:.6vw;height:.6vw;margin-left:-.3vw;border-radius:50%;background:#0b0c0e;box-shadow:inset 0 0 2px #456}
#dcross{position:absolute;left:50%;top:50%}#dcross i{position:absolute;background:#fff;box-shadow:0 0 2px #000}#dcross i:nth-child(1){width:22px;height:2px;left:-30px;top:-1px}#dcross i:nth-child(2){width:22px;height:2px;left:8px;top:-1px}#dcross i:nth-child(3){width:2px;height:22px;left:-1px;top:-30px}#dcross i:nth-child(4){width:2px;height:22px;left:-1px;top:8px}
#dinfo{position:absolute;right:24px;bottom:24px;text-align:right;font-size:14px;line-height:1.5}#dname{font:400 30px/1 'Bebas Neue',sans-serif}#dload{font:400 24px/1.2 'Bebas Neue',sans-serif}#dbat.low{color:#ff9c88}
#dwarn{position:absolute;left:50%;top:64%;transform:translateX(-50%);text-align:center;font-size:17px;width:min(640px,86vw)}#dwarn.hot{color:#ffb09c}
#dhelp{position:absolute;left:50%;top:18px;transform:translateX(-50%);width:min(760px,56vw);text-align:center;font-size:13px;font-weight:500;line-height:1.9}
#dmk{position:fixed;inset:0;clip-path:inset(7vh 9vw round 1.2vw)}#dmk i{position:absolute;left:0;top:0;width:16px;height:16px;margin:-8px;border:2px solid #fff;font-style:normal}#dmk .foe{border-color:#ff6a4d}#dmk .own{border-color:#7db4ff;border-radius:50%}#dmk .big{width:34px;height:34px;margin:-17px}#dmk .me{border-color:#fff;border-radius:50%}#dmk .pip{border-radius:50%;width:26px;height:26px;margin:-13px;box-shadow:0 0 3px #000}#dmk span{position:absolute;left:50%;top:100%;transform:translateX(-50%);font-size:12px;white-space:nowrap}`;document.head.appendChild(st);
 const h=$('hud'),p=document.createElement('div');p.id='dpick';h.appendChild(p);const f=document.createElement('div');f.id='dfeed';f.innerHTML='<div id="dbez"><b class="l"></b><b class="r"></b><i></i></div><canvas id="dsnow"></canvas><div id="dmk"></div><div id="dcross"><i></i><i></i><i></i><i></i></div><div id="dhelp"></div><div id="dwarn" role="status"></div><div id="dinfo"><div id="dname"></div><div id="dload"></div><div id="dtel"></div><div id="dbat"></div></div>';h.appendChild(f)}
G.drone={kinds,names:w=>kinds(w).map(k=>KIND[k].n),launch,abort:()=>{if(D)end('off');closePicker()},state:()=>D,live:()=>({MIS,DROPS}),KIND,_M:M,_DK:DK,_dk:k=>{DK=k}};
})();
