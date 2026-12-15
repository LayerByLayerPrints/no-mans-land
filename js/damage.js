/* No Man's Land — battle damage.
   Every blast that lands near the ground digs a crater into the terrain. Buildings, bunkers, walls, sandbags, fences
   and crates take damage: a near miss breaches a wall, enough of it brings the whole thing down into a burning,
   smoking heap of rubble you can still take cover behind. Heavy rounds and round shot chew through light cover. */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,V3=THREE.Vector3;const rand=G.rand;
const DEB=[],SMK=[];let debGeo=null;const CHAR=new Map();
function charred(m){if(!m||!m.color)return m;let c=CHAR.get(m);if(!c){c=m.clone();c.color=m.color.clone().multiplyScalar(.32);CHAR.set(m,c)}return c}
function unCol(c){const i=G.cols.indexOf(c);if(i>=0)G.cols.splice(i,1);const CS=6;
  for(let a=Math.floor(c.x0/CS);a<=Math.floor(c.x1/CS);a++)for(let b=Math.floor(c.z0/CS);b<=Math.floor(c.z1/CS);b++){const l=G.cg.get(a*4096+b);if(l){const k=l.indexOf(c);if(k>=0)l.splice(k,1)}}}
function debris(x,y,z,n,col,pow){if(!debGeo)debGeo=new THREE.BoxGeometry(1,1,1);
  for(let i=0;i<n;i++){if(DEB.length>220){const o=DEB.shift();o.m.parent&&o.m.parent.remove(o.m)}
    const m=new THREE.Mesh(debGeo,A.mat(col,{r:.95}));const s=rand(.12,.45)*(pow>1.5?1.3:1);m.scale.set(s*rand(.6,1.6),s*rand(.4,1),s*rand(.6,1.4));m.position.set(x+rand(-1,1),y+rand(0,1.5),z+rand(-1,1));m.castShadow=true;G.world.add(m);
    DEB.push({m,v:new V3(rand(-6,6)*pow,rand(4,12)*pow,rand(-6,6)*pow),w:new V3(rand(-8,8),rand(-8,8),rand(-8,8)),t:0,rest:false})}}
function tickDeb(dt){for(const d of DEB){if(d.rest)continue;d.t+=dt;d.v.y-=9.8*dt;d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=d.w.x*dt;d.m.rotation.y+=d.w.y*dt;d.m.rotation.z+=d.w.z*dt;
    const gy=G.H(d.m.position.x,d.m.position.z)+d.m.scale.y*.4;if(d.m.position.y<gy){d.m.position.y=gy;if(Math.abs(d.v.y)<2.5||d.t>4){d.rest=true}else{d.v.y*=-.3;d.v.x*=.5;d.v.z*=.5;d.w.multiplyScalar(.5)}}}}
// a breach: the wall panel nearest the blast is knocked out
function breach(s,x,y,z){let best=null,bd=3.2;for(const c of s.cols){if(c.floor||!c.mesh)continue;const cx=Math.max(c.x0,Math.min(x,c.x1)),cz=Math.max(c.z0,Math.min(z,c.z1)),d=Math.hypot(cx-x,cz-z);if(d<bd){bd=d;best=c}}
  if(!best)return;unCol(best);s.cols.splice(s.cols.indexOf(best),1);const m=best.mesh;best.mesh=null;const p=m.getWorldPosition(new V3());m.parent&&m.parent.remove(m);
  debris(p.x,p.y-.5,p.z,10,s.kind==='bunker'?0x8a877e:0x8a7a64,1);G.smoke(p.x,p.y,p.z,{s:2,s1:5,life:6,c:.7,a:.7,vy:1});AU.boom&&AU.boom(p.x,p.y,p.z,.5)}
