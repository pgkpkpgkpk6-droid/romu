// The angel who comes down when the hero gains a level: body from the maid's mesh (light only, no new download), remade in ivory and gold;
// gown, wings, halo, light and falling feathers are drawn here.
window.makeAngel=function({T,scene,data,angel,pics,noise}){
const {sin,cos,min,max,abs,PI,exp,hypot,floor}=Math,V=T.Vector3,TAU=PI*2,clamp=(v,a,b)=>max(a,min(b,v)),ease=t=>(t=clamp(t,0,1),t*t*(3-2*t)),out=t=>1-(1-clamp(t,0,1))**3
const attr=(g,n,d,k)=>g.setAttribute(n,new T.BufferAttribute(d instanceof Float32Array?d:new Float32Array(d),k)),raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const U={time:{value:0},alpha:{value:0},glow:{value:0},open:{value:0},flap:{value:0}}
const SIZE=1.98
const GLOW=[T.OneFactor,T.OneMinusSrcAlphaFactor]
const pre=(uniforms,vs,fs,o={})=>new T.ShaderMaterial({uniforms:{...U,...uniforms},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:GLOW[0],blendDst:GLOW[1],...o})
/* ---- body ---- */
const keep=raw(angel.keep),cls=raw(angel.cls),ix=new Uint16Array(raw(data.ix).buffer),idx=[];let body=0
for(let t=0;t<ix.length/3;t++)if(keep[t>>3]>>(t&7)&1){idx.push(ix[t*3],ix[t*3+1],ix[t*3+2]);if(t<angel.body)body+=3}
const shade=sh=>{Object.assign(sh.uniforms,U)
 sh.vertexShader='attribute float kind;varying float vK,vH;varying vec3 vN,vE;\n'+sh.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;vN=mat3(modelMatrix)*(bindMatrixInverse*(sm*(bindMatrix*vec4(normal,0.)))).xyz;vK=kind;vH=position.y;vE=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;')
 sh.fragmentShader='varying float vK,vH;varying vec3 vN,vE;uniform float alpha,glow;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>',`{
  vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.5,.2));
  vec3 hair=mix(vec3(.80,.50,.22),vec3(1.,.90,.62),smoothstep(.46,.82,L));
  float trim=smoothstep(.10,.20,c.r-c.b),blue=smoothstep(.20,.42,c.b-c.r)*smoothstep(.30,.5,c.b);
  vec3 cloth=mix(vec3(.84,.79,.82),vec3(1.,.99,.97),smoothstep(.50,.93,L));cloth=mix(cloth,vec3(.97,.95,.92),smoothstep(.34,.18,L));cloth=mix(cloth,vec3(1.,.80,.38),max(trim,blue));
  float h=1.-abs(vK-1.);h=smoothstep(.25,.75,h);float k=smoothstep(1.35,1.65,vK);float navy=smoothstep(.30,.20,L)*step(.5,vK);c=mix(c,hair,h);c=mix(c,cloth,k);c=mix(c,mix(vec3(.93,.64,.24),vec3(1.,.88,.52),smoothstep(.08,.26,L)),navy*max(h,.85*step(.60,vH)));
  vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 e=normalize(vE);float lit=smoothstep(-.35,.40,dot(n,normalize(vec3(-.35,.75,.35+.0*e.x)))+.25*dot(n,e));
  c*=mix(vec3(.77,.68,.76),vec3(.985,.965,.935),lit);float rim=pow(1.-max(0.,dot(n,e)),2.6);c+=vec3(1.,.86,.52)*rim*.20+vec3(1.,.93,.74)*glow*.22;
  diffuseColor=vec4(c,alpha);}
 #include <alphatest_fragment>`)}
