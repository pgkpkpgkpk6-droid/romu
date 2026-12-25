/* The traveller's bag, and the little cards that tell what was picked up.
   A design of its own: night glass, a star dial under the hero, slots on an orbit around him, gold only for what can be done.
   window.makeBag(api) -> {isOpen,open,close,frame,add,got,read}. The bag is saved under 'nine.bag', one for each account. */
window.makeBag=function(api){
const RANK={common:['ทั่วไป','#a9c0de'],good:['ดี','#74e0a6'],rare:['หายาก','#62beff'],epic:['พิเศษ','#c894ff'],legend:['ตำนาน','#ffc557']}
const ITEM={
 star:{name:'ดาวพลัง',rank:'rare',type:'use',text:'กดใช้แล้วพลังโจมตีเพิ่ม 50% นาน 20 วินาที ใช้ซ้ำได้ เวลาจะบวกต่อกัน'},
 crown:{name:'มงกุฎราชา',rank:'legend',type:'use',text:'ของจากราชาสไลม์ กดใช้แล้วเลือดเต็มทันที'},
 iron:{name:'ดาบเหล็กเก่า',rank:'common',type:'wear',slot:'weapon',text:'เหล็กขึ้นสนิมแต่ยังคม ด้ามพันหนังจับถนัดมือ พลังโจมตีเท่ากันทุกเล่ม'},
 crystal:{name:'ดาบคริสตัล',rank:'epic',type:'wear',slot:'weapon',text:'ใบดาบคริสตัลสีฟ้าประดับทอง พลังโจมตีเท่ากันทุกเล่ม'},
 santa:{name:'หมวกซานต้า',rank:'good',type:'wear',slot:'head',text:'หมวกแดงปุยขาว ใส่แล้วอุ่นไปทั้งทุ่ง'}}
// refined things are a matter of the phone; elsewhere they are only kept
const PH=typeof PHONE!=='undefined'&&PHONE&&!!window.FORGEKIT
if(PH){ITEM.ore={name:'แร่ดาวตก',rank:'rare',type:'mat',text:'เศษดาวที่ร่วงลงทุ่ง สไลม์ชอบกลืนเข้าไป เอาไปให้ลุงบรูโน่ที่โรงตีเหล็กในหมู่บ้านตีบวกของ'};ITEM.coat={name:'ชุดนักเดินทาง',rank:'common',type:'wear',slot:'body',text:'เสื้อคลุมสีกรมท่าขลิบทอง ทนทั้งแดดทั้งฝน'};if(window.makePotions){ITEM.red={name:'ยาแดง',rank:'common',type:'use',flask:true,text:'ดื่มแล้วเลือดเพิ่ม 40% ทันที'};ITEM.blue={name:'ยาน้ำเงิน',rank:'good',type:'use',flask:true,text:'ดื่มแล้วสกิลทั้ง 4 ท่าพร้อมใช้ทันที'}}ITEM.iron.text='เหล็กขึ้นสนิมแต่ยังคม ด้ามพันหนังจับถนัดมือ';ITEM.crystal.text='ใบดาบคริสตัลสีฟ้าประดับทอง'}
const LOOK={coin:['เหรียญทอง','#ffd76a'],gem:['คริสตัล EXP','#7fd4ff']}
const ORDER=PH?[...(window.makePotions?['red','blue']:[]),'star','crown','ore','iron','crystal','coat','santa']:['star','crown','iron','crystal','santa'],CELLS=20,TOP=10
const P={ // line drawings, 24 x 24
 bag:'<path d="M8.300 6.400V5.200A3.700 3.700 0 0 1 12 1.500a3.700 3.700 0 0 1 3.700 3.700v1.200M6.600 6.400h10.800a2.600 2.600 0 0 1 2.600 2.600v9.700a2.800 2.800 0 0 1-2.800 2.800H6.800A2.800 2.800 0 0 1 4 18.700V9a2.600 2.600 0 0 1 2.600-2.600zM4 12.300h16M9.600 10.800h4.800v3.600H9.600z"/>',
 all:'<path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/>',
 use:'<path d="M9.500 2.500h5M10.300 2.500v5.700l-4.900 8.600A3 3 0 0 0 8 21.300h8a3 3 0 0 0 2.600-4.500l-4.900-8.600V2.500M7.600 14.500h8.800"/>',
 weapon:'<path d="M20.500 3.500 9.800 14.200M20.500 3.500l-4.800.9-8.200 8.200 3.900 3.900 8.200-8.200zM5.300 10.800l7.900 7.900M8 16l-4.500 4.500"/>',
 head:'<path d="M3.500 17.500h17M5.500 17.500c0-7 2.700-12 8-12.500 3 0 5 1.800 5 4M18.500 9a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400zM5 20.500h14"/>',
 body:'<path d="M8.500 3 3.500 6l1.700 4.500 2.300-.8V21h9V9.700l2.300.8L20.500 6l-5-3a3.600 3.600 0 0 1-7 0z"/>',
 hand:'<path d="M7 21v-4.500L4.300 12a1.500 1.500 0 0 1 2.500-1.600L8.500 12.500V5a1.500 1.500 0 0 1 3 0V4a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V15l-1 3v3z"/>',
 foot:'<path d="M8 3h6v8.500l5 2.700a3 3 0 0 1 1.500 2.600V19H8zM8 19H4.500M8 7h6M4.500 21.500h16"/>',
 ring:'<path d="M12 9.500a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM12 9.500 8.700 5.700 10.300 2.500h3.400l1.600 3.200z"/>',
 shut:'<path d="m5.500 5.500 13 13M18.500 5.500l-13 13"/>',turn:'<path d="M4 12c0-2.500 3.600-4.500 8-4.500s8 2 8 4.500-3.600 4.500-8 4.500M12 13.700 9.200 16.500 12 19.300"/>'}
const svg=(k,w=1.7)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg>`
const SLOT=[['head','หมวก',17,16],['weapon','อาวุธ',10.500,45],['ring','แหวน',17,74],['body','ชุด',83,16],['hand','ถุงมือ',89.500,45],['foot','รองเท้า',83,74]]
const nine=(R,r)=>Array.from({length:18},(_,i)=>{const a=i*Math.PI/9-Math.PI/2,q=i%2?r:R;return (q*Math.cos(a)).toFixed(1)+' '+(q*Math.sin(a)).toFixed(1)}).join('L')
const dial=`<svg class="dial" aria-hidden="true" viewBox="-110 -110 220 220"><g fill="none" stroke="#bfeeff"><circle r="104" stroke-width="1" opacity=".55"/><circle r="97" stroke-width="5" stroke-dasharray="1.200 9" opacity=".5"/><circle r="72" stroke-width="1.200" opacity=".8"/><path d="M${nine(92,50)}Z" stroke-width="1.300" opacity=".75"/><path d="M${nine(60,30)}Z" stroke="#ffe3a0" stroke-width="1.200" opacity=".8"/></g><g fill="#ffe3a0">${Array.from({length:9},(_,i)=>{const a=i*Math.PI/4.5-Math.PI/2;return `<circle cx="${(104*Math.cos(a)).toFixed(1)}" cy="${(104*Math.sin(a)).toFixed(1)}" r="3.200"/>`}).join('')}</g></svg>`
const sky=`<svg class="sky" aria-hidden="true" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice"><g stroke="#9fdcff" stroke-width=".8" opacity=".34" fill="none"><path d="M18 62 62 28 108 58 86 104 30 118ZM342 70 296 34 262 66 300 112 348 128M108 58 150 24M262 66 214 30"/></g><g fill="#e9f8ff">${[[18,62,1.6],[62,28,2.4],[108,58,1.6],[86,104,1.4],[30,118,1.8],[342,70,1.8],[296,34,2.2],[262,66,1.4],[300,112,1.6],[348,128,1.4],[150,24,1.8],[214,30,1.4],[182,14,1],[44,190,1],[322,196,1.2],[128,140,.8],[238,150,.8],[12,240,1],[350,250,1]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></svg>`
const css=`
#bagButton{position:fixed;z-index:8;top:calc(max(4%,env(safe-area-inset-top)) + 56px);right:var(--edge,15px);left:auto;bottom:auto;width:46px;height:46px;aspect-ratio:1;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid #ffe3a0;background:radial-gradient(circle at 50% 18%,#3f78b8d9,#0c2541e6 68%);color:#ffe9bd;box-shadow:0 2px 9px #06142970,inset 0 0 0 3px #07182e66;touch-action:manipulation;cursor:pointer}
#bagButton svg{width:25px;height:25px}#bagButton:after{content:"";position:absolute;inset:-5px}#bagButton:active{filter:brightness(1.3)}#bagButton.hop{animation:bagHop .45s cubic-bezier(.3,1.6,.5,1)}@keyframes bagHop{35%{transform:scale(1.24) rotate(-9deg)}}
#bagButton b{position:absolute;right:-4px;top:-4px;min-width:19px;height:19px;padding:0 5px;border-radius:10px;background:#f2495c;color:#fff;font:600 12px/19px NineUI,system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #0c2541}#bagButton b[hidden]{display:none}
body.vista #bagButton{display:none}
#bagWin{position:fixed;inset:0;z-index:38;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));font:400 14px/1.45 NineUI,system-ui,sans-serif;color:#eaf4ff;overflow:hidden}#bagWin[hidden]{display:none}
#bagWin *{box-sizing:border-box}#bagWin button{position:static;aspect-ratio:auto;width:auto;margin:0;padding:0;font:inherit;color:inherit;background:none;border:0;border-radius:0;box-shadow:none;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}
#bagWin .still{position:absolute;inset:-14px;width:calc(100% + 28px);height:calc(100% + 28px);filter:blur(7px) saturate(1.1) brightness(.72)}
.bagCard{position:relative;outline:none;display:grid;grid-template:auto auto auto minmax(0,1fr) auto/minmax(0,1fr);width:min(430px,100%);height:min(780px,100%);border-radius:30px;background:linear-gradient(168deg,#234f93f2,#132d66f5 34%,#0b1b47f8 78%);box-shadow:inset 0 0 0 1px #a9dcff4d,inset 0 1px 0 #f0faff99,0 26px 60px #020820b8;animation:bagIn .36s cubic-bezier(.2,1.1,.4,1) both}@keyframes bagIn{0%{opacity:0;transform:translateY(26px) scale(.97)}}
/* the crest: one gold line with a nine-pointed star */
.bagCard:before{content:"";position:absolute;left:16%;right:16%;top:-1px;height:2px;border-radius:2px;background:linear-gradient(90deg,#ffe3a000,#ffe3a0 34%,#fff6dd 50%,#ffe3a0 66%,#ffe3a000)}.crest{position:absolute;left:50%;top:-11px;width:22px;height:22px;margin-left:-11px;filter:drop-shadow(0 1px 3px #02082080)}
.bagTop{display:flex;align-items:center;gap:9px;padding:9px 6px 5px 18px}.bagTop h2{margin:0;font:600 20px/1.2 NineUI,system-ui,sans-serif;color:#fff}.bagTop>small{font-size:13px;color:#a9c8ee;margin-right:auto}
.purse{display:flex;align-items:center;gap:5px;height:28px;padding:0 11px 0 4px;border-radius:14px;background:#081538a6;font-weight:600;color:#ffe7ad}.purse img{width:22px;height:22px}
#bagWin .bagShut{width:46px;height:46px;display:grid;place-items:center;border-radius:50%;color:#d6e9ff}.bagShut svg{width:21px;height:21px}
.stage{position:relative;height:clamp(188px,37vh,322px);margin:0 12px;border-radius:22px;overflow:hidden;background:radial-gradient(ellipse 58% 56% at 50% 60%,#8fe4ff5c,#4aa2f02e 52%,transparent 74%),linear-gradient(#1a3f86,#2a69b8 72%,#3f8bd0);box-shadow:inset 0 0 0 1px #bfe6ff33,inset 0 -26px 40px #0b1f5259}
.stage .sky{position:absolute;inset:0;width:100%;height:100%}.dialBox{position:absolute;left:50%;top:85%;width:min(66%,240px);aspect-ratio:1;transform:translate(-50%,-50%) perspective(460px) rotateX(74deg)}.dial{display:block;width:100%;height:100%;animation:dialTurn 60s linear infinite;filter:drop-shadow(0 0 5px #9fe6ff)}@keyframes dialTurn{to{transform:rotate(360deg)}}
.stage.lit .dialBox{animation:dialLit .7s ease-out}@keyframes dialLit{30%{filter:brightness(2.4)}}
.stage canvas{position:absolute;left:50%;top:0;height:100%;width:64%;transform:translateX(-50%);touch-action:none;cursor:grab}
#bagWin .worn{position:absolute;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;display:grid;place-items:center;color:#cfe6ff;background:radial-gradient(circle at 50% 30%,#2b5ea6cc,#0c2152d9);box-shadow:inset 0 0 0 1.500px #a9d8ff8c,0 3px 9px #06123566}.worn svg{width:25px;height:25px;opacity:.62}.worn img{width:47px;height:47px}
#bagWin .worn.full{box-shadow:inset 0 0 0 2px var(--hue),0 0 12px rgb(var(--h)/45%),0 3px 9px #06123566}#bagWin .worn[aria-pressed=true]{outline:2px solid #ffe3a0;outline-offset:2px}
.who{position:absolute;left:0;right:0;bottom:7px;display:flex;justify-content:center;gap:6px;pointer-events:none}.who span{white-space:nowrap;padding:2px 10px;border-radius:12px;background:#0a1a47bf;font-size:12.500px;line-height:1.500;color:#dcecff}.who .hot{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);background:#7a3410e6;color:#ffe0b8}
.kinds{display:flex;gap:7px;padding:11px 14px 6px}#bagWin .kinds button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:40px;border-radius:20px;background:#0a1a479e;color:#b5cff2;font-size:14px}.kinds svg{width:18px;height:18px}#bagWin .kinds button[aria-checked=true]{background:#dff1ff;color:#123168;font-weight:600}
.cells{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;align-content:start;padding:5px 14px 12px;overflow:hidden auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none}.cells::-webkit-scrollbar{display:none}#bagWin .cells,#bagWin .cells *{touch-action:pan-y}
#bagWin .cell{position:relative;aspect-ratio:1;border-radius:16px;background:#0918419c;box-shadow:inset 0 0 0 1px #8dbdf02e}
#bagWin button.cell{display:grid;place-items:center;background:linear-gradient(transparent 38%,rgb(var(--h)/52%)),#122b60;box-shadow:inset 0 0 0 1.500px rgb(var(--h)/70%);animation:cellIn .3s cubic-bezier(.3,1.3,.5,1) both;animation-delay:calc(var(--i)*28ms)}@keyframes cellIn{0%{opacity:0;transform:scale(.7)}}
.cell img{width:86%;height:86%;pointer-events:none}.cell b{position:absolute;right:6px;bottom:2px;font-weight:600;font-size:14px;color:#fff;text-shadow:0 1px 2px #041034,0 0 4px #041034}.cell i{position:absolute;left:5px;top:5px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#dff1ff;color:#123168}.cell i svg{width:14px;height:14px}.cell u{position:absolute;right:5px;top:5px;width:10px;height:10px;border-radius:50%;background:#f2495c;box-shadow:0 0 0 2px #122b60}
#bagWin button.cell[aria-pressed=true]{outline:2.500px solid #ffe3a0;outline-offset:1.500px}
.tell{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 12px;align-items:center;margin:0 12px 12px;padding:11px 13px 12px;min-height:143px;border-radius:20px;background:linear-gradient(100deg,rgb(var(--h)/30%),transparent 58%),#12295c;box-shadow:inset 0 0 0 1px #a9d8ff33}
.tell>img,.tell>.none{width:62px;height:62px;grid-row:span 2;align-self:start}.tell>.none{display:grid;place-items:center;border-radius:50%;background:#0a1a479e;color:#b5cff2}.none svg{width:32px;height:32px}
.tell>.none~p{align-self:start}.tell h3{margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:600 17px/1.25 NineUI,system-ui,sans-serif;color:#fff}.tell h3 span{padding:1px 9px;border-radius:10px;font-size:12px;line-height:1.500;color:#0a1a47;background:var(--hue)}.tell p{margin:0;font-size:13.500px;line-height:1.400;color:#cfe2fb;min-height:2.800em}
#bagWin .doit{grid-column:1/-1;margin-top:8px;min-height:46px;border-radius:23px;font-weight:600;font-size:16px;color:#3a2404;background:linear-gradient(#fff0c4,#ffcf6b);box-shadow:inset 0 1px 0 #fffbe9,0 4px 12px #0410347a}#bagWin .doit:active{transform:scale(.98);filter:brightness(1.08)}#bagWin .doit.off{color:#dcecff;background:#2a5597;box-shadow:inset 0 0 0 1px #a9d8ff66}#bagWin .doit[disabled]{color:#93afd6;background:#0a1a479e;box-shadow:none;cursor:default}
#bagWin button:focus-visible,#bagButton:focus-visible{outline:2.500px solid #ffe3a0;outline-offset:2px}
@media(max-height:620px) and (orientation:portrait){.bagTop{padding-top:5px}.stage{height:33vh}.kinds{padding:8px 14px 7px}.tell{padding:8px 12px 9px;margin-bottom:9px;min-height:128px}#bagWin .worn{width:44px;height:44px}.worn img{width:38px;height:38px}.worn svg{width:21px;height:21px}.tell>img,.tell>.none{width:50px;height:50px}}
@media(orientation:landscape) and (max-height:560px){.bagCard{width:min(860px,100%);height:min(420px,100%);grid-template:auto auto minmax(0,1fr)/minmax(0,.92fr) minmax(0,1.12fr) minmax(0,.86fr)}.bagTop{grid-column:1/-1;padding:4px 4px 2px 18px}#bagWin .bagShut{height:44px}.stage{grid-row:2/4;height:auto;margin:0 0 12px 12px}.kinds{grid-column:2;padding:0 12px 8px}#bagWin .kinds button{min-height:38px;font-size:13px;gap:4px}.cells{grid-column:2;grid-row:3;gap:7px;padding:5px 12px 12px}.tell{grid-column:3;grid-row:2/4;margin:0 12px 12px 0;min-height:0;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto 1fr;justify-items:center;text-align:center;gap:6px;background:linear-gradient(rgb(var(--h)/34%),transparent 62%),#12295c}.tell>img,.tell>.none{width:78px;height:78px;grid-row:auto;align-self:center}.tell h3{justify-content:center}#bagWin .doit{width:100%;margin-top:0;align-self:end}#bagWin .worn{width:48px;height:48px}.worn img{width:41px;height:41px}}
/* what was picked up: soft cards that slide in on the left */
#gotList{position:fixed;z-index:5;left:max(4vw,env(safe-area-inset-left));top:calc(max(5%,env(safe-area-inset-top)) + 168px);display:flex;flex-direction:column;gap:6px;pointer-events:none}
.gotCard{position:relative;display:flex;align-items:center;gap:9px;width:max-content;min-width:158px;height:44px;padding:0 26px 0 3px;border-radius:22px 6px 6px 22px;background:linear-gradient(90deg,#0f2658eb 62%,#0f265800);color:#fff;font:600 14.500px/1.200 NineUI,system-ui,sans-serif;text-shadow:0 1px 3px #03103080;animation:gotIn .34s cubic-bezier(.2,1.2,.4,1) both;transition:opacity .35s,transform .35s,margin .35s}@keyframes gotIn{0%{opacity:0;transform:translateX(-34px)}}
.gotCard.bye{opacity:0;transform:translateX(-22px)}.gotCard .ball{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,rgb(var(--h)/52%),transparent),#0f265c;box-shadow:inset 0 0 0 1.500px var(--hue)}.gotCard img{width:33px;height:33px}
.gotCard small{display:block;font-weight:400;font-size:12.500px;color:var(--hue);filter:brightness(1.15)}.gotCard em{font-style:normal;font-size:17px;margin-left:auto;padding-left:6px;color:var(--hue)}.gotCard em.up{animation:gotUp .28s ease-out}@keyframes gotUp{40%{transform:scale(1.32)}}
.gotCard.big{height:52px;min-width:196px;border-radius:26px 8px 8px 26px;overflow:hidden}.gotCard.big .ball{width:46px;height:46px}.gotCard.big img{width:41px;height:41px}.gotCard.big:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,#ffffff66 50%,transparent 62%);transform:translateX(-100%);animation:gotShine .9s .22s ease-out both}@keyframes gotShine{to{transform:translateX(100%)}}
body.vista #gotList{display:none}
html body #power{left:max(4vw,env(safe-area-inset-left));top:calc(max(5%,env(safe-area-inset-top)) + 135px)}
@media(max-height:480px){#gotList{left:calc(max(4vw,env(safe-area-inset-left)) + 142px);top:calc(max(5%,env(safe-area-inset-top)) + 40px)}.gotCard{height:38px}.gotCard .ball{width:32px;height:32px}.gotCard img{width:28px;height:28px}}
#bagWin b.plus{position:absolute;right:3px;bottom:2px;min-width:24px;padding:0 5px;height:18px;border-radius:9px;border:2px solid #2a1220;background:linear-gradient(#ffcf70,#e98a1c);color:#fff;font:700 12px/14px NineUI,system-ui,sans-serif;text-align:center;text-shadow:0 1px 0 #7c3a08,0 0 2px #7c3a08}#bagWin b.plus.t2{background:linear-gradient(#7cc8ff,#1f63d8);text-shadow:0 1px 0 #0a2a78,0 0 2px #0a2a78}#bagWin b.plus.t3{background:linear-gradient(#ffb0f4,#8a35d8);text-shadow:0 1px 0 #4a1290,0 0 2px #4a1290}#bagWin .worn b.plus{right:-3px;bottom:-3px}#bagWin .gain{white-space:nowrap;font-weight:700}
@media(prefers-reduced-motion:reduce){.bagCard,#bagWin button.cell,.gotCard,.dial,.gotCard.big:after{animation:none}}`
document.head.append(Object.assign(document.createElement('style'),{textContent:css}))
const tint=(e,c)=>{e.style.setProperty('--hue',c);e.style.setProperty('--h',[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(' '))}
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
/* ---- what is in it ---- */
const KEY='nine.bag';let have={},weapon='iron',fresh=new Set(),plus={},heat={},marks=[]
function read(){have={};weapon='iron';fresh=new Set();plus={};heat={};marks=[];try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&typeof d==='object'){for(const k of ['iron','crystal','coat','santa']){const r=d.r?.[k],h=d.h?.[k];if(Number.isSafeInteger(r)&&r>0)plus[k]=Math.min(TOP,r);if(Number.isSafeInteger(h)&&h>0)heat[k]=Math.min(80,h)}if(Array.isArray(d.m))marks=d.m.filter(k=>typeof k==='string').slice(0,20);for(const k of ['star','crown','ore','red','blue'])if(Number.isSafeInteger(d.n?.[k])&&d.n[k]>0)have[k]=Math.min(999,d.n[k]);if(ITEM[d.w]?.slot==='weapon')weapon=d.w;for(const k of Array.isArray(d.f)?d.f:[])if(have[k]&&(ITEM[k]||k==='red'||k==='blue'))fresh.add(k)}}catch{}
 api.wield(weapon);badge();if(open)paint()}
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:1,n:have,w:weapon,f:[...fresh],...(Object.keys(plus).length?{r:plus}:{}),...(Object.keys(heat).length?{h:heat}:{}),...(marks.length?{m:marks}:{})}))}catch{}}
const count=k=>ITEM[k].type==='wear'?1:have[k]||0,wearing=k=>ITEM[k].slot==='weapon'?weapon===k:k==='coat'||k==='santa'&&api.hat.on(),plusOf=k=>plus[k]?' +'+plus[k]:''
const list=()=>ORDER.filter(k=>count(k)>0&&(kind==='all'||(ITEM[k].type==='mat'?'use':ITEM[k].type)===kind))
/* ---- the button on the screen ---- */
const button=el('button',{id:'bagButton',type:'button',innerHTML:svg('bag',1.8)+'<b hidden></b>'});button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false')
const dot=button.lastChild
function badge(){const n=[...fresh].reduce((a,k)=>a+(have[k]&&ITEM[k]?1:0),0);dot.hidden=!n;dot.textContent=n;button.setAttribute('aria-label','กระเป๋า'+(n?' มีของใหม่ '+n+' อย่าง':''))}
/* ---- the window ---- */
const win=el('div',{id:'bagWin',hidden:true});let open=false,kind='all',pick=null,spin=.42,drag=null
win.innerHTML=`<canvas class="still" aria-hidden="true"></canvas><div class="bagCard" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="bagTitle"><svg class="crest" aria-hidden="true" viewBox="-12 -12 24 24"><path d="M${nine(11,5.600)}Z" fill="#fff3cf" stroke="#d99b35" stroke-width="1"/><circle r="2.600" fill="#58b8ff"/></svg>
<div class="bagTop"><h2 id="bagTitle">กระเป๋า</h2><small></small><span class="purse"><img alt="เหรียญทอง"><span></span></span><button type="button" class="bagShut" aria-label="ปิดกระเป๋า">${svg('shut',2.2)}</button></div>
<div class="stage">${sky}<div class="dialBox">${dial}</div><canvas aria-label="ตัวละคร ลากเพื่อหมุนดู"></canvas><div class="who"></div></div>
<div class="kinds" role="radiogroup" aria-label="ชนิดของ"></div><div class="cells"></div><div class="tell" aria-live="polite"></div></div>`
document.body.append(button,win)
const gotList=el('div',{id:'gotList'});gotList.setAttribute('role','status');document.body.append(gotList)
const $=q=>win.querySelector(q),stage=$('.stage'),view=$('.stage canvas'),still=$('.still'),cells=$('.cells'),tell=$('.tell'),who=$('.who'),kinds=$('.kinds')
for(const [k,t,i] of [['all','ทั้งหมด','all'],['use','ของใช้','use'],['wear','สวมใส่','weapon']]){const b=el('button',{type:'button',innerHTML:svg(i)+t});b.setAttribute('role','radio');b.dataset.k=k;b.onclick=()=>{kind=k;const l=list();if(!l.includes(pick))pick=l[0]||null;paint(true)};kinds.append(b)}
kinds.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const L=[...kinds.children],n=L[(L.indexOf(document.activeElement)+d+L.length)%L.length];n.click();n.focus()}
for(const [k,t,x,y] of SLOT){const b=el('button',{type:'button',className:'worn'});b.dataset.s=k;b.style.left=x+'%';b.style.top=y+'%';b.onclick=()=>{const it=ORDER.find(i=>ITEM[i].slot===k&&wearing(i));pick=it||'slot:'+k;if(it&&!list().includes(it))kind='all';paint()};stage.append(b)}
function paint(fly=false){
 const L=list(),all=ORDER.filter(k=>count(k)>0).length
 $('.bagTop>small').textContent=all+' / '+CELLS;$('.purse img').src=api.icon('coin');$('.purse span').textContent=api.coins().toLocaleString('en-US')
 for(const b of kinds.children){const on=b.dataset.k===kind;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1}
 for(const b of win.querySelectorAll('.worn')){const s=b.dataset.s,[,t]=SLOT.find(q=>q[0]===s),it=ORDER.find(i=>ITEM[i].slot===s&&wearing(i));b.className='worn'+(it?' full':'');tint(b,it?RANK[ITEM[it].rank][1]:'#a9c0de');b.innerHTML=it?`<img alt="" src="${api.icon(it)}">`+(plus[it]?`<b class="plus t${plus[it]>=10?3:plus[it]>=7?2:1}">+${plus[it]}</b>`:''):svg(s);b.setAttribute('aria-label',t+' '+(it?ITEM[it].name:'ว่าง'));b.setAttribute('aria-pressed',pick===it&&!!it||pick==='slot:'+s)}
 const at=document.activeElement?.dataset?.id;cells.textContent=''
 L.forEach((k,i)=>{const t=ITEM[k],b=el('button',{type:'button',className:'cell'}),n=count(k);b.dataset.id=k;b.dataset.r=t.rank;tint(b,RANK[t.rank][1]);b.style.setProperty('--i',i);if(!fly)b.style.animation='none';b.innerHTML=`<img alt="" src="${api.icon(k)}">`+(t.type!=='wear'?`<b>${n}</b>`:plus[k]?`<b class="plus t${plus[k]>=10?3:plus[k]>=7?2:1}">+${plus[k]}</b>`:'')+(wearing(k)?`<i>${svg(t.slot,2.200)}</i>`:'')+(fresh.has(k)?'<u></u>':'');b.setAttribute('aria-pressed',pick===k);b.setAttribute('aria-label',t.name+plusOf(k)+(t.type!=='wear'?' '+n+' ชิ้น':wearing(k)?' ใส่อยู่':''));b.onclick=()=>{pick=k;if(fresh.delete(k)){save();badge()}paint()};cells.append(b);if(at===k)b.focus({preventScroll:true})})
 for(let i=L.length;i<CELLS;i++)cells.append(el('div',{className:'cell'}))
 card();status()}
