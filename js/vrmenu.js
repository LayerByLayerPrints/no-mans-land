/* vrmenu.js: the menu in VR. You stand in a trench among your section, with the battle going on all round you: shells
   bursting out in no man's land, tracer arcing over, smoke drifting, the guns never quite stopping. The menu hangs in the air
   in front of you; point at it with your right controller and pull the trigger to choose.
   Pages: the start page (quick battle, choose a war, leave VR), the wars (eight to a page), a war's battles, and loading. */
(function(){
const G=NMLG,AU=NMLAU,P=G.P,V3=THREE.Vector3,PI=Math.PI;
const rand=(a,b)=>a+Math.random()*(b-a);
let M=null;// {panel,cv,x,page,warPage,war,hover,btns,laser,dot,fx,last,trig,busy}
const W=1024,H=660;

/* ---------------- the panel ---------------- */
function makePanel(){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const tx=new THREE.CanvasTexture(cv);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4*H/W),new THREE.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,side:THREE.DoubleSide}));m.renderOrder=30;m.userData.c=cv;m.userData.t=tx;return m}
function logo(){if(M.logo)return M.logo;const im=new Image();im.src='icons/logo.svg';im.onload=()=>{M&&draw()};return M.logo=im}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function draw(){const c=M.panel.userData.c,x=c.getContext('2d');if(!x)return;M.btns=[];x.clearRect(0,0,W,H);
  rr(x,0,0,W,H,28);x.fillStyle='rgba(14,15,12,.86)';x.fill();x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=3;x.stroke();
  const btn=(id,label,X,Y,w,h,sub,accent)=>{const hv=M.hover===id;rr(x,X,Y,w,h,12);x.fillStyle=accent?(hv?'#ee5a43':'#d8452f'):hv?'rgba(255,255,255,.2)':'rgba(255,255,255,.07)';x.fill();
    x.fillStyle='#f2ecdc';x.font=(sub?'600 30px':'600 36px')+' system-ui,sans-serif';x.textBaseline='middle';x.fillText(label,X+22,sub?Y+h*.36:Y+h/2);if(sub){x.font='400 21px system-ui,sans-serif';x.fillStyle='rgba(242,236,220,.7)';x.fillText(sub,X+22,Y+h*.72)}M.btns.push({id,X,Y,w,h})};
  const title=(t,s)=>{x.fillStyle='#f2ecdc';x.font='400 64px "Bebas Neue",system-ui,sans-serif';x.textBaseline='alphabetic';x.fillText(t,48,92);if(s){x.font='400 22px system-ui,sans-serif';x.fillStyle='rgba(242,236,220,.7)';x.fillText(s,50,126)}};
  const wars=NML.wars;
  if(M.page==='home'){const L=logo();if(L.complete&&L.naturalWidth)try{x.save();rr(x,48,48,150,150,26);x.clip();x.drawImage(L,48,48,150,150);x.restore()}catch(e){}
    x.fillStyle='#f2ecdc';x.font='400 96px "Bebas Neue",system-ui,sans-serif';x.textBaseline='alphabetic';x.fillText("NO MAN'S",230,128);x.fillStyle='#d8452f';x.fillText('LAND',230,206);
    x.font='400 22px system-ui,sans-serif';x.fillStyle='rgba(242,236,220,.75)';x.fillText('Fight any war in history, the way it was really fought.',50,262);
    btn('quick','Quick battle',48,300,928,100,'A random war and battle',true);btn('wars','Choose a war',48,416,928,100,wars.length+' wars, from 2500 BC to today');btn('exit','Leave VR',48,532,928,84)}
  else if(M.page==='wars'){const per=8,n=Math.ceil(wars.length/per),p=M.warPage;title('Choose a war','Page '+(p+1)+' of '+n);
    for(let i=0;i<per;i++){const k=p*per+i;if(k>=wars.length)break;const w=wars[k],X=48+(i%2)*470,Y=150+Math.floor(i/2)*102;btn('w'+k,w.n.length>30?w.n.slice(0,29)+'…':w.n,X,Y,458,92,(w.s<0?(-w.s)+' BC':w.s)+(w.e!=null&&w.e!==w.s?' – '+(w.e<0?(-w.e)+' BC':w.e):''))}
    btn('back','Back',48,568,220,70);btn('prev','‹ Previous',520,568,220,70);btn('next','Next ›',756,568,220,70)}
  else if(M.page==='battles'){const w=wars[M.war];let L=[];try{L=NML.battles(M.war)||[]}catch(e){}title(w.n,'Choose a battle');
    btn('b-1','Any battle of the war',48,150,928,76,null,true);L.slice(0,8).forEach((b,i)=>btn('b'+i,b.length>32?b.slice(0,31)+'…':b,48+(i%2)*470,240+Math.floor(i/2)*80,458,70));btn('back','Back',48,568,220,70)}
  else if(M.page==='loading'){title('Moving up',M.msg||'');x.fillStyle='rgba(255,255,255,.12)';x.fillRect(48,330,928,10);x.fillStyle='#d8452f';x.fillRect(48,330,928*(M.prog||0),10);
    x.font='400 24px system-ui,sans-serif';x.fillStyle='rgba(242,236,220,.75)';x.fillText(M.sub||'',48,390)}
  M.panel.userData.t.needsUpdate=true}

