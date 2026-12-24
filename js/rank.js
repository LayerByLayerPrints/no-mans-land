/* No Man's Land — rank. Experience in the field (men downed, waves held, battles survived, what you have learned) moves a
   soldier up through the ranks of his army and era. Rank changes what you do: from corporal you lead men in battle (they
   follow you, hold where you tell them or go where you point, and in a line of muskets they fire when you give the word);
   from sergeant you call the roll and inspect weapons in camp instead of the sergeant; as an officer you take the roll-call
   report and give the orders yourself. Promotions are given between battles, as field promotions were. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const era=()=>G.war?G.war.era:4;
// [name, experience needed, tier] — tier 0 private, 1 junior NCO (leads a few), 2 sergeant, 3 junior officer, 4 company commander
const LADDERS={
 0:[['Miles',0],['Decanus',150],['Tesserarius',400],['Optio',800],['Centurio',1400]],
 1:[['Soldier',0],['Vintenar',150],['Sergeant',400],['Centenar',800],['Captain',1400]],
 2:[['Private',0],['Corporal',150],['Sergeant',400],['Ensign',800],['Captain',1400]],
 3:[['Private',0],['Corporal',150],['Sergeant',400],['Lieutenant',800],['Captain',1400]],
 4:[['Private',0],['Corporal',150],['Sergeant',400],['Lieutenant',800],['Captain',1400]]};
const DUTY=['You follow orders.','You lead a fire team of three men in battle.','You lead your section: you call the roll and inspect weapons in camp, and seven men follow you in battle.','You are an officer: the sergeant reports to you, you give the orders, and a platoon follows you. In a line of muskets, it fires when you give the word.','You command the company: the officers and sergeants answer to you.'];
const CMD=[0,3,7,12,16];
const ladder=()=>LADDERS[Math.min(4,era())]||LADDERS[4];
let S={xp:0,rk:0,on:false};          // the life in progress (main.js keeps it with the rest of the life)
function rankOf(xp){const L=ladder();let r=0;for(let i=0;i<L.length;i++)if(xp>=L[i][1])r=i;return r}
function name(r){return ladder()[r==null?S.rk:r][0]}
function tier(){return S.on?S.rk:0}
function next(){const L=ladder();return S.rk<L.length-1?L[S.rk+1]:null}
// experience for a battle: what was done, held, survived and learned
function award(st,win,learnedGain){const k=st.kills||0,gain=k*10+(st.heads||0)*5+(st.waves||0)*20+(win?60:P.alive?25:0)+Math.round((st.t||0)/60)*2+Math.max(0,learnedGain|0)*3;
  S.xp+=gain;const before=S.rk;S.rk=rankOf(S.xp);return{gain,promoted:S.rk>before?S.rk:null,from:before}}
function use(L){S=L.rank||(L.rank={xp:0,rk:0,on:true});S.on=true;S.rk=Math.max(S.rk||0,rankOf(S.xp));hud()}
function off(){S={xp:0,rk:0,on:false};hud()}
/* ---------------- the HUD badge ---------------- */
let el=null;function hud(){if(!el){el=document.createElement('div');el.id='rankb';el.style.cssText='position:fixed;left:24px;bottom:96px;z-index:30;pointer-events:none;font:600 12px/1.25 system-ui,sans-serif;color:#efe6cf;text-shadow:0 1px 2px #000;letter-spacing:.02em';document.body.appendChild(el)}
  if(!S.on){el.style.display='none';return}const n=next(),L=ladder(),lo=L[S.rk][1],pct=n?Math.min(100,(S.xp-lo)/(n[1]-lo)*100):100;
  el.style.display='block';el.innerHTML=`<div style="font-size:13px">${chev(S.rk)} ${name()}</div><div style="width:150px;height:4px;background:rgba(0,0,0,.45);margin-top:4px;border-radius:2px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#d8b860"></div></div><div style="font-weight:500;opacity:.8;margin-top:3px">${n?`${S.xp} / ${n[1]} to ${n[0]}`:`${S.xp} experience`}${squad.length&&tier()>0?` · ${squad.filter(u=>u.alive).length} men · ${ORD[ord]}`:''}</div>`}
const chev=r=>['·','❯','❯❯','◆','◆◆'][r]||'';
/* ---------------- commanding men in battle ---------------- */
let squad=[],ord=0,ordT=0,lineHint=0,lastB=null,pickT=0;const ORD=['following you','holding','advancing'];
function pickMen(){squad=[];if(tier()<1||!G.battle||G.battle.camp)return;const n=CMD[tier()];
  const c=G.units.filter(u=>u.alive&&u.team===0&&!u.isProxy&&!u.sq&&u.ai&&!u.seat&&u.role!=='officer'&&!u.crew&&!u.ride&&u.ai.style!=='form').sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));
  lineHint=0;squad=c.slice(0,n);for(const u of squad){u.mine=1;u.ai.style='hold';u.ai.post={x:u.x,z:u.z};u.ai.atPost=false}ord=0;ordT=0;hud()}
