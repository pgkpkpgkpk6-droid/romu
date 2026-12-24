// The hero's body. Model: made with Meshy from the owner's design; fitted for this game to the skeleton the old hero used,
// so that every sword move still works. The face is drawn live by the shader below (eyes, lids, brows, mouth, blush, tears) in place of the painted one;
// hair, hood, cape, coat and pouches hang on bones of their own that alive.js moves with springs.
const LIVING_FACE=`// The living face. Everything is measured in millimetres on the flat front of the face: x to his left, y up.
uniform vec4 fxA[8]; // 0 eye R: open, happy, squint, wide | 1 eye L | 2 gaze x,y, iris size, shine | 3 brow R: in, out, arc, slide | 4 brow L | 5 mouth: width, open, curve, round | 6 mouth: skew, teeth, tongue, y | 7 blush, tears, shade, sweat
float fLine(float d,float w,float px){return 1.-smoothstep(w-px,w+px,abs(d));}
float fHash(float n){return fract(sin(n*12.9898)*43758.5453);}
vec2 fBez(vec2 p,vec2 a,vec2 b,vec2 c){ // distance to a curve and the place along it
 vec2 best=vec2(1e3,0.),q=a;for(int i=1;i<=10;i++){float t=float(i)/10.;vec2 n=mix(mix(a,b,t),mix(b,c,t),t),d=n-q;float h=clamp(dot(p-q,d)/dot(d,d),0.,1.),l=length(p-q-d*h);if(l<best.x)best=vec2(l,(float(i)-1.+h)/10.);q=n;}return best;}
vec3 fEye(vec3 col,vec2 p,float side,vec4 E,vec4 G,vec4 X,float px){
 vec2 e=vec2(p.x*side-41.8,p.y-1516.5);if(abs(e.x)>30.||abs(e.y)>27.)return col;
 float t=e.x/20.,t2=t*t,o=E.x,arc=max(0.,1.-t2);
 // lids: the open shape, the shut line, and the happy arc
 float open=12.1+3.0*t-3.0*t2-.9*t2*t+E.w*3.2*arc,outer=15.4+3.4*t-3.6*t2+.2*t2*t+E.w*3.2*arc;
 float low=-14.2-.5*t+9.0*t2-3.4*t2*t+3.6*t2*t2-E.w*1.6*arc+E.z*6.4*arc+E.y*5.*arc;
 float shut=mix(-5.4-4.4*arc+2.4*t,-3.5+8.8*arc-1.6*t2,E.y),mid=mix(shut,.6,o);
 float turn=t>.42?sqrt(max(0.,1.-pow((t-.42)/.64,3.))):1.;
 float up0=mix(shut,open,o),bot0=mix(shut-.2,low,smoothstep(-.02,.34,o)),up=mid+(up0-mid)*turn,bot=mid+(bot0-mid)*turn;
 float thick=mix(1.35+1.25*smoothstep(-1.1,.7,t)*arc+.95*max(0.,t),outer-open,smoothstep(.15,1.,o));
 float edge=smoothstep(-1.13,-1.02,t)*(1.-smoothstep(1.04,1.06,t)),inside=smoothstep(-px,px,up-e.y)*smoothstep(-px,px,e.y-bot)*edge*smoothstep(.0,.03,o);
 // the white of the eye, shaded under the lid
 vec3 white=mix(vec3(.985,.968,.975),vec3(.72,.69,.82),smoothstep(7.5,-.5,up-e.y)*.75+.10*smoothstep(.55,1.05,t));
 // iris
 vec2 g=vec2(G.x*7.0,G.y*4.4);vec2 c=vec2(p.x-side*41.8,p.y-1516.6)-g;float s=G.z;vec2 q=c/vec2(11.5,14.4)/s;float r=length(q),a=atan(q.y,q.x),aa=px/11.;
 float ray=.5+.5*sin(a*23.+sin(a*7.)*2.);
 vec3 ir=mix(vec3(.055,.115,.31),vec3(.085,.20,.49),smoothstep(.55,-.35,q.y));
 ir=mix(ir,vec3(.13,.32,.70),(1.-smoothstep(.30,.80,length(q-vec2(0.,-.28))))*.60);
 float moon=(1.-smoothstep(.78-aa,.80+aa,r))*smoothstep(.50,.64,length((q-vec2(.02,.16))*vec2(1.02,.90))+.05*ray)*smoothstep(.02,-.34,q.y);
 ir=mix(ir,mix(vec3(.24,.55,.98),vec3(.64,.92,1.),smoothstep(-.25,-.85,q.y)),moon*.97);
 ir=mix(ir,vec3(.020,.045,.17),1.-smoothstep(.24,.42,length((q-vec2(0.,.02))*vec2(1.12,.86))));
 ir*=1.+.13*(ray-.5)*smoothstep(.35,.7,r);
 ir=mix(ir,vec3(.055,.055,.145),smoothstep(.80-aa,.86+aa,r));
 ir*=mix(1.,.42,smoothstep(8.,.5,up-e.y));
 vec3 ball=mix(white,ir,1.-smoothstep(1.-aa,1.+aa,r));
 // lights in the eye keep still while the iris turns
 vec2 l1=(c+g*.35-vec2(5.6,4.4)*s)/vec2(3.4,3.9),l2=(c+g*.35-vec2(-7.0,7.2)*s)/vec2(1.9,2.6),l3=(c-vec2(-3.4,-7.6)*s)/vec2(2.2,1.5);
 float shine=G.w;ball=mix(ball,vec3(1.),(1.-smoothstep(.86,1.10,length(l1)))*step(r,1.)*min(1.,shine));ball=mix(ball,vec3(.93,.96,1.),(1.-smoothstep(.75,1.15,length(l2)))*.86*step(r,1.)*min(1.,shine));ball=mix(ball,vec3(.85,.94,1.),(1.-smoothstep(.6,1.2,length(l3)))*.9*max(.50*min(1.,shine),shine-1.)*step(r,1.));
 // tears gather on the lower lid
 float wet=X.y*smoothstep(4.6,.6,e.y-bot-1.1*sin(e.x*.5));ball=mix(ball,vec3(.86,.95,1.),wet*.72);ball+=X.y*.25*fLine(e.y-bot-3.6-1.0*sin(e.x*.5),.32,px);
 col=mix(col,ball,inside);
 // lower lash line
 float lowL=fLine(e.y-bot+.35,.34+.42*smoothstep(.1,1.,t),px)*smoothstep(-.75,-.1,t)*(1.-smoothstep(1.0,1.08,t))*smoothstep(.10,.4,o);col=mix(col,vec3(.40,.25,.27),lowL*(.34+.50*smoothstep(.35,1.,t)));
 // upper lash: thick in the middle, folding down round the outer corner, with a small wing
 float top=up0+thick-2.6*smoothstep(1.02,1.30,t)*o,k=smoothstep(-px,px,top-e.y)*smoothstep(-px,px,e.y-up)*smoothstep(-1.02,-.80,t);
 float ground=mix(shut,-2.5+(t-.92)*56.,smoothstep(.1,1.,o));k*=mix(1.,smoothstep(-px,px,e.y-ground),smoothstep(.55,.75,t));
 float side_=smoothstep(.84,.94,t)*(1.-inside)*smoothstep(-px,px,mid-e.y+.01)*smoothstep(-px,px,e.y-ground)*smoothstep(-px,px,top-e.y)*smoothstep(.2,.7,o);k=max(k,side_);
 k*=1.-smoothstep(1.27,1.31,t);
 vec3 lash=mix(vec3(.115,.065,.085),vec3(.33,.19,.18),smoothstep(-.62,-1.05,t)*.8);lash=mix(lash,vec3(.20,.11,.13),smoothstep(.45,1.,(e.y-up)/max(thick,.1))*.6);
 col=mix(col,lash,k);
 // crease of the upper lid
 float cy=up+thick+mix(2.6,3.4,o)-.9*t2*step(0.,t);col=mix(col,vec3(.80,.60,.53),fLine(e.y-cy,.34,px)*smoothstep(-1.,-.55,t)*(1.-smoothstep(.45,.95,t))*.62*(1.-E.y*.6));
 return col;}
vec3 fBrow(vec3 col,vec2 p,float side,vec4 B,float px){
 vec2 e=vec2(p.x*side,p.y);if(e.x<8.||e.x>68.||abs(e.y-1540.)>30.)return col;
 vec2 a=vec2(20.5-B.w*3.4,1532.6+B.x*6.4),c=vec2(60.5-B.w*.8,1547.2+B.y*6.4-B.w*.5),b=vec2(39.,mix(a.y,c.y,.5)+2.4+B.z*5.);
 vec2 d=fBez(e,a,b,c);float w=mix(2.35,.95,smoothstep(.15,1.,d.y))*smoothstep(-.02,.10,d.y);
 float k=1.-smoothstep(w-px,w+px,d.x);col=mix(col,mix(vec3(.40,.365,.475),vec3(.47,.43,.54),smoothstep(-1.2,1.4,e.y-mix(a.y,c.y,d.y)-1.2)),k*.97);
 return mix(col,vec3(.36,.30,.38),fLine(d.x-w,.22,px)*.35*step(.03,d.y)*step(d.y,.97));}
vec3 fMouth(vec3 col,vec2 p,vec4 A,vec4 B,float px){
 vec2 m=vec2(p.x-B.x*3.,p.y-1455.6-B.w);float w=max(1.6,17.2*A.x*(1.-.62*A.w)),x=m.x/w;if(abs(x)>1.35||abs(m.y)>30.)return col;
 float x2=min(x*x,1.),bend=A.z*(6.4*x2-3.6)*(1.-.75*A.w)+B.x*x*1.6,gap=A.y*15.,rnd=A.w;
 float lens=pow(max(0.,1.-x2),mix(.62,.5,rnd)),top=bend+gap*mix(.12+.10*max(0.,-A.z),.5,rnd)*lens,bot=bend-gap*mix(.88,.5,rnd)*lens;
 float hole=smoothstep(-px,px,top-m.y)*smoothstep(-px,px,m.y-bot)*step(abs(x),1.)*smoothstep(.015,.07,A.y);
 vec3 in_=mix(vec3(.45,.115,.16),vec3(.27,.055,.10),smoothstep(bot+gap*.2,top,m.y));
 float ty=bot+gap*(.34+.10*B.z)+1.3*sin(x*3.1416+1.57)*B.z;in_=mix(in_,mix(vec3(.93,.45,.47),vec3(.80,.32,.37),smoothstep(ty-3.,ty,m.y)*.5),smoothstep(-px,px,ty-m.y)*B.z);
 float th=min(gap*.34,3.8)*B.y,te=smoothstep(-px,px,m.y-(top-th*(1.-.25*x2)));in_=mix(in_,vec3(.985,.97,.965)-vec3(.10,.10,.06)*smoothstep(.6,1.,abs(x)),te*step(.05,B.y));
 // clenched teeth fill the whole mouth, with a line between the rows
 float cl=smoothstep(1.2,1.6,B.y);in_=mix(in_,mix(vec3(.985,.965,.955),vec3(.70,.60,.63),max(fLine(m.y-(top+bot)*.5,.26,px),.55*fLine(abs(fract(x*2.5+.5)-.5)*w*.4,.14,px))),cl);
 col=mix(col,in_,hole);
 // the line of the lips
 float ln=min(abs(m.y-top),A.y>.02?abs(m.y-bot):1e3),soft=1.-smoothstep(.86,1.04,abs(x)),lw=mix(.98,.60,smoothstep(.02,.2,A.y))*mix(.62,1.12,smoothstep(.15,.9,abs(x)));
 vec3 ink=mix(vec3(.60,.44,.39),vec3(.42,.21,.22),smoothstep(.0,.25,A.y+abs(A.z)*.12));
 col=mix(col,ink,(1.-smoothstep(lw-px,lw+px,ln))*soft*.93);
 vec2 cr=vec2(abs(x)-1.,m.y-(A.z*2.8*(1.-.75*A.w)+B.x*x*1.6))*vec2(w,1.);col=mix(col,ink,(1.-smoothstep(.9,1.7,length(cr)))*.55*smoothstep(.15,.6,abs(A.z)));
 // light under the lower lip
 return mix(col,vec3(1.,.93,.87),fLine(m.y-bot+3.+gap*.05,.9,px+.5)*(1.-smoothstep(.3,.8,abs(x)))*.5);}
float fXA(vec2 p,float s,float px){vec2 q=p-vec2(s*49.,1488.);float u=q.x+q.y*.42,k=abs(fract(u/7.+.5)-.5)*7.;return (1.-smoothstep(.42-px*.5,.42+px,k))*step(abs(u),11.)*(1.-smoothstep(4.6,5.6,abs(q.y)));}
vec3 livingFace(vec3 base,vec3 rest){
 vec2 p=rest.xy*1000.;float px=clamp(.75*max(length(dFdx(p)),length(dFdy(p))),.03,1.6);vec3 col=base;
 float bl=0.;for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 c=(p-vec2(s*49.,1488.))/vec2(17.5,8.4);float d=dot(c,c);bl+=exp(-d*1.5);col=mix(col,vec3(.93,.44,.43),fXA(p,s,px)*fxA[7].x*smoothstep(.45,.9,fxA[7].x)*exp(-d*2.6)*.8);}
 col=mix(col,col*vec3(1.02,.70,.70),min(1.,bl)*fxA[7].x*.95);
 col*=1.-fxA[7].z*vec3(.20,.17,.06)*smoothstep(1500.,1552.,p.y);
 col=fMouth(col,p,fxA[5],fxA[6],px);
 col=fEye(col,p,-1.,fxA[0],fxA[2],fxA[7],px);col=fEye(col,p,1.,fxA[1],fxA[2],fxA[7],px);
 col=fBrow(col,p,-1.,fxA[3],px);col=fBrow(col,p,1.,fxA[4],px);
 // a tear running down each cheek, and a drop of sweat at the temple
 if(fxA[7].y>.55){float k=(fxA[7].y-.55)/.45;for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 q=vec2(p.x*s-46.5-.35*sin(p.y*.3),p.y);float w=2.1*smoothstep(1470.,1476.,q.y)*step(q.y,1503.)*k;float d=abs(q.x)-w;col=mix(col,vec3(.80,.92,1.),(1.-smoothstep(-px,px,d))*.62);col=mix(col,vec3(1.),fLine(q.x+.7,.3,px)*step(1476.,q.y)*step(q.y,1501.)*.8*k);}}
 if(fxA[7].w>.02){vec2 q=p-vec2(-58.,1500.-9.*fract(fxA[7].w));float d=length(q*vec2(1.,mix(1.,.55,step(0.,q.y))))-3.1*smoothstep(0.,.15,fract(fxA[7].w));col=mix(col,vec3(.74,.88,.99),(1.-smoothstep(-px,px,d))*.85);col=mix(col,vec3(1.),1.-smoothstep(.5,1.1,length(q-vec2(-.8,-.6))));}
 return col;}`
