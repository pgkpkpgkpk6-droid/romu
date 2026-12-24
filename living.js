// The living title picture: painted layers that move on their own. Bare WebGL, so it stands before the 3D engine has loaded.
// All places are in "dots" of the painting: 1500 dots = 1 m at 1 m from the eye, the eye looks at (865,1120) from 1.05 m up.
window.makeLiving=function(canvas,ART){
const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return null
const M=ART.meta,T={},P={};let ready=0,dead=false,raf=0,t0=0,W=0,H=0,cam=0
const V=`attribute vec2 a;uniform vec4 v;uniform vec4 m;uniform vec2 c;varying vec2 p,q;void main(){q=a;vec2 k=a-.5;p=c+vec2(m.x*k.x+m.y*k.y,m.z*k.x+m.w*k.y);gl_Position=vec4((p.x-v.x)*v.z*2.-1.,1.-(p.y-v.y)*v.w*2.,0.,1.);}`,F='precision highp float;varying vec2 p,q;uniform sampler2D x,y;uniform float t;'
const SUN=`float dap(vec2 p){float h=p.y-1120.;if(h<30.)return .5;float d=1575./h;vec2 k=vec2((p.x-865.)*d/1500.,d)*vec2(3.1,2.2)+vec2(sin(t*.37)*.10,cos(t*.29)*.07);float n=sin(k.x*1.9+sin(k.y*2.3+1.)*1.5)+sin(k.y*2.7+sin(k.x*1.6+2.)*1.6)+.55*sin(k.x*4.3-k.y*3.1+sin(k.y*4.7)*1.2)+.35*sin(k.x*8.7+k.y*6.9+sin(t*.6+k.x*3.)*.6);return mix(.5,smoothstep(-.35,1.15,n),smoothstep(30.,120.,h));}
 vec3 sun(vec3 c,float k){return c*mix(vec3(.80,.86,.97),vec3(1.05,1.02,.93),k)+vec3(.030,.024,.008)*k;}`
const SRC={
 sky:F+`void main(){float k=clamp((1060.-p.y)/1500.,0.,1.);vec3 a=vec3(.95,.985,.96),b=vec3(.72,.915,.985),c=vec3(.47,.79,.975),d=vec3(.23,.58,.93);vec3 o=mix(a,b,smoothstep(0.,.16,k));o=mix(o,c,smoothstep(.16,.42,k));o=mix(o,d,smoothstep(.42,1.,k));gl_FragColor=vec4(o,1.);}`,
 pic:F+`uniform vec4 r,r2;uniform vec4 z;void main(){vec4 o=texture2D(x,mix(r.xy,r.zw,q));if(z.y>0.)o=mix(o,texture2D(x,mix(r2.xy,r2.zw,q)),z.y);gl_FragColor=vec4(mix(o.rgb,o.a*vec3(.72,.88,1.),z.z),o.a)*z.x;}`,
 dark:F+`uniform vec4 z;void main(){float s=texture2D(x,q).r*z.x;gl_FragColor=vec4(1.-s*vec3(.5,.5,.26),1.);}`,
 // the town: leaves, pennants, lanterns and awnings swing, near ground slides against far roofs
 ground:F+SUN+`uniform vec4 b;uniform float g;void main(){vec2 s=vec2(g*(p.y-1120.)*.001873,0.);gl_FragColor=vec4(sun(texture2D(x,(p-s-b.xy)/b.zw).rgb,dap(p-s)),1.);}`,
 town:F+SUN+`uniform vec4 b;uniform float g;void main(){vec2 u=(p-b.xy)/b.zw;vec3 m=texture2D(y,vec2(u.x*.5,u.y)).rgb,n=texture2D(y,vec2(.5+u.x*.5,u.y)).rgb;vec2 o=m.r*vec2(sin(t*1.1+p.x*.013+p.y*.009)*3.6+sin(t*2.7+p.x*.05-p.y*.035)*1.5,cos(t*1.3+p.x*.017)*1.8+sin(t*3.1+p.y*.055)*1.1)*(.8+.4*sin(t*.4));
  o+=m.g*vec2(sin(t*2.3+p.x*.0105)*10.+sin(t*5.1+p.x*.031)*2.5,cos(t*2.3+p.x*.0105)*2.5)+m.b*vec2(sin(t*1.5+p.x*.02)*8.,0.)+n.r*vec2(sin(t*1.9+p.x*.03)*1.2,sin(t*2.5+p.x*.045)*3.4)+n.g*vec2(sin(t*7.+p.y*.35)*2.,sin(t*11.+p.x*.4)*3.)+vec2(g*n.b*1.6,0.);
  vec4 c=texture2D(x,(p-o-b.xy)/b.zw);c.rgb+=n.g*c.a*(.10+.12*sin(t*9.+p.y*.5+p.x*.2));float far=1.-smoothstep(.03,.46,n.b);c.rgb=mix(c.rgb,c.a*vec3(1.,.985,.90),far*.19);c.rgb=mix(c.rgb,sun(c.rgb,dap(p-vec2(g*n.b*1.6,0.))),smoothstep(.10,.30,n.b)*(1.-m.r)*(1.-smoothstep(1.12,1.4,854.2*n.b/max(p.y-1120.,1.))));gl_FragColor=c;}`,
 // painted people: pictures of a few steps, bent towards each other by maps that say where every dot goes next
 reel:F+`uniform vec4 b,e,g,A,B;uniform vec3 f;uniform vec2 l,o;uniform float n;
  vec2 w(vec2 u,float row,vec4 k){vec2 h=clamp((u-e.xy)/e.zw,2.6/e.zw,1.-2.6/e.zw),s=vec2(0.);for(int i=0;i<4;i++){if(float(i)>=n)break;float c=i==0?k.x:i==1?k.y:i==2?k.z:k.w;if(c!=0.)s+=(texture2D(y,vec2((float(i)+h.x)/n,(row+h.y)/g.z)).xy*255.-128.)/127.*c;}return s;}
  vec4 one(float i,float row,vec4 k){vec2 q=p-o,d=w(q,row,k);d=w(q-d,row,k);d=w(q-d,row,k);vec2 u=(q-d-b.xy)/b.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);u=clamp(u,.6/b.zw,1.-.6/b.zw);return texture2D(x,vec2((mod(i,g.x)+u.x)/g.x,(floor(i/g.x+.001)+u.y)/g.y));}
  void main(){vec4 a=one(f.x,l.x,A);if(f.z>.001)a=mix(a,one(f.y,l.y,B),smoothstep(.15,.85,f.z));gl_FragColor=a*g.w;}`,
 light:F+`uniform vec4 b;uniform vec2 z;void main(){vec3 o=texture2D(x,(p-b.xy)/b.zw).rgb*z.x;vec2 s=vec2(q.x+.12,(q.y+.02)*z.y);float an=atan(s.y,s.x),d=length(s)/z.y,a=.5+.5*sin(an*38.+1.3+sin(t*.17)*1.1),c=.5+.5*sin(an*17.+.4-t*.06);o+=vec3(1.,.90,.68)*((a*c*.26+.22)*exp(-d*1.65));gl_FragColor=vec4(o,1.);}`}
const make=(k,f)=>{const g=gl.createProgram();for(const [y,s] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(y);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(k+' '+gl.getShaderInfoLog(h));gl.attachShader(g,h)}gl.bindAttribLocation(g,0,'a');gl.linkProgram(g);const u={};for(let i=0,n=gl.getProgramParameter(g,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(g,i);u[a.name]=gl.getUniformLocation(g,a.name)}gl.useProgram(g);if(u.y)gl.uniform1i(u.y,1);P[k]={g,u}}
function build(){for(const k in SRC)make(k,SRC[k]);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND)}
const RAW={sway2:1,floor:1,m_body_m:1,m_head_m:1,m_arm_m:1,f_body_m:1,f_head_m:1,sway:1,glow:1,sh_p:1,sh_c:1}
function put(k,im){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!RAW[k]);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,RAW[k]?gl.NONE:gl.BROWSER_DEFAULT_WEBGL);const f=RAW[k]?gl.RGB:gl.RGBA;gl.texImage2D(gl.TEXTURE_2D,0,f,f,gl.UNSIGNED_BYTE,im);for(const [a,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);T[k]={x,w:im.naturalWidth,h:im.naturalHeight}}
// one picture after another: unpacked, handed to the graphics chip, and let go before the next one comes
const BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
async function bring(){build();for(const k in ART.img){const i=new Image();await new Promise((ok,no)=>{i.onload=ok;i.onerror=()=>no(Error('picture '+k));i.src=ART.img[k]});if(i.decode)await i.decode().catch(()=>{});if(dead)return;put(k,i);i.onload=i.onerror=null;i.src=BLANK}ready=1}
/* ---- drawing ---- */
let G=null,view=[0,0,1,1],now=0
const use=k=>{if(G!==P[k]){G=P[k];gl.useProgram(G.g);gl.uniform4f(G.u.v,view[0],view[1],1/view[2],1/view[3]);if(G.u.t)gl.uniform1f(G.u.t,now)}return G.u}
const bind=(a,b)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[a].x);if(b){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T[b].x);gl.activeTexture(gl.TEXTURE0)}}
const quad=(u,cx,cy,a,b,c,d)=>{gl.uniform4f(u.m,a,b,c,d);gl.uniform2f(u.c,cx,cy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
const over=()=>gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA),box=(u,x,y,w,h)=>quad(u,x+w/2,y+h/2,w,0,0,h)
// part of a sheet: r = [u0,v0,u1,v1]
function pic(k,x,y,w,h,o={}){const u=use('pic');bind(k);const r=o.r||[0,0,1,1],r2=o.r2||r;gl.uniform4f(u.r,...r);gl.uniform4f(u.r2,...r2);gl.uniform4f(u.z,o.a??1,o.mix||0,o.air||0,0);if(o.turn!==undefined||o.sx!==undefined){const c=Math.cos(o.turn||0),s=Math.sin(o.turn||0),q=o.sx??1;quad(u,x+w/2,y+h/2,c*w*q,-s*h,s*w*q,c*h)}else quad(u,x+w/2,y+h/2,o.flip?-w:w,0,0,h)}
const frac=v=>v-Math.floor(v),ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)}
const EYE=865,LINE=1120,F0=1500,UP=1.05,D=2.95
const CAT={x:-.045,z:.225,turn:.22,step:.271,speed:.42},PET=2.1,SIT=.36
const CLOUDS=[['cA',1.02,1300,1000,-330,-10,1,0,3.2],['cA',.86,1300,1000,1210,60,1,1,2.6],['cB',.62,1200,620,669,-330,.95,0,5.5],['cC',.60,1040,420,108,-520,.9,0,7],['cC',.62,1040,420,1287,-640,.9,1,6]]
const BALLOONS=[[1,980,-330,0],[2,560,150,.05],[3,1210,215,.05],[0,372,-150,0]],BIRDS=[[640,330,.42,0,9,13],[745,268,.36,0,9.6,11],[820,392,.30,0,8.6,12],[1090,150,.50,1,7.6,16],[1010,95,.36,1,8.3,15]]
const LEAVES=[...Array(16)].map((_,i)=>{const r=k=>frac(Math.sin(i*127.1+k*311.7)*43758.5453);return {x:r(1),y:r(2),n:16+26*r(3)*(i%8===0?1.7:1),v:26+30*r(4),d:34+26*r(5),w:.6+1.3*r(6),p:r(7)*6.28,k:i%6,s:r(8)<.5?-1:1}})
// the eyelids: open, half, shut, half
const lid=(t,gap,off)=>{const q=(t+off)%gap,r=((Math.floor((t+off)/gap)*7)%3)*.5+q;return r>.9&&r<.95?1:r>=.95&&r<1.04?2:r>=1.04&&r<1.10?1:0}
let walkFrom=2,arrive=4
// how far the cat still has to go at a moment
const left=t=>{const L=arrive-t,E=.9;return L<=0?0:CAT.speed*(L<E?.4*L+.6*L*L/(2*E):.7*E+(L-E))}
function plan(){const x=(view[0]-EYE)/F0*(D-CAT.z);walkFrom=Math.max(.9,(CAT.x-x+.46)/Math.cos(CAT.turn));arrive=walkFrom/CAT.speed+.27+.15}
function cat(t){const L=arrive-t;if(L>0){const r=left(t),x=CAT.x-r*Math.cos(CAT.turn),z=CAT.z-r*Math.sin(CAT.turn),d=D-z,f=Math.floor(frac(-r/CAT.step)*16+1e-6)%16;return {sheet:'cat_w',f,f2:f,mix:0,x:EYE+x*F0/d,y:LINE+UP*F0/d,k:(D-CAT.z)/d}}
 const s=-L,X={x:EYE+CAT.x*F0/(D-CAT.z),y:LINE+UP*F0/(D-CAT.z),k:1};if(s<SIT){const f=Math.min(3,Math.floor(s/SIT*4));return {sheet:'cat_w',f:16+f,f2:16+f,mix:0,...X}}
 const u=frac((s-SIT)/PET)*20,f=Math.floor(u)%20;return {sheet:'cat_p',f,f2:(f+1)%20,mix:u-Math.floor(u),pet:s-SIT,...X}}