function card(){
 const t=ITEM[pick];{const q=t?RANK[t.rank][1]:'#a9c0de';tell.style.setProperty('--hue',q);tell.style.setProperty('--t',[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)).join(' '))}
 if(!t){const s=SLOT.find(q=>'slot:'+q[0]===pick);tell.innerHTML=`<div class="none">${svg(s?s[0]:'bag')}</div><h3>${s?'ช่อง'+s[1]:'ยังไม่มีของ'}</h3><p>${s?'ยังไม่มีของสำหรับช่องนี้':'ปราบสไลม์แล้วเดินชนของที่ตกพื้น ของจะเข้ากระเป๋าเอง'}</p>`;return}
 const on=t.type==='wear'&&wearing(pick),full=pick==='crown'&&api.hp().now>=api.hp().max,only=on&&(t.slot==='weapon'||t.slot==='body'),gain=api.gain&&t.type==='wear'?api.gain(pick):''
 tell.innerHTML=`<img alt="" src="${api.icon(pick)}"><h3>${t.name}${plusOf(pick)}<span>${RANK[t.rank][0]}</span></h3><p>${t.text}${gain?' <b class="gain">'+gain+'</b>':''}</p><button type="button" class="doit${on?' off':''}"${full||only?' disabled':''}>${t.type==='mat'?'ไปหาช่างตีเหล็ก':t.type==='use'?full?'เลือดเต็มอยู่แล้ว':'ใช้ 1 ชิ้น':only?t.slot==='body'?'ใส่อยู่':'ถืออยู่':on?'ถอดออก':'สวมใส่'}</button>`
 if(t.flask&&api.flask){const F=api.flask(),w=Math.ceil(F.left(pick)),no=F.why(pick),d=tell.querySelector('.doit');d.textContent=w>0?`รออีก ${w} วิ`:no||'ดื่ม 1 ขวด';d.disabled=w>0||!!no}
 tell.querySelector('.doit').onclick=act}
