/* armorer.js: in camp, before you move up, you can change what is fitted to your rifle.
   At the cleaning table (or the rack in your tent) the rifle comes up across your body, your left hand holding it under the
   middle. Choose a slot and a fitting, and your right hand does the work: it takes hold of the old part, slides it off its rail
   (or unscrews it from the muzzle, or lifts it off the top), puts it away in your kit, brings out the new one and slides it on
   until it clicks. Only what that rifle could really carry in that war and year is offered. The rifle you leave the table with
   is the one in your hands, on your back and in the battle. */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,P=G.P,V3=THREE.Vector3,PI=Math.PI;
const cl=(v,a,b)=>v<a?a:v>b?b:v,ease=u=>{u=cl(u,0,1);return u*u*(3-2*u)},lerpV=(a,b,u)=>a.clone().lerp(b,u);
const SL=['optic','muzzle','under','side','bay','sling','finish'];
const SN={optic:'Sight',muzzle:'Muzzle',under:'Under the barrel',side:'Laser / light',bay:'Bayonet',sling:'Sling',finish:'Finish'};
// the way each part comes off or goes on, in the rifle's own frame (-z is the muzzle end)
const OFF={optic:[0,1,0],muzzle:[0,0,-1],under:[0,-1,0],side:[1,0,0],bay:[0,0,-1],sling:[0,-1,0],finish:[0,1,0]};
const LAUNCH=/^(m203|m320|gp25|m7gl)$/;
let FT=null,thingAdded=null;const LB={};
const say=(a,b)=>G.banner&&G.banner(a,b);
function camp(){return !!(G.battle&&G.battle.camp)}
function withRis(k){const p=FT&&FT.pool;return Object.assign({},k,{ris:!!(p&&p.ris&&(k.side||k.under==='vfg'||k.under==='afg'))})}
function build(kit){const g=A.gunModel(FT.gid,withRis(kit));if(G.gunDress)try{G.gunDress(g)}catch(e){}g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
  // centre it in the holder (the same offset every time, so the rifle does not jump when a part changes)
  if(!FT.ofs){g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new V3());FT.ofs=new V3(-c.x,-c.y,-c.z)}g.position.copy(FT.ofs);return g}
function label(slot,code){const key=FT.gid+'|'+slot+'|'+code;if(LB[key])return LB[key];let s=code==null?'None':String(code);
  try{const g=A.gunModel(FT.gid,{id:FT.gid,[slot]:code});const n=g&&g.userData.P&&g.userData.P.kit&&g.userData.P.kit.names;if(n&&n.length)s=n.join(', ')+(code==null?' (issued)':'');}catch(e){}return LB[key]=s}
const parts=(m,slot)=>m?m.children.filter(c=>c.userData.slot===slot):[];

/* ---------------- the work, step by step ---------------- */
function startOp(slot,to){const kit=Object.assign({},FT.kit,{[slot]:to}),old=parts(FT.M,slot),newM=build(kit),nw=parts(newM,slot);
  const cen=(m,ps)=>{if(!ps.length)return new V3();m.updateMatrixWorld(true);const bb=new THREE.Box3();for(const p of ps)bb.expandByObject(p);const w=bb.getCenter(new V3());return m.worldToLocal(w)};
  FT.op={slot,to,kit,t:0,old,nw,newM,swapped:false,oc:cen(FT.M,old),nc:null,ob:old.map(p=>p.position.clone()),nb:nw.map(p=>p.position.clone()),dir:new V3(...OFF[slot]),snd:{}};
  // the new rifle's part centre, measured where it will sit
  {const H=FT.H;H.add(newM);newM.visible=false;FT.op.nc=cen(newM,nw);H.remove(newM)}
  AU.mech&&AU.mech('rustle')}
