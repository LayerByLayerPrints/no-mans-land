/* No Man's Land — first-person hands for everything you do that isn't shooting.
   The arms are your arms in play (same sleeves, skin, jointed fingers and two-bone reach from the shoulder), and the hands
   hold the real things: they close on grip points on each object, and small things held in the fingers go where the hand
   goes. Motion is keyframed with minimum-jerk easing (how people move a hand from A to B), the hands ride on springs so they
   carry weight and settle, and you breathe. Objects are built properly — webbing or a plate carrier, the helmet with its
   chinstrap, your actual rifle, a mess tin of stew that empties as you eat, a pot over a fire that bubbles and steams, water
   that drips and pours, earth thrown off the spade that falls, a map and a letter with drawn ink, a dressing that unrolls. */
(function(){
const G=NMLG,A=NMLA,AU=NMLAU,P=G.P,V3=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,mj=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
const era=()=>G.war?G.war.era:4;
const year=()=>{const w=G.war||{};return w.by!=null?w.by:w.s!=null?w.s:1900};
// what you make up with hot water for breakfast, by period and by army (your army is known by the rifle it issues you).
// The MRE only from 1981, and only for the armies that had it; everyone else eats what their own army ate.
function army(){const g=G.pgun||'',n=(G.war&&G.war.n)||'';
  if(/^(m16|m4|m14|garand|m1carbine|m1903|springfield|krag|thompson|bar)/.test(g))return'us';
  if(/^(smle|leemetford|lee|l1a1|enfield|martini|snider|brownbess|baker)/.test(g))return'uk';
  if(/^(k98|gew|g43|mauser|dreyse|g3|mp40|potsdam)/.test(g))return'de';
  if(/^(mosin|svt|ppsh|ak|sks|svd|berdan|russianmusket)/.test(g))return/Soviet|Russo|Chechen|Russian|Afghan|Winter|Continuation|Eastern|Hungarian Revolution/.test(n)?'ru':/Vietnam|Korea|Indochina|Chinese/.test(n)?'as':'ak';
  if(/^(arisaka|murata|tanegashima)/.test(g))return'jp';
  if(/^(lebel|mas|chassepot|gras|charleville)/.test(g))return'fr';
  if(/^(carcano)/.test(g))return'it';if(/^(hanyang|type56)/.test(g))return'cn';return''}
const M=(k,n,what,ok,dry,wet,c,bits,extra)=>({k,n,what,ok,dry,wet,dryC:c[0],okC:c[1],wetC:c[2],bits,extra:extra||null});
// MRE menus: the first MREs (1981 to the early 1990s) had freeze-dried entrées made up with water; later ones the familiar menu entrées.
// One is drawn from the case each morning, so it changes from day to day.
const MRE_EARLY=[['Beef patty',0x8a6a4a,0x5a3a22,0x7a5a42,[0x4a2a14,0x6a4a2a,0x8a6a40]],['Pork sausage patty',0xa08060,0x7a4a2a,0x9a7a5a,[0x5a3218,0x8a5a3a,0xa07a50]],
  ['Chicken à la king',0xd8c8a0,0xd8b878,0xc8c0a0,[0xf0e0b0,0x7a9a3a,0xc88a3a]],['Ham slice',0xc89080,0xb06a5a,0xb89890,[0xd88a7a,0x9a5a4a,0xe8c0a8]],
  ['Corned beef hash',0xa88a6a,0x7a4a30,0x9a8070,[0xd8c090,0x6a3a24,0x8a5a3a]],['Beef stew',0x9a7a5a,0x6a3a20,0x8a6a50,[0xc8783a,0x5a3a1c,0xd8c090]],['Frankfurters',0xc08060,0x9a4a2a,0xb08070,[0xb05a3a,0x8a3a20,0xd8c090]]];
const MRE_LATE=[['Chili with beans',0xa06040,0x7a2a18,0x9a5a40,[0x5a1a10,0x8a3a20,0xa8783a]],['Beef stew',0x9a7a5a,0x6a3a20,0x8a6a50,[0xc8783a,0x5a3a1c,0xd8c090]],
  ['Chicken with noodles',0xe0d0a0,0xd8b878,0xd0c8a8,[0xf0e0b0,0xe8d090,0xc8a060]],['Spaghetti with meat sauce',0xc06040,0x9a2a1a,0xb06a50,[0xe8c878,0x7a1a10,0xa83a20]],
  ['Beef ravioli',0xc87a50,0xa03a20,0xb87a60,[0xe8c890,0x8a2a14,0xc0602a]],['Cheese tortellini',0xe8c890,0xc87a3a,0xd8c0a0,[0xf0e0b0,0xa83a20,0xd8a050]],
  ['Chili and macaroni',0xb06a40,0x8a3a1a,0xa87a5a,[0xe8c878,0x6a2a14,0x9a4a20]],['Jambalaya',0xc08a50,0xa05a28,0xb89070,[0xe8e0c8,0x9a3a20,0x6a8a3a]],
  ['Meatballs in marinara sauce',0xb05a40,0x8a2a18,0xa86a50,[0x5a2a14,0xa83a20,0xc85a30]],['Vegetable lasagna',0xc89060,0xb05030,0xc09878,[0xe8d090,0x6a8a3a,0xa83a20]],
  ['Beef enchilada',0xa87048,0x7a3a1a,0x9a7a5a,[0xe8c060,0x6a2a14,0xc06a30]],['Lemon pepper tuna',0xd8c8a8,0xc8b890,0xc8c4b0,[0xe8e0d0,0x9a9a5a,0xb8a888]],
  ['Chicken fajita',0xd0a070,0xa86a38,0xc09a78,[0xe8d0a0,0x6a8a3a,0xb84a28]],['Maple sausage',0xa87850,0x7a4828,0x9a8060,[0x6a3a1c,0x9a6a3a,0xc89a5a]]];
let MRE_PICK=null;
function mre(y){const L=y<1993?MRE_EARLY:MRE_LATE;if(!MRE_PICK||MRE_PICK.b!==G.battle||MRE_PICK.L!==L)MRE_PICK={b:G.battle,L,d:L[Math.floor(Math.random()*L.length)]};const[d,dc,oc,wc,bits]=MRE_PICK.d,lo=d.toLowerCase();
  return Object.assign(M('mre','MRE: '+d,y<1993?'the freeze-dried '+lo+' in your MRE pouch':'your MRE pouch of '+lo,'Just right: '+lo+', thick, hot and filling.','Too dry: the '+lo+' is still half crunchy, gritty powder. You choke it down.','Too watery: '+lo+' soup. You drink most of it.',[dc,oc,wc],bits,'mre'),{dish:d,early:y<1993})}
function meal(){const y=year(),e=era(),a=army();
  if(e<=0)return y<-300?M('bowl','barley gruel','the cracked barley in your bowl','Just right: a thick, warm barley gruel with a little salt.','Too dry: hard, half-soaked barley grains.','Too watery: thin barley water.',[0xcab88a,0xb09a68,0xc8b896],[0xd8c8a0,0x8a7a4a,0x6a5a3a],'bread')
    :M('bowl','puls','the ground wheat in your mess tin, for puls','Just right: thick, hot puls, the porridge Roman soldiers lived on, with hard bucellatum biscuit to dip.','Too dry: a stiff dough with raw meal in it.','Too watery: thin, grey wheat water.',[0xd8c49a,0xc4a470,0xc0aa86],[0xe0d0a8,0xa08050,0x7a6040],'biscuit');
  if(e===1)return M('bowl','pottage','the oatmeal and dried peas in your bowl, for pottage','Just right: a thick pottage of oats and peas, with a heel of bread.','Too dry: hard peas and a stiff, raw oat paste.','Too watery: thin broth with peas rolling in the bottom.',[0xc8bc8a,0x8a8a4a,0xa0a070],[0x7a8a3a,0xd8c8a0,0x5a6a2a],'bread');
  if(e===2)return M('tin','stirabout','the oatmeal and broken biscuit in your tin','Just right: a thick stirabout of oatmeal and biscuit, with a strip of salt pork.','Too dry: a cake of raw oatmeal and rock-hard biscuit.','Too watery: oaty water with biscuit sunk at the bottom.',[0xd8c8a0,0xb89868,0xb8a888],[0xc8a870,0x8a5a3a,0xe0d0a8],'biscuit');
  if(e===3)return a==='us'||/Civil|Mexican|Indian|Spanish–American/.test(G.war&&G.war.n||'')?M('tin','skillygalee','the hardtack crumbled in your tin with salt pork','Just right: skillygalee, hardtack soaked soft and fried in the pork fat. Coffee to wash it down.','Too dry: the hardtack is still hard enough to break a tooth.','Too watery: a mush of hardtack floating in greasy water.',[0xd8c090,0xa8783a,0xb09870],[0xc89858,0x8a4a2a,0xe8d8b0],'hardtack')
    :M('tin','biscuit and salt beef','the broken biscuit in your tin, with salt beef','Just right: biscuit soaked soft, with salt beef. It will do.','Too dry: biscuit still as hard as wood.','Too watery: a sodden biscuit soup.',[0xd8c090,0xa07848,0xb09870],[0xc89858,0x7a3a2a,0xe8d8b0],'hardtack');
  if(e===4){if(a==='de')return M('tin','Erbswurst','the crumbled Erbswurst, the German pea-soup sausage','Just right: a thick, hot pea soup, with army bread.','Too dry: a salty green paste.','Too watery: thin green water that tastes of salt.',[0xc8b860,0x9a8a3a,0xb0a868],[0xa89838,0x8a6a3a,0xc8b860],'bread');
    if(a==='ru')return M('tin','kasha','the buckwheat for kasha','Just right: hot buckwheat kasha with a little fat, and sukhari, dried black bread.','Too dry: hard, raw buckwheat.','Too watery: buckwheat soup.',[0x8a6a40,0x6a4a2a,0x8a7a5a],[0x5a3a1c,0x7a5a38,0x9a7a50],'bread');
    if(a==='jp')return M('tin','rice','the rice in your mess tin','Just right: soft rice with a pickled plum in the middle.','Too dry: hard, chalky rice.','Too watery: rice gruel.',[0xe8e0c8,0xf2ece0,0xdcd6c8],[0xf4f0e6,0xa02a2a,0xe8e2d0],null);
    if(a==='fr')return M('tin','soupe','the crumbled pain de guerre and bouillon cube','Just right: soupe with biscuit and a mug of coffee.','Too dry: soggy biscuit and a salty lump.','Too watery: weak broth.',[0xd8c090,0xa8783a,0xb8a070],[0xc89858,0x8a5a2a,0xe8d8b0],'hardtack');
    return M('tin','biscuit porridge','the army biscuit crushed in your mess tin, with bully beef','Just right: a hot biscuit porridge with jam stirred in, and bully beef from the tin.','Too dry: biscuit like gravel.','Too watery: wet biscuit and bully beef in grey water.',[0xd8c090,0xa8783a,0xb8a070],[0xc89858,0x8a3a2a,0x8a5a3a],'bully')}
  if((e===5||e>=6)&&y<1946){if(a==='de')return M('tin','Erbswurst','the crumbled Erbswurst, the German pea-soup sausage','Just right: a thick, hot pea soup, with Kommissbrot.','Too dry: a salty green paste.','Too watery: thin green water that tastes of salt.',[0xc8b860,0x9a8a3a,0xb0a868],[0xa89838,0x8a6a3a,0xc8b860],'bread');
    if(a==='ru')return M('tin','kasha','the buckwheat kasha concentrate','Just right: hot buckwheat kasha with tushonka stew.','Too dry: hard, raw buckwheat.','Too watery: buckwheat soup.',[0x8a6a40,0x6a4a2a,0x8a7a5a],[0x5a3a1c,0x7a5a38,0x9a7a50],'bread');
    if(a==='jp')return M('tin','rice','the rice in your hangō mess tin','Just right: soft rice with a pickled plum and dried fish.','Too dry: hard, chalky rice.','Too watery: rice gruel.',[0xe8e0c8,0xf2ece0,0xdcd6c8],[0xf4f0e6,0xa02a2a,0x8a6a4a],null);
    if(a==='it')return M('tin','galletta soup','the broken galletta biscuit and a stock cube','Just right: soft biscuit in hot broth.','Too dry: biscuit still hard.','Too watery: weak broth with biscuit at the bottom.',[0xd8c090,0xa8783a,0xb8a070],[0xc89858,0x8a5a2a,0xe8d8b0],'hardtack');
    if(a==='us')return M('kbox','K-ration breakfast','the compressed cereal from your K-ration breakfast unit','Just right: hot cereal, with the tin of ham and eggs and a Nescafé.','Too dry: a hard, sweet brick of cereal.','Too watery: cereal milk and sludge.',[0xd8b878,0xb88a48,0xc8b088],[0xa87a3a,0xe0c890,0x8a5a2a],'can');
    return M('tin','compo porridge','the porridge oats from the compo ration','Just right: thick hot porridge, with tinned bacon to follow.','Too dry: a stiff paste of raw oats.','Too watery: thin gruel.',[0xd8c8a0,0xb89868,0xb8a888],[0xd8c8a0,0x9a7a4a,0x7a5a3a],'can')}
  // after the Second World War
  if(a==='us'){if(y>=1981)return mre(y);
    if(y>=1966)return M('lrp','long-range patrol ration','the freeze-dried meal in its foil pouch','Just right: it swells up into a proper hot meal.','Too dry: hard lumps of freeze-dried rice. Your stomach will pay for it.','Too watery: soup with rice in the bottom.',[0xd8ccb0,0x8a6a40,0xa89070],[0xe8e0d0,0x7a4a2a,0x9a7a52],null);
    return M('tin','C-ration cocoa and crackers','the cocoa powder and crumbled C-ration crackers','Just right: hot cocoa mash with crackers: something warm before the day.','Too dry: a bitter paste of cocoa powder.','Too watery: weak brown water.',[0x8a6040,0x5a3a20,0x7a5a3a],[0xd8c090,0x4a2a14,0x6a4a2a],'can')}
  if(a==='uk')return M('tin','compo porridge','the oatmeal block from your ration pack','Just right: thick porridge with sugar, and a brew of tea.','Too dry: a stiff paste of raw oats.','Too watery: thin gruel.',[0xd8c8a0,0xb89868,0xb8a888],[0xd8c8a0,0x9a7a4a,0x7a5a3a],'can');
  if(a==='ru')return M('tin','kasha','the dried buckwheat kasha from your ration pack','Just right: hot kasha with tushonka.','Too dry: hard, raw buckwheat.','Too watery: buckwheat soup.',[0x8a6a40,0x6a4a2a,0x8a7a5a],[0x5a3a1c,0x7a5a38,0x9a7a50],'can');
  if(a==='de'&&!/Iran|Iraq|Pakistan|Turk|Portug/.test((G.war&&G.war.n)||''))return M('tin','field ration soup','the instant soup from your EPa ration','Just right: a thick hot soup with hard bread.','Too dry: a salty paste.','Too watery: thin broth.',[0xc8a860,0x9a7a3a,0xb0a070],[0xa87a3a,0x8a6a3a,0xc8b860],'bread');
  if(a==='as'||a==='cn'||a==='jp')return M('tin','rice','the rice in your mess tin, with dried fish','Just right: soft rice with salted fish and pickled vegetables.','Too dry: hard, chalky rice.','Too watery: rice gruel.',[0xe8e0c8,0xf2ece0,0xdcd6c8],[0xf4f0e6,0x6a7a3a,0x8a6a4a],null);
  return M('tin','rice and lentils','the rice and lentils from your field ration','Just right: rice and lentils, hot, with flatbread.','Too dry: hard rice and raw lentils.','Too watery: thin lentil soup.',[0xd8c8a0,0xa87a3a,0xb8a070],[0xe8e0c8,0xb06a2a,0x8a6a3a],'bread')}
const MFACT={'barley gruel':'Bronze Age soldiers lived on barley and emmer wheat, boiled into gruel or baked into flat bread, with onions, beer and whatever the land gave.',
 puls:'Roman soldiers were issued grain, not bread. Much of it was ground and boiled with water into puls, a thick porridge, over the fire of the tent group. Bucellatum, a hard twice-baked biscuit, was carried on the march.',
 pottage:'Medieval soldiers ate pottage, a thick stew of oats, peas, beans and whatever else there was, boiled in one pot, with bread and ale.',
 stirabout:'Soldiers of this age cooked for themselves in small messes: oatmeal, biscuit, salt meat and dried peas, boiled over open fires.',
 skillygalee:'Hardtack kept for months but could break teeth. Union and Confederate soldiers soaked it in water and fried it in pork fat (skillygalee), or crumbled it into coffee.',
 'biscuit and salt beef':'Hard biscuit and salt beef or pork were the soldier\'s staple for two centuries. They kept for months, and soaking was the only way to make them edible.',
 'biscuit porridge':'British troops on the Western Front lived on tinned bully beef and hard Army biscuit. Crushed and soaked in hot water, with jam, the biscuit made a passable porridge.',
 Erbswurst:'Erbswurst, a sausage of pea flour, fat and bacon, was issued to German soldiers from 1870 through both world wars. Crumbled into hot water, it made a thick pea soup in minutes.',
 kasha:'Kasha, buckwheat porridge, was the Russian soldier\'s staple, eaten with black bread and, in the Second World War, tushonka, tinned stewed meat.',
 rice:'Asian armies of the period lived on rice, cooked in the soldier\'s own mess tin over a small fire, with pickles, dried fish or a pickled plum.',
 soupe:'French soldiers lived on soupe, bread or pain de guerre (war biscuit), and coffee; and wine, when it could be had.',
 'galletta soup':'Italian soldiers carried galletta, a hard biscuit, and meat in tins; hot broth made the biscuit soft enough to eat.',
 'K-ration breakfast':'The American K-ration came in three waxed boxes: breakfast, dinner and supper. Breakfast was a tin of ham and eggs, biscuits, a compressed cereal or fruit bar, instant coffee and sugar.',
 'compo porridge':'British Composite (compo) rations fed a group of men for a day from one box: porridge oats, tinned bacon or sausage, biscuits, tea, sugar and milk powder.',
 MRE:'The Meal, Ready-to-Eat replaced canned rations in the US forces in the early 1980s. Much of it is dried to save weight, and is made up with water. Too little and it stays hard; too much and it is soup.',
 'long-range patrol ration':'Freeze-dried long-range patrol rations were made for troops who had to carry many days of food. They weighed little, but were useless without water, and eaten dry they swelled in the stomach.',
 'C-ration cocoa and crackers':'The American C-ration of the 1950s and 1960s was a box of tins: a meat course, crackers, a fruit or cake, cocoa or coffee powder, opened with the little P-38 can opener.',
 'field ration soup':'Modern field ration packs carry dried soups and meals that are made up with hot water, with hard bread or crackers.',
 'rice and lentils':'Many armies feed soldiers in the field on rice and lentils or beans with flatbread, cooked in bulk where they can be.'};
function rationKind(){const k=meal().k;return k==='mre'||k==='lrp'?k:'tin'}
const RATION=new Proxy({},{get:(o,k)=>meal()});
const tinWhat=()=>meal().what;
/* the pouring bar: hold to pour, let go at the green line */
let PB=null;function pourBar(){if(PB&&(!document.body.contains||document.body.contains(PB.el)))return PB;const el=document.createElement('div');el.id='pourbar';
  el.style.cssText='position:fixed;left:50%;bottom:21%;transform:translateX(-50%);width:360px;z-index:40;pointer-events:none;font:600 13px/1.3 system-ui,sans-serif;color:#f2ead8;text-align:center;text-shadow:0 1px 2px #000;display:none';
  el.innerHTML='<div class="l" style="margin-bottom:6px"></div><div style="position:relative;height:16px;background:rgba(10,10,8,.6);border:1px solid rgba(240,230,200,.6);border-radius:3px;overflow:hidden"><div class="f" style="position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#8a6a3a,#c8a060)"></div><div class="g" style="position:absolute;top:-2px;bottom:-2px;width:3px;background:#3ad04a;box-shadow:0 0 6px #3ad04a"></div></div><div class="r" style="margin-top:6px;font-weight:500"></div>';
  document.body.appendChild(el);PB={el,l:el.querySelector('.l'),f:el.querySelector('.f'),g:el.querySelector('.g'),r:el.querySelector('.r')};return PB}
/* keyframes: [[t, v0, v1, …], …] → values at k, minimum-jerk between keys */
function K(k,keys){if(k<=keys[0][0])return keys[0].slice(1);for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];if(k<=b[0]){const u=mj((k-a[0])/Math.max(1e-6,b[0]-a[0])),o=[];for(let j=1;j<a.length;j++)o.push(a[j]+(b[j]-a[j])*u);return o}}return keys[keys.length-1].slice(1)}
const cyc=(k,n)=>(k*n)%1;
/* ---------------- materials and shapes ---------------- */
const MC={};const mat=(c,o)=>{const k=c+'|'+JSON.stringify(o||{});return MC[k]||(MC[k]=A.mat(c,Object.assign({r:.85},o||{})))};
const basic=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
function fin(o){o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false}});return o}
const bx=(w,h,d,m,g,x=0,y=0,z=0)=>A.box(w,h,d,m,g,x,y,z);
const cy=(r1,r2,h,m,g,x=0,y=0,z=0,s=14)=>A.cyl(r1,r2,h,m,g,x,y,z,s);
const sph=(r,m,g,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
const rot=(o,x,y,z)=>{o.rotation.set(x,y,z);return o};
const grp=()=>new THREE.Group();
/* ---------------- food you can believe in: shapes and printed surfaces ---------------- */
const hx=c=>'#'+c.toString(16).padStart(6,'0');
const shade=(c,k)=>{const r=Math.min(255,Math.max(0,((c>>16)&255)*k)),g=Math.min(255,Math.max(0,((c>>8)&255)*k)),b=Math.min(255,Math.max(0,(c&255)*k));return`rgb(${r|0},${g|0},${b|0})`};
// a retort or foil pouch: thin and flat at the heat seals, filled out in the middle
function pillow(w,h,t){const g=new THREE.BoxGeometry(w,h,t,16,20,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/(w/2),y=p.getY(i)/(h/2),z=p.getZ(i);
  const k=Math.max(0,(1-Math.pow(Math.abs(x),6))*(1-Math.pow(Math.abs(y),6))),wr=1+Math.sin(x*11+y*7)*.05+Math.sin(y*23-x*5)*.03;p.setZ(i,Math.sign(z||1)*(t/2)*(.08+.92*Math.pow(k,.45))*wr)}g.computeVertexNormals();return g}
function pouchFace(x,W,H,col,crimp){x.fillStyle=hx(col);x.fillRect(0,0,W,H);
  for(let i=0;i<1800;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';x.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*5,1+Math.random()*3)}
  for(let i=0;i<14;i++){const gx=Math.random()*W,gr=x.createLinearGradient(gx-14,0,gx+14,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,Math.random()<.5?'rgba(255,255,255,.08)':'rgba(0,0,0,.09)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(gx-14,0,28,H)}
  if(crimp){const b=crimp;x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=1;for(let i=0;i<W;i+=4){x.beginPath();x.moveTo(i,0);x.lineTo(i,b);x.moveTo(i,H-b);x.lineTo(i,H);x.stroke()}for(let j=0;j<H;j+=4){x.beginPath();x.moveTo(0,j);x.lineTo(b,j);x.moveTo(W-b,j);x.lineTo(W,j);x.stroke()}
    x.fillStyle='rgba(0,0,0,.65)';for(const sx of[0,W]){x.beginPath();x.moveTo(sx,H*.07);x.lineTo(sx+(sx?-1:1)*b*.9,H*.085);x.lineTo(sx,H*.1);x.fill()}}}
const LRP_MENU=['CHILI CON CARNE','BEEF STEW','CHICKEN STEW','BEEF HASH','SPAGHETTI WITH MEAT SAUCE','CHICKEN AND RICE','BEEF AND RICE','PORK WITH ESCALLOPED POTATOES'];
let LRP_PICK=null;const lrpDish=()=>{if(!LRP_PICK||LRP_PICK.b!==G.battle)LRP_PICK={b:G.battle,d:LRP_MENU[Math.floor(Math.random()*LRP_MENU.length)]};return LRP_PICK.d};
function wrap(x,t,W,max){const out=[];let ln='';for(const w of t.split(' ')){if(x.measureText&&x.measureText((ln+' '+w).trim()).width>max&&ln){out.push(ln.trim());ln=w}else ln+=' '+w}out.push(ln.trim());return out}
function pouchLabel(k,m,y,col){const ink='#16140e';return canvasTex(512,680,(x,W,H)=>{pouchFace(x,W,H,col,22);x.fillStyle=ink;x.textAlign='center';
  const lot='LOT '+(1000+Math.floor(Math.random()*8999))+' '+'ABCDEFGH'[Math.floor(Math.random()*8)]+(1+Math.floor(Math.random()*9));const T=(f,t,yy)=>{x.font=f;x.fillText(t,W/2,yy)};
  if(k==='lrp'){T('bold 26px Arial,sans-serif','FOOD PACKET,',96);T('bold 26px Arial,sans-serif','LONG RANGE PATROL',128);x.font='bold 40px Arial,sans-serif';wrap(x,lrpDish(),W,W-90).forEach((l,i)=>x.fillText(l,W/2,215+i*46));
    T('18px Arial,sans-serif','PRECOOKED, DEHYDRATED',330);T('16px Arial,sans-serif','ADD HOT OR COLD WATER TO FILL LINE',360)}
  else{const early=m.early;T('bold 24px Arial,sans-serif',early?'MEAL, READY-TO-EAT, INDIVIDUAL':'MENU No. '+(1+Math.floor(Math.random()*24)),92);if(!early)T('16px Arial,sans-serif','ENTRÉE',122);
    x.font='bold 44px Arial,sans-serif';wrap(x,(m.dish||'').toUpperCase(),W,W-90).forEach((l,i)=>x.fillText(l,W/2,200+i*50));
    if(early){T('18px Arial,sans-serif','FREEZE DEHYDRATED',330);T('16px Arial,sans-serif','ADD WATER TO FILL LINE · KNEAD',360)}else{T('18px Arial,sans-serif','NET WT. 8 OZ (227 g)',330);T('15px Arial,sans-serif','CAN BE EATEN WITHOUT HEATING',360)}}
  if(k==='lrp'||m.early){x.setLineDash&&x.setLineDash([14,9]);x.strokeStyle=ink;x.lineWidth=3;x.beginPath();x.moveTo(40,430);x.lineTo(W-40,430);x.stroke();x.setLineDash&&x.setLineDash([]);x.font='bold 15px Arial,sans-serif';x.fillText('FILL LINE',W/2,452)}
  x.font='14px Arial,sans-serif';x.fillText('U.S. GOVERNMENT PROPERTY',W/2,H-104);x.fillText('COMMERCIAL RESALE IS UNLAWFUL',W/2,H-84);x.font='bold 15px monospace';x.fillText(lot,W/2,H-50);
  x.font='12px Arial,sans-serif';x.textAlign='left';x.fillText('◄ TEAR',28,H*.09+4);x.textAlign='right';x.fillText('TEAR ►',W-28,H*.09+4)})}
function pouchBack(col){return canvasTex(256,340,(x,W,H)=>{pouchFace(x,W,H,col,11);x.fillStyle='#16140e';x.textAlign='center';x.font='bold 15px Arial,sans-serif';x.fillText('NUTRITION INFORMATION',W/2,60);
  x.strokeStyle='#16140e';x.lineWidth=1;x.strokeRect(34,74,W-68,150);x.font='11px Arial,sans-serif';x.textAlign='left';['CALORIES','PROTEIN','CARBOHYDRATE','FAT','SODIUM'].forEach((r,i)=>{x.fillText(r,42,98+i*26);x.beginPath();x.moveTo(34,106+i*26);x.lineTo(W-34,106+i*26);x.stroke()})})}
// the dish itself: a grain texture, greyscale so the colour of the food can tint it
const GRAIN={};function grainTex(n){if(GRAIN[n]!==undefined)return GRAIN[n];return GRAIN[n]=canvasTex(256,256,(x,W,H)=>{x.fillStyle='#d8d8d8';x.fillRect(0,0,W,H);
  const t=/rice/.test(n)?'rice':/kasha/.test(n)?'buck':/soup|Erbswurst|soupe|galletta/.test(n)?'soup':/lentil/.test(n)?'lentil':/porridge|stirabout|puls|gruel|pottage|cereal|compo/.test(n)?'oats':'crumb';
  for(let i=0;i<(t==='soup'?90:900);i++){const px=Math.random()*W,py=Math.random()*H,l=150+Math.random()*105;x.fillStyle=`rgb(${l|0},${l|0},${l|0})`;x.save&&x.save();x.translate&&x.translate(px,py);x.rotate&&x.rotate(Math.random()*6.28);
    if(t==='rice'){x.beginPath();x.ellipse&&x.ellipse(0,0,5,2,0,0,6.28);x.fill()}
    else if(t==='buck'){x.fillStyle=`rgb(${(l*.55)|0},${(l*.45)|0},${(l*.35)|0})`;x.beginPath();x.moveTo(-3,3);x.lineTo(3,3);x.lineTo(0,-4);x.fill()}
    else if(t==='lentil'){x.beginPath();x.arc&&x.arc(0,0,3,0,6.28);x.fill()}
    else if(t==='soup'){x.fillStyle='rgba(255,255,230,.35)';x.beginPath();x.arc&&x.arc(0,0,2+Math.random()*6,0,6.28);x.fill()}
    else if(t==='oats'){x.fillRect(-4,-2.5,8,5)}
    else{x.fillRect(-2-Math.random()*3,-2,4+Math.random()*4,3+Math.random()*3)}
    x.restore&&x.restore()}})}
// a heaped surface of food, set into whatever it is in
function mound(w,d,mat_){const g=new THREE.SphereGeometry(1,28,8,0,PI*2,0,.62);const m=new THREE.Mesh(g,mat_);const rr=Math.sin(.62),hh=1-Math.cos(.62);m.scale.set(w/2/rr,.01/hh,d/2/rr);m.position.y=-Math.cos(.62)*m.scale.y;const o=grp();o.add(m);return{o,m}}
function canvasTex(w,h,draw){try{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext&&c.getContext('2d');if(!x||!x.fillRect)return null;draw(x,w,h);const t=new THREE.CanvasTexture(c);t.userData={c,x};return t}catch(e){return null}}
/* ---------------- the objects: each has grip points {p, fd: finger direction, pn: palm normal, c: how closed the hand is} ---------------- */
const PROP={
 vest(){const e=era(),g=grp(),fab=c=>mat(c,{map:A.tex.fabric,r:.95});
  if(e>=6){const cm=fab(0x5f6044),dk=fab(0x4a4b36);bx(.38,.44,.07,cm,g);for(let i=0;i<6;i++)bx(.36,.012,.072,dk,g,0,-.18+i*.07,.001);
    for(let i=0;i<3;i++){bx(.1,.15,.07,cm,g,-.12+i*.12,-.12,.06);bx(.1,.035,.075,dk,g,-.12+i*.12,-.035,.065)}for(const sd of[-1,1]){bx(.07,.16,.04,cm,g,sd*.13,.27,-.01);bx(.05,.05,.03,mat(0x1a1a1a),g,sd*.13,.33,0)}bx(.12,.08,.02,dk,g,0,.12,.045)}
  else if(e>=4){const w=fab(e>=5?0x7a7050:0x8a7a52),brass=mat(0xb08a3a,{m:.8,r:.35});for(const sd of[-1,1]){const s=bx(.05,.5,.012,w,g,sd*.11,.03,0);s.rotation.z=sd*.08;bx(.035,.025,.016,brass,g,sd*.11,-.1,.008)}
    bx(.46,.055,.03,w,g,0,-.24,0);bx(.05,.04,.035,brass,g,0,-.24,.012);for(let i=0;i<2;i++)for(const sd of[-1,1]){bx(.085,.1,.06,w,g,sd*(.1+i*.09),-.2,.035);bx(.087,.03,.065,w,g,sd*(.1+i*.09),-.15,.037)}if(e>=5)bx(.06,.1,.04,w,g,.2,-.3,.03)}
  else if(e>=2){const w=fab(0xe8e2d0),bl=mat(0x1a1714,{r:.6}),br=mat(0xc8a048,{m:.9,r:.3});bx(.06,.66,.012,w,g).rotation.z=.62;bx(.06,.66,.012,w,g,0,0,.008).rotation.z=-.62;sph(.022,br,g,0,.01,.02,1,1,.4);bx(.15,.1,.06,bl,g,.2,-.25,.02);bx(.1,.06,.004,br,g,.2,-.25,.053)}
  else{const st=mat(0x9a9a98,{m:.75,r:.35,map:A.tex.metal}),lt=mat(0x5a3a22,{r:.8});for(let i=0;i<5;i++)bx(.44,.07,.05,st,g,0,-.18+i*.075,0).scale.x=1-i*.03;
    for(const sd of[-1,1]){for(let i=0;i<3;i++)bx(.13,.045,.06,st,g,sd*.15,.24-i*.04,-.01+i*.01).rotation.z=sd*(.25+i*.05);bx(.03,.4,.012,lt,g,sd*.09,.02,.03)}}
  return{o:g,grips:{r:{p:[.12,.25,.02],fd:[0,-.2,-1],pn:[0,-1,0],c:.9},l:{p:[-.12,.25,.02],fd:[0,-.2,-1],pn:[0,-1,0],c:.9}}}},
 helmet(){const g=grp();const k=(G.lifeWorld&&G.lifeWorld.helm&&G.lifeWorld.helm())||({0:'galea',1:'kettle',2:'shako',3:'kepi',4:'brodie',5:'m1',6:'ach'})[era()]||'brodie';
  try{A.helmet(k,g,{kit:era()>=6?'modern':era()>=5?'ww2':era()>=4?'ww1':'coat',team:0})}catch(e){}if(!g.children.length)sph(.16,mat(0x5a5a40,{m:.3}),g,0,.05,0,1,.7,1.05);
  const st=mat(era()>=6?0x2a2a24:0x3a2a1a,{r:.9});for(const sd of[-1,1])bx(.012,.15,.016,st,g,sd*.135,-.06,.01).rotation.z=sd*-.15;bx(.05,.012,.02,st,g,0,-.14,.03);
  return{o:g,grips:{r:{p:[.165,.05,0],fd:[0,1,.15],pn:[-1,0,0],c:.55},l:{p:[-.165,.05,0],fd:[0,1,.15],pn:[1,0,0],c:.55}}}},
 rifle(){let g=null;try{if(G.myGunModel)g=G.myGunModel();if(!g&&G.pgun&&A.gunModel)g=A.gunModel(G.pgun)}catch(e){}
  if(!g){try{const t=era()<=1?'sword':era()<=3?'musket':'bolt';g=A.weapon(t,{len:.6})}catch(e){}}
  if(!g){g=grp();bx(.05,.08,.55,mat(0x6a4a2e,{map:A.tex.wood}),g,0,-.02,.15);bx(.025,.025,.75,mat(0x2a2a2c,{m:.8,r:.35}),g,0,.03,-.4)}
  const gp=g.userData.P||{},at=(o,d)=>o&&o.position?[o.position.x,o.position.y,o.position.z]:d;
  return{o:g,grips:{r:{p:at(gp.grip,[0,-.03,.06]),fd:[-.35,-.92,.15],pn:[-1,0,.1],c:1},l:{p:at(gp.fore,[0,-.02,-.25]),fd:[.95,.1,-.2],pn:[0,1,0],c:.85}}}},
 tin(){const g=grp(),e=era(),food=grp();
  if(e<=3){// a turned wooden bowl, or tinware in the musket age
    const pts=[[0,-.025],[.05,-.025],[.07,-.018],[.083,0],[.089,.022],[.09,.027],[.084,.027],[.081,.02],[.074,0],[.062,-.014],[.045,-.019],[0,-.019]].map(q=>new THREE.Vector2(q[0],q[1]));
    const bm=e<=1?mat(0x7a5030,{map:A.tex.wood,r:.75,side:THREE.DoubleSide}):mat(0xa8a8a0,{m:.7,r:.4,side:THREE.DoubleSide});const b=new THREE.Mesh(new THREE.LatheGeometry(pts,28),bm);g.add(b)}
  else{// a mess tin: open, with a rolled rim and a folding wire handle
    const al=e>=6?mat(0x5a5a50,{m:.5,r:.45,side:THREE.DoubleSide}):mat(0x9a9c98,{m:.75,r:.33,side:THREE.DoubleSide}),W=.17,D=.11,Hh=.05;
    bx(W,.003,D,al,g,0,-Hh/2,0);for(const sd of[-1,1]){bx(W,Hh,.003,al,g,0,0,sd*D/2);bx(.003,Hh,D,al,g,sd*W/2,0,0)}
    for(const sd of[-1,1]){rot(cy(.004,.004,W,al,g,0,Hh/2,sd*D/2,6),0,0,PI/2);rot(cy(.004,.004,D,al,g,sd*W/2,Hh/2,0,6),PI/2,0,0)}
    const wire=mat(0x6a6a66,{m:.8,r:.35});rot(cy(.0025,.0025,.15,wire,g,W/2+.07,Hh/2-.004,0,5),0,0,PI/2);rot(cy(.0025,.0025,.06,wire,g,W/2+.145,Hh/2-.004,0,5),PI/2,0,0)}
  for(let i=0;i<9;i++)sph(.011+Math.random()*.006,mat([0xc8783a,0xd8c8a0,0x6a3a20,0x8a9a3a][i%4],{r:.5}),food,(Math.random()-.5)*.11,.022,(Math.random()-.5)*.07,1,.7,1);
  g.add(food);return{o:g,food,grips:{l:{p:[-.02,-.035,.03],fd:[1,0,-.2],pn:[0,1,0],c:.55}}}},
 spoon(){const g=grp(),m=mat(0xb8b8b0,{m:.85,r:.28});bx(.011,.004,.14,m,g,0,0,.06);sph(.02,m,g,0,0,-.025,1,.3,1.35);const blob=sph(.014,mat(0x6a3a1c,{r:.5}),g,0,.006,-.025,1,.55,1.2);blob.visible=false;
  return{o:g,blob,grips:{r:{p:[0,0,.1],fd:[0,0,-1],pn:[-.3,1,0],c:.7}}}},
 canteen(){const g=grp(),e=era();
  if(e<=1){sph(.07,mat(0x8a6a3a,{r:.7}),g,0,0,0,1,1.35,1);cy(.016,.02,.04,mat(0x5a3a1c),g,0,.11,0)}
  else if(e<=3){rot(cy(.07,.07,.05,mat(0x7a5030,{map:A.tex.wood}),g,0,0,0,18),PI/2,0,0);cy(.015,.015,.04,mat(0x2a2a2a),g,0,.09,0)}
  else{const c=e>=6?0x3a3a2e:0x5a5a44;bx(.14,.19,.07,mat(c,{map:A.tex.fabric,r:.95}),g);sph(.07,mat(c,{map:A.tex.fabric}),g,0,0,0,1,1.3,.5);cy(.018,.018,.03,mat(0x8a8a88,{m:.7}),g,0,.11,0)}
  const cap=grp();g.add(cap);cap.position.set(0,.13,0);cy(.02,.02,.022,mat(e>=6?0x1a1a1a:0x8a8a88,{m:.6}),cap,0,0,0,12);
  return{o:g,cap,grips:{l:{p:[-.06,-.02,0],fd:[.2,.3,-1],pn:[1,0,0],c:.75},r:{p:[.06,-.02,0],fd:[-.2,.3,-1],pn:[-1,0,0],c:.75}}}},
 basin(){const g=grp();cy(.22,.15,.1,mat(0xe8e8e2,{r:.35}),g,0,0,0,24);const r=new THREE.Mesh(new THREE.TorusGeometry(.22,.008,6,28),mat(0x2a3a6a,{r:.4}));r.rotation.x=PI/2;r.position.y=.05;g.add(r);
  const w=new THREE.Mesh(new THREE.CircleGeometry(.2,24),new THREE.MeshStandardMaterial({color:0x7a8a90,roughness:.05,metalness:.3,transparent:true,opacity:.65}));w.rotation.x=-PI/2;w.position.y=.03;g.add(w);return{o:g,water:w,grips:{}}},
 razor(){const g=grp();if(era()>=5){bx(.012,.012,.09,mat(0xb8b8b0,{m:.85,r:.3}),g,0,0,.03);bx(.045,.008,.018,mat(0xc8c8c8,{m:.9,r:.2}),g,0,0,-.025)}else{bx(.014,.008,.1,mat(0xd8d0b8,{r:.5}),g,0,0,.03);bx(.006,.016,.08,mat(0xd0d0d0,{m:.95,r:.15}),g,0,.005,-.05)}
  return{o:g,grips:{r:{p:[0,0,.05],fd:[0,0,-1],pn:[-.4,1,0],c:.65}}}},
 pot(){const g=grp();cy(.24,.2,.28,mat(0x222222,{m:.55,r:.55,map:A.tex.metal}),g,0,0,0,22);const s=new THREE.Mesh(new THREE.CircleGeometry(.225,22),new THREE.MeshStandardMaterial({color:0x8a9aa2,roughness:.06,metalness:.35,transparent:true,opacity:.85}));s.rotation.x=-PI/2;s.position.y=.1;g.add(s);
  const bail=new THREE.Mesh(new THREE.TorusGeometry(.24,.006,6,24,PI),mat(0x2a2a2a,{m:.6}));bail.position.y=.14;g.add(bail);
  const bubbles=[];for(let i=0;i<14;i++){const b=sph(.012,new THREE.MeshStandardMaterial({color:0xdce8ec,roughness:.05,transparent:true,opacity:.7}),g,(Math.random()-.5)*.3,.105,(Math.random()-.5)*.3,1,.6,1);b.userData.ph=Math.random();bubbles.push(b)}
  const fire=grp();g.add(fire);fire.position.y=-.3;for(let i=0;i<3;i++)rot(cy(.035,.035,.5,mat(0x3a2414,{map:A.tex.wood}),fire,0,0,0,8),PI/2,i*1.05,0);
  const fl=[];for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.05,.2,6),basic(i%2?0xff8a20:0xffc040,{transparent:true,opacity:.85}));c.position.set((Math.random()-.5)*.25,.1,(Math.random()-.5)*.25);fire.add(c);fl.push(c)}
  const sticks=grp();g.add(sticks);sticks.position.set(.32,-.3,.05);return{o:g,bubbles,fl,fire,grips:{}}},
 stick(){const g=grp();rot(cy(.018,.022,.45,mat(0x5a4030,{map:A.tex.wood}),g,0,0,0,7),PI/2,0,0);return{o:g,grips:{r:{p:[0,0,.18],fd:[0,-.3,-1],pn:[-1,0,0],c:.95}}}},
 // a metal cup (the canteen cup; a bronze or tin cup before it), with the water in it at any level
 cup(){const g=grp(),e=era(),m=mat(e<=1?0xa8803a:e<=3?0x8a8a86:0x9a9c98,{m:.8,r:.35,side:THREE.DoubleSide});const w=new THREE.Mesh(new THREE.CylinderGeometry(.048,.042,.09,18,1,true),m);g.add(w);
  const b=new THREE.Mesh(new THREE.CircleGeometry(.042,18),m);b.rotation.x=-PI/2;b.position.y=-.045;g.add(b);bx(.012,.008,.09,m,g,.055,.01,0).rotation.z=.1;bx(.012,.05,.008,m,g,.098,-.01,0);
  const wat=new THREE.Mesh(new THREE.CircleGeometry(.044,18),new THREE.MeshStandardMaterial({color:0x9ab0bc,roughness:.04,metalness:.3,transparent:true,opacity:.8}));wat.rotation.x=-PI/2;g.add(wat);wat.visible=false;
  return{o:g,wat,set(l){wat.visible=l>.02;wat.position.y=-.044+l*.082;const r=.042+l*.006;wat.scale.set(r/.044,r/.044,1)},grips:{r:{p:[.1,0,0],fd:[0,-.2,-1],pn:[-1,0,0],c:.95}}}},
 // the ration: a foil pouch (MRE, or the freeze-dried LRP before it), or dry food in a mess tin; its contents change as water goes in
 ration(){const g=grp(),k=rationKind(),food=grp();let open=null;
  if(k==='mre'||k==='lrp'){const m=meal(),y=year(),c=k==='lrp'?0x4f5a3c:y<1993?0x5c4b33:y<2006?0x6d5638:0xa38d68,side=mat(c,{r:.55,m:.12});
    const lt=pouchLabel(k,m,y,c),bt=pouchBack(c),fm=lt?new THREE.MeshStandardMaterial({map:lt,roughness:.55,metalness:.12}):side,bm=bt?new THREE.MeshStandardMaterial({map:bt,roughness:.55,metalness:.12}):side;
    const body=new THREE.Mesh(pillow(.15,.2,.036),[side,side,side,side,fm,bm]);g.add(body);
    bx(.128,.006,.026,mat(0xbdbdb8,{m:.85,r:.25}),g,0,.098,0);                       // the foil lining at the mouth
    open=bx(.15,.03,.004,side,g,0,.115,0);food.position.y=.1}
  else{const t=PROP.tin();t.food.visible=false;g.add(t.o);food.position.y=.0}
  // what comes with it, resting across the rim: biscuit, hardtack, a heel of bread, a small tin
  {const m=meal(),x=m.extra||(m.k==='kbox'?'kbox':null);if(k==='tin'&&x){const sd=grp();sd.position.set(.055,.04,0);sd.rotation.z=-.5;g.add(sd);
    if(x==='biscuit'||x==='hardtack'){const c=x==='hardtack'?0xdcc79c:0xcaa874,n=x==='hardtack'?4:5;
      const top=canvasTex(128,128,(q,W,H)=>{const gr=q.createRadialGradient?q.createRadialGradient(W/2,H/2,W*.2,W/2,H/2,W*.75):null;if(gr){gr.addColorStop(0,hx(c));gr.addColorStop(1,shade(c,.68));q.fillStyle=gr}else q.fillStyle=hx(c);q.fillRect(0,0,W,H);
        for(let i=0;i<400;i++){q.fillStyle=Math.random()<.5?'rgba(120,80,30,.12)':'rgba(255,240,200,.12)';q.fillRect(Math.random()*W,Math.random()*H,2,2)}
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){const px=W*(i+.5)/n,py=H*(j+.5)/n;q.fillStyle='rgba(70,45,20,.85)';q.beginPath();q.arc&&q.arc(px,py,3.2,0,6.28);q.fill()}});
      const sm2=mat(c,{r:.95}),tm=top?new THREE.MeshStandardMaterial({map:top,roughness:.95}):sm2;const b=new THREE.Mesh(new THREE.BoxGeometry(.07,.013,.07),[sm2,sm2,tm,sm2,sm2,sm2]);sd.add(b)}
    else if(x==='bread'){// a heel of a round loaf: crust outside, crumb on the cut face
      const crust=mat(0x7a4a22,{r:.85}),cr=new THREE.Mesh(new THREE.SphereGeometry(.045,16,10,0,PI*2,0,PI/2),crust);cr.scale.set(1,.7,1);sd.add(cr);
      const ct=canvasTex(128,128,(q,W,H)=>{q.fillStyle='#e2cf9e';q.fillRect(0,0,W,H);for(let i=0;i<260;i++){q.fillStyle=`rgba(150,110,60,${.15+Math.random()*.3})`;q.beginPath();q.arc&&q.arc(Math.random()*W,Math.random()*H,1+Math.random()*3,0,6.28);q.fill()}});
      const face=new THREE.Mesh(new THREE.CircleGeometry(.044,20),ct?new THREE.MeshStandardMaterial({map:ct,roughness:1}):mat(0xe2cf9e,{r:1}));face.rotation.x=PI/2;sd.add(face)}
    else if(x==='bully'){// the tapered tin with its key-opened strip, the corned beef showing
      const can=new THREE.Mesh(new THREE.CylinderGeometry(.03,.038,.05,4,1),mat(0xa8a8a0,{m:.75,r:.3}));can.rotation.y=PI/4;can.scale.set(1.25,1,.8);sd.add(can);
      const meat=canvasTex(64,64,(q,W,H)=>{q.fillStyle='#b05a4a';q.fillRect(0,0,W,H);for(let i=0;i<90;i++){q.fillStyle=Math.random()<.4?'rgba(240,225,200,.8)':'rgba(120,40,30,.5)';q.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*3,1+Math.random()*2)}});
      const top=new THREE.Mesh(new THREE.PlaneGeometry(.05,.035),meat?new THREE.MeshStandardMaterial({map:meat,roughness:.6}):mat(0xb05a4a,{r:.6}));top.rotation.x=-PI/2;top.position.y=.026;sd.add(top);
      rot(cy(.004,.004,.03,mat(0x8a8a84,{m:.8}),sd,.045,.02,0,6),0,0,PI/2)}
    else if(x==='kbox'){const kt=canvasTex(256,128,(q,W,H)=>{q.fillStyle='#c9b27a';q.fillRect(0,0,W,H);q.fillStyle='#2a2418';q.textAlign='center';q.font='bold 15px Arial,sans-serif';q.fillText('U.S. ARMY FIELD RATION K',W/2,44);q.font='bold 26px Arial,sans-serif';q.fillText('BREAKFAST UNIT',W/2,84)});
      const km=mat(0xc9b27a,{r:.5}),kb=new THREE.Mesh(new THREE.BoxGeometry(.1,.03,.045),[km,km,kt?new THREE.MeshStandardMaterial({map:kt,roughness:.45}):km,km,km,km]);sd.add(kb)}
    else if(x==='can'){const a=army(),txt=a==='us'?['HAM AND','LIMA BEANS']:a==='ru'?['ТУШЁНКА','ГОВЯЖЬЯ']:a==='uk'?['MEAT AND','VEGETABLES']:['MEAT','RATION'];
      const ct=canvasTex(256,96,(q,W,H)=>{q.fillStyle=a==='ru'?'#9a9c98':'#4a5236';q.fillRect(0,0,W,H);for(let i=0;i<300;i++){q.fillStyle='rgba(0,0,0,.08)';q.fillRect(Math.random()*W,Math.random()*H,3,2)}q.fillStyle=a==='ru'?'#1a1a1a':'#141410';q.textAlign='center';q.font='bold 20px Arial,sans-serif';q.fillText(txt[0],W/2,40);q.fillText(txt[1],W/2,66)});
      const cm=mat(a==='ru'?0x9a9c98:0x4a5236,{m:.45,r:.45});const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.045,20,1),[ct?new THREE.MeshStandardMaterial({map:ct,metalness:.4,roughness:.45}):cm,cm,cm]);sd.add(c);
      for(const yy of[-.022,.022]){const r=new THREE.Mesh(new THREE.TorusGeometry(.03,.0025,5,20),mat(0x8a8c88,{m:.8,r:.3}));r.rotation.x=PI/2;r.position.y=yy;sd.add(r)}
      if(a==='us'){const op=grp();op.position.set(.045,.005,0);sd.add(op);bx(.038,.002,.017,mat(0x9a9c98,{m:.85,r:.3}),op);bx(.006,.002,.012,mat(0x8a8c88,{m:.85}),op,.016,.002,.012)}}}}
  g.add(food);const sm_=new THREE.MeshStandardMaterial({color:0xcdb894,roughness:1});let surf;if(k==='tin'){const gt=grainTex(meal().n);if(gt){gt.wrapS=gt.wrapT=THREE.RepeatWrapping;sm_.map=gt}const md=mound(era()<=3?.15:.15,era()<=3?.15:.095,sm_);food.add(md.o);surf=md.o;surf.material=sm_}else surf=bx(.12,.004,.026,sm_,food,0,0,0);const bits=[];
  for(let i=0;i<7;i++){const b=sph(.008+Math.random()*.005,mat([0xd8c8a0,0xb89a68,0x8a6a40][i%3],{r:.8}),food,(Math.random()-.5)*(k==='tin'?.12:.1),.003,(Math.random()-.5)*(k==='tin'?.07:.02),1,.8,1);bits.push(b)}
  return{o:g,kind:k,food,surf,bits,open,grips:{l:{p:[-.03,-.06,.03],fd:[.8,.3,-.5],pn:[1,0,.3],c:.85}}}},
 strip(){const g=grp(),k=rationKind(),y=year(),c=k==='lrp'?0x4f5a3c:y<1993?0x5c4b33:y<2006?0x6d5638:0xa38d68;bx(.15,.03,.006,mat(c,{r:.55,m:.12}),g);bx(.13,.004,.007,mat(0xbdbdb8,{m:.85,r:.25}),g,0,-.013,0);return{o:g,grips:{}}},
 sleeve(){const g=grp();const c=mat(era()>=6?0x5f6044:era()>=4?0x6a6648:0x7a2a22,{map:A.tex.fabric,r:.95});rot(cy(.05,.045,.5,c,g,0,0,.25,10),PI/2,0,0);sph(.035,mat(0xc89878,{r:.6}),g,0,0,0,1,.8,1.1);return{o:g,grips:{}}},
 ladle(){const g=grp();bx(.016,.016,.55,mat(0x5a4632,{map:A.tex.wood}),g,0,0,.12);const b=new THREE.Mesh(new THREE.SphereGeometry(.05,12,6,0,PI*2,PI/2,PI/2),mat(0x8a8c88,{m:.6,side:THREE.DoubleSide}));b.position.set(0,.02,-.17);g.add(b);
  return{o:g,grips:{r:{p:[0,0,.32],fd:[0,0,-1],pn:[-.3,1,0],c:.8}}}},
 rag(){const g=grp(),m=mat(0xcfc6b0,{map:A.tex.fabric,r:.95});for(let i=0;i<5;i++)bx(.05,.025,.05,m,g,(Math.random()-.5)*.04,(Math.random()-.5)*.02,(Math.random()-.5)*.04).rotation.set(Math.random(),Math.random(),Math.random());bx(.03,.026,.03,mat(0x4a4030),g,.01,.006,0);return{o:g,grips:{}}},
 rod(){const g=grp();rot(cy(.005,.005,.7,mat(0x6a6a6a,{m:.8,r:.3}),g,0,0,0,6),PI/2,0,0);rot(cy(.012,.012,.05,mat(0x5a4632,{map:A.tex.wood}),g,0,0,.36,8),PI/2,0,0);return{o:g,grips:{r:{p:[0,0,.36],fd:[0,-1,0],pn:[-1,0,0],c:1}}}},
 whet(){const g=grp();bx(.04,.025,.14,mat(0x6a6a70,{r:.9}),g);return{o:g,grips:{r:{p:[0,.01,0],fd:[0,0,-1],pn:[0,-1,0],c:.6}}}},
 clip(){const g=grp(),e=era();
  if(e>=6){bx(.03,.15,.07,mat(0x2a2a28,{m:.4,r:.5}),g);for(let i=0;i<3;i++)bx(.031,.005,.071,mat(0x1a1a1a),g,0,-.05+i*.05,0);bx(.012,.012,.03,mat(0xb08a3a,{m:.8}),g,0,.08,-.015)}
  else if(e<=3){for(let i=0;i<5;i++)cy(.008,.008,.06,mat(0xe8e0c8,{r:.9}),g,-.03+i*.016,0,0,8);bx(.09,.01,.02,mat(0x8a6a3a),g,0,-.03,0)}
  else{bx(.06,.008,.012,mat(0xa08030,{m:.8}),g,0,-.03,0);for(let i=0;i<5;i++){cy(.0065,.0065,.05,mat(0xb89a48,{m:.85,r:.3}),g,-.024+i*.012,0,0,8);cy(.004,.0065,.022,mat(0xa86a3a,{m:.8,r:.35}),g,-.024+i*.012,.035,0,8)}}
  return{o:g,grips:{r:{p:[0,-.01,0],fd:[0,0,-1],pn:[0,-.3,1],c:.75}}}},
 crate(){const g=grp(),w=mat(0x7a6040,{map:A.tex.wood,r:.85});bx(.6,.04,.4,w,g,0,-.15,0);for(const sd of[-1,1]){bx(.6,.15,.02,w,g,0,-.08,sd*.2);bx(.02,.15,.4,w,g,sd*.3,-.08,0)}
  const rounds=[];for(let i=0;i<10;i++){const c=PROP.clip().o;c.position.set(-.22+(i%5)*.11,-.08,-.08+Math.floor(i/5)*.16);c.rotation.x=-PI/2.4;g.add(c);rounds.push(c)}return{o:g,rounds,grips:{}}},
 pouch(){const g=grp(),m=mat(era()>=6?0x5f6044:0x7a7050,{map:A.tex.fabric,r:.95});bx(.12,.12,.07,m,g);const flap=grp();g.add(flap);flap.position.set(0,.06,-.035);bx(.125,.01,.08,m,flap,0,0,.04);return{o:g,flap,grips:{}}},
 barrel(){const g=grp(),ir=mat(0x3a3a3a,{m:.6});rot(cy(.3,.3,.6,mat(0x6a4a2a,{map:A.tex.wood,r:.85}),g,0,0,.3,20),PI/2,0,0);for(const z of[.05,.55]){const h=new THREE.Mesh(new THREE.TorusGeometry(.305,.012,6,24),ir);h.position.z=z;g.add(h)}
  const tap=grp();g.add(tap);tap.position.set(0,-.12,.02);rot(cy(.012,.014,.07,mat(0xb08a3a,{m:.85,r:.3}),tap,0,0,0,8),PI/2,0,0);cy(.008,.008,.04,mat(0xb08a3a,{m:.85}),tap,0,-.02,-.035,8);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.005,.006,.2,8),new THREE.MeshStandardMaterial({color:0x9ab0c0,transparent:true,opacity:.55,roughness:.05}));st.position.set(0,-.17,-.035);g.add(st);st.visible=false;return{o:g,stream:st,grips:{}}},
 // a sheet in its own plane (x across, y up the page, facing +z), folded at the middle crease
 paper(kind){const g=grp(),w=kind==='map'?.46:.2,h=kind==='map'?.34:.27;
  const tex=canvasTex(512,Math.round(512*h/w),(x,W,H)=>{x.fillStyle=kind==='map'?'#e6dcae':'#efe9d6';x.fillRect(0,0,W,H);
    if(kind==='map'){x.strokeStyle='rgba(120,90,40,.55)';x.lineWidth=1.4;for(let i=0;i<9;i++){x.beginPath();const cx=W*(.25+.5*Math.random()),cy_=H*(.25+.5*Math.random());for(let r=12;r<90;r+=14)x.ellipse(cx,cy_,r*1.3,r,Math.random(),0,PI*2);x.stroke()}
      x.strokeStyle='rgba(60,60,60,.35)';x.lineWidth=1;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*W/8,0);x.lineTo(i*W/8,H);x.stroke();x.beginPath();x.moveTo(0,i*H/6);x.lineTo(W,i*H/6);x.stroke()}
      x.strokeStyle='#4a6ab0';x.lineWidth=5;x.beginPath();x.moveTo(0,H*.7);x.bezierCurveTo(W*.3,H*.5,W*.6,H*.9,W,H*.6);x.stroke();
      x.strokeStyle='#b02020';x.fillStyle='#b02020';x.lineWidth=6;x.beginPath();x.moveTo(W*.2,H*.75);x.quadraticCurveTo(W*.45,H*.45,W*.65,H*.35);x.stroke();x.beginPath();x.moveTo(W*.65,H*.35);x.lineTo(W*.6,H*.43);x.lineTo(W*.7,H*.42);x.fill()}
    else if(kind==='letter'&&!G._writing){x.strokeStyle='rgba(30,30,70,.8)';x.lineWidth=2;for(let l=0;l<11;l++){const y=60+l*55;let px=40;x.beginPath();x.moveTo(px,y);const end=W-40-Math.random()*80;while(px<end){px+=4;x.lineTo(px,y+Math.sin(px*.4)*4*Math.random())}x.stroke()}}});
  const m=new THREE.MeshStandardMaterial({color:tex?0xffffff:(kind==='map'?0xe6dcae:0xefe9d6),map:tex||null,roughness:.95,side:THREE.DoubleSide});
  const L=grp(),R=grp();g.add(L,R);const gl=new THREE.PlaneGeometry(w/2,h),gr=new THREE.PlaneGeometry(w/2,h);
  const uvs=(geo,a)=>{const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,a+u.getX(i)*.5)};uvs(gl,0);uvs(gr,.5);
  const ml=new THREE.Mesh(gl,m),mr=new THREE.Mesh(gr,m);ml.position.x=-w/4;mr.position.x=w/4;L.add(ml);R.add(mr);
  return{o:g,L,R,tex,w,h,grips:{l:{p:[-w/2+.02,0,.02],fd:[.3,.1,-1],pn:[0,0,-1],c:.4},r:{p:[w/2-.02,0,.02],fd:[-.3,.1,-1],pn:[0,0,-1],c:.4}}}},
 envelope(){const g=grp(),e=era(),c=e<=0?0xb89a6a:e<=3?0xd8ccb0:0xe0d6bc,m=mat(c,{r:.95});m.side=THREE.DoubleSide;bx(.13,.003,.09,m,g);
  // the address, scrawled; the stamp, from the age of the penny post
  bx(.06,.001,.006,mat(0x3a3a50,{r:1}),g,-.005,.002,.005);bx(.05,.001,.006,mat(0x3a3a50,{r:1}),g,.0,.002,.018);if(e>=3)bx(.018,.001,.022,mat(0xa03028,{r:.8}),g,.05,.002,-.028);
  const fl=grp();fl.position.set(0,.002,-.045);g.add(fl);const tri=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new V3(-.065,0,0),new V3(.065,0,0),new V3(0,0,.05)]),m);tri.geometry.computeVertexNormals();fl.add(tri);
  return{o:g,fl,set(open){fl.rotation.x=-open*2.6},grips:{l:{p:[-.05,-.01,.02],fd:[.6,.2,-1],pn:[0,1,0],c:.5}}}},
 pencil(){const g=grp();rot(cy(.004,.004,.14,mat(0xc8a040),g,0,0,0,6),PI/2,0,0);rot(cy(.001,.004,.015,mat(0x2a2a2a),g,0,0,-.077,6),-PI/2,0,0);return{o:g,grips:{r:{p:[0,0,.03],fd:[0,0,-1],pn:[-.5,.8,0],c:.6}}}},
 spade(){const g=grp(),wd=mat(0x6a4a2e,{map:A.tex.wood,r:.8}),st=mat(0x5a5a58,{m:.7,r:.45,map:A.tex.metal});
  rot(cy(.017,.019,.78,wd,g,0,0,0,8),PI/2,0,0);if(era()>=3){rot(cy(.012,.012,.11,wd,g,0,0,.44,8),0,0,PI/2);for(const sd of[-1,1])bx(.012,.012,.07,wd,g,sd*.05,0,.41).rotation.y=sd*.5}
  bx(.19,.012,.23,st,g,0,0,-.5).rotation.x=.06;bx(.04,.03,.06,st,g,0,0,-.38);
  const clod=new THREE.Mesh(new THREE.IcosahedronGeometry(.075,0),mat(0x4a3a26,{r:1}));clod.scale.set(1.2,.6,1);clod.position.set(0,.04,-.5);g.add(clod);clod.visible=false;
  return{o:g,clod,grips:{r:{p:[0,0,.44],fd:[-1,0,0],pn:[0,0,1],c:1},l:{p:[0,0,-.08],fd:[1,0,0],pn:[0,1,0],c:1}}}},
 roll(){const g=grp();const r=rot(cy(.03,.03,.07,mat(0xf0eee6,{map:A.tex.fabric}),g,0,0,0,12),0,0,PI/2);return{o:g,core:r,grips:{r:{p:[0,0,0],fd:[0,-.2,-1],pn:[-1,0,0],c:.8}}}},
 packet(){const g=grp(),m=mat(0x8a7a52,{map:A.tex.fabric});const a=bx(.09,.012,.06,m,g,-.045,0,0),b=bx(.09,.012,.06,m,g,.045,0,0);return{o:g,a,b,grips:{}}},
 // a rugged tablet running the drone's ground-control app: rubber bumpers, a strap on the back, the app's map on the screen
 tablet(){const g=grp(),body=mat(0x222428,{r:.7}),rub=mat(0x34322c,{r:.95}),W=.25,H=.165;bx(W,H,.016,body,g);
  for(const sx of[-1,1])for(const sy of[-1,1])bx(.035,.035,.024,rub,g,sx*(W/2-.012),sy*(H/2-.012),0);bx(.08,.12,.006,rub,g,0,0,-.011);
  const tex=canvasTex(512,338,(x,w,h)=>{x.fillStyle='#14251c';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,200,150,.25)';x.lineWidth=1;
    for(let i=0;i<=12;i++){x.beginPath();x.moveTo(i*w/12,0);x.lineTo(i*w/12,h);x.stroke()}for(let i=0;i<=8;i++){x.beginPath();x.moveTo(0,i*h/8);x.lineTo(w,i*h/8);x.stroke()}
    x.strokeStyle='rgba(170,220,120,.5)';x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.ellipse(w*(.2+.6*Math.random()),h*(.2+.6*Math.random()),30+i*9,20+i*7,Math.random(),0,PI*2);x.stroke()}
    x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,0,w,28);x.fillStyle='#9fe8b0';x.font='bold 16px sans-serif';x.fillText('LINK  ●●●●○',12,19);x.fillText('BAT 98%',w-92,19);
    x.fillStyle='#ffd060';x.beginPath();x.moveTo(w/2,h/2-12);x.lineTo(w/2+8,h/2+8);x.lineTo(w/2-8,h/2+8);x.fill();x.fillStyle='#ffffff';x.font='bold 22px sans-serif';x.fillText('CONNECTING…',w/2-78,h-24)});
  const sc=new THREE.Mesh(new THREE.PlaneGeometry(W-.022,H-.022),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));sc.position.z=.0085;g.add(sc);
  return{o:g,scr:sc,grips:{r:{p:[W/2+.004,-.01,-.004],fd:[0,0,-1],pn:[-1,0,0],c:.55},l:{p:[-W/2-.004,-.01,-.004],fd:[0,0,-1],pn:[1,0,0],c:.55}}}},
 handset(){const g=grp(),m=mat(0x1e1f1c,{r:.6});bx(.045,.035,.2,m,g);bx(.05,.045,.05,m,g,0,-.01,-.09);bx(.05,.045,.05,m,g,0,-.01,.09);bx(.015,.01,.03,mat(0x3a3a3a),g,.024,0,0);
  return{o:g,grips:{r:{p:[0,-.02,0],fd:[-.3,0,-1],pn:[-1,0,0],c:.9}}}},
};
const mkProp=n=>{const p=PROP[n==='letter'||n==='map'?'paper':n](n);fin(p.o);return p};
/* ---------------- the arms (same shoulders and lengths as in play) ---------------- */
// body space: at the eye, turned with the body (not the head), so looking down brings your hands into view
const SH={R:new V3(.19,-.27,.07),L:new V3(-.19,-.27,.07)},POLE={R:new V3(.8,-1,.3),L:new V3(-.8,-1,.25)},LU=.36,LF=.38;
const _a=new V3(),_b=new V3(),UPV=new V3(0,1,0),_m=new THREE.Matrix4(),_m2=new THREE.Matrix4();
function place(o,a,b){o.position.copy(a);const d=_a.copy(b).sub(a),L=d.length();o.scale.set(1,L,1);o.quaternion.setFromUnitVectors(UPV,d.normalize())}
function basis(fd,pn){const y=fd.clone().negate().normalize(),z=pn.clone().addScaledVector(y,-pn.dot(y));if(z.lengthSq()<1e-5)z.set(0,0,1);z.normalize();return[new V3().crossVectors(y,z),y,z]}
function solve(r){const S=r.S,T=r.p,d=_b.copy(T).sub(S);const L=cl(d.length(),.05,LU+LF-.001);d.normalize();
  const ca=cl((LU*LU+L*L-LF*LF)/(2*LU*L),-1,1),sa=Math.sqrt(1-ca*ca),pp=r.pole.clone().sub(d.clone().multiplyScalar(r.pole.dot(d))).normalize();
  const E=S.clone().addScaledVector(d,ca*LU).addScaledVector(pp,sa*LU);place(r.u,S,E);const W=E.clone().add(T.clone().sub(E).normalize().multiplyScalar(LF));place(r.f,E,W);
  r.h.position.copy(W);r.W=W;const[x,y,z]=basis(r.fd,r.pn);r.h.quaternion.setFromRotationMatrix(_m.makeBasis(x,y,z))}
