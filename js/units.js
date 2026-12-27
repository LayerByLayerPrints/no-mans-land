/* No Man's Land — soldiers: skinned models, animation, ballistics, tactics AI */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,{ERAS}=NMLDATA,V3=THREE.Vector3;
const rand=G.rand,clamp=G.clamp,lerp=G.lerp,ri=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const angDiff=(a,b)=>{let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d};G.angDiff=angDiff;
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283*v)};

/* ---------------- NPC weapons ---------------- */
const NW={
  bow:{spd:48,cd:[3.2,4.6],mag:1,rl:0,dmg:45,spread:.022,proj:'arrow'},
  xbow:{spd:62,cd:[5,7],mag:1,rl:4.5,dmg:60,spread:.016,proj:'arrow'},
  musket:{spd:400,cd:[1,1],mag:1,rl:13,dmg:70,spread:.03,kind:'musket'},
  breech:{spd:420,cd:[1,1],mag:1,rl:3.4,dmg:60,spread:.018,kind:'breech'},
  bolt:{spd:740,cd:[1.6,2.6],mag:5,rl:4,dmg:60,spread:.012,kind:'bolt'},
  semi:{spd:800,cd:[.45,.9],mag:8,rl:3,dmg:42,spread:.014,kind:'semi'},
  ar:{spd:880,cd:[.09,.12],mag:30,rl:3,dmg:30,spread:.019,burst:[3,5],bcd:[.7,1.5],kind:'ar'},
  mg:{spd:790,cd:[.085,.1],mag:150,rl:7,dmg:32,spread:.03,burst:[7,14],bcd:[.8,1.8],kind:'mg'}
};
G.NW=NW;

/* ---------------- skinned soldier cache ---------------- */
const BONES=['root','hips','lth','lkn','lft','rth','rkn','rft','spine','neck','head','lsh','lel','lhd','rsh','rel','rhd','shield','wpn'];
const cache=new Map();let MA,MB,MS;
function mats(){if(MA)return;const T=A.tex;MA=new THREE.MeshStandardMaterial({vertexColors:true,map:T.fabric,normalMap:T.fabricN,normalScale:new THREE.Vector2(.9,.9),roughness:.93,skinning:true});MB=new THREE.MeshStandardMaterial({vertexColors:true,map:T.metal,normalMap:T.metalN,normalScale:new THREE.Vector2(.3,.3),roughness:.38,metalness:.75,skinning:true});
  MS=new THREE.MeshStandardMaterial({vertexColors:true,map:T.skin,normalMap:T.skinN,normalScale:new THREE.Vector2(.35,.35),roughness:.5,metalness:0,emissive:new THREE.Color(0x2a0e06),emissiveIntensity:.35,skinning:true});G.soldierMats=[MA,MB,MS]}
function build(o){
  mats();const key=[o.team,o.era,o.weapon,o.gun||'',o.shield,o.helm,o.skin,o.len,o.bay,o.drum,o.kit,o.uni,o.leg,o.hc,o.dress?o.dress.key:'',o.kv||0,G.charLook?G.charLook():'',G.set&&G.set.look||''].join('|');let e=cache.get(key);
  if(!e){const b=A.soldier(o),J=Object.assign({root:b.root},b.J);b.root.updateMatrixWorld(true);
    const name=new Map();for(const k of BONES)if(J[k])name.set(J[k],k);
    const parts=[[],[],[]];
    b.root.traverse(m=>{if(!m.isMesh)return;let p=m.parent,bi=0;while(p){if(name.has(p)){bi=BONES.indexOf(name.get(p));break}p=p.parent}
      parts[m.material.metalness>.5?1:m.material.userData.skin?2:0].push({geo:m.geometry,matrix:m.matrixWorld,color:m.material.color,bone:bi})});
    const cnt=L=>L.reduce((s,p)=>s+(p.geo.index?p.geo.index.count:p.geo.attributes.position.count),0),n0=cnt(parts[0]),n1=cnt(parts[1]);
    const geo=G.merge(parts[0].concat(parts[1],parts[2]));const tot=geo.index?geo.index.count:geo.attributes.position.count;geo.addGroup(0,n0,0);geo.addGroup(n0,n1,1);geo.addGroup(n0+n1,tot-n0-n1,2);geo.userData.keep=1;
    const rest=BONES.map(k=>{const j=J[k];if(!j||k==='root')return k==='root'?{p:new V3(),q:new THREE.Quaternion(),parent:null}:null;return{p:j.position.clone(),q:j.quaternion.clone(),parent:BONES.indexOf(name.get(j.parent))}});
    b.root.traverse(m=>{if(m.isMesh)m.geometry.dispose()});
    e={geo,rest};cache.set(key,e)}
  const bones=BONES.map(n=>{const b=new THREE.Bone();b.name=n;return b});
  e.rest.forEach((r,i)=>{if(i===0)return;if(!r){bones[0].add(bones[i]);return}bones[i].position.copy(r.p);bones[i].quaternion.copy(r.q);(bones[r.parent]||bones[0]).add(bones[i])});
  const sm=new THREE.SkinnedMesh(e.geo,[MA,MB,MS]);sm.add(bones[0]);sm.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones);sm.bind(sk);
  sm.castShadow=true;sm.receiveShadow=true;sm.frustumCulled=false;
  const J={};BONES.forEach((n,i)=>J[n]=bones[i]);J.wpnRest=bones[18].position.clone();return{root:sm,J};
}
const ANCH={};
function anchors(type,len,gun){const k=type+'|'+(len||0)+'|'+(gun||'');if(ANCH[k])return ANCH[k];const w=(gun&&A.gunModel&&A.gunModel(gun))||A.weapon(type,{len:len||.6});const P=w.userData.P;w.updateMatrixWorld(true);
  const f=v=>{if(!v)return null;const q=v.getWorldPosition(new V3());return new V3(-q.x,q.y,-q.z)};const F=(v,d)=>f(v)||d.clone();
  const r={grip:F(P.grip,new V3()),fore:F(P.fore,new V3()),muzzle:F(P.muzzle,new V3(0,.03,.8))};
  // the parts the hands work during a reload: magazine well, bolt or charging handle, lock, breech
  const bo=f(P.bolt)||f(P.lever)||new V3(0,.05,-.12);r.bolt=bo;r.boltH=bo.clone().add(new V3(-.06,0,0));r.mag=f(P.mag)||r.grip.clone().lerp(r.fore,.35).add(new V3(0,-.04,0));
  r.magUp=r.mag.y>.04;r.cock=f(P.cock)||bo.clone();r.top=bo.clone().add(new V3(0,.06,.05));w.traverse(o=>o.geometry&&o.geometry.dispose());return ANCH[k]=r}

/* ---------------- spawning ---------------- */
G.units=[];let uid=1;
function loadout(role,era,team){const NG=window.NMLGUNS;
  switch(role){
  case'archer':return{weapon:era===1&&Math.random()<.4?'xbow':'bow'};
  case'melee':return{weapon:'sword',len:era?.78:.55,shield:era===0?'round':Math.random()<.7?'kite':null,melee:1};
  case'spear':return{weapon:'spearlong',shield:'round',melee:1,spear:1};
  case'jav':return{weapon:'sword',len:.55,shield:'rect',melee:1,jav:1};
  case'officer':return{weapon:'sword',len:.8,melee:1};
  case'drummer':return{weapon:null,drum:1};
  case'mg':{const gn=NG&&G.war?NG.pickGun(G.war,team,'mg'):null;return{weapon:'mg',gun:gn}}
  default:{let w=ERAS[era].w,gn=NG&&G.war&&era>=2?NG.pickGun(G.war,team,'rifle'):null;if(gn){const f=NG.famOf(gn);w=f==='smg'?'ar':f}
    const fam=gn?NG.famOf(gn):w;return{weapon:w,gun:gn,bay:era>=2&&era<=5&&(fam==='musket'||fam==='breech'||fam==='bolt'||fam==='semi')}}}
}
// a soldier for menu previews, built and posed exactly like the ones on the battlefield
G.previewSoldier=function(war,div,team=0){const era=war.era;const id=div?div.id:'inf';const role=id==='arch'||id==='char'?'archer':id==='mg'?'mg':(era<=1&&id!=='art')?(war.tac==='phalanx'?'spear':'melee'):(id==='lt'||id==='snp'||id==='sharp')?'rifle':'rifle';
  const keepW=G.war,keepU=G.units.slice(),keepWorld=G.world.children.slice();G.war=war;let u;
  try{u=G.spawn(team,role,0,0,{style:'hold',dressDiv:team===0?(div||null):null});if(div&&div.w&&role==='rifle'&&NMLDATA.WEAPONS[div.w])u.prevW=NMLDATA.WEAPONS[div.w].type;
    u.mv=0;u.aimB=id==='snp'||id==='sharp'?1:.0;u.aimP=0;u.look=0;u.st=0;for(let k=0;k<12;k++)animate(u,1/30)}
  finally{G.war=keepW;G.units.length=0;G.units.push(...keepU);for(const c of G.world.children.slice())if(!keepWorld.includes(c))G.world.remove(c)}
  return{root:u.root,role,J:u.J}};
// rebuild a soldier with changed kit (a helmet put on, for one): same place, same pose, new model
G.redress=(u,patch)=>{if(!u||!u.bo)return;const bo=Object.assign({},u.bo,patch),m=build(bo),old=u.root;m.root.position.copy(old.position);m.root.rotation.copy(old.rotation);m.root.scale.copy(old.scale);
  if(old.parent){old.parent.add(m.root);old.parent.remove(old)}u.root=m.root;u.J=m.J;u.bo=bo;for(let k=0;k<3;k++)animate(u,1/30)};
// G.flip: you fight for the other side. Who is friend and foe does not change (you are always team 0); what each side wears and carries does.
G.flip=0;G.uniform=(war,team)=>NMLDATA.uniFor?NMLDATA.uniFor(war,team^G.flip):null;
G.spawn=function(team,role,x,z,o={}){
  const war=G.war,era=war.era,E=ERAS[era],lo=loadout(role,era,team),vt=team^G.flip;
  let helm=war.h||E.helm;if(role==='officer'&&era===2)helm=war.h==='shako'?'shako':'tricorn';if(era===4&&!war.h&&vt===1)helm='stahl';
  if(war.n==='World War I'&&vt===1)helm='stahl';
  let legC=vt?new THREE.Color(E.leg).offsetHSL(0,-.05,-.04).getHex():E.leg,uni=E.uni[vt],hc=null;
  const U=G.uniform(war,team);if(U){uni=U.u;if(U.l!=null)legC=U.l;else if(era>0)legC=new THREE.Color(U.u).multiplyScalar(.85).getHex();helm=U.h;hc=U.hc==null?null:U.hc;}
  // the player's own unit dresses for its job: marines, paratroopers, riflemen land together; the rest is your own kit
  const dv=o.dressDiv!==undefined?(G.flip?null:o.dressDiv):(team===0&&!G.flip&&G.div&&['mar','para','aa','lt','sharp'].includes(G.div.id)&&(role==='rifle'||role==='mg')?G.div:null);
  const D=dv?NMLDATA.dressFor(war,dv):null;let kit=E.kit;if(D){if(D.u!=null)uni=D.u;if(D.l!=null)legC=D.l;else if(D.u!=null&&era>0)legC=new THREE.Color(D.u).multiplyScalar(.85).getHex();if(D.h)helm=D.h;if(D.hc!=null)hc=D.hc;if(D.kit)kit=D.kit}
  const helm0=helm;if(o.helm!==undefined)helm=o.helm;const bo={team:vt,era,weapon:lo.weapon,gun:lo.gun,len:lo.len,shield:lo.shield,helm,kit,dress:D,skin:ri(0,5),uni,leg:legC,hc,bay:lo.bay,drum:lo.drum,kv:lo.gun?ri(0,4):0};const m=build(bo);
  const y=G.H(x,z);m.root.position.set(x,y,z);G.world.add(m.root);
  const nw=NW[lo.weapon]?(lo.gun&&window.NMLGUNS?window.NMLGUNS.nwFor(NW[lo.weapon],lo.gun):NW[lo.weapon]):null;
  const u={id:uid++,team,role,x,z,y,vx:0,vz:0,yaw:o.yaw!=null?o.yaw:team?0:Math.PI,root:m.root,J:m.J,hp:100,alive:true,lo,w:lo.weapon,nw,mag:nw?nw.mag:0,
    mv:0,ph:rand(0,6),st:o.st||0,stB:o.st===1?1:0,prB:o.st===2?1:0,aimB:0,aimP:0,look:0,fireK:0,relT:-1,relD:1,swT:-1,thT:-1,hitK:0,drawK:0,pose:'ready',
    ai:{style:o.style||'hold',t:0,cd:rand(.5,2.5),tgt:null,vis:false,pt:rand(0,.6),supp:0,goal:o.goal||null,post:o.post||null,cover:null,shots:0,hide:0,burst:nw&&nw.burst?ri(nw.burst[0],nw.burst[1]):0,phase:'',visT:0,lastSeen:null,hold:false},
    sq:null,caps:[],jav:lo.jav?2:0,gren:(era>=4&&role==='rifle'&&Math.random()<.55)?1:0,smokeG:(era>=5&&role==='rifle'&&Math.random()<.3)?1:0,
    anch:lo.weapon?anchors(lo.weapon,lo.len,lo.gun):null,load:lo.gun&&window.NMLGUNS?window.NMLGUNS.loadOf(lo.gun):lo.weapon==='musket'?'muzzle':lo.weapon==='breech'?'single':lo.weapon==='bolt'?'strip':lo.weapon==='mg'?'belt':'mag',gk:G.war&&window.NMLGUNS?window.NMLGUNS.grenadeKind(G.war,team):'mills',firedT:-99,run:lo.melee?4.6:3.6,born:G.time};
  {const hs=rand(.94,1.06),bw=rand(.94,1.08);m.root.scale.set(hs*bw,hs,hs*bw)}
  u.bo=bo;u.helm0=helm0;m.root.rotation.y=u.yaw;G.units.push(u);return u;
};
G.clearUnits=function(){for(const u of G.units)G.world&&G.world.remove(u.root);G.units=[];G.bullets.forEach(b=>b.mesh&&G.world.remove(b.mesh));G.bullets=[];G.grenades.forEach(g=>G.world.remove(g.mesh));G.grenades=[];G.shells=[];G.stuck.forEach(s=>s.parent&&s.parent.remove(s));G.stuck=[];G.clearDrops&&G.clearDrops()};

/* ---------------- animation ---------------- */
const _v=new V3(),_q=new THREE.Quaternion(),DOWN=new V3(0,-1,0),_m=new THREE.Matrix4();
function ik(sh,el,S,T,pole,a=.3,b=.29){
  const d=_v.copy(T).sub(S);let L=d.length();L=clamp(L,.05,a+b-.002);d.normalize();
  const ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);
  const pp=pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
  const up=d.clone().multiplyScalar(ca).add(pp.multiplyScalar(sa));
  sh.quaternion.setFromUnitVectors(DOWN,up);
  const E=S.clone().addScaledVector(up,a),f=T.clone().sub(E).normalize().applyQuaternion(_q.copy(sh.quaternion).invert());
  el.quaternion.setFromUnitVectors(DOWN,f);
}
const RS=new V3(-.22,.42,0),LS=new V3(.22,.42,0),RP=new V3(-.7,-1,-.35),LP=new V3(.7,-1,-.35);
/* ---------------- reloads and grenade throws: the drill of each weapon, hand by hand ---------------- */
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function kv(K,t){if(t<=K[0][0])return K[0][1].clone();for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i],e=sm(0,1,(t-a[0])/Math.max(1e-4,b[0]-a[0]));return a[1].clone().lerp(b[1],e)}return K[K.length-1][1].clone()}
const PL=new V3(.12,-.05,.2),PR=new V3(-.14,-.05,.17),MOUTH=new V3(-.03,.57,.13),CHEST=new V3(.02,.3,.32),WIND=new V3(-.34,.62,-.18),REL=new V3(-.12,.68,.45),FOL=new V3(.12,.1,.42);
const g2=(A_,v,d)=>(d?v.clone().add(d):v.clone()).applyMatrix4(_m);
// [time, sound] for each drill
const RSND={mag:[[.18,'out'],[.7,'in'],[.85,'bolt']],topmag:[[.18,'out'],[.7,'in'],[.85,'bolt']],pan:[[.2,'out'],[.68,'in'],[.85,'bolt']],belt:[[.16,'out'],[.6,'in'],[.73,'click'],[.9,'bolt']],
  hopper:[[.3,'in'],[.6,'in'],[.85,'lever']],strip:[[.09,'bolt'],[.47,'in'],[.57,'in'],[.86,'bolt']],enbloc:[[.12,'bolt'],[.57,'in'],[.62,'bolt']],single:[[.12,'lever'],[.57,'in'],[.78,'lever'],[.9,'cock']],
  muzzle:[[.17,'click'],[.41,'out'],[.6,'ram'],[.7,'ram'],[.88,'cock']]};
// how the weapon is held while it is reloaded: [x,y,z, rx,ry,rz] in the chest frame
const RHOLD={mag:[-.05,.22,.3,.3,.1,.55],topmag:[-.05,.2,.3,.25,.1,-.35],pan:[-.05,.2,.3,.25,.1,-.25],belt:[-.04,.2,.32,.15,0,.15],hopper:[-.04,.2,.32,.15,0,.1],
  strip:[-.08,.12,.3,-.45,.25,.2],enbloc:[-.08,.12,.3,-.4,.25,.2],single:[-.07,.14,.3,-.35,.25,.15]};
const BASE=[-.02,.16,.3,.55,.55,.25],_th=[0,0,0,0,0,0];
function relHold(u,p,r){const k=u.relT,L=u.load;let T;
  if(L==='muzzle'){const v=sm(.2,.3,k);const a=[-.02,.06,.32,-.15,.45,.05],b=[.02,-.05,.32,-1.42,0,.05];for(let i=0;i<6;i++)_th[i]=lerp(a[i],b[i],v);T=_th}
  else T=RHOLD[L]||RHOLD.mag;
  const e=Math.min(sm(0,.1,k),1-sm(.88,1,k));p.set(lerp(BASE[0],T[0],e),lerp(BASE[1],T[1],e),lerp(BASE[2],T[2],e));r.set(lerp(BASE[3],T[3],e),lerp(BASE[4],T[4],e),lerp(BASE[5],T[5],e))}
