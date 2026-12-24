/* The phone's side of the account server (server/realm.js). It only asks and answers; gate.js decides what to do.
   window.realmCloud -> {state, hello(), call(door, body, leaving), key(id, pass)}
   state: 'none' this copy of the game has no server (the IDs then live on the phone, as before),
          'on' the server answers, 'off' there is one but it cannot be reached now */
(()=>{
const MARK='nine.cloud';let known=false;try{known=localStorage.getItem(MARK)==='1'}catch{}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
async function ask(door,opt,ms=9000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch('/api/realm/'+door,{cache:'no-store',credentials:'same-origin',signal:c.signal,...opt});cloud.ill=r.status>=500;if(!(r.headers.get('content-type')||'').includes('json'))return null;const j=await r.json();return j&&j.realm===1?j:null}catch{return null}finally{clearTimeout(t)}}
const cloud=window.realmCloud={state:'ask',ill:false,
 async hello(){const j=await ask('me',{},6000);if(j&&j.ok){cloud.state='on';if(!known){known=true;try{localStorage.setItem(MARK,'1')}catch{}}return j.player}cloud.state=known||cloud.ill?'off':'none';return null},
 // always an answer: {ok:true,…} or {ok:false, why}. why 'net' = nothing came back
 async call(door,body,leaving){const j=await ask(door,{method:'POST',keepalive:!!leaving,headers:{'content-type':'application/json','x-realm':'1'},body:JSON.stringify(body||{})},15000);if(!j||j.why==='trouble'||j.why==='no-database')return {ok:false,why:'net'};return j},
 // the password stays on the phone: what goes out is a key stretched from it
 async key(id,pass){if(!globalThis.crypto?.subtle)throw Error('old');const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pass.normalize('NFC')),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('nine-realm:'+id),iterations:300000},k,256))}}
})()
