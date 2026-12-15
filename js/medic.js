/* No Man's Land — playing the medic: find the wounded, get to them, press E to treat them. */
(function(){
const G=NMLG,AU=NMLAU,P=G.P;
let T=null,callT=0;
const isMed=()=>G.div&&G.div.id==='med';
function hurt(u){return u.alive&&u.team===0&&!u.crowd&&!u.remote&&u.hp0&&u.hp<u.hp0*.9}
function nearestHurt(r){let b=null,bd=r;for(const u of G.units){if(!hurt(u))continue;const d=Math.hypot(u.x-P.x,u.z-P.z);if(d<bd&&Math.abs(u.y-P.y)<1.6){bd=d;b=u}}return b?{u:b,d:bd}:null}
function side(u){const a=Math.atan2(u.x-P.x,u.z-P.z),f=Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw));let d=a-f;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;
  return Math.abs(d)<.5?'ahead':Math.abs(d)>2.6?'behind you':d<0?'to your right':'to your left'}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){_uv(dt);if(!isMed()||!P.alive||P.ride)return;
  if(T){const u=T.u;if(!u.alive||Math.hypot(u.x-P.x,u.z-P.z)>2.6){T=null;G.prompt='Treatment interrupted';return}
    T.t+=dt;P.fireT=Math.max(P.fireT||0,.2);G.prompt='Treating the wounded… '+Math.round(T.t/3*100)+'%';
    if(T.t>=3){u.hp=u.hp0;u.ai.wounded=0;u.ai.supp=0;u.medBy=null;T=null;G.stats&&(G.stats.saves=(G.stats.saves||0)+1);AU.mech&&AU.mech('in');G.banner&&G.banner('Patched up','He\'s back in the fight. '+(G.stats&&G.stats.saves?G.stats.saves+' treated so far.':''))}return}
  const n=nearestHurt(60);if(!n)return;
  if(n.d<2.2){if(!G.prompt)G.prompt='Press E to treat the wounded '+(n.u.role==='mg'?'machine gunner':n.u.role==='officer'?'officer':'soldier')}
  else if(!G.prompt)G.prompt='Medic! Wounded comrade '+Math.round(n.d)+' m '+side(n.u);
  callT-=dt;if(callT<=0){callT=6+Math.random()*6;if(AU.shout)AU.shout(n.u.x,n.u.y+1.4,n.u.z)}};
const _ia=G.interact;G.interact=function(){if(isMed()&&P.alive&&!P.ride&&!T){const n=nearestHurt(2.2);if(n){T={u:n.u,t:0};n.u.medBy=G.PT;AU.mech&&AU.mech('out');return true}}return _ia()};
})();
