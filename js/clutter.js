/* No Man's Land — the litter of a battlefield. Between the lines lie the things soldiers really fought from, matched to the war:
   rocks, fallen logs, carts and hay before gunpowder; barrels, overturned wagons, gabions and broken guns in the musket wars;
   sandbag walls, wire, shattered stumps and ammunition boxes in the Great War; hedgehogs, wrecked trucks, crates, oil drums and
   rubble in the Second World War; concrete barriers, HESCO walls, burned-out cars and tyres in modern wars.
   Each solid piece stops bullets and is cover: the bots crouch behind it, and so can you. */
(function(){
const G=NMLG,PI=Math.PI,V3=THREE.Vector3;
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const MC=new Map();const M=c=>{if(!MC.has(c))MC.set(c,new THREE.MeshStandardMaterial({color:c,roughness:1,metalness:0,flatShading:true}));return MC.get(c)};
function box(g,w,h,d,c,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function cyl(g,r,h,c,x,y,z,rx=0,rz=0,seg=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),M(c));m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function rock(g,r,c,x,y,z){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),M(c));m.position.set(x,y,z);m.scale.set(1,rand(.55,.8),rand(.8,1.1));m.rotation.set(rand(0,3),rand(0,3),0);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}

// each piece: [build(g) -> {hw,hd,h,mat} | null for no collider]
const P={
 rocks:g=>{rock(g,.7,0x7a766c,0,.25,0);rock(g,.45,0x6a665c,.7,.15,.3);rock(g,.35,0x8a857a,-.6,.1,-.2);return{hw:1,hd:.6,h:.95,mat:'stone'}},
 log:g=>{const c=cyl(g,.26,3.2,0x5a4430,0,.26,0,0,PI/2,7);box(g,.5,.5,.06,0x8a7050,1.6,.26,0,0,PI/2,0);cyl(g,.12,.9,0x4a3826,-.8,.45,.2,.6,0,5);return{hw:1.6,hd:.3,h:.85,mat:'wood'}},
 cart:g=>{box(g,2.2,.12,1.2,0x7a5a36,0,.7,0);for(const s of[-1,1])box(g,2.2,.4,.08,0x6a4a2a,0,.92,s*.58);box(g,.08,.4,1.2,0x6a4a2a,-1.06,.92,0);
   const w=cyl(g,.55,.1,0x4a3420,.3,.55,.66,PI/2,0,10);cyl(g,.55,.1,0x4a3420,.3,.2,-.75,.2,PI/2.6,10);g.rotation.z=.18;return{hw:1.2,hd:.7,h:1.2,mat:'wood'}},
 hay:g=>{for(let i=0;i<3;i++)cyl(g,.45,1,0xc8aa5a,i*.95-.95,.45,0,0,PI/2,9);cyl(g,.45,1,0xb89a4a,-.45,1.2,0,0,PI/2,9);return{hw:1.4,hd:.5,h:1.4,mat:'soft'}},
 barrels:g=>{for(const[x,z]of[[0,0],[.62,.1],[.3,.55]])cyl(g,.3,.85,0x6a4a2a,x,.43,z,0,0,10);cyl(g,.3,.85,0x5a3e22,.2,.6,-.55,PI/2,.3,10);return{hw:.7,hd:.7,h:.9,mat:'wood'}},
 gabion:g=>{for(let i=0;i<3;i++){cyl(g,.42,1.1,0x8a7448,i*.85-.85,.55,0,0,0,8);cyl(g,.43,.08,0x5a4a2a,i*.85-.85,1.08,0,0,0,8)}return{hw:1.3,hd:.45,h:1.1,mat:'soft'}},
 cannon:g=>{const b=cyl(g,.14,2,0x2a2a28,0,.75,0,PI/2.3,0,10);for(const s of[-1,1])cyl(g,.6,.08,0x5a4028,s*.42,.6,-.2,0,PI/2,12);box(g,.5,.25,1.6,0x6a4a2a,0,.4,.6,-.3,0,0);g.rotation.z=.35;return{hw:.8,hd:1,h:1.1,mat:'metal'}},
 wagon:g=>{box(g,2.6,1,1.4,0x6a4a2a,0,.6,0,0,0,PI/2.2);cyl(g,.6,.1,0x4a3420,.6,1.2,.75,PI/2,0,12);cyl(g,.6,.1,0x4a3420,-.4,.55,.78,PI/2,0,12);return{hw:.7,hd:1.4,h:1.3,mat:'wood'}},
 rail:g=>{for(let i=0;i<4;i++)box(g,.12,1.1,.12,0x6a5034,i*1.2-1.8,.55,0);for(const y of[.4,.85])box(g,3.8,.1,.06,0x7a5a3a,0,y,0,0,0,rand(-.05,.05));return null},
 stonewall:g=>{for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(g,.62,.36,.6,pick([0x8a857a,0x7a766c,0x9a9488]),i*.6-1.2+(j%2)*.25,.18+j*.34,rand(-.04,.04),0,rand(-.1,.1),0);return{hw:1.55,hd:.32,h:1.05,mat:'stone'}},
 sandbags:g=>{for(let j=0;j<3;j++)for(let i=0;i<5-(j===2?1:0);i++){const b=box(g,.62,.24,.42,pick([0x9a8a64,0x8a7a56,0xa8986e]),i*.58-1.16+(j%2)*.29,.13+j*.24,0,0,rand(-.08,.08),0);b.scale.set(1,1,1)}
   for(const s of[-1,1])box(g,.42,.48,.62,0x8a7a56,s*1.5,.24,.2,0,s*.6,0);return{hw:1.6,hd:.4,h:.85,mat:'sand'}},
 wire:g=>{for(let i=0;i<4;i++){box(g,.05,1,.05,0x4a3a2a,i*1.3-2,.5,rand(-.2,.2),rand(-.1,.1),0,rand(-.15,.15))}for(let k=0;k<3;k++){const l=box(g,4,.012,.012,0x5a5248,0,.3+k*.28,rand(-.15,.15),0,0,rand(-.04,.04))}
   for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.TorusGeometry(.32,.01,3,10),M(0x5a5248));c.position.set(i*.9-1.8,.35,0);c.rotation.y=PI/2;g.add(c)}return null},
 stumps:g=>{for(const[x,z,h]of[[0,0,1.6],[.8,.5,.9],[-.7,.3,1.2]]){const t=cyl(g,.2,h,0x3a2e22,x,h/2,z,rand(-.15,.15),rand(-.15,.15),6);box(g,.06,.5,.06,0x3a2e22,x+.15,h-.1,z,0,0,.8)}return{hw:.6,hd:.4,h:1,mat:'wood'}},
 ammo:g=>{for(const[x,y,z,r]of[[0,.2,0,0],[.62,.2,.1,.2],[.3,.6,.05,.1],[-.5,.2,.3,-.3]]){box(g,.6,.38,.36,0x4a5236,x,y,z,0,r,0);box(g,.62,.06,.38,0x3a4228,x,y+.2,z,0,r,0)}return{hw:.8,hd:.45,h:.8,mat:'wood'}},
 hedgehog:g=>{const c=0x3a3a36;box(g,.12,.12,2,c,0,.6,0,PI/4,0,0);box(g,2,.12,.12,c,0,.6,0,0,0,PI/4);box(g,.12,2,.12,c,0,.6,0,PI/4,0,PI/4);return null},
 truck:g=>{const b=0x2e3024;box(g,1.9,.9,4.2,b,0,.9,0);box(g,1.8,.8,1.4,0x24261c,0,1.6,1.2);box(g,1.4,.5,.05,0x18181a,0,1.7,1.92);for(const[x,z]of[[-.95,1.4],[.95,1.4],[-.95,-1.2],[.95,-1.2]])cyl(g,.45,.32,0x141412,x,.42,z,0,PI/2,10);
   box(g,1.9,.12,4.2,0x1a1a16,0,.4,0);g.rotation.z=rand(-.08,.08);return{hw:1,hd:2.1,h:1.5,mat:'metal'}},
 crates:g=>{box(g,1,.8,.8,0x8a6a42,0,.4,0,0,.1,0);box(g,.9,.7,.7,0x7a5a36,.95,.35,.1,0,-.2,0);box(g,.8,.6,.6,0x9a7a4a,.3,1.1,0,0,.4,0);return{hw:1,hd:.5,h:1.3,mat:'wood'}},
 drums:g=>{for(const[x,z,c]of[[0,0,0x5a3a1e],[.62,.05,0x2e4a3a],[.3,.55,0x5a3a1e]])cyl(g,.29,.88,c,x,.44,z,0,0,12);cyl(g,.29,.88,0x7a2a1a,-.5,.29,.4,PI/2,.5,12);return{hw:.7,hd:.6,h:.9,mat:'metal'}},
 rubble:g=>{for(let i=0;i<9;i++)box(g,rand(.3,.9),rand(.2,.5),rand(.3,.8),pick([0x8a8278,0x7a6a5a,0x9a9288,0x6a5040]),rand(-1,1),rand(.1,.6),rand(-.6,.6),rand(-.4,.4),rand(0,3),rand(-.4,.4));box(g,1.6,.18,.12,0x5a4030,.2,.7,0,0,.4,.3);return{hw:1.1,hd:.7,h:1,mat:'stone'}},
 logwall:g=>{for(let j=0;j<3;j++)cyl(g,.18,3,0x5a4430,0,.18+j*.34,0,0,PI/2,7);for(const s of[-1,1])box(g,.14,1.2,.14,0x4a3826,s*1.2,.6,.22);return{hw:1.5,hd:.25,h:1.05,mat:'wood'}},
 jersey:g=>{for(let i=0;i<2;i++){const a=box(g,1.9,.9,.6,0xa8a49a,i*1.95-.97,.45,0);box(g,1.9,.2,.3,0x9a968c,i*1.95-.97,.95,0)}return{hw:2,hd:.35,h:1.05,mat:'stone'}},
 hesco:g=>{for(let i=0;i<3;i++){box(g,1.05,1.3,1.05,0xb8a27a,i*1.08-1.08,.65,0);box(g,1.07,.04,1.07,0x6a6a5a,i*1.08-1.08,1.31,0)}return{hw:1.62,hd:.55,h:1.35,mat:'sand'}},
 car:g=>{const c=pick([0x3a3430,0x2a2622,0x4a3a2e]);box(g,1.8,.7,4,c,0,.6,0);box(g,1.6,.55,2,0x1e1a18,0,1.2,-.2);for(const[x,z]of[[-.9,1.3],[.9,1.3],[-.9,-1.3],[.9,-1.3]])cyl(g,.32,.2,0x121212,x,.25,z,0,PI/2,8);g.rotation.z=rand(-.1,.1);return{hw:.95,hd:2,h:1.45,mat:'metal'}},
 tyres:g=>{for(let i=0;i<5;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.34,.12,5,10),M(0x161616));t.rotation.x=PI/2;t.position.set(i<3?i*.7-.7:i*.7-2.45,.12+(i<3?0:.24),0);t.castShadow=true;g.add(t)}return{hw:1,hd:.4,h:.85,mat:'soft'}},
};
const SETS=[['rocks','log','cart','hay','rocks','log'],['barrels','gabion','cannon','wagon','rail','stonewall','hay','log'],['sandbags','wire','stumps','ammo','sandbags','stonewall','log','wagon'],
 ['sandbags','hedgehog','truck','crates','drums','rubble','logwall','stonewall','sandbags','wire'],['jersey','hesco','car','tyres','sandbags','crates','drums','rubble','car']];
