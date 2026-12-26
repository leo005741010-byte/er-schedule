{
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='leonida-map-v1';
const blank=()=>({seen:{},fav:{},notes:{},prog:{},mine:[],spoil:false,style:''});
const clean=o=>{const b=blank();if(!o||typeof o!=='object')return b;
  for(const k of['seen','fav','notes','prog'])if(o[k]&&typeof o[k]==='object')b[k]=o[k];
  if(Array.isArray(o.mine))b.mine=o.mine.filter(m=>m&&isFinite(m.x)&&isFinite(m.y)).map(m=>({id:String(m.id),name:String(m.name||''),x:+m.x,y:+m.y}));
  b.spoil=!!o.spoil;b.style=['atlas','night','photo'].includes(o.style)?o.style:'';return b};
let S;try{S=clean(JSON.parse(localStorage.getItem(KEY)))}catch{S=blank()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let tab='list',sel=null,only=new Set(),county='',mode='all',adding=false;
const map=$('#map'),sheet=$('#sheet'),body=$('#body'),wide=matchMedia('(min-width:760px)');

const all=()=>PLACES.concat(S.mine.map(m=>({...m,name:m.name||'我的圖釘',cat:'mine',at:'自訂',co:'',sure:1,text:''})));
const byId=id=>all().find(p=>p.id===id);
const hid=p=>p.spoil&&!S.spoil;
const label=p=>hid(p)?'劇情據點（已隱藏）':p.name;
const norm=s=>s.toLowerCase().replace(/[’'‘\s\-.]/g,'');
function shown(){const q=norm($('#q').value);
  return all().filter(p=>(!only.size||only.has(p.cat)||p.cat==='mine')&&(!county||p.co===county)&&(mode==='all'||(mode==='fav'?S.fav[p.id]:!S.seen[p.id]))&&(!q||norm(label(p)+(hid(p)?'':p.at+p.text+(p.en||''))+CATS[p.cat].n+(S.notes[p.id]||'')).includes(q)))}

// ── 視角
let k=1,tx=0,ty=0,W=0,H=0;
const pad=()=>wide.matches?{l:380,b:0}:{l:0,b:Math.min(sheet.offsetHeight,H*.5)};
function clamp(){const p=pad(),min=Math.min((W-p.l)/1000,(H-p.b)/1180)*.85;k=Math.min(26,Math.max(min,k));
  const cx=p.l+(W-p.l)/2,cy=(H-p.b)/2;tx=Math.min(cx-60*k,Math.max(cx-920*k,tx));ty=Math.min(cy-40*k,Math.max(cy-1150*k,ty))}
function go(x,y,z){const p=pad();k=z;tx=p.l+(W-p.l)/2-x*z;ty=(H-p.b)/2-y*z;draw()}
function fit(){const p=pad();const top=wide.matches?64:110;k=Math.min((W-p.l)/930,(H-p.b-top)/1190);go(500,590-top/2/k,k)}
function zoom(f,x,y){const p=pad();x??=p.l+(W-p.l)/2;y??=(H-p.b)/2;const o=k;k*=f;const wx=(x-tx)/o,wy=(y-ty)/o;clamp();tx=x-wx*k;ty=y-wy*k;draw()}
let raf=0;function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
const REG=[['拉莫克斯郡',470,150],['凱利郡',330,545],['倫納德郡',742,410],['綠茵河區',480,830],['雷歐奈達礁島',480,1045]];
const SEA=[['雷歐奈達灣',130,700],['大西洋',940,430]];
let groups=[];
const cvs=$('#base'),cx2=cvs.getContext('2d');const DPR=Math.min(2,devicePixelRatio||1);
function base(){if(Base.render(cx2,W,H,DPR,k,tx,ty))requestAnimationFrame(base)}
const curStyle=()=>S.style||(getComputedStyle(document.documentElement).colorScheme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches)?'night':'atlas');
function paint(){clamp();base();
  const items=shown(),out=[],txt=[],boxes=[];groups=[];
  const at=p=>[p.x*k+tx,p.y*k+ty];
  items.sort((a,b)=>(b.id===sel)-(a.id===sel)||(b.cat==='mine')-(a.cat==='mine')||(b.cat==='area')-(a.cat==='area')||b.sure-a.sure);
  for(const p of items){const[x,y]=at(p);const g=k<20&&p.id!==sel&&groups.find(g=>g.ps[0].id!==sel&&Math.hypot(g.x-x,g.y-y)<(only.size?20:30));if(g)g.ps.push(p);else groups.push({x,y,ps:[p]})}
  const free=(x,y,w,h)=>{const b=[x-w/2,y-h/2,x+w/2,y+h/2];if(boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]))return false;boxes.push(b);return true};
  groups=groups.filter(g=>g.x>-60&&g.y>-60&&g.x<W+60&&g.y<H+60);
  for(const g of groups)boxes.push([g.x-12,g.y-12,g.x+12,g.y+12]);
  groups.forEach((g,i)=>{const p=g.ps[0],c=CATS[p.cat],n=g.ps.length,on=p.id===sel;
    const seen=n===1&&S.seen[p.id];
    out.push(`<g class="pin" data-g="${i}" transform="translate(${g.x} ${g.y})" opacity="${seen&&!on?.5:1}"><circle r="22" fill="transparent"/>`+
    (n>1?`<circle r="${n>9?14:12}" fill="#fffdf6" stroke="${g.ps.every(q=>q.cat===p.cat)?c.c:'#1f4e5c'}" stroke-width="2.6"/><text y="4.5" style="fill:#17343c;stroke:none;font-size:13px">${n}</text>`:
    `<circle r="${on?17:11.5}" fill="${c.c}" stroke="${on?'#ffd84a':'#fff'}" stroke-width="${on?4:2}" ${p.sure?'':'stroke-dasharray="4 3"'}/><path d="${c.i}" transform="translate(-7.2 -7.2) scale(.6)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`)+'</g>');
    const t=label(p),w=[...t].reduce((a,ch)=>a+(ch>'\u2e80'?14:7.4),0)+6;
    if(on||p.cat==='area'||k>4.5){const spot=on?[0,35]:[[0,27],[0,-17],[w/2+15,5],[-w/2-15,5]].find(([a,b])=>g.x+a-w/2>pad().l+2&&g.x+a+w/2<W-2&&free(g.x+a,g.y+b-5,w,14));if(spot)txt.push(`<text x="${g.x+spot[0]}" y="${g.y+spot[1]}" font-size="13.5">${esc(t)}</text>`)}});
  for(const[t,x,y]of REG){const X=x*k+tx,Y=y*k+ty;if(k<2.4&&free(X,Y,t.length*19,22))txt.push(`<text x="${X}" y="${Y+6}" font-size="19" opacity=".8">${t}</text>`)}
  for(const[t,x,y]of SEA)txt.push(`<text class="water" x="${x*k+tx}" y="${y*k+ty}" font-size="14">${t}</text>`);
  $('#pins').innerHTML=out.join('')+txt.join('')}

// ── 手勢
const pts=new Map();let moved=0,last=null;
map.addEventListener('pointerdown',e=>{map.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;else moved=99;last=null});
map.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];
  if(pts.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>6){if(sheet.dataset.s!=='0'&&!sel&&!wide.matches)snap(0);tx+=n[0]-o[0];ty+=n[1]-o[1];draw()}}
  pts.set(e.pointerId,n);
  if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    if(last){tx+=m[0]-last.m[0];ty+=m[1]-last.m[1];zoom(d/last.d,...m)}last={d:d||1,m}}});
