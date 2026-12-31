/* One meadow for a party: the same slimes and the same king on every phone of the party.
   One phone (the server says which: the one who has been there longest) thinks for the monsters and tells the others where they go, when they gather for a blow and where it will land.
   The others play that on their own glass; whether a blow hits is judged by each for himself, by what he sees. Whoever strikes tells everybody; the thinking phone takes it off the monster's life.
   Everybody near gets the whole EXP, a little more for every friend, and his own things on the ground.
   Alone, or with friends elsewhere, nothing of this runs and the meadow is as it always was.
   window.makeShare(G) -> {on, follow, n, level, …}; game.js asks it at a few places (S.share). */
window.makeShare=function(G){
const {S,P,link,mates,W,CB}=G,{min,max,abs,hypot,round,random,sin,cos,atan2,exp,PI}=Math,NEAR=48,HELP=2.3,r2=v=>round(v*100)/100
const ST=['idle','roam','home','chase','wind','leap','rest','stun','think','brace','roll','spit','call']
const api={on:false,follow:false,n:1,level:1,bonus:1,lack:1}
let out=[],told=[],wait=0,seq=0,mine=[],acks={},hits=[],asked=0,full=false,wasHost=null,help=0,helped=null
const friends=()=>{const L=[];if(!link.party)return L;for(const m of mates.list.values())if(!m.ghost&&m.party===link.party.id&&m.x<300)L.push(m);return L}
const ids=()=>new Set((link.party?link.party.m:[]).map(m=>m.pid))
/* ---- who is here ---- */
let L=[],due=0
function count(){const was=api.on,wf=api.follow;L=friends();api.on=!!(link.ready&&link.party&&P.x<300&&L.length&&!G.away());api.n=api.on?L.length+1:1;api.bonus=api.on?1+.1*(api.n-1):1
 api.follow=api.on&&link.host!==null&&link.host!==link.pid
 if(api.on){let sum=CB.levelNow();for(const m of L)sum+=m.lv||1;api.level=max(1,round(sum/api.n))}
 if(api.on!==was||api.follow!==wf){mine=[];hits=[];out=[];told=[];acks={};if(api.on&&api.follow){asked=0;for(const t of S.targets){t.net=null;t.prey=0}}else if(api.on)full=true;else for(const t of S.targets){t.prey=0;t.net=null}}
 // the king asleep grows with the number of those who come for him
 if(!api.follow)for(const t of S.targets)if(t.boss&&!t.awake&&!(t.respawn>0)&&t.crowd!==api.n)W.born(t)}
// the king is stronger against many; slimes stay what they are
api.thick=t=>{if(!t.boss)return 1;t.crowd=api.n;return 1+.55*(api.n-1)}
api.levelOf=own=>api.on?api.level:own
/* ---- whom a monster is after ---- */
class Prey{constructor(){this.m=null}get x(){return this.m.x}get z(){return this.m.z}get bx(){return this.m.x}get bz(){return this.m.z}get y(){return this.m.y}get down(){return this.m.down||!mates.get(this.m.pid)}get busy(){return false}get safe(){return false}get id(){return this.m.pid}}
const preys=new Map(),of=m=>{let p=preys.get(m.pid);if(!p)preys.set(m.pid,p=new Prey());p.m=m;return p}
const dist=(t,a)=>hypot(a.bx-t.x,a.bz-t.z)
// a slime: whoever struck it last, else the nearest. The king: another one every time he makes up his mind
api.prey=t=>{if(!api.on)return W.ME;let who=t.prey?mates.get(t.prey):null;if(t.prey&&(!who||who.down||who.party!==(link.party&&link.party.id)||hypot(who.x-t.x,who.z-t.z)>19)){t.prey=0;who=null;t.own=false}
 if(t.boss&&t.awake){if(t.st==='think'&&t.was_!=='think'){const c=[W.ME,...L.map(of)].filter(a=>!a.down&&dist(t,a)<17);if(c.length){const a=c[random()*c.length|0];t.prey=a===W.ME?0:a.id;t.own=a===W.ME;who=t.prey?mates.get(t.prey):null}}t.was_=t.st}
 if(who)return of(who);if(t.anger>0&&t.own&&!P.down)return W.ME
 let best=W.ME,bd=P.down?1e9:dist(t,W.ME);for(const m of L){if(m.down)continue;const d=hypot(m.x-t.x,m.z-t.z);if(d<bd){bd=d;best=of(m)}}return best}
/* ---- the phone that thinks: what is new since the last word ---- */
const key=t=>S.targets.indexOf(t),line=(t,i)=>[i,r2(t.x),r2(t.z),round(t.hp),ST.indexOf(t.st),r2(t.want||0),round((t.anger||0)*10)/10],card=(t,i)=>[...line(t,i),t.lv,t.maxHp,r2(t.atk),r2(t.respawn>0?t.respawn:0),r2(t.hx),r2(t.hz),t.awake?1:0,t.rank]
function watch(){const e=[];S.targets.forEach((t,i)=>{const w=told[i]||(told[i]={x:1e9,hp:-1,st:'',dead:t.respawn>0,awake:!!t.awake,rage:0})
  const dead=t.respawn>0;if(dead!==w.dead){w.dead=dead;if(dead)e.push(['k',i,r2(min(t.respawn,1e4)),t.killer||0]);else e.push(['b',card(t,i)]);w.st=t.st;w.hp=t.hp;w.x=t.x;w.z=t.z}
  if(dead)return;if(t.st!==w.st){if(t.st==='wind'||t.st==='brace')e.push(['w',i,t.st==='wind'?0:1,r2(t.x0),r2(t.z0),r2(t.x1),r2(t.z1),r2(t.timer),r2(t.dur||.55),r2(t.high||0),r2(t.want),t.rage>0?1:0]);else if((w.st==='wind'||w.st==='brace')&&t.st!=='leap'&&t.st!=='roll')e.push(['x',i]);w.st=t.st;w.say=true}
  if(t.boss){if(!!t.awake!==w.awake){w.awake=!!t.awake;e.push(['a',i,w.awake?1:0])}const rage=t.rage>0;if(rage!==!!w.rage){w.rage=rage;e.push(['r',i,rage?r2(t.rage):0])}}})
 for(const q of W.shots)if(q.on&&!q.said){q.said=true;e.push(['q',r2(q.x0),r2(q.z0),r2(q.y0),r2(q.x1),r2(q.z1),r2(q.dur),r2(q.atk)])}else if(!q.on)q.said=false
 return e}
function news(){const m=[];S.targets.forEach((t,i)=>{if(t.respawn>0)return;const w=told[i];if(!w)return;const go=hypot(t.x-w.x,t.z-w.z);if(go>.06||round(t.hp)!==w.hp||w.say||abs((t.anger||0)-(w.anger||0))>1.5){w.x=t.x;w.z=t.z;w.hp=round(t.hp);w.say=false;w.anger=t.anger||0;m.push(line(t,i))}else w.anger=(w.anger||0)-wait_>0?w.anger-wait_:0});return m}
let wait_=.15
/* ---- those who follow: what they are told ---- */
function dress(t,c){t.lv=c[7];t.maxHp=c[8];t.atk=c[9];t.hx=c[11];t.hz=c[12];if(c[14]!==undefined)t.rank=c[14]}
function be(t,l,jump){const n=t.net||(t.net={});n.x=l[1];n.z=l[2];n.hp=l[3];n.st=ST[l[4]]||'idle';n.yaw=l[5];t.anger=l[6];if(jump||hypot(t.x-n.x,t.z-n.z)>5){t.x=n.x;t.z=n.z}
 if(!['wind','leap','brace','roll'].includes(t.st))t.st=n.st;bar(t)}
function bar(t){let p=0;const i=key(t);for(const h of mine)if(h[1]===i)p+=h[2];const was=t.hp;t.hp=max(0,min(t.maxHp,(t.net?t.net.hp:t.hp)-p));t.hpBar.scale.x=max(.001,t.hp/t.maxHp);t.hpBar.position.x=(t.hpBar.scale.x-1)*.5;if(t.boss)W.hearts(t)}
const tell={
 b(e){const c=e[1],t=S.targets[c[0]];if(!t)return;W.born(t);dress(t,c);t.net=null;t.x=c[1];t.z=c[2];t.y=G.H(t.x,t.z);W.nameTag(t);be(t,c,true);if(t.mini)W.dust(t.x,t.y,t.z,5,2)},
 k(e){const t=S.targets[e[1]];if(!t||t.respawn>0)return;t.killer=e[3];mine=mine.filter(h=>h[1]!==e[1]);W.die(t);t.respawn=max(.05,e[2])},
 w(e){const t=S.targets[e[1]];if(!t||t.respawn>0)return;W.unwarn(t.w);t.w=null;t.x0=e[3];t.z0=e[4];t.x1=e[5];t.z1=e[6];t.dur=e[8];t.high=e[9];t.want=e[10];t.air=0;const late=min(.12,e[7]*.2);t.timer=max(.12,e[7]-late);t.done=false
  if(e[2]){t.st='brace';const len=hypot(t.x1-t.x0,t.z1-t.z0);t.w=W.warn(t.x0,t.z0,1.35,t.timer+.55,t.want,len+1.2)}else{t.st='wind';t.w=W.warn(t.x1,t.z1,t.boss?3.1:1.15,t.timer+t.dur)}},
 x(e){const t=S.targets[e[1]];if(t){W.unwarn(t.w);t.w=null;if(['wind','brace'].includes(t.st))t.st='rest'}},
 a(e){const t=S.targets[e[1]];if(!t)return;if(e[2]){if(!t.awake){t.awake=true;CB.say('ราชาสไลม์ตื่นแล้ว! ระวังวงแดง')}}else{t.awake=false;t.rage=t.anger=0;W.unwarn(t.w);t.w=null;t.st='think';t.drops=0}},
 r(e){const t=S.targets[e[1]];if(!t)return;t.rage=e[2];if(e[2])W.roar(t);else CB.say('ราชาสไลม์หายคลั่งแล้ว รีบตี!',2000)},
 q(e){W.shoot(...e.slice(1))}}
// a monster on a phone that follows
api.puppet=(t,dt)=>{if(t.rage>0)t.rage=max(0,t.rage-dt);if(t.anger>0)t.anger=max(0,t.anger-dt);const st=t.st;if(st==='wind'||st==='leap'||st==='brace'||st==='roll'){W.blow(t,dt);if(!['wind','leap','brace','roll'].includes(t.st)&&t.net){t.net.x=t.x;t.net.z=t.z}return}
 const n=t.net;if(!n){t.air=0;t.sq*=exp(-6*dt);return}const dx=n.x-t.x,dz=n.z-t.z,d=hypot(dx,dz);t.want=n.yaw
 if(d>.05){const k=1-exp(-dt*7.5);t.x+=dx*k;t.z+=dz*k;t.hop+=dt*(2.5/Math.sqrt(t.size));const f=t.hop%1,up=sin(PI*min(1,f*1.35));t.air=.34*Math.sqrt(t.size)*up;t.sq=f>.74?.24:-.08*up;t.want=d>.25?atan2(dx,dz):n.yaw}
 else{t.x=n.x;t.z=n.z;t.sq=st==='spit'?.12:st==='call'?.2+.1*sin(G.time()*30):st==='idle'?0:t.sq*exp(-6*dt);t.air=st==='idle'?.16*max(0,sin(G.time()*3+t.hx))**3:t.boss&&!t.awake?.2*max(0,sin(G.time()*2))**3:0}}
/* ---- blows ---- */
// mine, on a phone that follows: seen at once, counted by the other
api.strike=(t,dmg,heavy,light,h)=>{const i=key(t);hits.push([i,dmg,(heavy?1:0)|(light?2:0)|(h&&h.burn?4:0)|(h&&h.bane?8:0),h&&h.loft?r2(h.loft):0,h&&h.hold?r2(h.hold):0,h&&h.down?r2(h.down):0]);mine.push([seq+1,i,dmg,performance.now()]);if(!light)CB.award(8);bar(t)}
// mine, on the phone that thinks: the others see the number
api.shown=(t,dmg,heavy,light,h)=>{if(api.on&&!api.follow)hits.push([key(t),dmg,(heavy?1:0)|(light?2:0)|(h&&h.burn?4:0)|(h&&h.bane?8:0),0,0,0])}
const EMBER={burn:1}
/* ---- the wire ---- */
link.listen('fight',(f,pid)=>{if(!f||typeof f!=='object')return;const m=mates.get(pid)
 if(f.u&&f.u===link.pid){if(P.down)G.rise(m?m.name:'เพื่อน');return}
 if(!api.on)return
 if(f.w&&!api.follow)full=true
 if(f.h&&Array.isArray(f.h)){for(const h of f.h.slice(0,24)){const t=S.targets[h[0]];if(!t||t.respawn>0||!(h[1]>0&&h[1]<20000))continue;if(h[2]&4&&S.boon)S.boon.burn(t,.9);if(h[2]&8&&S.cards)S.cards.bane(t,.9);if(!api.follow){t.killer=pid;t.prey=pid;t.own=false;W.trainHit(t,round(h[1]),!!(h[2]&1),!!(h[2]&2),m?of(m):W.ME,h[2]&12?EMBER:null);if(h[3]||h[4]||h[5])W.lift(t,{loft:h[3],hold:h[4],down:h[5]})}W.spatter(t,h[1],!!(h[2]&1))}if(!api.follow&&f.s)acks[pid]=f.s}
 if(pid!==link.host||!api.follow)return
 if(f.a&&f.a[link.pid]){const a=f.a[link.pid];mine=mine.filter(h=>h[0]>a)}
 if(f.all){asked=1e9;for(const c of f.all){const t=S.targets[c[0]];if(!t)continue;const dead=c[10]>0;if(dead){if(!(t.respawn>0)){t.far=true;W.unwarn(t.w);t.w=null;t.g.visible=false;t.mark.visible=false;t.anger=0}t.respawn=c[10]}else{if(t.respawn>0||t.lv!==c[7]||t.maxHp!==c[8])W.born(t);dress(t,c);W.nameTag(t);t.awake=!!c[13];be(t,c,hypot(t.x-c[1],t.z-c[2])>3)}}}
 if(f.e)for(const e of f.e)if(tell[e[0]])tell[e[0]](e)
 if(f.m)for(const l of f.m){const t=S.targets[l[0]];if(t&&!(t.respawn>0))be(t,l)}})
link.listen('clear',()=>{api.on=api.follow=false;L=[]})
/* ---- every frame, after the monsters have moved ---- */
api.frame=dt=>{if((due-=dt)<=0){due=.25;count()}
 if(!api.on){help=0;return}const now=performance.now();if(mine.length&&now-mine[0][3]>2500)mine=mine.filter(h=>now-h[3]<2500)
 let e=null;if(!api.follow){e=watch();if(e.length)out.push(...e)}
 if((wait-=dt)<=0||out.length&&wait<.09||hits.length&&wait<.07){wait_=.15;wait=.15;const f={};if(!api.follow){if(full){full=false;told=[];out=[];f.all=S.targets.map(card);watch()}else{if(out.length)f.e=out.splice(0,20);const m=news();if(m.length)f.m=m}if(Object.keys(acks).length){f.a=acks;acks={}}}
  else if(now>asked){asked=now+1500;f.w=1}
  if(hits.length){f.h=hits.splice(0,24);f.s=++seq}
  if(Object.keys(f).length)link.say('f',f.h||!api.follow?0:1,f)}
 // a friend who has fallen: stand beside him for a moment
 let fallen=null;if(!P.down&&!S.act&&P.real<.3)for(const m of L)if(m.down&&hypot(m.x-P.x,m.z-P.z)<1.75)fallen=m
 if(fallen){if(helped!==fallen)help=0;helped=fallen;const was=help;help+=dt;G.helping(fallen,min(1,help/HELP));if(was<HELP&&help>=HELP){link.say('f',0,{u:fallen.pid});G.helping(null,0);help=-2}}else if(helped){helped=null;help=0;G.helping(null,0)}}
api.friends=()=>L
api.ids=ids
return api}
