// Nine Realm • Three.js adaptation of CC0 Effekseer sample tracks.
// MAGICAL X SPIRAL Attack1 + tktk Vol.2 Sword1 / Sword2.
// Each tuple holds life, start offset, fade in, fade out (frames at 60 Hz).
function swordEffects(T,scene,software){
  const tracks={"ShockWave7": [15, 0, 5, 10], "Line4": [15, 5, 5, 10], "star": [15, 0, 0, 2], "impact2": [30, 0, 10, 10], "Particle02": [35, 0, 10, 20], "Line2": [20, 0, 0, 0], "Aura": [25, 0, 5, 10], "Line6": [15, 0, 0, 0]}
  const {sin,cos,PI,min,max}=Math, count=40, pool=[], loader=new T.TextureLoader()
  const maps={},tints=new Map()
  for(const name in tracks) maps[name]=loader.load('vfx/'+name+'.png')
  function slot(){
    const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((count+1)*6),3)
    const uv=new T.BufferAttribute(new Float32Array((count+1)*4),2),ix=[]
    for(let i=0;i<count;i++){const j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2)}
    geo.setIndex(ix);geo.setAttribute('position',pos);geo.setAttribute('uv',uv)
    const mat=new T.MeshBasicMaterial({side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false})
    const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=12;mesh.visible=false
    if(!software)scene.add(mesh)
    const item={mesh,mat,pos,uv,life:0};pool.push(item);return item
  }
  function emit(key,color,origin,shape,options={}){
    const [life,delay,fadeIn,fadeOut]=tracks[key]
    const q=pool.find(e=>e.life<=0)||(pool.length<30?slot():pool.reduce((a,b)=>a.life<b.life?a:b))
    Object.assign(q,{key,color,origin,shape,o:options,life,age:-delay-(options.delay||0),fadeIn,fadeOut,frames:life})
    q.mesh.visible=false;q.mat.map=maps[key];q.mat.color.setHex(color)
    const flat=shape==='flash'||shape==='jet'
    q.steps=flat?1:count
    q.mesh.geometry.setDrawRange(0,q.steps*6)
    for(let i=0;i<=q.steps;i++){
      const u=i/q.steps
      q.uv.setXY(i*2,u,1);q.uv.setXY(i*2+1,u,0)
    }
    q.uv.needsUpdate=true
  }
  function strike(name,index,x,y,z,yaw,radius){
    const base={x,y,z,yaw},heavy=name==='c3'||name==='leap',dir=(name==='c2'||(name==='leap'&&index===1))?-1:1
    if(name==='slam'||(name==='leap'&&index===1)){
      const R=name==='slam'?radius*.88:2.05
      emit('impact2',0x66dfff,base,'wall',{R,height:1.36})
      emit('Aura',0x699aff,base,'wall',{R:R*.76,height:1.85,delay:3})
      emit('ShockWave7',0x78edff,base,'wave',{R})
      emit('Particle02',0x378eff,base,'flash',{size:2.5,y:.32})
      for(let i=0;i<7;i++)emit('Line6',0xb8fbff,base,'flash',{size:1.8+i%3*.48,y:.72,side:sin(i*2.4)*1.55,delay:i%4})
      if(name==='slam')return
    }
    if(name==='dash'){
      for(let i=-2;i<=2;i++)emit('Line6',i===0?0xffffff:0x55cdff,base,'jet',{side:i*.22,y:.88+.33*sin(i*4),delay:Math.abs(i)*2})
    }
    const spin=name==='cyclone',final=spin&&index===4
    const style={R:spin?(final?2.78:1.95):heavy?1.87:1.55,dir,spin,tilt:spin?.19*sin(index*2):dir*(heavy?.51:.29),
      y:spin?.74+.2*(index%3):1.03,angle:spin?index*1.38:0,follow:spin||name==='dash'||name==='c3'}
    const hue=spin?0xaf7bff:heavy?0xffbd4e:0x42baff
    emit('ShockWave7',hue,base,'arc',style)
    emit('Line2',0xe3fbff,base,'edge',style)
    emit('Line4',0xb2faff,base,'arc',{...style,R:style.R*1.04})
    if(final)emit('Aura',0xc48bff,base,'wall',{R:3.25,height:1.25})
  }
  function blink(x,y,z,to,yaw){
    const from={x,y,z,yaw},end={...to,yaw}
    for(let i=-2;i<=2;i++){
      emit('Line6',i===0?0xf3ffff:0x42cfff,from,'jet',{side:i*.14,y:.96+.27*i,delay:Math.abs(i),to})
      emit('Line6',0x84ffff,end,'flash',{size:1.36-.18*Math.abs(i),side:i*.145,y:.82+.12*sin(i*3),delay:Math.abs(i)*2})
    }
    emit('star',0xb5ffff,end,'flash',{size:.64,y:1.29,side:.25,delay:2})
  }
  function impact(x,y,z,critical){
    const origin={x,y,z,yaw:0}
    emit('star',critical?0xffb540:0x95efff,origin,'flash',{size:critical?1.08:.56})
    if(critical)emit('Particle02',0xff760d,origin,'flash',{size:1.4})
  }
  function frame(dt,camera,bx,by,bz,hidden){
    for(const q of pool){
      if(q.life<=0)continue
      const {o,origin:b,shape,pos,frames}=q
      q.age+=dt*60;q.life=frames-q.age
      q.mesh.visible=!hidden&&q.age>=0&&q.life>0&&!!q.mat.map.image
      if(!q.mesh.visible)continue
      const t=q.age/frames,burst=1-(1-t)**3
      q.mat.opacity=(shape==="wall"?.76:1)*min(1,q.age/(q.fadeIn||1),q.life/(q.fadeOut||frames*.56))
      const x=o.follow?bx:b.x,y=o.follow?by:b.y,z=o.follow?bz:b.z
      const sx=sin(b.yaw),sz=cos(b.yaw)
      if(shape==='flash'||shape==='jet'){
        const e=camera.matrixWorld.elements
        for(let i=0;i<4;i++){
          const dx=(i>>1)-.5,dy=.5-(i%2)
          if(shape==='jet'){
            const along=o.to?(o.to.x-b.x)*sx+(o.to.z-b.z)*sz:(bx-b.x)*sx+(bz-b.z)*sz,dist=along*(dy+.5)+dy*(o.to?.48:2.8)
            pos.setXYZ(i,x+sx*dist+sz*o.side,y+o.y+dx*.46+(o.to?(o.to.y-b.y)*(dy+.5):0),z+sz*dist-sx*o.side)
          }else{
            const size=o.size*(.48+.66*burst),a=q.key==='star'?t*1.65:0
            const rx=(cos(a)*dx-sin(a)*dy)*size*(o.side!=null?.28:1),ry=(sin(a)*dx+cos(a)*dy)*size
            pos.setXYZ(i,x+e[0]*(rx+(o.side||0))+e[4]*ry,y+(o.y||0)+e[1]*rx+e[5]*ry,z+e[2]*(rx+(o.side||0))+e[6]*ry)
          }
        }
      }else{
        const radial=shape==='wall'||shape==='wave',edge=shape==='edge'
        for(let i=0;i<=count;i++){
          const u=i/count,v=(u-.5)*2
          const a=radial?2*PI*u+b.yaw:b.yaw+o.angle+o.dir*((o.spin?2.46:1.44)*v+(o.spin?4.5:1.4)*(t-.45))
          const peak=sin(u*PI)**.68
          for(let j=0;j<2;j++){
            let radius,h
            if(radial){
              radius=o.R*(.13+.87*burst)*(shape==='wave'?1-j*.44:1-j*.08)
              h=shape==='wave'?.13:.07+j*o.height*sin(PI*t)**.6
            }else{
              radius=o.R*(.74+.26*burst)*(1-(edge?(j-.5)*.25:j*.36)*peak)
              h=o.y+o.tilt*radius*sin(a-b.yaw)+(o.spin?.45*v:0)+peak*(edge?(.5-j)*.22:-j*.27)
            }
            pos.setXYZ(2*i+j,x+radius*sin(a),y+h,z+radius*cos(a))
          }
        }
      }
      pos.needsUpdate=true
    }
  }
  // Draw the same strips with projected vertices when WebGL is unavailable.
  const v=new T.Vector3(),points=new Float32Array((count+1)*4)
  function paint(c,w,h,camera){
    c.save();c.globalCompositeOperation='lighter'
    for(const q of pool){
      if(!q.mesh.visible)continue
      const id=q.key+q.color
      if(!tints.has(id)){
        const src=q.mat.map.image,img=document.createElement('canvas')
        img.width=src.width;img.height=src.height
        const ctx=img.getContext('2d');if(!ctx)continue
        ctx.drawImage(src,0,0);ctx.globalCompositeOperation='multiply'
        ctx.fillStyle='#'+q.mat.color.getHexString();ctx.fillRect(0,0,img.width,img.height)
        ctx.globalCompositeOperation='destination-in';ctx.drawImage(src,0,0);tints.set(id,img)
      }
      const img=tints.get(id),n=q.steps
      c.globalAlpha=q.mat.opacity
      for(let i=0;i<2*(n+1);i++){
        v.fromBufferAttribute(q.pos,i).project(camera)
        points[i*2]=Math.abs(v.z)>1?NaN:(1+v.x)*w*.5;points[i*2+1]=(1-v.y)*h*.5
      }
      for(let i=0;i<n;i++){
        const j=i*4,p=points
        if(!Number.isFinite(p[j]+p[j+2]+p[j+4]+p[j+6]))continue
        const ux=(p[j+4]+p[j+6]-p[j]-p[j+2])*.5,uy=(p[j+5]+p[j+7]-p[j+1]-p[j+3])*.5
        const vx=(p[j+2]+p[j+6]-p[j]-p[j+4])*.5,vy=(p[j+3]+p[j+7]-p[j+1]-p[j+5])*.5
        c.setTransform(ux,uy,vx,vy,p[j],p[j+1])
        c.drawImage(img,i*img.width/n,0,img.width/n,img.height,0,0,1,1)
      }
    }
    c.restore()
  }
  return {strike,impact,blink,frame,paint}
}
