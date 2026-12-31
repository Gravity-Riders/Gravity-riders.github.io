import * as T from 'three'
import {createRide} from './physics.js'
import {t,districts,turns,ramps} from './config.js'
import {slope} from './slope.js'
import {bike} from './bike.js'
import {cameraRig} from './camera.js'

const el=id=>document.getElementById(id)
async function init(){
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 document.body.prepend(renderer.domElement)
 const camera=new T.PerspectiveCamera(t.fov,1,.035,750)
 const scene=new T.Scene()
 let dirty=true
 const resize=()=>{
  dirty=true
  renderer.setPixelRatio(Math.min(t.pixelRatio,devicePixelRatio))
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 resize();window.addEventListener('resize',resize)
 const s=await createRide()
 const updateSlope=slope(scene),updateBike=bike(scene),updateCamera=cameraRig(camera)
 let keys={},first=false,paused=false,jump=false,acc=0,last=performance.now()
 let best=0,record=false
 const saveKey='ridgeline-urban-2400-v2'
 try{best=Number(localStorage.getItem(saveKey))||0}catch{}
 const time=n=>Math.floor(n/60)+':'+(Math.floor(n*100)%6000/100).toFixed(2).padStart(5,'0')
 function overlay(){
  dirty=true
  el('overlay').hidden=!paused&&!s.done
  el('title').textContent=s.done?(record?'New best':'Finished'):'Paused'
  el('summary').innerText=s.done?time(s.elapsed)+'  ·  '+s.landings+' landings  ·  '+s.crashes+(s.crashes===1?' crash':' crashes'):'Q  Whip     E  Tabletop     F  Backflip     X  360'
  el('restart').hidden=s.done
  el('resume').hidden=false
  el('resume').textContent=s.done?'Ride again  ·  R':'Resume  ·  Esc'
  keys={};jump=false;acc=0
 }
 function reset(full=false){
  if(full||s.done||(!s.started&&!s.elapsed)){s.reset();record=false}
  else if(s.started)s.recover()
  paused=false;overlay();updateCamera(s,first,1)
 }
 function pause(){if(!s.done){paused=!paused;overlay()}}
 function view(){if(paused||s.done)return
  dirty=true;first=!first;el('mode').textContent=first?'FIRST PERSON':'CHASE'
  updateCamera(s,first,1)
 }
 el('pause').onclick=pause;el('view').onclick=view
 el('restart').onclick=()=>reset(true)
 el('resume').onclick=()=>s.done?reset():pause()
 window.addEventListener('blur',()=>{if(!paused&&s.started)pause();keys={}})
 window.addEventListener('keydown',e=>{
  if(e.code==='Space')e.preventDefault()
  if(e.repeat)return
  if(e.code==='Escape')return pause()
  if(e.code==='KeyR')return reset()
  if(e.code==='KeyC')return view()
  if(paused||s.done)return
  if(e.code==='Space')jump=true
  keys[e.code]=true;dirty=true
 })
 window.addEventListener('keyup',e=>delete keys[e.code])
 reset()
 function frame(now){
  const dt=Math.min(.1,(now-last)/1000);last=now
  if(!paused&&!s.done&&!document.hidden&&(dirty||s.started||jump||keys.KeyW||keys.ShiftLeft||keys.ShiftRight)){
   dirty=false
   acc+=dt
   while(acc>=t.step){
    s.tick(keys,jump);jump=false;acc-=t.step
    if(s.done){
     if(s.done&&(!best||s.elapsed<best)){
      record=true;best=s.elapsed
      try{localStorage.setItem(saveKey,String(best))}catch{}
     }
     overlay();break
    }
   }
   updateCamera(s,first,dt)
   updateBike(s,first);updateSlope(s,renderer,camera)
   el('status').hidden=s.started
   el('race').hidden=!s.started&&!s.elapsed&&!best
   el('clock').textContent=time(s.elapsed)
   el('record').textContent='BEST  '+(best?time(best):'—')
   el('district').textContent='0'+(s.cp+1)+'   /   '+districts[s.cp].toUpperCase()+'   ·   2.4 KM'
   el('boost').hidden=!s.sprint
   el('distance').textContent=Math.max(0,Math.ceil(t.length-s.d))+' M LEFT'
   el('checkpoint').textContent='CP '+s.cp+' / 7'
   el('progress').style.setProperty('--pct',100*s.d/t.length+'%')
   const turn=turns.find(([a,l])=>s.d>=a-34&&s.d<a+l)
   const ramp=ramps.find(([a,l])=>s.d>=a-16&&s.d<a+l)
   el('hint').textContent=!s.started?'':s.notice?'CHECKPOINT  0'+s.cp:
    turn?(s.speed>t.cornerSpeed?'BRAKE   ·   ':'')+(turn[2]>0?'RIGHT  ›':'‹  LEFT'):
    ramp&&s.ground?(ramp[5]?'DROP   ·   Q / E ONLY':ramp[2]>=3?'BIG AIR   ·   F / X':'RAMP   ·   Q / E'):''
   if(!s.ground&&s.airtime<.4&&!s.trick&&s.y<1.2)el('hint').textContent='SHORT AIR   ·   Q / E ONLY'
   if(s.crash)el('hint').textContent=s.crash.toUpperCase()+'  ·  RECOVERING'
   document.body.classList.toggle('impact',!!s.crash)
   el('trick').hidden=s.crash||s.ground&&!s.flash
   el('trick').textContent=(s.trick||'AIR')+'  /  '+s.airtime.toFixed(2)+' S'+(s.flash?'  ·  LANDED':'')
   document.querySelector('footer').hidden=s.started
   el('speed').textContent=String(Math.round(s.speed*3.6)).padStart(2,'0')
   el('meter').style.setProperty('--v',Math.min(100,s.speed/t.max*100)+'%')
   renderer.render(scene,camera)
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
init().catch(error=>{el('title').textContent='Could not load slope';console.error(error)})
