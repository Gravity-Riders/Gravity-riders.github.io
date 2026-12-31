import * as T from 'three'

export function contact(parent){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,63)
 fade.addColorStop(0,'#100c0bf2');fade.addColorStop(.28,'#100b0999');fade.addColorStop(1,'#0c080500')
 ctx.fillStyle=fade;ctx.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c),rig=new T.Group()
 parent.add(rig)
 for(const z of [-.61,0,.61]){
  const m=new T.Mesh(new T.PlaneGeometry(z?.28:1.35,z?.68:2.65),
   new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:z?.84:.48}))
  m.rotation.x=-Math.PI/2;m.position.z=z
  rig.add(m)
 }
 return s=>{
  rig.visible=s.ground
  rig.position.set(s.x,s.y+.018,-.001)
  rig.rotation.set(Math.atan(s.slope),-s.yaw,0,'YXZ')
 }
}
