/* No Man's Land — procedural textures, materials and models */
(function(){
const A={};
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
A.lin=lin;
/* ---------- tileable value noise ---------- */
const PERM=new Uint8Array(512);{let s=1337;for(let i=0;i<256;i++)PERM[i]=i;for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[PERM[i],PERM[j]]=[PERM[j],PERM[i]]}for(let i=0;i<256;i++)PERM[i+256]=PERM[i]}
const hash=(x,y)=>PERM[(PERM[x&255]+y)&255]/255;
const fade=t=>t*t*(3-2*t);
function tnoise(x,y,p){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=fade(xf),v=fade(yf);
  const x0=((xi%p)+p)%p,y0=((yi%p)+p)%p,x1=(x0+1)%p,y1=(y0+1)%p;
  const a=hash(x0,y0),b=hash(x1,y0),c=hash(x0,y1),d=hash(x1,y1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function tfbm(x,y,p,oct=5){let s=0,a=.5,f=1,n=0;for(let i=0;i<oct;i++){s+=a*tnoise(x*f,y*f,p*f);n+=a;a*=.5;f*=2}return s/n}
A.noise2=(x,y)=>tnoise(x,y,1e6);
A.fbm2=(x,y,o=4)=>{let s=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){s+=a*tnoise(x*f+i*17.3,y*f-i*9.1,1e6);n+=a;a*=.5;f*=2}return s/n};

function canvasTex(size,fn,opts={}){
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),img=x.createImageData(size,size),d=img.data;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){const r=fn(i/size,j/size,i,j),k=(j*size+i)*4;d[k]=r[0];d[k+1]=r[1];d[k+2]=r[2];d[k+3]=r.length>3?r[3]:255}
  x.putImageData(img,0,0);if(opts.post)opts.post(x,size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!opts.linear)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;
}
const rgb=h=>[(h>>16)&255,(h>>8)&255,h&255];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

/* ---------- ground textures ---------- */
A.groundTex=function(ter){
  const c0=rgb(ter.g[0]),c1=rgb(ter.g[1]),c2=rgb(ter.g[2]);const S=512,P=8;
  const H=new Float32Array(S*S);
  const col=canvasTex(S,(u,v,i,j)=>{
    const n=tfbm(u*P,v*P,P,6),m=tfbm(u*P*2+5,v*P*2+3,P*2,4),g=tnoise(u*128,v*128,128);
    let c=mix(c0,c1,Math.min(1,Math.max(0,(n-.3)*1.6)));c=mix(c,c2,Math.min(.7,Math.max(0,(m-.5)*1.4)));
    let h=n*.75+m*.25+g*.06;
    if(ter.snow){const s=tnoise(u*256,v*256,256);c=mix(c,[255,255,255],s>.93?.6:0)}
    if(ter.dry&&!ter.grass){const rip=Math.sin((v*40+n*6)*Math.PI*2)*.5+.5;c=mix(c,mix(c,[255,240,210],.3),rip*.12);h=h*.8+rip*.2}
    if(ter.grass){const b=tnoise(u*160,v*48,160);c=mix(c,mix(c1,[190,200,120],.12),b>.66?(b-.66)*1.2:0)}
    if(ter.wet){c=mix(c,[40,33,24],Math.min(.45,Math.max(0,(m-.58)*1.2)))}
    const peb=tnoise(u*96,v*96,96);if(peb>.9&&!ter.snow){c=mix(c,[150,145,135],.3);h+=.2}
    const k=.95+g*.08;H[j*S+i]=h;return[c[0]*k,c[1]*k,c[2]*k];
  });
  const bump=canvasTex(S,(u,v,i,j)=>{const h=H[j*S+i]*255;return[h,h,h]},{linear:true});
  return{col,bump};
};
// grey detail textures for terrain blending: the hue comes from the terrain's vertex colours
A.detailTex=function(){if(A._dt)return A._dt;const S=512,P=8;
  const rock=canvasTex(S,(u,v)=>{const n=tfbm(u*P,v*P,P,6),m=tfbm(u*P*3+7,v*P*3+1,P*3,4),cr=Math.abs(tfbm(u*P*1.5+3,v*P*1.5+9,P*1.5|0,3)-.5);
    let l=.55+(n-.5)*.7+(m-.5)*.35;if(cr<.025)l*=.55;const st=tnoise(u*200,v*200,200);l+=(st-.5)*.12;const layer=Math.sin((v*P*2+n*3)*Math.PI*2)*.06;l+=layer;l=Math.max(.12,Math.min(1,l))*255;return[l,l*.99,l*.97]});
  const dirt=canvasTex(S,(u,v)=>{const n=tfbm(u*P*2,v*P*2,P*2,5),g=tnoise(u*256,v*256,256),pb=tnoise(u*90+3,v*90,90);
    let l=.6+(n-.5)*.5+(g-.5)*.18;if(pb>.88)l+=.18;if(pb<.08)l-=.15;l=Math.max(.15,Math.min(1,l))*255;return[l,l*.97,l*.93]});
  return A._dt={rock,dirt}};
A.tex={};
function normalTex(S,hf,str){const H=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++)H[j*S+i]=hf(i/S,j/S,i,j);
  const at=(i,j)=>H[((j+S)%S)*S+((i+S)%S)];
  return canvasTex(S,(u,v,i,j)=>{const dx=(at(i+1,j)-at(i-1,j))*str,dy=(at(i,j+1)-at(i,j-1))*str,l=Math.hypot(dx,dy,1);return[(-dx/l*.5+.5)*255,(-dy/l*.5+.5)*255,(1/l*.5+.5)*255]},{linear:true})}
A.makeTextures=function(){
  const T=A.tex;
  // relief maps: woven cloth with creases, wood grain, worn metal, skin pores
  T.fabricN=normalTex(256,(u,v,i,j)=>{const w=Math.sin(i*Math.PI/2)*Math.sin(j*Math.PI/2)*.5,cr=tfbm(u*3,v*5,3,4),f=Math.pow(Math.abs(Math.sin((u*2+cr*1.6)*Math.PI*2)),6);return w*.35+cr*1.2-f*.9},2.2);
  T.woodN=normalTex(256,(u,v)=>{const n=tfbm(u*2,v*16,2,4);return Math.sin((u*30+n*6)*Math.PI)*.6+tnoise(u*64,v*256,64)*.4},1.6);
  T.metalN=normalTex(128,(u,v)=>tfbm(u*2,v*32,2,4)*.6+(tnoise(u*48,v*48,48)>.86?-.8:0),1.2);
  T.skin=canvasTex(256,(u,v)=>{const n=tfbm(u*8,v*8,8,5),p=tnoise(u*96,v*96,96);const k=.9+n*.14-(p>.88?.05:0);return[255*k,(244+n*8)*k,(236+n*6)*k]});
  T.skinN=normalTex(256,(u,v)=>tnoise(u*96,v*96,96)*.5+tfbm(u*12,v*12,12,3)*.6,1.1);
  T.bark=canvasTex(256,(u,v)=>{const n=tfbm(u*4,v*24,4,5),s=tnoise(u*32,v*4,32);const k=.55+n*.5-(s>.7?.25:0);return[95*k,75*k,55*k]});
  T.stone=canvasTex(256,(u,v)=>{const n=tfbm(u*6,v*6,6,6),c=tnoise(u*24,v*24,24);const k=.6+n*.55-(Math.abs(c-.5)<.02?.3:0);return[150*k,145*k,135*k]});
  T.wood=canvasTex(256,(u,v)=>{const n=tfbm(u*2,v*16,2,4),g=Math.sin((u*30+n*6)*Math.PI)*.5+.5;const k=.6+g*.25+n*.3;return[150*k,100*k,62*k]});
  T.fabric=canvasTex(256,(u,v,i,j)=>{const w=((i>>1)+(j>>1))%2?1:.9,n=tfbm(u*8,v*8,8,4);const k=(.78+n*.3)*w;return[255*k,255*k,255*k]});
  T.burlap=canvasTex(256,(u,v,i,j)=>{const w=(i%4<2)^(j%4<2)?1:.8,n=tfbm(u*6,v*6,6,4);const k=(.7+n*.4)*w;return[200*k,180*k,130*k]});
  T.metal=canvasTex(128,(u,v)=>{const n=tfbm(u*2,v*32,2,4);const k=.7+n*.35;return[255*k,255*k,255*k]});
  T.concrete=canvasTex(256,(u,v)=>{const n=tfbm(u*8,v*8,8,6),p=tnoise(u*128,v*128,128);const k=.65+n*.4-(p>.9?.2:0);return[170*k,168*k,160*k]});
  T.stoneN=normalTex(256,(u,v)=>{const c=tnoise(u*24,v*24,24);return tfbm(u*6,v*6,6,6)*1.4-(Math.abs(c-.5)<.03?.6:0)},1.8);
  T.concreteN=normalTex(256,(u,v)=>tfbm(u*8,v*8,8,6)*.7+(tnoise(u*128,v*128,128)>.9?-.5:0),1.3);
  T.barkN=normalTex(256,(u,v)=>{const s=tnoise(u*32,v*4,32);return tfbm(u*4,v*24,4,5)*1.2-(s>.7?.8:0)},2.4);
  T.leaf=canvasTex(128,(u,v)=>{const n=tfbm(u*8,v*8,8,4);const k=.6+n*.6;return[255*k,255*k,255*k]});
  // particle atlas 4x2: 0 smoke 1 smoke2 2 fire 3 flash 4 spark 5 debris 6 mist 7 glow
  {const S=128,c=document.createElement('canvas');c.width=S*4;c.height=S*2;const x=c.getContext('2d');const img=x.createImageData(S*4,S*2),d=img.data;
   for(let f=0;f<8;f++){const ox=(f%4)*S,oy=Math.floor(f/4)*S;for(let j=0;j<S;j++)for(let i=0;i<S;i++){
     const u=i/S-.5,v=j/S-.5,r=Math.hypot(u,v)*2,a=Math.atan2(v,u);let R=255,G=255,B=255,Al=0;
     if(f<2||f===6){const n=tfbm(i/S*4+f*3,j/S*4,4,5);Al=Math.max(0,1-r*(1.1+(n-.5)*1.2));Al=Math.pow(Al,f===6?1.4:1.2)*(.55+n*.6);const k=.75+n*.35;R=G=B=255*k}
     else if(f===2){const n=tfbm(i/S*3,j/S*5,3,5);Al=Math.max(0,1-r*(1+(n-.5)*1.6));Al=Math.pow(Al,1.5);R=255;G=180+n*60;B=90+n*40}
     else if(f===3){const ray=Math.pow(Math.abs(Math.cos(a*3+.3)),18)*.9+Math.pow(Math.abs(Math.cos(a*2.5+1)),30)*.6;Al=Math.max(0,Math.max(1-r*2.2,ray*(1-r)))*1.2;R=255;G=220;B=150}
     else if(f===4){Al=Math.max(0,1-r);Al=Math.pow(Al,3)*1.5}
     else if(f===5){const n=tnoise(i/S*6,j/S*6,6);Al=r<.6+n*.35?1:0;R=G=B=180+n*60}
     else{Al=Math.pow(Math.max(0,1-r),2)}
     const k=((oy+j)*S*4+ox+i)*4;d[k]=R;d[k+1]=G;d[k+2]=B;d[k+3]=Math.min(255,Al*255)}}
   x.putImageData(img,0,0);T.atlas=new THREE.CanvasTexture(c);T.atlas.encoding=THREE.sRGBEncoding}
  T.hole=canvasTex(64,(u,v)=>{const r=Math.hypot(u-.5,v-.5)*2,n=tnoise(u*8,v*8,8);const a=r<.25?1:Math.max(0,.8-r)*(.4+n);return[20,18,15,Math.min(255,a*255)]});
  T.scorch=canvasTex(256,(u,v)=>{const r=Math.hypot(u-.5,v-.5)*2,n=tfbm(u*6,v*6,6,4);const a=Math.max(0,1-r*(.9+n*.5));return[25,20,16,Math.min(255,Math.pow(a,.7)*240)]});
  T.wire=canvasTex(128,(u,v,i,j)=>{const a=(Math.abs(((i+j*1.3)%32)-16)<1.2||Math.abs(((i-j*1.1+400)%41)-20)<1.1)?255:0;return[90,85,80,a]});
};
/* ---------- materials ---------- */
const mcache={};
A.mat=function(hex,o={}){const key=hex+JSON.stringify(o,(k,v)=>v&&v.isTexture?v.uuid:v);if(mcache[key])return mcache[key];
  const m=new THREE.MeshStandardMaterial({color:lin(hex),roughness:o.r!=null?o.r:.85,metalness:o.m||0,map:o.map||null,flatShading:!!o.flat,side:o.side||THREE.FrontSide,transparent:!!o.tr,alphaTest:o.at||0,emissive:o.em?lin(o.em):new THREE.Color(0),emissiveIntensity:o.ei||1,bumpMap:o.bump||null,bumpScale:o.bs||1});
  if(o.vc)m.vertexColors=true;
  const T=A.tex;if(!o.flat&&m.map){const nm=m.map===T.fabric?[T.fabricN,.7]:m.map===T.wood?[T.woodN,.18]:m.map===T.metal?[T.metalN,.3]:m.map===T.burlap?[T.fabricN,1]:m.map===T.stone?[T.stoneN,.9]:m.map===T.concrete?[T.concreteN,.6]:m.map===T.bark?[T.barkN,1]:m.map===T.skin?[T.skinN,.35]:null;if(nm&&nm[0]){m.normalMap=nm[0];m.normalScale=new THREE.Vector2(nm[1],nm[1])}}
  return mcache[key]=m};
