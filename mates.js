/* The others: everybody who is in the same place now, with the hero's own body, moves, clothes and sword, walking where their phones say they walk.
   A phone hears of them about seven times a second; in between they are carried along their way a fifth of a second late, so that nobody jumps.
   What they do (blows, jumps, gestures, falling, rising) comes as a word and is played here with the same moves the hero has.
   Far ones are drawn with fewer triangles and thought about less often. Whoever cannot be seen costs nothing.
   window.makeMates(G) -> {list, add, drop, clear, heard, frame, sights, at, pick, figure, say, most} */
window.makeMates=function(G){
const {T,scene,cam,H,field,nodes,ids,restP,restQ,AL,combo,RIG,van,head,light,drop,swords,cap,glint,S,P,hero,SFX,fx,plates,shade,acts,edges,soul:mySoul}=G
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random,round}=Math,V=T.Vector3,Q=T.Quaternion,wrap=a=>atan2(sin(a),cos(a)),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ss=t=>(t=clamp(t),t*t*(3-2*t))
const $=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
document.head.append($('style',{textContent:`
.matePlate{position:fixed;left:0;top:0;z-index:2;pointer-events:none;will-change:transform;transition:opacity .2s}.matePlate.off,body.atpost .matePlate,.vista .matePlate,.gated .matePlate,.loading .matePlate{opacity:0}
.mateSay{position:fixed;left:0;top:0;z-index:3;pointer-events:none;max-width:210px;padding:6px 11px 7px;border-radius:14px;background:#fffdf6;color:#3a2352;font:600 13px/1.4 NineUI,system-ui,sans-serif;box-shadow:0 0 0 1.500px #5a3b86,0 3px 9px #0a0a2a55;overflow-wrap:anywhere;opacity:0;transition:opacity .18s}.mateSay.on{opacity:1}.mateSay:after{content:"";position:absolute;left:50%;bottom:-6px;width:10px;height:10px;margin-left:-5px;background:#fffdf6;transform:rotate(45deg);box-shadow:1.500px 1.500px 0 #5a3b86}
body.atpost .mateSay,.vista .mateSay,.gated .mateSay,.loading .mateSay{opacity:0}`}))
/* ---- the lighter bodies ---- */
const FORM=window.MATEFORM;window.MATEFORM=null
const open_=t=>{const b=Uint8Array.from(atob(t),c=>c.charCodeAt(0)),o=[];let p=0,i=0;while(i<b.length){let v=0,s=0,c;do{c=b[i++];v|=(c&127)<<s;s+=7}while(c&128);p+=v&1?-(v+1)/2:v/2;o.push(p)}return o}
let forms=null
function form(geo,ink){ // the same points, other triangles; the face stays whole
 if(forms)return forms;const face=Array.from(geo.index.array.subarray(van.body,van.all)),make=k=>{if(!FORM)return null;const b=open_(FORM[k]),g=new T.BufferGeometry(),i=new T.BufferGeometry(),ix=new T.BufferAttribute(new Uint16Array(b.concat(face)),1);for(const [q,half] of [[g,1],[i,2]]){for(const n in geo.attributes)q.setAttribute(n,geo.attributes[n]);q.setIndex(ix);q.addGroup(0,b.length,0);q.addGroup(b.length,face.length/half,1)}return [g,i]}
 return forms=[[geo,ink],make('a')||[geo,ink],make('b')||[geo,ink]]}
