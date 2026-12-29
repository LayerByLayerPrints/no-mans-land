/* No Man's Land — flow, menu, HUD, input, loop */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,{WARS,ERAS,WEAPONS,MELEE,TER,TOD,TACTIC}=NMLDATA,V3=THREE.Vector3,P=G.P;
const $=id=>document.getElementById(id),rand=G.rand,clamp=G.clamp;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=y=>y<0?(-y)+' BC':y<1000?y+' AD':''+y;
const span=w=>w.ongoing?fmt(w.s)+' – present':w.s===w.e?fmt(w.s):w.s<0&&w.e<0?(-w.s)+'–'+(-w.e)+' BC':fmt(w.s)+' – '+fmt(w.e);
const TACN={phalanx:'Phalanx battle',legion:'Legion assault',shieldwall:'Shield wall',horde:'Horse-archer raid',knights:'Archers and men-at-arms',volley:'Line infantry volleys',skirmish:'Skirmish lines',trench:'Trench assault',maneuver:'Fire and movement',guerrilla:'Ambush'};
const NEARBY=[w=>'Two scorpion bolt throwers and a pair of horses',w=>'Two springalds and a pair of horses',w=>'Two field cannon and a pair of horses',w=>'A Gatling gun, a field gun and horses',w=>w.tac==='trench'?'A machine gun on the fire step and a field gun behind the trench':'A machine gun and a field gun',w=>w.tac==='guerrilla'?'Two heavy machine guns and a jeep':'A machine gun, an anti-tank gun, a jeep and a tank',w=>w.tac==='guerrilla'?'Two heavy machine guns and a jeep':'A machine gun, an anti-tank gun, a jeep and a tank'];
const TODN={noon:'Midday',dawn:'Dawn',dusk:'Dusk',overcast:'Overcast',haze:'Hazy heat',mist:'Morning mist'};

/* ---------------- settings ---------------- */
const DEF={cam:'real',q:'medium',diff:'regular',sens:1,adsSens:.8,fov:75,vol:.8,inv:false,adsHold:true,bob:1,notes:true,look:'auto',dronesAll:false,binds:{}};
// rebindable controls: each action has a default key; a rebind maps the new physical key onto the default so every system keeps working
const ACTS=[['Movement',[['fwd','Move forward','KeyW'],['back','Move back','KeyS'],['left','Strafe left','KeyA'],['right','Strafe right','KeyD'],['sprint','Sprint / hold breath when aiming','ShiftLeft'],['jump','Jump / climb / vault / horse leap','Space'],['crouch','Crouch (hold to go prone)','KeyC'],['prone','Go prone (extra key, unset)','KeyZ',''],['leanL','Lean left','KeyQ'],['leanR','Lean right / interact / eject','KeyE']]],
  ['Combat',[['reload','Reload','KeyR'],['fmode','Fire mode (single / burst / auto)','Tab','KeyB'],['nade','Grenade','KeyG'],['melee','Melee / bayonet','KeyT','KeyV'],['scope','Aim / scope (toggle)','KeyF'],['laser','Laser / weapon light on-off','KeyL'],['order','Order your men (with rank)','KeyY'],['w1','Primary weapon','Digit1'],['w2','Pistol (3: blade)','Digit2'],['bandage','Bandage a wound','KeyX'],['strike','Call air strike','KeyB','KeyM'],['drone','Drones (modern wars)','KeyN']]],
  ['Aircraft',[['gear','Landing gear','KeyG'],['missile','Missile / rockets','KeyF'],['flare','Flares','KeyX'],['lockm','Air / ground targets','KeyT','KeyV']]],
  ['Interface',[['help','Show controls','KeyH']]]];
const KEYN=c=>({Space:'Space',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',AltRight:'Right Alt',Tab:'Tab',CapsLock:'Caps Lock',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\'}[c]||c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Num ').replace(/^Arrow/,''));
const physOf=(def,ph)=>ph===undefined?def:ph;
let KMAP={};function buildKmap(){KMAP={};const used={};for(const[,L]of ACTS)for(const[id,,def,ph]of L){const k=G.set.binds[id]||physOf(def,ph);if(k)(used[k]=used[k]||[]).push(def);}
  for(const k in used)KMAP[k]=[...new Set(used[k])];for(const[,L]of ACTS)for(const[id,,def,ph]of L){const k=G.set.binds[id]||physOf(def,ph);if(k!==def&&!KMAP[def])KMAP[def]=[]}
  // Tab only ever doubled the fire-mode key; V is still the airliner's view key as well as melee
  if(!used.Tab)KMAP.Tab=[];if(KMAP.KeyV&&!KMAP.KeyV.includes('KeyV'))KMAP.KeyV.push('KeyV')}
const mapKey=c=>KMAP[c]||[c];
G.set=Object.assign({},DEF);try{Object.assign(G.set,JSON.parse(localStorage.getItem('nml-settings')||'{}'))}catch(e){}if(!G.set.camV){G.set.camV=1;if(G.set.cam==='bodycam')G.set.cam='real'}
const saveSet=()=>{try{localStorage.setItem('nml-settings',JSON.stringify(G.set))}catch(e){}buildKmap()};buildKmap();
const DIFF={recruit:{spread:1.7,dmg:.55},regular:{spread:1,dmg:1},veteran:{spread:.72,dmg:1.35},realistic:{spread:.62,dmg:2.6,hard:1,regen:.25}};
const applySet=()=>{G.diff=DIFF[G.set.diff]||DIFF.regular;document.body.classList.toggle('hard',!!G.diff.hard);AU.setVol(G.set.vol);G.resize&&G.R&&G.resize()};

/* ---------------- boot ---------------- */
let state='boot',cur=null,menuT=0;G.time=0;G.timeScale=1;G.stats={};
const load=(t,p)=>{tipStart();$('ld').style.display='grid';$('ldt').textContent=t;$('ldb').style.width=Math.round(p*100)+'%'};
const loaded=()=>{$('ld').style.display='none';tipStop()};
// while it loads: a line of history, changed every few seconds
const TIPS=['At Cannae in 216 BC Hannibal let his centre give way, then closed both wings round the Roman army.','A musket ball was accurate to perhaps 80 metres; that is why lines of men fired volleys at close range.','In 1916 a British soldier spent, on average, only a few days a month in the front-line trench; the rest was reserve and rest.','Stand-to at dawn and dusk: the hours an attack was most likely, so every man in the trench was on the fire-step.','The Roman legionary marched about 30 km a day carrying some 30 kg, and built a fortified camp each night.','Most wounds in the First World War were caused by artillery, not by bullets or bayonets.','A tourniquet on a limb wound saves more lives on the modern battlefield than almost anything else.','Medieval armies spent far more time besieging castles than fighting battles in the open field.','The M1 Garand\'s clip made a distinct "ping" when the last round was fired.','The first drones used in war to drop explosives were cheap quadcopters bought for filming.'];
let tipI=Math.floor(Math.random()*TIPS.length),tipH=null;function tipShow(){const e=$('ldtip');if(!e)return;e.style.opacity=0;setTimeout(()=>{e.textContent=TIPS[tipI++%TIPS.length];e.style.opacity=.85},350)}
function tipStart(){if(tipH)return;tipShow();tipH=setInterval(tipShow,5200)}function tipStop(){if(tipH){clearInterval(tipH);tipH=null}}

async function boot(){
  const t0=performance.now();applySet();load('Preparing textures',.1);await new Promise(r=>setTimeout(r,30));
  G.initRenderer($('game'));A.makeTextures();G.initFX();
  load('Building the first battlefield',.4);
  const bd=['World War I','Napoleonic Wars','Hundred Years\' War','World War II','American Civil War','Vietnam War','Punic Wars'];
  const w=WARS.find(x=>x.n===pick(bd))||WARS[0];await backdrop(w);
  {const w=1700-(performance.now()-t0);if(w>0)await new Promise(r=>setTimeout(r,w))}
  loaded();state='menu';
  // the splash gives way; the title waits for you (a click also lets the browser start the sound)
  const sp=$('splash');if(sp){sp.classList.add('out');setTimeout(()=>sp.remove(),800)}
  const ti=$('title');if(ti&&!G.skipTitle){const D=G.device||{};const td=$('tdev');if(td)td.textContent=D.quest?'Meta Quest detected: the game is set up for the headset. Pick a battle, then press Enter VR.':D.mobile?'This game needs a keyboard and mouse, or a VR headset.':'';
    ti.classList.add('on');const go=()=>{if(!ti.classList.contains('on'))return;ti.classList.remove('on');removeEventListener('keydown',kk,true);try{AU.init()}catch(e){}$('menu').classList.add('on')};const kk=e=>{e.preventDefault();go()};$('tgo').onclick=go;addEventListener('keydown',kk,true)}
  else $('menu').classList.add('on');
  initMenu();requestAnimationFrame(loop);
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
let menuWar=null;
async function backdrop(w){menuWar=w;G.clearVehicles&&G.clearVehicles();await G.build(w,s=>load(s,.6),true);G.clearUnits();G.squads=[];G.battle={};
  P.alive=false;P.x=0;P.z=40;P.y=G.H(0,40);
  const t=G.L().trenches[0];const n=w.tac==='trench'?7:w.tac==='volley'?10:6;
  for(let i=0;i<n;i++){const x=-14+i*4+rand(-1,1),z=t?G.trenchZ(t,x)-.75:36+rand(-2,2);const u=G.spawn(0,w.tac==='phalanx'?'spear':w.tac==='volley'&&i===0?'officer':w.era<=1?(i%2?'archer':'melee'):'rifle',x,z,{style:'hold'});u.st=Math.random()<.4?1:0;u.ai.kneel=u.st===1}
  if(G.vm)G.vm.visible=false}

/* ---------------- menu ---------------- */
const SEG=[[-2700,0],[-1300,.09],[-500,.17],[0,.24],[500,.32],[1000,.41],[1500,.51],[1700,.61],[1800,.71],[1900,.83],[2000,.96],[2026,1]];
const y2t=y=>{for(let i=1;i<SEG.length;i++){const[a,ta]=SEG[i-1],[b,tb]=SEG[i];if(y<=b)return ta+(Math.max(y,a)-a)/(b-a)*(tb-ta)}return 1};
const t2y=t=>{for(let i=1;i<SEG.length;i++){const[a,ta]=SEG[i-1],[b,tb]=SEG[i];if(t<=tb)return Math.round(a+(t-ta)/(tb-ta)*(b-a))}return 2026};
const ERAB=[[-2700,500,'Ancient'],[500,1500,'Medieval'],[1500,1850,'Gunpowder'],[1850,1914,'Rifles'],[1914,1950,'World wars'],[1950,2026,'Modern']];
let year=1916;
function initMenu(){
  const lanes=[];WARS.forEach((w,i)=>{w.i=i;w.a=y2t(w.s);w.b=Math.max(y2t(w.e),w.a+.007);let l=lanes.findIndex(e=>e<w.a-.002);if(l<0){l=lanes.length;lanes.push(0)}lanes[l]=w.b;w.l=l});
  $('track').style.height=(lanes.length*9+4)+'px';
  $('track').innerHTML=WARS.map(w=>`<button class="w" data-i="${w.i}" title="${esc(w.n)} · ${esc(span(w))}" aria-label="${esc(w.n)}, ${esc(span(w))}" style="left:${w.a*100}%;width:${(w.b-w.a)*100}%;top:${w.l*9+2}px"></button>`).join('');
  $('eras').innerHTML=ERAB.map(([a,b,n])=>`<span style="left:${y2t(a)*100}%;width:${(y2t(b)-y2t(a))*100}%">${n}</span>`).join('');
  $('ticks').innerHTML=[-2500,1,500,1000,1500,1700,1800,1900,2000].map(y=>`<span style="left:${y2t(y)*100}%">${y<0?(-y)+' BC':y===1?'1 AD':y}</span>`).join('');
  $('chips').innerHTML=['2450 BC','1457 BC','480 BC','216 BC','1066','1415','1776','1815','1863','1916','1944','1968','2003','2024'].map(c=>`<button type="button" data-q="${c}">${c}</button>`).join('');
  $('count').textContent=WARS.length;
  $('sf').addEventListener('submit',e=>{e.preventDefault();search($('q').value)});
  $('chips').addEventListener('click',e=>{const q=e.target.dataset.q;if(q){$('q').value=q;search(q)}});
  $('cards').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)return chooseDiv(+b.dataset.go);const s=e.target.closest('[data-st]');if(s)LN.study(+s.dataset.st)});$('jnb').onclick=()=>LN.journal();
  const tl=$('tl');let drag=false;const at=e=>{const r=$('track').getBoundingClientRect();return clamp((e.clientX-r.left)/r.width,0,1)};
  tl.addEventListener('pointerdown',e=>{const wb=e.target.closest('.w');if(wb){const w=WARS[+wb.dataset.i];year=w.s;$('q').value=fmt(w.s);show(w.s,[w],w.n,`${span(w)} · ${w.p}`);return}drag=true;tl.setPointerCapture(e.pointerId);scrub(at(e))});
  tl.addEventListener('pointermove',e=>{if(drag)scrub(at(e))});tl.addEventListener('pointerup',()=>drag=false);
  tl.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const step=e.shiftKey?50:year<0?25:year<1500?10:1;year=clamp(year+(e.key==='ArrowRight'?step:-step),-2700,2026);$('q').value=fmt(year);searchYear(year)}});
  $('setb').onclick=()=>settings('menu');
  $('q').value='1916';searchYear(1916);
}
function scrub(t){year=t2y(t)||1;$('q').value=fmt(year);searchYear(year)}
function parseYear(s){const m=s.trim().toLowerCase().replace(/,/g,'').match(/^(-?\d{1,4})\s*(bc|bce|b\.c\.|ad|ce)?$/);if(!m)return null;let y=+m[1];if(m[2]&&m[2][0]==='b')y=-Math.abs(y);return y||1}
function card(w){const E=ERAS[w.era],T=TER[w.t];return `<article class="card"><div class="ct"><span class="yrs">${esc(span(w))}</span><span class="era">${esc(TACN[w.tac])}</span></div>
  <h3>${esc(w.n)}</h3><p>${esc(w.d)}</p><dl><dt>Where</dt><dd>${esc(w.p)}</dd><dt>Divisions</dt><dd>${esc([...new Set(G.divisionsFor(w).map(d=>d.b))].join(' · '))}</dd><dt>Conditions</dt><dd>${esc(TODN[w.tod])}${w.wx?', '+(w.wx==='dust'?'blowing dust':w.wx):''} · ${esc(T.n.toLowerCase())}</dd></dl>
  <div class="acts"><button data-go="${w.i}">Choose division</button><button class="ghost" data-st="${w.i}">Study this war</button></div></article>`}
