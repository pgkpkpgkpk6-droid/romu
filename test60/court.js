/* The banner court of the festival square: the guild's great banner in the wind, the name above it, the way to it,
   and where the lens and the hero stand while the guild window is open. The stone and wood are part of the baked village (village/court3d.py).
   window.makeCourt(G) -> one more "somebody" for post.js: {x,z,…, open(), lens(), stage(), frame(), banner(code), unfurl()} */
window.makeCourt=function(G){
const {T,s,cam,P,field,post}=G,{sin,cos,min,max,exp,PI,tan,atan}=Math,V=T.Vector3,C=window.realmCrest
const X=609.43,Z=11.64,YAW=-.651,c=cos(YAW),n=sin(YAW),spot=(x,z)=>({x:X+x*c+z*n,z:Z-x*n+z*c}),PLANE=-.885,ROD=4.0,W=2.02,H=W*1.5
/* ---- the cloth: hangs from the rod, swings more the lower it is ---- */
const U={map:{value:null},time:{value:0},drop:{value:1},gust:{value:1},tA:{value:new V(.6,.6,.7)},tB:{value:new V(1,1,1)},lit:{value:new V(-.4,.7,.5)}}
const nu=14,nv=22,pos=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pos.push(i/nu-.5,j/nv,0);uv.push(i/nu,1-j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;ix.push(a,d,b,b,d,e)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
const mat=G.wrap(new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`varying vec2 st;varying vec3 vN,vP;varying float fold;uniform float time,drop,gust;
vec3 at(float u,float v){float a=smoothstep(0.,1.,v),t=time*1.25;float w=sin(t*1.35-v*3.1+u*1.7)*.62+sin(t*2.3-v*5.6-u*2.3)*.26+sin(t*3.9+u*5.2-v*2.)*.10;
 float f=sin(u*13.+.7+sin(t*.7)*.35)*.030*(.35+.65*a)+sin(u*22.+2.1)*.010;return vec3(u*${W.toFixed(3)}*(1.-.035*a*abs(sin(t*.6)))+a*a*.045*sin(t*.8+1.),-v*${H.toFixed(3)}*drop+abs(w)*.02*a*gust,(w*.20*a+.10*a*sin(t*.45))*gust+f+(1.-drop)*.10*sin(v*26.));}
void main(){st=uv;float u=position.x,v=position.y;vec3 p=at(u,v),q=at(u+.02,v)-p,r=at(u,v+.02)-p;vN=normalize(mat3(modelMatrix)*cross(r,q));fold=p.z;vec4 m=modelMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
fragmentShader:`varying vec2 st;varying vec3 vN,vP;varying float fold;uniform sampler2D map;uniform vec3 tA,tB,lit;
void main(){
#include <clipping_planes_fragment>
 vec4 q=texture2D(map,st);if(q.a<.42)discard;vec3 V=normalize(cameraPosition-vP),n=normalize(vN);if(dot(n,V)<0.)n=-n;bool back=!gl_FrontFacing;
 float d=dot(n,normalize(lit)),t=smoothstep(.18,.86,d*.5+.5),sheen=pow(max(0.,dot(n,normalize(normalize(lit)+V))),14.);vec3 c=back?q.rgb*.62:q.rgb;
 c*=mix(tA*.92,tB*1.04,t);c*=.93+fold*1.15;c+=c*sheen*.34;gl_FragColor=vec4(c,1.);}`}))
const cloth=new T.Mesh(g,mat);{const a=spot(0,PLANE);cloth.position.set(a.x,ROD,a.z);cloth.rotation.y=YAW;cloth.frustumCulled=false;cloth.visible=false;cloth.name='guild banner';s.add(cloth)}
// a shadow of it on the stone behind would be baked; a soft one on the stage is enough
let shown=null,want='',tex=null
function banner(code){want=code||'';if(shown===want&&tex)return;const put=()=>{if(shown===want&&tex)return;const cv=C.cloth(want,window.realmLight?384:512),t=new T.CanvasTexture(cv);t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;const old=tex;tex=t;U.map.value=t;shown=want;cloth.visible=true;old&&old.dispose()};if(want&&!C.here){C.ready().then(ok=>{if(ok)put()})}else put()}
/* ---- being there ---- */
const CLEARA=new V(.84,.82,.90),CLEARB=new V(1.12,1.08,1.02),HIMA=new V(.88,.85,.92),HIMB=new V(1.10,1.05,1.0),h1=new V(),h2=new V(),h3=new V()
const sign=post.sign('ลานธงกิลด์','กิลด์'),tA=new V(),tB=new V(),way=new V();let look=0,falling=null
// the ring across the square leads to the guild's castle: its name over it. The picture for the way there is fetched when he comes near
const rg=field.ring,over=rg&&post.sign('ปราสาทกิลด์','วงวาปไป');let sent=false
function ring(dt,near){if(!rg)return;const d=near?Math.hypot(cam.position.x-rg[0],cam.position.z-rg[1]):99;over.show(dt,rg[0],3.05,rg[1],d,near&&!post.view.on);if(d<20&&!sent){sent=true;const r=window.realmDoor;r&&r.ready&&r.ready('isle')}}
function frame(dt){U.time.value+=dt;const near=P.x>300&&P.x<900||post.view.on&&post.view.with===o;cloth.visible=near&&!!tex;ring(dt,near);if(!near){o.sign.show(dt,X,5.35,Z,99,false);return}
 if(!tex&&!asked){asked=true;banner(want)}
 if((look-=dt)<=0){look=.5;const a=spot(0,PLANE+.6);way.copy(field.people(a.x,a.z,tA,tB));lift(tA,.52);lift(tB,.86);U.lit.value.copy(way)
  // while it is looked at, a clear light lies on it, whatever the hour
  if(post.view.on&&post.view.with===o){tA.lerp(CLEARA,.72);tB.lerp(CLEARB,.72)}}
 U.tA.value.lerp(tA,1-exp(-dt*3));U.tB.value.lerp(tB,1-exp(-dt*3))
 if(falling){falling.t+=dt;const t=falling.t,k=min(1,max(0,t/1.05)),e=1-(1-k)**3;U.drop.value=.05+.95*e+(k>=1?.035*exp(-(t-1.05)*4)*sin((t-1.05)*15):0);U.gust.value=1+1.8*exp(-max(0,t-.7)*1.6);if(t>4){falling=null;U.drop.value=1;U.gust.value=1}}
 if(!post.view.on)o.sign.show(dt,X,5.42,Z,Math.hypot(cam.position.x-X,cam.position.z-Z),true)}
let asked=false;const lift=(v,lo)=>{const e=max(v.x,v.y,v.z);if(e<lo)v.multiplyScalar(lo/max(.05,e))}
// and on him who stands there: from beside the lens, so that his face is seen
function light(fit){h3.copy(field.people(X,Z,h1,h2));h1.lerp(HIMA,.80);h2.lerp(HIMB,.82);const a=YAW-.70;h3.lerp(aim.set(sin(a)*.62,.62,cos(a)*.62),.86).normalize();fit.tone(h1,h2);fit.lit.value.copy(h3)}
/* ---- the lens of the window: straight before the banner, low, so that it towers; the hero stands nearer, to one side.
   box: the part of the glass the window leaves free, in dots. No tilt: what is off the middle is moved there by shifting the lens, so pillars stay upright ---- */
const FAR=8.3,EYE=1.62,front=spot(0,PLANE+FAR),aim=new V(),m4=new T.Matrix4(),up=new V(0,1,0)
function lens(goal){const w=innerWidth,h=innerHeight,b=G.box(),lying=w>h,span=b.span||(lying?[.35,5.35]:[1.02,5.22]),k=(b.y1-b.y0)/(span[1]-span[0]),row=b.y1-(EYE-span[0])*k,col=(b.x0+b.x1)/2
 goal.p.set(front.x,EYE,front.z);aim.set(X+n*PLANE,EYE,Z+c*PLANE);m4.lookAt(goal.p,aim,up);goal.q.setFromRotationMatrix(m4);goal.f=2*atan(h/k/2/FAR)*180/PI;goal.sy=1-2*row/h;goal.sx=2*col/w-1;goal.az=YAW;return goal}
// where he stands: before the stage, left of the banner, turned a little to the one who looks
function stage(){const b=G.box(),q=spot(b.hero?b.hero[0]:-.98,b.hero?b.hero[1]:1.72);return b.hero===false?null:{x:q.x,y:.21,z:q.z,yaw:YAW+(b.hero&&b.hero[2]!==undefined?b.hero[2]:.30)}}
const o={name:'ลานธงกิลด์',pill:'เปิดกิลด์',icon:'guild',x:X,z:Z,floor:0,tall:5.1,wide:.34,reach:4.7,near:4.3,yaw:YAW,sign,here:true,court:true,cut:true,light,open:()=>G.open(),to:()=>{const a=spot(0,3.2);return {x:a.x,z:a.z,stop:.6}},lens,stage,frame,banner,spot,
 unfurl(){falling={t:0};U.drop.value=.05},get code(){return shown},cloth}
return o}