const shade=m=>{m.castShadow=true;m.receiveShadow=true;return m};
A.shade=shade;
function mesh(g,m,p,x=0,y=0,z=0){const o=shade(new THREE.Mesh(g,m));o.position.set(x,y,z);if(p)p.add(o);return o}
A.mesh=mesh;
const box=(w,h,d,m,p,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(rt,rb,h,m,p,x,y,z,s=10)=>mesh(new THREE.CylinderGeometry(rt,rb,h,s),m,p,x,y,z);
A.box=box;A.cyl=cyl;
// side-profile extrusion: pts [[u,v]] u rearward(+z), v up; width along x
function prof(pts,w,m,p,bev=.003){const s=new THREE.Shape();pts.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));
  const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:1,curveSegments:4});
  g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);return mesh(g,m,p)}
A.prof=prof;
const tube=(len,r,m,p,x,y,z,s=10)=>{const o=cyl(r,r,len,m,p,x,y,z,s);o.rotation.x=Math.PI/2;return o};

/* ---------- weapons: forward is -z, bore at y=0, grip/fore anchor points ---------- */
A.weapon=function(type,lod=1){
  const T=A.tex,g=new THREE.Group(),P={};
  const wood=A.mat(0x7a4a28,{map:T.wood,r:.5}),dwood=A.mat(0x4a2c18,{map:T.wood,r:.45}),lwood=A.mat(0x9a6638,{map:T.wood,r:.5}),steel=A.mat(0x4a4c50,{m:.85,r:.35,map:T.metal}),
    blued=A.mat(0x1e2126,{m:.8,r:.3,map:T.metal}),park=A.mat(0x2c2e2c,{m:.4,r:.6,map:T.metal}),brass=A.mat(0xb08a3a,{m:.9,r:.3}),poly=A.mat(0x1c1d1f,{r:.6}),polyT=A.mat(0x24251f,{r:.75,map:T.fabric}),
    bone=A.mat(0xd8cfb8,{r:.7}),sling=A.mat(0x4a3a24,{r:.85,map:T.fabric}),bright=A.mat(0xc9cdd2,{m:.95,r:.16}),leatherW=A.mat(0x3a2a1c,{r:.9});
  const anchor=(n,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);g.add(o);P[n]=o;return o};
  const ring=(z,r,m,y=.03,w=.02)=>tube(w,r,m,g,0,y,z,10);
  const screw=(x,y,z,m=steel)=>{const s=cyl(.005,.005,.004,m,g,x,y,z,6);s.rotation.z=Math.PI/2};
  let muzzle=-1,eject=null;
  switch(type){
  case'ar':{
    prof([[-.02,-.03],[.24,-.03],[.24,.035],[-.02,.035]],.05,poly,g);                                 // lower receiver
    prof([[-.03,.035],[.26,.035],[.26,.072],[-.03,.072]],.048,blued,g);                                 // upper
    box(.012,.03,.06,steel,g,.026,.05,.06);                                                              // ejection port cover
    prof([[.17,.02],[.2,.02],[.21,.045],[.17,.045]],.06,blued,g);                                      // forward assist area
    prof([[.0,.07],[.03,.075],[.03,.09],[.0,.09]],.012,blued,g).position.set(0,.0,.12);                // charging handle
    const hg=new THREE.Group();g.add(hg);for(let i=0;i<8;i++){const r=tube(.03,.031,poly,hg,0,.03,-.29-i*.035,10)}  // ribbed handguard
    tube(.29,.025,polyT,g,0,.03,-.41,10);ring(-.27,.034,steel,.03,.015);ring(-.555,.03,steel,.03,.012);
    tube(.22,.0095,blued,g,0,.03,-.67);const fh=tube(.055,.014,blued,g,0,.03,-.79,6);                   // barrel and flash hider
    for(let i=0;i<4;i++)box(.003,.03,.04,park,g,Math.sin(i*1.57)*.014,.03+Math.cos(i*1.57)*.014,-.79);
    prof([[.0,.06],[.012,.13],[.04,.13],[.052,.06]],.012,blued,g).position.z=-.47;cyl(.0025,.0025,.03,steel,g,0,.138,-.47+.026,5); // front sight post
    for(const sd of[-1,1])box(.004,.024,.014,blued,g,sd*.013,.086,.02);                                       // rear sight ears
    box(.04,.008,.12,blued,g,0,.076,-.02);
    const mag=new THREE.Group();g.add(mag);mag.position.set(0,-.03,-.16);
    prof([[0,0],[.075,0],[.09,-.09],[.1,-.2],[.025,-.21],[.01,-.1]],.026,park,mag,.002);
    prof([[.024,-.205],[.102,-.198],[.103,-.215],[.024,-.222]],.03,poly,mag,.002);P.mag=mag;
    prof([[-.0,-.03],[.075,-.03],[.075,-.055],[-.0,-.055]],.044,poly,g).position.z=-.165;               // mag well
    prof([[.13,-.03],[.2,-.03],[.2,-.045],[.14,-.06]],.008,poly,g);                                      // trigger guard
    box(.006,.03,.008,steel,g,0,-.04,.17);
    prof([[.19,-.03],[.225,-.03],[.26,-.14],[.22,-.15]],.036,poly,g);                                   // pistol grip
    prof([[.26,-.035],[.52,-.07],[.53,.055],[.26,.06]],.048,poly,g);                                     // stock
    box(.05,.13,.02,A.mat(0x111111,{r:.9}),g,0,-.01,.53);
    box(.004,.012,.016,steel,g,.026,.0,.05);screw(.026,.02,.12);screw(.026,-.01,.02);
    anchor('grip',0,-.07,.21);anchor('fore',0,.0,-.36);muzzle=-.82;eject=anchor('eject',.03,.05,.08);P.sight=.1;break}
  case'semi':{
    prof([[-.32,-.02],[.15,-.03],[.2,-.065],[.55,-.11],[.56,.03],[.2,.02],[-.32,.022]],.052,wood,g);
    prof([[-.62,.005],[-.32,-.015],[-.32,.03],[-.62,.024]],.044,wood,g);                                   // handguard
    tube(.78,.012,blued,g,0,.035,-.4);box(.036,.042,.28,park,g,0,.036,.05);
    box(.012,.012,.1,park,g,.028,.035,-.1);                                                                 // op rod
    const op=box(.012,.016,.03,steel,g,.03,.045,.08);
    ring(-.31,.03,park,.012,.018);ring(-.6,.028,park,.012,.018);
    for(const z of[-.66,-.68])box(.012,.034,.008,park,g,0,.045,z);                                          // gas cylinder lug
    tube(.1,.018,park,g,0,.012,-.64,8);
    prof([[0,.045],[.008,.08],[.022,.08],[.03,.045]],.014,blued,g).position.z=-.76;
    for(const s of[-1,1])box(.004,.045,.01,blued,g,s*.012,.06,-.75);
    for(const sd of[-1,1])box(.004,.016,.012,park,g,sd*.012,.062,.17);                                     // rear sight wings
    box(.006,.008,.01,steel,g,.024,.06,.175);
    const clip=box(.026,.024,.055,brass,g,0,.048,.05);P.mag=clip;
    prof([[.1,-.035],[.16,-.035],[.16,-.05],[.11,-.07]],.008,park,g);box(.006,.03,.008,steel,g,0,-.045,.13);
    box(.05,.12,.012,steel,g,0,-.04,.56);
    cyl(.004,.004,.02,steel,g,.0,-.09,.42,5);box(.012,.005,.4,sling,g,0,-.075,-.05).rotation.x=-.02;
    anchor('grip',0,-.07,.18);anchor('fore',0,-.02,-.28);muzzle=-.79;eject=anchor('eject',.03,.06,.05);P.sight=.075;break}
  case'bolt':{
    prof([[-.42,-.02],[.15,-.03],[.21,-.068],[.62,-.115],[.63,.03],[.22,.017],[-.42,.022]],.05,wood,g);
    prof([[-.78,.004],[-.42,-.016],[-.42,.03],[-.78,.026]],.042,dwood,g);
    tube(.88,.0115,blued,g,0,.032,-.44);box(.036,.04,.22,blued,g,0,.035,.04);
    ring(-.44,.028,blued,.012,.02);ring(-.74,.026,blued,.012,.018);
    prof([[0,.04],[.012,.07],[.026,.07],[.032,.04]],.012,blued,g).position.z=-.86;box(.003,.016,.004,steel,g,0,.078,-.85);
    prof([[0,.05],[0,.065],[.09,.07],[.09,.05]],.034,blued,g).position.z=-.12;                         // rear sight ladder base
    box(.03,.008,.03,blued,g,0,.061,-.09);
    const bolt=new THREE.Group();bolt.position.set(.02,.04,.12);g.add(bolt);
    tube(.1,.01,steel,bolt,-.02,.0,.02,8);
    const h=cyl(.006,.006,.07,bright,bolt,.03,0,0,6);h.rotation.z=Math.PI/2;mesh(new THREE.SphereGeometry(.013,8,6),bright,bolt,.065,0,0);P.bolt=bolt;
    box(.025,.014,.05,blued,g,0,.008,.02);                                                                  // mag floorplate
    prof([[.06,-.03],[.14,-.03],[.14,-.045],[.07,-.065]],.008,blued,g);box(.006,.03,.008,steel,g,0,-.04,.11);
    box(.052,.12,.012,steel,g,0,-.04,.625);
    cyl(.004,.004,.02,steel,g,0,-.1,.44,5);box(.012,.005,.66,sling,g,0,-.085,-.1);
    anchor('grip',0,-.07,.2);anchor('fore',0,-.02,-.3);muzzle=-.89;eject=anchor('eject',.03,.06,.06);P.sight=.07;break}
  case'breech':{
    prof([[-.3,-.02],[.15,-.03],[.21,-.068],[.6,-.105],[.61,.03],[.2,.017],[-.3,.022]],.05,wood,g);
    tube(.76,.0135,steel,g,0,.032,-.36);box(.042,.052,.15,park,g,0,.03,.08);
    const lev=new THREE.Group();lev.position.set(0,.06,.05);g.add(lev);box(.034,.022,.095,steel,lev,0,0,0);box(.012,.02,.02,steel,lev,.02,.01,-.03);P.lever=lev;
    const ham=box(.012,.03,.014,steel,g,.022,.05,.13);ham.rotation.x=-.3;
    prof([[0,.045],[.01,.076],[.022,.076],[.03,.045]],.012,steel,g).position.z=-.73;
    for(const z of[-.3,-.55])ring(z,.024,brass,.012,.022);
    prof([[.06,-.03],[.14,-.03],[.14,-.045],[.07,-.06]],.008,brass,g);box(.054,.11,.012,brass,g,0,-.035,.61);
    anchor('grip',0,-.07,.19);anchor('fore',0,-.02,-.28);muzzle=-.74;P.sight=.075;break}
  case'musket':{
    prof([[-.97,-.01],[.15,-.025],[.22,-.072],[.62,-.125],[.63,.035],[.2,.017],[-.97,.013]],.054,wood,g);
    tube(1.22,.0145,steel,g,0,.03,-.51,12);tube(.06,.017,steel,g,0,.03,.07,10);                           // barrel and breech
    box(.012,.05,.17,steel,g,.03,.02,.07);                                                                   // lock plate
    const pan=box(.022,.01,.025,steel,g,.035,.04,.02);const frizzen=box(.008,.035,.018,steel,g,.04,.06,.02);frizzen.rotation.x=.15;
    const cock=new THREE.Group();cock.position.set(.035,.05,.11);g.add(cock);
    const ca=box(.01,.05,.015,steel,cock,0,.02,0);ca.rotation.x=-.4;box(.012,.012,.02,steel,cock,0,.045,-.015);box(.01,.008,.012,A.mat(0x3a3a3a),cock,0,.05,-.022);P.cock=cock;
    const rod=new THREE.Group();g.add(rod);tube(1,.0045,steel,rod,0,-.012,-.52,5);mesh(new THREE.SphereGeometry(.007,6,4),steel,rod,0,-.012,-1.02);P.rod=rod;
    for(const z of[-.35,-.7])ring(z,.023,brass,.01,.025);ring(-.93,.022,brass,.01,.04);
    box(.01,.012,.01,brass,g,0,.05,-1.08);
    prof([[.06,-.03],[.15,-.03],[.15,-.045],[.07,-.07]],.008,brass,g);box(.006,.03,.008,steel,g,0,-.04,.11);
    box(.056,.13,.014,brass,g,0,-.04,.625);box(.04,.03,.06,brass,g,0,.0,.35);                                 // butt plate, side plate
    cyl(.004,.004,.02,steel,g,0,-.1,.43,5);box(.014,.005,.9,A.mat(0xd8d0bc,{map:T.fabric}),g,0,-.07,-.2);
    anchor('grip',0,-.08,.19);anchor('fore',0,-.02,-.35);muzzle=-1.12;P.sight=.05;break}
  case'xbow':{
    prof([[-.45,-.01],[.15,-.03],[.4,-.065],[.42,.03],[-.45,.022]],.05,wood,g);
    box(.06,.02,.08,steel,g,0,.035,-.43);                                                                     // prod bridle
    const prod=new THREE.Group();prod.position.set(0,.03,-.42);g.add(prod);
    for(const s of[-1,1]){const l=box(.33,.022,.032,steel,prod,s*.165,0,.03);l.rotation.y=s*.25;cyl(.006,.006,.03,steel,prod,s*.32,0,.07,6)}
    const sti=new THREE.Group();g.add(sti);const st=new THREE.Mesh(new THREE.TorusGeometry(.06,.006,5,12,Math.PI),steel);st.position.set(0,.03,-.48);st.rotation.x=Math.PI/2;st.rotation.z=Math.PI;sti.add(st);
    const str=box(.62,.004,.004,bone,g,0,.035,-.2);P.string=str;
    const nut=cyl(.018,.018,.03,bone,g,0,.04,-.12,10);nut.rotation.z=Math.PI/2;
    const q=new THREE.Group();g.add(q);tube(.34,.007,dwood,q,0,.045,-.36,6);mesh(new THREE.ConeGeometry(.012,.04,4),steel,q,0,.045,-.55).rotation.x=-Math.PI/2;P.arrow=q;
    box(.012,.03,.16,steel,g,0,-.04,.15);
    anchor('grip',0,-.06,.15);anchor('fore',0,-.02,-.2);muzzle=-.55;P.sight=.06;break}
  case'bow':{
    const pts=[];for(let i=0;i<=24;i++){const t=i/24*2-1,y=t*.62,z=-(.13*(1-t*t))+(Math.abs(t)>.8?(Math.abs(t)-.8)*.25:0);pts.push(new THREE.Vector3(0,y,z))}
    const cv=new THREE.CatmullRomCurve3(pts),tg=new THREE.TubeGeometry(cv,28,.011,6,false);
    const pos=tg.attributes.position;for(let i=0;i<pos.count;i++){const y=pos.getY(i),k=1+.45*(1-Math.min(1,Math.abs(y)/.62))**2;pos.setX(i,pos.getX(i)*k*.9);pos.setZ(i,(pos.getZ(i)-cv.getPoint(.5).z)*1+cv.getPoint(.5).z)}
    tg.computeVertexNormals();mesh(tg,A.mat(0x4a2e1a,{map:T.wood,r:.5}),g);
    box(.03,.12,.035,A.mat(0x2c1e14,{r:.9}),g,0,0,-.13);for(let i=0;i<5;i++)box(.032,.006,.037,A.mat(0x1a120c),g,0,-.05+i*.025,-.13);
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute([0,.62,-.03,0,0,0,0,-.62,-.03],3));
    const string=new THREE.Line(sg,new THREE.LineBasicMaterial({color:0xdddddd}));g.add(string);P.string=string;
    const ar=new THREE.Group();g.add(ar);tube(.78,.006,A.mat(0x8a6a40,{map:T.wood}),ar,0,0,-.39,6);
    for(let i=0;i<3;i++){const f=box(.002,.022,.08,A.mat(i?0xd8d0c0:0x9a2a20,{side:THREE.DoubleSide}),ar,0,0,-.05);f.rotation.z=i*Math.PI*2/3}
    box(.012,.012,.008,A.mat(0xd8d0c0),ar,0,0,0);mesh(new THREE.ConeGeometry(.013,.06,4),steel,ar,0,0,-.8).rotation.x=-Math.PI/2;P.arrow=ar;
    anchor('grip',0,0,-.13);anchor('fore',0,0,0);muzzle=-.8;P.sight=0;break}
  case'sword':case'bayonet':case'knife':case'spear':{
    const len=lod.len||.6,bl=new THREE.Shape(),w=type==='knife'?.016:type==='sword'?.024:.011;
    bl.moveTo(-w,0);bl.lineTo(-w*.92,len*.7);bl.quadraticCurveTo(-w*.8,len*.9,0,len);bl.quadraticCurveTo(w*.8,len*.9,w*.92,len*.7);bl.lineTo(w,0);
    const bg=new THREE.ExtrudeGeometry(bl,{depth:.003,bevelEnabled:true,bevelThickness:.0025,bevelSize:.006,bevelSegments:2,curveSegments:6});bg.translate(0,0,-.0015);bg.rotateX(-Math.PI/2);
    mesh(bg,bright,g,0,0,-.02);
    if(type==='sword'){box(.006,.0075,len*.7,A.mat(0x8a8e94,{m:.9,r:.3}),g,0,0,-.02-len*.38)}                 // fuller
    if(type!=='bayonet'){
      const gd=box(type==='knife'?.06:.15,.018,.026,type==='sword'?brass:steel,g,0,0,0);
      if(type==='sword')for(const s of[-1,1])mesh(new THREE.SphereGeometry(.013,8,6),brass,g,s*.075,0,0);
      const grip=tube(.12,.016,leatherW,g,0,0,.07,10);for(let i=0;i<6;i++)ring(.02+i*.02,.0175,A.mat(0x2a1e14,{r:1}),0,.006);
      mesh(new THREE.SphereGeometry(.024,10,8),type==='sword'?brass:steel,g,0,0,.145)}
    else{tube(.08,.013,steel,g,0,0,.04,8);ring(.0,.017,steel,0,.012)}
    anchor('grip',0,0,.07);anchor('fore',0,0,.07);muzzle=-len;P.sight=0;break}
  case'spearlong':{tube(2.4,.016,wood,g,0,0,-.7,7);const hd=new THREE.Shape();hd.moveTo(-.035,0);hd.quadraticCurveTo(-.04,.12,0,.26);hd.quadraticCurveTo(.04,.12,.035,0);
    const hg=new THREE.ExtrudeGeometry(hd,{depth:.006,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1});hg.rotateX(-Math.PI/2);mesh(hg,steel,g,0,0,-1.9);
    tube(.08,.02,steel,g,0,0,-1.86,8);tube(.08,.02,bronze2(),g,0,0,.48,8);
    anchor('grip',0,0,.2);anchor('fore',0,0,-.4);muzzle=-2.16;break}
  case'javelin':{tube(1.7,.012,wood,g,0,0,-.5,6);tube(.45,.006,steel,g,0,0,-1.5,5);mesh(new THREE.ConeGeometry(.012,.06,4),steel,g,0,0,-1.75).rotation.x=-Math.PI/2;
    for(let i=0;i<4;i++)ring(-.1+i*.02,.014,leatherW,0,.012);anchor('grip',0,0,0);anchor('fore',0,0,-.3);muzzle=-1.78;break}
  case'mg':{
    prof([[-.05,-.04],[.32,-.04],[.32,.065],[-.05,.065]],.072,blued,g);
    const jk=tube(.5,.032,park,g,0,.02,-.31,12);for(let i=0;i<10;i++)for(const s of[-1,1])box(.004,.016,.026,A.mat(0x0c0c0c),g,s*.031,.02,-.12-i*.04);  // cooling jacket with slots
    tube(.25,.012,steel,g,0,.02,-.7);tube(.07,.02,park,g,0,.02,-.84,8);
    box(.075,.02,.2,blued,g,0,.075,.12);                                                                       // top cover
    prof([[0,.065],[.01,.1],[.03,.1],[.035,.065]],.012,blued,g).position.z=-.53;
    prof([[.32,-.03],[.6,-.075],[.6,.055],[.32,.05]],.052,wood,g);
    prof([[.18,-.04],[.22,-.04],[.25,-.15],[.21,-.16]],.036,wood,g);
    const bx=box(.09,.11,.16,A.mat(0x4a4a30,{r:.7}),g,.09,-.04,.0);box(.092,.012,.162,A.mat(0x3a3a24),g,.09,.02,.0);
    for(let i=0;i<7;i++){const c=tube(.03,.006,brass,g,.05-i*.012,.03,.05,5);c.rotation.z=Math.PI/2;c.rotation.x=0;c.rotation.set(0,Math.PI/2,0);c.position.set(.06-i*.014,.035-i*.004,.05)}
    for(const s of[-1,1]){const l=cyl(.006,.006,.35,steel,g,s*.06,-.14,-.5,5);l.rotation.z=s*.35;box(.02,.01,.03,steel,g,s*.12,-.3,-.5)}
    box(.012,.005,.7,sling,g,-.04,-.05,.0);
    anchor('grip',0,-.09,.21);anchor('fore',0,.0,.05);muzzle=-.88;break}
  }
  // shared detail: bore and crown at the muzzle, sling swivels, screws
  const FIRE={ar:[.03,.0095,.0055],semi:[.035,.012,.0058],bolt:[.032,.0115,.0058],breech:[.032,.0135,.0066],musket:[.03,.0145,.0085],mg:[.02,.014,.006]}[type];
  if(FIRE){const [by,r,b]=FIRE,bore=new THREE.Mesh(new THREE.CircleGeometry(b,14),A.mat(0x050505,{r:1}));bore.rotation.y=Math.PI;bore.position.set(0,by,muzzle-.0015);g.add(bore);
    const crown=new THREE.Mesh(new THREE.TorusGeometry((r+b)/2,(r-b)/2*.9,5,16),bright);crown.position.set(0,by,muzzle);g.add(crown);
    for(const z of[muzzle+.25,.42]){const sw=new THREE.Mesh(new THREE.TorusGeometry(.011,.0025,5,10),steel);sw.rotation.y=Math.PI/2;sw.position.set(0,z>0?-.075:by-.03,z);g.add(sw)}
    if(type!=='ar'&&type!=='mg'){for(const z of[.02,.14])screw(.027,-.005,z);screw(-.027,-.005,.08,steel)}}
  if(type==='ar'&&P.mag){for(const sd of[-1,1])for(let i=0;i<3;i++){const rb=box(.003,.12,.006,park,P.mag,sd*.0135,-.1,.02+i*.022);rb.rotation.x=-.12}
    for(const sd of[-1,1]){const w=box(.004,.05,.03,blued,g,sd*.016,.105,-.47)}box(.03,.006,.03,blued,g,0,.08,-.47);
    tube(.1,.012,blued,g,0,-.012,-.47,8)}
  if(type==='bolt'||type==='semi'){tube(.5,.0035,steel,g,0,-.012,-.58,5);mesh(new THREE.SphereGeometry(.005,6,4),steel,g,0,-.012,muzzle+.06)}
  if(type==='bolt'){const leaf=box(.022,.035,.004,blued,g,0,.07,-.1);leaf.rotation.x=-.9;box(.004,.004,.03,steel,g,.025,.055,.1)}
  if(type==='musket'){for(const z of[.03,.12])screw(.035,.01,z);const spr=box(.006,.02,.05,steel,g,.036,.035,-.02);spr.rotation.x=.2;box(.004,.008,.03,brass,g,0,-.07,.3)}
  anchor('muzzle',0,type==='bow'?0:.03,muzzle);if(eject)P.eject=eject;
  g.userData.P=P;return g;
};
function bronze2(){return A.mat(0xa8803a,{m:.9,r:.35})}
/* ---------- soldiers ---------- */
const SKIN=[0xe8bfa0,0xd29c78,0xb07a55,0x8a5a3a,0x5e3b26,0xc9956c];
const HAIR=[0x2a1d14,0x4a3020,0x6a4a2a,0x1a1612,0x8a6a3a,0x3a2a1c];
const lathe=(pts,m,p,x=0,y=0,z=0,seg=12)=>mesh(new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(Math.max(r,.0001),h)),seg),m,p,x,y,z);
const sph=(r,m,p,x,y,z,sx=1,sy=1,sz=1,w=10,h=8)=>{const o=mesh(new THREE.SphereGeometry(r,w,h),m,p,x,y,z);o.scale.set(sx,sy,sz);return o};
A.lathe=lathe;
A.soldier=function(o){
  // o: {uni, leg, kit, helm, team, weapon, melee, shield, rank}
  const T=A.tex,root=new THREE.Group(),J={},kit=o.kit,si=o.skin!=null?o.skin%SKIN.length:Math.floor(Math.random()*SKIN.length);
  const skin=A.mat(SKIN[si],{r:.5,sk:1,map:T.skin});skin.userData.skin=1;
  const skinD=A.mat(new THREE.Color(SKIN[si]).multiplyScalar(.9).getHex(),{r:.55,sk:1,map:T.skin});skinD.userData.skin=1;
  const hair=A.mat(HAIR[(si*7+(o.team||0)*3)%HAIR.length],{r:.9});
  const cloth=A.mat(o.uni,{map:T.fabric,r:.95}),clothD=A.mat(new THREE.Color(o.uni).multiplyScalar(.8).getHex(),{map:T.fabric,r:.95}),legm=A.mat(o.leg,{map:T.fabric,r:.95}),
    dark=A.mat(0x2a2620,{r:.8}),leather=A.mat(0x5a3a22,{r:.7}),leatherD=A.mat(0x3a2616,{r:.65}),boot=A.mat(kit==='modern'?(o.team?0x8a7458:0x5a4a36):0x231d18,{r:.6}),sole=A.mat(0x141210,{r:.9}),
    metal=A.mat(0x8a8d90,{m:.85,r:.4}),bronze=A.mat(0xa8803a,{m:.9,r:.35}),brass=A.mat(0xc09a48,{m:.9,r:.3}),
    web=A.mat(kit==='modern'?(o.team?0x9a8a66:0x4a4a36):kit==='ww2'?0x7a7050:0x8a7a52,{map:T.fabric,r:.9}),
    white=A.mat(0xe8e4d8,{map:T.fabric,r:.9}),eyeW=A.mat(0xe8e2d6,{r:.4}),eyeD=A.mat(0x1a1410,{r:.3}),lip=A.mat(new THREE.Color(SKIN[si]).multiplyScalar(.7).lerp(new THREE.Color(0x8a3a30),.25).getHex(),{r:.45,sk:1,map:T.skin});
  const glove=kit==='modern'?A.mat(o.team?0x6a5a44:0x2a2a26,{r:.8}):kit==='medieval'?leatherD:null;
  const J_=(n,parent,x,y,z)=>{const j=new THREE.Group();j.position.set(x,y,z);parent.add(j);J[n]=j;return j};
  const hips=J_('hips',root,0,.95,0);
  // pelvis and belt
  lathe([[0,-.13],[.12,-.12],[.165,-.05],[.17,.04],[.16,.1],[0,.11]],legm,hips,0,0,0,12).scale.z=.72;
  if(kit!=='ancient'){const b=cyl(.17,.17,.05,kit==='modern'||kit==='ww2'||kit==='ww1'?web:leather,hips,0,.07,0,14);b.scale.z=.74;box(.055,.045,.02,kit==='coat'?brass:metal,hips,0,.07,.13)}
  // legs
  for(const s of['l','r']){const sx=s==='l'?.095:-.095,sd=s==='l'?1:-1;
    const th=J_(s+'th',hips,sx,-.04,0);
    lathe([[0,-.46],[.058,-.45],[.066,-.38],[.078,-.22],[.088,-.1],[.088,-.02],[.06,.03],[0,.04]],legm,th,0,0,0,10);
    if(kit==='ww2'||kit==='modern'){const pk=box(.025,.12,.1,legm,th,sd*.085,-.2,0)}   // thigh cargo pocket
    const kn=J_(s+'kn',th,0,-.44,0);
    sph(.056,legm,kn,0,0,.005);
    const shinM=kit==='coat'?white:kit==='ancient'?skin:legm;
    lathe([[0,-.44],[.044,-.43],[.047,-.34],[.058,-.2],[.06,-.1],[.054,-.02],[0,.02]],shinM,kn,0,0,0,10);
    if(kit==='coat'){cyl(.058,.053,.3,A.mat(0x1a1a1a,{map:T.fabric}),kn,0,-.29,0,10);for(let i=0;i<5;i++)sph(.007,dark,kn,sd*.02,-.17-i*.05,.055)}
    if(kit==='ww1'){for(let i=0;i<6;i++){const r=cyl(.058-i*.002,.056-i*.002,.045,A.mat(0x6a6040,{map:T.fabric,r:1}),kn,0,-.16-i*.042,0,10);r.rotation.z=(i%2?.12:-.12)}}
    if(kit==='ancient'){const g=lathe([[0,-.4],[.052,-.39],[.06,-.28],[.064,-.16],[.058,-.08],[0,-.07]],bronze,kn,0,0,.004,10);g.scale.z=.9}
    if(kit==='modern'){sph(.052,A.mat(0x1c1c1a,{r:.7}),kn,0,-.02,.03,1,.9,.6)}
    // boot or sandal
    const ft=J_(s+'ft',kn,0,-.44,0);
    if(kit==='ancient'){box(.085,.03,.24,skin,ft,0,-.035,.05);sph(.04,skin,ft,0,-.03,.16,1,.6,1);box(.1,.016,.27,leather,ft,0,-.062,.055);for(const z of[0,.08])box(.092,.012,.018,leather,ft,0,-.02,z)}
    else{const tall=kit==='ww2'||kit==='modern'||kit==='medieval'?.16:kit==='ww1'?.05:.09;cyl(.052,.056,tall,boot,ft,0,tall/2-.02,0,10);
      box(.092,.075,.2,boot,ft,0,-.035,.05);sph(.047,boot,ft,0,-.04,.15,1,.75,1.25);box(.1,.022,.27,sole,ft,0,-.075,.055);box(.088,.03,.06,sole,ft,0,-.07,-.05)}}
  // torso
  const spine=J_('spine',hips,0,.08,0);
  const tc=kit==='ancient'?A.mat(o.uni,{map:T.fabric,r:.95}):cloth;
  lathe([[0,-.03],[.152,-.02],[.155,.08],[.165,.2],[.18,.31],[.178,.4],[.158,.46],[.1,.51],[0,.52]],tc,spine,0,0,0,14).scale.z=.64;
  const front=.115;
  if(kit!=='ancient'&&kit!=='medieval'){const col=cyl(.07,.085,.06,kit==='coat'?A.mat(o.team?0xe8e4d8:0xa8322b,{map:T.fabric}):clothD,spine,0,.5,.0,12);col.scale.z=.85}
  if(kit==='ww2'||kit==='modern'){for(const s of[-1,1]){const c=box(.05,.012,.06,clothD,spine,s*.045,.49,.07);c.rotation.set(-.5,s*.5,s*.35)}}
  if(kit==='ww1'||kit==='ww2'||kit==='frock'||kit==='coat'){for(let i=0;i<5;i++)sph(.009,kit==='ww2'?dark:brass,spine,0,.1+i*.085,front+.006);}
  if(kit==='ww1'||kit==='ww2'){for(const s of[-1,1]){box(.075,.08,.014,cloth,spine,s*.075,.36,front-.002);box(.08,.03,.018,clothD,spine,s*.075,.405,front+.002);sph(.006,kit==='ww1'?brass:dark,spine,s*.075,.405,front+.012)}}
  if(kit==='ancient'){const c=lathe([[0,.1],[.17,.11],[.18,.2],[.19,.31],[.18,.42],[.12,.49],[0,.5]],bronze,spine,0,0,0,14);c.scale.z=.7;
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2,st=box(.05,.2,.012,i%2?leather:A.mat(o.team?0xd8ccb0:0x9a2020,{map:T.fabric}),hips,Math.sin(a)*.15,-.14,Math.cos(a)*.115);st.rotation.y=a;st.rotation.x=Math.cos(a)*.12}}
  if(kit==='medieval'){const c=lathe([[0,-.36],[.2,-.34],[.19,-.1],[.175,.1],[.18,.3],[.17,.44],[.12,.5],[0,.51]],cloth,spine,0,0,0,14);c.scale.z=.7;
    const mail=lathe([[0,-.3],[.18,-.28],[.17,-.05],[0,-.04]],A.mat(0x6a6c6e,{m:.7,r:.6,map:T.fabric}),hips,0,0,0,12);mail.scale.z=.8;box(.03,.36,.012,A.mat(o.team?0xd8c070:0x2a3a8a),spine,0,.2,.13)}
  if(kit==='coat'||kit==='frock'){const tails=box(.3,.42,.04,cloth,spine,0,-.2,-.1);tails.rotation.x=.12;
    if(kit==='coat'){for(const s of[-1,1]){const b=box(.045,.66,.012,white,spine,0,.24,.0);b.position.z=.118;b.rotation.z=s*.6;const bb=box(.045,.66,.012,white,spine,0,.24,-.118);bb.rotation.z=s*.6}
      box(.12,.1,.05,A.mat(0x111111,{r:.5}),hips,-.12,.0,-.13);for(const s of[-1,1])sph(.045,A.mat(o.team?0xe8e4d8:0xd8b040),spine,s*.2,.48,0,1,.4,1.2)}
    else{const st=box(.04,.62,.01,leather,spine,0,.24,.118);st.rotation.z=.6;box(.1,.09,.04,leatherD,hips,.1,.02,.13)}}
  if((kit==='ww1'||kit==='ww2')&&!(o.dress&&o.dress.nogear)){
    for(const s of[-1,1]){const st=box(.04,.5,.01,web,spine,s*.07,.22,front+.008);st.rotation.z=s*.12;const sb=box(.04,.5,.01,web,spine,s*.06,.22,-front-.008);sb.rotation.z=-s*.15}
    for(const x of[-.12,-.06,.06,.12]){box(.05,.07,.04,web,hips,x,.06,.135);box(.052,.018,.042,web,hips,x,.095,.137)}
    const cn=cyl(.045,.045,.15,A.mat(kit==='ww2'?0x3a4030:0x5a5a48,{r:.6}),hips,.16,-.04,-.07,10);cn.scale.z=.6;box(.035,.025,.03,dark,hips,.16,.05,-.07);
    box(.07,.22,.03,A.mat(0x4a4434,{r:.8}),hips,-.13,-.08,-.12).rotation.z=.2;box(.11,.08,.02,metal,hips,-.15,-.2,-.13).rotation.z=.2;
    const pk=box(kit==='ww1'?.28:.24,kit==='ww1'?.3:.24,.12,web,spine,0,.3,-.17);if(kit==='ww1'){const roll=cyl(.045,.045,.34,A.mat(0x4a4434,{map:T.fabric}),spine,0,.49,-.16,10);roll.rotation.z=Math.PI/2}
    if(kit==='ww1'){const gm=box(.14,.12,.07,A.mat(0x6a6448,{map:T.fabric}),spine,.0,.22,front+.04)}}
  if(kit==='modern'&&!(o.dress&&o.dress.nogear)){const pc=A.mat(o.team?0x8a7a5a:0x4a5236,{map:T.fabric,r:.9});
    const v=lathe([[0,.06],[.17,.07],[.19,.2],[.2,.32],[.19,.42],[.12,.46],[0,.47]],pc,spine,0,0,0,10);v.scale.z=.82;
    for(const x of[-.09,-.03,.03,.09]){box(.052,.11,.045,web,spine,x,.17,.175);box(.054,.02,.047,web,spine,x,.23,.177)}
    box(.14,.09,.04,web,spine,0,.33,.172);const rd=box(.06,.14,.05,A.mat(0x222420,{r:.6}),spine,-.13,.33,-.12);cyl(.006,.006,.3,dark,spine,-.15,.52,-.13,5);
    box(.22,.3,.08,web,spine,0,.29,-.2);for(const s of[-1,1])box(.05,.08,.02,web,spine,s*.17,.37,.05)}
  // neck and head
  const neck=J_('neck',spine,0,.47,0);lathe([[0,-.02],[.058,-.01],[.052,.06],[.05,.12],[0,.13]],skin,neck,0,0,0,10);
  const head=J_('head',neck,0,.09,0);
  sph(.104,skin,head,0,.105,-.005,.9,1.08,1.02,16,12);                                  // cranium
  sph(.072,skin,head,0,.045,.03,.95,.8,1,12,8);                                          // jaw
  sph(.03,skin,head,0,.02,.075,1.2,.8,.9,8,6);                                           // chin
  const nose=mesh(new THREE.ConeGeometry(.018,.05,4),skin,head,0,.085,.105);nose.rotation.x=Math.PI/2.4;nose.rotation.y=Math.PI/4;
  sph(.012,skinD,head,0,.062,.112,1.1,.7,.8,6,4);
  for(const s of[-1,1]){sph(.016,skinD,head,s*.035,.1,.084,1.3,.8,.5,8,6);sph(.0095,eyeW,head,s*.035,.099,.089,1.3,.62,.55,8,6);sph(.005,eyeD,head,s*.035,.099,.0945,1,1,.45,6,4);sph(.0125,skin,head,s*.035,.106,.088,1.35,.42,.8,8,4);sph(.011,skinD,head,s*.035,.091,.088,1.3,.3,.7,8,4);
    box(.04,.01,.016,hair,head,s*.037,.122,.093).rotation.z=-s*.12;
    sph(.024,skin,head,s*.097,.09,-.01,.32,.95,.65,8,6);
    sph(.03,skin,head,s*.052,.078,.068,1,.62,.6,8,6)}
  box(.04,.008,.012,lip,head,0,.045,.098);box(.032,.006,.01,lip,head,0,.036,.095);
  if(kit!=='modern'&&(si+(o.team||0))%3===0&&kit!=='ancient')sph(.07,A.mat(new THREE.Color(SKIN[si]).multiplyScalar(.82).getHex(),{r:.85}),head,0,.04,.035,.98,.78,1.02,10,6);  // stubble
  {const fh=(si*5+(o.team||0)*7+Math.floor((o.uni||0)%13))%10;
    if((kit==='coat'||kit==='frock'||kit==='ww1')&&fh<4){for(const s of[-1,1]){const m=sph(.016,hair,head,s*.016,.054,.096,1.4,.45,.6,8,4);m.rotation.z=s*.25}}
    if((kit==='ancient'||kit==='medieval')&&fh<6){sph(.068,hair,head,0,.035,.04,1,.82,1.04,12,8);sph(.026,hair,head,0,.012,.082,1.1,1,.9,8,6);box(.03,.008,.012,lip,head,0,.043,.1)}}
  { const hg=new THREE.SphereGeometry(.11,16,10,0,Math.PI*2,0,Math.PI*.55);const hm=mesh(hg,hair,head,0,.112,-.012);hm.scale.set(.93,1.04,1.04);hm.rotation.x=-.25}
  head.children.forEach(c=>c.userData.face=1);   // the face and hair (a blocky look swaps these for its own)
  A.helmet(o.helm,head,o);
  // arms
  for(const s of['l','r']){const sx=s==='l'?.21:-.21,sd=s==='l'?1:-1;
    const sh=J_(s+'sh',spine,sx,.42,0);
    sph(.058,kit==='ancient'?bronze:kit==='modern'?A.mat(o.team?0x8a7a5a:0x4a5236,{map:T.fabric}):cloth,sh,sd*.006,-.02,0,1,1.12,1.02);
    const armM=kit==='ancient'?skin:cloth;
    lathe([[0,-.31],[.042,-.3],[.046,-.22],[.054,-.12],[.058,-.03],[0,.02]],armM,sh,0,0,0,10);
    if(kit==='coat'||kit==='ww1'||kit==='frock')sph(.012,brass,sh,sd*.02,.02,.05);
    const el=J_(s+'el',sh,0,-.3,0);sph(.042,armM,el,0,0,0,1,1,1,8,6);
    const rolled=kit==='modern'&&(si+(o.team||0))%2===0,fa=kit==='ancient'||rolled?skin:cloth;if(rolled)cyl(.05,.05,.06,clothD,el,0,.02,0,10);lathe([[0,-.28],[.032,-.27],[.036,-.2],[.046,-.09],[.044,-.01],[0,.02]],fa,el,0,0,0,10);
    if(kit!=='ancient'&&kit!=='modern'){cyl(.037,.034,.04,kit==='coat'?A.mat(o.team?0xe8e4d8:0xa8322b,{map:T.fabric}):clothD,el,0,-.25,0,10)}
    if(kit==='ancient'||kit==='medieval')cyl(.04,.036,.1,leather,el,0,-.21,0,10);
    if(kit==='modern')sph(.045,A.mat(0x1c1c1a,{r:.7}),el,0,-.01,-.02,1,.9,.7);
    const hand=J_(s+'hd',el,0,-.29,0),hm=glove||skin;
    sph(.042,hm,hand,0,-.045,.004,.85,1.15,.55,10,8);sph(.034,hm,hand,0,-.085,.022,.95,.75,.85,10,6);
    const th=sph(.014,hm,hand,sd*.032,-.045,.02,1,1.9,1,6,6);th.rotation.z=sd*.5;hand.children.forEach(c=>c.userData.hand=1)}
  // position-specific dress over the base uniform
  {const X=o.dress||{},xs=X.x||[],has=k=>xs.includes(k),Lm=(c,r=.92)=>A.mat(c,{map:T.fabric,r}),neckJ=J.neck,headJ=J.head;
    if(has('harness')){const hm=A.mat(0x3a3a30,{r:.8});for(const s of[-1,1]){const b=box(.035,.5,.012,hm,spine,s*.07,.24,front+.03);b.rotation.z=s*.1;box(.035,.5,.012,hm,spine,s*.07,.24,-front-.03)}box(.3,.035,.012,hm,spine,0,.32,front+.034);for(const s of[-1,1]){const l=box(.03,.22,.012,hm,hips,s*.07,-.08,.105);l.rotation.z=s*.5}box(.05,.05,.015,A.mat(0x9a9a92,{m:.8,r:.3}),spine,0,.1,front+.04)}
    if(has('survest')){const vm=Lm(0x5a5e44);const v=lathe([[0,.06],[.168,.07],[.178,.2],[.182,.33],[.17,.43],[0,.44]],vm,spine,0,0,0,12);v.scale.z=.76;for(const x of[-.08,.08]){box(.06,.08,.03,vm,spine,x,.22,.135);box(.062,.02,.032,vm,spine,x,.265,.136)}box(.03,.06,.03,A.mat(0xd04020),spine,-.12,.36,.11)}
    if(has('gsuit')){const gm=Lm(0x4e5240);for(const s of['l','r']){const t=J[s+'th'];if(t)lathe([[0,-.42],[.074,-.41],[.084,-.25],[.094,-.1],[.094,-.02],[0,-.01]],gm,t,0,0,0,10)}const gb=cyl(.166,.166,.13,gm,hips,0,.0,0,14);gb.scale.z=.78}
    if(has('lifevest')){const lv=Lm(X.vc||0xc8a830,.95);const v=lathe([[0,.06],[.19,.07],[.205,.16],[.21,.28],[.2,.38],[.15,.46],[.08,.5],[0,.5]],lv,spine,0,0,0,14);v.scale.z=.84;for(const y of[.14,.28,.4]){const b=cyl(.212,.212,.014,A.mat(0x3a3428),spine,0,y,0,14);b.scale.z=.85}}
    if(has('flak')){const fm=Lm(X.vc||0x4a5034,.9);const v=lathe([[0,.02],[.185,.03],[.196,.14],[.2,.3],[.194,.4],[.13,.47],[0,.47]],fm,spine,0,0,0,12);v.scale.z=.82;for(let i=0;i<6;i++){const r=cyl(.201,.201,.009,A.mat(new THREE.Color(X.vc||0x4a5034).multiplyScalar(.7).getHex()),spine,0,.06+i*.06,0,12);r.scale.z=.83}
      box(.016,.36,.01,A.mat(0x2a2a24),spine,0,.24,.168)}
    if(has('smock')){const sm=Lm(o.uni,.95);const v=lathe([[0,-.24],[.19,-.22],[.182,-.05],[.172,.1],[0,.11]],sm,spine,0,0,0,14);v.scale.z=.72;for(const s of[-1,1])box(.07,.08,.02,sm,spine,s*.08,.15,front+.012)}
    if(has('gambeson')){const gb=Lm(o.uni,1);const v=lathe([[0,-.36],[.205,-.34],[.2,-.1],[.19,.1],[.195,.3],[.18,.44],[.12,.5],[0,.51]],gb,spine,0,0,0,16);v.scale.z=.74;const dk=A.mat(new THREE.Color(o.uni).multiplyScalar(.72).getHex(),{map:T.fabric});for(let i=0;i<12;i++){const r=cyl(.208,.208,.006,dk,spine,0,-.3+i*.065,0,16);r.scale.z=.75}}
    if(has('fringe')){const fm=Lm(o.uni);const cape=lathe([[.1,.5],[.19,.45],[.235,.33],[.236,.3],[0,.3]],fm,spine,0,0,0,14);cape.scale.z=.76;for(let i=0;i<28;i++){const a=i/28*Math.PI*2,f=box(.012,.075,.004,fm,spine,Math.sin(a)*.238,.265,Math.cos(a)*.181);f.rotation.y=a}
      const hn=mesh(new THREE.ConeGeometry(.035,.2,8),A.mat(0xe0d0a0,{r:.4}),hips,.17,.02,.06);hn.rotation.z=1.2;box(.012,.5,.01,leather,spine,0,.22,front+.015).rotation.z=-.62}
    if(has('bandolier')){const br=A.mat(0xb8903a,{m:.8,r:.3}),bl=A.mat(0x5a4a30,{r:.8});for(const s of(X.both?[-1,1]:[1])){const g=new THREE.Group();g.position.set(0,.24,0);g.rotation.z=s*.62;spine.add(g);box(.05,.62,.02,bl,g,0,0,.128);box(.05,.62,.02,bl,g,0,0,-.128);for(let i=0;i<16;i++){const c=cyl(.007,.007,.04,br,g,0,-.26+i*.034,.15,5);c.rotation.x=Math.PI/2}}}
    if(has('ghillie')){const pal=X.gc||[0x4a5a2a,0x5a5a34,0x6a5a3a,0x3a4a24,0x7a6a44];let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
      for(let i=0;i<120;i++){const pr=i<62?spine:i<92?headJ:hips;const a=rn()*Math.PI*2,m=A.mat(pal[i%pal.length],{r:1,side:THREE.DoubleSide,map:T.fabric});const f=box(.035+rn()*.03,.12+rn()*.12,.004,m,pr,0,0,0);
        if(pr===spine)f.position.set(Math.sin(a)*.19,.12+rn()*.38,Math.cos(a)*.15);else if(pr===headJ)f.position.set(Math.sin(a)*.13,.1+rn()*.16,Math.cos(a)*.12-(Math.cos(a)>.5?.09:0));else f.position.set(Math.sin(a)*.18,-.12-rn()*.12,Math.cos(a)*.13);f.rotation.set((rn()-.5)*.7,a,(rn()-.5)*.7)}
      for(const s of['l','r']){const sh=J[s+'sh'];if(!sh)continue;for(let i=0;i<12;i++){const a=rn()*Math.PI*2,f=box(.03,.12,.004,A.mat(pal[i%pal.length],{r:1,side:THREE.DoubleSide}),sh,Math.sin(a)*.07,-.04-rn()*.22,Math.cos(a)*.06);f.rotation.y=a}}}
    if(has('trim')){const tm=A.mat(X.tc||0xa02020,{map:T.fabric});for(const s of['l','r']){const t=J[s+'th'];if(t)box(.014,.44,.014,tm,t,(s==='l'?1:-1)*.086,-.22,0)}box(.012,.44,.01,tm,spine,0,.25,front+.008);const cl=cyl(.088,.088,.022,tm,spine,0,.52,0,12);cl.scale.z=.86}
    if(has('braid')){const bm=A.mat(X.tc||0xe0c060,{m:.5,r:.4});for(let i=0;i<7;i++){box(.18,.012,.01,bm,spine,0,.1+i*.05,front+.012);for(const s of[-1,1])sph(.008,bm,spine,s*.095,.1+i*.05,front+.016)}
      const pel=lathe([[0,-.12],[.17,-.1],[.19,.1],[.18,.3],[0,.32]],Lm(X.pc||0x26355e),J.lsh||spine,.06,-.06,-.07,10);pel.scale.set(.75,1,.55);const fur=cyl(.12,.12,.04,A.mat(0x1a1612,{r:1}),J.lsh||spine,.06,-.18,-.07,10);fur.scale.z=.6}
    if(has('cuirass')){const st=A.mat(0xb8bcc0,{m:.85,r:.3});const c=lathe([[0,.04],[.185,.05],[.195,.2],[.2,.32],[.185,.42],[.12,.47],[0,.48]],st,spine,0,0,0,14);c.scale.z=.8;for(let i=0;i<8;i++)sph(.009,brass,spine,Math.sin(i/8*6.28)*.19,.44,Math.cos(i/8*6.28)*.15)}
    if(has('scale')){const sc=A.mat(0xa8803a,{m:.8,r:.4,map:T.fabric});const c=lathe([[0,-.12],[.19,-.1],[.185,.1],[.195,.3],[.175,.44],[0,.46]],sc,spine,0,0,0,14);c.scale.z=.76;for(let i=0;i<9;i++){const r=cyl(.197,.197,.006,A.mat(0x6a4a20,{m:.6}),spine,0,-.08+i*.06,0,14);r.scale.z=.77}}
    if(has('holster')){const h=box(.05,.15,.045,A.mat(0x4a3220,{r:.7}),spine,.17,.24,.05);h.rotation.z=.3;box(.025,.55,.008,A.mat(0x4a3220,{r:.7}),spine,.03,.25,front+.012).rotation.z=-.55}
    if(has('scarf')){const sf=Lm(X.sc||0xe8e4d8);cyl(.074,.086,.06,sf,neckJ,0,.02,0,12);box(.06,.12,.02,sf,neckJ,.02,-.05,.07).rotation.z=.3}
    if(has('noarmor')){}
  }
  if(o.shield){const sg=new THREE.Group();J.spine.add(sg);sg.position.set(.17,.2,.3);
    if(o.shield==='round'){const sh=cyl(.42,.42,.04,A.mat(o.team?0xd8ccb0:0x8c2a20,{map:T.wood,r:.7}),sg,0,0,0,24);sh.rotation.x=Math.PI/2;const rim=new THREE.Mesh(new THREE.TorusGeometry(.42,.018,6,28),bronze);sg.add(rim);const b=mesh(new THREE.SphereGeometry(.07,10,6,0,Math.PI*2,0,Math.PI/2),bronze,sg,0,0,.02);b.rotation.x=Math.PI/2}
    else if(o.shield==='rect'){const g=new THREE.CylinderGeometry(.75,.75,1.0,16,1,true,-.42,.84);const sh=mesh(g,A.mat(o.team?0xd8ccb0:0x8c2a20,{map:T.wood,r:.7,side:THREE.DoubleSide}),sg,0,-.05,-.72);box(.13,.13,.07,bronze,sg,0,-.05,.04);box(.6,.03,.02,bronze,sg,0,.43,.0);box(.6,.03,.02,bronze,sg,0,-.53,.0)}
    else{const s=new THREE.Shape();s.moveTo(0,.45);s.quadraticCurveTo(.28,.42,.27,.1);s.quadraticCurveTo(.22,-.3,0,-.55);s.quadraticCurveTo(-.22,-.3,-.27,.1);s.quadraticCurveTo(-.28,.42,0,.45);
      const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:1});mesh(g,A.mat(o.team?0x8a2525:0x2f4f8a,{map:T.wood}),sg,0,0,0)}
    J.shield=sg}
  if(o.drum){const d=cyl(.17,.17,.2,A.mat(o.team?0xa8322b:0x26355e,{r:.6}),J.spine,.12,-.05,.18,16);d.rotation.z=Math.PI/2.4;cyl(.175,.175,.03,white,J.spine,.12,-.05,.18,16).rotation.z=Math.PI/2.4}
  // weapon in right hand
  const wt=o.weapon;let wpn=null;
  if(wt){wpn=(o.gun&&A.gunModel&&A.gunModel(o.gun,{rand:1,team:o.team,bay:o.bay}))||A.weapon(wt,{len:o.len||.6});wpn.rotation.y=Math.PI;const holder=new THREE.Group();J.spine.add(holder);holder.add(wpn);J.wpn=holder;J.wpnObj=wpn;
    if(o.bay&&!(wpn.userData.P&&wpn.userData.P.kitSpec&&wpn.userData.P.kitSpec.bay)){const mz=wpn.userData.P.muzzle.position;box(.012,.024,.34,A.mat(0xc9cdd2,{m:.95,r:.2}),wpn,0,-.01,mz.z-.15)}}
  root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false}});
  return{root,J,weapon:wpn};
};
const limb3=(p,a,b,r,m)=>{const A2=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A2),L=d.length();const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,6),m);c.position.copy(A2).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());p.add(c);return c};
A.helmet=function(k,head,o){
  const metal=A.mat(0x7d8084,{m:.85,r:.4}),bronze=A.mat(0xa8803a,{m:.9,r:.35}),felt=A.mat(0x1d1b19,{r:.95}),
    steelG=A.mat(o.hc!=null?o.hc:o.kit==='ww1'?0x5a5a40:o.kit==='ww2'?0x4a4c34:0x5c5a44,{r:.75,m:.2,map:A.tex.fabric}),HC=o.hc!=null?o.hc:0x2a2a2a,cloth=A.mat(HC,{map:A.tex.fabric,r:.95}),PI=Math.PI;
  const dome=(r,m,y,sx=1,sy=1)=>{const h=mesh(new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2),m,head,0,y,0);h.scale.set(sx,sy,1.05);return h};
  switch(k){
  case'crest':{const h=A.lathe([[.115,-.02],[.13,.03],[.14,.12],[.13,.2],[.09,.25],[0,.27]],bronze,head,0,0,-.01,16);h.scale.set(.95,1,1.08);box(.1,.03,.01,A.mat(0x111111),head,0,.11,.142);box(.016,.06,.01,bronze,head,0,.07,.145);}for(const s of[-1,1]){sph(.06,bronze,head,s*.1,.07,.045,.3,1,.8,8,6)}box(.012,.07,.012,bronze,head,0,.29,-.01);
    const cr=cyl(.17,.17,.03,A.mat(o.team?0xd8ccb0:0x9a2020,{r:1,map:A.tex.fabric}),head,0,.27,-.03,20);cr.rotation.z=Math.PI/2;cr.scale.set(.62,1,1);break;
  case'great':{const h=A.lathe([[.128,-.03],[.134,.02],[.138,.12],[.134,.22],[.115,.27],[.06,.29],[0,.295]],metal,head,0,0,0,14);h.scale.z=1.06;
    for(const s of[-1,1])box(.07,.009,.02,felt,head,s*.042,.135,.138);box(.012,.2,.012,metal,head,0,.13,.145);box(.25,.014,.012,metal,head,0,.135,.145);
    for(let i=0;i<4;i++)for(const s of[-1,1])cyl(.004,.004,.01,felt,head,s*.06,.05-i*.018,.137,4).rotation.x=Math.PI/2;break}
  case'cone':{const c=A.lathe([[.133,.12],[.132,.17],[.11,.23],[.06,.3],[.01,.36],[0,.37]],metal,head,0,0,0,14);cyl(.136,.136,.025,metal,head,0,.13,0,14);const ml=A.lathe([[.13,-.03],[.14,.05],[.134,.13]],A.mat(0x6a6c6e,{m:.7,r:.6,map:A.tex.fabric}),head,0,0,-.02,12);ml.scale.z=1.1;box(.02,.08,.02,metal,head,0,.11,.125);break}
  case'cap':{if(o.era>=3){const c=A.lathe([[.128,.14],[.13,.18],[.135,.22],[.12,.245],[0,.25]],cloth,head,0,0,-.01,16);c.scale.z=1.08;const v=box(.17,.008,.075,A.mat(0x1a1a1a,{r:.5}),head,0,.155,.14);v.rotation.x=.22;cyl(.13,.13,.025,A.mat(new THREE.Color(HC).multiplyScalar(.7).getHex(),{map:A.tex.fabric}),head,0,.165,-.01,16).scale.z=1.08}
    else{const c=A.lathe([[.128,.12],[.13,.17],[.12,.22],[.08,.26],[.03,.275],[0,.277]],cloth,head,0,0,-.01,14);c.scale.z=1.05}break}
  case'tanker':{const lm=A.mat(HC,{r:.75,map:A.tex.fabric});const d=A.lathe([[.148,.02],[.15,.07],[.15,.14],[.138,.2],[.1,.245],[.05,.26],[0,.262]],lm,head,0,0,-.01,16);d.scale.z=1.08;for(const x of[-.06,0,.06]){const r=box(.022,.03,.26,lm,head,x,.25-Math.abs(x)*.25,-.01);r.rotation.z=x*1.2}
    for(const s of[-1,1]){const e=cyl(.06,.06,.04,lm,head,s*.148,.08,0,12);e.rotation.z=PI/2}box(.2,.022,.02,A.mat(0x2a2016),head,0,.19,.1);for(const s of[-1,1]){const l=cyl(.028,.028,.02,A.mat(0x6a8090,{r:.05,m:.6}),head,s*.048,.195,.112,10);l.rotation.x=PI/2}break}
  case'cvc':{const cm=A.mat(HC,{r:.6});const d=A.lathe([[.165,.0],[.168,.06],[.165,.14],[.15,.2],[.11,.25],[.05,.268],[0,.27]],cm,head,0,0,-.012,18);d.scale.z=1.1;for(const s of[-1,1]){const e=cyl(.06,.06,.04,A.mat(0x1c1c1a,{r:.6}),head,s*.162,.07,0,14);e.rotation.z=PI/2}
    limb3(head,[.16,.06,.03],[.06,.0,.14],.008,A.mat(0x1a1a1a));sph(.016,A.mat(0x1a1a1a),head,.05,-.0,.145);break}
  case'flyhelm':{const lm=A.mat(HC,{r:.7,map:A.tex.fabric});const d=A.lathe([[.128,.0],[.132,.06],[.13,.14],[.118,.2],[.085,.24],[.04,.255],[0,.256]],lm,head,0,0,-.008,16);d.scale.z=1.08;for(const s of[-1,1]){const f=box(.03,.12,.07,lm,head,s*.122,.04,.0)}
    box(.012,.08,.012,lm,head,0,-.03,.07);box(.22,.024,.02,A.mat(0x2a2016),head,0,.215,.095).rotation.x=-.3;for(const s of[-1,1]){const l=cyl(.03,.03,.025,A.mat(0x8aa0b0,{r:.05,m:.6}),head,s*.05,.222,.103,12);l.rotation.x=PI/2-.3}break}
  case'jethelm':{const jm=A.mat(HC,{r:.35,m:.1});const d=A.lathe([[.158,-.02],[.162,.05],[.162,.13],[.15,.2],[.115,.25],[.06,.272],[0,.275]],jm,head,0,0,-.015,18);d.scale.z=1.1;box(.2,.05,.06,jm,head,0,.23,.11).rotation.x=-.35;
    const vz=A.mesh(new THREE.SphereGeometry(.165,16,8,PI*.15,PI*.7,PI*.22,PI*.16),A.mat(0x1a1c1e,{r:.05,m:.9}),head,0,.02,-.015);const mk=cyl(.04,.055,.1,A.mat(0x3a3e3a,{r:.6}),head,0,.03,.13,10);mk.rotation.x=PI/2+.3;limb3(head,[0,-.02,.17],[.1,-.18,.12],.012,A.mat(0x2a2c2a));break}
  case'boonie':{const bm=A.mat(HC,{map:A.tex.fabric,r:1});const c=A.lathe([[.125,.15],[.128,.2],[.12,.25],[.07,.27],[0,.272]],bm,head,0,0,-.01,14);c.scale.z=1.06;const b=cyl(.22,.215,.012,bm,head,0,.155,-.01,20);b.rotation.x=.06;cyl(.128,.128,.03,bm,head,0,.175,-.01,14);break}
  case'dixie':{const wm=A.mat(HC,{map:A.tex.fabric,r:.9});A.lathe([[.125,.17],[.13,.22],[.11,.255],[0,.262]],wm,head,0,0,-.01,16);const b=cyl(.155,.135,.06,wm,head,0,.2,-.01,18);break}
  case'kettle':{const d=A.lathe([[.24,.1],[.2,.13],[.15,.155],[.14,.2],[.12,.25],[.07,.28],[0,.29]],metal,head,0,0,-.01,18);break}
  case'jingasa':{const j=mesh(new THREE.ConeGeometry(.24,.09,20),A.mat(HC,{r:.35,m:.2}),head,0,.24,-.01);box(.006,.16,.006,A.mat(0x2a2016),head,.1,.08,.05).rotation.z=-.4;box(.006,.16,.006,A.mat(0x2a2016),head,-.1,.08,.05).rotation.z=.4;break}
  case'busby':{cyl(.125,.13,.22,A.mat(0x1a1612,{r:1,map:A.tex.fabric}),head,0,.27,-.01,14);const bag=box(.05,.16,.12,A.mat(HC,{map:A.tex.fabric}),head,.1,.32,-.04);bag.rotation.z=-.5;box(.02,.12,.02,A.mat(0xe8e4d8),head,-.06,.45,.06);break}
  case'dragoon':{const b=A.mat(0xc8a040,{m:.85,r:.3});const d=A.lathe([[.15,.12],[.145,.17],[.13,.23],[.09,.27],[0,.28]],b,head,0,0,-.01,16);d.scale.z=1.1;box(.025,.1,.28,b,head,0,.3,-.02);const mane=box(.03,.32,.05,A.mat(0x111111,{r:1}),head,0,.2,-.17);mane.rotation.x=.25;box(.2,.012,.08,A.mat(0x1a1a1a),head,0,.13,.12);break}
  case'roundhat':cyl(.2,.2,.012,A.mat(HC,{r:.9}),head,0,.17,0,18);cyl(.115,.125,.11,A.mat(HC,{r:.9}),head,0,.225,0,14);cyl(.127,.127,.022,A.mat(0x111111),head,0,.19,0,14);break;
  case'turban':{for(let i=0;i<5;i++){const t=new THREE.TorusGeometry(.12-i*.013,.035,8,18);const m=mesh(t,cloth,head,0,.17+i*.028,-.01);m.rotation.x=PI/2+(i%2?.12:-.1);m.scale.set(1,1.1,1)}sph(.09,cloth,head,0,.27,-.01,1,.5,1);break}
  case'nasal':{const c=A.lathe([[.133,.12],[.132,.17],[.11,.23],[.06,.3],[.01,.35],[0,.355]],metal,head,0,0,0,14);cyl(.136,.136,.025,metal,head,0,.13,0,14);box(.022,.12,.012,metal,head,0,.07,.135).rotation.x=-.08;
    const ml=A.lathe([[.13,-.03],[.14,.05],[.134,.13]],A.mat(0x6a6c6e,{m:.7,r:.6,map:A.tex.fabric}),head,0,0,-.02,12);ml.scale.z=1.1;break}
  case'kabuto':{const k=A.lathe([[.14,.14],[.142,.18],[.13,.23],[.09,.27],[.03,.285],[0,.287]],A.mat(HC,{r:.35,m:.4}),head,0,0,-.01,18);k.scale.z=1.05;
    for(let i=0;i<4;i++){const l=A.lathe([[.15+i*.025,.14-i*.035],[.165+i*.025,.11-i*.035]],A.mat(HC,{r:.4,m:.3}),head,0,0,-.02,18,PI*.75,PI*1.5)}
    for(const sd of[-1,1]){const f=box(.06,.07,.01,A.mat(HC,{r:.35,m:.4}),head,sd*.15,.16,.08);f.rotation.y=sd*.9}const kw=box(.12,.05,.006,A.mat(0xb08a3a,{m:.9,r:.3}),head,0,.27,.11);kw.rotation.x=-.4;break}
  case'fez':{cyl(.095,.115,.15,A.mat(HC,{map:A.tex.fabric,r:.9}),head,0,.24,-.01,14);const tz=box(.01,.1,.01,A.mat(0x111111),head,-.05,.27,-.09);tz.rotation.z=.4;break}
  case'pith':{const ph=A.mat(HC,{map:A.tex.fabric,r:.85});const h=A.lathe([[.2,.1],[.17,.12],[.14,.15],[.137,.2],[.12,.25],[.08,.285],[.02,.3],[0,.3]],ph,head,0,0,-.01,20);h.scale.set(.9,1,1.25);sph(.02,A.mat(0xb08a3a,{m:.8,r:.3}),head,0,.305,-.01);cyl(.142,.142,.02,new THREE.Color(HC).getHex()===0xf0ece0?ph:A.mat(0x3a3028,{r:.9}),head,0,.155,-.01,18).scale.z=1.15;break}
  case'slouch':{const fm=A.mat(HC,{map:A.tex.fabric,r:1});const b=cyl(.24,.25,.012,fm,head,0,.17,0,22);b.rotation.x=.08;b.rotation.z=-.06;const c=A.lathe([[.12,.17],[.125,.22],[.11,.27],[.05,.29],[0,.27]],fm,head,0,0,0,14);c.scale.z=1.1;cyl(.124,.124,.03,A.mat(0x2a2620,{r:.9}),head,0,.19,0,14);break}
  case'adrian':{const h=A.lathe([[.19,.13],[.16,.15],[.14,.17],[.137,.2],[.12,.24],[.07,.265],[0,.27]],steelG,head,0,0,-.01,18);h.scale.set(.88,1,1.3);box(.02,.035,.22,steelG,head,0,.27,-.01);break}
  case'ssh':{const h=A.lathe([[.158,.05],[.155,.07],[.148,.12],[.142,.17],[.125,.215],[.09,.245],[.045,.258],[0,.262]],steelG,head,0,0,-.01,18);h.scale.z=1.07;cyl(.161,.158,.012,steelG,head,0,.05,-.01,18).scale.z=1.07;break}
  case'japanese':{const h=A.lathe([[.158,.07],[.155,.085],[.145,.13],[.14,.17],[.122,.215],[.085,.245],[.04,.258],[0,.262]],steelG,head,0,0,-.01,18);h.scale.z=1.07;
    for(const sd of[-1,1]){const fl=box(.008,.12,.06,A.mat(0x8a7a4a,{map:A.tex.fabric}),head,sd*.13,.02,-.1);fl.rotation.z=sd*.12}break}
  case'beret':{const b=sph(.15,cloth,head,-.03,.22,-.01,1,.34,1.05);b.rotation.z=.25;cyl(.13,.13,.025,A.mat(0x1a1a1a,{r:.6}),head,0,.19,-.01,16).scale.z=1.06;break}
  case'conical':{const c=mesh(new THREE.ConeGeometry(.3,.16,24,1,true),A.mat(HC,{r:1,side:THREE.DoubleSide}),head,0,.3,0);box(.006,.18,.006,A.mat(0x2a2016),head,.1,.08,.05).rotation.z=-.4;box(.006,.18,.006,A.mat(0x2a2016),head,-.1,.08,.05).rotation.z=.4;break}
  case'ach':{const cm=A.mat(HC,{map:A.tex.fabric,r:.95});const h=A.lathe([[.158,.09],[.156,.1],[.15,.13],[.147,.17],[.135,.21],[.105,.24],[.055,.258],[0,.262]],cm,head,0,0,-.01,18);h.scale.z=1.08;
    box(.06,.05,.02,A.mat(0x1c1c1a,{r:.5,m:.4}),head,0,.2,.15).rotation.x=-.5;for(const sd of[-1,1]){const r=box(.012,.025,.14,A.mat(0x1c1c1a,{r:.5}),head,sd*.148,.15,-.01)}
    box(.04,.02,.012,A.mat(0x3a5a3a,{em:0x103010,ei:.5}),head,0,.21,-.16);for(const sd of[-1,1])box(.012,.1,.012,A.mat(0x1a1a18),head,sd*.12,.03,.03).rotation.z=-sd*.25;break}
  case'hat':cyl(.26,.26,.012,A.mat(0x4a3c2c,{r:1}),head,0,.17,0,16);cyl(.11,.125,.12,A.mat(0x4a3c2c,{r:1}),head,0,.23,0,12);break;
  case'morion':{dome(.135,metal,.14,1,1.2);const b=cyl(.22,.22,.01,metal,head,0,.15,0,16);b.scale.z=.6;box(.012,.09,.22,metal,head,0,.31,0);break}
  case'tricorn':{const t=cyl(.22,.22,.07,felt,head,0,.2,0,3);t.rotation.y=Math.PI/6;cyl(.12,.13,.09,felt,head,0,.22,0,10);break}
  case'shako':cyl(.13,.115,.2,felt,head,0,.27,0,12);box(.2,.012,.08,felt,head,0,.17,.1);mesh(new THREE.SphereGeometry(.03,8,6),A.mat(0xe8e0d0),head,0,.4,.05);break;
  case'kepi':{const k=cyl(.105,.12,.13,A.mat(o.hc!=null?o.hc:o.team?0x76726a:0x2c3858,{map:A.tex.fabric}),head,0,.22,-.01,12);k.rotation.x=-.18;box(.17,.01,.07,felt,head,0,.165,.11);break}
  case'spike':dome(.13,A.mat(0x1a1a1a,{r:.4,m:.3}),.13,1,1.1);mesh(new THREE.ConeGeometry(.02,.09,8),A.mat(0xb08a3a,{m:.9,r:.3}),head,0,.31,0);break;
  case'brodie':{A.lathe([[.205,.155],[.2,.165],[.15,.18],[.13,.2],[.11,.235],[.07,.255],[0,.262]],steelG,head,0,0,0,18);A.lathe([[.21,.152],[.205,.158]],steelG,head,0,0,0,18);cyl(.006,.006,.002,steelG,head,0,.264,0,6);box(.15,.008,.004,A.mat(0x3a3020),head,0,.06,.08).rotation.x=.3;break}
  case'stahl':{const h=A.lathe([[.17,.03],[.165,.045],[.148,.07],[.142,.11],[.14,.16],[.128,.205],[.1,.24],[.055,.258],[0,.262]],steelG,head,0,0,-.01,16);h.scale.z=1.08;
    for(const sd of[-1,1])cyl(.012,.012,.012,steelG,head,sd*.141,.16,0,8).rotation.z=Math.PI/2;break}
  case'm1':{const h=A.lathe([[.158,.085],[.152,.09],[.145,.12],[.142,.16],[.13,.205],[.1,.24],[.055,.258],[0,.263]],steelG,head,0,0,0,18);h.scale.z=1.07;
    const net=A.lathe([[.146,.13],[.143,.16],[.131,.2],[.1,.234],[.03,.25]],A.mat(0x3a3a28,{map:A.tex.fabric,r:1,tr:true,at:.5}),head,0,.004,0,12);net.scale.z=1.07;
    box(.008,.12,.012,A.mat(0x4a3e2a),head,.12,.04,.03).rotation.z=-.3;box(.008,.12,.012,A.mat(0x4a3e2a),head,-.12,.04,.03).rotation.z=.3;break}
  case'pasgt':{const cm=A.mat(o.hc!=null?o.hc:o.team?0xa38f6a:0x55603e,{map:A.tex.fabric,r:.95});const h=A.lathe([[.165,.03],[.16,.045],[.152,.08],[.15,.13],[.14,.18],[.115,.225],[.065,.255],[0,.262]],cm,head,0,0,-.008,18);h.scale.z=1.07;
    const band=cyl(.152,.152,.025,A.mat(0x2a2a22,{r:.9}),head,0,.14,-.008,18);band.scale.z=1.07;box(.04,.02,.012,A.mat(0x3a5a3a,{em:0x103010,ei:.5}),head,0,.2,-.16);
    for(const sd of[-1,1])box(.012,.1,.012,A.mat(0x1a1a18),head,sd*.12,.03,.03).rotation.z=-sd*.25;break}
  }
};
/* ---------- vegetation and props ---------- */
function displace(geo,amt,freq,seed=0){const p=geo.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=A.fbm2(v.x*freq+seed,v.z*freq+v.y*freq*.7-seed,3)-.5;v.multiplyScalar(1+n*amt);p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo}
A.displace=displace;
function vcol(geo,c1,c2,f=1.3){const p=geo.attributes.position,a=[];const A1=lin(c1),A2=lin(c2);for(let i=0;i<p.count;i++){const n=A.fbm2(p.getX(i)*f+3,p.getY(i)*f+p.getZ(i)*f,3);const t=Math.min(1,Math.max(0,(n-.3)*2+(p.getY(i)<0?-.3:.2)));a.push(A1.r+(A2.r-A1.r)*t,A1.g+(A2.g-A1.g)*t,A1.b+(A2.b-A1.b)*t)}geo.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return geo}
A.vcol=vcol;
// shared corners: the ball the crown is shaped from comes with every triangle's corners separate, which shades in facets
function weld(geo){const p=geo.attributes.position,map=new Map(),pos=[],idx=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.round(x*1e4)+','+Math.round(y*1e4)+','+Math.round(z*1e4);
    let j=map.get(k);if(j==null){j=pos.length/3;map.set(k,j);pos.push(x,y,z)}idx.push(j)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// a sprig of leaves, drawn once: dozens of small leaves of slightly different greens on a clear ground
let LEAFT=null,LEAFM=null;
function leafCardTex(){if(LEAFT)return LEAFT;const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');if(!x)return null;x.clearRect(0,0,S,S);
  let sd=91;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  x.strokeStyle='rgba(70,52,30,.9)';x.lineWidth=2;x.beginPath();x.moveTo(S/2,S);x.quadraticCurveTo(S*.45,S*.55,S*.5,S*.12);x.stroke();
  for(let i=0;i<260;i++){const a=r()*6.283,d=Math.sqrt(r())*S*.43,cx=S/2+Math.cos(a)*d,cy=S*.47+Math.sin(a)*d*.95,L=10+r()*12,W=L*(.38+r()*.15),rot=r()*6.283,l=48+r()*34,h=88+r()*26;
    x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=`hsl(${h},${38+r()*20}%,${l}%)`;x.beginPath();x.moveTo(-L/2,0);x.quadraticCurveTo(0,-W,L/2,0);x.quadraticCurveTo(0,W,-L/2,0);x.fill();
    x.strokeStyle='rgba(30,40,20,.25)';x.lineWidth=.8;x.beginPath();x.moveTo(-L/2,0);x.lineTo(L/2,0);x.stroke();x.restore()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return LEAFT=t}
// the dense heart of the crown: deep in shade, matt, no shine
let LEAFC=null;function leafCoreMat(){if(LEAFC)return LEAFC;LEAFC=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:A.tex.leaf,roughness:1,metalness:0,envMapIntensity:.35});return LEAFC}
function leafCardMat(){if(LEAFM)return LEAFM;const t=leafCardTex();LEAFM=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:t,alphaTest:.45,side:THREE.DoubleSide,roughness:.8,metalness:0});LEAFM.userData.card=1;return LEAFM}
// cards scattered over the crown's surface, each facing out and tilted at random; their normals point out from the crown's
// heart, so the light falls on the crown as on one soft mass, bright on the sunny side and dim under it
function leafCards(s,sx,sy,c1,c2,r,n){const pos=[],nor=[],uv=[],col=[],idx=[],A1=lin(c1),A2=lin(c2),v=new THREE.Vector3(),u=new THREE.Vector3(),w=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  for(let i=0;i<n;i++){const th=r()*6.283,ph=Math.acos(1-2*Math.pow(r(),.8)),d=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));
    const c=d.clone().multiply(new THREE.Vector3(sx,sy,sx)).multiplyScalar(s*(.82+r()*.3)),z=s*(.75+r()*.5);
    u.crossVectors(d,Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):up).normalize();w.crossVectors(d,u).normalize();const a=r()*6.283,ca=Math.cos(a),sa=Math.sin(a),ax=u.clone().multiplyScalar(ca).addScaledVector(w,sa),ay=u.clone().multiplyScalar(-sa).addScaledVector(w,ca);
    // tip each card a little off the surface, so they overlap like real sprigs
    ay.addScaledVector(d,.35).normalize();const b=pos.length/3,t=Math.min(1,Math.max(0,.5+d.y*.4+(r()-.5)*.5));
    for(const[k,l]of[[-1,-1],[1,-1],[1,1],[-1,1]]){v.copy(c).addScaledVector(ax,k*z*.5).addScaledVector(ay,l*z*.5);pos.push(v.x,v.y,v.z);const nn=v.clone().normalize().lerp(d,.4).normalize();nor.push(nn.x,nn.y,nn.z);uv.push((k+1)/2,(l+1)/2);
      col.push(A1.r+(A2.r-A1.r)*t,A1.g+(A2.g-A1.g)*t,A1.b+(A2.b-A1.b)*t)}
    idx.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);return g}
