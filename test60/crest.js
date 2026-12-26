/* The arms of a guild, drawn on the phone from six small numbers: shape, pattern, two colours, symbol, metal.
   Rim and symbol are real relief: a height is made from the shape and lit from the upper left, so gold looks like gold at every size.
   window.realmCrest -> {ready(), draw(code, size), url(code, size), cloth(code), hue(code), any(), read(code), write(parts), COLOURS, …}
   The symbols (crest.data.js) are by the authors of game-icons.net, CC BY 3.0, here coloured and embossed: see vfx/credits.txt */
(()=>{
const {PI,sin,cos,min,max,round,sqrt,random,floor}=Math,sheet=(w,h=w)=>{const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h));return c}
/* ---- what one can choose from. The order is part of every guild's code: only ever add at the end ---- */
const COLOURS=['#b3242f','#e0562f','#e39a26','#f2dc92','#3f8f4c','#1b6655','#27a19c','#4aa6e6','#2a55ba','#1e2a68','#5a3da8','#9b4dba','#e36c9b','#f4efe4','#8a90a4','#1f1c2a']
const METALS=[['#4a2208','#a8641a','#efb542','#ffe594','#fffbe4'],['#28304c','#74819f','#c1cbe0','#edf2fa','#ffffff'],['#4c1616','#a34a3a','#e58f77','#ffcfba','#fff3ec'],['#05060e','#20243c','#4b5276','#98a2ca','#eaf0ff'],['#04301f','#167650','#4cc48e','#b8f4d4','#f3fff9'],['#6a5a48','#cbbda4','#f3ead6','#fffaf0','#ffffff']]
const ring=(n,r,a)=>{let d='';for(let i=0;i<=n;i++){const t=i/n*2*PI,q=r+a*cos(8*t);d+=(i?'L':'M')+(50+q*sin(t)).toFixed(2)+' '+(58-q*cos(t)).toFixed(2)}return d+'Z'}
// in a box of 100 by 116: outline, then the middle and the size of the symbol
const SHAPES=[['M50 2C64 9 82 11 96 9V52C96 84 74 104 50 114C26 104 4 84 4 52V9C18 11 36 9 50 2Z',50,53,62],['M5 5H95V60C95 92 73 108 50 113C27 108 5 92 5 60Z',50,53,64],['M50 3C57 12 70 10 78 4C84 12 91 14 98 13C92 26 98 38 95 56C91 86 70 102 50 114C30 102 9 86 5 56C2 38 8 26 2 13C9 14 16 12 22 4C30 10 43 12 50 3Z',50,55,60],['M50 2C74 4 93 16 95 38C96 66 72 98 50 115C28 98 4 66 5 38C7 16 26 4 50 2Z',50,48,60],[ring(72,48.5,0),50,58,64],['M50 3 95 29V87L50 113 5 87V29Z',50,58,60],[ring(144,46.500,3.400),50,58,58],['M6 4H94V108L50 91 6 108Z',50,48,64]].map(s=>[new Path2D(s[0]),...s.slice(1)])
const poly=(g,...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()},bar=(g,x,y,w,h)=>g.fillRect(x,y,w,h)
const star=(g,x,y,r,q=.38,n=5)=>{g.beginPath();for(let i=0;i<2*n;i++){const a=i*PI/n,k=i%2?r*q:r;g.lineTo(x+k*sin(a),y-k*cos(a))}g.closePath();g.fill()}
// the second colour is laid over the first
const PATTERNS=[()=>{},g=>bar(g,50,0,60,120),g=>bar(g,-5,58,110,70),g=>poly(g,[105,-5],[105,125],[-15,125]),g=>{bar(g,50,-5,60,63);bar(g,-5,58,55,70)},g=>bar(g,32,-5,36,130),g=>poly(g,[-14,-10],[24,-10],[114,106],[114,130],[76,130],[-14,16]),g=>poly(g,[50,38],[112,96],[112,126],[50,68],[-12,126],[-12,96]),g=>{bar(g,37,-5,26,130);bar(g,-5,42,110,26)},g=>{poly(g,[-14,-6],[12,-6],[114,110],[114,126],[88,126],[-14,14]);poly(g,[114,-6],[88,-6],[-14,110],[-14,126],[12,126],[114,14])},g=>{for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/8;poly(g,[50,56],[50+130*sin(a),56-130*cos(a)],[50+130*sin(b),56-130*cos(b)])}},g=>{for(let i=0;i<4;i++)bar(g,12.5+25*i,-5,12.5,130)},g=>{for(let j=-1;j<6;j++)for(let i=-1;i<6;i++){const x=i*25+(j%2?12.5:0),y=j*22;poly(g,[x,y-14],[x+12.5,y],[x,y+14],[x-12.5,y])}},g=>bar(g,-5,-5,110,38),g=>{g.save();g.globalAlpha=.55;for(let j=0;j<8;j++)for(let i=0;i<7;i++)star(g,i*17-2+(j%2?8.500:0),8+j*15,4.600,.36,4);g.restore()},g=>{g.beginPath();g.rect(-9,-9,118,134);g.ellipse(50,56,34,41,0,0,7,true);g.fill('evenodd')}]
const N_=[SHAPES.length,PATTERNS.length,COLOURS.length,COLOURS.length,48,METALS.length]
const read=code=>{const a=String(code||'').split(',').map(Number);return N_.map((n,i)=>Number.isInteger(a[i])&&a[i]>=0?a[i]%n:0)},write=a=>a.join(',')
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>'#'+rgb(a).map((v,i)=>round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,'0')).join('')
const light=h=>{const [r,g,b]=rgb(h);return (r*.30+g*.59+b*.11)/255}
/* ---- relief ---- */
const ramps=METALS.map(m=>{const t=new Uint8Array(256*3);for(let i=0;i<256;i++){const p=i/255*4,k=min(3,floor(p)),f=p-k,a=rgb(m[k]),b=rgb(m[k+1]);for(let c=0;c<3;c++)t[i*3+c]=a[c]+(b[c]-a[c])*f}return t})
function soften(src,w,h,r){ // three plain means one after another make a soft one
 let a=src,b=new Float32Array(w*h);const q=max(1,round(r)),k=1/(2*q+1)
 for(let n=0;n<3;n++){for(let y=0;y<h;y++){let s=0,o=y*w;for(let x=-q;x<=q;x++)s+=x>=0&&x<w?a[o+x]:0;for(let x=0;x<w;x++){b[o+x]=s*k;s+=(x+q+1<w?a[o+x+q+1]:0)-(x-q>=0?a[o+x-q]:0)}}
  const c=new Float32Array(w*h);for(let x=0;x<w;x++){let s=0;for(let y=-q;y<=q;y++)s+=y>=0&&y<h?b[y*w+x]:0;for(let y=0;y<h;y++){c[y*w+x]=s*k;s+=(y+q+1<h?b[(y+q+1)*w+x]:0)-(y-q>=0?b[(y-q)*w+x]:0)}}a=c}
 return a}
