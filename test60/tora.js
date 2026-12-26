// Tora, who minds the capsule machine. Model: the owner's own (made with Meshy); lighter mesh, bones, weights and movement made for this game.
// Tough, short of patience, good at heart. Arms and legs are reckoned back from where hands and feet have to be, so that he can lean on his machine, fold his arms and strike it.
// How he stands: 'cross' arms folded, 'lean' one hand on the machine, 'belt' thumb in the belt. What he does in between: 'nod', 'neck', 'knuckle', 'toss', 'hit', 'thumb', 'shrug', 'point', 'scratch'.
window.makeTora=function({T,data=window.TORA,scene,height=1.90,wrap,unpack=window.unpackDeflate}){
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
const lit={value:new V(-.5,.7,.5)},tA={value:new V(1,1,1)},tB={value:new V(1,1,1)},time={value:0},wind={value:1},screen={value:new T.Vector2(1,1)},lids={value:new T.Vector2()},open={value:0},grin={value:0},glad={value:0},lamp={value:new V()},lampAt={value:new V()}
const SWAY=`{float s=aux.x*wind;transformed+=s*vec3(sin(time*1.35+position.y*6.+position.x*8.)*.0085+sin(time*.55+position.z*5.)*.006,0.,cos(time*1.10+position.y*5.+position.x*5.)*.0075);}`
const BONES='mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;'

const LOOK=`varying vec3 vN,vW,vR,vC,vE;varying vec2 vA;uniform vec3 lit,tA,tB,lamp,lampAt;uniform vec2 lids;uniform float time,open,grin,glad;
// lids and mouth are drawn where they are on the model at rest. His head is a little to one side, so each eye has its own slope; the lock of hair before one eye stays before it
vec3 lid(vec3 c,vec2 o,float s,float a,vec2 R,float k,vec3 skin){vec2 d=vec2(s*(vR.x-o.x),vR.y-o.y),e=vec2(d.x*cos(a)+d.y*sin(a),d.y*cos(a)-d.x*sin(a))/R;
 float r=length(vec2(e.x/1.16,(e.y-.18)/1.62));if(r>1.||k<.01)return c;float q=sqrt(max(0.,1.-min(1.,e.x*e.x))),shut=mix(-.80*q+.10,.62*q-.38,glad),line=mix(1.30,shut,k),in_=smoothstep(1.,.86,r);
 c=mix(c,skin*(1.-.06*smoothstep(line+.55,line,e.y)),in_*smoothstep(line-.10,line+.04,e.y)*smoothstep(0.,.10,k));float w=.16+.11*max(0.,e.x+.2);
 return mix(c,vec3(.150,.085,.095),in_*smoothstep(w+.17,w,abs(e.y-line))*smoothstep(1.10,1.0,abs(e.x))*smoothstep(.02,.22,k));}
vec3 face(vec3 c){if(vR.z<.095||vR.y<.672||vR.y>.79||abs(vR.x)>.078||vA.y>.5)return c;
 c=lid(c,vec2(.0302,.7612),1.,.300,vec2(.0212,.0098),lids.x,mix(vec3(.985,.862,.795),vec3(.845,.735,.765),smoothstep(.028,.050,vR.x)));
 c=lid(c,vec2(-.0486,.7538),-1.,.125,vec2(.0200,.0090),lids.y,vec3(.988,.852,.780));
 float x=vR.x+.0035,t=.6990+.125*vR.x+4.2*x*x,hw=mix(.0160,.0225,grin),u=(vR.x+.0030)/hw,dr=(open*.0128+grin*.0066)*pow(max(0.,1.-u*u),.62);
 if(dr>.0005&&abs(u)<1.){float a=(t-vR.y)/.0008,b=(vR.y-t+dr)/.0008,m=clamp(a+.5,0.,1.)*clamp(b+.5,0.,1.),y=(t-vR.y)/dr,g=smoothstep(.25,.7,grin)*(1.-smoothstep(.45,.9,open));
  vec3 in_=mix(vec3(.27,.065,.075),vec3(.80,.37,.35),smoothstep(.56,.74,y+.22*u*u)),tooth=vec3(1.10,1.0,.915)*(1.-.055*smoothstep(.36,.5,abs(fract(vR.x/.0056)-.5)))*(1.-.15*smoothstep(.09,.0,abs(y-.56))*g);
  in_=mix(in_,tooth*(1.-.22*u*u),max(g,smoothstep(.40,.32,y)*smoothstep(.002,.006,dr)));float e=min(a,b);c=mix(c,vec3(.33,.13,.13),clamp(1.6-max(0.,-e)*.8,0.,1.)*step(-2.,e)*(1.-m));c=mix(c,in_,m);}
 {vec2 b=vec2(abs(vR.x+.006)-.040,vR.y-.729)/vec2(.017,.011);c*=1.-glad*.55*exp(-dot(b,b)*1.5)*vec3(0.,.15,.13);}
 return c;}
vec3 look(vec3 c){c=face(c);vec3 V=normalize(vC-vW),n=normalize(vN);float sg=gl_FrontFacing?1.:-1.;n*=sg;
 float red=step(c.g*1.55,c.r)*step(c.b*1.25,c.r)*(1.-vA.y);if(sg<0.&&red>.5&&vR.y<.30)c=vec3(.122,.122,.161); // the lining is only seen from within
 float L=dot(c,vec3(.30,.59,.11)),hair=vA.y,rb=c.r-c.b,skin=(1.-hair)*smoothstep(.030,.075,rb)*smoothstep(.62,.70,L)*(1.-smoothstep(.27,.32,rb)),gold=(1.-hair)*(1.-skin)*smoothstep(.20,.29,rb)*smoothstep(.42,.55,L),
  dark=(1.-hair)*smoothstep(.235,.165,L)*smoothstep(.045,.015,rb),leather=(1.-hair)*(1.-dark)*(1.-skin)*smoothstep(.02,.06,rb)*smoothstep(.36,.26,L)*(1.-red),pale=(1.-hair)*(1.-skin)*(1.-gold)*smoothstep(.45,.62,L)*smoothstep(.09,.05,abs(rb)),
  steel=pale*max(step(vR.y,.185),step(.27,abs(vR.x))),linen=pale*(1.-steel);
 float d=dot(n,lit),t=d*.5+.5,a=smoothstep(mix(.46,.40,skin),mix(.60,.62,skin),t),nv=max(0.,dot(n,V)),deep=smoothstep(.10,.42,t);
 vec3 sh=c*vec3(.68,.58,.72);sh=mix(sh,c*vec3(.60,.47,.60),hair);sh=mix(sh,c*vec3(.93,.80,.83),skin);sh=mix(sh,c*vec3(.80,.775,.88),linen);sh=mix(sh,c*vec3(.78,.76,.98),dark);sh*=mix(mix(.80,.95,skin),1.,deep);
 vec3 hi=c*vec3(1.05,1.03,1.01);hi=mix(hi,c*vec3(1.02,1.0,.99),skin);hi=mix(hi,c*vec3(1.16,1.18,1.24)+vec3(.012,.013,.022),dark);
 vec3 o=mix(sh,hi,a);o=mix(o,c*vec3(1.03,.84,.78),skin*4.*a*(1.-a)*.24);
 vec3 hv=normalize(lit+V);float nh=max(0.,dot(n,hv));
 // two bands of light on the hair, one behind the other
 if(hair>.01){vec3 k=normalize(vR-vec3(0.,.785,.055)),e=normalize(vE);float up=smoothstep(.76,.84,vR.y),y=k.y+.16*(n.y-k.y)-.25*e.y,ring=smoothstep(.13,.03,abs(y-.52))+.45*smoothstep(.09,.02,abs(y-.18));o+=hair*mix(.35,1.,up)*ring*smoothstep(.10,.45,nv)*(.30+.70*a)*(c*.34+vec3(.10,.040,.036));o+=hair*c*pow(nh,22.)*.35*a;}
 // cloth of the coat: heavy and black, it shows by its edge and by the sheen of the folds
 o+=dark*(vec3(.105,.115,.185)*pow(1.-nv,2.6)*(.35+.65*smoothstep(-.3,.6,n.y+d*.5))+vec3(.050,.054,.082)*pow(nh,7.)*(.25+.75*a));
 o+=leather*(c*.8+.05)*(pow(nh,18.)*.62+pow(nh,5.)*.14)*(.25+.75*a);
 {vec3 r=reflect(-V,n);float s=smoothstep(.05,.55,r.y)*(1.-smoothstep(.80,.98,r.y)*.5);o+=gold*(vec3(.50,.40,.22)*pow(nh,24.)*(.25+.75*a)+c*(.20*s-.06));o+=steel*(vec3(.42)*pow(nh,20.)+c*(.22*s-.16));}
 float fr=1.-nv,sunny=smoothstep(.40,.80,.5+.5*dot(n,normalize(lit+vec3(0.,.6,0.))));o+=(c*.55+.05)*smoothstep(.56,.74,fr)*sunny*(.22+.42*a)*(1.-skin*.5)*(1.-dark*.6);
 o*=mix(tA,tB,a);
 // the lamps of the machine beside him
 {vec3 q=lampAt-vW;float l=length(q),w=max(0.,dot(n,q/l)*.7+.3);o+=(c+.05*dark+.03)*lamp*w*w/(1.+l*l*1.8);}
 return o;}`
const verts=sh=>{Object.assign(sh.uniforms,{lit,tA,tB,time,wind,screen,lids,open,grin,glad,lamp,lampAt})
 sh.vertexShader='attribute vec4 aux;varying vec3 vN,vW,vR,vC,vE;varying vec2 vA;uniform float time,wind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR=position;vA=aux.xy;'+SWAY).replace('#include <skinning_vertex>','#include <skinning_vertex>\n '+BONES+'mat3 M=mat3(modelMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix);vN=M*normal;vW=(modelMatrix*vec4(transformed,1.)).xyz;vC=(modelMatrix*vec4(-(modelViewMatrix[3].xyz*mat3(modelViewMatrix))/dot(modelViewMatrix[0].xyz,modelViewMatrix[0].xyz),1.)).xyz;vE=(vC-vW)*M;')}
