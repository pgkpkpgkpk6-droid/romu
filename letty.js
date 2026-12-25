// Letty of the post office. Model: the owner's own (made with Meshy); lighter mesh, bones, weights, face and movement made for this game.
// She breathes, blinks, looks at whoever stands before her, bows, and her mouth moves with the words of the talk window.
window.makeLetty=function({T,data=window.LETTY,scene,height=1.80,wrap,unpack=window.unpackDeflate}){
const {sin,cos,min,max,abs,PI,atan2,exp,random}=Math,V=T.Vector3,Q=T.Quaternion,clamp=(v,a,b)=>max(a,min(b,v)),ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
/* ---- unpack ---- */
const n=data.n,P={};{let size=0;for(const [,c,w] of data.planes)size+=c*w;const b=unpack(Uint8Array.from(atob(data.bin),c=>c.charCodeAt(0)),size);let at=0;for(const [k,c,w] of data.planes){const a=P[k]=new Uint16Array(c);for(let i=0;i<c;i++)a[i]=w===1?b[at+i]:b[at+i]|b[at+c+i]<<8;at+=c*w}data.bin=null}
const un=v=>v&1?-(v+1>>1):v>>1,g=new T.BufferGeometry()
{const pos=new Float32Array(n*3),nr=new Int8Array(n*4),uv=new Uint16Array(n*2),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),aux=new Uint8Array(n*4),k=data.rg/16383
 for(let d=0;d<3;d++){let v=0;const a=P['p'+d];for(let i=0;i<n;i++){v=(v+un(a[i]))<<16>>16;pos[i*3+d]=data.lo[d]+v*k}}
 let u=0,w=0;for(let i=0;i<n;i++){u+=un(P.n0[i]);w+=un(P.n1[i]);let x=u/127,y=w/127,z=1-abs(x)-abs(y);if(z<0){const q=x;x=(1-abs(y))*(x>=0?1:-1);y=(1-abs(q))*(y>=0?1:-1)}const l=Math.hypot(x,y,z)||1;nr[i*4]=x/l*127;nr[i*4+1]=y/l*127;nr[i*4+2]=z/l*127}
 for(let d=0;d<2;d++){let v=0;const a=P['u'+d];for(let i=0;i<n;i++){v=(v+un(a[i]))<<16>>16;uv[i*2+d]=v*65535/4095}}
 for(let i=0;i<n;i++){let s=0;for(let d=0;d<4;d++){si[i*4+d]=P['s'+d][i];if(d){sw[i*4+d]=P['w'+(d-1)][i];s+=sw[i*4+d]}}sw[i*4]=255-s;aux[i*4]=P.f[i];aux[i*4+1]=P.h[i]*255}
 const ix=new Uint16Array(data.tri*3);let hi=0;for(let i=0;i<ix.length;i++){ix[i]=hi-P.i[i];if(ix[i]===hi)hi++}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nr,4,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setAttribute('aux',new T.BufferAttribute(aux,4,true));g.setIndex(new T.BufferAttribute(ix,1));g.addGroup(0,data.body,0);g.addGroup(data.body,ix.length-data.body,1)}
