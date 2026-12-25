/* A page that finds out what a picture of the game costs on this very phone, thing by thing. Not part of the game: it lies at a trial address only.
   Every line: draw the same picture several times, wait until the chip has finished each one, and take the time. */
(()=>{
const wait=ms=>new Promise(k=>setTimeout(k,ms)),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
document.head.append(el('style',{textContent:`#dg{position:fixed;inset:0;z-index:99999;font:500 12px/1.32 NineUI,system-ui,sans-serif;color:#eaf4ff;pointer-events:none}#dg.end{background:#061226f7;pointer-events:auto;overflow:auto;-webkit-overflow-scrolling:touch;padding:8px max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left))}#dgT{position:absolute;left:50%;top:12px;transform:translateX(-50%);padding:9px 18px;border-radius:20px;background:#061226e6;font:600 15px/1.3 NineUI,system-ui,sans-serif;text-align:center;white-space:nowrap}#dg.end #dgT{position:static;transform:none;background:none;padding:0 0 4px;white-space:normal;font-size:14px}
#dgL{columns:3;column-gap:16px;margin:0}#dgL div{break-inside:avoid;display:flex;gap:6px;border-bottom:1px solid #ffffff1c}#dgL b{font-weight:600;color:#9fd4ff;width:100%}#dgL span{flex:1;white-space:nowrap;overflow:hidden}#dgL i{font-style:normal;font-variant-numeric:tabular-nums;min-width:34px;text-align:right}#dgL i+i{color:#9fb8d6}#dgB{position:static;display:block;width:auto;height:auto;aspect-ratio:auto;margin:8px auto 2px;padding:9px 26px;border:0;border-radius:12px;background:#2a6fd6;color:#fff;font:600 15px/1.3 NineUI,system-ui,sans-serif;box-shadow:none}`}))
const T_=el('div',{id:'dgT',textContent:'กำลังเปิดเกมเพื่อวัด รอสักครู่…'}),L_=el('div',{id:'dgL'}),box=el('div',{id:'dg'},T_);document.body.append(box)
const say=t=>{T_.textContent=t},rows=[];const head=t=>rows.push([t]),row=(n,a,b)=>rows.push([n,a,b])
async function run(){
 for(;;){await wait(300);if(window.__e&&document.body.classList.contains('vista')&&document.getElementById('hint').textContent==='')break}
 await wait(700);__e('switchView(false)');for(const k of ['door','gate']){const e=document.getElementById(k);if(e)e.hidden=true}document.body.classList.remove('gated')
 for(let i=0;i<80;i++){await wait(250);if(!document.body.classList.contains('vista')&&!document.body.classList.contains('loading'))break}
 const r=__e('r'),s=__e('s'),cam=__e('cam'),S=__g.S,P=__g.P,H=__e('H'),gl=r.getContext(),px=new Uint8Array(4),CB=__g.CB,T=THREE
 const put=(x,z,yaw)=>{P.x=x;P.z=z;P.vx=P.vz=0;P.y=H(x,z);P.yaw=Math.PI+yaw;window.__yw=yaw;__e('yaw=window.__yw')}
 const live=async ms=>{window.realmRenew={look(){},open(){},busy:false};await wait(ms)},still=async()=>{window.realmRenew={look(){},open(){},busy:true};await wait(120)}
 const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px),size=k=>{r.setPixelRatio(k);r.setSize(innerWidth,innerHeight)}
 // [ms for a picture, of it the time in which the orders are written]
 const FAST=location.hash==='#fast',cost=(f,n=9)=>{if(FAST)n=1;f();if(!FAST)f();sync();let c=0;const t=performance.now();for(let i=0;i<n;i++){const a=performance.now();f();c+=performance.now()-a;sync()}return [(performance.now()-t)/n,c/n]}
 const pic=()=>r.render(s,cam);let step_=0;const N=46
 const take=async(name,f=pic,n)=>{say('กำลังวัด '+(++step_)+'/'+N+'  อย่าเพิ่งสลับแอปนะครับ');await wait(30);const [a,c]=cost(f,n);row(name,a,c);return a}
 // everything that is drawn now, sorted by what it is
 const kinds=()=>{const K={},add=(k,o)=>(K[k]=K[k]||[]).push(o);const hero=__e('hero');s.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isSprite))return;let q=o,v=true,inHero=false,mate=false;const path=[];while(q){if(!q.visible)v=false;if(q===hero)inHero=true;path.push(q.name||'');if(S.mates)for(const m of S.mates.list.values())if(m.g===q||m.shade===q)mate=true;q=q.parent}if(!v)return;const m=Array.isArray(o.material)?o.material[0]:o.material,n=o.name;
   add(mate?'mates':inHero?(n==='ink'?'ink':'hero'):o.isSkinnedMesh?'npc':/^(s\d|n|o|mid|land|gate|ropes|mg):/.test(n)?'houses':n==='ground'?'ground':n==='blossom'?'blossom':/^lanterns|^sky lanterns/.test(n)?'lanterns':n==='shine'?'shine':m.transparent?'glass':o===__e('sky')?'sky':o.isInstancedMesh||o.geometry.isInstancedBufferGeometry?'grass':'props',o)});return K}
 const without=async(name,list,n)=>{const was=list.map(o=>o.visible);list.forEach(o=>o.visible=false);await take('ไม่มี'+name,pic,n);list.forEach((o,i)=>o.visible=was[i])}
 const bare=m=>{if(!m.fragmentShader||m.__b)return m.__b||m;const c=m.clone();c.uniforms=m.uniforms;c.fragmentShader=m.fragmentShader.replace('void main(){veil();','void main(){').replace('if(p.y>53.35)discard;','').replace(/void veil\(\)\{[^\n]*\}/,'');c.extensions=m.extensions;return m.__b=c}
 head('หมู่บ้าน '+innerWidth+'×'+innerHeight+' @'+devicePixelRatio)
 put(600,22,0);await live(6000);await still();const own=r.getPixelRatio();size(1.6)
 let base=await take('ว่างเปล่า',()=>{const v=s.visible;s.visible=false;r.render(s,cam);s.visible=v});base=await take('ทั้งภาพ 1.6');size(1);await take('ทั้งภาพ 1.0');size(2.4);await take('ทั้งภาพ 2.4');size(1.6)
 let K=kinds();for(const [k,n] of [['houses','บ้าน'],['ground','พื้น'],['blossom','ซากุระ'],['lanterns','โคม'],['shine','แสงบนพื้น'],['glass','ของโปร่งใส'],['npc','NPC'],['hero','พระเอก'],['ink','เส้นขอบ'],['props','ของจุกจิก'],['sky','ฟ้า']])if(K[k])await without(n,K[k])
 const solid=[...(K.houses||[]),...(K.ground||[])],was=solid.map(o=>o.material);solid.forEach(o=>o.material=bare(o.material));await take('บ้าน+พื้น ไม่เจาะรู')
 // only the triangles that are in the picture
 {const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),kept=[],b=new T.Sphere(),v=new T.Vector3();for(const o of K.houses||[]){const g=o.geometry,p=g.attributes.position,ix=g.index.array,out=[];for(let i=0;i<ix.length;i+=3){v.set((p.getX(ix[i])+p.getX(ix[i+1])+p.getX(ix[i+2]))/3,(p.getY(ix[i])+p.getY(ix[i+1])+p.getY(ix[i+2]))/3,(p.getZ(ix[i])+p.getZ(ix[i+1])+p.getZ(ix[i+2]))/3).applyMatrix4(o.matrixWorld);b.center.copy(v);b.radius=1.2;if(fr.intersectsSphere(b))out.push(ix[i],ix[i+1],ix[i+2])}kept.push([g,g.index]);g.setIndex(new T.BufferAttribute(new ix.constructor(out),1))}
  await take('+ตัดบ้านนอกจอ');const bl=K.blossom||[];bl.forEach(o=>o.renderOrder=2);(K.lanterns||[]).forEach(o=>o.renderOrder=2);await take('+ซากุระวาดทีหลัง');bl.forEach(o=>o.renderOrder=0);(K.lanterns||[]).forEach(o=>o.renderOrder=0);for(const [g,i] of kept)g.setIndex(i)}
 solid.forEach((o,i)=>o.material=was[i])
 const outfit=__e('outfit'),sheds=__e('sheds');await take('เงาพระเอก',()=>outfit.sunlight(r,sheds))
 // the others: stand-ins that walk about, no server is asked
 if(S.mates){const M=S.mates,keep=M.most;M.most=60;for(const n of [14,40]){for(let i=M.list.size;i<n;i++){const a=i*2.4,d=2.5+(i%7)*1.6;M.add([9000+i,'คน '+i,1+i,[i%2,i%9,i%3?0:1,0,0],0,600+Math.sin(a)*d,19+Math.cos(a)*d*.8,a,i%2?2:0,0])}
   await live(2600+n*30);await still();say('กำลังวัดคน '+n+' คน');await wait(20);let t=performance.now();for(let i=0;i<30;i++)M.frame(.016);row('คิดท่า '+n+' คน (CPU)',(performance.now()-t)/30,0);await take('วาดพร้อม '+n+' คน');if(n===40){K=kinds();if(K.mates)await without('ชื่อหรือคน (เทียบ)',K.mates)}}
  M.clear();M.most=keep}
 head('ทุ่ง');put(-9,40,0);await live(4500);await still();size(1.6);await take('ทั้งภาพ 1.6');size(1);await take('ทั้งภาพ 1.0');size(1.6);K=kinds();for(const [k,n] of [['grass','หญ้า'],['props','พื้น+ต้นไม้'],['hero','พระเอก'],['ink','เส้นขอบ'],['glass','ของโปร่งใส'],['sky','ฟ้า']])if(K[k])await without(n,K[k])
 head('สกิล (ในทุ่ง)');const pw=CB.power,fx=pw.fx;if(pw.ready){for(const t of ['low','mid','high','ultra']){fx.auto=false;fx.setTier(t);fx.compile();await wait(250);pw.begin('burst',P.x+Math.sin(P.yaw)*3,P.y,P.z+Math.cos(P.yaw)*3);if(S.edge&&S.edge.demo)S.edge.demo(P.x+Math.sin(P.yaw)*3,P.z+Math.cos(P.yaw)*3,P.yaw);for(let i=0;i<26;i++)pw.frame(.016,.016);await take('ระเบิด '+t,()=>pw.draw(true),7);fx.stopAll()}}
 size(own);await live(100);window.realmRenew={look(){},open(){},busy:true}
 let gpu='';try{const x=gl.getExtension('WEBGL_debug_renderer_info');gpu=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch{}
 const f=v=>v===undefined?'':v<10?v.toFixed(1):v.toFixed(0),text=['ROMU วัดละเอียด '+gpu+' AA'+gl.getParameter(gl.SAMPLES)+' core'+(navigator.hardwareConcurrency||'?')+' '+(navigator.userAgent.match(/OS [\d_]+/)||[''])[0]].concat(rows.map(q=>q.length===1?'# '+q[0]:q[0]+': '+q[1].toFixed(1)+' / '+q[2].toFixed(1))).join('\n');window.__diag=text
 for(const q of rows)L_.append(q.length===1?el('div',{},el('b',{textContent:q[0]})):el('div',{},el('span',{textContent:q[0]}),el('i',{textContent:f(q[1])}),el('i',{textContent:f(q[2])})))
 const b=el('button',{id:'dgB',type:'button',textContent:'คัดลอกผล แล้วไปวางในแชต'});b.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch{const a=el('textarea',{value:text});document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}b.textContent=ok?'คัดลอกแล้ว ไปวางในแชตได้เลย':'คัดลอกไม่ได้ แคปหน้าจอส่งมาแทนได้ครับ'}
 box.className='end';say('วัดเสร็จแล้ว กดปุ่มล่างสุดเพื่อคัดลอก หรือแคปหน้าจอนี้ส่งมาก็ได้ (ตัวเลขคือมิลลิวินาทีต่อภาพ)');box.append(L_,b)}
run().catch(e=>{say('วัดไม่สำเร็จ: '+(e&&e.message||e));console.error(e);window.__diag='ERR '+(e&&e.stack||e)})
})()
