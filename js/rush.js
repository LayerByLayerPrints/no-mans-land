/* No Man's Land — the men around you go when you go. Sprint toward the enemy and the friendly soldiers near you get up and
   rush forward with you, spread out on either side, a few metres behind; when you stop and get down, they stop and get down
   around you. In ages of hand-to-hand fighting they charge in with you. Soldiers in a drilled formation keep their ranks, and
   men crewing guns or vehicles, tending the wounded or broken by fear stay where they are. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const era=()=>G.war?G.war.era:4;
let on=false,runT=0,stopT=0,men=[],upd=0,saidB=null,cool=0;
const MAXR=32,MAXN=12;
function free(u){if(!u||!u.alive||u.team!==0||u===G.PT||u.seat||u.medic||u.medBy)return false;const st=u.ai&&u.ai.style;if(!st||['form','archer','seat','horse','rout','trench','charge'].includes(st))return false;
  if(u.mind&&u.mind.st==='panic')return false;if(u.sq&&u.sq.playerLed)return false;return true}
function slot(i,n){// a loose line abreast of you, every 4 to 5 metres, set back a little so you are at the point
  const side=i%2?1:-1,k=Math.floor(i/2)+1;return{lat:side*k*(4.2+Math.random()*1.2),back:2.5+k*1.2+Math.random()*2}}
function place(u){const s=u.ai.rs,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),lead=7;// out ahead of where you are heading
  const fx=-sy,fz=-cy,rx=cy,rz=-sy;u.ai.post={x:P.x+fx*(lead-s.back)+rx*s.lat,z:P.z+fz*(lead-s.back)+rz*s.lat};u.ai.atPost=false}
function start(){on=true;stopT=0;men=[];
  const cand=G.units.filter(u=>free(u)&&Math.hypot(u.x-P.x,u.z-P.z)<MAXR).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,MAXN);
  cand.forEach((u,i)=>{const ai=u.ai;ai.preRush=ai.style;if(ai.cover){ai.cover.taken=null;ai.cover=null}ai.goal=null;
    if(era()<=1||u.lo&&u.lo.melee){ai.style='charge'}else{ai.style='rush';ai.rs=slot(i,cand.length);place(u)}men.push(u)});
  if(men[0]&&men[0].ai)men[0].ai.lead=1;
  if(men.length){AU.shout&&AU.shout(P.x,P.y+1.6,P.z);if(saidB!==G.battle){saidB=G.battle;G.banner&&G.banner(era()<=1?'They charge with you':era()<=3?'"Forward!"':'"Move! Move!"',men.length+' men around you get up and go with you. Stop and get down, and they will too.')}
    try{window.NMLLEARN&&NMLLEARN.note&&NMLLEARN.note('rush','Going forward together',era()<=1?'Few men will charge alone. A charge carried when the front ranks went in together and the men behind could not see a way back.':'Men in a rush move together because a lone runner draws every rifle. Leaders went first: officers were killed at a far higher rate than their men.')}catch(e){}}}
function stop(){on=false;for(const u of men){if(!u.alive||!u.ai)continue;const ai=u.ai;ai.lead=0;if(ai.style==='rush'){// settle where they are: get down, find something to lie behind
    ai.style=ai.preRush==='skirm'||ai.preRush==='team'||ai.preRush==='ambush'?'hold':ai.preRush||'hold';ai.post={x:u.x,z:u.z};ai.atPost=true;ai.home={x:u.x,z:u.z}}}
  men=[];cool=2}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);try{
    const B=G.battle;if(!B||B.camp||!P.alive||P.ride||P.seatV||P.chute||P.swim||G.introPlay){if(on)stop();runT=0;return r}
    cool=Math.max(0,cool-dt);
    // toward the enemy (your side is +z, theirs -z), at a run
    const fwd=-P.vz,fast=P.sprint&&fwd>2.4||era()<=1&&P.state==='swing'&&fwd>1.5;
    if(!on){runT=fast?runT+dt:0;if(runT>.5&&!cool)start();return r}
    if(fast){stopT=0;runT=0}else stopT+=dt;
    if(stopT>1.4){stop();return r}
    // keep the line on you as you run; men who fall drop out of it
    upd-=dt;if(upd<=0){upd=.45;men=men.filter(u=>u.alive);for(const u of men)if(u.ai.style==='rush'&&fast)place(u);
      // others you pass on the way get up and join
      if(fast&&men.length<MAXN)for(const u of G.units){if(men.length>=MAXN)break;if(men.includes(u)||!free(u)||Math.hypot(u.x-P.x,u.z-P.z)>18)continue;const ai=u.ai;ai.preRush=ai.style;if(ai.cover){ai.cover.taken=null;ai.cover=null}ai.goal=null;if(era()<=1||u.lo&&u.lo.melee)ai.style='charge';else{ai.style='rush';ai.rs=slot(men.length,men.length+1);place(u)}men.push(u)}}
  }catch(e){console.error(e)}return r};
G.rush={state:()=>({on,men:men.length,runT,stopT}),start,stop};
})();