// How light falls on him: a clean edge between light and shade, folds and hollows taken from the detailed model, a shadow of his own, a band of light on the hair, a bright rim.
const SUNLIT=`uniform highp sampler2D sunMap;uniform mat4 sunM;uniform float sunK;
float sunFar(vec2 u){return dot(texture2D(sunMap,u),(255./256.)/vec4(16777216.,65536.,256.,1.));}
float sunOn(vec3 p,float lift){if(sunK<.5)return 1.;vec3 q=(sunM*vec4(p,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return 1.;
 float z=q.z-lift,s=0.;vec2 g=q.xy*1024.-.5,f=fract(g);g=(floor(g)+.5)/1024.;const float e=1./1024.;
 vec4 a=vec4(step(z,sunFar(g+vec2(-e,-e))),step(z,sunFar(g+vec2(0.,-e))),step(z,sunFar(g+vec2(e,-e))),step(z,sunFar(g+vec2(2.*e,-e))));
 vec4 b=vec4(step(z,sunFar(g+vec2(-e,0.))),step(z,sunFar(g)),step(z,sunFar(g+vec2(e,0.))),step(z,sunFar(g+vec2(2.*e,0.))));
 vec4 c=vec4(step(z,sunFar(g+vec2(-e,e))),step(z,sunFar(g+vec2(0.,e))),step(z,sunFar(g+vec2(e,e))),step(z,sunFar(g+vec2(2.*e,e))));
 vec4 d=vec4(step(z,sunFar(g+vec2(-e,2.*e))),step(z,sunFar(g+vec2(0.,2.*e))),step(z,sunFar(g+vec2(e,2.*e))),step(z,sunFar(g+vec2(2.*e,2.*e))));
 vec4 r=mix(a+b+c,b+c+d,f.y);return mix(r.x+r.y+r.z,r.y+r.z+r.w,f.x)/9.;}`
