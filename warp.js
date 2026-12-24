// The warp circle: a round of turning light on the ground. Whoever steps into it comes out of the one in the other place.
// A whirl of light between two rings. Everything is drawn by shaders; there is no picture in it.
window.makeWarp=function({T,U,grain}){
const {sin,cos,PI,random,max,min,exp}=Math,V=T.Vector3,R=1.55,all=[]
const GLOW={transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}
const N='uniform sampler2D grain;uniform float time,uLamp,flare,dusk;'
const mat=(o,f)=>new T.ShaderMaterial({...GLOW,side:T.DoubleSide,...o,uniforms:{time:U.time,uLamp:U.lamp,dusk:U.dusk,grain:{value:grain},flare:f}})
const DISC=new T.PlaneGeometry(2,2).rotateX(-PI/2),tube=(r0,r1,h,n)=>{const g=new T.CylinderGeometry(r1,r0,h,n,6,true);g.translate(0,h/2,0);return g}
const quad=n=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=random();g.setAttribute('seed',new T.InstancedBufferAttribute(s,4));g.instanceCount=n;return g}
function floor_(f){return mat({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,vertexShader:'varying vec2 q;void main(){q=position.xz*2.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*'+(R*2.5).toFixed(3)+',1.);}',
 fragmentShader:'varying vec2 q;'+N+`
 float line(float d,float w,float px){return smoothstep(w+px,w-px*.3,abs(d));}
 void main(){float r=length(q),a=atan(q.x,q.y),px=max(.004,fwidth(r)*1.1);vec3 c=vec3(0.);float al=0.;
  float halo=exp(-max(0.,r-1.)*2.5)*smoothstep(2.5,1.5,r);c+=vec3(.05,.34,.95)*halo*(.34+.5*flare)*mix(.55,1.,uLamp);al+=halo*.10*(1.-uLamp);
  if(r<1.02){float b=a+2.3*log(r+.10)-time*1.5,n=texture2D(grain,vec2(b*.47746,r*.55-time*.10)).r,arm=.5+.5*sin(b*5.+n*2.4);arm*=arm;float b2=a-1.7*log(r+.10)+time*.8,arm2=pow(.5+.5*sin(b2*3.+n*3.),3.),body=.18+.80*arm*(.45+.55*r)+.34*arm2,in_=smoothstep(1.,.965,r);
   vec3 w=mix(vec3(.02,.13,.60),vec3(.08,.56,1.),body)*(.48+.72*body)+vec3(.62,.92,1.)*pow(arm,3.)*(.30+.35*n)+vec3(.80,.97,1.)*exp(-r*r*8.)*.95;
   float p=fract(time*.42);w+=vec3(.45,.85,1.)*smoothstep(.07,.0,abs(r-p))*(1.-p)*.8;c=mix(c,w,in_);al=mix(al,.86,in_);
   // rings and ticks that turn the other way
   vec3 ink=vec3(.86,.99,1.);float L=line(r-.968,.013,px)+.8*line(r-.815,.007,px);float a3=a+time*.33,tk=abs(fract(a3*27./6.2831853)-.5)*2.;L+=.75*smoothstep(.35,.18,tk)*smoothstep(.860-px,.860+px,r)*smoothstep(.925+px,.925-px,r);
   c+=ink*min(1.2,L)*(.75+.25*sin(time*2.+a*2.));}
  c*=1.+flare*1.6;c+=vec3(.55,.85,1.)*flare*smoothstep(1.05,.2,r)*.8;gl_FragColor=vec4(c*mix(1.,.55,dusk),min(1.,al));}`,extensions:{derivatives:true}},f)}
function wall_(f){return mat({vertexShader:'varying vec2 st;varying float nv;void main(){st=uv;vec4 p=modelViewMatrix*vec4(position,1.);nv=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec2 st;varying float nv;'+N+`void main(){float v=st.y,x=st.x+v*.10-time*.045,n=texture2D(grain,vec2(x*3.,v*.20-time*.30)).r*.6+texture2D(grain,vec2(x*7.,v*.32-time*.55)).r*.5,s=smoothstep(.50,.78,n),b=pow(1.-v,2.1)*smoothstep(0.,.03,v),e=.30+.70*pow(1.-nv,1.3);vec3 c=mix(vec3(.06,.36,1.),vec3(.62,.95,1.),s)*(s*.80+.20)*b*e*(1.+flare*2.4);c+=vec3(.30,.75,1.)*exp(-v*26.)*.5;gl_FragColor=vec4(c*mix(1.,.55,dusk),min(.5,(s*.30+.08)*b*e*(1.-uLamp*.8)));}`},f)}
function rings_(f){return mat({vertexShader:'attribute vec4 seed;varying vec2 q;varying float k;uniform float time;void main(){float i=float(gl_InstanceID),h=fract(time*.25+i/3.);q=position.xy*1.12;k=smoothstep(0.,.12,h)*pow(1.-h,1.4);float s='+R.toFixed(2)+'*(.96-.20*h)*1.12;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*s,h*2.0+.05,position.y*s,1.);}',
 fragmentShader:'varying vec2 q;varying float k;'+N+'void main(){float r=length(q),px=max(.006,fwidth(r)),l=smoothstep(.012+px,.004,abs(r-1.))+.30*smoothstep(.10,.0,abs(r-.965))*step(r,1.);if(l*k<.01)discard;gl_FragColor=vec4(vec3(.35,.82,1.)*l*k*(.9+flare),l*k*.25*(1.-uLamp));}',extensions:{derivatives:true}},f)}
