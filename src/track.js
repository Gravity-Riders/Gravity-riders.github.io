import * as T from 'three'
import {t,curve,halfWidth} from './config.js'

export const tilt=Math.atan(t.grade)
const path=[{x:0,z:0,yaw:0}],scale=Math.cos(tilt)
for(let d=0;d<t.length+600;d++){
 const p=path[d],angle=curve(d+.5),mid=p.yaw+angle*.5
 path.push({x:p.x+Math.sin(mid)*scale,z:p.z-Math.cos(mid)*scale,yaw:p.yaw+angle})
}
// Transform the straight Rapier coordinate system into a descending, curved street.
export function frame(d,m=new T.Matrix4()){
 const n=Math.max(0,Math.floor(d)),a=path[n],b=path[n+1],u=d-n
 m.makeRotationFromEuler(new T.Euler(-tilt,-(a.yaw+(b.yaw-a.yaw)*u),0,'YXZ'))
 return m.setPosition(a.x+(b.x-a.x)*u,-Math.sin(tilt)*d,a.z+(b.z-a.z)*u)
}
export function ribbon(scene,material){
 const pos=new T.Vector3(),m=new T.Matrix4()
 for(let a=-16;a<t.length+64;a+=64){
  const xyz=[],uv=[],idx=[]
  for(let i=0;i<=128;i++){
   const d=a+i*.5
   frame(d,m)
   for(let k=0;k<=8;k++){
    pos.set((k/4-1)*(halfWidth(d)+.18),-.004,0).applyMatrix4(m)
    xyz.push(pos.x,pos.y,pos.z);uv.push(k/8,d/8)
    const n=i*9+k
    if(i&&k)idx.push(n-10,n-9,n,n-10,n,n-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true
  scene.add(mesh)
 }
}
export function mount(parent,d){
 const m=frame(d)
 parent.position.setFromMatrixPosition(m)
 parent.quaternion.setFromRotationMatrix(m)
}
