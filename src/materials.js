import * as T from 'three'
const random=T.MathUtils.seededRandom
function canvas(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d')
}
function texture(ctx){
 const map=new T.CanvasTexture(ctx.canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 return map
}
function grain(ctx,strength){
 const {width:w,height:h}=ctx.canvas
 for(const n of [8,32,128,512,w]){
  const layer=canvas(n,n),data=layer.createImageData(n,n)
  for(let i=0;i<data.data.length;i+=4){
   const v=random()*255
   data.data[i]=data.data[i+1]=data.data[i+2]=v
   data.data[i+3]=255
  }
  layer.putImageData(data,0,0)
  ctx.globalAlpha=strength*(n===w?1:.46)
  ctx.drawImage(layer.canvas,0,0,w,h)
 }
 ctx.globalAlpha=1
}
export function finish(kind){
 const road=kind==='road',wood=kind==='wood',wall=kind==='wall'
 const n=road?1024:512,c=canvas(n,n)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 rect(0,0,n,n,road?'#5b5c5b':wood?'#a5825c':wall?'#dfdcd3':'#aeaaa1')
 if(kind==='shutter'){
  rect(0,0,n,n,'#dad9d5')
  for(let y=0;y<n;y+=19){
   rect(0,y,n,3,'#6e6961');rect(0,y+3,n,2,'#faf8f3')
  }
  for(let i=0;i<300;i++)rect(random()*n,random()*n,random()*9,random()*129,'#421f0e0c')
 }
 if(wood){
  for(let y=0;y<n;y+=32){
   rect(0,y,n,32,'rgba(30,20,15,'+random()*.31+')')
   rect(0,y,n,2,'#302821');rect(0,y+2,n,1,'#fff1d4')
   for(let j=0;j<45;j++)rect(random()*n,y+random()*32,random()*260,1,'#40230e24')
   for(let x of [18,494])rect(x,y+14,4,4,'#342e28')
  }
  for(let y of [145,338]){
   c.beginPath();c.moveTo(117,y+55);c.lineTo(256,y-14);c.lineTo(395,y+55)
   c.lineWidth=23;c.strokeStyle='#f7e7c2';c.stroke()
  }
 }
 if(wall){
  for(let j=0;j<180;j++){
   const x=random()*512,y=random()*512
   for(let k=0;k<40;k++)rect(x+random()*22,y+random()*12,random()*3,random()*3,'#53463818')
  }
  for(let k=0;k<14;k++){
   const x=random()*512
   rect(x,0,random()*3,random()*290,'#33261920')
  }
  for(let i=0;i<540;i++)rect(random()*n,random()*n,random()*13,random()*144,'#4937230b')
  for(let y of [0,256]){rect(0,y,n,2,'#665e5177');rect(0,y+2,n,2,'#fff9ee')}
  const fade=c.createLinearGradient(0,360,0,512)
  fade.addColorStop(0,'#261c1000');fade.addColorStop(1,'#261c1066')
  rect(0,360,n,152,fade)
 }
 if(road){
  const grime=c.createLinearGradient(0,0,n,0)
  for(const [u,a] of [[0,.66],[.08,.25],[.24,.04],[.5,.01],[.76,.04],[.92,.25],[1,.66]])grime.addColorStop(u,'rgba(24,18,12,'+a+')')
  rect(0,0,n,n,grime)
  for(let x of [0,1000])rect(x,0,24,n,'#25232277')
  for(let i=0;i<12;i++){
   const x=random()*n,y=random()*n
   const stain=c.createRadialGradient(x,y,2,x,y,55+random()*167)
   stain.addColorStop(0,'#100e0955');stain.addColorStop(1,'#16120d00')
   rect(0,0,n,n,stain)
  }
  for(let i=0;i<68;i++){
   let x=random()*n,y=random()*n
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<25;j++){x+=random()*16-7;y+=random()*9;c.lineTo(x,y)}
   c.strokeStyle='#211d1c78';c.lineWidth=.8+random()*2.7;c.stroke()
  }
  for(let i=0;i<48;i++){
   const x=random()*700+120,y=random()*n
   c.strokeStyle='#17161515';c.lineWidth=2+random()*10
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+18,y-140,x+random()*148-74,y-410);c.stroke()
  }
  for(let x of [45,968])rect(x,0,10,n,'#e9d6a9')
  for(let i=0;i<20000;i++)rect(random()*n,random()*n,random()*4,random()*3,random()<.6?'#29262075':'#ddd6c484')
 }
 grain(c,road?.22:wood?.13:.16)
 const map=texture(c)
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:road?.009:.012,roughness:road?.54:.86})
}
export function sign(text,bg,fg){
 const c=canvas(512,128)
 c.fillStyle=bg;c.fillRect(0,0,512,128)
 c.fillStyle=fg;c.font='italic 900 82px Arial';c.textAlign='center'
 c.fillText(text,256,94,470)
 grain(c,.08)
 return new T.MeshStandardMaterial({map:texture(c)})
}
