/* The phone's front door: the living picture with the name of the game, the choice of a server and the road into town.
   Only phones see it; a computer keeps the page it had. Accounts, saves and passwords stay where they were, in gate.js.
   Order: a painting with a long bar while the game loads, the living title, the account window, server and map, the painting of that map with the long bar.
   window.realmDoor -> {boot(p,text), title(go,who), form(win,typing), close(), servers(status), map, road(where,work)} */
(()=>{
const phone=()=>!(matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth>=900&&innerHeight>=520)
if(!phone()||!window.BOOTART)return
const $=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},wait=ms=>new Promise(q=>setTimeout(q,ms)),{min,max,round}=Math
let ART=null;const BOOT=window.BOOTART,GOLD='linear-gradient(#fff3c4,#ffd76a 45%,#e79a22 55%,#b9660f)'
const css=`
#door{position:fixed;inset:0;z-index:39;overflow:hidden;background:#120c33;transition:opacity .45s;touch-action:manipulation;user-select:none;-webkit-user-select:none;font-family:NineUI,system-ui,sans-serif}#door[hidden],#road[hidden]{display:none}
#door>canvas,#door>.first{position:absolute;inset:0;width:100%;height:100%}#door>.first{object-fit:cover;transition:opacity .5s}#door>canvas{opacity:0;transition:opacity .5s}#door.up>canvas{opacity:1}
#doorDim{position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(#15103a00,#15103a5c 55%,#120d33b8);transition:opacity .4s}#door.form #doorDim{opacity:.55;height:60%}
#doorLogo{position:absolute;margin:0;left:50%;top:0;width:var(--w,300px);transform:translate(-50%,var(--y,60px));transition:width .5s cubic-bezier(.3,.9,.3,1),transform .5s cubic-bezier(.3,.9,.3,1),opacity .25s,left .5s;filter:drop-shadow(0 5px 14px #0b1c5e73)}#doorLogo.land{left:73%}
#doorLogo img{display:block;width:100%;animation:doorUp .8s .15s cubic-bezier(.2,1.5,.4,1) both}#doorLogo:after{content:'';position:absolute;inset:0;-webkit-mask:var(--m) 0 0/100% 100%;mask:var(--m) 0 0/100% 100%;background:linear-gradient(105deg,#fff0 43%,#ffffffc9 50%,#fff0 57%) 160% 0/260% 100% no-repeat;animation:doorShine 5.5s 1.4s ease-in-out infinite}
#door.typing #doorLogo{opacity:0}@keyframes doorUp{0%{opacity:0;transform:translateY(-26px) scale(.86)}}@keyframes doorShine{0%,62%{background-position:160% 0}100%{background-position:-60% 0}}
#doorFoot{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 26px);display:grid;justify-items:center;gap:9px;color:#fff;text-align:center;transition:opacity .3s,transform .3s;pointer-events:none}#door.form #doorFoot{opacity:0;transform:translateY(20px)}#doorFoot.land{left:46%}
#doorTap{display:flex;align-items:center;gap:12px;font-weight:600;font-size:21px;line-height:1.4;text-shadow:0 0 2px #1b1250,0 2px 0 #1b1250,0 0 12px #3b2f9acc;animation:doorTap 1.9s ease-in-out infinite}#doorTap:before,#doorTap:after{content:'';width:52px;height:2px;background:linear-gradient(90deg,#ffe08a00,#ffe08a);box-shadow:0 0 8px #ffcf5c}#doorTap:after{transform:scaleX(-1)}@keyframes doorTap{50%{opacity:.45}}
#doorWho{display:inline-flex;align-items:center;gap:7px;padding:3px 15px 4px;border-radius:15px;background:#1b1450a6;box-shadow:inset 0 0 0 1px #ffe08a80;font-size:14px;line-height:1.5}#doorWho b{font-weight:600;color:#ffe9a6}#doorWho:empty{display:none}
#doorTap[hidden]{display:none}
.doorBar{position:relative;width:100%;height:17px;border-radius:10px;background:linear-gradient(#0d0830,#241a5c 60%,#32267a);box-shadow:0 0 0 1.5px #5a3710,0 0 0 4px #f4cf74,0 0 0 5.5px #5a3710,0 6px 16px #0008,inset 0 2px 5px #000a}
.doorBar:before,.doorBar:after{content:'';position:absolute;z-index:2;top:50%;width:25px;height:25px;margin:-12.5px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff 0 9%,#bff3ff 14%,#38b6f2 42%,#1557b8 66%,#5a3710 69% 73%,#ffe9a6 77%,#e2a035 91%,#5a3710 94%)}.doorBar:before{left:-2px}.doorBar:after{left:calc(100% + 2px)}
.doorBar i{position:absolute;left:3px;top:3px;bottom:3px;width:calc((100% - 6px)*var(--p,0));min-width:12px;border-radius:7px;background:linear-gradient(#fffbe0 0 12%,#fff0a0 30%,#ffc83f 50%,#f59a1c 82%,#ffd062);box-shadow:0 0 12px #ffb93c;transition:width .35s ease-out;overflow:hidden}.doorBar i:after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,#fff0 40%,#ffffffb5 50%,#fff0 60%) 0 0/170px 100%;animation:barRun 1.3s linear infinite}@keyframes barRun{100%{background-position:170px 0}}
body.hud:not(.pc) #heroName{display:none}
/* the window over the picture */
#gate.romu{font-family:NineUI,system-ui,sans-serif;color:#3a2c5e;padding:max(6px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))}#gate.romu #gateIn{width:min(348px,100%)}
#gate.romu .win{filter:none;border-radius:20px;background:radial-gradient(120% 60% at 50% 0,#fffef8,#fff0 70%),linear-gradient(#fffaf0,#fcf0d6 62%,#f2dfb6);box-shadow:0 0 0 1.5px #7b4d14,0 0 0 4px #f4cf74,0 0 0 5.5px #54330c,0 14px 34px #120a34a6,inset 0 0 0 1.5px #fffdf0,inset 0 -22px 34px #dcb87055}
#gate.romu .win:before,#gate.romu .win:after{display:none}
#gate.romu.signup{background:url("field-calm.webp?v=f9257aef") center/cover no-repeat,#deeffb url("field-load.webp?v=23efbee7") center/cover no-repeat}#gate.romu.realms{background:url("field-calm.webp?v=f9257aef") center/cover no-repeat,#e4f4ff url("field-load.webp?v=23efbee7") center/cover no-repeat}
#gate.romu .bar{height:47px;border:0;border-radius:19px 19px 0 0;background:linear-gradient(#ffffff2e,#fff0 45%),linear-gradient(#5547ad,#372b86 52%,#251c66);box-shadow:inset 0 0 0 1.5px #8f80e866,0 2px 0 #f4cf74,0 3.5px 0 #7b4d14}#gate.romu .bar p{display:flex;align-items:center;gap:10px;font-size:19px;line-height:1.3;color:#fffbea;text-shadow:0 2px 0 #1a1150,0 0 10px #ffdf8a80}#gate.romu .bar p:before,#gate.romu .bar p:after{content:'';width:9px;height:9px;transform:rotate(45deg);background:${GOLD};box-shadow:0 0 0 1px #54330c}
#gate.romu .shut{color:#ffeec0;width:46px;height:47px}#gate.romu .shut svg{width:16px;height:16px}
#gate.romu .body{padding:15px 18px 12px}#gate.romu .rows{gap:8px}#gate.romu .row{grid-template-columns:42px 1fr;border-radius:13px;background:#fffefb;box-shadow:inset 0 2px 4px #a9803c40,0 0 0 1.5px #cfa65a}#gate.romu .row>span{background:linear-gradient(#efe6ff,#d9cbf6);border-right:1.5px solid #cdb88e}#gate.romu .row>span svg{width:19px;height:19px;fill:#4a3aa0}#gate.romu .row input{height:43px;line-height:41px;color:#2a1f55}#gate.romu .row input::placeholder{color:#75689a;line-height:41px}#gate.romu .eye{color:#6a5bb0}
#gate.romu .row:focus-within{box-shadow:0 0 0 2.5px #7a63e0,0 0 14px #9f8bff99}#gate.romu .cell.bad .row{box-shadow:0 0 0 2px #e0405e}#gate.romu .why{color:#c22745;font-weight:600}
#gate.romu .act{margin-top:12px;display:flex;flex-wrap:wrap;justify-content:center;gap:0 4px}#gate.romu .go{flex:0 0 auto;margin:0 calc(50% - 112px);width:224px;min-height:50px;padding:0 26px 2px;border:0;border-radius:25px;font-size:19px;color:#fff;text-shadow:0 0 2px #7a3403,0 2px 0 #8d3f05,0 0 6px #7a340366;background:linear-gradient(#fff6,#fff0 46%),linear-gradient(#ffd75c,#ffb02a 48%,#f58a12 53%,#ee7a0c);box-shadow:0 0 0 1.5px #fff0b8 inset,0 0 0 2px #7c3a08,0 5px 0 #a04d0a,0 9px 16px #3a1a0055}#gate.romu .go:active{transform:translateY(3px);box-shadow:0 0 0 1.5px #fff0b8 inset,0 0 0 2px #7c3a08,0 2px 0 #a04d0a,0 4px 8px #3a1a0055;filter:brightness(1.06)}#gate.romu .go[disabled]{filter:saturate(.5)}
#gate.romu .soft{color:#6b5c8f;min-height:42px;margin-top:6px;padding:0 9px}#gate.romu .soft span{display:none}#gate.romu .soft b{color:#4936b4}#gate.romu .tip{color:#7c6d95;font-size:12px}#gate.romu .say{color:#4b3d74}#gate.romu .code{background:#2b2170;box-shadow:inset 0 0 0 1.5px #f4cf74}
#gate.romu .me{padding:0 0 11px;gap:12px}#gate.romu .me .pic{width:58px;height:58px;border-radius:50%;border:2.5px solid #f0c25a;box-shadow:0 0 0 1.5px #6b420f,0 3px 8px #0003;background:#dff0ff}#gate.romu .me b{font-size:19px;color:#2f2368}#gate.romu .me small{font-size:14px;color:#6c5e8e}#gate.romu .bit svg{filter:drop-shadow(0 0 5px #fff6c8)}
#gate.romu .cell,#gate.romu .menu{color:inherit}
/* servers */
.pick{display:grid;gap:7px}.pick h3{margin:2px 0 0;display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px;line-height:1.35;color:#4a3a86}.pick h3:after{content:'';flex:1;height:1.5px;background:linear-gradient(90deg,#d9b877,#d9b87700)}
.srv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}#gate.romu .srv button{display:grid;justify-items:center;align-content:center;gap:0;min-height:74px;padding:6px 2px 7px;border-radius:14px;background:linear-gradient(#fffefa,#f5e9cc);box-shadow:inset 0 0 0 1.5px #d9b877,0 2px 0 #cfa65a80;color:#2f2368}#gate.romu .srv button[aria-pressed=true]{background:linear-gradient(#fffdf0,#ffe7a0);box-shadow:inset 0 0 0 2.5px #f0a72a,0 0 12px #ffc94d99,0 2px 0 #c98a2c}#gate.romu .srv button[disabled]{filter:grayscale(.6);opacity:.66}
.srv i{width:26px;height:26px;background:var(--g) center/contain no-repeat}.srv b{font-weight:600;font-size:14.5px;line-height:1.35;white-space:nowrap}.srv small{font-size:11.5px;line-height:1.3;color:#6c5e8e;white-space:nowrap}.srv button[aria-pressed=true] small{color:#2c7a21;font-weight:600}
.maps{display:grid;grid-template-columns:1fr 1fr;gap:8px}#gate.romu .maps button{position:relative;display:block;height:92px;border-radius:14px;overflow:hidden;background:#352a78 var(--b) 50% 45%/cover no-repeat;box-shadow:0 0 0 1.5px #a9803c;color:#fff;transition:box-shadow .15s}#gate.romu .maps button:before{content:'';position:absolute;inset:0;background:linear-gradient(#140d3d00 34%,#140d3dd9)}#gate.romu .maps button[aria-pressed=true]{box-shadow:0 0 0 3px #ffb52e,0 0 0 4.5px #7c3a08,0 0 16px #ffc94d}#gate.romu .maps button[aria-pressed=true]:after{content:'';position:absolute;right:6px;top:6px;width:22px;height:22px;border-radius:50%;background:var(--tick) center/14px no-repeat,linear-gradient(#77d65a,#3fa930);box-shadow:0 0 0 1.5px #fff}
.maps span{position:absolute;left:9px;right:6px;bottom:5px;text-align:left;line-height:1.3;text-shadow:0 1px 3px #140d3d}.maps b{display:block;font-weight:600;font-size:15px;white-space:nowrap}.maps small{font-size:11.5px;color:#ffe9b0}
#gate.romu .me{padding:0 0 8px}#gate.romu .me .pic{width:46px!important;height:46px!important}
/* the road into town */
#road{position:fixed;inset:0;z-index:60;overflow:hidden;background:#1d1550;color:#fff;font-family:NineUI,system-ui,sans-serif;transition:opacity .45s;touch-action:none;user-select:none;-webkit-user-select:none}#road img.bg{position:absolute;left:-3%;top:-3%;width:106%;height:106%;max-width:none;object-fit:cover;object-position:50% 50%;animation:roadIn 9s ease-out both}@keyframes roadIn{0%{transform:scale(1.09)}100%{transform:scale(1)}}
#road:after{content:'';position:absolute;inset:0;background:linear-gradient(#140d3d00 72%,#120b3880 85%,#120b38d1);pointer-events:none}#road.night:after{background:linear-gradient(#140d3d8c,#140d3d00 24%,#140d3d00 58%,#120b38d9 92%)}#road>div{position:absolute;z-index:1}
#roadName{left:max(20px,env(safe-area-inset-left));top:calc(max(18px,env(safe-area-inset-top)) + 8px);text-shadow:0 2px 0 #1a1150,0 0 14px #1a1150}#roadName b{display:block;font-weight:600;font-size:30px;line-height:1.35;background:linear-gradient(#fffdf0,#ffe59a 60%,#ffc34a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #1a1150) drop-shadow(0 0 7px #1a1150b0);text-shadow:none}#roadName small{display:block;font-size:15px;margin-top:-2px}#roadName:after{content:'';display:block;width:132px;height:2px;margin-top:7px;background:linear-gradient(90deg,#ffd76a,#ffd76a00)}
#roadLogo{left:50%;top:calc(max(14px,env(safe-area-inset-top)) + 4vh);width:min(74vw,330px,58vh);transform:translateX(-50%);filter:drop-shadow(0 6px 16px #0b0930b3)}#roadLogo img{display:block;width:100%}#roadLogo[hidden],#roadName[hidden]{display:none}
#roadLow{left:calc(max(20px,env(safe-area-inset-left)) + 6px);right:calc(max(20px,env(safe-area-inset-right)) + 6px);bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:grid;gap:7px}#roadTip{margin:0 auto;max-width:430px;min-height:22px;text-align:center;font-size:14.5px;line-height:1.5;text-shadow:0 1px 3px #140d3d,0 0 8px #140d3d;text-wrap:balance}#roadTip span{display:inline-block}#roadTip b{color:#ffe08a;font-weight:600;white-space:nowrap}
#roadLine{display:flex;justify-content:space-between;align-items:baseline;padding:4px 2px 0;font-size:14px;line-height:1.4;text-shadow:0 1px 3px #140d3d,0 0 6px #140d3d}#roadPc{font-weight:600;font-size:16px;color:#ffe9a6;font-variant-numeric:tabular-nums}
#roadCat{position:absolute;z-index:3;bottom:14px;left:calc(26px + (100% - 40px)*var(--p,0));width:66px;height:84px;margin-left:-44px;background:var(--cat) 0 0/500% 400% no-repeat;transition:left .35s ease-out;filter:drop-shadow(0 2px 2px #0006)}
#road .mote{position:absolute;z-index:1;width:var(--w);height:calc(var(--w)*.62);left:var(--x);top:-24px;border-radius:90% 10%;background:linear-gradient(130deg,#d9f27a,#6fbf2c 65%,#3f8d1d);opacity:.9;animation:roadLeaf var(--t) var(--d) linear infinite}#road.night .mote{height:var(--w);border-radius:50%;background:radial-gradient(#fff6c8,#ffc34a 40%,#ff9a1f00 70%);top:auto;bottom:-24px;animation-name:roadLamp}@keyframes roadLeaf{100%{transform:translate(90px,112vh) rotate(620deg) rotateY(540deg)}}@keyframes roadLamp{50%{transform:translate(26px,-56vh) scale(1.15)}100%{transform:translate(-8px,-112vh) scale(.8)}}
@media(max-height:470px) and (orientation:landscape){#gate.romu .code{font-size:clamp(15px,2.900vw,23px)}#gate.romu .srv small{font-size:clamp(9.500px,1.600vw,11.500px)}#gate.romu #gateIn .srv button{min-height:51px;padding:2px 2px 3px}#gate.romu #gateIn .maps button{height:55px}#gate.romu .maps button[aria-pressed=true]:after{right:4px;top:4px;width:18px;height:18px;background-size:12px,auto}#gate.romu{padding:6px max(14px,env(safe-area-inset-right)) 8px 14px}#gate.romu #gateIn{width:min(330px,44%);margin:auto 0 auto auto}#gate.romu .bar{height:40px}#gate.romu .bar p{font-size:17px}#gate.romu .shut{height:40px}#gate.romu .body{padding:11px 16px 9px}#gate.romu .rows{gap:6px}#gate.romu .row input{height:37px;line-height:35px}#gate.romu .act{margin-top:9px}#gate.romu .go{min-height:42px;font-size:17px;padding:0 20px 1px}#gate.romu .soft{min-height:32px;margin-top:5px;font-size:14px;padding:0 6px}#gate.romu .tip{display:none}#gate.romu .me{padding-bottom:8px}#gate.romu .me .pic{width:44px;height:44px}#doorTap{font-size:19px}#roadName b{font-size:25px}#roadLow{gap:5px;bottom:calc(env(safe-area-inset-bottom,0px) + 13px)}#roadTip{max-width:none}#roadLogo{top:4vh;left:max(22px,env(safe-area-inset-left));transform:none;width:min(29vw,250px)}#gate.romu .srv button{min-height:56px;padding:3px 2px 4px}.srv i{width:19px;height:19px}#gate.romu .maps button{height:62px}.pick{gap:5px}.pick h3{font-size:12.5px}}
@media(max-height:620px) and (orientation:portrait){#gate.romu .row input{height:40px;line-height:38px}#gate.romu .body{padding:12px 16px 8px}#gate.romu .act{margin-top:10px}#gate.romu .go{min-height:46px}#gate.romu .tip{display:none}}
#road.still img.bg{animation:none!important}#road.still .mote{display:none}

#road.loadMeadow img.bg{inset:0;width:100%;height:100%;object-fit:cover;animation:none!important}
#road.loadMeadow .mote,#road.loadMeadow:after,#road.loadMeadow #roadCat,#road.loadMeadow #roadLogo,#road.loadMeadow #roadName,#road.loadMeadow:not(.error) #roadTip,#road.loadMeadow .doorBar:before,#road.loadMeadow .doorBar:after{display:none}
#road.loadMeadow #roadLow{left:50%;right:auto;transform:translateX(-50%);bottom:max(4%,env(safe-area-inset-bottom));width:min(50%,500px);gap:5px}
#road.loadMeadow .doorBar{height:12px;background:#e3eff8;border-radius:20px;box-shadow:0 0 0 3px #fff,0 2px 8px #56687988}
#road.loadMeadow .doorBar i{inset:0 auto 0 0;width:calc(100% * var(--p));background:linear-gradient(#9fdfff,#62aff8);box-shadow:none}
#road.loadMeadow #roadLine,#road.loadMeadow #roadPc{color:#304c78;text-shadow:0 1px 3px white,0 0 5px white;padding:0;font-weight:600}
#road.loadMeadow.deep:not(.error) #roadLine,#road.loadMeadow.deep:not(.error) #roadPc{color:#fff;text-shadow:0 1px 2px #0a0d2c,0 0 6px #0a0d2c,0 0 12px #0a0d2c}
#road.loadMeadow.error #roadLow{background:white;padding:14px;border-radius:14px}
#road.loadMeadow.error #roadTip{color:#32384b;text-shadow:none}

#door>.market{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 36%;pointer-events:none}
#door.form>.market,#door>.market[hidden]{display:none}
#door:not(.form) #doorLogo{left:50%;width:min(20vw,41vh,360px);transform:translate(-50%,max(2vh,env(safe-area-inset-top,0px)));filter:drop-shadow(0 3px 5px #23446666)}
#door:not(.form) #doorDim{height:24%;background:linear-gradient(transparent,#18214d99)}
#door:not(.form) #doorFoot{left:0;right:0;bottom:max(4vh,env(safe-area-inset-bottom,0px));gap:3px}
#door:not(.form) #doorTap{font-size:clamp(18px,5.3vh,30px);text-shadow:0 2px 2px #0e2449,0 0 5px #172547,0 0 12px #142344;animation:marketGlow 2.4s ease-in-out infinite}

#door.form #doorLogo .tideMark,#door:not(.form) #doorLogo img:first-child{display:none}
#door:not(.form) #doorLogo{left:51%;width:min(22vw,44vh,360px);transform:translate(-50%,max(1vh,env(safe-area-inset-top,0px)));filter:drop-shadow(0 2px 1px #fff) drop-shadow(0 3px 4px #0a365581);--m:url('romu-tide.webp?v=fff1c3c0')!important}
#door:not(.form) #doorLogo:after{inset:0;pointer-events:none}
#door:not(.form) #doorDim{height:31%;background:linear-gradient(transparent,#13294fba)}
#door:not(.form) #doorTap{font-weight:750;letter-spacing:.025em}
#door:not(.form) #doorWho{max-width:58%;white-space:nowrap}
#door:not(.form) #doorWho b{overflow:hidden;text-overflow:ellipsis}
@keyframes marketGlow{50%{opacity:.8}}
@media(prefers-reduced-motion:reduce){#door:not(.form) #doorTap{animation:none}}
@media(prefers-reduced-motion:reduce){#doorLogo:after,#doorTap,#road img.bg,#road .mote{animation:none!important}}`
if(BOOT.font)document.head.append($('style',{textContent:BOOT.font}))
document.head.append($('style',{textContent:css}))
const svg=t=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" '+t+'</svg>')+'")'
const LAMP=svg('viewBox="0 0 40 40"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#fff3c0"/><stop offset=".5" stop-color="#ffc845"/><stop offset="1" stop-color="#c8741a"/></linearGradient><radialGradient id="b"><stop stop-color="#fff7c4"/><stop offset=".55" stop-color="#ffa53a"/><stop offset="1" stop-color="#d9541f"/></radialGradient></defs><circle cx="20" cy="20" r="18.500" fill="#2b2170" stroke="#54330c" stroke-width="1.500"/><circle cx="20" cy="20" r="16.300" fill="none" stroke="url(#a)" stroke-width="2.600"/><ellipse cx="20" cy="20" rx="9.500" ry="9" fill="url(#b)" stroke="#7a2f0c"/><path d="M15 9.500h10l-1.500 3h-7zM15 30.500h10l-1.500-3h-7z" fill="url(#a)" stroke="#7a4a10" stroke-width=".8"/><path d="M20 13.500l1.500 5 5 1.500-5 1.500-1.500 5-1.500-5-5-1.500 5-1.500z" fill="#fffef0"/>')
const gem=(a,b,c)=>svg('viewBox="0 0 40 40"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><circle cx="20" cy="20" r="17" fill="'+c+'" opacity=".28"/><path d="M20 4 31 14 20 36 9 14Z" fill="url(#a)" stroke="#33246e" stroke-width="1.600" stroke-linejoin="round"/><path d="M9 14h22M20 4l-5 10 5 22 5-22z" fill="none" stroke="#ffffffb0" stroke-width="1.100" stroke-linejoin="round"/><path d="M13 12l5-5" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>')
/* ---- the picture ---- */
const el=$('div',{id:'door',hidden:true}),first=$('img',{className:'first',alt:''}),dim=$('div',{id:'doorDim'}),logo=$('h1',{id:'doorLogo'},$('img',{alt:'ROMU',src:BOOT.logo})),who=$('span',{id:'doorWho'}),tap=$('div',{id:'doorTap',hidden:true,textContent:'แตะเพื่อเล่น'}),foot=$('div',{id:'doorFoot'},who,tap)
const market=$('img',{className:'market',alt:'',src:'market.webp?v=c68bdbf9',draggable:false})
const marketReady=market.decode?market.decode().catch(()=>{if(!market.naturalWidth)market.hidden=true}):Promise.resolve()
logo.append($('img',{className:'tideMark',alt:'ROMU',src:'romu-tide.webp?v=fff1c3c0',draggable:false}));el.append(first,market,dim,logo,foot);logo.style.setProperty('--m',`url(${BOOT.logo})`);tap.setAttribute('role','button');tap.tabIndex=0
let live=null,canvas=null,state='',win=null,go=null,sized='',slow=0,ratio=min(devicePixelRatio||1,window.realmLight?1.5:2.5)
let drawn=null // when the living picture has really been painted
const soft=()=>{if(!first.src&&ART&&ART.first)first.src=ART.first}
function light(){if(live)return;ART=ART||window.TITLEART;if(!ART||!window.makeLiving)return;canvas=$('canvas');if(booting)canvas.style.transition='none';first.after(canvas);const me=live=makeLiving(canvas,ART);if(!live){canvas.remove();live={none:true};soft();return}
 sized='';lay();drawn=me.load.then(()=>{if(live!==me)return;me.plan();me.start();return api.frames(3)}).then(()=>{if(live!==me)return;el.classList.add('up');watch()}).catch(soft)}