function reloadHands(u,A_,g,f){const k=u.relT,L=u.load,out={r:g,l:f,pr:null,pl:null};
  if(L==='mag'||L==='topmag'||L==='pan'){const up=A_.magUp||L!=='mag',s=up?1:-1;
    const MW=g2(A_,A_.mag),MO=g2(A_,A_.mag,new V3(0,s*.15,.02)),MD=g2(A_,A_.mag,new V3(.05,s*.05-.15,.08)),BO=g2(A_,A_.boltH),BB=g2(A_,A_.boltH,new V3(0,0,-.07));
    out.l=kv([[0,f],[.1,MW],[.2,MO],[.28,MD],[.4,PL],[.48,PL],[.6,MO],[.68,MW],[.74,MW],[.84,f],[1,f]],k);
    out.r=kv([[0,g],[.76,g],[.82,BO],[.87,BB],[.93,g],[1,g]],k);
    const pk=L==='pan'?'pan':'mag';if((k>.12&&k<.28)||(k>.42&&k<.71))out.pl=pk;if(L==='mag')out.drop=[.28,pk,'l']}
  else if(L==='belt'||L==='hopper'){const TOP=g2(A_,A_.top),TO=g2(A_,A_.top,new V3(0,.12,-.06)),BOX=g2(A_,A_.mag),BO=g2(A_,A_.boltH),BB=g2(A_,A_.boltH,new V3(0,0,-.08));
    out.l=kv([[0,f],[.1,TOP],[.18,TO],[.3,BOX],[.42,BOX],[.52,TOP],[.62,TOP],[.66,TO],[.72,TOP],[.8,f],[1,f]],k);
    out.r=kv([[0,g],[.82,g],[.87,BO],[.91,BB],[.96,g]],k);if(L==='belt'&&k>.32&&k<.6)out.pl='belt'}
  else if(L==='strip'||L==='enbloc'){const BH=g2(A_,A_.boltH),BB=g2(A_,A_.boltH,new V3(0,.02,-.09)),TOP=g2(A_,A_.top),TP=g2(A_,A_.top,new V3(0,-.045,0)),FL=g2(A_,A_.top,new V3(.07,.06,0));
    if(L==='strip'){out.r=kv([[0,g],[.06,BH],[.12,BB],[.8,BB],[.86,BH],[.94,g],[1,g]],k);
      out.l=kv([[0,f],[.14,f],[.24,PL],[.3,PL],[.4,TOP],[.46,TP],[.5,TOP],[.56,TP],[.62,FL],[.74,f],[1,f]],k);if(k>.26&&k<.62)out.pl='strip';out.drop=[.62,'strip','l']}
    else{out.r=kv([[0,g],[.08,BH],[.14,BB],[.6,BB],[.64,BH],[.74,g],[1,g]],k);
      out.l=kv([[0,f],[.16,f],[.26,PL],[.32,PL],[.44,TOP],[.55,TP],[.6,TP],[.63,FL],[.74,f],[1,f]],k);if(k>.28&&k<.57)out.pl='clip'}}
  else if(L==='single'){const LV=g2(A_,A_.boltH),LO=g2(A_,A_.boltH,new V3(0,-.03,-.07)),TOP=g2(A_,A_.top),BR=g2(A_,A_.bolt,new V3(0,.01,.04));
    out.r=kv([[0,g],[.08,LV],[.16,LO],[.7,LO],[.78,LV],[.86,g],[1,g]],k);out.l=kv([[0,f],[.18,f],[.3,PL],[.36,PL],[.48,TOP],[.56,BR],[.62,TOP],[.72,f],[1,f]],k);if(k>.32&&k<.57)out.pl='round'}
  else if(L==='muzzle'){const MZ=g2(A_,A_.muzzle),ax=g2(A_,A_.muzzle).sub(g2(A_,A_.grip)).normalize(),up=h=>MZ.clone().addScaledVector(ax,h),PAN=g2(A_,A_.cock,new V3(-.03,.02,0)),RT=g2(A_,A_.muzzle,new V3(0,-.03,-.06));
    out.r=kv([[0,g],[.05,PR],[.09,MOUTH],[.13,MOUTH],[.18,PAN],[.22,PAN],[.3,up(.06)],[.35,up(.06)],[.39,RT],[.45,up(.55)],[.5,up(.12)],[.55,up(.32)],[.6,up(.05)],[.65,up(.32)],[.7,up(.05)],[.76,up(.55)],[.82,RT],[.9,g],[1,g]],k);
    out.l=f;if(k>.05&&k<.3)out.pr='paper';if(k>.4&&k<.81){out.rod={at:out.r,ax}}}
  return out}
function throwHands(u,J,A_,g,f){const k=u.thT,jav=u.ai.throwKind==='jav',out={r:g,l:f,pr:null};
  const wind=sm(.4,.55,k)*(1-sm(.62,.7,k)),fol=sm(.64,.72,k)*(1-sm(.86,1,k));
  J.spine.rotation.y+=-.55*wind+.4*fol;J.spine.rotation.x+=-.14*wind+.22*fol;
  if(jav)out.r=kv([[0,g],[.3,WIND],[.6,WIND],[.68,REL],[.8,FOL],[1,g]],k);
  else{const PIN=f.clone().add(new V3(0,.1,0)),PO=f.clone().add(new V3(-.08,.14,-.02));
    out.r=kv([[0,g],[.14,PR],[.22,PR],[.32,PIN],[.38,PO],[.52,WIND],[.6,WIND],[.68,REL],[.78,FOL],[.9,g],[1,g]],k);if(k>.16&&k<.68)out.pr=u.ai.throwKind==='smoke'?'smoke':'gren'}
  return out}
const HOLDT=[.14,.04,.3,.95,.12,0];
function throwHold(u,p,r){const k=u.thT,e=Math.min(sm(0,.12,k),1-sm(.86,1,k));p.set(lerp(BASE[0],HOLDT[0],e),lerp(BASE[1],HOLDT[1],e),lerp(BASE[2],HOLDT[2],e));r.set(lerp(BASE[3],HOLDT[3],e),lerp(BASE[4],HOLDT[4],e),lerp(BASE[5],HOLDT[5],e))}
// props carried in the hands
let PM=null;function pmats(){if(PM)return PM;PM={park:A.mat(0x26282a,{m:.5,r:.55}),brass:A.mat(0xc09a48,{m:.9,r:.3}),paper:A.mat(0xe8e0cc,{r:1}),steel:A.mat(0x6a6d72,{m:.85,r:.3}),smoke:A.mat(0x5a6052,{r:.7})};return PM}
function propMesh(kind,u){const m=pmats(),g=new THREE.Group();
  if(kind==='mag'){A.box(.026,.13,.058,m.park,g,0,-.04,0)}else if(kind==='pan'){const c=A.cyl(.1,.1,.03,m.park,g,0,-.05,0,16);c.rotation.x=Math.PI/2}
  else if(kind==='belt'){for(let i=0;i<7;i++){const c=A.cyl(.006,.006,.05,m.brass,g,0,-.03-i*.016,0,6);c.rotation.z=Math.PI/2}}
  else if(kind==='strip'){A.box(.014,.006,.064,m.steel,g,0,-.03,0);for(let i=0;i<5;i++)A.cyl(.0055,.0055,.06,m.brass,g,0,-.065,-.026+i*.013,6)}
  else if(kind==='clip'){A.box(.026,.032,.064,m.brass,g,0,-.04,0)}else if(kind==='round'){A.cyl(.0065,.0065,.075,m.brass,g,0,-.04,0,6)}
  else if(kind==='paper'){A.cyl(.009,.009,.07,m.paper,g,0,-.04,0,6)}else if(kind==='smoke'){A.cyl(.03,.03,.12,m.smoke,g,0,-.05,0,10)}
  else if(kind==='gren'){const gm=A.grenadeModel(u.gk||'mills');gm.position.y=-.06;g.add(gm)}
  else if(kind==='rod'){A.cyl(.0045,.0045,.9,m.steel,g,0,0,0,6)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});return g}
function props(u,J,R){const P=u.props||(u.props={});const want={};if(R){if(R.pl)want[R.pl+'@l']=1;if(R.pr)want[R.pr+'@r']=1}
  for(const key in want)if(!P[key]){const [kind,side]=key.split('@');const o=propMesh(kind,u);(side==='l'?J.lhd:J.rhd).add(o);P[key]=o}
  for(const key in P)P[key].visible=!!want[key];
  if(R&&R.rod){let o=P.rod;if(!o){o=P.rod=propMesh('rod',u);J.spine.add(o)}o.visible=true;o.position.copy(R.rod.at).addScaledVector(R.rod.ax,-.42);o.quaternion.setFromUnitVectors(new V3(0,1,0),R.rod.ax)}
  else if(P.rod)P.rod.visible=false}
// spent magazines and stripper clips land on the ground
const DROPS=[];
function dropProp(u,J,kind,side){const P=u.props&&u.props[kind+'@'+side];if(!P)return;const o=P.clone();P.getWorldPosition(o.position);P.getWorldQuaternion(o.quaternion);o.visible=true;G.world.add(o);
  const fx=Math.sin(u.yaw),fz=Math.cos(u.yaw);DROPS.push({o,vx:fx*.6+rand(-.4,.4),vy:kind==='strip'?1.8:-.5,vz:fz*.6+rand(-.4,.4),w:rand(-8,8),t:0});if(DROPS.length>80){const d=DROPS.shift();G.world.remove(d.o)}}
function updDrops(dt){for(let i=DROPS.length-1;i>=0;i--){const d=DROPS[i];d.t+=dt;if(!d.rest){d.vy-=9.8*dt;d.o.position.x+=d.vx*dt;d.o.position.y+=d.vy*dt;d.o.position.z+=d.vz*dt;d.o.rotation.x+=d.w*dt;d.o.rotation.z+=d.w*.6*dt;
      const h=G.H(d.o.position.x,d.o.position.z)+.015;if(d.o.position.y<h){d.o.position.y=h;d.rest=1;d.o.rotation.set(Math.PI/2,d.o.rotation.y,rand(-1,1));AU.impact&&d.t<2&&Math.random()<.5&&AU.impact('wood',d.o.position.x,h,d.o.position.z)}}
    if(d.t>30){G.world.remove(d.o);DROPS.splice(i,1)}}}
G.clearDrops=()=>{DROPS.forEach(d=>G.world&&G.world.remove(d.o));DROPS.length=0};
function holderPose(u,J){
  const w=J.wpn,p=w.position,r=w.rotation,role=u.role,t=G.time;let pose=u.pose;
  if(!u.alive){p.set(-.3,.05,.3);r.set(1.1,.4,.2);return}
  const melee=u.lo.melee||u.ai.style==='charge';
  if(u.drawing!=null&&(u.w==='bow')){p.set(.1,.42,.42);r.set(-u.aimP,-.08,-.12);return}
  if(u.thT>=0&&!u.lo.melee){throwHold(u,p,r);return}
  if(u.relT>=0&&u.w!=='xbow'&&u.w!=='bow'){relHold(u,p,r);return}
  if(u.relT>=0){p.set(-.04,.18,.3);r.set(.5,.35,.3);return}
  if(u.lo.spear){const th=u.swT>=0?Math.sin(u.swT*Math.PI)*.45:0;p.set(-.25,.5,.15+th);r.set(.08-u.aimP*.3,0,0);return}
  if(u.w==='sword'){const s=u.swT;if(s>=0){const k=s<.35?-s/.35:(s-.35)/.65;const a=s<.35?lerp(-1.1,-2.5,s/.35):lerp(-2.5,.7,Math.min(1,(s-.35)/.4));p.set(-.24,.25+(s<.35?.2:0),.3+(s>.35?.15:0));r.set(a,0,-.2);return}
    if(role==='officer'&&u.pose==='order'){p.set(-.3,.65,.2);r.set(-2.4,0,-.2);return}p.set(-.24,.12,.25);r.set(-1.0,0,-.1);return}
  if(u.ai.style==='charge'&&u.w!=='mg'){const th=u.swT>=0?Math.sin(u.swT*Math.PI)*.4:0;p.set(-.06,.18,.4+th);r.set(.12,0,0);return}
  if(pose==='shoulder'){p.set(-.26,.32,.04);r.set(-1.38,0,.12);return}
  if(pose==='low'||u.aimB<.5){const k=u.aimB*2,b=Math.min(1,u.mv/3)*(1-k),ph=u.ph;p.set(lerp(-.02,-.07,k)+Math.sin(ph)*.02*b,lerp(.16,.4,k)+Math.abs(Math.cos(ph))*.025*b,.3);r.set(lerp(.55,-u.aimP,k)+Math.cos(ph)*.06*b,lerp(.55,0,k)+Math.sin(ph)*.08*b,lerp(.25,0,k));return}
  p.set(-.09,.405+Math.sin(G.time*1.7+u.id)*.004,.3-u.fireK*.06);r.set(-u.aimP-u.fireK*.14,.02,.04);
  if(u.prB>.5){p.set(-.07,.52,.28);r.x-=1.35*u.prB}
}
G.animateUnit=(u,dt)=>animate(u,dt);
// seated: thighs forward, shins down, hips at the seat
G.sitPose=u=>sitPose(u);
function sitPose(u){const J=u.J;J.lth.rotation.set(-1.5,0,.1);J.rth.rotation.set(-1.5,0,-.1);J.lkn.rotation.x=1.45;J.rkn.rotation.x=1.45;J.lft.rotation.x=0;J.rft.rotation.x=0;J.hips.position.set(0,.5,0);J.hips.rotation.x=0}
function animate(u,dt){
  const J=u.J;
  if(!u.alive){if(u.rag&&G.rag.tick(u,dt))return;deathAnim(u,dt);return}
  const spd=u.mv,run=spd>3.1;u.ph+=dt*spd*(run?2.5:3.7);
  const s=Math.sin(u.ph),c=Math.cos(u.ph),amp=Math.min(1,spd/1.3)*(run?1.25:1);
  u.stB+=((u.st===1?1:0)-u.stB)*Math.min(1,dt*6);u.prB+=((u.st===2?1:0)-u.prB)*Math.min(1,dt*3);
  const cr=u.stB*(1-u.prB),kneel=cr*Math.max(0,1-spd/.8),pr=u.prB;
  let lth=-s*.55*amp-cr*.55,rth=s*.55*amp-cr*.55,lkn=Math.max(0,-c)*1.0*amp+.06+cr*.9,rkn=Math.max(0,c)*1.0*amp+.06+cr*.9;
  lth=lerp(lth,-1.45,kneel);lkn=lerp(lkn,1.5,kneel);rth=lerp(rth,.2,kneel);rkn=lerp(rkn,1.8,kneel);
  lth=lerp(lth,.05+s*.15*amp,pr);rth=lerp(rth,.05-s*.15*amp,pr);lkn=lerp(lkn,.1,pr);rkn=lerp(rkn,.15,pr);
  J.lth.rotation.set(lth,0,.05);J.rth.rotation.set(rth,0,-.05);J.lkn.rotation.x=lkn;J.rkn.rotation.x=rkn;
  J.lft.rotation.x=-(lth+lkn)*.6;J.rft.rotation.x=-(rth+rkn)*.6;
  let hy=.95+Math.abs(c)*.035*amp-cr*.24-kneel*.18;hy=lerp(hy,.2,pr);
  const idle=Math.max(0,1-spd)*(1-pr)*(1-cr),shift=Math.sin(G.time*.37+u.id*1.7);J.hips.position.set(s*.025*amp*(1-pr)+shift*.02*idle,hy,-.55*pr);J.hips.rotation.set((run?.14:.02)+cr*.2+pr*1.42,Math.sin(u.ph)*.09*amp,c*.045*amp*(1-pr)+shift*.03*idle);
  const breathe=Math.sin(G.time*1.7+u.id)*.015;
  u.hitK=Math.max(0,u.hitK-dt*4);u.fireK=Math.max(0,u.fireK-dt*7);
  J.spine.rotation.set((run?.16:.03)+cr*.12-u.hitK*.4+breathe-u.aimP*.25*u.aimB*(1-pr)+u.aimB*.06*(1-pr),u.look*.75*(1-pr)-Math.sin(u.ph)*.16*amp,-c*.04*amp*(1-pr)-shift*.03*idle);
  const cw=u.aimB*(u.w&&!u.lo.melee&&u.w!=='bow'?1:0);J.neck.rotation.set(-pr*1.25-u.aimP*.3+cw*.12,u.look*.25-cw*.06,cw*.1);J.head.rotation.set(u.hitK*.3+cw*.08,-cw*.05,cw*.1+Math.sin(G.time*.5+u.id)*.03*idle);
  if(J.shield){const up=u.lo.melee&&(u.ai.style!=='charge'||u.swT<0);J.shield.position.set(.17,.2+(up?.08:-.05),up?.33:.25);J.shield.rotation.set(up?-.05:.2,up?-.15:.3,0)}
  if(J.wpn&&u.w)holderPose(u,J);
  if(G.animPre)G.animPre(u,dt);
  // arms
  const A_=u.anch;
  if(u.lo.drum){const b=Math.sin(G.time*9)*.35;J.rsh.rotation.set(-.6+b,0,.2);J.rel.rotation.set(-1.3,0,0);J.lsh.rotation.set(-.6-b,0,-.2);J.lel.rotation.set(-1.3,0,0)}
  else if(A_){
    _m.compose(J.wpn.position,_q.setFromEuler(J.wpn.rotation),new V3(1,1,1));
    const g=A_.grip.clone().applyMatrix4(_m);let f=A_.fore.clone().applyMatrix4(_m),RH=null;
    const shd=!!u.lo.shield;
    if(u.thT>=0){RH=throwHands(u,J,A_,g,f);ik(J.rsh,J.rel,RS,RH.r,RP);if(shd){J.lsh.rotation.set(-.55,0,-.25);J.lel.rotation.set(-1.45,0,.3)}else ik(J.lsh,J.lel,LS,RH.l,LP)}
    else if(shd){ik(J.rsh,J.rel,RS,g,RP);J.lsh.rotation.set(-.55,0,-.25);J.lel.rotation.set(-1.45,0,.3)}
    else if(u.w==='bow'){f=A_.grip.clone().applyMatrix4(_m);const st=A_.fore.clone();st.z-=.55*u.drawK;ik(J.rsh,J.rel,RS,st.applyMatrix4(_m),RP);ik(J.lsh,J.lel,LS,f,LP)}
    else if(u.relT>=0&&u.w!=='xbow'&&A_.bolt){RH=reloadHands(u,A_,g,f);ik(J.rsh,J.rel,RS,RH.r,RP);ik(J.lsh,J.lel,LS,RH.l,LP);
      if(RH.drop&&u.relT>=RH.drop[0]&&!u.dropped){u.dropped=1;dropProp(u,J,RH.drop[1],RH.drop[2])}}
    else if(u.relT>=0){ik(J.rsh,J.rel,RS,g,RP);f.y-=.15*Math.sin(u.relT*Math.PI);ik(J.lsh,J.lel,LS,f,LP)}
    else{ik(J.rsh,J.rel,RS,g,RP);ik(J.lsh,J.lel,LS,f,LP)}
    if(RH||u.props)props(u,J,RH);
  }else{J.rsh.rotation.set(.05,0,.08);J.rel.rotation.set(-.2,0,0);J.lsh.rotation.set(.05,0,-.08);J.lel.rotation.set(-.2,0,0)}
  if(G.animPost)G.animPost(u,dt);
  if(u.swT>=0){u.swT+=dt/(u.lo.spear?.55:.6);if(u.swT>=.5&&!u.swHit){u.swHit=1;meleeResolve(u)}if(u.swT>=1){u.swT=-1;u.swHit=0}}
  if(u.thT>=0){const jv=u.ai.throwKind==='jav'||u.lo.melee;u.thT+=dt/(jv?.9:1.3);const rel=jv?.55:.68;if(u.thT>=rel&&!u.thDone){u.thDone=1;throwRelease(u)}if(u.thT>=1){u.thT=-1;u.thDone=0}}
  if(u.relT>=0){const before=u.relT;u.relT+=dt/u.relD;const S=RSND[u.load];if(S)for(const [t,k] of S)if(before<t&&u.relT>=t)AU.mech(k,u.x,u.y+1.2,u.z);if(u.relT>=1){u.relT=-1;u.dropped=0;u.mag=u.nw.mag}}
}
function deathAnim(u,dt){
  const J=u.J,t=u.dT+=dt,k=Math.min(1,t/.85),e=k*k,typ=u.dType;
  if(u.fling){const f=u.fling;f.vy-=14*dt;u.x+=f.vx*dt;u.z+=f.vz*dt;u.y+=f.vy*dt;if(f.spin){u.yaw+=f.spin*dt;f.spin*=1-dt*1.5}const h=G.H(u.x,u.z);if(u.y<=h){u.y=h;f.vx*=.3;f.vz*=.3;if(f.spin)f.spin*=.4;if(Math.abs(f.vy)<2)u.fling=null;else f.vy*=-.2}u.root.position.set(u.x,u.y,u.z);if(f.spin)u.root.rotation.y=u.yaw}
  const kb=k<.45?k/.45:1-(k-.45)/.55*.7;
  J.lkn.rotation.x=J.rkn.rotation.x=lerp(.1,1.3,kb);J.lth.rotation.x=J.rth.rotation.x=lerp(0,-.6,kb)*(typ===1?1:.5);
  const fall=clamp((k-.25)/.75,0,1),ef=fall*fall;
  let hx=0,hz=0,hy=lerp(.95,.17,e);
  if(typ===0||typ===4){hx=-1.5*ef}else if(typ===1){hx=1.45*ef}else if(typ===2){hz=1.5*ef*u.dSide}else{hy=lerp(.95,.2,e);hx=k<.6?0:1.4*((k-.6)/.4)**2}
  const bounce=k>=1?Math.sin(Math.min(1,(t-.85)/.25)*Math.PI)*.04:0;
  J.hips.position.set(0,hy+bounce,0);J.hips.rotation.set(hx,0,hz);
  J.spine.rotation.set(typ===1?.3*ef:-.25*ef,0,0);J.neck.rotation.set(typ===0?.4*ef:-.2*ef,.3*ef*u.dSide,0);
  J.lsh.rotation.set(-.6*ef,0,.9*ef);J.rsh.rotation.set(-.4*ef,0,-1.1*ef);J.lel.rotation.set(-.4*ef,0,0);J.rel.rotation.set(-.6*ef,0,0);
  if(J.wpn&&u.w){J.wpn.position.set(-.35,lerp(.3,-.1,ef),.35);J.wpn.rotation.set(1.2*ef,.6*ef,.4*ef)}
  if(u.root.parent&&t>40&&G.units.filter(o=>!o.alive).length>30){u.gone=1}
}

