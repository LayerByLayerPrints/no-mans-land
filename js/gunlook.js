/* No Man's Land — what the gun in your hands is made of. Each finish is built as a real surface, mapped onto every part at its
   true size, so a mark 1 mm across stays 1 mm on the barrel and on the receiver:
   - blued steel: deep blue-black, polished in fine strokes along the part, the polish worn through to grey steel here and there;
   - Parkerised (phosphate) steel: the matte, faintly green-grey crystalline grain of WWII and later US and NATO arms;
   - anodised aluminium (M16 and M4 receivers, optics): smooth satin black with a fine machined sheen;
   - polymer furniture: a dull, finely stippled plastic;
   - bare and bright steel: brushed, with handling scratches;
   - oiled wood: grain under a thin soft sheen of linseed oil or shellac.
   Each barrel shows a dark bore at the muzzle. Soldiers' rifles keep their simpler finish (they are drawn merged, in one mesh). */
(function(){
const A=window.NMLA,G=window.NMLG;
const S=256;
function cv(){const c=document.createElement('canvas');c.width=c.height=S;return c}
function noise2(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
// a canvas from a per-pixel function giving [r,g,b] (0-255)
function paint(fn,seed){const c=cv(),x=c.getContext('2d');if(!x||!x.createImageData)return null;const im=x.createImageData(S,S),d=im.data;if(!d||!d.length)return null;const R=noise2(seed||7);
  const H=new Float32Array(S*S);for(let i=0;i<S*S;i++)H[i]=R();
  for(let y=0;y<S;y++)for(let X=0;X<S;X++){const o=(y*S+X)*4,v=fn(X,y,H,R);d[o]=v[0];d[o+1]=v[1];d[o+2]=v[2];d[o+3]=255}x.putImageData(im,0,0);return{c,H}}
// smooth value-noise sampled from a random grid, wrapping
function vn(H,x,y,sc){const gx=x/sc,gy=y/sc,ix=Math.floor(gx),iy=Math.floor(gy),fx=gx-ix,fy=gy-iy,n=Math.floor(S/sc)||1;const g=(a,b)=>H[((((b%n)+n)%n)*S+(((a%n)+n)%n))%H.length];
  const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return(g(ix,iy)*(1-sx)+g(ix+1,iy)*sx)*(1-sy)+(g(ix,iy+1)*(1-sx)+g(ix+1,iy+1)*sx)*sy}
function tex(c,srgb){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
// a normal map from a height function
function normalFrom(hf,str){const c=cv(),x=c.getContext('2d');if(!x||!x.createImageData)return null;const im=x.createImageData(S,S),d=im.data;if(!d||!d.length)return null;
  for(let y=0;y<S;y++)for(let X=0;X<S;X++){const dx=(hf((X+1)%S,y)-hf((X+S-1)%S,y))*str,dy=(hf(X,(y+1)%S)-hf(X,(y+S-1)%S))*str,l=Math.hypot(dx,dy,1),o=(y*S+X)*4;
    d[o]=(-dx/l*.5+.5)*255;d[o+1]=(-dy/l*.5+.5)*255;d[o+2]=(1/l*.5+.5)*255;d[o+3]=255}x.putImageData(im,0,0);return tex(c)}
const F={};
function finishes(){if(F.done)return F;F.done=1;try{
  // streaks along u: polish strokes and brushed metal
  const R=noise2(11),st=new Float32Array(S);for(let i=0;i<S;i++)st[i]=R();const streak=(X,y)=>{let v=0;for(let k=0;k<3;k++)v+=st[(y*(k+1)+Math.floor(X/(40+k*30)))%S]/(k+1);return v/1.83};
  const scr=[];for(let i=0;i<60;i++)scr.push([R()*S,R()*S,(R()-.5)*.5,4+R()*30]);   // handling scratches: short straight lines
  const SM=new Uint8Array(S*S);for(const q of scr)for(let t=0;t<q[3];t++){const X=Math.floor(q[0]+t)%S,y=((Math.floor(q[1]+t*q[2])%S)+S)%S;SM[y*S+X]=1}const scratch=(X,y)=>SM[y*S+X];
  // blued
  {const b=paint((X,y,H)=>{const w=vn(H,X,y,48),wear=Math.max(0,w-.72)*3.2,s=streak(X,y)*.12,sc=scratch(X,y)*.35;const k=Math.min(1,wear+sc);
      return[22+s*40+k*70,26+s*42+k*68,34+s*48+k*64]},3);
    const r=paint((X,y,H)=>{const w=vn(H,X,y,48),wear=Math.max(0,w-.72)*3.2,v=.26+streak(X,y)*.14-Math.min(.12,wear*.15)+scratch(X,y)*.2;return[v*255,v*255,v*255]},3);
    if(b&&r){F.blued={map:tex(b.c,1),rough:tex(r.c),norm:normalFrom((X,y)=>streak(X,y)*.6+scratch(X,y)*.4,1.6),metal:.85}}}
  // Parkerised: crystalline speckle, matte
  {const p=paint((X,y,H)=>{const g=H[y*S+X],m=vn(H,X,y,24);const v=40+g*16+m*10;return[v,v+3,v-2]},5);
    const r=paint((X,y,H)=>{const v=.58+H[y*S+X]*.22-vn(H,X,y,32)*.08;return[v*255,v*255,v*255]},5);
    if(p&&r){const Hp=p.H;F.park={map:tex(p.c,1),rough:tex(r.c),norm:normalFrom((X,y)=>Hp[y*S+X]*.5+vn(Hp,X,y,6)*.5,2.2),metal:.45}}}
  // anodised aluminium: satin black, faint machining lines
  {const a=paint((X,y,H)=>{const v=24+streak(X,y)*8+H[y*S+X]*4;return[v,v+1,v+3]},9);
    const r=paint((X,y,H)=>{const v=.42+streak(X,y)*.1+H[y*S+X]*.05;return[v*255,v*255,v*255]},9);
    if(a&&r)F.alu={map:tex(a.c,1),rough:tex(r.c),norm:normalFrom((X,y)=>streak(X,y)*.4,1),metal:.55}}
  // polymer: stippled
  {const p=paint((X,y,H)=>{const v=22+H[y*S+X]*7+vn(H,X,y,8)*6;return[v,v,v+1]},13);
    const r=paint((X,y,H)=>{const v=.62+vn(H,X,y,5)*.16;return[v*255,v*255,v*255]},13);
    if(p&&r){const Hq=p.H;F.poly={map:tex(p.c,1),rough:tex(r.c),norm:normalFrom((X,y)=>vn(Hq,X,y,5),3.2),metal:0}}}
  // bright and bare steel: brushed, scratched
  {const b=paint((X,y,H)=>{const v=150+streak(X,y)*60+H[y*S+X]*10-scratch(X,y)*40;return[v,v+2,v+5]},17);
    const r=paint((X,y,H)=>{const v=.2+streak(X,y)*.14+scratch(X,y)*.15;return[v*255,v*255,v*255]},17);
    if(b&&r)F.bright={map:tex(b.c,1),rough:tex(r.c),norm:normalFrom((X,y)=>streak(X,y)*.5,1.2),metal:.95}}
}catch(e){}return F}

// which finish a part has, from its material
function kindOf(m){if(!m||!m.isMeshStandardMaterial||m.transparent||!m.color||m.isMeshBasicMaterial)return null;if(m.map){return!m.metalness&&!Object.values(A.tex||{}).includes(m.map)?'wood':null}
  const c=m.color.getHex(),mt=m.metalness||0,r=m.roughness;
  if(c===0x1d2024||(mt>=.75&&mt<.9&&c<0x303438&&r<.4))return'blued';
  if(c===0x2e302f||c===0x3c3b38||(mt>=.4&&mt<.75&&r>=.4))return'park';
  if(c===0x2a2c2e||c===0x17181a||c===0x2a2622||c===0x1e2022)return'alu';
  if(c===0x18191b||c===0x101010||c===0x1b1c1e||(mt<.15&&r>=.5&&c<0x303030))return'poly';
  if(mt>=.85)return'bright';return null}
const DR=new Map();
function dressed(m,k){const key=m.uuid;if(DR.has(key))return DR.get(key);const f=finishes();let n=null;
  if(k==='wood'){n=new THREE.MeshPhysicalMaterial({color:m.color.clone(),map:m.map,normalMap:m.normalMap||null,roughness:Math.max(.42,m.roughness),metalness:0,clearcoat:.35,clearcoatRoughness:.45,envMapIntensity:.8});}
  else if(f[k]){const s=f[k],c=m.color.clone();
    // keep the part's own colour (tan paint, blued vs grey steel), let the texture carry the detail around it
    // dark finishes take their colour from the texture; brushed steel is scaled to the part's own shade; painted parts keep their paint
    const lum=c.r*.3+c.g*.59+c.b*.11,painted=k!=='bright'&&lum>.06;n=new THREE.MeshStandardMaterial({color:k==='bright'?c.multiplyScalar(1/.3):painted?c:new THREE.Color(1,1,1),map:painted?null:s.map,roughnessMap:s.rough,roughness:1,metalness:s.metal,normalMap:s.norm,normalScale:new THREE.Vector2(.35,.35),envMapIntensity:k==='poly'?.6:1.1});}
  if(n){n.side=m.side;if(m.clippingPlanes)n.clippingPlanes=m.clippingPlanes;n.userData.dressed=k}DR.set(key,n);return n}
// map every part at its true size: the texture spans 6 cm; the streaks run along each part's longest side
function trueUV(geo){const p=geo.attributes.position,n=geo.attributes.normal;if(!p||!n||geo.userData.tuv)return;geo.userData.tuv=1;geo.computeBoundingBox();const b=geo.boundingBox,ext=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z];
  const L=ext.indexOf(Math.max(...ext)),uv=new Float32Array(p.count*2),SC=1/.06;
  for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],nn=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],N=nn.indexOf(Math.max(...nn));
    const u=L!==N?L:(N+1)%3,v=[0,1,2].find(q=>q!==N&&q!==u);uv[i*2]=a[u]*SC;uv[i*2+1]=a[v]*SC}
  geo.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
G.gunDress=function(g){if(!g)return g;try{g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const k=kindOf(o.material);if(!k)return;const n=dressed(o.material,k);if(!n)return;if(k!=='wood')trueUV(o.geometry);o.material=n})}catch(e){}return g};

