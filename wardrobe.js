/* ROMU: the room where a hero is made. It opens when a new ID has been signed up, in the place of the plain question for a name: two people stand on a dais,
   the swordsman and the archer; whoever stands in front, in the colours and with the things chosen here and under the name written here, is the one who goes
   into the world. Later the same room opens from the page with the servers. The bodies, the light and the way they move are the game's own (vanguard.js,
   alive.js); her body and the things to wear come from wardrobe.data.js.
   Nothing in the other files is changed: this one is loaded just before game.js, looks on while the game is built, and stands in front of the form of the
   front door (gate.js), which still does all the asking and keeping. If anything goes wrong here that form is simply there, as it always was.
   What was chosen is kept on this device for every ID of its own, under romu.dress.v2. */
(()=>{
const W=window,T=W.THREE;if(!T||!W.WARDROBE||typeof W.makeVanguard!=='function'||typeof W.makeAlive!=='function')return
const V=T.Vector3,Q=T.Quaternion,PI=Math.PI,{sin,cos,min,max,abs,exp,hypot,atan2,round,random}=Math,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=t=>(t=clamp(t),t*t*(3-2*t)),wrap=a=>atan2(sin(a),cos(a))
/* ---- what the game builds on its way is picked up as it passes; nothing of it is changed ---- */
const got={r:null,AL:null,RIG:null,van:null,nodes:null,ids:null,light:null,drop:0,hero:null,bones:null,blade:null,show:null}
function passing(name,after,before){const own=W[name];if(typeof own!=='function')return null;W[name]=function(...a){if(before)try{before(a)}catch(e){oops(e)}const r=own.apply(this,a);try{after(r,a)}catch(e){oops(e)}return r};Object.assign(W[name],own);return own}
const oops=e=>{try{console.warn('wardrobe:',e)}catch{}}
const VAN=W.makeVanguard
passing('makeVanguard',(r,[o])=>{if(got.van)return;const d=o.data;got.van={shared:d.shared,bones:d.bones,axes:d.axes,helpers:d.helpers,body:d.body,all:d.all,n:d.n};got.hero=r;got.shape=[r.model.geometry,r.ink.geometry];got.bones=o.bones;got.heroIds=o.ids;got.light=o.light;got.drop=o.drop},
 ([o])=>{if(got.van)return;got.nodes=o.bones.map(b=>b?{p:b.position.clone(),q:b.quaternion.clone(),kids:b.children.filter(c=>c.isBone).map(c=>o.bones.indexOf(c)).filter(i=>i>=0)}:null);got.ids=o.ids.slice()})
passing('makeAlive',(r,[a])=>{if(!got.AL){got.AL=r;got.RIG=a.R;got.grip=a.grip}})
// the player of the moves learns her shots beside the blows of the sword. Whoever asks it for a blow of the hero gets her shot instead, while she is the hero
passing('makeCombo',r=>{if(got.combo)return;got.combo={...r};for(const k of ['begin','yaw','rise','go','pose']){const own=r[k];r[k]=function(n,...a){const w=field_,s=w&&w.like[n];if(!s)return own.call(this,n,...a);const v=own.call(this,s,...a);if(k==='pose')w.pose(s,...a);else if(k==='begin')w.begin(n,s);return v}}},()=>{if(typeof COMBO==='object')Object.assign(COMBO,SHOTS)})
passing('makeEdges',(r,[o])=>{if(!got.S)Object.assign(got,{S:o.S,P:o.P,H:o.H,hit:o.hit,scene:o.s,cam:o.cam,edge:r,power:o.power,field:o.field,safe:o.safe})})
// the others have the blows as they were: what the hero's bow changes in them is his own affair. How others look and shoot: see 96
let farMan=null
passing('makeMates',r=>{got.mates=got.mates||r;return others(r)},([o])=>{if(got.acts||!o)return;farMan=W.MATEFORM;got.acts=o.acts;got.SFX=o.SFX;o.acts=got.acts0={...o.acts};if(got.combo&&o.combo){const c=o.combo;o.combo=new Proxy(c,{get:(t,k)=>k in got.combo&&typeof got.combo[k]==='function'?got.combo[k]:t[k]})}})
let field_=null // the archery out in the world, while the archer is the hero
passing('makeBlade',r=>{if(!got.blade)got.blade=r})
// how the red flask gives his health back, and how a friend helps him up: the healer's light does the same
passing('makePotions',()=>{},([o])=>{if(!got.flask&&o&&typeof o.heal==='function')got.flask=o})
passing('makeParty',()=>{},([o])=>{if(!got.help&&o&&typeof o.revive==='function')got.help=o})
passing('fitSanta',r=>{if(!got.santa)got.santa=r})
// does the hero hunt by himself just now?
passing('makeHud',(r,[o])=>{if(!got.auto&&o&&typeof o.auto==='function')got.auto=()=>o.auto()})
passing('makeShow',(r,[o])=>{if(!got.show)got.show=o})
if(W.realmThrift&&W.realmThrift.watch){const own=W.realmThrift.watch;W.realmThrift.watch=function(r){got.r=r;return own.apply(this,arguments)}}
/* ---- the file of shapes ---- */
let SHAPE=null
// what is read back: 16 bit numbers in two halves, 8 bit ones, triangles counted back from the newest point
function reader(z,size){const b=W.unpackDeflate(Uint8Array.from(atob(z),c=>c.charCodeAt(0)),size);let at=0
 return {p16(n,a,k,j){const lo=at,hi=at+n;at+=n*2;let v=0;for(let i=0;i<n;i++){const z=b[lo+i]|b[hi+i]<<8;v=v+((z>>>1)^-(z&1))&65535;a[i*k+j]=v}},p8(n,a,k,j){let v=0;for(let i=0;i<n;i++){const z=b[at++];v=v+((z>>>1)^-(z&1))&255;a[i*k+j]=v}},tris(m){const o=new Uint16Array(m),lo=at,hi=at+m;at+=m*2;let top=0;for(let i=0;i<m;i++){const d=b[lo+i]|b[hi+i]<<8;o[i]=top-d;if(!d)top++}return o},bytes(n){const o=b.subarray(at,at+n);at+=n;return o}}}
const spread=(q,n,lo,rg)=>{const o=new Float32Array(n*3);for(let i=0;i<n*3;i++)o[i]=lo[i%3]+q[i]/65535*rg[i%3];return o}
// his head has a packet of its own, so that nobody has to open hers to see him
let MAN=null,manRaw=W.WARDROBE&&W.WARDROBE.man||null
function man_(){if(MAN)return MAN;const D=manRaw;if(!D)throw Error('no head for him');manRaw=null;const {p16,p8,tris}=reader(D.z,D.size),n=D.n,qp=new Uint16Array(n*3),N=new Int8Array(n*4),k=new Uint8Array(n*3),K=new Uint16Array(n*4);for(let j=0;j<3;j++)p16(n,qp,3,j);{const u=new Uint8Array(N.buffer);for(let j=0;j<3;j++)p8(n,u,4,j)}for(let j=0;j<3;j++)p8(n,k,3,j);for(let i=0;i<n;i++)for(let j=0;j<3;j++)K[i*4+1+j]=k[i*3+j]*257
 let at=0;return MAN={n,P:spread(qp,n,D.lo,D.rg),N,K,T:tris(D.tri*3),cut:D.cut.map(d=>at+=d),skin:[...D.skin,255]}}
function open_(){if(SHAPE)return SHAPE;const D=W.WARDROBE;W.WARDROBE=null;if(!D)throw Error('no shapes')
 const {p16,p8,tris}=reader(D.z,D.size),attr=(a,k,z)=>new T.BufferAttribute(a,k,z);D.z=null
 const n=D.n,qp=new Uint16Array(n*3),uv=new Uint16Array(n*2),nr=new Uint8Array(n*4),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),ti=new Uint8Array(n*4),lk=new Uint16Array(n*4)
 for(let j=0;j<3;j++)p16(n,qp,3,j);for(let j=0;j<2;j++)p16(n,uv,2,j);for(let j=0;j<3;j++)p8(n,nr,4,j);for(let j=0;j<4;j++)p8(n,si,4,j);for(let j=0;j<4;j++)p8(n,sw,4,j);for(let j=0;j<4;j++)p8(n,ti,4,j);for(let j=0;j<4;j++)p16(n,lk,4,j)
 const ix=tris(D.tri*3),lx=new Uint16Array(D.lite.tri*3);p16(lx.length,lx,1,0);const items={}
 for(const k in D.items){const o=D.items[k],m=o.n,q=new Uint16Array(m*3),r=new Uint8Array(m*4),c=new Uint8Array(m*4);for(let j=0;j<3;j++)p16(m,q,3,j);for(let j=0;j<3;j++)p8(m,r,4,j);for(let j=0;j<4;j++)p8(m,c,4,j);const g=new T.BufferGeometry();g.setAttribute('position',attr(spread(q,m,o.lo,o.rg),3));g.setAttribute('normal',attr(new Int8Array(r.buffer),4,true));g.setAttribute('paint',attr(c,4,true));g.setIndex(attr(tris(o.tri*3),1));items[k]={g,bone:o.bone,wing:o.wing,glow:o.glow}}
 // the bones of a skeleton are counted in its own order: his, then the ones that are only hers
 const order=[...got.ids,...got.van.bones.map(b=>b[0]).filter(i=>!got.ids.includes(i)),...D.extra.map(e=>e[0])],place=[];order.forEach((b,i)=>place[b]=i);for(let i=0;i<si.length;i++)si[i]=place[si[i]]||0
 // A dedicated bow socket. Only remap vertices in the three bow groups, never her fingers.
 for(const k of ['bow1','bow2','bow3']){
  const [a,b]=D.group[k]
  for(let i=a*3;i<b*3;i++)for(let j=ix[i]*4,h=j+4;j<h;j++)if(si[j]===place[2])si[j]=order.length
 }
 const A={position:attr(spread(qp,n,D.lo,D.rg),3),normal:attr(new Int8Array(nr.buffer),4,true),uv:attr(uv,2,true),skinIndex:attr(si,4),skinWeight:attr(sw,4,true),tint:attr(ti,4,true),lock:attr(lk,4,true)},index=attr(ix,1),far={index:attr(lx,1),...D.lite}
 return SHAPE={A,index,far,order,items,group:D.group,nb:D.nb,tri:D.tri,extra:D.extra,bow:D.bow}}
// two bodies more for whoever stands farther off: far fewer triangles on the same points. a from five metres on, b from sixteen; head: the same for his new head
let FARS_=null
function fars(){if(FARS_)return FARS_;const D=W.WARDROBE_FAR;W.WARDROBE_FAR=null;if(!D)throw Error('no lighter bodies');const b=W.unpackDeflate(Uint8Array.from(atob(D.z),c=>c.charCodeAt(0)),D.size);let at=0
 const read=m=>{const o=new Uint16Array(m*3),v=(j,i)=>b[at+j*2*m+i]|b[at+(j*2+1)*m+i]<<8;let a=0;for(let i=0;i<m;i++){a+=v(0,i);o[i*3]=a;o[i*3+1]=a+v(1,i);o[i*3+2]=a+v(2,i)}at+=m*6;return o}
 const her=q=>{const o=new Uint16Array(q.tri*3);let n=0;for(const m of q.list){o.set(read(m),n);n+=m*3}return {index:new T.BufferAttribute(o,1),group:q.group,nb:q.nb,tri:q.tri}};return FARS_={a:her(D.a),b:her(D.b),head:{a:read(D.head.a),b:read(D.head.b)}}}
// her body with the pieces she has on: the same points, only other stretches of the list of triangles
function body(parts,G,far){const S=open_(),K=far?far===true?S.far:far:S,g=G||new T.BufferGeometry();if(!G){for(const k in S.A)g.setAttribute(k,S.A[k]);g.setIndex(K.index)}g.clearGroups();const L=[[0,Math.min(...Object.values(K.group).map(v=>v[0]))]];for(const [k,[a,b]] of Object.entries(K.group).sort((x,y)=>x[1][0]-y[1][0]))if(parts[k]){const e=L[L.length-1];if(e[1]===a)e[1]=b;else L.push([a,b])}for(const [a,b] of L)g.addGroup(a*3,(b-a)*3,0);g.addGroup(K.nb*3,(K.tri-K.nb)*3,1);return g}
/* ---- hair and cloth that swing: one weight at the end of every bone ---- */
class Swing{constructor(){this.L=[];this.t=0;this.new=true}
 add(b,tip,o={}){this.L.push({b,ax:tip.clone().normalize(),len:tip.length(),rest:b.quaternion.clone(),p:new V(),q:new V(),stiff:9,drag:.10,wind:.5,fall:0,ph:this.L.length*1.7,...o})}
 step(dt,balls){this.t+=dt;const h=1/60;let n=this.new?1:Math.min(4,Math.max(1,Math.round(dt/h)));for(;n--;)for(const s of this.L){const b=s.b,par=b.parent;b.updateWorldMatrix(false,false);b.getWorldPosition(v0);par.getWorldQuaternion(q0).multiply(s.rest);v1.copy(s.ax).applyQuaternion(q0);const k=par.getWorldScale(v3).x*s.len
   if(this.new){s.p.copy(v0).addScaledVector(v1,k);s.q.copy(s.p)}
   v2.copy(s.p).sub(s.q).multiplyScalar(1-s.drag);const a=this.t*1.7+s.ph,w=s.wind*(.55+.45*Math.sin(this.t*.53+1))*.0011;v2.x+=Math.sin(a)*w*1.2+w*.5;v2.y-=s.fall*h*h;v2.z+=Math.cos(a*.77)*w;s.q.copy(s.p);s.p.add(v2)
   // back towards where the hair was drawn
   v2.copy(v0).addScaledVector(v1,k).sub(s.p);s.p.addScaledVector(v2,1-Math.exp(-s.stiff*h))
   if(balls)for(const o of balls){v2.copy(s.p).sub(o.at);const d=v2.length();if(d<o.r&&d>1e-5)s.p.addScaledVector(v2,(o.r-d)/d)}
   v2.copy(s.p).sub(v0).setLength(k);s.p.copy(v0).add(v2);v2.normalize();if(s.most){const c=v2.dot(v1);if(c<s.most){v2.addScaledVector(v1,-c);const l=v2.length()||1;v2.multiplyScalar(Math.sqrt(1-s.most*s.most)/l).addScaledVector(v1,s.most);s.p.copy(v0).addScaledVector(v2,k)}}else if(v2.dot(v1)<-.2)v2.addScaledVector(v1,1.2).normalize();q1.setFromUnitVectors(v1,v2).multiply(q0);par.getWorldQuaternion(q2).invert();b.quaternion.copy(q2.multiply(q1));b.updateMatrixWorld(true)}
  this.new=false}}
const v0=new V(),v1=new V(),v2=new V(),v3=new V(),q0=new Q(),q1=new Q(),q2=new Q()
/* ---- her own bones, and how they swing ---- */
function hang(bones,old,S){const inv=old.boneInverses.map(m=>m.clone()),list=old.bones.slice(),made=[],M=new T.Matrix4(),one=new V();if(list.length+S.extra.length!==S.order.length)throw Error('another skeleton');for(const [id,p,c] of S.extra){const b=new T.Bone(),host=bones[p],i=list.indexOf(host);b.name='b'+id;
  // no turn of its own at rest: the same way as the model
  M.copy(inv[i]).multiply(new T.Matrix4().makeTranslation(...c)).decompose(b.position,b.quaternion,one);host.add(b);bones[id]=b;list.push(b);inv.push(new T.Matrix4().makeTranslation(-c[0],-c[1],-c[2]));made.push(b)}
 const at=id=>new V(...S.extra.find(e=>e[0]===id)[2]),sw=new Swing(),put=(id,tip,o)=>sw.add(bones[id],tip.sub(at(id)),o)
 put(88,at(89),{stiff:16,drag:.09,wind:.35});put(89,at(90),{stiff:9,drag:.07,wind:.6});put(90,at(91),{stiff:6.5,drag:.06,wind:.9});put(91,new V(-.250,1.170,-.105),{stiff:5.5,drag:.06,wind:1.3})
 for(const [a,b,s] of [[92,93,1],[94,95,-1]]){put(a,at(b),{stiff:20,drag:.11,wind:.25});put(b,new V(s*.085,1.400,.080),{stiff:12,drag:.10,wind:.55})}
 const socket=new T.Bone();socket.name='ArcherBow';bones[2].add(socket);socket.add(bones[97]);list.push(socket);inv.push(inv[list.indexOf(bones[2])].clone());made.push(socket)
 put(96,new V(-.030,1.722,.036),{stiff:26,drag:.05,wind:1.1});return {swing:sw,made,skeleton:new T.Skeleton(list,inv)}}
/* ---- cloth, hair and eyes that can be dyed ----
   The hero's own shader stays as it is. What is added: a second "look" with the same light, whose colours come from the dyes, and for her the places
   that are painted by the point (tint) and the way a lock of hair runs (lock). */
const PAINT=`
uniform vec3 dHairA,dHairB,dHairC,dCloth,dTrim,dLeather,dStock;uniform vec4 dOn;uniform float dGlow;
#if defined(GIRL)||defined(BAKED)
varying vec4 vT,vK;
#endif
vec3 lookD(vec3 c,float bare){
 float L=dot(c,vec3(.30,.59,.11)),rb=c.r-c.b;
 #ifdef GIRL
 float hair=step(.5,vK.x)*(1.-bare);
 // the corset: what was his shirt is black between the ribs and the belt, the edges of his vest are two white bands
 {float y=smoothstep(1.046,1.050,vR.y)*smoothstep(1.150,1.144,vR.y+.10*abs(vR.x)*0.)*step(vT.a,.5)*step(abs(vR.x),.125);
  float strap=smoothstep(.024,.018,abs((vR.x-.052)*.62+(vR.y-1.118)*.78))*step(-.04,vR.x)*step(.0,vR.z);
  float w=smoothstep(.50,.66,L)*(1.-smoothstep(.05,.09,rb)),t=smoothstep(.030,.055,rb)*smoothstep(.62,.50,L)*(1.-strap);
  c=mix(c,vec3(.135,.120,.180)*(.55+.55*L),y*w);c=mix(c,vec3(.86,.84,.86),y*t);L=dot(c,vec3(.30,.59,.11));rb=c.r-c.b;}
 #else
 float hair=smoothstep(.05,.11,-rb)*smoothstep(.28,.42,L)*step(1.36,vR.y);hair=max(hair,smoothstep(1.478,1.496,vR.y)*smoothstep(.20,.36,L)*(1.-smoothstep(.02,.05,rb))*(1.-bare));
 #endif
 float side=gl_FrontFacing?1.:-1.;vec3 V=normalize(vC-vW),n0=normalize(vN)*side,n=n0;float hollow=0.;
 #ifdef RELIEF
 {vec3 R=texture2D(relief,vUv).rgb;n=bend(n0,(R.xy-.50196)*2.*side*(1.-.55*hair));hollow=(1.-R.z)*(1.-.45*hair);}
 #endif
 float skin=max(bare,smoothstep(.035,.075,rb)*smoothstep(.62,.74,L))*(1.-hair),dark=(1.-smoothstep(.16,.36,L))*(1.-hair)*(1.-bare); // what is dark on a face is an eye, not cloth
 float navy=dark*smoothstep(.035,-.005,rb),tan_=(1.-skin)*(1.-hair)*smoothstep(.025,.060,rb)*smoothstep(.17,.26,L)*smoothstep(.74,.62,L),metal=(1.-skin)*(1.-hair)*(1.-tan_)*smoothstep(.36,.46,L)*smoothstep(.86,.76,L)*smoothstep(.075,.045,abs(rb));
 float face=skin*smoothstep(1.405,1.425,vR.y)*smoothstep(-.02,.03,vR.z);
 #ifdef GIRL
 face*=step(.01,bare);
 #endif
 #ifdef GIRL
 c*=mix(vec3(1.),vec3(1.02,1.022,1.10),skin*(1.-bare)*step(vT.a,.5));
 #else
 c*=mix(vec3(1.),vec3(1.012,1.016,1.085),skin);
 #endif
 // dyes: what is woven, what is sewn round it, what is leather
 float gold=0.,stock=0.;
 #ifdef GIRL
 stock=navy*step(.5,vT.a)*step(abs(vT.b-.190),.0035)*step(vR.y,.672);gold=smoothstep(.5,.9,vT.a)*step(abs(vT.r-.86),.004)*step(abs(vT.b-.77),.004);
 #endif
 gold=max(gold,tan_*smoothstep(1.10,1.13,vR.y)*smoothstep(.34,.40,L));
 float pale_=smoothstep(.16,.62,dot(dCloth,vec3(.30,.59,.11)))*dOn.y*(1.-stock);
 {float k=clamp(L/.135,.35,2.2);k=mix(k,clamp(k,.84,1.10),pale_);c=mix(c,dCloth*k,navy*(1.-stock)*dOn.y);c=mix(c,dStock*k,stock*dOn.y);c=mix(c,dTrim*clamp(L/mix(.42,.82,step(.6,L)),.4,1.2),gold*dOn.z);c=mix(c,dLeather*clamp(L/.33,.35,1.9),tan_*(1.-gold)*dOn.w);}
 vec3 egg=normalize(vec3(vR.x*.62,(vR.y-1.53)*.42,max(vR.z,.03)*1.));
 float d=mix(dot(n,lit),dot(egg,normalize(vL)),face);
 float ring=0.,strand=.5;
 #ifdef RELIEF
 if(hair>.01){
  #ifdef GIRL
  // along: 0 at the root, 1 at the tip. across: how far round the head or the tail the lock lies
  float al=vK.z,x=vK.y*6.2832,w=min(fwidth(vK.y)*6.2832,1.);x+=.10*sin(al*5.+vK.y*31.);float A1=comb(x*9.,w*9.),A2=comb(x*24.+7.,w*24.),A3=comb(x*62.+3.,w*62.);strand=A1*.42+A2*.36+A3*.22;
  float tip=smoothstep(.10,.95,al);vec3 own=mix(dHairA,dHairB,clamp(tip*.85+.12*(1.-tip)*(1.-vK.w),0.,1.));own*=.86+.28*strand;own=mix(own,dHairC,.30);
  {float u=vK.y*27.+.22*sin(al*7.+vK.y*50.),id=floor(u),r1=fract(sin(id*91.7)*4373.5),aw=max(fwidth(u),.02),ln=abs(fract(u)-.5),run=smoothstep(.02,.10,al)*(1.-smoothstep(.20+.22*r1,.34+.24*r1,al))+smoothstep(.62+.16*r1,.80+.1*r1,al)*(1.-smoothstep(.93,.99,al)),lw=.050*run;own=mix(own,own*vec3(.60,.56,.70),(1.-smoothstep(lw-aw*.5,lw+aw,ln))*step(.05,run)*(1.-smoothstep(.10,.30,aw))*.85);}
  c=own;
  vec3 e=normalize(vE);vec3 q=vR-vec3(0.,1.548,-.012);float far_=step(.75,vK.w);
  float yk=normalize(q).y+.05*(n.y-n0.y)-.27*e.y-(A1-.5)*.13-(A2-.5)*.075,m1=abs(yk-.46),m2=abs(al-.30-.10*e.y-(A1-.5)*.09-(A2-.5)*.05),m3=abs(al-.66-.10*e.y-(A2-.5)*.09);
  ring=smoothstep(.12,.50,dot(n0,V))*mix(smoothstep(.072,.026,m1)*(.45+.55*A3)+.26*smoothstep(.045,.012,abs(yk-.27))*A2,smoothstep(.050,.016,m2)*(.30+.40*A3)+.14*smoothstep(.040,.012,m3)*A2,far_);
  #else
  vec3 q=vR-vec3(0.,1.548,-.012);float an=atan(q.x,q.z),far=length(q*vec3(1.,.92,1.)),x=an*(1.+.10*sin(q.y*19.+an*2.))+q.y*.55,w=min(fwidth(an),1.),A1=comb(x*11.,w*11.),A2=comb(x*29.+7.,w*29.),A3=comb(x*74.+3.,w*74.);strand=A1*.42+A2*.36+A3*.22;
  float tip=smoothstep(.105,.190,far)*.75+.35*smoothstep(.02,-.13,q.y);vec3 own=mix(dHairA,dHairB,clamp(tip,0.,1.));
  own*=.85+.31*strand;own=mix(own,dHairC*clamp(L/.64,.55,1.25),.42);c=mix(c,own,hair);
  vec3 e=normalize(vE),k=normalize(q);float y=k.y+.05*(n.y-n0.y)-.27*e.y-(A1-.5)*.13-(A2-.5)*.075,m=abs(y-.44);ring=hair*smoothstep(.12,.50,dot(n0,V))*(smoothstep(.072,.026,m)*(.45+.55*A3)+.26*smoothstep(.045,.012,abs(y-.27))*A2);
  #endif
 }
 #endif
 L=dot(c,vec3(.30,.59,.11));
 float seen=sunOn(vW+n0*.007,.0016);

 #ifdef BAKED
 float thrown=bare*smoothstep(.30,.70,vK.y)*step(vK.x,.5);
 #endif
 float t=mix(d*.5+.5,d*.5+.60,face)-hollow*.20+hair*(strand-.5)*.055,a=smoothstep(.50,.565,t);a=min(a,mix(smoothstep(.30,.72,seen),1.,max(face,hair*.6)));
 float a0=a;
 #ifdef BAKED
 a=min(a,1.-thrown);a0=mix(a,a0,.72*(1.-vK.w));
 #endif
 float deep=smoothstep(.20,.34,t),nv=max(0.,dot(n,V));
 vec3 sh=c*mix(vec3(.50,.47,.66),vec3(.735,.72,.90),smoothstep(.18,.80,L));sh=mix(sh,c*vec3(.968,.868,.812),skin);sh=mix(sh,c*mix(vec3(.60,.56,.74),vec3(.655,.625,.820),smoothstep(.2,.6,L)),hair);sh=mix(sh,c*mix(vec3(.52,.49,.72),vec3(.72,.70,.87),pale_)+vec3(.002,.002,.010),navy);sh=mix(sh,c*vec3(.60,.52,.58),tan_);
 sh=mix(sh,c*vec3(.92,.91,.97),bare*(1.-smoothstep(.02,.07,rb)));
 vec3 hi=c*mix(vec3(1.10,1.07,1.03),vec3(1.0,.985,.975),smoothstep(.45,.85,L))*mix(mix(vec3(.90,.905,.955),vec3(.99,.95,.94),skin),vec3(1.),smoothstep(.565,.73,t))+dark*(1.-pale_)*vec3(.030,.034,.066)*(.4+.9*smoothstep(.05,.95,d));hi=mix(hi,c*vec3(1.10,1.095,1.13),hair);{float pale=smoothstep(.68,.82,L)*(1.-hair);hi*=1.+pale*mix(.15,.045,skin);sh*=1.+pale*(1.-skin)*.06;}
 hi+=navy*vec3(.004,.005,.012)*smoothstep(.2,.95,d);hi=mix(hi,c*mix(vec3(1.10,1.04,.95),mix(vec3(1.30,1.14,.84),vec3(1.22,1.14,1.02),dOn.z),smoothstep(1.00,1.08,vR.y)),tan_*.9);
 vec3 o=mix(sh*mix(.80,1.,max(deep,skin)),hi,a);
 
 #ifdef BAKED
 o=mix(o,o*vec3(.93,.80,.80),thrown*vK.w*skin); // deeper under the chin
 #endif
 o=mix(o,c*vec3(1.03,.80,.735),skin*(1.-bare*(1.-smoothstep(.02,.07,rb)))*4.*a*(1.-a)*.30);
 o*=1.-hollow*hollow*mix(vec3(.42,.42,.30),vec3(.16,.28,.24),skin);
 {vec3 hv=normalize(lit+V);float nh=max(0.,dot(n,hv)),fold=dot(n-n0,lit);float sheen=smoothstep(.50,.98,1.-nv);o*=1.-navy*mix(.42,.20,pale_)*clamp(-fold*2.4,0.,1.);o+=navy*(1.-.72*pale_)*(mix(vec3(.110,.122,.185),c*.75+.04,dOn.y)*sheen*sheen*(.30+.70*a)+vec3(.23,.24,.32)*max(0.,fold-.05)*a+(1.-a*.6)*(vec3(.016,.019,.036)*smoothstep(-.3,.9,n.y)+vec3(.165,.175,.250)*max(0.,dot(n-n0,normalize(V*.8+vec3(0.,1.,0.)))-.03)));
  // stockings: thinner where the leg is round
  o+=stock*vec3(.060,.050,.065)*smoothstep(.35,.95,nv);
  o+=tan_*(vec3(.34,.27,.17)*pow(nh,18.)*(.15+.85*a)+vec3(.060,.045,.024)*pow(1.-nv,2.));
  vec3 rf=reflect(-V,n);float s1=.5+.5*dot(rf,normalize(lit+vec3(0.,.35,0.)));vec3 me=c*mix(vec3(.56,.58,.70),vec3(1.18,1.17,1.15),smoothstep(.42,.66,s1))+vec3(.55,.55,.52)*smoothstep(.90,.965,s1)*(.35+.65*a);o=mix(o,me*mix(.80,1.,a),metal*.80);}
 o+=ring*(.50+.50*a)*(c*.16+vec3(.200,.200,.210)*mix(.55,1.,smoothstep(.10,.55,L)));
 float fr=1.-max(0.,dot(n0,V)),up=.5+.5*dot(n0,normalize(lit+vec3(0.,.6,0.)));float sunny=smoothstep(.42,.80,up);o+=(c*.62+.06+navy*(1.-pale_)*vec3(.170,.200,.290)+tan_*vec3(.10,.07,.03))*smoothstep(.50,.66,fr)*sunny*(.26+.50*a)*(1.-face*.85)*(1.-hair*.45)
 ;
 o*=mix(tA,tB,a0);
 vec3 rl=vec3(0.);if(rk>.001){float f=fr*fr*(.35+.65*fr);rl=(ra*smoothstep(-.15,.75,dot(n0,rda))+rb_*smoothstep(-.15,.75,dot(n0,rdb)))*f*rk;}
 o+=vec3(1.,.76,.34)*grace*(.10+.42*smoothstep(-.2,1.,n0.y));o+=rl*(1.-.55*vS.w);return mix(o,vec3(1.,.42,.40),hurt);}
`
function dyes(T){const c=(r,g,b)=>({value:new T.Vector3(r,g,b)});return {dHairA:c(.560,.548,.690),dHairB:c(.750,.752,.868),dHairC:c(.672,.664,.800),dCloth:c(.135,.118,.185),dTrim:c(.80,.70,.52),dLeather:c(.38,.32,.28),dStock:c(.150,.130,.190),dOn:{value:new T.Vector4(0,0,0,0)},dHairOn:{value:0},dGlow:{value:0},dEye:c(.35,.45,1),dEyeOn:{value:0}}}
// put the dyes into a material the hero's builder has made. If his shader is written another way one day, it stays as it is
function dye(m,key,U,girl,face){const own=m.onBeforeCompile;m.base_=m.base_||own;const marks=girl||face
 m.defines=Object.assign({},m.defines,girl?{GIRL:1}:{},face?{BAKED:1}:{},face&&!girl?{MAN:1}:{})
 m.onBeforeCompile=sh=>{own(sh);let f=sh.fragmentShader;const at='vec3 look(vec3 c,float bare){',call='diffuseColor.rgb=look(diffuseColor.rgb,';if(!f.includes(at)||!f.includes(call))return
  Object.assign(sh.uniforms,U);const put=(a,b)=>{f=f.replace(a,()=>b)}
  put(at,PAINT+at);put(call,'diffuseColor.rgb=lookD(diffuseColor.rgb,')
  if(face){put('vec3 livingFace(',VISAGE+'vec3 livingFace(');put('uniform vec3 dHairA,dHairB,','uniform vec3 dHairB,');put('livingFace(diffuseColor.rgb,rest)','visage(diffuseColor.rgb,rest,vE,vK.z)')}
  if(marks){sh.vertexShader='attribute vec4 tint,lock;varying vec4 vT,vK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vT=tint;vK=lock;')
   put('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vT.rgb,vT.a);')}
  sh.fragmentShader=f}
 m.customProgramCacheKey=()=>key;m.needsUpdate=true;return m}
function inked(m,key){const own=m.onBeforeCompile;m.base_=m.base_||own;m.onBeforeCompile=sh=>{own(sh);sh.vertexShader='attribute vec4 tint;varying vec4 vT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vT=tint;');sh.fragmentShader='varying vec4 vT;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vT.rgb,vT.a);')};m.customProgramCacheKey=()=>key;m.needsUpdate=true}
/* ---- their faces, drawn by the graphics chip at whatever size they are seen: millimetres on the flat front of the face, x to the left hand, y up.
   One drawing for both; his has lower lids, stronger brows and no rose on the cheeks.
   What moves it (lids, gaze, brows, mouth, blush, tears) comes from the game's own hand, alive.js, in fxA ---- */
const VISAGE=`
uniform vec3 dHairA,dEye;
#ifdef HEALS
uniform vec3 dHairC;
#endif
#ifdef MAN
#define EX 40.
#define EY 1517.
#define ES .98
#define MY 1462.8
#define TOP(q) (((((1.152*q-6.912)*q+3.279)*q-3.129)*q-.572)*q+12.656)
#define BOT(q) ((((((2.689*q-.582)*q+.974)*q-.934)*q+7.671)*q+.004)*q-12.524)
#define LASH(q) (((((2.754*q-6.438)*q+2.521)*q-5.054)*q+.931)*q+16.780)
#define WING vec4(27.5,5.2,.95,26.8)
#define ROUND vec2(12.3,14.3)
#define ROSE vec2(.25,.10)
#elif defined(HEALS)
#define EX 38.4
#define EY 1518.
#define ES 1.03
#define MY 1466.6
#define TOP(q) (((((2.10*q-5.934)*q+2.899)*q-4.866)*q-.94)*q+14.196)
#define BOT(q) ((((((6.7*q-3.021)*q-3.282)*q+1.168)*q+10.263)*q-.345)*q-14.115)
#define LASH(q) (((((1.856*q-4.69)*q+4.792)*q-8.566)*q+.765)*q+19.187)
#define WING vec4(31.0,6.6,.96,30.2)
#define ROUND vec2(13.9,15.7)
#define ROSE vec2(.45,.52)
#else
#define EX 38.2
#define EY 1518.
#define ES 1.06
#define MY 1466.8
#define TOP(q) (((((2.46*q-6.534)*q+3.499)*q-5.266)*q-.94)*q+14.396)
#define BOT(q) ((((((7.3*q-3.421)*q-3.682)*q+1.368)*q+10.763)*q-.545)*q-14.315)
#define LASH(q) (((((1.956*q-4.99)*q+5.292)*q-9.166)*q+.965)*q+19.987)
#define WING vec4(31.5,7.7,1.03,30.6)
#define ROUND vec2(14.0,16.0)
#define ROSE vec2(.55,.40)
#endif
float rise(float a,float b,float x,float h){float s=(x-a)/(b-a);return h*s*s*step(0.,s)*step(s,1.);}
vec3 vEye(vec3 col,vec2 p,float side,vec4 E,vec4 G,vec4 X,vec2 par,float turn,float px){
 vec2 e=vec2(p.x*side-EX,p.y-EY)/ES;e.x*=1.+turn*.40*smoothstep(2.,16.,e.x);if(e.x<-22.||e.x>34.||abs(e.y)>30.)return col;px/=ES;
 float x=e.x,t=x/20.,xi=clamp(t,-.925,1.15),o=E.x,arc=max(0.,1.-.8*t*t);
 // the open eye: the edge of the upper lid, of the lower one, and the top of the lashes
 float top=TOP(xi),bot=BOT(xi);
 float tl=clamp(t,-.925,1.575),lash=LASH(tl);
 float thick=lash-top;
 #ifndef MAN
 thick+=(rise(10.6,14.4,x,2.3)+rise(20.4,25.2,x,2.6))*(1.-.4*E.y);
 #endif
 // the shut eye, calm or laughing
 float shut=mix(-4.0-4.6*arc+.9*t,-6.4+10.8*arc-.6*t,E.y),taper=smoothstep(-.98,-.45,t)*(1.-smoothstep(1.02,1.5,t));
 float up=mix(shut,top+E.w*2.4*arc,o),lo=mix(shut-.1,min(top,bot-E.w*1.5*arc+E.z*5.6*arc),smoothstep(0.,.34,o));lo=min(lo,up);
 float T=up+mix(mix(.55,2.9,taper),thick,smoothstep(.0,1.,o)),wing=mix(shut+max(0.,x-23.)*.10,WING.y+(x-WING.x)*WING.z,smoothstep(.05,.9,o));
 float in_=smoothstep(-px,px,up-e.y)*smoothstep(-px,px,e.y-lo)*smoothstep(-18.6,-15.2,x)*(1.-smoothstep(23.-px,23.+px,x))*smoothstep(0.,.04,o);
 // the white, cool under the lid
 vec3 white=mix(vec3(.995,.985,.988),vec3(.735,.700,.850),smoothstep(7.5,-.5,up-e.y)*.78+.16*smoothstep(12.,23.,x)+.12*smoothstep(-13.,-18.,x));
 // the iris: dark above, light gathers below
 vec2 g=vec2(G.x*6.4,G.y*4.2)/ES,c=vec2(p.x-side*(EX-.3),p.y-EY-.4)/ES-g-par,q=c/ROUND/G.z;float r=length(q),a=atan(q.x,-q.y),aa=px/12.;
 vec3 D=dEye,dk=D*D*.26+vec3(.045,.018,.070),md=D*.66+vec3(.030,.0,.035),lt=mix(D,vec3(1.),.24)*1.04,gl=mix(D,vec3(1.,.88,.95),.64);
 vec3 ir=mix(dk,md,smoothstep(.62,-.30,q.y));
 float lobe=.10*cos(a*4.)*smoothstep(1.8,.3,abs(a)),bowl=smoothstep(.02+lobe,-.20+lobe,q.y)*(1.-smoothstep(.76-aa,.86+aa,r));
 ir=mix(ir,mix(lt,gl,smoothstep(-.22,-.78,q.y)),bowl*.96);
 ir*=1.+.05*sin(a*15.+sin(a*5.)*2.)*smoothstep(.30,.72,r)*smoothstep(.1,-.4,q.y);
 float pu=1.-smoothstep(.27,.43,length((q-vec2(0.,.05))*vec2(1.16,.90)));ir=mix(ir,dk*.55,pu);
 ir=mix(ir,dk*.62,smoothstep(.84-aa,.93+aa,r));ir*=mix(1.,.50,smoothstep(7.5,.5,up-e.y));
 if(demonEye>1.5||(demonEye>.5&&side>0.))ir=vec3(min(1.,ir.b*1.38),ir.r*.36,ir.g*.29);
 vec3 ball=mix(white,ir,1.-smoothstep(1.-aa,1.+aa,r));
 // lights in the eye: they float before the iris and keep nearly still while it turns
 vec2 f=c+g*.45+par*1.7;float sh=min(1.,G.w),on=step(r,1.04);
 vec2 l1=(f-vec2(-5.4,6.2))/vec2(4.0,3.9),l2=(f-vec2(5.6,5.2))/vec2(1.55,1.65),l3=(f-vec2(4.4,-8.2))/vec2(3.0,1.9);
 ball=mix(ball,vec3(1.),(1.-smoothstep(.90,1.06,length(l1)))*on*sh);ball=mix(ball,vec3(1.,.97,1.),(1.-smoothstep(.8,1.15,length(l2)))*.92*on*sh);ball=mix(ball,vec3(1.,.96,1.),(1.-smoothstep(.45,1.2,length(l3)))*on*max(.55*sh,G.w-1.));
 // tears gather on the lower lid
 float wet=X.y*smoothstep(4.6,.6,e.y-lo-1.1*sin(x*.5));ball=mix(ball,vec3(.86,.95,1.),wet*.72);ball+=X.y*.25*fLine(e.y-lo-3.6-1.0*sin(x*.5),.32,px);
 // the lashes: an arch that grows outwards into a wing and folds round the corner of the eye
 float under=x<15.5?up-1.4*o:wing,k=smoothstep(-px,px,T-e.y)*smoothstep(-px,px,e.y-under)*smoothstep(-18.9,-17.2,x)*(1.-smoothstep(mix(28.,WING.w,o)-px,mix(28.,WING.w,o)+px,x));
 vec3 ink=mix(vec3(.130,.062,.105),vec3(.34,.15,.19),max(smoothstep(-13.,-18.,x)*.8,smoothstep(3.,-2.,e.y-wing)*smoothstep(16.,21.,x)*.55*o));ink=mix(ink,vec3(.225,.115,.165),smoothstep(.35,1.,(e.y-up)/max(T-up,.1))*.55);
 col=mix(col,ink,k);
 col=mix(col,ball,in_);
 // the edge of the lower lid, stronger outside
 float lw=fLine(e.y-lo+.30,.26+.34*smoothstep(4.,17.,x),px)*smoothstep(-9.,-3.,x)*(1.-smoothstep(17.5,19.,x))*smoothstep(.10,.4,o);col=mix(col,vec3(.42,.20,.25),lw*(.22+.60*smoothstep(2.,15.,x))*(1.-k));
 #ifndef MAN
 if(o<.5){float n=1e3;vec2 z=vec2(x,e.y-shut);for(int i=0;i<3;i++){float j=float(i);vec2 a_=vec2(12.5+5.*j,.6),b_=a_+vec2(3.6+.5*j,mix(-3.8,-4.6,E.y)+j*.9),d_=b_-a_;float h_=clamp(dot(z-a_,d_)/dot(d_,d_),0.,1.);n=min(n,length(z-a_-d_*h_)-.62*(1.-h_));}col=mix(col,vec3(.150,.070,.115),(1.-smoothstep(-px,px,n))*(1.-smoothstep(.10,.45,o)));}
 #endif
 // the fold of the lid
 float fy=T+mix(3.6,2.7,o)-.02*(x+4.)*(x+4.);col=mix(col,vec3(.70,.43,.42),fLine(e.y-fy,.30,px)*smoothstep(-17.5,-10.,x)*(1.-smoothstep(-1.,7.,x))*.72*(1.-E.y*.5));
 return col;}
vec3 vBrow(vec3 col,vec2 p,float side,vec4 B,float px){
 vec2 e=vec2(p.x*side-EX,p.y-EY);if(e.x<-30.||e.x>34.||e.y<8.||e.y>56.)return col;

 #ifdef MAN
 vec2 a=vec2(-20.0-B.w*3.4,20.4+B.x*6.4),c=vec2(22.0-B.w*.8,31.0+B.y*6.4-B.w*.5),b=vec2(-1.,mix(a.y,c.y,.5)+4.4+B.z*5.);
 vec2 d=fBez(e,a,b,c);float w=2.15*smoothstep(-.10,.14,d.y)*mix(1.,.30,smoothstep(.30,1.,d.y));
 #else
 vec2 a=vec2(-19.0-B.w*3.4,28.6+B.x*6.4),c=vec2(22.5-B.w*.8,31.6+B.y*6.4-B.w*.5),b=vec2(-1.5,mix(a.y,c.y,.5)+7.4+B.z*5.);
 vec2 d=fBez(e,a,b,c);float w=1.30*smoothstep(-.06,.22,d.y)*mix(1.,.34,smoothstep(.35,1.,d.y));
 #endif
 vec3 h=mix(dHairA*.62,dHairA*.80,smoothstep(.2,.9,d.y));
 #ifdef HEALS
 h=mix(dHairC*vec3(.70,.70,.78),dHairC*vec3(.80,.80,.86),smoothstep(.2,.9,d.y));
 #endif
 return mix(col,h,(1.-smoothstep(w-px,w+px,d.x))*.96);}
vec3 vMouth(vec3 col,vec2 p,vec4 A,vec4 B,float px){
 vec2 m=vec2(p.x-B.x*3.,p.y-MY-B.w);float w=max(1.6,15.2*A.x*(1.-.62*A.w)),x=m.x/w;if(abs(x)>1.9||abs(m.y)>30.)return col;
 float x2=min(x*x,1.),bend=A.z*(7.4*x2-4.2)*(1.-.75*A.w)+B.x*x*1.6,gap=A.y*15.,rnd=A.w;
 // lips: a breath of rose
 float lip=exp(-pow(x*1.35,2.)-pow((m.y-bend-.2)/(2.9+gap*.5),2.));col=mix(col,col*vec3(1.,.80,.80),lip*ROSE.x);
 if(abs(x)>1.35)return col;
 float lens=pow(max(0.,1.-x2),mix(.62,.5,rnd)),top=bend+gap*mix(.12+.10*max(0.,-A.z),.5,rnd)*lens,bot=bend-gap*mix(.88,.5,rnd)*lens;
 float hole=smoothstep(-px,px,top-m.y)*smoothstep(-px,px,m.y-bot)*step(abs(x),1.)*smoothstep(.015,.07,A.y);
 vec3 in_=mix(vec3(.50,.125,.17),vec3(.30,.060,.11),smoothstep(bot+gap*.2,top,m.y));
 float ty=bot+gap*(.34+.10*B.z)+1.3*sin(x*3.1416+1.57)*B.z;in_=mix(in_,mix(vec3(.96,.50,.50),vec3(.84,.35,.40),smoothstep(ty-3.,ty,m.y)*.5),smoothstep(-px,px,ty-m.y)*B.z);
 float th=min(gap*.30,3.4)*B.y,te=smoothstep(-px,px,m.y-(top-th*(1.-.25*x2)));in_=mix(in_,vec3(.99,.975,.97)-vec3(.10,.10,.06)*smoothstep(.6,1.,abs(x)),te*step(.05,B.y));
 float cl=smoothstep(1.2,1.6,B.y);in_=mix(in_,mix(vec3(.985,.965,.955),vec3(.70,.60,.63),max(fLine(m.y-(top+bot)*.5,.26,px),.55*fLine(abs(fract(x*2.5+.5)-.5)*w*.4,.14,px))),cl);
 col=mix(col,in_,hole);
 // the line between the lips, finest in the middle
 float ln=min(abs(m.y-top),A.y>.02?abs(m.y-bot):1e3),soft=1.-smoothstep(.97,1.05,abs(x)),lw=mix(.64,.54,smoothstep(.02,.2,A.y))*mix(.62,1.10,smoothstep(.05,.66,abs(x)))*mix(1.,.30,smoothstep(.72,1.02,abs(x)));
 vec3 ink=mix(vec3(.55,.25,.27),vec3(.40,.16,.20),smoothstep(0.,.25,A.y+abs(A.z)*.12));
 col=mix(col,ink,(1.-smoothstep(lw-px,lw+px,ln))*soft*.95);
 // the shade under the lower lip
 return mix(col,vec3(.90,.62,.585),(1.-smoothstep(.45-px,.55+px,abs(m.y-bot+6.0+.06*m.x*m.x)))*(1.-smoothstep(2.6,5.2,abs(m.x)))*.62*(1.-A.w));}
// k: how far it may be drawn on at all (not on the ears or under the jaw). v: towards the eye that looks
vec3 visage(vec3 base,vec3 rest,vec3 v,float k){
 if(k>.5)return base;vec2 p=rest.xy*1000.;float px=clamp(.75*max(length(dFdx(p)),length(dFdy(p))),.03,1.6);vec3 col=base;
 // rose on the cheeks, always a little; more when she is shy
 float bl=0.;for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 c=(p-vec2(s*45.,1494.5))/vec2(18.5,9.4);float d=dot(c,c);bl+=exp(-d*1.25);col=mix(col,vec3(.95,.46,.47),fXA(p-vec2(-s*4.,6.5),s,px)*fxA[7].x*smoothstep(.45,.9,fxA[7].x)*exp(-d*2.)*.75);}
 col=mix(col,col*vec3(1.,.70,.70),min(1.,bl)*(ROSE.y+.62*fxA[7].x));
 col=mix(col,col*vec3(1.,.90,.885),exp(-dot((p-vec2(0.,1488.))/vec2(8.,6.),(p-vec2(0.,1488.))/vec2(8.,6.)))*.55);
 col*=1.-fxA[7].z*vec3(.20,.17,.06)*smoothstep(1500.,1552.,p.y);
 // the nose: one short stroke, one light
 {vec2 n=p-vec2(-.5,EY-29.4);float w=.52*(1.-smoothstep(1.4,3.4,abs(n.y)));col=mix(col,vec3(.70,.40,.39),(1.-smoothstep(w-px,w+px,abs(n.x+.05*n.y)))*step(abs(n.y),3.6)*.75);vec2 h=(p-vec2(1.3,EY-25.6))/vec2(1.15,1.7);col=mix(col,vec3(1.),(1.-smoothstep(.5,1.2,length(h)))*.75);}
 col=vMouth(col,p,fxA[5],fxA[6],px);
 vec2 par=clamp(v.xy/max(v.z,.25*length(v)),-1.3,1.3)*vec2(1.7,1.0);
 float tn=v.x/length(v);col=vEye(col,p,-1.,fxA[0],fxA[2],fxA[7],par,max(0.,-tn),px);col=vEye(col,p,1.,fxA[1],fxA[2],fxA[7],par,max(0.,tn),px);
 col=vBrow(col,p,-1.,fxA[3],px);col=vBrow(col,p,1.,fxA[4],px);
 if(fxA[7].y>.55){float k=(fxA[7].y-.55)/.45;for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 q=vec2(p.x*s-46.5-.35*sin(p.y*.3),p.y);float w=2.1*smoothstep(1470.,1476.,q.y)*step(q.y,1503.)*k;float d=abs(q.x)-w;col=mix(col,vec3(.80,.92,1.),(1.-smoothstep(-px,px,d))*.62);col=mix(col,vec3(1.),fLine(q.x+.7,.3,px)*step(1476.,q.y)*step(q.y,1501.)*.8*k);}}
 if(fxA[7].w>.02){vec2 q=p-vec2(-58.,1500.-9.*fract(fxA[7].w));float d=length(q*vec2(1.,mix(1.,.55,step(0.,q.y))))-3.1*smoothstep(0.,.15,fract(fxA[7].w));col=mix(col,vec3(.74,.88,.99),(1.-smoothstep(-px,px,d))*.85);col=mix(col,vec3(1.),1.-smoothstep(.5,1.1,length(q-vec2(-.8,-.6))));}
 return col;}
`
/* ---- his new head, set into the opening his old face leaves: the hair, the ears, the neck and everything below stay the game's own ---- */
function graft(base,man,at){const a=base.attributes,n=a.position.count,m=man.n,g=new T.BufferGeometry(),grow=(k,z,C,norm,fill)=>{const o=new C((n+m)*z);if(a[k])o.set(a[k].array.subarray(0,n*z));fill(o,n*z);g.setAttribute(k,new T.BufferAttribute(o,z,norm))}
 grow('position',3,Float32Array,false,(o,i)=>o.set(man.P,i));grow('normal',4,Int8Array,true,(o,i)=>o.set(man.N,i));grow('uv',2,Uint16Array,true,(o,i)=>{for(let j=0;j<m;j++){o[i+j*2]=37183;o[i+j*2+1]=40927}});grow('skinIndex',4,Uint8Array,false,(o,i)=>o.fill(at,i));grow('skinWeight',4,Uint8Array,true,(o,i)=>{for(let j=0;j<m;j++)o[i+j*4]=255})
 grow('tint',4,Uint8Array,true,(o,i)=>{for(let j=0;j<m;j++)o.set(man.skin,i+j*4)});grow('lock',4,Uint16Array,true,(o,i)=>o.set(man.K,i))
 const ix=base.index.array,nb=base.groups[0].count,out=new Uint8Array(nb/3);for(const k of man.cut)out[k]=1;const o=[];for(let i=0;i<nb;i+=3)if(!out[i/3])o.push(ix[i],ix[i+1],ix[i+2]);const k=o.length;for(const v of man.T)o.push(v+n);g.setIndex(new T.BufferAttribute(new Uint16Array(o),1));g.addGroup(0,k,0);g.addGroup(k,o.length-k,1);return g}
let him=null
const him_=()=>him||(him=graft(got.shape[0],man_(),got.heroIds.indexOf(0)))
// and the two lighter ones: the game's own (mates.data.js) without the old face, and the new head on it
let hims=null
function hims_(){if(hims)return hims;const g=him_(),n=got.shape[0].attributes.position.count,ix=got.shape[0].index.array,old=new Set(),F=farMan;for(const k of man_().cut)for(let j=0;j<3;j++)old.add(ix[k*3+j])
 const open=t=>{const b=Uint8Array.from(atob(t),c=>c.charCodeAt(0)),o=[];let p=0,i=0;while(i<b.length){let v=0,s=0,c;do{c=b[i++];v|=(c&127)<<s;s+=7}while(c&128);p+=v&1?-(v+1)/2:v/2;o.push(p)}return o}
 const make=k=>{if(!F||!F[k])return g;const a=open(F[k]),o=[];for(let i=0;i<a.length;i+=3)if(!(old.has(a[i])&&old.has(a[i+1])&&old.has(a[i+2])))o.push(a[i],a[i+1],a[i+2]);const m=o.length;for(const v of fars().head[k])o.push(v+n);const q=new T.BufferGeometry();for(const w in g.attributes)q.setAttribute(w,g.attributes[w]);q.setIndex(new T.BufferAttribute(new Uint16Array(o),1));q.addGroup(0,m,0);q.addGroup(m,o.length-m,1);return q};return hims=[g,make('a'),make('b')]}
function his(out,U){const g=him_();dye(out.model.material[0],'dress-body',U,false,false);dye(out.model.material[1],'dress-face',U,false,true);inked(out.ink.material[1],'dress-ink');return g}
/* ---- in the world the game may give its hero another body (the bear, the winter coat): then only the head of ours is shown in it. -> is he in such a suit? ---- */
function hood(g,keep){const h=new T.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);const p=g.attributes.position,ix=g.index.array,a=[];for(const q of g.groups){const n=a.length;for(let i=q.start;i<q.start+q.count;i+=3)if(q.materialIndex||keep&&i>=keep[0]*3&&i<keep[1]*3||min(p.getY(ix[i]),p.getY(ix[i+1]),p.getY(ix[i+2]))>1.37)a.push(ix[i],ix[i+1],ix[i+2]);h.addGroup(n,a.length-n,q.materialIndex)}h.setIndex(new T.BufferAttribute(new Uint16Array(a),1));return h}
function standIn(out,mine,under,drop){let worn=out.model.geometry;[out.model,out.ink].forEach((m,i)=>{let given=m.geometry;Object.defineProperty(m,'geometry',{configurable:true,enumerable:true,get:()=>guise.on?headOf(me_.who,mine()):given===got.shape[i]?mine():under(),set(v){given=v;if(!i)worn=v}});drop.push(()=>{delete m.geometry;m.geometry=given})});return ()=>worn!==got.shape[0]}
/* ---- the healer: a body of her own, made from the model the owner of the game has given, fitted to the same bones. Her packet (healer.data.js) and her pictures are fetched
   when somebody needs them: she herself, the room where one dresses, or another player who is one. Until then, and if they never come, nobody misses anything ---- */
let HEAL=null,healing=null
const hold_=(src,ms=30000)=>new Promise((ok,no)=>{const t=new T.Texture(),im=new Image(),c=setTimeout(()=>no(Error('late: '+src)),ms);im.onload=()=>{clearTimeout(c);t.image=im;t.flipY=false;t.anisotropy=4;t.needsUpdate=true;ok(t)};im.onerror=()=>{clearTimeout(c);no(Error('no picture: '+src))};im.src=src})
const script_=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;s.onerror=()=>{s.remove();no(Error('no file: '+src))};document.head.append(s)})
// -> a promise: she is here. It may be asked again after it has failed
function heals(){if(healing)return healing;if(HEAL&&HEAL.away)return again_();const F=W.HEALERFILE||{data:'healer.data.js',skin:'healer.webp',relief:'healer.relief.webp'};return healing=(async()=>{const [s,r]=await Promise.all([hold_(F.skin),hold_(F.relief),W.HEALER?0:script_(F.data)]);HEAL=heal_(W.HEALER);W.HEALER=null;HEAL.map=s;HEAL.relief=r;return HEAL})().catch(e=>{healing=null;throw e})}
// is she here, with her pictures?
const here_=()=>!!HEAL&&!HEAL.away
function again_(){const F=W.HEALERFILE||{skin:'healer.webp',relief:'healer.relief.webp'};return healing=Promise.all([hold_(F.skin),hold_(F.relief)]).then(([s,r])=>{for(const [t,n] of [[HEAL.map,s],[HEAL.relief,r]]){t.image=n.image;t.needsUpdate=true}HEAL.away=false;return HEAL}).catch(e=>{healing=null;throw e})}
function heal_(D){if(!D)throw Error('no healer');if(D.pad)PADS.healer=D.pad;const {p16,p8,tris,bytes}=reader(D.z,D.size),n=D.n,attr=(a,k,z)=>new T.BufferAttribute(a,k,z),qp=new Uint16Array(n*3),uv=new Uint16Array(n*2),nr=new Uint8Array(n*4),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),lk=new Uint8Array(n*4),ti=new Uint8Array(n*4)
 for(let j=0;j<3;j++)p16(n,qp,3,j);for(let j=0;j<2;j++)p16(n,uv,2,j);for(let j=0;j<3;j++)p8(n,nr,4,j);for(let j=0;j<4;j++)p8(n,si,4,j);for(let j=0;j<4;j++)p8(n,sw,4,j);for(let j=0;j<4;j++)p8(n,lk,4,j)
 const ix=tris(D.tri*3),far=D.lod.map(l=>({...l,index:attr(light_(bytes,[l.nb,l.tri-l.nb]),1)}));for(let i=D.nb*3;i<ix.length;i++)ti.set(SKIN_H,ix[i]*4)
 const order=[...got.ids,...got.van.bones.map(b=>b[0]).filter(i=>!got.ids.includes(i)),...D.extra.map(e=>e[0])],place=[];order.forEach((b,i)=>place[b]=i);for(let i=0;i<si.length;i++)si[i]=place[si[i]]||0
 return {A:{position:attr(spread(qp,n,D.lo,D.rg),3),normal:attr(new Int8Array(nr.buffer),4,true),uv:attr(uv,2,true),skinIndex:attr(si,4),skinWeight:attr(sw,4,true),tint:attr(ti,4,true),lock:attr(lk,4,true)},index:attr(ix,1),order,nb:D.nb,tri:D.tri,extra:D.extra,far}}
const SKIN_H=[252,222,212,255]
// when the room is closed and nobody out there is a healer, her pictures leave the chip again; they are put back when somebody needs them
function spare_(){if(!here_()||worn&&worn.who==='healer'||lookOf(now_()).who==='healer')return;const M=got.mates&&got.mates.list;if(M)for(const m of M.values())if(m.fit&&m.fit.who==='healer')return;HEAL.map.dispose();HEAL.relief.dispose();HEAL.away=true;healing=null}
// lists of triangles for whoever stands farther off: the first point of each counted from the one before, the other two from the first
function light_(bytes,list){const o=new Uint16Array(list.reduce((a,b)=>a+b,0)*3);let n=0;for(const m of list){const b=bytes(m*6),v=(j,i)=>b[j*2*m+i]|b[(j*2+1)*m+i]<<8;let a=0;for(let i=0;i<m;i++){a+=v(0,i);o[n++]=a;o[n++]=a+v(1,i);o[n++]=a+v(2,i)}}return o}
// her body: 0 as on the dais, 1 lighter, 2 from five metres on, 3 from sixteen
const bodyH=[];function body_h(k=0){if(bodyH[k])return bodyH[k];const S=HEAL,K=k?S.far[k-1]:S,g=new T.BufferGeometry();for(const a in S.A)g.setAttribute(a,S.A[a]);g.setIndex(K.index);g.addGroup(0,K.nb*3,0);g.addGroup(K.nb*3,(K.tri-K.nb)*3,1);return bodyH[k]=g}
/* how the light falls on her: the same light as on the others. What a place is made of is read from its colour on her picture, so that it can be dyed */
const PAINT_H=`
uniform vec3 dHairA,dHairB,dHairC,dCloth,dTrim,dLeather,dStock;uniform vec4 dOn;uniform float dHairOn;varying vec4 vT,vK;
vec3 lookD(vec3 c,float bare){
 float hair=smoothstep(.4,.6,vK.x)*(1.-bare);
 c*=mix(vec3(1.),vec3(1.012,1.030,1.045),smoothstep(.115,.150,c.r-c.b)*smoothstep(.74,.80,dot(c,vec3(.30,.59,.11)))*(1.-bare)*(1.-hair));
 float L=dot(c,vec3(.30,.59,.11)),rb=c.r-c.b,own=(1.-hair)*(1.-bare);
 float side=gl_FrontFacing?1.:-1.;vec3 V=normalize(vC-vW),n0=normalize(vN)*side,n=n0;float hollow=0.;
 #ifdef RELIEF
 {vec3 R=texture2D(relief,vUv).rgb;n=bend(n0,(R.xy-.50196)*2.*side*(1.-.25*hair));hollow=clamp((1.-R.z)*1.1-.06,0.,1.)*(1.-.35*hair);}
 #endif
 float skin=max(bare,smoothstep(.105,.140,rb)*smoothstep(.74,.80,L)*own*smoothstep(.35,.65,vK.w)),gold=own*(1.-skin)*smoothstep(.12,.17,rb)*smoothstep(.34,.44,L)*smoothstep(.84,.78,L);
 float tan_=own*(1.-skin)*(1.-gold)*smoothstep(.012,.030,rb)*smoothstep(.50,.42,L),metal=own*(1.-skin)*(1.-gold)*(1.-tan_)*smoothstep(.30,.38,L)*smoothstep(.74,.68,L)*smoothstep(.085,.045,abs(rb));
 float white=own*(1.-skin)*(1.-gold)*(1.-tan_)*(1.-metal)*smoothstep(.40,.60,L),stock=white*step(.5,vK.y);
 float face=skin*smoothstep(1.405,1.425,vR.y)*smoothstep(-.02,.03,vR.z)*step(.01,bare);
 // dyes: the cloth keeps the lines and folds that are drawn on it
 float pale_=smoothstep(.16,.62,dot(dCloth,vec3(.30,.59,.11))),navy=white*dOn.y;
 {float k=clamp(pow(L/.875,1.25),.30,1.12);c=mix(c,dCloth*mix(k,clamp(k,.55,1.10),pale_),white*(1.-stock)*dOn.y);c=mix(c,dStock*k*1.02,stock*dOn.y);c=mix(c,dTrim*clamp(L/.66,.4,1.2),gold*dOn.z);c=mix(c,dLeather*clamp(L/.245,.35,2.),tan_*dOn.w);}
 vec3 egg=normalize(vec3(vR.x*.62,(vR.y-1.53)*.42,max(vR.z,.03)*1.));
 float d=mix(dot(n,lit),dot(egg,normalize(vL)),face),ring=0.;
 if(hair>.01){vec3 q=vR-vec3(0.,1.535,-.016);float r=length(q*vec3(1.,.9,1.)),tip=smoothstep(1.62,1.44,vR.y),k=clamp(pow(L/.885,1.5),.42,1.10);
  vec3 dyed=mix(mix(dHairA,dHairB,clamp(tip*.75+.25*k,0.,1.)),dHairC,.30)*(.62+.48*k);c=mix(c*mix(vec3(.86,.89,.97),vec3(.935,.948,.985),smoothstep(.70,.93,L)),dyed,hair*dHairOn);
  vec3 e=normalize(vE);float an=atan(q.x,q.z),w=min(fwidth(an),1.),A1=comb(an*13.,w*13.),A2=comb(an*31.+7.,w*31.),yk=normalize(q).y+.06*(n.y-n0.y)-.27*e.y-(A1-.5)*.16-(A2-.5)*.09,m1=abs(yk-.50);
  ring=hair*smoothstep(.12,.50,dot(n0,V))*(smoothstep(.070,.022,m1)*(.35+.55*A2)+.22*smoothstep(.045,.012,abs(yk-.30))*A2)*smoothstep(1.46,1.52,vR.y);}
 L=dot(c,vec3(.30,.59,.11));
 float seen=sunOn(vW+n0*.007,.0016);
 #ifdef BAKED
 float thrown=bare*smoothstep(.30,.70,vK.y)*step(vK.x,.5);
 #else
 float thrown=skin*smoothstep(.30,.70,vK.z);
 #endif
 float t=mix(d*.5+.5,d*.5+.60,face)-hollow*mix(.17,.12,white),a=smoothstep(.50,.565,t);a=min(a,mix(smoothstep(.30,.72,seen),1.,max(face,hair*.6)));
 float a0=a;
 a=min(a,1.-thrown);
 #ifdef BAKED
 a0=mix(a,a0,.72*(1.-vK.w));
 #else
 a0=mix(a,a0,.72*(1.-thrown));
 #endif
 float deep=smoothstep(.20,.34,t),nv=max(0.,dot(n,V)),dark=(1.-smoothstep(.16,.36,L))*own;
 vec3 sh=c*mix(vec3(.50,.47,.66),vec3(.735,.72,.90),smoothstep(.18,.80,L));sh=mix(sh,c*vec3(.968,.868,.812),skin);sh=mix(sh,c*mix(vec3(.60,.58,.74),vec3(.700,.720,.880),smoothstep(.2,.8,L)),hair);sh=mix(sh,c*mix(vec3(.52,.49,.72),vec3(.72,.70,.87),pale_)+vec3(.002,.002,.010),navy);sh=mix(sh,c*vec3(.60,.52,.58),max(tan_,gold*.75));
 sh=mix(sh,c*vec3(.92,.91,.97),bare*(1.-smoothstep(.02,.07,rb)));
 vec3 hi=c*mix(vec3(1.10,1.07,1.03),vec3(1.0,.985,.975),smoothstep(.45,.85,L))*mix(mix(vec3(.90,.905,.955),vec3(.99,.95,.94),skin),vec3(1.),smoothstep(.565,.73,t))+dark*(1.-pale_*navy)*vec3(.020,.018,.030)*(.4+.9*smoothstep(.05,.95,d));hi=mix(hi,c*vec3(1.045,1.045,1.055),hair);{float pale=smoothstep(.68,.82,L)*(1.-hair);hi*=1.+pale*mix(0.,.045,skin);hi*=mix(vec3(1.),vec3(1.045,1.078,1.100),white*(1.-navy));sh*=1.+pale*(1.-skin)*.04;}
 hi=mix(hi,c*mix(vec3(1.10,1.08,1.05),vec3(1.06,1.03,1.02),gold),max(tan_*.85,gold));
 vec3 o=mix(sh*mix(.82,1.,max(deep,skin)),hi,a);
 #ifdef BAKED
 o=mix(o,o*vec3(.93,.80,.80),thrown*vK.w*skin);
 #else
 o=mix(o,o*vec3(.95,.85,.84),thrown);
 #endif
 o=mix(o,c*vec3(1.03,.80,.735),skin*(1.-bare*(1.-smoothstep(.02,.07,rb)))*4.*a*(1.-a)*.30);
 o*=1.-hollow*hollow*mix(vec3(.46,.44,.32),vec3(.16,.28,.24),skin);
 {vec3 hv=normalize(lit+V);float nh=max(0.,dot(n,hv)),fold=dot(n-n0,lit);float sheen=smoothstep(.50,.98,1.-nv);o*=1.-navy*mix(.42,.20,pale_)*clamp(-fold*2.4,0.,1.);o+=navy*(1.-.72*pale_)*(mix(vec3(.110,.122,.185),c*.75+.04,dOn.y)*sheen*sheen*(.30+.70*a)+vec3(.23,.24,.32)*max(0.,fold-.05)*a);
  o+=white*(1.-navy)*(vec3(.10,.10,.11)*clamp(fold,-.6,.35)*a);
  o+=max(tan_,gold*.6)*(vec3(.34,.27,.17)*pow(nh,18.)*(.15+.85*a)+vec3(.060,.045,.024)*pow(1.-nv,2.));
  vec3 rf=reflect(-V,n);float s1=.5+.5*dot(rf,normalize(lit+vec3(0.,.35,0.)));vec3 me=c*mix(vec3(.62,.64,.76),vec3(1.30,1.29,1.27),smoothstep(.42,.66,s1))+vec3(.55,.55,.52)*smoothstep(.90,.965,s1)*(.35+.65*a);o=mix(o,me*mix(.80,1.,a),metal*.80);}
 o+=ring*(.50+.50*a)*(c*.06+vec3(.085,.088,.095));
 float fr=1.-max(0.,dot(n0,V)),up=.5+.5*dot(n0,normalize(lit+vec3(0.,.6,0.)));float sunny=smoothstep(.42,.80,up);o+=(c*.50+.05+navy*(1.-pale_)*vec3(.170,.200,.290)+tan_*vec3(.10,.07,.03))*smoothstep(.50,.66,fr)*sunny*(.26+.50*a)*(1.-face*.85)*(1.-hair*.62)*(1.-.60*white);
 o*=mix(tA,tB,a0);
 vec3 rl=vec3(0.);if(rk>.001){float f=fr*fr*(.35+.65*fr);rl=(ra*smoothstep(-.15,.75,dot(n0,rda))+rb_*smoothstep(-.15,.75,dot(n0,rdb)))*f*rk;}
 o+=vec3(1.,.76,.34)*grace*(.10+.42*smoothstep(-.2,1.,n0.y));o+=rl*(1.-.55*vS.w);return mix(o,vec3(1.,.42,.40),hurt);}`
// into a material that the hero's builder has made. What was there comes back with painted() or with the hero's own undo
function dye_h(m,key,U,face){const own=m.onBeforeCompile;m.base_=m.base_||own;m.map=HEAL.map;m.defines=Object.assign({},m.defines,{HEALS:1},face?{BAKED:1}:{})
 m.onBeforeCompile=sh=>{own(sh);let f=sh.fragmentShader;const at='vec3 look(vec3 c,float bare){',call='diffuseColor.rgb=look(diffuseColor.rgb,';if(!f.includes(at)||!f.includes(call))return
  Object.assign(sh.uniforms,U,{relief:{value:HEAL.relief}});const put=(a,b)=>{f=f.replace(a,()=>b)};put(at,PAINT_H+at);put(call,'diffuseColor.rgb=lookD(diffuseColor.rgb,')
  if(face){put('vec3 livingFace(',VISAGE+'vec3 livingFace(');put('uniform vec3 dHairA,dHairB,dHairC,dCloth','uniform vec3 dHairB,dCloth');put('livingFace(diffuseColor.rgb,rest)','visage(diffuseColor.rgb,rest,vE,vK.z)')}
  sh.vertexShader='attribute vec4 tint,lock;varying vec4 vT,vK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vT=tint;vK=lock;');put('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vT.rgb,vT.a);');sh.fragmentShader=f}
 m.customProgramCacheKey=()=>key;m.needsUpdate=true;return m}
// her clothes over his bones: for the figure on the dais, for the one in the world, and for others there
function change_h(out,bones,U,g){const h=hang_h(bones,out.model.skeleton,HEAL),sk=h.skeleton,m=out.model.material,ink=out.ink.material;dye_h(m[0],'heal-body',U,false);dye_h(m[1],'heal-face',U,true);inked(ink[0],'heal-ink');inked(ink[1],'heal-ink1');for(const k of ink)k.map=HEAL.map
 if(g)out.model.geometry=out.ink.geometry=g;const B=out.model.bindMatrix.clone();out.model.bind(sk,B);out.ink.bind(sk,B);return {geo:g,swing:h.swing,made:h.made,skeleton:sk}}
function hang_h(bones,old,S){const inv=old.boneInverses.map(m=>m.clone()),list=old.bones.slice(),made=[],M=new T.Matrix4(),one=new V();if(list.length+S.extra.length!==S.order.length)throw Error('another skeleton');for(const [id,p,c] of S.extra){const b=new T.Bone(),host=bones[p],i=list.indexOf(host);b.name='b'+id;
  M.copy(inv[i]).multiply(new T.Matrix4().makeTranslation(...c)).decompose(b.position,b.quaternion,one);host.add(b);bones[id]=b;list.push(b);inv.push(new T.Matrix4().makeTranslation(-c[0],-c[1],-c[2]));made.push(b)}
 // the ends of her hair: every one swings about the place where it leaves the head
 const sw=new Swing();for(const [id,p,c] of S.extra)if(p===0){const a=atan2(c[0],c[2]+.012);sw.add(bones[id],new V(sin(a)*.030,-.112,cos(a)*.030),{stiff:abs(a)<1.2?17:20,drag:.10,wind:.42,most:.925})}
 return {swing:sw,made,skeleton:new T.Skeleton(list,inv)}}
/* ---- an arm that holds something: put where it belongs after everything else has been worked out ----
   bones of the hero's rig: 4 upper arm, 3 forearm, 2 hand (left); 10, 9, 8 (right). Everything in the space of the group g */
function makeArm(T,bones,g,axes,left){const V=T.Vector3,Q=T.Quaternion,M=T.Matrix4,[ia,ie,ih]=left?[4,3,2]:[10,9,8],A=bones[ia],E=bones[ie],H=bones[ih],inv=new Q(),P=b=>b.getWorldPosition(new V()),W=b=>b.getWorldQuaternion(new Q())
 g.updateMatrixWorld(true);const G0=W(g).invert(),local=v=>g.worldToLocal(v),a0=local(P(A)),e0=local(P(E)),h0=local(P(H)),up0=e0.clone().sub(a0),lo0=h0.clone().sub(e0),l1=up0.length(),l2=lo0.length(),qa0=G0.clone().multiply(W(A)),qe0=G0.clone().multiply(W(E)),qh0=G0.clone().multiply(W(H));up0.normalize();lo0.normalize();const flex=new V(0,0,1).addScaledVector(up0,-up0.z).normalize() // the way her elbow likes to bend
 const [f,p]=axes[ih].map(v=>new V(...v)),frame=(o,f,p)=>{const a=f.clone().normalize(),b=p.clone().addScaledVector(a,-p.dot(a)).normalize();return o.makeBasis(a,b,new V().crossVectors(a,b))},rest=frame(new M(),f,p).transpose(),m=new M(),q1=new Q(),q2=new Q(),q3=new Q(),was=[new Q(),new Q(),new Q()]
 // wrist: where, pole: which way the elbow looks, along and palm: how the hand lies (none: as it is). k: how much of it
 return function(wrist,pole,along,palm,k){if(k<=.001)return;g.updateMatrixWorld(true);G0.copy(W(g)).invert();const kept=along?null:G0.clone().multiply(W(H));if(!pole)pole=local(P(E)).sub(local(P(A)));was[0].copy(A.quaternion);was[1].copy(E.quaternion);was[2].copy(H.quaternion)
  const S=local(P(A)),D=wrist.clone().sub(S);let d=Math.min(D.length(),l1+l2-.002);D.normalize();const n=pole.clone().addScaledVector(D,-pole.dot(D)).normalize(),c=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))),elbow=S.clone().addScaledVector(D,c*l1).addScaledVector(n,Math.sqrt(1-c*c)*l1),wr=S.clone().addScaledVector(D,d)
  const parentQ=b=>q3.copy(G0).multiply(W(b.parent))
  const up=elbow.clone().sub(S).normalize(),to=D.clone().multiplyScalar(Math.sqrt(1-c*c)).addScaledVector(n,-c);q1.setFromUnitVectors(up0,up);const now=flex.clone().applyQuaternion(q1);q1.premultiply(q2.setFromAxisAngle(up,Math.atan2(new V().crossVectors(now,to).dot(up),now.dot(to)))).multiply(qa0);A.quaternion.copy(parentQ(A).invert().multiply(q1));A.updateMatrixWorld(true)
  const lo=wr.clone().sub(elbow).normalize(),turned=q1.clone().multiply(qa0.clone().invert());q1.setFromUnitVectors(lo0.clone().applyQuaternion(turned),lo).multiply(turned).multiply(qe0) // the elbow only bends: it is not wrung
  // the hand, and half of its roll for the forearm
  if(along){frame(m,along,palm).multiply(rest);q2.setFromRotationMatrix(m)}const hq=kept||q2.clone().multiply(qh0);if(along){const bend=q1.clone().multiply(qe0.clone().invert()),u=palm.clone().normalize(),v0=p.clone().applyQuaternion(bend);u.addScaledVector(lo,-u.dot(lo)).normalize();v0.addScaledVector(lo,-v0.dot(lo)).normalize();const an=Math.atan2(new V().crossVectors(v0,u).dot(lo),v0.dot(u));q1.premultiply(new Q().setFromAxisAngle(lo,Math.max(-1.6,Math.min(1.6,an))*.5))}
  E.quaternion.copy(parentQ(E).invert().multiply(q1));E.updateMatrixWorld(true);H.quaternion.copy(parentQ(H).invert().multiply(hq))
  if(k<1){A.quaternion.slerpQuaternions(was[0],A.quaternion.clone(),k);E.quaternion.slerpQuaternions(was[1],E.quaternion.clone(),k);H.quaternion.slerpQuaternions(was[2],H.quaternion.clone(),k)}
  A.updateMatrixWorld(true)}}
/* ---- what there is to choose ---- */
const hex=(...L)=>L.map(h=>[h>>16&255,h>>8&255,h&255].map(v=>v/255))
// hair: at the root, at the tips, in between
const HAIR=[['ม่วงจันทร์',null],['ดำรัตติกาล',hex(0x27243a,0x5a5478,0x3c3854)],['น้ำตาลเกาลัด',hex(0x5b3a33,0xa87560,0x7d5247)],['ทองรวงข้าว',hex(0xb58750,0xf6dca2,0xdcb574)],['ชมพูซากุระ',hex(0xc56d8e,0xfbc0d0,0xe597b0)],['แดงทับทิม',hex(0x7a1d34,0xdc5a64,0xac3549)],['ส้มอัสดง',hex(0xb04d2d,0xf9ab68,0xd97a47)],['ขาวหิมะ',hex(0xb3b6c8,0xf5f6fb,0xd9dbe7)],['ฟ้าน้ำแข็ง',hex(0x568ac2,0xbbe4f8,0x86b9e0)],['เขียวมินต์',hex(0x46938a,0xb0e8d3,0x77c2ae)],['น้ำเงินราตรี',hex(0x23346e,0x6688cc,0x3e5b9e)],['ม่วงองุ่น',hex(0x50347f,0xa485e2,0x7755b8)]]
const HERS_=[[.555,.535,.735],[.765,.750,.900],[.675,.660,.825]],HIS_=[[.560,.548,.690],[.750,.752,.868],[.672,.664,.800]],SNOW_=[[.700,.715,.800],[.930,.940,.985],[.820,.835,.905]],OWN_={sword:HIS_,archer:HERS_,healer:SNOW_}
const EYES=[['น้ำเงินทะเล',[.33,.52,1]],['ม่วงอเมทิสต์',[.50,.42,1]],['เขียวมรกต',[.20,.82,.52]],['ทองอำพัน',[1,.70,.22]],['แดงทับทิม',[1,.27,.36]],['ชมพูกุหลาบ',[1,.50,.74]],['ฟ้าคราม',[.24,.86,.98]],['น้ำตาลโกโก้',[.70,.45,.30]]]
// clothes: cloth, trim, leather, stockings
const CLOTH=[['ต้นฉบับ',null],['หิมะขาว',[[.80,.80,.88],[.84,.66,.36],[.44,.33,.27],[.58,.57,.70]]],['แดงกุหลาบ',[[.43,.065,.13],[.93,.74,.42],[.27,.17,.15],[.17,.075,.115]]],['น้ำเงินราชัน',[[.075,.18,.48],[.95,.86,.62],[.36,.26,.19],[.085,.12,.27]]],['เขียวพงไพร',[[.085,.27,.18],[.86,.74,.44],[.37,.25,.15],[.10,.16,.13]]],['ม่วงราตรี',[[.25,.115,.44],[.90,.80,.58],[.27,.19,.27],[.145,.09,.24]]],['ชมพูซากุระ',[[.88,.50,.63],[1,.95,.90],[.56,.36,.33],[.45,.25,.35]]],['ดำทอง',[[.075,.070,.085],[1,.77,.32],[.30,.20,.09],[.085,.075,.095]]],['ฟ้าคราม',[[.13,.47,.62],[.99,.93,.76],[.42,.31,.22],[.10,.23,.33]]]]
const HEAD=[['','ไม่สวม'],['cat','หูแมว'],['hare','หูกระต่าย'],['wreath','มงกุฎดอกไม้'],['halo','วงแหวนเทวดา'],['crown','มงกุฎทอง'],['horn','เขาปีศาจ'],['witch','หมวกแม่มด'],['glasses','แว่นกลม']]
const BACK=[['','ไม่สวม'],['angel','ปีกเทวดา'],['night','ปีกราตรี'],['fairy','ปีกผีเสื้อ']]
const BOWS=[['bow1','ธนูพงไพร'],['bow2','ธนูปีกเงิน'],['bow3','ธนูผลึกฟ้า']]
const EXTRA=[['ribbon','โบว์ผม'],['wing','ปิ่นปีก'],['quiver','กระบอกธนู']]
// the healer has nothing in her hands: her light comes from her fingers, and this is its colour
const GLOWS=[['dawn','แสงอรุณ'],['leaf','แสงพฤกษา']]
const WHO={sword:'นักดาบ',archer:'นักธนู',healer:'สายฮีล'},own_hair=who=>who==='healer'?'ขาวเงิน':HAIR[0][0],own_eye=who=>who==='healer'?['ฟ้าใส',[.44,.64,.96]]:EYES[0]
/* ---- what was chosen: on this device, for every ID of its own; GUEST is whoever plays without one ---- */
const KEY='romu.dress.v2',OLD='romu.dress.v1',GUEST='*',FRESH={sword:{hair:0,eye:0,cloth:0,head:'',back:''},archer:{hair:0,eye:1,cloth:0,head:'',back:'',bow:'bow2',ribbon:1,wing:1,quiver:1},healer:{hair:0,eye:0,cloth:0,head:'',back:'',glow:'dawn'}}
const has=(L,k)=>L.some(x=>x[0]===k),nth=(L,i,d)=>Number.isInteger(i)&&i>=0&&i<L.length?i:d
function clean(o){o=o&&typeof o==='object'?o:{};const r={who:FRESH[o.who]?o.who:'sword'};for(const w in FRESH){const a=o[w]&&typeof o[w]==='object'?o[w]:{},f=FRESH[w],b=r[w]={hair:nth(HAIR,a.hair,f.hair),eye:nth(EYES,a.eye,f.eye),cloth:nth(CLOTH,a.cloth,f.cloth),head:has(HEAD,a.head)?a.head:'',back:has(BACK,a.back)?a.back:''};if(w==='archer'){b.bow=has(BOWS,a.bow)?a.bow:f.bow;for(const [k] of EXTRA)b[k]=a[k]===0?0:1}else if(w==='healer')b.glow=has(GLOWS,a.glow)?a.glow:f.glow}return r}
const read_=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
// who is signed in, as the front door has written it down
const now_=()=>{const b=read_('nine.ids');return b&&b.list&&typeof b.now==='string'&&b.now&&Object.prototype.hasOwnProperty.call(b.list,b.now)?b.now:GUEST}
const all=(()=>{const o=Object.create(null),s=read_(KEY),old=read_(OLD);if(s&&typeof s==='object'&&!Array.isArray(s)){for(const k of Object.keys(s)){const v=s[k];if(/^(\*|[a-z0-9_]{4,16})$/.test(k)&&v&&typeof v==='object')o[k]={look:clean(v.look),face:typeof v.face==='string'&&/^data:image\/[a-z]+;base64,/.test(v.face)&&v.face.length<13e4?v.face:'',at:+v.at||0}}}
 // on the first day there was one choice for the whole device: it belongs to whoever plays here now
 else if(old)o[now_()]={look:clean(old),face:'',at:Date.now()};return o})()
function store(){const ids=Object.keys(all).sort((a,b)=>all[b].at-all[a].at);for(const k of ids.splice(16))delete all[k];for(;;){try{localStorage.setItem(KEY,JSON.stringify(all));localStorage.removeItem(OLD);return}catch{let k;while(ids.length&&!all[k=ids.pop()].face);if(!k||!all[k].face)return;all[k].face=''}}}
const lookOf=id=>clean(all[id]&&all[id].look),plain_=d=>!d.hair&&!d.eye&&!d.cloth&&!d.head&&!d.back
// the small picture of an ID's hero; '' = the game's own picture of him
const faceOf=id=>{const a=all[id];if(!a||a.look.who==='sword'&&plain_(a.look.sword))return '';return a.face||(a.look.who==='archer'?HERFACE:a.look.who==='healer'?HEALFACE:'')}
let look=clean(null),mine=GUEST // what is being changed in the room, and whose it is
const keep=face=>{const a=all[mine]||(all[mine]={face:''});a.look=clean(look);a.at=Date.now();if(face!==undefined)a.face=face;store()}
/* ---- the choice, put into the dyes ---- */
function colour(U,who,d){const h=HAIR[d.hair][1]||OWN_[who];U.dHairOn.value=d.hair?1:0;U.dHairA.value.set(...h[0]);U.dHairB.value.set(...h[1]);U.dHairC.value.set(...h[2]);U.dEye.value.set(...(who==='healer'&&!d.eye?[.44,.64,.96]:EYES[d.eye][1]));U.dEyeOn.value=d.eye===0?0:1
 const c=CLOTH[d.cloth][1];if(c){U.dCloth.value.set(...c[0]);U.dTrim.value.set(...c[1]);U.dLeather.value.set(...c[2]);U.dStock.value.set(...c[3]);U.dOn.value.set(1,1,1,1)}else U.dOn.value.set(0,0,0,0)}
const HERFACE='data:image/webp;base64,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' // her small picture as she comes, for whoever has none of his own yet
const HEALFACE='data:image/webp;base64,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'
/* ---- names: what the front door takes (the rule is the one in gate.js), and some to begin with ---- */
const CALL={archer:[['ไอริส','ลูน่า','มิรา','เซเลน','อาเรีย','เอลิน','ฟีน่า','ลิเลีย','ฮานะ','ยูกิ','โซเฟีย','อาริน','ลิลลี่','เรน่า','ซาช่า','นารา','เมริน','โซระ','วิเวียน','ออโรร่า','โรซาลี','คลาร่า','เฟย์','ดารา'],['แสงจันทร์','ดาวเหนือ','ปีกเงิน','ลมหนาว','หิมะแรก','รุ่งอรุณ','ใบไม้ผลิ','ฝนดาว','กุหลาบขาว']],
 healer:[['เซเรน่า','ลูเมีย','โนเอล','อลิส','ลิเลีย','ฟลอร่า','เอเลน','มารี','โคโค่','ยูริ','ฮินะ','ซากุระ','เบลล่า','แองเจล่า','ไอวี่','มิเรย์','เซซิล','ริน่า','มะลิ','พิม','อลิน','ดาริน','ขวัญ','เนเน่'],['แสงอรุณ','ดอกไม้ขาว','ใบไม้ผลิ','ฝนแสง','กลีบซากุระ','ปีกขาว','รุ่งเช้า','หิมะแรก','แสงดาว']],
 sword:[['คาเอล','เซน','เรย์','ไรเดน','เลออน','ไคโตะ','อาคิระ','โอริน','ไคล์','เอเดน','ฮายาเตะ','ซีค','ลูคัส','ไทกะ','ชิน','อัสลาน','เฟลิกซ์','ดันเต้','อัลวิน','เคนชิ','ราชัน','สิงหา','ภูผา','นที'],['สายฟ้า','ดาบเหล็ก','ลมกรด','พายุ','หมาป่าเงิน','มังกรฟ้า','เพลิงแดง','รัตติกาล','ดาวเหนือ']]}
const long_=v=>W.Intl&&Intl.Segmenter?[...new Intl.Segmenter('th').segment(v)].length:v.length,tidy=v=>String(v||'').trim().replace(/\s+/g,' ').normalize('NFC')
const fault=v=>[...v].length<2||long_(v)>14||v.length>24?'ตั้งชื่อยาว 2-14 ตัวอักษร':/^[\p{L}\p{M}\p{N} ._-]+$/u.test(v)?'':'ใช้ตัวอักษร ตัวเลข เว้นวรรค . _ - ได้'
function anyName(who,not){const [A,B]=CALL[who],any=L=>L[Math.floor(random()*L.length)];let v='';for(let i=0;i<40;i++){v=any(A)+(random()<.45?'':any(B));if(v!==not&&!fault(v))break}return v}
/* ---- things to put on: plain meshes on the head or the back, lit like the cloth ---- */
const WEAR_V='attribute vec4 paint;varying vec3 wN,wW;varying vec4 wC;void main(){wC=paint;vec4 w=modelMatrix*vec4(position,1.);wW=w.xyz;wN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}'
const WEAR_F=`varying vec3 wN,wW;varying vec4 wC;uniform vec3 lit,tA,tB,dHairA,dHairB;uniform float time,glass;
void main(){float k=wC.a*3.,metal=step(.5,k)*step(k,1.5),hair=step(1.5,k)*step(k,2.5),light=step(2.5,k);vec3 c=mix(wC.rgb,wC.rgb*mix(dHairB,dHairA,.12)*1.04,hair),n=normalize(wN),V=normalize(cameraPosition-wW);
 float t=dot(n,lit)*.5+.5,a=smoothstep(.50,.565,t),nv=abs(dot(n,V)),L=dot(c,vec3(.30,.59,.11));
 vec3 sh=c*mix(vec3(.54,.50,.70),vec3(.74,.72,.90),smoothstep(.18,.80,L)),hi=c*1.05;vec3 o=mix(sh,hi,a);
 vec3 r=reflect(-V,n);float s=.5+.5*dot(r,normalize(lit+vec3(0.,.35,0.)));vec3 m=c*mix(vec3(.50,.44,.52),vec3(1.16,1.12,1.02),smoothstep(.40,.64,s))+vec3(.60,.55,.42)*smoothstep(.90,.965,s);o=mix(o,m*mix(.84,1.,a),metal);
 o+=(c*.5+.06)*smoothstep(.52,.70,1.-nv)*smoothstep(.40,.80,.5+.5*dot(n,normalize(lit+vec3(0.,.6,0.))))*.45*(1.-light);o*=mix(tA,tB,a);
 float w=.5+.5*sin(time*2.1+wW.y*7.);o=mix(o,c*(.98+.09*w)+pow(1.-nv,2.)*mix(.10,.22,glass),light);float al=mix(1.,mix(.66,.97,clamp(dot(c,vec3(.33))*1.9-1.02+pow(1.-nv,2.)*.5,0.,1.)),light*glass);
 gl_FragColor=vec4(o,al);}`
// how a thing sits on him, whose hair is thicker: scale, up, forward, and how far it leans back
const HERFIT={wreath:[1.125,-.004,.004,-.05],crown:[1.04,.010,0,0],witch:[1.03,.004,0,0],halo:[1,.012,0,0],glasses:[.92,-.0028,-.0115,0]},FIT={cat:[1.10,.004,.004,0],hare:[1.12,.006,0,0],wreath:[1.17,-.012,.012,-.03],halo:[1.10,.004,0,0],crown:[1.12,.012,.008,0],horn:[1.16,-.006,.014,0],witch:[1.17,-.004,.006,-.02],glasses:[.955,-.002,-.0065,0],angel:[1.12,.02,-.004,0],night:[1.12,.02,-.004,0],fairy:[1.10,.02,-.004,0]}
class Wear{constructor(f){this.f=f;this.on={};this.t=random()*9;this.beat=0;this.u={lit:f.out.lit,tA:f.tA,tB:f.tB,dHairA:f.U.dHairA,dHairB:f.U.dHairB,time:{value:0},glass:{value:0}};const solid=new T.ShaderMaterial({uniforms:this.u,vertexShader:WEAR_V,fragmentShader:WEAR_F,side:T.DoubleSide}),glass=new T.ShaderMaterial({uniforms:{...this.u,glass:{value:1}},vertexShader:WEAR_V,fragmentShader:WEAR_F,side:T.DoubleSide,transparent:true,depthWrite:false});this.mat={solid,glass}}
 set(slot,k){const was=this.on[slot];if((was?was.k:'')===(k||''))return;if(was){for(const m of was.m)m.parent&&m.parent.remove(m);for(const m of was.own)m.dispose();delete this.on[slot]}const S=k&&open_().items[k];if(!S)return
  const f=this.f,b=f.bones[S.bone],i=f.out.model.skeleton.bones.indexOf(b);if(i<0)return;const inv=f.out.model.skeleton.boneInverses[i],o={k,m:[],own:[],inv,wing:S.wing},thin=k==='fairy',one=()=>{const m=new T.Mesh(S.g,thin?this.mat.glass:this.mat.solid);m.frustumCulled=false;m.matrixAutoUpdate=false;m.name='wear '+k;m.layers.mask=f.layers;if(thin)m.renderOrder=3;b.add(m);o.m.push(m);if(k!=='halo'&&!thin){const e=f.out.edge(m,k==='angel'?0x6d6a96:k==='glasses'?0x4a3218:0x1d1428);o.own.push(e.geometry,e.material)}return m}
  one();if(S.wing)one();const [s,up,fw,back]=(f.who==='sword'?FIT:HERFIT)[k]||[1,0,0,0];o.fit=new M4();
  if(S.wing)o.root=new M4().makeTranslation(S.wing[0],S.wing[1]+up,S.wing[2]+fw).scale(new V(s,s,s));else{o.fit.makeTranslation(0,1.563+up,-.010+fw).multiply(new M4().makeRotationX(back)).multiply(new M4().makeScale(s,s,s)).multiply(new M4().makeTranslation(0,-1.563,.010));o.m[0].matrix.copy(inv).multiply(o.fit)}
  this.on[slot]=o;this.frame(0)}
 frame(dt){this.t+=dt;this.u.time.value=this.t;this.beat=max(0,this.beat-dt);const t=this.t;for(const s in this.on){const o=this.on[s]
   if(o.wing){const quick=o.k==='fairy'?3.4:1.35,hard=this.beat>0?1.9:1,open=o.k==='angel'?.34:o.k==='night'?.30:.42,am=(o.k==='fairy'?.20:.13)*hard,a=t*quick*(this.beat>0?2.2:1);for(const [i,q] of [[0,1],[1,-1]]){const y=open+am*sin(a),z=.045*sin(a-.9)*hard;m0.makeTranslation(o.root.elements[12],o.root.elements[13],o.root.elements[14]);if(q<0)m1.makeScale(-1,1,1).multiply(m0);else m1.copy(m0);m1.multiply(m2.makeRotationY(y)).multiply(m2.makeRotationZ(z)).multiply(m2.makeScale(o.root.elements[0],o.root.elements[0],o.root.elements[0]));o.m[i].matrix.copy(o.inv).multiply(m1);o.m[i].matrixWorldNeedsUpdate=true}}
   else if(o.k==='halo'){m0.makeTranslation(0,.006*sin(t*1.5),0);o.m[0].matrix.copy(o.inv).multiply(o.fit).multiply(m0);o.m[0].matrixWorldNeedsUpdate=true}}}
 free(){for(const s in this.on)this.set(s,'');this.mat.solid.dispose();this.mat.glass.dispose()}}
const M4=T.Matrix4,m0=new M4(),m1=new M4(),m2=new M4()
/* ---- her clothes over his bones: called for the figure on the dais, for the one in the world, and for others there. g: her body, if there is one already ---- */
function change(out,bones,U,parts,far,g=body(parts,null,far)){const S=open_(),h=hang(bones,out.model.skeleton,S),sk=h.skeleton,m=out.model.material,ink=out.ink.material
 dye(m[0],'girl-body',U,true,false);dye(m[1],'girl-face',U,true,true)
 inked(ink[0],'girl-ink');inked(ink[1],'girl-ink1')
 if(!far)out.model.geometry=out.ink.geometry=g;const B=out.model.bindMatrix.clone();out.model.bind(sk,B);out.ink.bind(sk,B);return {geo:g,swing:h.swing,made:h.made,skeleton:sk}}
/* ---- one of those on the dais ---- */
class Figure{constructor(who,sun){const N=got.nodes;this.who=who;this.layers=1<<0|1<<9;const bones=this.bones=N.map((n,i)=>{const b=new T.Bone();b.name='b'+i;b.position.copy(n.p);b.quaternion.copy(n.q);return b});N.forEach((n,i)=>n.kids.forEach(j=>bones[i].add(bones[j])))
  const ids=this.ids=got.ids.slice(),out=this.out=VAN({T,data:got.van,bones,ids,light:got.light,drop:got.drop,sun});this.tA={value:new V(1,1,1)};this.tB={value:new V(1,1,1)};this.U=dyes(T)
  this.g=new T.Group();this.g.rotation.order='YXZ';this.g.add(out.model,out.ink);this.stand=new T.Group();this.stand.add(this.g)
  if(who==='archer'){this.parts={ribbon:1,wing:1,quiver:1,bow2:1};Object.assign(this,change(out,bones,this.U,this.parts))}
  else if(who==='healer'){Object.assign(this,change_h(out,bones,this.U,body_h(0)));this.lod=near=>{const g=body_h(near?0:1);if(out.model.geometry!==g)this.geo=out.model.geometry=out.ink.geometry=g}}
  else{this.geo=out.model.geometry=out.ink.geometry=his(out,this.U);if(got.blade){const s=this.sword=new T.Group();s.scale.set(.93,1.10,.95);s.add(got.blade.clone());s.children[0].visible=true;s.traverse(m=>{m.layers.mask=this.layers});this.g.add(s)}}
  bones[0].scale.setScalar(got.bones[0].scale.x||1.22);for(const m of [out.model,out.ink])m.layers.mask=this.layers
  this.soul=new got.AL.Alive({cls:who});this.wear=new Wear(this);if(who==='archer'){this.bow=new Bowman({bones,g:this.g,skeleton:out.model.skeleton,soul:this.soul,mask:this.layers,mat:this.wear.mat.solid});this.bow.join()}else if(who==='healer'){this.bow=new Caster({bones,g:this.g,skeleton:out.model.skeleton,soul:this.soul});this.bow.join()}if(this.bow)this.bow.onloose=(w,a,i,at)=>this.onshot&&this.onshot(this,at.clone(),w.D.clone(),a);this.move=null;this.spin=0;this.eye={x:0,y:1.4,z:4,w:2.4,far:14,face:'smile'};this.bladeQ=[0,0,0,1]
  this.I={x:0,y:0,z:0,yaw:0,speed:0,air:0,vy:0,act:false,down:false,hp:1,see:[this.eye],danger:null,friend:false,talking:false,strong:false,beat:9,wind:[.9,.35],windy:.8,blade:this.bladeQ,eye:null,ground:()=>0,pose:(L,hip)=>{for(let i=0;i<got.RIG.length;i++){const q=bones[got.RIG[i]].quaternion;L[i*4]=q.x;L[i*4+1]=q.y;L[i*4+2]=q.z;L[i*4+3]=q.w}const p=bones[32].position;hip[0]=p.x;hip[1]=p.y;hip[2]=p.z}}
  if(who==='healer')this.balls=hairballs(this,bones);
  if(who==='archer'){this.balls=[{b:0,o:new V(0,1.545,0),r:.098,at:new V()},{b:12,o:new V(0,1.30,-.055),r:.115,at:new V()},{b:12,o:new V(0,1.16,-.06),r:.120,at:new V()}];for(const o of this.balls){const i=out.model.skeleton.bones.indexOf(bones[o.b]);o.l=o.o.clone().applyMatrix4(out.model.skeleton.boneInverses[i])}}}
 light(a,b){this.out.tone(a,b);this.tA.value.copy(a);this.tB.value.copy(b)}
 dress(d){colour(this.U,this.who,d);this.wear.set('head',d.head);this.wear.set('back',d.back);if(this.who==='healer')this.kind=d.glow;if(this.who==='archer'){this.kind=d.bow;const p={[d.bow]:1};for(const [k] of EXTRA)if(d[k]&&!(k==='wing'&&d.head==='witch'))p[k]=1;this.bones[96].scale.setScalar(d.head==='witch'||d.head==='crown'?.001:1);const s=JSON.stringify(p);if(s!==this.said){this.said=s;body(p,this.geo)}}}
 // the eyes look at whoever stands before the glass
 seen(cam){v0.copy(cam.position);this.stand.updateWorldMatrix(true,false);this.stand.worldToLocal(v0);this.eye.x=v0.x;this.eye.y=v0.y;this.eye.z=v0.z}
 gaze(t){this.soul.look=this.eye;this.soul.lookT=t}
 play(k){const s=this.soul;if(k==='shoot'||k==='volley'||k==='bless'){this[k]();return}s.wait=8+random()*6;if(k==='turn'||!has(EM,k)){s.stop();s.begin(k)}else{s.gest=null;s.play(k)}}
 frame(dt){const {out:o,bones:b,soul:s,I}=this;o.armsBack();this.g.position.y=0;const go=this.move&&this.strike(dt),yaw=I.yaw;if(go){I.act=I.drawn=true;I.yaw=this.turn;I.beat=this.move.t;I.loft=this.lift>.03;this.g.position.y=this.lift;this.g.rotation.y=this.turn}else for(const i of this.ids){const n=got.nodes[i];if(n){b[i].quaternion.copy(n.q);b[i].position.copy(n.p)}}
  s.frame(dt,I);I.yaw=yaw;if(go)o.arms(s,got.RIG);else o.wear(s,got.RIG);this.g.rotation.y=go?this.turn:s.yaw+s.spinYaw;if(this.bow)this.bow.after(dt);o.frame(s);this.g.updateMatrixWorld(true)
  if(this.sword){this.sword.position.set(s.swP[0],s.swP[1],s.swP[2]);this.sword.quaternion.set(s.swQ[0],s.swQ[1],s.swQ[2],s.swQ[3]);this.bladeQ[0]=s.swQ[0];this.bladeQ[1]=s.swQ[1];this.bladeQ[2]=s.swQ[2];this.bladeQ[3]=s.swQ[3]}
  if(this.swing){for(const q of this.balls){const h=b[q.b];q.at.copy(q.l);h.localToWorld(q.at);q.r_=q.r}this.swing.step(dt,this.balls)}this.wear.frame(dt);s.events.length=0}
 // the quiet pose for a small picture, whatever he is busy with just then: on his own two feet, looked at from `turn`. again() puts everything back
 still(turn){const {out:o,bones:b,I,g}=this,J={...I,x:0,y:0,z:0,yaw:0,vy:0,air:0,loft:false,act:false,drawn:false,down:false,beat:9,see:[],eye:null,speed:0,windy:0,hp:1};o.armsBack();this.was_={y:g.position.y,r:g.rotation.y,b:b.map(n=>[n.position.clone(),n.quaternion.clone()])};let s=this.calm;if(!s){s=this.calm=new got.AL.Alive({cls:this.who});this.calmed=0;if(this.bow){const w=this.bow,own=w.soul;w.soul=s;w.join();w.soul=own}}
  s.wait=99;s.gest=s.emote=null;s.blink=0;s.blinkAt=99;s.look={x:sin(turn)*5,y:1.50,z:cos(turn)*5};s.lookT=9;s.yaw=s.spinYaw=0;if(!this.calmed){this.calmed=1;for(let i=0;i<24;i++)s.frame(1/30,J)}s.yaw=s.spinYaw=0;s.frame(1/60,J);for(const i of this.ids){const n=got.nodes[i];if(n){b[i].quaternion.copy(n.q);b[i].position.copy(n.p)}}
  g.position.y=0;g.rotation.y=I.yaw;o.wear(s,got.RIG);if(this.bow){const w=this.bow,own=w.soul,M=w.M;w.soul=s;w.M=null;w.after(0);w.soul=own;w.M=M;for(const q of this.swing.L)q.b.quaternion.copy(q.rest)}o.frame(s);if(this.sword){this.sword.position.set(s.swP[0],s.swP[1],s.swP[2]);this.sword.quaternion.set(s.swQ[0],s.swQ[1],s.swQ[2],s.swQ[3])}g.updateMatrixWorld(true)}
 again(){const w=this.was_,g=this.g;if(!w)return;this.was_=null;this.bones.forEach((n,i)=>{n.position.copy(w.b[i][0]);n.quaternion.copy(w.b[i][1])});g.position.y=w.y;g.rotation.y=w.r;this.out.frame(this.soul);g.updateMatrixWorld(true)}
 free(){this.wear.free();for(const m of [this.out.model,this.out.ink])for(const k of m.material)k.dispose();const k=this.out.model.skeleton;k.dispose&&k.dispose();if(this.bow)this.bow.free();this.stand.parent&&this.stand.parent.remove(this.stand)}}
const EM=[['greet'],['wave'],['dance'],['laugh'],['clap'],['joy'],['stretch']]
/* ---- the archer: how she carries her bow, and how she shoots ----
   Standing, walking, running and leaping are posed by the game (alive.js); just before it works out the arms it is told here where the hand with the bow belongs.
   The seven plain blows of the sword become seven shots: how long each lasts, what follows on what and how hard it hits stay the game's own numbers.
   w: the left wrist, p: which way the elbow looks, a: along the hand (that is where an arrow would go), m: out of the palm; metres, her own space (+x her left, +z ahead). s: how much it goes with the chest */
const CARRY={
 // the bow stands upright beside her, clear of her legs, its string towards her; the arm is bent and at ease
 rest:{w:[.305,1.020,.185],p:[.35,-.75,-.55],a:[.799,-.050,.599],m:[-.601,-.078,.795],s:.5},
 walk:{w:[.318,.852,.020],p:[.50,-.10,-1.0],a:[.36,-.82,.44],m:[-.86,-.12,.50],s:.4},
 run:{w:[.325,.860,-.105],p:[.62,.10,-1.0],a:[.22,-.93,.30],m:[-.95,-.17,.17],s:.35},
 air:{w:[.420,1.020,.050],p:[.50,-.50,-.70],a:[.74,-.52,.42],m:[-.60,-.10,.79],s:.6}}
// how she stands: tall, over her feet, the weight on her right leg, the left one free and a little ahead; and with danger near, side on to it as for a shot
const STANCE={hip:[-.020,-.010,.006],pel:[.010,-.05,-.050],sp:[0,-.02,.034],ch:[-.012,.05,.034],hd:[0,.02,-.028],fR:[-.072,0,-.036,-.16,0],fL:[.098,0,.036,.30,.03],kR:[-.12,0,1],kL:[-.06,0,1]},
 WATCH={hip:[-.010,-.044,0],pel:[.02,-.38,-.015],sp:[.01,-.12,.01],ch:[-.028,-.14,.01],hd:[-.02,.60,0],fR:[-.086,0,-.135,-.72,0],fL:[.080,0,.135,-.07,0],kR:[-.62,0,.78],kL:[-.06,0,1]},
 AKIMBO={R:[-.172,1.020,.000],Rp:[-1,.05,-.55],Ra:[.50,-.62,.42],Rb:[.62,.42,-.30],Rw:[.9],Rc:[.42,.30],Rs:[.6,0]}
const CLOSE={w:[.215,1.105,.245],a:[.42,-.34,.84],m:[-.80,-.42,.30],p:[.8,-.6,-.4]} // held close while she spins
const kB=(t,hip,pel,sp,ch,hd,o)=>({t,hip,pel,sp,ch,hd,Ra:[0,0,1],...o})
// the body of the seven shots, told the way combo.js tells the seven blows. arrows: when it is on the string, when it is drawn to the cheek, when it goes. up: how much the bow is held out at the mark (else it is close to her). tilt: how far the bow leans over. high: how much higher than the mark. arc: how far the arrow swings out on its way, to her right and up
const MARK=1.03 // where the arrows go in the room: past the glass, so that she is seen from the front
const T2=2*PI,N0=[[-.012,-.100,-.012],[.05,-.52,0],[.03,-.16,0],[.00,-.18,0],[-.06,.80,0]],N1=[[-.020,-.135,-.030],[.06,-.66,0],[.03,-.24,0],[.00,-.27,.01],[-.07,1.12,-.01]],N2=[[-.020,-.165,-.010],[.09,-.68,0],[.04,-.25,0],[.01,-.28,.01],[-.11,1.16,-.01]],N3=[[-.015,-.120,-.020],[.05,-.66,0],[.02,-.24,0],[-.01,-.27,.01],[-.06,1.12,-.01]],N5=[[-.015,-.150,-.020],[.08,-.66,0],[.04,-.24,0],[.01,-.27,0],[-.10,1.12,0]],N6=[[-.020,-.220,-.020],[.13,-.66,0],[.06,-.25,0],[.03,-.28,0],[-.18,1.14,0]]
const SHOTS={
 // 0  slowly, for the glass of the dressing room: an arrow over the shoulder, up with the bow, down into the draw, a breath, and gone
 s0:{dur:3.45,keys:[kB(0,STANCE.hip,STANCE.pel,STANCE.sp,STANCE.ch,STANCE.hd),
  kB(.42,[-.020,-.050,-.030],[.02,-.30,0],[-.02,-.14,.03],[-.09,-.22,.06],[.02,.50,-.05]),
  kB(.90,[-.010,-.080,-.018],[.06,-.58,0],[.05,-.20,.01],[.05,-.22,.02],[.10,.90,.02]),
  kB(1.26,[-.012,-.035,-.030],[-.02,-.66,0],[-.05,-.24,0],[-.13,-.28,.04],[.03,1.16,-.04]),
  kB(1.84,[-.040,-.070,-.050],[.00,-.80,.03],[-.03,-.32,.03],[-.10,-.42,.07],[.02,1.50,-.09]),
  kB(2.34,[-.044,-.072,-.056],[.00,-.82,.03],[-.04,-.32,.03],[-.12,-.44,.07],[.03,1.54,-.09]),
  kB(2.43,[-.020,-.062,-.012],[.01,-.74,.01],[-.02,-.28,.01],[-.08,-.34,.04],[.00,1.33,-.05]),
  kB(2.80,[-.020,-.050,-.022],[.02,-.68,0],[-.01,-.25,0],[-.07,-.29,.04],[-.01,1.14,-.05]),
  kB(3.45,STANCE.hip,STANCE.pel,STANCE.sp,STANCE.ch,STANCE.hd)],
  yaw:[[0,0],[.10,0],[.72,MARK],[2.72,MARK],[3.32,0],[3.45,0]],feet:{L:[{a:.14,b:.48,to:[.07,.20,-.30],h:.05},{a:2.84,b:3.16,to:[.112,.070,.30],h:.045}],R:[{a:.36,b:.72,to:[-.08,-.20,-.85],h:.045},{a:3.00,b:3.36,to:[-.074,-.040,-.20],h:.04}]},go:[[0,0],[3.45,0]],
  arrows:[{fetch:.48,nock:.92,pull:1.26,full:1.84,loose:2.36,big:1}],up:[[0,0],[.50,0],[.94,.50],[1.24,1],[2.82,1],[3.36,0]],tilt:[[0,.2],[.90,.55],[1.28,.16],[2.60,.16],[3.30,.5]],high:[[0,0],[.92,0],[1.26,.50],[1.78,0]],low:CARRY.rest,hit:[0]},
 // 1  up from her side, and away
 s1:{dur:.3583,next:'s2',keys:[kB(0,...N0),
  kB(.070,[-0.02,-0.155,-0.045],[0.08,-0.62,-0.01],[0.04,-0.22,0.025],[0.01,-0.26,0.05],[-0.09,1.04,0.055]),
  kB(.155,[-0.03,-0.12,-0.04],[0.02,-0.72,0.02],[-0.02,-0.28,0.045],[-0.07,-0.36,0.1],[-0.01,1.3,0.005]),
  kB(.178,[-0.03,-0.12,-0.04],[0.02,-0.73,0.02],[-0.02,-0.28,0.045],[-0.08,-0.37,0.1],[0,1.32,0.005]),
  kB(.212,[0,-0.105,0.025],[0.05,-0.64,0],[0.02,-0.22,0.025],[-0.01,-0.24,0.07],[-0.06,1.06,0.035]),
  kB(.290,[-0.015,-0.115,-0.01],[0.05,-0.64,0],[0.02,-0.22,0.025],[-0.02,-0.24,0.09],[-0.05,1.06,0.015]),kB(.3583,...N1)],
  feet:{L:[{a:0,b:.090,to:[.07,.24,-.30],h:.05}],R:[{a:.015,b:.105,to:[-.08,-.20,-.88],h:.03}]},go:[[0,0],[.3583,0]],arrows:[{nock:.070,full:.155,loose:.178,arc:[.55,.05]}],up:[[0,.55],[.09,1],[.3583,1]],tilt:[[0,.80],[.15,.74],[.3583,.80]],hit:[0]},
 // 2  lower, leaning away from the bow, the bow well over
 s2:{dur:.4167,next:'s3',keys:[kB(0,...N1),
  kB(.060,[-0.025,-0.215,-0.055],[0.11,-0.7,-0.01],[0.05,-0.26,0.045],[0.02,-0.3,0.09],[-0.14,1.2,0.099]),
  kB(.195,[-0.045,-0.225,-0.085],[0.06,-0.8,0.04],[0,-0.32,0.075],[-0.06,-0.4,0.16],[-0.03,1.46,0.009]),
  kB(.222,[-0.045,-0.225,-0.088],[0.06,-0.81,0.04],[0,-0.32,0.075],[-0.07,-0.41,0.16],[-0.02,1.48,0.009]),
  kB(.255,[-0.01,-0.195,0],[0.09,-0.7,0.01],[0.03,-0.25,0.055],[0,-0.28,0.12],[-0.08,1.18,0.059]),
  kB(.345,[-0.02,-0.17,-0.02],[0.08,-0.68,0],[0.03,-0.24,0.045],[-0.01,-0.27,0.13],[-0.07,1.14,0.069]),kB(.4167,...N2)],
  feet:{R:[{a:.000,b:.085,to:[-.10,-.34,-.95],h:.04}],L:[]},go:[[0,0],[.4167,0]],arrows:[{nock:.050,full:.190,loose:.222,arc:[-.62,.05]}],up:[[0,1],[.4167,1]],tilt:[[0,.80],[.18,1.02],[.30,.98],[.4167,.85]],hit:[0]},
 // 3  a lunge and one away; a spring back and another
 s3:{dur:.712,next:'s4',keys:[kB(0,...N2),
  kB(.050,[-0.015,-0.2,0.02],[0.12,-0.68,0],[0.05,-0.25,0.025],[0.02,-0.29,0.05],[-0.14,1.18,0.055]),
  kB(.135,[0.01,-0.235,0.105],[0.17,-0.72,0],[0.07,-0.29,0.025],[0,-0.37,0.07],[-0.18,1.34,0.035]),
  kB(.155,[0.01,-0.235,0.108],[0.17,-0.72,0],[0.07,-0.29,0.025],[-0.01,-0.38,0.07],[-0.17,1.35,0.035]),
  kB(.190,[0.02,-0.215,0.125],[0.18,-0.62,0],[0.07,-0.22,0.025],[0.02,-0.26,0.05],[-0.2,1.06,0.055]),
  kB(.265,[0,-0.075,-0.015],[0.02,-0.66,0.01],[-0.01,-0.24,0.025],[-0.05,-0.28,0.08],[0,1.16,0.025]),
  kB(.350,[-0.02,-0.165,-0.075],[0.06,-0.74,0.02],[0.01,-0.28,0.035],[-0.03,-0.34,0.09],[-0.03,1.32,0.005]),
  kB(.465,[-0.035,-0.135,-0.085],[0,-0.82,0.04],[-0.04,-0.32,0.055],[-0.11,-0.42,0.13],[0.04,1.5,-0.045]),
  kB(.495,[-0.036,-0.135,-0.088],[0,-0.83,0.04],[-0.04,-0.32,0.055],[-0.12,-0.43,0.13],[0.05,1.52,-0.045]),
  kB(.530,[-0.01,-0.115,-0.015],[0.03,-0.7,0.01],[0,-0.26,0.035],[-0.04,-0.28,0.08],[-0.02,1.2,0.015]),
  kB(.620,[-0.015,-0.118,-0.02],[0.04,-0.67,0],[0.01,-0.24,0.025],[-0.03,-0.26,0.09],[-0.04,1.12,0.015]),kB(.712,...N3)],
  feet:{L:[{a:0,b:.080,to:[.07,.46,-.22],h:.05},{a:.185,b:.335,to:[.06,.15,-.32],h:.12}],R:[{a:.02,b:.10,to:[-.09,-.26,-.90],h:.03},{a:.200,b:.350,to:[-.09,-.36,-.95],h:.10}]},rise:[[.190,0],[.265,.09],[.340,0]],go:[[0,0],[.10,.10],[.19,.10],[.34,-.10],[.712,-.10]],
  arrows:[{nock:.045,full:.135,loose:.155,arc:[.55,.10]},{nock:.275,full:.460,loose:.495,quick:1,arc:[-.55,.16]}],up:[[0,1],[.17,1],[.25,.72],[.34,1],[.712,1]],tilt:[[0,.85],[.14,.62],[.30,.80],[.46,.74],[.712,.80]],hit:[0,1]},
 // 4  once round on her toes, hair and skirt flying, and from the turn into the draw
 s4:{dur:.5333,next:'s5',keys:[kB(0,...N3),
  kB(.055,[-0.01,-0.19,-0.005],[0.09,-0.38,0],[0.04,-0.08,0.025],[0.02,-0.06,0.05],[-0.08,0.42,0.055]),
  kB(.140,[0,-0.06,0],[0.01,-0.26,0.05],[-0.01,-0.16,0.065],[-0.05,-0.22,0.1],[0,-0.42,0.075]),
  kB(.225,[0,-0.05,0],[0,-0.44,0.04],[-0.03,-0.22,0.055],[-0.07,-0.3,0.1],[0.02,0.5,0.035]),
  kB(.305,[-0.03,-0.15,-0.05],[0.03,-0.78,0.03],[-0.01,-0.3,0.055],[-0.08,-0.4,0.12],[0,1.44,-0.025]),
  kB(.338,[-0.032,-0.15,-0.056],[0.03,-0.79,0.03],[-0.01,-0.31,0.055],[-0.09,-0.41,0.12],[0.01,1.47,-0.025]),
  kB(.372,[0,-0.13,0.02],[0.06,-0.66,0],[0.02,-0.24,0.025],[-0.01,-0.26,0.07],[-0.05,1.1,0.035]),
  kB(.450,[-0.012,-0.122,-0.01],[0.05,-0.65,0],[0.02,-0.23,0.025],[-0.02,-0.25,0.09],[-0.05,1.08,0.025]),kB(.5333,...N3)],
  yaw:[[0,0],[.045,.10],[.100,-1.10],[.170,-3.45],[.230,-5.35],[.280,-6.18],[.305,-T2],[.5333,-T2]],rise:[[.065,0],[.160,.15],[.265,0]],
  feet:{L:[{a:.055,b:.160,to:[.10,.06,.10,.16],h:0,air:1},{a:.160,b:.275,to:[.06,.28,-.28,0],h:0}],R:[{a:.065,b:.170,to:[-.09,-.08,-.20,.12],h:0,air:1},{a:.170,b:.270,to:[-.09,-.28,-.92,0],h:0}]},go:[[0,0],[.06,0],[.28,.16],[.5333,.16]],
  arrows:[{nock:.030,full:.300,loose:.338,late:.62,arc:[.36,.48]}],up:[[0,1],[.055,.25],[.200,.10],[.285,1],[.5333,1]],tilt:[[0,.80],[.15,1.1],[.30,.62],[.5333,.75]],hit:[0]},
 // 5  tall: the bow goes up to the sky and comes down as she opens it
 s5:{dur:.512,next:'s6',keys:[kB(0,...N3),
  kB(.095,[-0.01,-0.04,-0.03],[-0.03,-0.6,0],[-0.06,-0.24,0.01],[-0.15,-0.28,0.07],[0.1,1.12,-0.028]),
  kB(.200,[-0.02,-0.05,-0.04],[-0.03,-0.7,0.01],[-0.06,-0.28,0.02],[-0.13,-0.35,0.08],[0.07,1.3,-0.048]),
  kB(.290,[-0.03,-0.07,-0.045],[-0.01,-0.8,0.03],[-0.04,-0.32,0.04],[-0.1,-0.42,0.09],[0.02,1.5,-0.068]),
  kB(.330,[-0.032,-0.072,-0.05],[-0.01,-0.81,0.03],[-0.04,-0.32,0.04],[-0.11,-0.43,0.09],[0.03,1.52,-0.068]),
  kB(.365,[0,-0.07,0.012],[0.03,-0.68,0],[0,-0.25,0.01],[-0.03,-0.27,0.05],[-0.03,1.14,-0.008]),
  kB(.440,[-0.01,-0.095,-0.01],[0.05,-0.66,0],[0.02,-0.24,0.01],[-0.02,-0.26,0.05],[-0.05,1.1,-0.008]),kB(.512,...N5)],
  feet:{R:[{a:0,b:.100,to:[-.07,-.17,-.92],h:.04}],L:[{a:.050,b:.165,to:[.05,.18,-.30],h:.04}]},go:[[0,0],[.512,0]],arrows:[{nock:.045,full:.285,loose:.330,arc:[-.14,.85]}],up:[[0,1],[.512,1]],tilt:[[0,.75],[.12,.40],[.28,.30],[.40,.34],[.512,.70]],high:[[0,0],[.110,.72],[.170,.62],[.275,0],[.512,0]],hit:[0]},
 // 6  off the ground, and down at them
 s6:{dur:.4833,next:'s7',keys:[kB(0,...N5),
  kB(.065,[-0.01,-0.31,-0.03],[0.22,-0.62,0],[0.1,-0.24,0.05],[0.06,-0.28,0.1],[-0.28,1.06,0.11]),
  kB(.120,[0,-0.01,0.03],[-0.02,-0.66,0.02],[-0.04,-0.26,0.06],[-0.1,-0.3,0.14],[0.02,1.2,0.07]),
  kB(.235,[0,0,-0.02],[0.12,-0.84,0.06],[0.06,-0.32,0.09],[-0.04,-0.42,0.18],[-0.12,1.52,0.03]),
  kB(.280,[0,0,-0.024],[0.12,-0.85,0.06],[0.06,-0.32,0.09],[-0.05,-0.43,0.18],[-0.11,1.54,0.03]),
  kB(.318,[0,0,0.02],[0.16,-0.7,0.02],[0.07,-0.26,0.06],[0.02,-0.28,0.13],[-0.2,1.18,0.08]),
  kB(.420,[-0.02,-0.27,0],[0.18,-0.64,0],[0.08,-0.24,0.05],[0.05,-0.27,0.1],[-0.24,1.1,0.11]),kB(.4833,...N6)],
  feet:{L:[{a:.070,b:.190,to:[.10,.16,.05,.46],h:0,air:1},{a:.190,b:.300,to:[.10,.20,.05,.44],h:0,air:1},{a:.300,b:.415,to:[.07,.30,-.25,0],h:0}],R:[{a:.070,b:.190,to:[-.10,-.34,-.45,.30],h:0,air:1},{a:.190,b:.300,to:[-.12,-.46,-.45,.38],h:0,air:1},{a:.300,b:.420,to:[-.09,-.26,-.92,0],h:0}]},rise:[[.070,0],[.250,.44],[.415,0]],go:[[0,0],[.07,0],[.415,.14],[.4833,.14]],
  arrows:[{nock:.050,full:.235,loose:.280,arc:[.62,-.12]}],up:[[0,1],[.4833,1]],tilt:[[0,.70],[.22,1.05],[.4833,.80]],hit:[0]},
 // 7  her feet dig in, all the way back, light runs together on the arrow, and it throws her back
 s7:{dur:.939,next:'s1',keys:[kB(0,...N6),
  kB(.095,[-0.02,-0.25,-0.04],[0.1,-0.7,0],[0.05,-0.26,0.02],[0.02,-0.3,0.04],[-0.15,1.2,0.044]),
  kB(.320,[-0.06,-0.29,-0.11],[0.04,-0.86,0.05],[-0.03,-0.34,0.06],[-0.12,-0.45,0.13],[0.05,1.6,-0.076]),
  kB(.488,[-0.066,-0.305,-0.122],[0.03,-0.87,0.05],[-0.04,-0.34,0.06],[-0.14,-0.46,0.13],[0.07,1.62,-0.076]),
  kB(.530,[-0.02,-0.25,-0.13],[-0.04,-0.72,0],[-0.06,-0.26,0.02],[-0.16,-0.3,0.06],[0.14,1.2,0.024]),
  kB(.640,[-0.02,-0.235,-0.095],[0.02,-0.7,0],[-0.02,-0.25,0.02],[-0.09,-0.28,0.06],[0.03,1.16,0.024]),
  kB(.780,[-0.015,-0.18,-0.05],[0.04,-0.62,0],[0.01,-0.21,0.02],[-0.04,-0.23,0.06],[-0.02,1,0.024]),kB(.939,...N0)],
  feet:{L:[{a:0,b:.095,to:[.10,.40,-.22],h:.06},{a:.490,b:.640,to:[.09,.34,-.22],h:0},{a:.780,b:.900,to:[.08,.22,-.25],h:.03}],R:[{a:.02,b:.125,to:[-.12,-.42,-.95],h:.05},{a:.490,b:.640,to:[-.12,-.34,-.95],h:0},{a:.700,b:.820,to:[-.10,-.20,-.85],h:.04}]},go:[[0,0],[.488,0],[.620,-.32],[.939,-.32]],
  arrows:[{nock:.055,full:.320,loose:.488,big:1}],up:[[0,1],[.70,1],[.90,.45],[.939,.40]],tilt:[[0,.80],[.30,.44],[.60,.44],[.939,.70]],hit:[0]}}
/* ---- the four skills, wide ones. plain: no sign stands before the bow. ways: where an arrow goes, seen from her, if not at the mark ---- */
Object.assign(SHOTS,{
 // พัดศร  a spring back off both feet; a fan of arrows from the air, and a wider one while she slides to a stand
 k1:{dur:.96,plain:1,keys:[kB(0,...N0),
  kB(.105,[-.010,-.330,.050],[.30,-.40,0],[.14,-.16,0],[.10,-.18,0],[-.42,.72,.02]),
  kB(.180,[0,-.060,-.080],[-.10,-.52,0],[-.10,-.20,0],[-.14,-.22,.03],[.20,.94,.02]),
  kB(.290,[0,0,-.040],[-.16,-.78,.03],[-.10,-.30,.04],[-.16,-.42,.12],[.24,1.46,-.02]),
  kB(.350,[0,0,-.044],[-.16,-.79,.03],[-.10,-.30,.04],[-.17,-.43,.12],[.25,1.48,-.02]),
  kB(.395,[0,0,-.080],[-.24,-.62,0],[-.14,-.22,.01],[-.20,-.24,.06],[.34,1.06,.03]),
  kB(.520,[-.010,-.260,-.060],[.12,-.66,0],[.05,-.25,.02],[.02,-.28,.04],[-.16,1.14,.03]),
  kB(.660,[-.030,-.330,-.100],[.08,-.84,.04],[.01,-.33,.05],[-.06,-.44,.13],[-.02,1.56,-.04]),
  kB(.705,[-.034,-.335,-.106],[.08,-.85,.04],[.01,-.33,.05],[-.07,-.45,.13],[-.01,1.58,-.04]),
  kB(.745,[0,-.280,-.010],[.06,-.66,0],[.02,-.24,.02],[-.03,-.26,.07],[-.05,1.10,.03]),
  kB(.850,[-.012,-.170,-.012],[.06,-.60,0],[.03,-.20,0],[.00,-.22,.04],[-.07,.98,.02]),kB(.96,...N0)],
  feet:{L:[{a:.012,b:.095,to:[.10,.20,-.30],h:.03},{a:.135,b:.300,to:[.09,.26,-.10,.24],h:0,air:1},{a:.300,b:.420,to:[.10,.30,-.10,.20],h:0,air:1},{a:.420,b:.520,to:[.10,.36,-.25,0],h:0},{a:.800,b:.920,to:[.08,.20,-.25],h:.03}],
   R:[{a:.030,b:.110,to:[-.10,-.16,-.80],h:.03},{a:.150,b:.300,to:[-.11,-.30,-.40,.38],h:0,air:1},{a:.300,b:.420,to:[-.11,-.34,-.50,.26],h:0,air:1},{a:.420,b:.505,to:[-.11,-.42,-.95,0],h:0},{a:.770,b:.880,to:[-.09,-.19,-.85],h:.03}]},
  rise:[[.130,0],[.300,.62],[.505,0]],go:[[0,0],[.130,0],[.300,-1.85],[.505,-2.95],[.700,-3.40],[.96,-3.40]],
  arrows:[{nock:.060,full:.300,loose:.352,fan:0},{nock:.500,full:.665,loose:.708,quick:1,fan:1}],up:[[0,.50],[.09,.55],[.20,1],[.80,1],[.94,.45]],tilt:[[0,.80],[.28,1.02],[.50,.90],[.66,1.0],[.96,.70]],hit:[0,0]},
 // เวียนทุ่ง  up on her toes and round, twice, and every beat of it lets arrows go; then low, both arms flung open
 k2:{dur:1.10,plain:1,ways:t=>t<.70?SPINWAY:null,keys:[kB(0,...N0),
  kB(.085,[-.010,-.250,-.010],[.16,-.30,0],[.08,-.06,0],[.05,-.04,0],[-.18,.40,0]),
  kB(.165,[0,-.070,0],[.03,-.62,.02],[.00,-.24,.02],[-.04,-.30,.05],[-.02,1.16,.02]),
  kB(.420,[0,-.045,0],[.02,-.64,.03],[-.01,-.24,.03],[-.05,-.31,.06],[-.01,1.19,.02]),
  kB(.640,[0,-.060,0],[.04,-.62,.02],[.01,-.23,.02],[-.03,-.28,.05],[-.03,1.12,.02]),
  kB(.745,[-.010,-.260,-.030],[.14,-.70,0],[.07,-.27,.01],[.04,-.32,.02],[-.18,1.26,.02]),
  kB(.800,[-.014,-.300,-.040],[.14,-.78,.02],[.05,-.31,.03],[.00,-.40,.06],[-.14,1.46,-.01]),
  kB(.850,[.000,-.330,.020],[.06,-.40,0],[-.02,-.12,0],[-.14,-.12,.02],[.06,.62,.02]),
  kB(.970,[-.004,-.290,.010],[.08,-.44,0],[.00,-.13,0],[-.10,-.14,.02],[-.02,.68,.02]),kB(1.10,...N0)],
  yaw:[[0,0],[.085,.30],[.120,.02],[.180,-1.00],[.600,-10.80],[.690,-12.42],[.730,-2*T2],[1.10,-2*T2]],rise:[[.095,0],[.300,.17],[.480,.17],[.700,0]],
  feet:{L:[{a:0,b:.080,to:[.13,.10,.10],h:.03},{a:.100,b:.215,to:[.06,.05,.08,.13],h:0,air:1},{a:.215,b:.560,to:[.05,.03,.06,.15],h:0,air:1},{a:.560,b:.700,to:[.17,.36,-.10,0],h:0},{a:.960,b:1.070,to:[.08,.20,-.25],h:.04}],
   R:[{a:.015,b:.085,to:[-.12,-.10,-.50],h:.03},{a:.105,b:.215,to:[-.07,-.18,-.30,.34],h:0,air:1},{a:.215,b:.560,to:[-.07,-.22,-.30,.40],h:0,air:1},{a:.560,b:.705,to:[-.20,-.30,-1.00,0],h:0},{a:.930,b:1.040,to:[-.09,-.19,-.85],h:.04}]},go:[[0,0],[1.10,0]],
  arrows:[0,1,2,3,4,5].map(i=>({nock:.125+i*.093-.040,full:.125+i*.093+.012,loose:.125+i*.093+.024,quick:1,whirl:i})).concat([{nock:.700,full:.790,loose:.816,quick:1,last:1}]),up:[[0,.55],[.13,1],[.86,1],[1.04,.45]],tilt:[[0,.80],[.16,1.22],[.66,1.22],[.78,.70],[1.10,.70]],hit:[0]},
 // ดิ่งฟ้า  over backwards into the sky, arrow upon arrow down on them, and the great one after
 k3:{dur:1.58,plain:1,keys:[kB(0,...N0),
  kB(.115,[-.010,-.380,.010],[.34,-.36,0],[.16,-.12,0],[.11,-.12,0],[-.40,.56,.02]),
  kB(.190,[0,-.020,.020],[-.06,-.20,0],[-.10,-.06,0],[-.18,-.04,0],[.10,.30,0]),
  kB(.300,[0,.010,0],[.10,-.14,0],[.08,-.06,0],[.06,-.04,0],[.00,.20,0]),
  kB(.440,[0,0,0],[.12,-.40,.02],[.06,-.16,.02],[.02,-.20,.04],[-.10,.76,.02]),
  kB(.560,[0,0,-.010],[.20,-.72,.05],[.09,-.28,.06],[.02,-.36,.12],[-.24,1.32,.04]),
  kB(.980,[0,0,-.010],[.22,-.74,.05],[.10,-.28,.06],[.02,-.37,.12],[-.26,1.36,.04]),
  kB(1.110,[0,0,-.030],[.16,-.88,.07],[.06,-.34,.08],[-.05,-.46,.17],[-.16,1.62,.00]),
  kB(1.165,[0,0,-.034],[.16,-.89,.07],[.06,-.34,.08],[-.06,-.47,.17],[-.15,1.64,.00]),
  kB(1.205,[0,.01,-.050],[.04,-.70,.02],[-.02,-.25,.03],[-.10,-.28,.08],[.00,1.18,.06]),
  kB(1.330,[0,-.030,0],[.14,-.52,0],[.06,-.18,.01],[.02,-.20,.03],[-.16,.88,.02]),
  kB(1.420,[-.010,-.400,.020],[.36,-.50,0],[.16,-.18,0],[.11,-.20,0],[-.42,.86,.02]),
  kB(1.500,[-.010,-.300,.000],[.24,-.52,0],[.11,-.17,0],[.07,-.19,0],[-.28,.84,.01]),kB(1.58,...N0)],
  tumble:[[0,0],[.185,0],[.235,-.55],[.315,-3.00],[.390,-5.45],[.440,-T2],[1.58,-T2]],
  feet:{L:[{a:0,b:.085,to:[.11,.16,-.10],h:.03},{a:.170,b:.270,to:[.10,.12,.05,.44],h:0,air:1},{a:.270,b:.400,to:[.10,.12,.05,.46],h:0,air:1},{a:.400,b:.560,to:[.10,.24,.00,.34],h:0,air:1},{a:.560,b:1.150,to:[.10,.26,.00,.38],h:0,air:1},{a:1.150,b:1.300,to:[.11,.10,-.05,.16],h:0,air:1},{a:1.300,b:1.400,to:[.13,.26,-.15,0],h:0},{a:1.460,b:1.560,to:[.08,.20,-.25],h:.03}],
   R:[{a:.015,b:.100,to:[-.12,-.14,-.70],h:.03},{a:.170,b:.270,to:[-.10,-.04,-.10,.42],h:0,air:1},{a:.270,b:.400,to:[-.10,.02,-.10,.46],h:0,air:1},{a:.400,b:.560,to:[-.11,-.34,-.30,.22],h:0,air:1},{a:.560,b:1.150,to:[-.11,-.42,-.35,.26],h:0,air:1},{a:1.150,b:1.300,to:[-.12,-.26,-.50,.14],h:0,air:1},{a:1.300,b:1.405,to:[-.14,-.24,-.80,0],h:0},{a:1.440,b:1.550,to:[-.09,-.19,-.85],h:.03}]},
  rise:[[.160,0],[.440,1.70],[.760,1.95],[1.165,2.02],[1.225,2.05],[1.400,0]],go:[[0,0],[1.58,0]],
  arrows:[...[0,1,2,3].map(i=>({nock:.500+i*.125-(i?.066:.03),full:.500+i*.125+.036,loose:.500+i*.125+.056,quick:1,dive:i})),{nock:.985,full:1.110,loose:1.168,quick:1,big:1,star:1}],up:[[0,.50],[.16,.10],[.38,.10],[.49,1],[1.24,1],[1.40,.45],[1.58,.40]],tilt:[[0,.80],[.48,1.0],[1.12,.86],[1.58,.70]],hit:[0]},
 // ฝนศร  her feet apart, the bow up at the sky, everything into one arrow; then she lowers the bow and watches it rain
 k4:{dur:1.34,plain:1,keys:[kB(0,...N0),
  kB(.130,[-.012,-.190,.010],[.14,-.50,0],[.07,-.17,0],[.05,-.18,0],[-.18,.80,.02]),
  kB(.300,[-.018,-.070,-.030],[-.08,-.62,0],[-.10,-.24,0],[-.18,-.28,.04],[-.06,1.12,.10]),
  kB(.520,[-.036,-.110,-.060],[-.10,-.80,.03],[-.12,-.32,.04],[-.24,-.42,.09],[-.10,1.48,.14]),
  kB(.660,[-.040,-.120,-.066],[-.10,-.82,.03],[-.12,-.33,.04],[-.26,-.44,.09],[-.10,1.52,.14]),
  kB(.705,[-.010,-.230,.010],[-.02,-.68,0],[-.06,-.25,.01],[-.16,-.28,.05],[-.12,1.16,.10]),
  kB(.840,[-.014,-.120,-.018],[.00,-.64,0],[-.03,-.23,0],[-.10,-.26,.04],[-.08,1.08,.05]),
  kB(1.060,[-.014,-.090,-.020],[.02,-.52,0],[-.01,-.18,0],[-.06,-.20,.03],[-.04,.88,.01]),kB(1.34,...N0)],
  feet:{L:[{a:.020,b:.140,to:[.12,.30,-.25],h:.05},{a:.980,b:1.120,to:[.08,.20,-.25],h:.03}],R:[{a:.060,b:.190,to:[-.12,-.30,-.95],h:.04},{a:1.090,b:1.230,to:[-.09,-.19,-.85],h:.03}]},go:[[0,0],[1.34,0]],
  arrows:[{nock:.100,pull:.230,full:.530,loose:.668,big:1,sky:1}],up:[[0,.50],[.12,.45],[.28,1],[.90,1],[1.20,.40],[1.34,.40]],tilt:[[0,.70],[.30,.30],[.80,.30],[1.20,.60]],high:[[0,0],[.10,.20],[.34,1.08],[.72,1.08],[.98,.10],[1.10,0]],hit:[0]}})
const SPINWAY=new V(0,-.05,1)
for(const k in SHOTS){const M=SHOTS[k];M.cut=[[M.arrows[0].loose,M.arrows[0].loose+.05]];M.step=0}
const LIKE={c1:'s1',c2:'s2',c3:'s3',c4:'s4',c5:'s5',c6:'s6',c7:'s7',rush:'k1',sweep:'k2',lift:'k3',burst:'k4'}
const curve=(K,t)=>{if(!K)return 0;if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0])return mix(K[i-1][1],K[i][1],ease((t-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[K.length-1][1]}
// a smooth way through places: [when, where]
function way(K,t,o){const n=K.length;if(t<=K[0][0])return o.copy(K[0][1]);if(t>=K[n-1][0])return o.copy(K[n-1][1]);let i=0;while(K[i+1][0]<=t)i++;const a=K[i],b=K[i+1],w=b[0]-a[0],u=(t-a[0])/w,p=K[i-1],q=K[i+2],u2=u*u,u3=u2*u,m=(k,j)=>j[k];
 for(const k of 'xyz'){const m0=p?(b[1][k]-p[1][k])/(b[0]-p[0]):0,m1=q?(q[1][k]-a[1][k])/(q[0]-a[0]):0;o[k]=(2*u3-3*u2+1)*a[1][k]+(3*u2-2*u3)*b[1][k]+(u3-2*u2+u)*w*m0+(u3-u2)*w*m1}return o}
/* ---- her two arms, the string and the arrow. One of these for the figure in the room, one for the hero in the world ---- */
const UPW=new V(0,1,0),b0=new V(),b1=new V(),b2=new V(),bq=new Q()
// the arrow points at the ground ahead of her, a little to her left; seen from behind her the bow is held farther out, so that she does not hide it
const READY={D:new V(.43,-.37,.82).normalize(),G:new V(.03,-.245,.350),D2:new V(.68,-.30,.67).normalize(),G2:new V(.185,-.205,.275)},READYPOLE=new V(-1,.10,-.35)
const AIM={e:[.86,0,.28,0],i:.98,b:[-.70,.35,.05,.45],m:[.76,0,.10,0]} // her face while she aims: quiet, everything in the eyes
class Bowman{
 // bones, g: the space she stands in, skeleton: hers, soul: what moves her, mask and mat: how her arrow is drawn
 constructor(o){Object.assign(this,o);const b=this.bones,g=this.g,ax=got.van.axes,sk=this.skeleton,inv=this.inv=i=>sk.boneInverses[sk.bones.indexOf(b[i])],B=SHAPE.bow;this.L=makeArm(T,b,g,ax,true);this.R=makeArm(T,b,g,ax,false);if(got.AL.FACE&&!got.AL.FACE.aim)got.AL.FACE.aim=AIM
  this.socket=sk.bones[sk.bones.length-1]
  this.handAxes=[2,8].map(i=>new V(...ax[i][0]).transformDirection(inv(i)))
  this.wristDelta=new Q();this.wristParent=new Q();this.fore=new V();this.forward=new V();this.tmpPos=new V()
  const basis=new M4().makeBasis(new V(...B.x),new V(...B.y),new V(...B.z))
  const back=new M4().makeBasis(new V(0,0,-1),new V(.64,.768375,0),new V(.768375,-.64,0))
  this.sling=inv(12).clone().multiply(back.setPosition(.012,1.113,-.273)).multiply(basis.setPosition(...B.hold).invert()).multiply(inv(2).clone().invert())
  this.slingQ=new Q().setFromRotationMatrix(this.sling).normalize()
  this.slingP=new V(.012,1.113,-.273).applyMatrix4(inv(12))
  this.returnTime=0;this.rackPos=new V();this.rackQ=new Q();
  this.grip=new V(...B.hold).applyMatrix4(inv(2));this.nock0=b[97].position.clone();const p8=new V().setFromMatrixPosition(inv(8).clone().invert()),[al,pl]=ax[8].map(v=>new V(...v));this.held=p8.addScaledVector(al,.092).addScaledVector(pl,.008).applyMatrix4(inv(8))
  g.updateMatrixWorld(true);const P=i=>at_(b[i],g);this.arm=P(4).distanceTo(P(3))+P(3).distanceTo(P(2));this.chest0=new Q().setFromRotationMatrix(inv(12));this.head0=new Q().setFromRotationMatrix(inv(0)) // from her space at rest into the chest, and into the head
  // the game describes a hand that holds a sword by the blade: which blade belongs to a hand that lies like this
  const M=new M4(),H=new M4().makeBasis(al,pl.clone().addScaledVector(al,-pl.dot(al)).normalize(),new V().crossVectors(al,pl).normalize()).transpose(),W8=new M4().extractRotation(inv(8).clone().invert());M.multiplyMatrices(H,W8).multiply(new M4().makeRotationFromQuaternion(new Q(...(got.grip||[.628461,.777475,-.014978,-.018572]))));this.K=M
  this.clock=0;this.last=-9;this.since=9;this.M=null;this.t=0;this.on=false;this.ready=0;this.hand=0;this.D=new V(0,0,1);this.top=new V(0,1,0);this.dir=new V(0,-1,0);this.sing=9;this.gone=0;this.grasp=[.3,.3];this.run=0;this.hip=0;this.n=new V();this.rest=new V();this.gripAt=new V();this.lean=this.leanTo=0}
 chest(v,o=new V()){return this.g.worldToLocal(this.bones[12].localToWorld(o.copy(v).applyMatrix4(this.inv(12))))}
 turned(v,o=new V()){this.bones[12].getWorldQuaternion(bq);this.g.getWorldQuaternion(q0).invert().multiply(bq).multiply(this.chest0);return o.copy(v).applyQuaternion(q0)}
 bladeOf(al,pl){const a=al.clone().normalize(),p=pl.clone().addScaledVector(a,-pl.dot(a)).normalize(),t=new V().crossVectors(a,p),e=this.K.elements,c=i=>new V().addScaledVector(a,e[i*4]).addScaledVector(p,e[i*4+1]).addScaledVector(t,e[i*4+2]);return [c(1),c(0)]}
 // the game asks while it works out how she stands, walks or leaps. Given back: how to leave her alone again
 join(){const me=this,o=this.soul,P=Object.getPrototypeOf(o);let bad=0;const safe=f=>{if(bad<4)try{f()}catch(e){if(!bad++)oops(e)}}
  o.frame=function(dt,I){
   if(!I.act && this.sword==='hand' && !me.sword){this.sword='back';this.armedT=this.sheath=this.draw=0;this.guard.x=this.guard.v=0}
   return P.frame.call(this,dt,I)
  }
  o.idle=function(dt,I,c,tired){const f=P.idle.call(this,dt,I,c,tired);safe(()=>me.stand(this,dt,I,c));return f};const face=P.feelFace;if(face)o.feelFace=function(dt,I,ex,tired){return face.call(this,dt,I,me.look(this,ex),tired)};o.breathe=function(dt,B,tired){safe(()=>me.carry(this,dt,B,this.c));return P.breathe.call(this,dt,B,tired)};return()=>{delete o.frame;delete o.idle;delete o.breathe;delete o.feelFace}}
 // she does not shout as he does with the sword: eyes on the mark, and only the last arrow takes a breath with it
 look(o,ex){const M=o===this.soul&&o.mode==='act'&&this.M;if(!M)return ex;const t=this.t,b=M.arrows.find(a=>a.big);return b&&t>b.loose&&t<b.loose+.30?'shout':b&&t>b.nock&&t<=b.loose?'grim':'aim'}
 // is the bow in her hand? Not while she dances, sits or lies there
 holds(o){const e=o.emote&&o.emote.id,m=o.mode;return !this.sword&&(m==='act'||(m==='stand'||m==='move'||m==='air')&&(!e||e==='wave'||e==='greet'))}
 stand(o,dt,I,c){const CH=got.AL.CH,S0=got.AL.STAND.archer,gu=clamp(o.guard.x),go=(v,to,r)=>v+(to-v)*(1-exp(-r*dt)),e=o.emote&&o.emote.id
  if(!e&&!o.gest&&!o.sheath&&o.gw<.05&&o.weary.x<.1){
   const relaxed=got.AL.STAND.sword
   for(const n of ['L','Lp','La','Lb','Lc','Lw','Ls']){
    const j=CH[n][0],src=S0[n]||[]
    for(let i=0;i<src.length;i++)c[j+i]+=((relaxed[n]?.[i]||0)-src[i])*(1-gu)
   }
  }
  this.pose_=go(this.pose_===undefined?1:this.pose_,e&&e!=='wave'&&e!=='greet'||o.weary.x>.3?0:1,5)
  const k=this.pose_;for(const n in STANCE){const i=CH[n][0],a=STANCE[n],b=S0[n]||[],w=WATCH[n];for(let j=0;j<a.length;j++){c[i+j]+=(a[j]-(b[j]||0))*k*(1-gu);c[i+j]+=(w[j]-c[i+j])*gu}}if(gu)c[CH.hip[0]+1]+=.006*sin(o.time*6)*gu
  // now and then a hand on her hip
  const idle=!e&&!o.gest&&o.gw<.05&&!o.sheath&&gu<.05&&o.weary.x<.1&&!o.landing;this.wait_=(this.wait_===undefined?2.2:this.wait_)-dt;if(this.wait_<0){this.akimbo=!this.akimbo;this.wait_=this.akimbo?9+9*random():5+6*random()}
  const hip=this.hip=go(this.hip,idle&&this.akimbo?1:0,idle?3.4:8);if(hip>.004){const u=ease(hip);for(const n in AKIMBO){const i=CH[n][0];AKIMBO[n].forEach((v,j)=>c[i+j]+=(v-c[i+j])*(n==='R'||n==='Rw'||n==='Rc'||n==='Rs'||n==='Rp'?u:c[CH.Rw[0]]<.02||hip>.3?1:u))}}}
 carry(o,dt,B,c){const m=o.mode;if(!this.holds(o)||m!=='act')return;const CH=got.AL.CH,iL=CH.L[0],iR=CH.R[0],X=B.X,gu=m==='stand'?clamp(o.guard.x):0
  let k=CARRY.rest;const W=[...k.w,...k.p,...k.a,...k.m,k.s],to=(q,u)=>{const v=[...q.w,...q.p,...q.a,...q.m,q.s];for(let i=0;i<13;i++)W[i]+=(v[i]-W[i])*u}
  if(m==='move'){const f=clamp(((o.gv||0)-1.9)/2.1),sw=cos(T2*((o.phase||0)-.042));to(CARRY.walk,1);to(CARRY.run,ease(f));W[2]+=sw*mix(.055,.075,f);W[1]+=mix(.006,.018,f)*sw*sw;W[8]+=sw*.10}
  else if(m==='air')to(CARRY.air,1)
  for(let i=0;i<12;i++)c[iL+i]=W[i];c[iL+12]=1;c[iL+13]=1;c[iL+14]=1;c[iL+15]=W[12];c[iL+16]=0
  // after a shot, and while danger is near: the next arrow on the string, the bow half raised
  this.ready=gu;if(gu>.003){const e=this.eye,far=this.aside=(this.aside||0)+((e?ease((-e.z-.50)/.35):0)-(this.aside||0))*(1-exp(-dt*7)),D=b0.copy(READY.D).lerp(READY.D2,far).normalize(),R=b1.crossVectors(D,UPW).normalize(),G=new V(X[30],X[31],X[32]).add(b2.copy(READY.G).lerp(READY.G2,far)),tl=this.leans=this.leans===undefined?.55:this.leans+(this.open(D,.55)-this.leans)*(1-exp(-dt*7)),pm=R.clone().applyAxisAngle(D,tl),w=G.clone().addScaledVector(D,-.070).addScaledVector(pm,-.019),mx=(i,v,u)=>{c[i]+=(v-c[i])*u}
   const put=(i,v)=>{mx(i,v.x,gu);mx(i+1,v.y,gu);mx(i+2,v.z,gu)};put(iL,w);put(iL+3,new V(.45,-.85,-.35));put(iL+6,D);put(iL+9,pm);mx(iL+15,0,gu)
   if(o.sword==='hand'&&!o.sheath){const al=D.clone().addScaledVector(R,.05).normalize(),pl=new V().crossVectors(UPW,al).normalize().addScaledVector(UPW,-.55).normalize().applyAxisAngle(D,tl*.7),n=G.clone().addScaledVector(D,-.112-.075),wr=n.addScaledVector(al,-.092).addScaledVector(pl,-.008),[a,b]=this.bladeOf(al,pl);put(iR,wr);put(iR+3,READYPOLE);for(const [i,v] of [[6,a],[9,b]]){c[iR+i]=v.x;c[iR+i+1]=v.y;c[iR+i+2]=v.z}c[iR+12]=1;c[iR+13]=c[iR+14]=.8;c[iR+15]=c[iR+16]=0;c[CH.Rd[0]]=c[CH.Rd[0]+1]=c[CH.Rd[0]+2]=0}}}
 // how far to lean a bow that points along D, so that whoever looks sees it open and not from the edge. eye: where he is, seen from her
 open(D,want,eye=this.eye){if(!eye)return want;const R=new V().crossVectors(D,UPW).normalize(),r=eye.dot(R),u=eye.dot(new V().crossVectors(R,D));let best=want,top=-1;for(let q=.10;q<=1.25;q+=.05){const o=abs(r*cos(q)-u*sin(q))-.12*abs(q-want);if(o>top){top=o;best=q}}return best}
 // a shot begins
 start(n){this.M=SHOTS[n]||null;this.t=0;this.gone=0;this.since=min(9,this.clock-this.last);this.kept=this.ready>.5}
 stop(){this.M=null;this.on=false;this.hand=this.full=0}
 // both arms of this moment of a shot, over the body that stands there already. dir: where the mark is, in her space
 shot(t,dir){const M=this.M;if(!M)return;this.t=t;const b=this.bones,g=this.g;g.updateMatrixWorld(true);const L=M.arrows;let i=0;while(i<L.length&&t>=L[i].loose)i++;const a=L[i]||null,p=L[i-1]||null,since=p?t-p.loose:this.since+t,then=M.next&&SHOTS[M.next],until=max(0,a?a.nock-t:then?M.dur-t+then.arrows[0].nock:9)
  const up=curve(M.up,t),tilt=clamp(curve(M.tilt,t)+this.lean,0,1.30),high=curve(M.high,t),D=this.D.copy(dir).normalize(),R0=new V().crossVectors(D,UPW).normalize();if(high)D.applyAxisAngle(R0,high)
  // the cheek goes with the head: when she leans, the bow leans with her
  b[0].getWorldQuaternion(bq);g.getWorldQuaternion(q0).invert().multiply(bq).multiply(this.head0);const crown=new V(0,1,0).applyQuaternion(q0),R=new V().crossVectors(D,crown).normalize(),U=new V().crossVectors(R,D)
  let q=a?clamp((t-(a.pull||a.nock))/(a.full-(a.pull||a.nock))):0;if(a&&a.late)q=clamp((q-a.late)/(1-a.late));const drawn=this.full=ease(q);this.big=!!(a&&a.big);const loose=p||this.since<9?since:9,let_=1-ease((loose-.10)/.22)
  // the shoulders open with the draw
  twist(b[11],g,-.16*drawn-.10*let_);twist(b[7],g,-.10*max(drawn,let_)*up)
  const shake=a&&a.big&&t>a.full?.0022*sin(t*70):0,A=at_(b[0],g).addScaledVector(crown,.112).addScaledVector(D,.070).addScaledVector(R,.062).addScaledVector(U,-.090+shake),pm=R.clone().applyAxisAngle(D,tilt),al=D.clone()
  // the arm with the bow: nearly straight along the line of the arrow; the bow nods forward when the arrow has gone
  const Sh=at_(b[4],g),reach=this.arm*mix(.84,.985,max(drawn,let_*.98)),o=A.clone().addScaledVector(D,-.070).addScaledVector(pm,-.019).sub(Sh),od=o.dot(D),s=-od+Math.sqrt(max(0,od*od-o.lengthSq()+reach*reach)),w=Sh.clone().add(o).addScaledVector(D,s)
  const nod=ease(loose/.045)*(1-ease((loose-.075)/.24))*(p&&p.big?.42:.30);al.applyAxisAngle(R,-nod);const pole=new V(.25,-1,-.15).applyAxisAngle(D,tilt*.6)
  if(up<.999){const u=ease(up),l=M.low||CLOSE;w.lerp(this.chest(b0.set(...l.w),new V()),1-u);al.lerp(this.turned(b0.set(...l.a),new V()),1-u).normalize();pm.lerp(this.turned(b0.set(...l.m),new V()),1-u).normalize();pole.lerp(this.turned(b0.set(...l.p),new V()),1-u)}
  this.top.crossVectors(pm,al).normalize();this.L(w,pole,al,pm,1);const rest=this.rest.copy(g.worldToLocal(b[2].localToWorld(b0.copy(this.nock0)))),grip=this.gripAt.copy(g.worldToLocal(b[2].localToWorld(b0.copy(this.grip)))),back=rest.clone().sub(grip).normalize()
  // the hand with the arrow
  const line=D.clone().lerp(al,1-ease(up)).normalize(),R2=new V().crossVectors(line,crown).normalize(),al2=line.clone().addScaledVector(R2,.05).normalize(),pl2=new V().crossVectors(crown,al2).normalize().addScaledVector(crown,-.55).normalize().applyAxisAngle(line,tilt*.55),hand=(q,o=new V())=>o.copy(q).addScaledVector(al2,-.092).addScaledVector(pl2,-.008)
  this.on=!!a&&t>=a.nock;this.hand=0
  if(this.on){const full=up<.999?rest.clone().addScaledVector(back,.10).lerp(A,ease(up)):A,n=rest.clone().lerp(full,drawn),e=drawn;this.R(hand(n),new V().addScaledVector(line,-.85*e-.20*(1-e)).addScaledVector(R2,mix(.90,.36,e)).addScaledVector(UPW,.24),al2,pl2,1);this.grasp=[.86,.80]}
  else if(a&&a.fetch&&!p){ // slowly over the shoulder
   const f=a.fetch,H=(x,y,z)=>this.chest(b0.set(x,y,z),new V()),wr=way([[0,H(-.215,.880,.030)],[f*.55,H(-.330,1.180,-.020)],[f,H(-.150,1.462,-.165)],[f+.09,H(-.165,1.560,-.120)],[mix(f,a.nock,.60),H(-.250,1.470,.150)],[a.nock,hand(rest)]],t,new V()),qv=ease((t-f*.35)/(f*.5))*(1-ease((t-f-.05)/.20)),al3=al2.clone().lerp(this.turned(b0.set(.20,-.45,-.86),new V()),qv).normalize(),pl3=pl2.clone().lerp(this.turned(b0.set(.88,.40,.05),new V()),qv).normalize(),po=this.turned(b0.set(-.9,.10,-.45),new V()).lerp(this.turned(b0.set(-.62,.72,.28),new V()),qv).lerp(new V().addScaledVector(R2,.9).addScaledVector(line,-.2).addScaledVector(UPW,.10),ease((t-f-.12)/.25));this.R(wr,po,al3,pl3,ease(t/.22))
   const u=clamp((t-f)/(a.nock-f));this.hand=.22*ease((t-f+.02)/.06)+.78*ease((u-.22)/.30);this.dir.copy(this.turned(b0.set(.44,-.89,-.10),new V())).lerp(line.clone().multiplyScalar(.5).addScaledVector(R2,.8).addScaledVector(UPW,.45),ease((u-.10)/.24)).lerp(line,ease((u-.36)/.40)).normalize();const g_=t<f-.05?.25:.86;this.grasp=[g_,g_*.95]}
  else if(!a&&!then){ // the last one: the hand opens behind her ear, then the arm comes down
   const A2=hand(A),H=(x,y,z)=>this.chest(b0.set(x,y,z),new V()),u=since,wr=way([[0,A2],[.10,A2.clone().addScaledVector(D,-.115).addScaledVector(R,.065).add(b0.set(0,.022,0))],[.42,A2.clone().addScaledVector(D,-.125).addScaledVector(R,.080).add(b0.set(0,.018,0))],[1.0,H(-.230,.900,.030)]],u,new V());this.R(wr,new V().addScaledVector(D,-.8).addScaledVector(R,.42).addScaledVector(UPW,.22),al2,pl2,1-ease((u-.48)/.46));const g_=mix(.86,.10,ease(u/.10))+.25*ease((u-.5)/.4);this.grasp=[g_,g_*.9]}
  else{ // let go: the hand springs back past her ear, over the shoulder to the quiver, and brings the next one
   const all=since+until,quick=a&&a.quick,K=[],A2=hand(A),H=(x,y,z)=>this.chest(b0.set(x,y,z),new V()),near=quick?.30:.17;let u=all>.95?1-until/.30:since/all;u=clamp(u)
   if(all<=.95){K.push([0,A2],[near,A2.clone().addScaledVector(D,-.095).addScaledVector(R,.055).add(b0.set(0,.018,0))]);if(!quick)K.push([.44,H(-.150,1.462,-.165)],[.55,H(-.156,1.520,-.140)],[.78,H(-.205,1.520,.120)])}else K.push([.45,H(-.205,1.480,.110)])
   K.push([1,hand(rest)]);const wr=way(K,u,new V()),qv=quick||all>.95?0:ease((u-.14)/.24)*(1-ease((u-.56)/.26)),al3=al2.clone().lerp(this.turned(b0.set(.20,-.45,-.86),new V()),qv).normalize(),pl3=pl2.clone().lerp(this.turned(b0.set(.88,.40,.05),new V()),qv).normalize(),po=new V().addScaledVector(D,-.55).addScaledVector(R,.62).addScaledVector(UPW,.45).lerp(this.turned(b0.set(-.62,.72,.28),new V()),qv).lerp(new V().addScaledVector(R2,.9).addScaledVector(line,-.2).addScaledVector(UPW,.24),ease((u-.72)/.28));this.R(wr,po,al3,pl3,1)
   this.hand=quick?ease((u-.05)/.3):all>.95?ease((u-.25)/.4):.22*ease((u-.50)/.08)+.78*ease((u-.72)/.20);this.dir.copy(this.turned(b0.set(.44,-.89,-.10),new V())).lerp(line.clone().multiplyScalar(.5).addScaledVector(R2,.8).addScaledVector(UPW,.35),quick||all>.95?1:ease((u-.58)/.14)).lerp(line,ease((u-.72)/.24)).normalize();const g_=quick?.8:u<near?mix(.86,.15,ease(u/near)):u<.44?.15:mix(.15,.86,ease((u-.44)/.08));this.grasp=[g_,g_*.95]}}
 // everything stands where it will be drawn: the string goes with her fingers, the arrow with the string. dt: how long since the last picture
 after(dt,A){const b=this.bones,g=this.g,o=this.soul;this.clock+=dt;this.sing+=dt;this.lean+=(this.leanTo-this.lean)*(1-exp(-dt*11));const M=o.mode==='act'?this.M:null;if(!M&&this.M)this.stop();g.updateMatrixWorld(true)
  const socket=this.socket,ch=b[12]
  if(!M||!this.holds(o)){
   if(socket.parent!==ch){
    ch.attach(socket)
    this.rackPos.copy(this.grip).applyQuaternion(socket.quaternion).add(socket.position)
    this.rackQ.copy(socket.quaternion);this.returnTime=dt>0&&this.wasShot ? .24 : 0
   }
   this.wasShot=false
   this.returnTime=dt>0?max(0,this.returnTime-dt):0
   const u=ease(1-this.returnTime/.24)
   socket.quaternion.copy(this.slingQ);socket.position.copy(this.slingP)
   if(this.returnTime){
    socket.quaternion.slerp(this.rackQ,1-u)
    socket.position.lerp(this.rackPos,1-u).addScaledVector(b1.set(.36,.08,-.06).transformDirection(this.inv(12)),.36*sin(PI*u))
   }
   socket.position.sub(b0.copy(this.grip).applyQuaternion(socket.quaternion))
   socket.scale.setScalar(1);b[97].position.copy(this.nock0);socket.updateMatrixWorld(true);this.ready=0
   if(this.arrow)this.arrow.show(false);return
  }
  // Constrain wrist flex after animation blending. Preserve the roll and the hand position.
  for(let j=0;j<2;j++){
   const h=b[j?8:2],p=h.parent,fore=h.getWorldPosition(this.fore).sub(p.getWorldPosition(this.tmpPos)).normalize()
   const forward=this.forward.copy(this.handAxes[j]).transformDirection(h.matrixWorld)
   const angle=forward.angleTo(fore),limit=.94
   if(angle>limit){
    const parent=this.wristParent.copy(p.getWorldQuaternion(bq))
    const delta=this.wristDelta.setFromUnitVectors(forward,fore)
    delta.slerp(q0.identity(),limit/angle).multiply(parent).premultiply(parent.invert())
    h.quaternion.premultiply(delta).normalize();h.updateMatrixWorld(true)
   }
  }
  this.wasShot=true
  if(socket.parent!==b[2]){b[2].add(socket);socket.position.set(0,0,0);socket.quaternion.identity();socket.scale.setScalar(1);socket.updateMatrixWorld(true)}

  const rest=this.rest.copy(g.worldToLocal(b[2].localToWorld(b0.copy(this.nock0)))),grip=this.gripAt.copy(g.worldToLocal(b[2].localToWorld(b0.copy(this.grip)))),back=b1.copy(rest).sub(grip).normalize(),held=g.worldToLocal(b[8].localToWorld(new V().copy(this.held)))
  const ready=!M&&o.mode==='stand'&&o.sword==='hand'&&!o.sheath&&this.ready>.55,on=M?this.on:ready,n=this.n
  if(M){let i=0;for(const a of M.arrows){if(this.t>=a.loose&&!(this.gone>>i&1)){this.gone|=1<<i;this.last=this.clock-(this.t-a.loose);this.sing=this.t-a.loose;if(this.onloose)this.onloose(this,a,i,rest,grip)}i++}}
  if(on){n.copy(held);const d=b2.copy(n).sub(rest).dot(back);if(d<0)n.addScaledVector(back,-d)}
  else{n.copy(rest);if(this.sing<.7)n.addScaledVector(back,.085*exp(-this.sing*9)*cos(this.sing*58))}
  b[97].position.copy(b[2].worldToLocal(g.localToWorld(b0.copy(n))));b[97].updateMatrixWorld(true)
  const w=this.arrow||(this.arrow=new Arrow(this));if(on)w.at(n,b0.copy(grip).sub(n).normalize(),1);else if(M&&this.hand>.01)w.at(held,this.dir,this.hand)
  else if(!M&&(o.sheath||o.sword==='hand')&&!this.blade){const s=o.swQ,k=o.sheath?1-ease((o.sheath-.98)/.12):1,d=b0.set(0,1,0).applyQuaternion(bq.set(s[0],s[1],s[2],s[3]));if(o.sword!=='hand'||k<.02)w.show(false);else{const j=ease((o.sheath||0)/.16);w.at(held,b2.copy(grip).sub(held).normalize().lerp(d,o.sheath?j:1).normalize(),k)}}
  else w.show(false)
  const c=o.curl;c[2]=c[3]=1;if(M){c[0]=this.grasp[0];c[1]=this.grasp[1]}else if(on)c[0]=c[1]=.8}
 free(){if(this.arrow)this.arrow.free()}}
/* ---- the healer: nothing in her hands. Her light is drawn, held and thrown with the tips of her fingers ----
   As with the archer the game poses her walk, her leaps and her waiting; here is where her hands belong, and how the seven plain blows and the four skills look with her.
   A place for a hand is written for the left one, x away from her: w the wrist, a along the hand, m out of the palm, p where the elbow looks, c how far three fingers and the thumb are bent, i the first finger.
   in 'c' it is tied to the chest, metres in her own space; in 'a' it is counted from the shoulder towards the mark: away from her, up, and forward as a part of the whole arm */
const HAND={
 up:   ['c',[.178,1.292,.176],[.05,.97,.20],[-.62,-.08,.78],[.45,-1,-.25],.80,-.02],          // the finger beside her cheek
 cock: ['c',[.250,1.352,.030],[.16,.93,-.28],[-.70,-.22,.66],[.65,-.65,-.45],.80,.02],         // drawn back past her ear
 over: ['c',[-.020,1.330,.196],[-.52,.84,.10],[.30,.14,.94],[.80,-.55,.10],.80,.02],           // across, beside the other cheek
 low:  ['c',[-.015,.990,.225],[-.55,-.72,.42],[.10,-.52,-.84],[1,.10,-.25],.70,.02],           // low, across the other hip
 aim:  ['a',[-.035,.060,.985],[-.02,.02,1],[-.38,-.92,.02],[.40,-1,0],.86,-.05],              // at the mark, the arm all but straight
 kick: ['a',[-.030,.115,.915],[.00,.46,.89],[-.34,-.80,.42],[.45,-1,-.05],.62,-.06],            // and springs back
 half: ['a',[.020,-.030,.70],[.06,.34,.94],[-.52,-.78,.25],[.55,-1,-.10],.42,.08],
 heart:['c',[.070,1.150,.182],[-.93,.32,.14],[.10,.05,-1],[1,-.55,-.10],.20,.12],
 back: ['c',[.352,1.020,-.052],[.62,-.62,-.44],[-.30,-.84,.44],[.60,-.20,-1],.22,.02],
 side: ['c',[.290,.985,.070],[.48,-.78,.40],[-.76,-.54,-.10],[.50,-.10,-1],.24,.08],
 sky:  ['c',[.196,1.638,.040],[.13,.99,.05],[-.45,-.03,.89],[1,-.15,-.35],.86,-.05],
 twin: ['c',[.027,1.205,.235],[-.03,.42,.91],[-1,.02,-.02],[.95,-.55,-.20],.84,-.03],           // both hands closed on each other, the first fingers side by side
 thrust:['a',[-.114,.000,.955],[-.01,.03,1],[-1,-.02,.00],[.80,-.75,-.10],.86,-.05],
 burst:['a',[.020,.240,.66],[.22,.88,.42],[-.30,-.42,.86],[.85,-.55,-.30],.10,-.04],
 wide: ['c',[.500,1.345,.070],[.94,.26,.20],[-.12,.50,.86],[.10,-1,-.35],.12,.00],
 offer:['c',[.135,1.145,.290],[.10,.36,.93],[-.12,.92,-.36],[.70,-.80,-.30],.16,.06],
 cross:['c',[-.040,1.190,.196],[-.70,.70,.14],[.06,.08,-1],[1,-.40,.05],.14,.06],
 fold: ['c',[.072,1.022,.226],[-.80,-.38,.08],[.05,-.25,-1],[1,-.25,-.35],.22,.14],
 // for the great blessings: a finger that draws low over the grass, one that points at the earth, both hands that lift, that open under the sky
 brush:['c',[-.035,1.000,.300],[-.42,-.72,.55],[.10,-.60,-.79],[1,-.10,-.20],.40,-.02],
 reach:['c',[.470,1.075,.170],[.90,-.28,.32],[-.20,-.90,.30],[.40,-.35,-1],.16,-.02],
 drop: ['c',[.078,1.010,.300],[-.04,-.80,.60],[-.30,-.50,-.81],[.75,-.65,-.30],.72,-.04],
 lift: ['c',[.165,1.235,.310],[.10,.80,.58],[-.20,.55,-.82],[.85,-.75,-.20],.14,.02],
 crown:['c',[.215,1.585,.120],[.26,.94,.18],[-.58,.02,.82],[1,-.30,-.30],.10,-.04],
 open: ['c',[.455,1.480,.060],[.78,.60,.16],[-.30,.62,.72],[.30,-1,-.30],.08,-.04]}
// how she waits: the weight on one leg, the other foot free, her head a little to one side; with danger near half turned, the finger up and ready
const CALM={hip:[-.014,.003,-.012],pel:[.020,.05,-.030],sp:[.004,-.02,.022],ch:[-.030,-.04,.020],hd:[.004,.03,-.040],fR:[-.080,0,-.026,-.20,0],fL:[.090,0,.026,.24,.03],kR:[-.06,0,1],kL:[.02,0,1]},
 ALERT={hip:[-.006,.005,.000],pel:[.012,-.22,0],sp:[.006,-.07,0],ch:[-.014,-.09,.01],hd:[-.010,.36,-.02],fR:[-.100,0,-.074,-.50,0],fL:[.094,0,.066,.06,0],kR:[-.40,0,.90],kL:[.04,0,1]},
 // the light on her finger: she lifts it before her eyes and looks at it
 PLAY={hip:[-.022,.001,-.008],pel:[.016,.09,-.040],sp:[0,-.03,.026],ch:[-.022,-.10,.022],hd:[.050,-.20,-.085]}
const L0=[[-.010,-.045,-.008],[.04,-.24,0],[.02,-.08,0],[-.01,-.10,0],[-.04,.40,0]],L1=[[.004,-.050,.006],[.04,.14,0],[.02,.06,0],[-.01,.08,0],[-.04,-.26,0]],L2=[[-.004,-.050,.004],[.04,-.18,0],[.02,-.07,0],[-.01,-.10,0],[-.04,.33,0]],L6=[[0,-.120,-.010],[.12,-.10,0],[.06,-.03,0],[.02,-.03,0],[-.16,.15,0]]
Object.assign(SHOTS,{
 // 0  slowly, for the glass of the dressing room: a light on the finger, a line drawn in the air, drawn back, and away
 h0:{dur:3.60,keys:[kB(0,CALM.hip,CALM.pel,CALM.sp,CALM.ch,CALM.hd),
  kB(.50,[-.018,-.020,-.012],[.02,.02,-.02],[0,-.03,.02],[-.04,-.10,.02],[.05,-.16,-.08]),
  kB(1.10,[-.014,-.016,-.004],[.02,.10,-.02],[0,.02,.02],[-.03,.06,.01],[.02,-.10,-.05]),
  kB(1.72,[-.006,-.030,-.012],[.03,-.20,0],[.01,-.06,0],[-.03,-.08,.02],[-.02,.36,-.04]),
  kB(2.10,[-.016,-.070,-.040],[.03,-.52,.01],[-.01,-.18,.01],[-.08,-.26,.04],[.00,.94,-.05]),
  kB(2.28,[-.016,-.072,-.044],[.03,-.54,.01],[-.01,-.19,.01],[-.09,-.27,.04],[.00,.97,-.05]),
  kB(2.40,[.004,-.062,.034],[.06,.20,0],[.03,.12,0],[.00,.24,-.03],[-.06,-.52,.02]),
  kB(2.80,[.004,-.050,.024],[.04,.18,0],[.02,.10,0],[-.03,.20,-.02],[-.02,-.44,.03]),
  kB(3.60,CALM.hip,CALM.pel,CALM.sp,CALM.ch,CALM.hd)],
  yaw:[[0,0],[1.20,0],[1.90,MARK],[2.80,MARK],[3.44,0],[3.60,0]],feet:{L:[{a:1.36,b:1.70,to:[.09,.17,.02],h:.05},{a:3.06,b:3.36,to:[.084,.030,.26],h:.04}],R:[{a:1.60,b:1.92,to:[-.08,-.15,-.70],h:.045},{a:3.20,b:3.52,to:[-.066,-.030,-.20],h:.04}]},go:[[0,0],[3.60,0]],
  arrows:[{nock:.42,full:2.20,loose:2.40,hand:'R',big:1}],draw:[.62,1.56],
  R:[[0,'fold'],[.46,'up'],[1.62,'up'],[2.08,'cock'],[2.27,'cock'],[2.39,'aim'],[2.50,'kick'],[2.86,'half'],[3.46,'fold']],L:[[0,'fold'],[.46,'side'],[1.50,'side'],[1.94,'heart'],[2.38,'back'],[2.90,'side'],[3.50,'fold']],hit:[0]},
 // 1  back past her ear, and the finger points
 h1:{dur:.3583,next:'h2',keys:[kB(0,...L0),
  kB(.075,[-.014,-.080,-.034],[.05,-.42,0],[.02,-.16,0],[-.05,-.22,.03],[-.02,.78,-.03]),
  kB(.150,[.006,-.072,.040],[.07,.20,0],[.04,.12,0],[.01,.24,-.03],[-.10,-.54,.02]),
  kB(.200,[.006,-.066,.040],[.05,.22,0],[.03,.13,0],[-.02,.24,-.03],[-.06,-.56,.02]),kB(.3583,...L1)],
  feet:{L:[],R:[{a:.060,b:.150,to:[-.078,-.15,-.42],h:.018}]},go:[[0,0],[.3583,0]],arrows:[{nock:.000,full:.120,loose:.150,hand:'R'}],
  R:[[0,'up'],[.070,'cock'],[.148,'aim'],[.205,'kick'],[.3583,'half']],L:[[0,'heart'],[.090,'heart'],[.170,'back'],[.3583,'side']],hit:[0]},
 // 2  the left one, from across, as if she wiped a pane
 h2:{dur:.4167,next:'h3',keys:[kB(0,...L1),
  kB(.090,[.012,-.088,-.026],[.06,.38,0],[.03,.16,0],[-.02,.24,-.03],[-.06,-.76,.03]),
  kB(.195,[-.008,-.074,.038],[.06,-.26,0],[.03,-.13,0],[.00,-.26,.03],[-.09,.64,-.02]),
  kB(.250,[-.008,-.068,.036],[.05,-.28,0],[.02,-.13,0],[-.03,-.26,.03],[-.05,.66,-.02]),kB(.4167,...L2)],
  feet:{L:[{a:.075,b:.175,to:[.076,.15,.04],h:.030}],R:[{a:.100,b:.190,to:[-.080,-.14,-.66],h:.015}]},go:[[0,0],[.4167,0]],arrows:[{nock:.030,full:.165,loose:.195,hand:'L'}],
  L:[[0,'side'],[.090,'over'],[.193,'aim'],[.250,'kick'],[.4167,'half']],R:[[0,'half'],[.090,'side'],[.200,'back'],[.4167,'low']],hit:[0]},
 // 3  up from below with the right, a light spring back, and with the left
 h3:{dur:.712,next:'h4',keys:[kB(0,...L2),
  kB(.060,[-.012,-.140,.000],[.16,-.34,0],[.08,-.12,0],[.04,-.14,.02],[-.18,.56,0]),
  kB(.150,[.006,-.110,.070],[.08,.18,0],[.03,.11,0],[-.02,.24,-.03],[-.06,-.52,.02]),
  kB(.195,[.006,-.110,.070],[.06,.22,0],[.02,.12,0],[-.05,.25,-.03],[-.03,-.56,.02]),
  kB(.280,[0,-.030,-.020],[.02,.26,0],[-.01,.10,0],[-.04,.12,0],[.02,-.46,.02]),
  kB(.370,[.012,-.110,-.050],[.06,.40,0],[.03,.17,0],[-.02,.24,-.03],[-.05,-.78,.03]),
  kB(.490,[-.008,-.080,.030],[.06,-.24,0],[.03,-.13,0],[.00,-.26,.03],[-.08,.62,-.02]),
  kB(.550,[-.008,-.074,.030],[.05,-.28,0],[.02,-.13,0],[-.03,-.26,.03],[-.05,.66,-.02]),kB(.712,...L2)],
  feet:{R:[{a:.040,b:.135,to:[-.077,-.13,-.40],h:.020},{a:.205,b:.350,to:[-.080,-.14,-.64],h:.10}],L:[{a:.190,b:.330,to:[.074,.14,.04],h:.11}]},rise:[[.195,0],[.272,.10],[.345,0]],go:[[0,0],[.19,0],[.34,-.07],[.712,-.07]],
  arrows:[{nock:.000,full:.120,loose:.150,hand:'R'},{nock:.300,full:.460,loose:.490,hand:'L'}],
  R:[[0,'low'],[.055,'low'],[.148,'aim'],[.205,'kick'],[.330,'half'],[.500,'back'],[.712,'side']],L:[[0,'half'],[.110,'back'],[.280,'side'],[.375,'over'],[.488,'aim'],[.548,'kick'],[.712,'half']],hit:[0,1]},
 // 4  once round on her toes, both arms out, light behind her fingers, and out of the turn
 h4:{dur:.5333,next:'h5',keys:[kB(0,...L2),
  kB(.060,[0,-.130,0],[.08,-.10,0],[.04,.00,0],[.02,.02,0],[-.08,.10,0]),
  kB(.150,[0,-.020,0],[.00,-.20,.03],[-.02,-.10,.03],[-.06,-.12,.05],[.00,-.40,.04]),
  kB(.250,[0,-.030,0],[.02,-.40,.01],[.00,-.16,.01],[-.05,-.22,.03],[.00,.62,.00]),
  kB(.338,[.006,-.090,.044],[.08,.20,0],[.04,.12,0],[.01,.24,-.03],[-.10,-.54,.02]),
  kB(.390,[.006,-.084,.044],[.06,.22,0],[.03,.13,0],[-.02,.24,-.03],[-.06,-.56,.02]),kB(.5333,...L1)],
  yaw:[[0,0],[.050,.12],[.105,-1.05],[.175,-3.40],[.235,-5.30],[.285,-6.16],[.310,-T2],[.5333,-T2]],rise:[[.070,0],[.165,.13],[.270,0]],
  feet:{L:[{a:.060,b:.165,to:[.07,.05,.08,.13],h:0,air:1},{a:.165,b:.285,to:[.076,.14,.04,0],h:0}],R:[{a:.070,b:.175,to:[-.07,-.04,-.15,.24],h:0,air:1},{a:.175,b:.300,to:[-.080,-.14,-.42,0],h:0}]},go:[[0,0],[.06,0],[.28,.12],[.5333,.12]],
  arrows:[{nock:.060,full:.300,loose:.338,hand:'R'}],R:[[0,'side'],[.130,'wide'],[.210,'wide'],[.285,'cock'],[.336,'aim'],[.392,'kick'],[.5333,'half']],L:[[0,'half'],[.120,'wide'],[.240,'wide'],[.345,'back'],[.5333,'side']],hit:[0]},
 // 5  the finger goes up to the sky, a star comes to it, and she brings it down
 h5:{dur:.512,next:'h6',keys:[kB(0,...L1),
  kB(.110,[-.006,-.010,-.020],[-.02,-.10,.02],[-.04,-.04,.02],[-.10,-.06,.05],[-.06,.18,.00]),
  kB(.215,[-.008,-.012,-.030],[-.04,-.18,.02],[-.05,-.07,.02],[-.13,-.12,.05],[-.02,.34,-.02]),
  kB(.325,[.006,-.110,.046],[.14,.16,0],[.08,.10,0],[.06,.22,-.02],[-.22,-.46,.02]),
  kB(.380,[.006,-.104,.044],[.12,.18,0],[.06,.11,0],[.03,.22,-.02],[-.16,-.48,.02]),kB(.512,...L1)],
  feet:{L:[{a:.015,b:.105,to:[.066,.035,.06],h:.030},{a:.215,b:.318,to:[.076,.17,.04],h:.040}],R:[{a:.030,b:.120,to:[-.068,-.035,-.25],h:.030},{a:.240,b:.335,to:[-.080,-.13,-.42],h:.025}]},go:[[0,0],[.512,0]],arrows:[{nock:.060,full:.250,loose:.325,hand:'R',arc:[-.10,.75]}],
  R:[[0,'half'],[.110,'sky'],[.225,'sky'],[.322,'aim'],[.385,'kick'],[.512,'half']],L:[[0,'side'],[.110,'heart'],[.250,'heart'],[.345,'back'],[.512,'side']],hit:[0]},
 // 6  off the ground, her arms crossed, and both fingers at once
 h6:{dur:.4833,next:'h7',keys:[kB(0,...L1),
  kB(.065,[0,-.230,-.010],[.22,.06,0],[.11,.02,0],[.08,.02,0],[-.32,-.08,0]),
  kB(.130,[0,-.010,0],[.00,.02,0],[-.01,0,0],[-.02,0,0],[-.02,0,0]),
  kB(.215,[0,0,-.010],[-.08,0,0],[-.05,0,0],[-.10,0,0],[.14,0,0]),
  kB(.280,[0,0,.010],[.16,0,0],[.09,0,0],[.08,0,0],[-.26,0,0]),
  kB(.330,[0,0,.010],[.18,0,0],[.09,0,0],[.06,0,0],[-.26,0,0]),
  kB(.425,[0,-.210,0],[.20,-.04,0],[.10,-.01,0],[.06,-.01,0],[-.30,.05,0]),kB(.4833,...L6)],
  feet:{L:[{a:.070,b:.190,to:[.075,-.10,.08,.42],h:0,air:1},{a:.190,b:.305,to:[.080,-.22,.08,.40],h:0,air:1},{a:.305,b:.420,to:[.080,.12,.06,0],h:0}],R:[{a:.070,b:.190,to:[-.075,.06,-.08,.30],h:0,air:1},{a:.190,b:.305,to:[-.080,-.06,-.10,.26],h:0,air:1},{a:.305,b:.420,to:[-.082,-.12,-.36,0],h:0}]},rise:[[.070,0],[.250,.44],[.415,0]],go:[[0,0],[.07,0],[.415,.12],[.4833,.12]],
  arrows:[{nock:.060,full:.250,loose:.280,hand:'B'}],R:[[0,'half'],[.090,'cross'],[.205,'cross'],[.278,'aim'],[.335,'kick'],[.4833,'offer']],L:[[0,'side'],[.090,'cross'],[.205,'cross'],[.278,'aim'],[.335,'kick'],[.4833,'offer']],hit:[0]},
 // 7  both hands closed, the two first fingers side by side: light runs together before them, and it pushes her back
 h7:{dur:.939,next:'h1',keys:[kB(0,...L6),
  kB(.100,[0,-.090,-.020],[.06,-.22,0],[.03,-.08,0],[.00,-.08,0],[-.08,.36,0]),
  kB(.320,[-.012,-.170,-.060],[.12,-.34,0],[.06,-.12,0],[.05,-.12,.01],[-.20,.55,0]),
  kB(.462,[-.012,-.185,-.068],[.13,-.36,0],[.07,-.12,0],[.06,-.12,.01],[-.22,.57,0]),
  kB(.500,[0,-.150,.050],[.10,-.06,0],[.05,-.02,0],[.02,-.02,0],[-.16,.10,0]),
  kB(.560,[0,-.120,-.060],[-.06,-.06,0],[-.06,-.02,0],[-.14,-.02,0],[.10,.10,0]),
  kB(.700,[-.004,-.100,-.040],[.00,-.14,0],[-.03,-.05,0],[-.08,-.06,0],[.04,.22,0]),kB(.939,...L0)],
  feet:{L:[{a:.010,b:.110,to:[.082,.17,.02],h:.040},{a:.500,b:.640,to:[.080,.17,.02],h:0},{a:.760,b:.880,to:[.076,.13,.02],h:.025}],R:[{a:.040,b:.150,to:[-.090,-.18,-.60],h:.040},{a:.500,b:.640,to:[-.090,-.18,-.60],h:0},{a:.700,b:.820,to:[-.084,-.14,-.62],h:.030}]},go:[[0,0],[.488,0],[.620,-.22],[.939,-.22]],
  arrows:[{nock:.080,full:.420,loose:.488,hand:'B',big:1}],R:[[0,'offer'],[.140,'twin'],[.440,'twin'],[.486,'thrust'],[.560,'thrust'],[.690,'burst'],[.939,'up']],L:[[0,'offer'],[.140,'twin'],[.440,'twin'],[.486,'thrust'],[.560,'thrust'],[.690,'burst'],[.939,'heart']],hit:[0]}})
/* ---- the four blessings. Each of them falls on the whole place round her; nothing is drawn on the ground but what grows there. She stays upright in all of them:
   it is the arms and the fingers that speak. face: what is seen on hers, and from when ---- */
Object.assign(SHOTS,{
 // บุปผาพร  a finger draws low over the grass, and once round with it: wherever it has pointed something blooms
 g1:{dur:1.16,plain:1,face:[[0,'glad_'],[.62,'happy']],keys:[kB(0,...L0),
  kB(.130,[-.008,-.030,-.004],[.05,.26,0],[.02,.12,0],[.01,.14,-.02],[.02,-.30,.02]),
  kB(.200,[-.006,-.026,.000],[.04,.06,0],[.02,.03,0],[.01,.03,0],[.02,-.04,.02]),
  kB(.330,[0,-.010,0],[.02,-.20,.02],[.00,-.08,.02],[-.02,-.11,.03],[-.02,-.28,.02]),
  kB(.480,[0,-.008,0],[.00,-.18,.02],[-.01,-.08,.02],[-.04,-.11,.03],[.02,-.24,.02]),
  kB(.640,[0,-.012,0],[.01,.02,0],[-.01,.00,0],[-.04,.00,0],[.00,.02,0]),
  kB(.760,[-.004,-.004,-.004],[.00,.03,0],[-.01,.01,0],[-.06,.01,0],[.02,-.03,-.03]),
  kB(.960,[-.006,-.006,-.004],[.00,.02,-.01],[-.01,.00,.01],[-.05,.00,.01],[.01,.02,-.05]),kB(1.16,...L0)],
  yaw:[[0,0],[.120,.18],[.200,.05],[.300,-1.30],[.430,-4.00],[.540,-5.95],[.610,-T2],[1.16,-T2]],rise:[[.215,0],[.380,.12],[.590,0]],
  feet:{L:[{a:0,b:.100,to:[.075,.11,.10],h:.03},{a:.200,b:.330,to:[.050,.03,.06,.12],h:0,air:1},{a:.330,b:.480,to:[.045,.02,.05,.13],h:0,air:1},{a:.480,b:.600,to:[.070,.05,.05,0],h:0},{a:.980,b:1.090,to:[.076,.130,.02],h:.03}],R:[{a:.020,b:.130,to:[-.080,-.10,-.45],h:.03},{a:.205,b:.330,to:[-.055,-.08,-.15,.22],h:0,air:1},{a:.330,b:.480,to:[-.055,-.10,-.15,.24],h:0,air:1},{a:.480,b:.610,to:[-.070,-.03,-.25,0],h:0},{a:1.000,b:1.110,to:[-.084,-.14,-.55],h:.03}]},go:[[0,0],[1.16,0]],
  arrows:[{nock:.040,full:.260,loose:.420,hand:'R',bloom:1}],R:[[0,'up'],[.130,'brush'],[.205,'brush'],[.330,'reach'],[.520,'reach'],[.660,'lift'],[.800,'open'],[.960,'open'],[1.16,'up']],L:[[0,'heart'],[.150,'side'],[.340,'reach'],[.520,'reach'],[.660,'lift'],[.800,'open'],[.960,'open'],[1.16,'heart']],hit:[0]},
 // สายฝนแสง  the finger as high as it goes; a thread of light runs up, and it rains
 g2:{dur:1.26,plain:1,face:[[0,'pray_'],[.40,'glad_'],[.80,'happy']],keys:[kB(0,...L0),
  kB(.170,[-.006,-.012,-.004],[.03,-.12,0],[.01,-.04,0],[.01,-.05,0],[.06,.10,-.03]),
  kB(.330,[-.004,.004,-.002],[.00,-.08,.02],[-.01,-.03,.02],[-.05,-.05,.03],[-.14,.10,-.02]),
  kB(.480,[-.004,.006,-.004],[.00,-.08,.02],[-.02,-.03,.02],[-.06,-.05,.03],[-.18,.10,-.02]),
  kB(.560,[-.004,.000,.000],[.00,-.06,.02],[-.01,-.02,.01],[-.05,-.03,.02],[-.18,.08,-.02]),
  kB(.780,[-.004,-.002,-.002],[.00,-.03,.01],[-.01,-.01,.01],[-.05,-.02,.01],[-.14,.04,.00]),
  kB(1.000,[-.006,-.004,-.004],[.00,-.05,.00],[-.01,-.02,.01],[-.04,-.02,.01],[-.05,.07,-.03]),kB(1.26,...L0)],
  feet:{L:[{a:.040,b:.160,to:[.062,.040,.06],h:.03},{a:1.040,b:1.160,to:[.076,.130,.02],h:.03}],R:[{a:.010,b:.130,to:[-.064,-.030,-.16],h:.03},{a:1.080,b:1.200,to:[-.084,-.14,-.55],h:.03}]},go:[[0,0],[1.26,0]],
  arrows:[{nock:.090,full:.420,loose:.500,hand:'R',big:1,rain:1}],R:[[0,'up'],[.170,'heart'],[.335,'sky'],[.560,'sky'],[.760,'crown'],[.980,'open'],[1.26,'up']],L:[[0,'heart'],[.170,'heart'],[.540,'heart'],[.760,'lift'],[.980,'open'],[1.26,'heart']],hit:[0]},
 // ปีกคุ้มภัย  arms crossed, head bowed; the ground lets go of her, and wings open
 g3:{dur:1.68,plain:1,face:[[0,'pray_'],[.74,'glad_'],[1.10,'happy']],keys:[kB(0,...L0),
  kB(.200,[0,-.018,0],[.02,0,0],[.01,0,0],[.02,0,0],[.14,0,0]),
  kB(.300,[0,-.006,0],[.01,0,0],[.01,0,0],[.01,0,0],[.15,0,0]),
  kB(.500,[0,-.002,0],[.01,0,0],[.01,0,0],[.02,0,0],[.15,0,0]),
  kB(.680,[0,-.004,-.004],[.02,0,0],[.01,0,0],[.03,0,0],[.12,0,0]),
  kB(.780,[0,.004,.008],[-.04,0,0],[-.03,0,0],[-.08,0,0],[.00,0,0]),
  kB(.900,[0,.004,.006],[-.03,0,0],[-.02,0,0],[-.07,0,0],[.04,0,0]),
  kB(1.200,[0,0,.002],[-.02,0,0],[-.02,0,0],[-.05,0,0],[.04,0,0]),
  kB(1.440,[0,-.034,.002],[.03,-.06,0],[.01,-.02,0],[.00,-.02,0],[-.02,.10,0]),kB(1.68,...L0)],
  feet:{L:[{a:.020,b:.140,to:[.066,.045,.05],h:.02},{a:.200,b:.420,to:[.050,.00,.05,.05],h:0,air:1},{a:.420,b:.780,to:[.046,-.02,.05,.07],h:0,air:1},{a:.780,b:1.180,to:[.046,-.03,.05,.08],h:0,air:1},{a:1.180,b:1.440,to:[.074,.08,.05,0],h:0},{a:1.520,b:1.640,to:[.095,.130,.02],h:.025}],
   R:[{a:.040,b:.160,to:[-.066,.010,-.05],h:.02},{a:.210,b:.430,to:[-.050,-.03,-.05,.08],h:0,air:1},{a:.430,b:.780,to:[-.050,-.10,-.05,.15],h:0,air:1},{a:.780,b:1.180,to:[-.052,-.12,-.08,.17],h:0,air:1},{a:1.180,b:1.450,to:[-.082,-.07,-.36,0],h:0},{a:1.530,b:1.650,to:[-.105,-.14,-.55],h:.025}]},
  rise:[[.190,0],[.560,.78],[.780,.94],[1.050,.93],[1.450,0]],go:[[0,0],[1.68,0]],
  arrows:[{nock:.180,full:.640,loose:.760,hand:'B',wings:1}],R:[[0,'up'],[.210,'cross'],[.680,'cross'],[.785,'open'],[1.140,'wide'],[1.420,'offer'],[1.68,'up']],L:[[0,'heart'],[.210,'cross'],[.680,'cross'],[.785,'open'],[1.140,'wide'],[1.420,'offer'],[1.68,'heart']],hit:[0]},
 // พฤกษาชีวิต  the finger points at the earth, and a drop of light falls from it; she draws up with both hands what wakes there, and it spreads over them all
 g4:{dur:1.92,plain:1,face:[[0,'pray_'],[.46,'glad_'],[1.10,'happy']],keys:[kB(0,...L0),
  kB(.200,[-.002,-.010,.004],[.04,.12,0],[.02,.05,0],[.02,.06,0],[.12,-.16,-.02]),
  kB(.340,[-.002,-.010,.006],[.04,.14,0],[.02,.05,0],[.02,.07,0],[.15,-.18,-.02]),
  kB(.480,[-.002,-.010,.006],[.04,.14,0],[.02,.05,0],[.02,.07,0],[.15,-.18,-.02]),
  kB(.700,[0,-.012,.000],[.02,.02,0],[.01,.01,0],[.00,.01,0],[.08,-.02,0]),
  kB(.920,[0,-.004,-.002],[.00,-.02,0],[-.01,-.01,0],[-.04,-.01,0],[-.08,.03,0]),
  kB(1.080,[0,.004,-.004],[-.01,-.02,0],[-.02,-.01,0],[-.06,-.01,0],[-.14,.03,0]),
  kB(1.340,[0,-.002,-.004],[-.01,-.02,0],[-.02,-.01,0],[-.05,-.01,0],[-.14,.03,0]),
  kB(1.620,[-.004,-.006,-.004],[.00,-.08,0],[-.01,-.03,0],[-.03,-.03,0],[-.05,.12,-.02]),kB(1.92,...L0)],
  feet:{L:[{a:.030,b:.150,to:[.092,.100,.06],h:.03},{a:1.700,b:1.820,to:[.100,.130,.02],h:.02}],R:[{a:.060,b:.180,to:[-.092,-.060,-.24],h:.03},{a:1.740,b:1.860,to:[-.108,-.14,-.55],h:.025}]},go:[[0,0],[1.92,0]],
  arrows:[{nock:.120,full:.330,loose:.400,hand:'R',seed:1},{nock:.560,full:1.000,loose:1.060,hand:'B',big:1,tree:1}],R:[[0,'up'],[.260,'drop'],[.500,'drop'],[.740,'offer'],[1.040,'crown'],[1.200,'open'],[1.560,'wide'],[1.92,'up']],L:[[0,'heart'],[.260,'heart'],[.500,'heart'],[.740,'offer'],[1.040,'crown'],[1.200,'open'],[1.560,'wide'],[1.92,'heart']],hit:[0]}})
// how she sits: knees together, feet to one side, her hands in her lap
const SITS={hip:[.010,-.772,-.200],pel:[.030,-.10,-.050],sp:[.030,.05,.030],ch:[-.030,.04,.020],fR:[-.285,.078,-.050,0,0,0,.45],fL:[-.070,.058,.100,0,0,0,.45],kR:[.42,.55,1],kL:[.95,.25,.85],R:[-.058,.262,.060],Rp:[-1,-.10,-.45],Ra:[.72,-.30,.62],Rb:[-.10,-.92,-.36],Rc:[.24,.12],Rw:[1],Rs:[0,0],Lw:[1],Ls:[0,0],L:[.062,.248,.078],Lp:[1,-.10,-.45],La:[-.72,-.30,.62],Lb:[.10,-.92,-.36],Lc:[.24,.12]}
/* ---- her two arms and her fingers. One of these for the figure in the room, one for the hero in the world, one for every other healer who is seen ---- */
const TIP=[.3875,.752,.043],HUSH={e:[0,0,0,0],b:[.30,.05,.25,0],m:[.86,0,.45,0]},GLAD={e:[.92,.22,.30,0],b:[.55,.40,.5,0],m:[1.05,.18,.9,0],x:[.35]}
class Caster{
 constructor(o){Object.assign(this,o);const b=this.bones,g=this.g,ax=got.van.axes,sk=this.skeleton,inv=this.inv=i=>sk.boneInverses[sk.bones.indexOf(b[i])],F=got.AL.FACE;if(F&&!F.aim)F.aim=AIM;if(F&&!F.pray_)Object.assign(F,{pray_:HUSH,glad_:GLAD});this.L=makeArm(T,b,g,ax,true);this.R=makeArm(T,b,g,ax,false);g.updateMatrixWorld(true);const P=i=>at_(b[i],g)
  this.l=[P(4).distanceTo(P(3)),P(3).distanceTo(P(2))];this.arm=this.l[0]+this.l[1];this.chest0=new Q().setFromRotationMatrix(inv(12))
  // the first fingers: which way they bend, and where they end
  this.fingers=[['L',2,88,89,1],['R',8,90,91,-1]].map(([k,h,i,j,s])=>{const [al,pl]=ax[h].map(v=>new V(...v));return {k,a:b[i],b:b[j],q:b[i].quaternion.clone(),r:b[j].quaternion.clone(),ax:new V().crossVectors(al,pl).normalize(),end:new V(TIP[0]*s,TIP[1],TIP[2]).applyMatrix4(inv(j))}})
  this.clock=0;this.last=-9;this.M=null;this.t=0;this.on=false;this.big=false;this.full=0;this.D=new V(0,0,1);this.top=new V(0,1,0);this.gone=0;this.lean=this.leanTo=0;this.n=new V();this.gripAt=new V();this.tip={L:new V(),R:new V()};this.heat={L:0,R:0};this.f={L:[.2,.1],R:[.2,.1]};this.gu=0;this.play=0;this.wait=4+5*random();this.free_=1;this.run=0}
 chest(v,o=new V()){return this.g.worldToLocal(this.bones[12].localToWorld(o.copy(v).applyMatrix4(this.inv(12))))}
 turned(v,o=new V()){this.bones[12].getWorldQuaternion(bq);this.g.getWorldQuaternion(q0).invert().multiply(bq).multiply(this.chest0);return o.copy(v).applyQuaternion(q0)}
 join(){const me=this,o=this.soul,P=Object.getPrototypeOf(o);let bad=0;const safe=f=>{if(bad<4)try{f()}catch(e){if(!bad++)oops(e)}},face=P.feelFace
  // the game thinks of a sword that goes back to its place after a fight: there is none
  o.frame=function(dt,I){if(!I.act&&(this.sword==='hand'||this.sheath)){this.sword='back';this.sheath=0;this.draw=0;this.after=null}return P.frame.call(this,dt,I)}
  o.idle=function(dt,I,c,tired){const f=P.idle.call(this,dt,I,c,tired);safe(()=>me.stand(this,dt,I,c));return f};if(face)o.feelFace=function(dt,I,ex,tired){return face.call(this,dt,I,me.look(this,ex),tired)};o.breathe=function(dt,B,tired){safe(()=>me.carry(this,dt,B,this.c));return P.breathe.call(this,dt,B,tired)};return()=>{for(const k of ['frame','idle','breathe','feelFace'])delete o[k]}}
 look(o,ex){const M=o===this.soul&&o.mode==='act'&&this.M;if(!M)return this.play>.5&&(!ex||ex==='calm'||ex==='smile')?'smile':ex;const t=this.t;if(M.face){let f=M.face[0][1];for(const [a,k] of M.face)if(t>=a)f=k;return f}const b=M.arrows.find(a=>a.big);return b&&t>b.loose&&t<b.loose+.34?'shout':'aim'}
 holds(){return true}
 stand(o,dt,I,c){const CH=got.AL.CH,S0=got.AL.STAND.healer,go=(v,to,r)=>v+(to-v)*(1-exp(-r*dt)),e=o.emote&&o.emote.id,busy=e||o.gest||o.gw>.05,hot=!busy&&(o.armedT>0||I.danger&&I.danger.d<7&&this.clock-this.last<14)
  const gu=this.gu=go(this.gu,hot?1:0,hot?9:3.4),k=this.pose_=go(this.pose_===undefined?1:this.pose_,busy||o.weary.x>.3?0:1,5);if(o.weightTo>0)o.weightTo=-o.weightTo
  for(const n in CALM){const i=CH[n][0],a=CALM[n],b=S0[n]||[],w=ALERT[n];for(let j=0;j<a.length;j++){c[i+j]+=(a[j]-(b[j]||0))*k*(1-gu);c[i+j]+=(w[j]-c[i+j])*gu}}if(gu)c[CH.hip[0]+1]+=.005*sin(o.time*5)*gu
  if(e==='sit'){const i=CH.hip[0]+1,d=ease((-c[i]-.60)/.15);if(d>.002)for(const n in SITS){const j=CH[n][0];SITS[n].forEach((v,q)=>c[j+q]+=(v-c[j+q])*d)}}
  // now and then a light comes to her finger, and she looks at it
  const idle=!busy&&gu<.05&&o.weary.x<.1&&!o.landing&&!I.talking;if(!idle)this.mote=0;else if(this.show_)this.mote=1;else if((this.wait-=dt)<0){this.mote=!this.mote;this.wait=this.mote?5.5+3*random():8+7*random()}if(!idle&&this.wait<3)this.wait=3+3*random()
  const p=this.play=go(this.play,this.mote?1:0,this.mote?3.2:4.2),u=ease(p);if(u>.004)for(const n in PLAY){const i=CH[n][0];PLAY[n].forEach((v,j)=>c[i+j]+=(v-c[i+j])*u)}
  // where the hands lie in all this; what a gesture of the game wants with them comes first
  this.hands(o,c,gu,u,k)}
 hands(o,c,gu,u,k){const CH=got.AL.CH,t=o.time,put=(L,h,w,sway=0)=>{if(w<.003)return;const H=HAND[h],s=L?1:-1,i=CH[L?'L':'R'][0],mx=(j,v)=>{c[i+j]+=(v-c[i+j])*w};mx(0,H[1][0]*s);mx(1,H[1][1]+sway);mx(2,H[1][2]);for(const [n,q] of [[3,H[4]],[6,H[2]],[9,H[3]]]){mx(n,q[0]*s);mx(n+1,q[1]);mx(n+2,q[2])}mx(12,1);mx(13,H[5]);mx(14,H[5]*.7);mx(15,1);mx(16,0);this.f[L?'L':'R'][1]+=(H[6]-this.f[L?'L':'R'][1])*w}
  this.f.L[1]=this.f.R[1]=.14;put(0,'up',u);if(u>.004){const i=CH.R[0];c[i]+=.010*sin(t*.9)*u;c[i+1]+=(-.020+.008*sin(t*1.3))*u;c[i+2]+=.055*u}
  // the other hand holds the elbow
  if(u>.004){const i=CH.L[0],w=[-.075,1.045,.190,1,-.35,-.10,-.94,.12,.12,-.04,.80,-.60,1,.30,.20,1,0];for(let j=0;j<17;j++)c[i+j]+=(w[j]-c[i+j])*u}
  put(0,'up',gu,.004*sin(t*5));put(1,'heart',gu)}
 // walking, running and leaping her arms are the game's; only her fingers are lighter than those of somebody who carries a sword
 carry(o,dt,B,c){const m=o.mode;if(m!=='move'&&m!=='air')return;const CH=got.AL.CH;
  // in a leap her arms open a little to the sides, and that is all
  if(m==='air')for(const [k,s] of [['L',1],['R',-1]]){const i=CH[k][0],W=[.335*s,1.030,.060,.55*s,-.30,-1,.62*s,-.70,.36,-.66*s,-.66,-.10,1,.20,.12,.6,0];for(let j=0;j<17;j++)c[i+j]=W[j]}for(const k of ['L','R']){const i=CH[k][0];c[i+13]=min(c[i+13],.34);c[i+14]=min(c[i+14],.24);this.f[k][1]=.10}}
 start(n){this.M=SHOTS[n]||null;this.t=0;this.gone=0;this.mote=0}
 stop(){this.M=null;this.on=false;this.full=0}
 // a hand of the table as it lies just now: where, along, palm, elbow
 spot_(name,L,o){const H=HAND[name],s=L?1:-1,[w,a,m,p]=o;if(H[0]==='c'){this.chest(b0.set(H[1][0]*s,H[1][1],H[1][2]),w);this.turned(b0.set(H[2][0]*s,H[2][1],H[2][2]),a);this.turned(b0.set(H[3][0]*s,H[3][1],H[3][2]),m);this.turned(b0.set(H[4][0]*s,H[4][1],H[4][2]),p)}
  else{const X=this.X,Y=this.Y,Z=this.D,put=(v,q,k=1)=>v.set(0,0,0).addScaledVector(X,q[0]*s*k).addScaledVector(Y,q[1]*k).addScaledVector(Z,q[2]);put(w,[H[1][0],H[1][1],H[1][2]*this.arm]);w.add(this.sh[L?1:0]);put(a,H[2]);put(m,H[3]);put(p,H[4])}return o}
 /* What an arm can do. A place for the hand is taken apart into its joints: which way the elbow looks, how far the forearm is rolled, how far the hand is bent in the wrist and leans to a side.
    Every one of them has an end, as with anybody, and from one place to the next it is the joints that move, each by its own way: so nothing is ever wrung, whatever lies between */
 elbow(L,S,w,po,o){const s=L?1:-1,d=o.d.copy(w).sub(S),far=min(d.length(),this.l[0]+this.l[1]-.002);d.normalize();const e=o.e.copy(po);if(e.lengthSq()<1e-6)e.set(0,-1,0);e.normalize();
  // seen from the chest the elbow looks down, out or back; up only when the hand is high, and never in
  this.bones[12].getWorldQuaternion(bq);this.g.getWorldQuaternion(q0).invert().multiply(bq).multiply(this.chest0);q1.copy(q0).invert();e.applyQuaternion(q1);const dc=b0.copy(d).applyQuaternion(q1),most=dc.y>.55?.55:dc.y>.15?.22:.04;if(e.y>most)e.y=most;if(e.x*s<-.04)e.x=-.04*s;e.addScaledVector(dc,-e.dot(dc));if(e.lengthSq()<.0025)e.set(.5*s,-1,-.4).addScaledVector(dc,-(.5*s*dc.x-dc.y-.4*dc.z));e.normalize();if(e.y>most+.12){e.y=most;e.addScaledVector(dc,-e.dot(dc)).normalize()}e.applyQuaternion(q0)
  const [a,b]=this.l,c=clamp((a*a+far*far-b*b)/(2*a*far),-1,1);o.el.copy(S).addScaledVector(d,c*a).addScaledVector(e,Math.sqrt(1-c*c)*a);o.f.copy(S).addScaledVector(d,far).sub(o.el).normalize();o.k.crossVectors(e,d).normalize().multiplyScalar(s);return o}
 // -> roll of the forearm (the palm to her middle is 0, down is +, up is -), bend of the wrist (to the palm is +), lean to the side
 joints(L,S,q,o){const s=L?1:-1,[w,a,m,po]=q;this.elbow(L,S,w,po,o);const h=b1.copy(a).normalize(),p=b2.copy(m).addScaledVector(h,-m.dot(h)).normalize();bq.setFromUnitVectors(h,o.f);p.applyQuaternion(bq);let roll=atan2(b0.crossVectors(o.k,p).dot(o.f),o.k.dot(p))*s;const side=b0.crossVectors(o.f,p),bend=atan2(h.dot(p),h.dot(o.f)),lean=Math.asin(clamp(h.dot(side),-1,1));if(roll>2.5)roll-=T2*(roll-T2>-2.5?1:0);
  o.j[0]=clamp(roll,-1.36,1.46);o.j[1]=clamp(bend,-.98,1.02);o.j[2]=clamp(lean,-.38,.38);return o}
 limb(L,K,t){const n=K.length;let i=0;while(i<n-1&&K[i+1][0]<=t)i++;const A=K[i],Z=K[min(i+1,n-1)],u=Z[0]>A[0]?clamp((t-A[0])/(Z[0]-A[0])):0,e=ease(u),k=L?'L':'R',s=L?1:-1,S=this['s'+k]||(this['s'+k]=[0,1,2,3].map(()=>[new V(),new V(),new V(),new V()])),J=this.J||(this.J=[0,1,2].map(()=>({d:new V(),e:new V(),el:new V(),f:new V(),k:new V(),j:[0,0,0]}))),sh=this.sh[L?1:0]
  const at=(j,o)=>this.spot_(K[clamp(j,0,n-1)][1],L,o),a=at(i,S[1]),z=at(i+1,S[2]),P=[];if(i>0)P.push([K[i-1][0],at(i-1,S[0])[0]]);P.push([A[0],a[0]]);if(Z!==A)P.push([Z[0],z[0]]);if(i+2<n)P.push([K[i+2][0],at(i+2,S[3])[0]])
  const w=way(P,t,new V()),p=this.joints(L,sh,a,J[0]),q=this.joints(L,sh,z,J[1]),j=[0,1,2].map(x=>mix(p.j[x],q.j[x],e)),po=p.e.lerp(q.e,e);if(this.shift)this.shift(L,t,w)
  // the elbow for this very moment, and the hand as its joints say
  const o=this.elbow(L,sh,w,po,J[2]),pm=o.k.clone().applyAxisAngle(o.f,j[0]*s),side=new V().crossVectors(o.f,pm),al=o.f.clone().multiplyScalar(cos(j[1])*cos(j[2])).addScaledVector(pm,sin(j[1])*cos(j[2])).addScaledVector(side,sin(j[2]));bq.setFromUnitVectors(o.f,al);pm.applyQuaternion(bq);this[k](w,o.e,al,pm,1);const h=HAND[A[1]],g=HAND[Z[1]];this.f[k][0]=mix(h[5],g[5],e);this.f[k][1]=mix(h[6],g[6],e)}
 /* The moves of the sword are danced on bent knees with the heels in the air. She stands on her soles, her legs as long as they are: a heel comes up only as far as a step needs it.
    What is in the air stays as it is */
 legs(){const b=this.bones,g=this.g;if(!this.feet)this.feet=[[27,26,25,24],[31,30,29,28]].map(I=>{const M=I.map(i=>this.inv(i).clone().invert()),P=M.map(m=>new V().setFromMatrixPosition(m)),G=M.map(m=>new Q().setFromRotationMatrix(new M4().extractRotation(m)));return {I,back:P[2].clone().sub(P[3]),yaw:atan2(P[3].x-P[2].x,P[3].z-P[2].z),y:P[3].y,foot:G[2],toe:G[3],l:[P[0].distanceTo(P[1]),P[1].distanceTo(P[2])]}})
  g.getWorldQuaternion(q0).invert();const own=i=>b[i].getWorldQuaternion(new Q()).premultiply(q0);for(const f of this.feet){const [a,k,h,o]=f.I,H=at_(b[a],g),N=at_(b[k],g),A=at_(b[h],g),Z=at_(b[o],g),w=1-ease((Z.y-f.y-.015)/.050);if(w<.003)continue
   // the way the foot looks is read from the foot itself: with the heel high up the toes may lie right under the ankle, and then a line from one to the other says nothing
   const fw=new V(sin(f.yaw),0,cos(f.yaw)).applyQuaternion(own(h).multiply(f.foot.clone().invert())),yaw=atan2(fw.x,fw.z),dy=yaw-f.yaw,turn=new Q().setFromAxisAngle(UPW,dy),flat=f.back.clone().applyQuaternion(turn),side=new V(cos(yaw),0,-sin(yaw)),top=f.l[0]+f.l[1]-.0055,at=u=>flat.clone().applyAxisAngle(side,u).add(Z);let u=0;if(at(0).distanceTo(H)>top){let lo=0,hi=.95;for(let i=0;i<9;i++){const m=(lo+hi)/2;if(at(m).distanceTo(H)>top)lo=m;else hi=m}u=hi}
   const to=at(u),D=to.clone().sub(H),far=min(D.length(),top);D.normalize();const pole=N.clone().sub(H);pole.addScaledVector(D,-pole.dot(D)).normalize().multiplyScalar(.3).add(b0.set(sin(yaw)*.7,.05,cos(yaw)*.7));pole.addScaledVector(D,-pole.dot(D)).normalize();const c=clamp((f.l[0]*f.l[0]+far*far-f.l[1]*f.l[1])/(2*f.l[0]*far),-1,1),n=H.clone().addScaledVector(D,c*f.l[0]).addScaledVector(pole,Math.sqrt(1-c*c)*f.l[0]),was=[a,k,h,o].map(i=>b[i].quaternion.clone())
   const G0=own(a),G1=own(k),P0=own(32);G0.premultiply(new Q().setFromUnitVectors(N.clone().sub(H).normalize(),n.clone().sub(H).normalize()));G1.premultiply(new Q().setFromUnitVectors(A.clone().sub(N).normalize(),to.clone().sub(n).normalize()));const G2=f.foot.clone().premultiply(turn).premultiply(new Q().setFromAxisAngle(side,u)),G3=f.toe.clone().premultiply(turn)
   const L=[P0.invert().multiply(G0),G0.clone().invert().multiply(G1),G1.clone().invert().multiply(G2),G2.clone().invert().multiply(G3)];f.I.forEach((i,j)=>{b[i].quaternion.slerpQuaternions(was[j],L[j],w)});b[a].updateMatrixWorld(true)}}
 shot(t,dir){const M=this.M;if(!M)return;this.t=t;this.D.copy(dir).normalize();const b=this.bones,g=this.g;g.updateMatrixWorld(true);this.legs();const L=M.arrows;let i=0;while(i<L.length&&t>=L[i].loose)i++;const a=L[i]||null,p=L[i-1]||null
  this.X=(this.X||new V()).crossVectors(UPW,this.D).normalize();this.Y=(this.Y||new V()).crossVectors(this.D,this.X);this.sh=[at_(b[10],g),at_(b[4],g)];this.top.copy(this.Y)
  this.on=!!a&&t>=a.nock;this.full=a?ease((t-a.nock)/(a.full-a.nock)):0;this.big=!!(a&&a.big)
  // how bright the finger is: it fills, flashes, and fades
  for(const k of ['L','R']){let h=0;if(a&&(a.hand==='B'||a.hand===k))h=ease((t-a.nock)/max(.01,a.full-a.nock));if(p&&(p.hand==='B'||p.hand===k))h=max(h,1.15*exp(-(t-p.loose)*9));if(M.draw&&k==='R')h=max(h,.80*ease((t-M.draw[0]+.22)/.18)*(1-ease((t-M.draw[1])/.22)));this.heat[k]=h}
  const F=M.draw;this.shift=F?(L_,t,w)=>{if(L_||t<F[0]||t>F[1])return;// the line she draws in the air: a heart, before her face
    const u=(t-F[0])/(F[1]-F[0]),v=clamp((u-.16)/.70),s=T2*(ease(v)*.4+v*.6)+PI,q=ease(u/.16)*(1-ease((u-.86)/.14)),x=16*Math.pow(sin(s),3),y=13*cos(s)-5*cos(2*s)-2*cos(3*s)-cos(4*s);w.x+=(.185+x*.0098)*q;w.y+=(-.175+y*.0098)*q;w.z+=.140*q}:null
  this.limb(true,M.L,t);this.limb(false,M.R,t)}
 // the gestures of the game were made for arms that hang down; from her folded hands some of them would wring the wrist on their way. Here every forearm and hand is held within what it can do
 tame(){const b=this.bones,g=this.g,ax=got.van.axes;g.updateMatrixWorld(true);g.getWorldQuaternion(q0).invert();const gi=q0.clone();for(const [L,A,E,H] of [[true,4,3,2],[false,10,9,8]]){const s=L?1:-1,S=at_(b[A],g),el=at_(b[E],g),w=at_(b[H],g),d=w.clone().sub(S).normalize(),e=el.clone().sub(S),f=w.clone().sub(el).normalize();e.addScaledVector(d,-e.dot(d));const bent=e.length();if(bent<.012)continue;e.divideScalar(bent)
   const R=b[H].getWorldQuaternion(new Q()).premultiply(gi).multiply(new Q().setFromRotationMatrix(this.inv(H))),h=new V(...ax[H][0]).applyQuaternion(R).normalize(),m=new V(...ax[H][1]).applyQuaternion(R),p=m.addScaledVector(h,-m.dot(h)).normalize(),k=e.clone().cross(d).normalize().multiplyScalar(s)
   bq.setFromUnitVectors(h,f);p.applyQuaternion(bq);let roll=atan2(b0.crossVectors(k,p).dot(f),k.dot(p))*s;const side=new V().crossVectors(f,p),bend=atan2(h.dot(p),h.dot(f)),lean=Math.asin(clamp(h.dot(side),-1,1));if(roll>2.6)roll-=T2
   const r1=bent<.016?roll:clamp(roll,-1.45,1.52),b1_=clamp(bend,-1.12,1.12),l1=clamp(lean,-.50,.50);if(r1===roll&&b1_===bend&&l1===lean)continue
   const pm=k.clone().applyAxisAngle(f,r1*s),sd=new V().crossVectors(f,pm),al=f.clone().multiplyScalar(cos(b1_)*cos(l1)).addScaledVector(pm,sin(b1_)*cos(l1)).addScaledVector(sd,sin(l1));bq.setFromUnitVectors(f,al);pm.applyQuaternion(bq);this[L?'L':'R'](w,e,al,pm,1)}}
 // the fingers, where their tips are, and whether something left them. dt: how long since the last picture
 after(dt){const b=this.bones,g=this.g,o=this.soul,act=o.mode==='act';this.clock+=dt;if(!act&&this.M)this.stop();const M=act?this.M:null,c=o.curl
  if(M){this.last=this.clock;c[0]=clamp(this.f.R[0]);c[1]=clamp(this.f.R[0]*.75);c[2]=clamp(this.f.L[0]);c[3]=clamp(this.f.L[0]*.75)}
  else{for(const k of ['L','R'])this.heat[k]=k==='R'?ease(this.play):0;if(!act&&(o.mode==='stand'||o.mode==='air'))this.tame()}
  // sitting, dancing, lying there: the first finger bends with the others
  const tied=act||(o.mode==='stand'&&!o.emote&&!o.gest)||o.mode==='move'||o.mode==='air';for(const q of this.fingers){const L=q.k==='L',all=c[L?2:0],want=tied?(this.f[q.k][1]>.13&&!act?.10+.9*all*.8:this.f[q.k][1]):.08+.90*all;q.i=q.i===undefined||act?want:q.i+(want-q.i)*(1-exp(-12*dt));q.a.quaternion.copy(q.q).multiply(bq.setFromAxisAngle(q.ax,q.i*1.32));q.b.quaternion.copy(q.r).multiply(bq.setFromAxisAngle(q.ax,max(0,q.i)*1.45))}
  g.updateMatrixWorld(true);for(const q of this.fingers)g.worldToLocal(q.b.localToWorld(this.tip[q.k].copy(q.end)))
  const a=M&&(M.arrows.find(a=>this.t<a.loose)||M.arrows[M.arrows.length-1]);if(a&&a.hand==='B')this.gripAt.copy(this.tip.L).add(this.tip.R).multiplyScalar(.5);else this.gripAt.copy(this.tip[a&&a.hand==='L'?'L':'R']);this.n.copy(this.gripAt)
  if(M){let i=0;for(const a of M.arrows){if(this.t>=a.loose&&!(this.gone>>i&1)){this.gone|=1<<i;if(a.hand==='B')this.gripAt.copy(this.tip.L).add(this.tip.R).multiplyScalar(.5);else this.gripAt.copy(this.tip[a.hand==='L'?'L':'R']);if(this.onloose)this.onloose(this,a,i,this.gripAt,this.gripAt)}i++}}}
 open(D,want){return want}
 free(){}}
for(const k in SHOTS){const M=SHOTS[k];M.cut=[[M.arrows[0].loose,M.arrows[0].loose+.05]];M.step=0}
// she stands tall: her knees give as much as a step asks for, and no more
for(const k of ['h0','h1','h2','h3','h4','h5','h7'])for(const q of SHOTS[k].keys)if(!q.tall){q.tall=1;q.hip=q.hip.slice();if(q.hip[1]<0)q.hip[1]=q.hip[1]*.15-.001}
for(const q of SHOTS.h6.keys)if(!q.tall){q.tall=1;q.hip=q.hip.slice();if(q.hip[1]<0)q.hip[1]*=.36}
// nor does she bend her back more than a little, forwards or backwards
for(const k of ['h0','h1','h2','h3','h4','h5','h6','h7'])for(const q of SHOTS[k].keys)if(!q.up){q.up=1;const L=['pel','sp','ch'],a=L.reduce((s,n)=>s+q[n][0],0),most=k==='h6'?.20:.13,m=abs(a)>most?most/abs(a):1;if(m<1){for(const n of L){q[n]=q[n].slice();q[n][0]*=m}q.hd=q.hd.slice();q.hd[0]+=a*(1-m)*.8}}
// and her feet a hand's breadth further apart than one would think: so her legs never cross, from wherever one looks
for(const k of ['h0','h1','h2','h3','h4','h5','h6','h7','g1','g2'])for(const s of 'LR')for(const q of SHOTS[k].feet[s])q.to[0]*=1.36
const LIKE_H={c1:'h1',c2:'h2',c3:'h3',c4:'h4',c5:'h5',c6:'h6',c7:'h7',rush:'g1',sweep:'g2',lift:'g3',burst:'g4'}
/* ---- small helpers, the arrow, and the moves of the archer and of the healer in the room ---- */
const up_=new V(0,1,0),at_=(b,g,o=new V())=>g.worldToLocal(b.getWorldPosition(o))
// a turn about the upright axis of the figure, given to one bone
function twist(b,g,a){if(!a)return;b.parent.getWorldQuaternion(q0);g.getWorldQuaternion(q1).invert();q0.premultiply(q1);q2.setFromAxisAngle(up_,a).premultiply(q0.clone().invert()).multiply(q0);b.quaternion.premultiply(q2);b.updateMatrixWorld(true)}
const SOLO={s0:1,h0:1,g1:1} // these have a way of their own to turn
Object.assign(Figure.prototype,{
 // one of the moves of the game, played on the dais. list: one after the other
 act(...list){if(!got.combo||this.move)return;const s=this.soul,b=this.bones;s.stop();s.gest=null;s.wait=9;this.gazeAt=null;this.move={list,n:null,st:got.combo.state(),q:new Q(),from:[],hip:new V(),age:0,all:0,fade:.16,yaw:this.I.yaw};this.next_()},
 shoot(){this.act(this.who==='healer'?'h0':'s0')},volley(){const k=this.who==='healer'?'h':'s';this.act(...[1,2,3,4,5,6,7].map(i=>k+i))},bless(){this.act('g1')},
 next_(){const m=this.move,b=this.bones,I=this.I,n=m.list.shift(),was=m.n;if(!n){const y=was?got.combo.yaw(was,SHOTS[was].dur):0;I.yaw=wrap(I.yaw+y);this.move=null;I.act=I.drawn=false;const s=this.soul;s.wait=4;if(was==='s0'||this.who==='healer'){s.sword='back';s.sheath=s.armedT=s.guard.x=s.guard.v=0}else s.armedT=.5;this.bow.stop();return}
  if(was){I.yaw=wrap(I.yaw+got.combo.yaw(was,SHOTS[was].dur));m.age=9}else{for(const i of got.RIG)m.from[i]=b[i].quaternion.clone();m.hip.copy(b[32].position);m.age=0}
  m.n=n;m.t=0;got.combo.with(m.st,()=>got.combo.begin(n,this.soul.B,I.x,I.z,this.g.rotation.y));this.bow.start(n)},
 strike(dt){const I=this.I,b=this.bones,C=got.combo;let m=this.move;m.t+=dt;m.all+=dt;if(m.t>=SHOTS[m.n].dur){const over=m.t-SHOTS[m.n].dur;this.next_();m=this.move;if(!m)return false;m.t=over}
  const yaw=I.yaw+C.yaw(m.n,m.t)+(SOLO[m.n]?0:MARK*ease(m.all/.20));this.turn=yaw;this.lift=C.rise(m.n,m.t);C.with(m.st,()=>C.pose(m.n,m.t,I.x,I.z,yaw,b,got.RIG,m.q));const to=m.yaw+(m.n==='g1'?0:MARK)-yaw;this.bow.shot(m.t,b0.set(sin(to),.03,cos(to)))
  m.age+=dt;const k=ease(m.age/m.fade);if(k<1){for(const i of got.RIG)b[i].quaternion.slerp(m.from[i],1-k);b[32].position.lerp(m.hip,1-k)}return true}})
/* an arrow that is half light: 0.7 m, the feathers at its foot */
let quill=null
function arrow_(){if(quill)return quill;const P=[],N=[],C=[],X=[],put=(g,c,a=0)=>{const p=g.attributes.position,n=g.attributes.normal,o=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c>>16,c>>8&255,c&255,a)}for(let i=0;i<g.index.count;i++)X.push(o+g.index.getX(i))}
 put(new T.CylinderGeometry(.0030,.0030,.66,6).translate(0,.33,0),0x8a6a50);put(new T.ConeGeometry(.0105,.050,4).translate(0,.685,0),0xbfeaff,255)
 for(let i=0;i<3;i++){const g=new T.BufferGeometry(),q=[[.002,.092],[.0105,.076],[.0165,.036],[.0150,.020],[.0070,.012],[.002,.015]],p=[],n=[],ix=[];for(const s of [1,-1]){for(const [x,y] of q){p.push(x,y,s*.0004);n.push(0,0,s)}}for(let k=1;k<5;k++)ix.push(0,k+1,k,6,6+k,7+k);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);put(g.rotateY(i*2.0944+.5),i?0xeeecf6:0xcf6d62)}
 quill=new T.BufferGeometry();quill.setAttribute('position',new T.Float32BufferAttribute(P,3));quill.setAttribute('normal',new T.Float32BufferAttribute(N,3));quill.setAttribute('paint',new T.BufferAttribute(new Uint8Array(C),4,true));quill.setIndex(X);return quill}
class Arrow{constructor(f){const m=this.m=new T.Mesh(arrow_(),f.mat);if(f.mask)m.layers.mask=f.mask;m.frustumCulled=false;m.visible=false;m.name='arrow';f.g.add(m)}
 show(on){this.m.visible=on}
 at(p,dir,k=1){const g=this.m;g.visible=k>.01;g.position.copy(p);g.quaternion.setFromUnitVectors(up_,dir);g.scale.set(1,max(.01,k),1)}
 free(){this.m.parent&&this.m.parent.remove(this.m)}}
/* ---- the place where they stand ---- */
const SHADE=`uniform highp sampler2D sunMap;uniform mat4 sunM;uniform float sunK;float far_(vec2 u){return dot(texture2D(sunMap,u),(255./256.)/vec4(16777216.,65536.,256.,1.));}
float sunAt(vec3 p){if(sunK<.5)return 1.;vec3 q=(sunM*vec4(p,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return 1.;float s=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++)s+=step(q.z-.0012,far_(q.xy+vec2(float(x),float(y))*.0014));return s/25.;}`
const DAIS_V='varying vec3 wW,wN,wP;void main(){wP=position;vec4 w=modelMatrix*vec4(position,1.);wW=w.xyz;wN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}'
const DAIS_F=`varying vec3 wW,wN,wP;uniform sampler2D map;uniform vec3 lit,glow;uniform vec4 foot[6];uniform float kind,time,size,burst;${SHADE}
void main(){vec3 n=normalize(wN),V=normalize(cameraPosition-wW);float r=length(wP.xz),s=sunAt(wW),d=dot(n,lit)*.5+.5;vec3 c;
 if(kind<.5){c=texture2D(map,wP.xz/(2.*size)+.5).rgb;float o=1.;for(int i=0;i<6;i++){vec2 q=wW.xz-foot[i].xy;o*=1.-foot[i].w*.60*exp(-dot(q,q)*150.)-foot[i].w*.20*exp(-dot(q,q)*22.);}
  float g=pow(1.-max(0.,V.y),4.);c=mix(c,vec3(1.,.90,.86),g*.30);c*=mix(vec3(.60,.60,.82),vec3(1.05,1.02,.985),s)*o;
  // light that runs round the ring of blue when somebody has changed
  float a=atan(wP.z,wP.x),b=smoothstep(.79,.81,r/size)*(1.-smoothstep(.925,.945,r/size));c+=glow*b*(.10+.10*sin(a*3.-time*1.4)+burst*1.1);}
 else{float gold=step(1.5,kind);vec3 R=reflect(-V,n);float k=.5+.5*dot(R,normalize(lit+vec3(0.,.5,0.)));vec3 g=mix(vec3(.62,.39,.15),vec3(1.,.83,.46),smoothstep(.36,.66,k))+vec3(.75,.68,.5)*smoothstep(.90,.97,k);
  float t=smoothstep(.44,.60,d);vec3 m=mix(vec3(.62,.66,.88),vec3(.97,.97,1.),t);float y=wP.y;float bl=smoothstep(.0,.006,y+.112)*smoothstep(.0,.006,-.046-y);float wv=.5+.5*sin(atan(wP.z,wP.x)*40.);m=mix(m,mix(vec3(.16,.30,.66),vec3(.30,.55,.95),t),bl*.92);m=mix(m,g,bl*step(.80,wv)*smoothstep(.022,.016,abs(y+.079)));
  c=mix(m,g,gold);c*=mix(.80,1.,s);}
 gl_FragColor=vec4(c,1.);}`
// marble, a compass star, a ring of blue enamel with gold in it
function inlay(n=1024){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),m=n/2,R=k=>k*m,ringOf=(r,w,s)=>{g.beginPath();g.arc(0,0,R(r),0,7);g.lineWidth=R(w);g.strokeStyle=s;g.stroke()};g.translate(m,m)
 let q=g.createRadialGradient(0,0,0,0,0,m);q.addColorStop(0,'#ffffff');q.addColorStop(.55,'#f3f4fd');q.addColorStop(1,'#dfe4f6');g.fillStyle=q;g.fillRect(-m,-m,n,n)
 let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;g.lineCap='round';for(let i=0;i<26;i++){let x=(rnd()-.5)*n*.8,y=(rnd()-.5)*n*.8,a=rnd()*7;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){a+=(rnd()-.5)*1.1;x+=cos(a)*n*.05;y+=sin(a)*n*.05;g.lineTo(x,y)}g.strokeStyle='rgba(150,158,205,'+(.05+.08*rnd())+')';g.lineWidth=1+rnd()*2.5;g.stroke()}
 // the star
 const ray=(a,L,w,l,d)=>{g.save();g.rotate(a);for(const [s,f] of [[-1,l],[1,d]]){g.beginPath();g.moveTo(0,-R(L));g.lineTo(s*R(w),-R(w)*1.05);g.lineTo(0,0);g.closePath();g.fillStyle=f;g.fill()}g.restore()}
 for(let i=0;i<8;i++)ray(i*PI/4+PI/8,.47,.075,'#d5dcf4','#bcc7ea');for(let i=0;i<4;i++)ray(i*PI/2+PI/4,.56,.105,'#c4d0f1','#a3b4e2');for(let i=0;i<4;i++)ray(i*PI/2,.70,.120,'#f2d58f','#d7a94f')
 g.beginPath();g.arc(0,0,R(.092),0,7);g.fillStyle='#fdfcff';g.fill();ringOf(.092,.014,'#d9ae55');g.beginPath();g.arc(0,0,R(.050),0,7);g.fillStyle='#6d8fe6';g.fill()
 ringOf(.585,.008,'#d9ae55');ringOf(.610,.004,'#d9ae55');for(let i=0;i<48;i++){const a=i*PI/24;g.beginPath();g.arc(cos(a)*R(.640),sin(a)*R(.640),R(i%4?.0055:.011),0,7);g.fillStyle=i%4?'#c3cdec':'#d9ae55';g.fill()}
 // enamel
 q=g.createRadialGradient(0,0,R(.80),0,0,R(.94));q.addColorStop(0,'#2a5cc0');q.addColorStop(.5,'#4c8bea');q.addColorStop(1,'#2450a8');g.beginPath();g.arc(0,0,R(.87),0,7);g.lineWidth=R(.130);g.strokeStyle=q;g.stroke();ringOf(.802,.014,'#e2ba62');ringOf(.938,.014,'#e2ba62')
 for(let i=0;i<24;i++){g.save();g.rotate(i*PI/12);g.translate(0,-R(.87));if(i%2){g.beginPath();for(let k=0;k<8;k++){const a=k*PI/4,r=R(k%2?.010:.040);g[k?'lineTo':'moveTo'](sin(a)*r,-cos(a)*r)}g.closePath();g.fillStyle='#ffe9b0';g.fill()}else{g.strokeStyle='#f3cf7c';g.lineWidth=R(.007);for(const s of [-1,1]){g.beginPath();g.moveTo(s*R(.012),0);g.bezierCurveTo(s*R(.030),-R(.038),s*R(.070),-R(.030),s*R(.062),R(.004));g.stroke();g.beginPath();g.moveTo(s*R(.012),0);g.bezierCurveTo(s*R(.030),R(.038),s*R(.070),R(.030),s*R(.062),-R(.004));g.stroke()}g.beginPath();g.arc(0,0,R(.013),0,7);g.fillStyle='#ffe9b0';g.fill()}g.restore()}
 const t=new T.CanvasTexture(c);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
/* ---- petals and motes, moved by the graphics chip ---- */
function drift(n,time){const g=new T.BufferGeometry(),p=new Float32Array(n*12),s=new Float32Array(n*16),ix=[];for(let i=0;i<n;i++){const a=[random(),random(),random(),i%5<3?1:0];for(let k=0;k<4;k++){p.set([k%3?1:-1,k<2?-1:1,0],i*12+k*3);s.set(a,i*16+k*4)}ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('seed',new T.BufferAttribute(s,4));g.setIndex(ix)
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time},vertexShader:`attribute vec4 seed;uniform float time;varying vec2 p;varying vec3 k;void main(){float petal=seed.w,sp=mix(.05,.16,seed.z)*mix(-.55,1.,petal),t=time*sp+seed.y;vec3 o=vec3(mix(-2.3,2.3,fract(seed.x+time*.006*(1.+seed.z)))+.16*sin(time*.7+seed.x*40.),mix(2.7,-.15,fract(t)),mix(-1.9,1.5,seed.z)+.12*cos(time*.6+seed.y*30.));
  float a=time*(.6+seed.x)+seed.y*20.;vec2 c=position.xy;c=mat2(cos(a),sin(a),-sin(a),cos(a))*c;c.y*=mix(1.,.45+.55*sin(a*1.3),petal);vec4 v=viewMatrix*vec4(o,1.);float s=mix(.009+.008*seed.y,.020+.012*seed.y,petal);v.xy+=c*s;gl_Position=projectionMatrix*v;p=position.xy;float f=fract(t);k=vec3(petal,smoothstep(0.,.12,f)*smoothstep(1.,.86,f)*(petal>.5?.92:.55+.45*sin(time*2.3+seed.x*50.)),seed.x);}`,
  fragmentShader:`varying vec2 p;varying vec3 k;void main(){float a;vec3 c;if(k.x>.5){float d=length(p*vec2(1.25,.95)+vec2(0.,.10*p.x*p.x))-.80*(1.-.16*smoothstep(.5,.9,p.y)*smoothstep(.2,.0,abs(p.x)));a=smoothstep(.10,-.06,d);c=mix(vec3(1.,.72,.80),vec3(1.,.93,.95),smoothstep(-.8,.8,p.y)+.2*k.z);}else{float d=length(p);a=exp(-d*d*5.)*.8+smoothstep(.34,.10,d);c=mix(vec3(1.,.86,.52),vec3(1.,.97,.82),a);}a*=k.y;if(a<.01)discard;gl_FragColor=vec4(c,min(1.,a));}`}));m.frustumCulled=false;m.renderOrder=5;return m}
/* ---- light: rings, sparks, a column when something new is put on ---- */
const FX_F=`varying vec2 p;varying vec3 wN,wW;uniform float kind,u,time;uniform vec3 hue;
void main(){float a=0.;vec3 c=hue;if(kind<.5){float d=length(p),q=1.-u;float w=mix(.05,.16,u);a=smoothstep(w,0.,abs(d-mix(.18,.90,1.-q*q)))*q+exp(-d*d*9.)*q*q*.8;}
 else if(kind<1.5){float y=p.y,b=.5+.5*sin(p.x*62.+sin(p.x*17.)*3.);float h=u*1.7;a=(smoothstep(h,h-.75,y)*smoothstep(h-1.05,h-.35,y))*(.12+.55*b*b)*smoothstep(0.,.10,y)*(1.-u*u)*smoothstep(.04,.85,abs(wN.z));c=mix(hue,vec3(1.),.25*b);}
 else if(kind<2.5){float d=length(p);a=exp(-d*d*7.)*.9+exp(-d*d*60.);float s=max(0.,1.-abs(p.x)*9.)*max(0.,1.-abs(p.y)*1.3)+max(0.,1.-abs(p.y)*9.)*max(0.,1.-abs(p.x)*1.3);a=(a+s*.8)*u;c=mix(hue,vec3(1.),clamp(exp(-d*d*26.),0.,1.));}
 else{float x=p.x*.5+.5;a=exp(-p.y*p.y*14.)*smoothstep(0.,.55,x)*smoothstep(1.,.93,x)*(1.-u);c=mix(hue,vec3(1.),exp(-p.y*p.y*60.));}
 gl_FragColor=vec4(c*a,a*.0);}`
const fxMat=(kind,hue)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,uniforms:{kind:{value:kind},u:{value:0},time:{value:0},hue:{value:new T.Color(...hue)}},vertexShader:kind===1?'varying vec2 p;varying vec3 wN,wW;void main(){p=vec2(uv.x,uv.y);wN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}':'varying vec2 p;varying vec3 wN,wW;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FX_F})
class Lights{constructor(scene){this.L=[];this.scene=scene;const flat=new T.PlaneGeometry(1,1);this.ring=this.one(flat.clone().rotateX(-PI/2),0,[.62,.80,1]);this.column=this.one(new T.CylinderGeometry(.46,.52,2.1,40,1,true).translate(0,1.05,0),1,[.70,.82,1]);this.star=this.one(flat,2,[.70,.86,1])
  // sparks that rise round whoever has changed
  const n=44,g=new T.BufferGeometry(),p=new Float32Array(n*12),s=new Float32Array(n*16),ix=[];for(let i=0;i<n;i++){const a=[random(),random(),random(),random()];for(let k=0;k<4;k++){p.set([k%3?1:-1,k<2?-1:1,0],i*12+k*3);s.set(a,i*16+k*4)}ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('seed',new T.BufferAttribute(s,4));g.setIndex(ix)
  this.sparks=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,uniforms:{u:{value:1},hue:{value:new T.Color(1,.9,.6)}},vertexShader:'attribute vec4 seed;uniform float u;varying vec2 p;varying float f;void main(){float t=clamp((u-seed.x*.35)/.65,0.,1.),a=seed.y*6.283+t*2.2*(seed.z-.3),r=mix(.30,.62,seed.w)*(1.-.25*t);vec3 o=vec3(sin(a)*r,mix(.02,1.95,t*(.45+.55*seed.z)),cos(a)*r);vec4 v=modelViewMatrix*vec4(o,1.);v.xy+=position.xy*(.018+.034*seed.w)*sin(t*3.1416);gl_Position=projectionMatrix*v;p=position.xy;f=sin(t*3.1416);}',fragmentShader:'varying vec2 p;varying float f;uniform vec3 hue;void main(){float s=max(0.,1.-abs(p.x)*8.)*max(0.,1.-abs(p.y))+max(0.,1.-abs(p.y)*8.)*max(0.,1.-abs(p.x)),d=length(p);float a=(s+exp(-d*d*22.))*f;gl_FragColor=vec4(mix(hue,vec3(1.),exp(-d*d*30.))*a,0.);}'}));this.sparks.frustumCulled=false;this.sparks.visible=false;this.sparks.renderOrder=6;scene.add(this.sparks);this.T=[]}
 one(g,kind,hue){const m=new T.Mesh(g,fxMat(kind,hue));m.visible=false;m.frustumCulled=false;m.renderOrder=6;this.scene.add(m);return m}
 run(m,time,f){this.T=this.T.filter(x=>x.m!==m);this.T.push({m,t:0,time,f});m.visible=true}
 frame(dt){for(const x of this.T){x.t+=dt;const u=min(1,x.t/x.time);x.m.material.uniforms.u.value=u;x.f&&x.f(u,x.m);if(u>=1)x.m.visible=false}this.T=this.T.filter(x=>x.t<x.time)}
 // something new is on
 bloom(p,hue){for(const m of [this.ring,this.column,this.sparks]){m.position.set(p.x,.012,p.z);m.material.uniforms.hue.value.setRGB(...hue)}this.run(this.ring,.75,(u,m)=>m.scale.setScalar(2.3));this.run(this.column,.95);this.run(this.sparks,1.25)}
 charge(at,k,cam,t){if(this.T.some(x=>x.m===this.star))return;const m=this.star;m.visible=k>.01;if(!m.visible)return;m.position.copy(at);m.quaternion.copy(cam.quaternion);m.scale.setScalar(.10+.34*k+.03*sin(t*40)*k);m.material.uniforms.u.value=k*.85}
 free(){for(const m of [this.ring,this.column,this.star,this.sparks]){m.geometry.dispose();m.material.dispose()}}}
/* ---- everything that is seen in three dimensions ---- */
// one stands in front, the others behind, at both sides. Whoever comes forward gives his place to the one who makes room; they pass each other without touching
const FRONT={x:.02,z:.20},REARS=[{x:-.70,z:-.62,out:{x:-.62,z:.02},way:{x:-.10,z:-.55}},{x:.68,z:-.62,out:{x:.64,z:.02},way:{x:.12,z:-.55}}],SIZE=1.16
class Stage{
 // healer: her body is here
 constructor(r,healer){this.r=r;const s=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(21,1,.2,40);this.cam.layers.enable(1);this.time={value:0};this.sun={sunMap:{value:null},sunM:{value:new M4()},sunK:{value:0}};this.lit=new V(-.46,.66,.60).normalize()
  this.figs={sword:new Figure('sword',this.sun),archer:new Figure('archer',this.sun)};if(healer)this.figs.healer=new Figure('healer',this.sun)
  // one picture of the shade for all of them and the dais
  const N=T.NearestFilter;this.dark=new T.WebGLRenderTarget(1024,1024,{minFilter:N,magFilter:N,generateMipmaps:false,stencilBuffer:false});this.sun.sunMap.value=this.dark.texture;this.sunEye=new T.OrthographicCamera(-1.55,1.55,1.55,-1.55,0,9);this.sunEye.layers.set(9);const D=k=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,skinning:k,side:T.DoubleSide,blending:T.NoBlending});this.cast=[D(true),D(false)]
  for(const k in this.figs)this.has(k)
  const u={map:{value:inlay()},lit:{value:this.lit},glow:{value:new T.Color(.45,.65,1)},foot:{value:[0,1,2,3,4,5].map(()=>new T.Vector4(0,0,0,0))},time:this.time,size:{value:SIZE},burst:{value:0},...this.sun};this.du=u
  const mat=kind=>new T.ShaderMaterial({uniforms:{...u,kind:{value:kind}},vertexShader:DAIS_V,fragmentShader:DAIS_F}),P=(...L)=>L.map(([x,y])=>new T.Vector2(x,y)),d=this.dais=new T.Group();s.add(d)
  const lathe=(k,...L)=>{const m=new T.Mesh(new T.LatheGeometry(P(...L),96),mat(k));m.material.side=T.DoubleSide;d.add(m);return m};d.add(new T.Mesh(new T.CircleGeometry(SIZE*.985,96).rotateX(-PI/2),mat(0)))
  lathe(2,[SIZE*.955,.0005],[SIZE*.962,.010],[SIZE*.975,.0150],[SIZE*.990,.0155],[SIZE*1.004,.010],[SIZE*1.010,.000],[SIZE*1.006,-.012],[SIZE*.996,-.020]);lathe(1,[SIZE*.996,-.018],[SIZE*.990,-.034],[SIZE*.990,-.125],[SIZE*1.010,-.135]);lathe(2,[SIZE*1.000,-.128],[SIZE*1.020,-.130],[SIZE*1.032,-.138],[SIZE*1.030,-.150],[SIZE*1.02,-.156]);lathe(1,[SIZE*1.02,-.155],[SIZE*1.14,-.157],[SIZE*1.15,-.166],[SIZE*1.15,-.26])
  this.drift=drift(46,this.time);s.add(this.drift);this.fx=new Lights(s);this.lux=new Lux(s);this.view={x:.0,y:.9,h:2.05,turn:0};this.now={x:0,y:.9,h:2.6,cx:.5};this.want={...this.now,h:2.05};this.zoom=1;this.old=null
  this.warm=[new V(.98,.97,1.05),new V(1.07,1.02,.965)];this.cool=[new V(.90,.91,1.01),new V(.95,.96,1.0)];this.back=new V(.75,.45,-.75).normalize();this.side=new V(-.85,.35,-.55).normalize();this.rimA=new T.Color(1.25,.92,.62);this.rimB=new T.Color(.55,.70,1.15)
  this.figs.archer.onshot=(f,at,D,a)=>{const p=f.g.localToWorld(at.clone()),w=D.clone().transformDirection(f.g.matrixWorld),L=LIGHT[f.kind]||LIGHT.bow2,big=!!a.big,v=big?30:26;this.fx.star.material.uniforms.hue.value.setRGB(...L.hue);gust(this.lux,p,w,big,{...L,wing:.60},f.bow.top.clone().transformDirection(f.g.matrixWorld));const far={d:0};this.lux.add(1,p,w,.2,big?.17:.09,.34,L.hue,big?1.1:.95,(u,o,dt)=>{o.p.addScaledVector(w,v*dt);far.d+=v*dt;o.w=min(big?6:2,far.d+.3);this.lux.add(7,o.p,w,v*dt*1.02,big?.130:.075,big?.40:.26,L.hue,1)})
   if(got.SFX&&got.SFX.far)got.SFX.far(.45,()=>PLUCK.loose(big))}}
 has(k){const f=this.figs[k];this.scene.add(f.stand);f.out.lit.value.copy(this.lit);f.out.wide.value=1.05;if(k==='healer')f.onshot=(f,at,D,a)=>this.light_(f,at,D,a)}
 // the healer has come after all: she takes the free place behind
 join(){if(this.figs.healer)return;const f=this.figs.healer=new Figure('healer',this.sun);this.has('healer');const taken=Object.values(this.figs).map(q=>q.rear);this.stand_(f,REARS.find(p=>!taken.includes(p))||REARS[1]);return f}
 stand_(f,p){const front=p===FRONT;f.rear=front?null:p;f.I.x=p.x;f.I.z=p.z;f.I.yaw=f.soul.yaw=this.face(p,front);f.spin=f.spinV=0;f.walk=null;f.shone=front?1:0;if(f.swing)f.swing.new=true}
 // what her finger does in the room: the light flies off and dissolves; or the dais is in flower
 light_(f,at,D,a){const g=f.g,X=this.lux,L=LIGHT[f.kind]||LIGHT.dawn,big=!!a.big,far=got.SFX&&got.SFX.far?q=>got.SFX.far(.45,q):()=>{}
  if(a.bloom){const F=this.field||(this.field=new Blooms(this.scene,null,L.hue,L.soft,46)),c=g.getWorldPosition(new V()),P=[],N=44;F.u.hue.value.set(...L.hue);F.u.tint.value.set(...L.soft);for(let i=0;i<N;i++){const r=.24+.84*Math.sqrt((i+.5)/N),w=i*2.39996+random()*.4,x=sin(w)*r,z=cos(w)*r;P.push([x,.012,z,hypot(x-c.x,z-c.z)*.62+random()*.10,.060+.045*random(),random()<.35?.8+.2*random():random()*.25])}F.plant(P,3.6);for(let i=0;i<26;i++){const w=random()*T2;petal_(X,L,new V(c.x+sin(w)*.25,.3+.6*random(),c.z+cos(w)*.25),new V(sin(w)*1.1,.9+.8*random(),cos(w)*1.1),.020+.012*random(),1.1+.8*random(),i%2?L.hue:L.soft)}far(()=>HEAR.bloom());return}
  for(const k of a.hand==='B'&&!big?['L','R']:[a.hand]){const p=g.localToWorld((k==='B'?f.bow.gripAt:f.bow.tip[k]).clone()),w=D.clone().transformDirection(g.matrixWorld),v=big?17:13;leaves_(X,L,p,w,big,.50);const z=big?.20:.12;X.add(8,p,w,z,z,.42,L.hue,1,(u,o,dt)=>{o.p.addScaledVector(w,v*dt);X.add(7,o.p,w,v*dt*1.04,z*.62,.24,L.hue,.9);if(random()<.5)petal_(X,L,o.p,new V(random()-.5,random()*.5,random()-.5).multiplyScalar(.5),.013+.007*random(),.5+.3*random(),L.soft)});X.add(0,p,w,z*1.7,z*1.7,.42,L.hue,.9,(u,o,dt)=>o.p.addScaledVector(w,v*dt))}far(()=>HEAR.point(big))}
 put(who){this.who=who;let i=0;for(const k in this.figs)this.stand_(this.figs[k],k===who?FRONT:REARS[i++])}
 face(p,front){const c=this.cam.position.z||6;return front?atan2(-p.x,c-p.z)-.12:atan2((p.x<0?.35:-.30)-p.x,c-p.z)}
 // another one comes forward, this one makes room
 swap(who){if(who===this.who)return;const a=this.figs[this.who],b=this.figs[who],R=b.rear||REARS[0];a.rear=R;b.rear=null;this.who=who;for(const [f,p,by] of [[a,R,R.out],[b,FRONT,R.way]]){f.move=null;f.I.act=f.I.drawn=false;if(f.bow)f.bow.stop();f.soul.stop();f.soul.gest=null;f.walk={way:[by,p],v:0,end:f===b};f.soul.wait=9}}
 step(f,dt,front){const I=f.I;f.spin+=(f.spinV||0)*dt;f.spinV=(f.spinV||0)*exp(-dt*3.2);if(f.walk){f.spin=wrap(f.spin)*exp(-dt*9);const w=f.walk,to=w.way[0],dx=to.x-I.x,dz=to.z-I.z,d=hypot(dx,dz),last=w.way.length===1,top=front?1.9:1.55;w.v=min(top,w.v+dt*7,last?.25+d*4.6:9);if(d<(last?.018:.16)){w.way.shift();if(!w.way.length){f.walk=null;I.speed=0;I.yaw=this.face(I,front);if(w.end)f.gaze(4);if(w.then)w.then()}}else{const y=atan2(dx,dz);I.yaw+=wrap(y-I.yaw)*(1-exp(-dt*16));I.x+=sin(y)*w.v*dt;I.z+=cos(y)*w.v*dt;I.speed=w.v}}
  f.shone=mix(f.shone??1,front?1:0,1-exp(-dt*5));f.g.position.set(I.x,0,I.z);const s=sin(f.spin),c=cos(f.spin);f.stand.rotation.y=f.spin;f.stand.position.set(I.x-(I.x*c+I.z*s),0,I.z-(-I.x*s+I.z*c));f.seen(this.cam);f.frame(dt)
  v0.copy(this.cool[0]).lerp(this.warm[0],f.shone);v1.copy(this.cool[1]).lerp(this.warm[1],f.shone);f.light(v0,v1);f.stand.visible=front||!!f.walk||this.now.h>1.30;if(f.lod)f.lod(front||!!f.walk);f.out.rim(mix(.42,.62,f.shone),this.back,this.rimA,this.side,this.rimB)}
 shadow(){const r=this.r,L=this.sunEye,c=new V(-.18,.80,-.05);L.position.copy(c).addScaledVector(this.lit,4);L.up.set(0,1,0);L.lookAt(c);L.updateMatrixWorld(true);L.updateProjectionMatrix();this.sun.sunM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(L.projectionMatrix).multiply(L.matrixWorldInverse);this.sun.sunK.value=0
  const auto=r.autoClear,t=r.getRenderTarget(),a=r.getClearAlpha();r.getClearColor(was_);r.setRenderTarget(this.dark);r.setClearColor(0xffffff,1);r.clear();r.autoClear=false
  for(const k in this.figs){const f=this.figs[k],m=f.out.model,d=m.material;m.material=[this.cast[0],this.cast[0]];r.render(m,L);m.material=d;for(const s in f.wear.on)for(const q of f.wear.on[s].m){if(f.wear.on[s].k==='fairy'||f.wear.on[s].k==='halo')continue;const d=q.material;q.material=this.cast[1];r.render(q,L);q.material=d}if(f.sword)f.sword.traverse(q=>{if(q.isMesh&&q.name!=='ink'){const d=q.material;q.material=this.cast[1];r.render(q,L);q.material=d}})}
  r.setRenderTarget(t);r.setClearColor(was_,a);r.autoClear=auto;this.sun.sunK.value=1}
 // where the lens stands: `free` is the part of the page that is not covered, from 0 to 1
 lens(dt,w,h,free){const n=this.now,q=this.want,k=1-exp(-dt*5.5);for(const i of ['x','y','h'])n[i]+=(q[i]-n[i])*k;const cx=(free[0]+free[1])/2;n.cx+=(cx-n.cx)*(this.old?k:1);this.room=(this.room||0)+(((this.figs[this.who]||{}).move&&q.h>1.5?1:0)-(this.room||0))*(1-exp(-dt*4.2));const more=.27*this.room,c=this.cam,H=(n.h+more)/this.zoom,wide=(free[1]-free[0])*w/h,need=max(H,(q.w||0)/max(.2,wide));const d=need/2/Math.tan(c.fov*PI/360);c.aspect=w/h;const y=n.y+(need-n.h-more)*.12*(n.h>1.5?1:0)+more*.40;c.position.set(n.x*.4,y+.10*d*.16+.05,d);c.lookAt(n.x,y,0);c.setViewOffset(w,h,(.5-n.cx)*w,0,w,h);c.updateProjectionMatrix();c.updateMatrixWorld(true);this.old=1}
 frame(dt,w,h,free){this.time.value+=dt;if(this.follow){this.figs[this.who].bones[0].getWorldPosition(v0);this.want.x=v0.x}this.lens(dt,w,h,free);let i=0;for(const k in this.figs){const f=this.figs[k];this.step(f,dt,k===this.who);for(const q of [0,1]){const b=f.bones[q?26:30];const e=this.du.foot.value[i++];if(b){b.getWorldPosition(v0);e.set(v0.x,v0.z,0,clamp(1-(v0.y-.09)*7))}}f.out.screen.value.set(w*this.r.getPixelRatio(),h*this.r.getPixelRatio()).multiplyScalar(1/ (this.r.getPixelRatio()>1.5?1.35:1))}
  if(got.hero){got.hero.screen.value.set(w,h)}
  this.du.burst.value*=exp(-dt*2.6);const a=this.figs.archer,d=a.move&&a.bow;a.bow.eye=a.g.worldToLocal(this.cam.getWorldPosition(a.bow.eye||new V()));a.bow.eye.y-=1.25;a.bow.eye.normalize();const she=this.figs.healer;if(she)glimmer(she,this.lux,LIGHT[she.kind]||LIGHT.dawn,she.bow,she.g,she.I,dt,.62);if(this.field)this.field.frame(dt);if(d)this.fx.charge(a.g.localToWorld(d.gripAt.clone().addScaledVector(d.D,.10)),d.on&&d.big?d.full:0,this.cam,this.time.value);else if(!this.fx.T.some(x=>x.m===this.fx.star))this.fx.star.visible=false;this.fx.frame(dt);this.lux.frame(dt)}
 render(){const r=this.r;this.shadow();r.setRenderTarget(null);r.getClearColor(was_);const a=r.getClearAlpha(),auto=r.autoClear;r.autoClear=true;r.setClearColor(0x000000,0);r.setScissorTest(false);r.render(this.scene,this.cam);r.setClearColor(was_,a);r.autoClear=auto}
 bloom(hue){const f=this.figs[this.who];this.fx.bloom(f.I,hue);this.du.burst.value=1;this.du.glow.value.setRGB(...hue)}
 free(){for(const k in this.figs)this.figs[k].free();this.fx.free();this.lux.free();if(this.field)this.field.free();this.dais.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});this.du.map.value.dispose();this.drift.geometry.dispose();this.drift.material.dispose();this.dark.dispose();for(const m of this.cast)m.dispose()}}
const was_=new T.Color()
/* ---- small pictures for the window, taken by the same lens ---- */
class Snap{constructor(stage){this.s=stage;this.r=stage.r;this.cam=new T.PerspectiveCamera(20,1,.1,30);this.L=[];this.u={lit:{value:new V(-.45,.62,.64).normalize()},tA:{value:new V(1,1,1)},tB:{value:new V(1.05,1.02,.98)},dHairA:{value:new V(.45,.42,.62)},dHairB:{value:new V(.74,.72,.90)},time:{value:.6},glass:{value:0}};this.mat=new T.ShaderMaterial({uniforms:this.u,vertexShader:WEAR_V,fragmentShader:WEAR_F,side:T.DoubleSide});this.edge=stage.figs.archer.out.edge}
 ask(f){this.L.push(f)}
 forget(tag){this.L=this.L.filter(f=>f.tag!==tag)}
 // one in a frame, so that nothing stutters
 tick(){const f=this.L.shift();if(f)f()}
 shoot(cv,what){const r=this.r,k=r.getPixelRatio(),e=r.domElement,w=min(cv.width,e.width),h=min(cv.height,e.height),c=this.cam;c.aspect=w/h;c.updateProjectionMatrix();c.updateMatrixWorld(true);r.getClearColor(was_);const a=r.getClearAlpha(),auto=r.autoClear,vp=r.getViewport(new T.Vector4());r.setRenderTarget(null);r.autoClear=true;r.setClearColor(0,0);r.setViewport(0,0,w/k,h/k);r.setScissor(0,0,w/k,h/k);r.setScissorTest(true);r.render(what,c);const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.drawImage(e,0,e.height-h,w,h,0,0,cv.width,cv.height);r.setScissorTest(false);r.setViewport(vp);r.setClearColor(was_,a);r.autoClear=auto}
 // a person: how high the middle of the picture lies, how much of him is on it
 person(cv,f,{y=1.50,h=.56,turn=.30,x=0}={}){f.still(turn);const c=this.cam,a=f.g.rotation.y+f.spin+turn,d=h/2/Math.tan(c.fov*PI/360);f.stand.updateMatrixWorld(true);const p=f.g.getWorldPosition(new V());c.position.set(p.x+sin(a)*d+cos(a)*x,y+.05*d,p.z+cos(a)*d-sin(a)*x);c.lookAt(p.x+cos(a)*x,y,p.z-sin(a)*x);const o=f.out,l=o.lit.value.clone(),K=this.s.sun.sunK.value;o.lit.value.set(sin(a-.70)*.74,.62,cos(a-.70)*.74).normalize();this.s.sun.sunK.value=0;o.rim(.5,v2.set(sin(a+2.4),.5,cos(a+2.4)),this.s.rimB,v3.set(sin(a-2.2),.4,cos(a-2.2)),this.s.rimB);f.light(this.s.warm[0],this.s.warm[1]);const sw=f.out.screen.value.clone();f.out.screen.value.set(cv.width*.8,cv.height*.8);const vis=f.stand.visible;f.stand.visible=true;this.shoot(cv,f.stand);f.stand.visible=vis;f.out.screen.value.copy(sw);o.lit.value.copy(l);this.s.sun.sunK.value=K;f.again()}
 // a thing lying by itself
 still(cv,g,{turn=.35,tip=.18,pair=0,thin=0,pad=1.12,ink=0x1d1428}={}){const G=new T.Group(),own=[],add=q=>{const m=new T.Mesh(g,this.mat);m.scale.x=q;G.add(m);if(!thin){const e=this.edge(m,ink);e.material=e.material.clone();e.material.uniforms={wide:{value:1.4},screen:{value:new T.Vector2(cv.width,cv.height)},ink:{value:new T.Color(ink)}};own.push(e.geometry,e.material)}return m};const a=add(1);if(pair){a.position.x=pair;const b=add(-1);b.position.x=-pair;a.rotation.y=.18;b.rotation.y=-.18}
  g.computeBoundingBox();const b=new T.Box3().setFromObject(G),c=b.getCenter(new V()),z=b.getSize(new V()),s=max(z.x/(cv.width/cv.height),z.y)*pad+z.z*.10,d=s/2/Math.tan(this.cam.fov*PI/360)+z.z*.3;this.cam.position.set(c.x+sin(turn)*d,c.y+tip*d,c.z+cos(turn)*d);this.cam.lookAt(c);G.updateMatrixWorld(true);this.shoot(cv,G);for(const o of own)o.dispose()}
 // a piece of her body: a bow, a ribbon, the quiver
 piece(cv,name,o){const S=open_(),[a,b]=S.group[name],ix=S.index.array.subarray(a*3,b*3),map=new Map(),P=S.A.position.array,N=S.A.normal.array,C=S.A.tint.array,p=[],n=[],c=[],t=[];const M=new M4().makeBasis(new V(...S.bow.x),new V(...S.bow.y),new V(...S.bow.z)).invert(),bow=name.startsWith('bow');for(const i of ix){let j=map.get(i);if(j===undefined){j=map.size;map.set(i,j);v0.set(P[i*3],P[i*3+1],P[i*3+2]);v1.set(N[i*4]/127,N[i*4+1]/127,N[i*4+2]/127);if(bow){v0.applyMatrix4(M);v1.applyMatrix4(M)}p.push(v0.x,v0.y,v0.z);n.push(v1.x,v1.y,v1.z);const r=C[i*4],q=C[i*4+1],s=C[i*4+2],grey=max(r,q,s)-min(r,q,s)<16&&r>150&&r<200;c.push(r,q,s,grey?85:0)}t.push(j)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('paint',new T.BufferAttribute(new Uint8Array(c),4,true));g.setIndex(t);if(bow)g.rotateX(-.72);this.still(cv,g,o);g.dispose()}
 free(){this.L.length=0;this.mat.dispose()}}
/* ---- the page ---- */
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x!==null&&x!==undefined));return e}
const svg=(b,s='0 0 32 32')=>`<svg viewBox="${s}" aria-hidden="true">${b}</svg>`
const ICON={pen:'<path d="M22.500 3.500l6 6L11 27l-7.500 1.500L5 21z"/><path d="M18.500 7.500l6 6" class="line"/>',hair:'<path d="M7 25c-2-9 1-18 10-18 6 0 10 4 10 10 0 3-1 5-2 7 0-4-1-7-4-9-1 3-6 4-9 3-2 2-3 4-3 7z"/><path d="M12 26c0-2 .5-4 1.500-5M20 26c1-1.500 1-3.500.8-5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',eye:'<path d="M3 16c4-6 8-8 13-8s9 2 13 8c-4 6-8 8-13 8S7 22 3 16z"/><circle cx="16" cy="16" r="5.600" class="cut"/><circle cx="16" cy="16" r="2.800"/>',cloth:'<path d="M12 5c1 2.200 7 2.200 8 0l7 4-2.500 6L22 14v13H10V14l-2.500 1L5 9z"/><path d="M16 9v18" class="line"/>',head:'<path d="M4 23c2-3 5-4 6-4l3-13c1-2 5-1 7 1l3 12c2 0 4 1 5 4-7 4-17 4-24 0z"/><path d="M9.500 19.500c4 1.800 9 1.800 13.200-.3" class="line"/>',back:'<path d="M15 25.500C9.500 24.600 6.300 22.600 4.900 19.700l1.500-.5C4.300 17.800 3 15.800 2.600 13l1.700.1C2.700 10.900 1.900 8.300 2 5.200c6.300.4 11 3.400 13 8.800zM17 25.500c5.500-.9 8.700-2.900 10.100-5.800l-1.500-.5c2.100-1.400 3.400-3.400 3.800-6.200l-1.700.1c1.600-2.200 2.400-4.800 2.300-7.900-6.300.4-11 3.400-13 8.800z"/><path d="M6.500 9.500c3 1 5.300 3 6.500 6M25.500 9.500c-3 1-5.300 3-6.500 6" class="line"/>',bow:'<path d="M7 4c12 2 19 9 21 21" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/><path d="M7 4l21 21" fill="none" stroke="currentColor" stroke-width="1.500"/><path d="M5 27l15-15" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><path d="M24 8l-6.500 1.500 5 5z"/><path d="M4 23l0 5 5 0"  fill="none" stroke="currentColor" stroke-width="2.200"/>',
 healer:'<path d="M16 28C7 21.500 3 16.500 3 11.300 3 7.300 6 4.500 9.600 4.500c2.600 0 5 1.500 6.400 4 1.400-2.500 3.800-4 6.400-4C26 4.500 29 7.300 29 11.300c0 5.200-4 10.200-13 16.700z"/><path d="M16 11.200v9.200M11.400 15.800h9.200" class="line" style="stroke-width:3.400"/>',glow:'<path d="M11 29c-2.500-3-5-6.500-5.500-9 1.500-1.200 3-.8 4.500 1V9.500a2.100 2.100 0 0 1 4.200 0V17l6 1.600c2 .6 2.800 1.900 2.600 3.900L22 29z"/><path d="M24.500 2l1.500 4.500L30.500 8 26 9.500 24.500 14 23 9.500 18.500 8 23 6.500z"/>',
 sword:'<path d="M26 3l3 3-14 16-5 1 1-5z"/><path d="M7 17l8 8M9.500 22.500L4 28" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>',dice:'<path d="M16 3l11 6v14l-11 6L5 23V9z"/><path d="M5 9l11 6 11-6M16 15v14" class="line"/><circle cx="16" cy="8.800" r="1.700" class="cut"/><circle cx="9" cy="16" r="1.600" class="cut"/><circle cx="12" cy="22.500" r="1.600" class="cut"/><circle cx="21.500" cy="19" r="1.600" class="cut"/>',undo:'<path d="M9 5v7h7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.500 11.500A9.500 9.500 0 1 1 7 19" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>',pose:'<circle cx="16" cy="6.500" r="3.800"/><path d="M5 9l7 5.500V21l-3 8M27 6l-7 8.500V21l4 8M12 14.500h8V21h-8z" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>',zoom:'<circle cx="14" cy="14" r="8.500" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20.500 20.500L28 28M10.500 14h7M14 10.500v7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',none:'<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M8.500 23.500l15-15" stroke="currentColor" stroke-width="2.600"/>',tick:'<path d="M6 17l7 7L26 9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'}
const TABS=[['hair','สีผม'],['eye','ดวงตา'],['cloth','สีชุด'],['head','เครื่องประดับ'],['back','ปีก'],['bow','คันธนู'],['glow','แสงฮีล']],ONLY={bow:'archer',glow:'healer'},CARD={sword:['drSword','sword'],archer:['drArcher','bow'],healer:['drHealer','healer']}
// what the lens looks at while something is chosen: height, how much is seen, which way the figure stands
const VIEW={all:{y:.742,h:2.36,turn:0,w:1.9},hair:{y:1.47,h:.86,turn:-.12},eye:{y:1.500,h:.50,turn:0},cloth:{y:1.02,h:1.55,turn:0},head:{y:1.625,h:.98,turn:-.18},back:{y:1.12,h:1.62,turn:2.75},bow:{y:.98,h:1.62,turn:-.35},glow:{y:1.30,h:1.02,turn:.10}}
const u_=t=>t.replace(/(\d*\.?\d+)u\b/g,(m,n)=>`calc(var(--u)*${n})`)
const CSS=u_(`
#dress{--u:1px;position:fixed;inset:0;z-index:45;color:#17315f;font:600 13u/1.35 NineUI,system-ui,sans-serif;overflow:hidden;opacity:0;transition:opacity .45s;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#dress.drOn{opacity:1}#dress.drBye{opacity:0;pointer-events:none}
#dress button{all:unset;display:block;position:relative;box-sizing:border-box;font:inherit;color:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#dress canvas,#dress svg,#dress i,#dress b,#dress small,#dress span,#dress p,#dress h3,#dress em{box-sizing:border-box}
#dress button:focus-visible{outline:2.5u solid #fff;outline-offset:2u;box-shadow:0 0 0 5u #1f5fd1}
#dress svg{display:block;width:100%;height:100%;fill:currentColor}#dress svg .line{fill:none;stroke:var(--under,#fff);stroke-width:1.800;stroke-linecap:round}#dress svg .cut{fill:var(--under,#fff)}
#dressBack{position:fixed;inset:0;z-index:43;overflow:hidden;background:#f3c6b4;opacity:0;transition:opacity .45s}#dressBack.drOn{opacity:1}#dressBack:not(.drOn){pointer-events:none}
#dressBack p{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:1;margin:0;display:flex;align-items:center;gap:9px;padding:10px 20px 10px 14px;border-radius:26px;white-space:nowrap;font:600 16px/1.4 NineUI,system-ui,sans-serif;color:#fff;background:#1c3f86b8;box-shadow:0 0 0 1.5px #ffe7a6cc,0 6px 18px #17315f59;transition:opacity .3s}#dressBack.drShown p{opacity:0}
#dressBack p svg{width:22px;height:22px;fill:#ffd66f;animation:drSpin 1.5s linear infinite}@keyframes drSpin{to{transform:rotate(360deg)}}
#dress [hidden]{display:none!important}#dress.drBusy button{pointer-events:none}
#dressBack i{position:absolute;inset:-5% -4%;background:center 62%/cover no-repeat;will-change:transform}
#dressBack:after{content:"";position:absolute;inset:0;background:radial-gradient(60% 85% at 40% 46%,#fff6ec66,#fff0 70%),linear-gradient(180deg,#8fa8ff2e,#fff0 30%,#fff0 62%,#5a63b04d)}
#dress .drFloor{position:absolute;inset:0;touch-action:none;cursor:grab}#dress .drFloor.drHeld{cursor:grabbing}
#dress .drName{position:absolute;left:calc(14u + var(--dl));top:4u;height:32u;display:flex;align-items:center;gap:8u;color:#fff;font-size:22u;line-height:1.2;filter:drop-shadow(0 2u 3u #16306066)}
#dress .drName b{font-weight:600;-webkit-text-stroke:5u #1c3f86;paint-order:stroke fill;letter-spacing:.2u}
#dress .drName:before,#dress .drName:after{content:"";width:26u;height:2.5u;border-radius:2u;background:linear-gradient(90deg,#ffe7a600,#f6c75a)}#dress .drName:after{transform:scaleX(-1)}
#dress .drWho{position:absolute;left:calc(14u + var(--dl));top:58u;bottom:16u;width:112u;display:flex;flex-direction:column;gap:12u;justify-content:center}
#dress .drWho button{position:relative;height:132u;border-radius:16u;background:linear-gradient(180deg,#f9fbff,#d9e6fb);box-shadow:0 0 0 1.5u #7fa3dd,0 0 0 4u #ffffffd9,0 5u 12u 2u #1c376a4d;overflow:visible;transition:transform .25s cubic-bezier(.2,1.4,.4,1),box-shadow .2s}
#dress .drWho button i{position:absolute;inset:0;border-radius:15u;overflow:hidden;background:radial-gradient(90% 70% at 50% 34%,#fff,#fff0 75%),linear-gradient(180deg,#bcd3fb,#e9f1ff 72%)}#dress .drWho .drHealer i{background:radial-gradient(90% 70% at 50% 34%,#fff,#fff0 75%),linear-gradient(180deg,#bfe8cf,#f0fbef 72%)}#dress .drWho .drArcher i{background:radial-gradient(90% 70% at 50% 34%,#fff,#fff0 75%),linear-gradient(180deg,#d2c3f7,#f3ecff 72%)}
#dress .drWho canvas{position:absolute;left:0;top:0;width:100%;height:100%;filter:saturate(.72) brightness(1.02);opacity:.86;transition:filter .3s,opacity .3s}
#dress .drWho span{position:absolute;left:0;right:0;bottom:0;height:27u;border-radius:0 0 15u 15u;display:flex;align-items:center;justify-content:center;gap:5u;font-size:14u;color:#fff;background:linear-gradient(180deg,#7f96c2f2,#5f77a8f2)}#dress .drWho span svg{width:15u;height:15u;flex:none}
#dress .drWho button[aria-pressed=true]{transform:scale(1.045);box-shadow:0 0 0 1.5u #a9761f,0 0 0 4.5u #ffd66f,0 0 0 6u #a9761f,0 7u 18u 3u #1c376a66}#dress .drWho button[aria-pressed=true] canvas{filter:none;opacity:1}#dress .drWho button[aria-pressed=true] span{background:linear-gradient(180deg,#3f82ea,#1d50b4)}#dress .drWho .drArcher[aria-pressed=true] span{background:linear-gradient(180deg,#8a6be0,#553aa6)}#dress .drWho .drHealer[aria-pressed=true] span{background:linear-gradient(180deg,#34a06c,#1b7048)}
#dress .drWho3{gap:13u}#dress .drWho3 button{height:94u}#dress .drWho3 span{height:25u}#dress .drWho button[disabled]{pointer-events:none}#dress .drWho button[disabled] span{opacity:.75}
#dress .drTools{position:absolute;left:var(--fl);right:calc(100% - var(--fr));bottom:20u;display:flex;justify-content:space-between;pointer-events:none}#dress .drTools button{pointer-events:auto}
#dress .drRound{display:grid;place-items:center;position:relative;width:44u;height:44u;border-radius:50%;color:#fff;--under:#2a63c8;background:radial-gradient(circle at 50% 18%,#9fd0ff,#3f86ec 42%,#1f55bd 78%);box-shadow:0 0 0 2u #fff3c9,0 0 0 4u #dca63f,0 0 0 5u #8a5d16,0 4u 9u 3u #13285a59,inset 0 2u 1u #ffffff80;transition:transform .12s,filter .12s}
#dress .drRound svg{width:24u;height:24u;filter:drop-shadow(0 1u 0 #143b86)}#dress .drRound:active,#dress .drGo:active,#dress .drSoft:active{transform:scale(.94);filter:brightness(.95)}
#dress .drHint{position:absolute;left:calc(18u + var(--dl));top:34u;line-height:15u;white-space:nowrap;color:#fff;font-size:12u;font-weight:400;text-shadow:0 1u 3u #17315fd9,0 0 7u #17315fb3;transition:opacity .5s}#dress .drHint.drOff{opacity:0}
#dress .drPlate{position:absolute;left:var(--cx);bottom:14u;transform:translateX(-50%);width:var(--pw);height:42u;border-radius:21u;display:flex;align-items:center;background:linear-gradient(180deg,#fffef8,#fff0cf);box-shadow:0 0 0 2u #fff6d2,0 0 0 4u #dca63f,0 0 0 5u #8a5d16,0 5u 12u 3u #13285a59,inset 0 -2u 3u #e9c98266}
#dress .drPlate>b{flex:1;min-width:0;padding:0 16u;text-align:center;font-size:17u;font-weight:600;color:#17315f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dress .drCall{flex:1;min-width:0;height:100%;display:flex;align-items:center;gap:7u;padding:0 6u 0 15u;font-size:16u;color:#8a6428;border-radius:21u}#dress .drCall svg{width:18u;height:18u;flex:none;color:#b8842b;--under:#fff6df}
#dress .drCall span{flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dress .drHas .drCall{color:#17315f;font-size:17u}#dress.drSlim .drCall{padding:0 5u 0 13u}#dress.drSlim .drCall svg{display:none}
#dress .drPlate:not(.drHas):not(.drTold):after{content:"";position:absolute;inset:-5u;border-radius:26u;border:2u solid #ffd66f;pointer-events:none;animation:drCalls 1.6s ease-out infinite}@keyframes drCalls{0%{transform:scale(1);opacity:.95}70%,100%{transform:scale(1.07,1.32);opacity:0}}
#dress .drDie{display:grid;place-items:center;flex:none;width:34u;height:34u;margin-right:4u;border-radius:50%;color:#fff;--under:#2a63c8;background:radial-gradient(circle at 50% 18%,#9fd0ff,#3f86ec 42%,#1f55bd 78%);box-shadow:0 0 0 1.5u #1c4aa3,0 2u 4u #13285a40,inset 0 1.5u 1u #ffffff80;transition:transform .12s}#dress .drDie svg{width:21u;height:21u}#dress .drDie:active{transform:scale(.92)}#dress .drDie.drRoll svg{animation:drRolls .42s ease-out}@keyframes drRolls{from{transform:rotate(-200deg) scale(.7)}}
#dress .drSay{position:absolute;left:var(--cx);bottom:66u;transform:translateX(-50%);max-width:300u;margin:0;padding:6u 14u;border-radius:14u;background:#c8374d;color:#fff;font-size:13.5u;text-align:center;box-shadow:0 0 0 2u #ffe3e6,0 4u 12u #13285a66}#dress .drSay:empty{display:none}
#dress :is(.drPlate,.drTools){transition:opacity .16s}#dress.drAsks :is(.drGo,.drPlate,.drTools){opacity:0}
#dress .drDim{position:absolute;inset:0;background:#0b1a47a6;animation:drIn .16s both}@keyframes drIn{from{opacity:0}}
#dress .drAsk{position:absolute;left:50%;top:14u;transform:translateX(-50%);width:372u;box-sizing:border-box;margin:0;padding:10u 14u 9u;border-radius:20u;background:linear-gradient(180deg,#fffef9,#fff3d9);box-shadow:0 0 0 2u #fff6d2,0 0 0 4u #dca63f,0 0 0 5u #8a5d16,0 10u 26u 6u #0b1a4780;animation:drIn .16s both}
#dress .drAsk label{display:block;margin:0 3u 6u;font-size:15u;color:#17315f}#dress .drAsk div{display:flex;align-items:center;gap:8u}#dress .drAsk .drDie{width:40u;height:40u;margin:0}
#dress .drAsk input{all:unset;flex:1;min-width:0;height:44u;box-sizing:border-box;padding:0 14u;border-radius:14u;background:#fff;box-shadow:inset 0 0 0 1.5u #9dbbe9;font:600 max(16px,17u)/1.3 NineUI,system-ui,sans-serif;color:#17315f;caret-color:#2b63c8;-webkit-user-select:text;user-select:text;touch-action:manipulation;cursor:text}#dress .drAsk input:focus{box-shadow:inset 0 0 0 2u #3f86ec,0 0 0 3u #9fd0ff99}#dress .drAsk input::placeholder{color:#7f8db0;font-weight:400}
#dress .drOk{display:grid;place-items:center;flex:none;height:44u;padding:0 19u;border-radius:22u;color:#fff;font-size:17u;text-shadow:0 1u 0 #9b4a08;background:linear-gradient(180deg,#ffd87a,#ffb033 46%,#f58a1c 54%,#ee7a12);box-shadow:0 0 0 1.5u #a9640f,inset 0 1.5u 1.5u #fffbe6;transition:transform .12s}#dress .drOk:active{transform:scale(.95)}
#dress .drAsk small{display:block;min-height:17u;margin:5u 4u 0;font:400 12.5u/1.35 NineUI,system-ui,sans-serif;color:#5f6c90}#dress .drAsk.drBad small{color:#b9263d;font-weight:600}#dress .drAsk.drBad input{box-shadow:inset 0 0 0 2u #d8435a}#dress .drAsk.drNo{animation:drNos .34s}@keyframes drNos{25%{transform:translateX(calc(-50% - 7px))}50%{transform:translateX(calc(-50% + 6px))}75%{transform:translateX(calc(-50% - 4px))}}
#dress .drBox{position:absolute;right:calc(14u + var(--dr));top:14u;bottom:72u;width:294u;border-radius:18u;background:linear-gradient(180deg,#fdfeff,#eaf2fe);box-shadow:0 0 0 2u #fff,0 0 0 4.5u #2f6fd6,0 0 0 6.5u #bfe0ff,0 10u 26u 6u #1735665c;display:flex;flex-direction:column}
#dress .drBox:before{content:"";position:absolute;inset:4u;border:1.5u solid #e3bb62;border-radius:14u;pointer-events:none}
#dress .drTabs{position:absolute;right:100%;top:12u;margin-right:4u;display:flex;flex-direction:column;gap:5u}
#dress .drTabs button{width:42u;height:42u;border-radius:14u 0 0 14u;color:#2b5cae;--under:#f4f8ff;background:linear-gradient(90deg,#fff,#dce9fb);box-shadow:0 0 0 2u #2f6fd6,0 3u 8u #17356640;display:grid;place-items:center;transition:width .18s,margin .18s}#dress .drTabs button svg{width:25u;height:25u}
#dress .drTabs button[aria-selected=true]{width:49u;margin-left:calc(var(--u)*-7);color:#fff;--under:#2c69d2;background:linear-gradient(180deg,#6db2ff,#2c69d2 55%,#1f55bd);box-shadow:0 0 0 2u #fff1bf,0 0 0 4u #dba53c,0 4u 10u #17356659}#dress .drTabs button[hidden]{display:none}
#dress .drTop{position:relative;display:flex;align-items:center;gap:7u;height:44u;padding:6u 12u 0 17u;flex:none}#dress .drTop b{font-size:17u;font-weight:600;color:#17315f}#dress .drTop em{flex:1;min-width:0;font-style:normal;font-weight:400;font-size:13u;color:#4d6796;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dress .drSoft{width:32u;height:32u;border-radius:50%;color:#2459b2;--under:#fff;background:linear-gradient(180deg,#fff,#d5e5fb);box-shadow:0 0 0 1.5u #7fa9e6,0 2u 4u #17356633;display:grid;place-items:center;flex:none;transition:transform .12s}#dress .drSoft svg{width:19u;height:19u}
#dress .drList{position:relative;flex:1;min-height:0;margin-bottom:6u;-webkit-mask-image:linear-gradient(#000 calc(100% - 14u),#0000);mask-image:linear-gradient(#000 calc(100% - 14u),#0000);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;padding:8u 15u 16u;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:max-content;gap:9u 9u;align-content:start}#dress .drList::-webkit-scrollbar{display:none}
#dress .drList.drDots{grid-template-columns:repeat(4,1fr);gap:6u 6u;padding-top:10u}
#dress .drList h3{grid-column:1/-1;margin:2u 0 -3u;font:600 13u/1.3 NineUI,system-ui,sans-serif;color:#4d6796}
#dress .drList button{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0}
#dress .drList small{font:400 11.5u/1.25 NineUI,system-ui,sans-serif;color:#2c4676;margin-top:6u;max-width:100%;text-align:center}
#dress .drDots small{white-space:nowrap;max-width:none;margin-top:9.5u} /* a chosen name is bolder: it stays on one line */
#dress .drDot i{width:46u;height:46u;border-radius:50%;box-shadow:0 0 0 2.5u #fff,0 0 0 4u #a9c1e8,0 3u 6u 2u #1735662e;transition:transform .18s cubic-bezier(.2,1.5,.4,1)}
#dress .drDot[aria-pressed=true] i{transform:scale(1.07);box-shadow:0 0 0 2.5u #fff,0 0 0 5.5u #f1b83f,0 0 0 6.5u #a9761f,0 3u 8u 3u #1735663d}
#dress .drTile i{display:block;width:100%;height:75u;border-radius:13u;overflow:hidden;background:radial-gradient(70% 65% at 50% 42%,#fff,#fff0),linear-gradient(180deg,#cfe0fb,#eef5ff);box-shadow:0 0 0 1.5u #9dbbe9,inset 0 0 0 2u #fff;transition:transform .18s cubic-bezier(.2,1.5,.4,1);color:#8fa8d3}#dress .drTile i svg{width:34u;height:34u;margin:20u auto}#dress .drTile canvas{display:block;width:100%;height:100%}
#dress .drLow i{height:63u}#dress .drTile[aria-pressed=true] i{transform:scale(1.03);box-shadow:0 0 0 2.5u #f1b83f,0 0 0 3.5u #a9761f,inset 0 0 0 2u #fff,0 4u 9u #17356638;background:radial-gradient(70% 65% at 50% 42%,#fff,#fff0),linear-gradient(180deg,#ffe6a8,#fff8e6)}
#dress .drList button[aria-pressed=true]:after{content:"";position:absolute;right:0;top:-3u;width:18u;height:18u;border-radius:50%;background:#2f9e62 center/11u no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M6 17l7 7L26 9' fill='none' stroke='%23fff' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");box-shadow:0 0 0 2u #fff}
#dress .drDot[aria-pressed=true]:after{right:4u!important}
#dress .drList button[aria-pressed=true] small{color:#17315f;font-weight:600}
#dress .drGo{display:grid;place-items:center;position:absolute;right:calc(14u + var(--dr));bottom:14u;width:294u;height:46u;border-radius:23u;color:#fff;font-size:20u;letter-spacing:.3u;text-shadow:0 1.5u 0 #9b4a08,0 0 5u #a3510d99;background:linear-gradient(180deg,#ffe08a,#ffb63a 46%,#f58a1c 54%,#ee7a12);box-shadow:0 0 0 2u #fff6d2,0 0 0 4u #d99a2e,0 0 0 5.5u #8a5411,0 6u 14u 3u #17356659,inset 0 2u 2u #fffbe6;transition:transform .12s,filter .12s,opacity .16s}
#dress .drGo:before{content:"";position:absolute;left:14u;right:14u;top:4u;height:14u;border-radius:10u;background:linear-gradient(180deg,#ffffffa6,#ffffff1a)}
#dress .drFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
@media (prefers-reduced-motion:reduce){#dress,#dressBack,#dress *{transition:none!important;animation:none!important}}
`)
const rgb=(c,k=1)=>'rgb('+c.map(v=>round(clamp(v*k)*255)).join(',')+')'
const orb=(a,b,c)=>`radial-gradient(ellipse 62% 34% at 50% 6%,#fff0 86%,#ffffffa8 91% 104%,#fff0 112%),radial-gradient(circle at 32% 20%,#ffffffd9 0 5%,#fff0 20%),repeating-linear-gradient(93deg,#fff0 0 5%,#ffffff1f 6% 7.500%,#fff0 9% 13%,#00000012 14% 15%,#fff0 17%),linear-gradient(178deg,${rgb(b,1.06)} 4%,${rgb(c,1.06)} 52%,${rgb(a,1.0)} 96%)`
const iris=c=>`radial-gradient(ellipse 13% 15% at 64% 32%,#fff 0 78%,#fff0),radial-gradient(ellipse 7% 9% at 33% 27%,#fffc 0 70%,#fff0),radial-gradient(circle at 50% 50%,#12101f 0 21%,${rgb(c.map(v=>v*.42))} 25%,${rgb(c.map(v=>v*.80))} 44%,${rgb(c.map(v=>mix(v,1,.34)))} 60%,${rgb(c.map(v=>v*.52))} 78%,#1b1730 84% 100%)`
// a small picture of a light: a star, with petals round it or leaves
function sparkle_(cv,L,k){const g=cv.getContext('2d'),w=cv.width,h=cv.height,col=(c,a)=>`rgba(${c.map(v=>round(clamp(v)*255)).join(',')},${a})`,x=w/2,y=h/2;g.clearRect(0,0,w,h);let q=g.createRadialGradient(x,y,2,x,y,h*.50);q.addColorStop(0,col(L.hue,.95));q.addColorStop(.35,col(L.hue,.42));q.addColorStop(1,col(L.hue,0));g.fillStyle=q;g.fillRect(0,0,w,h)
 for(let i=0;i<11;i++){const a=i*2.39996+.4,r=h*(.24+.17*((i*.618)%1)),s=h*(.060+.028*((i*.38)%1)),m=i%2?L.hue:L.soft;g.save();g.translate(x+cos(a)*r*1.12,y+sin(a)*r*.86);g.rotate(a*1.7);g.beginPath();if(k==='leaf'){g.moveTo(0,-s*1.5);g.quadraticCurveTo(s,-.2*s,0,s*1.3);g.quadraticCurveTo(-s,-.2*s,0,-s*1.5)}else{g.moveTo(0,s*1.2);g.bezierCurveTo(-s*1.3,s*.2,-s*.9,-s*1.2,0,-s*.75);g.bezierCurveTo(s*.9,-s*1.2,s*1.3,s*.2,0,s*1.2)}g.fillStyle=col(m.map(v=>v*.92),1);g.fill();g.lineWidth=1.5;g.strokeStyle=col(m.map(v=>v*.62),.8);g.stroke();g.restore()}
 const star=(R,r,c)=>{g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,d=i%2?r:R;g[i?'lineTo':'moveTo'](x+sin(a)*d,y-cos(a)*d)}g.closePath();g.fillStyle=c;g.fill()};star(h*.33,h*.060,col(L.hue.map(v=>mix(v,1,.25)),1));star(h*.24,h*.050,'#fff');q=g.createRadialGradient(x,y,0,x,y,h*.13);q.addColorStop(0,'#fff');q.addColorStop(.5,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,h*.13,0,7);g.fill()}
class Page{
 // mode: 'new' = a hero is being made and gets a name; 'edit' = he only changes. name = what he is called already
 constructor({mode='edit',name=''}={}){this.new=mode==='new';this.name=name;this.tab='hair';this.near=false;this.build()}
 build(){const b=this.back=el('div',{id:'dressBack'},el('i'),el('p',{innerHTML:svg('<path d="M16 2l3.600 10.400L30 16l-10.400 3.600L16 30l-3.600-10.400L2 16l10.400-3.600z"/>')+'<span>'+(this.new?'กำลังเตรียมตัวละคร…':'กำลังเปิดห้องแต่งตัว…')+'</span>'}));b.lastChild.setAttribute('role','status');b.firstChild.style.backgroundImage='url('+(W.WARDROBEART||'wardrobe.webp')+')'
  const page=this.el=el('div',{id:'dress'});page.setAttribute('role','dialog');page.setAttribute('aria-label',this.new?'สร้างตัวละคร':'แต่งตัวละคร')
  const bt=(c,i,label,f)=>{const e=el('button',{type:'button',className:c,innerHTML:i?svg(ICON[i]):''});e.setAttribute('aria-label',label);e.title=label;e.onclick=f;return e}
  this.floor=el('div',{className:'drFloor'});this.who={};const who=el('div',{className:'drWho'});who.classList.add('drWho3');for(const k in CARD){const cv=el('canvas',{width:236,height:198}),e=el('button',{type:'button',className:CARD[k][0]},el('i',{},cv),el('span',{innerHTML:svg(ICON[CARD[k][1]])+WHO[k]}));e.onclick=()=>this.pick(k);this.who[k]={e,cv};who.append(e)}
  this.tools=el('div',{className:'drTools'},bt('drRound','pose','โพสท่า',()=>this.pose()),bt('drRound','zoom','ซูมเข้าออก',()=>{this.near=!this.near;this.aim()}));this.hint=el('p',{className:'drHint',textContent:'ลากตัวละครเพื่อหมุนดู'});this.hint.style.margin=0
  this.head=el('b');this.now=el('em');this.list=el('div',{className:'drList'});this.tabs={};const tabs=el('div',{className:'drTabs'});tabs.setAttribute('role','tablist');for(const [k,t] of TABS){const e=this.tabs[k]=bt('',k,t,()=>this.open(k));e.setAttribute('role','tab');tabs.append(e)}
  this.box=el('section',{className:'drBox'},tabs,el('div',{className:'drTop'},this.head,this.now,bt('drSoft','dice','สุ่มชุด',()=>this.dice()),bt('drSoft','undo','คืนค่าเดิม',()=>this.fresh())),this.list)
  this.goB=el('button',{type:'button',className:'drGo',textContent:this.new?'เริ่มผจญภัย':'เสร็จแล้ว'});this.goB.onclick=()=>this.new?this.begin():this.done();this.flash=el('div',{className:'drFlash'})
  page.append(this.floor,el('div',{className:'drName'},el('b',{textContent:this.new?'สร้างตัวละคร':'แต่งตัวละคร'})),who,this.hint,this.tools,this.box,this.goB,this.flash);this.css=el('style',{textContent:CSS});this.touch();this.called(bt)
  // what is written here never moves the hero or opens the chat
  for(const k of ['keydown','keyup','keypress'])page.addEventListener(k,e=>e.stopPropagation())}
 /* ---- the name: a plate at the feet; the writing itself happens at the top of the page, where no keyboard covers it ---- */
 called(bt){const page=this.el;if(!this.new){if(this.name){this.plate=el('div',{className:'drPlate drHas'},el('b',{textContent:this.name}));page.insertBefore(this.plate,this.box)}return}
  const die=f=>{const e=bt('drDie','dice','สุ่มชื่อ',()=>{e.classList.remove('drRoll');void e.offsetWidth;e.classList.add('drRoll');f()});return e}
  this.said=el('span');this.callB=el('button',{type:'button',className:'drCall',innerHTML:svg(ICON.pen)},this.said);this.callB.onclick=()=>this.ask()
  this.plate=el('div',{className:'drPlate'},this.callB,die(()=>this.call(anyName(look.who,this.name))));this.warn=el('p',{className:'drSay'});this.warn.setAttribute('role','alert')
  const inp=this.askIn=el('input',{id:'drIn',type:'text',maxLength:24,placeholder:'ชื่อตัวละคร',autocomplete:'off',autocapitalize:'none',spellcheck:false,enterKeyHint:'done'});inp.setAttribute('autocorrect','off');inp.setAttribute('aria-describedby','drWhy');this.why=el('small',{id:'drWhy'});this.why.setAttribute('role','alert')
  const ok=el('button',{type:'submit',className:'drOk',textContent:'ตกลง'}),roll=die(()=>{inp.value=anyName(look.who,inp.value);this.because('')});for(const e of [ok,roll])e.addEventListener('pointerdown',e=>e.preventDefault()) // the keyboard stays where it is
  this.askF=el('form',{className:'drAsk',noValidate:true,hidden:true},el('label',{htmlFor:'drIn',textContent:'ตั้งชื่อตัวละคร'}),el('div',{},inp,roll,ok),this.why);this.dim=el('div',{className:'drDim',hidden:true});page.append(this.dim,this.askF)
  this.askF.onsubmit=e=>{e.preventDefault();this.written()};inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||e.keyCode===229))e.stopPropagation()});inp.addEventListener('input',()=>{if(this.askF.classList.contains('drBad'))this.because('')});inp.addEventListener('focus',()=>this.spot())
  this.dim.onclick=()=>{const v=tidy(inp.value);if(v&&!fault(v))this.call(v);this.shut()};this.spots=()=>this.spot();if(W.visualViewport)for(const k of ['resize','scroll'])W.visualViewport.addEventListener(k,this.spots)
  page.insertBefore(this.plate,this.box);page.insertBefore(this.warn,this.box);this.call(this.name)}
 call(v){this.name=v;this.said.textContent=v||'ตั้งชื่อตัวละคร';this.callB.setAttribute('aria-label',v?'ชื่อตัวละคร '+v+' แตะเพื่อเปลี่ยน':'ตั้งชื่อตัวละคร');this.plate.classList.toggle('drHas',!!v);this.tell('');this.trim()}
 tell(t){if(this.warn)this.warn.textContent=t}
 because(t){this.why.textContent=t||'ยาว 2-14 ตัวอักษร ใช้เว้นวรรคได้';this.askF.classList.toggle('drBad',!!t)}
 ask(t){if(this.sending||this.leaving)return;this.askIn.value=this.name;this.dim.hidden=this.askF.hidden=false;this.typing=true;this.el.classList.add('drAsks');clearInterval(this.firmT);this.firm_(true);this.tell('');this.because(t);this.spot();this.askIn.focus({preventScroll:true});const n=this.askIn.value.length;try{this.askIn.setSelectionRange(n,n)}catch{}for(const q of [80,300,600,1100])setTimeout(this.spots,q)}
 written(){const v=tidy(this.askIn.value),t=fault(v);if(t){this.because(t);const c=this.askF.classList;c.remove('drNo');void this.askF.offsetWidth;c.add('drNo');this.askIn.focus({preventScroll:true});return}this.call(v);this.shut();if(this.s){const f=this.s.figs[look.who];if(!f.walk&&!f.move){f.gaze(3);f.play('wave')}f.soul.cheer(.6)}}
 shut(){this.askIn.blur();this.dim.hidden=this.askF.hidden=true;this.typing=false;this.el.classList.remove('drAsks');const t0=performance.now();clearInterval(this.firmT);this.firmT=setInterval(()=>{if(innerWidth<this.w-1||innerHeight<this.h-1)if(performance.now()-t0<900)return;clearInterval(this.firmT);this.firm_(false)},60)}
 // an Android phone makes the page shorter when its keyboard comes: nothing moves together, the keyboard simply lies over the lower half, as on an iPhone
 firm_(on){this.firm=on;for(const e of [this.el,this.back]){e.style.height=on?this.h+'px':'';e.style.bottom=on?'auto':''}}
 // the middle of what the keyboard leaves free (turn.js answers for a phone that stands)
 spot(){if(!this.typing||this.over)return;const v=W.visualViewport,x=v?v.offsetLeft:0,y=v?v.offsetTop:0,w=v?v.width:innerWidth,h=v?v.height:innerHeight,f=this.askF,s=f.style,u=this.u||1;s.width=min(372*u,w-22)+'px';s.left=x+w/2+'px';s.top=y+max(7,min(h*.16,(h-f.offsetHeight)/2))+'px'}
 // the painted wall at once; what stands before it comes when it is ready
 cover(){document.head.append(this.css);document.body.append(this.back);void this.back.offsetWidth;this.back.classList.add('drOn')}
 fit(){const w=innerWidth,h=innerHeight;if(w===this.w&&h===this.h||(this.typing||this.firm)&&this.w&&(w<this.w||h<this.h))return;this.w=w;this.h=h;if(this.firm)this.firm_(true);const u=clamp(min(h/390,w/760),.72,2.4),s=this.el.style;s.setProperty('--u',u+'px');const a=getComputedStyle(this.probe),L=parseFloat(a.paddingLeft)||0,R=parseFloat(a.paddingRight)||0;s.setProperty('--dl',max(0,L-6)+'px');s.setProperty('--dr',max(0,R-6)+'px');const l=(14+112+10)*u+max(0,L-6),r=w-(14+294+54)*u-max(0,R-6);this.room=[l/w,r/w];s.setProperty('--cx',(l+r)/2+'px');{const p=clamp(r-l-118*u,140*u,224*u);s.setProperty('--pw',p+'px');this.el.classList.toggle('drSlim',p<196*u)}s.setProperty('--fl',l+6*u+'px');s.setProperty('--fr',r-6*u+'px');this.u=u;this.trim()}
 // a long name is written smaller, so that all of it is seen
 trim(){const s=this.said||this.plate&&this.plate.firstChild;if(!s||!s.isConnected)return;s.style.fontSize='';const w=s.clientWidth,n=s.scrollWidth;if(w>0&&n>w){const f=parseFloat(getComputedStyle(s).fontSize)||16;s.style.fontSize=max(f*.62,f*w/n*.985)+'px'}}
 async start(r){if(!this.back.isConnected)this.cover();this.probe=el('div');this.probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;width:0;height:0';const ps=this.probeCss=el('style',{textContent:'#dressProbe{padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)}'});this.probe.id='dressProbe';document.head.append(ps);document.body.append(this.probe,this.el);await 0;this.fit();const c=r.domElement,k=this.kept={css:c.style.cssText,k:r.getPixelRatio()};this.r=r;c.style.position='fixed';c.style.left=c.style.top='0';c.style.zIndex=44;c.style.opacity=0;c.style.transition='opacity .45s';c.style.pointerEvents='none'
  // her body is fetched while the wall is already there. Who is one has to wait for it; for all others the room opens without her, and she comes a moment later
  const late=heals().then(()=>true,e=>{oops(e);return false}),here=await Promise.race([late,wait(look.who==='healer'?17000:7000).then(()=>null)]);if(!here&&look.who==='healer')throw Error('the healer has not come');if(this.over)return
  this.size();this.s=new Stage(r,here);this.snap=new Snap(this.s);for(const w in this.s.figs)this.s.figs[w].dress(look[w]);if(!here){this.who.healer.e.disabled=true;late.then(ok=>{if(!ok||this.over||!this.s)return;try{this.s.join().dress(look.healer);this.who.healer.e.disabled=false;this.face('healer')}catch(e){oops(e)}})}this.s.lens(0,this.w,this.h,this.room);this.s.put(look.who);this.aim();this.s.now.h=2.5
  // some steps in the dark: everything gets its place on the chip, the hair comes to rest
  for(let i=0;i<14;i++){this.s.frame(1/30,this.w,this.h,this.room);if(i%7===0)await new Promise(q=>setTimeout(q))}this.s.render();await new Promise(q=>requestAnimationFrame(q));for(const w in this.s.figs)this.face(w);this.mark();this.open('hair',true)}
 size(){const r=this.r,k=min(W.devicePixelRatio||1,this.k||(this.k=W.realmLight?1.3:2)),w=this.w,h=this.h,c=r.domElement;if(r.getPixelRatio()!==k||c.width!==Math.floor(w*k)||c.height!==Math.floor(h*k))r.setDrawingBufferSize(w,h,k);c.style.width=w+'px';c.style.height=h+'px'}
 show(){this.shown=true;this.back.classList.add('drOn','drShown');this.el.classList.add('drOn');this.r.domElement.style.opacity=1;this.last=performance.now();const f=this.s.figs[look.who];setTimeout(()=>this.hint.classList.add('drOff'),9000);setTimeout(()=>{if(!this.over){f.gaze(5);f.play('wave')}},700);this.loop()}
 loop(){if(this.over)return;requestAnimationFrame(()=>this.loop());if(document.hidden){this.last=performance.now();return}const now=performance.now(),dt=min(.05,max(.001,(now-this.last)/1000));this.pace=mix(this.pace||16,min(80,now-this.last),.04);if((this.n=(this.n||0)+1)%50===0&&this.n>90&&this.pace>25&&this.k>1.1)this.k=max(1.1,this.k*.8);this.last=now;this.tick(dt)}
 tick(dt){this.fit();this.size();const s=this.s,f=s.figs[look.who];if(this.turnTo!==undefined&&!this.held){const d=wrap(this.turnTo-f.spin);f.spin+=d*(1-exp(-dt*5));if(abs(d)<.01)this.turnTo=undefined}if(this.snap.L.length)this.snap.tick();s.frame(dt,this.w,this.h,this.room);s.render();const i=this.back.firstChild,x=-(sin(f.spin)*.6);this.px=mix(this.px||0,x,1-exp(-dt*4));i.style.transform=`translate(${(this.px*1.2).toFixed(2)}%,${(-(s.now.y-.9)*-3).toFixed(2)}%) scale(${(1+.10*(2.08-min(2.08,s.now.h))/1.5).toFixed(4)})`}
 // which part of the figure is looked at
 aim(){const v=this.near?VIEW[this.tab]||VIEW.all:VIEW.all,s=this.s.want;s.y=v.y;s.h=v.h;s.w=v.w||0;s.x=0;this.s.follow=v.h<1.2;this.s.zoom=1}
 open(k,first){if(ONLY[k]&&look.who!==ONLY[k])k='hair';if(this.s.figs.healer){const w=this.s.figs.healer.bow;if(w.show_&&k!=='glow')w.wait=.2;w.show_=k==='glow'}this.tab=k;for(const q in this.tabs)this.tabs[q].setAttribute('aria-selected',q===k);this.head.textContent=TABS.find(t=>t[0]===k)[1];if(!first){this.near=true;this.aim();const f=this.s.figs[look.who];if(!f.walk)this.turnTo=VIEW[k].turn}this.fill()}
 fill(){const k=this.tab,d=look[look.who],L=this.list,w=look.who;this.snap.forget('list');L.textContent='';L.scrollTop=0;L.className='drList'+(k==='hair'||k==='eye'?' drDots':k==='bow'?' drLow':'');this.B=[];const add=(on,name,kind,paint,f)=>{const i=el('i'),e=el('button',{type:'button',className:kind},i,el('small',{textContent:name}));e.onclick=f;this.B.push({e,on});paint(i);L.append(e);return e}
  const pic=(i,W_,H_,f)=>{const cv=el('canvas',{width:W_,height:H_});i.append(cv);const g=()=>f(cv);g.tag='list';this.snap.ask(g)}
  if(k==='hair')HAIR.forEach(([n,c],q)=>add(()=>look[w].hair===q,q?n:own_hair(w),'drDot',i=>{i.style.background=orb(...(c||OWN_[w]))},()=>this.set('hair',q)))
  else if(k==='eye')EYES.forEach(([n,c],q)=>add(()=>look[w].eye===q,q?n:own_eye(w)[0],'drDot',i=>{i.style.background=iris(q?c:own_eye(w)[1])},()=>this.set('eye',q)))
  else if(k==='cloth')CLOTH.forEach(([n],q)=>add(()=>look[w].cloth===q,n,'drTile',i=>pic(i,164,150,cv=>{const f=this.s.figs[w];colour(f.U,w,{...look[w],cloth:q});this.snap.person(cv,f,{y:1.075,h:.80,turn:.25});colour(f.U,w,look[w])}),()=>this.set('cloth',q)))
  else if(k==='head'||k==='back')(k==='head'?HEAD:BACK).forEach(([q,n])=>add(()=>look[w][k]===q,n,'drTile',i=>{if(!q){i.innerHTML=svg(ICON.none);return}pic(i,164,150,cv=>{const S=open_().items[q],U=this.snap.u,F=this.s.figs[w].U;U.dHairA.value.copy(F.dHairA.value);U.dHairB.value.copy(F.dHairB.value);this.snap.still(cv,S.g,S.wing?{pair:.03,turn:.0,tip:.04,thin:q==='fairy'}:{turn:q==='glasses'?.25:.30,tip:q==='halo'||q==='wreath'?.42:q==='witch'?.26:.14})})},()=>this.set(k,q)))
  else if(k==='glow')GLOWS.forEach(([q,n])=>add(()=>look.healer.glow===q,n,'drTile',i=>pic(i,164,150,cv=>sparkle_(cv,LIGHT[q],q)),()=>this.set('glow',q)))
  else{L.append(el('h3',{textContent:'แบบคันธนู'}));BOWS.forEach(([q,n])=>add(()=>look.archer.bow===q,n,'drTile',i=>pic(i,164,150,cv=>this.snap.piece(cv,q,{turn:1.30,tip:.02,pad:1.06})),()=>this.set('bow',q)));L.append(el('h3',{textContent:'ของติดตัว'}));EXTRA.forEach(([q,n])=>add(()=>!!look.archer[q],n,'drTile',i=>pic(i,164,150,cv=>this.snap.piece(cv,q,{turn:q==='quiver'?2.7:q==='wing'?1.0:-.25,tip:.05,pad:1.14})),()=>this.set(q,look.archer[q]?0:1)))}
  this.mark()}
 mark(){for(const b of this.B||[])b.e.setAttribute('aria-pressed',!!b.on());for(const w in this.who)this.who[w].e.setAttribute('aria-pressed',w===look.who);for(const q in ONLY)this.tabs[q].hidden=look.who!==ONLY[q];const w=look.who,d=look[w],k=this.tab;this.now.textContent=k==='hair'?d.hair?HAIR[d.hair][0]:own_hair(w):k==='eye'?d.eye?EYES[d.eye][0]:own_eye(w)[0]:k==='cloth'?CLOTH[d.cloth][0]:k==='head'?HEAD.find(x=>x[0]===d.head)[1]:k==='back'?BACK.find(x=>x[0]===d.back)[1]:k==='glow'?GLOWS.find(x=>x[0]===d.glow)[1]:BOWS.find(x=>x[0]===d.bow)[1]}
 face(w){const g=()=>this.snap.person(this.who[w].cv,this.s.figs[w],{y:1.515,h:.50,turn:{sword:.24,archer:-.24,healer:.16}[w],x:w==='archer'?-.02:0});g.tag='face '+w;this.snap.forget(g.tag);this.snap.ask(g)}
 hue(){const d=look[look.who],k=this.tab;let c=[.55,.75,1];if(k==='hair')c=(HAIR[d.hair][1]||OWN_[look.who])[1];else if(k==='glow')c=LIGHT[d.glow].hue;else if(k==='eye')c=EYES[d.eye][1];else if(k==='cloth'&&CLOTH[d.cloth][1])c=CLOTH[d.cloth][1][1];const m=max(...c,.2);return c.map(v=>mix(v/m,1,.18)*.9)}
 set(k,v){const w=look.who,d=look[w];if(d[k]===v)return;d[k]=v;keep();const f=this.s.figs[w];f.dress(d);f.gaze(3);this.s.bloom(this.hue());f.wear.beat=1.2;if(k==='cloth'||k==='back')f.soul.cheer(.8);else f.soul.cheer(.5);if((k==='bow'||k==='glow')&&!f.move)f.play(k==='bow'?'shoot':'bless');this.mark();this.face(w)}
 pick(w){if(!this.s||!this.s.figs[w])return;if(w===look.who){this.pose();return}look.who=w;keep();this.near=false;this.turnTo=undefined;this.aim();this.s.swap(w);const f=this.s.figs[w];f.walk.then=()=>{if(look.who===w&&!this.over){f.gaze(4);f.play(w==='sword'?'flick':'shoot');this.s.bloom({archer:[.72,.66,1],healer:[.62,1,.74]}[w]||[.50,.74,1])}};if(ONLY[this.tab])this.tab='hair';this.open(this.tab,true)}
 pose(){const w=look.who,f=this.s.figs[w];if(f.walk||f.move)return;this.near=false;this.aim();this.turnTo=0;const L=w==='healer'?['shoot','bless','volley','wave','greet','turn','laugh']:w==='archer'?['shoot','volley','wave','greet','turn','laugh']:['flick','wave','fold','joy','turn','pump'];this.at=((this.at??-1)+1)%L.length;f.gaze(3);f.play(L[this.at])}
 dice(){const w=look.who,d=look[w],any=(L,k)=>{let v;do v=Math.floor(random()*L.length);while(L.length>1&&v===k);return v},some=(L,k)=>L[any(L,L.findIndex(x=>x[0]===k))][0];d.hair=any(HAIR,d.hair);d.eye=any(EYES,d.eye);d.cloth=any(CLOTH,d.cloth);d.head=random()<.25?'':some(HEAD,d.head);d.back=random()<.4?'':some(BACK,d.back);if(w==='archer')d.bow=some(BOWS,d.bow);if(w==='healer')d.glow=some(GLOWS,d.glow);this.all()}
 fresh(){const w=look.who;look[w]={...FRESH[w]};this.all()}
 all(){const w=look.who,f=this.s.figs[w];keep();f.dress(look[w]);this.near=false;this.aim();this.turnTo=0;this.s.bloom([.80,.78,1]);f.wear.beat=1.2;f.soul.cheer(.9);if(!f.walk&&!f.move)f.play('turn');this.mark();this.face(w)}
 // a finger on the floor: it turns whoever stands in front; a tap on the other one calls him forward
 touch(){const e=this.floor,P=new Map();let moved=0,at=0,gap=0;const f=()=>this.s.figs[look.who];e.onpointerdown=v=>{if(!this.s)return;P.set(v.pointerId,[v.clientX,v.clientY]);try{e.setPointerCapture(v.pointerId)}catch{}if(P.size===1){moved=0;at=performance.now();this.held=true;this.turnTo=undefined;f().spinV=0;e.classList.add('drHeld')}else if(P.size===2){const [a,b]=[...P.values()];gap=hypot(a[0]-b[0],a[1]-b[1]);moved=99}}
  e.onpointermove=v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];p[0]=v.clientX;p[1]=v.clientY;if(P.size===2){const [a,b]=[...P.values()],g=hypot(a[0]-b[0],a[1]-b[1]);if(gap>10)this.s.zoom=clamp(this.s.zoom*g/gap,.8,2.2);gap=g;return}moved+=abs(dx)+abs(dy);if(moved<6)return;this.hint.classList.add('drOff');const k=.0105/this.u,q=f();if(q.walk)return;q.spin+=dx*k;q.spinV=mix(q.spinV||0,dx*k/.016,.35)}
  const end=v=>{if(!P.delete(v.pointerId))return;if(P.size)return;this.held=false;e.classList.remove('drHeld');if(moved<6&&performance.now()-at<450&&v.type==='pointerup')this.tap(v.clientX,v.clientY)};e.onpointerup=end;e.onpointercancel=end;e.addEventListener('wheel',v=>{v.preventDefault();if(this.s)this.s.zoom=clamp(this.s.zoom*exp(-v.deltaY*.0012),.8,2.2)},{passive:false})}
 tap(x,y){const c=this.s.cam,d=w=>{const f=this.s.figs[w],p=f.g.getWorldPosition(new V());p.y=1.0;p.project(c);return abs((p.x+1)*.5*this.w-x)},a=look.who;for(const b in this.s.figs)if(b!==a&&this.s.figs[b].stand.visible&&d(b)<d(a)*.8&&d(b)<60*this.u){this.pick(b);return}const f=this.s.figs[a];if(f.walk||f.move||d(a)>90*this.u)return;f.gaze(3);f.soul.startle(.4);f.play(['wave','hair','laugh','greet'][Math.floor(random()*4)])}
 // a new hero: the front door is told the name; it asks the server, or says why not
 async begin(){if(this.sending||this.leaving||!this.s)return;const v=tidy(this.name),t=fault(v);if(t){this.ask(v?t:'ตั้งชื่อก่อนเริ่มผจญภัย');return}
  this.sending=true;this.el.classList.add('drBusy');const own=this.goB.textContent;this.goB.textContent='รอสักครู่…';this.tell('');keep();const r=await tellDoor(v);if(this.over)return
  if(!r.ok){this.sending=false;this.el.classList.remove('drBusy');this.goB.textContent=own;this.tell(r.why);return}
  this.leaving=true;keep(this.portrait());this.goB.textContent='ยินดีต้อนรับ!';this.said.textContent='ยินดีต้อนรับ '+v;this.trim();this.farewell();await r.gone;this.close()}
 async done(){if(this.leaving||!this.s)return;this.leaving=true;this.el.classList.add('drBusy');keep(this.portrait());this.farewell();await new Promise(q=>setTimeout(q,560));this.close()}
 farewell(){const f=this.s.figs[look.who];this.near=false;this.aim();this.turnTo=0;if(!f.walk&&!f.move){f.gaze(4);f.play(look.who==='sword'?'pump':'wave');f.soul.cheer(1)}this.s.bloom([1,.86,.55])}
 portrait(){const w=look.who;if(w==='sword'&&plain_(look[w]))return '';try{const f=this.s.figs[w],tall=/crown|witch|horn|hare|halo/.test(look[w].head);f.calm=null;f.calmed=0;const c=el('canvas',{width:144,height:144}),o=el('canvas',{width:144,height:144}),g=o.getContext('2d');this.snap.person(c,f,tall?{y:1.555,h:.56,turn:.10}:{y:1.505,h:.46,turn:.10});g.fillStyle='#425579';g.fillRect(0,0,144,144);g.drawImage(c,0,0);return o.toDataURL('image/webp',.9)}catch(e){oops(e);return ''}}
 close(){if(this.shutting)return;this.shutting=this.leaving=true;if(this.typing)this.shut();this.el.classList.add('drBye');this.back.classList.remove('drOn');if(this.r)this.r.domElement.style.opacity=0;const bye=this.bye;this.bye=null;bye&&bye();setTimeout(()=>{this.free();const end=this.end;this.end=null;end&&end()},520)}
 free(){if(this.over)return;this.over=true;clearInterval(this.firmT);if(this.spots&&W.visualViewport)for(const k of ['resize','scroll'])W.visualViewport.removeEventListener(k,this.spots);const r=this.r,c=r&&r.domElement;try{this.snap&&this.snap.free();this.s&&this.s.free();spare_()}catch(e){oops(e)}if(c&&this.kept){c.style.cssText=this.kept.css;const w=innerWidth,h=innerHeight;r.setDrawingBufferSize(w,h,this.kept.k);c.style.width=w+'px';c.style.height=h+'px'}for(const e of [this.el,this.back,this.probe,this.css,this.probeCss])e&&e.remove();this.s=this.snap=null}}
/* ---- what an arrow does out in the world: it flies as a line of light, finds the mark, and says so to the game, which counts it like a blow of the sword ----
   All the light is drawn with one call: little cards, told apart by their kind. 0 a star, 1 a line along its way, 2 a plume that curves, 3 a splinter, 4 a feather, 5 a leaf, 6 a crystal, 7 a piece of the thread behind an arrow,
   8 a ball of light, 9 a small cross that says somebody is healed, 10 a petal, 11 a puff of dust, 12 a column of light, 13 an arrow all of light, point, shaft and feathers, 14 light that falls through leaves or clouds: wide, soft, it comes and goes, 15 a feather of her wings, bent, with its shaft and barbs */
const LUX_V=`attribute vec4 at,go,sz;attribute vec3 hue;varying vec2 p;varying vec4 k;varying vec3 c;
void main(){p=position.xy;k=vec4(at.w,go.w,sz.z,sz.w);c=hue;
#ifdef GLOW
 k.z*=smoothstep(1.8,4.6,length(cameraPosition-at.xyz+go.xyz*sz.x*.5));
#endif
if(sz.x<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 o=at.xyz,d=go.xyz;float t=at.w;vec3 w;
 if(t<.5||(t>3.5&&t<6.5)||(t>7.5&&t<11.5)||t>14.5){vec4 v=viewMatrix*vec4(o,1.);float a=t<.5||(t>10.5&&t<14.5)?sz.w*6.283:0.,s=sin(a),q=cos(a);v.xy+=mat2(q,s,-s,q)*p*sz.xy;gl_Position=projectionMatrix*v;return;}
 vec3 e=normalize(cameraPosition-o),n=cross(d,e);float l=length(n);n=l>.02?n/l:vec3(0.,1.,0.);w=o-d*(1.-p.x)*.5*sz.x+n*p.y*sz.y*mix(.55,1.,min(1.,l*2.));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`
const LUX_F=`#ifdef GLOW
uniform float range;
#endif
varying vec2 p;varying vec4 k;varying vec3 c;
float soft(float x,float w){x/=w;return exp(-x*x);}
float leaf(vec2 q,float w){float y=q.y*.5+.5;return abs(q.x)-w*sin(3.1416*pow(clamp(y,0.,1.),.72));}
void main(){float a=0.,u=k.y,h=0.,solid=.60;
 if(k.x<.5){float d=length(p),q=1.-u;float s=max(0.,1.-abs(p.x)*11.)*max(0.,1.-abs(p.y))+max(0.,1.-abs(p.y)*11.)*max(0.,1.-abs(p.x));vec2 r=mat2(.7071,.7071,-.7071,.7071)*p*1.55;s+=.45*(max(0.,1.-abs(r.x)*11.)*max(0.,1.-abs(r.y))+max(0.,1.-abs(r.y)*11.)*max(0.,1.-abs(r.x)));a=min(1.,exp(-d*d*8.)*.75+s)*q*(2.-q);h=min(1.,exp(-d*d*34.)*1.1+s*s*.55);}
 else if(k.x<1.5){float x=p.x*.5+.5,y=abs(p.y),n=smoothstep(1.,.975,x);float w=mix(.16,1.,pow(x,1.4));float g=exp(-y*y*5.5/(w*w)),l=exp(-y*y*95./w);a=(g*.50+l*.95)*pow(x,1.25)*n*(1.-u);h=l*smoothstep(.15,.95,x)*.92;}
 else if(k.x<2.5){float x=p.x*.5+.5,q=1.-u,y=p.y-(k.w>.5?1.:-1.)*(.62*x*x-.30*x-.05),w=.40*pow(max(0.,sin(3.1416*pow(x,.62))),.75)*(.55+.45*q),d=w-abs(y),e=smoothstep(u*1.25-.25,u*1.25+.05,x+.10*sin(y*14.+k.w*30.));a=(smoothstep(-.02,.07,d)+.42*exp(-pow(max(0.,-d)*4.6,1.2))*smoothstep(0.,.15,x)*smoothstep(1.,.8,x))*e*min(1.,q*3.);h=smoothstep(.06,.24,d)*e;solid=.96;}
 else if(k.x<3.5){float x=p.x*.5+.5,y=abs(p.y);a=exp(-y*y*13.)*x*smoothstep(1.,.90,x)*(1.-u*u);h=exp(-y*y*60.)*x*.9;}
 else if(k.x>14.5){float w=k.w*6.283+u*2.4+sin(u*6.+k.w*9.)*.5;vec2 q=mat2(cos(w),sin(w),-sin(w),cos(w))*p*1.04;q.x/=mix(.34,1.,abs(cos(u*3.6+k.w*9.)));q.x+=.20*q.y*q.y-.08;float y=q.y*.5+.5,x=abs(q.x),v=smoothstep(.10,.36,y)*sqrt(max(0.,1.-pow(max(0.,(y-.42)/.58),2.4))),d=(q.x>0.?.34:.24)*v-x,rib=smoothstep(.034,.010,x)*step(.0,y)*smoothstep(1.,.86,y),cut=smoothstep(.0,.06,abs(fract(y*2.3+k.w*7.-x*.9)-.5)-.05*smoothstep(.08,.24,x));
  a=max(smoothstep(.0,.05,d)*mix(1.,cut,.8),rib)*smoothstep(0.,.08,u)*smoothstep(1.,.62,u);h=.16+.46*smoothstep(.75,.15,y)+rib*.5+.14*sin((y*1.5-x*.9)*58.)*smoothstep(.03,.1,x);solid=.94;}
 else if(k.x>13.5){float x=p.x*.5+.5,y=p.y,b=soft(y,.44)*(.62+.38*sin(y*9.+k.w*40.)*sin(y*17.+k.w*13.+u*3.));a=b*smoothstep(0.,.22,x)*smoothstep(1.,.45,x)*sin(3.1416*u);h=.10;solid=.10;}
 else if(k.x>12.5){float x=p.x*.5+.5,y=abs(p.y),q=1.-u*u,w=.92*(1.-x)/.34,hd=min(w-y,(x-(.76-.17*y))*3.2),sh=min(.13-y,min(x-.10,.82-x)*3.),fe=min(.52-y,min(x-.13+y*.20,.27-y*.20-x)*4.),d=max(hd,max(sh,fe));float g=exp(-pow(max(0.,-d)*3.4,1.3))*smoothstep(0.,.06,x)*smoothstep(1.,.985,x);a=max(smoothstep(-.03,.05,d),g*.62)*q;h=smoothstep(.02,.16,d)*.96+smoothstep(-.04,.03,d)*.10;solid=.92;}
 else if(k.x>11.5){float x=p.x*.5+.5,y=abs(p.y),q=1.-u;a=(soft(y,.40)*.55+soft(y,.13)*.95)*smoothstep(1.,.20,x)*smoothstep(0.,.03,x)*q*(2.-q);h=soft(y,.14)*.85;solid=.55;}
 else if(k.x>10.5){float d=length(p),w=atan(p.y,p.x),q=1.-u;a=smoothstep(1.,.12,d+.10*sin(w*3.+k.w*40.)+.06*sin(w*7.-k.w*25.))*.50*smoothstep(0.,.10,u)*q*sqrt(q);h=.10*smoothstep(.2,1.,p.y+.4);solid=1.;}
 else if(k.x>9.5){float w=k.w*6.283+u*3.2;vec2 q=mat2(cos(w),sin(w),-sin(w),cos(w))*p*1.05;q.x/=max(.22,abs(cos(u*4.6+k.w*9.)));float y=q.y*.5+.5,d=abs(q.x)-.62*sin(3.1416*pow(clamp(y,0.,1.),.80))+.30*smoothstep(.74,1.,y)*smoothstep(.22,.0,abs(q.x));a=smoothstep(.08,-.05,d)*step(0.,y)*step(y,1.)*smoothstep(0.,.10,u)*smoothstep(1.,.62,u);h=.34+.46*smoothstep(.65,.0,y);solid=.94;}
 else if(k.x>8.5){vec2 q=abs(p);float d=min(max(q.x-.20,q.y-.66),max(q.y-.20,q.x-.66)),e=smoothstep(0.,.16,u)*smoothstep(1.,.60,u);a=(smoothstep(.05,-.05,d)+.45*exp(-pow(max(0.,d)*4.2,1.3))*smoothstep(1.,.72,length(p)))*e;h=smoothstep(.02,-.16,d)*.85;solid=.88;}
 else if(k.x>7.5){float d=length(p),q=1.-u;a=(exp(-d*d*4.6)*.55+smoothstep(.46,.20,d))*smoothstep(1.,.80,d)*q;h=smoothstep(.44,.10,d);solid=.80;}
 else if(k.x>6.5){float y=abs(p.y)/mix(1.,.30,u),q=1.-u;a=(soft(y,.42)*.50+soft(y,.13)*.95)*q*sqrt(q);h=soft(y,.11)*.80*q;solid=.70;}
 else{float t=k.w*6.283+u*3.,f=k.x<4.5?.34:k.x<5.5?.42:.40;vec2 q=mat2(cos(t),sin(t),-sin(t),cos(t))*p;q.x/=max(.18,abs(cos(u*5.+k.w*9.)));float d=k.x<5.5?leaf(q,f):abs(q.x)*1.6+abs(q.y)-.86;a=smoothstep(.07,-.05,d)*smoothstep(0.,.10,u)*smoothstep(1.,.55,u);h=k.x<4.5?.62-.5*smoothstep(.05,.0,abs(q.x)):k.x<5.5?.22-.2*smoothstep(.05,.0,abs(q.x)):.45+.4*step(0.,q.x);solid=.94;}
 a*=k.z;if(a<.004)discard;a=min(a,1.);
#ifdef GLOW
 gl_FragColor=vec4(mix(c*1.45,vec3(1.50)+c*1.15,clamp(h,0.,1.))*a*range,a*solid);
#else
 a=min(1.,a*1.45);gl_FragColor=vec4(mix(c,vec3(1.),clamp(h,0.,1.))*a,a*max(solid,.90));
#endif
}`
// fx: the game's effects engine, if these cards belong to its layer, where light is brighter than white
class Lux{constructor(scene,n=260,fx=null){this.n=n;this.L=[];this.now=0;const g=this.geo=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const at=(k,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a};this.a=at('at',4);this.g=at('go',4);this.s=at('sz',4);this.h=at('hue',3)
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({...(fx?{defines:{GLOW:1},uniforms:{range:fx.uniforms.range}}:{}),transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,vertexShader:LUX_V,fragmentShader:LUX_F}));this.mesh.frustumCulled=false;this.mesh.visible=false;this.mesh.renderOrder=7;this.mesh.name='arrow light';scene.add(this.mesh)}
 // kind, place, way, how wide and high, how long it lasts. f(u,o,dt) moves it
 add(kind,p,d,w,h,life,hue,k=1,f=null){if(this.L.length>=this.n)this.L.shift();const o={kind,p:p.clone(),d:d.clone(),w,h,life,t:0,hue,k,f,u:0,r:random()};this.L.push(o);return o}
 frame(dt){this.now+=dt;const L=this.L;for(const o of L){o.t+=dt;o.u=o.life?min(1,o.t/o.life):o.u;if(o.f)o.f(o.u,o,dt)}this.L=L.filter(o=>!o.gone&&(o.life===0||o.t<o.life));const n=this.L.length;this.mesh.visible=n>0;if(!n)return;this.L.forEach((o,i)=>{this.a.setXYZW(i,o.p.x,o.p.y,o.p.z,o.kind);this.g.setXYZW(i,o.d.x,o.d.y,o.d.z,o.u);this.s.setXYZW(i,o.w,o.h,o.k,o.r);this.h.setXYZ(i,o.hue[0],o.hue[1],o.hue[2])});this.geo.instanceCount=n;for(const a of [this.a,this.g,this.s,this.h]){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}}
 free(){this.L=[];this.mesh.parent&&this.mesh.parent.remove(this.mesh);this.geo.dispose();this.mesh.material.dispose()}}
// the light of each bow: a hunter's bow leaves green and gold, the silver wings violet, the crystal ice
const LIGHT={bow1:{hue:[.62,.95,.16],bit:5},bow2:{hue:[.50,.24,1.0],bit:4},bow3:{hue:[.08,.64,1.0],bit:6},
 // and of the healer's fingers: the gold of the morning with petals in it, or the green of young leaves
 dawn:{hue:[1.0,.66,.22],bit:10,soft:[1.0,.50,.58]},leaf:{hue:[.22,.92,.46],bit:5,soft:[.62,1.0,.36]}}
const tools_=()=>got.SFX&&got.SFX.tools
const PLUCK={loose(big){const s=tools_();if(!s)return;const t=s.now(),k=.94+random()*.12;s.tone(t,.10,{type:'triangle',f0:(big?250:360)*k,f1:(big?120:190)*k,gain:big?.30:.34,attack:.001});s.noise(t,.035,{type:'highpass',f0:4200,f1:1900,q:.8,gain:.42,attack:.001});s.noise(t+.006,big?.30:.17,{type:'bandpass',f0:(big?4200:3000)*k,f1:big?520:900,q:.9,gain:big?.60:.70,attack:.006});if(big){s.tone(t,.30,{f0:150,f1:44,gain:.55,attack:.002});for(const [f,g] of [[1568,.05],[2349,.035],[3136,.02]])s.tone(t+.01,.5,{type:'triangle',f0:f,f1:f*.99,gain:g,attack:.003})}},
 gather(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.40,{type:'bandpass',f0:700,f1:4200,q:1.6,gain:.11,attack:.30});for(const [f,g] of [[784,.030],[1175,.024],[1568,.018]])s.tone(t,.42,{type:'triangle',f0:f*.75,f1:f,gain:g,attack:.32})}}
// what an arrow leaves at the bow: a flash, threads of wind that go with it, and light that opens like wings off both arms of the bow, so that the shot is seen from behind her too;
// and what falls from the bow after the great one. No ring, no sign. wing: how large (in the dressing room one stands close to her)
function gust(X,p,D,big,{hue,bit,wing=1},limb){p=p.clone();D=D.clone();const side=new V().crossVectors(D,UPW).normalize(),top=new V().crossVectors(side,D),out=(a,r)=>side.clone().multiplyScalar(cos(a)*r).addScaledVector(top,sin(a)*r)
 X.add(0,p.clone().addScaledVector(D,.16),D,big?.92:.52,big?.92:.52,big?.26:.15,hue,1);if(big)X.add(0,p.clone().addScaledVector(D,.18),D,.46,.46,.18,[1,1,1],.9).r=.12
 for(let i=0,n=big?14:6;i<n;i++){const a=random()*T2,r=(big?.10:.06)+random()*(big?.34:.20),v=(big?11:8)+random()*6;X.add(3,p.clone().add(out(a,r)).addScaledVector(D,random()*.3),D,.30+.30*random(),big?.026:.017,.14+.10*random(),hue,.85,(u,o,dt)=>o.p.addScaledVector(D,v*dt*(1-u*.6)))}
 if(limb){const w=new V().crossVectors(D,limb).normalize();for(const s of [1,-1])for(let i=0,n=big?6:4;i<n;i++){const k=i/(n-1),a=(k-.22)*(big?1.15:.95),d=limb.clone().multiplyScalar(s*cos(a)).addScaledVector(w,sin(a)).addScaledVector(D,-.24+.12*k).normalize(),l=(big?1.60:1.06)*(1-.58*Math.pow(abs(k-.22)/.78,1.2))*(.92+.16*random())*wing;X.add(2,p.clone().addScaledVector(d,.10),d,l*.4,(big?.30:.21)*wing,(big?.40:.29)+k*.06,hue,1,(u,o)=>{const q=1-(1-u)*(1-u)*(1-u);o.p.copy(p).addScaledVector(D,.04-.14*q).addScaledVector(d,.10+l*(.30+.70*q));o.w=l*(.40+.60*q)}).r=s>0?.80:.20}}
 if(!big)return
 for(let i=0;i<9;i++){const a=random()*T2,v=out(a,.7+random()*1.1).addScaledVector(D,.4+random()*1.2).add(b0.set(0,.7,0)),z=.036+.024*random();X.add(bit,p.clone().add(out(a,.10+.25*random())),D,z*.8,z*1.5,.9+.5*random(),hue,1,(u,o,dt)=>{v.multiplyScalar(exp(-dt*2.6));v.y-=dt*1.5;o.p.addScaledVector(v,dt);o.p.x+=sin(u*9+i)*dt*.12})}}

/* ---- the light of the healer's fingers, for the world and for the room where she dresses. X: the cards, L: {hue, soft, bit} ---- */
// something light that sails away: petals, or leaves
function petal_(X,L,p,v,z,life,hue){v=v.clone();const r=random()*9;X.add(L.bit,p,UPW,z,z*1.15,life,hue,1,(u,o,dt)=>{v.multiplyScalar(exp(-dt*2.0));v.y-=dt*.9;o.p.addScaledVector(v,dt);o.p.x+=sin(u*7+r)*dt*.22;o.p.z+=cos(u*6+r)*dt*.16})}
// what is seen at the finger when the light leaves it. s: how large everything is
function leaves_(X,L,p,D,big,s=1){const {hue,soft}=L,q=p.clone().addScaledVector(D,.03),k=(big?1.8:1)*s;X.add(0,q,D,.34*k,.34*k,big?.28:.18,hue,1);X.add(0,q,D,.17*k,.17*k,big?.22:.14,[1,1,1],.95).r=.12
 for(let i=0,n=big?16:7;i<n;i++){const d=new V(random()-.5,random()-.5,random()-.5).multiplyScalar(big?1.1:.8).addScaledVector(D,.75).normalize(),v=(3.5+5*random())*k;X.add(3,q,d,(.16+.16*random())*k,.016*k,.16+.12*random(),hue,.95,(u,o,dt)=>o.p.addScaledVector(d,v*dt*(1-u)))}
 for(let i=0,n=big?9:3;i<n;i++)petal_(X,L,q,new V(random()-.5,random()*.6,random()-.5).multiplyScalar(1.6*k).addScaledVector(D,1.2*s),(.030+.016*random())*s,.7+.5*random(),i%2?hue:soft)}
// a thread from one place to the next, bent round her where she turns. c: where she stands
function thread_(X,hue,c,a,b,wide,life,k){const {x,z}=c,r0=hypot(a.x-x,a.z-z),r1=hypot(b.x-x,b.z-z),g0=atan2(a.x-x,a.z-z),d=wrap(atan2(b.x-x,b.z-z)-g0),n=max(1,min(8,Math.ceil(abs(d)*min(r0,r1)/.10)));let p=a.clone();for(let i=1;i<=n;i++){const u=i/n,r=mix(r0,r1,u),q=n>1?new V(x+sin(g0+d*u)*r,mix(a.y,b.y,u),z+cos(g0+d*u)*r):b.clone(),w=q.clone().sub(p),l=w.length();if(l>.004)X.add(7,q,w.divideScalar(l),l*1.08,wide,life,hue,k);p=q}}
// the light at her finger while it waits there, what runs towards it, and the line it leaves in the air when she moves it fast. o: keeps the cards; w: her hands (Caster); g: she; c: where she stands; s: how large
function glimmer(o,X,L,w,g,c,dt,s=1){const {hue,soft}=L;for(const k of ['L','R']){const z=w.heat[k],n='h'+k;let h=o[n];if(z>.02){const p=g.localToWorld(b0.copy(w.tip[k])),both=w.big&&w.on&&k==='L';if(!h)h=o[n]=[X.add(0,p,UPW,.1,.1,0,hue,0),X.add(8,p,UPW,.1,.1,0,hue,0)];const m=(w.M?(w.big?.24:.15):.08)*min(1,z)*(1+.12*sin(w.clock*(w.M?46:5)))*s;for(const q of h)q.p.copy(p);h[0].w=h[0].h=both?.001:m*1.5;h[1].w=h[1].h=both?.001:m*.62;h[0].k=h[1].k=min(1,z);h[0].r+=dt*.4
   if(w.M&&!both&&w.on&&(o.k=(o.k||0)-dt)<0){o.k=w.big?.016:.030;const f=(w.big?.55:.26)*(1+random()*.5)*s,d=new V(random()-.5,random()-.5,random()-.5).normalize(),m=p.clone();X.add(3,m.clone().addScaledVector(d,f),d.clone().negate(),.13*s,.011*s,.17,random()<.6?hue:soft,.85,(u,o)=>{o.p.copy(m).addScaledVector(d,f*(1-u))})}}
  else if(h){for(const q of h){q.life=.06;q.t=0}o[n]=null}
  const P=g.localToWorld(b1.copy(w.tip[k])),old=o['o'+k];if(w.M&&old&&z>.10){const d=b2.copy(P).sub(old),l=d.length();if(l>.004&&l<1.6){const F=w.M.draw,u=F?(w.t-F[0])/(F[1]-F[0]):-1;if(u>.165&&u<.875){thread_(X,soft,c,old,P,.105*s,1.7,1);thread_(X,[1,1,1],c,old,P,.036*s,1.5,.95)}else if(l>.012*s&&(!F||u>1.05))thread_(X,hue,c,old,P,.050*s,.22,min(1,z)*.95)}}o['o'+k]=(old||new V()).copy(P)}
 // the line is drawn to its end: petals fall from it
 const F=w.M&&w.M.draw;if(F){if(o.was_<F[1]&&w.t>=F[1]&&o.oR)for(let i=0;i<14;i++){const a=random()*T2,r=.10+.12*random();petal_(X,L,o.oR.clone().add(b0.set(cos(a)*r,.10+sin(a)*r,0)),new V(cos(a)*.7,.4+.5*random(),.3*random()),(.024+.012*random())*s*1.4,1.0+.7*random(),i%2?hue:soft)}o.was_=w.t}else o.was_=9}
/* ---- into the world: the hero the player walks with gets the body, colours and things of whoever is signed in. The moves, the numbers and what is saved
   stay the game's own. Everything hangs on two calls the game makes every frame (tone, frame), and all of it can be
   taken off again: another ID on the same phone may have another hero ---- */
const AIR={a:{value:new V(1,1,1)},b:{value:new V(1,1,1)}}
let wish=null // who he wants to be: told to the others at once, also while a body is still on its way
let worn=null,face_='',tints=null // what he has on now; the dyes are one and the same set all the time, because a shader that was built once is not built again for him
// the small picture in the corner; without one of ours, the game's own
const own_=()=>{const F=got.santa&&got.santa.faces,b=document.getElementById('face');return F&&F[b&&b.getAttribute('aria-pressed')==='true'?1:0]||''}
function small(face){face_=face;const pic=document.getElementById('pic'),b=document.getElementById('face');if(!pic)return;const src=face||own_();if(src)pic.src=src;if(!small.on&&b){small.on=1;b.addEventListener('click',()=>setTimeout(()=>{if(face_)pic.src=face_}))}}
function world(){const id=now_(),L=lookOf(id),who=L.who,d=L[who],key=JSON.stringify([who,d]),out=got.hero,bones=got.bones,soul=got.show&&got.show.soul,g=got.show&&got.show.hero;if(!out||!soul||!g)return
 small(faceOf(id));wish={who,d};if((worn?worn.key:'')===key)return
 // her body is still on its way: it is put on when it has come
 if(who==='healer'&&!here_()){heals().then(()=>{if(lookOf(now_()).who==='healer')world()}).catch(e=>{wish=worn;oops(e)});return}
 noMiner();if(worn){const w=worn;worn=null;w.undo()}
 const f={who,bones,out,U:tints||(tints=dyes(T)),layers:out.model.layers.mask,tA:{value:new V(1,1,1)},tB:{value:new V(1,1,1)}},own={tone:out.tone,frame:out.frame,cls:soul.cls,n:bones.length,pair:[out.model,out.ink].map(m=>({m,skin:m.skeleton,at:m.bindMatrix.clone()})),paint:[...out.model.material,...out.ink.material].map(m=>({m,f:m.onBeforeCompile,k:Object.getOwnPropertyDescriptor(m,'customProgramCacheKey'),d:m.defines}))}
 const drop=[];worn={key,who,d,undo(){for(const q of drop.reverse())try{q()}catch(e){oops(e)}out.tone=own.tone;out.frame=own.frame;for(const q of own.paint){q.m.onBeforeCompile=q.f;if(q.k)Object.defineProperty(q.m,'customProgramCacheKey',q.k);else delete q.m.customProgramCacheKey;q.m.defines=q.d;q.m.needsUpdate=true}for(const q of own.pair)if(q.m.skeleton!==q.skin)q.m.bind(q.skin,q.at);bones.length=own.n;soul.cls=own.cls}}
 out.tone=function(a,b){own.tone.call(out,a,b);f.tA.value.copy(a);f.tB.value.copy(b);AIR.a.value.copy(a);AIR.b.value.copy(b)};colour(f.U,who,d)
 let before=null,after=null,suit
 try{
 if(who==='archer'||who==='healer'){const h=(who==='healer'?her_h:her)(f,d,g,drop);before=h.before;after=h.after;suit=h.suit;soul.cls=who}else{const his_=his(out,f.U);let only=null;drop.push(()=>{if(only)only.dispose()});suit=standIn(out,()=>his_,()=>only||(only=hood(his_)),drop)}
 f.wear=new Wear(f);drop.push(()=>f.wear.free());f.wear.set('head',d.head);f.wear.set('back',d.back)}
 catch(e){const w=worn;worn=null;w.undo();throw e} // then he is as the game made him
 // one thing on the head at a time: the bear's hood and the winter hat of the game come first
 const cap=bones[0].children.find(c=>c.name==='Winter cap'),top=()=>{const o=f.wear.on.head;if(!o)return;const on=!(guise.on||suit()||cap&&cap.visible&&o.k!=='glasses');for(const m of o.m)m.visible=on}
 let last=0,bad=0;const safe=(q,A,dt)=>{if(!q||bad>5)return;try{q(A,dt)}catch(e){if(!bad++)oops(e)}}
 out.frame=function(A){const t=performance.now(),dt=clamp((t-last)/1000,.001,.05);last=t;safe(before,A,dt);if(me_)safe((A,dt)=>digFrame(dt),A,dt);safe((A,dt)=>mineSigns(dt),A,dt);own.frame.call(out,A);safe(after,A,dt);safe((A,dt)=>{f.wear.frame(dt);top()},A,dt)}}
// the healer in the world
function her_h(f,d,g,drop){const {out,bones}=f;got.nodes.forEach((n,i)=>{if(n&&bones[i]){bones[i].position.copy(n.p);bones[i].quaternion.copy(n.q)}});g.updateMatrixWorld(true)
 const full=body_h(1),h=change_h(out,bones,f.U,null);let under=null;const suit=standIn(out,()=>full,()=>under||(under=hood(full)),drop);drop.push(()=>{if(under)under.dispose()})
 const soul=got.show.soul,hands=new Caster({bones,g,skeleton:h.skeleton,soul}),leave=hands.join();drop.push(()=>leave());if(worn)worn.hands=hands
 const range=got.S&&got.acts&&got.combo&&got.hit?new Grace(hands,g,d.glow,drop):null;if(range)buttons(drop,'healer')
 const blade=got.blade&&got.blade.parent,balls=hairballs(h,bones),was=new V(1e9,0,0);drop.push(()=>{for(const b of h.made)b.parent&&b.parent.remove(b);h.skeleton.dispose&&h.skeleton.dispose();if(blade)blade.visible=true})
 return {suit,before(A,dt){if(blade)blade.visible=false;hands.after(dt);if(range)range.frame(dt);for(let i=A.events.length;i--;)if(/^(twirl|sheathe|draw|clink)$/.test(A.events[i].type))A.events.splice(i,1)},
  after(A,dt){g.updateMatrixWorld(true);bones[0].getWorldPosition(v0);if(v0.distanceToSquared(was)>1.4)h.swing.new=true;was.copy(v0);for(const q of balls){q.at.copy(q.l);bones[q.b].localToWorld(q.at)}h.swing.step(dt,balls)}}}
function hairballs(h,bones){return [{b:0,o:[0,1.520,.004],r:.100},{b:12,o:[0,1.30,-.055],r:.115}].map(o=>({b:o.b,r:o.r,at:new V(),l:new V(...o.o).applyMatrix4(h.skeleton.boneInverses[h.skeleton.bones.indexOf(bones[o.b])])}))}
const REACH=9.5,FAR=13 // how far off she takes aim, and how far an arrow goes when there is nobody
function her(f,d,g,drop){const {out,bones}=f,rest=()=>{got.nodes.forEach((n,i)=>{if(n&&bones[i]){bones[i].position.copy(n.p);bones[i].quaternion.copy(n.q)}});g.updateMatrixWorld(true)};rest()
 const on={};for(const [k] of EXTRA)if(d[k]&&!(k==='wing'&&d.head==='witch'))on[k]=1;const h=change(out,bones,f.U,{...on,[d.bow]:1},true),full=h.geo,bare=body(on,null,true);if(d.head==='witch'||d.head==='crown')bones[96].scale.setScalar(.001)
 const soul=got.show.soul,quillMat=new T.ShaderMaterial({uniforms:{lit:out.lit,tA:f.tA,tB:f.tB,dHairA:f.U.dHairA,dHairB:f.U.dHairB,time:{value:0},glass:{value:0}},vertexShader:WEAR_V,fragmentShader:WEAR_F,side:T.DoubleSide})
 const bow=new Bowman({bones,g,skeleton:h.skeleton,soul,mask:f.layers,mat:quillMat}),leave=bow.join();drop.push(()=>{leave();bow.free();quillMat.dispose()})
 // under the bear's hood only her head is seen, as it is with him, and the bow in the paw
 let seen=true;const under=[null,null],suit=standIn(out,()=>seen?full:bare,()=>{const i=seen?1:0;return under[i]||(under[i]=hood(i?full:bare,i?open_().far.group[d.bow]:null))},drop);drop.push(()=>{for(const q of under)if(q)q.dispose()})
 const range=got.S&&got.acts&&got.combo&&got.hit?new Range(bow,g,d.bow,drop):null;if(range)buttons(drop)
 const blade=got.blade&&got.blade.parent;const balls=[{b:0,o:[0,1.545,0],r:.115},{b:12,o:[0,1.30,-.055],r:.115},{b:12,o:[0,1.16,-.06],r:.120}].map(o=>({b:o.b,r:o.r,at:new V(),l:new V(...o.o).applyMatrix4(h.skeleton.boneInverses[h.skeleton.bones.indexOf(bones[o.b])])})),was=new V(1e9,0,0)
 drop.push(()=>{for(const b of h.made)b.parent&&b.parent.remove(b);for(const q of [full,bare])q.dispose();h.skeleton.dispose&&h.skeleton.dispose();if(blade)blade.visible=true})
 const look=new V(),eye=()=>got.cam?g.worldToLocal(got.cam.getWorldPosition(look)).setY(look.y-1.25).normalize():null
 return {suit,before(A,dt){
   // the four skills are still the sword's: it comes to her hand for them, and the bow is there again right after
   const edge=!!(got.S&&got.S.act&&got.S.act.edge);bow.sword=edge;bow.eye=eye();if(blade)blade.visible=edge;seen=bow.holds(A);bow.after(dt);if(range)range.frame(dt)
   for(let i=A.events.length;i--;)if(/^(twirl|sheathe|draw|clink)$/.test(A.events[i].type))A.events.splice(i,1)},
  after(A,dt){g.updateMatrixWorld(true);bones[0].getWorldPosition(v0);if(v0.distanceToSquared(was)>1.4)h.swing.new=true;was.copy(v0);for(const q of balls){q.at.copy(q.l);bones[q.b].localToWorld(q.at)}h.swing.step(dt,balls)}}}
/* ---- the plain attack of the archer. The seven blows keep their time and their numbers; what was a cut within three metres is an arrow that flies ---- */
// S and P: the moment and the place of whoever shoots. The hero has the game's own; another player has a small pair of his own (96)
class Range{constructor(bow,g,kind,drop){Object.assign(this,{bow,g,kind:LIGHT[kind]?kind:'bow2',...(LIGHT[kind]||LIGHT.bow2),L:[],n:0,k:0,S:got.S,P:got.P});const acts=got.acts,own={};this.own=own;const nobody=()=>false
  for(const c in this.like){if(SKILL[c])continue;const A=acts[c],{arcs,...o}=own[c]=A;acts[c]={...o,step:0,far:REACH,sw:[],hits:A.hits.map(h=>({...h,pass:nobody,fin:0,heavy:0}))}}
  this.lux=new Lux(got.scene);this.quills=[];field_=this;this.skills(drop);bow.onloose=(w,a,i)=>w.M&&w.M.plain?this.cast(a,i):this.loose(a,i)
  drop.push(()=>{field_=null;for(const c in own)acts[c]=own[c];this.lux.free();for(const q of this.quills)q.parent&&q.parent.remove(q);const S=got.S;if(S.act&&SKILL[S.name])quit_();else if(S.act&&LIKE[S.name])S.act=own[S.name]})}
 get like(){return LIKE}
 begin(c,s){this.name=c;this.turn();this.bow.start(s);this.hum=false;this.face(SHOTS[s]);if(SKILL[c])this.ready(c)}
 // nobody before her: she turns to whoever is near behind her, unless the player himself steers
 turn(){const S=this.S,P=this.P;if(S.tgt||S.edgeMoving)return;let t=null,far=REACH;for(const q of S.targets){if(q.respawn>0||!q.g.visible||abs(P.y-q.y)>2.35)continue;const d=hypot(q.x-P.x,q.z-P.z);if(d<far){far=d;t=q}}if(!t)return
  const y=atan2(t.x-P.x,t.z-P.z);S.tgt=t;S.yawLag=wrap(S.yawLag-wrap(y-P.yaw));P.yaw=S.yaw0=y}
 // seen exactly from behind, or from the front, a bow is a mere line: she leans it over so far that the player sees it open
 face(M){const S=this.S,g=this.g.position,c=got.cam&&got.cam.position;this.bow.leanTo=0;if(!c||M.ways)return;const up=curve(M.high,M.arrows[0].loose),D=b0.set(sin(S.yaw0)*cos(up),sin(up),cos(S.yaw0)*cos(up)),e=b1.set(c.x-g.x,c.y-g.y-1.25,c.z-g.z).normalize(),td=curve(M.tilt,M.arrows[0].loose);this.bow.leanTo=this.bow.open(D,td,e)-td;this.lie=ease((abs(e.dot(D))-.70)/.25)}
 // where the mark is, seen by her while she looks towards yaw
 aim(x,z,yaw,low=.60){const S=this.S,t=S.tgt,y=this.g.position.y+1.36;let X,Y,Z;if(t&&!(t.respawn>0)&&t.g.visible){X=t.x-x;Z=t.z-z;Y=this.heart(t)-y;const l=hypot(X,Z);if(l<1.1){X*=1.1/max(.05,l);Z*=1.1/max(.05,l)}}else if(low>1){X=sin(S.yaw0)*5;Z=cos(S.yaw0)*5;Y=got.H(x+X,z+Z)+.3-y}else{X=sin(S.yaw0)*9;Z=cos(S.yaw0)*9;Y=-.55}
  const c=cos(yaw),s=sin(yaw),l=hypot(X,Z);Y=clamp(Y,-l*low,l*.55);return b2.set(X*c-Z*s,Y,X*s+Z*c).normalize()}
 heart(t){return t.y+(t.air||0)+.47*(t.size||1)}
 pose(s,t,x,z,yaw){const M=SHOTS[s];this.bow.shot(t,M.ways&&M.ways(t)||this.aim(x,z,yaw,M.plain?1.35:.60));const a=M.arrows[0];if(a.big&&!this.hum&&t>a.nock+.03){this.hum=true;this.hear('gather')}}
 loose(a,i){const S=this.S,w=this.bow,g=this.g,p=g.localToWorld(w.gripAt.clone()),h=this.own[this.name].hits[SHOTS[LIKE[this.name]].hit[i]],t=S.tgt&&!(S.tgt.respawn>0)?S.tgt:null,D=w.D.clone().transformDirection(g.matrixWorld);let q=this.quills.find(m=>!m.visible);if(!q){q=new T.Mesh(arrow_(),w.mat);q.frustumCulled=false;this.quills.push(q);got.scene.add(q)}q.visible=true
  const big=!!a.big,hue=this.hue,lie=this.lie===undefined?1:this.lie,gap=t?hypot(t.x-p.x,t.z-p.z):6,[ax,ay]=a.arc||[0,0],o={p,D,t,h,a,big,v:big?46:38,far:0,u:0,mark:!!t,q,id:'arrow'+this.n++,at:p.clone(),way:D.clone(),out:new V().crossVectors(D,UPW).normalize().multiplyScalar(ax*(.3+.7*lie)).addScaledVector(UPW,ay*(.5+.5*lie)).multiplyScalar(clamp(gap/6.5,.25,1.15))};this.L.push(o)
  o.line=this.lux.add(1,p,D,.2,big?.27:.16,0,hue,big?1.1:1);this.hear('loose',big)
  gust(this.lux,p,D,big,this,w.top.clone().transformDirection(g.matrixWorld));if(big)S.shake=max(S.shake,.16)}
 // what is in the way of an arrow without a mark
 meets(a,b){const S=this.S;let best=null,bt=2;for(const t of S.targets){if(t.respawn>0||!t.g.visible||abs(this.P.y-t.y)>2.35)continue;const y=this.heart(t),r=.42*(t.size||1)+.16+(t.big||0);const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=dx*dx+dy*dy+dz*dz||1e-6,u=clamp(((t.x-a.x)*dx+(y-a.y)*dy+(t.z-a.z)*dz)/l);if(hypot(a.x+dx*u-t.x,a.y+dy*u-y,a.z+dz*u-t.z)<r&&u<bt){bt=u;best=t}}return best}
 strike(o,at,t){const S=this.S,P=this.P,h=o.h,big=o.big,D=o.D,wide=big?1.6:h.heavy?1.25:.95,x0=this.g.position.x,z0=this.g.position.z,dx=at.x-x0,dz=at.z-z0,L=hypot(dx,dz)||1
  // the last one goes through everybody who stands in its line
  const pass=q=>q===t||hypot(q.x-at.x,q.z-at.z)-(q.big||0)<wide||big&&(()=>{const u=((q.x-x0)*dx+(q.z-z0)*dz)/L;return u>.3&&u<L+2&&abs((q.x-x0)*dz-(q.z-z0)*dx)/L<.75+(q.big||0)})(),stop=S.hitStop,shake=S.shake,slow=S.slow
  got.hit({...h,t:0,type:'circle',r:0,at:undefined,pass,plain:1},o.id);S.hitStop=max(stop,big?.035:0);S.shake=max(shake,big?.20:h.heavy?.09:.05);S.slow=max(slow,big?.12:0);this.burst(at,D,o)}
 burst(at,D,o){at=at.clone().addScaledVector(D,-.22);const big=o.big,hue=this.hue,k=big?1.7:o.h.heavy?1.2:.9,X=this.lux;X.add(0,at,D,1.20*k,1.20*k,big?.32:.23,hue,1);X.add(0,at,D,.52*k,.52*k,big?.22:.15,[1,1,1],.9).r=.12
  const n=big?18:o.h.heavy?10:7;for(let i=0;i<n;i++){const d=new V(random()-.5,random()*.8-.1,random()-.5).multiplyScalar(1.7).addScaledVector(D,.35).normalize(),v=(2.2+3.2*random())*k;X.add(3,at,d,.42*k,.036*k,.20+.18*random(),hue,1,(u,o,dt)=>{o.p.addScaledVector(d,v*dt*(1-u));o.p.y-=u*dt*.8})}
  for(let i=0,m=big?8:o.h.heavy?4:2;i<m;i++){const v=new V(random()-.5,.4+.7*random(),random()-.5).multiplyScalar(2.6*k),z=.036*(.8+.6*random());X.add(this.bit,at,UPW,z*.8,z*1.5,.6+.4*random(),hue,1,(u,o,dt)=>{v.multiplyScalar(exp(-dt*2.2));v.y-=dt*3;o.p.addScaledVector(v,dt);o.p.x+=sin(u*8+i)*dt*.15})}}
 frame(dt){for(const o of this.L){const t=o.t&&!(o.t.respawn>0)?o.t:null;o.t=t;if(t){b0.set(t.x,this.heart(t),t.z).sub(o.p);if(b0.lengthSq()>.04)o.D.copy(b0).normalize()}else o.D.y-=dt*.10
   const s=o.v*dt,left=t?hypot(t.x-o.p.x,this.heart(t)-o.p.y,t.z-o.p.z)-(.20+(t.big||0)*.8):1e9,from=b1.copy(o.p);if(left<=s){o.p.addScaledVector(o.D,max(0,left));this.strike(o,o.p.clone(),t);o.gone=true}
   else{o.p.addScaledVector(o.D,s);o.far+=s;if(!t){const m=this.meets(from,o.p);if(m){this.strike(o,new V(m.x,this.heart(m),m.z),m);o.gone=true}else if(o.p.y<got.H(o.p.x,o.p.z)+.03){this.lux.add(0,o.p,o.D,.26,.26,.16,this.hue,.6);o.gone=true}else if(o.far>FAR)o.gone=true}}
   // it swings out a little on its way, and a thread of light stays behind it
   if(t)o.u=o.far/max(.1,o.far+max(0,left-s));else if(o.mark)o.out.multiplyScalar(exp(-dt*7));else o.u=o.far/FAR;const at=b2.copy(o.p).addScaledVector(o.out,o.gone&&t?0:sin(PI*clamp(o.u))),go=b0.copy(at).sub(o.at),n=go.length();if(n>.002){o.way.copy(go).divideScalar(n);this.lux.add(7,at,o.way,n*1.02,o.big?.150:.095,o.big?.44:.30,this.hue,1);o.at.copy(at)}
   o.q.position.copy(at).addScaledVector(o.way,-.70);o.q.quaternion.setFromUnitVectors(UPW,o.way);const l=o.line;l.p.copy(at);l.d.copy(o.way);l.w=min(o.big?6.5:1.5,o.far+.3);if(o.gone){o.q.visible=false;l.life=o.big?.22:.15;l.t=0;l.u=0;l.f=(u,q)=>{q.h=(o.big?.27:.16)*(1-.7*u)}}}
  this.L=this.L.filter(o=>!o.gone);this.wide(dt)
  // the light that runs together on the last arrow while she holds it
  const w=this.bow,a=w.M&&w.on&&w.M.arrows.find(a=>a.big);let c=this.core;if(a){const k=ease((w.t-a.nock-.05)/(a.full-a.nock)),p=this.g.localToWorld(b0.copy(w.gripAt).addScaledVector(w.D,.17));if(!c)c=this.core=this.lux.add(0,p,w.D,.1,.1,0,this.hue,0);c.p.copy(p);c.w=c.h=.08+.27*k+.025*sin(w.clock*46)*k;c.k=.85*k;c.r+=dt*.35;if((this.k-=dt)<0&&k<.98){this.k=.022;const d=new V(random()-.5,random()-.5,random()-.5).normalize(),f=.34+.30*random(),q=this.lux.add(3,p.clone().addScaledVector(d,f),d.clone().negate(),.16,.012,.16,this.hue,.8,(u,o)=>{o.p.copy(p).addScaledVector(d,f*(1-u))})}}
  else if(c){c.life=.05;c.t=0;this.core=null}
  if(!this.echo)this.lux.frame(dt)}}
/* ---- the light of her four skills. The game has an engine of its own for such things (nrvfx.js); it draws the sword's skills, and it draws these: it glows, throws light
   on the ground, and hides behind trees and monsters. What it is told is ours, written down here the way that engine wants it. No circles with signs, no rings ---- */
const LAMP={bow1:{main:'#5fd012',hot:'#f4ffb8',deep:'#0c2c06',alt:'#ffd84a',ember:'#d9ff5c'},bow2:{main:'#7430ff',hot:'#f0e4ff',deep:'#160838',alt:'#ff8df2',ember:'#c49aff'},bow3:{main:'#0f9bff',hot:'#e2fbff',deep:'#04203f',alt:'#9ff4ff',ember:'#7fe0ff'},dawn:{main:'#ffa92e',hot:'#fff3cf',deep:'#3a2206',alt:'#ff86a4',ember:'#ffd27a'},leaf:{main:'#2fe070',hot:'#edffe0',deep:'#062a14',alt:'#c8ff5a',ember:'#8dffae'}},EARTH={rock:'#6d5c4a',smoke:'#e8dfc8',soot:'#3a3230'}
const BITS={bow1:'leaf',bow2:'feather',bow3:'splinter',dawn:'petal',leaf:'leaf'}
const SHOWS=(()=>{
 const dust=(at,on,n,r,speed,size,o={})=>({type:'emit',at,on,sprite:'smoke',n,shape:'ring',r,h:[.02,.25],up:.3,speed,drag:2.6,life:[.6,1.2],size,roll:[-.8,.8],em:1,alpha:.17,add:0,color:'smoke',...o})
 const stones=(at,on,copies,speed,up,size,o={})=>({type:'mesh',mode:'solid',mesh:'stone',at,dur:1.05,on,copies,throw:{speed,up,g:19,r:.6,fwd:0,spin:11},size,dissolve:[[.72,0],[1,1]],e:[.55,0,2.4,0],em:1.35,color:'rock',hot:'hot',...o})
 const shards=(at,on,copies,speed,up,size)=>({type:'mesh',mode:'solid',mesh:'shard',at,dur:.85,on,copies,throw:{speed,up,g:17,r:.4,fwd:0,spin:16,long:1.3},size,dissolve:[[.55,0],[1,1]],e:[1,.6,2.4,.15],em:2.0,color:'main',hot:'hot',lod:1})
 const sparks=(at,on,n,speed,o={})=>({type:'emit',at,on,sprite:'needle',n,shape:'sphere',r:[.1,.5],speed,drag:2.4,g:-9,life:[.28,.62],size:[.052,.008],stretch:.048,em:2.3,color:'hot',color2:'main',...o})
 const star=(on,size,dur,o={})=>({type:'mesh',mode:'flare',at:0,dur,on,cell:'star',size:[[0,size*.3],[.30,size,'o'],[1,size*.25]],alpha:[[0,1],[.45,.95],[1,0]],em:2.8,color:'main',hot:'hot',turn:18,...o})
 const glow=(on,size,dur,o={})=>({type:'mesh',mode:'flare',at:0,dur,on,cell:'glow',size:[[0,size*.5],[.25,size,'o'],[1,size*1.1]],alpha:[[0,.85],[.3,.6],[1,0]],em:1.5,color:'main',hot:'ember',...o})
 const lamp=(at,dur,on,power,radius,pos,o={})=>({type:'light',at,dur,on,pos,power:[[0,power],[.3,power*.6],[1,0]],radius,color:'main',...o})
 const bend=(at,dur,on,a,b,power,pos)=>({type:'bend',at,dur,on,pos,size:[[0,a],[1,b,'o']],sweep:[[0,.2],[1,.85]],alpha:[[0,1],[1,0]],kind:0,power})
 // a blade of wind that lies flat and runs outwards
 const wave=(at,dur,on,mesh,a,b,o={})=>({type:'mesh',mode:'slash',mesh,at,dur,on,size:[[0,a],[.60,a+(b-a)*.86,'o'],[1,b]],sweep:1.04,dissolve:[[0,.20],[.40,.34],[1,1.05]],alpha:[[0,0],[.05,1],[.62,1],[1,0]],e:[6,.075,1,.35],tile:[3.2,1.3],scroll:1.6,em:2.0,color:'main',hot:'hot',...o})
 const spikes=(at,on,copies,ring,tall,lean,o={})=>({type:'mesh',mode:'solid',mesh:'shard',at,dur:.72,on,copies,ring,stagger:.006,rot:[lean,0,0],size:{xyz:[[[0,.5],[.12,1,'o'],[1,.75]],[[0,.1],[.13,tall,'o'],[.7,tall*.96],[1,tall*.6]],[[0,.5],[.12,1,'o'],[1,.75]]]},dissolve:[[0,0],[.42,.02],[1,1.05]],e:[1.1,.9,2.8,.25],em:2.0,color:'main',hot:'hot',...o})
 const ribbon=(at,to,on,o={})=>({type:'trail',at,to,on,follow:1,width:.070,life:.135,em:1.7,color:'main',hot:'ember',streak:2,add:.45,...o})
 const S={
  // พัดศร: the leap, the landing
  hop:[dust(.135,'root',9,[.2,.8],[1.8,4.6],[.30,.95]),stones(.14,'root',5,[1.2,3],[2.4,4.6],.07),sparks(.14,'root',14,[3,8],{pos:[0,.2,0],up:1}),dust(.500,'root',9,[.2,.8],[1.8,4.4],[.35,1.0]),{type:'emit',at:.50,to:.72,on:'root',follow:1,sprite:'smoke',rate:70,shape:'ring',r:[.1,.45],h:[.02,.12],up:.3,speed:[.8,2.4],drag:2.5,life:[.35,.75],size:[.25,.85],roll:[-.8,.8],em:1,alpha:.28,add:0,color:'smoke'}],
  // the fan leaves the bow
  fan:[wave(0,.42,'root','sickle60',1.6,9.4,{pos:[0,.95,0]}),wave(.03,.40,'root','sickle60',1.2,7.6,{pos:[0,.45,0],hot:'alt',alpha:[[0,0],[.05,.85],[.55,.8],[1,0]],seed:.37}),wave(.07,.36,'root','sickle60',1.0,6.2,{pos:[0,1.35,0],alpha:[[0,0],[.05,.6],[.55,.5],[1,0]],seed:.71,e:[6,.05,1,.6]}),
   star('bow',1.9,.20),glow('bow',2.4,.26),{type:'emit',at:0,on:'arrow',sprite:'needle',n:54,shape:'cone',spread:58,r:[.3,1.6],speed:[12,30],drag:2.6,life:[.22,.46],size:[.060,.010],stretch:.052,em:2.4,color:'hot',color2:'main'},
   {type:'emit',at:.02,on:'root',sprite:'smoke',n:16,shape:'cone',spread:62,r:[.6,2.4],h:[-.1,.1],speed:[5,12],drag:2.8,life:[.5,1.0],size:[.5,1.7],roll:[-.8,.8],em:1,alpha:.24,add:0,color:'smoke'},
   {type:'emit',at:.02,on:'arrow',sprite:'BIT',n:16,shape:'cone',spread:60,r:[.4,1.8],speed:[4,12],drag:2.2,g:-2.4,life:[.7,1.3],size:[.10,.07],roll:[-7,7],em:1.35,color:'hot',color2:'main',add:.25},
   lamp(0,.40,'root',.60,8,[0,1.2,2.0]),bend(0,.30,'bow',.5,3.6,.7),{type:'shake',at:0,power:.34}],
  // เวียนทุ่ง: along the clock of the move itself
  whirl:[ribbon(.10,.735,'bowA'),ribbon(.10,.735,'bowB'),...[.150,.290,.430,.570].map((t,i)=>wave(t,.40,'root','sickle75',1.3,7.4-.5*(i%2),{pos:[0,.35+.45*(i%3),0],rot:[0,[90,250,40,190][i],0],spin:-520,seed:.13+.21*i,hot:i%2?'alt':'hot'})),
   {type:'emit',at:.12,to:.74,on:'root',follow:1,sprite:'BIT',rate:95,shape:'ring',r:[.8,3.6],h:[.1,2.0],up:.25,speed:[1.2,3.6],swirl:-5.2,drag:1.3,life:[.5,1.0],size:[.10,.07],roll:[-7,7],em:1.35,color:'hot',color2:'main',add:.25},{type:'emit',at:.12,to:.74,on:'root',follow:1,sprite:'wisp',rate:55,shape:'ring',r:[1.0,4.2],h:[.1,1.6],up:.1,speed:[1.5,4],swirl:-5.6,drag:1.4,life:[.35,.7],size:[.5,1.3],roll:[-2,2],em:1.5,alpha:.55,color:'main',color2:'main',add:.6},
   {type:'emit',at:.12,to:.70,on:'root',follow:1,sprite:'smoke',rate:70,shape:'ring',r:[.6,2.4],h:[.02,.14],up:.25,speed:[2,5],swirl:-3.4,drag:2.4,life:[.45,.9],size:[.35,1.1],roll:[-.8,.8],em:1,alpha:.17,add:0,color:'smoke'},
   {type:'light',at:.12,to:.80,on:'root',follow:1,pos:[0,1.1,0],power:[[0,.15],[.3,.42],[.8,.42],[1,0]],radius:7,color:'main'},{type:'shake',at:.20,power:.16},{type:'shake',at:.44,power:.18}],
  // and the last of it
  ring:[wave(0,.46,'root','sickle45',1.2,9.2,{pos:[0,.45,0],copies:3,stagger:.035,orbit:-190}),wave(.03,.44,'root','sickle45',1.0,7.2,{pos:[0,1.0,0],copies:3,stagger:.03,rot:[0,62,0],orbit:-240,hot:'alt',seed:.55}),wave(.07,.38,'root','sickle45',.9,5.4,{pos:[0,1.55,0],copies:2,stagger:.03,rot:[0,20,0],orbit:-280,alpha:[[0,0],[.05,.7],[.55,.6],[1,0]],seed:.81}),spikes(.01,'root',8,2.3,1.5,46),
   star('hip',2.4,.22),glow('hip',3.6,.30),sparks(0,'root',64,[8,20],{pos:[0,.7,0],dome:1,r:[.3,1.0]}),dust(0,'root',24,[.6,2.0],[5,12],[.7,2.1]),stones(0,'root',14,[2.4,6.4],[3.4,7.2],.12),shards(0,'root',10,[4,9],[2.4,6],.085),{type:'emit',at:0,on:'root',sprite:'BIT',n:26,shape:'ring',r:[.5,1.6],h:[.3,1.3],up:.35,speed:[5,12],drag:2.0,g:-2.2,life:[.8,1.5],size:[.11,.08],roll:[-7,7],em:1.35,color:'hot',color2:'main',add:.25},
   lamp(0,.50,'root',.70,9.5,[0,1.2,0]),bend(0,.40,'root',.8,6.5,.9,[0,.8,0]),{type:'shake',at:0,power:.62}],
  // ดิ่งฟ้า: off the ground and over, along the clock of the move
  leap:[dust(.170,'root',12,[.3,1.1],[2.4,6.4],[.45,1.25],{up:.45}),stones(.175,'root',9,[1.0,2.8],[4.2,8.0],.10),sparks(.170,'root',30,[5,13],{pos:[0,.3,0],up:1,dome:1}),{type:'emit',at:.175,on:'root',sprite:'needle',n:20,shape:'column',r:[.2,1.1],h:[.1,.8],speed:[7,15],drag:2.8,life:[.25,.5],size:[.05,.01],stretch:.06,em:2.2,color:'hot',color2:'main'},ribbon(.170,.50,'bowA',{life:.17,width:.046,em:1.15,alpha:.8}),ribbon(.170,.50,'bowB',{life:.17,width:.046,em:1.15,alpha:.8}),
   {type:'light',at:.17,to:.6,on:'root',pos:[0,1.2,0],power:[[0,.42],[1,0]],radius:6,color:'main'},{type:'shake',at:.175,power:.34},bend(.175,.32,'root',.6,3.4,.7,[0,.6,0]),dust(1.395,'root',11,[.2,.9],[2.0,5.2],[.45,1.3]),stones(1.40,'root',4,[1.2,3],[2.2,4.4],.07),{type:'shake',at:1.40,power:.18}],
  dive:[star('bow',1.35,.16),glow('bow',1.7,.20),{type:'emit',at:0,on:'bow',sprite:'needle',n:26,shape:'cone',spread:34,r:[.2,1.0],speed:[12,26],drag:2.8,life:[.16,.34],size:[.050,.010],stretch:.050,em:2.3,color:'hot',color2:'main'},{type:'light',at:.10,dur:.26,on:'site',pos:[0,1.0,0],power:[[0,.10],[.2,.34],[1,0]],radius:7,color:'main'},dust(.11,'site',8,[.3,3.6],[1.4,3.6],[.5,1.5],{alpha:.24}),{type:'shake',at:.11,power:.16}],
  // the great arrow strikes
  crash:[star('mid',4.6,.26,{em:3.2}),glow('mid',7.0,.36),{type:'mesh',mode:'column',mesh:'tube',at:0,dur:.55,on:'site',size:{xyz:[[[0,1.5],[.2,.95,'o'],[1,.10]],[[0,5],[.25,11,'o'],[1,12]],[[0,1.5],[.2,.95,'o'],[1,.10]]]},alpha:[[0,1],[.5,.8],[1,0]],e:[.02,.75,.55,.7],tile:[2,3],scroll:3.0,em:2.6,color:'main',hot:'hot'},{type:'mesh',mode:'column',mesh:'tube',at:0,dur:.36,on:'site',size:{xyz:[[[0,.6],[1,.05]],[[0,7],[.3,15,'o'],[1,15]],[[0,.6],[1,.05]]]},alpha:[[0,1],[1,0]],e:[.02,.8,0,1],em:3.4,color:'hot',hot:'white'},
   {type:'mesh',mode:'crack',mesh:'decal',flat:1,at:0,dur:2.3,on:'site',size:[[0,2.6],[.06,4.4,'o'],[1,4.5]],cell:'crack',sweep:[[0,.10],[.08,1.1,'o']],dissolve:[[0,0],[.25,.05],[1,1]],alpha:[[0,1],[.7,.9],[1,0]],e:[4,.6,.9,.5],em:2.2,color:'main',hot:'hot'},
   spikes(0,'site',7,2.1,2.7,34),spikes(.03,'site',9,3.5,1.7,48,{orbit:0,seed:.4}),wave(0,.46,'site','sickle45',1.6,8.6,{pos:[0,.45,0],copies:3,stagger:.03,rot:[0,20,0],orbit:150}),wave(.06,.42,'site','sickle45',1.2,6.2,{pos:[0,1.1,0],copies:2,stagger:.05,rot:[0,75,0],orbit:-170,hot:'alt',seed:.42}),
   sparks(0,'site',90,[9,24],{pos:[0,.4,0],dome:1,r:[.2,.9],size:[.066,.010]}),{type:'emit',at:0,on:'site',sprite:'needle',n:34,shape:'column',r:[.2,1.6],h:[.1,1.2],speed:[9,22],drag:2.2,life:[.35,.75],size:[.062,.010],stretch:.065,em:2.4,color:'hot',color2:'main'},dust(0,'site',30,[.6,2.4],[6,14],[.7,2.1]),dust(.03,'site',12,[.2,1.4],[1.6,4.6],[.8,2.0],{up:1.6,alpha:.24,life:[.8,1.5]}),stones(0,'site',20,[2.6,7.4],[4.6,10],.14),shards(0,'site',16,[4,10],[4,10],.10),
   {type:'emit',at:.04,on:'site',sprite:'BIT',n:34,shape:'sphere',dome:1,r:[.4,1.6],speed:[4,11],push:[0,2.4,0],drag:1.9,g:-2.6,life:[1.0,1.9],size:[.12,.09],roll:[-6,6],em:1.4,color:'hot',color2:'main',add:.25},{type:'emit',at:.08,to:1.1,on:'site',sprite:'glow',rate:46,shape:'ring',r:[.3,4.6],h:[0,.6],speed:[0,.4],push:[0,1.6,0],wander:.9,life:[.7,1.4],size:[.055,.010],em:2.1,color:'ember',color2:'main'},
   lamp(0,.75,'site',1.0,13,[0,1.8,0]),bend(0,.50,'site',1.2,10,1,[0,.9,0]),{type:'flash',at:0,power:.13,dur:.09,color:'hot'},{type:'shake',at:0,power:1.05}],
  // ฝนศร: up it goes
  sky:[star('bow',2.6,.24,{em:3.2}),glow('bow',3.4,.32),{type:'mesh',mode:'beam',at:0,dur:.50,beam:['bow','top'],size:[[0,.60],[.25,.44,'o'],[1,.02]],sweep:[[0,.2],[.22,1.05,'l'],[1,1.05]],alpha:[[0,1],[.5,1],[1,0]],e:[.16,.9,0,.6],tile:[2.2,1.2],scroll:2.2,noise:1,em:2.5,color:'main',hot:'hot'},{type:'emit',at:0,on:'bow',sprite:'needle',n:46,shape:'cone',spread:26,r:[.3,1.6],speed:[14,34],drag:2.2,life:[.25,.55],size:[.060,.010],stretch:.055,em:2.4,color:'hot',color2:'main'},
   dust(0,'root',16,[.3,1.0],[3.4,8.5],[.40,1.25]),stones(0,'root',7,[1.4,3.6],[2.6,5.4],.08),{type:'emit',at:0,on:'root',sprite:'BIT',n:18,shape:'ring',r:[.3,1.2],h:[.2,1.4],up:.8,speed:[3,7],drag:2.0,g:-2.0,life:[.8,1.5],size:[.11,.08],roll:[-7,7],em:1.35,color:'hot',color2:'main',add:.25},lamp(0,.45,'root',.62,8,[0,1.8,.6]),bend(0,.34,'bow',.6,4.4,.9),{type:'shake',at:0,power:.46}],
  // and down it comes, all over the place, for a while
  rain:[{type:'dim',at:0,dur:2.62,power:[[0,0],[.10,.46],[.80,.46],[1,0]],on:'root'},
   {type:'emit',at:.05,on:'cloud',follow:1,sprite:'smoke',n:20,shape:'ring',r:[.2,6.0],h:[-.6,.6],up:0,speed:[.2,.8],life:[1.5,2.1],size:[2.4,4.6],roll:[-.3,.3],em:1.5,alpha:.34,add:.35,color:'main',color2:'deep'},{type:'emit',at:.20,to:1.75,on:'cloud',follow:1,sprite:'glow',rate:26,shape:'ring',r:[0,6.4],h:[-.3,.3],up:0,speed:[0,.3],life:[.18,.34],size:[.9,1.6],em:1.9,alpha:.8,color:'hot',color2:'main'},{type:'mesh',mode:'flare',at:.20,dur:.40,on:'cloud',follow:1,cell:'star',size:[[0,1.2],[.3,6.4,'o'],[1,2.4]],alpha:[[0,1],[.4,.8],[1,0]],em:3.0,color:'main',hot:'hot',turn:8},
   {type:'emit',at:.28,to:1.86,on:'cloud',follow:1,sprite:'needle',rate:170,shape:'column',r:[0,8.6],h:[-.8,.4],speed:0,push:[0,-33,8.6],life:[.27,.29],size:[.050,.055],stretch:.085,em:2.2,alpha:.95,fade:.9,color:'hot',color2:'main'},
   {type:'emit',at:.56,to:2.0,on:'site',follow:1,sprite:'needle',rate:150,shape:'column',r:[0,8.6],h:[.05,.12],speed:[2.0,5.4],push:[0,0,1.2],g:-13,life:[.18,.38],size:[.040,.008],stretch:.045,em:2.2,color:'hot',color2:'main'},{type:'emit',at:.56,to:2.0,on:'site',follow:1,sprite:'smoke',rate:38,shape:'ring',r:[.3,8.2],h:[.05,.2],up:.6,speed:[.6,1.8],drag:1.6,life:[.5,1.0],size:[.5,1.7],roll:[-.8,.8],em:1,alpha:.24,add:0,color:'smoke'},{type:'emit',at:.56,to:2.0,on:'site',follow:1,sprite:'glow',rate:46,shape:'ring',r:[0,8.4],h:[.08,.16],up:0,speed:0,life:[.10,.20],size:[.34,.10],em:2.2,color:'hot',color2:'main'},
   ...[[-3.4,2.2],[3.2,-1.4],[.2,4.4]].map(([x,z],i)=>({type:'light',at:.50,to:2.05,on:'site',follow:1,pos:[x,1.0,z],power:[[0,0],[.08,.30],[.2+.03*i,.16],[.36,.34],[.5+.04*i,.18],[.68,.32],[.86,.24],[1,0]],radius:7.5,color:'main'})),...[.62,.85,1.08,1.31,1.54,1.77].map(at=>({type:'shake',at,power:.15}))],
  // one arrow in the ground, or in a slime
  prick:[star('bow',.80,.15,{em:2.4}),{type:'emit',at:0,dur:.02,on:'root',sprite:'needle',n:8,shape:'sphere',dome:1,r:[.02,.12],speed:[2.4,7],drag:2.6,g:-10,life:[.18,.40],size:[.042,.008],stretch:.045,em:2.2,color:'hot',color2:'main'},dust(0,'root',2,[.05,.2],[.6,1.8],[.25,.85],{dur:.02,alpha:.26,life:[.4,.8]})],
  hit:[star('bow',1.30,.17,{em:2.6}),glow('bow',1.3,.20),{type:'emit',at:0,dur:.02,on:'bow',sprite:'needle',n:16,shape:'sphere',r:[.05,.25],speed:[4,12],drag:2.6,g:-8,life:[.18,.42],size:[.050,.008],stretch:.050,em:2.3,color:'hot',color2:'main'}]}
 return S})()
/* a sickle that lies flat, open to the front, its edge one metre from the middle: the shape of a blade of wind */
function sickle(half,thick,n=44){const P=[],N=[],U=[],X=[],E=9/11;for(let i=0;i<=n;i++){const s=i/n,a=(s*2-1)*half,w=thick*Math.pow(max(0,sin(PI*s)),.75)+.012;for(let j=0;j<=5;j++){const v=j/5,r=1-w*(1-v/E);P.push(sin(a)*r,0,cos(a)*r);N.push(0,1,0);U.push(s,v)}}for(let i=0;i<n;i++)for(let j=0;j<5;j++){const o=i*6+j;X.push(o,o+1,o+6,o+1,o+7,o+6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(X);return g}
// they are taught to the engine once, for the bow she has: whoever comes later finds them there. tag: hers is 'bow.'; what other players do has a name of its own for every kind of bow,
// and is quieter: smaller flashes, nothing that shakes, dims or bends the picture
const smaller=(c,k)=>Array.isArray(c)?c.map(([t,v,...e])=>[t,v*k,...e]):c*k
function quiet(L){return L.filter(q=>!/^(shake|flash|dim|bend)$/.test(q.type)).map(q=>q.mode==='flare'?{...q,size:smaller(q.size,q.cell==='star'?.62:.70),alpha:smaller(q.alpha||1,.85)}:q)}
function teach(fx,kind,tag='bow.',L=SHOWS,loud=tag==='bow.'){const D=PI/180;for(const [k,h,t] of [['sickle45',40*D,.25],['sickle60',60*D,.31],['sickle75',76*D,.29]])if(!fx.geo[k])fx.geo[k]=sickle(h,t);const pal={...EARTH,...LAMP[kind]},bit=BITS[kind];for(const k in L)fx.register({format:'nrvfx/2',id:tag+k,name:k,class:'archer',phases:{prep:.01,charge:0,release:0,impact:0,fade:.01},palette:pal,tracks:JSON.parse(JSON.stringify(loud?L[k]:quiet(L[k])).replaceAll('"BIT"','"'+bit+'"'))})}
/* ---- the four skills of the archer. Every one of them falls on a whole stretch of ground, and none of them draws a sign or a ring on it: what is seen is arrows,
   a great many of them, the wind they bring, dust, and light where they strike.
   How long the player waits for each, and how hard the whole of it hits, are the sword's own numbers; far: how near a monster has to be for her to turn to it ---- */
const SKILL=(()=>{const A=(name,s,cd,link,free)=>({name,cd,segs:[['Sword_Regular_Combo',0,SHOTS[s].dur]],rate:1,own:1,bow:1,far:10,step:0,sw:[],free,hits:[{t:link,type:'circle',r:0,dmg:0,pass:()=>false}]})
 return {rush:A('พัดศร','k1',5,.74,.82),sweep:A('เวียนทุ่ง','k2',7,.88,.96),lift:A('ดิ่งฟ้า','k3',9,1.26,1.42),burst:A('ฝนศร','k4',11,.90,.96)}})()
// how far each of them reaches, metres from its middle
const WIDE={rush:9.8,sweep:8.4,lift:6.6,burst:8.6}
/* ---- many arrows, one call: each is told by where its point is and which way it looks ---- */
const FLOCK_V='attribute vec4 paint,at,go;attribute vec2 sz;varying vec3 wN,wW;varying vec4 wC;varying float gl;void main(){wC=paint;gl=go.w;vec3 d=go.xyz,u=normalize(abs(d.y)>.95?cross(d,vec3(1.,0.,0.)):cross(d,vec3(0.,1.,0.))),b=cross(u,d);wW=at.xyz+u*position.x*sz.y+d*(position.y-.70)*sz.x+b*position.z*sz.y;wN=u*normal.x+d*normal.y+b*normal.z;gl_Position=projectionMatrix*viewMatrix*vec4(wW,1.);}'
const FLOCK_F=WEAR_F.replace('varying vec4 wC;','varying vec4 wC;varying float gl;uniform vec3 hue;').replace('gl_FragColor=vec4(o,al);','gl_FragColor=vec4(mix(o,mix(hue,vec3(1.),.30+.45*gl)*1.05,gl),al);')
class Flock{constructor(scene,mat,hue,n=170){this.n=n;this.L=[];const s=arrow_(),g=this.geo=new T.InstancedBufferGeometry();for(const k of ['position','normal','paint'])g.setAttribute(k,s.attributes[k]);g.setIndex(s.index)
  const at=(k,z)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*z),z);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a};this.a=at('at',4);this.g=at('go',4);this.s=at('sz',2)
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...mat.uniforms,hue:{value:new V(...hue)}},vertexShader:FLOCK_V,fragmentShader:FLOCK_F,side:T.DoubleSide}));this.mesh.frustumCulled=false;this.mesh.visible=false;this.mesh.name='arrows';scene.add(this.mesh)}
 // from p to a place, or to whoever stands there. v: metres a second, end: what happens where it strikes, stay: how long it stands in the ground
 add(o){if(this.L.length>=this.n)this.L.shift();o={size:1.15,fat:1.7,stay:.75,glow:.75,u:0,...o};o.d=o.to.clone().sub(o.p).normalize();this.L.push(o);return o}
 frame(dt,X,hue){for(const o of this.L){if(o.stuck===undefined){const m=o.mark;if(m&&!(m.respawn>0)&&m.g.visible)o.to.set(m.x,o.heart(m),m.z);const go=b0.copy(o.to).sub(o.p),left=go.length(),s=o.v*dt
     if(!o.line){o.line=X.add(1,o.p,o.d,.2,o.big?.42:.19,0,hue,o.big?1.15:o.k||.95);o.dart=X.add(13,o.p,o.d,.4,o.size*(o.big?.30:.25),0,hue,1);o.from=o.p.clone()}
     if(left<=s||left<.02){o.p.copy(o.to);if(!o.mark||left>.02)o.d.copy(go.lengthSq()>1e-6?go.normalize():o.d);o.stuck=0;const l=o.line;l.p.copy(o.p);l.d.copy(o.d);l.life=o.big?.22:.15;l.t=0;l.u=0;const a=o.dart;a.p.copy(o.p);a.d.copy(o.d);a.life=.09;a.t=0;a.u=0;o.line=o.dart=null;if(o.end)o.end(o);if(o.mark&&!o.keep)o.gone=true}
     else{o.d.copy(go.divideScalar(left));o.p.addScaledVector(o.d,s);const l=o.line;l.p.copy(o.p);l.d.copy(o.d);l.w=min(o.tail||(o.big?7:3.4),o.p.distanceTo(o.from)+.25);const a=o.dart;a.p.copy(o.p).addScaledVector(o.d,.06);a.d.copy(o.d);a.w=min(o.size*1.45,o.p.distanceTo(o.from)+.45)}}
   else if((o.stuck+=dt)>o.stay+.28)o.gone=true}
  this.L=this.L.filter(o=>!o.gone);let n=0;for(const o of this.L){const s=o.stuck,k=s===undefined?1:1-clamp((s-o.stay)/.28),q=s===undefined?0:.13*o.size,g=s===undefined?o.glow:o.glow*exp(-s*5)+(1-k)*.9,j=s===undefined||s>.3?0:.05*sin(s*70)*(1-s/.3)
   this.a.setXYZW(n,o.p.x+o.d.x*q,o.p.y+o.d.y*q,o.p.z+o.d.z*q,0);this.g.setXYZW(n,o.d.x+j,o.d.y,o.d.z-j*.6,g);this.s.setXY(n,o.size*(.35+.65*k),o.fat*k);n++}
  this.mesh.visible=n>0;this.geo.instanceCount=n;if(n)for(const a of [this.a,this.g,this.s]){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}}
 free(){this.L=[];this.mesh.parent&&this.mesh.parent.remove(this.mesh);this.geo.dispose();this.mesh.material.dispose()}}
/* ---- what is heard ---- */
const HEAR={
 fan(n){const s=tools_();if(!s)return;const t=s.now();for(let i=0;i<3;i++){const k=.92+.10*i+random()*.06;s.tone(t+i*.016,.09,{type:'triangle',f0:340*k,f1:170*k,gain:.32,attack:.001});s.noise(t+i*.014,.04,{type:'highpass',f0:4600,f1:2100,q:.8,gain:.34,attack:.001})}s.noise(t+.01,.34,{type:'bandpass',f0:5200,f1:760,q:.8,gain:.92,attack:.010});s.noise(t+.03,.30,{type:'highpass',f0:3200,f1:7600,q:.6,gain:.16,attack:.06});if(n)s.tone(t,.20,{f0:170,f1:58,gain:.34,attack:.002})},
 leap(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.24,{type:'bandpass',f0:480,f1:2600,q:.9,gain:.60,attack:.05});s.tone(t,.13,{f0:120,f1:210,gain:.16,attack:.02})},
 land(){const s=tools_();if(!s)return;const t=s.now();s.tone(t,.14,{f0:120,f1:46,gain:.55,attack:.002});s.noise(t,.22,{type:'lowpass',f0:1500,f1:220,q:.6,gain:.44,attack:.003})},
 whirl(i){const s=tools_();if(!s)return;const t=s.now(),k=.9+.05*i;s.noise(t,.15,{type:'bandpass',f0:2600*k,f1:900*k,q:1.0,gain:.90,attack:.012});s.tone(t,.07,{type:'triangle',f0:400*k,f1:220*k,gain:.36,attack:.001});s.noise(t,.22,{type:'bandpass',f0:560,f1:1500*k,q:.8,gain:.50,attack:.08})},
 dive(i){const s=tools_();if(!s)return;const t=s.now(),k=.94+.05*i;s.tone(t,.08,{type:'triangle',f0:420*k,f1:200*k,gain:.26,attack:.001});s.noise(t,.17,{type:'bandpass',f0:5600*k,f1:1100,q:.9,gain:.52,attack:.006});s.tone(t+.13,.16,{f0:150,f1:52,gain:.30,attack:.002});s.noise(t+.13,.16,{type:'lowpass',f0:2400,f1:260,q:.6,gain:.34,attack:.002})},
 up(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.75,{type:'bandpass',f0:1300,f1:6400,q:1.2,gain:.44,attack:.03});s.tone(t,.70,{type:'sine',f0:700,f1:2300,gain:.055,attack:.03});for(const [f,d] of [[1568,.30],[2093,.36],[2637,.42]])s.tone(t+d,.9,{type:'triangle',f0:f,f1:f*.995,gain:.040,attack:.006})},
 rain(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.42,{type:'bandpass',f0:3400,f1:1500,q:.7,gain:.34,attack:.10});for(let i=0;i<5;i++){const d=random()*.24;s.noise(t+d,.045,{type:'bandpass',f0:1500+random()*2300,f1:700,q:1.6,gain:.24+.16*random(),attack:.001})}s.tone(t+.04,.12,{f0:130,f1:50,gain:.18,attack:.002})},
 crash(k=1){const s=tools_();if(!s)return;const t=s.now();s.tone(t,.95,{f0:138,f1:27,gain:1.0*k,attack:.002});s.tone(t,.26,{type:'triangle',f0:280,f1:56,gain:.36*k,attack:.002});s.noise(t,.05,{type:'highpass',f0:8600,f1:4200,q:.7,gain:.44*k,attack:.001});s.noise(t,.60,{type:'lowpass',f0:5600,f1:150,q:.5,gain:.80*k,attack:.002});s.noise(t+.08,1.1,{type:'lowpass',f0:640,f1:80,q:.7,gain:.34*k,attack:.06});for(const [f,g] of [[1568,.050],[2349,.036],[3136,.022]])s.tone(t+.02,.9,{type:'triangle',f0:f,f1:f*.994,gain:g*k,attack:.003});for(let i=0;i<8;i++)s.noise(t+.10+random()*.5,.04,{type:'bandpass',f0:800+random()*2600,f1:500,q:1.6,gain:.09+.10*random(),attack:.001})}}
// the game's engine draws while one of its own effects lasts. Our cards of light live in its layer too: as long as one of them is there it has to draw as well
const LIT=new Set();let shining=null
function shine_(){const F=got.power;if(!F||!F.draw||shining===F)return;shining=F;const f=F.draw;F.draw=function(old){if(f.call(this,old))return true;if(!this.ready)return false;for(const q of LIT)if(q()){this.fx.post.keepDepth=!!old;this.fx.render(got.scene,got.cam);return true}return false}}
// whoever changes in the middle of a skill starts afresh: the move that runs is over with the next picture
function quit_(){const S=got.S;if(!S||!S.act)return;if(S.act.edge&&got.edge&&got.edge.done)got.edge.done();S.act={segs:[['Sword_Regular_Combo',0,.001]],rate:1,still:1,hits:[],sw:[]};S.segs=S.act.segs.slice();S.si=0;S.st0=0;S.t=max(S.t,.01);S.queued=false}
const SOME={alive:false,stop(){}}
const FELL=w=>{if(w)w.on=w.m.visible=false} // the mark on the ground of a blow that will not come
Object.defineProperties(Range.prototype,Object.getOwnPropertyDescriptors({
 skills(drop){Object.assign(this,{flock:new Flock(got.scene,this.bow.mat,this.hue),due:[],past:0,gale:null,storm:null,view:0,tips:null,site:null});this.takes(SKILL,drop,()=>this.glow&&this.glow.L.length);drop.push(()=>{for(const c of this.casts||[])c.alive&&c.stop();this.flock.free();if(this.glow)this.glow.free()})},
 // the four buttons are hers now; L: her four skills, lit: is any of her light there?
 takes(L,drop,lit){const me=this,acts=got.acts,E=got.edge,F=got.power,S=got.S,own=this.own;if(S.act&&S.act.edge)quit_()
  for(const c in L){own[c]=acts[c];acts[c]={...L[c],cd:own[c].cd||L[c].cd}}
  // the light of the sword's four skills stays away
  if(F&&F.has){const has=F.has;F.has=function(n){return !SKILL[n]&&has.call(this,n)};drop.push(()=>{F.has=has})}
  // the grass bends for her too; and when the hero hunts by himself he does not forget the fourth one, which with the sword waits for cuts in the air
  if(E&&E.frame){const f=E.frame;E.frame=function(...a){const r=f.apply(this,a);try{me.wind()}catch(e){oops(e)}return r};drop.push(()=>{E.frame=f})}
  if(E&&E.next){const f=E.next;E.next=function(dt,ok,free,first,IN){if(ok&&IN&&IN.atk&&S.cd.burst<=0&&got.auto&&got.auto()&&S.tgt!==null){IN.atk=false;IN.burst=true}return f.call(this,dt,ok,free,first,IN)};drop.push(()=>{E.next=f})}
  // where the engine does not draw for the sword it draws for her, as long as her light is there
  shine_();LIT.add(lit);drop.push(()=>LIT.delete(lit));this.hers=this.actor()},
 // the engine, once it is there: it learns her shows, and gets cards of light of its own for the arrows
 get fx(){const F=got.power,fx=F&&F.ready&&F.fx||null;if(fx&&!this.glow&&!this.dull){try{teach(fx,this.kind,this.tag);this.glow=new Lux(fx.scene,200,fx);this.glow.mesh.matrixAutoUpdate=false;this.glow.mesh.renderOrder=13;this.casts=[];this.glow.add(1,new V(0,-60,0),UPW,.1,.1,.3,this.hue,.01);this.flock.add({p:new V(0,-60,0),to:new V(0,-61,0),v:9,stay:0})}catch(e){this.dull=true;oops(e)}}return this.dull?null:fx},
 get cards(){return this.fx?this.glow:this.lux},
 show(id,actor,o={}){const fx=this.fx;if(!fx)return null;
  // for somebody else: less of it and not so bright, least of all right before the player's eyes; no jolt of the picture, and not every single arrow
  const e=this.echo;let far=0;if(e){if((id==='prick'||id==='hit')&&(fx.casts.length>22||id==='prick'&&random()<.45))return SOME;const A=actor||this.hers;(id==='crash'&&A.socket('site',m0)||A.socket('root',m0))&&(far=clamp((hypot(got.cam.position.x-m0.elements[12],got.cam.position.z-m0.elements[14])-3)/11))}
  const c=fx.play((this.tag||'bow.')+id,actor||this.hers,{local:!e,target:new V(),...(e?{amount:.6,bright:.60+.30*far}:{}),...o});if(c){this.casts=this.casts.filter(q=>q.alive);this.casts.push(c)}return c},
 // the places a show may ask for. Hers: feet, hips, bow and its two ends, the way the arrow looks; and the spot where it all comes down
 actor(){const me=this,W3=new V(),D=new V(),U=new V(),R=new V();return {socket(n,m){const S=me.S,P=me.P,w=me.bow,g=me.g,x=P.x+S.offX,z=P.z+S.offZ,s=me.site;
   if(n==='bow'||n==='arrow'||n==='bowA'||n==='bowB'||n==='top'){g.localToWorld(W3.copy(w.gripAt).addScaledVector(w.D,n==='bow'||n==='arrow'?.16:0));D.copy(w.D).transformDirection(g.matrixWorld);U.copy(w.top).transformDirection(g.matrixWorld);if(n==='bowA'||n==='bowB')W3.addScaledVector(U,n==='bowA'?.60:-.60);if(n==='top')W3.addScaledVector(D,15);R.crossVectors(U,D).normalize();m.makeBasis(R,U,D).setPosition(W3);return true}
   if(s&&(n==='site'||n==='mid'||n==='cloud')){m.makeRotationY(S.act?S.yaw0:P.yaw).setPosition(s.x-(n==='cloud'?s.lx||0:0),me.ground(s.x,s.z)+(n==='mid'?.7:n==='cloud'?9.2:0),s.z-(n==='cloud'?s.lz||0:0));return true}
   if(n==='chest'){m.copy(got.bones[12].matrixWorld);return true}
   if(n==='root'||n==='hip'){m.makeRotationY(S.act?S.yaw0:P.yaw).setPosition(x,n==='hip'?g.position.y+.95:me.ground(x,z),z);return true}return false}}},
 // a spot in the world with a way: where an arrow has struck
 spot(p,d){const g=this.ground(p.x,p.z),yaw=atan2(d.x,d.z),q=new Q().setFromUnitVectors(new V(0,0,1),d),at=p.clone();return {socket(n,m){if(n==='bow')m.makeRotationFromQuaternion(q).setPosition(at);else m.makeRotationY(yaw).setPosition(at.x,g,at.z);return true}}},
 hear(k,...a){(HEAR[k]||PLUCK[k])(...a)},
 wind(){const g=this.gale;if(g&&got.field&&got.field.blast)got.field.blast(g.x,g.z,g.r,g.k)},
 blow(x,z,k=1,r0=.4){this.gale={x,z,r:r0,k,k0:k,t:0,r0}},
 /* ---- helpers ---- */
 ground:(x,z)=>got.H(x,z),
 from(k=.10){const w=this.bow;return this.g.localToWorld(w.gripAt.clone().addScaledVector(w.D,k))},
 foes(x,z,r){const L=[];for(const t of this.S.targets){if(t.respawn>0||!t.g.visible||t.hp<=0||abs(this.P.y-t.y)>2.35)continue;const d=hypot(t.x-x,t.z-z)-(t.big||0);if(d<r)L.push({t,d,a:atan2(t.x-x,t.z-z)})}return L.sort((a,b)=>a.d-b.d)},
 tone(c){const a=this.bow.mat.uniforms.tB.value;return [c[0]*min(1,a.x),c[1]*min(1,a.y),c[2]*min(1,a.z)]},
 // one blow on many: h as the game wants it, c where it comes from (they are thrown away from there). Whoever is hit stops what he was doing, as with the sword's skills.
 // The arrows of one volley arrive one after the other, and yet it is one blow: the meter of the game's own changes of form grows once by it, as with the sword
 deal(h,c,id,who,{stop=0,shake=0,slow=0,loft=0}={}){const S=this.S,k=[S.zx,S.zz,S.hitStop,S.shake,S.slow],L=[],paid=this.paid||(this.paid=new Set());S.zx=c.x;S.zz=c.z;got.hit({type:'circle',at:1,r:0,t:0,skill:1,...h,demon:paid.has(id),pass:q=>{const ok=who(q);if(ok&&q.hp>0)L.push(q);return ok}},id);[S.zx,S.zz]=k;if(!L.length)return 0;if(paid.size>60)paid.clear();paid.add(id)
  S.hitStop=max(k[2],stop);S.shake=max(k[3],shake);S.slow=max(k[4],slow);for(const q of L)got.edge.lift(q,loft?{loft}:{},FELL);return L.length},
 later(h,c,id,t,o){this.due.push({h,c,id,t,o})},
 // she begins one of them: where it will fall
 ready(c){const S=this.S,P=this.P,R=WIDE[c],t=S.tgt,d=t?min(9.5,hypot(t.x-P.x,t.z-P.z)):c==='burst'?6.8:5.2;this.past=-1;this.tips=null;const o=this.site={c,R,who:t,x:P.x+sin(S.yaw0)*d,z:P.z+cos(S.yaw0)*d,r:random()*T2}
  // a little towards the middle of all who stand about there
  if(t){let n=2,x=t.x*2,z=t.z*2;for(const f of this.foes(t.x,t.z,R*.8))if(f.t!==t){n++;x+=f.t.x;z+=f.t.z}x=x/n-o.x;z=z/n-o.z;const l=hypot(x,z),k=min(1,R*.42/max(.01,l));o.x+=x*k;o.z+=z*k}},
 // the king rolls and leaps: the place goes after the one it was meant for, so far
 chase(s,most){const t=s.who;if(!t||t.respawn>0||!t.g.visible||t.hp<=0)return;const x=t.x-s.x,z=t.z-s.z,l=hypot(x,z),far=l-s.R*.30;if(far>0){const k=min(most,far)/l;s.x+=x*k;s.z+=z*k}},
 // an arrow for a monster, or for a place on the ground
 send(p,q,o={}){const m=q.t||null,to=m?new V(m.x,this.heart(m),m.z):new V(q.x,this.ground(q.x,q.z)+.02,q.z);return this.flock.add({p:p.clone(),to,mark:m,heart:t=>this.heart(t),v:38,end:a=>this.prick(a),...o})},
 prick(a){if(this.show(a.mark?'hit':'prick',this.spot(a.p,a.d),{size:(a.k_||1)*(a.mark?.9:.95)})){return}const X=this.lux,m=a.mark,hue=this.hue,k=a.k_||1;if(m){X.add(0,a.p,a.d,.70*k,.70*k,.18,hue,1);for(let i=0;i<3;i++){const d=new V(random()-.5,random()*.9,random()-.5).addScaledVector(a.d,-.4).normalize(),v=3+3*random();X.add(3,a.p,d,.30,.026,.16+.10*random(),hue,1,(u,o,dt)=>{o.p.addScaledVector(d,v*dt*(1-u))})}return}
  X.add(0,b1.copy(a.p).setY(a.p.y+.05),a.d,.40*k,.40*k,.16,hue,.95);this.dust(a.p.x,a.p.z,1,.3*k,.34,.62*k,.42);for(let i=0;i<2;i++){const g=random()*T2,d=new V(sin(g)*.55+a.d.x*.4,.75,cos(g)*.55+a.d.z*.4).normalize(),v=2.6+2*random();X.add(3,a.p,d,.24,.020,.18+.08*random(),hue,.9,(u,o,dt)=>{o.p.addScaledVector(d,v*dt*(1-u))})}},
 // puffs of dust that go outwards; v: how fast, s0 to s1: how large
 dust(x,z,n,v,life,s1,k=.6,r0=0){const X=this.lux,c=this.tone([.90,.88,.80]),y=this.ground(x,z);for(let i=0;i<n;i++){const g=(i+random()*.7)/n*T2,dx=sin(g),dz=cos(g),w=v*(.7+.6*random()),s=s1*(.7+.6*random());X.add(11,b1.set(x+dx*r0,y+s*.32,z+dz*r0),UPW,.1,.1,life*(.8+.4*random()),c,k,(u,o,dt)=>{const q=1-(1-u)*(1-u);o.w=s*(.35+.65*q);o.h=o.w*.72;o.p.x+=dx*w*dt*(1-u);o.p.z+=dz*w*dt*(1-u);o.p.y+=dt*.35*s1})}},
 // bits of grass and of light, thrown up
 bits(x,y,z,n,v,s=1){const X=this.lux,green=this.P.x<300;for(let i=0;i<n;i++){const g=random()*T2,w=new V(sin(g)*(1+2*random()),2.2+2.6*random(),cos(g)*(1+2*random())).multiplyScalar(v),leaf=green&&i%2,z0=(leaf?.030:.036)*s*(1+random()*.6);X.add(leaf?5:this.bit,b1.set(x+w.x*.05,y+.1,z+w.z*.05),UPW,z0*.8,z0*1.6,.8+.6*random(),leaf?this.tone([.44,.74,.22]):this.hue,1,(u,o,dt)=>{w.multiplyScalar(exp(-dt*1.9));w.y-=dt*4.2;o.p.addScaledVector(w,dt);o.p.x+=sin(u*8+i)*dt*.2})}},
 // a blade of wind: a stretch of an arc round a place that runs outwards, and turns on its way if it is told to
 blade(c,a0,a1,r0,r1,{y=.9,rise=0,life=.32,w=.13,turn=0,n=12,k=1,hue=this.hue,pow:pw=2.2}={}){const X=this.lux,y0=c.y!==undefined?c.y:this.ground(c.x,c.z)+y,at=(b,r,h,o)=>o.set(c.x+sin(b)*r,h,c.z+cos(b)*r);for(let i=0;i<n;i++){const s=(i+.5)/n,e=Math.pow(sin(PI*s),.55),p=a0+(a1-a0)*i/n,q=a0+(a1-a0)*(i+1)/n,end=this.ground(c.x+sin((p+q)/2+turn)*r1,c.z+cos((p+q)/2+turn)*r1)+y+rise
   X.add(7,c.isVector3?c:b1.set(c.x,y0,c.z),UPW,.1,0,life,hue,k*e,(u,o)=>{const f=1-Math.pow(1-u,pw),r=mix(r0,r1,f),t=turn*f,h=mix(y0,end,f);at(q+t,r,h,o.p);at(p+t,r,h,b2);o.d.copy(o.p).sub(b2);const l=o.d.length();o.d.divideScalar(l||1);o.w=l*1.05;o.h=w*e*(.55+.75*f)})}},
 // the great one strikes: light that stands up, streaks along the ground, earth and dust, and everything bends away
 crash(at,R,k=1){this.blow(at.x,at.z,1.05*k);this.hear('crash',min(1,.55+.4*k));if(this.show('crash',this.over({x:at.x,z:at.z,lx:0,lz:0},this.S.yaw0),{size:R/7.4*Math.sqrt(k)}))return;const X=this.lux,hue=this.hue,x=at.x,z=at.z,y=this.ground(x,z),c=new V(x,y,z);X.add(0,b1.set(x,y+.35,z),UPW,2.6*k,2.6*k,.30,hue,1);X.add(0,b1.set(x,y+.30,z),UPW,1.5*k,1.5*k,.22,[1,1,1],.9).r=.12;const tall=6.5*k;X.add(12,b1.set(x,y+tall,z),UPW,tall,.95*k,.42,hue,.95,(u,o)=>{o.h=.95*k*(1-.75*u)});X.add(12,b1.set(x,y+tall*.7,z),UPW,tall*.7,.40*k,.30,[1,1,1],.7)
  for(let i=0,n=18;i<n;i++){const g=(i+random()*.8)/n*T2,l=(.9+1.5*random())*k,v=R*(2.6+1.7*random()),d=new V(sin(g),.02,cos(g)),far=this.ground(x+d.x*R*.7,z+d.z*R*.7)-y;d.y+=far/(R*.7);d.normalize();const life=.26+.20*random();X.add(3,b1.copy(c).addScaledVector(d,.5).setY(y+.12),d,l,.075*k,life,i%4?hue:[1,1,1],1,(u,o,dt)=>{o.p.addScaledVector(d,v*dt*(1-u)*(1-u*.5));o.w=l*(1-.55*u)})}
  for(let i=0;i<10;i++){const g=random()*T2,d=new V(sin(g)*(.35+.5*random()),1,cos(g)*(.35+.5*random())).normalize(),v=(7+7*random())*k;X.add(3,b1.set(x,y+.2,z),d,.75*k,.045*k,.30+.18*random(),hue,1,(u,o,dt)=>{o.p.addScaledVector(d,v*dt*(1-u))})}
  this.dust(x,z,13,R*1.35,.95,1.55*k,.62,.5);this.dust(x,z,7,R*.45,.80,1.25*k,.55,.2);this.bits(x,y,z,14,1.25*k,1.25)},
 /* ---- an arrow, or a handful, leaves the bow ---- */
 cast(a){const S=this.S,w=this.bow,p=this.from(),D=w.D.clone().transformDirection(this.g.matrixWorld),limb=w.top.clone().transformDirection(this.g.matrixWorld),big=!!(a.big||a.fan!==undefined);if(!this.fx)gust(this.lux,p,D,big,this,limb,true)
  if(a.fan!==undefined)this.fan(a.fan,p);else if(a.whirl!==undefined)this.whirl(a.whirl,p,atan2(D.x,D.z));else if(a.last)this.ring(p);else if(a.dive!==undefined)this.dive(a.dive,p);else if(a.star)this.star(p);else if(a.sky)this.sky(p,D)},
 // พัดศร
 fan(j,p){const S=this.S,yaw=S.yaw0,half=j?1.06:.90,n=j?11:9,R=WIDE.rush,c={x:p.x,z:p.z},id='fan'+this.n++,h={dmg:16,lv:.5,heavy:j?1:0},foes=this.foes(p.x,p.z,R).filter(f=>f.d<1.2||abs(wrap(f.a-yaw))<half+.12),L=[];for(let k=0;k<n;k++)L.push({a:yaw-half+2*half*k/(n-1)+(random()-.5)*.05})
  for(const f of foes){let b=null,bd=.30;for(const s of L)if(!s.t){const d=abs(wrap(s.a-f.a));if(d<bd){bd=d;b=s}}if(b)b.t=f.t;else if(L.length<n+9)L.push({a:f.a,t:f.t});this.later(h,c,id,max(.03,f.d/40),{who:f.t,stop:j?.045:.02,shake:j?.16:.09})}
  for(const s of L){const r=R*(.74+.24*random());this.send(p,s.t?{t:s.t}:{x:p.x+sin(s.a)*r,z:p.z+cos(s.a)*r},{v:40,stay:.55+.35*random()})}
  S.shake=max(S.shake,j?.20:.12);this.blow(p.x+sin(yaw)*1.2,p.z+cos(yaw)*1.2,j?.75:.45);this.hear('fan',j);if(this.show('fan',null,{size:j?1.05:.92}))return
  // the wind goes with them, low and high
  for(const [y,w,k,l,r] of [[.55,.17,.75,.30,R*.92],[1.15,.10,.55,.26,R*.78]])this.blade({x:p.x,z:p.z},yaw-half*1.02,yaw+half*1.02,1.0,r,{y,w,k,life:l,n:16,pow:1.5})
  for(let i=0;i<9;i++){const g=yaw+(random()*2-1)*half,d=new V(sin(g),-.05+.10*random(),cos(g)),v=24+12*random();this.lux.add(3,b1.copy(p).addScaledVector(d,.5+random()),d,1.0+.9*random(),.022,.20+.10*random(),this.hue,.7,(u,o,dt)=>o.p.addScaledVector(d,v*dt*(1-.4*u)))}},
 // เวียนทุ่ง
 whirl(i,p,a0){const S=this.S,P=this.P,g=i/3|0,j=i%3,R=WIDE.sweep,c={x:p.x,z:p.z},s=this.site;if(!j)s.left=this.foes(p.x,p.z,R).map(f=>f.t),s.id='whirl'+this.n++;const L=[0,1,2,3].map(k=>({a:a0+k*PI/2+(random()-.5)*.10}));const take=(b,t)=>{b.t=t;s.left.splice(s.left.indexOf(t),1);const d=hypot(t.x-p.x,t.z-p.z);this.later({dmg:16,lv:.4,heavy:0},c,s.id,max(.03,d/38),{who:t,stop:.012,shake:.08})}
  for(const b of L){let q=null,bd=.62;for(const t of s.left){const d=abs(wrap(atan2(t.x-p.x,t.z-p.z)-b.a));if(d<bd){bd=d;q=t}}if(q)take(b,q)}if(j===2)for(const t of s.left.slice(0,8)){const b={};L.push(b);take(b,t)}
  // each from beside her, on its own side
  const hx=P.x+S.offX,hz=P.z+S.offZ;for(const b of L){const r=R*(.70+.28*random());if(b.t)b.a=atan2(b.t.x-hx,b.t.z-hz);const q=b2.set(hx+sin(b.a)*.85,p.y-.05,hz+cos(b.a)*.85);this.send(q,b.t?{t:b.t}:{x:hx+sin(b.a)*r,z:hz+cos(b.a)*r},{v:38,stay:.40+.4*random()})}
  this.hear('whirl',i);S.shake=max(S.shake,.05);if(this.fx)return;for(const k of [0,1])this.blade({x:P.x+S.offX,z:P.z+S.offZ},a0+k*PI-.75,a0+k*PI+.75,.9,R*(.55+.2*random()),{y:.45+.55*k+.25*random(),w:.15,k:.8,life:.34,turn:-1.05,n:10,pow:1.7})},
 // and the last of it: down on one knee, all round her at once
 ring(p){const S=this.S,R=WIDE.sweep,x=this.P.x+S.offX,z=this.P.z+S.offZ,c={x,z},id='ring'+this.n++,foes=this.foes(x,z,R+.4),n=20,L=[];for(let k=0;k<n;k++)L.push({a:k/n*T2+(random()-.5)*.12});for(const f of foes.slice(0,14)){let b=null,bd=9;for(const s of L)if(!s.t){const d=abs(wrap(s.a-f.a));if(d<bd){bd=d;b=s}}if(b){b.t=f.t;b.a=f.a}}
  for(const f of foes)this.later({dmg:26,lv:.7,heavy:1},c,id,max(.03,f.d/42),{who:f.t,stop:.05,shake:.22,slow:.06,loft:2.4})
  for(const s of L){const r=R*(.80+.20*random()),q=b2.set(x+sin(s.a)*.55,p.y-.15,z+cos(s.a)*.55);this.send(q,s.t?{t:s.t}:{x:x+sin(s.a)*r,z:z+cos(s.a)*r},{v:42,stay:.70+.35*random(),k_:1.25})}
  this.blow(x,z,1.0);S.shake=max(S.shake,.26);this.hear('fan',1);this.hear('land');if(this.show('ring'))return;for(let k=0;k<5;k++){const a=k/5*T2+random()*.5;this.blade({x,z},a,a+1.25+.4*random(),.9,R*(.72+.3*random()),{y:.35+.7*random(),w:.20,k:.85,life:.40,turn:.75,n:12,pow:1.9})}
  this.dust(x,z,14,R*1.15,.80,1.25,.55,.7);this.bits(x,this.ground(x,z),z,10,1.0);this.lux.add(0,b1.set(x,p.y-.2,z),UPW,1.5,1.5,.22,this.hue,.9)},
 // ดิ่งฟ้า
 dive(i,p){const s=this.site,R=s.R;this.chase(s,i?1.2:9);const id='dive'+this.n++,foes=this.foes(s.x,s.z,R),L=foes.slice(0,8).map(f=>({t:f.t}));let far=0;for(let k=0,m=max(5,7-L.length);k<m;k++){const q=(i*7+k*3)%28,r=Math.sqrt((q+.5)/28)*R*.96,a=q*2.39996+s.r;L.push({x:s.x+sin(a)*r,z:s.z+cos(a)*r})}
  for(const o of L){const a=this.send(p,o,{v:44,stay:.45+.5*random(),size:1.25,fat:1.9,k_:1.35});far=max(far,a.to.distanceTo(p)/44)}for(const f of foes)this.later({dmg:14,lv:.325,heavy:0},{x:s.x,z:s.z},id,max(.05,hypot(f.t.x-p.x,p.y-f.t.y,f.t.z-p.z)/44),{who:f.t,stop:.015,shake:.10})
  const on=!!this.show('dive');this.due.push({t:.12,f:()=>{const g=random()*T2,r=R*.35*random();if(!on)this.dust(s.x+sin(g)*r,s.z+cos(g)*r,5,3.6,.55,1.0,.45,.5);this.blow(s.x,s.z,.45,2)}});this.hear('dive',i)},
 star(p){const s=this.site;this.chase(s,4);const to=b2.set(s.x,this.ground(s.x,s.z)+.05,s.z),id='star'+this.n++;this.hear('loose',true);this.S.shake=max(this.S.shake,.16);this.flock.add({p:p.clone(),to:to.clone(),mark:null,v:58,size:2.3,fat:3.4,big:1,glow:.9,tail:8,stay:.95,end:()=>{this.crash(s,s.R,1.05);this.deal({dmg:34,lv:.7,heavy:1},s,id,q=>hypot(q.x-s.x,q.z-s.z)-(q.big||0)<s.R,{stop:.065,shake:.34,slow:.16,loft:4.2});this.S.shake=max(this.S.shake,.34)}})},
 // ฝนศร  one goes up; a moment later the sky answers
 sky(p,D){const X=this.lux,s=this.site;this.chase(s,9);const hue=this.hue,top=new V(p.x+D.x*5,p.y+13,p.z+D.z*5);this.hear('loose',true);this.hear('up');this.S.shake=max(this.S.shake,.18);this.flock.add({p:p.clone(),to:p.clone().addScaledVector(D,17),mark:null,v:46,size:2.1,fat:3.2,big:1,glow:.95,tail:9,stay:0})
  const x=this.P.x+this.S.offX,z=this.P.z+this.S.offZ;this.blow(x,z,.7);if(!this.show('sky')){X.add(12,p.clone().addScaledVector(D,8),D,8,.42,.40,hue,.95,(u,o)=>{o.h=.42*(1-.8*u)});this.dust(x,z,9,4.2,.60,.95,.50,.35);this.bits(x,this.ground(x,z),z,8,.9)}this.storm={t:0,x:s.x,z:s.z,R:s.R,r:s.r,who:s.who,id:'rain'+this.n++,n:0,tick:0,top,lean:new V(sin(this.S.yaw0)*.26,-1,cos(this.S.yaw0)*.26).normalize()};const w=this.storm;w.lx=sin(this.S.yaw0)*2.4;w.lz=cos(this.S.yaw0)*2.4;w.on=this.show('rain',this.over(w,this.S.yaw0))},
 over(s,yaw){const y=this.ground(s.x,s.z);return {socket(n,m){m.makeRotationY(yaw).setPosition(s.x-(n==='cloud'?s.lx:0),y+(n==='mid'?.7:n==='cloud'?9.2:0),s.z-(n==='cloud'?s.lz:0));return true}}},
 rain(dt){const s=this.storm;if(hypot(this.P.x-s.x,this.P.z-s.z)>45){if(s.on)s.on.stop();this.storm=null;return} // she has gone to another place
  this.chase(s,7.5*dt);const X=this.lux,hue=this.hue,N=78,A=.30,B=1.66,FALL=.30,V0=34,t0=s.t;s.t+=dt;const t=s.t
  if(!s.on&&t0<.26&&t>=.26){const c=b1.set(s.x-s.lean.x*9,this.ground(s.x,s.z)+9.4,s.z-s.lean.z*9).clone();X.add(0,c,UPW,3.4,3.4,.42,hue,.9);X.add(0,c,UPW,1.9,1.9,.30,[1,1,1],.8).r=.12;for(let i=0;i<14;i++){const g=(i+random()*.6)/14*T2,d=new V(sin(g),-.10-.12*random(),cos(g)).normalize(),v=17+9*random();X.add(3,c,d,2.2+1.4*random(),.055,.34+.14*random(),hue,.95,(u,o,dt)=>{o.p.addScaledVector(d,v*dt*(1-u))})}}
  const fall=(x,z,o={})=>{const y=this.ground(x,z),l=FALL*V0,p=new V(x-s.lean.x*l,y-s.lean.y*l,z-s.lean.z*l);return this.send(p,o.t?{t:o.t}:{x,z},{v:V0,stay:.60+.5*random(),size:1.38,fat:2.2,k:.90,tail:3.4,k_:1.15,...o.a})}
  // they come down all over the place, evenly, and yet one never knows where the next will be
  while(s.n<N&&t>=A+(B-A)*s.n/N){const q=(s.n*31+7)%N,r=Math.sqrt((q+.5)/N)*s.R*.98,a=q*2.39996+s.r,x=s.x+sin(a)*r,z=s.z+cos(a)*r;if(!this.hides(x,z))fall(x,z);s.n++}
  // six times everybody under it is hit, and for each of them an arrow comes that knows him
  while(s.tick<6&&t>=A+.06+s.tick*.23){const i=s.tick++,id=s.id+'.'+i;for(const f of this.foes(s.x,s.z,s.R).slice(0,9))fall(f.t.x,f.t.z,{t:f.t});this.due.push({t:FALL,f:()=>{this.deal({dmg:12,lv:.10,heavy:0},s,id,q=>hypot(q.x-s.x,q.z-s.z)-(q.big||0)<s.R,{shake:.09});this.hear('rain');this.blow(s.x,s.z,.42,3+i)}})}
  if(!s.last&&t>=B+.20){s.last=1;const y=this.ground(s.x,s.z),l=17,p=new V(s.x-s.lean.x*l*.8,y+l,s.z-s.lean.z*l*.8);this.flock.add({p,to:new V(s.x,y+.05,s.z),mark:null,v:56,size:2.9,fat:4.4,big:1,glow:.95,tail:11,stay:1.1,end:()=>{const c={x:s.x,z:s.z};this.crash(c,s.R,1.30);this.deal({dmg:42,lv:.76,heavy:1},c,s.id+'.end',q=>hypot(q.x-c.x,q.z-c.z)-(q.big||0)<s.R,{stop:.075,shake:.42,slow:.20,loft:4.6});this.S.shake=max(this.S.shake,.40);this.storm=null}})}},
 // nothing comes down between her and the player's eye
 hides(x,z){const P=this.P,S=this.S,c=got.cam&&got.cam.position,hx=P.x+S.offX,hz=P.z+S.offZ;if(!c)return false;const dx=c.x-hx,dz=c.z-hz,u=clamp(((x-hx)*dx+(z-hz)*dz)/(dx*dx+dz*dz||1),0,1.3);return hypot(x-hx-dx*u,z-hz-dz*u)<1.15+.5*u},
 /* ---- every picture ---- */
 wide(dt){const S=this.S,P=this.P,c=S.act&&S.act.bow?S.name:null,t=c?S.t:-1,was=this.past;this.past=t;const at=k=>was<k&&t>=k,x=P.x+S.offX,z=P.z+S.offZ
  if(c&&!this.echo&&t<S.act.free&&got.safe)got.safe(.10)
  if(c&&was<0){const s={rush:'hop',sweep:'whirl',lift:'leap'}[c];this.act=s?this.show(s):null}if(this.act&&(!c||!this.act.alive)){if(!c)this.act.stop();this.act=null}const on=!!this.fx
  if(c==='rush'){if(at(.135))this.hear('leap');if(at(.500))this.hear('land');if(on);else if(at(.135)){this.dust(x,z,8,3.4,.55,.85,.50,.25);this.bits(x,this.ground(x,z),z,6,.7)}else if(at(.500))this.dust(x,z,8,3.0,.60,.90,.55,.3);else if(t>.50&&t<.70&&random()<dt*34)this.dust(x+sin(S.yaw0)*.35,z+cos(S.yaw0)*.35,1,1.2,.50,.75,.45,.15)}
  else if(c==='sweep'){if(at(.42))this.blow(x,z,.5,1);if(!on){if(at(.100))this.dust(x,z,8,2.6,.55,.75,.45,.3);if(t>.12&&t<.80)this.spin(dt);else this.tips=null;if(at(.42))this.dust(x,z,8,4.6,.55,.8,.40,.6)}}
  else if(c==='lift'){if(at(.175)){this.blow(x,z,.6);this.hear('leap')}if(at(1.395))this.hear('land');if(!on){if(at(.175)){this.dust(x,z,11,4.2,.65,1.05,.55,.3);this.bits(x,this.ground(x,z),z,9,.95)}if(t>.18&&t<.50)this.spin(dt);else this.tips=null;if(at(1.395))this.dust(x,z,9,3.2,.60,.95,.55,.3)}}
  else if(c==='burst'){if(at(.12))this.hear('gather');if(t>.16&&t<.66)this.gather(dt)}
  if(!c)this.tips=null
  // what is on its way arrives
  if(this.due.length){const now=[];this.due=this.due.filter(d=>{if((d.t-=dt)>0)return true;now.push(d);return false});const by=new Map();for(const d of now){if(d.f){d.f();continue}const k=by.get(d.id);if(k)k.who.add(d.o.who);else by.set(d.id,{...d,who:new Set([d.o.who])})}for(const d of by.values())this.deal(d.h,d.c,d.id,q=>d.who.has(q),d.o)}
  if(this.storm)this.rain(dt);if(!this.echo){this.flock.frame(dt,this.cards,this.hue);if(this.glow)this.glow.frame(dt)}
  // the grass lies flat for a moment and comes up again
  const g=this.gale;if(g){g.t+=dt;g.r=min(9,g.r0+g.t*24);g.k=g.k0*exp(-g.t*2.6)*(1+.3*sin(g.t*15));if(g.t>1.5){g.k=0;this.gale=null}}
  // the player sees a little more of the place while it happens
  const v=c==='lift'&&t>.15?1:c==='burst'&&t>.30||this.storm?1:c==='sweep'&&t>.1?.7:c==='rush'&&t>.1?.5:0;this.view+=(v-this.view)*(1-exp(-dt*(v>this.view?7:3.2)));if(this.view>.004)S.lens=(S.lens||0)+6*this.view},
 // two ribbons of wind from the ends of the bow while she turns
 spin(){const w=this.bow,g=this.g,L=[1,-1].map(s=>g.localToWorld(w.gripAt.clone().addScaledVector(w.top,s*.60))),old=this.tips,x=g.position.x,z=g.position.z;this.tips=L;if(!old)return;L.forEach((p,i)=>{const q=old[i],r0=hypot(q.x-x,q.z-z),r1=hypot(p.x-x,p.z-z);let a=atan2(q.x-x,q.z-z),d=wrap(atan2(p.x-x,p.z-z)-a),b=q;if(p.distanceTo(q)>3)return;const n=max(1,Math.ceil(abs(d)/.22));for(let k=1;k<=n;k++){const u=k/n,r=mix(r0,r1,u),e=new V(x+sin(a+d*u)*r,mix(q.y,p.y,u),z+cos(a+d*u)*r),f=e.clone().sub(b),l=f.length();if(l>.004)this.lux.add(7,e,f.divideScalar(l),l*1.06,.10,.26,this.hue,.95);b=e}})},
 // light runs together on the arrow that will go up
 gather(dt){if((this.k-=dt)>0)return;this.k=.020;const w=this.bow,p=this.from(.55),d=new V(random()-.5,random()-.5,random()-.5).normalize(),f=.5+.5*random();this.cards.add(3,p.clone().addScaledVector(d,f),d.clone().negate(),.24,.015,.18,this.hue,.85,(u,o)=>{o.p.copy(p).addScaledVector(d,f*(1-u))})}}))
/* ---- the buttons under the thumb: while the archer is played they show a bow; the sword is back with the swordsman ---- */
const PADS=W.WARDROBE_PAD?{archer:W.WARDROBE_PAD}:{},SAY={archer:{hit:'ยิงธนู',rush:'พัดศร กระโดดถอยแล้วยิงเป็นพัด',sweep:'เวียนทุ่ง หมุนยิงรอบตัว',lift:'ดิ่งฟ้า ตีลังกาขึ้นไปยิงลงพื้น',burst:'ฝนศร ธนูตกจากฟ้าทั่วบริเวณ'},healer:{hit:'ยิงแสงจากปลายนิ้ว',rush:'บุปผาพร ดอกไม้แสงบานรอบตัว ฮีลทุกคนที่อยู่ใกล้',sweep:'สายฝนแสง ฝนแสงโปรยทั่วบริเวณ ฮีลต่อเนื่อง',lift:'ปีกคุ้มภัย กางปีกแสง ฮีลและกันภัยให้ทุกคนชั่วครู่',burst:'พฤกษาชีวิต ต้นไม้แสงผลิบาน ฮีลแรงและช่วยเพื่อนที่ล้ม'}};W.WARDROBE_PAD=null
function buttons(drop,who='archer'){const P=W.PAD,L=PADS[who];if(!L||!P||!P.button)return;for(const k in L){const b=P.button(k),i=b&&b.querySelector('.face img');if(!i)continue;const src=i.src,say=b.getAttribute('aria-label');i.src=L[k];b.setAttribute('aria-label',SAY[who][k]);drop.push(()=>{i.src=src;say===null?b.removeAttribute('aria-label'):b.setAttribute('aria-label',say)})}}
/* ---- what grows out of the healer's light: flowers that open all over a place, a pair of wings, a tree. Real shapes, made of petals, feathers and bark, but of light: they are drawn in the layer
   of the game's effects engine, where light may be brighter than white, or simply in the world if that engine rests. Nothing of it is loaded; all is worked out here, once ---- */
const SHINE=`#ifdef GLOW
uniform float range;
#endif
// c: the colour, h: how far it is white, a: how much of it there is, s: how far it hides what is behind it. What is solid keeps its colour, only the white parts glow
vec4 shine(vec3 c,float h,float a,float s){
#ifdef GLOW
 h=clamp(h,0.,1.);c=pow(c,vec3(1.45));return vec4(mix(c*.92,vec3(.78)+c*.36,h)*(1.+.70*h*h*h)*a*range,a*s);
#else
 return vec4(mix(c,vec3(1.),clamp(h,0.,1.)*.86)*a,a*max(s,.86));
#endif
}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float blur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
`
function glowing(fx,uniforms,vertexShader,fragmentShader){return new T.ShaderMaterial({...(fx?{defines:{GLOW:1}}:{}),uniforms:{...uniforms,...(fx?{range:fx.uniforms.range}:{})},vertexShader,fragmentShader:SHINE+fragmentShader,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation})}
const inst_=(g,k,n,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a}
function stage_(o,g,m,scene,name){const q=o.mesh=new T.Mesh(g,m);q.frustumCulled=false;q.visible=false;q.matrixAutoUpdate=false;q.renderOrder=12;q.name=name;scene.add(q);return q}
/* ---- flowers. Every one knows when it opens; the chip does the rest ---- */
const FLOWER_V=`attribute vec4 at,sh;attribute float mx;uniform float time,life;varying vec2 q;varying vec4 k;varying vec3 wN,wW;varying float wd;
void main(){float t=time-at.w,mid=step(9.5,position.z),ring=step(4.5,position.z)*(1.-mid),an=(mod(position.z,5.)+ring*.5)*1.25664+sh.y;if(t<=0.||t>life){gl_Position=vec4(2.,2.,2.,1.);return;}
 float o=1.-pow(1.-clamp(t/.62,0.,1.),3.);o+=.10*sin(min(t*11.,12.6))*exp(-t*3.2);float end=smoothstep(life-.60,life,t),s=sh.x*smoothstep(-.02,.26,t)*mix(1.,.66,ring)*(1.-.45*end);
 float a0=mix(.06,mix(.80,.34,ring),o)*(1.-.80*end),cu=mix(-.20,mix(.78,.70,ring),o)*(1.-end),v=position.y,am=a0+cu*v*.5,a1=a0+cu*v,w=.60*(.22+.78*smoothstep(0.,.45,v));wd=w;
 vec3 d=vec3(sin(an),0.,cos(an)),e=vec3(cos(an),0.,-sin(an)),T_=d*sin(a1)+vec3(0.,cos(a1),0.),n=normalize(cross(e,T_)),P=d*(.05+v*sin(am))+vec3(0.,v*cos(am),0.)+e*position.x*w-n*position.x*position.x*w*.55;n=normalize(n+e*position.x*.85);
 if(mid>.5){P=vec3(position.x*.26*o,.17+.05*o,position.y*.26*o);n=vec3(0.,1.,0.);}
 // it leans a little, and nods in the wind
 float la=sh.z,lw=sh.w+.07*sin(time*1.9+at.x*1.3+at.z);vec3 ax=vec3(cos(la),0.,-sin(la));P=P*cos(lw)+cross(ax,P)*sin(lw)+ax*dot(ax,P)*(1.-cos(lw));n=n*cos(lw)+cross(ax,n)*sin(lw)+ax*dot(ax,n)*(1.-cos(lw));
 wW=at.xyz+P*s+vec3(0.,.42*end*end,0.);wN=n;q=position.xy;k=vec4(mx,exp(-t*4.2),1.-end,ring+mid*2.);k.z*=smoothstep(1.5,3.6,length(cameraPosition-wW));gl_Position=projectionMatrix*viewMatrix*vec4(wW,1.);}`
const FLOWER_F=`uniform vec3 hue,tint;varying vec2 q;varying vec4 k;varying vec3 wN,wW;varying float wd;
void main(){vec3 V=normalize(cameraPosition-wW),n=normalize(wN),c;float a,h,gone=mix(1.,smoothstep(0.,.25,k.z*1.6-hash(floor(wW.xz*46.)+floor(wW.y*46.))),step(k.z,.72));
 if(k.w>1.5){float r=length(q),g=atan(q.y,q.x);a=smoothstep(1.,.86,r);h=.35+.55*smoothstep(.30,.0,abs(r-.62))*(.5+.5*cos(g*11.))+.35*smoothstep(.30,.0,r);c=mix(hue,vec3(1.,.86,.40),.5);}
 else{float v=q.y,x=q.x*wd,ax=abs(x),p=v<.58?mix(.09,.52,smoothstep(0.,.58,v)):.52*sqrt(max(0.,1.-(v-.58)*(v-.58)/.1764)),tip=1.-.12*exp(-x*x*90.),d=min(p-ax,(tip-v)*1.3);a=smoothstep(.0,.035,d);
  float lit=smoothstep(-.35,.75,dot(gl_FrontFacing?n:-n,normalize(vec3(-.35,.85,.30)))),vein=.5+.5*cos(x*46./(.35+v)),rim=smoothstep(.075,.03,d);c=mix(tint,hue,k.x);vec3 dark=c*c*mix(vec3(.86,.70,.86),vec3(1.),k.x);
  c=mix(dark,c,lit*.75+.25);c=mix(c,dark,.30*vein*smoothstep(.12,.45,v)*(1.-rim));h=.04+.70*smoothstep(.40,.0,v)+.24*lit*smoothstep(.2,.9,v)+rim*.42+k.y*.5+.10*k.w;}
 a*=.94*k.z*gone;if(a<.01)discard;gl_FragColor=shine(c,h,a,.96);}`
class Blooms{constructor(scene,fx,hue,tint,n=112){this.n=n;this.t=1e3;this.last=0;const P=[],X=[],g=new T.InstancedBufferGeometry(),A=2,B=4;for(let p=0;p<10;p++){const o=P.length/3;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++)P.push(i/A*2-1,j/B,p);for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=o+j*(A+1)+i;X.push(a,a+1,a+A+1,a+1,a+A+2,a+A+1)}}{const o=P.length/3;P.push(-1,-1,10,1,-1,10,1,1,10,-1,1,10);X.push(o,o+1,o+2,o,o+2,o+3)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(X);this.a=inst_(g,'at',n,4);this.s=inst_(g,'sh',n,4);this.m=inst_(g,'mx',n,1);g.instanceCount=0;this.geo=g;this.u={time:{value:0},life:{value:2.6},hue:{value:new V(...hue)},tint:{value:new V(...tint)}};stage_(this,g,glowing(fx,this.u,FLOWER_V,FLOWER_F),scene,'flowers')}
 // L: [x, y, z, when, size, which of the two colours]
 plant(L,life=2.6){const n=min(this.n,L.length);this.last=0;for(let i=0;i<n;i++){const [x,y,z,b,s,m]=L[i];this.a.setXYZW(i,x,y,z,b);this.s.setXYZW(i,s,random()*7,random()*7,.10+.30*random());this.m.setX(i,m);this.last=max(this.last,b)}for(const a of [this.a,this.s,this.m]){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}this.geo.instanceCount=n;this.u.life.value=life;this.last+=life;this.t=0;this.mesh.visible=n>0;return this}
 get busy(){return this.t<this.last}
 frame(dt){if(!this.mesh.visible)return;this.t+=dt;this.u.time.value=this.t;if(this.t>=this.last)this.mesh.visible=false}
 stop(){this.last=min(this.last,this.t+.01)}
 free(){this.mesh.parent&&this.mesh.parent.remove(this.mesh);this.geo.dispose();this.mesh.material.dispose()}}
/* ---- wings: fifty-six feathers on each side, on three bones ---- */
const PLUME_V=`attribute vec4 at,way,nrm;attribute vec2 sd;varying vec2 q;varying vec3 k;varying vec3 wW;uniform float time;
void main(){float y=position.y,l=way.w,w=nrm.w*pow(max(0.,sin(3.1416*(.045+.93*pow(y,.62)))),.62);vec3 d=way.xyz,n=nrm.xyz,s=normalize(cross(d,n));float b=y*y;vec3 P=at.xyz+d*l*y-n*l*(.13*b+.012*sin(time*5.+sd.x*40.)*b)+s*(position.x*w+(sd.y>1.5?.0:.06)*l*b);wW=P;q=position.xy;k=vec3(sd.x,sd.y,at.w);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`
const PLUME_F=`uniform vec3 hue,tint;varying vec2 q;varying vec3 k;varying vec3 wW;
void main(){float x=abs(q.x),y=q.y,small=step(1.5,k.y);float barb=.5+.5*sin((y*2.2-x*.55)*mix(46.,30.,small)+k.x*9.),cut=smoothstep(.0,.05,abs(fract(y*3.1+k.x*7.-x*.35)-.5)-.028*smoothstep(.45,1.,x)),rib=smoothstep(.075,.02,x)*(1.-y*.6);
 float a=smoothstep(1.,.86,x)*smoothstep(1.,.965,y)*mix(1.,cut,.75)*(.62+.24*(1.-y)+.10*barb);float h=.62*(1.-x*.6)*(1.-.40*y)+rib*.75+.18*small-.10*barb*x;vec3 c=mix(hue,tint,clamp(y*.9-.1+.25*x,0.,1.)*(1.-.4*small));
 float g=k.z,n=blur(wW.xy*9.+k.x*31.);a*=smoothstep(0.,.22,g*1.25-n*.98+.0);h+=smoothstep(.30,.0,abs(g*1.25-n*.98-.10))*step(g,.96)*.6;a*=smoothstep(1.7,3.9,length(cameraPosition-wW));if(a<.01)discard;gl_FragColor=shine(c,h*.88,a,.66);}`
const PLUMES=(()=>{const L=[];for(let i=0;i<11;i++){const f=i/10;L.push({b:2,s:mix(.02,1,f),a:mix(-80,9,Math.pow(f,.92)),l:1.02+.72*sin(PI*(.12+.60*f)),w:.105,z:-.010*i,o:0})}for(let i=0;i<10;i++){const f=i/9;L.push({b:1,s:mix(.04,.98,f),a:mix(-101,-83,f),l:mix(.80,1.10,f),w:.112,z:-.004*i,o:0})}for(let i=0;i<5;i++){const f=i/4;L.push({b:0,s:mix(.25,.98,f),a:mix(-118,-103,f),l:mix(.52,.78,f),w:.110,z:.004*i,o:0})}
 for(const [row,n,l,z] of [[1,16,.56,.030],[2,14,.34,.056]])for(let i=0;i<n;i++){const f=i/(n-1),q=f*3,b=min(2,Math.floor(q));L.push({b,s:clamp(q-b),a:mix(-112,row===1?-8:4,Math.pow(f,1.5)),l:l*(.80+.35*sin(PI*f)),w:.088,z,o:row+1})}return L})()
class Wings{constructor(scene,fx,hue,tint){const n=this.n=PLUMES.length*2,g=this.geo=new T.InstancedBufferGeometry(),P=[],X=[],A=2,B=7;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++)P.push(i/A*2-1,j/B,0);for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i;X.push(a,a+1,a+A+1,a+1,a+A+2,a+A+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(X);this.a=inst_(g,'at',n,4);this.w=inst_(g,'way',n,4);this.r=inst_(g,'nrm',n,4);this.s=inst_(g,'sd',n,2);PLUMES.forEach((p,i)=>{for(const k of [0,1])this.s.setXY(i*2+k,(i*.6180+k*.31)%1,p.o)});g.instanceCount=n;this.u={time:{value:0},hue:{value:new V(...hue)},tint:{value:new V(...tint)}};stage_(this,g,glowing(fx,this.u,PLUME_V,PLUME_F),scene,'wings of light')}
 // root: between her shoulders, yaw: the way she looks, open: 0 folded … 1 spread, there: how much of it is there, beat: a slow stroke
 put(root,yaw,open,there,beat,size=1){this.mesh.visible=there>.01;if(!this.mesh.visible)return;const D=PI/180,o=open,c=cos(yaw),s=sin(yaw),A=[mix(-62,50,o)+beat*7,mix(-98,17,o)+beat*11,mix(-96,-6,o)+beat*15],len=[.70,.92,.56],J=[[0,0]];for(let i=0;i<3;i++){const a=A[i]*D,k=mix(.55,1,clamp(o));J.push([J[i][0]+cos(a)*len[i]*k,J[i][1]+sin(a)*len[i]*k])}
  PLUMES.forEach((p,i)=>{const a=J[p.b],b=J[p.b+1],x=a[0]+(b[0]-a[0])*p.s,y=a[1]+(b[1]-a[1])*p.s,an=mix(-93+4*p.s,p.a+(A[p.b]-[50,17,-6][p.b])*.55,clamp(o,0,1.1))*D,back=.10+.30*x+p.z*-1,dx=cos(an),dy=sin(an),dz=-.16-.10*dx,l=Math.sqrt(dx*dx+dy*dy+dz*dz);
   for(const k of [0,1]){const m=k?-1:1,X=(x+.07)*m*size,Y=y*size,Z=-back*size,ux=dx/l*m,uy=dy/l,uz=dz/l,n=i*2+k;this.a.setXYZW(n,root.x+X*c+Z*s,root.y+Y,root.z-X*s+Z*c,there);this.w.setXYZW(n,ux*c+uz*s,uy,-ux*s+uz*c,p.l*size*mix(.72,1,clamp(o)));const nx=.22*m,nz=-.97;this.r.setXYZW(n,nx*c+nz*s,.10,-nx*s+nz*c,p.w*size)}});for(const a of [this.a,this.w,this.r])a.needsUpdate=true}
 frame(dt){this.u.time.value+=dt}
 hide(){this.mesh.visible=false}
 free(){this.mesh.parent&&this.mesh.parent.remove(this.mesh);this.geo.dispose();this.mesh.material.dispose()}}
/* ---- the tree. Grown once with the same numbers for everybody: roots, a trunk that turns, eight boughs, twigs; and blossom where they end ---- */
let seed_=null
function sapling(){if(seed_)return seed_;let sd=20261;const R=()=>(sd=sd*16807%2147483647)/2147483647,P=[],O=[],G=[],X=[],tips=[],K=6;
 const tube=(p,d,len,r0,r1,n,g0,g1,wild,up)=>{const D=d.clone().normalize(),q=p.clone(),s=new V(),t=new V();let first=-1;const pts=[];for(let i=0;i<=n;i++){const u=i/n,r=mix(r0,r1,u);s.crossVectors(D,abs(D.y)>.92?b0.set(1,0,0):UPW).normalize();t.crossVectors(s,D);const o=P.length/3;if(first<0)first=o;for(let j=0;j<K;j++){const a=j/K*T2+u*1.4,x=cos(a),y=sin(a),v=s.clone().multiplyScalar(x).addScaledVector(t,y);P.push(q.x,q.y,q.z);O.push(v.x*r,v.y*r,v.z*r);G.push(mix(g0,g1,u),j/K)}if(i)for(let j=0;j<K;j++){const a=o-K+j,b=o-K+(j+1)%K;X.push(a,b,a+K,b,b+K,a+K)}pts.push([q.clone(),D.clone(),mix(g0,g1,u),r]);if(i<n){q.addScaledVector(D,len/n);D.x+=(R()-.5)*wild;D.z+=(R()-.5)*wild;D.y+=(R()-.5)*wild*.5+up;D.normalize()}}return pts}
 for(let i=0;i<7;i++){const a=i/7*T2+R()*.5,p=new V(sin(a)*.10,.16,cos(a)*.10);const n=7,L=1.0+.9*R(),D=new V(sin(a),-.12,cos(a));const pts=tube(p,D,L,.085,.012,n,.0,.26,.55,.018);for(const q of pts)q}
 const trunk=tube(new V(0,-.05,0),new V(.10,1,-.04),1.95,.215,.125,9,.02,.40,.20,.05),top=trunk[trunk.length-1],B=[];
 const bough=(q,a,el,len,r)=>B.push([q,new V(sin(a)*cos(el),sin(el),cos(a)*cos(el)),len,r]);for(let i=0;i<6;i++)bough(top,i/6*T2+.3+R()*.4,.42+.50*(i%2)+R()*.16,1.25+.35*R(),.082);bough(top,1.1,1.35,1.15,.085);bough(trunk[6],2.4,.55,1.05,.055);bough(trunk[7],5.2,.50,1.15,.058)
 for(const [q,d,len,r] of B){const b=tube(q[0],d,len,min(r,q[3]*.9),.036,5,q[2],q[2]+.27,.30,.035),e=b[5];const kids=3;for(let k=0;k<kids;k++){const f=k===2?b[3]:e,dir=f[1].clone().add(new V((R()-.5)*1.7,(R()-.25)*.9,(R()-.5)*1.7)).normalize(),c=tube(f[0],dir,.62+.34*R(),f[3]*.8,.016,4,f[2],f[2]+.19,.34,.03);tips.push([c[4][0],c[4][2],1]);tips.push([c[2][0],c[2][2],.74]);for(let j=0;j<2;j++){const h=c[j?4:3],dr=h[1].clone().add(new V((R()-.5)*1.9,(R()-.35)*.9,(R()-.5)*1.9)).normalize(),w=tube(h[0],dr,.34+.24*R(),.014,.006,2,h[2],min(1,h[2]+.12),.2,.0);tips.push([w[2][0],w[2][2],.92])}}tips.push([e[0],e[2],.82])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('off',new T.Float32BufferAttribute(O,3));g.setAttribute('gr',new T.Float32BufferAttribute(G,2));g.setIndex(X);
 // a handful of blossom, painted once: how bright, which of the two colours, and where there is any
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<150;i++){const k=i/150,a=R()*T2,r=Math.pow(R(),.62)*98,px=128+cos(a)*r,py=128+sin(a)*r,s=(11+9*R())*(1-.25*r/98),l=Math.round(mix(105,255,Math.pow(k,.8)*(.82+.18*R()))*(1-.22*max(0,(py-128)/98))),m=R()<.5?255:Math.round(R()*90),w=R()*7;x.fillStyle=`rgb(${l},${m},0)`;for(let p=0;p<5;p++){const t=w+p*T2/5;x.beginPath();x.ellipse(px+cos(t)*s*.55,py+sin(t)*s*.55,s*.56,s*.40,t,0,T2);x.fill()}x.fillStyle=`rgb(${min(255,l+60)},${m},0)`;x.beginPath();x.arc(px,py,s*.24,0,T2);x.fill()}
 const map=new T.CanvasTexture(c);map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;return seed_={g,tips,map}}
const BARK_V=`attribute vec3 off;attribute vec2 gr;uniform vec4 base;uniform float grown,turn,time;varying vec3 wN,wW;varying vec2 q;varying float cut;
void main(){float k=smoothstep(0.,.22,grown-gr.x),c=cos(turn),s=sin(turn);vec3 p=(position+off*(.25+.75*k)*(1.+.25*(1.-k)))*base.w;float sway=.030*position.y*position.y*.12;p.x+=sin(time*1.1+position.y)*sway;p.z+=cos(time*.9+position.x)*sway;wW=base.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vec3 n=normalize(off);wN=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);q=gr;cut=grown-gr.x;gl_Position=projectionMatrix*viewMatrix*vec4(wW,1.);}`
const BARK_F=`uniform vec3 hue,tint;uniform float time,there;varying vec3 wN,wW;varying vec2 q;varying float cut;
void main(){if(cut<0.)discard;vec3 V=normalize(cameraPosition-wW),n=normalize(wN);float fr=1.-abs(dot(n,V)),s=blur(vec2(q.y*6.2832*2.+q.x*9.,q.x*26.-time*1.5)),r=smoothstep(.55,.95,blur(vec2(sin(q.y*6.2832)*2.6+q.x*5.,q.x*46.-time*3.2))),tip=smoothstep(.10,.0,cut);
 vec3 c=mix(hue,tint,smoothstep(.35,1.,q.x)*.6);float h=.16+.30*s+.55*r+.35*fr*fr+tip*.9,a=(.70+.25*s)*smoothstep(0.,.02,cut);a*=smoothstep(0.,.25,there*1.25-blur(wW.xy*5.+wW.z*3.));a*=smoothstep(.8,2.2,length(cameraPosition-wW));if(a<.01)discard;gl_FragColor=shine(c*(.72+.5*s),h,a,.90);}`
const CROWN_V=`attribute vec4 at,sh;uniform vec4 base;uniform float grown,turn,time;varying vec2 q;varying vec4 k;varying vec3 wW;
void main(){float t=clamp((grown-at.w)/.16,0.,1.),b=1.-pow(1.-t,3.);b*=1.+.18*sin(t*3.1416);float c=cos(turn),s=sin(turn);vec3 p=at.xyz*base.w;float w=.05*at.y*.4;p.x+=sin(time*1.1+at.y+at.x)*w;p.z+=cos(time*.9+at.x)*w;p.y+=sin(time*1.6+at.z*2.)*w*.5;wW=base.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);float a=sh.y+.10*sin(time*1.3+sh.y*9.),z=sh.x*base.w*b;vec4 v=viewMatrix*vec4(wW,1.);vec2 o=position.xy;v.xy+=vec2(o.x*cos(a)-o.y*sin(a),o.x*sin(a)+o.y*cos(a))*z;q=position.xy*.5+.5;k=vec4(sh.z,sh.w,step(.001,t),exp(-max(0.,grown-at.w)*7.));gl_Position=projectionMatrix*v;}`
const CROWN_F=`uniform sampler2D map;uniform vec3 hue,tint;uniform float there;varying vec2 q;varying vec4 k;varying vec3 wW;
void main(){vec4 m=texture2D(map,q);float a=m.a*k.z;a*=smoothstep(0.,.30,there*1.3-blur(q*7.+k.y*50.))*smoothstep(1.4,3.4,length(cameraPosition-wW));if(a<.01)discard;float l=m.r,up=k.x;vec3 c=mix(tint,hue,.10+.38*m.g);c=mix(c*c*vec3(.92,.74,.90)+.02,c,smoothstep(.30,.85,l*.75+up*.35));gl_FragColor=shine(c*1.06,(l-.46)*.95+up*.20-.08+k.w*.7,a*.97,.94);}`
class Tree{constructor(scene,fx,hue,tint){const S=sapling(),n=S.tips.length;this.u={time:{value:0},base:{value:new T.Vector4(0,0,0,1)},turn:{value:0},grown:{value:0},there:{value:1},hue:{value:new V(...hue)},tint:{value:new V(...tint)},map:{value:S.map}};const a={},b={};stage_(a,S.g,glowing(fx,this.u,BARK_V,BARK_F),scene,'tree of light');const g=this.geo=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const at=inst_(g,'at',n,4),sh=inst_(g,'sh',n,4)
  // what is higher and nearer to the middle of the crown is drawn first, so that the lower twigs hang before it
  let mid=0;for(const t of S.tips)mid+=t[0].y/n;const L=S.tips.slice().sort((p,q)=>q[0].y-p[0].y);L.forEach(([p,gr,z],i)=>{at.setXYZW(i,p.x,p.y,p.z,min(.985,gr+.02));sh.setXYZW(i,(.40+.20*((i*.618)%1))*z,(i*2.39996)%T2,clamp(.5+(p.y-mid)*.55),(i*.381)%1)});g.instanceCount=n;stage_(b,g,glowing(fx,this.u,CROWN_V,CROWN_F),scene,'crown of light');b.mesh.renderOrder=13;this.bark=a.mesh;this.crown=b.mesh}
 at(x,y,z,size,turn){this.u.base.value.set(x,y,z,size);this.u.turn.value=turn}
 show(grown,there){const on=there>.01&&grown>0;this.bark.visible=on;this.crown.visible=on&&grown>.4;this.u.grown.value=grown;this.u.there.value=there}
 frame(dt){this.u.time.value+=dt}
 hide(){this.bark.visible=this.crown.visible=false}
 free(){for(const m of [this.bark,this.crown]){m.parent&&m.parent.remove(m);m.material.dispose()}this.geo.dispose()}}
/* ---- the healer in the world. What her plain blows are: light that leaves the tip of a finger and finds its way. How long each lasts, what follows on what and how hard it hits
   stay the game's own numbers; and every one that arrives gives a little health back to her and to those who are near ---- */
const NEAR=8,PLAIN_=.010,GREAT_=.032 // how near a friend has to be; the part of his whole health that one of them, and the great one, gives back
const PAL_=.026,PAL2_=.080 // and when there is no monster, and her light goes to a friend who stands before her: so much for him alone
const BLESS=(()=>{const A=(name,s,cd,link,free)=>({name,cd,segs:[['Sword_Regular_Combo',0,SHOTS[s].dur]],rate:1,own:1,bow:1,far:9,step:0,sw:[],free,hits:[{t:link,type:'circle',r:0,dmg:0,pass:()=>false}]})
 return {rush:A('บุปผาพร','g1',5,.80,.90),sweep:A('สายฝนแสง','g2',7,.84,.92),lift:A('ปีกคุ้มภัย','g3',9,1.34,1.46),burst:A('พฤกษาชีวิต','g4',11,1.34,1.44)}})()
/* how far each of them reaches round her, metres; what it gives back, as a part of the whole health of whoever stands there; and what it does to monsters: about three fifths of the sword's.
   Nobody else is told of it: every phone sees her do it, and gives its own player what he is due (in the same way he stands up when a friend has helped him) */
const GIVES={rush:{R:9.2,heal:.14,dmg:20},sweep:{R:10,heal:.03,ticks:8,dmg:4.4},lift:{R:10,heal:.18,dmg:54,guard:1.6},burst:{R:12,heal:.35,after:.04,times:4,dmg:68}}
/* ---- the light of her four blessings, for the game's effects engine; the flowers, the wings and the tree themselves are in 94-bloom ---- */
const RITES=(()=>{const star=(on,size,dur,o={})=>({type:'mesh',mode:'flare',at:0,dur,on,cell:'star',size:[[0,size*.3],[.30,size,'o'],[1,size*.25]],alpha:[[0,1],[.45,.95],[1,0]],em:2.6,color:'main',hot:'hot',turn:14,...o}),glow=(on,size,dur,o={})=>({type:'mesh',mode:'flare',at:0,dur,on,cell:'glow',size:[[0,size*.5],[.25,size,'o'],[1,size*1.1]],alpha:[[0,.8],[.3,.55],[1,0]],em:1.4,color:'main',hot:'ember',...o})
 const lamp=(at,to,on,power,radius,pos,o={})=>({type:'light',at,to,on,pos,power,radius,color:'ember',...o}),bits=(o)=>({type:'emit',sprite:'BIT',size:[.066,.050],roll:[-6,6],em:1.15,color:'alt',color2:'main',add:.12,...o}),flies=(o)=>({type:'emit',sprite:'glow',size:[.075,.012],em:2.0,color:'ember',color2:'main',wander:.8,...o}),dusk=(dur,k,o={})=>({type:'dim',at:0,dur,power:[[0,0],[.12,k],[.70,k],[1,0]],on:'root',...o})
 return {
  bloom:[dusk(2.3,.34),star('bow',.75,.24,{em:2.0}),glow('bow',1.1,.30,{em:.9}),bits({at:0,on:'root',n:64,shape:'ring',r:[.4,2.4],h:[.2,1.2],up:.45,speed:[4,11],swirl:-2.6,drag:1.5,g:-1.2,life:[1.0,2.0]}),bits({at:.10,to:.8,on:'root',rate:46,shape:'ring',r:[1.5,8.6],h:[.1,.5],up:1.3,speed:[.8,2.6],drag:1.0,g:-.7,life:[1.1,2.0]}),flies({at:.05,to:1.5,on:'root',rate:84,shape:'ring',r:[0,9.2],h:[.05,.3],speed:0,push:[0,1.4,0],life:[.9,1.7]}),{type:'emit',at:.02,to:.62,on:'root',sprite:'needle',rate:70,shape:'column',r:[.3,8.6],h:[0,.2],speed:[2,5.4],drag:2.0,life:[.3,.62],size:[.040,.008],stretch:.05,em:2.1,color:'hot',color2:'main'},lamp(0,1.7,'root',[[0,.05],[.18,.55],[.6,.32],[1,0]],11,[0,1.2,0])],
  thread:[star('bow',.95,.28,{em:2.0}),glow('bow',1.3,.34,{em:.9}),{type:'mesh',mode:'beam',at:0,dur:.55,beam:['bow','top'],size:[[0,.15],[.25,.12,'o'],[1,.01]],sweep:[[0,.2],[.30,1.05,'l'],[1,1.05]],alpha:[[0,1],[.5,1],[1,0]],e:[.16,.9,0,.6],tile:[2.2,1.2],scroll:1.8,noise:1,em:1.7,color:'main',hot:'ember'},{type:'emit',at:0,on:'bow',sprite:'needle',n:22,shape:'sphere',dome:1,r:[.05,.4],speed:[2,7],drag:2.4,life:[.22,.45],size:[.045,.008],stretch:.05,em:2.2,color:'hot',color2:'main'},lamp(0,.5,'root',[[0,.4],[1,0]],8,[0,1.9,0])],
  drizzle:[dusk(4.7,.46),{type:'emit',at:0,on:'cloud',follow:1,sprite:'smoke',n:15,shape:'ring',r:[.2,7.6],h:[-.5,.5],up:0,speed:[.1,.4],life:[3.6,4.6],size:[2.8,5.2],roll:[-.2,.2],em:1.35,alpha:.24,add:.55,color:'main',color2:'main'},
   {type:'emit',at:.05,to:3.9,on:'cloud',follow:1,sprite:'glow',rate:40,shape:'column',r:[.8,9.6],h:[-1.5,.5],speed:0,push:[0,-4.4,0],wander:.5,life:[1.6,1.9],size:[.085,.055],em:1.6,color:'ember',color2:'main'},bits({at:.1,to:3.8,on:'cloud',follow:1,rate:24,shape:'column',r:[0,9.4],h:[-4.6,-.6],speed:0,push:[0,-1.8,0],wander:.9,life:[1.9,2.6],size:[.064,.058]}),
   {type:'emit',at:.65,to:4.3,on:'site',follow:1,sprite:'glow',rate:52,shape:'ring',r:[0,9.8],h:[.05,.12],up:0,speed:0,life:[.12,.26],size:[.30,.08],em:1.9,color:'hot',color2:'main'},flies({at:.7,to:4.1,on:'site',follow:1,rate:26,shape:'ring',r:[0,9.6],h:[.05,.3],speed:0,push:[0,1.1,0],life:[.8,1.5]}),
   lamp(0,4.6,'site',[[0,0],[.12,.44],[.84,.40],[1,0]],12,[0,3.2,0],{follow:1})],
  gather:[flies({at:0,to:.55,on:'root',follow:1,rate:80,shape:'column',r:[.5,1.5],h:[0,.4],speed:0,push:[0,2.6,0],swirl:3.4,wander:.3,life:[.45,.85],size:[.080,.018]}),bits({at:.05,to:.55,on:'root',follow:1,rate:34,shape:'ring',r:[.5,1.3],h:[.1,.6],up:1.6,speed:[.8,1.8],swirl:3.0,life:[.6,1.0]}),lamp(0,.9,'root',[[0,0],[.6,.34],[1,.10]],7,[0,1.6,0],{follow:1})],
  wings:[dusk(2.0,.42),star('chest',1.2,.28,{em:1.5}),glow('chest',3.0,.45,{em:.55}),{type:'emit',at:0,on:'chest',sprite:'needle',n:54,shape:'sphere',r:[.2,.8],speed:[8,20],drag:2.6,life:[.25,.5],size:[.052,.010],stretch:.05,em:2.3,color:'hot',color2:'main'},flies({at:.1,to:1.5,on:'root',rate:52,shape:'ring',r:[0,9.6],h:[.05,.6],speed:0,push:[0,1.3,0],life:[.9,1.6]}),lamp(0,1.7,'root',[[0,.26],[.25,.20],[1,0]],12,[0,3.4,0]),{type:'shake',at:0,power:.10}],
  seed:[star('bow',.80,.22),glow('bow',1.0,.28),{type:'emit',at:0,on:'bow',sprite:'glow',n:10,shape:'sphere',r:[0,.10],speed:[.2,1.0],g:-9,life:[.35,.55],size:[.065,.02],em:2.1,color:'hot',color2:'main'}],
  sprout:[star('site',1.3,.30,{pos:[0,.25,0],em:1.8}),{type:'emit',at:0,on:'site',sprite:'needle',n:30,shape:'column',r:[.1,.8],h:[0,.3],speed:[4,10],drag:2.2,life:[.35,.7],size:[.055,.010],stretch:.055,em:2.2,color:'hot',color2:'main'},{type:'emit',at:0,on:'site',sprite:'smoke',n:9,shape:'ring',r:[.3,1.1],h:[.02,.2],up:.25,speed:[1.4,3.6],drag:2.6,life:[.5,1.0],size:[.35,1.2],roll:[-.8,.8],em:1,alpha:.16,add:0,color:'smoke'},flies({at:.05,to:.62,on:'site',rate:120,shape:'column',r:[.1,.9],h:[0,2.6],speed:0,push:[0,3.0,0],swirl:2.6,life:[.5,.9]}),lamp(0,.8,'site',[[0,.10],[1,.55]],9,[0,1.6,0])],
  crown:[dusk(4.6,.42),star('cloud',2.0,.34,{em:1.4}),glow('cloud',6.2,.60,{em:.5}),bits({at:0,on:'cloud',n:84,shape:'sphere',r:[1.0,3.2],speed:[3,9],drag:1.4,g:-1.4,life:[1.4,2.7]}),bits({at:.2,to:4.0,on:'root',rate:40,shape:'column',r:[.4,11],h:[3.4,6.4],speed:0,push:[0,-1.75,0],wander:1.0,life:[2.0,2.9],size:[.070,.062]}),flies({at:.1,to:4.1,on:'root',rate:54,shape:'ring',r:[0,11.4],h:[.05,.6],speed:0,push:[0,1.2,0],life:[1.0,1.8]}),
   lamp(0,4.4,'cloud',[[0,1.0],[.12,.62],[.80,.50],[1,0]],15,[0,-.4,0]),{type:'shake',at:0,power:.12}],
  mend:[star('bow',.45,.22,{em:1.5}),flies({at:0,to:.40,on:'root',rate:46,shape:'column',r:[.25,.62],h:[0,.7],speed:0,push:[0,2.0,0],swirl:2.6,wander:.2,life:[.45,.85]})]}})()
class Grace extends Range{
 get like(){return LIKE_H}
 // its light, mixed with white: for what is only light and nothing else
 get pale(){return this.pale_||(this.pale_=this.hue.map(v=>v+(1-v)*.55))}
 // how much of everything: the engine knows how strong this phone is
 get many(){const fx=this.fx,q=fx&&fx.quality;return clamp(q&&q.particles||.6,.45,1.2)}
 face(){}
 skills(drop){Object.assign(this,{tag:'heal.',due:[],past:-1,gale:null,view:0,site:null,rites:[],casts:[],made:{}});this.takes(BLESS,drop,()=>this.glow&&this.glow.L.length||this.growing());drop.push(()=>this.rid())}
 rid(){for(const c of this.casts)c.alive&&c.stop();for(const k in this.made)this.made[k].free();this.made={};if(this.glow)this.glow.free()}
 growing(){for(const k in this.made){const q=this.made[k];if((q.mesh||q.bark).visible)return true}return false}
 // the engine, once it is there: it learns her blessings, and gets cards of light of its own
 get fx(){const F=got.power,fx=F&&F.ready&&F.fx||null;if(fx&&!this.glow&&!this.dull){try{teach(fx,this.kind,this.tag,RITES,this.tag==='heal.');this.glow=new Lux(fx.scene,420,fx);this.glow.mesh.matrixAutoUpdate=false;this.glow.mesh.renderOrder=14;this.glow.add(1,new V(0,-60,0),UPW,.1,.1,.3,this.hue,.01)}catch(e){this.dull=true;oops(e)}}return this.dull?null:fx}
 // flowers, wings, a tree: made when they are asked for the first time, in the layer where they will be seen
 make(k){const fx=this.fx,n=k+(fx?1:0),s=fx?fx.scene:got.scene;return this.made[n]||(this.made[n]=k==='tree'?new Tree(s,fx,this.hue,this.soft):k==='wing'?new Wings(s,fx,this.hue,this.soft):new Blooms(s,fx,this.hue,this.soft,k==='field'?104:46))}
 // the shaders are put together while the loading picture still covers everything
 warm(){const y=-70;this.make('field').plant([[0,y,0,0,.3,0]],.3);const w=this.make('wing');w.put(new V(0,y,0),0,1,1,0);const t=this.make('tree');t.at(0,y,0,1,0);t.show(1,1);this.rites.push({t:0,f(dt){if((this.t+=dt)<.25)return true;w.hide();t.hide()}})}
 // the places a show may ask for: her finger, a line from it into the sky, her chest, her feet, and the spot where something falls or grows
 actor(){const me=this;return {socket(n,m){if(n==='bow'||n==='arrow'||n==='top'){const w=me.bow,a=w.M&&w.M.arrows.find(a=>w.t<=a.loose+.05),p=me.tip(a?a.hand:'R');m.makeTranslation(p.x,p.y+(n==='top'?9:0),p.z);return true}
   const c=me.me(),s=me.site;if(n==='chest'){if(me.echo&&!me.m.seen)m.makeTranslation(c.x,c.y+1.2,c.z);else{v3.setFromMatrixPosition(me.bow.bones[12].matrixWorld);m.makeTranslation(v3.x,v3.y+.12,v3.z)}return true}
   if(s&&(n==='site'||n==='mid'||n==='cloud')){m.makeTranslation(s.x,me.ground(s.x,s.z)+(n==='mid'?.7:n==='cloud'?s.up||9:0),s.z);return true}
   if(n==='root'||n==='hip'){m.makeTranslation(c.x,n==='hip'?c.y+.95:me.ground(c.x,c.z),c.z);return true}return false}}}
 // where she is, and where her tips are, on whichever phone; whoever is not in view is not posed either
 me(){const S=this.S,P=this.P;return {x:P.x+S.offX,y:this.echo?P.y:this.g.position.y,z:P.z+S.offZ}}
 tip(k='R'){const w=this.bow;if(this.echo&&!this.m.seen){const m=this.me();return new V(m.x+sin(this.S.yaw0)*.4,m.y+1.4,m.z+cos(this.S.yaw0)*.4)}return this.g.localToWorld((k==='B'?w.gripAt:w.tip[k]).clone())}
 ready(c){const m=this.me();this.past=-1;this.site={c,x:m.x,z:m.z,lx:0,lz:0}}
 cast(a){const t=this.fx;if(a.bloom)this.bloom();else if(a.rain)this.rain_();else if(a.wings)this.wings();else if(a.seed)this.seed();else if(a.tree)this.tree()}
 soon(t,f){this.due.push({t,f})}
 // everybody who stands within R of a place gets a part of his whole health back: here it is seen on each of them, and the player of this phone, if he is one of them, really gets it
 people(){const L=[],g=got.show&&got.show.hero,M=got.mates&&got.mates.list;if(g)L.push({me:1,x:g.position.x,y:g.position.y,z:g.position.z});if(M)for(const m of M.values())if(!m.ghost&&m.dist<40)L.push({m,x:m.x,y:m.y+(m.rise||0),z:m.z,seen:m.seen});return L}
 give(k,x,z,R,{raise=0,guard=0,small=0,wave=0}={}){for(const p of this.people()){const d=hypot(p.x-x,p.z-z);if(d>R)continue;const f=()=>{if(p.me){const g=got.show.hero.position;this.blessed(g,small);const F=got.flask;if(!F)return;if(F.down()){if(raise&&got.help)got.help.revive()}else F.heal(Math.ceil(F.hp().max*k));if(guard)this.guard=max(this.guard||0,guard)}else if(p.seen)this.blessed(p.m.g.position,small)};if(wave)this.soon(d/R*wave,f);else f()}}
 // nobody to strike: then her light is for a friend who stands before her. He is made to look like a mark, so that light finds him as it finds a monster
 friend(yaw,wide){const m=this.me();let best=null,top=1e9;for(const p of this.people()){if(p.me?!this.echo:p.m===this.m)continue;const x=p.x-m.x,z=p.z-m.z,l=hypot(x,z),a=abs(wrap(atan2(x,z)-yaw));if(l<.7||l>REACH||a>wide)continue;const s=l*(1+2*a);if(s<top){top=s;best=p}}if(!best)return null
  const q=()=>best.me?got.show.hero.position:best.m;return {pal:best,size:2.2,big:0,respawn:0,g:{visible:true},get x(){return q().x},get y(){return q().y},get z(){return q().z}}}
 turn(){super.turn();const S=this.S,P=this.P;this.pal=null;if(S.tgt)return;const p=this.pal=this.friend(P.yaw,S.edgeMoving?.7:1.9);if(!p||S.edgeMoving)return;const y=atan2(p.x-P.x,p.z-P.z);S.yawLag=wrap(S.yawLag-wrap(y-P.yaw));P.yaw=S.yaw0=y}
 aim(x,z,yaw,low){const S=this.S,p=S.tgt||SKILL[this.name]?null:this.pal;if(!p)return super.aim(x,z,yaw,low);S.tgt=p;try{return super.aim(x,z,yaw,low)}finally{S.tgt=null}}
 // light round somebody who is healed: small crosses that rise, and petals
 blessed(p,small){const X=this.cards,hue=this.hue,soft=this.soft,at=new V(p.x,p.y+.95,p.z),n=small?3:6;if(!small||this.echo===undefined)X.add(8,at,UPW,small?.45:.75,small?.55:.95,small?.35:.5,hue,small?.12:.19);if(!small)X.add(12,new V(p.x,p.y+2.6,p.z),UPW,2.6,.50,.75,hue,.26,(u,o)=>{o.h=.50*(1-.5*u)})
  for(let i=0;i<n;i++){const a=random()*T2,r=.22+.34*random(),q=new V(p.x+sin(a)*r,p.y+.25+.95*random(),p.z+cos(a)*r),v=.8+.7*random(),z=(small?.046:.066)*(.8+.5*random());X.add(9,q,UPW,z,z,.75+.45*random(),i%3?hue:soft,1,(u,o,dt)=>{o.p.y+=v*dt*(1-.5*u)})}
  if(!small)for(let i=0;i<7;i++){const a0=i/7*T2,h=random(),s=random()<.5?hue:soft;X.add(0,at,UPW,.12,.12,.7+.3*random(),s,.95,(u,o)=>{const a=a0+u*4.2,r=.52*(1-.35*u);o.p.set(p.x+sin(a)*r,p.y+.1+h*.3+u*1.9,p.z+cos(a)*r)})}
  if(!small)this.show('mend',this.spot(at,UPW),{})}
 // a small cross that rises: here somebody is healed. A feather: it flies out, and then it sails down
 cross(x,y,z,s,life,v=1){this.cards.add(9,new V(x,y,z),UPW,s,s,life,random()<.6?this.hue:this.soft,1,(u,o,dt)=>{o.p.y+=v*dt*(1-.5*u)})}
 plume(p,v,z,life,hue){v=v.clone();const r=random()*9;this.cards.add(15,p,UPW,z,z*1.1,life,hue,1,(u,o,dt)=>{v.multiplyScalar(exp(-dt*1.9));v.y-=dt*(v.y>-1.1?2.2:.0);o.p.addScaledVector(v,dt);o.p.x+=sin(u*7+r)*dt*.55;o.p.z+=cos(u*6+r)*dt*.4})}
 /* ---- บุปผาพร ---- */
 bloom(){const m=this.me(),G=GIVES.rush,N=104,L=[],id='bloom'+this.n++;this.show('bloom');for(let i=0;i<N;i++){const r=1.15+(G.R-1.15)*Math.sqrt((i+.5)/N),a=i*2.39996+random()*.5,x=m.x+sin(a)*r,z=m.z+cos(a)*r;L.push([x,this.ground(x,z)+.20+.10*random(),z,r/G.R*.62+random()*.10,(.36+.26*random())*(r<2.4?.70:1),random()<.30?.8+.2*random():random()*.22])}
  this.field=this.make('field').plant(L,2.7);for(let i=0;i<16;i++)this.soon(.15+1.0*i/16,()=>{const r=.8+(G.R-1.4)*Math.sqrt(random()),a=random()*T2,x=m.x+sin(a)*r,z=m.z+cos(a)*r;this.cross(x,this.ground(x,z)+.3+.6*random(),z,.09+.03*random(),1.0+.4*random(),1.2)});this.give(G.heal,m.x,m.z,G.R,{wave:.62});const f=this.foes(m.x,m.z,G.R);for(const q of f)this.later({dmg:G.dmg,lv:.5,heavy:0},m,id,max(.03,q.d/G.R*.62),{who:q.t,stop:.012,shake:.05});this.blow(m.x,m.z,.55);this.hear('bloom')
  if(!this.glow)for(let i=0;i<26;i++){const a=random()*T2,v=new V(sin(a),.5+random()*.6,cos(a)).multiplyScalar(3+3*random());this.petal(new V(m.x+sin(a)*.6,m.y+.6+.6*random(),m.z+cos(a)*.6),v,.05+.03*random(),1.1+.7*random(),i%2?this.hue:this.soft)}}
 /* ---- สายฝนแสง ---- */
 rain_(){const G=GIVES.sweep,me=this,p=this.tip(),X=this.cards,s=this.site=Object.assign(this.site||{},this.me());this.hear('thread');this.show('thread');X.add(1,p.clone().addScaledVector(UPW,8),UPW,8,.11,.45,this.hue,.8);const top=new V(p.x,p.y+8,p.z);let t=-.28,tick=0,drop=0,on=null,shafts=0;const id='drizzle'+this.n++;let plus=0
  this.rites.push({f(dt){const was=t;t+=dt;const m=me.me(),d=hypot(m.x-s.x,m.z-s.z),k=min(1,7*dt/max(.01,d));if(d>40)return false;if(d>1.5){s.x+=(m.x-s.x)*k;s.z+=(m.z-s.z)*k}if(was<0&&t>=0){on=me.show('drizzle',me.over(s,me.S.yaw0));X.add(0,top,UPW,2.2,2.2,.5,me.hue,.6);const L=[];for(let i=0;i<46;i++){const r=G.R*.94*Math.sqrt(random()),a=random()*T2,x=s.x+sin(a)*r,z=s.z+cos(a)*r;L.push([x,me.ground(x,z)+.19+.08*random(),z,.35+3.1*i/46,.24+.16*random(),random()<.3?.9:.1*random()])}me.make('spring').plant(L,1.7);me.hear('drizzle')}
    if(t<0)return true;if(shafts<11&&t>shafts*.26){shafts++;const r=1.5+(G.R-2.2)*Math.sqrt(random()),a=shafts*2.4,x=s.x+sin(a)*r,z=s.z+cos(a)*r,y=me.ground(x,z),w=.55+.75*random(),life=1.5+.6*random();if(!me.hides(x,z))X.add(14,new V(x,y,z),new V(.10,-1,.06).normalize(),9.5,w*1.25,life,me.pale,.62)}
    if(t<4.0&&(plus-=dt)<0){plus+=.075;const r=.8+(G.R-1.4)*Math.sqrt(random()),a=random()*T2,x=s.x+sin(a)*r,z=s.z+cos(a)*r;me.cross(x,me.ground(x,z)+.25+.7*random(),z,.085+.03*random(),.9+.5*random(),1.1)}
    // drops of light: one sees them fall, and where they have fallen something glints
    for(drop-=dt;drop<0&&t<4.0;){drop+=.0062/me.many;const r=.9+(G.R-.9)*Math.sqrt(random()),a=random()*T2,x=s.x+sin(a)*r,z=s.z+cos(a)*r,y=me.ground(x,z)+.10,c=random()<.4?me.pale:me.hue;X.add(1,new V(x,y+6.2,z),new V(0,-1,0),.50+.45*random(),.085,0,c,1,(u,o,dt)=>{o.p.y-=12.5*dt;if(o.p.y<=y){o.gone=1;X.add(0,new V(x,y+.04,z),UPW,.20,.20,.26,c,1);for(let j=0;j<2;j++){const b=random()*T2,w=new V(sin(b)*.8,1.5+random(),cos(b)*.8);X.add(8,new V(x,y+.04,z),UPW,.030,.030,.30,c,1,(u,o,dt)=>{w.y-=dt*7;o.p.addScaledVector(w,dt)})}}})}
    while(tick<G.ticks&&t>=.55+tick*.48){tick++;me.give(G.heal,s.x,s.z,G.R,{small:tick%3!==1});me.deal({dmg:G.dmg,lv:.06,heavy:0},{x:s.x,z:s.z},id+'.'+tick,q=>hypot(q.x-s.x,q.z-s.z)-(q.big||0)<G.R,{shake:.03});if(tick%2)me.hear('chime',tick)}return t<4.6}})}
 /* ---- ปีกคุ้มภัย ---- */
 wings(){const G=GIVES.lift,m=this.me(),id='wings'+this.n++;this.show('wings');this.give(G.heal,m.x,m.z,G.R,{guard:G.guard,wave:.18});for(const q of this.foes(m.x,m.z,G.R))this.later({dmg:G.dmg,lv:.7,heavy:1},m,id,max(.02,q.d/G.R*.18),{who:q.t,stop:.05,shake:.18,slow:.08,loft:2.6});this.blow(m.x,m.z,.95);this.hear('wings')
  // feathers: some fly out with the beat, others sail down all over the place
  for(let i=0;i<46;i++){const a=random()*T2,v=new V(sin(a),random()*.8-.05,cos(a)).multiplyScalar(5+7*random());this.plume(new V(m.x+sin(a)*.5,m.y+1.0+.7*random(),m.z+cos(a)*.5),v,.12+.07*random(),1.3+1.0*random(),i%3?this.pale:this.soft)}
  for(let i=0;i<40;i++)this.soon(.10+1.5*i/40,()=>{const c=this.me(),r=1+(G.R-1)*Math.sqrt(random()),a=random()*T2;this.plume(new V(c.x+sin(a)*r,c.y+3.0+1.6*random(),c.z+cos(a)*r),new V(0,-1,0),.11+.07*random(),1.8+.8*random(),i%3?this.pale:this.soft)})
  for(let i=0;i<14;i++)this.soon(.08+.9*i/14,()=>{const c=this.me(),r=.8+(G.R-1.4)*Math.sqrt(random()),a=random()*T2,x=c.x+sin(a)*r,z=c.z+cos(a)*r;this.cross(x,this.ground(x,z)+.3+.7*random(),z,.09+.03*random(),1.0+.4*random(),1.2)})}
 // they open while she is still in prayer, and fold when she comes down. t: since the blessing began
 wing_(t){const w=this.make('wing'),g=this.g,b=this.bow.bones[12];if(this.echo&&!this.m.seen){w.hide();return}const o=t<.76?.80*ease((t-.26)/.50):t<.90?mix(.80,1.06,ease((t-.76)/.10)):t<1.22?mix(1.06,1,ease((t-.90)/.2)):mix(1,.30,ease((t-1.22)/.42)),there=ease((t-.26)/.22)*(1-ease((t-1.26)/.40));b.getWorldPosition(v0);const y=g.rotation.y;v0.x-=sin(y)*.10;v0.z-=cos(y)*.10;v0.y+=.12;w.put(v0,y,o,there,sin((t-.76)*6.5)*(t>.76?1:.25),1.12)}
 /* ---- พฤกษาชีวิต ---- */
 seed(){const p=this.tip(),m=this.me(),X=this.cards,cam=got.cam.position,hue=this.hue,s=this.site=Object.assign(this.site||{},m);
  // it grows on the far side of her and a little to the left, so that both of them are seen
  let a=atan2(m.x-cam.x,m.z-cam.z);const near=hypot(m.x-cam.x,m.z-cam.z);if(near<.6)a=this.S.yaw0;a+=.40;s.x=m.x+sin(a)*5.4;s.z=m.z+cos(a)*5.4;s.up=3.3;s.turn=random()*T2;this.show('seed');this.hear('seed');const y0=this.ground(p.x,p.z);X.add(0,p,UPW,.42,.42,.28,hue,1);X.add(8,p.clone(),UPW,.16,.16,.26,hue,1,(u,o)=>{o.p.y=mix(p.y,y0+.05,u*u)})
  // from where it falls the light runs through the grass to the place, along five threads
  this.soon(.10,()=>{for(let i=0;i<5;i++){const k=(i-2)*.55,n=9,A=new V(p.x,0,p.z),B=new V(s.x,0,s.z),N=new V(B.z-A.z,0,A.x-B.x).normalize(),at=u=>{const q=A.clone().lerp(B,u).addScaledVector(N,sin(PI*u)*k+sin(u*11+i*2)*.10*sin(PI*u));q.y=this.ground(q.x,q.z)+.06;return q};let old=at(0);for(let j=1;j<=n;j++){const q=at(j/n),d=q.clone().sub(old),l=d.length();this.soon(j*.018,()=>X.add(7,q,d.clone().divideScalar(l||1),l*1.08,.085,.62,hue,1));old=q}}})}
 tree(){const G=GIVES.burst,s=this.site,m=this.me(),id='tree'+this.n++;this.show('crown',this.over_(s));this.give(G.heal,m.x,m.z,G.R,{raise:1,wave:.22});for(const q of this.foes(m.x,m.z,G.R))this.later({dmg:G.dmg,lv:.76,heavy:1},m,id,max(.02,q.d/G.R*.22),{who:q.t,stop:.06,shake:.24,slow:.12,loft:3.2});this.blow(s.x,s.z,1.0);this.hear('crown');for(let i=1;i<=G.times;i++)this.soon(.80*i,()=>{const c=this.me();this.give(G.after,c.x,c.z,G.R,{small:1});this.hear('chime',i)})
  for(let i=0;i<46;i++)this.soon(.05+.085*i,()=>{const c=this.me(),r=.8+(G.R-1.6)*Math.sqrt(random()),a=random()*T2,x=c.x+sin(a)*r,z=c.z+cos(a)*r;this.cross(x,this.ground(x,z)+.3+.7*random(),z,.085+.03*random(),1.0+.4*random(),1.2)});const X=this.cards;for(let i=0;i<5;i++){const a=i/5*T2+.4,r=2.0+2.4*random(),x=s.x+sin(a)*r,z=s.z+cos(a)*r,y=this.ground(x,z),w=.6+.6*random();if(!this.hides(x,z))X.add(14,new V(x,y,z),new V(-sin(a)*.18,-1,-cos(a)*.18).normalize(),5.6,w*1.2,2.6+random(),this.pale,.34)}}
 over_(s){const y=this.ground(s.x,s.z),me=this;return {socket(n,m){if(n==='root'||n==='hip'){const c=me.me();m.makeTranslation(c.x,me.ground(c.x,c.z)+(n==='hip'?.95:0),c.z)}else m.makeTranslation(s.x,y+(n==='cloud'?s.up||4:0),s.z);return true}}}
 // the tree itself. t: since the blessing began
 grow_(){const s=this.site,T_=this.make('tree'),me=this;let t=.50,said=0;const y=this.ground(s.x,s.z);this.rites=this.rites.filter(r=>!r.tree);this.show('sprout',this.over_(s));this.hear('grow');this.rites.push({tree:1,f(dt){t+=dt;const u=clamp((t-.50)/.74),g=t<1.24?1.02*(.35*u+.65*u*u*(3-2*u)):1.02,there=1-ease((t-5.0)/.95);T_.at(s.x,y-.04,s.z,.86,s.turn);T_.show(g*1.16,there);if(there>.01)return true;T_.hide()}})}
 /* ---- every picture. The parts of a blessing come by its own clock ---- */
 wide_(dt){if(!this.warmed&&this.fx){this.warmed=1;this.warm()}const S=this.S,P=this.P,c=S.act&&S.act.bow?S.name:null,t=c?S.t:-1,was=this.past;this.past=t;const at=k=>was<k&&t>=k,m=this.me();if(this.guard>0||c&&!this.echo&&t<S.act.free){this.guard=(this.guard||0)-dt;if(got.safe)got.safe(.10)}
  if(c==='rush'){if(at(.10))this.hear('brush')}else if(c==='sweep'){if(at(.12))this.hear('glow')}
  else if(c==='lift'){if(at(.20)){this.show('gather');this.hear('rise')}if(t>.26)this.wing_(t)}
  else if(c==='burst'){if(at(.50))this.grow_()}
  if(c!=='lift'&&was>0||c==='lift'&&t<.26){for(const k of ['wing0','wing1'])if(this.made[k])this.made[k].hide()}
  if(this.due.length){const now=[];this.due=this.due.filter(d=>{if((d.t-=dt)>0)return true;now.push(d);return false});const by=new Map();for(const d of now){if(d.f){d.f();continue}const k=by.get(d.id);if(k)k.who.add(d.o.who);else by.set(d.id,{...d,who:new Set([d.o.who])})}for(const d of by.values())this.deal(d.h,d.c,d.id,q=>d.who.has(q),d.o)}
  if(this.rites.length)this.rites=this.rites.filter(r=>r.f(dt));for(const k in this.made)this.made[k].frame(dt);if(this.glow&&!this.shared)this.glow.frame(dt)
  const g=this.gale;if(g){g.t+=dt;g.r=min(9,g.r0+g.t*18);g.k=g.k0*exp(-g.t*2.6)*(1+.3*sin(g.t*13));if(g.t>1.5){g.k=0;this.gale=null}}
  const v=c==='lift'&&t>.2?1:c==='burst'&&t>.3?1:this.rites.some(r=>r.tree)?1:c==='sweep'&&t>.3||this.rites.length?.8:c==='rush'&&t>.2?.7:0;this.view+=(v-this.view)*(1-exp(-dt*(v>this.view?6:2.2)));if(this.view>.004&&!this.echo)S.lens=(S.lens||0)+7*this.view}
 // the light leaves a finger, or two at once
 loose(a,i){const S=this.S,w=this.bow,g=this.g,h=this.own[this.name].hits[SHOTS[this.like[this.name]].hit[i]],t=S.tgt&&!(S.tgt.respawn>0)?S.tgt:this.pal||null,big=!!a.big,D=w.D.clone().transformDirection(g.matrixWorld),from=a.hand==='B'&&!big?['L','R']:[a.hand]
  from.forEach((k,j)=>{const p=g.localToWorld((k==='B'?w.gripAt:w.tip[k]).clone()),gap=t?hypot(t.x-p.x,t.z-p.z):6,side=new V().crossVectors(D,UPW).normalize(),s=from.length>1?(j?1:-1):0,[ax,ay]=a.arc||(s?[1.25*s,.55]:[(a.hand==='L'?-1:1)*(.70+.45*random()),.30+.35*random()])
   const o={p,D:D.clone(),t,h,a,big,v:big?34:23,far:0,u:0,mark:!!t,id:'light'+this.n,only:!j,at:p.clone(),way:D.clone(),out:side.multiplyScalar(ax).addScaledVector(UPW,ay).multiplyScalar(clamp(gap/6,.25,1.1)),k:0};this.L.push(o);this.gleam(p,D,big)});this.n++;this.hear('point',big);if(big)S.shake=max(S.shake,.14)}
 gleam(p,D,big){leaves_(this.lux,this,p,D,big)}
 petal(p,v,z,life,hue){petal_(this.lux,this,p,v,z,life,hue)}
 burst(at,D,o){at=at.clone().addScaledVector(D,-.22);const big=o.big,hue=this.hue,k=big?1.7:o.h.heavy?1.2:.95,X=this.lux;X.add(8,at,D,.9*k,.9*k,.20,hue,.9);X.add(0,at,D,1.15*k,1.15*k,big?.34:.24,hue,1);X.add(0,at,D,.50*k,.50*k,big?.24:.16,[1,1,1],.9).r=.12
  for(let i=0,n=big?18:o.h.heavy?10:7;i<n;i++){const d=new V(random()-.5,random()*.9-.1,random()-.5).normalize(),v=(2.2+3.2*random())*k;X.add(3,at,d,.34*k,.026*k,.20+.18*random(),hue,1,(u,o,dt)=>{o.p.addScaledVector(d,v*dt*(1-u));o.p.y-=u*dt*.6})}
  for(let i=0,m=big?12:o.h.heavy?6:4;i<m;i++)this.petal(at,new V(random()-.5,.5+.7*random(),random()-.5).multiplyScalar(3.0*k),.034+.022*random(),.7+.5*random(),i%2?hue:this.soft)}
 frame(dt){const X=this.lux,hue=this.hue,w=this.bow,g=this.g
  for(const o of this.L){const t=o.t&&!(o.t.respawn>0)?o.t:null;o.t=t;if(t){b0.set(t.x,this.heart(t),t.z).sub(o.p);if(b0.lengthSq()>.04)o.D.copy(b0).normalize()}else o.D.y-=dt*.10
   const s=o.v*dt,left=t?hypot(t.x-o.p.x,this.heart(t)-o.p.y,t.z-o.p.z)-(.20+(t.big||0)*.8):1e9,from=b1.copy(o.p);if(left<=s){o.p.addScaledVector(o.D,max(0,left));this.lands(o,o.p.clone(),t)}
   else{o.p.addScaledVector(o.D,s);o.far+=s;if(!t){const m=this.meets(from,o.p);if(m)this.lands(o,new V(m.x,this.heart(m),m.z),m);else if(o.p.y<got.H(o.p.x,o.p.z)+.05||o.far>FAR){this.burst(o.p.clone(),o.D,{...o,big:false,h:{heavy:0}});o.gone=true}}}
   if(t)o.u=o.far/max(.1,o.far+max(0,left-s));else if(o.mark)o.out.multiplyScalar(exp(-dt*7));else o.u=o.far/FAR;const at=b2.copy(o.p).addScaledVector(o.out,o.gone&&t?0:sin(PI*clamp(o.u))),go=b0.copy(at).sub(o.at),n=go.length();if(n>.002){o.way.copy(go).divideScalar(n);X.add(7,at,o.way,n*1.04,o.big?.26:.115,o.big?.46:.32,hue,1);X.add(7,at,o.way,n*1.04,o.big?.10:.045,o.big?.34:.22,[1,1,1],.7);o.at.copy(at)
    if((o.k-=n)<0){o.k=o.big?.24:.34;X.add(0,at.clone().add(b0.set(random()-.5,random()-.5,random()-.5).multiplyScalar(o.big?.34:.16)),UPW,.13+.10*random(),.13+.10*random(),.30+.25*random(),random()<.5?hue:this.soft,.9,(u,q,dt)=>{q.p.y-=dt*.25});if(random()<.5)this.petal(at,b0.set(random()-.5,random()*.5,random()-.5).addScaledVector(o.way,1.2),.026+.014*random(),.6+.4*random(),this.soft)}}
   const z=o.big?.62:.34,H=o.ball||(o.ball=X.add(8,at,o.way,z,z,0,hue,1)),K=o.star||(o.star=X.add(0,at,o.way,z*1.5,z*1.5,0,hue,.9));for(const q of [H,K])q.p.copy(at);K.r+=dt*.9;K.w=K.h=z*(1.45+.25*sin(o.far*3));if(o.gone)for(const q of [H,K]){q.life=.05;q.t=0}}
  this.L=this.L.filter(o=>!o.gone);if(this.wide_)this.wide_(dt)
  if(!this.echo||this.m.seen)glimmer(this,X,this,w,g,g.position,dt);else this.dark()
  if(!this.echo)X.frame(dt)}
 // it arrives: it hurts the monster, and gives a little back to her and to her friends
 lands(o,at,t){o.gone=true;if(t&&t.pal){const p=t.pal;this.burst(at,o.D,{...o,h:{heavy:0}});if(o.only){if(p.me){this.blessed(got.show.hero.position,!o.big);const F=got.flask;if(F&&!F.down())F.heal(Math.ceil(F.hp().max*(o.big?PAL2_:PAL_)))}else if(p.seen)this.blessed(p.m.g.position,!o.big)}}else if(o.only){this.strike(o,at,t);const m=this.me();this.give(o.big?GREAT_:PLAIN_,m.x,m.z,NEAR,{small:1})}else this.burst(at,o.D,o)}
 pose(s,t,x,z,yaw){const M=SHOTS[s];this.bow.shot(t,this.aim(x,z,yaw,M.plain?1.35:.60));const a=M.arrows[0];if(a.big&&!this.hum&&t>a.nock+.03){this.hum=true;this.hear('glow')}}}
Object.assign(HEAR,{
 point(big){const s=tools_();if(!s)return;const t=s.now(),k=.96+random()*.08;s.tone(t,.16,{type:'sine',f0:1320*k,f1:1980*k,gain:big?.10:.085,attack:.002});s.tone(t+.012,.34,{type:'triangle',f0:(big?988:1318)*k,f1:(big?984:1312)*k,gain:big?.10:.060,attack:.003});s.noise(t,big?.34:.18,{type:'bandpass',f0:6200*k,f1:big?1200:2600,q:1.1,gain:big?.42:.24,attack:.004});if(big){s.tone(t,.34,{f0:196,f1:66,gain:.42,attack:.002});for(const [f,g] of [[1568,.05],[1976,.040],[2637,.026]])s.tone(t+.02,.8,{type:'triangle',f0:f,f1:f*.996,gain:g,attack:.004})}},
 glow(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.40,{type:'bandpass',f0:1800,f1:6800,q:1.6,gain:.09,attack:.30});for(const [f,g,d] of [[784,.030,0],[988,.026,.08],[1319,.022,.16],[1568,.018,.24]])s.tone(t+d,.42-d,{type:'triangle',f0:f,f1:f*1.004,gain:g,attack:.05})},
 brush(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.46,{type:'bandpass',f0:900,f1:4200,q:1.0,gain:.30,attack:.16})},
 bloom(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.60,{type:'bandpass',f0:2600,f1:7200,q:.8,gain:.26,attack:.06});[784,988,1175,1568,1976,2349].forEach((f,i)=>{s.tone(t+i*.062,1.0,{type:'triangle',f0:f,f1:f*.998,gain:.052-.004*i,attack:.004});s.tone(t+i*.062,.5,{type:'sine',f0:f*2,f1:f*2,gain:.016,attack:.003})});s.tone(t,.5,{type:'sine',f0:196,f1:294,gain:.16,attack:.05})},
 thread(){const s=tools_();if(!s)return;const t=s.now();s.tone(t,.60,{type:'sine',f0:880,f1:2640,gain:.070,attack:.02});s.noise(t,.55,{type:'bandpass',f0:2400,f1:8200,q:1.3,gain:.20,attack:.04});for(const [f,d] of [[1568,.18],[2093,.26],[2637,.34]])s.tone(t+d,.9,{type:'triangle',f0:f,f1:f*.997,gain:.034,attack:.006})},
 drizzle(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,4.4,{type:'highpass',f0:5200,f1:4600,q:.5,gain:.055,attack:.7});s.noise(t,4.2,{type:'bandpass',f0:1500,f1:1300,q:.6,gain:.050,attack:.9})},
 chime(i=0){const s=tools_();if(!s)return;const t=s.now(),L=[1175,1319,1568,1760,1976,2349],f=L[(i*5+3)%6];s.tone(t,.9,{type:'triangle',f0:f,f1:f*.998,gain:.036,attack:.004});s.tone(t+.07,.8,{type:'sine',f0:f*1.5,f1:f*1.497,gain:.018,attack:.004})},
 rise(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.75,{type:'bandpass',f0:500,f1:2600,q:.9,gain:.22,attack:.36});for(const [f,d] of [[392,0],[494,.10],[587,.20],[784,.30]])s.tone(t+d,.75-d,{type:'triangle',f0:f,f1:f*1.003,gain:.045,attack:.12})},
 wings(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.42,{type:'bandpass',f0:420,f1:1900,q:.7,gain:.62,attack:.03});s.noise(t+.10,.36,{type:'bandpass',f0:1800,f1:600,q:.8,gain:.36,attack:.05});s.tone(t,.5,{f0:130,f1:58,gain:.34,attack:.004});for(const [f,g] of [[784,.060],[988,.052],[1175,.046],[1568,.040],[2349,.022]])s.tone(t+.02,1.5,{type:'triangle',f0:f,f1:f*.998,gain:g,attack:.008})},
 seed(){const s=tools_();if(!s)return;const t=s.now();s.tone(t,.30,{type:'sine',f0:1760,f1:880,gain:.070,attack:.003});s.tone(t+.20,.22,{f0:150,f1:70,gain:.24,attack:.003})},
 grow(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.72,{type:'bandpass',f0:300,f1:1700,q:1.0,gain:.36,attack:.30});s.tone(t,.70,{type:'triangle',f0:98,f1:220,gain:.20,attack:.18});for(let i=0;i<6;i++)s.noise(t+.06+i*.09+random()*.03,.05,{type:'bandpass',f0:900+random()*1400,f1:600,q:1.8,gain:.10,attack:.001})},
 crown(){const s=tools_();if(!s)return;const t=s.now();s.tone(t,.8,{f0:120,f1:44,gain:.42,attack:.004});s.noise(t,.9,{type:'bandpass',f0:1600,f1:6400,q:.7,gain:.34,attack:.05});for(const [f,g,d] of [[523,.060,0],[659,.054,.02],[784,.050,.04],[1047,.046,.07],[1319,.036,.10],[1568,.030,.13],[2093,.022,.17]])s.tone(t+d,2.0,{type:'triangle',f0:f,f1:f*.998,gain:g,attack:.008})}})
/* ---- the others. What a player has chosen in the room goes out with what the game tells the server of him anyway (link.js): among the five small numbers of his looks two are
   read by nobody, and the first has room to spare. So the server stays as it is. A phone that knows this file dresses his body, an older one shows him as the swordsman.
   With it she carries her bow, shoots and uses her four skills before everybody's eyes; what is hit, and how hard, the game tells as before ---- */
const MANY=[HAIR.length,EYES.length,CLOTH.length,HEAD.length,BACK.length],HIS_ALL=MANY.reduce((a,b)=>a*b),HER_ALL=HIS_ALL*BOWS.length*4,nth_=(L,k)=>max(0,L.findIndex(x=>x[0]===k))
// one number for all of it: first come the swordsmen, then the archers, then the healers. The pin in her hair is too small to be told: whoever sees her sees it
function code_(who,d){let n=0;const put=(v,k)=>{n=n*k+v};[d.hair,d.eye,d.cloth,nth_(HEAD,d.head),nth_(BACK,d.back)].forEach((v,i)=>put(v,MANY[i]));if(who==='healer')return HIS_ALL+HER_ALL+n*GLOWS.length+nth_(GLOWS,d.glow);if(who!=='archer')return n;put(nth_(BOWS,d.bow),BOWS.length);put(d.ribbon?1:0,2);put(d.quiver?1:0,2);return HIS_ALL+n}
function read_code(n){const key=n,who=n>=HIS_ALL+HER_ALL?'healer':n>=HIS_ALL?'archer':'sword',d={};if(who!=='sword')n-=HIS_ALL;if(who==='healer')n-=HER_ALL;const get=k=>{const v=n%k;n=Math.floor(n/k);return v};if(who==='healer')d.glow=GLOWS[get(GLOWS.length)][0];if(who==='archer'){d.quiver=get(2);d.ribbon=get(2);d.wing=1;d.bow=BOWS[get(BOWS.length)][0]}
 d.back=BACK[get(MANY[4])][0];d.head=HEAD[get(MANY[3])][0];d.cloth=get(MANY[2]);d.eye=get(MANY[1]);d.hair=get(MANY[0]);return n?null:{key,who,d}}
// out: [weapon, how far refined, hat, two numbers nobody reads, form of the demon]. Whoever is as the game made him says nothing new
function told(L,w){if(!w||w.who==='sword'&&plain_(w.d))return L;const n=code_(w.who,w.d),r=L.slice();r[0]=(L[0]?1:0)+2*(1+Math.floor(n/1e4));r[3]=Math.floor(n/100)%100;r[4]=n%100;return r}
// and in: the list is what the game expects again, and what he wears hangs on it
function heard_(L){if(!Array.isArray(L)||L.dress!==undefined)return;const k=L[0]>>1;L.dress=k>0?read_code((k-1)*1e4+L[3]*100+L[4]):null;if(k>0){L[0]&=1;L[3]=L[4]=0}
 // the window of the party looks at the hat only, to choose one of two small pictures of the swordsman: by that it is known whose picture it wants just now
 if(L.dress){let hat=L[2];Object.defineProperty(L,2,{configurable:true,enumerable:true,get(){asked=L;return hat},set(v){hat=v}})}}
let asked=null
passing('makeParty',()=>{},([o])=>{const own=o&&o.faces;if(typeof own!=='function')return;const her=()=>{const w=asked&&asked.dress;asked=null;if(!w)return '';const me=wish&&wish.who===w.who&&code_(wish.who,wish.d)===w.key;return me&&faceOf(now_())||(w.who==='healer'?HEALFACE:w.who==='archer'?HERFACE:'')}
 // of himself the window knows only what the game knows: here he is told how he looks
 const mine_=o.me;if(typeof mine_==='function')o.me=function(){const m=mine_.apply(this,arguments);try{if(m&&Array.isArray(m.look)&&m.look.dress===undefined&&wish&&!(wish.who==='sword'&&plain_(wish.d))){const L=told(m.look,wish);heard_(L);m.look=L}}catch(e){oops(e)}return m}
 o.faces=()=>{const F=own();asked=null;return F&&new Proxy(F,{get:(t,k)=>(k==='0'||k==='1')&&her()||t[k]})}})
passing('makeLink',r=>{const on=(k,f)=>r.listen(k,(...a)=>{try{f(...a)}catch(e){oops(e)}}),all_=L=>{for(const m of L||[])if(m)heard_(m.look)}
 // ours is asked first, before the game reads the same words
 on('add',c=>heard_(c&&c[3]));on('party',p=>{if(p){all_(p.m);all_(p.asks)}});on('list',L=>{for(const p of L||[])all_(p.m)});on('who',(k,L)=>all_(L));on('invite',v=>v&&v.from&&heard_(v.from.look))},
 ([o])=>{const own=o.me;if(typeof own==='function')o.me=function(){const m=own.apply(this,arguments);try{m.look=told(m.look,wish)}catch(e){oops(e)}return m}})
/* ---- their bodies ---- */
const BODIES=new Map()
// hers in three sizes, with the pieces that are worn; bow: is it in her hand
function hers_(d,bow){const on={};for(const [k] of EXTRA)if(d[k]&&!(k==='wing'&&d.head==='witch'))on[k]=1;if(bow)on[d.bow]=1;const k=Object.keys(on).sort().join();let L=BODIES.get(k);if(!L){const F=fars();BODIES.set(k,L=[true,F.a,F.b].map(K=>body(on,null,K)))}return L}
const KA={bow:1,free:0},PLAIN=c=>LIGHT[c]?c:'bow2'
function undress(m){noMate(m);const f=m.fit;if(!f)return;m.fit=null;for(const q of f.drop.reverse())try{q()}catch(e){oops(e)}m.form=-1;m.shape(0)}
// m: one of the others (mates.js), w: what he told, or nothing
function clothe(m,w){if((m.fit?m.fit.key:-1)===(w?w.key:-1))return;noMate(m)
 // whatever he is in the middle of ends here: a sword knows other moves than a bow
 if(m.act){try{m.rest()}catch(e){m.act=null}m.rise=0}undress(m);if(!w)return
 // the healer's body is fetched when the first of them is met; until it has come one sees the swordsman the game has made
 if(w.who==='healer'&&!here_()){heals().then(()=>{if(m.gone||!m.look||m.look.dress!==w)return;try{clothe(m,w);capped(m)}catch(e){oops(e);undress(m)}}).catch(oops);return}
 const {who,d}=w,out=m.o,bones=m.bones,g=m.g,drop=[],f=m.fit={key:w.key,who,d,drop,out,bones,U:dyes(T),layers:out.model.layers.mask,tA:{value:m.ta.clone()},tB:{value:m.tb.clone()},seen:true}
 const tone=out.tone;out.tone=function(a,b){tone.call(out,a,b);f.tA.value.copy(a);f.tB.value.copy(b)};drop.push(()=>{out.tone=tone},painted(out));colour(f.U,who,d)
 if(who==='healer'){got.nodes.forEach((n,i)=>{if(n&&bones[i]){bones[i].position.copy(n.p);bones[i].quaternion.copy(n.q)}});g.updateMatrixWorld(true);f.forms=f.bare=[1,2,3].map(body_h);const n0=bones.length,h=change_h(out,bones,f.U,f.forms[0]);drop.push(()=>{for(const b of h.made)b.parent&&b.parent.remove(b);bones.length=n0;h.skeleton.dispose&&h.skeleton.dispose()})
  f.swing=h.swing;f.balls=hairballs(h,bones);f.was=new V(1e9,0,0);f.wear=new Wear(f);bare_(m,f,new Caster({bones,g,skeleton:h.skeleton,soul:m.soul}),LIKE_H)}
 else if(who==='archer'){got.nodes.forEach((n,i)=>{if(n&&bones[i]){bones[i].position.copy(n.p);bones[i].quaternion.copy(n.q)}});g.updateMatrixWorld(true);f.forms=hers_(d,1);f.bare=hers_(d,0)
  const n0=bones.length,h=change(out,bones,f.U,null,true,f.forms[0]);drop.push(()=>{for(const b of h.made)b.parent&&b.parent.remove(b);bones.length=n0;h.skeleton.dispose&&h.skeleton.dispose()});if(d.head==='witch'||d.head==='crown')bones[96].scale.setScalar(.001)
  f.swing=h.swing;f.balls=[{b:0,o:[0,1.545,0],r:.115},{b:12,o:[0,1.30,-.055],r:.115},{b:12,o:[0,1.16,-.06],r:.120}].map(o=>({b:o.b,r:o.r,at:new V(),l:new V(...o.o).applyMatrix4(h.skeleton.boneInverses[h.skeleton.bones.indexOf(bones[o.b])])}));f.was=new V(1e9,0,0)
  f.wear=new Wear(f);bare_(m,f,new Bowman({bones,g,skeleton:h.skeleton,soul:m.soul,mask:f.layers,mat:f.wear.mat.solid}),LIKE)}
 else{his(out,f.U);f.forms=f.bare=hims_();f.wear=new Wear(f)}
 drop.push(()=>f.wear.free());f.wear.set('head',d.head);f.wear.set('back',d.back);m.form=-1;m.shape(0)}
// no sword for her: w: what her hands can do instead, like: which move of hers stands for which of the game's
function bare_(m,f,w,like){const cls=m.soul.cls,leave=w.join();m.soul.cls=f.who;f.bow=w;f.like=like;m.sword.visible=false
 // the game draws the wave of a blade for whoever strikes, and lets it be heard: not for her
 if(m.wave)m.wave.free();m.wave={frame(){},free(){}};Object.defineProperty(m,'beatAt',{configurable:true,get:()=>1,set(){}})
 const e=f.echo=echo_(m,f);f.drop.push(()=>{e.leave();leave();w.free();m.soul.cls=cls;m.sword.visible=true;m.wave=null;delete m.beatAt;if(m.act){m.act=null}})}
// what the makers of a body have put into its materials: given back when it is taken off
function painted(out){const P=[...out.model.material,...out.ink.material].map(m=>({m,f:m.onBeforeCompile,k:Object.getOwnPropertyDescriptor(m,'customProgramCacheKey'),d:m.defines})),S=[out.model,out.ink].map(m=>({m,skin:m.skeleton,at:m.bindMatrix.clone()}))
 return ()=>{for(const q of P){q.m.onBeforeCompile=q.f;if(q.k)Object.defineProperty(q.m,'customProgramCacheKey',q.k);else delete q.m.customProgramCacheKey;q.m.defines=q.d;q.m.needsUpdate=true}for(const q of S)if(q.m.skeleton!==q.skin)q.m.bind(q.skin,q.at)}}
// the winter hat of the game comes before what he has on his head
function capped(m){const o=m.fit&&m.fit.wear.on.head,w=m.miner&&m.miner.on;if(w)m.hat.visible=false;if(o)for(const q of o.m)q.visible=!w&&!(m.hat.visible&&o.k!=='glasses')}
/* ---- how she stands, walks, leaps and shoots: the words of the game (mates.js), said once more with a bow. dt: since she was thought about last ---- */
function posed(m,f,dt){const I=m.I,b=m.bones,o=m.o,s=m.soul,w=f.bow,C=got.combo,R=got.RIG,e=f.echo,rest=()=>{for(const i of m.ids){const n=got.nodes[i];if(n){b[i].quaternion.copy(n.q);b[i].position.copy(n.p)}}};o.armsBack()
 if(m.dist<14&&got.cam){const v=m.g.worldToLocal(got.cam.getWorldPosition(b2));w.eye=(f.eye||(f.eye=new V())).set(v.x,v.y-1.25,v.z).normalize()}else w.eye=null
 if(m.act&&!SHOTS[m.act])m.act=null;if(m.act){const n=m.act,M=SHOTS[n];m.at+=dt*(m.regalia.level>=2&&/^[sh]/.test(n)?1.15:1);m.age+=dt;const t=min(m.at,M.dur),yaw=m.yaw0+C.yaw(n,t);C.with(m.st,()=>C.pose(n,t,m.x,m.z,yaw,b,R,m.bq));m.g.rotation.y=yaw;m.rise=max(0,C.rise(n,t));m.g.position.set(m.x,m.y+m.rise,m.z);if(!M.dig)e.pose(n,t,m.x,m.z,yaw)
  const k=ease(m.age/m.fade);if(k<1){for(let i=0;i<R.length;i++)b[R[i]].quaternion.slerp(m.from[i],1-k);b[32].position.lerp(m.fromHip,1-k)}
  for(let i=0;i<R.length;i++)m.last[i].copy(b[R[i]].quaternion);m.lastHip.copy(b[32].position);I.yaw=yaw;I.act=true;I.drawn=true;I.loft=m.rise>.03;I.strong=true;I.beat=t;m.blade[0]=m.bq.x;m.blade[1]=m.bq.y;m.blade[2]=m.bq.z;m.blade[3]=m.bq.w}
 else{m.rise=0;I.act=I.drawn=I.loft=I.strong=false;I.beat=9;I.yaw=m.yaw;rest()}
 if(m.dart>=0){m.dart+=dt;if(m.dart>=.36||m.act)m.dart=-1}I.dart=m.dart>=0?m.dart/.36:-1;I.x=m.x;I.z=m.z;I.air=m.act?0:m.air;I.y=m.y+m.rise;I.vy=m.vy;I.speed=m.act||m.air>0?0:m.v;I.down=m.down;I.hp=m.hp
 s.frame(dt,I);m.g.rotation.y=m.act?I.yaw:s.yaw+s.spinYaw
 if(!m.act){o.wear(s,R);for(let i=0;i<R.length;i++)m.last[i].copy(b[R[i]].quaternion);m.lastHip.copy(b[32].position)}else{o.arms(s,R);C.curl(s.curl)}
 m.g.position.set(m.x,m.y+m.rise+(m.act?0:m.air),m.z);w.after(dt);o.frame(s);m.sword.position.set(s.swP[0],s.swP[1],s.swP[2]);m.sword.quaternion.set(s.swQ[0],s.swQ[1],s.swQ[2],s.swQ[3]);m.bq.copy(m.sword.quaternion)
 for(let i=s.events.length;i--;)if(/^(twirl|sheathe|draw|clink)$/.test(s.events[i].type))s.events.splice(i,1)
 if(m.hit>0){m.hit-=dt;o.flash=m.hit>0}
 const seen=w.holds(s);if(seen!==f.seen){f.seen=seen;const n=m.form;m.form=-1;m.shape(n<0?0:n)}
 // her hair, as long as one can see it move
 if(m.dist<13||!f.hung){f.hung=1;m.g.updateMatrixWorld(true);b[0].getWorldPosition(v0);if(v0.distanceToSquared(f.was)>1.4)f.swing.new=true;f.was.copy(v0);for(const q of f.balls){q.at.copy(q.l);b[q.b].localToWorld(q.at)}f.swing.step(dt,f.balls)}}
/* ---- what flies when she shoots: the same as with the hero, only that nobody is hurt by it. The arrows and the light of all who have the same kind of bow are drawn together ---- */
const CROWD={}
function crowd_(kind){let c=CROWD[kind];if(c)return c;const h=got.hero,U=dyes(T);c=CROWD[kind]={kind,tag:kind+'.',...LIGHT[kind],who:new Set(),quills:[],casts:[],glow:null,dull:false,lux:new Lux(got.scene,240)};shine_();LIT.add(()=>{if(c.glow&&c.glow.L.length)return true;for(const e of c.who)if(e.growing&&e.growing())return true;return false})
 if(GLOWS.some(g=>g[0]===kind)){Object.defineProperty(c,'fx',Object.getOwnPropertyDescriptor(Grace.prototype,'fx'));return c}
 c.mat=new T.ShaderMaterial({uniforms:{lit:h.lit,tA:AIR.a,tB:AIR.b,dHairA:U.dHairA,dHairB:U.dHairB,time:{value:0},glass:{value:0}},vertexShader:WEAR_V,fragmentShader:WEAR_F,side:T.DoubleSide})
 c.flock=new Flock(got.scene,c.mat,c.hue,170);Object.defineProperty(c,'fx',Object.getOwnPropertyDescriptor(Range.prototype,'fx'));return c}
function echo_(m,f){const heal=f.who==='healer',kind=heal?LIGHT[f.d.glow]?f.d.glow:'dawn':PLAIN(f.d.bow),e=Object.create((heal?Grace:Range).prototype),pass=k=>({configurable:true,get:()=>crowd_(kind)[k]});let c=null
 Object.defineProperties(e,{fx:pass('fx'),glow:pass('glow'),lux:pass('lux'),...(heal?{}:{flock:pass('flock'),quills:pass('quills')})})
 Object.assign(e,{echo:1,tag:kind+'.',m,g:m.g,bow:f.bow,kind,...LIGHT[kind],L:[],n:0,k:0,own:got.acts0,due:[],past:-1,gale:null,storm:null,view:0,tips:null,site:null,casts:[],calm:9,P:{x:m.x,y:m.y,z:m.z,yaw:m.yaw},S:{act:null,name:null,t:0,yaw0:0,offX:0,offZ:0,zx:0,zz:0,tgt:null,shake:0,hitStop:0,slow:0,lens:0,get targets(){return got.S.targets}},
  later(){},deal:()=>0,strike(o,at){this.burst(at,o.D,o)},
  // from further off it is quieter
  hear(k,...a){const v=.5*max(0,1-hypot(got.P.x-m.x,got.P.z-m.z)/20);if(v>.04&&got.SFX&&got.SFX.far)got.SFX.far(v,()=>(HEAR[k]||PLUCK[k])(...a))},
  here(){const P=this.P,S=this.S;P.x=m.x;P.y=m.y;P.z=m.z;P.yaw=m.act?m.yaw0:m.yaw;S.act=m.act&&m.act[0]==='k'?KA:null;S.t=m.at;S.yaw0=m.yaw0||0;S.shake=S.hitStop=S.slow=S.lens=0},
  // whom does she mean? The one who stands best in the way she looks
  start(c,s){if(!this.c)crowd_(kind).who.add(this.c=this);this.calm=0;this.name=this.S.name=c;this.here();const S=this.S,P=this.P;let best=null,top=1e9;for(const t of S.targets){if(t.respawn>0||!t.g.visible||t.hp<=0||abs(P.y-t.y)>2.35)continue;const x=t.x-P.x,z=t.z-P.z,l=hypot(x,z),a=abs(wrap(atan2(x,z)-m.yaw0));if(l<11&&a<.42&&l*(1+3*a)<top){top=l*(1+3*a);best=t}}S.tgt=best
   this.bow.start(s);this.hum=false;this.face(SHOTS[s]);if(SKILL[c])this.ready(c);this.past=-1},
  leave(){for(const o of this.L){o.q.visible=false;o.line.life=.01;o.line.t=0}this.L.length=0;for(const q of this.casts)if(q.alive)q.stop();if(this.storm&&this.storm.on)this.storm.on.stop();this.storm=null;this.due.length=0;if(this.core){this.core.life=.01;this.core=null}if(CROWD[kind])CROWD[kind].who.delete(this)}})
 if(heal)return mercy_(e,m,f,kind)
 e.hers=e.actor();f.bow.onloose=(w,a,i)=>{if(m.dist>34||!m.seen)return;w.M&&w.M.plain?e.cast(a,i):e.loose(a,i)};return e}
/* the healer among them. What she gives reaches the player of this phone too, wherever he looks: so her blessings go by a clock of their own, and not by what is drawn of her.
   While she is seen, the clock is the one of her move */
function mercy_(e,m,f,kind){const w=f.bow;Object.assign(e,{made:{},rites:[],guard:0,shared:1,T:0,s:null,sent:0,
  here(){const P=this.P,S=this.S,s=this.s;P.x=m.x;P.y=m.y;P.z=m.z;P.yaw=m.act?m.yaw0:m.yaw;S.act=s&&s[0]==='g'&&this.T<SHOTS[s].dur?KA:null;S.t=this.T;S.yaw0=m.yaw0||0;S.shake=S.hitStop=S.slow=S.lens=0},
  begins(c,s){this.s=s;this.T=0;this.sent=0;this.start(c,s);this.pal=this.S.tgt||s[0]==='g'?null:this.friend(m.yaw0,.5)},
  // how far she is, and what is due by now. Whoever stops her stops what has not come yet
  tick(dt){const s=this.s;if(!s)return;if(m.act!==s){this.s=null;return}const M=SHOTS[s];this.T=m.seen&&m.posed?max(this.T,min(m.at,this.T+.25)):this.T+dt;M.arrows.forEach((a,i)=>{if(this.T<a.loose||this.sent>>i&1)return;this.sent|=1<<i
    if(M.plain){this.here();if(m.dist<60)this.cast(a,i)}else if(m.seen&&m.dist<34)this.loose(a,i);else if(this.S.tgt)this.soon(.22,()=>{const p=this.me();this.give(a.big?GREAT_:PLAIN_,p.x,p.z,NEAR,{small:1})});else if(this.pal)this.soon(.22,()=>this.lands({only:1,big:a.big,D:UPW},new V(this.pal.x,this.pal.y+1,this.pal.z),this.pal))});if(this.T>M.dur+.4){this.s=null;if(!m.seen)try{m.rest()}catch(e){m.act=null}}},
  stirs(){return !!(this.s||this.L.length||this.due.length||this.rites.length||this.guard>0||!this.warmed||this.growing()||m.seen&&m.dist<15&&w.play>.02)},
  dark(){for(const k of ['L','R']){const c=this['h'+k];if(c)for(const q of c){q.life=.05;q.t=0}this['h'+k]=null;this['o'+k]=null}},
  leave(){for(const o of this.L)for(const q of [o.ball,o.star])if(q){q.life=.01;q.t=0}this.L.length=0;this.dark();for(const q of this.casts)if(q.alive)q.stop();this.casts=[];this.rites.length=this.due.length=0;this.guard=0;this.s=null;for(const k in this.made)this.made[k].free();this.made={};if(CROWD[kind])CROWD[kind].who.delete(this)}})
 e.hers=e.actor();crowd_(kind).who.add(e.c=e);w.onloose=()=>{};return e}
// once in every picture, after all of them have been put in their places
function crowd(dt){for(const k in CROWD){const c=CROWD[k];for(const e of c.who){if(e.tick)e.tick(dt);e.here();e.calm=e.tick?e.stirs()?0:e.calm+dt:e.m.act||e.L.length||e.storm||e.due.length?0:e.calm+dt;if(e.calm<1.2)e.frame(dt)}
  if(c.flock&&(c.flock.L.length||c.flock.mesh.visible))c.flock.frame(dt,c.glow&&!c.dull?c.glow:c.lux,c.hue);if(c.glow&&(c.glow.L.length||c.glow.mesh.visible))c.glow.frame(dt);if(c.lux.L.length||c.lux.mesh.visible)c.lux.frame(dt)}}
/* ---- one of them is made by the game (mates.js); what he does is learned from the first one, which nobody sees ---- */
function tailor(P){const own={};for(const k of ['dress','pose','free','shape','strike'])own[k]=P[k]
 P.dress=function(c){own.dress.call(this,c);try{clothe(this,c.look&&c.look.dress||null);capped(this)}catch(e){oops(e);try{undress(this)}catch(e){oops(e)}}}
 P.free=function(){this.gone=1;noMate(this);const f=this.fit;if(f)try{undress(this)}catch(e){oops(e)}own.free.call(this)}
 P.shape=function(n){const f=this.fit,was=this.form;if(!f||!f.forms){own.shape.call(this,n);if(this.form!==was)underHelmet(this,n);return}if(n===this.form)return;this.form=n;this.o.model.geometry=this.o.ink.geometry=(f.seen?f.forms:f.bare)[n];if(f.wear)for(const s in f.wear.on)for(const m of f.wear.on[s].m)for(const e of m.children)e.visible=n<2;underHelmet(this,n)}
 P.strike=function(n,yaw){if(isDig(n)){mateDigs(this,n,yaw);return}const f=this.fit,s=f&&f.echo&&f.like[n];if(!s)return own.strike.call(this,n,yaw);const was=this.act;this.dart=-1;this.keep(was?.06:/^[kg]/.test(s)?.08:.13);this.act=s;this.at=0;this.yaw0=yaw;this.air=0;got.combo.with(this.st,()=>got.combo.begin(s,this.soul.B,this.x,this.z,this.g.rotation.y));f.echo[f.echo.begins?'begins':'start'](n,s)}
 P.pose=function(dt){const f=this.fit;if(!f)return own.pose.call(this,dt);if(f.bow&&!(f.bad>3))try{posed(this,f,dt)}catch(e){f.bad=(f.bad||0)+1;oops(e)}else own.pose.call(this,dt);f.wear.frame(dt)}}
function others(r){const own={add:r.add,figure:r.figure,frame:r.frame};let known=false
 const learn=()=>{if(known)return;known=true;try{const f=own.figure.call(r,{pid:-1,name:'',lv:1,look:[0,0,0,0,0,0],x:0,z:0,yaw:0});tailor(Object.getPrototypeOf(f));f.free()}catch(e){oops(e)}}
 r.add=function(c){learn();return own.add.call(this,c)};r.figure=function(c){learn();return own.figure.call(this,c)}
 // while the loading picture covers everything, one of each kind is drawn deep under the ground: so the game does not stop for a moment when the first of them comes round the corner
 let n=0,deep=null;const warm=()=>{const on=document.body.classList.contains('loading');if(!n&&on&&W.realmCloud&&W.realmCloud.pass){n=1;learn();const P=got.P,one=(who,d)=>{const f=own.figure.call(r,{pid:-2,name:'',lv:1,look:Object.assign([0,0,0,0,0,0],{dress:{key:-2,who,d}}),x:P.x,z:P.z,yaw:0});f.y=f.floor=got.H(P.x,P.z)-50;f.dist=5;f.pose(.016);f.place();f.shade.visible=false;return f}
   deep=[one('archer',{...FRESH.archer,head:'cat',back:'fairy'}),one('sword',{...FRESH.sword,cloth:1})];const c=crowd_('bow2');c.lux.add(1,new V(P.x,-60,P.z),UPW,.1,.1,.3,c.hue,.01);c.fx}
  else if(deep){n++;if(on&&n<4)for(const f of deep)f.shape(n-1);else{for(const f of deep)f.free();deep=null}}}
 r.frame=function(raw,...a){const v=own.frame.call(this,raw,...a);if(!n||deep)try{warm()}catch(e){n=9;deep=null;oops(e)}try{crowd(min(raw,.05))}catch(e){oops(e)}return v}}
/* ---- the miner. In the mine under the mountain (mine.js) whoever swings the pick is dressed for it: shirt, dungarees, boots, gloves, neckerchief and the yellow helmet with its
   lamp come on with the first blow, and a while after the last one his own clothes are back. His own are the head and the hair, pressed under the helmet. The clothes (miner.bin, one for
   him and one for her) lie on the skeleton all of them share; the pick has a bone of its own, and both hands follow it. Others are seen in the same way ---- */
let KIT=null,kitting=null
const MINE=()=>got.field&&got.field.mine||null
function kit_(){if(KIT)return Promise.resolve(KIT);return kitting||(kitting=(async()=>{const F=W.MINEFILE;if(!F||!F.gear)throw Error('no clothes for the mine');const [b,s,r]=await Promise.all([fetch(F.gear).then(async q=>{if(!q.ok)throw Error(F.gear+' '+q.status);return new Uint8Array(await q.arrayBuffer())}),hold_(F.gearSkin),hold_(F.gearRelief)]);const K=sew_(b);K.map=s;K.relief=r;return KIT=K})().catch(e=>{kitting=null;throw e}))}
const PICK=83 // the bone of the pick comes after the ones all of them have
function sew_(p){const hl=p[0]|p[1]<<8|p[2]<<16|p[3]<<24,H=JSON.parse(new TextDecoder().decode(p.subarray(4,4+hl))),B=W.unpackDeflate(p.subarray(4+hl),H.size);let at=0
 const p16=(n,f)=>{const lo=at,hi=at+n;at+=n*2;let v=0;for(let i=0;i<n;i++){const z=B[lo+i]|B[hi+i]<<8;v=v+((z>>>1)^-(z&1))&65535;f(i,v)}},p8=(n,f)=>{let v=0;for(let i=0;i<n;i++){const z=B[at++];v=v+((z>>>1)^-(z&1))&255;f(i,v)}}
 const tris=m=>{const o=new Uint16Array(m),lo=at,hi=at+m;at+=m*2;let top=0;for(let i=0;i<m;i++){const d=B[lo+i]|B[hi+i]<<8;o[i]=top-d;if(!d)top++}return o},light=m=>{const o=new Uint16Array(m*3),v=(j,i)=>B[at+j*2*m+i]|B[at+(j*2+1)*m+i]<<8;let a=0;for(let i=0;i<m;i++){a+=v(0,i);o[i*3]=a;o[i*3+1]=a+v(1,i);o[i*3+2]=a+v(2,i)}at+=m*6;return o}
 const L=H.pieces.map(([name,kind,n,m,la,lb,lo,e])=>{const q={name,kind,n,P:new Float32Array(n*3),N:new Int8Array(n*3),U:new Uint16Array(n*2),I:new Uint8Array(n*4),S:new Uint8Array(n*4)};for(let j=0;j<3;j++)p16(n,(i,v)=>q.P[i*3+j]=lo[j]+v/65535*e);for(let j=0;j<3;j++)p8(n,(i,v)=>q.N[i*3+j]=v);for(let j=0;j<2;j++)p16(n,(i,v)=>q.U[i*2+j]=v);for(let j=0;j<4;j++)p8(n,(i,v)=>q.I[i*4+j]=v);for(let j=0;j<4;j++)p8(n,(i,v)=>q.S[i*4+j]=v);q.T=[tris(m*3),light(la),light(lb)];return q}),side=H.side
 const make=s=>{const all=[...H.sets[s].map(x=>[x,0]),...H.sets.p.map(x=>[x,1])];let n=0;const m=[0,0,0];for(const [[j]] of all){n+=L[j].n;L[j].T.forEach((t,k)=>m[k]+=t.length)}
  const P=new Float32Array(n*3),N=new Int8Array(n*4),U=new Uint16Array(n*2),I=new Uint8Array(n*4),S=new Uint8Array(n*4),G=new Uint8Array(n*4),X=m.map(k=>new Uint16Array(k)),e=[0,0,0];let o=0
  for(const [[j,M,one],pick] of all){const q=L[j],a=M||[1,0,0,0,0,1,0,0,0,0,1,0],c=[a[5]*a[10]-a[6]*a[9],a[6]*a[8]-a[4]*a[10],a[4]*a[9]-a[5]*a[8],a[2]*a[9]-a[1]*a[10],a[0]*a[10]-a[2]*a[8],a[1]*a[8]-a[0]*a[9],a[1]*a[6]-a[2]*a[5],a[2]*a[4]-a[0]*a[6],a[0]*a[5]-a[1]*a[4]],det=a[0]*c[0]+a[1]*c[1]+a[2]*c[2],s=det<0?-1:1
   for(let i=0;i<q.n;i++){const k=o+i,x=q.P[i*3],y=q.P[i*3+1],z=q.P[i*3+2],u=q.N[i*3],v=q.N[i*3+1],w=q.N[i*3+2];for(let r=0;r<3;r++)P[k*3+r]=a[r*4]*x+a[r*4+1]*y+a[r*4+2]*z+a[r*4+3];const nx=(c[0]*u+c[1]*v+c[2]*w)*s,ny=(c[3]*u+c[4]*v+c[5]*w)*s,nz=(c[6]*u+c[7]*v+c[8]*w)*s,l=127/(hypot(nx,ny,nz)||1);N[k*4]=round(nx*l);N[k*4+1]=round(ny*l);N[k*4+2]=round(nz*l);U[k*2]=q.U[i*2];U[k*2+1]=q.U[i*2+1];G[k*4]=q.kind
    if(pick||one!==undefined){I[k*4]=pick?PICK:one;S[k*4]=255}else for(let r=0;r<4;r++){const b=q.I[i*4+r],g=q.S[i*4+r];I[k*4+r]=g?s<0&&side[b]!==undefined?side[b]:s<0?other(side,b):b:0;S[k*4+r]=g}}
   q.T.forEach((t,h)=>{const O=X[h];let w=e[h];for(let i=0;i<t.length;i+=3){O[w++]=t[i]+o;O[w++]=t[s<0?i+2:i+1]+o;O[w++]=t[s<0?i+1:i+2]+o}e[h]=w});o+=q.n}
  const A={position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(N,4,true),uv:new T.BufferAttribute(U,2,true),skinIndex:new T.BufferAttribute(I,4),skinWeight:new T.BufferAttribute(S,4,true),gear:new T.BufferAttribute(G,4)}
  return X.map(x=>{const g=new T.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);g.setIndex(new T.BufferAttribute(x,1));return g})}
 return {m:make('m'),f:make('f')}}
const other=(side,b)=>{if(!side.back_){const q={};for(const k in side)q[side[k]]=+k;Object.defineProperty(side,'back_',{value:q})}const v=side.back_[b];return v===undefined?b:v}
/* how light falls on cloth, leather, metal, skin and the painted helmet: gear.x says which */
const LOOK_M=`varying vec4 vG;
vec3 lookM(vec3 c){
 float k=floor(vG.x+.5),cloth=step(k,.5)+step(5.5,k),hide=step(.5,k)*step(k,1.5),metal=step(1.5,k)*step(k,2.5),skin=step(2.5,k)*step(k,3.5),glow=step(3.5,k)*step(k,4.5),gloss=step(4.5,k)*step(k,5.5);
 float L=dot(c,vec3(.30,.59,.11)),side=gl_FrontFacing?1.:-1.,hollow=0.;vec3 V=normalize(vC-vW),n0=normalize(vN)*side,n=n0;
 {vec3 R=texture2D(relief,vUv).rgb;n=bend(n0,(R.xy-.50196)*2.*side);hollow=clamp((1.-R.z)*1.05-.08,0.,1.);}
 float d=dot(n,lit),seen=sunOn(vW+n0*.007,.0016),t=d*.5+.5-hollow*.13,a=smoothstep(.50,.565,t);a=min(a,smoothstep(.30,.72,seen));
 float deep=smoothstep(.20,.34,t),nv=max(0.,dot(n,V));
 vec3 sh=c*mix(vec3(.52,.48,.68),vec3(.74,.72,.90),smoothstep(.15,.80,L));sh=mix(sh,c*vec3(.968,.868,.812),skin);sh=mix(sh,c*vec3(.60,.52,.60),hide);
 vec3 hi=c*mix(vec3(1.10,1.07,1.03),vec3(1.04,1.03,1.01),smoothstep(.45,.85,L))*mix(vec3(.93,.93,.965),vec3(1.),smoothstep(.565,.73,t));
 vec3 o=mix(sh*mix(.82,1.,max(deep,skin)),hi,a);
 o=mix(o,c*vec3(1.03,.80,.735),skin*4.*a*(1.-a)*.30);
 float nh=max(0.,dot(n,normalize(lit+V))),fold=dot(n-n0,lit);
 o*=1.-cloth*.24*clamp(-fold*2.2,0.,1.);o+=cloth*c*.32*max(0.,fold-.04)*a;
 o+=hide*vec3(.30,.23,.15)*pow(nh,18.)*(.15+.85*a);
 vec3 rf=reflect(-V,n);float s1=.5+.5*dot(rf,normalize(lit+vec3(0.,.35,0.)));vec3 me=c*mix(vec3(.52,.52,.66),vec3(1.24,1.20,1.12),smoothstep(.42,.66,s1))+vec3(.55,.52,.45)*smoothstep(.90,.965,s1)*(.35+.65*a);o=mix(o,me*mix(.80,1.,a),metal*.86);
 o+=gloss*(vec3(.52,.47,.34)*smoothstep(.950,.985,nh)*(.2+.8*a)+c*.14*smoothstep(.55,.92,s1)*a);
 float fr=1.-max(0.,dot(n0,V)),up=.5+.5*dot(n0,normalize(lit+vec3(0.,.6,0.))),sunny=smoothstep(.42,.80,up);o+=(c*.55+.05)*smoothstep(.50,.66,fr)*sunny*(.26+.50*a)*(1.-skin*.6)*(1.-.35*smoothstep(.6,.9,L));
 o*=mix(tA,tB,a);o=mix(o,c*1.10+vec3(.12,.10,.04),glow);
 vec3 rl=vec3(0.);if(rk>.001){float f=fr*fr*(.35+.65*fr);rl=(ra*smoothstep(-.15,.75,dot(n0,rda))+rb_*smoothstep(-.15,.75,dot(n0,rdb)))*f*rk;}
 o+=vec3(1.,.76,.34)*grace*(.10+.42*smoothstep(-.2,1.,n0.y));o+=rl;return mix(o,vec3(1.,.42,.40),hurt);}
`
function gearSkin(out){const from=out.model.material[0],base=from.base_||from.onBeforeCompile,m=new T.MeshBasicMaterial({map:KIT.map,skinning:true,side:T.DoubleSide});m.extensions={derivatives:true};m.defines={RELIEF:1,MINER:1}
 m.onBeforeCompile=sh=>{base(sh);let f=sh.fragmentShader;const at='vec3 look(vec3 c,float bare){',call='diffuseColor.rgb=look(diffuseColor.rgb,0.);';sh.uniforms.relief={value:KIT.relief};if(!f.includes(at)||!f.includes(call))return;f=f.replace(at,()=>LOOK_M+at).replace(call,()=>'diffuseColor.rgb=lookM(diffuseColor.rgb);');sh.vertexShader='attribute vec4 gear;varying vec4 vG;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vG=gear;');sh.fragmentShader=f}
 m.customProgramCacheKey=()=>'miner-body';return m}
function gearInk(out){const from=out.ink.material[0],m=new T.MeshBasicMaterial({map:KIT.map,skinning:true,side:T.BackSide});m.onBeforeCompile=from.base_||from.onBeforeCompile;m.customProgramCacheKey=()=>'miner-ink';return m}
/* ---- what stays of him under the helmet: the face, the neck, and the hair pressed into the shell. Hair that hangs in a tail comes out under the brim ---- */
const HAT={c:[0,1.598,-.006],a:[.1290*.945,.1140*.945,.1470*.945],t:-5*PI/180},TAIL=[.012,-.108,-.004]
const pressed=new Map(),bared=new Map()
function headBones(order,extra){const up={};for(const [i,p] of got.van.bones)up[i]=p;for(const e of extra||[])up[e[0]]=e[1];const is=i=>{let n=0;while(i!==undefined&&n++<9){if(i===0)return true;i=up[i]}return false},H=order.map(is);return {H,N:order.indexOf(1),tail:order.map(i=>who_tail(i,extra))}}
const who_tail=(i,extra)=>!!extra&&extra===(SHAPE&&SHAPE.extra)&&i>=88&&i<=91
function press(g,B){const p=g.attributes.position;let o=pressed.get(p);if(o)return o;const n=p.count,A=new Float32Array(p.array),I=g.attributes.skinIndex.array,S=g.attributes.skinWeight.array,face=new Uint8Array(n),ix=g.index.array;for(const q of g.groups)if(q.materialIndex===1)for(let i=q.start;i<q.start+q.count;i++)face[ix[i]]=1
 const ct=cos(HAT.t),st=sin(HAT.t),[ax,ay,az]=HAT.a;for(let i=0;i<n;i++){if(face[i]||A[i*3+1]<1.50)continue;let h=0,t=0;for(let j=0;j<4;j++){const w=S[i*4+j]/255,b=I[i*4+j];if(B.H[b])h+=w;if(B.tail[b])t+=w}if(h<.5)continue
  const x=A[i*3]+TAIL[0]*t-HAT.c[0],Y=A[i*3+1]+TAIL[1]*t-HAT.c[1],Z=A[i*3+2]+TAIL[2]*t-HAT.c[2];let y=Y*ct+Z*st,z=-Y*st+Z*ct,X=x;if(y<-.030)continue
  const k=hypot(X/ax,max(0,y)/ay,z/az),in_=ease((y+.030)/.026),most=mix(1.16,1,in_);if(k<=most)continue;const m=most/k;X*=m;z*=m;if(y>0)y*=m
  A[i*3]=X+HAT.c[0]-TAIL[0]*t;A[i*3+1]=y*ct-z*st+HAT.c[1]-TAIL[1]*t;A[i*3+2]=y*st+z*ct+HAT.c[2]-TAIL[2]*t}
 pressed.set(p,o=new T.BufferAttribute(A,3));return o}
function bare_head(g,B){let o=bared.get(g);if(o)return o;const I=g.attributes.skinIndex.array,S=g.attributes.skinWeight.array,P=g.attributes.position.array,ix=g.index.array,ok=i=>{let h=0;for(let j=0;j<4;j++){const b=I[i*4+j];if(B.H[b]||b===B.N&&P[i*3+1]>1.368)h+=S[i*4+j]}return h>140},a=[];o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setAttribute('position',press(g,B))
 for(const q of g.groups){const n=a.length;for(let i=q.start;i<q.start+q.count;i+=3)if(q.materialIndex===1||P[ix[i]*3+1]>1.30&&ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))a.push(ix[i],ix[i+1],ix[i+2]);o.addGroup(n,a.length-n,q.materialIndex)}o.setIndex(new T.BufferAttribute(new Uint16Array(a),1));bared.set(g,o);return o}
/* ---- the blows. The body is told the way the shots are; the haft: how high it points (0 ahead, 90 up), how far it leans to his right, where the lower hand holds it, how far up the other one,
   and how far each elbow is swung round. These were worked out together (mine/pose), so that no wrist is bent and no forearm wrung further than a body can ---- */
const DIG=.90,LAND=.50
const digFeet=o=>({L:[{a:.03,b:.17,to:[.100,.235,.02],h:.05}],R:[{a:.12,b:.27,to:[-.115,-.175,-.70],h:.045}],...o})
Object.assign(SHOTS,{
 dig1:{dur:DIG,dig:1,keys:[kB(0,[0,-.105,.010],[.20,-.24,0],[.12,-.08,0],[.10,-.08,0],[-.24,.32,0]),
  kB(.12,[-.010,-.095,-.012],[.10,-.34,0],[.05,-.12,0],[.04,-.14,.01],[-.10,.50,0]),
  kB(.27,[-.024,-.050,-.052],[-.04,-.46,-.02],[-.06,-.18,-.01],[-.10,-.24,.03],[.06,.78,0]),
  kB(.38,[-.030,-.032,-.066],[-.08,-.50,-.03],[-.09,-.20,-.01],[-.15,-.28,.05],[.10,.86,-.01]),
  kB(.425,[-.022,-.036,-.046],[-.06,-.44,-.02],[-.07,-.17,0],[-.13,-.22,.04],[.08,.74,0]),
  kB(.465,[-.004,-.080,.024],[.12,-.24,0],[.09,-.07,0],[.06,-.06,0],[-.10,.32,0]),
  kB(LAND,[.012,-.165,.070],[.34,-.06,0],[.22,.03,0],[.20,.07,0],[-.40,.00,0]),
  kB(.56,[.012,-.158,.064],[.32,-.07,0],[.20,.02,0],[.17,.05,0],[-.36,.02,0]),
  kB(.68,[.008,-.146,.050],[.29,-.12,0],[.18,-.01,0],[.15,.01,0],[-.32,.12,0]),
  kB(DIG,[0,-.105,.010],[.20,-.24,0],[.12,-.08,0],[.10,-.08,0],[-.24,.32,0])],feet:digFeet(),go:[[0,0],[DIG,0]],cut:[[0,.2]],step:0,arrows:[]},
 dig2:{dur:DIG,dig:1,keys:[kB(0,[0,-.105,.010],[.20,-.24,0],[.12,-.08,0],[.10,-.08,0],[-.24,.32,0]),
  kB(.12,[-.014,-.100,-.010],[.12,-.42,0],[.06,-.16,0],[.05,-.18,.02],[-.12,.64,0]),
  kB(.27,[-.034,-.075,-.040],[.02,-.62,-.03],[-.02,-.24,-.02],[-.05,-.32,.06],[.00,1.02,-.02]),
  kB(.38,[-.040,-.062,-.050],[-.02,-.68,-.04],[-.05,-.26,-.02],[-.09,-.36,.08],[.04,1.12,-.03]),
  kB(.425,[-.030,-.066,-.032],[.00,-.58,-.03],[-.04,-.22,-.01],[-.08,-.28,.06],[.03,.94,-.02]),
  kB(.465,[.000,-.105,.028],[.14,-.24,0],[.09,-.05,.01],[.07,-.02,.02],[-.10,.28,0]),
  kB(LAND,[.026,-.180,.062],[.32,.06,.02],[.20,.10,.02],[.18,.16,.02],[-.36,-.18,0]),
  kB(.56,[.024,-.172,.058],[.30,.04,.02],[.18,.08,.02],[.15,.13,.02],[-.32,-.14,0]),
  kB(.68,[.014,-.150,.046],[.28,-.06,.01],[.17,.02,.01],[.14,.05,.01],[-.30,.02,0]),
  kB(DIG,[0,-.105,.010],[.20,-.24,0],[.12,-.08,0],[.10,-.08,0],[-.24,.32,0])],feet:digFeet(),go:[[0,0],[DIG,0]],cut:[[0,.2]],step:0,arrows:[]}})
const HAFT={
 dig1:{up:[[0,30],[.12,60],[.27,109.8],[.38,134.1],[.425,140.3],[.465,104.5],[LAND,.3],[.56,5.8],[.68,5.8],[.8,26.1],[DIG,30]],
  lean:[[0,9],[.12,18.9],[.27,30.4],[.38,32.3],[.425,31.3],[.465,19.3],[LAND,12.3],[.56,10.8],[.68,12.9],[.8,13.7],[DIG,9]],
  at:[[0,[.027,.923,.313]],[.12,[-.001,.983,.263]],[.27,[-.063,1.177,.269]],[.38,[-.107,1.295,.252]],[.425,[-.104,1.305,.269]],[.465,[-.043,1.2,.435]],[LAND,[-.043,.774,.499]],[.56,[-.029,.775,.447]],[.68,[-.041,.808,.416]],[.8,[-.016,.88,.366]],[DIG,[.027,.923,.313]]],
  hold:[[0,.3],[.12,.42],[.27,.44],[.38,.42],[.425,.4],[.465,.34],[LAND,.245],[.68,.245],[DIG,.3]],
  L:[[0,-2],[.12,-1],[.27,0],[.38,2],[.425,4],[.465,9],[LAND,-5],[.56,-6],[.68,-5],[.8,0],[DIG,-2]],
  R:[[0,-2],[.12,10],[.27,29],[.38,37],[.425,40],[.465,20],[LAND,-11],[.56,-13],[.68,-13],[.8,-7],[DIG,-2]]},
 dig2:{up:[[0,30],[.12,55.5],[.27,92.6],[.38,111.7],[.425,113],[.465,81],[LAND,-1.2],[.56,4.1],[.68,4.5],[.8,24.2],[DIG,30]],
  lean:[[0,9],[.12,28.2],[.27,43],[.38,54.3],[.425,55.5],[.465,37.3],[LAND,23.2],[.56,19.5],[.68,22.4],[.8,13.3],[DIG,9]],
  at:[[0,[.027,.923,.313]],[.12,[-.005,.959,.244]],[.27,[-.049,1.05,.24]],[.38,[-.092,1.121,.24]],[.425,[-.116,1.143,.278]],[.465,[-.074,1.043,.442]],[LAND,[.026,.756,.497]],[.56,[.023,.758,.448]],[.68,[.002,.807,.413]],[.8,[.002,.876,.356]],[DIG,[.027,.923,.313]]],
  hold:[[0,.3],[.12,.42],[.27,.45],[.38,.43],[.425,.41],[.465,.34],[LAND,.245],[.68,.245],[DIG,.3]],
  L:[[0,-2],[.12,-1],[.27,0],[.38,5],[.425,5],[.465,7],[LAND,8],[.56,1],[.68,-5],[.8,-2],[DIG,-2]],
  R:[[0,-2],[.12,8],[.27,27],[.38,40],[.425,42],[.465,26],[LAND,-5],[.56,-7],[.68,-8],[.8,-4],[DIG,-2]]}}
const LOW=.105,SLANT=28*PI/180,HOWHELD=['l','r','k','sl','sr'] // the lower hand, from the foot of the haft
// straight through the keys, and never past them
const run_=(K,t)=>{const n=K.length;if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=0;while(K[i+1][0]<=t)i++;const a=K[i],b=K[i+1],p=K[i-1],q=K[i+2],w=b[0]-a[0],u=(t-a[0])/w,f=(A,B,P,Q)=>{const m0=p&&(A-P)*(B-A)>0?(B-P)/(b[0]-p[0]):0,m1=q&&(B-A)*(Q-B)>0?(Q-A)/(q[0]-a[0]):0,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*A+(3*u2-2*u3)*B+(u3-2*u2+u)*w*m0+(u3-u2)*w*m1};return Array.isArray(a[1])?a[1].map((v,j)=>f(v,b[1][j],p?p[1][j]:0,q?q[1][j]:0)):f(a[1],b[1],p?p[1]:0,q?q[1]:0)}
const f0=new V(),f1=new V(),f2=new V(),f3=new V(),f4=new V(),f5=new V(),fm=new T.Matrix4(),fq=new Q()
/* ---- one who digs: the hero or somebody else ---- */
class Miner{
 // out: his body, g: the space he stands in, who: sword, archer or healer
 constructor(o){Object.assign(this,o);const {out,bones:b,g}=this,ax=got.van.axes,sex=this.who==='sword'?'m':'f';this.on=false;this.k=0;this.act=null;this.t=0;this.lod=0
  // his arms are measured as they hang at rest
  const was=got.nodes.map((n,i)=>n&&b[i]?[b[i],b[i].position.clone(),b[i].quaternion.clone()]:null);got.nodes.forEach((n,i)=>{if(was[i]){b[i].position.copy(n.p);b[i].quaternion.copy(n.q)}});g.updateMatrixWorld(true);this.L=makeArm(T,b,g,ax,true);this.R=makeArm(T,b,g,ax,false);for(const w of was)if(w){w[0].position.copy(w[1]);w[0].quaternion.copy(w[2])}g.updateMatrixWorld(true)
  const sk=out.model.skeleton,i12=sk.bones.indexOf(b[12]);this.inv12=sk.boneInverses[i12];this.chest0=new Q().setFromRotationMatrix(this.inv12)
  const pick=this.pick=new T.Bone();pick.name='pick';out.model.add(pick);pick.scale.setScalar(.0001);const S=this.skeleton=new T.Skeleton([...sk.bones.slice(0,PICK),pick],[...sk.boneInverses.slice(0,PICK),new T.Matrix4()])
  this.geo=KIT[sex];this.skin=gearSkin(out);this.line=gearInk(out);const m=this.mesh=new T.SkinnedMesh(this.geo[0],this.skin),k=this.ink=new T.SkinnedMesh(this.geo[0],this.line);m.name='miner';k.name='ink';for(const q of [m,k]){q.bind(S,out.model.bindMatrix);q.frustumCulled=false;q.layers.mask=out.model.layers.mask;q.visible=false}
  // when the picture of his shadow is taken, everything on him is dark
  Object.defineProperty(m,'material',{configurable:true,get:()=>{const q=out.model.material;return Array.isArray(q)&&q[0].isMeshDepthMaterial?q[0]:this.skin},set(){}});out.model.add(m);out.ink.add(k)
  // the lamp on the helmet: a star of light before the glass
  const l=this.flare=new T.Sprite(flare_());l.scale.setScalar(.42);l.visible=false;l.layers.mask=out.model.layers.mask;b[0].add(l);l.position.set(0,1.655,.172).applyMatrix4(sk.boneInverses[sk.bones.indexOf(b[0])]);this.from={p:new V(),q:new Q(),l:LOW,r:.3,k:0,sl:0,sr:0};this.now={p:new V(),q:new Q(),l:LOW,r:.3,k:0,sl:0,sr:0};this.age=9;this.mode='';this.grip=[0,0]}
 wear(on){if(on===this.on)return;this.on=on;this.mesh.visible=this.ink.visible=on;this.flare.visible=on;this.pick.scale.setScalar(on?1:.0001);if(on){this.mode='';this.age=9;this.k=0}}
 shape(n){this.lod=n;this.mesh.geometry=this.ink.geometry=this.geo[n]}
 chest(v,o=new V()){return this.g.worldToLocal(this.bones[12].localToWorld(o.copy(v).applyMatrix4(this.inv12)))}
 turned(v,o=new V()){this.bones[12].getWorldQuaternion(bq);this.g.getWorldQuaternion(q0).invert().multiply(bq).multiply(this.chest0);return o.copy(v).applyQuaternion(q0)}
 // where the pick wants to be: name and moment of a blow, or on his shoulder
 aim(o,name,t){const H=name&&HAFT[name];let U=f0,X=f1,P=f2;if(H){const a=run_(H.up,t)*PI/180,l=run_(H.lean,t)*PI/180;U.set(-sin(a)*sin(l),sin(a)*cos(l),cos(a));X.set(cos(l),sin(l),0);P.set(...run_(H.at,t));o.l=LOW;o.r=run_(H.hold,t);o.k=1;o.sl=run_(H.L,t)*PI/180;o.sr=run_(H.R,t)*PI/180}
  else{this.turned(f3.set(-.12,.855,-.505),U).normalize();this.turned(f3.set(.97,.18,.05),X);X.addScaledVector(U,-X.dot(U)).normalize();this.chest(f3.set(-.205,1.050,.205),P);o.l=.20;o.r=.20;o.k=0;o.sl=o.sr=0}
  f4.crossVectors(X,U);fm.makeBasis(X,U,f4);o.q.setFromRotationMatrix(fm);o.p.copy(P).addScaledVector(U,-o.l);return o}
 // after the body has been put in its pose, before the small bones are worked out. name: the blow, or nothing
 frame(dt,name,t,A){if(!this.on)return;const g=this.g;g.updateMatrixWorld(true);const mode=name?'dig':'rest';if(mode!==this.mode){this.from.p.copy(this.now.p);this.from.q.copy(this.now.q);for(const j of HOWHELD)this.from[j]=this.now[j];this.age=this.mode?0:9;this.mode=mode}this.age+=dt
  const o=this.aim(goal_,name,t),n=this.now,u=ease(this.age/(name?.16:.24));if(u<1){n.p.lerpVectors(this.from.p,o.p,u);n.q.slerpQuaternions(this.from.q,o.q,u);for(const j of HOWHELD)n[j]=mix(this.from[j],o[j],u)}else{n.p.copy(o.p);n.q.copy(o.q);for(const j of HOWHELD)n[j]=o[j]}
  this.pick.position.copy(n.p);this.pick.quaternion.copy(n.q);const U=f0.set(0,1,0).applyQuaternion(n.q),Z=f1.set(0,0,1).applyQuaternion(n.q)
  this.hand(this.R,this.bones[10],n.r,U,n.p,-1,1,name,n.sr);if(n.k>.01)this.hand(this.L,this.bones[4],n.l,U,n.p,1,n.k,name,n.sl)
  if(A&&A.curl){A.curl[0]=.80;A.curl[1]=.74;if(n.k>.01){A.curl[2]=mix(A.curl[2],.80,n.k);A.curl[3]=mix(A.curl[3],.74,n.k)}}
  this.pick.updateMatrixWorld(true)}
 // a hand on the haft: s metres from its foot, the thumb towards the head
 hand(arm,sh,s,U,foot,side,k,name,swing=0){const g=this.g,S=g.worldToLocal(sh.getWorldPosition(f2)),G=f3.copy(foot).addScaledVector(U,s),D=f4.copy(G).sub(S);
  // along the fingers: away from the shoulder, but a little lower than straight, so that the wrist stays easy
  const pole=new V(side*.62,-.72,-.42);if(!name&&side<0)pole.set(-.75,-.62,-.30);if(swing){const w=new V().copy(G).sub(S).normalize();pole.addScaledVector(w,-pole.dot(w)).normalize().multiplyScalar(cos(swing)).addScaledVector(new V().crossVectors(w,pole).normalize(),sin(swing))}
  const e=elbow_(S,G,pole,.2100,.2000+.040),d=f5.copy(G).sub(e).normalize(),a=d.clone();a.addScaledVector(U,-a.dot(U)).normalize();const p=side>0?new V().crossVectors(a,U):new V().crossVectors(U,a)
  // the haft lies a little aslant in the palm, as in any fist that swings a tool: so much less has the wrist to bend
  {const l=Math.atan2(d.dot(U),d.dot(a)),b=max(-SLANT,min(SLANT,l));a.multiplyScalar(cos(b)).addScaledVector(U,sin(b))}
  arm(new V().copy(G).addScaledVector(a,-.076).addScaledVector(p,-.021),pole,a.clone(),p,k)}
 // the point of the pick, in the world
 tip(o=new V()){return this.g.localToWorld(o.set(0,.732,.290).applyQuaternion(this.now.q).add(this.now.p))}
 free(){this.mesh.parent&&this.mesh.parent.remove(this.mesh);this.ink.parent&&this.ink.parent.remove(this.ink);this.pick.parent&&this.pick.parent.remove(this.pick);this.flare.parent&&this.flare.parent.remove(this.flare);this.skin.dispose();this.line.dispose();this.skeleton.dispose&&this.skeleton.dispose()}}
const goal_={p:new V(),q:new Q(),l:0,r:0,k:0,sl:0,sr:0}
// where the elbow comes to be when the hand is at G
function elbow_(S,G,pole,l1,l2){const D=new V().copy(G).sub(S),d=min(max(D.length(),.05),l1+l2-.002);D.normalize();const n=pole.clone().addScaledVector(D,-pole.dot(D)).normalize(),c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1);return new V().copy(S).addScaledVector(D,c*l1).addScaledVector(n,Math.sqrt(1-c*c)*l1)}
let flareM=null
function flare_(){if(flareM)return flareM;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,246,214,1)');g.addColorStop(.10,'rgba(255,232,170,.75)');g.addColorStop(.32,'rgba(255,196,96,.22)');g.addColorStop(1,'rgba(255,170,70,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.globalCompositeOperation='lighter';for(let i=0;i<4;i++){x.save();x.translate(64,64);x.rotate(i*PI/4+.2);const l=x.createLinearGradient(-60,0,60,0);l.addColorStop(0,'rgba(255,220,150,0)');l.addColorStop(.5,'rgba(255,240,205,'+(i%2?.35:.75)+')');l.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=l;x.fillRect(-60,-1.1,120,2.2);x.restore()}
 const t=new T.CanvasTexture(c);return flareM=new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.8})}
/* ---- the hero digs ---- */
const KLING={swing(){const s=tools_();if(!s)return;const t=s.now(),k=.93+random()*.14;s.noise(t,.20,{type:'bandpass',f0:420*k,f1:1500*k,q:.8,gain:.34,attack:.09})},
 strike(done){const s=tools_();if(!s)return;const t=s.now(),k=.95+random()*.10;s.tone(t,.07,{type:'triangle',f0:210*k,f1:70,gain:.62,attack:.001});s.noise(t,.05,{type:'highpass',f0:3800,f1:1600,q:.7,gain:.50,attack:.001});for(const [f,g,d] of [[1870,.120,.34],[2790,.075,.26],[4210,.045,.18],[5630,.028,.12]])s.tone(t,d,{type:'triangle',f0:f*k,f1:f*k*.992,gain:g,attack:.001});s.noise(t+.012,.16,{type:'bandpass',f0:900*k,f1:380,q:.7,gain:.30,attack:.004})},
 crumble(){const s=tools_();if(!s)return;const t=s.now();s.tone(t,.34,{f0:118,f1:42,gain:.60,attack:.003});s.noise(t,.55,{type:'lowpass',f0:1500,f1:240,q:.6,gain:.55,attack:.006});for(let i=0;i<5;i++)s.noise(t+.05+i*.055+random()*.03,.05,{type:'bandpass',f0:1300+900*random(),f1:700,q:1.6,gain:.22,attack:.002});[1568,1976,2349,3136].forEach((f,i)=>s.tone(t+.09+i*.055,.55,{type:'triangle',f0:f,f1:f*.998,gain:.060-.008*i,attack:.004}))},
 gain(rare){const s=tools_();if(!s)return;const t=s.now(),k=rare?1.26:1;for(const [f,d,g] of [[1319,0,.075],[1760,.045,.065],[2637,.09,.050]])s.tone(t+d,.32,{type:'triangle',f0:f*k,f1:f*k,gain:g,attack:.003})},
 dress(){const s=tools_();if(!s)return;const t=s.now();s.noise(t,.22,{type:'bandpass',f0:700,f1:2600,q:.9,gain:.26,attack:.05});s.tone(t+.05,.20,{type:'triangle',f0:880,f1:1320,gain:.05,attack:.02})}}
const HOLD=4.2 // how long the clothes stay on after the last blow
let me_=null // the hero as a miner
const ASFAR=8.5 // from how far he walks to a stone by himself
const dig={spent:false,far:null,want:null,node:null,n:0,hit:false,rest:9,yaw:0,x:0,z:0,near:null,look:0,name:''}
const isDig=n=>typeof n==='string'&&n.slice(0,3)==='dig'
function heroMiner(){const out=got.hero,g=got.show&&got.show.hero;if(!KIT||!out||!g||!got.bones)return null;const who=worn?worn.who:'sword';if(me_&&me_.who===who&&me_.sk===out.model.skeleton)return me_;if(me_)me_.free();me_=new Miner({out,bones:got.bones,g,who});me_.sk=out.model.skeleton;return me_}
// which body lies under the clothes just now
function headOf(who,g){const S=who==='archer'?SHAPE:who==='healer'?HEAL:null;return bare_head(g,headBones(S?S.order:got.heroIds,S?S.extra:null))}
const guise={get on(){return !!(me_&&me_.on)}}
function dressUp(on){const m=on?worn&&heroMiner():me_;if(!m||m.on===on)return;m.wear(on);capBack(on);const M=MINE(),P=got.P,b=got.bones;KLING.dress();
 // the tail of her hair comes out under the brim
 if(m.who==='archer'&&b[88]&&SHAPE){const e=SHAPE.extra.find(e=>e[0]===88),i=m.out.model.skeleton.bones.indexOf(b[0]);b[88].position.set(e[2][0]+(on?TAIL[0]:0),e[2][1]+(on?TAIL[1]:0),e[2][2]+(on?TAIL[2]:0)).applyMatrix4(m.out.model.skeleton.boneInverses[i])}
 if(M)for(let i=0;i<26;i++){const a=random()*6.28,r=.28+.22*random(),y=.15+1.6*random();M.spark(P.x+cos(a)*r,P.y+y,P.z+sin(a)*r,cos(a)*.5,.5+random()*.9,sin(a)*.5,.020+.026*random(),.35+.35*random(),i%3?[1.3,.95,.42]:[.55,.95,1.2],-.6,1)}if(M)for(let i=0;i<4;i++)M.puff(P.x+(random()-.5)*.5,P.y+.3+i*.35,P.z+(random()-.5)*.5,.42,.55,[.86,.80,.70],.34)}
// the game asks, before each frame of the fight, which blow begins
passing('makeEdges',r=>{const next=r.next;r.next=function(dt,ok,free,hit,IN){try{const n=digs(dt,ok,IN);if(n!==undefined)return n}catch(e){oops(e)}return next.apply(this,arguments)}})
function digs(dt,ok,IN){const M=MINE(),S=got.S,P=got.P;if(!M||!M.shown||!KIT){return undefined}
 const busy=S.act&&isDig(S.name);dig.rest+=busy?0:dt
 // the stone he stands before
 if(!busy&&(dig.look-=dt)<0){dig.look=.10;const free_=!S.act&&!P.down&&P.air<=0;dig.near=free_?M.near(P.x,P.z,P.yaw,2.9):null;const f=dig.near||(free_?M.near(P.x,P.z,P.yaw,ASFAR):null);dig.far=f&&(f===dig.near||placeBy(f))?f:null}
 if(busy){const t=S.t,n=dig.node;if(S.edgeMoving&&t<.30&&dig.n>1){IN.atk=IN.held=false;return undefined}
  IN.atk=IN.held=false;if(t>=DIG-.035&&n&&n.hp>0&&!S.edgeMoving&&ok)return strikeNext(n);return null}
 // the stone is broken and his finger still on the button: on to the next one, or he stands
 if(dig.spent){const f=dig.near||dig.far;if(!IN.held&&!IN.atk)dig.spent=false;else if(!(f&&f.hp>0)){IN.atk=IN.held=false;return null}}
 if(dig.want){const n=dig.want;if(!S.walk||n.hp<=0){dig.want=null;if(n.hp>0&&dig.came&&!S.act&&hypot(n.x-P.x,n.z-P.z)<3.2){if(!ok){dig.want=n;return null}IN.atk=IN.held=false;if(dig.rest>.6||n!==dig.node)dig.n=0;return strikeNext(n)}}else{IN.atk=IN.held=false;return null}}
 if((IN.atk||IN.held)&&ok&&!S.act){const n=dig.near;if(n&&n.hp>0){IN.atk=IN.held=false;if(dig.rest>.6||n!==dig.node)dig.n=0;return strikeNext(n)}
  // a few steps away: he goes there first
  const f=dig.far;if(f&&f.hp>0&&stepsTo(f)){IN.atk=IN.held=false;return null}}
 return undefined}
// a place before the stone where he can stand; nothing if there is none
function placeBy(n){const P=got.P,F=got.field,M=MINE(),a0=atan2(P.x-n.x,P.z-n.z);for(const o of [0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7]){const a=a0+o,far=(M.face?M.face(n,n.x+sin(a)*2,n.z+cos(a)*2):.8*n.k)+1.15,x=n.x+sin(a)*far,z=n.z+cos(a)*far;let ok=true;for(let i=1;i<=6&&ok;i++)ok=F.allowed(P.x+(x-P.x)*i/6,P.z+(z-P.z)*i/6);if(ok)return {x,z}}return null}
function stepsTo(n){const p=placeBy(n);if(!p)return false;dig.want=n;dig.came=false;got.S.walk={...p,stop:.30,t:0,stuck:0,most:6,then:()=>{dig.came=true}};return true}
function strikeNext(n){dig.node=n;dig.hit=false;dig.swung=false;dig.n++;dig.name=dig.n%2?'dig1':'dig2';return dig.name}
// the blow has begun: he turns to the stone and finds his distance
function digBegins(name){const S=got.S,P=got.P,n=dig.node;if(!n)return;const dx=n.x-P.x,dz=n.z-P.z,d=hypot(dx,dz)||1,y=atan2(dx,dz),far=(MINE().face?MINE().face(n,P.x,P.z):.8*n.k)+reach_()-.07;S.yawLag=wrap(S.yawLag-wrap(y-P.yaw));P.yaw=S.yaw0=y;dig.yaw=y;dig.x=n.x-dx/d*far;dig.z=n.z-dz/d*far;dig.walk=.34;dressUp(true)}
// how far before him the point of the pick comes down
let reachD=0;function reach_(){if(!reachD&&me_||!reachD&&KIT){const m=me_||heroMiner();if(m){const o=m.aim({p:new V(),q:new Q(),l:0,r:0,k:0},'dig1',LAND);reachD=o.p.z+f0.set(0,.732,.290).applyQuaternion(o.q).z}}return reachD||1.25}
function digFrame(dt){const S=got.S,P=got.P,M=MINE(),m=me_,on=S.act&&isDig(S.name);if(!m)return
 if(on&&M){dig.rest=0;const t=S.t
  if(dig.walk>0&&dt>0){const k=min(1,dt/dig.walk),x=P.x+(dig.x-P.x)*k,z=P.z+(dig.z-P.z)*k;dig.walk-=dt;if(got.field.allowed(x,z)&&hypot(x-P.x,z-P.z)<.25){P.x=x;P.z=z}}
  if(t>.36&&!dig.swung){dig.swung=true;KLING.swing()}}
 else if(m.on&&(dig.rest>HOLD||!M||!M.shown||P.down||S.act))dressUp(false)
 m.frame(dt,on?S.name:null,on?S.t:0,got.show&&got.show.soul)
 if(on&&M&&!dig.hit&&S.t>=LAND){dig.hit=true;lands(m,M)}
 if(m.on){capBack(true);m.flare.material.opacity=.62+.10*sin(performance.now()*.013)}pickButton(!!(M&&M.shown&&KIT&&(on||dig.far||dig.want)));if(M)M.focus=on?dig.node:dig.near||(m.on&&dig.node&&hypot(dig.node.x-P.x,dig.node.z-P.z)<3?dig.node:null)}
function lands(m,M){const S=got.S,P=got.P,n=dig.node;if(!n||n.hp<=0)return;const p=m.tip(f0),nx=P.x-n.x,nz=P.z-n.z,l=hypot(nx,nz)||1;const r=M.hit(n,p.x,p.y,p.z,1,nx/l,nz/l);S.shake=max(S.shake,.085);S.hitStop=max(S.hitStop,.045);KLING.strike();if(!r)return
 if(r.left===0){dig.spent=true;KLING.crumble();S.shake=max(S.shake,.15);const to=()=>f3.set(P.x,P.y+1.05,P.z);M.reward(r,to,q=>{const k=q.rare?'rosegem':'diamond';KLING.gain(q.rare);if(S.bag&&S.bag.add)try{S.bag.add(k,1)}catch(e){oops(e)}})}}
// told to the others: the way he turns to the stone, not where the stick pointed
const digTold=()=>{const l=got.S&&got.S.link;if(!l||l.digs)return;l.digs=1;const own=l.act;l.act=function(k,n,y,...a){if(k==='a'&&isDig(n)&&dig.node&&got.P)y=+atan2(dig.node.x-got.P.x,dig.node.z-got.P.z).toFixed(2);return own.call(this,k,n,y,...a)}}
passing('makeCombo',r=>{const own=r.begin;r.begin=function(n,...a){const v=own.call(this,n,...a);if(isDig(n)&&!inOthers)try{digBegins(n)}catch(e){oops(e)}return v}})
let inOthers=0
// the game has made its list of blows: two more, which hurt nobody
function digActs(){const A=got.acts;if(!A||A.dig1)return;for(const n of ['dig1','dig2'])A[n]=got.acts0[n]={segs:[['Sword_Regular_Combo',0,DIG]],rate:1,own:1,still:1,hits:[],sw:[],free:.001,fade:.10}}
// another hero, or none: the clothes go with him
function noMiner(){dig.want=null;if(!me_)return;try{dressUp(false)}catch(e){oops(e)}me_.free();me_=null;capBack(false)}
// what the game itself has put on him, and the sword on his back, are away meanwhile
let cap_=null
function capBack(on){const c=got.bones&&got.bones[0].children.find(c=>c.name==='Winter cap'),b=got.blade&&got.blade.parent;if(on){if(!cap_)cap_={c,v:c&&c.visible};if(c)c.visible=false;if(b)b.visible=false}else if(cap_){if(cap_.c)cap_.c.visible=cap_.v;if(b&&(!worn||worn.who==='sword'))b.visible=true;cap_=null}}
/* ---- and the others dig ---- */
function mateMiner(m){if(!KIT)return null;const who=m.fit?m.fit.who:'sword';let w=m.miner;if(w&&w.who===who)return w;if(w)w.free();w=m.miner=new Miner({out:m.o,bones:m.bones,g:m.g,who});w.rest=9;w.last=performance.now();if(!m.digs_){m.digs_=1;const own=m.o.frame;m.o.frame=function(A){const w=m.miner;if(w)try{mateFrame(m,w,A)}catch(e){oops(e);m.miner=null}return own.call(this,A)}}return w}
function mateDigs(m,n,yaw){const M=MINE();if(!M||!M.shown||!mateMiner(m))return;const was=m.act;m.dart=-1;m.keep(was?.06:.13);m.act=n;m.at=0;m.yaw0=yaw;m.air=0;m.miner.hit=false;got.combo.with(m.st,()=>got.combo.begin(n,m.soul.B,m.x,m.z,m.g.rotation.y))}
function mateWear(m,on,quiet){const w=m.miner;if(!w||w.on===on)return;w.wear(on);if(on)m.sword.visible=false;else{m.sword.visible=!(m.fit&&m.fit.bow);m.hat.visible=!!(m.look&&m.look[2])}capped(m);const n=m.form;m.form=-1;m.shape(n<0?0:n);const b=m.bones[88];if(w.who==='archer'&&b&&SHAPE){const e=SHAPE.extra.find(e=>e[0]===88),sk=m.o.model.skeleton;b.position.set(e[2][0]+(on?TAIL[0]:0),e[2][1]+(on?TAIL[1]:0),e[2][2]+(on?TAIL[2]:0)).applyMatrix4(sk.boneInverses[sk.bones.indexOf(m.bones[0])])}
 const M=MINE();if(M&&!quiet&&m.dist<26)for(let i=0;i<14;i++){const a=random()*6.28;M.spark(m.x+cos(a)*.35,m.y+.2+1.5*random(),m.z+sin(a)*.35,cos(a)*.5,.6+random()*.8,sin(a)*.5,.022+.024*random(),.35+.3*random(),[1.3,.95,.42],-.6,1)}}
function mateFrame(m,w,A){const now=performance.now(),gone=(now-w.last)/1000,dt=clamp(gone,.001,.2);w.last=now;const on=isDig(m.act);if(on){w.rest=0;mateWear(m,true)}else{w.rest+=gone;if(w.on&&(w.rest>HOLD||m.down))mateWear(m,false,gone>1)}if(!w.on)return;m.sword.visible=false;m.hat.visible=false;w.flare.visible=m.dist<30;w.frame(dt,on?m.act:null,on?min(m.at,DIG):0,A)
 if(on&&!w.hit&&m.at>=LAND){w.hit=true;const M=MINE();if(M&&m.dist<30){const p=w.tip(f0),n=M.near(m.x,m.z,m.yaw0,2.6);if(n){const x=m.x-n.x,z=m.z-n.z,l=hypot(x,z)||1;M.hit(n,p.x,p.y,p.z,0,x/l,z/l)}const v=.6*max(0,1-m.dist/22);if(v>.04&&got.SFX&&got.SFX.far)got.SFX.far(v,()=>KLING.strike())}}}
function noMate(m){const w=m.miner;if(!w)return;m.miner=null;if(w.on){w.on=false;m.sword.visible=!(m.fit&&m.fit.bow);m.hat.visible=!!(m.look&&m.look[2])}w.free()}
// his head alone, in the size that is drawn just now
function underHelmet(m,n){const w=m.miner;if(!w||!w.on)return;const who=w.who,o=m.o,g=o.model.geometry,k=o.ink.geometry;o.model.geometry=headOf(who,g);o.ink.geometry=k===g?o.model.geometry:headOf(who,k);w.shape(n)}
/* ---- what is written over the way in and over the way out ---- */
let boards=null
function mineSigns(dt){const S=got.S,P=S&&S.post,f=got.field,c=got.cam;if(!W.MINEFILE||!P||typeof P.sign!=='function'||!f||!c)return;if(!boards)boards=[P.sign('เหมืองเพชร','ขุดหินเพชร'),P.sign('หมู่บ้านโคมลอย','วงวาปกลับ')];const at=f.place,off=P.view&&P.view.on
 boards[0].show(dt,642.6,4.02,-3.95,at==='village'?hypot(c.position.x-642.6,c.position.z+3.95):99,at==='village'&&!off);const home=hypot(c.position.x-1800,c.position.z-30);boards[1].show(dt,1800,3.0,30,at==='mine'?home:99,at==='mine'&&!off&&home>4.6)}
/* ---- the button: a pick, while a stone is near ---- */
const pickFace={on:false,img:null,src:'',say:null}
function pickButton(on){if(on===pickFace.on)return;const P_=W.PAD,b=P_&&P_.button&&P_.button('hit'),i=b&&b.querySelector('.face img');if(!i)return;pickFace.on=on;if(on){pickFace.src=i.src;pickFace.say=b.getAttribute('aria-label');i.src=pickPic_();b.setAttribute('aria-label','ขุดหินเพชร')}else{i.src=pickFace.src;pickFace.say===null?b.removeAttribute('aria-label'):b.setAttribute('aria-label',pickFace.say)}b.classList.toggle('digs',on)}
const pickPic_=()=>W.MINEFILE&&W.MINEFILE.button||''
/* ---- the door to the mine calls: everything is made ready while the painting is still up ---- */
W.realmMiner=async M=>{await kit_();digActs();digTold();const m=heroMiner();if(!m||!got.r||!got.cam)return;m.mesh.visible=m.ink.visible=true;M.came=()=>{for(const t of [KIT.map,KIT.relief])if(got.r.initTexture)got.r.initTexture(t)};try{got.r.compile(got.scene,got.cam);M.came()}finally{m.mesh.visible=m.ink.visible=m.on}
 M.left=()=>setTimeout(()=>{const M=MINE();if(KIT&&!(M&&M.shown)&&!(me_&&me_.on)){KIT.map.dispose();KIT.relief.dispose()}},1500)}
/* ---- where the room opens. The front door (gate.js) keeps its steps: sign up, the code to keep, the name, the servers. When it asks for the name this room
   stands before its form and hands the name on to it; on the page with the servers there is a small button that opens the room again ---- */
const door=W.realmDoor,TRY='romu.dress.try',mark=v=>{try{v?localStorage.setItem(TRY,String(Date.now())):localStorage.removeItem(TRY)}catch{}},wait=ms=>new Promise(q=>setTimeout(q,ms)),$=id=>document.getElementById(id)
let room=null,later=null
addEventListener('pagehide',()=>mark(0));addEventListener('visibilitychange',()=>{if(document.hidden)mark(0)})
// while the room is open the living picture of the door rests: what it is asked to show meanwhile is shown afterwards
if(door&&typeof door.form==='function'){const form=door.form;door.form=function(w,t){if(room){later=[w,t];return}return form.call(door,w,t)}}
// and the game does not draw: there is one canvas. It looks at this each time before it draws (a guest may sign up in the middle of play)
function hush(){const R=W.realmRenew;if(!R||hush.on===R)return;hush.on=R;const d=Object.getOwnPropertyDescriptor(R,'busy');if(d&&!d.configurable)return;Object.defineProperty(R,'busy',{configurable:true,enumerable:true,get:()=>!!room||!!(d&&(d.get?d.get.call(R):d.value))})}
async function openRoom(kind){const gate=$('gate');if(room||!gate||!got.r||!got.van||!got.AL)return
 // the phone closed the page while this room was being opened a moment ago: the plain form then
 if(kind==='new'){let fell=0;try{fell=+localStorage.getItem(TRY)||0}catch{}if(fell&&Date.now()-fell<9e5){mark(0);return}}
 const me=room={kind,page:null,gone:false};mine=now_();look=clean(all[mine]?all[mine].look:kind==='new'&&all[GUEST]?all[GUEST].look:null);later=[gate.querySelector('.win'),false];hush();mark(1);gate.classList.add('drHide')
 let page=null,t=0;const bye=()=>{gate.classList.remove('drHide');mark(0)},end=()=>{if(room===me)room=null;const l=later;later=null;if(door&&l&&l[0]&&l[0].isConnected&&got.gate&&got.gate.isOpen)door.form(l[0],l[1])}
 try{page=me.page=W.realmDress=new Page({mode:kind,name:kind==='new'?'':got.gate&&got.gate.name||''});page.cover();if(door&&door.close)door.close()
  await wait(500) // the living picture has given its place on the chip back
  if(me.gone)throw Error('gone');await Promise.race([page.start(got.r),new Promise((_,no)=>t=setTimeout(()=>no(Error('too slow')),20000))]);if(me.gone)throw Error('gone')
  page.bye=bye;page.end=()=>{end();if(kind==='edit')again()};page.show();setTimeout(()=>mark(0),4000)}
 catch(e){oops(e);try{page&&page.free()}catch(e){oops(e)}bye();end()}finally{clearTimeout(t)}}
// the name goes through the form of the door, which asks the server. -> {ok, gone: when the door has gone on} or {why}
function tellDoor(v){return new Promise(done=>{const inp=$('gate-name'),win=inp&&inp.closest('.win'),go=win&&win.querySelector('.go'),NOT='ส่งชื่อไม่สำเร็จ ลองอีกครั้ง';if(!go||go.disabled){done({why:NOT});return}
  inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));const why=$('gate-name-why');if(why)why.textContent='';go.click();const t0=performance.now(),on=()=>!!$('gate-name')&&!!got.gate&&got.gate.isOpen
  const id=setInterval(()=>{const w=$('gate-name-why');if(!on()||/ยินดีต้อนรับ/.test(go.textContent)){clearInterval(id);done({ok:true,gone:(async()=>{for(let i=0;i<80&&on();i++)await wait(50)})()})}else if(w&&w.textContent){clearInterval(id);done({why:w.textContent})}else if(performance.now()-t0>25000){clearInterval(id);done({why:NOT})}},60)})}
// the picture beside the name on the page with the servers
function again(){const pic=document.querySelector('#gate .me .pic');if(pic){const f=faceOf(now_())||own_();if(f)pic.src=f}}
// the door has turned a page
function turned(){const gate=$('gate'),asks=$('gate-name');if(!gate)return
 if(asks&&!room&&!asks.dataset.dress){asks.dataset.dress='1';openRoom('new').catch(oops)}
 else if(room&&room.kind==='new'&&!asks){const p=room.page;if(!p||!p.shown)room.gone=true;else if(!p.sending)p.close()}
 const bar=gate.classList.contains('realms')&&gate.querySelector('.win .bar');if(bar&&!bar.querySelector('.drEdit')){const b=el('button',{type:'button',className:'drEdit',innerHTML:svg(ICON.cloth)+'<span>แต่งตัว</span>'});b.onclick=()=>{const go=gate.querySelector('.go');if(!go||go.disabled||/รอสัก|ยินดี/.test(go.textContent))return;openRoom('edit').catch(oops)};bar.append(b)}}
// whoever plays without an ID is called after what he is
for(const k of ['makePlate','makeHud','makeBag'])passing(k,()=>{},([o])=>{if(!o||typeof o.name!=='function')return;const own=o.name;o.name=()=>{const v=own();return v===WHO.sword&&worn&&worn.who!=='sword'&&!(got.gate&&got.gate.name)?WHO[worn.who]:v}})
passing('makeGate',r=>{got.gate=r;const inn=$('gateIn');if(!inn)return
 document.head.append(el('style',{textContent:`#gate.drHide #gateIn{visibility:hidden}
#gate.realms .bar .drEdit{position:absolute;left:9px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:5px;height:30px;padding:0 12px 0 9px;border-radius:16px;white-space:nowrap;font-weight:600;font-size:14px;line-height:1.2;color:#275b90;background:linear-gradient(#fff,#e6f3fd);box-shadow:0 0 0 1.5px #7fb0d6,0 2px 4px #35557526}#gate.realms .bar .drEdit:active{filter:brightness(.95)}#gate.realms .bar .drEdit:after{content:"";position:absolute;inset:-8px -8px}#gate.realms .bar .drEdit svg{display:block;width:17px;height:17px;fill:currentColor}#gate.realms .bar .drEdit svg .line{fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round}`}))
 new MutationObserver(turned).observe(inn,{childList:true});turned();setTimeout(()=>{new Image().src=W.WARDROBEART||'wardrobe.webp'},7000);
 // whoever is a healer has her body fetched while the front door is still open
 setTimeout(()=>{if(got.van&&!here_()&&lookOf(now_()).who==='healer')heals().catch(()=>{})},1200)},
 ([o])=>{const {enter,badge}=o;if(typeof enter==='function')o.enter=function(...a){try{world()}catch(e){oops(e)}return enter.apply(this,a)}
  if(typeof badge==='function')o.badge=function(...a){const b=badge.apply(this,a);try{const f=faceOf(now_())||own_();if(b&&f)b.pic=f}catch(e){oops(e)}return b}})
})()
