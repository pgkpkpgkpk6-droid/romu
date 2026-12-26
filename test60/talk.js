/* Talking with the people of the village. The camera goes to them (scene.js), and what they say is written on a sheet of paper at the foot of the screen,
   letter by letter, while the lips of the figure itself move. Phones only.
   window.makeTalk(api) -> {isOpen, open(who), close}. who: {name,title,hue,speak(ch),hush(),mood(k),greet(),begin()->page}
   a page: {say:[[mood,text],...], ask:[{icon,text,main,go()->page|null}]}; without ask it ends when the last line was read. *word* is printed strong. */
window.makeTalk=function(api){
const $=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},{min,max,random,sin,cos,PI}=Math,INK='#2a1220',stuff=window.realmStuff||{},calm=matchMedia('(prefers-reduced-motion:reduce)')
const sheet=(()=>{const N=192,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let s=5;const r=()=>{s=s*16807%2147483647;return s/2147483647};for(let i=0;i<60;i++){const x=r()*N,y=r()*N,q=10+r()*34;for(const [a,b] of [[0,0],[N,0],[-N,0],[0,N],[0,-N]]){const f=g.createRadialGradient(x+a,y+b,0,x+a,y+b,q);f.addColorStop(0,i%3?'#a8763008':'#ffffff1c');f.addColorStop(1,'#a8763000');g.fillStyle=f;g.fillRect(0,0,N,N)}}for(let i=0;i<150;i++){const x=r()*N,y=r()*N;g.strokeStyle=i%2?'#8a5a2420':'#ffffff44';g.lineWidth=.6+.5*r();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+r()*8-4,y+r()*8-4,x+r()*14-7,y+r()*12-6);g.stroke()}return c.toDataURL()})()
const url=s=>`url(${s})`,uri=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`,star=(r,f)=>`<path d="M0-${r}Q${r*.10}-${r*.10} ${r} 0 ${r*.10} ${r*.10} 0 ${r}-${r*.10} ${r*.10}-${r} 0-${r*.10}-${r*.10} 0-${r}Z" fill="${f}"/>`
const corner=uri(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g fill="none" stroke="#b98a45" stroke-width="1.300"><path d="M64 7H30Q26 7 24 11 21 17 14 18 17 21 14 24 11 21 14 18 8 17 7 23V64"/><path d="M64 11H34M11 34V64" stroke-width=".8" opacity=".7"/></g><g transform="translate(14 14)">${star(7.5,'#c8963f')}</g></svg>`)
const svg=(b,w=2)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`
const P={mail:'<rect x="2.800" y="5" width="18.400" height="14" rx="2.200"/><path d="m3.600 6.400 8.400 6.900 8.400-6.900"/>',chat:'<path d="M12 4c5 0 8.800 3 8.800 7s-3.800 7-8.800 7c-1 0-2-.1-2.900-.4L4.600 20l1-3.900C4 14.800 3.200 13 3.200 11c0-4 3.800-7 8.800-7z"/><path d="M8.300 11h.01M12 11h.01M15.700 11h.01" stroke-width="2.600"/>',bye:'<path d="M13 4.500H6.500v15H13M10.500 12H20M16.500 8.200 20.300 12l-3.800 3.800"/>',star:'<path d="M12 3.500 14.300 9.400 20.500 9.800 15.700 13.800 17.300 19.900 12 16.500 6.700 19.900 8.300 13.800 3.500 9.800 9.700 9.400z"/>',sword:'<path d="M19.500 4.500 9 15M19.500 4.500l-.8 4.200L11 16.500 7.500 13l7.800-7.700zM5.500 13.500l5 5M7.600 16.400 4.500 19.500"/>',capsule:'<circle cx="12" cy="12" r="8.800"/><path d="M3.300 12h17.400M8 8.300a5.200 5.200 0 0 1 3-2"/>',hammer:'<path d="M13.500 3 21 10.500 18.500 13 11 5.500zM14.700 9.300 4.800 19.200a1.700 1.700 0 0 1-2.400-2.400L12.300 6.900"/>',shut:'<path d="m5.500 5.500 13 13M18.500 5.500l-13 13"/>',down:'<path d="m6 9.500 6 6 6-6"/>'}
const ring=(w,c)=>[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7]].map(([x,y])=>`${(x*w).toFixed(1)}px ${(y*w).toFixed(1)}px 0 ${c}`).join(','),W='#talkWin '
document.head.append($('style',{textContent:`
#talkWin{position:fixed;inset:0;z-index:36;color:#43210f;font:500 17.500px/1.62 NineUI,system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;--weave:${stuff.twill?url(stuff.twill)+' 0 0/6px 6px':'linear-gradient(#0000,#0000)'};--grain:${stuff.hide?url(stuff.hide)+' 0 0/38px 38px':'linear-gradient(#0000,#0000)'};background:linear-gradient(#0a08243d,#0a082400 20%,#0a082400 52%,#0a082473);animation:tkIn .35s .1s both;outline:none}#talkWin[hidden]{display:none}@keyframes tkIn{0%{opacity:0}}#talkWin.out{animation:tkOut .24s both}@keyframes tkOut{to{opacity:0}}
${W}*{box-sizing:border-box}${W}button{display:inline-flex;flex-direction:row;align-items:center;justify-content:center;justify-items:stretch;gap:0;position:static;inset:auto;aspect-ratio:auto;width:auto;height:auto;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:inherit;font:inherit;text-align:inherit;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}${W}button:focus-visible{outline:2.500px solid #ffe39a;outline-offset:2px}
${W}.tkPage{position:absolute;left:12px;right:12px;bottom:max(16px,calc(env(safe-area-inset-bottom) + 6px));min-height:164px;padding:33px 23px 26px;border:2.300px solid ${INK};border-radius:17px;background:${url(sheet)} 0 0/96px,linear-gradient(#fffcf0,#fbeed0 72%,#f1ddb0);box-shadow:0 10px 28px #04031a8c,inset 0 1.500px 0 #fff;animation:tkPage .42s .16s cubic-bezier(.2,1.25,.4,1) both}@keyframes tkPage{0%{opacity:0;transform:translateY(60px) scale(.96)}}.out .tkPage{animation:tkDown .22s both}@keyframes tkDown{to{opacity:0;transform:translateY(40px)}}
.tkPage>i{position:absolute;width:46px;height:46px;background:${corner} center/100% 100%;pointer-events:none}.tkPage>.c1{left:8px;bottom:8px;transform:scaleY(-1)}.tkPage>.c2{right:8px;top:8px;transform:scaleX(-1)}.tkPage>.e1{left:15px;top:46px;bottom:54px;width:1.200px;height:auto;background:#b98a45}.tkPage>.e2{right:54px;left:54px;bottom:15px;height:1.200px;width:auto;background:#b98a45}.tkPage>.e3{right:15px;top:54px;bottom:52px;width:1.200px;height:auto;background:#b98a45}
.tkPage:before{content:"";position:absolute;left:50%;top:-11px;width:18px;height:18px;margin-left:-9px;background:#fffcf0;border:solid ${INK};border-width:2.300px 0 0 2.300px;transform:rotate(45deg) skew(10deg,10deg)}
.tkName{position:absolute;left:14px;top:-23px;height:44px;display:flex;align-items:center;gap:9px;padding:0 17px 0 10px;border:2.300px solid ${INK};border-radius:13px 22px 22px 13px;background:var(--weave),linear-gradient(#3c3f80,#23255a);box-shadow:inset 0 3px 0 #d8a243,inset 0 4px 0 #ffe6a0,inset 0 -3px 0 #b07c2c,0 4px 9px #1a081466;color:#fff3d4;white-space:nowrap}.tkName em{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 38% 28%,#ffffff80,#ffffff00 58%),var(--hue);box-shadow:0 0 0 1.500px ${INK},0 0 0 3px #f0d29a}.tkName em svg{width:15px;height:15px;color:#fff;stroke-width:2.300}.tkName b{font-weight:700;font-size:19px;line-height:1.2;text-shadow:0 1.500px 0 #0b0c28}.tkName small{font-size:13px;font-weight:500;color:#c9cdf2}
.tkSay{position:relative;margin:0;min-height:4.900em;text-wrap:pretty;overflow-wrap:anywhere}.tkSay b{font-weight:700;color:#b3242f}.tkSay .no,.tkSay .no b{color:transparent}
.tkNext{position:absolute;right:16px;bottom:14px;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;color:#fff3dc;background:radial-gradient(circle at 40% 28%,#e2606a,#b3242f 60%,#7a1522);box-shadow:0 0 0 2px ${INK},0 0 0 3.500px #f0d29a,0 3px 6px #3a120a73;opacity:0;pointer-events:none;transition:opacity .15s}.tkNext svg{width:19px;height:19px;stroke-width:3}.done .tkNext{opacity:1;animation:tkBob .9s ease-in-out infinite}@keyframes tkBob{50%{transform:translateY(4px)}}.asking .tkNext{display:none}
.tkAsk{position:absolute;right:12px;width:min(272px,72vw);display:grid;gap:11px;justify-items:stretch}
${W}.tkAsk button{position:relative;min-height:54px;display:flex;align-items:center;gap:12px;padding:0 19px 0 8px;border:2.300px solid ${INK};border-radius:28px;justify-content:flex-start;font-weight:700;font-size:16.500px;line-height:1.25;color:#43210f;background:${url(sheet)} 0 0/96px,linear-gradient(#fffaec,#f3dfb2);box-shadow:inset 0 0 0 2px #d8a24380,inset 0 2px 0 #fff,0 5px 12px #04031a80;animation:tkOpt .34s calc(var(--i)*70ms) cubic-bezier(.2,1.3,.4,1) both}@keyframes tkOpt{0%{opacity:0;transform:translateX(70px)}}${W}.tkAsk button:active{transform:translateY(2px);filter:brightness(1.05)}
.tkAsk em{flex:none;width:38px;height:38px;display:grid;place-items:center;border-radius:50%;color:#fff;background:radial-gradient(circle at 38% 28%,#6f76c8,#33387f 66%);box-shadow:0 0 0 1.800px ${INK},0 0 0 3.300px #f0d29a}.tkAsk em svg{width:21px;height:21px}${W}.tkAsk .main{color:#fff;text-shadow:0 1.500px 1px #7c3a08;background:linear-gradient(#ffcb6b,#f79a26 52%,#e47a10);box-shadow:inset 0 0 0 2px #ffe2a0,inset 0 3px 0 #fff2c4,0 5px 12px #04031a80}.tkAsk .main em{background:radial-gradient(circle at 38% 28%,#e2606a,#a51f2c 66%);text-shadow:none}.tkAsk .n{margin-left:auto;min-width:26px;height:24px;padding:0 7px;border-radius:12px;background:#d92a3c;box-shadow:0 0 0 2px ${INK};color:#fff;font-size:13.500px;line-height:24px;text-align:center;text-shadow:none}
${W}.tkShut{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:44px;height:44px;display:grid;place-items:center;border-radius:50%;color:#fff3dc;background:radial-gradient(circle at 50% 50%,transparent 15px,#f0d29a 15.500px 16.500px,transparent 17px),var(--grain),radial-gradient(circle at 40% 26%,#c4695a,#8c2f33 60%,#5b1a26);border:2.300px solid ${INK};box-shadow:0 3px 6px #1a081466}.tkShut svg{width:18px;height:18px;stroke-width:3;filter:drop-shadow(0 1.500px 0 ${INK})}.tkLive{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
/* the phone lying down: the figure stands on the left, the paper beside it */
#talkWin.lying{font-size:16.500px;line-height:1.55;background:linear-gradient(#0a08243d,#0a082400 26%,#0a082400 50%,#0a082466)}#talkWin.lying .tkPage{left:auto;right:max(16px,env(safe-area-inset-right));bottom:max(14px,calc(env(safe-area-inset-bottom) + 2px));width:min(520px,58vw);min-height:124px;padding:28px 22px 20px}#talkWin.lying .tkPage:before{left:-10px;top:44px;margin:0;border-width:0 0 2.300px 2.300px}#talkWin.lying .tkSay{min-height:3.100em}#talkWin.lying .tkAsk{right:max(16px,env(safe-area-inset-right));width:min(280px,34vw);gap:8px}#talkWin.lying .tkAsk button{min-height:48px;font-size:15.500px}#talkWin.lying .tkAsk em{width:33px;height:33px}
/* four answers stand two by two when the phone lies */
#talkWin.lying .tkAsk.many{grid-template-columns:repeat(2,minmax(0,1fr));width:min(520px,58vw);gap:9px}
#talkWin{color:#fffaf4;--gold:#ffda89;--edge:max(14px,env(safe-area-inset-right));--panel:linear-gradient(125deg,#1a1e40f7,#1d2851f0 60%,#202451f5)}
#talkWin .tkPage,#talkWin.lying .tkPage{display:flex;flex-direction:column;gap:7px;min-height:0;padding:10px 22px 7px;background:radial-gradient(ellipse 38% 25% at 39% 0%,#4a94e745,transparent),var(--panel);border:1.5px solid var(--gold);border-radius:16px;box-shadow:0 4px 15px #060b2680,inset 0 0 15px #6285de30}
#talkWin.lying .tkPage{width:min(550px,54vw);right:var(--edge)}
#talkWin .tkPage:before{display:none}
#talkWin .tkPage>i{inset:auto;width:9px;height:9px;background:var(--gold);clip-path:polygon(50% 0,64% 36%,100% 50%,64% 64%,50% 100%,36% 64%,0 50%,36% 36%);transform:none;position:absolute}
#talkWin .tkPage .c1{top:7px;left:7px}#talkWin .tkPage .c2{top:7px;right:7px}#talkWin .tkPage .e1{bottom:7px;left:7px}#talkWin .tkPage .e2{bottom:7px;right:7px}
#talkWin .tkName{position:relative;inset:auto;height:auto;gap:10px;padding:0 0 6px;background:none;border:0;border-radius:0;box-shadow:none;color:var(--gold)}
#talkWin .tkName:after{content:"";position:absolute;inset:auto 0 0;height:1.5px;background:linear-gradient(90deg,#ffd170,#fdd89580,transparent)}
#talkWin .tkName em{background:none;box-shadow:none;width:13px;height:13px}
#talkWin .tkName em svg{color:var(--gold);width:15px;height:15px}
#talkWin .tkName small{padding-left:9px;line-height:1.1;border-left:1px solid #e6edffb8;font-size:14px;color:#b7daff}
#talkWin .tkName small:empty{display:none}
#talkWin .tkSay,#talkWin.lying .tkSay{min-height:2.8em;line-height:1.48;font-size:clamp(15px,2.05vw,19px);max-height:34vh;overflow:auto;touch-action:pan-y}
#talkWin .tkSay b{color:#ffce6c}#talkWin .tkSay .no b{color:transparent}
#talkWin .tkFoot{display:flex;align-items:center;justify-content:space-between;min-height:26px}
#talkWin .tkCount{color:#c0cce9;font-size:13px;font-variant-numeric:tabular-nums}
#talkWin .tkNext{position:static;display:flex;gap:7px;align-items:center;width:auto;height:auto;color:#b5dcff;background:none;animation:none;box-shadow:none;font-size:15px;font-weight:600}
#talkWin .tkNext svg{width:16px;height:16px;transform:rotate(-90deg);color:var(--gold)}
#talkWin.asking .tkNext{display:none}
#talkWin .tkShut{right:var(--edge);top:max(8px,env(safe-area-inset-top));background:#182044e8;color:white;border:1.5px solid var(--gold);box-shadow:0 3px 7px #131c3880}
#talkWin .tkAsk,#talkWin.lying .tkAsk,#talkWin.lying .tkAsk.many{right:var(--edge);gap:7px;overflow-y:auto;touch-action:pan-y;padding:3px;overscroll-behavior:contain}
#talkWin.lying .tkAsk.many{width:min(550px,54vw)}
#talkWin .tkAsk button,#talkWin.lying .tkAsk button{border:1px solid #a4c7ffab;border-radius:14px;background:var(--panel);box-shadow:inset 0 0 10px #5378ab33;color:white;text-shadow:none;gap:8px;padding:5px 9px;min-height:44px;line-height:1.34;font-size:15px;touch-action:pan-y}
#talkWin .tkAsk button.main{border-color:#ffdc8e;background:linear-gradient(115deg,#345999,#26356a);color:#ffe39d}
#talkWin .tkAsk em,#talkWin.lying .tkAsk em{background:none;box-shadow:none;color:var(--gold);width:22px;height:22px}
#talkWin .tkAsk em svg{width:18px;height:18px}
#talkWin.lying.asking .tkFoot{display:none}
#talkWin.lying.asking .tkSay{min-height:1.5em}
@media(max-height:360px){#talkWin.lying .tkPage{gap:4px;padding:7px 17px}#talkWin.lying .tkName b{font-size:17px}#talkWin.lying .tkSay{font-size:15px}}

@media(prefers-reduced-motion:reduce){#talkWin,${W}*{animation-duration:.01s!important;animation-delay:0s!important}}`}))
const win=$('div',{id:'talkWin',hidden:true});win.tabIndex=-1;win.setAttribute('role','dialog');win.setAttribute('aria-modal','true');win.setAttribute('aria-labelledby','tkWho')
win.innerHTML=`<div class="tkAsk" role="group" aria-label="คำตอบ"></div><section class="tkPage"><i class="c1"></i><i class="c2"></i><i class="e1"></i><i class="e2"></i><div class="tkName"><em></em><b id="tkWho"></b><small></small></div><p class="tkSay" aria-hidden="true"></p><div class="tkFoot"><span class="tkCount"></span><span class="tkNext"><span class="tkLabel"></span>${svg(P.down)}</span></div></section><p class="tkLive" aria-live="polite"></p><button type="button" class="tkShut" aria-label="จบการคุย">${svg(P.shut)}</button>`
document.body.append(win);const q=s=>win.querySelector(s),page=q('.tkPage'),say=q('.tkSay'),ask=q('.tkAsk'),live=q('.tkLive')
let who=null,now=null,line=0,timer=0,left=[],open=false,answers=false,token=0
const cut=(()=>{try{const s=new Intl.Segmenter('th',{granularity:'grapheme'});return t=>[...s.segment(t)].map(x=>x.segment)}catch{return t=>t.match(/[\s\S][\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\u0300-\u036f]*/g)||[]}})()
function snd(k){const s=api.sound&&api.sound();if(!s)return;const t=s.now(),v=who&&who.voice||640
 if(k==='pip')s.tone(t,.05,{type:'triangle',f0:v*(1+.16*random()),f1:v*(.94+.1*random()),gain:.045,attack:.004})
 else if(k==='leaf'){s.noise(t,.10,{type:'bandpass',f0:3600,f1:5200,q:.9,gain:.11,attack:.02})}
 else if(k==='open'){s.noise(t,.20,{type:'bandpass',f0:1800,f1:4600,q:.7,gain:.13,attack:.07});for(const [f,d] of [[1175,0],[1568,.08]])s.tone(t+d,.5,{type:'triangle',f0:f,f1:f*.998,gain:.06,attack:.004})}
 else if(k==='pick'){s.tone(t,.12,{type:'sine',f0:620,f1:1180,gain:.12,attack:.004});s.noise(t,.07,{type:'highpass',f0:5200,f1:3600,q:.8,gain:.06,attack:.01})}}
/* ---- one line: the whole text is laid out at once and becomes visible from the front, so no word jumps to the next row ---- */
function write([mood,text]){
 q('.tkCount').textContent=(line+1)+' / '+now.say.length
 q('.tkLabel').textContent=line+1<now.say.length?'ถัดไป':'จบการคุย'
 say.scrollTop=0
 clearTimeout(timer);token++;win.classList.remove('done','asking');say.textContent='';live.textContent=text.replace(/\*/g,'');left=[]
 text.split('*').forEach((t,i)=>{if(!t)return;const a=$(i%2?'b':'span'),b=$(i%2?'b':'span'),h=$('span',{className:'no'},b);b.textContent=t;say.append(a,h);left.push({a,b,h,c:cut(t),n:0})});who.mood(mood||'smile');if(calm.matches){all();return}timer=setTimeout(next,line||!open?60:420)}
let beat=0
function next(){const s=left[0];if(!s){who.hush();finish();return}const ch=s.c[s.n++];s.a.textContent=s.c.slice(0,s.n).join('');s.b.textContent=s.c.slice(s.n).join('');if(s.n>=s.c.length){s.h.remove();left.shift()}
 for(const x of ch)who.speak(x);if(!/\s/.test(ch)&&++beat%3===0)snd('pip');timer=setTimeout(next,/[.,!?…]/.test(ch)?190:/\s/.test(ch)?105:36)}
function all(){clearTimeout(timer);for(const s of left){s.a.textContent=s.c.join('');s.h.remove()}left=[];who.hush();finish()}
function finish(){win.classList.add('done');if(line>=now.say.length-1&&now.ask)choose()}
function choose(){if(answers)return;answers=true;win.classList.add('asking');ask.textContent='';ask.scrollTop=0;ask.classList.toggle('many',now.ask.length>2);now.ask.forEach((o,i)=>{const b=$('button',{type:'button',className:o.main?'main':''},$('em',{innerHTML:svg(P[o.icon]||P.chat)}),$('span',{textContent:o.text}));if(o.n)b.append($('span',{className:'n',textContent:o.n}));b.style.setProperty('--i',i);b.onclick=e=>{e.stopPropagation();if(!answers)return;snd('pick');const to=o.go();if(to)turn(to);else if(to===null)close()};ask.append(b)});seat()}
const seat=()=>{
 const closeBtn=q('.tkShut'),top=closeBtn.offsetTop+closeBtn.offsetHeight+6
 ask.style.bottom=(win.clientHeight-page.offsetTop+6)+'px'
 ask.style.maxHeight=max(0,page.offsetTop-top-6)+'px'
}
if(window.ResizeObserver)new ResizeObserver(()=>{if(open&&answers)seat()}).observe(page)
function turn(p){now=p;line=0;answers=false;ask.textContent='';write(p.say[0])}
function on(){if(!open||performance.now()-since<260)return;if(left.length){all();return}if(answers)return;if(line<now.say.length-1){line++;snd('leaf');write(now.say[line]);return}if(!now.ask)close()}
let since=0
function start(p){if(open)return;who=p;open=true;since=performance.now();win.classList.toggle('lying',innerWidth>innerHeight);win.classList.remove('out','done','asking');page.style.setProperty('--hue',p.hue||'#b3242f');q('#tkWho').textContent=p.name;q('.tkName small').textContent=p.title||'';q('.tkName em').innerHTML=svg(P[p.icon]||P.chat);say.textContent='';ask.textContent='';answers=false;win.hidden=false;api.opened&&api.opened(p);snd('open');win.focus({preventScroll:true});now=p.begin();line=0;write(now.say[0])}
// then: what comes right after (the mailbox) keeps the camera where it is
function close(then){if(!open)return;open=false;clearTimeout(timer);left=[];who.hush();win.classList.add('out');const w=who;if(win.contains(document.activeElement))document.activeElement.blur();setTimeout(()=>{if(!open){win.hidden=true;win.classList.remove('out')}},calm.matches?0:230);api.closed&&api.closed(w,then)}
win.addEventListener('click',on);q('.tkShut').addEventListener('click',e=>{e.stopPropagation();snd('leaf');close()})
for(const n of ['pointerdown','touchstart','wheel'])win.addEventListener(n,e=>e.stopPropagation(),{passive:true})
win.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close();else if((e.key==='Enter'||e.key===' ')&&e.target===win){e.preventDefault();on()}})
addEventListener('resize',()=>{if(open){win.classList.toggle('lying',innerWidth>innerHeight);if(answers)seat()}})
return {get isOpen(){return open},get who(){return who},open:start,close,get typing(){return left.length>0},skip:()=>left.length&&all()}}
