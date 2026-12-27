/* No Man's Land — voice chat with the other players in your war.
   Always on: your microphone is open whenever another player is in your war (the browser asks once to use it). Voices go straight from browser to browser (WebRTC);
   the game's server only passes on the few setup messages that open each link, and keeps nothing.
   You hear a player from where he stands: louder close by, quieter and duller far off, from his side of you. Before radios a
   voice carries only so far; from the Second World War on, a far-off teammate comes through on the radio instead, thin and
   crackly. Someone talking has a bubble with sound bars over his head.
   Works on the game's own site; inside claude.ai the page cannot reach the microphone, so voice chat is off there. */
(function(){
const G=NMLG,P=G.P;
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
const mode=()=>'open';
let mic=null,micAsk=null,micErr=null,talking=false,room=null,told={},hud=null;
const L=new Map();   // peer id -> link {pc, out, audio, src, nodes, q}
const can=()=>!!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);

function ui(){if(hud)return hud;hud=document.createElement('div');hud.style.cssText='position:fixed;left:14px;bottom:12px;z-index:30;font:600 12px/1.4 Inter,system-ui,sans-serif;color:#e8eee2;background:rgba(14,18,14,.62);border:1px solid rgba(160,200,140,.35);padding:6px 10px;border-radius:6px;pointer-events:none;display:none;text-shadow:0 1px 2px #000';document.body.appendChild(hud);return hud}
function show(){const h=ui(),n=[...L.values()].filter(l=>l.pc&&l.pc.connectionState==='connected').length,st=window.NML&&NML.state?NML.state():'';
  if(mode()==='off'||!room||!(st==='play'||st==='pause')||(!n&&!talking)){h.style.display='none';return}
  const vr=G.vr&&G.vr.on&&G.vr.on(),k=vr?'B':keyName();
  h.innerHTML=(micErr?'Mic blocked: allow it in the browser':talking?'<span style="color:#7fe08a">● Mic on</span>':'Mic starting…')+' · '+n+' on voice';h.style.display='block'}
function keyName(){const b=G.set&&G.set.binds&&G.set.binds.talk;return(b||'KeyK').replace(/^Key/,'')}

// the microphone, asked for the first time you talk
function getMic(){if(mic)return Promise.resolve(mic);if(micAsk)return micAsk;if(!can())return Promise.reject(new Error('no webrtc'));
  micAsk=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(s=>{mic=s;micErr=null;mic.getAudioTracks().forEach(t=>t.enabled=false);
    for(const l of L.values())attach(l);return mic}).catch(e=>{micErr=e;micAsk=null;if(!told.mic){told.mic=1;G.banner&&G.banner('Microphone blocked','Allow the microphone for this site in your browser to use voice chat.')}throw e});return micAsk}
function attach(l){if(!mic||!l.pc)return;const tr=mic.getAudioTracks()[0];const t=l.pc.getTransceivers().find(x=>x.receiver&&x.receiver.track&&x.receiver.track.kind==='audio');
  if(t){try{if(t.direction!=='sendrecv')t.direction='sendrecv';t.sender.replaceTrack(tr)}catch(e){}}}
function setTalk(on){talking=on;if(mic)mic.getAudioTracks().forEach(t=>t.enabled=on)}

// one link per other player; the one whose id sorts first makes the offer
function link(id){let l=L.get(id);if(l)return l;const pc=new RTCPeerConnection({iceServers:ICE});l={id,pc,q:[],remoteSet:false};L.set(id,l);
  pc.onicecandidate=e=>{if(e.candidate&&room)room.signal(id,{c:e.candidate.toJSON()})};
  pc.ontrack=e=>hear(l,e.streams[0]||new MediaStream([e.track]));
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')drop(id);show()};
  return l}
async function offer(id){const l=link(id);l.pc.addTransceiver('audio',{direction:'sendrecv'});attach(l);
  const o=await l.pc.createOffer();await l.pc.setLocalDescription(o);room.signal(id,{sdp:l.pc.localDescription.toJSON()})}
async function onSig(from,d){if(!room||!from||!d||mode()==='off')return;try{
  if(d.sdp&&d.sdp.type==='offer'){const l=link(from);await l.pc.setRemoteDescription(d.sdp);l.remoteSet=true;attach(l);const a=await l.pc.createAnswer();await l.pc.setLocalDescription(a);room.signal(from,{sdp:l.pc.localDescription.toJSON()});flush(l)}
  else if(d.sdp&&d.sdp.type==='answer'){const l=L.get(from);if(l&&!l.remoteSet){await l.pc.setRemoteDescription(d.sdp);l.remoteSet=true;flush(l)}}
  else if(d.c){const l=L.get(from)||link(from);if(l.remoteSet)await l.pc.addIceCandidate(d.c);else l.q.push(d.c)}}catch(e){console.warn('voice',e)}}
async function flush(l){for(const c of l.q.splice(0))try{await l.pc.addIceCandidate(c)}catch(e){}}
function drop(id){const l=L.get(id);if(!l)return;L.delete(id);try{l.pc.close()}catch(e){}if(l.audio){l.audio.srcObject=null;l.audio.remove()}if(l.n)try{l.n.src.disconnect()}catch(e){}}

// hearing a player: through the game's own sound, placed where he stands; a radio path for far-off teammates in radio eras
function hear(l,stream){if(l.audio)return;const a=document.createElement('audio');a.autoplay=true;a.playsInline=true;a.srcObject=stream;a.style.display='none';document.body.appendChild(a);l.audio=a;
  const C=window.NMLAU&&NMLAU.ctx;if(!C){a.muted=false;return}
  a.muted=true;a.play&&a.play().catch(()=>{});   // Chrome only feeds a remote stream into Web Audio while an element plays it
  try{const src=C.createMediaStreamSource(stream),near=C.createGain(),lp=C.createBiquadFilter(),pan=C.createStereoPanner(),radio=C.createGain(),bp=C.createBiquadFilter(),hp=C.createBiquadFilter(),sh=C.createWaveShaper();
    lp.type='lowpass';lp.frequency.value=16000;src.connect(lp);lp.connect(pan);pan.connect(near);near.connect(C.destination);
    bp.type='bandpass';bp.frequency.value=1700;bp.Q.value=.9;hp.type='highpass';hp.frequency.value=380;const cu=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cu[i]=Math.tanh(x*2.6)}sh.curve=cu;
    src.connect(hp);hp.connect(bp);bp.connect(sh);sh.connect(radio);radio.connect(C.destination);radio.gain.value=0;l.n={src,near,lp,pan,radio}}catch(e){a.muted=false}}
