// Two places as one world, and the way between them. Whoever asks for the ground, a wall or the light gets the answer of the place he stands in:
// the village lies 600 metres east of the meadow, so x alone tells which it is.
window.makeWorld=function({T,s,cam,sky,sun,veilA,veilB,meadow}){
const {sin,cos,min,max,abs,exp,hypot,PI}=Math,V=T.Vector3,far=x=>x>300,hemi=s.children.find(o=>o.isHemisphereLight)
const hours=window.makeHours({T,cam,sky,sun,hemi}),village=window.makeVillage({T,scene:s,cam,hours,veilA,veilB,cast:meadow.sun}),U=hours.U
const KEY='nine.hour';let h0=18.7;try{const v=parseFloat(localStorage.getItem(KEY));if(v>=0&&v<24)h0=v}catch{}hours.set(h0);let saved=0
let hold=null;try{const v=localStorage.getItem('nine.time');if(v&&v!=='auto'){hold=v}}catch{}
const STOPS={morning:7.6,day:12.5,evening:17.6,night:21.5}
if(hold&&STOPS[hold])hours.hold(STOPS[hold]);else hold='auto'
village.arch.position.y=meadow.H(0,53.4);village.arch.updateMatrixWorld(true)
const warp=window.makeWarp({T,U,grain:village.grain}),wz=51.9,wy=meadow.H(0,wz),tilt=new T.Quaternion().setFromUnitVectors(new V(0,1,0),new V(meadow.H(-.8,wz)-meadow.H(.8,wz),1.6,meadow.H(0,wz-.8)-meadow.H(0,wz+.8)).normalize())
const WARP={village:warp.make(village.root,9,0,-39.7),meadow:warp.make(village.arch,-600,wy-village.arch.position.y,wz,tilt)},CENTRE={village:[609,-39.7],meadow:[0,wz]}
const posts=[[-2.5,53.4],[2.5,53.4]],W=Object.create(meadow)
let here='',eased=0
const D=meadow.day,white=new V(1,1,1),A=new V(),B=new V(),dir=new V(-.5,.78,.42).normalize(),want=new V(),lum=v=>v.x*.3+v.y*.59+v.z*.11
function place(k){if(k===here)return;here=k;village.show(k==='village');meadow.root.visible=k==='meadow';village.arch.visible=k==='meadow'}
// what the light of this hour and this place does to a painted figure: a: in his shade, b: in the light
const NOON=[2.12,2.065,1.94],DIM=[.53,.595,.745],lift=(v,k,lo)=>Math.max(lo,v)*(1-k)+k
function people(x,z,a,b){let w=0
 if(far(x)){const l=village.lightAt(x,z),L=l.lamp,am=l.amb;w=lum(L);const g=(c,i)=>Math.sqrt((am[c]+l.sun[i]+L[c]*1.15)/NOON[i]*1.18),d=(c,i)=>Math.sqrt((am[c]+l.sun[i]*.05+L[c]*.42)/DIM[i])
  b.set(g('x',0),g('y',1),g('z',2));a.set(d('x',0),d('y',1),d('z',2));const q=max(b.x,b.y,b.z),lo=.62*U.lamp.value+.0;if(q<lo)b.multiplyScalar(lo/max(q,.05));if(q>1.12)b.multiplyScalar(1.12/q);const e=max(a.x,a.y,a.z);if(e>1.05)a.multiplyScalar(1.05/e)
  {const c=CENTRE.village,k=exp(-max(0,hypot(x-c[0],z-c[1])-1.1)*.75)*(.55+1.2*WARP.village.f.value)*(.35+.65*U.lamp.value);a.x+=.05*k;a.y+=.24*k;a.z+=.42*k;b.x+=.05*k;b.y+=.20*k;b.z+=.38*k}
  want.copy(U.sunDir.value).multiplyScalar(l.sun[0]*.3+l.sun[1]*.59+l.sun[2]*.11).addScaledVector(l.from,w*1.35);want.y=max(want.y,want.length()*.30);want.normalize()}
 else{b.copy(U.lit.value).multiplyScalar(1.20);a.copy(U.shade.value).multiplyScalar(1.06);const q=max(b.x,b.y,b.z);if(q>1)b.multiplyScalar(1/q);const e=max(a.x,a.y,a.z);if(e>1)a.multiplyScalar(1/e);const n=U.lamp.value;b.lerp(white,.16*n);a.lerp(white,.10*n);want.copy(U.sunDir.value)}
 return want}
let curtain=0
const veil=document.createElement('div'),sign=document.createElement('div');veil.id='placeVeil';sign.id='placeSign';sign.innerHTML='<b></b><i></i><span></span>'
{const st=document.createElement('style');st.textContent=`#placeVeil{position:fixed;inset:0;z-index:30;background:radial-gradient(90% 70% at 50% 52%,#ffffff,#c9f1ff 34%,#6fbfff 68%,#2b6fd8);opacity:0;pointer-events:none;transition:opacity .26s ease}#placeVeil.on{opacity:1;pointer-events:auto}
#placeSign{position:fixed;z-index:31;left:50%;top:26%;transform:translate(-50%,8px);display:grid;justify-items:center;gap:7px;pointer-events:none;opacity:0;transition:opacity .5s ease,transform .7s ease;color:#fff6e0;text-align:center;font-family:NineUI,system-ui,sans-serif;white-space:nowrap}#placeSign.on{opacity:1;transform:translate(-50%,0)}
#placeSign b{font:600 27px/1.25 NineUI,system-ui,sans-serif;text-shadow:0 2px 0 #1a1540,0 0 16px #ffb85a99,0 3px 14px #000a}#placeSign span{font:400 14px/1.3 NineUI,system-ui,sans-serif;color:#ffe3b0;text-shadow:0 1px 6px #000c}#placeSign i{display:block;width:190px;height:9px;background:linear-gradient(90deg,#ffd58a00,#ffd58a 42%,#ffd58a 58%,#ffd58a00) 50% 50%/100% 1.5px no-repeat,radial-gradient(circle at 50% 50%,#ffe9ba 0 3px,#ffb84d 3.2px 4.2px,#ffd58a00 4.6px)}
@media(max-height:470px){#placeSign{top:16%}#placeSign b{font-size:23px}}.vista #placeSign,.gated #placeSign{opacity:0!important}`;document.head.append(st)}
document.body.append(veil,sign);let signT=0
function tell(name,sub){sign.querySelector('b').textContent=name;sign.querySelector('span').textContent=sub;sign.classList.add('on');clearTimeout(signT);signT=setTimeout(()=>sign.classList.remove('on'),2900)}
function travel(way,move){if(curtain)return;curtain=1;const from=WARP[here],door=window.realmDoor;from.goal=1;W.sound.warp()
 if(door){setTimeout(()=>door.road(way.to==='village'?'town':'field',async say=>{move();from.goal=0;from.f.value=0;const y=W.H(way.x,way.z);WARP[way.to].f.value=.7;await door.frames(9,say);warp.land(s,way.x,y,way.z)},1150).then(()=>{curtain=0;W.sound.land();warp.land(s,way.x,W.H(way.x,way.z),way.z);tell(way.name,way.sub)}),430);return}
 setTimeout(()=>{veil.classList.add('on');setTimeout(()=>{move();from.goal=0;from.f.value=0;const y=W.H(way.x,way.z);warp.land(s,way.x,y,way.z);WARP[way.to].f.value=.7;W.sound.land();setTimeout(()=>{veil.classList.remove('on');curtain=0;tell(way.name,way.sub)},140)},270)},430)}
village.bang=d=>W.sound.bang(d)
Object.assign(W,{hours,tell,warp,village,sights:village.sights,
 H:(x,z)=>far(x)?0:meadow.H(x,z),
 allowed:(x,z)=>far(x)?village.allowed(x,z):meadow.allowed(x,z)&&!posts.some(p=>hypot(x-p[0],z-p[1])<.62),
 road:(x,z)=>far(x)?0:meadow.road(x,z),
 ray:(x,y,z,dx,dy,dz,l)=>far(x)?village.ray(x,y,z,dx,dy,dz,l):meadow.ray(x,y,z,dx,dy,dz,l),
 chart:(x,z)=>meadow.chart(x,z),
 mood(k){U.dusk.value=k;meadow.mood(k,true)},
 vista(t,a){(here==='village'?village:meadow).vista(t,a);sky.position.copy(cam.position)},
 people,
 // the hero: which way the light comes from (never at a jump), and its colours
 dressed(outfit,p,dt){const w=people(p.x,p.z,A,B);dir.lerp(w,1-exp(-max(dt,.001)*4)).normalize();outfit.lit.value.copy(dir);outfit.tone(A,B);return dir},
 frame(t,p){const dt=min(.1,max(0,t-(W.was??t)));W.was=t;hours.frame(dt,t);place(far(p.x)?'village':'meadow');hours.lights();warp.frame(dt);village.warpK.value=1+WARP.village.f.value*1.4
  if((saved+=dt)>5&&hold==='auto'){saved=0;try{localStorage.setItem(KEY,hours.hour.toFixed(3))}catch{}}
  // the meadow's own paint, for this hour
  {const n=U.lamp.value;D.lit.value.copy(U.lit.value);D.lit.value.x*=1-.12*n;D.lit.value.y*=1+.02*n;D.lit.value.z*=1+.16*n;D.night.value=n}D.shade.value.copy(U.shade.value);D.mid.value.copy(D.shade.value).lerp(D.lit.value,.68);const f=U.low.value,m=U.mid.value;D.air.value.set((f.x*.6+m.x*.4)/.624,(f.y*.6+m.y*.4)/.852,(f.z*.6+m.z*.4)/.996);meadow.tint(U.cloud.value)
  if(here==='meadow')meadow.frame(t,p);else{if(eased!==meadow.level)village.ease(eased=meadow.level);village.frame(t,p);sky.userData.clouds.rotation.y=t*.0016}},
 time:{get:()=>hold,text:hours.text,part:hours.part,set(k){hold=STOPS[k]?k:'auto';hours.hold(STOPS[k]||null);try{localStorage.setItem('nine.time',hold)}catch{}}},
 // the two gates. Tells where he comes out when he walks through one
 crossing(x,z){if(far(x)){const c=CENTRE.village;return hypot(x-c[0],z-c[1])<1.18?{to:'meadow',x:0,z:wz-3.7,yaw:PI,name:'ทุ่งกังหันลม',sub:'ระวังสไลม์'}:null}const c=CENTRE.meadow;return hypot(x-c[0],z-c[1])<1.18?{to:'village',x:608.7,z:-35.4,yaw:0,name:'หมู่บ้านโคมลอย',sub:'เทศกาลประจำแคว้น'}:null},
 // while the light gathers it draws him to the middle
 pull(p,dt){const c=CENTRE[here],k=1-exp(-dt*7);if(!c||hypot(p.x-c[0],p.z-c[1])>2)return;p.x+=(c[0]-p.x)*k;p.z+=(c[1]-p.z)*k},
 warps:()=>[{x:CENTRE[here][0],z:CENTRE[here][1]}],sound:{warp(){},land(){},bang(){}},
 // for the picture of his face the meadow stands still at noon
 pose(on){if(on){place('meadow');hours.set(12.5);hours.lights()}else{place('village');hours.set(hold==='auto'?h0:STOPS[hold])}},
 // a curtain falls, he is there, the name of the place appears
 travel,
 // the way to the other place, for the quest's arrow
 door:()=>here==='village'?{x:CENTRE.village[0],z:CENTRE.village[1],name:'วงวาปไปทุ่ง'}:{x:CENTRE.meadow[0],z:CENTRE.meadow[1],name:'วงวาปไปหมู่บ้าน'}})
Object.defineProperty(W,'place',{get:()=>here});Object.defineProperty(W,'travelling',{get:()=>curtain>0});place('village');return W}
