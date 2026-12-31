import * as T from 'three'

// Ring sections define the changing cross section of the garment in rider space.
// The UV seam faces the handlebars, keeping the race print continuous on the back.
function garment(parent,sections,material,folds=0){
 const points=[],indices=[],uv=[],N=48
 for(let j=0;j<sections.length;j++){
  const [y,z,w,h]=sections[j]
  for(let i=0;i<=N;i++){
   const u=i/N,angle=(u-.5)*2*Math.PI
   const crease=folds*(Math.sin(angle*7+j*.77)+.34*Math.cos(angle*16-j*.56))
   points.push(Math.sin(angle)*(w+crease),y,z+Math.cos(angle)*(h+crease))
   uv.push(u,j/(sections.length-1))
   const n=j*(N+1)+i
   if(i&&j)indices.push(n-N-2,n-N-1,n,n-N-2,n,n-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const model=new T.Mesh(geo,material)
 model.castShadow=true;model.receiveShadow=true;parent.add(model)
 return model
}
export function racingKit(rider,kit,jerseyMap){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const ctx=c.getContext('2d')
 ctx.fillStyle=kit?.base??'#243239';ctx.fillRect(0,0,1024,512)
 ctx.fillStyle=kit?.accent??'#b8421b';ctx.fillRect(0,20,1024,105)
 ctx.fillStyle='#e5e0d1';ctx.fillRect(0,125,1024,8)
 for(const x of [299,707]){
  ctx.fillStyle='#171e22';ctx.fillRect(x,0,18,512)
  ctx.fillStyle='#7d8886';ctx.fillRect(x,0,2,512)
 }
 ctx.fillStyle='#eee9dd';ctx.textAlign='center'
 ctx.font='bold 34px Arial';ctx.fillText('GRAVITY RIDERS',512,104,250)
 ctx.font='italic 900 192px Arial';ctx.fillText(kit?.number??'27',508,312)
 ctx.fillStyle='#ca592b';ctx.fillRect(420,337,184,10)
 for(let y=0;y<512;y+=3){
  ctx.fillStyle='#00000022';ctx.fillRect(0,y,1024,1)
 }
 for(let i=0;i<2700;i++){
  const x=(i*713.637)%1024,y=512-((i*123.47)%20)**2
  ctx.fillStyle='rgba(155,117,81,'+(.12+y*.00056)+')'
  ctx.fillRect(x,y,i%4+1,i%6+1)
 }
 const fabric=ctx.createLinearGradient(304,0,721,0)
 for(const [v,a] of [[0,.5],[.19,.05],[.32,.16],[.62,0],[.8,.15],[1,.52]])fabric.addColorStop(v,'rgba(0,0,0,'+a+')')
 ctx.fillStyle=fabric;ctx.fillRect(0,0,1024,512)
 for(let i=0;i<17;i++){
  const left=i%2===0,x=left?329:695,y=493-i*15
  const fold=ctx.createLinearGradient(0,y-8,0,y+5)
  fold.addColorStop(0,'#e8d6c716');fold.addColorStop(.5,'#090b0f57');fold.addColorStop(1,'#08090500')
  ctx.fillStyle=fold;ctx.beginPath();ctx.moveTo(x,y-14)
  ctx.lineTo(x+(left?1:-1)*(30+95*Math.sin(i*.95)**2),y+(i%3)*9)
  ctx.lineTo(x,y+11);ctx.fill()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const jersey=garment(rider,[
  [-.302,0,.166,.114],[-.285,0,.174,.124],[-.257,0,.185,.135],
  [-.217,.005,.176,.126],[-.19,.004,.184,.141],[-.15,.006,.179,.131],
  [-.104,.004,.18,.134],[-.066,0,.19,.14],[-.01,0,.204,.143],
  [.052,0,.218,.15],[.106,0,.225,.148],[.16,0,.242,.137],
  [.192,0,.249,.13],[.23,0,.239,.116],[.252,0,.202,.1],
  [.27,0,.125,.098],[.29,0,.096,.087]
 ],new T.MeshStandardMaterial({map,roughness:.91,side:T.DoubleSide}),.0055)
 jersey.position.set(0,1.19,.032);jersey.rotation.x=-.76
 const shell=document.createElement('canvas')
 shell.width=768;shell.height=384
 const paint=shell.getContext('2d')
 paint.fillStyle='#e7e0d0';paint.fillRect(0,0,768,384)
 for(const side of [-1,1]){
  paint.save();paint.translate(384,0);paint.scale(side,1)
  paint.fillStyle='#172128';paint.beginPath();paint.moveTo(24,0);paint.lineTo(140,255)
  paint.lineTo(300,275);paint.lineTo(312,0);paint.fill()
  paint.fillStyle=kit?.accent??'#bf451e';paint.beginPath();paint.moveTo(63,0);paint.lineTo(130,169)
  paint.lineTo(235,185);paint.lineTo(170,0);paint.fill();paint.restore()
 }
 paint.fillStyle='#222729';paint.fillRect(0,300,768,84)
 paint.fillStyle='#f3ebe2';paint.textAlign='center';paint.font='italic 900 44px Arial';paint.fillText(kit?.number??'27',384,357)
 const shellMap=new T.CanvasTexture(shell);shellMap.colorSpace=T.SRGBColorSpace
 if(jerseyMap){
  // Unwrap the photographed fabric across the rear of the torso.
  const uv=jersey.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,Math.max(.004,Math.min(.996,(uv.getX(i)-.5)*2.42+.5)))
  jersey.material.map=jerseyMap
  jersey.material.bumpMap=jerseyMap
  jersey.material.bumpScale=.001
 }
 const helmet=garment(rider,[
  [1.389,-.27,.092,.128],[1.416,-.268,.123,.154],[1.456,-.264,.141,.18],
  [1.49,-.264,.15,.192],[1.545,-.268,.15,.19],[1.588,-.27,.144,.183],
  [1.624,-.268,.122,.159],[1.652,-.274,.077,.107],[1.663,-.274,0,0]
 ],new T.MeshStandardMaterial({map:shellMap,roughness:.42,metalness:.16}))
 return {helmet,jersey}
}
