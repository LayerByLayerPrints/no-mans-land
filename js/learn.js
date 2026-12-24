/* No Man's Land — the learning side: the real story before and after a battle, short field notes in the lulls,
   a page to study each war, a quick question round, and a journal that remembers what you have found. */
(function(){
const G=NMLG,P=G.P,{WARS,TACTIC}=NMLDATA,{H,TAC,EV,TQ}=NMLHIST;
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let X=null;   // helpers handed over by main.js: overlay, esc, fmt, span, TACN, battlesOf, choose, toMenu
let S={notes:{},wars:{},right:0,asked:0,txt:{}};let sess=new Set(),warN='';try{const r=JSON.parse(localStorage.getItem('nml-learn')||'null');if(r&&r.notes&&r.wars)S=Object.assign(S,r)}catch(e){}
const LDT=window.NMLLIFE?(()=>{let n=0;for(const k in NMLLIFE.T)n+=NMLLIFE.T[k].length;for(const k in NMLLIFE.PEOPLE)n+=NMLLIFE.PEOPLE[k].length;return n})():0;
const save=()=>{try{localStorage.setItem('nml-learn',JSON.stringify(S))}catch(e){}};
const warRec=n=>S.wars[n]||(S.wars[n]={fought:0,best:0,read:0});
const on=()=>G.set.notes!==false;

const css=`#fnote{position:absolute;left:22px;bottom:112px;width:min(330px,42vw);background:rgba(14,16,11,.78);border-radius:8px;padding:12px 14px;opacity:0;transform:translateY(8px);transition:opacity .5s,transform .5s;pointer-events:none}
#fnote.on{opacity:1;transform:none}#fnote b{display:block;font:400 22px/1.1 'Bebas Neue',sans-serif;margin-bottom:3px}#fnote span{display:block;font-size:14px;line-height:1.45}
.hist{margin:0 0 4px}.hist dt{font:400 22px/1.1 'Bebas Neue',sans-serif;color:var(--ink);margin:12px 0 2px}.hist dd{margin:0;color:var(--dim);font-size:15px}
.blist{list-style:none;margin:8px 0 0;padding:0;max-height:300px;overflow:auto;font-size:14px}.blist li{display:grid;grid-template-columns:74px 1fr;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)}.blist em{font-style:normal;color:var(--acc);font-weight:600}.blist small{display:block;color:var(--dim);font-size:13px}
.quiz{margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}.quiz fieldset{border:0;padding:0;margin:0 0 14px}.quiz legend{font-weight:600;padding:0;margin-bottom:8px}.quiz .opts{display:grid;gap:6px}
.quiz .opts button{background:rgba(0,0,0,.35);color:var(--ink);border:1px solid var(--line);text-align:left;font-weight:500;padding:9px 14px}.quiz .opts button:disabled{cursor:default;filter:none;opacity:.6}
.quiz .opts button.ok{border-color:#a9c98a;background:rgba(110,150,80,.35);opacity:1}.quiz .opts button.no{border-color:var(--acc);opacity:1}.quiz .fb{margin:7px 0 0!important;font-size:14px}
.jn{max-height:46vh;overflow:auto;padding-right:6px}.jn p{font-size:14px}.jn b{display:block;color:var(--ink)}.jw{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 14px}.jw button{min-height:36px;padding:0 12px;font-size:13px}
.mode{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:12px 0 6px}.mode label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:8px;cursor:pointer;font-size:13px;color:var(--dim);line-height:1.4}.mode label:has(input:checked){border-color:var(--acc);background:rgba(255,255,255,.05)}.mode input{accent-color:var(--acc);width:18px;height:18px;margin-top:2px;flex:none}.mode b{display:block;color:var(--ink);font-size:15px;margin-bottom:2px}
.card .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}.card .acts button{margin:0}@media(max-height:640px){#fnote{bottom:96px}}`;
{const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);const d=document.createElement('div');d.id='fnote';d.setAttribute('role','status');d.innerHTML='<b></b><span></span>';$('hud').appendChild(d)}

/* ---------------- field notes: one at a time, only in a lull, and each only once per battle ---------------- */
let q=[],seen={},show=0,gap=0,last={};
function note(id,title,text,hold){if(seen[id]||!on())return;sess.add(id);seen[id]=1;q.push({id,title,text,hold:hold||0});if(q.length>4)q.splice(1,1)}
const ev=(id)=>EV[id]&&note('e:'+id,EV[id][0],EV[id][1]);
function reset(){q=[];seen={};show=0;gap=9;last={wave:0,res:0,blood:0};$('fnote').classList.remove('on')}
function tick(dt,cur){const el=$('fnote'),B=G.battle||{};if(!cur)return;
  // each stage of the battle has its note on how such battles were really fought
  const w=B.clear?B.wave+1:B.wave?0:1;if(w&&w!==last.wave){last.wave=w;const t=(TAC[cur.tac]||[])[w-1];if(t)note('t:'+cur.tac+':'+(w-1),t[0],t[1])}
  // and the things you do have theirs, the first time you do them
  const W=G.weap&&G.weap();if(P.alive){
    if(W&&EV[W.type]&&!P.slot&&(P.state==='reload'||(W.type==='bow'&&P.state==='draw')))ev(W.type);
    const dr=G.drone&&G.drone.state();if(dr)ev('d_'+dr.kind);
    if(P.sprint)ev('sprint');if(P.stance===2)ev('prone');if(P.state==='throw')ev('nade');if(P.state==='swing')ev(G.war&&G.war.era<=1?'melee0':'melee');if(P.swim)ev('swim');if(G.stats&&G.stats.kills>0)ev('kill');
    if(P.seatV||(P.ride&&P.ride.type==='jeep'))ev('jeep');if(G.strikes&&G.strikes.length)ev('strike');if(G.lifeWorld&&G.lifeWorld.inCamp())ev('camp');
    {const L=G.L&&G.L();if(L&&L.blds&&!P.ride&&L.blds.some(b=>P.x>b.x0&&P.x<b.x1&&P.z>b.z0&&P.z<b.z1))ev('inside')}
    if(P.bandT>0)ev('bandage');if((P.supp||0)>.75)ev('supp');if(P.chute)ev('chute');
    const r=P.ride;if(r){if(r.type==='horse')ev(r.obj.leaps>0?'leap':'horse');else if(r.type==='tank')ev('tank');else if(r.type==='emp')ev('gun');else if(r.type==='jet'&&!r.obj.inT)ev('jet')}
    if(G.div&&(G.div.id==='navy'||G.div.id==='bb'||G.div.id==='ship'))ev('ship');if(G.div&&G.div.id==='med')ev('medic')}
  last.s=(last.s||0)-dt;if(last.s<=0){last.s=1;if(G.shells&&G.shells.length)ev('shell');let down=0;for(const u of G.units){if(u.alive&&u.mind&&u.mind.st==='panic'&&Math.hypot(u.x-P.x,u.z-P.z)<40)ev('panic');if(!u.alive&&u.team===0&&Math.hypot(u.x-P.x,u.z-P.z)<25)down++}if(down>=2)ev('fallen')}
  if(show>0){show-=dt;if(show<=0||!P.alive){show=0;el.classList.remove('on');gap=5}return}
  gap-=dt;if(gap>0||!q.length||!P.alive)return;
  // never in the middle of being shot at
  if((P.hurtT!=null&&P.hurtT<3)||(P.supp||0)>.4||G.mouse.r)return;
  display(q.shift())}
function display(n){const el=$('fnote');el.querySelector('b').textContent=n.title;el.querySelector('span').textContent=n.text;el.classList.add('on');show=4+n.text.split(' ').length/3;S.notes[n.id]=1;if(!NT[n.id])S.txt[n.id]=[n.title,n.text];sess.add(n.id);save()}
// something you picked up, read or asked about: shown at once, whatever is going on
function read(id,title,text){seen[id]=1;q=q.filter(x=>x.id!==id);display({id,title,text});return true}

/* ---------------- text blocks ---------------- */
const base=w=>w.base||w;
const why=w=>{const h=H[base(w).n];return h?`<h4>Why they are fighting</h4><p>${X.esc(h.why)}</p>`:''};
function after(w){const h=H[base(w).n];if(!h)return'';return `<h4>What really happened</h4><p>${X.esc(h.end)}</p><p>${X.esc(h.matters)}</p><p class="note">Your three waves are a simplified skirmish. The real outcome did not depend on one soldier.</p>`}
function meanwhile(w){return WARS.filter(o=>o!==w&&o.s<=w.e&&o.e>=w.s).sort((a,b)=>Math.abs(a.s-w.s)-Math.abs(b.s-w.s)).slice(0,4)}

/* ---------------- questions ---------------- */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function questions(w){const b=base(w),h=H[b.n],Q=[];if(h)Q.push({q:h.q,a:h.a,w:h.w,f:h.matters});
  const t=TQ[w.tac]||TQ[b.tac];if(t)Q.push({q:t[0],a:t[1],w:[t[2],t[3]],f:''});
  // put it in time: which of these three wars started first? (never two starting close together)
  const far=shuffle(WARS.filter(o=>o!==b&&Math.abs(o.s-b.s)>=15));const o1=far[0],o2=far.find(o=>o1&&Math.abs(o.s-o1.s)>=15&&o!==o1);
  if(o1&&o2){const L=[b,o1,o2].sort((x,y)=>x.s-y.s);Q.push({q:'Which of these wars began first?',a:L[0].n,w:[L[1].n,L[2].n],f:L.map(x=>x.n+': '+X.fmt(x.s)).join('. ')+'.'})}
  return Q}
function quiz(w){const Q=questions(w);const box=document.createElement('div');box.className='quiz';let done=0,right=0;
  box.innerHTML='<h4>What do you remember?</h4>'+Q.map((x,i)=>{x.o=shuffle([x.a,...x.w]);return `<fieldset data-i="${i}"><legend>${X.esc(x.q)}</legend><div class="opts">${x.o.map((o,k)=>`<button type="button" data-k="${k}">${X.esc(o)}</button>`).join('')}</div><p class="fb" role="status"></p></fieldset>`}).join('')+'<p class="fb sum" role="status"></p>';
  box.onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const fs=b.closest('fieldset'),x=Q[+fs.dataset.i],ok=x.o[+b.dataset.k]===x.a;
    fs.querySelectorAll('[data-k]').forEach(y=>{y.disabled=true;if(x.o[+y.dataset.k]===x.a)y.classList.add('ok')});if(!ok)b.classList.add('no');
    fs.querySelector('.fb').textContent=(ok?'Right. ':'Not quite. The answer is: '+x.a+'. ')+x.f;done++;if(ok)right++;S.asked++;if(ok)S.right++;
    if(done===Q.length){const r=warRec(base(w).n);r.best=Math.max(r.best,right);box.querySelector('.sum').textContent=`${right} of ${Q.length} right. It is saved in your field journal.`}save()};
  return box}

