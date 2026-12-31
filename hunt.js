/* The fish of the sunken town that fight: the blowfish, the fang fish, the knight with the blade, and their lord with the iron jaw.
   window.makeFish(G) -> bodies that swim (body), and what they do (hunt): the same targets the meadow has, so that every blow, bar, drop and quest works on them as it is.
   One phone of a party thinks for them, like in the meadow; the others play what they are told. */
(()=>{
const {sin,cos,abs,max,min,hypot,floor,sqrt,exp,PI,atan2,random,round,sign}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},rr=(a,b)=>a+(b-a)*random(),wrap=a=>atan2(sin(a),cos(a))
/* ---- bodies ---- */
// glow: what is cyan on the picture shines by itself; reach: metres from the middle to the nose; wave, bend: how supple it is
const LOOK={fang:{tex:'fang',glow:0,ink:.011,wave:.085,k:4.4,flap:.16},puff:{tex:'puff',glow:0,ink:.010,wave:.035,k:3.2,flap:.15},sword:{tex:'sword',glow:1,ink:.011,wave:.075,k:3.9,flap:.12},boss:{tex:'boss',glow:1,ink:.034,wave:.34,k:3.4,flap:.55}}
window.makeFishBodies=function({T,reef,files,veilA,veilB,U}){
const V=T.Vector3,P=reef.open(reef.packet.fish),SHAPE={},pics={},waits=[]
for(const name of ['fang','puff','sword','boss']){const h=P.H[name],n=h.n,g=new T.BufferGeometry(),ix=P.tris(h.m);g.setAttribute('position',new T.BufferAttribute(P.spots(n,h.lo,h.rg),3));g.setAttribute('normal',new T.BufferAttribute(P.turns(n),4,true));const u=new Uint16Array(n*2),p=new Uint8Array(n*4);P.p16(n,u,2,0);P.p16(n,u,2,1);for(let j=0;j<4;j++)P.p8(n,p,4,j);const fx=new Uint16Array(h.far*3);P.p16(h.far*3,fx,1,0);g.setAttribute('uv',new T.BufferAttribute(u,2,true));g.setAttribute('part',new T.BufferAttribute(p,4,true));g.setIndex(ix);const l=new T.BufferGeometry();for(const a of ['position','normal','uv','part'])l.setAttribute(a,g.attributes[a]);l.setIndex(new T.BufferAttribute(fx,1))
 const k=new T.BufferGeometry();for(const a of ['position','normal','part'])k.setAttribute(a,g.attributes[a]);k.setIndex(new T.BufferAttribute(ix.array.subarray(0,h.ink*3),1));g.boundingSphere=k.boundingSphere=l.boundingSphere=new T.Sphere(new V(h.ball[0],h.ball[1],h.ball[2]),h.ball[3]*1.5);SHAPE[name]={g,k,l,h}
 const t=pics[name]=new T.Texture();t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;waits.push(reef.bring(files[name]).then(b=>new Promise((ok,no)=>{const src=URL.createObjectURL(new Blob([b],{type:'image/webp'})),im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;URL.revokeObjectURL(src);ok()};im.onerror=()=>no(Error('fish '+name));im.src=src})))}
// jaw: opens round its hinge; puff: a ball with its spines out; fins beat; the whole of it bends from the head to the tail
const SWIM=`attribute vec4 part;uniform vec4 pose,gait,build,curl;uniform vec3 hinge;uniform float time;
void bow(inout float y,inout float z,inout float a,inout float b,float k){float f=-k*z,c=cos(f),s=sin(f),y0=y,a0=a;y=(1.-c)/k+y0*c;z=-s/k+y0*s;a=a0*c-b*s;b=a0*s+b*c;}
void swim(inout vec3 p,inout vec3 n){float kd=floor(part.z*255.+.5),f=part.y;
 if(part.x>0.){float a=pose.x*part.x,c=cos(a),s=sin(a);vec2 q=p.yz-hinge.xy;p.yz=hinge.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
 if(pose.y>0.){float e=smoothstep(-.55,-.15,p.z);p*=1.+.44*pose.y*e;if(kd>6.5)p+=normalize(p)*f*.13*pose.y;}
 if(kd>.5&&kd<2.5){float d=kd<1.5?1.:-1.,b=sin(gait.y-part.w*1.4-f*.9)*gait.z;p.y+=b*f*build.w;p.x+=d*abs(b)*f*build.w*-.25;p.z+=f*build.w*.35*cos(gait.y-part.w);}
 else if(kd>2.5&&kd<6.5&&kd!=5.)p.x+=f*f*build.w*(.42*sin(gait.x*1.0-part.w*3.4-1.2)+pose.z*-.5);
 float u=clamp((hinge.z-p.z)/build.x,0.,1.35),w=gait.x-u*build.z,e=.10+.18*u+.78*u*u,o=build.y*gait.w*e*sin(w)+pose.z*u*u*build.x*.42;float s=(build.y*gait.w*(e*cos(w)*build.z+(.18+1.56*u)*-sin(w))/build.x)-pose.z*u*.84;
 p.x+=o;n.z-=n.x*clamp(-s,-1.,1.);
 if(abs(curl.x)>.002){float k=1.+curl.x,q=1./sqrt(k);p=vec3(p.xy*q,p.z*k);n=vec3(n.xy/q,n.z/k);}
 if(abs(curl.y)>.002){float a=curl.y*(u-.3),c=cos(a),q=sin(a);mat2 m=mat2(c,q,-q,c);p.xy=m*p.xy;n.xy=m*n.xy;}
 if(abs(curl.z)>.004)bow(p.y,p.z,n.y,n.z,curl.z/build.x);
 if(abs(curl.w)>.004)bow(p.x,p.z,n.x,n.z,curl.w/build.x);
 n=normalize(n);}
`
const shaded=(name,ink)=>`varying vec3 wp,nn;varying vec2 st;varying float gone,eye;${ink?'uniform vec3 lum;uniform vec4 flash;':`uniform sampler2D map;uniform vec3 lum;uniform vec4 flash;`}${reef.TONE}${reef.WATER}${reef.VEIL}${reef.WEB}
void main(){veil();if(flash.z<.99&&flash.z<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy)+3.,vec2(.06711056,.00583715)))))discard;
${ink?'vec3 o=vec3(.0035,.006,.022)+vec3(.55,.05,.02)*flash.y*.18;gl_FragColor=vec4(gloom(tone(haze(o,wp,gone))),1.);':`vec3 c=texture2D(map,st).rgb,N=normalize(nn),V=normalize(cameraPosition-vec3(2400.,0.,0.)-wp);if(!gl_FrontFacing)N=-N;float nv=clamp(dot(N,V),0.,1.);
 float g=${LOOK[name].glow?'smoothstep(.13,.36,min(c.g,c.b)-c.r)*(1.-eye)':'0.'},m=max(c.r,max(c.g,c.b));vec3 glo=mix(c,vec3(1.,.20,.07)*m,flash.y);
 float b=smoothstep(-.10,.16,dot(N,SUN)),t=smoothstep(-.75,.15,dot(N,SUN));vec3 L=skyC*lum.x*(.46+.30*N.y+.18*t)+sunC*lum.y*(.10+.66*b)*(.55+.45*web(wp))+lampC*lum.z*.8+vec3(.26,.24,.17)*skyC*lum.x*(.5-.5*N.y)*.8;
 vec3 o=c*c*(L*1.14+.05);o=mix(o,o*vec3(1.25,.62,.62)+vec3(.05,.0,.0),flash.y*.45);vec3 H=normalize(SUN+V);o+=sunC*lum.y*pow(max(0.,dot(N,H)),36.)*.20*b;o+=(skyC*.55+sunC*.12)*lum.x*smoothstep(.62,.90,1.-nv)*(.35+.65*max(0.,N.y*.7+.3))*.55*(c*.6+.4);
 o=mix(o,glo*glo*(1.35+.35*sin(time*2.3+wp.z)),g);vec3 ey=mix(c,vec3(1.,.16,.05)*m,flash.y*.8);o=mix(o,ey*ey*(.85+.9*flash.y+flash.w*.6)+c*c*L*.35,eye*smoothstep(.10,.30,m));o=mix(o,vec3(1.25,1.3,1.35),flash.x);
 gl_FragColor=vec4(gloom(tone(haze(o,wp,gone*(1.-.5*max(g,eye))))),1.);`}}`
const VERT=ink=>`${SWIM}varying vec3 wp,nn;varying vec2 st;varying float gone,eye;${ink?'uniform float line;':''}void main(){vec3 p=position,n=normal;swim(p,n);eye=step(4.5,part.z*255.)*step(part.z*255.,5.5);vec4 w=modelMatrix*vec4(p,1.);nn=normalize(mat3(modelMatrix)*n);gone=distance(w.xyz,cameraPosition);${ink?'w.xyz+=nn*line*clamp(gone*.105,.45,2.2)*(1.-eye);':''}wp=w.xyz-vec3(2400.,0.,0.);st=${ink?'vec2(0.)':'uv'};gl_Position=projectionMatrix*viewMatrix*w;}`
const base={},baseInk={}
function body(name){const L=LOOK[name],{g,k,h}=SHAPE[name],own={pose:{value:new T.Vector4(0,0,0,0)},curl:{value:new T.Vector4(0,0,0,0)},gait:{value:new T.Vector4(random()*6,random()*6,1,1)},build:{value:new T.Vector4(h.z[1]-h.z[0],L.wave,L.k,L.flap)},hinge:{value:new V(h.hinge[0],h.hinge[1],h.z[1])},lum:{value:new V(.5,.6,0)},flash:{value:new T.Vector4(0,0,1,0)},line:{value:L.ink}}
 const make=(ink)=>{const store=ink?baseInk:base;let m=store[name];if(!m)m=store[name]=reef.mat({uniforms:ink?{}:{map:{value:pics[name]}},side:ink?T.BackSide:T.DoubleSide,vertexShader:VERT(ink),fragmentShader:shaded(name,ink)});const c=new T.ShaderMaterial({extensions:{derivatives:true},side:m.side,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,uniforms:{...m.uniforms,...own}});return c}
 const o=new T.Object3D(),a=new T.Mesh(g,make(false)),b=new T.Mesh(k,make(true));a.name='fish:'+name;b.name='fish:ink';o.add(a,b);a.renderOrder=2;b.renderOrder=2;o.rotation.order='YXZ'
 return Object.assign(o,{kind:name,own,shape:h,mesh:a,ink:b,beat:rr(.9,1.1),jaw:0,bend:0,puff:0,sway:1,
  // far away a third of the triangles is enough, and no drawn line
  far(d){const s=SHAPE[name],q=d>(name==='boss'?26:15);a.geometry=q?s.l:s.g;b.visible=d<(name==='boss'?34:20)}})}
return {body,SHAPE,pics,ready:Promise.all(waits),drop(){for(const k in pics)pics[k].dispose()}}}
/* ---- the hunt ---- */
const FOLK={puff:{name:'ปักเป้าหนาม',rank:3,size:1,hover:.50,sight:4.4,speed:1.5,turn:6,shade:.62},fang:{name:'ปลาเขี้ยวเลือด',rank:4,size:1,hover:.62,sight:5.8,speed:3.5,turn:10,shade:.62},sword:{name:'อัศวินปลาดาบ',rank:5,size:1.1,hover:.70,sight:7.5,speed:3.0,turn:8,shade:.72},boss:{name:'จ้าวสมุทรกรามเหล็ก',rank:9,size:3.2,hover:.42,sight:11.5,speed:3.1,turn:4.2,shade:2.6}}
// the lord stays on his round floor at the end of the street; the others live in shoals all over the sea (their homes come with the place)
const LAIR=[0,-125],MID=[0,-117],OXM=2400,MOAT=20.6,ASLEEP=60
const ST=['idle','roam','home','chase','wind','leap','rest','stun','think','sleep','roar','spit','call'],BUSY=['wind','leap'],r2=v=>round(v*100)/100
window.makeFish=function(G){
const {T,scene,S,P,CB,reef,files,veilA,veilB,U,H,allowed,time,link,mates,away,cam}=G,W=CB.wild,SFX=W.sfx,V=T.Vector3,OX=reef.OX,NEAR=48,HELP=2.3,v0=new V()
const bodies=window.makeFishBodies({T,reef,files,veilA,veilB,U}),pack=new T.Group();pack.name='fish';pack.visible=false;scene.add(pack)
const tools=()=>SFX.tools,loud=(t,f)=>{const d=hypot(t.x-P.x,t.z-P.z),v=clamp(1.15-d/24);if(v>.05)SFX.far(v,f)}
const EMBER={burn:1}
/* ---- voices under water ---- all of them dull, with bubbles */
const VOICE={blub(n=3,g=.16){const s=tools();if(!s)return;const t=s.now();for(let i=0;i<n;i++){const f=rr(220,520);s.tone(t+i*rr(.05,.11),.09,{f0:f,f1:f*rr(1.5,2.1),gain:g*rr(.5,1),attack:.012})}},
 snap(big){const s=tools();if(!s)return;const t=s.now();s.noise(t,big?.16:.07,{type:'bandpass',f0:big?1500:2600,f1:500,q:.9,gain:big?.75:.42,attack:.001});s.tone(t,big?.34:.12,{type:'triangle',f0:big?150:320,f1:big?40:110,gain:big?.85:.36,attack:.001});if(big){s.tone(t+.01,.10,{type:'square',f0:620,f1:240,gain:.10,attack:.001});s.noise(t+.04,.5,{type:'lowpass',f0:900,f1:90,q:.6,gain:.45,attack:.004})}},
 swell(){const s=tools();if(!s)return;const t=s.now();s.tone(t,.85,{type:'triangle',f0:120,f1:420,gain:.22,attack:.12});s.noise(t,.85,{type:'bandpass',f0:240,f1:900,q:1.6,gain:.20,attack:.3})},
 burst(){const s=tools();if(!s)return;const t=s.now();s.tone(t,.30,{f0:260,f1:52,gain:.70,attack:.001});s.noise(t,.22,{type:'bandpass',f0:3000,f1:500,q:.8,gain:.48,attack:.001});VOICE.blub(6,.14)},
 rush(big){const s=tools();if(!s)return;const t=s.now();s.noise(t,big?.8:.42,{type:'bandpass',f0:big?260:700,f1:big?1500:2600,q:.8,gain:big?.8:.42,attack:.05});s.tone(t,big?.8:.35,{f0:big?64:150,f1:big?38:70,gain:big?.6:.24,attack:.03})},
 roar(){const s=tools();if(!s)return;const t=s.now();for(const [f,g,d] of [[74,.40,0],[91,.28,.03],[56,.42,.05]])s.tone(t+d,1.5,{type:'sawtooth',f0:f*1.35,f1:f*.62,gain:g*.55,attack:.12});s.noise(t,1.5,{type:'lowpass',f0:1100,f1:130,q:.8,gain:.75,attack:.10});s.noise(t+.05,1.1,{type:'bandpass',f0:520,f1:210,q:2.2,gain:.42,attack:.16});setTimeout(()=>VOICE.blub(8,.13),500)},
 whip(){const s=tools();if(!s)return;const t=s.now();s.noise(t,.30,{type:'bandpass',f0:500,f1:3400,q:1.4,gain:.46,attack:.09});s.noise(t+.16,.26,{type:'bandpass',f0:2600,f1:420,q:1.1,gain:.30,attack:.02})},
 spines(){const s=tools();if(!s)return;const t=s.now();for(let i=0;i<5;i++)s.noise(t+i*.022,.07,{type:'bandpass',f0:rr(3000,5200),f1:1200,q:1.3,gain:.26,attack:.001});s.tone(t,.16,{f0:420,f1:120,gain:.30,attack:.001})},
 gather(){const s=tools();if(!s)return;const t=s.now();s.tone(t,1.0,{type:'sawtooth',f0:46,f1:150,gain:.15,attack:.5});s.noise(t,1.05,{type:'bandpass',f0:200,f1:2400,q:2.2,gain:.24,attack:.7});for(let i=0;i<6;i++)s.tone(t+.1+i*.13,.12,{f0:300+i*90,f1:620+i*130,gain:.07,attack:.02})},
 beam(d=2){const s=tools();if(!s)return;const t=s.now();s.noise(t,d,{type:'bandpass',f0:900,f1:640,q:.5,gain:.52,attack:.03});s.noise(t,d,{type:'lowpass',f0:300,f1:170,q:.7,gain:.55,attack:.04});s.tone(t,d,{type:'sawtooth',f0:58,f1:44,gain:.17,attack:.05})},
 thud(big){const s=tools();if(!s)return;const t=s.now();s.tone(t,big?.75:.34,{f0:big?92:120,f1:big?26:40,gain:big?.80:.50,attack:.001});s.noise(t,big?.55:.24,{type:'lowpass',f0:big?900:1300,f1:120,q:.6,gain:big?.55:.36,attack:.001})},
 dig(){const s=tools();if(!s)return;const t=s.now();s.noise(t,1.3,{type:'lowpass',f0:520,f1:140,q:.8,gain:.60,attack:.12});for(let i=0;i<7;i++)s.noise(t+i*.10+rr(0,.05),.09,{type:'bandpass',f0:rr(500,1500),f1:300,q:1.2,gain:.30,attack:.002})},
 suck(){const s=tools();if(!s)return;const t=s.now();s.noise(t,2.5,{type:'bandpass',f0:180,f1:1300,q:1.1,gain:.60,attack:.7});s.tone(t,2.4,{type:'triangle',f0:58,f1:120,gain:.32,attack:.6})},
 deep(){const s=tools();if(!s)return;const t=s.now();s.noise(t,6.4,{type:'lowpass',f0:330,f1:240,q:.6,gain:.10,attack:2.4});if(random()<.7){const f=rr(260,420);for(let i=0;i<4;i++)s.tone(t+rr(.6,3.5)+i*.07,.10,{f0:f*(1+i*.1),f1:f*(1.7+i*.1),gain:.045,attack:.02})}}}
/* ---- what a body does between the blows ---- */
const FL=[] // the list of targets of this place
const hearts_=t=>t.y+t.air+.47*t.size
function dressed(kind,x,z,o={}){const F=FOLK[kind],b=bodies.body(kind);b.position.y=.47*F.size/1;const flash={v:0},t=W.build({x:x+OX,z,color:0,kind,fish:true,body:b,...F,big:0,sight:F.sight,...o})
 t.b=b;t.sx=t.sz=0;t.spin=rr(0,TAU);t.dir=random()<.5?1:-1;t.grow=1;t.k='';t.nth=0;t.jaw=0;t.sway=1;t.pf=0;t.roll=0;t.tip=0;t.wake=0;t.lx=t.x;t.lz=t.z;t.lf=0;t.vel=0;t.air=F.hover
 t.mats=[{emissive:{setRGB(r){const f=clamp(r*2.4);if(f>.05&&b.own.flash.value.x<.05&&reef.shown)reef.bubbles(t.x,hearts_(t),t.z,t.boss?6:3,t.boss?1.2:.35,1.4,t.boss?.10:.05);b.own.flash.value.x=f}}}]
 if(t.boss){let c=1;t.skin=[{set transparent(v){},set opacity(v){c=v;b.own.flash.value.z=t.fadeIn!==undefined?t.fadeIn:clamp(v)},get opacity(){return c}}]}
 pack.add(t.g);return t}
// speed and way are kept, so that a fish turns in a bow and never stands still; it keeps clear of rocks
function steer(t,dx,dz,speed,dt,ease=3.2){const l=hypot(dx,dz)||1;let x=dx/l*speed,z=dz/l*speed;const need=t.boss?3.1:.95,r=t.boss?min(reef.room(t.x,t.z),MOAT-hypot(t.x-OXM,t.z-MID[1])):reef.room(t.x,t.z);if(r<need){const e=.6,R=(x,z)=>t.boss?min(reef.room(x,z),MOAT-hypot(x-OXM,z-MID[1])):reef.room(x,z),gx=R(t.x+e,t.z)-R(t.x-e,t.z),gz=R(t.x,t.z+e)-R(t.x,t.z-e),g=hypot(gx,gz)||1,k=(1-r/need)*max(speed,1)*1.7;x+=gx/g*k;z+=gz/g*k}
 const q=1-exp(-dt*ease);t.sx+=(x-t.sx)*q;t.sz+=(z-t.sz)*q;if(!W.shift(t,t.sx*dt,t.sz*dt)){t.sx*=-.35;t.sz*=-.35;t.dir*=-1}if(hypot(t.sx,t.sz)>.25)t.want=atan2(t.sx,t.sz)}
const drift=(t,dt,k=3)=>{const q=exp(-k*dt);t.sx*=q;t.sz*=q;if(abs(t.sx)+abs(t.sz)>.02)W.shift(t,t.sx*dt,t.sz*dt)}
const level=(t,h,dt,k=4)=>{if(t.hold>0){t.hold-=dt;return}t.air+=(h-t.air)*(1-exp(-dt*k))}
/* ---- the blows ----
   begin: what everybody is told (from where, to where, how long he gathers, how long it lasts); go: plays it, on every phone alike.
   Whether it hits the hero is judged here, on his own phone, by where he is now */
const hit=(t,x,z,r,k=1)=>{if(!t.done&&W.reached(x,z,r))t.done=W.hurt(t.atk*k*(t.rage>0?1.22:1),x,z)}
const shake=(t,v)=>{const d=hypot(t.x-P.x,t.z-P.z);if(d<22)S.shake=max(S.shake,v*(1-d/30))}
const crowd=(x,y,z,n,r,up,k)=>{if(reef.shown)reef.bubbles(x,y,z,n,r,up,k)}
const streak=(t,n,s=.5)=>{if(!reef.shown)return;for(let i=0;i<n;i++)reef.pop(t.x+rr(-s,s),hearts_(t)+rr(-s,s)*.6,t.z+rr(-s,s),rr(-.4,.4),rr(.2,.9),rr(-.4,.4),rr(.03,.08)*(t.boss?1.7:1),rr(.5,1.1))}
/* ---- water, steel and stone ---- what the blows leave behind them: the ribbon of a blade, spines in flight, jets, waves, falling rocks */
const FXW=(()=>{
 const SHINE={transparent:true,depthWrite:false,blending:T.AdditiveBlending},put=(g,o,name,order)=>{const m=new T.Mesh(g,reef.mat(o));m.name='fish:'+name;m.frustumCulled=false;m.visible=false;m.renderOrder=order;m.matrixAutoUpdate=false;pack.add(m);return m},buf=(a,n)=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage),quad=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);return g}
 // a ribbon: where the edge was a moment ago
 const SEG=34,ribbons=[]
 function ribbon(life=.26,hue=[.22,.62,1.]){let r=ribbons.find(r=>!r.n&&!r.hold);if(!r){const g=new T.BufferGeometry(),P=new Float32Array(SEG*6),Q=new Float32Array(SEG*4),I=[];for(let i=0;i<SEG;i++){Q[i*4+3]=1;if(i<SEG-1)I.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2)}g.setAttribute('position',buf(P,3));g.setAttribute('q',buf(Q,2));g.setIndex(I)
   r={g,P,Q,T:new Float32Array(SEG),m:put(g,{...SHINE,side:T.DoubleSide,uniforms:{hue:{value:new V()}},vertexShader:'attribute vec2 q;varying vec2 v;varying float gone;void main(){v=q;gone=distance(position,cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying float gone;uniform vec3 hue;void main(){float a=1.-v.x;a*=a;float e=v.y,s=.70+.30*sin(e*31.+v.x*4.);vec3 c=mix(hue,vec3(.92,.99,1.),smoothstep(.80,1.,e)*.92)*(.14*s+.62*e*e*s+.95*pow(e,18.));gl_FragColor=vec4(c*a*exp(-gone*.02),1.);}'},'ribbon',8)};ribbons.push(r)}
  r.life=life;r.n=0;r.hold=1;r.m.material.uniforms.hue.value.set(...hue);return r}
 function feed(r,ax,ay,az,bx,by,bz,age=0){r.P.copyWithin(6,0,(SEG-1)*6);r.T.copyWithin(1,0,SEG-1);r.P[0]=ax;r.P[1]=ay;r.P[2]=az;r.P[3]=bx;r.P[4]=by;r.P[5]=bz;r.T[0]=age;r.n=min(SEG,r.n+1)}
 // spines that fly
 const NN=42,needles=(()=>{const g=new T.InstancedBufferGeometry(),P=[],N=[],I=[],k=5,R=[[-.5,0],[-.30,.045],[.10,.038],[.5,0]];R.forEach(([z,r],j)=>{for(let i=0;i<=k;i++){const a=i/k*TAU;P.push(cos(a)*r,sin(a)*r,z);N.push(cos(a),sin(a),.12);if(j<3&&i<k){const o=j*(k+1)+i;I.push(o,o+1,o+k+2,o,o+k+2,o+k+1)}}});g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setIndex(I);const A=new T.InstancedBufferAttribute(new Float32Array(NN*4),4).setUsage(T.DynamicDrawUsage),B=new T.InstancedBufferAttribute(new Float32Array(NN*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('spot',A);g.setAttribute('way',B);g.instanceCount=0
  const m=put(g,{side:T.DoubleSide,vertexShader:'attribute vec4 spot,way;varying vec3 wp,nn;varying float gone,t;void main(){vec3 D=normalize(way.xyz),R=normalize(cross(vec3(0.,1.,.001),D)),Q=cross(D,R);vec3 p=spot.xyz+(R*position.x+Q*position.y)*spot.w*1.25+D*position.z*spot.w;nn=R*normal.x+Q*normal.y+D*normal.z;t=position.z+.5;wp=p-vec3(2400.,0.,0.);gone=distance(p,cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`varying vec3 wp,nn;varying float gone,t;${reef.TONE}${reef.WATER}void main(){vec3 c=mix(vec3(.96,.88,.62),vec3(.98,.42,.12),smoothstep(.55,.95,t));float l=.55+.45*normalize(nn).y;gl_FragColor=vec4(gloom(tone(haze(c*c*l*1.5+c*.12,wp,gone))),1.);}`},'needles',2)
  return {A,B,g,m,L:[]}})()
 function needle(x,y,z,a,v,far,atk,volley){if(needles.L.length>=NN)needles.L.shift();needles.L.push({x,y,z,a,v,far,go:0,atk,volley})}
 // a jet of water: from, which way, how long, how thick
 const tube=(()=>{const n=18,m=26,P=[],Q=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(cos(a),sin(a),j/m);Q.push(i/n,j/m);if(j<m&&i<n){const o=j*(n+1)+i;I.push(o,o+1,o+n+2,o,o+n+2,o+n+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(Q),2));g.setIndex(I);return g})(),jets=[]
 function jet(){let j=jets.find(j=>!j.on);if(!j){const u={from:{value:new V()},dir:{value:new V(0,0,1)},way:{value:new T.Vector4(1,1,0,0)}},make=core=>put(tube,{...SHINE,side:T.DoubleSide,uniforms:{...u,core:{value:core}},
   vertexShader:'uniform vec3 from,dir;uniform vec4 way;uniform float core,time;varying vec2 v;varying float gone,rim;void main(){vec3 D=normalize(dir),R=abs(D.y)>.95?normalize(cross(D,vec3(1.,0.,0.))):normalize(cross(vec3(0.,1.,0.),D)),Q=cross(D,R);float z=position.z,a=uv.x*6.28318;float w=way.y*mix(1.,.34,core)*(.30+.70*smoothstep(0.,.08,z))*(1.+way.w*z*z)*(1.+.14*sin(z*way.x*2.3-time*34.+a*3.)+.10*sin(z*way.x*4.9-time*51.-a*5.));vec3 n=R*position.x+Q*position.y,p=from+D*z*way.x+n*w;v=uv;gone=distance(p,cameraPosition);rim=abs(dot(n,normalize(cameraPosition-p)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:'varying vec2 v;varying float gone,rim;uniform sampler2D caust;uniform float time,core,dusk;uniform vec4 way;void main(){float L=v.y*way.x,a=texture2D(caust,vec2(v.x*2.,L*.085-time*2.1)).r,b=texture2D(caust,vec2(v.x*3.+.3,L*.16-time*3.3)).r,f=a*.9+b*.7,e=smoothstep(0.,.03,v.y)*smoothstep(1.,.72,v.y);vec3 c=core>.5?vec3(.42,.80,1.)*(.10+f*f*1.15)*pow(rim,.8):(vec3(.015,.13,.30)+vec3(.16,.62,.95)*f*f*1.05+vec3(.5,.8,.9)*pow(f,5.)*.8)*(.34+.66*(1.-rim));gl_FragColor=vec4(c*e*way.z*exp(-gone*.008)*mix(1.,.85,dusk),1.);}'},'jet',8);j={u,m:[make(0),make(1)]};jets.push(j)}
  j.on=1;return j}
 const aim=(j,x,y,z,dx,dy,dz,len,rad,k,spread=0)=>{j.u.from.value.set(x,y,z);j.u.dir.value.set(dx,dy,dz);j.u.way.value.set(len,rad,k,spread);for(const m of j.m)m.visible=k>.01},halt=j=>{if(j){j.on=0;for(const m of j.m)m.visible=false}}
 const geysers=[],geyser=(x,y,z,h=7,r=1.7,life=1.15)=>geysers.push({j:jet(),x,y,z,h,r,life,t:0})
 // a light that gathers in the mouth
 const orbs=(()=>{const g=quad(),A=new T.InstancedBufferAttribute(new Float32Array(12*4),4).setUsage(T.DynamicDrawUsage),B=new T.InstancedBufferAttribute(new Float32Array(12*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('spot',A);g.setAttribute('hue',B);g.instanceCount=0;const m=put(g,{...SHINE,vertexShader:'attribute vec4 spot,hue;varying vec2 q;varying vec4 c;void main(){vec4 v=viewMatrix*vec4(spot.xyz,1.);v.xyz*=1.-.9/max(1.,-v.z);v.xy+=position.xy*spot.w;q=position.xy;c=hue;gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec2 q;varying vec4 c;uniform float time;void main(){float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),s=.5+.5*sin(a*7.+time*9.)*sin(a*4.-time*6.),w=pow(1.-r,2.);float k;if(c.a>0.)k=w*(.30+.75*s*(1.-r))+pow(max(0.,1.-r*3.),2.)*1.5;else{vec2 p=abs(vec2(q.x*.80+q.y*.60,q.y*.80-q.x*.60));k=(.012/(.012+p.x*p.x*3.)*(1.-p.y)*(1.-p.y)+.012/(.012+p.y*p.y*3.)*(1.-p.x)*(1.-p.x)*.7)*w*1.25+pow(max(0.,1.-r*4.2),2.)*.7+w*w*.10;}gl_FragColor=vec4(mix(c.rgb,vec3(1.),pow(max(0.,1.-r*2.6),2.))*k*abs(c.a),1.);}'},'orb',9);return {A,B,g,m,L:[]}})()
 const glow=(x,y,z,s,c,k)=>{if(orbs.L.length<12)orbs.L.push([x,y,z,s,...c,k])}, // for this one picture
  flares=[],flare=(x,y,z,s,c=[.5,.85,1.],life=.2)=>flares.push({x,y,z,s,c,life,t:0})
 // a wall of water that runs outward over the floor
 const ringG=(()=>{const n=84,PR=[[-1.25,0,0],[-.62,.52,.25],[-.10,.98,.72],[.20,1.0,1],[.42,.62,.86],[.58,0,.5]],P=[],Q=[],I=[];PR.forEach(([o,h,f],j)=>{for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(cos(a),h,sin(a));Q.push(o,f,i/n);if(j<PR.length-1&&i<n){const k=j*(n+1)+i;I.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}}});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('q',new T.BufferAttribute(new Float32Array(Q),3));g.setIndex(I);return g})(),waves=[]
 function wave(x,z,o={}){let w=waves.find(w=>!w.on);if(!w){const u={spot:{value:new T.Vector4()},way:{value:new T.Vector4()}};w={u,m:put(ringG,{...SHINE,side:T.DoubleSide,uniforms:u,vertexShader:'attribute vec3 q;uniform vec4 spot,way;uniform float time;varying vec3 v;varying float gone;void main(){float a=q.z*6.28318,s=way.x,n=1.+.20*sin(a*13.+time*7.)+.12*sin(a*29.-time*11.);vec3 p=spot.xyz+vec3(position.x,0.,position.z)*(spot.w+q.x*s*1.15)+vec3(0.,position.y*s*n,0.);v=q;gone=distance(p,cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying vec3 v;varying float gone;uniform sampler2D caust;uniform vec4 spot,way;uniform float time;void main(){float n=texture2D(caust,vec2(v.z*floor(spot.w*.9+6.),v.x*.35-time*.55)).r,m=texture2D(caust,vec2(v.z*17.+.3,v.x*.6+time*.4)).r;float f=smoothstep(.55,1.15,v.y+(n+m-.7)*.55);vec3 c=mix(vec3(.015,.17,.34)*(.45+n*1.7),vec3(.55,.85,.95)*(.55+.6*m),f);gl_FragColor=vec4(c*way.y*smoothstep(-1.25,-.4,v.x)*exp(-gone*.010),1.);}'},'wave',8)};waves.push(w)}
  Object.assign(w,{on:1,x,z,y:H(x,z),R:o.from||1.2,v:o.v||8.6,far:o.far||19,h:o.h||1.05,atk:o.atk||0,wait:o.wait||0,hit:0});return w}
 // rocks from above, and the splinters they break into
 const NS=54,stones=reef.stones(NS),falls=[],chips=[],q0=new T.Quaternion(),ax=new V(),e0=reef.light(0,0)
 function rock(x,z,wait,s,atk){falls.push({x,z,y:H(x,z),wait,s,atk,t:0,a:rr(0,TAU),b:rr(-1,1),w:null,spin:rr(2,5)})}
 function chip(x,y,z,vx,vy,vz,s,life=1.1){if(chips.length<34)chips.push({x,y,z,vx,vy,vz,s,life,t:0,a:rr(0,TAU),spin:rr(4,11),b:rr(-1,1)})}
 const debris=(x,y,z,n,v,s)=>{if(!reef.shown)return;for(let i=0;i<n;i++){const a=rr(0,TAU);chip(x+cos(a)*.4,y+.2,z+sin(a)*.4,cos(a)*v*rr(.4,1),rr(2.2,4.8),sin(a)*v*rr(.4,1),s*rr(.5,1.3))}}
 // a fan of red on the floor, like the round ones of the game
 function fan(x,z,a,half,r,dur){const w=W.warn(x,z,r,dur),p=w.m.geometry.attributes.position;for(let j=0,k=0;j<w.rows;j++)for(let i=0;i<=w.n;i++,k++){const b=a+(i/w.n*2-1)*half,d=.6+(r-.6)*j/(w.rows-1),X=x+sin(b)*d,Z=z+cos(b)*d;p.setXYZ(k,X,H(X,Z)+.27,Z)}p.needsUpdate=true;return w}
 function frame(dt){
  for(const r of ribbons){if(!r.n){r.m.visible=false;continue}let k=0;for(let i=0;i<r.n;i++){r.T[i]+=dt;if(r.T[i]<r.life)k=i+1}r.n=k;if(k<2){r.m.visible=false;if(!r.hold)r.n=0;continue}{const f=min(.5,dt/r.life*1.15);for(let i=0;i<k;i++)for(let c=0;c<3;c++)r.P[i*6+c]+=(r.P[i*6+3+c]-r.P[i*6+c])*f}for(let i=0;i<SEG;i++){const j=min(i,k-1);r.Q[i*4]=r.Q[i*4+2]=min(1,r.T[j]/r.life);if(i>=k)for(let c=0;c<6;c++)r.P[i*6+c]=r.P[(k-1)*6+c]}r.g.attributes.position.needsUpdate=r.g.attributes.q.needsUpdate=true;r.m.visible=true}
  {const N=needles;for(let i=N.L.length-1;i>=0;i--){const n=N.L[i];n.go+=n.v*dt;n.x+=sin(n.a)*n.v*dt;n.z+=cos(n.a)*n.v*dt;n.y+=(H(n.x,n.z)+.55-n.y)*min(1,dt*5);if(random()<dt*18&&reef.shown)reef.pop(n.x,n.y,n.z,0,rr(.2,.7),0,rr(.02,.05),rr(.4,.8));if(!n.volley.hit&&!P.down&&hypot(P.x-n.x,P.z-n.z)<.52&&W.hurt(n.atk,n.x,n.z))n.volley.hit=1;if(n.go>n.far||!allowed(n.x,n.z)){N.L.splice(i,1);if(reef.shown)crowd(n.x,n.y,n.z,2,.1,.8,.05)}}
   N.L.forEach((n,i)=>{N.A.array.set([n.x,n.y,n.z,.86*min(1,(n.far-n.go)*2+.3)],i*4);N.B.array.set([sin(n.a),0,cos(n.a),0],i*4)});N.g.instanceCount=N.L.length;N.m.visible=N.L.length>0;if(N.L.length)N.A.needsUpdate=N.B.needsUpdate=true}
  for(let i=geysers.length-1;i>=0;i--){const g=geysers[i];g.t+=dt;const u=g.t/g.life;if(u>=1){halt(g.j);geysers.splice(i,1);continue}aim(g.j,g.x,g.y-.3,g.z,0,1,0,g.h*(1-(1-min(1,u*2.6))**3),g.r*(.75+.5*u),1.05*(1-ss(.40,1,u)),.55);if(reef.shown&&random()<dt*50)reef.pop(g.x+rr(-g.r,g.r),g.y+rr(0,g.h*.8),g.z+rr(-g.r,g.r),rr(-1.5,1.5),rr(1,4),rr(-1.5,1.5),rr(.05,.14),rr(.6,1.3))}
  for(let i=flares.length-1;i>=0;i--){const f=flares[i];f.t+=dt;const u=f.t/f.life;if(u>=1)flares.splice(i,1);else glow(f.x,f.y,f.z,f.s*(.55+.65*sqrt(u)),f.c,-(1-u)*.80)}
  orbs.L.forEach((o,i)=>{orbs.A.array.set(o.slice(0,4),i*4);orbs.B.array.set(o.slice(4,8),i*4)});orbs.g.instanceCount=orbs.L.length;orbs.m.visible=orbs.L.length>0;if(orbs.L.length)orbs.A.needsUpdate=orbs.B.needsUpdate=true;orbs.L.length=0
  for(const w of waves)if(w.on){if(w.wait>0){w.wait-=dt;w.m.visible=false;continue}w.R+=w.v*dt;const u=w.R/w.far;if(u>=1){w.on=0;w.m.visible=false;continue}const k=(1-ss(.62,1,u))*ss(0,.10,u+.02);w.u.spot.value.set(w.x,w.y,w.z,w.R);w.u.way.value.set(w.h*(.55+.45*k),1.05*k,0,0);w.m.visible=reef.shown
   if(reef.shown)for(let i=0;i<2;i++)if(random()<dt*40){const a=rr(0,TAU);reef.pop(w.x+cos(a)*w.R,w.y+rr(.2,1),w.z+sin(a)*w.R,cos(a)*3,rr(.5,1.8),sin(a)*3,rr(.04,.11),rr(.4,.9))}
   // whoever is in the air when it passes stays dry
   if(w.atk&&!w.hit&&!P.down&&abs(hypot(P.x-w.x,P.z-w.z)-w.R)<.62&&P.air<.16&&W.hurt(w.atk,w.x,w.z))w.hit=1}
  let n=0;const set=(x,y,z,s,a,b)=>{if(n>=NS)return;ax.set(sin(b*3),.6,cos(b*3)).normalize();q0.setFromAxisAngle(ax,a);const k=n++*12,A=stones.a,l=reef.light(x,z);A[k]=x-OX;A[k+1]=y;A[k+2]=z;A[k+3]=.5+.5*b;A[k+4]=q0.x;A[k+5]=q0.y;A[k+6]=q0.z;A[k+7]=q0.w;A[k+8]=A[k+9]=A[k+10]=s;A[k+11]=floor(clamp(l[0])*255)+floor(clamp(l[1])*255)*256}
  for(let i=falls.length-1;i>=0;i--){const f=falls[i];if(f.wait>0){f.wait-=dt;continue}if(!f.w)f.w=W.warn(f.x,f.z,f.s*1.25,1.2);f.t+=dt;const u=clamp((f.t-.45)/.75);if(u<1){if(u>0)set(f.x,f.y+15*(1-u*u)+f.s*.35,f.z,f.s,f.a+f.t*f.spin,f.b);if(u>.2&&reef.shown&&random()<dt*30)reef.pop(f.x+rr(-.5,.5)*f.s,f.y+15*(1-u*u)+f.s,f.z+rr(-.5,.5)*f.s,0,rr(.5,1.5),0,rr(.04,.10),rr(.4,.9));continue}
   W.unwarn(f.w);falls.splice(i,1);const d=hypot(f.x-P.x,f.z-P.z);if(d<26){S.shake=max(S.shake,.34*(1-d/30));SFX.far(clamp(1.1-d/26),()=>VOICE.thud())}W.dust(f.x,f.y,f.z,6,3.2);debris(f.x,f.y,f.z,5,3.4,f.s*.26);crowd(f.x,f.y+.5,f.z,7,.8,1.8,.09);if(!P.down&&d<f.s*1.25+.1)W.hurt(f.atk,f.x,f.z)}
  for(let i=chips.length-1;i>=0;i--){const c=chips[i];c.t+=dt;if(c.t>=c.life){chips.splice(i,1);continue}c.vy-=7.5*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;const g=H(c.x,c.z)+c.s*.4;if(c.y<g){c.y=g;c.vy*=-.35;c.vx*=.6;c.vz*=.6}set(c.x,c.y,c.z,c.s*(1-ss(.7,1,c.t/c.life)),c.a+c.t*c.spin,c.b)}
  stones.g.instanceCount=n;stones.m.visible=n>0;if(n)stones.ib.needsUpdate=true}
 // everything stops at once: he fell, or the place is left
 function clear(){for(const j of jets)halt(j);geysers.length=flares.length=chips.length=0;for(const f of falls)W.unwarn(f.w);falls.length=0;for(const w of waves){w.on=0;w.m.visible=false}needles.L.length=0;for(const r of ribbons){r.n=0;r.hold=0;r.m.visible=false}}
 return {ribbon,feed,needle,jet,aim,halt,geyser,glow,flare,wave,rock,debris,fan,frame,clear}})()
const slide=(t,u)=>{t.x=mix(t.x0,t.x1,u);t.z=mix(t.z0,t.z1,u)}
// a point of the body: so far before the heart, as he is turned and tipped just now
const nose=(t,r,b=0)=>{const a=t.face+(t.turnBy||0)+b,p=t.tip||0,c=cos(p)*r;return [t.x+sin(a)*c,hearts_(t)-sin(p)*r,t.z+cos(a)*c]}
const reach_=t=>t.b.shape.z[1],once=(t,n)=>t.bit<n?(t.bit=n,true):false,puffs=(t,n,r,up,k)=>crowd(t.x,hearts_(t),t.z,n,r,up,k)
const BLOW={
 /* ---- the fang fish ---- he winds himself into an S like a pike and shoots forward */
 bite:{warn:(t,d)=>W.warn(t.x0,t.z0,.72,d,t.yaw,hypot(t.x1-t.x0,t.z1-t.z0)+.7),wind(t,u,dt){t.jaw=.62*ss(0,.5,u);t.pull=-.35*ss(0,.8,u);t.sway=.5+.9*u;t.fs=-.15*ss(.1,.9,u);t.fc=.85*ss(0,.7,u)*t.side;t.arc=-.55*ss(.1,.8,u)*t.side},start(t){loud(t,()=>VOICE.rush())},
  leap(t,u,dt){slide(t,1-(1-u)*(1-u));t.fc=t.arc=0;t.fs=.26*(1-u);t.jaw=u>.62?0:.72;hit(t,t.x+sin(t.yaw)*.45,t.z+cos(t.yaw)*.45,.98,.8);if(random()<dt*40)streak(t,1,.2);if(u>.6&&once(t,1)){loud(t,()=>VOICE.snap());FXW.flare(...nose(t,reach_(t)+.12),.62,[.6,.9,1.],.16)}},rest:.8},
 // three bites, left, right, left, each a step farther
 gnash:{warn:(t,d)=>W.warn(t.x0,t.z0,.85,d,t.yaw,hypot(t.x1-t.x0,t.z1-t.z0)+1.0),wind(t,u,dt){t.jaw=.40*ss(0,.5,u)+.14*sin(time()*34)*ss(.3,.6,u);t.pull=-.42*ss(0,.8,u);t.sway=.4;t.fs=-.18*ss(.1,.9,u);t.fc=1.05*ss(0,.7,u)*t.side;t.arc=-.7*ss(.1,.8,u)*t.side},start(t){loud(t,()=>VOICE.rush())},
  leap(t,u,dt){const i=min(2,floor(u*3)),v=u*3-i,s=(i%2?-1:1)*t.side,e=1-(1-min(1,v/.5))**2;if(once(t,i*2+1)){t.done=false;if(i)loud(t,()=>VOICE.rush())}slide(t,(i+e)/3);t.jaw=v<.40?.76:0;t.turnBy=s*.42*sin(PI*min(1,v*1.15));t.roll=s*-.38*sin(PI*v);t.fs=.24*(1-e)-.05;t.fc=-s*.55*(1-v);t.arc=s*.4*sin(PI*v);t.sway=1.6
   if(v>.40&&once(t,i*2+2)){loud(t,()=>VOICE.snap());const n=nose(t,reach_(t)+.1);FXW.flare(...n,.66,[1.,.80,.55],.15);crowd(...n,4,.18,1.2,.06)}if(v>.12&&v<.62)hit(t,...((n)=>[n[0],n[2]])(nose(t,.55)),1.0,.62)},after(t){t.turnBy=0;t.roll=0},rest:1.05},
 // he wrings himself like a rope and bores straight through
 drill:{warn:(t,d)=>W.warn(t.x0,t.z0,.74,d,t.yaw,hypot(t.x1-t.x0,t.z1-t.z0)+.9),wind(t,u,dt){t.jaw=.22*u;t.pull=-.70*ss(0,.85,u);t.sway=.2;t.fw=-2.3*ss(0,.9,u)*t.side;t.fs=-.24*ss(.1,.95,u);t.roll=-.9*ss(0,1,u)*t.side+.05*sin(time()*46)*u;if(!t.sw&&u>.35){t.sw=1;loud(t,()=>VOICE.swell())}},start(t){loud(t,()=>VOICE.rush(1));puffs(t,8,.3,1,.06);t.rb=FXW.ribbon(.24,[.30,.70,1.]);t.rc=FXW.ribbon(.24,[.30,.70,1.])},
  leap(t,u,dt){const w=t.was_u||0;slide(t,u);t.jaw=.46;t.fw=1.3*(1-u)*t.side;t.fs=.36*(1-ss(.75,1,u));const at=v=>mix(-.9,TAU*3,v)*t.side;t.roll=at(u);t.sway=.5;for(let i=1;i<=4;i++){const v=mix(w,u,i/4),x=mix(t.x0,t.x1,v),z=mix(t.z0,t.z1,v),y=hearts_(t),r=at(v),c=cos(t.yaw),s=sin(t.yaw);for(const [q,b] of [[t.rb,0],[t.rc,PI]])if(q){const R=(k)=>[x+s*.3+c*cos(r+b)*k,y+sin(r+b)*k,z+c*.3-s*cos(r+b)*k];FXW.feed(q,...R(.20),...R(.46),(1-i/4)*dt)}}t.was_u=u
   hit(t,t.x+sin(t.yaw)*.5,t.z+cos(t.yaw)*.5,.98,.95);if(random()<dt*60)streak(t,1,.3)},after(t){t.roll=0;t.was_u=0},rest:1.15},
 /* ---- the blowfish ---- it swells, and its spines shoot out round it */
 burst:{at:0,warn:(t,d)=>W.warn(t.x0,t.z0,2.15,d),wind(t,u,dt){t.pf=ss(.05,1,u)*.9+.05*sin(time()*(24+40*u))*u;t.sway=.2;t.sq=-.10*sin(u*PI*3)*(1-u);t.roll=.10*sin(time()*30)*u;if(!t.sw){t.sw=1;loud(t,()=>VOICE.swell())}},start(t){loud(t,()=>VOICE.burst());t.roll=0;t.sq=.42;W.ring(t.x,t.y+.55,t.z,2.3,.35,0xffe27a);puffs(t,16,1.0,1.6,.08);FXW.flare(t.x,hearts_(t),t.z,1.7,[1.,.85,.45],.2);const v={hit:1};for(let i=0;i<14;i++)FXW.needle(t.x,hearts_(t)-.1,t.z,i/14*TAU+t.spin,10,2.4,0,v)},leap(t,u,dt){t.pf=1.12-.10*u;hit(t,t.x,t.z,2.15)},after(t){t.blown=1},rest:1.7},
 // up like a balloon and down like a stone
 stomp:{at:.86,warn:(t,d)=>W.warn(t.x1,t.z1,1.95,d),wind(t,u,dt){t.pf=.95*ss(0,.9,u);t.sq=.34*ss(.2,.9,u);t.sway=.2;t.air=mix(t.air,.26,min(1,dt*9));if(!t.sw){t.sw=1;loud(t,()=>VOICE.swell())}},start(t){loud(t,()=>VOICE.blub(5,.2));t.a0=t.air;puffs(t,8,.5,.6,.07)},
  leap(t,u,dt){const g=.86;t.pf=.95;t.sway=.3;if(u<g){const v=min(1,u/.60);slide(t,v*v*(3-2*v));t.air=u<.66?mix(t.a0,2.35,1-(1-v)**2.2):2.35-(2.35-.05)*((u-.66)/(g-.66))**2;t.tip=u<.66?-.25*sin(PI*v):0;t.roll=.24*sin(u*17)*(1-ss(.5,.7,u));t.sq=u<.66?-.12:-.26}
   else{t.roll=0;const v=(u-g)/(1-g);if(once(t,1)){t.sq=.55;loud(t,()=>{SFX.slam()});shake(t,.34);W.ring(t.x,t.y+.1,t.z,2.5,.38,0xffe9a8);W.dust(t.x,t.y,t.z,9,4.4);FXW.debris(t.x,t.y,t.z,4,2.6,.10);crowd(t.x,t.y+.3,t.z,14,1.2,1.5,.08);hit(t,t.x,t.z,1.95,1.05)}t.air=.05+.75*sin(PI*v)}},after(t){t.blown=1;t.air=.1},rest:1.6},
 // half full, it takes aim and lets the spines of its face go
 needles:{at:0,warn:(t,d)=>FXW.fan(t.x0,t.z0,t.yaw,.70,6.6,d),wind(t,u,dt){t.pf=.72*ss(0,.75,u)+.04*sin(time()*52)*u;t.pull=-.30*ss(0,.8,u);t.tip=-.16*ss(0,.7,u);t.fa=.45*ss(0,.8,u);t.sway=.25;if(!t.sw){t.sw=1;loud(t,()=>VOICE.swell())}},start(t){loud(t,()=>VOICE.spines());const v={},n=nose(t,.35);FXW.flare(...nose(t,.6),1.0,[1.,.82,.42],.18);for(let i=0;i<7;i++)FXW.needle(n[0],n[1],n[2],t.yaw+(i-3)*.20,11.5+rr(-.5,.5),6.8,t.atk*.7*(t.rage>0?1.22:1),v);crowd(...n,9,.3,.9,.06)},leap(t,u,dt){t.pf=mix(.72,.12,ss(0,.8,u));t.tip=.18*(1-u);t.pull=-.55*sin(PI*min(1,u*1.2));t.fa=-.3*(1-u)},kick:-3.2,rest:1.15},
 /* ---- the knight ---- his blade first, straight through; if there is a rock at the end he sticks in it */
 charge:{warn:(t,d)=>W.warn(t.x0,t.z0,.66,d,t.yaw,hypot(t.x1-t.x0,t.z1-t.z0)+1.1),wind(t,u,dt){t.pull=-.58*ss(0,.7,u);t.sway=.4+1.6*u*u;t.lit=u;t.fs=-.16*ss(.1,.9,u);t.fc=.5*ss(0,.7,u)*t.side;t.arc=-.35*ss(.1,.8,u)*t.side;if(u>.62&&!t.sw){t.sw=1;FXW.flare(...nose(t,reach_(t)),.8,[.55,.95,1.],.26);loud(t,()=>SFX.clink(1.5,.35))}},start(t){loud(t,()=>VOICE.rush());t.rb=FXW.ribbon(.20,[.20,.72,1.])},
  leap(t,u,dt){const w=t.was_u||0;slide(t,u);t.fc=t.arc=0;t.fs=.20*(1-ss(.7,1,u));t.sway=2;t.lit=1;for(let i=1;i<=3;i++){const v=mix(w,u,i/3),L=reach_(t),x=mix(t.x0,t.x1,v)+sin(t.yaw)*L,z=mix(t.z0,t.z1,v)+cos(t.yaw)*L,y=hearts_(t);t.rb&&FXW.feed(t.rb,x,y-.16,z,x,y+.16,z,(1-i/3)*dt)}t.was_u=u;hit(t,t.x+sin(t.yaw)*.9,t.z+cos(t.yaw)*.9,.92);if(random()<dt*70)streak(t,1,.18)},after(t){t.was_u=0;if(t.wallAt){t.stuck=1.5;loud(t,()=>SFX.clink(.7,1));shake(t,.12);const x=t.x+sin(t.yaw)*1.5,z=t.z+cos(t.yaw)*1.5;W.spark(v0.set(x,hearts_(t),z).clone(),12,[1,.86,.5],4);W.dust(x,t.y,z,3,1.6);FXW.debris(x,t.y+.3,z,3,1.8,.07)}},rest:.95},
 // the blade drawn back, then once all the way round
 sweep:{at:.45,warn:(t,d)=>W.warn(t.x1,t.z1,2.7,d),wind(t,u,dt){slide(t,ss(.12,.92,u));if(hypot(t.x1-t.x0,t.z1-t.z0)>.8&&random()<dt*26)streak(t,1,.2);t.turnBy=-1.30*ss(0,.9,u)*t.side;t.fc=1.55*ss(0,.8,u)*t.side;t.roll=.34*ss(0,.8,u)*t.side;t.lit=u;t.sway=.3;t.fs=-.08*u;t.air=mix(t.air,.42,min(1,dt*7));if(u>.6&&!t.sw){t.sw=1;FXW.flare(...nose(t,reach_(t)),.85,[.55,.95,1.],.26);loud(t,()=>SFX.clink(1.6,.35))}},start(t){slide(t,1);loud(t,()=>VOICE.whip());t.rb=FXW.ribbon(.30,[.16,.66,1.]);t.was_u=0},
  leap(t,u,dt){const w=t.was_u||0,at=v=>mix(-1.30,TAU,1-(1-v)**2.3)*t.side,L=reach_(t);t.turnBy=at(u);t.fc=mix(1.55,-.45,ss(0,.22,u))*(1-ss(.5,.95,u))*t.side;t.roll=mix(.34,-.30,ss(0,.3,u))*(1-ss(.6,1,u))*t.side;t.fs=.12*(1-u);t.lit=1;t.sway=1.4;for(let i=1;i<=7;i++){const v=mix(w,u,i/7),a=t.face+at(v),y=hearts_(t)+.10*sin(a*2);if(v<.86&&t.rb)FXW.feed(t.rb,t.x+sin(a)*L*.52,y,t.z+cos(a)*L*.52,t.x+sin(a)*(L+.62),y+.03,t.z+cos(a)*(L+.62),(1-i/7)*dt)}t.was_u=u
   if(u>.08&&u<.72)hit(t,t.x,t.z,2.6,.95);if(random()<dt*60&&reef.shown){const n=nose(t,L*rr(.8,1.3));reef.pop(...n,rr(-1,1),rr(.2,.9),rr(-1,1),rr(.03,.08),rr(.4,.9))}},after(t){t.turnBy=0;t.roll=0;t.was_u=0},rest:1.0},
 // up, over, and down with the point first; he needs a while to get it out of the ground again
 plunge:{at:.76,warn:(t,d)=>W.warn(t.x1,t.z1,1.30,d),wind(t,u,dt){t.tip=-.55*ss(0,.8,u);t.fs=-.17*ss(.1,.9,u);t.fa=.35*ss(0,.8,u);t.lit=u;t.sway=.4+1.2*u;t.air=mix(t.air,.30,min(1,dt*7))},start(t){loud(t,()=>VOICE.rush());t.a0=t.air;t.rb=FXW.ribbon(.24,[.20,.72,1.])},
  leap(t,u,dt){t.lit=1;const g=.76;if(u<.44){const v=u/.44;slide(t,.62*v);t.air=mix(t.a0,2.8,1-(1-v)**2);t.tip=mix(-.55,-1.10,ss(0,.35,v))*(1-ss(.70,1,v));t.fs=.18*(1-v);t.fa=0;t.sway=2;if(random()<dt*30)streak(t,1,.2)}
   else if(u<.62){const v=(u-.44)/.18;slide(t,mix(.62,.90,v));t.air=2.8+.12*sin(PI*v);t.tip=1.24*ss(0,1,v);t.fa=-.5*sin(PI*v);t.fs=-.10*v;t.sway=.6;if(v>.5&&!t.sw){t.sw=1;FXW.flare(...nose(t,reach_(t)),.9,[.55,.95,1.],.22);loud(t,()=>SFX.clink(1.7,.35))}}
   else if(u<g){const v=(u-.62)/(g-.62);slide(t,mix(.90,1,v));t.air=mix(2.8,.34,v*v);t.tip=1.24;t.fs=.28;t.fa=0;const n=nose(t,reach_(t)),c=cos(t.face)*.14,s=sin(t.face)*.14;t.rb&&FXW.feed(t.rb,n[0]-c,n[1],n[2]+s,n[0]+c,n[1],n[2]-s)}
   else{slide(t,1);t.air=.34;t.tip=1.16;t.fs=0;t.roll=sin(time()*58)*.07*(1-ss(g,1,u));if(once(t,1)){loud(t,()=>{SFX.clink(.7,.8);SFX.slam()});shake(t,.26);W.ring(t.x1,t.y+.1,t.z1,1.9,.34,0x9fe9ff);W.dust(t.x1,t.y,t.z1,7,3.4);W.spark(v0.set(t.x1,t.y+.2,t.z1).clone(),10,[.7,.95,1],4);FXW.debris(t.x1,t.y,t.z1,5,2.4,.09);crowd(t.x1,t.y+.3,t.z1,10,.7,1.6,.07);hit(t,t.x1,t.z1,1.30,1.15)}}},after(t){t.stuck=1.3;t.hold=1.0;t.roll=0},rest:.55},
 /* ---- the lord ---- */
 snap:{boss:1,warn:(t,d)=>W.warn(t.x1+sin(t.yaw)*2.3,t.z1+cos(t.yaw)*2.3,2.35,d),wind(t,u,dt){t.jaw=.66*ss(0,.6,u);t.pull=-1.1*ss(0,.75,u);t.sway=.5+u;t.fs=-.10*ss(.1,.9,u);t.fc=.55*ss(0,.7,u)*t.side;t.arc=-.45*ss(.1,.8,u)*t.side;t.tip=-.12*ss(0,.7,u)},start(t){loud(t,()=>VOICE.rush(1))},leap(t,u,dt){slide(t,1-(1-u)**2.2);t.fc=t.arc=0;t.fs=.15*(1-u);t.tip=.10*sin(PI*u);t.jaw=u>.80?.0:.74;streak(t,random()<dt*50?1:0,.8);if(u>.78&&once(t,1)){const x=t.x1+sin(t.yaw)*2.3,z=t.z1+cos(t.yaw)*2.3;loud(t,()=>VOICE.snap(1));shake(t,.45);W.ring(x,t.y+.4,z,2.7,.35,0xbff4ff);FXW.flare(x,t.y+1.5,z,2.3,[.55,.9,1.],.2);crowd(x,t.y+1.2,z,14,1.2,1.8,.10);hit(t,x,z,2.35)}},rest:.95},
 tail:{boss:1,at:.25,warn:(t,d)=>W.warn(t.x0,t.z0,4.5,d),wind(t,u,dt){t.arc=.95*ss(0,.8,u)*t.side;t.fc=.75*ss(0,.8,u)*t.side;t.roll=.16*ss(0,.8,u)*t.side;t.sway=.3;t.jaw=.12},start(t){loud(t,()=>VOICE.rush(1));t.rb=FXW.ribbon(.34,[.20,.62,1.]);t.was_u=0},leap(t,u,dt){const w=t.was_u||0;t.arc=mix(.95,-.55,ss(0,.6,u))*t.side;t.fc=mix(.75,-.5,ss(0,.5,u))*(1-ss(.6,1,u))*t.side;t.roll=.16*(1-u)*t.side;t.turnBy=TAU*ss(0,1,u)*t.side;for(let i=1;i<=6;i++){const v=mix(w,u,i/6),a=t.face+PI+(TAU*ss(0,1,v)+.35)*t.side;t.rb&&FXW.feed(t.rb,t.x+sin(a)*2.4,t.y+.9,t.z+cos(a)*2.4,t.x+sin(a)*4.3,t.y+1.15,t.z+cos(a)*4.3,(1-i/6)*dt)}t.was_u=u
   if(random()<dt*90){const a=t.face+t.turnBy+PI,r=rr(2.6,4.4);reef.shown&&reef.pop(t.x+sin(a)*r,t.y+rr(.4,1.9),t.z+cos(a)*r,sin(a)*2,rr(.3,1),cos(a)*2,rr(.05,.13),rr(.5,1.1))}if(u>.22){if(once(t,1)){loud(t,()=>SFX.slam());shake(t,.4);W.ring(t.x,t.y+.35,t.z,5.0,.5,0x9fe9ff);W.dust(t.x,t.y,t.z,10,6)}hit(t,t.x,t.z,4.5,.85)}},after(t){t.turnBy=0;t.arc=0;t.roll=0;t.was_u=0},rest:.9},
 ram:{boss:1,warn:(t,d)=>W.warn(t.x0-sin(t.yaw)*1.5,t.z0-cos(t.yaw)*1.5,1.65,d,t.yaw,hypot(t.x1-t.x0,t.z1-t.z0)+4.9),wind(t,u,dt){t.pull=-1.7*ss(0,.8,u);t.sway=.5+2.2*u*u;t.jaw=.20*u;t.tip=.10*ss(0,.8,u);t.fs=-.13*ss(.1,.9,u);t.roll=.05*sin(time()*30)*u;if(random()<dt*16*u)streak(t,1,1.1);if(random()<dt*9*u)W.dust(t.x-sin(t.yaw)*2,t.y,t.z-cos(t.yaw)*2,1,1.6)},start(t){loud(t,()=>VOICE.rush(1));shake(t,.2)},leap(t,u,dt){slide(t,u);t.jaw=.40;t.sway=2.4;t.fs=.15*(1-ss(.7,1,u));t.roll=.10*sin(u*22);hit(t,t.x+sin(t.yaw)*1.7,t.z+cos(t.yaw)*1.7,1.95);hit(t,t.x,t.z,1.8);if(random()<dt*90)streak(t,2,.9);if(random()<dt*22)W.dust(t.x,t.y,t.z,1,2);if(random()<dt*14)FXW.flare(...nose(t,3.0),1.6,[.35,.75,1.],.14)},after(t){t.roll=0;if(t.wallAt&&!t.more){t.stuck=2.3;loud(t,()=>SFX.slam());shake(t,.65);const x=t.x+sin(t.yaw)*3,z=t.z+cos(t.yaw)*3;W.dust(x,t.y,z,14,5);FXW.debris(x,t.y+1,z,12,3.6,.24);crowd(x,t.y+1.6,z,24,1.8,2.2,.13);W.spark(v0.set(x,t.y+1.6,z).clone(),26,[1,.85,.55],7)}},rest:.8},
 // the whirl: whoever is near is drawn to the mouth, and then it closes
 whirl:{boss:1,warn:(t,d)=>W.warn(t.x0+sin(t.yaw)*3.5,t.z0+cos(t.yaw)*3.5,2.75,d),wind(t,u,dt){t.jaw=.72*ss(0,.7,u);t.sway=.3;t.tip=.06;t.fa=.30*ss(0,.8,u);t.fs=-.08*u},start(t){loud(t,()=>VOICE.suck())},leap(t,u,dt){const mx=t.x+sin(t.yaw)*3.3,mz=t.z+cos(t.yaw)*3.3,my=t.y+1.35;if(u<.90){t.jaw=.74+.05*sin(time()*22);t.fa=.18;t.fs=.05*sin(time()*13);const dx=mx-P.x,dz=mz-P.z,d=hypot(dx,dz);if(d>.7&&d<12.5&&!P.down&&!away()&&!(S.dart&&S.dart.on)){const v=(2.75-.10*max(0,d-5))*min(1,u*7)*dt,x=P.x+dx/d*v,z=P.z+dz/d*v;if(allowed(x,z)&&reef.room(x,z)>.34){P.x=x;P.z=z}}
    if(reef.shown)for(let i=0;i<2;i++)if(random()<dt*62){const a=rr(0,TAU),r=rr(3,8);reef.pop(mx+cos(a)*r,my+rr(-1.1,2.2),mz+sin(a)*r,-cos(a)*r*1.5-sin(a)*3.2,0,-sin(a)*r*1.5+cos(a)*3.2,rr(.05,.12),rr(.5,.85),[.55,.85,1.],i)}S.shake=max(S.shake,d<13?.07:0)}
   else if(once(t,1)){t.jaw=0;t.fa=0;t.fs=.12;loud(t,()=>VOICE.snap(1));shake(t,.6);W.ring(mx,t.y+.4,mz,3.2,.4,0xffb0a0);FXW.flare(mx,my,mz,2.8,[1.,.6,.45],.24);crowd(mx,my,mz,22,1.6,2,.12);hit(t,mx,mz,2.75,1.45)}else t.jaw=0},rest:1.25},
 // a jet of water from the open mouth, swung across the whole floor. Behind him it is safe
 beam:{boss:1,cry:'beam',warn:(t,d)=>FXW.fan(t.x0+sin(t.yaw)*1.2,t.z0+cos(t.yaw)*1.2,t.yaw,.92,20,d),wind(t,u,dt){t.turnBy=-.82*ss(0,.8,u)*t.side;t.jaw=.12+.50*ss(.25,.95,u)+.03*sin(time()*40)*u;t.pull=-.75*ss(0,.85,u);t.fa=.62*ss(0,.85,u);t.tip=-.10*ss(0,.8,u);t.fs=-.10*ss(.2,.9,u);t.sway=.25;t.arc=.35*ss(0,.8,u)*t.side;if(!t.sw){t.sw=1;loud(t,()=>VOICE.gather())}
   const n=nose(t,2.75);FXW.glow(n[0],n[1]+.15,n[2],.4+1.5*u*u,[.35,.85,1.],.35+.9*u);if(reef.shown&&random()<dt*44){const a=rr(0,TAU),r=rr(1.2,2.8);reef.pop(n[0]+cos(a)*r,n[1]+rr(-.6,1.6),n[2]+sin(a)*r,-cos(a)*r*1.9,rr(-.6,.2),-sin(a)*r*1.9,rr(.03,.08),.5,[.5,.85,1.],0)}},start(t){loud(t,()=>VOICE.beam(t.dur));shake(t,.35);t.jt=FXW.jet();const n=nose(t,2.9);FXW.flare(...n,3.4,[.45,.85,1.],.28)},
  leap(t,u,dt){const S_=t.more>0,e=S_?(u<.5?ss(.03,.47,u):1-ss(.53,.97,u)):ss(.06,.92,u),b=mix(-.82,.82,e)*t.side,on=ss(0,.05,u)*(1-ss(.93,1,u));t.turnBy=b;t.jaw=.66*on+.04*sin(time()*47);t.pull=-.55*on+.05*sin(time()*61);t.fa=.16;t.fs=.05*sin(time()*38)*on;t.tip=.03;t.sway=.5;t.arc=-.40*t.side*cos(PI*e)
   const n=nose(t,2.55),a=t.face+b,L=20*min(1,u*t.dur/.16);if(t.jt)FXW.aim(t.jt,n[0],n[1]+.18,n[2],sin(a),-.062,cos(a),max(.5,L),.62,1.15*on,.85);FXW.glow(n[0],n[1]+.18,n[2],1.7+.2*sin(time()*50),[.45,.88,1.],on)
   if(reef.shown&&on>.4){S.shake=max(S.shake,.10);for(let i=0;i<3;i++)if(random()<dt*60){const r=rr(2,L);reef.pop(n[0]+sin(a)*r,H(n[0],n[2])+rr(.1,.9),n[2]+cos(a)*r,sin(a)*4+rr(-1.5,1.5),rr(.6,2.4),cos(a)*4+rr(-1.5,1.5),rr(.05,.15),rr(.4,.9))}if(random()<dt*26){const r=rr(6,L);W.dust(n[0]+sin(a)*r,t.y,n[2]+cos(a)*r,1,2.4)}}
   if(on>.5&&!P.down){const dx=P.x-n[0],dz=P.z-n[2],f=dx*sin(a)+dz*cos(a),q=abs(dx*cos(a)-dz*sin(a));if(f>-.4&&f<L&&q<.72+f*.026&&!t.done)t.done=W.hurt(t.atk*.95*(t.rage>0?1.22:1),n[0],n[2])}},after(t){t.face+=t.turnBy||0;t.want=t.yaw=t.face;t.turnBy=0;t.arc=0;puffs(t,10,1,1.4,.1)},rest:1.5},
 // up, and flat down on the belly: a wall of water runs out over the floor. One jumps over it
 quake:{boss:1,cry:'quake',at:.70,warn:(t,d)=>W.warn(t.x1,t.z1,4.0,d),wind(t,u,dt){t.air=mix(t.air,-.02,min(1,dt*6));t.tip=-.20*ss(0,.8,u);t.fa=-.55*ss(0,.85,u);t.fs=-.13*ss(.1,.9,u);t.sway=.3;t.jaw=.14*u;t.roll=.04*sin(time()*34)*u;if(random()<dt*10)W.dust(t.x+rr(-1.5,1.5),t.y,t.z+rr(-1.5,1.5),1,1.4)},start(t){loud(t,()=>VOICE.rush(1));t.a0=t.air;W.dust(t.x,t.y,t.z,8,3.4);puffs(t,14,1.4,1.4,.11)},
  leap(t,u,dt){const g=.70;if(u<g){const v=min(1,u/.46);slide(t,ss(0,1,u/g));t.air=u<.50?mix(t.a0,4.5,1-(1-v)**2.1):4.5-4.6*((u-.50)/(g-.50))**2;t.tip=u<.50?mix(-.20,-.50,sin(PI*min(1,v*.9))):mix(-.12,.10,(u-.5)/.2);t.fa=u<.50?.25:.55;t.fs=u<.4?.12*(1-v):0;t.roll=0;t.sway=1.4;t.jaw=.25;if(random()<dt*34)streak(t,1,1.2)}
   else{const v=(u-g)/(1-g);if(once(t,1)){t.sq=.30;loud(t,()=>{SFX.slam();VOICE.thud(1)});shake(t,.95);W.ring(t.x,t.y+.2,t.z,4.4,.4,0xd8fbff);W.dust(t.x,t.y,t.z,20,7.5);FXW.debris(t.x,t.y,t.z,12,4.6,.24);crowd(t.x,t.y+.5,t.z,26,2.6,2.2,.14);hit(t,t.x,t.z,4.0,1.15);const k=t.atk*.8*(t.rage>0?1.22:1);FXW.wave(t.x,t.z,{from:2.6,atk:k});if(t.more>0)FXW.wave(t.x,t.z,{from:2.6,atk:k,wait:.75,h:1.15})}t.air=-.10+.45*sin(PI*min(1,v*1.6))*(1-v)+.22*ss(.4,1,v);t.fa=-.35*(1-v);t.tip=0;t.jaw=.30*(1-v);t.sway=.3}},rest:1.45},
 // he digs himself in: only the comb of his back runs over the floor ...
 dive:{boss:1,cry:'dive',warn:()=>null,wind(t,u,dt){t.air+=(FOLK.boss.hover+.75-t.air)*min(1,dt*5);t.fa=-.75*ss(0,.85,u);t.tip=.42*ss(.2,1,u);t.fs=-.10*u;t.sway=.4;t.jaw=.05},start(t){loud(t,()=>VOICE.dig());t.a0=t.air},
  leap(t,u,dt){if(u<.26){const v=u/.26;slide(t,.16*v);t.tip=mix(.42,1.30,ss(0,.6,v));t.fa=-.75*(1-v);t.air=mix(t.a0,-3.9,v*v);t.sway=2.2;if(v>.42&&once(t,1)){const n=nose(t,1.2);shake(t,.5);W.ring(n[0],t.y+.1,n[2],3.0,.45,0xe8dcb8);W.dust(n[0],t.y,n[2],18,5.6);FXW.debris(n[0],t.y,n[2],12,4,.2);crowd(n[0],t.y+.3,n[2],20,1.5,2.2,.12)}}
   else{const v=(u-.26)/.74;t.tip=0;t.fa=0;t.air=mix(-3.9,DEEP,ss(0,.30,v));const w=1.5*sin(v*PI*2.2)*sin(PI*v)*t.side;t.x=mix(t.x0,t.x1,mix(.16,1,v))+cos(t.yaw)*w;t.z=mix(t.z0,t.z1,mix(.16,1,v))-sin(t.yaw)*w;t.sway=1.6;furrow(t,dt)}},after(t){t.hold=.8},rest:.05},
 // ... round and round whoever he has chosen, and then straight up through the floor with his mouth open
 surge:{boss:1,at:.10,warn:(t,d)=>W.warn(t.x1,t.z1,2.75,d),wind(t,u,dt){const v=ss(0,.86,u),dx=t.x0-t.x1,dz=t.z0-t.z1,r0=max(2.2,hypot(dx,dz)),b=atan2(dx,dz)+v*TAU*1.15*t.side,r=mix(r0,3.0,ss(0,.35,v))*(1-ss(.72,1,v)),x=t.x1+sin(b)*r,z=t.z1+cos(b)*r;if(r>.5&&dt>0){const a=atan2(x-t.x,z-t.z);t.turnBy=a-t.face}t.x=x;t.z=z;t.air=mix(DEEP,-4.4,ss(.74,1,u));t.tip=0;t.fc=.7*t.side*(1-ss(.6,.9,v));t.sway=1.8;u<.86&&furrow(t,dt);if(u>.7){S.shake=max(S.shake,hypot(t.x1-P.x,t.z1-P.z)<14?.12:0);if(random()<dt*30)W.dust(t.x1+rr(-1.6,1.6),t.y,t.z1+rr(-1.6,1.6),1,1.2)}},start(t){t.x=t.x1;t.z=t.z1;t.turnBy=0;t.fc=0;loud(t,()=>{VOICE.beam(.8);VOICE.roar()})},
  leap(t,u,dt){t.x=t.x1;t.z=t.z1;if(u<.36){const v=u/.36;t.air=mix(-4.4,4.3,1-(1-v)**2.2);t.tip=-1.42;t.fs=.17*(1-v);t.jaw=v<.62?.76:0;t.sway=2.4;t.turnBy=.9*v*t.side;if(v>.10&&once(t,1)){shake(t,1.0);FXW.geyser(t.x,t.y,t.z,8.5,1.75,1.25);W.ring(t.x,t.y+.15,t.z,3.6,.45,0xd8fbff);W.dust(t.x,t.y,t.z,22,7);FXW.debris(t.x,t.y,t.z,14,5,.26);crowd(t.x,t.y+.6,t.z,30,1.9,3.4,.15);hit(t,t.x,t.z,2.75,1.35)}if(v>.10&&v<.7)hit(t,t.x,t.z,2.6,1.35);if(v>.62&&once(t,2)){loud(t,()=>VOICE.snap(1));FXW.flare(t.x,t.y+7.2,t.z,2.6,[.6,.92,1.],.22)}}
   else if(u<.74){const v=(u-.36)/.38;t.air=4.3+.5*sin(PI*min(1,v*1.4))-4.4*v*v*v;t.tip=mix(-1.42,.12,ss(.05,.95,v));t.turnBy=.9*(1-ss(0,1,v))*t.side;t.fa=.45*sin(PI*v);t.jaw=.08;t.sway=.9}
   else{const v=(u-.74)/.26;if(once(t,3)){t.sq=.28;loud(t,()=>{SFX.slam();VOICE.thud(1)});shake(t,.55);W.ring(t.x,t.y+.2,t.z,4.0,.4,0xbff4ff);W.dust(t.x,t.y,t.z,14,5.5);crowd(t.x,t.y+.4,t.z,16,2.2,1.8,.12)}t.turnBy=0;t.air=-.06+.40*sin(PI*min(1,v*1.4))*(1-v)+.20*v;t.tip=.12*(1-v);t.fa=-.30*(1-v)}},rest:1.45},
 // he rears up and roars until the roof comes down
 rocks:{boss:1,cry:'rocks',warn:()=>null,wind(t,u,dt){t.tip=-.58*ss(0,.8,u);t.fa=.75*ss(0,.85,u);t.pull=-.9*ss(0,.85,u);t.air+=(1.0-t.air)*min(1,dt*3);t.jaw=.10*u;t.sway=.4;t.fs=-.10*u;if(!t.sw&&u>.3){t.sw=1;loud(t,()=>VOICE.gather())}},start(t){loud(t,()=>VOICE.roar());shake(t,.8);const n=nose(t,2.9);W.ring(n[0],n[1]-.2,n[2],7.5,.8,0x9fe9ff);FXW.flare(...n,3.2,[.5,.88,1.],.35);crowd(...n,26,.9,2.6,.13);const k=t.atk*.85*(t.rage>0?1.22:1);shower(t).forEach(([x,z,s],i)=>FXW.rock(x,z,.10+i*.13,s,k))},
  leap(t,u,dt){const e=sin(PI*min(1,u*1.05))**.35;t.tip=-.58*(1-ss(.55,1,u))+.03*sin(time()*52)*e;t.fa=.75*(1-ss(.5,1,u));t.jaw=.72*(1-ss(.62,.86,u))+.03*sin(time()*37);t.fs=.05*sin(time()*41)*e;t.pull=-.5*(1-ss(.4,1,u));t.sway=.5;t.air+=(FOLK.boss.hover-t.air)*min(1,dt*1.5);S.shake=max(S.shake,reef.shown&&hypot(t.x-P.x,t.z-P.z)<24?.13*e:0);if(random()<dt*30)crowd(...nose(t,3.2),1,.5,2.2,.12)},rest:.8}}
// how deep he runs under the floor: just so that the comb of his back stands out of it
const DEEP=-2.22
function furrow(t,dt){if(!reef.shown)return;if(random()<dt*40)W.dust(t.x+rr(-.5,.5),t.y-.1,t.z+rr(-.5,.5),1,1.5);if(random()<dt*36)reef.pop(t.x+rr(-.7,.7),t.y+.1,t.z+rr(-.7,.7),rr(-.6,.6),rr(.8,2),rr(-.6,.6),rr(.05,.13),rr(.4,.9));if(random()<dt*7)FXW.debris(t.x,t.y,t.z,1,1.8,.12)}
// where the rocks come down: the first on him he looks at, the others all over his floor, for everybody the same
function shower(t){const L=[[t.x1,t.z1,1.25]];let q=floor(abs(t.side))||1;const nx=()=>(q=q*48271%2147483647)/2147483647;nx();nx();for(let n=0;n<160&&L.length<max(6,t.more);n++){const near=L.length%2===1,a=nx()*TAU,r=near?2.6+4.6*nx():18*sqrt(nx()),x=(near?t.x1:OXM+MID[0])+sin(a)*r,z=(near?t.z1:MID[1])+cos(a)*r;if(allowed(x,z)&&hypot(x-OXM-MID[0],z-MID[1])<MOAT-1&&!L.some(o=>hypot(o[0]-x,o[1]-z)<2.7))L.push([x,z,.80+.55*nx()])}return L}
function calm(t){if(t.w){W.unwarn(t.w);t.w=null}if(t.rb){t.rb.hold=0;t.rb=null}if(t.rc){t.rc.hold=0;t.rc=null}if(t.jt){FXW.halt(t.jt);t.jt=null}t.k='';t.pull=0;t.lit=0;t.sw=0;t.turnBy=0;t.arc=0;t.tip=0;t.fs=t.fw=t.fa=t.fc=0;t.was_u=0;t.hold=0;if(t.kind!=='puff'||!t.blown)t.roll=0}
// A: x0,z0,x1,z1, how long he gathers, how long it lasts, which way, whether a rock ends it, one more after it, side
function begin(t,k,A){calm(t);const B=BLOW[k];if(!B)return;A=[...A];while(A.length<10)A.push(A.length===9?1:0);[t.x0,t.z0,t.x1,t.z1]=A;t.gather=t.timer=A[4];t.dur=A[5];t.want=t.yaw=A[6];t.wallAt=!!A[7];t.more=A[8]||0;t.side=A[9]||1;t.k=k;t.st='wind';t.done=false;t.bit=0;t.stuck=0;t.sx=t.sz=0;t.told_=A;t.w=B.warn(t,t.timer+t.dur*(B.at??1));if(B.cry&&hypot(t.x-P.x,t.z-P.z)<34)CB.say(WORDS[B.cry],1700)}
function go(t,dt){const B=BLOW[t.k];if(!B){t.st='rest';t.timer=.4;return}t.timer-=dt
 if(t.st==='wind'){const u=clamp(1-t.timer/t.gather);B.wind(t,u,dt);t.want=t.yaw;if(t.timer<=0){t.st='leap';t.timer=t.dur;t.pull=0;B.start&&B.start(t)}return}
 const u=clamp(1-t.timer/t.dur);t.want=t.yaw;B.leap(t,u,dt);if(t.timer<=0){const w=t.w;t.w=null;W.unwarn(w);B.after&&B.after(t);if(t.rb){t.rb.hold=0;t.rb=null}if(t.rc){t.rc.hold=0;t.rc=null}if(t.jt){FXW.halt(t.jt);t.jt=null}t.last2=t.last;t.last=t.k;t.k='';t.st='rest';t.timer=B.rest*(t.rage>0?.72:1)+(t.stuck||0);t.pull=0;t.lit=0;t.sw=0;t.fs=t.fw=t.fa=t.fc=0;const v=B.kick??(t.stuck?-.4:1.2);t.sx=t.hold>0?0:sin(t.yaw)*v;t.sz=t.hold>0?0:cos(t.yaw)*v}}
/* ---- thinking ---- only on the phone that thinks */
let Y=W.ME
const mad=()=>FL.reduce((n,t)=>n+(!t.boss&&BUSY.includes(t.st)&&!(t.respawn>0)?1:0),0)
const start=(t,k,A)=>{t.nth++;begin(t,k,A.map(r2))}
// how far straight ahead is free, for a body that needs so much room
function free(x,z,a,far,need){let l=0;while(l<far){const X=x+sin(a)*(l+.25),Z=z+cos(a)*(l+.25);if(reef.room(X,Z)<=need||need>1&&hypot(X-OXM,Z-MID[1])>MOAT-1.6&&hypot(X-OXM,Z-MID[1])>hypot(x+sin(a)*l-OXM,z+cos(a)*l-MID[1]))break;l+=.25}return l}
function strikeOf(t,d){const dx=Y.bx-t.x,dz=Y.bz-t.z,a=atan2(dx,dz),s=random()<.5?1:-1,to=l=>[t.x,t.z,t.x+sin(a)*l,t.z+cos(a)*l],odds=(...L)=>{L=L.filter(o=>o[1]>0).map(([k,w])=>[k,k===t.last?w*.3:w]);let q=random()*L.reduce((n,o)=>n+o[1],0);for(const [k,w] of L)if((q-=w)<=0)return k;return L[0][0]}
 if(t.kind==='puff'){const k=odds(['burst',d<2.0?50:0],['stomp',d<4.8?d<2?26:46:0],['needles',d>1.2?44:14]);if(k==='burst')return start(t,k,[t.x,t.z,t.x,t.z,.95,.22,a,0,0,s]);if(k==='needles')return start(t,k,[t.x,t.z,t.x,t.z,.80,.32,a,0,0,s]);const l=free(t.x,t.z,a,min(4.8,d),.3);return start(t,k,[...to(l),.60,1.20,a,0,0,s])}
 if(t.kind==='fang'){const run=free(t.x,t.z,a,6.2,.35),k=odds(['bite',d<3.6?36:12],['gnash',d<4.3?46:0],['drill',run>3.2&&d>1.6?28:0]);if(k==='drill')return start(t,k,[...to(run),.80,max(.24,run/12.5),a,0,0,s]);const l=free(t.x,t.z,a,k==='gnash'?max(2.7,min(4.5,d+.6)):min(3.6,d+.9),.3);return start(t,k,k==='gnash'?[...to(l),.60,1.02,a,0,0,s]:[...to(l),.52,.26,a,0,0,s])}
 const k=odds(['charge',d>2.4?40:14],['sweep',d<6.4&&free(t.x,t.z,a,max(0,d-1.7),.3)>=max(0,d-1.7)-.3?40:0],['plunge',d>1.8&&d<6.6&&free(t.x,t.z,a,d,.3)>d-.4?36:0]);if(k==='sweep')return start(t,k,[...to(max(0,d-1.7)),.74,.62,a,0,0,s]);if(k==='plunge')return start(t,k,[t.x,t.z,Y.bx,Y.bz,.52,1.18,a,0,0,s])
 const l=free(t.x,t.z,a,8.6,.42);start(t,'charge',[...to(l),.85,max(.16,l/20),a,l<8.4?1:0,0,s])}
const REACH={puff:4.6,fang:4.9,sword:7.6}
function thinkSmall(t,dt,d){const F=FOLK[t.kind],far=hypot(t.x-t.hx,t.z-t.hz)
 // nobody is near enough to see it: it waits as it is
 if(d>ASLEEP&&!t.mini&&!(t.anger>0)&&!BUSY.includes(t.st)){if(t.hp<t.maxHp){t.hp=t.maxHp;bar_(t)}return}
 if(t.kx||t.kz){W.shift(t,t.kx*dt,t.kz*dt);t.kx*=exp(-6*dt);t.kz*=exp(-6*dt);if(abs(t.kx)+abs(t.kz)<.05)t.kx=t.kz=0}
 if(t.cool>0)t.cool-=dt
 if(t.anger>0){t.anger-=dt;if((t.anger<=0||Y.down||far>19&&!t.mini)&&!BUSY.includes(t.st)){t.anger=0;t.cool=3;calm(t);t.st='home'}}
 else if(t.sight&&t.cool<=0&&d<t.sight+.8&&abs(Y.y-t.y)<2.4&&!Y.down&&!Y.busy&&!Y.safe&&!BUSY.includes(t.st)){t.prey=Y.id;t.own=!Y.id;W.enrage(t)}
 if(BUSY.includes(t.st)){go(t,dt);return}
 if(t.w||t.k)calm(t)
 if(t.st!=='rest')t.pf+=(0-t.pf)*(1-exp(-dt*2.4))
 level(t,F.hover+.10*sin(time()*1.3+t.spin),dt,3)
 if(t.st==='rest'||t.st==='stun'){t.timer-=dt;
  if(t.st==='rest'&&t.blown){ // the air goes out of it: it flies about like a balloon
   t.pf=max(0,t.pf-dt*.8);if(t.pf>.12){const a=t.want+PI+sin(time()*7+t.spin)*.9;t.sx+=(sin(a)*3.4-t.sx)*min(1,dt*4);t.sz+=(cos(a)*3.4-t.sz)*min(1,dt*4);t.roll=sin(time()*15)*.35;if(!W.shift(t,t.sx*dt,t.sz*dt)){t.sx*=-.6;t.sz*=-.6}if(random()<dt*22)streak(t,1,.12)}else{t.roll*=exp(-6*dt);drift(t,dt)}}
  else drift(t,dt)
  if(t.timer<=0){t.blown=0;t.stuck=0;t.roll=0;t.cool=t.kind==='sword'?rr(1.1,1.9):t.kind==='puff'?rr(1.2,2.0):rr(1.5,2.7);t.st=t.anger>0?'chase':'home'}return}
 if(t.anger>0&&t.st!=='chase')t.st='chase'
 if(t.st==='chase'){const dx=Y.bx-t.x,dz=Y.bz-t.z,l=d||1,ux=dx/l,uz=dz/l
  if(t.kind==='puff'){if(d>1.5)steer(t,dx,dz,F.speed+.12*min(6,t.rank)*.6,dt);else drift(t,dt);t.want=atan2(dx,dz)}
  else{const keep=t.kind==='fang'?2.7:5.4,k=clamp((l-keep)*.75,-1,1.4),s=t.dir;if(l>keep+4)steer(t,dx,dz,F.speed*1.15,dt);else steer(t,ux*k-uz*s*.95,uz*k+ux*s*.95,F.speed*(t.cool>0?.95:.7),dt);if(random()<dt*.35)t.dir*=-1;if(t.cool<=.35&&l<REACH[t.kind]+1)t.want=atan2(dx,dz)}
  if(l<REACH[t.kind]&&(t.kind!=='puff'||l<2||(t.eager=(t.eager||rr(.2,1.3))-dt)<0)&&t.cool<=0&&!Y.busy&&mad()<(net.on?2*net.n:2)){const a=atan2(dx,dz);if(t.kind==='puff'||free(t.x,t.z,a,l,.25)>l-.7){t.eager=0;strikeOf(t,l)}else{t.cool=.5;t.dir*=-1}}
  return}
 // at peace: round and round its corner
 if(t.st==='home'){steer(t,t.hx-t.x,t.hz-t.z,2.6,dt);if(t.hp<t.maxHp){t.hp=min(t.maxHp,t.hp+t.maxHp*.12*dt);bar_(t)}if(far<1.6)t.st='roam';return}
 t.st='roam';t.timer-=dt;const R=t.kind==='puff'?1.9:2.9;t.spin+=dt*(t.kind==='puff'?.32:.42)*t.dir;const gx=t.hx+cos(t.spin)*R,gz=t.hz+sin(t.spin)*R*.8;if(!allowed(gx,gz)&&random()<dt*2)t.dir*=-1;steer(t,gx-t.x,gz-t.z,min(t.kind==='puff'?.65:1.25,hypot(gx-t.x,gz-t.z)*1.3+.2),dt,2.2)}
const bar_=t=>{t.hpBar.scale.x=max(.001,t.hp/t.maxHp);t.hpBar.position.x=(t.hpBar.scale.x-1)*.5}
// the banner shows his own face when it speaks of him
if(files.face){const bar=document.getElementById('toast');if(bar){const c=document.createElement('style');c.textContent='body #toast.r73.sea95{--gl73:var(--c95)!important}body #toast.r73.sea95:before{background:url("'+files.face+'") 0 var(--s95)/100% 300% no-repeat}';document.head.append(c);new MutationObserver(()=>{const w=bar.textContent,n=/จ้าวสมุทร/.test(w)&&!/^ปราบ/.test(w)?/เรียก/.test(w)?2:/คลั่ง!/.test(w)?1:0:-1;bar.classList.toggle('sea95',n>=0);if(n>=0){bar.style.setProperty('--s95',n*50+'%');bar.style.setProperty('--c95',['#2fb6ff','#ff5130','#a566ff'][n])}}).observe(bar,{childList:true,subtree:true,characterData:true})}}
const WORDS={wake:'จ้าวสมุทรกรามเหล็กตื่นแล้ว! ระวังวงแดง',dead:'ปราบบอสจ้าวสมุทรกรามเหล็กสำเร็จ!',mad:'จ้าวสมุทรคลั่ง! เร็วและแรงขึ้น 14 วินาที',mild:'จ้าวสมุทรหายคลั่งแล้ว รีบตี!',call:'จ้าวสมุทรเรียกลูกสมุนปลาเขี้ยว!',beam:'จ้าวสมุทรพ่นลำน้ำ! วิ่งไปข้างหลังมัน',quake:'จ้าวสมุทรกระแทกพื้น! กระโดดข้ามคลื่น',dive:'จ้าวสมุทรมุดพื้น! ดูวงแดงใต้เท้า',rocks:'จ้าวสมุทรคำราม หินกำลังถล่ม!'}
function send(t){for(const m of FL)if(m.mini&&!m.respawn){m.respawn=1e9;m.g.visible=false;calm(m)}}
function roar(t,mad){t.roarT=time();t.pop=1;loud(t,()=>VOICE.roar());shake(t,mad?.5:.4);if(reef.shown){W.ring(t.x+sin(t.face)*3,t.y+1.1,t.z+cos(t.face)*3,mad?7:5.5,.7,mad?0xff7a5a:0x9fe9ff);crowd(t.x+sin(t.face)*3.2,t.y+1.5,t.z+cos(t.face)*3.2,26,.9,2.4,.13)}}
function thinkLord(t,dt,d){const F=FOLK.boss,far=hypot(Y.x-OX-MID[0],Y.z-MID[1])
 if(!t.awake){calm(t);t.st='sleep';const hx=t.hx-t.x,hz=t.hz-t.z,h=hypot(hx,hz);if(h>.6)steer(t,hx,hz,min(3.2,h),dt);else{drift(t,dt);t.want=0}level(t,h>1?F.hover:-.12+.05*sin(time()*.9),dt,1.2);if(far<17.6&&d<30&&!Y.down&&!Y.safe&&!Y.busy)wake(t);if(t.hp<t.maxHp){t.hp=min(t.maxHp,t.hp+t.maxHp*.2*dt)}return}
 if((Y.down||far>31)&&!BUSY.includes(t.st)){t.awake=false;t.rage=t.anger=0;calm(t);t.st='sleep';send(t);return}
 if(t.rage>0){t.rage-=dt;if(t.rage<=0){t.rageCool=9;CB.say(WORDS.mild,2000)}}else if(t.rageCool>0)t.rageCool-=dt
 else if(t.hp<t.maxHp*.5&&!BUSY.includes(t.st)){t.rage=14;CB.say(WORDS.mad,2600);roar(t,1);t.st='roar';t.timer=1.0;t.whirlNext=true}
 t.anger=t.rage;const fast=t.rage>0?.70:1
 if(BUSY.includes(t.st)){go(t,dt);if(t.st==='rest'&&t.more>0){const n=t.more-1,k=t.last,dx=Y.bx-t.x,dz=Y.bz-t.z,a=atan2(dx,dz);if(k==='snap')snap(t,dx,dz,.52*fast,n);else if(k==='ram')ram(t,a,.80*fast,n);else if(k==='dive')surge(t,fast)}return}
 if(t.w||t.k)calm(t)
 level(t,F.hover+.14*sin(time()*.8),dt,2.4)
 const dx=Y.bx-t.x,dz=Y.bz-t.z,l=d||1,ux=dx/l,uz=dz/l
 if(t.st==='roar'){t.timer-=dt;drift(t,dt);t.want=atan2(dx,dz);if(t.timer<=0){t.st='think';t.timer=.5}return}
 if(t.st==='spit'){t.timer-=dt;drift(t,dt);t.want=atan2(dx,dz);if(t.timer<=0){t.left--;t.timer=.30*fast;const near=t.left%2===0,a=random()*TAU,o=near?.2:2.1;W.shoot(t.x+sin(t.face)*2.9,t.z+cos(t.face)*2.9,t.y+1.3,Y.bx+cos(a)*o,Y.bz+sin(a)*o,1.0*max(.8,fast),t.atk*.6);t.spat=1;loud(t,()=>VOICE.blub(2,.2));if(t.left<=0){t.st='rest';t.timer=1.0*fast}}return}
 if(t.st==='call'){t.timer-=dt;drift(t,dt);t.want=atan2(dx,dz);if(t.timer<=0){let n=0;for(const m of FL)if(m.mini&&m.respawn&&n<2){n++;const a=t.face+(n*2-3)*1.5;m.hx=t.x+sin(a)*3.4;m.hz=t.z+cos(a)*3.4;if(!allowed(m.hx,m.hz)){m.hx=t.hx;m.hz=t.hz+3}m.rank=max(2,min(5,t.lv-3));W.born(m);m.cool=1.0;m.anger=30;m.st='chase';crowd(m.x,m.y+1,m.z,9,.5,1.6,.07)}t.st='rest';t.timer=.7}return}
 if(t.st==='rest'||t.st==='stun'){t.timer-=dt;drift(t,dt,t.stuck?6:1.8);if(t.timer<=0){t.stuck=0;t.st='think';t.timer=(.55+.7*random())*fast}return}
 // round the prey, never standing still, until he has made up his mind
 t.st='think';t.timer-=dt;const keep=5.6,k=clamp((l-keep)*.55,-1,1.3);if(l>keep+5)steer(t,dx,dz,F.speed/fast*1.25,dt,2);else steer(t,ux*k-uz*t.dir*.95,uz*k+ux*t.dir*.95,F.speed/fast,dt,2);if(random()<dt*.15)t.dir*=-1
 if(t.timer>0||Y.busy)return
 const left=t.hp/t.maxHp,a=atan2(dx,dz)
 if(t.calls<(left<.35?2:left<.65?1:0)){t.calls++;t.st='call';t.timer=1.0;CB.say(WORDS.call,2000);roar(t);return}
 if(t.rage>0&&t.whirlNext&&l<11){t.whirlNext=false;start(t,'whirl',[t.x,t.z,t.x,t.z,.95,2.55,a]);return}
 const side=abs(wrap(a-t.face)),mad=t.rage>0,low=left<.68||mad,L=[],may=(k,w)=>{if(w>0&&k!==t.last)L.push([k,k===t.last2?w*.35:w])},s_=random()<.5?1:-1
 may('tail',l<4.8?side>1.1?60:24:0);may('snap',l<9?24:14);may('ram',l>3?l>9?28:16:0);may('spit',13);may('beam',l>3?28:10);may('quake',l<12?24:8);may('dive',low?28:0);may('rocks',low?22:0);may('whirl',low&&l<11?mad?18:9:0)
 let q=random()*L.reduce((n,o)=>n+o[1],0),pick='snap';for(const o of L)if((q-=o[1])<=0){pick=o[0];break}
 if(pick==='tail')start(t,pick,[t.x,t.z,t.x,t.z,1.0*fast,.55,t.face,0,0,s_])
 else if(pick==='ram')ram(t,a,1.1*fast,mad?1:0)
 else if(pick==='spit'){t.last2=t.last;t.last='spit';t.st='spit';t.timer=.55*fast;t.left=mad?6:4}
 else if(pick==='whirl')start(t,pick,[t.x,t.z,t.x,t.z,.95,2.55,a])
 else if(pick==='beam')start(t,pick,[t.x,t.z,t.x,t.z,1.15*max(.8,fast),mad?3.4:2.1,a,0,mad?1:0,s_])
 else if(pick==='quake'){const m=free(t.x,t.z,a,min(6.5,max(.5,l-1.2)),1.3);start(t,pick,[t.x,t.z,t.x+sin(a)*m,t.z+cos(a)*m,.90*max(.8,fast),1.15,a,0,mad||left<.4?1:0,s_])}
 else if(pick==='dive'){const m=free(t.x,t.z,a,min(9,max(3.4,l-3.2)),1.6);start(t,pick,[t.x,t.z,t.x+sin(a)*m,t.z+cos(a)*m,.72*max(.8,fast),1.30,a,0,1,s_])}
 else if(pick==='rocks')start(t,pick,[t.x,t.z,Y.bx,Y.bz,.95*max(.8,fast),1.9,a,0,mad?17:13,1+floor(random()*9000)])
 else snap(t,dx,dz,.88*fast,mad?2:1)}
// out of the floor under whoever he has chosen
function surge(t,fast){let x=Y.bx,z=Y.bz;const h=hypot(x-OXM-MID[0],z-MID[1]);if(Y.down||h>MOAT-2.2){const k=min(1,(MOAT-2.4)/max(h,.1));x=OXM+MID[0]+(x-OXM-MID[0])*k;z=MID[1]+(z-MID[1])*k}start(t,'surge',[t.x,t.z,x,z,1.35*max(.82,fast),1.30,atan2(x-t.x,z-t.z),0,0,random()<.5?1:-1])}
function snap(t,dx,dz,w,more){const l=hypot(dx,dz)||1,a=atan2(dx,dz),far=min(8.5,max(.4,l-2.3)),m=l<2.3?l-2.3:free(t.x,t.z,a,far,1.3);let x=t.x+sin(a)*m,z=t.z+cos(a)*m;if(m<0&&!(allowed(x,z)&&reef.room(x,z)>1)){x=t.x;z=t.z}start(t,'snap',[t.x,t.z,x,z,w,.32,a,0,more,random()<.5?1:-1])}
function ram(t,a,w,more){const l=free(t.x,t.z,a,24,1.9);start(t,'ram',[t.x,t.z,t.x+sin(a)*l,t.z+cos(a)*l,w,max(.25,l/21),a,l<23.5?1:0,more])}
function wake(t){t.awake=true;t.st='roar';t.timer=1.35;t.calls=0;t.last='';t.pop=1;CB.say(WORDS.wake,3200);roar(t)}
/* ---- a party ---- the same shoal on every phone of it. One phone thinks: of those who are here, the one with the smallest number */
const net=(()=>{const api={on:false,follow:false,n:1,level:1,bonus:1,lack:1};const heard=new Map();let parts=[],hello=0,out=[],told=[],wait=0,seq=0,mine=[],acks={},hits=[],asked=0,full=false,help=0,helped=null,L=[],due=0,boss_=0
 const key=t=>FL.indexOf(t),line=(t,i)=>[i,r2(t.x),r2(t.z),round(t.hp),ST.indexOf(t.st),r2(t.want||0),round((t.anger||0)*10)/10],card=(t,i)=>[...line(t,i),t.lv,t.maxHp,r2(t.atk),r2(t.respawn>0?min(t.respawn,1e9):0),r2(t.hx),r2(t.hz),t.awake?1:0,t.rank]
 function friends(){const L=[];if(!link||!link.party)return L;for(const m of mates.list.values())if(!m.ghost&&m.party===link.party.id&&m.x>2100)L.push(m);return L}
 const known=()=>{const now=performance.now();return friends().filter(m=>now-(heard.get(m.pid)||-1e9)<9000)}
 function count(){const was=api.on,wf=api.follow,wb=boss_;L=known();api.on=!!(link&&link.ready&&link.party&&reef.shown&&P.x>2100&&L.length&&!away());api.n=api.on?L.length+1:1;api.bonus=api.on?1+.1*(api.n-1):1;boss_=api.on?min(link.pid,...L.map(m=>m.pid)):0;api.follow=api.on&&boss_!==link.pid
  if(api.on){let sum=CB.levelNow();for(const m of L)sum+=m.lv||1;api.level=max(1,round(sum/api.n))}
  if(api.on!==was||api.follow!==wf||boss_!==wb){mine=[];hits=[];out=[];told=[];acks={};if(api.on&&api.follow){asked=0;for(const t of FL){t.net=null;t.prey=0}}else if(api.on)full=true;else for(const t of FL){t.prey=0;t.net=null}}
  if(!api.follow)for(const t of FL)if(t.boss&&!t.awake&&!(t.respawn>0)&&t.crowd!==api.n&&reef.shown)W.born(t)}
 api.thick=t=>{if(!t.boss)return 1;t.crowd=api.n;return 1+.55*(api.n-1)};api.levelOf=own=>api.on?api.level:own
 class Prey{constructor(){this.m=null}get x(){return this.m.x}get z(){return this.m.z}get bx(){return this.m.x}get bz(){return this.m.z}get y(){return this.m.y}get down(){return this.m.down||!mates.get(this.m.pid)}get busy(){return false}get safe(){return false}get id(){return this.m.pid}}
 const preys=new Map(),of=m=>{let p=preys.get(m.pid);if(!p)preys.set(m.pid,p=new Prey());p.m=m;return p},dist=(t,a)=>hypot(a.bx-t.x,a.bz-t.z)
 api.prey=t=>{if(!api.on)return W.ME;let who=t.prey?mates.get(t.prey):null;if(t.prey&&(!who||who.down||who.party!==(link.party&&link.party.id)||hypot(who.x-t.x,who.z-t.z)>21)){t.prey=0;who=null;t.own=false}
  if(t.boss&&t.awake){if(t.st==='think'&&t.was_!=='think'){const c=[W.ME,...L.map(of)].filter(a=>!a.down&&dist(t,a)<19);if(c.length){const a=c[random()*c.length|0];t.prey=a===W.ME?0:a.id;t.own=a===W.ME;who=t.prey?mates.get(t.prey):null}}t.was_=t.st}
  if(who)return of(who);if(t.anger>0&&t.own&&!P.down)return W.ME;let best=W.ME,bd=P.down?1e9:dist(t,W.ME);for(const m of L){if(m.down)continue;const d=hypot(m.x-t.x,m.z-t.z);if(d<bd){bd=d;best=of(m)}}return best}
 function watch(){const e=[];FL.forEach((t,i)=>{const w=told[i]||(told[i]={x:1e9,hp:-1,st:'',nth:t.nth,dead:t.respawn>0,awake:!!t.awake,rage:0})
   const dead=t.respawn>0;if(dead!==w.dead){w.dead=dead;if(dead)e.push(['k',i,r2(min(t.respawn,1e4)),t.killer||0]);else e.push(['b',card(t,i)]);w.st=t.st;w.nth=t.nth;w.hp=t.hp;w.x=t.x;w.z=t.z}
   if(dead)return;if(t.nth!==w.nth){w.nth=t.nth;if(t.told_)e.push(['w',i,t.k||t.last,...t.told_,t.rage>0?1:0]);w.was=t.k;w.say=true}else if(w.was&&t.st!==w.st&&!BUSY.includes(t.st)&&w.st==='wind'){e.push(['x',i])}
   if(t.st!==w.st){w.st=t.st;w.say=true}
   if(t.boss){if(!!t.awake!==w.awake){w.awake=!!t.awake;e.push(['a',i,w.awake?1:0])}const rage=t.rage>0;if(rage!==!!w.rage){w.rage=rage;e.push(['r',i,rage?r2(t.rage):0])}if(t.calls!==(w.calls||0)){if(t.calls>(w.calls||0)&&t.st==='call')e.push(['c',i]);w.calls=t.calls}}})
  for(const q of W.shots)if(q.on&&!q.said){q.said=true;e.push(['q',r2(q.x0),r2(q.z0),r2(q.y0),r2(q.x1),r2(q.z1),r2(q.dur),r2(q.atk)])}else if(!q.on)q.said=false
  return e}
 let wait_=.15
 function news(){const m=[];FL.forEach((t,i)=>{if(t.respawn>0)return;const w=told[i];if(!w)return;if(!t.boss&&!L.some(m=>hypot(m.x-t.x,m.z-t.z)<ASLEEP+8))return;const go=hypot(t.x-w.x,t.z-w.z);if((go>.10||round(t.hp)!==w.hp||w.say||abs((t.anger||0)-(w.anger||0))>1.5)&&!BUSY.includes(t.st)){w.x=t.x;w.z=t.z;w.hp=round(t.hp);w.say=false;w.anger=t.anger||0;m.push(line(t,i))}});return m.length>12?m.sort(()=>random()-.5).slice(0,12):m}
 function dress(t,c){t.lv=c[7];t.maxHp=c[8];t.atk=c[9];t.hx=c[11];t.hz=c[12];if(c[14]!==undefined)t.rank=c[14]}
 function be(t,l,jump){const n=t.net||(t.net={});n.x=l[1];n.z=l[2];n.hp=l[3];n.st=ST[l[4]]||'idle';n.yaw=l[5];n.at=performance.now();t.anger=l[6];if(jump||hypot(t.x-n.x,t.z-n.z)>6){t.x=n.x;t.z=n.z}if(!BUSY.includes(t.st)&&!(BUSY.includes(n.st)))t.st=n.st;life(t)}
 function life(t){let p=0;const i=key(t);for(const h of mine)if(h[1]===i)p+=h[2];t.hp=max(0,min(t.maxHp,(t.net?t.net.hp:t.hp)-p));bar_(t);if(t.boss)W.hearts(t)}
 const tell={b(e){const c=e[1],t=FL[c[0]];if(!t)return;W.born(t);dress(t,c);t.net=null;t.x=c[1];t.z=c[2];t.y=H(t.x,t.z);W.nameTag(t);be(t,c,true);if(t.mini)crowd(t.x,t.y+1,t.z,9,.5,1.6,.07)},
  k(e){const t=FL[e[1]];if(!t||t.respawn>0)return;t.killer=e[3];mine=mine.filter(h=>h[1]!==e[1]);calm(t);W.die(t);t.respawn=max(.05,e[2])},
  w(e){const t=FL[e[1]];if(!t||t.respawn>0||!BLOW[e[2]])return;const A=e.slice(3,13);A[4]=max(.12,A[4]-min(.12,A[4]*.2));t.x=A[0];t.z=A[1];begin(t,e[2],A)},
  x(e){const t=FL[e[1]];if(t){calm(t);if(t.st==='wind')t.st='rest'}},
  a(e){const t=FL[e[1]];if(!t)return;if(e[2]){if(!t.awake){t.awake=true;CB.say(WORDS.wake,3200);roar(t)}}else{t.awake=false;t.rage=t.anger=0;calm(t);t.st='sleep';t.drops=0}},
  r(e){const t=FL[e[1]];if(!t)return;t.rage=e[2];if(e[2]){CB.say(WORDS.mad,2600);roar(t,1)}else CB.say(WORDS.mild,2000)},
  c(e){const t=FL[e[1]];if(t){CB.say(WORDS.call,2000);roar(t)}},q(e){W.shoot(...e.slice(1));const t=FL.find(t=>t.boss);if(t)t.spat=1}}
 api.puppet=(t,dt)=>{if(t.rage>0)t.rage=max(0,t.rage-dt);if(t.anger>0)t.anger=max(0,t.anger-dt);if(BUSY.includes(t.st)&&t.k){go(t,dt);if(!BUSY.includes(t.st)&&t.net){t.net.x=t.x;t.net.z=t.z}return}
  const F=FOLK[t.kind],n=t.net;if(t.st==='rest'&&t.blown&&t.pf>0){t.pf=max(0,t.pf-dt*.8);t.roll=t.pf>.12?sin(time()*15)*.35:0}else if(!BUSY.includes(t.st)){t.pf+=(0-t.pf)*(1-exp(-dt*2.4));t.roll*=exp(-6*dt);if(t.st!=='rest'){t.blown=0;t.stuck=0}}
  level(t,t.boss&&!t.awake?-.12+.05*sin(time()*.9):F.hover+.1*sin(time()*1.2+t.spin),dt,2.5);if(!n)return;const dx=n.x-t.x,dz=n.z-t.z,d=hypot(dx,dz),k=1-exp(-dt*6.5);t.x+=dx*k;t.z+=dz*k;t.want=n.yaw}
 api.strike=(t,dmg,heavy,light,h)=>{const i=key(t);if(i<0)return;hits.push([i,dmg,(heavy?1:0)|(light?2:0)|(h&&h.burn?4:0)|(h&&h.bane?8:0),h&&h.loft?r2(h.loft):0,h&&h.hold?r2(h.hold):0,h&&h.down?r2(h.down):0]);mine.push([seq+1,i,dmg,performance.now()]);if(!light)CB.award(8);life(t)}
 api.shown=(t,dmg,heavy,light,h)=>{if(api.on&&!api.follow&&key(t)>=0)hits.push([key(t),dmg,(heavy?1:0)|(light?2:0)|(h&&h.burn?4:0)|(h&&h.bane?8:0),0,0,0])}
 if(link)link.listen('fight',(f0,pid)=>{const f=f0&&f0.sea;if(!f||typeof f!=='object')return;heard.set(pid,performance.now());if(!api.on)return;const m=mates.get(pid)
  if(f.w&&!api.follow)full=true
  if(f.h&&Array.isArray(f.h)){for(const h of f.h.slice(0,24)){const t=FL[h[0]];if(!t||t.respawn>0||!(h[1]>0&&h[1]<20000))continue;if(h[2]&4&&S.boon)S.boon.burn(t,.9);if(h[2]&8&&S.cards)S.cards.bane(t,.9);if(!api.follow){t.killer=pid;t.prey=pid;t.own=false;W.trainHit(t,round(h[1]),!!(h[2]&1),!!(h[2]&2),m?of(m):W.ME,h[2]&12?EMBER:null);if(h[3]||h[4]||h[5])W.lift(t,{loft:h[3],hold:h[4],down:h[5]})}G.spatter(t,h[1],!!(h[2]&1))}if(!api.follow&&f.s)acks[pid]=f.s}
  if(pid!==boss_||!api.follow)return
  if(f.a&&f.a[link.pid]){const a=f.a[link.pid];mine=mine.filter(h=>h[0]>a)}
  if(f.all){asked=1e9;for(const c of f.all){const t=FL[c[0]];if(!t)continue;if(c[10]>0){if(!(t.respawn>0)){t.far=true;calm(t);t.g.visible=false;t.mark.visible=false;t.anger=0;t.quietEnd=1}t.respawn=c[10]}else{if(t.respawn>0||t.lv!==c[7]||t.maxHp!==c[8])W.born(t);dress(t,c);W.nameTag(t);t.awake=!!c[13];be(t,c,hypot(t.x-c[1],t.z-c[2])>3)}}}
  if(f.e)for(const e of f.e)if(tell[e[0]])tell[e[0]](e)
  if(f.m)for(const l of f.m){const t=FL[l[0]];if(t&&!(t.respawn>0))be(t,l)}})
 if(link)link.listen('clear',()=>{api.on=api.follow=false;L=[]})
 api.frame=dt=>{const now=performance.now();if(now>hello){hello=now+2500;if(link&&link.ready&&link.party&&reef.shown&&P.x>2100&&friends().length)link.say('f',0,{sea:{i:1}})}if((due-=dt)<=0){due=.25;count()}if(!api.on){help=0;return}if(mine.length&&now-mine[0][3]>2500)mine=mine.filter(h=>now-h[3]<2500)
  if(!api.follow){const e=watch();if(e.length)out.push(...e)}
  if((wait-=dt)<=0||out.length&&wait<.09||hits.length&&wait<.07){wait=wait_;const f={};if(!api.follow){if(full){full=false;told=[];out=[];parts=[];for(let k=0;k<FL.length;k+=18)parts.push(FL.slice(k,k+18).map((t,j)=>card(t,k+j)));watch()}if(parts.length)f.all=parts.shift();else{if(out.length)f.e=out.splice(0,14);const m=news();if(m.length)f.m=m}if(Object.keys(acks).length){f.a=acks;acks={}}}else if(now>asked){asked=now+1500;f.w=1}
   if(hits.length){f.h=hits.splice(0,24);f.s=++seq}if(Object.keys(f).length)link.say('f',0,{sea:f})}
  let fallen=null;if(!P.down&&!S.act&&P.real<.3)for(const m of L)if(m.down&&hypot(m.x-P.x,m.z-P.z)<1.75)fallen=m
  if(fallen){if(helped!==fallen)help=0;helped=fallen;const was=help;help+=dt;G.helping(fallen,min(1,help/HELP));if(was<HELP&&help>=HELP){link.say('f',0,{u:fallen.pid});G.helping(null,0);help=-2}}else if(helped){helped=null;help=0;G.helping(null,0)}}
 api.friends=()=>L;api.ids=()=>new Set((link&&link.party?link.party.m:[]).map(m=>m.pid));api.leave=()=>{api.on=api.follow=false;parts=[];mine=[];hits=[];out=[];told=[];if(helped){helped=null;G.helping(null,0)}}
 return api})()
/* ---- build them all, once ---- */
const land=W.swap([],null)
for(const [x,z,k] of reef.homes){const t=dressed(k,x,z,z<0?{rank:FOLK[k].rank+1}:{});t.mind=(t,dt,d,who)=>{Y=who;thinkSmall(t,dt,d)};FL.push(t)}
const lord=dressed('boss',LAIR[0],LAIR[1],{boss:true,say:WORDS,tough:2.6,worth:2.2,mind:(t,dt,d,who)=>{Y=who;thinkLord(t,dt,d)}});lord.st='sleep';FL.push(lord)
for(let i=0;i<4;i++){const m=dressed('fang',MID[0]+i,MID[1],{mini:true,name:'ลูกสมุนเขี้ยว',sight:99});m.mind=(t,dt,d,who)=>{Y=who;thinkSmall(t,dt,d)};m.respawn=1e9;m.g.visible=false;m.quietEnd=1;FL.push(m)}
W.swap(land.list,land.boss)
/* ---- shadows on the sand, one for each ---- */
const shades=(()=>{const n=FL.length,g=new T.InstancedBufferGeometry(),q=[-1,0,-1,1,0,-1,1,0,1,-1,0,1];g.setAttribute('position',new T.BufferAttribute(new Float32Array(q),3));g.setIndex([0,2,1,0,3,2]);const A=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage),B=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('spot',A);g.setAttribute('way',B);g.instanceCount=n
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:'attribute vec4 spot,way;varying vec2 q;varying float k;void main(){q=position.xz;k=way.w;float c=cos(way.x),s=sin(way.x);vec2 p=q*vec2(spot.w*.62,spot.w*1.35);vec2 r=vec2(p.x*c+p.y*s,p.y*c-p.x*s);vec3 w=vec3(spot.x+r.x,spot.y+.045+r.x*way.y+r.y*way.z,spot.z+r.y);gl_Position=k<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec2 q;varying float k;void main(){float r=length(q);if(r>1.)discard;gl_FragColor=vec4(.02,.09,.16,(1.-r)*(1.-r)*1.05*k);}'}));m.frustumCulled=false;m.renderOrder=2;pack.add(m);return {A,B}})()
/* ---- those who fall: they roll over and rise ---- */
const ghosts=[]
function fallen(t){const b=ghosts.find(g=>!g.on&&g.b.kind===t.kind)||(()=>{const g={on:0,b:bodies.body(t.kind)};pack.add(g.b);ghosts.push(g);return g})();b.on=1;b.t=0;b.life=t.boss?3.4:1.15;b.boss=t.boss;b.b.visible=true;b.b.position.set(t.x,hearts_(t),t.z);b.b.rotation.set(0,t.face,0);b.b.scale.setScalar(t.mini?.85:1);b.vx=(t.kx||0)*.4;b.vz=(t.kz||0)*.4;b.side=random()<.5?1:-1;b.b.own.lum.value.copy(t.b.own.lum.value);b.b.own.pose.value.set(t.boss?.55:.35,t.pf*.5,0,0);b.b.own.gait.value.copy(t.b.own.gait.value);b.b.own.flash.value.set(.8,t.rage>0?.6:0,1,-.8);crowd(t.x,hearts_(t),t.z,t.boss?60:16,t.boss?2.4:.6,t.boss?2.4:1.8,t.boss?.16:.07);if(t.boss){FXW.clear();loud(t,()=>VOICE.roar())}else loud(t,()=>VOICE.blub(6,.18))}
/* ---- every picture: how each of them looks now ---- */
let hum=1,seenT=0
function show(dt){const now=time();let i=0;FXW.frame(dt)
 for(const t of FL){const b=t.b,o=b.own,dead=t.respawn>0
  if(dead){if(!t.gone){t.gone=1;if(!t.quietEnd&&!t.far)fallen(t);t.quietEnd=0;calm(t);t.grow=0;t.pf=0;t.roll=0}shades.B.array[i*4+3]=0;i++;continue}
  if(t.gone){t.gone=0;t.grow=0;t.lx=t.x;t.lz=t.z;t.sx=t.sz=0;t.air=t.boss?-.1:FOLK[t.kind].hover;t.k='';t.pf=0;t.blown=0;t.nth++;t.told_=null;if(t.boss){t.awake=false;t.st='sleep'}if(hypot(t.x-P.x,t.z-P.z)<26)crowd(t.x,t.y+1,t.z,10,.5,1.6,.07)}
  if(t.grow<1)t.grow=min(1,t.grow+dt*(t.boss?.7:1.8));const e=t.grow*t.grow*(3-2*t.grow)
  const F=FOLK[t.kind],dx=t.x-t.lx,dz=t.z-t.lz;t.sq*=exp(-dt*7);t.lx=t.x;t.lz=t.z;const v=dt>1e-4?min(14,hypot(dx,dz)/dt):0;t.vel+=(v-t.vel)*(1-exp(-dt*6));const near=hypot(t.x-cam.position.x,t.z-cam.position.z)
  if(near>(t.out?74:79)){if(!t.out){t.out=1;pack.remove(t.g);t.tagMap.dispose();t.markMap.dispose()}t.lf=t.face;shades.B.array[i*4+3]=0;i++;continue}
  if(t.out){t.out=0;pack.add(t.g)}b.visible=true;b.far(near)
  // how big he is, seen from where the hero stands: long in front and behind, narrow at the sides
  if(t.boss){const a=atan2(P.x-t.x,P.z-t.z)-t.face,c=cos(a),s=sin(a);t.big=2.7*1.15/hypot(1.15*c,2.7*s)}
  if(b.visible){const turn=wrap(t.face-t.lf)/max(dt,1e-3),boss=t.boss,slow=boss?.42:1,awake=!boss||t.awake;t.lf=t.face
   const sw=(t.sway===undefined?1:t.sway);b.sway+=((BUSY.includes(t.st)?sw:awake?.55+.22*t.vel/slow*(boss?.4:.6):.30)-b.sway)*(1-exp(-dt*7));o.gait.value.x+=dt*(1.9+(BUSY.includes(t.st)?9*sw:3.1*t.vel*(boss?.55:1)))*slow*b.beat*(awake?1:.55);o.gait.value.y+=dt*(boss?2.2:7.5)*(awake?1:.4);o.gait.value.z=boss?.8:1;o.gait.value.w=min(2.1,b.sway)
   b.bend+=(clamp(-turn*(boss?.36:.10),-.75,.75)+(t.arc||0)-b.bend)*(1-exp(-dt*(t.arc?12:6)));o.pose.value.z=b.bend
   const roarT=now-(t.roarT??-9),roaring=roarT<1.3?sin(clamp(roarT/1.3)*PI)*.62:0,spat=t.spat?(t.spat=max(0,t.spat-dt*3.2)):0;let jaw=BUSY.includes(t.st)?t.jaw:max(roaring,spat*.5,t.stuck?.34+.06*sin(now*5):0,boss?(awake?.05+.04*sin(now*1.7):.02):t.kind==='fang'?.10+.08*sin(now*2.1+t.spin):0);b.jaw+=(jaw-b.jaw)*(1-exp(-dt*(jaw<b.jaw?34:13)));o.pose.value.x=b.jaw;o.pose.value.y=max(0,t.pf)
   // the back is a spring: it follows what the blow asks for and swings a little beyond
   {const busy=BUSY.includes(t.st),roars=roaring>0?roaring/.62:0,f=b.form||(b.form=[0,0,0,0,0,0,0,0]),to=[t.fs||0,t.fw||0,(t.fa||0)+roars*.6,t.fc||0],K=boss?170:460,C=boss?17:25,n=max(1,Math.ceil(dt/.016)),h=dt/n;for(let s=0;s<n;s++)for(let i=0;i<4;i++){f[i+4]+=((to[i]-f[i])*K-f[i+4]*C)*h;f[i]+=f[i+4]*h}o.curl.value.set(clamp(f[0],-.38,.55),f[1],f[2],f[3])
    if(!busy&&!(t.hold>0)){const k=exp(-dt*6);t.tip=(t.tip||0)*k;if(!t.blown)t.roll=(t.roll||0)*k}}
   const mad=t.kind==='boss'?(t.rage>0?1:0):t.anger>0?.40+.12*sin(now*9):0;o.flash.value.y+=(mad-o.flash.value.y)*(1-exp(-dt*5));o.flash.value.w+=((boss?awake?.3:-1.1:t.lit?t.lit*1.4:0)-o.flash.value.w)*(1-exp(-dt*3))
   const l=reef.light(t.x,t.z);o.lum.value.set(l[0]*.92+.06,l[1],l[2]*l[2]*2)
   const dizzy=t.stuck?sin(now*4)*.16:0;const lift=boss?b.jaw:0;b.position.set((t.stuck?sin(now*31)*.02:0),.47*F.size+lift*.52,0);const p=t.pull||0;b.position.z=p*(t.boss?1:.9);b.rotation.set((t.tip||0)-lift*.20-(roaring>0?.16*roaring:0)+(boss?.03*sin(now*.7):.06*sin(now*1.1+t.spin))-(boss?0:clamp(t.vel*.01,0,.08)),t.turnBy||0,(t.roll||0)+dizzy+clamp(-turn*(boss?.10:.05),-.35,.35));b.scale.setScalar((t.mini?.85:1)*(.2+.8*e))}
  const y=t.y,k=e*clamp(1.25-t.air*.42);shades.A.array.set([t.x,y,t.z,F.shade*(1+t.pf*.3)],i*4);shades.B.array.set([t.face+(t.turnBy||0),H(t.x+.5,t.z)-H(t.x-.5,t.z),H(t.x,t.z+.5)-H(t.x,t.z-.5),k*.62],i*4);i++}
 shades.A.needsUpdate=shades.B.needsUpdate=true
 for(const g of ghosts)if(g.on){g.t+=dt;const u=g.t/g.life,b=g.b,q=1-exp(-g.t*(g.boss?1.1:3.4));if(u>=1){g.on=0;b.visible=false;continue}b.rotation.z=g.side*q*(g.boss?2.5:2.9);b.rotation.x=.25*q;b.position.y+=dt*(g.boss?.45:.9)*q;b.position.x+=g.vx*dt;b.position.z+=g.vz*dt;b.own.gait.value.x+=dt*2;b.own.gait.value.w*=exp(-dt*2);b.own.flash.value.x*=exp(-dt*7);b.own.flash.value.z=min(.98,1-ss(.45,1,u));if(random()<dt*(g.boss?26:7))reef.pop(b.position.x+rr(-1,1)*(g.boss?2:.3),b.position.y+rr(-.3,.6),b.position.z+rr(-1,1)*(g.boss?2:.3),0,rr(.6,1.4),0,rr(.04,.11),rr(.6,1.3))}
 if((hum-=dt)<0){hum=5.2;VOICE.deep()}}
/* ---- coming and going ---- */
let meadow=null,left=0
function came(){if(meadow)return;const gap=left?min(600,(performance.now()-left)/1000):0;meadow={...W.swap(FL,lord),share:S.share,at:performance.now()};S.share=net;pack.visible=true;for(const t of FL){if(t.respawn>0&&t.respawn<1e8){t.respawn=max(.01,t.respawn-gap);t.gone=1}t.lx=t.x;t.lz=t.z;if(!(t.respawn>0)){if(t.anger>0||t.awake){t.anger=0;t.awake=false;t.rage=0;calm(t)}t.x=t.hx;t.z=t.hz;t.st=t.boss?'sleep':'roam';W.born(t)}t.prey=0;t.net=null}hum=.4}
function gone(){if(!meadow)return;FXW.clear();for(const t of FL){calm(t);if(t.mini&&!(t.respawn>0)){t.respawn=1e9;t.g.visible=false;t.quietEnd=1}}for(const q of W.shots)if(q.on){q.on=q.m.visible=false;W.unwarn(q.w)}net.leave();const s=(performance.now()-meadow.at)/1000;W.swap(meadow.list,meadow.boss);for(const t of meadow.list)if(t.respawn>0&&t.respawn<1e8)t.respawn=max(.01,t.respawn-s);S.share=meadow.share;meadow=null;left=performance.now();pack.visible=false;for(const g of ghosts){g.on=0;g.b.visible=false}setTimeout(()=>{if(!reef.shown)bodies.drop()},1500)}
return {came,gone,net,list:FL,lord,frame(dt){if(meadow)show(dt)},warm(r,s,cam){const a=pack.visible,b=reef.root.visible;pack.visible=reef.root.visible=true;for(const t of FL)t.g.visible=true;try{r.compile(s,cam);if(r.initTexture)for(const k in bodies.pics)r.initTexture(bodies.pics[k])}catch(e){console.warn('fish',e)}pack.visible=a;reef.root.visible=b;for(const t of FL)if(t.respawn>0)t.g.visible=false},ready:bodies.ready,FOLK,begin,VOICE}}
})()