function shift(m,ps,base,centre,target){const d=target.clone().sub(centre);ps.forEach((p,i)=>p.position.copy(base[i]).add(d))}
// hand and part positions over time; returns the right hand's world point and grip
function stepOp(F,dt){const o=FT.op,H=FT.H,hasOld=o.old.length>0,hasNew=o.nw.length>0;o.t+=dt;const t=o.t;
  const RW=F.g.localToWorld(new V3(.07,-.5,-.36)),PW=F.g.localToWorld(new V3(.22,-.9,-.18));
  const disp=(m,c,s)=>m.localToWorld(c.clone().addScaledVector(o.dir,s));const toLocal=(m,w)=>m.worldToLocal(w.clone());
  const once=(k,f)=>{if(!o.snd[k]){o.snd[k]=1;f()}};
  let hw=RW,grip=.35;
  if(!hasOld&&!hasNew){// a finish: rub it on with the hand, and the new look is there halfway
    const c=FT.M.localToWorld(new V3(0,.03,0));const u=t/1.2;hw=lerpV(RW,c,ease(u*3)).add(new V3(Math.sin(t*16)*.04,0,0));grip=.6;if(u>.5&&!o.swapped)swap();if(u>=1){finishOp();return{hw:RW,grip:.35}}return{hw,grip}}
  const rem=hasOld?1.1:0;
  if(hasOld&&t<rem){const M=FT.M;
    if(t<.35){hw=lerpV(RW,disp(M,o.oc,0),ease(t/.35));grip=.35+.5*ease(t/.35)}
    else if(t<.8){const s=ease((t-.35)/.45)*.22;once('off',()=>AU.mech&&AU.mech('out'));shift(M,o.old,o.ob,o.oc,o.oc.clone().addScaledVector(o.dir,s));if(o.slot==='muzzle')o.old.forEach(p=>p.rotation.z+=dt*9);hw=disp(M,o.oc,s);grip=.85}
    else{const w=lerpV(disp(M,o.oc,.22),PW,ease((t-.8)/.3));shift(M,o.old,o.ob,o.oc,toLocal(M,w));hw=w;grip=.85;once('bag',()=>AU.mech&&AU.mech('rustle'))}
    return{hw,grip}}
  if(!o.swapped)swap();const M=FT.M,ta=rem;
  if(!hasNew){const u=(t-ta)/.35;hw=lerpV(PW,RW,ease(u));if(u>=1){finishOp();return{hw:RW,grip:.35}}return{hw,grip:.4}}
  const T=t-ta;
  if(T<.3){hw=lerpV(hasOld?PW:RW,PW,ease(T/.3));o.nw.forEach(p=>p.visible=false);grip=.6}
  else if(T<.65){const w=lerpV(PW,disp(M,o.nc,.22),ease((T-.3)/.35));o.nw.forEach(p=>p.visible=true);shift(M,o.nw,o.nb,o.nc,toLocal(M,w));hw=w;grip=.85}
  else if(T<1.05){const s=.22*(1-ease((T-.65)/.4));shift(M,o.nw,o.nb,o.nc,o.nc.clone().addScaledVector(o.dir,s));if(o.slot==='muzzle')o.nw.forEach(p=>p.rotation.z-=dt*9);hw=disp(M,o.nc,s);grip=.85}
  else{once('click',()=>{AU.mech&&AU.mech('click');o.nw.forEach((p,i)=>{p.position.copy(o.nb[i]);p.rotation.z=Math.round(p.rotation.z/(2*PI))*2*PI})});const u=(T-1.05)/.3;hw=lerpV(disp(M,o.nc,0),RW,ease(u));grip=.85-.5*ease(u);if(u>=1){o.nw.forEach(p=>p.rotation.z=0);finishOp();return{hw:RW,grip:.35}}}
  return{hw,grip}}
function swap(){const o=FT.op;o.swapped=true;const H=FT.H;H.remove(FT.M);FT.M=o.newM;FT.M.visible=true;H.add(FT.M);if(o.nw.length)o.nw.forEach(p=>p.visible=false)}
function finishOp(){const o=FT.op;FT.kit=o.kit;FT.op=null;ui();if(FT.queue.length){const n=FT.queue.shift();startOp(n.slot,n.to)}}

/* ---------------- choosing ---------------- */
function choose(slot,to){if(!FT||FT.op)return;const k=FT.kit,q=[];
  // what cannot go together: a launcher takes the place the bayonet fixes to; a bayonet will not go on with a launcher fitted
  if(slot==='under'&&LAUNCH.test(to||'')&&k.bay)q.push({slot:'bay',to:null});
  if(slot==='bay'&&to&&LAUNCH.test(k.under||''))q.push({slot:'under',to:null});
  q.push({slot,to});const f=q.shift();FT.queue=q;startOp(f.slot,f.to)}
