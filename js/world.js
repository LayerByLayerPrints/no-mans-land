/* No Man's Land — renderer, sky, terrain, props, particles, collision */
(function(){
const A=NMLA,{TER,TOD,ERAS}=NMLDATA,V3=THREE.Vector3;
const G=window.NMLG={};
G.rand=(a,b)=>a+Math.random()*(b-a);G.clamp=(x,a,b)=>Math.max(a,Math.min(b,x));G.lerp=(a,b,t)=>a+(b-a)*t;
const rand=G.rand,clamp=G.clamp;
let seed=1;const srnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};G.srnd=srnd;
const pick=a=>a[Math.floor(srnd()*a.length)];

/* ---------------- renderer and post ---------------- */
const GRADE={uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2(1/1280,1/720)},sharp:{value:.32},exposure:{value:1},sat:{value:1.05},vig:{value:.35},grain:{value:.035},time:{value:0},hurt:{value:0},lowhp:{value:0},supp:{value:0},fade:{value:0},tint:{value:new THREE.Vector3(1,1,1)},ca:{value:.0012},flash:{value:0}},
vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 px;uniform float sharp,exposure,sat,vig,grain,time,hurt,lowhp,supp,fade,ca,flash;uniform vec3 tint;varying vec2 vUv;
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=vUv-.5;float k=ca+supp*.006+hurt*.004;
 vec3 col=vec3(texture2D(tDiffuse,vUv-c*k).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+c*k).b);
 {vec3 n=texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb;
  vec3 mn=min(col,n*.25),d=col-n*.25;col=max(col+d*sharp*clamp(1.-length(d)*4.,0.,1.),vec3(0.));}
 if(supp>0.){vec3 b=texture2D(tDiffuse,vUv+c*.012).rgb+texture2D(tDiffuse,vUv-c*.012).rgb;col=mix(col,b*.5,supp*smoothstep(.1,.6,length(c))*.8);}
 col=col*exposure+flash;col=aces(col);col=pow(col,vec3(1./2.2));col=max(col-.012,0.)*1.014;
 float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,sat*(1.-lowhp*.85));col*=tint;
 col=mix(col,col*col*(3.-2.*col),.22);
 float v=smoothstep(.85,.2,length(c*vec2(1.,.85)));col*=mix(1.,v,clamp(vig+supp*.35+lowhp*.3,0.,1.));
 col=mix(col,vec3(.35,0.,0.),clamp(hurt*smoothstep(.15,.75,length(c)),0.,.85));
 col+=(rnd(vUv*vec2(1920.,1080.)+time)-.5)*grain;col*=1.-fade;gl_FragColor=vec4(col,1.);}`};
G.initRenderer=function(el){
  const R=G.R=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',stencil:false});
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=true;
  el.appendChild(R.domElement);
  G.scene=new THREE.Scene();G.cam=new THREE.PerspectiveCamera(75,1,.03,2000);G.cam.rotation.order='YXZ';G.scene.add(G.cam);
  G.POST=!!(THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.ShaderPass&&THREE.RenderPass);
  if(G.POST){
    const half=R.capabilities.isWebGL2&&(R.extensions.get('EXT_color_buffer_float')||R.extensions.get('EXT_color_buffer_half_float'));
    const opt={format:THREE.RGBAFormat,type:half?THREE.HalfFloatType:THREE.UnsignedByteType};
    const rt=R.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget?new THREE.WebGLMultisampleRenderTarget(4,4,opt):new THREE.WebGLRenderTarget(4,4,opt);
    G.comp=new THREE.EffectComposer(R,rt);G.comp.addPass(new THREE.RenderPass(G.scene,G.cam));
    G.bloom=new THREE.UnrealBloomPass(new THREE.Vector2(512,512),.45,.55,half?1.1:.88);G.comp.addPass(G.bloom);
    G.grade=new THREE.ShaderPass(GRADE);G.comp.addPass(G.grade);G.U=G.grade.uniforms;
  }else{R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;G.U=GRADE.uniforms}
  G.resize();addEventListener('resize',G.resize);
};
G.quality=function(){return({low:{pr:.7,sh:1024,bloom:0,grass:5000,veg:.5,soft:0},medium:{pr:1,sh:2048,bloom:1,grass:16000,veg:.8,soft:1},high:{pr:Math.min(devicePixelRatio,1.6),sh:4096,bloom:1,grass:38000,veg:1,soft:1}})[G.set.q]||{pr:1,sh:2048,bloom:1,grass:16000,veg:.8,soft:1}};
G.resize=function(){const R=G.R,q=G.quality();R.setPixelRatio(q.pr);R.setSize(innerWidth,innerHeight);if(G.U&&G.U.px){G.U.px.value.set(1/(innerWidth*q.pr),1/(innerHeight*q.pr));G.U.sharp.value=q.pr<.9?.45:q.pr>1.2?.25:.34}G.cam.aspect=innerWidth/innerHeight;G.cam.updateProjectionMatrix();
  if(G.comp){G.comp.setPixelRatio(q.pr);G.comp.setSize(innerWidth,innerHeight);G.bloom.enabled=!!q.bloom}R.shadowMap.type=q.soft?THREE.PCFSoftShadowMap:THREE.PCFShadowMap};
G.render=function(){if(G.comp){G.U.time.value=(G.U.time.value+.017)%100;G.comp.render()}else G.R.render(G.scene,G.cam)};

/* ---------------- sky ---------------- */
const SKY={uniforms:{sunDir:{value:new V3(0,1,0)},zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunCol:{value:new THREE.Color()},cloud:{value:.4},over:{value:0},time:{value:0},env:{value:0}},
vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform vec3 sunDir,zen,hor,sunCol;uniform float cloud,over,time,env;varying vec3 vDir;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec3 d=normalize(vDir);float h=d.y;float t=pow(clamp(h,0.,1.),.42);vec3 col=mix(hor,zen,t);
 float sd=max(dot(d,sunDir),0.);col+=sunCol*(pow(sd,5.)*.16+pow(sd,60.)*.5)*(1.-over*.75);
 if(h>-.03){vec2 uv=d.xz/(max(h,0.)+.18)*.32;float n=fbm(uv*1.1+vec2(time*.006,time*.002));float n2=fbm(uv*2.7-vec2(time*.01,0.));
  float cov=mix(.66,.3,cloud);float c=smoothstep(cov,cov+.32,n*.8+n2*.25)*smoothstep(.04,.4,h);
  float lum=dot(hor,vec3(.333));vec3 base=mix(vec3(lum*1.35),hor*1.15,.35);vec3 cc=base*(.72+.55*pow(sd,3.))+sunCol*pow(sd,8.)*.25*(1.-over);
  cc*=1.-smoothstep(.5,1.2,n2)*.35*(.5+over);col=mix(col,cc,c*.95);}
 col+=sunCol*smoothstep(.99955,.9998,sd)*40.*(1.-over*.92)*(1.-env);
 col=mix(col,hor*.75,smoothstep(0.,-.2,h));col=mix(col,min(col,vec3(1.6)),env);gl_FragColor=vec4(col,1.);}`};
function makeSky(){const m=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.clone(SKY.uniforms),vertexShader:SKY.vertexShader,fragmentShader:SKY.fragmentShader,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false});
  const s=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),m);s.renderOrder=-10;s.frustumCulled=false;return s}

/* ---------------- terrain ---------------- */
let L={relief:1.5,craters:[],trenches:[],flat:[]};
G.L=()=>L;
G.trenchZ=(t,x)=>t.z+1.1*Math.sin(x*.19+t.ph)+.5*Math.sin(x*.47+t.ph*2);
function trenchCarve(t,x,z){const d=(z-G.trenchZ(t,x))*t.dir,ad=Math.abs(d);   // dir=1: enemy is toward -z (friendly trench)
  if(ad>2)return 0;
  if(d<-1.55&&d>-2)return .38*(1-(Math.abs(d+1.75)/.25));               // parapet mound
  if(ad<.55)return -t.depth;
  if(d<0&&d>-1.0)return -t.depth+1.0;                                    // fire step on enemy side
  const e=d<0?(-d-1.0):(d-.55);return -(t.depth-(d<0?1.0:0))*Math.max(0,1-e/.28)}
const ISL={cx:0,cz:-45,rx:1500,rs:150,rn:1100},sstep=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
G.ISL=ISL;G.coast=function(x,z){const dx=(x-ISL.cx)/ISL.rx,dz=(z-ISL.cz)/(z>ISL.cz?ISL.rs:ISL.rn);return Math.hypot(dx,dz)*(1+(A.fbm2(x*.0055+50,z*.0055-20,3)-.5)*.2+(A.fbm2(x*.0011-8,z*.0011+30,3)-.5)*.42*Math.min(1,Math.hypot(x,z+45)/600))};
G.H=function(x,z){
  let h=(A.fbm2(x*.011+31,z*.011+17,4)-.5)*L.relief*2.2+(A.fbm2(x*.07+5,z*.07,2)-.5)*.3;
  for(const f of L.flat){const d=Math.abs(z-f.z);if(d<f.w)h*=G.lerp(f.k,1,(d/f.w)**2)}
  const ex=Math.max(0,Math.abs(x)-240),ez=Math.max(0,-z-250,z-78);const e=Math.hypot(ex,ez);
  if(e>0&&G.coast(x,z)<.86){const shoreK=1-sstep((G.coast(x,z)-.5)/.32);const f=A.fbm2(x*.013+7,z*.013-3,4),F=A.fbm2(x*.0024+3,z*.0024-9,4),base=e<300?Math.min(e*e*.006,10+e*.24):82+(e-300)*.06;h+=shoreK*base*(L.relief*.35+.7)*(.3+f*(e<300?1:.6)+(e>150?F*Math.min(1,(e-150)/400)*.9:0))}
  else if(e===0){const c0=G.coast(x,z);if(c0<.8)h+=(A.fbm2(x*.006+11,z*.006-4,3)-.5)*6*sstep((Math.hypot(x,z+80)-110)/120)}
  const c=G.coast(x,z);if(c>.72){const k=sstep((c-.72)/.17);h=h*(1-k)+(.55+(A.fbm2(x*.05,z*.05,2)-.5)*.5)*k;if(c>.88){const k2=sstep((c-.88)/.26);h=h*(1-k2)+(-11+(A.fbm2(x*.02,z*.02,2)-.5)*4)*k2}}
  if(L.sea&&c<.72){const fl=G.SEA+.45+.7*(1-sstep((c-.55)/.17));if(h<fl)h=fl+(h-fl)*.12}
  for(const c of L.craters){const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2<c.r*c.r*1.8){const d=Math.sqrt(d2)/c.r;h+=d<1?-c.d*(1-d*d)+c.rim*d*d*d:c.rim*Math.max(0,1-(d-1)/.34)}}
  for(const t of L.trenches)h+=trenchCarve(t,x,z);
  return h};
G.normal=(x,z)=>{const e=.4;return new V3(G.H(x-e,z)-G.H(x+e,z),2*e,G.H(x,z-e)-G.H(x,z+e)).normalize()};
function makeTracks(){const T=[],seed=Math.floor(srnd()*1000);
  const wander=(pts)=>{const out=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/18);
    for(let k=0;k<n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,w=(A.fbm2(x*.004+seed,z*.004,2)-.5)*90*Math.min(1,Math.min(t,1-t)*4+(i>0&&i<pts.length-2?1:0));
      const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);out.push([x-dz/L*w,z+dx/L*w])}}out.push(pts[pts.length-1]);return out};
  T.push(wander([[30,95],[18,20],[-10,-120],[25,-300],[-60,-620],[-20,-950]]));
  T.push(wander([[-900,-200],[-400,-170],[-150,-185],[150,-175],[480,-210],[950,-260]]));
  T.push(wander([[-260,70],[-230,-40],[-300,-260],[-520,-500]]));
  T.push(wander([[300,60],[250,-60],[420,-380],[700,-560]]));
  const segs=[];for(const t of T)for(let i=0;i<t.length-1;i++)segs.push([t[i][0],t[i][1],t[i+1][0],t[i+1][1]]);
  G.trackD=(x,z)=>{let best=1e9;for(const s of segs){if(Math.min(s[0],s[2])-12>x||Math.max(s[0],s[2])+12<x||Math.min(s[1],s[3])-12>z||Math.max(s[1],s[3])+12<z)continue;
    const dx=s[2]-s[0],dz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz)));const d=Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t);if(d<best)best=d}return best}}
