/* uifx.js: the UI moves. Menus, cards and panels slide and pop in (the styles are in index.html); this file adds what reacts
   to the game: the ammunition count bumps on every shot and blinks when low, the health box flashes red when you are hit, a
   new objective slides in, a new prompt rises into place, and buttons ripple where you press them. In VR the panels in front
   of you (messages, the controls card, the step-by-step cards) grow into place instead of appearing at once.
   Turned off by the system's "reduce motion" setting. */
(function(){
const G=NMLG,$=id=>document.getElementById(id);
const still=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function again(el,c){if(!el||still())return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}
// watch a few HUD pieces for changes
let am='',hp=100,ow='',pr='';
setInterval(()=>{try{
  const a=$('am');if(a){const t=a.textContent;if(t!==am){const n=parseInt(t,10),o=parseInt(am,10);if(!isNaN(n)&&!isNaN(o)&&n!==o)again(a,'uib');am=t;
    const w=G.weap&&G.weap(),low=w&&w.mag>2&&!isNaN(n)&&n<=Math.max(1,Math.floor(w.mag*.2));a.classList.toggle('uilow',!!low)}}
  const h=$('hpn');if(h){const v=parseInt(h.textContent,10);if(!isNaN(v)){if(v<hp-1)again($('vitals'),'uih');hp=v}}
  const o=$('ow');if(o){const t=o.textContent;if(t!==ow){if(ow)again($('obj'),'uin');ow=t}}
  const p=$('prompt');if(p){const t=p.textContent;if(t!==pr){if(t)again(p,'uin');pr=t}}
}catch(e){}},50);
// a ripple where a button is pressed
document.addEventListener('pointerdown',e=>{try{if(still())return;const b=e.target&&e.target.closest&&e.target.closest('button');if(!b)return;const r=b.getBoundingClientRect(),d=document.createElement('span');d.className='uirip';
  d.style.left=(e.clientX-r.left)+'px';d.style.top=(e.clientY-r.top)+'px';b.appendChild(d);setTimeout(()=>d.remove(),600)}catch(x){}},true);

/* ---------------- VR: panels grow into place ---------------- */
const pops=new Map();   // mesh -> {t, s}
function watchVR(dt){const xc=G.vr&&G.vr.cam&&G.vr.cam();if(!xc||!(G.vr.on&&G.vr.on()))return;
  const list=[];xc.children.forEach(c=>{if(c.isMesh&&c.userData&&c.userData.c)list.push(c)});
  if(G.scene)for(const c of G.scene.children)if(c.isMesh&&(c.renderOrder>=31||c.userData.pop)&&c.userData&&c.userData.c)list.push(c);   // the step cards
  for(const m of list){let P_=pops.get(m);const shown=m.visible&&!!m.parent;
    if(!P_){P_={on:false,t:1,k:m.userData.k||''};pops.set(m,P_)}
    const key=m.userData.k||'';if(shown&&(!P_.on||key!==P_.k)){P_.t=0}P_.on=shown;P_.k=key;
    if(P_.t<1){P_.t=Math.min(1,P_.t+dt/.28);const x=P_.t,e=1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);m.scale.setScalar(.6+.4*Math.min(1.06,e))}else if(m.scale.x!==1)m.scale.setScalar(1)}}
const _r=G.render;G.render=function(){try{if(!still())watchVR(1/72)}catch(e){}return _r.apply(this,arguments)};
G.uifx={again};
})();
