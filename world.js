// Three places as one world, and the ways between them. Whoever asks for the ground, a wall or the light gets the answer of the place he stands in:
// the village lies 600 metres east of the meadow, so x alone tells which it is; the guild's castle on its island lies 1200 metres east and is fetched when somebody goes there.
window.makeWorld=function({T,s,cam,sky,sun,veilA,veilB,meadow}){
const {sin,cos,min,max,abs,exp,hypot,PI}=Math,V=T.Vector3,far=x=>x>300,off=x=>x>900&&x<1500,deep=x=>x>1500&&x<2100,sea=x=>x>2100,hemi=s.children.find(o=>o.isHemisphereLight)
const hours=window.makeHours({T,cam,sky,sun,hemi}),village=window.makeVillage({T,scene:s,cam,hours,veilA,veilB,cast:meadow.sun}),U=hours.U
const KEY='nine.hour';let h0=18.7;try{const v=parseFloat(localStorage.getItem(KEY));if(v>=0&&v<24)h0=v}catch{}hours.set(h0);let saved=0
let hold=null;try{const v=localStorage.getItem('nine.time');if(v&&v!=='auto'){hold=v}}catch{}
const STOPS={morning:7.6,day:12.5,evening:17.6,night:21.5}
if(hold&&STOPS[hold])hours.hold(STOPS[hold]);else hold='auto'
village.arch.position.y=meadow.H(0,53.4);village.arch.updateMatrixWorld(true)
const warp=window.makeWarp({T,U,grain:village.grain}),wz=51.9,wy=meadow.H(0,wz),tilt=new T.Quaternion().setFromUnitVectors(new V(0,1,0),new V(meadow.H(-.8,wz)-meadow.H(.8,wz),1.6,meadow.H(0,wz-.8)-meadow.H(0,wz+.8)).normalize())
const WARP={village:warp.make(village.root,9,0,-39.7),meadow:warp.make(village.arch,-600,wy-village.arch.position.y,wz,tilt)},CENTRE={village:[609,-39.7],meadow:[0,wz]}
// the rings one can step into, place by place: where, its light, which way
const CX=590.57,CZ=11.64,MX=642.6,MZ=-2.05,SX=606.2,SZ=49.9,RINGS={village:[[609,-39.7,WARP.village,'meadow']],meadow:[[0,wz,WARP.meadow,'village']],isle:[],mine:[],reef:[]};if(window.ISLEFILE)RINGS.village.push([CX,CZ,WARP.castle=warp.make(village.root,CX-600,0,CZ),'isle'])
const WAYS={meadow:{to:'meadow',x:0,z:wz-3.7,yaw:PI,name:'ทุ่งกังหันลม',sub:'ระวังสไลม์'},village:{to:'village',x:608.7,z:-35.4,yaw:0,name:'หมู่บ้านโคมลอย',sub:'เทศกาลประจำแคว้น'},isle:{to:'isle',x:1200,z:52.9,yaw:PI,name:'ปราสาทกิลด์',sub:'เกาะลอยฟ้า'},home:{to:'village',x:592.71,z:9.0,yaw:2.461,name:'หมู่บ้านโคมลอย',sub:'เทศกาลประจำแคว้น'},mine:{to:'mine',x:1800,z:26.6,yaw:PI,name:'เหมืองเพชร',sub:'เดินไปหาหินเพชร แล้วกดปุ่มอีเต้อ'},pit:{to:'village',x:MX,z:MZ+2.9,yaw:.0,name:'หมู่บ้านโคมลอย',sub:'เทศกาลประจำแคว้น'},reef:{to:'reef',x:2400,z:128.4,yaw:PI,name:'นครบาดาล',sub:'ถิ่นปลาปีศาจ บอสอยู่หน้าวิหาร'},shore:{to:'village',x:SX-1.2,z:SZ-3.3,yaw:PI,name:'หมู่บ้านโคมลอย',sub:'เทศกาลประจำแคว้น'}},ringsAt=x=>RINGS[sea(x)?'reef':deep(x)?'mine':off(x)?'isle':far(x)?'village':'meadow']
const posts=[[-2.5,53.4],[2.5,53.4]],W=Object.create(meadow)
let here='',eased=0
const D=meadow.day,white=new V(1,1,1),A=new V(),B=new V(),dir=new V(-.5,.78,.42).normalize(),want=new V(),lum=v=>v.x*.3+v.y*.59+v.z*.11
// the island: its program and its stones come when somebody wants to go there, and stay
let isle=null,asking=null
const fetchIsle=say=>isle?Promise.resolve(isle):asking||=(async()=>{const F=window.ISLEFILE,tell=say||(()=>{});if(!F)throw Error('no island');const add=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=()=>{e.remove();ok()};e.onerror=()=>{e.remove();no(Error(src))};document.head.append(e)})
 tell(.06);await Promise.all([window.makeIsle||add(F.code),window.ISLE||add(F.data).then(()=>tell(.34))]);tell(.40);await new Promise(q=>setTimeout(q,30));const i=window.makeIsle({T,scene:s,cam,hours,veilA,veilB,cast:meadow.sun,tex:village.tex});window.ISLE=null;tell(.62);await i.ready;isle=W.isle=i;WARP.isle=warp.make(i.root,0,0,58.2);RINGS.isle.push([1200,58.2,WARP.isle,'home']);if(W.wear)await Promise.race([W.wear(),new Promise(q=>setTimeout(q,3500))]);tell(.80);return i})().catch(e=>{asking=null;throw e})