function cycle(d){if(!FT||FT.op)return;const s=FT.slots[FT.sel],L=FT.pool[s];let i=L.indexOf(FT.kit[s]==null?null:FT.kit[s]);if(i<0)i=0;i=(i+d+L.length)%L.length;choose(s,L[i])}

/* ---------------- the panel ---------------- */
function ui(){let el=document.getElementById('fitui');if(!FT){if(el)el.style.display='none';return}
  if(!el){el=document.createElement('div');el.id='fitui';document.body.appendChild(el);const st=document.createElement('style');st.textContent=
    '#fitui{position:fixed;right:3vw;top:50%;transform:translateY(-50%);width:min(380px,34vw);background:rgba(14,15,13,.86);color:#ece6d6;padding:16px 18px;border:1px solid rgba(255,255,255,.12);font:500 14px/1.45 system-ui,sans-serif;z-index:40}'+
    '#fitui h3{margin:0 0 2px;font:400 26px/1.1 "Bebas Neue",sans-serif;letter-spacing:.02em}#fitui .sub{opacity:.7;font-size:12px;margin-bottom:10px}#fitui .r{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;padding:6px 8px;margin:0 -8px}'+
    '#fitui .r.on{background:rgba(255,255,255,.1)}#fitui .r b{font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.04em;opacity:.75;grid-column:1/3}#fitui .r span{grid-column:1/3}#fitui .r.on span:before{content:"‹ ";opacity:.6}#fitui .r.on span:after{content:" ›";opacity:.6}'+
    '#fitui .k{margin-top:10px;font-size:12px;opacity:.75}#fitui kbd{border:1px solid rgba(255,255,255,.35);padding:0 4px;font:inherit}#fitui .busy{opacity:.55}';document.head.appendChild(st)}
  const k=G.keyName||(x=>x);el.style.display='block';
  el.innerHTML=`<h3>${G.pgunName||'Your rifle'}</h3><div class="sub">What this rifle could carry here, in ${(G.war&&(G.war.by!=null?G.war.by:G.war.s))||''}</div>`+FT.slots.map((s,i)=>`<div class="r${i===FT.sel?' on':''}${FT.op?' busy':''}"><b>${SN[s]}</b><span>${label(s,FT.kit[s]==null?null:FT.kit[s])}</span></div>`).join('')+
    `<div class="k"><kbd>${k('fwd')}</kbd>/<kbd>${k('back')}</kbd> choose · <kbd>${k('left')}</kbd>/<kbd>${k('right')}</kbd> change · mouse turns the rifle · <kbd>${k('leanR')}</kbd> done</div>`}

/* ---------------- open and close ---------------- */
function open(){if(FT||!camp()||!P.alive)return;if(G.fpAnim&&G.fpAnim.busy())return;const gid=G.pgun,pool=gid&&A.gunPool&&A.gunPool(gid);
  if(!pool){say('Nothing to fit','There is nothing that could be fitted to this weapon in this war.');return}
  const slots=SL.filter(s=>pool[s]&&pool[s].length>1);if(!slots.length){say('Nothing to fit','There is nothing that could be fitted to this weapon in this war.');return}
  const gp=G.pgunP&&G.pgunP(),cur=Object.assign({id:gid},gp&&gp.kitSpec||{});delete cur.ris;
  FT={gid,pool,slots,sel:0,kit:cur,op:null,queue:[],rot:0,tilt:0,lt:null};
  if(!G.fpAnim.play('fit',{dur:1e6})){FT=null;return}ui();AU.mech&&AU.mech('rustle')}
function close(){if(!FT||FT.op)return;const kit=withRis(FT.kit),gid=FT.gid;FT=null;ui();G.fpAnim.stop();
  try{G.setPkit&&G.setPkit(gid,kit);G.equip&&G.equip(0)}catch(e){console.error(e)}const gp=G.pgunP&&G.pgunP(),n=gp&&gp.kit&&gp.kit.names;
  say(G.pgunName||'Your rifle',n&&n.length?'Now fitted with '+n.join(', ')+'.':'Nothing fitted: the rifle as issued.')}

