/* No Man's Land — what you carry: up to six weapons in numbered slots shown along the bottom of the screen.
   You start with your issue weapon and your blade. Walk up to a weapon lying on the ground (dropped by the fallen, friend or
   foe, or one you put down) and press E to take it into a free slot; with all six full it replaces the one in your hands,
   which you leave where you stood. The same weapon again gives you its ammunition instead. 1–6 or the mouse wheel to switch. */
(function(){
const G=NMLG,P=G.P,V3=THREE.Vector3,MAX=6,A=NMLA,AU=NMLAU,{WEAPONS,MELEE}=NMLDATA;
const pw0=G.pw,pm0=G.pm;
const cur=()=>P.inv&&P.inv[P.cur];
// the rest of the game asks these which gun and which blade you have in hand
G.pw=()=>{const it=cur();return it&&it.k==='gun'&&WEAPONS[it.key]?it.key:pw0()};
G.pm=()=>{const it=cur();if(it&&it.k==='melee'&&MELEE[it.key])return it.key;const m=P.inv&&P.inv.find(i=>i&&i.k==='melee');return m&&MELEE[m.key]?m.key:pm0()};
G.invGid=()=>{const it=cur();return it&&it.k==='gun'?it.gid:undefined};
const gunName=(key,gid)=>(gid&&window.NMLGUNS&&NMLGUNS.nameOf(gid))||(WEAPONS[key]&&WEAPONS[key].n)||'Weapon';
const short=n=>n.replace(/^(Flintlock|Scoped|Semi-automatic|Bolt-action|Breech-loading)\s+/,'').replace(/\s*\(.*\)$/,'');

/* ---------- a fresh kit every time you spawn ---------- */
const _sp=G.spawnPlayer;G.spawnPlayer=function(...a){P.inv=null;P.cur=0;P.invTo=null;const r=_sp.apply(this,a);hookKill();
  try{const k=pw0(),m=pm0();P.inv=[{k:'gun',key:k,gid:G.pgun==null?null:G.pgun,name:gunName(k,G.pgun),mag:P.mag,res:P.res},MELEE[m]?{k:'melee',key:m,name:MELEE[m].n}:null];while(P.inv.length<MAX)P.inv.push(null);P.cur=0}catch(e){P.inv=null}
  hud(true);return r};

/* ---------- switching ---------- */
function select(i){if(!P.inv||!P.alive||P.ride)return;if(i<0||i>=MAX||!P.inv[i]||i===P.cur)return;if(P.state!=='ready'&&P.state!=='draw')return;
  P.invTo=i;P.state='switch';P.st=0;P.draw=0;AU.mech&&AU.mech('out')}
G.invSelect=select;
// halfway through the switch: put the old one away (keeping its rounds), bring the new one up
G.invApply=function(){const o=cur();if(o&&o.k==='gun'){o.mag=P.mag;o.res=P.res}P.cur=P.invTo;P.invTo=null;const it=cur();G.equip(it.k==='melee'?1:0);if(it.k==='gun'){P.mag=it.mag;P.res=it.res}hud(true)};
const _pa=G.playerAction;G.playerAction=function(a){if(P.ride&&P.ride.type==='liner')return;if(P.inv){
    if(a==='slot0'||a==='slot1'){select(a==='slot0'?0:1);return}
    if(a==='swap'){for(let k=1;k<MAX;k++){const i=(P.cur+k)%MAX;if(P.inv[i]){select(i);break}}return}
    if(a==='melee'){const it=cur();if(it&&it.k==='melee')return _pa(a);const i=P.inv.findIndex(x=>x&&x.k==='melee');if(i>=0)select(i);return}}
  return _pa(a)};
addEventListener('keydown',e=>{if(e.repeat||!window.NML||NML.state()!=='play')return;const m=/^Digit([3-6])$/.exec(e.code);if(m&&!(P.ride&&P.ride.type==='liner'))select(+m[1]-1)});

/* ---------- weapons on the ground ---------- */
const drops=[];
function itemOf(u){const lo=u.lo||{},w=lo.weapon;if(!w)return null;const nw=u.nw||{};
  if(w==='sword'){const key=(lo.len||.6)>=.8?'sabre':(lo.len||.6)>.6?'longsword':'gladius';return{k:'melee',key,name:MELEE[key].n}}
  const key=WEAPONS[w]?w:(w==='mg'||w==='smg'||w==='lmg')&&lo.gun?'ar':null;if(!key)return null;
  const mag=Math.max(0,u.mag!=null?u.mag:(nw.mag||WEAPONS[key].mag)),per=nw.mag||WEAPONS[key].mag||1;
  return{k:'gun',key,gid:lo.gun||null,name:gunName(key,lo.gun),mag:Math.min(mag,per),res:Math.round(per*(key==='bow'||key==='xbow'?8:per<=1?14:2.5))}}
// the fallen leave their weapon where it lies with them
// (hooked at spawn: main.js sets its own kill handler after this file loads)
function hookKill(){if(G.onKill&&G.onKill._inv)return;const _ok=G.onKill;G.onKill=function(u,src,zone,blast){const r=_ok?_ok.apply(this,arguments):undefined;
  try{if(u&&!u.routed&&u.J&&u.J.wpn&&!u.isP){const it=itemOf(u);if(it)drops.push({u,it,t:0})}while(drops.length>60){const d=drops.shift();if(d.g)d.g.parent&&d.g.parent.remove(d.g)}}catch(e){}return r};G.onKill._inv=1}
function dropPos(d,v){if(d.g)return v.copy(d.g.position);return d.u.J.wpn.getWorldPosition(v)}
// a weapon you put down lies on its side on the ground
function putDown(it){let g=null;try{g=it.k==='gun'?((it.gid&&A.gunModel&&A.gunModel(it.gid))||A.weapon(WEAPONS[it.key].type,{len:.6})):A.weapon(MELEE[it.key].type,{len:MELEE[it.key].len})}catch(e){}if(!g)return;
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=P.x+fx*.9,z=P.z+fz*.9;g.position.set(x,(G.floorAt?G.floorAt(x,z,P.y+1):G.H(x,z))+.05,z);g.rotation.set(0,P.yaw+Math.PI/2,Math.PI/2);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});G.world.add(g);drops.push({g,it,t:0})}
let near=null,_v=new V3();
function nearestDrop(){if(!P.alive||P.ride||P.seatV||!P.inv)return null;let best=null,bd=1.9;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
  for(const d of drops){if(d.taken)continue;if(d.u&&(d.u.gone||!d.u.root.parent))continue;dropPos(d,_v);if(Math.abs(_v.y-(P.y+.3))>1.6)continue;
    const dx=_v.x-P.x,dz=_v.z-P.z,dd=Math.hypot(dx,dz);if(dd<bd&&(dd<.9||(dx*fx+dz*fz)/Math.max(.01,dd)>.3)){bd=dd;best=d}}return best}
