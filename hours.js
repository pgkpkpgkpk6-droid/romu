// The time of day. One hour of the game is one minute of the player's: a whole day lasts 24 minutes.
// This file knows what the light looks like at every hour; the meadow, the village, the people and the sky all ask it.
window.makeHours=function({T,cam,sky,sun,hemi,far=[]}){
const {sin,cos,min,max,abs,floor,PI,sqrt}=Math,V=T.Vector3,C=T.Color,clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
// hour: light of the sky, sun of the morning, of the day, of the evening, moon, strength of the lamps, then the sky itself: low, middle, high, stars, then what the clouds and the far hills take
const KEYS=[
[ 0.0,[.120,.150,.330],[0,0,0],[0,0,0],[0,0,0],[.200,.270,.520],1.00,[.150,.135,.340],[.060,.080,.225],[.018,.030,.105],1.0,[.20,.22,.44]],
[ 4.4,[.120,.150,.330],[0,0,0],[0,0,0],[0,0,0],[.200,.270,.520],1.00,[.150,.135,.340],[.060,.080,.225],[.018,.030,.105],1.0,[.20,.22,.44]],
[ 5.5,[.215,.215,.370],[.10,.06,.06],[0,0,0],[0,0,0],[.080,.100,.190],.80,[.860,.500,.460],[.330,.290,.520],[.075,.110,.310],.35,[.62,.48,.62]],
[ 6.4,[.330,.345,.450],[1.02,.62,.36],[0,0,0],[0,0,0],[0,0,0],.25,[1.00,.740,.520],[.590,.620,.800],[.170,.330,.680],0.0,[1.0,.80,.72]],
[ 8.4,[.445,.500,.620],[1.52,1.24,.90],[0,0,0],[0,0,0],[0,0,0],0.00,[.910,.910,.880],[.440,.710,.950],[.120,.430,.880],0.0,[1.0,.97,.93]],
[10.2,[.490,.555,.690],[.70,.62,.50],[1.00,.92,.76],[0,0,0],[0,0,0],0.00,[.800,.930,.980],[.360,.720,.990],[.100,.450,.930],0.0,[1,1,1]],
[11.0,[.500,.565,.700],[0,0,0],[1.62,1.50,1.24],[0,0,0],[0,0,0],0.00,[.800,.940,1.00],[.360,.720,.990],[.100,.450,.930],0.0,[1,1,1]],
[15.0,[.490,.548,.675],[0,0,0],[1.58,1.42,1.12],[0,0,0],[0,0,0],0.00,[.820,.930,.970],[.370,.710,.970],[.110,.440,.910],0.0,[1,1,1]],
[16.4,[.430,.460,.580],[0,0,0],[.60,.52,.38],[1.20,.84,.50],[0,0,0],.05,[.970,.830,.620],[.560,.660,.800],[.170,.410,.810],0.0,[1.0,.93,.82]],
[17.4,[.375,.345,.465],[0,0,0],[0,0,0],[1.85,1.00,.44],[0,0,0],.35,[1.00,.690,.360],[.780,.560,.560],[.250,.360,.690],0.0,[1.0,.76,.60]],
[18.3,[.285,.240,.400],[0,0,0],[0,0,0],[.95,.38,.20],[0,0,0],.85,[1.00,.450,.260],[.560,.300,.490],[.130,.150,.430],.15,[.86,.48,.50]],
[19.2,[.165,.175,.365],[0,0,0],[0,0,0],[.06,.02,.02],[.090,.120,.240],1.00,[.400,.220,.440],[.140,.125,.345],[.038,.055,.185],.75,[.36,.27,.48]],
[20.2,[.120,.150,.330],[0,0,0],[0,0,0],[0,0,0],[.200,.270,.520],1.00,[.150,.135,.340],[.060,.080,.225],[.018,.030,.105],1.0,[.20,.22,.44]],
[24.0,[.120,.150,.330],[0,0,0],[0,0,0],[0,0,0],[.200,.270,.520],1.00,[.150,.135,.340],[.060,.080,.225],[.018,.030,.105],1.0,[.20,.22,.44]]]
const u=()=>({value:new V()}),U={sky:u(),sunA:u(),sunB:u(),sunC:u(),moon:u(),lamp:{value:0},low:u(),mid:u(),high:u(),stars:{value:0},cloud:u(),fog:u(),flash:u(),time:{value:0},dusk:{value:0},
 // what a painted, sunny thing is multiplied by to look right at this hour: in the light, in the shade
 lit:u(),shade:u(),sunDir:{value:new V(-.5,.78,.42).normalize()},moonDir:{value:new V(.082,.222,-.971).normalize()}}
const DIR={a:new V(.80,.46,.38).normalize(),b:new V(-.42,.80,.44).normalize(),c:new V(-.93,.26,.26).normalize(),m:new V(.30,.58,-.76).normalize()},NOON=[.500+1.62,.565+1.50,.700+1.24],DIM=[.500,.565,.700]
let hour=18,fixed=null
function set(h){
 hour=((h%24)+24)%24;let i=0;while(i<KEYS.length-2&&KEYS[i+1][0]<=hour)i++;const a=KEYS[i],b=KEYS[i+1],t=(hour-a[0])/(b[0]-a[0]),put=(q,k)=>q.value.set(a[k][0]+(b[k][0]-a[k][0])*t,a[k][1]+(b[k][1]-a[k][1])*t,a[k][2]+(b[k][2]-a[k][2])*t),one=k=>a[k]+(b[k]-a[k])*t
 put(U.sky,1);put(U.sunA,2);put(U.sunB,3);put(U.sunC,4);put(U.moon,5);U.lamp.value=one(6);put(U.low,7);put(U.mid,8);put(U.high,9);U.stars.value=one(10);put(U.cloud,11)
 const S=U.sky.value,A=U.sunA.value,B=U.sunB.value,Cc=U.sunC.value,M=U.moon.value,g=k=>k==='x'?0:k==='y'?1:2
 for(const k of ['x','y','z']){const s=A[k]+B[k]+Cc[k]+M[k]*.9;U.lit.value[k]=sqrt((S[k]+s)/NOON[g(k)]);U.shade.value[k]=sqrt((S[k]+s*.06)/(DIM[g(k)]*1.06))}
 // the far air: the colour low in the sky, squared, for sums done in light instead of paint
 const L=U.low.value,Q=U.mid.value;U.fog.value.set((L.x*.55+Q.x*.45)**2,(L.y*.55+Q.y*.45)**2,(L.z*.55+Q.z*.45)**2)
 // where the light comes from; it swings over while one light goes and the next comes
 const w=v=>v.x+v.y+v.z,wa=w(A),wb=w(B),wc=w(Cc),wm=w(M)*2.2,d=U.sunDir.value.set(0,.0001,0);d.addScaledVector(DIR.a,wa).addScaledVector(DIR.b,wb).addScaledVector(DIR.c,wc).addScaledVector(DIR.m,wm).normalize()
}
/* ---- the sky ---- */
sky.material=new T.ShaderMaterial({uniforms:{low:U.low,mid:U.mid,high:U.high,stars:U.stars,time:U.time,dusk:U.dusk,sunA:U.sunA,sunB:U.sunB,sunC:U.sunC,moonK:U.moon,moonDir:U.moonDir,flash:U.flash},side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 low,mid,high,sunA,sunB,sunC,moonK,moonDir,flash;uniform float stars,time,dusk;varying vec3 v;
 float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1.,0.,0.)),f.x),mix(h1(i+vec3(0.,1.,0.)),h1(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h1(i+vec3(0.,0.,1.)),h1(i+vec3(1.,0.,1.)),f.x),mix(h1(i+vec3(0.,1.,1.)),h1(i+vec3(1.)),f.x),f.y),f.z);}
 float star(vec3 d,float n,float keep){vec3 p=d*n,i=floor(p),f=fract(p)-.5;float h=h1(i);if(h<keep)return 0.;vec3 o=(vec3(h1(i+7.),h1(i+13.),h1(i+29.))-.5)*.6;float r=length(f-o),tw=.62+.38*sin(time*(1.2+3.*h1(i+3.))+h*40.);return smoothstep(.16*(.5+h1(i+5.)),.0,r)*tw*(.35+.65*h1(i+17.));}
 void main(){vec3 d=normalize(v);float y=d.y;vec3 c=mix(low,mid,smoothstep(-.02,.20,y));c=mix(c,high,smoothstep(.14,.62,y));
  float ga=max(0.,dot(d,vec3(.8017,.4610,.3808))),gb=max(0.,dot(d,vec3(-.4181,.7964,.4380))),gc=max(0.,dot(d,normalize(vec3(-.93,.20,.26))));
  float ka=min(1.,sunA.x),kb=min(1.,sunB.x*.62),kc=min(1.,sunC.x*.62);
  c+=vec3(.35,.30,.20)*pow(gb,60.)*kb+vec3(.50,.30,.14)*(pow(ga,40.)+.25*pow(ga,6.))*ka+vec3(.62,.28,.08)*(pow(gc,30.)+.30*pow(gc,4.))*kc;
  c+=vec3(1.,.92,.70)*(smoothstep(.9990,.9993,ga)*ka+smoothstep(.9986,.9990,gc)*kc);
  if(stars>.01){float up=smoothstep(.02,.22,y);vec3 q=normalize(vec3(.62,.30,-.72));float band=exp(-pow(dot(d,q)*3.4,2.)),dust=n3(d*5.)*.6+n3(d*13.)*.4;
   c+=stars*up*(vec3(.10,.09,.20)*band*smoothstep(.30,.80,dust)+vec3(.05,.03,.09)*band);
   c+=stars*up*(vec3(.90,.94,1.)*star(d,64.,.955-.03*band)+vec3(1.,.86,.72)*star(d.zxy,38.,.975)*1.25);}
  {float mk=smoothstep(.02,.22,moonK.z),g=max(0.,dot(d,moonDir));c+=mk*(vec3(.10,.10,.20)*pow(g,30.)+vec3(.12,.13,.22)*pow(g,260.));}
  c+=flash*.10*smoothstep(.75,.0,y);
  gl_FragColor=vec4(c*mix(vec3(1.),vec3(.20,.17,.38),dusk),1.);}`})
sky.renderOrder=-10;sky.frustumCulled=false
// the moon, large and low, in front of the clouds
const moon=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{k:{value:0},dusk:U.dusk},transparent:true,depthWrite:false,depthTest:true,fog:false,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform float k,dusk;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
 void main(){float r=length(q)*3.2;float disc=smoothstep(1.015,.985,r);float sea=n(q*4.6+3.)*.55+n(q*10.+7.)*.30+n(q*23.)*.15;vec3 m=mix(vec3(1.,.985,.905),vec3(.79,.80,.90),smoothstep(.44,.70,sea)*.72);m*=1.-.14*smoothstep(.55,1.,r);float g=max(0.,1.-r/3.2);vec3 glow=vec3(.72,.76,1.)*(exp(-max(0.,r-1.)*2.2)*.50+g*g*.20);float a=disc+(1.-disc)*clamp(dot(glow,vec3(.4)),0.,1.);vec3 c=mix(vec3(.80,.84,1.),m,disc);gl_FragColor=vec4(c*mix(1.,.35,dusk),a*k);}`}))
{const d=U.moonDir.value;moon.position.copy(d).multiplyScalar(158);moon.scale.setScalar(158*.043*2*3.2);moon.lookAt(0,0,0);moon.renderOrder=-8;moon.frustumCulled=false;moon.name='moon';sky.add(moon)}
const white=new C(1,1,1),tmp=new C()
return {U,DIR,get hour(){return hour},get fixed(){return fixed},
 // stop at one hour, or let it run again
 hold(h){fixed=h;if(h!==null)set(h)},set,
 frame(dt,time){U.time.value=time;{const v=ease(.02,.24,U.moon.value.z);moon.visible=v>.01;moon.material.uniforms.k.value=v;const y=-.09*(1-v);moon.position.set(U.moonDir.value.x,U.moonDir.value.y+y,U.moonDir.value.z).multiplyScalar(158)}set(fixed===null?hour+dt/60:fixed);U.flash.value.multiplyScalar(Math.exp(-dt*3.2))},
 // three.js lamps for everything that is not drawn by a shader of this game: slimes, coins, the king
 lights(amb=null){const L=U.lit.value,S=U.shade.value;sun.color.setRGB(1.*min(1.25,L.x*L.x*.98+.02),.965*min(1.25,L.y*L.y*.98+.02),.886*min(1.25,L.z*L.z*.98+.02));sun.position.copy(U.sunDir.value).multiplyScalar(20);const k=v=>.16+.84*v*v;hemi.color.setRGB(.918*k(S.x),.965*k(S.y),1.*k(S.z));hemi.groundColor.setRGB(.725*k(S.x),.851*k(S.y),.541*k(S.z)*(S.x<.8?1.3:1))},
 night:()=>U.lamp.value,text(){const h=floor(hour),m=floor((hour-h)*60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')},
 part(){return hour>=5&&hour<9.5?'เช้า':hour>=9.5&&hour<16?'กลางวัน':hour>=16&&hour<19?'เย็น':'กลางคืน'}}
}
