/* The game as an app of its own: installed from the settings, opened from its icon with no browser round it.
   window.realmApp -> {state, install(), changed}. state: 'app' (opened from the icon), 'ready' (one tap installs),
   'steps' (iPhone and iPad: only the share button may do it), 'none' */
(()=>{
let offer=null
const top=(()=>{try{return window.top===window}catch{return false}})()
const apple=/iPhone|iPod|iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const tell=()=>realmApp.changed&&realmApp.changed()
window.realmApp={changed:null,
 get state(){return window.realmFull&&realmFull.app?'app':offer?'ready':top&&apple?'steps':'none'},
 async install(){if(!offer)return false;const o=offer;offer=null;try{await o.prompt();const c=await o.userChoice;return c.outcome==='accepted'}catch{return false}finally{tell()}}}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;tell()})
addEventListener('appinstalled',()=>{offer=null;tell()})
// Once the game is up, keep a copy on the device: it opens faster and without a signal (chat still needs one)
if(top&&'serviceWorker' in navigator&&window.isSecureContext){const go=()=>setTimeout(()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),5000);document.readyState==='complete'?go():addEventListener('load',go)}
})()
