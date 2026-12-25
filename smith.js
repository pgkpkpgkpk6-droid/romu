// The blacksmith of the square. Model: the owner's own (made with Meshy); lighter mesh, bones, weights and movement made for this game.
// He holds a hammer and tongs with both hands (two bones and a hand each, reckoned back from where the tool has to be), stands on his feet when he bends,
// blinks, looks up at whoever comes, and talks. What he does: 'work' hammers for himself, 'rest' waits, 'forge' three great blows for a guest, 'cheer', 'sorry'.
window.makeSmith=function({T,data=window.SMITH,scene,height=1.86,wrap,unpack=window.unpackDeflate}){
const {sin,cos,min,max,abs,PI,atan2,exp,random,sqrt,hypot}=Math,V=T.Vector3,Q=T.Quaternion,clamp=(v,a,b)=>max(a,min(b,v)),ease=t=>(t=clamp(t,0,1),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t
/* ---- unpack ---- */
const n=data.n,P={};{let size=0;for(const [,c,w] of data.planes)size+=c*w;const b=unpack(Uint8Array.from(atob(data.bin),c=>c.charCodeAt(0)),size);let at=0;for(const [k,c,w] of data.planes){const a=P[k]=new Uint16Array(c);for(let i=0;i<c;i++)a[i]=w===1?b[at+i]:b[at+i]|b[at+c+i]<<8;at+=c*w}data.bin=null}
const un=v=>v&1?-(v+1>>1):v>>1,g=new T.BufferGeometry()
{const pos=new Float32Array(n*3),nr=new Int8Array(n*4),uv=new Uint16Array(n*2),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),aux=new Uint8Array(n*4),k=data.rg/16383
 for(let d=0;d<3;d++){let v=0;const a=P['p'+d];for(let i=0;i<n;i++){v=(v+un(a[i]))<<16>>16;pos[i*3+d]=data.lo[d]+v*k}}
 let u=0,w=0;for(let i=0;i<n;i++){u+=un(P.n0[i]);w+=un(P.n1[i]);let x=u/127,y=w/127,z=1-abs(x)-abs(y);if(z<0){const q=x;x=(1-abs(y))*(x>=0?1:-1);y=(1-abs(q))*(y>=0?1:-1)}const l=Math.hypot(x,y,z)||1;nr[i*4]=x/l*127;nr[i*4+1]=y/l*127;nr[i*4+2]=z/l*127}
 for(let d=0;d<2;d++){let v=0;const a=P['u'+d];for(let i=0;i<n;i++){v=(v+un(a[i]))<<16>>16;uv[i*2+d]=v*65535/4095}}
 for(let i=0;i<n;i++){let s=0;for(let d=0;d<4;d++){si[i*4+d]=P['s'+d][i];if(d){sw[i*4+d]=P['w'+(d-1)][i];s+=sw[i*4+d]}}sw[i*4]=255-s;aux[i*4]=P.f[i];aux[i*4+1]=P.h[i]*255}
 const ix=new Uint16Array(data.tri*3);let hi=0;for(let i=0;i<ix.length;i++){ix[i]=hi-P.i[i];if(ix[i]===hi)hi++}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nr,4,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setAttribute('aux',new T.BufferAttribute(aux,4,true));g.setIndex(new T.BufferAttribute(ix,1))}
// decoded before it is handed to the graphics chip, so that nothing stutters; a phone short of memory gets a smaller one
const waits=[],pic=src=>{const t=new T.Texture(),im=new Image();t.flipY=false;t.anisotropy=4;waits.push(new Promise(d=>{const put=()=>{let o=im;if(window.realmLight&&im.width>1024){o=document.createElement('canvas');o.width=1024;o.height=Math.round(im.height*1024/im.width);const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,o.width,o.height)}t.image=o;t.needsUpdate=true;d()};im.onload=()=>im.decode?im.decode().then(put,put):put();im.onerror=()=>d()}));im.src=src;return t}
const map=pic(data.skin);data.skin=null
/* ---- his look ---- */
const lit={value:new V(-.5,.7,.5)},tA={value:new V(1,1,1)},tB={value:new V(1,1,1)},time={value:0},wind={value:1},screen={value:new T.Vector2(1,1)},lid={value:0},open={value:0},glad={value:0},fire={value:0},fireAt={value:new V()}
const SWAY=`{float s=aux.x*wind;transformed+=s*vec3(sin(time*1.35+position.y*6.+position.x*8.)*.0085+sin(time*.55+position.z*5.)*.006,0.,cos(time*1.10+position.y*5.+position.x*5.)*.0075);}`
const BONES='mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;'
const LOOK=`varying vec3 vN,vW,vR,vC,vE;varying vec2 vA;uniform vec3 lit,tA,tB,fireAt;uniform float time,lid,open,glad,fire;
// lids and mouth are drawn where they are on the model at rest: a lid comes down over the painted eye, the lips part under the beard
vec3 face(vec3 c){if(vR.z<.03||vR.y<.66||vR.y>.80)return c;vec3 skin=vec3(.985,.800,.715);
 vec2 e=vec2((abs(vR.x)-.0438)/.0238,(vR.y-.7682)/.0142);float r=dot(e*vec2(1.,.92),e*vec2(1.,.92));
 if(lid>.01&&r<1.30){float bow=.30*(1.-e.x*e.x),line=mix(1.05,mix(-.38-bow,-.10+bow*1.6,glad),lid),k=smoothstep(1.30,1.10,r);c=mix(c,skin*(1.-.05*smoothstep(line+.5,line,e.y)),k*step(line,e.y));float w=.17+.05*abs(e.x);c=mix(c,vec3(.235,.120,.095),k*smoothstep(w+.10,w,abs(e.y-line-.06))*smoothstep(.0,.25,lid)*step(abs(e.x),1.02));}
 if(open>.02){vec2 m=vec2(vR.x/(.0245-.004*open),(vR.y-.6985+.0048*open)/(.0016+.0076*open));float q=dot(m,m);vec3 in_=mix(vec3(.36,.105,.105),vec3(.83,.42,.40),smoothstep(-.15,-.75,m.y));c=mix(c,vec3(.52,.24,.20),smoothstep(1.55,1.25,q));c=mix(c,in_,smoothstep(1.05,.85,q));}
 {vec2 b=vec2(abs(vR.x)-.066,vR.y-.735)/vec2(.021,.012);c*=1.-(.25+.75*glad)*.5*exp(-dot(b,b)*1.5)*vec3(0.,.15,.13);}
 return c;}
vec3 look(vec3 c){c=face(c);
 float L=dot(c,vec3(.30,.59,.11)),hair=vA.y,rb=c.r-c.b;vec3 V=normalize(vC-vW),n=normalize(vN)*(gl_FrontFacing?1.:-1.);
 float skin=(1.-hair)*smoothstep(.09,.15,rb)*smoothstep(.72,.80,L)*step(c.b,c.g+.02),leather=(1.-hair)*(1.-skin)*smoothstep(.04,.10,rb)*smoothstep(.46,.30,L),brass=(1.-skin)*(1.-hair)*smoothstep(.12,.22,rb)*smoothstep(.42,.55,L)*smoothstep(.76,.66,L),linen=(1.-skin)*(1.-hair)*smoothstep(.55,.70,L)*(1.-brass);
 float d=dot(n,lit),t=d*.5+.5,a=smoothstep(mix(.46,.40,skin),mix(.60,.62,skin),t),nv=max(0.,dot(n,V)),deep=smoothstep(.10,.42,t);
 vec3 sh=c*vec3(.68,.58,.70);sh=mix(sh,c*vec3(.64,.52,.62),hair);sh=mix(sh,c*vec3(.95,.815,.830),skin);sh=mix(sh,c*vec3(.82,.765,.84),linen);sh*=mix(mix(.80,.95,skin),1.,deep);
 vec3 hi=c*vec3(1.05,1.03,1.01);hi=mix(hi,c*vec3(1.015,1.0,.995),skin);
 vec3 o=mix(sh,hi,a);o=mix(o,c*vec3(1.03,.84,.78),skin*4.*a*(1.-a)*.24);
 if(hair>.01){vec3 k=normalize(vR-vec3(0.,.790,-.030)),e=normalize(vE);float up=smoothstep(.74,.82,vR.y),y=k.y+.10*(n.y-k.y)-.25*e.y,ring=smoothstep(.12,.04,abs(y-.50));o+=hair*up*ring*smoothstep(.10,.45,nv)*(.35+.65*a)*(c*.22+vec3(.085,.055,.040));}
 {vec3 hv=normalize(lit+V);float nh=max(0.,dot(n,hv));o+=leather*(c*.8+.05)*(pow(nh,18.)*.55+pow(nh,5.)*.12)*(.25+.75*a);o+=brass*(vec3(.46,.40,.26)*pow(nh,20.)*(.2+.8*a)+c*.14*smoothstep(.3,.9,n.y));}
 float fr=1.-nv,sunny=smoothstep(.40,.80,.5+.5*dot(n,normalize(lit+vec3(0.,.6,0.))));o+=(c*.55+.05)*smoothstep(.56,.74,fr)*sunny*(.22+.42*a)*(1.-skin*.5);
 o*=mix(tA,tB,a);
 // the glow of the hot steel from below
 {vec3 q=fireAt-vW;float l=length(q),w=max(0.,dot(n,q/l)*.75+.25);o+=c*vec3(1.35,.62,.20)*fire*w*w/(1.+l*l*1.5);}
 return o;}`