/* ---- turning and height of the four skills: straight between the keys, corners rounded off, as in edge.js ---- */
const line=(k,t)=>{if(!k)return 0;if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const p=k[i-1],n=k[i];return p[1]+(n[1]-p[1])*(t-p[0])/(n[0]-p[0])}return k[k.length-1][1]},soft=(k,t,w=.022)=>(line(k,t-w)+line(k,t-w*.5)+line(k,t)+line(k,t+w*.5)+line(k,t+w))/5
const MOVES=['c1','c2','c3','c4','c5','c6','c7','rush','sweep','lift','burst'],long=n=>edges[n]?edges[n].segs[0][2]:combo.act[n].end,turnOf=(n,t)=>edges[n]?soft(edges[n].yaw,t):combo.yaw(n,t),riseOf=(n,t)=>edges[n]?edges[n].rise?max(0,soft(edges[n].rise,t,.016)):0:combo.rise(n,t)
/* ---- one of them ---- */
const A=new V(),B=new V(),v=new V(),q0=new Q(),UP=new V(0,1,0),plain={x:0,y:0,z:0}
let serial=0
class Mate{
 constructor(card){this.n=serial++;this.pid=card.pid;this.g=new T.Group();this.g.rotation.order='YXZ';this.g.visible=false;scene.add(this.g)
  const bones=nodes.map((n,i)=>{const b=new T.Bone();b.name='b'+i;b.position.copy(restP[i]);b.quaternion.copy(restQ[i]);return b});nodes.forEach((n,i)=>n.children?.forEach(j=>bones[i].add(bones[j])));const own=ids.slice(),o=this.o=makeVanguard({T,data:van,bones,ids:own,light,drop});this.bones=bones;this.ids=own
  this.g.add(o.model,o.ink);const hat=this.hat=cap.clone();bones[0].add(hat);bones[0].scale.setScalar(head);form(o.model.geometry,o.ink.geometry);this.form=0;o.wide.value=1.15
  this.sword=new T.Group();this.sword.scale.set(.93,1.10,.95);this.arms={};for(const k in swords)this.sword.add(this.arms[k]=swords[k].clone());this.g.add(this.sword);this.glow=glint?glint.of(this.sword,.10,1.012):null
  this.shade=new T.Mesh(shade.geometry,shade.material.clone());this.shade.scale.set(.39,1,.184);this.shade.visible=false;scene.add(this.shade)
  const s=this.soul=new AL.Alive({cls:'sword'});this.st=combo.state();this.blade=[0,0,0,1];this.bq=new Q();this.last=RIG.map(()=>new Q());this.lastHip=new V();this.from=RIG.map(()=>new Q());this.fromHip=new V();this.fromBlade=new Q();this.age=9;this.fade=.1;this.lit=new V(-.5,.7,.5).normalize();this.ta=new V(1,1,1);this.tb=new V(1,1,1)
  this.see=[{x:0,y:0,z:0,w:1.1,far:6.5,face:'smile'},{x:0,y:0,z:0,w:.35,far:9,face:'smile'}];this.foe={x:0,y:0,z:0,d:9,face:null}
  this.I={x:0,y:0,z:0,yaw:0,speed:0,air:0,vy:0,act:false,down:false,hp:1,see:this.see,danger:null,friend:false,talking:false,strong:false,beat:9,wind:[.9,.35],windy:1,blade:this.blade,eye:null,ground:(x,z)=>this.floor===undefined?H(x,z):this.floor,pose:(L,hip)=>{for(let i=0;i<RIG.length;i++){const q=bones[RIG[i]].quaternion;L[i*4]=q.x;L[i*4+1]=q.y;L[i*4+2]=q.z;L[i*4+3]=q.w}const p=bones[32].position;hip[0]=p.x;hip[1]=p.y;hip[2]=p.z}}
  this.x=card.x||0;this.z=card.z||0;this.yaw=card.yaw||0;s.yaw=this.yaw;this.v=0;this.air=0;this.vy=0;this.dart=-1;this.down=false;this.act=null;this.at=0;this.way=[];this.todo=[];this.off=null;this.held=0;this.wait=0;this.lightT=0;this.near=0;this.rise=0;this.seen=false;this.hp=1
  this.regalia=window.realmRegalia(this.bones,this.o,this.sword);this.dress(card)}
 dress(c){this.name=c.name;this.lv=c.lv;this.look=c.look;const phase75=c.look[5]||0
 if(phase75>this.regalia.level&&this.posed&&this.dist<24)fx.ring(this.x,this.y,this.z,phase75===5?3:1.7,.55,phase75===4?0xb436ff:0xff293e)
 this.regalia.set(phase75);this.guild=c.guild||0;this.party=c.party||0;const [w,wl,hat]=c.look;this.arms.iron.visible=!w;this.arms.crystal.visible=!!w;this.hat.visible=!!hat;if(this.glow)this.glow.set(wl%20);{const B=S.boon,full=!!B&&wl>=20;if(full&&!this.halo)this.halo=B.aura();if(this.halo)this.halo.set(full)}this.tag=''}
 // the end of a blow, or its beginning: from here on the pose slides over from where it was
 keep(f){for(let i=0;i<RIG.length;i++)this.from[i].copy(this.last[i]);this.fromHip.copy(this.lastHip);this.fromBlade.copy(this.bq);this.age=0;this.fade=f}
 strike(n,yaw){const was=this.act;if(!MOVES.includes(n))return;this.dart=-1;this.keep(was?.06:edges[n]?edges[n].fade:.13);this.act=n;this.at=0;this.yaw0=yaw;this.air=0;combo.with(this.st,()=>combo.begin(n,this.soul.B,this.x,this.z,this.g.rotation.y))}
 rest(){if(!this.act)return;this.yaw=wrap(this.yaw0+turnOf(this.act,this.at));this.act=null;combo.with(this.st,()=>combo.done())}
 word(e){const s=this.soul,k=e[0];if(k==='a')this.strike(e[1],+e[2]||0);else if(k==='e')this.rest();else if(k==='j'){if(!this.act&&!this.down&&this.air<=0){this.vy=4.55;this.air=.001;s.say('hop')}}else if(k==='m'){if(e[1])s.play(e[1]);else s.stop()}else if(k==='h'){s.hurt(+e[1]||0,+e[2]||1,clamp(+e[3]||1,.4,2));this.hit=.3}else if(k==='d'){this.rest();this.down=true}else if(k==='u')this.down=false;else if(k==='q'){if(!this.act&&!this.down){this.dart=0;this.yaw=+e[1]||0;if(fx.wind)fx.wind(this,this.yaw)}}else if(k==='n'){if(fx.drink)fx.drink(this,e[1])}else if(k==='c')s.cheer(+e[1]||.5);else if(k==='l')rise(this)}
 // from the skeleton of a living man, or from a blow, to the bones
 pose(dt){const m=this,I=m.I,b=m.bones,o=m.o,s=m.soul;o.armsBack()
  if(m.act){m.at+=dt*(m.regalia.level>=2&&m.act[0]==='c'?1.15:1);m.age+=dt;const n=m.act,t=m.at,yaw=m.yaw0+turnOf(n,t),k=ss(m.age/m.fade);combo.with(m.st,()=>combo.pose(n,min(t,long(n)),m.x,m.z,yaw,b,RIG,m.bq))
   if(k<1){for(let i=0;i<RIG.length;i++)b[RIG[i]].quaternion.slerp(m.from[i],1-k);b[32].position.lerp(m.fromHip,1-k);m.bq.slerp(m.fromBlade,1-k)}
   for(let i=0;i<RIG.length;i++)m.last[i].copy(b[RIG[i]].quaternion);m.lastHip.copy(b[32].position);m.rise=riseOf(n,t);I.yaw=yaw;I.act=true;I.drawn=true;I.loft=m.rise>.03;I.strong=true;I.beat=t;m.blade[0]=m.bq.x;m.blade[1]=m.bq.y;m.blade[2]=m.bq.z;m.blade[3]=m.bq.w}
  else{m.rise=0;I.act=I.drawn=I.loft=I.strong=false;I.beat=9;I.yaw=m.yaw;for(const i of m.ids){b[i].quaternion.copy(restQ[i]);b[i].position.copy(restP[i])}}
  if(m.dart>=0){m.dart+=dt;if(m.dart>=.36||m.act)m.dart=-1}I.dart=m.dart>=0?m.dart/.36:-1;I.x=m.x;I.z=m.z;I.air=m.act?0:m.air;I.y=m.y+m.rise;I.vy=m.vy;I.speed=m.act||m.air>0?0:m.v;I.down=m.down;I.hp=m.hp
  s.frame(dt,I);m.g.rotation.y=m.act?I.yaw:s.yaw+s.spinYaw
  if(!m.act){o.wear(s,RIG);for(let i=0;i<RIG.length;i++)m.last[i].copy(b[RIG[i]].quaternion);m.lastHip.copy(b[32].position)}else{o.arms(s,RIG);combo.curl(s.curl)}
  o.frame(s);m.sword.position.set(s.swP[0],s.swP[1],s.swP[2]);m.sword.quaternion.set(s.swQ[0],s.swQ[1],s.swQ[2],s.swQ[3]);m.bq.copy(m.sword.quaternion)
  if(m.hit>0){m.hit-=dt;o.flash=m.hit>0}}
 place(){const m=this;m.g.position.set(m.x,m.y+m.rise+(m.act?0:m.air),m.z);const b=m.soul.B.hip,c=cos(m.g.rotation.y),q=sin(m.g.rotation.y),low=max(0,.6-b[1]),x=b[0],z=b[2]-.03;m.shade.position.set(m.x+x*c+z*q,m.y+.025,m.z-x*q+z*c);m.shade.scale.set(.39+.10*low,1,.184+.34*low);m.shade.material.opacity=.20*max(.35,1-m.air*.8);m.shade.visible=true;m.g.visible=true}
 // light of the place where he stands
 lamp(dt){const m=this;if((m.lightT-=dt)>0)return;m.lightT=.14;const w=(m.people||field.people)(m.x,m.z,A,B),k=m.lamped?.35:1;m.lamped=1;m.lit.lerp(w,k).normalize();m.ta.lerp(A,k);m.tb.lerp(B,k);m.o.lit.value.copy(m.lit);m.o.tone(m.ta,m.tb);m.o.screen.value.set(innerWidth,innerHeight)}
 shape(n){if(n===this.form)return;this.form=n;this.o.model.geometry=forms[n][0];this.o.ink.geometry=forms[n][1]}
 hide(){if(this.halo)this.halo.frame(9,false);if(!this.g.visible&&!this.shade.visible)return;this.g.visible=this.shade.visible=false;if(this.wave)this.wave.frame(9,null,0,plain,0,cam.position)}
 free(){scene.remove(this.g,this.shade);this.shade.material.dispose();for(const m of [this.o.model,this.o.ink])for(const k of m.material)k.dispose();this.o.model.skeleton.dispose&&this.o.model.skeleton.dispose();if(this.wave)this.wave.free();if(this.halo)this.halo.free();if(this.box)this.box.remove();if(this.bub)this.bub.remove()}}
