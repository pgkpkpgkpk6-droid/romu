// Crescents for the normal combo. Each one is measured once, while loading, from the real path of the blade in the attack clip,
// so it is smooth at any frame rate and always sits exactly where the sword passed.
window.makeSlashFx=function({T,scene,H,noise}){
const {min,max,abs,PI,sin,cos}=Math,V=T.Vector3,TAU=PI*2,clock={value:0},SEG=56
const attr=(g,n,d,k)=>g.setAttribute(n,new T.Float32BufferAttribute(d,k))
function layer(geo,uniforms,vs,fs,order=13){
 const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{noiseMap:{value:noise},time:clock,...uniforms},vertexShader:vs,fragmentShader:'uniform sampler2D noiseMap;uniform float time;'+fs,transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=order;m.visible=false;scene.add(m);m.u=m.material.uniforms;return m
}
const spline=(a,b,c,d,t)=>{const u=t*t,w=u*t,o=new V();for(const k of ['x','y','z'])o[k]=.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*w);return o}
/* The brush-stroke look (flow lines, layers, torn tail, burning edges) is adapted from the "Sword Slash" and "Frost Sword Trail" effects
   in Rigmatik Sword Slash VFX, rigmatik.com, CC BY 4.0. Changed: rewritten for WebGL, blue palette, halo, flying wave, chips of light. */
const WAVE_V=`attribute vec3 d;attribute vec2 q;uniform float age,push,depth,ground;uniform vec3 ahead;varying vec2 v;
void main(){v=q;float k=1.-pow(1.-age,2.2);vec3 p=position+d*(push*.62*k+depth*.10*(1.+age))+ahead*(push*.95*k);vec4 w=modelMatrix*vec4(p,1.);float o=(w.y-ground)/.42;w.y=o>8.?w.y:ground+.42*log(1.+exp(o));gl_Position=projectionMatrix*viewMatrix*w;}`
const WAVE_F=`uniform float head,age,depth;uniform vec3 deep,mid,tip;varying vec2 v;
float N(vec2 p){vec4 a=texture2D(noiseMap,p);return a.r*.5+a.g*.32+a.b*.18;}
void main(){
 float x=v.x,y=v.y,h=head-depth*.05,back=h-x-(1.-min(y,1.))*(1.-min(y,1.))*.075*step(age,.001);if(back<0.)discard;
 float t=clamp(x/max(.0001,h),0.,1.);
 // flow lines: long along the swing, fine across it, bent by a slower noise
 vec2 p=vec2(x*.40-time*.30+depth*.37,y*1.02+x*.20+depth*.21);
 float bend=N(p*.5+.31);float n=smoothstep(.24,.76,N(p+vec2(bend*.10,bend*.26)));float lines=mix(n,smoothstep(.30,.72,n),.65);
 // the tail thins toward the edge; the noise eats it, tail first, then all of it as the wave flies off
 float yl=.82*(1.-pow(t,.62)),lo=depth*.16+age*.55;
 float body=smoothstep(yl+lo*.6,yl+lo*.6+.22,y)*smoothstep(1.004,.985,y);
 float eat=.50*(1.-t)*1.25+depth*.05+age*1.15;float s=lines+t*.24+y*.20;
 float cut=smoothstep(eat,eat+.09,s);
 float a=body*cut;
 float g=clamp(t*.26+y*.50+(lines-.5)*.85-depth*.34,0.,1.);
 vec3 c=g<.5?mix(deep*.92,mid,g*2.):mix(mid,tip,(g-.5)*2.);
 c=mix(c,vec3(.45,.93,1.),smoothstep(.62,.80,y+(lines-.5)*.30)*.75*(1.-depth));
 c=mix(c,vec3(1.),smoothstep(.80,.97,lines)*smoothstep(.30,.8,y)*.70*(1.-depth));
 // edges of the holes glow while it breaks up
 c=mix(c,tip,(1.-smoothstep(0.,.13,s-eat))*.8*step(.001,age));
 float rim=smoothstep(.895,.945,y)*smoothstep(1.004,.985,y)*smoothstep(eat*.62,eat*.62+.12,s)*(1.-depth);
 float blade=smoothstep(.07,.0,back)*step(age,.001)*smoothstep(.15,.5,y)*step(y,1.)*(1.-depth);
 c=mix(c,vec3(1.),clamp(rim+blade,0.,1.));a=clamp(max(a*mix(1.,.72,depth),max(rim,blade*.9)),0.,1.)*(1.-smoothstep(.72,1.,age));
 // soft light outside the edge
 float halo=y>1.?pow(max(0.,1.-(y-1.)/.34),2.4)*.50:0.;halo*=smoothstep(eat*.62,eat*.62+.3,s)*(1.-age)*(1.-depth)*smoothstep(0.,.12,t);
 gl_FragColor=vec4(c*a+mix(mid,tip,.35)*halo,min(1.,a+halo*.55));
}`
const CHIP_V=`attribute vec3 go;attribute vec4 q;uniform float run,dur,hold,age;varying vec2 v;varying float k;
void main(){float l=run-q.z*dur,life=hold*(.75+.6*q.w),u=l/life;k=u<0.||u>1.?0.:1.-u;v=q.xy;float e=1.-exp(-u*3.2);vec3 c=position+go*e*1.05-vec3(0.,.35*u*u,0.);
 vec4 m=modelViewMatrix*vec4(c,1.);vec3 f=(modelViewMatrix*vec4(go,0.)).xyz;vec2 a=normalize(f.xy+vec2(1e-4)),b=vec2(-a.y,a.x);float s=k<=0.?0.:(.5+.8*q.w);m.xy+=a*q.y*s*(.05+.20*k)+b*q.x*s*.030*(.4+.6*k);gl_Position=projectionMatrix*m;}`
