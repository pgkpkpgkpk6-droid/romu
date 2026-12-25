// What his boots and his blade do to the meadow: blades of grass, a petal now and then, a breath of dust. Own drawing. One picture for all of it, moved by the graphics chip; nothing is drawn while nothing flies.
window.makeSteps=function({T,scene,H,road}){
const {sin,cos,random,max,min,hypot,PI,sqrt}=Math,N=260,rr=(a,b)=>a+(b-a)*random()
const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3])
const at=(k,n)=>{const e=new T.InstancedBufferAttribute(new Float32Array(N*n),n);e.setUsage(T.DynamicDrawUsage);g.setAttribute(k,e);return e},P=at('p',3),V=at('v',3),Q=at('q',4),C=at('c',4);for(let i=0;i<N;i++)Q.setXYZW(i,-99,1,0,0)
// q: born, how long, size, kind (0 blade, 1 dust, 2 petal) | c: colour and turn
const m=new T.ShaderMaterial({uniforms:{now:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec3 p,v;attribute vec4 q,c;uniform float now;varying vec2 u;varying vec4 k;varying vec3 col;
mat3 turn(vec3 a,float t){float s=sin(t),w=cos(t),o=1.-w;return mat3(o*a.x*a.x+w,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+w,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+w);}
void main(){float t=now-q.x,a=t/q.y;u=position.xy;col=c.rgb;k=vec4(a,q.w,c.w,0.);if(a<0.||a>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 w;if(q.w>.5&&q.w<1.5){float e=1.-exp(-3.2*t);w=p+v*e*.34+vec3(0.,.10*t,0.);vec4 s=viewMatrix*vec4(w,1.);float z=q.z*(.55+1.1*sqrt(a));float r=c.w*6.28+t*.5;s.xy+=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy*z;gl_Position=projectionMatrix*s;return;}
 float d=q.w>1.5?2.6:1.5,e=(1.-exp(-d*t))/d;w=p+vec3(v.x,0.,v.z)*e+vec3(.10,0.,.05)*t*t;w.y=max(p.y,p.y+(q.w>1.5?v.y*e-.55*t*t:v.y*t-3.6*t*t));float still=step(w.y,p.y+.001)*step(.12,t);
 vec3 ax=normalize(vec3(c.w-.5,.4+c.w*.5,.7-c.w));vec3 o=turn(ax,(c.w*9.+t*(9.+c.w*8.))*(1.-still))*vec3(position.x*q.z*(q.w>1.5?.62:.17),position.y*q.z,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w+o+vec3(0.,.02,0.),1.);}`,
 fragmentShader:`varying vec2 u;varying vec4 k;varying vec3 col;void main(){float a=k.x;if(k.y>.5&&k.y<1.5){float r=length(u),f=smoothstep(1.,.10,r)*.40*(1.-a)*smoothstep(0.,.10,a);if(f<.004)discard;gl_FragColor=vec4(col,f);return;}
 float w=k.y>1.5?1.-smoothstep(.72,1.,length(u*vec2(1.,.86)+vec2(0.,.1))):step(abs(u.x),1.-pow(max(0.,u.y),1.6));float f=w*(1.-smoothstep(.72,1.,a));if(f<.02)discard;gl_FragColor=vec4(col*(.86+.22*u.y),f);}`})
const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=11;mesh.visible=false;scene.add(mesh)
let n=0,now=0,last=-9,dirty=false,from=N,to=-1
const GREEN=[[.66,1.02,.26],[.80,1.16,.36],[1.00,1.26,.52],[.52,.90,.24]],PETAL=[[1.25,1.2,1.2],[1.3,.84,.98],[.92,.98,1.3],[1.3,1.12,.62]],EARTH=[1.06,.95,.72],HAZE=[1.08,1.14,.88]
function put(kind,x,y,z,vx,vy,vz,size,life,c){const i=n;n=(n+1)%N;P.setXYZ(i,x,y,z);V.setXYZ(i,vx,vy,vz);Q.setXYZW(i,now+random()*.03,life,size,kind);C.setXYZW(i,c[0],c[1],c[2],random());last=max(last,now+life);dirty=true}
const bare=(x,z)=>road&&road(x,z)<1.25
const pick=a=>a[random()*a.length|0]
return {
 // a shoe comes down or pushes off: dx dz the way he goes, k how hard
 foot(x,z,dx,dz,k=1){const y=H(x,z),b=bare(x,z);for(let i=0,e=b?0:3+(random()*3|0);i<e;i++)put(0,x+rr(-.07,.07),y+.03,z+rr(-.07,.07),-dx*rr(.4,1.5)*k+rr(-.6,.6),rr(1.7,2.9)*min(1.25,k),-dz*rr(.4,1.5)*k+rr(-.6,.6),rr(.065,.115),rr(.62,.92),pick(GREEN));for(let i=0,e=b?3:1;i<e;i++)put(1,x+rr(-.05,.05),y+.05,z+rr(-.05,.05),-dx*rr(.6,1.5)*k,rr(.1,.4),-dz*rr(.6,1.5)*k,rr(.15,.26)*(b?1.25:1),rr(.45,.70),b?EARTH:HAZE)},
 // he comes down from a height, stamps, or his blade goes round in the grass: all round, r how wide
 ring(x,z,k=1,r=.25){const b=bare(x,z);for(let i=0,e=Math.round((b?4:15)*k);i<e;i++){const a=random()*2*PI,s=sin(a),c=cos(a),X=x+s*r*rr(.6,1.1),Z=z+c*r*rr(.6,1.1);put(random()<.12&&!b?2:0,X,H(X,Z)+.04,Z,s*rr(.6,2.2)*k,rr(2.0,3.5)*min(1.25,k),c*rr(.6,2.2)*k,rr(.065,.12),rr(.75,1.15),b?EARTH:random()<.12?pick(PETAL):pick(GREEN))}for(let i=0,e=Math.round(7*k);i<e;i++){const a=(i+random()*.6)/e*2*PI,s=sin(a),c=cos(a),X=x+s*r,Z=z+c*r;put(1,X,H(X,Z)+.07,Z,s*rr(1.4,2.6)*k,.2,c*rr(1.4,2.6)*k,rr(.24,.40),rr(.50,.80),b?EARTH:HAZE)}},
 frame(dt){now+=dt;m.uniforms.now.value=now;if(dirty){P.needsUpdate=V.needsUpdate=Q.needsUpdate=C.needsUpdate=true;dirty=false}mesh.visible=now<last+.05;if(now>600&&!mesh.visible){for(let i=0;i<N;i++)Q.setX(i,-99);now=0;last=-9;dirty=true}},
 warm(on){mesh.visible=on},mesh}}