function show(y,list,title,sub){
  if(y!=null){const t=y2t(y);$('cursor').style.display='block';$('cursor').style.left=(t*100)+'%';$('cursor').querySelector('b').textContent=fmt(y)}else $('cursor').style.display='none';
  const on=new Set(list.map(w=>w.i));document.querySelectorAll('#track .w').forEach(b=>b.classList.toggle('on',on.has(+b.dataset.i)));
  $('rh').textContent=title;$('rs').textContent=sub;$('cards').innerHTML=list.map(card).join('')}
function searchYear(y){const hit=WARS.filter(w=>w.s<=y&&y<=w.e);
  if(hit.length)return show(y,hit,`${hit.length} war${hit.length>1?'s':''} in ${fmt(y)}`,'Choose one to deploy into.');
  const near=[...WARS].sort((a,b)=>Math.min(Math.abs(a.s-y),Math.abs(a.e-y))-Math.min(Math.abs(b.s-y),Math.abs(b.e-y))).slice(0,3);
  show(y,near,`No war on record for ${fmt(y)}`,'These are the closest in time.')}
function search(s){const y=parseYear(s);if(y!=null){year=clamp(y,-2700,2026);return searchYear(year)}
  const q=s.trim().toLowerCase();if(!q)return;const hit=WARS.filter(w=>(w.n+' '+w.d+' '+w.p).toLowerCase().includes(q));
  show(null,hit,hit.length?`${hit.length} result${hit.length>1?'s':''} for “${s.trim()}”`:`Nothing matches “${s.trim()}”`,hit.length?'Choose one to deploy into.':'Try a year, like 1415 or 300 BC.')}

/* ---------------- settings panel ---------------- */
function settings(from){
  const s=G.set;overlay(`<h2>Settings</h2><div class="form">
  <label>Camera look<select id="scm"><option value="real">Realistic: natural colour</option><option value="bodycam">Body camera: wide lens, sensor noise, timestamp</option><option value="standard">Plain</option></select></label>
  <label>Graphics quality<select id="sq"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="ultra">Ultra (sharpest shadows, densest grass)</option></select></label>
  <label>Difficulty<select id="sd"><option value="recruit">Recruit</option><option value="regular">Regular</option><option value="veteran">Veteran</option><option value="realistic">Realistic (no crosshair, a few hits kill)</option></select></label>
  <label>Mouse sensitivity <output id="osn">${s.sens.toFixed(2)}</output><input type="range" id="ssn" min=".3" max="2.5" step=".05" value="${s.sens}"></label>
  <label>Field of view <output id="ofv">${s.fov}°</output><input type="range" id="sfv" min="60" max="100" step="1" value="${s.fov}"></label>
  <label>Volume <output id="ovl">${Math.round(s.vol*100)}%</output><input type="range" id="svl" min="0" max="1" step=".05" value="${s.vol}"></label>
  <label>Aiming sensitivity <output id="oas">${s.adsSens.toFixed(2)}</output><input type="range" id="sas" min=".3" max="1.5" step=".05" value="${s.adsSens}"></label>
  <label>Head bob <output id="obb">${Math.round(s.bob*100)}%</output><input type="range" id="sbb" min="0" max="1" step=".05" value="${s.bob}"></label>
  <label>Getting into vehicles <select id="sen"><option value="hop">Hop in</option><option value="teleport">Teleport in</option></select></label>
  <label>The door once you're in <select id="sdc"><option value="manual">Leave it open: I close it myself</option><option value="auto">Close it behind me</option></select></label>
  <label>VR turning <select id="svt"><option value="body">Turn your body (stick doesn't turn)</option><option value="smooth">Stick: smooth</option><option value="snap">Stick: in steps (30°)</option></select></label>
  <label>Character look <select id="slk"><option value="real">Realistic</option><option value="sheet">Rounded (the turnaround sheet)</option><option value="cube">Blocky (cubes)</option></select></label>
  <label class="chk"><input type="checkbox" id="siv" ${s.inv?'checked':''}> Invert mouse Y</label>
  <label class="chk"><input type="checkbox" id="sah" ${s.adsHold?'checked':''}> Hold right mouse to aim (off: click to toggle)</label>
  <label class="chk"><input type="checkbox" id="snt" ${s.notes!==false?'checked':''}> Show field notes: short history in the lulls of a battle</label>
  <label class="chk"><input type="checkbox" id="sdr" ${s.dronesAll?'checked':''}> Allow drones in every modern war, even where they were not really used</label></div>
  <p class="note">Graphics quality and character look change on the next battlefield you load.</p>
  <div class="row"><button id="sok">Done</button><button class="ghost" id="skb">Controls and key bindings</button></div>`);
  $('sdr').onchange=e=>{s.dronesAll=e.target.checked;saveSet()};if($('sen')){$('sen').value=s.enterMode==='teleport'?'teleport':'hop';$('sen').onchange=e=>{s.enterMode=e.target.value;saveSet()}}if($('sdc')){$('sdc').value=s.doorClose==='auto'?'auto':'manual';$('sdc').onchange=e=>{s.doorClose=e.target.value;saveSet()}}if($('svt')){$('svt').value=s.vrTurn==='body'||s.vrTurn==='smooth'?s.vrTurn:'snap';$('svt').onchange=e=>{s.vrTurn=e.target.value;saveSet()}}if($('slk')){$('slk').value=s.look==='sheet'||s.look==='cube'?s.look:'real';$('slk').onchange=e=>{s.look=e.target.value;saveSet()}}$('snt').onchange=e=>{s.notes=e.target.checked;saveSet()};$('sq').value=s.q;$('scm').value=s.cam||'real';$('scm').onchange=e=>{s.cam=e.target.value;saveSet()};$('sd').value=s.diff;$('sas').oninput=e=>{s.adsSens=+e.target.value;$('oas').textContent=s.adsSens.toFixed(2)};$('sbb').oninput=e=>{s.bob=+e.target.value;$('obb').textContent=Math.round(s.bob*100)+'%'};
  $('skb').onclick=()=>{s.q=$('sq').value;s.diff=$('sd').value;s.inv=$('siv').checked;s.adsHold=$('sah').checked;saveSet();controls(from)};
  $('ssn').oninput=e=>{s.sens=+e.target.value;$('osn').textContent=s.sens.toFixed(2)};$('sfv').oninput=e=>{s.fov=+e.target.value;$('ofv').textContent=s.fov+'°'};
  $('svl').oninput=e=>{s.vol=+e.target.value;$('ovl').textContent=Math.round(s.vol*100)+'%';AU.setVol(s.vol)};
  $('sok').onclick=()=>{s.q=$('sq').value;s.diff=$('sd').value;s.inv=$('siv').checked;s.adsHold=$('sah').checked;saveSet();applySet();if(from==='pause')pauseMenu();else hideOv()};
}
let rebinding=null;
function controls(from){const b=G.set.binds;const row=([id,n,def,ph])=>`<div class="kb"><span>${esc(n)}</span><button type="button" class="key${b[id]?' mod':''}" data-id="${id}">${esc((b[id]||physOf(def,ph))?KEYN(b[id]||physOf(def,ph)):'—')}</button></div>`;
  overlay(`<h2>Controls</h2><p class="note">Click a key, then press the new one. Esc cancels. Mouse: left fires, right aims, wheel swaps weapons.</p>
  <div class="kbs">${ACTS.map(([g,L])=>`<section><h4>${esc(g)}</h4>${L.map(row).join('')}</section>`).join('')}</div>
  <div class="row"><button id="kok">Done</button><button class="ghost" id="krs">Reset to defaults</button></div>`);$('ovp').classList.add('wide');
  $('ovp').querySelector('.kbs').onclick=e=>{const k=e.target.closest('[data-id]');if(!k)return;document.querySelectorAll('.key.wait').forEach(x=>x.classList.remove('wait'));k.classList.add('wait');k.textContent='Press a key…';rebinding={id:k.dataset.id,from}};
  $('krs').onclick=()=>{G.set.binds={};saveSet();controls(from)};$('kok').onclick=()=>{rebinding=null;$('ovp').classList.remove('wide');if(from==='pause')pauseMenu();else settings(from)}}
