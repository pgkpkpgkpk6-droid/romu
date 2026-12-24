/* Which way up the game is drawn. A page cannot turn an iPhone's screen, so the game turns itself:
   the body is laid out as wide as the phone is tall and rotated a quarter, and everything that asks for a size,
   a finger's place or an element's box gets the answer in the game's own directions. While nothing is turned,
   nothing on the page is touched. window.realmTurn -> {want, now, can, set(v)} ; v = 'auto' | 'tall' | 'wide' */
(()=>{
const KEY='nine.turn',KINDS=['auto','tall','wide'],root=document.documentElement
const own=k=>{const d=Object.getOwnPropertyDescriptor(window,k);return d&&d.get?()=>d.get.call(window):()=>root['client'+k.slice(5)]}
const realW=own('innerWidth'),realH=own('innerHeight')
let want='auto',turn=0,W=0,H=0,ready=false
try{const v=localStorage.getItem(KEY);if(KINDS.includes(v))want=v}catch{}
/* ---- answers in the game's directions ---- */
function install(){
 if(ready)return;ready=true
 const size=(k,a,b)=>Object.defineProperty(window,k,{configurable:true,get:()=>turn?b():a(),set(){}})
 size('innerWidth',realW,()=>H);size('innerHeight',realH,()=>W)
 const M=MouseEvent.prototype,cx=Object.getOwnPropertyDescriptor(M,'clientX').get,cy=Object.getOwnPropertyDescriptor(M,'clientY').get
 const X=function(){return turn===0?cx.call(this):turn>0?cy.call(this):H-cy.call(this)},Y=function(){return turn===0?cy.call(this):turn>0?W-cx.call(this):cx.call(this)}
 for(const [k,f] of [['clientX',X],['x',X],['clientY',Y],['y',Y]])Object.defineProperty(M,k,{configurable:true,enumerable:true,get:f})
 const box=Element.prototype.getBoundingClientRect
 Element.prototype.getBoundingClientRect=function(){const b=box.call(this);return turn===0?b:turn>0?new DOMRect(b.top,W-b.right,b.height,b.width):new DOMRect(H-b.bottom,b.left,b.height,b.width)}
}
/* ---- the styles, measured on the turned page ---- */
const made=new Map(),SIDE={top:'t',right:'r',bottom:'b',left:'l'}
const frame=document.createElement('style')
function restyle(text){
 const w=H,h=W,fits=ok=>ok?'(min-width:0px)':'(max-width:0px)'
 return text.split(/(url\([^)]*\))/).map((s,i)=>i%2?s:s
  .replace(/@media([^{]*)\{/g,(m,q)=>'@media'+q.replace(/\((max|min)-(width|height)\s*:\s*([\d.]+)px\)/g,(m,a,b,n)=>fits(a==='max'?(b==='width'?w:h)<=+n:(b==='width'?w:h)>=+n)).replace(/\(orientation\s*:\s*(\w+)\)/g,(m,o)=>fits((w>h)===(o==='landscape')))+'{')
  .replace(/(^|[^\w.#-])(-?(?:\d+\.\d+|\.\d+|\d+))[dsl]?v(w|h|min|max)(?![\w-])/g,(m,p,n,u)=>p+'calc('+n+'*var(--t'+u+'))')
  .replace(/env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,[^)]*)?\)/g,(m,k)=>'var(--t-'+SIDE[k]+')')
  .replace(/touch-action\s*:\s*pan-y/g,'touch-action:pan-x pan-y')).join('')}
function dress(){
 for(const e of document.querySelectorAll('style,link[rel=stylesheet]')){
  if(e===frame||e.dataset.turned)continue
  let c=made.get(e)
  if(!c){let text='';if(e.tagName==='STYLE')text=e.textContent;else try{text=[...e.sheet.cssRules].map(r=>r.cssText).join('\n')}catch{continue}
   if(text.includes('@font-face'))continue // the account window is always upright
   c={text,style:document.createElement('style'),media:e.getAttribute('media')};c.style.dataset.turned='1';made.set(e,c)}
  c.style.textContent=restyle(c.text);if(!c.style.isConnected)e.after(c.style);c.style.media='all';e.media='not all'}
 const u=(w,h)=>`--tw:${w/100}px;--th:${h/100}px;--tmin:${Math.min(w,h)/100}px;--tmax:${Math.max(w,h)/100}px`,E=k=>'env(safe-area-inset-'+k+',0px)'
 // which side of the phone each side of the game lies on
 const S=turn>0?['right','bottom','left','top']:['left','top','right','bottom']
 frame.textContent=`:root{${u(H,W)};--t-t:${E(S[0])};--t-r:${E(S[1])};--t-b:${E(S[2])};--t-l:${E(S[3])}}
html{height:100%;overflow:hidden;background:#081634}body.turned{position:fixed;left:0;top:0;right:auto;bottom:auto;margin:0;width:${H}px;height:${W}px;overflow:hidden;transform-origin:0 0;transform:${turn>0?`translate(${W}px,0) rotate(90deg)`:`translate(0,${H}px) rotate(-90deg)`}}`
 if(!frame.isConnected)document.head.append(frame);frame.media='all'}
function undress(){for(const [e,c] of made){if(c.media===null)e.removeAttribute('media');else e.media=c.media;c.style.media='not all'}frame.media='not all'}
/* ---- when to turn ---- */
const desk=()=>matchMedia('(hover:hover) and (pointer:fine)').matches
// Accounts and chat need the keyboard, and the phone draws that its own way up: the page stands with it.
const typing=()=>{const b=document.body,t=document.getElementById('talkPanel');return !b||b.classList.contains('gated')||!!t&&!t.hidden}
function settle(tell){
 const w=realW(),h=realH(),is=w>h?'wide':'tall',to=want==='auto'||want===is||desk()||typing()?0:want==='wide'?1:-1
 if(to===turn&&(to===0||w===W&&h===H))return
 W=w;H=h;turn=to
 if(turn){install();document.body.classList.add('turned');dress()}else if(document.body.classList.contains('turned')){document.body.classList.remove('turned');undress()}
 if(tell)dispatchEvent(new Event('resize'))}
addEventListener('resize',e=>{if(e.isTrusted)settle(false)},true)
addEventListener('orientationchange',()=>{setTimeout(()=>settle(true),60);setTimeout(()=>settle(true),400)})
const eye=new MutationObserver(()=>settle(true));eye.observe(document.body,{attributes:true,attributeFilter:['class']})
{const t=document.getElementById('talkPanel');if(t)eye.observe(t,{attributes:true,attributeFilter:['hidden']})}
/* ---- the whole screen, where the browser lets a page have it (no iPhone browser does) ---- */
const doc=document,whole=()=>doc.fullscreenElement||doc.webkitFullscreenElement||null
const aim=()=>{try{const o=screen.orientation;if(!o)return;if(whole()&&want!=='auto'&&!desk())o.lock&&o.lock(want==='wide'?'landscape':'portrait').catch(()=>{});else o.unlock&&o.unlock()}catch{}}
for(const n of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(n,()=>{aim();setTimeout(()=>settle(true),120);window.realmFull.changed&&window.realmFull.changed()})
window.realmFull={changed:null,get can(){return !!(doc.fullscreenEnabled||doc.webkitFullscreenEnabled)},get on(){return !!whole()},
 // opened from an icon on the home screen: there is no browser round it to hide
 get app(){return !!navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches&&!whole()},get framed(){return window.top!==window},
 async set(v){try{if(v){if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});else root.webkitRequestFullscreen()}else if(whole()){if(doc.exitFullscreen)await doc.exitFullscreen();else doc.webkitExitFullscreen()}return true}catch{return false}}}
window.realmTurn={get want(){return want},get now(){return turn},get can(){return !desk()},
 set(v){if(!KINDS.includes(v))return;want=v;try{localStorage.setItem(KEY,v)}catch{}aim();settle(true)}}
})()
