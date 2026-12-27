import * as T from './three.js'
import {clamp,sin,cos,PI,lerp,seed} from './scene.js'
export const slugify=q=>q.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
export function atmosphere(world,blocks){
 const {scene,cam,hemi,sun,sky}=world
 let hour=15.5,weather=0,auto=false,seeded=seed(356),elapsed=0
 const drops=new Float32Array(2100*6)
 for(let i=0;i<drops.length;i+=6){
   drops[i]=seeded()*40-20;drops[i+1]=seeded()*27-13;drops[i+2]=seeded()*40-20
 }
 const geo=new T.BufferGeometry(),a=new T.BufferAttribute(drops,3)
 geo.setAttribute('position',a)
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({transparent:true,opacity:.38,depthWrite:false,color:0xc6ddff}))
 scene.add(rain);rain.frustumCulled=false
 function lighting(){
   const h=(hour-6)/12*PI,high=sin(h),day=clamp((high+.04)*5.1,0,1),amber=clamp(1-Math.abs(high-.04)*2.2,0,1),air=[0,.24,.57,.86][weather]
   const u=sky.material.uniforms,drift=cos(h)
   const color=(c,n,dusk,noon,storm)=>c.set(n).lerp(new T.Color(noon),day).lerp(new T.Color(dusk),amber).lerp(new T.Color(storm).multiplyScalar(.2+.8*day),air)
   color(u.zen.value,0x0d142a,0x64507d,0x3684cc,0x273047)
   color(u.hor.value,0x18243f,0xff996c,0xe4ebe7,0x8a8790)
   color(u.glow.value,0x233859,0xffb458,0xfff7d9,0x4e4856)
   u.light.value.set(drift,Math.max(.033,high),.39)
   sun.color.set(0xffedd7).lerp(new T.Color(0xffa267),amber)
   sun.intensity=.25+day*(1-air*.81)*2.46
   color(hemi.color,0x90adff,0xffdfdc,0xe9f4ff,0xb8c5d4)
   hemi.groundColor.set(0xd1c9b8)
   hemi.intensity=.38+day*(1-.42*air)*1.04
   blocks.dark.value=clamp(1-day+.6*amber+air*.65,0,1)
   scene.fog.color.copy(u.hor.value)
   rain.visible=weather>1
 }
 function tick(t,dt,x,y,z){
  elapsed+=dt
  if(auto){hour=(hour+dt*.33)%24;lighting()}
  sun.position.set(x+cos((hour-6)/12*PI)*141,y+Math.max(48,sin((hour-6)/12*PI)*170),z+63)
  scene.fog.density*=[.83,1.36,1.23,1.58][weather]
  if(weather<2)return
  let k=weather===3?2.7:1
  if(weather===3&&elapsed%8.3<.095)hemi.intensity=3
  else if(weather===3&&!auto)lighting()
  rain.position.copy(cam.position)
  for(let i=0;i<drops.length;i+=6){
   drops[i+1]-=dt*(11+9*k);if(drops[i+1]<-13)drops[i+1]+=27
   drops[i+3]=drops[i]+.046*k;drops[i+4]=drops[i+1]+.38*k;drops[i+5]=drops[i+2]
  }
  a.needsUpdate=true
 }
 lighting()
 return {tick,get hours(){return hour},get auto(){return auto},get weather(){return weather},
  setHour(h){hour=h;lighting()},setWeather(w){weather=w;lighting()},run(on){auto=on}}
}
export function overview(ui,places,air,ops){
 const {$,$$,icon,escape}=ui
 let active=false,rolling=false,q=null,at=0,quiet=false,elapsed=0,timeStamp=0,previousNames=true
 const hash=location.hash.slice(1)
 const priority=ui.india?[14,28,13,12,15,29,1,10,0,6,2]:[11,12,14,15,16,17,18,13,0]
 const ordered=priority.map(i=>places[i]).concat(places.filter(p=>!p.minor&&!priority.includes(p.i)))
 const initial=places.find(p=>slugify(p)===hash||p.minor&&(slugify(p)||'temple')+'-'+p.i===hash)||places[0]
 $('#game').insertAdjacentHTML('beforeend',`<div id="atlas" class="dynamic" hidden>
  <section class="atlas-copy"><button id="openHome">${ui.india?'Trichy':'Johannesburg'} ${icon('home')}</button><h1 id="viewName"></h1><div id="district"></div><p id="description"></p><div class="refList"><a id="clipLink" target="_blank" rel="noopener" hidden>Area video ↗</a><a id="refPhoto" target="_blank" rel="noopener" hidden>Landmark photo ↗</a><a id='osmRef' target='_blank' rel='noopener' hidden>OSM ↗</a><a id='mapRef' target='_blank' rel='noopener' hidden>Google Maps ↗</a></div><button id="enterFromSky" hidden></button></section>
  <button id="searchTown">${icon('search')}Find a place</button>
  <div class="belt"><nav id="sights">${ordered.map(p=>`<button id="focus${p.i}" data-site="${p.i}">${escape(p.name)}</button>`).join('')}</nav>
  <div id="skybar"><button id="skyInteriors">${ui.india?'Temple walks':'Mall &amp; Square'}</button>
    ${ui.india?'<button id="flyChola">Fly as Aditya</button>':''}<button id="flyTuk">${icon('fly')}Fly the tuk-tuk</button><button id="walkHere">Walk here</button><button id="driveHere">Drive</button><button id="flyHeli">Helicopter</button><button id="playTour">Take the tour</button><button id="goTrail">${ui.india?'Character & transport':'Reserves'}</button>
    <output id="dial"></output><input id="hour" aria-label="Hour of day" type="range" step=".01" min="0" max="23.99">
    <button id="midnight">Night</button><button id="now">Now</button><button id="cycle">Run the day</button>
    ${['Clear','Haze','Rain','Storm'].map((n,i)=>`<button class="climate" data-w="${i}">${n}</button>`).join('')}
    <button id="film">Film look</button><button id="muting">Sound</button><button id="names">Names</button><button id="hide">Hide</button>
  </div>
  </div></div><button id="returnHud" class="dynamic round" aria-label="Show controls" hidden>${icon('full')}</button>`)
 const panel=$('#atlas'),slider=$('#hour')
 const updateTime=()=>{
  let t=air.hours
  $('#dial').textContent=[Math.floor(t),Math.floor(t*60)%60].map(n=>String(n).padStart(2,'0')).join(':')
  if(document.activeElement!==slider)slider.value=t
  $('#midnight').classList.toggle('on',t>=18.4||t<5.7);$('#cycle').textContent=air.auto?'Stop time':'Run the day'
  $$('.climate').forEach(b=>b.classList.toggle('on',+b.dataset.w===air.weather))
 }
 function show(visible){
  quiet=!visible
  document.body.classList.toggle('clean',quiet)
  $('#returnHud').hidden=!quiet
 }
 function focus(p,reset=true){
   q=p;at=0
   const inside=ops.supports(p)
   $('#enterFromSky').hidden=!inside
   $('#enterFromSky').textContent=ui.india?'Walk inside the temple →':p.i===12?'Walk the square →':'Walk inside Sandton City →'
   $('#walkHere').textContent=inside?'Walk inside':'Walk here'
   if(reset){rolling=false;$('#playTour').textContent='Take the tour'}
   $('#viewName').textContent=p.name;$('#district').textContent=p.area||''
   $('#description').textContent=p.note||''
   for(let [id,url] of [['#clipLink',p.clip],['#osmRef',p.osm],['#mapRef',p.google]]){
    $(id).hidden=!url
    if(url)$(id).href=url
   }
   $('#refPhoto').hidden=!(p.photo||p.localPhoto)
   $('#refPhoto').textContent=p.photo?'Landmark photo ↗':'Find local photos ↗'
   if(p.photo||p.localPhoto)$('#refPhoto').href=p.photo||p.localPhoto
   $$('[data-site]').forEach(b=>b.classList.toggle('on',+b.dataset.site===p.i))
   let btn=$('#focus'+p.i)
   if(btn)$('#sights').scrollTo({left:btn.offsetLeft-innerWidth*.35,behavior:'smooth'})
   if(p.i!==undefined)history.replaceState(null,'','#'+slugify(p))
   ops.locate(p);mark(p)
 }
 $('#game').insertAdjacentHTML('beforeend',`<nav id="placesBar" class="dynamic"><button id="allGames">${ui.india?'Games':'Home'}</button><button id="insideLink">${ui.india?'Temple walks':'Mall &amp; Square'}</button><button id="openSky">Sky &amp; weather</button>${ordered.map(p=>`<button data-dest="${p.i}">${escape(p.name)}</button>`).join('')}</nav>`)
 $('#allGames').onclick=ui.menuHome
 const low=$('#placesBar')
 low.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))low.scrollLeft+=e.deltaY}
 function mark(p){
  $$('[data-dest]').forEach(b=>b.classList.toggle('on',+b.dataset.dest===p.i))
 }
 $$('[data-dest]').forEach(b=>b.onclick=()=>{let p=places[+b.dataset.dest];mark(p);ops.hop(p)})
 function enter(p=initial){
   active=true;panel.hidden=false;document.body.classList.add('cinema');show(true)
   focus(p);updateTime();$('#muting').classList.toggle('on',ui.sound());$('#names').classList.toggle('on',ops.names())
 }
 function leave(){
  active=false;panel.hidden=true;rolling=false;document.body.classList.remove('cinema');show(true)
  ui.tools();$('#view').focus({preventScroll:true})
 }
 $('#openHome').onclick=()=>{leave();ui.menuHome()}
 $('#returnHud').onclick=()=>show(true)
 $('#hide').onclick=()=>show(false)
 $('#muting').onclick=()=>{$('#audio').click();$('#muting').classList.toggle('on',ui.sound())}
 $('#names').onclick=()=>{ops.labels();$('#names').classList.toggle('on',ops.names())}
 $('#film').onclick=()=>$('#film').classList.toggle('on',$('#view').classList.toggle('film'))
 $('#midnight').onclick=()=>{const night=!(air.hours>=18.4||air.hours<5.7);air.run(false);air.setHour(night?21:14);ui.save('night',night);updateTime();ui.tools()}
 $('#now').onclick=()=>{air.run(false);let d=new Date();air.setHour((d.getUTCHours()+(ui.india?5.5:2)+d.getUTCMinutes()/60)%24);updateTime()}
 $('#cycle').onclick=()=>{air.run(!air.auto);slider.blur();updateTime()}
 $('#searchTown').onclick=ops.search
 $$('.climate').forEach(b=>b.onclick=()=>{air.setWeather(+b.dataset.w);updateTime()})
 slider.oninput=()=>{air.setHour(+slider.value);air.run(false);updateTime()}
 slider.onchange=()=>slider.blur()
 $('#goTrail').onclick=ui.india?ops.pick:ui.reserves
 $('#enterFromSky').onclick=$('#walkHere').onclick=()=>{leave();ops.near(q,'walk')};$('#driveHere').onclick=()=>{leave();ops.near(q,'drive')}
 if(ui.india)$('#flyChola').onclick=()=>{leave();ops.takeoff('solo',true)}
 $('#flyTuk').onclick=()=>{leave();ops.takeoff('jet')}
 $('#flyHeli').onclick=()=>{leave();ops.takeoff('heli')}
 $('#playTour').onclick=()=>{rolling=!rolling;at=0;$('#playTour').textContent=rolling?'End tour':'Take the tour'}
 $$('[data-site]').forEach(b=>b.onclick=()=>focus(places[+b.dataset.site]))
 for(let nav of [$('#skybar'),$('#sights')])nav.onwheel=e=>{if(absVal(e.deltaY)>absVal(e.deltaX))nav.scrollLeft+=e.deltaY}
 const absVal=Math.abs
 function tick(dt){
  if(!active)return
  elapsed+=dt;at+=dt
  if(timeStamp<elapsed){timeStamp=elapsed+.125;updateTime()}
  if(rolling&&at>9.5){let stops=places.filter(p=>!p.minor);focus(stops[(stops.indexOf(q)+1)%stops.length],false)}
  ops.move(dt*(rolling?.084:.017))
 }
 return {enter,leave,tick,focus,mark,get active(){return active},get current(){return q},hide:()=>show(quiet)}
}