const skin=new T.MeshBasicMaterial({map,skinning:true,side:T.DoubleSide});skin.onBeforeCompile=sh=>{verts(sh);sh.fragmentShader=LOOK+'\n'+sh.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.rgb=look(diffuseColor.rgb);\n#include <alphatest_fragment>')};skin.customProgramCacheKey=()=>'tora'
if(wrap){const own=skin.onBeforeCompile;wrap(skin);const more=skin.onBeforeCompile;skin.onBeforeCompile=sh=>{own(sh);more(sh)};skin.customProgramCacheKey=()=>'tora-v'}
/* ---- bones: at rest none is turned ---- */
const at=data.at.map(j=>new V(...j)),B={},bones=data.names.map((k,i)=>{const b=new T.Bone(),p=data.par[i];b.name=k;b.position.copy(at[i]);if(p>=0)b.position.sub(at[p]);b.i=i;b.up_=p;b.w=new Q();b.p=new V();b.off=b.position.clone();b.at0=at[i];B[k]=b;return b});bones.forEach(b=>{if(b.up_>=0)bones[b.up_].add(b)})
const body=new T.SkinnedMesh(g,skin);body.frustumCulled=false;body.add(bones[0]);body.updateMatrixWorld(true);body.bind(new T.Skeleton(bones))
// the drawn line round him
const inkOf=map=>{const m=new T.MeshBasicMaterial({map,skinning:true,side:T.BackSide});m.customProgramCacheKey=()=>'tora-ink';m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{time,wind,screen})
 sh.vertexShader='attribute vec4 aux;uniform float time,wind;uniform vec2 screen;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+SWAY).replace('#include <project_vertex>','#include <project_vertex>\n {'+BONES+'vec3 k=normalize(mat3(modelViewMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix)*normal);float far=max(.2,-mvPosition.z),px=2.*far/(projectionMatrix[1][1]*screen.y),w=min(1.05*px,.0036+.0006*far)*(1.-.45*aux.y);mvPosition.xyz+=k*w;mvPosition.z-=.0016;gl_Position=projectionMatrix*mvPosition;}')
 sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','{vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.30,.59,.11)),skin=smoothstep(.05,.10,c.r-c.b)*smoothstep(.70,.80,L);diffuseColor.rgb=mix(c*c*vec3(.50,.40,.44)+vec3(.035,.018,.024),vec3(.56,.27,.24),skin);}\n#include <alphatest_fragment>')};return m}
