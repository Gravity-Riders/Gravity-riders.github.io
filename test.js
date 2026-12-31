import assert from 'node:assert/strict'
import {createRide} from './src/physics.js'
import {t,turns,checkpoints} from './src/config.js'
const s=await createRide()
function run(keys,n){for(let i=0;i<n;i++)s.tick(keys)}
run({},120)
assert.equal(s.d,0)
run({KeyW:true},120)
const normal=s.speed,cadence=-s.crank
run({},60)
assert(s.speed>normal)
s.reset()
run({ShiftLeft:true},120)
assert(s.speed>normal&&-s.crank>cadence)
run({KeyS:true},150)
assert(s.speed<.05)
s.reset()
run({KeyW:true,KeyD:true},90)
assert(s.x>0&&s.lean<0)
s.reset()
run({KeyW:true,KeyA:true},90)
assert(s.x<0&&s.lean>0)
s.reset()
s.tick({},true)
run({KeyF:true},150)
assert.equal(s.crash,'Incomplete rotation')
const landedAt=s.elapsed
run({},165)
assert(!s.crash&&s.started&&s.elapsed>landedAt+1&&s.speed>0)
s.reset()
for(let j=0;j<800&&!s.crash;j++)s.tick({ShiftRight:true,KeyD:true})
assert.equal(s.crash,'Rail impact')
const hit=s.d
run({},180)
assert(!s.crash&&s.started&&s.d>hit&&s.speed>0&&s.crashes===1)
function ride(until,key){
 for(let i=0;i<24000&&s.d<until&&!s.crash&&!s.done;i++){
  const bend=turns.some(([a,len])=>s.d>a-14&&s.d<a+len+1)
  s.tick({KeyW:true,KeyS:bend&&s.speed>15,[key]:s.d%300>230})
  assert(Number.isFinite(s.d))
 }
 assert(!s.crash,s.crash)
 assert(s.d>=until)
}
for(const key of ['KeyF','KeyX']){
 s.reset()
 ride(t.length,key)
 assert(s.done&&s.cp===7&&s.landings===24)
 assert(s.trick===(key==='KeyX'?'360':'BACKFLIP'))
 console.log('Completed',s.d,'m with',key,s.landings,'landings',s.elapsed.toFixed(2),'seconds')
}
s.reset()
ride(344,'KeyQ')
const clock=s.elapsed
s.recover()
assert.equal(s.d,checkpoints[0])
assert.equal(s.elapsed,clock+t.penalty)
ride(640,'KeyE')
assert.equal(s.cp,2)
for(let j=0;j<800&&!s.crash;j++)s.tick({ShiftRight:true,KeyD:true})
assert(s.crash)
const impact=s.d,stamp=s.elapsed
run({KeyW:true},180)
assert(s.cp===2&&s.elapsed>stamp+1.4&&s.d>impact&&!s.crash&&s.started)
console.log('Automatic rolling recovery passed at',impact.toFixed(1),'m')
console.log('Sprint, steering, brakes, jumps, crashes, timer and checkpoint recovery passed')