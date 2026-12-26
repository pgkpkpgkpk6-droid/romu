// Open field map. Everything here is generated in code: there is no model or picture to download.
// Units are metres. x = right, z = towards the camera at the start, y = up. Water level is y = 0.
window.makeMeadow=function({T,s,cam,sky,sun,veilA,veilB,sharpness}){
const {sin,cos,abs,max,min,hypot,floor,exp,sqrt,PI}=Math
const V=T.Vector3,C=T.Color
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
let seed=20;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const rr=(a,b)=>a+(b-a)*R()
const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function noise(x,z){const i=floor(x),j=floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
const fbm=(x,z)=>.5*noise(x,z)+.27*noise(x*2.1+7,z*2.1)+.15*noise(x*4.3,z*4.3+3)+.08*noise(x*8.7+1,z*8.7)
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}

/* ---------------- layout ---------------- */
// Each river piece: x1 z1 x2 z2 half-width
const rivers=[[22,-37,15,-25,5.4],[15,-25,7,-13,4.4],[7,-13,5,0,4.2],[5,0,12,11,4.4],[12,11,30,18,4.8],[30,18,62,20,5.4],[62,20,140,24,6],
 [12,-22,1,-38,3.6],[1,-38,-2,-62,3.6],[-2,-62,-9,-96,4],[-9,-96,-2,-150,5]]
const roads=[[0,60,-1,40],[-1,40,-5,24],[-5,24,-5,8],[-5,8,-2,-5],[-2,-5,14,-5],[14,-5,24,-10],[24,-10,34,-20],[24,-10,40,-4],[-5,8,-15,-8],[-15,-8,-20,-20],[-20,-20,-27,-31],[-27,-31,-33,-40]]
const segment=(x,z,a)=>{const dx=a[2]-a[0],dz=a[3]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return [hypot(x-a[0]-dx*t,z-a[1]-dz*t),t]}
function river(x,z){const w=1.5*(noise(x*.16,z*.16)-.5);let d=1e9;for(const a of rivers)d=min(d,segment(x,z,a)[0]-a[4]);return d+w}
function road(x,z){let d=max(0,hypot(x-arena.x,z-arena.z)-arena.r+2.6);for(const a of roads)d=min(d,segment(x,z,a)[0]);return d+1.1*(noise(x*.3,z*.3)-.5)}
const arena={x:39,z:-13,r:9.5}
const plateaus=[{x:42,z:-66,a:33,b:30,top:12.4,k:1},{x:-42,z:-54,a:31,b:27,top:9.5,k:2},{x:4,z:-128,a:52,b:22,top:13,k:3}]
// Metres inside (+) or outside (-) the edge of a plateau
function inside(p,x,z){const u=(x-p.x)/p.a,v=(z-p.z)/p.b,d=(u*u*u*u+v*v*v*v)**.25,w=.085*(fbm(x*.07+p.k*9,z*.07)-.5)*2+.03*(noise(x*.3,z*.3)-.5);return (1-d-w)*min(p.a,p.b)}
// The ramp up to the windmills
const ramp=[[-15,-8,-20,-20,1.4,3.2],[-20,-20,-27,-31,3.2,7.6],[-27,-31,-33,-40,7.6,9.6]]
const bridge={x0:-2.4,x1:13.4,z:-5,half:1.75}
function raw(x,z){
 let h=max(.75,1.25+2.6*(fbm(x*.02+5,z*.02)-.47)+.5*(noise(x*.11,z*.11)-.5)+1.5*step(20,48,z))
 h+=step(58,120,abs(x))*(3+13*fbm(x*.022,z*.022+4))+step(-84,-140,z)*(2+11*fbm(x*.02,z*.02))+step(62,92,z)*(5+9*fbm(x*.03,z*.03))
 h=mix(-1.7,h,step(-1.9,2.7,river(x,z)))
 for(const p of plateaus){const d=inside(p,x,z);if(d>-1)h=mix(h,p.top+1.1*(fbm(x*.06,z*.06)-.5)+step(4,20,d)*.7,step(-.5,.5,d))}
 h=mix(1.75,h,step(arena.r-1,arena.r+6,hypot(x-arena.x,z-arena.z)))
 let d=1e9,y=0;for(const a of ramp){const [q,t]=segment(x,z,a);if(q<d){d=q;y=mix(a[4],a[5],t)}}
 if(d<8)h=mix(y,h,step(2.3,6.5,d))
 for(const [ex,q] of [[bridge.x0,1],[bridge.x1,-1]]){const u=(ex-x)*q,k=step(-2.2,.2,u)*step(7,1.8,hypot(max(0,u-1),z-bridge.z));h=mix(h,1.17,k)}
 return h
}
// 1 m grid where people walk, coarser outside
const axis=(a,b,far0,far1)=>{const o=[];let v=a;for(let k=1;v>far0;k*=1.25){v-=max(1.2,k);o.unshift(max(far0,v))}for(v=a;v<=b;v++)o.push(v);v=b;for(let k=1;v<far1;k*=1.25){v+=max(1.2,k);o.push(min(far1,v))}return o}
const N=128,X0=-64,Z0=-68,grid=new Float32Array((N+1)*(N+1))
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)grid[j*(N+1)+i]=raw(X0+i,Z0+j)
const deck=x=>{const t=clamp((x-bridge.x0)/(bridge.x1-bridge.x0));return 1.15+1.35*sin(PI*t)}
function land(x,z){
 if(x<X0||x>=X0+N||z<Z0||z>=Z0+N)return raw(x,z)
 const a=x-X0,b=z-Z0,i=floor(a),j=floor(b),f=a-i,g=b-j,n=j*(N+1)+i
 return f+g<1?grid[n]+(grid[n+1]-grid[n])*f+(grid[n+N+1]-grid[n])*g:grid[n+N+2]+(grid[n+N+1]-grid[n+N+2])*(1-f)+(grid[n+1]-grid[n+N+2])*(1-g)
}
const onBridge=(x,z)=>x>bridge.x0&&x<bridge.x1&&abs(z-bridge.z)<bridge.half
const H=(x,z)=>onBridge(x,z)?max(land(x,z),deck(x)):land(x,z)
const solid=[] // x z radius
const cells=new Map(),addSolid=(x,z,q)=>{solid.push([x,z,q]);for(let i=floor((x-q-1)/4);i<=floor((x+q+1)/4);i++)for(let j=floor((z-q-1)/4);j<=floor((z+q+1)/4);j++){const k=i*999+j;cells.has(k)||cells.set(k,[]);cells.get(k).push([x,z,q])}}
function allowed(x,z){
 if(abs(x)>56||z>55||z<-60)return false
 if(onBridge(x,z))return abs(z-bridge.z)<bridge.half-.42
 const h=land(x,z);if(h<.12)return false
 const c=cells.get(floor(x/4)*999+floor(z/4));if(c)for(const o of c)if(hypot(x-o[0],z-o[1])<o[2])return false
 return abs(land(x+.45,z)-land(x-.45,z))<.95&&abs(land(x,z+.45)-land(x,z-.45))<.95
}