const verts=sh=>{Object.assign(sh.uniforms,{lit,tA,tB,time,wind,screen,lid,open,glad,fire,fireAt})
 sh.vertexShader='attribute vec4 aux;varying vec3 vN,vW,vR,vC,vE;varying vec2 vA;uniform float time,wind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR=position;vA=aux.xy;'+SWAY).replace('#include <skinning_vertex>','#include <skinning_vertex>\n '+BONES+'mat3 M=mat3(modelMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix);vN=M*normal;vW=(modelMatrix*vec4(transformed,1.)).xyz;vC=(modelMatrix*vec4(-(modelViewMatrix[3].xyz*mat3(modelViewMatrix))/dot(modelViewMatrix[0].xyz,modelViewMatrix[0].xyz),1.)).xyz;vE=(vC-vW)*M;')}
const skin=new T.MeshBasicMaterial({map,skinning:true,side:T.DoubleSide});skin.onBeforeCompile=sh=>{verts(sh);sh.fragmentShader=LOOK+'\n'+sh.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.rgb=look(diffuseColor.rgb);\n#include <alphatest_fragment>')};skin.customProgramCacheKey=()=>'smith'
if(wrap){const own=skin.onBeforeCompile;wrap(skin);const more=skin.onBeforeCompile;skin.onBeforeCompile=sh=>{own(sh);more(sh)};skin.customProgramCacheKey=()=>'smith-v'}
/* ---- bones: at rest none is turned ---- */
const at=data.at.map(j=>new V(...j)),B={},bones=data.names.map((k,i)=>{const b=new T.Bone(),p=data.par[i];b.name=k;b.position.copy(at[i]);if(p>=0)b.position.sub(at[p]);b.i=i;b.up_=p;b.w=new Q();b.p=new V();b.off=b.position.clone();b.at0=at[i];B[k]=b;return b});bones.forEach(b=>{if(b.up_>=0)bones[b.up_].add(b)})
const body=new T.SkinnedMesh(g,skin);body.frustumCulled=false;body.add(bones[0]);body.updateMatrixWorld(true);body.bind(new T.Skeleton(bones))
// the drawn line round him
const inkOf=map=>{const m=new T.MeshBasicMaterial({map,skinning:true,side:T.BackSide});m.customProgramCacheKey=()=>'smith-ink';m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{time,wind,screen})
 sh.vertexShader='attribute vec4 aux;uniform float time,wind;uniform vec2 screen;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+SWAY).replace('#include <project_vertex>','#include <project_vertex>\n {'+BONES+'vec3 k=normalize(mat3(modelViewMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix)*normal);float far=max(.2,-mvPosition.z),px=2.*far/(projectionMatrix[1][1]*screen.y),w=min(1.05*px,.0036+.0006*far)*(1.-.45*aux.y);mvPosition.xyz+=k*w;mvPosition.z-=.0016;gl_Position=projectionMatrix*mvPosition;}')
 sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','{vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.30,.59,.11)),skin=smoothstep(.05,.10,c.r-c.b)*smoothstep(.70,.80,L);diffuseColor.rgb=mix(c*c*vec3(.50,.40,.44)+vec3(.035,.018,.024),vec3(.56,.27,.24),skin);}\n#include <alphatest_fragment>')};return m}