G.keyName=id=>{for(const[,L]of ACTS)for(const[i,,def,ph]of L)if(i===id){const k=G.set.binds[id]||physOf(def,ph);return k?KEYN(k):'—'}return id};
G.physKey=(id,d)=>{for(const[,L]of ACTS)for(const[i,,def,ph]of L)if(i===id)return G.set.binds[id]||physOf(def,ph);return G.set.binds[id]||d};
function helpCard(){const el=$('khelp');if(el){el.remove();return}const d=document.createElement('div');d.id='khelp';const k=G.keyName;
  d.innerHTML=`<b>Controls</b><span>${k('fwd')}${k('left')}${k('back')}${k('right')}</span>move<span>${k('sprint')}</span>sprint · hold breath<span>${k('jump')}</span>jump · vault · horse leap<span>${k('crouch')}</span>crouch · hold: prone<span>${k('leanL')} / ${k('leanR')}</span>lean<span>${k('reload')}</span>reload<span>${k('fmode')}</span>fire mode<span>${k('nade')}</span>grenade<span>${k('melee')}</span>melee<span>${k('scope')}</span>aim · scope<span>${k('laser')}</span>laser · light<span>${k('w1')} / ${k('w2')}</span>weapons<span>${k('leanR')}</span>use · board<span>${k('strike')}</span>air strike<span>${k('drone')}</span>drones<span>${k('help')}</span>hide`;document.body.appendChild(d)}
function overlay(h){$('ovp').innerHTML=h;$('ov').style.display='grid'}
function hideOv(){$('ov').style.display='none'}

const LN=window.NMLLEARN;
/* ---------------- deploy and battle flow ---------------- */
let wavePause=0,introT=0,picks=[],battleSel=-1,lastWarSel=-1,LIFE=null;
/* real battles: pick one (or the chosen one), and the operation your arm of service carried out there */
const BATS=window.NMLBAT||{};const battlesOf=w=>BATS[w.n]||[];
const ROLEFB={snp:['inf'],mg:['inf'],lt:['inf'],sharp:['snp','inf'],mech:['arm','inf'],tank:['arm'],arm:['tank'],door:['air','para'],aa:['art'],mar:['inf'],para:['inf'],char:['cav'],arch:['inf']};
function opFor(b,id){const o=b.o||{};if(o[id])return o[id];for(const r of ROLEFB[id]||[])if(o[r])return o[r];return o._||b.n+'|Hold the line through three waves.'}
/* was it fought by the sea? if not, there is no island: the field is open country all the way to the horizon */
const COASTRE=/beach|landing|landed|shore|coast|cove|\bbay\b|strait|\bsea\b|island|harbou?r|\bport\b|naval|fleet|\boff\b|gulf|channel|estuary|fjord|amphibious|atoll|lagoon|sound\b/;
function coastal(b){const t=(b.n+' '+b.p+' '+b.d).toLowerCase(),g=b.g||(window.NMLGEO||{})[b.n]||'';return /(^|\|)\s*sea\b/.test(g)||!!(b.o&&(b.o.navy||b.o.mar))||(COASTRE.test(t)&&!/landing zone/.test(t))}
const seaDiv=d=>!!d&&(d.sea||['boat','ship','beach','cox'].includes(d.start)||['navy','bb','cox','ship'].includes(d.id));
function battleWar(i,pickK){const w=WARS[i],BL=battlesOf(w);if(!BL.length)return w;
  let k=pickK!=null&&pickK>=0&&pickK<BL.length?pickK:-1;if(k<0){const pool=BL.map((b,j)=>j).filter(j=>!seaDiv(G.div)||coastal(BL[j]));const from=pool.length?pool:BL.map((b,j)=>j);k=from[Math.floor(Math.random()*from.length)]}const b=BL[k];
  const op=opFor(b,G.div&&G.div.id||'inf').split('|');
  let geo=b.g||(window.NMLGEO||{})[b.n]||autoGeo(b,op.join(' '));if(window.NMLLAND){try{const sc=NMLLAND.scenery(b,geo,w.t);if(sc)geo=geo?geo+'|'+sc:sc}catch(e){console.error(e)}}const ps=(window.NMLPOS||{})[b.n];if(ps)geo+='|'+posGeo(geo,ps);else if(!/\bpos\b/.test(geo))geo+=autoPos(geo,op.join(' '));
  if(G.div&&G.div._o)G.div=G.div._o;const inland=!coastal(b)&&!seaDiv(G.div);if(inland&&G.div&&G.div.intro==='carrier')G.div=Object.assign({},G.div,{tr:'From a real airfield behind the lines: walk out, climb in, start up and take off',_o:G.div});
  const bw=Object.assign({},w,{geo,inland,base:w,bi:k,battle:b,bn:b.n,by:b.y,p:b.p,d:b.d,t:b.t||w.t,tod:b.tod||w.tod,wx:b.wx===undefined?w.wx:b.wx,tac:b.tac||w.tac,opn:op[0],opo:op[1]||'Hold the line through three waves.'});return window.NMLCHRON?NMLCHRON.apply(bw):bw}
/* the named places of a battle: 'hill1:Little Round Top|ridge1:Cemetery Ridge|x,z:Name' resolved against the battle's ground */
function geoFeat(geo,ref){const m=/^([a-z]+)(\d*)$/.exec(ref);if(!m)return null;let n=+(m[2]||1);for(const part of geo.split('|')){const t=part.trim().split(/\s+/),k=t[0],v=t.slice(1).map(Number);if(k!==m[1]&&!(m[1]==='river'&&k==='riverx'))continue;if(--n>0)continue;
    if(k==='ridge'||k==='steep')return[0,v[0]];if(k==='hill'||k==='town'||k==='woods'||k==='lake'||k==='marsh')return[v[0],v[1]];if(k==='wall'||k==='palisade')return[0,v[0]];
    if(k==='river'){const f=t[3]==='bridge'||t[3]==='ford'?+t[4]:0;return[f,v[0]]}if(k==='riverx'){const f=t[3]==='bridge'||t[3]==='ford'?+t[4]:-40;return[v[0],f]}if(k==='pass')return[0,-30];if(k==='mtn')return[v[0]*(v[1]+30),-30]}return null}
function posGeo(geo,ps){return ps.split('|').map(e=>{const i=e.indexOf(':'),ref=e.slice(0,i).trim(),name=e.slice(i+1).trim().replace(/\s+/g,'_');let xy=/^-?\d/.test(ref)?ref.split(',').map(Number):geoFeat(geo,ref);return xy?`pos ${xy[0]} ${xy[1]} ${name}`:''}).filter(Boolean).join('|')}
function autoPos(geo,op){const o=[];const take=/\b(take|storm|assault|capture|clear|seize|break)\b/i.test(op);
  for(const[ref,nm]of[['bridge','The bridge'],['ford','The ford'],['town1','The town'],['hill1','The hill'],['ridge1','The ridge'],['wall1','The walls'],['woods1','The wood']]){let xy=null;
    if(ref==='bridge'||ref==='ford'){const m=new RegExp('river[x]?\\s+(-?[\\d.]+)\\s+[\\d.]+\\s+'+ref+'\\s+(-?[\\d.]+)').exec(geo);if(m)xy=/riverx/.test(m[0])?[+m[1],+m[2]]:[+m[2],+m[1]]}else xy=geoFeat(geo,ref);
    if(xy&&o.length<3)o.push(`pos ${xy[0]} ${xy[1]} ${nm.replace(/ /g,'_')}`)}
  if(!o.length)o.push(take?'pos 0 -70 Enemy_position':'pos 0 36 Your_line');return'|'+o.join('|')}
/* ground for battles without a hand-written layout, read from what the battle was: rivers, heights, passes, woods, towns, walls */
function autoGeo(b,op){const t=(b.n+' '+b.p+' '+b.d+' '+op).toLowerCase(),o=op.toLowerCase(),hold=/\b(hold|defend|defence|stand|keep)\b/.test(o)&&!/\b(take|storm|assault|capture|clear)\b/.test(o),has=re=>re.test(t),g=[];
  const mtnT=b.t==='mountain';
  if(has(/\bpass\b|gorge|defile|narrows|\bvalley\b/))g.push('pass '+(has(/narrow/)?35:60)+' '+(mtnT?55:35));else if(mtnT)g.push('mtn -1 115 45','mtn 1 125 40');
  if(has(/\briver|\bford\b|bridge|crossing|creek|\bbrook|stream|\bburn\b|canal|\bwade|danube|rhine|ebro|yalu|nile|niemen|vistula|orontes|tigris|euphrates/))g.push('river -24 '+(has(/canal|creek|brook|stream/)?8:has(/danube|rhine|vistula|yangtze|nile|tigris|euphrates/)?32:15)+(has(/bridge/)?' bridge 0':' ford 6'));
  if(has(/\bhills?\b|\bkop\b|\bmount\b|summit|heights?\b|ridge|plateau|bluff|slope|\bmorro\b|terraces/)){const z=hold?44:-90,hh=mtnT?24:has(/plateau|heights/)?14:10;g.push(has(/ridge|heights|plateau|bluff|line\b/)?'ridge '+z+' '+hh:'hill 0 '+z+' '+(mtnT?55:60)+' '+(hh+4))}
  if(has(/\bwoods?\b|forest|grove|orchard|\bpark\b/))g.push('woods -85 -30 35','woods 85 -55 30');
  if(has(/marsh|\bbog\b|swamp|\bmud\b|flood|\bdikes?\b|\bfen\b/))g.push('marsh 0 -30 60');
  if(has(/city|\btown\b|village|street|houses?|capital|casbah|citadel|residency|mission|warehouse|terminal|airport|compound|outpost|\bport\b/))g.push('town 0 '+(hold?62:-72)+' '+(has(/city|capital|street|house to house/)?16:7));
  if(has(/\bwalls?\b|breach|\bgates?\b|siege|stronghold|fortress|\bfort\b|redoubt|stockade|rampart/))g.push('wall '+(hold?30:-60)+' '+(b.y<1800?2:1.6));
  if(has(/palisade|stakes?\b|abatis|wagon|laager|zariba|chains/))g.push('palisade '+(hold?31:-60));
  if(has(/beach|landing|landed|shore|coast|cove|\bbay\b|strait|\bsea\b|island|harbour|harbor/)&&!has(/landing zone/))g.push('sea -1 150');
  if(has(/\blake\b|reservoir/))g.push('lake 140 -60 60');
  if(has(/\bplains?\b|steppe|levelled|open ground|\bfield\b/)&&!g.some(x=>/ridge|hill|mtn|pass/.test(x)))g.push('flat .35');
  return g.join('|')}
const yr=w=>w.battle?fmt(w.by):span(w);
// the two sides, named by the army whose rifles they carry (where we know it)
const NATION=[[/^(m16|m4|m14|garand|m1carbine|m1903|springfield|krag|thompson|sharps|rolling)/,'American'],[/^(smle|leemetford|lee|l1a1|enfield|martini|snider|brownbess|baker)/,'British'],[/^(k98|gew|g43|mauser|dreyse|g3|potsdam)/,'German'],
  [/^(mosin|svt|ppsh|berdan|russianmusket)/,'Russian'],[/^(arisaka|murata|tanegashima)/,'Japanese'],[/^(lebel|mas|chassepot|gras|charleville)/,'French'],[/^carcano/,'Italian'],[/^(hanyang)/,'Chinese'],[/^jezail/,'Mysorean']];