function act(){const k=pick,t=ITEM[k];if(!t)return
 if(t.type==='mat'){hide();api.smith&&api.smith();return}
 if(t.flask){if(!api.flask||!api.flask().drink(k))return}
 else if(t.type==='use'){if(!have[k])return;have[k]--;if(!have[k])delete have[k];fresh.delete(k);api.use(k);api.used&&api.used()}
 else if(t.slot==='weapon'){weapon=k;api.wield(k);api.chime('wear');api.wore&&api.wore('weapon',true)}else{api.hat.flip();api.chime('wear');api.wore&&api.wore(t.slot,wearing(k))}
 stage.classList.remove('lit');void stage.offsetWidth;stage.classList.add('lit');save();badge();if(!count(k)){const l=list();pick=l[0]||null}paint();const b=tell.querySelector('.doit');if(b&&!b.disabled)b.focus({preventScroll:true})}
let shown=''
function status(){const h=api.hp(),p=Math.ceil(api.power()),L=[api.name()+' Lv.'+api.level(),'เลือด '+Math.ceil(h.now)+'/'+h.max,...(p>0?['พลัง ×1.5 · '+p+' วิ']:[])];if(L.join()===shown)return;shown=L.join();who.style.setProperty('--hp',Math.max(0,Math.min(1,h.now/h.max)).toFixed(3));who.replaceChildren(...L.map((t,i)=>el('span',{textContent:t,className:i>1?'hot':''})))}
// the world as it was, kept as one soft picture behind the window
function behind(){const c=api.world(),w=still.width=Math.max(2,Math.round(c.width/3)),h=still.height=Math.max(2,Math.round(c.height/3));still.getContext('2d').drawImage(c,0,0,w,h)}
function show(){if(open||api.busy())return;open=true;api.opened();const l=ORDER.filter(k=>count(k)>0);kind='all';pick=l.find(k=>fresh.has(k))||l[0]||null;spin=.42;api.shown&&api.shown();behind();win.hidden=false;cells.scrollTop=0;button.setAttribute('aria-expanded','true');if(pick&&fresh.delete(pick)){save();badge()}paint(true);frame(0);$('.bagCard').focus({preventScroll:true});api.chime('open')}
function hide(){if(!open)return;open=false;if(win.contains(document.activeElement))document.activeElement.blur();win.hidden=true;button.setAttribute('aria-expanded','false');api.closed();button.blur()}
let owed=0
function frame(dt){ // he stands on the dial and breathes; thirty pictures a second are enough
 owed+=dt;if(dt&&owed<.031)return;const box=view.getBoundingClientRect();if(box.width<4)return
 if(drag===null&&Math.abs(push)>.01){spin+=push*owed;push*=Math.exp(-3.500*owed)}
 api.hero(view,box.width,box.height,spin,Math.min(.05,owed));owed=0}
