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
passing('makeAlive',(r,[a])=>{if(!got.AL){got.AL=r;got.RIG=a.R}})
passing('makeBlade',r=>{if(!got.blade)got.blade=r})
passing('fitSanta',r=>{if(!got.santa)got.santa=r})
passing('makeShow',(r,[o])=>{if(!got.show)got.show=o})
if(W.realmThrift&&W.realmThrift.watch){const own=W.realmThrift.watch;W.realmThrift.watch=function(r){got.r=r;return own.apply(this,arguments)}}
/* ---- the file of shapes ---- */
let SHAPE=null
// what is read back: 16 bit numbers in two halves, 8 bit ones, triangles counted back from the newest point
function reader(z,size){const b=W.unpackDeflate(Uint8Array.from(atob(z),c=>c.charCodeAt(0)),size);let at=0
 return {p16(n,a,k,j){const lo=at,hi=at+n;at+=n*2;let v=0;for(let i=0;i<n;i++){const z=b[lo+i]|b[hi+i]<<8;v=v+((z>>>1)^-(z&1))&65535;a[i*k+j]=v}},p8(n,a,k,j){let v=0;for(let i=0;i<n;i++){const z=b[at++];v=v+((z>>>1)^-(z&1))&255;a[i*k+j]=v}},tris(m){const o=new Uint16Array(m),lo=at,hi=at+m;at+=m*2;let top=0;for(let i=0;i<m;i++){const d=b[lo+i]|b[hi+i]<<8;o[i]=top-d;if(!d)top++}return o}}}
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
 const A={position:attr(spread(qp,n,D.lo,D.rg),3),normal:attr(new Int8Array(nr.buffer),4,true),uv:attr(uv,2,true),skinIndex:attr(si,4),skinWeight:attr(sw,4,true),tint:attr(ti,4,true),lock:attr(lk,4,true)},index=attr(ix,1),far={index:attr(lx,1),...D.lite}
 return SHAPE={A,index,far,order,items,group:D.group,nb:D.nb,tri:D.tri,extra:D.extra,bow:D.bow}}
// her body with the pieces she has on: the same points, only other stretches of the list of triangles
function body(parts,G,far){const S=open_(),K=far?S.far:S,g=G||new T.BufferGeometry();if(!G){for(const k in S.A)g.setAttribute(k,S.A[k]);g.setIndex(K.index)}g.clearGroups();const L=[[0,Math.min(...Object.values(K.group).map(v=>v[0]))]];for(const [k,[a,b]] of Object.entries(K.group).sort((x,y)=>x[1][0]-y[1][0]))if(parts[k]){const e=L[L.length-1];if(e[1]===a)e[1]=b;else L.push([a,b])}for(const [a,b] of L)g.addGroup(a*3,(b-a)*3,0);g.addGroup(K.nb*3,(K.tri-K.nb)*3,1);return g}
/* ---- hair and cloth that swing: one weight at the end of every bone ---- */
class Swing{constructor(){this.L=[];this.t=0;this.new=true}
 add(b,tip,o={}){this.L.push({b,ax:tip.clone().normalize(),len:tip.length(),rest:b.quaternion.clone(),p:new V(),q:new V(),stiff:9,drag:.10,wind:.5,fall:0,ph:this.L.length*1.7,...o})}
 step(dt,balls){this.t+=dt;const h=1/60;let n=this.new?1:Math.min(4,Math.max(1,Math.round(dt/h)));for(;n--;)for(const s of this.L){const b=s.b,par=b.parent;b.updateWorldMatrix(false,false);b.getWorldPosition(v0);par.getWorldQuaternion(q0).multiply(s.rest);v1.copy(s.ax).applyQuaternion(q0);const k=par.getWorldScale(v3).x*s.len
   if(this.new){s.p.copy(v0).addScaledVector(v1,k);s.q.copy(s.p)}
   v2.copy(s.p).sub(s.q).multiplyScalar(1-s.drag);const a=this.t*1.7+s.ph,w=s.wind*(.55+.45*Math.sin(this.t*.53+1))*.0011;v2.x+=Math.sin(a)*w*1.2+w*.5;v2.y-=s.fall*h*h;v2.z+=Math.cos(a*.77)*w;s.q.copy(s.p);s.p.add(v2)
   // back towards where the hair was drawn
   v2.copy(v0).addScaledVector(v1,k).sub(s.p);s.p.addScaledVector(v2,1-Math.exp(-s.stiff*h))
   if(balls)for(const o of balls){v2.copy(s.p).sub(o.at);const d=v2.length();if(d<o.r&&d>1e-5)s.p.addScaledVector(v2,(o.r-d)/d)}
   v2.copy(s.p).sub(v0).setLength(k);s.p.copy(v0).add(v2);v2.normalize();if(v2.dot(v1)<-.2)v2.addScaledVector(v1,1.2).normalize();q1.setFromUnitVectors(v1,v2).multiply(q0);par.getWorldQuaternion(q2).invert();b.quaternion.copy(q2.multiply(q1));b.updateMatrixWorld(true)}
  this.new=false}}
const v0=new V(),v1=new V(),v2=new V(),v3=new V(),q0=new Q(),q1=new Q(),q2=new Q()
/* ---- her own bones, and how they swing ---- */
function hang(bones,old,S){const inv=old.boneInverses.map(m=>m.clone()),list=old.bones.slice(),made=[],M=new T.Matrix4(),one=new V();if(list.length+S.extra.length!==S.order.length)throw Error('another skeleton');for(const [id,p,c] of S.extra){const b=new T.Bone(),host=bones[p],i=list.indexOf(host);b.name='b'+id;
  // no turn of its own at rest: the same way as the model
  M.copy(inv[i]).multiply(new T.Matrix4().makeTranslation(...c)).decompose(b.position,b.quaternion,one);host.add(b);bones[id]=b;list.push(b);inv.push(new T.Matrix4().makeTranslation(-c[0],-c[1],-c[2]));made.push(b)}
 const at=id=>new V(...S.extra.find(e=>e[0]===id)[2]),sw=new Swing(),put=(id,tip,o)=>sw.add(bones[id],tip.sub(at(id)),o)
 put(88,at(89),{stiff:16,drag:.09,wind:.35});put(89,at(90),{stiff:9,drag:.07,wind:.6});put(90,at(91),{stiff:6.5,drag:.06,wind:.9});put(91,new V(-.250,1.170,-.105),{stiff:5.5,drag:.06,wind:1.3})
 for(const [a,b,s] of [[92,93,1],[94,95,-1]]){put(a,at(b),{stiff:20,drag:.11,wind:.25});put(b,new V(s*.085,1.400,.080),{stiff:12,drag:.10,wind:.55})}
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
function dyes(T){const c=(r,g,b)=>({value:new T.Vector3(r,g,b)});return {dHairA:c(.560,.548,.690),dHairB:c(.750,.752,.868),dHairC:c(.672,.664,.800),dCloth:c(.135,.118,.185),dTrim:c(.80,.70,.52),dLeather:c(.38,.32,.28),dStock:c(.150,.130,.190),dOn:{value:new T.Vector4(0,0,0,0)},dGlow:{value:0},dEye:c(.35,.45,1),dEyeOn:{value:0}}}
// put the dyes into a material the hero's builder has made. If his shader is written another way one day, it stays as it is
function dye(m,key,U,girl,face){const own=m.onBeforeCompile,marks=girl||face
 m.defines=Object.assign({},m.defines,girl?{GIRL:1}:{},face?{BAKED:1}:{},face&&!girl?{MAN:1}:{})
 m.onBeforeCompile=sh=>{own(sh);let f=sh.fragmentShader;const at='vec3 look(vec3 c,float bare){',call='diffuseColor.rgb=look(diffuseColor.rgb,';if(!f.includes(at)||!f.includes(call))return
  Object.assign(sh.uniforms,U);const put=(a,b)=>{f=f.replace(a,()=>b)}
  put(at,PAINT+at);put(call,'diffuseColor.rgb=lookD(diffuseColor.rgb,')
  if(face){put('vec3 livingFace(',VISAGE+'vec3 livingFace(');put('uniform vec3 dHairA,dHairB,','uniform vec3 dHairB,');put('livingFace(diffuseColor.rgb,rest)','visage(diffuseColor.rgb,rest,vE,vK.z)')}
  if(marks){sh.vertexShader='attribute vec4 tint,lock;varying vec4 vT,vK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vT=tint;vK=lock;')
   put('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vT.rgb,vT.a);')}
  sh.fragmentShader=f}
 m.customProgramCacheKey=()=>key;m.needsUpdate=true;return m}
function inked(m,key){const own=m.onBeforeCompile;m.onBeforeCompile=sh=>{own(sh);sh.vertexShader='attribute vec4 tint;varying vec4 vT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vT=tint;');sh.fragmentShader='varying vec4 vT;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vT.rgb,vT.a);')};m.customProgramCacheKey=()=>key;m.needsUpdate=true}
/* ---- their faces, drawn by the graphics chip at whatever size they are seen: millimetres on the flat front of the face, x to the left hand, y up.
   One drawing for both; his has lower lids, stronger brows and no rose on the cheeks.
   What moves it (lids, gaze, brows, mouth, blush, tears) comes from the game's own hand, alive.js, in fxA ---- */