function sideName(w,t){const SN=window.NMLSIDES&&NMLSIDES.name(w,t);if(SN)return SN;const NG=window.NMLGUNS;if(!NG||w.era<2)return t?'The other side':'The usual side';const f=G.flip;G.flip=0;let a=null;try{a=NG.armsFor(w,t)}finally{G.flip=f}
  const g=a&&a.r||'';for(const[re,n]of NATION)if(re.test(g))return n+(t?'':'');if(/^(ak|sks|svd|type56|akm)/.test(g))return w.s>=1946&&/Soviet|Afghan|Chechen|Hungarian/.test(w.n)?'Soviet':'Kalashnikov-armed side';return t?'The other side':'The usual side'}
function chooseDiv(i){const w=WARS[i],L=G.divisionsFor(w),BL=battlesOf(w);if(lastWarSel!==i){battleSel=-1;lastWarSel=i}
  overlay(`<span class="yrs">${esc(span(w))} · ${esc(w.p)}</span><h2>Choose your division</h2><p>${esc(w.n)}. Each choice changes how you get to the battle, where you fight from and what you carry.</p>
   ${BL.length?`<label class="bsel">Battlefield <input id="bfind" type="search" placeholder="Search ${BL.length} battles: name, place or year" autocomplete="off"><select id="bsel"><option value="-1">Random battle</option>${BL.map((b,k)=>`<option value="${k}"${k===battleSel?' selected':''}>${esc(b.n)} · ${esc(fmt(b.y))}${coastal(b)?'':' · inland'}</option>`).join('')}</select></label><p class="bnote" id="bnote"></p>`:''}
   <div class="mode" role="radiogroup" aria-label="How to play this war"><label><input type="radio" name="md" value="life" checked> <span><b>A life in this war</b>Join up, train, live in camp between battles and fight them one after another in the order they happened</span></label><label><input type="radio" name="md" value="one"> <span><b>One battle</b>Just the battlefield you pick</span></label></div>
   <div class="mode" role="radiogroup" aria-label="Your side"><label><input type="radio" name="sd" value="0"${G.flip?'':' checked'}> <span><b>Fight for: ${esc(sideName(w,0))}</b>Against ${esc(sideName(w,1).replace(/^The /,"the "))}. ${w.era>=2?'Their uniform, helmet and weapons':'Their dress and arms'}</span></label><label><input type="radio" name="sd" value="1"${G.flip?' checked':''}> <span><b>Fight for: ${esc(sideName(w,1))}</b>Against ${esc(sideName(w,0).replace(/^The /,"the "))}. You wear their uniform and carry their weapons</span></label></div>
   <div class="divs">${L.map((d,k)=>`<button type="button" class="dv" data-k="${k}"><canvas class="pv" width="320" height="200" aria-hidden="true"></canvas><span class="db">${esc(d.b)}</span><b>${esc(d.n)}</b><span class="dd">${esc(d.d)}</span><small>${esc(d.tr)}<br>${esc(d.kit||d.wn)}</small></button>`).join('')}</div>
   <div class="row"><button class="ghost" id="back">Back to the timeline</button></div>`);
  const seaNote=()=>{const b=battleSel>=0?BL[battleSel]:null,inl=b&&!coastal(b);$('ovp').querySelectorAll('.dv').forEach(el=>{const d=L[+el.dataset.k],off=inl&&seaDiv(d);el.classList.toggle('off',off);el.disabled=off;el.title=off?'This battle was fought inland, away from the sea':''});
    const n=$('bnote');if(n)n.textContent=b?(b.p+' · '+(inl?'Fought inland: no island, no sea. Navy and marine divisions sit this one out.':'By the sea: the fleet and the marines are here.')):'Random battle: navy and marine divisions only get battles fought by the sea.'};
  {const bs=$('bsel'),bf=$('bfind');if(bs){if(battleSel<0)bs.value='-1';bs.onchange=()=>{battleSel=+bs.value;seaNote();requestAnimationFrame(()=>previews(w,L))}}
   if(bf)bf.oninput=()=>{const q=bf.value.trim().toLowerCase();const hits=BL.map((b,k)=>[b,k]).filter(([b])=>!q||(b.n+' '+b.p+' '+fmt(b.y)+' '+b.y).toLowerCase().includes(q));
     bs.innerHTML=`<option value="-1">${q?`${hits.length} match${hits.length===1?'':'es'} · random battle`:'Random battle'}</option>`+hits.map(([b,k])=>`<option value="${k}">${esc(b.n)} · ${esc(fmt(b.y))}${coastal(b)?'':' · inland'}</option>`).join('');
     const was=battleSel;if(q&&hits.length){bs.value=String(hits[0][1]);battleSel=hits[0][1]}else{bs.value='-1';battleSel=-1}seaNote();if(was!==battleSel){clearTimeout(pvT);pvT=setTimeout(()=>previews(w,L),250)}};
   seaNote()}
  $('ovp').classList.add('wide');$('ovp').querySelector('.divs').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;stopPv();G.div=L[+b.dataset.k];const md=$('ovp').querySelector('input[name=md]:checked');LIFE=md&&md.value==='life'?newLife(i,battleSel):null;if(LIFE)LIFE.flip=G.flip;$('ovp').classList.remove('wide');deploy(i)};
  $('back').onclick=()=>{$('ovp').classList.remove('wide');hideOv();stopPv()};const f=$('ovp').querySelector('.dv');f&&f.focus();
  $('ovp').querySelectorAll('input[name=sd]').forEach(r=>r.onchange=()=>{G.flip=+r.value;requestAnimationFrame(()=>previews(w,L))});
  requestAnimationFrame(()=>previews(w,L))}
/* division previews: your soldier and kit in the war's own country, sky, weather and works; the hovered card turns slowly */
let PV=null,pvRAF=0,pvT=0;const PVW=320,PVH=200;function stopPv(){cancelAnimationFrame(pvRAF);pvRAF=0}
function pvInit(){if(PV)return PV;const r=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});r.setSize(PVW,PVH,false);r.setPixelRatio(1);r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,PVW/PVH,.1,140);cam.position.set(-.55,1.5,2.7);cam.lookAt(-.05,1.22,0);
  const key=new THREE.DirectionalLight(0xfff1dd,2.4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;const sc2=key.shadow.camera;sc2.left=sc2.bottom=-9;sc2.right=sc2.top=9;sc2.far=60;sc.add(key,key.target);
  const rim=new THREE.DirectionalLight(0xbcd2ff,1.2);rim.position.set(-3,2.5,-3);sc.add(rim);const hemi=new THREE.HemisphereLight(0xdfe6f0,0x3a3328,.75);sc.add(hemi);const face=new THREE.DirectionalLight(0xffeedd,.9);face.position.set(.6,1.7,3);sc.add(face);
  return PV={r,sc,cam,key,rim,hemi,face,set:null,setK:''}}
/* the war as the preview should show it: the chosen battle's ground, light and weather, or the war's own */
function pvWar(w){const BL=battlesOf(w),b=battleSel>=0?BL[battleSel]:null;if(!b)return w;let geo='';try{geo=b.g||(window.NMLGEO||{})[b.n]||autoGeo(b,'')}catch(e){}return Object.assign({},w,{battle:b,geo,bn:b.n,by:b.y,p:b.p,t:b.t||w.t,tod:b.tod||w.tod,wx:b.wx===undefined?w.wx:b.wx,tac:b.tac||w.tac,coastal:coastal(b)})}
function pvScene(pw){const P0=pvInit(),k=pw.n+'|'+(pw.bn||'')+'|'+pw.t+'|'+pw.tod+'|'+pw.wx;if(P0.setK===k)return P0.set;
  if(P0.set){P0.sc.remove(P0.set.g);P0.set.g.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}});P0.set.bg&&P0.set.bg.dispose()}
  const S=window.NMLPV.build(pw);P0.sc.add(S.g);P0.sc.background=S.bg;P0.sc.fog=new THREE.Fog(S.fogC,S.fog[0],S.fog[1]);
  const el=Math.max(14,S.el)*Math.PI/180,az=(S.az+150)*Math.PI/180;P0.key.position.set(Math.sin(az)*Math.cos(el)*20,Math.sin(el)*20,Math.cos(az)*Math.cos(el)*20+6);P0.key.target.position.set(0,0,-3);
  P0.key.color.copy(S.sun);P0.key.intensity=S.sunI;P0.hemi.color.copy(S.zen).lerp(new THREE.Color(1,1,1),.55);P0.hemi.intensity=.45+S.amb*.5;P0.face.intensity=.55+(1-Math.min(1,S.sunI/3))*.5;
  P0.set=S;P0.setK=k;return S}
function pvModel(w,d){pvInit();const m=G.previewSoldier(w,d);const g=new THREE.Group();m.root.position.set(0,0,0);m.root.rotation.set(0,0,0);g.add(m.root);m.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});return g}
function previews(w,L){const P0=pvInit();const pw=pvWar(w),S=pvScene(pw);const cvs=[...document.querySelectorAll('#ovp .dv canvas.pv')];const models=[],props=[];
  const draw=(k,ry)=>{const g=models[k],pr=props[k];P0.sc.add(g,pr);g.rotation.y=ry;P0.r.render(P0.sc,P0.cam);const c=cvs[k].getContext('2d');c.drawImage(P0.r.domElement,0,0);P0.sc.remove(g,pr)};
  const ry0=pw.era<=1?.55:-.45;cvs.forEach((c,k)=>{models.push(pvModel(pw,L[k]));props.push(window.NMLPV.divProps(S,L[k],pw));draw(k,ry0)});
  let hov=-1,t0=performance.now();document.querySelectorAll('#ovp .dv').forEach((b,k)=>{b.onmouseenter=b.onfocus=()=>{hov=k;t0=performance.now()};b.onmouseleave=b.onblur=()=>{if(hov===k){draw(k,ry0);hov=-1}}});
  stopPv();const loop=()=>{pvRAF=requestAnimationFrame(loop);if(!document.querySelector('#ovp .dv')){stopPv();return}if(hov<0)return;draw(hov,ry0+(performance.now()-t0)/1000*.7)};loop()}
