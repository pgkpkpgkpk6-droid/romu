(()=>{
const el=id=>document.getElementById(id)
const panel=el('talkPanel'),button=el('talkOpen'),say=el('say'),log=el('messages'),badge=el('unread'),speech=el('speech'),status=el('talkStatus')
let last=0,ready=false,unread=0,reading=false,sending=false,timer,composing=false
const note='ทุกคนที่เข้าเกมได้จะเห็นข้อความนี้ • เก็บ 50 ข้อความล่าสุด'
const playing=()=>!document.body.classList.contains('vista')
function fit(){
 if(panel.hidden)return
 const v=window.visualViewport,top=(v?.offsetTop||0),height=v?.height||innerHeight
 panel.style.setProperty('--center87',(top+height/2)+'px')
 panel.style.setProperty('--space87',Math.max(110,height-18)+'px')
 if(document.activeElement===gold)requestAnimationFrame(()=>gold.scrollIntoView({block:'nearest'}))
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
 fit();mode86(true)
}
function close(){
 gold.blur();say.blur();panel.hidden=true;button.hidden=false;button.setAttribute('aria-expanded','false');el('talk').style.top=''
 if(!playing())speech.hidden=true
}
button.onclick=open;el('talkClose').onclick=close
say.oncompositionstart=()=>composing=true
say.oncompositionend=()=>composing=false
window.addEventListener('keydown',e=>{
 if(!playing())return
 if(!panel.hidden){
  if(e.target===gold&&e.key!=='Escape'){e.stopImmediatePropagation();if(e.key==='Enter'){e.preventDefault();gold.blur()}return}
  if(e.target!==say&&e.key!=='Escape')return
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
let shopLink,inventory,icons,pending=0,sales=[],chosen=null
const talk86=el('talk'),title86=panel.querySelector('header span'),switch86=document.createElement('button')
switch86.type='button';switch86.id='toggle86';title86.after(switch86)
const shop=document.createElement('section');shop.id='shop86'
shop.innerHTML=`<img id="santa87" src="santa87.webp" alt="">
<nav><button type="button">ลงขาย</button><button type="button">ประกาศล่าสุด</button></nav>
<form><div id="bag87"><h4>เลือกจากกระเป๋า</h4><div id="slots87"></div></div>
<section><div class="hero87"><img alt=""><div><strong></strong><small></small></div></div>
<label for="gold86">ตั้งราคาขาย</label>
<div id="price87"><i>★</i><input id="gold86" aria-label="ราคา Zeny" inputmode="numeric" placeholder="0" maxlength="11" autocomplete="off" required><b>Zeny</b></div>
<button type="submit">ประกาศขายของ</button></section></form>
<article hidden><div class="hero87"><img alt=""><div><strong></strong><small></small></div></div><p></p><b></b><button type="button">กลับไปลงขาย</button></article>
<div id="recent86" hidden></div><footer role="status"></footer>`
panel.append(shop)
const gold=el('gold86'),hint=shop.querySelector('footer'),post=shop.querySelector('form'),detail=shop.querySelector('article'),submit=post.querySelector('button'),slots=el('slots87'),recent=el('recent86'),tabs=shop.querySelectorAll('nav button')
let picked=''
function fill87(parent,s){
 const img=parent.querySelector('.hero87 img')
 img.hidden=!s.icon
 if(s.icon)img.src=s.icon
 parent.querySelector('strong').textContent=s.item
 parent.querySelector('small').textContent=s.sub
}
function pick87(k){
 if(k!==picked)gold.value=''
 picked=k
 for(const b of slots.children)b.setAttribute('aria-pressed',String(b.dataset.key===k))
 const t=inventory?.item(k)
 fill87(post,k?{item:label86(k,inventory.plus(k)),icon:icons[k],sub:({common:'ทั่วไป',good:'ดี',epic:'พิเศษ',legend:'ตำนาน',rare:'หายาก'})[t.rank]+'  •  '+(({weapon:'อาวุธ',body:'ชุดเกราะ',head:'หมวก'})[t.slot]||'มีอยู่ '+inventory.count(k)+' ชิ้น')}:{item:'เลือกไอเทม',sub:'จากกระเป๋าของคุณ'})
 submit.disabled=!!pending||!picked||shopLink?.state!=='on'
}
function populate86(){
 slots.replaceChildren()
 const list=keys86.filter(k=>inventory?.item(k)&&inventory.count(k)>0&&icons[k])
 for(const k of list){
  const b=document.createElement('button'),img=new Image()
  b.type='button';b.dataset.key=k;b.dataset.rank=inventory.item(k).rank;b.setAttribute('aria-label',label86(k,inventory.plus(k)))
  img.src=icons[k];img.alt='';b.append(img)
  const n=inventory.plus(k),amount=inventory.count(k)
  if(n||amount>1){const badge=document.createElement('b');badge.textContent=n?'+'+n:amount;b.append(badge)}
  b.onclick=()=>pick87(k);slots.append(b)
 }
 while(slots.children.length<9)slots.append(document.createElement('i'))
 pick87(list.includes(picked)?picked:list.includes('crystal')?'crystal':list[0]||'')
 hint.textContent=shopLink?.state!=='on'?'เข้าสู่ระบบเพื่อประกาศขาย':pending?'กำลังส่ง…':'ประกาศได้ทุก 1 นาที • ไม่มีการหักของหรือเงิน'
}
function mode86(on,sale=null){
 talk86.classList.toggle('saleMode',on);title86.textContent=on?'ประกาศขายของ':'แชตในเกม';switch86.textContent=on?'แชต':'โทรโข่ง'
 if(!on){say.focus();return}
 say.blur();gold.blur();post.hidden=!!sale;detail.hidden=!sale||sale===true;recent.hidden=sale!==true
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(!!sale))))
 if(sale===true){hint.textContent='แสดง 10 ประกาศล่าสุดที่ได้รับระหว่างเล่น'}
 else if(sale){
  fill87(detail,{...sale,sub:'ผู้ขาย  '+sale.name})
  detail.querySelector('b').textContent='★  '+sale.price
  detail.querySelector('p').textContent=inventory.item(sale.k)?.text||''
  hint.textContent='ตรวจสอบของและราคาก่อนตกลงซื้อขาย'
 }else populate86()
 panel.scrollTop=0;fit()
}
tabs[0].onclick=()=>mode86(true);tabs[1].onclick=()=>mode86(true,true)
gold.oninput=()=>{const digits=gold.value.replace(/\D/g,'').slice(0,9);gold.value=digits?Number(digits).toLocaleString('en-US'):''}
const banner=document.createElement('aside');banner.id='sale86';banner.hidden=true;banner.setAttribute('role','status')
banner.innerHTML=`<svg viewBox="0 0 1200 270" aria-hidden="true"><defs><clipPath id="edge86"><path d="M76 98Q87 0 189 37Q225 40 227 68L251 55L265 58L273 33L285 38L278 61L294 47L302 55L293 65Q338 41 375 69L402 69L410 48L418 60Q427 26 484 32L524 32Q565 15 582 25L602 6L625 25Q654 17 683 32H748Q773 35 783 62L795 48L801 69H913Q934 53 962 60Q991 45 1019 54Q1068 36 1086 88Q1113 118 1104 163L1127 157L1117 192L1141 211L1111 217L1102 239L1075 243L1046 235L1019 240H137Q55 231 65 136Q40 122 62 102Z"/></clipPath></defs><image href="sale86.webp" x="-300" y="0" width="1774" height="887" clip-path="url(#edge86)"/></svg><img alt=""><div class="ink"><div><b></b>ประกาศขาย</div><div><strong></strong><span></span></div></div><button type="button" id="inspect86" aria-label="ดูไอเทม"></button>`
document.body.append(banner)
const keys86=['iron','crystal','coat','santa','star','crown','ore','red','blue']
const label86=(k,l)=>(inventory.item(k)?.name||({coat:'ชุดนักเดินทาง',ore:typeof PHONE!=='undefined'&&PHONE?'หินลาวา':'แร่ดาวตก',red:'ยาแดง',blue:'ยาน้ำเงิน'})[k]||k)+(l?' +'+l:'')
switch86.onclick=()=>mode86(!talk86.classList.contains('saleMode'))
detail.querySelector('button').onclick=()=>mode86(true)
function inspect86(s){if(!s||!playing())return;banner.hidden=true;open();mode86(true,s)}
el('inspect86').onclick=()=>inspect86(chosen)
let hide86
function finish86(t){clearTimeout(pending);pending=0;submit.disabled=false;hint.textContent=t}
function receive86(pid,name,k,l,price){
 if(!keys86.includes(k)||!playing()||document.hidden)return
 const s={name,k,item:label86(k,l),icon:icons[k]||icons.coin,price:price.toLocaleString('en-US')+' Zeny'}
 if(pid===shopLink.pid){finish86('ส่งประกาศแล้ว');gold.value='';if(talk86.classList.contains('saleMode')&&!panel.hidden&&!post.hidden)close()}
 sales.unshift(s);sales.length=Math.min(sales.length,10)
 el('recent86').replaceChildren(...sales.map(v=>{const b=document.createElement('button');b.type='button';const img=new Image(),t=document.createElement('span'),n=document.createElement('b');img.src=v.icon;img.alt='';t.textContent=v.item+' · '+v.name;n.textContent=v.price;b.append(img,t,n);b.onclick=()=>mode86(true,v);return b}))
 chosen=s;banner.querySelector('b').textContent=name;banner.querySelector('strong').textContent=s.item;banner.querySelector('span').textContent=s.price;banner.querySelector('img').src=s.icon
 banner.hidden=false;clearTimeout(hide86);hide86=setTimeout(()=>banner.hidden=true,6200)
 const st=banner.querySelector('strong');st.style.fontSize='';for(let i=2.8;i>1.95&&st.scrollWidth>st.clientWidth;i-=.1)st.style.fontSize=i+'cqw'
}
post.onsubmit=e=>{
 e.preventDefault();if(pending||composing)return
 const k=picked,q=gold.value.replaceAll(',','')
 if(!/^[1-9][0-9]{0,8}$/.test(q)){hint.textContent='ใส่ราคา 1 ถึง 999,999,999 Zeny';return}
 if(!k||!inventory?.item(k)||inventory.count(k)<1){populate86();hint.textContent='ไม่พบของชิ้นนี้ในกระเป๋า';return}
 if(!shopLink?.say('market86',k,inventory.plus(k),Number(q))){hint.textContent='เซิร์ฟเวอร์ยังไม่เชื่อมต่อ';return}
 submit.disabled=true;hint.textContent='กำลังส่ง…';pending=setTimeout(()=>finish86('ยังไม่ได้รับการยืนยันจากเซิร์ฟเวอร์'),9000)
}
window.realmChat.market=(link,bag,pictures)=>{
 shopLink=link;inventory=bag;icons=pictures
 link.listen('market86',receive86)
 link.listen('marketWait86',n=>finish86(n?'รออีก '+n+' วินาที แล้วลองใหม่':'ประกาศไม่สำเร็จ กรุณาตรวจสอบไอเทม'))
 link.listen('state',state=>{if(state!=='on'){banner.hidden=true;finish86('กำลังเชื่อมต่อ…')}if(!panel.hidden&&!post.hidden)populate86()})
}

})()