// decoded before it is handed to the graphics chip, so that nothing stutters; a phone short of memory gets a smaller one
const waits=[],pic=src=>{const t=new T.Texture(),im=new Image();t.flipY=false;t.anisotropy=4;waits.push(new Promise(d=>{const put=()=>{let o=im;if(window.realmLight&&im.width>1024){o=document.createElement('canvas');o.width=1024;o.height=Math.round(im.height*1024/im.width);const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,o.width,o.height)}t.image=o;t.needsUpdate=true;d()};im.onload=()=>im.decode?im.decode().then(put,put):put();im.onerror=()=>d()}));im.src=src;return t}
const maps=[pic(data.skin),pic(data.face),pic(data.sheet)];data.skin=data.face=data.sheet=null
/* ---- her look ---- */
const lit={value:new V(-.5,.7,.5)},tA={value:new V(1,1,1)},tB={value:new V(1,1,1)},time={value:0},wind={value:1},screen={value:new T.Vector2(1,1)},eyes={value:new T.Vector4()},mouth={value:new T.Vector4()},on={value:new T.Vector2()},brow={value:0},glad={value:0}
const SWAY=`{float s=aux.x*wind;transformed+=s*vec3(sin(time*1.35+position.y*6.+position.x*8.)*.0085+sin(time*.55+position.z*5.)*.006,0.,cos(time*1.10+position.y*5.+position.x*5.)*.0075);}`
const BONES='mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;'
const LOOK=`varying vec3 vN,vW,vR,vC,vE;varying vec2 vA;uniform vec3 lit,tA,tB;uniform float time;
float comb(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(fract(sin(i*127.1)*43758.547),fract(sin((i+1.)*127.1)*43758.547),f);}
vec3 look(vec3 c,float bare){
 float L=dot(c,vec3(.30,.59,.11)),hair=vA.y*(1.-bare),rb=c.r-c.b;vec3 V=normalize(vC-vW),n=normalize(vN)*(gl_FrontFacing?1.:-1.);
 float skin=max(bare,(1.-hair)*smoothstep(.06,.11,rb)*smoothstep(.72,.82,L)*step(c.b,c.g)*step(vR.y,.72)*step(.03,vR.z)*max(step(.60,vR.y),step(abs(vR.x),.12)*step(vR.y,.18)*step(.07,vR.y))),red=smoothstep(.22,.40,c.r-max(c.g,c.b))*(1.-skin)*(1.-hair),gold=(1.-skin)*(1.-hair)*smoothstep(.14,.26,rb)*smoothstep(.45,.62,L)*smoothstep(.02,.10,c.g-c.b),white=(1.-skin)*(1.-hair)*smoothstep(.70,.86,L)*(1.-gold);
 float d=dot(n,lit),t=d*.5+.5,a=smoothstep(mix(.46,.40,skin),mix(.60,.62,skin),t),nv=max(0.,dot(n,V)),deep=smoothstep(.10,.42,t);
 vec3 sh=c*vec3(.70,.60,.74);sh=mix(sh,c*vec3(.66,.52,.62),hair);sh=mix(sh,c*vec3(.98,.865,.872),skin);sh=mix(sh,c*vec3(.845,.805,.900),white);sh=mix(sh,c*vec3(.66,.42,.55),red);sh*=mix(mix(.84,.97,skin),1.,deep);
 vec3 hi=c*vec3(1.05,1.03,1.01);hi=mix(hi,c*vec3(1.08,1.05,1.02),hair);hi=mix(hi,c*vec3(1.015,1.0,.995),max(skin,white));
 vec3 o=mix(sh,hi,a);o=mix(o,c*vec3(1.03,.84,.79),skin*(1.-bare*.5)*4.*a*(1.-a)*.22);
 // hair: strands and a band of light that follows the eye
 if(hair>.01){vec3 q=vR-vec3(0.,.800,-.015);float an=atan(q.x,q.z),A1=comb(an*13.+q.y*4.),A2=comb(an*37.+q.y*9.+5.);vec3 k=normalize(q),e=normalize(vE);float up=smoothstep(.62,.70,vR.y),y=k.y+.10*(n.y-k.y)-.25*e.y-(A1-.5)*.15-(A2-.5)*.08,ring=smoothstep(.085,.030,abs(y-.47))*(.5+.5*A2)+.28*smoothstep(.05,.015,abs(y-.27))*A1;
  o*=.94+.12*A2;o+=hair*up*ring*smoothstep(.10,.45,nv)*(.35+.65*a)*(c*.24+vec3(.200,.130,.095));
  // the long hair below: soft light along its back
  float s=pow(max(0.,1.-abs(dot(n,normalize(lit+V))-.86)*3.2),3.);o+=hair*(1.-up)*s*(.25+.75*a)*(c*.18+vec3(.055,.030,.020));}
 {vec3 hv=normalize(lit+V);float nh=max(0.,dot(n,hv));o+=red*(c*.55+.03)*pow(nh,14.)*(.2+.8*a)*.45;o+=gold*(vec3(.42,.34,.18)*pow(nh,22.)*(.2+.8*a)+c*.10*smoothstep(.3,.9,n.y));}
 // the rim: thin and bright towards the sky
 float fr=1.-nv,sunny=smoothstep(.40,.80,.5+.5*dot(n,normalize(lit+vec3(0.,.6,0.))));o+=(c*.55+.05)*smoothstep(.56,.74,fr)*sunny*(.22+.42*a)*(1.-bare*.9);
 return o*mix(tA,tB,a);}`
const verts=sh=>{Object.assign(sh.uniforms,{lit,tA,tB,time,wind,screen})
 sh.vertexShader='attribute vec4 aux;varying vec3 vN,vW,vR,vC,vE;varying vec2 vA;uniform float time,wind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR=position;vA=aux.xy;'+SWAY).replace('#include <skinning_vertex>','#include <skinning_vertex>\n '+BONES+'mat3 M=mat3(modelMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix);vN=M*normal;vW=(modelMatrix*vec4(transformed,1.)).xyz;vC=(modelMatrix*vec4(-(modelViewMatrix[3].xyz*mat3(modelViewMatrix))/dot(modelViewMatrix[0].xyz,modelViewMatrix[0].xyz),1.)).xyz;vE=(vC-vW)*M;')}