const ink=new T.SkinnedMesh(g,inkOf(map));ink.bind(body.skeleton,body.bindMatrix);ink.frustumCulled=false;ink.name='ink'
const FOOT=.9519,root=new T.Group(),size=height/(FOOT+.9509);body.add(ink);root.add(body);body.scale.setScalar(size);body.position.y=FOOT*size;scene.add(root)
/* ---- posing. Everything in the measure of the model: feet at -0.952, top of the hair at 0.951; +x is his left, +z before him ---- */
const eu=new T.Euler(),qi=new Q(),qa=new Q(),qb=new Q(),m4=new T.Matrix4(),X_=new V(),Y_=new V(),Z_=new V(),a1=new V(),a2=new V(),a3=new V(),a4=new V(),va=new V(),ONE=new Q()
const place=b=>{const p=bones[b.up_];if(p)b.p.copy(b.off).applyQuaternion(p.w).add(p.p);else b.p.copy(b.off)}
const turn=(b,x,y,z)=>{const p=bones[b.up_];b.w.setFromEuler(eu.set(x,y,z,'YXZ'));if(p)b.w.premultiply(p.w);place(b)}
const flush=()=>{for(const b of bones){const p=bones[b.up_];if(p)b.quaternion.copy(qi.copy(p.w).invert()).multiply(b.w);else b.quaternion.copy(b.w);if(b===B.hips||b===B.root||b===B.chest)b.position.copy(p?a4.copy(b.p).sub(p.p).applyQuaternion(qi.copy(p.w).invert()):b.p)}}
const spring=(k,c,x=0)=>({x,v:0,go(to,dt){this.v+=((to-this.x)*k-this.v*c)*dt;this.x+=this.v*dt;return this.x}})
const aim=(q,d,n)=>{X_.copy(d).normalize();Z_.copy(n).addScaledVector(X_,-n.dot(X_)).normalize();Y_.crossVectors(Z_,X_);return q.setFromRotationMatrix(m4.makeBasis(X_,Y_,Z_))}
const limb=(u,l,e)=>{const A=B[u],C=B[l],D=B[e],d1=new V().subVectors(C.at0,A.at0),d2=new V().subVectors(D.at0,C.at0),n=new V().crossVectors(d1,d2).normalize(),r1=aim(new Q(),d1,n).invert(),r2=aim(new Q(),d2,n).invert();return {A,C,D,a:d1.length(),b:d2.length(),r1,r2}}
const armR=limb('uaR','laR','hdR'),armL=limb('uaL','laL','hdL'),legR=limb('thR','shR','ftR'),legL=limb('thL','shL','ftL')
const dirn=new V(),side=new V(),el=new V(),up1=new V(),lo1=new V(),nr1=new V()
function reach(L,to,pole){place(L.A);dirn.subVectors(to,L.A.p);const far=dirn.length(),l=clamp(far,abs(L.a-L.b)+.02,L.a+L.b-.002);dirn.divideScalar(far||1);side.copy(pole).addScaledVector(dirn,-pole.dot(dirn)).normalize();const c=clamp((L.a*L.a+l*l-L.b*L.b)/(2*L.a*l),-1,1),s=sqrt(1-c*c)
 up1.copy(dirn).multiplyScalar(c).addScaledVector(side,s);el.copy(L.A.p).addScaledVector(up1,L.a);lo1.copy(L.A.p).addScaledVector(dirn,l).sub(el).normalize();nr1.crossVectors(up1,lo1);if(nr1.lengthSq()<1e-6)nr1.crossVectors(dirn,side).negate();nr1.normalize()
 L.A.w.copy(aim(qa,up1,nr1)).multiply(L.r1);place(L.C);L.C.w.copy(aim(qa,lo1,nr1)).multiply(L.r2);place(L.D)}