/* ---------------- shared look ---------------- */
const day=(()=>{const u=()=>({value:new V(1,1,1)});return {lit:u(),shade:u(),mid:u(),air:u(),night:{value:0}}})() // the hour: what it does to things in the light, in the shade, between, and to the far air
const toSun=new V(-.5,.78,.42).normalize(),U={blast:{value:new T.Vector4(0,0,0,0)},wakeL:{value:new T.Vector4(0,0,1,0)},wakeK:{value:0},slitL:{value:[...Array(8)].map(()=>new T.Vector4(999,999,999.1,999))},slitK:{value:0},dusk:{value:0},sunMap:{value:null},sunM:{value:new T.Matrix4()},sunK:{value:0},lamp:{value:new T.Vector4()},time:{value:0},reach:{value:1},hero:{value:new V()},toSun:{value:toSun},veilA,veilB}
const uniforms=o=>({blast:U.blast,wakeL:U.wakeL,wakeK:U.wakeK,slitL:U.slitL,slitK:U.slitK,dusk:U.dusk,sunMap:U.sunMap,sunM:U.sunM,sunK:U.sunK,lamp:U.lamp,time:U.time,reach:U.reach,hero:U.hero,toSun:U.toSun,dayL:day.lit,dayS:day.shade,dayM:day.mid,dayF:day.air,dayN:day.night,veilA,veilB,...o})
const AIR=`
uniform float time,dusk;uniform vec3 hero,toSun,dayL,dayS,dayM,dayF;uniform float dayN;uniform vec4 lamp;
vec3 air(vec3 c,vec3 p){c=c*mix(vec3(1.),vec3(.30,.27,.44),dusk);if(lamp.w>.001){vec3 q=lamp.xyz-p;c+=(c*1.3+.05)*vec3(1.6,.62,.16)*lamp.w/(1.+.16*dot(q,q));}float d=distance(p,cameraPosition);float f=1.-exp(-pow(d*.0062,1.5));return mix(c,mix(vec3(.60,.82,.98),vec3(.74,.90,.99),clamp(p.y*.02,0.,1.))*mix(vec3(1.),vec3(.25,.24,.44),dusk)*dayF,f*.88);}
vec3 toon(vec3 c,float l){float a=smoothstep(.02,.20,l);return mix(c*vec3(.50,.62,.80)*dayS,c*vec3(1.05,1.04,.98)*dayL,a)+c*dayL*.10*smoothstep(.55,.85,l);}`
const CAST=`
uniform highp sampler2D sunMap;uniform mat4 sunM;uniform float sunK;
float sunFar(vec2 u){return dot(texture2D(sunMap,u),(255./256.)/vec4(16777216.,65536.,256.,1.));}
vec3 castSoft(vec3 p){if(sunK<.5)return vec3(1.);vec3 q=(sunM*vec4(p,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return vec3(1.);
 float z=q.z-.0015;vec2 g=q.xy*1024.-.5,f=fract(g);g=(floor(g)+.5)/1024.;const float e=1./1024.;
 float s=mix(mix(step(z,sunFar(g)),step(z,sunFar(g+vec2(e,0.))),f.x),mix(step(z,sunFar(g+vec2(0.,e))),step(z,sunFar(g+vec2(e,e))),f.x),f.y);
 return mix(vec3(.46,.62,.74),vec3(1.),s);}
vec3 castHard(vec3 p){if(sunK<.5)return vec3(1.);vec3 q=(sunM*vec4(p,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return vec3(1.);return mix(vec3(.46,.62,.74),vec3(1.),step(q.z-.0015,sunFar(q.xy)));}`
const BLOWN=`
uniform vec4 blast,wakeL,slitL[8];uniform float wakeK,slitK;
vec3 blown(vec2 o){vec2 p=vec2(0.);float low=0.,mow=1.;
 if(blast.w>.01){vec2 e=o-blast.xy;float r=length(e),k=blast.w*smoothstep(blast.z,blast.z-2.2,r)*smoothstep(9.,2.,r);p+=e/max(r,.05)*k;low=max(low,k);}
 if(wakeK>.01){vec2 a=wakeL.xy,b=wakeL.zw-a;float h=clamp(dot(o-a,b)/max(dot(b,b),.01),0.,1.);vec2 e=o-a-b*h;float r=length(e),k=wakeK*smoothstep(1.6,.1,r);p+=(e/max(r,.05)*.8+normalize(b+.001)*.6)*k;low=max(low,k*.85);}
 if(slitK>.01)for(int i=0;i<8;i++){vec2 a=slitL[i].xy,b=slitL[i].zw-a;float h=clamp(dot(o-a,b)/max(dot(b,b),.01),0.,1.);mow=min(mow,smoothstep(.12,.46,length(o-a-b*h)));}
 return vec3(p,(1.-.70*min(low,1.))*mix(1.,mix(.20,1.,mow),min(1.,slitK)));}`
const VEIL=`
uniform vec4 veilA;uniform float veilB;
void veil(){float gap=1./gl_FragCoord.w;if(gap<veilB){float hide=.9*(1.-smoothstep(.6,1.,length((gl_FragCoord.xy-veilA.xy)/veilA.zw)));hide=max(hide,1.-smoothstep(1.,2.4,gap));if(hide>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;}}`
const LEAFVEIL=VEIL.replace('smoothstep(.6,1.,length','smoothstep(.9,1.9,length').replace('.9*(1.-','1.03*(1.-').replace('smoothstep(1.,2.4,gap)','smoothstep(2.6,5.6,gap)')
const root=new T.Group();s.add(root)
const show=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.matrixAutoUpdate=false;root.add(m);return m}

/* ---------------- small textures ---------------- */
const pic=(ctx,rep)=>{const t=new T.CanvasTexture(ctx.canvas);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
// Four independent smooth noises in one tile
const noiseTex=(()=>{const n=128,d=new Uint8Array(n*n*4),w=(x,y,f,o)=>{const i=floor(x*f),j=floor(y*f),a=x*f-i,b=y*f-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(p,r)=>hash((p%f)+o*77,(r%f)+o*31);return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let c=0;c<4;c++)d[(y*n+x)*4+c]=255*(.55*w(x/n,y/n,4,c)+.3*w(x/n,y/n,9,c+4)+.15*w(x/n,y/n,21,c+8))
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})()
// Painted turf: grey detail that multiplies the field colour
const turfTex=(()=>{const n=512,g=canvas(n,n);g.fillStyle='#8a8a8a';g.fillRect(0,0,n,n);g.lineCap='round'
 for(let i=0;i<5200;i++){const x=R()*n,y=R()*n,l=rr(7,20),a=-PI/2+rr(-.5,.5),v=floor(rr(98,178));g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=rr(1.5,4);for(const ox of [0,-n,n])for(const oy of [0,-n,n]){if(x+ox<-24||x+ox>n+24||y+oy<-24||y+oy>n+24)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+cos(a)*l,y+oy+sin(a)*l);g.stroke()}}
 return pic(g,true)})()
// Cut stone: tall slabs with dark cracks and a light top edge
const rockTex=(()=>{const n=256,g=canvas(n,n),im=g.createImageData(n,n),pt=[];for(let i=0;i<34;i++)pt.push([R(),R(),R()])
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=9,b=9,q=null,qy=0;const u=x/n+.02*sin(y*.12),v=y/n
  for(const p of pt){let dx=abs(u-p[0]);dx=min(dx,1-dx);let dy=v-p[1];dy-=Math.round(dy);const d=hypot(dx*1.6,dy*1.05);if(d<a){b=a;a=d;q=p;qy=dy}else if(d<b)b=d}
  const crack=step(.0,.03,b-a),c=(.80+.20*q[2]-.42*qy)*mix(.66,1,crack)*(.97+.06*hash(x>>1,y>>2)),k=(y*n+x)*4
  im.data[k]=clamp(c*.93)*255;im.data[k+1]=clamp(c*.96)*255;im.data[k+2]=clamp(c)*255;im.data[k+3]=255}
 g.putImageData(im,0,0);return pic(g,true)})()
// A spray of leaves: red = light, alpha = shape
const leafTex=(()=>{const n=256,g=canvas(n,n);for(let i=0;i<64;i++){const u=i/64,a=R()*6.28,d=94*sqrt(R()),x=n/2+cos(a)*d,y=n/2+sin(a)*d*.92,v=floor(110+95*u+rr(-22,22));g.save();g.translate(x,y);g.rotate(a+rr(-.9,.9));g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(-19,0);g.quadraticCurveTo(-2,-14,21,0);g.quadraticCurveTo(-2,14,-19,0);g.fill();g.restore()}
 return pic(g)})()
const flowerTex=(()=>{const g=canvas(512,128),kinds=[['#ffffff','#ffd23f',9],['#ff9fc4','#fff0a8',6],['#ffe14d','#ff9a2e',7],['#a9b8ff','#fff6c4',6]]
 kinds.forEach(([petal,core,num],k)=>{const heads=[[64,34,21],[34,58,15],[95,62,16]]
  g.lineWidth=4;g.strokeStyle='#5da83a';for(const [x,y] of heads){g.beginPath();g.moveTo(k*128+x,y);g.quadraticCurveTo(k*128+64,96,k*128+64,128);g.stroke()}
  for(const [x,y,q] of heads){g.save();g.translate(k*128+x,y);g.scale(1,.8);for(let i=0;i<num;i++){g.rotate(6.2832/num);g.fillStyle=petal;g.beginPath();g.ellipse(q*.62,0,q*.52,q*(num>7?.2:.36),0,0,7);g.fill()}g.fillStyle=core;g.beginPath();g.arc(0,0,q*.3,0,7);g.fill();g.restore()}})
 return pic(g)})()

