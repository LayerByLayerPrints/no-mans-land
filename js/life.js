/* No Man's Land — the world you can walk into and handle: farmhouses with rooms and doors that open, barns, a church,
   tents for the sick, the officers and the cooks, and a camp behind the line where the soldier's life goes on between battles.
   Almost everything in them can be picked up, read or looked at (E), and each one teaches something true about the time:
   what soldiers ate, how they wrote home, what killed them, how orders reached them. People in camp can be talked to. */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,P=G.P,V3=THREE.Vector3,PI=Math.PI,LD=window.NMLLIFE,rand=G.rand;
const LN=()=>window.NMLLEARN;let R=Math.random;

/* ---------------- things you can use ---------------- */
G.things=[];
// a thing: {x,y,z,r,name,verb,kind,act(),unit}
function thing(o){o.r=o.r||1.7;G.things.push(o);return o}
const era=()=>G.war?G.war.era:4;
function fact(kind,src){const L=LD.pick((src||LD.T)[kind],era());return L.length?L[Math.floor(R()*L.length)]:null}
function learnKind(kind,src,extra){const f=fact(kind,src);if(!f)return false;LN()&&LN().read('o:'+kind+':'+era()+':'+f[2],f[2],f[3]+(extra?' '+extra:''));return true}
function pos(t){return t.unit?{x:t.unit.x,y:t.unit.y+1.2,z:t.unit.z}:t}
function nearest(){if(!P.alive||P.ride||P.seatV)return null;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),ey=P.y+P.eye;let best=null,bs=1e9;
  for(const t of G.things){if(t.unit&&!t.unit.alive)continue;const p=pos(t),dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);if(d>t.r||Math.abs(p.y-ey)>2.2)continue;
    const facing=d<.6?1:(dx*fx+dz*fz)/d;if(facing<.35)continue;const s=d*(1.6-facing)*(t.prio&&t.prio()?.45:1)*(t.spent&&t.spent()?3:1);if(s<bs){bs=s;best=t}}return best}
let near=null;
const ANIM={church:'kneel',barn:'door',house:'door',latrine:'door',medic:'take',sick:'pat',job:'pickup',spade:'pickup',person:'attention',letter:'read',news:'read',photo:'read',pay:'read',map:'map',water:'drink',kit:'pickup',weapons:'pickup',fire:'warm',radio:'radio',horse:'pat',door:'door',officer:'salute',sergeant:'salute',cards:'pickup',rest:'pickup',faith:'kneel',food:'pickup'};
function use(t){const an=t.anim!==undefined?t.anim:ANIM[t.kind];if(an&&!t.duty&&G.fpAnim&&!G.fpAnim.busy()&&!(an==='salute'&&era()<2))G.fpAnim.play(an,{block:false});if(t.act)t.act(t);else learnKind(t.kind,t.src);t.used=1;AU.mech&&AU.mech(t.snd||'paper');G.onThing&&G.onThing(t)}
const _ia=G.interact;G.interact=function(){if(near&&!P.ride&&!P.seatV){use(near);return true}return _ia.apply(this,arguments)};
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);near=nearest();if(near&&!G.prompt)G.prompt='Press '+(G.keyName?G.keyName('leanR'):'E')+' to '+near.verb+(near.used?'':' ·  new');tickDoors(dt);return r};

/* ---------------- building pieces ---------------- */
function colAbs(x0,x1,z0,z1,y0,y1,mat,o={}){const c=G.addCol((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,mat,o);c.y0=y0;c.y1=y1;c.h=y1-y0;return c}
const MAT={};const mat=(hex,tex,o)=>MAT[hex+tex]||(MAT[hex+tex]=A.mat(hex,Object.assign({map:tex&&A.tex[tex],r:.9},o||{})));
const box=(w,h,d,m,g,x,y,z)=>{const b=A.box(w,h,d,m,g,x,y,z);b.castShadow=b.receiveShadow=true;return b};
// walls with openings: ops per side n s w e: [offset along the wall, width, bottom, top] above the floor
function walls(g,x,z,hw,hd,H,th,lo,base,m,k,ops,o2={}){
  const seg=(ax,fx,a,b,y0,y1)=>{if(b-a<.03||y1-y0<.03)return;const Y0=y0<=0?lo-.4:base+y0,Y1=base+y1;const[x0,x1,z0,z1]=ax==='x'?[a,b,fx-th/2,fx+th/2]:[fx-th/2,fx+th/2,a,b];
    colAbs(x0,x1,z0,z1,Y0,Y1,k,Object.assign({hi:y0>0,bld:1,base},o2));box(x1-x0,Y1-Y0,z1-z0,m,g,(x0+x1)/2,(Y0+Y1)/2,(z0+z1)/2)};
  const wall=(ax,fx,from,to,list,c0)=>{let cur=from;for(const[o,w,y0,y1]of(list||[]).slice().sort((p,q)=>p[0]-q[0])){const a=c0+o-w/2,b=c0+o+w/2;seg(ax,fx,cur,a,0,H);seg(ax,fx,a,b,0,y0);seg(ax,fx,a,b,y1,H);cur=b}seg(ax,fx,cur,to,0,H)};
  if(ops.n!==false)wall('x',z-hd+th/2,x-hw,x+hw,ops.n,x);if(ops.s!==false)wall('x',z+hd-th/2,x-hw,x+hw,ops.s,x);
  wall('z',x-hw+th/2,z-hd+th,z+hd-th,ops.w,z);wall('z',x+hw-th/2,z-hd+th,z+hd-th,ops.e,z);return wall}
function floor(g,x,z,hw,hd,lo,base,m){colAbs(x-hw,x+hw,z-hd,z+hd,lo-.4,base,'wood',{floor:1,bld:1,base});box(hw*2,.08,hd*2,m,g,x,base-.04,z)}
function roof(g,x,z,hw,hd,H,base,m,rh,gm,o={}){const ov=.35,run=hd+ov,ang=Math.atan2(rh,run),len=Math.hypot(rh,run)+.05;
  for(const sd of[-1,1]){const r=box(hw*2+.5,o.th||.14,len,m,g,x,base+H+rh/2,z+sd*run/2);r.rotation.x=sd*ang}
  if(gm){const sh=new THREE.Shape();sh.moveTo(-hd,0);sh.lineTo(hd,0);sh.lineTo(0,rh);const geo=new THREE.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:false});geo.rotateY(PI/2);for(const sd of[-1,1]){const q=new THREE.Mesh(geo,gm);q.position.set(x+sd*(hw-.125)-.125,base+H,z);q.castShadow=true;g.add(q)}}
  colAbs(x-hw-.2,x+hw+.2,z-hd-.2,z+hd+.2,base+H,base+H+rh*.75,o.k||'wood',Object.assign({hi:1,bld:1,base},o.col||{}))}
// a door you can open and close: it swings on its hinge, and while open you can walk through
const DOORS=[];
function door(g,ax,fx,c,w,base,th,m){const H=2.05,piv=new THREE.Group(),hx=ax==='x'?c-w/2:fx,hz=ax==='x'?fx:c-w/2;piv.position.set(hx,base,hz);g.add(piv);
  const pan=box(ax==='x'?w-.04:.06,H,ax==='x'?.06:w-.04,m,piv,ax==='x'?w/2:0,H/2,ax==='x'?0:w/2);
  for(const y of[.5,1.5])box(ax==='x'?w*.8:.07,.06,ax==='x'?.07:w*.8,mat(0x2a2420),piv,ax==='x'?w/2:0,y,ax==='x'?0:w/2);
  const col=colAbs(ax==='x'?c-w/2:fx-.05,ax==='x'?c+w/2:fx+.05,ax==='x'?fx-.05:c-w/2,ax==='x'?fx+.05:c+w/2,base-.4,base+H,'wood',{bld:1,base});
  const d={piv,col,open:0,want:R()<.4?1:0,ax,dir:R()<.5?1:-1};d.open=d.want;col.soft=!!d.want;DOORS.push(d);
  const p={x:ax==='x'?c:fx,y:base+1.1,z:ax==='x'?fx:c};
  thing({x:p.x,y:p.y,z:p.z,r:1.8,kind:'door',get verb(){return d.want?'close the door':'open the door'},snd:'bolt',act:()=>{d.want=d.want?0:1;d.col.soft=!!d.want;if(d.want&&!d.taught){d.taught=1;learnKind('door')}AU.impact&&AU.impact('wood',p.x,p.y,p.z)}});return d}