/* ---- up a level: a ring of gold and a column of light ---- */
function rise(m){fx.ring(m.x,m.y+.25,m.z,1.7,.6,0xffd66a);fx.spark(v.set(m.x,m.y+1,m.z),26,[1,.85,.35],4);if(d2(m)<144)SFX.gem()}
const d2=m=>(m.x-P.x)**2+(m.z-P.z)**2
/* ---- their way ---- */
const LAG=210 // ms behind
const list=new Map(),queue=[],api={most:14}
// a card of the server: [pid, name, lv, look, guild, x, z, yaw, mode, party]
const read=c=>({pid:c[0],name:c[1],lv:c[2],look:c[3],guild:c[4]?{name:c[4][0],crest:c[4][1]}:0,x:c[5],z:c[6],yaw:c[7],mode:c[8],party:c[9]})
function add(c){const k=read(c),m=list.get(k.pid);if(m){if(m.dress)m.dress(k);else Object.assign(m,k);return}list.set(k.pid,{...k,ghost:true});if(!queue.includes(k.pid))queue.push(k.pid)}
function dropOne(pid){const m=list.get(pid);if(!m)return;list.delete(pid);if(!m.ghost){fade.push([m,.35])}}
const fade=[]
function clear(){for(const m of list.values())if(!m.ghost)m.free();list.clear();queue.length=0;for(const [m] of fade)m.free();fade.length=0}
// a line of the server: [pid, his clock, x, z, yaw, mode, words]
function heard(l){const m=list.get(l[0]);if(!m)return;const now=performance.now(),off=now-l[1];if(m.off==null||abs(off-m.off)>4000){m.off=off;if(!m.ghost){m.way.length=0;m.todo.length=0}}else m.off=off<m.off?off:m.off+(off-m.off)*.03;if(m.ghost){m.x=l[2];m.z=l[3];m.yaw=l[4];m.mode=l[5];return}
 const p={s:l[1],x:l[2],z:l[3],yaw:l[4],mode:l[5]},w=m.way,e=w[w.length-1];if(e&&p.s<=e.s)return;w.push(p);if(w.length>16)w.shift();if(l[6])for(const e of l[6])m.todo.push([p.s,e]);if(m.todo.length>24)m.todo.splice(0,m.todo.length-24)}
