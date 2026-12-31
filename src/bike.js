import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {racingKit} from './kit.js'
import * as T from 'three'
import {contact} from './light.js'
import {mount} from './track.js'
import {t} from './config.js'

// Combine rigid details locally without baking the wheel, fork or leg animation.
function batch(parent,keep=[]){
 const parts=parent.children.filter(m=>m.isMesh&&!m.isInstancedMesh&&!m.material.map&&!keep.includes(m))
 if(parts.length<2)return
 const shapes=parts.map(m=>{
  m.updateMatrix()
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrix)
  const rgb=new Float32Array(g.attributes.position.count*3)
  for(let j=0;j<rgb.length;j+=3)m.material.color.toArray(rgb,j)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  parent.remove(m);m.geometry.dispose();m.material.dispose()
  return g
 })
 const mesh=new T.Mesh(mergeGeometries(shapes),new T.MeshStandardMaterial({vertexColors:true,roughness:.63}))
 mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
 shapes.forEach(g=>g.dispose())
}

export function bike(scene,team,jerseyMap){
 const black=0x111316,steel=0x93999b,lime=team?.paint??0xe2521a,kit=0x34393c
 function group(parent,...pos){
  const g=new T.Group();parent.add(g);g.position.set(...pos);return g
 }
 const pivot=group(scene,0,0,0),rotor=group(pivot,0,0,0),root=group(rotor,0,-.79,0), rider=group(root,0,0,0)
 const groundShade=contact(pivot)
 const fork=group(root,0,t.radius,-t.base/2)
 const crank=group(root,0,.34,.07)
 const vec=a=>new T.Vector3(...a)
 function part(parent,geometry,color,pos){
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:color===steel?.27:color===lime?.37:.71,metalness:color===steel?.82:color===lime?.22:0}))
  parent.add(m);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;return m
 }
 function blob(parent,p,size,color){
  const m=part(parent,new T.SphereGeometry(1,team?8:12,team?6:9),color,p)
  m.scale.set(...size);return m
 }
 function rod(parent,a,b,r,color,end=r){
  const delta=vec(b).sub(vec(a))
  const m=part(parent,new T.CylinderGeometry(end,r,delta.length(),10),color,vec(a).lerp(vec(b),.5).toArray())
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
  return m
 }
 function wheel(parent,y,z){
  const w=group(parent,0,y,z)
  for(const [radius,thick,c] of [[t.radius-.042,.042,black],[t.radius-.083,.014,steel],[.09,.009,steel]]){
   part(w,new T.TorusGeometry(radius,thick,team?6:8,team?24:40),c,[0,0,0]).rotation.y=Math.PI/2
  }
  for(let i=0;i<10;i++){
   const a=i*Math.PI/10,y=.28*Math.sin(a),z=.28*Math.cos(a)
   rod(w,[0,y,z],[0,-y,-z],.003,black)
  }
  rod(w,[-.09,0,0],[.09,0,0],.035,black)
  blob(w,[0,.286,0],[.02,.012,.045],lime)
  return w
 }
 const rear=wheel(root,t.radius,t.base/2),front=wheel(fork,0,0)
 const bb=[0,.34,.07],seat=[0,.78,.21],head=[0,.83,-.43]
 rod(root,bb,head,.049,lime,.057);rod(root,seat,head,.035,lime)
 rod(root,bb,seat,.032,lime);rod(root,seat,[0,.91,.24],.02,black)
 blob(root,[0,.93,.24],[.09,.04,.145],black)
 rod(root,head,[0,1,-.43],.036,black)
 rod(fork,[-.4,.64,.18],[.4,.64,.18],.018,black)
 const legs=[],arms=[],moving=[]
 // Taper and crease the trousers along each leg, keeping the fabric attached
 // to the moving hip, knee and pedal joints.
 function fabric(radii,c){
  const points=radii.map((r,i)=>new T.Vector2(r,i/(radii.length-1)-.5))
  const g=new T.LatheGeometry(points,team?8:12)
  g.parameters.height=1
  const a=g.attributes.position
  for(let j=0;j<a.count;j++){
   const angle=Math.atan2(a.getX(j),a.getZ(j)),y=a.getY(j)
   const wrinkle=.0025*Math.cos(7*angle+23*y)
   a.setXYZ(j,a.getX(j)+wrinkle,a.getY(j),a.getZ(j)*1.1+wrinkle)
  }
  g.computeVertexNormals()
  const m=part(rider,g,c,[0,0,0]);m.material.roughness=.92
  return m
 }
 // Hydraulic hoses, stem bolts, chain and rear suspension linkage.
 for(const z of [.045,.21]){
  rod(fork,[-.042,.642,z],[.042,.642,z],.025,black)
 }
 rod(fork,[0,.638,.05],[0,.638,.216],.028,black)
 for(const x of [-.019,.019])for(const z of [.077,.173])rod(fork,[x,.655,z],[x,.666,z],.006,steel)
 rod(root,[0,.46,.18],[0,.674,-.15],.028,steel)
 rod(root,[0,.477,.163],[0,.585,.002],.038,black)
 for(let k=0;k<8;k++)rod(root,[0,.5+.013*k,.126-.02*k],[0,.507+.013*k,.116-.02*k],.044,0xbd632a)
 for(const k of [-1,1])rod(root,[.073,.34+.092*k,.07],[.073,.36+.063*k,.61],.007,steel)
 for(const [x,y,z,r] of [[.073,.34,.07,.092],[.073,.36,.61,.063]]){
  part(root,new T.TorusGeometry(r,.011,6,32),steel,[x,y,z]).rotation.y=Math.PI/2
 }
 for(const i of [-1,1]){
  const hub=[i*.075,.36,.61]
  for(const z of [-.61,.61]){
   const p=z<0?fork:root,dy=z<0?0:.36,dz=z<0?0:z
   if(i===-1){
    part(p,new T.CylinderGeometry(.086,.086,.003,24),0x666969,[-.053,dy,dz]).rotation.z=Math.PI/2
    rod(p,[-.064,dy+.063,dz-.064],[-.064,dy+.096,dz-.006],.024,black)
   }
  }
  for(let j=0;j<4&&i===1;j++)part(root,new T.CylinderGeometry(.078-.012*j,.078-.012*j,.005,20),0x777776,[.048+j*.008,.36,.61]).rotation.z=Math.PI/2
  rod(root,[i*.094,.37,.606],[i*.094,.37,.617],.018,steel)
  rod(root,hub,bb,.022,black);rod(root,hub,seat,.018,lime)
  rod(fork,[i*.068,0,0],[i*.068,.43,.16],.031,black)
  rod(fork,[i*.068,.28,.105],[i*.068,.51,.18],.023,0xffad39)
  rod(fork,[i*.068,.51,.18],[0,.51,.18],.025,black)
  rod(fork,[i*.27,.64,.18],[i*.4,.64,.18],.026,lime)
  rod(crank,[i*.08,0,0],[i*.08,0,i*.165],.018,black)
  rod(crank,[i*.08,0,i*.165],[i*.19,0,i*.165],.023,black)
  const hip=[i*.095,1,.18],knee=[i*.16,.67,-.14+i*.14],foot=[i*.14,.4,.07+i*.165]
  const thigh=fabric([.092,.104,.098,.092,.095,.086,.082,.08,.088,.075],0x23262a),shin=fabric([.067,.066,.071,.069,.069,.062,.054,.049,.046,.044],0x222327)
  const shoe=group(rider,...foot)
  blob(shoe,[0,0,-.01],[.063,.049,.126],0x363737)
  blob(shoe,[0,-.033,-.012],[.064,.019,.128],0x989181)
  blob(shoe,[0,.01,.065],[.058,.058,.055],0x282a29)
  rod(shoe,[i*.052,.024,.044],[i*.06,.016,-.06],.008,0xbda586)
  const pad=blob(rider,knee,[.083,.088,.086],0x1b2022)
  moving.push(thigh,shin,pad)
  const cuff=rod(rider,knee,foot,.064,0x2a2c32,.059)
  const sock=rod(rider,knee,foot,.059,0x9a9486,.057)
  batch(shoe)
  moving.push(cuff,sock)
  const up=new T.Vector3(0,1,0),delta=new T.Vector3()
  function fit(m,a,b){
   delta.subVectors(b,a)
   m.position.lerpVectors(a,b,.5)
   m.scale.y=delta.length()/m.geometry.parameters.height
   m.quaternion.setFromUnitVectors(up,delta.normalize())
  }
  const top=vec(hip),joint=vec(knee)
  legs.push(angle=>{
   const end=shoe.position
   end.set(i*.14,.4-i*.165*Math.sin(angle),.07+i*.165*Math.cos(angle))
   delta.subVectors(end,top)
   const offset=Math.sqrt(Math.max(.005,.425**2-delta.lengthSq()/4))
   joint.lerpVectors(top,end,.5)
   joint.addScaledVector(delta.set(0,-delta.z,delta.y).normalize(),offset)
   pad.position.copy(joint)
   fit(thigh,top,joint);fit(shin,joint,end)

   const band=joint.clone().lerp(end,.66),hem=joint.clone().lerp(end,.79)
   fit(cuff,band,hem);fit(sock,hem,joint.clone().lerp(end,.84))
  })
  const elbow=[i*.39,1.17,-.18],hand=[i*.34,1,-.43]
  rod(rider,[i*.164,1.34,-.14],elbow,.084,kit,.065)
  rod(rider,elbow,hand,.067,0x24272b,.04);blob(rider,hand,[.063,.052,.066],black)
 }
 blob(rider,[0,1,.18],[.193,.127,.149],0x24252b)
 const {jersey}=racingKit(rider,team,jerseyMap)
 for(const i of [-1,1]){
  blob(rider,[i*.199,1.325,-.115],[.086,.094,.104],team?.paint??0x933922)
  blob(rider,[i*.39,1.17,-.18],[.071,.07,.076],0x252628)
  rod(rider,[i*.236,1.286,-.15],[i*.307,1.232,-.16],.085,team?.paint??0x983c1d,.075)
  rod(rider,[i*.306,1.232,-.16],[i*.322,1.218,-.162],.076,0xe9dec4,.075)
  for(let j=0;j<3;j++)rod(fork,[i*(.125+.02*j),.64,.18],[i*(.135+.02*j),.64,.18],.019,j===1?steel:0x393c3f)
  rod(fork,[i*.276,.646,.182],[i*.298,.646,.182],.033,0x393739)
  const cable=new T.CatmullRomCurve3([[i*.24,.63,.105],[i*.29,.6,-.04],[i*.16,.4,-.16],[-i*.054,.4,.145]].map(vec))
  part(fork,new T.TubeGeometry(cable,19,.005,6),black,[0,0,0])
  const arm=group(fork,0,0,0);arms.push(arm)
  rod(arm,[i*.331,.66,.18],[i*.46,.49,.55],.048,0x262d31,.078)
  rod(arm,[i*.335,.657,.194],[i*.355,.633,.254],.054,black,.056)
  rod(arm,[i*.355,.633,.254],[i*.359,.628,.27],.057,0xa24427,.058)
  blob(arm,[i*.327,.665,.18],[.058,.047,.072],black)
  for(let k=0;k<4;k++)blob(arm,[i*(.29+.023*k),.65,.134],[.014,.032,.034],0x242626)
  for(let k=0;k<3;k++)rod(arm,[i*(.298+k*.02),.708,.163],[i*(.3+k*.02),.704,.202],.005,0x777572)
  blob(arm,[i*.278,.635,.183],[.024,.023,.052],black)
 }
 rod(rider,[0,1.31,-.112],[0,1.505,-.255],.108,0x222327,.076)
 blob(rider,[0,1.446,-.264],[.14,.04,.184],0x292b2b)
 blob(rider,[0,1.515,-.27],[.154,.042,.2],black)
 blob(rider,[0,1.595,-.435],[.17,.021,.146],black)
 for(const i of [-1,1]){
  blob(rider,[i*.052,1.63,-.183],[.019,.017,.061],black)
  for(let j=0;j<3;j++)blob(rider,[i*(.042+.025*j),1.57,-.085-.014*j],[.011,.021,.013],black)
  rod(rider,[i*.14,1.5,-.29],[i*.089,1.425,-.45],.033,black)
  rod(fork,[i*.23,.64,.18],[i*.32,.62,.105],.011,steel)
  rod(fork,[i*.23,.64,.18],[i*.23,.64,.11],.013,black)
 }
 for(const w of [rear,front]){
  const tread=new T.InstancedMesh(new T.BoxGeometry(.032,.015,.023),new T.MeshStandardMaterial({color:0x222323,roughness:.97}),112)
  for(let i=0;i<56;i++){
   const a=i*Math.PI/28
   for(const k of [-1,1]){
    const offset=k*(i%2?.026:.015),angle=a+k*.021
    const m=new T.Matrix4().makeRotationX(angle).multiply(new T.Matrix4().makeRotationY(k*.38))
    tread.setMatrixAt(2*i+(k+1)/2,m.setPosition(offset,.356*Math.cos(angle),.356*Math.sin(angle)))
   }
  }
  w.add(tread)
 }
 {
  for(const node of [rear,front,crank,fork,root])batch(node)
  batch(rider,moving);arms.forEach(arm=>batch(arm))
 }
 return (s,first,visible=true)=>{
  pivot.visible=visible
  if(!visible)return
  rider.visible=!first;arms.forEach(arm=>arm.visible=first)
  mount(pivot,s.d);groundShade(s)
  rotor.position.set(s.x,s.y+s.bump-s.compression*.5+.79,0)
  rotor.rotation.set(first?0:s.flip,first?0:s.rotation,0,'YXZ')
  root.rotation.set(s.pitch,-s.yaw+(first?0:s.whip),s.lean+(first?0:s.table),'YXZ')
  jersey.rotation.z=s.sprint?.075*Math.sin(s.crank):.018*Math.sin(s.crank)
  const push=s.sprint?.045*Math.sin(s.crank):.01*Math.sin(s.crank)
  const tuck=.15*s.compression+(s.ground?0:.06*Math.min(1,s.y))
  rider.rotation.set(-s.pitch*.1-tuck,-s.whip*.16,-s.table*.14+push-s.lean*.16)
  rider.position.set(Math.sin(rider.rotation.z)*.78,-s.compression*.5+(s.sprint?.032:0)-tuck, .75*tuck)
  for(const pose of legs)pose(s.crank)
  fork.rotation.y=-s.steer*.31
  front.rotation.x=rear.rotation.x=s.spin
  crank.rotation.x=s.crank
 }
}