/* ---- hands: which way the fingers point and which way the palm looks, at rest ---- */
const D=(x,y,z)=>new V(x,y,z),HAND={};for(const [k,s] of [['L',1],['R',-1]]){const f=D(.206*s,-.956,.206).normalize(),t=D(-.043*s,.201,.978).normalize(),p=new V().crossVectors(f,t).multiplyScalar(s).normalize();HAND[k]={s,f,p,flex:new V().crossVectors(f,p).normalize(),rest:aim(new Q(),f,p).invert(),arm:s>0?armL:armR,hd:B['hd'+k],ix:B['ix'+k],iy:B['iy'+k],fi:B['fi'+k],fj:B['fj'+k],tm:B['tm'+k],out:new V().crossVectors(D(-.1*s,-.93,.28).normalize(),t).normalize(),hold:new T.Group()}}
for(const k in HAND){const h=HAND[k];h.hold.matrixAutoUpdate=false;body.add(h.hold)}
const by=(b,ax,a)=>{b.w.copy(bones[b.up_].w).multiply(qa.setFromAxisAngle(ax,a));place(b)}
// the arm to a wrist, the hand as asked; the lower arm takes half of the hand's turn about its own length
function handTo(k,w,q,pole,c){const h=HAND[k],b=h.hd;reach(h.arm,w,pole);b.w.copy(q);const C=h.arm.C;qi.copy(C.w).invert().multiply(b.w);a3.subVectors(b.at0,C.at0).normalize();const t=2*atan2(a3.dot(a4.set(qi.x,qi.y,qi.z)),qi.w),tt=atan2(sin(t),cos(t));C.w.multiply(qb.setFromAxisAngle(a3,tt*.5));place(b)
 by(h.ix,h.flex,c[0]);by(h.iy,h.flex,c[1]);by(h.fi,h.flex,c[2]);by(h.fj,h.flex,c[3]);h.tm.w.copy(b.w).multiply(qa.setFromAxisAngle(h.out,c[5])).multiply(qb.setFromAxisAngle(h.f,-c[4]*h.s));place(h.tm)
 a1.copy(h.f).multiplyScalar(.105).addScaledVector(h.p,.052).applyQuaternion(b.w).add(b.p);h.hold.matrix.makeRotationFromQuaternion(b.w).setPosition(a1)}