/* ---------------- study page for one war ---------------- */
function study(i,from){const w=WARS[i],h=H[w.n],BL=X.battlesOf(w).slice().sort((a,b)=>a.y-b.y),mw=meanwhile(w);warRec(w.n).read=1;save();
  // many entries only carry a name, place and year; don't pretend the stock sentence is history
  const real=b=>b.d&&b.d.indexOf(b.n+', ')!==0;
  X.overlay(`<span class="yrs">${X.esc(X.span(w))} · ${X.esc(w.p)}</span><h2>${X.esc(w.n)}</h2>
   <dl class="hist"><dt>Why it began</dt><dd>${X.esc(h.why)}</dd><dt>How it was fought</dt><dd>${X.esc((TAC[w.tac]||[]).map(t=>t[1]).join(' '))}</dd><dt>How it ended</dt><dd>${X.esc(h.end)}</dd><dt>Why it matters</dt><dd>${X.esc(h.matters)}</dd>
   ${mw.length?`<dt>Happening in the same years</dt><dd>${mw.map(o=>X.esc(o.n+' ('+X.span(o)+')')).join('. ')}.</dd>`:''}</dl>
   ${BL.length?`<h4>${BL.length} battles in this archive, in order</h4><ol class="blist" tabindex="0">${BL.map(b=>`<li><em>${X.esc(X.fmt(b.y))}</em><span>${X.esc(b.n)}<small>${X.esc(real(b)?b.d:b.p)}</small></span></li>`).join('')}</ol>`:''}
   <div id="qz"></div><div class="row"><button id="lgo">Choose division</button><button class="ghost" id="lqz">Test yourself</button><button class="ghost" id="lbk">${from==='journal'?'Back to the journal':'Back to the timeline'}</button></div>`);
  $('ov').scrollTop=0;$('lgo').onclick=()=>X.choose(i);$('lbk').onclick=()=>from==='journal'?journal():X.hide();$('lqz').onclick=e=>{e.target.remove();$('qz').appendChild(quiz(w));$('qz').scrollIntoView({block:'start'})}}

