/* No Man's Land — speech bubbles. When a soldier shouts or talks, what he says shows above his head.
   The bubble fits what is said: a spiky burst for an alarm (contact, grenade), a hard square box for an order, a shaky outline
   with a red cross for the wounded and medics, a soft round bubble for talk in camp, a cheer for a hit.
   The paper fits the time: parchment and ink before the 1800s, field paper and typewriter in the world wars, a dark comms card
   with a radio mark from Korea on. Enemies call out in their own language, with the English underneath. */
(function(){
const G=NMLG,AU=NMLAU,P=G.P,PI=Math.PI;
const era=()=>G.war?G.war.era:4,rnd=a=>a[Math.floor(Math.random()*a.length)];

/* ---------------- what is said ---------------- */
// by era group: 0 ancient and medieval, 1 muskets (1600s-1800s), 2 the world wars, 3 modern
const EG=()=>{const e=era();return e<=1?0:e<=3?1:e<=5?2:3};
const SAY={
 contact:[['There! On the ridge!','Enemy ahead!','They come!'],['There they are!','Enemy in sight!','Look to your front!'],['Enemy front!','Jerry! Over there!','Enemy, two o\'clock!','There, in the trees!'],['Contact! Contact!','Tango, twelve o\'clock!','Enemy, my front, a hundred metres!','Eyes on, two hundred, in the treeline!']],
 grenade:[['Stones! Shields up!'],['Grenade! Down!','Look out!'],['Grenade!','Stick grenade! Get down!','Potato masher!'],['Grenade! Grenade!','Frag out—no, theirs! Down!','Grenade, get down!']],
 reload:[['Arrow!','Give me arrows!'],['Loading!','Ramming!','Prime and load!'],['Reloading!','Changing clips!','Cover me, I\'m loading!'],['Reloading!','Mag change!','Cover me, changing mags!']],
 medic:[['Help me!','I\'m hurt!'],['Surgeon! I need the surgeon!','Help me, lads!'],['Medic!','Corpsman!','Stretcher bearer!'],['Medic!','Man hit, need a medic!','Corpsman up!']],
 hit:[['Aagh!','I\'m cut!'],['I\'m hit!','My leg!'],['I\'m hit!','They got me!','My arm!'],['I\'m hit! I\'m hit!','Hit, I\'m hit!']],
 mandown:[['He\'s down!','They killed him!'],['Man down!','He\'s done for!'],['Man down!','They got Miller!','Sarge is hit!'],['Man down! Man down!','We\'ve got a casualty!']],
 charge:[['For the gods!','Charge!','Break them!'],['Forward!','Charge! Huzzah!','Fix bayonets, forward!'],['Over the top!','Go! Go! Go!','Follow me!'],['Move! Move!','Push up!','On me, go!']],
 fire:[['Loose!','Draw… loose!'],['Make ready!','Present! Fire!','Fire!'],['Fire!','Open fire!','Let \'em have it!'],['Fire, fire!','Suppressing!','Light \'em up!']],
 panic:[['Run! Run!','Fall back!'],['Fall back!','Retreat!'],['Fall back!','Pull back! Pull back!'],['Fall back!','Break contact, move!','Displace, now!']],
 got:[['He falls!'],['Got him!','One less!'],['Got him!','Scratch one!'],['Tango down!','Got him!','Target down!']],
 heal:[['Bite on this.'],['Hold still, lad.','Bite down.'],['Hold still, I got you.','You\'ll be fine, buddy.','Pressure… there.'],['Stay with me!','Tourniquet\'s on, you\'re good.','Hang in there!']],
 thanks:[['Thank you, brother.'],['Much obliged.'],['Thanks, pal.','I owe you one.'],['Thanks, man.','Appreciate it.']],
 fallin:[['To your places!'],['Fall in!','Look lively!'],['Fall in!','On your feet!','Chow\'s up!'],['Formation in five!','Gear up, people!','Let\'s go, saddle up!']],
};
// the enemy's own words (and the English), where the side is known
const LANG={
 de:{rx:/German|Prussia|Central Powers|Austria|Wehrmacht|Nazi/i,contact:['Feind! Da drüben!','Enemy! Over there!'],grenade:['Granate!','Grenade!'],reload:['Nachladen!','Reloading!'],medic:['Sanitäter!','Medic!'],hit:['Ich bin getroffen!','I\'m hit!'],mandown:['Mann getroffen!','Man hit!'],charge:['Vorwärts!','Forward!'],fire:['Feuer!','Fire!'],panic:['Zurück! Zurück!','Back! Back!'],got:['Erwischt!','Got him!']},
 fr:{rx:/^France|French|^The French/i,contact:['Ennemi en vue !','Enemy in sight!'],grenade:['Grenade !','Grenade!'],reload:['Je recharge !','Reloading!'],medic:['Infirmier !','Medic!'],hit:['Je suis touché !','I\'m hit!'],mandown:['Homme à terre !','Man down!'],charge:['En avant !','Forward!'],fire:['Feu !','Fire!'],panic:['Repliez-vous !','Fall back!'],got:['Touché !','Hit!']},
 ru:{rx:/Russia|Soviet|Red Army|Bolshevik/i,contact:['Противник!','Enemy!'],grenade:['Граната!','Grenade!'],reload:['Перезаряжаю!','Reloading!'],medic:['Санитар!','Medic!'],hit:['Я ранен!','I\'m wounded!'],mandown:['Наш убит!','One of ours is dead!'],charge:['Вперёд! Ура!','Forward! Hurrah!'],fire:['Огонь!','Fire!'],panic:['Отходим!','Fall back!'],got:['Попал!','Got him!']},
 ja:{rx:/Japan/i,contact:['敵だ!','The enemy!'],grenade:['手榴弾!','Grenade!'],reload:['装填!','Loading!'],medic:['衛生兵!','Medic!'],hit:['撃たれた!','I\'m shot!'],mandown:['やられた!','He\'s down!'],charge:['突撃!','Charge!'],fire:['撃て!','Fire!'],panic:['退却!','Retreat!'],got:['仕留めた!','Got him!']},
 vi:{rx:/Viet/i,contact:['Địch kìa!','Enemy there!'],grenade:['Lựu đạn!','Grenade!'],reload:['Nạp đạn!','Loading!'],medic:['Cứu thương!','Medic!'],hit:['Tôi bị thương!','I\'m wounded!'],mandown:['Có người ngã!','Man down!'],charge:['Xung phong!','Charge!'],fire:['Bắn!','Fire!'],panic:['Rút lui!','Fall back!'],got:['Trúng rồi!','Got him!']},
 ko:{rx:/North Korea/i,contact:['적이다!','Enemy!'],grenade:['수류탄!','Grenade!'],reload:['장전!','Loading!'],medic:['위생병!','Medic!'],hit:['맞았다!','I\'m hit!'],mandown:['쓰러졌다!','He\'s down!'],charge:['돌격!','Charge!'],fire:['쏴라!','Fire!'],panic:['후퇴!','Retreat!'],got:['잡았다!','Got him!']},
 zh:{rx:/China|Chinese|Qing|Kuomintang|Communists/i,contact:['敌人!','Enemy!'],grenade:['手榴弹!','Grenade!'],reload:['装弹!','Loading!'],medic:['卫生员!','Medic!'],hit:['我中弹了!','I\'m hit!'],mandown:['有人倒下了!','Man down!'],charge:['冲啊!','Charge!'],fire:['开火!','Fire!'],panic:['撤退!','Retreat!'],got:['打中了!','Got him!']},
 es:{rx:/Spain|Spanish|Argentin|Mexic|Nationalists|Republicans/i,contact:['¡Enemigo!','Enemy!'],grenade:['¡Granada!','Grenade!'],reload:['¡Recargando!','Reloading!'],medic:['¡Sanitario!','Medic!'],hit:['¡Me dieron!','I\'m hit!'],mandown:['¡Hombre caído!','Man down!'],charge:['¡Adelante!','Forward!'],fire:['¡Fuego!','Fire!'],panic:['¡Retirada!','Retreat!'],got:['¡Lo tengo!','Got him!']},
 ar:{rx:/Iraq|Egypt|Syria|Jordan|Arab/i,contact:['العدو!','The enemy!'],grenade:['قنبلة!','Grenade!'],reload:['أعيد التعبئة!','Reloading!'],medic:['مسعف!','Medic!'],hit:['أصبت!','I\'m hit!'],mandown:['سقط رجل!','A man is down!'],charge:['إلى الأمام!','Forward!'],fire:['أطلق النار!','Fire!'],panic:['انسحاب!','Withdraw!'],got:['أصبته!','Got him!']},
};
function langOf(team){if(!G.war||era()<3)return null;const n=window.NMLSIDES&&NMLSIDES.name(G.war,team);if(!n)return null;for(const k in LANG)if(LANG[k].rx.test(n))return k;return null}
// camp talk: idle lines between comrades
const CHAT=[
 ['"The barley ration is short again."','"My sandals have given up."','"They say the king himself will lead us."','"I miss the smell of my own hearth."','"Sharpen it again. It never hurts."'],
 ['"Hardtack\'s got weevils again."','"Write to your mother, she\'ll worry."','"I can\'t feel my feet in these boots."','"The sergeant snores like a cannon."','"Keep that powder dry, I mean it."'],
 ['"Got a smoke?"','"This coffee could strip paint."','"Letter from my girl. Finally."','"Spam again. Spam forever."','"When this is over I\'m sleeping a week."','"Did you hear? We\'re moving up tonight."','"Socks. Dry socks. That\'s all I want."'],
 ['"Anyone got a charger?"','"MRE roulette. Jalapeño cheese, nice."','"Comms check at oh-six-hundred."','"Two more months and I\'m home."','"Who took my energy drink?"','"Drink water. Seriously."']];
const MOOD={contact:'alarm',grenade:'alarm',reload:'call',medic:'hurt',hit:'hurt',mandown:'hurt',charge:'order',fire:'order',panic:'alarm',got:'cheer',heal:'chat',thanks:'chat',fallin:'order',chat:'chat',talk:'chat',voice:'voice'};

/* ---------------- drawing a bubble ---------------- */
const TH=[{bg:'#ead9b0',ink:'#3a2612',edge:'#6a4a22',font:'Georgia,"Times New Roman",serif',it:true},   // parchment
 {bg:'#efe4c4',ink:'#2a1c10',edge:'#5a3a1c',font:'"Palatino Linotype",Palatino,Georgia,serif',it:true},          // ink on paper
 {bg:'#e6e2d0',ink:'#22261a',edge:'#4a5032',font:'"Courier New",Courier,monospace',bold:true},                   // field paper, typewriter
 {bg:'rgba(22,28,30,.9)',ink:'#e8f2f0',edge:'#7fb8a8',font:'Inter,"Segoe UI",system-ui,sans-serif',bold:true}];   // comms card
function wrap(x,t,max){const w=t.split(' '),L=[];let l='';for(const s of w){const n=l?l+' '+s:s;if(x.measureText(n).width>max&&l){L.push(l);l=s}else l=n}if(l)L.push(l);return L.slice(0,3)}
function path(x,mood,w,h,ox,oy){const r=Math.min(26,h/2);x.beginPath();
  if(mood==='alarm'){const cx=ox+w/2,cy=oy+h/2,n=18;for(let i=0;i<=n*2;i++){const a=i/(n*2)*PI*2,k=i%2?1:1.16+((i*7)%3)*.05,px=cx+Math.cos(a)*w/2*k,py=cy+Math.sin(a)*h/2*k;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();return}
  if(mood==='order'){const c=10;x.moveTo(ox+c,oy);x.lineTo(ox+w-c,oy);x.lineTo(ox+w,oy+c);x.lineTo(ox+w,oy+h-c);x.lineTo(ox+w-c,oy+h);x.lineTo(ox+w/2+16,oy+h);x.lineTo(ox+w/2,oy+h+26);x.lineTo(ox+w/2-6,oy+h);x.lineTo(ox+c,oy+h);x.lineTo(ox,oy+h-c);x.lineTo(ox,oy+c);x.closePath();return}
  if(mood==='hurt'){const n=40;for(let i=0;i<=n;i++){const t=i/n;let px,py;const per=2*(w+h),d=t*per;if(d<w){px=ox+d;py=oy}else if(d<w+h){px=ox+w;py=oy+d-w}else if(d<2*w+h){px=ox+w-(d-w-h);py=oy+h}else{px=ox;py=oy+h-(d-2*w-h)}
      const j=(i%2?3:-3);px+=j;py+=j*.6;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();x.moveTo(ox+w/2+14,oy+h);x.lineTo(ox+w/2-4,oy+h+24);x.lineTo(ox+w/2-12,oy+h);return}
  // chat, call, cheer, voice: rounded, with a tail
  x.moveTo(ox+r,oy);x.arcTo(ox+w,oy,ox+w,oy+h,r);x.arcTo(ox+w,oy+h,ox,oy+h,r);x.lineTo(ox+w/2+14,oy+h);x.quadraticCurveTo(ox+w/2+2,oy+h+14,ox+w/2-10,oy+h+28);x.quadraticCurveTo(ox+w/2-4,oy+h+12,ox+w/2-14,oy+h);x.arcTo(ox,oy+h,ox,oy,r);x.arcTo(ox,oy,ox+w,oy,r);x.closePath()}
function icon(x,kind,cx,cy,th){x.save();if(kind==='medic'||kind==='heal'){x.fillStyle='#fff';x.fillRect(cx-15,cy-15,30,30);x.fillStyle='#c41e1e';x.fillRect(cx-4,cy-12,8,24);x.fillRect(cx-12,cy-4,24,8)}
  else if(kind==='grenade'){x.fillStyle='#3a3a2a';x.beginPath();x.ellipse(cx,cy+3,10,13,0,0,PI*2);x.fill();x.fillRect(cx-3,cy-14,8,6);x.strokeStyle='#3a3a2a';x.lineWidth=2.5;x.beginPath();x.arc(cx+8,cy-11,5,PI,PI*2.2);x.stroke()}
  else if(kind==='radio'){x.strokeStyle=th.edge;x.lineWidth=3;x.fillStyle=th.edge;x.beginPath();x.arc(cx-8,cy+6,4,0,PI*2);x.fill();for(const r of[10,17]){x.beginPath();x.arc(cx-8,cy+6,r,-PI/2.4,0);x.stroke()}}
  else if(kind==='voice'){x.fillStyle=th.edge;for(let i=0;i<5;i++){const hh=[8,18,26,14,8][i];x.fillRect(cx-16+i*7,cy-hh/2,4,hh)}}
  else if(kind==='alarm'){x.fillStyle='#c62a1a';x.font='900 34px Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!',cx,cy+2)}
  x.restore()}
function draw(c,b){const x=c.getContext('2d'),th=TH[b.eg],mood=b.mood;x.clearRect(0,0,c.width,c.height);
  const big=mood==='alarm'||mood==='order',fs=big?34:mood==='chat'?24:28,fw=(th.bold||big?'700 ':'500 ')+(th.it&&mood==='chat'?'italic ':''),txt=big&&b.eg>=2?b.text.toUpperCase():b.text;
  x.font=fw+fs+'px '+th.font;const ico=b.icon?44:0;let L=wrap(x,txt,360);const sub=b.sub?b.sub:null;
  let w=Math.max(...L.map(l=>x.measureText(l).width))+ico;x.font='italic 500 17px '+th.font;if(sub)w=Math.max(w,x.measureText(sub).width);w=Math.min(470,w+44);
  const lh=fs*1.18,h=L.length*lh+(sub?24:0)+26,ox=(c.width-w)/2,oy=mood==='alarm'?24:12;
  x.save();x.translate(0,0);path(x,mood,w,h,ox,oy);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=8;x.shadowOffsetY=3;
  x.fillStyle=mood==='alarm'&&b.eg<3?'#f4e2a8':mood==='alarm'?'rgba(70,16,12,.92)':mood==='cheer'&&b.eg<3?'#e2ecc4':th.bg;x.fill();x.shadowColor='transparent';
  x.lineWidth=mood==='order'?6:mood==='alarm'?5:3.5;x.strokeStyle=mood==='alarm'?'#b0281a':mood==='hurt'?'#9a2a20':th.edge;if(b.radio)x.setLineDash([10,7]);x.stroke();x.setLineDash([]);
  if(b.eg<=1&&mood!=='alarm'){x.globalAlpha=.08;for(let i=0;i<60;i++){x.fillStyle=i%2?'#5a3a12':'#fff';x.fillRect(ox+Math.random()*w,oy+Math.random()*h,2+Math.random()*4,1+Math.random()*2)}x.globalAlpha=1}
  x.fillStyle=mood==='alarm'&&b.eg>=3?'#ffe6dc':mood==='hurt'?'#7a1a14':th.ink;x.font=fw+fs+'px '+th.font;x.textAlign='center';x.textBaseline='middle';
  const tx=ox+(w+ico)/2;L.forEach((l,i)=>x.fillText(l,tx,oy+13+lh*(i+.5)));
  if(sub){x.font='italic 500 17px '+th.font;x.globalAlpha=.75;x.fillText(sub,ox+w/2,oy+13+lh*L.length+10);x.globalAlpha=1}
  if(b.icon)icon(x,b.icon,ox+30,oy+13+lh*L.length/2,th);x.restore();return h+oy+30}

/* ---------------- the bubbles in the world ---------------- */
const POOL=[],MAXB=5,LOG=[];let gT=0;
function sprite(){const c=document.createElement('canvas');c.width=512;c.height=256;const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));s.center.set(.5,0);s.renderOrder=990;s.visible=false;return{c,t,s,b:null}}
function head(u,out){if(u.isP){out.set(P.x,P.y+(P.eye||1.6)+.55,P.z);return out}if(u.J&&u.J.head&&u.root&&u.root.visible!==false){u.J.head.getWorldPosition(out);out.y+=.4;return out}out.set(u.x,(u.y||0)+2.3,u.z);return out}
// say(u, kind, text?) shows a bubble over a soldier; kind decides the shape, the words come from the lists if not given
function say(u,kind,text,o={}){try{if(!u||!G.world||!G.cam)return null;if(u.isP)return null;if(u.alive===false&&kind!=='hit')return null;
  const d=Math.hypot(u.x-G.cam.position.x,u.z-G.cam.position.z),far=o.far||(era()>=6&&u.team===0?140:55);if(d>far)return null;
  const now=G.time||0;if(o.keep){const ex=POOL.find(p=>p.b&&p.b.u===u&&p.b.kind===kind);if(ex){ex.b.t0=Math.min(ex.b.t0,now);ex.b.life=now-ex.b.t0+(o.life||.5);return ex}}
  if(!o.force){if(u._bubT&&now-u._bubT<3.2)return null;if(now-gT<.35)return null}
  let sub=o.sub||null,eg=EG();if(!text){const lg=u.team===1?langOf(1):null;if(lg&&LANG[lg][kind]){text=LANG[lg][kind][0];sub=LANG[lg][kind][1]}else{const L=SAY[kind];if(!L)return null;text=rnd(L[eg])}}
  let e=POOL.find(p=>!p.b);if(!e){if(POOL.length<MAXB){e=sprite();POOL.push(e)}else{e=POOL.reduce((a,p)=>(p.b.pri||0)<=(a.b.pri||0)&&p.b.t0<a.b.t0?p:a)}}
  if(!e.s.parent)G.world.add(e.s);const mood=MOOD[kind]||'chat',ico=o.icon!==undefined?o.icon:kind==='medic'||kind==='heal'?'medic':kind==='grenade'?'grenade':kind==='voice'?'voice':mood==='alarm'?'alarm':(eg===3&&u.team===0&&d>45?'radio':null);
  e.b={u,kind,mood,text,sub,eg,icon:ico,radio:ico==='radio',t0:now,life:o.life||(mood==='chat'?Math.min(6,2.4+text.length*.05):2.3),pri:mood==='alarm'?3:mood==='order'?2:mood==='hurt'?2:1};
  LOG.push((u.team?'E:':'A:')+kind+':'+text+(sub?' ('+sub+')':''));if(LOG.length>60)LOG.shift();e.hpx=draw(e.c,e.b);e.t.needsUpdate=true;e.s.visible=true;u._bubT=now;gT=now;return e}catch(err){console.error(err);return null}}
const _v=new THREE.Vector3();
function tick(dt){const now=G.time||0;for(const e of POOL){const b=e.b;if(!b){e.s.visible=false;continue}const a=now-b.t0;
  if(a>b.life||!G.world||(b.u.alive===false&&b.kind!=='hit'&&b.kind!=='mandown')||b.u.root&&b.u.root.parent==null&&!b.u.remote){e.b=null;e.s.visible=false;continue}
  head(b.u,_v);const d=G.cam?_v.distanceTo(G.cam.position):10,k=Math.max(.6,Math.min(3.2,d*.055)),pop=a<.26?(x=>.5+.5*(1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)))(a/.26):1+Math.sin(a*3.2)*.012,fade=a>b.life-.35?(b.life-a)/.35:1;
  const sh=b.mood==='alarm'&&a<.5?Math.sin(a*70)*.02*k:0;e.s.position.set(_v.x+sh,_v.y+(a<.26?(1-a/.26)*-.1:Math.sin(a*2.1)*.01*k),_v.z);e.s.scale.set(k*pop*1.1,k*pop*.55,1);e.s.material.opacity=Math.max(0,fade);e.s.visible=true}}