const LOOK=`varying vec3 vN,vW,vR,vL,vE,vC;varying vec4 vS;uniform vec3 lit,ra,rda,rdb,tA,tB;uniform vec3 rb_;uniform float hurt,grace,rk;
#ifdef RELIEF
uniform sampler2D relief;
vec3 bend(vec3 N,vec2 m){vec3 a=dFdx(vW),b=dFdy(vW);vec2 s=dFdx(vUv),t=dFdy(vUv);vec3 p=cross(b,N),q=cross(N,a),U=p*s.x+q*t.x,B=p*s.y+q*t.y;float d=max(dot(U,U),dot(B,B)),k=d==0.?0.:inversesqrt(d);return normalize(U*(m.x*k)+B*(m.y*k)+N*sqrt(max(.02,1.-dot(m,m))));}
#endif
// lines that run down a lock: soft noise along one coordinate, gone before it gets finer than a dot of the screen
float comb(float x,float w){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);float a=fract(sin(i*127.1)*43758.547),b=fract(sin((i+1.)*127.1)*43758.547);return mix(.5,mix(a,b,f),1.-smoothstep(.35,1.1,w));}
vec3 look(vec3 c,float bare){
 float L=dot(c,vec3(.30,.59,.11)),rb=c.r-c.b,hair=smoothstep(.05,.11,-rb)*smoothstep(.28,.42,L)*step(1.36,vR.y);hair=max(hair,smoothstep(1.478,1.496,vR.y)*smoothstep(.20,.36,L)*(1.-smoothstep(.02,.05,rb))*(1.-bare));
 float side=gl_FrontFacing?1.:-1.;vec3 V=normalize(vC-vW),n0=normalize(vN)*side,n=n0;float hollow=0.;
 #ifdef RELIEF
 {vec3 R=texture2D(relief,vUv).rgb;n=bend(n0,(R.xy-.50196)*2.*side*(1.-.55*hair));hollow=(1.-R.z)*(1.-.45*hair);}
 #endif
 float skin=max(bare,smoothstep(.035,.075,rb)*smoothstep(.62,.74,L)),dark=1.-smoothstep(.16,.36,L);
 // what he wears: navy cloth, leather and trim, metal
 float navy=dark*smoothstep(.035,-.005,rb),tan_=(1.-skin)*smoothstep(.025,.060,rb)*smoothstep(.17,.26,L)*smoothstep(.74,.62,L),metal=(1.-skin)*(1.-hair)*(1.-tan_)*smoothstep(.36,.46,L)*smoothstep(.86,.76,L)*smoothstep(.075,.045,abs(rb));
 // the face is one calm shape: it takes its light like an egg, not like a nose and two eyes
 float face=skin*smoothstep(1.405,1.425,vR.y)*smoothstep(-.02,.03,vR.z);
 vec3 egg=normalize(vec3(vR.x*.62,(vR.y-1.53)*.42,max(vR.z,.03)*1.));
 float d=mix(dot(n,lit),dot(egg,normalize(vL)),face);
 // the hair: its own colour from the crown to the tips, fine strands along every lock, one ring of light
 float ring=0.,strand=.5;
 #ifdef RELIEF
 if(hair>.01){vec3 q=vR-vec3(0.,1.548,-.012);float an=atan(q.x,q.z),far=length(q*vec3(1.,.92,1.)),x=an*(1.+.10*sin(q.y*19.+an*2.))+q.y*.55,w=min(fwidth(an),1.),A1=comb(x*11.,w*11.),A2=comb(x*29.+7.,w*29.),A3=comb(x*74.+3.,w*74.);strand=A1*.42+A2*.36+A3*.22;
  float tip=smoothstep(.105,.190,far)*.75+.35*smoothstep(.02,-.13,q.y);vec3 own=mix(vec3(.560,.548,.690),vec3(.750,.752,.868),clamp(tip,0.,1.));
  own*=.85+.31*strand;own=mix(own,vec3(.672,.664,.800)*clamp(L/.64,.55,1.25),.42);c=mix(c,own,hair);
  vec3 e=normalize(vE),k=normalize(q);float y=k.y+.05*(n.y-n0.y)-.27*e.y-(A1-.5)*.13-(A2-.5)*.075,m=abs(y-.44);ring=hair*smoothstep(.12,.50,dot(n0,V))*(smoothstep(.072,.026,m)*(.45+.55*A3)+.26*smoothstep(.045,.012,abs(y-.27))*A2);}
 #endif
 float seen=sunOn(vW+n0*.007,.0016);
 float t=mix(d*.5+.5,d*.5+.60,face)-hollow*.20+hair*(strand-.5)*.055,a=smoothstep(.50,.565,t);a=min(a,mix(smoothstep(.30,.72,seen),1.,max(face,hair*.6)));
 float deep=smoothstep(.20,.34,t),nv=max(0.,dot(n,V));
 float shy=0.,bang=0.;vec3 sh=c*mix(vec3(.50,.47,.66),vec3(.735,.72,.90),smoothstep(.18,.80,L));sh=mix(sh,c*vec3(.97,.872,.885),skin);sh=mix(sh,c*vec3(.655,.625,.820),hair);sh=mix(sh,c*vec3(.52,.49,.72)+vec3(.002,.002,.010),navy);sh=mix(sh,c*vec3(.60,.52,.58),tan_);
 {vec2 f=vR.xy*1000.;float s0=smoothstep(1524.,1562.,f.y)*(1.-smoothstep(34.,66.,abs(f.x))*.35),b1=exp(-dot((vec2(abs(f.x),f.y)-vec2(50.,1487.))/vec2(17.,8.),(vec2(abs(f.x),f.y)-vec2(50.,1487.))/vec2(17.,8.))*1.3),b2=exp(-dot((f-vec2(0.,1486.))/vec2(6.,4.5),(f-vec2(0.,1486.))/vec2(6.,4.5)));shy=face*(b1*.24+b2*.20);bang=face*s0*smoothstep(.02,.07,rb);}
 // eyes stay bright in the shade
 sh=mix(sh,c*vec3(.92,.91,.97),bare*(1.-smoothstep(.02,.07,rb)));
 vec3 hi=c*mix(vec3(1.10,1.07,1.03),vec3(1.0,.985,.975),smoothstep(.45,.85,L))*mix(mix(vec3(.90,.905,.955),vec3(.99,.95,.94),skin),vec3(1.),smoothstep(.565,.73,t))+dark*vec3(.030,.034,.066)*(.4+.9*smoothstep(.05,.95,d));hi=mix(hi,c*vec3(1.10,1.095,1.13),hair);{float pale=smoothstep(.68,.82,L)*(1.-hair);hi*=1.+pale*mix(.15,.045,skin);sh*=1.+pale*(1.-skin)*.06;}
 hi+=navy*vec3(.004,.005,.012)*smoothstep(.2,.95,d);hi=mix(hi,c*mix(vec3(1.10,1.04,.95),vec3(1.30,1.14,.84),smoothstep(1.00,1.08,vR.y)),tan_*.9);
 vec3 o=mix(sh*mix(.80,1.,max(deep,skin)),hi,a);
 o*=1.-bang*vec3(.045,.165,.150);o*=1.-shy*vec3(.0,.30,.27);
 // warm blood where light turns to shade on the skin
 o=mix(o,c*vec3(1.03,.80,.735),skin*(1.-bare*(1.-smoothstep(.02,.07,rb)))*4.*a*(1.-a)*.30);
 o*=1.-hollow*hollow*mix(vec3(.42,.42,.30),vec3(.16,.28,.24),skin);
 // cloth: a breath of light along the folds and where it turns away; leather a soft shine, metal a hard one
 {vec3 hv=normalize(lit+V);float nh=max(0.,dot(n,hv)),fold=dot(n-n0,lit);float sheen=smoothstep(.50,.98,1.-nv);o*=1.-navy*.42*clamp(-fold*2.4,0.,1.);o+=navy*(vec3(.110,.122,.185)*sheen*sheen*(.30+.70*a)+vec3(.23,.24,.32)*max(0.,fold-.05)*a+(1.-a*.6)*(vec3(.016,.019,.036)*smoothstep(-.3,.9,n.y)+vec3(.165,.175,.250)*max(0.,dot(n-n0,normalize(V*.8+vec3(0.,1.,0.)))-.03)));
  o+=tan_*(vec3(.34,.27,.17)*pow(nh,18.)*(.15+.85*a)+vec3(.060,.045,.024)*pow(1.-nv,2.));
  vec3 rf=reflect(-V,n);float s1=.5+.5*dot(rf,normalize(lit+vec3(0.,.35,0.)));vec3 me=c*mix(vec3(.56,.58,.70),vec3(1.18,1.17,1.15),smoothstep(.42,.66,s1))+vec3(.55,.55,.52)*smoothstep(.90,.965,s1)*(.35+.65*a);o=mix(o,me*mix(.80,1.,a),metal*.80);}
 // the band of light round the hair
 o+=ring*(.50+.50*a)*(c*.10+vec3(.205,.205,.215));
 // the rim: thin and bright towards the sky
 float fr=1.-max(0.,dot(n0,V)),up=.5+.5*dot(n0,normalize(lit+vec3(0.,.6,0.)));float sunny=smoothstep(.42,.80,up);o+=(c*.62+.06+navy*vec3(.170,.200,.290)+tan_*vec3(.10,.07,.03))*smoothstep(.50,.66,fr)*sunny*(.26+.50*a)*(1.-face*.85)*(1.-hair*.45);
 o*=mix(tA,tB,a);
 vec3 rl=vec3(0.);if(rk>.001){float f=fr*fr*(.35+.65*fr);rl=(ra*smoothstep(-.15,.75,dot(n0,rda))+rb_*smoothstep(-.15,.75,dot(n0,rdb)))*f*rk;}
 o+=vec3(1.,.76,.34)*grace*(.10+.42*smoothstep(-.2,1.,n0.y));o+=rl*(1.-.55*vS.w);return mix(o,vec3(1.,.42,.40),hurt);}`