function war_sand(ter){return ter.dry?0xd8c39a:0xcdb98e}
function buildTerrain(ter){
  const xs=[],zs=[];for(let x=-1720;x<=1720;){xs.push(x);const a=Math.abs(x);x+=a<96?1:a<250?2.5:a<560?8:22}
  const dense=L.trenches.map(t=>t.z);for(let z=-1300;z<=330;){zs.push(z);const nd=dense.some(d=>Math.abs(z-d)<3.2);z+=nd?.2:(z>-110&&z<80)?1:(z>-270&&z<130)?2.5:(z>-600&&z<260)?8:22}
  const gc=A.lin(ter.g[0]),mul=hx=>{const c=A.lin(hx);return[c.r/Math.max(.02,gc.r),c.g/Math.max(.02,gc.g),c.b/Math.max(.02,gc.b)].map(v=>Math.min(3.2,Math.max(.35,v)))};
  makeTracks();const DT=mul(ter.snow?0x8a8478:ter.dry?0xa08a68:ter.wet?0x5a4a38:0x7a6448),LU=mul(ter.dry?0xb0a060:0x5e8a34),DRY=mul(ter.snow?0xd0d4d8:ter.dry?0xc0a878:0x9a9450),HEA=mul(ter.snow?0xa8aeb0:ter.dry?0x9a7a58:0x6a5a3a),ALP=mul(ter.snow?0xb8bcc0:ter.dry?0x9a9078:0x7a8068);
  const RK=mul(ter.snow?0x8a8a88:ter.dry?0x9a8a70:0x77736b),SD=mul(ter.snow?0x8f8c86:war_sand(ter)),mixc=(r,g,b,M,t)=>[r*(1-t+M[0]*t),g*(1-t+M[1]*t),b*(1-t+M[2]*t)];
  const nx=xs.length,nz=zs.length,pos=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2),col=new Float32Array(nx*nz*3),sandA=new Float32Array(nx*nz),rockA=new Float32Array(nx*nz),dirtA=new Float32Array(nx*nz);
  const gl=gc.r*.3+gc.g*.59+gc.b*.11,sl=A.lin(ter.snow?0x8f8c86:war_sand(ter)),SDN=[sl.r/gl,sl.g/gl,sl.b/gl].map(v=>Math.min(16,v));
  const c0=A.lin(0xffffff);let k=0;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=xs[i],z=zs[j],h=G.H(x,z);pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z;uv[k*2]=x/7;uv[k*2+1]=z/7;
    const m=A.fbm2(x*.025+9,z*.025,3);let v=.78+m*.45;let r=v,g=v,b=v;
    // large patches: lush, dry meadow, heath; higher ground turns to thin alpine turf
    {const b1=A.fbm2(x*.0032+41,z*.0032-7,4),b2=A.fbm2(x*.0061-13,z*.0061+29,3);const tl=sstep((b1-.56)/.12)*.55,td=sstep((.44-b1)/.12)*.5,th=sstep((b2-.6)/.1)*.45;
      if(tl>0)[r,g,b]=mixc(r,g,b,LU,tl);if(td>0)[r,g,b]=mixc(r,g,b,DRY,td);if(th>0)[r,g,b]=mixc(r,g,b,HEA,th);
      const al=sstep((h-55)/60)*.7;if(al>0)[r,g,b]=mixc(r,g,b,ALP,al)}
    {const cst=G.coast(x,z),sl=Math.hypot(G.H(x+1.2,z)-h,G.H(x,z+1.2)-h)/1.2;
      const ts=sstep((cst-.7)/.07)*Math.min(1,Math.max(0,(3.2-h)/1.6));if(ts>0){sandA[k]=ts;r=r*(1-ts)+SDN[0]*.62*v*ts;g=g*(1-ts)+SDN[1]*.62*v*ts;b=b*(1-ts)+SDN[2]*.62*v*ts}
      const out=sstep((A.fbm2(x*.02+77,z*.02-41,3)-.66)/.08)*sstep((h-8)/20),hi=sstep((h-90)/50)*sstep((A.fbm2(x*.012,z*.012+5,3)-.38)/.2);
      const tr=Math.min(1,sstep((sl-.42)/.45)*(h>1.5?1:.4)+out+hi);if(tr>0)rockA[k]=tr;
      if(ts<.5&&tr<.6){const td=G.trackD(x,z);let dw=0;if(td<3.4){dw=sstep((3.4-td)/1.2);const rut=Math.abs(td-.9);if(rut<.28){dw=Math.min(1,dw+.25);v*=.82}}
        const pa=sstep((A.fbm2(x*.06+5,z*.06+19,3)-.66)/.08)*(1-sstep((sl-.3)/.3))*.85;dw=Math.max(dw,pa);
        for(const c of L.craters){const d=Math.hypot(x-c.x,z-c.z)/c.r;if(d<1.5)dw=Math.max(dw,1-sstep((d-.9)/.6))}
        if(dw>0)dirtA[k]=dw}
      {const nw=Math.min(1,Math.max(rockA[k],dirtA[k])*1.4);if(nw>0){r=r*(1-nw)+v*nw;g=g*(1-nw)+v*nw;b=b*(1-nw)+v*nw}}
      if(cst>.8&&h<G.SEA+.4){const w=h<G.SEA?.55:.72;r*=w;g*=w;b*=w}}
    const base=G.H0?0:0;const low=h<-.35;if(low){const w=ter.snow?.85:.62;r*=w;g*=w*.97;b*=w*.95}
    if(ter.snow&&h<-.8){r*=.75;g*=.7;b*=.62}
    pos;col[k*3]=r;col[k*3+1]=g;col[k*3+2]=b;k++}
  const idx=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('sand',new THREE.BufferAttribute(sandA,1));g.setAttribute('rock',new THREE.BufferAttribute(rockA,1));g.setAttribute('dirt',new THREE.BufferAttribute(dirtA,1));
  g.setIndex(idx);g.computeVertexNormals();g.userData.grid={xs,zs};
  const tex=A.groundTex(ter);G._groundTex=tex;
  const m=new THREE.MeshStandardMaterial({map:tex.col,bumpMap:tex.bump,bumpScale:ter.snow?.12:.25,roughness:ter.wet?.82:.96,metalness:0,vertexColors:true});
  // on the beach the grass texture is turned grey so the sand colour carries the hue
  // splat: grass texture, plus grey rock (triplanar on slopes) and dirt detail; vertex colours carry the hue
  const DTX=A.detailTex();for(const t of[DTX.rock,DTX.dirt]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}
  m.onBeforeCompile=sh=>{sh.uniforms.rockMap={value:DTX.rock};sh.uniforms.dirtMap={value:DTX.dirt};const rc=A.lin(ter.snow?0x8a8a88:ter.dry?0x9a8a70:ter.rocky?0x7e786c:0x77736b),dc=A.lin(ter.snow?0x8a8478:ter.dry?0xa08a68:ter.wet?0x5a4a38:0x6e6250);sh.uniforms.uGC={value:new THREE.Vector3(rc.r,rc.g,rc.b)};sh.uniforms.uDC={value:new THREE.Vector3(dc.r,dc.g,dc.b)};
    sh.vertexShader='attribute float sand;attribute float rock;attribute float dirt;\nvarying float vSand;varying float vRock;varying float vDirt;varying vec3 vWP;varying vec3 vWN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSand=sand;vRock=rock;vDirt=dirt;vWP=position;vWN=normal;');
    sh.fragmentShader='uniform sampler2D rockMap;uniform sampler2D dirtMap;uniform vec3 uGC;uniform vec3 uDC;varying float vSand;varying float vRock;varying float vDirt;varying vec3 vWP;varying vec3 vWN;\n'+sh.fragmentShader.replace('#include <map_fragment>',`vec4 texelColor=texture2D(map,vUv);texelColor=mapTexelToLinear(texelColor);float tl=dot(texelColor.rgb,vec3(.3,.59,.11));texelColor.rgb=mix(texelColor.rgb,vec3(tl),vSand);
    vec3 an=abs(normalize(vWN));an=pow(an,vec3(4.));an/=an.x+an.y+an.z;vec3 q=vWP*.16;
    float rk=texture2D(rockMap,q.yz).r*an.x+texture2D(rockMap,q.xz).r*an.y+texture2D(rockMap,q.xy).r*an.z;rk=pow(rk,2.2)/.3;
    float rk2=texture2D(rockMap,vWP.xz*.031).r;rk*=.7+pow(rk2,2.2)*1.2;
    float dt=pow(texture2D(dirtMap,vWP.xz*.21).r,2.2)/.34;
    float wR=smoothstep(.15,.75,vRock+(rk2-.5)*.5),wD=smoothstep(.1,.6,vDirt+(dt-1.)*.25)*(1.-wR);
    texelColor.rgb=mix(texelColor.rgb,uDC*dt,wD);texelColor.rgb=mix(texelColor.rgb,uGC*rk,wR);
    diffuseColor*=texelColor;`)};
  const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;return mesh;
}

/* ---------------- geometry merge and instancing ---------------- */
G.merge=function(parts){
  let n=0;const items=parts.map(p=>{const g=p.geo.index?p.geo.toNonIndexed():p.geo.clone();if(p.matrix)g.applyMatrix4(p.matrix);n+=g.attributes.position.count;return[g,p]});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),col=new Float32Array(n*3),skin=parts.some(p=>p.bone!=null);
  const si=skin?new Float32Array(n*4):null,sw=skin?new Float32Array(n*4):null;let o=0;
  for(const[g,p]of items){const c=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);if(g.attributes.normal)nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);
    const gc=g.attributes.color,cc=p.color||{r:1,g:1,b:1};for(let i=0;i<c;i++){const q=(o+i)*3;col[q]=cc.r*(gc?gc.getX(i):1);col[q+1]=cc.g*(gc?gc.getY(i):1);col[q+2]=cc.b*(gc?gc.getZ(i):1);if(skin){si[(o+i)*4]=p.bone;sw[(o+i)*4]=1}}
    o+=c;g.dispose()}
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setAttribute('color',new THREE.BufferAttribute(col,3));
  if(skin){out.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));out.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4))}
  out.computeBoundingSphere();return out};
// convert a prototype group into instanced meshes (merged per material)
function instanceProto(proto,mats,parent,shadow=true){
  if(!mats.length)return;proto.updateMatrixWorld(true);const byMat=new Map();
  proto.traverse(m=>{if(m.isMesh){if(!byMat.has(m.material))byMat.set(m.material,[]);byMat.get(m.material).push({geo:m.geometry,matrix:m.matrixWorld})}});
  for(const[mat,parts]of byMat){const geo=G.merge(parts);const mm=mat.vertexColors?mat:mat;const im=new THREE.InstancedMesh(geo,mm,mats.length);
    if(!mat.vertexColors){geo.deleteAttribute('color')}
    mats.forEach((M,i)=>im.setMatrixAt(i,M));im.castShadow=shadow;im.receiveShadow=true;parent.add(im)}
}
const mtx=(x,y,z,ry=0,s=1,sy)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new V3(s,sy||s,s));

/* ---------------- colliders and cover ---------------- */
// collider: {x0,x1,z0,z1,y0,y1,mat,soft(bullets pass),foliage}
G.cols=[];G.cover=[];G.foliage=[];G.smokes=[];
G.cg=new Map();let stamp=1;const CS=6,ck=(i,j)=>i*4096+j;
G.addCol=(...a)=>addCol(...a);
function addCol(x,z,hw,hd,h,mat,o={}){const y0=G.H(x,z)-.4;const c={x0:x-hw,x1:x+hw,z0:z-hd,z1:z+hd,y0,y1:y0+.4+h,h,mat,st:0,...o};G.cols.push(c);
  for(let i=Math.floor(c.x0/CS);i<=Math.floor(c.x1/CS);i++)for(let j=Math.floor(c.z0/CS);j<=Math.floor(c.z1/CS);j++){const k=ck(i,j);if(!G.cg.has(k))G.cg.set(k,[]);G.cg.get(k).push(c)}return c}
function near(x,z,r){const out=[];stamp++;for(let i=Math.floor((x-r)/CS);i<=Math.floor((x+r)/CS);i++)for(let j=Math.floor((z-r)/CS);j<=Math.floor((z+r)/CS);j++){const a=G.cg.get(ck(i,j));if(a)for(const c of a)if(c.st!==stamp){c.st=stamp;out.push(c)}}return out}
G.near=near;
// contact shading baked into the ground: walls, sandbags, crates, rocks and wrecks darken the earth at their feet, and tree canopies shade what's under them
function bakeContactAO(){const gm=G.ground&&G.ground.geometry,gr=gm&&gm.userData.grid;if(!gr)return;const{xs,zs}=gr,nx=xs.length,col=gm.attributes.color,ao=new Float32Array(col.count).fill(1);
  const lb=(a,v)=>{let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<v)lo=m+1;else hi=m}return lo};
  const each=(x0,x1,z0,z1,f)=>{const i0=lb(xs,x0),i1=lb(xs,x1),j0=lb(zs,z0),j1=lb(zs,z1);for(let j=j0;j<=j1&&j<zs.length;j++)for(let i=i0;i<=i1&&i<nx;i++)f(j*nx+i,xs[i],zs[j])};
  for(const c of G.cols){if(c.soft&&!c.hedge)continue;const h=c.y1-c.y0-.4;if(h<.25)continue;const R=Math.min(2.4,.6+h*.7),str=Math.min(.55,.22+h*.16);
    each(c.x0-R,c.x1+R,c.z0-R,c.z1+R,(k,x,z)=>{const dx=Math.max(c.x0-x,0,x-c.x1),dz=Math.max(c.z0-z,0,z-c.z1),d=Math.hypot(dx,dz);const o=d<=0?1-str*1.1:1-str*Math.exp(-d/(R*.38));if(o<ao[k])ao[k]=o})}
  for(const f of G.foliage){const R=f.r*1.15;each(f.x-R,f.x+R,f.z-R,f.z+R,(k,x,z)=>{const d=Math.hypot(x-f.x,z-f.z)/R;if(d<1){const o=1-.3*(1-d*d);ao[k]*=Math.max(.6,o)}})}
  for(let k=0;k<col.count;k++)if(ao[k]<1){col.array[k*3]*=ao[k];col.array[k*3+1]*=ao[k];col.array[k*3+2]*=ao[k]*1.02}
  col.needsUpdate=true}
function buildCover(){
  G.cover=[];
  const inB=(x,z)=>(L.blds||[]).some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1);
  for(const c of G.cols){if(c.soft&&!c.hedge)continue;if(c.hi||c.floor)continue;const h=c.h;if(h<.75)continue;const w=c.x1-c.x0,d=c.z1-c.z0;if(Math.max(w,d)<.8)continue;
    const low=h<1.6;const faces=[[0,-1,w,(c.x0+c.x1)/2,c.z0],[0,1,w,(c.x0+c.x1)/2,c.z1],[-1,0,d,c.x0,(c.z0+c.z1)/2],[1,0,d,c.x1,(c.z0+c.z1)/2]];
    for(const[nx,nz,len,fx,fz]of faces){const n=Math.max(1,Math.floor(len/1.6));for(let i=0;i<n;i++){const t=(i+.5)/n-.5,x=fx+nx*.75+(nz?t*len:0),z=fz+nz*.75+(nx?t*len:0);
      if(G.blocked(x,z,.35,true)||inB(x,z))continue;G.cover.push({x,z,nx,nz,low,h,taken:null,edge:!low?(i===0?-1:i===n-1?1:0):0,tx:nz?1:0,tz:nx?1:0})}}}
  for(const c of L.craters)if(c.r>2.2)for(let a=0;a<4;a++){const an=a*Math.PI/2;G.cover.push({x:c.x+Math.sin(an)*c.r*.45,z:c.z+Math.cos(an)*c.r*.45,nx:-Math.sin(an),nz:-Math.cos(an),low:true,h:1,crater:1,taken:null,edge:0})}
  for(const t of L.trenches)for(let x=-60;x<=60;x+=2.2){const z=G.trenchZ(t,x)-t.dir*.75;G.cover.push({x,z,nx:t.dir,nz:t.dir,low:true,h:1.2,trench:t,taken:null,edge:0,nzOnly:1,nxT:0,nzT:t.dir})}
  for(const f of L.fox||[])G.cover.push({x:f.x,z:f.z,nx:0,nz:-f.face,low:true,h:1,crater:1,fox:1,taken:null,edge:0});
  for(const c of G.cover){if(c.trench){c.nx=0;c.nz=c.trench.dir}}
};
G.blocked=(x,z,r=.3,walk)=>{for(const c of near(x,z,r)){if(c.soft&&!c.hedge)continue;if(walk&&(c.floor||c.hi))continue;if(x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r)return c}return null};
G.pushOut=function(o,r,feet){for(const c of near(o.x,o.z,r+.1)){if(c.soft&&!c.hedge)continue;if(c.floor)continue;if(c.hi&&(feet!=null?feet:G.H(o.x,o.z))+1.85<c.y0)continue;if(feet!=null&&feet>c.y1-.35)continue;
  if(o.x>c.x0-r&&o.x<c.x1+r&&o.z>c.z0-r&&o.z<c.z1+r){const l=o.x-(c.x0-r),rr=c.x1+r-o.x,f=o.z-(c.z0-r),b=c.z1+r-o.z,m=Math.min(l,rr,f,b);if(m===l)o.x-=l;else if(m===rr)o.x+=rr;else if(m===f)o.z-=f;else o.z+=b}}
  if(!G.carrier){const me=o===G.P;o.x=clamp(o.x,me?-5200:-1400,me?5200:1400);o.z=clamp(o.z,me?-5200:-1250,me?5200:300);   // you can wade and swim out to sea; soldiers keep to the land
    if(!me&&L.sea&&G.H(o.x,o.z)<G.SEA-1.15){const dx=ISL.cx-o.x,dz=ISL.cz-o.z,l=Math.hypot(dx,dz)||1;for(let i=0;i<12&&G.H(o.x,o.z)<G.SEA-1.15;i++){o.x+=dx/l*.4;o.z+=dz/l*.4}}}};