// a pine's boughs: sprays of needles on cards round each tier, reaching out and drooping at the tips
let NEEDT=null,NEEDM=null;
function needleMat(){if(NEEDM)return NEEDM;const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');let sd=37;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  if(x){x.clearRect(0,0,S,S);x.lineCap='round';
    for(let b=0;b<5;b++){const y0=S*(.15+b*.17),bend=(r()-.5)*20;x.strokeStyle='rgba(60,44,28,.95)';x.lineWidth=2.2;x.beginPath();x.moveTo(4,S/2);x.quadraticCurveTo(S*.5,y0+bend,S-6,y0+bend*1.5);x.stroke();
      for(let i=0;i<70;i++){const t=r(),px=4+t*(S-10),py=S/2+(y0+bend*1.5-S/2)*t*t+(r()-.5)*8,a=(r()<.5?-1:1)*(.6+r()*.6)+.3,L=8+r()*12;
        x.strokeStyle=`hsl(${100+r()*25},${32+r()*20}%,${40+r()*24}%)`;x.lineWidth=1.5;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*L,py+Math.sin(a)*L);x.stroke()}}}
  NEEDT=new THREE.CanvasTexture(c);NEEDT.encoding=THREE.sRGBEncoding;NEEDT.anisotropy=4;
  NEEDM=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:NEEDT,alphaTest:.4,side:THREE.DoubleSide,roughness:.85,metalness:0});NEEDM.userData.card=1;return NEEDM}