// the diamond mine under the mountain: fetched like the island, when somebody goes there; its mouth stands in the street with the stage
let mine=null,digging=null,mouth=null
if(window.MINEFILE){RINGS.village.push([MX,MZ,WARP.mouth=warp.make(village.root,MX-600,0,MZ),'mine']);const e=document.createElement('script');e.src=MINEFILE.mouth;e.async=true;e.onload=()=>{e.remove();try{mouth=window.makeMouth({T,hours,veilA,veilB,tex:village.tex,x:MX-600,z:MZ});village.root.add(mouth.root);mouth.root.updateMatrixWorld(true)}catch(q){console.warn('mouth',q)}};e.onerror=()=>e.remove();setTimeout(()=>document.head.append(e),2500)}
const fetchMine=say=>mine?Promise.resolve(mine):digging||=(async()=>{const F=window.MINEFILE,tell=say||(()=>{});if(!F)throw Error('no mine');tell(.05);if(!window.makeMine)await new Promise((ok,no)=>{const e=document.createElement('script');e.src=F.code;e.onload=()=>{e.remove();ok()};e.onerror=()=>{e.remove();no(Error(F.code))};document.head.append(e)});tell(.10);const packet=await window.fetchMine(F,v=>tell(.10+.40*v));tell(.52);await new Promise(q=>setTimeout(q,30));const m=window.makeMine({T,scene:s,cam,hours,veilA,veilB,cast:meadow.sun,tex:village.tex,files:F,packet});tell(.66);await m.ready;tell(.80);mine=W.mine=m;WARP.mine=warp.make(m.root,0,m.H(1800,30),30);RINGS.mine.push([1800,30,WARP.mine,'pit']);if(window.realmMiner)try{await window.realmMiner(m)}catch(e){console.warn('miner',e)}return m})().catch(e=>{digging=null;throw e})
// the sunken town: one steps into the river where it turns round and round, in front of the steps on the quay
let reef=null,diving=null,tide=null
if(window.REEFFILE){RINGS.village.push([SX,SZ,WARP.tide=warp.make(village.root,SX-600,0,SZ),'reef']);const e=document.createElement('script');e.src=REEFFILE.tide;e.async=true;e.onload=()=>{e.remove();try{tide=window.makeTide({T,hours,tex:village.tex,x:SX-599.0,z:62.0});village.root.add(tide.root);tide.root.updateMatrixWorld(true)}catch(q){console.warn('tide',q)}};e.onerror=()=>e.remove();setTimeout(()=>document.head.append(e),2900)}
const fetchReef=say=>reef?Promise.resolve(reef):diving||=(async()=>{const F=window.REEFFILE,tell=say||(()=>{}),add=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=()=>{e.remove();ok()};e.onerror=()=>{e.remove();no(Error(src))};document.head.append(e)});if(!F)throw Error('no reef');tell(.05);await Promise.all([window.makeReef||add(F.code),window.makeFish||add(F.hunt)]);tell(.10);const packet=await window.fetchReef(F,v=>tell(.10+.40*v));tell(.52);await new Promise(q=>setTimeout(q,30));const m=window.makeReef({T,scene:s,cam,hours,veilA,veilB,cast:meadow.sun,tex:village.tex,files:F,packet});tell(.66);await m.ready;tell(.76);reef=W.reef=m;WARP.reef=warp.make(m.root,0,m.H(2400,132),132);RINGS.reef.push([2400,132,WARP.reef,'shore']);if(window.realmFish)await window.realmFish(m);tell(.86);return m})().catch(e=>{diving=null;throw e})
function place(k){if(k===here)return;here=k;if(isle)isle.show(k==='isle');if(mine)mine.show(k==='mine');if(reef){reef.show(k==='reef');sky.visible=k!=='reef'}village.show(k==='village');meadow.root.visible=k==='meadow';village.arch.visible=k==='meadow'}
// what the light of this hour and this place does to a painted figure: a: in his shade, b: in the light
const NOON=[2.12,2.065,1.94],DIM=[.53,.595,.745],lift=(v,k,lo)=>Math.max(lo,v)*(1-k)+k
function people(x,z,a,b){let w=0
 if(sea(x)&&reef){reef.people(x,z,a,b,want);const c=RINGS.reef[0],e_=c?hypot(x-c[0],z-c[1]):99;if(e_<7){const k=exp(-max(0,e_-1.1)*.75)*(.55+1.2*c[2].f.value);a.y+=.10*k;a.z+=.18*k;b.y+=.08*k;b.z+=.14*k}return want}
 if(deep(x)&&mine){mine.people(x,z,a,b,want);const c=RINGS.mine[0],e_=c?hypot(x-c[0],z-c[1]):99;if(e_<7){const k=exp(-max(0,e_-1.1)*.75)*(.55+1.2*c[2].f.value);a.y+=.12*k;a.z+=.22*k;b.y+=.10*k;b.z+=.18*k}return want}
 if(far(x)){const l=(off(x)?isle:village).lightAt(x,z),L=l.lamp,am=l.amb;w=lum(L);const g=(c,i)=>Math.sqrt((am[c]+l.sun[i]+L[c]*1.15)/NOON[i]*1.18),d=(c,i)=>Math.sqrt((am[c]+l.sun[i]*.05+L[c]*.42)/DIM[i])
  b.set(g('x',0),g('y',1),g('z',2));a.set(d('x',0),d('y',1),d('z',2));const q=max(b.x,b.y,b.z),lo=.62*U.lamp.value+.0;if(q<lo)b.multiplyScalar(lo/max(q,.05));if(q>1.12)b.multiplyScalar(1.12/q);const e=max(a.x,a.y,a.z);if(e>1.05)a.multiplyScalar(1.05/e)
  for(const c of ringsAt(x)){const e_=hypot(x-c[0],z-c[1]);if(e_>9)continue;const k=exp(-max(0,e_-1.1)*.75)*(.55+1.2*c[2].f.value)*(.35+.65*U.lamp.value);a.x+=.05*k;a.y+=.24*k;a.z+=.42*k;b.x+=.05*k;b.y+=.20*k;b.z+=.38*k}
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
function travel(way,move){if(curtain)return;curtain=1;const from=way.ring||null,door=window.realmDoor;let bad=false;if(from)from.goal=1;W.sound.warp()
 // first what is needed there, then he goes. Without a signal he stays, or stands beside the ring
 const cross=async say=>{if(way.to==='isle')try{await fetchIsle(say)}catch(e){console.warn('island',e);bad=true}
  if(way.to==='mine')try{await fetchMine(say)}catch(e){console.warn('mine',e);bad=true}
  if(way.to==='reef')try{await fetchReef(say)}catch(e){console.warn('reef',e);bad=true}
  if(!bad||from){if(bad)Object.assign(way,way.to==='mine'?WAYS.pit:way.to==='reef'?WAYS.shore:WAYS.home,{lost:way.to});move()}if(from){from.goal=0;from.f.value=0}const r=(RINGS[way.to]||[]).find(q=>hypot(q[0]-way.x,q[1]-way.z)<9);if(r&&!bad)r[2].f.value=.7}
 const said=()=>bad?tell(way.lost==='reef'||way.to==='reef'?'ยังลงนครบาดาลไม่ได้':way.lost==='mine'||way.to==='mine'?'ยังไปเหมืองไม่ได้':'ยังไปปราสาทไม่ได้','เช็กสัญญาณ แล้วลองอีกครั้ง'):tell(way.name,way.sub)
 if(door){setTimeout(()=>door.road({village:'town',isle:'isle',mine:'mine',reef:'reef'}[way.to]||'field',async say=>{await cross(say);await door.frames(9,say);if(!bad)warp.land(s,way.x,W.H(way.x,way.z),way.z)},1150).then(()=>{curtain=0;W.sound.land();if(!bad)warp.land(s,way.x,W.H(way.x,way.z),way.z);said()}),from?430:60);return}
 setTimeout(()=>{veil.classList.add('on');setTimeout(async()=>{await cross();warp.land(s,way.x,W.H(way.x,way.z),way.z);W.sound.land();setTimeout(()=>{veil.classList.remove('on');curtain=0;said()},140)},270)},430)}
village.bang=d=>W.sound.bang(d)
Object.assign(W,{hours,tell,warp,village,fetchIsle,toCastle:()=>({...WAYS.isle}),toMine:()=>({...WAYS.mine}),fetchMine,toReef:()=>({...WAYS.reef}),fetchReef,ring:window.ISLEFILE?[CX,CZ]:null,sights:village.sights.concat([[1200,24,-62],[1200,12,-34],[1219.6,5,-33],[1180.4,5,-33],[1249.8,4,-1],[1157,2,4]],window.MINEFILE?[[1800,5,-9],[1800,4,-19],[1781.8,2,-8.4],[1817.4,2,-9.6],[1765.6,2,6.4],[1833.6,2,-8]]:[],window.REEFFILE?[[2400,7,121],[2310,3,60],[2492,4,56],[2312,3,-42],[2490,3,-44],[2400,4,-14],[2400,2,-108]]:[]),
 H:(x,z)=>sea(x)?reef?reef.H(x,z):0:deep(x)?mine?mine.H(x,z):0:off(x)?isle?isle.H(x,z):0:far(x)?0:meadow.H(x,z),
 allowed:(x,z)=>sea(x)?!!reef&&reef.allowed(x,z):deep(x)?!!mine&&mine.allowed(x,z):off(x)?!!isle&&isle.allowed(x,z):far(x)?village.allowed(x,z):meadow.allowed(x,z)&&!posts.some(p=>hypot(x-p[0],z-p[1])<.62),
 road:(x,z)=>far(x)?0:meadow.road(x,z),
 ray:(x,y,z,dx,dy,dz,l)=>sea(x)&&reef?reef.ray(x,y,z,dx,dy,dz,l):deep(x)&&mine?mine.ray(x,y,z,dx,dy,dz,l):off(x)&&isle?isle.ray(x,y,z,dx,dy,dz,l):far(x)?mouth&&hypot(x-MX,z-MZ)<16?min(village.ray(x,y,z,dx,dy,dz,l),mouth.ray(x-600,y,z,dx,dy,dz,l)):village.ray(x,y,z,dx,dy,dz,l):meadow.ray(x,y,z,dx,dy,dz,l),
 chart:(x,z)=>meadow.chart(x,z),
 mood(k){U.dusk.value=k;meadow.mood(k,true)},
 vista(t,a){(here==='reef'?reef:here==='mine'?mine:here==='isle'?isle:here==='village'?village:meadow).vista(t,a);sky.position.copy(cam.position)},
 people,
 // the hero: which way the light comes from (never at a jump), and its colours
 dressed(outfit,p,dt){const w=people(p.x,p.z,A,B);dir.lerp(w,1-exp(-max(dt,.001)*4)).normalize();outfit.lit.value.copy(dir);outfit.tone(A,B);return dir},
 frame(t,p){const dt=min(.1,max(0,t-(W.was??t)));W.was=t;hours.frame(dt,t);place(sea(p.x)&&reef?'reef':deep(p.x)&&mine?'mine':off(p.x)&&isle?'isle':far(p.x)?'village':'meadow');hours.lights();warp.frame(dt);village.warpK.value=1+WARP.village.f.value*1.4
  if((saved+=dt)>5&&hold==='auto'){saved=0;try{localStorage.setItem(KEY,hours.hour.toFixed(3))}catch{}}
  // the meadow's own paint, for this hour
  {const n=U.lamp.value;D.lit.value.copy(U.lit.value);D.lit.value.x*=1-.12*n;D.lit.value.y*=1+.02*n;D.lit.value.z*=1+.16*n;D.night.value=n}D.shade.value.copy(U.shade.value);D.mid.value.copy(D.shade.value).lerp(D.lit.value,.68);const f=U.low.value,m=U.mid.value;D.air.value.set((f.x*.6+m.x*.4)/.624,(f.y*.6+m.y*.4)/.852,(f.z*.6+m.z*.4)/.996);meadow.tint(U.cloud.value)
  if(here==='meadow')meadow.frame(t,p);else if(here==='reef'){if(reef.eased!==meadow.level)reef.ease(reef.eased=meadow.level);reef.frame(t,p)}else if(here==='mine'){if(mine.eased!==meadow.level)mine.ease(mine.eased=meadow.level);mine.frame(t,p)}else if(here==='isle'){if(isle.eased!==meadow.level)isle.ease(isle.eased=meadow.level);isle.frame(t,p);sky.userData.clouds.rotation.y=t*.0016}else{if(eased!==meadow.level)village.ease(eased=meadow.level);village.frame(t,p);if(mouth)mouth.frame(t,p);if(tide)tide.frame(t,p);sky.userData.clouds.rotation.y=t*.0016}},
 time:{get:()=>hold,text:hours.text,part:hours.part,set(k){hold=STOPS[k]?k:'auto';hours.hold(STOPS[k]||null);try{localStorage.setItem('nine.time',hold)}catch{}}},
 // the two gates. Tells where he comes out when he walks through one
 crossing(x,z){for(const [a,b,r,k] of ringsAt(x))if(hypot(x-a,z-b)<1.18)return {...WAYS[k],ring:r};return null},
 // while the light gathers it draws him to the middle
 pull(p,dt){const k=1-exp(-dt*7);for(const [a,b] of RINGS[here]||[])if(hypot(p.x-a,p.z-b)<2){p.x+=(a-p.x)*k;p.z+=(b-p.z)*k}},
 warps:()=>(RINGS[here]||[]).map(([x,z])=>({x,z})),sound:{warp(){},land(){},bang(){}},
 // for the picture of his face the meadow stands still at noon
 pose(on){if(on){place('meadow');hours.set(12.5);hours.lights()}else{place('village');hours.set(hold==='auto'?h0:STOPS[hold])}},
 // a curtain falls, he is there, the name of the place appears
 travel,
 // the way to the other place, for the quest's arrow
 door:()=>here==='reef'?{x:2400,z:132,name:'วงวาปกลับหมู่บ้าน'}:here==='mine'?{x:1800,z:30,name:'วงวาปกลับหมู่บ้าน'}:here==='isle'?{x:1200,z:58.2,name:'วงวาปกลับหมู่บ้าน'}:here==='village'?{x:CENTRE.village[0],z:CENTRE.village[1],name:'วงวาปไปทุ่ง'}:{x:CENTRE.meadow[0],z:CENTRE.meadow[1],name:'วงวาปไปหมู่บ้าน'}})
Object.defineProperty(W,'place',{get:()=>here});Object.defineProperty(W,'travelling',{get:()=>curtain>0});place('village');return W}
