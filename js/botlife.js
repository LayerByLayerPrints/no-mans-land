/* No Man's Land — the soldiers around you behave like people, and you can deal with them.
   In a lull they drink from their canteens, eat, smoke, check their weapons and talk to each other; they go to fill canteens
   at the water, search packs left on the field, and kneel by fallen comrades. When one of them first sees the enemy he
   points and calls it out. If you are short of ammunition, someone nearby brings you some. Walk up to a soldier and press E
   to talk to him, to ask for ammunition, or to dress his wound with one of your own field dressings. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const era=()=>G.war?G.war.era:4,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const blend=(o,x,y,z,k)=>{if(!o||k<=0)return;o.rotation.x=lerp(o.rotation.x,x,k);o.rotation.y=lerp(o.rotation.y,y,k);o.rotation.z=lerp(o.rotation.z,z,k)};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const say=(a,b)=>G.banner&&G.banner(a,b);
const LINES={
 0:['"Keep your shield up and your place in the line. That is all the gods ask of us today."','"Twenty years of this and a plot of land at the end. If I live."','"My feet are finished. How far did we march yesterday?"'],
 1:['"Stay close. If the line breaks, we are all dead men."','"They say the lord will pay us after this. They said that last time."','"Pray the bowmen have arrows left."'],
 2:['"Keep your powder dry and don\'t fire till the sergeant says."','"I\'ve not had a full belly since we crossed the river."','"Stand fast. It\'s the ones who run that get cut down."'],
 3:['"These new rifles carry a long way. Keep low."','"Write to my mother if I don\'t come back, will you?"','"Three weeks since we had a letter."'],
 4:['"Keep your head down. Their snipers watch this stretch."','"Got a light? My matches are soaked."','"Two more days and we go back to rest. Two more days."'],
 5:['"Stay spread out. One shell and they get the lot of us."','"Where are you from? I\'m a long way from home."','"I\'d give a week\'s pay for a hot meal."'],
 6:['"Stay off the skyline, the drones see everything."','"Drink some water. You look rough."','"Check your mags. Make sure they\'re topped off."']};
const THANKS=['"Thanks. I\'ll be all right."','"Thank you… that\'s better. I can still fight."','"God bless you. I thought I was done for."'];
const AMMO=['"Here, take these. Don\'t waste them."','"Here. Make them count."','"Take some of mine. I\'ve got enough."'];
/* ---------------- what one soldier is doing ---------------- */
let busyN=0,ammoCd=20;
const calm=u=>!(u.ai.tgt&&u.ai.vis)&&(u.ai.supp||0)<.2&&(u.ai.calmT||0)>8;
const okStyle=u=>['hold','free','skirm','team','trench'].includes(u.ai.style);
function begin(u,kind,o={}){const ai=u.ai;ai.preAct=ai.style;ai.act=Object.assign({kind,t:0,dur:o.dur||5,end(u,cut){busyN=Math.max(0,busyN-1);if(o.done&&!cut)o.done(u)}},o);ai.style='act';busyN++;u.x3={k:kind,t:0}}
function tickAct(u,dt){const a=u.ai.act;if(!a)return;if(a.go&&!a.there)return;a.t+=dt;if(u.x3)u.x3.t=a.t/a.dur;
  if(a.kind==='smoke'&&Math.random()<dt*.7&&G.smoke){const h=u.J&&u.J.head;if(h){const p=h.getWorldPosition(new THREE.Vector3());G.smoke(p.x,p.y+.05,p.z,{s:.06,s1:.35,life:2.2,a:.2,c:.8,vy:.35})}}
  if(a.t>=a.dur){u.ai.act=null;u.ai.style=u.ai.preAct||'hold';a.end(u,false);u.x3=null}}