const ink=new T.SkinnedMesh(g,inkOf(map));ink.bind(body.skeleton,body.bindMatrix);ink.frustumCulled=false;ink.name='ink'
const FOOT=.9514,root=new T.Group(),size=height/(FOOT+.9497);body.add(ink);root.add(body);body.scale.setScalar(size);body.position.y=FOOT*size;scene.add(root)
/* ---- posing. Everything in the measure of the model: feet at -0.951, top of the head at 0.95 ---- */
const eu=new T.Euler(),qi=new Q(),qa=new Q(),m4=new T.Matrix4(),X_=new V(),Y_=new V(),Z_=new V(),a1=new V(),a2=new V(),a3=new V(),a4=new V(),va=new V()
const place=b=>{const p=bones[b.up_];if(p)b.p.copy(b.off).applyQuaternion(p.w).add(p.p);else b.p.copy(b.off)}
const turn=(b,x,y,z)=>{const p=bones[b.up_];b.w.setFromEuler(eu.set(x,y,z,'YXZ'));if(p)b.w.premultiply(p.w);place(b)}
const flush=()=>{for(const b of bones){const p=bones[b.up_];if(p)b.quaternion.copy(qi.copy(p.w).invert()).multiply(b.w);else b.quaternion.copy(b.w);if(b===B.hips||b===B.root)b.position.copy(b.p).sub(p?p.p:a4.set(0,0,0))}}
const spring=(k,c)=>({x:0,v:0,go(to,dt){this.v+=((to-this.x)*k-this.v*c)*dt;this.x+=this.v*dt;return this.x}})
// a turn from two directions: the first exactly, the second as near as it goes
const aim=(q,d,n)=>{X_.copy(d).normalize();Z_.copy(n).addScaledVector(X_,-n.dot(X_)).normalize();Y_.crossVectors(Z_,X_);return q.setFromRotationMatrix(m4.makeBasis(X_,Y_,Z_))}
// one limb: upper and lower bone, how long they are, how they lie at rest
const limb=(u,l,e)=>{const A=B[u],C=B[l],D=B[e],d1=new V().subVectors(C.at0,A.at0),d2=new V().subVectors(D.at0,C.at0),n=new V().crossVectors(d1,d2).normalize(),r1=aim(new Q(),d1,n).invert(),r2=aim(new Q(),d2,n).invert();return {A,C,D,a:d1.length(),b:d2.length(),r1,r2}}
const armR=limb('uaR','laR','hdR'),armL=limb('uaL','laL','hdL'),legR=limb('thR','shR','ftR'),legL=limb('thL','shL','ftL')
const dirn=new V(),side=new V(),el=new V(),up1=new V(),lo1=new V(),nr1=new V()
function reach(L,to,pole,twist){ // to: where the wrist (or the ankle) has to be; pole: the way the elbow (the knee) points
 place(L.A);dirn.subVectors(to,L.A.p);const far=dirn.length(),l=clamp(far,abs(L.a-L.b)+.02,L.a+L.b-.003);dirn.divideScalar(far||1);side.copy(pole).addScaledVector(dirn,-pole.dot(dirn)).normalize();const c=clamp((L.a*L.a+l*l-L.b*L.b)/(2*L.a*l),-1,1),s=sqrt(1-c*c)
 up1.copy(dirn).multiplyScalar(c).addScaledVector(side,s);el.copy(L.A.p).addScaledVector(up1,L.a);lo1.copy(L.A.p).addScaledVector(dirn,l).sub(el).normalize();nr1.crossVectors(up1,lo1);if(nr1.lengthSq()<1e-6)nr1.crossVectors(dirn,side).negate();nr1.normalize()
 L.A.w.copy(aim(qa,up1,nr1)).multiply(L.r1);place(L.C);L.C.w.copy(aim(qa,lo1,nr1)).multiply(L.r2);place(L.D)}