G.floorAt=function(x,z,feet){let h=G.H(x,z);for(const c of near(x,z,.1)){if(c.soft)continue;if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1&&c.y1<=feet+.5&&c.y1>h)h=c.y1}return h};

/* ---------------- ray queries ---------------- */
function slab(ox,oy,oz,dx,dy,dz,c,maxT){let t0=0,t1=maxT;
  for(const[o,d,a,b]of[[ox,dx,c.x0,c.x1],[oy,dy,c.y0,c.y1],[oz,dz,c.z0,c.z1]]){if(Math.abs(d)<1e-8){if(o<a||o>b)return -1}else{let ta=(a-o)/d,tb=(b-o)/d;if(ta>tb){const s=ta;ta=tb;tb=s}t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1)return -1}}return t0}
G.terrainHit=function(ox,oy,oz,dx,dy,dz,len){const st=Math.max(.6,len/40);let pt=0;
  for(let t=st;t<=len+st*.5;t+=st){const tt=Math.min(t,len),x=ox+dx*tt,y=oy+dy*tt,z=oz+dz*tt;if(y<G.H(x,z)){let a=pt,b=tt;for(let i=0;i<7;i++){const m=(a+b)/2;if(oy+dy*m<G.H(ox+dx*m,oz+dz*m))b=m;else a=m}return b}pt=tt;if(tt>=len)break}return -1};
// returns nearest hit among terrain, colliders (and optionally units via callback)
G.ray=function(o,d,len,o2={}){let best=len,hit=null;
  for(const c of G.cols){if(c.soft&&!o2.soft)continue;if(c.hedge&&!o2.soft)continue;const t=slab(o.x,o.y,o.z,d.x,d.y,d.z,c,best);if(t>=0&&t<best){best=t;hit={t,kind:'col',col:c}}}
  const th=G.terrainHit(o.x,o.y,o.z,d.x,d.y,d.z,best);if(th>=0&&th<best){best=th;hit={t:th,kind:'ground'}}
  if(o2.units){const u=o2.units(o,d,best);if(u&&u.t<best){best=u.t;hit=u}}
  if(hit){hit.p=new V3(o.x+d.x*hit.t,o.y+d.y*hit.t,o.z+d.z*hit.t);
    if(hit.kind==='col'){const c=hit.col,p=hit.p,e=.02;hit.n=new V3(Math.abs(p.x-c.x0)<e?-1:Math.abs(p.x-c.x1)<e?1:0,Math.abs(p.y-c.y1)<e?1:0,Math.abs(p.z-c.z0)<e?-1:Math.abs(p.z-c.z1)<e?1:0);if(hit.n.lengthSq()===0)hit.n.set(-d.x,0,-d.z).normalize()}
    else if(hit.kind==='ground')hit.n=G.normal(hit.p.x,hit.p.z)}
  return hit};
const _o=new V3(),_d=new V3();
G.los=function(ax,ay,az,bx,by,bz,veg=true){_o.set(ax,ay,az);_d.set(bx-ax,by-ay,bz-az);const L2=_d.length();if(L2<.01)return true;_d.divideScalar(L2);
  for(const c of G.cols){if(c.soft&&!c.hedge)continue;const t=slab(ax,ay,az,_d.x,_d.y,_d.z,c,L2-.3);if(t>=0&&t<L2-.3)return false}
  if(G.terrainHit(ax,ay,az,_d.x,_d.y,_d.z,L2-.3)>=0)return false;
  const sph=veg?G.smokes.concat(G.foliage):G.smokes;
  for(const s of sph){if(s.r<.1)continue;const px=s.x-ax,py=(s.y||1)-ay,pz=s.z-az,t=px*_d.x+py*_d.y+pz*_d.z;if(t<1.5||t>L2-1.5)continue;const qx=px-_d.x*t,qy=py-_d.y*t,qz=pz-_d.z*t;if(qx*qx+qy*qy+qz*qz<s.r*s.r)return false}
  return true};

/* ---------------- particles ---------------- */
const PV=`attribute vec3 iPos;attribute vec4 iCol;attribute vec3 iDat;varying vec2 vUv;varying vec4 vCol;
#include <fog_pars_vertex>
void main(){vec4 mvPosition=modelViewMatrix*vec4(iPos,1.);float c=cos(iDat.y),s=sin(iDat.y);vec2 p=vec2(c*position.x-s*position.y,s*position.x+c*position.y)*iDat.x;mvPosition.xy+=p;
gl_Position=projectionMatrix*mvPosition;float f=iDat.z;vUv=vec2((uv.x+mod(f,4.))/4.,(uv.y+1.-floor(f/4.))/2.);vCol=iCol;
#include <fog_vertex>
}`;
const PF=`uniform sampler2D map;uniform vec3 light;uniform float add;varying vec2 vUv;varying vec4 vCol;
#include <fog_pars_fragment>
void main(){vec4 t=texture2D(map,vUv);vec3 c=vCol.rgb*t.rgb*mix(light,vec3(1.),add);gl_FragColor=vec4(c,t.a*vCol.a);if(gl_FragColor.a<.004)discard;
#include <fog_fragment>
}`;
function PSys(max,add){
  const b=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);
  const P=new Float32Array(max*3),C=new Float32Array(max*4),D=new Float32Array(max*3);
  const aP=new THREE.InstancedBufferAttribute(P,3),aC=new THREE.InstancedBufferAttribute(C,4),aD=new THREE.InstancedBufferAttribute(D,3);[aP,aC,aD].forEach(a=>a.setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('iPos',aP);g.setAttribute('iCol',aC);g.setAttribute('iDat',aD);g.instanceCount=0;
  const u=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{light:{value:new THREE.Color(1,1,1)},add:{value:add?1:0}}]);u.map={value:A.tex.atlas};
  const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,fog:true});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=add?3:2;
  const ps=[];
  return{mesh,u,ps,max,
    add(o){if(ps.length>=max){ps.shift()}const p=Object.assign({t:0,life:1,s0:1,s1:2,rot:Math.random()*6.28,vr:0,vx:0,vy:0,vz:0,drag:0,grav:0,f:0,r:1,g:1,b:1,a:1,fin:.08,ground:false},o);ps.push(p);return p},
    update(dt){let n=0;for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.t+=dt;if(p.t>=p.life){ps.splice(i,1);continue}
        const dr=Math.max(0,1-p.drag*dt);p.vx*=dr;p.vy*=dr;p.vz*=dr;p.vy-=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt;
        if(p.ground){const h=G.H(p.x,p.z);if(p.y<h+.03){p.y=h+.03;p.vy*=-.25;p.vx*=.5;p.vz*=.5}}}
      for(const p of ps){const k=p.t/p.life,a=p.a*Math.min(1,p.t/p.fin)*(1-k)*(p.fade2?1-k:1);P[n*3]=p.x;P[n*3+1]=p.y;P[n*3+2]=p.z;C[n*4]=p.r;C[n*4+1]=p.g;C[n*4+2]=p.b;C[n*4+3]=a;D[n*3]=p.s0+(p.s1-p.s0)*(1-(1-k)*(1-k));D[n*3+1]=p.rot;D[n*3+2]=p.f;n++}
      g.instanceCount=n;aP.needsUpdate=aC.needsUpdate=aD.needsUpdate=true}}
}
G.initFX=function(){G.fxA=PSys(2200,false);G.fxB=PSys(900,true);
  // decals
  const dg=new THREE.PlaneGeometry(1,1);G.decals=new THREE.InstancedMesh(dg,new THREE.MeshStandardMaterial({map:A.tex.hole,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,roughness:1}),300);G.decals.count=0;G.decals.frustumCulled=false;G.decals.receiveShadow=true;G.dI=0;
  G.scorch=new THREE.InstancedMesh(dg,new THREE.MeshStandardMaterial({map:A.tex.scorch,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,roughness:1}),60);G.scorch.count=0;G.scorch.frustumCulled=false;G.sI=0;
  // casings
  G.cas=new THREE.InstancedMesh(new THREE.CylinderGeometry(.005,.005,.045,6),A.mat(0xc8a048,{m:.9,r:.3}),120);G.cas.count=0;G.cas.frustumCulled=false;G.casings=[];
  // tracers
  [G.fxA,G.fxB].forEach(s=>s.mesh.geometry.userData.keep=1);[G.decals,G.scorch,G.cas].forEach(m=>m.geometry.userData.keep=1);
  G.tracerGeo=new THREE.CylinderGeometry(.012,.012,1,4,1,true);G.tracerGeo.rotateX(Math.PI/2);G.tracerGeo.translate(0,0,-.5);G.tracerGeo.userData.keep=1;
  G.tracerMat=new THREE.MeshBasicMaterial({color:new THREE.Color(9,4.5,1.6),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  G.streakMat=new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,1.3,1.1),transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false});
};
G.addDecal=function(p,n,s=.12,scorch=false){const im=scorch?G.scorch:G.decals,max=scorch?60:300;let i=scorch?G.sI++%max:G.dI++%max;
  const q=new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),n);q.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,0,1),Math.random()*6.28));
  im.setMatrixAt(i,new THREE.Matrix4().compose(p.clone().addScaledVector(n,.012),q,new V3(s,s,s)));im.count=Math.max(im.count,i+1);im.instanceMatrix.needsUpdate=true};
