/* No Man's Land — synthesized positional audio */
(function(){
const AU={ctx:null,on:false,vol:.8};
let C,master,comp,rev,revIn,NB,lis={x:0,y:0,z:0,yaw:0},amb=[];
// a near blast: hearing muffles and a high ring fades out over several seconds
AU.shock=function(k){if(!C||!AU.lp||k<=0)return;const t=C.currentTime,f=AU.lp.frequency;f.cancelScheduledValues(t);f.setValueAtTime(Math.max(260,f.value*(1-k)),t);f.linearRampToValueAtTime(Math.max(260,900-k*600),t+.05);f.exponentialRampToValueAtTime(20000,t+1.5+k*5);
  const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.value=3800+Math.random()*1400;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05*k,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+2+k*5);o.connect(g);g.connect(comp);o.start(t);o.stop(t+2.2+k*5)};
AU.init=function(){
  if(C){C.resume&&C.resume();return}
  try{C=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  AU.ctx=C;master=C.createGain();master.gain.value=AU.vol;comp=C.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.25;
  AU.lp=C.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=20000;AU.lp.Q.value=.4;AU.ear=C.createBiquadFilter();AU.ear.type='lowpass';AU.ear.frequency.value=20000;AU.ear.Q.value=.3;master.connect(AU.ear);AU.ear.connect(AU.lp);AU.lp.connect(comp);comp.connect(C.destination);
  const len=C.sampleRate*2.6,ir=C.createBuffer(2,len,C.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++){const t=i/C.sampleRate;d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)*(t<.02?t/.02:1)*(t>.08&&t<.11?1.8:1)}}
  rev=C.createConvolver();rev.buffer=ir;revIn=C.createGain();revIn.gain.value=.5;revIn.connect(rev);rev.connect(master);
  NB=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  AU.on=true;
};
AU.setVol=v=>{AU.vol=v;if(master)master.gain.value=v};
AU.listener=(x,y,z,yaw)=>{lis.x=x;lis.y=y;lis.z=z;lis.yaw=yaw};
AU.time=()=>C?C.currentTime:0;
// spatial: returns {d, pan, g, lp, delay}
function sp(x,y,z){
  if(x==null)return{d:0,pan:0,g:1,lp:20000,delay:0};
  const dx=x-lis.x,dz=z-lis.z,d=Math.hypot(dx,dz,(y||0)-lis.y);
  const rx=Math.cos(lis.yaw),rz=-Math.sin(lis.yaw);const pan=d>.1?Math.max(-1,Math.min(1,(dx*rx+dz*rz)/d)):0;
  return{d,pan:pan*.85,g:1/(1+d*.045),lp:Math.max(600,18000*Math.exp(-d/70)),delay:d/343};
}
function chain(s,wet=.35){
  const g=C.createGain(),p=C.createStereoPanner?C.createStereoPanner():null,f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=s.lp;
  g.connect(f);if(p){p.pan.value=s.pan;f.connect(p);p.connect(master)}else f.connect(master);
  const send=C.createGain();send.gain.value=wet*(.4+Math.min(1,s.d/60));f.connect(send);send.connect(revIn);
  return g;
}
function noise(dst,t,dur,type,freq,q,a,att=.001,curve=1){
  const s=C.createBufferSource();s.buffer=NB;s.loop=true;const f=C.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q||.7;const g=C.createGain();
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+att);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  s.connect(f);f.connect(g);g.connect(dst);s.start(t,Math.random()*1.5);s.stop(t+dur+.05);return f;
}
function tone(dst,t,dur,type,f0,f1,a,att=.002){
  const o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+att);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur+.05);
}
const GUN={ // crack hp, body lp, body dur, thump hz, thump amp, overall
  ar:{c:2600,b:2200,bd:.16,th:70,ta:.6,a:.9},semi:{c:2200,b:1800,bd:.24,th:60,ta:.8,a:1},bolt:{c:2000,b:1500,bd:.32,th:55,ta:.9,a:1.05},
  breech:{c:1600,b:1300,bd:.35,th:50,ta:.9,a:1},musket:{c:900,b:900,bd:.6,th:42,ta:1.2,a:1.15},mg:{c:2400,b:1900,bd:.18,th:60,ta:.8,a:.95}
};
AU.gun=function(kind,x,y,z,player,sup){
  if(!AU.on)return;const s=player?sp():sp(x,y,z),P=GUN[kind]||GUN.ar;if(s.g<.02)return;
  // suppressed: the bang becomes a hard cough; the bullet's own supersonic crack and the action's clatter remain
  if(sup){const t=C.currentTime+s.delay,dst=chain(s,player?.3:.4),a=P.a*s.g*.42;noise(dst,t,.06,'lowpass',1400,.7,a*.9,.002);noise(dst,t,.02,'highpass',2600,.5,a*.45);tone(dst,t+.01,.05,'square',190,140,a*.18);if(AU.mech&&player)setTimeout(()=>{try{AU.mech('click')}catch(e){}},25);return}
  const t=C.currentTime+s.delay,dst=chain(s,player?.45:.6),a=P.a*s.g*(player?1:1.2);
  if(s.d<120)noise(dst,t,.035,'highpass',P.c,.5,a*.8);
  noise(dst,t,P.bd*(1+s.d/80),'lowpass',P.b*(s.d>60?.5:1),.6,a*.9,.002);
  tone(dst,t,.18+P.bd*.4,'sine',P.th*2.2,P.th,a*P.ta);
  if(kind==='musket')noise(dst,t+.02,1.1,'lowpass',380,.5,a*.5,.04);
};
AU.flintPan=function(){if(!AU.on)return;const dst=chain(sp(),.2),t=C.currentTime;noise(dst,t,.03,'highpass',4000,.5,.5);noise(dst,t+.01,.12,'bandpass',2500,1,.35,.01)};
AU.whiz=function(pan){if(!AU.on)return;const s={d:0,pan:pan,g:1,lp:16000},dst=chain(s,.1),t=C.currentTime;const f=noise(dst,t,.22,'bandpass',3500,6,.45,.02);f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(900,t+.22)};
AU.rico=function(x,y,z){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.05)return;const dst=chain(s,.25),t=C.currentTime,f0=2600+Math.random()*1800;tone(dst,t,.35+Math.random()*.2,'sine',f0,f0*.42,.22*s.g,.003);noise(dst,t,.05,'highpass',3500,.6,.35*s.g)};
AU.crack=function(pan){if(!AU.on)return;const dst=chain({d:0,pan,g:1,lp:18000},.1),t=C.currentTime;noise(dst,t,.025,'highpass',3000,.5,.6)};
// glass: the sharp crack, the crash of the pane going, then the pieces tinkling down (bigger panes, longer fall)
AU.glass=function(x,y,z,size=1){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.03)return;const dst=chain(s,.3),t=C.currentTime+s.delay;const a=Math.min(1,.5+size*.35)*s.g;
  noise(dst,t,.05,'highpass',3500,1,.9*a);tone(dst,t,.03,'square',2400,1800,.12*a);noise(dst,t+.01,.35+size*.15,'bandpass',4200,1.4,.55*a,.003);noise(dst,t+.01,.22,'bandpass',1800,1,.3*a,.003);
  const n=8+Math.round(size*10);for(let i=0;i<n;i++){const tt=t+.05+Math.random()*(.35+size*.35),f=2600+Math.random()*4800;tone(dst,tt,.05+Math.random()*.08,'sine',f,f*(1+Math.random()*.04),(.05+Math.random()*.08)*a)}};