function rig(F,side,kit){const r={side,S:SH[side].clone(),pole:POLE[side].clone(),u:kit.seg(.062,.054,kit.sl),f:kit.seg(.054,.04,kit.fore),h:kit.hand(side==='R'?'l':'r'),
  p:new V3(side==='R'?.3:-.3,-.75,-.25),v:new V3(),fd:new V3(0,-.3,-1),pn:new V3(side==='R'?-1:1,0,0),c:.3};F.g.add(r.u,r.f,r.h);return r}
/* ---------------- poses: a hand is [x,y,z, fdx,fdy,fdz, pnx,pny,pnz, curl] in view space (x right, y up, -z ahead) ---------------- */
const RD=[.3,-.75,-.22, 0,-.4,-1, -1,0,0, .3],LD=[-.3,-.75,-.22, 0,-.4,-1, 1,0,0, .3];      // lowered, out of view
const Hd=(a,on,w,tg)=>({f:a,on,w:w==null?(on?1:0):w,tg});
const mirror=a=>[-a[0],a[1],a[2],-a[3],a[4],a[5],-a[6],a[7],a[8],a[9]];
function soundAt(F,list){for(let i=0;i<list.length;i++){if(!F.played[i]&&F.k>=list[i][0]){F.played[i]=1;try{list[i][1]()}catch(e){}}}}
const S={rustle:()=>AU.rustle&&AU.rustle(null,0,0,.8),cloth:()=>AU.rustle&&AU.rustle(null,0,0,1.3),click:()=>AU.mech&&AU.mech('click'),clunk:()=>AU.metal&&AU.metal(P.x,P.y+1.7,P.z),bolt:()=>AU.mech&&AU.mech('bolt'),
 out:()=>AU.mech&&AU.mech('out'),in:()=>AU.mech&&AU.mech('in'),paper:()=>AU.mech&&AU.mech('paper'),pour:()=>AU.mech&&AU.mech('pour'),rounds:()=>AU.mech&&AU.mech('rounds'),ram:()=>AU.mech&&AU.mech('ram'),
 splash:()=>AU.splash&&AU.splash(null,null,null,.25),tin:()=>AU.metal&&AU.metal(P.x,P.y+1.2,P.z),dig:()=>{AU.step&&AU.step('mud',false);AU.impact&&AU.impact('dirt',P.x,P.y+.2,P.z)},thud:()=>AU.impact&&AU.impact('dirt',P.x+.6,P.y,P.z)};
