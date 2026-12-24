/* No Man's Land — the firing range in camp, as each age had it. Swordsmen cut at the palus, a post as tall as a man (Roman recruits
   drilled at it with wooden swords twice their weight). Archers shoot at straw butts. Musketeers fire at whitewashed boards the size of
   a man. Riflemen of the world wars shoot at printed bull's-eyes on frames, with sandbagged butts behind. Modern soldiers shoot at
   pop-up silhouettes that drop when hit. You get practice rounds at the firing point; they are taken back when you leave it. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU,A=NMLA,V3=THREE.Vector3,PI=Math.PI;
let RG=null;
const era=()=>G.war?G.war.era:4;
function wtype(){const W=NMLDATA.WEAPONS[G.pw&&G.pw()];return W?W.type:null}
function style(){const e=era(),t=wtype();if(e===0&&G.war&&G.war.tac==='legion')return'palus';if(t==='bow'||t==='xbow')return'butts';if(e<=1||!t)return'palus';if(e<=3)return'boards';if(e<=5)return'bulls';return'popup'}
function canvasTex(W,H,f){if(typeof document==='undefined'||!document.createElement)return null;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext&&c.getContext('2d');if(!x)return null;f(x,W,H);const t=new THREE.CanvasTexture(c);t.userData={x,W,H};return t}
const faceTex={
  bull:()=>canvasTex(256,256,(x,W)=>{x.fillStyle='#f2eee0';x.fillRect(0,0,W,W);for(const[r,c]of[[.46,'#f2eee0'],[.36,'#f2eee0'],[.26,'#111'],[.16,'#111'],[.07,'#f2eee0']]){x.fillStyle=c;x.beginPath();x.arc(W/2,W/2,r*W,0,7);x.fill();x.strokeStyle=c==='#111'?'#f2eee0':'#111';x.lineWidth=2;x.stroke()}}),
  board:()=>canvasTex(128,256,(x,W,H)=>{x.fillStyle='#e8e2d0';x.fillRect(0,0,W,H);x.fillStyle='#1a1a1a';x.beginPath();x.arc(W/2,H*.38,W*.22,0,7);x.fill();x.strokeStyle='rgba(90,70,50,.4)';for(let i=0;i<5;i++){x.beginPath();x.moveTo(i*W/5,0);x.lineTo(i*W/5,H);x.stroke()}}),
  boss:()=>canvasTex(256,256,(x,W)=>{x.fillStyle='#c8b070';x.fillRect(0,0,W,W);for(const[r,c]of[[.48,'#f0ece0'],[.38,'#1a1a1a'],[.28,'#3a5aa8'],[.18,'#b02a20'],[.08,'#e8c030']]){x.fillStyle=c;x.beginPath();x.arc(W/2,W/2,r*W,0,7);x.fill()}}),
  sil:()=>canvasTex(128,256,(x,W,H)=>{x.fillStyle='rgba(0,0,0,0)';x.clearRect(0,0,W,H);x.fillStyle='#4a5236';x.beginPath();x.arc(W/2,H*.16,W*.2,0,7);x.fill();x.beginPath();x.moveTo(W*.1,H);x.lineTo(W*.12,H*.42);x.quadraticCurveTo(W/2,H*.3,W*.88,H*.42);x.lineTo(W*.9,H);x.fill()})};
/* ---------------- building it ---------------- */
function site(K,len){// a clear strip: firing point and a lane out to the furthest target
  const C=G.lifeWorld.state();const cand=[];for(const fx of[-46,46,-62,62,-30,30])for(const fz of[-40,-20,0,20,40])for(const dx of[-1,1])cand.push([fx,fz,dx]);
  for(const[fx,fz,dx]of cand){let ok=true;for(let d=-3;d<=len+6&&ok;d+=3){const x=fx+dx*d;for(const o of[-4,0,4])if(K.blocked(x,fz+o,1.2)){ok=false;break}}if(ok)return{fx,fz,dx}}
  return{fx:-46,fz:30,dx:-1}}
