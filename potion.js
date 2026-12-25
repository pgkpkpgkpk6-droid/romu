/* Two flasks. The red one gives back two fifths of his health at once; the blue one makes all four skills ready again. Both lie in the bag (bag.js) like anything else: found where slimes fell, a few as a gift the first time. They cannot be bought.
   window.makePotions(G) -> {drink(k), frame(dt), why(k), fizz(k, at), left(k), KIND} */
window.makePotions=function(G){
const {T,scene,bag,pad}=G,{sin,cos,PI,min,max,ceil,random}=Math
const KIND={red:{name:'ยาแดง',wait:8,part:.40},blue:{name:'ยาน้ำเงิน',wait:30}},cool={red:0,blue:0}
/* ---- what rises round him who drinks: small crosses for the red one, small stars for the blue one ---- */
const N=46,geo=(()=>{const p=[],q=[];for(let i=0;i<N;i++){p.push(0,0,0);q.push(random()*PI*2,.26+.36*random(),.42*random(),random())}for(const h of [.55,1.15]){p.push(0,h,0);q.push(0,0,0,-1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,4));return g})(),pool=[]
function cup(){const u={t:{value:0},px:{value:600},hue:{value:new T.Color()},star:{value:0}}
 const m=new T.Points(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:'attribute vec4 q;uniform float t,px;varying float a,w,n;void main(){vec3 p=position;float s;w=step(q.w,-.5);if(w>.5){a=min(1.,t*9.)*(1.-smoothstep(.10,.85,t))*.34;s=1.55;}else{float u=clamp((t-q.z)/(.55+.35*q.w),0.,1.),g=q.x+u*(1.6+1.6*q.w),r=q.y*(1.+.25*sin(u*3.14));p+=vec3(sin(g)*r,.06+(1.25+.65*q.w)*(1.-pow(1.-u,1.6)),cos(g)*r);a=step(.0001,u)*smoothstep(0.,.14,u)*(1.-smoothstep(.62,1.,u));s=(.085+.125*q.w*q.w)*(1.15-.50*u);n=fract(q.w*7.3);}vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.,px*s/max(.2,-m.z));}',
  fragmentShader:'uniform vec3 hue;uniform float star;varying float a,w,n;float d2(vec2 v){return dot(v,v);}float heart(vec2 p){p=vec2(abs(p.x),p.y)*.74+vec2(0.,.56);if(p.y+p.x>1.)return sqrt(d2(p-vec2(.25,.75)))-.35355;return sqrt(min(d2(p-vec2(0.,1.)),d2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p),k;vec3 c=hue;if(w>.5){k=pow(max(0.,1.-r),2.2)*a;}else{vec2 q=abs(p);float d=star>.5?(n<.72?pow(q.x,.62)+pow(q.y,.62)-.90:sqrt(r)-.40):(n<.62?heart(vec2(p.x,-p.y)):min(max(q.x-.22,q.y-.66),max(q.y-.22,q.x-.66)));float f=smoothstep(.09,-.04,d),g=exp(-4.2*r)*.50*step(r,1.);k=(f+g)*a;c=mix(hue,vec3(1.),smoothstep(-.02,-.24,d)*.55*f);}gl_FragColor=vec4(c*k,k*.86);}'}));m.frustumCulled=false;m.visible=false;m.renderOrder=6;scene.add(m);return {m,u,get:null}}
function fizz(k,get){let c=pool.find(q=>!q.m.visible);if(!c){if(pool.length>=5)return;pool.push(c=cup())}c.get=get;c.u.t.value=0;c.u.hue.value.set(k==='red'?0xff2c4e:0x2a8dff);c.u.star.value=k==='red'?0:1;c.m.visible=true}
/* ---- drinking ---- */
const why=k=>k==='red'?G.hp().now>=G.hp().max?'เลือดเต็มอยู่แล้ว':'':G.tired()?'':'สกิลพร้อมแล้ว'
function drink(k){const K=KIND[k];if(G.down())return false
 if(!bag.count(k)){pad&&pad.nay(k);G.say(K.name+'หมดแล้ว ปราบสไลม์แล้วเก็บจากพื้นได้',2200);return false}
 if(cool[k]>0){pad&&pad.nay(k);return false}
 const no=why(k);if(no){pad&&pad.nay(k);G.say(no,1300);return false}
 bag.take(k);cool[k]=K.wait
 if(k==='red')G.heal(ceil(G.hp().max*K.part));else G.wake()
 fizz(k,G.me);G.sound(k);G.tell(k);counts();return true}
const counts=()=>{if(pad)for(const k in KIND)pad.count(k,bag.count(k))}
/* ---- the buttons ---- */
if(pad)for(const k in KIND)pad.button(k).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();drink(k)})
let due=0,gift=0
function frame(dt){for(const k in cool)if(cool[k]>0)cool[k]=max(0,cool[k]-dt)
 if(pad)for(const k in KIND)pad.dial(k,cool[k],KIND[k].wait)
 for(const c of pool)if(c.m.visible){const p=c.get(),t=c.u.t.value+=dt;c.m.position.set(p.x,p.y,p.z);c.u.px.value=G.scale();if(t>1.36)c.m.visible=false}
 if((due-=dt)<=0){due=.25;counts()
  // the first time: a few of each, once for every account
  if(!bag.marked('flask')&&G.home()){if((gift+=.25)>2.2){gift=0;bag.mark('flask');bag.add('red',10);bag.add('blue',5);G.say('ของขวัญ! ยาแดงเติมเลือด\nยาน้ำเงินให้สกิลพร้อมใช้ทันที',5600);G.keep()}}else gift=0}}
return {KIND,drink,frame,why,fizz,left:k=>cool[k],reset(){cool.red=cool.blue=0;counts()}}}
