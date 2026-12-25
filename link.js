/* The line to the living server (romu-server/realm.js): one WebSocket, opened when somebody with an ID is in the world and closed when he leaves it.
   It tells where he is and what he does, a little less than seven times a second and only while somebody can see him, and hands on what comes back.
   When the line breaks the game goes on as before, alone; it comes back by itself, slower and slower while there is no signal.
   window.makeLink(G) -> {state, say, act, on, pid, party, talk, open, shut, frame} */
window.makeLink=function(G){
const {token,me,url}=G,{min,max,abs,random,round}=Math,BEAT=150,QUIET=9000
const api={state:'off',why:'',pid:0,party:null,talk:[],online:0,host:null,alone:true,on:{}},tell=(k,...a)=>{for(const f of api.on[k]||[])try{f(...a)}catch(e){console.warn('link '+k,e)}}
let ws=null,want=false,tries=0,due=0,box=[],words=[],lastAt=0,lastBox=0,last='',heardAt=0,pinged=0,place='',vital='',look='',stop='',rest=0
const clock=()=>round(performance.now())%1e9
api.listen=(k,f)=>{(api.on[k]=api.on[k]||[]).push(f)}
const set=(s,why='')=>{if(api.state===s&&api.why===why)return;api.state=s;api.why=why;tell('state',s,why)}
function gone(){api.host=null;api.alone=true;tell('clear');place='';vital='';look=''}
function open(){
 if(ws||!url||stop)return;const t=token();if(!t){set('off','login');return}
 set('wait');let s;try{s=ws=new WebSocket(url)}catch{ws=null;later();return}const born=performance.now(),slow=setTimeout(()=>{if(ws===s&&api.state!=='on')s.close()},9000)
 s.onopen=()=>{if(ws!==s)return;const m=me();place=m.at;last='';rest=0;s.send(JSON.stringify([['hi',{t,...m}]]))}
 s.onmessage=e=>{if(ws!==s)return;heardAt=performance.now();if(e.data==='.')return;let m;try{m=JSON.parse(e.data)}catch{return}take(m)}
 s.onclose=()=>{clearTimeout(slow);if(ws!==s)return;ws=null;box=[];if(api.state==='on')gone();if(want&&!stop){set('wait','lost');later()}else set('off',stop)}
 s.onerror=()=>{}}
function later(){if(!want||stop)return;const wait=min(30,1.2*1.8**tries++)*(.7+.6*random());due=performance.now()+wait*1000}
function shut(){want=false;if(ws){const s=ws;ws=null;try{s.close(1000)}catch{}gone()}box=[];set('off','')}
function take(m){const k=m[0],b=m[1]
 if(k==='t'){if(b.clear)tell('clear');if(b['-'])for(const p of b['-'])tell('drop',p);if(b['+'])for(const c of b['+'])tell('add',c);if(b['+']||b['-']||b.clear)tell('near');if(b.host!==undefined){api.host=b.host;tell('host',b.host)}if(b.p)for(const l of b.p)tell('move',l);if(b.f)for(const [pid,f] of b.f)tell('fight',f,pid);return}
 if(k==='hi'){api.pid=b.pid;api.name=b.name;api.gid=b.gid;api.online=b.on;tries=0;set('on');tell('hi',b)}
 else if(k==='party'){const was=api.party;api.party=b;if(m[2])api.talk=m[2];if(!b)api.talk=[];tell('party',b,was,m[3]||'')}
 else if(k==='v'){const p=api.party&&api.party.m.find(x=>x.pid===m[1]);if(p){p.hp=m[2];p.max=m[3];p.lv=m[4];tell('vital',p)}}
 else if(k==='say'){const l=m.slice(1);api.talk.push(l);if(api.talk.length>60)api.talk.shift();tell('say',l)}
 else if(k==='bye'){stop=b;if(b==='login')tell('login');tell('bye',b)}
 else{if(k==='list')api.online=m[2];if(k==='who')api.online=m[3];tell(k,...m.slice(1))}}
// something said once, to be sent with the next beat; now: at once
function say(...m){if(!ws||ws.readyState!==1||api.state!=='on')return false;box.push(m);due2=min(due2,performance.now()+15);return true}
let due2=1e18
// what he begins (a blow, a jump): goes out with where he is, soon
function act(...e){if(api.state!=='on'||api.alone)return;words.push(e);if(words.length>6)words.shift();due2=min(due2,performance.now()+25)}
function flush(now,force){
 if(!ws||ws.readyState!==1||api.state!=='on')return;const m=me()
 if(m.at!==place){place=m.at;last='';words=[];box.push(['at',m.at,m.x,m.z,m.yaw])}
 if((m.rest?1:0)!==rest){rest=m.rest?1:0;box.push(['busy',rest])}
 const l=JSON.stringify(m.look);if(l!==look){if(look)box.push(['look',m.look]);look=l}
 const h=round(m.hp)+'/'+m.max+'/'+m.lv;if(h!==vital&&(api.party||m.lv+''!==vital.split('/')[2])){box.push(['v',round(m.hp),m.max,m.lv]);vital=h}else if(!api.party)vital=h
 if(m.at!=='away'){const p=[m.x,m.z,m.yaw,m.mode].join(),quiet=api.alone?QUIET:1000;if(p!==last&&(!api.alone||now-lastAt>QUIET/3)||words.length||now-lastAt>quiet&&(!api.alone||p!==last)){box.unshift(words.length?['p',clock(),m.x,m.z,m.yaw,m.mode,words]:['p',clock(),m.x,m.z,m.yaw,m.mode]);words=[];last=p;lastAt=now}}
 if(box.length){const b=box.splice(0,12);try{ws.send(JSON.stringify(b))}catch{}lastBox=now;pinged=now}
 due2=1e18}
function frame(){const now=performance.now();if(!ws){if(want&&!stop&&now>=due&&!document.hidden&&navigator.onLine!==false)open();return}if(api.state!=='on')return
 if(now-lastBox>=BEAT&&(now-lastBox>=BEAT*1.0)||now>=due2&&now-lastBox>60)flush(now)
 if(now-pinged>20000){pinged=now;try{ws.send('.')}catch{}}
 // no answer to anything for a long while: the line is dead, though nobody said so
 if(now-heardAt>50000){const s=ws;ws=null;try{s.close()}catch{}gone();set('wait','lost');later()}}
// asleep in the pocket: the others should not see him stand there, and somebody else has to think for the monsters
addEventListener('visibilitychange',()=>{if(document.hidden){if(ws&&api.state==='on'){place='away';try{ws.send(JSON.stringify([['at','away',0,0,0]]))}catch{}gone();place='away'}}else{due=0;tries=0}})
addEventListener('online',()=>{due=0;tries=0});addEventListener('pagehide',()=>{if(ws)try{ws.close(1000)}catch{}})
setInterval(()=>{if(want&&!document.hidden)frame()},250) // also while a window is open and the world stands still
Object.assign(api,{say,act,frame,shut,clock,open(){want=true;if(stop==='login'||stop==='full')stop='';if(!ws)due=0;frame()},again(){stop='';tries=0;due=0;want=true;frame()},fresh(){stop='';if(ws){const s=ws;ws=null;try{s.close(1000)}catch{}gone()}api.party=null;api.talk=[];tell('party',null,null,'');due=0;tries=0}})
Object.defineProperties(api,{ready:{get:()=>api.state==='on'},stopped:{get:()=>stop}})
return api}