const mat=(map,key)=>{const m=new T.MeshBasicMaterial({map,skinning:true,side:T.DoubleSide});m.onBeforeCompile=sh=>{verts(sh);sh.fragmentShader=LOOK+'\n'+sh.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.rgb=look(diffuseColor.rgb,0.);\n#include <alphatest_fragment>')};return m}
const skin=mat(maps[0]),face=mat(maps[1]),box=a=>'vec4('+a.map(v=>v.toFixed(5)).join(',')+')'
// the painted face: lids, brows and mouth are exchanged in place
face.onBeforeCompile=sh=>{verts(sh);Object.assign(sh.uniforms,{sheet:{value:maps[2]},eyes,mouth,on,brow,glad})
 sh.fragmentShader=LOOK+`\nuniform sampler2D sheet;uniform vec4 eyes,mouth;uniform vec2 on;uniform float brow,glad;\n`+sh.fragmentShader.replace('#include <map_fragment>',`
 {vec2 q=vUv;float b=smoothstep(.055,.085,q.y)*smoothstep(.170,.140,q.y)*brow;q.y+=b;vec4 k=texture2D(map,q);vec4 E=${box(data.eyes)},M=${box(data.mouth)};
  vec2 e=(vUv-E.xy)/E.zw,m=(vUv-M.xy)/M.zw;vec3 ec=texture2D(sheet,eyes.xy+e*eyes.zw).rgb,mc=texture2D(sheet,mouth.xy+m*mouth.zw).rgb;
  vec2 ie=smoothstep(vec2(0.),vec2(.012,.05),e)*smoothstep(vec2(1.),vec2(.988,.95),e),im=smoothstep(vec2(0.),vec2(.07),m)*smoothstep(vec2(1.),vec2(.93),m);
  k.rgb=mix(k.rgb,ec,ie.x*ie.y*on.x);k.rgb=mix(k.rgb,mc,im.x*im.y*on.y);
  // a little warmth in the cheeks when she is glad
  {vec2 c=(vec2(abs(vUv.x-.498),vUv.y)-vec2(.285,.468))/vec2(.115,.075);k.rgb*=1.-glad*exp(-dot(c,c)*1.4)*vec3(0.,.16,.13);}
  diffuseColor*=k;}`).replace('#include <alphatest_fragment>',`{float br=smoothstep(.30,.42,diffuseColor.r-diffuseColor.b)*smoothstep(.80,.62,dot(diffuseColor.rgb,vec3(.3,.59,.11)));diffuseColor.rgb=look(diffuseColor.rgb,1.-br);}\n#include <alphatest_fragment>`)}
skin.customProgramCacheKey=()=>'letty-body';face.customProgramCacheKey=()=>'letty-face'
if(wrap)for(const [m,key] of [[skin,'letty-body-v'],[face,'letty-face-v']]){const own=m.onBeforeCompile;wrap(m);const more=m.onBeforeCompile;m.onBeforeCompile=sh=>{own(sh);more(sh)};m.customProgramCacheKey=()=>key}
/* ---- bones: at rest none is turned, so a bone's world turn is the turn of the flesh around it ---- */
const at=data.at.map(j=>new V(...j)),B={},bones=data.names.map((k,i)=>{const b=new T.Bone(),p=data.par[i];b.name=k;b.position.copy(at[i]);if(p>=0)b.position.sub(at[p]);b.i=i;b.up_=p;b.w=new Q();b.p=new V();b.off=b.position.clone();B[k]=b;return b});bones.forEach(b=>{if(b.up_>=0)bones[b.up_].add(b)})
const body=new T.SkinnedMesh(g,[skin,face]);body.frustumCulled=false;body.add(bones[0]);body.updateMatrixWorld(true);body.bind(new T.Skeleton(bones))
// the drawn line round her
const inkOf=map=>{const m=new T.MeshBasicMaterial({map,skinning:true,side:T.BackSide});m.customProgramCacheKey=()=>'letty-ink';m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{time,wind,screen})
 sh.vertexShader='attribute vec4 aux;uniform float time,wind;uniform vec2 screen;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+SWAY).replace('#include <project_vertex>','#include <project_vertex>\n {'+BONES+'vec3 k=normalize(mat3(modelViewMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix)*normal);float far=max(.2,-mvPosition.z),px=2.*far/(projectionMatrix[1][1]*screen.y),w=min(1.05*px,.0036+.0006*far)*(1.-.45*aux.y);mvPosition.xyz+=k*w;mvPosition.z-=.0016;gl_Position=projectionMatrix*mvPosition;}')
 sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','{vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.30,.59,.11)),skin=smoothstep(.05,.10,c.r-c.b)*smoothstep(.70,.80,L);diffuseColor.rgb=mix(c*c*vec3(.50,.40,.44)+vec3(.035,.018,.024),vec3(.56,.27,.24),skin);}\n#include <alphatest_fragment>')};return m}