// where he is at the moment that is played now: a smooth line through the places he told of
function walk(m,now,dt){const w=m.way;if(!w.length)return;const s=now-m.off-LAG;while(w.length>3&&w[2].s<=s)w.shift();let i=0;while(i<w.length-1&&w[i+1].s<=s)i++;const a=w[i],b=w[i+1];let x=a.x,z=a.z,yaw=a.yaw,mode=a.mode
 if(b&&s>=a.s){const h=max(1,b.s-a.s),u=clamp((s-a.s)/h),jump=hypot(b.x-a.x,b.z-a.z);if(jump>7||h>1500){if(u>.5){x=b.x;z=b.z;yaw=b.yaw;mode=b.mode}}
  else{const p=w[i-1]||a,q=w[i+2]||b,t=(k,o)=>o.s>k.s?h/(o.s-k.s):0,lim=jump*1.6;let ax=(b.x-p.x)*t(p,b),az=(b.z-p.z)*t(p,b),bx=(q.x-a.x)*t(a,q),bz=(q.z-a.z)*t(a,q);for(const _ of [0]){const l=hypot(ax,az),k=hypot(bx,bz);if(l>lim){ax*=lim/(l||1);az*=lim/(l||1)}if(k>lim){bx*=lim/(k||1);bz*=lim/(k||1)}}const u2=u*u,u3=u2*u,h1=3*u2-2*u3,h0=1-h1,d0=u3-2*u2+u,d1=u3-u2;x=a.x*h0+b.x*h1+ax*d0+bx*d1;z=a.z*h0+b.z*h1+az*d0+bz*d1;yaw=a.yaw+wrap(b.yaw-a.yaw)*u;mode=u<.5?a.mode:b.mode}}
 else if(!b&&a.mode&&w[i-1]){const p=w[i-1],over=min(140,s-a.s),h=max(1,a.s-p.s);if(over>0&&h<600){x+=(a.x-p.x)/h*over;z+=(a.z-p.z)/h*over}if(s-a.s>420)mode=0}
 const far=hypot(x-m.x,z-m.z),ox=m.x,oz=m.z;if(far>4.5||!m.met){m.x=x;m.z=z;m.met=1;m.soul.springs.reset();m.soul.first=true;m.g.rotation.y=m.soul.yaw=yaw;m.v=0}else{const k=1-exp(-dt*26);m.x+=(x-m.x)*k;m.z+=(z-m.z)*k}
 const real=far>4.5?0:hypot(m.x-ox,m.z-oz)/max(dt,.004),want=mode===2?clamp(real,3,5):mode===1?clamp(real,.6,2.7):real>.9?min(real,4.6):0;m.v=m.v+(want-m.v)*(1-exp(-dt*14));if(want===0&&m.v<.35)m.v=0
 m.yaw=m.v>1.2&&real>1&&!m.act?m.yaw+wrap(atan2(m.x-ox,m.z-oz)-m.yaw)*(1-exp(-dt*12)):yaw;while(m.todo.length&&m.todo[0][0]<=s)m.word(m.todo.shift()[1])
 if(m.act){const n=long(m.act);if(m.at>n+.20)m.rest()}
 if(m.air>0){m.vy-=13.2*dt;m.air+=m.vy*dt;if(m.air<=0){m.air=0;m.I.fell=-m.vy;m.vy=0}}}
