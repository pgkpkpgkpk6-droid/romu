// The maid who greets players at the start. Model: made with Meshy from the owner's design; bones, weights and movement made for this game.
// She breathes, blinks, folds her hands over the apron, turns to the player and says hello with a wai.
window.makeMaid=function({T,data,scene,height=1.865,wrap,light,custom}){
const {sin,cos,min,max,abs,PI,acos,atan2,exp,hypot}=Math,V=T.Vector3,Q=T.Quaternion
const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,clamp=(v,a,b)=>max(a,min(b,v)),ease=t=>(t=clamp(t,0,1),t*t*(3-2*t)),mixV=(o,a,b,t)=>o.copy(a).lerp(b,t)
/* ---- mesh ---- */
const n=data.n,qp=new Uint16Array(raw(data.p)),pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=qp[i*3]/65535-.5;pos[i*3+1]=qp[i*3+1]/65535*2-1;pos[i*3+2]=qp[i*3+2]/65535-.5}
const g=new T.BufferGeometry(),nr=new Int8Array(raw(data.nr)),n4=new Int8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)n4[i*4+k]=nr[i*3+k]
g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(n4,4,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(raw(data.u)),2,true))
g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(raw(data.si)),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(raw(data.sw)),4,true));if(custom){g.setAttribute('kind',new T.BufferAttribute(custom.kind,1));g.setIndex(custom.index);g.addGroup(0,custom.body,0);g.addGroup(custom.body,custom.index.length-custom.body,1)}
else{g.setIndex(new T.BufferAttribute(new Uint16Array(raw(data.ix)),1));g.addGroup(0,data.body,0);g.addGroup(data.body,data.all-data.body,1)}
const pic=src=>{const t=new T.Texture(),im=new Image();t.flipY=false;t.anisotropy=4;im.onload=()=>{t.image=im;t.needsUpdate=true};im.src=src;return t}
// Her colours come straight from the painting: a soft two-tone shade instead of the green bounce light of the meadow
const lit={value:new V(-.5,.7,.5)},tA={value:new V(1,1,1)},tB={value:new V(1,1,1)},shade=sh=>{sh.uniforms.lit=lit;sh.uniforms.tA=tA;sh.uniforms.tB=tB
 sh.vertexShader='varying vec3 vN;\n'+sh.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;vN=mat3(modelMatrix)*(bindMatrixInverse*(sm*(bindMatrix*vec4(normal,0.)))).xyz;')
 sh.fragmentShader='varying vec3 vN;uniform vec3 lit,tA,tB;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>','{vec3 q=normalize(vN);float d=dot(q,lit);diffuseColor.rgb*=mix(vec3(.80,.79,.92)*tA,vec3(1.02,1.01,1.)*tB,smoothstep(-.30,.45,d+q.y*.12));}\n#include <alphatest_fragment>')}