// a breath lifts the ribs: a few millimetres outwards at the front of the chest, nothing is stretched or scaled
const RISE=' {vec3 q=(position-vec3(0.,1.170,.030))/vec3(.150,.130,.125);float w=exp(-dot(q,q)*1.25)*smoothstep(.160,.115,abs(position.x))*smoothstep(-.05,.03,position.z);transformed+=normal*(lung*.0072*w);}'
window.makeVanguard=function({T,data,bones,ids,light,drop=0,sun=null}){
const {sin,cos,min,max,abs,exp}=Math,V=T.Vector3,Q=T.Quaternion,raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const S=data.shared||(data.shared=(()=>{const n=data.n,qp=new Uint16Array(raw(data.p)),pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=qp[i*3]/32767.5-1;pos[i*3+1]=qp[i*3+1]/32767.5;pos[i*3+2]=qp[i*3+2]/32767.5-1}
const nr=new Int8Array(raw(data.nr)),n4=new Int8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)n4[i*4+k]=nr[i*3+k]
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(n4,4,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(raw(data.u)),2,true))
const pic=src=>new Promise(done=>{const t=new T.Texture(),im=new Image();t.flipY=false;t.anisotropy=4;im.onload=()=>{t.image=im;t.needsUpdate=true;done()};im.onerror=()=>done();im.src=src;pics.push(t)}),pics=[],ready=Promise.all([pic(data.skin),pic(data.face),pic(data.relief)])
return {g,pics,ready}})()),{g,pics,ready}=S
const lung={value:0},rk={value:0},ra={value:new T.Color()},rb={value:new T.Color()},rda={value:new V(1,.3,0)},rdb={value:new V(-1,.3,0)},lit={value:new V(-.5,.7,.5)},hurt={value:0},grace={value:0},tA={value:new V(1,1,1)},tB={value:new V(1,1,1)},fxA={value:new Float32Array([1,0,0,0,1,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1,0,.1,0,0,0,0,0,0,0,0,0])};if(light)lit.value.copy(light).normalize()
const sunU=sun||{sunMap:{value:null},sunM:{value:new T.Matrix4()},sunK:{value:0}}
const shade=sh=>{sh.uniforms.relief={value:pics[2]};for(const k in sunU)sh.uniforms[k]=sunU[k];sh.uniforms.lung=lung;sh.uniforms.rk=rk;sh.uniforms.ra=ra;sh.uniforms.rb_=rb;sh.uniforms.rda=rda;sh.uniforms.rdb=rdb;sh.uniforms.lit=lit;sh.uniforms.tA=tA;sh.uniforms.tB=tB;sh.uniforms.hurt=hurt;sh.uniforms.grace=grace;sh.uniforms.fxA=fxA
 // the jaw follows the mouth, the same on the face and on the neck beside it
 sh.vertexShader='varying vec3 vN,vW,vR,vL,vE,vC;varying vec4 vS;uniform vec3 lit;uniform float lung;uniform vec4 fxA[8];\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+RISE+' vR=position;{float chin=smoothstep(1.470,1.434,position.y)*smoothstep(1.404,1.424,position.y)*smoothstep(.03,.075,position.z);transformed.y-=chin*(fxA[5].y*.0085+max(0.,fxA[5].z)*.0008);transformed.z-=chin*fxA[5].y*.0018;}').replace('#include <skinning_vertex>','#include <skinning_vertex>\n mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;mat3 M=mat3(modelMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix);vN=M*normal;vS=vec4(M*vec3(0.,.16,.985),(1.-smoothstep(.040,.090,abs(position.x)))*smoothstep(1.408,1.440,position.y)*smoothstep(.02,.05,position.z));vW=(modelMatrix*vec4(transformed,1.)).xyz;vL=lit*M;vC=(modelMatrix*vec4(-(modelViewMatrix[3].xyz*mat3(modelViewMatrix))/dot(modelViewMatrix[0].xyz,modelViewMatrix[0].xyz),1.)).xyz;vE=(vC-vW)*M;')
 sh.fragmentShader=SUNLIT+LOOK+sh.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.rgb=look(diffuseColor.rgb,0.);\n#include <alphatest_fragment>')
 // vUv is declared by the first line of the original: ours has to come after it
 {const k='#include <common>';sh.fragmentShader=sh.fragmentShader.replace(SUNLIT+LOOK,'').replace(k,k+'\n#include <uv_pars_fragment>\n'+SUNLIT+LOOK).replace(/#include <uv_pars_fragment>(?![\s\S]*#include <uv_pars_fragment>)/,'')}}
const mat=(map,key)=>{const m=new T.MeshBasicMaterial({map,skinning:true,side:T.DoubleSide});m.extensions={derivatives:true};m.defines=key==='van-body'?{RELIEF:1}:{};m.onBeforeCompile=shade;m.customProgramCacheKey=()=>key;return m}
const skin=mat(pics[0],'van-body'),face=mat(pics[1],'van-face')
face.onBeforeCompile=sh=>{shade(sh);sh.fragmentShader=sh.fragmentShader.replace('look(diffuseColor.rgb,0.)','look(diffuseColor.rgb,bareSkin)')
 sh.vertexShader='varying vec3 rest;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rest=position;')
 sh.fragmentShader='varying vec3 rest;float bareSkin=0.;\n'+LIVING_FACE+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n {float bare=smoothstep(.02,.07,diffuseColor.r-diffuseColor.b);if(bare>.01)diffuseColor.rgb=mix(diffuseColor.rgb,livingFace(diffuseColor.rgb,rest),bare);bareSkin=bare;}')}
const model=new T.SkinnedMesh(g,[skin,face]);model.add(bones[32]);model.updateMatrixWorld(true)
// extra bones: they hang on the old ones and rest without a turn of their own
const old=ids.slice(),local=new Map();for(const [i,p,c] of data.bones){const b=new T.Bone(),host=bones[p];b.name='b'+i;b.position.copy(host.worldToLocal(new V(...c)));host.add(b);b.updateMatrixWorld(true);bones[i]=b;ids.push(i)}
if(!S.done){S.done=1;const at=[];ids.forEach((b,i)=>at[b]=i);const si=new Uint8Array(raw(data.si));for(let i=0;i<si.length;i++)si[i]=at[si[i]]||0
 g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(raw(data.sw)),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(raw(data.ix)),1));g.addGroup(0,data.body,0);g.addGroup(data.body,data.all-data.body,1)}
model.updateMatrixWorld(true);model.bind(new T.Skeleton(ids.map(i=>bones[i])));model.frustumCulled=false
// curl axes in the space of each hand
const hands=[[2,38,39,42],[8,40,41,43]].map(([h,a,b,c])=>{const inv=bones[h].getWorldQuaternion(new Q()).invert(),[along,palm,front]=data.axes[h].map(v=>new V(...v)),axis=new V().crossVectors(along,palm).normalize();return {h,a:bones[a],b:bones[b],c:bones[c],axis:axis.clone().applyQuaternion(inv),along:along.clone().applyQuaternion(inv),palm:palm.clone().applyQuaternion(inv),front:front.clone().applyQuaternion(inv),k:0}})
const qa=new Q(),qb=new Q()
// helper bones: each takes a share of the turn of its joint, so that a fold is spread over three bones instead of two.
// the shoulder one leaves out the twist of the arm, and never follows the arm closer to the body than the cape hangs
const help=(data.helpers||[]).map(([id,joint,k,swing])=>{const J=bones[joint],h={b:bones[id],J,back:J.quaternion.clone().invert(),k};if(swing){const kid=J.children.find(c=>c.isBone&&c.position.lengthSq()>1e-4),q=J.parent.getWorldQuaternion(new Q()).invert().multiply(model.getWorldQuaternion(new Q()));h.d0=kid.position.clone().applyQuaternion(J.quaternion).normalize();h.d=new V();h.out=new V(Math.sign(J.getWorldPosition(new V()).x-model.getWorldPosition(new V()).x)||1,0,0).applyQuaternion(q);h.min=swing===1?h.d0.dot(h.out)*.90:-2}return h})
function lend(){for(const h of help){const q=qa.copy(h.J.quaternion).multiply(h.back)
 if(h.d0){const d=h.d.copy(h.d0).applyQuaternion(q),o=d.dot(h.out);if(o<h.min){d.addScaledVector(h.out,-o).normalize().multiplyScalar(Math.sqrt(1-h.min*h.min)).addScaledVector(h.out,h.min)}q.setFromUnitVectors(h.d0,d)}
 else if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w)
 h.b.quaternion.set(0,0,0,1).slerp(q,h.k)}}