function pineCards(s,ht,c1,c2,r,n){const pos=[],nor=[],uv=[],col=[],idx=[],A1=lin(c1),A2=lin(c2),v=new THREE.Vector3();
  // each spray lies along the slope of its tier, from part way up toward the tip of the bough, and a little beyond the cone
  for(let i=0;i<n;i++){const a=r()*6.283,f=.1+r()*.6,out=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),side=new THREE.Vector3(-out.z,0,out.x);
    const base=out.clone().multiplyScalar(s*f*.95).setY(ht*(.5-f)+.04),dir=out.clone().multiplyScalar(s).setY(-ht*(1.05+r()*.3)).normalize(),L=s*(1-f)*1.05+.35,W=Math.min(L*.6,.5+s*.35),b=pos.length/3,t=Math.min(1,Math.max(0,.3+f*.5+(r()-.5)*.4));
    for(const[k,l]of[[0,-1],[1,-1],[1,1],[0,1]]){v.copy(base).addScaledVector(dir,k*L).addScaledVector(side,l*W*.5);v.y+=(r()-.5)*.08;pos.push(v.x,v.y,v.z);const nn=out.clone().setY(.45).normalize();nor.push(nn.x,nn.y,nn.z);uv.push(k,(l+1)/2);
      col.push(A1.r+(A2.r-A1.r)*t,A1.g+(A2.g-A1.g)*t,A1.b+(A2.b-A1.b)*t)}
    idx.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);return g}