/* ---------------- field journal ---------------- */
const NT={};const noteOf=k=>NT[k]||S.txt[k];for(const t in TAC)TAC[t].forEach((x,i)=>NT['t:'+t+':'+i]=x);for(const e in EV)NT['e:'+e]=EV[e];
function journal(back){const got=Object.keys(S.notes).filter(k=>noteOf(k)),ws=WARS.map((w,i)=>[w,i]).filter(([w])=>S.wars[w.n]&&(S.wars[w.n].fought||S.wars[w.n].read));
  X.overlay(`<h2>Field journal</h2><p>${got.length} of ${Object.keys(NT).length+LDT} field notes found. ${ws.length} of ${WARS.length} wars visited. ${S.asked?S.right+' of '+S.asked+' questions answered right.':'No questions answered yet.'}</p>
   <div class="jn">${ws.length?`<h4>Wars</h4><div class="jw">${ws.map(([w,i])=>`<button type="button" class="ghost" data-w="${i}">${X.esc(w.n)}${S.wars[w.n].best?' · '+S.wars[w.n].best+'/3':''}</button>`).join('')}</div>`:''}
   <h4>Field notes</h4>${got.length?got.map(k=>`<p><b>${X.esc(noteOf(k)[0])}</b>${X.esc(noteOf(k)[1])}</p>`).join(''):'<p>Notes appear during quiet moments in a battle, and are kept here.</p>'}</div>
   <div class="row"><button id="jb">${back?'Back':'Back to the timeline'}</button></div>`);
  $('jb').onclick=()=>back?back():X.hide();const jn=$('ovp').querySelector('.jn');jn.onclick=e=>{const b=e.target.closest('[data-w]');if(b&&!back)study(+b.dataset.w,'journal')};if(back)jn.querySelectorAll('[data-w]').forEach(b=>b.disabled=true)}

