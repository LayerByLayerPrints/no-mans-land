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
const DEF={q:'medium',diff:'regular',sens:1,adsSens:.8,fov:75,vol:.8,inv:false,adsHold:true,bob:1,binds:{}};
// rebindable controls: each action has a default key; a rebind maps the new physical key onto the default so every system keeps working
const ACTS=[['Movement',[['fwd','Move forward','KeyW'],['back','Move back','KeyS'],['left','Strafe left','KeyA'],['right','Strafe right','KeyD'],['sprint','Sprint / hold breath when aiming','ShiftLeft'],['jump','Jump / climb / vault','Space'],['crouch','Crouch','KeyC'],['prone','Go prone','KeyZ'],['leanL','Lean left','KeyQ'],['leanR','Lean right / interact / eject','KeyE']]],
  ['Combat',[['reload','Reload','KeyR'],['fmode','Fire mode (auto / semi)','KeyV'],['nade','Grenade','KeyG'],['melee','Melee / bayonet','KeyF'],['w1','Primary weapon','Digit1'],['w2','Sidearm / blade','Digit2'],['strike','Call air strike','KeyB']]],
  ['Aircraft',[['gear','Landing gear','KeyG'],['missile','Missile / rockets','KeyF'],['flare','Flares','KeyX'],['lockm','Air / ground targets','KeyT']]],
  ['Interface',[['help','Show controls','KeyH']]]];
const KEYN=c=>({Space:'Space',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',AltRight:'Right Alt',Tab:'Tab',CapsLock:'Caps Lock',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\'}[c]||c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Num ').replace(/^Arrow/,''));
let KMAP={};function buildKmap(){KMAP={};const used={};for(const[,L]of ACTS)for(const[id,,def]of L){const k=G.set.binds[id]||def;(used[k]=used[k]||[]).push(def);}
  for(const k in used)KMAP[k]=[...new Set(used[k])];for(const[,L]of ACTS)for(const[id,,def]of L){const k=G.set.binds[id];if(k&&k!==def&&!KMAP[def])KMAP[def]=[]}}