AU.impact=function(kind,x,y,z){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.05)return;const dst=chain(s,.2),t=C.currentTime+s.delay*.5;
  if(kind==='flesh'){noise(dst,t,.08,'lowpass',600,1,.7*s.g);tone(dst,t,.08,'sine',140,70,.5*s.g)}
  else if(kind==='metal'){[1800,2650,3900].forEach((f,i)=>tone(dst,t,.25-i*.05,'sine',f,f*.98,.18*s.g))}
  else if(kind==='wood'){noise(dst,t,.06,'bandpass',900,2,.5*s.g);tone(dst,t,.07,'triangle',300,180,.25*s.g)}
  else{noise(dst,t,.09,'lowpass',kind==='snow'?2500:1400,.8,.4*s.g)}};
// engine start: a jet's starter whine winds up, the igniters tick and it lights with a deep whump; a piston engine grinds, coughs and catches
AU.engStart=function(jet){if(!AU.on)return;const dst=chain(sp(),.12),t=C.currentTime;
  if(jet){tone(dst,t+.3,6,'sine',170,1350,.1,1.2);tone(dst,t+.3,6,'triangle',340,2700,.03,1.5);noise(dst,t+.5,5.5,'bandpass',900,.6,.08,2);
    for(let i=0;i<10;i++)noise(dst,t+1.6+i*.11,.03,'highpass',4000,1,.12);noise(dst,t+2.8,1.4,'lowpass',160,1,.5,.05);tone(dst,t+2.8,1.2,'sine',55,38,.35,.02);noise(dst,t+3,3.2,'bandpass',2400,.5,.12,1.5)}
  else{for(let i=0;i<6;i++)tone(dst,t+i*.22,.2,'sawtooth',38+i*3,44+i*3,.12,.01);
    for(const k of[1.5,1.9,2.2])noise(dst,t+k,.18,'lowpass',260,1,.55,.005);tone(dst,t+2.5,1.6,'sawtooth',48,92,.18,.05);noise(dst,t+2.5,1.8,'lowpass',700,1,.35,.05)}};