function build(){RG=null;if(!G.lifeWorld||!G.lifeWorld.inCamp())return;const K=G.lifeWorld.kit,st=style(),e=era();
  const D={palus:[3.2],butts:[18,30,45],boards:[25,45,70],bulls:[50,100,150],popup:[25,50,100,150]}[st];const len=D[D.length-1];const s=site(K,len),g=K.grp();
  const yaw=s.dx>0?-PI/2:PI/2;     // targets face back toward the firing point
  RG={st,s,g,T:[],shots:0,hits:0,track:[],saved:null,on:false,need:st==='palus'?12:5,swing:0};
  const fy=G.H(s.fx,s.fz);
  // the firing point: a line on the ground and lane pegs; a table with the practice rounds; the range flag
  if(st!=='palus'){K.box(.08,.03,10,K.mat(0xe8e2c8),g,s.fx,fy+.02,s.fz);const tb=s.fx-s.dx*2.2;K.table?K.table(g,tb,G.H(tb,s.fz+3),s.fz+3,1.2,.6):K.box(1.2,.8,.6,K.mat(0x6a4a2e,'wood'),g,tb,G.H(tb,s.fz+3)+.4,s.fz+3);
    for(let i=0;i<4;i++)K.box(.18,.12,.3,K.mat(e>=4?0x4a5236:0x6a4a2e,'wood'),g,tb-.4+i*.25,G.H(tb,s.fz+3)+.86,s.fz+3);
    const pole=A.cyl(.04,.04,5,K.mat(0x6a4a2e,'wood'),g,s.fx-s.dx*3,fy+2.5,s.fz-5,6);const fl=K.box(.02,.7,1.1,new THREE.MeshStandardMaterial({color:0xb02a20,roughness:.9,side:THREE.DoubleSide}),g,s.fx-s.dx*3,fy+4.6,s.fz-5.55);RG.flag=fl}
  const lanes=[-3,0,3];
  D.forEach((d,di)=>lanes.forEach((lo,li)=>{if(st!=='palus'&&li!==di%lanes.length)return;const x=s.fx+s.dx*d,z=s.fz+lo,y=G.H(x,z);let t=null;
    if(st==='palus'){const p=A.cyl(.12,.14,1.85,K.mat(0x7a5a38,'wood'),g,x,y+.92,z,10);for(let k=0;k<6;k++)K.box(.27,.02,.27,K.mat(0x5a3a22,'wood'),g,x,y+.4+k*.25,z).rotation.y=k;t={x,y,z,c:new V3(x,y+1.2,z),post:p,hw:.14,hh:.9}}
    else{const fn=st==='bulls'?'bull':st==='boards'?'board':st==='butts'?'boss':'sil',tex=faceTex[fn](),w=st==='bulls'?1.2:st==='boards'?.55:st==='butts'?1.2:.5,h=st==='bulls'?1.2:st==='boards'?1.75:st==='butts'?1.2:1.0;
      const holder=new THREE.Group();holder.position.set(x,y,z);holder.rotation.y=yaw;g.add(holder);const face=new THREE.Group();holder.add(face);
      const base=st==='butts'?.35:st==='bulls'?.9:st==='popup'?.05:.0;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:tex?0xffffff:0xe8e2d0,map:tex,roughness:.95,transparent:fn==='sil',alphaTest:fn==='sil'?.5:0,side:THREE.DoubleSide}));m.position.set(0,base+h/2,.03);face.add(m);
      if(st==='butts'){const bs=A.cyl(.62,.62,.35,K.mat(0xc8b070,'burlap'),face,0,base+h/2,-.15,18);bs.rotation.x=PI/2;for(const a of[-1,1]){const l=K.box(.06,1.4,.06,K.mat(0x6a4a2e,'wood'),holder,a*.45,.6,-.4);l.rotation.x=-.3}}
      if(st==='bulls'){for(const a of[-1,1])K.box(.08,2.3,.08,K.mat(0x6a4a2e,'wood'),holder,a*.64,1.15,0);// the frame, and sandbags behind
        for(let r=0;r<5;r++)for(let c=0;c<4;c++)K.box(.62,.28,.36,K.mat(0x8a7a58,'burlap'),holder,-.95+c*.64+(r%2)*.3,.14+r*.28,-2.2)}
      if(st==='boards')K.box(.08,.5,.08,K.mat(0x6a4a2e,'wood'),holder,0,-.1,-.05);
      if(st==='popup'){K.box(.6,.3,.4,K.mat(0x3a3a34,'metal'),holder,0,.15,-.25);K.box(1.4,.35,.4,K.mat(0x8a7a58,'burlap'),holder,0,.17,.45)}
      t={x,y,z,c:new V3(x,y+base+h/2,z),n:new V3(-s.dx,0,0),hw:w/2,hh:h/2,face,mesh:m,tex,d,up:1,downT:0,st}}
    RG.T.push(t)}));
  // the thing you use: at the firing point (or the post)
  const ax=st==='palus'?s.fx+s.dx*2:s.fx-s.dx*1.2,az=st==='palus'?s.fz:s.fz+2;
  RG.th=G.lifeWorld.thing({x:ax,y:G.H(ax,az)+1,z:az,r:2.6,kind:'range',duty:'range',verb:st==='palus'?'drill at the palus with your sword':'draw practice rounds and shoot',act:use});
  RG.fp={x:s.fx,z:s.fz}}
