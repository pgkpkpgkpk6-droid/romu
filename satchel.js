// Mobile bag. The underlying bag owns all items, actions and saves.
(()=>{
const make=window.makeBag;if(!make)return
const {floor,min,max,hypot}=Math
/* ---- stuffs: a pebbled hide, a twill, a laid paper; made once, small, and they repeat without a seam ---- */
const sheet=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
const HIDE=(()=>{const N=128,c=sheet(N),g=c.getContext('2d'),d=g.createImageData(N,N),P=[];for(let i=0;i<300;i++)P.push([rnd()*N,rnd()*N,rnd()]);const B=16,cell=Array.from({length:64},()=>[]);for(const p of P)cell[floor(p[1]/B)*8+floor(p[0]/B)].push(p)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=99,b=99,t=0;const cx=floor(x/B),cy=floor(y/B);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)for(const p of cell[(cy+j&7)*8+(cx+i&7)]){let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);dx=min(dx,N-dx);dy=min(dy,N-dy);const l=hypot(dx,dy);if(l<a){b=a;a=l;t=p[2]}else if(l<b)b=l}
  const edge=max(0,1-(b-a)/1.9),up=max(0,1-a/5)*.5,i=(y*N+x)*4,v=up*.42+(t-.5)*.16-edge*.36;d.data[i]=d.data[i+1]=d.data[i+2]=v>0?255:20;d.data[i+3]=min(255,Math.abs(v)*140)}g.putImageData(d,0,0);return c})()
