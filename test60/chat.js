(()=>{
const el=id=>document.getElementById(id)
const panel=el('talkPanel'),button=el('talkOpen'),say=el('say'),log=el('messages'),badge=el('unread'),speech=el('speech'),status=el('talkStatus')
let last=0,ready=false,unread=0,reading=false,sending=false,timer,composing=false
const note='ทุกคนที่เข้าเกมได้จะเห็นข้อความนี้ • เก็บ 50 ข้อความล่าสุด'
const playing=()=>!document.body.classList.contains('vista')
function fit(){
 if(panel.hidden)return
 const v=window.visualViewport,top=(v?.offsetTop||0),height=v?.height||innerHeight
 const y=height<460?6:Math.min(100,height*.13)
 el('talk').style.top=(top+y)+'px'
 const room=Math.max(116,height-y-10)
 panel.classList.toggle('compact',room<265);panel.classList.toggle('tiny',room<150)
 panel.style.setProperty('--room',room+'px')
}
window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit)
window.visualViewport?.addEventListener('scroll',fit)
function open(){
 if(!playing())return
 button.hidden=true;panel.hidden=false;button.setAttribute('aria-expanded','true')
 unread=0;badge.hidden=true
 window.dispatchEvent(new Event('chatfocus'))
 fit();log.scrollTop=log.scrollHeight
}
function close(){
 say.blur();panel.hidden=true;button.hidden=false;button.setAttribute('aria-expanded','false');el('talk').style.top=''
 if(!playing())speech.hidden=true
}
button.onclick=open;el('talkClose').onclick=close
say.oncompositionstart=()=>composing=true
say.oncompositionend=()=>composing=false
window.addEventListener('keydown',e=>{
 if(!playing())return
 if(!panel.hidden){
  if(e.target.tagName==='BUTTON'&&e.key==='Enter')return
  e.stopImmediatePropagation()
  if(composing||e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'){e.preventDefault();close()}
  else if(e.key==='Enter'&&e.target===say){e.preventDefault();if(!e.repeat)el('chatForm').requestSubmit()}
 }else if(e.key==='Enter'&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();open()}
},true)
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!el('talk').contains(e.target))close()},true)
function append(rows){
 const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<30
 for(const m of rows){
  if(m.id<=last)continue
  last=m.id
  const row=document.createElement('div'),who=document.createElement('b'),time=document.createElement('time')
  time.textContent=new Date(m.sent).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})
  who.textContent=m.mine?'คุณ':'นักผจญภัย #'+m.player
  if(m.mine)who.className='mine'
  if(m.mine)row.className='own';row.append(time,who,make('p',m.body));log.append(row)
  if(log.children.length>50)log.firstChild.remove()
  if(panel.hidden&&ready&&!m.mine){badge.hidden=false;badge.textContent=String(++unread)}
 }
 if(bottom||sending)log.scrollTop=log.scrollHeight
 ready=true
}
window.realmChat={close,get speaking(){return !speech.hidden},place(v){
 speech.style.left=innerWidth*(1+v.x)/2+'px'
 speech.style.top=Math.max(speech.offsetHeight+10,innerHeight*(1-v.y)/2)+'px'
}}
// Test build only: local preview is opt-in and never calls the production chat.
const sampleMode={active:false}
const make=(tag,txt)=>{const node=document.createElement(tag);node.textContent=txt;return node}
const style=make('style',`
.hud #talk{z-index:35;font:500 14px/1.45 NineUI,system-ui,sans-serif}
#talk #talkPanel{position:relative;box-sizing:border-box;width:min(426px,calc(100vw - 30px - env(safe-area-inset-left) - env(safe-area-inset-right)),max(325px,48vw));height:min(458px,var(--room));padding:0;border:2px solid white;border-radius:19px;overflow:hidden;color:#213e69;background:linear-gradient(#ebf7fff7,#d8eafff7);box-shadow:0 0 0 2px #528cca,0 9px 32px #102e5a70;isolation:isolate}
#talk #talkPanel header{padding:4px 7px 4px 14px;color:white;background:linear-gradient(165deg,#60bfff,#327fe3 67%,#305bbd);border-bottom:2px solid #fff;gap:8px;justify-content:flex-start;text-shadow:0 1px 2px #234c96}
#talk header span{font-size:17px;flex:1}
#talk header span:before{content:'✦';color:#ffe187;margin-right:7px}
#talk #talkClose{border-radius:50%;background:#174e9e77;width:36px;height:36px;font:500 23px/1 system-ui;padding:0}
#talk #demoSwitch{font:600 13px NineUI,system-ui;padding:5px 10px;min-height:35px;border:1px solid #ffefaa;background:linear-gradient(#fff3ba,#ffc34f);color:#673713;box-shadow:0 2px 0 #9c601d}
#talk #messages{flex:1;min-height:0;padding:9px 12px;scrollbar-width:thin;scrollbar-color:#91b6e2 transparent;background:radial-gradient(ellipse at top left,#fff9,transparent 75%)}
#talk #messages:empty{display:grid;place-content:center;text-align:center}
#talk #messages:empty:before{content:'แตะ “ลองแชต” เพื่อดูตัวอย่าง';font-size:15px;color:#45679a}
#talk #messages:empty:after{content:'•••';grid-row:1;color:white;background:linear-gradient(#7bcbff,#3c88e6);border:2px solid white;box-shadow:0 3px 5px #22559b33;justify-self:center;letter-spacing:3px;padding:3px 9px 3px 12px;border-radius:16px 16px 16px 4px;margin-bottom:6px}
#talk #messages>div{display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:2px 7px;padding:0;margin:0 0 9px}
#talk #messages time{grid-column:2;grid-row:1;font-size:11px;margin:0;color:#526e92}
#talk #messages b{grid-area:1/1;color:#1d5795;font-size:12px;margin:0}
#talk #messages .own{grid-template-columns:1fr auto auto}
#talk #messages .own b{grid-column:3;color:#3e4c9d}
#talk #messages p{grid-area:2/1/3/4;justify-self:start;margin:0;max-width:87%;padding:7px 12px;border-radius:4px 15px 15px 15px;background:white;border:1px solid #c6dff8;box-shadow:0 2px 3px #24508814;font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere}
#talk #messages .own p{justify-self:end;border-radius:15px 4px 15px 15px;color:white;border-color:#3977db;background:linear-gradient(120deg,#3686df,#4b66d1)}
#talk #talkStatus{padding:4px 10px;color:#47648a;text-align:center;font-size:12px;line-height:1.35}
#talk #quickSay{display:flex;overflow:auto;touch-action:pan-x;gap:6px;padding:4px 9px;flex:none;scrollbar-width:none}
#talk #quickSay button{background:#f9fcff;color:#24598d;border:1px solid #accdf3;box-shadow:none;font:600 13px NineUI,system-ui;white-space:nowrap;padding:5px 10px;min-height:34px}
#talk #chatForm{padding:8px;background:#f8fbff;border-top:1px solid #c0dbf9;gap:6px}
#talk #say{font:500 16px NineUI,system-ui;background:#ebf4ff;border:1px solid #c4dcf7;color:#233d69;border-radius:12px;padding:6px 9px}
#talk #say::placeholder{color:#557296}
#talk #say:focus{outline:2px solid #5aabfa}
#talk #sendChat{color:white;min-height:40px;background:linear-gradient(#51b9ff,#266fd9);box-shadow:0 2px 0 #1557ac;border:1px solid #2689dd;font:700 15px NineUI,system-ui;border-radius:12px}
#talk #sendChat:disabled{opacity:.5}
#talkPanel.compact #quickSay,#talkPanel.compact #messages:empty:after{display:none}
#talk #talkPanel.compact header,#talk #talkPanel.compact #chatForm{padding-block:2px}
#talk #talkPanel.compact #talkStatus{padding:1px 5px}
#talk #talkPanel.compact #messages{padding-block:2px}
#talk #talkPanel.tiny header{min-height:30px;height:30px}#talk #talkPanel.tiny #messages{font-size:12px}
`)
document.head.append(style)
const head=panel.querySelector('header'),demo=make('button','ลองแชต'),quick=make('div','')
head.querySelector('span').textContent='แชตโลก'
demo.id='demoSwitch';demo.type='button';head.insertBefore(demo,el('talkClose'))
quick.id='quickSay';panel.insertBefore(quick,el('chatForm'))
for(const t of ['สวัสดี 👋','หาปาร์ตี้','ไปตีบอสกัน!','ขอบคุณนะ','❤️']){
 const a=make('button',t);a.type='button';a.onclick=()=>{say.value=(say.value+((say.value&&' ')||'')+t).slice(0,160);say.focus({preventScroll:true})};quick.append(a)
}
function preview(v){
 sampleMode.active=v;demo.textContent=v?'จบตัวอย่าง':'ลองแชต';demo.setAttribute('aria-pressed',String(v))
 say.disabled=!v;el('sendChat').disabled=!v;quick.hidden=!v
 say.placeholder=v?'พิมพ์ข้อความ…':'แชตออนไลน์ยังไม่เปิด'
 status.textContent=v?'ตัวอย่างในเครื่อง • ผู้เล่นอื่นจะไม่เห็นข้อความ':'เว็บทดสอบยังไม่เชื่อมเซิร์ฟเวอร์แชต'
 log.replaceChildren();last=0;say.value='';speech.hidden=true
 if(v)append([{id:1,player:12,body:'ไปล่าบอสด้วยกันไหม? ⚔️',sent:Date.now()-60000},{id:2,mine:true,body:'เจอกันที่น้ำพุนะ!',sent:Date.now()}])
}
preview(false)
demo.onclick=()=>preview(!sampleMode.active)
el('chatForm').onsubmit=e=>{
 e.preventDefault();const text=say.value.trim()
 if(!sampleMode.active||!text||composing)return
 append([{id:last+1,mine:true,body:text,sent:Date.now()}]);say.value='';log.scrollTop=log.scrollHeight
 speech.textContent=text;speech.hidden=false;clearTimeout(timer);timer=setTimeout(()=>speech.hidden=true,4500)
}

})()
