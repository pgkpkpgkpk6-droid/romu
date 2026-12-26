/* The phone's side of the account server. It only asks and answers; gate.js decides what to do.
   window.realmCloud -> {state, hello(), call(door, body, leaving), key(id, pass)}
   state: 'none' this copy of the game has no server (the IDs then live on the phone, as before),
          'on' the server answers, 'off' there is one but it cannot be reached now
   window.REALM_API: the server at an address of its own (romu-server/worker.js). There a player is known by a token kept on the
   phone, and every question is plain text, so that the browser need not ask twice. Without it: the same house, /api/realm/, and a cookie. */
(()=>{
const FAR=window.REALM_API||'',MARK='nine.cloud',PASS='nine.pass';let known=!!FAR;try{known=known||localStorage.getItem(MARK)==='1'}catch{}
let token='';try{token=localStorage.getItem(PASS)||''}catch{}
const hold=t=>{token=t||'';try{token?localStorage.setItem(PASS,token):localStorage.removeItem(PASS)}catch{}}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
async function ask(door,opt,ms=9000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(FAR?FAR+'/api/'+door:'/api/realm/'+door,{cache:'no-store',credentials:FAR?'omit':'same-origin',signal:c.signal,...opt});cloud.ill=r.status>=500;if(!(r.headers.get('content-type')||'').includes('json'))return null;const j=await r.json();return j&&j.realm===1?j:null}catch{return null}finally{clearTimeout(t)}}
const far=(door,body,ms,leaving)=>ask(door,{method:'POST',keepalive:!!leaving,headers:{'content-type':'text/plain'},body:JSON.stringify({...body,...(token?{t:token}:{})})},ms)
const cloud=window.realmCloud={state:'ask',ill:false,get pass(){return FAR?token:''},live:FAR?FAR.replace(/^http/,'ws')+'/api/live':'',
 async hello(){if(!FAR){cloud.state="none";return null}const had=token,j=FAR?await far('me',{},6000):await ask('me',{},6000);if(j&&j.ok){cloud.state='on';if(FAR){if(!j.player&&had&&had===token)hold('')}else if(!known){known=true;try{localStorage.setItem(MARK,'1')}catch{}}return j.player}cloud.state=known||cloud.ill?'off':'none';return null},
 // always an answer: {ok:true,…} or {ok:false, why}. why 'net' = nothing came back
 async call(door,body,leaving){
  const j=FAR?await far(door,body||{},15000,leaving):await ask(door,{method:'POST',keepalive:!!leaving,headers:{'content-type':'application/json','x-realm':'1'},body:JSON.stringify(body||{})},15000)
  if(!j||j.why==='trouble'||j.why==='no-database')return {ok:false,why:'net'};if(j.token){hold(j.token);delete j.token}else if(door==='logout'&&j.ok)hold('');return j},
 // the letters: for everyone who plays, with or without an ID. null = nothing came back
 async mail(){if(!FAR)return null;const j=await far('mail',{},9000);return j&&j.ok?j:null},
 // the password stays on the phone: what goes out is a key stretched from it
 async key(id,pass){if(!globalThis.crypto?.subtle)throw Error('old');const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pass.normalize('NFC')),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('nine-realm:'+id),iterations:300000},k,256))}}
})()