function collapse(s,x,z,pow){s.dead=true;for(const c of[...s.cols])unCol(c);const hw=(s.x1-s.x0)/2,hd=(s.z1-s.z0)/2,big=s.kind==='house'||s.kind==='bunker';
  const gy=G.H(s.x,s.z);
  for(const g of s.gs){g.updateMatrixWorld(true);const ms=[];g.traverse(o=>{if(o.isMesh)ms.push(o)});
    for(const m of ms){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,wp=m.getWorldPosition(new V3());
      const low=bb.min.y*m.scale.y,bot=m.position.y+low,h=(bb.max.y-bb.min.y)*m.scale.y;
      if(big&&wp.y-gy>2.3||!big&&Math.random()<.45){m.parent.remove(m);continue}           // roofs and loose pieces are gone
      const k=big?rand(.12,.5):rand(.1,.35);m.scale.y*=k;m.position.y=bot-low*k;m.rotation.x+=rand(-.25,.25);m.rotation.z+=rand(-.25,.25);m.material=charred(m.material)}}
  const col=s.kind==='bunker'?0x8a877e:s.kind==='house'?0x8a7a64:s.kind==='wall'?0x9a9282:0x6a5236;
  debris(s.x,gy+.5,s.z,big?26:8,col,big?1.3:.8);
  for(let i=0;i<(big?18:6);i++)G.smoke(s.x+rand(-hw,hw),gy+rand(0,2),s.z+rand(-hd,hd),{s:2.4,s1:7,life:rand(5,10),c:.62,a:.75,vy:rand(1,3)});
  AU.boom&&AU.boom(s.x,gy,s.z,big?1.2:.5);G.shake&&Math.hypot(G.P.x-s.x,G.P.z-s.z)<40&&G.shake(.35);
  // what is left is a low heap you can still hide behind
  if(big||s.kind==='wall'||s.kind==='sandbags'){const rk=A.mat(col,{r:.95,map:A.tex.stone});for(let i=0;i<(big?9:3);i++){const r=A.rock(rand(.35,.8),i+3);r.material=rk;r.position.set(s.x+rand(-hw,hw)*.8,gy+.05,s.z+rand(-hd,hd)*.8);r.scale.y*=.6;r.castShadow=true;G.world.add(r)}
    G.addCol(s.x,s.z,Math.max(.4,hw*.75),Math.max(.4,hd*.75),big?.85:.55,'stone');
    G.cover=G.cover.filter(c=>!(c.x>s.x0-1.2&&c.x<s.x1+1.2&&c.z>s.z0-1.2&&c.z<s.z1+1.2));
    for(let a=0;a<4;a++){const an=a*Math.PI/2+.4,nx=-Math.sin(an),nz=-Math.cos(an),cx=s.x+Math.sin(an)*(hw+.9),cz=s.z+Math.cos(an)*(hd+.9);if(!G.blocked(cx,cz,.35,true))G.cover.push({x:cx,z:cz,nx,nz,low:true,h:.9,taken:null,edge:0,rubble:1})}}
  if(big){const sk={x:s.x,y:gy+.6,z:s.z,t:0,life:rand(40,90),hw,hd};if(s.kind==='house'&&G.fires){sk.fire={x:s.x+rand(-hw,hw)*.4,y:gy+.3,z:s.z+rand(-hd,hd)*.4,r:Math.min(hw,hd)*.5,s:1.1};G.fires.push(sk.fire)}SMK.push(sk)}
  if(G.banner&&Math.hypot(G.P.x-s.x,G.P.z-s.z)<120&&big)G.banner(s.kind==='bunker'?'Bunker destroyed':'Building destroyed','Brought down by the blast. The rubble still gives cover.')}
function hitStruct(s,dmg,x,y,z,pow){if(s.dead)return;s.hp-=dmg;if(s.hp<=0){collapse(s,x,z,pow);return}
  if((s.kind==='house'||s.kind==='bunker')&&dmg>s.hp0*.18)breach(s,x,y,z)}
function structsNear(x,z,R){const out=[];for(const s of G.structs||[]){if(s.dead)continue;const cx=Math.max(s.x0,Math.min(x,s.x1)),cz=Math.max(s.z0,Math.min(z,s.z1)),d=Math.hypot(cx-x,cz-z);if(d<R)out.push([s,d])}return out}
G.battleDamage=function(x,y,z,r,dmg){if(!G.structs)return;const E=dmg*Math.max(1,r/6),gy=G.H(x,z);
  // the crater: only for blasts at or near the ground, and not in water
  if(y-gy<2.2&&gy>G.SEA+.15&&G.addCrater){const cr=Math.min(5.5,.45+E/120),cd=Math.min(2.2,cr*(.32+Math.min(.1,E/4000)));if(cr>.8)G.addCrater(x,z,cr,cd)}
  const R=Math.max(2.5,r*.75);for(const[s,d]of structsNear(x,z,R)){const k=1-d/R,res=s.kind==='bunker'?.35:s.kind==='house'?.8:1;hitStruct(s,E*k*k*res*1.4,x,y,z,Math.min(2,E/250))}};
// small arms barely scratch stone, but they splinter wood, and heavy rounds and round shot smash through light cover
G.colHit=function(c,b){if(!G.structs)return;const s=(G.structs).find(q=>!q.dead&&q.cols.includes(c));if(!s)return;
  const heavy=b.kind==='ball'||b.dmg>=90,wood=['fence','crate','barrel','cart'].includes(s.kind),d=(heavy?b.dmg*.8:wood?b.dmg*.12:s.kind==='sandbags'?b.dmg*.02:0);if(d>0)hitStruct(s,d,c.x0,c.y1,c.z0,.6)};
const _bl=G.blast;G.blast=function(x,y,z,r,dmg,src){const res=_bl.apply(this,arguments);try{G.battleDamage(x,y,z,r,dmg)}catch(e){console.error(e)}return res};
const _fx=G.updateFX;G.updateFX=function(dt){_fx.apply(this,arguments);G.flushGround&&G.flushGround();tickDeb(dt||0);
  for(let i=SMK.length-1;i>=0;i--){const s=SMK[i];s.t+=dt;if(s.t>s.life){if(s.fire){const k=G.fires.indexOf(s.fire);if(k>=0)G.fires.splice(k,1)}SMK.splice(i,1);continue}s.acc=(s.acc||0)+dt;const fade=1-s.t/s.life;while(s.acc>.35){s.acc-=.35;
    G.smoke(s.x+rand(-s.hw,s.hw)*.6,s.y,s.z+rand(-s.hd,s.hd)*.6,{s:1.6+fade,s1:5,life:7,c:.3+(1-fade)*.4,a:.55*fade+.15,vy:1.5});
}
    if(s.fire&&s.t>s.life*.6){const k=G.fires.indexOf(s.fire);if(k>=0)G.fires.splice(k,1);s.fire=null}}};
const _clr=G.clearVehicles;if(_clr)G.clearVehicles=function(){if(G.R&&G.R.domElement)G.R.domElement.style.filter='';G.ejTumble=null;for(const d of DEB)d.m.parent&&d.m.parent.remove(d.m);DEB.length=0;SMK.length=0;return _clr.apply(this,arguments)};
})();
