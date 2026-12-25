/* Names: over the hero's head his name on a small plate, with the arms and the name of his guild (no bar of life there, the owner does not want it),
   and in the corner of the glass, above the green bar, his name with the guild beside the coins. Phones only.
   The plate is painted once at the glass's own dots and then only carried along on whole dots, so its letters stay even and sharp.
   window.makePlate(G) -> {frame, guild(g), paint(name, guild)} */
window.makePlate=function(G){
const {T,cam,P,body}=G,$=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},{max,min,round,ceil,sin,cos,PI}=Math,v=new T.Vector3(),C=window.realmCrest,FONT='NineUI,system-ui,sans-serif'
document.head.append($('style',{textContent:`
#plate{position:fixed;left:0;top:0;z-index:3;pointer-events:none;transition:opacity .2s;will-change:transform}#plate[hidden]{display:none}#plate.off,body.atpost #plate{opacity:0}
.pc #plate,.vista #plate,.gated #plate,.loading #plate{display:none!important}
/* in the corner */
.tall .pfName b,.wide .pfName b{font-weight:700;font-size:15px}
#pfGuild{display:flex;align-items:center;gap:4px;height:23px;padding:0 9px 0 3px;border-radius:12px;background:#0a1b3d99;font:600 12.500px/1 NineUI,system-ui,sans-serif;color:#ffe49a;max-width:128px;white-space:nowrap}#pfGuild[hidden]{display:none}#pfGuild img{width:20px;height:20px;flex:none}#pfGuild span{overflow:hidden;text-overflow:ellipsis;line-height:1.5}.pc #pfGuild{display:none}`}))
const dpr=()=>min(3,max(1,window.devicePixelRatio||1))
/* ---- the plate ---- */
function letters(g,t,x,y,font,line,dark,fill){g.font=font;g.lineJoin='round';g.miterLimit=2;g.lineWidth=line;g.strokeStyle=dark;g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y)}
const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,q=i%2?r*.26:r;g.lineTo(x+q*sin(a),y-q*cos(a))}g.closePath();g.fill()}
function short(g,t,w){if(g.measureText(t).width<=w)return t;let a=[...t];while(a.length>1&&g.measureText(a.join('')+'…').width>w)a.pop();return a.join('').trimEnd()+'…'}
// name alone: a dark ribbon between two gold lines. With a guild: the arms on the left, large; its name in gold, his own below in white
function paint(name,q,cv=document.createElement('canvas'),d=dpr(),kind=''){const mate=kind==='mate';const m=cv.getContext('2d'),F1='600 12px '+FONT,F2='700 16px '+FONT;m.font=F2;const who=short(m,name,150),w2=m.measureText(who).width;m.font=F1;const clan=q?short(m,q.name,150):'',w1=clan?m.measureText(clan).width:0,wide=ceil(max(w1,w2)),ART=q?40:0,W=ceil(q?ART+4+wide+22:wide+46),H=q?46:30
 cv.width=round(W*d);cv.height=round(H*d);cv.style.width=cv.width/d+'px';cv.style.height=cv.height/d+'px';const g=cv.getContext('2d');g.scale(d,d);g.textBaseline='alphabetic'
 const x0=q?18:0,y0=q?4:2,h=q?38:26,cy=y0+h/2
 // the ribbon: ends in points, darkest behind the letters
 let f=g.createLinearGradient(x0,0,W,0);if(q){f.addColorStop(0,'#0c1030e0');f.addColorStop(.72,'#0c1030b8');f.addColorStop(1,'#0c103000')}else{f.addColorStop(0,'#0c103000');f.addColorStop(.26,'#0c1030c0');f.addColorStop(.74,'#0c1030c0');f.addColorStop(1,'#0c103000')}
 g.fillStyle=f;g.beginPath();if(q){g.moveTo(x0,y0);g.lineTo(W-9,y0);g.lineTo(W,cy);g.lineTo(W-9,y0+h);g.lineTo(x0,y0+h)}else{g.moveTo(10,y0);g.lineTo(W-10,y0);g.lineTo(W,cy);g.lineTo(W-10,y0+h);g.lineTo(10,y0+h);g.lineTo(0,cy)}g.closePath();g.fill()
 f=g.createLinearGradient(x0,0,W,0);if(q){f.addColorStop(0,'#ffe6a0');f.addColorStop(.6,'#e0ad4e');f.addColorStop(1,'#e0ad4e00')}else{f.addColorStop(0,'#e0ad4e00');f.addColorStop(.5,'#ffe6a0');f.addColorStop(1,'#e0ad4e00')}
 g.fillStyle=f;for(const y of [y0,y0+h-1.2])g.fillRect(q?x0:12,y,W-(q?x0+9:24),1.2)
 if(!q){g.fillStyle='#ffe6a0';star(g,W/2,y0+.6,3.4);star(g,W/2,y0+h-.6,3.4)}
 const gold=(a,b)=>{const k=g.createLinearGradient(0,a,0,b);k.addColorStop(0,'#fff6cf');k.addColorStop(.55,'#ffdc7a');k.addColorStop(1,'#f3b13e');return k},white=(a,b)=>{const k=g.createLinearGradient(0,a,0,b);k.addColorStop(0,mate?'#f2ffd8':'#ffffff');k.addColorStop(.6,mate?'#c9ff9a':'#ffffff');k.addColorStop(1,mate?'#7ee06a':'#cfe0ff');return k}
 if(q){letters(g,clan,ART+4,y0+15,F1,2.6,'#2a1408',gold(y0+4,y0+17));letters(g,who,ART+4,y0+32.5,F2,3.2,'#0d1436',white(y0+18,y0+34));const s=44,a=C.here?C.draw(q.crest,round(s*d*1.0)):null;if(a){g.save();g.shadowColor='#04071acc';g.shadowBlur=3*d;g.shadowOffsetY=1*d;g.imageSmoothingQuality='high';g.drawImage(a,-3,H/2-s/2,s,s);g.restore()}}
 else letters(g,who,(W-w2)/2,cy+5.6,F2,3.2,'#0d1436',white(cy-9,cy+7))
 cv.dataset.w=W;cv.dataset.h=H;return cv}