// small physics in view space: drops, earth, steam
function part(F,o,v,life,grav,fade){if(F.parts.length>80)return;F.g.add(o);F.parts.push({o,v,t:0,life,grav,fade})}
const DROPM=new THREE.MeshStandardMaterial({color:0x9ab4c4,transparent:true,opacity:.7,roughness:.05}),DROPG=new THREE.SphereGeometry(.005,6,4),CLODG=new THREE.IcosahedronGeometry(.018,0);
function drip(F,p){const o=new THREE.Mesh(DROPG,DROPM);o.position.copy(p).add(new V3((Math.random()-.5)*.04,0,(Math.random()-.5)*.03));part(F,o,new V3((Math.random()-.5)*.05,-.05,(Math.random()-.5)*.05),.7,-4.5)}
function steam(F,p,s){const o=new THREE.Mesh(new THREE.PlaneGeometry(s,s),basic(0xffffff,{transparent:true,opacity:.22,depthWrite:false}));o.position.copy(p);part(F,o,new V3((Math.random()-.5)*.03,.09+Math.random()*.05,0),1.4,.02,1)}
function dirt(F,p,v,n){for(let i=0;i<n;i++){const o=new THREE.Mesh(CLODG,mat(0x4a3a26,{r:1}));o.scale.setScalar(.6+Math.random()*1.2);o.position.copy(p).add(new V3((Math.random()-.5)*.08,(Math.random()-.5)*.03,(Math.random()-.5)*.08));part(F,o,v.clone().add(new V3((Math.random()-.5)*.6,Math.random()*.4,(Math.random()-.5)*.6)),1.1,-9.8)}}
const wp=(F,name,x,y,z)=>{const p=F.P[name];if(!p)return new V3();p.o.updateMatrix();return new V3(x,y,z).applyMatrix4(p.o.matrix)};
/* ---------------- the actions ---------------- */
const KIND={
 dress:{dur:8,props:['vest','helmet'],pose(F,k,t){
   // the vest or webbing, off its peg, over the head and down onto the shoulders; tugged straight and fastened
   F.set('vest',K(k,[[0,-.06,-.02,-.78,0,0,0],[.1,-.06,-.02,-.78,0,0,0],[.17,-.04,.04,-.6,-.1,0,0],[.26,0,0,-.42,-.15,0,0],[.34,0,.2,-.2,-.7,0,0],[.42,0,-.1,.05,-.3,0,0],[.44,0,-.5,.05,0,0,0]]),k<.43);
   const vw=k<.06?0:k<.1?(k-.06)/.04:k<.38?1:k<.42?1-(k-.38)/.04:0;
   // the helmet, off the peg, turned the right way, lifted and set on the head; the chinstrap done up
   F.set('helmet',K(k,[[.48,.05,.06,-.72,.35,0,0],[.59,.05,.06,-.72,.35,0,0],[.64,0,-.06,-.42,-.15,.4,0],[.68,0,-.04,-.4,-.15,-.2,0],[.75,0,.26,-.16,.25,0,0],[.82,0,.17,.03,0,0,0]]),k>.45&&k<.84);
   const hw=k<.55?0:k<.585?(k-.55)/.035:k<.84?1:0;let R,L;
   if(k<.5){const vf=K(k,[[0,...RD],[.08,.08,-.1,-.62, 0,.2,-1, 0,-1,0, .2],[.3,.12,.1,-.3, 0,.2,-1, 0,-1,0, .6],[.42,.1,-.3,-.18, 0,-1,-.3, 0,0,1, .9]]);R=Hd(vf,'vest.r',vw);L=Hd(mirror(vf),'vest.l',vw);
     if(k>.42){const tug=K(k,[[.42,.1,-.3,-.18, 0,-1,-.3, 0,0,1, .9],[.44,.1,-.42,-.14, 0,-1,-.2, 0,0,1, 1],[.47,.22,-.46,-.12, 0,-1,0, -1,0,0, .9],[.5,.22,-.46,-.12, 0,-1,0, -1,0,0, .9]]);R=Hd(tug);L=Hd(mirror(tug))}}
   else{R=Hd(K(k,[[.5,.22,-.46,-.12, 0,-1,0, -1,0,0, .9],[.57,.16,0,-.62, 0,1,.2, -1,0,0, .2]]),'helmet.r',hw);L=Hd(K(k,[[.5,-.22,-.46,-.12, 0,-1,0, 1,0,0, .9],[.57,-.14,0,-.62, 0,1,.2, 1,0,0, .2]]),'helmet.l',hw);
     if(k>=.84){const hg=F.P.helmet&&gripOf(F.P.helmet,'r'),h0=hg?[hg.p.x,hg.p.y,hg.p.z]:[.1,.12,-.02];const ch=K(k,[[.84,...h0, 0,1,0, -1,0,0, .2],[.87,.05,-.14,-.09, -1,0,-.3, 0,1,0, .8],[.95,.03,-.15,-.09, -1,0,-.3, 0,1,0, 1],[1,...RD]]);R=Hd(ch);L=Hd(mirror(ch))}}
   if(k>.87&&k<.95)R.f=R.f.slice(),R.f[0]+=Math.sin(t*30)*.004;
   soundAt(F,[[.1,S.cloth],[.3,S.cloth],[.4,S.rustle],[.46,S.click],[.49,S.click],[.56,S.rustle],[.82,S.clunk],[.94,S.click]]);
   return{R,L,cam:K(k,[[0,-.05,.15,0,0],[.1,-.05,.15,0,0],[.26,-.25,0,0,0],[.34,-.55,0,-.03,0],[.42,-.45,0,0,0],[.48,-.4,0,0,0],[.55,-.02,.12,0,0],[.65,-.25,0,0,0],[.76,.25,0,0,0],[.82,.02,0,-.018,0],[.86,0,0,0,0],[.92,-.15,0,0,0],[1,0,0,0,0]])}}},
 rifle:{dur:3,props:['rifle'],pose(F,k){
   F.set('rifle',K(k,[[0,.22,-.2,-.78,1.45,-.15,0],[.3,.22,-.2,-.78,1.45,-.15,0],[.48,.2,-.05,-.7,1.35,-.1,0],[.7,.1,-.22,-.5,.35,.15,.4],[.85,.13,-.2,-.42,.05,0,0],[1,.13,-.2,-.42,0,0,0]]),true);
   const R=Hd(K(k,[[0,...RD],[.28,.2,-.32,-.74, -.3,-.9,.2, -1,0,0, .3]]),'rifle.r',k<.22?0:k<.3?(k-.22)/.08:1);
   const L=Hd(K(k,[[0,...LD],[.55,-.15,-.4,-.5, .6,.2,-1, 0,1,0, .4]]),'rifle.l',k<.58?0:k<.7?(k-.58)/.12:1);
   soundAt(F,[[.3,S.out],[.5,S.rustle],[.72,S.in],[.88,S.bolt]]);
   return{R,L,cam:K(k,[[0,-.2,.35,0,0],[.35,-.15,.3,0,0],[.7,-.1,.05,0,0],[1,0,0,0,0]])}}},
 wash:{dur:()=>era()>=4?9:6,props:()=>era()>=4?['basin','razor']:['basin'],pose(F,k,t){const sh=!!F.P.razor,ws=sh?.62:1,kk=k/ws;F.set('basin',[0,-.62,-.48,0,0,0],true);
   let R,L,cam;
   if(kk<1){const n=sh?2:3,c=cyc(kk,n),near=c<.35?0:c<.55?(c-.35)/.2:c<.85?1:1-(c-.85)/.15;F.set('razor',[.2,-.6,-.4,0,.4,0],false);
     // water cupped in both hands, up to the face, rubbed in, hands down again
     const h=K(near,[[0,.07,-.56,-.44, -.3,0,-1, 0,1,0, .5],[1,.06,-.07,-.12, -.5,1,-.3, 0,0,1, .3]]);if(near>.9)h[1]+=Math.sin(t*14)*.012;R=Hd(h);L=Hd(mirror(h));
     cam=[lerp(-.85,-.35,near),0,-.02*near,0];if(c>.4&&c<.6&&Math.random()<.5)drip(F,new V3(0,-.15,-.2));if(c>.86&&c<.95&&Math.random()<.4)drip(F,new V3(0,-.22,-.28));
     soundAt(F,Array.from({length:n},(_,j)=>[(j/n+.02)*ws,S.splash]))}
   else{const s=(k-ws)/(1-ws),st=cyc(s,6),down=st<.6?st/.6:1-(st-.6)/.4,rin=s>.82;F.set('razor',null,true);
     // short strokes down the cheek and jaw, the other hand stretching the skin; then the razor rinsed in the basin
     R=Hd(rin?[.06,-.52,-.46, 0,-.3,-1, -1,0,0, .6]:[.085,-.06-.07*down,-.1, -.4,.9,-.2, -.6,0,.7, .65],'razor.r');L=Hd(rin?LD:[-.08,-.07,-.11, .6,.8,-.2, .6,0,.7, .2]);
     cam=rin?[-.75,0,0,0]:[-.15,.12,0,-.04];if(rin&&Math.random()<.3)drip(F,new V3(.06,-.5,-.46));soundAt(F,[[ws+.83*(1-ws),S.splash]])}
   return{R,L,cam}}},
 eat:{dur:7,props:['tin','spoon'],pose(F,k,t){const T=F.P.tin,Sp=F.P.spoon,n=4,c=cyc(k,n),i=Math.floor(k*n);
   F.set('tin',[-.07,-.32,-.36,.45,.15,0],true);F.set('spoon',null,true);
   // scoop, lift with food on the spoon, into the mouth, chew while the spoon goes back; the tin empties
   const R=Hd(K(c,[[0,.02,-.29,-.36, -.1,-.5,-1, -.4,1,0, .7],[.22,-.02,-.31,-.37, -.2,-.8,-1, -.5,.9,0, .7],[.32,0,-.27,-.34, -.1,-.2,-1, -.4,1,0, .7],[.55,.025,-.11,-.1, -.3,.3,-1, -.5,.8,0, .75],[.65,.025,-.11,-.09, -.3,.3,-1, -.5,.8,0, .75],[.85,.05,-.25,-.3, -.1,-.4,-1, -.4,1,0, .7],[1,.02,-.29,-.36, -.1,-.5,-1, -.4,1,0, .7]]),'spoon.r');
   Sp.blob.visible=c>.22&&c<.6;T.food.position.y=-.02*cl(k*1.05,0,1);T.food.children.forEach((m,j)=>{if(j>0)m.visible=j>i*2});if(Math.random()<.15)steam(F,wp(F,'tin',0,.03,0),.025);
   const chew=c>.62?Math.sin(t*13)*.0025:0;soundAt(F,[[.03,S.rustle],...Array.from({length:n},(_,j)=>[(j+.2)/n,S.tin])]);
   return{R,L:Hd(LD,'tin.l'),cam:[-.5+(c>.4&&c<.75?.22:0),0,chew-(c>.45&&c<.7?.01:0),0]}}},
 breakfast:{dur:999,mouse(F,dx,dy){const B=F.B;if(!B||B.ph!==2||F.t-B.t1<1.3)return false;B.shk+=dx;B.mix=Math.min(1,B.mix+Math.abs(dx)/2600);return true},props:['ration','strip','cup','ladle','sleeve','spoon','pot'],setup(F){const kd=F.P.ration.kind;F.B={ph:0,fill:0,tgt:.5+Math.random()*.16,cupL:0,armed:false,res:null,t0:0,tilt:0,bite:0,kd,m:meal(),mix:kd==='tin'?1:0,shk:0,sx:0,sdir:0};F.stream=new THREE.Mesh(new THREE.CylinderGeometry(.006,.008,1,8,1,true),new THREE.MeshStandardMaterial({color:0xb8ccd6,roughness:.03,transparent:true,opacity:.6}));F.stream.visible=false;F.g.add(F.stream)},
  pose(F,k,t){const B=F.B,R_=F.P.ration,C=F.P.cup,kd=B.kd,pb=pourBar();let R=Hd(RD),L=Hd(LD,'ration.l'),cam=[-.45,0,0,0];
   const st=(a,b)=>{F.stream.visible=true;const d=b.clone().sub(a),l=d.length();F.stream.position.copy(a).addScaledVector(d,.5);F.stream.scale.set(1,l,1);F.stream.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize())};F.stream.visible=false;
   const rationAt=[-.08,-.3,-.42, .3,.15,0];F.set('ration',rationAt,true);F.set('pot',[.15,-.95,-1.05,0,0,0],true);
   const cupR=()=>{F.set('cup',null,true);C.set(B.cupL)};
   if(t<2.2){// open it: tear the top off the pouch (or crumble the dry food into the tin)
     if(kd!=='tin'){const tp=K(t/2.2,[[0,-.06,-.19,-.42],[.35,-.06,-.19,-.42],[.7,.12,-.14,-.42],[1,.3,-.4,-.4]]);R_.open.visible=false;F.set('strip',[tp[0],tp[1],tp[2],.3,.15,t>1.2?-.8:0],t<2);
       R=Hd([tp[0]+.03,tp[1]+.03,tp[2]+.07, 0,-1,-.3, -1,0,0, t>.5&&t<1.6?.95:.3]);soundAt(F,[[.3/999,S.paper],[.9/999,S.rustle]])}
     else{F.set('strip',[0,-2,0,0,0,0],false);R=Hd([-.06+Math.sin(t*9)*.01,-.16,-.38, 0,-1,-.2, 0,0,-1, .7]);if(Math.random()<.4)drip(F,new V3(-.07,-.2,-.42))}
     B.cupL=0;F.set('cup',[.3,-.8,-.3,0,0,0],false)}
   else if(t<3.2){// the cup out, held out to the cook
     cupR();R=Hd(K((t-2.2)/1,[[0,...RD],[1,.14,-.26,-.55, 0,-.2,-1, -1,0,0, .95]]),'cup.r');cam=[-.3,0,0,0]}
   else if(t<6.4){// the cook's ladle comes over from the pot and pours boiling water into it
     cupR();R=Hd([.14,-.26,-.55, 0,-.2,-1, -1,0,0, .95],'cup.r');const u=(t-3.2)/3.2,lp=K(u,[[0,.45,-.55,-1.1,-.2,0,0],[.3,.16,-.12,-.66,-.2,0,0],[.45,.16,-.12,-.66,-.2,0,.0],[.75,.16,-.12,-.66,-.2,0,-1.0],[1,.45,-.4,-1.1,-.2,0,0]]);
     F.set('ladle',[lp[0],lp[1],lp[2]+.17,lp[3],lp[4],lp[5]],true);F.set('sleeve',[lp[0]+.02,lp[1]+.02,lp[2]-.2,0,0,0],u<.98);
     const pour=u>.5&&u<.78;if(pour){B.cupL=Math.min(.82,B.cupL+(1/3.2)*(.82/.26)*(1/30));const lip=wp(F,'ladle',0,.03,-.21),cp=wp(F,'cup',0,-.03+B.cupL*.08,0);st(lip,cp);if(Math.random()<.4)steam(F,cp.clone().add(new V3(0,.04,0)),.04)}
     soundAt(F,[[3.6/999,S.tin],[4.85/999,S.pour],[5.4/999,S.splash]]);cam=[-.25,.08,0,0]}
   else if(B.ph===0){// now it is yours to pour: hold to tip the cup, let go at the green line
     if(!B.t0){B.t0=t;pb.el.style.display='block';pb.l.textContent='Hold the mouse button to pour the hot water into '+(kd==='tin'?tinWhat():RATION[kd].what)+'. Let go in the green.';pb.r.textContent='';pb.g.style.left=((B.tgt-.12)*100)+'%';pb.g.style.width='24%';pb.g.style.opacity='.55';pb.g.style.display=''}
     const down=!!(G.mouse&&G.mouse.l);if(!down)B.armed=true;const pouring=down&&B.armed;
     B.tilt+=((pouring?1:0)-B.tilt)*(1-Math.exp(-(1/30)*(pouring?7:10)));if(B.tilt>.45){B.fill=Math.min(1,B.fill+(1/30)/3.6*(Math.abs(B.fill-B.tgt)<.16?.45:1));B.cupL=.82*(1-B.fill)}
     pb.f.style.width=(B.fill*100)+'%';
     const above=wp(F,'ration',kd==='tin'?0:0,kd==='tin'?.05:.13,0);const a=B.tilt*1.5,cp=[above.x+.07+B.tilt*.02,above.y+.11-B.tilt*.03,above.z+.02, 0,-.2,-1, -Math.cos(a),-Math.sin(a),0, .95];R=Hd(cp,'cup.r');cupR();if(B.tilt>.45){const lip=wp(F,'cup',-.048,.045,0);st(lip,above);if(Math.random()<.5)steam(F,above.clone().add(new V3(0,.05,0)),.04)}
     if(B.armed&&B.fill>.02&&!pouring&&B.tilt<.45||B.fill>=1){const d=B.fill-B.tgt;B.res=Math.abs(d)<=.12?'ok':d<0?'dry':'wet';B.ph=kd==='tin'?1:2;B.t1=t;
       pb.r.textContent=B.res==='ok'?'✓ '+RATION[kd].ok:B.res==='dry'?'✗ '+RATION[kd].dry:'✗ '+RATION[kd].wet;pb.r.style.color=B.res==='ok'?'#8af08a':'#f0b08a';AU.mech&&AU.mech('click')}
     if(t-B.t0>14&&!B.armed)pb.l.textContent='Let go of the mouse button, then press and hold it to pour.';
     soundAt(F,[[(B.t0+.01)/999,S.rustle]]);if(pouring&&Math.random()<.08)S.pour();cam=[-.62,0,0,0]}
   else if(B.ph===2){// a pouch: fold the top over twice, pinch it shut, and shake it till the water has got into all of it
     const u=t-B.t1;F.set('cup',[.3,-.8,-.3,0,0,0],false);
     if(u>1.3&&!B.shT){B.shT=1;pb.l.textContent='Fold the top over and shake the pouch: move the mouse left and right (or hold the left button).';pb.g.style.display='none';pb.f.style.width='0%'}
     if(u>1.3)pb.f.style.width=(B.mix*100)+'%';
     // the shake follows your hand: a quick swing each way, the contents slapping inside
     if(u>1.3&&G.mouse&&G.mouse.l){B.shk+=Math.sin(t*14)*28;B.mix=Math.min(1,B.mix+(1/30)/2.6)}
     const tgt=cl(B.shk*.012,-1,1);B.shk*=Math.exp(-(1/30)*9);B.sx+=(tgt-B.sx)*(1-Math.exp(-(1/30)*14));
     const fold=mj(u/1.1);R_.open.visible=true;R_.open.rotation.x=fold*2.6;R_.open.position.z=-.012*fold;
     const ra=[rationAt[0]+B.sx*.07,rationAt[1]+.05+Math.abs(B.sx)*.015,rationAt[2]+.04,rationAt[3]-.25,rationAt[4],rationAt[5]+B.sx*.35];F.set('ration',ra,true);
     const top=wp(F,'ration',0,.1,0);R=Hd([top.x+.02,top.y+.03,top.z+.04, 0,-1,-.2, -1,0,0, u<1.1?.6+fold*.35:.95]);L=Hd(LD,'ration.l');
     if(Math.abs(B.sx)>.45&&Math.sign(B.sx)!==B.sdir){B.sdir=Math.sign(B.sx);(Math.random()<.5?S.rustle:S.splash)()}
     cam=[-.4,0,0,0];
     if(B.mix>=1&&u>1.3){B.ph=1;B.t1=t-1.4;R_.open.visible=false;pb.l.textContent='Mixed.';}}
   else{// knead it, then eat it with the spoon
     const u=t-B.t1;if(u>2.4)pb.el.style.display='none';
     if(u<1.4){R=Hd([-.05+Math.sin(u*14)*.012,-.22,-.38, 0,-1,-.3, -1,0,0, .9]);R_.o.scale.set(1+Math.sin(u*14)*.04,1,1);F.set('cup',[.3,-.8,-.3,0,0,0],false);soundAt(F,[[(B.t1+.2)/999,S.rustle],[(B.t1+.8)/999,S.rustle]])}
     else{R_.o.scale.set(1,1,1);const c=((u-1.4)/1.7)%1,n=Math.floor((u-1.4)/1.7);F.set('spoon',null,true);const top=wp(F,'ration',0,kd==='tin'?.02:.1,0);
       R=Hd(K(c,[[0,top.x+.03,top.y+.06,top.z+.12, -.1,-.8,-1, -.4,1,0, .7],[.25,top.x+.0,top.y+.02,top.z+.1, -.2,-.9,-1, -.5,.9,0, .7],[.55,.025,-.11,-.1, -.3,.3,-1, -.5,.8,0, .75],[.7,.025,-.11,-.09, -.3,.3,-1, -.5,.8,0, .75],[1,top.x+.03,top.y+.06,top.z+.12, -.1,-.8,-1, -.4,1,0, .7]]),'spoon.r');
       F.P.spoon.blob.visible=c>.25&&c<.62;cam=[-.45+(c>.4&&c<.75?.2:0),0,c>.7?Math.sin(t*13)*.0025:0,0];if(n>=3){F.result=B.res;F.dur=t}}
     const col=B.res==='dry'?B.m.dryC:B.res==='wet'?B.m.wetC:B.m.okC;F.P.spoon.blob.material=mat(col,{r:B.res==='wet'?.08:.6});}
   // what is in the pouch looks like what you have made of it
   {const f=B.fill,surf=R_.surf,dry=new THREE.Color(B.m.dryC),ok=new THREE.Color(B.m.okC),wet=new THREE.Color(B.m.wetC),c=f<B.tgt?dry.clone().lerp(ok,f/B.tgt):ok.clone().lerp(wet,Math.min(1,(f-B.tgt)/.3));
    if(B.mix<1){const un=new THREE.Color(B.m.dryC).lerp(new THREE.Color(0x9aa2a2),Math.min(.6,f));c.copy(un.lerp(c,B.mix))}
    surf.material.color.copy(c);surf.material.roughness=f>B.tgt+.08?.08:f>B.tgt-.08?.5:1;surf.material.transparent=f>B.tgt+.08;surf.material.opacity=f>B.tgt+.08?.85:1;surf.position.y=(kd==='tin'?.012:-.04)+f*(kd==='tin'?.02:.035);
    R_.bits.forEach((b,i)=>{b.position.y=surf.position.y+(f>B.tgt+.08?-.004+Math.sin(t*2+i)*.002:f<B.tgt-.1?.006:.002);b.material=mat(f<B.tgt-.1?B.m.dryC:B.m.bits[i%3],{r:.7})});
    if(B.ph===1&&t-B.t1>1.4){const n=Math.floor((t-B.t1-1.4)/1.7);surf.position.y-=n*.008}}
   return{R,L,cam}}},
 cook:{dur:7,props:['pot','stick'],pose(F,k,t){const Pt=F.P.pot;F.set('pot',[0,-.72,-.62,0,0,0],true);
   // the water at a rolling boil: feed sticks under the pot to keep it there
   const n=2,c=cyc(k,n),flare=c>.55&&c<.8?1.6:1;Pt.fl.forEach((f,i)=>{const s=(.7+Math.sin(t*(9+i*2.3)+i)*.25+Math.random()*.1)*flare;f.scale.set(s,s*(1+Math.sin(t*13+i)*.2),s)});
   Pt.bubbles.forEach(b=>{const p=(t*1.6+b.userData.ph)%1;b.scale.setScalar(p<.85?.4+p*1.2:.01);b.position.y=.105+p*.004});if(Math.random()<.5)steam(F,wp(F,'pot',(Math.random()-.5)*.3,.13,(Math.random()-.5)*.3),.06);
   const sp=K(c,[[0,.35,-.85,-.35, 0,0,0],[.18,.35,-.85,-.35, 0,0,0],[.35,.2,-.6,-.45, -.3,.4,0],[.55,.08,-1.0,-.5, -.2,.2,0],[.62,.08,-1.0,-.5, -.2,.2,0]]);const held=c>.12&&c<.58;
   F.set('stick',c<.62?[sp[0],sp[1],sp[2],sp[3],sp[4],sp[5]]:[.35,-.85,-.35,0,0,0],c<.62||c>.95);
   const R=Hd(K(c,[[0,...RD],[.15,.36,-.8,-.2, 0,-1,-.2, -1,0,0, .4],[.6,.12,-.82,-.32, -.2,-.5,-1, -1,0,0, .4],[1,...RD]]),held?'stick.r':null,held?1:0);
   if(c>.55&&c<.62&&Math.random()<.4)dirt(F,wp(F,'pot',0,-.25,0),new V3(0,1.4,0),1);
   soundAt(F,[[.12,S.rustle],[.56,S.thud],[.62,S.tin],[.62,S.rustle],[1.12/2,S.rustle]]);
   return{R,L:Hd(LD),cam:[-.75,0,0,0]}}},
 clean:{dur:8,props:()=>era()<=1?['rifle','whet']:['rifle','rag','rod'],pose(F,k,t){const blade=!!F.P.whet;
   F.set('rifle',K(k,[[0,0,-.33,-.48,-.15,-1.25,.05],[.85,0,-.33,-.48,-.15,-1.25,.05],[.9,.02,-.22,-.42,-1.2,-.2,0],[.96,.02,-.22,-.42,-1.2,-.2,0],[1,.05,-.3,-.45,-.15,-1.25,.05]]),true);
   const L=Hd(LD,'rifle.l');let R;
   if(blade){// the stone drawn down the edge, again and again
     const st=cyc(k,8),p=st<.7?st/.7:1-(st-.7)/.3,pp=wp(F,'rifle',0,.02,-.15).lerp(wp(F,'rifle',0,.02,-.55),p);F.set('whet',null,true);R=Hd([pp.x,pp.y+.05,pp.z+.06, 0,-.3,-1, 0,-1,0, .6],'whet.r');soundAt(F,Array.from({length:8},(_,j)=>[j/8,S.out]))}
   else if(k<.5){// oily rag along the receiver and barrel
     const st=Math.sin(k/.5*PI*2*6),pp=wp(F,'rifle',0,.04,.05).lerp(wp(F,'rifle',0,.04,-.35),.5+st*.5);F.set('rod',[.35,-.7,-.4,0,0,0],false);F.set('rag',[pp.x,pp.y+.01,pp.z-.02,0,0,0],true);R=Hd([pp.x,pp.y+.06,pp.z+.05, 0,-.6,-1, 0,-1,0, .7])}
   else if(k<.85){// the rod pushed down the bore and drawn out
     F.set('rag',[.35,-.7,-.4,0,0,0],false);const st=cyc((k-.5)/.35,4),ins=st<.5?st/.5:1-(st-.5)/.5,mz=wp(F,'rifle',0,.03,-.64);F.set('rod',[mz.x,mz.y+.0,mz.z-.36+.3*ins,0,0,0],true);F.P.rod.o.quaternion.copy(F.P.rifle.o.quaternion);F.P.rod.snap=1;
     F.P.rod.o.position.copy(wp(F,'rifle',0,.03,-.64-.36+.3*ins));R=Hd([.12,-.32,-.4, 0,-.4,-1, -1,0,0, .4],'rod.r',cl((k-.5)/.05,0,1)*cl((.85-k)/.03,0,1));soundAt(F,Array.from({length:4},(_,j)=>[.5+j*.35/4,S.ram]))}
   else{F.set('rod',[.35,-.7,-.4,0,0,0],false);R=Hd([.12,-.32,-.28, 0,-.4,-1, -1,0,0, .4])}
   soundAt(F,[[.02,S.out],[.86,S.bolt],[.98,S.in]]);
   return{R,L,cam:K(k,[[0,-.55,0,0,0],[.85,-.55,0,0,0],[.9,-.32,.05,0,0],[.96,-.32,.05,0,0],[1,-.5,0,0,0]])}}},
 ammo:{dur:4.5,props:['crate','clip','pouch'],pose(F,k){const n=3,c=cyc(k,n),i=Math.floor(k*n);F.set('crate',[.08,-.8,-.62,.2,0,0],true);F.set('pouch',[-.15,-.62,-.24,.3,.2,0],true);
   F.P.crate.rounds.forEach((r,j)=>r.visible=j>i||(j===i&&c<.22));F.P.pouch.flap.rotation.x=k<.05||k>.95?0:-1.6;
   // into the crate, a clip out, looked over, pressed into the pouch
   const held=c>.22&&c<.84;if(held)F.set('clip',null,true);else F.set('clip',[0,-2,0,0,0,0],false);
   const R=K(c,[[0,.12,-.5,-.48, 0,-.9,-.4, 0,-.4,1, .2],[.18,0,-.72,-.55, 0,-1,-.3, 0,0,1, .3],[.25,0,-.7,-.55, 0,-1,-.3, 0,0,1, .8],[.5,.05,-.25,-.32, -.4,.3,-1, -.7,.3,.5, .8],[.75,-.12,-.5,-.22, -.2,-1,.2, 0,0,1, .8],[.85,-.13,-.56,-.23, -.2,-1,.2, 0,0,1, .3],[1,.12,-.5,-.48, 0,-.9,-.4, 0,-.4,1, .2]]);
   soundAt(F,[[.03,S.cloth],...Array.from({length:n},(_,j)=>[(j+.24)/n,S.rounds]),...Array.from({length:n},(_,j)=>[(j+.8)/n,S.in]),[.97,S.click]]);
   return{R:Hd(R,held?'clip.r':null,held?1:0),L:Hd([-.15,-.52,-.3, .4,-.2,-1, 0,-1,0, .5]),cam:K(c,[[0,-.75,0,0,0],[.3,-.8,0,0,0],[.5,-.35,0,0,0],[.75,-.8,0,0,0],[1,-.75,0,0,0]])}}},
 water:{dur:4.5,props:['barrel','canteen'],pose(F,k,t){F.set('barrel',[.05,-.28,-.92,0,0,0],true);
   F.set('canteen',K(k,[[0,-.12,-.45,-.48,0,.2,0],[.25,-.06,-.42,-.55,0,.1,0],[.33,0,-.49,-.66,0,0,0],[.75,0,-.49,-.66,0,0,0],[.85,-.06,-.38,-.5,0,.1,0],[1,-.12,-.45,-.48,0,.2,0]]),true);
   const C=F.P.canteen,off=k>.2&&k<.8;// the cap unscrewed into your fingers, the bottle filled at the tap, the cap screwed back
   C.cap.visible=!off;if(k>.1&&k<.2||k>.8&&k<.9)C.cap.rotation.y=t*-12;
   const st=F.P.barrel.stream;st.visible=k>.33&&k<.74;if(st.visible){st.scale.y=1+Math.sin(t*25)*.05;if(Math.random()<.4)drip(F,wp(F,'canteen',0,.15,0))}
   const cp=wp(F,'canteen',0,.14,0),capA=[cp.x+.01+Math.sin(t*18)*.006,cp.y+.07,cp.z+.03, 0,-1,-.2, 0,0,-1, .55],free=K(k,[[0,.18,-.45,-.4, -.2,.3,-1, -1,0,0, .4],[.3,.12,-.32,-.52, -.2,.6,-1, -1,0,0, .4],[.7,.12,-.32,-.52, -.2,.6,-1, -1,0,0, .4],[1,.18,-.45,-.4, -.2,.3,-1, -1,0,0, .4]]);
   const wc=K(k,[[0,0],[.07,1],[.2,1],[.27,0],[.73,0],[.8,1],[.92,1],[1,0]])[0],R=free.map((v,i)=>v+(capA[i]-v)*wc);
   soundAt(F,[[.1,S.click],[.34,S.pour],[.55,S.pour],[.85,S.click]]);
   return{R:Hd(R),L:Hd(LD,'canteen.l'),cam:K(k,[[0,-.5,0,0,0],[.3,-.45,0,0,0],[.75,-.45,0,0,0],[1,-.4,0,0,0]])}}},
 drink:{dur:2.8,props:['canteen'],pose(F,k,t){F.set('canteen',K(k,[[0,.12,-.32,-.45,-.2,0,0],[.3,.04,-.07,-.24,-1.25,0,0],[.75,.03,-.04,-.2,-1.65,0,0],[1,.12,-.32,-.45,-.2,0,0]]),true);F.P.canteen.cap.visible=false;
   soundAt(F,[[.35,S.splash],[.55,S.splash]]);return{R:Hd(RD,'canteen.r'),L:Hd(LD),cam:[K(k,[[0,-.35],[.35,.08],[.75,.22],[1,-.2]])[0],0,(k>.35&&k<.75?Math.sin(t*9)*.003:0),0]}}},
 // a letter home, written with your own hand: the mouse moves the pencil (or pen) over the page, the left button puts it to the paper.
 // Then it is folded in half and in half again, slipped into its envelope and the flap stuck down.
 letterhome:{dur:999,props:['letter','pencil','envelope'],setup(F){const Pp=F.P.letter,e=era();F.B={ph:'write',u:.12,v:.16,lu:null,lv:null,ink:0,armed:false,t1:0,rb:G.mouse&&G.mouse.r};
    if(Pp.tex){const x=Pp.tex.userData.x,W=512,H=Math.round(512*Pp.h/Pp.w);x.fillStyle=e<=0?'#d8bc8c':e<=2?'#e8dcbc':'#efe9d6';x.fillRect(0,0,W,H);
      if(e<=0){x.strokeStyle='rgba(90,60,30,.25)';for(let i=0;i<30;i++){x.beginPath();x.moveTo(0,i*H/30+Math.random()*4);x.lineTo(W,i*H/30+Math.random()*4);x.stroke()}}
      else if(e>=4){x.strokeStyle='rgba(80,110,170,.35)';x.lineWidth=1;for(let y=70;y<H-20;y+=34){x.beginPath();x.moveTo(20,y);x.lineTo(W-20,y);x.stroke()}}
      // the date at the top, already written
      x.fillStyle='rgba(30,30,60,.85)';x.font='italic 22px Georgia,serif';const w=G.war||{},yr=w.by!=null?w.by:w.s;x.fillText((e<=0?'From the camp, ':'In the field, ')+(yr<0?(-yr)+' BC':yr),W-250,40);Pp.tex.needsUpdate=true}
    F.ink=e<=0?'rgba(40,25,15,.92)':e<=3?'rgba(25,20,45,.92)':'rgba(55,55,65,.9)';
    const pb=pourBar();pb.el.style.display='block';pb.g.style.width='3px';pb.g.style.opacity='1';pb.l.textContent='Write your letter: move the mouse, hold the left button to write. Press E or right-click when you have finished.';pb.f.style.width='0%';pb.g.style.display='none';pb.r.textContent=''},
  mouse(F,dx,dy){const B=F.B;if(B.ph!=='write')return false;B.u=cl(B.u+dx*.0011,.04,.96);B.v=cl(B.v+dy*.0011,.07,.96);return true},
  onE(F){const B=F.B;if(B.ph!=='write')return true;if(B.ink<120){const pb=pourBar();pb.r.textContent='Write something first.';pb.r.style.color='#f0b08a';return true}
    B.ph='fold';B.t1=F.t;const pb=pourBar();pb.el.style.display='none';pb.g.style.display='';AU.paper&&AU.paper();return true},
  pose(F,k,t){const B=F.B,Pp=F.P.letter,E=F.P.envelope,w=Pp.w,h=Pp.h;let cam=[-.82,0,0,0];
   if(B.ph==='write'){F.set('letter',[0,-.4,-.33,-1.0,0,0],true);Pp.R.rotation.y=0;Pp.o.scale.set(1,1,1);F.set('envelope',[.2,-.5,-.3,-1.2,0,.2],true);
     const down=!!(G.mouse&&G.mouse.l);if(!down)B.armed=true;const ink=down&&B.armed;
     // the right button finishes too
     const rb=!!(G.mouse&&G.mouse.r);if(rb&&!B.rb)F.D.onE(F);B.rb=rb;
     if(ink&&Pp.tex){const x=Pp.tex.userData.x,W=512,H=Math.round(512*h/w),px=B.u*W,py=B.v*H;if(B.lu!=null){x.strokeStyle=F.ink;x.lineCap='round';x.lineJoin='round';x.lineWidth=2.6;x.beginPath();x.moveTo(B.lu*W,B.lv*H);x.lineTo(px,py);x.stroke();B.ink+=Math.hypot(px-B.lu*W,py-B.lv*H);Pp.tex.needsUpdate=true;if(Math.random()<.15)AU.mech&&AU.mech('paper')}B.lu=B.u;B.lv=B.v}else{B.lu=null}
     const pt=wp(F,'letter',-w/2+B.u*w,h/2-B.v*h,0);F.set('pencil',null,true);
     const R=[pt.x+.03,pt.y+.07+(ink?0:.012),pt.z+.05, -.3,-.55,-1, -.5,.6,.4, .6];
     return{R:Hd(R,'pencil.r'),L:Hd([-.13,-.45,-.34, .3,-.1,-1, 0,-1,0, .3]),cam}}
   const s=t-B.t1;F.set('pencil',[.2,-.5,-.32,0,0,0],s<.4);
   if(B.ph==='fold'){// in half side to side, then in half again bottom to top: the hands do the folding, a thumbnail runs along the crease
     const a=mj(s/1.1),b=mj((s-1.3)/1.0);Pp.R.rotation.y=-PI*.98*a;Pp.o.scale.set(1,1-.5*b,1);
     F.set('letter',[-.02+.05*a,-.4+.05*b,-.33,-1.0+.4*b,0,0],true);F.set('envelope',[.2,-.5,-.3,-1.2,0,.2],true);
     const edge=wp(F,'letter',w/2-.01,0,0),crease=wp(F,'letter',0,(b>0?-h/2:0)+.02,0);
     const R=s<1.25?[edge.x+.02,edge.y+.04,edge.z+.06, -1,-.2,-.6, 0,0,1, .5]:[crease.x+.04-.06*cl((s-2.1)/.5,0,1),crease.y+.03,crease.z+.05, -1,-.3,-.5, 0,.2,1, .85];
     soundAt(F,[[(B.t1+.4)/999,S.paper],[(B.t1+1.6)/999,S.paper]]);
     if(s>2.7){B.ph='env';B.t1=t}return{R:Hd(R),L:Hd([-.13,-.45,-.34, .3,-.1,-1, 0,-1,0, .3]),cam}}
   if(B.ph==='env'){// the envelope up in the left hand, flap open; the letter goes in; the flap is licked and pressed down
     E.set(cl(1-(s-1.6)/.6,0,1));F.set('envelope',null,true);const ep=wp(F,'envelope',0,.02,0),inn=mj((s-.5)/.9);
     F.set('letter',[ep.x+.02,ep.y+.09*(1-inn)+.01,ep.z+.01,-1.0+.6,0,0],s<1.45);
     const L=Hd([-.06,-.36,-.34, .6,.3,-1, 0,-.3,1, .5],'envelope.l');
     const R=s<1.45?[ep.x+.02,ep.y+.1*(1-inn)+.03,ep.z+.04, 0,-1,-.3, -1,0,0, .85]:s<2.4?[ep.x+.03,ep.y+.04,ep.z+.05, -1,-.3,-.4, 0,.2,1, .9]:[.15,-.5,-.35, 0,-.3,-1, -1,0,0, .5];
     cam=[-.55+(s>1.5&&s<2?.25:0),0,0,0];
     if(s>3.0){F.result='sealed';F.dur=t}return{R:Hd(R),L,cam}}}},
 write:{dur:7,props:['letter','pencil'],setup(F){G._writing=0},pose(F,k,t){const Pp=F.P.letter;F.set('letter',[0,-.4,-.36,-1.0,0,0],true);Pp.R.rotation.y=k>.9?-(k-.9)*28:0;
   const lines=8,lp=cl(k/.88,0,1)*lines,li=Math.min(lines-1,Math.floor(lp)),lx=lp-li;
   // along each line and down the page; the ink appears behind the pencil
   if(Pp.tex&&k<.88){const x=Pp.tex.userData.x,W=512,y=70+li*75,px=40+lx*(W-80);x.strokeStyle='rgba(20,20,60,.9)';x.lineWidth=2.4;x.beginPath();x.moveTo(px-6,y+Math.sin(t*40)*4);x.lineTo(px,y+Math.sin(t*47+1)*5);x.stroke();Pp.tex.needsUpdate=true}
   const pt=wp(F,'letter',-.085+lx*.17,.11-li*.028,0);F.set('pencil',null,true);
   const R=k<.88?[pt.x+.03,pt.y+.07+Math.abs(Math.sin(t*22))*.004,pt.z+.05, -.3,-.55,-1, -.5,.6,.4, .6]:[.15,-.5,-.35, 0,-.3,-1, -1,0,0, .5];
   soundAt(F,[[.02,S.paper],[.9,S.paper]]);return{R:Hd(R,'pencil.r'),L:Hd([-.12,-.45,-.36, .3,-.1,-1, 0,-1,0, .3]),cam:[-.8,0,0,0]}}},
 dig:{dur:8,props:['spade'],pose(F,k,t){const n=3,c=cyc(k,n),Sp=F.P.spade;
   // blade to the ground, foot on it (the body drops), lever back, earth lifted, swung aside and thrown
   F.set('spade',K(c,[[0,.06,-.35,-.55,-.7,0,0],[.12,.06,-.42,-.7,-1.15,0,0],[.3,.06,-.6,-.68,-1.25,0,0],[.42,.06,-.55,-.6,-.75,0,0],[.6,.12,-.32,-.5,-.35,-.4,0],[.72,.35,-.3,-.42,-.3,-1,.3],[.78,.38,-.3,-.42,-.3,-1.1,.5],[1,.06,-.35,-.55,-.7,0,0]]),true);
   const loaded=c>.42&&c<.74;if(Sp.clod.visible&&!loaded&&c>.7){dirt(F,wp(F,'spade',0,.04,-.5),new V3(1.6,1.2,-.6),8);S.thud()}Sp.clod.visible=loaded;
   soundAt(F,[[.3/n,S.dig],[1.3/n,S.dig],[2.3/n,S.dig]]);const foot=c>.2&&c<.36?Math.sin((c-.2)/.16*PI):0;
   return{R:Hd(RD,'spade.r'),L:Hd(LD,'spade.l'),cam:[-.6-foot*.15,K(c,[[0,0],[.6,0],[.75,.35],[1,0]])[0],-.07*foot,0]}}},
 sentry:{dur:9,props:['rifle'],pose(F,k){F.set('rifle',[.12,-.23,-.45,-.3,.3,.2],true);
   return{R:Hd(RD,'rifle.r'),L:Hd(LD,'rifle.l'),cam:K(k,[[0,0,0,0,0],[.15,-.02,.7,0,0],[.35,-.02,.7,0,0],[.5,.03,-.6,0,0],[.7,.03,-.6,0,0],[.85,-.08,.15,0,0],[1,0,0,0,0]])}}},
 map:{dur:5.5,props:['map'],pose(F,k,t){const M=F.P.map,open=K(k,[[0,0],[.1,0],[.22,1],[.85,1],[1,0]])[0];M.L.rotation.y=(1-open)*1.4;M.R.rotation.y=-(1-open)*1.4;
   F.set('map',K(k,[[0,0,-.55,-.4,-.5,0,0],[.12,0,-.38,-.45,-.85,0,0],[.85,0,-.38,-.45,-.85,0,0],[1,0,-.55,-.4,-.5,0,0]]),true);
   // a finger traces the route to the objective
   const tr=cl((k-.3)/.45,0,1),pt=wp(F,'map',lerp(-.1,.07,tr),lerp(-.08,.06,tr)+Math.sin(tr*PI)*.03,0);
   const R=k>.28&&k<.8?Hd([pt.x+.02,pt.y+.06,pt.z+.08, -.2,-.6,-1, 0,-1,.3, .95],null,0,0):Hd(RD,'map.r');
   soundAt(F,[[.12,S.paper],[.86,S.paper]]);return{R,L:Hd(LD,'map.l'),cam:[-.6+Math.sin(t*1.3)*.02,Math.sin(t*.9)*.04,0,0]}}},
 read:{dur:3.6,props:['letter'],pose(F,k,t){const M=F.P.letter,open=K(k,[[0,0],[.15,1],[.85,1],[1,0]])[0];M.L.rotation.y=(1-open)*1.5;M.R.rotation.y=-(1-open)*1.5;
   F.set('letter',K(k,[[0,0,-.6,-.35,-.3,0,0],[.15,0,-.22,-.33,-.15,0,0],[.85,0,-.22,-.33,-.15,0,0],[1,0,-.6,-.35,-.3,0,0]]),true);soundAt(F,[[.05,S.paper],[.86,S.paper]]);
   const rd=k>.2&&k<.82;return{R:Hd(RD,'letter.r'),L:Hd(LD,'letter.l'),cam:[-.3-(rd?(k-.2)*.3:0),rd?(Math.floor(k*30)%5)*.012-.02:0,0,0]}}},
 salute:{dur:2.2,props:[],pose(F,k){return{R:Hd(K(k,[[0,...RD],[.22,.12,.07,-.14, -.85,.25,-.3, 0,-.55,-.85, 0],[.72,.12,.07,-.14, -.85,.25,-.3, 0,-.55,-.85, 0],[.82,.25,-.4,-.15, 0,-1,0, -1,0,0, .2],[1,...RD]])),L:Hd(LD),cam:[0,0,0,0],hold:1}}},
 attention:{dur:1.2,props:[],pose(){return{R:Hd(RD),L:Hd(LD),cam:[0,0,0,0],hold:1}}},
 door:{dur:1.2,props:[],pose(F,k){soundAt(F,[[.35,S.out]]);return{R:Hd(K(k,[[0,...RD],[.3,.1,-.12,-.4, 0,1,-.2, 0,0,-1, 0],[.6,.1,-.1,-.66, 0,1,-.2, 0,0,-1, 0],[1,...RD]])),L:Hd(LD),cam:[0,0,-.01*Math.sin(k*PI),0]}}},
 pickup:{dur:1.6,props:[],pose(F,k){soundAt(F,[[.42,S.rustle]]);
   return{R:Hd(K(k,[[0,...RD],[.35,.1,-.62,-.5, 0,-1,-.3, 0,0,1, .1],[.45,.1,-.62,-.5, 0,-1,-.3, 0,0,1, 1],[.7,.05,-.2,-.34, -.3,.3,-1, -.8,.2,.5, 1],[.85,.05,-.2,-.34, -.3,.3,-1, -.8,.2,.5, 1],[1,...RD]])),L:Hd(LD),cam:K(k,[[0,0,0,0,0],[.4,-.55,0,-.02,0],[.7,-.15,0,0,0],[1,0,0,0,0]])}}},
 warm:{dur:3.5,props:[],pose(F,k,t){const rub=k>.45&&k<.85,s=Math.sin(t*16)*.03,R=rub?[.03,-.3+s,-.4, -.3,1,-.2, -1,0,0, .1]:[.1,-.28,-.5, 0,1,-.4, 0,-.3,-1, .15];
   return{R:Hd(R),L:Hd(rub?[-.03,-.3-s,-.4, .3,1,-.2, 1,0,0, .1]:mirror(R)),cam:[-.35,0,(P.cold||0)*Math.sin(t*40)*.002,0]}}},
 bandage:{dur:3.4,props:['packet','roll'],setup(F){F.wraps=[];const m=mat(0xf0eee6,{map:A.tex.fabric,r:.95});for(let i=0;i<9;i++){const w=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.015,14,1,true),m);w.material.side=THREE.DoubleSide;w.position.set(0,.03+i*.012,0);w.visible=false;F.L.h.add(w);F.wraps.push(w)}},
  pose(F,k,t){// the packet torn open, the dressing wound round the wound, tied off
   const tear=cl(k/.18,0,1);F.P.packet.a.position.x=-.045-tear*.06;F.P.packet.b.position.x=.045+tear*.06;F.set('packet',[0,-.3,-.36,0,0,0],k<.22);
   let R,on=k>=.2&&k<.86;if(k<.2)R=[.05,-.3,-.36, -.3,-.2,-1, -1,0,0, .9];else if(on){const a=(k-.2)/.66*PI*2*4;R=[Math.cos(a)*.07,-.33+Math.sin(a)*.06,-.36+Math.sin(a)*.03, -.4,-.2,-1, -1,0,0, .85];F.P.roll.core.scale.y=1-(k-.2)*.9}
   else R=K(k,[[.86,.05,-.33,-.36, -.3,-.2,-1, -1,0,0, .9],[.93,.12,-.3,-.38, 0,-.2,-1, -1,0,0, 1],[1,...RD]]);
   if(on)F.set('roll',null,true);else F.set('roll',[0,-2,0,0,0,0],false);const wr=Math.floor(cl((k-.2)/.66,0,1)*9);F.wraps.forEach((w,i)=>w.visible=i<wr);
   soundAt(F,[[.05,S.paper],[.3,S.cloth],[.6,S.cloth],[.9,S.rustle]]);return{R:Hd(R,on?'roll.r':null,on?1:0),L:Hd([-.04,-.36,-.44, .5,-.1,-1, 0,1,0, .3]),cam:[-.5,0,0,0]}}},
 radio:{dur:3,props:['handset'],pose(F,k){F.set('handset',K(k,[[0,.25,-.6,-.4,0,0,0],[.3,.16,-.03,-.04,0,-.2,.2],[.8,.16,-.03,-.04,0,-.2,.2],[1,.25,-.6,-.4,0,0,0]]),true);soundAt(F,[[.3,S.click],[.8,S.click]]);
   return{R:Hd(RD,'handset.r'),L:Hd(LD),cam:[-.05,-.05,0,K(k,[[0,0],[.3,.08],[.8,.08],[1,0]])[0]]}}},
 pat:{dur:2,props:[],pose(F,k){const s=Math.sin(k*PI*3),R=[.1,-.2-s*.02,-.52-s*.08, -.2,0,-1, 0,-1,.2, .05],on=k>.15&&k<.85;return{R:Hd(on?R:K(k,[[0,...RD],[.15,...R],[.85,...R],[1,...RD]])),L:Hd(LD),cam:[-.1,0,0,0]}}},
 // the drone's tablet: out of the pouch on your front, up in front of your face; and back down again
 tabletUp:{dur:1.05,props:['tablet'],pose(F,k){soundAt(F,[[.05,S.rustle],[.7,S.click]]);F.set('tablet',K(k,[[0,.05,-.6,-.3,-1.35,0,0],[.45,.03,-.3,-.36,-.6,0,0],[1,0,-.07,-.3,.12,0,0]]),true);
   return{R:Hd(RD,'tablet.r'),L:Hd(LD,'tablet.l'),cam:[K(k,[[0,0],[.5,-.25],[1,-.08]])[0],0,0,0],hold:0}}},
 tabletDown:{dur:.8,props:['tablet'],pose(F,k){soundAt(F,[[.6,S.rustle]]);F.set('tablet',K(k,[[0,0,-.07,-.3,.12,0,0],[.5,.03,-.3,-.36,-.6,0,0],[1,.05,-.65,-.3,-1.35,0,0]]),k<.97);
   return{R:Hd(RD,'tablet.r'),L:Hd(LD,'tablet.l'),cam:[K(k,[[0,-.08],[.5,-.25],[1,0]])[0],0,0,0]}}},
 // the hands at work: each brought in from rest, worked, and put back
 grind:{dur:4,props:[],pose(F,k,t){const on=k>.12&&k<.88,a=t*5.2,R0=[.06+Math.cos(a)*.09,-.44,-.5+Math.sin(a)*.09, 0,-.3,-1, 0,-1,0, .95],L0=[-.13,-.47,-.46, .2,-.2,-1, 0,-1,0, .5];
   soundAt(F,[[.2,S.rustle],[.45,S.rustle],[.7,S.rustle]]);return{R:Hd(on?R0:K(k,[[0,...RD],[.12,...R0],[.88,...R0],[1,...RD]])),L:Hd(on?L0:K(k,[[0,...LD],[.12,...L0],[.88,...L0],[1,...LD]])),cam:[-.62,0,-.05,0]}}},
 kneel:{dur:5,props:[],pose(F,k,t){const dn=K(k,[[0,0],[.15,1],[.85,1],[1,0]])[0],R0=[.025,-.2,-.3, 0,1,-.2, -1,0,0, .08],L0=[-.025,-.2,-.3, 0,1,-.2, 1,0,0, .08],on=k>.18&&k<.82;
   soundAt(F,[[.08,S.cloth],[.9,S.cloth]]);return{R:Hd(on?R0:K(k,[[0,...RD],[.18,...R0],[.82,...R0],[1,...RD]])),L:Hd(on?L0:K(k,[[0,...LD],[.18,...L0],[.82,...L0],[1,...LD]])),cam:[-.3*dn,0,-.62*dn,0],hold:1}}},
 groom:{dur:4,props:[],pose(F,k,t){const on=k>.15&&k<.85,s=Math.sin(t*9)*.025,R0=[.15,.0+s,-.16, 0,1,.3, -1,0,0, .55],L0=[-.15,.0-s,-.16, 0,1,.3, 1,0,0, .55];
   soundAt(F,[[.2,S.cloth],[.6,S.cloth]]);return{R:Hd(on?R0:K(k,[[0,...RD],[.15,...R0],[.85,...R0],[1,...RD]])),L:Hd(on?L0:K(k,[[0,...LD],[.15,...L0],[.85,...L0],[1,...LD]])),cam:[.08,0,0,Math.sin(t*1.5)*.02]}}},
 feet:{dur:5,props:[],pose(F,k,t){const dn=K(k,[[0,0],[.15,1],[.85,1],[1,0]])[0],on=k>.15&&k<.85,s=Math.sin(t*6)*.05,R0=[.1,-.78+s*.4,-.42+s, 0,-1,-.4, -1,0,0, .6],L0=[-.1,-.8,-.4, 0,-1,-.4, 1,0,0, .7];
   soundAt(F,[[.15,S.cloth],[.5,S.rustle],[.8,S.cloth]]);return{R:Hd(on?R0:K(k,[[0,...RD],[.15,...R0],[.85,...R0],[1,...RD]])),L:Hd(on?L0:K(k,[[0,...LD],[.15,...L0],[.85,...L0],[1,...LD]])),cam:[-1.05*dn,0,-.5*dn,0],hold:1}}},
 rub:{dur:3.5,props:[],pose(F,k,t){const on=k>.14&&k<.86,s=Math.sin(t*14)*.05,R0=[.05+s,-.31,-.42, 0,0,-1, 0,-1,0, .65],L0=[-.07,-.35,-.43, .3,0,-1, 0,1,0, .7];
   soundAt(F,[[.25,S.cloth],[.5,S.cloth],[.75,S.cloth]]);return{R:Hd(on?R0:K(k,[[0,...RD],[.14,...R0],[.86,...R0],[1,...RD]])),L:Hd(on?L0:K(k,[[0,...LD],[.14,...L0],[.86,...L0],[1,...LD]])),cam:[-.55,0,0,0]}}},
 stir:{dur:5,props:[],pose(F,k,t){const on=k>.12&&k<.88,a=t*2.4,R0=[.12+Math.cos(a)*.05,-.28,-.45+Math.sin(a)*.05, -.2,-.5,-1, -1,0,0, .95],L0=[-.02+Math.cos(a)*.07,-.42,-.6+Math.sin(a)*.07, -.2,-.5,-1, 1,0,0, .95];
   soundAt(F,[[.3,S.thud],[.65,S.thud]]);return{R:Hd(on?R0:K(k,[[0,...RD],[.12,...R0],[.88,...R0],[1,...RD]])),L:Hd(on?L0:K(k,[[0,...LD],[.12,...L0],[.88,...L0],[1,...LD]])),cam:[-.45,0,0,0]}}},
 take:{dur:2.4,props:[],pose(F,k){soundAt(F,[[.4,S.paper]]);
   return{R:Hd(K(k,[[0,...RD],[.3,.1,-.2,-.62, 0,0,-1, 0,1,0, .1],[.42,.1,-.2,-.62, 0,0,-1, 0,1,0, .9],[.7,.04,-.2,-.34, 0,.4,-1, 0,1,0, .9],[.85,.04,-.2,-.34, 0,.4,-1, 0,1,0, .9],[1,...RD]])),L:Hd(LD),cam:K(k,[[0,0,0,0,0],[.3,-.12,0,0,0],[.75,-.4,0,0,0],[1,0,0,0,0]])}}},
};
/* ---------------- play ---------------- */
let F=null;
function play(kind,o={}){const D=KIND[kind];if(!D||!G.cam||!G.fpArmKit)return false;stop();let kit;try{kit=G.fpArmKit()}catch(e){console.error(e);return false}const g=new THREE.Group();(G.scene||G.cam).add(g);
  const dur=o.dur||(typeof D.dur==='function'?D.dur():D.dur);
  F={kind,D,g,t:0,k:0,dur,done:o.done,played:{},parts:[],P:{},block:o.block!==false,cam:{pitch:0,yaw:0,dy:0,roll:0},from:o.from||G.fpFrom||null};G.fpFrom=null;
  F.R=rig(F,'R',kit);F.L=rig(F,'L',kit);
  for(const n of(typeof D.props==='function'?D.props():D.props)){try{const p=mkProp(n);p.o.visible=false;g.add(p.o);F.P[n]=p}catch(e){console.error(e)}}
  // F.set(name, [x,y,z,rx,ry,rz], visible): where an object should be; a null place means it is in a hand and goes where that hand goes
  F.set=(n,a,vis)=>{const p=F.P[n];if(!p)return;p.o.visible=!!vis;if(a){p.tgt=a;p.follow=false}else p.follow=true};
  g.position.copy(G.cam.position);g.rotation.set(0,G.cam.rotation.y,0);
  try{D.setup&&D.setup(F)}catch(e){console.error(e)}fin(g);G.fpHide=true;G.fpAnimOn=kind;return true}
