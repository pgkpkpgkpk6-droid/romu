/* ==== ALIVE: the hero's body, face, hair and clothes ====
   Pose engine written for this game. Two sources of movement:
   - poses drawn by hand as numbers (metres and radians in the hero's own space: +x his left, +y up, +z ahead) and solved with inverse kinematics,
     so hands, feet, elbows, knees and the sword land exactly where they are told to
   - two loops for walking and running and one fall (Universal Animation Library, Quaternius, CC0) plus the small unrest of a real person standing (motion capture, CMU)
   Everything is joined by inertial blending: a change of pose starts from where the body is and how fast it was moving. */
window.makeAlive=function(D){
const {sin,cos,min,max,abs,exp,sqrt,hypot,atan2,acos,PI,floor,sign,random,pow}=Math,F=n=>new Float64Array(n)
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ss=t=>(t=clamp(t,0,1),t*t*(3-2*t)),wrap=a=>atan2(sin(a),cos(a)),near=(v,to,rate,dt)=>v+(to-v)*(1-exp(-rate*dt)),rnd=(a,b)=>a+(b-a)*random()
// ---- quaternions in flat arrays
const mul=(o,i,a,j,b,k)=>{const ax=a[j],ay=a[j+1],az=a[j+2],aw=a[j+3],bx=b[k],by=b[k+1],bz=b[k+2],bw=b[k+3];o[i]=aw*bx+ax*bw+ay*bz-az*by;o[i+1]=aw*by-ax*bz+ay*bw+az*bx;o[i+2]=aw*bz+ax*by-ay*bx+az*bw;o[i+3]=aw*bw-ax*bx-ay*by-az*bz}
const conj=(o,i,a,j)=>{o[i]=-a[j];o[i+1]=-a[j+1];o[i+2]=-a[j+2];o[i+3]=a[j+3]}
const unit=(o,i)=>{const l=1/(hypot(o[i],o[i+1],o[i+2],o[i+3])||1);o[i]*=l;o[i+1]*=l;o[i+2]*=l;o[i+3]*=l}
const rot=(o,i,q,j,x,y,z)=>{const a=q[j],b=q[j+1],c=q[j+2],w=q[j+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[i]=x+w*tx+b*tz-c*ty;o[i+1]=y+w*ty+c*tx-a*tz;o[i+2]=z+w*tz+a*ty-b*tx}
const euler=(o,i,x,y,z)=>{const a=cos(x/2),b=cos(y/2),c=cos(z/2),d=sin(x/2),e=sin(y/2),f=sin(z/2);o[i]=d*b*c+a*e*f;o[i+1]=a*e*c-d*b*f;o[i+2]=a*b*f-d*e*c;o[i+3]=a*b*c+d*e*f} // order YXZ
const spin=(o,i,x,y,z,a)=>{const s=sin(a/2);o[i]=x*s;o[i+1]=y*s;o[i+2]=z*s;o[i+3]=cos(a/2)}
const between=(o,i,ax,ay,az,bx,by,bz)=>{const w=1+ax*bx+ay*by+az*bz;if(w<1e-6){const l=hypot(ax,az)||1;o[i]=az/l;o[i+1]=0;o[i+2]=-ax/l;o[i+3]=0;return}o[i]=ay*bz-az*by;o[i+1]=az*bx-ax*bz;o[i+2]=ax*by-ay*bx;o[i+3]=w;unit(o,i)}
const slerp=(o,i,a,j,b,k,t)=>{let d=a[j]*b[k]+a[j+1]*b[k+1]+a[j+2]*b[k+2]+a[j+3]*b[k+3],s=d<0?-1:1;d*=s;let u=1-t,v=t;if(d<.9995){const h=acos(d),n=1/sin(h);u=sin(u*h)*n;v=sin(v*h)*n}v*=s;for(let n=0;n<4;n++)o[i+n]=u*a[j+n]+v*b[k+n];unit(o,i)}
const T=F(96),V=F(24) // scratch
// ---- the skeleton: 21 joints, parents first
const R=D.R,N=21,AT={};R.forEach((b,i)=>AT[b]=i);const PAR=D.parent.map(p=>p<0?-1:AT[p]),BASE=F(63),BW=F(84),RQ=F(84),RP=F(63);for(let i=0;i<N;i++){for(let k=0;k<3;k++){BASE[i*3+k]=D.base[i][k];RP[i*3+k]=D.restP[i][k]}for(let k=0;k<4;k++){BW[i*4+k]=D.baseW[i][k];RQ[i*4+k]=D.restQ[i][k]}}
const DESC=[...Array(N)].map((_,i)=>{const o=[i];for(let j=i+1;j<N;j++)if(o.includes(PAR[j]))o.push(j);return o})
const HIP=0,SPN=1,CHE=2,NEK=3,HED=4,CR=5,AR=6,ER=7,HR=8,CL=9,AL=10,EL=11,HL=12,LR=13,KR=14,FR=15,TR=16,LL=17,KL=18,FL=19,TL=20
const LIMB={};for(const [i,j,k,px,py,pz] of [[AR,ER,HR,0,0,-1],[AL,EL,HL,0,0,-1],[LR,KR,FR,0,0,1],[LL,KL,FL,0,0,1]]){const u=[0,1,2].map(n=>BASE[j*3+n]-BASE[i*3+n]),f=[0,1,2].map(n=>BASE[k*3+n]-BASE[j*3+n]),l1=hypot(...u),l2=hypot(...f);let h=[u[1]*-pz-u[2]*-py,u[2]*-px-u[0]*-pz,u[0]*-py-u[1]*-px];const n=hypot(...h);h=h.map(v=>v/n);
 LIMB[i]={i,j,k,l1,l2,h,u0:u.map(v=>v/l1)}}
const SHIN={};for(const i of [LR,LL]){const {j,k}=LIMB[i],v=[0,1,2].map(n=>BASE[k*3+n]-BASE[j*3+n]),l=hypot(...v);SHIN[i]=v.map(x=>x/l)}
const HAND={};for(const [i,b] of [[HR,8],[HL,2]]){const [a,p]=D.axes[b],c=[a[1]*p[2]-a[2]*p[1],a[2]*p[0]-a[0]*p[2],a[0]*p[1]-a[1]*p[0]];HAND[i]=F(4);basis(HAND[i],0,...a,...p,...c)}
function basis(o,i,ax,ay,az,bx,by,bz,cx,cy,cz){const t=ax+by+cz;let x,y,z,w;if(t>0){const s=.5/sqrt(t+1);w=.25/s;x=(bz-cy)*s;y=(cx-az)*s;z=(ay-bx)*s}else if(ax>by&&ax>cz){const s=2*sqrt(1+ax-by-cz);w=(bz-cy)/s;x=.25*s;y=(bx+ay)/s;z=(cx+az)/s}else if(by>cz){const s=2*sqrt(1+by-ax-cz);w=(cx-az)/s;x=(bx+ay)/s;y=.25*s;z=(cy+bz)/s}else{const s=2*sqrt(1+cz-ax-by);w=(ay-bx)/s;x=(cx+az)/s;y=(cy+bz)/s;z=.25*s}o[i]=x;o[i+1]=y;o[i+2]=z;o[i+3]=w;unit(o,i)}
// how the sword lies in the right hand: blade up, edge ahead
const GRIP=F(4),GRIPI=F(4);GRIP.set(D.grip);conj(GRIPI,0,GRIP,0)
const FORE={};for(const [e,h] of [[ER,HR],[EL,HL]]){const v=[0,1,2].map(n=>BASE[h*3+n]-BASE[e*3+n]),l=hypot(...v);FORE[h]=v.map(x=>x/l)}
// ==== what an arm of flesh and bone can do ====
// f, h: forearm and hinge at rest; a, p, t: along the hand, out of the palm, towards the thumb
const ANA={};for(const [i,k,b] of [[AR,HR,8],[AL,HL,2]]){const f=FORE[k],h0=LIMB[i].h,d=h0[0]*f[0]+h0[1]*f[1]+h0[2]*f[2];let h=h0.map((v,n)=>v-d*f[n]);const l=hypot(...h);h=h.map(v=>v/l);const q0=F(4);basis(q0,0,...f,...h,f[1]*h[2]-f[2]*h[1],f[2]*h[0]-f[0]*h[2],f[0]*h[1]-f[1]*h[0]);q0[0]*=-1;q0[1]*=-1;q0[2]*=-1;const [a,p2,t]=D.axes[b];ANA[i]=ANA[k]={f,h,a,p:p2,t,q0,s:i===AR?-1:1}}
// radians: fold (+ towards the palm), lean (+ towards the little finger), turn (+ palm down). soft from the first number, never past the second
const FOLDS=[.95,1.20],FOLDL=[-.95,-1.16],LEANU=[.50,.70],LEANR=[-.28,-.42],TURNS=[1.28,1.55],TURNL=[-1.28,-1.55],RL=F(32),WR=F(3),W2=F(3),HN=F(3),QC=F(8),QH=F(8)
const bound=(v,a,b)=>{const lo=v<0?a:b,k=v<0?-1:1,x=v*k,s=abs(lo[0]),m=abs(lo[1]);return x<=s?v:k*(s+(m-s)*Math.tanh((x-s)/(m-s)))}
const over=(v,lo,hi)=>v<lo?lo-v:v>hi?v-hi:0
// the turn of a hand against its forearm (both from rest, in RL[i..]) taken apart into fold, lean and turn
function apart(A,i,o){const f=A.f;if(RL[i+3]<0)for(let n=0;n<4;n++)RL[i+n]=-RL[i+n];const tw=wrap(2*atan2(RL[i]*f[0]+RL[i+1]*f[1]+RL[i+2]*f[2],RL[i+3]));spin(RL,16,f[0],f[1],f[2],-tw);mul(RL,20,RL,16,RL,i);rot(V,16,RL,20,A.a[0],A.a[1],A.a[2]);const x=V[16],y=V[17],z=V[18],al=x*A.a[0]+y*A.a[1]+z*A.a[2];o[0]=atan2(x*A.p[0]+y*A.p[1]+z*A.p[2],al);o[1]=-atan2(x*A.t[0]+y*A.t[1]+z*A.t[2],al);o[2]=A.s*tw;return o}
class Body{constructor(){this.L=F(84);this.G=F(84);this.X=F(63);this.hip=F(3);this.rest()}
 rest(){this.L.set(RQ);this.hip[0]=RP[0];this.hip[1]=RP[1];this.hip[2]=RP[2];this.fk(0)}
 fk(from){const {L,G,X}=this;for(const i of DESC[from]){const p=PAR[i];if(p<0){for(let k=0;k<4;k++)G[k]=L[k];X[0]=this.hip[0];X[1]=this.hip[1];X[2]=this.hip[2]}else{mul(G,i*4,G,p*4,L,i*4);rot(X,i*3,G,p*4,RP[i*3],RP[i*3+1],RP[i*3+2]);X[i*3]+=X[p*3];X[i*3+1]+=X[p*3+1];X[i*3+2]+=X[p*3+2]}}}
 pre(i,q,j){ // turn joint i by q, seen in the hero's space
  const {L,G}=this,p=PAR[i];mul(T,0,q,j,G,i*4);if(p<0)for(let k=0;k<4;k++)L[k]=T[k];else{conj(T,4,G,p*4);mul(L,i*4,T,4,T,0)}unit(L,i*4);this.fk(i)}
 turn(i,x,y,z){if(!x&&!y&&!z)return;euler(T,8,x,y,z);this.pre(i,T,8)}
 set(i,q,j,w=1){ // give joint i this turn in the hero's space
  const {L,G}=this,p=PAR[i];conj(T,4,G,p*4);mul(T,0,T,4,q,j);if(w>=1)for(let k=0;k<4;k++)L[i*4+k]=T[k];else slerp(L,i*4,L,i*4,T,0,w);unit(L,i*4);this.fk(i)}
 align(i,c,x,y,z){const X=this.X;let a=X[c*3]-X[i*3],b=X[c*3+1]-X[i*3+1],d=X[c*3+2]-X[i*3+2];const l=hypot(a,b,d),m=hypot(x,y,z)||1;between(T,12,a/l,b/l,d/l,x/m,y/m,z/m);this.pre(i,T,12)}
 limb(i,tx,ty,tz,px,py,pz){ // two-bone solve; the elbow or knee points to p and the hinge is never twisted
  const M=LIMB[i],{j,k,l1,l2,h}=M,X=this.X;let dx=tx-X[i*3],dy=ty-X[i*3+1],dz=tz-X[i*3+2],d=hypot(dx,dy,dz)||1e-6;dx/=d;dy/=d;dz/=d;const len=clamp(d,M.near||(M.near=sqrt(l1*l1+l2*l2-2*l1*l2*cos(i===AR||i===AL?.56:.50))),l1+l2-.0006),al=(len*len+l1*l1-l2*l2)/(2*len),hh=sqrt(max(0,l1*l1-al*al));
  let dot=px*dx+py*dy+pz*dz;px-=dot*dx;py-=dot*dy;pz-=dot*dz;let n=hypot(px,py,pz)||1e-6;px/=n;py/=n;pz/=n;const ex=dx*al+px*hh,ey=dy*al+py*hh,ez=dz*al+pz*hh
  this.align(i,j,ex,ey,ez)
  { // roll about the bone until the hinge lies across the bend
   const ux=ex/l1,uy=ey/l1,uz=ez/l1;let nx=-(uy*pz-uz*py),ny=-(uz*px-ux*pz),nz=-(ux*py-uy*px);n=hypot(nx,ny,nz)||1;nx/=n;ny/=n;nz/=n
   conj(T,20,BW,i*4);mul(T,20,this.G,i*4,T,20);rot(V,0,T,20,h[0],h[1],h[2]);const cx=V[1]*nz-V[2]*ny,cy=V[2]*nx-V[0]*nz,cz=V[0]*ny-V[1]*nx,a=atan2(cx*ux+cy*uy+cz*uz,V[0]*nx+V[1]*ny+V[2]*nz);spin(T,24,ux,uy,uz,a);this.pre(i,T,24)}
  this.align(j,k,dx*len-ex,dy*len-ey,dz*len-ez);return len}
 // a pose that came from elsewhere: shoulder, elbow, wrist and hand stay where they are, only the roll of the two arm bones is put right, so that the elbow bends its own way
 straighten(i,dt){const M=LIMB[i],{j,k,h}=M,X=this.X,I=i*3,J=j*3,K=k*3,o=this.hn||(this.hn={}),n=o[i]||(o[i]=[0,0,0,0]);let ux=X[J]-X[I],uy=X[J+1]-X[I+1],uz=X[J+2]-X[I+2],wx=X[K]-X[J],wy=X[K+1]-X[J+1],wz=X[K+2]-X[J+2];let l=hypot(ux,uy,uz);ux/=l;uy/=l;uz/=l;const lw=hypot(wx,wy,wz);const c=(ux*wx+uy*wy+uz*wz)/lw,bend=acos(clamp(c,-1,1));for(let q=0;q<4;q++)T[88+q]=this.G[k*4+q]
  // across the bend: the way the hinge has to look
  let px=ux*lw*c-wx,py=uy*lw*c-wy,pz=uz*lw*c-wz;l=hypot(px,py,pz)||1;let nx=-(uy*pz-uz*py)/l,ny=-(uz*px-ux*pz)/l,nz=-(ux*py-uy*px)/l;const w=ss((bend-.05)/.13)
  if(n[3]&&w<1){let bx=n[0],by=n[1],bz=n[2];const d=bx*ux+by*uy+bz*uz;bx-=d*ux;by-=d*uy;bz-=d*uz;const m=hypot(bx,by,bz);if(m>.2){nx=nx*w+bx/m*(1-w);ny=ny*w+by/m*(1-w);nz=nz*w+bz/m*(1-w);l=hypot(nx,ny,nz);if(l<.05){nx=bx/m;ny=by/m;nz=bz/m}else{nx/=l;ny/=l;nz/=l}}}n[0]=nx;n[1]=ny;n[2]=nz;n[3]=1
  conj(T,20,BW,i*4);mul(T,20,this.G,i*4,T,20);rot(V,0,T,20,h[0],h[1],h[2]);const cx=V[1]*nz-V[2]*ny,cy=V[2]*nx-V[0]*nz,cz=V[0]*ny-V[1]*nx,a=atan2(cx*ux+cy*uy+cz*uz,V[0]*nx+V[1]*ny+V[2]*nz);spin(T,24,ux,uy,uz,a);this.pre(i,T,24)
  // the forearm: bent about the hinge alone, then its share of the wrist's turn
  this.plain(i);this.hand(k,T,88,1,false,true)}
 // the forearm bent about the hinge alone, no old twist left in it; the wrist stays where it is
 plain(i){const {j,k}=LIMB[i],X=this.X,wx=X[k*3]-X[j*3],wy=X[k*3+1]-X[j*3+1],wz=X[k*3+2]-X[j*3+2];conj(T,20,BW,j*4);conj(T,28,BW,i*4);mul(T,28,this.G,i*4,T,28);mul(T,20,T,28,BW,j*4);this.set(j,T,20);for(let q=0;q<4;q++)this.L[k*4+q]=RQ[k*4+q];this.fk(j);this.align(j,k,wx,wy,wz)}
 // what the wrist would have to do if the elbow stood at (ex,ey,ez), pointing to (px,py,pz), and the hand looked q
 look(i,ex,ey,ez,px,py,pz,q,j,o){const M=LIMB[i],A=ANA[i],X=this.X,I=i*3,K=M.k*3,ux=ex-X[I],uy=ey-X[I+1],uz=ez-X[I+2];let fx=X[K]-ex,fy=X[K+1]-ey,fz=X[K+2]-ez,l=1/(hypot(fx,fy,fz)||1);fx*=l;fy*=l;fz*=l;let nx=uz*py-uy*pz,ny=ux*pz-uz*px,nz=uy*px-ux*py;l=hypot(nx,ny,nz);if(l<1e-6)return false;nx/=l;ny/=l;nz/=l;HN[0]=nx;HN[1]=ny;HN[2]=nz;const t=nx*fx+ny*fy+nz*fz;nx-=t*fx;ny-=t*fy;nz-=t*fz;l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
  basis(RL,0,fx,fy,fz,nx,ny,nz,fy*nz-fz*ny,fz*nx-fx*nz,fx*ny-fy*nx);mul(RL,4,RL,0,A.q0,0);conj(RL,8,BW,M.k*4);mul(RL,8,q,j,RL,8);conj(RL,12,RL,4);mul(RL,12,RL,12,RL,8);apart(A,12,o);return true}
 // an arm in the middle of a blow. Shoulder and hand stay where the blow wants them; the elbow swings round to the place where wrist and shoulder are easy, the hand turns a little round the handle as every hand does, and what a wrist cannot do it does not do. The sword keeps its way
 relax(i,dt,held){const M=LIMB[i],{j,k,l1}=M,X=this.X,I=i*3,J=j*3,K=k*3,all=this.rx||(this.rx={}),m=all[i]||(all[i]={n:0,d:F(3),p:F(3),v:0,g:0,gv:0,z:0});for(let n=0;n<4;n++)QH[n]=this.G[k*4+n];if(held){mul(RL,0,QH,0,GRIP,0);rot(V,16,RL,0,0,1,0)}const gx=V[16],gy=V[17],gz=V[18],turned=g=>{if(!g){for(let n=0;n<4;n++)QH[4+n]=QH[n];return}spin(RL,0,gx,gy,gz,g);mul(QH,4,RL,0,QH,0)}
  const sx=X[I],sy=X[I+1],sz=X[I+2],wx=X[K],wy=X[K+1],wz=X[K+2],cx=X[CHE*3],cy=X[CHE*3+1],cz=X[CHE*3+2],out=i===AR?-1:1;let dx=wx-sx,dy=wy-sy,dz=wz-sz;const L=hypot(dx,dy,dz)||1e-6;dx/=L;dy/=L;dz/=L;let rx=X[J]-sx,ry=X[J+1]-sy,rz=X[J+2]-sz;const al=rx*dx+ry*dy+rz*dz;rx-=al*dx;ry-=al*dy;rz-=al*dz;let r=hypot(rx,ry,rz)
  conj(QC,0,BW,CHE*4);mul(QC,0,this.G,CHE*4,QC,0);conj(QC,4,QC,0)
  // the way the elbow pointed a moment ago, carried along with the arm
  rot(V,13,QC,4,dx,dy,dz);const d0=V[13],d1=V[14],d2=V[15];let ox=0,oy=0,oz=0;if(m.n){between(RL,28,m.d[0],m.d[1],m.d[2],d0,d1,d2);rot(V,16,RL,28,m.p[0],m.p[1],m.p[2]);rot(V,16,QC,0,V[16],V[17],V[18]);ox=V[16];oy=V[17];oz=V[18];const t=ox*dx+oy*dy+oz*dz;ox-=t*dx;oy-=t*dy;oz-=t*dz;const l=hypot(ox,oy,oz)||1;ox/=l;oy/=l;oz/=l}
  const own=ss((r-.012)/.05);if(r>.003){rx/=r;ry/=r;rz/=r}else if(m.n){rx=ox;ry=oy;rz=oz}else{rx=-dx*dy;ry=1-dy*dy;rz=-dz*dy;const l=-(hypot(rx,ry,rz)||1);rx/=l;ry/=l;rz/=l}
  const qx=dy*rz-dz*ry,qy=dz*rx-dx*rz,qz=dx*ry-dy*rx,ap=m.n?atan2(ox*qx+oy*qy+oz*qz,ox*rx+oy*ry+oz*rz):0,mx=sx+dx*al,my=sy+dy*al,mz=sz+dz*al,u0=M.u0,h=M.h
  const cost=a=>{const c=cos(a),s=sin(a),px=rx*c+qx*s,py=ry*c+qy*s,pz=rz*c+qz*s,ex=mx+px*r,ey=my+py*r,ez=mz+pz*r;if(!this.look(i,ex,ey,ez,px,py,pz,QH,4,W2))return 9e9;const x=W2[0],y=W2[1],z=m.n?W2[2]+2*PI*Math.round((m.z-W2[2])/(2*PI)):W2[2];let v=9*over(x,-.85,.85)**2+16*over(y,-.24,.46)**2+9*over(z,-1.2,1.2)**2+.10*(x*x+2*y*y+.6*z*z)+.20*a*a*own;{const t=wrap(a-ap);if(m.n)v+=.45*t*t}
   // the shoulder: the upper arm does not go straight back, does not roll further than it can, the elbow does not go into the ribs
   rot(V,19,QC,4,(ex-sx)/l1,(ey-sy)/l1,(ez-sz)/l1);const ax=V[19],ay=V[20],az=V[21];v+=26*over(-az,-9,.80)**2
   {const w=clamp((ax*u0[0]+ay*u0[1]+az*u0[2]+.80)/.5,0,1);if(w>0){between(RL,28,u0[0],u0[1],u0[2],ax,ay,az);rot(V,16,RL,28,h[0],h[1],h[2]);const hx=V[16],hy=V[17],hz=V[18];rot(V,16,QC,4,HN[0],HN[1],HN[2]);const nx=V[16],ny=V[17],nz=V[18],ph=atan2((hy*nz-hz*ny)*ax+(hz*nx-hx*nz)*ay+(hx*ny-hy*nx)*az,hx*nx+hy*ny+hz*nz);v+=w*(9*over(ph,-1.5,1.5)**2+.06*ph*ph)}}
   rot(V,19,QC,4,ex-cx,ey-cy,ez-cz);const bx=(V[19]+BASE[CHE*3])/.170,bz=(V[21]+BASE[CHE*3+2]-.025)/.130,by=V[20]+BASE[CHE*3+1];if(by>.9&&by<1.40)v+=5*max(0,1-bx*bx-bz*bz);if(V[19]*out<-.02)v+=8*(V[19]*out+.02)**2;return v}
  // where it would be easiest: looked for all round when the arm is straight, near the blow's own elbow when it is bent
  let best=0,bg=0,bc=1e18;const wide=mix(3.0,1.44,own),slip=g=>.22*g*g+9*over(g,-.62,.62)**2+.5*(g-m.g)**2,G=held?2:0;for(let q=-G;q<=G;q++){const g=q*.42,s=G?slip(g):0;turned(g);for(let n=-5;n<=5;n++){const a=n*wide/5,c=cost(a)+s;if(c<bc){bc=c;best=a;bg=g}}}
  {let st=wide/10,sg=.21;for(let n=0;n<4;n++){turned(bg);const s=G?slip(bg):0,p1=cost(best-st)+s,p2=cost(best+st)+s;if(p1<bc){bc=p1;best-=st}else if(p2<bc){bc=p2;best+=st}st*=.5;if(G){turned(bg-sg);const q1=cost(best)+slip(bg-sg);turned(bg+sg);const q2=cost(best)+slip(bg+sg);if(q1<bc){bc=q1;bg-=sg}else if(q2<bc){bc=q2;bg+=sg}sg*=.5}}}
  // the elbow goes there like a weight on a spring
  let off=m.n?wrap(ap-best):0;const o0=off,was0=m.n;if(!m.n){m.g=bg;m.gv=0}else{const w=30,n=max(1,Math.ceil(dt*120)),hh=dt/n;for(let q=0;q<n;q++){m.v+=(-w*w*off-2*w*m.v)*hh;off+=m.v*hh;m.gv+=(w*w*(bg-m.g)-2*w*m.gv)*hh;m.g+=m.gv*hh}const lim=.42*dt*60;off=o0+clamp(off-o0,-lim,lim)}
  const a=best+off,c=cos(a),s=sin(a),px=rx*c+qx*s,py=ry*c+qy*s,pz=rz*c+qz*s;m.n=1;m.d[0]=d0;m.d[1]=d1;m.d[2]=d2;rot(m.p,0,QC,4,px,py,pz)
  this.limb(i,wx,wy,wz,px,py,pz);this.plain(i);turned(held?m.g:0);this.look(i,X[J],X[J+1],X[J+2],px,py,pz,QH,4,W2);m.z=was0?W2[2]+2*PI*Math.round((m.z-W2[2])/(2*PI)):W2[2];if(m.z>4.4)m.z-=2*PI;else if(m.z<-4.4)m.z+=2*PI;this.zw=m.z;for(let n=0;n<4;n++)T[88+n]=QH[4+n];const was=this.tw;this.tw=this.tw2||(this.tw2={});this.hand(k,T,88,1,true);this.tw=was;this.zw=null}
 // remembers how an arm is held while no blow moves it, so that the next blow can start from there
 note(i){const M=LIMB[i],{j,k}=M,X=this.X,I=i*3,J=j*3,K=k*3,all=this.rx||(this.rx={}),m=all[i]||(all[i]={n:0,d:F(3),p:F(3),v:0,g:0,gv:0,z:0});let dx=X[K]-X[I],dy=X[K+1]-X[I+1],dz=X[K+2]-X[I+2];const L=hypot(dx,dy,dz)||1e-6;dx/=L;dy/=L;dz/=L;let rx=X[J]-X[I],ry=X[J+1]-X[I+1],rz=X[J+2]-X[I+2];const t=rx*dx+ry*dy+rz*dz;rx-=t*dx;ry-=t*dy;rz-=t*dz;const r=hypot(rx,ry,rz);if(r<.004)return;rx/=r;ry/=r;rz/=r
  conj(QC,0,BW,CHE*4);mul(QC,0,this.G,CHE*4,QC,0);conj(QC,4,QC,0);rot(m.d,0,QC,4,dx,dy,dz);rot(m.p,0,QC,4,rx,ry,rz);for(let n=0;n<4;n++)QH[4+n]=this.G[k*4+n];if(this.look(i,X[J],X[J+1],X[J+2],rx,ry,rz,QH,4,W2))m.z=W2[2];m.v=m.g=m.gv=0;m.n=1}
 // a leg in the middle of a blow: the knee bends its own way and looks where the toes look, the ankle turns no further than an ankle
 leg(i,dt){const M=LIMB[i],{j,k}=M,X=this.X,I=i*3,J=j*3,K=k*3,R=this.rx||(this.rx={}),m=R[i]||(R[i]={th:0,v:0});for(let n=0;n<4;n++)T[88+n]=this.G[k*4+n]
  const wx=X[K],wy=X[K+1],wz=X[K+2];let dx=wx-X[I],dy=wy-X[I+1],dz=wz-X[I+2];const L=hypot(dx,dy,dz)||1e-6;dx/=L;dy/=L;dz/=L;let rx=X[J]-X[I],ry=X[J+1]-X[I+1],rz=X[J+2]-X[I+2];const al=rx*dx+ry*dy+rz*dz;rx-=al*dx;ry-=al*dy;rz-=al*dz;const r=hypot(rx,ry,rz)
  conj(RL,0,BW,k*4);mul(RL,0,this.G,k*4,RL,0);rot(V,19,RL,0,0,0,1);let tx=V[19],ty=V[20],tz=V[21];const td=tx*dx+ty*dy+tz*dz;tx-=td*dx;ty-=td*dy;tz-=td*dz;const tl=hypot(tx,ty,tz)
  // when the leg is straight the knee has no direction of its own: then the hips and the toes say it
  conj(RL,4,BW,HIP*4);mul(RL,4,this.G,HIP*4,RL,4);rot(V,19,RL,4,0,0,1);const w=ss((r-.012)/.05);let kx=V[19],ky=V[20],kz=V[21];const kd=kx*dx+ky*dy+kz*dz;kx-=kd*dx;ky-=kd*dy;kz-=kd*dz;{const n=hypot(kx,ky,kz)||1;kx/=n;ky/=n;kz/=n}if(r>1e-4){kx=mix(kx,rx/r,w);ky=mix(ky,ry/r,w);kz=mix(kz,rz/r,w)}
  let a=0;if(tl>.25){tx/=tl;ty/=tl;tz/=tl;const cx=ky*tz-kz*ty,cy=kz*tx-kx*tz,cz=kx*ty-ky*tx;a=atan2(cx*dx+cy*dy+cz*dz,kx*tx+ky*ty+kz*tz);a=abs(a)>2.2?0:clamp(a-clamp(a,-.35,.35),-.62,.62)*.8}
  {const q=22,n=max(1,Math.ceil(dt*120)),h=dt/n;for(let z=0;z<n;z++){m.v+=(q*q*(a-m.th)-2*q*m.v)*h;m.th+=m.v*h}}
  const c=cos(m.th),s=sin(m.th),qx=dy*kz-dz*ky,qy=dz*kx-dx*kz,qz=dx*ky-dy*kx;this.limb(i,wx,wy,wz,kx*c+qx*s,ky*c+qy*s,kz*c+qz*s)
  // the ankle: turn about the shin, up and down, tilt
  conj(RL,0,BW,j*4);mul(RL,0,this.G,j*4,RL,0);conj(RL,4,BW,k*4);mul(RL,4,T,88,RL,4);conj(RL,8,RL,0);mul(RL,8,RL,8,RL,4);if(RL[11]<0)for(let n=8;n<12;n++)RL[n]=-RL[n];const f=SHIN[i],tw=wrap(2*atan2(RL[8]*f[0]+RL[9]*f[1]+RL[10]*f[2],RL[11]));spin(RL,12,f[0],f[1],f[2],-tw);mul(RL,16,RL,8,RL,12);if(RL[19]<0)for(let n=16;n<20;n++)RL[n]=-RL[n];const g=hypot(RL[16],RL[17],RL[18]),an=2*atan2(g,RL[19]);let px=0,pz=0,py=0;if(g>1e-6){px=RL[16]/g*an;py=RL[17]/g*an;pz=RL[18]/g*an}
  const t2=abs(tw)>1.9?0:bound(tw,[-.40,-.62],[.40,.62]),x2=bound(px,[-.50,-.70],[.80,1.05]),z2=bound(pz,[-.22,-.40],[.22,.40]),n2=hypot(x2,py,z2);spin(RL,12,f[0],f[1],f[2],t2);if(n2>1e-6)spin(RL,16,x2/n2,py/n2,z2/n2,n2);else{RL[16]=RL[17]=RL[18]=0;RL[19]=1}mul(RL,20,RL,16,RL,12);mul(RL,20,RL,0,RL,20);mul(RL,24,RL,20,BW,k*4);unit(RL,24);this.set(k,RL,24)}
 // a wrist folds and turns only as far as a real one: beyond that the hand gives way softly
 wrist(h,q,j,blade){const e=h===HR?ER:EL,G=this.G,f=FORE[h];conj(T,64,BW,e*4);mul(T,64,G,e*4,T,64);conj(T,68,BW,h*4);mul(T,68,q,j,T,68);conj(T,72,T,64);mul(T,72,T,72,T,68);if(T[75]<0)for(let k=72;k<76;k++)T[k]=-T[k]
  let tw=2*atan2(T[72]*f[0]+T[73]*f[1]+T[74]*f[2],T[75]);tw=wrap(tw);spin(T,76,f[0],f[1],f[2],-tw);mul(T,80,T,72,T,76);if(T[83]<0)for(let k=80;k<84;k++)T[k]=-T[k];const n=hypot(T[80],T[81],T[82]),a=2*atan2(n,T[83]),give=(v,s,m)=>v<s?v:s+(m-s)*Math.tanh((v-s)/(m-s)),a2=give(a,...(this.lim||(blade?[1.13,1.42]:[1.0,1.33]))),t2=Math.sign(tw)*give(abs(tw),1.25,1.55)
  if(this.wmax){const o=this.wmax;o[0]=max(o[0],a);o[1]=max(o[1],abs(tw))}
  if(!this.lim){const A=ANA[h];for(let n=0;n<4;n++)RL[n]=T[72+n];apart(A,0,WR);if(this.wlog)this.wlog.push(h,WR[0],WR[1],WR[2]);if(this.zw!=null)WR[2]+=2*PI*Math.round((this.zw-WR[2])/(2*PI));const x=bound(WR[0],FOLDL,FOLDS),y=bound(WR[1],LEANR,LEANU),z=bound(WR[2],TURNL,TURNS);if(abs(x-WR[0])+abs(y-WR[1])+abs(z-WR[2])<1e-4)return false
   const u=Math.tan(x),v=-Math.tan(y);let dx=A.a[0]+A.p[0]*u+A.t[0]*v,dy=A.a[1]+A.p[1]*u+A.t[1]*v,dz=A.a[2]+A.p[2]*u+A.t[2]*v;const l=hypot(dx,dy,dz);between(RL,4,A.a[0],A.a[1],A.a[2],dx/l,dy/l,dz/l);spin(RL,8,f[0],f[1],f[2],A.s*z);mul(T,72,RL,8,RL,4);mul(T,72,T,64,T,72);mul(T,84,T,72,BW,h*4);unit(T,84);return true}
  if(a2>a-1e-4&&abs(t2)>abs(tw)-1e-4)return false;const m=n>1e-6?sin(a2/2)/n:0;T[80]*=m;T[81]*=m;T[82]*=m;T[83]=cos(a2/2);spin(T,76,f[0],f[1],f[2],t2);mul(T,72,T,80,T,76);mul(T,72,T,64,T,72);mul(T,84,T,72,BW,h*4);unit(T,84);return true}
 hand(h,q,j,w,blade,free){ // the wrist takes the turn, the forearm shares half of the twist
  if(w<.002)return;if(!free&&this.wrist(h,q,j,blade)){q=T;j=84}const e=h===HR?ER:EL,X=this.X;let x=X[h*3]-X[e*3],y=X[h*3+1]-X[e*3+1],z=X[h*3+2]-X[e*3+2];const l=hypot(x,y,z);x/=l;y/=l;z/=l
  conj(T,28,this.G,h*4);mul(T,28,q,j,T,28);let tw=wrap(2*atan2(T[28]*x+T[29]*y+T[30]*z,T[31]));const m=this.tw||(this.tw={}),was=m[h]||0;if(tw-was>PI)tw-=2*PI;else if(was-tw>PI)tw+=2*PI;if(abs(tw)>3.9)tw=wrap(tw);m[h]=tw*w;spin(T,32,x,y,z,(tw-clamp(tw*.45,-.70,.70))*w);this.pre(e,T,32);this.set(h,q,j,w)}
}
// ---- poses in channels. A pose is a list of numbers; two poses can be mixed number by number and stay exact.
const CH={};let CN=0;for(const [k,n] of [['hip',3],['pel',3],['sp',3],['ch',3],['hd',3],['sh',2],['R',3],['Rp',3],['Ra',3],['Rb',3],['Rw',1],['Rc',2],['Rs',2],['L',3],['Lp',3],['La',3],['Lb',3],['Lw',1],['Lc',2],['Ls',2],['fR',7],['fL',7],['kR',3],['kL',3],['Rd',3]]){CH[k]=[CN,n];CN+=n}
const at=k=>CH[k][0]
const pose=(o,base)=>{const a=F(CN);if(base)a.set(base);for(const k in o)if(CH[k]){const [s,n]=CH[k],v=Array.isArray(o[k])?o[k]:[o[k]];for(let i=0;i<n;i++)a[s+i]=v[i]===undefined?(k[0]==='f'&&i===5?1:0):v[i]}return a}
const flip=o=>{const r={};for(const k in o){let v=o[k],n=k.replace(/^([RL])(?=[pabwcs]?$)/,c=>c==='R'?'L':'R').replace(/^([fk])([RL])$/,(_,a,c)=>a+(c==='R'?'L':'R'));if(Array.isArray(v)){v=v.slice();if(/^(hip|[RL][pab]?|k[RL])$/.test(k))v[0]=-v[0];else if(/^(pel|sp|ch|hd)$/.test(k)){v[1]=-v[1];v[2]=-v[2]}else if(/^f[RL]$/.test(k)){v[0]=-v[0];if(v[3])v[3]=-v[3]}else if(k==='sh')v=[v[1],v[0]]}else if(k==='yaw')v=-v;r[n]=v}return r}
// solve a pose. blade: the right hand holds the sword; then Ra is where the blade points and Rb where its edge looks
const oH=at('hip'),oP=at('pel'),oS=at('sp'),oC=at('ch'),oD=at('hd'),oU=at('sh'),oR=at('R'),oL=at('L'),oF=[at('fR'),at('fL')],oK=[at('kR'),at('kL')]
function torso(B,c){
 B.rest();B.hip[0]+=c[oH];B.hip[1]+=c[oH+1];B.hip[2]+=c[oH+2];B.fk(0)
 B.turn(HIP,c[oP],c[oP+1],c[oP+2]);B.turn(SPN,c[oS],c[oS+1],c[oS+2]);B.turn(CHE,c[oC],c[oC+1],c[oC+2]);B.turn(NEK,c[oD]*.35,c[oD+1]*.35,c[oD+2]*.35);B.turn(HED,c[oD]*.65,c[oD+1]*.65,c[oD+2]*.65)
 if(c[oU])B.turn(CR,0,0,-c[oU]);if(c[oU+1])B.turn(CL,0,0,c[oU+1])}
// a hand can be given in the hero's space, or tied to the chest or to the head (as they are when he stands upright)
const W9=F(12)
function tied(B,i,c,s,w,j,isPoint){let x=c[s],y=c[s+1],z=c[s+2];rot(V,12,T,60-4,isPoint?x-BASE[j*3]:x,isPoint?y-BASE[j*3+1]:y,isPoint?z-BASE[j*3+2]:z);const X=B.X;if(isPoint){V[12]+=X[j*3];V[13]+=X[j*3+1];V[14]+=X[j*3+2]}W9[i]+=(V[12]-x)*w;W9[i+1]+=(V[13]-y)*w;W9[i+2]+=(V[14]-z)*w}
// an upper arm swings back about sixty degrees and no more
function backstop(B,i){const j=LIMB[i].j*3,X=B.X,I=i*3,l=LIMB[i].l1;conj(RL,24,BW,CHE*4);mul(RL,24,B.G,CHE*4,RL,24);conj(RL,28,RL,24);rot(V,19,RL,28,(X[j]-X[I])/l,(X[j+1]-X[I+1])/l,(X[j+2]-X[I+2])/l);const h=hypot(V[19],V[20]),b=atan2(-V[21],h);if(b<.88||h<.02)return;const b2=.88+.18*Math.tanh((b-.88)/.18),k=cos(b2)/h,ax=V[19],ay=V[20],az=V[21];between(RL,28,ax,ay,az,ax*k,ay*k,-sin(b2));mul(RL,16,RL,24,RL,28);conj(RL,20,RL,24);mul(T,88,RL,16,RL,20);B.pre(i,T,88)}
function arm(B,c,i,s,blade){const h=i===AR?HR:HL;for(let k=0;k<12;k++)W9[k]=c[s+k];const w=c[s+12]
 for(const [k,j] of [[0,CHE],[1,HED]]){const q=c[s+15+k];if(q>.001){conj(T,60,BW,j*4);mul(T,56,B.G,j*4,T,60);for(let n=0;n<4;n++)tied(B,n*3,c,s+n*3,q,j,n===0)}}
 B.limb(i,W9[0],W9[1],W9[2],W9[3],W9[4],W9[5]);backstop(B,i);if(w<.002)return;aim(T,36,h,W9,6,blade);B.hand(h,T,36,w,blade)}
function aim(o,i,h,c,s,blade){let ax=c[s],ay=c[s+1],az=c[s+2],bx=c[s+3],by=c[s+4],bz=c[s+5],l=hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;const d=ax*bx+ay*by+az*bz;bx-=d*ax;by-=d*ay;bz-=d*az;l=hypot(bx,by,bz)||1;bx/=l;by/=l;bz/=l
 if(blade){basis(T,40,bx,by,bz,ax,ay,az,by*az-bz*ay,bz*ax-bx*az,bx*ay-by*ax);mul(o,i,T,40,GRIPI,0)} // columns: edge, blade, side
 else{basis(T,40,ax,ay,az,bx,by,bz,ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx);conj(T,44,HAND[h],0);mul(T,44,T,40,T,44);mul(o,i,T,44,BW,h*4)}unit(o,i)}
// a foot: place of the sole (x, height, z), turn out, heel (+ on the toes, - on the heel), 1 = sole set down / 0 = hangs from the shin, bend of the ankle when it hangs
const ANK=BASE[FR*3+1],BALL=[0,BASE[TR*3+1]-ANK,BASE[TR*3+2]-BASE[FR*3+2]],SOLE=[0,-ANK,-.055]
function ankle(o,i,x,y,z,yaw,heel,w=1){const p=heel>0?BALL:SOLE,c=cos(heel),s=sin(heel),ry=p[1]*c-p[2]*s,rz=p[1]*s+p[2]*c,dy=p[1]-ry,dz=p[2]-rz;o[i]=x+sin(yaw)*dz*w;o[i+1]=y+(ANK+dy)*w;o[i+2]=z+cos(yaw)*dz*w}
const goal=()=>({p:F(3),q:F(4),toe:F(4),w:1,flex:0,k:F(3)})
function footGoal(c,q,o){const s=oF[q],k=oK[q],yaw=c[s+3],heel=c[s+4],f=q?FL:FR;ankle(o.p,0,c[s],c[s+1],c[s+2],yaw,heel,c[s+5]);euler(T,52,heel,0,0);spin(T,56,0,1,0,yaw);mul(T,56,T,56,T,52);mul(o.q,0,T,56,BW,f*4);unit(o.q,0);o.w=c[s+5];o.flex=c[s+6];o.k[0]=c[k]+sin(yaw)*.6*o.w;o.k[1]=c[k+1];o.k[2]=c[k+2]+cos(yaw)*.2*o.w;toeOf(q,max(0,heel),o)}
// the toes stay flat while the heel is up
function toeOf(q,heel,o){const f=q?FL:FR,t=q?TL:TR;if(heel<.02){for(let i=0;i<4;i++)o.toe[i]=RQ[t*4+i];return}conj(T,60,BW,f*4);rot(V,8,T,60,1,0,0);spin(T,52,V[8],V[9],V[10],-heel);mul(o.toe,0,T,52,RQ,t*4)}
function legTo(B,q,o){const i=q?LL:LR,f=q?FL:FR,t=q?TL:TR,left=B.limb(i,o.p[0],o.p[1],o.p[2],o.k[0],o.k[1],o.k[2])
 if(o.flex){conj(T,20,BW,f*4);mul(T,20,B.G,f*4,T,20);rot(V,8,T,20,1,0,0);spin(T,52,V[8],V[9],V[10],o.flex);B.pre(f,T,52)}
 if(o.w>.002){B.set(f,o.q,0,o.w);if(o.w>.5){for(let n=0;n<4;n++)B.L[t*4+n]=o.toe[n];B.fk(t)}}}
// ==== THE POSES ====
const HANG={R:[-.200,.876,.012],Rp:[-.42,0,-1],Rc:[.34,.30],L:[.200,.876,.016],Lp:[.42,0,-1],Lc:[.34,.30],Ra:[0,-1,.1],Rb:[1,0,0],La:[0,-1,.1],Lb:[-1,0,0]}
const STAND={
 // sure of himself: chest open, chin level, one foot a little ahead
 sword:   {...HANG,hip:[-.007,-.010,-.042],pel:[.060,-.07,0],sp:[.025,.03,0],ch:[-.045,.04,0],hd:[-.040,0,0],fR:[-.112,0,-.050,-.26,0],fL:[.106,0,.040,.13,0],kR:[-.22,0,1],kL:[.12,0,1]},
 // coiled and quiet: low, turned aside, one hand near the knife at his back
 assassin:{...HANG,hip:[-.007,-.085,-.030],pel:[.10,-.42,0],sp:[.07,.10,0],ch:[.06,.14,0],hd:[-.16,.18,0],R:[-.150,1.000,-.165],Rp:[-1,.1,-.5],Ra:[.75,-.1,-.35],Rb:[-.48,.83,-.29],Rw:[.8],Rc:[.45,.5],L:[.235,.905,.075],Lp:[.7,0,-1],Lc:[.5,.4],fR:[-.120,0,-.165,-.70,.10],fL:[.105,0,.115,.02,0],kR:[-.55,0,1],kL:[.20,0,1]},
 // light on his feet: weight on the toes, a hand on the strap across the chest
 archer:  {...HANG,hip:[-.007,-.016,-.030],pel:[.060,-.10,0],sp:[.02,.04,0],ch:[-.035,.05,0],hd:[-.045,.01,0],L:[.030,1.165,.172],Lp:[1,-.65,.05],La:[-.80,.35,.05],Lb:[0,0,-1],Lw:[1],Lc:[.75,.6],Ls:[1,0],fR:[-.090,0,-.045,-.22,.10],fL:[.090,0,.030,.14,.04],kR:[-.15,0,1],kL:[.10,0,1]},
 // calm and kind: feet together, hands folded in front
 healer:  {...HANG,hip:[-.007,-.006,-.042],pel:[.060,0,0],sp:[.025,0,0],ch:[-.030,0,0],hd:[-.010,0,0],R:[-.072,1.010,.205],Rp:[-1,-.25,-.35],Ra:[.80,-.38,.10],Rb:[-.05,-.25,-1],Rw:[1],Rc:[.22,.1],Rs:[1,0],L:[.072,1.022,.232],Lp:[1,-.25,-.35],La:[-.80,-.38,.05],Lb:[.05,-.25,-1],Lw:[1],Lc:[.22,.1],Ls:[1,0],fR:[-.068,0,-.020,-.10,0],fL:[.068,0,-.008,.10,0],kR:[-.05,0,1],kL:[.05,0,1]}}
// sword drawn, danger near
const GUARD={...HANG,hip:[-.007,-.075,-.005],pel:[.06,-.34,0],sp:[.05,.07,0],ch:[.04,.09,0],hd:[-.09,.18,0],R:[-.285,.935,.115],Rp:[-.75,-.2,-1],Ra:[.24,.30,.92],Rb:[.10,-1,.30],Rw:[1],Rc:[1,1],L:[.200,1.040,.255],Lp:[.8,-.7,-.5],La:[-.35,.25,.9],Lb:[-.7,-.7,-.1],Lw:[.7],Lc:[.55,.4],fR:[-.135,0,-.150,-.55,0],fL:[.118,0,.130,.06,0],kR:[-.45,0,1],kL:[.18,0,1]}
// nearly beaten: bent, a hand on the thigh, the other arm heavy
const TIRED={...HANG,hip:[-.007,-.095,-.075],pel:[.34,.03,0],sp:[.20,0,0],ch:[.20,0,0],hd:[-.40,0,0],R:[-.150,.690,.165],Rp:[-1,.1,-.5],Ra:[.25,-.75,.6],Rb:[.1,-.65,-.75],Rw:[.9],Rc:[.25,.2],L:[.165,.725,.185],Lp:[.6,.1,-1],Lc:[.25,.2],fR:[-.150,0,-.020,-.28,0],fL:[.145,0,.030,.24,0],kR:[-.25,0,1],kL:[.25,0,1]}
const CLOSED={Rw:[1],Rc:[1,1]}
// key tables. Anything a key leaves out comes from the way he stands. ease h = stop there. f = face, e = event
const UP=(R,o={})=>({R,Rp:[-1,-.55,-.2],...o}),SW={back:0,hand:1,ground:2}
const X2=o=>({...o,...flip(o)}) // the same for both sides
const both=(r,o={})=>{const l=flip(r);return {...r,...l,...o}}
const EMOTE={}
// 1 greet: hand on the heart, a measured bow, a smile
EMOTE.greet={th:'ทักทาย',face:'smile',dur:3.0,keys:[{t:0},
 {t:.55,h:1,R:[-.040,1.170,.176],Rp:[-1,-.55,.1],Ra:[.95,.22,-.05],Rb:[0,-.05,-1],Rw:[1],Rc:[.12,.1],Rs:[1,0],L:[.225,.900,-.055],ch:[-.09,0,0],sp:[-.02,0,0],pel:[0,0,0],hd:[.02,0,0]},
 {t:1.05,h:1,R:[-.040,1.170,.176],Rp:[-1,-.55,.1],Ra:[.95,.22,-.05],Rb:[0,-.05,-1],Rw:[1],Rc:[.12,.1],Rs:[1,0],L:[.200,.905,-.150],hip:[-.007,-.030,-.095],pel:[.40,0,0],sp:[.12,0,0],ch:[.06,0,0],hd:[.10,0,0],f:'soft'},
 {t:1.75,h:1,R:[-.040,1.170,.176],Rp:[-1,-.55,.1],Ra:[.95,.22,-.05],Rb:[0,-.05,-1],Rw:[1],Rc:[.12,.1],Rs:[1,0],L:[.200,.905,-.150],hip:[-.007,-.030,-.095],pel:[.42,0,0],sp:[.12,0,0],ch:[.06,0,0],hd:[.12,0,0],f:'soft'},
 {t:2.30,h:1,R:[-.090,1.130,.190],Rp:[-1,-.55,0],Ra:[.80,.10,.35],Rb:[.1,-.2,-1],Rw:[1],Rc:[.18,.1],Rs:[1,0],ch:[-.08,0,0],sp:[-.02,0,0],pel:[0,0,0],hd:[-.02,0,0],f:'happy'},{t:3.0,f:'smile'}]}
// 2 wave: the forearm and the hand swing, the elbow keeps its place
const wv=(t,k,o={})=>({t,R:[-.330+.050*k,1.545,.050],Rp:[-.55,-1,-.25],Ra:[-.10+.42*k,.95,.02],Rb:[0,-.02,1],Rw:[1],Rc:[.02,-.1],Rs:[1,0],sh:[.14,0],hip:[.012,-.020,-.010],pel:[0,0,-.030],sp:[-.02,0,.015],ch:[-.05,0,.035],hd:[.02,0,-.02],f:'happy',...o})
EMOTE.wave={th:'โบกมือ',face:'happy',dur:3.3,loop:[.50,1.70],times:2,keys:[{t:0},{t:.22,R:[-.270,1.130,.120],Rp:[-1,-.5,-.3],Rc:[.2,.1]},wv(.50,-1),wv(.80,1),wv(1.10,-1),wv(1.40,1),wv(1.70,-1),wv(1.95,.6),{t:2.45}],end:2.45}
// 3 dance: 120 beats a minute. Two bars of rolling hands with a side step, two bars of pointing to the sky, one turn on the spot
const ROLLA=pose({}),POINTR=pose({R:[-.330,1.560,.090],Rp:[-.8,-.8,-.3],Ra:[-.55,.80,.15],Rb:[.1,.2,1],Rw:[1],Rc:[.62,.9],Rs:[1,0],L:[.190,1.005,.055],Lp:[1,.15,-.35],La:[-.80,-.45,.30],Lb:[-.45,.80,.1],Lw:[1],Lc:[.7,.6],Ls:[0,0]}),POINTL=pose(flip({R:[-.330,1.560,.090],Rp:[-.8,-.8,-.3],Ra:[-.55,.80,.15],Rb:[.1,.2,1],Rw:[1],Rc:[.62,.9],Rs:[1,0],L:[.190,1.005,.055],Lp:[1,.15,-.35],La:[-.80,-.45,.30],Lb:[-.45,.80,.1],Lw:[1],Lc:[.7,.6],Ls:[0,0]}))
EMOTE.dance={th:'เต้น',face:'happy',dur:16.0,fn(t,c,o){
  const b=t/.5,i=floor(b),bar=floor(b/4)%4,st=i%4,q=ss((b%1)/.55),bump=.5+.5*cos(b*2*PI),lift=sin(PI*clamp((b%1)/.55,0,1))
  const side=st===0?(b<1?q:mix(-1,1,q)):st===1?1:st===2?mix(1,-1,q):-1,F0=oF[0],F1=oF[1] // which way the body leans
  const f=(s,x,y,z,yaw,heel)=>{c[s]=x;c[s+1]=y;c[s+2]=z;c[s+3]=yaw;c[s+4]=heel;c[s+5]=1;c[s+6]=0}
  if(st===0){f(F1,mix(b<1?o.base[F1]:.015,.150,q),.055*lift,mix(b<1?o.base[F1+2]:.04,0,q),mix(b<1?o.base[F1+3]:.10,.16,q),mix(b<1?0:.26,0,q));f(F0,b<1?o.base[F0]:-.150,0,b<1?o.base[F0+2]:-.01,b<1?o.base[F0+3]:-.16,b<1?0:.10*q)}
  else if(st===1){f(F1,.150,0,0,.16,0);f(F0,mix(b<2?o.base[F0]:-.150,-.015,q),.045*lift,mix(b<2?o.base[F0+2]:-.01,.04,q),b<2?mix(o.base[F0+3],-.10,q):-.10,mix(b<2?0:.10,.26,q))}
  else if(st===2){f(F1,.150,0,0,.16,.10*q);f(F0,mix(-.015,-.150,q),.055*lift,mix(.04,0,q),-.16,mix(.26,0,q))}
  else{f(F1,mix(.150,.015,q),.045*lift,mix(0,.04,q),.10,mix(.10,.26,q));f(F0,-.150,0,0,-.16,0)}
  c[oK[0]]=-.15;c[oK[0]+1]=0;c[oK[0]+2]=1;c[oK[1]]=.15;c[oK[1]+1]=0;c[oK[1]+2]=1
  c[oH]=-.007+.062*side;c[oH+1]=-.040-.036*bump;c[oH+2]=-.010;c[oP]=.03;c[oP+1]=.12*side;c[oP+2]=.040*side;c[oS]=0;c[oS+1]=0;c[oS+2]=-.015*side;c[oC]=-.02-.05*(1-bump);c[oC+1]=-.14*side;c[oC+2]=-.050*side;c[oD]=.06*bump-.02;c[oD+1]=.02*side;c[oD+2]=0;c[oU]=c[oU+1]=.06*bump
  // even bars: the hands roll round each other. odd bars: point to the sky, side to side
  const A=ROLLA,w=q,ph=b*2*PI;for(const s of [-1,1]){const p=ph+(s>0?PI:0),k=s<0?oR:oL;A[k]=s*.050;A[k+1]=1.135+.050*sin(p);A[k+2]=.250+.050*cos(p);A[k+3]=s;A[k+4]=-.35;A[k+5]=-.1;A[k+6]=-s*.95;A[k+7]=.10;A[k+8]=.1;A[k+9]=0;A[k+10]=-.5;A[k+11]=-1;A[k+12]=1;A[k+13]=.85;A[k+14]=.8;A[k+15]=1;A[k+16]=0}
  const odd=bar&1,right=(b%4)<2,z=odd?((b%4)<1?1:right?1:1-ss(((b%4)-2)/.5)):0,kk=odd?((b%4)<1?ss((b%1)/.5):1):(b>4&&(b%4)<1?1-ss((b%1)/.5):0),zz=odd?z:0
  for(let n=0;n<17;n++){c[oR+n]=mix(A[oR+n],mix(POINTL[oR+n],POINTR[oR+n],zz),kk);c[oL+n]=mix(A[oL+n],mix(POINTL[oL+n],POINTR[oL+n],zz),kk)}
  if(kk>0){c[oD+1]+=mix(.30,-.30,zz)*kk;c[oD]-=.12*kk}
  o.f=odd?'laugh':'happy';if(t<.4){const k=ss(t/.4);for(let n=0;n<CN;n++)if(n<oF[0]||n>=oF[1]+7)c[n]=mix(o.base[n],c[n],k)}if(t>15.5){const k=ss((t-15.5)/.5);for(let n=0;n<CN;n++)if(n<oF[0]||n>=oF[1]+7)c[n]=mix(c[n],o.base[n],k)}}}
// 4 sit cross-legged  5 lie on his back, hands under the head  6 rest, leaning back on both hands
const CROUCH={hip:[-.007,-.400,-.075],pel:[.42,0,0],sp:[.10,0,0],ch:[.05,0,0],hd:[-.28,0,0],R:[-.235,.665,.250],Rp:[-1,-.2,-.4],Rc:[.2,.1],L:[.235,.665,.250],Lp:[1,-.2,-.4],Lc:[.2,.1],fR:[-.130,0,.020,-.32,.10],fL:[.130,0,.020,.32,.10],kR:[-.5,0,1],kL:[.5,0,1]}
const LOWER={hip:[-.007,-.655,-.205],pel:[.05,0,0],sp:[.10,0,0],ch:[.08,0,0],hd:[-.10,0,0],R:[-.300,.080,-.300],Rp:[-1,.3,-.6],Ra:[-1,-.05,-.12],Rb:[0,-1,0],Rw:[1],Rc:[.1,0],L:[.300,.080,-.300],Lp:[1,.3,-.6],La:[1,-.05,-.12],Lb:[0,-1,0],Lw:[1],Lc:[.1,0],fR:[-.140,0,.150,-.30,0],fL:[.140,0,.150,.30,0],kR:[-.7,.3,1],kL:[.7,.3,1]}
const SIT={hip:[-.007,-.772,-.200],pel:[.05,0,0],sp:[.05,0,0],ch:[-.02,0,0],hd:[.0,0,0],R:[-.275,.255,.115],Rp:[-1,.15,-.7],Ra:[.10,-.42,.90],Rb:[.1,-.9,-.42],Rw:[1],Rc:[.3,.2],L:[.275,.255,.115],Lp:[1,.15,-.7],La:[-.10,-.42,.90],Lb:[-.1,-.9,-.42],Lw:[1],Lc:[.3,.2],fR:[.030,.098,.170,0,0,0,.30],fL:[-.030,.104,.232,0,0,0,.30],kR:[-1,.42,.55],kL:[1,.42,.55]}
EMOTE.sit={th:'นั่ง',face:'soft',stay:1,ground:1,loop:[1.55,7.55],end:8.9,keys:[{t:0},{t:.50,sw:1,...CROUCH},{t:1.00,...LOWER},{t:1.55,h:1,...SIT},{t:3.5,...SIT,ch:[.01,0,0],hd:[-.04,.30,0],f:'calm'},{t:5.5,...SIT,ch:[-.04,0,0],hd:[-.10,-.26,0],f:'smile'},{t:7.55,h:1,...SIT},{t:8.05,...LOWER},{t:8.45,sw:0,...CROUCH},{t:8.9}]}
const LIE={hip:[-.007,-.768,-.150],pel:[-1.46,0,0],sp:[.02,0,0],ch:[.06,0,0],hd:[.30,0,0],R:[-.165,1.500,-.165],Rp:[-1,.15,.1],Ra:[.90,.25,-.05],Rb:[0,0,1],Rw:[1],Rc:[.2,.1],Rs:[0,1],L:[.165,1.500,-.165],Lp:[1,.15,.1],La:[-.90,.25,-.05],Lb:[0,0,1],Lw:[1],Lc:[.2,.1],Ls:[0,1],sh:[.15,.15],fR:[-.105,0,.300,-.08,0],fL:[.120,.085,.545,0,0,0,.40],kR:[-.12,1,.3],kL:[.25,1,.1]}
const BACK={hip:[-.007,-.772,-.170],pel:[-.55,0,0],sp:[.12,0,0],ch:[.12,0,0],hd:[.25,0,0],R:[-.300,.060,-.460],Rp:[-1,.2,-.4],Ra:[-1,-.05,-.12],Rb:[0,-1,0],Rw:[1],Rc:[.05,0],L:[.300,.060,-.460],Lp:[1,.2,-.4],La:[1,-.05,-.12],Lb:[0,-1,0],Lw:[1],Lc:[.05,0],fR:[-.120,0,.270,-.12,0],fL:[.120,0,.320,.12,0],kR:[-.2,1,.4],kL:[.2,1,.4]}
EMOTE.lie={th:'นอน',face:'sleep',stay:1,ground:1,loop:[2.6,8.6],end:10.6,keys:[{t:0,f:'calm'},{t:.50,sw:1,...CROUCH,f:'calm'},{t:1.00,...LOWER,f:'calm'},{t:1.60,...BACK,f:'yawn'},{t:2.20,...LIE,R:[-.330,.200,-.620],Rs:[0,0],Rw:[0],Rp:[-1,.4,0],L:[.330,.200,-.620],Ls:[0,0],Lw:[0],Lp:[1,.4,0],hd:[.12,0,0],f:'tiredish'},{t:2.75,h:1,...LIE},{t:5.6,...LIE,hd:[.30,.10,0]},{t:8.6,h:1,...LIE},{t:9.2,...BACK,f:'calm'},{t:9.7,...LOWER,f:'calm'},{t:10.15,sw:0,...CROUCH,f:'calm'},{t:10.6,f:'calm'}]}
const REST={hip:[-.007,-.772,-.130],pel:[-.52,0,0],sp:[.0,0,0],ch:[-.05,0,0],hd:[.10,0,0],R:[-.225,.055,-.470],Rp:[-.9,.2,-.6],Ra:[-1,-.05,-.12],Rb:[0,-1,0],Rw:[1],Rc:[.02,-.1],L:[.225,.055,-.470],Lp:[.9,.2,-.6],La:[1,-.05,-.12],Lb:[0,-1,0],Lw:[1],Lc:[.02,-.1],sh:[.12,.12],fR:[.015,.160,.560,0,0,0,.25],fL:[.035,.090,.545,0,0,0,.35],kR:[-.2,1,.1],kL:[.2,1,.1]}
EMOTE.rest={th:'พักผ่อน',face:'calm',stay:1,ground:1,loop:[1.7,9.7],end:11.2,keys:[{t:0},{t:.50,sw:1,...CROUCH},{t:1.00,...LOWER},{t:1.70,h:1,...REST},{t:4.0,...REST,hd:[-.10,.22,0],f:'smile'},{t:6.6,...REST,hd:[-.22,-.20,0],f:'soft'},{t:9.7,h:1,...REST},{t:10.3,...LOWER},{t:10.75,sw:0,...CROUCH},{t:11.2}]}
// 7 laugh: hands on the belly, head back, the shoulders shake
const BELLY={R:[-.075,1.045,.185],Rp:[-1,-.25,-.1],Ra:[.92,.10,.0],Rb:[0,-.05,-1],Rw:[1],Rc:[.2,.1],Rs:[1,0],L:[.075,1.075,.200],Lp:[1,-.25,-.1],La:[-.92,.10,.0],Lb:[0,-.05,-1],Lw:[1],Lc:[.2,.1],Ls:[1,0]}
EMOTE.laugh={th:'หัวเราะ',face:'laugh',dur:4.0,shake:[.5,3.3,5.2,.055],end:4.0,keys:[{t:0},{t:.45,...BELLY,ch:[.02,0,0],hd:[.05,0,0]},{t:1.05,...BELLY,hip:[-.007,-.030,.020],pel:[-.06,0,0],sp:[-.10,0,0],ch:[-.16,0,0],hd:[-.24,0,0]},{t:1.9,...BELLY,hip:[-.007,-.030,.015],pel:[-.05,0,0],sp:[-.08,0,0],ch:[-.13,0,0],hd:[-.20,0,0]},{t:2.55,...BELLY,hip:[-.007,-.060,-.060],pel:[.22,0,0],sp:[.12,0,0],ch:[.10,0,0],hd:[.02,0,0]},{t:3.2,...BELLY,hip:[-.007,-.045,-.040],pel:[.14,0,0],sp:[.08,0,0],ch:[.05,0,0],hd:[-.04,0,0]},{t:4.0,f:'smile'}]}
// 8 clap: the palms meet exactly in the middle
const cl=(t,k,o={})=>({t,...both({R:[-.0265-.085*k,1.165,.262-.010*k],Rp:[-1,-.75,-.25],Ra:[.10-.30*k,.62,.78],Rb:[1,0,.1],Rw:[1],Rc:[.02,.05],Rs:[1,0]}),ch:[-.04,0,0],hd:[.04-.03*k,0,0],hip:[-.007,-.022-.010*(1-k),-.012],...o})
EMOTE.clap={th:'ปรบมือ',face:'happy',dur:3.9,loop:[.42,.84],times:7,claps:[.42,.42],end:1.45,keys:[{t:0},{t:.21,...cl(0,1.3)},cl(.42,0),cl(.63,1),cl(.84,0),{t:1.0,...cl(0,.8)},{t:1.45}].map((k,i)=>({...k,t:[0,.21,.42,.63,.84,1.0,1.45][i]}))}
// 9 joy: two small jumps, fists to the sky, then one fist pulled in: got it!
const FIST={R:[-.325,1.590,.040],Rp:[-1,-.35,-.3],Ra:[-.10,1,0],Rb:[.2,0,1],Rw:[1],Rc:[1,1],Rs:[1,0]},DOWN={hip:[-.007,-.140,-.050],pel:[.24,0,0],sp:[.08,0,0],ch:[.06,0,0],hd:[-.14,0,0],...both({R:[-.265,.925,-.110],Rp:[-.8,.2,-1],Rc:[.9,.8]}),fR:[-.120,0,-.010,-.18,.05],fL:[.120,0,-.010,.18,.05]},SKY={hip:[-.007,.150,0],pel:[-.05,0,0],sp:[-.05,0,0],ch:[-.12,0,0],hd:[-.10,0,0],...both(FIST),sh:[.12,.12],fR:[-.110,.150,-.070,-.10,.55],fL:[.110,.180,-.110,.10,.65]}
EMOTE.joy={th:'ดีใจ',face:'laugh',dur:3.4,end:3.4,keys:[{t:0,f:'surprise'},{t:.28,...DOWN,f:'surprise'},{t:.56,...SKY,e:'hop'},{t:.86,...DOWN,...both(FIST),hip:[-.007,-.110,-.030],e:'land'},{t:1.14,...SKY,e:'hop'},{t:1.44,...DOWN,hip:[-.007,-.120,-.030],e:'land',f:'happy'},
 {t:1.85,h:1,hip:[-.007,-.055,-.010],pel:[.05,.20,0],sp:[.03,.05,0],ch:[.02,.08,0],hd:[-.04,-.26,0],R:[-.165,1.120,.175],Rp:[-.8,-1,-.3],Ra:[.10,.93,.30],Rb:[.9,-.05,-.1],Rw:[1],Rc:[1,1],Rs:[1,0],L:[.235,.935,-.090],Lp:[.8,.2,-1],Lc:[.9,.8],f:'happy'},{t:2.6,h:1,hip:[-.007,-.045,-.010],pel:[.03,.16,0],sp:[.02,.04,0],ch:[-.02,.08,0],hd:[-.02,-.22,0],R:[-.165,1.135,.175],Rp:[-.8,-1,-.3],Ra:[.10,.93,.30],Rb:[.9,-.05,-.1],Rw:[1],Rc:[1,1],Rs:[1,0],L:[.230,.925,-.070],Lp:[.8,.2,-1],Lc:[.8,.7],f:'smile'},{t:3.4,f:'smile'}]}
// 10 sad: everything sinks, the back of the hand wipes one eye
const SLUMP={hip:[-.007,-.045,-.025],pel:[.05,0,0],sp:[.12,0,0],ch:[.14,0,0],hd:[.10,0,0],sh:[-.10,-.10],R:[-.170,.862,.080],Rp:[-.4,0,-1],Rc:[.2,.1],L:[.170,.862,.085],Lp:[.4,0,-1],Lc:[.2,.1]},WIPE={...SLUMP,R:[-.078,1.470,.215],Rp:[-1,-.75,.05],Ra:[.72,.50,-.20],Rb:[0,-.1,1],Rw:[1],Rc:[.8,.7],Rs:[0,1]}
EMOTE.sad={th:'เสียใจ',face:'cry',dur:6.4,end:6.4,shake:[1.0,5.0,2.6,.018],keys:[{t:0,f:'sad'},{t:.8,...SLUMP,f:'sad'},{t:1.7,...SLUMP},{t:2.35,...WIPE},{t:2.75,...WIPE,R:[-.112,1.462,.205]},{t:3.15,...WIPE},{t:3.55,...WIPE,R:[-.112,1.462,.205]},{t:4.3,...SLUMP},{t:5.4,...SLUMP,hd:[.20,0,0],f:'sad'},{t:6.4,f:'sad'}]}
// 11 stretch: arms up in a V, on his toes, over to one side, over to the other, let go
const REACH={hip:[-.007,.020,0],pel:[-.02,0,0],sp:[-.07,0,0],ch:[-.12,0,0],hd:[-.14,0,0],sh:[.20,.20],...both({R:[-.315,1.610,-.010],Rp:[-1,-.15,-.6],Ra:[-.42,.90,0],Rb:[0,.1,1],Rw:[1],Rc:[.25,.2],Rs:[1,0]}),fR:[-.112,0,-.030,-.18,.34],fL:[.112,0,-.030,.18,.34]}
EMOTE.stretch={th:'ยืดเส้น',face:'yawn',dur:5.6,end:5.6,keys:[{t:0,f:'tiredish'},{t:.45,...both({R:[-.115,1.120,.240],Rp:[-1,-.4,-.2],Ra:[.75,.25,.3],Rb:[0,-.3,-1],Rw:[1],Rc:[.5,.4],Rs:[1,0]}),ch:[.05,0,0],hd:[.10,0,0],f:'tiredish'},{t:1.25,h:1,...REACH},{t:1.9,...REACH},{t:2.6,h:1,...REACH,hip:[.030,-.012,0],pel:[-.02,0,.06],sp:[-.04,0,-.15],ch:[-.08,0,-.16],hd:[-.06,0,-.06],fR:[-.112,0,-.030,-.18,.06],fL:[.112,0,-.030,.18,0]},{t:3.5,h:1,...REACH,hip:[-.044,-.012,0],pel:[-.02,0,-.06],sp:[-.04,0,.15],ch:[-.08,0,.16],hd:[-.06,0,.06],fR:[-.112,0,-.030,-.18,0],fL:[.112,0,-.030,.18,.06],f:'soft'},{t:4.1,...REACH,hip:[-.007,-.010,0],...both({R:[-.430,1.300,.020],Rp:[-.6,-1,-.4],Rc:[.2,.1],Ra:[-1,.1,0],Rb:[0,-1,0],Rw:[.6]}),f:'soft'},{t:4.9,ch:[.03,0,0],hd:[.06,0,0],sh:[-.06,-.06],hip:[-.007,-.035,-.012],f:'smile'},{t:5.6,f:'smile'}]}
const EMOTES=['greet','wave','dance','sit','lie','laugh','clap','joy','sad','stretch','rest']
// ==== small things he does by himself while he waits ====
const IDLE={}
IDLE.shade={face:'squint',keys:[{t:0},{t:.55,h:1,R:[-.168,1.578,.128],Rp:[-1,-.35,.15],Ra:[.93,.18,.12],Rb:[-.05,-.85,.35],Rw:[1],Rc:[.05,.1],Rs:[0,1],sh:[.10,0],ch:[-.05,0,0],hd:[-.04,-.22,0]},{t:1.5,R:[-.168,1.578,.128],Rp:[-1,-.35,.15],Ra:[.93,.18,.12],Rb:[-.05,-.85,.35],Rw:[1],Rc:[.05,.1],Rs:[0,1],sh:[.10,0],ch:[-.05,.04,0],hd:[-.05,.10,0]},{t:2.5,h:1,R:[-.168,1.578,.128],Rp:[-1,-.35,.15],Ra:[.93,.18,.12],Rb:[-.05,-.85,.35],Rw:[1],Rc:[.05,.1],Rs:[0,1],sh:[.10,0],ch:[-.05,.08,0],hd:[-.04,.34,0]},{t:3.2}]}
const RUB={R:[-.128,1.560,-.120],Rp:[-1,.35,.25],Ra:[.62,.62,-.15],Rb:[.35,-.1,.9],Rw:[1],Rc:[.45,.3],Rs:[0,1],sh:[.16,0]}
const ROUND={R:[-.345,1.290,.075],Rp:[-1,-.25,.10],Ra:[.10,.97,.22],Rb:[.75,-.10,.60],Rw:[.8],Rc:[.35,.2],Rs:[0,.5],sh:[.06,0]}
IDLE.hair={face:'shy',keys:[{t:0},{t:.30,...ROUND,hd:[.03,.02,0]},{t:.62,...RUB,hd:[.08,.06,0]},{t:.80,...RUB,R:[-.118,1.590,-.110],hd:[.08,.06,0]},{t:1.05,...RUB,hd:[.08,.06,0]},{t:1.30,...RUB,R:[-.118,1.590,-.110],hd:[.07,.05,0]},{t:1.55,...RUB,hd:[.05,.03,0]},{t:1.88,...ROUND,hd:[.03,.02,0]},{t:2.3}]}
const GLV={L:[.100,1.080,.265],Lp:[1,-.55,-.2],La:[-.55,.42,.55],Lb:[-.2,-.85,.35],Lw:[1],Lc:[.35,.2],Ls:[1,0]}
IDLE.glove={face:'calm',keys:[{t:0},{t:.5,...GLV,R:[-.035,1.085,.255],Rp:[-1,-.45,-.2],Ra:[.86,.05,.15],Rb:[.1,-1,.1],Rw:[1],Rc:[.55,.6],Rs:[1,0],hd:[.24,.10,0]},{t:.95,...GLV,R:[-.058,1.083,.245],Rp:[-1,-.45,-.2],Ra:[.86,.05,.15],Rb:[.1,-1,.1],Rw:[1],Rc:[.65,.7],Rs:[1,0],hd:[.26,.10,0]},{t:1.35,...GLV,R:[-.030,1.085,.255],Rp:[-1,-.45,-.2],Ra:[.86,.05,.15],Rb:[.1,-1,.1],Rw:[1],Rc:[.55,.6],Rs:[1,0],hd:[.26,.10,0]},{t:1.85,...GLV,Lc:[1,1],hd:[.20,.10,0]},{t:2.25,...GLV,Lc:[.2,.1],hd:[.16,.08,0],f:'smile'},{t:2.9}]}
const FOLD={R:[.052,1.135,.185],Rp:[-1,-.75,.1],Ra:[.93,.22,-.15],Rb:[-.05,-.1,-1],Rw:[1],Rc:[.3,.2],Rs:[1,0],L:[-.045,1.108,.226],Lp:[1,-.75,.1],La:[-.93,.25,-.22],Lb:[.05,-.1,-1],Lw:[1],Lc:[.3,.2],Ls:[1,0]}
IDLE.fold={face:'proud',keys:[{t:0},{t:.65,h:1,...FOLD,ch:[-.07,0,0]},{t:2.2,...FOLD,ch:[-.06,.03,0],hd:[-.02,.22,0]},{t:3.9,...FOLD,ch:[-.07,-.03,0],hd:[.02,-.18,0]},{t:5.0,h:1,...FOLD,ch:[-.07,0,0]},{t:5.7}]}
IDLE.yawn={face:'yawn',keys:[{t:0,f:'tiredish'},{t:.6,R:[-.062,1.395,.205],Rp:[-1,-.8,.05],Ra:[.28,.93,-.12],Rb:[.62,0,-.78],Rw:[1],Rc:[.12,.1],Rs:[0,1],ch:[-.07,0,0],hd:[-.12,0,0]},{t:1.6,h:1,R:[-.062,1.395,.205],Rp:[-1,-.8,.05],Ra:[.28,.93,-.12],Rb:[.62,0,-.78],Rw:[1],Rc:[.12,.1],Rs:[0,1],ch:[-.10,0,0],hd:[-.16,0,0],sh:[.06,.06]},{t:2.5,f:'tiredish',ch:[.03,0,0],hd:[.08,0,0]},{t:3.0}]}
IDLE.roll={face:'soft',keys:[{t:0},{t:.4,sh:[.24,0],ch:[-.03,-.05,.03],R:[-.215,.930,.050],Rp:[-.8,0,-1],hd:[.02,0,.04]},{t:.75,sh:[.10,0],ch:[-.12,-.04,0],R:[-.215,.900,-.070],Rp:[-.8,0,-1]},{t:1.15,sh:[0,.24],ch:[-.03,.05,-.03],L:[.215,.930,.050],Lp:[.8,0,-1],hd:[.02,0,-.04]},{t:1.5,sh:[0,.10],ch:[-.12,.04,0],L:[.215,.900,-.070],Lp:[.8,0,-1]},{t:2.1}]}
IDLE.sword={face:'proud',keys:[{t:0},{t:.55,h:1,R:[-.200,1.335,-.168],Rp:[-.45,.90,.50],Ra:[.25,.25,-.92],Rb:[.72,.45,.31],Rw:[.8],Rc:[.9,.9],Rs:[1,0],sh:[.16,0],ch:[-.08,-.10,0],hd:[.02,-.28,0]},{t:1.15,h:1,R:[-.200,1.350,-.168],Rp:[-.45,.90,.50],Ra:[.25,.25,-.92],Rb:[.72,.45,.31],Rw:[.8],Rc:[1,1],Rs:[1,0],sh:[.20,0],ch:[-.08,-.10,0],hd:[.02,-.24,0]},{t:1.9}]}
IDLE.toes={face:'smile',keys:[{t:0},{t:.35,hip:[-.007,.030,.012],hd:[-.05,0,0],fR:[-.100,0,-.040,-.18,.36],fL:[.098,0,.010,.12,.36],ch:[-.08,0,0]},{t:.75,hip:[-.007,-.045,0]},{t:1.05,hip:[-.007,.030,.012],hd:[-.05,0,0],fR:[-.100,0,-.040,-.18,.36],fL:[.098,0,.010,.12,.36],ch:[-.08,0,0]},{t:1.5,hip:[-.007,-.030,0]},{t:1.9}]}
IDLE.pray={face:'soft',keys:[{t:0},{t:.7,h:1,...both({R:[-.022,1.185,.245],Rp:[-1,-.75,-.2],Ra:[.08,.95,.28],Rb:[1,0,0],Rw:[1],Rc:[.02,.05],Rs:[1,0]}),hd:[.20,0,0]},{t:2.6,h:1,...both({R:[-.022,1.185,.245],Rp:[-1,-.75,-.2],Ra:[.08,.95,.28],Rb:[1,0,0],Rw:[1],Rc:[.02,.05],Rs:[1,0]}),hd:[.22,0,0]},{t:3.4,f:'smile'}]}
IDLE.look={face:'calm',keys:[{t:0},{t:.7,h:1,ch:[-.04,.12,0],hd:[.02,.52,0]},{t:1.7,h:1,ch:[-.04,.12,0],hd:[.00,.56,0]},{t:2.5,h:1,ch:[-.04,-.12,0],hd:[.02,-.52,0]},{t:3.5,h:1,ch:[-.04,-.12,0],hd:[-.04,-.56,0]},{t:4.2}]}
// cheers after a fight and one for finding things
IDLE.pump={face:'happy',keys:[{t:0},{t:.22,R:[-.250,1.000,.150],Rp:[-.9,-.5,-.6],Rc:[.8,.8],hd:[.05,0,0]},{t:.50,h:1,R:[-.165,1.150,.180],Rp:[-.8,-1,-.3],Ra:[.10,.93,.30],Rb:[.9,-.05,-.1],Rw:[1],Rc:[1,1],Rs:[1,0],ch:[-.06,.05,0],hd:[-.04,0,0]},{t:1.05,h:1,R:[-.165,1.135,.175],Rp:[-.8,-1,-.3],Ra:[.10,.93,.30],Rb:[.9,-.05,-.1],Rw:[1],Rc:[1,1],Rs:[1,0],ch:[-.05,.05,0],hd:[-.02,0,0]},{t:1.6,f:'smile'}]}
IDLE.stretch={face:'yawn',end:5.6,keys:EMOTE.stretch.keys.map(k=>({...k}))} // the long stretch, also done unasked after standing for a while
// one arm drawn across the chest by the other, then the same for the other side, then both wrists shaken loose
const ACR={R:[.165,1.200,.205],Rp:[-.60,-.43,.67],Ra:[.97,.05,.10],Rb:[0,-.75,-.65],Rw:[1],Rc:[.35,.30],Rs:[1,0],L:[.040,1.290,.215],Lp:[.45,-.90,.15],La:[-.35,.93,.05],Lb:[-.1,0,-1],Lw:[1],Lc:[.55,.50],Ls:[1,0]},OPENF={R:[-.170,1.075,.255],Rp:[-.8,-.6,-.2],L:[.170,1.075,.255],Lp:[.8,-.6,-.2],Rs:[1,0],Ls:[1,0],Rc:[.25,.2],Lc:[.25,.2]}
const SHK=(t,k)=>({t,...both({R:[-.232,.965+.006*k,.098],Rp:[-.35,-.10,-1],Ra:[-.12,k>0?-.62:-.96,k>0?.76:.22],Rb:[.95,-.1,-.1],Rw:[.9],Rc:[.10,.05]}),hd:[.06,0,0]})
IDLE.arms={face:'soft',cool:30,keys:[{t:0},{t:.62,...ACR,ch:[-.03,.07,0],sp:[.01,.03,0],hd:[.02,-.10,.02]},{t:1.05,h:1,...ACR,R:[.182,1.205,.186],ch:[-.045,.17,0],sp:[.02,.08,0],hd:[.03,-.16,.03]},{t:1.65,h:1,...ACR,R:[.184,1.205,.184],ch:[-.045,.18,0],sp:[.02,.08,0],hd:[.03,-.17,.03]},{t:2.02,...OPENF},
 {t:2.45,...flip(ACR),ch:[-.03,-.07,0],sp:[.01,-.03,0],hd:[.02,.10,-.02]},{t:2.88,h:1,...flip(ACR),L:[-.182,1.205,.186],ch:[-.045,-.17,0],sp:[.02,-.08,0],hd:[.03,.16,-.03]},{t:3.45,h:1,...flip(ACR),L:[-.184,1.205,.184],ch:[-.045,-.18,0],sp:[.02,-.08,0],hd:[.03,.17,-.03]},
 {t:3.90,...OPENF,f:'smile'},SHK(4.22,1),SHK(4.33,-1),SHK(4.44,1),SHK(4.55,-1),SHK(4.66,1),SHK(4.78,-1),{t:5.35}]}
// a long breath in, and everything sinks with it on the way out
const HANGS=(y,z)=>both({R:[-.206,.876+y,.012+z],Rp:[-.42,0,-1],Rc:[.25,.20]})
IDLE.sigh={face:'soft',cool:34,breath:[0,3.1,1.7],keys:[{t:0},{t:.85,h:1,...HANGS(.016,-.012),ch:[-.125,0,0],sp:[-.03,0,0],sh:[.11,.11],hd:[-.09,0,0]},{t:1.12,h:1,...HANGS(.016,-.012),ch:[-.130,0,0],sp:[-.03,0,0],sh:[.11,.11],hd:[-.10,0,0],f:'hush'},{t:1.95,...HANGS(-.012,.030),hip:[-.007,-.030,-.032],pel:[.075,-.05,0],ch:[.085,0,0],sp:[.06,0,0],sh:[-.09,-.09],hd:[.19,.03,.02],f:'hush'},{t:2.60,h:1,...HANGS(-.012,.030),hip:[-.007,-.030,-.032],pel:[.075,-.05,0],ch:[.085,0,0],sp:[.06,0,0],sh:[-.09,-.09],hd:[.21,.03,.02],f:'soft'},{t:3.45,f:'calm'}]}
// two things he does with the sword in his hand: he takes it from his back the way he puts it there, only backwards; afterwards it goes home by itself
const HELD={Rw:[1],Rc:[1,1],Rs:[1,0]},HOMEW={R:[-.275,.985,.165],Rp:[-.63,-.23,-.74],Ra:[.241,.301,.923],Rb:[-.12,-.92,.36],Rw:[1],Rc:[1,1],Rs:[0,0]}
// the edge: upright before him, then level in front of the eyes, a finger along the steel
const UPR={...HELD,R:[-.130,1.075,.265],Rp:[-.54,-.73,-.41],Ra:[.22,.97,.08],Rb:[.13,-.11,.99],L:[.205,.905,.045],Lp:[.42,0,-1],Lc:[.35,.3]},LEV={...HELD,R:[-.170,1.250,.235],Rp:[-.71,-.70,-.08],Ra:[.97,.14,.21],Rb:[-.25,.52,.82],Lw:[1],Lc:[.42,.15],Ls:[1,0]},NEARF={L:[.120,1.322,.200],Lp:[.93,-.33,.14],La:[-.60,-.12,.79],Lb:[.05,-1,-.1]},FARF={L:[.318,1.340,.205],Lp:[.77,-.04,-.63],La:[-.05,-.12,.99],Lb:[.05,-1,-.1]}
IDLE.edge={face:'calm',cool:44,armed:1,gaze:[[0,.10,.10],[1.05,.12,.16],[1.45,.16,-.42],[1.80,.20,-.42],[2.60,.62,-.34],[2.95,.62,-.30],[3.30,0,0]],keys:[{t:0,...UPR,ch:[-.03,-.05,0],hd:[-.02,.12,.03]},{t:.90,h:1,...UPR,ch:[-.03,-.05,0],hd:[-.12,.10,.04],f:'squint'},{t:1.45,...LEV,...NEARF,ch:[.00,-.05,0],hd:[.17,.13,-.04],f:'squint'},{t:1.75,h:1,...LEV,...NEARF,ch:[.00,-.05,0],hd:[.18,.15,-.05],f:'squint'},{t:2.65,h:1,...LEV,...FARF,ch:[.00,.03,0],hd:[.14,.46,-.06],f:'squint'},{t:2.95,h:1,...LEV,...FARF,ch:[-.02,.03,0],hd:[.10,.48,-.05],f:'proud'},{t:3.45,...HOMEW,L:[.205,.905,.045],f:'proud'},{t:3.60,h:1,...HOMEW,L:[.205,.905,.045]}]}
// the flick: over the shoulder, one short cut down to his side, a still moment
const WINDU={...HELD,R:[-.250,1.420,.050],Rp:[-.83,-.56,.04],Ra:[.15,.48,-.86],Rb:[.50,.71,.49],L:[.225,.960,.095],Lp:[.7,-.2,-1],Lc:[.7,.6],pel:[.05,-.20,0],sp:[.0,-.08,0],ch:[-.06,-.14,-.03],hd:[-.03,.24,0],hip:[-.018,-.030,-.040]},FLK={...HELD,Rs:[0,0],R:[-.300,.915,.125],Rp:[-.59,-.10,-.80],Ra:[-.36,-.20,.91],Rb:[-.15,-.95,-.26],L:[.215,.925,-.055],Lp:[.6,.1,-1],Lc:[.7,.6],pel:[.10,.10,0],sp:[.05,.05,0],ch:[.05,.08,.02],hd:[-.10,-.16,0],hip:[.004,-.058,-.020]}
IDLE.flick={face:'cool',cool:44,armed:1,gaze:[[0,.05,.02],[.40,0,-.05],[1.75,0,0]],keys:[{t:0,...WINDU},{t:.34,h:1,...WINDU,e:'twirl'},{t:.43,...HELD,R:[-.262,1.180,.300],Rp:[-.75,-.55,-.35],Ra:[-.10,.42,.90],Rb:[-.05,-.90,.42],L:[.225,.940,.020],Lp:[.7,-.1,-1],Lc:[.7,.6],pel:[.08,-.02,0],sp:[.03,0,0],ch:[.02,-.02,0],hd:[-.06,.02,0],hip:[-.006,-.050,-.028]},{t:.51,...FLK,Ra:[-.44,-.30,.84]},{t:.62,h:1,...FLK},{t:1.18,h:1,...FLK,hd:[-.06,-.12,0]},{t:1.62,...HOMEW},{t:1.75,h:1,...HOMEW}]}
// once round to show what he wears: the left foot steps in under him, he turns on its ball with the other leg drawn up, sets it down, and puts a hand on his hip
{const wide={...both({R:[-.350,1.005,.020],Rp:[-.75,-.05,-1],Rc:[.25,.15]})},easy={...both({R:[-.215,.905,.070],Rp:[-.6,0,-1],Rc:[.4,.3]})},hip={R:[-.170,.990,.055],Rp:[-1,.02,-.45],Ra:[.62,-.62,.10],Rb:[.5,.35,-.55],Rw:[.85],Rc:[.45,.3]}
IDLE.turn={face:'smile',cool:0,free:1,spin:[[0,0],[.20,0],[1.22,6.2832]],keys:[{t:0},
 {t:.20,hip:[.012,-.066,-.034],pel:[.08,-.20,.02],ch:[.03,-.20,0],hd:[-.03,.30,0],...easy,fR:[-.112,0,-.050,-.30,.12],fL:[.050,0,.012,.06,.16]},
 {t:.44,hip:[.016,.012,-.022],pel:[.02,.06,0],ch:[-.06,.16,0],hd:[-.02,-.06,0],...wide,fR:[-.104,.205,-.060,-.36,0,0,.32],kR:[-.62,0,1],fL:[.018,0,-.030,.02,.40],f:'happy'},
 {t:.98,hip:[.012,.012,-.022],pel:[.02,.06,0],ch:[-.06,.10,0],hd:[-.02,-.04,0],...wide,fR:[-.110,.170,.010,-.32,0,0,.20],kR:[-.52,0,1],fL:[.018,0,-.030,.02,.38],f:'happy'},
 {t:1.24,hip:[-.018,-.060,-.036],pel:[.09,.12,.02],ch:[.02,.14,0],hd:[-.02,-.20,0],...easy,fR:[-.116,0,-.046,-.28,0],fL:[.036,0,-.012,.06,.20]},
 {t:1.40,hip:[-.026,-.036,-.040],pel:[.07,.04,.02],ch:[-.01,.04,0],hd:[-.02,-.06,0],...easy,fR:[-.114,0,-.050,-.26,0],fL:[.078,.034,.020,.10,.14]},
 {t:1.56,hip:[-.014,-.022,-.040],ch:[-.03,-.04,-.01],hd:[-.03,.02,0],...hip,fR:[-.112,0,-.050,-.26,0],fL:[.106,0,.040,.13,0]},
 {t:1.86,h:1,...hip,pel:[.05,.10,.03],ch:[-.06,-.10,-.02],hd:[-.05,.05,-.05],fR:[-.112,0,-.050,-.26,0],fL:[.106,0,.040,.13,0]},
 {t:2.80,h:1,...hip,pel:[.05,.10,.03],ch:[-.06,-.10,-.02],hd:[-.05,.02,-.05],fR:[-.112,0,-.050,-.26,0],fL:[.106,0,.040,.13,0],f:'proud'},{t:3.40}]}}
// putting the sword away: one free turn of the blade beside the shoulder, and in the same sweep up, over and down onto the back.
// the body's share, in channels: weight onto the left foot, the right shoulder opens to the turn, he leans off the raised arm and looks past the shoulder, sinks as the sword goes home, then stands up tall
const SHEATHE={dur:1.74,at:1.10,turn:.14,slide:.19,keys:[{t:0},
 {t:.15,hip:[.012,-.042,-.006],pel:[.030,-.050,.010],sp:[.020,-.040,.015],ch:[.030,-.110,.030],hd:[-.030,-.220,.015],L:[.235,.905,.020],Lc:[.55,.45]},
 {t:.34,hip:[.022,-.024,-.012],pel:[.030,-.110,-.010],sp:[-.015,-.070,-.030],ch:[-.050,-.170,-.050],hd:[-.010,-.330,-.030],L:[.300,.930,-.075],Lc:[.35,.30]},
 {t:.54,hip:[.024,-.004,-.012],pel:[.020,-.080,-.020],sp:[-.040,-.045,-.045],ch:[-.125,-.090,-.100],hd:[-.050,-.200,-.060],L:[.290,.925,-.095],Lc:[.40,.35]},
 {t:.74,hip:[.016,-.012,-.012],pel:[.040,-.090,-.010],sp:[-.015,-.055,-.035],ch:[-.075,-.140,-.090],hd:[.045,-.420,-.110],L:[.250,.905,-.040],Lc:[.70,.60]},
 {t:.96,hip:[.012,-.008,-.012],pel:[.040,-.090,0],sp:[-.015,-.055,-.030],ch:[-.080,-.150,-.080],hd:[.060,-.450,-.110],Lc:[1,.9]},
 {t:1.10,h:1,hip:[.004,-.054,-.006],pel:[.070,-.060,0],sp:[.030,-.030,-.010],ch:[.025,-.080,-.030],hd:[.130,-.270,-.050],Lc:[1,.9]},
 {t:1.30,hip:[.002,-.004,-.002],ch:[-.085,-.060,-.045],sp:[-.020,-.015,-.010],hd:[-.040,-.120,-.030],Lc:[.55,.45]},{t:1.50,ch:[-.050,.000,.000],hd:[-.050,.010,.012]},{t:1.74}]}
// the sword's own way, in the space of the back as he stands upright: g the place of the grip, a where the blade points, e where its edge looks,
// f how far the hand has turned about the handle, p which way the elbow points, u the shoulder lifted, c how closed the fingers are, w how much of the arm belongs to this move, o the hand holds on
// s instead of g: so far (metres) out of its place on the back. r the free turn of the blade about the grip: the hand stays, the fingers let it round. The last keys, without a sword, are for the hand alone
// the free turn and the sweep over the shoulder, drawn by char/stowplan.mjs: time, grip, blade, edge, elbow, turn in the hand, shoulder, fingers, free turn
const TURN=[[0,-.275,.985,.165,.241,.301,.923,.095,-.953,.286,-.707,-.424,-.566,0,0,1,0],[.03,-.288,1.006,.171,.22,.352,.91,.102,-.936,.337,-.699,-.449,-.527,-.18,.005,.983,0],[.06,-.306,1.035,.18,.189,.42,.887,.106,-.907,.407,-.68,-.512,-.428,-.317,.011,.967,0],[.09,-.328,1.07,.192,.143,.514,.845,.104,-.857,.504,-.656,-.597,-.293,-.437,.016,.948,0],[.12,-.35,1.105,.205,.078,.643,.762,.082,-.766,.638,-.631,-.685,-.147,-.512,.022,.92,0],[.15,-.369,1.137,.215,.006,.8,.6,.021,-.6,.8,-.611,-.761,-.016,-.528,.027,.822,0],[.18,-.383,1.161,.222,-.039,.903,.427,-.077,-.429,.9,-.603,-.806,.075,-.502,.031,.653,.121],[.21,-.391,1.177,.225,-.04,.952,.305,-.123,-.307,.944,-.608,-.816,.118,-.48,.035,.492,.411],[.24,-.394,1.187,.225,-.029,.975,.222,-.126,-.224,.966,-.621,-.801,.128,-.451,.039,.42,.838],[.27,-.394,1.195,.224,-.021,.987,.161,-.128,-.162,.978,-.638,-.773,.123,-.427,.042,.421,1.36],[.3,-.393,1.203,.223,-.014,.995,.104,-.129,-.105,.986,-.655,-.746,.121,-.421,.045,.422,1.907],[.33,-.392,1.214,.224,-.006,.999,.049,-.129,-.049,.99,-.668,-.727,.136,-.414,.049,.425,2.462],[.36,-.392,1.228,.227,0,1,-.002,-.13,.002,.992,-.677,-.712,.171,-.386,.053,.43,3.021],[.39,-.391,1.246,.235,.008,.998,-.062,-.129,.063,.99,-.686,-.69,.227,-.366,.058,.435,3.568],[.42,-.388,1.266,.247,.019,.989,-.144,-.128,.145,.981,-.697,-.653,.303,-.359,.065,.442,4.071],[.45,-.384,1.292,.261,.033,.968,-.251,-.125,.253,.959,-.705,-.593,.396,-.337,.076,.45,4.519],[.48,-.376,1.328,.273,.048,.927,-.372,-.119,.375,.919,-.704,-.503,.503,-.31,.089,.46,4.923],[.51,-.364,1.378,.277,.041,.855,-.518,-.075,.519,.851,-.688,-.378,.612,-.302,.104,.53,5.27],[.54,-.35,1.435,.267,.005,.743,-.669,-.018,.669,.743,-.669,-.228,.704,-.3,.12,.679,5.567],[.57,-.337,1.494,.237,-.03,.616,-.787,.009,.787,.616,-.659,-.065,.75,-.302,.135,.847,5.849],[.6,-.326,1.547,.186,-.006,.486,-.874,.037,.873,.486,-.664,.101,.741,-.331,.154,.971,6.117],[.63,-.318,1.583,.117,.085,.263,-.961,.181,.944,.275,-.676,.254,.692,-.408,.174,1,6.283],[.66,-.309,1.595,.036,.08,-.108,-.991,.352,.933,-.073,-.686,.382,.619,-.483,.194,1,6.283],[.69,-.302,1.582,-.046,.056,-.419,-.906,.416,.835,-.36,-.695,.48,.535,-.57,.21,1,6.283],[.72,-.299,1.554,-.113,.221,-.647,-.73,.467,.727,-.503,-.702,.551,.451,-.685,.22,1,6.283],[.75,-.301,1.518,-.154,.431,-.771,-.469,.604,.632,-.485,-.709,.598,.376,-.852,.226,1,6.283],[.78,-.303,1.491,-.18,.526,-.824,-.211,.754,.567,-.332,-.716,.627,.31,-1.057,.231,1,6.283],[.81,-.298,1.486,-.206,.516,-.855,-.049,.843,.517,-.15,-.721,.645,.251,-1.244,.236,1,6.283],[.84,-.285,1.503,-.235,.481,-.876,.015,.876,.481,-.037,-.724,.659,.204,-1.347,.239,1,6.283],[.87,-.276,1.518,-.252,.467,-.884,.03,.884,.467,-.001,-.725,.664,.182,-1.375,.24,1,6.283],[.9,-.273,1.514,-.252,.467,-.884,.027,.884,.467,0,-.725,.667,.172,-1.379,.239,1,6.283],[.93,-.27,1.508,-.252,.467,-.884,.023,.884,.467,0,-.725,.67,.162,-1.38,.236,1,6.283],[.98,-.265,1.498,-.252,.467,-.884,.016,.884,.467,0,-.725,.674,.144,-1.379,.226,1,6.283],[1.01,-.256,1.481,-.251,.467,-.884,.012,.884,.467,0,-.725,.676,.133,-1.363,.219,1,6.283],[1.04,-.235,1.441,-.247,.467,-.884,.008,.884,.467,0,-.724,.679,.122,-1.331,.212,1,6.283],[1.07,-.204,1.384,-.24,.467,-.884,.004,.884,.467,0,-.724,.681,.111,-1.286,.205,1,6.283],[1.1,-.166,1.311,-.232,.467,-.884,0,.884,.467,0,-.723,.683,.1,-1.227,.2,1,6.283]]
const STOW=(()=>{const q=D.back.q,b=D.back.p,X=F(3),Y=F(3);rot(X,0,q,0,1,0,0);rot(Y,0,q,0,0,1,0)
 const S=(s,z=0,x=0)=>({g:[b[0]-Y[0]*s-x,b[1]-Y[1]*s,b[2]-Y[2]*s-z],a:[Y[0]+x,Y[1],Y[2]+z],e:[-X[0],-X[1],-X[2]]})
 const R1=2*PI
 const K=[
 ...TURN.map(k=>({t:k[0],g:k.slice(1,4),a:k.slice(4,7),e:k.slice(7,10),p:k.slice(10,13),f:k[13],u:k[14],c:k[15],w:1,o:1,r:k[16]})),
 {t:1.17,...S(0),f:-1.56,p:[-.72,.68,.10],u:.19,c:.34,w:1,o:1,r:R1,h:1},
 // the hand leaves the way it came: up off the handle, forward past the ear, down in front of the shoulder
 {t:1.25,g:[-.225,1.420,-.190],a:[Y[0],Y[1],Y[2]],e:[-X[0],-X[1],-X[2]],f:-1.56,p:[-.74,.66,.16],u:.19,c:.18,w:1,o:.35,r:R1},
 {t:1.34,g:[-.258,1.485,-.030],a:[Y[0],Y[1],Y[2]],e:[-X[0],-X[1],-X[2]],f:-1.56,p:[-.74,.28,.62],u:.15,c:.24,w:1,o:0,r:R1},
 {t:1.43,g:[-.292,1.365,.110],a:[Y[0],Y[1],Y[2]],e:[-X[0],-X[1],-X[2]],f:-1.56,p:[-.74,-.36,.57],u:.08,c:.32,w:1,o:0,r:R1},
 {t:1.53,g:[-.300,1.130,.165],a:[Y[0],Y[1],Y[2]],e:[-X[0],-X[1],-X[2]],f:-1.56,p:[-.66,-.74,.14],u:.03,c:.34,w:.95,o:0,r:R1},
 {t:1.63,g:[-.268,.965,.105],a:[Y[0],Y[1],Y[2]],e:[-X[0],-X[1],-X[2]],f:-1.56,p:[-.56,-.60,-.57],u:.01,c:.34,w:.55,o:0,r:R1},
 {t:1.74,g:[-.240,.900,.050],a:[Y[0],Y[1],Y[2]],e:[-X[0],-X[1],-X[2]],f:-1.56,p:[-.50,-.40,-.76],u:0,c:.34,w:0,o:0,r:R1}]
 const v=K.map(k=>[...k.g,...k.a,...k.e,...k.p,k.f,k.u,k.c,k.w,k.o,k.r]),N=18,m=K.map((k,i)=>v[i].map((x,j)=>{if(!i||i===K.length-1||k.h&&j>2)return 0;const a=v[i-1][j],b2=v[i+1][j],ta=K[i-1].t,tb=K[i+1].t,l=(x-a)/(k.t-ta),r=(b2-x)/(tb-k.t);if(k.h&&j<3)return 0;if(j>11&&l*r<=0)return 0;const w0=(tb-k.t)/(tb-ta);return l*w0+r*(1-w0)}))
 // onto the back it slides along its own length, slowly at first, and goes home hard
 const i1=K.findIndex(k=>k.t===1.10);for(let j=0;j<3;j++)m[i1][j]=Y[j]*1.3
 return {K,v,m,lim:[.66,.92],fore:.16,hold:.86,at(t,o){let i=0;while(i<K.length-2&&K[i+1].t<=t)i++;const a=K[i],b=K[i+1],w=b.t-a.t,u=clamp((t-a.t)/w,0,1),u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=1-h0,d0=(u3-2*u2+u)*w,d1=(u3-u2)*w;for(let j=0;j<N;j++)o[j]=h0*v[i][j]+h1*v[i+1][j]+d0*m[i][j]+d1*m[i+1][j];return o}}})()
// one who lives by the sword, by the knife, by the bow, by the blessing
const CLASS={
 sword:   {th:'นักดาบ',mood:'มั่นใจ',sway:1,pace:1,breath:1,brow:[-.25,.15],lids:.94,mouth:.16,wait:[8,20],does:[['look',2.6],['fold',2],['glove',1.7],['roll',1.7],['arms',1.4],['sword',1.4],['shade',1.4],['sigh',1.3],['edge',1.2],['flick',1.2],['hair',.5]],bounce:0,lean:1},
 assassin:{th:'นักฆ่า',mood:'คล่องและระวังตัว',sway:.7,pace:1.7,easy:0,breath:.7,brow:[-.75,.35],lids:.74,mouth:-.05,wait:[2.6,5],does:[['look',2],['glove',1],['roll',1]],bounce:.004,lean:1.35},
 archer:  {th:'นักธนู',mood:'คล่องแคล่ว',sway:1.1,pace:1.35,breath:1,brow:[.15,.25],lids:1,mouth:.45,wait:[3.2,6],does:[['shade',1],['toes',1],['look',1],['hair',1],['roll',1],['arms',1]],bounce:.007,lean:1},
 healer:  {th:'ฮีลเลอร์',mood:'อ่อนโยน',sway:.8,pace:.75,easy:0,breath:1.1,brow:[.45,-.10],lids:.90,mouth:.62,wait:[5,9],does:[['pray',1.4],['look',1],['hair',1],['shade',.7],['sigh',.8]],bounce:0,lean:.8}}
// ==== THE FACE ==== 32 numbers for the shader: eyes, gaze, brows, mouth, cheeks
const FACE={ // eye [open,happy,squint,wide]  brow [in,out,arc,close]  mouth [width,open,curve,round,skew,teeth,tongue,y]  extra [blush,tears,shade,sweat]  iris
 calm:{},soft:{e:[.92,0,.06,0],b:[.35,.10,.2,0],m:[.95,0,.45,0]},smile:{e:[.92,.16,.30,0],b:[.40,.35,.4,0],m:[1.05,0,.85,0],x:[.35]},happy:{e:[.90,.30,.42,0],b:[.75,.55,.7,0],m:[1.08,.52,.9,0,0,.8,.9],x:[.5]},laugh:{e:[0,1,0,0],b:[.85,.6,.9,0],m:[1.12,.78,.9,0,0,.8,1],x:[.62]},
 surprise:{e:[1,0,0,1],i:.82,b:[1.6,1.4,.8,0],m:[.75,.62,0,.9,0,0,.3]},shock:{e:[1,0,0,1.25],i:.68,b:[1.9,1.5,.7,.2],m:[.95,.85,-.2,.75,0,.3,.4],x:[0,0,.25,.35]},sad:{e:[.70,0,0,0],i:1.03,b:[1.55,-1.75,-.2,.3],m:[.72,0,-.85,0],x:[0,.35],g:-.35},cry:{e:[.30,0,.45,0],i:1.03,b:[1.8,-1.95,-.2,.5],m:[.85,.40,-.9,0,0,.7,.6],x:[.4,1],g:-.3},
 angry:{e:[.78,0,.35,0],i:.95,b:[-1.55,.95,-.2,1],m:[1,.32,-.55,0,0,1.8,0],x:[0,0,.32]},grim:{e:[.82,0,.32,0],i:.97,b:[-1.20,.75,0,.7],m:[.86,0,-.22,0]},shout:{e:[.88,0,.25,.2],i:.93,b:[-1.60,1.05,0,1],m:[1.02,.92,.05,.25,0,.9,.6],x:[0,0,.15]},effort:{e:[.60,0,.45,0],b:[-1.35,.35,0,1],m:[1,.38,-.2,0,0,1.8,0]},
 hurt:{e:[0,.85,0,0],b:[-1.25,-.95,0,1],m:[.92,.46,-.4,0,0,1.8,0],x:[.1]},tired:{e:[.50,0,0,0],b:[.95,-1.05,.1,.1],m:[.72,.34,-.2,.35,0,0,.6],x:[.30,0,0,.7],g:-.3},tiredish:{e:[.52,0,0,0],b:[.6,-.6,.1,0],m:[.8,.05,-.1,.2]},yawn:{e:[0,0,0,0],b:[1.5,.5,.9,0],m:[.72,.98,0,.85,0,0,.9],x:[.12,.42]},sleep:{e:[0,0,0,0],b:[.45,-.3,.25,0],m:[.55,.07,.3,.5],x:[.25]},
 squint:{e:[.55,0,.55,0],b:[-.55,-.2,-.1,.5],m:[.9,0,.1,0]},proud:{e:[.80,.0,.15,0],b:[-.35,.55,.3,0],m:[.95,0,.55,0,.9]},shy:{e:[.80,.10,.2,0],b:[1.0,-.3,.3,0],m:[.8,0,.4,0,.4],x:[.75],g:-.3},curious:{e:[1,0,0,.35],b:[.9,.7,.5,0],m:[.7,.10,.1,.5]},down:{e:[0,0,0,0],b:[1.0,-.9,0,.4],m:[.8,.14,-.4,.1,0,0,.3],x:[0,0,.2]},
 hush:{e:[0,0,0,0],b:[-.30,.10,.10,.25],m:[.84,0,.10,0]},wake:{e:[1.0,0,.10,.22],i:1.05,b:[-.85,.55,.05,.45],m:[.84,0,.06,0]},cool:{e:[.60,0,.18,0],b:[-.45,.35,.10,.2],m:[.88,0,.26,0,.4]}}
const EYE=[1,0,0,0],face32=(f,cls)=>{const o=F(32),e=f.e||[cls.lids,0,0,0],b=f.b||[0,0,0,0],m=f.m||[1,0,cls.mouth,0],x=f.x||[];for(let i=0;i<4;i++){o[i]=o[4+i]=e[i]||0;o[12+i]=o[16+i]=(b[i]||0)+(i<2?cls.brow[i]*.55:0)}o[8]=0;o[9]=f.g||0;o[10]=f.i||1;o[11]=1;for(let i=0;i<8;i++)o[20+i]=m[i]||0;for(let i=0;i<4;i++)o[28+i]=x[i]||0;if(o[29]>.2)o[11]=1.6;return o}
const FR8=[16,16,16,16,16,16,16,16,30,30,9,9,11,11,11,11,11,11,11,11,15,15,13,13,9,18,15,9,4,3,4,4] // how quickly each part of the face answers, per second
// ==== HAIR, CLOTH, POUCHES ==== each is a tip on a spring: weight, air, wind, limits
const KIND={hair:{w:19,z:.30,air:3.1,g:1.5,out:.60,in:.42,lag:.60},bang:{w:23,z:.36,air:1.7,g:1,out:.30,in:.10,lag:.5},hood:{w:15,z:.38,air:.7,g:2,out:.24,in:.10,lag:.6},cape:{w:10,z:.28,air:3.9,g:5,out:1.25,in:.13,lag:.85},hem:{w:12,z:.30,air:3.1,g:5,out:1.02,in:.10,lag:.8},pouch:{w:17,z:.24,air:.25,g:6,out:.26,in:.06,lag:.8}}
class Springs{constructor(){this.s=D.springs.map(([id,p,a,b,kind,name],n)=>{const i=AT[p],r=[a[0]-BASE[i*3],a[1]-BASE[i*3+1],a[2]-BASE[i*3+2]],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],len=hypot(...d);let o=[(a[0]+b[0])/2,0,(a[2]+b[2])/2-(kind==='hair'||kind==='bang'?0:.02)],l=hypot(...o)||1;o=[o[0]/l,0,o[2]/l];if(kind==='bang')o=[0,0,1]
   const q=F(4);conj(q,0,BW,i*4);const P=F(3),Dv=F(3),O=F(3);rot(P,0,q,0,...r);rot(Dv,0,q,0,...d);rot(O,0,q,0,...o);return {id,i,P,Dv,O,len,K:KIND[kind],kind,name,q:F(4),n:n*1.7,x:0,y:0,z:0,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,on:false}});for(const s of this.s)s.q[3]=1}
 reset(){for(const s of this.s)s.on=false}
 frame(dt,B,px,py,pz,yaw,wind,time,amount=1){ // px..: the root in the world
  const cy=cos(yaw),sy=sin(yaw),n=min(5,max(1,Math.ceil(dt*(amount<1?61:121)))),h=dt/n;if(h<=0)return
  for(const s of this.s){const {K,i,len}=s;
   rot(V,0,B.G,i*4,s.P[0],s.P[1],s.P[2]);const ax=B.X[i*3]+V[0],ay=B.X[i*3+1]+V[1],az=B.X[i*3+2]+V[2];rot(V,3,B.G,i*4,s.Dv[0],s.Dv[1],s.Dv[2]);rot(V,6,B.G,i*4,s.O[0],s.O[1],s.O[2])
   // into the world
   const wx=px+ax*cy+az*sy,wy=py+ay,wz=pz-ax*sy+az*cy,dx=V[3]*cy+V[5]*sy,dy=V[4],dz=-V[3]*sy+V[5]*cy,ox=V[6]*cy+V[8]*sy,oy=V[7],oz=-V[6]*sy+V[8]*cy,tx=wx+dx,ty=wy+dy,tz=wz+dz
   if(!s.on||hypot(tx-s.rx,ty-s.ry,tz-s.rz)>.9){s.on=true;s.rx=tx;s.ry=ty;s.rz=tz;s.ex=s.ey=s.ez=s.vx=s.vy=s.vz=s.ux=s.uy=s.uz=s.px=s.py=s.pz=0}
   // how fast its root moves, and how that changes: at a steady run only the air pulls; starting, stopping, turning and landing throw it
   const f=1-exp(-26*dt),ox0=s.ux,oy0=s.uy,oz0=s.uz;s.ux+=((tx-s.rx)/dt-s.ux)*f;s.uy+=((ty-s.ry)/dt-s.uy)*f;s.uz+=((tz-s.rz)/dt-s.uz)*f;s.rx=tx;s.ry=ty;s.rz=tz
   let qx=-(s.ux-ox0)/dt,qy=-(s.uy-oy0)/dt,qz=-(s.uz-oz0)/dt;const k=K.w*K.w,c=2*K.z*K.w,most=k*len*K.out*.62,gust=1+.55*sin(time*3.1+s.n)+.35*sin(time*7.3+s.n*2.3),sp=hypot(s.ux,s.uz),fl=min(1,sp/4.5)*(s.kind==='bang'?.25:s.kind==='pouch'||s.kind==='hood'?0:s.kind==='hair'?.55:.75)*most*(sin(time*17.5+s.n*3.1)+.6*sin(time*11.3+s.n*1.7))*.5
   let gx=(wind[0]*gust-s.ux)*K.air,gy=(wind[1]-s.uy)*K.air,gz=(wind[2]*gust-s.uz)*K.air,l=1/(1+hypot(gx,gy,gz)/most);gx*=l;gy*=l;gz*=l;if(fl){gy+=fl*.8;gx+=fl*.35*cy;gz-=fl*.35*sy}l=K.lag/(1+hypot(qx,qy,qz)*K.lag/(most*1.5));gx+=qx*l;gy+=qy*l-K.g*.35;gz+=qz*l
   for(let u=0;u<n;u++){s.vx+=(gx-k*s.ex-c*s.vx)*h;s.vy+=(gy-k*s.ey-c*s.vy)*h;s.vz+=(gz-k*s.ez-c*s.vz)*h;s.ex+=s.vx*h;s.ey+=s.vy*h;s.ez+=s.vz*h}
   // limits: never into the body, never further out than cloth can go, always the same length
   let ex=s.ex,ey=s.ey,ez=s.ez;const out=ex*ox+ey*oy+ez*oz,li=-K.in*len;if(out<li){const p=li-out;ex+=ox*p;ey+=oy*p;ez+=oz*p;const vo=s.vx*ox+s.vy*oy+s.vz*oz;if(vo<0){s.vx-=ox*vo;s.vy-=oy*vo;s.vz-=oz*vo}s.ex=ex;s.ey=ey;s.ez=ez}
   let x=dx+ex*amount,y=dy+ey*amount,z=dz+ez*amount
   // legs push the coat, arms push the cape
   if(s.kind==='hem'||s.kind==='cape'){const leg=s.kind==='hem';let Px=0,Py=0,Pz=0;for(const [a,b,r] of leg?[[LR,KR,.092],[LL,KL,.092]]:[[AR,ER,.084],[AL,EL,.084]]){const X=B.X;let sx=X[a*3],sy_=X[a*3+1],sz=X[a*3+2],bx=X[b*3]-sx,by=X[b*3+1]-sy_,bz=X[b*3+2]-sz;const hx=ax+(x*cy-z*sy),hy=ay+y,hz=az+(x*sy+z*cy),t=clamp(((hx-sx)*bx+(hy-sy_)*by+(hz-sz)*bz)/(bx*bx+by*by+bz*bz),0,1);let qx=hx-sx-bx*t,qy=hy-sy_-by*t,qz=hz-sz-bz*t;const d=hypot(qx,qy,qz);if(d<r){const w=hypot(V[6],V[7],V[8])||1;let ux=qx/(d||1)+V[6]/w*.8,uy=qy/(d||1)+V[7]/w*.8+(leg?0:.35),uz=qz/(d||1)+V[8]/w*.8;const l=hypot(ux,uy,uz)||1,p=(r-d);ux*=p/l;uy*=p/l;uz*=p/l;Px+=ux*cy+uz*sy;Py+=uy;Pz+=-ux*sy+uz*cy}}const g=1-exp(-22*dt);s.px+=(Px-s.px)*g;s.py+=(Py-s.py)*g;s.pz+=(Pz-s.pz)*g;x+=s.px;y+=s.py;z+=s.pz}
   if(wy+y<py+.012)y=py+.012-wy // the ground
   l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;const rx0=dx/len,ry0=dy/len,rz0=dz/len;let ca=clamp(x*rx0+y*ry0+z*rz0,-1,1),an=acos(ca);if(an>K.out*.55){const f=K.out*(.55+.45*Math.tanh((an/K.out-.55)/.45))/an;between(T,0,rx0,ry0,rz0,x,y,z);const sn=sin(an/2)||1,w=sin(an*f/2)/sn;T[0]*=w;T[1]*=w;T[2]*=w;T[3]=cos(an*f/2);rot(V,9,T,0,rx0,ry0,rz0);x=V[9];y=V[10];z=V[11]}
   s.x=wx+x*len;s.y=wy+y*len;s.z=wz+z*len
   // back into the parent joint: the bone turns from its rest to where the tip is now
   const hx=x*cy-z*sy,hy=y,hz=x*sy+z*cy;between(T,0,V[3]/len,V[4]/len,V[5]/len,hx,hy,hz);conj(T,4,B.G,i*4);mul(T,8,T,4,T,0);mul(s.q,0,T,8,B.G,i*4);unit(s.q,0)}}
}
// ==== THE GAIT ==== walking and running, designed again: long springing steps, the heel kicked up behind, the knee driven forward, both feet off the ground in between,
// shoulders turning against the hips, elbows bent and swinging far back, the head level. Every number below is a pose at one moment of the step.
// k: 0 = walk, 1 = run. dash: 0..1 after a moment of running straight on
// an arm given by its angles, tied to the chest: th forward/back, ph out to the side, el bend of the elbow, om how far the forearm crosses the body
function swing(c,s,q,th,ph,el,om){const i=q?AL:AR,d=q?1:-1,M=LIMB[i],st=sin(th),ct=cos(th),sp=sin(ph),cp=cos(ph),ux=d*sp,uy=-cp*ct,uz=cp*st,bx0=0,by0=st,bz0=ct
 // inward: across the body, square to the arm and to the way it swings
 let nx=(by0*uz-bz0*uy)*-d*-1,ny=(bz0*ux-bx0*uz)*-d*-1,nz=(bx0*uy-by0*ux)*-d*-1;const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(nx*-d<0){nx=-nx;ny=-ny;nz=-nz}
 const co=cos(om),so=sin(om),bx=bx0*co+nx*so,by=by0*co+ny*so,bz=bz0*co+nz*so,ce=cos(el),se=sin(el),I3=i*3
 c[s]=BASE[I3]+ux*M.l1+(ux*ce+bx*se)*M.l2;c[s+1]=BASE[I3+1]+uy*M.l1+(uy*ce+by*se)*M.l2;c[s+2]=BASE[I3+2]+uz*M.l1+(uz*ce+bz*se)*M.l2;c[s+3]=-bx;c[s+4]=-by;c[s+5]=-bz;c[s+12]=0;c[s+15]=1;c[s+16]=0}
// how often, how long on the ground, how far: the step always fits the speed
function gaitOf(o,v){const g=o.G9||(o.G9={}),k=g.k=clamp(o.gk.x,0,1),m=(a,b)=>mix(a,b,k);g.f=m(.62+.52*v,1.02+.162*v);g.s=m(.60,.275);g.D=v/g.f*g.s;g.zf=g.D*m(.47,.365);g.hy=m(-.012,-.040);g.bob=m(.013,.036);g.low=m(.055,.105);return g}
function runPose(o,dt,I,B,v0){const cls=CLASS[o.cls],fresh=o.tagF!=='move'||o.gv===undefined,v=o.gv=fresh?v0:near(o.gv,v0,v0>o.gv?20:40,dt),gk=o.gk||(o.gk=new Spr(20,1)),kt=ss((v0-1.6)/.9);if(fresh){gk.x=kt;gk.v=0}else gk.to(kt,dt)
 const G=o.gait(v),k=G.k,m=(a,b)=>mix(a,b,k)
 if(o.was==='stand'&&o.tag==='stand'){const a=o.foot[0].g.p[2],b=o.foot[1].g.p[2],p=clamp(G.s*(G.zf-max(a,b))/max(.05,G.D),0,G.s*.9);o.phase=(b>a?p:p+.5)%1} // the foot in front stays where it is and pushes off, the other one comes through
 // running straight on for a moment he goes into it: lower, longer, the arms further back
 const tv=fresh||o.yawP===undefined?0:wrap(o.yaw-o.yawP)/max(dt,.004);o.yawP=o.yaw;o.turnV=near(o.turnV||0,tv,12,dt);const straight=v0>3.6&&abs(o.turnV)<2.2;o.dashT=fresh||!straight?0:(o.dashT||0)+dt;const dash=o.dash=near(fresh?0:o.dash||0,o.dashT>.55?1:0,3.2,dt)
 o.phase=(o.phase+dt*G.f)%1;const p=o.phase,c=o.c,w=2*PI,h=(n,at)=>cos(w*n*(p-at)),amp=clamp(v/m(1.1,3.2),.25,1),low=h(2,G.low) // low: 1 when the body is lowest
 c.set(SC.sword)
 const side=h(1,m(.27,.12)),yaw=h(1,m(.0,.02)) // side: 1 over the right foot. yaw: 1 when the right foot reaches out
 c[oH]=-.007-m(.020,.014)*side*amp;c[oH+1]=G.hy-G.bob*low*amp-.014*dash;c[oH+2]=m(-.034,-.030)+m(0,.010)*h(2,.34)*amp
 const lean=m(.050,.175+.055*dash)*cls.lean
 c[oP]=lean+m(.010,.040)*low*amp;c[oP+1]=m(.105,.205)*yaw*amp;c[oP+2]=-m(.052,.082)*side*amp
 c[oS]=m(.010,.085+.025*dash)+m(.004,.020)*low*amp;c[oS+1]=-m(.095,.215)*h(1,m(.02,.035))*amp;c[oS+2]=m(.030,.060)*side*amp
 c[oC]=m(-.045,.060+.020*dash)-m(.004,.045)*h(2,G.low+.06)*amp;c[oC+1]=-m(.090,.225)*h(1,m(.03,.045))*amp;c[oC+2]=m(.034,.052)*side*amp
 // the head stays level and looks where he goes; it nods a little after the body
 c[oD]=-c[oP]-c[oS]-c[oC]+m(-.005,.055)+m(.010,.050)*h(2,G.low+.10)*amp;c[oD+1]=-(c[oP+1]+c[oS+1]+c[oC+1])*.92;c[oD+2]=-(c[oP+2]+c[oS+2]+c[oC+2])*.80
 const up=m(.004,.040)*h(2,G.low+.13)*amp;c[oU]=m(.0,.05)+up;c[oU+1]=m(.0,.05)+up
 // arms: the right one forward with the left foot, a little late
 for(const q of [0,1]){const a=(q?1:-1)*h(1,m(.045,.040)),f=max(0,a),b=max(0,-a);swing(c,q?oL:oR,q,m(.02+.42*a,-.10-.06*dash+(.80+.08*dash)*a)*mix(.6,1,amp),m(.21-.03*f+.03*b,.33-.10*f+.16*b+.05*dash),m(.42+.26*f-.06*b,1.66+.24*f-.22*b),m(.35,.42+.40*f-.10*b));c[(q?oL:oR)+13]=m(.36,.84);c[(q?oL:oR)+14]=m(.30,.74)}
 const blade=o.sword==='hand'||o.sheath>0;if(blade)o.homeward(c)
 torso(B,c);for(const [j,d,q] of [[CR,-1,0],[CL,1,1]]){const a=(q?1:-1)*h(1,m(.045,.040))*amp;B.turn(j,0,-d*m(.05,.17)*a,0)} // the shoulder goes with its arm
 o.breathe(dt,B,I.hp<.3);arm(B,c,AR,oR,blade);arm(B,c,AL,oL,0);o.curl[0]=clamp(c[oR+13],0,1);o.curl[1]=clamp(c[oR+14],0,1);o.curl[2]=c[oL+13];o.curl[3]=c[oL+14]
 for(const q of [0,1]){const f=o.foot[q],g=f.g;o.stepAt((p+(q?0:.5))%1,G,q,g,f)}}
// one foot through one cycle: 0 it lands, G.s it leaves the ground. p: 0..1. In the air: the heel is thrown up behind, the knee comes through high, the shin swings out and reaches back for the ground
const AIRW=[[0],[.28,.020,.090,.78],[.58,.040,.062,.20],[.83,.86,.050,-.22],[1]],AIRR=[[0],[.15,-.105,.205,1.52],[.37,.055,.375,1.66],[.56,.47,.330,1.16],[.715,.90,.218,.50],[.875,1.42,.112,.0],[1]]
function stepPath(p,G,q,g,f){const k=G.k,m=(a,b)=>mix(a,b,k),d=q?1:-1,x=d*m(.074,.052),yaw=d*m(.12,.06),strike=m(-.32,-.10),off=m(.78,.95),zb=G.zf-G.D,big=clamp(G.D/m(.55,.68),.35,1.12);let heel;g.w=1;g.flex=0;g.k[0]=d*m(.10,.05);g.k[1]=m(0,.05);g.k[2]=1
 if(p<G.s){const u=p/G.s,a=m(.16,.14),b=m(.52,.36);heel=u<a?strike*(1-ss(u/a)):u<b?0:off*Math.pow((u-b)/(1-b),1.35)*big;ankle(g.p,0,x,0,G.zf-G.D*u,yaw,heel);f.low=heel<-.03?.05:0}
 else{const u=f.u=(p-G.s)/(1-G.s),e=off*big;ankle(V,0,x,0,zb,yaw,e);ankle(V,3,x,0,G.zf,yaw,strike)
  const one=(tab,run)=>{const n=tab.length,K=tab.map((t,i)=>i===0?[0,V[2],V[1],e]:i===n-1?[1,V[5],V[4],strike]:run?[t[0],t[1]<=1?(t[1]<0?V[2]+t[1]*big:mix(V[2],V[5],t[1])):V[5]+(t[1]-1)*.24*big,ANK+t[2]*big,t[3]*big]:[t[0],t[1]>.5?G.zf*t[1]:V[2]+t[1]*big*(i===1?1:.6)+(i===2?(V[5]-V[2])*.36:0),ANK+t[2]*big,t[3]*big])
   let i=0;while(i<n-2&&K[i+1][0]<=u)i++;const A=K[i],Z=K[i+1],h=Z[0]-A[0],t=(u-A[0])/h,t2=t*t,t3=t2*t,out=[],sp=-G.D/G.s*(1-G.s) // the ends move with the ground
   for(let j=1;j<4;j++){const s=(Z[j]-A[j])/h,sl=(a,b,c)=>{const x=(b[j]-a[j])/(b[0]-a[0]),y=(c[j]-b[j])/(c[0]-b[0]);return j===1||x*y>0?(c[j]-a[j])/(c[0]-a[0]):0},ma=i>0?sl(K[i-1],A,Z):j===1?sp*.55:j===2?s*.7:s,mb=i<n-2?sl(A,Z,K[i+2]):j===1?sp*.85:j===2?-.25:0;out.push((2*t3-3*t2+1)*A[j]+(t3-2*t2+t)*h*ma+(-2*t3+3*t2)*Z[j]+(t3-t2)*h*mb)}return out}
  const R1=k>.002?one(AIRR,1):null,W1=k<.998?one(AIRW,0):null;g.p[0]=x;g.p[2]=R1&&W1?mix(W1[0],R1[0],k):(R1||W1)[0];g.p[1]=R1&&W1?mix(W1[1],R1[1],k):(R1||W1)[1];heel=R1&&W1?mix(W1[2],R1[2],k):(R1||W1)[2];f.low=.2}
 euler(T,52,heel,0,0);spin(T,56,0,1,0,yaw);mul(T,56,T,56,T,52);mul(g.q,0,T,56,BW,(q?FL:FR)*4);unit(g.q,0);toeOf(q,p<G.s?max(0,heel):max(0,heel)*.35*clamp(1-(f.u||0)*3,0,1),g)}
// ==== HOW HE STANDS ==== not one pose but several, changed every now and then; and once in a while he turns round to the one who is playing, for the lens is always behind him
const HIPL={L:[.176,.985,.050],Lp:[1,.02,-.45],La:[-.62,-.62,.10],Lb:[-.5,.35,-.55],Lw:[.85],Lc:[.45,.3]},HIPR={R:[-.176,.985,.050],Rp:[-1,.02,-.45],Ra:[.62,-.62,.10],Rb:[.5,.35,-.55],Rw:[.85],Rc:[.45,.3]}
const EASY={R:[-.236,.892,.028],Rp:[-.50,0,-1],L:[.236,.892,.034],Lp:[.50,0,-1]},WIDE={fR:[-.130,0,-.052,-.34,0],fL:[.126,0,.052,.24,0],kR:[-.24,0,1],kL:[.16,0,1]}
const STANCES={sword:[
 // at ease, arms a little away from the body, chest open
 {w:2.4,p:{...STAND.sword,...EASY,...WIDE,hip:[-.007,-.016,-.040],pel:[.055,-.06,0],ch:[-.065,.05,0],hd:[-.030,.02,0]}},
 // a hand on the hip
 {w:1.7,p:{...STAND.sword,...EASY,...WIDE,...HIPL,hip:[-.020,-.018,-.040],pel:[.055,.09,-.035],sp:[.020,-.03,.020],ch:[-.070,-.10,.030],hd:[-.025,.06,-.02],sh:[0,.05]}},
 {w:1.1,p:{...STAND.sword,...EASY,...WIDE,...HIPR,hip:[.006,-.018,-.040],pel:[.055,-.16,.035],sp:[.020,.05,-.020],ch:[-.070,.12,-.030],hd:[-.025,-.03,.02],sh:[.05,0]}},
 // the left hand holds the strap across his chest, thumb under it
 {w:1.5,p:{...STAND.sword,...EASY,...WIDE,L:[.030,1.165,.172],Lp:[1,-.65,.05],La:[-.80,.35,.05],Lb:[0,0,-1],Lw:[1],Lc:[.75,.6],Ls:[1,0],hip:[-.012,-.016,-.040],pel:[.055,-.03,-.015],ch:[-.055,.02,.015],hd:[-.030,.03,-.01]}}]}
for(const k in STANCES)for(const s of STANCES[k])s.v=pose(s.p)
// which of them, and how far the change from one to the next has gone. out: the channels he stands with
function stance(o,dt,calm,out){const L=STANCES[o.cls];if(!L){out.set(SC[o.cls]);return}
 if(o.stI===undefined){o.stI=0;o.stT=1;o.stAt=rnd(7,12);o.stA=F(CN);o.stB=F(CN);o.stA.set(L[0].v);o.stB.set(L[0].v)}
 if(o.stT<1){o.stT=min(1,o.stT+dt/.75)}else if(calm){o.stAt-=dt;if(o.stAt<0){o.stAt=rnd(8,16);let q=0;const w=L.map((s,i)=>i===o.stI?0:s.w);let r=random()*w.reduce((a,b)=>a+b,0);while((r-=w[q])>0&&q<L.length-1)q++;o.stA.set(o.stB);o.stB.set(L[q].v);o.stI=q;o.stT=0}}
 blend(out,o.stA,o.stB,ss(o.stT))}
// ---- turning to the player: round he goes in small steps, a look, a gesture, and back again
const near2=(t,a,b)=>ss((t-a)/(b-a))
IDLE.meetHip={face:'smile',meet:1,keys:[{t:0},{t:.95,...HIPL,ch:[-.05,-.06,.02],hd:[0,0,0]},{t:1.55,h:1,...HIPL,hip:[-.020,-.022,-.040],pel:[.055,.08,-.035],sp:[.02,-.03,.02],ch:[-.075,-.08,.030],hd:[-.045,.03,-.07],f:'smile'},{t:2.05,...HIPL,hip:[-.020,-.026,-.040],pel:[.055,.08,-.035],sp:[.02,-.03,.02],ch:[-.055,-.08,.030],hd:[.085,.02,-.05],f:'happy'},{t:2.40,...HIPL,hip:[-.020,-.022,-.040],pel:[.055,.08,-.035],sp:[.02,-.03,.02],ch:[-.075,-.08,.030],hd:[-.050,.02,-.07],f:'happy'},{t:4.3,h:1,...HIPL,hip:[-.020,-.022,-.040],pel:[.055,.08,-.035],sp:[.02,-.03,.02],ch:[-.070,-.06,.030],hd:[-.030,.05,-.06],f:'proud'},{t:5.0}]}
const HEY=(o={})=>({R:[-.262,1.520,.150],Rp:[-.75,-1,-.10],Ra:[.10,.97,.18],Rb:[.25,-.10,.95],Rw:[1],Rc:[.05,-.05],Rs:[1,0],...o})
IDLE.meetHey={face:'happy',meet:1,keys:[{t:0},{t:.85,R:[-.290,1.150,.170],Rp:[-1,-.4,-.4],Rc:[.2,.1],ch:[-.03,.05,0]},{t:1.20,h:1,...HEY(),...HIPL,ch:[-.07,.08,-.03],hd:[-.03,-.02,.06],sh:[.08,0],f:'happy'},{t:1.42,...HEY({R:[-.222,1.505,.160],Ra:[.46,.88,.12]}),...HIPL,ch:[-.07,.06,-.03],hd:[-.02,-.02,.07],sh:[.08,0],f:'happy'},{t:1.64,...HEY({R:[-.300,1.515,.140],Ra:[-.22,.96,.14]}),...HIPL,ch:[-.07,.08,-.03],hd:[-.02,-.02,.05],sh:[.08,0],f:'happy'},{t:1.88,h:1,...HEY({R:[-.240,1.512,.155],Ra:[.24,.95,.14]}),...HIPL,ch:[-.07,.07,-.03],hd:[-.03,-.02,.06],sh:[.08,0],f:'laugh'},{t:2.6,...HIPR,ch:[-.06,.08,-.02],hd:[-.02,0,.03],f:'smile'},{t:4.2,h:1,...HIPR,ch:[-.07,.10,-.03],hd:[-.03,-.04,.05],f:'smile'},{t:4.9}]}
IDLE.meetFold={face:'proud',meet:1,keys:[{t:0},{t:1.15,h:1,...FOLD,ch:[-.07,0,0],hd:[-.02,0,0]},{t:2.0,...FOLD,hip:[-.018,-.020,-.040],pel:[.05,.04,-.03],ch:[-.075,-.03,.025],hd:[-.05,.03,-.08],f:'cool'},{t:4.4,h:1,...FOLD,hip:[-.018,-.020,-.040],pel:[.05,.04,-.03],ch:[-.070,-.03,.025],hd:[-.03,.02,-.06],f:'smile'},{t:5.1}]}
IDLE.meetHair={face:'shy',meet:1,keys:[{t:0},{t:.80,...ROUND,hd:[.02,.02,0]},{t:1.15,...RUB,...HIPL,hd:[.07,.06,.05],f:'laugh'},{t:1.45,...RUB,R:[-.150,1.585,-.110],...HIPL,hd:[.09,.05,.07],f:'laugh'},{t:1.75,...RUB,...HIPL,hd:[.06,.06,.05],f:'happy'},{t:2.05,...RUB,R:[-.150,1.585,-.110],...HIPL,hd:[.08,.05,.07],f:'happy'},{t:2.9,h:1,...RUB,...HIPL,hd:[.03,.04,.04],f:'smile'},{t:3.25,...ROUND,...HIPL,hd:[.02,.02,.02]},{t:3.8,...HIPL,hd:[-.03,.03,0]},{t:4.5}]}
const MEETS=['meetHip','meetHey','meetFold','meetHair']
// where he has to turn to: three quarters to the lens, so that face and shoulder are both seen
function meetTurn(o,I){const a=wrap(atan2(I.eye.x-I.x,I.eye.z-I.z)-o.yaw);let s=(a>0?-1:1)*.30;const to=a+s;return abs(to)<.35?0:to}
// how far round he is at this moment
const meetYaw=(g,t,to)=>{const T1=.30+.24*abs(to);return to*(near2(t,.05,.05+T1)-near2(t,g.end-T1*.95,g.end-.02))}
// ==== CLIPS ==== walking, running, falling, and the unrest of a standing man
const CLIP={};for(const k in D.clips){const c=D.clips[k],raw=Uint8Array.from(atob(c.q),x=>x.charCodeAt(0));CLIP[k]={n:c.n,fps:c.fps,j:c.j||21,q:new Int16Array(raw.buffer),h:new Int16Array(Uint8Array.from(atob(c.h||''),x=>x.charCodeAt(0)).buffer),s:c.s,hy:c.hy,loop:c.loop}}
function sample(k,u,L,hip){const c=CLIP[k],n=c.n,f=c.loop?(((u%1)+1)%1)*n:clamp(u,0,1)*(n-1),a=min(n-1,floor(f)),b=c.loop?(a+1)%n:min(n-1,a+1),t=f-a,J=c.j*4;for(let i=0;i<J;i+=4){for(let m=0;m<4;m++){T[m]=c.q[a*J+i+m]/32767;T[4+m]=c.q[b*J+i+m]/32767}slerp(L,i,T,0,T,4,t)}if(hip)for(let m=0;m<3;m++)hip[m]=mix(c.h[a*3+m],c.h[b*3+m],t)/10000}
const SHOE=[[0,-.045,-.060],[0,.060,-.060],[0,-.045,.020],[0,.060,.020],[1,-.030,.010],[1,.100,.010],[1,-.025,.080],[1,.095,.080],[1,.005,.130],[1,.068,.130]],PQ=F(4),PV=F(3)
// ==== KEYS -> CHANNELS ==== smooth through the keys, still where a key says h
for(const t of [EMOTE,IDLE])for(const k in t){const e=t[k];e.id=k;if(e.keys)compile(e)}compile(SHEATHE)
function compile(e){e.v=e.keys.map(k=>{const m=new Uint8Array(CN);for(const n in k)if(CH[n]){const [s,l]=CH[n];for(let i=0;i<l;i++)m[s+i]=1}return {t:k.t,h:k.h,f:k.f,e:k.e,sw:k.sw,v:pose(k),m}});e.end=e.end||e.dur||e.v[e.v.length-1].t}
const kv=(k,i,base)=>k.m[i]?k.v[i]:base[i]
function keyed(e,t,base,out){const K=e.v,n=K.length;let i=0;while(i<n-2&&K[i+1].t<=t)i++;const a=K[i],b=K[i+1],p=K[max(0,i-1)],q=K[min(n-1,i+2)],w=b.t-a.t,u=clamp((t-a.t)/w,0,1),u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=-2*u3+3*u2,d0=(u3-2*u2+u)*w,d1=(u3-u2)*w,ra=i>0&&!a.h,rb=i+2<n&&!b.h
 for(let j=0;j<CN;j++){const x=kv(a,j,base),y=kv(b,j,base);let m0=0,m1=0;if(ra){const z=kv(p,j,base);if((x-z)*(y-x)>0)m0=(y-z)/(b.t-p.t)}if(rb){const z=kv(q,j,base);if((y-x)*(z-y)>0)m1=(z-x)/(q.t-a.t)}out[j]=h0*x+h1*y+d0*m0+d1*m1}
 for(const o of [oR,oL])hands(kvs(a,o+12,base),kvs(b,o+12,base),j=>kv(a,j,base),j=>kv(b,j,base),out,o)
 // a foot that changes its place is lifted, first the right one, then the left one
 for(const q of [0,1]){const f=oF[q],A=n=>kv(a,f+n,base),Z=n=>kv(b,f+n,base);if((A(5)<.99)!==(Z(5)<.99)){const up=A(5)>.99,v=up?u:1-u;out[f+5]=1-ss(clamp((v-.05)/.45,0,1));out[f+1]+=.035*sin(PI*u);continue}if(A(5)<.99||A(1)>.02||Z(1)>.02)continue;const d=hypot(Z(0)-A(0),Z(2)-A(2))+abs(Z(3)-A(3))*.10;if(d<.012){if(d<.004){out[f]=A(0)+(Z(0)-A(0))*ss(u);out[f+2]=A(2)+(Z(2)-A(2))*ss(u)}continue}const v=clamp(q?(u-.42)/.58:u/.58,0,1),k=ss(v);out[f]=mix(A(0),Z(0),k);out[f+2]=mix(A(2),Z(2),k);out[f+3]=mix(A(3),Z(3),k);out[f+1]=clamp(.018+d*.30,.02,.075)*sin(PI*v)}
 return i}
const kvs=(k,i,base)=>k.m[i]?k.v[i]:base[i]
// when only one side of a change says how the hand is held, that hold stays and only its strength changes: the wrist does not wander
function hands(wa,wb,A,Z,out,o){if(wa<.02&&wb>=.02)for(let n=6;n<12;n++)out[o+n]=Z(o+n);else if(wb<.02&&wa>=.02)for(let n=6;n<12;n++)out[o+n]=A(o+n)}
const blend=(o,a,b,k)=>{const L=[a[oR+12],b[oR+12],a[oL+12],b[oL+12]];for(let i=0;i<CN;i++)BL[i]=a[i]+(b[i]-a[i])*k;hands(L[0],L[1],j=>a[j],j=>b[j],BL,oR);hands(L[2],L[3],j=>a[j],j=>b[j],BL,oL);o.set(BL)},BL=F(CN)
const SC={};for(const k in STAND)SC[k]=pose(STAND[k]);const GC=pose(GUARD),TC=pose(TIRED)
const RUNARM={R:[-.300,.955,-.135],Rp:[-1,.1,-.5],Ra:[-.30,.16,-.94],Rb:[-.35,-1,0],Rw:[1],Rc:[1,1],Rs:[.55,0]},RC=pose(RUNARM)
// straight between the marks, soft at both ends of each stretch
const line9=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*ss((t-a[0])/(b[0]-a[0]))}return K[K.length-1][1]}
// a value that follows a wish like a weight on a spring
class Spr{constructor(w,z=1){this.w=w;this.z=z;this.x=0;this.v=0}to(t,dt){const n=max(1,Math.ceil(dt*70)),h=dt/n;for(let i=0;i<n;i++){this.v+=(this.w*this.w*(t-this.x)-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}}
// ==== JUMPING, LANDING, BRAKING ==== drawn as keys over the flight (0 he leaves the ground, 1 he is back on it) so that every jump has a push, a shape in the air and a landing
const LEAPS={
 // from standing: straight up, one knee drawn high, the arms thrown up and floating down
 hop:{keys:[{t:0,hip:[-.007,-.030,-.030],pel:[.12,.05,0],sp:[.04,-.04,0],ch:[.02,-.06,0],hd:[-.12,.04,0],sh:[.05,.05],R:[-.300,1.060,-.060],Rp:[-.8,-.2,-1],Rc:[.6,.5],Rs:[1,0],L:[.300,1.090,.060],Lp:[.8,-.2,-1],Lc:[.6,.5],Ls:[1,0],fR:[-.100,.020,-.060,-.16,.90],fL:[.095,.010,.000,.10,.70],kR:[-.12,.1,1],kL:[.12,.1,1]},
  {t:.24,hip:[-.007,.030,.010],pel:[.06,.10,.04],sp:[-.03,-.08,0],ch:[-.13,-.12,-.03],hd:[-.06,.08,0],sh:[.14,.14],R:[-.360,1.360,.090],Rp:[-.8,-.8,-.5],Rc:[.35,.3],Rs:[1,0],L:[.330,1.470,.120],Lp:[.8,-.9,-.3],Lc:[.35,.3],Ls:[1,0],fR:[-.090,.340,.140,-.10,.42],fL:[.090,.070,-.300,.08,1.20],kR:[-.12,.3,1],kL:[.10,0,1]},
  {t:.58,hip:[-.007,.020,.000],pel:[.08,.06,.03],sp:[-.01,-.05,0],ch:[-.09,-.08,-.02],hd:[.03,.05,0],sh:[.11,.11],R:[-.390,1.270,.040],Rp:[-.8,-.6,-.7],Rc:[.25,.2],Rs:[1,0],L:[.380,1.330,.070],Lp:[.8,-.7,-.6],Lc:[.25,.2],Ls:[1,0],fR:[-.095,.265,.130,-.12,.30],fL:[.095,.160,-.270,.10,1.05],kR:[-.14,.2,1],kL:[.12,0,1]},
  {t:1,hip:[-.007,.000,-.025],pel:[.07,.02,0],sp:[.02,-.01,0],ch:[-.02,-.02,0],hd:[.05,0,0],sh:[.06,.06],R:[-.350,1.120,.030],Rp:[-.8,-.2,-1],Rc:[.4,.3],Rs:[1,0],L:[.350,1.150,.060],Lp:[.8,-.2,-1],Lc:[.4,.3],Ls:[1,0],fR:[-.105,.035,.070,-.16,.20],fL:[.105,.010,-.050,.14,.30],kR:[-.14,0,1],kL:[.14,0,1]}]},
 // out of a run: a long leap, front knee high, the other leg stretched out behind, the arms opposite
 leap:{keys:[{t:0,hip:[-.007,.000,-.020],pel:[.18,-.10,0],sp:[.06,.10,0],ch:[.02,.14,0],hd:[-.18,-.10,0],sh:[.06,.06],R:[-.120,1.300,.250],Rp:[-.8,-.8,-.3],Rc:[.8,.7],Rs:[1,0],L:[.330,1.030,-.150],Lp:[.6,.1,-1],Lc:[.8,.7],Ls:[1,0],fR:[-.070,.020,-.330,-.06,1.00],fL:[.070,.300,.230,.05,.30],kR:[-.06,0,1],kL:[.08,.3,1]},
  {t:.32,hip:[-.007,.040,.000],pel:[.17,-.14,0],sp:[.02,.14,0],ch:[-.09,.18,0],hd:[-.02,-.16,0],sh:[.12,.12],R:[-.250,1.420,.270],Rp:[-.9,-.8,-.2],Rc:[.45,.4],Rs:[1,0],L:[.430,1.210,-.100],Lp:[.4,-.3,-1],Lc:[.45,.4],Ls:[1,0],fR:[-.070,.300,-.545,-.06,1.35],fL:[.070,.345,.330,.05,.05],kR:[-.06,-.1,1],kL:[.08,.3,1]},
  {t:.66,hip:[-.007,.020,-.010],pel:[.17,-.10,0],sp:[.03,.10,0],ch:[-.05,.12,0],hd:[-.02,-.12,0],sh:[.10,.10],R:[-.310,1.330,.200],Rp:[-.9,-.6,-.5],Rc:[.35,.3],Rs:[1,0],L:[.410,1.260,-.020],Lp:[.5,-.4,-.9],Lc:[.35,.3],Ls:[1,0],fR:[-.070,.330,-.420,-.06,1.25],fL:[.070,.180,.350,.05,-.10],kR:[-.06,.0,1],kL:[.08,.2,1]},
  {t:1,hip:[-.007,-.020,-.030],pel:[.15,.04,0],sp:[.05,-.03,0],ch:[.00,-.05,0],hd:[-.08,.04,0],sh:[.06,.06],R:[-.300,1.120,.060],Rp:[-.8,-.2,-1],Rc:[.6,.5],Rs:[1,0],L:[.250,1.180,.170],Lp:[.8,-.5,-.6],Lc:[.6,.5],Ls:[1,0],fR:[-.065,.240,-.120,-.06,.90],fL:[.070,.010,.230,.05,-.12],kR:[-.06,.1,1],kL:[.08,.1,1]}]},
 // out of a run: over he goes, knees at the chest, and opens to land
 flip:{turn:1,keys:[{t:0,hip:[-.007,.000,-.020],pel:[.20,0,0],sp:[.08,0,0],ch:[.04,0,0],hd:[-.14,0,0],sh:[.10,.10],R:[-.250,1.430,.180],Rp:[-.9,-.8,-.2],Rc:[.7,.6],Rs:[1,0],L:[.250,1.450,.180],Lp:[.9,-.8,-.2],Lc:[.7,.6],Ls:[1,0],fR:[-.080,.020,-.240,-.08,1.00],fL:[.080,.260,.080,.06,.50],kR:[-.08,0,1],kL:[.08,.2,1]},
  {t:.30,hip:[-.007,.030,-.030],pel:[.10,0,0],sp:[.34,0,0],ch:[.34,0,0],hd:[.34,0,0],sh:[.03,.03],R:[-.150,.930,.300],Rp:[-1,-.1,-.4],Rc:[.8,.7],L:[.150,.930,.300],Lp:[1,-.1,-.4],Lc:[.8,.7],fR:[-.085,.470,.190,-.08,.55],fL:[.085,.480,.200,.08,.55],kR:[-.16,.8,1],kL:[.16,.8,1]},
  {t:.62,hip:[-.007,.030,-.030],pel:[.10,0,0],sp:[.32,0,0],ch:[.32,0,0],hd:[.26,0,0],sh:[.03,.03],R:[-.160,.930,.290],Rp:[-1,-.1,-.4],Rc:[.8,.7],L:[.160,.930,.290],Lp:[1,-.1,-.4],Lc:[.8,.7],fR:[-.085,.450,.180,-.08,.50],fL:[.085,.460,.190,.08,.50],kR:[-.16,.8,1],kL:[.16,.8,1]},
  {t:.86,hip:[-.007,.000,-.030],pel:[.08,0,0],sp:[.06,0,0],ch:[-.02,0,0],hd:[-.04,0,0],sh:[.10,.10],R:[-.390,1.220,.050],Rp:[-.8,-.5,-.8],Rc:[.35,.3],Rs:[1,0],L:[.390,1.220,.050],Lp:[.8,-.5,-.8],Lc:[.35,.3],Ls:[1,0],fR:[-.090,.150,.080,-.10,.25],fL:[.090,.110,-.020,.10,.35],kR:[-.12,.1,1],kL:[.12,.1,1]},
  {t:1,hip:[-.007,-.030,-.030],pel:[.14,0,0],sp:[.06,0,0],ch:[.00,0,0],hd:[-.08,0,0],sh:[.08,.08],R:[-.390,1.130,.030],Rp:[-.8,-.3,-1],Rc:[.35,.3],Rs:[1,0],L:[.390,1.130,.030],Lp:[.8,-.3,-1],Lc:[.35,.3],Ls:[1,0],fR:[-.100,.010,.080,-.14,.05],fL:[.100,.010,-.040,.14,.15],kR:[-.14,0,1],kL:[.14,0,1]}]}}
// a dash: off the toes of one foot, the whole body laid into the wind with the arms swept back like wings, low over the grass, and a heel reaches out to catch him. blade: the same with the sword trailing behind the hip
{const mid=(p,q,w)=>Object.fromEntries(Object.keys(p).map(k=>[k,p[k].map((v,i)=>v+((q[k][i]||0)-v)*w)])),LEG={
 a:{fR:[-.090,.045,-.400,-.08,1.10],fL:[.075,.190,.200,.05,.22],kR:[-.10,0,1],kL:[.12,.3,1]},
 b:{fR:[-.085,.190,-.780,-.05,1.50],fL:[.080,.110,.290,.04,.12],kR:[-.08,-.2,1],kL:[.14,.3,1]},
 c:{fR:[-.085,.215,-.740,-.05,1.46],fL:[.085,.075,.350,.04,-.06],kR:[-.08,-.2,1],kL:[.14,.3,1]},
 d:{fR:[-.095,.080,-.360,-.10,.95],fL:[.100,.012,.330,.08,-.22],kR:[-.12,0,1],kL:[.14,.1,1]}}
const BODY={
 a:{hip:[-.007,-.140,.030],pel:[.30,-.10,0],sp:[.14,.08,0],ch:[.10,.10,0],hd:[-.38,-.06,0],sh:[.04,.04]},
 b:{hip:[-.007,-.275,.085],pel:[.66,-.16,0],sp:[.19,.07,0],ch:[.08,.11,0],hd:[-.70,.00,0],sh:[.07,.07]},
 c:{hip:[-.007,-.285,.060],pel:[.61,-.10,0],sp:[.18,.05,0],ch:[.07,.07,0],hd:[-.65,.00,0],sh:[.07,.07]},
 d:{hip:[-.007,-.170,-.030],pel:[.20,.02,0],sp:[.09,.00,0],ch:[.04,.00,0],hd:[-.22,.00,0],sh:[.06,.06]}}
const WING={
 a:{R:[-.340,.940,-.160],Rp:[-.7,.1,-1],Rc:[.55,.45],Rs:[1,0],L:[.350,.960,-.140],Lp:[.7,.1,-1],Lc:[.55,.45],Ls:[1,0]},
 b:{R:[-.400,.900,-.400],Rp:[-.55,.35,-1],Rc:[.18,.12],Rs:[1,0],L:[.420,.920,-.370],Lp:[.55,.35,-1],Lc:[.18,.12],Ls:[1,0]},
 c:{R:[-.415,.900,-.385],Rp:[-.55,.3,-1],Rc:[.18,.12],Rs:[1,0],L:[.435,.920,-.355],Lp:[.55,.3,-1],Lc:[.18,.12],Ls:[1,0]},
 d:{R:[-.390,.980,-.090],Rp:[-.8,.0,-1],Rc:[.35,.3],Rs:[1,0],L:[.390,1.000,-.060],Lp:[.8,.0,-1],Lc:[.35,.3],Ls:[1,0]}}
LEG.g=mid(LEG.b,LEG.c,.5);BODY.g=mid(BODY.b,BODY.c,.5);LEG.f=mid(LEG.c,LEG.d,.62);BODY.f=mid(BODY.c,BODY.d,.62)
// the sword goes round on his right side, never past his legs, low, its point behind him
const TAIL={
 a:{R:[-.420,.960,.060],Rp:[-.7,.0,-1],Ra:[-.72,.06,.70],Rb:[-.05,-1,0],Rw:[1],Rc:[1,1],L:[.360,.980,.020],Lp:[.8,-.1,-.8],Lc:[.55,.45]},
 b:{R:[-.490,.900,-.040],Rp:[-.6,.1,-1],Ra:[-1,.10,-.10],Rb:[-.05,-1,0],Rw:[1],Rc:[1,1],L:[.390,.950,-.190],Lp:[.6,.2,-1],Lc:[.40,.3]},
 g:{R:[-.470,.850,-.180],Rp:[-.6,.35,-1],Ra:[-.52,-.20,-.83],Rb:[-.15,-1,0],Rw:[1],Rc:[1,1],L:[.420,.940,-.330],Lp:[.55,.35,-1],Lc:[.25,.2]},
 c:{R:[-.460,.840,-.190],Rp:[-.6,.35,-1],Ra:[-.30,-.30,-.91],Rb:[-.15,-1,0],Rw:[1],Rc:[1,1],L:[.430,.940,-.310],Lp:[.55,.3,-1],Lc:[.25,.2]},
 f:{R:[-.470,.870,-.090],Rp:[-.6,.1,-1],Ra:[-.82,-.02,-.56],Rb:[-.05,-1,0],Rw:[1],Rc:[1,1],L:[.410,.980,-.120],Lp:[.7,.0,-1],Lc:[.40,.3]},
 d:{R:[-.420,.920,.040],Rp:[-.7,.0,-1],Ra:[-.90,.02,.42],Rb:[-.05,-1,0],Rw:[1],Rc:[1,1],L:[.350,1.020,.060],Lp:[.8,-.2,-.8],Lc:[.50,.4]}}
const keys=H=>[['a',0],['b',.26],['g',.48],['c',.70],['f',.88],['d',1]].filter(([k])=>H[k]).map(([k,t])=>({t,...BODY[k],...LEG[k],...H[k]}))
LEAPS.dart={keys:keys(WING)};LEAPS.blade={keys:keys(TAIL)}}
for(const k in LEAPS){const e=LEAPS[k];e.id=k;compile(e)}
// what he does with the first half second on the ground: he sinks, the arms swing on, and up he comes. s: how hard
const LANDED=pose({hip:[0,-.085,-.020],pel:[.20,0,0],sp:[.10,0,0],ch:[.05,0,0],hd:[-.20,0,0],sh:[.05,.05]}),BRAKED=pose({hip:[0,-.075,-.055],pel:[-.13,0,0],sp:[-.05,0,0],ch:[.06,0,0],hd:[.09,0,0],sh:[.05,.05]})
const LANDR=[-.360,1.010,.020],BRAKER=[-.335,1.030,.120]
function settle(o,c,dt){ // over the pose of standing
 const L=o.landing;if(L){L.t+=dt;const u=L.t/L.dur;if(u>=1)o.landing=null;else{const k=L.s*ss(min(1,L.t/.055))*(1-ss((u-.16)/.84)),P=L.kind?BRAKED:LANDED,A=L.kind?BRAKER:LANDR,ka=k*.85*(1-ss((u-.05)/.75));for(let i=0;i<17;i++)c[i]+=P[i]*k
  if(!o.gest&&!o.emote){if(c[oR+12]<.02&&o.sword!=='hand'&&!o.sheath){for(let n=0;n<3;n++)c[oR+n]=mix(c[oR+n],A[n],ka)}if(c[oL+12]<.02){c[oL]=mix(c[oL],-A[0]*.98,ka);c[oL+1]=mix(c[oL+1],A[1]+.02,ka);c[oL+2]=mix(c[oL+2],A[2]+.04*(L.kind?1:0),ka)}}}}}
// the shape in the air. T: how long this jump will last, from the speed upwards and the pull of the ground
function leapPose(o,dt,I,c){if(I.dart>=0){ // the dash: its time comes from outside; with free hands he pushes off with the foot that is on the ground
  if(!o.airOn){o.airOn=true;o.leapSide=o.sword==='back'&&!o.sheath&&o.tagF==='move'&&o.phase>=.5?1:0;o.leap=o.sword==='hand'&&!o.sheath?LEAPS.blade:LEAPS.dart}
  o.base.set(SC[o.cls]);keyed(o.leap,I.dart,o.base,c);if(o.leapSide)mirror(c);o.flip=0;return}
 if(o.airT===undefined||o.first||o.was!=='air'&&o.tag!=='air'&&!o.airOn){o.airOn=true;o.airT=0;const run=o.gv!==undefined&&o.tagF==='move'&&o.gv>3;o.leapN=(o.leapN||0)+1;o.leap=LEAPS[o.sword==='hand'||o.sheath||o.draw?(run?'leap':'hop'):run?(o.leapN%2?'leap':'flip'):'hop']
  // the leg that is on the ground pushes off, the other knee goes up
  o.leapSide=run&&o.leap.id==='leap'?((o.phase<.5)?0:1):0;o.airLong=clamp(2*max(1,I.vy||3)/13.2,.30,1.2)}
 o.airT+=dt;const u=clamp(o.airT/o.airLong,0,1);o.base.set(SC[o.cls]);keyed(o.leap,u,o.base,c);if(o.leapSide)mirror(c)
 o.flip=o.leap.turn?2*PI*ss(clamp((u-.10)/.74,0,1)):0}
// the same pose with left and right changed
const MF=F(CN);function mirror(c){MF.set(c);c[oH]=-.014-MF[oH];c[oP+1]=-MF[oP+1];c[oP+2]=-MF[oP+2];c[oS+1]=-MF[oS+1];c[oS+2]=-MF[oS+2];c[oC+1]=-MF[oC+1];c[oC+2]=-MF[oC+2];c[oD+1]=-MF[oD+1];c[oD+2]=-MF[oD+2];c[oU]=MF[oU+1];c[oU+1]=MF[oU]
 for(let n=0;n<17;n++){c[oR+n]=MF[oL+n];c[oL+n]=MF[oR+n]}for(const s of [oR,oL])for(const n of [0,3,6,9])c[s+n]=-c[s+n]
 for(let n=0;n<7;n++){c[oF[0]+n]=MF[oF[1]+n];c[oF[1]+n]=MF[oF[0]+n]}for(let n=0;n<3;n++){c[oK[0]+n]=MF[oK[1]+n];c[oK[1]+n]=MF[oK[0]+n]}for(const q of [0,1]){c[oF[q]]=-c[oF[q]];c[oF[q]+3]=-c[oF[q]+3];c[oK[q]]=-c[oK[q]]}}
// head over heels: the whole body about a point a hand above the hips
function somersault(B,a){const X=B.X,px=X[0],py=X[1]+.10,pz=X[2]+.02;spin(T,0,1,0,0,a);mul(T,4,T,0,B.L,0);for(let k=0;k<4;k++)B.L[k]=T[4+k];rot(V,0,T,0,B.hip[0]-px,B.hip[1]-py,B.hip[2]-pz);B.hip[0]=px+V[0];B.hip[1]=py+V[1];B.hip[2]=pz+V[2];B.fk(0)}
const HY=BASE[1],LEAN=.36
let serial=0
// ==== beaten: a jolt, the knees give way, down on his back ====
const SPREAD={hip:[-.007,-.770,-.300],pel:[-1.47,0,0],sp:[.02,0,0],ch:[.04,0,0],hd:[.10,.34,0],R:[-.430,.045,-.760],Rp:[-.4,.2,.8],Ra:[-.85,-.05,-.40],Rb:[0,1,0],Rw:[.8],L:[.400,.045,-.560],Lp:[.4,.2,.8],La:[.80,-.05,.25],Lb:[0,1,0],Lw:[.8],fR:[-.165,.080,.420,0,0,0,.35],fL:[.150,0,.190,.25,0],kR:[-.4,1,.1],kL:[.45,1,.3]}
// ==== BEATEN, ON HIS FEET AGAIN, STRUCK, GLAD ====
// thrown off his feet: the blow snaps him back, the legs fly up, he comes down on his shoulders and lies still
const FALL={drop:.24,thud:.45,keys:[{t:0},
 {t:.09,hip:[-.007,-.030,-.070],pel:[-.20,.16,0],sp:[-.16,.10,0],ch:[-.22,.10,0],hd:[.26,.04,.06],R:[-.350,1.210,.240],Rp:[-.8,-.3,-.6],L:[.360,1.250,.220],Lp:[.8,-.3,-.6],fR:[-.125,.015,.020,-.24,-.18],fL:[.125,0,.050,.22,-.08]},
 {t:.25,hip:[-.007,-.090,-.210],pel:[-.86,.06,0],sp:[.06,.02,0],ch:[.04,0,0],hd:[.40,0,0],R:[-.390,1.060,.130],Rp:[-.8,-.3,-.6],L:[.410,1.080,.110],Lp:[.8,-.3,-.6],fR:[-.130,.420,.360,-.10,0,0,.30],fL:[.130,.330,.430,.10,0,0,.30],kR:[-.3,.9,.5],kL:[.3,.9,.5]},
 {t:.45,hip:[-.007,-.745,-.300],pel:[-1.62,0,0],sp:[.05,0,0],ch:[.08,0,0],hd:[.34,.05,0],R:[-.430,.110,-.650],Rp:[-.4,.4,.8],L:[.430,.110,-.570],Lp:[.4,.4,.8],fR:[-.160,.600,.180,-.05,0,0,.30],fL:[.150,.500,.270,.10,0,0,.30],kR:[-.3,.7,.5],kL:[.3,.7,.5]},
 {t:.60,hip:[-.007,-.700,-.300],pel:[-1.40,.03,.03],sp:[.03,0,0],ch:[.02,0,0],hd:[.02,.10,0],R:[-.440,.150,-.700],Rp:[-.4,.4,.8],L:[.430,.130,-.580],Lp:[.4,.4,.8],fR:[-.165,.300,.370,-.02,0,0,.30],fL:[.155,.220,.330,.16,0,0,.25],kR:[-.4,.9,.3],kL:[.4,.9,.3]},
 {t:.80,...SPREAD,hip:[-.007,-.776,-.300],pel:[-1.49,0,0],hd:[.02,.16,0]},{t:.95,...SPREAD,hip:[-.007,-.758,-.300],pel:[-1.44,0,0],hd:[.14,.28,0]},{t:1.20,h:1,...SPREAD}]};compile(FALL)
// up again in one spring: knees to the chest, both legs kick out, and he stands
EMOTE.getup={th:'ลุกขึ้น',face:'effort',dur:1.06,end:1.06,keys:[{t:0,...SPREAD,f:'effort'},
 {t:.24,hip:[-.007,-.690,-.330],pel:[-2.10,0,0],sp:[.28,0,0],ch:[.28,0,0],hd:[.46,0,0],R:[-.230,.120,-.690],Rp:[-.8,.7,-.2],L:[.230,.120,-.680],Lp:[.8,.7,-.2],fR:[-.105,.780,-.280,0,0,0,.30],fL:[.105,.800,-.250,0,0,0,.30],kR:[-.2,.5,-1],kL:[.2,.5,-1],f:'effort'},
 {t:.43,hip:[-.007,-.390,-.080],pel:[-.96,0,0],sp:[-.10,0,0],ch:[-.14,0,0],hd:[.12,0,0],R:[-.350,.520,-.420],Rp:[-.6,.3,-.9],L:[.350,.520,-.420],Lp:[.6,.3,-.9],fR:[-.125,.360,.400,-.05,-.20,.4,.10],fL:[.125,.330,.420,.05,-.20,.4,.10],kR:[-.2,1,.3],kL:[.2,1,.3],f:'effort'},
 {t:.57,hip:[-.007,-.400,-.080],pel:[.30,0,0],sp:[.12,0,0],ch:[.08,0,0],hd:[-.30,0,0],R:[-.330,.760,.330],Rp:[-.8,-.1,-.7],L:[.330,.780,.330],Lp:[.8,-.1,-.7],fR:[-.150,.012,.010,-.32,.06],fL:[.150,.012,.050,.30,.02],kR:[-.5,.1,1],kL:[.5,.1,1],e:'land',f:'effort'},
 {t:.80,hip:[-.007,-.120,-.040],pel:[.12,0,0],sp:[.05,0,0],ch:[.00,0,0],hd:[-.10,0,0],R:[-.320,.930,.140],L:[.320,.940,.150],fR:[-.140,0,-.010,-.30,0],fL:[.138,0,.040,.26,0],f:'proud'},{t:1.06,f:'calm'}]}
// glad: a leap with a whole turn in it, two pulls of the fist, and the fist held out to the one who is watching
{const PULL={hip:[-.012,-.120,-.030],pel:[.16,.22,0],sp:[.07,.08,0],ch:[.05,.12,0],hd:[-.12,-.30,0],R:[-.200,1.020,.170],Rp:[-.8,-.5,-.9],Ra:[.10,.90,.42],Rb:[.95,-.05,-.1],Rw:[1],Rc:[1,1],Rs:[1,0],L:[.330,.960,-.130],Lp:[.8,.1,-1],Lc:[.9,.8],fR:[-.150,0,-.050,-.34,0],fL:[.140,0,.060,.26,0]},
 UP2={hip:[-.012,-.030,-.020],pel:[.02,.06,0],sp:[-.03,.02,0],ch:[-.10,.02,0],hd:[-.12,-.06,0],sh:[.08,0],R:[-.250,1.560,.140],Rp:[-1,-.3,-.2],Ra:[-.05,1,.12],Rb:[.3,0,1],Rw:[1],Rc:[1,1],Rs:[1,0],L:[.340,1.000,-.060],Lp:[.8,0,-1],Lc:[.9,.8],fR:[-.150,0,-.050,-.34,0],fL:[.140,0,.060,.26,0]},
 OUT={hip:[-.030,-.040,-.020],pel:[.05,.30,-.02],sp:[.02,.10,.02],ch:[-.04,.14,.03],hd:[-.03,-.46,-.07],R:[-.090,1.330,.390],Rp:[-.9,-.8,.1],Ra:[.10,.60,.79],Rb:[.30,-.70,.50],Rw:[1],Rc:[1,1],L:[.176,.985,.050],Lp:[1,.02,-.45],La:[-.62,-.62,.10],Lb:[-.5,.35,-.55],Lw:[.85],Lc:[.45,.3],fR:[-.140,0,-.060,-.36,0],fL:[.136,0,.080,.28,0],kR:[-.3,0,1],kL:[.3,0,1]}
 EMOTE.joy={th:'ดีใจ',face:'laugh',meet:1,dur:3.7,end:3.7,spin:[[0,0],[.24,-.35],[.34,-.20],[.80,2*PI+.10],[.96,2*PI]],keys:[{t:0,f:'surprise'},{t:.27,...DOWN,hip:[-.007,-.190,-.050],pel:[.30,-.10,0],ch:[.08,-.16,0],f:'surprise'},
  {t:.55,...SKY,hip:[-.007,.300,0],fR:[-.110,.340,-.090,-.10,.75],fL:[.110,.500,.090,.10,.45],kL:[.12,.4,1],e:'hop',f:'laugh'},{t:.84,...DOWN,...both(FIST),hip:[-.007,-.150,-.030],e:'land',f:'laugh'},
  {t:1.08,...UP2,f:'happy'},{t:1.24,...PULL,f:'happy',e:'beat'},{t:1.44,...UP2,f:'happy'},{t:1.60,...PULL,f:'happy',e:'beat'},{t:2.02,h:1,...OUT,f:'smile'},{t:2.95,h:1,...OUT,ch:[-.06,.14,.03],f:'smile'},{t:3.7,f:'smile'}]}}
for(const k of ['getup','joy']){EMOTE[k].id=k;compile(EMOTE[k])}
// struck while he stands: the blow folds him, his hands come up, half a step back, and he is himself again
const STRUCK=pose({hip:[0,-.070,0],pel:[0,0,0],sp:[.10,0,0],ch:[.12,0,0],hd:[-.10,0,0],sh:[.07,.07]})
function struck(o,c,dt){const F=o.blow;if(!F)return;F.t+=dt;const u=F.t/.46;if(u>=1){o.blow=null;return}const k=F.s*ss(min(1,F.t/.045))*(1-ss(clamp((F.t-.09)/.37,0,1)));for(let i=0;i<17;i++)c[i]+=STRUCK[i]*k
 c[oH]+=F.x*.050*k;c[oH+2]+=F.z*.085*k;c[oP]+=F.z*.16*k;c[oP+2]-=F.x*.12*k;c[oC+1]+=F.side*.16*k;c[oD+1]-=F.side*.10*k
 const a=.80*k;if(c[oL+12]<.02){c[oL]=mix(c[oL],.150,a);c[oL+1]=mix(c[oL+1],1.235,a);c[oL+2]=mix(c[oL+2],.265,a);c[oL+3]=mix(c[oL+3],1,a);c[oL+4]=mix(c[oL+4],-.7,a);c[oL+5]=mix(c[oL+5],-.1,a)}if(c[oR+12]<.02&&!o.sheath){c[oR]=mix(c[oR],-.150,a);c[oR+1]=mix(c[oR+1],1.200,a);c[oR+2]=mix(c[oR+2],.285,a);c[oR+3]=mix(c[oR+3],-1,a);c[oR+4]=mix(c[oR+4],-.7,a);c[oR+5]=mix(c[oR+5],-.1,a)}
 const q=F.side>0?0:1,h=k*.10;c[oF[q]+2]+=F.z*h;c[oF[q]]+=F.x*h}
class Alive{
 constructor(o={}){this.B=new Body();this.A=new Body();this.cls=o.cls||'sword';this.id=serial++;this.lod=0;this.c=F(CN);this.c1=F(CN);this.c2=F(CN);this.base=F(CN)
  this.last=F(84);this.last.set(RQ);this.prev=F(84);this.prev.set(RQ);this.lastHip=Float64Array.from([RP[0],RP[1],RP[2]]);this.off=F(63);this.ov=F(63);this.offH=F(3);this.ovH=F(3);this.half=.09;this.tag='';this.time=random()*20;this.yaw=0;this.vyaw=0
  this.face=F(32);this.face.set(face32(FACE.calm,CLASS[this.cls]));this.fw=Float32Array.from(this.face);this.springs=new Springs();this.wind=[.5,0,.2]
  this.foot=[0,1].map(q=>({i:q?FL:FR,t2:q?TL:TR,tq:F(4),g:goal(),wx:0,wz:0,yaw:0,t:1,fx:0,fz:0,fy:0,dur:.26,lift:0,heel:0,h0:0,ox:0,oy:0,oz:0,lock:false,lx:0,lz:0,gy:0,gp:0,gr:0,q:F(4),qo:F(3),down:true}));this.first=true
  this.skip={breath:false,weight:false,idle:false,look:false,face:false,drift:false};this.lean=0;this.leanTo=0;this.leanAt=rnd(3,7);this.phase=0;this.pace=0;this.accel=new Spr(9,.62);this.roll=new Spr(8,.8);this.squash=new Spr(15,.42);this.kp=new Spr(15,.40);this.ky=new Spr(14,.42);this.kr=new Spr(15,.40);this.kh=new Spr(12,.36);this.khr=new Spr(12,.36);this.drop=new Spr(12,1)
  this.weight=new Spr(2.4,1);this.weightTo=.6;this.weightAt=3;this.guard=new Spr(11,1);this.weary=new Spr(4,1);this.exert=0;this.breath=0
  this.gaze=[0,0];this.eye=[0,0];this.headY=new Spr(8.5,1);this.headP=new Spr(8.5,1);this.look=null;this.lookT=0;this.glance=[0,0];this.blink=0;this.blinkAt=2;this.talk=0
  this.mood={joy:0,anger:0,sad:0,pain:0,surprise:0,shock:0,alert:0};this.emote=null;this.et=0;this.next=null;this.gest=null;this.gt=0;this.gw=0;this.wait=3;this.lastDid='';this.armedT=0;this.sword='back';this.sheath=0;this.tr=F(18);this.stowTw={};this.bk=F(4);this.bk[3]=1;this.flipped=0;this.swP=F(3);this.swQ=F(4);this.swQ[3]=1;this.swO=F(3);this.swOv=F(3);this.swA=F(3);this.swAv=F(3);this.curl=F(4);this.events=[];this.faceName='calm';this.feel='';this.fallT=0;this.stillT=0;this.air0=0;this.spinYaw=0;this.did=0}
 say(type,x=0,z=0){if(this.events.length<12)this.events.push({type,x,z})}
 // ---- things that happen to him
 play(id){const e=EMOTE[id];if(!e)return this.stop();this.undraw();if(this.emote&&this.emote.stay&&this.et<this.emote.loop[1]&&this.emote!==e){this.next=id;this.rise();return}if(this.emote===e&&e.stay)return this.rise();if(this.sword==='hand'){this.next=id;this.armedT=0;return}if(this.gest||this.gw>.02||this.emote){this.gw=0;this.tag=''}this.emote=e;this.et=0;this.eloop=0;this.gest=null;this.next=null;this.from9=this.spinYaw;this.toYou=null;this.say('emote')}
 // takes the sword from his back to do something with it: the way home, walked backwards
 unsling(g){const o=this;if(o.sword!=='back'||o.sheath)return;o.after=g;o.draw=1;o.sheath=SHEATHE.dur;o.flipped=1;o.gest=null}
 undraw(){const o=this;if(!o.draw)return;o.draw=0;o.after=null;if(o.sword==='back'){o.sheath=0;o.tag='';o.asSeen()}}
 asSeen(){const o=this;if(o.stowOn>.02&&o.real)for(let k=0;k<12;k++)o.last[AR*4+k]=o.prev[AR*4+k]=o.real[k]}
 drawing(dt,B){const o=this,b=o.sheath,at=SHEATHE.at,r=b>1.30?1.6:b>at-.03?.85:mix(1.05,1.9,clamp((at-b)/.30,0,1));o.sheath=b-dt*r;if(b>at&&o.sheath<=at){o.sword='hand';o.armedT=9;o.say('draw')}
  if(o.sheath<=.585){const g=o.after,z=o.lie||(o.lie=F(4));o.sheath=0;o.draw=0;o.after=null;mul(T,40,B.G,HR*4,GRIP,0);conj(T,44,T,40);mul(z,0,T,44,o.swQ,0);if(z[3]<0)for(let k=0;k<4;k++)z[k]=-z[k];o.lieT=1;o.tag='';o.half=.10;o.asSeen();o.gest=g;o.gt=0;o.armedT=g.end+.05}}
 rise(){if(this.emote&&this.emote.loop)this.et=max(this.et,this.emote.loop[1])}
 stop(){if(this.emote)this.tag='';this.emote=null;this.next=null}
 hurt(fx,fz,power=1){ // fx,fz: the way the blow pushes, in the world
  const c=cos(this.yaw),s=sin(this.yaw),x=fx*c-fz*s,z=fx*s+fz*c,l=hypot(x,z)||1,p=clamp(power,.4,2);this.kp.v+=z/l*8.2*p;this.kr.v+=-x/l*4.2*p;this.ky.v+=(random()<.5?-1:1)*4*p;this.kh.v+=z/l*9.5*p;this.khr.v+=-x/l*2.6*p;this.squash.v-=1.0*p;this.mood.pain=.36+.14*p;this.mood.anger=min(1,this.mood.anger+.45);this.gest=null;if(this.emote)this.emote=null;this.blow={t:0,s:clamp(p,.55,1.35),x:x/l,z:z/l,side:random()<.5?-1:1}}
 // the right arm on its way to put the sword onto the back, whatever the legs are doing
 homeward(c){const o=this;if(!o.sheath||o.sheath<STOW.hold)for(let n=0;n<17;n++)c[oR+n]=GC[oR+n];if(o.sheath){STOW.at(o.sheath,o.tr);c[oU]+=o.tr[13]}}
 // which layer moves him now, how strongly, and which bones it may touch
 layers(){const o=this,m=o.mode,show=!!o.emote,off=hypot(...o.off),L=[];const add=(name,w,bones)=>L.push({name,w:clamp(w,0,1),bones});
  add('ท่าหลัก: '+({stand:show?'ท่าทาง':'ยืน',move:o.pace>2?'วิ่ง':'เดิน',air:'กระโดด',down:'ล้ม',act:'โจมตี'}[m]),1,'ทุกกระดูก');add('เชื่อมจากท่าก่อน',m==='act'?0:off/1.2,'ทุกกระดูก (หายไปเอง)');add('หายใจ',o.skip.breath||m==='act'||m==='down'&&o.fallT<1.3?0:.6+.4*o.exert,'หลัง อก ไหล่');add('ถ่ายน้ำหนัก',m==='stand'&&!show&&!o.skip.weight?abs(o.weight.x):0,'สะโพก หลัง');add('ขยับเล็กน้อย',m==='stand'&&!show&&!o.skip.drift?.5:0,'มือ นิ้ว ไหล่ คอ');add('ท่าสุ่ม: '+(o.gest?o.gest.id:'พัก'),m==='stand'&&o.gest?max(o.gw,.05):0,'แขน อก หัว');add('มองตาม',m==='act'||m==='down'||o.skip.look?0:o.lw||0,'อก คอ หัว ตา');add('แรงกระแทก',hypot(o.kp.x,o.kr.x,o.kh.x)*5,'หลัง อก หัว');add('เท้าติดพื้น',m==='act'||m==='air'?0:1,'ขา เท้า');add('จัดแกนแขน',m==='act'?1:0,'แขน (หมุนรอบตัวเอง)');add('ฟิสิกส์ผมผ้า',o.lod<2?1:0,'กระดูกเสริม 32');add('สีหน้า: '+o.faceName,o.skip.face?0:1,'หน้า');return L}
 choose(does,I){const o=this,rest=o.rest||(o.rest={}),L=[];let sum=0;for(const [k,w] of does){const e=IDLE[k];if(k===o.lastDid||k===o.lastDid2&&does.length>4||o.time<(rest[k]||0)||e.armed&&(I.bare||o.sword!=='back'||o.free))continue;sum+=w;L.push([k,sum])}if(!L.length)return null;const r=random()*sum;return L.find(x=>r<=x[1])[0]}
 begin(k){const o=this,g=IDLE[k];if(!g)return;(o.rest||(o.rest={}))[k]=o.time+(g.cool||22)+random()*10;o.lastDid2=o.lastDid;o.lastDid=k;if(g.breath&&o.br){o.br.p=g.breath[0];o.br.T=g.breath[1];o.br.d=g.breath[2]}if(g.armed)o.unsling(g);else{if(o.gest||o.gw>.02||o.emote){o.gw=0;o.tag=''}o.emote=null;o.gest=g;o.gt=0}}
 cheer(k=1){this.mood.joy=max(this.mood.joy,k)}
 startle(k=1){this.mood.surprise=max(this.mood.surprise,k)}
 // ---- one step in time
 frame(dt,I){
  this.did++;if(dt<=0)return;const o=this,B=o.B,cls=CLASS[o.cls],M=o.mood;o.time+=dt;o.dtNow=dt;o.events.length=0;const g=I.ground||(()=>I.y)
  for(const k in M)M[k]=max(0,M[k]-dt*({joy:.22,anger:.10,sad:.12,pain:1,surprise:1.1,shock:1,alert:.4}[k]))
  const v=I.speed||0,air=I.air||0,dart=I.dart>=0&&!I.act&&!I.down,moving=v>.12&&air<=0&&!I.act&&!I.down&&!dart,tired=I.hp!==undefined&&I.hp<.30&&!I.down;o.exert=clamp(o.exert+dt*(I.act?.30:v>3?.10:v>.2?.02:-.12),0,1)
  if(I.act||I.danger)o.armedT=I.act?3.2:max(o.armedT,I.danger.d<9&&o.sword==='hand'?1.6:0);else o.armedT=max(0,o.armedT-dt)
  if(I.act){o.sword='hand';o.sheath=0;o.draw=0;o.after=null;o.emote=null;o.gest=null;o.next=null;o.gw=0}
  if(moving||air>0||I.down||dart){o.cut=!!(o.gest||o.gw>.05||o.emote&&!o.emote.stay);if(o.emote){o.emote=null;o.next=null}o.gest=null}
  // sword away
  const off=!I.act&&(moving||air>0);if(off)o.armedT=0
  if(o.sword==='hand'&&!I.act&&o.armedT<=0&&!o.sheath&&!I.down){o.sheath=.0001;const z=o.s0||(o.s0=F(24));for(let k=0;k<12;k++){z[k]=o.last[AR*4+k];z[12+k]=o.prev[AR*4+k]}o.s0dt=max(1/120,o.lastDt||1/60)}
  if(o.sheath&&I.down){for(let i=AR*4;i<AR*4+12;i++)o.last[i]=o.prev[i]=o.real?o.real[i-AR*4]:o.last[i];o.sheath=0;o.draw=0}
  if(o.draw){if(off||I.danger||I.talking)o.undraw();else o.drawing(dt,B)}
  else if(o.sheath){const b=o.sheath;o.sheath+=dt*(off?1.12:1);if(b<SHEATHE.turn&&o.sheath>=SHEATHE.turn)o.say('twirl');if(b<SHEATHE.at-SHEATHE.slide&&o.sheath>=SHEATHE.at-SHEATHE.slide)o.say('sheathe');if(b<SHEATHE.at&&o.sheath>=SHEATHE.at){o.sword='back';o.flipped=1}if(o.sheath>=SHEATHE.dur)o.sheath=0}
  o.guard.to(o.sword==='hand'&&!o.sheath&&!(o.gest&&o.gest.armed)?1:0,dt);o.weary.to(tired?1:0,dt)
  // heading. Broken off in the middle of a turn of his own he goes on from where he looks
  if(o.spinYaw&&(I.act||moving||air>0||I.down||!o.emote&&!(o.gest&&(o.gest.spin||o.gest.meet)))){o.yaw=wrap(o.yaw+o.spinYaw);o.spinYaw=0}
  const dy=wrap(I.yaw-o.yaw),turnRate=I.act||o.first?1e9:dart?34:moving?15:abs(dy)>.02?7:0,oldYaw=o.yaw;let da=dy*(1-exp(-turnRate*dt));if(turnRate===7){o.turnT=(o.turnT||0)+dt;const m=9*dt*min(1,.12+o.turnT/.18);da=clamp(da,-m,m)}else o.turnT=0;o.yaw=turnRate>1e8?I.yaw:o.yaw+da;o.vyaw=near(o.vyaw,clamp(wrap(o.yaw-oldYaw)/dt,-9,9),12,dt)
  const mode=I.act?'act':I.down?'down':air>0||dart?'air':moving?'move':'stand',newMode=mode!==o.mode;if(mode!=='air'){o.airOn=false;o.flip=0}if(dart)o.darted=true;const slid=o.darted&&mode!=='air';if(slid)o.darted=false;if(slid&&mode==='stand'){o.landing={t:0,s:.95,kind:1,dur:.58};o.say('brake')}else if(newMode&&mode==='stand'&&(o.mode==='air'||o.mode==='move')){const q=o.mode==='air'?clamp((I.fell||3.4)/4.5,.4,1.25):clamp((o.gv||0)/4.2,0,1);if(q>.3){o.landing={t:0,s:q,kind:o.mode==='air'?0:1,dur:o.mode==='air'?.52:.60};if(o.mode!=='air')o.say('brake')}}else if(mode!=='stand')o.landing=null;
  if(newMode){o.was=o.mode;o.mode=mode;if(mode==='down'){o.fallT=0}if(o.was==='air'&&mode!=='air'&&!slid){o.squash.v-=clamp(I.fell||3.4,1,7)*.27;o.say('land')}}
  if(mode==='stand'&&o.stillT===0)o.wait=max(o.wait,rnd(5,11));o.stillT=mode==='stand'?o.stillT+dt:0
  if(mode==='stand'&&o.was==='down'&&newMode){o.sword='back';o.emote=EMOTE.getup;o.et=0;o.eloop=0;o.gest=null;o.next=null;o.metAt=o.time}const pv=o.pace;o.pace=v;o.brake=mode==='move'?near(o.brake||0,clamp((pv-v)/dt/14,0,1),34,dt):0;o.accel.to(mode==='act'?0:clamp((v-pv)/dt,-34,34)*.0095,dt);o.roll.to(moving?clamp(-o.vyaw*v*.0080,-.15,.15):0,dt);o.squash.to(0,dt);if(o.squash.x<-.13){o.squash.x=-.13;o.squash.v=max(0,o.squash.v)}o.kp.to(0,dt);o.ky.to(0,dt);o.kr.to(0,dt);o.kh.to(0,dt);o.khr.to(0,dt)
  if(newMode||o.first)o.half=mode==='move'?(o.cut?.050:.075):mode==='stand'?(o.was==='act'?.10:o.was==='move'?.066:.085):mode==='air'?.06:mode==='down'?.09:.05
  let ex=null,name='calm',lookW=1,level=0
  // ==== where the body wants to be
  if(mode==='act'){ // the fighting moves pose him (I.pose copies the bones in)
   I.pose(B.L,B.hip);B.fk(0);B.straighten(AR);B.straighten(AL);if(newMode||o.first){B.rx=B.rx||{};B.rx[LR]=B.rx[LL]=null}if(!I.drawn){B.relax(AR,dt,true);B.relax(AL,dt)}B.leg(LR,dt);B.leg(LL,dt);if(I.loft){if(o.pl)o.pl.was=false}else o.plant(dt,I,g);lookW=.0;o.curl[0]=1;o.curl[1]=1;o.curl[2]=.62;o.curl[3]=.45;ex=I.strong?'shout':(I.beat||0)>.0&&I.beat<.5?'effort':'grim'
  }else if(o.pl&&(o.pl.was=false),mode==='down'){const t0=o.fallT;o.fallT+=dt;const c=o.c;o.base.set(SC[o.cls]);keyed(FALL,min(o.fallT,FALL.end),o.base,c);if(t0<FALL.drop&&o.fallT>=FALL.drop&&o.sword!=='ground'){o.sword='ground';o.say('clink')}if(t0<FALL.thud&&o.fallT>=FALL.thud)o.say('thud');torso(B,c);if(o.fallT>1.3)o.breathe(dt,B,false);arm(B,c,AR,oR,0);arm(B,c,AL,oL,0);o.curl[0]=o.curl[2]=mix(.5,.20,ss(min(1,o.fallT)));o.curl[1]=o.curl[3]=.2;lookW=0;ex=o.fallT<.85?'hurt':'down';o.free=true}
  else if(mode==='move'){o.run(dt,I,B,v);lookW=.8;level=.9}
  else{const c=o.c;if(mode==='air'){leapPose(o,dt,I,c);lookW=o.flip&&o.flip<6.2?0:dart?.25:.4;if(o.sword==='hand'&&!dart||o.sheath>0)o.homeward(c)}else{ex=o.idle(dt,I,c,tired);settle(o,c,dt);struck(o,c,dt);lookW=o.lookW}
   torso(B,c);o.breathe(dt,B,tired)
   const blade=o.sword==='hand'||o.sheath>0&&o.sheath<SHEATHE.dur;arm(B,c,AR,oR,blade);arm(B,c,AL,oL,0);o.curl[0]=clamp(c[at('Rc')],0,1);o.curl[1]=clamp(c[at('Rc')+1],-.1,1);o.curl[2]=clamp(c[at('Lc')],0,1);o.curl[3]=clamp(c[at('Lc')+1],-.1,1);if(mode==='stand'&&!o.emote&&!o.skip.drift){const t=o.time,q=n=>.5+.5*sin(t*n+o.id*2),p=q(.61)*q(.23)*q(.23);if(!blade){o.curl[0]=clamp(o.curl[0]+.05*(q(.83)-.5)+.34*p,0,1);o.curl[1]=clamp(o.curl[1]+.06*(q(.67)-.5)+.22*p,-.1,1)}const r=q(.53)*q(.31)*q(.31);o.curl[2]=clamp(o.curl[2]+.05*(q(.77)-.5)+.34*r,0,1);o.curl[3]=clamp(o.curl[3]+.06*(q(.59)-.5)+.22*r,-.1,1)}}
  // ==== joined to where the body was: inertial blending
  const tag=mode==='act'?'act':mode;if(tag!==o.tag||o.first){if(o.first){o.off.fill(0);o.offH.fill(0)}else o.grab(dt,B);o.tag=tag}
  o.hy=0;if(mode!=='act'){const y=1.45/o.half,e=exp(-y*dt);for(let j=0;j<N;j++){if(j>=LR)break;const i=j*3;for(let k=0;k<3;k++){const p=o.off[i+k],w=o.ov[i+k]+p*y;o.off[i+k]=e*(p+w*dt);o.ov[i+k]=e*(o.ov[i+k]-w*y*dt)}const a=hypot(o.off[i],o.off[i+1],o.off[i+2]);if(a>1e-4){spin(T,0,o.off[i]/a,o.off[i+1]/a,o.off[i+2]/a,a);mul(T,4,T,0,B.L,j*4);for(let k=0;k<4;k++)B.L[j*4+k]=T[4+k]}}
   for(let k=0;k<3;k++){const p=o.offH[k],w=o.ovH[k]+p*y;o.offH[k]=e*(p+w*dt);o.ovH[k]=e*(o.ovH[k]-w*y*dt);B.hip[k]+=o.offH[k]}{const a=hypot(o.off[0],o.off[1],o.off[2]);if(a>.3){const h=2*atan2(o.off[1]/a*sin(a/2),cos(a/2));o.hy=h-clamp(h,-.3,.3)}}B.fk(0)}
  if(mode!=='act'&&!o.first){const calm=o.emote||o.gest||o.gw>.02;for(let j=CR;j<=HL;j++){const most=(calm?j===HR||j===HL?.19:j===ER||j===EL?.23:.30:.30)*dt*60,d=abs(B.L[j*4]*o.last[j*4]+B.L[j*4+1]*o.last[j*4+1]+B.L[j*4+2]*o.last[j*4+2]+B.L[j*4+3]*o.last[j*4+3]),a=2*acos(min(1,d));if(a>most)slerp(B.L,j*4,o.last,j*4,B.L,j*4,most/a)}B.fk(CR);B.fk(CL)}
  {const a=o.pre||(o.pre=F(84)),b=o.pre2||(o.pre2=F(84));b.set(a);a.set(B.L)} // what follows (weight, blows, looking) moves smoothly by itself and is not part of a join
  // ==== the trunk is heavy: when the feet stop it goes on a little, then swings back and settles
  {const c=o.c,free=(mode==='move'||mode==='stand')&&!o.emote&&!o.gest&&!o.sheath&&o.gw<.05,want=c[oP]+c[oS]+c[oC],T2=o.trunk||(o.trunk=new Spr(9.5,.50));if(!free||o.first){T2.x=want;T2.v=0}else{T2.to(want,dt);const e=clamp(T2.x-want,mode==='stand'?-.045:-.012,.19);if(abs(e)>.002){B.turn(HIP,e*.32,0,0);B.turn(SPN,e*.36,0,0);B.turn(CHE,e*.32,0,0)}}}
  // ==== weight, blows, leaning into speed
  if(mode!=='down'){const kk=mode==='act'?0:1;B.hip[1]+=o.squash.x*kk;const a=clamp(o.accel.x,-.02,.12)*kk;if(a||o.roll.x){B.hip[2]+=a*.10;B.hip[1]-=clamp(-o.accel.x,0,.3)*.04*kk;B.hip[0]+=o.roll.x*-.30}B.fk(0);const nod=clamp(-o.accel.x,0,.30)*.40*kk;if(kk){B.turn(HIP,a*.55+nod*.45,0,o.roll.x);B.turn(SPN,a*.35+nod*.55+o.kp.x*.45,o.ky.x*.5,o.kr.x*.45-o.roll.x*.25);B.turn(CHE,o.kp.x*.55-o.squash.x*.9,o.ky.x*.5,o.kr.x*.55-o.roll.x*.2);level=max(level,abs(o.roll.x)>.01||abs(a)>.02?.6:0)}}
  // ==== eyes and head
  o.see(dt,I,B,mode==='act'||mode==='down'?0:lookW,level)
  // ==== feet on the ground
  if(mode==='move')o.feetMove(dt,I,B,g);else if(mode==='stand'||mode==='air'||mode==='down')o.feetStand(dt,I,B,g,mode)
  if(mode==='act'){o.tagF='act';o.lastFoot=o.lastFoot||F(6);for(const q of [0,1]){const f=o.foot[q],i=(q?FL:FR)*3;f.lock=false;f.free=false;f.ktag='act';f.hup=0;for(let k=0;k<3;k++)o.lastFoot[q*3+k]=B.X[i+k];f.g.p[0]=B.X[i];f.g.p[1]=B.X[i+1];f.g.p[2]=B.X[i+2];for(let k=0;k<4;k++)f.q[k]=B.G[i/3*4+k];f.ox=f.oy=f.oz=0;f.qo.fill(0);f.t=1}}
  for(const q of [0,1]){const f=o.foot[q],K=(q?KL:KR)*3,F1=(q?FL:FR)*3,X=B.X,a=wrap((f.t<9&&mode==='stand'?f.yaw:o.yaw)-o.yaw);f.lean=atan2((X[K]-X[F1])*sin(a)+(X[K+2]-X[F1+2])*cos(a),max(.02,X[K+1]-X[F1+1]));const H1=(q?LL:LR)*3,k=f.kd||(f.kd=F(4));let dx=X[F1]-X[H1],dy=X[F1+1]-X[H1+1],dz=X[F1+2]-X[H1+2],l=hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;let kx=X[K]-X[H1],ky=X[K+1]-X[H1+1],kz=X[K+2]-X[H1+2];const t=kx*dx+ky*dy+kz*dz;kx-=t*dx;ky-=t*dy;kz-=t*dz;l=hypot(kx,ky,kz);k[3]=l;if(l>1e-4){k[0]=kx/l;k[1]=ky/l;k[2]=kz/l}}
  if(o.flip&&mode==='air')somersault(B,o.flip) // over he goes, clothes and hair with him
  // remember
  o.prev.set(o.last);o.last.set(B.L);o.lastHip2=o.lastHip2||F(3);for(let k=0;k<3;k++){o.lastHip2[k]=o.lastHip[k];o.lastHip[k]=B.hip[k]}o.lastDt=dt
  o.backAt(dt,B);if(o.sheath>0&&mode!=='act'&&mode!=='down')o.stow(dt,B);else o.stowOn=0;if(mode!=='act'||I.drawn){B.note(AR);B.note(AL)}o.holdSword(dt,B,I);o.feelFace(dt,I,ex,tired);if(o.lod<2){const gu=o.gust=near(o.gust||0,.5+.5*sin(o.time*.37+o.id)*sin(o.time*.83),2,dt),w=I.wind||[.9,.35],s=I.windy===undefined?1:I.windy;o.wind[0]=w[0]*(.7+1.9*max(0,gu))*s;o.wind[2]=w[1]*(.7+1.9*max(0,gu))*s;o.springs.frame(dt,B,I.x,I.y+air,I.z,o.yaw+o.spinYaw,o.wind,o.time,o.lod?.999:1)}
  o.first=false}
 grab(dt,B){const o=this,h=max(1/120,o.lastDt||dt);for(let j=0;j<N;j++){const own=j<=HED&&o.pre,A=own?o.pre:o.last,Z=own?o.pre2:o.prev;conj(T,0,B.L,j*4);mul(T,4,A,j*4,T,0);if(T[7]<0)for(let k=4;k<8;k++)T[k]=-T[k];const s=hypot(T[4],T[5],T[6]),a=2*atan2(s,T[7]),f=s>1e-6?a/s:0;for(let k=0;k<3;k++)o.off[j*3+k]=T[4+k]*f
   conj(T,0,Z,j*4);mul(T,4,A,j*4,T,0);if(T[7]<0)for(let k=4;k<8;k++)T[k]=-T[k];const s2=hypot(T[4],T[5],T[6]),a2=2*atan2(s2,T[7]),f2=s2>1e-6?a2/s2/h:0;for(let k=0;k<3;k++)o.ov[j*3+k]=clamp(T[4+k]*f2,-9,9)*.6}
  for(let k=0;k<3;k++){o.offH[k]=o.lastHip[k]-B.hip[k];o.ovH[k]=o.lastHip2?clamp((o.lastHip[k]-o.lastHip2[k])/h,-2,2)*.6:0}}
 // ---- breathing and the small unrest of a living body
 breathe(dt,B,tired){const o=this,cls=CLASS[o.cls],r=o.br||(o.br={p:random(),T:rnd(3.2,4.6),d:1,n:floor(random()*4)});if(o.skip.breath){o.lung=0;return}
  // every breath has a length and a depth of its own: three to five seconds at rest, not even half of that when he is out of breath; now and then a long deep one
  const e=o.gasp=near(o.gasp||0,max(o.exert,tired?.72:0),2.2,dt);r.p+=dt*cls.breath/(r.T*mix(1,.37,e));if(r.p>=1){r.p%=1;r.n++;const deep=e<.22&&r.n>4&&random()<.17;if(deep)r.n=0;r.T=deep?rnd(4.7,5.2):rnd(3.2,4.6);r.d=deep?1.5:rnd(.84,1.14);if(tired&&!o.emote)o.say('pant')}
  const a=mix(.40,.50,e),h=mix(.07,0,e),q=mix(.13,0,e),u=r.p,b=u<a?ss(u/a):u<a+h?1:1-ss(pow(clamp((u-a-h)/(1-a-h-q),0,1),.86)),k=r.d*mix(.66,1.7,e);o.lung=b*k
  // the ribs lift, the back lengthens, the shoulders go up with them, the head stays quiet on top
  B.turn(SPN,-.009*(b-.3)*k,0,0);B.turn(CHE,-.026*(b-.35)*k,0,0);B.turn(CR,0,0,-.035*b*k);B.turn(CL,0,0,.035*b*k);B.turn(NEK,.017*(b-.35)*k,0,0);B.turn(HED,.012*(b-.35)*k,0,0);B.hip[1]+=.0042*(b-.25)*k
  if(o.lod<1&&CLIP.unrest){const w=o.mode==='move'?0:.75*(1-.5*o.guard.x);if(w>.01){o.un=o.un||F(28);sample('unrest',(o.time+o.id*3.1)/(CLIP.unrest.n/CLIP.unrest.fps),o.un);const J=[SPN,CHE,NEK,HED];for(let i=0;i<4;i++){const j=J[i];T[60]=0;T[61]=0;T[62]=0;T[63]=1;slerp(T,56,T,60,o.un,i*4,w);mul(T,52,T,56,B.L,j*4);for(let k2=0;k2<4;k2++)B.L[j*4+k2]=T[52+k2]}B.fk(SPN)}}}
 // ---- standing: how he stands, what he does while he waits, what he was asked to show
 idle(dt,I,c,tired){const o=this,cls=CLASS[o.cls],S=o.stS||(o.stS=F(CN)),b=o.base,gu=clamp(o.guard.x,0,1),we=clamp(o.weary.x,0,1)*(1-gu*.55);o.lookW=1;stance(o,dt,!o.gest&&!o.emote&&!o.sheath&&gu<.05&&we<.1,S)
  // his weight goes from one leg to the other
  o.weightAt-=dt;if(o.weightAt<0){o.weightTo=(o.weightTo>0?-1:1)*rnd(.66,1);o.weightAt=rnd(4.6,10.5)/cls.pace;o.easyTo=random()<.72?rnd(.75,1.1):rnd(0,.25);o.armTo=[rnd(-.010,.012),rnd(-.007,.006),rnd(-.020,.022),rnd(-.012,.010),rnd(-.007,.006),rnd(-.020,.022),rnd(-.012,.016),rnd(-.012,.016)]}const w=o.weight.to(o.skip.weight?0:o.weightTo,dt)*cls.sway*(1-we)
  blend(b,S,GC,gu);if(we>.001){blend(o.c2,b,TC,we);if(gu>.4)for(let i=0;i<17;i++)o.c2[oR+i]=b[oR+i];b.set(o.c2)}
  const calm=1-gu*.6,m=abs(w)*calm,ez=o.easy=near(o.easy===undefined?.8:o.easy,(o.easyTo===undefined?.8:o.easyTo)*(1-gu)*(1-we),2.4,dt);b[oH]+=.032*w*calm;b[oH+1]+=.007*m;b[oP+2]+=.060*w*calm;b[oS+2]-=.034*w*calm;b[oC+2]-=.040*w*calm;b[oD+2]+=.008*w*calm;b[oP+1]+=.040*w*calm;b[oC+1]-=.042*w*calm
  // the leg that carries nothing stands a little forward and out, its knee soft; every time he settles his arms hang a little differently
  if(cls.easy!==0&&!o.skip.weight){const f=w>0?0:1,d=w>0?-1:1,k=m*ez;b[oF[f]]+=d*.024*k;b[oF[f]+2]+=(w>0?.066:.044)*k;b[oF[f]+3]+=d*.17*k;b[oK[f]]+=d*.16*k;const A=o.armTo,z=o.armAt||(o.armAt=F(8));if(A)for(let n=0;n<8;n++)z[n]=near(z[n],A[n],1.3,dt);if(!b[oR+12])for(let n=0;n<3;n++)b[oR+n]+=z[n]*calm;if(!b[oL+12])for(let n=0;n<3;n++)b[oL+n]+=z[3+n]*calm;b[oU]+=z[6]*calm;b[oU+1]+=z[7]*calm;const lg=(o.lung||0)*calm;if(!b[oR+12]){b[oR]-=.0030*lg+.012*w*-1;b[oR+1]+=.0042*lg}if(!b[oL+12]){b[oL]+=.0030*lg+.012*w;b[oL+1]+=.0042*lg}}
  if(cls.bounce&&!o.skip.weight){const y=sin(o.time*2*PI*1.35);b[oH+1]+=cls.bounce*y;b[oF[0]+4]+=.05*max(0,y);b[oF[1]+4]+=.05*max(0,y)}if(gu>.01)b[oH+1]+=.007*sin(o.time*2*PI*.95)*gu
  if(!o.skip.drift&&!o.emote&&!o.sheath){const t=o.time,k=calm*(1-we*.5),a=sin(t*.71+o.id)*.6+sin(t*1.13+1.7)*.4,d=sin(t*.59+2.1+o.id)*.6+sin(t*1.31)*.4;if(gu<.5){b[oR]-=.005*a*k;b[oR+1]+=.004*d*k;b[oR+2]+=.010*d*k}b[oL]+=.005*d*k;b[oL+1]+=.004*a*k;b[oL+2]+=.010*a*k;b[oU]+=.010*max(0,sin(t*.43+o.id*2))*k;b[oU+1]+=.010*max(0,sin(t*.37+1+o.id))*k}
  // now and then the head tips a little to one side, as if he were thinking
  o.leanAt-=dt;if(o.leanAt<0){o.leanTo=o.leanTo?0:(random()<.5?-1:1)*rnd(.045,.085);o.leanAt=o.leanTo?rnd(1.4,3):rnd(4,9)}
  c.set(b);let face=null
  // the sword goes home
  if(o.sheath>0){keyed(SHEATHE,o.sheath,b,o.c1);c.set(o.c1);o.homeward(c)}
  if(o.next&&!o.emote&&o.sword==='back'&&!o.sheath){const n=o.next;o.next=null;o.play(n)}
  // a show for the others
  if(o.emote){const e=o.emote,t0=o.et;o.et+=dt;if(e.loop){const [a,z]=e.loop;if(e.times?o.eloop<e.times-1:e.stay&&!o.next){if(t0<z&&o.et>=z){o.et-=z-a;o.eloop=(o.eloop||0)+1}}}
   if(o.et>=e.end||e.fn&&o.et>=e.dur){if(e.meet){o.metAt=o.time;o.metGap=rnd(24,38)}o.emote=null;o.yaw=wrap(o.yaw+o.spinYaw);o.spinYaw=0;o.wait=rnd(...cls.wait);if(o.next){const n=o.next;o.next=null;o.play(n)}}
   else{let i=-1;if(e.fn){const r={base:b,f:e.face,yaw:0};c.set(b);e.fn(o.et,c,r);o.spinYaw=wrap(r.yaw+(o.from9||0)*(1-ss(o.et/.6)));face=r.f;if(floor(o.et/.5)!==floor(t0/.5))o.say('beat')}else{i=keyed(e,o.et,b,c);face=e.v[i].f&&(o.et-e.v[i].t)<(e.v[i+1].t-e.v[i].t)*.5?e.v[i].f:e.v[i+1]&&e.v[i+1].f||e.v[i].f||e.face;for(const k of e.v)if(k.t>t0&&k.t<=o.et){if(k.e)o.say(k.e);if(k.sw!==undefined&&e.ground){o.sword=k.sw?'ground':'back';o.say(k.sw?'draw':'sheathe')}}}
    if(e.shake){const [a,z,f,amp]=e.shake,k=ss((o.et-a)/.25)*(1-ss((o.et-z)/.35)),s=sin((o.et-a)*2*PI*f)*amp*k;c[oC]+=s;c[oS]+=s*.4;c[oU]+=abs(s)*.9;c[oU+1]+=abs(s)*.9;c[oD]-=s*.7}
    if(e.id==='clap'&&o.et>.30){const p=(o.et-.42)/.42,q=(t0-.42)/.42;if(floor(p)!==floor(q)&&o.et<.95)o.say('clap')}
    if(e.spin){const s0=o.from9||0;if(e.meet&&o.toYou===null){o.toYou=0;if(I.eye){const w=meetTurn(o,I);o.toYou=w>2.3?w-2*PI:w}}o.spinYaw=wrap(line9(e.spin,o.et)+(e.meet?s0+(o.toYou-s0)*ss((o.et-.30)/.50):s0*(1-ss(o.et/.6))))}o.lookW=.12;if(e.meet&&I.eye&&o.et>.55){o.look=I.eye;o.lookT=.3;o.lookW=.5}if(e.id==='wave'||e.id==='clap'||e.id==='greet')o.lookW=.3;o.free=true;return face}}
  if(!o.emote){o.spinYaw=0;if(o.sword==='ground')o.sword='back'}
  o.free=false
  // small habits
  if(!I.danger&&gu<.05&&we<.2&&!o.sheath&&!I.talking&&!o.skip.idle){if(!o.gest&&I.eye&&!I.friend&&o.sword==='back'&&!o.draw&&o.stillT>(o.metAt===undefined?3.4:6)&&o.time-(o.metAt===undefined?-99:o.metAt)>(o.metGap||30)){const L=MEETS.filter(k=>k!==o.metLast),k=L[floor(random()*L.length)];o.metLast=k;o.metAt=o.time;o.metGap=rnd(24,38);o.begin(k);o.spinTo=meetTurn(o,I);o.wait=rnd(6,10);o.look=I.eye;o.lookT=IDLE[k].end-.4}
   if(!o.gest){o.wait-=dt;if(o.wait<0){o.wait=rnd(...cls.wait);const long=o.stillT>50&&o.time-(o.longAt||-99)>60&&random()<.3;let k=long?(o.longDid==='yawn'?'stretch':'yawn'):o.choose(cls.does,I);if(long){o.longAt=o.time;o.longDid=k}if(k)o.begin(k)}}}else if(o.gest&&!o.gest.keep)o.gest=null
  if(o.gest){const g0=o.gt;o.gt+=dt;if(o.gt>=o.gest.end){if(o.gest.armed)o.armedT=0;o.gest=null}else{const i=keyed(o.gest,o.gt,b,c);for(const k of o.gest.v)if(k.e&&k.t>g0&&k.t<=o.gt)o.say(k.e);if(o.gest.free)o.free=true;if(o.gest.meet)o.spinYaw=meetYaw(o.gest,o.gt,o.spinTo||0);else if(o.gest.spin){const G=o.gest.spin,n=G.length;if(o.gt>=G[n-1][0])o.spinYaw=0;else{let i=0;while(i<n-2&&G[i+1][0]<=o.gt)i++;const u=clamp((o.gt-G[i][0])/(G[i+1][0]-G[i][0]),0,1);o.spinYaw=mix(G[i][1],G[i+1][1],ss(u))}}o.gw=1;face=o.gest.v[i+1].f||o.gest.v[i].f||(o.gt>.15&&o.gt<o.gest.end-.4?o.gest.face:null);o.lookW=o.gest.id==='look'||o.gest.id==='fold'?.15:.2;o.keep=o.keep||F(CN);o.keep.set(c)}}else if(o.gw>.002){o.gw=near(o.gw,0,9,dt);if(o.keep)blend(c,c,o.keep,o.gw);if(o.gw<.01)o.gw=0}
  return face}
 // ---- walking and running: see gait.js
 gait(v){return gaitOf(this,v)}
 run(dt,I,B,v0){runPose(this,dt,I,B,v0)}
 stepAt(p,G,q,g,f){stepPath(p,G,q,g,f)}
 slope(g,I,x,z,yaw,f,dt){const h=.09,c=cos(yaw),s=sin(yaw),y=g(x,z);let d=y-I.y;if(abs(d)>.42)d=0;const p=-atan2(g(x+s*h,z+c*h)-g(x-s*h,z-c*h),2*h),r=atan2(g(x+c*h,z-s*h)-g(x-c*h,z+s*h),2*h);f.gy=near(f.gy,clamp(d,-.24,.24),o_snap(dt),dt);f.gp=near(f.gp,clamp(p,-.5,.5),14,dt);f.gr=near(f.gr,clamp(r,-.4,.4),14,dt)}
 // how high the lowest point of a shoe would be over the ground there
 over(q,G,f){const k=q?FL:FR,t=q?TL:TR,a=Math.tan(-f.gp),b=Math.tan(f.gr);let m=9;conj(T,40,BW,k*4);mul(T,44,G.q,0,T,40);mul(T,48,G.q,0,f.tq||G.toe,0);conj(T,40,BW,t*4);mul(T,48,T,48,T,40);rot(V,8,G.q,0,RP[t*3],RP[t*3+1],RP[t*3+2]);const tx=V[8],ty=V[9],tz=V[10];for(const p of SHOE){const n=p[0];rot(PV,0,T,n?48:44,q?p[1]:-p[1],n?.002-BASE[TR*3+1]:.002-ANK,p[2]);const x=PV[0]+(n?tx:0),y=PV[1]+(n?ty:0),z=PV[2]+(n?tz:0),h=y-z*a-x*b;if(h<m)m=h}return m+G.p[1]-f.gy}
 tilt(f,G){if(abs(f.gp)+abs(f.gr)<.004)return;euler(T,40,f.gp,0,f.gr);mul(T,44,T,40,G.q,0);for(let n=0;n<4;n++)G.q[n]=T[44+n]}
 // a knee does not jump to the side when one way of moving ends and another begins
 knee(B,q,f,G){const o=this,tag=o.tagF,dt=o.dtNow||.016;if(f.ktag!==tag){f.ktag=tag;f.kv=0;f.ka=0;if(f.kd&&!o.first&&f.kd[3]>.012){const X=B.X,H1=(q?LL:LR)*3,k=f.kd;let dx=G.p[0]-X[H1],dy=G.p[1]-X[H1+1],dz=G.p[2]-X[H1+2],l=hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;let px=G.k[0],py=G.k[1],pz=G.k[2],t=px*dx+py*dy+pz*dz;px-=t*dx;py-=t*dy;pz-=t*dz;f.ka=atan2((py*k[2]-pz*k[1])*dx+(pz*k[0]-px*k[2])*dy+(px*k[1]-py*k[0])*dz,px*k[0]+py*k[1]+pz*k[2])*ss((f.kd[3]-.012)/.05)}}
  if(abs(f.ka)<.002)return;const w=17,n=max(1,Math.ceil(dt*120)),h=dt/n;for(let z=0;z<n;z++){f.kv+=(-w*w*f.ka-2*w*f.kv)*h;f.ka+=f.kv*h}
  const X=B.X,H1=(q?LL:LR)*3;let dx=G.p[0]-X[H1],dy=G.p[1]-X[H1+1],dz=G.p[2]-X[H1+2],l=hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;let px=G.k[0],py=G.k[1],pz=G.k[2];const t=px*dx+py*dy+pz*dz;px-=t*dx;py-=t*dy;pz-=t*dz;const c=cos(f.ka),s=sin(f.ka);G.k[0]=px*c+(dy*pz-dz*py)*s;G.k[1]=py*c+(dz*px-dx*pz)*s;G.k[2]=pz*c+(dx*py-dy*px)*s}
 // the hips came out of a turn: legs go round with them, not on their own
 orbit(B,G,a){if(!a)return;const c=cos(a),s=sin(a),hx=B.X[0],hz=B.X[2],x=G.p[0]-hx,z=G.p[2]-hz,kx=G.k[0],kz=G.k[2];G.p[0]=hx+x*c+z*s;G.p[2]=hz-x*s+z*c;G.k[0]=kx*c+kz*s;G.k[2]=-kx*s+kz*c;spin(T,40,0,1,0,a);mul(T,44,T,40,G.q,0);for(let n=0;n<4;n++)G.q[n]=T[44+n]}
 finish(dt,B,q,f,G,hl){ // what is left of the old place of this foot fades away
  const y=1.15/hl,e=exp(-y*dt);f.ox*=e;f.oy*=f.oy<0&&this.tagF==='move'?e*e*e:e;f.oz*=e; // a foot that sets off leaves the ground first and goes forward then
  for(let k=0;k<3;k++)f.qo[k]*=e;G.p[0]+=f.ox;G.p[1]+=f.oy;G.p[2]+=f.oz;const a=hypot(...f.qo);if(a>.002){spin(T,40,f.qo[0]/a,f.qo[1]/a,f.qo[2]/a,a);mul(T,44,T,40,G.q,0);for(let n=0;n<4;n++)G.q[n]=T[44+n]}}
 carry(q,f,G){const i=(q?FL:FR);f.ox=o_c(this.lastFoot[q*3]-G.p[0],.6);f.oy=o_c(this.lastFoot[q*3+1]-G.p[1],.6);f.oz=o_c(this.lastFoot[q*3+2]-G.p[2],.6);conj(T,40,G.q,0);mul(T,44,f.q,0,T,40);if(T[47]<0)for(let k=44;k<48;k++)T[k]=-T[k];const s=hypot(T[44],T[45],T[46]),a=2*atan2(s,T[47]),w=s>1e-6?a/s:0;for(let k=0;k<3;k++)f.qo[k]=T[44+k]*w}
 reach(B){ // the hips come down when a leg would be too short
  let need=0;const X=B.X,m=LIMB[LR].l1+LIMB[LR].l2-.006;for(const q of [0,1]){const G=this.foot[q].g;if(G.w<.5)continue;const i=(q?LL:LR)*3,r=hypot(X[i]-G.p[0],X[i+2]-G.p[2]),h=X[i+1]-G.p[1],mx=sqrt(max(.001,m*m-r*r));need=max(need,h-mx)}return need}
 toFeet(B){const o=this;o.lastFoot=o.lastFoot||F(6);for(const q of [0,1]){const G=o.foot[q].g,tq=o.foot[q].tq;if(o.first)tq.set(G.toe);else{const i=(q?TL:TR)*4,at=x=>abs(x[0]*RQ[i]+x[1]*RQ[i+1]+x[2]*RQ[i+2]+x[3]*RQ[i+3]);slerp(tq,0,tq,0,G.toe,0,min(1,(o.lastDt||.016)*(at(G.toe)<at(tq)?72:26)))};G.toe.set(tq);o.knee(B,q,o.foot[q],G);legTo(B,q,G);const i=(q?FL:FR);for(let k=0;k<3;k++)o.lastFoot[q*3+k]=B.X[i*3+k];for(let k=0;k<4;k++)o.foot[q].q[k]=B.G[i*4+k]}}
 feetMove(dt,I,B,g){const o=this,c=cos(o.yaw),s=sin(o.yaw),fresh=o.tagF!=='move';o.tagF='move';let lowest=0
  for(const q of [0,1]){const f=o.foot[q],G=f.g;o.orbit(B,G,o.hy);if(fresh){f.lock=false;if(o.lastFoot)o.carry(q,f,G)}
   if(o.brake>.01&&!f.lock){const z=o.c[oF[q]+2]+.05;if(G.p[2]>z)G.p[2]=mix(G.p[2],z,o.brake)}f.pick=near(f.pick||0,f.loose?.055:0,f.loose?30:16,dt);
   sole(G,f);const bx=G.p[0]+V[8],bz=G.p[2]+V[10];let wx=I.x+bx*c+bz*s,wz=I.z-bx*s+bz*c;o.slope(g,I,wx,wz,o.yaw,f,dt)
   const down=f.low<.022;if(!down||fresh)f.loose=false;if(fresh&&down&&o.was==='stand'&&hypot(f.ox,f.oz)<.20){f.lock=true;f.lx=wx+f.ox*c+f.oz*s;f.lz=wz-f.ox*s+f.oz*c;f.ox=f.oz=0}if(down&&!f.down&&!fresh){f.lock=true;f.lx=wx;f.lz=wz;f.ox=f.oz=0;o.say('step',wx,wz)}if(!down&&f.lock){f.lock=false;f.ox+=(f.lx-wx)*c-(f.lz-wz)*s;f.oz+=(f.lx-wx)*s+(f.lz-wz)*c}f.down=down
   if(f.lock){const ex=f.lx-wx,ez=f.lz-wz,d=hypot(ex,ez);if(d>.20){f.lock=false;f.loose=true;f.ox+=ex*c-ez*s;f.oz+=ex*s+ez*c}else{G.p[0]+=ex*c-ez*s;G.p[2]+=ex*s+ez*c}}
   G.p[1]+=f.gy+(f.pick>.0005?f.pick:0);o.finish(dt,B,q,f,G,.07);o.tilt(f,G);{const gx=I.x+G.p[0]*c+G.p[2]*s,gz=I.z-G.p[0]*s+G.p[2]*c,sp=fresh||f.px===undefined?0:hypot(gx-f.px,gz-f.pz)/dt;f.px=gx;f.pz=gz;f.cl=near(f.cl||0,f.lock?0:clamp((sp-.7)*.014,0,.034),fresh?1e3:40,dt);const w=(f.low>.1?max(f.cl,.019*sin(PI*clamp(f.u,0,1))):f.loose?f.cl:-.002)-o.over(q,G,f);if(w>0)G.p[1]+=w}lowest=min(lowest,f.gy)}
  const d=o.drop.to(lowest*.9,dt);B.hip[1]+=d;B.fk(0);const n=o.reach(B);if(n>0){B.hip[1]-=min(n,.16);B.fk(0)}o.toFeet(B)}
 feetStand(dt,I,B,g,mode){const o=this,yaw=o.yaw+o.spinYaw,c=cos(yaw),s=sin(yaw),C=o.c,free=mode==='air'||o.free;let lowest=0;if(mode==='down'&&o.fallT<.03&&!o.first)o.foot[0].free=o.foot[1].free=false
  if(mode==='air'){for(const q of [0,1]){const f=o.foot[q];footGoal(C,q,f.g);o.orbit(B,f.g,o.hy);if(o.tagF!=='air'&&o.lastFoot)o.carry(q,f,f.g);f.gy=near(f.gy,0,10,dt);o.finish(dt,B,q,f,f.g,.07)}o.tagF='air';B.fk(0);o.toFeet(B);return}
  const fresh=o.tagF!=='stand'||o.ledF&&!free;o.tagF='stand';o.ledF=free
  for(const q of [0,1]){const f=o.foot[q],i=oF[q];
   if(fresh){const P=o.lastFoot&&!o.first?[o.lastFoot[q*3],o.lastFoot[q*3+1],o.lastFoot[q*3+2]]:[C[i],ANK,C[i+2]];f.wx=I.x+P[0]*c+P[2]*s;f.wz=I.z-P[0]*s+P[2]*c;conj(T,40,BW,(q?FL:FR)*4);mul(T,40,f.q,0,T,40);rot(V,8,T,40,1,0,0);f.yaw=o.first?yaw+C[i+3]:yaw+atan2(-V[10],V[8]);f.lift=o.first?0:max(0,P[1]-ANK-f.gy);f.t=1;f.h0=f.lift;f.heel=0;f.ox=f.oy=f.oz=0;f.qo.fill(0)}
   f.dx=I.x+C[i]*c+C[i+2]*s;f.dz=I.z-C[i]*s+C[i+2]*c;f.dyaw=yaw+C[i+3];f.far=hypot(f.dx-f.wx,f.dz-f.wz)+abs(wrap(f.dyaw-f.yaw))*.14;if(f.t>=1&&!free){const r=wrap(f.yaw-f.dyaw-o.hy);if(abs(r)>.62){const n=f.dyaw+o.hy+(r>0?.62:-.62),z=BALL[2];f.wx+=z*(sin(f.yaw)-sin(n));f.wz+=z*(cos(f.yaw)-cos(n));f.yaw=n}}if(f.far>1.1){f.wx=f.dx;f.wz=f.dz;f.yaw=f.dyaw;f.t=1;f.lift=0;f.far=0}} // he was put somewhere else
  if(!free){ // each foot keeps its place on the ground until it is worth a step; one foot at a time
   const a=o.foot[0],b=o.foot[1],quick=o.stillT<.45&&(o.was==='move'||o.was==='air'),busy=quick?a.t<.55||b.t<.55||(a.t<1&&b.far<=.045)||(b.t<1&&a.far<=.045):a.t<1||b.t<1;if(!busy){const f=quick&&(a.t<1||b.t<1)?(a.t<1?b:a):a.lift>.01&&a.lift>=b.lift?a:b.lift>.01?b:a.far>b.far?a:b;if(f.t>=1&&(f.far>.045||f.lift>.01)){f.t=0;f.fx=f.wx;f.fz=f.wz;f.fy=f.yaw;f.h0=f.lift;f.dur=quick?clamp(.12+.12*f.far,.13,.19):clamp(.20+.28*f.far,.20,.36);f.arc=clamp(.022+.16*f.far,.02,.085);f.fa=o.hy;if(abs(o.hy)>.6){const hx=I.x+B.X[0]*c+B.X[2]*s,hz=I.z-B.X[0]*s+B.X[2]*c;f.fr=wrap(f.yaw-f.dyaw-o.hy);f.r0=hypot(f.wx-hx,f.wz-hz);f.da=-o.hy+wrap(atan2(f.dx-hx,f.dz-hz)-atan2(f.wx-hx,f.wz-hz)+o.hy);f.dur=.24;f.arc=.05}else f.fa=0}}
   if(quick&&o.was==='move')for(const f of [a,b])if(f.t>=1&&f.lift>0&&f.lift<.03){f.lift=f.lift<.002?0:near(f.lift,0,30,dt)}
   for(const f of [a,b])if(f.t<1){f.t=min(1,f.t+dt/f.dur);const k=ss(f.t);if(f.fa){const hx=I.x+B.X[0]*c+B.X[2]*s,hz=I.z-B.X[0]*s+B.X[2]*c,a=atan2(f.dx-hx,f.dz-hz)-f.da*(1-k),r=mix(f.r0,hypot(f.dx-hx,f.dz-hz),k)+.05*sin(PI*k);f.wx=hx+r*sin(a);f.wz=hz+r*cos(a);f.yaw=f.dyaw+(f.fa+f.fr)*(1-k)}else{f.wx=mix(f.fx,f.dx,k);f.wz=mix(f.fz,f.dz,k);f.yaw=f.fy+wrap(f.dyaw-f.fy)*k}f.lift=f.h0*(1-k)+f.arc*sin(PI*f.t);f.heel=.30*sin(PI*min(1,f.t*1.4))*(1-f.t);if(f.t>=1){f.lift=0;f.heel=0;o.say('settle',f.wx,f.wz)}}}
  for(const q of [0,1]){const f=o.foot[q],i=oF[q],G=f.g;
   if(free){footGoal(C,q,G);o.orbit(B,G,o.hy);if(!f.free){f.free=true;if(o.lastFoot&&!o.first)o.carry(q,f,G)}f.wx=f.dx;f.wz=f.dz;f.yaw=f.dyaw;f.lift=0;f.t=1;o.slope(g,I,f.dx,f.dz,yaw,f,dt);G.p[1]+=f.gy;if(G.w>.5)o.tilt(f,G);o.finish(dt,B,q,f,G,.09)}
   else{f.free=false;const x=f.wx-I.x,z=f.wz-I.z,k=o.c1;k.set(C);k[i]=x*c-z*s;k[i+2]=x*s+z*c;k[i+3]=wrap(f.yaw-yaw);k[i+1]=C[i+1]+f.lift;f.hup=near(f.hup||0,clamp((f.lean||0)-C[i+4]-.56,0,.95),fresh?1e3:22,dt);k[i+4]=C[i+4]+f.heel+f.hup;footGoal(k,q,G);if(o.hy){const n=oK[q],a=cos(o.hy),b=sin(o.hy);G.k[0]+=k[n]*(a-1)+k[n+2]*b;G.k[2]+=k[n+2]*(a-1)-k[n]*b}if(fresh&&!o.first){conj(T,40,G.q,0);mul(T,44,f.q,0,T,40);if(T[47]<0)for(let n=44;n<48;n++)T[n]=-T[n];const s9=hypot(T[44],T[45],T[46]),a9=2*atan2(s9,T[47]),w9=s9>1e-6?a9/s9:0;for(let n=0;n<3;n++)f.qo[n]=T[44+n]*w9;f.ox=f.oy=f.oz=0}o.slope(g,I,f.wx,f.wz,f.yaw,f,dt);G.p[1]+=f.gy;o.tilt(f,G);if(hypot(...f.qo)>.002)o.finish(dt,B,q,f,G,.06)}
   lowest=min(lowest,f.gy)}
  const d=o.drop.to(lowest*.95,dt);B.hip[1]+=d;B.fk(0);const n=o.reach(B);if(n>0){B.hip[1]-=min(n,.2);B.fk(0)}o.toFeet(B)}
 // ---- a blow stands on the ground: no shoe sinks into it, none hangs just over it, the toes stay flat when the heel is up
 // ten points under each shoe, measured on the model: on the foot (heel, middle) and on the toes (ball, tip)
 plant(dt,I,g){const o=this,B=o.B,X=B.X,c=cos(o.yaw),s=sin(o.yaw),P=o.pl||(o.pl={h:0,f:[0,0],t:[0,0],g:[F(5),F(5)],r:F(4),was:false});if(!P.was){P.h=0;P.f.fill(0);P.t.fill(0)}P.was=true
  const low=(q,only)=>{const G=P.g[q];let m=9,at=-1;for(const p of SHOE){if(only&&!p[0])continue;const b=(q?FL:FR)+p[0],i=b*3;if(at!==p[0]){at=p[0];conj(PQ,0,BW,b*4);mul(PQ,0,B.G,b*4,PQ,0)}rot(PV,0,PQ,0,q?p[1]:-p[1],p[0]?.002-BASE[TR*3+1]:.002-ANK,p[2]);const h=X[i+1]+PV[1]-G[1]-(X[i]+PV[0]-G[0])*G[3]-(X[i+2]+PV[2]-G[2])*G[4];if(h<m)m=h}return m}
  for(const q of [0,1]){const G=P.g[q],i=(q?FL:FR)*3,x=X[i],z=X[i+2],wx=I.x+x*c+z*s,wz=I.z-x*s+z*c,h=.10,y=g(wx,wz)-I.y,sx=clamp((g(wx+h,wz)-g(wx-h,wz))/(2*h),-.6,.6),sz=clamp((g(wx,wz+h)-g(wx,wz-h))/(2*h),-.6,.6);G[0]=x;G[1]=abs(y)>.42?0:y;G[2]=z;G[3]=c*sx-s*sz;G[4]=s*sx+c*sz}
  const a=low(0),b=low(1),hi=max(a,b),lo=min(a,b);P.h=near(P.h,hi<0?-hi:lo>0?-lo*(1-ss((lo-.06)/.08)):0,28,dt);B.hip[1]+=P.h;B.fk(0)
  for(const q of [0,1]){const G=P.g[q],k=q?FL:FR,t=q?TL:TR,i=q?LL:LR,j=q?KL:KR,r=P.r;
   // the toes
   conj(PQ,0,BW,k*4);mul(PQ,0,B.G,k*4,PQ,0);rot(PV,0,PQ,0,0,0,1);const nose=Math.asin(clamp(PV[0]*G[3]+PV[2]*G[4]-PV[1],-1,1)),ball=low(q,true),touch=1-ss((ball-.02)/.05);P.t[q]=near(P.t[q],clamp(nose,0,1.0)*touch,30,dt)
   if(P.t[q]>.01){rot(PV,0,PQ,0,1,0,0);conj(T,60,BW,k*4);rot(V,8,T,60,1,0,0);spin(T,52,V[8],V[9],V[10],-P.t[q]);mul(T,56,T,52,RQ,t*4);slerp(B.L,t*4,B.L,t*4,T,56,min(1,P.t[q]*6)*touch);B.fk(t)}
   // the leg shortens until the lowest point touches; a shoe that hangs a finger's breadth over the ground comes down
   const e=low(q);P.f[q]=near(P.f[q],e>0?e*(1-ss((e-.03)/.05)):0,24,dt);const d=e<0?-e:-min(e,P.f[q]);if(abs(d)<.0008)continue
   for(let n=0;n<4;n++)r[n]=B.G[k*4+n];let ux=X[k*3]-X[i*3],uy=X[k*3+1]-X[i*3+1],uz=X[k*3+2]-X[i*3+2];const l=hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;let kx=X[j*3]-X[i*3],ky=X[j*3+1]-X[i*3+1],kz=X[j*3+2]-X[i*3+2];const v=kx*ux+ky*uy+kz*uz;kx-=v*ux;ky-=v*uy;kz-=v*uz;const n=hypot(kx,ky,kz);if(n<.012){rot(PV,0,PQ,0,0,0,1);kx+=PV[0]*.05;ky+=PV[1]*.05;kz+=PV[2]*.05}
   B.limb(i,X[k*3],X[k*3+1]+d,X[k*3+2],kx,ky,kz);B.set(k,r,0)}}
 // ---- looking: the eyes go first, the head follows, the chest helps when it is far to the side
 see(dt,I,B,w,level){if(this.skip.look)w=0;const o=this,c=cos(o.yaw+o.spinYaw),s=sin(o.yaw+o.spinYaw),hx=B.X[HED*3],hy=B.X[HED*3+1]+.075,hz=B.X[HED*3+2];o.lookT-=dt
  const rel=p=>{const x=p.x-I.x,z=p.z-I.z,a=x*c-z*s-hx,b=x*s+z*c-hz,h=p.y-I.y-(I.air||0)-hy;return [atan2(a,b),atan2(h,hypot(a,b)),hypot(a,b)]}
  if(o.lookT<0||o.look&&o.look.gone){o.lookT=rnd(1.3,3.8);let best=null,bs=.25*random()+.12;for(const p of I.see||[]){const [y,,d]=rel(p),k=(p.w||1)*(1.25-d/(p.far||9))*(abs(y)<1.5?1:abs(y)<2.1?.35:0)*(p===o.look?.6:1)*rnd(.75,1.2);if(k>bs){bs=k;best=p}}if(I.danger){best=I.danger;o.lookT=.4}if(best!==o.look&&random()<.5)o.wink();o.look=best;o.glance=best?[0,0]:random()<.42?[0,0]:[rnd(-.62,.62),rnd(-.10,.16)]}
  o.sacT=(o.sacT||0)-dt;if(o.sacT<0){o.sacT=rnd(.45,1.9);o.sac=random()<.3?[0,0]:[rnd(-.075,.075),rnd(-.05,.05)]}let ty=o.glance[0],tp=o.glance[1];if(o.look){const [y,p]=rel(o.look);if(abs(y)<2.2){ty=clamp(y,-1.35,1.35);tp=clamp(p,-.7,.75)}}if(o.gest&&o.gest.gaze){const G=o.gest.gaze;let i=0;while(i<G.length-2&&G[i+1][0]<=o.gt)i++;const u=ss((o.gt-G[i][0])/(G[i+1][0]-G[i][0]));ty=mix(G[i][1],G[i+1][1],u);tp=mix(G[i][2],G[i+1][2],u)}if(I.gaze){ty=I.gaze[0];tp=I.gaze[1]}
  if(o.mode==='move'){ty=clamp(ty,-.75,.75)}
  o.lw=near(o.lw||0,w,6,dt);const hyw=clamp(ty*.72,-1.0,1.0)*o.lw,hp=clamp(-tp*.62,-.5,.5)*o.lw;const y=o.headY.to(hyw,dt),p=o.headP.to(hp,dt)
  o.chin=near(o.chin||0,o.mode==='move'?-.15:o.mode==='air'?-.08:0,8,dt);o.lv=near(o.lv||0,level,10,dt);if(o.lv>.01){conj(T,40,BW,HED*4);mul(T,40,B.G,HED*4,T,40);T[44]=T[45]=T[46]=0;T[47]=1;slerp(T,48,T,40,T,44,o.lv);mul(T,52,T,48,BW,HED*4);unit(T,52);B.set(HED,T,52)}
  if(o.mode!=='act'&&o.mode!=='down'){B.turn(CHE,0,y*.16,0);B.turn(NEK,o.chin*.35+p*.35+o.kh.x*.3,y*.30,o.khr.x*.3);B.turn(HED,o.chin*.65+p*.65+o.kh.x*.4,y*.54,o.khr.x*.4)
   o.tip=near(o.tip||0,o.mode==='stand'&&!o.emote&&!o.gest&&o.guard.x<.1&&!o.skip.drift?o.leanTo:0,3.2,dt)
   // the head stays level: whatever the hips and the back do, it does not hang to one side by itself
   const free=o.mode==='stand'&&o.emote&&o.emote.id==='stretch'?.2:.92,rv=F9;conj(T,40,BW,HED*4);mul(T,40,B.G,HED*4,T,40);rot(rv,0,T,40,1,0,0);rot(rv,3,T,40,0,0,1);if(abs(rv[4])<.8){const a=Math.asin(clamp(rv[1],-1,1))*(1-min(1,abs(o.khr.x)*4+abs(o.kr.x)*4))*free-o.tip;if(abs(a)>.001){spin(T,44,rv[3],rv[4],rv[5],-a);B.pre(HED,T,44)}}}
  // eyes: what the head has not done yet
  const sq=o.sac&&o.mode==='stand'?o.sac:[0,0],ey=clamp((ty-y+sq[0])/.62,-1,1)*(w>.05?1:0),ep=clamp((tp+p+sq[1])/.42,-1,1)*(w>.05?1:0),jump=hypot(ey-o.eye[0],ep-o.eye[1]);if(jump>.5&&o.blink<=0&&random()<.25)o.wink();const q=jump>.25?34:16;o.eye[0]=near(o.eye[0],ey,q,dt);o.eye[1]=near(o.eye[1],ep,q,dt)}
 wink(){if(this.blink<=0)this.blink=.001}
 // ---- what his face says
 feelFace(dt,I,ex,tired){const o=this,M=o.mood,cls=CLASS[o.cls];let n=ex;if(I.face)n=I.face
  else if(o.skip.face)n='calm'
  else if(o.mode==='down')n=ex
  else if(M.pain>0)n='hurt'
  else if(M.shock>0)n='shock'
  else if(M.surprise>0&&!o.emote)n='surprise'
  else if(!n){if(I.danger)n=M.anger>.45?'angry':'grim';else if(tired)n='tired';else if(M.joy>.55)n='happy';else if(M.joy>.05||I.friend)n='smile';else if(M.sad>.05)n='sad';else if(o.exert>(o.mode==='move'?.75:.42)&&(o.mode==='move'||o.mode==='stand'))n='effort2';else if(o.mode==='air')n='curious';else if(o.stillT>38)n='tiredish';else n=o.look&&o.look.face||'calm'}
  if(n==='effort2')n=o.br&&o.br.p<.48?'tiredish':'calm';o.faceName=n;const f=FACE[n]||FACE.calm,k=n+o.cls;if(o.fk!==k){o.fk=k;o.fwant=face32(f,cls)}
  for(let i=0;i<32;i++)o.face[i]=near(o.face[i],o.fwant[i],FR8[i]*(n==='surprise'||n==='shock'||n==='hurt'?1.7:1),dt)
  o.blinkAt-=dt;if(o.blinkAt<0){o.wink();o.blinkAt=random()<.16?.24:rnd(2.1,5.4)*(tired?.6:1)}if(o.blink>0){o.blink+=dt/(tired?.26:.17);if(o.blink>=1)o.blink=0}const b=o.blink>0?(o.blink<.38?ss(o.blink/.38):1-ss((o.blink-.38)/.62)):0
  const w=o.fw;w.set(o.face);w[0]*=1-b;w[4]*=1-b;w[1]*=1-b*.5;w[5]*=1-b*.5;w[8]=o.eye[0]+(f.gx||0);w[9]=clamp(o.eye[1]+o.face[9],-1,1);const t=o.time;w[12]+=.05*sin(t*.9);w[16]+=.05*sin(t*.9+.7);w[13]+=.04*sin(t*.63)
  // the upper lid follows the eye, the brows follow the look up
  w[0]+=.05*w[9];w[4]+=.05*w[9];w[12]+=.22*max(0,w[9]);w[16]+=.22*max(0,w[9])
  if(I.talking){o.talk+=dt;const m=max(0,sin(o.talk*15)*.5+sin(o.talk*9.3)*.5);w[21]=max(w[21],.12+.42*m);w[25]=max(w[25],.5);w[26]=.5}
  if(w[31]>.02)w[31]=.02+(t*.35%1)*.96;if(o.lod>1&&o.lod<9){w[29]=min(w[29],.5)}}
 // ---- the sword: in the hand, on the back, or beside him on the grass
 // the back as the sword feels it: the chest, a little calmer than it is while he runs
 backAt(dt,B){const o=this;conj(T,40,BW,CHE*4);mul(T,40,B.G,CHE*4,T,40);if(!o.swS){o.swS=F(4);o.swS.set(T.subarray(40,44))}const e=1-exp(-(o.mode==='move'?3.2:14)*dt);slerp(o.swS,0,o.swS,0,T,40,e);o.swM=near(o.swM||0,o.mode==='move'?.72:0,6,dt);if(o.swM>.01)slerp(T,40,T,40,o.swS,0,o.swM);if(o.sword==='back'&&o.lod<2){const a=o.bx||(o.bx=new Spr(11,.30)),r=o.bz||(o.bz=new Spr(9.5,.30)),hv=((B.hip[1]-(o.hipWas===undefined?B.hip[1]:o.hipWas))/max(dt,.004));o.hipWas=B.hip[1];const lift=clamp((hv-(o.hvWas||0))/max(dt,.004),-30,30);o.hvWas=hv;a.to(clamp(-o.accel.x*.16-lift*.0011,-.055,.055),dt);r.to(clamp(-o.vyaw*.012-(o.weight.x||0)*.006,-.05,.05),dt);euler(T,44,a.x,0,r.x);mul(T,48,T,40,T,44);for(let k=40;k<44;k++)T[k]=T[k+8]}else o.hipWas=undefined;for(let k=0;k<4;k++)o.bk[k]=T[40+k]}
 // hand and sword on the way to the back. The sword has its own way; the hand is put on its handle (weapon socket + hand IK), the wrist keeps to what a wrist can do
 stow(dt,B){const o=this,t=o.sheath,K=STOW.at(t,o.tr),wi=o.first?1:ss(t/.34),w=clamp(K[15],0,1)*wi,L=B.L,S=o.st||(o.st=F(32)),X=B.X;o.stowOn=0;if(K[15]<.002)return
  for(let j=0;j<3;j++)for(let k=0;k<4;k++)S[j*4+k]=L[(AR+j)*4+k]
  // he takes the arm from where the last move left it, with the speed it had
  if(wi<1){const z=o.s0,go=.05*(1-exp(-t/.05))/o.s0dt;for(let j=0;j<12;j+=4)slerp(S,j,z,12+j,z,j,1+min(go,2.5))}
  // the sword in the hero's space
  const b=o.bk;rot(S,12,b,0,K[0]-BASE[CHE*3],K[1]-BASE[CHE*3+1],K[2]-BASE[CHE*3+2]);for(let k=0;k<3;k++)S[12+k]+=X[CHE*3+k]
  let ax=K[3],ay=K[4],az=K[5],ex=K[6],ey=K[7],ez=K[8],l=hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;const d=ax*ex+ay*ey+az*ez;ex-=d*ax;ey-=d*ay;ez-=d*az;l=hypot(ex,ey,ez)||1;ex/=l;ey/=l;ez/=l;basis(S,16,ex,ey,ez,ax,ay,az,ey*az-ez*ay,ez*ax-ex*az,ex*ay-ey*ax);mul(S,16,b,0,S,16)
  // the hand on the handle
  spin(S,20,0,1,0,K[12]);mul(S,24,S,16,S,20);mul(S,24,S,24,GRIPI,0);unit(S,24);rot(V,16,b,0,K[9],K[10],K[11]);const P=D.palm,keep=B.tw;B.tw=o.stowTw;B.lim=STOW.lim
  rot(V,20,S,24,P[0],P[1],P[2]);let x=S[12]-V[20],y=S[13]-V[21],z=S[14]-V[22]
  for(let n=0;n<3;n++){for(let k=AR*4;k<AR*4+12;k++)L[k]=RQ[k];B.fk(AR);const px=V[16],py=V[17],pz=V[18];B.limb(AR,x,y,z,px,py,pz);B.hand(HR,S,24,clamp(K[16],0,1),true);rot(V,20,B.G,HR*4,P[0],P[1],P[2]);const mx=S[12]-X[HR*3]-V[20],my=S[13]-X[HR*3+1]-V[21],mz=S[14]-X[HR*3+2]-V[22];if(hypot(mx,my,mz)<.0004)break;x+=mx;y+=my;z+=mz}
  o.stowTw=B.tw;B.tw=keep;B.lim=null
  if(w<.999){for(let j=0;j<3;j++)slerp(L,(AR+j)*4,S,j*4,L,(AR+j)*4,w);B.fk(AR);if(wi<1)B.turn(AR,-STOW.fore*sin(PI*Math.pow(wi,.6)),0,0)}{const R=o.real||(o.real=F(12));for(let k=0;k<12;k++)R[k]=L[AR*4+k]}o.stowOn=w;o.curl[0]=mix(o.curl[0],K[14],w);o.curl[1]=mix(o.curl[1],K[14],w)}
 holdSword(dt,B,I){const o=this,P=V,Q=T;let px,py,pz;
  if(o.sword==='hand'){rot(V,0,B.G,HR*4,D.palm[0],D.palm[1],D.palm[2]);px=B.X[HR*3]+V[0];py=B.X[HR*3+1]+V[1];pz=B.X[HR*3+2]+V[2];if(I.act&&I.blade){const z=o.lie||(o.lie=F(4));mul(T,40,B.G,HR*4,GRIP,0);conj(T,44,T,40);for(let k=0;k<4;k++)T[60+k]=I.blade[k];mul(z,0,T,44,T,60);if(z[3]<0)for(let k=0;k<4;k++)z[k]=-z[k];o.lieT=1}else{mul(T,60,B.G,HR*4,GRIP,0);if(o.lieT>0){o.lieT=max(0,o.lieT-(o.dtNow||.016)/.20);T[40]=T[41]=T[42]=0;T[43]=1;slerp(T,44,T,40,o.lie,0,ss(o.lieT));mul(T,40,T,60,T,44);for(let k=0;k<4;k++)T[60+k]=T[40+k];unit(T,60)}if(o.sheath>0){spin(T,40,0,1,0,-o.tr[12]);mul(T,60,T,60,T,40);const k=ss((o.stowOn-.90)/.10);if(k>0){slerp(T,60,T,60,o.st,16,k);px=mix(px,o.st[12],k);py=mix(py,o.st[13],k);pz=mix(pz,o.st[14],k)}const r=o.tr[17];if(r>0&&r<2*PI){const z=-.012*sin(r/2);rot(T,44,T,60,0,0,1);px+=T[44]*z;py+=T[45]*z;pz+=T[46]*z;spin(T,40,0,0,1,r);mul(T,60,T,60,T,40)}}}}
  else if(o.sword==='ground'){px=-.520;py=.045+(o.foot[0].gy||0);pz=-.330;basis(T,60,1,0,0,.10,.012,.995,0,1,0);{const l=1/hypot(T[60],T[61],T[62],T[63]);for(let k=60;k<64;k++)T[k]*=l}euler(T,60,PI/2,.10,0)}
  else{const b=o.bk;rot(V,0,b,0,D.back.p[0]-BASE[CHE*3],D.back.p[1]-BASE[CHE*3+1],D.back.p[2]-BASE[CHE*3+2]);px=B.X[CHE*3]+V[0];py=B.X[CHE*3+1]+V[1];pz=B.X[CHE*3+2]+V[2];const q=D.back.q;T[48]=q[0];T[49]=q[1];T[50]=q[2];T[51]=q[3];mul(T,60,b,0,T,48);if(o.flipped){T[52]=0;T[53]=1;T[54]=0;T[55]=0;mul(T,60,T,60,T,52)}}
  if(o.swTag!==o.sword){if(o.swTag){o.swO[0]=o.swP[0]-px;o.swO[1]=o.swP[1]-py;o.swO[2]=o.swP[2]-pz;conj(T,40,T,60);mul(T,44,o.swQ,0,T,40);if(T[47]<0)for(let k=44;k<48;k++)T[k]=-T[k];const s=hypot(T[44],T[45],T[46]),a=2*atan2(s,T[47]),f=s>1e-6?a/s:0;for(let k=0;k<3;k++)o.swA[k]=T[44+k]*f}o.swTag=o.sword;o.swH=I.act?.035:o.sword==='ground'?.12:.05}
  const e=exp(-1.3/(o.swH||.05)*dt);for(let k=0;k<3;k++){o.swO[k]*=e;o.swA[k]*=e}o.swP[0]=px+o.swO[0];o.swP[1]=py+o.swO[1];o.swP[2]=pz+o.swO[2];const a=hypot(...o.swA);if(a>.002){spin(T,40,o.swA[0]/a,o.swA[1]/a,o.swA[2]/a,a);mul(o.swQ,0,T,40,T,60)}else for(let k=0;k<4;k++)o.swQ[k]=T[60+k];unit(o.swQ,0)}
 // ---- a small packet for other players: 14 bytes, ten times a second is enough
 pack(I){const b=new Uint8Array(14),d=new DataView(b.buffer);b[0]=({stand:0,move:1,air:2,down:3,act:4}[this.mode]||0)|(this.sword==='hand'?16:0)|(I.hp<.3?32:0)|(this.sheath>0?64:0);b[1]=this.emote?1+EMOTES.indexOf(this.emote.id):this.gest?64+Object.keys(IDLE).indexOf(this.gest.id):0;d.setUint16(2,clamp((this.emote?this.et:this.gest?this.gt:0)*1000,0,65535));d.setUint8(4,clamp(this.pace*40,0,255));d.setInt16(5,wrap(this.yaw)*10000);b[7]=128+clamp((this.headY.x+this.eye[0]*.4)*80,-127,127);b[8]=128+clamp(-this.headP.x*160,-127,127);b[9]=Object.keys(FACE).indexOf(this.faceName)+1;d.setInt16(10,clamp((I.vy||0)*1000,-32000,32000));b[12]=clamp((I.air||0)*100,0,255);b[13]=Object.keys(CLASS).indexOf(this.cls);return b}
 unpack(b,I){const d=new DataView(b.buffer),m=b[0]&7;I.act=false;I.down=m===3;I.air=m===2?max(.01,b[12]/100):0;I.vy=d.getInt16(10)/1000;I.speed=m===1?b[4]/40:0;I.yaw=d.getInt16(5)/10000;I.hp=b[0]&32?.2:1;I.gaze=[(b[7]-128)/80,(b[8]-128)/160];I.face=Object.keys(FACE)[b[9]-1];this.cls=Object.keys(CLASS)[b[13]]||'sword'
  if((b[0]&16)&&this.sword==='back'&&!(b[0]&64)){this.sword='hand'}if(b[0]&16)this.armedT=1;else if(this.sword==='hand')this.armedT=0
  const t=d.getUint16(2)/1000;if(b[1]>0&&b[1]<64){const e=EMOTE[EMOTES[b[1]-1]];if(this.emote!==e){this.emote=e;this.et=t}else if(abs(this.et-t)>.25)this.et=t;else this.et+=(t-this.et)*.2;this.eloop=0}else if(this.emote)this.emote=null
  if(b[1]>=64){const e=IDLE[Object.keys(IDLE)[b[1]-64]];if(this.gest!==e){this.gest=e;this.gt=t}}else if(this.gest)this.gest=null;this.wait=9}
}
// where toe and heel are, seen from the ankle: V[8..10], V[11..13]
const HEELUP=.004,sole=(G,f)=>{conj(T,40,BW,f.i*4);mul(T,40,G.q,0,T,40);rot(V,8,T,40,BASE[f.t2*3]-BASE[f.i*3],BALL[1],BALL[2]);rot(V,11,T,40,0,-ANK,-.055)}
// ==== A SKILL DRAWN AS KEYS ==== the same channels as the gestures, the sword in his right hand from the first key to the last
class Strike{constructor(keys,over={}){this.e={keys};compile(this.e);this.end=this.e.end;this.base=pose({...STAND.sword,Rw:[1],Rc:[1,1],...over});this.c=F(CN);this.B=new Body();this.B.wmax=[0,0];this.g=[goal(),goal()];this.blade=F(4)}
 at(t){const {B,c,e,g}=this;keyed(e,clamp(t,0,this.end),this.base,c);if(this.fix)this.fix(clamp(t,0,this.end),c);torso(B,c);if(this.feet)this.feet(B,c);for(const q of [0,1]){footGoal(c,q,g[q]);legTo(B,q,g[q])}arm(B,c,AR,oR,true);arm(B,c,AL,oL,0);mul(this.blade,0,B.G,HR*4,GRIP,0);unit(this.blade,0)
  // the handle may lie across the palm: the sword points where the move wants it, up to what a grip allows
  {const d=at('Rd'),x=c[d],y=c[d+1],z=c[d+2],l=hypot(x,y,z);this.slip=0;if(l>.2){rot(V,16,this.blade,0,0,1,0);between(RL,0,V[16],V[17],V[18],x/l,y/l,z/l);const a=2*acos(clamp(RL[3],-1,1));this.slip=a;if(a>1e-4){const k=min(1,l)*(a<.80?a:.80+.14*Math.tanh((a-.80)/.14))/a;RL[4]=RL[5]=RL[6]=0;RL[7]=1;slerp(RL,8,RL,4,RL,0,k);mul(RL,12,RL,8,this.blade,0);for(let n=0;n<4;n++)this.blade[n]=RL[12+n];unit(this.blade,0)}}}
  if(this.tumble){const a=this.tumble(clamp(t,0,this.end));if(abs(a)>.001&&abs(a)<2*PI-.001){somersault(B,a);spin(RL,0,1,0,0,a);mul(this.blade,0,RL,0,this.blade,0);unit(this.blade,0)}}
  return this}
 get curl(){const c=this.c;return [c[oR+13],c[oR+14],c[oL+13],c[oL+14]]}}
const SW9=F(20),F9=F(6),o_snap=dt=>16,o_c=(v,m)=>clamp(v,-m,m)
return {J:{LR,LL,FR,FL,TR,TL},goal,footGoal,PALM:D.palm,Alive,Body,Strike,EMOTE,EMOTES,IDLE,FACE,CLASS,STAND,CH,R,face32,CLIP,BASE,AT}
}