// a phone that cannot keep up gets a slightly softer picture
function watch(){let n=0,t=0;const f=q=>{if(!live||live.none||state==='')return;if(n++===12)t=q;if(n===60){const ms=(q-t)/48;if(ms>25&&ratio>1.4){ratio=ratio>2?2:1.4;sized='';lay();n=0}else return}requestAnimationFrame(f)};requestAnimationFrame(f)}
function dark(){if(!live)return;if(!live.none){live.end();canvas.remove()}live=canvas=null;el.classList.remove('up')}
/* ---- framing: the two people and the cat stay whole, the logo takes the sky that is left ---- */
function lay(ms=0){
 if(el.hidden)return;const W=innerWidth,H=innerHeight,tall=W<H*1.05
 let s,x,y,lw,ly;const form=state==='form'&&win
 if(tall){
  const wt=form?H-win.offsetHeight-14:H
  if(form){const small=wt<330;lw=small?0:min(W*.52,230,wt*.55);const lh=lw*.467;ly=small?-200:max(8,min(26,(wt-lh)*.06));const room=small?wt-6:wt-(ly+lh)-2;s=max(W/1880,min(W/1180,room/1085));y=1748-(wt+4)/s;if(room/s<1080)y=min(y,640-(small?4:ly+lh+4)/s)}
  else{s=W/1180;const feet=H-max(104,H*.135);y=1735-feet/s;lw=min(W*.82,380,(655-y)*s*.94/.467);ly=max(14,min((655-y)*s*.42-lw*.2335,H*.10))}
  x=865-W/s/2}
 else{s=max(H/1215,W/2880);x=max(-96,2800-W/s<-96?-96:min(800-.345*W/s,2800-W/s));if(x<-96)x=-96;y=1762-H/s;lw=min(W*.36,H*.86);ly=form?-400:H*.14}
 logo.classList.toggle('land',!tall);foot.classList.toggle('land',!tall);logo.style.setProperty('--w',max(60,round(lw))+'px');logo.style.setProperty('--y',round(ly)+'px')
 if(live&&!live.none){const k=W+'x'+H+'x'+ratio;if(k!==sized){sized=k;live.size(W,H,ratio);ms=0}live.view([x,y,W/s,H/s],ms)}}