/* ---- names and words over their heads ---- */
const dpr=()=>min(3,max(1,window.devicePixelRatio||1))
function tagOf(m){const k=[m.name,m.guild?m.guild.name+m.guild.crest:'',m.party&&m.party===api.party?1:0,window.realmCrest.here,dpr()].join('|');if(k===m.tag)return;m.tag=k;if(!m.box){m.box=$('canvas',{className:'matePlate off'});m.box.setAttribute('aria-hidden','true');document.body.append(m.box)}plates.paint(m.name,m.guild||null,m.box,dpr(),m.party&&m.party===api.party?'mate':'');m.w=+m.box.dataset.w;m.h=+m.box.dataset.h;m.px=null}
function carry(m){const far=m.dist,show=m.seen&&far<24&&!m.hush;if(!show){if(m.box&&!m.box.off){m.box.off=true;m.box.classList.add('off')}if(m.bub)m.bub.classList.remove('on');return}tagOf(m)
 v.set(m.x,m.y+(m.act?m.rise:m.air)+1.89,m.z).project(cam);if(v.z>1||v.z<-1)return;const d=dpr(),k=clamp(1.16-far*.030,.62,1),x=round(((v.x+1)*.5*innerWidth-m.w/2)*d)/d,y=round(((1-v.y)*.5*innerHeight-m.h)*d)/d,t=`translate(${x}px,${y}px)`+(k<.995?` scale(${k.toFixed(3)})`:'');if(t!==m.px){m.px=t;m.box.style.transformOrigin='50% 100%';m.box.style.transform=t}
 if(m.box.off!==false){m.box.off=false;m.box.classList.remove('off')}
 if(m.bub&&m.bubT>0){const w=m.bub.offsetWidth,h=m.bub.offsetHeight;m.bub.style.transform=`translate(${round(clamp((v.x+1)*.5*innerWidth-w/2,6,innerWidth-w-6))}px,${round((1-v.y)*.5*innerHeight-m.h*k-h-8)}px)`;m.bub.classList.add('on')}}