AU.tick=function(head){if(!AU.on)return;const dst=chain(sp(),0),t=C.currentTime;tone(dst,t,.05,'square',head?2600:1900,head?2600:1900,.07);if(head)tone(dst,t+.03,.12,'sine',3400,3200,.08)};
AU.step=function(ter,run){if(!AU.on)return;const dst=chain(sp(),.05),t=C.currentTime;const f=ter==='snow'?3000:ter==='mud'?400:ter==='desert'||ter==='sand'?2200:900;
  noise(dst,t,run?.09:.07,ter==='snow'?'highpass':'lowpass',f,1,run?.22:.13,.005);if(ter==='mud')tone(dst,t,.1,'sine',90,60,.08)};
AU.mech=function(k,x,y,z){if(!AU.on)return;const S=x==null?sp():sp(x,y,z);if(S.g<.06)return;const dst=chain(S,.05),t=C.currentTime+S.delay,gg=x==null?1:S.g;
  if(k==='ping'){tone(dst,t,.5,'sine',3950,3900,.11*gg);tone(dst,t,.35,'sine',5600,5500,.05*gg);noise(dst,t,.04,'bandpass',4000,4,.3*gg);return}
  const f={out:[1200,.06],in:[2200,.05],bolt:[1600,.08],click:[3200,.03],cock:[2600,.05],ram:[700,.12],string:[500,.15],lever:[1900,.06],drop:[420,.09],slap:[900,.05],paper:[3400,.16],pour:[5200,.35],rounds:[2600,.16],flap:[520,.07],latch:[3900,.022]}[k]||[2000,.05];
  noise(dst,t,f[1],'bandpass',f[0],3,.5*gg);tone(dst,t,f[1],'square',f[0]*.5,f[0]*.45,.05*gg)};
AU.twang=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);if(s.g<.03)return;const dst=chain(s,.2),t=C.currentTime+s.delay;
  tone(dst,t,.22,'sawtooth',180,120,.18*s.g);noise(dst,t,.25,'bandpass',900,1.5,.25*s.g,.03)};
AU.arrowWhoosh=function(x,y,z){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.1)return;const dst=chain(s,.1),t=C.currentTime;const f=noise(dst,t,.3,'bandpass',1200,3,.3*s.g,.1);f.frequency.exponentialRampToValueAtTime(500,t+.3)};
AU.swing=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);const dst=chain(s,.1),t=C.currentTime;const f=noise(dst,t,.22,'bandpass',600,2,.45*s.g,.06);f.frequency.exponentialRampToValueAtTime(2000,t+.15)};
AU.clang=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);const dst=chain(s,.4),t=C.currentTime;[620,1350,2440,3610].forEach((f,i)=>tone(dst,t,.6-i*.1,'sine',f,f*.995,.2*s.g/(i+1)))};
AU.boom=function(x,y,z,big=1){if(!AU.on)return;const s=sp(x,y,z);const dst=chain(s,.8),t=C.currentTime+s.delay,a=Math.min(1.6,s.g*1.8*big);
  noise(dst,t,1.6*big,'lowpass',s.d>80?300:900,.7,a,.003);tone(dst,t,.9,'sine',90,30,a*1.1);noise(dst,t+.05,2.8,'lowpass',160,.5,a*.6,.1);if(s.d<40)noise(dst,t,.05,'highpass',2000,.5,a*.6)};