async function deploy(i,keepK){if(LIFE&&LIFE.flip!=null)G.flip=LIFE.flip;
  AU.init();G.clearVehicles();if(LIFE)keepK=LIFE.ks[LIFE.idx];cur=battleWar(i,keepK!=null?keepK:battleSel);
  if(LIFE&&!LIFE.front&&!(G.div&&(G.div.far||G.div.sea)))return campDay(i);const toFront=LIFE&&LIFE.front;if(LIFE)LIFE.front=false;state='loading';$('menu').classList.remove('on');hideOv();load('Travelling to '+(cur.battle?cur.p+', '+fmt(cur.by):fmt(cur.s)),.05);
  await G.build(cur,s=>load(s,{'Shaping the ground':.2,'Laying out the battlefield':.35,'Raising the terrain':.6,'Planting vegetation':.8,'Ready':1}[s]||.5));
  G.clearUnits();G.squads=[];G.battle={};picks.forEach(p=>G.world.remove(p.g));picks=[];
  const tac=cur.tac;let sx=0,sz=41;if(tac==='trench'){const t=G.L().trenches[0];sx=2;sz=G.trenchZ(t,2)-.72}else if(tac==='volley'){sx=1.2;sz=36}
  const ps=G.roleSpawn(cur,{x:sx,z:sz});G.spawnPlayer(ps.x,ps.z,0);G.setupAllies();G.setupVehicles(cur,{x:sx,z:sz});G.setupRole(cur,{x:sx,z:sz});
  G.stats={shots:0,hits:0,kills:0,heads:0,long:0,t:0,waves:0};LN.reset();LN.fought(cur);if(!LIFE)LN.session(cur);if(G.rank){if(LIFE){G.rank.use(LIFE);LIFE.l0=LN.learned()}else G.rank.off()}G.battle={wave:0};wavePause=6;
  try{G.lifeWorld.dress()}catch(e){console.error(e)}
  loaded();AU.ambient(cur.t,cur.tod,cur.wx,cur.era);$('hud').classList.add('on');
  // in a life you were briefed in camp: arriving from the road goes straight into the arrival and the battle
  if(toFront){start();if(LIFE&&LIFE.late){LIFE.late=0;P.stam=Math.min(P.stam==null?100:P.stam,45);setTimeout(()=>banner('Late to the line','You marched up on foot and arrive winded. Catch your breath.'),2500)}return}
  state='brief';$('hud').classList.add('on');$('hud').classList.add('dim');
  AU.ambient(cur.t,cur.tod,cur.wx,cur.era);
  const E=ERAS[cur.era],W=(G.weap?G.weap():WEAPONS[G.pw()]),M=MELEE[G.pm()],D=G.div,post=P.ride&&P.ride.obj&&P.ride.obj.name;
  overlay(`<span class="yrs">${esc(cur.n)} · ${esc(yr(cur))} · ${esc(cur.p)}</span><h2>${esc(cur.bn||cur.n)}</h2>${LIFE?chapter(cur):''}<p>${esc(cur.d)}</p>${window.NMLCHRON?NMLCHRON.briefHTML(cur):''}${cur.opn?`<h4>Your operation: ${esc(cur.opn)}</h4><p>${esc(cur.opo)}</p>`:''}${LN.why(cur)}
   <h4>${esc(TACN[tac])}</h4><p>${esc(TACTIC[tac])}</p>
   <dl class="kit">${D?`<dt>Division</dt><dd>${esc(D.b)} · ${esc(D.n)}</dd><dt>Transport</dt><dd>${esc(D.tr)}</dd>`:''}${post?`<dt>Your post</dt><dd>${esc(post[0].toUpperCase()+post.slice(1))}</dd>`:''}<dt>Weapon</dt><dd>${esc(W.n)}${W.mag>1?`, ${W.mag}-round`:''}${(()=>{const p=window.NMLRL&&NMLRL.plan(G.pgun,W,0,99,W.fov<30);return p&&p.rl?` — about ${Math.round(p.rl)} seconds to reload${p.rl>5?' (the real drill)':''}`:''})()}${W.burst?' · 3-round bursts':W.auto?' · selective fire':''}${E.w==='bow'?' — hold to draw, release to loose':''}</dd><dt>Sidearm</dt><dd>${esc(M.n)}</dd>${cur.era>=4?'<dt>Grenades</dt><dd>2 per wave</dd>':''}${G.drone.kinds(cur).length?`<dt>Drones</dt><dd>${esc(G.drone.names(cur).join(', '))}: press ${esc(G.keyName('drone'))}</dd>`:''}<dt>Objective</dt><dd>${cur.opo?esc(cur.opo.replace(/\.$/,''))+'. Three waves.':P.off?'Support the troops ashore through three waves':'Hold the line through three waves'}</dd><dt>Nearby</dt><dd>${esc(NEARBY[cur.era](cur))}</dd></dl>
   <p class="keys"><kbd>WASD</kbd> move <kbd>Shift</kbd> sprint <kbd>Space</kbd> jump or climb <kbd>C</kbd> crouch <kbd>Z</kbd> prone <kbd>Q</kbd>/<kbd>E</kbd> lean <kbd>R</kbd> reload <kbd>1</kbd>/<kbd>2</kbd> weapons <kbd>T</kbd> melee <kbd>F</kbd> aim${cur.era>=4?' <kbd>G</kbd> grenade':''} <kbd>E</kbd> man guns, ride and drive · right-click to aim${cur.era<=1?' or block':''}</p>
   <div class="row"><button id="go">Deploy</button><button class="ghost" id="back">Back to the timeline</button></div>`);
  $('go').onclick=start;$('back').onclick=()=>LIFE&&(LIFE.idx>0||LIFE.t>0)?leave(()=>{hideOv();start()}):(LIFE=null,toMenu());$('go').focus();
}
function lock(){try{const r=G.R.domElement.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function start(){AU.init();hideOv();lock();state='intro';$('hud').classList.add('dim');$('lb').classList.add('on');
  const cap=G.startIntro(cur,{x:P.x,z:P.z},()=>{$('icap').className='';$('lb').classList.remove('on');state='play';$('hud').classList.remove('dim');introT=G._seamless?2:0;G.U.fade.value=G._seamless?0:1;G._seamless=0;
    const c=$('card');c.innerHTML=`<b>${esc(cur.bn||cur.n)}</b><span>${esc(cur.opn?cur.opn+' · ':'')}${esc(cur.p)}</span><small>${esc(yr(cur))}</small>`;c.className='show'});
  const ic=$('icap');ic.querySelector('b').textContent=cap[0];ic.querySelector('span').textContent=cap[1];ic.querySelector('em').textContent=`${cur.p} · ${cur.battle?fmt(cur.by):fmt(cur.s)}`;ic.className='show'}
function pauseMenu(){state='pause';overlay(`<h2>Paused</h2><p>${esc(cur.bn||cur.n)}${cur.opn?' · '+esc(cur.opn):''} · wave ${Math.max(1,G.battle.wave||1)} of 3</p><div class="row"><button id="res">Resume</button><button class="ghost" id="set">Settings</button><button class="ghost" id="jnl">Field journal</button><button class="ghost" id="back">Retreat to the timeline</button></div>`);
  $('res').onclick=()=>{hideOv();state='play';lock()};$('set').onclick=()=>settings('pause');$('jnl').onclick=()=>LN.journal(pauseMenu);$('back').onclick=()=>leave(pauseMenu)}
function end(win){if(LIFE)return lifeEnd(win);state='end';G.drone.abort();G.muteVehicles();if(document.pointerLockElement)document.exitPointerLock();const s=G.stats,acc=s.shots?Math.round(s.hits/s.shots*100)+'%':'—',m=Math.floor(s.t/60),sec=String(Math.floor(s.t%60)).padStart(2,'0');
  overlay(`<span class="yrs">${esc(cur.bn?cur.bn+' · '+cur.n:cur.n)} · ${esc(yr(cur))}</span><h2>${win?(cur.opn?'Operation complete':'The line held'):'Killed in action'}</h2>${cur.opn?`<p>${esc(cur.opn)}</p>`:''}<p>${win?'All three waves were driven back.':`You fell during wave ${Math.max(1,G.battle.wave)} of 3.`}</p>
  <div class="stats"><div><b>${s.kills}</b><span>Enemies downed</span></div><div><b>${s.heads}</b><span>Headshots</span></div><div><b>${acc}</b><span>Accuracy</span></div><div><b>${s.long?Math.round(s.long)+' m':'—'}</b><span>Longest kill</span></div><div><b>${win?3:Math.max(0,G.battle.wave-1)}</b><span>Waves held</span></div><div><b>${m}:${sec}</b><span>Time in the field</span></div></div>${LN.after(cur)}<div id="qz"></div>
  <div class="row"><button id="again">Fight again</button>${cur.battle?'<button class="ghost" id="nextb">Another battle</button>':''}<button class="ghost" id="back">Back to the timeline</button></div>`);
  $('ov').scrollTop=0;$('qz').appendChild(LN.quiz(cur));const wi=WARS.indexOf(cur.base||cur);$('again').onclick=()=>deploy(wi,cur.bi);if($('nextb'))$('nextb').onclick=()=>deploy(wi,-1);$('back').onclick=()=>leave(()=>end(win))}
async function toMenu(){G.drone.abort();hideOv();if(document.pointerLockElement)document.exitPointerLock();$('hud').classList.remove('on');AU.stopAmbient();state='loading';load('Returning to the timeline',.3);await backdrop(menuWar||WARS[0]);loaded();state='menu';$('menu').classList.add('on')}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='play'&&P.alive)pauseMenu()});

/* ---------------- a life in the war: join up, camp, battle after battle in the order they were fought ---------------- */
const LD=window.NMLLIFE;
function newLife(i,sel){const w=WARS[i],BL=battlesOf(w);let order=BL.map((b,k)=>k).filter(k=>!seaDiv(G.div)||coastal(BL[k])).sort((a,b)=>BL[a].y-BL[b].y||a-b);
  let st=sel>=0?order.indexOf(sel):0;if(st<0)st=0;let rest=order.slice(st);
  // one soldier's war: up to eight of its battles, spread from the one you start at to the end, in the order they were fought
  if(rest.length>8){const pk=[rest[0]];for(let j=1;j<8;j++)pk.push(rest[Math.round(j*(rest.length-1)/7)]);rest=[...new Set(pk)]}const ks=rest.length?rest:[-1];LN.session(w);return{i,ks,idx:0,t:0,log:[]}}
const served=()=>((LIFE?LIFE.t:0)+(G.stats&&!G.stats._c?G.stats.t||0:0))/60;
function chapter(c){const e=c.era,L=LIFE,n=L.ks.length,BL=battlesOf(c.base||c);let h=`<p class="note">Chapter ${L.idx+1} of ${n}${n>1?` · ${n-L.idx-1} more battle${n-L.idx-1===1?'':'s'} after this one`:''}</p>`;
  if(L.idx===0){const j=LD.JOIN[e];h+=`<h4>${esc(j[0])}</h4><p>${esc(j[1])}</p><h4>Training</h4><p>${esc(j[2])}</p>`}
  else{const p=L.log[L.log.length-1],ev=LD.pick(LD.BETWEEN,e),b=ev[Math.floor(Math.random()*ev.length)];
    const mid=BL.filter(x=>p&&x.y>=(p.y||0)&&x.y<=(c.by||0)&&x.n!==p.n&&x.n!==c.bn&&!L.ks.some(k=>BL[k]===x)).slice(0,3);
    h+=`<h4>${p?esc(p.n)+' to '+esc(c.bn||c.n):'The war goes on'}</h4>${b?`<p><b>${esc(b[2])}.</b> ${esc(b[3])}</p>`:''}${mid.length?`<p>Elsewhere in the war: ${mid.map(x=>esc(x.n)+' ('+esc(fmt(x.y))+')').join(', ')}.</p>`:''}`}
  return h+(G.battle&&G.battle.camp?`<p><b>The day begins with reveille in a camp far behind the line.</b> Live the day as a soldier did: get dressed, wash, fall in for roll call, eat breakfast, clean your weapon for inspection, draw ammunition and rations, and get your orders. Then board the ${esc(rideName())} to the front. Your duties are listed on the right. Hold still while you do each one, and press ${esc(G.keyName('leanR'))} to use things and talk to people. Each teaches you something.</p>`:'')}