function tickDoors(dt){for(const d of DOORS){if(Math.abs(d.open-d.want)<.001)continue;d.open+=Math.sign(d.want-d.open)*Math.min(Math.abs(d.want-d.open),dt*2.2);d.piv.rotation.y=d.dir*d.open*PI*.5}}
// furniture
function table(g,x,y,z,w=1.2,d=.7){const m=mat(0x6a4a2e,'wood');box(w,.06,d,m,g,x,y+.74,z);for(const a of[-1,1])for(const c of[-1,1])box(.06,.72,.06,m,g,x+a*(w/2-.06),y+.36,z+c*(d/2-.06))}
function cot(g,x,y,z,rot){const m=mat(0x5a5040,'burlap'),w=mat(0x6a4a2e,'wood'),q=box(rot?1.9:.75,.12,rot?.75:1.9,m,g,x,y+.42,z);for(const a of[-1,1])for(const c of[-1,1])box(.05,.4,.05,w,g,x+a*(rot?.85:.32),y+.2,z+c*(rot?.32:.85));box(rot?.5:.6,.12,rot?.6:.5,mat(0xd8d0c0,'fabric'),g,x+(rot?-.65:0),y+.54,z+(rot?0:-.65));return q}
function crate(g,x,y,z,s=.6){return box(s*1.3,s,s,mat(0x7a6040,'wood'),g,x,y+s/2,z)}
function barrel(g,x,y,z){const b=A.cyl(.32,.3,.9,mat(0x6a4a2e,'wood'),g,x,y+.45,z,12);b.castShadow=true;A.cyl(.33,.33,.05,mat(0x3a3a38),g,x,y+.75,z,12);A.cyl(.33,.33,.05,mat(0x3a3a38),g,x,y+.15,z,12);return b}
function paper(g,x,y,z,c=0xe8e0c8,s=.22){return box(s,.01,s*1.3,mat(c),g,x,y,z)}
function blocked(x,z,r){if(G.blocked(x,z,r))return true;const L=G.L();return(L.blds||[]).some(b=>x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1)}
// a flat, empty place for a building of this size near (cx,cz)
function site(cx,cz,spread,hw,hd,step=.55){const L=G.L();for(let i=0;i<60;i++){const x=cx+(R()-.5)*spread*2,z=cz+(R()-.5)*spread;if(Math.abs(x)>230||z>74||z<-240)continue;
    if(blocked(x,z,Math.max(hw,hd)+1.5))continue;if(L.trenches.some(t=>Math.abs(z-G.trenchZ(t,x))<hd+5))continue;if(Math.hypot(x-P.x,z-P.z)<Math.max(hw,hd)+3)continue;
    let lo=1e9,hi=-1e9,bad=false;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const h=G.H(x+a*hw,z+b*hd);lo=Math.min(lo,h);hi=Math.max(hi,h);if(h<G.SEA+.7||(L.sea&&G.coast(x+a*hw,z+b*hd)>.7))bad=true}
    if(bad||hi-lo>step)continue;(L.blds||(L.blds=[])).push({x0:x-hw,x1:x+hw,z0:z-hd,z1:z+hd});return{x,z,lo,base:hi+.06}}return null}
const grp=()=>{const g=new THREE.Group();G.world.add(g);return g};
const NAME={food:['bread and posca','a sack of bread','a barrel of biscuit','a crate of hardtack','ration tins','ration boxes','ration packs'],letter:['a writing tablet','a sealed letter','a letter','a letter','a letter from home','a V-mail letter','a phone'],
  kit:['a legionary\'s pack','a helmet and gambeson','a coat and cartridge box','a knapsack','a steel helmet','identity tags','body armour'],map:['a sketch of the ground','a rough map','a map','a map','a trench map','a map with grid lines','a tablet with a map'],
  radio:['','','','','a field telephone','a radio set','a radio'],news:['','','','a newspaper','a newspaper','a newspaper','a phone with the news'],photo:['','','','a photograph','a photograph','a photograph','a photograph'],
  pay:['a pay chest','a purse of coin','the pay chest','the pay book','a pay book','a pay book','a pay slip'],weapons:['the weapon rack','the weapon rack','the musket rack','the rifle rack','the rifle rack','the rifle rack','the cleaning kit']};
const nm=(k)=>(NAME[k]&&NAME[k][era()])||k;
function item(kind,x,y,z,o={}){const n=o.name||nm(kind);if(!n)return null;return thing(Object.assign({x,y,z,kind,verb:o.verb||('look at '+n)},o))}

