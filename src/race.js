import {createRide} from './physics.js'
import {t,turns,ramps,curve,steeringRate,halfWidth,grid,raceTuning} from './config.js'

const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))

// Only the automated riders use road curvature to select their steering input.
export function driver(b,error){
 const forward=b.speed*Math.cos(b.yaw)
 const feed=curve(b.d+forward*.086)*forward/Math.max(.1,steeringRate(b.speed))
 return clamp(feed+error*.48-b.yaw*3.9,-1,1)
}

// Riders look ahead to the next braking point and leave a line for nearby bikes.
function drive(r,field){
 const {ride:b,kit:k}=r
 if(b.done)return
 const lane=halfWidth(b.d+6)-.66,side=Math.sign(k.x)
 const phase=b.d*.029+k.x*3.4
 let target=k.x*.56+.38*Math.sin(phase)
 const ramp=ramps.find(([a,l,,,,deck])=>b.d>=a-15&&b.d<a+l+deck)
 if(ramp){
  const [a,,,center,w]=ramp
  const mix=clamp((b.d-a+15)/12,0,1)
  target+=mix*(center+k.x*w*.146-target)
 }
 const upcoming=turns.find(([a,l])=>b.d>=a-16&&b.d<a+l)
 let pace=(upcoming?k.corner:k.pace)+1.3*Math.sin(phase)+.74*Math.sin(b.d*.08+k.x)
 if(upcoming)target+=Math.sign(upcoming[2])*.3
 for(const other of field){
  const gap=other.ride.d-b.d
  if(other===r||gap< -2.1||gap>6||other.ride.done)continue
  const dx=b.x-other.ride.x
  if(Math.abs(dx)>raceTuning.spacing)continue
  const away=Math.abs(dx)>.18?Math.sign(dx):side
  const pass=other.ride.x+away*raceTuning.spacing
  if(Math.abs(pass)<lane)target=pass
  else if(gap>0)pace=Math.min(pace,Math.max(5,other.ride.speed-1))
 }
 const error=clamp(target,-lane,lane)-b.x
 const steer=driver(b,error)
 const boost=!upcoming&&b.speed<pace-1.6&&Math.sin(phase*1.4)>.05
 b.tick({stick:steer,KeyW:b.speed<pace,ShiftLeft:boost,KeyS:b.speed>pace+.85,
  KeyQ:ramp&&ramp[2]>2.9&&side>0,KeyE:ramp&&ramp[2]>2.9&&side<0})
}

export async function createRace(player){
 const rivals=await Promise.all(grid.map(async kit=>({kit,ride:await createRide(kit)})))
 const you={kit:{name:'You',number:'27'},ride:player}
 const field=[you,...rivals]
 let steps=0
 function sync(){
  // A manual checkpoint reset advances the other riders through the time penalty.
  const target=Math.round(player.elapsed/t.step)
  while(steps<target){
   for(const r of rivals)drive(r,field)
   steps++
  }
 }
 function reset(){steps=0;for(const r of rivals)r.ride.reset()}
 function order(){
  return [...field].sort(({ride:a},{ride:b})=>a.done&&b.done?a.elapsed-b.elapsed:
   a.done?-1:b.done?1:b.d-a.d)
 }
 return {rivals,sync,reset,order,position:()=>order().indexOf(you)+1}
}