const sm=(o)=>G.fxA.add(o),fl=(o)=>G.fxB.add(o);
G.smoke=function(x,y,z,o={}){const s=o.s||1;return sm({x,y,z,vx:(o.vx||0)+rand(-.3,.3)*s,vy:(o.vy!=null?o.vy:.4)+rand(0,.3),vz:(o.vz||0)+rand(-.3,.3)*s,life:o.life||4,s0:.5*s,s1:(o.s1||3)*s,f:Math.random()<.5?0:1,r:o.c||.78,g:o.c||.76,b:(o.c||.72),a:o.a||.55,drag:o.drag||.6,vr:rand(-.3,.3),fin:o.fin||.15})};
G.muzzle=function(p,d,kind,big){
  const s=big?1.7:kind==='ar'?.6:1;
  for(let i=0;i<2;i++)fl({x:p.x+d.x*.05*i,y:p.y+d.y*.05*i,z:p.z+d.z*.05*i,life:.05,s0:.35*s,s1:.45*s,f:3,r:9,g:6,b:3,a:1,fin:.001});
  fl({x:p.x+d.x*.1,y:p.y+d.y*.1,z:p.z+d.z*.1,life:.06,s0:.25*s,s1:.5*s,f:2,r:6,g:3.2,b:1.2,a:.9,fin:.001});
  const ns=kind==='musket'?14:kind==='breech'?4:2;
  for(let i=0;i<ns;i++){const k=kind==='musket'?rand(.2,1.6):rand(.1,.4);G.smoke(p.x+d.x*k*1.5,p.y+d.y*k*1.5,p.z+d.z*k*1.5,{vx:d.x*rand(1,4),vy:.25,vz:d.z*rand(1,4),s:kind==='musket'?rand(.8,1.4):.35,s1:kind==='musket'?4:2.2,life:kind==='musket'?rand(7,12):rand(1.2,2.2),a:kind==='musket'?.5:.25,c:.85,drag:1.2})}
  if(kind==='musket'){for(let i=0;i<6;i++)fl({x:p.x,y:p.y,z:p.z,vx:d.x*rand(2,8)+rand(-1,1),vy:rand(0,2),vz:d.z*rand(2,8)+rand(-1,1),life:rand(.3,.7),s0:.04,s1:.02,f:4,r:6,g:3,b:1,a:1,grav:4})}
};
G.impact=function(p,n,surf){
  const c=surf==='snow'?[1,1,1]:surf==='stone'||surf==='concrete'?[.6,.58,.55]:surf==='wood'?[.45,.32,.2]:surf==='metal'?[.3,.3,.3]:surf==='sand'?[.75,.62,.42]:surf==='flesh'?[.25,.03,.02]:surf==='foliage'?[.2,.3,.1]:G.dirtC||[.35,.28,.2];
  if(surf==='flesh'){for(let i=0;i<5;i++)sm({x:p.x,y:p.y,z:p.z,vx:n.x*rand(.5,2)+rand(-.5,.5),vy:rand(-.2,.8),vz:n.z*rand(.5,2)+rand(-.5,.5),life:rand(.3,.6),s0:.08,s1:.35,f:6,r:.3,g:.02,b:.01,a:.8,drag:3});return}
  for(let i=0;i<5;i++)sm({x:p.x,y:p.y,z:p.z,vx:n.x*rand(.5,2.5)+rand(-.6,.6),vy:n.y*rand(.5,2.5)+rand(0,1),vz:n.z*rand(.5,2.5)+rand(-.6,.6),life:rand(.5,1.4),s0:.1,s1:.7,f:6,r:c[0],g:c[1],b:c[2],a:.7,drag:2.5});
  for(let i=0;i<6;i++)sm({x:p.x,y:p.y,z:p.z,vx:n.x*rand(1,4)+rand(-1.5,1.5),vy:rand(1.5,4.5),vz:n.z*rand(1,4)+rand(-1.5,1.5),life:rand(.6,1.2),s0:.035,s1:.03,f:5,r:c[0]*.7,g:c[1]*.7,b:c[2]*.7,a:1,grav:9.8,ground:true,fin:.001,vr:rand(-8,8)});
  if(surf==='metal'||surf==='stone'||surf==='concrete')for(let i=0;i<5;i++)fl({x:p.x,y:p.y,z:p.z,vx:n.x*rand(2,6)+rand(-2,2),vy:rand(0,4),vz:n.z*rand(2,6)+rand(-2,2),life:rand(.1,.3),s0:.03,s1:.02,f:4,r:8,g:5,b:2,a:1,grav:9.8,fin:.001});
};
G.explosion=function(x,y,z,big=1){
  fl({x,y:y+.5,z,life:.12,s0:3*big,s1:7*big,f:7,r:25,g:14,b:6,a:1,fin:.001});
  for(let i=0;i<14*big;i++)fl({x:x+rand(-1,1),y:y+rand(0,1.5),z:z+rand(-1,1),vx:rand(-4,4),vy:rand(2,8),vz:rand(-4,4),life:rand(.3,.7),s0:1.2*big,s1:3*big,f:2,r:8,g:3.5,b:1.2,a:.9,drag:3,fin:.01});
  for(let i=0;i<24*big;i++)sm({x:x+rand(-1.5,1.5),y:y+rand(0,2),z:z+rand(-1.5,1.5),vx:rand(-5,5),vy:rand(2,9),vz:rand(-5,5),life:rand(4,9),s0:1.5*big,s1:rand(6,10)*big,f:Math.random()<.5?0:1,r:.22,g:.2,b:.18,a:.75,drag:1.4,fin:.08});
  for(let i=0;i<30*big;i++)sm({x,y:y+.3,z,vx:rand(-9,9),vy:rand(5,16),vz:rand(-9,9),life:rand(1,2.5),s0:rand(.06,.14),s1:.1,f:5,r:.25,g:.2,b:.15,a:1,grav:9.8,ground:true,fin:.001,vr:rand(-9,9)});
  for(let i=0;i<10*big;i++)sm({x,y,z,vx:rand(-2,2),vy:rand(6,14),vz:rand(-2,2),life:rand(1.5,3),s0:.6,s1:2.5,f:6,r:(G.dirtC||[.35,.28,.2])[0],g:(G.dirtC||[.35,.28,.2])[1],b:(G.dirtC||[.35,.28,.2])[2],a:.8,grav:6,drag:.6});
  for(let i=0;i<12;i++)fl({x,y:y+.3,z,vx:rand(-12,12),vy:rand(4,14),vz:rand(-12,12),life:rand(.4,1),s0:.06,s1:.04,f:4,r:9,g:5,b:2,a:1,grav:9.8,fin:.001});
  G.addDecal(new V3(x,G.H(x,z),z),G.normal(x,z),3.5*big,true);
  G.flashLight(x,y+1.5,z,30*big,.25);
};
let fLights=[];G.flashLight=function(x,y,z,i,dur){let l=fLights.find(l=>l.t<=0);if(!l)return;l.light.position.set(x,y,z);l.i=i;l.t=dur;l.d=dur};
G.updateFX=function(dt){
  G.fxA.update(dt);G.fxB.update(dt);
  for(const l of fLights){if(l.t>0){l.t-=dt;l.light.intensity=Math.max(0,l.i*(l.t/l.d))}else l.light.intensity=0}
  // casings
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new V3(1,1,1),E=new THREE.Euler();
  G.casings=G.casings.filter(c=>c.t<4);G.casings.forEach((c,i)=>{c.t+=dt;if(!c.rest){c.vy-=9.8*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.rx+=c.wr*dt;const h=c.floor!=null?c.floor:G.H(c.x,c.z);if(c.y<h+.006){c.y=h+.006;c.vy*=-.35;c.vx*=.5;c.vz*=.5;c.wr*=.5;if(Math.abs(c.vy)<.4){c.rest=true;c.rx=Math.PI/2}if(c.t<1.2&&!c.snd){c.snd=1;NMLAU.mech('click')}}}
    E.set(c.rx,c.ry,0);Q.setFromEuler(E);M.compose(new V3(c.x,c.y,c.z),Q,S);G.cas.setMatrixAt(i,M)});
  G.cas.count=G.casings.length;G.cas.instanceMatrix.needsUpdate=true;
  // tracers
  for(const t of G.tracers||[]){if(!t.m.visible)continue}
  // smokes volumes decay
  G.smokes=G.smokes.filter(s=>{s.t-=dt;if(s.emit&&s.t>3&&Math.random()<dt*8)G.smoke(s.x+rand(-s.r*.5,s.r*.5),G.H(s.x,s.z)+.3,s.z+rand(-s.r*.5,s.r*.5),{s:2.2,s1:3,life:9,a:.75,c:.9,vy:.25,drag:.3});if(s.grow)s.r=Math.min(s.rmax,s.r+dt*1.5);return s.t>0});
  // weather
  if(G.wx)G.wx.update(dt);
  if(G.fires)for(const f of G.fires){f.acc=(f.acc||0)+dt;while(f.acc>.06){f.acc-=.06;
      fl({x:f.x+rand(-f.r,f.r),y:f.y+rand(0,.4),z:f.z+rand(-f.r,f.r),vx:rand(-.2,.2),vy:rand(1.2,2.6),vz:rand(-.2,.2),life:rand(.4,.9),s0:rand(.5,1)*f.s,s1:.2*f.s,f:2,r:5,g:2.2,b:.7,a:.9,drag:.5,fin:.05});
      if(Math.random()<.4)G.smoke(f.x,f.y+1.5*f.s,f.z,{s:f.s*1.4,s1:5,life:rand(7,11),a:.55,c:.16,vy:rand(1.5,2.5),vx:G.wind.x,vz:G.wind.z,drag:.15})}
    if(f.light)f.light.intensity=f.li*(.75+Math.random()*.5)}
  if(G.columns)for(const c of G.columns){if(Math.random()<dt*3)G.smoke(c.x+rand(-3,3),c.y,c.z+rand(-3,3),{s:6,s1:4,life:rand(25,35),a:.5,c:c.c,vy:rand(2.5,4),vx:G.wind.x*2,vz:G.wind.z*2,drag:.05})}
};

/* ---------------- weather ---------------- */
function makeWeather(kind){
  if(!kind)return null;const N=kind==='rain'?2200:kind==='snow'?2600:900;
  const pos=new Float32Array(N*(kind==='rain'?6:3)),vel=[];const R=30;
  for(let i=0;i<N;i++)vel.push({x:rand(-R,R),y:rand(0,22),z:rand(-R,R),s:rand(.6,1.4),ph:rand(0,6)});
  let obj;
  if(kind==='rain'){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));obj=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:new THREE.Color(.55,.58,.62),transparent:true,opacity:.35}))}
  else{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));obj=new THREE.Points(g,new THREE.PointsMaterial({color:kind==='snow'?new THREE.Color(1,1,1):new THREE.Color(.8,.68,.5),size:kind==='snow'?.07:.05,transparent:true,opacity:kind==='snow'?.9:.5,map:null,depthWrite:false}))}
  obj.frustumCulled=false;
  return{obj,update(dt){const c=G.cam.position,a=obj.geometry.attributes.position.array,w=G.wind;
    for(let i=0;i<N;i++){const p=vel[i];if(kind==='rain'){p.y-=22*dt*p.s;p.x+=w.x*dt*2;p.z+=w.z*dt*2}else if(kind==='snow'){p.y-=1.1*dt*p.s;p.x+=(Math.sin(p.ph+p.y)*.4+w.x)*dt;p.z+=(Math.cos(p.ph+p.y*.7)*.4+w.z)*dt}else{p.y+=Math.sin(p.ph+p.x*.1)*.2*dt;p.x+=w.x*4*dt*p.s;p.z+=w.z*4*dt*p.s}
      if(p.y<-2)p.y+=24;if(p.y>22)p.y-=24;
      let x=((p.x-c.x+R)%(2*R)+2*R)%(2*R)-R+c.x,z=((p.z-c.z+R)%(2*R)+2*R)%(2*R)-R+c.z,y=c.y-4+p.y;
      if(kind==='rain'){a[i*6]=x;a[i*6+1]=y;a[i*6+2]=z;a[i*6+3]=x+w.x*.06;a[i*6+4]=y+.45;a[i*6+5]=z+w.z*.06}else{a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z}}
    obj.geometry.attributes.position.needsUpdate=true}}}

/* ---------------- props ---------------- */
const P={};
function stoneWall(x,z,len,h,rot,parent,tex='stone'){const g=new THREE.Group();const m=A.mat(tex==='brick'?0xa06a50:0x9a9282,{map:A.tex.stone,r:.92});
  const segs=Math.ceil(len/1.2);for(let i=0;i<segs;i++){const hh=h*(.8+srnd()*.35);const b=A.box(len/segs+.02,hh,.7+srnd()*.15,m,g,(i-(segs-1)/2)*len/segs,hh/2,0);b.rotation.y=(srnd()-.5)*.05}
  place(g,x,z,rot,parent);const w=rot?.4:len/2,d=rot?len/2:.4;return addCol(x,z,w,d,h,'stone')}
function place(g,x,z,rot,parent){g.position.set(x,G.H(x,z)-.05,z);g.rotation.y=rot?Math.PI/2:0;parent.add(g);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
function fence(x,z,len,rot,parent){const g=new THREE.Group(),m=A.mat(0x8a6a48,{map:A.tex.wood,r:.9});const n=Math.round(len/2);
  for(let i=0;i<=n;i++){const p=A.box(.12,1.3,.12,m,g,(i-n/2)*2,.6,0);p.rotation.z=(srnd()-.5)*.1}
  for(const y of[.45,.95]){const r=A.box(len,.1,.05,m,g,0,y,0);r.rotation.z=(srnd()-.5)*.03}
  place(g,x,z,rot,parent);return addCol(x,z,rot?.1:len/2,rot?len/2:.1,1.2,'wood',{soft:true})}
function sandbags(x,z,len,rows,rot,parent){const g=new THREE.Group();const m=A.mat(0xb8a27a,{map:A.tex.burlap,r:.95});
  const geo=A.displace(new THREE.BoxGeometry(.58,.2,.32,3,2,2),.22,3,x);
  for(let r=0;r<rows;r++){const n=Math.floor(len/.56)-(r%2);for(let i=0;i<n;i++){const b=A.mesh(geo,m,g,(i-(n-1)/2)*.56+(srnd()-.5)*.04,.1+r*.19,(srnd()-.5)*.05);b.rotation.y=(srnd()-.5)*.12}}
  place(g,x,z,rot,parent);return addCol(x,z,rot?.2:len/2,rot?len/2:.2,rows*.19+.05,'sand')}
function crate(x,z,s,parent){const g=new THREE.Group();const m=A.mat(0x8a6a40,{map:A.tex.wood,r:.85});A.box(s,s,s,m,g,0,s/2,0);for(const e of[-1,1])A.box(s+.02,.06,.06,A.mat(0x6a4a2a,{map:A.tex.wood}),g,0,s/2+e*s*.4,s/2);place(g,x,z,0,parent);g.rotation.y=srnd()*.4;return addCol(x,z,s/2,s/2,s,'wood')}
function barrel(x,z,parent){const g=new THREE.Group();A.cyl(.32,.3,.95,A.mat(0x5a4632,{map:A.tex.wood,r:.8}),g,0,.47,0,12);for(const y of[.2,.75])A.cyl(.33,.33,.05,A.mat(0x3a3a3a,{m:.7,r:.5}),g,0,y,0,12);place(g,x,z,0,parent);return addCol(x,z,.32,.32,.95,'wood')}
function cart(x,z,rot,parent){const g=new THREE.Group(),m=A.mat(0x7a5a3a,{map:A.tex.wood,r:.9});A.box(2.6,.12,1.4,m,g,0,.85,0);for(const s of[-1,1])A.box(2.6,.4,.06,m,g,0,1.1,s*.68);
  for(const sx of[-.8,.8])for(const s of[-1,1]){const w=A.cyl(.5,.5,.08,m,g,sx,.5,s*.78,14);w.rotation.x=Math.PI/2}const sh=A.box(1.6,.06,.06,m,g,1.9,.75,.3);sh.rotation.z=.15;
  g.rotation.z=srnd()<.4?.25:0;place(g,x,z,rot,parent);return addCol(x,z,rot?.75:1.3,rot?1.3:.75,1.3,'wood')}
function hay(x,z,parent){const g=new THREE.Group();const geo=A.displace(new THREE.SphereGeometry(1.2,12,8),.18,2,x);geo.scale(1,.9,1);A.mesh(geo,A.mat(0xc8a858,{map:A.tex.burlap,r:1}),g,0,.7,0);place(g,x,z,0,parent);G.foliage.push({x,y:G.H(x,z)+.9,z,r:1.1});return addCol(x,z,.9,.9,1.7,'foliage')}
function ruin(x,z,parent,brick){const W=6+srnd()*3,D=5+srnd()*2,h=2.4+srnd()*1.4;const t=brick?'brick':'stone';
  const wall=(cx,cz,len,rot,hh)=>{if(len<.6)return;stoneWall(cx,cz,len,hh,rot,parent,t)};
  wall(x,z-D/2,W*.4,false,h);wall(x+W*.35,z-D/2,W*.3,false,h*.5);wall(x-W/2,z,D,true,h*(.6+srnd()*.4));wall(x+W/2,z-D*.2,D*.6,true,h*.8);wall(x-W*.25,z+D/2,W*.5,false,h*.4);
  const rub=A.mat(0x8a8274,{map:A.tex.stone});for(let i=0;i<6;i++){const r=A.rock(.3+srnd()*.4,i);r.material=rub;r.position.set(x+(srnd()-.5)*W,G.H(x,z)+.1,z+(srnd()-.5)*D);parent.add(r)}
  for(let i=0;i<3;i++){const b=A.box(.15,.15,2.5+srnd()*2,A.mat(0x3a2a1c,{map:A.tex.wood}),parent,x+(srnd()-.5)*W*.6,G.H(x,z)+.3,z+(srnd()-.5)*D*.6);b.rotation.set(srnd()*.5,srnd()*3,srnd()*.6)}}
function hedge(x,z,len,rot,parent,tc){const g=new THREE.Group(),m=A.mat(0xffffff,{vc:1,map:A.tex.leaf,r:.9});const n=Math.ceil(len/1.6);
  for(let i=0;i<n;i++){const geo=A.displace(new THREE.IcosahedronGeometry(1.25,2),.45,.9,x+i);geo.scale(1,1.15,.85);A.vcol(geo,new THREE.Color(tc).offsetHSL(0,0,-.05).getHex(),new THREE.Color(tc).offsetHSL(.03,0,.08).getHex());A.mesh(geo,m,g,(i-(n-1)/2)*1.55,1.1+srnd()*.3,0)}
  place(g,x,z,rot,parent);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*1.55;G.foliage.push({x:x+(rot?0:o),y:G.H(x,z)+1.2,z:z+(rot?o:0),r:1.2})}
  return addCol(x,z,rot?.8:len/2,rot?len/2:.8,2.3,'foliage',{soft:true,hedge:true})}