function stop(done){if(!F)return;const f=F;F=null;f.g.parent&&f.g.parent.remove(f.g);G.fpHide=false;G.fpAnimOn=null;G._writing=0;if(PB)PB.el.style.display='none';if(done&&f.done)f.done(f.result)}
const _q=new Q(),_e=new THREE.Euler();
function gripOf(p,gn){const gd=p.grips[gn];if(!gd)return null;p.o.updateMatrix();const fd=new V3(...gd.fd).normalize().applyQuaternion(p.o.quaternion),pn=new V3(...gd.pn).normalize().applyQuaternion(p.o.quaternion);
  return{p:new V3(...gd.p).applyMatrix4(p.o.matrix).addScaledVector(fd,-.085).addScaledVector(pn,-.03),fd,pn,c:gd.c!=null?gd.c:1}}
// a held object placed so that its grip sits in the hand: rotation from the grip's frame to the hand's, then position
function follow(p,gn,r){const gd=p.grips[gn];if(!gd)return;const[bx_,by_,bz_]=basis(new V3(...gd.fd),new V3(...gd.pn)),[hx,hy,hz]=basis(r.fd,r.pn);
  _m.makeBasis(hx,hy,hz);_m2.makeBasis(bx_,by_,bz_).transpose();_m.multiply(_m2);p.o.quaternion.setFromRotationMatrix(_m);
  const at=r.W.clone().addScaledVector(r.fd,.085).addScaledVector(r.pn,.03),gp=new V3(...gd.p).applyQuaternion(p.o.quaternion);p.o.position.copy(at.sub(gp))}
