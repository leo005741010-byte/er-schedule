// 底圖引擎：原創示意地形。用固定亂數種子產生海岸、地形、街廓與建築，再切成圖磚快取。
// 座標系 1000×1180；街道、建築和樹木都是裝飾，不對應遊戲內的實際位置。
const Base=(()=>{
const W=1000,H=1180;
const STY={
 atlas:{sea:'#7cc4d8',deep:['#8ccfdf','#a0dae4','#b8e6e8'],coast:'#7f9a86',sand:'#f3e3b3',lum:[[176,205,142],[116,163,104]],kel:[[226,224,170],[184,203,138]],leo:[[232,221,160],[196,206,130]],dal:[[226,226,198],[198,211,166]],mar:[[182,208,150],[132,178,134]],shade:70,tree:'#6f9f62',tree2:'#5b8b55',water:'#86cbdc',field:['#e6d892','#cbd488','#dcc983','#b9cc7d'],street:'#ffffff',block:'#ece7da',park:'#b9d99a',roof:['#d8d0c1','#cfc6b8','#e2d6c3','#c9cdd0'],tower:['#b9c6d1','#d3dae0','#a9b7c4'],hot:['#f2b8a8','#f6dca0','#a9dccf','#f0cfe0'],ware:['#b7bcc0','#c9b9a4','#a8b3b8'],shadow:'rgba(60,60,80,.28)',hw:'#f6b24a',hwc:'#b56f1c',rd:'#fff3b8',rdc:'#b8a878',rail:'#7d7f88',pave:'#c8ccd2',run:'#7d848f',ink:'#fff'},
 night:{sea:'#0b2a3c',deep:['#0e3346','#123d50','#184a5a'],coast:'#2f6a70',sand:'#6d6748',lum:[[42,66,52],[28,50,42]],kel:[[62,68,52],[48,60,48]],leo:[[68,66,48],[54,62,46]],dal:[[58,62,64],[46,56,56]],mar:[[40,66,58],[28,54,52]],shade:45,tree:'#2c5a45',tree2:'#234a3b',water:'#12485a',field:['#5c5a3a','#4b5b3c','#565037','#435538'],street:'#8a8364',block:'#353d47',park:'#2e5843',roof:['#4d5560','#46505c','#575b62','#414c58'],tower:['#6d8296','#7f93a4','#5c7288'],hot:['#a5665e','#a88b55','#4f8a80','#94688a'],ware:['#535c64','#5e564b','#49545c'],shadow:'rgba(0,0,0,.45)',hw:'#e29a3c',hwc:'#5c3a10',rd:'#c9b876',rdc:'#4b4630',rail:'#7e8794',pave:'#48515c',run:'#77818d',ink:'#fff'},
 photo:{sea:'#123f5c',deep:['#1a5570','#2b7486','#4fa09f'],coast:'#8c8a68',sand:'#d9c79a',lum:[[74,96,54],[44,70,40]],kel:[[126,124,78],[86,100,58]],leo:[[132,122,74],[92,104,54]],dal:[[116,118,92],[84,98,68]],mar:[[86,104,64],[56,82,60]],shade:90,tree:'#3d5f34',tree2:'#2f4f2c',water:'#2a5f6c',field:['#8f8a4e','#6f8444','#a08c58','#5f7a3e'],street:'#8b8c8c',block:'#a39f90',park:'#5f8447',roof:['#c9c3b6','#b0a596','#a88470','#9aa2a6'],tower:['#dfe5e8','#aebcc6','#8a9cab'],hot:['#e6d6c8','#e9e2cf','#c6d8d2','#d9b9a6'],ware:['#c4c8ca','#a89b8a','#8d9aa0'],shadow:'rgba(0,0,0,.42)',hw:'#a9a9a4',hwc:'#5e5f5c',rd:'#9b9a92',rdc:'#66665f',rail:'#5b544c',pave:'#a7a9a8',run:'#5c6166',ink:'#fff'}
};
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y)=>noise(x,y)*.52+noise(x*2.1,y*2.1)*.27+noise(x*4.3,y*4.3)*.14+noise(x*8.7,y*8.7)*.07;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const poly=p=>{const q=new Path2D;p.forEach((a,i)=>i?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));q.closePath();return q};
function rough(d,amp,step){const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);const L=e.getTotalLength(),n=Math.ceil(L/step),o=[];
 for(let i=0;i<n;i++){const p=e.getPointAtLength(L*i/n);o.push([p.x+(fbm(p.x*.11+9,p.y*.11)-.5)*amp*2.4,p.y+(fbm(p.x*.11,p.y*.11+40)-.5)*amp*2.4])}return o}