/* ---- how he stands ---- */
const LOOSE=[.12,.22,.24,.34,.10,0],FIST=[1.30,1.55,1.35,1.55,.75,.10],FLAT=[-.06,-.04,-.06,-.04,0,.10],POINT=[-.02,.02,1.30,1.50,.70,.1],THUMB=[1.30,1.55,1.35,1.55,-.15,1.28],CUP=[.46,.42,.50,.44,.35,.42],HOOK=[.55,.60,.62,.70,.0,.50]
const H=(k,w,f,p,c,pole)=>({w:D(...w),q:aim(new Q(),D(...f),D(...p)).multiply(HAND[k].rest),c,pole:D(...pole)}),OUTR=[-.60,-.50,-.62],OUTL=[.60,-.50,-.62]
const HANG={R:H('R',[-.318,.150,.085],[-.12,-.97,.22],[.95,-.10,.1],LOOSE,OUTR),L:H('L',[.318,.150,.085],[.12,-.97,.22],[-.95,-.10,.1],LOOSE,OUTL)}
const POSE={
 cross:{R:H('R',[-.012,.318,.240],[.93,.20,-.32],[-.12,-.35,-.93],[.35,.35,.40,.40,.1,.2],[-.72,-.62,.10]),L:H('L',[.030,.272,.262],[-.95,.22,-.22],[-.15,-.20,-.96],[.25,.35,.30,.40,.1,.1],[.72,-.66,.06]),hip:[-.022,-.006,0],roll:.045,lean:-.045,twist:.05,head:[-.02,0,-.05],feet:[[-.150,.0,-.20],[.165,.055,.34]]},
 lean:{R:H('R',[-.165,.182,.235],[.62,-.74,-.05],[.25,.10,-.96],HOOK,[-.80,-.30,-.40]),L:H('L',[.415,.208,.120],[.74,-.50,.46],[-.42,-.88,-.12],[.02,.12,.02,.12,.1,.35],[.40,-.55,-.72]),hip:[.040,-.010,0],roll:-.075,lean:-.02,twist:-.10,head:[0,0,.05],feet:[[-.115,.06,-.34],[.130,-.02,.16]]},
 belt:{R:H('R',[-.165,.182,.235],[.62,-.74,-.05],[.25,.10,-.96],HOOK,[-.80,-.30,-.40]),L:HANG.L,hip:[.026,-.006,0],roll:-.05,lean:-.03,twist:-.05,head:[0,0,.04],feet:[[-.140,.05,-.30],[.150,-.01,.22]]},
 talk:{R:H('R',[-.205,.245,.300],[.22,.10,.95],[.30,.93,-.05],[.10,.14,.14,.18,.0,.45],[-.60,-.75,-.25]),L:H('L',[.165,.182,.235],[-.62,-.74,-.05],[-.25,.10,-.96],HOOK,[.80,-.30,-.40]),hip:[.020,-.006,0],roll:-.04,lean:.02,twist:.06,head:[0,0,.03],feet:[[-.140,.05,-.30],[.150,-.01,.22]]}}
