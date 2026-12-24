/* No Man's Land — realism: where a bullet hits you matters, blasts knock you down and stun you, weapons of each age
   misfire and jam as the real ones did, and cold and heat wear a soldier down. Each teaches what it was really like. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const LN=()=>window.NMLLEARN;
const note=(id,title,text)=>{try{LN()&&LN().read('r:'+id,title,text)}catch(e){}};
const year=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
const era=()=>G.war?G.war.era:4;
const say=(a,b)=>G.banner&&G.banner(a,b);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------------- wounds by where you are hit ---------------- */
// the chance a helmet of the time turns a round or fragment that strikes the head
function helmet(){const e=era(),y=year();
  if(e<=1)return .3;                       // bronze and iron helmets of the ancient and medieval world
  if(e<=3)return .03;                      // hats, shakos and caps: no protection
  if(e===4)return y>=1916?.3:y>=1915?.2:0; // steel helmets arrive in 1915–16; 1914 armies went to war in cloth and leather
  if(e===5)return .3;
  return .45}                              // modern composite helmets stop fragments and some rounds
const BODY=new Set(['bullet','musket','breech','bolt','semi','ar','ball','arrow','jav','melee',undefined]);
const _hp=G.hurtPlayer;G.hurtPlayer=function(d,dir,src,kind){
  if(!P.alive||G.god||!BODY.has(kind)||P.ride||P.off||d>=500){G._hitY=null;return _hp.apply(this,arguments)}
  const hy=G._hitY;G._hitY=null;const eye=P.eye||1.65;let zone;
  if(hy==null||P.prone>.5){const r=Math.random();zone=r<.12?'head':r<.4?'arm':r<.62?'leg':'torso'}
  else zone=hy>eye-.18?'head':hy<eye*.5?'leg':Math.random()<.3?'arm':'torso';
  if(zone==='head'){
    if(Math.random()<helmet()){d*=.15;P.stun=Math.max(P.stun||0,1.6);AU.metal&&AU.metal(P.x,P.y+eye,P.z);say('Your helmet took it','The round glanced off. Your head rings.');
      note('helmet','Steel helmets',era()===4?'Armies went to war in 1914 in cloth caps and leather. Head wounds from shell fragments were so common that France issued steel helmets in 1915, then Britain and Germany. Head wounds fell sharply.':'A helmet is meant above all to stop fragments, which cause most wounds in war. Against a rifle bullet it helps mainly by turning a glancing hit.')}
    else{d*=2.6;note('head','Head wounds','Most hits to the head were fatal. Of the wounded who survived to reach a hospital, head and chest wounds were the most likely to die. Limb wounds were the most common among survivors.')}}
  else if(zone==='leg'){d*=.6;P.legW=Math.min(.9,(P.legW||0)+.55);say('Hit in the leg','You can no longer run. Dress the wound ('+(G.keyName?G.keyName('bandage'):'X')+') to stop the bleeding.');
    note('leg','Leg wounds','A shattered leg was one of the most common wounds in every war. Before antiseptics and antibiotics, many led to amputation, because infection killed more than the wound itself. A tourniquet on a leg artery could save a life in minutes.')}
  else if(zone==='arm'){d*=.55;P.armW=Math.min(.9,(P.armW||0)+.5);say('Hit in the arm','Your aim shakes and every movement hurts.');
    note('arm','Wounded and still fighting','Soldiers with wounds to the hands and arms often kept firing as best they could. Many could still work a weapon, but aiming and reloading became slow and painful.')}
  else d*=1.1;
  return _hp.call(this,d,dir,src,kind)};
G.playerHitZone=null;

/* ---------------- blasts knock you down and stun you ---------------- */
const _bl=G.blast;G.blast=function(x,y,z,r,dmg,src){const res=_bl.apply(this,arguments);
  try{if(P.alive&&!P.ride&&!P.off&&!P.chute&&!G.god){const d=Math.hypot(P.x-x,P.y+1-y,P.z-z),R=(r||4)*1.25;
    if(d<R){const k=1-d/R;P.stun=Math.max(P.stun||0,1+k*4);if(k>.35&&P.stance!==2){P.stance=2;P.prone=Math.max(P.prone||0,.6);say('Knocked down','The blast threw you to the ground. Your ears ring and the world spins.')}
      note('blast','Blast and shell shock',era()>=4?'The pressure wave of a shell can stun, deafen and knock a man down without a scratch. In the First World War the effects, and the strain of constant shelling, were called shell shock. Today it is understood as blast injury to the brain and as combat stress.':'Gunpowder explosions, from mines under walls to cannon, threw men down and left them deaf and dazed for hours.')}}}catch(e){console.error(e)}
  return res};

/* ---------------- misfires and jams ---------------- */
// chances per shot, from what is known of the real weapons
function failRate(w){const e=era(),y=year(),wx=G.war&&G.war.wx,wet=wx==='rain'||wx==='snow'||P.swim,dirt=(P.prone>.5?1.5:1)*(P.swim?3:1),t=w.type;
  if(t==='musket'){if(y<1690)return wx==='rain'?.45:.12;  // a matchlock's match goes out in the rain
    if(y<1840)return wet?.4:.15;                         // flintlocks: in trials, about one shot in six fails; far worse in rain
    return wet?.08:.03}                                  // percussion caps changed everything
  if(t==='breech')return .02*dirt*(wet?1.3:1);         // black powder fouling and soft cartridges stick
  if(t==='bolt')return .003*dirt;
  if(t==='semi')return .008*dirt;
  if(t==='ar'){const pg=String(G.pgun||'');if(/m16/i.test(pg)&&y<1969)return .03*dirt;return(e>=6?.003:.01)*dirt}
  return 0}
