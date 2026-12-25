/* The throne in the guild's castle: one more place the lens can go to. While the guild window is open on the island the hero stands beside it,
   the great cloth of the guild behind him. window.makeSeat(G) -> somebody for post.js, like the banner court of the village */
window.makeSeat=function(G){
const {T,cam,field,post}=G,{sin,cos,max,hypot,PI,atan}=Math,V=T.Vector3,X=1200,Z=-54.6,FLOOR=3.08,BACK=-58.6,FAR=14.4,EYE=5.1
const sign=post.sign('บัลลังก์กิลด์','ปราสาท'),home=post.sign('หมู่บ้านโคมลอย','วงวาปกลับ'),m4=new T.Matrix4(),up=new V(0,1,0),aim=new V(),h1=new V(),h2=new V(),h3=new V(),HIMA=new V(.88,.85,.92),HIMB=new V(1.10,1.05,1.0)
// from the middle of the hall, upright: what is off the middle is moved there by shifting the lens. The cloth reaches from 4.9 to 11.3 metres, the throne to 6.8
function lens(goal){const w=innerWidth,h=innerHeight,b=G.box(),s=b.span||[1.1,5.3],a=b.hero||w>h?[3.0,w>h?11.4:10.6]:[2.75+2.11*s[0],2.95+2.11*s[1]],k=(b.y1-b.y0)/(a[1]-a[0]),row=b.y1-(EYE-a[0])*k,col=(b.x0+b.x1)/2
 goal.p.set(X,EYE,BACK+FAR);aim.set(X,EYE,BACK);m4.lookAt(goal.p,aim,up);goal.q.setFromRotationMatrix(m4);goal.f=2*atan(h/k/2/FAR)*180/PI;goal.sy=1-2*row/h;goal.sx=2*col/w-1;goal.az=0;return goal}
function light(fit){h3.copy(field.people(X,Z,h1,h2));h1.lerp(HIMA,.72);h2.lerp(HIMB,.76);h3.lerp(aim.set(-.40,.62,.48),.86).normalize();fit.tone(h1,h2);fit.lit.value.copy(h3)}
return {name:'บัลลังก์กิลด์',pill:'เปิดกิลด์',icon:'guild',isle:true,x:X,z:Z,floor:FLOOR,tall:3.8,wide:.3,reach:4.4,near:3.6,yaw:0,sign,here:true,court:true,cut:true,light,lens,open:()=>G.open(),to:()=>({x:X,z:Z+2.6,stop:.6}),
 stage(){const b=G.box();return b.hero===false?null:{x:X-1.62,y:FLOOR,z:Z+.1,yaw:.34}},
 frame(dt){const on=field.place==='isle';home.show(dt,X,3.05,58.2,on?hypot(cam.position.x-X,cam.position.z-58.2):99,on&&!post.view.on)}}}