const eg=e=>e<=1?0:e<=3?1:e===4?2:e===5?3:4;
let placed=[];
function clear(){for(const g of placed)g.parent&&g.parent.remove(g);placed=[]}
function scatter(){clear();const W=G.world,war=G.war;if(!W||!war||!G.cols||!G.cover)return 0;const camp=G.battle&&G.battle.camp;if(camp)return 0;
  const q=G.quality?G.quality():{sh:2048},N=q.sh<=1024?30:q.sh<=2048?55:80,set=SETS[eg(war.era)],sea=G.SEA!=null?G.SEA:-99;let n=0;
  const LL=G.L&&G.L()||{},nearT=(x,z)=>(LL.trenches||[]).some(t=>Math.abs(G.trenchZ(t,x)-z)<3.5)||(LL.blds||[]).some(b=>x>b.x0-3&&x<b.x1+3&&z>b.z0-3&&z<b.z1+3);
  for(let tries=0;tries<N*12&&n<N;tries++){const x=rand(-70,70),z=rand(-42,34),pl=G.P;
    if(Math.hypot(x-pl.x,z-pl.z)<6)continue;if(G.blocked(x,z,2.4))continue;const h=G.H(x,z);if(h<sea+.4)continue;
    if(Math.abs(G.H(x+1.5,z)-G.H(x-1.5,z))>.9||Math.abs(G.H(x,z+1.5)-G.H(x,z-1.5))>.9)continue;
    try{if(G.trenchZ&&nearT(x,z))continue}catch(e){}
    if(G.units&&G.units.some(u=>Math.abs(u.x-x)<2.5&&Math.abs(u.z-z)<2.5))continue;
    const k=pick(set),g=new THREE.Group();const info=P[k](g);const yaw=Math.random()<.5?0:PI/2;g.rotation.y+=yaw+(info&&info.mat==='soft'?0:rand(-.06,.06));g.position.set(x,h-.03,z);W.add(g);placed.push(g);n++;
    if(info){const hw=yaw?info.hd:info.hw,hd=yaw?info.hw:info.hd;G.addCol(x,z,hw*.9,hd*.9,info.h,info.mat==='soft'?'sand':info.mat,{clutter:1});
      if(info.h>=.75&&info.h<1.6)for(const[nx,nz,len,fx,fz]of[[0,-1,hw*2,x,z-hd],[0,1,hw*2,x,z+hd],[-1,0,hd*2,x-hw,z],[1,0,hd*2,x+hw,z]]){const m=Math.max(1,Math.floor(len/1.6));
        for(let i=0;i<m;i++){const t=(i+.5)/m-.5,cx=fx+nx*.75+(nz?t*len:0),cz=fz+nz*.75+(nx?t*len:0);if(G.blocked(cx,cz,.35,true))continue;G.cover.push({x:cx,z:cz,nx,nz,low:true,h:info.h,taken:null,edge:0,tx:nz?1:0,tz:nx?1:0,clutter:1})}}}}
  return n}
// laid out once the battle is set (camp days and the menu's backdrop get none)
let pend=false;
const _b=G.build;G.build=async function(){clear();pend=false;const r=await _b.apply(this,arguments);pend=arguments[2]!==true;return r};
const _uu=G.updateUnits;G.updateUnits=function(dt){if(pend&&G.battle&&G.battle.wave!=null){pend=false;if(!G.noClutter)try{G._clutterN=scatter()}catch(e){console.error(e)}}return _uu.apply(this,arguments)};
G.clutter={scatter,clear,count:()=>placed.length,pieces:P,sets:SETS};
})();