/* ---------------- buildings ---------------- */
// a farmhouse with two rooms and a door between them, a front door that opens, windows, a table and a hearth
function farmhouse(cx,cz,spread){const hw=4.2,hd=3.2,s=site(cx,cz,spread,hw,hd);if(!s)return null;const e=era(),g=grp(),{x,z,lo,base}=s,H=2.8,th=.3;
  const wm=e===1||e===0?mat(0xa49a88,'stone'):mat(R()<.5?0xd6cbb2:0xb0a48e,'stone'),wd=mat(0x5a4632,'wood');
  const win=o=>[o,.95,.95,1.95];walls(g,x,z,hw,hd,H,th,lo,base,wm,'stone',{n:[win(-2),win(2)],s:[[-2,1.1,0,2.1],win(2)],w:[win(0)],e:[win(0)]});
  door(g,'x',z+hd-th/2,x-2,1.1,base,th,wd);
  // inner wall across the middle with a doorway
  {const ix=x+.6;const L2=[[-1.2,1,0,2.1]];// a wall along z at ix
   let cur=z-hd+th;for(const[o,w]of L2){const a=z+o-w/2,b=z+o+w/2;if(a-cur>.03){colAbs(ix-.1,ix+.1,cur,a,lo-.4,base+H,'stone',{bld:1,base});box(.2,H+.4,a-cur,wm,g,ix,base+(H-.4)/2,(cur+a)/2)}box(.2,H-2.1,w,wm,g,ix,base+2.1+(H-2.1)/2,(a+b)/2);colAbs(ix-.1,ix+.1,a,b,base+2.1,base+H,'stone',{hi:1,bld:1,base});cur=b}
   const end=z+hd-th;if(end-cur>.03){colAbs(ix-.1,ix+.1,cur,end,lo-.4,base+H,'stone',{bld:1,base});box(.2,H+.4,end-cur,wm,g,ix,base+(H-.4)/2,(cur+end)/2)}
   door(g,'z',ix,z-1.2,1,base,.2,wd)}
  floor(g,x,z,hw-th,hd-th,lo,base,mat(0x7a5a3a,'wood'));roof(g,x,z,hw,hd,H,base,mat(e<=3?0x8a4a34:0x6a4434,'wood'),1.7,wm);
  // the kitchen: table, hearth, food; the other room: beds, a chest, letters and a photograph
  table(g,x-2.4,base,z+.4);item('food',x-2.4,base+.8,z+.4,{verb:'look at the family\'s food',act:()=>learnKind('house')||learnKind('food')});
  box(1.4,1.1,.5,mat(0x6a6058,'stone'),g,x-1.6,base+.55,z-hd+th+.25);G.fires.push({x:x-1.6,y:base+.3,z:z-hd+th+.35,r:.2,s:.35});item('fire',x-1.6,base+.6,z-hd+th+.6,{name:'the hearth',verb:'warm up at the hearth'});
  cot(g,x+2.7,base,z-1.4,1);cot(g,x+2.7,base,z+1.4,1);paper(g,x+2.2,base+.62,z+1.4);
  item('letter',x+2.2,base+.62,z+1.4,{verb:'read the letter left on the bed'});if(e>=3)item('photo',x+3.4,base+1.6,z-hd+th+.05,{verb:'look at the photograph on the wall'});
  if(e>=3)box(.35,.45,.02,mat(0x2a2418),g,x+3.4,base+1.6,z-hd+th+.03);crate(g,x+1.4,base,z+2.3,.55);
  thing({x:x+1.4,y:base+.6,z:z+2.3,kind:'house',verb:'look through the family\'s things'});
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return s}
// a barn: wide open doorway, hay, a loft-high roof
function barn(cx,cz,spread){const hw=5,hd=3.8,s=site(cx,cz,spread,hw,hd,.5);if(!s)return null;const e=era(),g=grp(),{x,z,lo,base}=s,H=3.6,th=.25,wd=mat(0x5e4430,'wood');
  walls(g,x,z,hw,hd,H,th,lo,base,wd,'wood',{s:[[0,3,0,3.2]],n:[[2.5,.8,1.6,2.4]],w:[],e:[[0,.8,1.6,2.4]]});floor(g,x,z,hw-th,hd-th,lo,base,mat(0x8a7a50,'burlap'));
  roof(g,x,z,hw,hd,H,base,mat(0x5a4a3a,'wood'),2.2,wd);
  for(let i=0;i<5;i++){const bx=x-hw+1+i*.9,bz=z-hd+1;box(.85,.5,.5,mat(0xc8a858,'burlap'),g,bx,base+.25+(i%2)*.5,bz)}
  thing({x:x-hw+2.5,y:base+.8,z:z-hd+1.2,kind:'barn',verb:'look around the barn'});
  if(e<=5){box(.1,1,hw*1.2,wd,g,x+hw-1,base+.9,z);thing({x:x+hw-1.2,y:base+.9,z,kind:'horse',verb:'look at the horse stalls'})}
  crate(g,x-1,base,z+1.5);thing({x:x-1,y:base+.6,z:z+1.5,kind:'spade',name:'tools',verb:'look at the spades and picks'});
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return s}
// a church: tall nave, benches, an altar
function church(cx,cz,spread){const hw=4,hd=7,s=site(cx,cz,spread,hw,hd,.6);if(!s)return null;const e=era(),g=grp(),{x,z,lo,base}=s,H=5.2,th=.45,wm=mat(0xb8b0a0,'stone');
  const tall=o=>[o,.9,2.2,4.2];walls(g,x,z,hw,hd,H,th,lo,base,wm,'stone',{s:[[0,1.4,0,2.8]],n:[],w:[tall(-3.5),tall(0),tall(3.5)],e:[tall(-3.5),tall(0),tall(3.5)]});
  floor(g,x,z,hw-th,hd-th,lo,base,mat(0x8a8478,'stone'));roof(g,x,z,hw,hd,H,base,mat(0x4a4e55,'wood'),3,wm,{k:'stone'});
  box(2.2,4,2.2,wm,g,x,base+H+2,z+hd-1.2);colAbs(x-1.1,x+1.1,z+hd-2.3,z+hd-.1,base+H,base+H+4,'stone',{hi:1,bld:1,base});
  const wd=mat(0x5a4030,'wood');for(let i=0;i<5;i++)for(const sd of[-1,1]){box(2.4,.08,.4,wd,g,x+sd*1.7,base+.45,z-3+i*1.8);box(2.4,.5,.06,wd,g,x+sd*1.7,base+.7,z-3+i*1.8+.2)}
  box(1.8,1,.8,mat(0xd8d0c0,'fabric'),g,x,base+.5,z-hd+1.2);thing({x,y:base+1,z:z-hd+1.6,kind:'church',verb:'look around the church'});
  if(e>=4){cot(g,x-2.6,base,z+4.5);cot(g,x+2.6,base,z+4.5);thing({x:x-2.6,y:base+.6,z:z+4.5,kind:'medic',verb:'look at the wounded laid in the church'})}
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return s}
// a canvas tent you can walk into: the canvas stops you and hides you, but not a bullet
function tent(cx,cz,spread,hw,hd,o={}){const s=site(cx,cz,spread,hw,hd,.6);if(!s)return null;const e=era(),g=grp(),{x,z,lo,base}=s,H=o.H||1.9;
  // each age's tent: the Roman goatskin papilio with its stitched panels; a striped medieval pavilion with a pennant; the white linen
  // tent of the musket age; natural canvas in the Great War; the olive pyramidal squad tent of the 1940s; the olive GP tent of Vietnam;
  // the tan arched shelter of a modern base. All are pegged out with guy ropes except the last.
  const y=(G.war&&(G.war.by!=null?G.war.by:G.war.s))||1900;const st=e<=0?'leather':e===1?'pavilion':e<=3?'linen':e===4?'ww1':e===5?'pyramid':y>=1995?'arch':'gp';
  const cm=mat({leather:0x7a5a3a,pavilion:0xe8e2d2,linen:0xe0d8c4,ww1:0xc2b892,pyramid:0x5f6644,gp:0x50563c,arch:0xb8a682}[st],st==='leather'?'burlap':'fabric');cm.side=THREE.DoubleSide;
  const rh=o.rh||1.3,ov=.35,run=hd+ov,ang=Math.atan2(rh,run),len=Math.hypot(rh,run);
  walls(g,x,z,hw,hd,H,.06,lo,base,cm,'cloth',{s:[[0,1.3,0,H]],n:[],w:[],e:[]},{soft:true,hedge:true});
  const pole=mat(st==='arch'?0x8a8a86:0x5a4632,st==='arch'?'metal':'wood');
  if(st==='pyramid'){const a=base+H+1.35,X0=x-hw-.15,X1=x+hw+.15,Z0=z-hd-.15,Z1=z+hd+.15,v=[X0,base+H,Z0,X1,base+H,Z0,x,a,z, X1,base+H,Z0,X1,base+H,Z1,x,a,z, X1,base+H,Z1,X0,base+H,Z1,x,a,z, X0,base+H,Z1,X0,base+H,Z0,x,a,z];
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1, 0,0,1,0,.5,1, 0,0,1,0,.5,1, 0,0,1,0,.5,1],2));gg.computeVertexNormals();g.add(new THREE.Mesh(gg,cm));
    A.cyl(.05,.05,H+1.35,pole,g,x,base+(H+1.35)/2,z,6);A.cyl(.12,.05,.25,cm,g,x,a+.05,z,8)}
  else if(st==='arch'){const r=hw+.06,c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,2*hd+.12,22,1,true,PI/2,PI),cm);c.rotation.x=PI/2;c.scale.set(1,1,.62);c.position.set(x,base+H,z);g.add(c);
    for(const sd of[-1,1]){const e2=new THREE.Mesh(new THREE.CircleGeometry(r,22,0,PI),cm);e2.scale.y=.62;e2.position.set(x,base+H,z+sd*(hd+.06));g.add(e2)}
    for(let i=0;i<5;i++){const fz=z-hd+i*(2*hd)/4,f=new THREE.Mesh(new THREE.TorusGeometry(r+.015,.02,4,22,PI),pole);f.scale.y=.62;f.position.set(x,base+H,fz);g.add(f)}}
  else{roof(g,x,z,hw,hd,H,base,cm,rh,null,{th:.05,col:{soft:true,hedge:true},k:'cloth'});
    for(const sd of[-1,1]){const q=new THREE.Shape();q.moveTo(-hd-.35,0);q.lineTo(hd+.35,0);q.lineTo(0,rh);const gg=new THREE.ShapeGeometry(q);gg.rotateY(PI/2);const m=new THREE.Mesh(gg,cm);m.position.set(x+sd*hw,base+H,z);g.add(m)}
    A.cyl(.05,.05,H+rh,pole,g,x,base+(H+rh)/2,z,6);
    // stitched leather panels; pavilion stripes; the brown wool or canvas ridge fly
    if(st==='leather'){const sm=mat(0x4a3620,'burlap');for(const sd of[-1,1])for(let i=0;i<=6;i++){const b=box(.025,.06,len,sm,g,x-hw-.25+i*(2*hw+.5)/6,base+H+rh/2+.03,z+sd*run/2);b.rotation.x=sd*ang}}
    if(st==='pavilion'){const sm=mat(e%2?0x1e3c8c:0xa8221e,'fabric');for(const sd of[-1,1])for(let i=0;i<7;i+=2){const b=box((2*hw+.5)/7,.06,len+.02,sm,g,x-hw-.25+(i+.5)*(2*hw+.5)/7,base+H+rh/2+.035,z+sd*run/2);b.rotation.x=sd*ang}
      box(.03,.7,.03,pole,g,x,base+H+rh+.35,z);const pn=new THREE.Shape();pn.moveTo(0,0);pn.lineTo(.7,.12);pn.lineTo(0,.24);const pm=new THREE.Mesh(new THREE.ShapeGeometry(pn),mat(0xa8221e,'fabric'));pm.material.side=THREE.DoubleSide;pm.position.set(x,base+H+rh+.45,z);g.add(pm)}}
  // guy ropes to wooden (or, later, steel) pegs
  if(st!=='arch'){const rp=mat(0xb8ae90,'fabric'),pg=mat(e>=5?0x3a3a36:0x8a6a44,e>=5?'metal':'wood'),ey=st==='pyramid'?base+H:base+H+.02;
    const ropes=[];for(const sd of[-1,1])for(const fx of[-.75,0,.75])ropes.push([x+fx*hw,z+sd*(hd+(st==='pyramid'?.15:ov)),x+fx*hw,z+sd*(hd+1.55)]);for(const sd of[-1,1])ropes.push([x+sd*(hw+.1),z,x+sd*(hw+1.4),z]);
    for(const[ax,az,bx,bz]of ropes){const gy=G.H(bx,bz),A0=new V3(ax,ey,az),B0=new V3(bx,gy+.08,bz),L=A0.distanceTo(B0),m=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,L),rp);m.position.copy(A0).add(B0).multiplyScalar(.5);m.lookAt(B0);g.add(m);box(.04,.18,.04,pg,g,bx,gy+.06,bz).rotation.x=.25}}
  s.g=g;s.hw=hw;s.hd=hd;s.style=st;g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return s}

/* ---------------- people to talk to ---------------- */
const ROLES={officer:['the officer','officer'],sergeant:['the sergeant','sergeant'],medic:['the surgeon','medic'],chaplain:['the chaplain','faith'],cook:['the cook','food'],comrade:['a comrade','comrade'],clerk:['the clerk','pay']};
function person(role,x,z,yaw,pose,act,opts){const u=G.spawn(0,role==='officer'?'officer':'rifle',x,z,Object.assign({style:'hold',post:{x,z}},opts||{}));u.camp=role;
  G.unitSeat(u,{walk:false,p:new V3(x,G.floorAt(x,z,G.H(x,z)+.6),z),yaw,pose:pose||'stand',fire:false});const[n,k]=ROLES[role];
  return thing({unit:u,r:2.2,kind:k,verb:'talk to '+n,snd:'rustle',act:act||(t=>{const src=LD.PEOPLE[k]?LD.PEOPLE:LD.T;learnKind(k,src)})})}