function curl(o,k,thumb){o.a.quaternion.setFromAxisAngle(o.axis,k*1.32);o.b.quaternion.setFromAxisAngle(o.axis,k*1.45);o.c.quaternion.setFromAxisAngle(o.axis,-thumb*.30).multiply(qa.setFromAxisAngle(o.along,thumb*.9*(o.h===8?1:-1))).multiply(qb.setFromAxisAngle(o.axis,thumb*.75))}
/* the sun's picture: how far every point of him is from the sun. The ground, the grass and he himself look into it to know what lies in shade */
const SPAN=1.28,DEEP=8,far=new T.WebGLRenderTarget(1024,1024,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false,stencilBuffer:false}),lens=new T.OrthographicCamera(-SPAN,SPAN,SPAN,-SPAN,0,DEEP),half=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
const dark=skinning=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,skinning,side:T.DoubleSide,blending:T.NoBlending}),cloth=dark(true),plain=dark(false),both=[cloth,cloth],mid=new V(),was=new T.Color(),kept=[]
lens.layers.set(9);model.layers.enable(9);sunU.sunMap.value=far.texture
function sunlight(r,things=[],on=true){
 const own=model.parent;if(!on||!own||!own.visible){sunU.sunK.value=0;return}
 bones[12].getWorldPosition(mid);mid.y-=.42;lens.position.copy(mid).addScaledVector(lit.value,DEEP*.4);lens.up.set(0,1,0);lens.lookAt(mid);lens.updateMatrixWorld(true);lens.updateProjectionMatrix()
 sunU.sunM.value.copy(half).multiply(lens.projectionMatrix).multiply(lens.matrixWorldInverse);sunU.sunK.value=0
 const target=r.getRenderTarget(),auto=r.autoClear,a=r.getClearAlpha();r.getClearColor(was);r.setRenderTarget(far);r.setClearColor(0xffffff,1);r.clear();r.autoClear=false
 const dress=model.material;model.material=both;r.render(model,lens);model.material=dress
 for(const o of things){if(!o||!o.visible)continue;o.traverse(m=>{if(m.isMesh&&m.name!=='ink'&&m.visible&&!Array.isArray(m.material)&&!m.material.transparent){kept.push(m,m.material);m.material=plain;m.layers.enable(9)}});r.render(o,lens);for(let i=0;i<kept.length;i+=2)kept[i].material=kept[i+1];kept.length=0}
 r.setRenderTarget(target);r.setClearColor(was,a);r.autoClear=auto;sunU.sunK.value=1}