const _c=()=>G.lifeWorld&&G.lifeWorld.camp;let wrapped=false;
function wrap(){if(wrapped||!G.lifeWorld)return;wrapped=true;const c=G.lifeWorld.camp;G.lifeWorld.camp=function(){const r=c.apply(this,arguments);try{build()}catch(e){console.error(e)}return r}}
/* ---------------- using it ---------------- */
function needArms(){const R=G.routine&&G.routine._R&&G.routine._R();return R&&R.steps.find(s=>s.id==='arms'&&!s.done)}
function use(){if(!RG)return;if(needArms()){G.banner&&G.banner('Not yet','Take your weapon from the rack in your tent first.');return}
  if(RG.st==='palus'){RG.on=true;P.noMelee=false;G.banner&&G.banner('The palus','Draw your sword ('+(G.keyName?G.keyName('slot1'):'2')+') and cut at the post with the left mouse button: head, flank, legs. '+RG.need+' good strokes.');return}
  const W=NMLDATA.WEAPONS[G.pw()];if(!W){return}if(!RG.saved)RG.saved={mag:P.mag,res:P.res,gren:P.gren,drawn:drawn()};
  const n=W.type==='bow'||W.type==='xbow'?12:W.mag>=20?W.mag*2:Math.max(10,W.mag*3);P.mag=W.mag;P.res=n-W.mag;RG.on=true;P.noMelee=false;AU.mech&&AU.mech('rounds');
  const tip={butts:'Shoot at the straw butts: 18, 30 and 45 metres.',boards:'Fire at the boards: 25, 45 and 70 metres. Mind the smoke.',bulls:'Fire at the bull\'s-eyes: 50, 100 and 150 metres. Aim at the bottom of the black.',popup:'Targets come up at 25 to 150 metres. Hit them and they drop.'}[RG.st];
  G.banner&&G.banner('On the range',tip+' Hit '+RG.need+'. Stay on the firing point: the rounds go back when you leave.')}
function drawn(){const R=G.routine&&G.routine._R&&G.routine._R();return!!(R&&R.steps&&R.steps.find(s=>s.id==='draw'&&s.done))}
function leave(){if(!RG||!RG.saved)return;if(drawn()&&!RG.saved.drawn){const R=G.routine._R(),a=R&&R.ammo;if(a){P.mag=a.mag;P.res=a.res;P.gren=a.gren}}else{P.mag=RG.saved.mag;P.res=RG.saved.res;P.gren=RG.saved.gren}RG.saved=null;RG.on=false;G.banner&&G.banner('Off the range','Your practice rounds are handed back.')}
// every shot you fire on the range is followed until it hits a target or ends
const _fb=G.fireBullet;G.fireBullet=function(o){const b=_fb.apply(this,arguments);if(RG&&RG.on&&o&&o.owner===G.PT){RG.shots++;RG.track.push({b,p:new V3(o.x,o.y,o.z)})}return b};
const q=new V3(),dv=new V3();
function hit(t,pt,b){// a hole where it went in, a ring score, and the target drops if it is a pop-up
  RG.hits++;const lx=(pt.z-t.c.z)*(t.n.x>0?-1:1),ly=pt.y-t.c.y,r=Math.hypot(lx/t.hw,ly/t.hh);
  if(t.tex){const x=t.tex.userData.x,W=t.tex.userData.W,H=t.tex.userData.H,u=(lx/(t.hw*2)+.5)*W,v=(.5-ly/(t.hh*2))*H;x.fillStyle='#000';x.beginPath();x.arc(u,v,b&&b.kind==='arrow'?5:3,0,7);x.fill();t.tex.needsUpdate=true}
  if(b&&b.kind==='arrow'&&b.mesh){const m=b.mesh.clone();m.position.copy(pt);RG.g.add(m)}
  AU.mech&&AU.mech(t.st==='popup'?'slap':'drop',pt.x,pt.y,pt.z);
  if(t.st==='popup'){t.up=0;t.downT=2.5+Math.random()*2}
  const ring=t.st==='popup'?'down':r<.16?'bull':r<.35?'inner':r<.55?'magpie':'outer';
  if(G.toast)G.toast(`${t.d} m: ${ring}`);RG.last=`${t.d} m · ${ring}`;hud();done()}