function wreck(x,z,rot,parent,kind){const g=new THREE.Group(),m=A.mat(kind==='tank'?0x3d4030:0x4a4636,{r:.75,m:.3,map:A.tex.metal}),dk=A.mat(0x1e1d1a,{r:.9});
  if(kind==='tank'){A.box(5.6,1.3,3,m,g,0,.95,0);A.box(5.8,.8,.55,dk,g,0,.45,1.3);A.box(5.8,.8,.55,dk,g,0,.45,-1.3);const t=A.cyl(1.05,1.15,.7,m,g,-.3,1.95,0,10);t.rotation.z=.04;const gun=A.cyl(.08,.1,3.2,m,g,1.6,2.0,0,8);gun.rotation.z=Math.PI/2-.25;g.rotation.z=.04}
  else if(kind==='truck'){A.box(2.2,1.6,2.1,m,g,1.6,1.3,0);A.box(3.4,.3,2.2,m,g,-.9,.9,0);for(const s of[-1,1])for(const xx of[1.6,-1.6]){const w=A.cyl(.45,.45,.3,dk,g,xx,.45,s*1.0,12);w.rotation.x=Math.PI/2}g.rotation.x=.08}
  else{A.box(4.8,1,2.4,m,g,0,.9,0);A.box(2.4,.8,2.2,m,g,-.4,1.8,0)}
  g.traverse(o=>{if(o.isMesh)o.material=o.material===dk?dk:A.mat(0x2a2620,{r:.8,m:.4,map:A.tex.metal})});
  place(g,x,z,rot,parent);const hw=kind==='tank'?2.9:2.4,hd=1.55;return addCol(x,z,rot?hd:hw,rot?hw:hd,kind==='tank'?2.3:2.4,'metal')}
function wire(x,z,len,parent){const g=new THREE.Group(),pm=A.mat(0x4a3a2a,{map:A.tex.wood}),wm=A.mat(0x6a645c,{map:A.tex.wire,tr:true,at:.4,side:THREE.DoubleSide,m:.6,r:.6});
  const n=Math.ceil(len/2.5);for(let i=0;i<n;i++){const ox=(i-(n-1)/2)*2.5;for(const s of[-1,1]){const p=A.box(.07,1.4,.07,pm,g,ox+s*.3,.5,0);p.rotation.z=s*.5;p.rotation.y=.4*s}
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1),wm);q.position.set(ox,.5,0);q.rotation.y=(srnd()-.5)*.4;g.add(q);const q2=q.clone();q2.rotation.x=Math.PI/2.3;q2.position.y=.45;g.add(q2)}
  place(g,x,z,false,parent);G.wire.push({x0:x-len/2,x1:x+len/2,z0:z-1,z1:z+1})}
function stakes(x,z,len,parent){const g=new THREE.Group(),m=A.mat(0x8a6a48,{map:A.tex.wood});const n=Math.floor(len/.8);for(let i=0;i<n;i++){const s=A.cyl(.0,.06,1.8,m,g,(i-(n-1)/2)*.8+(srnd()-.5)*.2,.6,(srnd()-.5)*.3,6);s.rotation.x=-.75}place(g,x,z,false,parent);G.wire.push({x0:x-len/2,x1:x+len/2,z0:z-.8,z1:z+.6,stakes:1})}
function tent(x,z,parent,c){const g=new THREE.Group();const geo=new THREE.ConeGeometry(2.6,3.2,8,1,true);A.mesh(geo,A.mat(c,{map:A.tex.fabric,side:THREE.DoubleSide,r:1}),g,0,1.6,0);A.cyl(.05,.05,3.6,A.mat(0x6a4a2a),g,0,1.8,0,5);place(g,x,z,false,parent);addCol(x,z,1.6,1.6,2.5,'foliage')}
function banner(x,z,parent,c){const g=new THREE.Group();A.cyl(.04,.05,5,A.mat(0x5a3a20,{map:A.tex.wood}),g,0,2.5,0,6);
  const geo=new THREE.PlaneGeometry(1.3,1.8,10,6);geo.translate(.65,0,0);const m=A.mat(c,{map:A.tex.fabric,side:THREE.DoubleSide,r:1}).clone();
  m.onBeforeCompile=s=>{s.uniforms.uTime=G.windU;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat k=position.x+.65;transformed.z+=sin(uTime*4.+position.x*3.)*.18*k;transformed.y+=sin(uTime*3.+position.x*2.)*.04*k;')};
  const f=A.mesh(geo,m,g,.05,4.0,0);place(g,x,z,false,parent);f.rotation.y=Math.atan2(G.wind.x,G.wind.z)-Math.PI/2}
P.stoneWall=stoneWall;
/* ---------------- island dressing: hill forests, boulders, pier, lighthouse, distant islands ---------------- */
function islandDressing(war,era,ter,W,tc,q){
  const inBox=(x,z)=>Math.abs(x)<104&&z>-120&&z<80;
  const kinds={broad:['broad','pine'],mixed:['broad','pine'],olive:['olive'],palm:['palm'],pine:[ter.snow?'snowpine':'pine'],dead:['dead','pine'],jungle:['broad','jpalm','broad'],acacia:['acacia'],none:[]}[ter.trees]||[];
  if(kinds.length){const protos=[];for(const k of kinds)for(let v=0;v<2;v++)protos.push({k,...A.tree(k,tc,Math.floor(srnd()*1e6)+7),mats:[]});
    const n=Math.floor((ter.tn*5+60)*q.veg*9);let placed=0;
    for(let i=0;i<n*4&&placed<n;i++){const far=srnd()<.8,x=far?(srnd()-.5)*3000:(srnd()-.5)*600,z=far?-1200+srnd()*1300:-270+srnd()*380;if(inBox(x,z))continue;const c=G.coast(x,z);if(c>.8)continue;const h=G.H(x,z);if(h<1.2||h>190)continue;
      const cl=A.fbm2(x*.018+3,z*.018+11,3);if(cl<.42)continue;if(G.trackD(x,z)<5)continue;const sl=Math.hypot(G.H(x+1.5,z)-h,G.H(x,z+1.5)-h)/1.5;if(sl>.7)continue;
      const p=protos[Math.floor(srnd()*protos.length)],s=.85+srnd()*.6;p.mats.push(mtx(x,h-.1,z,srnd()*6.28,s));placed++}
    protos.forEach(p=>instanceProto(p.g,p.mats,W))}
  // boulders on hills and along the shore
  {const geo=new THREE.IcosahedronGeometry(1,1),pa=geo.attributes.position;for(let i=0;i<pa.count;i++){const v=new V3().fromBufferAttribute(pa,i);v.multiplyScalar(.75+A.fbm2(v.x*2+3,v.y*2+v.z,2)*.55);pa.setXYZ(i,v.x,v.y*.7,v.z)}geo.computeVertexNormals();
    const rm=A.mat(ter.snow?0x8a8a88:ter.dry?0x9a8466:0x6e6b64,{map:A.tex.stone,r:.92}),N=Math.floor(150*q.veg+40)*4,im=new THREE.InstancedMesh(geo,rm,N),M4=new THREE.Matrix4();let k=0;
    for(let i=0;i<N*5&&k<N;i++){const far=srnd()<.7,x=far?(srnd()-.5)*3000:(srnd()-.5)*620,z=far?-1200+srnd()*1320:-280+srnd()*400;if(inBox(x,z)&&srnd()<.85)continue;const c=G.coast(x,z),h=G.H(x,z);if(c>.95||h<G.SEA-1.5)continue;const shore=c>.8;if(!shore&&srnd()<.4)continue;
      const s=(shore?.6+srnd()*1.6:.8+srnd()*2.8);M4.compose(new V3(x,h-s*.25,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(srnd(),srnd()*6,srnd()*.4)),new V3(s,s*(.6+srnd()*.6),s*(.8+srnd()*.5)));im.setMatrixAt(k++,M4);
      if(inBox(x,z)&&s>1.2)addCol(x,z,s*.8,s*.8,s*.9,'stone')}
    im.count=k;im.castShadow=im.receiveShadow=true;W.add(im);
    // rock outcrops and crags breaking through the hillsides
    const N2=Math.floor(900*q.veg+200),im2=new THREE.InstancedMesh(geo,rm,N2);let k2=0;
    for(let i=0;i<N2*12&&k2<N2;i++){const x=(srnd()-.5)*3000,z=-1200+srnd()*1320;if(inBox(x,z))continue;const h=G.H(x,z);if(h<6||G.coast(x,z)>.8)continue;
      const o=A.fbm2(x*.02+77,z*.02-41,3),hi=A.fbm2(x*.012,z*.012+5,3);if(o<.64&&!(h>90&&hi>.5))continue;
      const s=2+srnd()*6;M4.compose(new V3(x,h-s*.35,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(srnd()*.5,srnd()*6,srnd()*.5)),new V3(s*(.8+srnd()*.6),s*(.5+srnd()*.9),s*(.8+srnd()*.5)));im2.setMatrixAt(k2++,M4)}
    im2.count=k2;im2.castShadow=im2.receiveShadow=true;W.add(im2)}
  // a wooden pier on the friendly beach
  {const wd=A.mat(0x6a5238,{map:A.tex.wood,r:.9});let px=38,pz=60;for(let z=60;z<140;z+=.5)if(G.H(px,z)<G.SEA+.2){pz=z;break}
    const g=new THREE.Group();for(let i=0;i<14;i++){const z=pz-6+i*2.2;A.box(3.2,.16,2.1,wd,g,px,G.SEA+1.25,z);for(const s of[-1.4,1.4])A.cyl(.13,.15,5,wd,g,px+s,G.SEA-1.2,z,6)}W.add(g);G.pier={x:px,z:pz+22}}
  // a lighthouse or watchtower on a headland
  {let best=null;for(let a=0;a<60&&!best;a++){const x=170+a*12;for(let z=40;z<160;z+=2){const c=G.coast(x,z),h=G.H(x,z);if(c>.74&&c<.86&&h>1.5){best={x,z,h}}else if(best||h<G.SEA)break}}
    if(best){const g=new THREE.Group(),st=A.mat(war.era>=2?0xe8e4da:0x8a8478,{map:A.tex.stone,r:.85}),rd=A.mat(0x9a2a22,{r:.7});
      if(war.era>=2){A.cyl(1.6,2.3,16,st,g,0,8,0,14);A.cyl(1.62,1.62,2.2,rd,g,0,11,0,14);A.cyl(1.2,1.2,2,A.mat(0xfff0c0,{em:0xffd890,ei:1.2}),g,0,17,0,12);const r=new THREE.Mesh(new THREE.ConeGeometry(1.6,1.8,12),rd);r.position.y=18.9;g.add(r)}
      else{A.cyl(2.2,2.8,10,st,g,0,5,0,8);for(let i=0;i<8;i++){const a=i*Math.PI/4;A.box(.7,.9,.7,st,g,Math.sin(a)*2.1,10.4,Math.cos(a)*2.1)}}
      g.position.set(best.x,best.h-.3,best.z);W.add(g)}}
  // distant islands on the horizon
  {const gm=A.mat(ter.snow?0x8a9090:ter.dry?0x8a7a5a:0x4a5e3a,{r:1});for(let i=0;i<6;i++){const ang=srnd()*6.28,d=3400+srnd()*2200,r=250+srnd()*500,h=60+srnd()*220;
    const geo=new THREE.ConeGeometry(r,h,18,3),pa=geo.attributes.position;for(let j=0;j<pa.count;j++){const y=pa.getY(j);if(y>-h/2+.1){const f=.7+srnd()*.6;pa.setX(j,pa.getX(j)*f);pa.setZ(j,pa.getZ(j)*f);pa.setY(j,y+(srnd()-.5)*h*.15)}}geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,gm);m.position.set(Math.cos(ang)*d,G.SEA+h/2-6,-45+Math.sin(ang)*d);m.scale.z=.6+srnd()*.6;W.add(m)}}
}