const blob=(x,y,a,b,s=1)=>{const o=[];for(let i=0;i<64;i++){const t=i/64*6.2832,r=.82+.42*(noise(Math.cos(t)*1.7+x*.31,Math.sin(t)*1.7+y*.31)-.2)*s;o.push([x+Math.cos(t)*a*r,y+Math.sin(t)*b*r])}return o};
const SHORE='M300 190Q360 120 470 118T700 116Q790 130 806 210T836 370Q850 450 838 540T842 650Q846 700 836 760T838 850Q800 900 760 930T660 972Q560 990 500 950T380 920Q330 880 318 830T290 740Q250 680 236 620T184 540Q168 480 196 440T214 350Q230 250 300 190Z';
const BEACH='M874 656Q896 648 904 690T902 800Q892 826 874 812T870 720Z',HOG='M66 420Q92 398 120 424T124 466Q94 478 72 458Z';
const ISL=[[152,516,20,25],[846,752,14,10],[850,709,15,12],[848,732,6,5],[846,674,8,6],[884,542,18,26],[400,72,31,16],[500,56,35,14],[590,60,28,14],[680,72,32,15],[766,92,26,14],[650,1044,42,24],[708,998,20,13],[590,1070,30,13],[518,1093,28,12],[470,1108,20,9],[420,1112,19,9],[368,1110,21,10],[284,1098,42,20],[548,1128,19,8],[330,1140,15,8],[444,1090,6,4],[554,1086,5,4],[620,1086,6,4],[250,800,8,12],[130,560,7,9],[846,872,9,6]];
const LAKES=['M596 482Q614 440 668 450T700 510Q684 556 634 546T596 482Z','M528 190Q546 176 566 194T554 214Q532 212 528 190Z','M322 330q10-8 18 2t-8 10-10-12Z','M720 262q14-6 20 6t-14 12-6-18Z'];
const RIVERS=[['M640 116Q664 180 648 254T600 340Q640 400 646 452',2.4],['M548 210Q520 260 470 290T384 330Q300 350 232 372',1.6],['M414 440Q388 480 392 510T432 594Q452 622 440 656T470 740Q500 800 516 860T520 968',2.4],['M650 546Q640 640 600 720T560 800Q548 880 560 984',2.2],['M440 700Q380 760 372 830T350 880',1.5]];
// 道路：[路徑, 等級, 路號, 路標座標]
const ROADS=[
['M214 498Q250 600 300 690T340 756Q440 790 520 780T704 780L770 778',3,'404',[[262,618],[440,781],[620,781]]],
['M214 498Q232 420 262 372T384 300',3,'404',[[238,412]]],
['M700 152Q720 230 736 330T740 480Q742 580 772 660T770 780Q768 860 740 912',3,'97',[[731,300],[744,540],[772,850]]],
['M440 170Q470 230 520 300T566 420Q572 480 574 520T610 660Q640 760 652 830T668 916',2,'35',[[540,350],[590,600]]],
['M214 498Q300 500 386 508T548 526Q630 566 694 590T766 650',2,'82',[[330,502],[640,570]]],
['M384 280Q470 300 548 326T620 290 700 152',2,'183',[[490,306]]],
['M566 420Q640 420 700 430T800 468',2,'628',[[660,424]]],
['M668 916Q690 950 692 976T672 1030L650 1044Q620 1064 590 1070L518 1093 470 1108 420 1112 368 1110 284 1098',2,'1A',[[688,966],[555,1081],[330,1105]]],
['M340 756Q350 830 402 888T540 930 668 916',1,'62',[[440,905]]],
['M386 494Q420 470 430 446T470 380 470 300',1],['M386 494Q400 540 414 552T432 594 372 652 300 690',1],['M432 594Q520 600 610 660',1],
['M384 280Q400 230 440 216T482 218 520 240 548 196',1],['M324 424Q290 400 262 372',1],['M324 424Q350 460 386 494',1],['M800 468Q820 540 806 620L790 664',1],['M700 152Q600 130 500 150T440 170',1],
['M668 738Q700 740 760 742H846L888 744',2],['M790 700Q820 706 850 709T888 704',2],['M800 800Q840 800 880 798',2],['M887 668V806',2],['M668 738Q640 760 640 780',2],['M214 498Q180 505 152 516',1],['M690 862Q740 820 772 786T836 690',2],['M676 700Q720 712 752 742T828 792',1],['M806 540H884',1],['M194 440L120 442',1],['M692 976L708 998',1]];
const RAIL='M664 930Q664 870 660 830T668 700Q680 650 640 610T566 500Q540 400 440 330T290 330';
const LOOPS=['M206 548q10-12 26-8t12 14q-12 6-10 14t-22 4 -6-24Z','M560 520q8-5 14 0t0 7-14 0 0-7Z','M320 556q10-6 20 0t0 9-20 0 0-9Z','M420 440q10-10 22-3t2 14-16 2-8-13Z'];
const STRIPS=[[704,806,52,22,-.08,2],[92,440,30,7,.5,1],[742,540,26,7,.2,1],[470,790,24,6,-.3,1],[276,1094,32,12,.12,2]];
const TOWNS=[[668,918,24,17,.1],[214,498,26,26,-.12],[546,512,22,20,.18],[694,588,21,15,-.2],[800,470,20,20,.05],[336,764,24,18,-.3],[402,888,15,10,.4],[384,280,13,10,.3],[620,276,13,10,-.25],[550,322,11,8,.1],[700,152,17,11,.15],[432,594,10,8,.5],[386,494,9,8,-.4],[650,1043,30,13,.12],[290,1098,20,9,.12],[590,1070,18,6,-.3],[518,1093,16,6,-.25],[152,516,10,14,0],[708,998,11,7,.3],[324,424,7,5,.2],[790,600,14,12,0],[560,196,6,4,0],[640,770,14,12,0]];
// 市區街廓性格：座標, 類型
const DIST=[[800,768,'tower'],[766,728,'mid'],[778,668,'mid'],[738,682,'ware'],[812,694,'tower'],[752,703,'mid'],[718,712,'house'],[752,768,'mid'],[692,744,'house'],[762,804,'house'],[764,848,'house'],[722,652,'tower'],[822,820,'port'],[800,850,'house'],[888,742,'hot'],[886,692,'hot'],[884,796,'hot'],[846,752,'villa'],[850,709,'villa'],[736,824,'ware'],[680,690,'house'],[690,860,'house']];

