/* One gear instead of a column of buttons: picture, smoothness, sound, the whole map and the FPS test in one window.
   The window wears the same blue glass as the account window. window.makeSettings(api) -> {isOpen,open,close} */
window.makeSettings=function(api){
const CUT=n=>`polygon(${n}px 0,calc(100% - ${n}px) 0,100% ${n}px,100% calc(100% - ${n}px),calc(100% - ${n}px) 100%,${n}px 100%,0 calc(100% - ${n}px),0 ${n}px)`
const url=t=>'url("data:image/svg+xml,'+encodeURIComponent(t)+'")'
const frame=(()=>{const box='M18 5H102L115 18V102L102 115H18L5 102V18Z',c='<path d="M5 40V18L18 5H40" fill="none" stroke="#d9f6ff" stroke-width="3"/><path d="M4 30 9 14 14 9 30 4 17 15Z" fill="#b9ecff"/><path d="M12 34V22L22 12H34" fill="none" stroke="#5cc3ff" stroke-width="1.3" opacity=".8"/>';return url(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g fill="none"><path d="${box}" stroke="#1f86ff" stroke-width="9" opacity=".22"/><path d="${box}" stroke="#38a6ff" stroke-width="5" opacity=".45"/><path d="${box}" stroke="#7fd6ff" stroke-width="2.2"/></g>${c}<g transform="matrix(-1 0 0 1 120 0)">${c}</g><g transform="matrix(1 0 0 -1 0 120)">${c}</g><g transform="matrix(-1 0 0 -1 120 120)">${c}</g></svg>`)})()
const GEAR='<path d="M19.4 13.6a7.7 7.7 0 0 0 0-3.2l2-1.6-2-3.5-2.4 1a7.6 7.6 0 0 0-2.8-1.6L13.8 2h-3.9l-.4 2.7a7.6 7.6 0 0 0-2.7 1.6l-2.5-1-2 3.5 2.1 1.6a7.7 7.7 0 0 0 0 3.2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 2.7 1.6l.4 2.7h3.9l.4-2.7a7.6 7.6 0 0 0 2.8-1.6l2.4 1 2-3.5zM11.9 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z"/>'
const ICON={gear:GEAR,pad:'<circle cx="15.500" cy="15.500" r="6.200"/><circle cx="4.300" cy="17.600" r="2.500"/><circle cx="6.400" cy="9.200" r="2.500"/><circle cx="13.200" cy="4.300" r="2.500"/>',folk:'<path d="M9 3.800a4.100 4.100 0 1 1 0 8.200 4.100 4.100 0 0 1 0-8.200zM1.500 20.200c.3-4.600 3.100-7 7.500-7s7.200 2.400 7.500 7zM16.200 5a3.300 3.300 0 1 1-1.300 6.300c.9-1.800.9-3.800 0-5.600.4-.5.8-.7 1.300-.7zM15.200 13.400c4.400-.7 7.100 1.800 7.400 6.200h-4.300c-.2-2.700-1.200-4.700-3.100-6.200z"/>',
 pic:'<path d="M3 5.5A2.5 2.5 0 0 1 5.500 3h13A2.5 2.5 0 0 1 21 5.500v13a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 18.500zm3 11.700h12l-4.200-6.200-3 4-1.900-2.300zM8.300 9.900a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400z" fill-rule="evenodd"/>',
 bolt:'<path d="M13.600 1.800 4.800 13.400h5.700l-1.300 8.800 9.200-12.100h-5.900z"/>',
 cell:'<path d="M4 7h13a2 2 0 0 1 2 2v1.200h1.800v3.600H19V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm.6 2.600v4.800h6.200V9.600z" fill-rule="evenodd"/>',
 loud:'<path d="M3 9.200v5.600h3.800l5.200 4.400V4.800L6.800 9.200z"/><path d="M15 8.400a5 5 0 0 1 0 7.200M17.600 5.600a9 9 0 0 1 0 12.800" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 mute:'<path d="M3 9.200v5.600h3.800l5.200 4.400V4.800L6.800 9.200z"/><path d="m15.300 9.300 5.400 5.400m0-5.400-5.400 5.400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 map:'<path d="M3 5.800 9 3.200v15L3 20.800zM10.500 3.200l3.500 2v15.200l-3.500-2zM15.500 5.200 21 3v15l-5.500 2.400z"/>',
 dial:'<path d="M12 4a10 10 0 0 0-8.300 15.600h16.600A10 10 0 0 0 12 4zm5 5.200-3.600 5.500a1.900 1.900 0 1 1-1.500-1.200z" fill-rule="evenodd"/>',
 hour:'<path d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zm0 2.200a7.300 7.300 0 1 1 0 14.600 7.300 7.300 0 0 1 0-14.600zM10.900 7h2.200v4.600l3.100 1.900-1.100 1.900-4.200-2.600z" fill-rule="evenodd"/>',
 turn:'<path d="M8.500 2.500h7A1.500 1.500 0 0 1 17 4v7.300h-2.200V5.200H9.200v13.600h2.300V21h-3A1.500 1.500 0 0 1 7 19.500V4a1.500 1.500 0 0 1 1.500-1.500z"/><path d="M13 13.200h7.500a1.300 1.300 0 0 1 1.300 1.300v5a1.300 1.300 0 0 1-1.300 1.300H13zM2 9.500a8 8 0 0 0 3 7.500l-1.600.3" fill-rule="evenodd"/>',
 full:'<path d="M3 9.500V3h6.500M14.500 3H21v6.500M21 14.500V21h-6.500M9.500 21H3v-6.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
 app:'<path d="M12 3v10.500M7.500 9.500 12 14l4.500-4.500M4 15.500V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
 share:'<path d="M12 2.500v12M8 6l4-4 4 4M8 10H5.500v11h13V10H16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
 code:'<path d="M12 2.600A9.400 9.400 0 0 1 21.300 10.800H2.700A9.400 9.400 0 0 1 12 2.600zM2.700 13.200h18.600a9.400 9.400 0 0 1-18.600 0z"/>',
 shut:'<path d="m5 5 14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>'}
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">'+ICON[k]+'</svg>'
const css=`
#setButton{position:fixed;z-index:8;top:max(4%,env(safe-area-inset-top));right:var(--edge,15px);left:auto;bottom:auto;width:46px;height:46px;aspect-ratio:1;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid #abedff;background:radial-gradient(circle at 50% 18%,#3f78b8d9,#0c2541e6 68%);color:#ffe4ad;box-shadow:0 2px 9px #06142970,inset 0 0 0 3px #07182e66;touch-action:manipulation;cursor:pointer}
#setButton svg{width:25px;height:25px;filter:drop-shadow(0 1px 1px #04101f);transition:transform .45s cubic-bezier(.3,1.4,.5,1)}#setButton:active{filter:brightness(1.3)}#setButton[aria-expanded=true] svg{transform:rotate(90deg)}#setButton:after{content:"";position:absolute;inset:-7px}
body.vista #setButton{display:none}
#setWin{position:fixed;inset:0;z-index:38;display:flex;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:radial-gradient(ellipse at 50% 42%,#0a2f7c73,#041238d1);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);font:400 15px/1.4 NineUI,system-ui,sans-serif;color:#eaf5ff;animation:setIn .2s both}#setWin[hidden]{display:none}@keyframes setIn{0%{opacity:0}}
#setWin *{box-sizing:border-box}#setWin button{position:static;aspect-ratio:auto;width:auto;margin:0;padding:0;font:inherit;color:inherit;background:none;border:0;border-radius:0;box-shadow:none;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}
.setBox{position:relative;margin:auto;width:min(350px,100%);filter:drop-shadow(0 0 7px #2f9bffb0) drop-shadow(0 12px 24px #04103a99);animation:setUp .38s cubic-bezier(.2,1.2,.4,1) both}@keyframes setUp{0%{transform:translateY(18px) scale(.965)}}
.setBox:before{content:"";position:absolute;inset:1px;clip-path:${CUT(13)};background:linear-gradient(#0a2560 0,#0a2560 47px,#16458ff7 48px,#1b468af7 62%,#2459a3f7)}.setBox:after{content:"";position:absolute;inset:-4px;border:40px solid transparent;border-image:${frame} 40/40px stretch;pointer-events:none}.setBox>*{position:relative;z-index:1}
.setTop{height:48px;display:flex;align-items:center;justify-content:center;gap:8px;border-bottom:1px solid #3f8be066}.setTop h2{margin:0;font:600 19px/1 NineUI,system-ui,sans-serif;color:#fff;text-shadow:0 1px 0 #041238,0 0 9px #4bb2ff}.setTop>svg{width:20px;height:20px;color:#ffe4ad;filter:drop-shadow(0 0 5px #ffd27a88)}
#setWin .setShut{position:absolute;right:3px;top:1px;left:auto;bottom:auto;width:46px;height:46px;display:grid;place-items:center;color:#fff}.setShut svg{width:19px;height:19px}
.setBody{display:grid;gap:15px;padding:14px 20px 19px}
.setName{display:flex;align-items:center;gap:8px;margin:0 0 8px;font:600 15px/1.2 NineUI,system-ui,sans-serif;color:#fff}.setName svg{width:19px;height:19px;color:#8fe0ff;flex:none}
.setNote{margin:7px 1px 0;font-size:13px;line-height:1.35;color:#c4dcff;min-height:1.35em}
.setSeg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;padding:3px;border-radius:9px;background:#061a4a;box-shadow:inset 0 1px 4px #020a22,0 0 0 1px #4f97e666}
#setWin .setSeg button{min-height:42px;border-radius:7px;font-size:14.5px;color:#b8d3f7;white-space:nowrap;transition:color .15s}
#setWin .setSeg button[aria-checked=true]{color:#06205a;font-weight:600;background:linear-gradient(#f4fbff,#a9dcff);box-shadow:0 0 0 1px #e8f7ff,0 0 11px #4bb2ffb8}
.setPair{display:grid;grid-template-columns:1fr 1fr;gap:9px}
#setWin .setPair [hidden]{display:none}#setWin .setPair.three .setGo[data-k=code]{grid-column:1/-1;order:-1}#setWin .setCard{display:grid;justify-items:start;grid-template-columns:auto 1fr;column-gap:9px;align-items:center;min-height:58px;padding:8px 11px;border-radius:10px;text-align:left;background:#0b2866;box-shadow:inset 0 0 0 1px #4f97e666;color:#b8d3f7}
.setCard svg{grid-row:span 2;width:25px;height:25px;color:#6fb4f2}.setCard b{font-weight:600;font-size:16px;line-height:1.15;color:#e4f1ff}.setCard small{font-size:12.5px;line-height:1.25}
#setWin .setCard[aria-checked=true]{background:linear-gradient(160deg,#2f86d9,#1552a8);box-shadow:inset 0 0 0 1.5px #d9f6ff,0 0 12px #38a6ff99;color:#e4f3ff}.setCard[aria-checked=true] svg{color:#ffe08a}.setCard[aria-checked=true] b{color:#fff}
#setWin .setLine{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:50px;padding:0 13px;border-radius:10px;background:#0b2866;box-shadow:inset 0 0 0 1px #4f97e666}.setLine .setName{margin:0}
.setKnob{position:relative;flex:none;width:54px;height:30px;border-radius:15px;background:#061a4a;box-shadow:inset 0 1px 4px #020a22,0 0 0 1px #4f97e6;transition:background .2s}.setKnob:after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:linear-gradient(#cddcf0,#8fa9cc);transition:transform .22s cubic-bezier(.3,1.4,.5,1),background .2s}
.setLine[aria-checked=true] .setKnob{background:linear-gradient(#2fa4ff,#1572dc);box-shadow:0 0 0 1px #d9f6ff,0 0 10px #38a6ff}.setLine[aria-checked=true] .setKnob:after{transform:translateX(24px);background:linear-gradient(#fff,#d6ecff)}
#setWin .setGo{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:10px;font-weight:600;font-size:16px;color:#fff;text-shadow:0 1px 0 #041238;background:linear-gradient(#1c56b4,#0a2f7c 55%,#0f479f);box-shadow:inset 0 0 0 1.5px #7fd6ff,0 0 10px #2a93ff66}.setGo svg{width:23px;height:23px;color:#ffe08a}#setWin .setGo:active{transform:scale(.97);filter:brightness(1.3)}
#setWin button:focus-visible,#setButton:focus-visible{outline:2px solid #ffe08a;outline-offset:2px}
#setWin .setApp[hidden],#setWin .setSteps[hidden],#setWin section[hidden],#setWin .setTwo [hidden]{display:none}.setTwo{display:grid;gap:9px}.setApp{display:grid;gap:9px}#setWin .setApp .setGo{background:linear-gradient(#ffe39a,#f0b13c 60%,#d98c1f);color:#3a2204;text-shadow:none;box-shadow:inset 0 0 0 1.500px #fff3cf,0 0 12px #ffc55780}.setApp .setGo svg{color:#3a2204}.setSteps{padding:10px 14px;border-radius:10px;background:#0b2866;box-shadow:inset 0 0 0 1px #4f97e666;font-size:14px;line-height:1.550;color:#dcebff}.setSteps b{font-weight:600;color:#fff}.setSteps ol{margin:4px 0 4px;padding-left:20px}.setSteps svg{width:17px;height:17px;vertical-align:-3px;color:#8fe0ff}.setSteps small{font-size:12.500px;color:#a9c6ee}.setNote.setFull{margin:0;padding:8px 12px;border-radius:10px;background:#0b2866;box-shadow:inset 0 0 0 1px #4f97e666}.setFull b{display:block;font-weight:600;font-size:14.500px;color:#fff}
#setWin{box-sizing:border-box;overflow:hidden;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:radial-gradient(ellipse,#09204b50,#020e30b5);backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px)}
#setWin [hidden]{display:none!important}
#setWin .setBox{margin:0;width:min(456px,100%);height:min(268px,100%);min-height:0;display:flex;flex-direction:column;filter:drop-shadow(0 5px 14px #00082299) drop-shadow(0 0 4px #2a96fcaa);animation-duration:.21s}
#setWin .setBox:before{background:linear-gradient(#0c2b62 0,#091e4c 43px,#143c78 44px,#113571 72%,#0e2d65)}
#setWin .setTop{display:grid;grid-template-columns:auto 1fr 40px;gap:10px;padding:0 5px 0 14px;flex:0 0 44px;height:44px;border-bottom-color:#66b8ff55}
#setWin .setTop h2{display:flex;align-items:center;gap:6px;font-size:16px;white-space:nowrap}
#setWin .setTop h2 svg{width:18px;height:18px;color:#ffe29d}
#setWin .setShut{position:static;width:40px;height:40px;border-radius:50%}
#setWin .setShut svg{width:18px;height:18px}
#setWin .setTabs{align-self:stretch;display:grid;grid-template-columns:1.2fr 1fr .9fr;min-width:0}
#setWin .setTabs button{position:relative;inset:auto;font-size:14px;font-weight:600;line-height:1.2;white-space:nowrap;color:#bdd8ff;border-bottom:2px solid transparent}
#setWin .setTabs [aria-selected=true]{background:linear-gradient(0deg,#298de980,transparent 96%);color:white;border-bottom-color:#8fe8ff;text-shadow:0 0 7px #57caff}
#setWin .setTabs [aria-selected=true]:after{content:'';position:absolute;bottom:-4px;left:calc(50% - 3px);width:6px;height:6px;background:#ffda72;transform:rotate(45deg);box-shadow:0 0 5px #79eaff}
#setWin .setPage{min-height:0;flex:1;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#76bcff #112e5b;display:flex;flex-direction:column;justify-content:space-between;gap:9px;padding:12px 16px 14px}
#setWin .setPage>*{flex:none;min-width:0}
#setWin .setName{font-size:14px;line-height:1.35;margin:0 0 5px;gap:6px}
#setWin .setName svg{width:16px;height:16px}
#setWin .setLabel{display:flex;align-items:center;justify-content:space-between;gap:2px 8px;flex-wrap:wrap;margin:0 0 5px}
#setWin .setLabel .setName,#setWin .setLine .setName{margin:0}
#setWin .setNote{font-size:12px;line-height:1.3;min-height:0;margin:3px 0 0;color:#c8e0ff}
#setWin .setLabel .setNote{margin:0}
#setWin .setSeg{grid-auto-columns:minmax(0,1fr);gap:2px;padding:3px}
#setWin .setSeg button{font-size:14px;min-width:0;min-height:36px}
#setWin .setPair,#setWin .setTwo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#setWin .setPair .setGo:only-child,#setWin .setPair [data-k=map]:last-child{grid-column:1/-1}
#setWin .setPair.three .setGo[data-k=code]{grid-column:auto;order:0}
#setWin .setCard{min-height:43px;padding:5px 9px;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
#setWin .setCard b{font-size:15px}
#setWin .setCard small{font-size:12px}
#setWin .setCard svg{width:18px;height:18px}
#setWin .setLine,#setWin .setGo{min-height:42px;padding:4px 10px;gap:5px;border-radius:9px;font-size:15px}
#setWin .setGo svg{height:19px;width:19px}
#setWin .setKnob{width:40px;height:23px}
#setWin .setKnob:after{width:17px;height:17px}
#setWin [aria-checked=true] .setKnob:after{transform:translateX(17px)}
#setWin .setFull{font-size:12px;padding:5px 9px;margin:0;align-self:center}
#setWin .setFull b{display:inline;margin-right:5px;font-size:13px}
#setWin .setGo[data-k=bench]{background:linear-gradient(#ffe8a7,#ffbe45);color:#362109;text-shadow:none;box-shadow:inset 0 0 0 1px #fff4bf,0 2px #aa5a1b}
#setWin .setGo[data-k=bench] svg{color:#844107}
#setWin .setApp .setGo{background:linear-gradient(#2269b4,#144481);box-shadow:inset 0 0 0 1px #82bbef;color:#fff}
#setWin .setApp .setGo svg{color:#b2e6ff}
#setWin .setApp{gap:6px}
#setWin .setSteps{font-size:13px;padding:9px 12px}
#setWin .setVer{display:flex;gap:10px;align-items:center}
#setWin .setVer .setGo{flex:1;min-width:0;font-size:14px}
#setWin .setVer .setNote{max-width:48%;margin:0;text-align:right}
#setWin button:focus-visible{outline:2px solid #ffe397;outline-offset:-2px}
#setWin .setTabs button:active,#setWin .setShut:active{background-color:#408fe555}
#setWin .setGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(154px,100%),1fr));gap:9px}
#setWin .setGrid section{min-width:0}
#setWin .setGrid:has(>section[hidden]):has(>section[hidden]+section[hidden]){display:none}
#setWin .setPage .setPair:has(>[hidden]){grid-template-columns:minmax(0,1fr)}
#setWin .setTwo:has(>[data-k=full][hidden]):has(>[data-k=fullNote][hidden]){grid-template-columns:minmax(0,1fr)}
#setWin #spPlay{padding-block:9px 12px;gap:6px}
#setWin #spPlay .setName,#setWin #spPlay .setLabel{margin-bottom:3px}
#setWin #spPlay .setLabel .setName{margin-bottom:0}
#setWin #spPlay .setNote{margin-top:1px}
#setWin #spSystem{justify-content:space-evenly;padding-block:10px 12px;gap:7px}
@media(max-height:300px){#setWin .setPage{gap:6px;padding:8px 13px 10px}#setWin .setSeg button{min-height:33px}#setWin .setCard,#setWin .setLine,#setWin .setGo{min-height:38px}}
@media(max-width:460px){#setWin .setCard{padding-inline:6px;display:grid;grid-template-columns:auto auto;column-gap:6px;row-gap:1px;justify-content:center}#setWin .setCard svg{grid-row:span 2}#setWin .setBox{height:min(315px,100%)}#setWin .setTop{padding-left:10px;gap:3px}#setWin .setTop h2{font-size:14px}#setWin .setTop h2 svg{display:none}#setWin .setTabs button{font-size:13px}#setWin .setPage{padding-inline:12px}#setWin .setSeg button{font-size:13px}#setWin .setLine .setName svg{display:none}#setWin .setLine{padding-inline:7px}#setWin .setLine .setName{font-size:13px}}
@media(prefers-reduced-motion:reduce){#setWin .setBox{animation:none}}
@media(prefers-reduced-motion:reduce){#setWin,.setBox{animation:none}#setButton svg,.setKnob:after{transition:none}}
/* the result of the FPS test wears the same glass */
body #benchCard{z-index:39;font:400 14px/1.5 NineUI,system-ui,sans-serif;color:#eaf5ff}body #benchCard:not(.run){background:#041238cc}body #benchCard>div{border:1px solid #7fd6ff;border-radius:14px;background:linear-gradient(#0a2560,#1b468a);box-shadow:0 0 14px #2f9bff99}body #benchCard h3{font:600 18px/1.3 NineUI,system-ui,sans-serif;text-align:center;color:#fff;text-shadow:0 0 9px #4bb2ff}body #benchCard small{color:#c4dcff}body #benchCard button{border-radius:10px;border:0;color:#fff;background:linear-gradient(#1c56b4,#0a2f7c 55%,#0f479f);box-shadow:inset 0 0 0 1.5px #7fd6ff,0 0 10px #2a93ff66;min-height:44px}`
const st=document.createElement('style');st.textContent=css;document.head.append(st)
const gear=document.createElement('button');gear.id='setButton';gear.type='button';gear.setAttribute('aria-label','ตั้งค่า');gear.setAttribute('aria-haspopup','dialog');gear.setAttribute('aria-expanded','false');gear.innerHTML=svg('gear')
const win=document.createElement('div');win.id='setWin';win.hidden=true
win.innerHTML=`<div class="setBox" role="dialog" aria-modal="true" aria-labelledby="setTitle"><div class="setTop"><h2 id="setTitle">${svg('gear')}ตั้งค่า</h2><div class="setTabs" role="tablist" aria-label="หมวดการตั้งค่า"><button type="button" role="tab" data-tab="Image" id="stImage" aria-controls="spImage">ภาพและ FPS</button><button type="button" role="tab" data-tab="Play" id="stPlay" aria-controls="spPlay">การเล่น</button><button type="button" role="tab" data-tab="System" id="stSystem" aria-controls="spSystem">ระบบ</button></div><button type="button" class="setShut" aria-label="ปิด">${svg('shut')}</button></div><div id="spImage" class="setPage" role="tabpanel" aria-labelledby="stImage"><section><div class="setLabel"><p class="setName" id="setPic">${svg('pic')}คุณภาพกราฟิก</p><p class="setNote" data-k="gfxNote"></p></div><div class="setSeg" role="radiogroup" aria-labelledby="setPic" data-k="gfx"></div></section><section><p class="setName" id="setFps">${svg('bolt')}อัตราเฟรม</p><div class="setPair" role="radiogroup" aria-labelledby="setFps" data-k="fps"></div></section><div class="setPair"><button type="button" class="setLine" role="switch" data-k="rate" hidden><span class="setName">${svg('dial')}แสดง FPS</span><span class="setKnob"></span></button><button type="button" class="setGo" data-k="bench">${svg('dial')}วัด FPS</button></div></div><div id="spPlay" class="setPage" role="tabpanel" aria-labelledby="stPlay" hidden><section data-k="hourBox"><div class="setLabel"><p class="setName" id="setHour">${svg('hour')}ช่วงเวลา</p><p class="setNote" data-k="hourNote"></p></div><div class="setSeg" role="radiogroup" aria-labelledby="setHour" data-k="hour"></div></section><div class="setGrid"><section data-k="mostBox" hidden><p class="setName" id="setMost">${svg('folk')}ผู้เล่นอื่นรอบตัว</p><div class="setSeg" role="radiogroup" aria-labelledby="setMost" data-k="most"></div><p class="setNote" data-k="mostNote"></p></section><section data-k="padBox" hidden><p class="setName" id="setPad">${svg('pad')}ปุ่มสกิลตอนไม่สู้</p><div class="setSeg" role="radiogroup" aria-labelledby="setPad" data-k="pad"></div><p class="setNote" data-k="padNote"></p></section></div><div class="setPair"><button type="button" class="setGo" data-k="map">${svg('map')}ดูทั้งแมพ</button><button type="button" class="setGo" data-k="code" hidden>${svg('code')}กรอกโค้ด</button></div></div><div id="spSystem" class="setPage setBody" role="tabpanel" aria-labelledby="stSystem" hidden><section data-k="turnBox"><div class="setLabel"><p class="setName" id="setTurn">${svg('turn')}แนวจอ</p><p class="setNote" data-k="turnNote"></p></div><div class="setSeg" role="radiogroup" aria-labelledby="setTurn" data-k="turn"></div></section><div class="setTwo"><button type="button" class="setLine" role="switch" data-k="snd"><span class="setName"></span><span class="setKnob"></span></button><button type="button" class="setLine" role="switch" data-k="full"><span class="setName">${svg('full')}เต็มจอ</span><span class="setKnob"></span></button><p class="setNote setFull" data-k="fullNote" hidden></p></div><div class="setApp" data-k="appBox" hidden><button type="button" class="setGo" data-k="app">${svg('app')}ติดตั้งเกมลงเครื่อง</button><div class="setSteps" data-k="appHow" hidden><b>ทำครั้งเดียว 3 ขั้น แล้วเปิดจากไอคอนได้เต็มจอ</b><ol><li>แตะปุ่มแชร์ ${svg('share')} ของเบราว์เซอร์</li><li>เลือก "เพิ่มไปยังหน้าจอโฮม"</li><li>แตะ "เพิ่ม" แล้วเปิดเกมจากไอคอน ROMU</li></ol><small data-k="appNote"></small></div></div></div></div>`
document.body.append(gear,win)
const q=k=>win.querySelector('[data-k='+k+']'),box=win.firstChild
const GFX=[['auto','ออโต้'],['low','ต่ำ'],['mid','กลาง'],['high','สูง'],['ultra','สุด']],NOTE={low:'ลื่นสุด เหมาะกับเครื่องเก่า',mid:'สวยกับลื่นพอดีกัน',high:'แสงและสกิลสวยขึ้น',ultra:'คมชัดสุด ใช้แบตมากสุด'},TH=Object.fromEntries(GFX)
const radio=(host,list,html,set,cls='')=>{for(const [v,...t] of list){const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('role','radio');b.dataset.v=v;b.innerHTML=html(v,...t);b.onclick=()=>{set(v);paint()};host.append(b)}
 host.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const L=[...host.children],n=L[(L.indexOf(document.activeElement)+d+L.length)%L.length];n.click();n.focus()}}
radio(q('gfx'),GFX,(v,t)=>t,v=>api.gfx.set(v))
radio(q('fps'),[['30'],['60']],v=>v==='30'?svg('cell')+'<b>30 เฟรม</b><small>ประหยัดแบต</small>':svg('bolt')+'<b>60 เฟรม</b><small>ลื่นกว่า</small>',v=>api.fps.set(+v),'setCard')
if(api.hour)radio(q('hour'),[['auto','ออโต้'],['morning','เช้า'],['day','กลางวัน'],['evening','เย็น'],['night','กลางคืน']],(v,t)=>t,v=>api.hour.set(v))
if(api.turn)radio(q('turn'),[['auto','อัตโนมัติ'],['tall','แนวตั้ง'],['wide','แนวนอน']],(v,t)=>t,v=>api.turn.set(v))
if(api.pad)radio(q('pad'),[['auto','เก็บเข้า'],['open','กางไว้']],(v,t)=>t,v=>api.pad.set(v))
if(api.most)radio(q('most'),[['0','ซ่อน'],['6','น้อย'],['14','ปกติ']],(v,t)=>t,v=>api.most.set(+v))
const mark=(host,v)=>{for(const b of host.children){const on=b.dataset.v===String(v);b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1}}
function paint(){q('padBox').hidden=!api.pad;if(api.pad){const v=api.pad.get();mark(q('pad'),v);q('padNote').textContent=v==='auto'?'แสดงอัตโนมัติเมื่อเจอมอน':'แสดงสกิลและยาตลอดเวลา'}q('mostBox').hidden=!api.most;if(api.most){const n=api.most.get();mark(q('most'),n);q('mostNote').textContent=n?'สูงสุด '+n+' คน และเพื่อนในปาร์ตี้':'แสดงเฉพาะเพื่อนในปาร์ตี้'}q('hourBox').hidden=!api.hour;if(api.hour){const t=api.hour.get();mark(q('hour'),t);q('hourNote').textContent=t==='auto'?'ในเกม '+api.hour.text()+' น. · '+api.hour.part()+'':'กดออโต้เพื่อให้เวลาเดินต่อ'}const g=api.gfx.get();mark(q('gfx'),g);q('gfxNote').textContent=g==='auto'?'ปรับตามเครื่อง'+(TH[api.gfx.now()]?' · ตอนนี้ใช้ระดับ'+TH[api.gfx.now()]:''):NOTE[g];mark(q('fps'),api.fps.get());{const can=!!api.turn&&api.turn.can();q('turnBox').hidden=!can;if(can){const t=api.turn.get(),n=api.turn.now();mark(q('turn'),t);q('turnNote').textContent=n>0?'ตะแคงเครื่องไปทางซ้าย ภาพจะตั้งตรงพอดี':n<0?'ตั้งเครื่องขึ้น ภาพจะตั้งตรงพอดี':t==='auto'?'หมุนตามเครื่อง':t==='wide'?'เล่นแนวนอนเสมอ':'เล่นแนวตั้งเสมอ'}}{const f=api.full,b=q('full'),n=q('fullNote');b.hidden=!f||!f.can;n.hidden=!f||f.can||f.app;if(f&&f.can){b.setAttribute('aria-checked',f.on);b.setAttribute('aria-label','เต็มจอ '+(f.on?'เปิดอยู่':'ปิดอยู่'))}else if(f&&!f.app)n.innerHTML='<b>เต็มจอ</b>'+(api.app&&api.app.state==='steps'?'เมื่อเปิดจากหน้าจอโฮม':'เบราว์เซอร์นี้ไม่ให้หน้านี้เปิดเต็มจอ');const a=api.app?api.app.state:'none';q('appBox').hidden=a!=='ready'&&a!=='steps';q('appNote').textContent=window.realmCloud&&realmCloud.state!=='none'?'เปิดจากไอคอนครั้งแรก ให้เข้าสู่ระบบด้วยไอดีเดิม ของอยู่ครบ':'ไอดีในไอคอนนี้แยกจากที่เล่นในเบราว์เซอร์'}{const b=q('rate');b.hidden=!api.rate;if(api.rate){const v=api.rate.get();b.setAttribute('aria-checked',v);b.setAttribute('aria-label','แสดง FPS บนจอ '+(v?'เปิดอยู่':'ปิดอยู่'))}}const on=api.sound.get(),s=q('snd');s.setAttribute('aria-checked',on);s.firstChild.innerHTML=svg(on?'loud':'mute')+'เสียงในเกม';s.setAttribute('aria-label','เสียงในเกม '+(on?'เปิดอยู่':'ปิดอยู่'))}
const tabs=[...box.querySelectorAll('[role=tab]')]
function pickTab(key,focus=false){
 for(const button of tabs){
  const active=button.dataset.tab===key,panel=box.querySelector('#'+button.getAttribute('aria-controls'))
  button.tabIndex=active?0:-1
  button.setAttribute('aria-selected',String(active));panel.hidden=!active
  if(active){panel.scrollTop=0;if(focus)button.focus({preventScroll:true})}
 }
}
tabs.forEach((b,i)=>{
 b.onclick=()=>pickTab(b.dataset.tab)
 b.onkeydown=e=>{
  const n=tabs.length,j={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]
  if(j!==undefined){e.preventDefault();pickTab(tabs[j].dataset.tab,true)}
 }
})
let open=false
function show(){if(open||api.busy())return;open=true;api.opened();paint();pickTab('Image');win.hidden=false;win.scrollTop=0;gear.setAttribute('aria-expanded','true');tabs[0].focus({preventScroll:true})}
function hide(back=true){if(!open)return;open=false;win.hidden=true;gear.setAttribute('aria-expanded','false');api.closed();if(back)gear.focus({preventScroll:true});gear.blur()}
gear.addEventListener('pointerdown',e=>e.stopPropagation());gear.onclick=show
for(const n of ['pointerdown','touchstart','wheel'])win.addEventListener(n,e=>e.stopPropagation(),{passive:true})
win.onclick=e=>{if(e.target===win)hide()};box.querySelector('.setShut').onclick=()=>hide()
q('full').onclick=()=>{const f=api.full;f.set(!f.on).then(ok=>{if(!ok){q('fullNote').hidden=false;q('fullNote').innerHTML='<b>เต็มจอ</b>เบราว์เซอร์นี้ไม่ให้หน้านี้เปิดเต็มจอ'}else paint()})};q('app').onclick=()=>{if(api.app.state==='steps'){const h=q('appHow');h.hidden=!h.hidden;if(!h.hidden)h.scrollIntoView({block:'nearest'})}else api.app.install().then(paint)};if(api.app)api.app.changed=()=>{if(open)paint()}
if(api.full)api.full.changed=()=>{if(open)paint()}
addEventListener('resize',()=>{if(open)paint()})
q('snd').onclick=()=>{api.sound.set(!api.sound.get());paint()}
q('rate').onclick=()=>{api.rate.set(!api.rate.get());paint()}
q('map').onclick=()=>{hide(false);api.map()};q('code').onclick=()=>{hide(false);api.code()};if(api.code){q('code').hidden=false;q('code').parentNode.classList.add('three')}q('bench').onclick=()=>{const b=q('bench'),t=b.lastChild;if(!api.benchReady()){t.textContent='รอสักครู่…';setTimeout(()=>t.textContent='วัด FPS',1500);return}hide(false);api.bench()}
const keys=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();hide()}else if(e.key==='Tab'){const L=[...win.querySelectorAll('button')].filter(b=>b.tabIndex>=0&&!b.disabled&&!b.closest("[hidden]")&&b.getClientRects().length),i=L.indexOf(document.activeElement),n=e.shiftKey?i<=0?L.length-1:i-1:i===L.length-1?0:i+1;e.preventDefault();L[n].focus()}}
win.addEventListener('keydown',keys)
// Safari does not give a pressed button the focus: the keys still belong to the window while it is open
window.addEventListener('keydown',e=>{if(open&&!win.contains(e.target))keys(e)},true)
return {get isOpen(){return open},open:show,close:hide,paint}}