/* ---------------- who is saying what ---------------- */
function nearest(x,z,r){let best=null,bd=r*r;for(const u of G.units||[]){if(!u.alive||u.remote||u.isP)continue;const d=(u.x-x)**2+(u.z-z)**2;if(d<bd){bd=d;best=u}}return best}
// a shout: work out from the man's state what he is shouting
function why(u){const ai=u.ai||{};if(ai.flee&&ai.flee.g)return'grenade';if(u.medic&&ai.treat)return'heal';if(ai.wounded)return'medic';if(ai.style==='rout'||ai.panic)return'panic';
  if(ai.style==='charge'||u.pose==='charge')return'charge';if(u.relT>=0)return'reload';if(u.role==='officer'&&ai.style==='form')return'fire';if(ai.tgt||ai.lastSeen)return'contact';return u.team===0&&G.rushing?'charge':'contact'}
if(AU&&AU.shout){const _sh=AU.shout;AU.shout=function(x,y,z){const r=_sh.apply(this,arguments);try{if(arguments.length>=3&&G.units){
  let u=nearest(x,z,2.5);if(!u&&Math.hypot(x-P.x,z-P.z)<1)u=nearest(x,z,9);   // a shout from where you stand is the men around you
  if(u)say(u,Math.hypot(x-P.x,z-P.z)<1&&u.team===0?'charge':why(u))}}catch(e){}return r}}