/* ---------------- capsules and hits ---------------- */
const wp=(b,o)=>{const e=b.matrixWorld.elements;o.set(e[12],e[13],e[14]);return o};
function updateCaps(u){const J=u.J,c=u.caps;if(!c.length)for(let i=0;i<8;i++)c.push({a:new V3(),b:new V3(),r:.1,z:''});
  wp(J.head,c[0].a);c[0].b.copy(c[0].a).add(_v.set(0,.2,0).applyQuaternion(J.head.getWorldQuaternion(_q)));c[0].a.addScaledVector(_v.normalize(),.05);c[0].r=.13;c[0].z='head';
  wp(J.hips,c[1].a);wp(J.neck,c[1].b);c[1].r=.2;c[1].z='torso';
  wp(J.lth,c[2].a);wp(J.lkn,c[2].b);c[2].r=.1;c[2].z='limb';wp(J.lkn,c[3].a);wp(J.lft,c[3].b);c[3].r=.08;c[3].z='limb';
  wp(J.rth,c[4].a);wp(J.rkn,c[4].b);c[4].r=.1;c[4].z='limb';wp(J.rkn,c[5].a);wp(J.rft,c[5].b);c[5].r=.08;c[5].z='limb';
  wp(J.lsh,c[6].a);wp(J.lhd,c[6].b);c[6].r=.07;c[6].z='limb';wp(J.rsh,c[7].a);wp(J.rhd,c[7].b);c[7].r=.07;c[7].z='limb'}
function segSeg(p1,q1,p2,q2){
  const d1x=q1.x-p1.x,d1y=q1.y-p1.y,d1z=q1.z-p1.z,d2x=q2.x-p2.x,d2y=q2.y-p2.y,d2z=q2.z-p2.z,rx=p1.x-p2.x,ry=p1.y-p2.y,rz=p1.z-p2.z;
  const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz;let s,t;
  if(e<1e-9){t=0;s=clamp(-(d1x*rx+d1y*ry+d1z*rz)/a,0,1)}else{const c=d1x*rx+d1y*ry+d1z*rz,b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;s=den>1e-9?clamp((b*f-c*e)/den,0,1):0;t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c/a,0,1)}else if(t>1){t=1;s=clamp((b-c)/a,0,1)}}
  const cx=p1.x+d1x*s-(p2.x+d2x*t),cy=p1.y+d1y*s-(p2.y+d2y*t),cz=p1.z+d1z*s-(p2.z+d2z*t);return[cx*cx+cy*cy+cz*cz,s]}
const _a=new V3(),_b=new V3();
function rayUnits(o,d,len,team,owner){_b.copy(o).addScaledVector(d,len);let best=null;
  for(const u of G.units){if(!u.alive||u===owner||u.team===team||!u.caps.length)continue;
    const mx=(o.x+_b.x)/2,mz=(o.z+_b.z)/2;if(Math.abs(u.x-mx)>len/2+2||Math.abs(u.z-mz)>len/2+2)continue;
    for(const c of u.caps){const[d2,s]=segSeg(o,_b,c.a,c.b);if(d2<c.r*c.r){const t=s*len;if(!best||t<best.t)best={t,kind:'unit',u,zone:c.z}}}}
  return best}
G.rayUnits=rayUnits;
function playerCap(a,b){const P=G.P;if(P.prone>.5){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);a.set(P.x-fx*1.3,P.y+.2,P.z-fz*1.3);b.set(P.x,P.y+.35,P.z)}else{a.set(P.x,P.y+.15,P.z);b.set(P.x,P.y+P.eye,P.z)}}
G.playerCap=playerCap;

/* ---------------- bullets, arrows, grenades, shells ---------------- */
G.bullets=[];G.grenades=[];G.shells=[];G.stuck=[];
let arrowGeo,javGeo,grenGeo;
function projGeos(){if(arrowGeo)return;
  const ar=new THREE.Group();A.cyl(.006,.006,.78,A.mat(0x8a6a40),ar,0,0,-.35,5).rotation.x=Math.PI/2;A.box(.002,.03,.1,A.mat(0xe0d8c8,{side:THREE.DoubleSide}),ar,0,0,-.7);A.box(.03,.002,.1,A.mat(0xe0d8c8,{side:THREE.DoubleSide}),ar,0,0,-.7);const h=new THREE.Mesh(new THREE.ConeGeometry(.013,.06,4),A.mat(0x555555,{m:.8}));h.rotation.x=Math.PI/2;h.position.z=.05;ar.add(h);
  ar.updateMatrixWorld(true);const parts=[];ar.traverse(m=>{if(m.isMesh)parts.push({geo:m.geometry,matrix:m.matrixWorld,color:m.material.color})});arrowGeo=G.merge(parts);arrowGeo.userData.keep=1;
  const jv=new THREE.Group();A.cyl(.012,.012,1.7,A.mat(0x7a5a38),jv,0,0,-.75,5).rotation.x=Math.PI/2;const jh=new THREE.Mesh(new THREE.ConeGeometry(.012,.35,4),A.mat(0x777777,{m:.8}));jh.rotation.x=Math.PI/2;jh.position.z=.15;jv.add(jh);jv.updateMatrixWorld(true);
  const p2=[];jv.traverse(m=>{if(m.isMesh)p2.push({geo:m.geometry,matrix:m.matrixWorld,color:m.material.color})});javGeo=G.merge(p2);javGeo.userData.keep=1;
  grenGeo=new THREE.CylinderGeometry(.03,.035,.1,8);grenGeo.userData.keep=1;G.projMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7});}
G.fireBullet=function(o){
  projGeos();if(o.owner===G.PT&&G.noise&&o.kind!=='shell')G.noise(o.x,o.z,0,G.PT,o.kind==='arrow'?45:160);const b=Object.assign({life:0,g:9.8,wh:false,sup:{}},o);b.vx=o.dx*o.speed;b.vy=o.dy*o.speed;b.vz=o.dz*o.speed;b.p=new V3(o.x,o.y,o.z);
  if(o.meshObj){b.mesh=o.meshObj;b.mesh.castShadow=true;G.world.add(b.mesh)}
  else if(o.kind==='arrow'||o.kind==='jav'){b.mesh=new THREE.Mesh(o.kind==='jav'?javGeo:arrowGeo,G.projMat);b.mesh.castShadow=true;G.world.add(b.mesh)}
  else if(o.tracer){b.mesh=new THREE.Mesh(G.tracerGeo,G.tracerMat);G.world.add(b.mesh);b.tr=1}
  else if(o.speed>300&&Math.random()<.4){b.mesh=new THREE.Mesh(G.tracerGeo,G.streakMat);G.world.add(b.mesh);b.tr=1}
  if(b.mesh){b.mesh.position.copy(b.p);b.mesh.lookAt(b.p.x+b.vx,b.p.y+b.vy,b.p.z+b.vz)}
  G.bullets.push(b);return b};
const SURF={stone:'stone',wood:'wood',metal:'metal',sand:'sand',concrete:'concrete',foliage:'foliage'};
function surfOfGround(){const t=G.war.t;return t==='snow'?'snow':t==='desert'||t==='sand'?'sand':'dirt'}
function stickArrow(b,p,unit){if(!b.mesh)return;b.mesh.position.copy(p);if(unit){const bone=unit.J.spine;unit.root.updateMatrixWorld(true);bone.worldToLocal(b.mesh.position);const q=bone.getWorldQuaternion(new THREE.Quaternion()).invert();b.mesh.quaternion.premultiply(q);bone.add(b.mesh)}
  G.stuck.push(b.mesh);b.mesh=null;while(G.stuck.length>120){const s=G.stuck.shift();s.parent&&s.parent.remove(s)}}
function updateBullets(dt){
  const P=G.P,pa=new V3(),pb=new V3(),head=new V3();
  for(let i=G.bullets.length-1;i>=0;i--){const b=G.bullets[i];b.life+=dt;
    b.vy-=b.g*dt;if(b.k&&G.dragBullet)G.dragBullet(b,dt);const sp=Math.hypot(b.vx,b.vy,b.vz),len=sp*dt,d=new V3(b.vx/sp,b.vy/sp,b.vz/sp),o=b.p;
    const bot=b.bot!=null?b.bot:(b.bot=!(b.owner===G.PT||(b.owner&&(b.owner.isP||b.owner.remote))));
    let hit=G.ray(o,d,len,{units:(oo,dd,l)=>rayUnits(oo,dd,l,b.team,b.owner),hedge:bot});
    if(G.chutes&&G.chutes.length&&G.chuteRay)G.chuteRay(o,d,hit?hit.t:len);
    if(G.glassRay)G.glassRay(o,d,hit?Math.min(len,hit.t+.25):len,b);
    if(G.vehicles&&G.vehicles.length){const vh=G.rayVehicles(o,d,hit?hit.t:len,b);if(vh)hit=vh}
    if(b.team===1&&P.alive){playerCap(pa,pb);const e=o.clone().addScaledVector(d,len);const[d2,s]=segSeg(o,e,pa,pb);const r=P.prone>.5?.35:.3;if(d2<r*r&&(!hit||s*len<hit.t)){hit={t:s*len,kind:'player',p:o.clone().addScaledVector(d,s*len)}}
      if(!b.wh&&!hit){head.set(P.x,P.y+P.eye,P.z);const[h2]=segSeg(o,e,head,head);if(h2<9){b.wh=true;const rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);const pan=clamp(((o.x-P.x)*rx+(o.z-P.z)*rz)/3,-1,1);if(b.kind==='arrow'||b.kind==='jav')AU.arrowWhoosh(o.x,o.y,o.z);else{AU.whiz(pan);if(h2<2&&sp>343)AU.crack(pan)}G.suppress&&G.suppress((1-Math.sqrt(h2)/3)*.35)}}}
    if(b.owner&&!b.owner.crowd&&!b.owner.remote){const e=o.clone().addScaledVector(d,hit?hit.t:len);for(const u of G.units){if(!u.alive||u.team===b.team||b.sup[u.id])continue;if(Math.abs(u.x-o.x)>len+3||Math.abs(u.z-o.z)>len+3)continue;head.set(u.x,u.y+1.5,u.z);const[h2]=segSeg(o,e,head,head);if(h2<6.25){b.sup[u.id]=1;u.ai.supp=Math.min(1,u.ai.supp+(b.owner.isP?.35:.22));if(b.owner.isP||b.owner.alive){u.ai.threat=b.owner;u.ai.threatT=G.time}}}}
    if(G.crowdRay&&!(b.owner&&b.owner.crowd&&Math.random()<.5)){const ch=G.crowdRay(o,d,hit?hit.t:len,b.team);if(ch){if(b.ex){hit={t:ch.t,kind:'ground',p:ch.p,n:new V3(0,1,0)}}else{G.crowdHit(ch,d,b.owner);if(b.mesh)G.world.remove(b.mesh);G.bullets.splice(i,1);continue}}}
    if(hit){
      const p=hit.p||o.clone().addScaledVector(d,hit.t),dir=d;
      if(hit.kind==='col'&&G.colHit)G.colHit(hit.col,b,p);
      if(b.ex){if(hit.kind==='veh')G.hitVehicle(hit.v,b.ap||0,'ap',b.owner);else if(hit.kind==='unit')G.hitUnit(hit.u,b.dmg,hit.zone,dir,b.owner,true,p);
        const ep=p.clone().addScaledVector(dir,-.3);G.explosion(ep.x,ep.y,ep.z,b.big||1);AU.boom(ep.x,ep.y,ep.z,(b.big||1)*1.3);G.blast(ep.x,ep.y+.3,ep.z,b.ex,b.exd,b.owner);
        if(hit.kind==='ground')G.addDecal(p,hit.n||new V3(0,1,0),.9*(b.big||1));if(b.mesh)G.world.remove(b.mesh);G.bullets.splice(i,1);continue}
      if(hit.kind==='veh'){G.hitVehicle(hit.v,b.kind==='ball'?b.dmg*.5:b.kind==='jav'?b.dmg*.1:b.dmg*(hit.v.armor?.035:.45),'bullet',b.owner);G.impact(p,hit.n,'metal');AU.impact('metal',p.x,p.y,p.z);if(b.mesh)G.world.remove(b.mesh);G.bullets.splice(i,1);continue}
      if(b.pierce>0&&hit.kind==='unit'){G.hitUnit(hit.u,b.dmg,hit.zone,dir,b.owner,false,p);G.impact(p,dir.clone().negate(),'flesh');AU.impact('flesh',p.x,p.y,p.z);if(b.owner&&b.owner.isP)G.onPlayerHit&&G.onPlayerHit(hit.u,hit.zone);
        b.pierce--;const k=.6;b.vx*=k+.3;b.vy*=k+.3;b.vz*=k+.3;o.copy(p).addScaledVector(dir,.45);if(b.mesh)b.mesh.position.copy(o);continue}
      if(b.bounce>0&&hit.kind==='ground'){const n=hit.n||new V3(0,1,0),vn=b.vx*n.x+b.vy*n.y+b.vz*n.z;b.vx-=1.7*vn*n.x;b.vy-=1.7*vn*n.y;b.vz-=1.7*vn*n.z;b.vx*=.72;b.vy*=.5;b.vz*=.72;b.bounce--;
        G.impact(p,n,surfOfGround());AU.impact('sand',p.x,p.y,p.z);G.smoke(p.x,p.y,p.z,{s:1.3,s1:3,life:3,c:.55,a:.55,vy:1});G.addDecal(p,n,.5);o.copy(p).addScaledVector(n,.1);continue}
      if(hit.kind==='unit'){const u=hit.u,res=G.hitUnit(u,b.dmg,hit.zone,dir,b.owner,false,p);
        if(res==='block'){if(b.kind==='arrow'){stickArrow(b,p,u)}AU.impact('wood',p.x,p.y,p.z)}
        else{G.impact(p,dir.clone().negate(),'flesh');AU.impact('flesh',p.x,p.y,p.z);if(b.kind==='arrow'||b.kind==='jav')stickArrow(b,p,u);if(b.owner&&b.owner.isP)G.onPlayerHit&&G.onPlayerHit(u,hit.zone)}}
      else if(hit.kind==='player'){G._hitY=p.y-P.y;G.hurtPlayer(b.dmg*G.diff.dmg*.42,dir,b.owner,b.kind)}
      else{const surf=hit.kind==='ground'?surfOfGround():SURF[hit.col.mat]||'dirt';G.impact(p,hit.n,surf);AU.impact(surf,p.x,p.y,p.z);
        // real rounds go through planks, fences, crates and hedges, and skip off stone, steel and rock at a shallow angle
        if(!bot&&b.kind!=='arrow'&&b.kind!=='jav'&&(b.pen||0)<3){const c=hit.col,n=hit.n||new V3(0,1,0),cosI=-(d.x*n.x+d.y*n.y+d.z*n.z),hv=sp>260;
          if(c){const th=Math.min(c.x1-c.x0,c.z1-c.z0);
            if(c.mat==='foliage'||(c.mat==='wood'&&th<(hv?1.2:.7))){b.pen=(b.pen||0)+1;const k=c.mat==='foliage'?.9:hv?.62:.45;b.vx*=k;b.vy*=k;b.vz*=k;b.dmg*=k;b.sup={};
              if(c.mat==='wood')G.impact(p.clone().addScaledVector(d,th+.05),d,'wood');o.copy(p).addScaledVector(d,th+.08);if(b.mesh)b.mesh.position.copy(o);continue}}
          const hard=c?(c.mat==='stone'||c.mat==='concrete'||c.mat==='metal'||c.mat==='tank'):surf==='stone'||surf==='rock';
          if(hard&&cosI<.28&&!b.rico&&Math.random()<.75){b.rico=1;b.pen=(b.pen||0)+1;const vn=b.vx*n.x+b.vy*n.y+b.vz*n.z;b.vx-=2*vn*n.x;b.vy-=2*vn*n.y;b.vz-=2*vn*n.z;
            const k=.5;b.vx=b.vx*k+(Math.random()-.5)*40;b.vy=b.vy*k+Math.random()*25;b.vz=b.vz*k+(Math.random()-.5)*40;b.dmg*=.4;b.wh=false;b.sup={};o.copy(p).addScaledVector(n,.04);
            if(Math.hypot(p.x-P.x,p.z-P.z)<60&&AU.rico)AU.rico(p.x,p.y,p.z);if(b.mesh)b.mesh.position.copy(o);continue}}
        if(b.kind==='arrow'||b.kind==='jav')stickArrow(b,p,null);else if(Math.random()<.7)G.addDecal(p,hit.n,hit.kind==='ground'?.18:.09)}
      if(b.mesh)G.world.remove(b.mesh);G.bullets.splice(i,1);continue}
    o.addScaledVector(d,len);
    if(b.mesh){b.mesh.position.copy(o);b.mesh.lookAt(o.x+b.vx,o.y+b.vy,o.z+b.vz);if(b.tr)b.mesh.scale.set(1,1,Math.min(b.life*sp,b.tracer?9:4))}
    if(b.life>(b.ex&&b.kind==='shell'?40:3.5)||o.y<-50){if(b.mesh)G.world.remove(b.mesh);G.bullets.splice(i,1)}}
}
G.throwGrenade=function(x,y,z,vx,vy,vz,team,type,owner){projGeos();
  const gk=type!=='smoke'&&A.grenadeModel?(owner&&owner.gk)||(window.NMLGUNS&&G.war?NMLGUNS.grenadeKind(G.war,team):null):null;const m=gk?A.grenadeModel(gk):new THREE.Mesh(grenGeo,A.mat(type==='smoke'?0x6a6a62:G.war.era===4?0x3a3a30:0x3a4430,{r:.7}));m.castShadow=true;m.position.set(x,y,z);G.world.add(m);
  G.grenades.push({x,y,z,vx,vy,vz,team,type,owner,fuse:type==='smoke'?1.6:rand(3.3,4),mesh:m,rest:false});AU.mech('cock')};
function updateGrenades(dt){
  for(let i=G.grenades.length-1;i>=0;i--){const g=G.grenades[i];g.fuse-=dt;
    for(let s=0;s<3;s++){const h=dt/3;if(!g.rest){g.vy-=9.8*h;g.x+=g.vx*h;g.y+=g.vy*h;g.z+=g.vz*h;
      const gh=G.floorAt(g.x,g.z,g.y);if(g.y<gh+.04){g.y=gh+.04;const n=G.normal(g.x,g.z);const vn=g.vx*n.x+g.vy*n.y+g.vz*n.z;if(vn<0){g.vx-=1.6*vn*n.x;g.vy-=1.6*vn*n.y;g.vz-=1.6*vn*n.z}g.vx*=.6;g.vz*=.6;g.vy*=.45;if(Math.hypot(g.vx,g.vy,g.vz)<.4){g.rest=true}else if(Math.abs(vn)>2)AU.impact('wood',g.x,g.y,g.z)}
      const c=G.blocked(g.x,g.z,.05);if(c&&g.y<c.y1){const px=g.x,pz=g.z;G.pushOut(g,.06);if(Math.abs(g.x-px)>Math.abs(g.z-pz))g.vx*=-.4;else g.vz*=-.4}}}
    g.mesh.position.set(g.x,g.y,g.z);if(!g.rest)g.mesh.rotation.x+=dt*12;
    if(g.type==='smoke'&&g.fuse<=0&&!g.popped){g.popped=1;G.addSmoke(g.x,g.z,26);AU.impact('sand',g.x,g.y,g.z)}
    if(g.type==='smoke'){if(g.fuse<-25){G.world.remove(g.mesh);G.grenades.splice(i,1)}continue}
    if(g.fuse<=0){G.world.remove(g.mesh);G.grenades.splice(i,1);G.explosion(g.x,g.y,g.z,.6);AU.boom(g.x,g.y,g.z,.7);G.blast(g.x,g.y+.3,g.z,9,150,g.owner)}}
}
G.shell=function(x,z,delay,big=1){G.shells.push({x,z,t:delay,big,wh:false})};
function updateShells(dt){for(let i=G.shells.length-1;i>=0;i--){const s=G.shells[i];s.t-=dt;
  if(!s.wh&&s.t<1.7){s.wh=true;if(Math.hypot(s.x-G.P.x,s.z-G.P.z)<90)AU.whistle(s.x,0,s.z,1.7)}
  if(s.t<=0){const y=G.H(s.x,s.z);G.explosion(s.x,y,s.z,s.big);AU.boom(s.x,y,s.z,s.big*1.3);G.blast(s.x,y+.4,s.z,9*s.big,220*s.big,null);G.shells.splice(i,1)}}}