const mapKey=c=>KMAP[c]||[c];
G.set=Object.assign({},DEF);try{Object.assign(G.set,JSON.parse(localStorage.getItem('nml-settings')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('nml-settings',JSON.stringify(G.set))}catch(e){}buildKmap()};buildKmap();
const DIFF={recruit:{spread:1.7,dmg:.55},regular:{spread:1,dmg:1},veteran:{spread:.72,dmg:1.35},realistic:{spread:.62,dmg:2.6,hard:1,regen:.25}};
const applySet=()=>{G.diff=DIFF[G.set.diff]||DIFF.regular;document.body.classList.toggle('hard',!!G.diff.hard);AU.setVol(G.set.vol);G.resize&&G.R&&G.resize()};

/* ---------------- boot ---------------- */
let state='boot',cur=null,menuT=0;G.time=0;G.timeScale=1;G.stats={};
const load=(t,p)=>{$('ld').style.display='grid';$('ldt').textContent=t;$('ldb').style.width=Math.round(p*100)+'%'};
const loaded=()=>{$('ld').style.display='none'};
async function boot(){
  applySet();load('Preparing textures',.1);await new Promise(r=>setTimeout(r,30));
  G.initRenderer($('game'));A.makeTextures();G.initFX();
  load('Building the first battlefield',.4);
  const bd=['World War I','Napoleonic Wars','Hundred Years\' War','World War II','American Civil War','Vietnam War','Punic Wars'];
  const w=WARS.find(x=>x.n===pick(bd))||WARS[0];await backdrop(w);
  loaded();state='menu';$('menu').classList.add('on');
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
  $('cards').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)chooseDiv(+b.dataset.go)});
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
  <button data-go="${w.i}">Choose division <span aria-hidden="true">→</span></button></article>`}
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
  <label>Graphics quality<select id="sq"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
  <label>Difficulty<select id="sd"><option value="recruit">Recruit</option><option value="regular">Regular</option><option value="veteran">Veteran</option><option value="realistic">Realistic (no crosshair, a few hits kill)</option></select></label>
  <label>Mouse sensitivity <output id="osn">${s.sens.toFixed(2)}</output><input type="range" id="ssn" min=".3" max="2.5" step=".05" value="${s.sens}"></label>
  <label>Field of view <output id="ofv">${s.fov}°</output><input type="range" id="sfv" min="60" max="100" step="1" value="${s.fov}"></label>
  <label>Volume <output id="ovl">${Math.round(s.vol*100)}%</output><input type="range" id="svl" min="0" max="1" step=".05" value="${s.vol}"></label>
  <label>Aiming sensitivity <output id="oas">${s.adsSens.toFixed(2)}</output><input type="range" id="sas" min=".3" max="1.5" step=".05" value="${s.adsSens}"></label>
  <label>Head bob <output id="obb">${Math.round(s.bob*100)}%</output><input type="range" id="sbb" min="0" max="1" step=".05" value="${s.bob}"></label>
  <label class="chk"><input type="checkbox" id="siv" ${s.inv?'checked':''}> Invert mouse Y</label>
  <label class="chk"><input type="checkbox" id="sah" ${s.adsHold?'checked':''}> Hold right mouse to aim (off: click to toggle)</label></div>
  <p class="note">Graphics quality changes grass density and shadow detail on the next battlefield you load.</p>
  <div class="row"><button id="sok">Done</button><button class="ghost" id="skb">Controls and key bindings</button></div>`);
  $('sq').value=s.q;$('sd').value=s.diff;$('sas').oninput=e=>{s.adsSens=+e.target.value;$('oas').textContent=s.adsSens.toFixed(2)};$('sbb').oninput=e=>{s.bob=+e.target.value;$('obb').textContent=Math.round(s.bob*100)+'%'};
  $('skb').onclick=()=>{s.q=$('sq').value;s.diff=$('sd').value;s.inv=$('siv').checked;s.adsHold=$('sah').checked;saveSet();controls(from)};
  $('ssn').oninput=e=>{s.sens=+e.target.value;$('osn').textContent=s.sens.toFixed(2)};$('sfv').oninput=e=>{s.fov=+e.target.value;$('ofv').textContent=s.fov+'°'};
  $('svl').oninput=e=>{s.vol=+e.target.value;$('ovl').textContent=Math.round(s.vol*100)+'%';AU.setVol(s.vol)};
  $('sok').onclick=()=>{s.q=$('sq').value;s.diff=$('sd').value;s.inv=$('siv').checked;s.adsHold=$('sah').checked;saveSet();applySet();if(from==='pause')pauseMenu();else hideOv()};
}
let rebinding=null;
function controls(from){const b=G.set.binds;const row=([id,n,def])=>`<div class="kb"><span>${esc(n)}</span><button type="button" class="key${b[id]?' mod':''}" data-id="${id}">${esc(KEYN(b[id]||def))}</button></div>`;
  overlay(`<h2>Controls</h2><p class="note">Click a key, then press the new one. Esc cancels. Mouse: left fires, right aims, wheel swaps weapons.</p>
  <div class="kbs">${ACTS.map(([g,L])=>`<section><h4>${esc(g)}</h4>${L.map(row).join('')}</section>`).join('')}</div>
  <div class="row"><button id="kok">Done</button><button class="ghost" id="krs">Reset to defaults</button></div>`);$('ovp').classList.add('wide');
  $('ovp').querySelector('.kbs').onclick=e=>{const k=e.target.closest('[data-id]');if(!k)return;document.querySelectorAll('.key.wait').forEach(x=>x.classList.remove('wait'));k.classList.add('wait');k.textContent='Press a key…';rebinding={id:k.dataset.id,from}};
  $('krs').onclick=()=>{G.set.binds={};saveSet();controls(from)};$('kok').onclick=()=>{rebinding=null;$('ovp').classList.remove('wide');if(from==='pause')pauseMenu();else settings(from)}}
G.keyName=id=>{for(const[,L]of ACTS)for(const[i,,def]of L)if(i===id)return KEYN(G.set.binds[id]||def);return id};
function helpCard(){const el=$('khelp');if(el){el.remove();return}const d=document.createElement('div');d.id='khelp';const k=G.keyName;
  d.innerHTML=`<b>Controls</b><span>${k('fwd')}${k('left')}${k('back')}${k('right')}</span>move<span>${k('sprint')}</span>sprint · hold breath<span>${k('jump')}</span>jump · vault<span>${k('crouch')} / ${k('prone')}</span>crouch / prone<span>${k('leanL')} / ${k('leanR')}</span>lean<span>${k('reload')}</span>reload<span>${k('fmode')}</span>fire mode<span>${k('nade')}</span>grenade<span>${k('melee')}</span>melee<span>${k('w1')} / ${k('w2')}</span>weapons<span>${k('leanR')}</span>use · board<span>${k('strike')}</span>air strike<span>${k('help')}</span>hide`;document.body.appendChild(d)}
