/* The game renews itself from inside its own window. It asks the site which build is there when it opens, when it comes
   back to the front and every ten minutes. On the title it fetches the files that changed and starts again by itself, like
   any game on a phone; in the village it asks, out in the field it only whispers, so that no fight is lost to it.
   Phones only, and only where the page knows its own build (window.REALM_BUILD, written when the site is packed). */
(()=>{
const ME=window.REALM_BUILD,D=window.realmDoor;if(!ME||!D)return
const $=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
document.head.append($('style',{textContent:`
#renew{position:fixed;inset:0;z-index:62;display:grid;place-items:center;padding:18px;background:#140d3d8c;color:#3b2a63;font:400 15px/1.5 NineUI,system-ui,sans-serif;touch-action:manipulation}#renew[hidden],#renewPill[hidden]{display:none}
#renew .box{width:min(340px,100%);max-height:92vh;overflow:auto;border-radius:20px;background:linear-gradient(#fffdf4,#fbecca);box-shadow:0 0 0 2px #6b4318,0 0 0 5px #f4cf74,0 0 0 6.5px #6b4318,0 14px 34px #0b093099;animation:renewIn .26s cubic-bezier(.2,1.3,.4,1)}@keyframes renewIn{0%{transform:translateY(16px) scale(.96);opacity:0}}
#renew h2{margin:0;padding:12px 16px 11px;border-radius:18px 18px 0 0;font-weight:600;font-size:20px;line-height:1.3;text-align:center;color:#fff;background:linear-gradient(#4a3aa8,#2b2170)}#renew .in{padding:14px 20px 12px;display:grid;gap:9px}#renew p{margin:0;text-align:center;text-wrap:balance}#renew p b{font-weight:600;font-size:17px;color:#2b2170}#renew small{font-size:13px;color:#6c5e8e}#renew ul{margin:0;padding:9px 12px 9px 30px;border-radius:12px;background:#fff8e2;box-shadow:inset 0 0 0 1px #d9b56a;line-height:1.55}
#renew button,#renewPill{position:static;aspect-ratio:auto;width:auto;margin:0;border:0;font-family:inherit;cursor:pointer}#renew .go{display:block;min-height:50px;border-radius:26px;font-weight:600;font-size:18px;color:#fff;text-shadow:0 1px 2px #7c3a08;background:linear-gradient(#ffc163,#f59222 52%,#e2750f);box-shadow:0 0 0 1.5px #7c3a08,0 4px 0 #9a4b0c,inset 0 1px 0 #fff3c9}#renew .go:active{transform:translateY(2px)}#renew .no{display:block;justify-self:center;min-height:40px;padding:0 18px;background:none;box-shadow:none;font-weight:600;font-size:15px;color:#3a2f8c;text-decoration:underline;text-underline-offset:3px}
#renewPill{position:fixed;z-index:9;left:50%;right:auto;bottom:auto;height:44px;top:max(26%,226px);transform:translateX(-50%);display:block;min-height:44px;padding:0 20px;border-radius:24px;white-space:nowrap;font:600 15px/1 NineUI,system-ui,sans-serif;color:#3a2204;background:linear-gradient(#ffe9a8,#f6bd4a 60%,#e69a25);box-shadow:0 0 0 1.5px #6b4318,0 0 0 3.5px #fff3cf,0 6px 16px #0b093080}@media(max-height:470px){#renewPill{top:78px}}#renewPill.done{z-index:61;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + max(17%,112px))}
#doorVer{position:absolute;left:auto;right:calc(max(12px,env(safe-area-inset-right)) + 2px);bottom:calc(env(safe-area-inset-bottom,0px) + 4px);z-index:3;min-height:36px;width:auto;aspect-ratio:auto;padding:0 6px;border:0;background:none;box-shadow:none;border-radius:8px;font:500 12.5px/1 NineUI,system-ui,sans-serif;color:#ffffffd9;text-shadow:0 1px 3px #140d3d}#door.form #doorVer{display:none}

#door #doorVer{top:max(3.5vh,calc(env(safe-area-inset-top,0px) + 8px));bottom:auto;right:max(2.6vw,calc(env(safe-area-inset-right,0px) + 10px));height:auto;min-height:44px;display:flex;align-items:center;justify-content:center;white-space:nowrap;max-width:31vw;line-height:1.15;padding:.42em 1em .42em .65em;font:700 clamp(13px,3.85vh,19px)/1.16 NineUI,system-ui,sans-serif;color:white;cursor:pointer;touch-action:manipulation;background:linear-gradient(#51d2ed,#1a9ad6 49%,#127bbe 51%,#2358ad);border:2px solid #fffbe4;border-radius:2em;box-shadow:0 0 0 1px #866029,0 2px 0 1px #e9b251,0 4px 9px #0e345275,inset 0 1px 1px #ddffff;text-shadow:0 1px 2px #164478}
#door.form #doorVer{display:none}
#door #doorVer svg{display:block;position:static;flex:none;width:1.58em;height:1.58em;margin-right:.36em;filter:drop-shadow(0 1px 1px #17477980)}
#door #doorVer:active{transform:translateY(2px)}
#door #doorVer.fresh{background:linear-gradient(#ffcc52,#ff9e2b 48%,#eb7c17 52%,#c45414);text-shadow:0 1px 2px #763202}
#door #doorVer.checking svg{animation:tideSpin .95s linear infinite}
@keyframes tideSpin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){#door #doorVer.checking svg{animation:none}}
#renew .go{background:linear-gradient(#60d9f1,#218ed3 50%,#2163bc);text-shadow:0 1px 2px #153d82;box-shadow:inset 0 1px 1px #c7ffff,0 2px #214685}
#renew h2{background:linear-gradient(#279acf,#2554a0)}
#setButton.newer:after{content:'';position:absolute;right:1px;top:1px;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffd9c9,#ff5a36 55%,#c02a10);box-shadow:0 0 0 2px #fff}
#setWin .setVer{grid-column:1/-1}#setWin .setVer .setGo{position:static;width:100%}#setWin .setVer .setNote:empty{display:none}`}))
/* ---- asking the site ---- */
let next=null,asked=0,busy=false,size=0,round=0
const kept=()=>!!(window.caches&&navigator.serviceWorker&&navigator.serviceWorker.controller) // a copy of the game lives on this phone (Chrome on an iPhone may keep none)
const url=u=>new URL(u,location.href).href,changing=u=>!/\?v=/.test(u)
async function look(){
 if(!navigator.onLine)return 'off';asked=Date.now()
 let v;try{const r=await fetch('version.json?t='+asked,{cache:'no-store'});if(!r.ok)return 'none';v=await r.json()}catch{return 'off'}
 if(!v||!v.id||!Array.isArray(v.files))return 'none'
 if(v.id===ME.id){next=null;show();return 'same'}
 if(!next||next.id!==v.id){next=v;size=await missing(v)}show();return 'new'}
// what is not on the phone yet
async function missing(v){if(!kept())return 0;let kb=0;for(const [u,k] of v.files)if(changing(u)||!await caches.match(url(u)))kb+=changing(u)&&k<400?0:k;return kb}
const mb=()=>size<100?'':'โหลดเพิ่ม '+(size/1024).toFixed(size<10240?1:0)+' MB'
/* ---- telling the player ---- */
const list=$('ul'),what=$('p'),go=$('button',{type:'button',className:'go',textContent:'อัปเดตเลย'}),no=$('button',{type:'button',className:'no',textContent:'ไว้ก่อน'}),title=$('h2',{id:'renewT',textContent:'มีเกมรุ่นใหม่'})
const card=$('div',{id:'renew',hidden:true},$('div',{className:'box'},title,$('div',{className:'in'},what,list,$('p',{},$('small',{textContent:'เลเวล ของ และเหรียญยังอยู่ครบ'})),go,no)));card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','renewT')
const pill=$('button',{type:'button',id:'renewPill',hidden:true,textContent:'มีเกมรุ่นใหม่ แตะเพื่ออัปเดต'}),chip=$('button',{type:'button',id:'doorVer'});document.body.append(card,pill);D.el.append(chip)
chip.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M28 14A12 12 0 1 0 24 25M28 7v7h-7M16 9v13m-5-5 5 5 5-5"/></svg><span></span>'
const chipLabel=chip.lastElementChild
chip.setAttribute('aria-live','polite')
let checking=false
let row=null,note=null,told='',pillT=0
function open(){if(!next)return;what.textContent='';what.append($('b',{textContent:'รุ่น '+(next.name||'ใหม่')}));if(mb())what.append(document.createElement('br'),$('small',{textContent:mb()}));list.textContent='';for(const t of (next.note||[]).slice(0,4))list.append($('li',{textContent:t}));list.hidden=!list.children.length;pill.hidden=true;card.hidden=false;go.focus({preventScroll:true})}
function show(){
 chip.classList.toggle('fresh',!!next);chip.title='รุ่น '+ME.name;if(!checking)chipLabel.textContent=next?'อัปเดตเลย':'เช็กอัปเดต';const g=document.getElementById('setButton');g&&g.classList.toggle('newer',!!next)
 if(row){row.textContent=next?'อัปเดตเป็นรุ่น '+next.name:'เช็กรุ่นใหม่';note.textContent=next?mb():'ตอนนี้รุ่น '+ME.name}
 if(!next||busy||told===next.id)return
 const tried=(get('romu.tried')||'').split('|');if(tried[0]===next.id&&Date.now()-tried[1]<18e4)return // just tried: the site still sends the old page
 if(D.state==='title'){const g=document.getElementById('getIn');if(g&&!g.hidden||!document.getElementById('road').hidden)return // the steps to install are being read, or the title is not standing yet
  told=next.id;if(get('romu.auto')===next.id)return open();put('romu.auto',next.id);renew()} // by itself once; if that did not bring it, it asks
 else if(!document.body.classList.contains('gated')&&!document.body.classList.contains('loading')){told=next.id;if(D.here==='town')return open();pill.hidden=false;clearTimeout(pillT);pillT=setTimeout(()=>pill.hidden=true,14000)}}
const stop=e=>e.stopPropagation();for(const e of [card,pill,chip])for(const k of ['pointerdown','touchstart','click'])e.addEventListener(k,stop)
no.onclick=()=>card.hidden=true;pill.onclick=open;go.onclick=()=>renew()
async function press(say){if(busy)return;if(next)return open();say('กำลังเช็ก…');const r=await look();if(r==='new')return open();say({same:'เป็นรุ่นล่าสุดแล้ว',off:'ไม่มีการเชื่อมต่อ',none:'เช็กไม่ได้ตอนนี้'}[r]);setTimeout(show,2600)}
chip.onclick=async()=>{
 if(checking||busy)return
 checking=true;chip.classList.add('checking')
 try{await press(t=>chipLabel.textContent=t)}catch{chipLabel.textContent='ลองใหม่';setTimeout(show,2600)}
 finally{checking=false;chip.classList.remove('checking');if(next)show()}
}
// a line in the settings
const find=setInterval(()=>{const b=document.querySelector('#setWin .setBody');if(!b)return;clearInterval(find);row=$('button',{type:'button',className:'setGo'});note=$('p',{className:'setNote'});b.append($('section',{className:'setVer'},row,note));row.onclick=()=>press(t=>row.textContent=t);show()},800)
/* ---- renewing ---- */
async function renew(){
 if(busy||!next)return;busy=true;const mine=++round;card.hidden=pill.hidden=true;const v=next,shut=document.querySelector('#setWin:not([hidden]) .setShut');shut&&shut.click()
 try{
  const say='กำลังอัปเดตเป็นรุ่น '+(v.name||'ใหม่')+'…';await D.boot(.02,say);if(!kept()){put('romu.tried',v.id+'|'+Date.now());D.boot(1,'เริ่มเกมใหม่…');await wait(350);location.reload();return} // nothing to renew in place: the page fetches what changed by itself
  const C=await caches.open(v.id),files=v.files.filter(q=>!changing(q[0])),all=files.length||1,todo=[];let sum=1,got=0,seen=0 // the page itself and the small pictures come with the new keeper (sw.js)
  const carry=async()=>{while(files.length&&mine===round){const [u,kb]=files.shift(),k=url(u);let have=!!await C.match(k);if(!have){const o=await caches.match(k);if(o){await C.put(k,o);have=true}}if(!have){todo.push([k,kb]);sum+=kb}D.boot(.02+.1*++seen/all,say)}} // what is here already moves over, six at a time
  await Promise.all([carry(),carry(),carry(),carry(),carry(),carry()])
  const one=async()=>{while(todo.length&&mine===round){const [k,kb]=todo.shift();let r=null;for(let i=0;i<3&&!r&&mine===round;i++){try{r=await fetch(k);if(!r.ok)r=null}catch{}if(!r)await wait(700*(i+1))}if(mine!==round)return;if(!r)throw Error(k);await C.put(k,r);got+=kb;D.boot(.12+.84*got/sum,say)}}
  await Promise.all([one(),one(),one(),one()])
  put('romu.tried',v.id+'|'+Date.now());D.boot(.98,'เริ่มเกมใหม่…');const g=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration().catch(()=>null)
  if(g){const over=new Promise(ok=>navigator.serviceWorker.addEventListener('controllerchange',ok,{once:true}));await g.update().catch(()=>{});await Promise.race([over,wait(9000)])}
  D.boot(1,'เริ่มเกมใหม่…');await wait(250);location.reload()
 }catch(e){round++;busy=false;D.calm&&D.calm();title.textContent='โหลดไม่ครบ';what.textContent='เน็ตหลุดกลางทาง เกมรุ่นเดิมยังเล่นได้ตามปกติ';list.hidden=true;go.textContent='ลองอีกครั้ง';card.hidden=false}}
/* ---- when ---- */
if(get('romu.build')&&get('romu.build')!==ME.id){const t=$('button',{type:'button',id:'renewPill',className:'done',textContent:'อัปเดตเป็นรุ่น '+ME.name+' แล้ว'});t.onclick=e=>{e.stopPropagation();t.remove()};const due=setInterval(()=>{if(D.state!=='title'||!document.getElementById('road').hidden)return;clearInterval(due);document.body.append(t);setTimeout(()=>t.remove(),4500)},300)}put('romu.build',ME.id)
if(!navigator.serviceWorker&&window.caches)caches.keys().then(k=>k.forEach(n=>n.startsWith('romu-pages60-')&&caches.delete(n))).catch(()=>{}) // copies nobody reads
show();setTimeout(look,1500);setInterval(()=>{if(next&&!busy&&told!==next.id&&!document.hidden)show()},2500);setInterval(()=>{if(!document.hidden)look()},6e5);addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-asked>12000)look()});addEventListener('online',()=>{if(Date.now()-asked>45000)look()})
window.realmRenew={look,open,get next(){return next},get busy(){return busy}}
})()