const up=e=>{if(!pts.delete(e.pointerId))return;last=null;if(e.type==='pointerup'&&moved<=6&&!pts.size)tap(e.clientX,e.clientY)};
map.addEventListener('pointerup',up);map.addEventListener('pointercancel',up);
map.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false});
function tap(x,y){
  if(adding){const m={id:'m'+Date.now(),name:'',x:Math.round((x-tx)/k*10)/10,y:Math.round((y-ty)/k*10)/10};S.mine.push(m);save();setAdd(false);open(m.id);$('#pname')?.focus();return}
  let best=null,d=24;for(const g of groups){const q=Math.hypot(g.x-x,g.y-y);if(q<d){d=q;best=g}}
  if(!best){sel=null;snap(0);render();draw();return}
  if(best.ps.length>1){const xs=best.ps.map(p=>p.x),ys=best.ps.map(p=>p.y);go((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2,Math.min(26,k*2.3))}
  else open(best.ps[0].id,true)}
function setAdd(v){adding=v;$('#add').setAttribute('aria-pressed',v);$('#tip').hidden=!v}
$('#zin').onclick=()=>zoom(1.6);$('#zout').onclick=()=>zoom(1/1.6);$('#fit').onclick=fit;$('#add').onclick=()=>{setAdd(!adding);if(adding)snap(0)};

// ── 面板
const snap=n=>{sheet.dataset.s=n;$('#more').textContent=n?'收合':'清單';if(!n)document.activeElement?.blur();draw()};
sheet.addEventListener('transitionend',()=>draw());
let gy=null;const grip=$('#grip');
grip.addEventListener('pointerdown',e=>{gy=e.clientY;grip.setPointerCapture(e.pointerId)});
grip.addEventListener('pointerup',e=>{const d=e.clientY-gy,s=+sheet.dataset.s;gy=null;if(Math.abs(d)>24)snap(Math.max(0,Math.min(2,s+(d<0?1:-1)*(Math.abs(d)>260?2:1))));else snap(s?0:1)});
grip.addEventListener('click',e=>{if(e.detail===0)snap((+sheet.dataset.s+1)%3)});
function open(id,stay){const p=byId(id);if(!p)return;sel=id;tab='list';render();snap(1);body.scrollTop=0;
  if(stay&&k>2)draw();setTimeout(()=>go(p.x,p.y,Math.max(k,p.cat==='area'?5:9)),wide.matches?0:240)}
const ico=c=>`<span class="ico" style="background:${CATS[c].c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CATS[c].i}"/></svg></span>`;
const JUMP=[['罪惡市',778,752,3.2],['市中心',802,768,9],['小古巴',752,768,9],['海洋沙灘',884,792,8],['罪惡市機場',704,806,8],['萊托礁',650,1044,8],['南風鎮',288,1098,8],['蓋爾霍恩港',214,498,7],['安柏希亞',546,512,8],['綠茵河區',500,840,3],['卡拉加山',470,230,3.5],['哈姆雷特鎮',668,916,8]];
function chips(){$('#cats').innerHTML=`<button data-c="*" aria-pressed="${!only.size}">全部</button>`+Object.entries(CATS).filter(([v])=>v!=='mine').map(([v,c])=>`<button data-c="${v}" aria-pressed="${only.has(v)}">${ico(v)}${c.n}</button>`).join('')}
function listHTML(){const a=shown();
  const q=norm($('#q').value),hit=p=>q&&norm(label(p)).includes(q)?0:1;
  return a.length?a.sort((x,y)=>hit(x)-hit(y)||Object.keys(CATS).indexOf(x.cat)-Object.keys(CATS).indexOf(y.cat)||label(x).localeCompare(label(y))).map((p,i,z)=>`${!q&&(!i||z[i-1].cat!==p.cat)?`<li class="sec">${CATS[p.cat].n}</li>`:''}<li><button data-id="${esc(p.id)}">${ico(p.cat)}<span><b>${esc(label(p))}</b><small>${esc(hid(p)?'點開可顯示':p.at+(p.en?'・'+p.en:''))}</small></span><small>${S.seen[p.id]?'去過':''}${S.fav[p.id]?' ★':''}</small></button></li>`).join(''):'<li><p class="soft">沒有符合的地點，換個關鍵字或清除篩選。</p></li>'}
function render(){sheet.classList.toggle('card',!!(tab==='list'&&sel));chips();
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));
  const p=tab==='list'&&sel&&byId(sel);
  if(p){const mine=p.cat==='mine',m=mine&&S.mine.find(x=>x.id===p.id);
    body.innerHTML=`<div class="top"><button data-a="back">返回清單</button><button data-a="close">關閉</button></div>`+(hid(p)?`<h1>劇情據點</h1><p>這個地點會透露主線進度。</p><button class="main" data-a="spoil">顯示劇情據點</button>`:
    `<h1>${esc(p.name)}</h1>${p.en?`<p class="en">${esc(p.en)}</p>`:''}<p class="soft">${CATS[p.cat].n}・${esc(p.at)}${p.co?'・'+COUNTIES[p.co]:''}</p>
    ${mine?`<label class="soft" for="pname">圖釘名稱</label><input class="txt" id="pname" value="${esc(m.name)}" placeholder="例如：好車刷新點">`:`<p>${esc(p.text)}</p>`}
    ${p.sure?'':'<p class="note">位置待確認：只知道大概區域，圖釘以虛線外框表示。</p>'}
    <div class="acts"><button data-a="seen" aria-pressed="${!!S.seen[p.id]}">${S.seen[p.id]?'已去過':'標記去過'}</button><button data-a="fav" aria-pressed="${!!S.fav[p.id]}">${S.fav[p.id]?'已收藏':'加入收藏'}</button>${mine?'<button data-a="del">刪除圖釘</button>':''}</div>
    <label class="soft" for="note">我的筆記</label><textarea id="note" placeholder="任務、保險箱、刷車點…">${esc(S.notes[p.id]||'')}</textarea>
    ${near(p)}`)}
  else if(tab==='list'){
    body.innerHTML=`<div class="row">${[['all','全部'],['todo','還沒去'],['fav','收藏']].map(([v,t])=>`<button data-m="${v}" aria-pressed="${mode===v}">${t}</button>`).join('')}<select id="co" aria-label="依郡篩選"><option value="">所有郡</option>${Object.entries(COUNTIES).map(([v,t])=>`<option value="${v}" ${county===v?'selected':''}>${t}</option>`).join('')}</select></div>
    <h2>快速前往</h2><div class="row">${JUMP.map(([t,x,y,z])=>`<button data-j="${x},${y},${z}">${t}</button>`).join('')}</div>
    <p class="soft" id="cnt"></p><ul id="list"></ul>`;fill()}
  else if(tab==='prog'){body.innerHTML=`<h1>收集進度</h1><p class="soft">達到「100% 需要」就算完成該項。數字整理自多個攻略站，請以遊戲內的進度頁為準。</p>${GOALS.map(([id,n,max,need,t])=>{const v=+S.prog[id]||0;return`<div class="prog" data-p="${id}"><div><b>${n}</b><span>100% 需要 ${need}，共 ${max}</span></div><div class="track"><i style="width:${Math.min(100,v/need*100)}%"></i></div><p class="soft">${t}</p><div class="step"><button data-d="-1" aria-label="${n}減一">－</button><input id="p-${id}" inputmode="numeric" value="${v}" aria-label="${n}數量"><button data-d="1" aria-label="${n}加一">＋</button></div></div>`}).join('')}`}
  else body.innerHTML=`<h1>橘岸隨行地圖</h1><p>給 GTA 6 玩家用的中文地點示意圖，共 ${PLACES.length} 個地點。這是玩家自製的非官方作品，與 Rockstar Games、Take-Two 無關。</p>
    <h2>地圖樣式</h2><div class="acts">${[['','自動'],['atlas','彩色'],['photo','空拍風'],['night','夜間']].map(([v,t])=>`<button data-s="${v}" aria-pressed="${S.style===v}">${t}</button>`).join('')}</div>
    <h2>這張圖怎麼看</h2><p>底圖是原創繪製的示意圖，不是遊戲地圖的複本。海岸、街道、建築和樹木都是裝飾，不能拿來量距離或對照遊戲街道。實線圖釘有相對位置的資料，虛線圖釘只知道大概區域。</p><p>地點整理自 2026 年 12 月的玩家攻略搜尋結果，沒有在遊戲中逐一核對。來源互相矛盾時，說明裡會寫出來。</p><p>中文地名參考繁中玩家常用譯名，沒有通用譯名的是暫譯，所以每個地點都附上英文原名。</p>
    <h2>劇情據點</h2><button data-a="tspoil" aria-pressed="${S.spoil}">${S.spoil?'目前顯示，改為隱藏':'目前隱藏，改為顯示'}</button>
    <h2>備份</h2><p>標記和筆記只存在這支裝置的瀏覽器。換手機前，複製備份，再到新手機貼上還原。</p><textarea id="bk" aria-label="備份資料" placeholder="把備份貼在這裡"></textarea><div class="acts"><button data-a="copy">複製備份</button><button data-a="restore">還原備份</button></div><p id="msg" role="status" class="soft"></p>`}
