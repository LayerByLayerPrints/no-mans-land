/* No Man's Land — more realism: what you carry slows you and tires you; barrels heat up with firing and throw shots wide;
   black powder fouls a musket until it misfires; gunfire and blasts damage your hearing; and the wind carries bullets and,
   much more, arrows. Each, the first time you meet it, goes in your notebook. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const era=()=>G.war?G.war.era:4;
const year=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
const note=(id,t,x)=>{try{window.NMLLEARN&&window.NMLLEARN.read('r2:'+id,t,x)}catch(e){}};
const once={};const tell=(id,a,b,nt)=>{if(once[id])return;once[id]=1;G.banner&&G.banner(a,b);note(id,a,nt||b)};
const W=()=>NMLDATA.WEAPONS[G.pw&&G.pw()]||{};
/* ---------------- what you carry ---------------- */
// fighting loads, in kilograms, by age: the Roman legionary with his kit on a pole; the 1916 infantryman going over the top with
// about 30 kg; the modern soldier in body armour carrying more than any before him
function load(){const e=era(),y=year(),camp=G.battle&&G.battle.camp;if(camp)return 8;const W0=W();let kg=e===0?24:e===1?20:e===2?18:e===3?20:e===4?(y>=1915?30:27):e===5?26:y>=2001?36:y>=1980?30:27;
  if(G.div){const id=G.div.id;if(id==='mg')kg+=8;if(id==='para')kg+=4;if(id==='lt'||id==='sharp'||id==='snp')kg-=4;if(id==='med')kg+=2}
  if(W0.type==='mg')kg+=6;kg+=Math.min(6,(P.res||0)*(e>=4?.026:e>=2?.035:.05));try{const gp=G.pgunP&&G.pgunP();if(gp&&gp.kit)kg+=gp.kit.weight||0}catch(e){}return kg}
function loadTick(dt){if(!P.alive||P.ride||P.swim){P.loadK=1;P.loadD=1;return}const kg=load();P.kg=kg;
  P.loadK=Math.max(.74,Math.min(1,1-(kg-14)*.0095));P.loadD=Math.max(.8,kg/22);
  if(G.battle&&!G.battle.camp&&kg>=26&&P.sprint)tell('load','About '+Math.round(kg)+' kg on your back',`It slows you and wears you out. ${era()===4?'On 1 July 1916 British infantry crossed no man\'s land carrying about 30 kg each.':era()>=6?'Modern infantry, in body armour, often carry 30 to 45 kg: more than soldiers of any earlier age.':era()===0?'Roman legionaries were called "Marius\'s mules" for the kit they carried on the march.':'Soldiers have always carried more than is good for them.'}`)}
/* ---------------- barrel heat ---------------- */
P.heat=0;const HEAT={musket:.09,breech:.07,bolt:.055,semi:.045,ar:.03,mg:.022,bow:0,xbow:0};
/* ---------------- black powder fouling ---------------- */
P.foul=0;const black=()=>era()<=3&&year()<1890;
/* ---------------- hearing ---------------- */
let ear=0,ring=0,osc=null,og=null;
function ringTone(k){const C=AU.ctx;if(!C||!AU.ear)return;if(!osc){osc=C.createOscillator();og=C.createGain();osc.type='sine';osc.frequency.value=5200+Math.random()*900;og.gain.value=0;osc.connect(og);og.connect(C.destination);osc.start()}
  og.gain.setTargetAtTime(Math.min(.035,k*.04)*(AU.vol==null?1:AU.vol),C.currentTime,.05)}
let lastTick=0;setInterval(()=>{if(og&&AU.ctx&&performance.now()-lastTick>400)og.gain.setTargetAtTime(0,AU.ctx.currentTime,.05)},300);
function hearTick(dt){lastTick=performance.now();ear=Math.max(0,ear-dt*.006);ring=Math.max(0,ring-dt*.12);ringTone(ring);
  if(AU.ear&&AU.ctx){const f=20000*Math.pow(1-Math.min(.8,Math.min(.45,ear*.4)+ring*.45),2.2);AU.ear.frequency.setTargetAtTime(Math.max(1200,f),AU.ctx.currentTime,.25)}}
