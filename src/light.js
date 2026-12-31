import * as T from 'three'
import {frame} from './track.js'
import {t} from './config.js'

// A small HDR environment supplies indirect highlights to glass, alloys and paint.
export function daylight(scene){
 const w=512,h=256,data=new Float32Array(w*h*4)
 const sun=new T.Vector3(-19,31,-51).normalize()
 for(let i=0;i<w;i++){
  const a=(i/w-.5)*Math.PI*2
  const block=Math.floor(i/13),roof=.07+.33*(.5+.5*Math.sin(block*17))
  for(let j=0;j<h;j++){
   const b=(j/h-.5)*Math.PI,y=Math.sin(b),k=4*(j*w+i)
   const dot=Math.max(0,Math.cos(a)*Math.cos(b)*sun.x+y*sun.y+Math.sin(a)*Math.cos(b)*sun.z)
   const glare=16*dot**450+.75*dot**16
   let v=y<-.18?.12:y<roof?(.12+.06*Math.sin(block*12)+(i%4===0&&j%6<3?.17:0)):1
   data[k]=v*(1.21-.88*y+glare)
   data[k+1]=v*(1.26-.65*y+glare*.82)
   data[k+2]=v*(1.31-.29*y+glare*.62)
   data[k+3]=1
  }
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 scene.environment=tex;scene.environmentIntensity=.48
}

// Project a low resolution view mirrored across the current road tangent.
// Fade the projection before the grade and street direction diverge.
export function pavement(scene,material){
 const mirror=new T.PerspectiveCamera(),normal=new T.Vector3(),origin=new T.Vector3()
 const eye=new T.Vector3(),look=new T.Vector3(),matrix=new T.Matrix4()
 const buffer=new T.WebGLRenderTarget(t.reflectionWidth,t.reflectionWidth*.625,{
  generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 const streets=scene.children.filter(m=>m.material===material)
 material.onBeforeCompile=shader=>{
  shader.uniforms.reflectedCity={value:buffer.texture}
  shader.uniforms.reflectionMatrix={value:matrix}
  shader.vertexShader='uniform mat4 reflectionMatrix; varying vec4 cityUV;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\ncityUV=reflectionMatrix*modelMatrix*vec4(transformed,1.);')
  shader.fragmentShader='uniform sampler2D reflectedCity; varying vec4 cityUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 uvCity=cityUV.xy/cityUV.w*.5+.5;
    vec2 roadUV=vMapUv*vec2(1.,.59);
    float ripple=texture2D(map,roadUV*2.13).r-.175;
    float dry=texture2D(map,roadUV*.63+vec2(.16,.71),3.).g;
    float wet=(1.-smoothstep(.108,.194,dry))*.85+.11;
    float edge=smoothstep(0.,.085,min(min(uvCity.x,uvCity.y),min(1.-uvCity.x,1.-uvCity.y)));
    vec3 reflection=texture2D(reflectedCity,uvCity+vec2(.013,.042)*ripple,1.35).rgb;
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    outgoingLight*=1.-.36*wet;
    outgoingLight+=reflection*edge*wet*(.08+.42*fresnel)*(1.-smoothstep(11.,30.,length(vViewPosition)));
    #include <opaque_fragment>`)
 }
 let counter=0,last=-100,previousFov=-100
 return (renderer,camera,s)=>{
  if(Math.abs(previousFov-camera.fov)<2&&Math.abs(last-s.d)<.65&&counter++%2&&s.started)return
  last=s.d;previousFov=camera.fov
  const base=frame(s.d)
  normal.set(0,1,0).transformDirection(base)
  origin.setFromMatrixPosition(base)
  camera.getWorldPosition(eye)
  mirror.position.copy(eye).sub(origin).reflect(normal).add(origin)
  camera.getWorldDirection(look).reflect(normal)
  mirror.up.set(0,1,0).transformDirection(camera.matrixWorld).reflect(normal)
  mirror.lookAt(look.add(mirror.position))
  mirror.aspect=camera.aspect;mirror.fov=camera.fov+9;mirror.far=90
  mirror.updateProjectionMatrix();mirror.updateMatrixWorld()
  matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  for(const m of streets)m.visible=false
  renderer.shadowMap.autoUpdate=false
  renderer.setRenderTarget(buffer);renderer.render(scene,mirror)
  renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true
  for(const m of streets)m.visible=true
 }
}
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
