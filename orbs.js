/* The buttons under the right thumb and the walking stick under the left one on a phone, painted like a cartoon out of a fantasy book: a gold frame with a gem, a coloured enamel ground of its own for every button, a thick ink line round everything.
   Only the picture and its colours: size, place and what a button does stay as they were. A computer keeps its own bar and never sees this. */
(()=>{
const INK='#26123c',{sin,cos,PI,abs}=Math,D=PI/180,f=v=>+v.toFixed(1)
const at=(r,a,x=64,y=64)=>[f(x+r*cos(a*D)),f(y+r*sin(a*D))]
// a line along a circle
const arc=(r,a,b,x=64,y=64)=>`M${at(r,a,x,y)}A${r} ${r} 0 ${abs(b-a)>180?1:0} ${b>a?1:0} ${at(r,b,x,y)}`
// a cut through the air: a bow that is thin at its tail and full towards its head
const bow=(x,y,r,a,b,w,lead=.68,out=.42,n=36)=>{const O=[],I=[];for(let i=0;i<=n;i++){const u=i/n,t=u<lead?u/lead*.5:.5+(u-lead)/(1-lead)*.5,h=w*Math.pow(sin(PI*t),.85),q=a+(b-a)*u;O.push(at(r+h*out,q,x,y));I.push(at(r-h*(1-out),q,x,y))}return'M'+O.join('L')+'L'+I.reverse().join('L')+'Z'}
const star=(x,y,r,q=.24,n=4,turn=-90,un=0)=>{const P=[];for(let i=0;i<n*2;i++)P.push(at((i%2?r*q:r)*(1+un*sin(i*4.1)),turn+i*180/n,x,y));return'M'+P.join('L')+'Z'}
const rays=(n,r,w)=>{let s='';for(let i=0;i<n;i++){const a=i*360/n+8;s+=`M64 64L${at(r,a-w)}A${r} ${r} 0 0 1 ${at(r,a+w)}Z`}return s}
// a straight cut: a long thin leaf
const slit=(x,y,l,w,a)=>`<path d="M${-l} 0Q0 ${-w} ${l} 0Q0 ${w} ${-l} 0Z" transform="translate(${x} ${y})rotate(${a})"`
const line=(w=7)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"`
const grad=(id,s,k='x1=".25" y1="0" x2=".75" y2="1"')=>`<linearGradient id="${id}" ${k}>${s.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const disc=(id,a,b,c)=>`<radialGradient id="${id}" cx=".5" cy=".24" r=".86"><stop offset="0" stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`
// light, middle and deep of the enamel, and the gem
const HUE={hit:['#ffa06f','#ef3a30','#8d0f2e','#6fe7ff'],rush:['#b4fff4','#1cc8c4','#03607a','#ff8f6b'],sweep:['#e8ff8c','#6fcf23','#17701f','#ffe05a'],lift:['#a9dcff','#2c7cf4','#15309a','#ffd95a'],burst:['#f3adff','#a53bee','#48108f','#ff9a3c'],jump:['#fff6fb','#ff9cc6','#c23a84','#a8f0ff']}
const DEFS=grad('oG',[[0,'#fff8cf'],[.26,'#ffdf6b'],[.52,'#f7a928'],[.80,'#b55f10'],[1,'#ffcb5c']])+grad('oW',[[0,'#ffffff'],[.40,'#ffeb9a'],[1,'#ff9d2e']])+grad('oV',[[0,'#ffffff'],[.45,'#f2ffc4'],[1,'#a5ee3c']])+grad('oF',[[0,'#fff3a0'],[.45,'#ffbe2b'],[1,'#ff5f1a']],'x1=".5" y1="0" x2=".5" y2="1"')+grad('oL',[[0,'#ffb066'],[.55,'#e0692a'],[1,'#a83a1a']])+disc('oK','#c4f6ff','#35a9ff','#1540b4')+'<radialGradient id="oJ"><stop offset="0" stop-color="#5b8cff" stop-opacity=".22"/><stop offset=".66" stop-color="#3a5fe6" stop-opacity=".42"/><stop offset="1" stop-color="#1d2a9a" stop-opacity=".72"/></radialGradient>'+Object.entries(HUE).map(([k,h])=>disc('o_'+k,h[0],h[1],h[2])).join('')
 // a broad little sword, point upwards, its middle at 0
 +`<g id="oS"><path d="M-6 20H6V42H-6Z" fill="#7c3d1e" ${line()}/><path d="M-6 27 6 22V27L-6 32ZM-6 36 6 31V36L-6 41Z" fill="#d08a4e"/><circle cy="46" r="7.500" fill="url(#oG)" ${line()}/><circle cx="-2" cy="44" r="2.200" fill="#fff6c9"/><path d="M0-60 13.500-43 11.500 13H-11.500L-13.500-43Z" fill="#f8fcff" ${line()}/><path d="M0-60 13.500-43 11.500 13H0Z" fill="#93b9ec"/><path d="M-3.200-42H3.200V10H-3.200Z" fill="#cde1fb"/><path d="M-9.400-41-7-43-6.200 8H-8Z" fill="#fff"/><path d="M-26 10H26V21H-26Z" fill="url(#oG)" ${line()}/><circle cx="-27" cy="15.500" r="8" fill="url(#oG)" ${line()}/><circle cx="27" cy="15.500" r="8" fill="url(#oG)" ${line()}/><path d="M-27 11H27V20H-27Z" fill="url(#oG)"/><path d="M-30 11.500H30" stroke="#fff6c9" stroke-width="2.600" stroke-linecap="round"/><circle cy="15.500" r="10" fill="url(#oG)" ${line(5)}/><circle cy="15.500" r="5.800" fill="#38d0ff" stroke="${INK}" stroke-width="2.200"/><circle cx="-1.800" cy="13.600" r="1.900" fill="#fff"/></g>`
 // the boot with a wing, and the puff it leaves behind
 +`<g id="oT"><path d="M50 74C36 84 20 78 13 66 19 67 23 66 26 64 15 61 8 52 7 42 14 46 20 46 24 45 15 38 12 29 13 20 26 27 46 38 56 58Z" fill="#fff" ${line()}/><path d="M50 70C40 74 31 72 26 64M51 63C40 63 30 57 24 45" fill="none" stroke="#a9c6f2" stroke-width="4" stroke-linecap="round"/><path d="M48 32 76 27C75 42 77 50 82 56 92 60 106 62 107 77 107 82 105 84 101 84H51C46 68 49 50 48 32Z" fill="url(#oL)" ${line()}/><path d="M54 40C54 52 53 66 56 78H62C58 66 59 52 60 39Z" fill="#ffc98a" fill-opacity=".75"/><path d="M84 60C94 63 101 66 102 75" fill="none" stroke="#ffd9a8" stroke-width="4" stroke-linecap="round"/><path d="M47 82H104C110 82 110 94 103 94H76L72 90H66L63 94H51C44 94 44 82 47 82Z" fill="#5b2a1c" ${line()}/><path d="M43 24Q60 28 80 18L83 34Q63 44 44 39Z" fill="url(#oG)" ${line()}/><path d="M50 60 80 53" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M50 60 80 53" stroke="#ffd45e" stroke-width="5" stroke-linecap="round"/></g>`
 +`<path id="oP" d="M34 112C24 112 23 99 33 98 34 89 46 87 50 94 55 85 70 85 74 93 80 87 91 90 91 99 101 99 101 112 91 112Z" fill="#fff" ${line(6)}/>`
const gem=c=>`<path d="M64-1.500 73.500 7 64 17.500 54.500 7Z" fill="url(#oG)" ${line(5)}/><path d="M64 1.800 69.600 7 64 13.600 58.400 7Z" fill="${c}" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/><path d="M61 6.500 64 3.600 65.500 5.200 62.400 8Z" fill="#fff"/>`
const face=(k,ground,icon)=>`<svg class="orb" aria-hidden="true" viewBox="0 0 128 128"><circle class="drop" cx="64" cy="71" r="64" fill="#160925"/><circle cx="64" cy="64" r="64" fill="${INK}"/><circle cx="64" cy="64" r="60" fill="url(#oG)"/><path d="${arc(57.6,196,318)}" fill="none" stroke="#fffbe0" stroke-width="2.400" stroke-linecap="round"/><path d="${arc(57.4,18,150)}" fill="none" stroke="#7d3b08" stroke-opacity=".50" stroke-width="2.600"/><circle cx="64" cy="64" r="53" fill="${INK}"/><circle cx="64" cy="64" r="49.500" fill="url(#o_${k})"/>${ground}<path d="${arc(46,38,142)}" fill="none" stroke="${HUE[k][0]}" stroke-opacity=".70" stroke-width="3" stroke-linecap="round"/><path d="M21.500 49A46 46 0 0 1 106.500 49Q64 31 21.500 49Z" fill="#fff" fill-opacity=".32"/>${gem(HUE[k][3])}${icon}</svg>`
const sword=(x,y,a,s)=>`<use href="#oS" transform="translate(${x} ${y})rotate(${a})scale(${s})"/>`
const glint=(x,y,r)=>`<path d="${star(x,y,r)}" fill="#fff" ${line(4)}/>`
const wind=(d,w=7)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+7}" stroke-linecap="round" stroke-linejoin="round"/>`,air=(d,w=7,c='#fff')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const leaf=(x,y,a,s=1)=>`<path d="M-9 0Q0-8 9 0 0 8-9 0Z" transform="translate(${x} ${y})rotate(${a})scale(${s})" fill="#eaff9a" ${line(4.5)}/>`
// one wing, to the right of the middle
const FAN=`<path d="M66 84C84 92 104 84 112 70 106 71 102 70 99 68 110 63 117 53 118 41 111 46 105 46 101 45 110 38 114 28 113 18 98 26 78 38 68 60Z" fill="#fff" ${line(6.5)}/><path d="M74 80C84 82 93 79 99 70M76 71C87 70 97 63 102 49" fill="none" stroke="#9cc3f7" stroke-width="4.500" stroke-linecap="round"/>`
const G1='M22 44H49C62 44 63 27 52 26 45 26 42 33 47 36',G2='M27 86H78C93 86 93 105 81 104 74 103 73 96 79 94',G3='M16 65H34'
const ART={
 hit:()=>face('hit',`<path d="${rays(9,49.5,9)}" fill="#fff" fill-opacity=".12"/>`,
  `<path d="${bow(60,68,41,-208,22,18,.72)}" fill="url(#oW)" ${line(6.5)}/>`+sword(63,65,45,1)+glint(98,90,12)),
 rush:()=>face('rush',`<path d="M60 74H100M70 54H96" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>`,
  wind(G1)+wind(G2)+wind(G3)+air(G1)+air(G2)+air(G3)+sword(70,62,64,.84)),
 sweep:()=>face('sweep',`<path d="${arc(31,20,300)}" fill="none" stroke="#fff" stroke-opacity=".20" stroke-width="8"/>`,
  `<path d="${bow(64,65,37,52,338,15,.82)}" fill="url(#oV)" ${line(6.5)}/>`+sword(78,71,112,.72)+leaf(31,100,-35)+leaf(103,33,40,.9)),
 lift:()=>face('lift',`<path d="M17 80Q24 70 36 76 44 66 56 74 66 66 76 74 88 66 96 76 106 72 112 80 104 113 64 113.500 24 113 17 80Z" fill="#fff" fill-opacity=".26"/>`,
  `<g transform="translate(5 8)scale(.92)">${FAN}</g><g transform="translate(123 8)scale(-.92 .92)">${FAN}</g>`+sword(64,66,0,.82)),
 burst:()=>face('burst',`<path d="${rays(12,49.5,6)}" fill="#fff" fill-opacity=".14"/>`,
  `<path d="${star(64,65,47,.60,10,-72,.07)}" fill="url(#oF)" ${line(7)}/><path d="${star(64,65,29,.60,9,-60,.08)}" fill="#fff7cf"/>`+[-42,48].map(a=>slit(64,65,55,13,a)+` fill="#fff" ${line(7)}/>`).join('')+slit(64,65,55,13,-42)+` fill="#fff"/>`+[-42,48].map(a=>slit(64,65,44,5,a)+` fill="#ffc6ee"/>`).join('')+glint(64,65,17)),
 jump:()=>face('jump','',`<use class="gust" href="#oP"/><g transform="translate(9 7)scale(.88)"><use class="man" href="#oT"/></g>`)}
// ---- the walking stick: a compass one can see the grass through, and a round stone to push about on it
const tip=a=>`<g transform="rotate(${a} 100 100)"><path d="M100 14 120 41Q100 32 80 41Z" fill="url(#oG)" ${line(8)}/><path d="M100 19.500 111 34.500" stroke="#fff6c9" stroke-width="3" stroke-linecap="round" fill="none"/></g>`
const stud=a=>`<g transform="rotate(${a} 100 100)"><path d="M100-3 110 7.500 100 18 90 7.500Z" fill="url(#oG)" ${line(5.5)}/><path d="M100 1.500 105.800 7.500 100 13.500 94.200 7.500Z" fill="#6fe7ff" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/></g>`
const BASE=`<svg class="stickBase" aria-hidden="true" viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="url(#oJ)"/><path d="${star(100,100,56,.30,4,-45)}" fill="#fff" fill-opacity=".12"/><path d="${star(100,100,66,.26,4)}" fill="#fff" fill-opacity=".20"/><circle cx="100" cy="100" r="92.500" fill="none" stroke="${INK}" stroke-width="13.500"/><circle cx="100" cy="100" r="92.500" fill="none" stroke="url(#oG)" stroke-width="7.800"/><path d="${arc(94.4,198,252,100,100)}${arc(94.4,288,316,100,100)}" fill="none" stroke="#fffbe0" stroke-width="2.200" stroke-linecap="round"/>${[45,135,225,315].map(stud).join('')}${[0,90,180,270].map(tip).join('')}</svg>`
const KNOB=`<svg class="stickKnob" aria-hidden="true" viewBox="0 0 84 84"><circle cx="42" cy="47" r="42" fill="#160925" fill-opacity=".85"/><circle cx="42" cy="42" r="42" fill="${INK}"/><circle cx="42" cy="42" r="39" fill="url(#oG)"/><path d="${arc(36.8,196,318,42,42)}" fill="none" stroke="#fffbe0" stroke-width="2" stroke-linecap="round"/><circle cx="42" cy="42" r="33" fill="${INK}"/><circle cx="42" cy="42" r="30.200" fill="url(#oK)"/><path d="${arc(27.5,40,140,42,42)}" fill="none" stroke="#b9f1ff" stroke-opacity=".75" stroke-width="2.400" stroke-linecap="round"/><path d="${star(42,43,21,.31)}" fill="#fff" ${line(5)}/><path d="${[0,90,180,270].map(a=>`M42 43L${at(21,a-90,42,43)}L${at(6.5,a-45,42,43)}Z`).join('')}" fill="#9fcbfa"/><path d="M17 33A27 27 0 0 1 67 33Q42 21 17 33Z" fill="#fff" fill-opacity=".42"/></svg>`
const O='body:not(.pc) #skillArc#skillArc ',J='body:not(.pc) #joy#joy',edge=(w,c)=>[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1.35],[-.7,.7],[-1,0],[-.7,-.7]].map(([x,y])=>`${+(x*w).toFixed(3)}em ${+(y*w).toFixed(3)}em 0 ${c}`).join(',')
const CSS=`${O}button{border:0;border-radius:50%;background:none;box-shadow:0 .09em .17em .03em #1a0b2e8c;transition:transform .17s cubic-bezier(.3,2.2,.5,1),filter .1s,box-shadow .1s}
${O}.orb{display:block;width:100%;height:100%;overflow:visible;filter:none}
${O}button:active,${O}button.press{transform:translate(-50%,calc(-50% + .05em)) scale(.91);filter:brightness(1.16);box-shadow:0 .03em .09em #1a0b2e8c;transition-duration:.05s}
${O}.drop{transition:transform .1s}${O}button:active .drop,${O}button.press .drop{transform:translateY(-5px)}
${O}.cool:after{inset:9%;background:conic-gradient(#1a0b2edb var(--cd),#1a0b2e70 0);color:#fff;font:700 .44em/1 NineUI,system-ui,sans-serif;text-shadow:${edge(.075,INK)}}
${O}.edge:not(.cool) .orb{animation:orbReady .45s cubic-bezier(.2,1.6,.4,1)}@keyframes orbReady{0%{transform:scale(1.24);filter:brightness(1.8)}}
${O}#bBurst[data-n]:before{border:.09em solid ${INK};background:radial-gradient(circle at 42% 26%,#ffc04a,#ff5a24 52%,#d62318);color:#fff;text-shadow:${edge(.085,INK)}}
${O}#bBurst.ripe:not(.cool){animation:orbRipe 1.05s ease-in-out infinite}@keyframes orbRipe{50%{box-shadow:0 .03em .36em .15em #ffc24d}}
${O}.orb .man{transform-origin:64px 92px}${O}.orb .gust{transform-origin:64px 104px}
${J}{border-color:transparent;background:none;box-shadow:none}${J} .stickBase{position:absolute;inset:-3px;width:calc(100% + 6px);height:calc(100% + 6px);overflow:visible}${J} #knob{position:relative;background:none;will-change:transform}${J} .stickKnob{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
@media(prefers-reduced-motion:reduce){${O}.orb,${O}#bBurst.ripe:not(.cool){animation:none}}`
function dress(){const arc=document.getElementById('skillArc');if(!arc)return
 const st=document.createElement('style');st.id='orbs';st.textContent=CSS;document.head.append(st)
 const box=document.createElement('div');box.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`;arc.before(box.firstChild)
 for(const [k,id] of [['hit','hit'],['rush','bRush'],['sweep','bSweep'],['lift','bLift'],['burst','bBurst'],['jump','bJump']]){const b=document.getElementById(id),old=b&&b.querySelector('svg');if(old)old.outerHTML=ART[k]()}
 const joy=document.getElementById('joy'),knob=document.getElementById('knob');if(joy&&knob){joy.querySelector('svg').outerHTML=BASE;knob.innerHTML=KNOB}}
if(window.document&&!window.ORBS_BARE)dress()
window.ORBS={ART,DEFS,HUE,CSS,BASE,KNOB}
})()