/* ---------------- shots you fire ---------------- */
const _fb=G.fireBullet;G.fireBullet=function(o){if(o&&o.owner===G.PT&&o.kind!=='shell'){const t=W().type,isArrow=o.kind==='arrow'||o.kind==='jav';
    if(!isArrow){// heat: each shot adds some; past about half, the shots start to wander and the barrel smokes
      P.heat=Math.min(1.6,P.heat+(HEAT[t]||.04));const h=Math.max(0,P.heat-.55);if(h>0){const s=h*.012;o.dx+=(Math.random()-.5)*s;o.dy+=(Math.random()-.5)*s;o.dz+=(Math.random()-.5)*s;const l=Math.hypot(o.dx,o.dy,o.dz);o.dx/=l;o.dy/=l;o.dz/=l}
      if(P.heat>.9)tell('heat','The barrel is hot','Steady fire heats a barrel until shots wander and the barrel can be damaged; machine-gun crews changed barrels or, with water-cooled guns, topped up the water jacket.');
      if(black()){P.foul+=1;if(P.foul===12)tell('foul','The musket is fouling','Every shot of black powder leaves a sticky residue in the barrel and the touch-hole. After a dozen or so shots, loading gets harder and misfires grow more common, until the weapon is cleaned.')}
      // and your ears: nobody wore protection
      ear=Math.min(1.2,ear+(t==='mg'?.006:t==='ar'?.008:.012));ring=Math.min(1,ring+.05);if(ear>.35)tell('ears','Your ears are ringing','Soldiers wore no hearing protection. Many came home deaf or with tinnitus, a ringing that never stopped: still the commonest disability among veterans.')}}
  return _fb.apply(this,arguments)};
// fouling adds to misfires
const _mf=G.misfire;G.misfire=function(w){if(_mf&&_mf.apply(this,arguments))return true;if(black()&&P.foul>8&&Math.random()<(P.foul-8)*.006){AU.mech&&AU.mech('click');G.banner&&G.banner('Misfire','Fouled: the touch-hole is clogged. Clean the musket in camp.');return true}return false};
// blasts: close ones deafen
const _bl=G.blast;G.blast=function(x,y,z,r){const res=_bl.apply(this,arguments);if(P.alive){const d=Math.hypot(P.x-x,P.y+1.6-y,P.z-z),R=(r||8)*3;if(d<R){const k=1-d/R;ear=Math.min(1.2,ear+k*.15);ring=Math.min(1,ring+k*1.1)}}return res};
/* ---------------- wind ---------------- */
// a crosswind pushes everything in flight; a bullet a little, a musket ball more, an arrow a great deal
const WK={arrow:.25,jav:.3,musket:1.5,ball:1.5,breech:1.1,bolt:.9,semi:.9,ar:1.1,mg:.9,bullet:1};
function windTick(dt){const w=G.wind;if(!w||!G.bullets)return;const ms=w.length()*4.5;if(ms<.5)return;const wx=w.x/w.length()*ms,wz=w.z/w.length()*ms;
  for(const b of G.bullets){const k=WK[b.kind];if(!k)continue;b.vx+=wx*k*dt;b.vz+=wz*k*dt}}
let windSaid=null;function windNote(){if(!G.battle||G.battle.camp||windSaid===G.battle||!G.wind)return;windSaid=G.battle;const ms=G.wind.length()*4.5,from=Math.round(((Math.atan2(-G.wind.x,-G.wind.z)*180/Math.PI)+360)%360);
  const dir=['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(from/45)%8];
  setTimeout(()=>{if(G.battle===windSaid)tell('wind'+(era()<=1?'a':'g'),`Wind: ${ms.toFixed(0)} m/s from the ${dir}`,era()<=1?'An arrow drifts metres in a crosswind at long range: archers aimed off into the wind.':'Wind pushes a bullet sideways, more the further it flies: at long range a marksman aims off into the wind.')},9000)}
/* ---------------- each frame ---------------- */
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{
    P.heat=Math.max(0,P.heat-dt*(P.heat>1?.035:.022));if(P.heat>.7&&Math.random()<dt*P.heat*3&&G.smoke&&!P.ride){const c=G.cam.position,f=new THREE.Vector3(0,0,-1).applyQuaternion(G.cam.quaternion);G.smoke(c.x+f.x*.9,c.y-.05,c.z+f.z*.9,{s:.12,s1:.6,life:1.6,a:.18,c:.75,vy:.6})}
    loadTick(dt);hearTick(dt);windTick(dt);windNote();
    // cleaning in camp clears the fouling and cools the barrel
    if(G.battle&&G.battle.camp){const R=G.routine&&G.routine._R&&G.routine._R();if(R&&R.steps&&R.steps.find(s=>s.id==='clean'&&s.done)){P.foul=0}P.heat=0}
  }catch(e){console.error(e)}return r};
G.realism2={state:()=>({kg:P.kg,heat:P.heat,foul:P.foul,ear,ring}),load};
})();