const rideName=()=>{const k=G.lifeWorld.rideKind();if(G.rideName&&G.rideName[k])return G.rideName[k].replace(/^the /,'');return k==='truck'?'truck':k==='wagon'?'wagon':'column'};
function moveUp(){const B=G.battle;if(!B||!B.camp||state!=='play'||G.lifeWorld.riding())return;
  {const why=G.routine&&G.routine.on()&&G.routine.blocker();if(why){banner('Not yet',why);return}}
  if(!G.lifeWorld.ate()){banner('Breakfast first','Nobody knows when the next hot meal will come. Eat at the cook fire before you go.');return}
  const k=G.lifeWorld.rideKind();banner(k==='march'?'On the march':'Climbing aboard',k==='march'?'The column sets off for the front.':({bus:'You step up onto the rear platform and find a place on the bench in the lower saloon.',huey:'You duck under the turning rotor and sit on the cabin floor by the open door.',mrap:'You climb the steps at the back and squeeze onto a seat inside the armoured hull.'})[k]||'You climb up over the tailgate and find a place on the bench.');
  G.lifeWorld.ride(()=>{if(!LIFE||state!=='play')return;LIFE.t+=G.stats.t||0;LIFE.front=true;deploy(LIFE.i)})}
// the morning of a battle: a separate camp far behind the line, your own tent, breakfast, then the ride to the front
async function campDay(i){state='loading';$('menu').classList.remove('on');hideOv();load('Behind the line, '+(cur.battle?fmt(cur.by):fmt(cur.s)),.05);
  const cw=Object.assign({},cur,{camp:true,geo:null,inland:true,tod:'dawn'});
  await G.build(cw,s=>load(s,{'Shaping the ground':.2,'Laying out the battlefield':.35,'Raising the terrain':.6,'Planting vegetation':.8,'Ready':1}[s]||.5));G.war=cur;
  G.clearUnits();G.squads=[];G.battle={wave:0,camp:true};picks.forEach(p=>G.world.remove(p.g));picks=[];G.spawnPlayer(0,40,0);
  G.stats={shots:0,hits:0,kills:0,heads:0,long:0,t:0,waves:0};LN.reset();LN.fought(cur);if(G.rank&&LIFE)G.rank.use(LIFE);
  let bed={x:0,z:10,yaw:Math.PI};try{bed=G.lifeWorld.camp({onBreakfast:()=>!(G.routine&&G.routine.on())&&banner('Fed','Now find the '+rideName()+' on the road out of camp. Press '+G.keyName('leanR')+' beside it, or press Enter.'),onBoard:moveUp});G.lifeWorld.onMissed(()=>{if(!LIFE||state!=='play'||!G.battle||!G.battle.camp)return;banner('You missed it','You go up to the front on foot, late, with the stragglers. The sergeant will have words.');LIFE.late=1;setTimeout(()=>{if(LIFE&&state==='play'&&G.battle&&G.battle.camp){LIFE.t+=G.stats.t||0;LIFE.front=true;deploy(LIFE.i)}},4500)})}catch(e){console.error(e)}
  G.spawnPlayer(bed.x,bed.z,bed.yaw);P.y=G.floorAt(P.x,P.z,G.H(P.x,P.z)+1);try{G.routine&&G.routine.start()}catch(e){console.error(e)}
  loaded();state='brief';$('hud').classList.add('on');$('hud').classList.add('dim');AU.ambient(cur.t,'dawn',cur.wx,cur.era);
  const D=G.div;overlay(`<span class="yrs">${esc(cur.n)} · ${esc(yr(cur))} · ${esc(cur.p)}</span><h2>${esc(cur.bn||cur.n)}</h2>${chapter(cur)}${cur.opn?`<h4>Today: ${esc(cur.opn)}</h4><p>${esc(cur.opo)}</p>`:''}${LN.why(cur)}
   <dl class="kit">${D?`<dt>Division</dt><dd>${esc(D.b)} · ${esc(D.n)}</dd>`:''}<dt>Morning</dt><dd>Wake up, eat, then ride to the front</dd><dt>Front</dt><dd>${esc(cur.p)}, many kilometres away</dd></dl>
   <div class="row"><button id="go">Wake up</button><button class="ghost" id="back">Back to the timeline</button></div>`);
  $('go').onclick=()=>{AU.init();hideOv();lock();state='play';$('hud').classList.remove('dim');introT=0;G.U.fade.value=1;if(G.routine&&G.routine.on())G.routine.wake();else banner('Morning','You wake in your tent. Breakfast is at the cook fire.')};
  $('back').onclick=()=>LIFE&&(LIFE.idx>0||LIFE.t>0)?leave(()=>campDay(i)):(LIFE=null,toMenu());$('go').focus()}
function lifeEnd(win){state='end';G.drone.abort();G.muteVehicles();if(document.pointerLockElement)document.exitPointerLock();const L=LIFE,s=G.stats;
  if(!s._c){s._c=1;L.t+=s.t;L.log.push({n:cur.bn||cur.n,y:cur.by,win,kills:s.kills});if(G.rank){L.promo=G.rank.award(s,win,LN.learned()-(L.l0||0))}else L.promo=null}
  const nk=L.ks[L.idx+1],BL=battlesOf(cur.base||cur),nb=nk!=null&&nk>=0?BL[nk]:null,wi=WARS.indexOf(cur.base||cur),min=Math.round(L.t/60);
  const rec=L.log.map(r=>`<li><em>${esc(r.y!=null?fmt(r.y):'')}</em><span>${esc(r.n)}<small>${r.win?'Survived':'Killed in action'}${r.kills?' · '+r.kills+' enemies downed':''}</small></span></li>`).join('');
  overlay(`<span class="yrs">${esc(cur.bn?cur.bn+' · '+cur.n:cur.n)} · ${esc(yr(cur))}</span><h2>${win?'You came through':'Killed in action'}</h2>
   <p>${win?(nb?'Your unit is pulled back. The next fight comes soon enough.':'The war is over for you. You have lived through every battle in this archive.'):'Your life in this war ends here, as so many did.'}</p>
   ${cur.battle&&cur.d&&cur.d.indexOf(cur.bn+', ')!==0?`<h4>What happened here</h4><p>${esc(cur.d)}</p>`:''}${LN.after(cur)}
   ${L.promo?(L.promo.promoted!=null?`<h4>Promoted: ${esc(G.rank.name(L.promo.promoted))}</h4><p>For what you did here you are promoted from ${esc(G.rank.name(L.promo.from))} to ${esc(G.rank.name(L.promo.promoted))} (+${L.promo.gain} experience). ${esc(G.rank.duty(L.promo.promoted))}${G.rank.tier()>=1?' Press '+esc(G.keyName('order'))+' in battle to order your men.':''}</p>`:`<p class="note">${esc(G.rank.name())} · +${L.promo.gain} experience${G.rank.next()?' · '+(G.rank.next()[1]-G.rank.state().xp)+' more to '+esc(G.rank.next()[0]):''}</p>`):''}
   <h4>Your service</h4><p>${L.log.length} battle${L.log.length===1?'':'s'} · ${min} minute${min===1?'':'s'} served · ${LN.learned()} things learned</p><ol class="blist">${rec}</ol><div id="qz"></div>
   <div class="row">${win&&nb?`<button id="lnx">Carry on: ${esc(nb.n)}, ${esc(fmt(nb.y))}</button>`:`<button id="lnw">Live another life in this war</button>`}<button class="ghost" id="back">Leave the war</button></div>`);
  $('ov').scrollTop=0;$('qz').appendChild(LN.quiz(cur));
  if($('lnx'))$('lnx').onclick=()=>{L.idx++;deploy(wi)};if($('lnw'))$('lnw').onclick=()=>{LIFE=newLife(wi,-1);deploy(wi)};$('back').onclick=()=>leave(()=>lifeEnd(win))}
function leave(back){LN.gate({w:cur,min:served(),onLeave:()=>{LIFE=null;toMenu()},onStay:back})}

/* ---------------- events from the simulation ---------------- */
G.onKill=(u,src,zone)=>{
  if(u.team===1&&src===G.PT){G.stats.kills++;if(zone==='head')G.stats.heads++;const d=Math.hypot(u.x-P.x,u.z-P.z);G.stats.long=Math.max(G.stats.long,d);feed(zone==='head'?`Headshot · ${Math.round(d)} m`:zone==='rout'?'':`Enemy down · ${Math.round(d)} m`,'k');hitmark(true,zone==='head')}
  else if(u.team===1&&zone!=='rout'){if(Math.random()<.35)feed('Ally brought down an enemy','a')}
  else if(u.team===0)feed('A comrade has fallen','x');
  if(u.team===1&&zone!=='rout'&&Math.random()<.28)drop(u.x,u.z,Math.random()<.6?'ammo':'med')};
G.onVehicleKill=(v,src)=>{if(src===G.PT){G.stats.kills++;feed(`${v.name} destroyed`,'k');hitmark(true,true)}else feed(`Enemy ${v.name.toLowerCase()} knocked out`,'a')};
G.onVehicleLost=v=>feed(`Our ${v.name.toLowerCase()} was knocked out`,'x');
G.onPlayerHit=(u,zone)=>{G.stats.hits++;hitmark(false,zone==='head');AU.tick(zone==='head')};
G.onPlayerDeath=()=>{G.timeScale=.35;setTimeout(()=>{G.timeScale=1;end(false)},2600);feed('You have been hit','x')};
G.onWhistle=()=>banner('Over the top','Whistles along the enemy line — they are coming across');
G.onRout=()=>banner('They are breaking','The enemy line is falling back');
G.onSquadCharge=sq=>{if(sq.team===1&&!G.battle.chargeMsg){G.battle.chargeMsg=1;banner('Charge!','They are closing to hand-to-hand range',2)}};
let hurtEls=[];G.onHurtDir=ang=>{const rel=G.angDiff(P.yaw+Math.PI,ang);const el=document.createElement('i');el.style.transform=`rotate(${-rel*180/Math.PI}deg)`;$('dmg').appendChild(el);setTimeout(()=>el.remove(),1400)};

/* ---------------- pickups ---------------- */
function drop(x,z,type){const g=new THREE.Group();if(type==='ammo'){A.box(.42,.24,.28,A.mat(0x4d5a2e,{map:A.tex.wood,r:.8}),g,0,0,0);A.box(.43,.04,.29,A.mat(0xd8b44a),g,0,.06,0)}else{A.box(.36,.22,.24,A.mat(0xe8e4d8,{map:A.tex.fabric}),g,0,0,0);A.box(.08,.23,.18,A.mat(0xb8282a),g,0,0,0);A.box(.22,.23,.07,A.mat(0xb8282a),g,0,0,0)}
  g.position.set(x,G.H(x,z)+.25,z);G.world.add(g);picks.push({g,type,x,z,t:0})}
function updatePicks(dt){for(let i=picks.length-1;i>=0;i--){const k=picks[i];k.t+=dt;k.g.rotation.y+=dt*1.2;k.g.position.y=G.H(k.x,k.z)+.25+Math.sin(k.t*2.5)*.05;
  if(P.alive&&Math.hypot(k.x-P.x,k.z-P.z)<1.5){const W=(G.weap?G.weap():WEAPONS[G.pw()]);if(k.type==='ammo'){P.band=Math.max(P.band||0,G.div&&G.div.id==='med'?8:2);const n=W.type==='bow'?10:Math.max(W.mag*2,6);P.res+=n;if(cur.era>=4&&P.gren<3)P.gren++;feed(`+${n} ${W.type==='bow'||W.type==='xbow'?'arrows':'rounds'}`,'p')}else{P.hp=Math.min(100,P.hp+40);feed('Field dressing applied','p')}AU.pickup();G.world.remove(k.g);picks.splice(i,1)}
  else if(k.t>90){G.world.remove(k.g);picks.splice(i,1)}}}

