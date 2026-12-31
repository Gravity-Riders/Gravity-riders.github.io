import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'

export async function loadAssets(progress){
 const loader=new T.TextureLoader()
 let ready=0
 const done=x=>{progress(++ready/16);return x}
 async function photo(path,srgb=true){
  const tex=await loader.loadAsync('/'+path)
  if(srgb)tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return done(tex)
 }
 async function scan(id,u,v,normal,rough){
  const files=await Promise.all(['Diffuse','nor_gl','Rough'].map((key,i)=>photo('scans/'+id+'_'+key+'.jpg',!i)))
  for(const tex of files){
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.repeat.set(u,v)
  }
  return new T.MeshStandardMaterial({map:files[0],normalMap:files[1],normalScale:new T.Vector2(normal,normal),roughnessMap:files[2],roughness:rough})
 }
 const [sky,road,wood,wall,stone,fans,jersey,supporters]=await Promise.all([
  new HDRLoader().loadAsync('/scans/venice_sunset_hdri.hdr').then(done),
  scan('asphalt_02',2.4,2.4,.48,.77),scan('brown_planks_03',1,1,.6,.96),
  scan('rough_plaster_03',2,2,.54,.94),scan('concrete_wall_004',1,1,.51,.97),
  photo('fans.png'),photo('jersey.png'),photo('supporters.png')
 ])
 sky.mapping=T.EquirectangularReflectionMapping
 const paint=(mat,body)=>{
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 surfaceUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfaceUv=uv;')
   shader.fragmentShader='varying vec2 surfaceUv;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+body)
  }
  mat.customProgramCacheKey=()=>body
 }
 paint(road,`
  float edgeDist=min(surfaceUv.x,1.-surfaceUv.x);
  float wear=smoothstep(.022,.21,diffuseColor.r);
  diffuseColor.rgb*=mix(.46,1.04,smoothstep(.0,.18,edgeDist));
  float stripe=1.-smoothstep(.004,.0065,abs(edgeDist-.05));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.62,.39),stripe*(.34+.59*wear));`)
 paint(wood,`
  float chevronDist=abs(abs(surfaceUv.x-.5)*.61-fract((1.-surfaceUv.y)*2.+.16)*.5+.088);
  float mask=(1.-smoothstep(.018,.022,chevronDist))*(1.-smoothstep(.288,.295,abs(surfaceUv.x-.5)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.83,.65),mask*.78);`)
 return {sky,road,wood,wall,stone,fans,jersey,supporters}
}
