import {lion} from './lion.js'
import {prince} from './prince.js'
import * as T from './three.js'
import {person} from './actors.js'
import {helicopter} from './heli.js'
import {jetAuto} from './tuktuk.js'
import {vimana} from './vimana.js'
import {clamp,sin,cos,frame,lerp,turn} from './scene.js'
import {chariot} from './chariot.js'
export const heroes=[
 [0,'Aditya Chola I','Imperial Cholas'],[14,'Aditya Karikalan','Crown prince · Aditya II'],[15,'Karikala Chola','Early Cholas'],
 [16,'Vijayalaya','Imperial Cholas'],[17,'Parantaka I','Imperial Cholas'],[18,'Gandaraditya','Imperial Cholas'],[19,'Arinjaya','Imperial Cholas'],
 [20,'Sundara Chola','Parantaka II'],[21,'Uttama Chola','Imperial Cholas'],[22,'Rajaraja I','Imperial Cholas'],[23,'Rajendra I','Imperial Cholas'],
 [24,'Rajadhiraja I','Imperial Cholas'],[25,'Rajendra II','Imperial Cholas'],[26,'Virarajendra','Imperial Cholas'],[27,'Athirajendra','Imperial Cholas'],
 [28,'Kulottunga I','Later Cholas'],[29,'Vikrama Chola','Later Cholas'],[30,'Kulottunga II','Later Cholas'],[31,'Rajaraja II','Later Cholas'],
 [32,'Rajadhiraja II','Later Cholas'],[33,'Kulottunga III','Later Cholas'],[34,'Rajaraja III','Later Cholas'],[35,'Rajendra III','Later Cholas'],
 [13,'Kundavai','Chola princess'],[12,'Ravan','Ramayana · Epic king']
]
export const heroName=id=>heroes.find(h=>h[0]===id)?.[1]||heroes[0][1]
export const royal=id=>id===0?prince():person(true,id)
export const fleet=india=>(india?['solo','vimana','chariot','lion','yali','jet','heli']:['heli','jet']).concat('view')
const titles={lion:'Winged lion',yali:'Winged Yali',solo:'Unaided flight',vimana:'Pushpaka Vimana',jet:'Jet tuk-tuk',heli:'Helicopter',view:'Free camera',chariot:'Royal chariot'}
export const titleOf=id=>titles[id]
export function aircraft(id,india,hero){
 let pilot,ship,second
 const mount=id==='lion'||id==='yali'
 switch(id){
  case 'vimana':ship=vimana();break
  case 'lion':case 'yali':ship=lion(id==='yali');break
  case 'chariot':ship=chariot();break
  case 'jet':ship=jetAuto(india);break
  case 'heli':ship=helicopter();break
  default:ship={root:new T.Group(),animate(){}}
 }
 const root=new T.Group()
 root.add(ship.root)
 if(india&&['solo','vimana','chariot','lion','yali','jet','heli'].includes(id)){
  pilot=royal(hero)
  const a=pilot.root
  if(id==='jet'){a.scale.multiplyScalar(.66);a.position.set(0,-.53,-.78)}
  if(id==='heli'){a.scale.multiplyScalar(.78);a.position.set(.34,-.72,-1.28)}
  if(id==='chariot')a.position.y=.92
  if(id==='vimana'){
   const crimson=0x981832,brass=0xe8a735
   for(const [w,h,d,y,z,color] of [[.64,.37,.52,.19,.19,brass],[.69,.115,.55,.411,.18,crimson],[.73,.07,.58,.339,.18,brass],[.66,.59,.085,.681,.428,brass],[.58,.53,.091,.674,.398,crimson]]){
    let o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
    o.position.set(0,y,z);root.add(o)
   }
   for(let side of [-1,1])for(let j=0;j<7;j++){
    let o=new T.Mesh(new T.SphereGeometry(j===6?.047:.021,12,9),new T.MeshStandardMaterial({color:0xffdf85}))
    o.position.set(side*.291,.44+j*.092,.48);root.add(o)
   }
   a.position.set(0,hero===0?-.38:-.292,.18)
  }
  if(mount){
   a.position.set(0,hero===0?1.087:1.185,-.24)
   second=royal(hero===13?0:13)
   second.root.position.set(0,hero===13?1.087:1.185,.365)
   root.add(second.root)
  }
  root.add(a)
 }
 const [distance,offset,bias]=({lion:[9.44,1.63,-.82],yali:[9.44,1.63,-.82],heli:[16,.45,-.49],jet:[8.25,.1,-.055],solo:[3.92,.87,-.63],vimana:[12.35,.61,-.64],chariot:[8.4,1.19,-.83],view:[0,0,0]})[id]
 let bank=0,angle=bias,side=0
 function animate(t,speed=0,air=true){
  ship.animate(t,speed,!air)
  if(pilot){
   const seated=['vimana','jet','heli'].includes(id)
   pilot.animate(t,0,0,id==='solo',mount?2:seated)
   if(mount){
    second.animate(t,0,0,false,2)
    for(let rig of [pilot,second])for(let [side,sign] of [['L',-1],['R',1]]){
     const b=n=>rig.root.getObjectByName(n+side)
     if(!b('Thigh'))continue
     b('Thigh').rotation.set(.895,0,sign*1.132);b('Knee').rotation.set(-1.015,0,-sign*.227)
     b('Ankle').rotation.set(.14,0,-sign*.2);b('Shoulder').rotation.x=.45;b('Elbow').rotation.x=.9
    }
   }
   if(seated&&hero!==0){
    for(let d of ['L','R']){
     const b=n=>pilot.root.getObjectByName(n+d)
     b('Thigh').rotation.x=1.43;b('Knee').rotation.x=-1.39;b('Shoulder').rotation.x=.4;b('Elbow').rotation.x=.91
    }
   }
   if(id==='chariot'){
     for(let d of ['L','R']){
      const b=pilot.root.getObjectByName('Shoulder'+d)
      if(b){b.rotation.x=.87;pilot.root.getObjectByName('Elbow'+d).rotation.x=.5}
     }
    }
    if(id==='solo'){
    let a=pilot.root;a.rotation.x=-1.31-.165*speed+.019*sin(t*2.2);a.position.set(0,.67+.042*sin(t*2.05)+.16*speed,1.025)
    let l=a.getObjectByName('ShoulderL'),r=a.getObjectByName('ShoulderR')
    if(l&&r){l.rotation.z=-.22;r.rotation.z=.065;l.rotation.x=-.37;r.rotation.x=2.94;a.getObjectByName('Head').rotation.x=1.14;a.getObjectByName('ElbowR').rotation.x=.115}
   }
  }
 }
 function view(cam,p,base,pitch,steer,speed,t,dt,dir,zoom=1){
  if(id==='view'){frame(cam,p.x,base+p.y,p.z,p.yaw,pitch);return}
  const speed01=clamp(Math.abs(speed)/105,0,1)
  animate(t,speed01)
  bank=lerp(bank,-steer*.24,Math.min(1,dt*4))
  const sideAngle=dir===0?bias*(1-.69*speed01):dir===1?0:dir===2?Math.PI-(mount?0:.39):-1.39
  angle=turn(angle,sideAngle,Math.min(1,dt*5))
  const a=p.yaw+angle, distanceFactor=clamp(.96/cam.aspect,1,1.56)
  const d=distance*distanceFactor*zoom, b=clamp(pitch+.195,-.6,1.46)
  const y=base+p.y+.07*sin(t*2)
  root.position.set(p.x,y,p.z)
  root.rotation.set(-speed01*.085,-p.yaw,bank,'YXZ')
  const offsetZ=id==='chariot'?-1:0
  frame(cam,p.x-sin(a)*cos(b)*d-sin(p.yaw)*offsetZ,Math.max(base+1.2,y+offset+sin(b)*d),p.z+cos(a)*cos(b)*d+cos(p.yaw)*offsetZ,a,b-(id==='jet'?.064:id==='vimana'?.091:.114))
 }
 return {id,root,animate,view,distance,offset,pilot}
}
export function hangar(ui,apply){
 const {modal,$,$$,read,save,close,india,icon}=ui
 let hero=read('hero',0),craft=read('craft',india?'solo':'heli')
 const list=fleet(india).filter(id=>id!=='view')
 if(!list.includes(craft))craft=list[0]
 const props=india?`<label class="field">Character<select id="character">${heroes.map(([id,name,era])=>`<option value="${id}" ${id===hero?'selected':''}>${name} · ${era}</option>`).join('')}</select></label>`:''
 modal(india?'Character & transport':'Choose aircraft',`<div class="hangar"><div class="turn"><canvas id="royal" aria-label="Rotate the 3D model"></canvas><div>Drag to rotate ${india?'<button id="detail">Face</button><button id="showRide">Ride</button>':''}</div></div><div class="settings">${props}<div class="field">Transport</div><div class="rides">${list.map(id=>`<button data-ride="${id}">${icon(id==='chariot'?'crown':'fly')}${titles[id]}</button>`).join('')}</div><button class="cta" id="takeoff"></button>${india?'<div class="pair"><button id="toRush" class="cta ghost">History run</button><button id="onFoot" class="cta ghost">Walk</button></div>':''}</div></div>`,()=>{
  const can=$('#royal'),rend=new T.WebGLRenderer({canvas:can,alpha:true,antialias:true})
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.02,80)
  scene.add(new T.HemisphereLight(0xfff3ec,0xffdcc6,1.63))
  for(const [c,x,y,z,i] of [[0xffebc6,-2,3,-3,2.05],[0xffc868,2,1,2,2.65],[0xadcaff,3,1,-3,.59]]){const sun=new T.DirectionalLight(c,i);sun.position.set(x,y,z);scene.add(sun)}
  let angle=.37,x=null,mode=india?'actor':'ride',model,zoom=1,last=0
  function clear(){
   if(!model)return
   scene.remove(model.root)
   model.root.traverse(n=>{n.skeleton?.dispose();n.geometry?.dispose();n.material?.map?.dispose();n.material?.dispose()})
  }
  function refresh(){
   clear()
   $$('[data-ride]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.ride===craft))
   $('#takeoff').innerHTML=icon('fly')+(india?'Fly as '+heroName(hero):'Start flying')
   if(india)$('#onFoot').textContent=['lion','yali'].includes(craft)?'Run':craft==='chariot'?'Drive':'Walk'
   model=mode!=='ride'?royal(hero):aircraft(craft,india,hero)
   angle=mode==='ride'?craft==='yali'?.23:1.07:.32
   scene.add(model.root)
  }
  function launch(m){
    save('hero',hero);save('craft',craft);close()
    if(apply)apply(m,hero,craft);else ui.start(m)
  }
  $('#takeoff').onclick=()=>launch('fly')
  if(india){
   $('#character').onchange=e=>{hero=+e.target.value;mode='actor';refresh()}
   $('#detail').onclick=()=>{mode=mode==='face'?'actor':'face';refresh()}
   $('#showRide').onclick=()=>{mode='ride';refresh()}
   $('#toRush').onclick=()=>launch('rush')
   $('#onFoot').textContent=['lion','yali'].includes(craft)?'Run':'Walk'
   $('#onFoot').onclick=()=>launch(['lion','yali','chariot'].includes(craft)?'ride':'walk')
  }
  $$('[data-ride]').forEach(o=>o.onclick=()=>{craft=o.dataset.ride;mode='ride';refresh()})
  can.onpointerdown=e=>{x=e.clientX;can.setPointerCapture(e.pointerId)}
  can.onpointermove=e=>{if(x!==null){angle-=(e.clientX-x)*.017;x=e.clientX}}
  can.onlostpointercapture=()=>x=null
  refresh()
  function render(ms){
    if(!can.isConnected){clear();rend.dispose();rend.forceContextLoss();return}
    let width=can.clientWidth,height=can.clientHeight
    if(last!==width*10000+height){
     last=width*10000+height;rend.setPixelRatio(Math.min(2,devicePixelRatio));rend.setSize(width,height,false)
     cam.aspect=width/Math.max(1,height);cam.updateProjectionMatrix()
    }
    const face=mode==='face',ride=mode==='ride'&&craft!=='solo'
    const d=ride?model.distance*Math.max(.95,1.17/cam.aspect):face?1.15:3.77
    const y=ride?model.offset:face?1.522:.985, z=ride&&craft==='chariot'?-1.38:0
    const a=angle+.095*sin(ms*.00071)
    cam.position.set(-d*sin(a),y+d*(ride?.34:.05),z-d*cos(a));cam.lookAt(0,y,z)
    model.animate(ms*.001,ride?.24:0,ride?true:0)
    rend.render(scene,cam);requestAnimationFrame(render)
  }
  requestAnimationFrame(render)
 },true)
}