/* ---------------- the camp behind the line ---------------- */
let CAMP=null;
// the camp, far behind the line, laid out around (0,0). o: {onBreakfast, onBoard}. Returns where your bed is.
function camp(o){const e=era(),cz=0,made=[];CAMP={units:[],o,ate:false};const add=(f,...a)=>{const r=f(...a);if(r)made.push(r);return r};const keepP={x:P.x,z:P.z};P.x=P.z=9999;
  // your own tent, first, so it gets the best spot: you wake up in it
  // your own tent, first, so it gets the best spot: a real interior. Two bunks (yours and your tentmate's), a groundsheet,
  // your helmet and vest hanging on the pole by your bunk, the rifles in a rack against the back wall, kit bags, boots, a lantern
  let mine=null;for(let k=0;k<4&&!mine;k++)mine=tent(0,14+k*3,4+k*3,1.9,2.3,{H:1.95,rh:.9});
  if(mine){const x=mine.x,z=mine.z,b=mine.base,g=mine.g,e=era();
    box(3.6,.02,4.4,mat(e>=4?0x3a3a2e:0x5a4a32,e>=4?'fabric':'burlap'),g,x,b+.01,z);                       // groundsheet
    const myX=x-1.15,mtX=x+1.15,cz=z-.35;cot(g,myX,b,cz);cot(g,mtX,b,cz);
    for(const cx of[myX,mtX]){box(.62,.08,.5,mat(0x5a5a44,'burlap'),g,cx,b+.58,cz+.62);                                    // rolled blanket at the foot
      box(.5,.3,.32,mat(0x5a5a44,'burlap'),g,cx,b+.15,cz+1.25);                                                                  // kit bag
      for(const sd of[-.08,.08])box(.1,.12,.26,mat(0x231d18),g,cx+(cx<x?.42:-.42)+sd,b+.06,cz+.4)}                             // boots
    // the lantern hung from the ridge over the aisle: a glowing glass, not a light
    A.cyl(.06,.06,.18,new THREE.MeshBasicMaterial({color:0xffd890}),g,x,b+1.75,z+.4,8);A.cyl(.075,.07,.03,mat(0x2a2a28),g,x,b+1.85,z+.4,8);box(.01,.3,.01,mat(0x2a2a28),g,x,b+2.0,z+.4);
    // the weapon rack against the back wall, by period: a timber stand for spears and swords; a notched arms rack for muskets; a wooden
    // rifle rack in the world wars; a grey steel rack with a chain through the trigger guards on a modern base. On it, the very
    // weapons you will carry: yours exactly as it will be in your hands.
    const rk=mat(0x5a4632,'wood'),rx=x+.55,rz=z-2.12;const steelR=mat(0x6a6c6e,'metal');
    if(e<=1){for(const dx of[-.42,.42])box(.07,1.25,.07,rk,g,rx+dx,b+.62,rz);box(.95,.07,.07,rk,g,rx,b+1.2,rz+.02);box(.95,.06,.2,rk,g,rx,b+.04,rz+.05)}
    else if(e<=3){box(.95,.08,.24,rk,g,rx,b+.05,rz+.04);for(const dx of[-.42,.42])box(.06,1.2,.06,rk,g,rx+dx,b+.6,rz);const tb=box(.95,.07,.1,rk,g,rx,b+1.12,rz+.03);for(const dx of[-.25,.2])box(.06,.075,.11,mat(0x2a2016),g,rx+dx,b+1.12,rz+.04)}
    else if(e<=5){box(.95,.06,.12,rk,g,rx,b+.35,rz);box(.95,.06,.12,rk,g,rx,b+1.05,rz);for(const dx of[-.42,.42])box(.05,1.1,.05,rk,g,rx+dx,b+.55,rz-.02)}
    else{for(const dx of[-.44,.44])box(.04,1.15,.04,steelR,g,rx+dx,b+.58,rz);box(.95,.04,.18,steelR,g,rx,b+.08,rz+.04);box(.95,.04,.06,steelR,g,rx,b+1.1,rz+.03);box(.92,.012,.012,mat(0x9a9a98,'metal'),g,rx,b+.66,rz+.11);box(.05,.07,.03,mat(0x8a7a3a,'metal'),g,rx+.44,b+.62,rz+.12)}
    const placeOnRack=(m,dx)=>{const r=new THREE.Group();r.add(m);m.rotation.set(PI/2-.1,0,0);r.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m);m.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y+.02,-bb.min.z);g.add(r);r.position.set(rx-.45+dx,b,rz-.04);return r};
    const mineM=G.myGunModel&&G.myGunModel(),mateId=G.pgun,mateM=mateId&&A.gunModel?A.gunModel(mateId):null;if(mateM&&G.gunDress)G.gunDress(mateM);
    const old=()=>{const r=new THREE.Group();if(e<=1){box(.05,1.6,.05,mat(0x6a4a2e,'wood'),r,0,.8,0);box(.04,.25,.01,mat(0xb8b8b0),r,0,1.7,0)}else{box(.05,.5,.08,mat(e>=6?0x2a2a28:0x6a4a2e,e>=6?null:'wood'),r,0,.3,0);box(.025,.75,.025,mat(0x2a2a2c),r,0,.9,0)}r.rotation.x=-.12;return r};
    const rif=[];{const m0=mineM||old(),r0=mineM?placeOnRack(m0,.3):(g.add(m0),m0.position.set(x+.3,b,z-2.0),m0);rif.push(mineM?m0:r0);
      const m1=mateM||old(),r1=mateM?placeOnRack(m1,.78):(g.add(m1),m1.position.set(x+.75,b,z-2.0),m1);rif.push(mateM?m1:r1)}
    // the peg at the head of your bunk, by period: an armour stand for a Roman or a man-at-arms, a peg on the pole later, a hook
    // board on a modern base. On it, the same vest (or armour, or belts) and helmet you will put on.
    const pgX=x-.45,pgZ=z-1.75;if(e<=1){box(.06,1.3,.06,rk,g,pgX,b+.65,pgZ);box(.5,.05,.05,rk,g,pgX,b+1.3,pgZ);box(.3,.05,.3,rk,g,pgX,b+.03,pgZ)}else if(e>=6){box(.5,1.0,.03,mat(0x9a8462,'wood'),g,pgX,b+1.1,pgZ-.03);box(.03,.03,.1,steelR,g,pgX,b+1.45,pgZ+.02);for(const dx of[-.18,.18])box(.04,1.6,.04,rk,g,pgX+dx,b+.8,pgZ-.05)}else box(.06,1.7,.06,rk,g,pgX,b+.85,pgZ);
    const hang=new THREE.Group();g.add(hang);hang.position.set(pgX,b+1.45,pgZ+.05);
    const vest=new THREE.Group();hang.add(vest);vest.position.set(0,-.42,.06);let vestO=null;try{const pv=G.fpAnim&&G.fpAnim.prop&&G.fpAnim.prop('vest');if(pv){vestO=pv.o;vest.add(vestO);vestO.position.set(0,.12,0)}}catch(er){}
    if(!vestO)box(.4,.48,.05,mat(e>=6?0x5f6044:e>=4?0x8a7a52:e>=2?0xe8e2d0:0x8a8a8a,'fabric'),vest,0,0,0);
    const helmG=new THREE.Group();hang.add(helmG);helmG.position.set(0,.02,.12);
    // your tentmate, asleep in the other bunk (bareheaded: he will dress too)
    const mt=person('comrade',mtX,cz,0,'stand',null,{helm:'none'});CAMP.helm=mt.unit.helm0;let helmO=null;try{const ph=G.fpAnim&&G.fpAnim.prop&&G.fpAnim.prop('helmet');if(ph){helmO=ph.o;helmG.add(helmO)}}catch(er){}
    if(!helmO)try{A.helmet(CAMP.helm,helmG,{kit:e>=6?'modern':e>=5?'ww2':e>=4?'ww1':'coat',team:0})}catch(er){}
    paper(g,myX+.1,b+.56,cz+.1);item('letter',myX+.1,b+.6,cz+.1,{verb:'read the letter by your bed'});
    item('kit',pgX,b+1.2,pgZ+.12,{verb:'check your kit',r:1.8});
    CAMP.tent={x,z,base:b,myX,mtX,cz,rif,hang,vest,helmG,vestO,helmO,mate:mt.unit,mateT:mt};
    // if your weapon was not ready when the tent was pitched, put the real one in the rack as soon as it is
    CAMP.tent.fixRack=()=>{if(mineM||!G.myGunModel)return;const m=G.myGunModel();if(!m)return;const o=rif[0];o.parent&&o.parent.remove(o);placeOnRack(m,.3);rif[0]=m};CAMP.bed={x,z:cz+.2,yaw:0,lie:{x:myX,y:b+.6,z:cz}}}
  // headquarters: the officer, a map and the means of sending orders
  const hq=e>=4&&R()<.5?add(farmhouse,-30,cz,25):add(tent,-30,cz,25,3,2.4,{H:2.1});
  if(hq){const t=person('officer',hq.x+.8,hq.z-.4,PI,'stand');CAMP.units.push(t.unit);
    if(!hq.g)hq.g=grp();table(hq.g,hq.x-.8,hq.base,hq.z-.6,1.4,.9);paper(hq.g,hq.x-.8,hq.base+.79,hq.z-.6,0xd8cfa8,.5);item('map',hq.x-.8,hq.base+.85,hq.z-.6);
    if(e>=4){box(.35,.25,.25,mat(0x3a3e32),hq.g,hq.x-1.3,hq.base+.9,hq.z-.4);item('radio',hq.x-1.3,hq.base+.95,hq.z-.4)}if(e>=3)item('news',hq.x-.3,hq.base+.85,hq.z-.9)}
  // the sick: cots, a surgeon, and the truth about what killed soldiers
  const hs=e>=4&&R()<.4?add(church,28,cz+4,22):add(tent,28,cz,22,4.2,2.6,{H:2.2,rh:1.6});
  if(hs){if(!hs.g)hs.g=grp();if(!hs.hw||hs.hw>3.5)for(let i=0;i<3;i++)cot(hs.g,hs.x-2.6+i*1.4,hs.base,hs.z-.6);const m=person('medic',hs.x+.4,hs.z+.4,0,'stand');CAMP.units.push(m.unit);
    thing({x:hs.x-1.2,y:hs.base+.6,z:hs.z-.6,kind:'sick',verb:'talk to the sick men'})}
  // breakfast at the cook fire
  const eat=()=>{learnKind('food');P.stam=100;P.hp=Math.min(100,P.hp+20);if(!CAMP.ate){CAMP.ate=true;o.onBreakfast&&o.onBreakfast()}};
  {let fx=-4,fz=cz+4;for(let k=0;k<8&&blocked(fx,fz,2.6);k++){fx=-6+R()*12;fz=cz+R()*8}const g=grp(),y=G.H(fx,fz);G.fires.push({x:fx,y:y+.15,z:fz,r:.25,s:.5});
    for(let i=0;i<8;i++){const a=i/8*PI*2;box(.25,.18,.22,mat(0x7a7670,'stone'),g,fx+Math.cos(a)*.6,y+.09,fz+Math.sin(a)*.6)}A.cyl(.25,.22,.3,mat(0x2a2a2a),g,fx,y+.45,fz,10);
    CAMP.fire=thing({x:fx,y:y+.6,z:fz,kind:'food',name:'breakfast',verb:'eat breakfast at the cook fire',act:eat});
    const c=person('cook',fx+1.2,fz-.6,-PI/2,'stand',eat);c.verb='get your breakfast from the cook';CAMP.units.push(c.unit);crate(g,fx-1.4,y,fz+.4);barrel(g,fx+1.6,y,fz+1);item('water',fx+1.6,y+.9,fz+1,{name:'the water barrel',verb:'drink from the water barrel'});
    for(let i=0;i<3;i++){const a=PI*.6+i*.5,sx=fx+Math.cos(a)*1.6,sz=fz+Math.sin(a)*1.6,u=person('comrade',sx,sz,Math.atan2(fx-sx,fz-sz),'sit');CAMP.units.push(u.unit)}}
  // the men's tents: beds, letters, photographs, cards
  CAMP.bunks=[];for(let i=0;i<4;i++){const t=add(tent,-12+i*8,cz+26,8,1.6,1.7,{H:1.3,rh:.95});if(!t)continue;for(const dx of[-.65,.65]){cot(t.g,t.x+dx,t.base,t.z-.25);CAMP.bunks.push({x:t.x+dx,y:t.base,z:t.z-.25,door:{x:t.x,z:t.z+2.4}})}box(2.9,.02,3.1,mat(0x3a3a2e,'fabric'),t.g,t.x,t.base+.01,t.z);paper(t.g,t.x-.65,t.base+.62,t.z+.4);
    t.x-=.65;
    const k=['rest',e>=3?'photo':'cards','cards','letter'][i];item(k,t.x,t.base+.62,t.z+.4,{name:k==='rest'?'a bed':k==='cards'?'a game of dice and cards':null,verb:k==='rest'?'lie down and rest':undefined,act:k==='rest'?()=>{P.hp=Math.min(100,P.hp+30);P.stam=100;learnKind('rest')}:undefined})}
  // the quartermaster: kit, weapons, pay
  {const qx=40+R()*8,qz=cz-6;if(!blocked(qx,qz,3)){const g=grp(),y=G.H(qx,qz);crate(g,qx,y,qz);crate(g,qx+.9,y,qz+.2,.5);crate(g,qx+.4,y+.6,qz+.1,.45);item('kit',qx,y+.7,qz,{verb:'draw kit from the quartermaster'});
    const rk=mat(0x5a4632,'wood');box(1.8,.08,.3,rk,g,qx-2,y+1.1,qz);for(let i=0;i<5;i++)box(.05,1.3,.05,mat(0x3a3a3a),g,qx-2.7+i*.35,y+.65,qz+.08);item('weapons',qx-2,y+1,qz+.2);
    item('pay',qx+.9,y+.6,qz+.2);const c=person('clerk',qx+1.6,qz+1.2,PI,'stand');CAMP.units.push(c.unit)}}
  // the sergeant, the chaplain, the horse lines, the latrine and the digging
  {const sx=-9,sz=cz-6;if(!blocked(sx,sz,1)){const s=person('sergeant',sx,sz,PI,'stand');CAMP.units.push(s.unit)}}
  {const c=add(farmhouse,-60,cz+6,14);if(c){const ch=person('chaplain',c.x-2.4,c.z+1.6,0,'stand');CAMP.units.push(ch.unit)}}
  if(e<=5){const hx=-22,hz=cz+34;if(!blocked(hx,hz,3)){const g=grp(),y=G.H(hx,hz);box(6,.1,.1,mat(0x5a4632,'wood'),g,hx,y+1.1,hz);for(const a of[-3,3])box(.12,1.2,.12,mat(0x5a4632,'wood'),g,hx+a,y+.6,hz);for(let i=0;i<3;i++)box(.8,.5,.5,mat(0xc8a858,'burlap'),g,hx-2+i*2,y+.25,hz+1);thing({x:hx,y:y+1,z:hz,kind:'horse',verb:'look at the horse lines'})}}
  {const lx=58,lz=cz+24;if(!blocked(lx,lz,2)){const g=grp(),y=G.H(lx,lz);box(2.4,1.5,.08,mat(0x5f6644,'fabric'),g,lx,y+.75,lz-.8);box(2,.15,.4,mat(0x3a2a1a),g,lx,y+.05,lz);thing({x:lx,y:y+.8,z:lz,kind:'latrine',verb:'look at the latrine'})}}
  {const dx=14,dz=cz-10;if(!blocked(dx,dz,1.5)){const g=grp(),y=G.H(dx,dz);for(let i=0;i<3;i++){const sp=box(.08,1.1,.08,mat(0x5a4632,'wood'),g,dx+i*.3,y+.55,dz);sp.rotation.z=.2}thing({x:dx,y:y+.8,z:dz,kind:'spade',name:'spades',verb:'pick up a spade'})}}
  // the transport that takes you up to the front, on the road out of camp
  {const tx=0,tz=cz-24,y=G.H(tx,tz),g=grp(),kind=G.rideKindFor?G.rideKindFor(e):e>=4?'truck':e>=2?'wagon':'march';CAMP.ride={kind,g,x:tx,z:tz,y};
    if(kind==='truck')truckModel(g,e);else if(kind==='wagon')wagonModel(g);else if(kind!=='march'&&G.rideModel)G.rideModel(kind,g,e);g.position.set(tx,y,tz);
    const nm=G.rideName&&G.rideName[kind]||(kind==='truck'?'the truck':kind==='wagon'?'the wagon':'the column');
    CAMP.board=thing({x:tx+(kind==='march'?0:1.4),y:y+1.2,z:tz+(kind==='march'?0:1.5),r:2.6,kind:'ride',verb:kind==='march'?'fall in with the column and march to the front':'climb aboard '+nm+' to the front',act:()=>o.onBoard&&o.onBoard()});
    if(kind==='march')for(let i=0;i<6;i++){const u=person('comrade',tx+(i%2?1:-1)*.9,tz-1-Math.floor(i/2)*1.4,PI,'stand');CAMP.units.push(u.unit);u.unit.march=1}
    else{// the driver, in the cab or on the box, waiting
      const dv=g.driver;const d=person('comrade',tx+dv.x,tz+dv.z,PI,'sit');d.verb='talk to the driver';CAMP.units.push(d.unit);d.unit.driver=1;RIDERS.set(d.unit,{q:dv,t:99})}}
  P.x=keepP.x;P.z=keepP.z;return CAMP.bed||{x:0,z:10,yaw:PI}}