/* ---------------- trees: places first, because their shade is painted into the ground ---------------- */
const free=(x,z,q)=>hypot(x-arena.x,z-arena.z)>arena.r+2.5&&river(x,z)>q&&road(x,z)>q+.6&&!onBridge(x,z)
const trees=[[-6.6,21,1.32,0],[13,34,1.05,0],[-17,30,1.2,1],[-12,2,1.05,1],[21,3,1.1,0],[30,-2,1.25,1],[-25,16,1.3,0],[17,42,1.15,1],[-30,32,1.35,1],[33,30,1.2,0],[1.5,-20,.95,0],[-9,-26,1.1,1],[30,-27,1,0],[42,6,1.3,1],[-38,2,1.3,0],[-3,-34,1,1],[-26,-6,1.1,0]]
for(let i=0;i<900&&trees.length<128;i++){const x=rr(-88,92),z=rr(-120,60),edge=step(34,60,abs(x))+step(-24,-60,z);if(R()>.12+.8*edge)continue
 if(!free(x,z,2.6)||trees.some(t=>hypot(t[0]-x,t[1]-z)<4.6))continue
 if(plateaus.some(p=>abs(inside(p,x,z))<2.6))continue
 if(abs(x)<13&&z>26||hypot(x-20.5,z+71)<14||x>9&&x<30&&z<-46&&z>-62||hypot(x+21.5,z+38)<8||hypot(x+38,z+45)<6||ramp.some(a=>segment(x,z,a)[0]<5))continue
 trees.push([x,z,rr(.85,1.5),floor(R()*2)])}
const bushes=[];for(let i=0;i<2400&&bushes.length<190;i++){const x=rr(-66,66),z=rr(-66,56);const nearWall=plateaus.some(p=>{const d=inside(p,x,z);return d<-2.2&&d>-5}),shore=river(x,z),bank=shore>1.4&&shore<3.4
 if(!(nearWall||bank&&R()<.35||R()<.05)||!free(x,z,1.3)||abs(x)<6&&z>30||ramp.some(a=>segment(x,z,a)[0]<4))continue;bushes.push([x,z,rr(.5,1.15)])}
const rocks=[[10,24,1.5],[-13,24,1.9],[11.5,-14,1.4],[-2,-14,1.2],[18,-20,1.6],[27,-31,2.2],[17,-35,1.8],[29,-36,2.6],[1,13,1.1]]
for(let i=0;i<700&&rocks.length<62;i++){const x=rr(-60,60),z=rr(-60,54),d=river(x,z);if(!(d>-.6&&d<1.6&&R()<.6||R()<.05&&d>2)||road(x,z)<2||hypot(x-arena.x,z-arena.z)<arena.r+2||onBridge(x,z)||hypot(x+4,z-40)<12)continue;rocks.push([x,z,rr(.35,1.15)])}

/* ---------------- ground ---------------- */
// red = path, green = damp shore, blue = shade, alpha = light or dark patches of grass
const M=384,mx0=-70,mz0=-72,msize=140,mask=new Uint8Array(M*M*4),shade=new Float32Array(M*M)
const blot=(x,z,a,b,k)=>{const q=M/msize,cx=(x-mx0)*q,cz=(z-mz0)*q,ra=a*q,rb=b*q;for(let j=max(0,floor(cz-rb));j<min(M,cz+rb);j++)for(let i=max(0,floor(cx-ra));i<min(M,cx+ra);i++){const d=hypot((i-cx)/ra,(j-cz)/rb);if(d<1){const n=j*M+i;shade[n]=max(shade[n],k*step(1,.62,d+.22*(noise(i*.35,j*.35)-.5)))}}}
for(const [x,z,k] of trees)blot(x+1.9*k,z-1.6*k,3.2*k,2.9*k,1)
for(const [x,z,k] of bushes)blot(x+.45*k,z-.4*k,1.3*k,1.2*k,.8)
for(const [x,z,k] of rocks)blot(x+.4*k,z-.3*k,1.15*k,1.05*k,.7)
blot(-20.4,-39.2,5,5,1)
for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=mx0+(i+.5)*msize/M,z=mz0+(j+.5)*msize/M,k=(j*M+i)*4,d=river(x,z)
 mask[k]=255*step(1.55,.75,road(x,z))*step(.2,1.4,d);mask[k+1]=255*clamp(.5-d*.16);mask[k+2]=255*shade[j*M+i];mask[k+3]=255*clamp((fbm(x*.055+9,z*.055)-.24)*1.9)}
const maskTex=new T.DataTexture(mask,M,M,T.RGBAFormat);maskTex.magFilter=T.LinearFilter;maskTex.minFilter=T.LinearFilter;maskTex.needsUpdate=true
const FIELD=`uniform sampler2D maskMap;
vec4 marks(vec2 p){return texture2D(maskMap,(p-vec2(${mx0}.,${mz0}.))/${msize}.);}
vec3 turfWeight(vec4 m,float w){vec3 c=mix(vec3(.31,.62,.13),vec3(.60,.83,.19),clamp(m.a*.85+.18*w,0.,1.));return mix(c,c*vec3(.44,.62,.62),m.b*.82);}
vec3 turf(vec4 m,vec2 p){return turfWeight(m,.5+.5*sin(p.x*.13-p.y*.09+sin(p.y*.11)*1.4));}
float gust(vec2 p){float a=sin(dot(p,vec2(.21,.13))-time*1.25+1.7*sin(p.y*.07+time*.17));return smoothstep(.35,1.,a);}`
{
 const xs=axis(-64,64,-190,190),zs=axis(-68,60,-190,96),pos=[],nor=[],idx=[]
 for(const z of zs)for(const x of xs){pos.push(x,land(x,z),z);const e=.6,n=new V(raw(x-e,z)-raw(x+e,z),2*e,raw(x,z-e)-raw(x,z+e)).normalize();nor.push(n.x,n.y,n.z)}
 const w=xs.length;for(let j=0;j<zs.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;idx.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(new T.BufferAttribute(new Uint32Array(idx),1))
 show(g,new T.ShaderMaterial({uniforms:uniforms({maskMap:{value:maskTex},turfMap:{value:turfTex},noiseMap:{value:noiseTex},rockMap:{value:rockTex}}),
 vertexShader:'varying vec3 wp,nn;void main(){wp=position;nn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:AIR+CAST+FIELD+`uniform sampler2D turfMap,noiseMap,rockMap;varying vec3 wp,nn;
 void main(){vec2 p=wp.xz;vec4 m=marks(p);vec3 n=normalize(nn);
  float far=smoothstep(12.,46.,distance(wp,cameraPosition));
  float d=mix(texture2D(turfMap,p*.21).r,texture2D(turfMap,p*.047+.3).r,far*.75);
  float big=texture2D(noiseMap,p*.021).g;
  vec3 c=turf(m,p)*(.52+.88*d);
  c=mix(c,c*vec3(1.24,1.16,.86),smoothstep(.52,.74,big)*.55);
  c+=vec3(.10,.10,.02)*gust(p)*(1.-m.b);
  float grit=texture2D(noiseMap,p*.33).r;
  vec3 dirt=mix(vec3(.80,.68,.45),vec3(.93,.84,.62),grit)*(.86+.24*d);dirt=mix(dirt,dirt*vec3(.55,.60,.74),m.b*.8);
  c=mix(c,dirt,smoothstep(.34,.62,m.r+(grit-.5)*.55));
  float shore=smoothstep(.44,.58,m.g+(grit-.5)*.12);
  c=mix(c,mix(vec3(.74,.70,.54),vec3(.35,.50,.52),smoothstep(.12,-.5,wp.y)),shore);
  vec3 stone=texture2D(rockMap,vec2(p.x+p.y,wp.y)*.16).rgb*vec3(.66,.70,.72);
  c=mix(stone,c,smoothstep(.55,.72,n.y));
  float l=dot(n,toSun);c*=mix(vec3(.60,.72,.86)*dayS,vec3(1.04)*dayL,smoothstep(.25,.62,l));c*=castSoft(wp);
  gl_FragColor=vec4(air(c,wp),1.);}`})).frustumCulled=false
}

/* ---------------- plain solid things: castle, bridge, mills, cliffs, trunks ---------------- */
const solidMat=(tex,extra={})=>new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:uniforms({map:{value:tex||null},...extra}),
 vertexShader:`varying vec3 wp,nn,tint;varying vec2 st;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
 #endif
 p=modelMatrix*p;n=mat3(modelMatrix)*n;wp=p.xyz;nn=n;tint=color;st=uv;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:AIR+CAST+VEIL+(tex?'uniform sampler2D map;':'')+`varying vec3 wp,nn,tint;varying vec2 st;void main(){veil();vec3 n=normalize(nn);vec3 c=tint;${tex?'c*=.30+.86*texture2D(map,st).rgb;':''}
 float l=dot(n,toSun);c=toon(c,l)+c*vec3(.05,.07,.10)*dayM*max(0.,n.y);if(l>.02)c*=castSoft(wp);c=air(c,wp);/* windows light up at night */if(dayN>.02){float w=step(distance(tint,vec3(.3333,.3804,.4980)),.012)+step(distance(tint,vec3(.3569,.4196,.5255)),.012);c=mix(c,vec3(1.,.78,.40),w*dayN*.92*(1.-dusk));}gl_FragColor=vec4(c,1.);}`})
class Heap{ // merges simple shapes into one mesh
 constructor(){this.p=[];this.n=[];this.c=[];this.t=[]}
 add(geo,color,m,uvk=1){const g=geo.index?geo.toNonIndexed():geo,a=g.attributes.position,b=g.attributes.normal,t=g.attributes.uv,q=new V(),nm=new T.Matrix3().getNormalMatrix(m),c=new C(color)
  for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(m);this.p.push(q.x,q.y,q.z);q.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();this.n.push(q.x,q.y,q.z);this.c.push(c.r,c.g,c.b);this.t.push(t?t.getX(i)*uvk:0,t?t.getY(i)*uvk:0)}return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.t,2));return g}
}
const at=(x,y,z,sx=1,sy=sx,sz=sx,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V(sx,sy,sz))
const cube=new T.BoxGeometry(1,1,1),cyl=(a,b,n=10)=>new T.CylinderGeometry(a,b,1,n,1),cone=(n=12)=>new T.ConeGeometry(1,1,n,1)
const plain=solidMat()