/* ---- the states ---- */
const show=()=>{el.hidden=false;el.style.opacity='';light()}
// stepping into the world is the heaviest moment: if the phone closes the page right there, the next start is a lighter one
const mark=v=>{try{v?localStorage.setItem('romu.step',String(Date.now())):localStorage.removeItem('romu.step')}catch{}}
addEventListener('visibilitychange',()=>{if(document.hidden)mark(0)});addEventListener('pagehide',()=>mark(0))
const api={el,phone,mark,get state(){return state},
 // while the game loads: a painting, the name of the game, a tip and the long bar
 boot(p,text){if(broken)return api.up;if(!booting){booting=true;picture(loadArt);scene(null);road.style.pointerEvents='';road.style.transition='none';road.style.opacity='0';feet(false)
   api.up=Promise.race([Promise.all([bg,rg.firstChild].map(q=>q.decode?q.decode().catch(()=>{}):0)),wait(3000)]).then(async()=>{road.hidden=false;void road.offsetWidth;road.style.transition='opacity .25s';road.style.opacity='1';await Promise.race([new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))),wait(900)]);await wait(280)})}
  set(p);if(text)rl.textContent=text;return api.up},
 title(next,name){state='title';win=null;go=next;show();el.classList.remove('form','typing');tap.hidden=false;if(booting){booting=false;set(1);rl.textContent='พร้อมแล้ว';Promise.race([marketReady,wait(9000)]).then(()=>wait(160)).then(()=>{if(!el.classList.contains('up'))soft();if(!booting)fade()})}who.textContent='';if(name)who.append('ยินดีต้อนรับกลับ ',$('b',{textContent:name}));lay(620)},
 calm(){booting=false;return fade()},
 // the game cannot start here: say why on the page that is showing
 fail(t){if(road.hidden)return;broken=true;road.classList.add("error");feet(false);rl.textContent='เปิดเกมไม่สำเร็จ';rp.textContent='';rt.textContent=t},
 form(w,typing){win=w;state='form';show();el.classList.add('form');el.classList.toggle('typing',!!typing);if(!typing)lay(520)},
 close(){if(el.hidden)return;state='';el.style.opacity='0';setTimeout(()=>{if(state)return;el.hidden=true;dark()},460)}}