G.blast=function(x,y,z,r,dmg,src){
  if(G.rag)G.rag.blast(x,y,z,r*1.3,dmg);
  for(const u of G.units){if(!u.alive)continue;const d=Math.hypot(u.x-x,(u.y+1)-y,u.z-z);if(d<r*2&&u.ai)shock(u,.3*(1-d/(r*2)));if(d>r)continue;let k=Math.pow(1-d/r,1.4);if(!G.los(x,y,z,u.x,u.y+1.2,u.z,false))k*=.25;
    const dir=new V3(u.x-x,0,u.z-z).normalize();u.ai.supp=1;if(G.hitUnit(u,dmg*k,'torso',dir,src,true)==='dead'&&k>.5){}}
  if(G.vehicles)for(const v of G.vehicles){if(!v.alive)continue;const d=Math.max(0,Math.hypot(v.x-x,(v.y+1)-y,v.z-z)-Math.min(v.hw,v.hl));if(d>r)continue;G.hitVehicle(v,dmg*Math.pow(1-d/r,1.2)*(v.armor?v.blastK:1),'blast',src)}
  const P=G.P;if(P.alive){const d=Math.hypot(P.x-x,P.y+1-y,P.z-z);if(d<r*1.8)G.shake&&G.shake(Math.min(1,(1-d/(r*3))*1.2));if(d<r*2.2&&!(P.ride&&P.ride.obj&&P.ride.obj.air)){const k=Math.min(1,(1-d/(r*2.2))*1.3);AU.shock(k);G.U.hurt.value=Math.min(1,G.U.hurt.value+k*.25);P.supp=Math.min(1.5,(P.supp||0)+k)}if(d<r){let k=Math.pow(1-d/r,1.4);if(!G.los(x,y,z,P.x,P.y+P.eye-.3,P.z,false))k*=.2;G.hurtPlayer(dmg*k*.6*G.diff.dmg,new V3(P.x-x,0,P.z-z).normalize(),src,'blast')}}
  else{}
};

/* ---------------- damage ---------------- */
G.hitUnit=function(u,dmg,zone,dir,src,blast,pt){
  if(!u.alive)return;
  if(u.lo.shield&&zone!=='head'&&dir&&!blast){const fx=Math.sin(u.yaw),fz=Math.cos(u.yaw);if(-(dir.x*fx+dir.z*fz)>.35&&Math.random()<(zone==='limb'?.4:.7))return'block'}
  const mult=(zone==='head'?3:zone==='limb'?.6:1)*(G.diff&&G.diff.hard&&src===G.PT?1.8:1);u.hp-=dmg*mult;u.hitK=1;u.ai.supp=Math.min(1,u.ai.supp+.5);u.ai.aerr=(u.ai.aerr||0)+.05;u.ai.reactT=Math.max(u.ai.reactT||0,G.time+.25);if(src&&(src.isP||src.alive)){u.ai.threat=src;u.ai.threatT=G.time;u.ai.pt=Math.min(u.ai.pt,.1)}
  if(u.hp<=0){kill(u,dir,src,zone,blast,pt);return'dead'}frighten(u,Math.min(.45,dmg*mult/140));return zone};
function kill(u,dir,src,zone,blast,pt){
  u.alive=false;u.dT=0;u.dSide=Math.random()<.5?-1:1;u.relT=-1;u.swT=-1;u.thT=-1;if(u.props)for(const k in u.props)u.props[k].visible=false;
  const fx=Math.sin(u.yaw),fz=Math.cos(u.yaw),fromBehind=dir?(dir.x*fx+dir.z*fz)>.3:false;
  u.dType=blast?4:zone==='head'?(Math.random()<.6?3:0):fromBehind?1:pick([0,0,2,3,1]);
  if(blast&&dir)u.fling={vx:dir.x*rand(4,8),vy:rand(3,6),vz:dir.z*rand(4,8),spin:rand(-4,4)};
  else if(dir){const k=zone==='head'?rand(.6,1.2):rand(1,2.2);u.fling={vx:dir.x*k,vy:.6,vz:dir.z*k}}   // bullets knock the body back a step as it goes down
  if(u.ai.cover)u.ai.cover.taken=null;
  if(u.prB>.5)u.dType=1;
  if(G.rag){G.rag.start(u,dir,zone,blast,pt);if(u.rag)u.fling=null}   // the body goes limp and falls the way the hit pushes it
  G.onKill&&G.onKill(u,src,zone,blast);
  // the men beside him flinch, and know roughly where it came from
  for(const o of G.units){if(o===u||!o.alive||o.team!==u.team||!o.ai)continue;const dd=(o.x-u.x)**2+(o.z-u.z)**2;if(dd>14*14)continue;o.ai.supp=Math.min(1,o.ai.supp+.3);{const close=1-Math.sqrt(dd)/14;shock(o,(.05+.13*close)*(u.mind&&u.mind.lead?1.8:1)*(blast?1.3:1))}
    if(src&&(src.isP||src.alive)&&!o.ai.vis){const p=chest(src,{});o.ai.lastSeen={x:p.x+rand(-6,6),y:p.y,z:p.z+rand(-6,6)};o.ai.heard=G.time;if(!o.ai.tgt){o.ai.tgt=src;o.ai.td=Math.hypot(p.x-o.x,p.z-o.z)}}}
}

/* ---------------- perception and combat helpers ---------------- */
G.PT={isP:true};
const eyeH=u=>u.prB>.5?.45:u.stB>.5?1.12:1.6;
function chest(t,o){if(t.isP){const P=G.P;o.x=P.x;o.y=P.y+(P.prone>.5?.3:P.eye-.35);o.z=P.z;o.vx=P.vx||0;o.vz=P.vz||0;o.mv=P.moving;
    // a man under a canopy is an easy target, and the canopy is an even bigger one
    if(P.chute&&P.chute.c&&P.chute.c.st>=2.5&&Math.random()<.45){const c=P.chute.c.sp;o.x=c.x+rand(-2,2);o.y=c.y+rand(-.6,.6);o.z=c.z+rand(-2,2);o.mv=false}return o}
  o.x=t.x;o.y=t.y+(t.prB>.5?.3:t.stB>.5?.85:1.3);o.z=t.z;o.vx=t.vx;o.vz=t.vz;o.mv=t.mv>.5;return o}
G.chest=chest;
function foes(u){const r=[];for(const o of G.units)if(o.alive&&o.team!==u.team)r.push(o);if(u.team===1&&G.P.alive)r.push(G.PT);return r}
/* ---------------- smarter soldiers: shared awareness, hearing, threat, lead, fire discipline, reactions ---------------- */
G.noises=[];function noise(x,z,team,src,loud){G.noises.push({x,z,team,src,t:G.time,r:loud||120});if(G.noises.length>60)G.noises.shift()}
G.noise=noise;
function threatScore(u,t,d){let s=d;if(t.isP)s*=.8;if(u.ai.threat===t&&G.time-u.ai.threatT<6)s*=.45;   // whoever is shooting at me
  if(t.role==='mg'||t.lo&&t.lo.mg)s*=.7;if(t.role==='officer')s*=.8;if(t.ai&&t.ai.tgt===u)s*=.75;if(u.ai.tgt!==t)s*=1+.1*Math.min(5,onTarget(t));if(t.hp!=null&&t.hp<40)s*=.9;return s}
function perceive(u){const ai=u.ai,ex=u.x,ey=u.y+eyeH(u),ez=u.z;if(u.hp0==null)u.hp0=u.hp;
  const c=[];for(const t of foes(u)){const p=chest(t,{}),d=Math.hypot(p.x-ex,p.z-ez);if(d>260)continue;c.push({t,p,d,s:threatScore(u,t,d)})}c.sort((a,b)=>a.s-b.s);
  let best=null,vis=false;const fy=u.yaw+(u.look||0);for(let i=0;i<Math.min(5,c.length);i++){if(c[i].d>220)continue;
    if(c[i].d>7&&Math.abs(angDiff(fy,Math.atan2(c[i].p.x-ex,c[i].p.z-ez)))>1.95&&!(ai.threat===c[i].t&&G.time-(ai.threatT||0)<1.5))continue;   // out of the corner of your eye, or not at all
    if(G.los(ex,ey,ez,c[i].p.x,c[i].p.y,c[i].p.z,c[i].d>9)&&noticed(u,c[i].t,c[i].p,c[i].d,Math.abs(angDiff(fy,Math.atan2(c[i].p.x-ex,c[i].p.z-ez))))){best=c[i];vis=true;break}}
  // what my comrades can see, I know about
  if(!vis){let sh=null,sd=1e9;for(const o of G.units){if(o===u||!o.alive||o.team!==u.team||!o.ai||!o.ai.vis||!o.ai.tgt)continue;const dd=(o.x-u.x)**2+(o.z-u.z)**2;if(dd<sd&&dd<45*45){sd=dd;sh=o}}
    if(sh&&sh.ai.lastSeen){const t=sh.ai.tgt,p=chest(t,{});best={t,p,d:Math.hypot(p.x-ex,p.z-ez)};if(G.los(ex,ey,ez,p.x,p.y,p.z,best.d>9))vis=true;else{ai.lastSeen={x:p.x,y:p.y,z:p.z};ai.shared=G.time}}}
  // gunfire gives away where the enemy is
  if(!vis&&!best){let nb=null,nd=1e9;for(const n of G.noises){if(n.team===u.team||G.time-n.t>4)continue;const d=Math.hypot(n.x-u.x,n.z-u.z);if(d<n.r&&d<nd){nd=d;nb=n}}
    if(nb&&nb.src&&(nb.src.isP||nb.src.alive)){const p=chest(nb.src,{});best={t:nb.src,p,d:nd};ai.lastSeen={x:nb.x+rand(-3,3),y:p.y,z:nb.z+rand(-3,3)};ai.heard=G.time}}
  if(!best&&c.length)best=c[0];
  {const nt=best?best.t:null;if(vis&&(nt!==ai.tgt||!ai.vis)&&(!ai.seenT||G.time-ai.seenT>2.5)){const d=best.d,beh=Math.abs(angDiff(u.yaw,Math.atan2(best.p.x-ex,best.p.z-ez)))>1;
    ai.reactT=G.time+(.22+Math.random()*.3+d/450+(beh?.35:0)+(nt.isP&&G.P.prone>.5&&d>35?.45:0))*(1+ai.supp*.6)*(G.diff&&G.diff.react||1);ai.aerr=.035+Math.random()*.05+d/4000;ai.aerrA=Math.random()*6.28;{const sk=mindOf(u).skill;ai.rngE=Math.max(.6,1+gauss()*(.05+(1-sk)*.16)*Math.min(1,d/120))}callout(u,nt,best.p)}}
  ai.tgt=best?best.t:null;ai.vis=vis;ai.td=best?Math.hypot(best.p.x-u.x,best.p.z-u.z):1e9;if(vis){ai.lastSeen={x:best.p.x,y:best.p.y,z:best.p.z};ai.seenT=G.time}}
// shouting the contact: nearby friends who saw nothing now know where to look
G._callT=[0,0];function callout(u,t,p){if(G.war.era<2||G.time-G._callT[u.team]<2.5)return;G._callT[u.team]=G.time;if(AU.shout&&Math.random()<.7)AU.shout(u.x,u.y+1.6,u.z);
  for(const o of G.units){if(o===u||!o.alive||o.team!==u.team||!o.ai||o.ai.vis)continue;if((o.x-u.x)**2+(o.z-u.z)**2>38*38)continue;o.ai.lastSeen={x:p.x+rand(-3,3),y:p.y,z:p.z+rand(-3,3)};o.ai.heard=G.time;if(!o.ai.tgt){o.ai.tgt=t;o.ai.td=Math.hypot(p.x-o.x,p.z-o.z)}}}
// little steps left and right while trading shots up close, the way people do
function strafe(u,dt,anchor){const ai=u.ai,p=tpos(u);if(!p||!ai.vis||G.war.era<4||ai.td>45||u.relT>=0||u.thT>=0)return;ai.sfT=(ai.sfT||0)-dt;
  if(ai.sfT<=0){ai.sf=Math.random()<.35?0:Math.random()<.5?-1:1;ai.sfT=rand(.45,1.3)}if(!ai.sf)return;const dx=p.x-u.x,dz=p.z-u.z,d=Math.hypot(dx,dz)||1,sx=-dz/d*ai.sf,sz=dx/d*ai.sf;
  if(anchor&&Math.hypot(u.x+sx-anchor.x,u.z+sz-anchor.z)>3.2){ai.sf=-ai.sf;return}if(G.blocked(u.x+sx*.8,u.z+sz*.8,.35,true)){ai.sf=-ai.sf;return}
  const v=u.st===1?1.1:1.7;u.x+=sx*v*dt;u.z+=sz*v*dt;G.pushOut(u,.3,u.fl?u.y:undefined);u.tmv=v}
// never shoot through your own side
function clearShot(u,m,p){const dx=p.x-m.x,dz=p.z-m.z,L=Math.hypot(dx,dz);if(L<2)return true;const nx=dx/L,nz=dz/L;
  const chk=(x,z)=>{const ox=x-m.x,oz=z-m.z,t=ox*nx+oz*nz;if(t<.8||t>L-1)return false;return Math.abs(ox*nz-oz*nx)<.9};
  for(const o of G.units)if(o!==u&&o.alive&&o.team===u.team&&chk(o.x,o.z))return false;if(u.team===0&&G.P.alive&&!G.P.off&&chk(G.P.x,G.P.z))return false;return true}
// grenades: get away from them
function grenadeThreat(u){for(const g of G.grenades){if(g.type==='smoke'||g.fuse>3.2)continue;const d=Math.hypot(g.x-u.x,g.z-u.z);if(d<7.5)return g}return null}
function react(u,dt){const ai=u.ai;
  if(!u.seat&&!u.remote&&dodge(u,dt))return true;
  const g=grenadeThreat(u);if(g){if(!ai.flee||ai.flee.g!==g){const dx=u.x-g.x,dz=u.z-g.z,d=Math.hypot(dx,dz)||1;ai.flee={g,x:u.x+dx/d*9+rand(-2,2),z:u.z+dz/d*9+rand(-2,2)};if(Math.random()<.5)AU.shout&&AU.shout(u.x,u.y+1.6,u.z)}}
  if(ai.flee){if(!G.grenades.includes(ai.flee.g)||steer(u,ai.flee.x,ai.flee.z,u.run||4.6,dt)){if(!G.grenades.includes(ai.flee.g)){ai.flee=null}else{u.st=2;u.tmv=0}}else{u.st=0;face(u,u.myaw,dt,8);u.aimB=0}if(ai.flee)return true}
  if(u.lo.melee||u.lo.spear||ai.style==='form'||ai.style==='archer'||ai.style==='charge'||ai.style==='rout'||ai.style==='trench'||ai.style==='horse')return false;
  // badly hurt: pull back to cover behind you and fight from there
  if(!ai.wounded&&u.hp0&&u.hp<u.hp0*.35&&ai.tgt){ai.wounded=1;const p=tpos(u);if(p){const c=findCover(u,p,ai.td+3,ai.td+30,false,20);if(c){takeCover(u,c);ai.style='hold';ai.post={x:c.x,z:c.z};ai.atPost=false}}}
  // pinned in the open: dive for cover, or hit the dirt
  if(ai.supp>.55&&!ai.cover&&!ai.goal&&ai.tgt&&!ai.pinT){const p=tpos(u);ai.pinT=G.time;if(p){const c=findCover(u,p,4,ai.td+6,false,12);if(c){takeCover(u,c);if(ai.style==='hold'){ai.post={x:c.x,z:c.z};ai.atPost=false}else if(ai.style==='skirm'){ai.phase='move'}else ai.goal={x:c.x,z:c.z}}else ai.dive=G.time}}
  if(ai.pinT&&G.time-ai.pinT>6)ai.pinT=0;
  if(ai.dive&&G.time-ai.dive<4&&!ai.cover){u.st=G.war.era>=4?2:1}
  return false}
// target in cover too long: some of the team work round the side
function flankGoal(u,p){const dx=p.x-u.x,dz=p.z-u.z,d=Math.hypot(dx,dz)||1,side=u.ai.fs||(u.ai.fs=(u.id%2?1:-1));const lat=rand(12,18),fw=Math.min(d*.45,rand(6,12));
  return{x:u.x+dx/d*fw-dz/d*side*lat,z:u.z+dz/d*fw+dx/d*side*lat}}
const _t={};
function tpos(u){const ai=u.ai;if(!ai.tgt)return null;const p=chest(ai.tgt,_t);if(ai.vis||ai.style==='form'||ai.style==='archer'||ai.td<9)return p;
  // out of sight: he goes by where he last saw or heard them...
  const ls=ai.lastSeen,age=G.time-Math.max(ai.seenT||-99,ai.heard||-99,ai.shared||-99);p.vx=p.vz=0;p.mv=false;
  if(ls&&age<14&&Math.hypot(ls.x-u.x,ls.z-u.z)>3.5){p.x=ls.x;p.y=ls.y;p.z=ls.z;return p}
  // ...and after that by a rough idea of where they must be, better the closer he gets
  let g=ai.gs;if(!g||G.time>g.t)g=ai.gs={a:rand(0,6.28),k:rand(.08,.28),t:G.time+rand(6,12)};const q=Math.min(16,ai.td*g.k);p.x+=Math.cos(g.a)*q;p.z+=Math.sin(g.a)*q;return p}
function face(u,yaw,dt,rate=4){u.yaw+=clamp(angDiff(u.yaw,yaw),-rate*dt,rate*dt)}
function aimAt(u,p,dt){const m=muzzle(u);const dx=p.x-u.x,dz=p.z-u.z,dh=Math.hypot(dx,dz);const ty=Math.atan2(dx,dz);
  const off=angDiff(u.yaw,ty);if(Math.abs(off)>.6||u.mv<.3)face(u,ty,dt,u.mv>.3?2.5:4);u.look=clamp(angDiff(u.yaw,ty),-.9,.9);
  u.aimP=lerp(u.aimP,Math.atan2(p.y-m.y,dh),Math.min(1,dt*6));return Math.abs(angDiff(u.yaw+u.look,ty))<.12}