const TWILL=(()=>{const c=sheet(12),g=c.getContext('2d');for(let y=0;y<12;y++)for(let x=0;x<12;x++){const k=(x+y*2)%6;g.fillStyle=k<2?'#ffffff16':k<4?'#0000000a':'#0000001c';g.fillRect(x,y,1,1)}return c})()
window.realmStuff={twill:TWILL.toDataURL(),hide:HIDE.toDataURL()} // cloth and leather, for the other windows
document.head.append(Object.assign(document.createElement('style'),{id:'satchel',textContent:`html #bagWin{background:#356ca5 url(winter89.webp) center/cover;isolation:isolate;padding:0;z-index:840}
html #bagWin .still,html #bagWin .sky,html #bagWin .dialBox,html #bagWin .crest,html #bagWin .bagCard:before{display:none}
html #bagWin .bagCard{display:block;width:100%;height:100%;margin:0;padding:0;background:url(winter89.webp) center/100% 100% no-repeat;border:none;border-radius:0;box-shadow:none;animation:none;container-type:size;--f:clamp(12px,min(2vw,3.65vh),25px)}
html #bagWin .bagTop{position:absolute;inset:0 0 auto;height:11%;padding:0;z-index:5;pointer-events:none}
html #bagWin .bagShut,html #bagWin .turn89{position:absolute;inset:auto;left:max(2%,env(safe-area-inset-left));display:grid;place-items:center;width:clamp(36px,min(5.5vw,9vh),79px);aspect-ratio:1;height:auto;border:2px solid #fff;border-radius:50%;background:linear-gradient(#60caff,#1282e7);box-shadow:0 2px 4px #0e266c94,inset 0 2px 4px #d0ffff;pointer-events:auto}
html #bagWin .bagShut svg{width:62%;height:62%}
html #bagWin #bagTitle{position:absolute;left:calc(max(2%,env(safe-area-inset-left)) + clamp(36px,min(5.5vw,9vh),79px) + 1.4%);font-size:calc(var(--f)*1.78);font-weight:900;line-height:1.5;paint-order:stroke fill;-webkit-text-stroke:.19em #14194a;text-shadow:0 .12em #14194a}
html #bagWin .purse,html #bagWin .bagTop small{position:absolute;right:14%;top:2.2vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(#1b559f,#092766);border:1px solid #90ccff;box-shadow:0 2px 3px #13478b70;color:#fff;font-size:var(--f);font-weight:800;border-radius:20px;height:5.8vh;min-height:21px;padding:0 1.4%;margin:0}
html #bagWin .purse{right:28%;min-width:13%}
html #bagWin .bagTop small{min-width:12%}
html #bagWin .bagTop small:before{content:"✦";color:#6eeaff;margin-right:5px}
html #bagWin .purse img{height:120%;width:auto}
html #bagWin .stage{position:absolute;left:0;top:0;width:55%;height:100%;border:0;box-shadow:none;background:none;overflow:visible;margin:0}
html #bagWin .stage canvas{width:73%;height:99%;left:51%;top:-1%;filter:drop-shadow(0 2px 2px #64365042)}
html #bagWin .who{bottom:1.6%;gap:3px}
html #bagWin .who span{font-size:clamp(10px,1.4vw,16px);color:#fff7e6;background:#68041fd9;padding:2px 8px}
html #bagWin .stage .worn{inset:auto;width:clamp(34px,min(7.45vw,13.3vh),116px);height:auto;aspect-ratio:1;background:linear-gradient(155deg,#2a89ec,#76ecff);border:2px solid white;border-radius:20%;box-shadow:0 0 0 1px #f59427,inset 0 0 10px #fff8,0 3px 5px #27479070;color:white}
html #bagWin .stage .worn.full{background:radial-gradient(ellipse at top,#e7fdff,#69e1ff 62%,#4694f4)}
html #bagWin .worn img,html #bagWin .worn svg{position:absolute;width:92%;height:92%;object-fit:contain}
html #bagWin .worn svg{width:57%;height:57%}
html #bagWin .turn89{top:86%;transform:translate(-50%,-50%);background:linear-gradient(#fc3448,#ab001e);font:bold clamp(24px,4vw,60px)/1 system-ui;box-shadow:inset 0 2px 4px #ffb89f,0 2px 3px #9b191e;color:white}
html #bagWin .kinds,html #bagWin .cells,html #bagWin .tell{position:absolute;left:57%;width:40%;padding:0;margin:0;gap:1.4%;border:0;box-shadow:none;min-height:0}
html #bagWin .kinds{top:14.7%;height:6.8%}
html #bagWin .kinds button{min-height:0;font-size:0;height:100%;color:#c0162b;background:linear-gradient(#fff,#ffecca);border-radius:3vh;box-shadow:0 2px 2px #c48660,inset 0 0 0 1.5px white;gap:0}
html #bagWin .kinds button[aria-checked=true],html #bagWin .tell h3{background:linear-gradient(#fe3446,#c4091f 50%,#9b0017 51%,#dc1322);box-shadow:inset 0 0 0 1.5px #ffdb84,0 2px 3px #9a4b39;color:white}
html #bagWin .kinds svg{display:block;width:52%;height:72%;stroke-width:2.6}
html #bagWin .cells{top:22.6%;height:58%;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:23.65%;gap:1.8% 1.4%;padding:3px;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#c1524566 transparent}
html #bagWin .cells .cell{aspect-ratio:auto;width:100%;height:100%;min-height:0;min-width:0;overflow:visible;border-radius:2vh;background:linear-gradient(150deg,#f1e5fc,#fff4f5);box-shadow:inset 0 0 0 1px #d6b4dc,inset 0 0 0 3px #fff;touch-action:pan-y}
html #bagWin .cells button.cell{background:radial-gradient(ellipse at 45% 80%,#fff4ff,#eac8ff 62%,#b5adff);box-shadow:inset 0 0 0 1px #bc86e6,inset 0 0 0 3px #fffc,0 1px 2px #9866a677}
html #bagWin .cells button.cell:nth-child(3n){background:radial-gradient(ellipse at 45% 80%,white,#8febff);box-shadow:inset 0 0 0 1px #57c8ed,inset 0 0 0 3px #fffd}
html #bagWin .cells button.cell[aria-pressed=true],html #bagWin .stage .worn[aria-pressed=true]{background:radial-gradient(ellipse,#fff9c4,#ffc109 75%,#f9820b);outline:none;box-shadow:inset 0 0 0 2px #ff9900,inset 0 0 0 3px white,0 1px 3px #bd6e15}
html #bagWin button.cell[aria-pressed=true]:after{content:'✓';position:absolute;right:-2px;top:-2px;display:grid;place-items:center;width:clamp(15px,2.8vw,32px);aspect-ratio:1;border:1.5px solid white;border-radius:50%;background:#ffae00;color:white;font-weight:900;font-size:var(--f);box-shadow:0 1px 2px #ac5115}
html #bagWin .cell img{position:absolute;width:90%;height:90%;object-fit:contain;filter:drop-shadow(0 2px 2px #41176840)}
html #bagWin .tell{top:82.7%;height:9.3%;display:flex;align-items:stretch;background:none}
html #bagWin .tell>img,html #bagWin .tell>.none,html #bagWin .tell h3 span,html #bagWin .tell p{display:none}
html #bagWin .tell h3,html #bagWin .tell button.doit{flex:1;display:flex;justify-content:center;align-items:center;min-height:0;text-align:center;font-size:var(--f);font-weight:850;border-radius:9vh;margin:0;line-height:1.1}
html #bagWin .tell h3{flex:1.13;padding:0 7% 0 2%;cursor:pointer}
html #bagWin .tell button.info89{position:absolute;left:44%;width:10%;height:100%;color:white;font-size:var(--f);font-weight:bold}
html #bagWin .tell:not(:has(.doit)) .info89{left:89%}
html #bagWin .tell button.doit{background:linear-gradient(#fff791,#ffda06 52%,#ffb307);box-shadow:inset 0 0 0 1px #fa930e,inset 0 0 0 3px #fffba2,0 2px 3px #ba7346;color:#28194b;font-size:calc(var(--f)*1.19)}
html #bagWin .tell button.doit:disabled{filter:saturate(.4)}
html #bagWin .tell.expanded p{position:absolute;display:block;bottom:111%;width:100%;padding:10px;max-height:40vh;overflow:auto;touch-action:pan-y;background:#fff8eefa;border:2px solid #da9d42;border-radius:14px;box-shadow:0 5px 18px #44112f66;color:#461728;font-size:clamp(13px,1.8vw,19px)}
html #bagWin .tell.expanded h3 span{display:none}
html #bagWin button:active{filter:brightness(1.15)}
@media (orientation:portrait){
html #bagWin .bagCard{background-size:181% 54%;background-position:0 0;background-color:#94c5ef;--f:15px}
html #bagWin .bagCard:before{display:block;position:absolute;inset:48% 0 0;width:auto;height:auto;border-radius:0;background:url(winter89.webp) right bottom/218% 115% no-repeat;pointer-events:none;transform:none}
html #bagWin .stage{width:98%;height:49%;top:3%}
html #bagWin .stage .worn{width:min(13vw,7vh)}
html #bagWin .bagTop{height:8%}html #bagWin .purse{right:24%;top:1.7vh;height:4vh}html #bagWin .bagTop small{right:3%;top:1.7vh;height:4vh}
html #bagWin #bagTitle{font-size:20px}
html #bagWin .kinds,html #bagWin .cells,html #bagWin .tell{left:6%;width:87%}
html #bagWin .kinds{top:51%;height:5%}html #bagWin .cells{top:57%;height:31%}html #bagWin .tell{top:89%;height:6.8%}
html #bagWin .turn89,html #bagWin .bagShut{width:36px}
html #bagWin .who{bottom:6%}
}
html #bagWin .bagTop{min-height:46px}
html #bagWin .tell button.doit{height:100%}
html #bagWin button.turn89{line-height:1}
html #bagWin .bagShut{top:50%;transform:translateY(-50%)}
html #bagWin .kinds button{border-radius:2vh}
html #bagWin .tell.expanded h3 span{display:block;position:absolute;bottom:calc(111% + 5px);left:10px;transform:translateY(0);z-index:2}
html #bagWin .tell.expanded p{padding-bottom:25px}
@media(orientation:portrait){
html #bagWin #bagTitle{left:15%}
html #bagWin .bagCard:before{inset:46% 0 0;background-size:218% 110%}
html #bagWin .who{bottom:9%}
html #bagWin .purse,html #bagWin .bagTop small{font-size:13px}
}

html #bagWin .stage button.worn{
 width:clamp(34px,min(7.45vw,14.5vh),145px);border-radius:19%;border:1.5px solid #ffcb55;
 background:radial-gradient(ellipse at bottom,#7edfff,#258ee7 57%,#064399);
 box-shadow:0 2px 4px #381a5177,0 0 0 1px #ad5718,inset 0 0 0 1.6px #fff,inset 0 0 6px 2px #baf4ff;
}
html #bagWin .stage button.worn:before{content:"❄";position:absolute;top:5%;right:8%;font:normal clamp(8px,2.6vh,22px)/1 sans-serif;color:white;text-shadow:0 0 3px white}
html #bagWin .stage button.worn:after{content:"✦";position:absolute;left:8%;top:10%;font:normal clamp(8px,2.4vh,20px)/1 sans-serif;color:white;text-shadow:0 0 3px #fff;pointer-events:none}
html #bagWin .stage button.worn img,html #bagWin .cells button.cell img{width:92%;height:92%;object-fit:contain;filter:drop-shadow(0 1px 1px #29194b80)}
html #bagWin .stage button.worn:not(.full) img{opacity:.54;filter:grayscale(.85) brightness(1.35);width:74%;height:74%}
html #bagWin .stage button.worn[aria-pressed=true]{background:radial-gradient(#fffa9e,#ffab00 80%);box-shadow:0 0 0 2px #fff,inset 0 0 0 1px #fff,0 0 10px #ff9800}
html #bagWin .cells button.cell:not([aria-pressed=true]){background:radial-gradient(ellipse at bottom,#fff4fb,var(--bg90,#d3bcff) 80%);box-shadow:inset 0 0 0 1px var(--rim90,#a187dd),inset 0 0 0 3px white,inset 0 0 8px #fff,0 2px 2px #34255550}
html #bagWin .cell[data-r=common]{--bg90:#b9d4ff;--rim90:#77a2ff}
html #bagWin .cell[data-r=good]{--bg90:#79e4f6;--rim90:#1ab6ea}
html #bagWin .cell[data-r=rare]{--bg90:#83b2ff;--rim90:#396eff}
html #bagWin .cell[data-r=legend]{--bg90:#ffcb46;--rim90:#ff8200}
html #bagWin .cells button.cell:before{content:"✦";position:absolute;left:9%;top:41%;font:normal clamp(9px,2.6vh,26px)/1 sans-serif;color:white;text-shadow:0 0 5px white}
@media(orientation:portrait){html #bagWin .stage button.worn{width:min(14vw,7vh)}}

html #bagWin .stage button.worn{width:min(7vw,13.5vh,144px)}
html #bagWin .stage canvas{height:93%;width:68%;top:4%}
@media(orientation:portrait){
html #bagWin .stage button.worn{width:min(14vw,6.5vh)}
html #bagWin .stage canvas{height:85%;width:64%;top:12%}
}

html #bagWin .stage .worn{font:700 clamp(10px,min(1.5vw,3vh),19px)/1.2 NineUI,sans-serif;color:white;text-shadow:0 1px 3px #132964}
html #bagWin .stage .worn[aria-pressed=true]{color:#652500;text-shadow:0 1px 2px white}
@media(orientation:portrait){html #bagWin .stage .who{top:9%;bottom:auto}html #bagWin .stage button.worn:before,html #bagWin .stage button.worn:after{font-size:9px}html #bagWin .stage .worn{font-size:11px}}
`}))
})()