if(light)lit.value.copy(light).normalize()
const mat=src=>{const m=new T.MeshBasicMaterial({map:pic(src),skinning:true,side:T.DoubleSide});m.onBeforeCompile=shade;return m}
const [skin,face]=custom?custom.materials:[mat(data.skin),mat(data.face)],lid={value:0},jaw={value:0},lips={value:new T.Vector2(1,0)} // lips: how wide, how glad
const own0=custom?face.onBeforeCompile:shade
// Blinking: a painted eyelid slides over the eyes of the picture
face.onBeforeCompile=sh=>{own0(sh);sh.uniforms.lid=lid;sh.uniforms.jaw=jaw;sh.uniforms.lips=lips
 sh.vertexShader='varying vec3 rest;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rest=position;')
 sh.fragmentShader='varying vec3 rest;uniform float lid,jaw;uniform vec2 lips;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 { vec2 e=vec2((abs(rest.x)-EYEX)/EYEW,rest.y);float arc=1.-e.x*e.x;
   float hi=EYEY+EYEH*(.30+.80*arc),lo=EYEY-EYEH*(.55+.45*arc),line=mix(hi+.004,lo+EYEH*.35,lid);
   float inside=step(abs(e.x),1.06)*step(rest.y,hi+.008)*step(lo-.003,rest.y)*step(.02,lid);
   vec3 skinTone=mix(vec3(.985,.885,.855),vec3(.975,.80,.79),smoothstep(.2,1.,e.x*sign(1.))*0.35);
   if(inside>.5&&rest.y>line)diffuseColor.rgb=skinTone;
   float lash=smoothstep(.0042,.0022,abs(rest.y-line))*step(abs(e.x),1.10)*step(.02,lid);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.09,.10),lash); }
 // her mouth when she speaks: the painted line gives way to an open one, drawn in place
 if(jaw>.02||lips.y>.02){float k=max(smoothstep(.02,.10,jaw),smoothstep(.02,.4,lips.y)),x=(rest.x-.0013),q=abs(x)/.0240,y=rest.y;vec3 bare=vec3(1.,.885,.855);diffuseColor.rgb=mix(diffuseColor.rgb,bare,k*smoothstep(1.,.86,q)*smoothstep(.0066,.0044,abs(y-.6300)));
   float w=.0125*lips.x,m=x/w,top=.6320-.0012*(1.-m*m)+.0022*lips.y*m*m,arc=sqrt(max(0.,1.-m*m)),bot=top-(.0175*jaw+.0006)*pow(arc,.85),fw=.00055;
   float in_=smoothstep(1.02,.96,abs(m))*smoothstep(top+fw,top-fw,y)*smoothstep(bot-fw,bot+fw,y);vec3 deep=mix(vec3(.56,.17,.21),vec3(.93,.52,.51),smoothstep(.0,.0030,(bot+.0052*jaw+.0010)-y));diffuseColor.rgb=mix(diffuseColor.rgb,deep,in_*step(.05,jaw));
   float line_=smoothstep(1.06,.98,abs(m))*max(smoothstep(.00085,.00035,abs(y-top)),step(.05,jaw)*.75*smoothstep(.00075,.00030,abs(y-bot)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.20,.20),line_*k);}`.replace(/EYEX/g,'.0470').replace(/EYEW/g,'.0300').replace(/EYEY/g,'.6880').replace(/EYEH/g,'.0230'))}
if(wrap)for(const [m,key] of [[skin,'maid-body'],[face,'maid-face']]){const own=m.onBeforeCompile;wrap(m);const more=m.onBeforeCompile;m.onBeforeCompile=sh=>{own(sh);more(sh)};m.customProgramCacheKey=()=>key}
/* ---- bones: every bone rests without rotation, so a bone's world turn is also the turn of the flesh around it ---- */
const at=data.joints.map(j=>new V(...j)),B={},bones=data.names.map((k,i)=>{const b=new T.Bone(),p=data.par[i];b.name=k;b.position.copy(at[i]);if(p>=0)b.position.sub(at[p]);b.i=i;b.up_=p;b.w=new Q();b.p=new V();b.off=b.position.clone();B[k]=b;return b})
bones.forEach(b=>{if(b.up_>=0)bones[b.up_].add(b)})
const body=new T.SkinnedMesh(g,[skin,face]);body.frustumCulled=false;body.add(bones[0]);body.updateMatrixWorld(true);body.bind(new T.Skeleton(bones))
const root=new T.Group(),tilt=new T.Group(),size=height/1.9;root.add(tilt);tilt.add(body);body.scale.setScalar(size);body.position.y=.951*size;scene.add(root)
/* ---- posing in model space ---- */
const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1),qa=new Q(),qb=new Q(),qi=new Q(),va=new V(),vb=new V(),vc=new V(),vd=new V(),m1=new T.Matrix4(),m2=new T.Matrix4()
const place=b=>{const p=bones[b.up_];if(p)b.p.copy(b.off).applyQuaternion(p.w).add(p.p);else b.p.copy(b.off)}
const turn=(b,x,y,z)=>{const p=bones[b.up_];b.w.setFromEuler(new T.Euler(x,y,z,'YXZ'));if(p)b.w.premultiply(p.w);place(b)}
const flush=()=>{for(const b of bones){const p=bones[b.up_];if(p)b.quaternion.copy(qi.copy(p.w).invert()).multiply(b.w);else b.quaternion.copy(b.w)}}
const frameOf=(m,f,p)=>{const F=va.copy(f).normalize(),t=vb.crossVectors(F,p).normalize(),P=vc.crossVectors(t,F);return m.makeBasis(F,P,t)}
const SIDES=['L','R'].map((k,i)=>{const s=i?-1:1,a=B['arm'+k],f=B['fore'+k],h=B['hand'+k],S=at[a.i],E=at[f.i],W=at[h.i],tip=new V(.437*s,-.025,.03),fing=tip.clone().sub(W).normalize(),palm=new V(-.86*s,-.51,0);palm.addScaledVector(fing,-palm.dot(fing)).normalize()
 return {s,a,f,h,up:E.clone().sub(S),lo:W.clone().sub(E),l1:E.distanceTo(S),l2:W.distanceTo(E),fing,palm,rest:new T.Matrix4()}})
for(const k of SIDES)frameOf(k.rest,k.fing,k.palm)
// wrist, elbow hint, fingers and palm are given in the chest's own space for the left arm; the right one mirrors
function arm(k,wrist,pole,fingers,palm,twist=.62){
 const ch=B.chest,s=k.s,mir=(o,v)=>o.set(v.x*s,v.y,v.z)
 place(k.a);const S=k.a.p,W=mir(new V(),wrist).sub(at[ch.i]).applyQuaternion(ch.w).add(ch.p),D=W.clone().sub(S);let d=D.length();const L=k.l1+k.l2-.002;if(d>L){D.multiplyScalar(L/d);W.copy(S).add(D);d=L}
 const n=D.clone().divideScalar(d),hint=mir(new V(),pole).applyQuaternion(ch.w);hint.addScaledVector(n,-hint.dot(n)).normalize();const c=clamp((k.l1*k.l1+d*d-k.l2*k.l2)/(2*k.l1*d),-1,1),E=S.clone().addScaledVector(n,c*k.l1).addScaledVector(hint,Math.sqrt(1-c*c)*k.l1)
 va.copy(k.up).applyQuaternion(ch.w).normalize();vb.copy(E).sub(S).normalize();k.a.w.setFromUnitVectors(va,vb).multiply(ch.w);place(k.f)
 va.copy(k.lo).applyQuaternion(k.a.w).normalize();vb.copy(W).sub(E).normalize();const axis=vb.clone();k.f.w.setFromUnitVectors(va,vb).multiply(k.a.w)
 const F=mir(new V(),fingers).applyQuaternion(ch.w),P=mir(new V(),palm).applyQuaternion(ch.w);frameOf(m1,F,P);m1.multiply(m2.copy(k.rest).transpose());k.h.w.setFromRotationMatrix(m1)
 // share the roll of the hand with the forearm
 const u=k.palm.clone().applyQuaternion(k.f.w),v=k.palm.clone().applyQuaternion(k.h.w);u.addScaledVector(axis,-u.dot(axis)).normalize();v.addScaledVector(axis,-v.dot(axis)).normalize();const an=atan2(new V().crossVectors(u,v).dot(axis),u.dot(v));k.f.w.premultiply(qa.setFromAxisAngle(axis,an*twist));place(k.h)
}
const v=(x,y,z)=>new V(x,y,z)
// [wrist, elbow hint, fingers, palm]
const REST=[[v(.098,.150,.262),v(.75,-.45,-.45),v(-.86,-.50,.02),v(-.10,.10,-1)],[v(.092,.166,.240),v(.75,-.45,-.45),v(-.86,-.50,.02),v(-.10,.10,-1)]]
const WAI=[v(.020,.425,.262),v(.80,-.62,-.05),v(-.045,.985,.10),v(-1,-.05,.0)],LIFT=v(.13,.29,.315)
const tmp=[v(),v(),v(),v()]
let clock=0,blinkAt=1.6,blink=0,act=-1,look=0,lookX=0,lookY=0,sway=0,swayV=0,lastBow=0,smile=0,saying=0,shut=0,beat=0,wide_=1,word='',nod=0
const GREET=3.5
const api={turn:(...a)=>turn(...a),place,B,arm,sides:SIDES,q:(x,y,z)=>new Q().setFromEuler(new T.Euler(x,y,z))}
const VOWEL={};for(const [t,v] of [['าะัำไใa',1],['แเิีึืei',.5],['โอุูวou',.62]])for(const c of t)VOWEL[c]=v
let glad=0
function pose(dt){
 if(custom){custom.poser(dt,api,clock);flush();return}
 const b=sin(clock*1.75),slow=sin(clock*.62)
 let up=0,bow=0
 if(act>=0){act+=dt;const t=act;up=ease((t-.05)/.52)*(1-ease((t-2.55)/.75));bow=ease((t-.62)/.42)*(1-ease((t-1.72)/.55));if(t>GREET)act=-1}
 // hair follows late and swings out
 const push=(bow-lastBow)/max(dt,.001);lastBow=bow;swayV+=(-sway*42-swayV*5.2-push*2.1)*dt;sway=clamp(sway+swayV*dt,-.5,.5)
 const hx=slow*.010
 B.root.w.identity();B.root.p.copy(B.root.off)
 turn(B.hips,bow*.05,0,slow*.012);B.hips.p.x+=hx;B.hips.p.z-=bow*.022
 turn(B.spine,.012*b+bow*.15,lookX*.10,-slow*.010);turn(B.chest,-.016*b+bow*.17,lookX*.12,-slow*.010)
 turn(B.neck,bow*.10+lookY*.3,lookX*.28,slow*.012);turn(B.head,bow*.15+lookY*.5+.02*sin(clock*.9)+nod,lookX*.42,slow*.030+(up-bow)*.035)
 // hair hangs from the head but keeps to the back
 for(const [k,s,f] of [['L',1,1],['C',0,1],['R',-1,1]]){const h1=B['hair'+k+'1'],h2=B['hair'+k+'2'],ph=clock*1.25+s*.9
  place(h1);h1.w.copy(B.chest.w).slerp(B.head.w,.06).multiply(qa.setFromEuler(new T.Euler(sway*.16+.010*sin(ph),0,s*.012*sin(ph*.8)+lookX*.03)))
  place(h2);h2.w.copy(h1.w).multiply(qa.setFromEuler(new T.Euler(-bow*.12+sway*.42+.026*sin(ph-.8),0,s*.020*sin(ph*.8-.9)+lookX*.05)))}
 for(const [k,s] of [['L',1],['R',-1]]){const h=B['side'+k];place(h);h.w.copy(B.head.w).slerp(B.chest.w,.72).multiply(qa.setFromEuler(new T.Euler(-sway*.30+.014*sin(clock*1.4+s),0,.010*sin(clock*1.1+s))))
  turn(B['tail'+k+'1'],sway*.10+.022*sin(clock*1.1+s),0,s*.010+.014*sin(clock*.9+s*2));turn(B['tail'+k+'2'],sway*.16+.045*sin(clock*1.1+s-.9),0,.026*sin(clock*.9+s*2-.8))}
 SIDES.forEach((k,i)=>{const r=REST[i],u=up,h=u*(1-u)*2
  // out and round the chest, not through it
  tmp[0].copy(r[0]).multiplyScalar((1-u)*(1-u)).addScaledVector(LIFT,h).addScaledVector(WAI[0],u*u);tmp[0].y+=.004*b
  for(let j=1;j<4;j++)mixV(tmp[j],r[j],WAI[j],ease(j===1?u:clamp(u*1.15-.05,0,1))).normalize()
  arm(k,...tmp)})
 flush()
 // eyes
 blinkAt-=dt;if(blinkAt<0){blink=.001;blinkAt=2.2+3.2*Math.random();if(Math.random()<.18)blinkAt=.32}
 if(blink>0){blink+=dt/.17;if(blink>=1)blink=0}
 lid.value=max(blink>0?1-abs(blink*2-1):0,ease((bow-.12)/.5))
 // lips follow the words; between them a small smile
 {let to=0,w=1;if(saying>0){saying-=dt;beat-=dt;if(beat<=0){const v=VOWEL[word];beat=(v?.085:.055)+.03*Math.random();shut=v||(Math.random()<.6?0:.45);wide_=v===.62?.66:v===.5?1.12:1;word=''}to=shut;w=wide_}nod+=((saying>0?.022*sin(clock*5.3)+.014*sin(clock*3.1):0)-nod)*(1-exp(-9*dt));const k=1-exp(-26*dt);jaw.value+=(to-jaw.value)*k;lips.value.x+=(w-lips.value.x)*k;lips.value.y+=((glad>0?1:0)-lips.value.y)*(1-exp(-7*dt))}
}
return {root,body,bones:B,lid,pics:[skin.map,face.map],
 // the light where she stands
 tone(a,b,d){tA.value.copy(a);tB.value.copy(b);lit.value.copy(d)},
 speak(c){if(/[\s.,!?…]/.test(c)){saying=max(saying,.05);return}if(VOWEL[c])word=c;saying=.17},hush(){saying=0;word=''},mood(k){glad=k==='joy'||k==='smile'?1:0},
 greet(){if(act<0)act=0},get greeting(){return act>=0},get time(){return act},set time(t){act=t},
 // eye = where she looks (world); null = straight ahead
 frame(dt,eye){clock+=dt;let x=0,y=0;if(eye){va.copy(eye).sub(root.position);const a=atan2(va.x,va.z)-root.rotation.y;x=clamp(atan2(sin(a),cos(a)),-1,1);y=clamp((height*.86-va.y)*.18,-.12,.12)}
  const k=1-exp(-5*dt);lookX+=(x-lookX)*k;lookY+=(y-lookY)*k;pose(dt)}}
}