const VISAGE=`
uniform vec3 dHairA,dEye;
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
 vec3 h=mix(dHairA*.62,dHairA*.80,smoothstep(.2,.9,d.y));return mix(col,h,(1.-smoothstep(w-px,w+px,d.x))*.96);}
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
function his(out,ids,U){const g=graft(got.shape[0],man_(),ids.indexOf(0));dye(out.model.material[0],'dress-body',U,false,false);dye(out.model.material[1],'dress-face',U,false,true);inked(out.ink.material[1],'dress-ink');return g}
/* ---- in the world the game may give its hero another body (the bear, the winter coat): then only the head of ours is shown in it. -> is he in such a suit? ---- */
function hood(g){const h=new T.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);const p=g.attributes.position,ix=g.index.array,a=[];for(const q of g.groups){const n=a.length;for(let i=q.start;i<q.start+q.count;i+=3)if(q.materialIndex||min(p.getY(ix[i]),p.getY(ix[i+1]),p.getY(ix[i+2]))>1.37)a.push(ix[i],ix[i+1],ix[i+2]);h.addGroup(n,a.length-n,q.materialIndex)}h.setIndex(new T.BufferAttribute(new Uint16Array(a),1));return h}
function standIn(out,mine,bare,drop){let worn=out.model.geometry,crop=null;drop.push(()=>{if(crop)crop.dispose()});[out.model,out.ink].forEach((m,i)=>{let given=m.geometry;Object.defineProperty(m,'geometry',{configurable:true,enumerable:true,get:()=>given===got.shape[i]?mine():crop||(crop=hood(bare)),set(v){given=v;if(!i)worn=v}});drop.push(()=>{delete m.geometry;m.geometry=given})});return ()=>worn!==got.shape[0]}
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
const HERS_=[[.555,.535,.735],[.765,.750,.900],[.675,.660,.825]],HIS_=[[.560,.548,.690],[.750,.752,.868],[.672,.664,.800]]
const EYES=[['น้ำเงินทะเล',[.33,.52,1]],['ม่วงอเมทิสต์',[.50,.42,1]],['เขียวมรกต',[.20,.82,.52]],['ทองอำพัน',[1,.70,.22]],['แดงทับทิม',[1,.27,.36]],['ชมพูกุหลาบ',[1,.50,.74]],['ฟ้าคราม',[.24,.86,.98]],['น้ำตาลโกโก้',[.70,.45,.30]]]
// clothes: cloth, trim, leather, stockings
const CLOTH=[['ต้นฉบับ',null],['หิมะขาว',[[.80,.80,.88],[.84,.66,.36],[.44,.33,.27],[.58,.57,.70]]],['แดงกุหลาบ',[[.43,.065,.13],[.93,.74,.42],[.27,.17,.15],[.17,.075,.115]]],['น้ำเงินราชัน',[[.075,.18,.48],[.95,.86,.62],[.36,.26,.19],[.085,.12,.27]]],['เขียวพงไพร',[[.085,.27,.18],[.86,.74,.44],[.37,.25,.15],[.10,.16,.13]]],['ม่วงราตรี',[[.25,.115,.44],[.90,.80,.58],[.27,.19,.27],[.145,.09,.24]]],['ชมพูซากุระ',[[.88,.50,.63],[1,.95,.90],[.56,.36,.33],[.45,.25,.35]]],['ดำทอง',[[.075,.070,.085],[1,.77,.32],[.30,.20,.09],[.085,.075,.095]]],['ฟ้าคราม',[[.13,.47,.62],[.99,.93,.76],[.42,.31,.22],[.10,.23,.33]]]]
const HEAD=[['','ไม่สวม'],['cat','หูแมว'],['hare','หูกระต่าย'],['wreath','มงกุฎดอกไม้'],['halo','วงแหวนเทวดา'],['crown','มงกุฎทอง'],['horn','เขาปีศาจ'],['witch','หมวกแม่มด'],['glasses','แว่นกลม']]
const BACK=[['','ไม่สวม'],['angel','ปีกเทวดา'],['night','ปีกราตรี'],['fairy','ปีกผีเสื้อ']]
const BOWS=[['bow1','ธนูพงไพร'],['bow2','ธนูปีกเงิน'],['bow3','ธนูผลึกฟ้า']]
const EXTRA=[['ribbon','โบว์ผม'],['wing','ปิ่นปีก'],['quiver','กระบอกธนู']]
const WHO={sword:'นักดาบ',archer:'นักธนู'}
/* ---- what was chosen: on this device, for every ID of its own; GUEST is whoever plays without one ---- */
const KEY='romu.dress.v2',OLD='romu.dress.v1',GUEST='*',FRESH={sword:{hair:0,eye:0,cloth:0,head:'',back:''},archer:{hair:0,eye:1,cloth:0,head:'',back:'',bow:'bow2',ribbon:1,wing:1,quiver:1}}
const has=(L,k)=>L.some(x=>x[0]===k),nth=(L,i,d)=>Number.isInteger(i)&&i>=0&&i<L.length?i:d
function clean(o){o=o&&typeof o==='object'?o:{};const r={who:o.who==='archer'?'archer':'sword'};for(const w in FRESH){const a=o[w]&&typeof o[w]==='object'?o[w]:{},f=FRESH[w],b=r[w]={hair:nth(HAIR,a.hair,f.hair),eye:nth(EYES,a.eye,f.eye),cloth:nth(CLOTH,a.cloth,f.cloth),head:has(HEAD,a.head)?a.head:'',back:has(BACK,a.back)?a.back:''};if(w==='archer'){b.bow=has(BOWS,a.bow)?a.bow:f.bow;for(const [k] of EXTRA)b[k]=a[k]===0?0:1}}return r}
const read_=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
// who is signed in, as the front door has written it down
const now_=()=>{const b=read_('nine.ids');return b&&b.list&&typeof b.now==='string'&&b.now&&Object.prototype.hasOwnProperty.call(b.list,b.now)?b.now:GUEST}
const all=(()=>{const o=Object.create(null),s=read_(KEY),old=read_(OLD);if(s&&typeof s==='object'&&!Array.isArray(s)){for(const k of Object.keys(s)){const v=s[k];if(/^(\*|[a-z0-9_]{4,16})$/.test(k)&&v&&typeof v==='object')o[k]={look:clean(v.look),face:typeof v.face==='string'&&/^data:image\/[a-z]+;base64,/.test(v.face)&&v.face.length<13e4?v.face:'',at:+v.at||0}}}
 // on the first day there was one choice for the whole device: it belongs to whoever plays here now
 else if(old)o[now_()]={look:clean(old),face:'',at:Date.now()};return o})()
function store(){const ids=Object.keys(all).sort((a,b)=>all[b].at-all[a].at);for(const k of ids.splice(16))delete all[k];for(;;){try{localStorage.setItem(KEY,JSON.stringify(all));localStorage.removeItem(OLD);return}catch{let k;while(ids.length&&!all[k=ids.pop()].face);if(!k||!all[k].face)return;all[k].face=''}}}
const lookOf=id=>clean(all[id]&&all[id].look),plain_=d=>!d.hair&&!d.eye&&!d.cloth&&!d.head&&!d.back
// the small picture of an ID's hero; '' = the game's own picture of him
const faceOf=id=>{const a=all[id];if(!a||a.look.who==='sword'&&plain_(a.look.sword))return '';return a.face||(a.look.who==='archer'?HERFACE:'')}
let look=clean(null),mine=GUEST // what is being changed in the room, and whose it is
const keep=face=>{const a=all[mine]||(all[mine]={face:''});a.look=clean(look);a.at=Date.now();if(face!==undefined)a.face=face;store()}
/* ---- the choice, put into the dyes ---- */
function colour(U,who,d){const h=HAIR[d.hair][1]||(who==='archer'?HERS_:HIS_);U.dHairA.value.set(...h[0]);U.dHairB.value.set(...h[1]);U.dHairC.value.set(...h[2]);U.dEye.value.set(...EYES[d.eye][1]);U.dEyeOn.value=d.eye===0?0:1
 const c=CLOTH[d.cloth][1];if(c){U.dCloth.value.set(...c[0]);U.dTrim.value.set(...c[1]);U.dLeather.value.set(...c[2]);U.dStock.value.set(...c[3]);U.dOn.value.set(1,1,1,1)}else U.dOn.value.set(0,0,0,0)}
const HERFACE='data:image/webp;base64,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' // her small picture as she comes, for whoever has none of his own yet
/* ---- names: what the front door takes (the rule is the one in gate.js), and some to begin with ---- */
const CALL={archer:[['ไอริส','ลูน่า','มิรา','เซเลน','อาเรีย','เอลิน','ฟีน่า','ลิเลีย','ฮานะ','ยูกิ','โซเฟีย','อาริน','ลิลลี่','เรน่า','ซาช่า','นารา','เมริน','โซระ','วิเวียน','ออโรร่า','โรซาลี','คลาร่า','เฟย์','ดารา'],['แสงจันทร์','ดาวเหนือ','ปีกเงิน','ลมหนาว','หิมะแรก','รุ่งอรุณ','ใบไม้ผลิ','ฝนดาว','กุหลาบขาว']],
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
/* ---- her clothes over his bones: called for the figure on the dais and for the one in the world ---- */
function change(out,bones,U,parts,far){const S=open_(),g=body(parts,null,far),h=hang(bones,out.model.skeleton,S),sk=h.skeleton,m=out.model.material,ink=out.ink.material
 dye(m[0],'girl-body',U,true,false);dye(m[1],'girl-face',U,true,true)
 inked(ink[0],'girl-ink');inked(ink[1],'girl-ink1')
 if(!far)out.model.geometry=out.ink.geometry=g;const B=out.model.bindMatrix.clone();out.model.bind(sk,B);out.ink.bind(sk,B);return {geo:g,swing:h.swing,made:h.made,skeleton:sk}}
/* ---- one of the two on the dais ---- */
const HOLD={w:new V(.345,1.035,.105),p:new V(.35,-.75,-.55),a:new V(.80,-.10,.58),m:new V(-.58,0,.80)}
class Figure{constructor(who,sun){const N=got.nodes;this.who=who;this.layers=1<<0|1<<9;const bones=this.bones=N.map((n,i)=>{const b=new T.Bone();b.name='b'+i;b.position.copy(n.p);b.quaternion.copy(n.q);return b});N.forEach((n,i)=>n.kids.forEach(j=>bones[i].add(bones[j])))
  const ids=this.ids=got.ids.slice(),out=this.out=VAN({T,data:got.van,bones,ids,light:got.light,drop:got.drop,sun});this.tA={value:new V(1,1,1)};this.tB={value:new V(1,1,1)};this.U=dyes(T)
  this.g=new T.Group();this.g.rotation.order='YXZ';this.g.add(out.model,out.ink);this.stand=new T.Group();this.stand.add(this.g)
  if(who==='archer'){this.parts={ribbon:1,wing:1,quiver:1,bow2:1};Object.assign(this,change(out,bones,this.U,this.parts));this.armL=makeArm(T,bones,this.g,got.van.axes,true);this.armR=makeArm(T,bones,this.g,got.van.axes,false);this.draw=null;this.dw=0}
  else{this.geo=out.model.geometry=out.ink.geometry=his(out,ids,this.U);if(got.blade){const s=this.sword=new T.Group();s.scale.set(.93,1.10,.95);s.add(got.blade.clone());s.children[0].visible=true;s.traverse(m=>{m.layers.mask=this.layers});this.g.add(s)}}
  bones[0].scale.setScalar(got.bones[0].scale.x||1.22);for(const m of [out.model,out.ink])m.layers.mask=this.layers
  this.soul=new got.AL.Alive({cls:who});this.wear=new Wear(this);this.spin=0;this.eye={x:0,y:1.4,z:4,w:2.4,far:14,face:'smile'};this.bladeQ=[0,0,0,1]
  this.I={x:0,y:0,z:0,yaw:0,speed:0,air:0,vy:0,act:false,down:false,hp:1,see:[this.eye],danger:null,friend:false,talking:false,strong:false,beat:9,wind:[.9,.35],windy:.8,blade:this.bladeQ,eye:null,ground:()=>0,pose:(L,hip)=>{for(let i=0;i<got.RIG.length;i++){const q=bones[got.RIG[i]].quaternion;L[i*4]=q.x;L[i*4+1]=q.y;L[i*4+2]=q.z;L[i*4+3]=q.w}const p=bones[32].position;hip[0]=p.x;hip[1]=p.y;hip[2]=p.z}}
  if(who==='archer'){this.balls=[{b:0,o:new V(0,1.545,0),r:.098,at:new V()},{b:12,o:new V(0,1.30,-.055),r:.115,at:new V()},{b:12,o:new V(0,1.16,-.06),r:.120,at:new V()}];for(const o of this.balls){const i=out.model.skeleton.bones.indexOf(bones[o.b]);o.l=o.o.clone().applyMatrix4(out.model.skeleton.boneInverses[i])}}}
 light(a,b){this.out.tone(a,b);this.tA.value.copy(a);this.tB.value.copy(b)}
 dress(d){colour(this.U,this.who,d);this.wear.set('head',d.head);this.wear.set('back',d.back);if(this.who==='archer'){const p={[d.bow]:1};for(const [k] of EXTRA)if(d[k]&&!(k==='wing'&&d.head==='witch'))p[k]=1;this.bones[96].scale.setScalar(d.head==='witch'||d.head==='crown'?.001:1);const s=JSON.stringify(p);if(s!==this.said){this.said=s;body(p,this.geo)}}}
 // the eyes look at whoever stands before the glass
 seen(cam){v0.copy(cam.position);this.stand.updateWorldMatrix(true,false);this.stand.worldToLocal(v0);this.eye.x=v0.x;this.eye.y=v0.y;this.eye.z=v0.z}
 gaze(t){this.soul.look=this.eye;this.soul.lookT=t}
 play(k){const s=this.soul;if(k==='shoot'){this.shoot();return}s.wait=8+random()*6;if(k==='turn'||!has(EM,k)){s.stop();s.begin(k)}else{s.gest=null;s.play(k)}}
 frame(dt){const {out:o,bones:b,soul:s,I}=this;o.armsBack();for(const i of this.ids){const n=got.nodes[i];if(n){b[i].quaternion.copy(n.q);b[i].position.copy(n.p)}}
  s.frame(dt,I);o.wear(s,got.RIG);if(this.who==='archer')this.arms(dt);o.frame(s);this.g.rotation.y=s.yaw+s.spinYaw;this.g.updateMatrixWorld(true)
  if(this.sword){this.sword.position.set(s.swP[0],s.swP[1],s.swP[2]);this.sword.quaternion.set(s.swQ[0],s.swQ[1],s.swQ[2],s.swQ[3]);this.bladeQ[0]=s.swQ[0];this.bladeQ[1]=s.swQ[1];this.bladeQ[2]=s.swQ[2];this.bladeQ[3]=s.swQ[3]}
  if(this.swing){for(const q of this.balls){const h=b[q.b];q.at.copy(q.l);h.localToWorld(q.at);q.r_=q.r}this.swing.step(dt,this.balls)}this.wear.frame(dt);s.events.length=0}
 // the quiet pose for a small picture: looked at from `turn`. The next frame puts everything back
 still(turn){const {out:o,bones:b,I}=this,y=I.yaw;if(this.calm&&abs(wrap(y-this.calmY))>.3){this.calm=null;this.calmed=0}this.calmY=y;const s=this.calm||(this.calm=new got.AL.Alive({cls:this.who})),J={...I,see:[],eye:null,speed:0,windy:0,hp:1};s.wait=99;s.gest=s.emote=null;s.blink=0;s.blinkAt=99;s.look={x:I.x+sin(y+turn)*5,y:1.50,z:I.z+cos(y+turn)*5};s.lookT=9;if(!this.calmed){this.calmed=1;s.yaw=y;for(let i=0;i<24;i++)s.frame(1/30,J)}s.yaw=y;s.spinYaw=0;s.frame(1/60,J);o.armsBack();for(const i of this.ids){const n=got.nodes[i];if(n){b[i].quaternion.copy(n.q);b[i].position.copy(n.p)}}
  o.wear(s,got.RIG);if(this.who==='archer'){const d=this.draw;this.draw=null;const own=this.soul;this.soul=s;this.arms(0);this.soul=own;this.draw=d;for(const q of this.swing.L)q.b.quaternion.copy(q.rest)}o.frame(s);this.g.rotation.y=y;if(this.sword){this.sword.position.set(s.swP[0],s.swP[1],s.swP[2]);this.sword.quaternion.set(s.swQ[0],s.swQ[1],s.swQ[2],s.swQ[3])}this.g.updateMatrixWorld(true)}
 free(){this.wear.free();for(const m of [this.out.model,this.out.ink])for(const k of m.material)k.dispose();const k=this.out.model.skeleton;k.dispose&&k.dispose();if(this.arrow)this.arrow.free();this.stand.parent&&this.stand.parent.remove(this.stand)}}
const EM=[['greet'],['wave'],['dance'],['laugh'],['clap'],['joy'],['stretch']]
/* ---- the bow: held while she stands, drawn when she shows what she can do ---- */
const up_=new V(0,1,0),at_=(b,g,o=new V())=>g.worldToLocal(b.getWorldPosition(o)),through=(k,t)=>{if(t<=k[0][0])return k[0][1].clone();for(let i=1;i<k.length;i++)if(t<=k[i][0])return k[i-1][1].clone().lerp(k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1].clone()}
const HELD={a:.092,p:.008} // the string in her fingers, seen from the wrist
const SHOT={reach:.12,grab:.46,nock:.98,pull:1.06,full:1.66,loose:2.12,down:2.95,end:3.45}
// a turn about the upright axis of the figure, given to one bone
function twist(b,g,a){b.parent.getWorldQuaternion(q0);g.getWorldQuaternion(q1).invert();q0.premultiply(q1);q2.setFromAxisAngle(up_,a).premultiply(q0.clone().invert()).multiply(q0);b.quaternion.premultiply(q2);b.updateMatrixWorld(true)}
Object.assign(Figure.prototype,{
 shoot(){if(this.draw)return;const s=this.soul;s.stop();s.gest=null;s.wait=9;this.draw={t:0,shot:false};this.gazeAt=null},
 arms(dt){const b=this.bones,g=this.g,d=this.draw;g.updateMatrixWorld(true);const nock=b[97],rest=this.nockRest||(this.nockRest=nock.position.clone()),B=SHAPE.bow
  if(!this.hold){ // the middle of the grip, seen from the hand
   const i=this.out.model.skeleton.bones.indexOf(b[2]);this.hold=new V(...B.hold).applyMatrix4(this.out.model.skeleton.boneInverses[i])}
  nock.position.copy(rest);this.time=(this.time||0)+dt
  if(!d){if(this.arrow)this.arrow.g.visible=false;const w=HOLD.w.clone();w.y+=.004*sin(this.time*1.6);w.z+=.003*sin(this.time*1.1+1);this.armL(w,HOLD.p,HOLD.a,HOLD.m,1);this.soul.curl[2]=1;this.soul.curl[3]=1;this.aside();return}
  d.t+=dt;const t=d.t,S=SHOT,k=ease(t/.50)*(1-ease((t-S.down)/(S.end-S.down))),az=1.03,D=new V(sin(az),.055,cos(az)).normalize(),R=new V().crossVectors(D,up_).normalize() // R: to the right of the way the arrow goes
  this.soul.wait=5;this.soul.gest=null;this.soul.look={x:D.x*9,y:1.5+D.y*9,z:D.z*9};this.soul.lookT=.2
  const drawn=ease((t-S.pull)/(S.full-S.pull))*(t<S.loose?1:0),open=k*(.62+.38*ease((t-.5)/1.1));twist(b[23],g,-.20*open);twist(b[12],g,-.30*open);twist(b[1],g,.22*open);twist(b[0],g,.22*open)
  const shake=t>S.full&&t<S.loose?.0016*sin(t*61):0,head=at_(b[0],g).add(new V(0,.112,0)),A=head.clone().addScaledVector(D,.070).addScaledVector(R,.062).add(new V(0,-.090+shake,0)),along=D.clone(),palm=new V().crossVectors(along,up_).normalize()
  // the hand with the bow goes out along the line of the arrow: near while the arrow is put on, pushed away as she draws
  const G=A.clone().addScaledVector(D,mix(.42,.575,ease((t-S.pull)/.50))+.015*ease((t-S.loose)/.12)*(t>S.loose?1:0)),wl=G.clone().addScaledVector(along,-.070).addScaledVector(palm,-.019),w=HOLD.w.clone().lerp(wl,k);if(k<1)w.z+=.10*sin(k*PI);const al=HOLD.a.clone().lerp(along,k).normalize(),pm=HOLD.m.clone().lerp(palm,k).normalize();this.armL(w,HOLD.p.clone().lerp(new V(.2,-1,-.15),k),al,pm,1);this.soul.curl[2]=1;this.soul.curl[3]=1
  // where the string is now, and where the hand that draws it goes
  const string=g.worldToLocal(b[2].localToWorld(rest.clone())),grip=g.worldToLocal(b[2].localToWorld(this.hold.clone())),line=grip.clone().sub(A).normalize(),w0=at_(b[8],g),along2=D.clone().addScaledVector(R,.05).normalize(),palm2=new V().crossVectors(up_,along2).normalize().addScaledVector(up_,-.55).normalize(),hand=p=>p.clone().addScaledVector(along2,-HELD.a).addScaledVector(palm2,-HELD.p),quiver=new V(-.150,1.475,-.150)
  const pulled=string.clone().lerp(A,drawn),way=[[S.reach,w0],[S.grab-.04,quiver],[S.grab+.06,quiver.clone().add(new V(0,.03,0))],[.74,new V(-.215,1.56,.10)],[S.nock,hand(string)],[S.pull,hand(string)]];let wr=t<S.pull?through(way,t):hand(pulled)
  if(t>=S.loose){const u=t-S.loose,back=hand(A).addScaledVector(D,-.10).addScaledVector(R,.05).add(new V(0,.01,0));wr=through([[0,hand(A)],[.13,back],[.42,back.clone().add(new V(0,-.02,0))],[1.15,w0]],u)}
  const kr=ease((t-S.reach)/.2)*(1-ease((t-S.loose-.45)/.7)),aim=ease((t-.62)/.34),pole=new V(-.55,.55,.35).lerp(new V(0,.75,0).addScaledVector(R,.85),aim).lerp(D.clone().multiplyScalar(-.85).addScaledVector(R,.20).add(new V(0,.20,0)),ease((t-S.pull)/.42)),ar=new V(.10,-.25,-1).lerp(along2,aim).normalize(),pr=new V(.9,.35,.1).lerp(palm2,aim).normalize();this.armR(wr,pole,ar,pr,kr)
  const grasp=t<S.grab?ease((t-S.grab+.18)/.16)*.85:t<S.loose?.85:.12+.2*ease((t-S.loose)/.6);this.soul.curl[0]=mix(this.soul.curl[0],grasp,kr);this.soul.curl[1]=mix(this.soul.curl[1],grasp,kr)
  // the string: with the hand while it is drawn, singing after it is let go
  let n=string.clone();if(t>=S.nock&&t<S.loose){n=g.worldToLocal(b[8].getWorldPosition(new V())).addScaledVector(along2,HELD.a).addScaledVector(palm2,HELD.p);n=string.clone().lerp(n,ease((t-S.nock)/.05)*(t<S.pull?.0:1)+(t<S.pull?0:0));if(t>=S.pull)n=string.clone().lerp(pulled,1)}else if(t>=S.loose){const u=t-S.loose;n.addScaledVector(D,-.10*exp(-u*8)*cos(u*62))}
  g.updateMatrixWorld(true);nock.position.copy(b[2].worldToLocal(g.localToWorld(n.clone())));nock.updateMatrixWorld(true)
  d.D=D;d.nock=n;d.grip=grip;d.full=t<S.pull?0:t<S.loose?drawn:0;d.line=line;const held=g.worldToLocal(b[8].getWorldPosition(new V())).addScaledVector(ar,HELD.a).addScaledVector(pr,HELD.p)
  // the arrow: out of the quiver in her hand, on the string, away
  const a=this.arrow||(this.arrow=new Arrow(this));if(t>S.grab&&t<S.loose){const q=ease((t-.62)/.36),dir=new V(.42,-.90,.10).lerp(grip.clone().sub(n).normalize(),q).normalize();a.at(t<S.nock?held.lerp(n,ease((t-.86)/.12)):n,dir,ease((t-S.grab)/.08))}
  if(t>=S.loose&&!d.shot){d.shot=true;a.go(n.clone(),D);if(this.onshot)this.onshot(this,grip.clone(),D)}
  if(t>=S.end){this.draw=null;this.soul.lookT=0;this.soul.wait=4}},
 // her free hand hangs beside the skirt, not in it
 aside(){const b=this.bones,g=this.g,p=at_(b[8],g);if(p.y>1.06||p.y<.55)return;const y=clamp(p.y,.70,1.0),rx=mix(.262,.176,(y-.70)/.30),rz=mix(.215,.15,(y-.70)/.30),x=p.x-.004,z=p.z-.046,e=hypot(x/rx,z/rz),k=ease((1.06-p.y)/.08);if(e>=1||x>0)return;const q=new V(.004+x/max(e,.2),p.y,.046+z/max(e,.2));p.lerp(q,k);this.armR(p,null,null,null,1)}})
/* an arrow that is half light */
class Arrow{constructor(f){this.f=f;const G=[],put=(g,c,a=0)=>{const n=g.attributes.position.count,p=new Uint8Array(n*4);for(let i=0;i<n;i++){p[i*4]=c>>16;p[i*4+1]=c>>8&255;p[i*4+2]=c&255;p[i*4+3]=a}g.setAttribute('paint',new T.BufferAttribute(p,4,true));G.push(g)}
  put(new T.CylinderGeometry(.0030,.0030,.66,6).translate(0,.33,0),0x8a6a50);put(new T.ConeGeometry(.0105,.050,4).translate(0,.685,0),0xbfeaff,255);for(let i=0;i<3;i++){const g=new T.BufferGeometry(),q=[[.002,.092],[.0105,.076],[.0165,.036],[.0150,.020],[.0070,.012],[.002,.015]],p=[],n=[],ix=[];for(const s of [1,-1]){for(const [x,y] of q){p.push(x,y,s*.0004);n.push(0,0,s)}}for(let k=1;k<5;k++)ix.push(0,k+1,k,6,6+k,7+k);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(0),2));g.setIndex(ix);put(g.rotateY(i*2.0944+.5),i?0xeeecf6:0xcf6d62)}
  this.g=new T.Group();this.m=G.map(g=>{const m=new T.Mesh(g,f.wear.mat.solid);m.layers.mask=f.layers;m.frustumCulled=false;this.g.add(m);return m});this.g.visible=false;f.g.add(this.g)}
 at(p,dir,k){const g=this.g;if(g.parent!==this.f.g)this.f.g.add(g);g.visible=k>.01;g.position.copy(p);g.quaternion.setFromUnitVectors(up_,dir);g.scale.set(1,max(.01,k),1);this.fly=null}
 go(p,D){this.g.visible=false}
 free(){for(const m of this.m)m.geometry.dispose();this.g.parent&&this.g.parent.remove(this.g)}}
/* ---- the place where they stand ---- */
const SHADE=`uniform highp sampler2D sunMap;uniform mat4 sunM;uniform float sunK;float far_(vec2 u){return dot(texture2D(sunMap,u),(255./256.)/vec4(16777216.,65536.,256.,1.));}
float sunAt(vec3 p){if(sunK<.5)return 1.;vec3 q=(sunM*vec4(p,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return 1.;float s=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++)s+=step(q.z-.0012,far_(q.xy+vec2(float(x),float(y))*.0014));return s/25.;}`
const DAIS_V='varying vec3 wW,wN,wP;void main(){wP=position;vec4 w=modelMatrix*vec4(position,1.);wW=w.xyz;wN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}'
const DAIS_F=`varying vec3 wW,wN,wP;uniform sampler2D map;uniform vec3 lit,glow;uniform vec4 foot[4];uniform float kind,time,size,burst;${SHADE}
void main(){vec3 n=normalize(wN),V=normalize(cameraPosition-wW);float r=length(wP.xz),s=sunAt(wW),d=dot(n,lit)*.5+.5;vec3 c;
 if(kind<.5){c=texture2D(map,wP.xz/(2.*size)+.5).rgb;float o=1.;for(int i=0;i<4;i++){vec2 q=wW.xz-foot[i].xy;o*=1.-foot[i].w*.60*exp(-dot(q,q)*150.)-foot[i].w*.20*exp(-dot(q,q)*22.);}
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
class Lights{constructor(scene){this.L=[];this.scene=scene;const flat=new T.PlaneGeometry(1,1);this.ring=this.one(flat.clone().rotateX(-PI/2),0,[.62,.80,1]);this.column=this.one(new T.CylinderGeometry(.46,.52,2.1,40,1,true).translate(0,1.05,0),1,[.70,.82,1]);this.star=this.one(flat,2,[.70,.86,1]);this.shock=this.one(flat.clone(),0,[.75,.90,1]);this.streak=this.one(flat.clone(),3,[.72,.88,1])
  // sparks that rise round whoever has changed
  const n=44,g=new T.BufferGeometry(),p=new Float32Array(n*12),s=new Float32Array(n*16),ix=[];for(let i=0;i<n;i++){const a=[random(),random(),random(),random()];for(let k=0;k<4;k++){p.set([k%3?1:-1,k<2?-1:1,0],i*12+k*3);s.set(a,i*16+k*4)}ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('seed',new T.BufferAttribute(s,4));g.setIndex(ix)
  this.sparks=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,uniforms:{u:{value:1},hue:{value:new T.Color(1,.9,.6)}},vertexShader:'attribute vec4 seed;uniform float u;varying vec2 p;varying float f;void main(){float t=clamp((u-seed.x*.35)/.65,0.,1.),a=seed.y*6.283+t*2.2*(seed.z-.3),r=mix(.30,.62,seed.w)*(1.-.25*t);vec3 o=vec3(sin(a)*r,mix(.02,1.95,t*(.45+.55*seed.z)),cos(a)*r);vec4 v=modelViewMatrix*vec4(o,1.);v.xy+=position.xy*(.018+.034*seed.w)*sin(t*3.1416);gl_Position=projectionMatrix*v;p=position.xy;f=sin(t*3.1416);}',fragmentShader:'varying vec2 p;varying float f;uniform vec3 hue;void main(){float s=max(0.,1.-abs(p.x)*8.)*max(0.,1.-abs(p.y))+max(0.,1.-abs(p.y)*8.)*max(0.,1.-abs(p.x)),d=length(p);float a=(s+exp(-d*d*22.))*f;gl_FragColor=vec4(mix(hue,vec3(1.),exp(-d*d*30.))*a,0.);}'}));this.sparks.frustumCulled=false;this.sparks.visible=false;this.sparks.renderOrder=6;scene.add(this.sparks);this.T=[]}
 one(g,kind,hue){const m=new T.Mesh(g,fxMat(kind,hue));m.visible=false;m.frustumCulled=false;m.renderOrder=6;this.scene.add(m);return m}
 run(m,time,f){this.T=this.T.filter(x=>x.m!==m);this.T.push({m,t:0,time,f});m.visible=true}
 frame(dt){for(const x of this.T){x.t+=dt;const u=min(1,x.t/x.time);x.m.material.uniforms.u.value=u;x.f&&x.f(u,x.m);if(u>=1)x.m.visible=false}this.T=this.T.filter(x=>x.t<x.time)}
 // something new is on
 bloom(p,hue){for(const m of [this.ring,this.column,this.sparks]){m.position.set(p.x,.012,p.z);m.material.uniforms.hue.value.setRGB(...hue)}this.run(this.ring,.75,(u,m)=>m.scale.setScalar(2.3));this.run(this.column,.95);this.run(this.sparks,1.25)}
 // an arrow is away
 loose(at,D,cam){const w=new V(...D.toArray());this.shock.position.copy(at).addScaledVector(w,.12);this.shock.quaternion.setFromUnitVectors(new V(0,0,1),w);this.run(this.shock,.42,(u,m)=>m.scale.setScalar(.25+.95*u));
  const z=cam.position.clone().sub(at).normalize(),y=new V().crossVectors(z,w).normalize();z.crossVectors(w,y);const M=new M4().makeBasis(w,y,z);this.streak.quaternion.setFromRotationMatrix(M);this.run(this.streak,.38,(u,m)=>{const L=.5+5.5*ease(u*1.4);m.scale.set(L,.10*(1-u*.6),1);m.position.copy(at).addScaledVector(w,L*.5+u*3.2)});
  this.star.position.copy(at).addScaledVector(w,.1);this.run(this.star,.30,(u,m)=>{m.material.uniforms.u.value=1-u;m.quaternion.copy(cam.quaternion);m.scale.setScalar(.75+.4*u)})}
 charge(at,k,cam,t){if(this.T.some(x=>x.m===this.star))return;const m=this.star;m.visible=k>.01;if(!m.visible)return;m.position.copy(at);m.quaternion.copy(cam.quaternion);m.scale.setScalar(.10+.34*k+.03*sin(t*40)*k);m.material.uniforms.u.value=k*.85}
 free(){for(const m of [this.ring,this.column,this.star,this.shock,this.streak,this.sparks]){m.geometry.dispose();m.material.dispose()}}}
/* ---- everything that is seen in three dimensions ---- */
const FRONT={x:.06,z:.20},REAR={x:-.70,z:-.62},SIZE=1.16
class Stage{constructor(r){this.r=r;const s=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(21,1,.2,40);this.cam.layers.enable(1);this.time={value:0};this.sun={sunMap:{value:null},sunM:{value:new M4()},sunK:{value:0}};this.lit=new V(-.46,.66,.60).normalize()
  this.figs={sword:new Figure('sword',this.sun),archer:new Figure('archer',this.sun)}
  // one picture of the shade for both of them and the dais
  const N=T.NearestFilter;this.dark=new T.WebGLRenderTarget(1024,1024,{minFilter:N,magFilter:N,generateMipmaps:false,stencilBuffer:false});this.sun.sunMap.value=this.dark.texture;this.sunEye=new T.OrthographicCamera(-1.55,1.55,1.55,-1.55,0,9);this.sunEye.layers.set(9);const D=k=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,skinning:k,side:T.DoubleSide,blending:T.NoBlending});this.cast=[D(true),D(false)]
  for(const k in this.figs){const f=this.figs[k];s.add(f.stand);f.out.lit.value.copy(this.lit);f.out.wide.value=1.05}
  const u={map:{value:inlay()},lit:{value:this.lit},glow:{value:new T.Color(.45,.65,1)},foot:{value:[0,1,2,3].map(()=>new T.Vector4(0,0,0,0))},time:this.time,size:{value:SIZE},burst:{value:0},...this.sun};this.du=u
  const mat=kind=>new T.ShaderMaterial({uniforms:{...u,kind:{value:kind}},vertexShader:DAIS_V,fragmentShader:DAIS_F}),P=(...L)=>L.map(([x,y])=>new T.Vector2(x,y)),d=this.dais=new T.Group();s.add(d)
  const lathe=(k,...L)=>{const m=new T.Mesh(new T.LatheGeometry(P(...L),96),mat(k));m.material.side=T.DoubleSide;d.add(m);return m};d.add(new T.Mesh(new T.CircleGeometry(SIZE*.985,96).rotateX(-PI/2),mat(0)))
  lathe(2,[SIZE*.955,.0005],[SIZE*.962,.010],[SIZE*.975,.0150],[SIZE*.990,.0155],[SIZE*1.004,.010],[SIZE*1.010,.000],[SIZE*1.006,-.012],[SIZE*.996,-.020]);lathe(1,[SIZE*.996,-.018],[SIZE*.990,-.034],[SIZE*.990,-.125],[SIZE*1.010,-.135]);lathe(2,[SIZE*1.000,-.128],[SIZE*1.020,-.130],[SIZE*1.032,-.138],[SIZE*1.030,-.150],[SIZE*1.02,-.156]);lathe(1,[SIZE*1.02,-.155],[SIZE*1.14,-.157],[SIZE*1.15,-.166],[SIZE*1.15,-.26])
  this.drift=drift(46,this.time);s.add(this.drift);this.fx=new Lights(s);this.view={x:.0,y:.9,h:2.05,turn:0};this.now={x:0,y:.9,h:2.6,cx:.5};this.want={...this.now,h:2.05};this.zoom=1;this.old=null
  this.warm=[new V(.98,.97,1.05),new V(1.07,1.02,.965)];this.cool=[new V(.90,.91,1.01),new V(.95,.96,1.0)];this.back=new V(.75,.45,-.75).normalize();this.side=new V(-.85,.35,-.55).normalize();this.rimA=new T.Color(1.25,.92,.62);this.rimB=new T.Color(.55,.70,1.15)
  for(const k in this.figs){const f=this.figs[k];f.onshot=(f,at,D)=>{const p=f.g.localToWorld(at.clone()),w=D.clone().transformDirection(f.g.matrixWorld);this.fx.loose(p,w,this.cam)}}}
 put(who){this.who=who;for(const k in this.figs){const f=this.figs[k],p=k===who?FRONT:REAR;f.I.x=p.x;f.I.z=p.z;f.I.yaw=f.soul.yaw=this.face(p,k===who);f.spin=f.spinV=0;f.walk=null;f.shone=k===who?1:0;if(f.swing)f.swing.new=true}}
 face(p,front){const c=this.cam.position.z||6;return front?atan2(-p.x,c-p.z)-.12:atan2(.35-p.x,c-p.z)}
 // the other one comes forward, this one makes room
 swap(who){if(who===this.who)return;const a=this.figs[this.who],b=this.figs[who];this.who=who;for(const [f,p,by] of [[a,REAR,{x:-.62,z:.02}],[b,FRONT,{x:-.10,z:-.55}]]){f.draw=null;f.soul.stop();f.soul.gest=null;f.walk={way:[by,p],v:0,end:f===b};f.soul.wait=9}}
 step(f,dt,front){const I=f.I;f.spin+=(f.spinV||0)*dt;f.spinV=(f.spinV||0)*exp(-dt*3.2);if(f.walk){f.spin=wrap(f.spin)*exp(-dt*9);const w=f.walk,to=w.way[0],dx=to.x-I.x,dz=to.z-I.z,d=hypot(dx,dz),last=w.way.length===1,top=front?1.9:1.55;w.v=min(top,w.v+dt*7,last?.25+d*4.6:9);if(d<(last?.018:.16)){w.way.shift();if(!w.way.length){f.walk=null;I.speed=0;I.yaw=this.face(I,front);if(w.end)f.gaze(4);if(w.then)w.then()}}else{const y=atan2(dx,dz);I.yaw+=wrap(y-I.yaw)*(1-exp(-dt*16));I.x+=sin(y)*w.v*dt;I.z+=cos(y)*w.v*dt;I.speed=w.v}}
  f.shone=mix(f.shone??1,front?1:0,1-exp(-dt*5));f.g.position.set(I.x,0,I.z);const s=sin(f.spin),c=cos(f.spin);f.stand.rotation.y=f.spin;f.stand.position.set(I.x-(I.x*c+I.z*s),0,I.z-(-I.x*s+I.z*c));f.seen(this.cam);f.frame(dt)
  v0.copy(this.cool[0]).lerp(this.warm[0],f.shone);v1.copy(this.cool[1]).lerp(this.warm[1],f.shone);f.light(v0,v1);f.stand.visible=front||!!f.walk||this.now.h>1.30;f.out.rim(mix(.42,.62,f.shone),this.back,this.rimA,this.side,this.rimB)}
 shadow(){const r=this.r,L=this.sunEye,c=new V(-.18,.80,-.05);L.position.copy(c).addScaledVector(this.lit,4);L.up.set(0,1,0);L.lookAt(c);L.updateMatrixWorld(true);L.updateProjectionMatrix();this.sun.sunM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(L.projectionMatrix).multiply(L.matrixWorldInverse);this.sun.sunK.value=0
  const auto=r.autoClear,t=r.getRenderTarget(),a=r.getClearAlpha();r.getClearColor(was_);r.setRenderTarget(this.dark);r.setClearColor(0xffffff,1);r.clear();r.autoClear=false
  for(const k in this.figs){const f=this.figs[k],m=f.out.model,d=m.material;m.material=[this.cast[0],this.cast[0]];r.render(m,L);m.material=d;for(const s in f.wear.on)for(const q of f.wear.on[s].m){if(f.wear.on[s].k==='fairy'||f.wear.on[s].k==='halo')continue;const d=q.material;q.material=this.cast[1];r.render(q,L);q.material=d}if(f.sword)f.sword.traverse(q=>{if(q.isMesh&&q.name!=='ink'){const d=q.material;q.material=this.cast[1];r.render(q,L);q.material=d}})}
  r.setRenderTarget(t);r.setClearColor(was_,a);r.autoClear=auto;this.sun.sunK.value=1}
 // where the lens stands: `free` is the part of the page that is not covered, from 0 to 1
 lens(dt,w,h,free){const n=this.now,q=this.want,k=1-exp(-dt*5.5);for(const i of ['x','y','h'])n[i]+=(q[i]-n[i])*k;const cx=(free[0]+free[1])/2;n.cx+=(cx-n.cx)*(this.old?k:1);const c=this.cam,H=n.h/this.zoom,wide=(free[1]-free[0])*w/h,need=max(H,(q.w||0)/max(.2,wide));const d=need/2/Math.tan(c.fov*PI/360);c.aspect=w/h;const y=n.y+(need-n.h)*.12*(n.h>1.5?1:0);c.position.set(n.x*.4,y+.10*d*.16+.05,d);c.lookAt(n.x,y,0);c.setViewOffset(w,h,(.5-n.cx)*w,0,w,h);c.updateProjectionMatrix();c.updateMatrixWorld(true);this.old=1}
 frame(dt,w,h,free){this.time.value+=dt;if(this.follow){this.figs[this.who].bones[0].getWorldPosition(v0);this.want.x=v0.x}this.lens(dt,w,h,free);let i=0;for(const k in this.figs){const f=this.figs[k];this.step(f,dt,k===this.who);for(const q of [0,1]){const b=f.bones[q?26:30];const e=this.du.foot.value[i++];if(b){b.getWorldPosition(v0);e.set(v0.x,v0.z,0,clamp(1-(v0.y-.09)*7))}}f.out.screen.value.set(w*this.r.getPixelRatio(),h*this.r.getPixelRatio()).multiplyScalar(1/ (this.r.getPixelRatio()>1.5?1.35:1))}
  if(got.hero){got.hero.screen.value.set(w,h)}
  this.du.burst.value*=exp(-dt*2.6);const a=this.figs.archer,d=a.draw;if(d&&d.grip)this.fx.charge(a.g.localToWorld(d.grip.clone().addScaledVector(d.D,.10)),d.full,this.cam,this.time.value);else if(!this.fx.T.some(x=>x.m===this.fx.star))this.fx.star.visible=false;this.fx.frame(dt)}
 render(){const r=this.r;this.shadow();r.setRenderTarget(null);r.getClearColor(was_);const a=r.getClearAlpha(),auto=r.autoClear;r.autoClear=true;r.setClearColor(0x000000,0);r.setScissorTest(false);r.render(this.scene,this.cam);r.setClearColor(was_,a);r.autoClear=auto}
 bloom(hue){const f=this.figs[this.who];this.fx.bloom(f.I,hue);this.du.burst.value=1;this.du.glow.value.setRGB(...hue)}
 free(){for(const k in this.figs)this.figs[k].free();this.fx.free();this.dais.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});this.du.map.value.dispose();this.drift.geometry.dispose();this.drift.material.dispose();this.dark.dispose();for(const m of this.cast)m.dispose()}}