function say(pid,text){const m=list.get(pid);if(!m||m.ghost)return;if(!m.bub){m.bub=$('div',{className:'mateSay'});document.body.append(m.bub)}m.bub.textContent=text;m.bubT=min(8,3+text.length*.06);m.bub.classList.remove('on')}
/* ---- every frame ---- */
const frustum=new T.Frustum(),pm=new T.Matrix4(),ball=new T.Sphere(new V(),1.5);let turn=0
// clear: while the lens is with somebody, nobody stands in its way
function frame(raw,clear){const now=performance.now(),dt=min(raw,.05);turn++;pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(pm)
 // one new body in a frame, so that a crowd does not stop the picture
 if(queue.length){let best=0,bd=1e18;for(let i=0;i<queue.length;i++){const c=list.get(queue[i]);if(!c||!c.ghost)continue;const d=(c.x-P.x)**2+(c.z-P.z)**2;if(d<bd){bd=d;best=i}}const pid=queue.splice(best,1)[0],c=list.get(pid);if(c&&c.ghost){const m=new Mate(c);m.off=c.off;m.met=0;list.set(pid,m);m.x=c.x;m.z=c.z;m.y=H(c.x,c.z);m.yaw=c.yaw}}
 let shown=0;const L=[];for(const m of list.values())if(!m.ghost){walk(m,now,dt);m.y=H(m.x,m.z);m.dist=cam.position.distanceTo(v.set(m.x,m.y+.9,m.z));L.push(m)}L.sort((a,b)=>a.dist-b.dist)
 for(const m of L){const mine=m.party&&m.party===api.party;if(m.bubT>0&&(m.bubT-=raw)<=0&&m.bub)m.bub.classList.remove('on');ball.center.set(m.x,m.y+1,m.z);m.seen=(mine||shown<api.most)&&m.dist<75&&frustum.intersectsSphere(ball)&&!(clear&&hypot(m.x-clear.x,m.z-clear.z)<clear.r);if(!m.seen){m.hide();carry(m);m.held=0;continue}shown++
  m.shape(m.dist<(m.form===0?4.6:3.8)?0:m.dist<(m.form===2?15:17)?1:2);m.o.ink.visible=m.dist<11&&field.level<3;m.soul.lod=m.dist<9?0:m.dist<20?1:2;m.held+=dt;const every=m.dist<11?1:m.dist<20?2:3
  // what he looks at, and what he is wary of
  const a=m.see[0],c=m.see[1];a.x=P.x;a.y=P.y+1.45;a.z=P.z;c.x=cam.position.x;c.y=cam.position.y;c.z=cam.position.z;let f=null,fd=9;if((m.x<300||m.x>2100)&&turn%8===m.n%8){for(const t of S.targets)if(t.anger>0&&!(t.respawn>0)||t.boss&&t.awake){const d=hypot(t.x-m.x,t.z-m.z);if(d<fd){fd=d;f=t}}m.foeOf=f}f=m.foeOf;if(f&&!(f.respawn>0)&&(m.x<300||m.x>2100)){m.foe.x=f.x;m.foe.y=f.y+.45*f.size;m.foe.z=f.z;m.foe.d=hypot(f.x-m.x,f.z-m.z);m.I.danger=m.foe}else m.I.danger=null
  if(turn%every===m.n%every||m.act&&every<3||!m.posed){m.pose(m.held);m.held=0;m.posed=1;m.lamp(dt*every)}
  m.regalia.frame(now*.001,m.dist);m.place();if(m.halo){m.halo.at(m.x,m.y+(m.rise||0)+(m.air||0),m.z);m.halo.frame(dt,m.dist<30&&!m.down)}if(m.dist<8&&m.v>3)for(const e of m.soul.events)if(e.type==='step'&&fx.foot)fx.foot(e.x,e.z,sin(m.soul.yaw),cos(m.soul.yaw))
  m.soul.events.length=0;wave(m,dt);carry(m)}
 for(let i=fade.length;i--;){const f=fade[i];f[1]-=raw;if(f[1]<=0||f[0].dist>20){f[0].free();fade.splice(i,1)}else{f[0].g.scale.setScalar(max(.01,f[1]/.35));f[0].shade.visible=false;if(f[0].box)f[0].box.classList.add('off')}}}