/* the troop truck: a cab and bonnet, ladder-frame chassis, dual rear wheels, and a cargo bed with plank floor, slatted wooden
   sides on stakes, a hinged tailgate on chains with a step below it, fold-down benches along both sides, and a canvas tilt on bows */
function truckModel(g,e){const ol=mat(e>=6?0x5a5f48:0x4d5538,'metal'),ol2=mat(e>=6?0x4e5340:0x434a30,'metal'),dk=mat(0x1c1c1c),rub=mat(0x161616,null,{r:.95}),st=mat(0x2a2a28,'metal'),
    cv=mat(e>=6?0x6a6a50:0x6f6a4c,'fabric'),wd=mat(0x6a4a2e,'wood'),wd2=mat(0x5a3e26,'wood'),gl=mat(0x223040,null,{m:.3,r:.15}),lamp=mat(0xd8d4c0,null,{m:.5,r:.2}),red=mat(0x701810,null,{r:.4});
  const FL=1.19,Z0=-1.05,Z1=3.15,LEN=Z1-Z0,ZC=(Z0+Z1)/2;
  // chassis and running gear
  for(const sd of[-1,1])box(.12,.2,6.9,st,g,sd*.48,.78,-.2);for(const z of[-3.2,-1.2,.8,2.8])box(1.0,.1,.1,st,g,0,.78,z);
  box(2.2,.18,.22,st,g,0,.72,-3.75);                                                         // front bumper
  g.wheels=[];const wheel=(x,z)=>{const w=A.cyl(.5,.5,.28,rub,g,x,.5,z,16);w.rotation.z=PI/2;const h=A.cyl(.28,.28,.3,ol2,w,0,0,0,10);g.wheels.push(w);return w};
  for(const sd of[-1,1]){wheel(sd*.98,-2.75);wheel(sd*.9,1.3);wheel(sd*1.2,1.3);wheel(sd*.9,2.45);wheel(sd*1.2,2.45)}
  for(const sd of[-1,1]){box(.08,.28,.05,rub,g,sd*1.0,.38,3.05)}                             // mud flaps
  // bonnet, grille, lamps, wings
  box(1.2,.8,1.25,ol,g,0,1.35,-3.1);box(1.05,.7,.06,dk,g,0,1.33,-3.74);for(let i=0;i<7;i++)box(.03,.62,.03,ol2,g,-.42+i*.14,1.33,-3.78);
  for(const sd of[-1,1]){const l=A.cyl(.13,.11,.12,ol2,g,sd*.62,1.42,-3.65,12);l.rotation.x=PI/2;const ln=A.cyl(.1,.1,.02,lamp,g,sd*.62,1.42,-3.72,12);ln.rotation.x=PI/2;
    const wg=box(.42,.08,1.3,ol,g,sd*.92,1.05,-2.85);wg.rotation.x=-.08;box(.42,.5,.08,ol,g,sd*.92,.8,-3.45);box(.3,.08,.4,st,g,sd*1.15,.62,-1.9)} // wings and cab step
  // cab: doors, windscreen, side windows, roof, mirror arms
  box(2.0,.85,1.35,ol,g,0,1.42,-1.85);box(2.0,.6,.08,ol,g,0,2.15,-2.5);box(2.0,.7,.08,ol,g,0,2.2,-1.2);box(2.06,.08,1.4,ol2,g,0,2.58,-1.85);
  box(1.8,.52,.05,gl,g,0,2.18,-2.52);box(.05,.56,.06,ol2,g,0,2.18,-2.55);
  for(const sd of[-1,1]){box(.05,.45,.75,gl,g,sd*1.0,2.12,-1.85);box(.06,.03,.02,dk,g,sd*1.02,1.55,-1.5);box(.04,.9,.04,ol2,g,sd*1.01,1.4,-2.52);
    const ma=box(.3,.03,.03,dk,g,sd*1.12,2.3,-2.45);const mr=box(.04,.2,.14,gl,g,sd*1.28,2.3,-2.45)}
  // exhaust, fuel tank, spare wheel and jerrycan behind the cab
  {const ex=A.cyl(.04,.04,1.5,dk,g,1.08,1.6,-1.16,6);const ft=A.cyl(.22,.22,.8,ol2,g,-.95,.82,-.4,12);ft.rotation.x=PI/2;
   const sp=A.cyl(.5,.5,.26,rub,g,-1.05,1.55,-1.12,16);sp.rotation.z=PI/2;A.cyl(.27,.27,.28,ol2,sp,0,0,0,10);
   if(e>=5){box(.17,.34,.25,ol2,g,1.08,1.4,-.75);box(.06,.05,.12,ol2,g,1.08,1.6,-.75)}}
  // the cargo bed: plank floor on cross-bearers, headboard, stake sides with three slats and gaps between them
  for(let i=0;i<9;i++)box(.22,.06,LEN,i%2?wd:wd2,g,-.98+i*.245,FL-.03,ZC);for(let k=0;k<6;k++)box(2.2,.1,.08,st,g,0,FL-.11,Z0+.3+k*.75);
  box(2.24,.08,.08,st,g,0,FL-.03,Z1-.02);                                                     // rear sill
  for(const sd of[-1,1]){for(let k=0;k<7;k++)box(.07,.82,.07,wd2,g,sd*1.08,FL+.41,Z0+.05+k*(LEN-.1)/6);
    for(const h of[.17,.43,.69])box(.04,.16,LEN,wd,g,sd*1.1,FL+h,ZC)}
  for(const h of[.17,.43,.69])box(2.2,.16,.04,wd,g,0,FL+h,Z0);
  // the benches: a plank on drop brackets along each side; the side slats are the backrests
  g.seats=[];for(const sd of[-1,1]){box(.32,.05,LEN-.4,wd,g,sd*.86,FL+.42,ZC+.05);for(let k=0;k<5;k++){box(.04,.4,.04,st,g,sd*.72,FL+.2,Z0+.35+k*(LEN-.7)/4);box(.3,.03,.03,st,g,sd*.86,FL+.39,Z0+.35+k*(LEN-.7)/4)}
    for(let k=0;k<5;k++)g.seats.push({x:sd*.84,z:Z0+.45+k*.78,yaw:-sd*PI/2,side:sd})}
  // the tailgate, down for boarding, on chains; a step hangs below it
  const tg=new THREE.Group();tg.position.set(0,FL,Z1);g.add(tg);for(const h of[.12,.36,.58])box(2.1,.18,.04,wd,tg,0,h,0);for(const x of[-.9,0,.9])box(.06,.7,.06,st,tg,x,.35,.02);tg.rotation.x=PI/2*.98;g.tail=tg;
  g.chains=[];for(const sd of[-1,1]){const c=box(.02,.02,.8,st,g,sd*1.05,FL+.5,Z1+.3);c.rotation.x=.7;g.chains.push(c)}
  box(.7,.04,.22,st,g,0,.55,Z1+.18);for(const sd of[-1,1])box(.03,.6,.03,st,g,sd*.33,.85,Z1+.12);
  for(const sd of[-1,1]){box(.14,.08,.04,red,g,sd*.92,.9,Z1+.05)}
  // bows and the canvas tilt: roof and sides, the rear left open with the curtain rolled up
  const RH=2.25;for(let k=0;k<5;k++){const z=Z0+.1+k*(LEN-.2)/4;const b=new THREE.Mesh(new THREE.TorusGeometry(1.08,.025,5,14,PI),st);b.position.set(0,FL+.85,z);g.add(b);for(const sd of[-1,1])box(.04,.12,.04,st,g,sd*1.08,FL+.8,z)}
  const tilt=new THREE.Mesh(new THREE.CylinderGeometry(1.13,1.13,LEN,18,1,true,-PI/2,PI),cv);tilt.rotation.x=PI/2;tilt.position.set(0,FL+.85,ZC);tilt.material.side=THREE.DoubleSide;g.add(tilt);
  {const fr=new THREE.Mesh(new THREE.CircleGeometry(1.13,18,0,PI),cv);fr.position.set(0,FL+.85,Z0-.01);g.add(fr)}
  {const roll=A.cyl(.09,.09,2.0,cv,g,0,FL+1.88,Z1-.05,8);roll.rotation.z=PI/2;for(const sd of[-1,1])box(.03,.18,.02,cv,g,sd*.6,FL+1.8,Z1-.02)}
  for(const sd of[-1,1])box(.02,.12,LEN,cv,g,sd*1.12,FL+.82,ZC);
  g.board={x:0,z:Z1+.9};g.FL=FL;g.seat={x:.84,y:1.83,z:Z1-.55,yaw:-PI/2};g.driver={x:-.45,z:-1.75,y:.95,yaw:PI};g.seats=g.seats.filter(q=>!(q.side===1&&q.z>Z1-.9));
  g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
/* the army wagon: a plank box on a perch and two axles, iron-tyred spoked wheels (bigger at the back), a canvas bonnet on bent hoops,
   a driver's box at the front, a pole between a pair of horses in collars with traces to the swingletrees; benches inside */
function wagonModel(g){const wd=mat(0x6a4a2e,'wood'),wd2=mat(0x5a3e26,'wood'),ir=mat(0x2a2a28,'metal'),cv=mat(0xd8d0b8,'fabric'),hs=mat(0x6a4a34,null,{r:.8}),hs2=mat(0x3a2618,null,{r:.8}),lt=mat(0x2a1a10,null,{r:.6});
  const FL=1.05,Z0=-1.5,Z1=1.7,LEN=Z1-Z0,ZC=(Z0+Z1)/2;
  box(.1,.12,4.2,wd2,g,0,.72,0);for(const z of[-1.35,1.35])box(1.5,.12,.12,wd2,g,0,.72,z);           // perch and axle beds
  for(let i=0;i<7;i++)box(.24,.05,LEN,i%2?wd:wd2,g,-.72+i*.24,FL-.02,ZC);
  for(const sd of[-1,1]){for(const h of[.12,.34,.56])box(.04,.2,LEN,wd,g,sd*.86,FL+h,ZC);for(let k=0;k<6;k++)box(.06,.68,.06,wd2,g,sd*.88,FL+.32,Z0+.05+k*(LEN-.1)/5)}
  for(const h of[.12,.34,.56]){box(1.76,.2,.04,wd,g,0,FL+h,Z0);box(1.76,.2,.04,wd,g,0,FL+h,Z1)}
  // wheels: hub, twelve spokes, felloe and iron tyre
  g.wheels=[];const wheel=(x,z,r)=>{const w=new THREE.Group();w.position.set(x,r,z);g.add(w);const tyre=new THREE.Mesh(new THREE.TorusGeometry(r-.03,.035,6,24),ir);tyre.rotation.y=PI/2;w.add(tyre);
    const fel=new THREE.Mesh(new THREE.TorusGeometry(r-.08,.04,5,24),wd);fel.rotation.y=PI/2;w.add(fel);const hub=A.cyl(.09,.09,.22,wd2,w,0,0,0,10);hub.rotation.z=PI/2;
    for(let k=0;k<12;k++){const sp=box(.03,r-.1,.03,wd,w,0,0,0);sp.geometry.translate(0,(r-.1)/2,0);sp.rotation.x=k/12*PI*2}g.wheels.push(w);return w};
  for(const sd of[-1,1]){wheel(sd*1.0,-1.35,.48);wheel(sd*1.0,1.35,.62)}
  // the canvas bonnet on hoops, tied at the back
  for(let k=0;k<5;k++){const z=Z0+.15+k*(LEN-.3)/4,b=new THREE.Mesh(new THREE.TorusGeometry(.92,.02,5,14,PI),wd2);b.position.set(0,FL+.6,z);g.add(b)}
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.96,.96,LEN+.3,16,1,true,-PI/2,PI),cv);top.rotation.x=PI/2;top.position.set(0,FL+.6,ZC);top.material.side=THREE.DoubleSide;g.add(top);
  // the driver's box, footboard, brake lever; the pole and the team
  box(1.4,.08,.5,wd,g,0,FL+.55,Z0-.35);box(1.4,.4,.06,wd,g,0,FL+.35,Z0-.6);box(1.4,.05,.4,wd,g,0,FL+.15,Z0-.75);const br=box(.04,.7,.04,ir,g,.75,FL+.3,Z0-.4);br.rotation.x=-.3;
  box(.08,.08,2.6,wd2,g,0,.85,-2.9);box(1.2,.06,.06,wd2,g,0,.85,-1.9);
  g.horses=[];for(const sd of[-1,1]){const h=new THREE.Group();box(.5,.55,1.45,hs,h,0,1.38,0);box(.48,.5,.3,hs,h,0,1.42,.62);const nk=box(.3,.7,.32,hs,h,0,1.78,-.72);nk.rotation.x=-.55;box(.26,.28,.6,hs,h,0,2.02,-1.05);
    box(.06,.45,.55,hs2,h,0,1.98,-.66).rotation.x=-.55;const tl=box(.08,.5,.1,hs2,h,0,1.3,.85);tl.rotation.x=.5;
    const col=new THREE.Mesh(new THREE.TorusGeometry(.24,.06,6,12),lt);col.position.set(0,1.62,-.55);col.rotation.x=-.4;h.add(col);for(const a of[-1,1])box(.025,.025,1.5,lt,h,a*.27,1.38,.2);box(.55,.06,.25,lt,h,0,1.67,.1);
    h.legs=[];for(const a of[-1,1])for(const c of[-1,1]){const l=new THREE.Group();l.position.set(a*.17,1.12,c*.55);h.add(l);box(.13,.6,.13,hs,l,0,-.3,0);const lo=new THREE.Group();lo.position.y=-.58;l.add(lo);box(.1,.5,.1,hs,lo,0,-.25,0);box(.13,.08,.15,hs2,lo,0,-.52,0);l.lo=lo;h.legs.push(l)}
    h.position.set(sd*.45,0,-3.4);g.add(h);g.horses.push(h)}
  g.seats=[];for(const sd of[-1,1]){box(.3,.05,LEN-.3,wd,g,sd*.66,FL+.42,ZC);for(let k=0;k<4;k++)g.seats.push({x:sd*.64,z:Z0+.35+k*.75,yaw:-sd*PI/2,side:sd})}
  g.board={x:0,z:Z1+.8};g.FL=FL;g.seat={x:.64,y:1.7,z:Z1-.45,yaw:-PI/2};g.seats=g.seats.filter(q=>!(q.side===1&&q.z>Z1-.8));
  g.driver={x:-.25,z:Z0-.35,y:FL+.15,yaw:PI};g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