/* ---------------- grass ---------------- */
function makeGrass(ter,count,parent){
  if(!count)return;const blades=10,pos=[],col=[],nor=[];
  for(let b=0;b<blades;b++){const a=b/blades*Math.PI+srnd(),h=.22+srnd()*.32,w=.022,ox=(srnd()-.5)*.5,oz=(srnd()-.5)*.5,bend=(srnd()-.5)*.22;const cx=Math.cos(a)*w,cz=Math.sin(a)*w,tx=Math.cos(a+1.57)*bend,tz=Math.sin(a+1.57)*bend;
    const v=[[ox-cx,0,oz-cz],[ox+cx,0,oz+cz],[ox+cx*.6+tx*.5,h*.55,oz+cz*.6+tz*.5],[ox-cx*.6+tx*.5,h*.55,oz-cz*.6+tz*.5],[ox+tx,h,oz+tz]];
    const tri=[0,1,2,0,2,3,3,2,4];for(const i of tri){pos.push(...v[i]);const k=v[i][1]/h;col.push(.35+k*.65,.35+k*.65,.35+k*.65);nor.push(0,1,0)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  const base=new THREE.Color(ter.g[1]).lerp(new THREE.Color(ter.dry?0xc8b878:0x9ab050),.35);
  const m=new THREE.MeshStandardMaterial({color:base.convertSRGBToLinear(),vertexColors:true,side:THREE.DoubleSide,roughness:.85});
  m.onBeforeCompile=s=>{s.uniforms.uTime=G.windU;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
  #else
  vec3 ip=vec3(0.);
  #endif
  float wv=sin(uTime*1.7+ip.x*.21+ip.z*.13)+.5*sin(uTime*3.1+ip.x*.7);transformed.x+=wv*position.y*position.y*.22;transformed.z+=wv*position.y*position.y*.12;`)};
  const im=new THREE.InstancedMesh(g,m,count);const M=new THREE.Matrix4(),C=new THREE.Color();let n=0;
  for(let i=0;i<count*3&&n<count;i++){const wide=i%5<2,x=(srnd()-.5)*(wide?440:204),z=wide?-240+srnd()*320:-110+srnd()*192;const dens=A.fbm2(x*.04+3,z*.04,3);if(dens<.45-ter.grass*.15)continue;
    if(G.blocked(x,z,.4))continue;if(G.trackD&&G.trackD(x,z)<2.4)continue;const h=G.H(x,z);if(L.sea&&(h<G.SEA+.5||G.coast(x,z)>.72))continue;if(L.trenches.some(t=>Math.abs(z-G.trenchZ(t,x))<2.2))continue;
    const s=.8+srnd()*.5;M.compose(new V3(x,h-.02,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,srnd()*6.28,0)),new V3(s,s*(.6+dens*1.1),s));im.setMatrixAt(n,M);
    {const pz=A.fbm2(x*.012+4,z*.012-9,3),fz=A.fbm2(x*.05-2,z*.05+6,2),l=.75+srnd()*.4;C.setRGB(l,l,l);
      if(pz>.55)C.multiply(new THREE.Color(1.18,1.05,.62).lerp(new THREE.Color(1,1,1),1-Math.min(1,(pz-.55)*4)));else if(pz<.42)C.multiply(new THREE.Color(.78,1.02,.8).lerp(new THREE.Color(1,1,1),1-Math.min(1,(.42-pz)*4)));
      if(fz>.7&&srnd()<.25)C.setRGB(...[[1.6,1.5,.5],[1.5,1.4,1.4],[1.2,.6,1.4],[1.6,.7,.5]][Math.floor(srnd()*4)])}
    im.setColorAt(n,C);n++}
  im.count=n;im.receiveShadow=true;im.castShadow=false;parent.add(im);
}

/* ---------------- build ---------------- */
G.wind=new V3(1,0,.3);G.windU={value:0};
G.build=async function(war,progress,menu){
  const tick=async(s)=>{progress&&progress(s);await new Promise(r=>setTimeout(r,0))};
  if(G.world){G.scene.remove(G.world);G.world.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose()})}
  const era=ERAS[war.era],ter=TER[war.t],tod=TOD[war.tod],q=G.quality();
  seed=Math.floor((war.s+5000)*97+war.n.length*13+(war.battle?(war.bi+1)*7919+war.battle.n.length*31:0))%2147483646||7;
  G.war=war;G.ter=ter;G.tod=tod;G.eraD=era;G.wire=[];G.cols=[];G.cg=new Map();G.foliage=[];G.smokes=[];G.fires=[];G.columns=[];
  const W=G.world=new THREE.Group();G.scene.add(W);
  const tac=war.tac;
  L={relief:ter.relief*(tac==='trench'?.4:1),craters:[],trenches:[],flat:[],sea:true,blds:[],fox:[]};G.SEA=-.55;
  if(['phalanx','legion','shieldwall','knights','volley','horde'].includes(tac))L.flat.push({z:-20,w:80,k:.35});
  if(tac==='trench'){L.trenches.push({z:34,dir:1,depth:1.7,ph:0},{z:-78,dir:-1,depth:1.7,ph:2.1});for(let i=0;i<55;i++){const r=1.6+srnd()*3.4;L.craters.push({x:(srnd()-.5)*160,z:-70+srnd()*98,r,d:r*.42,rim:.35})}}
  if(tac==='maneuver'||(war.era>=4&&tac!=='trench'))for(let i=0;i<18;i++){const r=1.5+srnd()*2.5;L.craters.push({x:(srnd()-.5)*150,z:-80+srnd()*100,r,d:r*.35,rim:.3})}
  L.craters=L.craters.filter(c=>!L.trenches.some(t=>Math.abs(c.z-t.z)<c.r+3));
  await tick('Shaping the ground');
  // sky and light
  const el=tod.el*Math.PI/180,az=tod.az*Math.PI/180;const sunDir=new V3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).normalize();G.sunDir=sunDir;
  const sky=makeSky();const su=sky.material.uniforms;su.sunDir.value.copy(sunDir);su.zen.value.setRGB(...tod.zen);su.hor.value.setRGB(...tod.hor);su.sunCol.value.setRGB(...tod.sun);su.cloud.value=tod.cloud;su.over.value=tod.over;G.sky=sky;
  // environment map from sky
  const envScene=new THREE.Scene();{const eg=new THREE.SphereGeometry(500,48,24),pa=eg.attributes.position,cols=new Float32Array(pa.count*3),c=new THREE.Color(),zc=new THREE.Color(...tod.zen),hc=new THREE.Color(...tod.hor),sc2=new THREE.Color(...tod.sun),gc=new THREE.Color(...tod.hor).multiplyScalar(.28).lerp(new THREE.Color(.16,.13,.09),.5),dv=new V3();
    for(let i=0;i<pa.count;i++){dv.fromBufferAttribute(pa,i).normalize();const h=dv.y;if(h>=0)c.copy(hc).lerp(zc,Math.pow(h,.42));else c.copy(hc).lerp(gc,Math.min(1,-h*4));
      const sd=Math.max(0,dv.dot(sunDir));c.r+=sc2.r*(Math.pow(sd,5)*.25+Math.pow(sd,40)*1.2)*(1-tod.over*.75);c.g+=sc2.g*(Math.pow(sd,5)*.25+Math.pow(sd,40)*1.2)*(1-tod.over*.75);c.b+=sc2.b*(Math.pow(sd,5)*.25+Math.pow(sd,40)*1.2)*(1-tod.over*.75);
      if(tod.over){const l=(c.r+c.g+c.b)/3;c.r+=(l-c.r)*.4*tod.over;c.g+=(l-c.g)*.4*tod.over;c.b+=(l-c.b)*.4*tod.over}
      cols[i*3]=Math.min(c.r,2);cols[i*3+1]=Math.min(c.g,2);cols[i*3+2]=Math.min(c.b,2)}
    eg.setAttribute('color',new THREE.BufferAttribute(cols,3));envScene.add(new THREE.Mesh(eg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false})))}
  if(!G.pmrem)G.pmrem=new THREE.PMREMGenerator(G.R);if(G.envRT)G.envRT.dispose();G.envRT=G.pmrem.fromScene(envScene,.04,.1,2000);
  G.scene.environment=G.envRT.texture;W.add(sky);
  const fogC=new THREE.Color(...tod.hor).multiplyScalar(tod.over?.95:.9);G.scene.fog=new THREE.FogExp2(fogC,tod.fog*(war.wx==='dust'?1.6:1)*(menu?.8:1)*(!menu&&G.div&&G.div.far?(G.div.start==='pilot'?.07:G.div.start==='air'?.2:.3):1));G.cam.far=(!menu&&G.div&&G.div.far)?12000:6000;G.cam.near=(!menu&&G.div&&G.div.start==='pilot')?.06:.03;G.cam.updateProjectionMatrix();G.scene.background=fogC;
  const sun=G.sun=new THREE.DirectionalLight(new THREE.Color(...tod.sun),tod.sunI*.9);sun.castShadow=true;const sc=sun.shadow.camera;{const SR=q.sh>=4096?80:q.sh>=2048?60:48;sc.left=sc.bottom=-SR;sc.right=sc.top=SR}sc.near=1;sc.far=360;
  sun.shadow.mapSize.set(q.sh,q.sh);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;W.add(sun);W.add(sun.target);
  const hemi=new THREE.HemisphereLight(new THREE.Color(...tod.zen),new THREE.Color(ter.g[0]).convertSRGBToLinear(),tod.amb*.5);W.add(hemi);
  fLights=[];for(let i=0;i<3;i++){const l=new THREE.PointLight(new THREE.Color(1,.7,.4),0,40,2);W.add(l);fLights.push({light:l,t:0})}
  G.wind.set(rand(-1,1),0,rand(-1,1)).normalize().multiplyScalar(tod.over?1.4:.8);
  const gc=new THREE.Color(ter.g[0]).convertSRGBToLinear();G.dirtC=[gc.r*1.4,gc.g*1.3,gc.b*1.2];
  // terrain
  await tick('Laying out the battlefield');
  // props first need H (independent of props). Build colliders, then terrain mesh
  const tc=new THREE.Color(ter.trees==='pine'&&ter.snow?0x2a3d2c:war.t==='jungle'?0x2f5a1e:war.t==='forest'?0x3a5a26:ter.dry?0x6a7238:0x4a6a2a).getHex();
  layoutProps(war,era,ter,W,tc);
  await tick('Raising the terrain');
  G.ground=buildTerrain(ter);W.add(G.ground);
  if(L.sea){const wg=new THREE.PlaneGeometry(26000,26000,320,320);wg.rotateX(-Math.PI/2);const wm=new THREE.MeshStandardMaterial({color:A.lin(war.t==='desert'?0x2e5a5e:0x2a4650),roughness:.07,metalness:.3,transparent:true,opacity:.9,polygonOffset:true,polygonOffsetFactor:3,polygonOffsetUnits:6});
    wm.onBeforeCompile=sh=>{sh.uniforms.uT=G.windU;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat a1=position.x*.08+uT*1.1,a2=position.z*.13+uT*.8+position.x*.03;objectNormal=normalize(vec3(-cos(a1)*.0144-cos(a2)*.0055,1.,-cos(a2)*.0182));').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=sin(a1)*.18+sin(a2)*.14;')};
    const wmesh=new THREE.Mesh(wg,wm);wmesh.position.set(0,G.SEA,-45);wmesh.receiveShadow=true;W.add(wmesh);G.water=wmesh;islandDressing(war,era,ter,W,tc,q)}else G.water=null;
  // trench dressing
  for(const t of L.trenches)trenchDressing(t,W,war);
  await tick('Planting vegetation');
  vegetation(war,ter,W,tc,q);
  makeGrass(ter,Math.floor(q.grass*ter.grass*1.65*(menu?.7:1)),W);shoreFoam(W);
  buildCover();{const t0=performance.now();bakeContactAO();G._aoMs=performance.now()-t0}
  // ambience: smoke columns from distant fires
  const nc=war.era>=2?3:1;for(let i=0;i<nc;i++){const a=rand(-1.2,1.2);G.columns.push({x:Math.sin(a)*rand(120,180),y:rand(0,6),z:-Math.cos(a)*rand(120,170),c:war.era>=4?.12:.3})}
  // weather
  G.wx=makeWeather(war.wx);if(G.wx)W.add(G.wx.obj);
  G.clouds=null;if(!menu&&war.era>=4)makeClouds(W,tod,fogC);
  // fx meshes
  W.add(G.fxA.mesh,G.fxB.mesh,G.decals,G.scorch,G.cas);G.fxA.ps.length=0;G.fxB.ps.length=0;G.decals.count=0;G.scorch.count=0;G.casings=[];
  const lc=new THREE.Color(...tod.sun).multiplyScalar(.35*tod.sunI/3).add(new THREE.Color(...tod.hor).multiplyScalar(.55));G.fxA.u.light.value.copy(lc);
  [G.fxA,G.fxB].forEach(s=>{s.u.fogColor.value.copy(fogC);s.u.fogDensity.value=G.scene.fog.density});
  for(const f of G.fires){if(G.fires.indexOf(f)<2){f.light=new THREE.PointLight(new THREE.Color(1,.55,.25),0,18,2);f.light.position.set(f.x,f.y+1.2,f.z);f.li=6;W.add(f.light)}}
  G.U.exposure.value=tod.over?1.15:tod.el<12?1.05:.82;G.U.tint.value.set(1,1,1);
  if(war.era<=1)G.U.tint.value.set(1.03,1,.94);if(war.t==='mud')G.U.tint.value.set(.96,.98,1.02);
  G.U.sat.value=war.tac==='trench'?.75:war.era>=4?.9:1.05;
  await tick('Ready');
};
function vegetation(war,ter,W,tc,q){
  const kinds={broad:['broad'],mixed:['broad','pine'],olive:['olive'],palm:['palm'],pine:[ter.snow?'snowpine':'pine'],dead:['dead'],jungle:['broad','jpalm','broad'],acacia:['acacia'],none:[]}[ter.trees]||[];
  const rj=srnd()*6;G.route=[[-86,68+Math.sin(rj)*3],[-60,70],[-36,66+Math.sin(rj*2)*3],[-16,60],[-2,54],[3,47]];
  const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
  const onRoute=(x,z)=>{for(let i=1;i<G.route.length;i++)if(segD(x,z,G.route[i-1],G.route[i])<7.5)return true;return(war.era===3&&Math.abs(z-70)<7&&x<10)||(war.era===6&&Math.hypot(x-3,z-50)<16)};
  const n=Math.floor(ter.tn*q.veg*(war.tac==='guerrilla'?1.4:1)*(war.t==='jungle'?1.4:2));
  if(kinds.length){const protos=[];for(const k of kinds)for(let v=0;v<3;v++)protos.push({k,...A.tree(k,tc,Math.floor(srnd()*1e6)+1),mats:[]});
    for(let i=0;i<n;i++){let x,z,ok=false;for(let a=0;a<8&&!ok;a++){x=(srnd()-.5)*(i%3?190:470);z=i%3?-115+srnd()*190:-250+srnd()*330;ok=!G.blocked(x,z,2)&&!(Math.abs(x)<14&&z>26&&z<58)&&!L.trenches.some(t=>Math.abs(z-G.trenchZ(t,x))<4)&&!(war.tac!=='guerrilla'&&Math.abs(x)<35&&z>-70&&z<30&&srnd()<.75)&&!onRoute(x,z)&&!(L.sea&&(G.H(x,z)<.4||G.coast(x,z)>.74))}
      if(!ok)continue;const p=protos[Math.floor(srnd()*protos.length)],s=.8+srnd()*.5;p.mats.push(mtx(x,G.H(x,z)-.1,z,srnd()*6.28,s));
      if(p.rad)addCol(x,z,p.rad*s,p.rad*s,p.h*s,'wood');if(p.k!=='dead')G.foliage.push({x,y:G.H(x,z)+p.h*s*.75,z,r:2.2*s})}
    protos.forEach(p=>instanceProto(p.g,p.mats,W))}
  // bushes and ferns
  const bk=ter.dry?'bush':war.t==='jungle'||war.t==='forest'?'fern':'bush';const nb=Math.floor((war.t==='jungle'?160:war.tac==='guerrilla'?90:ter.grass?40:ter.snow?12:20)*q.veg);
  if(nb&&!(ter.snow&&war.t!=='snow')){const protos=[0,1,2].map(i=>({...A.tree(bk,tc,i*977+5),mats:[]}));const pb=[0,1].map(i=>({...A.tree('bush',tc,i*311+9),mats:[]}));
    for(let i=0;i<nb;i++){const x=(srnd()-.5)*180,z=-105+srnd()*170;if(G.blocked(x,z,.8)||(Math.abs(x)<6&&z>36)||onRoute(x,z)||(L.sea&&G.H(x,z)<.3))continue;if(L.trenches.some(t=>Math.abs(z-G.trenchZ(t,x))<2.5))continue;
      const p=(war.t==='jungle'&&srnd()<.4?pb:protos)[Math.floor(srnd()*2.99)%2];const s=.8+srnd()*.9;p.mats.push(mtx(x,G.H(x,z),z,srnd()*6.28,s));G.foliage.push({x,y:G.H(x,z)+.7*s,z,r:1*s})}
    protos.concat(pb).forEach(p=>instanceProto(p.g,p.mats,W,true))}
  // rocks
  const nr=Math.floor((ter.rocky?60:ter.snow?14:ter.dry?18:8)*q.veg);if(nr){const protos=[0,1,2,3].map(i=>({m:A.rock(1,i*13+1),mats:[]}));
    for(let i=0;i<nr;i++){const x=(srnd()-.5)*180,z=-105+srnd()*165;if(G.blocked(x,z,1.5)||(Math.abs(x)<8&&z>30))continue;const s=ter.rocky?.6+srnd()*2.2:.4+srnd()*1.4;const p=protos[i%4];p.mats.push(mtx(x,G.H(x,z)+s*.1,z,srnd()*6.28,s));if(s>.7)addCol(x,z,s*.85,s*.85,s*.95,'stone')}
    protos.forEach(p=>{const g=new THREE.Group();g.add(p.m);instanceProto(g,p.mats,W)})}
}
function trenchDressing(t,W,war){
  const plank=A.mat(0x6a5038,{map:A.tex.wood,r:.95}),bagM=A.mat(0x7d6c4e,{map:A.tex.burlap,r:.97}),bagG=(()=>{const g=new THREE.BoxGeometry(.56,.2,.32,8,3,4),pa=g.attributes.position,v=new V3();for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i);const ex=Math.abs(v.x)/.28,ey=Math.abs(v.y)/.1,ez=Math.abs(v.z)/.16;const k=1-.32*Math.pow(Math.max(ex,ez),3)*(.5+.5*ey);v.y*=k;const kk=1-.12*Math.pow(ey,2)*Math.max(ex,ez);v.x*=kk;v.z*=kk;pa.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return A.displace(g,.08,4,t.z)})();
  const pm=[],bm=[],dm=[],rm=[];
  for(let x=-88;x<=88;x+=.6){const z=G.trenchZ(t,x),z2=G.trenchZ(t,x+.6),ang=Math.atan2(z2-z,.6);
    const fz=z-t.dir*1.75,h=G.H(x,fz);if(srnd()<.96)for(let r=0;r<2;r++)bm.push(mtx(x+(srnd()-.5)*.05,h+.08+r*.18,fz+(srnd()-.5)*.1,-ang+(srnd()-.5)*.15));
    if((Math.round(x/.6))%2===0){dm.push(mtx(x,G.H(x,z)+.04,z,-ang))}
    for(const s of[-1,1]){const zz=z+s*(s===-t.dir?1.05:.58);const hh=G.H(x,z+s*(s===-t.dir?.8:.3));rm.push(mtx(x,hh+.55,zz,-ang,1,1))}}
  {const bg=new THREE.Group();A.mesh(bagG,bagM,bg);instanceProto(bg,bm,W)}
  const duck=new THREE.Group();for(const s of[-1,1])A.box(.6,.06,.08,plank,duck,0,.03,s*.3);for(let i=0;i<4;i++)A.box(.1,.04,.7,plank,duck,(i-1.5)*.15,.08,0);instanceProto(duck,dm,W);
  const rev=new THREE.Group();A.box(.62,1.1,.05,plank,rev,0,0,0);instanceProto(rev,rm,W);
  // dugout supports and ladders
  for(let i=0;i<8;i++){const x=-60+i*17+srnd()*4,z=G.trenchZ(t,x);const lad=new THREE.Group();for(const s of[-1,1])A.box(.05,2.4,.05,plank,lad,s*.22,1.1,0);for(let k=0;k<6;k++)A.box(.44,.04,.04,plank,lad,0,.2+k*.38,0);lad.position.set(x,G.H(x,z),z-t.dir*.48);lad.rotation.x=-t.dir*.35;W.add(lad);lad.traverse(o=>{if(o.isMesh)o.castShadow=true})}
}
/* ---------------- places to fight from: foxholes, bunkers and little houses ----------------
   walls are built from box colliders with real gaps, so you can walk in through the door and shoot out of the windows or the firing slit.
   pieces above an opening are flagged hi (you pass under them); floors are flagged floor (you stand on them, nobody is pushed off them). */
function colAbs(x0,x1,z0,z1,y0,y1,mat,o={}){const c=addCol((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,mat,o);c.y0=y0;c.y1=y1;c.h=y1-(o.base!=null?o.base:y0+.4);return c}
function siteOK(x,z,hw,hd,maxStep){if(Math.abs(x)<9&&z>28)return null;if(G.blocked(x,z,Math.max(hw,hd)+1.6))return null;
  if(L.trenches.some(t=>Math.abs(z-G.trenchZ(t,x))<hd+4))return null;if(L.craters.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+Math.max(hw,hd)+1))return null;
  if((L.blds||[]).some(b=>x+hw+3>b.x0&&x-hw-3<b.x1&&z+hd+3>b.z0&&z-hd-3<b.z1))return null;
  let lo=1e9,hi=-1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const h=G.H(x+i*hw,z+j*hd);lo=Math.min(lo,h);hi=Math.max(hi,h);if(L.sea&&(h<G.SEA+.6||G.coast(x+i*hw,z+j*hd)>.72))return null}
  return hi-lo>maxStep?null:{lo,hi}}
// walls with openings. ops per side: [offset along the wall, width, bottom, top] above the floor
function shell(x,z,hw,hd,H,th,lo,base,mat,W,ops,g){
  const seg=(axis,fixed,a,b,y0,y1)=>{if(b-a<.03||y1-y0<.03)return;const yy0=y0<=0?lo-.4:base+y0,yy1=base+y1;
    const [x0,x1,z0,z1]=axis==='x'?[a,b,fixed-th/2,fixed+th/2]:[fixed-th/2,fixed+th/2,a,b];
    colAbs(x0,x1,z0,z1,yy0,yy1,mat.k,{hi:y0>0,bld:1,base});A.box(x1-x0,yy1-yy0,z1-z0,mat.m,g,(x0+x1)/2,(yy0+yy1)/2,(z0+z1)/2)};
  const wall=(axis,fixed,from,to,list,c0)=>{let cur=from;for(const[o,w,y0,y1]of(list||[]).slice().sort((p,q)=>p[0]-q[0])){const a=c0+o-w/2,b=c0+o+w/2;seg(axis,fixed,cur,a,0,H);seg(axis,fixed,a,b,0,y0);seg(axis,fixed,a,b,y1,H);cur=b}seg(axis,fixed,cur,to,0,H)};
  wall('x',z-hd+th/2,x-hw,x+hw,ops.n,x);wall('x',z+hd-th/2,x-hw,x+hw,ops.s,x);
  wall('z',x-hw+th/2,z-hd+th,z+hd-th,ops.w,z);wall('z',x+hw-th/2,z-hd+th,z+hd-th,ops.e,z);
  colAbs(x-hw+th,x+hw-th,z-hd+th,z+hd-th,lo-.4,base,mat.k,{floor:1,bld:1,base});
  L.blds.push({x0:x-hw,x1:x+hw,z0:z-hd,z1:z+hd})}
const BMAT={};function bmat(hex,tex,k){const key=hex+k;return BMAT[key]||(BMAT[key]={m:A.mat(hex,{map:A.tex[tex],r:.92}),k})}
// a small house: door at the back, windows all round, a pitched (or, in hot dry country, flat) roof
function house(x,z,face,W,war){const e=war.era,hot=['desert','sand'].includes(war.t)&&e<6||e===0;
  const hw=2.6+srnd()*.8,hd=2.1+srnd()*.5,H=hot?2.6:2.7,th=.3,s=siteOK(x,z,hw,hd,.42);if(!s)return false;const base=s.hi+.06;
  const wallM=hot?bmat(0xb9a07a,'stone','stone'):e===1?bmat(0x9a9282,'stone','stone'):e<=3?bmat(srnd()<.5?0xd6cbb2:0x9a9282,'stone','stone'):bmat(srnd()<.6?0xa06a50:0xcfc4ad,'stone','stone');
  const g=new THREE.Group();W.add(g);const win=(o)=>[o,.95,.95,1.95],door=(o)=>[o,1.05,0,2.1];const f=face<0?'n':'s',b=face<0?'s':'n';
  const ops={[f]:[win(-hw*.45),win(hw*.45)],[b]:[door(-hw*.35+srnd()*.4),win(hw*.45)],w:[win(0)],e:[win((srnd()-.5)*.6)]};
  shell(x,z,hw,hd,H,th,s.lo,base,wallM,W,ops,g);
  A.box(hw*2-th*2,.08,hd*2-th*2,A.mat(e<=1?0x6a5a44:0x7a5a3a,{map:A.tex.wood,r:.9}),g,x,base-.04,z);
  if(hot){A.box(hw*2+.3,.3,hd*2+.3,wallM.m,g,x,base+H+.15,z);colAbs(x-hw-.15,x+hw+.15,z-hd-.15,z+hd+.15,base+H,base+H+.3,'stone',{hi:1,bld:1,base});
    for(let i=0;i<3;i++)A.box(.12,.12,hd*2+.6,A.mat(0x5a4632,{map:A.tex.wood}),g,x-hw*.6+i*hw*.6,base+H-.1,z)}
  else{const rh=1.5+srnd()*.4,ov=.35,run=hd+ov,ang=Math.atan2(rh,run),len=Math.hypot(rh,run)+.05;
    const roofM=A.mat(e===1?0xa48a52:e<=3?0x8a4a34:srnd()<.5?0x7a4434:0x4a4e55,{map:e===1?A.tex.burlap:A.tex.wood,r:.9});
    for(const sd of[-1,1]){const r=A.box(hw*2+.5,.14,len,roofM,g,x,base+H+rh/2,z+sd*run/2);r.rotation.x=sd*ang}
    const sh=new THREE.Shape();sh.moveTo(-hd,0);sh.lineTo(hd,0);sh.lineTo(0,rh);const geo=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false});geo.rotateY(Math.PI/2);
    for(const sd of[-1,1]){const m=new THREE.Mesh(geo,wallM.m);m.position.set(x+sd*(hw-th/2)-th/2,base+H,z);g.add(m)}
    colAbs(x-hw-.2,x+hw+.2,z-hd-.2,z+hd+.2,base+H,base+H+rh*.75,'wood',{hi:1,bld:1,base})}
  // a table and a chair inside, a shutter or two hanging open
  const wd=A.mat(0x6a4a2e,{map:A.tex.wood,r:.85});A.box(1.1,.06,.7,wd,g,x+hw*.3,base+.74,z);for(const a of[-1,1])for(const c of[-1,1])A.box(.06,.72,.06,wd,g,x+hw*.3+a*.48,base+.36,z+c*.28);
  for(const a of[-1,1])A.box(.45,1,.04,wd,g,x+hw*.45+a*.75,base+1.45,z+face*(hd+.03));
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return true}
// a pillbox: thick walls, a wide firing slit at eye height toward the enemy, narrow ones at the sides, a doorway at the back
function bunker(x,z,face,W,war){const logs=war.era>=5&&['jungle','forest'].includes(war.t)&&srnd()<.7;const hw=2.5,hd=2,H=2.25,th=logs?.5:.6,s=siteOK(x,z,hw+.4,hd+.4,.4);if(!s)return false;
  const base=s.hi+.05,mat=logs?bmat(0x6a5238,'wood','wood'):bmat(0xa9a69c,'concrete','concrete'),g=new THREE.Group();W.add(g);
  const slit=(o,w)=>[o,w,1.3,1.72],f=face<0?'n':'s',b=face<0?'s':'n';
  shell(x,z,hw,hd,H,th,s.lo,base,mat,W,{[f]:[slit(0,2.8)],[b]:[[-.9,1.05,0,2.1]],w:[slit(-.2,1)],e:[slit(-.2,1)]},g);
  A.box(hw*2-th*2,.1,hd*2-th*2,mat.m,g,x,base-.05,z);
  A.box(hw*2+.5,.55,hd*2+.5,logs?A.mat(0xb8a27a,{map:A.tex.burlap,r:.95}):mat.m,g,x,base+H+.27,z);colAbs(x-hw-.25,x+hw+.25,z-hd-.25,z+hd+.25,base+H,base+H+.55,mat.k,{hi:1,bld:1,base});
  // earth banked against the walls up to the slit
  const bank=A.mat(0x5e5442,{map:A.tex.grass,r:1});for(const sd of[-1,1]){const k=A.box(1.3,1.25,hd*2+1,bank,g,x+sd*(hw+.45),s.lo+.25,z);k.rotation.z=sd*.6}{const k=A.box(hw*2+2.2,1.25,1.3,bank,g,x,s.lo+.25,z+face*(hd+.45));k.rotation.x=-face*.6}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return true}
// a one- or two-man foxhole: a pit in the ground with a low sandbag parapet toward the enemy
function foxhole(x,z,face,W){if(G.blocked(x,z,3)||L.trenches.some(t=>Math.abs(z-G.trenchZ(t,x))<5)||(L.blds||[]).some(b=>x>b.x0-3&&x<b.x1+3&&z>b.z0-3&&z<b.z1+3))return false;
  if(Math.abs(x)<5&&z>30)return false;if(L.craters.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+2))return false;if(L.sea&&(G.H(x,z)<G.SEA+1||G.coast(x,z)>.7))return false;
  L.craters.push({x,z,r:1.15,d:.95,rim:.22,fox:1});
  const r=srnd()<.5;sandbags(x,z+face*1.5,2.6,2,false,W);if(r)sandbags(x-1.55,z+face*.6,1.4,2,true,W);else sandbags(x+1.55,z+face*.6,1.4,2,true,W);
  (L.fox||(L.fox=[])).push({x,z,face});return true}
function fortify(war,e,W){L.blds=L.blds||[];L.fox=L.fox||[];const mod=e>=4,rifle=e>=3;
  const tryN=(n,fn,x0,x1,z0,z1,face)=>{let made=0;for(let a=0;a<n*14&&made<n;a++){const x=x0+srnd()*(x1-x0),z=z0+srnd()*(z1-z0);if(fn(x,z,face,W,war))made++}return made};
  // houses: one near your line, a couple out in the middle, one on the enemy side
  tryN(1,house,-70,70,14,30,-1);tryN(2+(srnd()<.5?1:0),house,-75,75,-55,8,-1);tryN(1,house,-70,70,-88,-60,1);
  if(mod){tryN(srnd()<.5?2:1,bunker,-60,60,16,28,-1);tryN(2,bunker,-65,65,-90,-62,1)}
  if(rifle){const nF=war.tac==='trench'?3:6;tryN(nF,foxhole,-55,55,22,31,-1);tryN(nF-1,foxhole,-60,60,-82,-60,1);tryN(3,foxhole,-70,70,-50,5,-1)}}
function layoutProps(war,era,ter,W,tc){
  const tac=war.tac,e=war.era;
  const scatter=(n,fn,zmin=-80,zmax=22,xr=80)=>{for(let i=0;i<n;i++){const x=(srnd()-.5)*2*xr,z=zmin+srnd()*(zmax-zmin);if(G.blocked(x,z,3))continue;if(L.trenches.some(t=>Math.abs(z-t.z)<5))continue;fn(x,z,srnd()<.5)}};
  const coverLow=(x,z,r)=>{const k=srnd();if(e<=1)return k<.6?stoneWall(x,z,3+srnd()*4,.9+srnd()*.5,r,W):k<.8&&e>=1?cart(x,z,r,W):crate(x,z,1,W);
    if(e<=3)return k<.3?fence(x,z,6,r,W):k<.55?stoneWall(x,z,4+srnd()*4,1+srnd()*.3,r,W):k<.7?cart(x,z,r,W):k<.85?hay(x,z,W):barrel(x,z,W);
    if(e<=5)return k<.35?sandbags(x,z,3.4,5,r,W):k<.5?crate(x,z,1.1,W):k<.65?stoneWall(x,z,4,1.1,r,W):k<.8?barrel(x,z,W):wreck(x,z,r,W,e>=5&&srnd()<.5?'tank':'truck');
    return k<.4?sandbags(x,z,3.4,5,r,W):k<.65?concrete(x,z,r):k<.8?crate(x,z,1.1,W):wreck(x,z,r,W,srnd()<.5?'tank':'truck')};
  const concrete=(x,z,r)=>{const g=new THREE.Group(),m=A.mat(0xb0ada5,{map:A.tex.concrete,r:.9});const s=new THREE.Shape();s.moveTo(-.3,0);s.lineTo(-.12,.8);s.lineTo(-.08,1.05);s.lineTo(.08,1.05);s.lineTo(.12,.8);s.lineTo(.3,0);
    const geo=new THREE.ExtrudeGeometry(s,{depth:3,bevelEnabled:false});geo.translate(0,0,-1.5);geo.rotateY(Math.PI/2);A.mesh(geo,m,g);place(g,x,z,r,W);return addCol(x,z,r?.3:1.5,r?1.5:.3,1.05,'concrete')};
  const friendly=e===0?0x8c2a20:e===1?0x2f4f8a:0x26355e,enemyC=e===0?0xe0d6bd:e===1?0x8a2525:0xa8322b;
  if(tac==='trench'){
    for(const zw of[8,-22,-50]){for(let x=-210;x<210;x+=12+srnd()*6){if(srnd()<.8)wire(x,zw+(srnd()-.5)*3,8+srnd()*4,W)}}
    scatter(10,(x,z,r)=>srnd()<.5?stoneWall(x,z,2+srnd()*3,.8+srnd()*1.2,r,W):e>=6?wreck(x,z,r,W,'tank'):srnd()<.3?wreck(x,z,r,W,'tank'):crate(x,z,1,W),-60,0);
    if(e===4&&war.s>=1914){const t=wreck(-24,-8,true,W,'tank');G.fires.push({x:-24,y:G.H(-24,-8)+2,z:-8,r:.6,s:1})}
  }else if(['phalanx','legion','shieldwall','knights','horde'].includes(tac)){
    scatter(7,(x,z,r)=>coverLow(x,z,r),-80,10,85);
    if(tac==='knights')for(let x=-30;x<=30;x+=10)stakes(x,30,7,W);
    for(let i=0;i<5;i++)tent(-45+i*22+srnd()*6,(L.sea?46:58)+srnd()*3,W,0xd8d0c0);for(let i=0;i<4;i++)tent(-40+i*26,-96+srnd()*4,W,0xc8bca8);
    banner(-8,50,W,friendly);banner(8,50,W,friendly);banner(0,-92,W,enemyC);
    {const fz=L.sea?49:62;G.fires.push({x:-22,y:G.H(-22,fz),z:fz,r:.3,s:.6})}
  }else if(tac==='volley'){
    for(let i=0;i<6;i++)fence((srnd()-.5)*150,-70+srnd()*90,6+srnd()*6,srnd()<.4,W);scatter(6,(x,z,r)=>coverLow(x,z,r),-75,15,85);
    if(srnd()<.8)ruin(-55+srnd()*20,-25+srnd()*20,W,false);banner(-12,48,W,friendly);banner(0,-90,W,enemyC);
    G.fires.push({x:60,y:G.H(60,-40),z:-40,r:1.2,s:1.4});
  }else if(tac==='skirmish'){
    for(let i=0;i<10;i++)fence((srnd()-.5)*150,-75+srnd()*95,6+srnd()*6,srnd()<.4,W);
    for(let i=0;i<10;i++)stoneWall((srnd()-.5)*150,-75+srnd()*95,4+srnd()*6,1+srnd()*.4,srnd()<.3,W);
    ruin(-40+srnd()*15,-30+srnd()*20,W,true);ruin(35+srnd()*15,-45+srnd()*20,W,false);scatter(14,(x,z,r)=>coverLow(x,z,r),-75,20,85);
    for(let x=-24;x<=24;x+=8)(e<=3?fence:(xx,zz,l,r,w)=>sandbags(xx,zz,3.4,5,r,w))(x,33,6,false,W);
    G.fires.push({x:-38,y:G.H(-38,-28),z:-28,r:1,s:1.2});
  }else if(tac==='maneuver'){
    for(let i=0;i<4;i++)ruin(-70+i*45+srnd()*10,-60+srnd()*55,W,srnd()<.5);
    if(war.t==='grass')for(let i=0;i<9;i++)hedge((srnd()-.5)*150,-75+srnd()*90,8+srnd()*14,srnd()<.35,W,tc);
    scatter(26,(x,z,r)=>coverLow(x,z,r),-80,20,85);
    for(let x=-20;x<=20;x+=10)sandbags(x+(srnd()-.5)*3,33,3.6,5,false,W);
    for(let i=0;i<3;i++){const x=(srnd()-.5)*120,z=-70+srnd()*70;if(G.blocked(x,z,4))continue;wreck(x,z,srnd()<.5,W,srnd()<.6?'tank':'truck');G.fires.push({x,y:G.H(x,z)+1.8,z,r:.7,s:1.1})}
  }else{ // guerrilla
    for(let i=0;i<4;i++)sandbags(-18+i*12,34,3.6,5,false,W);scatter(10,(x,z,r)=>coverLow(x,z,r),-75,20,85);
    if(e>=5)for(let i=0;i<2;i++){const x=(srnd()-.5)*100,z=-60+srnd()*50;if(!G.blocked(x,z,4)){wreck(x,z,srnd()<.5,W,'truck');G.fires.push({x,y:G.H(x,z)+1.6,z,r:.6,s:1})}}
  }
  fortify(war,e,W);outerField(war,e,ter,W,tc,coverLow);
}
// the wider island around your sector: farms, ruins, walls, wrecks and cover out to the flanks and inland
function outerField(war,e,ter,W,tc,coverLow){const tac=war.tac,pick=()=>{for(let a=0;a<20;a++){const x=(srnd()-.5)*440,z=-240+srnd()*300;if(Math.abs(x)<88&&z>-100)continue;if(G.coast(x,z)>.78||G.blocked(x,z,4))continue;if(L.trenches.some(t=>Math.abs(z-G.trenchZ(t,x))<5))continue;return[x,z]}return null};
  for(let i=0;i<46;i++){const p=pick();if(p)coverLow(p[0],p[1],srnd()<.5)}
  for(let i=0;i<9;i++){const p=pick();if(p)ruin(p[0],p[1],W,e>=2&&srnd()<.5)}
  for(let i=0,m=0;i<30&&m<6;i++){const p=pick();if(p&&house(p[0],p[1],srnd()<.5?-1:1,W,war))m++}
  for(let i=0;i<10;i++){const p=pick();if(!p)continue;if(e<=3||srnd()<.4)(srnd()<.5?fence(p[0],p[1],8+srnd()*8,srnd()<.4,W):stoneWall(p[0],p[1],6+srnd()*8,1+srnd()*.4,srnd()<.4,W));else if(war.t==='grass')hedge(p[0],p[1],10+srnd()*14,srnd()<.35,W,tc)}
  if(e>=4)for(let i=0;i<6;i++){const p=pick();if(!p)continue;wreck(p[0],p[1],srnd()<.5,W,srnd()<.5?'tank':'truck');if(srnd()<.6)G.fires.push({x:p[0],y:G.H(p[0],p[1])+1.6,z:p[1],r:.7,s:1})}
  if(e<=2)for(let i=0;i<5;i++){const p=pick();if(p)(srnd()<.5?hay:(x,z,w)=>cart(x,z,srnd()<.5,w))(p[0],p[1],W)}
  if(tac==='trench')for(let i=0;i<40;i++){const r=1.6+srnd()*3.4,x=(srnd()-.5)*420,z=-75+srnd()*100;if(Math.abs(x)>80)L.craters.push({x,z,r,d:r*.42,rim:.35})}}
// cumulus at altitude: clusters of soft puffs, lit from above, that aircraft fly past and through
let CLT=null;function cloudTex(){if(CLT)return CLT;const S=128,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),id=x.createImageData(S,S);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i/S-.5,v=j/S-.5,r=Math.hypot(u,v)*2,n=A.fbm2(i/18+3,j/18+7,4),a=Math.max(0,1-r*(1.05-n*.45));const k=(j*S+i)*4,sh=1-Math.max(0,v)*.55;
    id.data[k]=255*sh;id.data[k+1]=255*sh;id.data[k+2]=Math.min(255,262*sh);id.data[k+3]=Math.min(255,Math.pow(a,1.6)*255)}
  x.putImageData(id,0,0);return CLT=new THREE.CanvasTexture(c)}
function makeClouds(W,tod,fogC){const grpC=new THREE.Group(),list=[],tex=cloudTex(),cov=tod.over?1.4:1;
  const lit=new THREE.Color(...tod.sun).lerp(new THREE.Color(1,1,1),.6),shade=fogC.clone().lerp(new THREE.Color(.55,.58,.64),.5);
  const n=Math.round(34*cov);for(let i=0;i<n;i++){const a=srnd()*Math.PI*2,r=280+srnd()*2600,cx=Math.cos(a)*r,cz=-45+Math.sin(a)*r,cy=190+srnd()*230,R0=40+srnd()*70,cl={x:cx,y:cy,z:cz,r:R0};
    const np=8+Math.floor(srnd()*7);for(let k=0;k<np;k++){const m=new THREE.SpriteMaterial({map:tex,color:lit.clone().lerp(shade,srnd()*.35),transparent:true,depthWrite:false,opacity:.82,fog:true,rotation:srnd()*Math.PI*2});
      const sp=new THREE.Sprite(m);const s=R0*(.7+srnd()*.8);sp.scale.set(s*1.6,s*1.05,1);sp.position.set(cx+(srnd()-.5)*R0*2.2,cy+(srnd()-.3)*R0*.45,cz+(srnd()-.5)*R0*1.6);grpC.add(sp)}
    list.push(cl)}
  W.add(grpC);G.clouds={g:grpC,list}}
G.cloudAt=function(p){if(!G.clouds)return 0;let d=0;for(const c of G.clouds.list){const dx=(p.x-c.x)/(c.r*1.2),dy=(p.y-c.y)/(c.r*.45),dz=(p.z-c.z)/(c.r*.9),q=dx*dx+dy*dy+dz*dz;if(q<1)d=Math.max(d,1-q)}return d};
// surf where the island meets the sea: foam ribbons traced around the coastline, moving with the swell
function shoreFoam(W){if(!L.sea)return;const pts=[];const N=900;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a);let r=40,last=null;for(;r<2600;r+=4){const x=ISL.cx+dx*r,z=ISL.cz+dz*r;if(G.coast(x,z)>.7&&G.H(x,z)<G.SEA){last=[x,z];break}}if(last)pts.push({p:last,d:[dx,dz]})}
  const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d'),id=x.createImageData(64,256);for(let j=0;j<256;j++)for(let i=0;i<64;i++){const n=A.fbm2(i/6,j/10,3),v=j/256,band=Math.pow(Math.sin(v*Math.PI),1.6),a=Math.max(0,band*(n*1.6-.25)),k=(j*64+i)*4;id.data[k]=id.data[k+1]=id.data[k+2]=250;id.data[k+3]=Math.min(255,a*255)}
  x.putImageData(id,0,0);const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  const mk=(off,wd,op,sp)=>{const pos=[],uv=[],idx=[];pts.forEach((q,i)=>{const[x0,z0]=q.p,[dx,dz]=q.d;for(let s=0;s<2;s++){const o=off+(s?wd:-wd*.3);pos.push(x0+dx*o,G.SEA+.06+(s?.0:.04),z0+dz*o);uv.push(i/6,s)}
      if(i<pts.length-1){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.MeshBasicMaterial({map:tex.clone(),transparent:true,opacity:op,depthWrite:false,fog:true,side:THREE.DoubleSide});m.map.needsUpdate=true;const mesh=new THREE.Mesh(g,m);mesh.renderOrder=1;mesh.userData.foam={sp,op,ph:srnd()*6};W.add(mesh);G.foam.push(mesh)};
  G.foam=[];mk(0,6,.85,.06);mk(7,9,.45,.035);mk(18,7,.25,.02)}
G.updateFoam=function(t){if(!G.foam)return;for(const m of G.foam){const f=m.userData.foam;m.material.map.offset.y=Math.sin(t*.55+f.ph)*.12;m.material.map.offset.x=t*f.sp;m.material.opacity=f.op*(.75+.25*Math.sin(t*.55+f.ph+1))}};
G.addSmoke=function(x,z,dur=22){G.smokes.push({x,y:G.H(x,z)+1.5,z,r:1,rmax:6,grow:1,t:dur,emit:1})};
window.NMLG=G;
})();