function motes_(f){return mat({vertexShader:'attribute vec4 seed;varying vec2 q;varying float k;uniform float time,flare;void main(){float h=fract(seed.w+time*(.14+.16*seed.y)),a=seed.x*6.2832+time*(.5+.7*seed.y)+h*1.8,r='+R.toFixed(2)+'*(.28+.68*seed.z)*(1.-.25*h);vec4 v=modelViewMatrix*vec4(sin(a)*r,h*(2.2+1.0*seed.z)+.04,cos(a)*r,1.);float s=(.022+.034*seed.y)*(1.+flare*.8);k=smoothstep(0.,.1,h)*pow(1.-h,.9)*(.65+.35*sin(time*6.+seed.x*40.));q=position.xy;v.xy+=position.xy*s*vec2(1.,1.5);gl_Position=projectionMatrix*v;}',
 fragmentShader:'varying vec2 q;varying float k;'+N+'void main(){float d=abs(q.x)+abs(q.y);if(d>1.)discard;float c=1.-d;gl_FragColor=vec4(mix(vec3(.15,.62,1.),vec3(.92,1.,1.),c)*k*(.35+c),c*k*.5*(1.-uLamp*.7));}'},f)}
// three.js of this game has no gl_InstanceID in older browsers: the number comes with the seed instead
const count=g=>{const s=g.attributes.seed;for(let i=0;i<s.count;i++)s.array[i*4]=i;return g}
const api={R,all,
 make(parent,x,y,z,tilt){const f={value:0},g=new T.Group(),o=[];g.position.set(x,y,z);if(tilt)g.quaternion.copy(tilt);
  const add=(geo,m,order,yy=0)=>{const k=new T.Mesh(geo,m);k.renderOrder=order;k.frustumCulled=false;k.position.y=yy;g.add(k);o.push(k);return k}
  add(DISC,floor_(f),2,.035);const w=wall_(f);add(tube(R*.94,R*1.03,2.7,40),w,6,.03);add(tube(R*.50,R*.64,1.9,28),w,6,.03);const rm=rings_(f);rm.vertexShader=rm.vertexShader.replace('float(gl_InstanceID)','seed.x');add(count(quad(3)),rm,6);add(quad(46),motes_(f),7)
  parent.add(g);g.updateMatrixWorld(true);const it={g,f,goal:0,x,z};all.push(it);return it},
 // light where somebody comes out: a ring that runs outwards and a column that fades
 land(parent,x,y,z){let q=api.spot;if(!q){const f={value:0},g=new T.Group(),ring=new T.Mesh(DISC,mat({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*2.6,1.);}',fragmentShader:'varying vec2 q;'+N+'void main(){float r=length(q),t=1.-flare,w=.12+.85*(1.-pow(1.-t,2.6)),l=smoothstep(.16,.0,abs(r-w))*step(r,1.)*flare+smoothstep(.55,.0,r)*flare*flare*.8;gl_FragColor=vec4(vec3(.30,.78,1.)*l*1.5+vec3(.7,.9,1.)*l*l*.6,l*.4*(1.-uLamp));}'},f)),col=new T.Mesh(tube(.62,.80,3.4,28),mat({vertexShader:'varying vec2 st;varying float nv;void main(){st=uv;vec4 p=modelViewMatrix*vec4(position*vec3(.55+.45*0.,1.,.55+.45*0.),1.);nv=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 st;varying float nv;'+N+'void main(){float v=st.y,n=texture2D(grain,vec2(st.x*4.+v*.2,v*.25-time*.9)).r,s=smoothstep(.42,.75,n),b=pow(1.-v,1.3);vec3 c=mix(vec3(.10,.50,1.),vec3(.85,1.,1.),s)*(s+.35)*b*flare*(.45+.75*pow(1.-nv,1.2));gl_FragColor=vec4(c*1.3,b*flare*.22*(1.-uLamp));}'},f));ring.position.y=.04;ring.renderOrder=3;col.renderOrder=6;ring.frustumCulled=col.frustumCulled=false;g.add(ring,col);q=api.spot={g,f}}
  if(q.g.parent!==parent)parent.add(q.g);q.g.position.set(x,y,z);q.g.visible=true;q.f.value=1;q.g.updateMatrixWorld(true)},
 frame(dt){for(const w of all)w.f.value+=(w.goal-w.f.value)*(1-exp(-dt*(w.goal>w.f.value?9:3.2)));const q=api.spot;if(q&&q.g.visible){q.f.value=max(0,q.f.value-dt/1.05);if(q.f.value<=0)q.g.visible=false}}}
return api}