AU.whistle=function(x,y,z,dur){if(!AU.on)return;const s=sp(x,y,z);const dst=chain({...s,g:Math.max(.25,s.g)},.3),t=C.currentTime;const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(1500,t);o.frequency.exponentialRampToValueAtTime(380,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+dur*.6);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur)};
AU.officerWhistle=function(x,y,z){if(!AU.on)return;const s=sp(x,y,z);const dst=chain(s,.5),t=C.currentTime+s.delay;for(let i=0;i<2;i++){const o=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),g=C.createGain();o.type='sine';o.frequency.value=2900;l.frequency.value=38;lg.gain.value=180;l.connect(lg);lg.connect(o.frequency);const ts=t+i*.55,d=i?.9:.35;g.gain.setValueAtTime(0,ts);g.gain.linearRampToValueAtTime(.12*s.g+.03,ts+.02);g.gain.setValueAtTime(.12*s.g+.03,ts+d-.05);g.gain.linearRampToValueAtTime(0,ts+d);o.connect(g);g.connect(dst);o.start(ts);l.start(ts);o.stop(ts+d);l.stop(ts+d)}};
AU.drum=function(x,y,z,roll){if(!AU.on)return;const s=sp(x,y,z);const dst=chain(s,.4),t=C.currentTime+s.delay;const n=roll?6:1;for(let i=0;i<n;i++){noise(dst,t+i*.07,.12,'bandpass',260,1.2,.35*s.g+.04);tone(dst,t+i*.07,.15,'sine',150,90,.3*s.g+.03)}};
AU.horn=function(x,y,z){if(!AU.on)return;const s=sp(x,y,z);const dst=chain(s,.7),t=C.currentTime+s.delay;[110,165,220].forEach(f=>{const o=C.createOscillator(),g=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.97,t);o.frequency.linearRampToValueAtTime(f,t+.3);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07*s.g+.02,t+.3);g.gain.setValueAtTime(.07*s.g+.02,t+1.6);g.gain.linearRampToValueAtTime(0,t+2.2);const lp=C.createBiquadFilter();lp.frequency.value=900;o.connect(lp);lp.connect(g);g.connect(dst);o.start(t);o.stop(t+2.3)})};
AU.shout=function(x,y,z){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.08)return;const dst=chain(s,.6),t=C.currentTime+s.delay;const f0=140+Math.random()*80;const o=C.createOscillator(),g=C.createGain(),bp=C.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.25,t+.25);o.frequency.linearRampToValueAtTime(f0*.9,t+.7);bp.type='bandpass';bp.frequency.value=800;bp.Q.value=1.5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06*s.g,t+.08);g.gain.linearRampToValueAtTime(0,t+.75);o.connect(bp);bp.connect(g);g.connect(dst);o.start(t);o.stop(t+.8)};
AU.hurt=function(){if(!AU.on)return;const dst=chain(sp(),.1),t=C.currentTime;tone(dst,t,.3,'sine',60,40,.6);noise(dst,t,.15,'lowpass',500,1,.5)};
AU.heart=function(){if(!AU.on)return;const dst=chain(sp(),0),t=C.currentTime;tone(dst,t,.12,'sine',55,40,.5);tone(dst,t+.18,.14,'sine',50,38,.4)};
AU.pickup=function(){if(!AU.on)return;const dst=chain(sp(),.1),t=C.currentTime;tone(dst,t,.08,'triangle',700,900,.12);tone(dst,t+.08,.1,'triangle',1000,1200,.1)};
AU.ambient=function(ter,tod,wx,era){
  AU.stopAmbient();if(!AU.on)return;
  const t=C.currentTime,mk=(type,f,q,a,lfo)=>{const s=C.createBufferSource();s.buffer=NB;s.loop=true;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=C.createGain();g.gain.value=a;
    if(lfo){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=lfo;lg.gain.value=a*.6;l.connect(lg);lg.connect(g.gain);l.start();amb.push(l)}
    s.connect(fl);fl.connect(g);g.connect(master);s.start(t,Math.random());amb.push(s)};
  mk('lowpass',ter==='desert'||ter==='moor'||ter==='steppe'||ter==='snow'?520:300,.6,.06,.07);
  if(wx==='rain'){mk('highpass',2500,.3,.05,0);mk('bandpass',1200,.5,.03,.3)}
  if(ter==='jungle'){const o=C.createOscillator(),g=C.createGain(),l=C.createOscillator(),lg=C.createGain();o.frequency.value=4300;l.frequency.value=22;lg.gain.value=.008;g.gain.value=.008;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(master);o.start();l.start();amb.push(o,l)}
};
AU.stopAmbient=function(){amb.forEach(n=>{try{n.stop()}catch(e){}});amb=[]};

