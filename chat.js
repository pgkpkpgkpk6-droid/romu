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
 panel.style.setProperty('--room',Math.max(120,height-y-10)+'px')
}
window.visualViewport?.addEventListener('resize',fit)
window.visualViewport?.addEventListener('scroll',fit)
function open(){
 if(!playing())return
 button.hidden=true;panel.hidden=false;button.setAttribute('aria-expanded','true')
 unread=0;badge.hidden=true
 window.dispatchEvent(new Event('chatfocus'))
 fit();say.focus({preventScroll:true});log.scrollTop=log.scrollHeight;read()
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
  row.append(time,who,document.createTextNode(m.body));log.append(row)
  if(log.children.length>50)log.firstChild.remove()
  if(panel.hidden&&ready&&!m.mine){badge.hidden=false;badge.textContent=String(++unread)}
 }
 if(bottom||sending)log.scrollTop=log.scrollHeight
 ready=true
}
async function request(text){
 const res=await fetch('/api/chat?after='+last,{cache:'no-store',signal:AbortSignal.timeout(10000),...(text?{method:'POST',headers:{'content-type':'application/json','x-nine-chat':'1'},body:JSON.stringify({text})}:{})})
 if(!res.ok)throw Error(String(res.status))
 append((await res.json()).messages)
}
let failed=false
async function read(){
 if(reading||sending||document.hidden||!playing())return
 reading=true
 try{await request();if(!failed)status.textContent=note}
 catch(e){if(!sending&&!failed)status.textContent=e.message==='401'?'เข้าสู่ระบบเพื่อใช้แชต':'กำลังเชื่อมต่อแชตอีกครั้ง…'}
 finally{reading=false}
}
function poll(){read();setTimeout(poll,panel.hidden?6500:2200)}
el('chatForm').onsubmit=async e=>{
 e.preventDefault()
 const text=say.value.trim()
 if(!text||sending||composing)return
 sending=true;el('sendChat').disabled=true;status.textContent='กำลังส่ง…'
 try{
  await request(text);failed=false
  if(say.value.trim()===text)say.value=''
  status.textContent=note
  if(playing()){
   speech.textContent=text;speech.hidden=false
   clearTimeout(timer);timer=setTimeout(()=>speech.hidden=true,4500)
  }
 }catch(err){
  failed=true
  status.textContent=err.message==='429'?'ส่งเร็วไปนิด รอสักครู่แล้วลองอีกครั้ง':err.message==='401'?'เข้าสู่ระบบเพื่อส่งข้อความ':'ส่งไม่สำเร็จ ลองอีกครั้ง'
 }finally{sending=false;el('sendChat').disabled=false}
}
window.realmChat={close,get speaking(){return !speech.hidden},place(v){
 speech.style.left=innerWidth*(1+v.x)/2+'px'
 speech.style.top=Math.max(speech.offsetHeight+10,innerHeight*(1-v.y)/2)+'px'
}}
request=async()=>{throw Error('no server')}
Object.defineProperty(status,'textContent',{set(){status.replaceChildren('แชตยังไม่เปิดบนเว็บนี้')}});status.textContent=''
})()
