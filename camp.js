/* The camp of friends under the great blossom tree of the village: the fire, and the party standing and sitting round it while its window (party.js) is open.
   Stone, tent and mats are part of the baked village (village/camp3d.py). Those round the fire are the players themselves, in what they wear now (mates.js), each in his own place.
   window.makeCamp(G) -> one more "somebody" for post.js: {x,z,open(),lens(),stage(),frame()…} and what the window asks for: people(list), at(i), onGlass(i) */
window.makeCamp=function(G){
const {T,s,cam,r,P,field,post,mates}=G,{sin,cos,min,max,exp,PI,atan,hypot,random,round}=Math,V=T.Vector3
const X=564.8,Z=3,YAW=PI/2,c=cos(YAW),n=sin(YAW),spot=(x,z)=>({x:X+x*c+z*n,z:Z-x*n+z*c})
// the five places, seen from the open side: x to the right, z towards the eye. The leader has the middle one; two sit before the fire
const PLACE=[{x:0,z:-1.58,turn:0},{x:-1.04,z:-1.02,turn:.20},{x:1.04,z:-1.02,turn:-.20},{x:-1.39,z:.50,turn:.52,sit:1},{x:1.39,z:.50,turn:-.52,sit:1}]
const time={value:0}
/* ---- the flames: two sheets that turn to the eye ---- */
const FIRE=(()=>{const g=new T.BufferGeometry(),pos=[],uv=[],sd=[],ix=[];[[.40,.86,.13],[.34,.70,.62],[.27,.52,.29]].forEach(([w,h,q],i)=>{pos.push(-w,0,i*.05,w,0,i*.05,w,h,i*.05,-w,h,i*.05);uv.push(0,0,1,0,1,1,0,1);sd.push(q,q,q,q);ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('seed',new T.Float32BufferAttribute(sd,1));g.setIndex(ix)
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{time},transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,
 vertexShader:'attribute float seed;varying vec3 p;void main(){p=vec3(uv.x*2.-1.,uv.y,seed);vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,e=cameraPosition-o;e.y=0.;e=normalize(e);vec3 s=vec3(e.z,0.,-e.x);gl_Position=projectionMatrix*viewMatrix*vec4(o+s*position.x+vec3(0.,position.y,0.)+e*position.z,1.);}',
 fragmentShader:`varying vec3 p;uniform float time;
float h(vec2 a){return fract(sin(dot(a,vec2(12.989,78.233)))*43758.545);}float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}float b(vec2 a){return n(a)*.55+n(a*2.1+3.7)*.30+n(a*4.3+9.1)*.15;}
void main(){float t=time*1.7+p.z*7.,y=p.y;vec2 q=vec2(p.x*1.5+p.z*5.,y*1.9-t);float s=b(q*vec2(1.2,.8)+4.)-.5;q.x+=s*1.2*y;float w=b(q*vec2(1.9,1.1));
 float edge=1.-pow(min(1.,abs(p.x+s*.55*y)/mix(1.,.34,smoothstep(.05,.95,y))),2.2),f=w*1.30+.30-y*1.18;f*=max(0.,edge);float a=smoothstep(.04,.30,f),core=smoothstep(.30,.86,f+.22*(1.-y));
 vec3 c=mix(vec3(.90,.17,.03),vec3(1.,.50,.09),smoothstep(.05,.38,f));c=mix(c,vec3(1.,.86,.46),core);a*=smoothstep(0.,.07,p.y+.02);gl_FragColor=vec4(c*a*(.90+.22*core),a*.60);}`}));m.position.set(X,.10,Z);m.frustumCulled=false;m.visible=false;m.renderOrder=4;s.add(m);return m})()