/* ---- what he does in between: each gives the two hands, and what the body adds ---- */
const S=(k,...a)=>H(k,...a),ACT={
 // a lift of the chin: that is his greeting
 nod:{T:1.05,at(t,o){const u=sin(clamp(t/.95,0,1)*PI);o.head[0]-=.24*ease(u*1.2);o.lean-=.03*u}},
 // the neck cracks to one side and to the other
 neck:{T:2.3,at(t,o){const a=ease(t/.45)*(1-ease((t-.85)/.4)),b=ease((t-1.05)/.4)*(1-ease((t-1.65)/.45));o.head[2]+=.42*a-.40*b;o.head[1]+=.10*a-.10*b;o.roll2=.05*a-.05*b;if(o.was<.42&&t>=.42||o.was<1.42&&t>=1.42)events.push({type:'crack'})}},
 // fist into the other hand
 knuckle:{T:2.6,R:S('R',[-.105,.335,.285],[.80,.05,.52],[.40,-.55,-.72],FIST,[-.75,-.60,-.10]),L:S('L',[.118,.325,.290],[-.70,.25,.66],[-.66,.10,-.74],[.60,.55,.62,.60,.5,.35],[.75,-.60,-.10]),at(t,o){const k=[.62,1.12,1.62].map(q=>exp(-abs(t-q)*14)).reduce((a,b)=>a+b);o.dR=[.030*k,0,-.008*k];o.dL=[-.016*k,0,-.004*k];o.lean+=.05;o.head[0]+=.07;for(const q of [.62,1.12,1.62])if(o.was<q&&t>=q)events.push({type:'crack'})}},
 // throws a capsule up and catches it
 toss:{T:1e9,R:S('R',[-.232,.232,.285],[.20,.24,.95],[.18,.96,-.20],CUP,[-.62,-.72,-.20]),at(t,o){const P_=1.55,u=(t%P_)/P_,air=u<.16?0:u<.78?4*((u-.16)/.62)*(1-(u-.16)/.62):0;o.air=air;o.dR=[0,(u<.10?-.05*sin(u/.10*PI):u<.24?.055*sin((u-.10)/.14*PI):u>.76?-.038*sin((u-.76)/.24*PI):0)*ease(t/.4),0];o.head[0]-=.10*air;o.spin=t;if(o.was%P_/P_<.78&&u>=.78&&t>.8)events.push({type:'catch'})}},
 // strikes the machine with the side of his fist
 hit:{T:1.35,L:S('L',[.415,.208,.120],[.70,-.35,.62],[-.40,-.10,-.90],FIST,[.50,-.40,-.70]),at(t,o){const up=ease(t/.34),dn=t<.40?0:min(1,(t-.40)/.105)**2.1,re=t>.505?exp(-(t-.505)*7)*sin((t-.505)*24):0;o.pL=[mix(mix(.415,.360,up),.420,dn),mix(mix(.208,.640,up),.232,dn)+.030*re,mix(mix(.120,.060,up),.150,dn)];o.fast=t>.38&&t<.9?70:t<.38?13:9;o.twist+=mix(-.10*up,.20,dn)*(1-ease((t-.85)/.5));o.roll2=mix(.10*up,-.13,dn)*(1-ease((t-.85)/.5));o.lean+=.05*dn*(1-ease((t-.85)/.5));o.dy=-.022*dn*(1-ease((t-.8)/.5));o.head[1]+=.34*(1-ease((t-1.0)/.35));o.squint=.35*dn;if(o.was<.500&&t>=.500)events.push({type:'hit'})}},
 // thumb up, and a wink
 thumb:{T:2.7,R:S('R',[-.262,.402,.262],[.55,.62,.56],[.80,-.15,-.58],THUMB,[-.55,-.80,-.20]),at(t,o){const k=exp(-max(0,t-.22)*5)*sin(max(0,t-.22)*17);o.dR=[0,.028*k,.040*ease(t/.25)-.02*k];o.lean+=.03;o.head[2]+=.09;o.head[1]-=.05;o.wink=t>.42&&t<1.35?1:0;o.grin=1}},
 // both palms up: nothing to be done
 shrug:{T:2.2,R:S('R',[-.330,.262,.225],[-.52,.18,.82],[.10,.98,-.10],[.05,.10,.12,.18,0,.40],[-.40,-.86,-.30]),L:S('L',[.330,.262,.225],[.52,.18,.82],[-.10,.98,-.10],[.05,.10,.12,.18,0,.40],[.40,-.86,-.30]),at(t,o){const k=ease(t/.3)*(1-ease((t-1.6)/.5));o.up=.20*k;o.head[2]-=.16*k;o.head[0]+=.03*k;o.head[1]+=.16*sin(max(0,t-.35)*7.5)*exp(-max(0,t-.35)*1.6);o.half=.42*k}},
 // hand behind his head
 scratch:{T:2.5,R:S('R',[-.150,.700,-.020],[.45,.30,-.84],[.62,.10,.45],[.35,.45,.40,.5,.1,.2],[-.96,.10,.10]),at(t,o){const k=ease(t/.4)*(1-ease((t-1.95)/.5));o.dR=[.012*sin(t*19)*k,.016*sin(t*19+1)*k,0];o.head[2]+=.13*k;o.head[0]+=.08*k;o.head[1]-=.16*k;o.half=.30*k;o.up=.05*k}},
 // here, put it in
 point:{T:2.2,R:S('R',[-.120,.330,.330],[.80,-.06,.60],[-.10,-.96,.05],POINT,[-.66,-.70,-.10]),L:S('L',[.165,.182,.235],[-.62,-.74,-.05],[-.25,.10,-.96],HOOK,[.80,-.30,-.40]),at(t,o){const k=exp(-abs(t-.42)*9);o.dR=[.03*k,-.008*k,.02*k];o.head[1]+=.22*ease(t/.3)*(1-ease((t-1.5)/.5));o.twist+=.10*ease(t/.35)*(1-ease((t-1.6)/.5))}}}