function step(f,dt){const h=Math.min(dt,1/30);f.t+=dt*(G.vrWork?G.vrWork():1);f.k=cl(f.t/f.dur,0,1);let m={};try{m=f.D.pose(f,f.k,f.t)||{}}catch(e){console.error(e)}
  // a thing taken from where it lies (the rifle in the rack, the vest and helmet on the peg) starts where it really is and is carried from
  // there to the hands: the one on the rack is put out of sight at that moment, so there is only ever one of it
  if(f.from)for(const n in f.from){const p=f.P[n],src=f.from[n];if(!p||!src||p.xf!=null||!p.o.visible)continue;try{if(G.cam){f.g.position.copy(G.cam.position);f.g.rotation.set(0,G.cam.rotation.y,0)}src.updateWorldMatrix(true,true);f.g.updateMatrixWorld(true);
      const M=new THREE.Matrix4().copy(f.g.matrixWorld).invert().multiply(src.matrixWorld),sc=new V3();M.decompose(p.o.position,p.o.quaternion,sc);p.init=1;p.snap=0;p.follow=false;src.visible=false}catch(e){}p.xf=f.t}
  // objects that are placed: ease toward where they are being taken (a held thing moves with a little weight)
  for(const n in f.P){const p=f.P[n];if(p.follow||!p.tgt)continue;const a=p.tgt;if(!p.init||p.snap){if(!p.snap){p.o.position.set(a[0],a[1],a[2]);p.o.rotation.set(a[3],a[4],a[5])}p.init=1;p.snap=0;continue}
    const r=1-Math.exp(-dt*(p.xf!=null&&f.t-p.xf<.7?4.5:16));p.o.position.x+=(a[0]-p.o.position.x)*r;p.o.position.y+=(a[1]-p.o.position.y)*r;p.o.position.z+=(a[2]-p.o.position.z)*r;_q.setFromEuler(_e.set(a[3],a[4],a[5]));p.o.quaternion.slerp(_q,r)}
  // hands: the pose, or the grip on an object, on a spring; breathing and a little tremor on top
  const br=Math.sin(f.t*1.65);
  for(const side of['R','L']){const r=f[side],spec=m[side]||Hd(side==='R'?RD:LD),a=spec.f;let tp=new V3(a[0],a[1],a[2]),fd=new V3(a[3],a[4],a[5]),pn=new V3(a[6],a[7],a[8]),c=a[9];
    let held=false;if(spec.on&&spec.w>0){const[n,gn]=spec.on.split('.'),p=f.P[n];if(p&&!p.follow){const g=gripOf(p,gn);if(g){const w=spec.w;tp.lerp(g.p,w);fd.lerp(g.fd,w);pn.lerp(g.pn,w);c=lerp(c,g.c,w);held=w>.5}}
      else if(p&&p.follow&&p.grips[gn]){c=p.grips[gn].c!=null?p.grips[gn].c:c;r.carry=[p,gn]}}
    if(!spec.on||!(f.P[spec.on.split('.')[0]]||{}).follow)r.carry=null;
    // hands come up from your sides at the start, not out of nowhere
    {const ein=mj(Math.min(1,f.t/.45)),rest=side==='R'?RD:LD;if(ein<1)tp.set(lerp(rest[0],tp.x,ein),lerp(rest[1],tp.y,ein),lerp(rest[2],tp.z,ein))}
    r.tp=tp.clone();tp.y+=br*.0035;tp.x+=Math.sin(f.t*7.1+(side==='R'?0:2))*.0009;tp.z+=Math.sin(f.t*5.3+(side==='R'?1:3))*.0007;
    const k=held?900:280,dd=2*(held?1:.78)*Math.sqrt(k);if(!r.init){r.p.copy(tp);r.init=1}
    // the spring in small sub-steps (stable at any frame rate)
    {const n=Math.max(1,Math.ceil(h*Math.sqrt(k)/.12)),sh=h/n,ac=new V3();for(let i=0;i<n;i++){ac.copy(tp).sub(r.p).multiplyScalar(k).addScaledVector(r.v,-dd);r.v.addScaledVector(ac,sh);r.p.addScaledVector(r.v,sh)}}
    const rr=1-Math.exp(-dt*(held?40:14));r.fd.lerp(fd.normalize(),rr).normalize();r.pn.lerp(pn.normalize(),rr).normalize();r.c=lerp(r.c,c,1-Math.exp(-dt*12));
    solve(r);G.fpCurl&&G.fpCurl(r.h,r.c,spec.tg!=null?spec.tg:-1);const vis=r.p.y>-.95;r.u.visible=r.f.visible=r.h.visible=vis;
    if(r.carry)follow(r.carry[0],r.carry[1],r)}
  for(let i=f.parts.length-1;i>=0;i--){const q=f.parts[i];q.t+=dt;q.v.y+=q.grav*dt;q.o.position.addScaledVector(q.v,dt);if(q.fade){q.o.scale.setScalar(1+q.t*1.6);q.o.material.opacity=.22*(1-q.t/q.life)}if(q.t>q.life){q.o.parent&&q.o.parent.remove(q.o);f.parts.splice(i,1)}}
  return m}
