/* Tora's corner on the way to the gate: the capsule machine, he who minds it, and what happens when a code is right: he strikes the machine, the capsules leap,
   the crank turns by itself, one falls out, rises and opens. The machine is capsule.data (machine3d.py), he is tora.js, the window with the keys is redeem.js.
   window.makeCapsule(G) -> one more "somebody" for post.js: {x,z,lens(),frame(),begin()…} and what the window asks for: window(on), key(), fail(), win(), … */
window.makeCapsule=function(G){
const {T,s,cam,r,P,field,post}=G,{sin,cos,min,max,abs,PI,hypot,atan,atan2,exp,tan,random,sqrt,floor}=Math,V=T.Vector3,Q=T.Quaternion,clamp=(v,a,b)=>max(a,min(b,v)),smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t,near=(a,b)=>atan2(sin(a-b),cos(a-b)),lies=()=>innerWidth>innerHeight
const X=G.at?G.at[0]:614.6,Z=G.at?G.at[1]:-20.2,YAW=G.at?G.at[2]:-.66,c=cos(YAW),n=sin(YAW),spot=(x,z)=>({x:X+x*c+z*n,z:Z-x*n+z*c}),MX=-.815,MZ=.045,ME=spot(MX,MZ),TURN=YAW+.06,TALL=1.90
const place=new T.Group();place.position.set(X,0,Z);place.rotation.y=YAW;place.visible=false;place.name='capsule';s.add(place)
const time={value:0},tA={value:new V(.6,.6,.7)},tB={value:new V(1,1,1)},lit={value:new V(-.5,.7,.5)},dusk={value:1},bulbs={value:new T.Vector4(0,2,.35,.65)},bulbHue={value:new V(1,.86,.56)},jolt={value:new V()},GLOBE=[1.43,.32]
/* ---- one paint for all of it. hue.a: what it is made of ---- */
const PAINT=`varying vec3 vN,vW,vC,vL;varying vec4 k;varying float oc;uniform vec3 tA,tB,lit,bulbHue;uniform float time,dusk;uniform vec4 bulbs;
// what shining things mirror: the roofs against the sky, lit windows all round, two lamps
vec3 env(vec3 r){float h=r.y,az=atan(r.x,r.z);vec3 top=mix(vec3(.52,.68,.98),vec3(.17,.17,.42),dusk),mid=mix(vec3(.90,.93,1.),vec3(.34,.24,.44),dusk),low=mix(vec3(.50,.44,.42),vec3(.17,.11,.14),dusk);
 vec3 c=mix(low,mid,smoothstep(-.34,.02,h));c=mix(c,top,smoothstep(.06,.62,h));float w=smoothstep(.35,.85,sin(az*8.+1.7*sin(az*3.)));c+=mix(vec3(.10),vec3(1.05,.58,.22),dusk)*exp(-pow((h-.09)*6.,2.))*(.25+.75*w);
 c+=vec3(1.,.95,.86)*(.95*smoothstep(.945,.978,dot(r,normalize(vec3(-.52,.66,.55))))+.55*smoothstep(.972,.990,dot(r,normalize(vec3(.66,.46,.60)))));return c;}`
const FRAG=PAINT+`uniform float dim;void main(){
#include <clipping_planes_fragment>
 float m=floor(k.a*32.+.5);vec3 c=k.rgb*k.rgb,V=normalize(vC-vW),n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=dot(n,lit)*.5+.5,a=smoothstep(.40,.66,d),nv=max(0.,dot(n,V)),ao=oc,fr=pow(1.-nv,4.);vec3 r_=reflect(-V,n),e=env(r_),ton=mix(tA,tB,a),o;float nh=max(0.,dot(n,normalize(lit+V))),sh=mix(.42,1.,ao);
 if(m==4.){float w=k.r*bulbs.y-bulbs.x,l=bulbs.z+bulbs.w*smoothstep(.15,.85,.5+.5*sin(6.2832*w));l*=.55+.45*dusk;o=mix(vec3(.42,.30,.22),bulbHue*1.25+.18,l)*(.72+.45*nv);}
 else if(m==5.)o=c*.55*ton;
 else if(m==6.){float y=(-.066-vL.y)/.200,g=.55+.45*nv,q=atan(vL.x,vL.z);vec3 p=mix(vec3(.80,.10,.09),vec3(1.,.34,.16),g);float st=0.;for(int i=0;i<2;i++){float u=(abs(q)>1.5708?q-sign(q)*3.1416:q)*(i==0?1.:1.),v=(y-.5)*2.;for(int j=-1;j<2;j++){float x=u*1.05-float(j)*.30+v*.16;st=max(st,smoothstep(.085*(1.-v*v*1.5),.050*(1.-v*v*1.5),abs(x))*step(abs(v),.80));}}
  p=mix(p,vec3(1.,.86,.52),st);float rim=smoothstep(.10,.04,min(y,1.-y));p=mix(p,vec3(.95,.72,.36),rim);o=p*(.42+.30*a)*ton+p*p*dusk*(.75+.55*g);}
 else if(m==0.){o=c*(.55+.75*a)*ton*sh+e*(.060+.60*fr)*mix(.35,1.,ao)+vec3(.9,.92,1.)*pow(nh,60.)*.35*a;}
 else if(m==1.){vec3 q=mix(c*vec3(.60,.46,.62),c*1.22,a);o=q*ton*sh+e*(.085+.55*fr)*mix(.3,1.,ao)+vec3(1.,.95,.9)*pow(nh,46.)*.40*a;}
 else if(m==2.){vec3 q=k.rgb*k.rgb*vec3(1.12,1.0,.80)+k.rgb*.10;float up=smoothstep(-.10,.85,r_.y),lowb=smoothstep(-.75,-.05,r_.y)*(1.-smoothstep(-.05,.22,r_.y));o=q*(e*1.10+ton*(.10+1.05*up*up+.20*a))*mix(.30,1.10,ao)*(1.-.42*lowb*(1.-.5*dusk));o+=vec3(1.,.90,.66)*pow(nh,34.)*.60*a+vec3(1.,.86,.55)*pow(1.-nv,3.)*.12*ton;o=mix(o,o*vec3(1.,.74,.52),(1.-ao)*.6);}
 else if(m==3.){o=k.rgb*(e*.95+.22*ton)*mix(.4,1.,ao)+vec3(1.)*pow(nh,40.)*.4;}
 else o=c*(mix(vec3(.55,.46,.50),vec3(1.1),a)*ton*sh)+e*.05*ao;
 o+=c*bulbHue*(bulbs.z+bulbs.w*.5)*.10*dusk*ao;gl_FragColor=vec4(sqrt(max(o,0.))*dim,1.);}`
const VERT=`attribute vec4 hue;attribute float open;varying vec3 vN,vW,vC,vL;varying vec4 k;varying float oc;uniform vec3 jolt;void main(){k=hue;oc=open;vL=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);w.xyz+=jolt*smoothstep(.0,1.9,w.y);vW=w.xyz;vC=cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}`
const dim={value:1},U={tA,tB,lit,time,dusk,bulbs,bulbHue,jolt,dim},paint=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:VERT,fragmentShader:FRAG});if(G.wrap)G.wrap(paint)
/* ---- the models ---- */
const D=G.data||window.CAPSULE,geo={};window.CAPSULE=null
{const b=(G.unpack||window.unpackDeflate)(Uint8Array.from(atob(D.bin),q=>q.charCodeAt(0)),D.size);let at=0;const un=v=>v&1?-(v+1>>1):v>>1
 for(const name in D.parts){const o=D.parts[name],A={};for(const [k,q,w] of o.planes){const a=A[k]=new Uint16Array(q);for(let i=0;i<q;i++)a[i]=w===1?b[at+i]:b[at+i]|b[at+q+i]<<8;at+=q*w}
  const m=o.n,pos=new Float32Array(m*3),nr=new Float32Array(m*3),hue=new Uint8Array(m*4),op=new Uint8Array(m),g=new T.BufferGeometry(),kk=o.rg/16383;for(let d=0;d<3;d++){let v=0;const a=A['p'+d];for(let i=0;i<m;i++){v=(v+un(a[i]))<<16>>16;pos[i*3+d]=o.lo[d]+v*kk}}
  let u=0,w=0;for(let i=0;i<m;i++){u+=un(A.n0[i]);w+=un(A.n1[i]);let x=u/127,y=w/127,z=1-abs(x)-abs(y);if(z<0){const q=x;x=(1-abs(y))*(x>=0?1:-1);y=(1-abs(q))*(y>=0?1:-1)}const l=hypot(x,y,z)||1;nr[i*3]=x/l;nr[i*3+1]=y/l;nr[i*3+2]=z/l;hue[i*4]=A.c0[i];hue[i*4+1]=A.c1[i];hue[i*4+2]=A.c2[i];hue[i*4+3]=Math.round(A.m[i]/32*255);op[i]=A.a[i]}
  const ix=m>65535?new Uint32Array(o.tri*3):new Uint16Array(o.tri*3);let hi=0;for(let i=0;i<ix.length;i++){ix[i]=hi-A.i[i];if(ix[i]===hi)hi++}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setAttribute('hue',new T.BufferAttribute(hue,4,true));g.setAttribute('open',new T.BufferAttribute(op,1,true));g.setIndex(new T.BufferAttribute(ix,1));geo[name]=g}D.bin=null}