/* looping engines: returns {set(x,y,z,throttle,vol), stop()} */
AU.loop=function(kind){if(!AU.on)return null;
  const g=C.createGain();g.gain.value=0;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=900;const p=C.createStereoPanner?C.createStereoPanner():null;
  g.connect(f);if(p){f.connect(p);p.connect(master)}else f.connect(master);const send=C.createGain();send.gain.value=.25;f.connect(send);send.connect(revIn);
  const srcs=[];let base=0,o1=null,o2=null,lfo=null;
  const osc=(type,fr,gv)=>{const o=C.createOscillator();o.type=type;o.frequency.value=fr;const og=C.createGain();og.gain.value=gv;o.connect(og);og.connect(g);o.start();srcs.push(o);return o};
  const nz=(ft,fr,q,gv)=>{const n=C.createBufferSource();n.buffer=NB;n.loop=true;const nf=C.createBiquadFilter();nf.type=ft;nf.frequency.value=fr;nf.Q.value=q;const ng=C.createGain();ng.gain.value=gv;n.connect(nf);nf.connect(ng);ng.connect(g);n.start(0,Math.random()*1.5);srcs.push(n);return ng};
  const am=(ng,fr,depth)=>{lfo=C.createOscillator();lfo.frequency.value=fr;const lg=C.createGain();lg.gain.value=depth;ng.gain.value=depth;lfo.connect(lg);lg.connect(ng.gain);lfo.start();srcs.push(lfo)};
  if(kind==='tank'||kind==='truck'||kind==='jeep'||kind==='plane'){base={tank:34,truck:52,jeep:78,plane:92}[kind];o1=osc('sawtooth',base,.32);o2=osc('square',base*1.5,.1);nz('lowpass',kind==='plane'?900:320,1,.55)}
  if(kind==='drone'){base=190;o1=osc('sawtooth',base,.16);o2=osc('square',base*1.5,.06);nz('bandpass',2200,1,.14)}
  if(kind==='tank')nz('bandpass',1700,5,.16);
  if(kind==='heli'){am(nz('lowpass',380,1,1),10.5,.9);osc('sawtooth',58,.18);nz('highpass',3000,.7,.05)}
  if(kind==='train'){am(nz('bandpass',900,.8,1),2,.9);nz('lowpass',140,1,.4)}
  if(kind==='jet'){nz('bandpass',2600,.5,1);nz('lowpass',260,1,.7)}
  if(kind==='wheels'){am(nz('bandpass',500,2,.6),3,.5)}
  return{set(x,y,z,th=0,vol=1){if(!isFinite(x+y+z+th+vol))return;const s=sp(x,y,z),t=C.currentTime;g.gain.setTargetAtTime(Math.min(1.1,s.g*2.4)*vol*(.55+.45*th),t,.12);f.frequency.setTargetAtTime(Math.min(s.lp,kind==='jet'?9000:2600),t,.12);if(p)p.pan.setTargetAtTime(s.pan,t,.1);
      if(o1){o1.frequency.setTargetAtTime(base*(1+th*.9),t,.25);o2.frequency.setTargetAtTime(base*1.5*(1+th*.9),t,.25)}if(lfo&&kind!=='heli')lfo.frequency.setTargetAtTime(kind==='train'?.8+th*4:1+th*4,t,.3)},
    stop(){const t=C.currentTime;g.gain.setTargetAtTime(0,t,.15);setTimeout(()=>{srcs.forEach(s=>{try{s.stop()}catch(e){}});try{g.disconnect();f.disconnect()}catch(e){}},900)}};
};
AU.hoof=function(x,y,z,hard){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.04)return;const dst=chain(s,.15),t=C.currentTime;noise(dst,t,.07,'lowpass',hard?1400:500,1,.28*s.g*2,.003);tone(dst,t,.08,'sine',110,60,.2*s.g*2)};
AU.neigh=function(x,y,z){if(!AU.on)return;const s=sp(x,y,z);const dst=chain(s,.4),t=C.currentTime;const o=C.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(700,t);o.frequency.linearRampToValueAtTime(950,t+.15);o.frequency.linearRampToValueAtTime(500,t+.9);
  const lf=C.createOscillator();lf.frequency.value=22;const lg=C.createGain();lg.gain.value=60;lf.connect(lg);lg.connect(o.frequency);const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=3;const gg=C.createGain();gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(.18*s.g*2,t+.05);gg.gain.exponentialRampToValueAtTime(.0005,t+1);o.connect(bp);bp.connect(gg);gg.connect(dst);o.start(t);lf.start(t);o.stop(t+1.05);lf.stop(t+1.05)};