const _mz=new V3();
function muzzle(u){if(!u.anch)return _mz.set(u.x,u.y+1.45,u.z);return _mz.copy(u.anch.muzzle).applyMatrix4(u.J.wpn.matrixWorld)}
function startReload(u){if(u.relT>=0||!u.nw||!u.nw.rl)return;u.relT=0;u.dropped=0;u.relD=u.nw.rl*rand(.9,1.2)}
function shoot(u,p,opts={}){
  const nw=u.nw,m=muzzle(u).clone();const ai=u.ai,onP=ai.tgt===G.PT;if(ai.tgt!==ai.lastT){ai.lastT=ai.tgt;ai.aimT=G.time}
  const mi=mindOf(u),hum=(1.3-mi.skill*.6)*(1+mi.fear*.9)*(1+(1-(u.stam==null?1:u.stam))*.6);const settle=1+2.2*Math.max(0,1-(G.time-(ai.aimT||0))/3.5);const ex=hum*G.diff.spread*(opts.sup?1.8:1)*(onP?(G.diff.hard?1.45:1.9)*settle:1);
  if(nw.proj){const dx=p.x-m.x,dz=p.z-m.z,dh=Math.hypot(dx,dz),dy=p.y-m.y;let v=nw.spd,ang;
    if(opts.volley){ang=Math.PI/180*rand(36,44);const c=Math.cos(ang);v=Math.sqrt(9.8*dh*dh/Math.max(1,2*c*c*(dh*Math.tan(ang)-dy)))}
    else{const v2=v*v,disc=v2*v2-9.8*(9.8*dh*dh+2*dy*v2);ang=disc>0?Math.atan((v2-Math.sqrt(disc))/(9.8*dh)):Math.PI/4;const tf=dh/(v*Math.cos(ang));p={x:p.x+(p.vx||0)*tf*.7,y:p.y,z:p.z+(p.vz||0)*tf*.7}}
    const yaw=Math.atan2(p.x-m.x,p.z-m.z)+gauss()*nw.spread*ex*(opts.volley?2.2:1)*(1+u.ai.supp),pitch=ang+gauss()*nw.spread*ex*(opts.volley?1.5:1);
    const dir=new V3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    G.fireBullet({x:m.x,y:m.y,z:m.z,dx:dir.x,dy:dir.y,dz:dir.z,speed:v,team:u.team,dmg:nw.dmg,owner:u,kind:'arrow'});AU.twang(m.x,m.y,m.z);u.drawK=0}
  else{{const L0=Math.hypot(p.x-m.x,p.y-m.y,p.z-m.z),est=L0*(ai.rngE||1),hb=G.ballistics&&G.ballistics.hold?G.ballistics.hold(u,nw.kind,est):null,tf=hb?hb.t:est/nw.spd,sk=.75+Math.random()*.35;const ae=(ai.aerr||0)+(ai.rec||0);p={x:p.x+(p.vx||0)*tf*sk+Math.cos(ai.aerrA||0)*ae*L0,y:p.y+(hb?-hb.drop:4.9*tf*tf)+Math.abs(Math.sin(ai.aerrA||0))*ae*L0*.6+(ai.rec||0)*L0*.8,z:p.z+(p.vz||0)*tf*sk,mv:p.mv}}const d=new V3(p.x-m.x,p.y-m.y,p.z-m.z);const L=d.length();d.divideScalar(L);
    const s=nw.spread*ex*(1+u.ai.supp*1.6)*(p.mv?1.3:1)*(u.mv>.6?2:1)*(u.prB>.5?.65:u.stB>.5?.8:1)*(opts.sup?1.6:1);
    d.x+=gauss()*s;d.y+=gauss()*s*.8;d.z+=gauss()*s;d.normalize();
    G.fireBullet({x:m.x,y:m.y,z:m.z,dx:d.x,dy:d.y,dz:d.z,speed:nw.spd,team:u.team,dmg:nw.dmg,owner:u,kind:nw.kind,tracer:(nw.kind==='mg'&&Math.random()<.35)||(nw.kind==='ar'&&Math.random()<.15)});
    G.muzzle(m,d,nw.kind);AU.gun(nw.kind,m.x,m.y,m.z,false);if(G.war.era>=4&&Math.random()<.8)G.casings.push({x:m.x,y:m.y,z:m.z,vx:Math.cos(u.yaw)*-1.5+rand(-.5,.5),vy:rand(1,2.5),vz:Math.sin(u.yaw)*1.5,rx:0,ry:rand(0,6),wr:rand(10,20),t:0})}
  u.fireK=1;u.firedT=G.time;u.mag--;if(nw.kind==='mg'||nw.kind==='ar'||nw.burst)ai.rec=Math.min(.05,(ai.rec||0)+.007);if(ai.rngE&&ai.vis){const sk2=mindOf(u).skill;ai.rngE=1+(ai.rngE-1)*(.45+.35*(1-sk2))}ai.aerr=(ai.aerr||0)*.8;noise(u.x,u.z,u.team,u,u.w==='bow'||u.w==='xbow'?40:u.nw&&u.nw.kind==='mg'?200:150);
}
function tryFire(u,dt,p,opts={}){const nw=u.nw,ai=u.ai;if(!nw||u.relT>=0||ai.cd>0||u.thT>=0)return false;
  if(u.mag<=0){startReload(u);return false}
  if(u.w==='bow'||u.w==='xbow'){u.drawing=1;u.drawK=Math.min(1,u.drawK+dt*1.4);if(u.drawK<1)return false}
  if(u.aimB<.85)return false;
  // a man pressed to a wall can't fire through it: the muzzle must be on his side of it
  {const m=muzzle(u),o=new V3(u.x,u.y+1.35,u.z),dv=new V3(m.x-o.x,m.y-o.y,m.z-o.z),L=dv.length();if(L>.05){dv.divideScalar(L);const h=G.ray(o,dv,L+.15,{hedge:true});if(h&&h.kind==='col')return false}}
  // men stop to aim beyond close range rather than spraying on the run
  if(!opts.volley&&u.mv>2.6&&(ai.td||0)>22&&!(nw.kind==='ar'||nw.kind==='mg'))return false;
  // still in sight right now? (what they saw a moment ago may have stepped behind a wall); suppressing fire at a last-seen spot is allowed
  if(!opts.volley&&!opts.sup){ai.losT=(ai.losT||0)-dt;if(ai.losT<=0){const m=muzzle(u);ai.losT=.25;ai.losOK=G.los(m.x,m.y,m.z,p.x,p.y,p.z,true)}if(!ai.losOK){ai.vis=false;ai.pt=Math.min(ai.pt,.1);return false}}
  if(!opts.volley&&!clearShot(u,muzzle(u),p)){ai.blockT=(ai.blockT||0)+dt;if(ai.blockT>1.2&&!ai.goal&&u.ai.style!=='form'){ai.blockT=0;const yw=u.yaw+Math.PI/2*(Math.random()<.5?1:-1);ai.goal={x:u.x+Math.sin(yw)*2.5,z:u.z+Math.cos(yw)*2.5}}return false}ai.blockT=0;
  shoot(u,p,opts);u.drawing=null;
  // close in he fires fast; far off he takes his time over each shot; scared men shoot quicker and worse
  const mi=mindOf(u),td=ai.td||30,pace=(opts.sup?1:.72+Math.min(1.1,td/115))*(1.2-mi.skill*.35)*(1-mi.fear*.25);
  if(nw.burst){if(--ai.burst>0)ai.cd=rand(nw.cd[0],nw.cd[1]);else{ai.burst=Math.max(1,Math.round(ri(nw.burst[0],nw.burst[1])*(td<18?1.5:td>80?.6:1)));ai.cd=rand(nw.bcd[0],nw.bcd[1])*pace}}else ai.cd=rand(nw.cd[0],nw.cd[1])*(opts.sup?.6:1)*pace;
  if(u.mag<=0&&nw.rl)startReload(u);else if(u.mag<=0)u.mag=nw.mag;return true}
const PI=Math.PI;
// a wall, fence, hedge or building in the way, or a vehicle or its wreck
function walkBlocked(u,x,z){if(G.blocked(x,z,.35,true))return true;
  for(const v of G.vehicles){if(!v.g||!v.g.parent)continue;const dx=x-v.x,dz=z-v.z;if(Math.abs(dx)>8||Math.abs(dz)>8)continue;const c=Math.cos(v.yaw),s=Math.sin(v.yaw),lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<(v.hw||1)+.35&&Math.abs(lz)<(v.hl||2)+.35)return true}
  return false}
function steer(u,gx,gz,speed,dt){
  if(!isFinite(gx+gz+speed)){u.tmv=0;if(u.ai&&u.ai.goal&&!isFinite(u.ai.goal.x+u.ai.goal.z))u.ai.goal=null;return true}
  const dx=gx-u.x,dz=gz-u.z,d=Math.hypot(dx,dz);if(d<.3){u.tmv=0;return true}
  let vx=dx/d,vz=dz/d;
  // people look where they are going: if the way ahead is blocked (a wall, a hedge, a vehicle, a wreck) they pick the
  // nearest clear heading to one side and keep to that side until they are past it; if they get stuck they back off and go round
  if(u.detour){u.detour.t-=dt;if(u.detour.t<=0||Math.hypot(u.detour.x-u.x,u.detour.z-u.z)<.6)u.detour=null;else{const ex=u.detour.x-u.x,ez=u.detour.z-u.z,el=Math.hypot(ex,ez);vx=ex/el;vz=ez/el}}
  if(d>1.2&&!u.detour){const base=Math.atan2(vx,vz),clear=a=>{const sx=Math.sin(a),sz=Math.cos(a);for(const r of[.8,1.7])if(walkBlocked(u,u.x+sx*r,u.z+sz*r))return false;return true};
    if(!clear(base)){let sd=u.avoid||(Math.random()<.5?1:-1),pick=null;for(const k of[.45,.9,1.35,1.8,2.4]){if(clear(base+sd*k)){pick=base+sd*k;break}if(clear(base-sd*k)){sd=-sd;pick=base+sd*k;break}}
      u.avoid=sd;if(pick==null)pick=base+PI*.85*sd;vx=Math.sin(pick);vz=Math.cos(pick)}else if(u.avoid&&Math.random()<dt*2)u.avoid=null}
  // stuck: hardly moved for a second and a half while trying to → step back and round
  if(speed>.8&&d>1.5){const k=u.stk||(u.stk={x:u.x,z:u.z,t:0});k.t+=dt;if(k.t>1.5){if(Math.hypot(u.x-k.x,u.z-k.z)<.35&&!u.detour){const a=Math.atan2(vx,vz)+PI*(.55+Math.random()*.3)*(u.avoid||(Math.random()<.5?1:-1));u.detour={x:u.x+Math.sin(a)*3,z:u.z+Math.cos(a)*3,t:1.6}}k.x=u.x;k.z=u.z;k.t=0}}
  for(const o of G.units)if(o!==u&&o.alive){const ex=u.x-o.x,ez=u.z-o.z,e2=ex*ex+ez*ez;if(e2<.6&&e2>1e-4){const e=Math.sqrt(e2);vx+=ex/e*(.78-e)*1.2;vz+=ez/e*(.78-e)*1.2}}
  if(G.P.alive){const ex=u.x-G.P.x,ez=u.z-G.P.z,e2=ex*ex+ez*ez;if(e2<.7&&e2>1e-4){const e=Math.sqrt(e2);vx+=ex/e*.8;vz+=ez/e*.8}}
  if(u.stam==null)u.stam=1;if(speed>3.6)u.stam=Math.max(0,u.stam-G.dt*.05);else u.stam=Math.min(1,u.stam+G.dt*.1);let sp=Math.min(speed*(speed>3.6?.7+.3*u.stam:1),d*1.5+.4);for(const w of G.wire)if(u.x>w.x0&&u.x<w.x1&&u.z>w.z0&&u.z<w.z1){sp*=w.stakes?.5:.3;break}
  const l=Math.hypot(vx,vz)||1;u.x+=vx/l*sp*dt;u.z+=vz/l*sp*dt;G.pushOut(u,.3,u.fl?u.y:undefined);u.tmv=sp;u.myaw=Math.atan2(vx,vz);return false}
function meleeResolve(u){const t=u.ai.mt;if(!t)return;const p=chest(t,{});const d=Math.hypot(p.x-u.x,p.z-u.z),reach=(u.lo.spear?2.7:u.lo.bay?2.1:1.8)+.4;
  if(d>reach)return;const dir=new V3(p.x-u.x,0,p.z-u.z).normalize();
  if(t.isP){G.hurtPlayer(rand(26,38)*G.diff.dmg,dir,u,'melee')}else{const r=G.hitUnit(t,rand(40,65),'torso',dir,u);if(r==='block')AU.clang(t.x,t.y+1.2,t.z);else AU.impact('flesh',t.x,t.y+1.1,t.z)}}
function throwRelease(u){const t=u.ai.tt;if(!t)return;const p=chest(t,{});const m=new V3(u.x,u.y+1.9,u.z);const dx=p.x-m.x,dz=p.z-m.z,dh=Math.hypot(dx,dz);
  if(u.ai.throwKind==='jav'){const v=24,dy=p.y-m.y;const v2=v*v,disc=v2*v2-9.8*(9.8*dh*dh+2*dy*v2);const ang=disc>0?Math.atan((v2-Math.sqrt(disc))/(9.8*dh)):.6;const yaw=Math.atan2(dx,dz)+gauss()*.04;
    const dir=new V3(Math.sin(yaw)*Math.cos(ang),Math.sin(ang),Math.cos(yaw)*Math.cos(ang));G.fireBullet({x:m.x,y:m.y,z:m.z,dx:dir.x,dy:dir.y,dz:dir.z,speed:v,team:u.team,dmg:70,owner:u,kind:'jav'});AU.swing(m.x,m.y,m.z);return}
  const ang=.7,v=Math.sqrt(9.8*dh/Math.sin(2*ang))*rand(.85,1.1),yaw=Math.atan2(dx,dz)+gauss()*.1;
  G.throwGrenade(m.x,m.y,m.z,Math.sin(yaw)*Math.cos(ang)*v,Math.sin(ang)*v,Math.cos(yaw)*Math.cos(ang)*v,u.team,u.ai.throwKind,u)}
function startThrow(u,t,kind){if(u.thT>=0)return;u.thT=0;u.ai.tt=t;u.ai.throwKind=kind;if(kind==='jav')u.jav--;else if(kind==='smoke')u.smokeG--;else u.gren--}
G.startThrow=startThrow;

/* ---------------- cover selection ---------------- */
function findCover(u,tp,minD,maxD,fwd,maxMove=18,prefer){
  let best=null,bs=1e9;for(const c of G.cover){if(c.taken&&c.taken!==u&&c.taken.alive)continue;const dx=c.x-u.x,dz=c.z-u.z,dm=Math.hypot(dx,dz);if(dm>maxMove)continue;
    const tx=tp.x-c.x,tz=tp.z-c.z,dt=Math.hypot(tx,tz);if(dt<minD||dt>maxD)continue;
    if(-(c.nx*tx+c.nz*tz)/dt<.45)continue;           // collider between point and target
    if(fwd&&dt>Math.hypot(tp.x-u.x,tp.z-u.z)-3)continue;
    if(!c.low)continue;
    let s=dm+(c.low?0:4)+(c.trench?-6:0)+Math.random()*3;if(prefer)s+=Math.abs(dt-prefer)*.5;if(s<bs)for(const o of G.units)if(o!==u&&o.alive&&o.team===u.team&&Math.abs(o.x-c.x)<2.4&&Math.abs(o.z-c.z)<2.4){s+=4;break}if(s<bs){bs=s;best=c}}
  return best}
function takeCover(u,c){if(u.ai.cover&&u.ai.cover!==c)u.ai.cover.taken=null;u.ai.cover=c;if(c){c.taken=u;u.ai.goal={x:c.x+(c.edge?c.tx*c.edge*.0:0),z:c.z}}}

/* ---------------- the man inside the uniform ----------------
   Every soldier is somebody: his own nerve, skill and drive. Near misses, wounds, blasts and friends going down frighten him;
   friends close by, someone steady giving orders and a quiet minute calm him. Frightened men duck, freeze, peek for half a second and
   shoot wild. Past breaking point they run for cover, get their breath back, and return to the line. They only know what they
   have seen, heard or been told: otherwise they work from where they last saw you, or a rough idea of where the enemy must be. */
const FR=()=>clamp(.5+gauss()*.19,.08,.92);
function mindOf(u){return u.mind||(u.mind={nerve:u.role==='officer'?clamp(FR()+.25,.5,.97):FR(),skill:FR(),dash:FR(),fear:0,mates:3,foes:0,led:false,lead:u.role==='officer',t:rand(0,1),st:null,ht:0,panics:0})}
G.mindOf=mindOf;
function frighten(u,k){if(!u.ai||u.remote)return;const m=mindOf(u);m.fear=Math.min(1.2,m.fear+k*(1.3-m.nerve))}
// something terrible just happened next to him: flinch, and some men lock up for a moment
function shock(u,k){frighten(u,k);const m=mindOf(u);if(!m.st&&u.ai.style!=='seat'&&Math.random()<k*(1.25-m.nerve)*1.6){m.st='freeze';m.ht=rand(.35,1.1)+k*(1-m.nerve)*1.4}}
const dug=u=>u.fl||(u.ai.cover&&u.ai.cover.trench);
function panic(u){const ai=u.ai,m=mindOf(u),p=tpos(u);m.st='panic';m.panics++;m.ht=rand(3,6.5);m.at=false;m.cov=ai.cover;u.drawing=null;u.relT=-1;
  if(AU.shout&&Math.random()<.5)AU.shout(u.x,u.y+1.6,u.z);
  // nobody climbs out of a trench or a house to run: he curls up where he is
  if(dug(u)){m.at=true;m.gx=u.x;m.gz=u.z;return}
  // an army of the line that breaks twice stays broken
  if(m.panics>1&&u.team===1&&G.war.era<=3&&G.battle&&G.battle.t>25){if(ai.cover)ai.cover.taken=null;ai.cover=null;ai.style='rout';m.st=null;return}
  const c=p?findCover(u,p,ai.td+4,ai.td+45,false,26):null;if(ai.cover){ai.cover.taken=null;ai.cover=null}
  if(c){c.taken=u;m.hid=c;m.gx=c.x;m.gz=c.z}else{m.hid=null;const dx=p?u.x-p.x:0,dz=p?u.z-p.z:(u.team?-1:1),d=Math.hypot(dx,dz)||1,run=rand(13,22);m.gx=u.x+dx/d*run+rand(-5,5);m.gz=u.z+dz/d*run+rand(-5,5)}}
// he has got hold of himself: back to what he was doing
function rally(u){const ai=u.ai,m=u.mind;m.st=null;m.fear=Math.min(m.fear,.35);if(m.hid){if(m.hid.taken===u)m.hid.taken=null;m.hid=null}
  const s=ai.style;ai.goal=null;if(s==='skirm'){ai.phase='fire';ai.t=rand(1,3)}else if(s==='ambush'){ai.phase='hide';ai.t=rand(.5,2)}else if(s==='team'){ai.arrived=false;ai.goalDone=false}else if(s==='trench')ai.phase=ai.phase==='prone'?'walk':ai.phase
  else if(s==='hold'&&ai.post){ai.atPost=false;if(m.cov&&(!m.cov.taken||!m.cov.taken.alive)){takeCover(u,m.cov);ai.goal=null;ai.post={x:m.cov.x,z:m.cov.z}}}
  m.cov=null}
