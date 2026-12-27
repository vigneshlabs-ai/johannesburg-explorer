// Shared interface, input, local saves and scene loop
const paths={
crown:'<path d="m3 7 5 4 4-7 4 7 5-4-2 10H5zM6 20h12"/>',
play:'<path fill="currentColor" stroke="none" d="M5 4.1C5 2.6 6.4 2 7.6 2.7l13.2 7.9a1.65 1.65 0 0 1 0 2.8L7.6 21.3C6.4 22 5 21.4 5 19.9z"/>',
locate:'<circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="1"/>',
target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.8"/>',
full:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
exit:'<path d="M8 4v4H4m12-4v4h4M4 16h4v4m12-4h-4v4"/>',
walk:'<circle cx="13" cy="4" r="2"/><path d="m5 12 2-4 4-1 2 5 5 1m-7-5-1 6 5 3 1 5m-6-8-1 4-4 3"/>',
drive:'<path d="M3 16v3h3v-2h12v2h3v-7l-2-2-2-5H7l-2 5-2 2zM5 10h14m-13 4h2m8 0h2M2 9h2m16 0h2"/>',
bus:'<rect x="4" y="2" width="16" height="17" rx="3"/><path d="M4 6h16M4 13h16m-13 3h1m8 0h1m-10 3v3m10-3v3"/>',
fly:'<path d="M22 2 2 10l9 3 3 9zM11 13 22 2"/>',
map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
volume:'<path d="M3 9v6h4l5 4V5L7 9zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
mute:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6m0-6-6 6"/>',
pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.6" ry="3.4"/><ellipse cx="9" cy="5" rx="2.6" ry="3.4"/><ellipse cx="15" cy="5" rx="2.6" ry="3.4"/><ellipse cx="20" cy="10" rx="2.6" ry="3.4"/><path d="M5 16q7-12 14 0c2 4 0 7-5 5q-2-1-4 0c-5 2-7-1-5-5"/></g>',
save:'<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4z"/>',
sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.4 1.4m13.2 13.2L20 20M4 20l1.4-1.4M18.6 5.4 20 4"/>',
moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3v.1"/>',
flag:'<path d="M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1"/>',
home:'<path d="m2 11 10-9 10 9m-18 0v10h6v-7h4v7h6V11"/>',
reset:'<path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
up:'<path d="m5 14 7-7 7 7M5 20l7-7 7 7"/>',down:'<path d="m5 10 7 7 7-7M5 4l7 7 7-7"/>',
camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
compass:'<circle cx="12" cy="12" r="10"/><path d="m7 17 3-7 7-3-3 7z"/>',
heart:'<path fill="currentColor" d="M12 21 3 12C-2 4 8-1 12 6c4-7 14-2 9 6z"/>'
}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],icon=(id)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]||paths.pin}</svg>`
const slug=document.body.className,park=slug==='cape',india=slug==='trichy',title=document.title
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(slug+key))??fallback}catch{return fallback}}
const save=(key,v)=>{try{localStorage.setItem(slug+key,JSON.stringify(v))}catch{}}
let choice='fly',mode,game=null,loading=false,muted=read('muted',true),ac,noise,lastTime=0,focusBack,renderer
const held={},pad={x:0,y:0},pressed=(...ks)=>ks.some(k=>held[k])
const clear=()=>{for(let k in held)delete held[k];pad.x=pad.y=0;$('#joy i').style.transform='none';drag=null}
let drag,joyId,toastTimer
function toast(s,ms=2700){let box=$('#notice');box.textContent=s;box.hidden=!s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,ms)}
function beep(freq=550,time=.12,finish=780,vol=.07,type='sine'){
 if(muted||!window.AudioContext)return
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
 const osc=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime
 osc.type=type;osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(finish,now+time)
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(vol,now+.01);gain.gain.exponentialRampToValueAtTime(.0001,now+time)
 osc.connect(gain).connect(ac.destination);osc.start();osc.stop(now+time+.015)
}
function round(id,ico,name){return `<button class="round" id="${id}" aria-label="${name}" title="${name}">${icon(ico)}</button>`}
function tools(){
 let full=!!document.fullscreenElement
 $('#tools').innerHTML=(game?.night?round('time',read('night',false)?'sun':'moon',read('night',false)?'Day mode':'Night mode'):'')+(game?.tools?.()||'')+round('audio',muted?'mute':'volume',muted?'Turn sound on':'Mute sound')+(document.fullscreenEnabled?round('full',full?'exit':'full',full?'Exit fullscreen':'Fullscreen'):'')+(game?round('pause','pause','Pause game'):'')
 $('#audio').onclick=()=>{muted=!muted;save('muted',muted);tools();beep()}
 if($('#full'))$('#full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
 if(game)$('#pause').onclick=pause
 game?.bindTools?.()
 if(game?.night)$('#time').onclick=()=>{let on=!read('night',false);save('night',on);game.night(on);tools();toast(on?'Night':'Daylight')}
}
document.addEventListener('fullscreenchange',tools)
function close(){
 $('#overlay').hidden=true;$('.dialog').innerHTML='';clear();lastTime=performance.now()
 if(game)$('#view').focus({preventScroll:true})
 else focusBack?.focus({preventScroll:true})
}
const modalOpen=()=>!$('#overlay').hidden
function modal(heading,html,bind=()=>{},wide=false,back=close){
 clear()
 if(!modalOpen())focusBack=document.activeElement
 let box=$('.dialog')
 $('#overlay').hidden=false;box.className='dialog'+(wide?' wide':'')
 box.innerHTML=`<button class="round close" aria-label="Close">${icon('close')}</button><div class="eyebrow">${title}</div><h2 id="modalTitle">${heading}</h2>${html}`
 $('.close').onclick=back;box.scrollTop=0;$('.close').focus({preventScroll:true});bind()
}
const keyline=(k,name)=>`<div class="keyline"><span>${name}</span><div>${k.split('/').map(a=>`<kbd>${a}</kbd>`).join('')}</div></div>`
const menu=(id,ic,name,note='')=>`<button class="menu" id="${id}">${icon(ic)}<span>${name}${note?`<small>${note}</small>`:''}</span></button>`
const link=(url,caption)=>`<a href="${url}" target="_blank" rel="noopener">${caption}</a>`
function info(id){
 const about=park?'Explore the Company’s Garden on foot or take a hang glider over its tree canopy. Fly to a reserve and try a timed run. In Fruit battle, score hits against rivals with a jackfruit launcher.':india?'Follow the Kaveri through eight chapters of local history. The race is an imagined course. Free exploration and the bus route use a street map of central Tiruchirappalli and Srirangam.':'Fly over central Johannesburg, switch to a car on the nearest street, or take a walk. Open the map to jump to a landmark, look up a street or start a guided skyline tour.'
 const controls=(park?keyline('W A S D','Move')+keyline('Drag','Look around')+keyline('Shift/Space','Sprint or leap')+keyline('C','Show face or chase view')+keyline('F','Glide or land')+keyline('R','Reserve trials')+keyline('Q/E','Fly down or up')+keyline('M','Garden map')+'<h3>Fruit battle</h3><p>Steer with A and D. Hold F to fire at the rival nearest your sights. In split screen, the second player uses the arrow keys, Enter to fire and right Shift to jump.</p>':(india?'<h3>History run</h3>'+keyline('A/D','Change lanes')+keyline('Space','Jump')+'<p>Swipe sideways or up on touchscreens. Collect the scrolls and avoid obstacles. Three hits end the run.</p><h3>3D exploration</h3>':'')+keyline('W/S','Move forward or back')+keyline('A/D','Turn')+keyline('Drag','Look around')+keyline('Q/E','Fly down or up')+keyline('Shift','Boost or run')+keyline('M','Map and destinations')+keyline('1/2/3','Fly, drive or walk')+(india?'<h3>Bus route</h3><p>Hold W to accelerate and S to brake. The bus follows the route. Steer within the lane with A and D. Stop at a marker and press E to open the doors. Press H to honk.</p>':''))+keyline('N','Night or day')+(park?'':keyline('B','Sky, weather and places')+keyline('X','Character or aircraft')+keyline('C','Change flight camera')+keyline('F','Fly or land')+keyline('G','Timed ring flight'))+keyline('Esc','Pause or resume')
 const reference=park?link('https://www.capetown.gov.za/family-and-home/see-all-city-facilities/our-recreational-facilities/district-parks/the-companys-garden/','City of Cape Town garden guide'):india?link('https://tiruchirappalli.nic.in/history/','Tiruchirappalli District history')+' · '+link('https://tiruchirappalli.nic.in/tourist-place/rockfort-temple/','Rockfort')+' · '+link('https://www.nitt.edu/home/%20/about/nitt/','NIT Trichy')+' · '+link('https://govtmuseumchennai.org/uploads/topics/16702341195416.pdf','Chennai Government Museum bronzes')+' · '+link('https://www.tnurbantree.tn.gov.in/thuvakudi/wp-content/uploads/sites/73/2019/12/places-of-interest.pdf','Srirangam'):link('https://joburg.org.za/play_/Pages/Play%20in%20Joburg/Culture%20and%20Heritage/Links/Mandela/The-Nelson-Mandela-Bridge-.aspx','City of Johannesburg')+' · '+link('https://sahistory.org.za/place/hillbrow-tower','South African History Online')
 const pages={
  help:['How to play',controls+'<p>On touchscreens, use the left stick and drag anywhere on the scene to look around. Tap the map to travel. '+(india?'Press U for the Cauvery river camera.':'')+'</p>'],
  about:['About the game',`<p>${about}</p><p>This independent game uses a stylised map. Scenery, buildings and heights include estimates. The scene is for play and should not be used for navigation.</p>`],
  privacy:['Privacy','<p>Your game progress, scores and sound preference stay in this browser. The game does not request your real location or send gameplay reports.</p><p>Enabling View properties checks the public listing page for updated area counts. Clearing site data removes your saves. Access to this site is managed by the hosting service.</p>'],
  credits:['Credits',`<p>Map data © ${link('https://www.openstreetmap.org/copyright','OpenStreetMap contributors')}, supplied by ${link('https://openfreemap.org/','OpenFreeMap')} using the © ${link('https://openmaptiles.org/','OpenMapTiles')} schema.</p><p><a href="./city.json" download>Download the derived map</a>${india?' · <a href="./route.json" download>Bus route</a>':''} under the ${link('https://opendatacommons.org/licenses/odbl/1-0/','Open Database License')}. Coordinates are in metres east and south of the listed origin.</p><p>Terrain via ${link('https://registry.opendata.aws/terrain-tiles/','Mapzen Terrain Tiles')} including USGS SRTM. ${park?'':link('https://docs.overturemaps.org/attribution/','Overture Maps Foundation')+' buildings, '+link('https://github.com/microsoft/GlobalMLBuildingFootprints','Microsoft Global ML Building Footprints')+' and height estimates derived from '+link('https://sites.research.google/gr/open-buildings/temporal/','Google Open Buildings 2.5D Temporal (2023)')+' under '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'.'} ${india?'Temple points include Overture Places (Meta) under '+link('https://cdla.dev/permissive-2-0/','CDLA Permissive 2.0')+' · '+link('./temples.json','Temple data')+'.':park?'':'Contains modified Copernicus Sentinel-2 data (2025).'} ${park?'':link('./region.json','Regional map')+(india?'':' · '+link('./north.json','Northern streets')+' · '+link('./suburbs.bin','Building footprints (gzip)'))+' · '+link('./listings.json','Area counts')} ${india?'':link('./reserves.json','Reserve data and course files')}</p><p>${india?'Contains modified Copernicus Sentinel-2 data. ':''}${park?'':link('./places.json','Mapped places')+' · '+link(india?'https://vigneshlabs-ai.github.io/trichyproperties/index.html#table':'https://vigneshlabs-ai.github.io/johannesburg-rentals/','Property catalogue')}</p><h3>Local references</h3><p>${reference}</p><h3>Art and code</h3><p>Original models and settings. Title artwork made with OpenAI image generation. ${link('./three-license.txt','Three.js')} · ${link('./inter-license.txt','Inter')}${park?' · '+link('./fredoka-license.txt','Fredoka'):''}</p>`]}
 modal(...pages[id],()=>{},false,game?pause:close)
}
function pause(){
 if(!game)return
 modal('Paused',menu('resume','play','Resume')+(game.map?menu('showMap','map',park?'Garden map':'Destinations and tours'):'')+menu('control','help','How to play')+(game.extra?.()||'')+menu('retry','reset','Restart')+menu('end','home','Title screen'),()=>{
  $('#resume').onclick=close;$('#control').onclick=()=>info('help');$('#retry').onclick=()=>start(game.mode||mode);$('#end').onclick=home
  if($('#showMap'))$('#showMap').onclick=()=>game.map()
  game.bindExtra?.()
 })
}
async function showOutfit(){const {hangar}=await import('./fleet.js');hangar(ui)}
function initHome(){
 $$('#home [data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
 $$('[data-info]').forEach(el=>el.onclick=()=>info(el.dataset.info))
 $$('[data-pick]').forEach(el=>el.onclick=()=>{choice=el.dataset.pick;$$('[data-pick]').forEach(o=>{o.classList.toggle('active',el===o);o.setAttribute('aria-pressed',el===o)});beep(390,.07,480)})
 $$('[data-start]').forEach(el=>el.onclick=()=>start(el.dataset.start==='choice'?choice:el.dataset.start))
 if($('#reserves'))$('#reserves').onclick=reserves
 let data=read('last',null)
 if(slug==='joburg'&&data){$('#saveNote').outerHTML='<button class="link" id="resumeLast">Resume your last view</button>';$('#resumeLast').onclick=()=>start('resume')}
 if(india){$('#outfit').onclick=showOutfit;import('./gallery.js').then(m=>m.setup(ui,showOutfit))}
 if(india&&$('#saveNote')&&read('best',0))$('#saveNote').textContent=`·  Best score ${read('best',0)}  ·  ${read('records',[]).length} / 8 scrolls`
 if(park){
  $('#arena').onclick=()=>modal('Fruit battle',`<p>Tag rival meerkats with a jackfruit blaster. Each hit scores a point. You have two minutes.</p>${menu('solo','target','Solo vs rivals','Take on three computer players')+menu('duo','paw','Two players','Split screen on one keyboard')}<p>Player 1 uses WASD, F to fire and Space to jump. Player 2 uses the arrow keys, Enter to fire and right Shift to jump.</p>`,()=>{$('#solo').onclick=()=>start('solo');$('#duo').onclick=()=>start('duo')})
 }
 tools()
}
function home(){game?.store?.();if(!park)history.replaceState(null,'',location.pathname+'#menu');location.reload()}
function hint(arr){$('#helpbar').innerHTML=arr.map(([k,v])=>`<span><kbd>${k}</kbd>${v}</span>`).join('')}
function buttons(arr){
 $('.pad').innerHTML=arr.map(([k,ico,label])=>`<button aria-label="${label||ico}" data-key="${k}">${paths[ico]?icon(ico):ico}</button>`).join('')
 $$('.pad button').forEach(b=>{let k=b.dataset.key
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held[k]=true;game?.press?.(k)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{held[k]=false}
 })
}
async function reserves(){const m=await import('./trails.js');m.destinations(ui)}
const ui={sound:()=>!muted,menuHome:()=>{location.hash='menu';location.reload()},reserves,showOutfit,$, $$,icon,slug,india,park,escape,read,save,held,pad,pressed,clear,toast,beep,round,modal,modalOpen,close,menu,tools,pause,home,start,hint,buttons}
async function start(which){
 if(loading)return
 loading=true;beep(320,.22,640);close();$('#loader').hidden=false
 if(game){game.dispose?.();game=null;renderer?.renderLists.dispose()}
 mode=which
 try{
  const file=which.startsWith('reserve-')?'trails':park?'garden':which==='rush'?'rush':'cities'
  const [T,mod]=await Promise.all([import('./three.js'),import('./'+file+'.js')])
  if(!renderer){
   renderer=new T.WebGLRenderer({canvas:$('#view'),antialias:true,powerPreference:'high-performance'})
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(3200000/(innerWidth*innerHeight))))
   renderer.setSize(innerWidth,innerHeight,false)
  }
  $('#game').hidden=false;$('#home').hidden=true;document.body.classList.add('playing');document.body.classList.remove('cinema','clean')
  for(let id of ['labels','modes','helpbar','stat','meter','mission']){$('#'+id).innerHTML='';$('#'+id).hidden=id==='mission'}
  $('#mini').hidden=$('#joy').hidden=$('#strip').hidden=$('#bottomControls').hidden=false
  $('#stat').disabled=false;$('#attrib').hidden=file==='rush'
  $('#mini').onclick=$('#stat').onclick=()=>game?.map?.();$('#game').className=which;$('#view').classList.remove('film');$('.pad').innerHTML='';$('#notice').hidden=true;$('#stat').setAttribute('aria-label','Open map')
  $$('.dynamic').forEach(el=>el.remove())
  await new Promise(r=>requestAnimationFrame(r))
  game=await mod.create(ui,renderer,which)
  if(game.night&&read('night',false))game.night(true);tools();resize();lastTime=performance.now();game.tick(0);$('#view').focus({preventScroll:true})
 }catch(e){
  console.error(e)
  modal('Couldn’t load the scene',`<p>${escape(e.message)}</p><p>Use a browser with WebGL 2 and hardware acceleration enabled.</p><button id="reload" class="cta">Return to title</button>`,()=>$('#reload').onclick=home,false,home)
 }finally{loading=false;$('#loader').hidden=true}
}
function resize(){
 if(!renderer)return
 renderer.setSize(innerWidth,innerHeight,false)
 game?.resize?.()
}
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!modalOpen()){game.store?.();pause()}})
window.addEventListener('pagehide',()=>game?.store?.())
addEventListener('keydown',e=>{
 if(e.code==='Escape'){
  if(modalOpen())$('.close').click()
  else if(game&&!game.escape?.())pause()
  return
 }
 if(modalOpen()){if(e.code==='Tab'){let focus=$$('.dialog button,.dialog input,.dialog select,.dialog a');if(e.shiftKey&&document.activeElement===focus[0]){focus.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===focus.at(-1)){focus[0].focus();e.preventDefault()}}return}
 if(e.target.tagName==='SELECT')return
 if(!game||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='Enter')e.preventDefault()
 if(e.repeat)return
 held[e.code]=true
 if(e.code==='KeyN')$('#time')?.click()
 else if(e.code==='KeyM'&&game.map)game.map()
 else if(e.code==='KeyP')pause()
 else game.press?.(e.code)
})
addEventListener('keyup',e=>delete held[e.code]);addEventListener('blur',clear)
const view=$('#view'),joy=$('#joy')
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joyId=e.pointerId;joy.onpointermove(e)}
joy.onpointermove=e=>{
 if(joyId!==e.pointerId)return
 let b=joy.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,a=Math.max(b.width*.36,Math.hypot(x,y))
 pad.x=x/a;pad.y=-y/a;$('#joy i').style.transform=`translate(${pad.x*35}px,${-pad.y*35}px)`
}
joy.onlostpointercapture=()=>{joyId=null;pad.x=pad.y=0;$('#joy i').style.transform='none'}
view.onpointerdown=e=>{if(!game)return;view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,id:e.pointerId}}
view.onpointermove=e=>{if(e.pointerId===drag?.id){game?.look?.(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}}
view.onpointerup=e=>{if(e.pointerId===drag?.id){game?.swipe?.(e.clientX-drag.a,e.clientY-drag.b);drag=null}}
view.onpointercancel=()=>drag=null
view.onwheel=e=>{e.preventDefault();game?.zoom?.(e.deltaY)}
$('#mini').onclick=$('#stat').onclick=()=>game?.map?.()
function loop(now){
 requestAnimationFrame(loop)
 const dt=Math.min(.06,Math.max(0,(now-lastTime)/1000));lastTime=now
 if(game&&!loading&&!modalOpen())game.tick(dt)
}
initHome();requestAnimationFrame(loop)
if(!park&&location.hash!=='#menu')start(india&&(!location.hash||location.hash==='#smesc-colony')?'smesc':'atlas')