if(G.fpAnim&&G.fpAnim.reg){const F_=G.fpAnim,Hd=F_.Hd;
  F_.reg('fit',{dur:1e6,props:[],block:true,
    setup(F){const W=new THREE.Group(),H=new THREE.Group();W.add(H);F.g.add(W);FT.W=W;FT.H=H;FT.M=build(FT.kit);H.add(FT.M)},
    mouse(F,dx,dy){if(FT){FT.rot=cl(FT.rot+dx*.004,-1.2,1.2);FT.tilt=cl(FT.tilt+dy*.003,-.5,.6)}return true},
    pose(F,k,t){if(!FT||!FT.W)return{R:Hd(F_.RD),L:Hd(F_.LD),cam:[-.38,0,0,0]};const dt=FT.lt==null?0:Math.min(.05,t-FT.lt);FT.lt=t;
      // the rifle across your body, muzzle to the right, the side with the rails toward you, tilted to show the top
      FT.W.position.set(0,-.36,-.5);FT.W.rotation.set(.42+FT.tilt,0,0);FT.H.rotation.set(0,-PI/2+FT.rot,0);FT.W.updateMatrixWorld(true);
      let r={hw:F.g.localToWorld(new V3(.07,-.5,-.36)),grip:.35};if(FT.op)r=stepOp(F,dt);
      const h=F.g.worldToLocal(r.hw.clone()),lw=F.g.worldToLocal(FT.M.localToWorld(new V3(0,-.05,.08)));
      return{R:Hd([h.x,h.y+.02,h.z+.03, 0,-.45,-1, 0,-1,0, r.grip]),L:Hd([lw.x,lw.y-.03,lw.z, 0,.15,-1, 0,1,0, .8]),cam:[-.38,0,0,0]}}})}

// keys while the bench is open: they are the bench's, not the body's
addEventListener('keydown',e=>{if(!FT)return;const c=e.code,kb=G.physKey||((i,d)=>d);let used=true;
  if(c===kb('fwd','KeyW')||c==='ArrowUp'){if(!FT.op){FT.sel=(FT.sel-1+FT.slots.length)%FT.slots.length;ui()}}
  else if(c===kb('back','KeyS')||c==='ArrowDown'){if(!FT.op){FT.sel=(FT.sel+1)%FT.slots.length;ui()}}
  else if(c===kb('left','KeyA')||c==='ArrowLeft'){if(!e.repeat)cycle(-1)}
  else if(c===kb('right','KeyD')||c==='ArrowRight'){if(!e.repeat)cycle(1)}
  else if(c===kb('leanR','KeyE')||c==='Backspace'){if(!e.repeat)close()}
  else if(c==='Escape'){close();used=false}else used=false;
  if(used){e.stopImmediatePropagation&&e.stopImmediatePropagation();e.preventDefault&&e.preventDefault()}},true);

// the place to do it: the cleaning table, or the rack in your tent, once you have your rifle
const _up=G.updatePlayer;G.updatePlayer=function(dt){const r=_up.apply(this,arguments);try{
    if(!camp()){thingAdded=null;if(FT){FT=null;ui()}return r}
    if(FT&&(!P.alive||!(G.fpAnim&&G.fpAnim.busy()))){FT=null;ui()}
    if(thingAdded&&!G.things.includes(thingAdded))thingAdded=null;
    if(!thingAdded&&G.lifeWorld&&G.lifeWorld.kit&&!P.unarmed&&G.pgun&&A.gunPool&&A.gunPool(G.pgun)){const tb=G.things.find(t=>t.duty==='clean'),tt=G.lifeWorld.state&&G.lifeWorld.state()&&G.lifeWorld.state().tent;
      const at=tb?{x:tb.x+1.4,y:tb.y,z:tb.z}:tt?{x:tt.x-.2,y:tt.base+.9,z:tt.z-1.9}:null;
      if(at){thingAdded=G.lifeWorld.kit.thing({x:at.x,y:at.y,z:at.z,r:1.5,kind:'fittings',anim:null,snd:'rustle',verb:'change the fittings on your rifle',act:()=>open()})}}}catch(e){}return r};
G.fitting={open,close,choose,cycle,state:()=>FT};
})();