// the ride (or the march) out of camp. The transport leaves at a set time (the routine keeps the clock). You climb up over the
// tailgate and take a place on the bench; the men of your section come and climb in too, and other players in camp with you are
// seen sitting in it. At the time it leaves: tailgate up, engine, and down the road, with you on it or without you.
let RIDE=null;const RIDERS=new Map();      // unit -> {q: seat, t: climb time}
function seatsOf(r){return(r.g&&r.g.seats)||[]}
function freeSeat(r){const used=new Set([...RIDERS.values()].map(v=>v.q));return seatsOf(r).find(q=>!used.has(q))||null}
// a soldier walks to the tailgate and climbs in
function boardUnit(u){const r=CAMP&&CAMP.ride;if(!r||r.kind==='march'||!u||!u.alive||RIDERS.has(u))return false;const q=freeSeat(r);if(!q)return false;
  const g=r.g,bx=r.x+g.board.x,bz=r.z+g.board.z;RIDERS.set(u,{q,t:-1});
  G.unitSeat(u,{walk:true,door:{x:bx,z:bz},spd:3.2,p:new THREE.Vector3(bx,G.H(bx,bz),bz),yaw:PI,pose:'stand',fire:false,poseFn:null});return true}
function riderTick(dt){const r=CAMP&&CAMP.ride;if(!r)return;
  // one man at a time sets off for the truck, a second or so apart
  if(CAMP.boardQ&&CAMP.boardQ.length){CAMP.boardT-=dt;if(CAMP.boardT<=0){CAMP.boardT=1.1;const u=CAMP.boardQ.shift();if(u&&u.alive)boardUnit(u)}}
  if(!RIDERS.size)return;const g=r.g,gp=g.position;
  for(const[u,v]of RIDERS){if(!u.alive||!u.seat){RIDERS.delete(u);continue}if(u.seat.walk)continue;
    const sx=gp.x+v.q.x,sz=gp.z+v.q.z,sy=gp.y+(v.q.y!=null?v.q.y:g.FL);
    if(v.t<0){v.t=0}v.t+=dt;const k=Math.min(1,v.t/1.4),bx=gp.x+g.board.x,bz=gp.z+g.board.z;
    // up over the tailgate (a foot on the step, a hand on the gate), then along the bed to the place on the bench
    const up=Math.min(1,k/.45),al=Math.max(0,(k-.45)/.55),y=G.H(bx,bz)+(sy-G.H(bx,bz))*Math.sin(up*PI/2);
    u.seat.p.set(bx+(sx-bx)*al,k<1?y:sy,(bz-.6*up)+(sz-(bz-.6))*al);u.seat.pose=k<1?'stand':'sit';u.seat.yaw=k<1?PI:v.q.yaw;u.seat.poseFn=k<1?null:sway}}