const press=()=>{if(state==='title'&&go){const f=go;go=null;f()}}
el.addEventListener('click',press);tap.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();press()}})
let wait_=0;addEventListener('resize',()=>{clearTimeout(wait_);wait_=setTimeout(()=>{lay();},60)})
addEventListener('visibilitychange',()=>{if(!live||live.none)return;if(document.hidden)live.stop();else if(state)live.start()})
/* ---- servers: one is open, the others are told as what they are ---- */
const LIST=[{id:'1',name:'แสงแรก',g:gem('#b9ffd0','#1fb46a','#5dffa0')},{id:'2',name:'สายลม',g:gem('#cfe9ff','#4a90e2','#8fc8ff')},{id:'3',name:'จันทรา',g:gem('#ecd9ff','#8a5bd8','#c9a0ff')}]
const TICK=svg('viewBox="0 0 14 14"><path d="M2 7.500 5.500 11 12 3.500" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>')
api.map='town';api.here='' // the map chosen on the way in, and the one the hero stands in
api.servers=(status)=>{const box=$('div',{className:'srv'}),maps=$('div',{className:'maps'});box.setAttribute('role','group');box.setAttribute('aria-label','เซิร์ฟเวอร์');maps.setAttribute('role','group');maps.setAttribute('aria-label','แมพ')
 for(const s of LIST){const on=s.id==='1',small=$('small',{textContent:on?'เปิดให้เล่น':'เร็ว ๆ นี้'}),ic=$('i');ic.style.setProperty('--g',s.g);const b=$('button',{type:'button',disabled:!on},ic,$('b',{textContent:'S'+s.id+' '+s.name}),small);b.setAttribute('aria-pressed',String(on));if(on)Promise.resolve(status?status():'').then(t=>{if(t)small.textContent=t}).catch(()=>{});box.append(b)}
 for(const k of ['town','field']){const p=PLACES[k],b=$('button',{type:'button'},$('span',{},$('b',{textContent:p.name}),$('small',{textContent:p.note})));b.style.setProperty('--b',`url(${(window.MAPART||{})[k]||''})`);b.style.setProperty('--tick',TICK);const mark=()=>{for(const q of maps.children)q.setAttribute('aria-pressed',String(q===b))};if(api.map===k)b.setAttribute('aria-pressed','true');else b.setAttribute('aria-pressed','false');b.onclick=()=>{api.map=k;mark()};maps.append(b)}
 return $('div',{className:'pick'},$('h3',{textContent:'เซิร์ฟเวอร์'}),box,$('h3',{textContent:'แมพ'}),maps)}
