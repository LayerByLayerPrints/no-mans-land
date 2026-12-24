/* No Man's Land — real ballistics. Every gun fires its own cartridge at its real muzzle velocity, and the air slows the bullet
   as it flies (a round musket ball much faster than a pointed rifle bullet), so it drops more and hits softer the farther it goes.
   Sights are zeroed the way each army set them: the M16 battle sight at 250-300 m, the Gewehr 98's lowest setting at 400 m
   (a known fault: men shot over the heads of close targets), the musket with no rear sight at all. Pistol-calibre submachine
   gun rounds and some musket balls are slower than sound: they hum past instead of cracking. */
(function(){
const G=window.NMLG,P=G.P;
// [muzzle velocity m/s, drag factor per metre (v' = -k v^2), zero range m, cartridge]
const C={
 m16a1:[990,.00118,250,'5.56×45mm M193'],m16a2:[930,.0011,300,'5.56×45mm M855'],m4:[880,.0011,300,'5.56×45mm M855'],m4iron:[880,.0011,300,'5.56×45mm M855'],m249:[915,.0011,300,'5.56×45mm M855'],galil:[920,.0011,300,'5.56×45mm'],
 ak47:[715,.0013,300,'7.62×39mm'],akm:[715,.0013,300,'7.62×39mm'],type56:[715,.0013,300,'7.62×39mm'],sks:[735,.0013,300,'7.62×39mm'],rpd:[735,.0013,300,'7.62×39mm'],
 ak74:[900,.00105,400,'5.45×39mm'],ak74m:[900,.00105,400,'5.45×39mm'],aks74u:[735,.00105,300,'5.45×39mm'],
 fal:[840,.0009,300,'7.62×51mm NATO'],l1a1:[840,.0009,300,'7.62×51mm NATO'],falwood:[840,.0009,300,'7.62×51mm NATO'],g3:[800,.0009,200,'7.62×51mm NATO'],m14:[853,.0009,300,'7.62×51mm NATO'],m60:[853,.0009,300,'7.62×51mm NATO'],fnmag:[840,.0009,300,'7.62×51mm NATO'],
 garand:[853,.00088,300,'.30-06 M2'],m1903:[823,.00088,300,'.30-06'],m1903scope:[823,.00088,300,'.30-06'],bar:[853,.00088,300,'.30-06'],m1919:[853,.00088,300,'.30-06'],
 m1carbine:[600,.0014,150,'.30 Carbine'],krag:[610,.001,300,'.30-40 Krag'],
 k98:[760,.0009,100,'7.92×57mm Mauser'],gew98:[880,.0009,400,'7.92×57mm S Patrone'],g43:[760,.0009,100,'7.92×57mm Mauser'],mg42:[755,.0009,200,'7.92×57mm Mauser'],mg34:[755,.0009,200,'7.92×57mm Mauser'],mg08:[880,.0009,400,'7.92×57mm Mauser'],
 mosin:[865,.00095,100,'7.62×54mmR'],mosin91:[865,.00095,300,'7.62×54mmR'],svt40:[840,.00095,100,'7.62×54mmR'],dp28:[840,.00095,100,'7.62×54mmR'],pkm:[825,.00095,300,'7.62×54mmR'],maxim:[865,.00095,300,'7.62×54mmR'],pm1910:[865,.00095,300,'7.62×54mmR'],
 smle:[744,.001,300,'.303 British Mk VII'],leemetford:[620,.0011,300,'.303 British'],vickers:[744,.001,300,'.303 British'],lewis:[744,.001,300,'.303 British'],bren:[744,.001,300,'.303 British'],
 lebel:[700,.0009,250,'8mm Lebel Balle D'],chauchat:[700,.0009,250,'8mm Lebel'],mas36:[823,.0009,200,'7.5×54mm French'],mas49:[823,.0009,200,'7.5×54mm French'],
 arisaka:[762,.001,300,'6.5×50mm Arisaka'],arisaka99:[730,.0009,300,'7.7×58mm Arisaka'],type99lmg:[715,.0009,300,'7.7×58mm Arisaka'],carcano:[700,.0011,200,'6.5×52mm Carcano'],
 hanyang:[640,.0012,300,'7.92×57mm (round-nose)'],mauser93:[700,.0011,300,'7×57mm Mauser'],
 thompson:[285,.0009,50,'.45 ACP'],thompsondrum:[285,.0009,50,'.45 ACP'],m3:[280,.0009,50,'.45 ACP'],mp40:[400,.0011,100,'9×19mm Parabellum'],sten:[365,.0011,100,'9×19mm Parabellum'],mat49:[390,.0011,100,'9×19mm Parabellum'],uzi:[400,.0011,100,'9×19mm Parabellum'],suomi:[400,.0011,100,'9×19mm Parabellum'],
 ppsh:[490,.0012,100,'7.62×25mm Tokarev'],pps43:[500,.0012,100,'7.62×25mm Tokarev'],type100:[335,.0012,100,'8×22mm Nambu'],
 springfield61:[290,.0016,100,'.58 Minié ball'],enfield53:[290,.0016,100,'.577 Minié ball'],minie:[290,.0016,100,'Minié ball'],baker:[330,.0028,100,'.625 patched ball'],longrifle:[400,.0026,100,'patched round ball'],jezail:[360,.003,80,'round ball'],
 dreyse:[300,.0018,150,'15.4mm paper cartridge'],chassepot:[410,.0016,200,'11mm Chassepot'],gras:[450,.0015,200,'11mm Gras'],berdan:[437,.0015,200,'10.75mm Berdan'],murata:[435,.0015,200,'11mm Murata'],martini:[400,.0016,200,'.577/450 Martini-Henry'],snider:[380,.0018,150,'.577 Snider'],rolling:[400,.0016,150,'.50-70'],sharps:[400,.0016,150,'.52 Sharps'],springfield73:[410,.0015,200,'.45-70'],
 gatling:[400,.0015,200,'.45-70']};
const KIND={musket:[420,.0034,50,'round lead ball'],breech:[400,.0016,150,null],bolt:[760,.0009,300,null],semi:[800,.0009,300,null],ar:[880,.0011,300,null],mg:[820,.00095,300,null]};
function spec(owner,kind){if(kind==='arrow'||kind==='jav'||kind==='shell'||kind==='ball')return null;
  let id=null;if(owner===G.PT||(owner&&owner.isP))id=G.pgun;else if(owner)id=owner.gun||(owner.lo&&owner.lo.gun);
  if(id&&C[id])return C[id];
  if(id&&window.NMLGUNS&&NMLGUNS.famOf&&NMLGUNS.famOf(id)==='smg')return[400,.0011,100,null];
  if(id&&/musket|bess|charleville|potsdam|flintlock|percussion|matchlock|arquebus|tanegashima/.test(id))return KIND.musket;
  return KIND[kind]||null}
// how far a shot drops, with drag, over range Z: sight it so it crosses the line of sight at the zero range
const zc={};
function zeroAngle(v0,k,Z){const key=v0+'|'+k+'|'+Z;if(zc[key]!=null)return zc[key];let x=0,y=0,vx=v0,vy=0;const dt=.002;
  while(x<Z&&vx>30){const v=Math.hypot(vx,vy),f=k*v;vx-=f*vx*dt;vy-=(f*vy+9.8)*dt;x+=vx*dt;y+=vy*dt}return zc[key]=Math.atan2(-y,Z)}
G.ballistics={C,spec,zeroAngle,
  // where a shot from this gun lands relative to the aim point at range R (metres, negative = low), and its speed there
  at(id,R){const s=C[id];if(!s)return null;const a=zeroAngle(s[0],s[1],s[2]);let x=0,y=0,vx=s[0]*Math.cos(a),vy=s[0]*Math.sin(a);const dt=.002;let t=0;
    while(x<R&&vx>30){const v=Math.hypot(vx,vy),f=s[1]*v;vx-=f*vx*dt;vy-=(f*vy+9.8)*dt;x+=vx*dt;y+=vy*dt;t+=dt}return{drop:y,v:Math.hypot(vx,vy),t}}};

const _fb=G.fireBullet;
G.fireBullet=function(o){const s=G.ballistics.spec(o.owner,o.kind);
  if(s&&!o.ex){const v0=s[0]*(1+(Math.random()-.5)*.02);   // shot-to-shot velocity spread of about 1%
    const a=zeroAngle(s[0],s[1],s[2]),h=Math.hypot(o.dx,o.dz)||1;   // tilt the bore up by the zero angle
    let dx=o.dx,dy=o.dy+a*h,dz=o.dz;const n=Math.hypot(dx,dy,dz);o=Object.assign({},o,{dx:dx/n,dy:dy/n,dz:dz/n,speed:v0})}
  const b=_fb.call(this,o);if(s&&b&&!b.ex){b.k=s[1];b.v0=b.speed0=Math.hypot(b.vx,b.vy,b.vz);b.d0=b.dmg}return b};
// called from the bullet loop every step: the air takes the speed away, and with it the bullet's power
G.dragBullet=function(b,dt){if(!b.k)return;const sp=Math.hypot(b.vx,b.vy,b.vz);if(sp<1)return;const f=1/(1+b.k*sp*dt);b.vx*=f;b.vy*=f;b.vz*=f;
  if(b.d0){const r=Math.min(1,sp*f/b.v0);b.dmg=Math.min(b.dmg,b.d0*(.3+.7*r*r))}};
// a supersonic bullet cracks as it passes (its shock wave); a slow one only hums
G.supersonic=b=>Math.hypot(b.vx,b.vy,b.vz)>343;

// how a trained soldier holds over: the height his bullet will be off his line of sight at the range he THINKS the target is,
// and how long it takes to get there (for leading a moving man)
const hc={};
G.ballistics.hold=function(owner,kind,R){const s=G.ballistics.spec(owner,kind);if(!s)return null;const b=Math.max(1,Math.round(R/4)),key=s[0]+'|'+s[1]+'|'+s[2]+'|'+b;if(hc[key])return hc[key];
  const Rr=b*4,a=zeroAngle(s[0],s[1],s[2]);let x=0,y=0,vx=s[0]*Math.cos(a),vy=s[0]*Math.sin(a),t=0;const dt=.003;
  while(x<Rr&&vx>30){const v=Math.hypot(vx,vy),f=s[1]*v;vx-=f*vx*dt;vy-=(f*vy+9.8)*dt;x+=vx*dt;y+=vy*dt;t+=dt}return hc[key]={drop:y*(R/Rr),t:t*(R/Rr)}};
// the first time you fire a gun in a battle, its cartridge goes in your notebook with what it means at range
let told={};
const _up=G.updatePlayer;G.updatePlayer=function(dt){_up(dt);try{const b=G.war&&(G.war.bn||G.war.n),id=G.pgun;if(!id||!C[id]||told[b+id]||!G.battle||G.battle.camp)return;told[b+id]=1;const s=C[id],L=window.NMLLEARN;if(!L||!L.note||!s[3])return;
  const r=G.ballistics.at(id,Math.max(300,s[2]*2)),R=Math.max(300,s[2]*2);
  L.note('bal:'+s[3],s[3],'Leaves the muzzle at about '+s[0]+' m/s'+(s[0]<343?' (slower than sound: it hums past rather than cracking)':'')+'. Sighted for '+s[2]+' m; at '+R+' m it has slowed to about '+Math.round(r.v)+' m/s and strikes '+Math.abs(Math.round(r.drop*100))+' cm '+(r.drop<0?'low':'high')+', so aim a little higher at long range.')}catch(e){}};
})();