function overlay(h){$('ovp').innerHTML=h;$('ov').style.display='grid'}
function hideOv(){$('ov').style.display='none'}

/* ---------------- deploy and battle flow ---------------- */
let wavePause=0,introT=0,picks=[],battleSel=-1,lastWarSel=-1;
/* real battles: pick one (or the chosen one), and the operation your arm of service carried out there */
const BATS=window.NMLBAT||{};const battlesOf=w=>BATS[w.n]||[];
const ROLEFB={snp:['inf'],mg:['inf'],lt:['inf'],sharp:['snp','inf'],mech:['arm','inf'],tank:['arm'],arm:['tank'],door:['air','para'],aa:['art'],mar:['inf'],para:['inf'],char:['cav'],arch:['inf']};
function opFor(b,id){const o=b.o||{};if(o[id])return o[id];for(const r of ROLEFB[id]||[])if(o[r])return o[r];return o._||b.n+'|Hold the line through three waves.'}
function battleWar(i,pickK){const w=WARS[i],BL=battlesOf(w);if(!BL.length)return w;
  const k=pickK!=null&&pickK>=0&&pickK<BL.length?pickK:Math.floor(Math.random()*BL.length),b=BL[k];
  const op=opFor(b,G.div&&G.div.id||'inf').split('|');
  return Object.assign({},w,{base:w,bi:k,battle:b,bn:b.n,by:b.y,p:b.p,d:b.d,t:b.t||w.t,tod:b.tod||w.tod,wx:b.wx===undefined?w.wx:b.wx,tac:b.tac||w.tac,opn:op[0],opo:op[1]||'Hold the line through three waves.'})}
const yr=w=>w.battle?fmt(w.by):span(w);
function chooseDiv(i){const w=WARS[i],L=G.divisionsFor(w),BL=battlesOf(w);if(lastWarSel!==i){battleSel=-1;lastWarSel=i}
  overlay(`<span class="yrs">${esc(span(w))} · ${esc(w.p)}</span><h2>Choose your division</h2><p>${esc(w.n)}. Each choice changes how you get to the battle, where you fight from and what you carry.</p>
   ${BL.length?`<label class="bsel">Battlefield <select id="bsel"><option value="-1">Random battle</option>${BL.map((b,k)=>`<option value="${k}"${k===battleSel?' selected':''}>${esc(b.n)} · ${esc(fmt(b.y))}</option>`).join('')}</select></label>`:''}
   <div class="divs">${L.map((d,k)=>`<button type="button" class="dv" data-k="${k}"><canvas class="pv" width="240" height="300" aria-hidden="true"></canvas><span class="db">${esc(d.b)}</span><b>${esc(d.n)}</b><span class="dd">${esc(d.d)}</span><small>${esc(d.tr)}<br>${esc(d.kit||d.wn)}</small></button>`).join('')}</div>
   <div class="row"><button class="ghost" id="back">Back to the timeline</button></div>`);
  {const bs=$('bsel');if(bs){if(battleSel<0)bs.value='-1';bs.onchange=()=>{battleSel=+bs.value}}}
  $('ovp').classList.add('wide');$('ovp').querySelector('.divs').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;stopPv();G.div=L[+b.dataset.k];$('ovp').classList.remove('wide');deploy(i)};
  $('back').onclick=()=>{$('ovp').classList.remove('wide');hideOv();stopPv()};const f=$('ovp').querySelector('.dv');f&&f.focus();
  requestAnimationFrame(()=>previews(w,L))}