api.lamp=LAMP
// the game has really drawn: n pictures in a row without a long stop, or six seconds
api.frames=(n,tell)=>new Promise(ok=>{let k=0,t=0;const t0=performance.now(),f=q=>{if(t){k=q-t<140?k+1:max(0,k-1)}t=q;tell&&tell(min(.98,k/n));if(k>=n||q-t0>6000)ok();else requestAnimationFrame(f)};requestAnimationFrame(f)})
/* ---- the road: another painting each time, and a cat that walks along the bar ---- */
const PLACES={town:{name:'หมู่บ้านโคมลอย',sub:'เทศกาลประจำแคว้น',note:'เมืองปลอดภัย'},field:{name:'ทุ่งกังหันลม',sub:'ระวังสไลม์',note:'ล่าสไลม์และราชา'},isle:{name:'ปราสาทกิลด์',sub:'เกาะลอยฟ้า',note:''},mine:{name:'เหมืองเพชร',sub:'ขุดหินเพชรใต้ภูเขา',note:''}}
const TIPS=['ไปล่ากับ<b>ปาร์ตี้</b> ได้ EXP เต็มทุกคน แถมโบนัสอีก 10% ต่อเพื่อน 1 คน','เพื่อนล้มอยู่ ยืนข้าง ๆ สักครู่ ก็ช่วยให้ลุกขึ้นมาได้','แวะ<b>แคมป์ไฟ</b>ใต้ต้นซากุระใหญ่ในหมู่บ้าน ไปรวมปาร์ตี้กับเพื่อน','เก็บ<b>แร่ดาวตก</b>จากสไลม์ แล้วเอาไปให้ลุงบรูโน่ที่โรงตีเหล็กตีบวก','ตีบวกพลาด ของไม่พังและไม่ลดขั้น ครั้งต่อไปมีโอกาสติดมากขึ้น','ดาบที่ตีถึง <b>+7</b> จะเปล่งแสงสีฟ้า','ไป<b>ปราสาทกิลด์</b>ได้ทุกคน เหยียบวงวาปทางซ้ายของลานน้ำพุ','เหยียบ<b>วงวาป</b>ที่ซุ้มประตู จะไปโผล่ที่ทุ่งกังหันลมทันที','เดินชนของที่ตกอยู่ ของจะเข้า<b>กระเป๋า</b>ให้เอง','กดสกิลต่อกันครบ <b>4 ท่า</b> รอยฟันที่ค้างอยู่จะระเบิดพร้อมกัน','เปลี่ยนเวลาในเมืองเป็น<b>เช้า กลางวัน เย็น กลางคืน</b> ได้ในหน้าตั้งค่า','เครื่องร้อนหรือกระตุก ลองเลือก <b>30 เฟรม</b> ในหน้าตั้งค่า','ปุ่ม<b>วัด FPS</b> ในหน้าตั้งค่า บอกได้ว่าเครื่องนี้เล่นลื่นแค่ไหน']
const road=$('div',{id:'road',className:'loadMeadow',hidden:true}),bg=$('img',{className:'bg',alt:''}),rn=$('div',{id:'roadName'}),rg=$('div',{id:'roadLogo'},$('img',{alt:'ROMU',src:BOOT.logo})),rt=$('p',{id:'roadTip'}),rb=$('div',{className:'doorBar'},$('i')),rc=$('span',{id:'roadCat'}),rl=$('span',{textContent:'กำลังโหลดเกม…'}),rp=$('span',{id:'roadPc'}),low=$('div',{id:'roadLow'},rb,$('div',{id:'roadLine'},rl,rp),rt);rb.append(rc);road.append(bg,rn,rg,low);road.setAttribute('role','status');rc.style.setProperty('--cat',`url(${BOOT.cat})`);let booting=false,broken=false
for(let i=0;i<9;i++){const m=$('i',{className:'mote'});for(const [k,v] of Object.entries({x:(i*37+9)%100+'%',w:9+i*5%9+'px',t:7+i*31%6+'s',d:-i*1.9+'s'}))m.style.setProperty('--'+k,v);road.append(m)}
let last='',tipAt=Math.floor(Math.random()*TIPS.length),step=0,pct=0,foots=0
const set=p=>{pct=max(pct,min(1,p));rb.style.setProperty('--p',pct);rp.textContent=round(pct*100)+'%'}
function picture(p){if(!p)return;last=p.k;road.classList.toggle('night',!!p.night);road.classList.toggle('still',p.k==='m');bg.src=p.src;bg.style.objectPosition=p.at||'50% 50%';bg.style.animation='none';void bg.offsetWidth;bg.style.animation=''}
function scene(where){const p=PLACES[where];rn.hidden=!p;rg.hidden=!!p;rn.textContent='';if(p)rn.append($('b',{textContent:p.name}),$('small',{textContent:p.sub}));rt.innerHTML=TIPS[tipAt++%TIPS.length].split(/ (?![^<]*<\/b>)/).map(q=>'<span>'+q+'</span>').join(' '); // lines break between phrases
 pct=0;set(.03);if(road.parentNode!==document.body||document.body.lastElementChild!==road)document.body.append(road)}