const mat=(map,key)=>{const m=new T.MeshBasicMaterial({map,skinning:true,side:T.DoubleSide,transparent:true,fog:false});m.onBeforeCompile=shade;m.customProgramCacheKey=()=>key;return m}
const depthMat=()=>{const m=new T.MeshBasicMaterial({skinning:true,side:T.DoubleSide,colorWrite:false});return m}
const kind=new Float32Array(cls.length);cls.forEach((v,i)=>kind[i]=v)
// arms: folded in prayer on the way down, then opened wide in blessing
const v=(x,y,z)=>new V(x,y,z),PRAY=[v(.022,.405,.265),v(.80,-.70,-.05),v(-.045,.985,.10),v(-1,-.05,0)],BLESS=[v(.335,.395,.235),v(.55,-.80,-.25),v(.62,.02,.78),v(-.15,-.86,.35)],MID=v(.21,.33,.33),tmp=[v(),v(),v(),v()]
let spread=0,bow=0,lastY=0,drift=0
const poser=(dt,a,clock)=>{const {turn,place,B,arm,sides,q}=a,b=sin(clock*1.6),u=ease(spread),h=u*(1-u)*2
 B.root.w.identity();B.root.p.copy(B.root.off);turn(B.hips,.02,0,.015*sin(clock*.9));turn(B.spine,-.02+.02*b,0,0);turn(B.chest,-.05-.04*u+.012*b,0,0);turn(B.neck,.05+bow*.03,0,.02*sin(clock));turn(B.head,.08+bow*.02,.03*sin(clock*.7),.035*sin(clock*.8)+.03)
 const lift=clamp(drift,-.9,.9)
 for(const [k,s] of [['L',1],['C',0],['R',-1]]){const h1=B['hair'+k+'1'],h2=B['hair'+k+'2'],p=clock*1.9+s*.9;place(h1);h1.w.copy(B.chest.w).multiply(q(.16+lift*.34+.05*sin(p),0,s*(.10+.05*sin(p*.8))));place(h2);h2.w.copy(h1.w).multiply(q(.22+lift*.62+.10*sin(p-.9),0,s*(.14+.08*sin(p*.8-.9))))}
 for(const [k,s] of [['L',1],['R',-1]]){const g=B['side'+k];place(g);g.w.copy(B.head.w).slerp(B.chest.w,.45).multiply(q(.05*sin(clock*1.7+s)-lift*.2,0,s*.06));for(const n of ['1','2']){const t=B['tail'+k+n];turn(t,0,0,0)}}
 for(const k of sides){tmp[0].copy(PRAY[0]).multiplyScalar((1-u)*(1-u)).addScaledVector(MID,h).addScaledVector(BLESS[0],u*u);tmp[0].y+=.012*b*u;for(let j=1;j<4;j++)tmp[j].copy(PRAY[j]).lerp(BLESS[j],u).normalize();arm(k,...tmp)}}
