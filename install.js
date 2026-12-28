/* From a page to a game of its own: the title offers to put ROMU on the phone. Android does it with one tap; an iPhone only
   lets its owner do it, so the steps are shown with an arrow on the very button to press. Phones only, never inside the app. */
(()=>{
const D=window.realmDoor,A=window.realmApp;if(!D||!A||!window.REALM_BUILD||document.getElementById("doorGet"))return
const $=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},ua=navigator.userAgent
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
const apple=/iPhone|iPod|iPad/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const guest=/FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Twitter|Messenger/i.test(ua) // a browser inside another app: it cannot install
const chrome=/CriOS/.test(ua),svg=(b,w=22)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`
const SHARE=svg('<path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5.500V20.500h13V10.500H17"/>'),PLUS=svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'),DOWN=svg('<path d="M12 2v13M7 10l5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>',21)
document.head.append($('style',{textContent:`
#door #doorGet{position:absolute;right:auto;z-index:3;width:auto;aspect-ratio:auto;top:max(3.5vh,calc(env(safe-area-inset-top,0px) + 8px));bottom:auto;left:max(2.6vw,calc(env(safe-area-inset-left,0px) + 10px));height:auto;min-height:44px;display:flex;align-items:center;justify-content:center;white-space:nowrap;max-width:31vw;min-width:min(8.35em,31vw);line-height:1.15;padding:.42em 1em .42em .65em;font:700 clamp(13px,3.85vh,19px)/1.16 NineUI,system-ui,sans-serif;color:white;cursor:pointer;touch-action:manipulation;background:linear-gradient(#ffe895,#ffbe46 49%,#f39722 51%,#d86c13);border:2px solid #fffbe4;border-radius:2em;box-shadow:0 0 0 1px #866029,0 2px 0 1px #e9b251,0 4px 9px #0e345275,inset 0 1px 1px #ddffff;text-shadow:0 1px 2px #8e4009}
#door #doorGet[hidden],#door.form #doorGet{display:none}
#door #doorGet:active{transform:translateY(2px)}
#door #doorGet svg{display:block;position:static;flex:none;width:1.58em;height:1.58em;margin-right:.36em;filter:drop-shadow(0 1px 1px #99471980)}
#getIn{position:fixed;inset:0;z-index:63;display:grid;place-items:center;padding:74px 18px 60px;background:#140d3dc7;color:#3b2a63;font:400 16px/1.5 NineUI,system-ui,sans-serif;touch-action:manipulation}#getIn[hidden]{display:none}#getIn .box{width:min(340px,100%);max-height:100%;overflow:auto;border-radius:20px;background:linear-gradient(#fffdf4,#fbecca);box-shadow:0 0 0 2px #6b4318,0 0 0 5px #f4cf74,0 0 0 6.5px #6b4318,0 14px 34px #0b093099}
#getIn .top{display:flex;align-items:center;gap:13px;padding:16px 18px 10px}#getIn .top img{width:62px;height:62px;border-radius:14px;box-shadow:0 0 0 1.5px #6b431866,0 3px 8px #0b093040}#getIn h2{margin:0;font-weight:600;font-size:20px;line-height:1.3;color:#2b2170}#getIn .top p{margin:1px 0 0;font-size:14px;line-height:1.4;color:#5d4f80}
#getIn ol{list-style:none;margin:0;padding:2px 16px 4px;display:grid;gap:8px;counter-reset:n}#getIn li{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 12px;border-radius:13px;background:#fff8e2;box-shadow:inset 0 0 0 1px #d9b56a;counter-increment:n;line-height:1.4}#getIn li:before{content:counter(n);flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:600;font-size:15px;color:#fff;background:linear-gradient(#4a3aa8,#2b2170)}#getIn li svg{flex:none;margin-left:auto;color:#0a66d8}#getIn li b{font-weight:600;color:#2b2170}
#getIn .say{margin:8px 18px 0;font-size:13.5px;line-height:1.5;color:#5d4f80;text-align:center;text-wrap:balance}#getIn button{position:static;aspect-ratio:auto;width:auto;border:0;font-family:inherit;cursor:pointer}#getIn .no{display:block;margin:4px auto 10px;min-height:42px;padding:0 18px;background:none;box-shadow:none;border-radius:8px;font-weight:600;font-size:15px;color:#3a2f8c;text-decoration:underline;text-underline-offset:3px}#getIn .copy{display:block;margin:10px auto 0;min-height:46px;padding:0 24px;border-radius:24px;font-weight:600;font-size:16px;color:#fff;background:linear-gradient(#4a3aa8,#2b2170);box-shadow:0 0 0 1.5px #1a1150}
#getIn .box{min-height:0;overscroll-behavior:contain;touch-action:pan-y}
#getIn .box *{touch-action:pan-y}
@media(max-height:480px){
 #getIn{padding:10px 16px;grid-template-rows:minmax(0,1fr)}
 #getIn .box{width:min(520px,86vw);font-size:14px}
 #getIn .hand{display:none}
 #getIn .top{padding:8px 16px 6px}
 #getIn .top img{height:40px;width:40px}
 #getIn h2{font-size:17px}
 #getIn ol{gap:4px}
 #getIn li{min-height:34px;padding:3px 10px}
 #getIn .say{margin:4px 12px 0;font-size:12px}
 #getIn .no{margin:0 auto 4px;color:#2463a1}
}
#getIn .hand{position:absolute;color:#ffd257;filter:drop-shadow(0 2px 3px #000a);animation:getHand .9s ease-in-out infinite alternate}#getIn .hand.up{top:6px;right:8px}#getIn .hand.down{bottom:4px;left:50%;margin-left:-26px;animation-name:getHandD}@keyframes getHand{to{transform:translateY(9px)}}@keyframes getHandD{to{transform:translateY(-9px)}}@media(max-height:470px){#getIn{padding:8px 74px 8px 18px}#getIn .box{width:min(520px,100%)}#getIn ol{grid-template-columns:1fr 1fr 1fr}#getIn li{flex-wrap:wrap}}@media(prefers-reduced-motion:reduce){#getIn .hand{animation:none}}`}))
// played here, but without an ID: the icon will not know this hero
const stand=v=>window.realmTurn&&realmTurn.stand&&realmTurn.stand(v)
const btn=$('button',{type:'button',id:'doorGet',hidden:true,innerHTML:DOWN+(apple?'<span>ติดตั้งบน iPhone</span>':'<span>ติดตั้งเกม</span>')}),sheet=$('div',{id:'getIn',hidden:true});sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','ติดตั้งเกม');D.el.append(btn);document.body.append(sheet)
const ARROW=up=>`<svg viewBox="0 0 52 60" width="52" height="60" aria-hidden="true"><path d="${up?'M26 4 46 27H34V56H18V27H6Z':'M26 56 46 33H34V4H18V33H6Z'}" fill="currentColor" stroke="#6b4318" stroke-width="3" stroke-linejoin="round"/></svg>`
function draw(){
 const top='<div class="top"><img src="icon-180.png" alt=""><div><h2>ติดตั้ง ROMU</h2><p>เปิดเกมจากหน้าจอโฮม</p></div></div>',no='<button type="button" class="no">เล่นในเว็บไปก่อน</button>'
 if(guest)sheet.innerHTML='<div class="box">'+top+'<ol><li><span>แอปนี้ติดตั้งเกมไม่ได้ ก๊อปลิงก์ไปเปิดใน <b>'+(apple?'Safari หรือ Chrome':'Chrome')+'</b></span></li></ol><button type="button" class="copy">ก๊อปลิงก์เกม</button>'+no+'</div>'
 else if(!apple)sheet.innerHTML='<div class="box">'+top+'<ol><li>เปิดเมนู ⋮ ของเบราว์เซอร์</li><li>เลือก ติดตั้งแอป หรือ เพิ่มลงในหน้าจอหลัก หากมี</li><li>แตะยืนยัน แล้วเปิดเกมจากไอคอน</li></ol>'+no+'</div>'
 else sheet.innerHTML='<div class="hand '+(chrome?'up':'down')+'">'+ARROW(chrome)+'</div><div class="box">'+top+'<ol><li><span>แตะปุ่ม<b>แชร์</b> '+(chrome?'มุมขวาบน ตรงลูกศร':'แถบล่างของ Safari<br><small>ถ้าไม่เห็น แตะ ••• ก่อน</small>')+'</span>'+SHARE+'</li><li><span>เลื่อนลงหา <b>เพิ่มไปยังหน้าจอโฮม</b></span>'+PLUS+'</li><li><span>เปิด <b>เปิดเป็นเว็บแอป</b> ถ้ามี แล้วแตะ <b>เพิ่ม</b></span></li></ol><p class="say">เปิดจากไอคอน ROMU บนหน้าจอโฮม<br>เข้าไอดีเดิมเพื่อใช้ตัวละครที่ผูกบัญชีไว้</p>'+no+'</div>'
 sheet.querySelector('.no').onclick=()=>{sheet.hidden=true;stand(false)}
 const c=sheet.querySelector('.copy');if(c)c.onclick=async()=>{const u=location.origin+location.pathname;try{await navigator.clipboard.writeText(u);c.textContent='ก๊อปแล้ว ไปวางได้เลย'}catch{c.textContent=u;c.style.userSelect='text'}}}
let installed=false,prompting=false
async function press(){if(installed||prompting||A.state==='app')return
 if(apple){location.assign('/iphone');return}
 if(A.state==='ready'){prompting=true;try{installed=await A.install()||installed}finally{prompting=false;show()}return}draw();sheet.hidden=false;stand(true)}
const stop=e=>e.stopPropagation();for(const e of [btn,sheet])for(const k of ['pointerdown','touchstart','click'])e.addEventListener(k,stop);btn.addEventListener('click',press)
const can=()=>!navigator.standalone&&!installed&&A.state!=='app'
function show(){btn.hidden=!can()}
show();addEventListener('beforeinstallprompt',()=>setTimeout(show,0));addEventListener('appinstalled',()=>{installed=true;btn.hidden=true;sheet.hidden=true;stand(false)})
addEventListener('pageshow',show)
addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden){sheet.hidden=true;stand(false);btn.focus()}})
})()