/* ---------------- leaving the war: you go only after answering questions on it ----------------
   the more time you have served and the more you have learned, the more questions: 1, plus one for every 4 minutes,
   plus one for every 3 notes found, at most 12. A wrong answer is explained and adds another question (up to 3 more). */
function need(min){return clamp(1+Math.floor((min||0)/4)+Math.floor(sess.size/3),1,12)}
const first=t=>{const m=/^(.+?[.!?])(\s|$)/.exec(t);return m?m[1]:t};
function allNotes(){const L=[];for(const k in NT)L.push([k,NT[k]]);for(const k in S.txt)L.push([k,S.txt[k]]);
  if(window.NMLLIFE){const e=G.war?G.war.era:4;for(const k in NMLLIFE.T)for(const x of NMLLIFE.T[k])L.push(['o:'+k+':'+x[0]+':'+x[2],[x[2],x[3]],k,x[0]<=e&&e<=x[1]]);for(const k in NMLLIFE.PEOPLE)for(const x of NMLLIFE.PEOPLE[k])L.push(['o:'+k+':'+x[0]+':'+x[2],[x[2],x[3]],k,x[0]<=e&&e<=x[1]])}return L}
function noteQ(id,n,pool){const kind=(/^o:([a-z]+):/.exec(id)||[])[1],right=first(n[1]);
  const same=shuffle(pool.filter(p=>p[0]!==id&&kind&&p[2]===kind&&first(p[1][1])!==right)),any=shuffle(pool.filter(p=>p[0]!==id&&first(p[1][1])!==right));
  const w=[];for(const p of same.concat(any)){const t=first(p[1][1]);if(!w.includes(t))w.push(t);if(w.length===2)break}
  return{q:`What did you learn about "${n[0]}"?`,a:right,w,f:n[1]}}