function sway(u,t){const R_=RIDE;if(!R_||R_.ph!=='go'||!u.J)return;const b=Math.sin(t*9+u.x*3)*.03*Math.min(1,R_.sp/4);u.J.chest&&(u.J.chest.rotation.z+=b);u.J.head&&(u.J.head.rotation.z-=b*.6)}
function ride(done){if(!CAMP||!CAMP.ride||RIDE)return;const r=CAMP.ride,g=r.g;RIDE={r,t:0,done,d:0,ph:r.kind==='march'?'go':'wait',sp:0,climb:0,me:true};
  for(const u of CAMP.units)if(u&&u.alive&&u.march)G.unitSeat(u,null);
  const e=era();const RF=G.rideFact&&(G.rideFact[r.kind]||(r.kind==='march'&&G.rideFact['march'+Math.min(2,e)]));if(RF&&LN()&&LN().note)LN().note('ride:'+r.kind+':'+e,RF[0],RF[1]);else if(r.kind==='truck')learnKind('truck');else if(r.kind==='wagon')learnKind('horse');else learnKind('march');
  if(r.kind!=='march')gather()}
// the men come to the transport: your section first, then anyone idle in camp
function gather(){if(!CAMP||!CAMP.ride||CAMP.ride.kind==='march'||CAMP.gathered)return;CAMP.gathered=1;const r=CAMP.ride;
  const men=(G.routine&&G.routine.men?G.routine.men():[]).concat(CAMP.units.filter(u=>u&&u.camp==='comrade'));let k=0;
  CAMP.boardQ=[...new Set(men)].filter(u=>u&&u.alive&&!RIDERS.has(u));CAMP.boardT=0}
