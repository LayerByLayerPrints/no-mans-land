/* Themed dropdowns: every <select> keeps working underneath (value, change events, options rebuilt by code),
   but what you see and click is drawn in the game's own colours instead of the operating system's white list. */
(()=>{
const css=`.tsel{position:relative;display:inline-flex;flex:1;min-width:0;max-width:100%}
.tsel>select{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
.tsel-b{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;cursor:pointer;font:inherit;color:var(--ink);
  background:rgba(0,0,0,.4);border:1px solid var(--line);border-radius:6px;min-height:36px;padding:6px 10px;white-space:nowrap;overflow:hidden}
.tsel-b span{overflow:hidden;text-overflow:ellipsis}
.tsel-b:after{content:'';flex:none;width:8px;height:8px;border-right:2px solid var(--dim);border-bottom:2px solid var(--dim);transform:translateY(-2px) rotate(45deg);transition:transform .15s}
.tsel.open .tsel-b{border-color:var(--acc)}.tsel.open .tsel-b:after{transform:translateY(2px) rotate(225deg)}
.tsel-b:hover{border-color:rgba(239,233,216,.35)}
.tsel-l{position:fixed;z-index:100000;max-height:min(360px,60vh);overflow:auto;background:var(--glass);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  border:1px solid var(--line);border-radius:8px;box-shadow:0 14px 40px rgba(0,0,0,.55);padding:4px;font:500 14px Inter,sans-serif;color:var(--ink)}
.tsel-l div{padding:8px 10px;border-radius:5px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tsel-l div.on{color:#fff;box-shadow:inset 3px 0 0 var(--acc)}.tsel-l div.hi{background:rgba(216,69,47,.28)}
.tsel-l div.dis{opacity:.4;cursor:default}.tsel-l .grp{color:var(--dim);font-size:11px;letter-spacing:.08em;text-transform:uppercase;cursor:default;padding:8px 10px 4px}
.tsel-l::-webkit-scrollbar{width:8px}.tsel-l::-webkit-scrollbar-thumb{background:rgba(239,233,216,.2);border-radius:4px}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
let openW=null;
function label(s){const o=s.options[s.selectedIndex];return o?o.textContent:''}
function enhance(s){if(s.dataset.tsel||s.multiple||s.size>1)return;s.dataset.tsel=1;
  const w=document.createElement('span');w.className='tsel';const b=document.createElement('button');b.type='button';b.className='tsel-b';const t=document.createElement('span');b.appendChild(t);
  s.parentNode.insertBefore(w,s);w.appendChild(s);w.appendChild(b);s.tabIndex=-1;
  if(s.id){b.id=s.id+'-btn';const lb=s.closest('label');if(lb)b.setAttribute('aria-label',(lb.childNodes[0]&&lb.childNodes[0].textContent||'').trim())}
  b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded','false');
  const sync=()=>{t.textContent=label(s);b.disabled=s.disabled};sync();
  s.addEventListener('change',sync);new MutationObserver(sync).observe(s,{childList:true,subtree:true,attributes:true,characterData:true});
  // code that sets select.value directly doesn't fire events: catch that too
  const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');Object.defineProperty(s,'value',{get(){return d.get.call(s)},set(v){d.set.call(s,v);sync()},configurable:true});
  const di=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'selectedIndex');Object.defineProperty(s,'selectedIndex',{get(){return di.get.call(s)},set(v){di.set.call(s,v);sync()},configurable:true});
  b.addEventListener('click',e=>{e.stopPropagation();openW===w?close():open(w,s,b)});
  b.addEventListener('keydown',e=>{if(openW!==w&&['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();open(w,s,b)}});
  s.addEventListener('focus',()=>b.focus())}
let L=null,items=[],hi=-1,cur=null;
function open(w,s,b){close();openW=w;cur={w,s,b};w.classList.add('open');b.setAttribute('aria-expanded','true');
  L=document.createElement('div');L.className='tsel-l';L.setAttribute('role','listbox');items=[];
  for(const node of s.children){if(node.tagName==='OPTGROUP'){const g=document.createElement('div');g.className='grp';g.textContent=node.label;L.appendChild(g);for(const o of node.children)add(o)}else add(node)}
  function add(o){const d=document.createElement('div');d.textContent=o.textContent;d.setAttribute('role','option');if(o.disabled)d.className='dis';if(o.index===s.selectedIndex){d.classList.add('on');d.setAttribute('aria-selected','true')}
    d.addEventListener('mousedown',e=>e.preventDefault());d.addEventListener('click',()=>{if(!o.disabled)pick(o.index)});d.addEventListener('mousemove',()=>setHi(items.indexOf(d)));d._i=o.index;L.appendChild(d);items.push(d)}
  document.body.appendChild(L);place();hi=items.findIndex(d=>d._i===s.selectedIndex);setHi(hi,true)}
function place(){if(!L||!cur)return;const r=cur.b.getBoundingClientRect(),h=Math.min(L.scrollHeight,360,innerHeight*.6),below=innerHeight-r.bottom-8;
  L.style.left=r.left+'px';L.style.minWidth=r.width+'px';L.style.maxWidth=Math.max(r.width,Math.min(560,innerWidth-r.left-8))+'px';
  if(below<h&&r.top>below){L.style.top='';L.style.bottom=(innerHeight-r.top+4)+'px'}else{L.style.bottom='';L.style.top=(r.bottom+4)+'px'}}
function setHi(i,scroll){items.forEach(d=>d.classList.remove('hi'));hi=i;const d=items[i];if(d){d.classList.add('hi');if(scroll)d.scrollIntoView({block:'nearest'})}}
function pick(idx){const s=cur.s;if(s.selectedIndex!==idx){s.selectedIndex=idx;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}const b=cur.b;close();b.focus()}
function close(){if(L){L.remove();L=null}if(cur){cur.w.classList.remove('open');cur.b.setAttribute('aria-expanded','false')}openW=null;cur=null;items=[]}
document.addEventListener('click',e=>{if(L&&!L.contains(e.target))close()},true);
addEventListener('resize',close);document.addEventListener('scroll',e=>{if(L&&!L.contains(e.target))close()},true);
document.addEventListener('keydown',e=>{if(!L)return;const k=e.key;
  if(k==='Escape'){e.preventDefault();e.stopPropagation();const b=cur.b;close();b.focus();return}
  if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();e.stopPropagation();let i=hi;do{i=(i+(k==='ArrowDown'?1:-1)+items.length)%items.length}while(items[i].classList.contains('dis')&&i!==hi);setHi(i,true);return}
  if(k==='Enter'||k===' '){e.preventDefault();e.stopPropagation();if(items[hi]&&!items[hi].classList.contains('dis'))pick(items[hi]._i);return}
  if(k==='Tab')close();
  if(k.length===1){const q=k.toLowerCase();const n=items.length;for(let j=1;j<=n;j++){const i=(hi+j)%n;if(items[i].textContent.trim().toLowerCase().startsWith(q)){setHi(i,true);break}}}},true);
const scan=root=>{if(root.tagName==='SELECT')enhance(root);else if(root.querySelectorAll)root.querySelectorAll('select').forEach(enhance)};
scan(document.body);new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)scan(n)}).observe(document.body,{childList:true,subtree:true});
})();