let contour,palms,boats,piers,tex,main,isles,land,lakes,mask,road,city,trees,fields,blocks,builds,ponds,hgt,ov,ready=false,S=STY.atlas,seaImg,landImg;
const roads=ROADS.map(r=>({p:new Path2D(r[0]),c:r[1],n:r[2],at:r[3]})),rivers=RIVERS.map(r=>[new Path2D(r[0]),r[1]]),rail=new Path2D(RAIL),loops=LOOPS.map(d=>new Path2D(d));
const CELL=32,index=()=>new Map,put=(m,x,y,o)=>{const k=(x/CELL|0)*1000+(y/CELL|0);(m.get(k)||m.set(k,[]).get(k)).push(o)};
const query=(m,x0,y0,x1,y1,f)=>{for(let i=Math.max(0,x0/CELL|0);i<=x1/CELL;i++)for(let j=Math.max(0,y0/CELL|0);j<=y1/CELL;j++){const a=m.get(i*1000+j);if(a)a.forEach(f)}};
const at=(m,x,y)=>x>0&&y>0&&x<W&&y<H?m[(y|0)*W+(x|0)]:0;
function raster(f){const c=cv(W,H),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';f(g);const d=g.getImageData(0,0,W,H).data,o=new Uint8Array(W*H);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]>120?1:0;return o}
const county=(x,y)=>{const n=(fbm(x*.016,y*.016)-.5)*150+(noise(x*.21,y*.21)-.5)*9;if(y+n>990)return'mar';if(y+n<362)return'lum';if(x+n*.5>622&&y+n*.4>630)return'dal';if(x+n>500&&y+n<640)return'leo';return y+n>706?'mar':'kel'};
const quad=(x,y,w,h,c,s)=>{const a=w/2*c,b=w/2*s,p=h/2*s,q=h/2*c;return[x-a+p,y-b-q,x+a+p,y+b-q,x+a-p,y+b+q,x-a-p,y-b+q]};
const add=(p,q)=>{p.moveTo(q[0],q[1]);p.lineTo(q[2],q[3]);p.lineTo(q[4],q[5]);p.lineTo(q[6],q[7]);p.closePath()};

function generate(){seed=7;
 main=poly(rough(SHORE,11,1.6));isles=[rough(BEACH,1.5,2),rough(HOG,4,2),...ISL.map(a=>blob(...a))].map(poly);land=new Path2D;land.addPath(main);isles.forEach(p=>land.addPath(p));
 lakes=LAKES.map(d=>poly(rough(d,3,1.5)));
 mask=raster(g=>{g.fill(land);g.globalCompositeOperation='destination-out';lakes.forEach(p=>g.fill(p));rivers.forEach(([p,w])=>{g.lineWidth=w+1.5;g.stroke(p)})});
 const solid=raster(g=>{roads.forEach(r=>{g.lineWidth=r.c+1.6;g.stroke(r.p)});g.lineWidth=2;g.stroke(rail);loops.forEach(p=>{g.fill(p);g.lineWidth=4;g.stroke(p)});for(const[x,y,w,h,a]of STRIPS){g.save();g.translate(x,y);g.rotate(a);g.fillRect(-w/2-1,-h/2-1,w+2,h+2);g.restore()}for(const[x,y,r]of[[714,740,5],[812,757,5]]){g.beginPath();g.arc(x,y,r+1,0,7);g.fill()}});
 blocks=index();builds=index();city=new Uint8Array(W*H);
 const free=(x,y)=>at(mask,x,y)&&!at(solid,x,y);
 const block=(x,y,w,h,c,s,kind,ar=0)=>{const L=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
  if(![[0,0],[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].every(([a,b])=>at(mask,...L(a*w,b*h))))return;
  const park=rnd()<(kind==='tower'?.05:.07);put(blocks,x,y,{o:quad(x,y,w,h,c,s),i:quad(x,y,w-(ar&1?2:.95),h-(ar&2?1.9:.95),c,s),park,ar});
  for(let a=-w/2|0;a<=w/2;a++)for(let b=-h/2|0;b<=h/2;b++){const[p,q]=L(a,b);city[(q|0)*W+(p|0)]=1}
  if(park){for(let i=0;i<7;i++){const[p,q]=L((rnd()-.5)*(w-2),(rnd()-.5)*(h-2));put(trees,p,q,[p,q,.5+rnd()*.4,i&1])}return}
  const K={tower:[2,2,.86,'tower',1.7],mid:[3,2,.84,'roof',.7],house:[4,2,.55,'roof',.35],ware:[2,1,.86,'ware',.6],port:[5,4,.78,'hot',.3],hot:[3,2,.8,'hot',.9],villa:[2,2,.5,'roof',.4]}[kind],iw=(w-1.5)/K[0],ih=(h-1.5)/K[1];
  for(let i=0;i<K[0];i++)for(let j=0;j<K[1];j++){if(rnd()<.1)continue;const[p,q]=L((i-(K[0]-1)/2)*iw,(j-(K[1]-1)/2)*ih);if(!free(p,q))continue;
   put(builds,p,q,{q:quad(p,q,iw*K[2]*(.75+rnd()*.25),ih*K[2]*(.75+rnd()*.25),c,s),h:K[4]*(.6+rnd()*.9),k:K[3],n:rnd()*4|0,t:kind,p:(kind==='villa'||kind==='hot'||kind==='house')&&rnd()<.22})}};
 trees=index();
 const near=(x,y)=>{let b=1e9,k;for(const d of DIST){const q=(d[0]-x)**2+(d[1]-y)**2;if(q<b){b=q;k=d[2]}}return[k,b]};
 for(let x=640;x<906;x+=6.4)for(let y=634;y<906;y+=5){const[k,d]=near(x,y);if(x<845&&(d>1500||x<680&&noise(x*.06,y*.06)<.45))continue;if(at(solid,x,y)&&at(solid,x-2.4,y)&&at(solid,x+2.4,y))continue;const a=((x-640)/6.4+.5|0)%5===0?1:0,b=((y-634)/5+.5|0)%6===0?2:0;block(x,y,6.4,5,1,0,k,a|b)}
 for(const[X,Y,rx,ry,a]of TOWNS){const c=Math.cos(a),s=Math.sin(a);for(let u=-rx;u<=rx;u+=6)for(let v=-ry;v<=ry;v+=4.6){const r=(u/rx)**2+(v/ry)**2;if(r>.75+noise(u*.3+X,v*.3)*.4)continue;const x=X+u*c-v*s,y=Y+u*s+v*c;if(!at(city,x,y))block(x,y,6,4.6,c,s,r<.12?'mid':'house')}}
 fields=[];const fc=Math.cos(.06),fs=Math.sin(.06);
 for(let x=190;x<850;x+=13)for(let y=370;y<760;y+=9){const q=county(x,y);if(q!=='kel'&&q!=='leo')continue;if(noise(x*.022+3,y*.022)<(q==='leo'?.42:.55))continue;if([[0,0],[-6,-4],[6,-4],[6,4],[-6,4]].some(([a,b])=>!free(x+a,y+b)||at(city,x+a,y+b)))continue;fields.push({x,y,q:quad(x,y,12.2,8.2,fc,fs),n:rnd()*4|0})}
 const farm=raster(g=>{const p=new Path2D;fields.forEach(f=>add(p,f.q));g.fill(p)});
 for(let x=60;x<930;x+=4)for(let y=40;y<1160;y+=4){const px=x+rnd()*4,py=y+rnd()*4;if(!free(px,py)||at(city,px,py)||at(farm,px,py))continue;const q=county(px,py),f=noise(px*.035,py*.035),t={lum:.3,kel:.56,leo:.62,dal:.5,mar:.5}[q];if(f<t||rnd()<.25)continue;put(trees,px,py,[px,py,.8+rnd()*.9,rnd()<.5])}
 ponds=[];for(let i=0;i<900&&ponds.length<230;i++){const x=340+rnd()*300,y=640+rnd()*320;if((county(x,y)!=='mar'&&!(x>400&&x<490&&y<700))||!free(x,y)||at(city,x,y)||at(farm,x,y))continue;ponds.push({x,y,p:poly(blob(x,y,3+rnd()*8,1.5+rnd()*3.2,1.4))})}
 hgt=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(mask[y*W+x])hgt[y*W+x]=fbm(x*.022,y*.022);
 contour=index();const G=4,hv=(x,y)=>at(hgt,x,y);
 for(let y=108;y<440;y+=G)for(let x=180;x<840;x+=G){const a=hv(x,y),b=hv(x+G,y),c=hv(x+G,y+G),d=hv(x,y+G);if(!a||!b||!c||!d||county(x,y)!=='lum')continue;
  for(let l=.36;l<.85;l+=.045){const p=[];const e=(u,v,x1,y1,x2,y2)=>{if(u<l!==v<l){const t=(l-u)/(v-u);p.push(x1+(x2-x1)*t,y1+(y2-y1)*t)}};e(a,b,x,y,x+G,y);e(b,c,x+G,y,x+G,y+G);e(c,d,x+G,y+G,x,y+G);e(d,a,x,y+G,x,y);for(let i=0;i+3<p.length;i+=4)put(contour,x,y,p.slice(i,i+4))}}
 palms=[];for(let i=0;i<260;i++){const x=893+rnd()*9,y=662+rnd()*146;if(at(mask,x,y)&&!at(city,x,y))palms.push([x,y,rnd()*4|0])}
 boats=[];for(let i=0;i<900&&boats.length<120;i++){const x=20+rnd()*960,y=20+rnd()*1140;if([-6,0,6].every(a=>!at(mask,x+a,y)&&!at(mask,x,y+a)))boats.push([x,y,rnd()*6.28,.5+rnd()*.6])}
 piers=[[902,700,9],[903,744,10],[901,790,8],[838,700,5],[836,740,4],[838,812,8],[838,824,8],[838,836,7],[180,500,-7],[178,512,-6],[672,1038,7],[620,1038,-7],[806,470,8]]}

function paintBase(){
 seaImg=cv(W,H);let g=seaImg.getContext('2d');g.fillStyle=S.sea;g.fillRect(0,0,W,H);g.lineJoin='round';[[56,0],[34,1],[15,2]].forEach(([w,i])=>{g.strokeStyle=S.deep[i];g.lineWidth=w;g.filter='blur(3px)';g.stroke(land)});
 landImg=cv(W,H);g=landImg.getContext('2d');const im=g.createImageData(W,H),d=im.data;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!hgt[i])continue;const q=county(x,y),c=S[q],f=Math.min(1,Math.max(0,(noise(x*.035,y*.035)-.3)*2.2)),m=q==='lum'?1:.3;
  const sh=((hgt[i]-(hgt[i-W-1]||hgt[i]))*9*S.shade)*m*3+(hash(x,y)-.5)*7;for(let k=0;k<3;k++)d[i*4+k]=c[0][k]+(c[1][k]-c[0][k])*f+sh;d[i*4+3]=255}
 g.putImageData(im,0,0);
 tex=cv(128,128);{const t=tex.getContext('2d'),m=t.createImageData(128,128);for(let i=0;i<16384;i++){const v=hash(i&127,i>>7)>.5?255:0;m.data.set([v,v,v,hash(i>>7,i&127)*26],i*4)}t.putImageData(m,0,0)}
 ov=cv(W*2,H*2);draw(ov.getContext('2d'),0,0,W,H,2)}

