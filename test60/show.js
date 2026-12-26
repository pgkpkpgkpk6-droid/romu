// The hero on show: what he does in the window where he is looked at. He turns to whoever opens it, answers a touch, shows what he has just put on.
// Only his body, a soft shadow under his feet and the lens move here; things, numbers and saves are not touched.
window.makeShow=function({T,scene,soul,hero,outfit}){
const {sin,cos,min,max,abs,exp,PI,random}=Math,V=T.Vector3,C=T.Color
// a soft dark patch under each foot and a wide faint one: he stands on the dial, he does not float over it
const cv=document.createElement('canvas');cv.width=cv.height=128;{const g=cv.getContext('2d'),blob=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(4,10,34,${a})`);q.addColorStop(.45,`rgba(4,10,34,${a*.62})`);q.addColorStop(1,'rgba(4,10,34,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};blob(64,64,62,50,.50);blob(44,62,24,30,.55);blob(84,66,24,30,.55)}
const pad=new T.Mesh(new T.PlaneGeometry(.86,.86).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));pad.layers.set(1);pad.visible=false;pad.renderOrder=-1;scene.add(pad)
const back=new V(),side=new V(),cool=new C(.42,.66,1.25),warm=new C(1.05,.74,.42),was=new C(0,0,0)
let t=9,met=0,lastTouch=-9,taps=0,now=0,next=null
const free=()=>soul.sword==='back'&&!soul.sheath&&!soul.draw
// one thing after another: what he is doing runs out first when the sword is to be drawn, for that needs both hands free
function act(k,after){if(!free()&&!after){next={k,at:now+.9};return}if(!free())return;if(k==='flick'&&!after&&(soul.gest||soul.emote||soul.gw>.04)){if(soul.emote)soul.stop();soul.gest=null;next={k,at:now+.42};return}next=null;soul.begin(k)}
const from=(...L)=>L[Math.floor(random()*L.length)]
let lastDid='';const fresh=(...L)=>{const k=from(...L.filter(x=>x!==lastDid));lastDid=k;return k}
function see(v){soul.look=v;soul.lookT=2.6}
return {pad,
 // the window opens: the lens comes nearer, he looks up and greets; the first time he bows
 open(viewer){t=0;next=null;soul.stop();soul.gest=null;soul.wait=6+random()*6;soul.cheer(.35);see(viewer);this.eye=viewer;this.greet=met++?random()<.4?'fold':'':'greet'},
 close(){pad.visible=false;next=null;this.greet=''},
 // where the lens stands for this picture
 lens(dt,spin){t+=dt;now+=dt;if(next&&now>=next.at){const k=next.k;next=null;act(k,true)}if(this.greet&&t>.42){const k=this.greet;this.greet='';if(k==='greet')soul.play('greet');else act(k)}const e=exp(-t*3.6)*(1+t*3.6);return {spin:spin-e*1.05,d:6.2+e*1.9,y:.90+e*.10}},
 // light from behind on both sides, and the shadow on the dial
 light(a){back.set(sin(a+PI-.75),.55,cos(a+PI-.75));side.set(sin(a+PI+.85),.35,cos(a+PI+.85));outfit.rim(.62,back,cool,side,warm);const s=sin(hero.rotation.y),c=cos(hero.rotation.y),f=soul.foot,mx=(f[0].wx+f[1].wx)/2,mz=(f[0].wz+f[1].wz)/2;pad.visible=true;pad.position.set(mx,hero.position.y+.006,mz);pad.rotation.y=hero.rotation.y},
 dark(){outfit.rim(0,back,was,side,was);pad.visible=false},
 // a finger on him: part 0 head, 1 trunk and arms, 2 legs; from behind it is the sword that is touched
 touch(part,behind){see(this.eye);taps=now-lastTouch<1.6?taps+1:0;const quick=now-lastTouch<.45;lastTouch=now;if(quick&&taps<3)return;soul.wait=9+random()*8
  if(taps>=4){taps=0;soul.startle(1);if(free()){next=null;soul.play('laugh')}return}
  if(part===0){soul.startle(.55);act(fresh('hair','shade','look'))}
  else if(part===2)act(fresh('toes','sigh'))
  else if(behind)act('sword')
  else{const k=fresh('wave','fold','pump','roll','arms');if(k==='wave'){next=null;if(free())soul.play('wave')}else act(k)}},
 // something new to wear: a full turn to show it; a new sword is tried in the air; what comes off is let go with a hand through the hair
 wore(slot,on){soul.cheer(.8);soul.wait=9+random()*8;if(slot==='weapon')act('flick');else act(on?'turn':'hair')},
 used(){soul.cheer(.9);act('pump')}}}