/* ---------------- choosing ---------------- */
function act(id){AU.mech&&AU.mech('click');
  if(id==='quick'){go(Math.floor(Math.random()*NML.wars.length),null)}
  else if(id==='wars'){M.page='wars';M.warPage=M.warPage||0}
  else if(id==='exit'){G.vr.end();return}
  else if(id==='back'){M.page=M.page==='battles'?'wars':'home'}
  else if(id==='prev'){M.warPage=(M.warPage-1+Math.ceil(NML.wars.length/8))%Math.ceil(NML.wars.length/8)}
  else if(id==='next'){M.warPage=(M.warPage+1)%Math.ceil(NML.wars.length/8)}
  else if(id[0]==='w'){M.war=+id.slice(1);M.page='battles'}
  else if(id[0]==='b'){const k=+id.slice(1);go(M.war,k<0?null:k)}
  draw()}
async function go(i,k){if(M.busy)return;M.busy=true;M.page='loading';M.msg=NML.wars[i].n;M.sub='Travelling to the front…';M.prog=.1;draw();
  // the battlefield is built while you wait; then the menu goes and you are in the line
  const t=setInterval(()=>{if(!M)return clearInterval(t);M.prog=Math.min(.95,(M.prog||0)+.05);draw()},400);
  try{G.div=null;await NML.deploy(i,k==null?undefined:k);clearInterval(t);close(true);NML.start();for(let j=0;j<60&&NML.state()==='intro';j++){G.skipIntro&&G.skipIntro()}G.vr.resetYaw();G.banner&&G.banner('In the line','Left stick to walk, right stick to turn, trigger to fire. Your status is on your left wrist.')}
  catch(e){clearInterval(t);console.error(e);if(M){M.busy=false;M.page='home';draw()}}}

/* ---------------- the battle all round you ---------------- */
function fxTick(dt){const f=M.fx,w=(window.NML&&NML.menuWar&&NML.menuWar())||G.war||{},era=w.era==null?4:w.era,z0=M.base.z;
  f.sh-=dt;if(f.sh<=0){f.sh=rand(.8,3.2)/(era>=4?1:.5);if(era>=3){const x=rand(-140,140),z=z0-rand(35,200),y=G.H(x,z);G.explosion(x,y,z,rand(.6,1.6));AU.boom&&AU.boom(x,y,z,rand(.8,1.6));G.flashLight&&G.flashLight(x,y+3,z,40,.25);G.smoke&&G.smoke(x,y+1,z,{s:4,s1:12,life:12,a:.5,c:.35,vy:1.5})}}
  f.gn-=dt;if(f.gn<=0){f.gn=rand(.06,.5);if(era>=2&&AU.gun){const x=rand(-120,120),z=z0-rand(20,160);AU.gun(era>=5?(Math.random()<.4?'mg':'ar'):era>=4?(Math.random()<.3?'mg':'bolt'):'musket',x,G.H(x,z)+1,z)}}
  f.tr-=dt;if(f.tr<=0&&era>=4){f.tr=rand(.05,.35);const g=f.trPool.find(t=>!t.on);if(g){const sx=rand(-150,150),sz=z0-rand(120,260),ex=sx+rand(-60,60),ez=z0+rand(20,120);g.on=1;g.t=0;g.p.set(sx,G.H(sx,sz)+rand(1,4),sz);g.v.set(ex-sx,rand(8,40),ez-sz).normalize().multiplyScalar(rand(320,600));g.m.visible=true}}
  for(const g of f.trPool){if(!g.on)continue;g.t+=dt;g.v.y-=9.8*dt;g.p.addScaledVector(g.v,dt);g.m.position.copy(g.p);g.m.lookAt(g.p.x+g.v.x,g.p.y+g.v.y,g.p.z+g.v.z);if(g.t>1.6){g.on=0;g.m.visible=false}}
  f.cr-=dt;if(f.cr<=0){f.cr=rand(4,12);AU.cry&&AU.cry(rand(-60,60),2,z0-rand(40,120),1)}
}

