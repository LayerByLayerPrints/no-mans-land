/* realgfx.js: light and air as they are outside.
   The air      haze lies thickest low down and thins with height, so valleys and the far ground are misty while hilltops,
                tree tops and aircraft stand out clearer, as on a real morning; and the haze glows warm toward the sun and
                stays cool and blue-grey away from it (light scattered in the air), instead of one flat colour all round.
   Shadows      soft the way the sun's are: sharp where a thing meets the ground (a boot, a post, a wheel) and spreading
                softer the further the shadow falls from what casts it, a tree's crown blurred on the ground below.
                (On the lighter settings and in the headset, shadows stay as they were: this costs more.)
   Both work inside the game's own materials, so everything in the world takes them on. */
(function(){
const G=NMLG,V3=THREE.Vector3;
// two shared values every material reads: the sun's direction and the ground under you; the colour of sunlit haze and how fast it thins
const F1=new Float32Array([0,1,0,0]),F2=new Float32Array([0,0,0,.006]),F3=new Float32Array([0,0,0,0]);
const MATS=['basic','lambert','phong','standard','physical','toon','matcap'];
const VP='#include <fog_pars_vertex>\n#ifdef USE_FOG\nvarying vec3 vNmlW;\n#endif',
  VX='#include <fog_vertex>\n#ifdef USE_FOG\n{vec4 nw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nnw=instanceMatrix*nw;\n#endif\nvNmlW=(modelMatrix*nw).xyz;}\n#endif',
  FP='#include <fog_pars_fragment>\n#ifdef USE_FOG\nvarying vec3 vNmlW;uniform vec4 nmlFog;uniform vec4 nmlFog2;uniform vec4 nmlFog3;\n#endif',
  FX=`#ifdef USE_FOG
{vec3 nfv=vNmlW-cameraPosition;float nfd=length(nfv);float nhf=nmlFog2.w;
 float yc=max(cameraPosition.y-nmlFog.w,0.);float yp=max(vNmlW.y-nmlFog.w,0.);float dyh=nhf*(yp-yc);
 float nh=abs(dyh)>1e-3?(exp(-nhf*yc)-exp(-nhf*yp))/dyh:exp(-nhf*yc);
 #ifdef FOG_EXP2
  float fogFactor=1.0-exp(-fogDensity*fogDensity*nfd*nfd*nh);
 #else
  float fogFactor=smoothstep(fogNear,fogFar,nfd);
 #endif
 float nsd=max(dot(nfv/max(nfd,1e-4),nmlFog.xyz),0.);
 vec2 nhd=normalize(nfv.xz+vec2(1e-5)),nhs=normalize(nmlFog.xz+vec2(1e-5));float ntw=pow(dot(nhd,nhs)*.5+.5,1.6);
 vec3 nfc=mix(fogColor,mix(nmlFog3.rgb,fogColor,ntw),nmlFog3.a)+nmlFog2.rgb*(pow(nsd,6.)*.55+pow(nsd,48.)*.5);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,nfc,clamp(fogFactor,0.,1.));}
#endif`;
let done=false;const st={fog:0,pcss:0};
function patchFog(){const L=THREE.ShaderLib;for(const k of MATS){const s=L[k];if(!s)continue;
    if(s.vertexShader.indexOf('#include <fog_vertex>')<0||s.fragmentShader.indexOf('#include <fog_fragment>')<0||s.vertexShader.indexOf('#include <begin_vertex>')<0)continue;
    s.vertexShader=s.vertexShader.replace('#include <fog_pars_vertex>',VP).replace('#include <fog_vertex>',VX);
    s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>',FP).replace('#include <fog_fragment>',FX);
    // a typed array is shared, not copied, when a material takes its uniforms, so one update reaches every material
    s.uniforms.nmlFog={value:F1};s.uniforms.nmlFog2={value:F2};s.uniforms.nmlFog3={value:F3};st.fog++}}
/* the sun's soft shadow: look round the spot for whatever casts the shadow, see how far below it this point lies, and blur
   the shadow edge by that much (the sun is a disc, not a point) */
const PCSS=`
float nmlPCSS(sampler2D sm,vec2 size,vec4 sc){vec2 tx=1.0/size;float zr=sc.z;
 float rot=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float sr=max(tx.x*6.0,.0022);float bs=0.0,bn=0.0;
 for(int i=0;i<16;i++){float fi=float(i);float r=sqrt((fi+.5)/16.0);float a=fi*2.39996+rot;
  float d=unpackRGBAToDepth(texture2D(sm,sc.xy+vec2(cos(a),sin(a))*r*sr));if(d<zr){bs+=d;bn+=1.0;}}
 if(bn<.5)return 1.0;
 float pen=clamp((zr-bs/bn)*.036,tx.x*1.2,sr);float s=0.0;
 for(int i=0;i<16;i++){float fi=float(i);float r=sqrt((fi+.5)/16.0);float a=fi*2.39996+rot+1.3;
  s+=step(zr,unpackRGBAToDepth(texture2D(sm,sc.xy+vec2(cos(a),sin(a))*r*pen)));}
 return s/16.0;}
`;
function patchShadow(){const C=THREE.ShaderChunk;let s=C.shadowmap_pars_fragment;const a='float getShadow(',b='if ( frustumTest ) {';
  if(!s||s.indexOf(a)<0||s.indexOf(b)<0||s.indexOf('nmlPCSS')>=0)return;
  s=s.replace(a,PCSS+a);s=s.replace(b,b+'\n#ifdef SHADOWMAP_TYPE_PCF_SOFT\nreturn nmlPCSS(shadowMap,shadowMapSize,shadowCoord);\n#endif\n');C.shadowmap_pars_fragment=s;st.pcss=1}
function patch(){if(done)return;done=true;try{patchFog()}catch(e){console.error('realgfx fog',e)}try{patchShadow()}catch(e){console.error('realgfx shadow',e)}}
const _ir=G.initRenderer;G.initRenderer=function(){patch();return _ir.apply(this,arguments)};

// every frame: the sun, the ground under the eye, the colour of the lit haze
let gy=null;const _c=new V3();
function update(){const cam=(G.vr&&G.vr.on&&G.vr.on()&&G.vr.cam&&G.vr.cam())||G.cam;if(!cam)return;cam.getWorldPosition(_c);
  const g=G.H?G.H(_c.x,_c.z):0,h=Math.max(0,_c.y-g);gy=gy==null||Math.abs(gy-g)>30?g:gy+(g-gy)*.08;
  const d=G.sunDir||_c.set(0,1,0);F1[0]=d.x;F1[1]=d.y;F1[2]=d.z;F1[3]=gy-2;
  // high up (flying) the haze is spread evenly again: the falloff only matters near the ground
  F2[3]=.006/(1+h/120);
  // the haze away from a low sun: cool grey-blue, as the sky on that side
  {const fc=G.scene&&G.scene.fog&&G.scene.fog.color,z=G.sky&&G.sky.material.uniforms.zen.value;if(fc&&z){const l=(fc.r+fc.g+fc.b)/3,k=.42;F3[0]=l+(z.r*1.62-l)*k;F3[1]=l+(z.g*1.62-l)*k;F3[2]=l+(z.b*1.62-l)*k;const y=d.y,t=Math.min(1,Math.max(0,(y-.08)/.42));F3[3]=1-t*t*(3-2*t)}}
  const s=G.sun;if(s){const k=Math.min(.5,.06*s.intensity);F2[0]=s.color.r*k;F2[1]=s.color.g*k;F2[2]=s.color.b*k}}
const _rd=G.render;G.render=function(){try{update()}catch(e){}return _rd.apply(this,arguments)};
G.realGfx={stats:()=>Object.assign({},st),values:()=>({F1:Array.from(F1),F2:Array.from(F2)})};
})();