function relief(w,h,paint,metal,r,deep=1){ // paint(g) draws the shape in white
 const c=sheet(w,h),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=g.strokeStyle='#fff';paint(g);const im=g.getImageData(0,0,w,h),d=im.data,a=new Float32Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]/255
 const A=soften(a,w,h,r*.34),B=soften(a,w,h,r),R=ramps[metal]||metal,k=deep*r*1.9
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!a[i])continue;const l=x?i-1:i,e=x<w-1?i+1:i,u=y?i-w:i,v=y<h-1?i+w:i
  const nx=(A[l]-A[e])*k*.42+(B[l]-B[e])*k,ny=(A[u]-A[v])*k*.42+(B[u]-B[v])*k,q=1/sqrt(nx*nx+ny*ny+1),lit=(-.46*nx-.68*ny+.57)*q,s=max(0,(-.27*nx-.40*ny+.876)*q),t=max(0,min(255,(lit*.60+.16+.10*(1-y/h)+.55*s**26)*255))|0
  d[i*4]=R[t*3];d[i*4+1]=R[t*3+1];d[i*4+2]=R[t*3+2]}
 g.putImageData(im,0,0);return c}
/* ---- the arms ---- */
let art=null,asked=null;const paths=[],symbol=i=>paths[i]||=new Path2D(art[i])
const ready=()=>asked||=new Promise(done=>{const put=()=>{art=window.CREST_ART||null;window.realmCrest.pics=window.CREST_PICS||{};window.CREST_ART=window.CREST_PICS=null;if(!art)asked=null;done(!!art)};if(window.CREST_ART)return put();const f=window.CRESTFILE;if(!f){asked=null;return done(false)}const e=document.createElement('script');e.src=f;e.onload=()=>{e.remove();put()};e.onerror=()=>{e.remove();asked=null;done(false)};document.head.append(e)})
function field(g,p,A,B){g.fillStyle=A;g.fillRect(-20,-20,140,160);g.fillStyle=B;PATTERNS[p](g)}
function paintArms(g,code,N,o={}){ // a shield as high as N, its middle at the origin
 const [sh,pa,ca,cb,sy,me]=read(code),[P,cx,cy,cs]=SHAPES[sh],s=N/118,w=round(N*.96),h=round(N*1.04),X=w/2-50*s,Y=h/2-58*s,at=q=>{q.translate(X,Y);q.scale(s,s)}
 const c=sheet(w,h),q=c.getContext('2d'),rim=o.rim||7.4
 q.save();at(q);q.lineJoin='round';q.shadowColor='#05041a99';q.shadowBlur=5*s;q.shadowOffsetY=2.6*s;q.fillStyle=q.strokeStyle='#170f1f';q.lineWidth=4.4;q.fill(P);q.shadowColor='transparent';q.stroke(P);q.restore()
 q.save();at(q);q.clip(P);field(q,pa,COLOURS[ca],COLOURS[cb]);let f=q.createRadialGradient(34,22,4,50,58,78);f.addColorStop(0,'#ffffff4d');f.addColorStop(.42,'#ffffff0d');f.addColorStop(.70,'#0a061c14');f.addColorStop(1,'#0a061c80');q.fillStyle=f;q.fillRect(-10,-10,120,140);q.restore()
 // the rim, and its shadow on the field
 const band=k=>{at(k);k.lineJoin='round';k.lineWidth=rim*2;k.save();k.clip(P);k.stroke(P);k.restore()},R=relief(w,h,band,me===3?3:me===5?0:me,rim*s*.52,1.15)
 q.save();at(q);q.clip(P);q.lineJoin='round';q.strokeStyle='#0c0718';q.globalAlpha=.5;q.lineWidth=rim*2+3.2;q.stroke(P);q.globalAlpha=.22;q.lineWidth=rim*2+7;q.stroke(P);q.restore();q.drawImage(R,0,0)
 if(art){const z=cs*(sh===4||sh===5?1:1),draw=k=>{k.translate(X+(cx-z/2)*s,Y+(cy-z/2)*s);k.scale(z*s/512,z*s/512)},O=symbol(sy),px=512/(z*s)
  q.save();draw(q);q.lineJoin='round';q.shadowColor='#05030fb0';q.shadowBlur=3.2*s;q.shadowOffsetY=2.2*s;q.strokeStyle=q.fillStyle=light(COLOURS[ca])>.72&&(me===1||me===5)?'#3a2c4a':'#160d1c';q.lineWidth=max(1.6*px,30);q.stroke(O);q.shadowColor='transparent';q.fill(O);q.restore()
  q.drawImage(relief(w,h,k=>{draw(k);k.fill(O)},me,2.7*s,1.1),0,0)}
 // the light that lies on enamel
 q.save();at(q);q.clip(P);q.globalCompositeOperation='screen';f=q.createLinearGradient(0,0,0,52);f.addColorStop(0,'#ffffff38');f.addColorStop(1,'#ffffff00');q.fillStyle=f;q.beginPath();q.moveTo(-5,-5);q.lineTo(105,-5);q.lineTo(105,30);q.quadraticCurveTo(50,62,-5,44);q.closePath();q.fill();q.restore()
 g.drawImage(c,-w/2,-h/2)}