let push=0
let press=null
view.addEventListener('pointerdown',e=>{drag=[e.clientX,e.timeStamp];press=[e.clientX,e.clientY,e.timeStamp];push=0;view.setPointerCapture?.(e.pointerId)})
view.addEventListener('pointermove',e=>{if(!drag)return;const d=(e.clientX-drag[0])*.0125,t=Math.max(8,e.timeStamp-drag[1])/1000;spin+=d;push=push*.6+d/t*.4;drag=[e.clientX,e.timeStamp]})
view.addEventListener('pointerup',e=>{const p=press;press=null;if(!p||!api.touch||Math.hypot(e.clientX-p[0],e.clientY-p[1])>9||e.timeStamp-p[2]>420)return;const q=view.getBoundingClientRect(),x=(e.clientX-q.left)/q.width-.5,y=(e.clientY-q.top)/q.height;if(Math.abs(x)*q.width/q.height>.20||y<.13||y>.90)return;push=0;api.touch(y<.335?0:y<.555?1:2,Math.cos(spin)<-.35)})
for(const n of ['pointerup','pointercancel'])view.addEventListener(n,()=>{drag=null;push=Math.max(-6,Math.min(6,push))})
button.addEventListener('pointerdown',e=>e.stopPropagation());button.onclick=show
for(const n of ['pointerdown','touchstart','wheel'])win.addEventListener(n,e=>e.stopPropagation(),{passive:true})
win.onclick=e=>{if(e.target===win||e.target===still)hide()};$('.bagShut').onclick=hide
addEventListener('resize',()=>{if(open)requestAnimationFrame(()=>{if(open){behind();frame(0)}})})
const keys=e=>{e.stopPropagation();if(e.key==='Escape'||e.code==='KeyB'){e.preventDefault();hide()}else if(e.key==='Tab'){const L=[...win.querySelectorAll('button')].filter(b=>b.tabIndex>=0&&!b.disabled),i=L.indexOf(document.activeElement),n=e.shiftKey?i<=0?L.length-1:i-1:i===L.length-1?0:i+1;e.preventDefault();L[n].focus()}}
win.addEventListener('keydown',keys)
window.addEventListener('keydown',e=>{if(open){if(!win.contains(e.target))keys(e)}else if(e.code==='KeyB'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA)$/.test(e.target?.tagName||'')){e.preventDefault();e.stopImmediatePropagation();show()}},true)
/* ---- cards for what was picked up ---- */
const live=new Map()
function got(k,n,note){const t=ITEM[k],hue=t?RANK[t.rank][1]:LOOK[k][1],name=t?t.name:LOOK[k][0];let c=live.get(k)
 if(c&&c.box.isConnected&&!c.box.classList.contains('bye')){c.n+=n;c.num.textContent='+'+c.n.toLocaleString('en-US');c.num.classList.remove('up');void c.num.offsetWidth;c.num.classList.add('up')}
 else{const num=el('em',{textContent:'+'+n.toLocaleString('en-US')}),box=el('div',{className:'gotCard'+(t?' big':'')},el('span',{className:'ball'},el('img',{alt:'',src:api.icon(k)})),el('span',{},name,...(note?[el('small',{textContent:note})]:[])),num);tint(box,hue);gotList.append(box);c={n,num,box};live.set(k,c);while(gotList.children.length>(innerHeight<480?3:4))gotList.firstChild.remove()}
 clearTimeout(c.end);c.end=setTimeout(()=>{c.box.classList.add('bye');setTimeout(()=>c.box.remove(),380)},t?3000:2100)}
function add(k,n=1){if(!ITEM[k])return;have[k]=Math.min(999,(have[k]||0)+n);fresh.add(k);save();badge();got(k,n,'เข้ากระเป๋าแล้ว');button.classList.remove('hop');void button.offsetWidth;button.classList.add('hop')}
read()
const take=(k,n=1)=>{if((have[k]||0)<n)return false;have[k]-=n;if(!have[k]){delete have[k];fresh.delete(k)}save();badge();return true}
// what the smith needs to know, and what he changes. pay() leaves the mark for new things as it is
const keepAll=()=>{save();badge()}
return {get isOpen(){return open},open:show,close:hide,frame,add,take,got,read,get have(){return {...have}},get weapon(){return weapon},paint,
 item:k=>ITEM[k],count,plus:k=>plus[k]||0,heat:k=>heat[k]||0,wears:k=>!!ITEM[k]&&wearing(k),hat:()=>api.hat.on(),marked:k=>marks.includes(k),mark(k){if(!marks.includes(k)){marks.push(k);save()}},pay:(k,n)=>take(k,n),refine(k,n,h){if(n)plus[k]=Math.min(TOP,n);if(h>0)heat[k]=h;else delete heat[k];keepAll()}}}