AU.cannon=function(x,y,z,big=1){if(!AU.on)return;AU.boom(x,y,z,big);const s=sp(x,y,z);const dst=chain(s,.9),t=C.currentTime+s.delay;noise(dst,t,.35,'lowpass',2500,.7,Math.min(1.4,s.g*2.2*big),.001);tone(dst,t,.5,'sine',70,30,Math.min(1,s.g*1.6*big))};
AU.metal=function(x,y,z){if(!AU.on)return;const s=sp(x,y,z);const dst=chain(s,.3),t=C.currentTime;tone(dst,t,.25,'triangle',1800,1500,.12*Math.min(1,s.g*2));noise(dst,t,.06,'highpass',3000,1,.2*Math.min(1,s.g*2))};
// water: a splash for entering, wading strides and swim strokes
AU.splash=function(x,y,z,k=1){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);if(s.g<.04)return;const dst=chain(s,.25),t=C.currentTime+s.delay,a=Math.min(1,k)*s.g;
  noise(dst,t,.18+.25*k,'bandpass',1500+Math.random()*600,.8,.45*a,.01);noise(dst,t+.03,.35*k+.1,'lowpass',700,.7,.35*a,.03);
  for(let i=0;i<3+k*4;i++)tone(dst,t+.03+Math.random()*.25*k,.05,'sine',900+Math.random()*1500,1800+Math.random()*900,.05*a)};
// a body hitting the ground
AU.thud=function(x,y,z,k=1){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.05)return;const dst=chain(s,.15),t=C.currentTime+s.delay,a=s.g*(.4+.6*k);
  tone(dst,t,.18,'sine',95,45,.55*a);noise(dst,t,.12,'lowpass',420,.8,.5*a,.003);noise(dst,t+.02,.18,'bandpass',1600,1.2,.12*a,.01)};
// a man's last cry: a short voiced, formant-filtered grunt or yell
AU.cry=function(x,y,z,big){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.06)return;const dst=chain(s,.4),t=C.currentTime+s.delay,a=s.g*(big?.55:.4),dur=big?.7:.25+Math.random()*.35;
  const o=C.createOscillator();o.type='sawtooth';const f0=105+Math.random()*60;o.frequency.setValueAtTime(f0*(big?1.5:1.25),t);o.frequency.exponentialRampToValueAtTime(f0*.7,t+dur);
  const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.03);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);
  [[650,6],[1100,8],[2500,10]].forEach(([f,q],i)=>{const b=C.createBiquadFilter();b.type='bandpass';b.frequency.value=f*(.85+Math.random()*.3);b.Q.value=q;const bg=C.createGain();bg.gain.value=[1,.7,.35][i];g.connect(b);b.connect(bg);bg.connect(dst)});
  noise(dst,t,dur*.8,'bandpass',1800,1,a*.25,.02);o.start(t);o.stop(t+dur+.05)};
// a body dragged over dirt
AU.drag=function(x,y,z,k=1){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.05)return;const dst=chain(s,.1),t=C.currentTime;noise(dst,t,.35,'bandpass',700,1.2,.22*s.g*k,.08);noise(dst,t,.3,'lowpass',260,.7,.2*s.g*k,.06)};
// cloth and kit: a rustle (strap, helmet, canopy)
AU.rustle=function(x,y,z,k=1){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);if(s.g<.04)return;const dst=chain(s,.1),t=C.currentTime;noise(dst,t,.25*k+.1,'bandpass',3200,.9,.18*s.g,.05);noise(dst,t+.05,.2*k,'highpass',5000,.6,.08*s.g,.04)};
// a canopy cracking open overhead
AU.canopy=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);const dst=chain(s,.35),t=C.currentTime;noise(dst,t,.5,'bandpass',500,1,.5*s.g,.08);noise(dst,t+.35,.12,'lowpass',900,.8,.9*s.g,.003);tone(dst,t+.35,.25,'sine',70,40,.4*s.g);
  for(let i=0;i<6;i++)noise(dst,t+.5+i*.09,.08,'bandpass',800+Math.random()*500,2,.15*s.g,.01)};