const _up=G.updatePlayer;G.updatePlayer=function(dt){if(!F)return _up.apply(this,arguments);const f=F;
  let save=null;if(f.block){save={};const K_=G.keys;for(const k in K_)if(K_[k]){save[k]=1;K_[k]=false}}
  try{_up.apply(this,arguments)}finally{if(save)for(const k in save)G.keys[k]=true}
  if(!F||F!==f)return;const m=step(f,dt);
  // the head goes where the hands need it (pitch absolute unless holding still), eased in and out of the action
  const cm=m.cam||[0,0,0,0],ease=mj(Math.min(1,f.t/.45))*mj(Math.min(1,(f.dur-f.t)/.45)),c=f.cam,r=1-Math.exp(-dt*7);
  c.pitch=lerp(c.pitch,(cm[0]||0)-(m.hold?0:P.pitch),r);c.yaw=lerp(c.yaw,cm[1]||0,r);c.dy=lerp(c.dy,cm[2]||0,1-Math.exp(-dt*12));c.roll=lerp(c.roll,cm[3]||0,r);
  const br=Math.sin(f.t*1.65);G.cam.rotation.x+=c.pitch*ease+br*.004;G.cam.rotation.y+=c.yaw*ease;G.cam.rotation.z+=c.roll*ease;G.cam.position.y+=c.dy*ease+br*.003;
  f.g.position.copy(G.cam.position);f.g.rotation.set(0,G.cam.rotation.y-c.yaw*ease,0);f.g.updateMatrixWorld(true);
  if(f.t>=f.dur)stop(true)};