/* division previews: your soldier and kit, lit like a studio portrait; the hovered card turns slowly */
let PV=null,pvRAF=0;function stopPv(){cancelAnimationFrame(pvRAF);pvRAF=0}
function pvInit(){if(PV)return PV;const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(240,300,false);r.setPixelRatio(1);r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(25,240/300,.1,50);cam.position.set(0,1.6,2.25);cam.lookAt(0,1.47,0);
  const key=new THREE.DirectionalLight(0xfff1dd,2.4);key.position.set(2.5,4,3);key.castShadow=true;key.shadow.mapSize.set(512,512);const sc2=key.shadow.camera;sc2.left=sc2.bottom=-1.5;sc2.right=sc2.top=1.5;sc.add(key);
  const rim=new THREE.DirectionalLight(0xbcd2ff,1.6);rim.position.set(-3,2.5,-3);sc.add(rim);sc.add(new THREE.HemisphereLight(0xdfe6f0,0x3a3328,.75));const face=new THREE.DirectionalLight(0xffeedd,1.1);face.position.set(.6,1.7,3);sc.add(face);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(1.1,40),new THREE.ShadowMaterial({opacity:.35}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
  return PV={r,sc,cam,cur:null}}
function pvPose(J,role){const d=Math.PI/180;const set=(j,x,y,z)=>{if(J[j])J[j].rotation.set(x*d,y*d,z*d)};
  if(role==='melee'||role==='spear'){set('rsh',-20,0,8);set('rel',-35,0,0);set('lsh',-35,15,-10);set('lel',-40,0,0)}
  else if(role==='archer'){set('lsh',-15,0,-8);set('lel',-20,0,0);set('rsh',-10,0,8);set('rel',-25,0,0)}
  else{set('rsh',-38,-6,10);set('rel',-70,0,0);set('lsh',-52,30,-8);set('lel',-62,0,0)}
  set('lth',-4,0,-3);set('rth',3,0,3);set('lkn',6,0,0);set('rkn',3,0,0);set('neck',-4,0,0)}
function pvModel(w,d){pvInit();const m=G.previewSoldier(w,d);const g=new THREE.Group();m.root.position.set(0,0,0);m.root.rotation.set(0,0,0);g.add(m.root);m.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});return g}
function previews(w,L){const P0=pvInit();const cvs=[...document.querySelectorAll('#ovp .dv canvas.pv')];const models=[];
  cvs.forEach((c,k)=>{const g=pvModel(w,L[k]);models.push(g);P0.sc.add(g);g.rotation.y=-.5;P0.r.render(P0.sc,P0.cam);c.getContext('2d').drawImage(P0.r.domElement,0,0);P0.sc.remove(g)});
  let hov=-1,t0=performance.now();document.querySelectorAll('#ovp .dv').forEach((b,k)=>{b.onmouseenter=b.onfocus=()=>{hov=k;t0=performance.now()};b.onmouseleave=b.onblur=()=>{if(hov===k)hov=-1}});
  stopPv();const loop=()=>{pvRAF=requestAnimationFrame(loop);if(!document.querySelector('#ovp .dv')){stopPv();return}if(hov<0)return;const g=models[hov];P0.sc.add(g);g.rotation.y=-.5+(performance.now()-t0)/1000*.7;P0.r.render(P0.sc,P0.cam);const c=cvs[hov].getContext('2d');c.clearRect(0,0,240,300);c.drawImage(P0.r.domElement,0,0);P0.sc.remove(g)};loop()}