// flares: a pop and a hiss
AU.flare=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);if(s.g<.03)return;const dst=chain(s,.3),t=C.currentTime+s.delay;noise(dst,t,.05,'highpass',1800,.6,.6*s.g);noise(dst,t+.02,1.2,'highpass',4200,.5,.12*s.g,.05)};
// a bomb or store coming off the rack: clunk, then the rush of air as it falls away
AU.release=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);const dst=chain(s,.2),t=C.currentTime;tone(dst,t,.12,'square',220,140,.18*s.g);noise(dst,t,.08,'bandpass',1400,3,.4*s.g);noise(dst,t+.05,.9,'bandpass',900,.8,.15*s.g,.15)};
// an ejection seat: canopy charges, rocket, wind
AU.ejectBang=function(){if(!AU.on)return;const dst=chain(sp(),.4),t=C.currentTime;noise(dst,t,.06,'highpass',1500,.6,1);tone(dst,t,.3,'sine',110,40,.8);noise(dst,t+.12,1,'lowpass',1600,.6,.9,.02);noise(dst,t+.4,2.2,'bandpass',600,.5,.5,.3)};
// boots and hands on ladder rungs
AU.rung=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);if(s.g<.05)return;const dst=chain(s,.15),t=C.currentTime+s.delay;tone(dst,t,.12,'triangle',780+Math.random()*120,700,.12*s.g);noise(dst,t,.04,'bandpass',2500,2,.2*s.g)};
// blades: the whip of a cut or thrust, and a knife spun in the hand
AU.slash=function(x,y,z,heavy){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);const dst=chain(s,.12),t=C.currentTime;const f=noise(dst,t,heavy?.3:.2,'bandpass',heavy?900:1600,2.5,.5*s.g,.05);f.frequency.exponentialRampToValueAtTime(heavy?350:600,t+(heavy?.28:.18))};
AU.stab=function(x,y,z){if(!AU.on)return;const s=x==null?sp():sp(x,y,z);const dst=chain(s,.1),t=C.currentTime;const f=noise(dst,t,.12,'bandpass',2200,3,.38*s.g,.02);f.frequency.exponentialRampToValueAtTime(900,t+.11)};
AU.flip=function(){if(!AU.on)return;const dst=chain(sp(),.05),t=C.currentTime;noise(dst,t,.12,'bandpass',3800,4,.14,.03);tone(dst,t+.11,.04,'square',2400,2300,.05);noise(dst,t+.11,.04,'highpass',3000,.8,.12)};
AU.draw=function(){if(!AU.on)return;const dst=chain(sp(),.1),t=C.currentTime;const f=noise(dst,t,.4,'bandpass',4200,6,.16,.08);f.frequency.exponentialRampToValueAtTime(6500,t+.38);tone(dst,t+.38,.3,'sine',3300,3280,.04)};
// wind: rushing air while falling or riding open cockpits, as a loop with a set(speed) control
AU.wind=function(){if(!AU.on)return null;const n=C.createBufferSource();n.buffer=NB;n.loop=true;const f=C.createBiquadFilter();f.type='bandpass';f.Q.value=.6;f.frequency.value=600;const g=C.createGain();g.gain.value=0;
  n.connect(f);f.connect(g);g.connect(master);n.start();return{set(v){const t=C.currentTime,k=Math.min(1,v/70);g.gain.setTargetAtTime(k*.35,t,.2);f.frequency.setTargetAtTime(300+k*1400,t,.2)},stop(){const t=C.currentTime;g.gain.setTargetAtTime(0,t,.2);setTimeout(()=>{try{n.stop()}catch(e){}},900)}}};
// a soldier's tread nearby
AU.foot=function(x,y,z,ter){if(!AU.on)return;const s=sp(x,y,z);if(s.g<.12)return;const dst=chain(s,.1),t=C.currentTime;noise(dst,t,.06,'lowpass',ter==='snow'?2600:ter==='desert'?2000:800,1,.16*s.g,.004)};
window.NMLAU=AU;
})();