// both keep their eyes on it: how far each head has turned, 0 first sight .. 1 at his hand
const soft=(f,t)=>{let s=0;for(let i=-3;i<=3;i++)s+=f(t+i*.075);return s/7},eyesM=t=>1-Math.pow(Math.min(1,left(t)/1.35),.75),eyesF=t=>{const r=left(t);return r>.8?Math.max(0,.5*(1.5-r)/.7):.5+.5*(.8-r)/.8}
const cell=f=>{const x=f%5,y=Math.floor(f/5);return [x/5+.0004,y/4+.0004,(x+1)/5-.0004,(y+1)/4-.0004]}
// k: which body part, at: place along its steps, w: weights of its other moves (wind, breath), dx,dy: moved as a whole, face: [sheet, box, picture, cover]
function reel(k,at,w,dx,dy,face){const u=use('reel'),m=M[k],c=m.box,n=m.n,i=Math.min(n-1,Math.floor(at)),f=n>1?at-i:0,j=Math.min(n-1,i+1),st=n>1?2:0,K=m.k,pic=m.pic||null,A=[0,0,0,0],B=[0,0,0,0];for(let q=0;q<w.length;q++)A[st+q]=B[st+q]=w[q]*K[st+q];if(st){A[0]=f*K[0];B[1]=(1-f)*K[1]}
 let b=c,F=[pic?pic[i]:i,pic?pic[j]:j,f],G=[m.cols,m.rows,n,1],L=[i,j];if(face){b=face[1];F=[face[2],0,0];G=[face[4],1,n,face[3]];const last=i===n-1;L=[n-1,0];if(!last)for(let q=0;q<4;q++)A[q]=B[q]}
 bind(face?face[0]:k,k+'_m');gl.uniform4f(u.b,b[0],b[1],b[2]-b[0],b[3]-b[1]);gl.uniform4f(u.e,c[0],c[1],c[2]-c[0],c[3]-c[1]);gl.uniform4f(u.g,...G);gl.uniform4f(u.A,...A);gl.uniform4f(u.B,...B);gl.uniform3f(u.f,...F);gl.uniform2f(u.l,...L);gl.uniform2f(u.o,dx,dy);gl.uniform1f(u.n,m.ch);const pad=face?8:n>1?(k==='m_arm'?70:24):16;box(u,b[0]-pad+dx,b[1]-pad+dy,b[2]-b[0]+pad*2,b[3]-b[1]+pad*2)}
