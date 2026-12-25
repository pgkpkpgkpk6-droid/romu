/* The people one can talk with on the festival square: Letty before her post house, and the maid who greets.
   Here: the envelope that hops above Letty's head while a letter waits, the names, walking up to them, the lens that goes to them, and what they say.
   window.makePost(G) -> {frame, tick, view, ...}. The figures are letty.js and maid.js, the paper talk.js, the letters mail.js. */
window.makePost=function(G){
const {T,s,cam,r,P,field}=G,{sin,cos,min,max,abs,PI,hypot,atan2,exp,tan,random}=Math,V=T.Vector3,Q=T.Quaternion
const HOUSE={x:575.282,z:-13.985,yaw:1.0559},spot=(x,z)=>({x:HOUSE.x+x*cos(HOUSE.yaw)+z*sin(HOUSE.yaw),z:HOUSE.z-x*sin(HOUSE.yaw)+z*cos(HOUSE.yaw)})
const at=spot(.95,1.20),FLOOR=.0875,TALL=1.80,home=HOUSE.yaw-.22,smooth=t=>(t=max(0,min(1,t)),t*t*(3-2*t)),near=(a,b)=>atan2(sin(a-b),cos(a-b)),lies=()=>innerWidth>innerHeight
/* ---- Letty comes a moment after the village: her file is fetched when the player has arrived ---- */
let girl=null,asked=null
const fetchHer=()=>asked||=new Promise(done=>{const put=()=>{try{girl=window.makeLetty({T,scene:s,height:TALL,wrap:G.wrap});window.LETTY=null;girl.root.position.set(at.x,FLOOR,at.z);girl.root.rotation.y=home;girl.root.visible=false;girl.mood('smile');girl.ready.then(()=>{try{r.compile(s,cam)}catch{}done(true)})}catch(e){console.warn('letty',e);done(false)}}
 if(window.LETTY)return put();const f=window.POSTFILE;if(!f)return done(false);const e=document.createElement('script');e.src=f;e.onload=()=>{e.remove();put()};e.onerror=()=>{e.remove();asked=null;done(false)};document.head.append(e)})
/* ---- above their heads: names, and the envelope ---- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},sprite=(map,o={})=>{const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,opacity:0,fog:false,...o}));m.visible=false;s.add(m);return m}
const letterPic=cv(256,256),letterMap=new T.CanvasTexture(letterPic),glowPic=cv(128,128);let drawn=-1
{const g=glowPic.getContext('2d'),f=g.createRadialGradient(64,64,2,64,64,62);f.addColorStop(0,'#fff0c0');f.addColorStop(.3,'#ffc85a90');f.addColorStop(.62,'#ff9a3c30');f.addColorStop(1,'#ff8a3000');g.fillStyle=f;g.fillRect(0,0,128,128)}
const glow=sprite(new T.CanvasTexture(glowPic),{blending:T.AdditiveBlending}),mark=sprite(letterMap);glow.renderOrder=7;mark.renderOrder=9;mark.center.set(.5,.12)
function drawLetter(n){if(drawn===n)return;drawn=n;const g=letterPic.getContext('2d');g.clearRect(0,0,256,256);g.save();g.translate(124,140);g.rotate(-.09);const w=176,h=118,x=-w/2,y=-h/2,k=15,rr=(a,b,c,d,q)=>{g.beginPath();g.moveTo(a+q,b);g.arcTo(a+c,b,a+c,b+d,q);g.arcTo(a+c,b+d,a,b+d,q);g.arcTo(a,b+d,a,b,q);g.arcTo(a,b,a+c,b,q);g.closePath()}
 // a dark edge, a gold rim, then the paper
 g.lineJoin='round';g.shadowColor='#1a0a2480';g.shadowBlur=12;g.shadowOffsetY=6;rr(x-9,y-9,w+18,h+18,k+8);g.fillStyle='#2a1220';g.fill();g.shadowColor='transparent';rr(x-4.5,y-4.5,w+9,h+9,k+4);let f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#fff0b8');f.addColorStop(.5,'#f0b84a');f.addColorStop(1,'#c07a24');g.fillStyle=f;g.fill()
 rr(x+1,y+1,w-2,h-2,k);f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#fffdf4');f.addColorStop(1,'#f3dfb6');g.fillStyle=f;g.fill();g.save();g.clip()
 g.fillStyle='#ead0a0';g.beginPath();g.moveTo(x,y+h);g.lineTo(-10,8);g.quadraticCurveTo(0,0,10,8);g.lineTo(x+w,y+h);g.fill();g.fillStyle='#fdf0d2';g.beginPath();g.moveTo(x-2,y+h+4);g.lineTo(-10,12);g.quadraticCurveTo(0,4,10,12);g.lineTo(x+w+2,y+h+4);g.fill()
 g.shadowColor='#6a3a1470';g.shadowBlur=8;g.shadowOffsetY=4;f=g.createLinearGradient(0,y,0,16);f.addColorStop(0,'#fffef8');f.addColorStop(1,'#fbe8c2');g.fillStyle=f;g.beginPath();g.moveTo(x-3,y-3);g.lineTo(x+w+3,y-3);g.lineTo(x+w+3,y+4);g.lineTo(12,16);g.quadraticCurveTo(0,26,-12,16);g.lineTo(x-3,y+4);g.closePath();g.fill();g.shadowColor='transparent';g.strokeStyle='#d8ae6a';g.lineWidth=2.2;g.stroke();g.restore()
 // wax with a heart
 g.save();g.translate(0,14);g.shadowColor='#3a0a1280';g.shadowBlur=7;g.shadowOffsetY=4;g.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*PI,q=31+1.8*sin(a*5+.6)+1.2*sin(a*3);i?g.lineTo(q*cos(a),q*sin(a)):g.moveTo(q*cos(a),q*sin(a))}g.closePath();f=g.createRadialGradient(-9,-11,2,0,0,34);f.addColorStop(0,'#ff7a72');f.addColorStop(.45,'#d8263a');f.addColorStop(1,'#8e1024');g.fillStyle=f;g.fill();g.shadowColor='transparent';g.lineWidth=3.5;g.strokeStyle='#5a0a18';g.stroke();const heart=()=>{g.beginPath();g.moveTo(0,15);g.bezierCurveTo(-24,-1,-15,-20,0,-8);g.bezierCurveTo(15,-20,24,-1,0,15);g.closePath()};heart();g.fillStyle='#ffd2cc';g.fill();g.lineWidth=2;g.strokeStyle='#9a1428';g.stroke();g.restore();g.restore()
 if(n>0){g.save();g.translate(206,68);g.beginPath();g.arc(0,0,34,0,7);g.fillStyle='#2a1220';g.fill();g.beginPath();g.arc(0,0,29,0,7);f=g.createLinearGradient(0,-28,0,28);f.addColorStop(0,'#ff7466');f.addColorStop(1,'#d2203a');g.fillStyle=f;g.fill();g.fillStyle='#fff';g.font='700 40px NineUI,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n>9?'9+':n,0,2);g.restore()}letterMap.needsUpdate=true}
drawLetter(0)
// a name on a dark ribbon, so that it is read before whatever lies behind it. It keeps its size on the glass
const metres=far=>2*far*tan(cam.fov*PI/360)/innerHeight // of one dot of the glass, so far away
function sign(name,title){const pic=cv(768,256),map=new T.CanvasTexture(pic),m=sprite(map);m.renderOrder=8;m.center.set(.5,0)
 const draw=()=>{const g=pic.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,384,128);g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';const f=g.createLinearGradient(40,0,344,0);f.addColorStop(0,'#14103a00');f.addColorStop(.24,'#14103ac8');f.addColorStop(.76,'#14103ac8');f.addColorStop(1,'#14103a00');g.fillStyle=f;g.fillRect(40,4,304,116);for(const y of [4,118]){const l=g.createLinearGradient(60,0,324,0);l.addColorStop(0,'#ffd98a00');l.addColorStop(.5,'#ffd98a');l.addColorStop(1,'#ffd98a00');g.fillStyle=l;g.fillRect(60,y,264,2.5)}
  const line=(t,y,f,k,e,w,h)=>{g.font=f;g.miterLimit=2;g.lineWidth=w;g.strokeStyle=e;g.strokeText(t,192,y);const c=g.createLinearGradient(0,y-h,0,y+3);k.forEach(([a,b])=>c.addColorStop(a,b));g.fillStyle=c;g.fillText(t,192,y)};line(title,42,'600 28px NineUI,system-ui,sans-serif',[[0,'#fff6cf'],[.55,'#ffdc7a'],[1,'#f3b13e']],'#2a1408',6,28);line(name,101,'700 50px NineUI,system-ui,sans-serif',[[0,'#fff'],[.6,'#fff'],[1,'#cfe0ff']],'#0d1436',9,44);map.needsUpdate=true}
 draw();try{document.fonts.load('700 50px NineUI',name+title).then(draw)}catch{}
 return {m,high:0,show(dt,x,head,z,far,on){const o=m.material;o.opacity+=((on?smooth((26-far)/6):0)-o.opacity)*(1-exp(-dt*(on?9:18)));m.visible=o.opacity>.01;const h=this.high=max(.22,min(1.1,metres(far)*45));if(m.visible){m.position.set(x,head,z);m.scale.set(h*3,h,1)}}}}
let hop=0,waits=0,pop=0
function envelope(dt,far,on){const n=G.waiting(),L=letty.sign;if(n!==waits){if(n>waits)pop=1;waits=n}drawLetter(n);pop=max(0,pop-dt*1.8);hop+=dt/(n?1.12:3.2)
 const k=mark.material.opacity+=((on?smooth((66-far)/10):0)-mark.material.opacity)*(1-exp(-dt*9));mark.visible=k>.01;glow.visible=k>.01&&n>0;if(!mark.visible)return
 let up=0,sx=1,sy=1,tilt=0;if(n){const u=hop%1,b=hop%3<1?1.18:1;if(u<.60){const t=u/.60;up=4*t*(1-t)*.30*b;sy=1+.10*(1-abs(2*t-1))*(t<.5?1:.5);sx=2-sy;tilt=.10*sin(t*2*PI)*(hop%2<1?1:-1)}else{const t=(u-.60)/.40,e=exp(-t*5)*cos(t*13);sy=1-.24*e;sx=1+.17*e}}else up=.045*sin(hop*2*PI)
 const z=max(.40,min(2.3,metres(far)*62)),q=z*(n?1:.72)*(1+.35*pop*pop),y=FLOOR+TALL+.07+L.high*(.10+.88*smooth((26-far)/6))+.02+up*z;mark.position.set(at.x,y,at.z);mark.scale.set(q*sx,q*sy,1);mark.material.rotation=tilt;glow.position.set(at.x,y+q*.36,at.z);const gl=q*(1.75+.18*sin(hop*2*PI));glow.scale.set(gl,gl,1);glow.material.opacity=k*(.34+.12*sin(hop*2*PI)+.5*pop)}
/* ---- the people ---- */
const pick=a=>a[random()*a.length|0],again=k=>{let old=false;try{old=localStorage.getItem(k)==='1';localStorage.setItem(k,'1')}catch{}return old}
const letty={name:'เลตี้',title:'สาวไปรษณีย์',hue:'#b3242f',icon:'mail',voice:690,x:at.x,z:at.z,floor:FLOOR,tall:TALL,yaw:HOUSE.yaw,sign:sign('เลตี้','ไปรษณีย์'),get here(){return !!girl},lines:0,
 speak:c=>girl&&girl.speak(c),hush:()=>girl&&girl.hush(),mood:k=>girl&&girl.mood(k),greet:()=>girl&&girl.greet(),to:()=>({x:at.x+sin(home)*1.55,z:at.z+cos(home)*1.55,stop:.5}),
 begin(){const who=G.name(),n=G.waiting(),g=G.gifts(),say=[];this.greet()
  if(!this.lines++)say.push(again('romu.letty')?['smile','ยินดีต้อนรับกลับค่ะ คุณ*'+who+'*']:['smile','สวัสดีค่ะ คุณ*'+who+'* ฉันชื่อ*เลตี้* ดูแลจดหมายของหมู่บ้านนี้ค่ะ'])
  else say.push(['smile',pick(['มาอีกแล้ว ดีใจจังค่ะ','มีอะไรให้ช่วยไหมคะ คุณ*'+who+'*'])])
  say.push(n?[g?'joy':'smile',g?'มีจดหมายถึงคุณ *'+n+' ฉบับ* แถมมี*ของขวัญ*แนบมาด้วยนะคะ!':'มีจดหมายถึงคุณ *'+n+' ฉบับ* ค่ะ']:['smile','ตอนนี้ยังไม่มีจดหมายใหม่ค่ะ ถ้ามีมา จะมี*ซองเด้งบนหัวฉัน*ให้เห็นเลย'])
  return {say,ask:post_(n)}}}
const SMALL=[
 [['smile','จดหมายทุกฉบับปิดด้วยครั่งค่ะ สีแดงคือ*ของขวัญ* สีน้ำเงินคือ*ข่าว* สีเขียวคือ*เทศกาล*'],['joy','ฉันชอบเสียงตอนครั่งแตกที่สุดเลยค่ะ']],
 [['smile','ของที่แนบมากับจดหมาย กดรับแล้วเข้ากระเป๋าทันทีเลยค่ะ'],['smile','แต่บางฉบับมีวันหมดอายุนะคะ แวะมาดูบ่อยๆ หน่อยนะ']],
 [['smile','หมู่บ้านนี้จุดโคมทุกคืนเลยค่ะ พอฟ้ามืด ลานน้ำพุจะ*สว่างทั้งลาน*'],['joy','ลองรอดูสักคืนนะคะ สวยมากจริงๆ']],
 [['ask','ทุ่งนอกหมู่บ้านมีสไลม์เยอะมากค่ะ ตัวที่ใหญ่ที่สุดคือ*ราชาสไลม์*'],['smile','ถ้าจะไปหามัน เตรียมเลือดให้เต็มก่อนนะคะ']]]
let topic=random()*SMALL.length|0
const post_=n=>[{icon:'mail',text:n?'เปิดกล่องจดหมาย':'ดูจดหมายเก่า',main:true,n:n||0,go(){G.talk.close('mail');return undefined}},{icon:'chat',text:'คุยเล่น',go:()=>({say:SMALL[topic++%SMALL.length],ask:post_(G.waiting())})},{icon:'bye',text:'ลาก่อน',go:()=>({say:[['joy',pick(['แล้วแวะมาอีกนะคะ!','เดินทางปลอดภัยนะคะ!'])]]})}]
const M=G.maid,maid={name:'เมด',title:'ผู้ต้อนรับ',hue:'#3f56b8',icon:'star',voice:760,x:M.x,z:M.z,floor:0,tall:1.865,yaw:0,sign:sign('เมด','ต้อนรับ'),here:true,lines:0,
 speak:c=>M.body.speak(c),hush:()=>M.body.hush(),mood:k=>M.body.mood(k),greet:()=>M.body.greet(),to:()=>({x:M.x,z:M.z,stop:1.5}),
 begin(){const who=G.name();this.greet();const say=[!this.lines++&&!again('romu.maid')?['smile','ยินดีต้อนรับสู่*หมู่บ้านโคมลอย*ค่ะ คุณ*'+who+'*']:['smile','ยินดีต้อนรับกลับค่ะ คุณ*'+who+'*'],['smile','มีอะไรอยากถามไหมคะ']];return {say,ask:guide()}}}
const guide=()=>[{icon:'sword',text:'ไปล่าสไลม์ที่ไหน?',main:true,go:()=>({say:[['smile','เดินขึ้นไปทางเหนือ ผ่านน้ำพุ จะเจอ*ซุ้มประตูหิน*ค่ะ'],['smile','เหยียบ*วงวาป*ตรงนั้น แล้วจะไปโผล่ที่*ทุ่งกังหันลม* ขากลับก็ใช้วงเดิมนะคะ']],ask:guide()})},{icon:'mail',text:'มีจดหมายถึงฉันไหม?',go:()=>({say:[G.waiting()?['smile','มีค่ะ! *'+G.waiting()+' ฉบับ* รออยู่ที่ร้านหลังคาแดงริมลาน ทางซ้ายของน้ำพุเลย']:['smile','ตอนนี้ยังไม่มีค่ะ แต่แวะไปทักเลตี้ที่ร้านหลังคาแดงริมลาน ทางซ้ายของน้ำพุได้นะคะ'],['smile','มองหา*ซองจดหมายบนหัวเลตี้*ค่ะ เห็นแต่ไกลเลย']],ask:guide()})},{icon:'bye',text:'ลาก่อน',go:()=>({say:[['smile','ขอให้สนุกกับการผจญภัยนะคะ']]})}]
const folk=[letty,maid]
/* ---- the way to them: a button when he stands near, or a tap on them from further off ---- */
const pill=document.createElement('button');pill.id='npcTalk';pill.type='button';pill.hidden=true;pill.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c5 0 8.800 3 8.800 7s-3.800 7-8.800 7c-1 0-2-.1-2.900-.4L4.600 20l1-3.900C4 14.800 3.200 13 3.200 11c0-4 3.800-7 8.800-7z"/><path d="M8.300 11h.01M12 11h.01M15.700 11h.01" stroke-width="2.600"/></svg><svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.200c2.600 1.500 5.300 2.100 8.200 2.100v7.500c0 5-3.500 8-8.200 10-4.700-2-8.200-5-8.200-10V4.300c2.900 0 5.600-.6 8.200-2.100z" fill="#ffe9a8"/><path d="m12 6 1.500 4.300 4.300 1.500-4.300 1.500L12 17.600l-1.500-4.300-4.300-1.500 4.300-1.500z" fill="#8e1f2e"/></svg><svg class="h" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.600 2.200 21.800 10.400 19.200 13 17.700 11.500 16.300 12.900 14.900 11.500 5.300 21.100A1.900 1.900 0 0 1 2.600 18.400L12.200 8.800 10.900 7.500 12.300 6.100 11 4.800Z" fill="#ffe9a8"/></svg><svg class="c" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 1.800c.6 3.600 6.300 6 6.300 11.800a6.800 6.800 0 0 1-13.600.2c0-2.900 1.500-4.700 2.800-6.200.3 1.700 1 2.500 1.900 3-.5-3.500.4-6.700 2.600-8.800z" fill="#ffe9a8"/><path d="M12.200 12c-1.500 1.500-2.400 2.600-2.400 4.100a2.500 2.500 0 0 0 5 0c0-1.600-1.200-2.600-2.600-4.100z" fill="#e0602a"/></svg><span></span>'
{const st=document.createElement('style');st.textContent=`#npcTalk{position:fixed;z-index:8;left:auto;top:auto;right:max(13px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 272px);width:auto;height:48px;aspect-ratio:auto;display:flex;align-items:center;gap:9px;padding:0 20px 0 9px;border:2.300px solid #2a1220;border-radius:25px;color:#fff;font:700 16.500px/1.2 NineUI,system-ui,sans-serif;text-shadow:0 1.500px 1px #7c3a08;white-space:nowrap;background:linear-gradient(#ffcb6b,#f79a26 52%,#e47a10);box-shadow:inset 0 0 0 2px #ffe2a0,inset 0 3px 0 #fff2c4,0 5px 14px #04031a80;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;animation:npcIn .34s cubic-bezier(.2,1.5,.4,1) both}#npcTalk[hidden]{display:none}#npcTalk svg.g,#npcTalk svg.h,#npcTalk svg.c,#npcTalk[data-k=camp] svg:not(.c),#npcTalk[data-k=guild] svg:not(.g),#npcTalk[data-k=hammer] svg:not(.h){display:none}#npcTalk[data-k=hammer] svg.h{display:block}#npcTalk[data-k=camp] svg.c{display:block}#npcTalk[data-k=guild] svg.g{display:block}#npcTalk svg{width:22px;height:22px;padding:5px;box-sizing:content-box;border-radius:50%;background:radial-gradient(circle at 38% 28%,#e2606a,#a51f2c 66%);box-shadow:0 0 0 1.500px #2a1220}#npcTalk:active{transform:translateY(2px)}@keyframes npcIn{0%{opacity:0;transform:translateX(40px) scale(.8)}}.wide #npcTalk{right:calc(max(13px,env(safe-area-inset-right)) + 236px);bottom:calc(max(14px,env(safe-area-inset-bottom)) + 92px)}.vista #npcTalk,.gated #npcTalk,.loading #npcTalk,.pc #npcTalk{display:none!important}
#postVeil{position:fixed;inset:0;z-index:35;background:#120e36;opacity:0;pointer-events:none;transition:opacity .16s}#postVeil.on{opacity:1}
/* nothing else on the glass while the lens is with somebody */
body.atpost>*:not(canvas):not(#talkWin):not(#mailWin):not(#guildWin):not(#refineWin):not(#partyWin):not(#partyMenu):not(#partyAsk):not(#postVeil){opacity:0!important;pointer-events:none!important;transition:opacity .18s}`;document.head.append(st)}
document.body.append(pill);pill.addEventListener('pointerdown',e=>e.stopPropagation());let close_=null;pill.onclick=()=>close_&&meet(close_)
const veil=document.createElement('div');veil.id='postVeil';document.body.append(veil)
const a1=new V(),a2=new V(),off=o=>hypot(P.x-o.x,P.z-o.z),lensTo=o=>hypot(cam.position.x-o.x,cam.position.y-1,cam.position.z-o.z)
let downX=0,downY=0,downT=0;G.glass.addEventListener('pointerdown',e=>{downX=e.clientX;downY=e.clientY;downT=performance.now()},{passive:true})
G.glass.addEventListener('click',e=>{if(view.on||P.x<300||G.busy()||hypot(e.clientX-downX,e.clientY-downY)>16||performance.now()-downT>600)return;let best=null,bd=54
 for(const o of folk){if(!here_(o))continue;const d=lensTo(o)+(o.court?3:0);if(d>bd)continue;a1.set(o.x,o.floor,o.z).project(cam);if(a1.z>1)continue;a2.set(o.x,o.floor+o.tall+(o===letty?.9:.35),o.z).project(cam);const x=(a1.x+1)/2*innerWidth,y0=(1-a2.y)/2*innerHeight,y1=(1-a1.y)/2*innerHeight,half=max(26,(y1-y0)*(o.wide||.17));if(abs(e.clientX-x)<half&&e.clientY>y0-12&&e.clientY<y1+12){best=o;bd=d}}if(best)walk(best)})
// he walks up to them; any touch of the stick stops it
function walk(o){if(off(o)<(o.near||2.3)){meet(o);return}G.walkTo({...o.to(),then:()=>meet(o)})}
function meet(o){if(view.on||G.busy()||!o.here)return;G.stop();if(o.open){o.open();return}view.with=o;G.talk.open(o)}
/* ---- the lens ---- */
const view={on:false,k:0,want:0,mode:'',cut:false,with:letty},from={p:new V(),q:new Q(),f:50},goal={p:new V(),q:new Q(),f:34,az:0,sx:0,sy:0},m4=new T.Matrix4(),up=new V(0,1,0),look=new V(),cur={p:new V(),q:new Q(),f:34,sx:0,sy:0,set:false},LENS=30
// top: how much glass is left above the head; bot: where the window begins; show: metres of the figure between them; side: how far from the middle; turn: from which side
function frameOf(mode){if(view.with.lens)return view.with.lens(goal);goal.sx=goal.sy=0;const o=view.with,w=innerWidth,h=innerHeight,lying=w>h,a=w/h;let top,bot,show,side,turn
 if(mode==='mail'){if(lying){top=.17;bot=1;show=.94;side=-.285;turn=-.30}else{const u=w/390,lift=max(0,min(46,(790-h)*.36));top=max(46,h*.058)/h;bot=(330*u-lift)/h;show=.66;side=.125;turn=.12}}
 else if(lying){top=.10;bot=1;show=1.02;side=-.24;turn=-.30}else{const p=214;top=max(.085,58/h);bot=(h-p)/h;show=.84;side=0;turn=.30}
 if(o===maid)turn*=.3;let span=show/(bot-top);if(mode!=='mail'&&!lying)span=max(span,.66/a);const Y=o.floor+o.tall+top*span-span/2,d=span/2/tan(LENS*PI/360),az=o.yaw+turn,eye=o.floor+o.tall*.865
 // they stand beside the middle: lens and aim move over together
 const ox=-side*span*a,cx=cos(az),cz=-sin(az),y=max(Y,min(eye+.02,Y+.42));goal.p.set(o.x+sin(az)*d+cx*ox,y,o.z+cos(az)*d+cz*ox);look.set(o.x+cx*ox,Y,o.z+cz*ox);m4.lookAt(goal.p,look,up);goal.q.setFromRotationMatrix(m4);goal.f=LENS;goal.az=az;return goal}
let skip=false,held=0,reactT=0
function enter(mode,who){const first=!view.on;if(mode==='mail')view.with=letty;else if(who)view.with=who;const o=view.with;view.mode=mode;view.want=1;document.body.classList.add('atpost')
 if(first){from.p.copy(cam.position);from.q.copy(cam.quaternion);from.f=cam.fov;view.on=true;view.k=0;cur.set=false;if(o===maid)o.yaw=max(-.5,min(.5,near(atan2(cam.position.x-o.x,cam.position.z-o.z),0)));frameOf(mode)
  // a long way round is no way to look: then the picture changes at once
  view.cut=!!o.cut||P.x<300||lensTo(o)>17||cam.quaternion.angleTo(goal.q)>1.25;if(view.cut){veil.style.transition='none';veil.classList.add('on');void veil.offsetWidth;veil.style.transition='';setTimeout(()=>veil.classList.remove('on'),190);view.k=1}G.stop()}
 frameOf(mode);if(!cur.set){cur.p.copy(goal.p);cur.q.copy(goal.q);cur.f=goal.f;cur.sx=goal.sx;cur.sy=goal.sy;cur.set=true}if(girl)girl.root.visible=true;pill.hidden=true;for(const m of [mark,glow,...folk.map(f=>f.sign.m)]){m.material.opacity=0;m.visible=false}}
function exit(){if(!view.on||!view.want)return;view.want=0;if(view.cut){veil.classList.add('on');setTimeout(()=>{view.k=0;if(!view.want)finish();veil.classList.remove('on')},170)}}
function finish(){document.body.classList.remove('atpost');view.on=false;view.mode='';cur.set=false;for(const o of folk)if(o.mood){o.mood('smile');o.hush()}maid.mood('');cam.fov=from.f;cam.updateProjectionMatrix();G.back()}
// one picture of the talk: they live, the village lives, he waits
function tick(raw){if(view.mode==='mail'&&view.k>=1&&view.want&&G.fast()){held+=raw;if(skip=!skip)return false;raw=min(.05,held);held=0}
 view.k=view.want?min(1,view.k+raw/.62):max(0,view.k-raw/.50);if(!view.want&&view.k<=0){finish();return false}
 frameOf(view.mode||'talk');const e=1-exp(-raw*7);cur.p.lerp(goal.p,e);cur.q.slerp(goal.q,e);cur.f+=(goal.f-cur.f)*e;cur.sx+=(goal.sx-cur.sx)*e;cur.sy+=(goal.sy-cur.sy)*e;const k=smooth(view.k);cam.position.copy(from.p).lerp(cur.p,k);cam.quaternion.copy(from.q).slerp(cur.q,k);cam.fov=from.f+(cur.f-from.f)*k;cam.updateProjectionMatrix();if(cur.sx||cur.sy){const m=cam.projectionMatrix;m.elements[8]=-cur.sx*k;m.elements[9]=-cur.sy*k;cam.projectionMatrixInverse.copy(m).invert()}cam.updateMatrixWorld(true);G.veilB.value=-1
 if(girl)live(raw,view.with===letty);if(view.with===maid)serve(raw);else if(!view.cut)M.frame(raw);if(view.with.frame)view.with.frame(raw);return true}
/* ---- their life ---- */
const eye=new V(),tA=new V(),tB=new V(),way=new V(),KEYA=new V(.90,.86,.90),KEYM=new V(1.16,1.09,.99),KEYB=new V(1.03,1.0,.97);let wait=0,lastFar=99
// the light on a face: that of the place, but never too dark to read; in a talk a soft one from beside the lens
function light(o,close,fig){way.copy(field.people(o.x,o.z,tA,tB));const e=max(tB.x,tB.y,tB.z);if(e<.80)tB.multiplyScalar(.80/max(e,.05));const f=max(tA.x,tA.y,tA.z);if(f<.62)tA.multiplyScalar(.62/max(f,.05));if(close){const k=smooth(view.k),a=goal.az-.72;tB.lerp(KEYB,.82*k);tA.lerp(o===maid?KEYM:KEYA,.78*k);way.lerp(a1.set(sin(a)*.62,.60,cos(a)*.62),.85*k).normalize()}fig.tone(tA,tB,way)}
function live(dt,close){const d=off(at),here=P.x>300&&P.x<900,g=girl;if(!close&&!view.on){g.root.visible=here&&d<70;if(!g.root.visible)return}
 light(at,close,g);{const e=r.domElement,k=r.getPixelRatio();g.glass(e.width/k,e.height/k)}g.ink.visible=close||d<16&&field.level<3
 let turn=home,to=null;if(close){turn=goal.az+(lies()?.18:-.12);to=eye.copy(cam.position);to.y=max(to.y,FLOOR+TALL*.84)}else if(d<8.5&&!view.on){to=eye.set(P.x,P.y+1.42,P.z);const a=atan2(P.x-at.x,P.z-at.z);if(abs(near(a,home))<1.9)turn=a}
 const a=near(turn,g.root.rotation.y),lazy=close?.02:to?.62:.02;if(abs(a)>lazy||g.turning){g.turning=abs(a)>.03;g.root.rotation.y+=max(-2.2,min(2.2,a*3.4))*dt}
 wait-=dt;if(!close&&here&&d<5.2&&lastFar>=5.2&&wait<=0&&!G.busy()){g.greet();wait=14}lastFar=d
 if(reactT>0&&(reactT-=dt)<=0)g.mood('smile');g.frame(dt,to)}
function serve(dt){const b=M.body;light(maid,true,b);b.root.visible=true;const turn=goal.az+(lies()?.18:.10),a=near(turn,b.root.rotation.y);b.root.rotation.y+=max(-2.2,min(2.2,a*3.4))*dt;b.frame(dt,eye.copy(cam.position))}
const here_=o=>(o.isle?P.x>900:P.x>300&&P.x<900)&&o.here // the castle's island lies beyond 900
let settled=0,gone=0
function frame(dt){const in_=P.x>300&&P.x<900&&!document.body.classList.contains('loading')&&!document.body.classList.contains('gated');settled=in_?settled+dt:0;if(!asked&&settled>.9)fetchHer()
 // out in the fields her pictures leave the graphics chip; they go back by themselves when she is seen again
 if(P.x>300&&P.x<900)gone=0;else if(girl&&gone>=0&&(gone+=dt)>15){gone=-1;for(const m of girl.maps)m.dispose()}
 if(girl)live(dt,false);const lf=lensTo(letty),mf=lensTo(maid);letty.sign.show(dt,at.x,FLOOR+TALL+.07,at.z,lf,here_(letty));envelope(dt,lf,here_(letty));maid.sign.show(dt,M.x,1.95,M.z,mf,here_(maid)&&!M.says())
 let n=null,nd=4;for(const o of folk){const d=here_(o)?off(o)*4/(o.reach||4):99;if(d<nd){n=o;nd=d}}if(n&&(G.busy()||P.down))n=null;if(n!==close_||pill.hidden===!!n){close_=n;if(n){pill.lastChild.textContent=n.pill||'คุยกับ'+n.name;pill.dataset.k=n.icon}pill.hidden=!n}for(const o of folk)if(o.frame)o.frame(dt)}
return {frame,tick,view,at,folk,letty,maid,walk,meet,sign,fetch:fetchHer,get girl(){return girl},enter,exit,
 // the letters: she is glad with him when he takes what lies in them, and says what the mailbox shows
 cheer(t=2.4){if(girl){girl.mood('joy');reactT=t}},say(t){if(!girl)return;girl.hush();let i=0;const c=[...t.replace(/<[^>]*>/g,'')],go=()=>{if(i>=c.length||view.mode!=='mail')return;girl.speak(c[i++]);setTimeout(go,/\s/.test(c[i])?90:44)};go()}}}