let base='cross',doing='',t=0,clock=random()*20,blinkAt=1.4,blink=0,talkT=0,beat=0,mouthTo=0,mood='calm',next=5+5*random(),free=true,was=0,ball=null
const events=[],now={R:{w:POSE.cross.R.w.clone(),q:POSE.cross.R.q.clone(),pole:POSE.cross.R.pole.clone(),c:[...LOOSE],v:D(0,0,0)},L:{w:POSE.cross.L.w.clone(),q:POSE.cross.L.q.clone(),pole:POSE.cross.L.pole.clone(),c:[...LOOSE],v:D(0,0,0)}}
const lookX=spring(46,13),lookY=spring(46,13),hipX=spring(30,10),hipZ=spring(30,10),roll=spring(30,10),lean=spring(44,12),twist=spring(40,11),dip=spring(120,17),h0=spring(60,14),h1=spring(60,14),h2=spring(44,12),rise=spring(60,14),sw=[0,1,2,3,4].map(()=>spring(30,4.4)),foot=[-.150,0,-.20,.165,.055,.34],grip=new V(),gq=new Q(),knee=D(0,0,1),last={ln:0,ty:0,x:0}
const o={}
function pose(dt){const st=POSE[base];o.was=t;if(doing){t+=dt;if(t>=ACT[doing].T){doing='';t=0;next=6+7*random()}}
 Object.assign(o,{head:[...st.head],lean:st.lean,twist:st.twist,roll:st.roll,roll2:0,dR:null,dL:null,pL:null,air:0,fast:0,dy:0,up:0,wink:0,half:0,squint:0,grin:0});const A=doing?ACT[doing]:null;if(A&&A.at)A.at(t,o)
 const br=sin(clock*1.65),slow=sin(clock*.47),s2=sin(clock*.29+1.3),x=lookX.x,y=lookY.x,talk=talkT>0?1:0
 const hx=hipX.go(st.hip[0]+.008*slow,dt),ro=roll.go(st.roll+.010*slow+o.roll2,dt),ln=lean.go(o.lean+(talk?.012*sin(clock*3.1):0),dt),ty=twist.go(o.twist+.018*s2,dt),dy=dip.go(st.hip[1]+o.dy,dt),up=rise.go(o.up,dt)
 B.root.w.identity();B.root.p.copy(B.root.off);turn(B.hips,ln*.10,ty*.22,ro*.75);B.hips.p.x+=hx;B.hips.p.y+=dy-.003*slow*slow;B.hips.p.z-=ln*.04
 turn(B.spine,ln*.40+.007*br,ty*.36+x*.05,-ro*.85);turn(B.chest,ln*.50-.010*br,ty*.42+x*.10,-ro*.55);B.chest.p.y+=.0028*br
 // chin up, eyes on whoever stands there
 const n0=h0.go(o.head[0]+(talk?.022*sin(clock*5.2)+.018*sin(clock*3.4+1.):0),dt),n1=h1.go(o.head[1]+(talk?.030*sin(clock*2.1):0),dt),n2=h2.go(o.head[2]+.014*slow,dt)
 turn(B.neck,-ln*.35+y*.28+n0*.35,-ty*.40+x*.28+n1*.3,n2*.4);turn(B.head,-ln*.42+y*.52+n0*.65,-ty*.52+x*.46+n1*.7,n2*.6)
 for(const k of ['R','L']){const h=now[k],to=A&&A[k]||st[k]||HANG[k],s=HAND[k].s;a1.copy(to.w);const add=k==='R'?o.dR:o.dL;if(k==='L'&&o.pL)a1.set(...o.pL);if(add){a1.x+=add[0];a1.y+=add[1];a1.z+=add[2]}
  const sp=o.fast&&k==='L'?o.fast:doing==='toss'&&k==='R'?16:8.2,e=1-exp(-dt*sp),far=h.w.distanceTo(a1);h.w.lerp(a1,e);h.q.slerp(to.q,1-exp(-dt*(sp*1.05)));h.pole.lerp(to.pole,e);for(let i=0;i<6;i++)h.c[i]+=(to.c[i]-h.c[i])*(1-exp(-dt*(o.fast&&k==='L'?30:9)))
  // on the way nothing goes through the chest
  grip.copy(h.w);if(abs(grip.x)<.23&&grip.y<.60&&grip.y>-.02){const m=.232-.10*max(0,abs(grip.x)-.13)/.10;if(grip.z<m&&!(k==='R'&&doing==='scratch'))grip.z+=(m-grip.z)*ease((.23-abs(grip.x))/.05)}
  if(far>.16)grip.z+=.05*min(1,(far-.16)*4)
  // what rests on the body moves with it; what rests on the machine stays
  const fixed=k==='L'&&(base==='lean'&&!(A&&A.L&&doing!=='hit')||doing==='hit');grip.y+=fixed?0:.0028*br;if(!fixed){a2.copy(grip).sub(B.chest.at0).applyQuaternion(B.chest.w).add(B.chest.p);grip.lerp(a2,.85);gq.copy(ONE).slerp(B.chest.w,.85).multiply(h.q)}else gq.copy(h.q)
  const lift=clamp((grip.y-.36)*.55,0,.30)+up+(fixed&&doing!=='hit'?.06:0);turn(B['cl'+k],0,0,s*lift);handTo(k,grip,gq,h.pole,h.c)}
 // feet stay where they are, the knees give
 st.feet.forEach((f,i)=>{for(let j=0;j<3;j++)foot[i*3+j]+=(f[j]-foot[i*3+j])*(1-exp(-dt*5))});[[legR,B.ftR,0],[legL,B.ftL,3]].forEach(([L,b,i])=>{a1.set(foot[i],b.at0.y,b.at0.z+foot[i+1]);knee.set(sin(foot[i+2])*.9,0,1);reach(L,a1,knee);b.w.setFromEuler(eu.set(0,foot[i+2],0));place(b)})
 // the coat hangs, follows and swings after
 const jx=(ln-last.ln)/max(dt,.004),jy=(ty-last.ty)/max(dt,.004),jz=(hx-last.x)/max(dt,.004);last.ln=ln;last.ty=ty;last.x=hx;const g1=.012*sin(clock*.9),g2=.012*sin(clock*1.13+2.),W=[clamp(-jx*.10,-.3,.3),clamp(jz*.5+jy*.12,-.3,.3)]
 const f0=sw[0].go(W[0]*.6+W[1]*.4,dt),f1=sw[1].go(W[0]*.6-W[1]*.4,dt),f2=sw[2].go(W[1],dt),f3=sw[3].go(-W[1],dt),f4=sw[4].go(-W[0],dt),hang=-ln*.35
 turn(B.cFL,hang-f0-.02+g1,0,.03+f2*.4);turn(B.dFL,-f0*.8+g2,0,.02+f2*.3);turn(B.cFR,hang-f1-.02+g2,0,-.03+f3*-.4);turn(B.dFR,-f1*.8-g1,0,-.02-f3*.3);turn(B.cSL,hang+g2*.5,0,f2+g1);turn(B.dSL,g1,0,f2*.7+g2);turn(B.cSR,hang+g1*.5,0,-f3-g2);turn(B.dSR,g2,0,-f3*.7-g1);turn(B.cB,hang+f4+g2,0,0);turn(B.dB,f4*.8+g1,0,0)
 flush()
 /* the capsule he throws */
 if(ball){const on=doing==='toss'&&t>.25;ball.visible=on;if(on){const h=HAND.R.hold.matrix.elements;ball.position.set(h[12],h[13]+o.air*.36,h[14]);ball.rotation.set(t*3.1,t*1.7,o.air>0?t*6:0)}}
 /* face */
 blinkAt-=dt;if(blinkAt<0){blink=.001;blinkAt=2.4+3.4*random()}let e=0;if(blink>0){blink+=dt;e=blink<.05?blink/.05:blink<.11?1:max(0,1-(blink-.11)/.08);if(blink>.19)blink=0}
 const half=max(o.half,o.squint,mood==='bored'?.42:0),joy=mood==='joy'?1:0,k=1-exp(-dt*44),kk=1-exp(-dt*7);lids.value.x+=(max(e,half,o.wink,joy)-lids.value.x)*k;lids.value.y+=(max(e,half,joy)-lids.value.y)*k;glad.value+=((joy||o.wink?1:0)-glad.value)*kk
 if(talkT>0){talkT-=dt;beat-=dt;if(beat<=0){beat=.07+.05*random();mouthTo=random()<.24?.10:.32+.62*random()}}else mouthTo=joy?.35:0;open.value+=(mouthTo-open.value)*(1-exp(-dt*22));grin.value+=(((o.grin||joy||mood==='grin')&&talkT<=0?1:0)-grin.value)*(1-exp(-dt*9))
 // left to himself he does this and that
 if(free&&!doing&&(next-=dt)<0){const L=base==='cross'?['neck','neck','knuckle']:['neck'];start(L[random()*L.length|0])}}