function lull(u){if(busyN>=5||!u.J)return;const r=Math.random(),e=era(),here=u.ai.style==='trench'||u.ai.style==='team';
  // things on the field first: water, packs, the fallen
  if(!here&&r<.35){const L=G.land&&G.land.mine?G.land.mine():[];const near=(k,R)=>L.filter(t=>t.kind===k&&!(k==='kit'&&t.spent&&t.spent())).map(t=>[t,Math.hypot(t.x-u.x,t.z-u.z)]).filter(x=>x[1]<R).sort((a,b)=>a[1]-b[1])[0];
    const w=r<.12&&near('water',40);if(w){const t=w[0];begin(u,'water',{go:{x:t.x+(Math.random()-.5),z:t.z+(Math.random()-.5)},kneel:1,dur:6});return}
    const k=r<.24&&near('kit',35);if(k){const t=k[0];begin(u,'search',{go:{x:t.x+.6,z:t.z+.4},kneel:1,dur:4.5,face:Math.atan2(t.x-u.x,t.z-u.z),done:()=>{t.botUse&&t.botUse()}});return}
    const f=G.units.find(o=>!o.alive&&o.team===0&&!o.seen&&Math.hypot(o.x-u.x,o.z-u.z)<25);if(f){f.seen=1;begin(u,'fallen',{go:{x:f.x+.8,z:f.z+.5},kneel:1,dur:5,face:Math.atan2(f.x-u.x,f.z-u.z)});return}}
  // a mate close by to talk to
  if(r<.55){const m=G.units.find(o=>o!==u&&o.alive&&o.team===0&&o.ai&&!o.ai.act&&okStyle(o)&&calm(o)&&Math.hypot(o.x-u.x,o.z-u.z)<7);if(m&&busyN<4){const f1=Math.atan2(m.x-u.x,m.z-u.z);begin(u,'chat',{face:f1,dur:7+Math.random()*4});begin(m,'chat',{face:f1+Math.PI,dur:u.ai.act.dur});m.x3.lag=1.3;return}}
  if(r<.7){begin(u,'drink',{dur:3.5});return}
  if(r<.85){begin(u,e>=4&&Math.random()<.5?'smoke':'eat',{dur:7});return}
  begin(u,'check',{dur:4})}
/* ---------------- animation of all that, layered over the rest ---------------- */
const _pre=G.animPre;G.animPre=function(u,dt){if(_pre)_pre(u,dt);const X=u.x3,J=u.J;if(!X||!J||!J.wpn)return;const k=Math.min(sm(0,.12,X.t),1-sm(.88,1,X.t));
  if(X.k==='check'){const w=J.wpn;w.rotation.x=lerp(w.rotation.x,-.9,k);w.rotation.z=lerp(w.rotation.z,1.1,k);w.position.y=lerp(w.position.y,.42,k);J.neck.rotation.x+=.35*k;J.neck.rotation.y+=Math.sin(X.t*9)*.2*k}
  if(X.k==='drink'){J.neck.rotation.x-=.45*sm(.25,.4,X.t)*(1-sm(.75,.85,X.t))}
  if(X.k==='fallen'||X.k==='search'||X.k==='water'){J.neck.rotation.x+=.5*k;J.spine.rotation.x+=.25*k}
  if(X.k==='chat'){const n=Math.sin((X.t*X.k.length+(X.lag||0))*9);J.neck.rotation.x+=n*.06*k;J.neck.rotation.y+=Math.sin(X.t*5+(X.lag||0))*.12*k}
  if(X.k==='talkP'){J.neck.rotation.x+=Math.sin(X.t*14)*.08*k}};
const _post=G.animPost;G.animPost=function(u,dt){if(_post)_post(u,dt);const J=u.J;if(!J||!J.lsh)return;const X=u.x3,tt=G.time;
  if(X){const k=Math.min(sm(0,.12,X.t),1-sm(.88,1,X.t));
    if(X.k==='drink'||X.k==='water'&&X.t>.3){const up=X.k==='drink'?sm(.15,.3,X.t)*(1-sm(.78,.9,X.t)):1;blend(J.lsh,-1.85,0,-.55,k*up);blend(J.lel,-2.35,0,0,k*up)}
    else if(X.k==='eat'||X.k==='smoke'){const up=Math.max(0,Math.sin(X.t*X.k.length*3.1));blend(J.lsh,lerp(-.6,-1.85,up),0,-.5,k);blend(J.lel,lerp(-1.6,-2.35,up),0,0,k)}
    else if(X.k==='search'||X.k==='fallen'||X.k==='water'){const s=Math.sin(tt*6)*.15;blend(J.lsh,-.9+s,0,-.2,k);blend(J.lel,-.4,0,0,k);if(X.k==='search'){blend(J.rsh,-.9-s,0,.2,k*.7);blend(J.rel,-.4,0,0,k*.7)}}
    else if(X.k==='chat'||X.k==='talkP'){const g=Math.max(0,Math.sin(X.t*7+(X.lag||0)*3));blend(J.lsh,-.7-g*.6,0,-.3+g*.2,k*.8);blend(J.lel,-1.4+g*.5,0,0,k*.8)}
    else if(X.k==='give'){blend(J.lsh,-1.4,0,-.15,k);blend(J.lel,-.3,0,0,k)}}
  // first sight of the enemy: point and call it out
  const P0=u.pt;if(P0&&tt-P0.t<1.2){const k=Math.min(sm(0,.15,(tt-P0.t)/1.2),1-sm(.8,1,(tt-P0.t)/1.2));const yaw=Math.atan2(P0.x-u.x,P0.z-u.z)-u.yaw,a=Math.atan2(Math.sin(yaw),Math.cos(yaw));blend(J.lsh,-1.55,cl(a,-1,1)*.5,-.1,k);blend(J.lel,-.15,0,0,k)}};
