/* Everything on the glass, laid out after the owner's sheet: a computer, a phone upright, a phone lying down.
   The old parts (life, coins, chat, skills, EXP) are the same elements in new places; new are the quest, the menu bar, the small map and, on a computer, the skill bar.
   window.makeHud(api) -> {tick,read,mode} */
window.makeHud=function(api){
const id=k=>document.getElementById(k),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
const P={
 shop:'<path d="M1.800 3.600h3.400l1 3.200h15.900l-2.500 8.800H8.600L4.500 4.900M1.800 3.600h3.400" fill="currentColor" stroke-width="1.700"/><path d="M8 9.500h12.500M12 6.800l.8 8.500M16.700 6.800l-.8 8.500" stroke="#143061" stroke-width="1"/><circle cx="10" cy="19.500" r="2" fill="currentColor" stroke="none"/><circle cx="17.500" cy="19.500" r="2" fill="currentColor" stroke="none"/>',
 guild:'<path d="M12 1.800 20.500 4.300v8.400c0 4.500-3.700 7.500-8.500 9.600-4.800-2.100-8.500-5.100-8.500-9.600V4.300z" fill="#ffd27a" stroke="#fff3cf" stroke-width="1.200"/><path d="M12 6.500v10.500M8.300 9.500h7.400M12 6.500l-1.800 2M12 6.500l1.800 2" stroke="#4a3208" stroke-width="1.700"/>',
 friend:'<g fill="currentColor" stroke="none"><circle cx="16.300" cy="7.800" r="3.300" opacity=".75"/><path opacity=".75" d="M13.800 12.800c4.800-1.300 8.200 1.200 8.700 6.200h-5.200c-.4-2.600-1.500-4.700-3.500-6.200z"/><circle cx="8.700" cy="7.600" r="4.200"/><path d="M1 20.500c.4-4.900 3.300-7.500 7.700-7.500s7.300 2.600 7.700 7.500z"/></g>',
 mail:'<rect x="2" y="5" width="20" height="14.500" rx="1.800" fill="currentColor" stroke="none"/><path d="m3 6.500 9 7 9-7M3 18.300l6-6M21 18.300l-6-6" stroke="#143061" stroke-width="1.400"/>',
 bag:'<path d="M8.300 6V4.500A2.200 2.200 0 0 1 10.500 2.300h3a2.200 2.200 0 0 1 2.200 2.200V6" stroke-width="1.900"/><path d="M7.500 5.300h9a3.700 3.700 0 0 1 3.700 3.700v11.200a1.600 1.600 0 0 1-1.600 1.600H5.400a1.600 1.600 0 0 1-1.600-1.600V9a3.700 3.700 0 0 1 3.700-3.700z" fill="currentColor" stroke="none"/><path d="M4 12h16M10 12v2.700h4V12" stroke="#143061" stroke-width="1.500"/>',lock:'<path d="M6 10.500h12v9.500H6zM8.500 10.500V7.500a3.500 3.500 0 0 1 7 0v3"/>',
 chat:'<path d="M4 4.500h16a1.800 1.800 0 0 1 1.800 1.800v8.900A1.800 1.800 0 0 1 20 17h-8.500L7 20.800V17H4a1.800 1.800 0 0 1-1.800-1.800V6.300A1.800 1.800 0 0 1 4 4.500z" fill="currentColor" stroke="none"/><path d="M7.500 10.800h.1M12 10.800h.1M16.500 10.800h.1" stroke="#0b1f3f" stroke-width="2.600"/>',
 smile:'<circle cx="12" cy="12" r="9.500" fill="currentColor" stroke="none"/><path d="M8.700 9.300h.1M15.200 9.300h.1" stroke="#0b1f3f" stroke-width="2.700"/><path d="M7.600 13.700c1.900 3.400 6.900 3.400 8.800 0" stroke="#0b1f3f" stroke-width="1.900"/>',
 aim:'<circle cx="12" cy="12" r="6.500"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/>',
 swords:'<path d="M20.500 3.500 9 15M20.500 3.500l-5 1L6.800 13.200l4 4L19.500 8.500zM5 13.500l5.500 5.500M7.500 16.500 3.500 20.500M3.500 3.500 15 15M3.500 3.500l5 1L12 8M4.500 8.500 8 12M19 13.500 13.500 19M16.500 16.500l4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>'}
const svg=(k,w=1.800)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg>`
const css=`
body.hud{--sl:max(12px,env(safe-area-inset-left));--sr:max(12px,env(safe-area-inset-right));--st:max(10px,env(safe-area-inset-top));--sb:max(8px,env(safe-area-inset-bottom));--ink:#0a1b3d;--line:#8fd6ff}
/* who he is */
.hud #hud{left:var(--sl);top:var(--st);width:auto;height:auto;padding:0;background:none;border:0;border-radius:0;transform:none;box-shadow:none;display:grid;grid-template-columns:62px auto;column-gap:4px;align-items:start;z-index:4;font:600 14px/1.2 NineUI,system-ui,sans-serif;color:#fff;pointer-events:none}
.pfFace{width:62px;height:62px;filter:drop-shadow(0 0 1px #e6f7ff) drop-shadow(0 0 6px #3aa8ff)}
.hud #hud #face{position:relative;left:0;top:0;width:62px;height:62px;transform:none;padding:3px;background:linear-gradient(#f2fbff,#6cc4ff);clip-path:polygon(50% 0,86% 14%,100% 50%,86% 86%,50% 100%,14% 86%,0 50%,14% 14%);pointer-events:auto}.hud #hud #face img{border-radius:0;background:linear-gradient(#5d7fb8,#26406f);clip-path:inherit}
.pfBody{padding-top:5px}.pfName{background:linear-gradient(90deg,#0a1b3d99,#0a1b3d66 55%,#0a1b3d00);margin-left:-8px;display:flex;gap:9px;align-items:baseline;padding-left:17px;height:19px;max-width:calc(100vw - 170px);white-space:nowrap;text-shadow:0 1px 2px #041030,0 0 5px #041030}.pfName b{font-weight:600;overflow:hidden;text-overflow:ellipsis}
.pfRail{position:relative;width:156px;height:17px;margin-left:-3px;padding:2px 9px 2px 5px;background:#081634e0;clip-path:polygon(4px 0,100% 0,calc(100% - 13px) 100%,0 100%)}.pfLine{height:2px;width:172px;margin:1px 0 0 1px;background:linear-gradient(90deg,#8fd6ff,#8fd6ff 60%,#8fd6ff00)}
.hud #hud #hp{height:100%;background:linear-gradient(#c9ff6a,#6fd62a 55%,#4cb71d);clip-path:polygon(2px 0,100% 0,calc(100% - 9px) 100%,0 100%)}.hud #hud #hpText{transform:none;padding:0 6px 0 0;font:600 12px/1 NineUI,system-ui,sans-serif}
.pfRow{display:flex;gap:6px;align-items:center;margin:3px 0 0 9px;height:24px}.hud #hud #coins,html .hud #hud #power{position:static;height:23px;padding:0 9px 0 2px;border:0;background:#0a1b3d99;font:600 14px/1 NineUI,system-ui,sans-serif}.hud #hud #coins svg,.hud #hud #power svg{width:19px;height:19px}.hud #hud #power{background:#7a3410d9;font-size:12.500px}
/* what to do next */
#quest{position:fixed;z-index:4;left:var(--sl);top:calc(var(--st) + 84px);right:auto;bottom:auto;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;aspect-ratio:auto;width:212px;min-height:62px;padding:6px 24px 8px 9px;border:0;border-radius:0;text-align:left;background:linear-gradient(90deg,#0a1b3de8 62%,#0a1b3d00);box-shadow:inset 2px 0 0 #8fd6ff;color:#fff;font:400 13px/1.350 NineUI,system-ui,sans-serif;touch-action:manipulation;transition:opacity .3s}
#quest h4{display:flex;align-items:center;gap:7px;margin:0 0 3px;font:600 14px/1.300 NineUI,system-ui,sans-serif;color:#ffdc8a}#quest h4 i{flex:none;display:grid;place-items:center;width:15px;height:15px;margin:2px;transform:rotate(45deg);border:1.500px solid #ffcf66;background:#4a3208}#quest h4 i:before{content:"!";transform:rotate(-45deg);font:600 12px/1 NineUI,system-ui,sans-serif;color:#ffe9b0}
#quest p{position:relative;margin:0;padding-left:18px}#quest p+p{color:#c9dcf6;font-size:12.500px;white-space:nowrap}#quest h4+p:before{content:"";position:absolute;left:5px;top:6px;border:4px solid transparent;border-left:6px solid #8fd6ff;border-right:0}#quest:after{content:"";position:absolute;right:8px;top:27px;border:7px solid transparent;border-left:11px solid #ffcf66;border-right:0;filter:drop-shadow(0 1px 1px #04102e)}#quest:active{filter:brightness(1.250)}
#quest.done h4{color:#a8f58a}#quest.done h4 i{border-color:#8fe86c;background:#1c4a12}#quest.done:after{display:none}
/* the bar of doors */
#menuBar{position:fixed;z-index:8;right:calc(var(--sr) + var(--map) + 12px);top:var(--st);display:flex;gap:0;padding:3px 7px;isolation:isolate;filter:drop-shadow(0 0 4px #2f9bff80)}#menuBar:before,#menuBar:after{content:"";position:absolute;inset:0;z-index:-2;background:#8fd6ffb3;clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px),0 9px)}#menuBar:after{inset:1px;z-index:-1;background:linear-gradient(#12305f,#0a1b3d)}
.hud #menuBar button{position:relative;inset:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:clamp(43px,6.200vw,52px);height:46px;aspect-ratio:auto;padding:0;border:0;border-radius:7px;background:none;box-shadow:none;color:#f2f8ff;font:600 12px/1.200 NineUI,system-ui,sans-serif;touch-action:manipulation}.hud #menuBar button svg{width:23px;height:23px;color:inherit;filter:drop-shadow(0 1px 2px #041030)}.hud #menuBar button:active{background:#8fd6ff33}.hud #menuBar button:after{inset:0}.hud #menuBar button[aria-expanded=true] svg{transform:none}
#menuBar button.shutDoor{color:#cbd9f0}#menuBar .shutDoor>svg{opacity:.82}#menuBar .shutDoor em{position:absolute;left:calc(50% + 7px);top:2px;width:15px;height:15px;display:grid;place-items:center;border-radius:50%;background:#1d3767;box-shadow:0 0 0 1px #8fd6ff99;color:#fff}.hud #menuBar .shutDoor em svg{width:9px!important;height:9px!important;filter:none}.hud.pc #menuBar .shutDoor em{width:17px;height:17px;left:calc(50% + 9px)}.hud.pc #menuBar .shutDoor em svg{width:11px!important;height:11px!important}
.hud #menuBar #bagButton b{right:5px;top:-1px}
/* the small map */
#mini{position:fixed;z-index:7;right:var(--sr);top:var(--st);left:auto;bottom:auto;width:var(--map);height:var(--map);aspect-ratio:1;padding:0;border:0;border-radius:50%;background:#0a1b3d;box-shadow:0 0 0 2px #d9f3ff,0 0 0 4px #2b6fb8b3,0 0 11px #2f9bffa6;touch-action:manipulation}#mini canvas{display:block;width:100%;height:100%;border-radius:50%}#mini:before{content:"N";position:absolute;left:50%;top:-8px;margin-left:-9px;width:18px;height:16px;border-radius:8px;background:#0a1b3d;box-shadow:0 0 0 1px #d9f3ff;font:600 11px/16px NineUI,system-ui,sans-serif;color:#fff;text-align:center;z-index:1}
/* talk and gestures */
#chatPill{position:fixed;z-index:6;left:var(--sl);display:flex;align-items:center;height:40px;padding:0 5px;border-radius:20px;background:#0b2145d9;box-shadow:inset 0 0 0 1px #8fd6ff99,0 0 8px #2f9bff40}#chatPill [hidden]{display:none!important}
.hud #chatPill button{position:relative;inset:auto;display:flex;align-items:center;justify-content:center;gap:7px;width:50px;height:40px;aspect-ratio:auto;padding:0;border:0;border-radius:18px;background:none;box-shadow:none;color:#f2f8ff;font:600 14px/1 NineUI,system-ui,sans-serif;touch-action:manipulation}.hud #chatPill button:active{background:#8fd6ff33}#chatPill button svg{width:24px;height:24px}#chatPill button+button:before{content:"";position:absolute;left:0;top:11px;height:18px;width:1px;background:#8fd6ff80}#chatPill button span{display:none}
#chatPill #unread{position:absolute;right:3px;top:0;min-width:17px;height:17px;padding:0 4px;border:0;border-radius:9px;background:#f2495c;font:600 11px/17px NineUI,system-ui,sans-serif;color:#fff;text-align:center}
.hud #talk{left:var(--sl);top:calc(var(--st) + 84px)}
/* EXP */
.hud #trainHud{display:grid;grid-template:auto auto/auto auto 1fr;align-items:end;column-gap:9px;row-gap:3px;left:var(--sl);right:var(--sr);bottom:var(--sb);font:600 17px/1 NineUI,system-ui,sans-serif;text-shadow:0 1px 2px #041030,0 0 5px #041030}.hud #xpTrack{display:contents}.hud #lvText{grid-area:1/1}.hud #xpPct{grid-area:1/2;padding:0;background:none;clip-path:none;color:#f3ecff;font:600 13px/1.150 NineUI,system-ui,sans-serif;text-shadow:inherit}.hud #xpGain{grid-area:1/3;margin:0;font:600 13px/1.150 NineUI,system-ui,sans-serif;color:#e6c7ff}
.hud #xpRail{grid-area:2/1/3/4;height:8px;margin:0;border:0;border-radius:2px;background:linear-gradient(90deg,#2a1c5ce6,#0a1b3de6 60%);box-shadow:0 0 0 1px #b9a2ffb3,0 0 7px #8f6bff66;transform:skewX(-24deg)}.hud #xpFill{border:0;background:linear-gradient(#e8b0ff,#a868ff 50%,#7a4df0);box-shadow:0 0 8px #b57bff}
/* hands */
.hud #joy{left:calc(var(--sl) + 6px);width:var(--stick);bottom:var(--stickUp);z-index:4}.hud #skillArc{right:var(--sr)}
.hud #skillArc #bJump{border:1.500px solid #f2fbff;background:radial-gradient(ellipse at 48% 9%,#ffffffb0,transparent 42%),linear-gradient(165deg,#6fc4f7,#2a7ad0 52%,#174b96);box-shadow:0 0 0 1.500px #0a2145c4,0 3px 9px #0a1c3c90,inset 0 0 0 1.500px #1c4f94,inset 0 0 0 3.500px #ffffff3d,inset 0 -4px 10px #0a2f6e90}.hud .move#bJump svg{width:81%;height:81%;filter:drop-shadow(0 1px 2px #04163880)}.hud .move#bJump:before{display:none}.man,.gust{transform-origin:32px 40px}
/* gestures open beside their button on a computer */
.hud.pc #emotePanel{left:var(--sl);top:auto;bottom:calc(var(--sb) + 66px);transform:none}
/* news */
.hud #gotList{left:auto;right:var(--sr);align-items:stretch;width:178px;transition:top .3s}.hud .gotCard,.hud .gotCard.big{width:178px;min-width:0;height:38px;padding:0 12px 0 2px;border-radius:19px 4px 4px 19px;background:linear-gradient(90deg,#0a1b3de8 66%,#0a1b3d59);font-size:13.500px;box-shadow:inset 0 0 0 1px #8fd6ff40}.hud .gotCard .ball,.hud .gotCard.big .ball{width:34px;height:34px}.hud .gotCard img,.hud .gotCard.big img{width:30px;height:30px}.hud .gotCard small{display:none}.hud .gotCard{gap:7px;white-space:nowrap}.hud .gotCard.bye{transform:translateX(22px)}.hud .gotCard em{padding-left:0}.hud .gotCard em{font-size:15px}
.hud #toast{font-family:NineUI,system-ui,sans-serif}.hud #bossBar{font-family:NineUI,system-ui,sans-serif}
/* upright phone */
.tall{--map:0px;--stick:92px;--stickUp:calc(var(--sb) + 98px)}.tall #mini,.tall #menuBar .shutDoor{display:none}.tall #menuBar{right:var(--sr);flex-direction:column;gap:9px;padding:0}.hud.tall #menuBar button{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 50% 18%,#2d5f9ce6,#0b2145eb 70%);box-shadow:inset 0 0 0 1px #9fdcff,0 2px 9px #06142970,0 0 8px #2f9bff4d}.hud.tall #menuBar button svg{width:25px;height:25px}.tall #menuBar{filter:none}.tall #menuBar:before,.tall #menuBar:after{display:none}.tall #menuBar button span{display:none}.tall #menuBar #setButton{order:-1}.hud.tall #menuBar #bagButton b{right:-4px;top:-4px}
.tall #chatPill{bottom:calc(var(--sb) + 40px)}.tall #gotList{top:calc(var(--st) + 220px);width:156px}.hud.tall .gotCard,.hud.tall .gotCard.big{width:156px;font-size:13px}.tall.fight #quest{display:none}.tall #skillArc{bottom:calc(var(--sb) + 36px)}
.hud.tall #bossBar{top:calc(var(--st) + 86px);width:58vw;left:calc(50% - 14px)}.hud.tall #toast{top:calc(var(--st) + 160px)!important;left:calc(50% - 27px);max-width:calc(100vw - var(--sl) - var(--sr) - 58px);padding:7px 13px;font-size:14px;text-wrap:balance}.hud.tall.fight #toast{top:calc(var(--st) + 134px)!important}.hud.tall #levelBurst{top:calc(var(--st) + 86px)}.tall.blessed #quest{opacity:0;pointer-events:none}
/* phone lying down */
.wide{--map:clamp(70px,23vh,92px);--stick:clamp(76px,25vh,104px);--stickUp:calc(var(--sb) + 48px)}.wide #quest{width:216px;top:calc(var(--st) + 80px)}.wide #chatPill{bottom:var(--sb);height:36px}.hud.wide #chatPill button{height:36px}.wide #skillArc{bottom:calc(var(--sb) + 2px + .265em)}
.hud.wide #trainHud,.hud.pc #trainHud{left:50%;right:auto;transform:translateX(-50%);width:min(37vw,520px)}
.wide #gotList{right:calc(var(--sr) + 2.990*var(--orb) + 12px);top:calc(var(--st) + 60px);width:160px}.hud.wide .gotCard,.hud.wide .gotCard.big{width:160px;font-size:13px}.hud.wide #bossBar{left:45%;top:calc(var(--st) + 58px);width:25vw}.hud.wide #toast{left:45%;max-width:33vw;top:calc(var(--st) + 100px)!important}.hud.wide #levelBurst{top:calc(var(--st) + 50px)}
@media(max-width:640px){.wide #menuBar .shutDoor{display:none}}
@media(max-width:760px){.wide.fight #quest{display:none}.hud.wide #bossBar{left:calc(var(--sl) + 104px);top:calc(var(--st) + 80px);width:206px}.hud.wide #toast{left:47%;max-width:46vw;top:auto!important;bottom:calc(var(--sb) + 40px)!important}}
@media(max-height:600px){.tall #gotList .gotCard:nth-last-child(n+4){display:none}}
/* computer */
.pc{--map:122px}.pc #joy,.pc #skillArc{display:none}.hud.pc #hud{grid-template-columns:78px auto;font-size:16px}.pc .pfFace,.hud.pc #hud #face{width:78px;height:78px}.pc .pfBody{padding-top:9px}.pc .pfRail{width:236px;height:20px}.pc .pfLine{width:262px}.hud.pc #hud #hpText{font-size:13.500px}.pc #quest{top:calc(var(--st) + 108px);width:290px;font-size:14.500px}.pc #quest h4{font-size:16px}.pc #quest p+p{font-size:13.500px}.pc #quest:after{top:31px}.pc #quest h4+p:before{top:7px}
.hud.pc #menuBar button{width:62px;height:54px;font-size:13px}.hud.pc #menuBar button svg{width:26px;height:26px}.pc #gotList{top:calc(var(--st) + 144px)}
.pc #chatPill{bottom:calc(var(--sb) + 8px);height:46px;padding:0 8px;border-radius:23px}.hud.pc #chatPill button{width:auto;height:46px;padding:0 17px}.pc #chatPill button span{display:inline}.pc #chatPill button+button:before{top:14px}.pc:not(.x) #chatPill .shutDoor{color:#a9bddb}
.tall #chatPill .shutDoor,.wide #chatPill .shutDoor{display:none}
.hud.pc #trainHud{bottom:calc(var(--sb) + 6px)}.hud.pc #bossBar{top:calc(var(--st) + 74px);width:min(29vw,440px)}.hud.pc #toast{top:calc(var(--st) + 132px)!important}.hud.pc #levelBurst{top:calc(var(--st) + 74px)}
#skillBar,#autoBox{display:none}.pc #skillBar{position:fixed;z-index:6;left:50%;bottom:calc(var(--sb) + 48px);transform:translateX(-50%);display:flex;gap:11px}
.hud #skillBar button{position:relative;inset:auto;width:56px;height:56px;aspect-ratio:1;padding:0;border:0;border-radius:9px;display:grid;place-items:center;background:linear-gradient(150deg,#2c6fd8,#0f2f7c 62%,#0a1f57);box-shadow:inset 0 0 0 1.500px #a9e2ff,0 0 11px #2f9bff80;color:#fff;overflow:visible;touch-action:manipulation}.hud #skillBar button:active,.hud #skillBar button.press{filter:brightness(1.350);transform:scale(.95)}#skillBar svg{width:46px;height:46px}#skillBar kbd{display:block;bottom:-11px;min-width:20px;border:0;border-radius:10px;background:#081634;box-shadow:0 0 0 1px #8fd6ff80;font:600 12px/1.300 NineUI,system-ui,sans-serif;color:#fff;text-align:center;z-index:3}
.hud #skillBar .free{background:#0a1b3da6;box-shadow:inset 0 0 0 1px #8fd6ff80;color:#cfe4ff}#skillBar .free svg{width:26px;height:26px}#skillBar i{position:absolute;inset:0;border-radius:9px;display:grid;place-items:center;font:600 20px/1 NineUI,system-ui,sans-serif;background:conic-gradient(#081634d9 var(--cd),#08163459 0);z-index:2}#skillBar i[hidden]{display:none}.hud #skillBar button[data-n]:after{content:attr(data-n);position:absolute;right:-9px;top:-9px;min-width:23px;height:23px;display:grid;place-items:center;border-radius:12px;border:1.500px solid #ffe3b8;background:radial-gradient(circle at 50% 30%,#ff8a35,#c92c06);color:#fff;font:600 13px/1 NineUI,system-ui,sans-serif;text-shadow:0 1px 2px #5a1200;z-index:3}.hud #skillBar button.ripe{box-shadow:inset 0 0 0 1.500px #ffd9a8,0 0 15px 2px #ff7a2ec0}.hud #skillBar button:not(.free){background:linear-gradient(150deg,#4a5a78,#161d2e 62%,#0c111c);box-shadow:inset 0 0 0 1.500px #dfe8f6,0 0 10px #2f9bff50}
.pc #autoBox{position:fixed;z-index:6;right:var(--sr);bottom:calc(var(--sb) + 12px);display:flex;align-items:flex-end;gap:14px}.hud #autoBox button{position:relative;inset:auto;aspect-ratio:1;padding:0;border:0;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 18%,#2d5f9ce6,#0b2145eb 70%);box-shadow:inset 0 0 0 1.500px #9fdcff,0 0 9px #2f9bff59;color:#fff;font:600 14px/1.100 NineUI,system-ui,sans-serif}.hud #autoBox .aim{width:46px;height:46px}.hud #autoBox .auto{width:74px;height:74px}#autoBox svg{width:28px;height:28px}#autoBox .auto svg{width:36px;height:36px}.hud #autoBox .auto[aria-pressed=true]{background:radial-gradient(circle at 50% 18%,#ffdf8a,#c9811f 72%);box-shadow:inset 0 0 0 2px #fff3cf,0 0 16px #ffc557;color:#2f1a02}.hud #autoBox button:active{filter:brightness(1.250)}
.vista #questWin,.vista #quest,.vista #menuBar,.vista #mini,.vista #chatPill,.vista #skillBar,.vista #autoBox{display:none!important}
/* the book */
#questWin{position:fixed;inset:0;z-index:38;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));font:400 14px/1.450 NineUI,system-ui,sans-serif;color:#eaf4ff;overflow:hidden}#questWin[hidden]{display:none}
#questWin *{box-sizing:border-box}.hud #questWin button{position:static;inset:auto;width:auto;height:auto;aspect-ratio:auto;margin:0;border:0;border-radius:0;background:none;box-shadow:none;color:inherit;font:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#questWin .still{position:absolute;inset:-14px;width:calc(100% + 28px);height:calc(100% + 28px);filter:blur(7px) saturate(1.100) brightness(.700)}
.bookCard{position:relative;outline:none;display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);width:min(430px,100%);height:min(640px,100%);border-radius:26px;background:linear-gradient(168deg,#1f4a8cf2,#122a60f5 36%,#0a1940f8 80%);box-shadow:inset 0 0 0 1px #a9dcff4d,inset 0 1px 0 #f0faff99,0 24px 54px #020820b8;animation:bookIn .34s cubic-bezier(.2,1.100,.4,1) both}@keyframes bookIn{0%{opacity:0;transform:translateY(24px) scale(.970)}}
.bookCard:before{content:"";position:absolute;left:16%;right:16%;top:-1px;height:2px;border-radius:2px;background:linear-gradient(90deg,#ffe3a000,#ffe3a0 34%,#fff6dd 50%,#ffe3a0 66%,#ffe3a000)}
.bookCard .seal{position:absolute;left:50%;top:-12px;width:24px;height:24px;margin-left:-12px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(#17356c,#0b1c45);box-shadow:0 0 0 1px #ffe3a0,0 0 10px #ffce7a66}.bookCard .seal svg{width:15px;height:15px}
.bookCard header{display:flex;align-items:center;justify-content:space-between;padding:16px 14px 10px 20px}
.bookTitle{font:600 19px/1.200 NineUI,system-ui,sans-serif;color:#ffe9bd;letter-spacing:.5px;text-shadow:0 1px 3px #04102e}
.hud #questWin .shut{width:40px;height:40px;display:grid;place-items:center;border-radius:50%;font:400 26px/1 system-ui;color:#cfe4ff}.hud #questWin .shut:active{background:#ffffff1f}
.bookList{overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:0 14px 6px;display:flex;flex-direction:column;gap:9px;-webkit-mask-image:linear-gradient(#000 calc(100% - 26px),#0000);mask-image:linear-gradient(#000 calc(100% - 26px),#0000)}
.bookList *{touch-action:pan-y}
.q{position:relative;display:grid;grid-template-columns:34px minmax(0,1fr);gap:11px;padding:11px 13px;border-radius:15px;background:#0b1e48a6;box-shadow:inset 0 0 0 1px #8fd6ff33}
.q.now{background:linear-gradient(120deg,#1b3f7ce0,#0d2355e0);box-shadow:inset 0 0 0 1.500px #8fd6ffb3,0 0 13px #2f9bff40}
.q.wait{opacity:.620}
.q .mark{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#16305f;box-shadow:inset 0 0 0 1.500px #6f9ad0;color:#cfe4ff;font:600 18px/1 NineUI,system-ui,sans-serif;font-style:normal}
.q.now .mark{background:#4a3208;box-shadow:inset 0 0 0 1.500px #ffcf66;color:#ffe9b0}.q.done .mark{background:#8fe86c;box-shadow:inset 0 0 0 1.500px #d8ffc9}.q .mark svg{width:19px;height:19px}
.qHead{display:flex;align-items:baseline;gap:8px}.q h5{margin:0;font:600 15.500px/1.300 NineUI,system-ui,sans-serif;color:#fff}
.q .tag{flex:none;margin-left:auto;padding:1px 8px;border-radius:9px;background:#8fd6ff26;box-shadow:inset 0 0 0 1px #8fd6ff4d;font:600 11.500px/1.500 NineUI,system-ui,sans-serif;color:#bfe4ff}
.q p{margin:3px 0 7px;font-size:12.800px;line-height:1.500;color:#c2d7f2}
.qBar{height:7px;border-radius:4px;background:#061435;box-shadow:inset 0 0 0 1px #8fd6ff33;overflow:hidden}.qBar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#8fe86c,#49c65f);box-shadow:0 0 7px #6be06a80}.q.now .qBar i{background:linear-gradient(90deg,#ffd98a,#ffb03f);box-shadow:0 0 7px #ffc45c80}
.qFoot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:5px;font-size:12.500px;color:#aec6e6}.qFoot b{font-weight:600;color:#ffd98a}
.bookCard footer{padding:10px 16px max(14px,env(safe-area-inset-bottom))}
.hud #questWin .go{display:block;width:100%;min-height:48px;padding:0 18px;border-radius:24px;background:linear-gradient(#2f7fd0,#15488c);box-shadow:inset 0 0 0 1.500px #a9e2ff,0 3px 12px #04102e80;font:600 16px/1 NineUI,system-ui,sans-serif;color:#fff}
.hud #questWin .go:active{filter:brightness(1.200)}.hud #questWin .go:disabled{background:#1b2f55;box-shadow:inset 0 0 0 1px #8fd6ff40;color:#9db4d4}
@media(max-height:470px){.bookCard{width:min(560px,100%);height:100%;border-radius:20px}.bookCard header{padding:10px 10px 7px 16px}.bookTitle{font-size:17px}.bookList{padding:0 12px 4px}.q{padding:9px 11px}.q p{display:none}.bookCard footer{padding:8px 12px max(8px,env(safe-area-inset-bottom))}.hud #questWin .go{min-height:42px}.hud #questWin .shut{width:34px;height:34px;font-size:23px}.q{grid-template-columns:28px minmax(0,1fr);gap:9px}.q .mark{width:28px;height:28px;font-size:16px}.q .mark svg{width:16px;height:16px}}
.hud button:focus-visible{outline:2.500px solid #ffe3a0;outline-offset:2px}`
document.head.append(el('style',{textContent:css}));document.body.classList.add('hud')
/* ---- the old parts go to their new places ---- */
const box=id('hud'),nameB=el('b'),lv=el('span'),rail=el('div',{className:'pfRail'},id('hp'),id('hpText')),row=el('div',{className:'pfRow'},id('coins'),id('power'))
box.append(el('div',{className:'pfFace'},id('face')),el('div',{className:'pfBody'},el('div',{className:'pfName'},lv,nameB),rail,el('div',{className:'pfLine'}),row))
const soon=t=>()=>api.say(t+'ยังไม่เปิดในรุ่นทดสอบ',2200)
const door=(k,t)=>{const b=el('button',{type:'button',className:'shutDoor',innerHTML:svg(k)+'<span>'+t+'</span><em>'+svg('lock',2.600)+'</em>'});b.setAttribute('aria-label',t+' ยังไม่เปิด');b.onclick=soon(t);return b}
const gear=id('setButton'),bag=id('bagButton');gear.append(el('span',{textContent:'ตั้งค่า'}));bag.querySelector('svg').outerHTML=svg('bag')+'<span>กระเป๋า</span>'
const mates=door('friend',api.party?'ปาร์ตี้':'เพื่อน');if(api.party){mates.className='';mates.id='partyButton';mates.setAttribute('aria-label','ปาร์ตี้');mates.querySelector('em').remove();mates.append(el('b',{hidden:true}));mates.onclick=()=>api.party()}
const bar=el('nav',{id:'menuBar'},door('shop','ร้านค้า'),door('guild','กิลด์'),mates,door('mail','จดหมาย'),bag,gear);bar.setAttribute('aria-label','เมนู')
const talk=id('talkOpen'),unread=id('unread'),emote=id('emoteButton');talk.innerHTML=svg('chat')+'<span>แชต</span>';talk.append(unread);emote.innerHTML=svg('smile')+'<span>ท่าทาง</span>'
const party=door('friend','ปาร์ตี้');party.querySelector('em').remove();const pill=el('div',{id:'chatPill'},talk,emote,party)
const mini=el('button',{id:'mini',type:'button'}),face=el('canvas');mini.append(face);mini.setAttribute('aria-label','แผนที่ แตะเพื่อดูทั้งแมพ');mini.onclick=()=>api.map()
const quest=el('button',{id:'quest',type:'button'})
/* ---- the skill bar of a computer ---- */
const ART={ // blue light on blue glass
 atk:'<path d="M50 8 24 38l-5-3 25-27z" fill="#eaf8ff"/><path d="M52 6 27 42l-9 2 1-8z" fill="none" stroke="#7fd6ff" stroke-width="2"/><path d="m14 38 10 9M20 42 9 54" stroke="#cfefff" stroke-width="4" stroke-linecap="round"/><path d="M8 24C16 8 32 2 46 5 30 8 18 14 12 28z" fill="#8fdcff" opacity=".6"/>',
 rush:'<path fill="url(#eS)" d="M3.0 47.0 7.3 45.0 11.7 43.2 16.1 41.5 20.6 40.0 25.2 38.5 29.7 37.0 34.2 35.4 38.7 33.7 43.0 31.8 47.2 29.6 51.2 27.0 54.9 24.0 58.5 20.6 62.0 17.0 62.0 17.0 57.0 17.7 52.2 18.6 47.6 19.9 43.1 21.6 38.8 23.6 34.7 26.0 30.8 28.6 26.8 31.3 23.0 34.1 19.1 36.9 15.1 39.6 11.2 42.2 7.1 44.7 3.0 47.0Z"/><path fill="#0c0f17" d="M9.0 44.5 12.3 42.9 15.7 41.3 19.0 39.7 22.4 38.2 25.8 36.7 29.2 35.3 32.6 33.8 35.9 32.2 39.3 30.6 42.5 28.9 45.7 27.0 48.9 25.1 52.0 23.0 55.0 20.8 55.0 20.8 51.5 22.0 48.0 23.3 44.6 24.7 41.2 26.3 37.9 27.9 34.6 29.7 31.4 31.5 28.2 33.4 25.1 35.3 21.9 37.2 18.7 39.1 15.5 41.0 12.3 42.8 9.0 44.5Z"/><path fill="url(#eE)" d="M4.0 58.0 6.4 57.1 8.9 56.2 11.3 55.4 13.8 54.6 16.3 53.7 18.7 52.9 21.2 52.0 23.6 51.0 25.9 49.9 28.2 48.7 30.5 47.4 32.7 46.0 34.9 44.5 37.0 43.0 37.0 43.0 34.4 43.6 31.9 44.3 29.4 45.0 26.9 45.9 24.5 46.8 22.2 47.9 19.8 49.0 17.6 50.3 15.3 51.6 13.0 52.9 10.8 54.2 8.6 55.5 6.3 56.8 4.0 58.0Z"/><path fill="url(#eE)" d="M2.0 36.0 3.8 35.3 5.7 34.7 7.6 34.1 9.5 33.6 11.4 33.0 13.3 32.4 15.2 31.7 17.0 31.0 18.8 30.1 20.5 29.2 22.2 28.2 23.8 27.0 25.4 25.8 27.0 24.5 27.0 24.5 25.0 24.9 23.0 25.3 21.1 25.8 19.2 26.4 17.4 27.1 15.6 27.9 13.8 28.8 12.1 29.8 10.4 30.8 8.8 31.9 7.1 33.0 5.4 34.0 3.7 35.0 2.0 36.0Z"/><path fill="#cfd9e8" d="M30.0 57.0 31.6 56.4 33.2 55.9 34.9 55.4 36.5 54.9 38.2 54.4 39.8 53.9 41.4 53.3 43.0 52.7 44.6 52.0 46.1 51.2 47.7 50.4 49.1 49.5 50.6 48.5 52.0 47.5 52.0 47.5 50.3 47.9 48.6 48.2 46.9 48.7 45.3 49.2 43.7 49.8 42.1 50.5 40.6 51.2 39.0 52.0 37.5 52.8 36.0 53.7 34.5 54.5 33.0 55.4 31.5 56.2 30.0 57.0Z"/>',
 sweep:'<path fill="url(#eS)" d="M12.9 44.0 15.6 48.4 19.1 52.4 23.6 55.8 28.9 58.3 34.9 59.5 41.3 59.2 47.6 57.3 53.4 53.7 58.1 48.5 61.1 42.2 62.1 35.2 61.1 28.4 58.1 22.3 53.5 17.6 48.1 14.7 42.3 13.6 42.3 13.6 46.1 16.9 49.0 20.9 50.9 25.3 51.9 29.9 51.9 34.5 51.0 39.0 49.1 43.2 46.4 46.9 43.0 50.1 38.9 52.4 34.3 53.7 29.4 54.0 24.6 53.1 20.0 51.1 16.1 48.0 12.9 44.0Z"/><path fill="#0c0f17" d="M15.7 48.7 19.1 51.7 22.9 54.1 27.2 55.7 31.8 56.5 36.5 56.4 41.1 55.3 45.5 53.3 49.4 50.4 52.6 46.7 55.0 42.4 56.3 37.7 56.5 32.8 55.7 28.0 53.8 23.6 51.1 19.8 47.7 16.7 47.7 16.7 50.5 20.2 52.5 24.2 53.7 28.4 54.1 32.8 53.7 37.2 52.4 41.3 50.4 45.2 47.6 48.6 44.3 51.4 40.4 53.6 36.2 54.9 31.8 55.4 27.4 55.0 23.1 53.7 19.2 51.6 15.7 48.7Z"/><path fill="url(#eE)" d="M44.2 28.6 43.3 25.9 42.0 23.3 40.2 20.9 37.8 18.7 34.8 17.0 31.4 15.9 27.7 15.7 23.9 16.4 20.4 18.1 17.4 20.8 15.4 24.2 14.4 28.0 14.7 31.8 16.0 35.2 18.2 38.0 21.0 39.9 21.0 39.9 20.2 37.3 19.9 34.7 20.1 32.2 20.8 29.8 21.8 27.6 23.2 25.6 24.9 23.9 26.9 22.5 29.1 21.6 31.6 21.0 34.1 21.0 36.6 21.5 39.0 22.6 41.2 24.1 43.0 26.2 44.2 28.6Z"/>',
 lift:'<path fill="url(#eS)" d="M16.0 61.0 16.0 56.1 16.7 51.5 17.7 47.0 19.2 42.7 20.9 38.6 22.9 34.5 25.1 30.5 27.3 26.6 29.6 22.6 31.8 18.7 34.0 14.7 36.3 10.8 38.5 6.9 41.0 3.0 41.0 3.0 35.5 5.5 30.5 8.3 26.1 11.3 22.4 14.6 19.4 18.3 17.1 22.2 15.4 26.4 14.3 30.8 13.7 35.5 13.6 40.3 13.8 45.3 14.4 50.5 15.1 55.7 16.0 61.0Z"/><path fill="#0c0f17" d="M18.5 55.0 18.0 50.8 17.9 46.9 18.2 43.0 18.8 39.4 19.7 35.8 20.9 32.4 22.4 29.2 24.1 26.0 26.0 22.9 28.1 19.9 30.5 17.0 33.1 14.2 35.9 11.6 39.0 9.0 39.0 9.0 35.0 11.2 31.4 13.5 28.1 16.0 25.3 18.7 22.9 21.5 21.0 24.6 19.4 27.8 18.3 31.3 17.5 34.9 17.1 38.6 17.0 42.5 17.2 46.6 17.7 50.7 18.5 55.0Z"/><path fill="url(#eE)" d="M39.0 33.0 40.7 32.5 42.4 32.1 44.2 31.7 45.9 31.4 47.7 31.0 49.4 30.6 51.2 30.2 52.8 29.6 54.5 29.0 56.1 28.2 57.6 27.3 59.1 26.3 60.6 25.2 62.0 24.0 62.0 24.0 60.2 24.1 58.3 24.3 56.5 24.6 54.8 25.0 53.1 25.5 51.5 26.1 49.8 26.8 48.3 27.7 46.7 28.5 45.2 29.5 43.7 30.4 42.1 31.3 40.6 32.2 39.0 33.0Z"/><path fill="url(#eE)" d="M42.0 21.0 43.4 20.3 44.8 19.6 46.3 19.0 47.7 18.4 49.2 17.8 50.6 17.2 52.0 16.5 53.3 15.7 54.6 14.8 55.8 13.9 57.0 12.8 58.0 11.6 59.0 10.3 60.0 9.0 60.0 9.0 58.4 9.4 56.8 9.8 55.3 10.4 53.9 11.0 52.5 11.7 51.2 12.6 50.0 13.5 48.8 14.5 47.7 15.6 46.6 16.7 45.5 17.8 44.3 18.9 43.2 20.0 42.0 21.0Z"/><path fill="url(#eE)" d="M38.0 47.0 39.5 46.9 40.9 46.8 42.4 46.7 43.9 46.7 45.4 46.7 46.8 46.6 48.3 46.5 49.7 46.3 51.2 46.0 52.6 45.6 54.0 45.1 55.3 44.4 56.7 43.8 58.0 43.0 58.0 43.0 56.5 42.8 55.0 42.7 53.5 42.7 52.0 42.7 50.5 42.9 49.1 43.2 47.7 43.5 46.3 44.0 44.9 44.5 43.5 45.0 42.2 45.5 40.8 46.1 39.4 46.6 38.0 47.0Z"/><path fill="#cfd9e8" d="M4 62Q18 55 32 62Z"/>',
 burst:'<path fill="url(#eS)" d="M4.0 14.0 7.6 17.2 11.2 20.4 14.9 23.5 18.6 26.5 22.3 29.4 26.2 32.2 30.2 34.9 34.2 37.4 38.3 39.7 42.6 42.0 46.9 44.1 51.2 46.1 55.6 48.1 60.0 50.0 60.0 50.0 56.4 46.8 52.8 43.6 49.1 40.5 45.4 37.5 41.7 34.6 37.8 31.8 33.8 29.1 29.8 26.6 25.7 24.3 21.4 22.0 17.1 19.9 12.8 17.9 8.4 15.9 4.0 14.0Z"/><path fill="url(#eS)" d="M8.0 56.0 11.9 53.0 15.8 50.0 19.6 47.0 23.3 43.8 27.0 40.6 30.5 37.3 34.0 33.9 37.2 30.3 40.4 26.6 43.5 22.8 46.5 19.0 49.4 15.0 52.2 11.0 55.0 7.0 55.0 7.0 51.1 10.0 47.2 13.0 43.4 16.0 39.7 19.2 36.0 22.4 32.5 25.7 29.0 29.1 25.8 32.7 22.6 36.4 19.5 40.2 16.5 44.0 13.6 48.0 10.8 52.0 8.0 56.0Z"/><path fill="url(#eS)" d="M2.0 38.0 6.4 37.8 10.8 37.5 15.1 37.2 19.5 36.9 23.9 36.4 28.2 35.8 32.5 35.1 36.7 34.2 41.0 33.2 45.2 32.1 49.4 31.0 53.6 29.7 57.8 28.4 62.0 27.0 62.0 27.0 57.6 27.2 53.2 27.5 48.9 27.8 44.5 28.1 40.1 28.6 35.8 29.2 31.5 29.9 27.3 30.8 23.0 31.8 18.8 32.9 14.6 34.0 10.4 35.3 6.2 36.6 2.0 38.0Z"/><path fill="url(#eE)" d="M28.0 2.0 28.2 6.4 28.3 10.7 28.6 15.1 28.9 19.4 29.3 23.7 29.7 28.0 30.3 32.3 31.0 36.6 31.8 40.9 32.7 45.1 33.7 49.3 34.8 53.6 35.9 57.8 37.0 62.0 37.0 62.0 36.8 57.6 36.7 53.3 36.4 48.9 36.1 44.6 35.7 40.3 35.3 36.0 34.7 31.7 34.0 27.4 33.2 23.1 32.3 18.9 31.3 14.7 30.2 10.4 29.1 6.2 28.0 2.0Z"/><path fill="#0c0f17" d="M12.0 18.0 14.7 20.2 17.4 22.4 20.2 24.6 22.9 26.7 25.7 28.8 28.5 30.9 31.4 32.9 34.2 34.9 37.1 36.8 40.1 38.7 43.0 40.6 46.0 42.4 49.0 44.2 52.0 46.0 52.0 46.0 49.3 43.8 46.6 41.6 43.8 39.4 41.1 37.3 38.3 35.2 35.5 33.1 32.6 31.1 29.8 29.1 26.9 27.2 23.9 25.3 21.0 23.4 18.0 21.6 15.0 19.8 12.0 18.0Z"/><path fill="#0c0f17" d="M15.0 49.0 17.5 46.7 20.1 44.3 22.6 42.0 25.1 39.6 27.5 37.2 29.9 34.7 32.3 32.3 34.6 29.7 36.9 27.2 39.2 24.6 41.4 22.0 43.6 19.3 45.8 16.7 48.0 14.0 48.0 14.0 45.5 16.3 42.9 18.7 40.4 21.0 37.9 23.4 35.5 25.8 33.1 28.3 30.7 30.7 28.4 33.3 26.1 35.8 23.8 38.4 21.6 41.0 19.4 43.7 17.2 46.3 15.0 49.0Z"/><path fill="url(#eE)" d="M32 21 35.5 28.5 44 32 35.5 35.5 32 43 28.5 35.5 20 32 28.5 28.5Z"/><path fill="#fff6e4" d="M32 26.5 34 30 38.5 32 34 34 32 37.500 30 34 25.5 32 30 30Z"/>',
 jump:'<path d="M32 4 46 22H37v14H27V22H18z" fill="#fff"/><path d="M32 40c12 0 22 4 24 10-8-4-16-5-24-5S16 46 8 50c2-6 12-10 24-10z" fill="#8fdcff"/><path d="M12 30 6 20M52 30l6-10M20 34l-5-14M44 34l5-14" stroke="#cfefff" stroke-width="2.500" stroke-linecap="round"/>'}
const bar4=el('div',{id:'skillBar'}),SK=[['rush','ตัดลม','1'],['sweep','กวาดทุ่ง','2'],['lift','งัดฟ้า','3'],['burst','สะบัดคม','4']],cds=[]
for(const [k,t,n] of SK){const b=el('button',{type:'button',title:t+' ('+n+')',innerHTML:`<svg aria-hidden="true" viewBox="0 0 64 64">${ART[k]}</svg><i hidden></i><kbd>${n}</kbd>`});b.setAttribute('aria-label',t+' ปุ่ม '+n);b.onpointerdown=e=>{e.preventDefault();api.skill(k,true)};b.onpointerup=b.onpointerleave=()=>api.skill(k,false);cds.push([k,b,b.children[1]]);bar4.append(b)}
{const b=el('button',{type:'button',className:'free',innerHTML:svg('plus',2.200)});b.setAttribute('aria-label','ช่องสกิลว่าง');b.onclick=()=>api.say('ช่องสกิลว่าง ยังไม่มีสกิลใหม่',2200);bar4.append(b)}
/* he hops on the button too, when he really leaves the ground */
const still_=matchMedia('(prefers-reduced-motion:reduce)')
function hop(){if(window.PAD){window.PAD.hop();return}if(still_.matches)return;const [air,man]=document.getElementById('bJump').querySelectorAll('use');if(!man.animate)return;const q=man.ownerSVGElement.viewBox.baseVal.width/64,Y=v=>'translateY('+v*q+'px)'
 man.animate([{transform:Y(6)+' scale(1.080,.860)'},{transform:Y(-10)+' scale(.950,1.070)',offset:.340},{transform:Y(-4),offset:.680},{transform:'none'}],{duration:480,easing:'ease-out'})
 air.animate([{opacity:1,transform:'scale(.550)'},{opacity:1,transform:'scale(1.250)',offset:.300},{opacity:0,transform:'scale(1.500)',offset:.620},{opacity:0,transform:'scale(.800)',offset:.640},{opacity:1,transform:'none'}],{duration:620})}
const typing=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'')
addEventListener('keydown',e=>{const s=SK.find(q=>e.code==='Digit'+q[2]);if(!s||e.repeat||typing()||api.held())return;api.skill(s[0],true);const b=cds.find(c=>c[0]===s[0])[1];b.classList.add('press');setTimeout(()=>b.classList.remove('press'),120)})
addEventListener('keyup',e=>{const s=SK.find(q=>e.code==='Digit'+q[2]);if(s)api.skill(s[0],false)})
const aim=el('button',{type:'button',className:'aim',title:'หันกล้องไปด้านหลังตัวละคร',innerHTML:svg('aim')}),auto=el('button',{type:'button',className:'auto',innerHTML:svg('swords',1.600)+'Auto'});aim.setAttribute('aria-label',aim.title);auto.setAttribute('aria-label','สู้อัตโนมัติ');auto.setAttribute('aria-pressed','false');aim.onclick=()=>api.behind();auto.onclick=()=>{api.auto(!api.auto());auto.blur()}
document.body.append(bar,pill,mini,quest,bar4,el('div',{id:'autoBox'},aim,auto))
for(const b of document.querySelectorAll('#menuBar button,#chatPill button,#quest,#mini,#autoBox button'))b.addEventListener('pointerdown',e=>e.stopPropagation())
/* ---- which of the three sheets ---- */
let mode=''
function fit(){const m=matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth>=900&&innerHeight>=520?'pc':innerWidth>innerHeight?'wide':'tall';if(m!==mode){document.body.classList.remove('pc','wide','tall');document.body.classList.add(mode=m)}}
addEventListener('resize',fit);fit()
/* ---- quests: small steps that count what really happens ---- */
const QUEST=[
 {t:'เริ่มต้นการผจญภัย',d:'ทักทายเมดด้วยปุ่มท่าทาง',w:'เมดยืนอยู่ตรงกลางลาน หน้าน้ำพุ กดปุ่มท่าทาง แล้วเลือกโบกมือหรือคำนับ',n:1,k:'greet',xp:30,at:()=>api.maid,go:'เมดต้อนรับ'},
 {t:'นักล่าสไลม์',d:'ปราบสไลม์ในทุ่ง',w:'สไลม์ป่าเดินอยู่ทั่วทุ่ง ฟันด้วยปุ่มดาบ หรือใช้สกิลให้รอยฟันค้างกลางอากาศ แล้วกดสะบัดคมให้ระเบิดพร้อมกัน',n:5,k:'kill',xp:60,at:()=>api.near(false),go:'สไลม์ที่ใกล้ที่สุด'},
 {t:'ถุงเงินใบแรก',d:'เก็บเหรียญทอง',w:'สไลม์ที่ล้มจะทิ้งเหรียญไว้บนพื้น เดินชนเพื่อเก็บ เหรียญเข้ากระเป๋าทันที',n:100,k:'coin',xp:80,at:()=>api.near(false),go:'สไลม์ที่ใกล้ที่สุด'},
 {t:'ราชาแห่งทุ่งกังหัน',d:'ปราบราชาสไลม์',w:'ราชาสไลม์อยู่ในลานหินทางทิศตะวันออก ระวังวงแดงบนพื้นกับตอนมันโมโห',n:1,k:'boss',xp:200,at:()=>api.near(true),go:'ลานราชาสไลม์'},
 ...(api.forge?[{t:'เตาไฟของลุงบรูโน่',d:'ตีบวกของที่โรงตีเหล็ก',w:'ลุงบรูโน่อยู่ที่โรงตีเหล็กริมลานหมู่บ้าน ทางขวาของน้ำพุ เอาแร่ดาวตกไปให้ลุงตีดาบให้แรงขึ้น',n:1,k:'refine',xp:120,at:()=>api.forge()||api.near(false),go:'โรงตีเหล็ก'}]:[]),
 {t:'ฝึกฝีมือ',d:'ปราบสไลม์ในทุ่ง',w:'เควสประจำ ทำวนได้เรื่อยๆ ล้มสไลม์ให้ครบแล้วรับ EXP',n:20,k:'kill',xp:120,at:()=>api.near(false),go:'สไลม์ที่ใกล้ที่สุด',again:true}]
const KEY='nine.quest';let step=0,got=0,rest=0,later=0,forged=0
// what is written keeps the old numbers (0 to 3, then the daily one as 4); s: the smith's task is done. later: the count of the daily one while the smith's comes first
const NEWER=!!api.forge,DAILY=QUEST.length-1
function read(){step=got=later=forged=0;try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Number.isSafeInteger(d.i)&&d.i>=0&&d.i<5){forged=d.s?1:0;step=d.i;if(Number.isSafeInteger(d.n)&&d.n>=0)got=d.n;if(step===4&&NEWER){if(forged)step=DAILY;else{later=got;got=0}}got=Math.min(got,QUEST[step].n)}}catch{}
 if(got>=QUEST[step].n){onward();save()} // finished and paid, but the page was closed before the next one was shown
 rest=0;was.coins=null;draw()}
function onward(){if(NEWER&&step===4)forged=1;got=0;if(!QUEST[step].again)step++;if(step===DAILY&&NEWER){got=Math.min(later,QUEST[step].n-1);later=0;if(!forged){forged=1}}}
function save(){const smith=NEWER&&step===4;try{localStorage.setItem(KEY,JSON.stringify({i:Math.min(step,4),n:smith?later:got,...(forged||smith&&got>0?{s:1}:{})}))}catch{}}
function draw(){const q=QUEST[step],done=rest>0;quest.className=done?'done':'';quest.innerHTML='<h4><i></i>'+(done?'สำเร็จแล้ว!':!QUEST[step].again?'เควสหลัก':'เควสประจำ')+'</h4><p></p><p></p>';const [a,b]=quest.querySelectorAll('p');a.textContent=q.t;b.textContent=q.d+' ('+got.toLocaleString('en-US')+'/'+q.n+')';quest.setAttribute('aria-label','เควส '+q.t+' '+b.textContent+' แตะเพื่อหันไปหา')}
function did(k,n=1){const q=QUEST[step];if(rest>0||q.k!==k)return;got=Math.min(q.n,got+n);if(got>=q.n){rest=2.600;api.chime();api.say('เควสสำเร็จ: '+q.t+'  +'+q.xp+' EXP',3200);api.award(q.xp)}save();draw();if(open)paintBook()}
/* ---- the book, a window of its own ---- */
const book=el('section',{id:'questWin',hidden:true}),blur=el('canvas',{className:'still'})
const card=el('div',{className:'bookCard',tabIndex:-1}),list=el('div',{className:'bookList'})
const seal=el('i',{className:'seal',innerHTML:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffe3a0" d="M12 1.6 14 7h5.8l-4.7 3.4 1.8 5.6L12 12.6 7.1 16l1.8-5.6L4.2 7H10z"/></svg>'})
const shut=el('button',{className:'shut',type:'button',textContent:'×'});shut.setAttribute('aria-label','ปิดสมุดเควส')
const goBtn=el('button',{className:'go',type:'button'})
card.append(seal,el('header',{},el('span',{className:'bookTitle',textContent:'สมุดเควส'}),shut),list,el('footer',{},goBtn))
book.append(blur,card);book.setAttribute('aria-label','สมุดเควส');book.setAttribute('role','dialog');book.setAttribute('aria-modal','true')
document.body.append(book)
let open=false,lastFocus=null
function paintBook(){
 list.replaceChildren()
 QUEST.forEach((q,i)=>{
  const state=i<step?'done':i===step?(rest>0?'done':'now'):'wait',have=i<step?q.n:i===step?got:0
  const row=el('article',{className:'q '+state})
  const mark=el('i',{className:'mark',innerHTML:state==='done'?'<svg viewBox="0 0 24 24" fill="none" stroke="#0e3a12" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>':state==='now'?'!':svg('lock',2.400)})
  const head=el('div',{className:'qHead'},el('h5',{textContent:q.t}),el('span',{className:'tag',textContent:q.again?'ประจำ':'หลัก '+(i+1)}))
  const bar=el('div',{className:'qBar'},el('i',{style:'width:'+(100*have/q.n).toFixed(1)+'%'}))
  const foot=el('div',{className:'qFoot'},el('span',{textContent:q.d+' '+have.toLocaleString('en-US')+'/'+q.n.toLocaleString('en-US')}),el('b',{textContent:'+'+q.xp+' EXP'}))
  row.append(mark,el('div',{className:'qBody'},head,el('p',{textContent:state==='wait'?'ทำเควสก่อนหน้าให้เสร็จก่อน':q.w},),bar,foot))
  list.append(row)})
 const q=QUEST[step];goBtn.textContent=rest>0?'สำเร็จแล้ว!':'ไปหา'+(q.go||'เป้าหมาย');goBtn.disabled=rest>0}
function openBook(){
 if(open||api.held())return
 open=true;api.pause(true)
 const w=api.shot();if(w){blur.width=w.width;blur.height=w.height;blur.getContext('2d').drawImage(w,0,0)}
 lastFocus=document.activeElement;paintBook();book.hidden=false;{const n=list.children[step];list.scrollTop=n&&step?Math.max(0,n.offsetTop-list.offsetTop-40):0}card.focus({preventScroll:true});api.chime()}
function closeBook(){if(!open)return;open=false;book.hidden=true;api.pause(false);lastFocus&&lastFocus.focus&&lastFocus.focus()}
quest.onclick=openBook;shut.onclick=closeBook
book.addEventListener('pointerdown',e=>{if(e.target===book)closeBook();e.stopPropagation()})
goBtn.onclick=()=>{const p=QUEST[step].at();if(!p){api.say('ตอนนี้ยังไม่มีเป้าหมายแถวนี้ รอสักครู่',2000);closeBook();return}const d=api.turn(p);closeBook();api.say((p.name||QUEST[step].go||'เป้าหมาย')+(d<4?' อยู่ตรงนี้':' อยู่ข้างหน้า '+Math.round(d)+' เมตร'),2200)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.stopImmediatePropagation();e.preventDefault();closeBook()}else if(!open&&!typing()&&!api.held()&&(e.code==='KeyQ')&&!e.repeat)openBook()},true)
/* ---- the small map: the land itself, seen from above ---- */
const M=4,X0=-62,Z0=-66,NX=124,NZ=126,ground=el('canvas');ground.width=NX*M;ground.height=NZ*M;let rowNow=0
function survey(){ // a few lines at a time, so that nothing stutters
 const g=ground.getContext('2d'),S=2,until=performance.now()+5
 while(rowNow<NZ*M/S&&performance.now()<until){const im=g.createImageData(NX*M,S),row=NZ*M/S-1-rowNow,z=Z0+(row+.5)*S/M;for(let i=0;i<NX*M/S;i++){const x=X0+(i+.5)*S/M,l=api.land(x,z);let c
   if(l.h<.12)c=l.h<-.35?[58,134,205]:[92,170,222];else if(!l.inside)c=[74,104,92];else if(l.road<1.300)c=[222,200,150];else{const k=Math.max(0,Math.min(1,(l.h-1)/7)),s=Math.max(-26,Math.min(26,l.slope*46));c=[104+k*52+s,164+k*30+s,72+k*46+s];if(!l.ok)c=l.steep?[132,140,138]:[50,112,58]}
   for(let v=0;v<S;v++)for(let u=0;u<S;u++){const o=(v*NX*M+i*S+u)*4;im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}}g.putImageData(im,0,row*S);rowNow++}
 return rowNow>=NZ*M/S}
let mapDue=0,ready=false
function drawMap(){const s=mini.clientWidth;if(!s)return;const D=Math.min(2.500,devicePixelRatio||1),w=Math.round(s*D);if(face.width!==w)face.width=face.height=w
 const g=face.getContext('2d'),R=mode==='pc'?30:25,k=w/(2*R),h=api.hero();g.setTransform(1,0,0,1,0,0);g.fillStyle='#4a685c';g.fillRect(0,0,w,w);g.imageSmoothingEnabled=true;{const v=api.place&&api.place();if(v){if(v.img)g.drawImage(v.img,(h.x-R-v.x0)*v.m,(h.z-R-v.z0)*v.m,2*R*v.m,2*R*v.m,0,0,w,w)}else g.drawImage(ground,(h.x-R-X0)*M,(h.z-R-Z0)*M,2*R*M,2*R*M,0,0,w,w)}
 g.translate(w/2,w/2);const at=(p,edge)=>{let x=(p.x-h.x)*k,y=(p.z-h.z)*k;const d=Math.hypot(x,y),m=w/2-6*D;if(d>m){if(!edge)return null;x*=m/d;y*=m/d}return [x,y]}
 // where he looks
 g.save();g.rotate(-h.look);const c=g.createRadialGradient(0,0,0,0,0,w*.42);c.addColorStop(0,'#ffffffb0');c.addColorStop(1,'#ffffff00');g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.arc(0,0,w*.42,Math.PI/2-.52,Math.PI/2+.52);g.fill();g.restore()
 const dot=(q,r,f,o)=>{if(!q)return;g.beginPath();g.arc(q[0],q[1],r*D,0,7);g.fillStyle=f;g.fill();g.lineWidth=1.200*D;g.strokeStyle=o;g.stroke()}
 if(api.warps)for(const v of api.warps()){const q=at(v);if(q){const p=1+.14*Math.sin(performance.now()/300);g.beginPath();g.arc(q[0],q[1],4.600*D*p,0,7);g.lineWidth=2.400*D;g.strokeStyle='#0a2a5cc0';g.stroke();g.lineWidth=1.500*D;g.strokeStyle='#7fe4ff';g.stroke();g.beginPath();g.arc(q[0],q[1],1.700*D,0,7);g.fillStyle='#e6fbff';g.fill()}}dot(at(api.maid),3.200,'#8fe0ff','#0a2a5c');{const v=api.post&&api.post();if(v)dot(at(v),3.200,'#ff9db0','#5c1230')}{const v=api.forge&&api.forge();if(v)dot(at(v),3.200,'#ffb25a','#5c2408')}{const v=api.code&&api.code();if(v)dot(at(v),3.200,'#ff5a62','#3a0814')}if(api.friends)for(const v of api.friends())dot(at(v),v.r||3.600,v.hue,'#0a1b3d');for(const t of api.foes())if(!t.boss)dot(at(t),t.anger>0?3.200:2.600,t.anger>0?'#ff4d4d':'#ff9a6a','#5c1410')
 const b=api.near(true);if(b&&b.boss){const q=at(b,true);g.save();g.translate(q[0],q[1]);g.scale(D,D);g.beginPath();g.moveTo(-6,4);g.lineTo(-6,-3);g.lineTo(-3,0);g.lineTo(0,-5);g.lineTo(3,0);g.lineTo(6,-3);g.lineTo(6,4);g.closePath();g.fillStyle='#ffcf4d';g.strokeStyle='#6b3a05';g.lineWidth=1.300;g.fill();g.stroke();g.restore()}
 const q=rest>0?null:QUEST[step].at();if(q&&!q.boss){const e=at(q,true),p=1+.18*Math.sin(performance.now()/260);g.save();g.translate(e[0],e[1]-(q===api.maid?0:0));g.scale(D*p,D*p);g.rotate(Math.PI/4);g.fillStyle='#ffcf66';g.strokeStyle='#4a3208';g.lineWidth=1.200;g.fillRect(-3.500,-3.500,7,7);g.strokeRect(-3.500,-3.500,7,7);g.restore()}
 g.rotate(-h.yaw+Math.PI);g.scale(D,D);g.beginPath();g.moveTo(0,-7.500);g.lineTo(5.200,6);g.lineTo(0,3);g.lineTo(-5.200,6);g.closePath();g.fillStyle='#fff';g.strokeStyle='#12407c';g.lineWidth=1.500;g.fill();g.stroke()}
/* ---- a glance ten times a second ---- */
const was={coins:null,dead:new Map(),emote:null,lv:'',name:''};let due=0
function tick(dt){
 due-=dt;if(due>0)return;const step_=.1-due;due=.1
 const n=api.name(),l='Lv.'+api.level();if(l!==was.lv)lv.textContent=was.lv=l;if(n!==was.name){nameB.textContent=was.name=n}
 document.body.classList.toggle('fight',!id('bossBar').hidden);pill.style.display=talk.hidden?'none':''
 {const n=api.cuts();if(n!==was.cuts){was.cuts=n;const b=cds.find(c=>c[0]==='burst')[1];if(n)b.dataset.n=n;else delete b.dataset.n;b.classList.toggle('ripe',n>=4)}}
 for(const [k,b,i] of cds){const [left,all]=api.cool(k);i.hidden=!(left>0);if(left>0){i.textContent=Math.ceil(left);i.style.setProperty('--cd',(100*left/all).toFixed(0)+'%')}}
 const on=String(api.auto());if(auto.getAttribute('aria-pressed')!==on)auto.setAttribute('aria-pressed',on)
 // what has happened since the last glance
 const c=api.coins();if(was.coins!==null&&c>was.coins)did('coin',c-was.coins);was.coins=c
 for(const t of api.all()){const d=t.respawn>0,b=was.dead.get(t);if(d&&b===false&&!t.mini&&!t.far){did(t.boss?'boss':'kill');api.fell&&api.fell(t)}was.dead.set(t,d)}
 const e=api.emote();if(e&&e!==was.emote&&(e==='greet'||e==='wave')&&api.gap(api.maid)<17&&api.asked())did('greet');was.emote=e
 if(rest>0&&(rest-=step_)<=0){rest=0;onward();save();draw();if(open)paintBook()}
 if(mode!=='tall'&&!ready)ready=survey();if(mode!=='tall'&&(mapDue-=step_)<=0){mapDue=.09;drawMap()}}
// Friends on the static test site. The invite is a contact card, never a login.
function friendBook(){
 const $=(t,p={},...k)=>el(t,p,...k.filter(x=>x!=null&&x!==false))
 const launch=mates
 const G={name:()=>api.name(),me:()=>({lv:api.level(),look:[0,0,0]}),say:api.say}
 const link={ready:false}
 const face=(_,lv)=>$('span',{className:'ptFace',textContent:'Lv.'+lv})
 launch.id='friendBook';launch.className='';launch.querySelector('em')?.remove()
 launch.setAttribute('aria-label','เพื่อน')
 const dot=$('b',{hidden:true,textContent:'!'});launch.append(dot)
 const dlg=$('dialog',{id:'friendsSky'});dlg.setAttribute('aria-label','สมุดเพื่อน')
 document.body.append(dlg)
 document.head.append($('style',{textContent:`
#friendsSky .ptFace{display:grid;place-items:center;border-radius:14px;background:#e4f4ff;color:#2763aa;font-size:12px;font-weight:700;width:44px;height:44px;flex:none}#friendBook b[hidden]{display:none}#friendBook b{position:absolute;right:3px;top:0;background:#f44d68;border-radius:20px;width:17px;line-height:17px;font-size:12px}
#friendsSky::backdrop{background:#081e48a6}
#friendsSky{position:fixed;inset:0;margin:auto;width:min(728px,calc(100vw - 32px - env(safe-area-inset-left) - env(safe-area-inset-right)));height:min(440px,calc(100dvh - 26px - env(safe-area-inset-bottom) - env(safe-area-inset-top)));max-width:none;max-height:none;overflow:hidden;padding:0;border:2px solid white;border-radius:21px;color:#244675;box-shadow:0 0 0 2px #679edc,0 12px 42px #03183888;background:#f5faff;font:500 15px/1.4 NineUI,system-ui,sans-serif}
#friendsSky[open]{display:grid;grid-template:54px minmax(0,1fr) auto/1fr}
#friendsSky *{box-sizing:border-box;touch-action:pan-y}
#friendsSky button,#friendsSky input{position:static;width:auto;height:auto;min-width:0;margin:0;padding:0 14px;border:1px solid #bcd7f4;border-radius:12px;background:white;font:600 14px/1.3 NineUI,system-ui,sans-serif;color:#285693;min-height:40px;box-shadow:0 2px 0 #d6e6f9;white-space:nowrap;touch-action:manipulation}
#friendsSky button:active{filter:brightness(.94)}
#friendsSky header,#friendsSky button.sky{background:linear-gradient(#76cdff,#429def 50%,#3088e9 51%,#246ac8);color:white;text-shadow:0 1px 2px #174e8e}
#friendsSky header{display:flex;align-items:center;gap:12px;padding:0 10px 0 18px;font-size:21px}
#friendsSky header small{font-size:13px;margin-left:auto;color:#fff}
#friendsSky header button{font-size:24px;border-radius:50%;padding:0;width:40px;box-shadow:none}
#friendsSky main{display:grid;grid-template-columns:182px minmax(0,1fr);min-height:0}
#friendsSky nav,#friendsSky section{overflow:auto;overscroll-behavior:contain;min-height:0;padding:12px}
#friendsSky nav{background:linear-gradient(#dcedff,#eff8ff);border-right:1px solid #cfe2ff;display:flex;flex-direction:column;gap:8px}
#friendsSky nav button{text-align:left}
#friendsSky .row{display:flex;align-items:center;gap:10px;border-radius:14px;background:white;border:1px solid #c9e2fd;padding:10px;margin-bottom:8px;box-shadow:0 2px 0 #e0edfb}
#friendsSky .info{min-width:0;flex:1;overflow-wrap:anywhere}
#friendsSky small{display:block;font-size:13px;color:#587593}
#friendsSky .ptFace{border-color:white;box-shadow:0 0 0 1px #9ec8ff}
#friendsSky .ptFace b{background:#255fba;color:white;border:1px solid white;text-shadow:none}
#friendsSky .tools{display:flex;gap:7px;flex-wrap:wrap;margin:9px 0}
#friendsSky .gold{color:#af6507;background:#fff4cb;border-color:#fad481}
#friendsSky .red{color:#b22f4e;background:#fff5f7}
#friendsSky input{font-size:16px;width:100%;margin-bottom:8px;user-select:text;-webkit-user-select:text}
#friendsSky footer{font-size:13px;background:#e5f2ff;padding:6px 14px;color:#486891;text-align:center}
#friendsSky .empty{text-align:center;padding:10px 0}
#friendsSky .empty svg{display:block;margin:0 auto 6px;width:100px;height:62px}
#friendsSky .empty button{margin-top:12px}
#friendsSky .yes{color:#087f66}
@media(max-width:550px){#friendsSky main{grid-template:56px minmax(0,1fr)/minmax(0,1fr)}#friendsSky nav{flex-direction:row;padding:6px;gap:4px}#friendsSky nav button{flex:1;padding:0 2px;font-size:12px;text-align:center}#friendsSky section{padding:8px}#friendsSky .row{gap:6px;padding:8px}#friendsSky button{padding:0 9px}#friendsSky header{font-size:17px}}
`}))
 const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('')
 const name=()=>String(G.name()||link.name||'นักเดินทาง '+db.id.slice(-4)).slice(0,32)
 const clean=x=>typeof x==='string'&&/^[a-f0-9]{16}$/.test(x)
 const readCard=str=>{
  try{
   if(str.length>1600)return
   const u=new URL(str.trim());if(u.origin!==location.origin||u.pathname!==location.pathname||!u.hash.startsWith('#friend='))return
   const [id,n,lv,hat,to,nonce]=JSON.parse(decodeURIComponent(u.hash.slice(8)))
   if(!clean(id)||!clean(nonce)||!(to===''||clean(to))||typeof n!=='string'||!n.trim()||n.length>32||/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(n)||!Number.isInteger(lv)||lv<1||lv>99999)return
   return {id,name:n,lv,look:[0,0,hat===1?1:0],to,nonce}
  }catch{}
 }
 let key,db,tab='list',incoming=null,selected='',search='',buffer='',output=''
 const head=$('header'),nav=$('nav'),pane=$('section'),foot=$('footer');foot.setAttribute('role','status')
 dlg.append(head,$('main',{},nav,pane),foot)
 const button=(t,fn,c='')=>$('button',{type:'button',className:c,textContent:t,onclick:fn})
 const save=()=>localStorage.setItem(key,JSON.stringify(db))
 function change(f){const old=JSON.stringify(db);try{f();save();return true}catch{db=JSON.parse(old);foot.textContent='บันทึกไม่ได้ ตรวจสอบพื้นที่จัดเก็บ';return false}}
 const card=(to='',nonce=db.nonce)=>location.origin+location.pathname+'#friend='+encodeURIComponent(JSON.stringify([db.id,name(),G.me().lv,G.me().look[2]?1:0,to,nonce]))
 function capture(){const x=readCard(location.href);if(!x)return;incoming=x;dot.hidden=false;try{sessionStorage.setItem('romu.friend.in',JSON.stringify(x));history.replaceState(history.state,'',location.pathname+location.search)}catch{}}
 try{incoming=JSON.parse(sessionStorage.getItem('romu.friend.in'));dot.hidden=!incoming}catch{}
 capture();window.addEventListener('hashchange',()=>{capture();if(dlg.open)go('add')})
 function clear(){incoming=null;dot.hidden=true;buffer='';try{sessionStorage.removeItem('romu.friend.in')}catch{}}
 function go(k){tab=k;selected=search=output='';paint()}
 const nearby=()=>[]
 const liveFriend=x=>{const found=nearby().filter(m=>m.name===x.name);return found.length===1?found[0]:null}
 const row=(x,sub,...actions)=>$('div',{className:'row'},face(x.look,x.lv),$('div',{className:'info'},$('strong',{textContent:x.name}),$('small',{textContent:sub,className:sub.startsWith('●')?'yes':''})),...actions)
 const tools=(...kids)=>$('div',{className:'tools'},...kids)
 function showLink(url,title){
  const field=$('input',{readOnly:true,value:url,onclick:e=>e.target.select()});field.setAttribute('aria-label',title)
  pane.append($('strong',{textContent:title}),field,tools(navigator.share?button('แชร์ลิงก์',async()=>{try{await navigator.share({title:'ROMU',text:title,url})}catch(e){if(e.name!=='AbortError')foot.textContent='ลองคัดลอกลิงก์แทน'}} ,'sky'):null,button('คัดลอก',async()=>{try{await navigator.clipboard.writeText(url);foot.textContent='คัดลอกแล้ว ส่งให้เพื่อนได้เลย'}catch{field.focus();field.select();foot.textContent='แตะค้างที่ลิงก์เพื่อคัดลอก'}})))
 }
 function add(){
  if(output){showLink(output,'ส่งลิงก์ตอบกลับให้เพื่อนเปิดเพื่อบันทึกคุณ');pane.append(button('กลับไปรายชื่อ',()=>go('list')));return}
  if(incoming){
   const x=incoming,wrong=x.to&&(x.to!==db.id||x.nonce!==db.nonce),exists=db.people.some(p=>p.id===x.id)
   const error=x.id===db.id?'นี่คือลิงก์ของคุณ':wrong?'ลิงก์ตอบกลับนี้ไม่ตรงกับบัญชีในเครื่อง':exists?'อยู่ในรายชื่อแล้ว':''
   pane.append(row(x,error||(x.to?'ตอบรับคำชวนแล้ว':'อยากเป็นเพื่อนกับคุณ')),tools(!error?button(x.to?'บันทึกเพื่อน':'ยอมรับ',()=>{
    if(!change(()=>db.people.push(x)))return
    clear();if(!x.to)output=card(x.id,x.nonce);else tab='list';paint()
   },'sky'):null,button('ปิดคำขอ',()=>{clear();paint()})))
   return
  }
  pane.append(row({name:name(),...G.me()},'บัตรของฉัน • แชร์เฉพาะคนที่รู้จัก'))
  showLink(card(),'ชวนเพื่อนผ่าน LINE หรือแชต')
  const input=$('input',{type:'url',placeholder:'วางลิงก์จากเพื่อนที่นี่',value:buffer,oninput:e=>buffer=e.target.value});input.setAttribute('aria-label','ลิงก์จากเพื่อน')
  const check=()=>{const x=readCard(input.value);if(!x){foot.textContent='ลิงก์ไม่ถูกต้อง ใช้ลิงก์เพื่อนของเว็บทดสอบนี้';return}incoming=x;paint()}
  input.onkeydown=e=>{if(e.key==='Enter')check()};pane.append(input,button('ตรวจลิงก์',check,'sky'))
  foot.textContent='เปิดลิงก์ในเบราว์เซอร์เดิม แล้วแตะเพื่อนเพื่อรับคำชวน'
 }
 function list(){
  const grid=$('div')
  function filter(){
   grid.replaceChildren()
   const items=db.people.filter(x=>(tab!=='fav'||x.star)&&x.name.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>Number(!!b.star)-Number(!!a.star)||a.name.localeCompare(b.name,'th'))
   if(!items.length){grid.append($('div',{className:'empty',innerHTML:'<svg viewBox="0 0 120 76"><path fill="#dcefff" d="M0 60Q60 -28 120 60Z"/><g fill="#79bdf9"><circle cx="76" cy="28" r="15"/><path d="M51 65a25 24 0 0 1 50 0Z"/></g><g fill="#347cdb" stroke="white" stroke-width="3"><circle cx="43" cy="24" r="18"/><path d="M13 69a30 29 0 0 1 60 0Z"/></g><path fill="#ffb035" d="m100 0 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z"/></svg>'},$('strong',{textContent:search?'ไม่พบชื่อนี้':tab==='fav'?'ยังไม่มีคนโปรด':'ออกผจญภัยด้วยกันไหม?'}),$('small',{textContent:tab==='fav'?'แตะดาวข้างชื่อเพื่อนเพื่อปักหมุด':'แชร์บัตรให้เพื่อน แล้วเปิดลิงก์ตอบกลับ'}),button('＋ เพิ่มเพื่อน',()=>go('add'),'sky')));return}
   for(const x of items){
    const m=liveFriend(x),star=button(x.star?'★':'☆',()=>{if(change(()=>x.star=!x.star))filter()},x.star?'gold':'');star.setAttribute('aria-label','คนโปรด '+x.name);star.setAttribute('aria-pressed',!!x.star)
    grid.append(row(m||x,m?'● พบชื่อนี้ใกล้คุณ':'บัตรเพื่อน • '+x.id.slice(-5),star,button(selected===x.id?'ปิด':'จัดการ',()=>{selected=selected===x.id?'':x.id;filter()})))
    if(selected===x.id){
     const del=button('ลบเพื่อน',()=>{del.textContent='ยืนยันลบ';del.onclick=()=>{if(change(()=>db.people=db.people.filter(p=>p.id!==x.id)))go(tab)}},'red')
     grid.append(tools(m?button('ชวนปาร์ตี้',e=>{if(liveFriend(x)?.pid===m.pid){invite(m.pid);e.currentTarget.disabled=true;e.currentTarget.textContent='ส่งแล้ว'}else paint()},'sky'):null,!x.to?button('ส่งลิงก์ตอบกลับ',()=>{tab='add';output=card(x.id,x.nonce);paint()}):null,del))
    }
   }
  }
  if(db.people.length){const q=$('input',{type:'search',placeholder:'ค้นหาชื่อเพื่อน',value:search,oninput:e=>{search=e.target.value;filter()}});q.setAttribute('aria-label','ค้นหาชื่อเพื่อน');pane.append(q)}
  pane.append(grid);filter()
 }
  let online=null,pending=false,err='',demo=false,demoAccepted=false,code='',epoch=0
 const sessionName=()=>api.name()||'นักดาบ'
 async function sync(op='sync',id){
  if(pending||!dlg.open||demo)return
  const seq=epoch
  pending=true;err=''
  const ac=new AbortController(),timeout=setTimeout(()=>ac.abort(),18000)
  try{
   if(!db.secret&&!change(()=>db.secret=token()+token()+token()+token()))throw Error()
   const res=await fetch('https://romu-friends-test60.inh-anh-ng-n-6046.chatgpt.site/api/friends',{method:'POST',credentials:'omit',cache:'no-store',signal:ac.signal,headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({secret:db.secret,name:sessionName(),lv:api.level(),hat:0,op,id})})
   const r=await res.json()
   if(seq!==epoch)return
   if(!r.ok)err=({self:'นี่คือรหัสของคุณ',missing:'ไม่พบรหัสเพื่อน',wait:'รอ 3 วินาทีก่อนชวนอีกครั้ง',duplicate:'มีคำขออยู่แล้วหรือรายชื่อเต็ม',gone:'คำขอนี้ถูกยกเลิกแล้ว'})[r.why]||'ทำรายการไม่ได้ ลองใหม่อีกครั้ง'
   else{online=r;if(op==='send')code='';dot.hidden=!incoming&&!r.people.some(x=>x.state==='in')}
  }catch{if(seq===epoch)err='เชื่อมต่อไม่ได้ แตะรีเฟรชเพื่อลองใหม่'}
  finally{clearTimeout(timeout);if(seq===epoch){pending=false;if(tab==='server'&&dlg.open&&!demo)paint()}}
 }
 function server(){
  const data=demo?{id:'DEMO',people:[{name:'ลูน่า (จำลอง)',lv:8,id:'DEMO',state:demoAccepted?'friend':'in',active:demoAccepted}]}:online
  const refresh=button('รีเฟรช',()=>{sync();paint()})
  refresh.disabled=pending
  const test=button(demo?'ออกจากโหมดทดลอง':'ลองคนเดียว',()=>{demo=!demo;demoAccepted=false;if(!demo&&!online)sync();paint()},'gold')
  const top=tools(test)
  if(!demo)top.append(refresh)
  if(data&&!demo){
   const copy=button('คัดลอกรหัส',async()=>{try{await navigator.clipboard.writeText(data.id);foot.textContent='คัดลอกแล้ว ส่งรหัสให้เพื่อนได้เลย'}catch{prompt('คัดลอกรหัสเพื่อน',data.id)}})
   top.prepend(copy)
  }
  pane.append($('strong',{textContent:demo?'ทดลองในเครื่อง • ไม่บันทึก':data?'รหัสของฉัน  '+data.id:pending?'กำลังเชื่อมต่อ…':'เซิร์ฟเวอร์เพื่อน'}),top)
  foot.textContent=demo?'ลองกดรับเพื่อน แล้วออกจากโหมดทดลองได้เลย':err||(pending?'กำลังติดต่อเซิร์ฟเวอร์…':'ใช้รหัสประจำเครื่อง • ชื่อและเลเวลจากเกมทดสอบ')
  if(!data)return
  if(!demo){
   const send=()=>{const v=code.replace(/\s/g,'').toUpperCase();if(!/^[A-F0-9]{12}$/.test(v)){foot.textContent='ใส่รหัสเพื่อน 12 ตัว';return}sync('send',v);paint()}
   const input=$('input',{type:'text',placeholder:'รหัสเพื่อน 12 ตัว',value:code,maxLength:20,autocomplete:'off',oninput:e=>code=e.target.value,onkeydown:e=>{if(e.key==='Enter')send()}})
   input.setAttribute('aria-label','รหัสเพื่อน');input.style.cssText='flex:1;width:0;margin:0'
   const b=button('ส่งคำขอ',send,'sky');b.disabled=pending
   pane.append(tools(input,b))
  }
  if(!data.people.length)pane.append($('small',{textContent:'ให้เพื่อนเปิดเมนูเพื่อน แล้วส่งรหัสของเขามาให้คุณ'}))
  for(const x of [...data.people].sort((a,b)=>(b.state==='in')-(a.state==='in'))){
   const ask=x.state==='in',sent=x.state==='sent'
   const action=op=>{if(demo){demoAccepted=op==='accept';if(!demoAccepted)demo=false}else sync(op,x.id);paint()}
   const del=button(ask?'ปฏิเสธ':sent?'ยกเลิก':'ลบ',()=>{del.textContent='ยืนยัน';del.onclick=()=>action('remove')},'red')
   const yes=button('รับเพื่อน',()=>action('accept'),'sky')
   yes.disabled=del.disabled=pending&&!demo
   pane.append(row(x,(ask?'ขอเป็นเพื่อน':sent?'รอตอบรับ':x.active?'● ใช้งานล่าสุด':'เพื่อน')+' · '+x.id,ask?yes:null,del))
  }
 }
 dlg.addEventListener('close',()=>{epoch++;pending=false;api.pause(false)})

 function paint(){
  foot.textContent='รายชื่อเก็บในเบราว์เซอร์นี้ • บัตรเพื่อนยังไม่ยืนยันตัวตน'
  head.replaceChildren($('strong',{textContent:'สมุดเพื่อน'}),$('small',{textContent:tab==='server'?'ทดสอบ':db.people.length+' คน'}),button('×',()=>dlg.close()));head.lastChild.setAttribute('aria-label','ปิดสมุดเพื่อน')
  nav.replaceChildren(...[['server','เซิร์ฟเวอร์'],['list','ในเครื่อง'],['fav','★ คนโปรด'],['add',incoming?'คำชวน':'บัตร']].map(([k,t])=>button(t,()=>go(k),tab===k?'sky':'')))
  pane.replaceChildren();pane.scrollTop=0;if(tab==='server')server();else if(tab==='add')add();else list()
 }
 for(const type of ['click','pointerdown','pointerup','touchstart','touchend','keydown','keyup'])dlg.addEventListener(type,e=>e.stopPropagation())
 launch.onclick=()=>{
  if(open||dlg.open)return
  try{key='romu.test60.friends.'+(JSON.parse(localStorage.getItem('nine.ids'))?.now||'')}catch{return G.say('อ่านบัญชีไม่ได้')}
  try{db=JSON.parse(localStorage.getItem(key))||{id:token(),nonce:token(),people:[]};save()}catch{G.say('เปิดพื้นที่จัดเก็บเพื่อใช้สมุดเพื่อน');return}
  api.pause(true);epoch++;pending=false;code=err='';demo=false;online=null;dlg.showModal();sync();go(incoming?'add':'server')
 }
}
try{if(!api.party)friendBook()}catch(e){console.warn('friend book',e)}

read()
return {tick,read,hop,get mode(){return mode},get quest(){return {step,got,rest}},did,get isOpen(){return open||!!id('friendsSky')?.open},open:openBook,close:closeBook}}