const plate=$('canvas',{id:'plate',hidden:true});plate.setAttribute('aria-hidden','true');document.body.append(plate)
const hi=$('img',{alt:''}),hn=$('span'),chip=$('div',{id:'pfGuild',hidden:true},hi,hn);document.querySelector('.pfRow')?.append(chip)
let n='',clan=null,key='',x0=1e9,y0=1e9,shown=false,due=0,w=0,h=0
function draw(){if(!n)return;const k=n+'|'+(clan?clan.name+'|'+clan.crest:'')+'|'+dpr()+'|'+C.here;if(k===key)return;key=k;paint(n,clan,plate);w=+plate.dataset.w;h=+plate.dataset.h;x0=y0=1e9}
function guild(q){clan=q?{name:q.name,crest:q.crest}:null;chip.hidden=!q;if(q){hn.textContent=q.name;const c=q.crest,put=()=>{if(clan&&clan.crest===c){hi.src=C.url(c,72);draw()}};if(C.here)put();else C.ready().then(put)}draw()}
try{document.fonts.load('700 16px NineUI','กขAa').then(()=>document.fonts.load('600 12px NineUI','กขAa')).then(()=>{key='';draw()})}catch{}
function frame(dt,feet,lift){ // feet: where he is; lift: how high he is above it now
 if((due-=dt)<=0){due=.15;const q=G.name();if(q!==n)n=q;draw()}
 const on=body.visible&&!P.down&&!!n;if(!on){if(shown){shown=false;plate.classList.add('off')}return}
 v.set(feet.x,feet.y+lift+1.89,feet.z).project(cam);if(v.z>1||v.z<-1){plate.classList.add('off');shown=false;return}
 // whole dots only: half a dot would blur every letter
 const d=dpr(),x=round(((v.x+1)*.5*innerWidth-w/2)*d)/d,y=round(((1-v.y)*.5*innerHeight-h)*d)/d;if(x!==x0||y!==y0){x0=x;y0=y;plate.style.transform=`translate(${x}px,${y}px)`}
 if(!shown){shown=true;plate.hidden=false;plate.classList.remove('off')}}
return {frame,guild,paint,box:plate,get text(){return clan?clan.name:''}}}