const was_=new T.Color()
/* ---- small pictures for the window, taken by the same lens ---- */
class Snap{constructor(stage){this.s=stage;this.r=stage.r;this.cam=new T.PerspectiveCamera(20,1,.1,30);this.L=[];this.u={lit:{value:new V(-.45,.62,.64).normalize()},tA:{value:new V(1,1,1)},tB:{value:new V(1.05,1.02,.98)},dHairA:{value:new V(.45,.42,.62)},dHairB:{value:new V(.74,.72,.90)},time:{value:.6},glass:{value:0}};this.mat=new T.ShaderMaterial({uniforms:this.u,vertexShader:WEAR_V,fragmentShader:WEAR_F,side:T.DoubleSide});this.edge=stage.figs.archer.out.edge}
 ask(f){this.L.push(f)}
 forget(tag){this.L=this.L.filter(f=>f.tag!==tag)}
 // one in a frame, so that nothing stutters
 tick(){const f=this.L.shift();if(f)f()}
 shoot(cv,what){const r=this.r,k=r.getPixelRatio(),e=r.domElement,w=min(cv.width,e.width),h=min(cv.height,e.height),c=this.cam;c.aspect=w/h;c.updateProjectionMatrix();c.updateMatrixWorld(true);r.getClearColor(was_);const a=r.getClearAlpha(),auto=r.autoClear,vp=r.getViewport(new T.Vector4());r.setRenderTarget(null);r.autoClear=true;r.setClearColor(0,0);r.setViewport(0,0,w/k,h/k);r.setScissor(0,0,w/k,h/k);r.setScissorTest(true);r.render(what,c);const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.drawImage(e,0,e.height-h,w,h,0,0,cv.width,cv.height);r.setScissorTest(false);r.setViewport(vp);r.setClearColor(was_,a);r.autoClear=auto}
 // a person: how high the middle of the picture lies, how much of him is on it
 person(cv,f,{y=1.50,h=.56,turn=.30,x=0}={}){f.still(turn);const c=this.cam,a=f.g.rotation.y+f.spin+turn,d=h/2/Math.tan(c.fov*PI/360);f.stand.updateMatrixWorld(true);const p=f.g.getWorldPosition(new V());c.position.set(p.x+sin(a)*d+cos(a)*x,y+.05*d,p.z+cos(a)*d-sin(a)*x);c.lookAt(p.x+cos(a)*x,y,p.z-sin(a)*x);const o=f.out,l=o.lit.value.clone(),K=this.s.sun.sunK.value;o.lit.value.set(sin(a-.70)*.74,.62,cos(a-.70)*.74).normalize();this.s.sun.sunK.value=0;o.rim(.5,v2.set(sin(a+2.4),.5,cos(a+2.4)),this.s.rimB,v3.set(sin(a-2.2),.4,cos(a-2.2)),this.s.rimB);f.light(this.s.warm[0],this.s.warm[1]);const sw=f.out.screen.value.clone();f.out.screen.value.set(cv.width*.8,cv.height*.8);const vis=f.stand.visible;f.stand.visible=true;this.shoot(cv,f.stand);f.stand.visible=vis;f.out.screen.value.copy(sw);o.lit.value.copy(l);this.s.sun.sunK.value=K}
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
 sword:'<path d="M26 3l3 3-14 16-5 1 1-5z"/><path d="M7 17l8 8M9.500 22.500L4 28" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>',dice:'<path d="M16 3l11 6v14l-11 6L5 23V9z"/><path d="M5 9l11 6 11-6M16 15v14" class="line"/><circle cx="16" cy="8.800" r="1.700" class="cut"/><circle cx="9" cy="16" r="1.600" class="cut"/><circle cx="12" cy="22.500" r="1.600" class="cut"/><circle cx="21.500" cy="19" r="1.600" class="cut"/>',undo:'<path d="M9 5v7h7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.500 11.500A9.500 9.500 0 1 1 7 19" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>',pose:'<circle cx="16" cy="6.500" r="3.800"/><path d="M5 9l7 5.500V21l-3 8M27 6l-7 8.500V21l4 8M12 14.500h8V21h-8z" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>',zoom:'<circle cx="14" cy="14" r="8.500" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20.500 20.500L28 28M10.500 14h7M14 10.500v7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',none:'<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M8.500 23.500l15-15" stroke="currentColor" stroke-width="2.600"/>',tick:'<path d="M6 17l7 7L26 9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'}
