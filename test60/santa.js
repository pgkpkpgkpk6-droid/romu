// All measurements in bind-pose metres. Follow the original Head joint.
function fitSanta(T,head,model){
  const mount=new T.Group()
  mount.name='Winter cap'
  mount.matrixAutoUpdate=false
  mount.matrix.copy(head.matrixWorld).invert().multiply(model.matrixWorld)
  head.add(mount)
  const {cos,sin,PI}=Math,tau=2*PI
  function cloth(name,n,rows,sample,glow){
    const xyz=[],rgb=[],indices=[]
    for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
      const [x,y,z,r,g,b]=sample(tau*i/n,j,j/rows)
      xyz.push(x,y,z);rgb.push(r,g,b)
      if(j<rows){
        const a=j*n+i,b0=j*n+(i+1)%n
        indices.push(a,a+n,b0,b0,a+n,b0+n)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(indices);geo.computeVertexNormals()
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,emissive:glow,side:T.DoubleSide}))
    m.name=name;mount.add(m);return m
  }
  // Elliptical sections follow the fold and taper into the hanging tip.
  const sections=[
   [0,1.747,.20,.168,0],[0,1.798,.20,.171,0],[0,1.822,.185,.163,0],
   [.002,1.865,.16,.145,.04],[.009,1.907,.136,.123,.12],
   [.023,1.952,.113,.103,.29],[.052,1.991,.091,.086,.59],
   [.09,2.015,.076,.07,1.02],[.136,2.025,.063,.06,1.52],
   [.18,2.018,.053,.05,1.94],[.216,1.993,.043,.041,2.42],
   [.241,1.953,.032,.034,2.72],[.25,1.907,.021,.022,2.99],[.252,1.873,.005,.005,3.1]]
  cloth('Velvet',64,sections.length-1,(a,j,t)=>{
    const [x,y,w,d,turn]=sections[j],crease=sin(a*8+t*4)+.42*cos(a*13-t*7),f=1+.025*crease
    const side=w*f*cos(a),light=.89+.075*crease+.06*sin(a*3)+.07*t
    return [x+side*cos(turn),y-side*sin(turn),.009-.063*t*t+d*f*sin(a),light,.018+.025*t,.044+.037*t]
  },0x300106)
  cloth('Fleece',112,12,(a,j,t)=>{
    const b=tau*t-PI/2,tuft=.0026*cos(a*28)+.0014*sin(a*49+b*2)
    const r=.034*cos(b)+tuft,l=.96+.04*cos(a*28)-.11*(1-sin(b))
    return [(.186+r)*cos(a),1.763+.048*sin(b)+.013*sin(a)-.009*cos(a)+tuft,.008+(.155+r)*sin(a),l,l+.017,1.01]
  },0x37343a)
  const pom=cloth('Snow pom',48,26,(a,j,t)=>{
    const b=PI*(t-.5),f=sin(13*a+b*5)*cos(10*b)+.55*cos(19*a-12*b)
    const r=.068+.004*f*cos(b)+.002*cos(16*b),l=.955+.048*f
    return [r*cos(b)*cos(a),r*sin(b),r*cos(b)*sin(a),l,l,1.04]
  },0x35353a)
  pom.position.set(.252,1.864,-.054)
  const toggle=document.getElementById('face'),pic=document.getElementById('pic')
  let equipped=false
  try{equipped=localStorage.getItem('nine.santa2')==='on'}catch{}
  const portraits=[]
  function apply(){
    mount.visible=equipped
    toggle.setAttribute('aria-pressed',String(equipped))
    toggle.title=equipped?'ถอดหมวกซานต้า':'ใส่หมวกซานต้า'
    toggle.setAttribute('aria-label',toggle.title)
    pic.src=portraits[+equipped]
  }
  function portrait(render){
    for(const on of [false,true]){
      mount.visible=on;portraits[+on]=render(on)
    }
    apply()
    toggle.onclick=()=>{
      equipped=!equipped;apply()
      try{localStorage.setItem('nine.santa2',equipped?'on':'off')}catch{}
    }
  }
  return {portrait,get faces(){return portraits},update(time,run,hit){
    if(!mount.visible)return
    const swing=.006*sin(time*3)+run*.017*sin(time*12)+hit*.018*sin(time*17)
    pom.position.set(.252+swing*.5,1.864+swing*.53,-.054+swing)
  }}
}