function failKind(w){return w.type==='musket'?'pan':'jam'}
G.misfire=function(w){if(P.misT>0||P.jam){AU.mech&&AU.mech('click');return true}
  if(G.diff&&G.diff.spread>1.5&&Math.random()<.5)return false; /* on Recruit, half as often */const r=failRate(w);if(!(r>0)||Math.random()>=r)return false;
  if(failKind(w)==='pan'){P.misT=.9;AU.flintPan&&AU.flintPan();const y=year();
    say(y<1690?'Misfire':'Flash in the pan',y<1690?'The match did not light the charge.':'The priming flashed but the charge did not fire. Prime and try again.');
    note('misfire',y<1690?'Matchlocks':'A flash in the pan',y<1690?'A matchlock fired with a smouldering cord. Rain or wind could put it out, and at night its glow gave the musketeer away.':y<1840?'A flintlock failed to fire roughly one time in six, and much more often in rain. When the priming powder burned without setting off the main charge it was a "flash in the pan", the origin of the phrase. The percussion cap, from the 1820s on, made misfires rare.':'Percussion caps made muskets far more reliable than flintlocks, even in wet weather.')}
  else{P.jam=1;AU.mech&&AU.mech('click');const k=G.keyName?G.keyName('reload'):'R';say('Jammed','Press '+k+' to clear it.');
    const pg=String(G.pgun||'');note(/m16/i.test(pg)&&year()<1969?'m16':'jam',/m16/i.test(pg)&&year()<1969?'The early M16':'Stoppages',/m16/i.test(pg)&&year()<1969?'The first M16s in Vietnam jammed badly. They were issued without cleaning kits and with a powder that fouled the action. A chromed chamber, cleaning kits and training fixed most of the problem by 1968.':'Any weapon can jam: a round fails to feed or a case fails to come out. Soldiers drill to clear stoppages by feel, without looking, because the moment a weapon stops is often the worst one.')}
  return true};
const _pa=G.playerAction;G.playerAction=function(a){if(a==='reload'&&P.jam&&!P.jamT&&P.alive){P.jamT=P.slot?1:{breech:2.4,bolt:1.6}[(G.weap&&G.weap().type)]||1.4;AU.mech&&AU.mech('out');return}
  return _pa.apply(this,arguments)};

/* ---------------- each frame: stun, jams, cold and heat, wounds healing in camp ---------------- */
const _up=G.updatePlayer;G.updatePlayer=function(dt){const s0=P.stam;const r=_up.apply(this,arguments);if(!P.alive)return r;
  if(P.misT>0)P.misT=Math.max(0,P.misT-dt);
  if(P.jamT>0){P.jamT-=dt;if(P.jamT<=0){P.jamT=0;P.jam=0;AU.mech&&AU.mech('in');if(P.mag>0&&G.weap&&G.weap().type!=='breech')P.mag--}}
  if(P.stun>0){P.stun=Math.max(0,P.stun-dt);const t=G.time||0,k=Math.min(1,P.stun/2);G.cam.rotation.z+=Math.sin(t*1.3)*.06*k;G.cam.rotation.x+=Math.sin(t*.9+1)*.02*k;G.U.hurt.value=Math.max(G.U.hurt.value,.15*k)}
  // a fire, a building or a vehicle keeps you warm; the open does not
  const w=G.war||{},cold=w.t==='snow'||w.wx==='snow'||w.t==='tundra'||w.tempC!=null&&w.tempC<=2,hot=(w.t==='desert'||w.tod==='haze'||w.tempC!=null&&w.tempC>=32)&&!(G.battle&&G.battle.camp);
  if(cold){const warm=P.ride||(G.fires||[]).some(f=>Math.hypot(f.x-P.x,f.z-P.z)<4)||(G.lifeWorld&&G.L&&(G.L().blds||[]).some(b=>P.x>b.x0&&P.x<b.x1&&P.z>b.z0&&P.z<b.z1));
    P.cold=clamp((P.cold||0)+(warm?-dt/20:dt/180),0,1);if(P.cold>.5&&!P._coldN){P._coldN=1;say('Bitterly cold','Your hands are numb. Get to a fire or inside to warm up.');
      note('cold','Cold','Cold has killed and crippled armies: frostbite and trench foot took more men out of the line than the enemy in some winter campaigns, from Napoleon in Russia to Korea. Numb hands make it hard to load and aim.')}}
  else P.cold=0;
  if(hot&&P.stam>s0){P.stam=s0+(P.stam-s0)*.6;if(!P._hotN&&P.stam<40){P._hotN=1;note('heat','Heat','In desert heat a soldier needs many litres of water a day. Heat exhaustion and dehydration slow everyone down, and in many desert campaigns more men fell sick than were wounded.')}}
  return r};
const _sp=G.spawnPlayer;G.spawnPlayer=function(...a){const r=_sp.apply(this,a);Object.assign(P,{unarmed:false,noMelee:false,legW:0,armW:0,stun:0,jam:0,jamT:0,misT:0,cold:0,_coldN:0,_hotN:0});return r};
// a dressing and a splint ease a limb wound but do not mend it
let wasBand=0;const _uf=G.updateFX;G.updateFX=function(dt){const r=_uf.apply(this,arguments);if(wasBand>0&&!(P.bandT>0)&&P.alive){P.legW=(P.legW||0)*.55;P.armW=(P.armW||0)*.6}wasBand=P.bandT||0;return r};
G.realism={helmet,failRate};
})();