function mindTick(u,dt){const ai=u.ai,m=mindOf(u);if(u.remote||(u.seat&&!u.seat.walk)||ai.style==='rout')return false;
  // who is with me, and who is nearly on top of us
  m.t-=dt;if(m.t<=0){m.t=rand(.7,1.2);let near=0,foe=0,led=m.lead;const P=G.P;
    for(const o of G.units){if(!o.alive||o===u)continue;const dx=o.x-u.x,dz=o.z-u.z,d2=dx*dx+dz*dz;if(d2>625)continue;if(o.team===u.team){near++;if(o.mind&&o.mind.lead&&!o.mind.st)led=true}else if(d2<400)foe++}
    if(P.alive&&!P.off){const d2=(P.x-u.x)**2+(P.z-u.z)**2;if(u.team===0&&d2<400){near+=2;led=true}else if(u.team===1&&d2<400)foe++}
    m.mates=near;m.foes=foe;m.led=led;if(!led&&near>=3&&m.nerve>.55)m.lead=true}   // somebody steady takes charge
  const form=ai.style==='form'||ai.style==='archer',wound=u.hp0&&u.hp<u.hp0*.5?.05:0,alone=m.mates===0?.05:0,odds=m.foes>m.mates+2?.05:0;
  const calm=.05+.06*m.nerve+Math.min(5,m.mates)*.007+(m.led?.025:0)+(ai.supp<.1?.06:0);
  m.fear=clamp(m.fear+((ai.supp*.15+wound+alone+odds)*(1.35-m.nerve)-calm)*dt,0,1.2);
  if(m.st==='freeze'){m.ht-=dt;u.tmv=0;u.aimB=Math.max(0,u.aimB-dt*3);u.st=G.war.era>=4&&m.fear>.6?2:1;if(m.ht<=0)m.st=null;else return true}
  if(!m.st&&m.fear>=1&&!(ai.mt&&u.swT>=0)&&!(u.medic&&ai.treat)&&u.thT<0)panic(u);
  if(m.st==='panic'){u.aimB=Math.max(0,u.aimB-dt*4);if(!m.at){u.st=0;if(steer(u,m.gx,m.gz,(u.run||3.6)*1.2,dt)||Math.hypot(m.gx-u.x,m.gz-u.z)<.8)m.at=true;else{face(u,u.myaw,dt,8);m.run=(m.run||0)+dt;if(m.run>9)m.at=true}return true}
    m.run=0;u.tmv=0;u.st=G.war.era>=4&&!m.hid&&!dug(u)?2:1;m.ht-=dt*(m.led?1.5:1);m.fear=Math.max(0,m.fear-dt*.14);u.look=lerp(u.look||0,Math.sin(G.time*1.7+u.id)*.6,Math.min(1,dt*3));
    if(m.ht<=0){rally(u);return false}return true}
  if(m.st)return true;
  // caught empty in the open: get behind something before reloading
  if(u.relT>=0&&!m.rl){m.rl=1;if(!ai.cover&&!ai.goal&&!form&&G.war.era>=3&&ai.td<90&&ai.td>8&&(ai.style==='free'||ai.style==='hold')){const p=tpos(u),c=p&&findCover(u,p,4,ai.td+8,false,7);if(c){takeCover(u,c);if(ai.style==='hold'){ai.post={x:c.x,z:c.z};ai.atPost=false;ai.goal=null}}}}else if(u.relT<0)m.rl=0;
  return false}
// you don't see a man just because nothing is in the way: distance, stillness, lying low and the corner of your eye all hide him
function noticed(u,t,p,d,off){const ai=u.ai;if(d<14||(ai.tgt===t&&ai.seenT&&G.time-ai.seenT<4)||(ai.threat===t&&G.time-(ai.threatT||0)<4))return true;
  const P=G.P,low=t.isP?(P.prone>.5?.3:P.stance===1?.6:P.ride?1.6:1):(t.prB>.5?.35:t.stB>.5?.65:1);
  const shot=t.isP?G.noises.some(n=>n.src===t&&G.time-n.t<2&&n.r>30):G.time-(t.firedT||-99)<2;
  return Math.random()<60/d*low*(p.mv?1.6:1)*(shot?3:1)*(off>.9?.45:1)*(.7+mindOf(u).skill*.6)*(1-ai.supp*.5)}
// how many friends are already on each target, so the fire gets spread out
let TGC=new Map(),TGt=-1;function onTarget(t){if(G.time-TGt>.5||G.time<TGt){TGt=G.time;TGC=new Map();for(const o of G.units)if(o.alive&&o.ai&&o.ai.tgt&&o.ai.vis)TGC.set(o.ai.tgt,(TGC.get(o.ai.tgt)||0)+1)}return TGC.get(t)||0}
// don't bunch up: one burst or one shell gets you all
function spaced(u,g){for(let k=0;k<3;k++){let hit=null;for(const o of G.units){if(o===u||!o.alive||o.team!==u.team||!o.ai)continue;const q=o.ai.goal||o;if((q.x-g.x)**2+(q.z-g.z)**2<9){hit=q;break}}if(!hit)break;g.x+=(g.x>=hit.x?1:-1)*3.2}return g}
// shot at from the same spot for too long: shift to the next bit of cover along
function displace(u){const ai=u.ai,p=tpos(u),c0=ai.cover;if(!p||!c0||c0.trench||u.fl)return false;const c=findCover(u,p,6,ai.td+7,false,9);if(!c||c===c0)return false;
  takeCover(u,c);if(ai.style==='hold'){ai.post={x:c.x,z:c.z};ai.atPost=false;ai.goal=null}else if(ai.style==='skirm')ai.phase='move';return true}
// a horse at the gallop or a tank coming straight at you: get out of the way
function dodge(u,dt){const ai=u.ai;if(ai.dg){ai.dg.t-=dt;if(ai.dg.t<=0)ai.dg=null;else{u.st=0;u.aimB=0;steer(u,u.x+ai.dg.x*3,u.z+ai.dg.z*3,5.2,dt);return true}}
  ai.dgT=(ai.dgT||0)-dt;if(ai.dgT>0)return false;ai.dgT=.2;if(u.lo.spear||u.fl||ai.style==='form')return false;
  const chk=(x,z,yaw,v,w)=>{if(v<4)return false;const dx=u.x-x,dz=u.z-z,f=dx*Math.sin(yaw)+dz*Math.cos(yaw),l=dx*Math.cos(yaw)-dz*Math.sin(yaw);if(f<0||f>v*.9||Math.abs(l)>w)return false;const sd=l>=0?1:-1;ai.dg={x:Math.cos(yaw)*sd,z:-Math.sin(yaw)*sd,t:rand(.5,.9)};
    // he makes up his mind once per charge: the quick ones jump, the rest freeze or see it too late
    if(!ai.dgD||G.time>ai.dgD.t)ai.dgD={t:G.time+3,go:Math.random()<.1+mindOf(u).skill*.6};if(ai.dgD.go)return true;ai.dg=null;return false};
  const r=G.P.ride;if(r&&r.type==='horse'&&u.team===1&&chk(r.obj.x,r.obj.z,r.obj.yaw,r.obj.spd,2))return true;
  for(const v of G.vehicles)if(v.alive&&Math.abs(v.x-u.x)<16&&Math.abs(v.z-u.z)<16&&chk(v.x,v.z,v.yaw,v.spd||0,(v.hw||1)+1))return true;return false}

/* ---------------- brains ---------------- */
function engage(u,dt,opts={}){
  const ai=u.ai,p=tpos(u);if(!p){u.aimB=Math.max(0,u.aimB-dt*2);return}
  const canSee=ai.vis,sup=opts.sup&&ai.lastSeen;const aimp=canSee?p:sup?{x:ai.lastSeen.x+rand(-1.5,1.5),y:ai.lastSeen.y,z:ai.lastSeen.z+rand(-1.5,1.5),mv:false}:null;
  if(!aimp){u.aimB=Math.max(0,u.aimB-dt*1.5);ai.visT=0;
    {const ls=ai.lastSeen,lt=Math.max(ai.seenT||0,ai.heard||0,ai.shared||0);if(ls&&G.time-lt<7){const ty=Math.atan2(ls.x-u.x,ls.z-u.z);if(u.mv<.3&&!ai.cover)face(u,ty,dt,3);u.look=lerp(u.look||0,clamp(angDiff(u.yaw,ty),-.9,.9),Math.min(1,dt*4))}
      else{ai.scan=(ai.scan==null?Math.random()*6:ai.scan)+dt*.45;u.look=lerp(u.look||0,Math.sin(ai.scan)*.7+Math.sin(ai.scan*2.7)*.15,Math.min(1,dt*2))}}if(u.nw&&u.nw.rl&&u.mag<u.nw.mag*.6&&u.relT<0)startReload(u);return}
  ai.visT+=dt;const on=aimAt(u,aimp,dt);u.aimB=Math.min(1,u.aimB+dt*3);
  const range=u.w==='bow'||u.w==='xbow'?80:u.w==='musket'?110:200;
  if(on&&ai.visT>(opts.quick?.2:.55)&&G.time>=(ai.reactT||0)&&ai.td<range&&!ai.hold)tryFire(u,dt,aimp,{sup:!canSee});
}
function coverCycle(u,dt){const ai=u.ai,c=ai.cover,m=mindOf(u);if(!c)return engage(u,dt);const scared=m.fear>.55||ai.supp>.65;
  ai.hide-=dt;
  // nobody stands in the open to reload with a wall right there
  if(ai.peek&&u.relT>=0&&G.war.era>=2){ai.peek=false;ai.hide=rand(.2,.8)}
  if(ai.peek){u.st=c.low&&!c.trench?0:c.crater?1:0;if(c.crater&&G.war.era>=4)u.st=2;engage(u,dt,{quick:ai.snap});if(ai.hide<=0||(ai.supp>.8&&Math.random()<dt*2)){ai.peek=false;ai.peeks=(ai.peeks||0)+1;ai.hide=rand(.8,2.4)*(1+ai.supp*1.5)*(1.4-m.nerve*.8)*(scared?1.5:1);
      // pop up in the same place again and again and somebody will be waiting for it
      if(ai.peeks>=(scared?2:ri(3,5))&&ai.vis){ai.peeks=0;if(Math.random()<.65&&displace(u))return}}}
  else{u.st=1;u.aimB=Math.max(0,u.aimB-dt*3);if(u.mag<(u.nw?u.nw.mag:1)*.5&&u.relT<0)startReload(u);
    if(ai.hide<=0&&u.relT<0){ai.peek=true;ai.snap=scared;ai.hide=scared?rand(.7,1.5):rand(2,5)*(.75+m.nerve*.5)}}
  face(u,Math.atan2(-c.nx,-c.nz),dt,2)}
function meleeBrain(u,dt){const ai=u.ai,p=tpos(u);if(!p){u.mv=0;return}
  const dx=p.x-u.x,dz=p.z-u.z,d=Math.hypot(dx,dz),reach=u.lo.spear?2.4:u.lo.bay?1.9:1.5;u.st=0;
  // between blows: give ground, circle, look for the opening, then step in
  if(d<reach+1.5&&ai.cd>.3&&u.swT<0){const m=mindOf(u);if(!ai.ftT||G.time>ai.ftT){ai.ftT=G.time+rand(.35,.9);ai.ft1=Math.random()<.2?0:Math.random()<.5?-1:1}
    const out=d<reach*.9+(1-m.nerve)*.7?1.3:d>reach+.8?-.6:0,nx=-dx/d*out-dz/d*ai.ft1*.95,nz=-dz/d*out+dx/d*ai.ft1*.95;
    if(!G.blocked(u.x+nx*.6,u.z+nz*.6,.35,true)){u.x+=nx*dt;u.z+=nz*dt;G.pushOut(u,.3,u.fl?u.y:undefined);u.tmv=Math.hypot(nx,nz)*.8}else u.tmv=0;
    face(u,Math.atan2(dx,dz),dt,7);u.look=0;u.aimP=0;u.aimB=1;return}
  if(d>reach){let ax=-dx/d,az=-dz/d;if(d<14){let n=0;for(const o of G.units)if(o!==u&&o.alive&&o.team===u.team&&o.ai&&o.ai.tgt===ai.tgt&&o.id<u.id&&Math.hypot(o.x-p.x,o.z-p.z)<4)n++;if(n){const a=(n%2?1:-1)*Math.ceil(n/2)*.75,c=Math.cos(a),sn=Math.sin(a);const rx=ax*c-az*sn,rz=ax*sn+az*c;ax=rx;az=rz}}steer(u,p.x+ax*reach*.8,p.z+az*reach*.8,u.lo.melee?u.run:4.2,dt)}else u.tmv=0;
  face(u,Math.atan2(dx,dz),dt,6);u.look=0;u.aimP=0;u.aimB=1;
  if(d<reach+.5&&u.swT<0&&ai.cd<=0){u.swT=0;u.swHit=0;ai.mt=ai.tgt;ai.cd=rand(.85,1.7)*(1.25-mindOf(u).dash*.5);AU.swing(u.x,u.y+1.3,u.z)}
  if(!ai.shouted&&d<12){ai.shouted=1;if(Math.random()<.6)AU.shout(u.x,u.y+1.6,u.z)}}
const BR={};
BR.hold=u=>{const ai=u.ai,dt=G.dt;if(ai.post&&!ai.atPost){u.st=0;if(steer(u,ai.post.x,ai.post.z,3.4,dt))ai.atPost=true;else{u.aimB=Math.max(0,u.aimB-dt*3);face(u,u.myaw,dt,6);return}}
  u.tmv=0;if(ai.cover)coverCycle(u,dt);else{u.st=ai.kneel?1:0;engage(u,dt);strafe(u,dt,ai.post||ai.home||(ai.home={x:u.x,z:u.z}))}
  const p=tpos(u);if(p&&ai.td<6&&(u.lo.bay||u.lo.melee))ai.style='charge'};
BR.charge=u=>meleeBrain(u,G.dt);
// rushing forward with the player: sprint to a spot beside them, then drop to a knee and fire; a bayonet closes in at the end
BR.rush=u=>{const ai=u.ai,dt=G.dt;if(!ai.post){ai.style=ai.preRush||'free';return}
  if(!ai.atPost){u.st=0;u.aimB=Math.max(0,u.aimB-dt*3);if(steer(u,ai.post.x,ai.post.z,5.3,dt))ai.atPost=true;else{face(u,u.myaw,dt,8);return}}
  u.tmv=0;u.st=1;engage(u,dt);const p=tpos(u);if(p&&ai.td<6&&(u.lo.bay||u.lo.melee))ai.style='charge'};
G.unitTakeCover=(u,c)=>takeCover(u,c);
// doing something ordinary: walk to it, then stand or kneel facing it; anything seen of the enemy ends it at once
BR.act=u=>{const ai=u.ai,a=ai.act,dt=G.dt;if(!a||ai.tgt&&ai.vis||(ai.supp||0)>.4){if(a&&a.end)a.end(u,true);ai.act=null;ai.style=ai.preAct||'hold';return}
  if(a.go&&!a.there){u.st=0;u.aimB=Math.max(0,u.aimB-dt*3);if(steer(u,a.go.x,a.go.z,a.sp||2.4,dt))a.there=true;else{face(u,u.myaw,dt,6);return}}
  u.tmv=0;u.st=a.kneel?1:0;u.aimB=Math.max(0,u.aimB-dt*3);if(a.face!=null)face(u,a.face,dt,4)};
// riding in a vehicle or crewing a gun: the vehicle code says where (u.seat.p) and whether they may shoot their own weapon;
// before they are aboard they walk to the door
BR.seat=u=>{const ai=u.ai,dt=G.dt,s=u.seat;if(!s){ai.style=ai.prevStyle||'free';return}
  if(s.walk){u.st=0;if(steer(u,s.door.x,s.door.z,s.spd||4.6,dt)||Math.hypot(s.door.x-u.x,s.door.z-u.z)<1.1){s.walk=false;s.onT=G.time}else{face(u,u.myaw,dt,6);u.aimB=Math.max(0,u.aimB-dt*3);return}}
  u.tmv=0;u.st=0;u.x=s.p.x;u.z=s.p.z;
  if(s.fire){engage(u,dt,{quick:true});if(!ai.vis)face(u,s.yaw,dt,4)}else{u.aimB=Math.max(0,u.aimB-dt*3);face(u,s.yaw,dt,8)}};
G.unitSeat=(u,seat)=>{if(seat){if(u.ai.style!=='seat')u.ai.prevStyle=u.ai.style;u.ai.style='seat';u.seat=seat;u.ai.cover&&(u.ai.cover.taken=null);u.ai.cover=null}else{u.seat=null;u.ai.style=u.ai.prevStyle||'free';if(u.J&&u.J.wpn)u.J.wpn.visible=true}};
BR.free=u=>{const ai=u.ai,dt=G.dt;if(ai.goal){u.st=ai.search?1:0;if(steer(u,ai.goal.x,ai.goal.z,ai.search?2.1:u.run,dt)){ai.goal=null;ai.search=0}if(ai.search&&ai.vis){ai.goal=null;ai.search=0}face(u,u.myaw,dt,6);u.aimB=Math.max(ai.search?.8:.3,u.aimB-dt)}
  else{u.tmv=0;engage(u,dt);strafe(u,dt,ai.home||(ai.home={x:u.x,z:u.z}));
    const ls=ai.lastSeen;if(!ai.vis&&ls&&ai.seenT&&G.time-ai.seenT>8&&G.time-ai.seenT<40&&Math.random()<dt*.25){const d=Math.hypot(ls.x-u.x,ls.z-u.z);if(d>6&&d<70){ai.goal={x:u.x+(ls.x-u.x)*.7+rand(-3,3),z:u.z+(ls.z-u.z)*.7+rand(-3,3)};ai.search=1;ai.home=null}}}};
BR.rout=u=>{u.st=0;u.aimB=0;steer(u,u.x+(u.team?0:0),u.team?-120:120,4.4,G.dt);face(u,u.myaw,G.dt,6);if(u.z<-100||u.z>66){u.alive=false;u.gone=1;u.routed=1;G.onKill&&G.onKill(u,null,'rout')}};
// skirmisher: rush forward cover to cover, kneel and fire, bayonet charge when close
BR.skirm=u=>{const ai=u.ai,dt=G.dt,p=tpos(u);if(!p){u.tmv=0;return}
  if(G.bt>ai.chargeT&&ai.td<35&&(u.lo.bay))ai.style='charge';
  if(ai.phase==='move'){u.st=G.war.era>=4?1:0;if(G.war.era>=4&&ai.supp<.35)u.st=0;if(steer(u,ai.goal.x,ai.goal.z,(G.war.era>=4?(ai.supp<.35?4.1:3):3.6)*(.88+mindOf(u).dash*.28),dt)){ai.phase='fire';ai.t=rand(4,8.5)*(1.3-mindOf(u).dash*.5);ai.wt=0}else{face(u,u.myaw,dt,6);u.aimB=Math.max(0,u.aimB-dt*2)}return}
  ai.t-=dt;u.tmv=0;if(ai.cover)coverCycle(u,dt);else{u.st=1;engage(u,dt)}
  if(ai.t<=0&&u.relT<0){const dx=p.x-u.x,dz=p.z-u.z,d=Math.hypot(dx,dz);if(d<14&&!u.lo.bay){ai.t=4;return}
    // full magazine first, then wait for the man beside you to get down and cover you before you go; badly shaken men stay put
    if(u.nw&&u.nw.rl&&u.nw.mag>1&&u.mag<u.nw.mag*.4){startReload(u);ai.t=.5;return}
    if(mindOf(u).fear>.7){ai.t=rand(1.5,3);return}
    if((ai.wt||0)<3&&G.units.some(o=>o!==u&&o.alive&&o.team===u.team&&o.ai.style==='skirm'&&o.ai.phase==='move'&&Math.abs(o.x-u.x)<9&&Math.abs(o.z-u.z)<9)){ai.wt=(ai.wt||0)+1;ai.t=rand(.6,1.2);return}
    if(!ai.vis&&ai.seenT&&G.time-ai.seenT>6&&u.id%2===0&&!u.lo.bay){if(ai.cover){ai.cover.taken=null;ai.cover=null}ai.goal=flankGoal(u,p);ai.phase='move';return}
    const c=findCover(u,p,8,d-4,true,14);if(c){takeCover(u,c)}else{if(ai.cover){ai.cover.taken=null;ai.cover=null}const fwd=Math.min(rand(6,11),d-8);const s=rand(-.5,.5);ai.goal=spaced(u,{x:u.x+dx/d*fwd-dz/d*s*4,z:u.z+dz/d*fwd+dx/d*s*4})}
    ai.phase='move'}};
