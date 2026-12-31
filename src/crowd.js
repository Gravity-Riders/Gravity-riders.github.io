import * as T from 'three'
import {frame} from './track.js'
import {t,raceTuning,halfWidth,turns,ramps,checkpoints} from './config.js'

// Street-side photographic cutouts, batched by district. Only a few draw calls
// are needed for hundreds of spectators. Alpha testing writes real scene depth.
export function crowd(scene,map,supporters){
 const rand=T.MathUtils.seededRandom
 rand(716)
 const groups=[],time={value:0}
 const material=new T.MeshBasicMaterial({map,alphaTest:.47,side:T.DoubleSide,vertexColors:true})
 material.onBeforeCompile=shader=>{
  shader.uniforms.raceTime=time
  shader.vertexShader='attribute vec2 cheer; uniform float raceTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ntransformed.y+=cheer.y*pow(max(0.,sin(raceTime*3.5+cheer.x)),5.);')
 }
 const second=material.clone()
 second.map=supporters;second.onBeforeCompile=material.onBeforeCompile
 const zones=[[0,31],[t.length-34,t.length+2],...turns.map(([d,l])=>[d-6,d+l+3]),
  ...checkpoints.map(d=>[d-10,d+13]),...ramps.map(([d])=>[d-4,d+12])]
 const cuts=[[0,540,1066,1621,2170],[0,537,1058,1625,2170]]
 const pos=new T.Vector3()
 for(let start=0;start<t.length;start+=50){
  for(let photo=0;photo<2;photo++){
  const xyz=[],uv=[],colors=[],idx=[],cheers=[]
  for(const side of [-1,1]){
   let last=-1
   for(let d=start+1.25;d<start+50;d+=2.28){
    if(!zones.some(([a,b])=>a<=d&&d<=b)&&rand()>.09)continue
    if(d>25&&d<t.length-30&&rand()<.18)continue
    if(((Math.floor((d-start)/2.5)+(side<0?1:0))%2)!==photo)continue
    let k=Math.floor(rand()*4)
    if(k===last)k=(k+1+Math.floor(rand()*3))%4
    last=k
    const left=cuts[photo][k]/2170,right=cuts[photo][k+1]/2170
    const h=1.91+rand()*.32,w=h*.755
    const tint=.57+rand()*.38,phase=rand()*6,hop=rand()<.5?.08:.014
    const yaw=side*(-.99-rand()*.29),flip=rand()<.5
    const x=side*(halfWidth(d)+.73+rand()*.15)
    const n=xyz.length/3
    for(let u=0;u<=3;u++){
     const dx=(u/3-.5)*w
     const base=frame(d+dx*Math.sin(yaw))
     pos.set(x+Math.cos(yaw)*dx,.09,0).applyMatrix4(base)
     for(let v=0;v<=1;v++){
      xyz.push(pos.x,pos.y+v*h,pos.z)
      uv.push(left+(right-left)*(flip?1-u/3:u/3),v)
      const shade=tint*(v?1:.42)
      colors.push(shade,shade*.96,shade*.9)
      cheers.push(phase,hop)
     }
     const j=n+u*2
     if(u)idx.push(j-2,j,j+1,j-2,j+1,j-1)
    }
   }
  }
  if(!idx.length)continue
  const geo=new T.BufferGeometry()
  for(const [name,array,size] of [['position',xyz,3],['uv',uv,2],['color',colors,3],['cheer',cheers,2]])
   geo.setAttribute(name,new T.Float32BufferAttribute(array,size))
  geo.setIndex(idx)
  const mesh=new T.Mesh(geo,photo?second:material)
  mesh.castShadow=true
  scene.add(mesh);groups.push({mesh,start})
  }
 }
 return s=>{
  time.value=s.elapsed
  for(const {mesh,start} of groups)mesh.visible=start<s.d+raceTuning.crowdRange&&start+50>s.d-12
 }
}