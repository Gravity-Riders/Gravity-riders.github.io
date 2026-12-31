import R from '@dimforge/rapier3d-compat'
import {t,ramps,stairs,damp,curve,halfWidth,checkpoints} from './config.js'
function surface(x,d,y){
 for(const [start,len,rise,c,width,deck] of ramps){
  const u=d-start
  if(u<0||u>len+deck||Math.abs(x-c)>width/2)continue
  const height=rise*Math.min(1,u/len)
  if(y>=height-.16)return [height,u<len?rise/len:0,deck>0&&u>=len]
 }
 return [0,0]
}
export async function createRide(){
 await R.init()
 // Resolve gravity along and perpendicular to the test slope.
 const g=t.gravity/Math.hypot(1,t.grade)
 const world=new R.World({x:0,y:-g,z:-g*t.grade})
 world.timestep=t.step
 world.createCollider(R.ColliderDesc.cuboid(100,.5,t.length+50).setTranslation(0,-.5,0).setFriction(0))
 const body=world.createRigidBody(R.RigidBodyDesc.dynamic().lockRotations().setCanSleep(false))
 world.createCollider(R.ColliderDesc.ball(t.radius).setFriction(0),body)
 const s={reset,tick,recover}
 function recover(){
  const {cp,elapsed,crashes,landings}=s
  reset()
  Object.assign(s,{cp,elapsed:elapsed+t.penalty,crashes,landings,d:checkpoints[cp-1]||0})
  body.setTranslation({x:0,y:t.radius,z:-s.d},true)
 }
 function crash(reason){
  // Brief rolling recovery, with the same clock, distance and checkpoint.
  Object.assign(s,{crash:reason,crashes:s.crashes+1,recovery:t.recoveryTime,
   hitX:s.x,hitY:s.y,hitSide:Math.sign(s.x)||1,hitSpeed:Math.min(7,s.speed*.4),
   sprint:false,trick:'',flash:0,whip:0,table:0,flip:0,rotation:0,airtime:0,steer:0})
 }
 function rollOut(h){
  s.elapsed+=h
  s.recovery=Math.max(0,s.recovery-h)
  const u=1-s.recovery/t.recoveryTime
  const smooth=u*u*(3-2*u)
  s.speed=s.hitSpeed*(1-u)**4+t.recoverySpeed*u*u
  s.d+=h*s.speed
  s.x=s.hitX*(1-smooth)
  const [height,grade]=surface(s.x,s.d,Infinity)
  s.y=Math.max(height,s.hitY*(1-smooth))
  s.slope=grade;s.ground=s.y<=height+.01
  s.yaw=damp(s.yaw,0,8,h);s.pitch=damp(s.pitch,Math.atan(grade),10,h)
  s.lean=-s.hitSide*.86*Math.sin(Math.PI*u)
  s.spin-=h*s.speed/t.radius
  if(s.d>=checkpoints[s.cp]){s.cp++;s.notice=2}
  if(s.d>=t.length)s.done=true
  if(!s.recovery){
   s.crash='';s.lean=0;s.yaw=0;s.bump=0;s.compression=0
   body.setTranslation({x:s.x,y:t.radius+s.y,z:-s.d},true)
   body.setLinvel({x:0,y:grade*s.speed,z:-s.speed},true)
  }
 }
 function reset(){
  body.setTranslation({x:0,y:t.radius,z:0},true)
  body.setLinvel({x:0,y:0,z:0},true)
  Object.assign(s,{x:0,y:0,d:0,speed:0,yaw:0,steer:0,lean:0,pitch:0,ground:true,
   spin:0,flip:0,rotation:0,crank:0,crash:'',recovery:0,crashes:0,elapsed:0,cp:0,sprint:false,notice:0,started:false,done:false,compression:0,slope:0,
   whip:0,table:0,airtime:0,trick:'',flash:0,bump:0,landings:0})
 }
 function tick(keys,jump=false){
  if(s.done)return
  const h=t.step
  if(s.recovery)return rollOut(h)
  const sprint=!!(keys.ShiftLeft||keys.ShiftRight)
  s.sprint=sprint&&!keys.KeyS&&s.ground
  if(keys.KeyW||sprint||jump)s.started=true
  const v=body.linvel(),grip=s.ground?1:t.air
  const input=Number(!!keys.KeyD)-Number(!!keys.KeyA)
  s.steer=damp(s.steer,input,t.response,h)
  if(!s.started)return
  s.elapsed+=h
  s.notice=Math.max(0,s.notice-h)
  const bend=curve(s.d)
  const steer=s.steer*Math.min(1,s.speed/3)
  // Steering is relative to the road tangent. Excess speed pushes the bike out of turns.
  const skid=Math.max(0,s.speed-t.cornerSpeed)
  const drift=bend*(s.ground?skid*1.28:s.speed)
  s.yaw+=h*(grip*steer*t.turn/(1+s.speed/22)-drift)
  s.yaw=damp(s.yaw,0,grip*(input?1.45:3.1),h)
  s.yaw=Math.max(-t.heading,Math.min(t.heading,s.yaw))
  s.lean=damp(s.lean,-Math.max(-1,Math.min(1,steer+bend*s.speed*.63))*t.lean*Math.min(1,s.speed/10),8,h)
  const steps=stairs.find(([a,n])=>s.d>=a&&s.d<a+n*t.stepDepth)
  s.bump=steps&&s.ground?t.stairKick*Math.sin(6.283*(s.d-steps[0])/t.stepDepth):0
  const drive=keys.KeyS?-t.brake:sprint?t.sprint:keys.KeyW?t.pedal:0
  const loss=t.rolling+g*s.slope+(steps?.42:0)
  const speed=Math.max(0,Math.min(t.max,s.speed+h*((drive-loss)*Number(s.ground)-t.drag*s.speed**2)))
  const heading=damp(Math.atan2(v.x,-v.z||1e-9),s.yaw,t.grip*grip,h)
  if(s.ground)v.y=s.slope*speed*Math.cos(heading)
  if(jump&&s.ground){v.y=Math.max(t.jump,v.y+2);s.ground=false;s.airtime=0;s.trick='';s.flash=0}
  body.setLinvel({x:speed*Math.sin(heading),y:v.y,z:-speed*Math.cos(heading)},true)
  if(s.ground&&keys.KeyS&&speed===0){
   body.setLinvel({x:0,y:0,z:g*t.grade*h},true)
  }
  const incoming=v.y
  world.step()
  const p=body.translation(),vel=body.linvel()
  s.x=p.x;s.d=-p.z;s.y=Math.max(0,p.y-t.radius)
  s.speed=Math.hypot(vel.x,vel.z)
  if(keys.KeyS&&s.speed<.05)s.speed=0
  // Arcade suspension follows the ramp profile. Preserve lip velocity in free flight.
  const [floor,grade,deck]=surface(s.x,s.d,s.y)
  const crest=deck&&s.ground&&s.slope>0
  const grounded=crest||(s.y<=floor+.016&&(s.ground||vel.y<=grade*s.speed+.1))
  s.slope=grade
  if(grounded){
   if(!s.ground){
    if(-incoming>t.landing)return crash('Hard landing')
    if((s.trick==='BACKFLIP'||s.trick==='360')&&s.airtime-s.spinStart<t.spinTime*.93)return crash('Incomplete rotation')
    s.compression=.12
    if(s.airtime>.2){s.flash=1.25;s.landings++}
   }
   s.y=floor
   if(floor>0)body.setTranslation({x:p.x,y:t.radius+floor,z:p.z},true)
  }else{
   if(s.ground){
    s.airtime=0;s.trick='';s.flash=0
    if(vel.y>9)body.setLinvel({x:vel.x,y:9,z:vel.z},true)
   }
   s.airtime+=h
  }
  s.flash=Math.max(0,s.flash-h)
  const air=grounded?0:Math.min(1,s.y/1.15,s.airtime*6)
  if(air>.24&&!s.trick){
   s.trick=keys.KeyF?'BACKFLIP':keys.KeyX?'360':keys.KeyQ?'WHIP':keys.KeyE?'TABLETOP':''
   s.spinStart=s.airtime
  }
  const u=grounded?0:Math.min(1,(s.airtime-(s.spinStart||0))/t.spinTime)
  const spin=2*Math.PI*u*u*(3-2*u)
  s.flip=s.trick==='BACKFLIP'?spin:0
  s.rotation=s.trick==='360'?spin:0
  s.whip=damp(s.whip,s.trick==='WHIP'?air*t.whip:0,16,h)
  s.table=damp(s.table,s.trick==='TABLETOP'?air*t.table:0,16,h)
  s.ground=grounded
  s.compression=damp(s.compression,0,9,h)
  s.pitch=damp(s.pitch,grounded?Math.atan(grade):vel.y*.046,17,h)
  s.spin-=h*s.speed/t.radius
  if((keys.KeyW||sprint)&&!keys.KeyS&&grounded)s.crank-=h*Math.min(sprint?16:9,s.speed*(sprint?1.65:1.1))
  const limit=halfWidth(s.d)-.38
  if(Math.abs(s.x)>limit){
   if(Math.abs(vel.x)>t.impact||s.speed>22||(!s.ground&&s.speed>13))return crash('Rail impact')
   s.x=Math.sign(s.x)*(limit-.07);s.yaw=-Math.sign(s.x)*.14
   body.setTranslation({x:s.x,y:p.y,z:p.z},true)
   body.setLinvel({x:0,y:vel.y,z:vel.z*.71},true)
   s.speed*=.71
  }
  if(s.d>=checkpoints[s.cp]){s.cp++;s.notice=2}
  if(s.d>=t.length){s.done=true;s.sprint=false}
 }
 reset()
 return s
}