function place(dt){const R=G.net&&G.net.remotes?G.net.remotes():null;const w=room;if(!w)return;const peers=w.peers();
  for(const l of L.values()){if(!l.n)continue;const r=R&&R.get(l.id),p=peers.find(x=>x.peer===l.id),s=p&&p.presence;
    if(!r){l.n.near.gain.value=.0;l.n.radio.gain.value=0;continue}
    const dx=r.x-P.x,dz=r.z-P.z,d=Math.hypot(dx,dz),yaw=P.yaw||0,fx=-Math.sin(yaw),fz=-Math.cos(yaw),side=(dx*-fz+dz*fx)/(d||1);
    const e=G.war?G.war.era:4,reach=e>=5?45:70,alive=!s||s.al!==0;
    let near=alive?Math.min(1.4,2.6/Math.max(2,d))*1.6:0;if(d>reach)near*=Math.max(0,1-(d-reach)/25);
    const rad=alive&&e>=5&&d>30?Math.min(.75,(d-30)/30):0;
    l.n.near.gain.setTargetAtTime(near*(1-rad*.7),0,.08);l.n.radio.gain.setTargetAtTime(rad*.9,0,.08);l.n.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,side*.85)),0,.05);l.n.lp.frequency.setTargetAtTime(Math.max(1400,16000-d*170),0,.1)}}

// the bubble over a player while he talks
function bubbles(){const R=G.net&&G.net.remotes?G.net.remotes():null;if(!R||!room||!G.talk)return;const peers=room.peers();
  for(const p of peers){if(p.sameTab||!p.presence||!p.presence.vt)continue;const r=R.get(p.peer);if(r&&r.u)G.talk.say(r.u,'voice','Speaking',{force:1,life:.5,keep:1,far:400,icon:'voice'})}}

// the push-to-talk key, or B on the right Quest controller
function pushed(){if(mode()==='open')return true;if(mode()==='off')return false;if(G.keys&&G.keys.KeyK)return true;
  try{if(G.vr&&G.vr.on&&G.vr.on()&&G.vrHands){const s=G.vr.session&&G.vr.session();if(s)for(const src of s.inputSources)if(src.handedness==='right'&&src.gamepad&&src.gamepad.buttons[5]&&src.gamepad.buttons[5].pressed)return true}}catch(e){}return false}

let last=performance.now();
function loop(){requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;try{
  const w=G.net&&G.net.room?G.net.room():null,st=window.NML&&NML.state?NML.state():'',inB=st==='play'||st==='pause'||st==='intro';
  if(w!==room){for(const id of [...L.keys()])drop(id);room=w;if(room&&room.onSignal&&!room._vc){room._vc=1;room.onSignal(onSig)}}
  if(!room||!room.signal||mode()==='off'||!can()){if(L.size)for(const id of [...L.keys()])drop(id);if(talking)setTalk(false);if(!told.where&&room&&!room.signal&&inB&&room.peers().some(p=>!p.sameTab)){told.where=1;G.banner&&G.banner('Voice chat','Voice chat works on the game\'s own site, not inside claude.ai.')}show();return}
  const me=room.me&&room.me(),others=room.peers().filter(p=>!p.sameTab&&p.peer!==me).map(p=>p.peer);
  for(const id of [...L.keys()])if(!others.includes(id))drop(id);
  for(const id of others)if(!L.has(id)&&me&&me<id)offer(id).catch(e=>console.warn('voice',e));
  const want=inB&&pushed()&&others.length>0;if(want&&!mic&&!micErr)getMic().then(()=>setTalk(pushed())).catch(()=>{});if(want!==talking)setTalk(want&&!!mic);
  if(mode()==='open'&&others.length&&!mic&&!micAsk&&!micErr)getMic().catch(()=>{});
  place(dt);bubbles();show()}catch(e){console.error(e)}}
const first=()=>{removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true);if(can()&&!window.claude&&location.protocol!=='file:')getMic().catch(()=>{})};
addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);
requestAnimationFrame(loop);
G.voice={talking:()=>talking,links:L,_sig:onSig,mode};
})();