// the transport leaves: called by the routine at the time it is due, or when there is no routine, as soon as you are aboard
function depart(){if(!CAMP||!CAMP.ride)return;if(RIDE){if(RIDE.ph==='wait'){RIDE.ph='go';RIDE.t=0;goFx()}return}
  // you are not on it: it goes without you
  RIDE={r:CAMP.ride,t:0,ph:'go',sp:0,d:0,me:false,done:null};goFx();if(CAMP.board){CAMP.board.r=0;G.things=G.things.filter(t=>t!==CAMP.board)}}
function goFx(){const r=RIDE.r,g=r.g;if(r.kind==='truck'||r.kind==='bus'||r.kind==='mrap'){AU.mech&&AU.mech('slap',r.x,1,r.z+3);AU.horn&&AU.horn(r.x,1.5,r.z-3)}if(r.kind==='march'&&era()>=2&&era()<=3&&AU.drum)AU.drum(r.x,1,r.z-4,true);if(r.kind!=='march')RIDE.snd=AU.loop&&AU.loop(r.kind==='huey'?'heli':r.kind==='wagon'?'wheels':'truck')}
const RT=11;
const _up=G.updatePlayer;G.updatePlayer=function(dt){if(RIDE&&RIDE.ph==='go'&&!RIDE.me)rideStep(dt);riderTick(dt);if(!RIDE||!RIDE.me||!P.alive)return _up(dt);rideStep(dt);if(!RIDE)return _up(dt);
  const R_=RIDE,r=R_.r,g=r.g,K=G.keys,save={};for(const k in K)if(K[k]){save[k]=1;K[k]=false}
  const st=g.seat||{x:0,y:0,z:0,yaw:PI},gp=g.position;R_.climb=Math.min(1,R_.climb+dt/1.3);
  const seatP=()=>{if(r.kind==='march'){P.x=r.x;P.z=gp.z;P.y=gp.y}else{const c=R_.climb,bx=gp.x+(g.board?g.board.x:st.x),bz=gp.z+(g.board?g.board.z:st.z),up=Math.min(1,c/.5),al=Math.max(0,(c-.5)/.5);
      P.x=bx+(gp.x+st.x-bx)*al;P.z=bz-.6*up+(gp.z+st.z-(bz-.6))*al;P.y=G.H(bx,bz)+(gp.y+st.y-.6-G.H(bx,bz))*Math.sin(up*PI/2)}};
  seatP();P.vx=0;P.vz=-R_.sp;P.vy=0;P.ground=P.y;
  try{_up(dt)}finally{for(const k in save)K[k]=true}
  seatP();if(r.kind==='march')P.moving=R_.ph==='go';else{const b=R_.ph==='go'?Math.sin(R_.t*11)*.02*Math.min(1,R_.sp/4)+(Math.random()-.5)*.01*Math.min(1,R_.sp/4):0;G.cam.position.set(P.x,P.y+1.05+b,P.z)}
  if(R_.ph==='wait'&&R_.climb>=1&&!R_.said){R_.said=1;const dep=G.routine&&G.routine.depart?G.routine.depart():null;G.banner&&G.banner('Aboard',dep?(r.kind==='huey'?'You sit on the cabin floor, legs over the side. The helicopter lifts at ':'You sit on the bench. '+(G.rideName&&G.rideName[r.kind]?G.rideName[r.kind][0].toUpperCase()+G.rideName[r.kind].slice(1):'The '+(r.kind==='truck'?'truck':'wagon'))+' leaves at ')+dep+'; the others are climbing in.':'You sit on the bench.');if(!dep)setTimeout(depart,3500)}}
function rideStep(dt){const R_=RIDE,r=R_.r,g=r.g;R_.t+=dt;if(g.rotor)g.rotor.rotation.y+=dt*(R_.ph==='go'?34:20);if(g.trotor)g.trotor.rotation.x+=dt*(R_.ph==='go'?90:60);if(R_.ph!=='go')return;
  const hl=g.heli,ht=Math.max(0,R_.t-2.5);const sp=R_.sp=hl?Math.min(26,ht*ht*1.6):r.kind==='truck'||r.kind==='mrap'?Math.min(r.kind==='mrap'?8:9,R_.t*2):r.kind==='bus'?Math.min(7,R_.t*1.5):r.kind==='wagon'?Math.min(3.2,R_.t):1.5;R_.d+=sp*dt;const z=r.z-R_.d,y=G.H(r.x,z)+(hl?Math.min(60,ht*ht*.9):0);
  g.position.set(r.x,y,z);g.rotation.y=0;g.rotation.z=Math.sin(R_.t*3.1)*.012*Math.min(1,sp/4);g.rotation.x=hl?-Math.min(.14,ht*.05):Math.sin(R_.t*2.3)*.008*Math.min(1,sp/4);
  if(g.tail)g.tail.rotation.x=Math.max(0,g.tail.rotation.x-dt*2.5);if(g.chains)g.chains.forEach(c=>c.visible=g.tail.rotation.x>.3);
  if(g.wheels)for(const w of g.wheels)w.rotation.x-=sp*dt/.5;if(g.horses)for(const h of g.horses){const f=Math.min(1,sp/2.5),ph=[0,.5,.25,.75];h.legs.forEach((l,i)=>{const a=(R_.t*sp*1.1+ph[i])*PI*2;l.rotation.x=Math.sin(a)*.4*f;if(l.lo)l.lo.rotation.x=Math.max(0,-Math.cos(a))*.7*f});h.position.y=Math.abs(Math.sin(R_.t*sp*2.2*PI))*.03*f}
  if(R_.snd)R_.snd.set(g.position.x,y+1,g.position.z,.6,1);
  for(const u of CAMP?CAMP.units:[])if(u.alive&&u.march){u.ai.goal={x:u.x,z:z-30};u.ai.post={x:u.x,z:z-30}}
  if(R_.me){G.U.fade.value=Math.max(G.U.fade.value,Math.min(1,Math.max(0,(R_.t-(RT-1.6))/1.4)));
    if(R_.t>=RT){const d=R_.done;R_.snd&&R_.snd.stop();RIDE=null;d&&d()}}
  else if(R_.t>=RT+4){R_.snd&&R_.snd.stop();RIDE=null;g.visible=false;for(const u of RIDERS.keys())u.root.visible=false;missed&&missed()}}
let missed=null;
const _pa=G.playerAction;G.playerAction=function(a){if(RIDE)return;return _pa.apply(this,arguments)};
function breakCamp(){if(!CAMP)return;for(const u of CAMP.units)if(u&&u.alive)G.unitSeat(u,null);G.things=G.things.filter(t=>!t.unit||!CAMP.units.includes(t.unit)||t.unit.camp==='comrade');CAMP=null}
// more buildings on every battlefield, on your side and out in the middle
function dress(){let n=0;if(farmhouse(-60+R()*40,22,40))n++;if(barn(60,10,40))n++;if(farmhouse(0,-30,60))n++;if(G.war.era>=1&&church(-90+R()*180,-10,30))n++;return n}
function wipe(){G.things=[];DOORS.length=0;CAMP=null;if(RIDE&&RIDE.snd)RIDE.snd.stop();RIDE=null;RIDERS.clear()}
const _cv=G.clearVehicles;G.clearVehicles=function(){wipe();return _cv.apply(this,arguments)};
G.lifeWorld={helm:()=>CAMP&&CAMP.helm,kit:{thing,person,item,grp,box,mat,table,crate,barrel,paper,blocked,cot},state:()=>CAMP,camp,ride,riding:()=>!!(RIDE&&RIDE.me),depart,gather,boardUnit,onMissed:f=>{missed=f},leaving:()=>!!(RIDE&&RIDE.ph==='go'),riders:()=>RIDERS,rideSeat:i=>{const r=CAMP&&CAMP.ride;return r&&r.g.seats?r.g.seats[i%r.g.seats.length]:null},rideG:()=>CAMP&&CAMP.ride&&CAMP.ride.g,ate:()=>!!(CAMP&&CAMP.ate),rideKind:()=>CAMP&&CAMP.ride&&CAMP.ride.kind,breakCamp,dress,thing,learnKind,near:()=>near,doors:DOORS,inCamp:()=>!!CAMP};
})();