/* ---------------- what is in his hand: food of the age, a smoke, his water bottle ---------------- */
const FM={};const fm=(c,o)=>FM[c+'|'+JSON.stringify(o||{})]||(FM[c+'|'+JSON.stringify(o||{})]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{})));
const yr=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
function handFood(kind){const g=new THREE.Group(),e=era(),y=yr(),B=(w,h,d,m,x=0,yy=0,z=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,yy,z);g.add(o);return o},
  C=(r1,r2,h,m,x=0,yy=0,z=0,s=12)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),m);o.position.set(x,yy,z);g.add(o);return o};
  if(kind==='smoke'){if(e===4&&Math.random()<.3){C(.012,.009,.022,fm(0x5a3a1c),0,-.06,0);const st=C(.003,.003,.09,fm(0x2a1a10),0,-.06,.045,5);st.rotation.x=Math.PI/2}
    else{const c=C(.004,.004,.07,fm(0xf2efe6,{roughness:.9}),0,-.07,0,6);c.rotation.z=Math.PI/2;const t=C(.0042,.0042,.018,fm(e>=5?0xc8884a:0xf2efe6),-.026,-.07,0,6);t.rotation.z=Math.PI/2;const ember=C(.0043,.0043,.004,fm(0xff6a20,{emissive:0xff4a10,emissiveIntensity:1.5}),.036,-.07,0,6);ember.rotation.z=Math.PI/2}}
  else if(kind==='drink'){if(e<=1){const b=new THREE.Mesh(new THREE.SphereGeometry(.06,12,8),fm(0x7a5030));b.scale.set(1,1.3,.8);b.position.y=-.09;g.add(b);C(.015,.018,.035,fm(0x5a3a1c),0,-.003,0)}
    else if(e<=3){const b=C(.07,.07,.035,fm(0x8a8c88,{metalness:.6,roughness:.4}),0,-.08,0,18);b.rotation.x=Math.PI/2;C(.009,.011,.025,fm(0x5a3a1c),0,-.005,0)}
    else{C(.045,.05,.16,fm(e>=6?0x2a2a24:0x5a5a44,{roughness:.7}),0,-.1,0,14);C(.016,.016,.02,fm(0x1a1a18),0,-.012,0)}}
  else{// something to eat
    if(e<=1){const l=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8,0,Math.PI*2,0,Math.PI/2),fm(0x8a5a2a));l.scale.set(1,.7,1);l.rotation.x=Math.PI/2;l.position.y=-.06;g.add(l)}
    else if(e<=3){B(.07,.012,.07,fm(0xdcc79c,{roughness:.95}),0,-.06,0)}
    else if(e>=6&&army()==='us'&&y>=1981){B(.08,.11,.018,fm(y<1993?0x5c4b33:y<2006?0x6d5638:0xa38d68,{metalness:.12,roughness:.55}),0,-.07,0);B(.06,.006,.012,fm(0xbdbdb8,{metalness:.8,roughness:.3}),0,-.016,0)}
    else{C(.03,.03,.045,fm(army()==='ru'?0x9a9c98:0x4a5236,{metalness:.5,roughness:.45}),0,-.07,0,16);C(.028,.028,.002,fm(0x8a3a2a),0,-.047,0,16)}}
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});return g}
function army(){try{return G.fpAnim&&G.fpAnim.army?G.fpAnim.army():'x'}catch(e){return 'x'}}
const _post2=G.animPost;G.animPost=function(u,dt){if(_post2)_post2(u,dt);const J=u.J;if(!J||!J.lhd)return;const X=u.x3,k=X&&(X.k==='eat'||X.k==='smoke'||X.k==='drink')?X.k:null;
  if(u.food&&u.food.k!==k){u.food.o.visible=false;if(!k){return}}
  if(k){if(!u.food||u.food.k!==k){if(u.food)J.lhd.remove(u.food.o);const o=handFood(k);J.lhd.add(o);u.food={k,o}}u.food.o.visible=X.t>.08&&X.t<.92}};