function draw(t){if(!ready)return;now=t;G=null;gl.viewport(0,0,canvas.width,canvas.height);cam=Math.sin(t*.42)*9;const [vx,vy,vw,vh]=view;gl.disable(gl.BLEND);box(use('sky'),vx,vy,vw,vh);gl.enable(gl.BLEND);over()
 for(const [k,s,fw,fh,x,y,a,fl,v] of CLOUDS){const c=M[k],q=s/c[4],w=c[2]*q,h=c[3]*q,ox=fl?fw*s-(c[0]+c[2])*q:c[0]*q,span=Math.max(2700,vw+w+200),lo=Math.min(-900,vx-w-60);const X=lo+((x+ox+v*t-lo)%span+span)%span;pic(k,X,y+c[1]*q,w,h,{a,flip:fl})}
 for(const [i,x,y,air] of BALLOONS){const b=M.balloons[i],S=T.balloons;pic('balloons',x+Math.sin(t*.21+i*1.9)*13+cam*.03,y+Math.sin(t*.55+i*2.3)*9,b[2],b[3],{r:[b[0]/S.w,b[1]/S.h,(b[0]+b[2])/S.w,(b[1]+b[3])/S.h],turn:Math.sin(t*.47+i*1.3)*.022,air})}
 {const [n,w,h]=M.birds;BIRDS.forEach(([x,y,s,fl,f,v],i)=>{const span=2300,X=-250+(((x+250)+(fl?-1:1)*v*3.2*t)%span+span)%span,g=frac(t*f*.17+i*.37),glide=frac(t*.11+i*.29)<.35?.22+.04*Math.sin(t*3+i):g,j=Math.floor(glide*n)%n;pic('birds',X,y+Math.sin(t*.8+i*2)*14,w*s*2,h*s*2,{r:[j/n,0,(j+1)/n,1],flip:fl})})}
 if(vy+vh>M.street[3]){const u=use('ground'),b=M.floor;bind('floor');gl.uniform4f(u.b,b[0],b[1],b[2]-b[0],b[3]-b[1]);gl.uniform1f(u.g,cam);box(u,b[0],b[1],b[2]-b[0],b[3]-b[1])}
 for(const [k,z] of [['side','sway2'],['street','sway']]){if(k==='side'&&vx+vw<M.street[2]-14)continue;const u=use('town'),b=M[k];bind(k,z);gl.uniform4f(u.b,b[0],b[1],b[2]-b[0],b[3]-b[1]);gl.uniform1f(u.g,cam);box(u,b[0],b[1],b[2]-b[0],b[3]-b[1])}
 const c=cat(t),X0=EYE+CAT.x*F0/(D-CAT.z),Y0=LINE+UP*F0/(D-CAT.z),place=b=>[c.x+(b[0]-X0)*c.k+cam*c.k*D/(D-CAT.z),c.y+(b[1]-Y0)*c.k,(b[2]-b[0])*c.k,(b[3]-b[1])*c.k]
 gl.blendFunc(gl.ZERO,gl.SRC_COLOR);{const u=use('dark');gl.uniform4f(u.z,1,0,0,0);bind('sh_p');const b=M.sh_p;box(u,b[0]+cam,b[1],b[2]-b[0],b[3]-b[1]);bind('sh_c');box(u,...place(M.sh_c))}over()
 const ph=t*1.9,wa=.95+.35*Math.sin(t*.43)+.15*Math.sin(t*1.1),pet=c.pet,N=M.m_arm.b0,touch=arrive+SIT
 // she stands and looks on
 {const w=[Math.cos(ph)*wa,Math.sin(ph)*wa],br=.5-.5*Math.cos(t*1.35+1),h=M.f_head,q=soft(eyesF,t+.12),at=(h.n-1)*Math.min(1,q)-(pet!==undefined?.42*(.5-.5*Math.cos(pet*1.5)):0),dx=cam+br*h.breath[0],dy=br*h.breath[1];reel('f_body',0,[...w,br],cam,0);reel('f_head',at,w,dx,dy);const e=q>.995?lid(t,3.7,1.1):0;if(e)reel('f_head',at,w,dx,dy,['f_face',M.f_face,e-1,1,2])}
 // he calls it, then his hand goes from the forehead over the crown to the neck, again and again
 {const w=[Math.cos(ph+.8)*wa*1.9,Math.sin(ph+.8)*wa*1.9],br=.5-.5*Math.cos(t*1.7),h=M.m_head,q=soft(eyesM,t+.10),s=pet===undefined?0:pet,at=(h.n-1)*Math.min(1,q)-(pet!==undefined?.55*(.5-.5*Math.cos(2*Math.PI*pet/PET+.4))*ss(0,.5,pet):0),dx=cam+br*h.breath[0],dy=br*h.breath[1]
  reel('m_body',0,[w[0]*.6,w[1]*.6,br],cam,0);reel('m_head',at,w,dx,dy)
  if(q>.995){const v=s%(PET*3),a=.42,z=PET*1.18;let e=v<a||v>z?0:v<a+.09||v>z-.09?3:4;if(!e){const b=lid(t,4.3,2.9);if(b&&(v>z+.3))e=b}if(e)reel('m_head',at,w,dx,dy,['m_face',M.m_face,e-1,1,4])}
  const b=place(M.cat);pic(c.sheet,b[0],b[1],b[2],b[3],{r:cell(c.f),r2:cell(c.f2),mix:c.mix})
  const L=touch-t,call=1+Math.cos(2*Math.PI*1.75*(L-1.15))*ss(0,.4,t),k=pet!==undefined?N+frac(pet/PET)*(M.m_arm.n-1-N):L>1.15?call:2+(N-2)*ss(1.15,0,L);reel('m_arm',Math.min(k,M.m_arm.n-1),[br],cam,0)}
 for(const l of LEAVES){const w=vw+160,h=vh*.80,x=vx-80+((l.x*w+l.v*t)%w),y=vy+vh*.18+((l.y*h+l.d*t)%h),k=ss(0,60,y-vy-vh*.18)*ss(vy+vh*.98,vy+vh*.9,y)*ss(125,190,Math.hypot(x+l.n/2-600,y+l.n/2-800))*ss(95,150,Math.hypot(x+l.n/2-965,y+l.n/2-1120));if(k<.01)continue;pic('leaves',x+Math.sin(t*l.w+l.p)*26,y+Math.cos(t*l.w*1.3+l.p)*9,l.n,l.n,{r:[l.k/6,0,(l.k+1)/6,1],turn:l.p+t*l.w*l.s*.8,sx:.35+.65*Math.abs(Math.cos(t*l.w*1.6+l.p)),a:k*.95})}
 // leaves over us at the upper corners, and round lights out of focus
 {const k=Math.min(vw,vh*1.1),g=Math.sin(t*.43)*.5+Math.sin(t*1.07)*.22;for(const [n,side,s,dx,dy,a] of [['bough',1,.44,-.05,-.055,.020],['bough',-1,.36,-.03,-.075,.024],['near',1,.27,-.13,.10,.034],['near',-1,.30,-.15,.12,.030]]){const [w,h]=M[n],W1=k*s,H1=W1*h/w,X=side>0?vx+dx*k:vx+vw-dx*k-W1;pic(n,X+g*k*.004*side,vy+dy*k,W1,H1,{turn:g*a*side,sx:side})}
  for(let i=0;i<13;i++){const f=q=>frac(Math.sin(i*91.7+q*37.3)*4375.85),z=(26+64*f(1))*k/1180,x=vx+((f(2)+t*(.004+.006*f(3)))%1)*(vw+200)-100,y=vy+vh*(.10+.62*f(4))+Math.sin(t*(.2+.3*f(5))+i)*26;pic('orb',x-z/2,y-z/2,z,z,{a:(.07+.13*f(6))*(.6+.4*Math.sin(t*(.4+.5*f(7))+i*2))*ss(110,190,Math.hypot(x-625,y-800))*ss(110,190,Math.hypot(x-965,y-1120))})}}
 gl.blendFunc(gl.ONE,gl.ONE);{const u=use('light'),b=M.glow;bind('glow');gl.uniform4f(u.b,b[0],b[1],b[2]-b[0],b[3]-b[1]);gl.uniform2f(u.z,1/M.glowk,vh/vw);box(u,vx,vy,vw,vh)}}
/* ---- framing: which part of the painting fills the screen ---- */
let from=null,to=null,tv=0
const mixv=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
const api={view(r,ms=0,at=performance.now()){if(!ms||!to){to=from=r;view=r.slice();if(!t0||ms===-1)plan()}else{from=view.slice();to=r;tv=at;api.ms=ms}},
 size(w,h,dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)},
 at(t){if(!ready)return;draw(t)},plan,get arrive(){return arrive},get ready(){return !!ready},
 start(){if(dead||raf)return;t0=t0||performance.now();const loop=n=>{raf=dead?0:requestAnimationFrame(loop);if(to&&from!==to){const k=ss(0,1,(n-tv)/api.ms);view=mixv(from,to,k);if(k>=1)from=to}draw((n-t0)/1000)};raf=requestAnimationFrame(loop)},
 stop(){cancelAnimationFrame(raf);raf=0},end(){dead=true;ready=0;api.stop();for(const k in T){gl.deleteTexture(T[k].x);delete T[k]}for(const k in P){gl.deleteProgram(P[k].g);delete P[k]}canvas.width=canvas.height=1}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=0});canvas.addEventListener('webglcontextrestored',()=>{if(!dead)bring().catch(()=>{})})
api.load=bring();return api}