const rig=makeMaid({T,data,scene,height:SIZE,custom:{index:idx,body,kind,materials:[mat(pics[0],'angel-body'),mat(pics[1],'angel-face')],poser}}),root=rig.root
const ghost=new T.SkinnedMesh(rig.body.geometry,[depthMat(),depthMat()]);ghost.frustumCulled=false;ghost.renderOrder=29;ghost.bind(rig.body.skeleton,rig.body.bindMatrix);rig.body.parent.add(ghost);ghost.scale.copy(rig.body.scale);ghost.position.copy(rig.body.position);rig.body.renderOrder=31
const kit=new T.Group();rig.body.parent.add(kit);kit.scale.copy(rig.body.scale);kit.position.copy(rig.body.position) // the model's own space
const put=(geo,m,order,parent=kit)=>{const o=new T.Mesh(geo,m);o.frustumCulled=false;o.renderOrder=order;parent.add(o);return o}
/* ---- gown: falls from a golden belt and fades into light ---- */
{const p=[],a=[],ii=[],M=72,R=26;for(let j=0;j<=R;j++){const t=j/R,y=.262-1.42*t,f=.012+.62*t**1.25,rx=.128+f*.62,rz=.108+f*.56;for(let i=0;i<=M;i++){const q=i/M*TAU,fold=1+t*(.115*cos(q*9+.6*sin(q*2))+.05*cos(q*17+1.3));p.push(sin(q)*rx*fold,y,.052+cos(q)*rz*fold-.26*t*t);a.push(q/TAU,t,cos(q*9+.6*sin(q*2)));if(j<R&&i<M){const k=j*(M+1)+i;ii.push(k,k+M+1,k+1,k+1,k+M+1,k+M+2)}}}
 const g=new T.BufferGeometry();attr(g,'position',p,3);attr(g,'q',a,3);g.setIndex(ii);g.computeVertexNormals()
 const vs=`attribute vec3 q;uniform float time;varying vec3 v,n,e;void main(){v=q;vec3 p=position;float t=q.y,a=q.x*6.2832;p.x+=t*t*(.085*sin(time*2.1-t*4.2)+.05*sin(time*3.1+a*2.-t*5.));p.z+=t*t*(.07*sin(time*1.7-t*3.8+1.)+.045*cos(time*2.7+a*3.-t*5.));vec4 w=modelMatrix*vec4(p,1.);n=mat3(modelMatrix)*normal;e=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
 const fs=`uniform float alpha,time,glow;uniform sampler2D noiseMap;varying vec3 v,n,e;void main(){vec3 m=normalize(n);if(!gl_FrontFacing)m=-m;float N=texture2D(noiseMap,vec2(v.x*3.,v.y*.8-time*.10)).r;float a=alpha*(1.-smoothstep(.46,.98,v.y+(N-.5)*.34));
  float lit=smoothstep(-.4,.5,dot(m,normalize(vec3(-.35,.6,.5)))+.3*dot(m,normalize(e)))*.7+.3*smoothstep(-.8,.7,v.z);vec3 c=mix(vec3(.74,.66,.77),vec3(.985,.965,.925),lit);if(!gl_FrontFacing)c*=vec3(.90,.84,.82);
  float arc=abs(sin(v.x*56.55));float vine=smoothstep(.010,.004,abs(v.y-.452))+smoothstep(.011,.004,abs(v.y-.436+.030*arc))+smoothstep(.016,.008,length(vec2((fract(v.x*18.)-.5)*.13,v.y-.392)));c=mix(c,vec3(1.,.80,.40),clamp(vine,0.,1.)*.85);c=mix(c,vec3(1.,.90,.62),smoothstep(.45,.95,v.y)*.75);c+=vec3(1.,.9,.65)*glow*.16+vec3(1.,.86,.5)*pow(1.-abs(dot(m,normalize(e))),2.5)*.35;gl_FragColor=vec4(c*a,a);}`
 put(g,pre({noiseMap:{value:noise}},vs,'void main(){gl_FragColor=vec4(0.);}',{colorWrite:false,depthWrite:true}),28);put(g,pre({noiseMap:{value:noise}},vs,fs),30)
 const belt=put(new T.TorusGeometry(1,.105,8,48).rotateX(PI/2),new T.MeshBasicMaterial({color:0xffcf66,transparent:true}),31);belt.scale.set(.132,.16,.113);belt.position.set(0,.262,.052);belt.onBeforeRender=()=>{belt.material.opacity=U.alpha.value}}
/* ---- wings: rows of real feathers on a bent arm ---- */
{const P=[],Q=[],I=[],A=[],n=()=>P.length/3
 // spine of the wing: shoulder, elbow, wrist, tip
 const S=[[0,0],[.20,.27],[.46,.44],[.74,.50],[.98,.42]],at=t=>{const u=clamp(t,0,.9999)*(S.length-1),i=floor(u),f=u-i,g=k=>S[clamp(k,0,S.length-1)],c=j=>.5*(2*g(i)[j]+(g(i+1)[j]-g(i-1)[j])*f+(2*g(i-1)[j]-5*g(i)[j]+4*g(i+1)[j]-g(i+2)[j])*f*f+(3*g(i)[j]-g(i-1)[j]-3*g(i+1)[j]+g(i+2)[j])*f*f*f);return [c(0),c(1)]}
 function feather(t,deg,len,wid,z,row,tone){const [x,y]=at(t),a=deg*PI/180,dx=cos(a),dy=sin(a),nx=-dy,ny=dx,R=11,b=n(),bend=.10*len
  for(let j=0;j<=R;j++){const u=1-(1-j/R)**1.7,w=wid*(u<.16?.30+.70*(u/.16):u>.76?Math.sqrt(max(0,1-((u-.76)/.24)**2)):1)*(1-.12*u),c=bend*u*u;for(const s of [-1,0,1]){P.push(x+dx*len*u+nx*(s*w+c),y+dy*len*u+ny*(s*w+c),z-.035*u*u-(s===0?-.010:0)*(1-u));Q.push(u,s,tone,row);A.push(hypot(x,y)*.7+len*u*.6);if(j<R&&s<1){const k=b+j*3+s+1;I.push(k,k+1,k+3,k+1,k+4,k+3)}}}}
 for(let i=0;i<12;i++){const u=i/11;feather(1-.42*u,24-102*u**.92,.98-.16*u-.10*abs(u-.25),.062,-.012-.004*i,0,u)}
 for(let i=0;i<10;i++){const u=i/9;feather(.56-.50*u,-80-17*u,.74-.26*u,.064,-.064-.003*i,0,1+.2*u)}
 for(let i=0;i<13;i++){const u=i/12;feather(.99-.92*u,12-100*u**.8,.52-.17*u,.054,.020-.002*i,1,u)}
 for(let i=0;i<14;i++){const u=i/13;feather(.97-.92*u,2-88*u**.8,.31-.09*u,.045,.046-.002*i,2,u)}
 for(let i=0;i<14;i++){const u=i/13;feather(.95-.91*u,-8-74*u**.8,.17-.04*u,.038,.068-.002*i,3,u)}
 const g=new T.BufferGeometry();attr(g,'position',P,3);attr(g,'q',Q,4);attr(g,'far',A,1);g.setIndex(I)
 const vs=`attribute vec4 q;attribute float far;uniform float time,open,flap;uniform float side;varying vec4 v;varying float d;
 void main(){v=q;d=far;vec3 p=position;float s=clamp(p.x,0.,1.6);float up=flap*(.30+.42*s)-(1.-open)*.95+.018*sin(time*5.+far*7.);float cu=cos(up),su=sin(up);p.xy=vec2(p.x*cu-p.y*su,p.x*su+p.y*cu);
 float back=(1.-open)*1.25+.30-.20*flap+s*(.16-.22*flap);p=vec3(p.x*cos(back),p.y,p.z-p.x*sin(back));p.x*=side;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`
 const fs=`uniform float alpha,time,glow;varying vec4 v;varying float d;void main(){float u=v.x,s=v.y;float barb=.5+.5*sin((u*46.+abs(s)*9.));vec3 c=mix(vec3(1.,.995,.985),vec3(1.,.95,.86),smoothstep(.40,1.,u)*.8);c=mix(c,vec3(1.,.87,.62),smoothstep(.66,1.,u)*(v.w<.5?.62:.12));
  c*=1.-.035*barb*smoothstep(.15,.5,abs(s))-.17*smoothstep(.60,1.,abs(s))*step(0.,-s);c*=mix(vec3(.80,.74,.82),vec3(1.),smoothstep(0.,.34,u+.12*v.w));c=mix(c,vec3(1.,.86,.56),smoothstep(.09,.0,abs(s))*.45);
  c=mix(c,vec3(1.,.95,.80),.10+glow*.4)*(1.+glow*.10);gl_FragColor=vec4(c*alpha,alpha);}`
 for(const s of [1,-1]){const o=new T.Group();kit.add(o);o.position.set(s*.045,.40,-.115);o.scale.setScalar(1.18);put(g,pre({side:{value:s}},vs,'void main(){gl_FragColor=vec4(0.);}',{colorWrite:false,depthWrite:true}),24,o);put(g,pre({side:{value:s}},vs,fs),25,o)}}
/* ---- tiara over the parting of the hair ---- */
const crown=new T.Group();kit.add(crown);{const m=new T.MeshBasicMaterial({color:0xffcb5c,transparent:true}),m2=new T.MeshBasicMaterial({color:0xfff3cf,transparent:true}),o=put(new T.TorusGeometry(.168,.0135,8,44,PI),m,31,crown);o.scale.set(1,1.02,1.5);put(new T.TorusGeometry(.181,.0045,6,44,PI),m2,31,crown)
 for(let i=-3;i<=3;i++){const a=PI/2-i*.19,g=put(new T.OctahedronGeometry(1),i?m2:new T.MeshBasicMaterial({color:0x8fe6ff,transparent:true}),31,crown),k=i?.012:.019;g.scale.set(k,k*(i?1.9:1.7),k*.8);g.position.set(cos(a)*.186,sin(a)*(.186+(i?0:.008)),.006);g.rotation.z=a-PI/2}
 crown.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{o.material.opacity=U.alpha.value}})}
/* ---- halo ---- */
const ring=new T.Group();kit.add(ring);{const m=pre({},`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`uniform float alpha,time;varying vec3 p;void main(){float g=.86+.14*sin(atan(p.y,p.x)*3.-time*4.);gl_FragColor=vec4(mix(vec3(1.,.78,.30),vec3(1.,.98,.84),g)*alpha*1.05,alpha);}`,{depthWrite:true});put(new T.TorusGeometry(.150,.0105,8,56),m,32,ring);put(new T.TorusGeometry(.186,.0045,6,56),m,32,ring)
 put(new T.RingGeometry(.07,.29,56,1),pre({},`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`uniform float alpha;varying vec2 p;void main(){float r=length(p),a=exp(-abs(r-.150)*26.)*.62*alpha;gl_FragColor=vec4(vec3(1.,.84,.42)*a,a*.25);}`),31,ring)}
/* ---- light behind her, a column from the sky ---- */
const rays=new T.Mesh(new T.PlaneGeometry(1,1),pre({},`varying vec2 p;void main(){p=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=p*2.7;gl_Position=projectionMatrix*c;}`,`uniform float alpha,time,glow;varying vec2 p;void main(){float r=length(p),a=atan(p.y,p.x);float s=pow(.5+.5*sin(a*9.+time*.35),3.)*.55+pow(.5+.5*sin(a*14.-time*.5+1.),5.)*.6+.18;float f=exp(-r*2.6)*(1.-smoothstep(.7,1.,r));float k=(s*f*.62+exp(-r*r*9.)*.20)*alpha*(.60+.7*glow);gl_FragColor=vec4(mix(vec3(1.,.70,.24),vec3(1.,.93,.70),exp(-r*3.4))*k,k*.62);}`));rays.frustumCulled=false;rays.renderOrder=22;scene.add(rays)
const beamU={top:{value:0}},beam=new T.Mesh(new T.CylinderGeometry(1,1.12,1,40,1,true).translate(0,.5,0),pre(beamU,`varying vec2 q;varying float f;void main(){q=uv;vec3 n=normalize(normalMatrix*normal);vec4 c=modelViewMatrix*vec4(position,1.);f=abs(dot(n,normalize(-c.xyz)));gl_Position=projectionMatrix*c;}`,`uniform float time,top;uniform sampler2D noiseMap;varying vec2 q;varying float f;void main(){float n=texture2D(noiseMap,vec2(q.x*3.,q.y*.45-time*.35)).r;float a=pow(f,1.6)*(.25+.75*smoothstep(.35,.75,n))*(1.-smoothstep(.15,1.,q.y))*smoothstep(.01,.20,q.y)*top*.32;gl_FragColor=vec4(mix(vec3(1.,.70,.24),vec3(1.,.93,.68),n)*a,a*.45);}`));beam.material.uniforms.noiseMap={value:noise};beam.frustumCulled=false;beam.renderOrder=21;beam.scale.set(1.05,8.5,1.05);scene.add(beam)
/* ---- falling feathers and grains of light ---- */
const N=26,fg=(()=>{const g=new T.BufferGeometry(),p=[],q=[],ii=[],R=7;for(let j=0;j<=R;j++){const u=1-(1-j/R)**1.6,w=.030*(u<.2?.3+3.5*u:u>.72?Math.sqrt(max(0,1-((u-.72)/.28)**2)):1);for(const s of [-1,0,1]){p.push(s*w+.03*u*u,u*.21-.105,(s===0?.006:0)+.02*u*u);q.push(u,s);if(j<R&&s<1){const k=j*3+s+1;ii.push(k,k+1,k+3,k+1,k+4,k+3)}}}attr(g,'position',p,3);attr(g,'q',q,2);g.setIndex(ii);return g})(),bits=[]
const feathers=new T.InstancedMesh(fg,pre({},`attribute vec2 q;varying vec2 v;varying float k;void main(){v=q;k=length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,`varying vec2 v;varying float k;void main(){vec3 c=mix(vec3(1.),vec3(1.,.88,.64),smoothstep(.3,1.,v.x));c*=1.-.05*(.5+.5*sin(v.x*40.+abs(v.y)*8.))-.10*smoothstep(.55,1.,abs(v.y))*step(0.,v.y);float a=min(1.,k*1.4);gl_FragColor=vec4(c*a,a);}`,{depthWrite:true}),N);feathers.frustumCulled=false;feathers.renderOrder=27;scene.add(feathers)
for(let i=0;i<N;i++)bits.push({on:false,p:new V(),v:new V(),a:0,r:0,s:1,t:0,d:1})
const G=110,gg=new T.BufferGeometry();{const a=[],p=[];for(let i=0;i<G;i++){p.push(0,0,0);a.push(Math.random(),Math.random(),Math.random(),Math.random())}attr(gg,'position',p,3);attr(gg,'r',a,4)}
const grains=new T.Points(gg,pre({run:{value:0},hub:{value:new V()},px:{value:900}},`attribute vec4 r;uniform float run,px;uniform vec3 hub;varying float k;void main(){float t=run-.75-r.x*1.35,u=t/1.25;k=u<0.||u>1.?0.:sin(u*3.1416);float a=r.y*6.2832+u*4.2,R=(1.-u)*(.55+.75*r.z)+.30;vec3 p=hub+vec3(cos(a)*R,2.55*(1.-u)*(1.-u*.35)+.25,sin(a)*R);vec4 c=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;gl_PointSize=k*px*(.022+.045*r.w*r.w)/max(.5,-c.z);}`,`varying float k;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),s=exp(-r*r*7.)+.55*max(0.,1.-abs(p.x)*9.)*max(0.,1.-abs(p.y))+.55*max(0.,1.-abs(p.y)*9.)*max(0.,1.-abs(p.x));float a=min(1.,s)*k;if(a<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.76,.26),vec3(1.,.98,.86),min(1.,s*s))*a,a*.4);}`));grains.frustumCulled=false;grains.renderOrder=33;scene.add(grains)
const parts=[rays,beam,feathers,grains],mtx=new T.Matrix4(),q1=new T.Quaternion(),e1=new T.Euler(),s1=new V()
const show=on=>{root.visible=on;for(const p of parts)p.visible=on};show(false)
const LONG=4.3;let run=-1,side=0,seen=0
function loose(from,force=1){const b=bits.find(b=>!b.on);if(!b)return;b.on=true;b.t=0;b.d=2.6+1.6*Math.random();b.p.copy(from).add(v((Math.random()-.5)*1.7,(Math.random()-.3)*.8,(Math.random()-.5)*.5));b.v.set((Math.random()-.5)*1.3*force,.5*force*Math.random(),(Math.random()-.5)*.8*force);b.a=Math.random()*TAU;b.r=Math.random()*TAU;b.s=.75+.75*Math.random()}
let shed=0
return {
 get busy(){return run>=0},get time(){return run},LONG,
 // how strongly the blessing lies on the hero, 0..1
 get grace(){return run<0?0:ease((run-.95)/.5)*(1-ease((run-2.7)/.9))},
 start(){run=0;shed=0;spread=0;lastY=0;for(const b of bits)b.on=false},
 warm(render){show(true);U.alpha.value=1;render();show(false);U.alpha.value=0},
 // feet = ground under the hero; eye = camera
 frame(dt,feet,eye){
  if(run<0)return;run+=dt;if(run>=LONG){run=-1;show(false);return}show(true)
  const t=run;U.time.value=(U.time.value+dt)%600
  // she keeps to the far side of the hero, turned to the player
  const a=Math.atan2(eye.x-feet.x,eye.z-feet.z);if(t<dt*1.5)side=a;side+=Math.atan2(sin(a-side),cos(a-side))*(1-exp(-3*dt))
  const down=out((t-.05)/1.15),up=ease((t-2.95)/1.25),y=1.30+3.2*(1-down)+2.7*up*up+.055*sin(t*2.3)*down;drift+=((lastY?clamp((y-lastY)/max(dt,.001)*-.42,-1,1):0)-drift)*(1-exp(-6*dt));lastY=y
  root.position.set(feet.x-sin(side)*.95,feet.y+y,feet.z-cos(side)*.95);root.rotation.set(.10-.06*up,side,0)
  U.alpha.value=ease((t-.02)/.38)*(1-ease((t-3.35)/.85));U.glow.value=max(0,1-t/.75)*.7+.55*exp(-(((t-1.42)/.22)**2))+.7*ease((t-3.2)/.9)
  U.open.value=clamp(out((t-.12)/.75)*1.06-.06*ease((t-.7)/.4),0,1.06);const beat=sin(t*(t<1.25?7.5:t>2.8?8.6:3.1)+.6);U.flap.value=beat*(t<1.25?.42:t>2.8?.55:.20)+.10
  spread=clamp((t-.98)/.55,0,1)-clamp((t-2.85)/.7,0,1)*.55;bow=ease((t-1.1)/.5)*(1-ease((t-2.7)/.5))
  rig.frame(dt,null)
  const hb=rig.bones.head;crown.position.set(0,.062,-.012).applyQuaternion(hb.w).add(hb.p);crown.quaternion.copy(hb.w);rig.lid.value=t<.9?1:max(0,1-ease((t-.9)/.3),ease((t-3.0)/.3));ring.position.set(0,.335,-.020).applyQuaternion(hb.w).add(hb.p);ring.quaternion.copy(hb.w).multiply(q1.setFromEuler(e1.set(PI/2-.26,0,0)));ring.scale.setScalar(1+.03*sin(t*5))
  rays.position.copy(root.position);rays.position.y+=SIZE*.72;rays.position.x-=sin(side)*.35;rays.position.z-=cos(side)*.35
  beam.position.copy(feet);beam.position.y-=.1;beamU.top.value=ease(t/.25)*(1-ease((t-2.6)/1.2));beam.rotation.y=t*.4
  const gu=grains.material.uniforms;gu.run.value=t;gu.hub.value.copy(feet);gu.px.value=innerHeight*min(devicePixelRatio,2)*1.1
  shed+=dt*(t<.9?14:t<3?7:12);while(shed>1){shed--;if(t<3.6)loose(s1.copy(root.position).setY(root.position.y+SIZE*.75),t<.9?1.2:.8)}
  let n=0;for(const b of bits){if(!b.on)continue;b.t+=dt;if(b.t>b.d){b.on=false;continue}b.v.x*=exp(-1.6*dt);b.v.z*=exp(-1.6*dt);b.v.y+=(-.72-b.v.y)*(1-exp(-1.8*dt));b.p.addScaledVector(b.v,dt);b.a+=dt*2.1;const sw=sin(b.a);b.p.x+=cos(b.a)*.34*dt;const s=b.s*ease(b.t/.25)*(1-ease((b.t-b.d+.7)/.7));q1.setFromEuler(e1.set(.55+.5*sw,b.r+b.a*.5,1.25+.75*sw));feathers.setMatrixAt(n++,mtx.compose(b.p,q1,s1.setScalar(max(.001,s))))}
  feathers.count=n;feathers.instanceMatrix.needsUpdate=true
 }}
}