const CHIP_F=`varying vec2 v;varying float k;void main(){if(k<=0.)discard;float r=abs(v.x)+abs(v.y),c=smoothstep(1.,.35,r);vec3 h=mix(vec3(.10,.50,1.),vec3(.92,1.,1.),smoothstep(.75,.25,r));float a=c*min(1.,k*2.);gl_FragColor=vec4(h*a,a*.85);}`
const arcs=new Map(),spare=new Map(),UP=new V(0,1,0),q1=new T.Quaternion(),q2=new T.Quaternion(),p1=new V(),n1=new V(),v1=new V(),x1=new V()
// Turn the crescent with the hero, then lean it towards the player just enough that it never shows as a bare line
function pose(a,body,turn,eye){
 q1.setFromAxisAngle(UP,turn);p1.copy(a.centre).applyQuaternion(q1).add(body);n1.copy(a.N).applyQuaternion(q1);v1.copy(eye).sub(p1).normalize()
 const face=n1.dot(v1),need=.50,now=Math.asin(max(-1,min(1,face)));let lean=0;if(abs(face)<need)lean=min(.55,Math.asin(need)-abs(now))
 x1.crossVectors(n1,v1);if(x1.lengthSq()>1e-5&&lean>0){q2.setFromAxisAngle(x1.normalize(),(face<0?-1:1)*lean);q1.premultiply(q2)}
 for(const m of a.parts)m.quaternion.copy(q1)
 // a low swing is raised a little so that it skims the grass instead of vanishing under it
 let low=9;for(const d of a.rim)low=min(low,x1.copy(d).applyQuaternion(q1).y);a.lift=max(0,min(.55,(a.u.ground.value-p1.y-low)*.62))
 // the wave flies the way he faces, in the crescent's own space
 a.u.ahead.value.set(sin(turn),0,cos(turn)).applyQuaternion(q2.copy(q1).invert())
}
/* ground ring for the last blow */
const dg=(()=>{const g=new T.BufferGeometry(),p=[],q=[],ix=[],A=6,B=44;for(let j=0;j<=A;j++)for(let i=0;i<=B;i++){p.push(0,0,0);const a=i/B*TAU,k=j/A;q.push(cos(a)*k,sin(a)*k);if(j<A&&i<B){const n=j*(B+1)+i;ix.push(n,n+1,n+B+1,n+1,n+B+2,n+B+1)}}attr(g,'position',p,3);attr(g,'q',q,2);g.setIndex(ix);return g})()
const shock=layer(dg,{age:{value:0}},'attribute vec2 q;varying vec2 v;void main(){v=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
`uniform float age;varying vec2 v;void main(){float r=length(v),k=1.-pow(1.-min(1.,age),3.);float ring=smoothstep(.15,.0,abs(r-k*.92))*(1.-age);float glow=(1.-smoothstep(.0,.5,r))*pow(1.-age,3.)*.8;float a=clamp(ring+glow,0.,1.);gl_FragColor=vec4(mix(vec3(.30,.72,1.),vec3(1.),ring*.7+glow*.6)*a,a*.8);}`,12);let shockAge=9
return {
 // knots: hand position and blade direction in the hero's own space, one per source frame
 define(key,knots,first,t0,t1,fps,look){
  const size=look.size||1,at=t=>{const f=(t*fps)-first,i=Math.floor(f),g=k=>knots[max(0,min(knots.length-1,k))],u=f-i;return {p:spline(g(i-1).p,g(i).p,g(i+1).p,g(i+2).p,u),d:spline(g(i-1).d,g(i).d,g(i+1).d,g(i+2).d,u).normalize()}}
  // The clean circle that fits the path of the blade best: a drawn crescent, not a wobbly ribbon
  const M=48,tips=[];for(let i=0;i<=M;i++){const k=at(t0+(t1-t0)*i/M);tips.push(k.p.addScaledVector(k.d,1.34))}
  const mid=new V();for(const p of tips)mid.addScaledVector(p,1/tips.length)
  const N=new V();for(let i=0;i<M;i++)N.add(new V().crossVectors(tips[i].clone().sub(mid),tips[i+1].clone().sub(mid)))
  for(let i=1;i<M;i++)N.add(new V().crossVectors(tips[i].clone().sub(tips[i-1]),tips[i+1].clone().sub(tips[i])).multiplyScalar(6))
  N.normalize();const X=tips[M].clone().sub(tips[0]);X.addScaledVector(N,-X.dot(N)).normalize();const Y=new V().crossVectors(N,X)
  let sx=0,sy=0,xx=0,yy=0,xy=0,xz=0,yz=0,zz=0,n=0;for(const p of tips){const q=p.clone().sub(mid),x=q.dot(X),y=q.dot(Y),z=x*x+y*y;sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y;xz+=x*z;yz+=y*z;zz+=z;n++}
  const A=xx-sx*sx/n,B=xy-sx*sy/n,C=yy-sy*sy/n,D=.5*(xz-sx*zz/n),E=.5*(yz-sy*zz/n),det=A*C-B*B||1e-9,cx=(D*C-B*E)/det,cy=(A*E-B*D)/det,rad=Math.sqrt(max(.01,cx*cx+cy*cy+(zz-2*cx*sx-2*cy*sy)/n))
  const centre=mid.clone().addScaledVector(X,cx).addScaledVector(Y,cy),ang=[];let prev=0;for(const p of tips){const q=p.clone().sub(centre);let a=Math.atan2(q.dot(Y),q.dot(X));if(ang.length)while(a-prev>PI)a-=TAU;if(ang.length)while(a-prev<-PI)a+=TAU;ang.push(a);prev=a}
  const way=Math.sign(ang[M]-ang[0])||1,span=abs(ang[M]-ang[0]),want=look.span||2.9,more=max(.12,min(.62,(want-span)/2)),a0=ang[0]-way*more,total=span+more*2
  const edgeR=rad+.36*size,wide=min(look.wide||.98,edgeR*.64),prog=ang.map(a=>max(0,min(1,(a-a0)*way/total)));for(let i=1;i<=M;i++)prog[i]=max(prog[i],prog[i-1])
  const P=[],DD=[],Q=[],I=[],ROWS=[0,.34,.68,1,1.16,1.34],R=ROWS.length,ray=u=>{const a=a0+way*total*u;return new V().addScaledVector(X,cos(a)).addScaledVector(Y,sin(a))}
  for(let i=0;i<=SEG;i++){const u=i/SEG,d=ray(u),w=(.03+.97*Math.pow(max(0,sin(PI*Math.pow(u,1.22))),.85))*wide
   for(let k=0;k<R;k++){const o=d.clone().multiplyScalar(edgeR-w*(1-ROWS[k]));P.push(o.x,o.y,o.z);DD.push(d.x,d.y,d.z);Q.push(u,ROWS[k]);if(i<SEG&&k<R-1){const a=i*R+k;I.push(a,a+1,a+R,a+1,a+R+1,a+R)}}}
  const g=new T.BufferGeometry();attr(g,'position',P,3);attr(g,'d',DD,3);attr(g,'q',Q,2);g.setIndex(I)
  // chips of light thrown off the edge as the blade passes
  const sp=[],sd=[],sq=[],si=[],K=look.end?28:18
  for(let n=0;n<K;n++){const u=.12+.84*(n+Math.random()*.8)/K,d=ray(u),a=d.clone().multiplyScalar(edgeR),go=ray(u+.01).sub(d).normalize().multiplyScalar(.5+.7*Math.random()).addScaledVector(d,.35+.75*Math.random()),s=Math.random(),v=sp.length/3;go.y+=.25*Math.random()
   for(const [x,y] of [[-1,0],[0,-1],[1,0],[0,1]]){sp.push(a.x,a.y,a.z);sd.push(go.x,go.y,go.z);sq.push(x,y,u,s)}si.push(v,v+1,v+2,v,v+2,v+3)}
  const cg=new T.BufferGeometry();attr(cg,'position',sp,3);attr(cg,'go',sd,3);attr(cg,'q',sq,4);cg.setIndex(si)
  const make=()=>{const col=h=>({value:new T.Color(h)}),shared={head:{value:0},age:{value:0},run:{value:0},ahead:{value:new V()},ground:{value:-99},push:{value:look.push||.8}}
  const wave=(depth,order)=>layer(g,{...shared,depth:{value:depth},deep:col(look.deep),mid:col(look.mid),tip:col(look.tip)},WAVE_V,WAVE_F,order)
  const chips=layer(cg,{...shared,dur:{value:(t1-t0)/1.2},hold:{value:look.hold}},CHIP_V,CHIP_F,15)
  return {parts:[wave(1,12),wave(0,13),chips],u:shared,t0,t1,prog,centre,N,lift:0,rim:Array.from({length:17},(_,i)=>ray(i/16).multiplyScalar(edgeR)),speed:total&&(prog[M]-prog[M-6])/(6/M*(t1-t0))*1.2,age:9,run:0,h:0,on:false,hold:look.hold,rot:new T.Quaternion()}}
  if(!look.only){const a=make();a.make=make;arcs.set(key,a)}else spare.set(key,make)
 },
 warm(render){const all=[shock,...[...arcs.values()].flatMap(a=>a.parts)];for(const m of all)m.visible=true;render();for(const m of all)m.visible=false},
 land(x,z,R){const a=dg.attributes.position,b=dg.attributes.q;for(let i=0;i<a.count;i++){const X=x+b.getX(i)*R,Z=z+b.getY(i)*R;a.setXYZ(i,X,H(X,Z)+.26,Z)}a.needsUpdate=true;shockAge=0},
 // name + clip time of the running attack; body = hero position and heading
 frame(dt,name,t,body,turn,eye){
  clock.value=(clock.value+dt)%60;run(arcs,dt,name,t,body,turn,eye)
  shockAge+=dt/.42;shock.visible=shockAge<1;shock.u.age.value=min(1,shockAge)
 },
 // a set of one's own for somebody else, made of the same shapes when he first needs one
 fork(){const own=new Map();return {frame(dt,name,t,body,turn,eye){if(name)for(const [from,get] of [[arcs,a=>a.make()],[spare,f=>f()]])for(const [key,a] of from)if(key.startsWith(name+'.')&&!own.has(key))own.set(key,get(a));run(own,dt,name,t,body,turn,eye)},free(){for(const a of own.values())for(const m of a.parts){scene.remove(m);m.material.dispose()}own.clear()}}}
}
function run(set,dt,name,t,body,turn,eye){
  for(const [key,a] of set){
   const mine=name!==null&&key.startsWith(name+'.')
   if(mine&&t>=a.t0&&t<=a.t1+.2&&!a.done){
    if(!a.on||a.age>0){a.run=0;a.u.ground.value=H(body.x,body.z)+.20;pose(a,body,turn,eye)}
    const f=max(0,min(1,(t-a.t0)/(a.t1-a.t0)))*(a.prog.length-1),i=min(a.prog.length-2,Math.floor(f));a.h=a.prog[i]+(a.prog[i+1]-a.prog[i])*(f-i)
    a.on=true;a.age=0;q1.setFromAxisAngle(UP,turn);p1.copy(a.centre).applyQuaternion(q1).add(body);p1.y+=a.lift;for(const m of a.parts)m.position.copy(p1);if(t>=a.t1)a.done=true
   }else if(a.on){a.h=min(1.03,a.h+dt*max(2.5,a.speed));a.age+=dt/a.hold;if(a.age>=1)a.on=false}
   if(!mine)a.done=false
   if(a.on)a.run+=dt
   for(const m of a.parts)m.visible=a.on
   a.u.head.value=a.h;a.u.age.value=min(1,a.age);a.u.run.value=a.run
  }}
}