/* ---- its light in the air ---- */
const halo=(()=>{const e=document.createElement('canvas');e.width=e.height=128;const g=e.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#fff');f.addColorStop(.18,'#ffffffb0');f.addColorStop(.45,'#ffffff40');f.addColorStop(.75,'#ffffff10');f.addColorStop(1,'#fff0');g.fillStyle=f;g.fillRect(0,0,128,128);const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(e),color:0xff8a3c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,fog:false}));m.position.set(X,.62,Z);m.visible=false;m.renderOrder=3;s.add(m);return m})()
/* ---- who is round it ---- */
let list=[],mine=-1,open=false,wants=new Map();const figs=new Map(),fire={x:X,y:.75,z:Z,w:.42,far:9,face:'soft'},DIMA=new V(.30,.33,.46),DIMB=new V(.42,.46,.62),A=new V(),B=new V()
// list: [{pid, name, lv, look, on, me}], in the order of their places
function people(L){list=L.slice(0,5);mine=list.findIndex(p=>p.me);const keep=new Set();list.forEach((p,i)=>{if(p.me)return;keep.add(p.pid);wants.set(p.pid,{p,i})});for(const [pid,f] of figs)if(!keep.has(pid)){f.free();figs.delete(pid)}for(const pid of [...wants.keys()])if(!keep.has(pid))wants.delete(pid);if(open)seatMe();for(const [pid,f] of figs)place(f,wants.get(pid))}
function place(f,{p,i}){const q=PLACE[i],a=spot(q.x,q.z),was=f.slot;f.dress({name:p.name,lv:p.lv,look:p.look});f.off_=!p.on;f.slot=i;f.x=a.x;f.z=a.z;f.y=q.sit?.028:0;f.floor=f.y;f.yaw=YAW+q.turn;if(was!==i){f.soul.first=true;f.g.rotation.y=f.soul.yaw=f.yaw;f.soul.springs.reset();f.soul.stop();if(q.sit)f.soul.play('sit')}}
function seatMe(){const q=PLACE[mine<0?0:mine];G.me(q.sit?'sit':'')}
let slow=0
function figures(dt){for(const [pid,w] of wants)if(!figs.has(pid)){const f=mates.figure({pid,name:w.p.name,lv:w.p.lv,look:w.p.look,x:0,z:0,yaw:YAW});f.soul.lod=0;f.people=lightOf;figs.set(pid,f);place(f,w);break} // one in a frame
 for(const f of figs.values()){f.see[0].x=fire.x;f.see[0].y=fire.y;f.see[0].z=fire.z;f.see[0].w=.42;const e=f.see[1];e.x=cam.position.x;e.y=cam.position.y;e.z=cam.position.z;e.w=1;f.I.eye=null;f.shape(1);f.pose(dt);f.place();f.lightT=0;f.off=f.off_;f.lamp(dt);f.o.ink.visible=true;if(f.off_){f.o.tone(DIMA,DIMB)}f.soul.events.length=0}}
// the light of this place, and always enough of it from the fire to know a face
function lightOf(x,z,a,b){const w=field.people(x,z,a,b);const e=max(b.x,b.y,b.z);if(e<.86)b.multiplyScalar(.86/max(.05,e));b.x*=1.05;b.z*=.95;const f=max(a.x,a.y,a.z);if(f<.58)a.multiplyScalar(.58/max(.05,f));w.x=w.x*.5+n*.5;w.y=max(w.y,.45);w.normalize();return w}
/* ---- the lens: straight before the fire, upright; what is off the middle is moved there by shifting ---- */
const m4=new T.Matrix4(),aim=new V(),up=new V(0,1,0),v=new V()
function lens(goal){const w=innerWidth,h=innerHeight,b=G.box(),lying=w>h,D=lying?8.2:8.8,EYE=2.15,H_=b.y1-b.y0-(lying?72:78),k=min((b.x1-b.x0)/(lying?3.84:3.46),H_/2.42),col=(b.x0+b.x1)/2,row=b.y1-(EYE+.42)*k-max(0,H_-2.42*k)*.42
 const e=spot(0,D);goal.p.set(e.x,EYE,e.z);aim.set(X,EYE,Z);m4.lookAt(goal.p,aim,up);goal.q.setFromRotationMatrix(m4);goal.f=2*atan(h/k/2/D)*180/PI;goal.sx=2*col/w-1;goal.sy=1-2*row/h;goal.az=YAW;return goal}
// where something over place i is on the glass
function onGlass(i,y){const q=PLACE[i],a=spot(q.x,q.z);v.set(a.x,y===undefined?(q.sit?1.12:1.98):y,a.z).project(cam);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}}
const sign=post.sign('แคมป์ไฟ','ปาร์ตี้');let puff=0,ember=0,crack=1
function frame(dt){const V_=post.view.on&&post.view.with===me,here=field.place==='village'||P.x>300&&P.x<900||V_,far=V_?0:hypot(cam.position.x-X,cam.position.z-Z),on=here&&far<70;time.value=(time.value+dt)%3600;FIRE.visible=halo.visible=on
 if(!on){sign.show(dt,X,2,Z,99,false);return}
 const t=time.value,fl=.86+.14*sin(t*7.3)*sin(t*3.1+1)+.06*sin(t*17);halo.scale.setScalar(2.5+.25*fl);halo.material.opacity=(.20+.26*G.dusk())*fl
 const E=G.air&&G.air();if(E){if((ember-=dt)<0&&far<26){ember=.10+.20*random();const a=random()*6.28,q=.22*random();E.sparks.add(X+q*cos(a),.45+.3*random(),Z+q*sin(a),.25*(random()-.5),.7+.8*random(),.25*(random()-.5),1.2+1.1*random(),.0066,-.30,.5,-9,[1,.62,.20])}
  if((puff-=dt)<0&&far<50){puff=.5+.3*random();E.smoke.add(X+.1*(random()-.5),1.15,Z+.1*(random()-.5),.10+.08*random(),.50+.12*random(),.04,3.2,.26,-.05,.12,-9,[.56,.53,.60],2)}}
 // the wood cracks now and then
 if((crack-=dt)<0){crack=.35+1.1*random();const near=V_?.8:max(0,1-hypot(P.x-X,P.z-Z)/9);if(near>.03&&!P.down)G.crack(near)}
 if(V_&&open)figures(dt);if(!V_)sign.show(dt,X,1.55,Z,far,here)}
const me={name:'แคมป์ไฟ',title:'ปาร์ตี้',icon:'camp',pill:'ปาร์ตี้',x:X,z:Z,floor:0,tall:1.25,wide:.42,yaw:YAW,reach:3.7,near:2.7,sign,cut:true,here:true,camp:true,to:()=>{const a=spot(0,2.0);return {x:a.x,z:a.z,stop:.45}},open:()=>G.open(),frame,lens,onGlass,spot,PLACE,people,
 stage(){const q=PLACE[mine<0?0:mine],a=spot(q.x,q.z);return {x:a.x,y:q.sit?.028:0,z:a.z,yaw:YAW+q.turn}},
 light(outfit){const a=me.stage();outfit.lit.value.copy(lightOf(a.x,a.z,A,B));outfit.tone(A,B)},
 window(on){open=on;if(on)seatMe();else{G.me('');wants.clear();for(const f of figs.values())f.free();figs.clear();list=[]}},
 get people_(){return figs}}
return me}