// trench assault: wait in trench, go over the top, advance, drop into craters, grenades, charge
BR.trench=u=>{const ai=u.ai,dt=G.dt,p=tpos(u);
  if(!G.battle.over){u.st=1;u.tmv=0;u.aimB=0;face(u,u.team?0:Math.PI,dt,3);return}
  if(!p){u.tmv=0;return}const d=ai.td;
  if(d<16){ai.style=u.lo.bay||u.lo.melee?'charge':'free';if(!(u.lo.bay||u.lo.melee)){ai.goal=null}return}
  if(d<30&&u.gren>0&&ai.vis===false&&Math.random()<dt*.5){startThrow(u,ai.tgt,'frag');return}
  if(d<34&&u.gren>0&&Math.random()<dt*.2){startThrow(u,ai.tgt,'frag');return}
  if(ai.phase==='prone'){ai.t-=dt;u.st=2;u.tmv=0;engage(u,dt);if(ai.t<=0){ai.phase='walk';ai.t=rand(4,8)}return}
  if(ai.phase==='stop'){ai.t-=dt;u.st=0;u.tmv=0;engage(u,dt,{quick:true});if(ai.t<=0){ai.phase='walk';ai.t=rand(4,9)}return}
  ai.t-=dt;u.st=0;u.aimB=Math.max(0,u.aimB-dt*2);u.pose='low';const gx=u.x+(ai.lane||0)*.0,gz=u.z+(u.team?10:-10);steer(u,gx,gz,ai.jog?3.1:1.6,dt);face(u,u.team?0:Math.PI,dt,3);
  if(ai.t<=0){u.pose='ready';const cr=G.cover.find(c=>c.crater&&!c.taken&&Math.abs(c.x-u.x)<5&&(c.z-u.z)*(u.team?1:-1)>0&&(c.z-u.z)*(u.team?1:-1)<7);
    if(cr&&Math.random()<.6){takeCover(u,cr);ai.phase='prone';ai.t=rand(4,8);u.x=cr.x;u.z=cr.z}else{ai.phase='stop';ai.t=rand(1.5,3)}ai.jog=Math.random()<.4}};
// fire team: bounding overwatch
BR.team=u=>{const ai=u.ai,dt=G.dt,ft=ai.ft,p=tpos(u);if(!p){u.tmv=0;return}
  if(ai.td<13){u.st=0;if(ai.td>7)steer(u,p.x,p.z,2.6,dt);else{u.tmv=0;strafe(u,dt,null)}engage(u,dt,{quick:true});return}
  if(u.gren>0&&ai.td<30&&!ai.vis&&ai.visLost>3&&Math.random()<dt*1.2){startThrow(u,ai.tgt,'frag');return}
  ai.visLost=ai.vis?0:(ai.visLost||0)+dt;
  if(!ai.vis&&ai.seenT&&G.time-ai.seenT>5&&!ai.flanked&&u.id%3===0&&ai.td<90){ai.flanked=1;if(ai.cover){ai.cover.taken=null;ai.cover=null}ai.goal=flankGoal(u,p);ai.arrived=false}
  if(ft.moving){if(!ai.goal){const c=findCover(u,p,10,ai.td-5,true,16,ai.td-12);if(c){takeCover(u,c)}else{const dx=p.x-u.x,dz=p.z-u.z,d=ai.td;ai.goal=spaced(u,{x:u.x+dx/d*8+rand(-3,3),z:u.z+dz/d*8+rand(-3,3)})}}
    const clearRun=ai.supp<.35;u.st=clearRun?0:1;u.pose='low';if(steer(u,ai.goal.x,ai.goal.z,(clearRun?4.2:3)*(.88+mindOf(u).dash*.28),dt)){ai.arrived=true;u.pose='ready'}else face(u,u.myaw,dt,6);if(ai.arrived){u.tmv=0;if(ai.cover)coverCycle(u,dt);else{u.st=1;engage(u,dt)}}}
  else{u.tmv=0;u.pose='ready';if(ai.cover&&!ai.goalDone){if(steer(u,ai.cover.x,ai.cover.z,3.3,dt))ai.goalDone=true}
    if(ai.cover){ai.peek=true;u.st=ai.cover.low?0:1;engage(u,dt,{sup:true})}else{u.st=G.war.era>=5&&Math.random()<.002?2:u.st||1;engage(u,dt,{sup:true})}}};
// guerrilla ambush: hidden, fire bursts, relocate laterally, some close in
BR.ambush=u=>{const ai=u.ai,dt=G.dt,p=tpos(u);if(!p){u.tmv=0;return}
  if(ai.phase==='move'){u.st=1;if(steer(u,ai.goal.x,ai.goal.z,2.8,dt)){ai.phase='hide';ai.shots=0;ai.t=rand(1,3)}else face(u,u.myaw,dt,6);return}
  if(ai.phase==='hide'){u.tmv=0;u.st=ai.prone?2:1;ai.t-=dt;u.aimB=Math.max(0,u.aimB-dt);if(ai.t<=0)ai.phase='fire';return}
  u.tmv=0;u.st=ai.prone?2:1;const before=u.mag;engage(u,dt);if(u.mag<before)ai.shots++;
  if(ai.shots>=ai.maxShots||(ai.supp>.85&&Math.random()<dt)){const dx=p.x-u.x,dz=p.z-u.z,d=Math.hypot(dx,dz);const side=Math.random()<.5?-1:1,adv=ai.aggro?rand(5,10):rand(-3,3);
    let gx=u.x-dz/d*side*rand(7,13)+dx/d*adv,gz=u.z+dx/d*side*rand(7,13)+dz/d*adv;const f=G.foliage.reduce((b,s)=>{const e=Math.hypot(s.x-gx,s.z-gz);return e<b[1]&&Math.hypot(s.x-p.x,s.z-p.z)>12?[s,e]:b},[null,9])[0];if(f){gx=f.x+rand(-1,1);gz=f.z+rand(-1,1)}
    ai.goal={x:gx,z:gz};ai.phase='move';ai.maxShots=ri(3,7);ai.prone=Math.random()<.4}
  if(ai.aggro&&ai.td<10&&u.lo.bay)ai.style='charge'};
// horse-archer skirmish: keep range band, circle, shoot
BR.horse=u=>{const ai=u.ai,dt=G.dt,p=tpos(u);if(!p){u.tmv=0;return}const dx=p.x-u.x,dz=p.z-u.z,d=Math.hypot(dx,dz);u.st=0;
  if(!ai.dir||Math.random()<dt*.15)ai.dir=Math.random()<.5?-1:1;let gx,gz;
  if(d>38){gx=p.x;gz=p.z}else if(d<18){gx=u.x-dx/d*10;gz=u.z-dz/d*10}else{gx=u.x-dz/d*ai.dir*6;gz=u.z+dx/d*ai.dir*6}
  ai.ht=(ai.ht||0)-dt;if(ai.ht>0){u.tmv=0;engage(u,dt,{quick:true})}else{steer(u,gx,gz,4,dt);u.aimB=Math.max(0,u.aimB-dt*2);face(u,u.myaw,dt,5);if(Math.random()<dt*.5&&d<45)ai.ht=rand(2,3.5)}};
// formation member: follows slot, squad decides orders
BR.form=u=>{const ai=u.ai,dt=G.dt,sq=u.sq,s=ai.slot;if(!s){u.tmv=0;return}
  const d=Math.hypot(s.x-u.x,s.z-u.z);if(d>.3)steer(u,s.x,s.z,Math.min(3.8,sq.speed+d*.9),dt);else u.tmv=0;
  const p=tpos(u);
  if(sq.order==='aim'||sq.order==='fire'){u.pose='ready';u.st=ai.front&&sq.kneel?1:0;if(p){u.aimB=Math.min(1,u.aimB+dt*2.5);aimAt(u,p,dt);u.look=clamp(u.look,-.45,.45)}
    if(sq.order==='fire'&&!ai.fired&&G.time>=ai.fireAt&&p&&u.mag>0){ai.fired=1;ai.cd=0;u.aimB=1;shoot(u,sq.volleyPt?{x:sq.volleyPt.x+rand(-4,4),y:sq.volleyPt.y,z:sq.volleyPt.z+rand(-4,4)}:p,{volley:!!sq.volleyPt});if(u.nw&&u.nw.rl)startReload(u);else u.mag=u.nw?u.nw.mag:0}}
  else{u.st=0;ai.fired=0;u.aimB=Math.max(0,u.aimB-dt*2);u.pose=sq.pose||'ready';u.look*=.9;u.aimP*=.9;face(u,sq.yaw,dt,3);
    if(sq.type==='block'&&u.lo.spear&&sq.dist<30){u.pose='ready'}}
  if(u.role==='officer'){u.pose=sq.order==='aim'||sq.mode==='march'?'order':'ready'}
  if(u.role==='drummer'){u.aimB=0}};
BR.archer=u=>BR.form(u);

/* ---------------- medics ----------------
   From the 1850s on, roughly one soldier in eight on each side is a medic: armband and bag. When no enemy is right on top of him
   he goes to the worst-hurt comrade nearby (or to you), kneels, and patches him up. The wounded shout for him. */
function medicKit(u){if(u.medKit||!u.J)return;u.medKit=1;const bm=A.mat(0xf2f2ee,{r:.8}),J=u.J;for(const arm of[J.lsh,J.rsh])if(arm){const band=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.11,10),bm);band.position.set(0,-.14,0);arm.add(band)}const bag=new THREE.Mesh(new THREE.BoxGeometry(.26,.2,.12),A.mat(G.war.era>=5?0x4a5236:0x6a5a3a,{map:A.tex.fabric,r:.9}));
  bag.position.set(.18,-.05,-.12);(J.hips||J.pelvis||J.spine||u.root).add(bag)}
G.medicCheck=function(dt){if(G.war.era<3||!G.battle||!G.battle.wave)return;G._medT=(G._medT||0)-dt;if(G._medT>0)return;G._medT=2;
  for(const team of[0,1]){const us=G.units.filter(u=>u.alive&&u.team===team&&!u.crowd&&!u.remote&&!u.fl&&u.ai&&!u.lo.melee);const meds=us.filter(u=>u.medic).length,want=Math.floor(us.length/8);
    for(let i=meds;i<want;i++){const c=us.find(u=>!u.medic&&u.role!=='officer'&&u.role!=='mg'&&!u.lo.mg&&u.ai.style!=='form');if(!c)break;c.medic=1;medicKit(c)}}};
function hurtFrac(o){return o.isP?G.P.hp/100:o.hp/(o.hp0||o.hp||100)}
function medicTick(u,dt){const ai=u.ai;if(ai.flee)return false;
  if(ai.vis&&ai.td<14&&!ai.pat)return false;                       // fight first when the enemy is close
  ai.medT=(ai.medT||0)-dt;if(ai.medT<=0&&!ai.treat){ai.medT=1;let best=null,bs=.72;
    for(const o of G.units){if(o===u||!o.alive||o.team!==u.team||o.fl||(o.medBy&&o.medBy!==u&&o.medBy.alive))continue;const f=hurtFrac(o);if(f>=bs)continue;const d=Math.hypot(o.x-u.x,o.z-u.z);if(d>45)continue;bs=f;best=o}
    if(u.team===0&&G.P.alive&&!G.P.ride&&!G.P.off&&(G.P.hp<62||G.P.bleed>0)&&Math.hypot(G.P.x-u.x,G.P.z-u.z)<45&&(!best||G.P.hp/100<bs+.1))best=G.PT;
    if(ai.pat&&ai.pat!==best&&ai.pat.medBy===u)ai.pat.medBy=null;ai.pat=best;if(best&&!best.isP)best.medBy=u}
  const t=ai.pat;if(!t)return false;const alive=t.isP?G.P.alive:t.alive;if(!alive||hurtFrac(t)>.97&&!(t.isP&&G.P.bleed>0)){ai.pat=null;ai.treat=0;return false}
  const tx=t.isP?G.P.x:t.x,tz=t.isP?G.P.z:t.z,d=Math.hypot(tx-u.x,tz-u.z);
  if(d>1.3){ai.treat=0;if(ai.cover){ai.cover.taken=null;ai.cover=null}u.st=ai.supp>.4?1:0;u.pose='low';steer(u,tx,tz,ai.supp>.4?2.8:u.run||4.2,dt);face(u,u.myaw,dt,6);u.aimB=Math.max(0,u.aimB-dt*3);return true}
  u.tmv=0;u.st=1;u.aimB=Math.max(0,u.aimB-dt*3);face(u,Math.atan2(tx-u.x,tz-u.z),dt,5);ai.treat=(ai.treat||0)+dt;
  if(ai.treat>3.4){ai.treat=0;ai.pat=null;if(t.isP){const P=G.P;P.hp=Math.min(100,P.hp+45);P.bleed=0;G.banner&&G.banner('Patched up','A medic dressed your wounds.')}else{t.hp=Math.min(t.hp0||100,t.hp+60);t.ai.wounded=0;t.medBy=null}AU.mech&&AU.mech('in',u.x,u.y,u.z)}
  return true}
G.medicTick=medicTick;
/* ---------------- squads ---------------- */
G.squads=[];
function squad(team,type,o){const sq=Object.assign({team,type,units:[],ax:0,az:0,yaw:team?0:Math.PI,mode:'march',t:0,speed:1.1,sp:.9,cols:8,order:null,pose:'ready',volleys:0,hold:false,dist:999,kneel:true,start:G.time},o);G.squads.push(sq);return sq}
function slotPos(sq,i,n){const cols=Math.min(sq.cols,n),col=i%cols,row=Math.floor(i/cols),fx=Math.sin(sq.yaw),fz=Math.cos(sq.yaw),rx=-Math.cos(sq.yaw),rz=Math.sin(sq.yaw);
  const ox=(col-(cols-1)/2)*sq.sp,oz=-row*sq.sp*(sq.rowGap||1);return{x:sq.ax+rx*ox+fx*oz,z:sq.az+rz*ox+fz*oz,front:row===0}}
function opposingCenter(team){let sx=0,sz=0,n=0;if(team===1&&G.P.alive&&!G.P.off){sx+=G.P.x*3;sz+=G.P.z*3;n+=3}for(const u of G.units)if(u.alive&&u.team!==team){sx+=u.x;sz+=u.z;n++}return n?{x:sx/n,z:sz/n}:null}
function nearestFoe(team,x,z){let b=null,bd=1e9;if(team===1&&G.P.alive&&!G.P.off){bd=Math.hypot(G.P.x-x,G.P.z-z);b={x:G.P.x,z:G.P.z,y:G.P.y+1.2}}for(const u of G.units)if(u.alive&&u.team!==team){const d=Math.hypot(u.x-x,u.z-z);if(d<bd){bd=d;b={x:u.x,z:u.z,y:u.y+1.2}}}return[b,bd]}
function updateSquad(sq,dt){
  const alive=sq.units.filter(u=>u.alive&&u.ai.style==='form');
  const ranks=alive.filter(u=>u.role!=='officer'&&u.role!=='drummer');
  ranks.forEach((u,i)=>{const s=slotPos(sq,i,ranks.length);u.ai.slot=s;u.ai.front=s.front});
  const fx=Math.sin(sq.yaw),fz=Math.cos(sq.yaw),rx=-Math.cos(sq.yaw),rz=Math.sin(sq.yaw),hw=(Math.min(sq.cols,ranks.length)-1)/2*sq.sp;
  for(const u of alive){if(u.role==='officer')u.ai.slot={x:sq.ax+rx*(hw+1.4)+fx*1.2,z:sq.az+rz*(hw+1.4)+fz*1.2};if(u.role==='drummer')u.ai.slot={x:sq.ax-fx*2.6,z:sq.az-fz*2.6}}
  if(!alive.length)return;
  const[foe,fd]=nearestFoe(sq.team,sq.ax,sq.az);sq.dist=fd;sq.t+=dt;
  if(foe&&sq.mode!=='charge'&&!sq.hold){const ty=Math.atan2(foe.x-sq.ax,foe.z-sq.az);if(Math.abs(angDiff(sq.yaw,ty))<1.2)sq.yaw+=clamp(angDiff(sq.yaw,ty),-.1*dt,.1*dt)}
  const drummer=alive.find(u=>u.role==='drummer');
  const charge=()=>{sq.mode='charge';for(const u of sq.units)if(u.alive){u.ai.style=(u.lo.melee||u.lo.bay)?'charge':u.w==='bow'||u.w==='xbow'?'free':'free';u.pose='ready'}if(Math.random()<.9)for(let i=0;i<3;i++){const u=pick(alive);AU.shout(u.x,u.y+1.6,u.z)}if(G.war.era<=1)AU.horn(sq.ax,2,sq.az);if(drummer)AU.drum(drummer.x,1,drummer.z,true);G.onSquadCharge&&G.onSquadCharge(sq)};
  if(sq.type==='block'){
    sq.pose='ready';
    if(sq.mode==='march'){if(!sq.hold){sq.ax+=fx*sq.speed*dt;sq.az+=fz*sq.speed*dt}
      if(sq.jav&&fd<21){sq.mode='throw';sq.t=0;alive.forEach((u,i)=>{if(u.jav>0)setTimeout(()=>{if(u.alive){const[t]=nearestFoe(u.team,u.x,u.z);const tt=G.units.filter(o=>o.alive&&o.team!==u.team).sort((a,b)=>Math.hypot(a.x-u.x,a.z-u.z)-Math.hypot(b.x-u.x,b.z-u.z))[0]||(u.team===1?G.PT:null);if(tt)startThrow(u,tt,'jav')}},i*90+rand(0,300))})}
      else if(fd<(sq.chargeD||11))charge()}
    else if(sq.mode==='throw'){if(sq.t>2.6)charge()}
    if(sq.hold&&fd<(sq.chargeD||9))charge();
  }else if(sq.type==='archers'){
    sq.pose='ready';const[foe2,fd2]=[foe,fd];
    if(sq.mode==='march'){if(!sq.hold&&fd>(sq.range||55)){sq.ax+=fx*sq.speed*dt;sq.az+=fz*sq.speed*dt}else{sq.mode='loose';sq.t=rand(0,2)}}
    else if(sq.mode==='loose'){
      if(fd<12){for(const u of alive){u.ai.style=u.lo.melee?'charge':'free'}sq.mode='free';return}
      if(sq.order===null&&sq.t>(sq.every||7)){sq.order='aim';sq.t=0;const tgts=G.units.filter(u=>u.alive&&u.team!==sq.team);const tg=sq.team===1&&G.P.alive&&!G.P.off&&Math.random()<.45?{x:G.P.x,z:G.P.z}:tgts.length?pick(tgts):foe;
        if(tg){sq.volleyPt={x:tg.x,y:G.H(tg.x,tg.z)+1,z:tg.z}}alive.forEach(u=>{u.drawing=1})}
      if(sq.order==='aim'){alive.forEach(u=>{u.drawK=Math.min(1,u.drawK+dt*1.2)});if(sq.t>1.4){sq.order='fire';sq.t=0;alive.forEach(u=>{u.ai.fireAt=G.time+rand(0,.35);u.ai.fired=0})}}
      else if(sq.order==='fire'&&sq.t>.6){sq.order=null;sq.t=0;sq.volleyPt=null;alive.forEach(u=>{u.drawing=null;u.mag=1})}
      if(sq.hold&&fd>90)sq.order=null}
  }else if(sq.type==='line'){
    if(sq.mode==='march'){sq.pose='shoulder';sq.order=null;if(!sq.hold){sq.ax+=fx*sq.speed*dt;sq.az+=fz*sq.speed*dt}
      sq.drumT=(sq.drumT||0)-dt;if(drummer&&sq.drumT<=0){sq.drumT=.55;AU.drum(drummer.x,1,drummer.z,false)}
      if(fd<=sq.stopD||sq.hold){sq.mode='ready';sq.t=0;const off=alive.find(u=>u.role==='officer');if(off)AU.shout(off.x,off.y+1.6,off.z)}}
    else if(sq.mode==='ready'){sq.pose='ready';sq.order=sq.t>1.2?'aim':null;if(sq.t>(sq.hold?2.6:2.8)){sq.mode='fire';sq.order='fire';sq.t=0;alive.forEach(u=>{u.ai.fireAt=G.time+rand(0,.45);u.ai.fired=0});const off=alive.find(u=>u.role==='officer');if(off)AU.shout(off.x,off.y+1.6,off.z)}}
    else if(sq.mode==='fire'){if(sq.t>1){sq.mode='reload';sq.order=null;sq.t=0;sq.volleys++}}
    else if(sq.mode==='reload'){sq.pose='ready';const busy=ranks.some(u=>u.relT>=0);if(!busy&&sq.t>2){
        if(!sq.hold&&(sq.volleys>=(sq.maxV||3)||fd<26))charge();else if(sq.hold)sq.mode='ready',sq.t=0;else{sq.mode='march';sq.stopD=Math.max(24,fd-rand(10,14))}}
      if(sq.hold&&fd<10)charge()}
    else if(sq.mode==='charge'){}
    if(sq.hold&&sq.mode!=='charge'&&fd<9)charge();
  }
}