function slotFor(i,ax,az,yaw){const row=Math.floor(i/4)+1,col=(i%4)-1.5;const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  return{x:ax-fx*(-2.2*row)+rx*col*2.6,z:az-fz*(-2.2*row)+rz*col*2.6}}
function order(){if(tier()<1||!squad.length)return false;ord=(ord+1)%3;const look=P.yaw;
  if(ord===1){const ax=P.x,az=P.z;squad.forEach((u,i)=>{if(!u.alive)return;const s=slotFor(i,ax,az,look+Math.PI);u.ai.post=s;u.ai.atPost=false})}
  if(ord===2){// where you are looking, out to 40 m
    const d=40,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let tx=P.x+fx*d,tz=P.z+fz*d;squad.forEach((u,i)=>{if(!u.alive)return;const s=slotFor(i,tx,tz,P.yaw);u.ai.post=s;u.ai.atPost=false})}
  const line=[['"On me! Follow me!"','"Hold here!"','"Advance! Go, go!"'],['"Follow me!"','"Hold this ground!"','"Forward!"']][era()<=3?1:0][ord];G.banner&&G.banner(line,ord===2?'Your men move up to where you were looking.':ord===1?'Your men take positions here.':'Your men follow you.');
  AU.shout&&AU.shout(P.x,P.y+1.6,P.z);hud();return true}
// you are the officer of a line of muskets: it fires on your word, not on its own
function lineVolley(){const sq=(G.squads||[]).find(s=>s.team===0&&s.type==='line'&&s.playerLed);if(!sq)return false;const alive=sq.units.filter(u=>u.alive);if(!alive.length)return false;
  if(sq.mode==='ready'){sq.mode='fire';sq.order='fire';sq.t=0;alive.forEach(u=>{u.ai.fireAt=G.time+Math.random()*.4;u.ai.fired=0});G.banner&&G.banner('"Fire!"','The line fires on your word.');AU.shout&&AU.shout(P.x,P.y+1.6,P.z);return true}
  G.banner&&G.banner('Reloading','The line is loading. Give the word when it is ready.');return true}
function cmd(){if(!S.on||tier()<1||P.ride)return;if(tier()>=3&&lineVolley())return;if(!order())G.banner&&G.banner('No men to command','Your men are all down, or none are near you.')}
// the line's officer is you: no officer is placed in it, and it waits for your word
const _sa=G.setupAllies;G.setupAllies=function(){const r=_sa.apply(this,arguments);try{if(tier()>=3&&G.war&&G.war.tac==='volley'){const sq=(G.squads||[]).find(s=>s.team===0&&s.type==='line');
    if(sq){sq.playerLed=1;const off=sq.units.find(u=>u.role==='officer');if(off){off.alive=false;off.root.parent&&off.root.parent.remove(off.root);sq.units=sq.units.filter(u=>u!==off);G.units=G.units.filter(u=>u!==off)}}}}catch(e){console.error(e)}return r};
// keep followers with you
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const r=_uv.apply(this,arguments);if(S.on&&tier()>=3&&G.battle&&!G.battle.camp&&!lineHint){const sq=(G.squads||[]).find(s=>s.team===0&&s.playerLed);if(sq&&sq.mode==='ready'){lineHint=1;G.banner&&G.banner('Your line is ready','The men have their muskets presented. Press '+(G.keyName?G.keyName('order'):'Y')+' to give the word to fire.')}}
  // a few seconds into each battle (once the men are on the ground) the men nearest you become yours
  if(S.on&&G.battle!==lastB){lastB=G.battle;squad=[];pickT=5;hud()}if(S.on&&pickT>0&&G.battle&&!G.battle.camp&&P.alive&&!P.chute&&!P.ride&&!G.introPlay){pickT-=dt;if(pickT<=0){pickMen();if(squad.length&&tier()>=1)G.banner&&G.banner(name()+': your men','You lead '+squad.length+' men. Press '+(G.keyName?G.keyName('order'):'Y')+' to order them: follow me, hold here, advance to where you look.')}}
  if(S.on&&squad.length){ordT-=dt;
    if(ord===0&&ordT<=0){ordT=1.2;const back=P.yaw;let k=0;for(const u of squad){if(!u.alive)continue;const s=slotFor(k++,P.x,P.z,back+Math.PI),p=u.ai.post;if(!p||Math.hypot(p.x-s.x,p.z-s.z)>3.5){u.ai.post=s;u.ai.atPost=false}}}
    // a led line holds its fire: the automatic volley is held back until you give the word
    }
  // a line you lead stands with muskets presented and does not fire until you give the word
  {const sq=(G.squads||[]).find(s=>s.team===0&&s.playerLed);if(sq&&sq.mode==='ready')sq.t=Math.min(sq.t,2.0)}
  return r};
G.rank={dbg:()=>({pickT,lb:!!lastB,same:lastB===G.battle,n:squad.length}),use,off,award,name,tier,next,ladder,duty:r=>DUTY[r==null?tier():r],cmd,pickMen,hud,state:()=>S,men:()=>squad};
})();