// talking to a man (E): his words go over his head as well as on screen
const _bn=G.banner;G.banner=function(a,b){const r=_bn.apply(this,arguments);try{if(typeof b==='string'&&/^"/.test(b)&&G.units){const u=G.units.find(u=>u.x3&&u.x3.k==='talkP'&&u.x3.t<.2&&u.alive);if(u)say(u,/^You dress/.test(a||'')?'thanks':'talk',b.replace(/^"|"$/g,''),{force:1})}}catch(e){}return r};
// watching the men near you: reloading, getting hit, a friend going down, a kill
const seen=new WeakMap();let chatT=4;
function watch(dt){if(!G.units||!G.war)return;const st=window.NML&&NML.state?NML.state():'';if(st!=='play'&&st!=='intro')return;const camp=G.battle&&G.battle.camp;
  for(const u of G.units){if(u.remote)continue;let s=seen.get(u);const d2=(u.x-P.x)**2+(u.z-P.z)**2;if(!s){s={rel:u.relT>=0,alive:u.alive,hp:u.hp,w:!!(u.ai&&u.ai.wounded)};seen.set(u,s);continue}
    if(d2<45*45&&!camp){const rel=u.relT>=0;if(rel&&!s.rel&&u.alive&&Math.random()<.4&&era()>=2)say(u,'reload');
      const w=!!(u.ai&&u.ai.wounded);if(w&&!s.w&&u.alive)say(u,'medic');else if(u.alive&&u.hp<s.hp-15&&Math.random()<.35)say(u,'hit');
      if(s.alive&&!u.alive){const mate=nearest(u.x,u.z,14);if(mate&&mate.team===u.team&&Math.random()<.6)say(mate,'mandown');
        if(u.team===1&&Math.random()<.4){const m2=nearest(P.x,P.z,10);if(m2&&m2.team===0)say(m2,'got')}}
      s.rel=rel;s.w=w}
    s.alive=u.alive;s.hp=u.hp}
  // in camp the men talk among themselves
  if(camp){chatT-=dt;if(chatT<=0){chatT=5+Math.random()*7;const near=G.units.filter(u=>u.alive&&u.team===0&&!u.isP&&(u.x-P.x)**2+(u.z-P.z)**2<16*16);
    if(near.length){const u=rnd(near);const L=u.camp==='officer'||u.camp==='sergeant'?null:CHAT[EG()];if(L)say(u,'chat',rnd(L).replace(/^"|"$/g,''));else say(u,'fallin')}}}}

const _uu=G.updateUnits;G.updateUnits=function(dt){const r=_uu.apply(this,arguments);try{watch(dt);tick(dt)}catch(e){console.error(e)}return r};
// clear them between battles
const _b=G.build;if(_b)G.build=async function(){for(const e of POOL){e.b=null;e.s.visible=false;if(e.s.parent)e.s.parent.remove(e.s)}return _b.apply(this,arguments)};
G.talk={log:LOG,pool:POOL,say,tick,why,LANG,SAY,langOf,draw};
})();