function bankFor(o){const w=o.w,pool=allNotes(),N=need(o.min),mine=shuffle([...sess].map(k=>[k,noteOf(k)]).filter(x=>x[1])),wq=questions(w);
  // your own notes first, then the questions on this war, then other things true of this time you have not found yet
  const bank=mine.map(([k,n])=>noteQ(k,n,pool)).concat(wq,shuffle(pool.filter(p=>p[3]&&!sess.has(p[0]))).map(p=>noteQ(p[0],p[1],pool)));return{N,bank}}
function gate(o){const w=o.w,{N,bank}=bankFor(o);
  let i=0,extra=0,right=0;const list=bank.slice(0,N);
  const draw=()=>{const x=list[i];x.o=shuffle([x.a,...x.w]);
    X.overlay(`<span class="yrs">Before you leave ${X.esc(base(w).n)}</span><h2>Question ${i+1} of ${list.length}</h2>
     <p>You have served ${Math.round(o.min||0)} minute${Math.round(o.min||0)===1?'':'s'} and found ${sess.size} note${sess.size===1?'':'s'} in this war, so you answer ${N} question${N===1?'':'s'} before you can go. A wrong answer adds one.</p>
     <div class="quiz"><fieldset><legend>${X.esc(x.q)}</legend><div class="opts">${x.o.map((t,k)=>`<button type="button" data-k="${k}">${X.esc(t)}</button>`).join('')}</div><p class="fb" role="status"></p></fieldset></div>
     <div class="row"><button id="gnx" disabled>Next</button><button class="ghost" id="gst">Stay in the war</button></div>`);
    $('gst').onclick=()=>o.onStay&&o.onStay();
    $('ovp').querySelector('.opts').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const ok=x.o[+b.dataset.k]===x.a,fs=b.closest('fieldset');
      fs.querySelectorAll('[data-k]').forEach(y=>{y.disabled=true;if(x.o[+y.dataset.k]===x.a)y.classList.add('ok')});if(!ok)b.classList.add('no');S.asked++;if(ok){S.right++;right++}save();
      if(!ok&&extra<3){extra++;const more=bank[list.length]||Object.assign({},x);list.push(more)}
      fs.querySelector('.fb').textContent=(ok?'Right. ':'Not quite. The answer is: '+x.a+' ')+(x.f&&x.f!==x.a?x.f:'')+(!ok?' One more question added.':'');
      const nx=$('gnx');nx.disabled=false;nx.textContent=i+1<list.length?'Next question':'Done';nx.focus();
      nx.onclick=()=>{i++;if(i<list.length)draw();else finish()}}};
  const finish=()=>{const r=warRec(base(w).n);r.best=Math.max(r.best,Math.min(3,right));save();
    X.overlay(`<h2>You may go</h2><p>${right} of ${list.length} answered right. Everything you found is kept in your field journal.</p><div class="row"><button id="glv">Leave the war</button><button class="ghost" id="gst">Stay</button></div>`);
    $('glv').onclick=()=>o.onLeave&&o.onLeave();$('gst').onclick=()=>o.onStay&&o.onStay();$('glv').focus()};
  draw()}

window.NMLLEARN={init:x=>{X=x},reset,tick,read,note,gate,_bank:bankFor,session:w=>{sess=new Set();warN=w?base(w).n:''},learned:()=>sess.size,need,why,after,quiz,study,journal,fought:w=>{warRec(base(w).n).fought++;save()},_q:questions,_s:()=>S};
})();