/* ---- what the hands hold: the axis of the grip and the way a blow goes, at rest ---- */
const CURL=.80,GRIP={R:{at:new V(-.464,-.066,.112),b:'hdR',arm:armR},L:{at:new V(.464,-.066,.112),b:'hdL',arm:armL}},AX0=new V(0,.40,.917).normalize(),DN0=new V(0,-.917,.40).normalize(),basis=(q,d,f)=>{Z_.copy(d).normalize();Y_.copy(f).addScaledVector(Z_,-f.dot(Z_)).normalize().negate();X_.crossVectors(Y_,Z_);return q.setFromRotationMatrix(m4.makeBasis(X_,Y_,Z_))},rest0=basis(new Q(),AX0,DN0).invert()
for(const k of ['R','L']){const h=GRIP[k];h.off=h.at.clone().sub(B[h.b].at0);h.tool=new T.Group();h.tool.matrixAutoUpdate=false;body.add(h.tool)}
function hold(k,grip,qh,pole){ // the hand so that the tool lies as asked (qh: turn of the tool), the arm after it
 const h=GRIP[k],b=B[h.b];b.w.copy(qh).multiply(rest0);a1.copy(h.off).applyQuaternion(b.w);a2.copy(grip).sub(a1);reach(h.arm,a2,pole);b.w.copy(qh).multiply(rest0)
 // the lower arm takes half of the hand's turn about its own length
 const c=h.arm.C;qi.copy(c.w).invert().multiply(b.w);a3.subVectors(b.at0,c.at0).normalize();const t=2*atan2(a3.dot(a4.set(qi.x,qi.y,qi.z)),qi.w),tt=atan2(sin(t),cos(t));c.w.multiply(qa.setFromAxisAngle(a3,tt*.55));place(b)
 // the fingers close round it
 const f=B['fi'+k];turn(f,0,0,k==='R'?CURL:-CURL)
 a1.copy(h.off).applyQuaternion(b.w).add(b.p);h.tool.matrix.makeRotationFromQuaternion(qh).setPosition(a1)}