// a dark bore at the muzzle of every gun (soldiers' too): a barrel's end is a hole, not a steel disc
const _gm=A.gunModel;const bb=new THREE.Box3();
A.gunModel=function(id,kit){const g=_gm.apply(this,arguments);try{const P=g&&g.userData.P;if(P&&P.muzzle&&!P.bore&&!g.parent){g.updateMatrixWorld(true);const mp=P.muzzle.getWorldPosition(new THREE.Vector3());
    // the barrel (or suppressor, or muzzle device) is the long round part along the bore that ends nearest the muzzle
    let best=null,bd=.07;g.traverse(o=>{if(!o.isMesh||!o.geometry||o.geometry.type!=='CylinderGeometry')return;bb.setFromObject(o);const ex=bb.max.x-bb.min.x,ey=bb.max.y-bb.min.y,ez=bb.max.z-bb.min.z;
      if(ez<Math.max(ex,ey)*1.5||Math.max(ex,ey)>.06)return;const cx=(bb.min.x+bb.max.x)/2,cy=(bb.min.y+bb.max.y)/2;if(Math.hypot(cx-mp.x,cy-mp.y)>.015)return;const dz=Math.abs(bb.min.z-mp.z);if(dz<bd){bd=dz;best={cx,cy,z:bb.min.z,r:Math.min(ex,ey)/2}}});
    if(best){const fam=window.NMLGUNS&&NMLGUNS.famOf?NMLGUNS.famOf(id):'';const want=/musket|bess|charleville|potsdam|flintlock|matchlock|arquebus|tanegashima|jezail|baker|minie|percussion|springfield61|enfield53/.test(id)?.0085:/thompson|m3/.test(id)?.0057:.0042;
      const r=Math.min(want,best.r*.6),d=new THREE.Mesh(new THREE.CircleGeometry(r,14),new THREE.MeshBasicMaterial({color:0x050505}));d.rotation.y=Math.PI;d.position.set(best.cx,best.cy,best.z-.0006);g.add(d);P.bore=d}}}catch(e){}return g};
})();