/* cliffs: a jointed wall set just outside every plateau edge */
{
 const h=new Heap(),cols=[new C(0xb4bcc4),new C(0x9fabb8),new C(0xc6c4ba)],grass=new C(0x74b83a),P=[],Nn=[],Cc=[],Tt=[],q=new V(),e1=new V(),e2=new V(),side=new V()
 const tri=(a,b,c,ca,cb,cc)=>{e1.subVectors(b.p,a.p);e2.subVectors(c.p,a.p);q.crossVectors(e1,e2).normalize();if(q.x*side.x+q.z*side.z+q.y*.35<0)q.negate();for(const [o,k] of [[a,ca],[b,cb],[c,cc]]){P.push(o.p.x,o.p.y,o.p.z);Nn.push(q.x,q.y,q.z);Cc.push(k.r,k.g,k.b);Tt.push(o.u,o.v)}}
 for(const pl of plateaus){
  const ring=[];for(let i=0;i<720;i++){const a=i/720*6.28319,ux=cos(a),uz=sin(a);let lo=5,hi=70;for(let k=0;k<18;k++){const m=(lo+hi)/2;inside(pl,pl.x+ux*m,pl.z+uz*m)>0?lo=m:hi=m}ring.push([pl.x+ux*lo,pl.z+uz*lo])}
  const line=[ring[0]];for(const p of ring){const l=line[line.length-1];if(hypot(p[0]-l[0],p[1]-l[1])>1.5)line.push(p)}
  const rows=8,col=[],n=line.length;let u=0
  for(let i=0;i<n;i++){const a=line[(i+n-1)%n],b=line[(i+1)%n],p=line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),ox=dz/l,oz=-dx/l // outward
   u+=hypot(p[0]-a[0],p[1]-a[1]);const low=land(p[0]+ox*3,p[1]+oz*3),top=land(p[0]-ox*1.1,p[1]-oz*1.1)+.12,c=[]
   for(let j=0;j<=rows;j++){const t=j/rows,y=mix(low-1.2,top,t),slab=floor(noise(u*.22,j*.55+pl.k*8)*4)/3,out=.35+(1-t)**1.6*2.2+1.7*(slab-.35)*sin(PI*min(1,t*1.02+.1))
    c.push({p:new V(p[0]+ox*out+rr(-.12,.12),y+(j&&j<rows?rr(-.35,.35):0),p[1]+oz*out+rr(-.12,.12)),u:u/7,v:y/7})}
   c.x=p[0];c.z=p[1];c.ox=ox;c.oz=oz;c.top=top;col.push(c)}
  for(let i=0;i<n;i++){const a=col[i],b=col[(i+1)%n];side.set(a.ox,0,a.oz);if(ramp.some(k=>segment(a.x,a.z,k)[0]<4.2))continue
   for(let j=0;j<rows;j++){const k=cols[floor(hash(i>>1,j*3+pl.k)*3)],moss=j===rows-1||hash(i,j+5)>.93?new C().copy(k).lerp(grass,.55):k
    tri(a[j],b[j],b[j+1],k,k,moss);tri(a[j],b[j+1],a[j+1],k,moss,moss)}
   // turf lip that hangs over the edge
   const lip=(c,o,y)=>({p:new V(c.x+c.ox*o,c.top+y,c.z+c.oz*o),u:0,v:.35}),dr=k=>-.35-.85*hash(k%n,pl.k*5)
   const A=[lip(a,-1.6,.1),lip(a,1,.12),lip(a,1.25,dr(i))],B=[lip(b,-1.6,.1),lip(b,1,.12),lip(b,1.25,dr(i+1))],lg=new C(0xa9dd4a)
   tri(A[0],A[1],B[1],lg,lg,lg);tri(A[0],B[1],B[0],lg,lg,lg);tri(A[1],A[2],B[2],lg,grass,grass);tri(A[1],B[2],B[1],lg,grass,lg)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setAttribute('uv',new T.Float32BufferAttribute(Tt,2))
 show(g,solidMat(rockTex))
}
/* loose rocks */
{
 const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new V().fromBufferAttribute(p,i),k=.8+.4*noise(v.x*2.3+9,v.y*2.3+v.z*3);p.setXYZ(i,v.x*k*1.15,v.y*k*.78,v.z*k)}g.computeVertexNormals()
 const c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=new C(0xc4c8cc).lerp(new C(0x86b84a),step(.45,.75,y)*.55);c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3))
 // standing stones round the boss ring, open towards the bridge
 const posts=[];for(let i=0;i<14;i++){const a=i/14*6.283+.22;if(cos(a)<-.62)continue;posts.push([arena.x+cos(a)*arena.r,arena.z+sin(a)*arena.r,rr(.8,1.1)])}
 const pm=new T.InstancedMesh(g,solidMat(rockTex),posts.length);posts.forEach(([x,z,k],i)=>{pm.setMatrixAt(i,at(x,land(x,z)+.9*k,z,k*.62,k*rr(1.9,2.7),k*.5,R()*6,rr(-.08,.08),rr(-.08,.08)));addSolid(x,z,.75*k)});pm.frustumCulled=false;root.add(pm)
 const m=new T.InstancedMesh(g,solidMat(rockTex),rocks.length);rocks.forEach(([x,z,k],i)=>{m.setMatrixAt(i,at(x,land(x,z)+.12*k,z,k*rr(.9,1.2),k*rr(.75,1.05),k,R()*6));if(k>.55)addSolid(x,z,k*.95+.2)});m.frustumCulled=false;root.add(m)
}
/* stone bridge */
{
 const h=new Heap(),L=bridge.x1-bridge.x0,cx=(bridge.x0+bridge.x1)/2,w=bridge.half,bricks=canvas(256,256);bricks.fillStyle='#8f8f8f';bricks.fillRect(0,0,256,256)
 for(let j=0;j<8;j++)for(let i=0;i<5;i++){const v=floor(rr(178,250));bricks.fillStyle=`rgb(${v},${v},${v})`;for(const o of [0,-256])bricks.fillRect(i*51.2+(j%2)*26+2+o,j*32+2,47,28)}
 const side=new T.Shape(),n=22;side.moveTo(-L/2,-1.6);for(let i=0;i<=n;i++){const x=mix(-L/2,L/2,i/n);side.lineTo(x,deck(cx+x)+.02)}side.lineTo(L/2,-1.6)
 for(let i=0;i<=16;i++){const a=PI*i/16;side.lineTo(cos(a)*4.6,-1.6+sin(a)*3.35)}side.closePath()
 const face=new T.ExtrudeGeometry(side,{depth:.45,bevelEnabled:false}),uv=face.attributes.uv,sand=0xd9d3c4
 for(const z of [-w-.35,w-.1])h.add(face,sand,at(cx,0,bridge.z+z),.32)
 for(let i=0;i<n;i++){const a=bridge.x0+L*i/n,b=bridge.x0+L*(i+1)/n,y0=deck(a),y1=deck(b),ang=Math.atan2(y1-y0,b-a),l=hypot(b-a,y1-y0),x=(a+b)/2,y=(y0+y1)/2
  h.add(cube,i%2?0xcfc8b6:0xdcd6c7,at(x,y-.09,bridge.z,l*1.02,.18,w*2+.1,0,0,ang),.6)
  for(const q of [-1,1]){h.add(cube,0xe2ddd0,at(x,y+.36,bridge.z+q*(w+.08),l*1.02,.72,.3,0,0,ang),.6);h.add(cube,0xf0ece0,at(x,y+.76,bridge.z+q*(w+.08),l*1.03,.13,.46,0,0,ang),.3)}}
 for(let i=0;i<14;i++){const a=PI*(i+.5)/14;for(const q of [-1,1])h.add(cube,i%2?0xeee9dc:0xcdc6b6,at(cx+cos(a)*4.85,-1.6+sin(a)*3.6,bridge.z+q*(w+.36),1.06,.62,.12,0,0,a+PI/2),.4)}
 for(const x of [bridge.x0+.2,bridge.x1-.2])for(const q of [-1,1]){h.add(cube,0xe2ddd0,at(x,deck(x)+.35,bridge.z+q*(w+.1),.72,1.8,.72),.5);h.add(cone(4),0xf0ece0,at(x,deck(x)+1.45,bridge.z+q*(w+.1),.62,.42,.62,PI/4))}
 show(h.geo(),solidMat(pic(bricks,true)))
}
/* castle on the right cliff */
{
 const h=new Heap(),wall=0xf6f1ea,shadeW=0xe1dce6,roof=0xe2566a,roof2=0xc93f5c,dark=0x55617f,gold=0xffd67a
 const windowOn=(x,y,z,k=1,ry=0)=>h.add(cube,dark,at(x,y,z,.55*k,1.25*k,.18,ry))
 const tower=(x,z,q,y,hh,rh,c=roof)=>{h.add(cyl(q,q*1.06,14),wall,at(x,y+hh/2,z,1,hh,1));h.add(cyl(q*1.22,q*1.02,14),shadeW,at(x,y+hh-.25,z,1,.7,1));for(let i=0;i<8;i++){const a=i*PI/4;h.add(cube,wall,at(x+cos(a)*q*1.14,y+hh+.3,z+sin(a)*q*1.14,.42,.5,.42,-a))}
  h.add(cone(14),c,at(x,y+hh+.3+rh/2,z,q*1.2,rh,q*1.2));h.add(cone(14),roof2,at(x,y+hh+.35,z,q*1.32,.7,q*1.32));h.add(cyl(.05,.05,5),gold,at(x,y+hh+rh+.7,z,1,1.6,1));h.add(cube,0x4fa0ee,at(x+.75,y+hh+rh+1.1,z,1.3,.6,.05))
  for(const f of [.35,.68])windowOn(x-.2,y+hh*f,z+q*1.0,.8)}
 const block=(x,z,w,d,y,hh,c=wall)=>{h.add(cube,c,at(x,y+hh/2,z,w,hh,d));for(let i=0;i<w/1.3;i++)for(const q of [-1,1])h.add(cube,c,at(x-w/2+.5+i*1.3,y+hh+.3,z+q*(d/2-.2),.65,.6,.4))}
 block(0,0,24,16,-2,7.5);block(0,-1,14,10,5,6.5);block(0,-2,8,7,11,6)
 h.add(cone(4),roof,at(0,19,-2,6.4,4.4,5.6,PI/4));h.add(cube,dark,at(0,1.2,8.05,3,4.2,.2));h.add(cyl(1.5,1.5,16),dark,at(0,3.3,8.05,1,.2,1,0,PI/2))
 for(const [x,z,q,y,hh,rh] of [[-12,8,2.1,-2,11,6],[12,8,2.1,-2,11,6],[-12,-8,2.1,-2,12,6],[12,-8,2.1,-2,12,6],[-7,4,1.7,3,13,6.5],[7,4,1.7,3,14,6.5],[-4,-5,1.5,9,13,7],[4,-5,1.8,9,17,8],[0,1,1.35,11,13,7.5],[-9.5,-3,1.3,4,15,6]])tower(x,z,q,y,hh,rh)
 for(let i=-4;i<=4;i++)if(i)windowOn(i*2.4,2.2,8.05);for(let i=-2;i<=2;i++)windowOn(i*2.6,8,4.05,.95)
 const m=show(h.geo(),plain);m.matrix.copy(at(20.5,13.6,-71,.84,.84,.84,-.12));m.matrixWorldNeedsUpdate=true;m.updateMatrixWorld(true)
}
/* windmills */
const sails=[]
{
 const body=new Heap(),arm=new Heap(),cream=0xf7efdf,wood=0x9a6a45,thatch=0xc9825a
 body.add(cyl(1.75,2.6,12),cream,at(0,4,0,1,8,1));for(const y of [.35,3,5.7,7.9])body.add(cyl(mix(2.68,1.86,y/8),mix(2.72,1.9,y/8),12),wood,at(0,y,0,1,.26,1))
 body.add(cone(12),thatch,at(0,9.5,0,2.35,3,2.35));body.add(cyl(2.3,1.9,12),0xb06f4c,at(0,8.1,0,1,.35,1));body.add(cube,0x6d4630,at(0,1.15,2.42,1.1,2.2,.3));body.add(cube,0x5b6b86,at(0,4.4,2.16,.8,1.1,.25));body.add(cube,0x5b6b86,at(0,6.7,1.86,.65,.8,.25));body.add(cyl(.2,.2,8),0x6d4630,at(0,8,2.3,1,1.9,1,0,PI/2))
 for(let i=0;i<4;i++){const a=i*PI/2+.4,r=(x,y,w,hh,c,z=0)=>arm.add(cube,c,new T.Matrix4().makeRotationZ(a).multiply(at(x,y,z,w,hh,.08)));r(0,3.1,.16,6.2,0x7d5236);for(let k=0;k<7;k++)r(.62,1.35+k*.75,1.25,.07,0x8a5d3e);r(1.2,3.6,.07,4.8,0x8a5d3e);r(.64,3.6,1.1,4.6,0xfbf6e8,-.03)}
 arm.add(cyl(.42,.42,10),0x6d4630,at(0,0,.1,1,.5,1,0,PI/2))
 const gb=body.geo(),ga=arm.geo(),place=(x,z,k,ry,y=raw(x,z))=>{const m=at(x,y-.3*k,z,k,k,k,ry),b=show(gb,plain);b.matrix.copy(m);b.updateMatrixWorld(true);const o=new T.Mesh(ga,plain);o.matrixAutoUpdate=false;root.add(o);sails.push([o,m.clone().multiply(at(0,8,3.1)),rr(.5,.8),R()*6]);if(abs(x)<60&&z>-66)addSolid(x,z,2.6*k+.35)}
 place(-21.5,-38,1.42,.45);place(-38,-45,1.15,.5);place(-14,-116,1.25,.1);place(-4,-122,1.15,0);place(7,-119,1.2,-.1);place(18,-124,1.05,-.1)
}
/* tree trunks and leaves */
{
 const trunk=new Heap(),bark=0x8a6248,limb=(a,b,r0,r1)=>{const d=new V().subVectors(b,a),l=d.length(),m=new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()),new V(1,l,1));trunk.add(cyl(r1,r0,8),bark,m)}
 limb(new V(0,-.4,0),new V(.12,1.3,.05),.42,.27);limb(new V(.12,1.2,.05),new V(-.1,2.9,0),.28,.2);limb(new V(-.02,2.2,0),new V(1.15,3.6,.3),.17,.09);limb(new V(-.05,2.4,0),new V(-1.25,3.7,-.2),.17,.08);limb(new V(-.1,2.7,0),new V(.1,4.4,-.5),.18,.08)
 const tg=trunk.geo(),near=trees.map(([x,z,k])=>[x,z,k]);const tm=new T.InstancedMesh(tg,plain,near.length);near.forEach(([x,z,k],i)=>{tm.setMatrixAt(i,at(x,raw(x,z),z,k,k,k,R()*6));if(abs(x)<60&&z>-64&&z<58)addSolid(x,z,.45*k+.18)});tm.frustumCulled=false;root.add(tm)
 const leafMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uniforms({map:{value:leafTex}}),
 vertexShader:`uniform float time;attribute vec3 heart;attribute vec4 card;varying vec2 st;varying vec3 wp,nn;varying float pick,low;
 void main(){vec4 c=modelMatrix*instanceMatrix*vec4(position,1.);float k=length(instanceMatrix[1].xyz);nn=normalize(mat3(instanceMatrix)*heart);
  c.xz+=.07*k*sin(time*1.3+c.x*.5+c.z*.7+position.y);vec4 v=viewMatrix*c;float a=card.w+.10*sin(time*1.1+position.x*3.+c.x);vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*card.xy;v.xy+=q*card.z*k;v.z+=card.z*k*.35;
  st=card.xy*.5+.5;wp=c.xyz;pick=fract(position.x*7.3+position.y*3.1+c.x);low=position.y;gl_Position=projectionMatrix*v;}`,
 fragmentShader:AIR+LEAFVEIL+`uniform sampler2D map;varying vec2 st;varying vec3 wp,nn;varying float pick,low;
 void main(){vec4 t=texture2D(map,st);if(t.a<.45)discard;veil();float l=dot(normalize(nn),toSun)*.62+(t.r-.55)*1.15+.16+(pick-.5)*.22;
  vec3 c=mix(vec3(.10,.36,.22),vec3(.25,.58,.17),smoothstep(-.18,.16,l));c=mix(c,vec3(.50,.79,.20),smoothstep(.22,.42,l));c=mix(c,vec3(.80,.94,.36),smoothstep(.62,.86,l));c*=mix(dayS,dayL,smoothstep(-.05,.42,l));gl_FragColor=vec4(air(c,wp),1.);}`})
 const crown=(balls,count,size)=>{const P=[],Hh=[],K=[],I=[];let n=0;for(let i=0;i<count;i++){const b=balls[i%balls.length],y=mix(-.55,1,R()),a=R()*6.283,q=sqrt(1-y*y),d=b[3]*rr(.72,1),p=new V(b[0]+cos(a)*q*d*1.08,b[1]+y*d*.86,b[2]+sin(a)*q*d*1.08),m=new V(cos(a)*q,y,sin(a)*q).lerp(new V(p.x*.35,p.y-balls[0][1],p.z*.35).normalize(),.45).normalize(),w=size*rr(.75,1.2),o=R()*6.28
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(p.x,p.y,p.z);Hh.push(m.x,m.y,m.z);K.push(u,v,w,o)}I.push(n,n+1,n+2,n,n+2,n+3);n+=4}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('heart',new T.Float32BufferAttribute(Hh,3));g.setAttribute('card',new T.Float32BufferAttribute(K,4));g.setIndex(I);return g}
 const wide=[[0,4.7,0,1.75],[1.5,3.9,.4,1.25],[-1.55,4,-.2,1.3],[.2,4.1,1.3,1.2],[-.1,4,-1.4,1.2],[.5,5.6,-.1,1.1]],tall=[[0,4.3,0,1.6],[.7,5.4,.2,1.3],[-.75,5.2,-.2,1.25],[0,6.4,0,1.05],[1.05,3.8,.5,1.05],[-1.05,3.7,-.4,1.05]]
 const put=(list,geo,lift=0)=>{if(!list.length)return;const m=new T.InstancedMesh(geo,leafMat,list.length);list.forEach(([x,z,k],i)=>m.setMatrixAt(i,at(x,raw(x,z)-lift*k,z,k,k,k,R()*6)));m.frustumCulled=false;root.add(m)}
 const close=t=>hypot(t[0],t[1]-10)<48
 for(const kind of [0,1]){const b=kind?tall:wide,l=trees.filter(t=>t[3]===kind);put(l.filter(close),crown(b,230,.62));put(l.filter(t=>!close(t)),crown(b,84,.95))}
 put(bushes,crown([[0,.55,0,.8],[.7,.4,.2,.55],[-.65,.4,-.1,.6]],56,.42),.1)
}
/* ---------------- grass and flowers ---------------- */
{
 const P=[],I=[];let n=0;for(let b=0;b<6;b++){const a=b*2.4+R(),d=.05+.17*sqrt(R()),x=cos(a)*d,z=sin(a)*d,f=R()*3.14,w=rr(.020,.034),hh=rr(.65,1.1),lean=rr(.05,.2),la=R()*6.28
  for(const [t,k] of [[0,1],[.5,.8]])for(const q of [-1,1])P.push(x+cos(f)*w*k*q+cos(la)*lean*t*t,hh*t,z+sin(f)*w*k*q+sin(la)*lean*t*t);P.push(x+cos(la)*lean,hh,z+sin(la)*lean);I.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4);n+=5}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uniforms({maskMap:{value:maskTex}}),
 vertexShader:AIR+CAST+FIELD+BLOWN+`uniform float reach;attribute vec4 spot;attribute vec4 turn;varying vec3 col,wp;
 void main(){vec3 o=spot.xyz;float d=distance(o.xz,cameraPosition.xz),keep=1.-smoothstep(17.*reach,31.*reach,d+turn.y*7.);
  // Discard the same fully faded blades before texture, shadow and wind work.
  if(keep<.02){col=wp=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);return;}
  vec4 m=marks(o.xz);
  float up=position.y,c=turn.x,s=turn.z;vec3 p=position;p.xz=mat2(c,-s,s,c)*p.xz*(1.+d*.035);p.y*=spot.w*keep;
  float g=gust(o.xz),b=up*up*spot.w;p.x+=b*(.05*sin(time*2.6+o.x*1.7+o.z)+.30*g);p.z-=b*(.04*cos(time*2.1+o.z*1.9)+.14*g);
  vec2 q=o.xz-hero.xz;float near=(1.-smoothstep(.15,.85,length(q)))*(1.-smoothstep(.2,1.,abs(o.y-hero.y)));p.xz+=normalize(q+.001)*near*.26*up;p.y*=1.-.6*near;vec3 bl=blown(o.xz);p.xz+=bl.xy*up*.30;p.y*=bl.z;
  vec3 base=turfWeight(m,turn.w),tip=mix(base*1.22+vec3(.10,.10,.0),vec3(.86,.96,.42),.22+.40*g);tip=mix(tip,base*1.1,m.b*.8);
  col=mix(base*.90,tip,smoothstep(.1,1.,up))*(.93+.14*turn.y);wp=o+p;if(d<200.&&dot(q,q)<16.)col*=castHard(wp);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:AIR+'varying vec3 col,wp;void main(){gl_FragColor=vec4(air(col*dayM,wp),1.);}'})
 const size=9;for(let cx=-58;cx<58;cx+=size)for(let cz=-62;cz<58;cz+=size){const A=[],B=[];let lo=99,hi=-99
  for(let i=0;i<size*size*7.5;i++){const x=cx+R()*size,z=cz+R()*size;if(road(x,z)<1.15+.4*R()||river(x,z)<1.35||onBridge(x,z))continue;const y=land(x,z);if(abs(land(x+.5,z)-y)>.6||abs(land(x,z+.5)-y)>.6)continue
   A.push(x,y-.03,z,rr(.22,.40)*(.8+.5*noise(x*.4,z*.4)));const angle=R()*6.28;B.push(cos(angle),R(),sin(angle),.5+.5*sin(x*.13-z*.09+sin(z*.11)*1.4));lo=min(lo,y);hi=max(hi,y)}
  if(!A.length)continue
  const g=new T.InstancedBufferGeometry();g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('spot',new T.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('turn',new T.InstancedBufferAttribute(new Float32Array(B),4));g.instanceCount=A.length/4
  g.boundingSphere=new T.Sphere(new V(cx+size/2,(lo+hi)/2,cz+size/2),size*.74+(hi-lo)/2+.5)
  const m=show(g,mat);m.userData.far=[cx+size/2,cz+size/2]}
 // flowers
 const spots=[];for(let i=0;i<9000&&spots.length<1500;i++){const x=rr(-52,52),z=rr(-34,55),a=noise(x*.13+40,z*.13),b=noise(x*.13,z*.13+70);if(a<.56&&R()>.05||road(x,z)<1.7||river(x,z)<1.8||onBridge(x,z)||abs(land(x+.5,z)-land(x,z))>.4)continue;spots.push([x,z,R()<.62?(b<.5?0:1):[0,0,1,2,3,3][floor(R()*6)]])}
 for(const [x,z,k] of [[-1.6,37.5,0],[-2.1,37,0],[1.9,36.2,0],[2.4,36.8,1],[-2.6,35.6,0],[2.9,35.3,0],[-1.9,34.2,1],[2.2,33.6,3]])spots.push([x,z,k])
 const g=new T.InstancedBufferGeometry(),p=[],t=[],ix=[];[0,PI/2].forEach((a,i)=>{for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,1]]){p.push(cos(a)*u*.5,v,sin(a)*u*.5);t.push((u+1)/2,v)}ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)})
 g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));const A=[],B=[];for(const [x,z,k] of spots){A.push(x,land(x,z)-.02,z,rr(.28,.46));B.push(R()*6.28,k)}
 g.setAttribute('spot',new T.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('turn',new T.InstancedBufferAttribute(new Float32Array(B),2));g.instanceCount=spots.length
 show(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:uniforms({map:{value:flowerTex},maskMap:{value:maskTex}}),
 vertexShader:AIR+FIELD+BLOWN+`attribute vec4 spot;attribute vec2 turn;varying vec2 st;varying vec3 wp;varying float dim;void main(){vec3 o=spot.xyz;float d=distance(o.xz,cameraPosition.xz),k=spot.w*(1.+d*.02)*(1.-smoothstep(52.,70.,d)),c=cos(turn.x),s=sin(turn.x);vec3 p=position*k;p.xz=mat2(c,-s,s,c)*p.xz;p.x+=position.y*position.y*(.03*sin(time*2.3+o.x*2.)+.12*gust(o.xz));vec3 bl=blown(o.xz);p.xz+=bl.xy*position.y*.28;p.y*=bl.z;
  st=vec2((uv.x+turn.y)*.25,uv.y);dim=marks(o.xz).b;wp=o+p;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:AIR+'uniform sampler2D map;varying vec2 st;varying vec3 wp;varying float dim;void main(){vec4 t=texture2D(map,st);if(t.a<.4)discard;gl_FragColor=vec4(air(mix(t.rgb,t.rgb*vec3(.55,.66,.84),dim*.8)*dayM,wp),1.);}'})).frustumCulled=false
}
/* ---------------- water ---------------- */
{
 const g=new T.PlaneGeometry(380,290);g.rotateX(-PI/2);g.translate(0,0,-47)
 show(g,new T.ShaderMaterial({transparent:true,uniforms:uniforms({maskMap:{value:maskTex},noiseMap:{value:noiseTex}}),
 vertexShader:'varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:AIR+FIELD+`uniform sampler2D noiseMap;varying vec3 wp;void main(){vec2 p=wp.xz;float deep=smoothstep(.46,.98,marks(p).g);vec3 v=normalize(cameraPosition-wp);
  float a=texture2D(noiseMap,p*.045+vec2(time*.012,-time*.017)).r,b=texture2D(noiseMap,p*.075+vec2(-time*.019,time*.011)).g,w=a+b;
  vec3 c=mix(vec3(.46,.86,.90),vec3(.10,.50,.86),deep);c=mix(c,vec3(.52,.80,1.),.55*pow(1.-max(v.y,0.),3.));
  c=mix(c,vec3(.07,.42,.80),.35*smoothstep(1.02,1.18,w)*deep);
  float glint=smoothstep(.035,.0,abs(w-1.0))*(.35+.65*texture2D(noiseMap,p*.02).b);c+=glint*vec3(.55,.62,.62);
  float foam=smoothstep(.60,.50,marks(p).g+(a-.5)*.10+.012*sin(time*1.7+p.x));c=mix(c,vec3(.95,.99,1.),foam*.75);
  float fall=length((p-vec2(21.,-36.5))/vec2(1.25,1.));float rip=smoothstep(.62,.8,sin(fall*2.3-time*4.+a*5.)*.5+.5)*smoothstep(9.,2.,fall);c=mix(c,vec3(1.),max(rip*.55,smoothstep(3.6,1.2,fall+a*1.6)));
  gl_FragColor=vec4(air(c*dayM,wp),mix(.80,.96,deep));}`})).frustumCulled=false
}
/* ---------------- waterfall ---------------- */
let puffs;const mistMats=[]
{
 const g=new T.PlaneGeometry(1,1,10,18),p=g.attributes.position,t=g.attributes.uv
 let zTop=-46;for(let z=-36;z>-56;z-=.1)if(inside(plateaus[0],21.5,z)>0){zTop=z;break}
 for(let i=0;i<p.count;i++){const u=t.getX(i),v=1-t.getY(i),w=mix(3.1,4.1,v),bend=.7*sin(u*PI),y=v<.12?12.75-.25*v/.12:mix(12.5,-.2,((v-.12)/.88)**1.25),o=v<.12?mix(-3,.9,v/.12):.9+3.1*sqrt((v-.12)/.88);p.setXYZ(i,21.5+(u-.5)*2*w+.25*sin(v*7+u*5),y,zTop+o+bend)}
 show(g,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:uniforms({noiseMap:{value:noiseTex}}),vertexShader:'varying vec2 st;varying vec3 wp;void main(){st=uv;wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:AIR+`uniform sampler2D noiseMap;varying vec2 st;varying vec3 wp;void main(){float y=st.y;float a=texture2D(noiseMap,vec2(st.x*.9,y*.32+time*.34)).r,b=texture2D(noiseMap,vec2(st.x*2.3+.2,y*.5+time*.55)).g,k=a*.6+b*.5;
  vec3 c=mix(vec3(.45,.76,.97),vec3(.80,.94,1.),smoothstep(.44,.60,k));c=mix(c,vec3(1.),smoothstep(.61,.72,k));c=mix(c,vec3(1.),smoothstep(.22,.0,y)*.8+smoothstep(.9,1.,y)*.2);
  float e=min(st.x,1.-st.x);float al=smoothstep(.0,.10,e+(b-.5)*.16);gl_FragColor=vec4(air(c*mix(dayM,vec3(1.),.12),wp),al*.97);}`})).frustumCulled=false
 const c=canvas(128,128),q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.5,'rgba(240,250,255,.45)');q.addColorStop(1,'rgba(230,246,255,0)');c.fillStyle=q;c.fillRect(0,0,128,128)
 const map=pic(c);puffs=[];for(let i=0;i<16;i++){const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}));m.userData={x:21.5+rr(-4.4,4.4),z:zTop+4+rr(-.4,1.8),o:R()};root.add(m);puffs.push(m);mistMats.push(m.material)}
}
/* ---------------- sky, clouds, mountains ---------------- */
const far=[]
{
 while(sky.children.length)sky.remove(sky.children[0])
 sky.scale.setScalar(4)
 sky.material=new T.ShaderMaterial({uniforms:{dusk:U.dusk},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float dusk;varying vec3 v;void main(){vec3 d=normalize(v);float y=d.y;vec3 c=mix(vec3(.80,.94,1.),vec3(.36,.72,.99),smoothstep(-.02,.20,y));c=mix(c,vec3(.10,.45,.93),smoothstep(.14,.62,y));float g=max(0.,dot(d,normalize(vec3(-.5,.78,.42))));gl_FragColor=vec4((c+vec3(.35,.3,.2)*pow(g,60.))*mix(vec3(1.),vec3(.20,.17,.38),dusk),1.);}'})
 sky.renderOrder=-10;sky.frustumCulled=false
 // three ridges, paler with distance
 for(const [q,hh,c0,c1,k] of [[330,74,0x8fbfe6,0xbfe0f6,1],[285,48,0x74aedd,0xaed8f2,2],[245,26,0x5fa3c6,0xa2d3e6,3]]){const P=[],Cc=[],I=[],n=150,a0=new C(c1),a1=new C(c0);for(let i=0;i<=n;i++){const a=i/n*6.28319,ridge=1-abs(2*noise(cos(a)*4.2+k*9+20,sin(a)*4.2+20)-1),f=.35+.75*ridge**1.6+.22*noise(i*.55,k*7),y=hh*f*(k<3?1-.45*step(.5,.12,abs(Math.atan2(sin(a+PI/2-.0),cos(a+PI/2)))):1);P.push(cos(a)*q,-12,sin(a)*q,cos(a)*q,y,sin(a)*q);Cc.push(a0.r,a0.g,a0.b,a1.r,a1.g,a1.b);if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setIndex(I);const m=show(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));m.frustumCulled=false;far.push(m.material)}
 // heaped clouds
 const paint=(k)=>{const w=1024,h=512,g=canvas(w,h),b=[];for(let i=0;i<150;i++){const u=clamp(.5+(R()+R()+R()-1.5)*.62,.07,.93),room=(1-abs(2*u-1)**1.7)*(.62+.38*noise(u*5+k*11,k*3)),v=R()**1.35*room,q=mix(74,30,v)*rr(.7,1.2)*(.55+.6*room);b.push([u*w,h*.86-v*h*.72,q])}
  const puff=(x,y,q,col,hard)=>{const m=g.createRadialGradient(x,y,q*hard,x,y,q);m.addColorStop(0,col+'1)');m.addColorStop(1,col+'0)');g.fillStyle=m;g.beginPath();g.arc(x,y,q,0,7);g.fill()}
  b.sort((p,q)=>p[1]-q[1]);for(const [x,y,q] of b)puff(x,y,q,'rgba(238,246,255,',.86)
  for(const [x,y,q] of b){g.globalCompositeOperation='source-atop';g.globalAlpha=.34;puff(x+q*.25,y+q*.55,q*.95,'rgba(158,192,236,',.05);g.globalAlpha=.95;puff(x-q*.20,y-q*.24,q*.80,'rgba(255,255,255,',.25)}
  g.globalAlpha=1
  g.globalCompositeOperation='source-atop';let m=g.createLinearGradient(0,h*.42,0,h*.95);m.addColorStop(0,'rgba(150,188,236,0)');m.addColorStop(1,'rgba(150,188,236,.5)');g.fillStyle=m;g.fillRect(0,0,w,h)
  g.globalCompositeOperation='destination-out';m=g.createLinearGradient(0,h*.70,0,h*.95);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=m;g.fillRect(0,0,w,h);return pic(g)}
 const maps=[paint(1),paint(2),paint(3)],wisp=(()=>{const g=canvas(512,256);for(let i=0;i<70;i++){const x=rr(60,450),y=rr(60,200),l=rr(60,190);g.fillStyle=`rgba(255,255,255,${rr(.03,.12)})`;g.save();g.translate(x,y);g.rotate(-.22+rr(-.1,.1));g.beginPath();g.ellipse(0,0,l*.6,rr(2,9),0,0,7);g.fill();g.restore()}return pic(g)})()
 const group=new T.Group();sky.add(group);sky.userData.clouds=group
 // angle from straight ahead, height angle, width, picture
 for(const [a,e,w,k] of [[4,17,250,0],[-24,13,190,1],[27,22,230,2],[-52,18,240,0],[58,15,220,1],[95,17,260,2],[-95,16,250,1],[140,18,270,0],[-140,17,250,2],[180,16,240,1],[-9,33,210,'w'],[20,40,240,'w'],[-40,36,230,'w'],[70,38,250,'w'],[-110,36,260,'w'],[150,38,250,'w']]){
  const m=new T.Mesh(new T.PlaneGeometry(1,.5),new T.MeshBasicMaterial({map:k==='w'?wisp:maps[k],transparent:true,depthWrite:false,fog:false})),q=160,t=a*PI/180,y=e*PI/180;m.position.set(sin(t)*cos(y)*q,sin(y)*q,-cos(t)*cos(y)*q);m.scale.set(w/2.9,w/2.9,1);m.lookAt(0,0,0);m.renderOrder=-9;group.add(m);far.push(m.material)}
}
/* ---------------- light on the hero ---------------- */
sun.color.set(0xfff6e2);sun.intensity=.98;sun.position.copy(toSun).multiplyScalar(20)
for(const o of s.children)if(o.isHemisphereLight){o.color.set(0xeaf6ff);o.groundColor.set(0xb9d98a);o.intensity=.86}
cam.far=1100;cam.updateProjectionMatrix()

const tmp=new T.Matrix4(),chunks=root.children.filter(m=>m.userData.far)
let slow=0,level=0,pace=1/60,stable=0
let dim=-1;const tn=new V(1,1,1)
const spot={h:0,road:0,slope:0,ok:true,steep:false,inside:true}
return {H,road,allowed,sun:{sunMap:U.sunMap,sunM:U.sunM,sunK:U.sunK},
 // what lies at a point, for the small map
 chart(x,z){spot.h=land(x,z);spot.road=onBridge(x,z)?0:road(x,z);spot.slope=land(x+.6,z+.6)-spot.h;spot.inside=abs(x)<=56&&z<=55&&z>=-60;spot.ok=allowed(x,z);spot.steep=abs(land(x+.45,z)-land(x-.45,z))>=.95||abs(land(x,z+.45)-land(x,z-.45))>=.95;if(onBridge(x,z))spot.h=1;return spot},auto:true,noise:noiseTex,
 get level(){return level},
 mood(k,again){if(k===dim&&again!==2)return;dim=k;U.dusk.value=k;const q=max(0,k);for(const m of far)m.color.setRGB((1-.80*q)*tn.x,(1-.82*q)*tn.y,(1-.62*q)*tn.z);for(const m of mistMats)m.color.setRGB((1-.6*q)*tn.x,(1-.62*q)*tn.y,(1-.45*q)*tn.z)},
 // what the clouds, the far hills and the mist take from the hour
 tint(v){if(abs(v.x-tn.x)+abs(v.y-tn.y)+abs(v.z-tn.z)<.004)return;tn.copy(v);this.mood(dim,2)},root,day,
 lamp(x,y,z,k){U.lamp.value.set(x,y,z,k)},
 blast(x,z,r,k){U.blast.value.set(x,z,r,k)},wake(w,k){U.wakeK.value=w?k:0;if(w)U.wakeL.value.set(w[0],w[1],w[2],w[3])},slits(l){for(let i=0;i<8;i++){const e=l[i];e?U.slitL.value[i].set(e[0],e[1],e[2],e[3]):U.slitL.value[i].set(999,999,999.1,999)}},slitK(k){U.slitK.value=k},boss:[arena.x,arena.z],
 // A phone that cannot keep 26 frames a second gets shorter grass range first, then a softer picture
 relax(){U.reach.value=1;stable=slow=level=0;pace=1/60},
 // Preserve the old emergency threshold. Restore one step at a time after
 // sustained headroom. Never override an explicit graphics preset.
 tune(dt,cap=60,preset='auto',light=false){
  if(!this.auto||preset!=='auto')return
  pace+=(dt-pace)*.1
  slow=clamp(slow+(pace>.0385?dt:-dt*.6),0,3)
  stable=level&&pace<1.08/cap?stable+dt:0
  if(slow>=2.5&&level<3)level++
  else if(stable>=10)level--
  else return
  stable=slow=0
  U.reach.value=level===3?.5:level?.7:1
  sharpness(level===3?1:level===2||light?1.2:1.6)
 },
 slimes:[[6.4,33.2,1,0x4ae4ab],[-6,30,1,0x4ae4ab],[7,28,2,0x77bbff],[-13,17,2,0x77bbff],[0,16,2,0x77bbff],[24,30,3,0xe097ff],[-24,8,3,0xe097ff],[20,-8,3,0xe097ff],[24,-16,4,0xffad59],[-30,-39,4,0xffad59]],
 // Free distance from (x,y,z) along a unit direction, against the ground
 ray(x,y,z,dx,dy,dz,far){for(let d=.4;d<far;d+=.35){const X=x+dx*d,Z=z+dz*d;if(y+dy*d<H(X,Z)+.12)return d}return far},
 frame(t,p){U.time.value=t;U.hero.value.copy(p);sky.userData.clouds.rotation.y=t*.0016
  for(const [o,m,v,a] of sails){o.matrix.copy(m).multiply(tmp.makeRotationZ(t*v+a));o.matrixWorldNeedsUpdate=true}
  const limit2=(8+30*U.reach.value)**2
  for(const m of chunks){
   const c=m.userData.far,dx=c[0]-cam.position.x,dz=c[1]-cam.position.z
   m.visible=dx*dx+dz*dz<limit2
  }
  for(const m of puffs){const u=(t*.32+m.userData.o)%1;m.position.set(m.userData.x,.3+u*2.6,m.userData.z+u*1.1);m.scale.setScalar(2+u*3.4);m.material.opacity=.62*sin(PI*u)}},
 // slow look over the field for the title screen
 vista(t,angle){const a=.16*sin(t*.09)+angle;cam.fov=cam.aspect<1?62:46;cam.position.set(sin(a)*30+2,11.5,20+cos(a)*30);cam.lookAt(5,6.5,-30);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);sky.position.copy(cam.position)}
}}