/* ---------------- open, run, close ---------------- */
function open(){const st=NML.state();if(st!=='menu')return;G.vrMenu=true;try{AU.init()}catch(e){}const ti=document.getElementById('title');if(ti)ti.classList.remove('on');
  if(!M){const panel=makePanel();const lm=new THREE.Mesh(new THREE.BoxGeometry(.004,.004,1),new THREE.MeshBasicMaterial({color:0xff6a4d,transparent:true,opacity:.8,toneMapped:false}));lm.geometry.translate(0,0,-.5);
    const dot=new THREE.Mesh(new THREE.CircleGeometry(.008,16),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,depthTest:false}));dot.renderOrder=31;
    const trPool=[];const tm=new THREE.MeshBasicMaterial({color:0xffb050,toneMapped:false});for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,4),tm);m.visible=false;trPool.push({m,on:0,t:0,p:new V3(),v:new V3()})}
    M={panel,laser:lm,dot,page:'home',warPage:0,hover:null,btns:[],trig:false,busy:false,last:performance.now(),fx:{sh:1,gn:.2,tr:.3,cr:3,trPool}}}
  M.page='home';M.busy=false;
  // where you stand: in the trench behind your section, looking out over no man's land
  let z=44;try{const L=G.L&&G.L(),t=L&&L.trenches&&L.trenches[0];if(t&&G.trenchZ)z=G.trenchZ(t,0)+.9}catch(e){}M.base={x:0,z};
  for(const g of M.fx.trPool)G.scene.add(g.m);draw()}
function close(battle){G.vrMenu=false;if(!M)return;M.panel.parent&&M.panel.parent.remove(M.panel);M.laser.parent&&M.laser.parent.remove(M.laser);M.dot.parent&&M.dot.parent.remove(M.dot);for(const g of M.fx.trPool){g.on=0;g.m.visible=false;g.m.parent&&g.m.parent.remove(g.m)}M.busy=false}
const ray=new THREE.Raycaster(),Q=new THREE.Quaternion(),O=new V3(),D=new V3();
function tick(rig,xc,ctl){if(!M)return;const now=performance.now(),dt=Math.min(.05,(now-M.last)/1000);M.last=now;
  const y=G.H(M.base.x,M.base.z);rig.position.set(M.base.x,y,M.base.z);rig.rotation.set(0,0,0);rig.updateMatrixWorld(true);
  if(M.panel.parent!==rig){rig.add(M.panel);M.panel.position.set(0,1.38,-1.25);M.panel.rotation.set(-.08,0,0)}
  // the pointer: a red line from the right controller; where it meets the panel, a dot and the button under it
  const c=ctl.right&&ctl.right.ray;let hov=null;
  if(c){if(M.laser.parent!==c)c.add(M.laser);c.updateMatrixWorld(true);c.getWorldPosition(O);c.getWorldQuaternion(Q);D.set(0,0,-1).applyQuaternion(Q);ray.set(O,D);const h=ray.intersectObject(M.panel)[0];
    if(h&&h.uv){M.laser.scale.z=h.distance;if(M.dot.parent!==G.scene)G.scene.add(M.dot);M.dot.position.copy(h.point).addScaledVector(D,-.004);M.dot.quaternion.copy(M.panel.getWorldQuaternion(new THREE.Quaternion()));M.dot.visible=true;
      const px=h.uv.x*W,py=(1-h.uv.y)*H;for(const b of M.btns)if(px>=b.X&&px<=b.X+b.w&&py>=b.Y&&py<=b.Y+b.h){hov=b.id;break}}else{M.laser.scale.z=3;M.dot.visible=false}}
  if(hov!==M.hover){M.hover=hov;draw()}
  // the trigger chooses
  let tr=false;const S=G.vr.session&&G.vr.session();if(S)for(const s of S.inputSources)if(s.handedness==='right'&&s.gamepad&&s.gamepad.buttons[0]&&s.gamepad.buttons[0].pressed)tr=true;
  if(tr&&!M.trig&&hov&&!M.busy)act(hov);M.trig=tr;
  fxTick(dt)}
// after a battle in VR: back to the trench and the menu, not out of the headset
G._vrBattleOverOld=async function(){if(G.vrMenu||(M&&M.busy))return;if(M){M.busy=true;M.page='loading';M.msg='Back to the line';M.sub='';M.prog=.5;draw()}try{G.vrMenu=true;await NML.toMenu();open()}catch(e){console.error(e);G.vr.end()}finally{if(M)M.busy=false}};
// in VR the ride up to the front is skipped: you arrive in the line
const _rd=G.render;G.render=function(){try{if(G.vr&&G.vr.on()&&NML.state()==='intro'&&G.skipIntro)G.skipIntro()}catch(e){}return _rd.apply(this,arguments)};
// on the title screen of a headset: a button straight into VR
setInterval(()=>{try{const D=G.device||{},ti=document.getElementById('title');if(!D.xr||!ti||document.getElementById('tvr'))return;const b=document.createElement('button');b.id='tvr';b.type='button';b.textContent='Play in VR';b.style.cssText="font:400 26px/1 'Bebas Neue',sans-serif;letter-spacing:.08em;padding:14px 40px;margin-left:12px;background:#e8e2d0;color:#1a1a18;border:0;border-radius:4px;cursor:pointer";b.onclick=()=>{G.vrWant=1;const go=document.getElementById('tgo');if(go)go.click();else ti.classList.remove('on');G.banner&&G.banner('Playing in VR','Choose your war here, the same as on a computer. The headset turns on when you deploy.')};const go=document.getElementById('tgo');go&&go.after(b)}catch(e){}},600);
G.vrMenuOpen=open;G.vrMenuClose=()=>close(false);G.vrMenuTick=tick;G.vrM=()=>M;
})();