const TABS=[['hair','สีผม'],['eye','ดวงตา'],['cloth','สีชุด'],['head','เครื่องประดับ'],['back','ปีก'],['bow','คันธนู']]
// what the lens looks at while something is chosen: height, how much is seen, which way the figure stands
const VIEW={all:{y:.742,h:2.36,turn:0,w:1.9},hair:{y:1.47,h:.86,turn:-.12},eye:{y:1.500,h:.50,turn:0},cloth:{y:1.02,h:1.55,turn:0},head:{y:1.625,h:.98,turn:-.18},back:{y:1.12,h:1.62,turn:2.75},bow:{y:.98,h:1.62,turn:-.35}}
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
#dress .drName{position:absolute;left:calc(14u + var(--dl));top:10u;height:38u;display:flex;align-items:center;gap:8u;color:#fff;font-size:22u;line-height:1.2;filter:drop-shadow(0 2u 3u #16306066)}
#dress .drName b{font-weight:600;-webkit-text-stroke:5u #1c3f86;paint-order:stroke fill;letter-spacing:.2u}
#dress .drName:before,#dress .drName:after{content:"";width:26u;height:2.5u;border-radius:2u;background:linear-gradient(90deg,#ffe7a600,#f6c75a)}#dress .drName:after{transform:scaleX(-1)}
#dress .drWho{position:absolute;left:calc(14u + var(--dl));top:58u;bottom:16u;width:112u;display:flex;flex-direction:column;gap:12u;justify-content:center}
#dress .drWho button{position:relative;height:132u;border-radius:16u;background:linear-gradient(180deg,#f9fbff,#d9e6fb);box-shadow:0 0 0 1.5u #7fa3dd,0 0 0 4u #ffffffd9,0 5u 12u 2u #1c376a4d;overflow:visible;transition:transform .25s cubic-bezier(.2,1.4,.4,1),box-shadow .2s}
#dress .drWho button i{position:absolute;inset:0;border-radius:15u;overflow:hidden;background:radial-gradient(90% 70% at 50% 34%,#fff,#fff0 75%),linear-gradient(180deg,#bcd3fb,#e9f1ff 72%)}#dress .drWho .drArcher i{background:radial-gradient(90% 70% at 50% 34%,#fff,#fff0 75%),linear-gradient(180deg,#d2c3f7,#f3ecff 72%)}
#dress .drWho canvas{position:absolute;left:0;top:0;width:100%;height:100%;filter:saturate(.72) brightness(1.02);opacity:.86;transition:filter .3s,opacity .3s}
#dress .drWho span{position:absolute;left:0;right:0;bottom:0;height:27u;border-radius:0 0 15u 15u;display:flex;align-items:center;justify-content:center;gap:5u;font-size:14u;color:#fff;background:linear-gradient(180deg,#7f96c2f2,#5f77a8f2)}#dress .drWho span svg{width:15u;height:15u;flex:none}
#dress .drWho button[aria-pressed=true]{transform:scale(1.045);box-shadow:0 0 0 1.5u #a9761f,0 0 0 4.5u #ffd66f,0 0 0 6u #a9761f,0 7u 18u 3u #1c376a66}#dress .drWho button[aria-pressed=true] canvas{filter:none;opacity:1}#dress .drWho button[aria-pressed=true] span{background:linear-gradient(180deg,#3f82ea,#1d50b4)}#dress .drWho .drArcher[aria-pressed=true] span{background:linear-gradient(180deg,#8a6be0,#553aa6)}
#dress .drTools{position:absolute;left:var(--fl);right:calc(100% - var(--fr));bottom:20u;display:flex;justify-content:space-between;pointer-events:none}#dress .drTools button{pointer-events:auto}
#dress .drRound{display:grid;place-items:center;position:relative;width:44u;height:44u;border-radius:50%;color:#fff;--under:#2a63c8;background:radial-gradient(circle at 50% 18%,#9fd0ff,#3f86ec 42%,#1f55bd 78%);box-shadow:0 0 0 2u #fff3c9,0 0 0 4u #dca63f,0 0 0 5u #8a5d16,0 4u 9u 3u #13285a59,inset 0 2u 1u #ffffff80;transition:transform .12s,filter .12s}
#dress .drRound svg{width:24u;height:24u;filter:drop-shadow(0 1u 0 #143b86)}#dress .drRound:active,#dress .drGo:active,#dress .drSoft:active{transform:scale(.94);filter:brightness(.95)}
#dress .drHint{position:absolute;left:calc(18u + var(--dl));top:45u;white-space:nowrap;color:#fff;font-size:12u;font-weight:400;text-shadow:0 1u 3u #17315fd9,0 0 7u #17315fb3;transition:opacity .5s}#dress .drHint.drOff{opacity:0}
#dress .drPlate{position:absolute;left:var(--cx);bottom:14u;transform:translateX(-50%);width:var(--pw);height:42u;border-radius:21u;display:flex;align-items:center;background:linear-gradient(180deg,#fffef8,#fff0cf);box-shadow:0 0 0 2u #fff6d2,0 0 0 4u #dca63f,0 0 0 5u #8a5d16,0 5u 12u 3u #13285a59,inset 0 -2u 3u #e9c98266}
#dress .drPlate>b{flex:1;min-width:0;padding:0 16u;text-align:center;font-size:17u;font-weight:600;color:#17315f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dress .drCall{flex:1;min-width:0;height:100%;display:flex;align-items:center;gap:7u;padding:0 6u 0 15u;font-size:16u;color:#8a6428;border-radius:21u}#dress .drCall svg{width:18u;height:18u;flex:none;color:#b8842b;--under:#fff6df}
#dress .drCall span{flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dress .drHas .drCall{color:#17315f;font-size:17u}#dress.drSlim .drCall{padding:0 5u 0 13u}#dress.drSlim .drCall svg{display:none}
#dress .drPlate:not(.drHas):not(.drTold):after{content:"";position:absolute;inset:-5u;border-radius:26u;border:2u solid #ffd66f;pointer-events:none;animation:drCalls 1.6s ease-out infinite}@keyframes drCalls{0%{transform:scale(1);opacity:.95}70%,100%{transform:scale(1.07,1.32);opacity:0}}
#dress .drDie{display:grid;place-items:center;flex:none;width:34u;height:34u;margin-right:4u;border-radius:50%;color:#fff;--under:#2a63c8;background:radial-gradient(circle at 50% 18%,#9fd0ff,#3f86ec 42%,#1f55bd 78%);box-shadow:0 0 0 1.5u #1c4aa3,0 2u 4u #13285a40,inset 0 1.5u 1u #ffffff80;transition:transform .12s}#dress .drDie svg{width:21u;height:21u}#dress .drDie:active{transform:scale(.92)}#dress .drDie.drRoll svg{animation:drRolls .42s ease-out}@keyframes drRolls{from{transform:rotate(-200deg) scale(.7)}}
#dress .drSay{position:absolute;left:var(--cx);bottom:66u;transform:translateX(-50%);max-width:300u;margin:0;padding:6u 14u;border-radius:14u;background:#c8374d;color:#fff;font-size:13.5u;text-align:center;box-shadow:0 0 0 2u #ffe3e6,0 4u 12u #13285a66}#dress .drSay:empty{display:none}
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
#dress .drTabs button[aria-selected=true]{width:49u;margin-left:-7u;color:#fff;--under:#2c69d2;background:linear-gradient(180deg,#6db2ff,#2c69d2 55%,#1f55bd);box-shadow:0 0 0 2u #fff1bf,0 0 0 4u #dba53c,0 4u 10u #17356659}#dress .drTabs button[hidden]{display:none}
#dress .drTop{position:relative;display:flex;align-items:center;gap:7u;height:44u;padding:6u 12u 0 17u;flex:none}#dress .drTop b{font-size:17u;font-weight:600;color:#17315f}#dress .drTop em{flex:1;min-width:0;font-style:normal;font-weight:400;font-size:13u;color:#4d6796;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dress .drSoft{width:32u;height:32u;border-radius:50%;color:#2459b2;--under:#fff;background:linear-gradient(180deg,#fff,#d5e5fb);box-shadow:0 0 0 1.5u #7fa9e6,0 2u 4u #17356633;display:grid;place-items:center;flex:none;transition:transform .12s}#dress .drSoft svg{width:19u;height:19u}
#dress .drList{position:relative;flex:1;min-height:0;margin-bottom:6u;-webkit-mask-image:linear-gradient(#000 calc(100% - 14u),#0000);mask-image:linear-gradient(#000 calc(100% - 14u),#0000);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;padding:8u 15u 16u;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:max-content;gap:9u 9u;align-content:start}#dress .drList::-webkit-scrollbar{display:none}
#dress .drList.drDots{grid-template-columns:repeat(4,1fr);gap:8u 6u;padding-top:10u}
#dress .drList h3{grid-column:1/-1;margin:2u 0 -3u;font:600 13u/1.3 NineUI,system-ui,sans-serif;color:#4d6796}
#dress .drList button{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0}
#dress .drList small{font:400 11.5u/1.25 NineUI,system-ui,sans-serif;color:#2c4676;margin-top:4u;max-width:100%;text-align:center}
#dress .drDots small{white-space:nowrap;max-width:none;margin-left:-5u;margin-right:-5u} /* a chosen name is bolder: it stays on one line */
#dress .drDot i{width:46u;height:46u;border-radius:50%;box-shadow:0 0 0 2.5u #fff,0 0 0 4u #a9c1e8,0 3u 6u 2u #1735662e;transition:transform .18s cubic-bezier(.2,1.5,.4,1)}
#dress .drDot[aria-pressed=true] i{transform:scale(1.07);box-shadow:0 0 0 2.5u #fff,0 0 0 5.5u #f1b83f,0 0 0 6.5u #a9761f,0 3u 8u 3u #1735663d}
#dress .drTile i{display:block;width:100%;height:75u;border-radius:13u;overflow:hidden;background:radial-gradient(70% 65% at 50% 42%,#fff,#fff0),linear-gradient(180deg,#cfe0fb,#eef5ff);box-shadow:0 0 0 1.5u #9dbbe9,inset 0 0 0 2u #fff;transition:transform .18s cubic-bezier(.2,1.5,.4,1);color:#8fa8d3}#dress .drTile i svg{width:34u;height:34u;margin:20u auto}#dress .drTile canvas{display:block;width:100%;height:100%}
#dress .drLow i{height:63u}#dress .drTile[aria-pressed=true] i{transform:scale(1.03);box-shadow:0 0 0 2.5u #f1b83f,0 0 0 3.5u #a9761f,inset 0 0 0 2u #fff,0 4u 9u #17356638;background:radial-gradient(70% 65% at 50% 42%,#fff,#fff0),linear-gradient(180deg,#ffe6a8,#fff8e6)}
#dress .drList button[aria-pressed=true]:after{content:"";position:absolute;right:0;top:-3u;width:18u;height:18u;border-radius:50%;background:#2f9e62 center/11u no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M6 17l7 7L26 9' fill='none' stroke='%23fff' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");box-shadow:0 0 0 2u #fff}
#dress .drDot[aria-pressed=true]:after{right:4u!important}
#dress .drList button[aria-pressed=true] small{color:#17315f;font-weight:600}
#dress .drGo{display:grid;place-items:center;position:absolute;right:calc(14u + var(--dr));bottom:14u;width:294u;height:46u;border-radius:23u;color:#fff;font-size:20u;letter-spacing:.3u;text-shadow:0 1.5u 0 #9b4a08,0 0 5u #a3510d99;background:linear-gradient(180deg,#ffe08a,#ffb63a 46%,#f58a1c 54%,#ee7a12);box-shadow:0 0 0 2u #fff6d2,0 0 0 4u #d99a2e,0 0 0 5.5u #8a5411,0 6u 14u 3u #17356659,inset 0 2u 2u #fffbe6;transition:transform .12s,filter .12s}
#dress .drGo:before{content:"";position:absolute;left:14u;right:14u;top:4u;height:14u;border-radius:10u;background:linear-gradient(180deg,#ffffffa6,#ffffff1a)}
#dress .drFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
@media (prefers-reduced-motion:reduce){#dress,#dressBack,#dress *{transition:none!important;animation:none!important}}
`)
const rgb=(c,k=1)=>'rgb('+c.map(v=>round(clamp(v*k)*255)).join(',')+')'
const orb=(a,b,c)=>`radial-gradient(ellipse 62% 34% at 50% 6%,#fff0 86%,#ffffffa8 91% 104%,#fff0 112%),radial-gradient(circle at 32% 20%,#ffffffd9 0 5%,#fff0 20%),repeating-linear-gradient(93deg,#fff0 0 5%,#ffffff1f 6% 7.500%,#fff0 9% 13%,#00000012 14% 15%,#fff0 17%),linear-gradient(178deg,${rgb(b,1.06)} 4%,${rgb(c,1.06)} 52%,${rgb(a,1.0)} 96%)`
const iris=c=>`radial-gradient(ellipse 13% 15% at 64% 32%,#fff 0 78%,#fff0),radial-gradient(ellipse 7% 9% at 33% 27%,#fffc 0 70%,#fff0),radial-gradient(circle at 50% 50%,#12101f 0 21%,${rgb(c.map(v=>v*.42))} 25%,${rgb(c.map(v=>v*.80))} 44%,${rgb(c.map(v=>mix(v,1,.34)))} 60%,${rgb(c.map(v=>v*.52))} 78%,#1b1730 84% 100%)`
class Page{
 // mode: 'new' = a hero is being made and gets a name; 'edit' = he only changes. name = what he is called already
 constructor({mode='edit',name=''}={}){this.new=mode==='new';this.name=name;this.tab='hair';this.near=false;this.build()}
 build(){const b=this.back=el('div',{id:'dressBack'},el('i'),el('p',{innerHTML:svg('<path d="M16 2l3.600 10.400L30 16l-10.400 3.600L16 30l-3.600-10.400L2 16l10.400-3.600z"/>')+'<span>'+(this.new?'กำลังเตรียมตัวละคร…':'กำลังเปิดห้องแต่งตัว…')+'</span>'}));b.lastChild.setAttribute('role','status');b.firstChild.style.backgroundImage='url('+(W.WARDROBEART||'wardrobe.webp')+')'
  const page=this.el=el('div',{id:'dress'});page.setAttribute('role','dialog');page.setAttribute('aria-label',this.new?'สร้างตัวละคร':'แต่งตัวละคร')
  const bt=(c,i,label,f)=>{const e=el('button',{type:'button',className:c,innerHTML:i?svg(ICON[i]):''});e.setAttribute('aria-label',label);e.title=label;e.onclick=f;return e}
  this.floor=el('div',{className:'drFloor'});this.who={};const who=el('div',{className:'drWho'});for(const k of ['sword','archer']){const cv=el('canvas',{width:236,height:278}),e=el('button',{type:'button',className:k==='archer'?'drArcher':'drSword'},el('i',{},cv),el('span',{innerHTML:svg(ICON[k==='sword'?'sword':'bow'])+WHO[k]}));e.onclick=()=>this.pick(k);this.who[k]={e,cv};who.append(e)}
  this.tools=el('div',{className:'drTools'},bt('drRound','pose','โพสท่า',()=>this.pose()),bt('drRound','zoom','ซูมเข้าออก',()=>{this.near=!this.near;this.aim()}));this.hint=el('p',{className:'drHint',textContent:'ลากที่ตัวละครเพื่อหมุนดูรอบตัว'});this.hint.style.margin=0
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
 ask(t){if(this.sending||this.leaving)return;this.askIn.value=this.name;this.dim.hidden=this.askF.hidden=false;this.typing=true;this.tell('');this.because(t);this.spot();this.askIn.focus({preventScroll:true});const n=this.askIn.value.length;try{this.askIn.setSelectionRange(n,n)}catch{}for(const q of [80,300,600,1100])setTimeout(this.spots,q)}
 written(){const v=tidy(this.askIn.value),t=fault(v);if(t){this.because(t);const c=this.askF.classList;c.remove('drNo');void this.askF.offsetWidth;c.add('drNo');this.askIn.focus({preventScroll:true});return}this.call(v);this.shut();if(this.s){const f=this.s.figs[look.who];if(!f.walk&&!f.draw){f.gaze(3);f.play('wave')}f.soul.cheer(.6)}}
 shut(){this.askIn.blur();this.dim.hidden=this.askF.hidden=true;this.typing=false}
 // the middle of what the keyboard leaves free (turn.js answers for a phone that stands)
 spot(){if(!this.typing||this.over)return;const v=W.visualViewport,x=v?v.offsetLeft:0,y=v?v.offsetTop:0,w=v?v.width:innerWidth,h=v?v.height:innerHeight,f=this.askF,s=f.style,u=this.u||1;s.width=min(372*u,w-22)+'px';s.left=x+w/2+'px';s.top=y+max(7,min(h*.16,(h-f.offsetHeight)/2))+'px'}
 // the painted wall at once; what stands before it comes when it is ready
 cover(){document.head.append(this.css);document.body.append(this.back);void this.back.offsetWidth;this.back.classList.add('drOn')}
 fit(){const w=innerWidth,h=innerHeight;if(w===this.w&&h===this.h||this.typing&&this.w&&(w<this.w||h<this.h))return;this.w=w;this.h=h;const u=clamp(min(h/390,w/760),.72,2.4),s=this.el.style;s.setProperty('--u',u+'px');const a=getComputedStyle(this.probe),L=parseFloat(a.paddingLeft)||0,R=parseFloat(a.paddingRight)||0;s.setProperty('--dl',max(0,L-6)+'px');s.setProperty('--dr',max(0,R-6)+'px');const l=(14+112+10)*u+max(0,L-6),r=w-(14+294+54)*u-max(0,R-6);this.room=[l/w,r/w];s.setProperty('--cx',(l+r)/2+'px');{const p=clamp(r-l-118*u,140*u,224*u);s.setProperty('--pw',p+'px');this.el.classList.toggle('drSlim',p<196*u)}s.setProperty('--fl',l+10*u+'px');s.setProperty('--fr',r-10*u+'px');this.u=u;this.trim()}
 // a long name is written smaller, so that all of it is seen
 trim(){const s=this.said||this.plate&&this.plate.firstChild;if(!s||!s.isConnected)return;s.style.fontSize='';const w=s.clientWidth,n=s.scrollWidth;if(w>0&&n>w){const f=parseFloat(getComputedStyle(s).fontSize)||16;s.style.fontSize=max(f*.62,f*w/n*.985)+'px'}}
 async start(r){if(!this.back.isConnected)this.cover();this.probe=el('div');this.probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;width:0;height:0';const ps=this.probeCss=el('style',{textContent:'#dressProbe{padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)}'});this.probe.id='dressProbe';document.head.append(ps);document.body.append(this.probe,this.el);await 0;this.fit();const c=r.domElement,k=this.kept={css:c.style.cssText,k:r.getPixelRatio()};this.r=r;c.style.position='fixed';c.style.left=c.style.top='0';c.style.zIndex=44;c.style.opacity=0;c.style.transition='opacity .45s';c.style.pointerEvents='none'
  this.size();this.s=new Stage(r);this.snap=new Snap(this.s);for(const w in this.s.figs)this.s.figs[w].dress(look[w]);this.s.lens(0,this.w,this.h,this.room);this.s.put(look.who);this.aim();this.s.now.h=2.5
  // some steps in the dark: everything gets its place on the chip, the hair comes to rest
  for(let i=0;i<14;i++){this.s.frame(1/30,this.w,this.h,this.room);if(i%7===0)await new Promise(q=>setTimeout(q))}this.s.render();await new Promise(q=>requestAnimationFrame(q));for(const w in this.who)this.face(w);this.mark();this.open('hair',true)}
 size(){const r=this.r,k=min(W.devicePixelRatio||1,this.k||(this.k=W.realmLight?1.3:2)),w=this.w,h=this.h,c=r.domElement;if(r.getPixelRatio()!==k||c.width!==Math.floor(w*k)||c.height!==Math.floor(h*k))r.setDrawingBufferSize(w,h,k);c.style.width=w+'px';c.style.height=h+'px'}
 show(){this.shown=true;this.back.classList.add('drOn','drShown');this.el.classList.add('drOn');this.r.domElement.style.opacity=1;this.last=performance.now();const f=this.s.figs[look.who];setTimeout(()=>this.hint.classList.add('drOff'),9000);setTimeout(()=>{if(!this.over){f.gaze(5);f.play('wave')}},700);this.loop()}
 loop(){if(this.over)return;requestAnimationFrame(()=>this.loop());if(document.hidden){this.last=performance.now();return}const now=performance.now(),dt=min(.05,max(.001,(now-this.last)/1000));this.pace=mix(this.pace||16,min(80,now-this.last),.04);if((this.n=(this.n||0)+1)%50===0&&this.n>90&&this.pace>25&&this.k>1.1)this.k=max(1.1,this.k*.8);this.last=now;this.tick(dt)}
 tick(dt){this.fit();this.size();const s=this.s,f=s.figs[look.who];if(this.turnTo!==undefined&&!this.held){const d=wrap(this.turnTo-f.spin);f.spin+=d*(1-exp(-dt*5));if(abs(d)<.01)this.turnTo=undefined}if(this.snap.L.length)this.snap.tick();s.frame(dt,this.w,this.h,this.room);s.render();const i=this.back.firstChild,x=-(sin(f.spin)*.6);this.px=mix(this.px||0,x,1-exp(-dt*4));i.style.transform=`translate(${(this.px*1.2).toFixed(2)}%,${(-(s.now.y-.9)*-3).toFixed(2)}%) scale(${(1+.10*(2.08-min(2.08,s.now.h))/1.5).toFixed(4)})`}
 // which part of the figure is looked at
 aim(){const v=this.near?VIEW[this.tab]||VIEW.all:VIEW.all,s=this.s.want;s.y=v.y;s.h=v.h;s.w=v.w||0;s.x=0;this.s.follow=v.h<1.2;this.s.zoom=1}
 open(k,first){if(k==='bow'&&look.who!=='archer')k='hair';this.tab=k;for(const q in this.tabs)this.tabs[q].setAttribute('aria-selected',q===k);this.head.textContent=TABS.find(t=>t[0]===k)[1];if(!first){this.near=true;this.aim();const f=this.s.figs[look.who];if(!f.walk)this.turnTo=VIEW[k].turn}this.fill()}
 fill(){const k=this.tab,d=look[look.who],L=this.list,w=look.who;this.snap.forget('list');L.textContent='';L.scrollTop=0;L.className='drList'+(k==='hair'||k==='eye'?' drDots':k==='bow'?' drLow':'');this.B=[];const add=(on,name,kind,paint,f)=>{const i=el('i'),e=el('button',{type:'button',className:kind},i,el('small',{textContent:name}));e.onclick=f;this.B.push({e,on});paint(i);L.append(e);return e}
  const pic=(i,W_,H_,f)=>{const cv=el('canvas',{width:W_,height:H_});i.append(cv);const g=()=>f(cv);g.tag='list';this.snap.ask(g)}
  if(k==='hair')HAIR.forEach(([n,c],q)=>add(()=>look[w].hair===q,n,'drDot',i=>{i.style.background=orb(...(c||(w==='archer'?HERS_:HIS_)))},()=>this.set('hair',q)))
  else if(k==='eye')EYES.forEach(([n,c],q)=>add(()=>look[w].eye===q,n,'drDot',i=>{i.style.background=iris(c)},()=>this.set('eye',q)))
  else if(k==='cloth')CLOTH.forEach(([n],q)=>add(()=>look[w].cloth===q,n,'drTile',i=>pic(i,164,150,cv=>{const f=this.s.figs[w];colour(f.U,w,{...look[w],cloth:q});this.snap.person(cv,f,{y:1.075,h:.80,turn:.25});colour(f.U,w,look[w])}),()=>this.set('cloth',q)))
  else if(k==='head'||k==='back')(k==='head'?HEAD:BACK).forEach(([q,n])=>add(()=>look[w][k]===q,n,'drTile',i=>{if(!q){i.innerHTML=svg(ICON.none);return}pic(i,164,150,cv=>{const S=open_().items[q],U=this.snap.u,F=this.s.figs[w].U;U.dHairA.value.copy(F.dHairA.value);U.dHairB.value.copy(F.dHairB.value);this.snap.still(cv,S.g,S.wing?{pair:.03,turn:.0,tip:.04,thin:q==='fairy'}:{turn:q==='glasses'?.25:.30,tip:q==='halo'||q==='wreath'?.42:q==='witch'?.26:.14})})},()=>this.set(k,q)))
  else{L.append(el('h3',{textContent:'แบบคันธนู'}));BOWS.forEach(([q,n])=>add(()=>look.archer.bow===q,n,'drTile',i=>pic(i,164,150,cv=>this.snap.piece(cv,q,{turn:1.30,tip:.02,pad:1.06})),()=>this.set('bow',q)));L.append(el('h3',{textContent:'ของติดตัว'}));EXTRA.forEach(([q,n])=>add(()=>!!look.archer[q],n,'drTile',i=>pic(i,164,150,cv=>this.snap.piece(cv,q,{turn:q==='quiver'?2.7:q==='wing'?1.0:-.25,tip:.05,pad:1.14})),()=>this.set(q,look.archer[q]?0:1)))}
  this.mark()}
 mark(){for(const b of this.B||[])b.e.setAttribute('aria-pressed',!!b.on());for(const w in this.who)this.who[w].e.setAttribute('aria-pressed',w===look.who);this.tabs.bow.hidden=look.who!=='archer';const d=look[look.who],k=this.tab;this.now.textContent=k==='hair'?HAIR[d.hair][0]:k==='eye'?EYES[d.eye][0]:k==='cloth'?CLOTH[d.cloth][0]:k==='head'?HEAD.find(x=>x[0]===d.head)[1]:k==='back'?BACK.find(x=>x[0]===d.back)[1]:BOWS.find(x=>x[0]===d.bow)[1]}
 face(w){const g=()=>this.snap.person(this.who[w].cv,this.s.figs[w],{y:1.500,h:.61,turn:w==='archer'?-.24:.24,x:w==='archer'?-.02:0});g.tag='face '+w;this.snap.forget(g.tag);this.snap.ask(g)}
 hue(){const d=look[look.who],k=this.tab;let c=[.55,.75,1];if(k==='hair')c=(HAIR[d.hair][1]||HERS_)[1];else if(k==='eye')c=EYES[d.eye][1];else if(k==='cloth'&&CLOTH[d.cloth][1])c=CLOTH[d.cloth][1][1];const m=max(...c,.2);return c.map(v=>mix(v/m,1,.18)*.9)}
 set(k,v){const w=look.who,d=look[w];if(d[k]===v)return;d[k]=v;keep();const f=this.s.figs[w];f.dress(d);f.gaze(3);this.s.bloom(this.hue());f.wear.beat=1.2;if(k==='cloth'||k==='back')f.soul.cheer(.8);else f.soul.cheer(.5);if(k==='bow'&&!f.draw)f.play('shoot');this.mark();this.face(w)}
 pick(w){if(w===look.who){this.pose();return}look.who=w;keep();this.near=false;this.turnTo=undefined;this.aim();this.s.swap(w);const f=this.s.figs[w];f.walk.then=()=>{if(look.who===w&&!this.over){f.gaze(4);f.play(w==='archer'?'shoot':'flick');this.s.bloom(w==='archer'?[.72,.66,1]:[.50,.74,1])}};if(this.tab==='bow')this.tab='hair';this.open(this.tab,true)}
 pose(){const w=look.who,f=this.s.figs[w];if(f.walk||f.draw)return;this.near=false;this.aim();this.turnTo=0;const L=w==='archer'?['shoot','wave','greet','turn','laugh']:['flick','wave','fold','joy','turn','pump'];this.at=((this.at??-1)+1)%L.length;f.gaze(3);f.play(L[this.at])}
 dice(){const w=look.who,d=look[w],any=(L,k)=>{let v;do v=Math.floor(random()*L.length);while(L.length>1&&v===k);return v},some=(L,k)=>L[any(L,L.findIndex(x=>x[0]===k))][0];d.hair=any(HAIR,d.hair);d.eye=any(EYES,d.eye);d.cloth=any(CLOTH,d.cloth);d.head=random()<.25?'':some(HEAD,d.head);d.back=random()<.4?'':some(BACK,d.back);if(w==='archer')d.bow=some(BOWS,d.bow);this.all()}
 fresh(){const w=look.who;look[w]={...FRESH[w]};this.all()}
 all(){const w=look.who,f=this.s.figs[w];keep();f.dress(look[w]);this.near=false;this.aim();this.turnTo=0;this.s.bloom([.80,.78,1]);f.wear.beat=1.2;f.soul.cheer(.9);if(!f.walk&&!f.draw)f.play('turn');this.mark();this.face(w)}
 // a finger on the floor: it turns whoever stands in front; a tap on the other one calls him forward
 touch(){const e=this.floor,P=new Map();let moved=0,at=0,gap=0;const f=()=>this.s.figs[look.who];e.onpointerdown=v=>{if(!this.s)return;P.set(v.pointerId,[v.clientX,v.clientY]);try{e.setPointerCapture(v.pointerId)}catch{}if(P.size===1){moved=0;at=performance.now();this.held=true;this.turnTo=undefined;f().spinV=0;e.classList.add('drHeld')}else if(P.size===2){const [a,b]=[...P.values()];gap=hypot(a[0]-b[0],a[1]-b[1]);moved=99}}
  e.onpointermove=v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];p[0]=v.clientX;p[1]=v.clientY;if(P.size===2){const [a,b]=[...P.values()],g=hypot(a[0]-b[0],a[1]-b[1]);if(gap>10)this.s.zoom=clamp(this.s.zoom*g/gap,.8,2.2);gap=g;return}moved+=abs(dx)+abs(dy);if(moved<6)return;this.hint.classList.add('drOff');const k=.0105/this.u,q=f();if(q.walk)return;q.spin+=dx*k;q.spinV=mix(q.spinV||0,dx*k/.016,.35)}
  const end=v=>{if(!P.delete(v.pointerId))return;if(P.size)return;this.held=false;e.classList.remove('drHeld');if(moved<6&&performance.now()-at<450&&v.type==='pointerup')this.tap(v.clientX,v.clientY)};e.onpointerup=end;e.onpointercancel=end;e.addEventListener('wheel',v=>{v.preventDefault();if(this.s)this.s.zoom=clamp(this.s.zoom*exp(-v.deltaY*.0012),.8,2.2)},{passive:false})}
 tap(x,y){const c=this.s.cam,d=w=>{const f=this.s.figs[w],p=f.g.getWorldPosition(new V());p.y=1.0;p.project(c);return abs((p.x+1)*.5*this.w-x)},a=look.who,b=a==='sword'?'archer':'sword';if(d(b)<d(a)*.8&&d(b)<60*this.u){this.pick(b);return}const f=this.s.figs[a];if(f.walk||f.draw||d(a)>90*this.u)return;f.gaze(3);f.soul.startle(.4);f.play(['wave','hair','laugh','greet'][Math.floor(random()*4)])}
 // a new hero: the front door is told the name; it asks the server, or says why not
 async begin(){if(this.sending||this.leaving||!this.s)return;const v=tidy(this.name),t=fault(v);if(t){this.ask(v?t:'ตั้งชื่อก่อนเริ่มผจญภัย');return}
  this.sending=true;this.el.classList.add('drBusy');const own=this.goB.textContent;this.goB.textContent='รอสักครู่…';this.tell('');keep();const r=await tellDoor(v);if(this.over)return
  if(!r.ok){this.sending=false;this.el.classList.remove('drBusy');this.goB.textContent=own;this.tell(r.why);return}
  this.leaving=true;keep(this.portrait());this.goB.textContent='ยินดีต้อนรับ!';this.said.textContent='ยินดีต้อนรับ '+v;this.trim();this.farewell();await r.gone;this.close()}
 async done(){if(this.leaving||!this.s)return;this.leaving=true;this.el.classList.add('drBusy');keep(this.portrait());this.farewell();await new Promise(q=>setTimeout(q,560));this.close()}
 farewell(){const f=this.s.figs[look.who];this.near=false;this.aim();this.turnTo=0;if(!f.walk&&!f.draw){f.gaze(4);f.play(look.who==='archer'?'wave':'pump');f.soul.cheer(1)}this.s.bloom([1,.86,.55])}
 portrait(){const w=look.who;if(w==='sword'&&plain_(look[w]))return '';try{const f=this.s.figs[w],tall=/crown|witch|horn|hare|halo/.test(look[w].head);f.calm=null;f.calmed=0;const c=el('canvas',{width:144,height:144}),o=el('canvas',{width:144,height:144}),g=o.getContext('2d');this.snap.person(c,f,tall?{y:1.555,h:.56,turn:.10}:{y:1.505,h:.46,turn:.10});g.fillStyle='#425579';g.fillRect(0,0,144,144);g.drawImage(c,0,0);return o.toDataURL('image/webp',.9)}catch(e){oops(e);return ''}}
 close(){if(this.shutting)return;this.shutting=this.leaving=true;if(this.typing)this.shut();this.el.classList.add('drBye');this.back.classList.remove('drOn');if(this.r)this.r.domElement.style.opacity=0;const bye=this.bye;this.bye=null;bye&&bye();setTimeout(()=>{this.free();const end=this.end;this.end=null;end&&end()},520)}
 free(){if(this.over)return;this.over=true;if(this.spots&&W.visualViewport)for(const k of ['resize','scroll'])W.visualViewport.removeEventListener(k,this.spots);const r=this.r,c=r&&r.domElement;try{this.snap&&this.snap.free();this.s&&this.s.free()}catch(e){oops(e)}if(c&&this.kept){c.style.cssText=this.kept.css;const w=innerWidth,h=innerHeight;r.setDrawingBufferSize(w,h,this.kept.k);c.style.width=w+'px';c.style.height=h+'px'}for(const e of [this.el,this.back,this.probe,this.css,this.probeCss])e&&e.remove();this.s=this.snap=null}}
/* ---- into the world: the hero the player walks with gets the body, colours and things of whoever is signed in. The moves, the numbers and what is saved
   stay the game's own; other players still see him as before. Everything hangs on two calls the game makes every frame (tone, frame), and all of it can be
   taken off again: another ID on the same phone may have another hero ---- */
let worn=null,face_='',tints=null // what he has on now; the dyes are one and the same set all the time, because a shader that was built once is not built again for him
// the small picture in the corner; without one of ours, the game's own
const own_=()=>{const F=got.santa&&got.santa.faces,b=document.getElementById('face');return F&&F[b&&b.getAttribute('aria-pressed')==='true'?1:0]||''}
function small(face){face_=face;const pic=document.getElementById('pic'),b=document.getElementById('face');if(!pic)return;const src=face||own_();if(src)pic.src=src;if(!small.on&&b){small.on=1;b.addEventListener('click',()=>setTimeout(()=>{if(face_)pic.src=face_}))}}
function world(){const id=now_(),L=lookOf(id),who=L.who,d=L[who],key=JSON.stringify([who,d]),out=got.hero,bones=got.bones,soul=got.show&&got.show.soul,g=got.show&&got.show.hero;if(!out||!soul||!g)return
 small(faceOf(id));if((worn?worn.key:'')===key)return
 if(worn){const w=worn;worn=null;w.undo()}
 const f={who,bones,out,U:tints||(tints=dyes(T)),layers:out.model.layers.mask,tA:{value:new V(1,1,1)},tB:{value:new V(1,1,1)}},own={tone:out.tone,frame:out.frame,cls:soul.cls,n:bones.length,pair:[out.model,out.ink].map(m=>({m,skin:m.skeleton,at:m.bindMatrix.clone()})),paint:[...out.model.material,...out.ink.material].map(m=>({m,f:m.onBeforeCompile,k:Object.getOwnPropertyDescriptor(m,'customProgramCacheKey'),d:m.defines}))}
 const drop=[];worn={key,who,undo(){for(const q of drop.reverse())try{q()}catch(e){oops(e)}out.tone=own.tone;out.frame=own.frame;for(const q of own.paint){q.m.onBeforeCompile=q.f;if(q.k)Object.defineProperty(q.m,'customProgramCacheKey',q.k);else delete q.m.customProgramCacheKey;q.m.defines=q.d;q.m.needsUpdate=true}for(const q of own.pair)if(q.m.skeleton!==q.skin)q.m.bind(q.skin,q.at);bones.length=own.n;soul.cls=own.cls}}
 out.tone=function(a,b){own.tone.call(out,a,b);f.tA.value.copy(a);f.tB.value.copy(b)};colour(f.U,who,d)
 let before=null,after=null,suit
 try{
 if(who==='archer'){const h=her(f,d,g,drop);before=h.before;after=h.after;suit=h.suit;soul.cls='archer'}else{const his_=his(out,got.heroIds,f.U);drop.push(()=>his_.dispose());suit=standIn(out,()=>his_,his_,drop)}
 f.wear=new Wear(f);drop.push(()=>f.wear.free());f.wear.set('head',d.head);f.wear.set('back',d.back)}
 catch(e){const w=worn;worn=null;w.undo();throw e} // then he is as the game made him
 // one thing on the head at a time: the bear's hood and the winter hat of the game come first
 const cap=bones[0].children.find(c=>c.name==='Winter cap'),top=()=>{const o=f.wear.on.head;if(!o)return;const on=!(suit()||cap&&cap.visible&&o.k!=='glasses');for(const m of o.m)m.visible=on}
 let last=0,bad=0;const safe=(q,A,dt)=>{if(!q||bad>5)return;try{q(A,dt)}catch(e){if(!bad++)oops(e)}}
 out.frame=function(A){const t=performance.now(),dt=clamp((t-last)/1000,.001,.05);last=t;safe(before,A,dt);own.frame.call(out,A);safe(after,A,dt);safe((A,dt)=>{f.wear.frame(dt);top()},A,dt)}}
function her(f,d,g,drop){const {out,bones}=f,rest=()=>{got.nodes.forEach((n,i)=>{if(n&&bones[i]){bones[i].position.copy(n.p);bones[i].quaternion.copy(n.q)}});g.updateMatrixWorld(true)};rest();const L=makeArm(T,bones,g,got.van.axes,true),R=makeArm(T,bones,g,got.van.axes,false)
 const on={};for(const [k] of EXTRA)if(d[k]&&!(k==='wing'&&d.head==='witch'))on[k]=1;const h=change(out,bones,f.U,{...on,[d.bow]:1},true),full=h.geo,bare=body(on,null,true);if(d.head==='witch'||d.head==='crown')bones[96].scale.setScalar(.001)
 // under the bear's hood only her head is seen, as it is with him
 let bow=true;const suit=standIn(out,()=>bow?full:bare,bare,drop)
 const blade=got.blade&&got.blade.parent,me={bones,g,armR:R};let hold=0;const balls=[{b:0,o:[0,1.545,0],r:.115},{b:12,o:[0,1.30,-.055],r:.115},{b:12,o:[0,1.16,-.06],r:.120}].map(o=>({b:o.b,r:o.r,at:new V(),l:new V(...o.o).applyMatrix4(h.skeleton.boneInverses[h.skeleton.bones.indexOf(bones[o.b])])})),was=new V(1e9,0,0)
 drop.push(()=>{for(const b of h.made)b.parent&&b.parent.remove(b);for(const q of [full,bare])q.dispose();h.skeleton.dispose&&h.skeleton.dispose();if(blade)blade.visible=true})
 return {suit,before(A,dt){const e=A.emote&&A.emote.id,free=A.sword==='back'&&!A.sheath&&!A.draw,m=A.mode,carry=free&&(m==='stand'||m==='move'||m==='air')&&(!e||e==='wave'||e==='greet');bow=carry
   // the sword of the game comes to her hand for a blow and is not seen while she carries the bow
   if(blade)blade.visible=A.sword==='hand'||!!A.sheath||!!A.draw;hold+=((carry&&m==='stand'?1:0)-hold)*(1-exp(-dt*9));if(!carry)return;if(hold>.004)L(HOLD.w,HOLD.p,HOLD.a,HOLD.m,hold);A.curl[2]=A.curl[3]=1;if(m==='stand'&&!e)Figure.prototype.aside.call(me)},
  after(A,dt){g.updateMatrixWorld(true);bones[0].getWorldPosition(v0);if(v0.distanceToSquared(was)>1.4)h.swing.new=true;was.copy(v0);for(const q of balls){q.at.copy(q.l);bones[q.b].localToWorld(q.at)}h.swing.step(dt,balls)}}}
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
for(const k of ['makePlate','makeHud','makeBag'])passing(k,()=>{},([o])=>{if(!o||typeof o.name!=='function')return;const own=o.name;o.name=()=>{const v=own();return v===WHO.sword&&worn&&worn.who==='archer'&&!(got.gate&&got.gate.name)?WHO.archer:v}})
passing('makeGate',r=>{got.gate=r;const inn=$('gateIn');if(!inn)return
 document.head.append(el('style',{textContent:`#gate.drHide #gateIn{visibility:hidden}
#gate.realms .bar .drEdit{position:absolute;left:9px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:5px;height:30px;padding:0 12px 0 9px;border-radius:16px;white-space:nowrap;font-weight:600;font-size:14px;line-height:1.2;color:#275b90;background:linear-gradient(#fff,#e6f3fd);box-shadow:0 0 0 1.5px #7fb0d6,0 2px 4px #35557526}#gate.realms .bar .drEdit:active{filter:brightness(.95)}#gate.realms .bar .drEdit:after{content:"";position:absolute;inset:-8px -8px}#gate.realms .bar .drEdit svg{display:block;width:17px;height:17px;fill:currentColor}#gate.realms .bar .drEdit svg .line{fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round}`}))
 new MutationObserver(turned).observe(inn,{childList:true});turned();setTimeout(()=>{new Image().src=W.WARDROBEART||'wardrobe.webp'},7000)},
 ([o])=>{const {enter,badge}=o;if(typeof enter==='function')o.enter=function(...a){try{world()}catch(e){oops(e)}return enter.apply(this,a)}
  if(typeof badge==='function')o.badge=function(...a){const b=badge.apply(this,a);try{const f=faceOf(now_())||own_();if(b&&f)b.pic=f}catch(e){oops(e)}return b}})
})()
