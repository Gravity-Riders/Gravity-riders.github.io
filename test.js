import assert from 'node:assert/strict'
import {createRide} from './src/physics.js'
import {createRace,driver} from './src/race.js'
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
s.reset()
for(let i=0;i<1750&&s.d<100&&!s.crash;i++)s.tick({KeyW:true})
assert(s.x< -2.9||s.crash,'Missing steering should take the bike to the outside of a right turn')
console.log('No-input first bend',s.d,s.x,s.crash)
s.reset()
for(let i=0;i<1800&&s.d<117&&!s.crash;i++){
 s.tick({KeyW:true,KeyS:s.d>58&&s.speed>15,KeyD:s.d>80&&s.d<88.2})
}
assert(s.d>=117&&!s.crash&&Math.abs(s.x)<.5)
console.log('Keyboard-only right turn passed')
function ride(until,key){
 for(let i=0;i<24000&&s.d<until&&!s.crash&&!s.done;i++){
  const bend=turns.some(([a,len])=>s.d>a-14&&s.d<a+len+1)
  s.tick({KeyW:true,stick:driver(s,-s.x),KeyS:bend&&s.speed>15,[key]:s.d%300>230})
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
s.reset()
const race=await createRace(s)
assert.equal(race.rivals.length,4)
const grid=race.rivals.map(r=>r.ride.d)
run({},120)
race.sync()
assert.deepEqual(race.rivals.map(r=>r.ride.d),grid)
run({ShiftLeft:true},360)
race.sync()
assert(race.position()<5)
const before=race.rivals[0].ride.d
s.recover()
race.sync()
assert(race.rivals[0].ride.d>before)
assert.equal(race.position(),5)
const paused=race.rivals.map(r=>r.ride.d)
race.sync()
assert.deepEqual(race.rivals.map(r=>r.ride.d),paused)
s.reset()
race.reset()
assert.deepEqual(race.rivals.map(r=>r.ride.d),grid)
for(let i=0;i<24000&&!s.done;i++){
 const bend=turns.some(([a,l])=>s.d>a-14&&s.d<a+l+1)
 s.tick({KeyW:true,stick:driver(s,-s.x),KeyS:bend&&s.speed>15})
 race.sync()
}
assert(s.done)
const ahead=race.rivals.filter(r=>r.ride.done).length
assert.equal(race.position(),ahead+1)
console.log('Full pack race finished at position',race.position())
// Simulate a slower racer still on course so the remaining AI riders finish.
s.elapsed=200
race.sync()
for(const {kit,ride:b} of race.rivals){
 assert(b.done&&b.cp===7&&b.landings>=10)
 console.log(kit.name,b.elapsed.toFixed(2),'seconds',b.landings,'landings')
}