async function deploy(i,keepK){
  AU.init();G.clearVehicles();cur=battleWar(i,keepK!=null?keepK:battleSel);state='loading';$('menu').classList.remove('on');hideOv();load('Travelling to '+(cur.battle?cur.p+', '+fmt(cur.by):fmt(cur.s)),.05);
  await G.build(cur,s=>load(s,{'Shaping the ground':.2,'Laying out the battlefield':.35,'Raising the terrain':.6,'Planting vegetation':.8,'Ready':1}[s]||.5));
  G.clearUnits();G.squads=[];G.battle={};picks.forEach(p=>G.world.remove(p.g));picks=[];
  const tac=cur.tac;let sx=0,sz=41;if(tac==='trench'){const t=G.L().trenches[0];sx=2;sz=G.trenchZ(t,2)-.72}else if(tac==='volley'){sx=1.2;sz=36}
  const ps=G.roleSpawn(cur,{x:sx,z:sz});G.spawnPlayer(ps.x,ps.z,0);G.setupAllies();G.setupVehicles(cur,{x:sx,z:sz});G.setupRole(cur,{x:sx,z:sz});
  G.stats={shots:0,hits:0,kills:0,heads:0,long:0,t:0,waves:0};G.battle={wave:0};wavePause=6;
  loaded();state='brief';$('hud').classList.add('on');$('hud').classList.add('dim');
  AU.ambient(cur.t,cur.tod,cur.wx,cur.era);
  const E=ERAS[cur.era],W=WEAPONS[G.pw()],M=MELEE[G.pm()],D=G.div,post=P.ride&&P.ride.obj&&P.ride.obj.name;
  overlay(`<span class="yrs">${esc(cur.n)} · ${esc(yr(cur))} · ${esc(cur.p)}</span><h2>${esc(cur.bn||cur.n)}</h2><p>${esc(cur.d)}</p>${cur.opn?`<h4>Your operation: ${esc(cur.opn)}</h4><p>${esc(cur.opo)}</p>`:''}
   <h4>${esc(TACN[tac])}</h4><p>${esc(TACTIC[tac])}</p>
   <dl class="kit">${D?`<dt>Division</dt><dd>${esc(D.b)} · ${esc(D.n)}</dd><dt>Transport</dt><dd>${esc(D.tr)}</dd>`:''}${post?`<dt>Your post</dt><dd>${esc(post[0].toUpperCase()+post.slice(1))}</dd>`:''}<dt>Weapon</dt><dd>${esc(W.n)}${W.mag>1?`, ${W.mag}-round`:''}${E.w==='musket'?' — about five seconds to reload':''}${E.w==='bow'?' — hold to draw, release to loose':''}</dd><dt>Sidearm</dt><dd>${esc(M.n)}</dd>${cur.era>=4?'<dt>Grenades</dt><dd>2 per wave</dd>':''}<dt>Objective</dt><dd>${cur.opo?esc(cur.opo.replace(/\.$/,''))+'. Three waves.':P.off?'Support the troops ashore through three waves':'Hold the line through three waves'}</dd><dt>Nearby</dt><dd>${esc(NEARBY[cur.era](cur))}</dd></dl>
   <p class="keys"><kbd>WASD</kbd> move <kbd>Shift</kbd> sprint <kbd>Space</kbd> jump or climb <kbd>C</kbd> crouch <kbd>Z</kbd> prone <kbd>Q</kbd>/<kbd>E</kbd> lean <kbd>R</kbd> reload <kbd>1</kbd>/<kbd>2</kbd> weapons <kbd>F</kbd> melee${cur.era>=4?' <kbd>G</kbd> grenade':''} <kbd>E</kbd> man guns, ride and drive · right-click to aim${cur.era<=1?' or block':''}</p>
   <div class="row"><button id="go">Deploy</button><button class="ghost" id="back">Back to the timeline</button></div>`);
  $('go').onclick=start;$('back').onclick=toMenu;$('go').focus();
}
function lock(){try{const r=G.R.domElement.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function start(){AU.init();hideOv();lock();state='intro';$('hud').classList.add('dim');$('lb').classList.add('on');
  const cap=G.startIntro(cur,{x:P.x,z:P.z},()=>{$('icap').className='';$('lb').classList.remove('on');state='play';$('hud').classList.remove('dim');introT=0;G.U.fade.value=1;
    const c=$('card');c.innerHTML=`<b>${esc(cur.bn||cur.n)}</b><span>${esc(cur.opn?cur.opn+' · ':'')}${esc(cur.p)}</span><small>${esc(yr(cur))}</small>`;c.className='show'});
  const ic=$('icap');ic.querySelector('b').textContent=cap[0];ic.querySelector('span').textContent=cap[1];ic.querySelector('em').textContent=`${cur.p} · ${cur.battle?fmt(cur.by):fmt(cur.s)}`;ic.className='show'}
function pauseMenu(){state='pause';overlay(`<h2>Paused</h2><p>${esc(cur.bn||cur.n)}${cur.opn?' · '+esc(cur.opn):''} · wave ${Math.max(1,G.battle.wave||1)} of 3</p><div class="row"><button id="res">Resume</button><button class="ghost" id="set">Settings</button><button class="ghost" id="back">Retreat to the timeline</button></div>`);
  $('res').onclick=()=>{hideOv();state='play';lock()};$('set').onclick=()=>settings('pause');$('back').onclick=toMenu}
function end(win){state='end';G.muteVehicles();if(document.pointerLockElement)document.exitPointerLock();const s=G.stats,acc=s.shots?Math.round(s.hits/s.shots*100)+'%':'—',m=Math.floor(s.t/60),sec=String(Math.floor(s.t%60)).padStart(2,'0');
  overlay(`<span class="yrs">${esc(cur.bn?cur.bn+' · '+cur.n:cur.n)} · ${esc(yr(cur))}</span><h2>${win?(cur.opn?'Operation complete':'The line held'):'Killed in action'}</h2>${cur.opn?`<p>${esc(cur.opn)}</p>`:''}<p>${win?'All three waves were driven back.':`You fell during wave ${Math.max(1,G.battle.wave)} of 3.`}</p>
  <div class="stats"><div><b>${s.kills}</b><span>Enemies downed</span></div><div><b>${s.heads}</b><span>Headshots</span></div><div><b>${acc}</b><span>Accuracy</span></div><div><b>${s.long?Math.round(s.long)+' m':'—'}</b><span>Longest kill</span></div><div><b>${win?3:Math.max(0,G.battle.wave-1)}</b><span>Waves held</span></div><div><b>${m}:${sec}</b><span>Time in the field</span></div></div>
  <div class="row"><button id="again">Fight again</button>${cur.battle?'<button class="ghost" id="nextb">Another battle</button>':''}<button class="ghost" id="back">Back to the timeline</button></div>`);
  const wi=WARS.indexOf(cur.base||cur);$('again').onclick=()=>deploy(wi,cur.bi);if($('nextb'))$('nextb').onclick=()=>deploy(wi,-1);$('back').onclick=toMenu}
async function toMenu(){hideOv();if(document.pointerLockElement)document.exitPointerLock();$('hud').classList.remove('on');AU.stopAmbient();state='loading';load('Returning to the timeline',.3);await backdrop(menuWar||WARS[0]);loaded();state='menu';$('menu').classList.add('on')}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='play'&&P.alive)pauseMenu()});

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
  if(P.alive&&Math.hypot(k.x-P.x,k.z-P.z)<1.5){const W=WEAPONS[G.pw()];if(k.type==='ammo'){const n=W.type==='bow'?10:Math.max(W.mag*2,6);P.res+=n;if(cur.era>=4&&P.gren<3)P.gren++;feed(`+${n} ${W.type==='bow'||W.type==='xbow'?'arrows':'rounds'}`,'p')}else{P.hp=Math.min(100,P.hp+40);feed('Field dressing applied','p')}AU.pickup();G.world.remove(k.g);picks.splice(i,1)}
  else if(k.t>90){G.world.remove(k.g);picks.splice(i,1)}}}