/* ---------------- battle setup ---------------- */
const SIZES={phalanx:[16,22,28],legion:[16,22,28],shieldwall:[14,20,26],knights:[14,20,26],horde:[10,14,18],volley:[14,18,24],skirmish:[10,13,16],trench:[12,16,22],maneuver:[8,12,15],guerrilla:[7,10,13]};
for(const k in SIZES)SIZES[k]=SIZES[k].map(n=>Math.round(n*1.7));
G.battle={};
G.setupAllies=function(){
  const tac=G.war.tac,era=G.war.era;
  const live=G.units.filter(u=>u.alive&&u.team===0);for(const u of live){G.world.remove(u.root)}G.units=G.units.filter(u=>u.team!==0);
  G.squads=G.squads.filter(s=>s.team!==0);
  if(tac==='phalanx'||tac==='legion'||tac==='shieldwall'){const role=tac==='phalanx'?'spear':tac==='legion'?'jav':'melee';
    const b=squad(0,'block',{ax:0,az:31,cols:7,sp:tac==='shieldwall'?.85:1.0,hold:true,speed:0,chargeD:tac==='legion'?7:8,jav:false});for(let i=0;i<28;i++){const u=G.spawn(0,role,rand(-9,9),31+rand(0,3),{style:'form'});u.sq=b;b.units.push(u)}
    const a=squad(0,'archers',{ax:0,az:41,cols:8,sp:2.4,hold:true,speed:0,every:8});for(let i=0;i<12;i++){const x=(i<6?-1:1)*(3+(i%6)*2.4);const u=G.spawn(0,'archer',x,41,{style:'form'});u.sq=a;a.units.push(u)}}
  else if(tac==='knights'){const a=squad(0,'archers',{ax:0,az:34,cols:12,sp:2,hold:true,speed:0,every:7});for(let i=0;i<14;i++){const x=(i<7?-1:1)*(2.6+(i%7)*2);const u=G.spawn(0,'archer',x,34,{style:'form'});u.sq=a;a.units.push(u)}
    const b=squad(0,'block',{ax:0,az:38,cols:6,sp:1,hold:true,speed:0,chargeD:9});for(let i=0;i<17;i++){const u=G.spawn(0,'melee',rand(-6,6),38,{style:'form'});u.sq=b;b.units.push(u)}}
  else if(tac==='horde'){for(let i=0;i<17;i++){G.spawn(0,'archer',rand(-30,30),rand(34,42),{style:'hold',post:{x:rand(-25,25),z:rand(30,38)}})}}
  else if(tac==='volley'){const l=squad(0,'line',{ax:0,az:36,cols:9,sp:.9,hold:true,speed:0,kneel:true,rowGap:1});
    for(let i=0;i<26;i++){const u=G.spawn(0,i===0?'officer':'rifle',rand(-12,12),37,{style:'form'});u.sq=l;l.units.push(u)}
    l.gap=true;l.cols=12;l.ax=0;
    // leave the centre of the front rank for the player by offsetting the line
    l.ax=-5.5}
  else if(tac==='trench'){const t=G.L().trenches[0];const xs=[-58,-50,-42,-33,-26,-20,-14,-9,-4,6,11,16,22,28,34,42,50,58];xs.forEach((x,i)=>{const role=i===3&&era>=4?'mg':'rifle';const z=G.trenchZ(t,x)-.75;const c=G.cover.find(c=>c.trench&&Math.abs(c.x-x)<1.2);const u=G.spawn(0,role,x,z+1,{style:'hold',post:{x,z}});if(c){takeCover(u,c);u.ai.goal=null}})}
  else{const posts=G.cover.filter(c=>c.z>24&&c.z<44&&Math.abs(c.x)<55&&c.nz>0.5).sort(()=>Math.random()-.5);const n=tac==='maneuver'?13:tac==='skirmish'?14:11;
    for(let i=0;i<n;i++){const c=posts[i];const x=c?c.x:rand(-40,40),z=c?c.z:rand(32,38);const u=G.spawn(0,i===0&&era>=4&&tac!=='skirmish'?'mg':'rifle',x+rand(-1,1),z+3,{style:'hold',post:{x,z}});if(c)takeCover(u,c)}}
};
G.startWave=function(n){
  const war=G.war,tac=war.tac,era=war.era,N=SIZES[tac][n-1],B=G.battle;
  B.wave=n;B.total=N;B.t=0;B.teams=[];B.over=tac!=='trench';B.routed=false;G.bt=0;
  G.squads=G.squads.filter(s=>s.team===0);
  const zS=-86,xs=()=>rand(-40,40);
  const S=(type,o)=>squad(1,type,o);
  const add=(sq,role,x,z,o={})=>{const u=G.spawn(1,role,x,z,Object.assign({style:sq?'form':'free'},o));if(sq){u.sq=sq;sq.units.push(u)}return u};
  if(tac==='phalanx'||tac==='legion'||tac==='shieldwall'){
    const role=tac==='phalanx'?'spear':tac==='legion'?'jav':'melee',nb=Math.round(N*.7),blocks=n===1?1:2;
    for(let b=0;b<blocks;b++){const bx=blocks===1?rand(-8,8):(b?18:-18)+rand(-4,4);const sq=S('block',{ax:bx,az:zS+6,cols:tac==='shieldwall'?10:7,sp:tac==='shieldwall'?.85:1,speed:tac==='legion'?1.25:1.05,chargeD:tac==='legion'?9:11,jav:tac==='legion'});
      for(let i=0;i<Math.round(nb/blocks);i++)add(sq,role,bx+rand(-5,5),zS+6+rand(-2,2))}
    const sa=S('archers',{ax:rand(-10,10),az:zS-4,cols:10,sp:2.2,speed:1.1,range:60,every:rand(6,8)});for(let i=0;i<N-nb;i++)add(sa,'archer',rand(-12,12),zS-4)}
  else if(tac==='knights'){const na=Math.round(N*.45);const sa=S('archers',{ax:rand(-6,6),az:zS+4,cols:12,sp:2,speed:1.1,range:58,every:rand(6,7.5)});for(let i=0;i<na;i++)add(sa,'archer',rand(-14,14),zS+4);
    const sq=S('block',{ax:rand(-6,6),az:zS-2,cols:8,sp:1,speed:1.25,chargeD:30});for(let i=0;i<N-na;i++)add(sq,'melee',rand(-5,5),zS-2)}
  else if(tac==='horde'){for(let i=0;i<N;i++){const raid=i<N*.25;add(null,raid?'melee':'archer',rand(-70,70),rand(-92,-70),{style:raid?'free':'horse',goal:raid?null:null});}
    G.units.filter(u=>u.team===1&&u.role==='melee').forEach(u=>{u.ai.style='charge';u.ai.delay=rand(15,30)})}
  else if(tac==='volley'){const lines=n===1?1:2;for(let l=0;l<lines;l++){const lx=lines===1?0:(l?14:-14);const sq=S('line',{ax:lx,az:zS+6,cols:Math.ceil(N/lines/2),sp:.9,speed:1.15,stopD:rand(46,56),maxV:ri(2,4)});
    const per=Math.round(N/lines);for(let i=0;i<per;i++)add(sq,i===0?'officer':i===1&&era===2?'drummer':'rifle',lx+rand(-6,6),zS+6+rand(-1,1))}}
  else if(tac==='skirmish'){for(let i=0;i<N;i++){const u=add(null,'rifle',rand(-60,60),rand(zS,zS+10),{style:'skirm'});u.ai.phase='fire';u.ai.t=rand(0,4);u.ai.chargeT=rand(60,110)}}
  else if(tac==='trench'){const t=G.L().trenches[1];for(let i=0;i<N;i++){const x=rand(-55,55),z=G.trenchZ(t,x);add(null,i===0&&era>=4&&n>1?'mg':'rifle',x,z,{style:'trench'}).ai.t=rand(2,6)}
    B.over=false;B.barrage=n===1?7:9;B.whistled=false;
    for(let i=0;i<(n===1?10:16);i++){const x=rand(-35,35);G.shell(x,G.trenchZ(G.L().trenches[0],x)+rand(-14,10),1.5+i*(B.barrage/(n===1?10:16))+rand(0,.6),rand(.8,1.2))}}
  else if(tac==='maneuver'){const teams=Math.ceil(N/4);for(let s=0;s<Math.ceil(teams/2);s++){const sx=rand(-45,45),sq={tA:{moving:true,t:0,m:[]},tB:{moving:false,t:0,m:[]},t:0};
      for(let i=0;i<8&&G.units.filter(u=>u.team===1&&u.alive&&!u.flank).length<N;i++){const ft=i<4?sq.tA:sq.tB;const u=add(null,'rifle',sx+rand(-6,6),rand(zS,zS+8),{style:'team'});u.ai.ft=ft;ft.m.push(u)}
      B.teams=(B.teams||[]).concat([sq])}
    if(n>=2&&era>=5){const u=add(null,'mg',rand(-25,25),-55,{style:'hold'});const c=findCover(u,{x:0,z:36},35,70,false,30);if(c)takeCover(u,c);u.ai.post={x:u.ai.goal?u.ai.goal.x:u.x,z:u.ai.goal?u.ai.goal.z:-55}}}
  else{ // guerrilla
    const spots=G.foliage.filter(f=>{const d=Math.hypot(f.x-0,f.z-36);return d>22&&d<62&&f.z<30}).sort(()=>Math.random()-.5);
    for(let i=0;i<N;i++){const f=spots[i%Math.max(1,spots.length)]||{x:rand(-50,50),z:rand(-30,0)};const u=add(null,'rifle',f.x+rand(-1,1),f.z+rand(-1,1),{style:'ambush'});u.ai.phase='hide';u.ai.t=rand(.5,4);u.ai.maxShots=ri(3,6);u.ai.prone=Math.random()<.4;u.ai.aggro=Math.random()<.3;u.yaw=Math.atan2(G.P.x-u.x,G.P.z-u.z)}}
  if(n===1)G.flankTick(0,true);
};
G.updateBattle=function(dt){
  const B=G.battle;if(!B.wave)return;B.t+=dt;G.bt=B.t;
  if(!B.over&&B.t>B.barrage+1.2){B.over=true;G.onWhistle&&G.onWhistle();const t=G.L().trenches[1];for(let i=0;i<4;i++)setTimeout(()=>AU.officerWhistle(rand(-40,40),0,t.z),i*350+rand(0,200))}
  for(const sq of G.squads)updateSquad(sq,dt);
  if(B.teams)for(const s of B.teams){s.t+=dt;const mv=s.tA.moving?s.tA:s.tB,ov=s.tA.moving?s.tB:s.tA;const arrived=mv.m.every(u=>!u.alive||u.ai.arrived);
    if((arrived&&s.t>4)||s.t>14){s.t=0;mv.moving=false;ov.moving=true;for(const u of ov.m){u.ai.goal=null;u.ai.arrived=false;u.ai.goalDone=false}for(const u of mv.m){u.ai.goalDone=true}
      const thrower=ov.m.concat(mv.m).find(u=>u.alive&&u.smokeG>0);if(thrower&&Math.random()<.35&&thrower.ai.tgt){startThrow(thrower,{x:(thrower.x*2+G.P.x)/3,y:0,z:(thrower.z*2+G.P.z)/3,t:1,isFake:1},'smoke')}}}
  // morale
  G.flankTick(dt);const en=G.units.filter(u=>u.team===1&&u.alive&&!u.flank);
  if(!B.routed&&B.t>25&&B.total&&en.length&&en.length/B.total<.28&&['phalanx','legion','shieldwall','knights','volley','skirmish','horde'].includes(G.war.tac)){B.routed=true;en.forEach(u=>{u.ai.style='rout';if(u.ai.cover)u.ai.cover.taken=null});G.onRout&&G.onRout()}
  // mortars during modern waves
  if(G.war.era>=5&&G.war.tac==='maneuver'&&B.wave>=2){B.mort=(B.mort||rand(10,18))-dt;if(B.mort<=0){B.mort=rand(16,26);const mx=G.P.off?rand(-20,20):G.P.x,mz=G.P.off?rand(10,36):G.P.z;for(let i=0;i<3;i++)G.shell(mx+rand(-22,22),mz+rand(-26,6),i*1.3+.5,.8)}}
  if(G.war.tac==='trench'&&B.over&&B.wave>=2){B.mort=(B.mort||rand(14,20))-dt;if(B.mort<=0){B.mort=rand(18,30);for(let i=0;i<2;i++)G.shell(rand(-40,40),rand(-60,10),i*1.5+.5,1)}}
};
G.enemiesLeft=()=>G.units.filter(u=>u.team===1&&u.alive&&!u.flank).length;
// flank battles: more soldiers of both sides fighting across the island on either side of your sector, reinforced as they fall
G.flankTick=function(dt,fill){const B=G.battle;if(!B.wave||!fill)return;   // no reinforcements: whoever falls stays down
  B.fT=(B.fT||0)-dt;if(B.fT>0&&!fill)return;B.fT=.5;const era=G.war.era,tac=G.war.tac,lowQ=G.quality&&G.quality().sh<=1024,target=lowQ?12:20;
  for(const team of[0,1]){let live=G.units.filter(u=>u.flank&&u.team===team&&u.alive).length;let n=fill?target-live:Math.min(1,target-live);
    for(let i=0;i<n;i++){const side=Math.random()<.5?-1:1,x=side*rand(55,215),z=team?rand(-215,-150):rand(42,62);
      const melee=era<=1,role=melee?(Math.random()<.3?'archer':tac==='phalanx'?'spear':'melee'):(era>=4&&Math.random()<.08?'mg':'rifle');
      const st=melee&&role!=='archer'?'charge':'skirm';const u=G.spawn(team,role,x,z,{style:st});u.flank=true;if(st==='skirm'){u.ai.phase='fire';u.ai.t=rand(0,4);u.ai.chargeT=rand(90,170)}else u.ai.delay=fill?rand(2,12):0}}};

/* ---------------- per-frame unit update ---------------- */
G.animUnit=(u,dt)=>animate(u,dt);
/* ---------------- common sense under fire ----------------
   What a man does whatever his orders: shot at in the open, he gets low and makes for the nearest thing that stops a bullet;
   he doesn't stand up to fire at an enemy he can't see, and he doesn't stare at a target far beyond his rifle's reach. */
const NOSENSE={charge:1,rout:1,form:1,archer:1,trench:1,act:1,seat:1,rush:1};
function prudence(u,dt){const ai=u.ai;if(G.war.era<4||NOSENSE[ai.style]||u.seat||u.thT>=0||(u.medic&&ai.treat)||u.lo.melee)return;
  ai.prT=(ai.prT||rand(0,1))-dt;const p=tpos(u);
  // being shot at with nothing in front of him: down, then to cover nearby
  if(!ai.cover&&ai.supp>.3&&p&&ai.prT<=0){ai.prT=rand(.7,1.4);const moving=ai.phase==='move'||ai.goal&&ai.style!=='hold';
    const c=findCover(u,p,3,Math.max(8,ai.td+2),false,moving?9:13);if(c){takeCover(u,c);if(ai.style==='skirm'){ai.phase='move';ai.goal={x:c.x,z:c.z}}else if(ai.style==='team'){ai.arrived=false}else if(ai.style==='hold'||ai.style==='free'){ai.post={x:c.x,z:c.z};ai.atPost=false}}
    else if(!moving&&u.tmv<.3&&ai.supp>.75&&!ai.vis)u.st=Math.max(u.st|0,1)}
  // no point aiming at a man you can't see a long way off
  if(ai.tgt&&!ai.vis&&ai.td>(u.w==='smg'||u.w==='pistol'?160:420)&&G.time-Math.max(ai.seenT||-99,ai.heard||-99)>6){ai.tgt=null;ai.td=1e9}}
G.updateUnits=function(dt){if(G.rag)G.rag.update(dt);G.medicCheck(dt);
  {const P=G.P,horse=P.ride&&P.ride.type==='horse';G._ftT=(G._ftT||0)-dt;if(P.alive&&!P.off&&G._ftT<=0&&P.moving&&(P.sprint||(horse&&P.ride.obj.spd>3))){G._ftT=.6;noise(P.x,P.z,0,G.PT,horse?42:15)}}
  G.dt=dt;updDrops(dt);
  for(const u of G.units){
    if(u.alive){const ai=u.ai;ai.pt-=dt;ai.cd-=dt;ai.supp=Math.max(0,ai.supp-dt*.25);
      if(ai.delay>0){ai.delay-=dt;u.tmv=0}
      else{if(ai.pt<=0){ai.pt=rand(.35,.7);perceive(u)}
        u.tmv=0;if(!react(u,dt)&&!mindTick(u,dt)&&!(u.medic&&medicTick(u,dt)))(BR[ai.style]||BR.hold)(u);if(!G.noPrudence)try{prudence(u,dt)}catch(e){}
        if(!u.medic&&u.hp0&&u.hp<u.hp0*.5&&Math.random()<dt*.12&&AU.shout&&G.war.era>=3)AU.shout(u.x,u.y+1.4,u.z);
        if(ai.aerr)ai.aerr*=Math.exp(-dt*(u.mv>.5?.6:1.5));if(ai.rec)ai.rec=Math.max(0,ai.rec-dt*.06);
        if(u.relT>=0&&u.st===0&&u.tmv<.5&&ai.tgt&&G.war.era>=4&&!ai.cover)u.st=1;
        if(G.war.era>=4&&u.gren>0&&u.thT<0&&!ai.vis&&ai.lastSeen&&ai.seenT&&G.time-ai.seenT>1.5&&G.time-ai.seenT<6&&['hold','free','skirm'].includes(ai.style)&&Math.random()<dt*.12){const ls=ai.lastSeen,d=Math.hypot(ls.x-u.x,ls.z-u.z);
          if(d>12&&d<28&&ai.tgt&&!G.units.some(o=>o.alive&&o.team===u.team&&o!==u&&Math.hypot(o.x-ls.x,o.z-ls.z)<7)&&!(u.team===0&&Math.hypot(G.P.x-ls.x,G.P.z-ls.z)<7)){startThrow(u,ai.tgt,'frag');if(AU.shout&&Math.random()<.6)AU.shout(u.x,u.y+1.6,u.z)}}
        if(ai.tgt&&ai.tgt!==G.PT&&!ai.tgt.alive){ai.tgt=null;ai.pt=0}}
      const ox=u.x,oz=u.z;u.mv=lerp(u.mv,u.tmv||0,Math.min(1,dt*8));u.vx=(u.x-ox)/dt;u.vz=(u.z-oz)/dt;
      const sat=u.seat&&!u.seat.walk,ny=sat?u.seat.p.y:u.fl?G.floorAt(u.x,u.z,u.y+.4):G.H(u.x,u.z);u.y+=(ny-u.y)*(sat?1:Math.min(1,dt*12));if(sat){u.x=u.seat.p.x;u.z=u.seat.p.z}u.root.position.set(u.x,u.y,u.z);u.root.rotation.y=u.yaw;
      if(u.drawing==null)u.drawK=Math.max(0,u.drawK-dt*2)}
    if(u.alive||u.dT<3||u.fling||(u.rag&&!u.rag.sleep)){animate(u,dt);if(u.alive&&u.seat&&!u.seat.walk&&u.seat.pose==='sit')sitPose(u);if(u.alive&&u.seat&&!u.seat.walk&&u.seat.poseFn)try{u.seat.poseFn(u,G.time||0)}catch(e){}u.root.updateMatrixWorld(true)}else if(u.dT<45){u.dT+=dt}else if(G.units.length>40)u.gone=1;
    if(u.alive)updateCaps(u);
    if(u.alive&&u.mv>.4&&AU.foot&&Math.abs(u.x-G.P.x)<24&&Math.abs(u.z-G.P.z)<24){const a=u.stA=(u.stA||0)+dt*u.mv*1.8;const i=Math.floor(a/Math.PI);if(i!==u.stI){u.stI=i;AU.foot(u.x,u.y,u.z,G.war.t)}}
  }
  for(const u of G.units)if(u.gone&&u.root.parent)u.root.parent.remove(u.root);
  G.units=G.units.filter(u=>!u.gone);
  updateBullets(dt);updateGrenades(dt);updateShells(dt);
};
})();
