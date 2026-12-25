/* The things of the forge that move: made once from forge.data.js, coloured point by point. window.forgeThings(T, wrap) -> {make(name), tone(a,b,dir), glow(world,k), heat} */
window.forgeThings=function({T,data=window.FORGEKIT,wrap}){
const V=T.Vector3,U={tA:{value:new V(1,1,1)},tB:{value:new V(1,1,1)},lit:{value:new V(-.5,.7,.5)},fireAt:{value:new V()},fire:{value:0},hot:{value:1}},geo={}
const mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`attribute vec4 hue;varying vec3 vN,vW,vC;varying vec4 k;void main(){k=hue;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vC=cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`varying vec3 vN,vW,vC;varying vec4 k;uniform vec3 tA,tB,lit,fireAt;uniform float fire,hot;
void main(){
#include <clipping_planes_fragment>
 vec3 c=k.rgb,V=normalize(vC-vW),n=normalize(vN);if(dot(n,V)<0.)n=-n;float L=dot(c,vec3(.3,.59,.11)),cool=smoothstep(.02,-.04,c.r-c.b),brass=smoothstep(.20,.34,c.r-c.b)*smoothstep(.45,.6,L);
 float d=dot(n,lit)*.5+.5,a=smoothstep(.44,.64,d),nh=max(0.,dot(n,normalize(lit+V))),nv=max(0.,dot(n,V)),metal=max(cool*smoothstep(.22,.5,L),brass);
 vec3 o=mix(c*vec3(.60,.55,.70),c*1.06,a);vec3 r=reflect(-V,n);o+=metal*(c*.55*smoothstep(.0,.9,r.y)+vec3(.40,.40,.44)*pow(nh,26.)+c*.18*pow(1.-nv,3.));o+=(1.-metal)*(c*.30+.03)*pow(nh,14.)*(.3+.7*a);o*=mix(tA,tB,a);
 vec3 q=fireAt-vW;float l=length(q),w=max(0.,dot(n,q/max(l,.01))*.7+.3);o+=(c+.10*metal)*vec3(1.5,.68,.22)*fire*w*w/(1.+l*l*2.2);
 vec3 g=c*(.70+.38*hot)+c*c*.16*hot;o=mix(o,mix(c*.42*mix(tA,tB,a),g,hot),k.a);gl_FragColor=vec4(o,1.);}`})
if(wrap)wrap(mat)
const make=k=>{const o=data[k],g=geo[k]||=(()=>{const g=new T.BufferGeometry(),n=o.p.length/3,h=new Float32Array(n*4);for(let i=0;i<n;i++){h[i*4]=o.c[i*3];h[i*4+1]=o.c[i*3+1];h[i*4+2]=o.c[i*3+2];h[i*4+3]=o.g[i]}g.setAttribute('position',new T.BufferAttribute(new Float32Array(o.p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(o.n),3));g.setAttribute('hue',new T.BufferAttribute(h,4));g.setIndex(o.i);return g})();const m=new T.Mesh(g,mat);m.name=k;m.frustumCulled=false;return m}
return {make,mat,U,tone(a,b,d){U.tA.value.copy(a);U.tB.value.copy(b);U.lit.value.copy(d)}}}
