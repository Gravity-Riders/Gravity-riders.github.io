import * as T from 'three'
import {frame,ribbon} from './track.js'
import {t,ramps,stairs,turns,halfWidth,checkpoints,curve} from './config.js'
import {landscape} from './streetscape.js'
import {finish,sign} from './materials.js'

export function slope(scene,{sky,road,wood,wall,stone}){
 const rnd=T.MathUtils.seededRandom
 rnd(408)
 scene.environment=sky
 // Sample only the upper sky from the lighting panorama. Haze at the skyline
 // hides the unrelated buildings at the HDRI shooting location.
 const dome=new T.Mesh(new T.SphereGeometry(500,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{panorama:{value:sky}},
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform sampler2D panorama;
   void main(){
    vec3 p=normalize(dir);
    float elevation=max(.0,p.y+.095);
    vec2 uv=vec2(atan(p.z,p.x)*.15915494+.5,.59+elevation*.28);
    vec3 light=texture2D(panorama,uv).rgb;
    float r=distance(p,normalize(vec3(-.37,.28,-1.)));
    vec3 c=mix(vec3(.699,.605,.469),light*1.21,smoothstep(.0,.26,elevation));
    gl_FragColor=vec4(c+vec3(1.,.72,.35)*(.039/(r+.015)),1.);
    #include <colorspace_fragment>
   }`
 }))
 scene.add(dome)
 scene.environmentIntensity=.45
 scene.fog=new T.FogExp2(0xd8cbc0,.0135)
 scene.add(new T.HemisphereLight(0xb3cbf1,0xd3b9a2,1.05))
 const sun=new T.DirectionalLight(0xffdda5,3.94)
 scene.add(sun,sun.target);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:112})
 sun.shadow.mapSize.set(t.shadowSize,t.shadowSize);sun.shadow.normalBias=.014;sun.shadow.bias=-.00012
 const shutters=finish('shutter')
 const metal=new T.MeshStandardMaterial({roughness:.53,metalness:.24})
 const glass=new T.MeshStandardMaterial({roughness:.12,metalness:.62,envMapIntensity:2.1})
 const flat=new T.MeshStandardMaterial()
 const stripe=sign('///   ///   ///','#151a1e','#f4ae39')
 const banner=sign('GRAVITY RIDERS','#242c31','#f2efdc')
 const race=sign('DOWNHILL','#98351d','#ffefde')
 const names=['OFICINA','CAFÉ','MERCADO','GARAGEM','MOTO','CENTRO']
 const signs=names.map((n,i)=>sign(n,['#6e241a','#28423e','#21445c'][i%3],'#f3e3be'))
 const data=new Map(),obj=new T.Object3D(),cube=new T.BoxGeometry()
 const chunks=[]
 let anchor=null
 const transform=new T.Matrix4()
 function box(mat,color,x,y,z,w,h,b,rx=0,ry=0,rz=0){
  const d=anchor??-z
  obj.position.set(x,y,z+d);obj.scale.set(w,h,b);obj.rotation.set(rx,ry,rz,'YXZ');obj.updateMatrix()
  obj.matrix.premultiply(frame(d,transform))
  if(!data.has(mat))data.set(mat,[])
  data.get(mat).push([obj.matrix.clone(),new T.Color(color)])
 }
 function flush(){
  for(const [mat,items] of data){
   const mesh=new T.InstancedMesh(cube,mat,items.length)
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   mesh.castShadow=mat===wall||mat===stone||mat===wood;mesh.receiveShadow=true
   mesh.computeBoundingSphere();chunks.push(mesh);scene.add(mesh)
  }
  data.clear()
 }
 const white=0xffffff,iron=0x393737,amber=0xe58922,tilt=Math.atan(t.grade)
 // Street segments and stair runs. The smooth collision envelope spans the tread noses.
 ribbon(scene,road)
 for(const [a,n] of stairs){
  flush()
  for(let j=0;j<n;j++){
   const z=-a-(j+.5)*t.stepDepth,w=halfWidth(-z)*2
   box(stone,[0xd3cdc2,0xe4ded3,0xdad6d0,0xe1dcd5][j%4],0,-.035,z,w,.19,t.stepDepth*1.025,tilt)
   box(metal,0x48413a,0,.023,z+.217,w,.012,.055,tilt)
   box(flat,0xe4d8b8,0,.118,z-.229,w,.009,.041,tilt)
   for(let i of [-1,1])box(flat,0xf6aa27,(w/2-.26)*i,.066,z,.11,.012,.5,tilt)
  }
 }
 for(const [a,l,h,x,w,deck] of ramps){
  flush()
  const angle=Math.atan(h/l),len=Math.hypot(h,l)
  box(wood,white,x,h/2-.066,-a-l/2,w,.132,len,angle)
  if(deck)box(wood,white,x,h-.072,-a-l-deck/2,w,.144,deck)
  for(const k of [-1,1]){
   const X=x+k*(w/2-.08)
   box(metal,amber,X,h/2+.01,-a-l/2,.12,.025,len,angle)
   if(deck)box(metal,amber,X,h+.01,-a-l-deck/2,.12,.025,deck)
   for(let j=1;j<=l+deck;j++){
    const height=Math.min(j/l,1)*h
    box(metal,iron,X,height/2,-a-j,.095,height,.09)
   }
  }
  box(stripe,white,x,h-.12,-a-l-deck,w,.23,.09)
  for(const i of [-1,1])for(let j=0;j<6;j++)
   box(flat,0xd9d2bc,x+i*w/2,.002,-a-l-deck-5-j*3,.09,.006,1.65)
 }
 flush()
 const left=sign('‹  ‹  ‹','#171717','#ffad29'),right=sign('›  ›  ›','#171717','#ffad29')
 for(const [a,len,deg] of turns){
  const side=-Math.sign(deg)
  for(let j=0;j<4;j++){
   const d=a+len*(j+.4)/4
   box(side>0?left:right,white,side*(halfWidth(d)+.08),1.47,-d,2.7,.8,.075,0,-side*1.08)
  }
 }
 for(const [j,d] of [...checkpoints,t.length].entries()){
  const end=d===t.length
  const panel=sign(end?'FINISH':'CP  0'+(j+1),'#161b1c',end?'#fbb841':'#fff5dd')
  for(const side of [-1,1]){
   box(metal,iron,side*4.21,3.3,-d,.22,6.6,.22)
   box(flat,amber,side*4.21,1.24,-d,.26,2.48,.26)
  }
  box(metal,iron,0,6.2,-d,8.7,.92,.39)
  box(panel,white,0,6.2,-d+.21,3.9,.92,.04)
  for(let k=0;k<26;k++)for(let b=0;b<2;b++)box(flat,(k+b)%2?white:iron,(k-12.5)*.32,.003,-d+b*.32,.32,.012,.32)
 }
 flush()
 const paint=[0xcaa990,0xcdc0ae,0x9caeaf,0xbd8067,0xe0d3bd,0xc6a16d,0x829d99]
 const cableMat=new T.LineBasicMaterial({color:0x211f1e})
 const wires=[]
 function wire(a,b,sag){
  const mapped=p=>new T.Vector3(p.x,p.y,0).applyMatrix4(frame(-p.z))
  a=mapped(a);b=mapped(b)
  let last=a
  for(let i=1;i<=16;i++){
   const u=i/16,p=a.clone().lerp(b,u);p.y-=sag*4*u*(1-u)
   wires.push(...last.toArray(),...p.toArray());last=p
  }
 }
 for(let i of [-1,1]){
  for(let d=-8;d<t.length+46;d+=2){
   if(d%64===0)flush()
   const w=halfWidth(d)
   box(stone,0xafa9a1,i*(w+2.45),-.12,-d,4.88,.49,2.82)
   box(stone,0xada89e,w*i,.16,-d,.22,.34,2.36)
   box(metal,iron,i*w,.62,-d,.064,.91,.064)
   const p1=new T.Vector3(i*w,1.06,0).applyMatrix4(frame(d))
   const p2=new T.Vector3(i*halfWidth(d+2),1.06,0).applyMatrix4(frame(d+2))
   const dir=p2.clone().sub(p1)
   for(const height of [0,.47]){
    obj.position.copy(p1).lerp(p2,.5);obj.position.y-=height
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir.clone().normalize())
    obj.scale.set(.064,.064,dir.length()+.05);obj.updateMatrix()
    data.get(metal).push([obj.matrix.clone(),new T.Color(iron)])
   }
   if(d%12===0)box(stripe,white,i*(w-.05),.68,-d,1.85,.52,.05,0,-i*Math.PI/2)
   if(d%4===0&&Math.abs(curve(d))<.01&&[4,8,12,16,20,24].includes(d%75)){
    box(d%8===0?banner:race,white,i*(w-.06),.641,-d,3.97,.795,.06,0,-i*Math.PI/2)
   }
   if(d%10===0){
    box(metal,iron,i*(w-.28),.004,-d,.38,.018,.68)
    for(let k=0;k<9;k++)box(metal,0x806f61,i*(w-.28),.017,-d-.3+k*.075,.38,.016,.022)
   }
  }
  for(let d=4;d<t.length+30;d+=22){
   if(d%110===4)flush()
   const x=i*(halfWidth(d)+.86)
   if(ramps.some(([a])=>d>a&&d<a+53))continue
   box(stone,0x9a9184,x,3.62,-d,.21,7.8,.21,tilt)
   box(metal,iron,x,7.1,-d+1.55,1.72,.1,.1)
   box(metal,iron,i*4.18,5.4,-d+1.18,2.1,.075,.08)
   box(metal,0x685f54,i*3.18,5.36,-d+1.18,.42,.14,.71)
   box(flat,0xffefce,i*3.18,5.28,-d+1.18,.33,.025,.64)
   for(let off of [-.68,-.35,.42]){
    const p=new T.Vector3(x+off,7.2,-d+1.56)
    if(!ramps.some(([a])=>d+22>a&&d+22<a+53))wire(p,new T.Vector3(i*(halfWidth(d+22)+.86)+off,7.2,-d-22+1.56),.71+off*.18)
    if(i===1)wire(p,new T.Vector3(-x+off,7.2,-d+1.56),1.22+off*.3)
   }
  }
 }
 flush()
 const wireGeo=new T.BufferGeometry()
 wireGeo.setAttribute('position',new T.Float32BufferAttribute(wires,3))
 scene.add(new T.LineSegments(wireGeo,cableMat))
 // Local building coordinates keep storeys level on the hill.
 for(let d=-6;d<t.length+44;d+=10){
  anchor=d
  for(const side of [-1,1]){
   if(side===1&&d%300>210&&d%300<278)continue
   if(d%600>305&&d%600<366&&side===-1)continue
   const edge=halfWidth(d)+1.93+rnd()*1.8+(Math.abs(curve(d))>.02?1.35:0),levels=2+Math.floor(rnd()*3)
   const zone=Math.max(0,Math.floor(d/300))
   const hue=paint[(Math.floor(rnd()*3)+zone)%paint.length]
   function block(mat,col,x,y,z,w,h,b){
    box(mat,col,side*(edge+x),y*Math.cos(tilt)-z*Math.sin(tilt),-d+z*Math.cos(tilt)+y*Math.sin(tilt),w,h,b,tilt)
   }
   const H=levels*3.1
   block(wall,hue,4,H/2-.9,0,8,H+1.8,10.15)
   block(stone,0xb9b0a3,3.98,H,0,8.38,.24,10.34)
   block(stone,0x877e74,4,H+1,1,2,2,3)
   block(metal,iron,1,H+1.25,-2,.042,2.5,.04)
   for(let j=0;j<3;j++)block(metal,iron,1,H+2.44-j*.19,-2,.04,.02,1.15-j*.15)
   block(metal,0x766960,-.094,H/2,4.65,.13,H,.13)
   block(stone,0x99938a,-.08,3.06,0,.28,.16,10.1)
   for(let n=0;n<3;n++){
    const z=(n-1)*3.15
    block(metal,iron,-.03,.62,z,.13,4.42,2.79)
    const color=rnd()<.5?0x797670:0x4b5756
    if((n+Math.floor(d/10))%3){
     block(shutters,color,-.11,.48,z,.06,4.0,2.66)
    }else{
     block(glass,0x25323a,-.12,.64,z,.12,3.61,2.52)
     block(metal,iron,-.21,.64,z,.07,3.7,.09)
     block(metal,0xd1c9b4,-.225,1.93,z,.08,.075,2.6)
     for(let j=-4;j<=4;j++)block(flat,hue,-.59,2.23,z+j*.29,1.21,.165,.285)
     for(let j=-4;j<=4;j+=2)block(flat,0xe5dec6,-.59,2.23,z+j*.29,1.22,.177,.284)
    }
    for(let j=1;j<levels;j++){
     const y=1.49+j*3.1
     block(metal,0x393939,-.066,y,z,.14,1.92,1.76)
     block(glass,rnd()<.5?0x7f939e:0x445a64,-.146,y,z,.035,1.75,1.62)
     block(metal,0xaba49a,-.18,y,z,.047,1.78,.055)
     block(metal,0xada598,-.18,y+.43,z,.049,.05,1.64)
     block(stone,0xd5cebb,-.16,y-.99,z,.42,.13,1.98)
     if(rnd()<.39){
      block(stone,0xafa797,-.53,y-1.14,z,1.13,.15,2.8)
      block(metal,iron,-1.04,y-.2,z,.055,.05,2.78)
      for(let k=-6;k<=6;k++)block(metal,iron,-1.04,y-.67,z+k*.222,.028,.96,.029)
     }else if(rnd()<.53){
      block(metal,0xd1cabd,-.24,y-.56,z+1.14,.48,.54,.81)
      for(let k=0;k<6;k++)block(metal,iron,-.495,y-.72+k*.063,z+1.14,.012,.032,.68)
     }
    }
   }
   const sign=signs[Math.floor(rnd()*signs.length)]
   if(rnd()<.26)continue
   box(sign,white,side*(edge-.23),2.53,-d+.55,4.15,.86,.12,0,-side*Math.PI/2,-side*tilt)
  }
  if((d+6)%60===50)flush()
 }
 flush()
 anchor=null
 for(let k=0;k<8;k++){
  for(let j=0;j<58;j++){
   const x=32+rnd()*88,h=16+rnd()*41
   box(wall,0x99928b,x,h/2-16,-k*300-255-rnd()*54,6+rnd()*9,h,9,tilt)
  }
  flush()
 }
 const trees=landscape(scene)
 const center=new T.Vector3()
 return s=>{
  trees(s.d)
  center.setFromMatrixPosition(frame(s.d));dome.position.copy(center)
  for(const mesh of chunks)mesh.visible=mesh.boundingSphere.distanceToPoint(center)<90
  sun.target.position.setFromMatrixPosition(frame(s.d+7))
  sun.position.copy(sun.target.position).add(new T.Vector3(-19,31,-51))

 }
}
