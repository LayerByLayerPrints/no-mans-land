/* No Man's Land — playing alongside other people in the same war.
   Uses the artifact room: everyone who has the game open and picks the same war shares a named room.
   Each player's position, stance, vehicle and shots travel as presence; on your screen they appear as
   allied soldiers or aircraft with a tag, and the rounds they fire fly in your world too.
   Each player's battle (the AI soldiers) runs on their own machine. */
(()=>{
const G=window.NMLG,V3=THREE.Vector3,PI=Math.PI;
let room=null,war=null,wr=null,sendT=0,remotes=new Map(),lobbyN=0,warCount={},ui=null,lastShots=0,joining=false,lastLobby='';
const st=()=>window.NML&&NML.state?NML.state():'';
const inBattle=()=>{const s=st();return s==='play'||s==='intro'||s==='pause'};

function badge(){if(!ui){ui=document.createElement('div');ui.style.cssText='position:fixed;right:14px;bottom:12px;z-index:30;font:600 12px/1.4 Inter,system-ui,sans-serif;color:#dfe8d6;background:rgba(14,18,14,.62);border:1px solid rgba(160,200,140,.35);padding:6px 10px;border-radius:6px;pointer-events:none;display:none;text-shadow:0 1px 2px #000';document.body.appendChild(ui)}return ui}
function show(){const b=badge();if(!room){b.style.display='none';return}const s=st(),here=wr?wr.peers().filter(p=>!p.sameTab).length:0;
  let t='● '+lobbyN+' online';if(war&&inBattle())t+=' · '+(here?here+' other player'+(here>1?'s':'')+' in this war':'nobody else in this war yet');
  else if(G.war&&(s==='brief'||s==='menu')){const n=warCount[WI(G.war)]||0;if(n)t+=' · '+n+' fighting in '+G.war.n}
  b.textContent=t;b.style.display=(s==='play'||s==='pause')&&!here?'none':'block'}
const WI=w=>window.NML&&NML.wars&&w?NML.wars.indexOf(w.base||w):-1;

// lobby: who is online and which war they are in
function lobbyPresence(){if(!room)return;const w=inBattle()&&G.war?WI(G.war):-1,k=w+':'+st();if(k===lastLobby)return;lastLobby=k;room.presence({w,s:inBattle()?'battle':'menu'}).catch(()=>{})}
function onLobby(ch){lobbyN=ch.peers.length;warCount={};for(const p of ch.peers){const w=p.presence&&typeof p.presence.w==='number'?p.presence.w:-1;if(w>=0&&!p.sameTab)warCount[w]=(warCount[w]||0)+1}show()}

async function enter(){if(!room||joining)return;const w=WI(G.war);if(w<0)return;if(wr&&war===G.war)return;await leave();joining=true;
  try{wr=await room.join('war-'+w+(G.war.battle?'-b'+G.war.bi:''));war=G.war;wr.onPeers(onPeers,()=>{wr=null});lastShots=G.stats?G.stats.shots:0}catch(e){wr=null}joining=false}
async function leave(){for(const r of remotes.values())drop(r);remotes.clear();if(wr){const w=wr;wr=null;war=null;try{await w.leave()}catch(e){}}}

function onPeers(ch){for(const p of ch.joined)if(!p.sameTab&&G.banner&&inBattle())G.banner('Another player is here','Someone else is fighting this war with you. Look for the blue tag.');
  for(const p of ch.left){const r=remotes.get(p.peer);if(r){drop(r);remotes.delete(p.peer)}}show()}

// what you look like to the others
function myState(){const P=G.P,cam=G.cam,d=cam.getWorldDirection(new V3());let k='foot',q=null,v=null,ty=null;
  if(P.ride&&P.ride.type==='jet'&&G.playerPlane&&G.playerPlane()){const o=G.playerPlane();k='jet';q=[o.q.x,o.q.y,o.q.z,o.q.w].map(n=>+n.toFixed(3));v=o.v||null;ty=o.type;return{k,p:[+o.x.toFixed(1),+o.y.toFixed(1),+o.z.toFixed(1)],q,v,ty,sh:G.stats.shots,a:[+d.x.toFixed(3),+d.y.toFixed(3),+d.z.toFixed(3)],h:Math.round(P.hp),al:P.alive?1:0}}
  if(P.chute)k='chute';else if(P.ride)k=P.ride.type==='horse'?'horse':'ride';
  return{k,p:[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2)],yw:+P.yaw.toFixed(3),st:P.prone>.5?2:(P.eye<1.35?1:0),sh:G.stats?G.stats.shots:0,a:[+d.x.toFixed(3),+d.y.toFixed(3),+d.z.toFixed(3)],c:[+cam.position.x.toFixed(2),+cam.position.y.toFixed(2),+cam.position.z.toFixed(2)],h:Math.round(P.hp),al:P.alive?1:0,d:G.div?G.div.id:'inf',cp:G.battle&&G.battle.camp?1:0,ac:G.fpAnim&&G.fpAnim.kind()||(G.lifeWorld&&G.lifeWorld.riding&&G.lifeWorld.riding()?'ride':null),ua:P.unarmed?1:0}}

// how the others look to you
function tag(){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(20,40,80,.75)';x.beginPath();x.roundRect?x.roundRect(8,10,240,44,10):x.rect(8,10,240,44);x.fill();x.fillStyle='#bfe0ff';x.font='bold 26px Inter,system-ui,sans-serif';x.textAlign='center';x.fillText('ALLY PLAYER',128,42);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true,fog:false}));s.scale.set(2.4,.6,1);s.renderOrder=999;return s}
function makeFoot(r,s){const div=G.divisionsFor?G.divisionsFor(G.war).find(d=>d.id===s.d)||null:null;let u=null;
  try{const keep=G.units.slice();u=G.spawn(0,'rifle',s.p[0],s.p[2],{style:'hold',dressDiv:div});G.units.length=0;G.units.push(...keep)}catch(e){u=null}
  if(!u)return;u.remote=true;u.mv=0;u.aimB=0;u.aimP=0;u.look=0;u.st=0;r.u=u;r.kind='foot';r.tag=tag();G.world.add(r.tag)}
function makeJet(r,s){if(!G.VX||!G.VX.plane)return;const m=G.VX.plane(s.ty||'jet',s.v||undefined,0);G.world.add(m.g);r.m=m;r.kind='jet';r.tag=tag();r.tag.scale.set(9,2.25,1);G.world.add(r.tag)}
function drop(r){if(r.u&&r.u.root&&r.u.root.parent)r.u.root.parent.remove(r.u.root);if(r.m&&r.m.g.parent)r.m.g.parent.remove(r.m.g);if(r.tag&&r.tag.parent)r.tag.parent.remove(r.tag);r.u=r.m=r.tag=null}

function tickRemotes(dt){if(!wr)return;const seen=new Set();
  for(const p of wr.peers()){if(p.sameTab)continue;const s=p.presence;if(!s||!Array.isArray(s.p)||s.p.length!==3||!s.p.every(Number.isFinite))continue;seen.add(p.peer);
    let r=remotes.get(p.peer);if(!r){r={x:s.p[0],y:s.p[1],z:s.p[2],sh:s.sh|0};remotes.set(p.peer,r)}
    const want=s.k==='jet'?'jet':'foot';if(r.kind!==want){drop(r);r.kind=null;if(want==='jet')makeJet(r,s);else makeFoot(r,s);r.x=s.p[0];r.y=s.p[1];r.z=s.p[2]}
    const k=Math.min(1,dt*(want==='jet'?10:12));r.x+=(s.p[0]-r.x)*k;r.y+=(s.p[1]-r.y)*k;r.z+=(s.p[2]-r.z)*k;
    if(r.kind==='jet'&&r.m){r.m.g.position.set(r.x,r.y,r.z);if(Array.isArray(s.q)&&s.q.length===4){const tq=new THREE.Quaternion(...s.q);r.m.g.quaternion.slerp(tq,k)}if(r.tag)r.tag.position.set(r.x,r.y+5,r.z)}
    if(r.kind==='foot'&&r.u){const u=r.u,sp=Math.hypot(s.p[0]-u.x,s.p[2]-u.z)/Math.max(dt,.001);u.x=r.x;u.y=r.y;u.z=r.z;u.yaw=(Number.isFinite(s.yw)?s.yw:0)+PI;u.mv+=(Math.min(6,sp*.25)-u.mv)*Math.min(1,dt*5);u.st=s.st===2?2:s.st===1?1:0;u.aimB=1;
      // in camp and at the front are different places: you only see the players who are where you are
      const here=(s.cp|0)===(G.battle&&G.battle.camp?1:0);u.alive=s.al!==0;u.root.visible=s.k!=='ride'&&here;u.root.position.set(u.x,u.y,u.z);u.root.rotation.y=u.yaw;try{G.animateUnit&&G.animateUnit(u,dt)}catch(e){}
      // what they are doing, you see them doing: dressing, eating, washing, cleaning a rifle, digging…
      try{if(s.ac==='ride'){G.sitPose&&G.sitPose(u);// sitting on the bench in the truck with you
        }else if(s.ac&&G.routine&&G.routine.npcPose)G.routine.npcPose(u,s.ac,G.time||0);if(u.J&&u.J.wpn)u.J.wpn.visible=!s.ua&&!s.ac;u.root.updateMatrixWorld(true)}catch(e){}
      if(r.tag){r.tag.position.set(r.x,r.y+2.35,r.z);r.tag.visible=here&&s.al!==0}}
    // their shots fly in your world and hit your enemies
    const shots=(s.sh|0)-(r.sh|0);r.sh=s.sh|0;
    if(shots>0&&shots<20&&s.al!==0&&Array.isArray(s.a)&&s.a.every(Number.isFinite)){const d=new V3(...s.a).normalize();const o=r.kind==='jet'?new V3(r.x,r.y,r.z).addScaledVector(d,6):Array.isArray(s.c)&&s.c.every(Number.isFinite)?new V3(...s.c).addScaledVector(d,.8):new V3(r.x,r.y+1.5,r.z).addScaledVector(d,.8);
      const n=Math.min(shots,3),era=G.war.era,kind=r.kind==='jet'?'mg':era<=1?'arrow':era<=3?'ball':'rifle';
      for(let i=0;i<n;i++){const j=r.kind==='jet'?.006:.004;G.fireBullet({x:o.x,y:o.y,z:o.z,dx:d.x+(Math.random()-.5)*j,dy:d.y+(Math.random()-.5)*j,dz:d.z+(Math.random()-.5)*j,speed:kind==='arrow'?70:kind==='ball'?420:880,team:0,owner:{remote:1},dmg:r.kind==='jet'?45:kind==='arrow'?55:60,kind,tracer:kind==='mg'||kind==='rifle'&&i===0})}
      if(kind!=='arrow'){G.muzzle&&G.muzzle(o,d,kind==='mg'?'mg':'rifle');window.NMLAU&&NMLAU.gun(kind==='ball'?'musket':kind,o.x,o.y,o.z,false)}}}
  for(const [id,r] of remotes)if(!seen.has(id)){drop(r);remotes.delete(id)}}

let last=performance.now();
function loop(){requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;if(!room)return;
  try{lobbyPresence();
    if(inBattle()&&G.war){if(!wr||war!==G.war)enter();else{sendT-=dt;if(sendT<=0){sendT=.08;const ms=myState();ms.vt=G.voice&&G.voice.talking()?1:0;wr.presence(ms).catch(()=>{})}tickRemotes(dt)}}
    else if(wr&&!joining)leave();
    show()}catch(e){console.error(e)}}

// outside claude.ai (e.g. on Render), multiplayer goes through the game's own server
function wsRoom(){if(!('WebSocket' in window)||location.protocol==='file:')return null;
  const url=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws';let ws=null,me=null,open=false,retry=1000;const R=new Map();
  function mk(name){let peers=[],hs=[];const r={name,
    _set(list){peers=Object.freeze(list.map(p=>Object.freeze({peer:p.peer,presence:Object.freeze(p.presence||{}),sameTab:p.peer===me,isMe:p.peer===me})));return peers},
    peers:()=>peers,onPeers(f){hs.push(f);setTimeout(()=>f({peers,joined:peers,left:[],updated:[]}),0);return()=>{hs=hs.filter(h=>h!==f)}},
    _emit(ch){for(const h of hs)try{h(Object.assign({peers},ch))}catch(e){}},
    presence:async d=>{r._mine=Object.assign(r._mine||{},d);if(open)ws.send(JSON.stringify({t:'presence',room:name,data:d}))},
    leave:async()=>{R.delete(name);if(open)ws.send(JSON.stringify({t:'leave',room:name}))},connected:()=>open,
    // voice chat: a short message to one player in the room (the setup of a direct voice link between the two browsers)
    me:()=>me,signal(to,data){if(open)ws.send(JSON.stringify({t:'sig',room:name,to,data}))},_sh:[],onSignal(f){r._sh.push(f)}};R.set(name,r);return r}
  const lobby=mk('lobby');
  function connect(){try{ws=new WebSocket(url)}catch(e){return}
    ws.onopen=()=>{open=true;retry=1000;for(const [n,r] of R){if(n!=='lobby')ws.send(JSON.stringify({t:'join',room:n}));if(r._mine)ws.send(JSON.stringify({t:'presence',room:n,data:r._mine}))}};
    ws.onclose=()=>{open=false;setTimeout(connect,retry);retry=Math.min(15000,retry*2)};ws.onerror=()=>{};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}const r=R.get(m.room);if(!r)return;const cur=r.peers().slice();
      if(m.t==='sig'){for(const f of r._sh)try{f(m.from,m.data)}catch(x){}return}
      if(m.t==='peers'){me=m.me;const list=r._set(m.peers);r._emit({joined:list,left:[],updated:[]})}
      else if(m.t==='joined'){const list=r._set([...cur,{peer:m.peer,presence:m.presence}]);r._emit({joined:list.filter(p=>p.peer===m.peer),left:[],updated:[]})}
      else if(m.t==='left'){const gone=cur.filter(p=>p.peer===m.peer);r._set(cur.filter(p=>p.peer!==m.peer));r._emit({joined:[],left:gone,updated:[]})}
      else if(m.t==='presence'){const list=r._set(cur.some(p=>p.peer===m.peer)?cur.map(p=>p.peer===m.peer?{peer:p.peer,presence:m.presence}:p):[...cur,{peer:m.peer,presence:m.presence}]);r._emit({joined:[],left:[],updated:list.filter(p=>p.peer===m.peer)})}}}
  connect();
  lobby.join=async name=>{if(R.has(name))return R.get(name);const r=mk(name);if(open)ws.send(JSON.stringify({t:'join',room:name}));return r};
  return lobby}
G.net={room:()=>wr,remotes:()=>remotes};
G.netUse=r=>{room=r;room.onPeers(onLobby,()=>{});requestAnimationFrame(loop)};
(async()=>{try{if(!window.claude||!claude.use){const r=wsRoom();if(r)G.netUse(r);return}room=await claude.use('room');if(!room)return;room.onPeers(onLobby,()=>{room=null;show()});requestAnimationFrame(loop)}catch(e){room=null}})();
})();
