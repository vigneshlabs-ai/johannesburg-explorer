import * as T from './three.js'
import {stage,frame,sizeCam,seed,clamp} from './scene.js'
import {slugify} from './aerial.js'

// Local metres, Y up. Materials and batches belong to just one visit.
export function atelier(scene){
 const geom={},queues=new Map(),o=new T.Object3D()
 function put(kind,x,y,z,w,h,d,c,roll=0,pitch=0,yaw=0,finish='stone'){
  let key=kind+'-'+finish
  if(!queues.has(key))queues.set(key,[])
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,yaw,roll,'YXZ');o.updateMatrix()
  queues.get(key).push([o.matrix.clone(),new T.Color(c)])
 }
 const box=(...a)=>put('box',...a),ball=(...a)=>put('ball',...a),cyl=(...a)=>put('cyl',...a),ring=(...a)=>put('ring',...a)
 function bar(a,b,w,c,finish='stone',depth=w){
  let v=new T.Vector3(...b).sub(new T.Vector3(...a)),p=new T.Vector3(...a).addScaledVector(v,.5)
  const r=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),'YXZ')
  cyl(p.x,p.y,p.z,w,v.length(),depth,c,r.z,r.x,r.y,finish)
 }
 function mesh(g,m,x=0,y=0,z=0,shadow=true){
  let ob=new T.Mesh(g,m);ob.position.set(x,y,z);scene.add(ob)
  ob.castShadow=ob.receiveShadow=shadow;return ob
 }
 function finish(){
  for(const [k,ar] of queues){
   let [shape,mat]=k.split('-')
   geom[shape]??=shape==='box'?new T.BoxGeometry():shape==='ball'?new T.SphereGeometry(.5,22,14):shape==='cyl'?new T.CylinderGeometry(.5,.5,1,24):shape==='ring'?new T.TorusGeometry(.46,.04,8,44):new T.ConeGeometry(.5,1,20)
   const m=mat==='light'?new T.MeshBasicMaterial():mat==='glass'?new T.MeshPhongMaterial({shininess:95,transparent:true,opacity:.17,depthWrite:false}):new T.MeshPhongMaterial({shininess:mat==='metal'?54:12,specular:mat==='metal'?0xe8bf84:0x171310})
   const g=new T.InstancedMesh(geom[shape],m,ar.length)
   ar.forEach(([mx,c],i)=>{g.setMatrixAt(i,mx);g.setColorAt(i,c)})
   g.castShadow=mat!=='glass'&&mat!=='light';g.receiveShadow=g.castShadow;scene.add(g)
  }
  queues.clear()
 }
 return {put,box,cyl,ball,bar,ring,mesh,finish}
}
export function paving(world,w,h,color,line,size=1,x=0,z=0,y=0,marble=true){
 const c=document.createElement('canvas');c.width=c.height=512
 let ctx=c.getContext('2d'),r=seed(919)
 ctx.fillStyle=color;ctx.fillRect(0,0,512,512)
 for(let a=0;a<4;a++)for(let b=0;b<4;b++){
  ctx.fillStyle='rgba(56,32,17,'+r()*.085+')';ctx.fillRect(a*128,b*128,128,128)
  ctx.strokeStyle=line;ctx.strokeRect(a*128,b*128,128,128)
 }
 if(marble)for(let i=0;i<130;i++){
  let x=r()*510,y=r()*510
  ctx.strokeStyle=r()>.5?'#483c2e0d':'#fff2d815';ctx.lineWidth=2*r();ctx.beginPath();ctx.moveTo(x,y)
  for(let n=0;n<20;n++)ctx.lineTo(x+=r()*12-4,y+=r()*8)
  ctx.stroke()
 }
 for(let i=0;i<22000;i++){ctx.fillStyle=r()>.5?'#35211011':'#ffe8cc12';ctx.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(w/(size*4),h/(size*4));tex.anisotropy=8
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhongMaterial({map:tex,shininess:38,specular:marble?0x2a2726:0x090706}))
 plane.rotation.x=-Math.PI/2;plane.position.set(x,y,z);plane.receiveShadow=true;world.scene.add(plane);return plane
}
export function panel(scene,text,x,y,z,w,h,yaw=0,bg='#27202a',color='#fff9ea',serif=false){
 const c=document.createElement('canvas');c.width=512;c.height=Math.max(52,Math.round(c.width*h/w))
 const ctx=c.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,512,c.height)
 const fs=Math.floor(Math.min(76,c.height*.62))
 ctx.font=(serif?'500 ':'600 ')+fs+'px '+(serif?'Georgia':'Arial')
 ctx.fillStyle=color;ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.fillText(text,256,c.height*.52,480)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 s.rotation.y=yaw;s.position.set(x,y,z);scene.add(s);return s
}
export function interiors(ui,renderer,special,places,db,ops){
 const {$,india,pressed,pad,icon}=ui
 const locations=places.filter(special.supports),first=locations.find(q=>q.i===(india?10:11))
 let env,model,where,player={},near,now='',clock=0,prevNight=false
 const title=india?'Temple walks':'Mall & Square'
 $('#game').insertAdjacentHTML('beforeend',`<button class="dynamic" id="enterSite" hidden></button>
 <section class="dynamic" id="insideHud" hidden>
 <div id="onFoot"><div id="roomArea"></div><h2 id="roomName"></h2><span id="roomDetail"></span><a id="unitRef" target="_blank" rel="noopener" hidden>Listing ↗</a></div>
 <nav id="insideMenu"><button id="listRooms">${icon('search')} ${india?'Temples':'Stores'}</button><button id="changeRoom"></button><button id="viewDetail"></button><button aria-label="Switch day or night" id="visitTime">${icon('moon')}</button><button id="flyOutside">${icon('fly')} Fly out</button></nav>
 <button id="visitMap" aria-label="Open directory"><canvas width="344" height="278"></canvas></button>
 <div id="visitHelp"><span>WASD to walk · Shift to run · Drag to look · M for directory · F to fly</span><button id="exitSite">Back to city</button></div>
 </section>`)
 const hud=$('#insideHud'),btn=$('#enterSite'),map=$('#visitMap'),ctx=map.querySelector('canvas').getContext('2d')
 function moveTo(p){Object.assign(player,{x:0,z:0,eye:1.64,yaw:0,pitch:0,fov:66},p);sizeCam(env.cam);now='';clock=1}
 function visit(q,opt){
  ui.close();ui.clear();ui.toast('');btn.hidden=true
  ops.prepare(q)
  if(env){model?.reflection?.dispose();env.dispose();renderer.renderLists.dispose()}
  near=null;where=q;env=stage(renderer,india?45:210,india?13:47)
  prevNight=ops.night();env.light(prevNight?2:0)
  env.cam.near=.055;env.sun.shadow.normalBias=.012
  model=special.build(env,q,opt,db,moveTo)
  moveTo(model.start)
  document.body.classList.add('inside');hud.hidden=false
  $('#changeRoom').textContent=india?'Entrance':model.altName
  $('#viewDetail').textContent=india?(model.deity?'See shrine':'View court'):'Lift ↑↓'
  map.hidden=!model.draw
  ui.buttons([['ShiftLeft','Run']]);$('#joy').hidden=false
  $('#view').focus({preventScroll:true})
  history.replaceState(null,'',location.pathname+'?walk=1#'+(slugify(q)||'temple')+(q.minor?'-'+q.i:''))
  tick(0)
 }
 function dismiss(){
  if(!env)return
  document.body.classList.remove('inside')
  hud.hidden=true;model?.reflection?.dispose();env.dispose();env=null;model=null;renderer.renderLists.dispose()
  history.replaceState(null,'',location.pathname+'#'+slugify(where))
 }
 function exit(fly){dismiss();ops.exit(where,fly)}
 function directory(){
  if(!india&&!env)return visit(first)
  special.directory(ui,locations,db,visit,model)
 }
 function alter(){if(india)moveTo(model.start);else visit(places[model.altIndex])}
 function detail(){if(india)moveTo(model.close);else special.lift(ui,places[11],db,visit,model)}
 function tick(dt){
  const n=ops.night()
  if(prevNight!==n){env.light(n?2:0);model.lighting?.(n);prevNight=n}
  const p=player
  const gas=+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')+pad.y
  const slide=+pressed('KeyD')-pressed('KeyA')+pad.x
  p.yaw+=(+pressed('ArrowRight','KeyE')-pressed('ArrowLeft','KeyQ'))*1.82*dt
  const d=Math.min(dt,.08)*(pressed('ShiftLeft','ShiftRight')||pad.y>.88?6.1:2.75)/Math.max(1,Math.hypot(gas,slide))
  const dx=(Math.cos(p.yaw)*slide+Math.sin(p.yaw)*gas)*d,dz=(Math.sin(p.yaw)*slide-Math.cos(p.yaw)*gas)*d
  if(gas||slide){
   if(model.can(p.x+dx,p.z))p.x+=dx
   if(model.can(p.x,p.z+dz))p.z+=dz
   p.eye+=Math.min(.8,dt*5)*(1.64-p.eye)
  }
  const a=model.update?.(p,dt)||model.label
  if(a.title!==now||a.note!==$('#roomDetail').textContent){
   now=a.title;$('#roomName').textContent=a.title;$('#roomDetail').textContent=a.note;$('#roomArea').textContent=a.area
   const link=$('#unitRef');link.hidden=!a.src;if(a.src)link.href=a.src
  }
  if(env.cam.fov!==p.fov){env.cam.fov=p.fov;sizeCam(env.cam)}
  frame(env.cam,p.x,p.eye,p.z,p.yaw,p.pitch)
  env.follow(p.x,p.z,1.6)
  if((clock+=dt)>.06&&model.draw){model.draw(ctx,p);clock=0}
  model.reflection?.render(renderer,p)
  renderer.render(env.scene,env.cam)
 }
 $('#listRooms').onclick=map.onclick=directory
 $('#changeRoom').onclick=alter;$('#viewDetail').onclick=detail
 $('#flyOutside').onclick=()=>exit(true);$('#exitSite').onclick=()=>exit(false)
 $('#visitTime').onclick=()=>$('#time').click()
 $('#insideLink').onclick=$('#skyInteriors').onclick=directory
 btn.onclick=()=>visit(near)
 function proximity(p){
  let q=null,d=Infinity
  if(p)for(const v of locations){
   const dist=Math.hypot(p.x-v.x,p.z-v.z)
   if(dist<(v.minor?45:india?160:240)&&dist<d){q=v;d=dist}
  }
  if(near!==q||btn.hidden===!!q){near=q;btn.hidden=!q;if(q)btn.textContent='Enter '+q.name+'  →'}
 }
 return {directory,visit,dismiss,exit,tick,proximity,get active(){return !!env},
  resize(){if(env)sizeCam(env.cam)},
  look(x,y){player.yaw+=x*.004;player.pitch=clamp(player.pitch+y*.0034,-1.3,1.3)},
  zoom(d){player.fov=clamp(player.fov+d*.035,25,89)},
  press(k){if(k==='KeyF')exit(true);if(k==='KeyL'||k==='Space')detail();if(k==='KeyB')exit(false);if(k==='KeyI')directory();if(k==='KeyR')alter()},
  deepLink(focus){const to=locations.find(q=>q.minor&&(slugify(q)||'temple')+'-'+q.i===location.hash.slice(1));if(location.search.includes('walk=1'))visit(to||(special.supports(focus)?focus:first))},
  quick(){if(near&&!btn.hidden)visit(near);else directory()}
 }
}