function near(p){const a=all().filter(q=>q.id!==p.id&&q.cat!=='mine').map(q=>[Math.hypot(q.x-p.x,q.y-p.y),q]).sort((a,b)=>a[0]-b[0]).slice(0,5);
  return`<h2>附近地點</h2><ul id="list">${a.map(([,q])=>`<li><button data-id="${q.id}">${ico(q.cat)}<span><b>${esc(label(q))}</b><small>${esc(hid(q)?'點開可顯示':q.at)}</small></span><small></small></button></li>`).join('')}</ul>`}
function fill(){const l=$('#list');if(l&&$('#cnt')){l.innerHTML=listHTML();$('#cnt').textContent=`顯示 ${shown().length} 個地點，已去過 ${PLACES.filter(p=>S.seen[p.id]).length} / ${PLACES.length}`}}
const refresh=()=>{save();render();draw()};
document.querySelector('nav').onclick=e=>{const t=e.target.dataset.t;if(!t)return;tab=t;sel=null;if(sheet.dataset.s==='0')snap(1);render();body.scrollTop=0;draw()};
$('#q').addEventListener('input',()=>{if(tab!=='list'||sel){tab='list';sel=null;render()}else fill();draw()});
$('#q').addEventListener('focus',()=>{if(sel||tab!=='list'){tab='list';sel=null;render()}snap(2)});
$('#more').onclick=()=>snap(sheet.dataset.s==='0'?1:0);
$('#cats').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.c,x=$('#cats').scrollLeft;if(v==='*')only.clear();else if(!only.delete(v))only.add(v);sel=null;if(!wide.matches)snap(0);refresh();$('#cats').scrollLeft=x};
// 鎖住整頁縮放，避免雙指手勢把 App 畫面縮小（iOS）
for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.id)return open(d.id);
  if(d.m){mode=d.m;return refresh()}
  if(d.j){const[x,y,z]=d.j.split(',').map(Number);if(!wide.matches)snap(0);return void setTimeout(()=>go(x,y,z),230)}
  if(d.s!==undefined)return setStyle(d.s);
  if(d.d){const r=b.closest('.prog');return setProg(r,(+S.prog[r.dataset.p]||0)+ +d.d)}
  switch(d.a){
    case'back':sel=null;if(!wide.matches)snap(1);return refresh();
    case'close':sel=null;snap(0);return refresh();
    case'seen':case'fav':S[d.a][sel]?delete S[d.a][sel]:S[d.a][sel]=1;return refresh();
    case'del':S.mine=S.mine.filter(m=>m.id!==sel);for(const o of['seen','fav','notes'])delete S[o][sel];sel=null;return refresh();
    case'spoil':S.spoil=true;return refresh();
    case'tspoil':S.spoil=!S.spoil;return refresh();
    case'copy':{const t=JSON.stringify(S);$('#bk').value=t;(navigator.clipboard?.writeText(t)??Promise.reject()).then(()=>$('#msg').textContent='已複製備份。',()=>{$('#bk').select();$('#msg').textContent='無法自動複製，請手動複製上面的文字。'});return}
    case'restore':try{const o=JSON.parse($('#bk').value);if(!o||typeof o.seen!=='object')throw 0;S=clean(o);refresh();$('#msg').textContent='已還原備份。'}catch{$('#msg').textContent='內容不是有效的備份，請重新貼上完整文字。'}
  }});