// 把世界座標 (x0,y0)-(x0+w,y0+h) 以每單位 s 像素畫進 ctx
function draw(g,x0,y0,w,h,s){const x1=x0+w,y1=y0+h,T=()=>g.setTransform(s,0,0,s,-x0*s,-y0*s),px=v=>v/s;T();
 g.fillStyle=S.sea;g.fillRect(x0,y0,w,h);g.imageSmoothingEnabled=true;g.drawImage(seaImg,0,0);
 g.lineJoin=g.lineCap='round';g.strokeStyle=S.sand;g.lineWidth=2.4;g.stroke(land);g.fillStyle=S.dal?`rgb(${S.mar[0]})`:'#ccc';g.fill(land);
 if(s>=4){g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=px(1.2);g.beginPath();for(let y=Math.floor(y0/9)*9;y<y1;y+=9)for(let x=Math.floor(x0/14)*14;x<x1;x+=14){const a=hash(x,y);if(a>.4)continue;const X=x+a*22,Y=y+hash(y,x)*7;g.moveTo(X,Y);g.quadraticCurveTo(X+.8,Y-.7,X+1.6,Y);g.quadraticCurveTo(X+2.4,Y-.7,X+3.2,Y)}g.stroke()}
 g.save();g.clip(land);g.drawImage(landImg,0,0);
 if(s>=8){g.save();g.scale(1/16,1/16);g.fillStyle=g.createPattern(tex,'repeat');g.fillRect(x0*16,y0*16,w*16,h*16);g.restore()}
 {const p=new Path2D;query(contour,x0-4,y0-4,x1+4,y1+4,q=>{p.moveTo(q[0],q[1]);p.lineTo(q[2],q[3])});g.strokeStyle=S===STY.night?'rgba(190,220,180,.16)':'rgba(60,70,30,.2)';g.lineWidth=px(1.1);g.stroke(p)}
 g.strokeStyle=S.sand;g.lineWidth=2.6;g.stroke(land);
 g.save();g.beginPath();g.rect(893,650,20,170);g.clip();g.lineWidth=7;g.stroke(isles[0]);g.restore();
 const F=S.field.map(()=>new Path2D);fields.forEach(f=>{if(f.x>x0-9&&f.x<x1+9&&f.y>y0-7&&f.y<y1+7){add(F[f.n],f.q);if(s>12&&f.n<3){g.lineWidth=px(1)}}});F.forEach((p,i)=>{g.fillStyle=S.field[i];g.fill(p)});
 if(s>8){g.strokeStyle='rgba(70,70,20,.16)';g.lineWidth=px(1.4);g.beginPath();fields.forEach(f=>{if(f.x>x0-9&&f.x<x1+9&&f.y>y0-7&&f.y<y1+7)for(let i=1;i<9;i++){const t=i/9,q=f.q;g.moveTo(q[0]+(q[6]-q[0])*t,q[1]+(q[7]-q[1])*t);g.lineTo(q[2]+(q[4]-q[2])*t,q[3]+(q[5]-q[3])*t)}});g.stroke()}
 g.fillStyle=g.strokeStyle=S.water;ponds.forEach(p=>{if(p.x>x0-14&&p.x<x1+14&&p.y>y0-8&&p.y<y1+8)g.fill(p.p)});rivers.forEach(([p,w])=>{g.lineWidth=w;g.stroke(p)});lakes.forEach(p=>g.fill(p));g.strokeStyle=S.coast;g.lineWidth=px(1);lakes.forEach(p=>g.stroke(p));
 g.restore();g.strokeStyle=S.coast;g.lineWidth=px(1.1);g.stroke(land);
 if(s>=2){const a=new Path2D,b=new Path2D;query(trees,x0-3,y0-3,x1+3,y1+3,t=>{const p=t[3]?a:b;p.moveTo(t[0]+t[2],t[1]);p.arc(t[0],t[1],t[2],0,6.3)});if(s>=8){g.save();g.translate(.35,.45);g.fillStyle=S.shadow;g.fill(a);g.fill(b);g.restore()}g.fillStyle=S.tree;g.fill(a);g.fillStyle=S.tree2;g.fill(b)}
 // 街廓
 const O=new Path2D,I=new Path2D,P=new Path2D;query(blocks,x0-6,y0-6,x1+6,y1+6,b=>{add(O,b.o);add(b.park?P:I,b.i)});if(s<4){g.fillStyle=S.block;g.fill(O);g.save();g.globalAlpha=.5;g.fillStyle=S.street;const A=new Path2D;query(blocks,x0-6,y0-6,x1+6,y1+6,b=>{if(b.ar)add(A,b.o)});g.fill(A);g.restore();}else{g.fillStyle=S.street;g.fill(O)}g.fillStyle=S.block;g.fill(I);g.fillStyle=S.park;g.fill(P);
 // 機場、賽道、球場
 for(const[x,y,w,h,a,n]of STRIPS){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=S.pave;g.fillRect(-w/2,-h/2,w,h);g.fillStyle=S.run;for(let i=0;i<n;i++){const ry=n>1?-h/2+2+i*(h-7):-1.2;g.fillRect(-w/2+1,ry,w-2,2.4);if(s>4){g.fillStyle='#fff';for(let u=-w/2+3;u<w/2-3;u+=2.4)g.fillRect(u,ry+1.1,1.2,.22);g.fillStyle=S.run}}if(w>45){g.fillStyle=S.tower[1];g.fillRect(-14,-1,24,2.6);for(let u=-12;u<10;u+=4)g.fillRect(u,-3,1.2,6.4)}g.restore()}
 loops.forEach(p=>{g.fillStyle=S.park;g.fill(p);g.strokeStyle='#fff';g.lineWidth=1.9;g.stroke(p);g.strokeStyle=S.run;g.lineWidth=1.5;g.stroke(p)});
 // 建築
 if(s>=4){const sh=new Path2D,R={};query(builds,x0-6,y0-6,x1+6,y1+6,b=>{const q=b.q,e=b.h;add(sh,q.map((v,i)=>v+(i&1?e*.6:e*.5)));const k=b.k+b.n%S[b.k].length;add(R[k]||(R[k]=new Path2D),q)});g.fillStyle=S.shadow;g.fill(sh);for(const k in R){g.fillStyle=S[k.replace(/\d/,'')][+k.match(/\d/)[0]];g.fill(R[k]);if(s>=12){g.strokeStyle='rgba(40,40,50,.28)';g.lineWidth=px(1);g.stroke(R[k])}}
  if(s>=12){const hi=new Path2D,inn=new Path2D,pool=new Path2D;query(builds,x0-6,y0-6,x1+6,y1+6,b=>{const q=b.q,m=(i,j,t)=>q[i]+(q[j]-q[i])*t;if(b.t==='house'||b.t==='villa'){add(hi,[q[0],q[1],q[2],q[3],m(2,4,.5),m(3,5,.5),m(0,6,.5),m(1,7,.5)])}else{const cx=(q[0]+q[4])/2,cy=(q[1]+q[5])/2;add(inn,q.map((v,i)=>v+((i&1?cy:cx)-v)*.34))}
   if(b.p){const X=(q[4]+q[6])/2,Y=(q[5]+q[7])/2+.45;pool.moveTo(X+.42,Y);pool.ellipse(X,Y,.42,.22,0,0,6.3)}});g.fillStyle='rgba(255,255,255,.24)';g.fill(hi);g.fillStyle='rgba(255,255,255,.2)';g.fill(inn);g.strokeStyle='rgba(30,30,40,.22)';g.stroke(inn);g.fillStyle='#48c3da';g.fill(pool)}}
 if(s>=4){g.strokeStyle=S.sand;g.lineWidth=.8;g.beginPath();for(const[x,y,l]of piers){g.moveTo(x-Math.sign(l)*3,y);g.lineTo(x+l,y)}g.stroke();
  for(const[x,y,a,z]of boats){if(x<x0-8||x>x1+8||y<y0-8||y>y1+8)continue;g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(-.8,0);g.lineTo(-7,-1.5);g.lineTo(-7,1.5);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(2,0);g.quadraticCurveTo(.6,-1,-1.4,-.7);g.lineTo(-1.4,.7);g.quadraticCurveTo(.6,1,2,0);g.fill();g.fillStyle='#8aa3b0';g.fillRect(-.7,-.35,1,.7);g.restore()}}
 if(s>=8)for(const[x,y,c]of palms){if(x<x0-1||x>x1+1||y<y0-1||y>y1+1)continue;g.fillStyle=['#e4573d','#fff','#2f8fb5','#f2b632'][c];g.beginPath();g.arc(x,y,.42,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=px(1);g.stroke()}
 for(const[x,y]of[[714,740],[812,757]]){g.fillStyle=S.tower[1];g.beginPath();g.ellipse(x,y,5,4,0,0,7);g.fill();g.fillStyle=x<800?S.park:S.tower[0];g.beginPath();g.ellipse(x,y,3,2.2,0,0,7);g.fill()}
 // 鐵路與道路
 g.lineCap='butt';g.strokeStyle=S.rail;g.lineWidth=Math.max(.5,px(1.6));g.stroke(rail);if(s>=4){g.setLineDash([.4,1.4]);g.lineWidth=1.5;g.stroke(rail);g.setLineDash([])}
 g.lineCap='round';const wd=c=>Math.max([0,1,1.5,2.4][c],px([0,1.8,2.8,4][c]));
 for(const c of[1,2,3]){const R=roads.filter(r=>r.c===c);g.strokeStyle=c===3?S.hwc:S.rdc;g.lineWidth=wd(c)+Math.max(.35,px(1.6));R.forEach(r=>g.stroke(r.p));g.strokeStyle=c===3?S.hw:S.rd;g.lineWidth=wd(c);R.forEach(r=>g.stroke(r.p));if(s>=8&&c>1){g.strokeStyle=c===3?'#fff':S.rdc;g.lineWidth=.16;if(c<3)g.setLineDash([1,1]);R.forEach(r=>g.stroke(r.p));g.setLineDash([])}}
 if(s>=16){[['#fff',0],['#d0402c',5],['#2b4a63',11]].forEach(([c,o])=>{g.lineCap='butt';g.strokeStyle=c;g.lineWidth=.42;g.setLineDash([.9,16]);g.lineDashOffset=o;for(const q of[-.55,.55]){g.save();g.translate(q,q*.3);roads.forEach(r=>{if(r.c>1)g.stroke(r.p)});g.restore()}});g.setLineDash([]);g.lineDashOffset=0}
 // 路號
 if(s>=2.5){g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.textBaseline='middle';g.font='700 20px "Barlow Semi Condensed",sans-serif';for(const r of roads)if(r.n)for(const[x,y]of r.at){const X=(x-x0)*s,Y=(y-y0)*s;if(X<-40||Y<-40||X>w*s+40||Y>h*s+40)continue;const W2=r.n.length*6+11;g.beginPath();g.roundRect(X-W2,Y-14,W2*2,28,8);g.fillStyle=r.c===3?'#24507f':'#fff';g.fill();g.lineWidth=2.5;g.strokeStyle=r.c===3?'#fff':'#333';g.stroke();g.fillStyle=r.c===3?'#fff':'#222';g.fillText(r.n,X,Y+1)}}
}
const cache=new Map,TS=512,MAX=72;
return{ // k: css 像素/單位
 init(style){S=STY[style];generate();paintBase();ready=true},
 style(n){S=STY[n];cache.clear();if(ready)paintBase()},
 get ready(){return ready},sea:()=>S.sea,
 render(g,w,h,dpr,k,tx,ty){g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle=S.sea;g.fillRect(0,0,w,h);if(!ready)return false;g.drawImage(ov,tx,ty,W*k,H*k);
  const z=Math.max(1,Math.min(6,Math.ceil(Math.log2(k*dpr)-.35))),s=2**z,u=TS/s;if(z<2)return false;const cx=(w/2-tx)/k/u,cy=(h/2-ty)/k/u,L=[];
  for(let i=Math.max(0,Math.floor(-tx/k/u));i*u*k+tx<w&&i*u<W;i++)for(let j=Math.max(0,Math.floor(-ty/k/u));j*u*k+ty<h&&j*u<H;j++)L.push([i,j]);
  L.sort((a,b)=>Math.hypot(a[0]+.5-cx,a[1]+.5-cy)-Math.hypot(b[0]+.5-cx,b[1]+.5-cy));let more=false;const t0=performance.now();
  for(const[i,j]of L){const key=z+'/'+i+'/'+j;let c=cache.get(key);if(!c){if(performance.now()-t0>14){more=true;continue}c=cv(TS,TS);draw(c.getContext('2d'),i*u,j*u,u,u,s)}else cache.delete(key);cache.set(key,c);g.drawImage(c,i*u*k+tx,j*u*k+ty,u*k+.4,u*k+.4)}
  while(cache.size>MAX)cache.delete(cache.keys().next().value);return more}
}})();