/* ---- the ways he moves ---- */
const D=(x,y,z)=>new V(x,y,z),KEY={ // grip, axis of the handle, way of the blow
 top:[D(-.335,.770,.040),D(.10,.86,-.50),D(.02,.50,.86)],mid:[D(-.355,.640,.400),D(.20,.62,.76),D(.06,-.62,.78)],hit:[D(-.215,.222,.350),D(.31,-.10,.945),D(.0,-1.,-.10)],
 low:[D(-.405,.020,.190),D(.22,.05,.97),D(.0,-1.,.05)],over:[D(-.300,.395,.215),D(-.16,.74,-.66),D(-.05,-.62,-.78)],joy:[D(-.415,.700,.170),D(.05,.98,-.18),D(.55,.10,.83)]}
const TONG={on:[D(.400,.192,.400),D(-.83,-.23,.50),D(.0,-1.,.0)],low:[D(.420,.000,.170),D(-.15,.02,.98),D(.0,-1.,.0)],piece:[D(.440,.185,.372),D(-.46,-.32,.83),D(.0,-1.,.0)],thumb:[D(.330,.430,.330),D(-.92,.18,.34),D(.10,-.98,.0)]}
for(const K of [KEY,TONG])for(const k in K)K[k].q=basis(new Q(),K[k][1],K[k][2])
const now={R:{p:KEY.low[0].clone(),q:KEY.low.q.clone()},L:{p:TONG.low[0].clone(),q:TONG.low.q.clone()}},poleR=D(-.72,-.52,-.50),poleL=D(.74,-.60,-.36),kneeR=D(-.20,.0,1.),kneeL=D(.20,.0,1.),gp=new V(),gq=new Q(),hq=new Q()
// a blow: u 0 at the top, 1 on the steel; the hand goes in a bow
const bow=(o,q,u)=>{const v=1-u;o.copy(KEY.top[0]).multiplyScalar(v*v).addScaledVector(KEY.mid[0],2*u*v).addScaledVector(KEY.hit[0],u*u);if(u<.5)q.copy(KEY.top.q).slerp(KEY.mid.q,ease(u*2)*.92);else q.copy(KEY.top.q).slerp(KEY.mid.q,.92).slerp(KEY.hit.q,(u-.5)*2)}
const BEAT=1.24,HIT=.80 // one round of the hammer, and when it lands
const swing=t=>t<.10?1-.10*sin(t/.10*PI):t<.60?1-ease((t-.10)/.50):t<.68?-.05*sin((t-.60)/.08*PI*.5):t<HIT?mix(-.05,1,((t-.68)/(HIT-.68))**2.2):1-.13*sin(min(1,(t-HIT)/.20)*PI)*exp(-(t-HIT)*3)
let doing='rest',piece=false,blows=3,slide=0,t=0,said=0,beats=0,clock=random()*20,blinkAt=1.6,blink=0,talkT=0,beat=0,mouthTo=0,mood='calm',eager=0,power=1,hitT=9,pauseT=0,lastYaw=0;const lookX=spring(40,12),lookY=spring(40,12),lean=spring(70,15),twist=spring(60,14),dip=spring(120,17),tilt=spring(30,9),sway=spring(38,5)
const events=[] // {type:'hit',k,at}
const start=(k,o={})=>{if(k==='forge'){doing=k;piece=true;blows=o.n||3;t=0;beats=0;power=1}else if(k!==doing){if(k==='work'){t=.10;beats=0;pauseT=0}else t=0;doing=k}}
function pose(dt){
 const b=sin(clock*1.75),slow=sin(clock*.51),slower=sin(clock*.27+1.);let u=null,R='low',Lk='low',blend=5,le=0,tw=0,dp=0,nodX=0,hd=0;hitT+=dt
 if(doing==='work'||doing==='forge'){
  const fast=doing==='forge'?1.34:1;Lk=doing==='forge'?'piece':'on';if(pauseT>0&&doing==='work'){pauseT-=dt;R='over';Lk='on';blend=4.5;if(pauseT<=0){t=.10;beats=0}}
  else{const was=t;t+=dt*fast;u=beats===0&&t<.60?0:swing(min(t,BEAT));const K=doing==='forge'?1:.82;le=mix(-.10,.27,clamp(u,0,1))*K;tw=mix(-.24,.16,clamp(u,0,1))*K;dp=u>.9?-.034*K:mix(.012,-.004,u)
   if(was<HIT&&t>=HIT){beats++;hitT=0;power=doing==='forge'?beats>=blows?1.6:1:.62;events.push({type:'hit',k:beats,power,last:doing==='forge'&&beats>=blows})}
   if(t>=BEAT){t-=BEAT;if(doing==='work'&&beats>=(3+(clock*7.3%3|0))){pauseT=1.5+1.4*random();t=0}else if(doing==='forge'&&beats>=blows){doing='wait';t=0}}}}
 else if(doing==='wait'){R='over';Lk=piece?'piece':'on';t+=dt}
 else if(doing==='cheer'){piece=false;R='joy';Lk='low';t+=dt;blend=9;le=-.05;dp=.012*max(0,sin(t*9))*exp(-t*1.4);if(t>2.6){doing='rest';t=0}}
 else if(doing==='sorry'){piece=false;R='low';Lk='low';t+=dt;blend=4;le=.07;hd=.20*sin(t*5.2)*exp(-t*.9);nodX=.16;if(t>2.4){doing='rest';t=0}}
 else{piece=false;R='over';Lk='low';blend=4;t+=dt}
 const x=lookX.x,y=lookY.x,ln=lean.go(le+(talkT>0?.02:0),dt),ty=twist.go(tw,dt),dy=dip.go(dp,dt),free=u===null?1:0
 B.root.w.identity();B.root.p.copy(B.root.off);turn(B.hips,ln*.16,ty*.25+slow*.014*free,slow*.012*free);B.hips.p.x+=slow*.010*free;B.hips.p.y+=dy-.004*slow*slow*free;B.hips.p.z+=-ln*.05
 turn(B.spine,ln*.34+.008*b,ty*.35+x*.06,-slow*.012*free);turn(B.chest,ln*.50-.011*b,ty*.40+x*.10,-slow*.010*free);B.chest.p.y+=.0030*b
 // the head stays with what it looks at, whatever the back does
 const tl=tilt.go(mood==='joy'?.07:0,dt),nd=(talkT>0?.030*sin(clock*5.)+.020*sin(clock*3.3+1.):0)+nodX;turn(B.neck,-ln*.35+y*.30,-ty*.35+x*.28,tl*.3);turn(B.head,-ln*.38+y*.56+nd,-ty*.45+x*.46+hd,tl*.7+slow*.012)
 const rise=u===null?R==='over'||R==='joy'?.10:0:mix(.24,.02,clamp(u,0,1));turn(B.clR,0,0,-rise);turn(B.clL,0,0,R==='joy'?.05:.02)
 // the hands
 if(u!==null){bow(gp,gq,u);const k=1-exp(-dt*(beats===0&&t<.64?8.5:60));now.R.p.lerp(gp,k);now.R.q.slerp(gq,k)}else{const k=1-exp(-dt*blend);now.R.p.lerp(KEY[R][0],k);now.R.q.slerp(KEY[R].q,k)}
 {const k=1-exp(-dt*(Lk==='low'?blend:Lk==='piece'?9:7));now.L.p.lerp(TONG[Lk][0],k);now.L.q.slerp(TONG[Lk].q,k)}
 const jolt=.010*exp(-hitT*16)*sin(hitT*70)*power,br=.004*b;gp.copy(now.R.p);gp.y+=u===null?br+dy*.5:0;gq.copy(now.R.q);if(R==='over'&&u===null){a1.copy(gp).sub(B.chest.at0).applyQuaternion(B.chest.w).add(B.chest.p);gp.lerp(a1,.8)}hold('R',gp,gq,poleR);gp.copy(now.L.p);gp.x+=slide*(piece?1:0);gp.y+=jolt+(Lk==='low'?br+dy*.5:0);hold('L',gp,now.L.q,poleL)
 // feet stay where they are, the knees give
 for(const [L,k,a] of [[legR,kneeR,B.ftR],[legL,kneeL,B.ftL]]){reach(L,a.at0,k);a.w.identity();place(a)}
 const sw=sway.go(clamp(-(ln-(pose.l||0))/max(dt,.004)*.05,-.4,.4),dt);pose.l=ln;turn(B.apF,-ln*.55+sw*.5-.010*sin(clock*1.1),0,.008*sin(clock*.8));turn(B.apB,-ln*.40+sw*.4+.010*sin(clock*1.1+.8),0,0)
 flush()
 /* face */
 blinkAt-=dt;if(blinkAt<0){blink=.001;blinkAt=2.2+3.2*random()}let e=0;if(blink>0){blink+=dt;e=blink<.05?blink/.05:blink<.11?1:max(0,1-(blink-.11)/.07);if(blink>.18)blink=0}
 if(hitT<.16)e=max(e,.55*(1-hitT/.16)+.25);const gl=mood==='joy'?1:mood==='smile'?.35:0;if(mood==='joy'&&doing==='cheer')e=1;lid.value+=(e-lid.value)*(1-exp(-dt*46));glad.value+=(gl-glad.value)*(1-exp(-dt*7))
 if(talkT>0){talkT-=dt;beat-=dt;if(beat<=0){beat=.07+.05*random();mouthTo=random()<.24?.12:.35+.65*random()}}else mouthTo=mood==='joy'?.75:0;open.value+=(mouthTo-open.value)*(1-exp(-dt*22))}
