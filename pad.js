/* The buttons under the right thumb of a phone: the sword in the corner, the four skills on one arc round it, the dash and the jump at its two sides, the two flasks in the outer hollows; every gap is the same.
   While there is nobody to fight the skills are four stones on the gold bow beside the sword (bright: ready, dark: not yet). When a monster comes near, or he draws, they open out of the stones like a fan.
   The pictures are castings of our own (fan/), gold and enamel; what a button does stands in game.js and potion.js.
   window.PAD -> {join(api), frame(dt), hop(), dial(k, left, all), count(k, n), at(k)} */
(()=>{
const A=window.PADART,arc=document.getElementById('skillArc');window.PADART=null;if(!A||!arc||document.body.classList.contains('pc'))return
// the middle of each from the middle of the sword, and half its width, in widths of a button (fan/fan2.py)
const AT={hit:[0,0,.73],rush:[-1.7759,.2933,.45],sweep:[-1.6056,-.8136,.45],lift:[-.8136,-1.6056,.45],burst:[.2933,-1.7759,.45],dash:[-.9448,.9431,.385],jump:[.9431,-.9448,.385],red:[-2.5393,-.3907,.355],blue:[-.3907,-2.5393,.355]},REACH=1.328,BOW=1.035/1.8,STAR=-.732
const ID={hit:'hit',rush:'bRush',sweep:'bSweep',lift:'bLift',burst:'bBurst',dash:'bDash',jump:'bJump',red:'bRed',blue:'bBlue'},SKILL=['rush','sweep','lift','burst'],FLASK=['red','blue'],INK='#26123c'
const edge=(w,c)=>[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1.35],[-.7,.7],[-1,0],[-.7,-.7]].map(([x,y])=>`${+(x*w).toFixed(3)}em ${+(y*w).toFixed(3)}em 0 ${c}`).join(',')
const O='body:not(.pc) #skillArc#skillArc',box=(n)=>{const [a,b,c,d]=A[n+'Box'];return `left:${a}em;top:${b}em;width:${(c-a).toFixed(4)}em;height:${(d-b).toFixed(4)}em;transform-origin:${-a}em ${-b}em`}
const css=`${O}{width:0;height:0;right:calc(var(--sr) + ${REACH}em);bottom:calc(var(--sb) + ${REACH}em)}
${O} .bow,${O} .thread{position:absolute;max-width:none;pointer-events:none;z-index:0}${O} .bow{${box('bow')}}${O} .thread{${box('thread')};transition:transform .3s cubic-bezier(.25,1.3,.45,1),opacity .14s}
${O} button{display:block;border:0;background:none;border-radius:50%;box-shadow:none;isolation:auto;z-index:1;transform:translate(-50%,-50%);filter:none;transition:transform .32s cubic-bezier(.25,1.4,.45,1) var(--w,0s),opacity .14s var(--w,0s)}
${Object.entries(AT).map(([k,[x,y,r]])=>`${O} #${ID[k]}{left:${x}em;top:${y}em;width:${r*2}em;height:${r*2}em}`).join('')}
${O} #hit{z-index:2}${SKILL.map((k,i)=>`${O} #${ID[k]}{--gx:${(AT[k][0]*(BOW-1)).toFixed(4)}em;--gy:${(AT[k][1]*(BOW-1)).toFixed(4)}em;--w:${(i*.04).toFixed(2)}s;--v:${((3-i)*.025).toFixed(3)}s}`).join('')}${FLASK.map((k,i)=>`${O} #${ID[k]}{--gx:${(STAR-AT[k][0]).toFixed(4)}em;--gy:${(STAR-AT[k][1]).toFixed(4)}em;--w:${(.13+i*.03).toFixed(2)}s}`).join('')}
${O} .tap{position:absolute;inset:-.105em;border-radius:50%}
${O} .face{position:absolute;inset:-4.6875%;border-radius:50%;transform-origin:50% 54%;transition:transform .18s cubic-bezier(.3,2.1,.5,1),opacity .14s}${O} .face:before{content:"";position:absolute;inset:7%;border-radius:50%;box-shadow:0 .05em .13em .025em #0a0418b0;transition:box-shadow .1s}${O} .face img{position:relative;display:block;width:100%;height:100%;pointer-events:none}
${O} button:active,${O} button.press{transform:translate(-50%,-50%);filter:none}${O} button:active .face,${O} button.press .face{transform:translateY(.025em) scale(.89);transition-duration:.05s}${O} button:active .face img,${O} button.press .face img{filter:brightness(1.2)}${O} button:active .face:before,${O} button.press .face:before{box-shadow:0 .02em .06em .01em #0a0418b0}
${O} .move:before{content:none}${O} .move.cool:after{content:attr(data-cd);inset:10.4%;display:grid;place-items:center;border-radius:50%;background:conic-gradient(#0c0626cc var(--cd),#1b104878 0);color:#fff;font:700 .42em/1 NineUI,system-ui,sans-serif;text-shadow:${edge(.08,INK)};z-index:2;pointer-events:none;transition:opacity .12s}${O} #bDash.cool:after,${O} .flask.cool:after{font-size:.36em}${O} .flask.cool:after{background:conic-gradient(#0c0626b8 var(--cd),#1b104866 0)}
/* ready again */
${O} .lit>.tap{animation:padRing .55s ease-out}@keyframes padRing{0%{box-shadow:inset 0 0 0 .10em #fffbe6,0 0 .10em .10em #ffe9a0cc}100%{box-shadow:inset 0 0 0 .10em #fffbe600,0 0 .10em .34em #ffe9a000}}
/* how many cuts hang in the air, waiting for the last skill */
${O} #bBurst[data-n]:before{content:attr(data-n);display:grid;place-items:center;position:absolute;inset:auto;right:-.42em;top:-.30em;width:1.45em;height:1.45em;transform:none;border:.09em solid ${INK};border-radius:50%;background:radial-gradient(circle at 42% 26%,#ffc04a,#ff5a24 52%,#d62318);color:#fff;font:700 .28em/1 NineUI,system-ui,sans-serif;text-shadow:${edge(.085,INK)};z-index:3}
${O} #bBurst.ripe{animation:none}${O} #bBurst.ripe:not(.cool) .face:before{animation:padRipe 1.05s ease-in-out infinite}@keyframes padRipe{50%{box-shadow:0 .02em .34em .16em #ffc24d}}
/* the flasks: how many are left; an empty one is clear glass */
${O} .n{position:absolute;right:-.52em;bottom:-.34em;min-width:1.50em;height:1.50em;padding:0 .26em;border-radius:.75em;border:.12em solid #f3c04c;background:#1a1040;color:#fff;font:700 .22em/1.29em NineUI,system-ui,sans-serif;text-align:center;box-shadow:0 0 0 .09em ${INK};z-index:3;pointer-events:none}${O} .flask.none .n{background:#4a4660;border-color:#a9a5bd;color:#dedaf0}${O} .flask.none .face img{filter:saturate(.35) brightness(.86)}
${O} .flask .up{animation:padUp .3s ease-out}@keyframes padUp{40%{transform:scale(1.4)}}
${O} .nay .face{animation:padNay .3s linear}@keyframes padNay{20%,60%{transform:translateX(-.05em)}40%,80%{transform:translateX(.05em)}}
/* the stones */
${O} .gem{position:absolute;left:50%;top:50%;width:.36em;height:.36em;max-width:none;margin:-.18em 0 0 -.18em;opacity:0;transform:scale(.3) rotate(-90deg);pointer-events:none;transition:transform .2s,opacity .14s,filter .2s}${O} .cool .gem{filter:brightness(.42) saturate(.55)}
${O}[data-s=shut] .thread{opacity:0;transform:scale(.6);transition-duration:.2s,.12s}
${O}[data-s=shut] .skill,${O}[data-s=shut] .flask{transform:translate(-50%,-50%) translate(var(--gx),var(--gy));pointer-events:none;transition:transform .22s cubic-bezier(.5,0,.75,.6) var(--v,0s),opacity .12s .08s}${O}[data-s=shut] .flask{opacity:0}
${O}[data-s=shut] .skill .face{transform:scale(.2);opacity:0;transition:transform .2s var(--v,0s),opacity .12s calc(var(--v,0s) + .08s)}${O}[data-s=shut] .skill:after,${O}[data-s=shut] .skill:before,${O}[data-s=shut] .skill .tap{opacity:0!important;animation:none}
${O}[data-s=shut] .gem{opacity:1;transform:none;transition:transform .3s cubic-bezier(.3,1.7,.5,1) calc(var(--v,0s) + .1s),opacity .1s calc(var(--v,0s) + .1s),filter .2s}
/* what is said on a small phone keeps clear of the flasks */
body.hud.wide:not(.pc) #toast{white-space:pre-line;text-wrap:balance}#toast b{font-weight:inherit;display:inline-block}
@media(max-width:760px){body.hud.wide:not(.pc) #toast{left:43%;max-width:42vw}}
/* the walking stick, cast in the same gold */
body:not(.pc) #joy#joy{border-color:transparent;background:none;box-shadow:none}body:not(.pc) #joy#joy .stickBase{position:absolute;inset:-3px;border-radius:50%}#joy .stickBase:before{content:"";position:absolute;inset:5.5%;border-radius:50%;background:radial-gradient(circle,#5b8cff33,#3a5fe666 62%,#1d2a9ab3)}#joy .stickBase:after{content:"";position:absolute;inset:21%;background:#ffffff30;clip-path:polygon(50% 0,58.500% 41.500%,100% 50%,58.500% 58.500%,50% 100%,41.500% 58.500%,0 50%,41.500% 41.500%)}#joy .stickBase img{position:absolute;left:-4%;top:-4%;width:108%;height:108%;max-width:none;z-index:1}
body:not(.pc) #joy#joy #knob{position:relative;background:none;border:0;box-shadow:none;will-change:transform}#joy .stickKnob{position:absolute;left:-7.143%;top:-7.143%;width:114.290%;height:119.050%;max-width:none}
@media(prefers-reduced-motion:reduce){${O} button,${O} .face,${O} .thread,${O} .gem{transition-duration:.01s!important;transition-delay:0s!important}${O} .tap,${O} .face:before{animation:none!important}}`
document.head.append(Object.assign(document.createElement('style'),{id:'padStyle',textContent:css}))
const pic=(k,c='')=>`<img alt="" draggable="false" decoding="sync"${c&&` class="${c}"`} src="${A[k]}">`,B={}
for(const [k,t] of [['dash','พุ่งไปข้างหน้า'],['red','ยาแดง'],['blue','ยาน้ำเงิน']]){const b=document.createElement('button');b.type='button';b.id=ID[k];b.className='move'+(k==='dash'?'':' flask');b.setAttribute('aria-label',t);arc.append(b)}
for(const k in ID){const b=B[k]=document.getElementById(ID[k]);b.removeAttribute('title');if(SKILL.includes(k))b.classList.add('skill');b.innerHTML=`<i class="tap"></i><i class="face">${pic(k)}</i>`+(SKILL.includes(k)?pic('gem_'+k,'gem'):FLASK.includes(k)?'<b class="n" hidden></b>':'')}
arc.insertAdjacentHTML('afterbegin',pic('thread','thread')+pic('bow','bow'));arc.dataset.s='shut'
{const joy=document.getElementById('joy'),knob=document.getElementById('knob'),old=joy&&joy.querySelector(':scope>svg');if(old&&knob){old.outerHTML=`<span class="stickBase">${pic('base')}</span>`;knob.innerHTML=pic('knob','stickKnob')}}
let api=null,left=0,look=0,foe=false
const still=matchMedia('(prefers-reduced-motion:reduce)'),was={},cold={},light=k=>{const b=B[k];b.classList.remove('lit');void b.offsetWidth;b.classList.add('lit')}
// a message breaks between its phrases, never inside a word or beside a number
const phrase=(e,t)=>{e.textContent='';for(const w of String(t).replace(/(\d) /g,'$1\u00a0').replace(/ (?=\d)/g,'\u00a0').split(/([ \n])/)){if(!w)continue;if(w===' '||w==='\n'){e.append(w);continue}const b=document.createElement('b');b.textContent=w;e.append(b)}}
window.PAD={at:AT,phrase,icon:{red:A.icon_red,blue:A.icon_blue},get open(){return arc.dataset.s==='open'},button:k=>B[k],
 join(a){api=a},
 // open while there is something to do with them, and a little longer
 frame(dt){if(!api)return;for(const k of SKILL){const c=B[k].classList.contains('cool');if(cold[k]&&!c)light(k);cold[k]=c}if((look-=dt)<=0){look=.2;foe=api.foe()}
  if(foe||api.act()||api.always())left=5.5;else left-=dt
  const s=left>0?'open':'shut';if(arc.dataset.s!==s)arc.dataset.s=s},
 // the dial over a button: seconds left of how many
 dial(k,l,all){const b=B[k],n=l>0?String(Math.ceil(l)):'',p=(l/all*100).toFixed(1)+'%';if(was[k]===p)return;was[k]=p;b.dataset.cd=n;b.style.setProperty('--cd',p);const c=b.classList.contains('cool');b.classList.toggle('cool',l>0);if(c&&!(l>0))light(k)},
 count(k,n){const b=B[k],e=b.querySelector('.n'),t=String(n>99?'99+':n);e.hidden=false;if(e.textContent===t)return;const up=e.textContent!==''&&n>0;e.textContent=t;b.classList.toggle('none',!n);b.querySelector('.face img').src=n>0?A[k]:A[k+'0'];b.setAttribute('aria-label',(k==='red'?'ยาแดง':'ยาน้ำเงิน')+(n>0?' เหลือ '+n+' ขวด':' หมดแล้ว'));if(up){e.classList.remove('up');void e.offsetWidth;e.classList.add('up')}},
 // no, not now
 nay(k){const b=B[k];b.classList.remove('nay');void b.offsetWidth;b.classList.add('nay');setTimeout(()=>b.classList.remove('nay'),320)},
 // the boot hops when he really leaves the ground
 hop(){const f=B.jump.querySelector('.face img');if(still.matches||!f.animate)return;f.animate([{transform:'none'},{transform:'translateY(5%) scale(1.09,.86)',offset:.16},{transform:'translateY(-13%) scale(.95,1.08)',offset:.46},{transform:'translateY(-4%)',offset:.74},{transform:'none'}],{duration:460,easing:'ease-out'})},
 // and the arrows shoot forward
 shoot(){const f=B.dash.querySelector('.face img');if(still.matches||!f.animate)return;f.animate([{transform:'none'},{transform:'translateX(-7%) scale(.94)',offset:.2},{transform:'translateX(9%) scale(1.06)',offset:.5},{transform:'none'}],{duration:380,easing:'ease-out'})}}
})()