function setProg(r,v){const g=GOALS.find(g=>g[0]===r.dataset.p);v=Math.max(0,Math.min(g[2],Math.round(v)||0));S.prog[g[0]]=v;save();r.querySelector('input').value=v;r.querySelector('.track i').style.width=Math.min(100,v/g[3]*100)+'%'}
body.addEventListener('input',e=>{const t=e.target;if(t.id==='note'){t.value?S.notes[sel]=t.value:delete S.notes[sel];save()}
  if(t.id==='pname'){S.mine.find(m=>m.id===sel).name=t.value;save();body.querySelector('h1').textContent=t.value||'我的圖釘';draw()}});
body.addEventListener('change',e=>{if(e.target.id==='co'){county=e.target.value;refresh();if(county){const a=PLACES.filter(p=>p.co===county);go(a.reduce((s,p)=>s+p.x,0)/a.length,a.reduce((s,p)=>s+p.y,0)/a.length,Math.max(1,(W-pad().l)/420))}}
  const r=e.target.closest('.prog');if(r)setProg(r,+e.target.value)});
function setStyle(v){S.style=v;save();render();Base.style(curStyle());draw()}
$('#sty').onclick=()=>{const a=['atlas','photo','night'];setStyle(a[(a.indexOf(curStyle())+1)%3])};
let drawn=curStyle();const themed=()=>{if(!S.style&&curStyle()!==drawn){Base.style(drawn=curStyle());draw()}};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',themed);const mo=new MutationObserver(themed);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
const so=new ResizeObserver(()=>{$('#tools').style.bottom=wide.matches?'16px':(sheet.dataset.s==='2'?-400:sheet.offsetHeight+12)+'px'});so.observe(sheet);
let first=true;const ro=new ResizeObserver(()=>{W=map.clientWidth;H=map.clientHeight;cvs.width=W*DPR;cvs.height=H*DPR;if(first){first=false;fit()}else draw()});
render();ro.observe(map);
setTimeout(()=>{Base.init(curStyle());$('#load').hidden=true;draw()},60);
if('serviceWorker'in navigator&&self===top&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
}