const wp=new V(),api={root,body,ink,bones:B,maps:[map],ready:Promise.all(waits),height,wind,size,hand:{R:GRIP.R.tool,L:GRIP.L.tool},events,fire,
 tone(a,b,d){tA.value.copy(a);tB.value.copy(b);lit.value.copy(d)},glass(w,h){screen.value.set(w,h)},
 do:start,slide(v){slide=v},get doing(){return doing},get beat(){return beats},get since(){return hitT},
 greet(){eager=1.4},get greeting(){return eager>0},
 speak(ch){talkT=/[\s.,!?…]/.test(ch)?max(talkT,.05):.19},hush(){talkT=0},
 mood(k){mood=k},get feels(){return mood},eye(o){B.head.updateWorldMatrix(true,false);return o.set(0,.112,.10).applyMatrix4(B.head.matrixWorld)},
 // eye: what he looks at (world); the anvil when it is null
 glow(p){fireAt.value.copy(p)},
 frame(dt,eye){dt=min(dt,.05);clock+=dt;eager=max(0,eager-dt);time.value=clock;let x=0,y=.34;if(eye){va.copy(eye).sub(root.position);const a=atan2(va.x,va.z)-root.rotation.y;x=clamp(atan2(sin(a),cos(a)),-1.0,1.0);y=clamp(atan2(height*.90-va.y,hypot(va.x,va.z)),-.36,.50)}
  lookX.go(x,dt);lookY.go(y,dt);pose(dt)}}
return api}
