/* No Man's Land — a second layer of animation over the soldiers and your own hands, for the things real people do.
   Soldiers: run with the rifle carried across the body at high port and lean into it; hunch and tuck their heads under fire;
   limp when hurt in the leg or badly wounded, and press a hand to the wound when they are still; puff and heave after a run;
   scan the ground with their eyes and head when nothing is in front of them; wave the men on as they lead a rush; push back a
   helmet, wipe a brow or rub cold hands when there is nothing to do; turn their heads toward a nearby blast.
   You: the rifle pulls back and points up when you walk into a wall; it rises and falls with your breathing when you are blown;
   it trembles in a wounded arm; it dips when you drop to a crouch or land from a jump. */
(function(){
const G=NMLG,P=G.P;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const blend=(o,x,y,z,k)=>{if(k<=0)return;o.rotation.x=lerp(o.rotation.x,x,k);o.rotation.y=lerp(o.rotation.y,y,k);o.rotation.z=lerp(o.rotation.z,z,k)};
const era=()=>G.war?G.war.era:4;
let lastBlast=null;
/* ---------------- soldiers: before the arms are placed ---------------- */
G.animPre=function(u,dt){const J=u.J,ai=u.ai||{};if(!J||!J.spine)return;const X=u.x2||(u.x2={puff:0,fid:8+Math.random()*25,fidT:-1,fidK:'',scan:Math.random()*9,wave:-1,waveT:.5,flin:0,look:0,lookT:0});
  const t=G.time,spd=u.mv||0,pr=u.prB||0,aim=u.aimB||0,gun=u.w&&u.w!=='bow'&&u.w!=='sword'&&!(u.lo&&(u.lo.melee||u.lo.spear));
  // breath: a run leaves a man blowing for a while
  X.puff=cl(X.puff+(spd>3.1?dt*.22:-dt*.07),0,1);
  // under fire: shoulders up, head down
  X.flin+=((cl(ai.supp||0,0,1)>.3?1:0)*cl(ai.supp||0,0,1)-X.flin)*Math.min(1,dt*5);
  const run=sm(3,5,spd)*(1-pr);
  // high port at the run: muzzle up and across the chest, the way soldiers are taught to carry a rifle when moving fast
  if(gun&&J.wpn&&aim<.4&&u.relT<0&&u.thT<0&&run>0){const w=J.wpn,k=run*(1-aim/.4);w.rotation.x=lerp(w.rotation.x,-.6,k);w.rotation.y=lerp(w.rotation.y,.55,k);w.rotation.z=lerp(w.rotation.z,.35,k);w.position.x=lerp(w.position.x,-.04,k);w.position.y=lerp(w.position.y,.32,k);w.position.z=lerp(w.position.z,.24,k)}
  // lean into the run; heave when blown; hunch when shot at
  J.spine.rotation.x+=run*.12+Math.sin(t*4.6+u.id)*.035*X.puff*(1-run)+X.flin*.22*(1-pr);
  J.neck.rotation.x+=X.flin*.3*(1-pr)+X.puff*.05;
  // a man with nothing in front of him looks about him
  if(!ai.tgt&&spd<.3&&aim<.3&&pr<.5){X.scan+=dt;const s=Math.sin(X.scan*.45)*.6+Math.sin(X.scan*1.3)*.12,hold=Math.sin(X.scan*.2)>.6?0:1;J.neck.rotation.y+=s*.6*hold;J.head.rotation.y=(J.head.rotation.y||0)+s*.25*hold}
  // a blast nearby: every head turns toward it for a moment
  if(lastBlast&&t-lastBlast.t<1.6){const dx=lastBlast.x-u.x,dz=lastBlast.z-u.z,d=Math.hypot(dx,dz);if(d<60&&d>2){const yaw=Math.atan2(dx,dz)-u.yaw,a=Math.atan2(Math.sin(yaw),Math.cos(yaw)),k=(1-(t-lastBlast.t)/1.6)*(1-pr);J.neck.rotation.y+=cl(a,-1.1,1.1)*.6*k;J.spine.rotation.y+=cl(a,-1.1,1.1)*.15*k}}
  // the wounded limp: one leg will not take the weight
  const hurt=u.hp0?1-u.hp/u.hp0:0;if(hurt>.55&&spd>.4&&pr<.5){const k=sm(.55,.8,hurt);J.rth.rotation.x*=1-.5*k;J.rkn.rotation.x*=1-.45*k;J.hips.rotation.z+=Math.sin(u.ph)*.08*k;J.spine.rotation.z-=Math.sin(u.ph)*.05*k}
};
/* ---------------- soldiers: after the arms are placed ---------------- */
G.animPost=function(u,dt){const J=u.J,ai=u.ai||{},X=u.x2;if(!J||!X||!J.lsh)return;const t=G.time,spd=u.mv||0,pr=u.prB||0,aim=u.aimB||0;
  const busy=u.relT>=0||u.thT>=0||u.swT>=0||pr>.4||u.lo&&(u.lo.shield||u.lo.drum)||u.seat;
  // leading the rush or the advance: the left hand comes off the weapon to wave the men on
  const leads=(ai.lead||u.role==='officer')&&(ai.style==='rush'||ai.style==='free'&&spd>2.5||u.role==='officer'&&ai.style==='form'&&spd>.5);
  if(leads&&!busy&&aim<.5){X.waveT-=dt;if(X.waveT<=0&&X.wave<0){X.wave=0;X.waveT=2.5+Math.random()*2.5}}
  if(X.wave>=0){X.wave+=dt/1.3;const w=X.wave,k=Math.min(sm(0,.15,w),1-sm(.85,1,w))*(busy?0:1),sw=Math.sin(w*Math.PI*2.5);
    blend(J.lsh,-2.55+sw*.75,0,-.15,k);blend(J.lel,-.25-Math.max(0,sw)*.4,0,0,k);if(w>=1)X.wave=-1}
  // nothing to do: push the helmet back, wipe the brow, rub cold hands, settle the sling
  else if(!ai.tgt&&spd<.2&&aim<.2&&!busy){if(X.fidT<0){X.fid-=dt;if(X.fid<=0){X.fidT=0;const cold=G.war&&(G.war.t==='snow'||G.war.wx==='snow');X.fidK=cold&&Math.random()<.6?'rub':Math.random()<.5?'brow':'helmet'}}
    else{X.fidT+=dt/(X.fidK==='rub'?2.6:1.7);const f=X.fidT,k=Math.min(sm(0,.25,f),1-sm(.75,1,f));
      if(X.fidK==='helmet'){blend(J.lsh,-2.6,.1,-.55,k);blend(J.lel,-1.9,0,0,k)}
      else if(X.fidK==='brow'){const s=Math.sin(f*Math.PI*3)*.18;blend(J.lsh,-2.25,.2+s,-.75,k);blend(J.lel,-2.15,0,0,k)}
      else{const s=Math.sin(f*Math.PI*8)*.12;blend(J.lsh,-.9+s,0,-.55,k);blend(J.lel,-1.5,0,0,k);blend(J.rsh,-.9-s,0,.55,k);blend(J.rel,-1.5,0,0,k)}
      if(f>=1){X.fidT=-1;X.fid=15+Math.random()*30}}}
  else if(X.fidT>=0){X.fidT=-1;X.fid=6+Math.random()*20}
  // badly hurt and still: a hand pressed to the wound
  const hurt=u.hp0?1-u.hp/u.hp0:0;if(hurt>.6&&spd<.3&&aim<.3&&!busy&&X.wave<0&&X.fidT<0){const k=sm(.6,.8,hurt);blend(J.lsh,-.25,0,-.35,k);blend(J.lel,-1.75,0,0,k)}
};
const _bl=G.blast;G.blast=function(x,y,z){lastBlast={x,z,t:G.time};return _bl.apply(this,arguments)};
/* ---------------- you ---------------- */
const V3=THREE.Vector3,_o=new V3(),_d=new V3();let wall=0,dip=0,lastSt=0,air=false,heave=0,wt=0;
G.vmPose=function(dt){if(!G.cam||P.ride)return null;const t=G.time;
  // the muzzle meets a wall: pull the rifle in and point it up, rather than through the bricks
  wt-=dt;if(wt<=0){wt=.08;let near=0;if(!(P.prone>.5))try{G.cam.getWorldPosition(_o);_d.set(0,0,-1).applyQuaternion(G.cam.quaternion);const h=G.ray&&G.ray(_o,_d,1.05);if(h){const d=h.t!=null?h.t:h.d!=null?h.d:h.dist;if(d!=null&&d<1.05)near=1-cl((d-.35)/.7,0,1)}}catch(e){}wall=near}
  const wk=(P._wk=(P._wk||0)+(wall-(P._wk||0))*Math.min(1,dt*10));
  // drop to a crouch or land from a fall: the weapon dips and springs back
  if(P.stance!==lastSt){if(P.stance>lastSt)dip=Math.max(dip,.6);lastSt=P.stance}const inAir=P.y>(P.ground||P.y)+.1;if(air&&!inAir)dip=Math.max(dip,cl(Math.abs(P.vy||0)/6,.3,1));air=inAir;dip=Math.max(0,dip-dt*3.2);const dk=Math.sin(dip*Math.PI)*dip;
  // blown: the rifle rises and falls with each breath
  heave+=((P.stam<40?(1-P.stam/40):0)-heave)*Math.min(1,dt*1.5);const br=Math.sin(t*4.2)*heave*(1-(P.ads||0)*.5);
  // a wounded arm shakes
  const tr=(P.armW||0)*(1-(P.ads||0)*.3),j=tr?((Math.sin(t*23)+Math.sin(t*31.7))*.5)*tr:0;
  return[wk*.03,-wk*.03-dk*.035+br*.008+j*.002,wk*.13,wk*.75+dk*.05-br*.015+j*.004,0,-wk*.15+j*.003]};
G.anim2={blast:()=>lastBlast};
})();
