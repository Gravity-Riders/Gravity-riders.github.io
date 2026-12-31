import * as T from 'three'
import {mount} from './track.js'
import {t,damp,halfWidth,curve} from './config.js'
export function cameraRig(camera){
 const pivot=new T.Group();pivot.add(camera)
 let yaw=0,y=0,d=0
 const target=new T.Vector3()
 return (s,first,h)=>{
  mount(pivot,s.d);pivot.updateMatrixWorld(true)
  if(Math.abs(s.d-d)<6)yaw-=curve((s.d+d)/2)*(s.d-d)
  d=s.d
  yaw=damp(yaw,s.yaw,first?16:t.cameraRate,h)
  y=damp(y,s.y+s.bump-s.compression,first?22:10,h)
  const x=Math.sin(yaw),z=-Math.cos(yaw),back=first?.115:t.distance
  const shift=first?-1.22*Math.sin(s.lean):0
  camera.position.set(s.x-x*back-z*shift,(first?1.51*Math.cos(s.lean):t.height)+y,-z*back+x*shift)
  camera.position.x=T.MathUtils.clamp(camera.position.x,-halfWidth(s.d)+.24,halfWidth(s.d)-.24)
  target.set(s.x+x*6-z*shift,(first?-.37:.06)+y+s.pitch*2,z*6+x*shift)
  camera.lookAt(target.applyMatrix4(pivot.matrixWorld))
  camera.rotateZ(s.lean*(first?.32:.065))
  camera.fov=t.fov+(first?16:0)+t.extraFov*s.speed/t.max
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
 }
}