function same(a,b){return a&&b&&a.k===b.k&&a.key===b.key&&(a.gid||null)===(b.gid||null)}
function take(d){const it=d.it,mine=P.inv.findIndex(x=>same(x,it));
  if(mine>=0&&it.k==='gun'){// you already carry one: strip it of its rounds
    const n=it.mag+it.res;if(mine===P.cur)P.res+=n;else P.inv[mine].res+=n;feed('+'+n+' rounds ('+short(it.name)+')');it.mag=0;it.res=0}
  else{let i=P.inv.indexOf(null);
    if(i<0){// hands full: leave the one you are holding here and take this instead
      const o=cur();if(o.k==='gun'){o.mag=P.mag;o.res=P.res}putDown(o);i=P.cur;P.inv[i]=Object.assign({},it);P.invTo=null;G.equip(it.k==='melee'?1:0);if(it.k==='gun'){P.mag=it.mag;P.res=it.res}feed('Swapped for '+short(it.name))}
    else{P.inv[i]=Object.assign({},it);feed(short(it.name)+' → slot '+(i+1))}
    d.taken=true;if(d.g){d.g.parent&&d.g.parent.remove(d.g)}else if(d.u.J.wpn)d.u.J.wpn.scale.setScalar(.0001)}
  AU.pickup&&AU.pickup();AU.mech&&AU.mech('click');hud(true)}