/* ---------------- HUD ---------------- */
function feed(s,c){if(!s)return;const d=document.createElement('div');d.className=c||'';d.textContent=s;$('feed').prepend(d);setTimeout(()=>d.classList.add('out'),3500);setTimeout(()=>d.remove(),4200);while($('feed').children.length>6)$('feed').lastChild.remove()}
function hitmark(kill,head){const h=$('hm');h.className=(kill?'kill ':'')+(head?'head':'');void h.offsetWidth;h.classList.add('go')}
// on-screen messages come one after another: a new one waits until the last has been up long enough to read
const BQ=[];let bShown=0,bKey='';
function banner(t,s,d=3.2){const k=(t||'')+'|'+(s||''),now=performance.now(),b=$('banner');
  if(k===bKey&&b.classList.contains('on')){clearTimeout(b._t);b._t=setTimeout(()=>{b.classList.remove('on');$('lb').classList.remove('on');bKey=''},d*1000);return}
  if(b.classList.contains('on')&&(now-bShown<1300||BQ.length)){if(!BQ.some(q=>q[3]===k)){BQ.push([t,s,d,k]);while(BQ.length>3)BQ.shift()}if(!b._bq)b._bq=setTimeout(pump,Math.max(50,1300-(now-bShown)));return}
  bannerNow(t,s,d,k)}