const mesh=(g,m=paint,to=place)=>{const e=new T.Mesh(g,m);e.frustumCulled=false;to.add(e);return e},body=mesh(geo.body),crank=mesh(geo.crank);crank.position.set(...D.crank)
const lamps=D.lamps.map(p=>{const e=mesh(geo.lantern);e.position.set(...p);return e})
/* ---- the sign ---- */
const cv=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e},signPic=cv(1024,216),signMap=new T.CanvasTexture(signPic);signMap.anisotropy=4
const drawSign=()=>{const g=signPic.getContext('2d'),C=window.realmCrest,w=1024,h=216;let f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#b8243a');f.addColorStop(.5,'#8e1830');f.addColorStop(1,'#5c0f26');g.fillStyle=f;g.fillRect(0,0,w,h);g.save();g.globalAlpha=.16;g.strokeStyle='#ffcf7a';g.lineWidth=2;for(let i=-20;i<60;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+h,h);g.moveTo(i*32+h,0);g.lineTo(i*32,h);g.stroke()}g.restore();f=g.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.55);f.addColorStop(0,'#ff7a5a66');f.addColorStop(.6,'#ff7a5a00');f.addColorStop(1,'#1a041499');g.fillStyle=f;g.fillRect(0,0,w,h)
 const put=(k,m)=>{k.font='700 158px NineUI,system-ui,sans-serif';k.textAlign='center';k.textBaseline='alphabetic';k.lineJoin='round';m('กรอกโค้ด',w/2,172)};g.save();g.shadowColor='#1a0208';g.shadowBlur=14;g.shadowOffsetY=8;g.lineWidth=20;g.strokeStyle='#3a0814';put(g,(t,x,y)=>g.strokeText(t,x,y));g.restore();if(C&&C.relief)g.drawImage(C.relief(w,h,k=>put(k,(t,x,y)=>k.fillText(t,x,y)),0,7,1.15),0,0);else{g.fillStyle='#ffe6a0';put(g,(t,x,y)=>g.fillText(t,x,y))}
 for(const q of [-1,1]){g.save();g.translate(w/2+q*408,h/2+6);g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,k=i%2?17:40;g.lineTo(k*sin(a),-k*cos(a))}g.closePath();g.fillStyle='#ffdf8a';g.strokeStyle='#3a0814';g.lineWidth=9;g.lineJoin='round';g.stroke();g.fill();g.restore()}signMap.needsUpdate=true}
{let ok=false;try{ok=document.fonts.check('700 158px NineUI','กรอกโค้ด')}catch{}if(ok)drawSign();else try{document.fonts.load('700 158px NineUI','กรอกโค้ด').then(drawSign,drawSign)}catch{drawSign()}}
const signM=new T.ShaderMaterial({uniforms:{...U,map:{value:signMap}},vertexShader:'varying vec2 st;varying vec3 vN,vW,vC;uniform vec3 jolt;void main(){st=uv;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);w.xyz+=jolt*smoothstep(.0,1.9,w.y);vW=w.xyz;vC=cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'varying vec2 st;varying vec3 vN,vW,vC;uniform sampler2D map;uniform vec3 tB;uniform vec4 bulbs;uniform float dusk,dim;void main(){\n#include <clipping_planes_fragment>\nvec2 q=abs(st-.5)*2.;if(q.x*1.0+max(0.,q.y-.45)*.16>1.)discard;vec3 c=texture2D(map,st).rgb;float l=.62+.62*dusk+.10*bulbs.w;vec3 V=normalize(vC-vW),r=reflect(-V,normalize(vN));gl_FragColor=vec4((c*mix(tB,vec3(1.),dusk*.8)*l+.05*smoothstep(.2,.9,r.y))*dim,1.);}'});if(G.wrap)G.wrap(signM)
{const e=mesh(new T.PlaneGeometry(D.sign[3],D.sign[4]),signM);e.position.set(...D.sign.slice(0,3))}
/* ---- the ground: a carpet, and the shadows on it ---- */
const rugPic=cv(768,480),rugMap=new T.CanvasTexture(rugPic);rugMap.anisotropy=4
{const g=rugPic.getContext('2d');g.scale(.75,.75);const w=1024,h=640,R=(x,a)=>{g.beginPath();const q=x+a;g.moveTo(q,x);g.lineTo(w-q,x);g.lineTo(w-x,q);g.lineTo(w-x,h-q);g.lineTo(w-q,h-x);g.lineTo(q,h-x);g.lineTo(x,h-q);g.lineTo(x,q);g.closePath()};g.fillStyle='#5a1024';R(6,46);g.fill();g.fillStyle='#d9a146';R(20,42);g.fill();g.fillStyle='#1c1e3a';R(30,40);g.fill();g.fillStyle='#d9a146';R(74,30);g.fill();g.fillStyle='#8c1c30';R(82,28);g.fill()
 g.save();R(82,28);g.clip();g.globalAlpha=.30;g.fillStyle='#c23a48';for(let j=0;j<14;j++)for(let i=0;i<22;i++){const x=i*52+(j%2?26:0),y=j*52;g.beginPath();g.moveTo(x,y-15);g.lineTo(x+15,y);g.lineTo(x,y+15);g.lineTo(x-15,y);g.closePath();g.fill()}g.restore()
 g.fillStyle='#d9a146';for(let i=0;i<30;i++){const x=70+i*(w-140)/29;for(const y of [52,h-52]){g.beginPath();g.moveTo(x,y-10);g.lineTo(x+7,y);g.lineTo(x,y+10);g.lineTo(x-7,y);g.closePath();g.fill()}}for(let i=0;i<18;i++){const y=74+i*(h-148)/17;for(const x of [52,w-52]){g.beginPath();g.moveTo(x-10,y);g.lineTo(x,y+7);g.lineTo(x+10,y);g.lineTo(x,y-7);g.closePath();g.fill()}}
 // weave
 g.globalAlpha=.10;for(let i=0;i<w;i+=4){g.fillStyle=i%8?'#000':'#fff';g.fillRect(i,0,2,h)}g.globalAlpha=1}
const RUG=[-.30,.30,2.72,1.62],rug=mesh(new T.PlaneGeometry(RUG[2],RUG[3]).rotateX(-PI/2),new T.ShaderMaterial({uniforms:{...U,map:{value:rugMap},at:{value:new T.Vector4(MX-RUG[0],MZ-RUG[1],-RUG[0],-RUG[1])}},transparent:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
 vertexShader:'varying vec2 st,q;void main(){st=uv;q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 st,q;uniform sampler2D map;uniform vec3 tA,tB,bulbHue;uniform vec4 at,bulbs;uniform float dusk,dim;void main(){vec4 c=texture2D(map,st);if(c.a<.5)discard;vec3 o=c.rgb*c.rgb*mix(tA,tB,.62)*1.25;
 vec2 a=(q-at.xy)/vec2(.34,.27),b=max(abs(q-at.zw)-vec2(.36,.26),0.);float s=1.-.62*exp(-dot(a,a)*1.1);s*=1.-.72*exp(-dot(b,b)*34.);vec2 l=(q-at.zw-vec2(0.,.55))/vec2(1.1,.7);o+=c.rgb*bulbHue*.34*dusk*exp(-dot(l,l))*(bulbs.z+bulbs.w*.5);gl_FragColor=vec4(sqrt(o*s)*dim,1.);}`}));rug.position.set(RUG[0],.012,RUG[1]);rug.renderOrder=-1
/* ---- the globe: the far wall of the glass, then what is in it, then the near wall ---- */
const [GY,GR]=D.globe,INNER=GR-.010,FLOOR=D.top+.071,cut=Math.acos(clamp((D.top+.055-GY)/GR,-1,1)),glassG=new T.SphereGeometry(GR,40,26,0,PI*2,.28,cut-.28)
const glassOf=back=>new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:back?T.BackSide:T.FrontSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:'varying vec3 vN,vW,vC,vL;varying vec4 k;varying float oc;uniform vec3 jolt;void main(){k=vec4(0.);oc=1.;vL=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);w.xyz+=jolt*.8;vW=w.xyz;vC=cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:PAINT+`uniform float dim;void main(){vec3 V=normalize(vC-vW),n=normalize(vN);${back?'n=-n;':''}float nv=max(0.,dot(n,V)),f=pow(1.-nv,${back?'2.2':'2.8'});vec3 e=env(reflect(-V,n));float a=${back?'.10+.30*f':'.035+.78*f'};vec3 o=sqrt(e)*(${back?'.05+.20*f':'.05+.62*f'});
 ${back?'':`// a window of light on the shoulder of the glass, bent with it, and a thin one below
 {vec3 q=normalize(vL);vec2 w=vec2(atan(q.x,q.z)+.62,asin(q.y)-.56);vec2 b=abs(w)/vec2(.30,.24);float p=smoothstep(1.,.90,max(b.x,b.y))*(1.-smoothstep(.035,.015,abs(w.x))*.85)*(1.-smoothstep(.035,.015,abs(w.y))*.85);o+=vec3(1.,.96,.90)*p*.42*(.7+.3*q.y);a=max(a,p*.42);
 vec2 z=vec2(atan(q.x,q.z)-.80,asin(q.y)+.16);float s=smoothstep(.10,.0,abs(z.x-.18*z.y*z.y))*smoothstep(.62,.30,abs(z.y));o+=vec3(1.,.86,.66)*s*.26;a=max(a,s*.26);}`}
 gl_FragColor=vec4(o*dim,min(1.,a));}`})
const glassB=mesh(glassG,glassOf(true)),glassA=mesh(glassG,glassOf(false));glassB.position.y=glassA.position.y=GY;glassB.renderOrder=2;glassA.renderOrder=6
/* ---- the capsules ---- */
const HUES=[0xe8364a,0x2f7fe6,0xf4b62c,0x38b56a,0x9a55e0,0xf07a2c,0xf46fa6,0x28b8c4],N=42,CR=D.cr,HIT=CR*1.045,hot=(top,own)=>new T.ShaderMaterial({uniforms:{...U,own:{value:own||new T.Color(0xffffff)},glow:{value:0},lone:{value:own?1:0}},side:T.DoubleSide,transparent:!!own,vertexShader:`attribute vec4 hue;attribute float open;varying vec3 vN,vW,vC,vL,tint;varying vec4 k;varying float oc,low;uniform vec3 jolt,own;void main(){k=hue;oc=open;vL=position;mat4 M=modelMatrix;tint=own;
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
 tint=instanceColor;
#endif
 vN=normalize(mat3(M)*normal);vec4 w=M*vec4(position,1.);low=w.y;w.xyz+=jolt*.8;vW=w.xyz;vC=cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:PAINT+`varying vec3 tint;varying float low;uniform float glow,lone,dim;void main(){float m=floor(k.a*32.+.5);vec3 V=normalize(vC-vW),n=normalize(vN);bool in_=!gl_FrontFacing||m==5.;if(!gl_FrontFacing)n=-n;float d=dot(n,lit)*.5+.5,a=smoothstep(.36,.64,d),nv=max(0.,dot(n,V)),f=pow(1.-nv,3.),nh=max(0.,dot(n,normalize(lit+V)));vec3 e=env(reflect(-V,n)),c=${top?'mix(vec3(1.),tint,.16)':'tint*tint'},ton=mix(tA,tB,a);
 float ao=mix(mix(.34,1.,smoothstep(${(FLOOR-.02).toFixed(3)},${(FLOOR+.26).toFixed(3)},low)),1.,lone);vec3 o=${top?'c*(.50+.42*a+.25*f)*ton*ao+tint*.10':'mix(c*vec3(.55,.45,.62),c*1.30,a)*ton*ao'}+e*(${top?'.16':'.10'}+.60*f)*mix(.4,1.,ao)+vec3(1.)*pow(nh,50.)*.60*ao;if(in_)o=mix(c*.5,vec3(1.,.90,.62),.35+glow*.65)*(.6+glow);
 o+=mix(tint,vec3(1.,.85,.5),.5)*glow*(.25+.9*f);gl_FragColor=vec4(sqrt(max(o,0.))*mix(dim,1.,lone),1.);}`})
const instA=new T.InstancedMesh(geo.capA,hot(false),N),instB=new T.InstancedMesh(geo.capB,hot(true),N);for(const e of [instA,instB]){e.frustumCulled=false;place.add(e)}instB.instanceMatrix=instA.instanceMatrix
// from further away one plain ball in two colours does for both halves
const instC=new T.InstancedMesh(new T.SphereGeometry(CR*1.02,10,6),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vN,tint;varying float up,low;varying vec3 vV;uniform vec3 jolt;void main(){vec3 k=vec3(1.);
#ifdef USE_INSTANCING_COLOR
 k=instanceColor;
#endif
 tint=k;up=position.y;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
#endif
 vN=normalize(mat3(M)*normal);vec4 w=M*vec4(position,1.);low=w.y;w.xyz+=jolt*.8;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vN,tint,vV;varying float up,low;uniform vec3 tA,tB,lit;uniform float dim;void main(){vec3 n=normalize(vN),V=normalize(vV);float a=smoothstep(.36,.64,dot(n,lit)*.5+.5),f=pow(1.-max(0.,dot(n,V)),3.),nh=max(0.,dot(n,normalize(lit+V))),ao=mix(.34,1.,smoothstep(${(FLOOR-.02).toFixed(3)},${(FLOOR+.26).toFixed(3)},low));vec3 c=mix(tint*tint,mix(vec3(1.),tint,.16)*.8,smoothstep(-.004,.004,up)),o=mix(c*vec3(.55,.45,.62),c*1.25,a)*mix(tA,tB,a)*ao+vec3(1.)*(pow(nh,30.)*.45+f*.14)*ao;gl_FragColor=vec4(sqrt(max(o,0.))*dim,1.);}`}),N);instC.frustumCulled=false;instC.visible=false;place.add(instC);instC.instanceMatrix=instA.instanceMatrix
{const q=new T.Color();for(let i=0;i<N;i++){q.set(HUES[(i*5+(i/8|0))%8]);instA.setColorAt(i,q);instB.setColorAt(i,q);instC.setColorAt(i,q)}}
// they lie in the globe as they fell, and move when it is struck
const B=[];let wake=0;{let sd=7;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647};for(let i=0;i<N;i++){const a=R()*6.283,q=.18*sqrt(R());B.push({p:new V(q*cos(a),FLOOR+HIT+.012*i,q*sin(a)),v:new V((R()-.5)*.4,0,(R()-.5)*.4),q:new Q().setFromEuler(new T.Euler(R()*6,R()*6,R()*6)),out:0})}}
const e1=new V(),e2=new V(),qd=new Q(),m1=new T.Matrix4(),one=new V(1,1,1),none=new V(1e-4,1e-4,1e-4)
function fall(dt,stir=0){const L=2,h=dt/L;for(let k=0;k<L;k++){for(const b of B){b.o=b.o||new V();b.o.copy(b.p);b.v.y-=9.4*h;if(stir){const a=atan2(b.p.x,b.p.z);b.v.x+=cos(a)*stir*h*7;b.v.z-=sin(a)*stir*h*7;b.v.y+=stir*h*(9.5+7*sin(b.p.x*40+time.value*21))}b.p.addScaledVector(b.v,h)}
 for(let q=0;q<4;q++){for(let i=0;i<N;i++){const a=B[i];if(a.out)continue;for(let j=i+1;j<N;j++){const b=B[j];if(b.out)continue;const x=b.p.x-a.p.x;if(x>2*HIT||x<-2*HIT)continue;const y=b.p.y-a.p.y,z=b.p.z-a.p.z,l=x*x+y*y+z*z;if(l>=4*HIT*HIT||l<1e-9)continue;const d=sqrt(l),g=(2*HIT-d)/d*.5;a.p.x-=x*g;a.p.y-=y*g;a.p.z-=z*g;b.p.x+=x*g;b.p.y+=y*g;b.p.z+=z*g}}
  for(const b of B){if(b.p.y<FLOOR+HIT)b.p.y=FLOOR+HIT;const y=b.p.y-GY,l=hypot(b.p.x,y,b.p.z),M=INNER-HIT;if(l>M){const g=M/l;b.p.x*=g;b.p.y=GY+y*g;b.p.z*=g}}}
 for(const b of B){b.v.copy(b.p).sub(b.o).divideScalar(h).multiplyScalar(.988);const sp=b.v.length();if(sp>4)b.v.multiplyScalar(4/sp);if(sp>.03){e1.set(b.v.z,0,-b.v.x);const w=e1.length();if(w>.01)b.q.premultiply(qd.setFromAxisAngle(e1.divideScalar(w),min(.4,w*h/CR)))}}}}
const lay=()=>{for(let i=0;i<N;i++){const b=B[i];m1.compose(b.p,b.q,b.out?none:one);instA.setMatrixAt(i,m1)}instA.instanceMatrix.needsUpdate=true}
for(let i=0;i<150;i++)fall(1/60);for(const b of B)b.v.set(0,0,0);lay()
/* ---- the one that comes out ---- */
const prize=new T.Group(),half=[mesh(geo.bigA,hot(false,new T.Color(HUES[0])),prize),mesh(geo.bigB,hot(true,new T.Color(HUES[0])),prize)];prize.visible=false;place.add(prize);for(const h of half){h.renderOrder=22;h.material.uniforms.jolt={value:new V()}}
const veil=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{k:{value:0},at:{value:new T.Vector2(0,0)},ar:{value:1}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform vec2 at;uniform float k,ar;void main(){float d=length((q-at)*vec2(ar,1.));gl_FragColor=vec4(mix(vec3(.20,.06,.16),vec3(.030,.016,.075),smoothstep(.0,1.1,d)),k*mix(.70,.93,smoothstep(.1,1.3,d)));}'}));veil.renderOrder=20;veil.visible=false
// rays behind it
const rays=mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{time,k:{value:0},tint:{value:new T.Color(0xffd27a)}},transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=position.xy*2.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 q;uniform float time,k;uniform vec3 tint;void main(){float r=length(q),a=atan(q.y,q.x),w=.5+.5*sin(a*9.+time*.7),v=.5+.5*sin(a*14.-time*1.1+1.);float b=(.35*pow(w,2.5)+.25*pow(v,4.))*smoothstep(1.,.12,r)+.9*exp(-r*r*9.);gl_FragColor=vec4(mix(tint,vec3(1.),exp(-r*r*16.))*b*k,1.);}'}));rays.renderOrder=21;rays.visible=false
/* ---- soft lights ---- */
const soft=(()=>{const e=cv(128,128),g=e.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#fff');f.addColorStop(.18,'#ffffffb0');f.addColorStop(.45,'#ffffff40');f.addColorStop(.75,'#ffffff10');f.addColorStop(1,'#fff0');g.fillStyle=f;g.fillRect(0,0,128,128);return new T.CanvasTexture(e)})(),halo=(p,hue,size)=>{const m=new T.Sprite(new T.SpriteMaterial({map:soft,color:hue,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,fog:false}));m.position.set(...p);m.scale.set(size,size,1);m.renderOrder=4;place.add(m);return m}
const halos=[...D.lamps.map(p=>halo([p[0],p[1]-.165,p[2]+.05],0xff5a2c,.95)),halo([0,D.sign[1],D.sign[2]+.12],0xff9a4a,1.9)]
/* ---- he comes a moment after the village, together with nothing else: machine and man are one file ---- */
let man=null,asked=null
const fetchHim=()=>asked||=new Promise(done=>{const put=()=>{try{man=window.makeTora({T,scene:s,height:TALL,wrap:G.wrap});window.TORA=null;man.root.position.set(ME.x,0,ME.z);man.root.rotation.y=TURN;man.root.visible=false;man.mood('calm');const b=new T.Group();for(const g of [geo.capA,geo.capB]){const e=new T.Mesh(g,hot(g===geo.capB,new T.Color(HUES[0])));e.material.transparent=false;e.material.uniforms.jolt={value:new V()};e.frustumCulled=false;b.add(e)}man.ball(b);man.ready.then(()=>{try{r.compile(s,cam)}catch{}done(true)})}catch(e){console.warn('tora',e);done(false)}}
 if(window.TORA)return put();const f=window.TORAFILE;if(!f)return done(false);const e=document.createElement('script');e.src=f;e.onload=()=>{e.remove();put()};e.onerror=()=>{e.remove();asked=null;done(false)};document.head.append(e)})
/* ---- nobody walks through them ---- */
if(field.village&&field.village.free&&!G.at){const F=field.village.free,block=(x,z,R)=>{for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){const u=x+i*.25,v=z+j*.25;if(hypot(u-x,v-z)<R){const a=floor((u-600+60)/.25),b=floor((v+50)/.25);if(a>=0&&b>=0&&a<440&&b<418)F[b*440+a]=0}}};for(const [x,z,R] of [[0,0,.68],[-.22,0,.62],[.22,0,.62],[MX,MZ,.60]]){const a=spot(x,z);block(a.x,a.z,R)}}
/* ---- being there ---- */
const o_=post?post.sign('โทระ','แลกโค้ด'):{high:0,show(){}},wA=new V(.6,.6,.7),wB=new V(1,1,1),way=new V(),dir=new V(-.5,.7,.5),KEYA=new V(.84,.80,.88),KEYB=new V(1.10,1.04,.97),eye=new V(),a1=new V(),a2=new V(),lampC=new V(),lampP=new V()
let peek=0,look=0,lastFar=99,open=false,film='',settled=0,gone=0,mood='wait',met=0,boredT=0,shake=0,stir=0,turnT=9,spinTo=0,spinAt=0,chase='idle',chaseT=0,act=null,runs=0,quietBall=true
const inWindow=()=>post.view.on&&post.view.with===me,lift=(v,lo)=>{const e=max(v.x,v.y,v.z);if(e<lo)v.multiplyScalar(lo/max(.05,e))}
function light(dt,close){if((look-=dt)<=0||close){look=.4;way.copy(field.people(ME.x,ME.z,wA,wB));lift(wA,.58);lift(wB,.84);if(close){const k=smooth(post.view.k),a=YAW-.66;wA.lerp(KEYA,.80*k);wB.lerp(KEYB,.80*k);way.lerp(a1.set(sin(a)*.62,.60,cos(a)*.62),.85*k).normalize()}}
 const e=1-exp(-dt*4);tA.value.lerp(wA,e);tB.value.lerp(wB,e);dir.lerp(way,e);if(dir.lengthSq()<.01)dir.copy(way);lit.value.copy(dir).normalize();if(field.hours)dusk.value+=(field.hours.U.lamp.value-dusk.value)*e;if(man)man.tone(tA.value,tB.value,lit.value)}
/* the bulbs run round. idle: slowly; key: one step for each key; win: all at once and gold; bad: red */
function bulbsRun(dt){chaseT+=dt;const w=bulbs.value,h=bulbHue.value,e=1-exp(-dt*9);let sp=.42,base=.30,amp=.70,waves=3,R=1,Gn=.84,Bl=.52;if(chase==='key'){sp=1.5;if(chaseT>.9)chase='idle'}else if(chase==='ask'){sp=2.6;base=.36}else if(chase==='win'){sp=3.6;base=.45+.35*sin(chaseT*22);amp=.8;waves=2;Gn=.90;Bl=.60}else if(chase==='bad'){sp=0;const f=chaseT<1.5&&sin(chaseT*17)>-.2;base=f?.95:.10;amp=0;R=1;Gn=.16;Bl=.12;if(chaseT>1.7)chase='idle'}
 w.x=(w.x+sp*dt)%64;w.y=waves;w.z+=(base-w.z)*e;w.w+=(amp-w.w)*e;h.x+=(R-h.x)*e;h.y+=(Gn-h.y)*e;h.z+=(Bl-h.z)*e}
const run=k=>{chase=k;chaseT=0}
/* what happens when he strikes it */
function bang(k=1){shake=k;wake=2.4;for(const b of B){const a=random()*6.283;b.v.x+=cos(a)*1.1*k*random();b.v.z+=sin(a)*1.1*k*random();b.v.y+=(1.1+1.7*random())*k}sound('bang',k)}
const shakeV=jolt.value;let shakeT=0
function machine(dt){shakeT=shake>.002?shakeT+dt:0;shake*=exp(-dt*5.2);const q=shake*sin(shakeT*58);shakeV.set(c*q*.022,-abs(q)*.004,-n*q*.022)
 if(stir>0)stir=max(0,stir-dt);if(wake>0||stir>0){wake-=dt;fall(min(dt,1/40),stir>0?1:0);lay();if(wake<=0&&stir<=0){let m=0;for(const b of B)m=max(m,b.v.length());if(m>.06)wake=.4}}
 // the crank goes round by itself, with a click at every quarter
 if(turnT<9){const was=turnT;turnT+=dt;const f=t=>{t=clamp(t/.95,0,1);return smooth(t)*4},u=f(turnT),w=f(was);if(floor(u)>floor(w))sound('click');crank.rotation.z=-u*PI/2;if(turnT>1.05){turnT=9;crank.rotation.z=0}}
 lamps.forEach((l,i)=>{l.rotation.z=.045*sin(time.value*1.1+i*2.1)+shake*.5*sin(shakeT*9+i);l.rotation.x=.035*sin(time.value*.83+i)});const g=(.12+.88*dusk.value)*(.9+.1*sin(time.value*5.1));halos[0].material.opacity=halos[1].material.opacity=.36*g*dim.value;halos[2].material.opacity=.15*g*dim.value*(.7+bulbs.value.z)}
/* ---- the way of the prize: out of the mouth, round the dish, up before the lens, open ---- */
const slideY=z=>{const v=clamp((z-.121)/.174,0,1);return .345-.095*v**1.4},dishY=(x,z)=>{const q=min(1,hypot(x,(z-.293)/.98)/.150),v=2/PI*Math.asin(min(1,q**(1/.85)));return .246-.052*cos(v*PI/2)+.010*v**6}
const holdAt=new V(0,.985,.98)
function prizeRun(dt){if(!act)return;const p=act,was=p.t;p.t+=dt;const t=p.t,on=(a,f)=>{if(was<a&&t>=a)f()}
 on(.0,()=>{man&&man.do('hit');run('key')});if(!man)on(.50,()=>bang(1))
 on(.78,()=>{turnT=0;stir=.95;wake=2.6;run('win');sound('crank')});on(1.30,()=>{let b=null;for(const q of B)if(!q.out&&(!b||q.p.y+.6*hypot(q.p.x,q.p.z)<b.p.y+.6*hypot(b.p.x,b.p.z)))b=q;if(b){const i=B.indexOf(b),h=HUES[(i*5+(i/8|0))%8];for(const m of half)m.material.uniforms.own.value.set(p.hue||h);b.out=1;p.gone=b}sound('clunk')});on(1.45,()=>{film='dish';p.on&&p.on('drop')})
 if(t>1.72&&p.stage<1){p.stage=1;prize.visible=true;half[0].position.set(0,0,0);half[1].position.set(0,0,0);half[0].quaternion.identity();half[1].quaternion.identity();prize.scale.setScalar(1);sound('roll')}
 if(p.stage===1){const u=t-1.72,z=.352-.231*exp(-3.3*u)*cos(6.4*u),x=.034*exp(-2.4*u)*sin(4.1*u),y=max(z<.30?slideY(z):0,z>.255?dishY(x,z):0)+CR*1.03,h=.045*abs(sin(max(0,u-.32)*13))*exp(-max(0,u-.32)*4.2)*(u>.32?1:0);prize.position.set(x,y+h,z);prize.rotation.set((z-.12)/CR,0,-x/CR*.8+.5);on(1.72+.33,()=>sound('dish'));on(1.72+.58,()=>sound('dish2'));if(u>1.25){p.stage=2;p.from=prize.position.clone();p.fq=prize.quaternion.clone();p.u=t;film='open';p.on&&p.on('rise');sound('rise')}}
 if(p.stage>=2){const u=t-p.u,k=smooth(u/.62),b=sin(time.value*2.1)*.012;prize.position.copy(p.from).lerp(holdAt,k);prize.position.y+=.10*sin(k*PI)+b*k;prize.scale.setScalar(mix(1,2.15,k));veil.visible=rays.visible=true;veil.material.uniforms.k.value=k;dim.value=mix(1,.55,k)
  if(p.stage===2){const w=u>.62?exp(-((u-.62)%.55)*7)*sin(((u-.62)%.55)*46)*.16:0;qd.setFromEuler(e_.set(.32,-.38+w*.6,w,'YXZ'));prize.quaternion.copy(p.fq).slerp(qd,k);rays.material.uniforms.k.value=k*.30+(u>.62?.12*exp(-((u-.62)%.55)*6):0);for(const m of half)m.material.uniforms.glow.value=k*.10+(u>.62?.35*exp(-((u-.62)%.55)*6):0)
   for(const q of [.62,1.17])on(p.u+q,()=>sound('knock'));on(p.u+.66,()=>p.on&&p.on('ready'));if(p.go&&u>.70||u>1.95){p.stage=3;p.v=t;sound('pop');p.on&&p.on('open');burst()}}
  if(p.stage===3){const v=t-p.v,f=1-exp(-v*7);half[1].position.set(-.020*f,.132*f+.010*sin(v*1.9),-.045*f);half[1].rotation.set(-.55*f,0,.32*f);half[0].position.set(.010*f,-.136*f-.009*sin(v*1.7),0);half[0].rotation.set(.16*f,0,-.10*f);const g=exp(-v*2.2);rays.material.uniforms.k.value=.62+1.10*g;for(const m of half)m.material.uniforms.glow.value=.30+.7*g;prize.position.y-=.02*f}
  rays.position.copy(prize.position);rays.scale.setScalar(2.4+.7*(p.stage===3?1-exp(-(t-p.v)*5):0));a1.copy(prize.position);place.localToWorld(a1).project(cam);veil.material.uniforms.at.value.set(a1.x,a1.y);veil.material.uniforms.ar.value=cam.aspect}}
const e_=new T.Euler()
function burst(){const E=G.air&&G.air();if(!E||!E.sparks)return;E.sparks.m.renderOrder=23;a2.copy(prize.position);place.localToWorld(a2);const H=[[1,.80,.34],[1,.95,.75],[1,.52,.42],[.50,.82,1],[.72,1,.62]];for(let i=0;i<46;i++){const a=random()*6.283,b=(random()-.35)*2,q=.35+1.25*random();E.sparks.add(a2.x,a2.y,a2.z,(cos(a)*q)*c+n*.35*random(),sin(a)*q*.9+.5,-(cos(a)*q)*n+c*.35*random(),.7+1.0*random(),.022+.040*random(),1.1,1.9,-9,H[random()*H.length|0],1,random()*.06)}}
function endPrize(){if(act&&act.gone){act.gone.out=0;act.gone.p.set((random()-.5)*.1,GY+.16,(random()-.5)*.1);act.gone.v.set(0,0,0);wake=1.6}act=null;prize.visible=veil.visible=rays.visible=false;dim.value=1;film='';const E=G.air&&G.air();if(E&&E.sparks)E.sparks.m.renderOrder=0;for(const m of half)m.material.uniforms.glow.value=0;run('idle')}
/* ---- one picture ---- */
function frame(dt){const V_=inWindow(),here=field.place==='village'||P.x>300&&P.x<900||V_,d=hypot(P.x-ME.x,P.z-ME.z),far=V_?0:hypot(cam.position.x-ME.x,cam.position.z-ME.z);time.value=(time.value+dt)%3600
 settled=P.x>300&&P.x<900&&!document.body.classList.contains('loading')&&!document.body.classList.contains('gated')?settled+dt:0;if(!asked&&(V_||settled>2.2&&(!post.girl===false||settled>10)))fetchHim()
 const on=here&&far<74;place.visible=on;if(!on){o_.show(dt,ME.x,2.3,ME.z,99,false);mark.visible=false;if(man){man.root.visible=false;if(!here&&gone>=0&&(gone+=dt)>15){gone=-1;for(const m of man.maps)m.dispose()}}return}
 gone=0;const close=V_||far<24;instA.visible=instB.visible=V_||far<8.5;instC.visible=!instA.visible&&far<46;light(dt,V_);bulbsRun(dt);machine(dt);prizeRun(dt)
 if(!man)return;man.root.visible=true;man.ink.visible=V_||far<17&&field.level<3;{const e=r.domElement,k=r.getPixelRatio();man.glass(e.width/k,e.height/k)}
 a1.set(.05,1.0,.42);place.localToWorld(a1);man.lamp(a1,lampC.copy(bulbHue.value).multiplyScalar((V_?.24:.20)*dusk.value*(bulbs.value.z+bulbs.value.w*.5)*dim.value))
 /* what he does */
 peek=max(0,peek-dt)
 let to=null;const near_=d<5.0&&!G.busy();if(V_){to=eye.copy(cam.position);to.y=max(to.y,open?1.86:1.62);if(open&&!film&&(peek>0||sin(time.value*.37)>.80)){a2.set(.72,1.96,2.8);place.localToWorld(a2);to=eye.copy(a2)}else if(film){a2.copy(film==='open'?holdAt:a2.set(.0,.35,.45));if(film!=='open')place.localToWorld(a2);else place.localToWorld(a2);to=eye.copy(a2)}}
 else if(near_){to=eye.set(P.x,P.y+1.42,P.z);if(mood!=='meet'){mood='meet';met=0;man.stand('belt');man.free=false;man.do('');setTimeout(()=>{mood==='meet'&&man.greet()},160)}met+=dt;if(met>13&&!man.doing){met=5;man.do('neck')}}
 else if(mood==='meet'&&d>6.8||mood==='wait'){mood='alone';boredT=3;man.stand('cross');man.free=true}
 if(!V_&&mood==='alone'&&(boredT-=dt)<0){runs++;if(runs%2){man.free=false;man.stand('belt');man.do('toss');boredT=8.4}else{man.do('');man.stand('cross');man.free=true;boredT=11}}
 {const goal=V_?post.view.mode==='talk'&&!open?gAz+.10:YAW+.10+(film?.12:0):near_?clamp(near(atan2(P.x-ME.x,P.z-ME.z),TURN),-.9,.9)+TURN:TURN,a=near(goal,man.root.rotation.y);if(abs(a)>.02)man.root.rotation.y+=clamp(a*3.2,-2.2,2.2)*dt}
 if(!(film&&act&&act.stage>=2)||far>0||true)man.frame(dt,to);for(const e of man.events){const v=V_?1:max(0,1-far/12);if(e.type==='hit'){bang(1)}else if(v>.03&&!P.down)sound(e.type,v*v)}man.events.length=0
 if(!V_){o_.show(dt,ME.x,TALL+.13,ME.z,far,true);badge(dt,far)}else{mark.visible=false;mark.material.opacity=0}lastFar=far}
/* ---- over his head: a capsule that hops as long as one has never been there ---- */
const mark=(()=>{const e=cv(192,192),m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(e),transparent:true,depthTest:false,depthWrite:false,opacity:0,fog:false}));m.visible=false;m.renderOrder=9;m.center.set(.5,.1);s.add(m);const g=e.getContext('2d');g.translate(96,100);g.shadowColor='#1a0a2480';g.shadowBlur=9;g.shadowOffsetY=5;g.beginPath();g.arc(0,0,70,0,7);g.fillStyle='#2a1220';g.fill();g.shadowColor='transparent';let f=g.createLinearGradient(0,-66,0,66);f.addColorStop(0,'#fff0b8');f.addColorStop(.5,'#f0b84a');f.addColorStop(1,'#b86a1c');g.beginPath();g.arc(0,0,65,0,7);g.fillStyle=f;g.fill();f=g.createRadialGradient(-10,-16,4,0,0,56);f.addColorStop(0,'#5a66c8');f.addColorStop(1,'#1c2050');g.beginPath();g.arc(0,0,54,0,7);g.fillStyle=f;g.fill()
 g.save();g.rotate(-.42);const R=37;g.beginPath();g.arc(0,0,R+4.5,0,7);g.fillStyle='#1a0c1c';g.fill();f=g.createLinearGradient(0,-R,0,0);f.addColorStop(0,'#ffffff');f.addColorStop(1,'#d5def4');g.beginPath();g.arc(0,0,R,PI,0);g.closePath();g.fillStyle=f;g.fill();f=g.createLinearGradient(0,0,0,R);f.addColorStop(0,'#ff5a66');f.addColorStop(1,'#a8182e');g.beginPath();g.arc(0,0,R,0,PI);g.closePath();g.fillStyle=f;g.fill();g.fillStyle='#1a0c1c';g.fillRect(-R-2,-3.5,2*R+4,7);g.beginPath();g.ellipse(-13,-19,9,5.5,-.6,0,7);g.fillStyle='#fff';g.fill();g.restore();m.material.map.needsUpdate=true;return m})()
let hop=0;function badge(dt,far){const k=mark.material.opacity+=((far<42?smooth((42-far)/8):0)-mark.material.opacity)*(1-exp(-dt*9));mark.visible=k>.01;if(!mark.visible)return;const busy=G.ready&&G.ready();hop+=dt/(busy?1.15:3.4);let up=0,sx=1,sy=1;if(busy){const u=hop%1;if(u<.58){const t=u/.58;up=4*t*(1-t)*.26;sy=1+.08*(1-abs(2*t-1));sx=2-sy}else{const t=(u-.58)/.42,e=exp(-t*5)*cos(t*13);sy=1-.20*e;sx=1+.14*e}}else up=.04*sin(hop*2*PI)
 const z=max(.36,min(2.0,2*far*tan(cam.fov*PI/360)/innerHeight*50));mark.position.set(ME.x,TALL+.15+o_.high*(.10+.88*smooth((26-far)/6))+.02+up*z,ME.z);mark.scale.set(z*sx,z*sy,1)}
/* ---- the lens ---- */
const goalM=new T.Matrix4(),aim=new V(),upv=new V(0,1,0),TALKLENS=30;let gAz=YAW
const fly={p:new V(),t:new V()}
function lens(goal){const w=innerWidth,h=innerHeight,lying=w>h,a=w/h
 if(!open){ // talking: his head and chest beside the sheet of paper
  const top=lying?.10:max(.085,58/h),bot=lying?1:(h-214)/h,sh=lying?1.10:1.0,side=lying?-.24:0,tn=lying?-.20:.24;let span=sh/(bot-top);if(!lying)span=max(span,.90/a);const Y=TALL+.02+top*span-span/2,d=span/2/tan(TALKLENS*PI/360),az=YAW+tn,ox=-side*span*a,cx=cos(az),cz=-sin(az),y=max(Y,min(TALL*.88,Y+.42));goal.sx=goal.sy=0;goal.p.set(ME.x+sin(az)*d+cx*ox,y,ME.z+cos(az)*d+cz*ox);aim.set(ME.x+cx*ox,Y,ME.z+cz*ox);goalM.lookAt(goal.p,aim,upv);goal.q.setFromRotationMatrix(goalM);goal.f=TALKLENS;goal.az=gAz=az;return goal}
 // the window: machine and man from a little to one side, upright; what is off the middle is moved there by shifting the lens
 const b=G.box(),bw=b.x1-b.x0,bh=b.y1-b.y0,col=(b.x0+b.x1)/2;let FAR=3.9,EYE=1.30,k,row,x0,z0=.05,off=.10,y0
 if(film==='dish'){FAR=1.75;EYE=.80;k=bh/.92;x0=0;z0=.30;y0=.50;off=.16;row=b.y0+bh*.52}
 else if(film==='open'){FAR=2.3;EYE=1.02;k=bh/1.42;x0=0;z0=.98;y0=holdAt.y;off=.0;row=b.y0+bh*(b.mid||.50)}
 else if(film==='hit'){k=min(bh/2.02,bw/1.9);x0=-.34;y0=1.16;row=b.y0+bh*.5;off=.16}
 else{k=min(bh/2.10,bw/1.88);x0=-.30;y0=1.205;row=b.y0+bh*.5}
 const az=YAW+off,o=spot(x0,z0),ex=o.x+sin(az)*FAR,ez=o.z+cos(az)*FAR;goal.p.set(ex,EYE,ez);aim.set(o.x,EYE,o.z);goalM.lookAt(goal.p,aim,upv);goal.q.setFromRotationMatrix(goalM);goal.f=2*atan(h/k/2/FAR)*180/PI;const R=row-(EYE-y0)*k;goal.sy=1-2*(R)/h;goal.sx=2*col/w-1;goal.az=gAz=az;return goal}
/* ---- sounds ---- */
function sound(k,v=1){const S=G.sound&&G.sound();if(!S||!S.now)return;let t;try{t=S.now()}catch{return}const {tone,noise}=S,ball=(d,g)=>{tone(t+d,.045,{type:'sine',f0:900+900*random(),f1:500,gain:g*v,attack:.0008});noise(t+d,.018,{type:'bandpass',f0:3200+2200*random(),f1:2400,q:2.2,gain:g*1.1*v+.0005,attack:.0008})}
 if(k==='bang'){tone(t,.26,{f0:150,f1:46,gain:.95*v,attack:.001});noise(t,.10,{type:'lowpass',f0:1900,f1:240,q:.8,gain:.75*v,attack:.001});for(const [f,g] of [[412,.12],[655,.09],[1180,.05]])tone(t,.55,{type:'triangle',f0:f*(1+.01*random()),f1:f*.99,gain:g*v,attack:.001});for(let i=0;i<22;i++)ball(.06+.55*random()**1.4,.055*(1-i/40))}
 else if(k==='click'){noise(t,.022,{type:'highpass',f0:3600,f1:2200,q:1.2,gain:.26,attack:.0006});tone(t,.05,{type:'square',f0:210,f1:120,gain:.10,attack:.001})}
 else if(k==='crank'){for(let i=0;i<30;i++)ball(.05+1.0*random(),.030);noise(t,.95,{type:'bandpass',f0:420,f1:640,q:1.4,gain:.07,attack:.1})}
 else if(k==='clunk'){tone(t+.12,.12,{f0:220,f1:90,gain:.42,attack:.001});noise(t+.12,.05,{type:'lowpass',f0:1400,f1:500,q:.8,gain:.35,attack:.001})}
 else if(k==='roll'){noise(t,.42,{type:'bandpass',f0:680,f1:1250,q:2.4,gain:.17,attack:.05});for(let i=0;i<7;i++)ball(.05*i,.03)}
 else if(k==='dish'){for(const [f,g] of [[1320,.10],[2210,.06],[3460,.03]])tone(t,.42,{type:'sine',f0:f,f1:f*.995,gain:g,attack:.0008});ball(0,.12)}
 else if(k==='dish2'){for(const [f,g] of [[1320,.05],[2210,.03]])tone(t,.30,{type:'sine',f0:f,f1:f*.995,gain:g,attack:.0008});ball(0,.07)}
 else if(k==='rise'){tone(t,.60,{type:'sine',f0:392,f1:1175,gain:.10,attack:.05});tone(t,.60,{type:'triangle',f0:588,f1:1760,gain:.045,attack:.08});noise(t,.6,{type:'highpass',f0:2600,f1:7800,q:.6,gain:.045,attack:.2})}
 else if(k==='knock'){tone(t,.10,{type:'triangle',f0:330,f1:240,gain:.18,attack:.001});ball(.02,.10);ball(.07,.07)}
 else if(k==='pop'){tone(t,.10,{type:'sine',f0:260,f1:1500,gain:.45,attack:.001});noise(t,.07,{type:'highpass',f0:2600,f1:900,q:.6,gain:.5,attack:.0006});[[523,.04],[659,.10],[784,.16],[1047,.24],[1319,.24],[1568,.24]].forEach(([f,d],i)=>tone(t+d,i>2?1.15:.30,{type:'triangle',f0:f,f1:f*.999,gain:i>2?.10:.13,attack:.004}));noise(t+.2,.9,{type:'highpass',f0:4200,f1:9800,q:.5,gain:.07,attack:.12});for(let i=0;i<6;i++)tone(t+.32+i*.07,.35,{type:'sine',f0:2093*[1,1.26,1.5,2,2.52,3][i],f1:2093*[1,1.26,1.5,2,2.52,3][i],gain:.032,attack:.002})}
 else if(k==='bad'){for(const [d,f] of [[0,196],[.17,147]]){tone(t+d,.16,{type:'sawtooth',f0:f,f1:f*.97,gain:.10,attack:.004});tone(t+d,.16,{type:'square',f0:f*1.01,f1:f*.98,gain:.06,attack:.004})}}
 else if(k==='crack'){for(let i=0;i<3;i++)noise(t+i*.034+random()*.012,.014,{type:'bandpass',f0:2100+800*random(),f1:1500,q:1.8,gain:.30*v,attack:.0005})}
 else if(k==='catch'){if(v>.2){tone(t,.05,{type:'sine',f0:420,f1:220,gain:.10*v,attack:.001});noise(t,.025,{type:'lowpass',f0:1500,f1:600,q:.8,gain:.12*v,attack:.001})}}}
/* ---- what the window asks for ---- */
const me={name:'โทระ',title:'เจ้าของตู้แคปซูล',hue:'#a3202e',icon:'capsule',pill:'',voice:360,x:ME.x,z:ME.z,floor:0,tall:TALL,yaw:YAW,wide:.24,reach:4.3,near:2.9,sign:o_,cut:true,isle:false,get here(){return !!man},
 speak:k=>man&&man.speak(k),hush:()=>man&&man.hush(),mood:k=>man&&man.mood(k==='smile'?'calm':k),greet:()=>man&&man.greet(),to:()=>{const a=spot(MX+.30,1.95);return {x:a.x,z:a.z,stop:.5}},begin:()=>{if(man){man.free=false;man.stand('talk');man.do('')}return G.words(me)},frame,lens,stage:()=>null,fetch:fetchHim,spot,sound,run,get man(){return man},at:{x:ME.x,z:ME.z},look:{x:X,z:Z},
 window(on){open=on;endPrize();mood='wait';if(!man)return;man.mood('calm');man.hush();man.free=false;man.do('');man.stand(on?'lean':'belt')},
 key(){run('key');peek=1.1;sound('click')},point(){man&&!man.doing&&man.do('point')},
 fail(k){run('bad');sound('bad');if(man){man.mood('bored');man.do(k==='wrong'?runs++%2?'scratch':'shrug':'shrug');setTimeout(()=>man.mood('calm'),2400)}},
 // hooks.on: 'drop', 'rise', 'ready', 'open'. go(): open it now
 win(o={}){endPrize();film='hit';act={t:-.001,stage:0,on:o.on,hue:o.hue};return {go(){if(act)act.go=true},hurry(){if(act&&act.stage<2){if(!prize.visible){prize.visible=true;prize.position.set(0,.30,.36)}if(turnT<9){turnT=9;crank.rotation.z=0}stir=0;act.stage=2;act.from=prize.position.clone();act.fq=prize.quaternion.clone();act.u=act.t;film='open';for(const h of half){h.position.set(0,0,0);h.quaternion.identity()}act.on&&act.on('rise');sound('rise')}else if(act)act.go=true}}},
 cheer(){if(man){man.mood('calm');man.do('thumb')}},done(){endPrize();if(man){man.do('');man.stand('lean')}},get film(){return film},where(){a1.copy(holdAt);place.localToWorld(a1).project(cam);return {x:(a1.x+1)/2*innerWidth,y:(1-a1.y)/2*innerHeight}},
 _:{place,B,get act(){return act},bang,dim,bulbs,lit,tA,tB,dusk}}
return me}