function start(k){if(!ACT[k]&&k)return;doing=k||'';t=0;o.was=0}
const api={root,body,ink,bones:B,maps:[map],ready:Promise.all(waits),height,wind,size,events,hand:HAND,
 tone(a,b,d){tA.value.copy(a);tB.value.copy(b);lit.value.copy(d)},glass(w,h){screen.value.set(w,h)},lamp(p,c){lampAt.value.copy(p);lamp.value.copy(c)},
 stand(k){if(POSE[k])base=k},get stands(){return base},do:start,get doing(){return doing},get since(){return t},set free(v){free=v;next=3+4*random()},
 ball(m){if(ball)body.remove(ball);ball=m;if(m){m.scale.multiplyScalar(1/size);m.visible=false;body.add(m)}},
 greet(){start('nod')},speak(ch){talkT=/[\s.,!?…]/.test(ch)?max(talkT,.05):.19},hush(){talkT=0},
 mood(k){mood=k},get feels(){return mood},eye(v){B.head.updateWorldMatrix(true,false);return v.set(0,.100,.10).applyMatrix4(B.head.matrixWorld)},
 // eye: what he looks at (world); straight on when it is null
 frame(dt,eye){dt=min(dt,.05);clock+=dt;time.value=clock;let x=0,y=.04;if(eye){va.copy(eye).sub(root.position);const a=atan2(va.x,va.z)-root.rotation.y;x=clamp(atan2(sin(a),cos(a)),-.86,.86);y=clamp(atan2(height*.90-va.y,hypot(va.x,va.z)),-.36,.50)}
  lookX.go(x,dt);lookY.go(y,dt);pose(dt)}}
return api}
