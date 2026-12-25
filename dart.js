/* The dash: one tap and he slips ahead, low over the grass like a swallow, the way the stick points or else the way he looks. While he slips nothing can hit him; it breaks off a blow, and a blow pressed meanwhile follows at once.
   window.makeDart(G) -> {want(), step(dt, aim, push), frame(dt), on, u, speed, left, all, show(...)}. How he moves in it stands in alive.js (LEAPS.dart). */
window.makeDart=function(G){
const {T,scene,P,S,H,free}=G,{sin,cos,min,max,ceil,random}=Math,LONG=.36,V0=20,V1=4.55,WAIT=3,SAFE=.42
const way=t=>V1*t+(V0-V1)*(t-t*t/(2*LONG)) // metres after t seconds: off like an arrow, running at the end
let t=-1,cool=0,asked=0,strike=false,sx=0,sz=1,met=false
/* ---- the wind he leaves behind ---- */
const K=16,mats=[]
// threads all round him, never across his back, and two broad veils off his hands
const geo=(()=>{const p=[],s=[],i=[];let o=0;const strip=(side,up,lag,long,w,soft)=>{for(let k=0;k<=K;k++)for(const e of [-1,1]){p.push(side,up,lag);s.push(k/K,e*soft,long,w)}for(let k=0;k<K;k++){const q=o+k*2;i.push(q,q+1,q+2,q+1,q+3,q+2)}o+=(K+1)*2}
 for(let n=0;n<15;n++){const a=n/15*Math.PI*2+.2*random(),r=.92+.30*random();strip(cos(a)*.46*r,.84+sin(a)*.74*r,.04+.45*random(),1.5+2.4*random()*random(),.011+.020*random(),1)}
 for(const e of [-1,1]){strip(e*.42,.88,.10,2.5,.120,2);strip(e*.34,.46,.20,1.9,.080,2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(s,4));g.setIndex(i);return g})()
function wind(){const u={from:{value:new T.Vector3()},dir:{value:new T.Vector3(0,0,1)},rise:{value:0},head:{value:0},on:{value:0}}
 const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:'attribute vec4 q;uniform vec3 from,dir;uniform float rise,head;varying vec2 v;varying float a,soft;void main(){float d=max(0.,head-position.z-q.x*min(q.z,head*.8));vec3 right=vec3(dir.z,0.,-dir.x);vec3 p=from+dir*d+right*(position.x*(1.-.22*q.x)+.014*sin(d*2.1+position.y*9.))+vec3(0.,mix(position.y,.8,.16*q.x)+rise*(head>.01?d/head:0.),0.);vec3 s=normalize(cross(dir,cameraPosition-p));float e=sign(q.y);soft=abs(q.y)-1.;p+=s*e*q.w*(1.-.75*q.x);v=vec2(q.x,e);a=smoothstep(0.,.5,head-position.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform float on;varying vec2 v;varying float a,soft;void main(){float k=pow(1.-v.x,1.3)*smoothstep(0.,.10,v.x)*(1.-v.y*v.y)*a*on*mix(1.,.50,soft);gl_FragColor=vec4(mix(vec3(.55,.84,1.),vec3(1.),(1.-v.x)*(1.-.5*soft))*k*1.06,k*.94);}'}));m.frustumCulled=false;m.visible=false;m.renderOrder=5;scene.add(m);return {m,u,age:9,far:0}}
// show(x, z, yaw): from here he goes, for him or for a friend; the wind follows get()
function show(get,yaw){let w=mats.find(k=>k.age>.8);if(!w){if(mats.length>=6)return;mats.push(w=wind())}const p=get();w.get=get;w.age=0;w.y=H(p.x,p.z);w.u.from.value.set(p.x,w.y,p.z);w.u.dir.value.set(sin(yaw),0,cos(yaw));w.u.head.value=0;w.m.visible=true}
function frame(dt){for(const w of mats){if(!w.m.visible)continue;w.age+=dt;const p=w.get(),f=w.u.from.value,d=w.u.dir.value;if(w.age<LONG+.05){const h=(p.x-f.x)*d.x+(p.z-f.z)*d.z;w.u.head.value=max(w.u.head.value,min(7,h));w.u.rise.value=H(p.x,p.z)-w.y}
  else w.u.head.value+=dt*2.2
  w.u.on.value=min(1,w.age/.05)*(1-max(0,min(1,(w.age-LONG*.8)/.30)));if(w.age>LONG*.8+.30)w.m.visible=false}}
const api={LONG,show,frame,x0:0,z0:0,get on(){return t>=0},get u(){return t<0?-1:min(1,t/LONG)},get speed(){return t<0?0:V1+(V0-V1)*(1-min(1,t/LONG))},get left(){return cool},all:WAIT,get yaw(){return Math.atan2(sx,sz)},
 want(){asked=.35},
 // something struck where he was a moment ago
 slipped(){if(met)return;met=true;G.slipped&&G.slipped()},
 stop(){t=-1;asked=0;strike=false},
 step(dt,aim,push){
  if(cool>0)cool=max(0,cool-dt)
  if(asked>0){asked-=dt;if(t<0&&cool<=0&&G.can()){asked=0;G.rid();const a=push?aim:P.yaw;sx=sin(a);sz=cos(a);P.yaw=a;t=0;cool=WAIT;met=strike=false;S.slip=SAFE;api.x0=P.x;api.z0=P.z;G.off(a);show(()=>P,a)}else if(asked<=0&&cool>.35)G.nay()}
  if(S.slip>0)S.slip-=dt
  if(t<0)return false
  if(G.struck())strike=true
  const a=t;t=min(LONG,t+dt);let far=way(t)-way(a),n=max(1,ceil(far/.11));const q=far/n
  for(;n>0;n--){const nx=P.x+sx*q,nz=P.z+sz*q;if(free(nx,nz)){P.x=nx;P.z=nz}else if(Math.abs(sx)>.2&&free(nx,P.z))P.x=nx;else if(Math.abs(sz)>.2&&free(P.x,nz))P.z=nz;else break}
  P.y=H(P.x,P.z)
  if(t>=LONG){t=-1;G.end(strike);strike=false}
  return true}}
return api}