/* the drawn line: the same body once more, a hair's breadth larger, seen from inside */
const wide={value:1.15},screen={value:new T.Vector2(1,1)}
const inkOf=(map,key)=>{const m=new T.MeshBasicMaterial({map,skinning:true,side:T.BackSide});m.customProgramCacheKey=()=>key;m.onBeforeCompile=sh=>{sh.uniforms.wide=wide;sh.uniforms.screen=screen;sh.uniforms.lung=lung;sh.uniforms.fxA=fxA
 sh.vertexShader='uniform float wide;uniform vec2 screen;uniform float lung;uniform vec4 fxA[8];varying float thin;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+RISE+' {float chin=smoothstep(1.470,1.434,position.y)*smoothstep(1.404,1.424,position.y)*smoothstep(.03,.075,position.z);transformed.y-=chin*(fxA[5].y*.0085+max(0.,fxA[5].z)*.0008);transformed.z-=chin*fxA[5].y*.0018;}').replace('#include <project_vertex>','#include <project_vertex>\n {mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;vec3 k=normalize(mat3(modelViewMatrix)*mat3(bindMatrixInverse)*mat3(sm)*mat3(bindMatrix)*normal);float far=max(.2,-mvPosition.z),px=2.*far/(projectionMatrix[1][1]*screen.y),w=min(wide*px,.0042+.0006*far);thin=w;mvPosition.xyz+=k*w;mvPosition.z-=.0012;gl_Position=projectionMatrix*mvPosition;}')
 sh.fragmentShader='varying float thin;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>','{vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.30,.59,.11)),skin=smoothstep(.035,.075,c.r-c.b)*smoothstep(.62,.74,L);diffuseColor.rgb=mix(c*c*vec3(.44,.36,.50)+vec3(.030,.022,.050),vec3(.50,.24,.23),skin);}\n#include <alphatest_fragment>')};return m}
