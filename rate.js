/* How many pictures a second this phone shows: a small plate under the map, there all the time while one plays. Only pictures of the world that were really drawn are counted;
   while a window covers the world nothing is. A touch opens the last ten seconds, and from there the long test (power.js). Phones only.
   window.makeRate(api) -> {tick,beat,on,set,close,now} */
window.makeRate=function(api){
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},{min,max,round}=Math,KEY='romu.rate',HALF=500,KEPT=20,HITCH=100
const FONT='NineUI,system-ui,sans-serif',plate=(cut,a,b)=>`clip-path:polygon(${cut}px 0,calc(100% - ${cut}px) 0,100% ${a},100% ${b},calc(100% - ${cut}px) 100%,${cut}px 100%,0 ${b},0 ${a})`
const css=`
#rate{position:fixed;z-index:7;left:auto;bottom:auto;right:calc(var(--sr) + var(--map)/2 - 44px);top:calc(var(--st) + var(--map) + 2px);width:88px;height:38px;aspect-ratio:auto;margin:0;padding:6px 0 0;border:0;border-radius:0;background:none;box-shadow:none;display:flex;align-items:flex-start;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#rate:active{background:none;filter:brightness(1.250)}#rate:focus-visible{outline:2px solid #ffe39a;outline-offset:-3px}#rate[hidden],#rateCard[hidden]{display:none!important}
.rtP{position:relative;isolation:isolate;display:flex;align-items:center;gap:5px;height:21px;padding:0 12px 0 11px;color:#fff;font:600 14px/21px ${FONT};text-shadow:0 1px 2px #041030;white-space:nowrap;filter:drop-shadow(0 0 3px #2f9bff80)}.rtP:before,.rtP:after{content:"";position:absolute;inset:0;z-index:-2;background:#8fd6ffc4;${plate(7,'50%','50%')}}.rtP:after{inset:1px;z-index:-1;background:linear-gradient(#143566f2,#0a1b3df2);${plate(6.5,'50%','50%')}}
.rtP b{min-width:1.180em;text-align:right;font-weight:700}.rtP small{font:600 11px/21px ${FONT};letter-spacing:.03em;color:#b5dcff}.rtDot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--c,#7f93b5);box-shadow:0 0 0 1.500px #061230,0 0 6px var(--c,#0000)}
.rtA{--c:#7fe35e}.rtB{--c:#ffc93c}.rtC{--c:#ff6b57}
#rateCard{position:fixed;z-index:9;left:auto;bottom:auto;right:calc(var(--sr) + var(--map) + 13px);top:calc(var(--st) + 57px);width:258px;padding:9px 13px 9px;isolation:isolate;color:#e6f2ff;font:400 12.500px/1.350 ${FONT};filter:drop-shadow(0 0 4px #2f9bff80) drop-shadow(0 5px 9px #04102e80);animation:rtIn .18s ease-out}@keyframes rtIn{0%{opacity:0;transform:translateY(-6px)}}#rateCard:before,#rateCard:after{content:"";position:absolute;inset:0;z-index:-2;background:#8fd6ffb3;${plate(9,'9px','calc(100% - 9px)')}}#rateCard:after{inset:1px;z-index:-1;background:linear-gradient(#123160f5,#0a1b3df5)}
.rtTop{display:grid;grid-template-columns:78px 1fr;column-gap:8px;align-items:end}.rtBig{display:flex;align-items:baseline;gap:4px;font:700 29px/1 ${FONT};color:#fff}.rtBig small{font:600 13px/1 ${FONT};color:#b5dcff}.rtHow{display:flex;align-items:center;gap:6px;margin-top:3px;font-weight:600;font-size:13px;line-height:1.250;color:#fff;white-space:nowrap}#rateCard canvas{display:block;width:146px;height:46px}
.rtNums{display:flex;justify-content:space-between;margin:6px 0 0;padding-top:4px;border-top:1px solid #8fd6ff40;white-space:nowrap;color:#b9d3f2}.rtNums span{display:flex;align-items:center;gap:5px}.rtNums b{font-weight:600;font-size:14px;color:#fff;font-variant-numeric:tabular-nums}.rtNums i{width:7px;height:9px;border-radius:2px 2px 0 0;background:#ffc93c}
.rtFoot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;min-height:29px}.rtFoot p{margin:0;font-size:12px;line-height:1.350;color:#b9d3f2;text-wrap:pretty}
#rateCard button{position:relative;inset:auto;aspect-ratio:auto;margin:0;border:0;color:#fff;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#rateCard .rtTest{flex:none;display:block;width:auto;height:29px;padding:0 13px;border-radius:9px;background:linear-gradient(#2a6fd6,#12408f);box-shadow:inset 0 0 0 1.300px #8fd6ff,0 2px 5px #04102e80;font:600 13px/29px ${FONT};white-space:nowrap}#rateCard .rtTest:after{content:"";position:absolute;inset:-7px -4px -8px}#rateCard .rtTest:active{filter:brightness(1.200)}
#rateCard .rtShut{position:absolute;right:-9px;top:-11px;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;background:none;box-shadow:none}#rateCard .rtShut svg{width:26px;height:26px;padding:6px;border-radius:50%;background:#12305f;box-shadow:0 0 0 1.300px #8fd6ff,0 2px 5px #04102e99}
.tall #rate,.pc #rate,.vista #rate,.gated #rate,.loading #rate,.tall #rateCard,.pc #rateCard,.vista #rateCard,.gated #rateCard,.loading #rateCard{display:none!important}
@media(max-width:640px){#rateCard{right:calc(var(--sr) + var(--map) + 34px)}}
/* the table of the long test: all of it has to stand on a phone that is lying down */
.wide #benchCard>div{max-width:min(520px,100%);padding:9px 16px 10px}.wide #benchCard h3{margin:0 0 2px;font-size:16px}.wide #benchCard td,.wide #benchCard th{padding:2px 4px;line-height:1.450}.wide #benchCard small{margin-top:4px;font-size:11.500px;line-height:1.300}.wide #benchCard button{min-height:36px;margin-top:6px;padding:5px 26px}body #benchCard:not(.run)>div{box-sizing:border-box;display:flex;flex-direction:column;max-height:calc(100% - 2px);overflow:hidden;min-height:0}
body #benchCard:not(.run){grid-template-rows:minmax(0,1fr);padding: max(6px,env(safe-area-inset-top)) 12px max(6px,env(safe-area-inset-bottom))}
body #benchCard:not(.run) section{min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
body #benchCard:not(.run) button,body #benchCard:not(.run) h3{flex:none}
.wide #benchCard:not(.run) td,.wide #benchCard:not(.run) th{padding:1px 4px;line-height:1.3}
#benchCard footer{display:flex;justify-content:center;gap:10px;flex:none}
body #benchCard footer button{margin:5px 0 0;min-height:38px;padding:4px 14px}
body #benchCard .quickStatus{color:#ffdc88;text-align:center;flex:none;font-size:12px}
#benchCard .quickStatus:empty{display:none}
.wide #benchCard.run>div{padding:8px 16px}
@media(prefers-reduced-motion:reduce){#rateCard{animation:none}}`
document.head.append(el('style',{textContent:css}))
const big=[],num=()=>{const b=el('b',{textContent:'–'});big.push(b);return b}
const chip=el('button',{id:'rate',type:'button'},el('span',{className:'rtP'},el('i',{className:'rtDot'}),num(),el('small',{textContent:'FPS'})));chip.setAttribute('aria-haspopup','dialog');chip.setAttribute('aria-expanded','false');chip.setAttribute('aria-controls','rateCard')
const how=el('span'),mark=el('i'),graph=el('canvas'),mean=el('b'),least=el('b'),hitch=el('b'),note=el('p'),test=el('button',{type:'button',className:'rtTest',textContent:'วัดละเอียด'}),shut=el('button',{type:'button',className:'rtShut',innerHTML:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="m4 4 16 16M20 4 4 20"/></svg>'});shut.setAttribute('aria-label','ปิด')
const card=el('section',{id:'rateCard',hidden:true},el('div',{className:'rtTop'},el('div',{},el('div',{className:'rtBig'},num(),el('small',{textContent:'FPS'})),el('div',{className:'rtHow'},el('i',{className:'rtDot'}),how)),graph),
 el('div',{className:'rtNums'},el('span',{},'เฉลี่ย',mean),el('span',{},mark,'ต่ำสุด',least),el('span',{},'สะดุด',hitch,'ครั้ง')),el('div',{className:'rtFoot'},note,test),shut);card.setAttribute('role','dialog');card.setAttribute('aria-label','ความลื่นของภาพ 10 วินาทีล่าสุด')
let on=true;try{on=localStorage.getItem(KEY)!=='0'}catch{}
chip.hidden=!on;document.body.append(chip,card)
/* ---- counting: the time between one picture of the world and the next. L: the last half seconds, the newest at the end ---- */
let at=0,last=0,drawn=false,idle=0,n=0,sum=0,bad=0,longest=0,shown='',L=[]
function tick(now){if(!on)return;at=now===undefined?performance.now():now;if(!drawn){last=0;if(++idle===12)close()}else idle=0;drawn=false}
function beat(){if(!on)return;drawn=true;if(last){const g=at-last;if(g>0&&g<1500){n++;sum+=g;longest=max(longest,g);if(g>HITCH)bad++;if(sum>=HALF){L.push({f:n*1000/sum,ms:sum,n,bad,longest});if(L.length>KEPT)L.shift();n=sum=bad=longest=0;paint()}}}last=at}
const rate=q=>{let a=0,b=0;for(const x of q){a+=x.n;b+=x.ms}return b?a*1000/b:0},fit=f=>min(api.goal(),round(f)),now=()=>L.length?fit(rate(L.slice(-2))):0
// what the phone gives out evenly, and it is thirty although sixty were asked for: iPhones do that when they save power
const held=()=>api.goal()>30&&L.length>=8&&L.every(x=>x.f>28.6&&x.f<31.2&&x.longest<46)
function paint(){const f=now(),k=f/api.goal(),c=k>=.9?'rtA':k>=.7?'rtB':'rtC',t=f+c;if(t!==shown){shown=t;for(const b of big)b.textContent=f;chip.firstChild.className='rtP '+c;card.className=c;how.textContent=c==='rtA'?'ลื่นดี':c==='rtB'?'พอเล่นได้':'กระตุก';chip.setAttribute('aria-label','เฟรมต่อวินาที '+f+' '+how.textContent+' แตะเพื่อดูละเอียด')}if(!card.hidden)more()}
function more(){if(!L.length)return;const low=L.reduce((a,x,i)=>x.f<L[a].f?i:a,0);mean.textContent=fit(rate(L));least.textContent=fit(L[low].f);hitch.textContent=L.reduce((a,x)=>a+x.bad,0);const apart=L[low].f<rate(L)*.92;mark.hidden=!apart;const peak=round(L.reduce((a,x)=>max(a,x.longest),0));const s=held()?'นิ่งที่ 30 พอดี เครื่องอาจเปิดโหมดประหยัดพลังงานอยู่':api.about()+' · เฟรมนานสุด '+peak+' ms';if(note.textContent!==s)note.textContent=s;draw(apart?low:-1)}
/* ---- ten seconds as twenty columns; the lowest one is marked, and a dashed line shows what was asked for ---- */
function draw(low){const D=min(3,devicePixelRatio||1),w=146,h=46,g=graph.getContext('2d'),goal=api.goal(),left=20,base=h-1,top=8,W=(w-left+2)/KEPT-2,y=f=>base-(base-top)*min(1.02,f/goal);if(graph.width!==round(w*D)){graph.width=round(w*D);graph.height=round(h*D)}g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h)
 for(let i=0;i<L.length;i++){const x=left+(KEPT-L.length+i)*(W+2),t=min(y(L[i].f),base-2),r=min(2,W/2);g.beginPath();g.moveTo(x,base);g.lineTo(x,t+r);g.quadraticCurveTo(x,t,x+r,t);g.lineTo(x+W-r,t);g.quadraticCurveTo(x+W,t,x+W,t+r);g.lineTo(x+W,base);g.closePath();g.fillStyle=i===low?'#ffc93c':'#59b4f5';g.fill()}
 g.fillStyle='#8fd6ff59';g.fillRect(left,base,w-left,1);g.strokeStyle='#cfe6ff';g.globalAlpha=.75;g.lineWidth=1.2;g.setLineDash([5,3.5]);g.beginPath();g.moveTo(left,y(goal));g.lineTo(w,y(goal));g.stroke();g.setLineDash([]);g.globalAlpha=1;g.fillStyle='#cfe6ff';g.font='600 11px '+FONT;g.textAlign='right';g.textBaseline='middle';g.fillText(goal,left-4,y(goal)+.5)}
/* ---- opening and closing. The game goes on beside it ---- */
function open(){if(!card.hidden){close();return}if(api.busy())return;card.hidden=false;chip.setAttribute('aria-expanded','true');paint();more()}
function close(){if(card.hidden)return;card.hidden=true;chip.setAttribute('aria-expanded','false')}
for(const e of [chip,card])e.addEventListener('pointerdown',v=>v.stopPropagation())
chip.onclick=()=>{open();chip.blur()};shut.onclick=close
test.onclick=()=>{if(!api.testReady()){test.textContent='รอสักครู่…';setTimeout(()=>test.textContent='วัดละเอียด',1500);return}close();api.test()}
return {tick,beat,close,get on(){return on},set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0')}catch{}chip.hidden=!on;if(!on)close();last=0;n=sum=bad=longest=0;L=[];shown='';for(const b of big)b.textContent='–'},get now(){return now()},_:{L:()=>L,held}}}