function feed(s){const f=document.getElementById('feed');if(!f)return;const d=document.createElement('div');d.className='p';d.textContent=s;f.prepend(d);setTimeout(()=>d.classList.add('out'),3500);setTimeout(()=>d.remove(),4200)}
const _ia=G.interact;G.interact=function(){if(near&&!P.ride&&!P.seatV&&mineNear){take(near);near=null;return true}return _ia()};
let mineNear=false;
const _uv=G.updateVehicles;G.updateVehicles=function(dt){_uv(dt);mineNear=false;near=null;
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;if(d.taken||(d.u&&d.u.gone)||d.t>150){if(d.g&&!d.taken)d.g.parent&&d.g.parent.remove(d.g);drops.splice(i,1)}}
  if(!G.prompt){const d=nearestDrop();if(d){near=d;mineNear=true;const it=d.it,has=P.inv.findIndex(x=>same(x,it))>=0&&it.k==='gun',full=P.inv.indexOf(null)<0;
    G.prompt=has?(it.mag+it.res>0?'Press E to take the ammunition from the '+short(it.name):short(it.name)+' — empty'):'Press E to pick up the '+short(it.name)+(full?' (swaps for your '+short(cur().name)+')':'');
    if(has&&it.mag+it.res<=0){near=null;mineNear=false}}}
  hud(false,dt)};
G.weaponDrops=()=>drops;

/* ---------- the six slots along the bottom ---------- */
let bar=null,ht=0;
function hud(force,dt){ht-=dt||0;if(!force&&ht>0)return;ht=.12;
  if(!bar){const h=document.getElementById('hud');if(!h)return;bar=document.createElement('div');bar.id='invbar';h.appendChild(bar);
    const st=document.createElement('style');st.textContent='#invbar{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:5px;pointer-events:none;font:600 11px/1.15 system-ui,sans-serif}#invbar .s{width:98px;height:42px;padding:4px 7px;box-sizing:border-box;background:rgba(10,12,10,.38);border:1px solid rgba(255,255,255,.16);border-radius:4px;color:rgba(255,255,255,.82);position:relative;overflow:hidden}#invbar .s.on{background:rgba(10,12,10,.6);border-color:#e3bd5a;color:#fff}#invbar .s.e{opacity:.35}#invbar .s b{position:absolute;right:6px;top:3px;font-size:10px;opacity:.6}#invbar .s .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:12px}#invbar .s .a{font:400 15px/1 "Bebas Neue",sans-serif;opacity:.85;margin-top:3px}body.hard #invbar{opacity:.85}';document.head.appendChild(st)}
  const show=P.inv&&P.alive&&!P.ride;bar.style.display=show?'flex':'none';if(!show)return;
  let h='';for(let i=0;i<MAX;i++){const it=P.inv[i];if(!it){h+=`<div class="s e"><b>${i+1}</b><div class="n">—</div></div>`;continue}
    const on=i===P.cur,mag=on&&it.k==='gun'?P.mag:it.mag,res=on&&it.k==='gun'?P.res:it.res,am=it.k==='gun'?`${mag} / ${res}`:'blade';
    h+=`<div class="s${on?' on':''}"><b>${i+1}</b><div class="n">${short(it.name).replace(/</g,'')}</div><div class="a">${am}</div></div>`}
  if(bar._h!==h){bar.innerHTML=h;bar._h=h}}
})();