const gi=new T.BufferGeometry();for(const k in g.attributes)gi.setAttribute(k,g.attributes[k]);gi.setIndex(g.index);gi.addGroup(0,data.body,0);gi.addGroup(data.body,(data.all-data.body)/2,1)
const ink=new T.SkinnedMesh(gi,[inkOf(pics[0],'van-ink'),inkOf(pics[1],'van-ink')]);ink.bind(model.skeleton,model.bindMatrix);ink.frustumCulled=false;ink.name='ink'
// the same line round a thing he carries or wears
function edge(mesh,color){const a=mesh.geometry,p=a.attributes.position,b=new T.BufferGeometry(),sum=new Map(),ix=a.index,n=new Float32Array(p.count*3),A=new V(),B=new V(),C=new V(),key=i=>Math.round(p.getX(i)*2e4)+','+Math.round(p.getY(i)*2e4)+','+Math.round(p.getZ(i)*2e4),keys=[];for(let i=0;i<p.count;i++){keys.push(key(i));sum.has(keys[i])||sum.set(keys[i],new V())}
 for(let i=0,m=ix?ix.count:p.count;i<m;i+=3){const q=[0,1,2].map(k=>ix?ix.getX(i+k):i+k);A.fromBufferAttribute(p,q[0]);B.fromBufferAttribute(p,q[1]).sub(A);C.fromBufferAttribute(p,q[2]).sub(A);B.cross(C);for(const k of q)sum.get(keys[k]).add(B)}
 for(const v of sum.values())v.normalize();for(let i=0;i<p.count;i++)sum.get(keys[i]).toArray(n,i*3);b.setAttribute('position',p);b.setAttribute('normal',new T.BufferAttribute(n,3));if(ix)b.setIndex(ix)
 const o=new T.Mesh(b,new T.ShaderMaterial({side:T.BackSide,uniforms:{wide,screen,ink:{value:new T.Color(color)}},vertexShader:'uniform float wide;uniform vec2 screen;void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 k=normalize(normalMatrix*normal);float far=max(.2,-v.z),px=2.*far/(projectionMatrix[1][1]*screen.y),w=min(wide*px,.0042+.0006*far);v.xyz+=k*w;v.z-=.0012;gl_Position=projectionMatrix*v;}',fragmentShader:'uniform vec3 ink;void main(){gl_FragColor=vec4(ink,1.);}'}));o.name='ink';o.frustumCulled=false;o.layers.mask=mesh.layers.mask;mesh.add(o);return o}