function done(){const R=G.routine&&G.routine._R&&G.routine._R();if(RG.hits>=RG.need&&!RG.passed){RG.passed=1;G.banner&&G.banner('Range: passed',RG.st==='palus'?'The instructor nods. "Again tomorrow."':'Your group is good enough. '+RG.hits+' hits from '+RG.shots+' shots.');G.routine&&G.routine._done&&G.routine._done('range')}}
let el=null;function hud(){if(!el){if(!document.createElement)return;el=document.createElement('div');el.style.cssText='position:fixed;right:24px;top:120px;z-index:30;pointer-events:none;font:600 13px/1.4 system-ui,sans-serif;color:#efe6cf;text-shadow:0 1px 2px #000;text-align:right';document.body.appendChild(el)}
  if(!RG||!RG.on){el.style.display='none';return}el.style.display='block';el.innerHTML=RG.st==='palus'?`Palus: ${RG.hits} / ${RG.need} strokes`:`Range: ${RG.hits} hits / ${RG.shots} shots<br><span style="opacity:.8">${RG.last||''}</span>`}
function tick(dt){if(!RG)return;if(!G.lifeWorld.inCamp()){RG=null;hud();return}
  if(RG.flag)RG.flag.rotation.y=Math.sin(G.time*1.7)*.15;
  // bullets and arrows against the targets
  for(let i=RG.track.length-1;i>=0;i--){const tr=RG.track[i],b=tr.b;const live=G.bullets.includes(b);const np=b.p;
    for(const t of RG.T){if(!t.n||(t.st==='popup'&&!t.up))continue;const da=(tr.p.x-t.c.x)*t.n.x,db=(np.x-t.c.x)*t.n.x;if(da>0&&db<=0){const k=da/(da-db);q.copy(tr.p).lerp(np,k);
        if(Math.abs(q.z-t.c.z)<=t.hw&&Math.abs(q.y-t.c.y)<=t.hh){hit(t,q.clone(),b);RG.track.splice(i,1);if(live){const j=G.bullets.indexOf(b);if(j>=0){if(b.mesh)G.world.remove(b.mesh);G.bullets.splice(j,1)}}break}}}
    if(RG.track[i]===tr){tr.p.copy(np);if(!live||b.life>4)RG.track.splice(i,1)}}
  for(const t of RG.T)if(t.st==='popup'){if(!t.up){t.downT-=dt;if(t.downT<=0){t.up=1;AU.mech&&AU.mech('lever',t.x,t.y,t.z)}}t.face.rotation.x+=((t.up?0:-PI/2)-t.face.rotation.x)*Math.min(1,dt*(t.up?6:12))}
  // the palus: a sword stroke that lands on the post
  if(RG.st==='palus'&&RG.on){if(P.state==='swing'&&P.st>.4&&!RG.swing){RG.swing=1;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
      for(const t of RG.T){const dx=t.x-P.x,dz=t.z-P.z,d=Math.hypot(dx,dz);if(d<1.9&&(dx*fx+dz*fz)/d>.6){RG.hits++;AU.metal&&AU.metal(t.x,t.y+1.2,t.z);t.post.rotation.z=.05;setTimeout(()=>{t.post.rotation.z=0},120);RG.last='';hud();done();break}}}
    if(P.state!=='swing')RG.swing=0}
  // the rounds go back when you walk off
  if(RG.saved&&Math.hypot(P.x-RG.fp.x,P.z-RG.fp.z)>9)leave();hud()}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{wrap();tick(dt)}catch(e){console.error(e)}return r};
wrap();
G.range={state:()=>RG,build};
})();