A.leafCards=leafCards;A.weld=weld;
// tree prototypes return groups; caller instances them
A.tree=function(kind,tc,seed){
  const g=new THREE.Group(),bark=A.mat(0x8a6a50,{map:A.tex.bark,r:.95}),leafM=A.mat(0xffffff,{vc:1,r:.85,map:A.tex.leaf,flat:false});
  const r=()=>{seed=(seed*16807+11)%2147483647;return seed/2147483647};
  const trunk=(h,r0,r1,bend=0)=>{const pts=[];for(let i=0;i<=6;i++){const t=i/6;pts.push(new THREE.Vector3(Math.sin(t*2+seed)*bend*t,t*h,Math.cos(t*3)*bend*t*.5))}
    return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,r0,7,false),bark,g)};
  // a crown: a smooth, lumpy mass of foliage (shared corners, so it shades round, not in facets), darker inside, and round it
  // clusters of real leaves on cards that break up the outline and let the sky through, lit as part of the crown's volume
  const cards=true,cardM=cards?leafCardMat():null,coreM=cards?leafCoreMat():leafM;
  const blob=(x,y,z,s,c1,c2,sx=1,sy=1)=>{const geo=displace(weld(new THREE.IcosahedronGeometry(s*(cards?.8:1),3)),.42,.9,r()*20);geo.scale(sx,sy,sx);
    vcol(geo,cards?new THREE.Color(c1).multiplyScalar(.5).getHex():c1,cards?new THREE.Color(c2).multiplyScalar(.6).getHex():c2,1);const m=mesh(geo,coreM,g,x,y,z);
    if(cards){const cg=leafCards(s,sx,sy,c1,c2,r,Math.round(30+s*22));mesh(cg,cardM,g,x,y,z)}return m};
  const leafC=new THREE.Color(tc),lc2=leafC.clone().offsetHSL(.03,.05,.12).getHex(),lc1=leafC.clone().offsetHSL(-.02,0,-.06).getHex();
  if(kind==='broad'||kind==='olive'||kind==='acacia'){
    const h=kind==='broad'?4.5+r()*2:kind==='acacia'?3+r():2.4+r();trunk(h,kind==='broad'?.28:.18,0,.5);
    for(let i=0;i<3;i++){const b=trunk(h*.5,.08,0,1.2);b.rotation.y=i*2.1+r();b.position.y=h*.45;b.rotation.z=.7}
    if(kind==='acacia'){blob(0,h+.4,0,2.4,lc1,lc2,1.4,.35)}
    else{const n=kind==='broad'?6:4,S=kind==='broad'?1.6:1.1;for(let i=0;i<n;i++){const a=i/n*6.28+r(),d=i?S*.9:0;blob(Math.cos(a)*d,h+(i?r()*1.2-.2:.9),Math.sin(a)*d,S*(.8+r()*.4),lc1,lc2)}}
    return{g,h:h+2,rad:kind==='broad'?.35:.25};
  }
  if(kind==='pine'||kind==='snowpine'){
    const h=7+r()*4;trunk(h,.25,0,.2);
    const pc=true;
    for(let i=0;i<6;i++){const t=i/6,s=(1-t)*2.4+.4;const geo=displace(new THREE.ConeGeometry(s*(pc?.82:1),h*.28,10,2,true),.25,1.5,r()*20);vcol(geo,pc?new THREE.Color(lc1).multiplyScalar(.45).getHex():lc1,pc?new THREE.Color(lc2).multiplyScalar(.5).getHex():lc2,1.5);mesh(geo,pc?leafCoreMat():leafM,g,0,h*.25+t*h*.68,0);
      if(pc)mesh(pineCards(s,h*.28,lc1,lc2,r,Math.round(18+s*16)),needleMat(),g,0,h*.25+t*h*.68,0);
      if(kind==='snowpine'){const sg=displace(new THREE.ConeGeometry(s*.92,h*.12,10,1,true),.2,1.5,r()*20);mesh(sg,A.mat(0xf2f5f8,{r:.7}),g,0,h*.31+t*h*.68,0)}}
    return{g,h,rad:.35};
  }
  if(kind==='palm'||kind==='jpalm'){
    const h=6+r()*4,bend=1.2+r();const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(new THREE.Vector3(bend*t*t,t*h,0))}
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.17,7,false),bark,g);
    const top=pts[8],fm=A.mat(lc1,{side:THREE.DoubleSide,r:.8});
    for(let i=0;i<9;i++){const a=i/9*6.28+r()*.3,L=2.8+r();const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(L*.5,.35,L,0);sh.quadraticCurveTo(L*.5,-.35,0,0);
      const geo=new THREE.ShapeGeometry(sh,6);const p=geo.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k);p.setZ(k,-x*x*.09)}geo.rotateX(-Math.PI/2);geo.computeVertexNormals();
      const f=mesh(geo,fm,g,top.x,top.y,0);f.rotation.y=a;f.rotation.z=.25}
    return{g,h,rad:.25};
  }
  if(kind==='dead'){
    const h=3+r()*4;trunk(h,.22,0,.6);
    for(let i=0;i<3;i++){const b=trunk(h*.4,.06,0,1.4);b.rotation.y=r()*6;b.position.y=h*(.4+r()*.4);b.rotation.z=.8+r()*.4}
    g.traverse(m=>{if(m.isMesh)m.material=A.mat(0x3a3028,{map:A.tex.bark,r:1})});
    return{g,h,rad:.3};
  }
  if(kind==='bush'||kind==='fern'){
    if(kind==='fern'){const fm=A.mat(lc2,{side:THREE.DoubleSide,r:.8});for(let i=0;i<8;i++){const sh=new THREE.Shape();const L=1+r()*.6;sh.moveTo(0,0);sh.quadraticCurveTo(L*.5,.18,L,0);sh.quadraticCurveTo(L*.5,-.18,0,0);const geo=new THREE.ShapeGeometry(sh,5);const p=geo.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k);p.setZ(k,x*.6-x*x*.6)}geo.rotateX(-Math.PI/2);geo.computeVertexNormals();const f=mesh(geo,fm,g,0,.05,0);f.rotation.y=i/8*6.28+r()*.4;f.rotation.z=.5}}
    else{for(let i=0;i<3;i++)blob(r()*.8-.4,.4+r()*.3,r()*.8-.4,.6+r()*.4,lc1,lc2,1,.8)}
    return{g,h:1.2,rad:0};
  }
  return{g,h:0,rad:0};
};
A.rock=function(s,seed){const geo=displace(weld(new THREE.IcosahedronGeometry(1,3)),.55,.8,seed);geo.scale(s*(1+Math.random()*.5),s*.65,s);vcol(geo,0x6e6a62,0x9a958a,.8);return shade(new THREE.Mesh(geo,A.mat(0xffffff,{vc:1,map:A.tex.stone,r:.9})))};
window.NMLA=A;
})();