const ink=new T.SkinnedMesh(g,[inkOf(maps[0]),inkOf(maps[1])]);ink.bind(body.skeleton,body.bindMatrix);ink.frustumCulled=false;ink.name='ink'
const root=new T.Group(),size=height/2;body.add(ink);root.add(body);body.scale.setScalar(size);body.position.y=size;scene.add(root)
/* ---- posing ---- */
const eu=new T.Euler(),qa=new Q(),qi=new Q(),va=new V()
const place=b=>{const p=bones[b.up_];if(p)b.p.copy(b.off).applyQuaternion(p.w).add(p.p);else b.p.copy(b.off)}
const turn=(b,x,y,z)=>{const p=bones[b.up_];b.w.setFromEuler(eu.set(x,y,z,'YXZ'));if(p)b.w.premultiply(p.w);place(b)}
const flush=()=>{for(const b of bones){const p=bones[b.up_];if(p)b.quaternion.copy(qi.copy(p.w).invert()).multiply(b.w);else b.quaternion.copy(b.w)}}
const spring=(k,c)=>({x:0,v:0,k,c,go(to,dt){this.v+=((to-this.x)*this.k-this.v*this.c)*dt;this.x+=this.v*dt;return this.x}})
const swing=spring(46,5.4),side=spring(40,5.),lean=spring(30,9.),nod=spring(120,15.),tilt=spring(34,10.),lookX=spring(38,11.5),lookY=spring(38,11.5),twist=spring(24,8.)
let clock=random()*20,blinkAt=1.4,blink=0,twice=0,act=-1,mood='calm',moodT=0,saying=0,word='',beat=0,shape='',gladTo=0,tiltTo=0,tiltAt=3,lastYaw=0
const BOW=2.35,SH=data.pics
// which mouth a sound needs
const VOWEL={'า':'a','ะ':'a','ั':'a','ำ':'a','ไ':'a','ใ':'a','แ':'e','เ':'e','ิ':'e','ี':'e','ึ':'e','ื':'e','โ':'o','อ':'o','ุ':'o','ู':'o','ว':'o','a':'a','e':'e','i':'e','o':'o','u':'o'}
function pose(dt,turned){
 const b=sin(clock*1.62),slow=sin(clock*.47),slower=sin(clock*.23+1.)
 let bow=0;if(act>=0){act+=dt;bow=ease((act-.10)/.62)*(1-ease((act-1.30)/.85));if(act>BOW)act=-1}
 tiltAt-=dt;if(tiltAt<0){tiltTo=(random()-.5)*.16;tiltAt=2.6+random()*3.4}
 const talk=saying>0?1:0,tl=tilt.go(tiltTo*(1-bow)+(mood==='joy'?.07:0),dt),nd=nod.go(talk*(.030*sin(clock*5.1)+.022*sin(clock*3.3+1.)),dt),ln=lean.go((talk?.030:0)+(mood==='joy'?.018:0),dt),x=lookX.x,y=lookY.x
 const push=(bow-(pose.b||0))/max(dt,.004);pose.b=bow;const sw=swing.go(clamp(-push*.16,-.5,.5),dt),sd=side.go(clamp(-turned*.22,-.4,.4),dt),hop=mood==='joy'?max(0,sin(moodT*7.2))*exp(-moodT*1.6):0
 B.root.w.identity();B.root.p.copy(B.root.off);const hx=slow*.0115
 turn(B.hips,bow*.05,slow*.018,slow*.014);B.hips.p.x+=hx;B.hips.p.y-=.004*slow*slow-hop*.012;B.hips.p.z-=bow*.030
 turn(B.spine,.010*b+bow*.15+ln*.4,x*.10+slower*.010,-slow*.016);turn(B.chest,-.013*b+bow*.18+ln*.6,x*.14,-slow*.012);B.chest.p.y+=.0032*b
 turn(B.neck,bow*.08+y*.32-ln*.4,x*.26,tl*.30+slow*.008);turn(B.head,bow*.13+y*.55+nd-ln*.35,x*.44,tl*.70+slow*.012)
 // the hair starts at the head and lies on the back
 const fall=(k1,k2,s,f,m)=>{const h=B[k1],e=B[k2],ph=clock*1.15+s*1.3;place(h);h.w.copy(B.chest.w).slerp(B.head.w,m).multiply(qa.setFromEuler(eu.set(sw*.30*f+.010*sin(ph)-bow*.05*f,sd*.10,s*.010*sin(ph*.8)+sd*.35)))
  place(e);e.w.copy(h.w).multiply(qa.setFromEuler(eu.set(sw*.62*f+.022*sin(ph-.9)-bow*.10*f,sd*.14,s*.016*sin(ph*.8-.9)+sd*.55)))}
 fall('hairB1','hairB2',0,1,.10);fall('hairL1','hairL2',1,1,.12);fall('hairR1','hairR2',-1,1,.12);fall('lockL1','lockL2',.8,-.45,.16);fall('lockR1','lockR2',-.8,-.45,.16)
 const q=sd*.10,r=sw*.10;turn(B.skF,-.012*sin(clock*.9)-r-bow*.03,0,q);turn(B.skB,.012*sin(clock*.9+.8)-r+bow*.02,0,q);turn(B.skL,0,0,.012*sin(clock*.8+1.4)+q);turn(B.skR,0,0,-.012*sin(clock*.8+2.2)+q)
 flush()
 /* face */
 blinkAt-=dt;if(blinkAt<0){blink=.001;twice=random()<.16?1:0;blinkAt=2.1+3.4*random()}
 let e='';if(blink>0){blink+=dt;e=blink<.045?'half':blink<.115?'closed':blink<.165?'half':'';if(blink>.165){blink=0;if(twice){twice=0;blinkAt=.12}}}
 if(bow>.55)e='closed';else if(bow>.25&&!e)e='half';if(mood==='joy')e=moodT<1.9?'happy':e
 let m=mood==='joy'?(moodT<1.9||!talk?'joy':''):mood==='smile'?'smile':'';if(mood==='joy'&&moodT>2.6)m='smile'
 if(saying>0){saying-=dt;beat-=dt;if(beat<=0){const v=VOWEL[word];beat=v?.085+.03*random():.055+.03*random();shape=v||(shape&&random()<.62?'':['a','e','o'][random()*3|0]);word=''}if(mood!=='joy'||moodT>1.0)m=shape||(mood==='calm'?'':'smile')}else shape=''
 on.value.set(e?1:0,m?1:0);if(e)eyes.value.fromArray(SH[e]);if(m)mouth.value.fromArray(SH[m]);const gt=mood==='joy'?1:mood==='smile'?.45:0;glad.value+=(gt-glad.value)*(1-exp(-dt*5));brow.value+=((mood==='joy'?.010:mood==='ask'?.012:talk*.004*(1+sin(clock*2.7)))-brow.value)*(1-exp(-dt*9))
}
const api={root,body,ink,bones:B,maps,ready:Promise.all(waits),height,wind,
 tone(a,b,d){tA.value.copy(a);tB.value.copy(b);lit.value.copy(d)},glass(w,h){screen.value.set(w,h)},
 greet(){if(act<0)act=0},get greeting(){return act>=0},
 // a letter was written on the screen: her lips follow for a moment
 speak(ch){if(/[\s.,!?…]/.test(ch)){saying=max(saying,.05);return}word=VOWEL[ch]?ch:word;saying=.17},hush(){saying=0;word=''},
 mood(k){if(k!==mood||k==='joy'){mood=k;moodT=0}},get feels(){return mood},
 // where her eyes are, in the world
 eye(o){B.head.updateWorldMatrix(true,false);return o.set(0,.098,.09).applyMatrix4(B.head.matrixWorld)},
 // eye: what she looks at (world), or null
 frame(dt,eye){dt=min(dt,.05);clock+=dt;moodT+=dt;time.value=clock;let x=0,y=0
  if(eye){va.copy(eye).sub(root.position);const a=atan2(va.x,va.z)-root.rotation.y;x=clamp(atan2(sin(a),cos(a)),-1.05,1.05);y=clamp(atan2(height*.90-va.y,Math.hypot(va.x,va.z)),-.38,.38)}
  lookX.go(x,dt);lookY.go(y,dt);let w=(root.rotation.y-lastYaw);w=atan2(sin(w),cos(w))/max(dt,.004);lastYaw=root.rotation.y;pose(dt,clamp(w,-3,3))}}
return api}
