/* No Man's Land — cockpit voice warnings.
   Jet fighters: a calm female voice in the style of fighter voice-message systems, each warning led by its tone.
   The airliner: a ground-proximity warning system with its fixed priorities (PULL UP over TERRAIN over SINK RATE
   over the rest), the stick shaker, the overspeed clacker and radio-altimeter callouts on the way down to land.
   Speech comes from the browser's own synthesiser (no recordings), so the voice depends on the computer. */
(function(){
const G=NMLG,P=G.P,AU=NMLAU;
const SS=window.speechSynthesis;let voices=[],cur=null,curPri=99,last={};
const loadV=()=>{try{voices=SS?SS.getVoices():[]}catch(e){voices=[]}};if(SS){loadV();SS.onvoiceschanged=loadV}
function pick(female){const en=voices.filter(v=>/^en/i.test(v.lang));const F=/samantha|victoria|karen|moira|tessa|zira|susan|female|google us english|serena|allison|ava/i,Mn=/alex|daniel|fred|david|mark|male|google uk english male|tom|aaron|arthur|gordon/i;
  return en.find(v=>(female?F:Mn).test(v.name))||en[0]||voices[0]||null}
// a tone in the cockpit: the master-warning warble or a single caution chime
function tone(kind){const C=AU&&AU.ctx;if(!C||!AU.lp)return;const t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.connect(g);g.connect(AU.lp);
  if(kind==='warn'){o.type='square';o.frequency.setValueAtTime(800,t);for(let i=1;i<6;i++)o.frequency.setValueAtTime(i%2?1200:800,t+i*.07);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05,t+.01);g.gain.setValueAtTime(.05,t+.4);g.gain.linearRampToValueAtTime(.0001,t+.44);o.start(t);o.stop(t+.46)}
  else{o.type='sine';o.frequency.value=1050;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.07,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.start(t);o.stop(t+.52)}}
// the overspeed clacker and the stick shaker: rattles, not voices
function rattle(kind,dur){const C=AU&&AU.ctx;if(!C||!AU.lp)return;const t=C.currentTime;
  if(kind==='clack'){for(let i=0;i<dur*8;i++){const o=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter();o.type='square';o.frequency.value=180;f.type='bandpass';f.frequency.value=2400;f.Q.value=2;o.connect(f);f.connect(g);g.connect(AU.lp);const s=t+i/8;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(.09,s+.004);g.gain.exponentialRampToValueAtTime(.0001,s+.05);o.start(s);o.stop(s+.06)}}
  else{const o=C.createOscillator(),lfo=C.createOscillator(),lg=C.createGain(),g=C.createGain();o.type='sawtooth';o.frequency.value=38;lfo.frequency.value=17;lg.gain.value=.05;lfo.connect(lg);lg.connect(g.gain);g.gain.value=.05;o.connect(g);g.connect(AU.lp);o.start(t);lfo.start(t);o.stop(t+dur);lfo.stop(t+dur)}}
/* say a warning: pri lower = more urgent; a more urgent one cuts off whatever is being said */
function say(key,text,pri,gap,female,pre){const now=performance.now();if(last[key]&&now-last[key]<gap*1000)return;
  if(SS&&SS.speaking&&pri>=curPri)return;last[key]=now;if(pre)tone(pre);
  if(!SS||typeof SpeechSynthesisUtterance==='undefined')return;try{if(SS.speaking)SS.cancel();const u=new SpeechSynthesisUtterance(text);const v=pick(female);if(v)u.voice=v;
    u.rate=female?1.08:1.0;u.pitch=female?1.0:.82;u.volume=Math.min(1,(AU.vol||.8)*1.15);u.onend=u.onerror=()=>{if(cur===u){cur=null;curPri=99}};cur=u;curPri=pri;setTimeout(()=>SS.speak(u),pre?420:0)}catch(e){}}
function hush(){if(SS&&SS.speaking)try{SS.cancel()}catch(e){}cur=null;curPri=99}
G.vws={say,hush,tone,rattle};

const agl=(x,y,z)=>y-Math.max(G.SEA||0,G.H(x,z));
// how long until the flight path meets the ground, looking ahead up to 10 s
function tti(x,y,z,vx,vy,vz){for(let t=.5;t<=10;t+=.5){const px=x+vx*t,py=y+vy*t,pz=z+vz*t;if(py-Math.max(G.SEA||0,G.H(px,pz))<8)return t}return 99}

/* ---------- jet fighters ---------- */
function jetTick(o,dt){if(o.type!=='jet'||o.landed||o.crashed||o.abandoned||G._intro)return;const h=agl(o.x,o.y,o.z),vy=o.vy||0,spd=o.spd||0,C=o.C,roll=Math.abs(o.roll||0);
  const T=tti(o.x,o.y,o.z,o.vx||0,vy,o.vz||0);
  if(T<(spd>150?5:3.6))return say('pull','Pull up. Pull up.',0,1.3,true,'warn');
  if(T<(spd>150?8.5:6.5))return say('terr','Terrain. Terrain.',1,2.2,true,'warn');
  if(h<70&&vy<-3&&o.gear<.5)return say('alt','Altitude. Altitude.',2,2.4,true,'warn');
  if(o.stall||spd<C.vmin*1.08)return say('spd','Speed. Speed.',3,2.2,true,'warn');
  if(roll>1.05&&h<300&&vy<-2)return say('bank','Bank angle. Bank angle.',4,2.6,true,'caut');
  if(spd>C.vmax*.97)return say('ovs','Overspeed. Overspeed.',5,3,true,'caut');
  if(o.gear>.98&&spd>C.vmin*2.4)return say('gear','Gear. Gear.',6,4,true,'caut');
  if(o.fuel!=null&&o.fuel<.15)return say('bingo','Bingo. Bingo.',7,12,true,'caut')}

/* ---------- the airliner ---------- */
const VS=[73,66,63,60,54],FT=3.28084,CALLS=[[1000,'One thousand'],[500,'Five hundred'],[200,'Minimums'],[100,'One hundred'],[50,'Fifty'],[40,'Forty'],[30,'Thirty'],[20,'Twenty'],[10,'Ten']];
function linerTick(pl,dt){const f=pl.f;if(!f||f.crashed||f.ground&&f.spd<5){if(f)f.vws=null;return}const W=f.vws||(f.vws={py:f.y,vs:0,calls:{}});
  const vs=f.vy!=null?f.vy:(f.y-W.py)/Math.max(dt,1e-3);W.py=f.y;W.vs+=(vs-W.vs)*Math.min(1,dt*3);
  const h=agl(f.x,f.y,f.z),hf=h*FT,spd=f.spd||0,bank=Math.abs(f.bank||0),fwd=[Math.cos(f.hdg||0),-Math.sin(f.hdg||0)];
  if(f.ground){W.calls={};return}
  // the radio altimeter callouts, once each on the way down
  if(f.gear&&W.vs<-.5)for(const[ft,txt]of CALLS)if(hf<ft&&(W.hf||9e9)>=ft&&!W.calls[ft]){W.calls[ft]=1;say('c'+ft,txt,8,0,false)}
  if(W.vs>2&&hf>1100)W.calls={};W.hf=hf;
  const stall=spd<(VS[f.flaps|0]||VS[0])*1.03;if(stall){if(!W.shT||performance.now()-W.shT>900){W.shT=performance.now();rattle('shake',.95)}}
  if(spd>170){if(!W.clT||performance.now()-W.clT>1000){W.clT=performance.now();rattle('clack',1)}}
  const T=tti(f.x,f.y,f.z,fwd[0]*spd,W.vs,fwd[1]*spd);
  if(hf<2450&&(T<4.5||W.vs<-Math.max(25,h*.06)))return say('pull','Whoop whoop. Pull up.',0,1.6,false);
  if(hf<2450&&T<8)return say('terr','Terrain. Terrain.',1,2,false);
  if(hf<2450&&W.vs<-Math.max(13,h*.035))return say('sink','Sink rate.',2,2,false);
  if(hf<500&&!f.gear&&W.vs<-1&&spd<95)return say('tlg','Too low. Gear.',3,2.5,false);
  if(hf<245&&f.gear&&!(f.flaps>0)&&W.vs<-1)return say('tlf','Too low. Flaps.',4,2.5,false);
  if(bank>.61)return say('bank','Bank angle. Bank angle.',5,2.2,false)}

const _uv=G.updateVehicles;G.updateVehicles=function(dt){_uv(dt);try{const R=P.ride;
    if(!R||!P.alive){if(cur)hush();return}if(R.type==='jet'&&R.obj)jetTick(R.obj,dt);else if(R.type==='liner'&&R.obj)linerTick(R.obj,dt)}catch(e){}};
})();