const _pa=G.playerAction;G.playerAction=function(a){if(F&&F.block)return;if(a==='bandage'&&P.alive&&!P.ride&&!P.chute&&!P.bandT&&P.state==='ready'&&((P.bleed>0)||P.hp<100)&&(P.band||0)>0){const r=_pa.apply(this,arguments);if(P.bandT>0)play('bandage',{dur:P.bandT,block:false});return r}return _pa.apply(this,arguments)};
const _sp=G.spawnPlayer;G.spawnPlayer=function(...a){stop();return _sp.apply(this,a)};
const _cv=G.clearVehicles;G.clearVehicles=function(){stop();return _cv.apply(this,arguments)};
const _iaF=G.interact;G.interact=function(){if(F&&F.D.onE){try{F.D.onE(F)}catch(e){console.error(e)}return true}return _iaF.apply(this,arguments)};
G.fpAnim={reg:(n,d)=>{KIND[n]=d},Hd,RD,LD,K,army,play,stop,mouse:(dx,dy)=>!!(F&&F.D.mouse&&F.D.mouse(F,dx,dy)),busy:()=>!!F,kinds:Object.keys(KIND),kind:()=>F&&F.kind,durOf:k=>{const d=KIND[k]&&KIND[k].dur;return typeof d==='function'?d():d},rationKind,meal,mealFact:()=>MFACT[meal().k==='mre'?'MRE':meal().n]||'',rationInfo:k=>Object.assign({},RATION[k||rationKind()],{tin:tinWhat()}),
  prop:n=>{try{return mkProp(n)}catch(e){return null}},_F:()=>F};
})();
