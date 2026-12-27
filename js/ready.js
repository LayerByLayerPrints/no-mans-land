/* ready.js: carrying the rifle like a soldier, not a target-shooter.
   Standing still with nothing to shoot at, the weapon goes to the side, carried exactly as when you run. Walk, run, aim, fire, reload, or work the weapon, and it comes up in front of you again.
   Pull the trigger from the low ready and the rifle comes up first (a fifth of a second), then the shot goes. */
(function(){
const G=NMLG,P=G.P;const cl=(v,a,b)=>v<a?a:v>b?b:v;
let low=0,still=0,pend=false;
function busy(){const s=P.state;return(P.ads||0)>.04||G.mouse.r||(G.time-(P.lastShot||-9))<2.2||s==='reload'||s==='cycle'||s==='switch'||s==='throw'||s==='swing'||s==='lock'||s==='draw'||s==='aim'||
  (G.vr&&G.vr.on&&G.vr.on())||P.slot||P.unarmed||P.swim||P.ride||P.seatV||P.stance===2||(P.prone||0)>.3||!P.alive||(G.fpAnim&&G.fpAnim.busy&&G.fpAnim.busy())}
const moving=()=>Math.hypot(P.vx||0,P.vz||0)>.55||P.sprint||P.y>(P.ground||P.y)+.1;
const _up=G.updatePlayer;G.updatePlayer=function(dt){const M=G.mouse;let held=null;
  if(dt>.0005&&low>.15&&(M.l||M.pressed)&&!P.slot&&P.alive&&!P.ride){pend=true;held=M.l;M.l=false;M.pressed=false}
  try{return _up.apply(this,arguments)}finally{if(held!=null)M.l=held;
    if(dt>.0005){const up=busy()||moving()||pend||M.l;still=up?0:still+dt;const tgt=still>.6?1:0;low+=(tgt-low)*Math.min(1,dt*(tgt>low?3.2:pend||M.l?16:9));if(low<.004)low=0;
      if(pend&&low<.12){pend=false;M.pressed=true}}}};
const _vp=G.vmPose;G.vmPose=function(dt){const o=(_vp&&_vp.apply(this,arguments))||[0,0,0,0,0,0];if(low<=0)return o;
  // the same carry as when you run (player.js: the sprint pose), eased in and out so it moves like an arm rather than a slide;
  // the part the sprint pose already supplies is not added twice
  const k=low*low*(3-2*low)*(1-(P.sprintB||0));
  // a pistol is carried pulled in close to the chest, both hands on it, muzzle a little down
  {const w=G.weap&&G.weap();if(w&&w.pistol)return[o[0]-.04*k,o[1]-.02*k,o[2]+.13*k,o[3]-.42*k,o[4]+.08*k,o[5]]}
  return[o[0]-.06*k,o[1]-.06*k,o[2],o[3]-.35*k,o[4]+.75*k,o[5]+.25*k]};
G.lowReady=()=>low;
})();