function pump(){const b=$('banner');b._bq=null;const q=BQ.shift();if(!q)return;bannerNow(q[0],q[1],q[2],q[3]);if(BQ.length)b._bq=setTimeout(pump,1400)}
function bannerNow(t,s,d,k){bShown=performance.now();bKey=k;const b=$('banner');G.uifx&&G.uifx.again(b.querySelector('h2'),'uin');b.querySelector('h2').textContent=t;b.querySelector('p').textContent=s||'';b.classList.add('on');$('lb').classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>{b.classList.remove('on');$('lb').classList.remove('on');bKey=''},d*1000)}
G.banner=banner;G._loop=t=>loop(t);
const comp=$('cstrip');{let h='';for(let d=-360;d<=720;d+=15){const n=((d%360)+360)%360,lab={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'}[n];h+=`<span style="left:${(d+360)*3}px" class="${lab?'l':''}">${lab||(n%45?'':n)}</span>`}comp.innerHTML=h}
const allyPool=[];const pv=new V3();
let hbT=0;
function hud(dt){
  const W=(G.weap?G.weap():WEAPONS[G.pw()]);
  $('hpb').style.width=P.hp+'%';$('hpb').classList.toggle('low',P.hp<35);$('hpn').textContent=Math.ceil(P.hp);$('stb').style.width=P.stam+'%';
  const R=P.ride&&P.ride.hud?P.ride.hud():null;const mel=!R&&P.slot===1;
  if(R){$('am').textContent=R.mag;$('ar').textContent=R.res!==''?`/ ${R.res}`:'';$('an').textContent=R.name}else{$('am').textContent=mel?'—':P.mag;$('ar').textContent=mel?'':`/ ${P.res}`;$('an').textContent=mel?P.melee.n:(G.pgunName||W.n)}
  $('gr').innerHTML=cur.era>=4?'<i></i>'.repeat(P.gren):'';
  const st=P.state;$('rl').style.opacity=st==='reload'?1:0;$('rlb').style.width=st==='reload'?(P.st*100)+'%':'0';
  const heading=((-P.yaw*180/Math.PI)%360+360)%360;comp.style.transform=`translateX(${-(heading+360)*3+180}px)`;
  let mk='';for(const u of G.units){if(!u.alive)continue;const recent=G.time-u.firedT<2.5;if(u.team===1&&!recent)continue;const b=Math.atan2(u.x-P.x,-(u.z-P.z))*180/Math.PI;let r=((b-heading+540)%360)-180;if(Math.abs(r)>58)continue;const d=Math.hypot(u.x-P.x,u.z-P.z);if(d>150)continue;mk+=`<i class="${u.team?'e':'f'}" style="left:${180+r*3}px"></i>`}
  $('cmarks').innerHTML=mk;
  // crosshair
  const sp=W.spread*(1-P.ads*.9)*(P.moving?2.2:1)*(P.stance===2?.5:P.stance===1?.75:1);const gap=6+sp*900+(P.state==='lock'?4:0);
  $('xh').style.setProperty('--g',gap+'px');$('xh').style.opacity=R?(R.xh&&P.alive?1:0):(P.ads>.5&&!mel)||P.sprint||!P.alive?0:1;if(R)$('xh').style.setProperty('--g','5px');
  const gm=$('gm');if(G.gunMark&&P.alive){gm.style.display='block';gm.style.transform=`translate(${G.gunMark.x}px,${G.gunMark.y}px)`}else gm.style.display='none';
  // ally markers
  let ai=0;for(const u of G.units){if(!u.alive||u.team!==0)continue;const d=Math.hypot(u.x-P.x,u.z-P.z);if(d>70||d<8)continue;pv.set(u.x,u.y+2.1,u.z).project(G.cam);if(pv.z>1||Math.abs(pv.x)>1||Math.abs(pv.y)>1)continue;
    let el=allyPool[ai];if(!el){el=document.createElement('i');$('ally').appendChild(el);allyPool.push(el)}el.style.display='block';el.style.transform=`translate(${(pv.x*.5+.5)*innerWidth}px,${(-pv.y*.5+.5)*innerHeight}px)`;el.style.opacity=clamp(1-d/70,.25,.9);ai++}
  for(let i=ai;i<allyPool.length;i++)allyPool[i].style.display='none';
  posTick(dt);
  // grenade warning
  let gw='';for(const g of G.grenades){if(g.type!=='frag')continue;const d=Math.hypot(g.x-P.x,g.z-P.z);if(d>10)continue;const ang=Math.atan2(g.x-P.x,g.z-P.z),rel=G.angDiff(P.yaw+Math.PI,ang);gw+=`<i style="transform:rotate(${-rel*180/Math.PI}deg) translateY(-110px)"><b style="transform:rotate(${rel*180/Math.PI}deg)">!</b></i>`}
  $('nade').innerHTML=gw;
  // objective
  const B=G.battle,left=G.enemiesLeft();
  $('ow').textContent=B.wave?`Wave ${B.wave} of 3`:'Hold the line';if(B.camp){$('ow').textContent=G.lifeWorld.riding()?'On the road to the front':'In camp'+(G.routine&&G.routine.on()?' · '+G.routine.clock():'');if(G.routine&&G.routine.on()&&!G.lifeWorld.riding()){$('oi').textContent=G.routine.hud()}else $('oi').textContent=G.lifeWorld.riding()?'':G.lifeWorld.ate()?`${rideName()==='column'?'Fall in with the column':'Board the '+rideName()} on the road out of camp, or press Enter`:`Eat breakfast at the cook fire · ${G.keyName('leanR')}: look at things and talk to people`;}else
  $('oi').textContent=B.wave?(left?`${left} enem${left===1?'y':'ies'} on the field`:(B.wave<3?`Next wave in ${Math.ceil(Math.max(0,wavePause))} s`:'')):`Enemy approaching in ${Math.ceil(Math.max(0,wavePause))} s`;
  // prompt
  let pr=G.prompt||'';if(pr){}else if(R){}else if(P.bandT>0)pr='Dressing the wound…';else if(P.bleed>0)pr=(P.band>0?'Bleeding — press X to bandage ('+P.band+' left)':'Bleeding — no dressings left: find an ammo crate');else if(P.mag===0&&P.res>0&&!mel&&st==='ready'&&W.type!=='bow')pr='Press R to reload';else if(P.mag===0&&P.res===0&&!mel&&W.type!=='bow')pr='Out of ammunition — switch to '+P.melee.n.toLowerCase();
  $('prompt').textContent=pr;
  // post effects
  G.U.hurt.value=Math.max(0,G.U.hurt.value-dt*1.1);G.U.lowhp.value=P.alive?clamp(1-P.hp/38,0,1):1;G.U.supp.value=P.supp||0;
  if(P.alive&&P.hp<30){hbT-=dt;if(hbT<=0){hbT=.85;AU.heart()}}
  if(!G.POST){$('vig').style.opacity=Math.min(1,G.U.hurt.value+G.U.lowhp.value*.5)}
}

/* ---------------- named positions: the real places of the battle, shown on the HUD; stand on one with no enemy near to take it ---------------- */
const posPool=[];
function posTick(dt){const L=G.L&&G.L(),PS=L&&L.pos||[],box=$('posm');if(!box)return;let n=0;
  for(const q of PS){if(q.y==null){q.y=G.H(q.x,q.z);q.own=q.z>0?0:1;q.k=0}
    let mine=0,foe=0;if(P.alive&&Math.hypot(P.x-q.x,P.z-q.z)<12)mine+=2;for(const u of G.units){if(!u.alive)continue;const d=Math.hypot(u.x-q.x,u.z-q.z);if(d<14){if(u.team===0)mine++;else foe++}}
    if(mine&&!foe&&q.own!==0){q.k=Math.min(1,q.k+dt/6);if(q.k>=1){q.own=0;q.k=0;G.banner&&G.banner(q.name+' taken','The position is yours. Hold it.');AU.capture&&AU.capture()}}
    else if(foe&&!mine&&q.own!==1){q.k=Math.min(1,q.k+dt/9);if(q.k>=1){q.own=1;q.k=0;G.banner&&G.banner(q.name+' lost','The enemy has it. Take it back.')}}else if(!mine&&!foe)q.k=Math.max(0,q.k-dt/10);
    pv.set(q.x,q.y+6,q.z).project(G.cam);let el=posPool[n];if(!el){el=document.createElement('div');box.appendChild(el);posPool.push(el)}
    const on=state==='play'&&pv.z<1&&Math.abs(pv.x)<1.05&&Math.abs(pv.y)<1.05;el.style.display=on?'block':'none';n++;if(!on)continue;
    const d=Math.hypot(P.x-q.x,P.z-q.z),st=mine&&foe?'contested':q.k>0?(mine?'taking':'enemy taking'):q.own===0?'held':'enemy';
    el.className='pm '+(q.own===0?'own':'foe')+(mine&&foe?' hot':'');el.style.transform=`translate(${(pv.x*.5+.5)*innerWidth}px,${(-pv.y*.5+.5)*innerHeight}px)`;
    el.innerHTML=`<b>◆</b><span>${esc(q.name)}</span><small>${Math.round(d)} m · ${st}${q.k>0?' '+Math.round(q.k*100)+'%':''}</small>`}
  for(let i=n;i<posPool.length;i++)posPool[i].style.display='none'}
/* body camera timestamp and unit tag, burned into the corner like real footage */
let stampEl=null,stampT=0;
function bodyStamp(){const on=G.set.cam==='bodycam'&&!G.menuView&&state!=='brief';if(!stampEl){stampEl=document.createElement('div');stampEl.id='bstamp';document.body.appendChild(stampEl)}
  stampEl.style.display=on?'block':'none';if(!on||!cur)return;const t=Date.now();if(t-stampT<250)return;stampT=t;const y=cur.by!=null?cur.by:cur.s,d=new Date(t),pad=n=>String(n).padStart(2,'0');
  const yy=y<0?(-y)+' BC':String(y).padStart(4,'0'),mo=pad(1+Math.abs(Math.round(y*7))%12),dd=pad(1+Math.abs(Math.round(y*13))%28);
  stampEl.innerHTML=`${yy} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}<br>${(G.div&&G.div.b||'UNIT').toUpperCase()} ${String(1000+Math.abs(Math.round(y*37))%9000)} · REC ●`}
/* ---------------- ambience ---------------- */
let ambT=2;
function ambience(dt){ambT-=dt;if(ambT>0)return;const era=cur?cur.era:menuWar.era;ambT=era>=2?rand(1.5,5):rand(5,10);
  const a=rand(-1.4,1.4),d=rand(180,420),x=Math.sin(a)*d,z=-Math.cos(a)*d;
  if(era>=4&&Math.random()<.35){AU.boom(x,0,z,1.4);G.U.flash.value=.05}
  else if(era>=2){const k=ERAS[era].w;const n=k==='ar'||k==='semi'?ri(2,6):1;for(let i=0;i<n;i++)setTimeout(()=>AU.gun(k==='ar'?'ar':k,x+rand(-20,20),0,z,false),i*rand(90,220))}
  else if(Math.random()<.5)AU.shout(x*.3,0,z*.3)}
const ri=(a,b)=>Math.floor(rand(a,b+1));

/* ---------------- loop ---------------- */
let last=performance.now(),camA=0;
function loop(now){
  if(!G.xrLoop)requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;if(state==='boot')return;
  dt*=G.timeScale;
  if(state==='play'||state==='menu'){G.time+=dt;if(G._cmist&&performance.now()-(G._cmT||0)>250){G._cmist.style.display='none';G._cm=0}G.windU.value=G.time;G.updateFoam&&G.updateFoam(G.time)}
  if(state==='play'){
    G.stats.t+=dt;introT+=dt;G.U.fade.value=Math.max(0,1-introT/1.2);if(introT>6)$('card').className='';
    G.updatePlayer(dt);G.updateUnits(dt);G.updateVehicles(dt);G.updateBattle(dt);G.updateFX(dt);updatePicks(dt);ambience(dt);
    const B=G.battle;
    if(B.wave===0){if(!B.camp){wavePause-=dt;if(wavePause<=0){G.startWave(1);waveBanner(1)}}}
    else if(G.enemiesLeft()===0&&state==='play'&&P.alive){if(B.wave>=3){if(!B.done){B.done=1;banner('Victory','The enemy has been driven from the field',3);setTimeout(()=>{if(state==='play')end(true)},3200)}}
      else{if(!B.clear){B.clear=1;wavePause=10;G.stats.waves=B.wave;banner(`Wave ${B.wave} repelled`,'Resupplying. Reinforcements are moving up.');P.res=Math.max(P.res,(G.weap?G.weap():WEAPONS[G.pw()]).res);if(cur.era>=4)P.gren=Math.max(P.gren,2);P.hp=Math.min(100,P.hp+30)}
        wavePause-=dt;if(wavePause<=0){B.clear=0;G.startWave(B.wave+1);waveBanner(B.wave)}}}
    hud(dt);LN.tick(dt,cur);
  }else if(state==='intro'){G.time+=dt;G.windU.value=G.time;G.updateFoam&&G.updateFoam(G.time);G.updateUnits(dt);G.updateIntro(dt);G.updateFX(dt);ambience(dt)
  }else if(state==='menu'||state==='brief'){
    if(state==='menu'){G.time+=0;menuT+=dt;G.updateUnits(dt*.9);G.updateFX(dt);camA+=dt*.025;const r=16;G.cam.position.set(Math.sin(camA)*r,G.H(Math.sin(camA)*r,40-Math.cos(camA)*4)+2.4+Math.sin(menuT*.3)*.4,40-Math.cos(camA)*4+2);G.cam.rotation.set(-.05,Math.PI*0+Math.sin(camA*.7)*.6,0);G.cam.fov=60;G.cam.updateProjectionMatrix();AU.listener(G.cam.position.x,2,G.cam.position.z,0)}
    else{G.time+=dt;G.windU.value=G.time;G.updateFoam&&G.updateFoam(G.time);G.updateFX(dt);G.updateUnits(dt);G.updatePlayer(0.0001);G.cam.position.set(P.x,P.y+P.eye,P.z);G.cam.rotation.set(0,P.yaw,0);G.cam.fov=72;G.cam.updateProjectionMatrix()}
  }
  if(G.world){G.sky.position.copy(G.cam.position);G.sky.material.uniforms.time.value=G.time;
    const c=G.cam.position,s=G.sunDir;{const ah=c.y-Math.max(G.SEA,G.H(c.x,c.z)),nn=ah>12?Math.min(.18,.03+(ah-12)/900):.03;if(Math.abs(G.cam.near-nn)>.004){G.cam.near=nn;G.cam.updateProjectionMatrix()}}const sx=Math.round(c.x/4)*4,sz=Math.round(c.z/4)*4,gy=Math.max(G.SEA,G.H(sx,sz)),cy=Math.min(c.y,gy+25);G.sun.position.set(sx+s.x*120,cy+s.y*120,sz+s.z*120);G.sun.target.position.set(sx,cy,sz);
    G.U.flash.value=Math.max(0,G.U.flash.value-dt*.3);G.menuView=!['play','intro','pause','brief'].includes(state);bodyStamp();G.render()}
}
function waveBanner(n){const t=cur.tac;const msg={phalanx:['The phalanx advances','Shields locked, spears levelled. Their archers are drawing.'],legion:['The cohorts advance','Expect a volley of javelins before they charge.'],shieldwall:['Shield wall','They are locking shields and pushing forward.'],
  horde:['Riders on the horizon','Skirmishers circling. Watch your flanks.'],knights:['Men-at-arms advancing','Their archers will loose first.'],volley:['The enemy line is marching','Drums beating. They will halt and present.'],skirmish:['Skirmishers advancing','They are moving from cover to cover.'],
  trench:['Incoming!','Barrage on our line — keep your head down.'],maneuver:['Contact front','Enemy squads bounding forward under covering fire.'],guerrilla:['Ambush!','They are in the tree line. Find them.']}[t]||['Here they come',''];
  banner(n>1?`Wave ${n}`:msg[0],n>1?msg[0]+'. '+msg[1]:msg[1]);if(cur.era<=1)AU.horn(0,2,-80);if(t==='volley')setTimeout(()=>AU.drum(0,1,-80,true),600)}

/* ---------------- input ---------------- */
addEventListener('keydown',e=>{
  if(rebinding){e.preventDefault();const r=rebinding;rebinding=null;if(e.code!=='Escape'){let def;for(const[,L]of ACTS)for(const[i,,d,ph]of L)if(i===r.id)def=physOf(d,ph);if(e.code===def)delete G.set.binds[r.id];else G.set.binds[r.id]=e.code;saveSet()}controls(r.from);return}
  if(state==='play'&&e.code===(G.set.binds.help||'KeyH')&&!e.repeat){helpCard();return}
  const codes=mapKey(e.code);if(codes.length>1||codes[0]!==e.code){for(const c of codes)dispatchKey(c,e);e.preventDefault();return}
  dispatchKey(e.code,e)});
let cHold=0;
function dispatchKey(code,e0){const e={code,repeat:e0.repeat,preventDefault:()=>e0.preventDefault()};
  if(state==='intro'&&!G.introPlay){if(['Space','Enter','Escape'].includes(e.code)){e.preventDefault();G.skipIntro()}return}
  if(state==='intro'&&G.introPlay&&!G.carrier&&(e.code==='Escape'||e.code==='Space')){e.preventDefault();G.skipIntro();return}
  if(state!=='play'&&!G.introPlay){if(e.code==='Escape'&&state==='pause'){hideOv();state='play';lock()}return}
  if(e.code==='Enter'&&!e.repeat&&state==='play'&&G.battle&&G.battle.camp){moveUp();return}
  if(e.code==='KeyE'&&!e.repeat&&G.interact()){G.keys.KeyE=false;return}
  G.keys[e.code]=true;
  const a={KeyR:'reload',Digit1:'slot0',Digit2:'slot1',KeyG:'grenade',KeyT:'melee',KeyC:'crouch',KeyZ:'prone',KeyX:'bandage'}[e.code];if(a&&!e.repeat)G.playerAction(a);
  // crouch: tap to crouch, keep it held to go on down to prone
  if(e.code==='KeyC'&&!e.repeat){const n=++cHold;setTimeout(()=>{if(n===cHold&&G.keys.KeyC&&state==='play'&&P.stance===1)G.playerAction('prone')},380)}
  if(e.code==='Tab'&&!e.repeat)G.playerAction('fmode');
  // F: aim down the sights, or look through the scope, until pressed again (on foot only: in aircraft F is the missile key)
  if(e.code==='KeyF'&&!e.repeat&&!P.ride&&!G.plf&&!(G.fpAnim&&G.fpAnim.busy()))G.mouse.r=!G.mouse.r;
  if(e.code==='KeyY'&&!e.repeat&&G.rank)G.rank.cmd();
  if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();
}
addEventListener('keyup',e=>{for(const c of mapKey(e.code))G.keys[c]=false});
addEventListener('blur',()=>{for(const k in G.keys)G.keys[k]=false;G.mouse.l=G.mouse.r=false;if(state==='play')pauseMenu()});
addEventListener('mousedown',e=>{if(state==='intro'&&!document.pointerLockElement){lock();return}if(state!=='play'&&!G.introPlay)return;if(!document.pointerLockElement){lock();return}if(e.button===0){G.mouse.l=true;G.mouse.pressed=true}if(e.button===2){if(G.set.adsHold)G.mouse.r=true;else G.mouse.r=!G.mouse.r}});
addEventListener('mouseup',e=>{if(e.button===0)G.mouse.l=false;if(e.button===2&&G.set.adsHold)G.mouse.r=false});
addEventListener('contextmenu',e=>{if(state==='play')e.preventDefault()});
addEventListener('wheel',e=>{if(state==='play')G.playerAction('swap')},{passive:true});
addEventListener('mousemove',e=>{if(!document.pointerLockElement)return;if(state==='play'&&G.drill&&G.drill.mouse(e.movementX))return;if(state==='play'&&G.fpAnim&&G.fpAnim.mouse(e.movementX,e.movementY))return;if(state==='play'||G.introPlay)G.look(e.movementX,e.movementY);else if(state==='intro')G.introLook(e.movementX,e.movementY)});
LN.init({overlay:h=>{$('ovp').classList.remove('wide');overlay(h)},hide:hideOv,esc,fmt,span,battlesOf,choose:i=>chooseDiv(i)});
window.NML={life:(i,id,sel,xp)=>{G.div=G.divisionsFor(WARS[i]).find(d=>d.id===id)||null;LIFE=newLife(i,sel==null?-1:sel);if(xp)LIFE.rank={xp,rk:0,on:true};return deploy(i)},lifeState:()=>LIFE,lifeEnd:w=>end(w),leave:()=>leave(()=>{}),moveUp:()=>moveUp(),pick:i=>chooseDiv(i),deploy:(i,k)=>deploy(i,k),div:(i,id,k)=>{G.div=G.divisionsFor(WARS[i]).find(d=>d.id===id)||null;return deploy(i,k)},battles:i=>battlesOf(WARS[i]).map(b=>b.n),cur:()=>cur,divs:i=>G.divisionsFor(WARS[i]).map(d=>d.id+':'+d.b+':'+d.n),start:()=>start(),wars:WARS,G,state:()=>state,toMenu:()=>toMenu(),menuWar:()=>menuWar};
boot().catch(err=>{console.error(err);$('ldt').textContent='Something went wrong while loading: '+err.message});
})();
