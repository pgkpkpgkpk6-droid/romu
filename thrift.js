// Phones only. A picture that is already on the graphics chip is not kept unpacked in memory as well: a large one
// takes 16-32 MB there, and a page that holds too much is closed by the phone. If the chip forgets its pictures
// (the phone was busy with something else), they are unpacked again from the same files.
(()=>{
const T=window.THREE;if(!T||!window.realmDoor)return
const D=Object.getOwnPropertyDescriptor(T.Texture.prototype,'needsUpdate');if(!D||!D.configurable||!D.set)return
const BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',kept=new Map(),told={n:0,mb:0},coming=new Set()
const large=i=>i instanceof HTMLImageElement&&i.naturalWidth*i.naturalHeight>=480000&&!i.src.startsWith('blob:')
// the renderer only looks whether a picture is complete when the chip does not have it: that is when it is unpacked again, off the main road
const pending=new WeakMap(),retired=new WeakMap()
function released(e){
 const t=e.target
 clearTimeout(pending.get(t));pending.delete(t);coming.delete(t)
 const src=kept.get(t)
 if(src){kept.delete(t);retired.set(t,src)}
 t.removeEventListener('dispose',released)
}
function back(t){const src=kept.get(t)||retired.get(t);if(!src||coming.has(t))return;retired.delete(t);kept.set(t,src);t.addEventListener("dispose",released);coming.add(t);const i=new Image(),put=()=>{if(!coming.delete(t))return;kept.delete(t);t.image=i;t.needsUpdate=true};i.onload=()=>i.decode?i.decode().then(put,put):put();i.onerror=()=>coming.delete(t);i.src=src}
function free(t){const i=t.image;t.onUpdate=null;if(!large(i))return
 clearTimeout(pending.get(t));t.addEventListener('dispose',released)
 pending.set(t,setTimeout(()=>{pending.delete(t);if(t.image!==i||!large(i))return;const w=i.naturalWidth,h=i.naturalHeight;kept.set(t,i.src);t.image={width:w,height:h,get complete(){back(t);return false}};i.onload=i.onerror=null;i.src=BLANK;told.n++;told.mb+=w*h*4/1048576},900))}
Object.defineProperty(T.Texture.prototype,'needsUpdate',{configurable:true,get:D.get,set(v){D.set.call(this,v);if(v===true&&!this.onUpdate&&large(this.image))this.onUpdate=free}})
window.realmThrift={told,watch(r){r.domElement.addEventListener('webglcontextrestored',()=>{for(const t of kept.keys())back(t)})}}
})()