function feet(on){clearInterval(foots);if(on)foots=setInterval(()=>{step=(step+1)%16;rc.style.backgroundPosition=(step%5)*25+'% '+Math.floor(step/5)*100/3+'%'},52)}
async function fade(){road.style.pointerEvents='none';road.style.transition='opacity .5s';road.style.opacity='0';await wait(520);if(booting)return;road.hidden=true;feet(false)}
const loadArt={k:'m',src:'field-load.webp?v=23efbee7'}
api.road=async(where,work,least=1500)=>{
 const town=where==='town';const first_=!!state;if(first_)mark(1);road.style.pointerEvents='';road.style.transition='none';road.style.opacity='0';road.hidden=false;picture(where==='mine'&&window.MINEFILE&&MINEFILE.load?{k:'m',src:MINEFILE.load}:where==='reef'&&window.REEFFILE&&REEFFILE.load?{k:'m',src:REEFFILE.load}:loadArt);road.classList.toggle('deep',where==='mine'&&!!window.MINEFILE||where==='reef');scene(where);rl.textContent=town?'กำลังเข้าเมือง…':'กำลังเดินทาง…';document.body.classList.add('loading')
 await Promise.race([bg.decode?bg.decode().catch(()=>{}):0,wait(1500)]);void road.offsetWidth;road.style.transition='opacity .22s';road.style.opacity='1';feet(false);const t0=performance.now()
 await wait(260);if(state){state='';el.hidden=true;dark();await wait(220)} // the title gives its memory back before the world is drawn
 let done=0;const tell=v=>{done=max(done,v)},job=Promise.resolve(work?work(tell):0).catch(e=>console.error(e)).then(()=>{done=1})
 while(true){const k=min(1,(performance.now()-t0)/least);set(.03+.97*min(done,k*.98+.02*done));if(done>=1&&k>=1)break;await wait(60)}
 api.here=where;set(1);rl.textContent='ถึงแล้ว';await job;await wait(260);document.body.classList.remove('loading');await fade();if(first_)setTimeout(()=>mark(0),5000)}
document.body.append(el,road);window.realmDoor=api
document.documentElement.style.setProperty('--lamp',LAMP)
})()