const kept=new Map(),keep=(k,make)=>{let v=kept.get(k);if(v){kept.delete(k);kept.set(k,v);return v}v=make();kept.set(k,v);if(kept.size>90)kept.delete(kept.keys().next().value);return v}
const draw=(code,size)=>keep(write(read(code))+'@'+size+(art?'':'-'),()=>{const c=sheet(size),g=c.getContext('2d'),big=max(size,112);g.translate(size/2,size/2);if(big===size)paintArms(g,code,size*.97);else{const b=sheet(big),k=b.getContext('2d');k.translate(big/2,big/2);paintArms(k,code,big*.97);g.imageSmoothingQuality='high';let q=b;while(q.width>size*2){const m=sheet(q.width/2),n=m.getContext('2d');n.imageSmoothingQuality='high';n.drawImage(q,0,0,m.width,m.height);q=m}g.drawImage(q,-size/2,-size/2,size,size)}return c})
const urls=new Map(),url=(code,size)=>{const k=write(read(code))+'@'+size+(art?'':'-');let u=urls.get(k);if(!u){u=draw(code,size).toDataURL();urls.set(k,u);if(urls.size>160)urls.delete(urls.keys().next().value)}return u}
/* ---- the great banner: 512 by 768, cloth in the guild's colours. Below it ends in a point with gold fringe; what is outside is clear ---- */
function cloth(code,W=512){
 const [sh,pa,ca,cb,sy,me]=code?read(code):[0,0,9,8,0,0],A=COLOURS[ca],B=ca===cb?mix(A,light(A)>.5?'#000000':'#ffffff',.28):COLOURS[cb],H=W*1.5,c=sheet(W,H),g=c.getContext('2d'),u=W/100;g.scale(u,u)
 const shape=(o=0)=>{g.beginPath();g.moveTo(3+o,0);g.lineTo(97-o,0);g.lineTo(97-o,119-o*.3);g.lineTo(50,140-o*1.25);g.lineTo(3+o,119-o*.3);g.closePath()}
 // fringe
 g.lineCap='round';for(let i=0;i<=62;i++){const x=3.6+i/62*92.8,y=119+(1-Math.abs(x-50)/47)*21;g.strokeStyle=i%2?'#d79a34':'#ffd978';g.lineWidth=1.25;g.beginPath();g.moveTo(x,y-2);g.lineTo(x+.5*sin(i*2.1),y+6.6+1.0*sin(i*1.7));g.stroke()}
 g.save();shape();g.clip();g.fillStyle=A;g.fillRect(0,0,100,150)
 // woven in: rows of small stars, a shade apart
 g.fillStyle=light(A)>.5?'#00000014':'#ffffff17';for(let j=0;j<16;j++)for(let i=0;i<9;i++)star(g,i*12.5+(j%2?6.25:0),4+j*9.6,3.4,.26,4)
 // sides in the second colour between gold cords
 for(const q of [0,1]){g.save();if(q){g.translate(100,0);g.scale(-1,1)}g.fillStyle=B;g.fillRect(6.5,0,10.5,150);g.fillStyle=light(B)>.5?'#00000022':'#ffffff2b';for(let j=0;j<22;j++)poly(g,[11.75,2+j*7],[14.6,5.5+j*7],[11.75,9+j*7],[8.9,5.5+j*7]);g.restore()}
 g.restore()
 const cord=(path,w)=>{g.lineJoin='round';g.strokeStyle='#5a3208';g.lineWidth=w+.9;path();g.stroke();g.strokeStyle='#e6ab42';g.lineWidth=w;path();g.stroke();g.strokeStyle='#ffe9a8';g.lineWidth=w*.42;g.setLineDash([1.1,1.1]);path();g.stroke();g.setLineDash([])}
 const edge=o=>()=>{g.beginPath();g.moveTo(3+o,-3);g.lineTo(3+o,119-o*.3);g.lineTo(50,140-o*1.25);g.lineTo(97-o,119-o*.3);g.lineTo(97-o,-3)};cord(edge(1.6),1.7);cord(edge(14.6),1.0)
 // the hem on the rod
 g.fillStyle='#00000033';g.fillRect(3,5.4,94,1.2);g.fillStyle='#ffffff1f';g.fillRect(3,0,94,1)
 // the arms, sewn on; without a guild the star of the lantern town
 g.save();g.setTransform(1,0,0,1,0,0);if(code){g.translate(W/2,W*.60);paintArms(g,code,W*.70)}else{const z=round(W*.72),e=relief(z,z,k=>{k.translate(z/2,z/2);const s=z/100;star(k,0,0,45*s,.24,4);k.rotate(PI/4);star(k,0,0,27*s,.30,4);k.beginPath();k.arc(0,0,40*s,0,7);k.lineWidth=2.6*s;k.stroke()},0,z*.022,1.1);g.translate(W/2,W*.60);g.shadowColor='#05041a90';g.shadowBlur=W*.02;g.shadowOffsetY=W*.008;g.drawImage(e,-z/2,-z/2)}g.restore()
 for(const [x,y,r] of [[50,112,5.6],[38.500,109.500,2.8],[61.500,109.500,2.8]]){g.fillStyle='#5a3208';star(g,x,y+.4,r+.9,.34,4);g.fillStyle='#f2bd55';star(g,x,y,r,.34,4)}
 // threads: over and under
 const t=sheet(4),k=t.getContext('2d');k.fillStyle='#ffffff16';k.fillRect(0,0,2,2);k.fillRect(2,2,2,2);k.fillStyle='#00000018';k.fillRect(2,0,2,2);k.fillRect(0,2,2,2);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=g.createPattern(t,'repeat');g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';return c}
/* ---- a good one by chance: colours that go together ---- */
const any=()=>{const r=n=>random()*n|0,PAIR=[[0,3],[0,15],[8,3],[9,7],[9,2],[8,13],[10,12],[10,3],[5,3],[5,13],[6,13],[7,13],[4,3],[15,0],[15,2],[15,10],[1,3],[11,13],[12,13],[2,0],[13,8],[13,0],[14,9]],p=PAIR[r(PAIR.length)],lit=light(COLOURS[p[0]])>.62;return write([r(8),r(16),p[0],p[1],r(48),lit?[2,3,0][r(3)]:[0,0,0,1,1,2,5][r(7)]])}
// the colours of the window: a dark and a bright one from the arms
const hue=code=>{const [,,a,b]=read(code);let x=COLOURS[a],y=COLOURS[b];if(light(x)>.62)[x,y]=[light(y)>.62?'#5a6a94':y,x];return {deep:mix(x,'#12103a',.55),main:mix(x,'#1a1748',.20),glow:mix(x,'#ffffff',.38),second:y}}
window.realmCrest={ready,draw,url,cloth,hue,any,read,write,mix,light,COLOURS,METALS,relief,count:N_,get here(){return !!art},
 // one part alone, for the maker's grids
 part(kind,i,code,size){const p=read(code);if(kind==='symbol'){const c=sheet(size);if(!art)return c;const z=size*.84,g=c.getContext('2d');g.save();g.translate((size-z)/2,(size-z)/2);g.scale(z/512,z/512);g.strokeStyle='#160d1c';g.lineJoin='round';g.lineWidth=26;g.stroke(symbol(i));g.restore();g.drawImage(relief(size,size,k=>{k.translate((size-z)/2,(size-z)/2);k.scale(z/512,z/512);k.fill(symbol(i))},p[5],size*.026,1.1),0,0);return c}
  const q=[...p];if(kind==='shape')q[0]=i;else if(kind==='pattern')q[1]=i;return keep('part'+kind+write(q)+'@'+size,()=>{const c=sheet(size),g=c.getContext('2d');g.translate(size/2,size/2);const a=art;art=null;try{paintArms(g,write(q),size*.97)}finally{art=a}return c})}}
})()