// the light his blade leaves: the hero's own crescents, drawn once more for him
function wave(m,dt){if(m.act&&!m.wave&&m.dist<22)m.wave=fx.wave();if(!m.wave)return;plain.x=m.x;plain.y=m.y+m.rise;plain.z=m.z;m.wave.frame(dt,m.act,m.at,plain,m.act&&!edges[m.act]?m.yaw0:m.act?m.yaw0:0,cam.position)
 if(m.act){const last=m.beatAt||0;if(m.beatOf!==m.act||m.at<last){m.beatOf=m.act;m.beatAt=0}const t0=m.beatAt||0,t=m.at;m.beatAt=t;if(m.act==='c7'&&t0<.5&&t>=.5)fx.ring(m.x+sin(m.yaw0),m.y+.2,m.z+cos(m.yaw0),2.4,.4,0x8fdcff);if(m.act==='burst'&&t0<.70&&t>=.70){fx.ring(m.x,m.y+.5,m.z,3.4,.45,0xffa066);fx.spark(v.set(m.x,m.y+1,m.z),30,[1,.7,.4],8);fx.dust(m.x,m.y,m.z,10,5)}if(m.dist<12&&t0<.02&&t>=.02)fx.swing(1-m.dist/16)}else m.beatOf=''}
/* ---- who is where, for the others ---- */
Object.assign(api,{list,add,drop:dropOne,clear,heard,frame,say,read,MOVES,
 // things for the hero's eyes
 sights(o){for(const m of list.values())if(!m.ghost&&m.seen&&d2(m)<64){const e=m.eyeAt||(m.eyeAt={x:0,y:0,z:0,w:1.0,far:8,face:'smile'});e.x=m.x;e.y=m.y+1.45;e.z=m.z;o.push(e)}},
 get(pid){const m=list.get(pid);return m&&!m.ghost?m:null},
 // whom a finger touched
 pick(px,py){let best=null,bd=1e9;for(const m of list.values()){if(m.ghost||!m.seen||m.dist>26)continue;v.set(m.x,m.y+.85+m.air,m.z).project(cam);if(v.z>1)continue;const x=(v.x+1)*.5*innerWidth,y=(1-v.y)*.5*innerHeight,h=cam.projectionMatrix.elements[5]*innerHeight*.5/max(.5,m.dist)*.95,dx=abs(px-x),dy=abs(py-y);if(dx<max(26,h*.42)&&dy<max(34,h*1.05)){const d=m.dist+dx*.02;if(d<bd){bd=d;best=m}}}return best},
 // somebody who only stands there (in the window of the party)
 figure(c){return new Mate(c)}})
return api}
