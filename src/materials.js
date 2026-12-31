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
 const n=512,c=canvas(n,n)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 if(kind==='shutter'){
  rect(0,0,n,n,'#dad9d5')
  for(let y=0;y<n;y+=19){
   rect(0,y,n,3,'#6e6961');rect(0,y+3,n,2,'#faf8f3')
  }
  for(let i=0;i<300;i++)rect(random()*n,random()*n,random()*9,random()*129,'#421f0e0c')
 }
 grain(c,.16)
 const map=texture(c)
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.012,roughness:.86})
}
export function sign(text,bg,fg){
 const c=canvas(512,128)
 c.fillStyle=bg;c.fillRect(0,0,512,128)
 c.fillStyle=fg;c.font='italic 900 82px Arial';c.textAlign='center'
 c.fillText(text,256,94,470)
 grain(c,.08)
 return new T.MeshStandardMaterial({map:texture(c)})
}
