export const t={
 step:1/120,gravity:12,grade:.205,length:2400,width:8.6,sector:300,
 radius:.36,base:1.22,pedal:4.8,sprint:9.5,brake:15,drag:.012,rolling:.32,max:30,jump:4.6,
 response:10,turn:1.45,grip:15,heading:.58,lean:.58,air:.12,
 distance:3.7,height:1.88,cameraRate:8,fov:60,extraFov:10,pixelRatio:1.35,reflectionWidth:384,
 whip:1.18,table:1.14,stepDepth:.52,stairKick:.028,
 recoveryTime:1.2,recoverySpeed:5,impact:6.8,landing:14.6,penalty:3,spinTime:1.08,cornerSpeed:17
}
export const districts=['Alto da Serra','Rua do Sol','Mercado','Vila Velha','São Bento','Miradouro','Ribeira','Porto']
export const ramps=[],stairs=[],turns=[],checkpoints=[],alleys=[]
for(let i=0;i<8;i++){
 const a=i*t.sector,k=i%2?1:-1
 if(i)checkpoints.push(a)
 ramps.push([a+[15,9,14,11,20,13,10,17][i],7,[2.05,2.4,2.6,2,2.45,2.55,2.36,2.65][i],i?k*.82:0,4.4,0],
  [a+[132,125,136,136,127,131,124,130][i],7,1.9,k*1.1,3.6,i%3===0?0:6],
  [a+[234,223,228,220,231,226,224,232][i],9,[3.1,3.4,3.05,3.5,3.24,3.3,3.5,3.6][i],0,4.55,0])
 stairs.push([a+49,27+i%4*3],[a+102,31+i%3*4],[a+158,32+i%4*3])
 turns.push([a+[74,70,78,69,76,72,70,74][i],22+(i%3)*2,i===0?39:[75,79,81,78,84,80,77][i-1]],
  [a+[185,182,188,181,192,184,180,186][i],26-i%3*2,-[74,76,82,79,82,82,77,80][i]])
 alleys.push([a+101,a+129,2.05+i%3*.19],[a+160,a+183,2.45])
}
export function halfWidth(d){
 for(const [a,b,w] of alleys)if(d>a-10&&d<b+10){
  const u=Math.min(1,(d-a+10)/10,(b+10-d)/10)
  return t.width/2+(w-t.width/2)*u*u*(3-2*u)
 }
 return t.width/2
}
export function curve(d){
 for(const [start,len,deg] of turns){
  const u=(d-start)/len
  if(u>=0&&u<1)return deg*Math.PI/180/len*(1-.46*Math.cos(2*Math.PI*u))
 }
 return 0
}
export const damp=(a,b,k,h)=>a+(b-a)*(1-Math.exp(-k*h))