const armsRaw=[10,9,8,4,3,2,31,30,29,28,27,26,25,24].map(id=>({id,b:bones[id],q:new Q()}));let armsOn=false,hipRaw=0
return {model,ink,edge,sunlight,lit,wide,screen,tB,
 // the light of the hour and the place: a in his shade, b in the light
 tone(a,b){tA.value.copy(a);tB.value.copy(b)},
 geo:g,ready,hands,axes:data.axes,
 set grace(k){grace.value=k},
 // light from behind: strength, where from (world), colour, twice
 rim(k,da,ca,db,cb){rk.value=k;if(k>0){rda.value.copy(da);ra.value.copy(ca);rdb.value.copy(db);rb.value.copy(cb)}},
 set flash(on){hurt.value=on?.55:0},
 // everything alive.js worked out: the skeleton, the springs, the fingers, the face
 // during an attack only the roll of the arm bones is put right; what was there is handed back before the next frame of the attack is worked out
 arms(A,R){const L=A.B.L;for(const o of armsRaw){const i=R.indexOf(o.id);o.q.copy(o.b.quaternion);o.b.quaternion.set(L[i*4],L[i*4+1],L[i*4+2],L[i*4+3])}hipRaw=bones[32].position.y;bones[32].position.y=A.B.hip[1];armsOn=true},
 armsBack(){if(!armsOn)return;armsOn=false;bones[32].position.y=hipRaw;for(const o of armsRaw)o.b.quaternion.copy(o.q)},
 wear(A,R){armsOn=false;const L=A.B.L;for(let i=0;i<R.length;i++){const b=bones[R[i]];b.quaternion.set(L[i*4],L[i*4+1],L[i*4+2],L[i*4+3])}bones[32].position.set(A.B.hip[0],A.B.hip[1],A.B.hip[2])},
 frame(A){lend();for(const s of A.springs.s)bones[s.id].quaternion.set(s.q[0],s.q[1],s.q[2],s.q[3]);const c=A.curl;curl(hands[1],.10+.90*c[0],.06+.94*c[1]);curl(hands[0],.10+.90*c[2],.06+.94*c[3]);fxA.value.set(A.fw);lung.value=Math.min(1.7,A.lung||0)}}
}
