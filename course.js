import * as T from './three.js'
export function course(ui,scene,level,p,reset){
 const {$,india,toast,menu,read,save,beep}=ui
 const rings=new T.Group();scene.add(rings)
 let route=india?[[308,1240,146],[308,900,146],[292,465,116],[292,-36,103],[309,-466,90],[194,-931,88],[-66,-1320,104],[-355,-1750,109],[-515,-2170,132],[-520,-2580,128],[-503,-2825,114]]:[[455,-1640,317],[455,-1140,317],[704,-885,259],[1120,-676,234],[1520,-390,210],[1610,68,177],[1375,498,190],[818,748,249],[264,829,296],[-255,798,281],[-804,481,216],[-1078,-125,158]]
 let index=-1,time=0,penalty=0,running=false,stamp=-1
 let active=new T.MeshBasicMaterial({color:0xffc54d}),far=new T.MeshBasicMaterial({color:0xacfdf3,transparent:true,opacity:.5}),g=new T.TorusGeometry(72,3.4,7,68)
 const points=route.map(([x,z,y],i)=>{
  if(i===0)return null
  let o=new T.Mesh(g,far);o.position.set(x,level(x,z)+y,z)
  o.rotation.y=Math.atan2(x-route[i-1][0],z-route[i-1][1]);rings.add(o);return o
 })
 rings.visible=false
 const end=()=>{if(index>0){index=-1;rings.visible=false;$('#mission').hidden=true;running=false}}
 function start(){
  ui.close();reset()
  index=1;time=0;penalty=0;stamp=-1;running=false
  snap();rings.visible=true
  $('#mission').hidden=false;$('#mission').innerHTML=`<span><small id="chrono"></small><b id="goal"></b></span><button id="backRing">Reset +5s</button><button id="endRun" aria-label="Leave race">×</button>`
  $('#backRing').onclick=()=>{penalty+=5;snap()};$('#endRun').onclick=end
  toast('Fly through the gold rings. Move forward to start the clock.',3600)
 }
 function snap(){
  let [x,z,y]=route[index-1]
  Object.assign(p,{x,z,y,yaw:Math.atan2(route[index][0]-x,z-route[index][1])})
  for(let i=1;i<points.length;i++){points[i].visible=i>=index;points[i].material=i===index?active:far}
 }
 function tick(dt,velocity){
  if(index<0)return
  if(Math.abs(velocity)>.5)running=true
  if(running)time+=dt
  let [x,z,y]=route[index],d=Math.hypot(x-p.x,z-p.z,y-p.y+level(x,z)-level(p.x,p.z))
  let bearing=Math.atan2(x-p.x,p.z-z)-p.yaw
  bearing=Math.atan2(Math.sin(bearing),Math.cos(bearing))
  if(d<=74){
    points[index++].visible=false;beep(600,.16,1220)
    if(index===route.length){
      const best=read('ringRecord'),total=time+penalty
      if(!best||total<best)save('ringRecord',total)
      end()
      ui.modal('Flight complete',`<p>${route.length-1} rings · ${time.toFixed(1)} s flying · ${penalty} s in penalties</p><h3>${total.toFixed(1)} s · Best ${read('ringRecord').toFixed(1)} s</h3>${menu('doRace','reset','Try again')+menu('freeGo','fly','Keep flying')}`,()=>{$('#doRace').onclick=start;$('#freeGo').onclick=ui.close})
      return
    }
    points[index].material=active;stamp=-1
  }
  if(time>=stamp||!running){
   stamp=time+.082;$('#chrono').textContent=`Ring ${index} / ${points.length-1} · ${(time+penalty).toFixed(1)} s`
   $('#goal').textContent=`${Math.abs(bearing)<.12?'↑':bearing>0?'→':'←'} ${Math.round(d)} m · ${y>p.y+37?'Climb':y<p.y-37?'Descend':'Hold height'}`
  }
 }
 return {start,tick,end,get active(){return index>0}}
}
