import * as T from './three.js'
import {elevation} from './terrain.js'
import {grove} from './flora.js'
import {stage,ground,cityBlocks,radar,frame,sizeCam,seed,inst,shadow,clamp,sin,cos,PI,atan2,hypot,abs,min,max,turn,lerp,inside} from './scene.js'
const fmt=t=>Math.floor(t/60)+' ∶ '+(t%60).toFixed(1).padStart(4,'0')
let cache
const get=()=>cache??=fetch('./reserves.json').then(r=>r.json())
export async function destinations(ui){
 const {$,$$,escape,modal,menu,park,start,read}=ui
 const list=await get(),order=list.map((q,i)=>i)
 if(park)order.push(...order.splice(0,16))
 modal('Fly to a reserve',`<p>${park?'Cape Town · 16 City reserves and 10 Table Mountain stops':'Johannesburg · Reserves, parks and gardens'}<br>Choose a destination to fly in. Land at the flag to begin a timed run.</p><input id="findtrail" class="search" type="search" placeholder="Search by reserve, trail or area" aria-label="Search reserves"><div class="rlist list"></div><p class="smallnote">The courses are in-game challenges. Mapped segments may include approach paths. Access rules vary by site. Use the park’s own maps for a visit.</p>`,()=>{
  const draw=()=>{
   const query=$('#findtrail').value.trim().toLowerCase()
   $('.rlist').innerHTML=order.filter(i=>(list[i].region+' '+list[i].name).toLowerCase().includes(query)).map(i=>{
    let a=list[i],t=read('trail'+i,0)
    return menu('trail'+i,'fly',escape(a.name),escape(a.region)+' · '+a.length+' m<br>'+a.kind+(t?' · Best '+fmt(t):''))
   }).join('')||'<p>No matching destinations.</p>'
   $$('.rlist button').forEach(b=>b.onclick=()=>start('reserve-'+b.id.slice(5)))
  }
  draw();$('#findtrail').oninput=draw
 },true)
}
function pathFollower(trail){
 const cum=[0]
 for(let i=1;i<trail.length;i++)cum.push(cum[i-1]+hypot(trail[i][0]-trail[i-1][0],trail[i][1]-trail[i-1][1]))
 const len=cum.at(-1)
 function at(s){
  s=clamp(s,0,len)
  let i=1
  while(i<cum.length-1&&cum[i]<s)i++
  let a=trail[i-1],b=trail[i],k=(s-cum[i-1])/max(.001,cum[i]-cum[i-1])
  return {x:lerp(a[0],b[0],k),z:lerp(a[1],b[1],k)}
 }
 const bearing=(s,d=4)=>{let a=at(s-d),b=at(s+d);return atan2(b.x-a.x,a.z-b.z)}
 return {at,bearing,len}
}
export async function create(ui,renderer,which){
 const {park,$,icon,menu,modal,toast,read,save,beep,pressed,pad,start,escape}=ui
 const index=+which.split('-')[1],list=await get(),q=list[index]
 const data=await fetch('./'+q.file).then(r=>r.json())
 const {at,bearing,len}=pathFollower(data.trail),level=elevation(data)
 const world=stage(renderer,1640,45),{scene,cam}=world,tiles=ground(scene,data),blocks=cityBlocks(scene,data,ui.slug)
 const r=seed(2463+index),{put,flush}=inst(scene),trees=grove(scene)
 const co=tiles.c,nav=radar(ui,data,tiles.chart)
 const [mdl,plane]=await Promise.all(park?[import('./meerkat.js'),import('./glider.js')]:[import('./actors.js'),import('./heli.js')])
 const hero=park?mdl.makeMeerkat():mdl.person(),ride=park?plane.glider():plane.helicopter()
 hero.root.traverse(n=>n.frustumCulled=false);scene.add(hero.root,ride.root)
 const shade=shadow(scene,.48,.435)
 const points=[{name:'Start',...at(0)},{name:'Finish',...at(len),color:'#a7f9ce'}]
 const wet=data.land.filter(a=>a[0]===0),mountain=park&&q.alt>210
 const stride=min(62,max(34,len/9)),hurdles=[]
 // The challenge follows the mapped centreline. The flags and hurdles are game props.
 co.beginPath();for(let p of data.trail)co.lineTo(...p);co.lineWidth=4;co.strokeStyle='#c8a876';co.stroke()
 const ribbon=[],uv=[]
 for(let j=0;j<=Math.ceil(len/.72);j++){
   let s=min(len,j*.72),{x,z}=at(s),a=bearing(s,1.45)
   for(let k of [-1,1]){
    const u=x+k*cos(a)*1.47,v=z+k*sin(a)*1.47
    ribbon.push(u,level(u,v)+.088,v)
    uv.push(k,s*.14)
   }
   if(s%9<.72){
    let side=r()<.5?-1:1
    const u=x+side*cos(a)*(3.3+r()*4.6),v=z+side*sin(a)*(3.3+r()*4.6)
    if(!blocks.at(u,v))trees.plant(u,level(u,v)-.11,v,mountain?1+r()*2.5:2+r()*8)
   }
   if(r()<.75){
    let k=(r()>.5?-1:1)*(1.9+r()*2),u=x+cos(a)*k,v=z+sin(a)*k
    put('leaf',u,level(u,v),v,r()*1.68+.5,r()*.91+.29,r()+.7,mountain?0x827563:r()<.5?0x6a7139:0x626533,r()*5)
    for(let f=0;f<9;f++)put('cone',u+r()-.5,level(u,v)+.154,v+r()-.5,.077,.14+r()*.55,.077,r()>.4?0x998341:0x715d32,r(),r()-.5)
   }
 }
 let geo=new T.BufferGeometry(),ix=[]
 for(let i=2;i<ribbon.length/3;i+=2)ix.push(i-2,i-1,i,i-1,i+1,i)
 geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(ribbon,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({color:0xc8a579,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})
 const lane=new T.Mesh(geo,mat);lane.receiveShadow=true;scene.add(lane)
 for(let s=0;s<len+14;s+=14){
  let u=min(len,s),{x,z}=at(u),a=bearing(u)
  for(let side of [-1,1]){
    let b=x+cos(a)*side*1.42,d=z+sin(a)*side*1.42,y=level(b,d)
    let t=u===0||u===len?2.9:.62
    put('tube',b,y+t/2,d,.095,t,.095,0x63432c)
    put('box',b,y+t,d,.112,.22,.112,0xfed398)
    put('box_glow',b,y+t*.86,d,.12,.104,.12,0xf0973d)
    if(t>2)put('box',b+side*cos(a)*.48,y+t-.32,d+side*sin(a)*.48,.94,.59,.08,u?0x277f66:0xdda031,-a)
  }
 }
 for(let s=stride;s<len-19;s+=stride){
  let {x,z}=at(s),a=bearing(s)
  hurdles.push({s,hit:false})
  put('box',x,level(x,z)+.32,z,2.87,.25,.25,0xa7471f,-a)
  for(let k=-3;k<=3;k+=2)put('box',x+k*.332*cos(a),level(x,z)+.32,z+k*.332*sin(a),.24,.27,.26,0xffe097,-a)
 }
 for(let i=0;i<1210;i++){
  let x=r()*2480-1240,z=r()*2480-1240,y=level(x,z)
  if(blocks.at(x,z)||wet.some(a=>inside(x,z,a))||data.trail.some(([u,v])=>abs(u-x)<7&&abs(v-z)<7))continue
  const h=mountain?1.8+r()*5:4+r()*11
  put('leaf',x,y+h*.41,z,h*.83,h,h*.93,r()<.63?0x48572e:0x6f763f,r()*5)
 }
 flush();trees.flush();tiles.dirty()
 const p={...at(0),yaw:bearing(0),y:0}
 let state='',s=0,time=0,score=0,penalty=0,step=0,leap=0,face=false,bump=0,anim=0,orbit=0,pitch=.29,speed=0,bank=0,stamp=-1,arrival=0
 $('#game').classList.add('trial')
 $('#stat').innerHTML=icon('map')+`<span><small>${q.kind}</small><b>${escape(q.name)}</b></span>`
 const launch=()=>{
  state='fly';p.y=max(60,blocks.at(p.x,p.z)+30);p.yaw=bearing(s);speed=0;pitch=.27;arrival=s===0?2.75:0;face=false
  ride.root.visible=true;hero.root.visible=park;shade.visible=false
  $('#mission').hidden=true
  $('#modes').innerHTML=`<button class="selected" id="runNow">${icon('flag')}Land & run</button><button id="switch">${icon('fly')}Reserves</button>`
  $('#runNow').onclick=run;$('#switch').onclick=ui.reserves
  ui.buttons([['KeyQ','down','Fly down'],['KeyE','up','Climb']])
  ui.hint([['WASD','Flight'],['Q E','Altitude'],['L','Land & run'],['C','Camera']])
 }
 function run(){
  state='run';s=0;score=time=penalty=step=leap=0;speed=0;face=false;orbit=0;arrival=0
  Object.assign(p,at(0),{yaw:bearing(0),y:0})
  for(let h of hurdles)h.hit=false
  ride.root.visible=false;hero.root.visible=shade.visible=true
  $('#mission').hidden=false
  $('#modes').innerHTML=`<button id="backUp">${icon('fly')}Fly</button><button id="switch">${icon('flag')}Reserves</button>`
  $('#backUp').onclick=launch;$('#switch').onclick=ui.reserves
  ui.hint([['W','Run'],['Shift','Sprint'],['Space','Jump'],['C','Face']])
  ui.buttons([['ShiftLeft','Sprint'],['Space','Jump']]);toast('Hold W to run. Jump the striped bars to avoid penalties.',3800)
 }
 function finish(){
  state='end';const key='trail'+index,prev=read(key,0),best=prev?min(prev,time+penalty):time+penalty
  save(key,best);beep(530,.42,995)
  modal('Trail complete',`<h3>${escape(q.name)} · ${q.length} m</h3><p>${fmt(time+penalty)} · Personal best ${fmt(best)}<br>${score} clean jumps · ${penalty} s in penalties</p>${menu('again','reset','Run again')+menu('nextTrail','fly','Fly to another reserve')+menu('end','home','Title screen')}`,()=>{
   $('#again').onclick=()=>{ui.close();run()};$('#nextTrail').onclick=()=>{state='fly';launch();ui.reserves()};$('#end').onclick=ui.home
  },false,()=>{ui.close();launch()})
 }
 function map(){
  modal(escape(q.name),`<div class="maplayout"><div class="chart"><canvas id="bigmap"></canvas></div><div><h3>${q.kind} · ${q.length} m</h3><p>${escape(q.region)}<br>${q.lat.toFixed(5)}°, ${q.lon.toFixed(5)}°</p>${menu('repeat','flag','Start a timed run')+menu('change','fly','Other reserves')+menu('city','home',park?'Return to the garden':'Return to Johannesburg')}<p><a href="${escape(q.source)}" target="_blank" rel="noopener">Park information ↗</a></p></div></div>`,()=>{
   nav.full(p,points,()=>{},data.trail)
   $('#repeat').onclick=()=>{ui.close();run()};$('#change').onclick=ui.reserves;$('#city').onclick=()=>start(park?'garden':'atlas')
  },true)
 }
 function tick(dt){
  const gas=Number(pressed('KeyW','ArrowUp'))-Number(pressed('KeyS','ArrowDown'))+pad.y
  const steer=Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft'))+pad.x
  const boost=pressed('ShiftLeft','ShiftRight')||pad.y>.75
  anim+=dt
  if(state==='fly'){
   if(steer||gas||pressed('KeyE','KeyQ'))arrival=0
   if(arrival){
    const f=(arrival/2.75)**2,a=at(s),yaw=bearing(0)
    p.x=a.x-180*sin(yaw)*f;p.z=a.z+180*cos(yaw)*f;p.y=66+130*f;p.yaw=yaw;arrival=max(0,arrival-dt)
   }else{
    speed=lerp(speed,clamp(gas,-1,1)*(boost?134:59),min(1,dt*5))
    p.yaw+=steer*1.31*dt
    p.x=clamp(p.x+dt*sin(p.yaw)*speed,-1280,1280);p.z=clamp(p.z-dt*cos(p.yaw)*speed,-1280,1280)
    p.y=clamp(p.y+(Number(pressed('KeyE'))-Number(pressed('KeyQ')))*dt*45,blocks.at(p.x,p.z)+5,680)
   }
   bank=lerp(bank,-steer*.21,min(1,dt*5))
   let y=p.y+level(p.x,p.z)+.078*sin(anim*2)
   ride.root.rotation.set(-speed*.0007,-p.yaw,bank,'YXZ');ride.root.position.set(p.x,y,p.z);ride.animate(anim,abs(speed)/134)
   if(park){hero.root.position.copy(ride.root.position);hero.root.rotation.copy(ride.root.rotation);hero.animate(anim,0,'glide')}
   let a=p.yaw+(face?PI+.19:park?-.07:-.45),b=face?.17:pitch+.135,d=(park?6:16)*max(1,.95/cam.aspect)
   frame(cam,p.x-sin(a)*d*cos(b),y+(park?1.14:.22)+sin(b)*d,p.z+cos(a)*d*cos(b),a,b-.135)
  }else{
   speed=lerp(speed,gas>0||boost?boost?13.4:8.45:0,min(1,dt*12))
   if(s>0||speed>.02)time+=dt
   s=min(len,s+speed*dt)
   if(!leap&&pressed('Space'))leap=.88
   leap=max(0,leap-dt);p.y=6.4*leap*(.88-leap)
   const pos=at(s)
   p.x=pos.x;p.z=pos.z;p.yaw=turn(p.yaw,bearing(s,3.3),min(1,dt*9.4))
   let y=level(p.x,p.z)+.12
   let k=hurdles[step]
   if(k&&s>=k.s){step++;if(p.y<.41){penalty+=3;beep(245,.18,125);toast('Missed jump · +3 s',940)}else{score++;beep(640,.12,880)}}
   hero.root.position.set(p.x,y+p.y,p.z);hero.root.rotation.set(0,-p.yaw,0)
   hero.animate(anim,min(1,speed/9),park?leap?'jump':speed>.3?'run':'idle':p.y/1.24)
   shade.position.set(p.x,y+.01,p.z)
   let a=p.yaw+orbit+(face?PI:0),d=park?3.67:5.2,u=p.x-sin(a)*d,v=p.z+cos(a)*d
   let cy=max(y+(park?1.43:2.1)+p.y*.35,level(u,v)+1.07)
   const next=at(s+(face?0:3.34))
   cam.position.set(u,cy,v);cam.lookAt(lerp(p.x,next.x,.64),lerp(y,level(next.x,next.z),.64)+(park?.42:.91)+p.y*.44,lerp(p.z,next.z,.64))
   if(s>=len&&state==='run')finish()
  }
  const fly=state==='fly'
  if(anim>stamp){
   stamp=anim+.09
   $('#meter').innerHTML=fly?`<b>${Math.round(p.y)}</b> m high`:`<b>${fmt(time+penalty)}</b>`
   if(!fly)$('#mission').innerHTML=`<span><small>${Math.round(s)} / ${q.length} m</small><b>${hurdles[step]?'Jump in '+Math.ceil(hurdles[step].s-s)+' m':'To the finish'}</b></span>`
   nav.draw(p,fly?max(405,p.y*4):112,points,data.trail)
  }
  blocks.view(p.x,p.z,fly?1720:560)
  world.follow(p.x,p.z,level(p.x,p.z));world.sun.castShadow=true
  renderer.render(scene,cam)
 }
 launch()
 return {night(on){world.light(on?2:0);blocks.dark.value=on?1:0},tick,mode:which,map,resize:()=>sizeCam(cam),dispose:world.dispose,
  look(dx,dy){arrival=0;if(state==='fly'){p.yaw+=dx*.004;pitch=clamp(pitch+dy*.003,-.31,1.15)}else orbit+=dx*.005},
  press(k){if(k==='KeyL'||k==='KeyF')state==='fly'?run():launch();if(k==='KeyR')ui.reserves();if(k==='KeyC')face=!face;if(k==='Space'&&state==='run'&&!leap)leap=.88},
  extra:()=>menu('toCity','home',park?'Return to garden':'Return to Johannesburg'),bindExtra:()=>$('#toCity').onclick=()=>start(park?'garden':'atlas')
 }
}
