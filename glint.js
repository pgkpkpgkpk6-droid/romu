/* The light round a refined blade: from +4 a breath of it, from +7 it shines and stars run along the edge, at +10 it burns with a cold fire.
   One sheet along the blade, always turned to the eye. window.makeGlint({T}) -> {of(sword) -> {set(lv)}, frame(dt)} */
window.makeGlint=function({T}){
const time={value:0},g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3])
const TIER=[[4,.085,.42,[.55,.80,1],[.90,.97,1]],[7,.125,.80,[.16,.55,1],[.80,.95,1]],[10,.185,1.05,[.10,.42,1],[1,.90,.62]]]
const make=()=>{const U={time,y0:{value:.1},y1:{value:1.2},wide:{value:.1},power:{value:0},burn:{value:0},A:{value:new T.Vector3()},B:{value:new T.Vector3()}}
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`varying vec2 p;varying float L;uniform float y0,y1,wide;void main(){vec3 a=(modelMatrix*vec4(0.,y0,0.,1.)).xyz,b=(modelMatrix*vec4(0.,y1,0.,1.)).xyz,x=b-a;L=length(x);float k=length(modelMatrix[0].xyz);x/=max(L,.001);p=vec2(position.x,position.y);float along=mix(-wide*k*.8,L+wide*k*1.1,position.y);vec3 q=a+x*along,e=normalize(cameraPosition-q),s=normalize(cross(x,e));p.y=along;q+=s*position.x*wide*k*2.+e*.012;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
 fragmentShader:`varying vec2 p;varying float L;uniform float time,power,burn,wide;uniform vec3 A,B;
float h(vec2 a){return fract(sin(dot(a,vec2(12.989,78.233)))*43758.545);}float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){float x=abs(p.x),y=p.y/L,t=time,taper=mix(1.,.45,smoothstep(.72,1.02,y)),w=n(vec2(p.x*2.2+3.,p.y*7.-t*2.1))*.6+n(vec2(p.x*5.,p.y*15.-t*3.6))*.4;
 float ends=smoothstep(-.10,.03,p.y)*smoothstep(L+.13,L-.10,p.y),r=x/taper,soft=pow(max(0.,1.-r),2.4),lick=smoothstep(.55+.35*w,.12,r-.42*w*burn)*mix(.35,1.,w);
 float a=(soft*(.55+.45*w)+lick*.55*burn)*ends*power,core=smoothstep(.34,.0,r)*ends*power;
 // stars that run along the edge
 float s=0.;for(int i=0;i<3;i++){float k=float(i),u=fract(t*(.23+.07*k)+k*.37),q=mix(.02,L,u);vec2 d=vec2((p.x-(h(vec2(k,floor(t*(.23+.07*k)+k*.37)))-.5)*.7)*wide*2.,p.y-q);float z=.020+.012*k,f=sin(u*3.1416);d=abs(d)/z;s+=f*max(0.,1.-(d.x*d.y*3.+max(d.x,d.y)*.42));}
 s*=step(.6,power)*ends;vec3 c=mix(A,B,clamp(core*.8+w*w*.3,0.,1.))*a*1.1+B*core*.18+vec3(1.)*min(s,1.4)*.85;gl_FragColor=vec4(c,a*.22);}`}));m.frustumCulled=false;m.renderOrder=4;m.visible=false;m.name='glint';return {m,U}}
const all=[]
return {time,frame(dt){time.value+=dt},of(sword,y0,y1){const {m,U}=make();U.y0.value=y0;U.y1.value=y1;sword.add(m);all.push(m);let lv=-1;return {m,set(v){if(v===lv)return;lv=v;let q=null;for(const t of TIER)if(v>=t[0])q=t;m.visible=!!q;if(!q)return;U.wide.value=q[1]+(v===9?.018:v===8?.010:v===6?.012:v===5?.006:0);U.power.value=q[2]*(1+.08*((v-q[0])%3));U.burn.value=v>=10?1:v>=7?.28:0;U.A.value.set(...q[3]);U.B.value.set(...q[4])},get lv(){return lv}}}}}