/* ---------------- you and them ---------------- */
let things=[],lastB=null,scan=0;
function roleName(u){return u.role==='officer'?'the officer':u.role==='mg'?'the machine gunner':u.role==='drummer'?'the drummer':'the soldier'}
function hurt(u){return u.hp0&&u.hp<u.hp0*.6}
function addThing(u){const t={unit:u,r:1.9,bot:1,kind:'person',anim:null,snd:'rustle',
  get verb(){const W=G.weap&&G.weap();if(hurt(u)&&(P.band||0)>0)return'dress the wound of '+roleName(u)+' (uses a field dressing)';if(W&&W.mag>1&&(P.res||0)<W.mag)return'ask '+roleName(u)+' for ammunition';return'talk to '+roleName(u)},
  act(){const W=G.weap&&G.weap();u.yaw=Math.atan2(P.x-u.x,P.z-u.z);u.x3={k:'talkP',t:0};setTimeout(()=>{if(u.x3&&u.x3.k==='talkP')u.x3=null},2600);(function run(){if(u.x3&&u.x3.k==='talkP'){u.x3.t=Math.min(.99,u.x3.t+.05);setTimeout(run,130)}})();
    if(hurt(u)&&(P.band||0)>0){P.band--;u.hp=Math.min(u.hp0,u.hp+u.hp0*.55);u.ai.wounded=0;G.fpAnim&&!G.fpAnim.busy()&&G.fpAnim.play('pickup',{block:false});AU.mech&&AU.mech('out');say('You dress his wound',pick(THANKS));return}
    if(W&&W.mag>1&&(P.res||0)<W.mag){if(u.given){say('He has none to spare','"Sorry, I\'m down to my last few myself."');return}u.given=1;const n=Math.max(W.mag,10);P.res=(P.res||0)+n;AU.mech&&AU.mech('rounds');say('He gives you '+n+' rounds',pick(AMMO));return}
    say('You talk to '+roleName(u),pick(LINES[era()]||LINES[4]))}};G.things.push(t);things.push(t)}
const _uv=G.updateVehicles;G.updateVehicles=function(dt){const res=_uv.apply(this,arguments);try{
    const B=G.battle;if(B!==lastB){lastB=B;G.things=(G.things||[]).filter(t=>!t.bot);things=[];busyN=0;ammoCd=20}
    if(!B||B.camp||!G.units)return res;
    scan-=dt;const doScan=scan<=0;if(doScan)scan=.5;
    for(const u of G.units){if(!u.alive||u.team!==0||!u.ai||u.remote||u.crowd)continue;const ai=u.ai;
      // how long since he last saw anything of the enemy
      const seeing=ai.tgt&&ai.vis;ai.calmT=seeing?0:(ai.calmT||0)+dt;
      if(seeing&&!ai.sawT){ai.sawT=1;const p=ai.tgt.isP?P:ai.tgt;if(!u.ptT||G.time-u.ptT>8){u.ptT=G.time;u.pt={x:p.x,z:p.z,t:G.time};if(Math.random()<.6)AU.shout&&AU.shout(u.x,u.y+1.6,u.z)}}if(!ai.tgt)ai.sawT=0;
      if(ai.style==='act')tickAct(u,dt);
      if(doScan&&!ai.act&&okStyle(u)&&calm(u)&&!u.seat&&Math.random()<.04)lull(u)}
    // short of ammunition: someone nearby brings you some
    ammoCd-=dt;const W=G.weap&&G.weap();if(ammoCd<=0&&P.alive&&!P.ride&&W&&W.mag>1&&(P.res||0)<W.mag&&P.mag<=Math.ceil(W.mag/2)){ammoCd=8;
      const g=G.units.filter(u=>u.alive&&u.team===0&&u.ai&&!u.ai.act&&okStyle(u)&&calm(u)&&!u.given&&Math.hypot(u.x-P.x,u.z-P.z)<30).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];
      if(g){ammoCd=60;g.given=1;begin(g,'give',{go:{x:P.x+1.2,z:P.z+.8},sp:3.6,dur:1.6,done:(u)=>{if(Math.hypot(u.x-P.x,u.z-P.z)<4&&P.alive){const n=Math.max(W.mag,10);P.res=(P.res||0)+n;AU.mech&&AU.mech('rounds');{const nm=roleName(u);say('Ammunition',nm[0].toUpperCase()+nm.slice(1)+' hands you '+n+' rounds. '+pick(AMMO))}}}});g.ai.act.face=Math.atan2(P.x-g.x,P.z-g.z)}}
    // keep a "talk to" for every friendly soldier
    if(doScan)for(const u of G.units)if(u.alive&&u.team===0&&!u.remote&&!u.crowd&&u.ai&&!things.some(t=>t.unit===u))addThing(u);
  }catch(e){console.error(e)}return res};
G.botlife={state:()=>({busy:busyN,things:things.length,acts:G.units.filter(u=>u.ai&&u.ai.act).map(u=>u.ai.act.kind)}),lull,begin};
})();