/* ---------------- HUD ---------------- */
function feed(s,c){if(!s)return;const d=document.createElement('div');d.className=c||'';d.textContent=s;$('feed').prepend(d);setTimeout(()=>d.classList.add('out'),3500);setTimeout(()=>d.remove(),4200);while($('feed').children.length>6)$('feed').lastChild.remove()}
function hitmark(kill,head){const h=$('hm');h.className=(kill?'kill ':'')+(head?'head':'');void h.offsetWidth;h.classList.add('go')}
function banner(t,s,d=3.2){const b=$('banner');b.querySelector('h2').textContent=t;b.querySelector('p').textContent=s||'';b.classList.add('on');$('lb').classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>{b.classList.remove('on');$('lb').classList.remove('on')},d*1000)}
G.banner=banner;
const comp=$('cstrip');{let h='';for(let d=-360;d<=720;d+=15){const n=((d%360)+360)%360,lab={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'}[n];h+=`<span style="left:${(d+360)*3}px" class="${lab?'l':''}">${lab||(n%45?'':n)}</span>`}comp.innerHTML=h}
const allyPool=[];const pv=new V3();
let hbT=0;
function hud(dt){
  const W=WEAPONS[G.pw()];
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
  // grenade warning
  let gw='';for(const g of G.grenades){if(g.type!=='frag')continue;const d=Math.hypot(g.x-P.x,g.z-P.z);if(d>10)continue;const ang=Math.atan2(g.x-P.x,g.z-P.z),rel=G.angDiff(P.yaw+Math.PI,ang);gw+=`<i style="transform:rotate(${-rel*180/Math.PI}deg) translateY(-110px)"><b style="transform:rotate(${rel*180/Math.PI}deg)">!</b></i>`}
  $('nade').innerHTML=gw;
  // objective
  const B=G.battle,left=G.enemiesLeft();
  $('ow').textContent=B.wave?`Wave ${B.wave} of 3`:'Hold the line';
  $('oi').textContent=B.wave?(left?`${left} enem${left===1?'y':'ies'} on the field`:(B.wave<3?`Next wave in ${Math.ceil(Math.max(0,wavePause))} s`:'')):`Enemy approaching in ${Math.ceil(Math.max(0,wavePause))} s`;
  // prompt
  let pr=G.prompt||'';if(pr){}else if(R){}else if(P.mag===0&&P.res>0&&!mel&&st==='ready'&&W.type!=='bow')pr='Press R to reload';else if(P.mag===0&&P.res===0&&!mel&&W.type!=='bow')pr='Out of ammunition — switch to '+P.melee.n.toLowerCase();
  $('prompt').textContent=pr;
  // post effects
  G.U.hurt.value=Math.max(0,G.U.hurt.value-dt*1.1);G.U.lowhp.value=P.alive?clamp(1-P.hp/38,0,1):1;G.U.supp.value=P.supp||0;
  if(P.alive&&P.hp<30){hbT-=dt;if(hbT<=0){hbT=.85;AU.heart()}}
  if(!G.POST){$('vig').style.opacity=Math.min(1,G.U.hurt.value+G.U.lowhp.value*.5)}
}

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
  requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;if(state==='boot')return;
  dt*=G.timeScale;
  if(state==='play'||state==='menu'){G.time+=dt;if(G._cmist&&performance.now()-(G._cmT||0)>250){G._cmist.style.display='none';G._cm=0}G.windU.value=G.time;G.updateFoam&&G.updateFoam(G.time)}
  if(state==='play'){
    G.stats.t+=dt;introT+=dt;G.U.fade.value=Math.max(0,1-introT/1.2);if(introT>6)$('card').className='';
    G.updatePlayer(dt);G.updateUnits(dt);G.updateVehicles(dt);G.updateBattle(dt);G.updateFX(dt);updatePicks(dt);ambience(dt);
    const B=G.battle;
    if(B.wave===0){wavePause-=dt;if(wavePause<=0){G.startWave(1);waveBanner(1)}}
    else if(G.enemiesLeft()===0&&state==='play'&&P.alive){if(B.wave>=3){if(!B.done){B.done=1;banner('Victory','The enemy has been driven from the field',3);setTimeout(()=>{if(state==='play')end(true)},3200)}}
      else{if(!B.clear){B.clear=1;wavePause=10;G.stats.waves=B.wave;banner(`Wave ${B.wave} repelled`,'Resupplying. Reinforcements are moving up.');P.res=Math.max(P.res,WEAPONS[G.pw()].res);if(cur.era>=4)P.gren=Math.max(P.gren,2);P.hp=Math.min(100,P.hp+30)}
        wavePause-=dt;if(wavePause<=0){B.clear=0;G.startWave(B.wave+1);waveBanner(B.wave)}}}
    hud(dt);
  }else if(state==='intro'){G.time+=dt;G.windU.value=G.time;G.updateFoam&&G.updateFoam(G.time);G.updateUnits(dt);G.updateIntro(dt);G.updateFX(dt);ambience(dt)
  }else if(state==='menu'||state==='brief'){
    if(state==='menu'){G.time+=0;menuT+=dt;G.updateUnits(dt*.9);G.updateFX(dt);camA+=dt*.025;const r=16;G.cam.position.set(Math.sin(camA)*r,G.H(Math.sin(camA)*r,40-Math.cos(camA)*4)+2.4+Math.sin(menuT*.3)*.4,40-Math.cos(camA)*4+2);G.cam.rotation.set(-.05,Math.PI*0+Math.sin(camA*.7)*.6,0);G.cam.fov=60;G.cam.updateProjectionMatrix();AU.listener(G.cam.position.x,2,G.cam.position.z,0)}
    else{G.time+=dt;G.windU.value=G.time;G.updateFoam&&G.updateFoam(G.time);G.updateFX(dt);G.updateUnits(dt);G.updatePlayer(0.0001);G.cam.position.set(P.x,P.y+P.eye,P.z);G.cam.rotation.set(0,P.yaw,0);G.cam.fov=72;G.cam.updateProjectionMatrix()}
  }
  if(G.world){G.sky.position.copy(G.cam.position);G.sky.material.uniforms.time.value=G.time;
    const c=G.cam.position,s=G.sunDir;{const ah=c.y-Math.max(G.SEA,G.H(c.x,c.z)),nn=ah>12?Math.min(.18,.03+(ah-12)/900):.03;if(Math.abs(G.cam.near-nn)>.004){G.cam.near=nn;G.cam.updateProjectionMatrix()}}const sx=Math.round(c.x/4)*4,sz=Math.round(c.z/4)*4,gy=Math.max(G.SEA,G.H(sx,sz)),cy=Math.min(c.y,gy+25);G.sun.position.set(sx+s.x*120,cy+s.y*120,sz+s.z*120);G.sun.target.position.set(sx,cy,sz);
    G.U.flash.value=Math.max(0,G.U.flash.value-dt*.3);G.render()}
}
function waveBanner(n){const t=cur.tac;const msg={phalanx:['The phalanx advances','Shields locked, spears levelled. Their archers are drawing.'],legion:['The cohorts advance','Expect a volley of javelins before they charge.'],shieldwall:['Shield wall','They are locking shields and pushing forward.'],
  horde:['Riders on the horizon','Skirmishers circling. Watch your flanks.'],knights:['Men-at-arms advancing','Their archers will loose first.'],volley:['The enemy line is marching','Drums beating. They will halt and present.'],skirmish:['Skirmishers advancing','They are moving from cover to cover.'],
  trench:['Incoming!','Barrage on our line — keep your head down.'],maneuver:['Contact front','Enemy squads bounding forward under covering fire.'],guerrilla:['Ambush!','They are in the tree line. Find them.']}[t]||['Here they come',''];
  banner(n>1?`Wave ${n}`:msg[0],n>1?msg[0]+'. '+msg[1]:msg[1]);if(cur.era<=1)AU.horn(0,2,-80);if(t==='volley')setTimeout(()=>AU.drum(0,1,-80,true),600)}

/* ---------------- input ---------------- */
addEventListener('keydown',e=>{
  if(rebinding){e.preventDefault();const r=rebinding;rebinding=null;if(e.code!=='Escape'){let def;for(const[,L]of ACTS)for(const[i,,d]of L)if(i===r.id)def=d;if(e.code===def)delete G.set.binds[r.id];else G.set.binds[r.id]=e.code;saveSet()}controls(r.from);return}
  if(state==='play'&&e.code===(G.set.binds.help||'KeyH')&&!e.repeat){helpCard();return}
  const codes=mapKey(e.code);if(codes.length>1||codes[0]!==e.code){for(const c of codes)dispatchKey(c,e);e.preventDefault();return}
  dispatchKey(e.code,e)});
function dispatchKey(code,e0){const e={code,repeat:e0.repeat,preventDefault:()=>e0.preventDefault()};
  if(state==='intro'&&!G.introPlay){if(['Space','Enter','Escape'].includes(e.code)){e.preventDefault();G.skipIntro()}return}
  if(state==='intro'&&G.introPlay&&!G.carrier&&(e.code==='Escape'||e.code==='Space')){e.preventDefault();G.skipIntro();return}
  if(state!=='play'&&!G.introPlay){if(e.code==='Escape'&&state==='pause'){hideOv();state='play';lock()}return}
  if(e.code==='KeyE'&&!e.repeat&&G.interact()){G.keys.KeyE=false;return}
  G.keys[e.code]=true;
  const a={KeyR:'reload',Digit1:'slot0',Digit2:'slot1',KeyG:'grenade',KeyF:'melee',KeyC:'crouch',KeyZ:'prone',ControlLeft:'crouch'}[e.code];if(a&&!e.repeat)G.playerAction(a);
  if(e.code==='KeyV'&&!e.repeat)G.playerAction('fmode');
  if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();
}
addEventListener('keyup',e=>{for(const c of mapKey(e.code))G.keys[c]=false});
addEventListener('blur',()=>{for(const k in G.keys)G.keys[k]=false;G.mouse.l=G.mouse.r=false;if(state==='play')pauseMenu()});
addEventListener('mousedown',e=>{if(state==='intro'&&!document.pointerLockElement){lock();return}if(state!=='play'&&!G.introPlay)return;if(!document.pointerLockElement){lock();return}if(e.button===0){G.mouse.l=true;G.mouse.pressed=true}if(e.button===2){if(G.set.adsHold)G.mouse.r=true;else G.mouse.r=!G.mouse.r}});
addEventListener('mouseup',e=>{if(e.button===0)G.mouse.l=false;if(e.button===2&&G.set.adsHold)G.mouse.r=false});
addEventListener('contextmenu',e=>{if(state==='play')e.preventDefault()});
addEventListener('wheel',e=>{if(state==='play')G.playerAction('swap')},{passive:true});
addEventListener('mousemove',e=>{if(!document.pointerLockElement)return;if(state==='play'||G.introPlay)G.look(e.movementX,e.movementY);else if(state==='intro')G.introLook(e.movementX,e.movementY)});
window.NML={pick:i=>chooseDiv(i),deploy:(i,k)=>deploy(i,k),div:(i,id,k)=>{G.div=G.divisionsFor(WARS[i]).find(d=>d.id===id)||null;return deploy(i,k)},battles:i=>battlesOf(WARS[i]).map(b=>b.n),cur:()=>cur,divs:i=>G.divisionsFor(WARS[i]).map(d=>d.id+':'+d.b+':'+d.n),start:()=>start(),wars:WARS,G,state:()=>state};
boot().catch(err=>{console.error(err);$('ldt').textContent='Something went wrong while loading: '+err.message});
})();
