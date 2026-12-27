/* On a phone the game is always drawn lying down. A page cannot turn an iPhone's screen, so while the phone stands the game turns itself:
   the body is laid out as wide as the phone is tall and rotated a quarter, and everything that asks for a size,
   a finger's place or an element's box gets the answer in the game's own directions. While nothing is turned,
   nothing on the page is touched. The game stays landscape during text entry. The operating system controls its own keyboard.
   window.realmTurn -> {want, now, can, stand(): recheck layout} */
(()=>{
const root=document.documentElement
const own=k=>{const d=Object.getOwnPropertyDescriptor(window,k);return d&&d.get?()=>d.get.call(window):()=>root['client'+k.slice(5)]}
const realW=own('innerWidth'),pageH=own('innerHeight')
// Opened from its icon, the game is told a page that is shorter than the iPhone's screen by the bar with the clock, though the whole screen is its own:
// a strip at the phone's foot stayed empty. What is missing there, so that the lying page is made as long as the screen (the phone names no safe edge for it either)
const glass=window.screen // game.js calls its canvas `screen`, which from then on hides the real one
const lost=()=>{if(navigator.standalone!==true)return 0;const w=realW(),h=pageH(),S=glass,a=Math.min(S.width,S.height),b=Math.max(S.width,S.height),d=(w>h?a:b)-h;return w===(w>h?b:a)&&d>0&&d<=70?d:0}
const realH=()=>pageH()+(realW()>pageH()?0:lost())
const want='wide';let turn=0,W=0,H=0,ready=false
/* ---- answers in the game's directions ---- */
function install(){
 if(ready)return;ready=true
 const size=(k,a,b)=>Object.defineProperty(window,k,{configurable:true,get:()=>turn?b():a(),set(){}})
 size('innerWidth',realW,()=>H);size('innerHeight',pageH,()=>W)
 const M=MouseEvent.prototype,cx=Object.getOwnPropertyDescriptor(M,'clientX').get,cy=Object.getOwnPropertyDescriptor(M,'clientY').get
 const X=function(){return turn===0?cx.call(this):turn>0?cy.call(this):H-cy.call(this)},Y=function(){return turn===0?cy.call(this):turn>0?W-cx.call(this):cx.call(this)}
 for(const [k,f] of [['clientX',X],['x',X],['clientY',Y],['y',Y]])Object.defineProperty(M,k,{configurable:true,enumerable:true,get:f})
 // the part of the page that is seen (it shrinks when the keyboard is up, and grows with two fingers)
 const V=window.visualViewport&&VisualViewport.prototype
 if(V){const own=k=>Object.getOwnPropertyDescriptor(V,k).get,vw=own('width'),vh=own('height'),vx=own('offsetLeft'),vy=own('offsetTop')
  for(const [k,a,b] of [['width',vw,vh],['height',vh,vw],['offsetLeft',vx,vy],['offsetTop',vy,function(){return W-vx.call(this)-vw.call(this)}]])Object.defineProperty(V,k,{configurable:true,enumerable:true,get(){return (turn?b:a).call(this)}})}
 const box=Element.prototype.getBoundingClientRect
 Element.prototype.getBoundingClientRect=function(){const b=box.call(this);return turn===0?b:turn>0?new DOMRect(b.top,W-b.right,b.height,b.width):new DOMRect(H-b.bottom,b.left,b.height,b.width)}
}
/* ---- the styles, measured on the turned page ---- */
const made=new Map(),SIDE={top:'t',right:'r',bottom:'b',left:'l'}
const frame=document.createElement('style')
function restyle(text){
 const w=H,h=W,fits=ok=>ok?'(min-width:0px)':'(max-width:0px)'
 return text.split(/(url\([^)]*\))/).map((s,i)=>i%2?s:s
  .replace(/@media([^{]*)\{/g,(m,q)=>'@media'+q.replace(/\((max|min)-(width|height)\s*:\s*([\d.]+)px\)/g,(m,a,b,n)=>fits(a==='max'?(b==='width'?w:h)<=+n:(b==='width'?w:h)>=+n)).replace(/\(orientation\s*:\s*(\w+)\)/g,(m,o)=>fits((w>h)===(o==='landscape'))).replace(/\((max|min)-aspect-ratio\s*:\s*(\d+)\s*\/\s*(\d+)\)/g,(m,a,p,q)=>fits(a==='min'?w*q>=h*p:w*q<=h*p))+'{')
  .replace(/(^|[^\w.#-])(-?(?:\d+\.\d+|\.\d+|\d+))[dsl]?v(w|h|min|max)(?![\w-])/g,(m,p,n,u)=>p+'calc('+n+'*var(--t'+u+'))')
  .replace(/env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,[^)]*)?\)/g,(m,k)=>'var(--t-'+SIDE[k]+')')
  .replace(/touch-action\s*:\s*pan-[xy](?!\s*pan)/g,'touch-action:pan-x pan-y')).join('')}
function one(e){
  if(e===frame||e.dataset.turned)return
  let c=made.get(e);const key=W+'x'+H
  if(!c){let text='';if(e.tagName==='STYLE')text=e.textContent;else try{text=[...e.sheet.cssRules].map(r=>r.cssText).join('\n')}catch{return}
   if(text.includes('@font-face')){if(e.tagName!=='STYLE')return;const F=/@font-face\s*\{[^}]*\}/g,l=document.createElement('style');l.dataset.turned='1';l.textContent=text.match(F).join('\n');e.before(l);text=text.replace(F,'');e.textContent=text}
   c={text,style:document.createElement('style'),media:e.getAttribute('media')};c.style.dataset.turned='1';made.set(e,c)}
  if(c.key!==key){c.key=key;c.style.textContent=restyle(c.text)}if(!c.style.isConnected)e.after(c.style);c.style.media='all';e.media='not all'}
function dress(){
 for(const e of document.querySelectorAll('style,link[rel=stylesheet]'))one(e)
 const u=(w,h)=>`--tw:${w/100}px;--th:${h/100}px;--tmin:${Math.min(w,h)/100}px;--tmax:${Math.max(w,h)/100}px`,E=k=>'env(safe-area-inset-'+k+',0px)'
 // which side of the phone each side of the game lies on
 const S=turn>0?['right','bottom','left','top']:['left','top','right','bottom']
 const d=lost(),foot=E(S[1])
 frame.textContent=`:root{${u(H,W)};--t-t:${E(S[0])};--t-r:${d>30&&turn>0?`max(${foot},34px)`:foot};--t-b:${E(S[2])};--t-l:${E(S[3])}}
html{height:${d?H+'px':'100%'};overflow:hidden;background:#081634}body.turned{position:${d?'absolute':'fixed'};left:0;top:0;right:auto;bottom:auto;margin:0;width:${H}px;height:${W}px;overflow:hidden;transform-origin:0 0;transform:${turn>0?`translate(${W}px,0) rotate(90deg)`:`translate(0,${H}px) rotate(-90deg)`}}
/* Top-layer dialogs use the viewport, outside the transformed game body. */
body.turned dialog#friendsSky[open]{position:fixed;inset:auto;left:${W/2}px;top:${H/2}px;margin:0;transform-origin:center;transform:translate(-50%,-50%) rotate(${turn*90}deg);box-sizing:border-box}
body.turned #friendsSky main{grid-template:minmax(0,1fr)/clamp(120px,calc(22 * var(--tw)),182px) minmax(0,1fr)}
body.turned #friendsSky nav{flex-direction:column;overflow-y:auto}
body.turned #friendsSky nav button{flex:none}
body.turned #friendsSky input{user-select:text;-webkit-user-select:text}`
 if(!frame.isConnected)document.head.append(frame);frame.media='all'}
function undress(){for(const [e,c] of made){if(c.media===null)e.removeAttribute('media');else e.media=c.media;c.style.media='not all'}frame.media='not all'}
/* ---- when to turn ---- */
const desk=()=>matchMedia('(hover:hover) and (pointer:fine)').matches
// Text focus never changes the game orientation.

const typing=()=>{const e=document.activeElement;return !document.body||!!e&&(e.tagName==='TEXTAREA'||e.tagName==='INPUT'&&!/^(checkbox|radio|range|button)$/.test(e.type))}
function settle(tell){
 const w=realW(),h=realH(),to=w>=h||desk()?0:1
 root.classList.remove('sideways') // the first picture was laid down by the page itself, before this file came
 if(to===turn&&(to===0||w===W&&h===H))return
 W=w;H=h;turn=to
 if(turn){install();document.body.classList.add('turned');dress();if(scrollX||scrollY)scrollTo(0,0)}else if(document.body.classList.contains('turned')){document.body.classList.remove('turned');undress()}
 if(tell)dispatchEvent(new Event('resize'))}
addEventListener('resize',e=>{if(e.isTrusted)settle(false)},true)
addEventListener('orientationchange',()=>{setTimeout(()=>settle(true),60);setTimeout(()=>settle(true),400)})
const eye=new MutationObserver(()=>settle(true));eye.observe(document.body,{attributes:true,attributeFilter:['class']})
let eyes=0,keys=false
// A field can go away together with its window, and a keyboard can be put away while its field is still open: so it is looked at again and again while somebody writes
function look(){if(!typing()){clearInterval(eyes);eyes=0;keys=false;settle(true);return}
 const v=window.visualViewport;if(!v||desk())return;if((turn?v.width:v.height)*v.scale<realH()*.8)keys=true;else if(keys){keys=false;const e=document.activeElement;e&&e.blur()}}
// A field gets and loses its place in the middle of a tap: the page may only turn when the tap is over, or the finger would end on something else. From one field to the next nothing turns
let due=0;const soon=()=>{clearTimeout(due);due=setTimeout(()=>{settle(true);if(typing()&&!eyes)eyes=setInterval(look,200)},90)}
addEventListener('focusin',soon);addEventListener('focusout',soon)
// a field that is touched pulls the page towards itself: the turned page stays where it is
addEventListener('scroll',()=>{const b=document.body;if(turn&&(b.scrollTop||b.scrollLeft))b.scrollTop=b.scrollLeft=0},true)
// windows bring their look along when they are first opened, and measure themselves at once: it has to be turned by then
{const head=document.head,news=n=>turn&&n&&(n.tagName==='STYLE'||n.tagName==='LINK'&&n.sheet)&&n!==frame&&one(n);for(const k of ['append','appendChild']){const own=head[k];head[k]=function(...n){const r=own.apply(this,n);n.forEach(news);return r}}
 new MutationObserver(L=>{for(const m of L)m.addedNodes.forEach(news)}).observe(head,{childList:true})}
/* ---- the whole screen, where the browser lets a page have it (no iPhone browser does) ---- */
const doc=document,whole=()=>doc.fullscreenElement||doc.webkitFullscreenElement||null
const aim=()=>{try{const o=glass.orientation;if(!o)return;if(whole()&&!desk())o.lock&&o.lock('landscape').catch(()=>{});else o.unlock&&o.unlock()}catch{}}
for(const n of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(n,()=>{aim();setTimeout(()=>settle(true),120);window.realmFull.changed&&window.realmFull.changed()})
window.realmFull={changed:null,get can(){return !!(doc.fullscreenEnabled||doc.webkitFullscreenEnabled)},get on(){return !!whole()},
 // opened from an icon on the home screen: there is no browser round it to hide
 get app(){return !!navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches&&!whole()},get framed(){return window.top!==window},
 async set(v){try{if(v){if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});else root.webkitRequestFullscreen()}else if(whole()){if(doc.exitFullscreen)await doc.exitFullscreen();else doc.webkitExitFullscreen()}return true}catch{return false}}}
window.realmTurn={get want(){return want},get now(){return turn},can:false,set(){},stand(){settle(true)}}
settle(false)
})()
