import * as T from 'three'
import {frame} from './track.js'
import {halfWidth,t,curve} from './config.js'

// Small groups of branch cards keep the silhouette irregular at riding speed.
export function landscape(scene){
 const rand=T.MathUtils.seededRandom
 rand(657)
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d')
 function branch(x,y,angle,len,depth){
  const X=x+len*Math.cos(angle),Y=y+len*Math.sin(angle)
  ctx.strokeStyle='#493b26';ctx.lineWidth=.55+depth*.39
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  if(depth<3)for(let i=0;i<27;i++){
   const off=rand()*6.28,r=rand()*24
   ctx.fillStyle=['#39492a','#8e9646','#6d8238','#a2ad51','#415c31','#617637'][Math.floor(rand()*6)]
   ctx.beginPath();ctx.ellipse(X+Math.sin(off)*r,Y+Math.cos(off)*r,3+rand()*6,2+rand()*2,off,0,6.29);ctx.fill()
  }
  if(depth)for(const k of [-1,1])branch(X,Y,angle+k*(.2+rand()*.69),len*.74,depth-1)
 }
 for(let k=-1;k<=1;k++)branch(128,251,-1.57+k*.42,63,5)
 const leaf=new T.CanvasTexture(c);leaf.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshLambertMaterial({map:leaf,alphaTest:.55,side:T.DoubleSide})
 const bark=new T.MeshStandardMaterial({roughness:.92})
 const stem=new T.CylinderGeometry(.55,1,1,8),card=new T.PlaneGeometry()
 const obj=new T.Object3D(),batches=[]
 for(let a=0;a<t.length;a+=100){
  const plants=[],trunks=[]
  for(let d=a+6;d<a+100;d+=13){
   if(Math.abs(curve(d))>.036)continue
   const side=d%2===0?1:-1
   const x=side*(halfWidth(d)+1.19),h=2.7+rand()*1.35
   const base=frame(d)
   obj.position.set(x,h*.5,0);obj.scale.set(.095,h,.095)
   obj.rotation.set(Math.atan(t.grade),0,0);obj.updateMatrix()
   trunks.push(obj.matrix.clone().premultiply(base))
   for(let i=0;i<22;i++){
    const angle=rand()*Math.PI*2
    const size=1.25+rand()*1.64
    obj.position.set(x+Math.sin(angle)*.69,h-.52+rand()*1.64,Math.cos(angle)*.85+h*t.grade)
    obj.scale.set(size*.92,size,1)
    obj.rotation.set((rand()-.5)*1.6,angle,rand()-.5,'YXZ');obj.updateMatrix()
    plants.push(obj.matrix.clone().premultiply(base))
   }
  }
  for(const [geo,material,matrices] of [[stem,bark,trunks],[card,mat,plants]]){
   const mesh=new T.InstancedMesh(geo,material,matrices.length)
   matrices.forEach((m,i)=>{
    mesh.setMatrixAt(i,m)
    mesh.setColorAt(i,new T.Color(geo===stem?0x574333:0xe9edce).multiplyScalar(.63+rand()*.7))
   })
   mesh.castShadow=mesh.receiveShadow=true
   scene.add(mesh);batches.push([a,mesh])
  }
 }
 return d=>{for(const [a,mesh] of batches)mesh.visible=d>a-114&&d<a+134}
}
