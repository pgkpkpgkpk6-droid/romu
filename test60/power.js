// The new power renderer inside the game. It only reads the hero's bones and the sword; the game's own scene, characters, map and saves stay as they are.
window.makePower=function({T,r,s,cam,H,P,S,hero,sword,bones,model}){
const V=T.Vector3,M=T.Matrix4,SK={rush:'sword.edge_rush',sweep:'sword.edge_sweep',lift:'sword.edge_lift',burst:'sword.edge_burst'}
const GRAND={rush:[[0,0],[9,0]],sweep:[[0,0],[9,0]],lift:[[0,0],[9,0]],burst:[[0,0],[9,0]]}
const ORDER=['auto','low','mid','high','ultra'],NAME={auto:'ออโต้',low:'Low',mid:'Medium',high:'High',ultra:'Ultra'}
let want='auto';try{const v=localStorage.getItem('nine.gfx');if(ORDER.includes(v))want=v}catch{}
let fx=null,ready=false,name=null,cast=null,age=9,grand=0;const tg=new V(),up=(m,y)=>m.copy(sword.matrixWorld).multiply(lift.makeTranslation(0,y,0)),lift=new M()
const yawNow=()=>S.act?S.yaw0:P.yaw,sockets={root:m=>m.makeRotationY(yawNow()).setPosition(P.x+S.offX,H(P.x+S.offX,P.z+S.offZ),P.z+S.offZ),handR:m=>m.copy(sword.matrixWorld),weapon:m=>m.copy(sword.matrixWorld),blade:m=>up(m,.2),mid:m=>up(m,.6),tip:m=>up(m,1.02),chest:m=>m.copy(bones[12].matrixWorld),head:m=>m.copy(bones[0].matrixWorld),handL:m=>m.copy(bones[2].matrixWorld)}
const curve=(c,t)=>{for(let i=1;i<c.length;i++)if(t<=c[i][0]){const a=c[i-1],b=c[i],k=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*k*k*(3-2*k)}return 0}
// Frame rate on the player's own device: real time between the pictures shown, first without skills, then each quality level, then more casters at once
let probe=null
// A weak idle baseline must never qualify a slower tier for the crowd test.
function crowdTier(rows,limit){
 const best=Math.max(...rows.map(x=>x.fps))
 const floor=Math.max(best*.93,Math.min(limit*.92,best*.96))
 const low=Math.max(...rows.filter(x=>x.fps>=floor).map(x=>x.low))
 const safe=rows.filter(x=>x.fps>=floor&&x.low>=low*.9)
 return safe[safe.length-1]
}
async function measure(say,resize,limit=60){
 if(!ready||probe)return null;const keep=want,out=[],wait=ms=>new Promise(k=>setTimeout(k,ms)),ids=Object.values(SK).filter(i=>fx.effects.has(i))
 const run=async(label,tier,n,sec)=>{fx.stopAll();fx.auto=false;if(tier){fx.setTier(tier);fx.compile()}probe={ms:[],last:0};let on=n>0,k=0;const fire=(i,round)=>{if(!on)return;const a=i*2.4,q=i?2.2+i*.42:0,ox=Math.sin(a)*q,oz=Math.cos(a)*q,m0=new M(),act={socket(nm,m){const f=sockets[nm];if(!f)return false;f(m);m.elements[12]+=ox;m.elements[14]+=oz;return true}},yw=yawNow(),x=P.x+ox+Math.sin(yw)*4,z=P.z+oz+Math.cos(yw)*4;fx.play(ids[(i+round)%ids.length],act,{target:new V(x,H(x,z),z),local:i===0});if(!i&&S.edge)S.edge.demo(x,z,yw)}
  const beat=()=>{const round=k++;for(let i=0;i<n;i++)setTimeout(()=>fire(i,round),i*90)};beat();const t=setInterval(beat,2500);try{say(label);await wait(900);probe.ms.length=0;probe.last=0;await wait(sec*1000)}finally{on=false;clearInterval(t)};const a=probe.ms.slice().sort((x,y)=>x-y),avg=a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),low=a[Math.min(a.length-1,Math.floor(a.length*.99))]||0;if(!a.length||!low)throw Error('Missing frame samples');out.push({label,tier:fx.quality.tier,n,fps:1000/avg,low:1000/low,ms:avg,frames:a.length,draw:fx.stats.drawCalls})}
 try{
  // Compare two fixed pixel budgets in the same position, regardless of
  // whether the player arrived here from Ultra or an automatic fallback.
  if(resize){
   resize(1.6);await run('ยืนเฉย ๆ · 1.6×',null,0,2.5)
   resize(1.2);await run('ยืนเฉย ๆ · 1.2×',null,0,2.5)
   const a=out[0],b=out[1]
   if(a.fps>=b.fps*.93&&a.low>=b.low*.85)resize(1.6)
  }else await run('ยืนเฉย ๆ',null,0,2.5)
  for(const t of ['low','mid','high','ultra'])await run('ใช้สกิล · '+NAME[t],t,1,4)
  const best=crowdTier(out.filter(x=>x.n===1),limit)
  for(const n of [5,10,20])await run(n+' คน · '+NAME[best.tier],best.tier,n,3.5)
 }finally{probe=null;fx.stopAll();api.set(keep)}let gpu='';try{const g=r.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');gpu=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{}
 return {rows:out,gpu,size:[r.domElement.width,r.domElement.height],dpr:devicePixelRatio,hdr:fx.post.hdr}}
const api={get ready(){return ready},get on(){return ready&&!!cast},get fx(){return fx},grand:0,actor:null,NAME,ORDER,get level(){return want},get tier(){return fx?fx.quality.tier:'-'},
 has:n=>ready&&!!SK[n]&&fx.effects.has(SK[n]),
 begin(n,tx,ty,tz){if(!api.has(n))return false;name=n;age=0;cast=fx.play(SK[n],api.actor,{target:tg.set(tx,ty,tz),local:true});return true},
 // dt is the hero's own time, so slow motion and hit pauses hold the light still with him
 frame(dt,real){if(!ready)return;age+=dt;fx.prepare();if(S.edge)S.edge.frame(dt,real);fx.freeze=0;fx.update(dt);if(cast&&!cast.alive)cast=null;if(name){S.shake=Math.max(S.shake,fx.shake.k*.62);grand=curve(GRAND[name],age);if(age>4&&!cast)name=null}else grand*=Math.exp(-real*4);if(grand<.003)grand=0;api.grand=grand},
 draw(old){if(probe){const n=performance.now();probe.last&&probe.ms.push(n-probe.last);probe.last=n}if(ready&&(fx.busy||S.edge&&S.edge.busy)){fx.post.keepDepth=!!old;fx.render(s,cam);return true}return false},
 measure,get measuring(){return !!probe},
 set(v){want=v;if(!fx)return;if(v==='auto'){fx.auto=true;fx.setTier(fx.guess())}else{fx.auto=false;fx.setTier(v)}fx.compile()},
 async open(pack){try{fx=window.NRVFX({T,renderer:r,camera:cam,pack,audio:false,ground:H,log(){}});api.actor={socket(n,m){const f=sockets[n];if(!f)return false;f(m);return true},ghost:fx.skinnedActor(model,{root:hero}).ghost};fx.post.air=.32;fx.post.bloom=.26;await fx.ready;if(want!=='auto'){fx.auto=false;fx.setTier(want)}fx.compile();ready=true}catch(e){console.warn('power off',e);ready=false}}}
return api}
