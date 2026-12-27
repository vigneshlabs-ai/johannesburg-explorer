import * as T from './three.js'
import {inst,seed,clamp} from './scene.js'
import {panel,atelier,paving} from './indoors.js'
import {plaza} from './square.js'
export {exterior} from './square.js'
const {sin,cos,PI,abs,hypot}=Math
export const supports=q=>q&&(q.i===11||q.i===12)
const levels=[6,4,5,2,3,7]
const floorNames={2:'Cinema',3:'Services',4:'Lower mall',5:'Banking & services',6:'Upper mall',7:'Services'}
const arch=0xddd1bc,brass=0xbc975b,glass=0x96acb5,iron=0x282731,milk=0xf9f3e9,rail=0x756555
const typeLabel={food:'Food & cafés',market:'Groceries & department stores',fashion:'Fashion',shoes:'Footwear',home:'Home & gifts',beauty:'Beauty & health',jewels:'Jewellery',tech:'Technology',cinema:'Cinema',service:'Services'}
const key=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'')
export function directory(ui,sites,db,visit,model){
 const {$,$$,escape}=ui
 ui.modal('Sandton directory',`<div class="dirTools"><input type="search" placeholder="Find a store, restaurant or service" aria-label="Find a store" id="findRoom">
 <select id="direction" aria-label="Travel to a store"><option value="visit">Go to entrance</option><option value="walk">Guide me on foot</option></select>
 <select id="floorRoom"  aria-label="Location"><option value="">All levels</option><option value="p">Nelson Mandela Square</option>${levels.map(f=>`<option value="${f}">Level ${f} · ${floorNames[f]}</option>`).join('')}</select>
 <select id="typeRoom" aria-label="Store category"><option value="">All categories</option>${Object.entries(typeLabel).map(([k,v])=>`<option value="${k}">${escape(v)}</option>`).join('')}</select><b id="hitCount"></b></div>
 <div class="rooms"></div><p class="walkNote">Choose Guide me on foot to follow the gold trail. For shops on other floors, the trail begins after the lift. The galleries and shop positions are reconstructed. Tenants can change. Use the listing link at a storefront to check the source.</p>`,()=>{
  function draw(){
   const term=key($('#findRoom').value),type=$('#typeRoom').value,floor=$('#floorRoom').value
   const hits=db.stores.filter(e=>(!type||e.type===type)&&(!floor||(e.square?'p':''+e.floor)===floor)&&key(e.name+' '+(e.unit||'')).includes(term))
   $('#hitCount').textContent=hits.length+' entries'
   $('.rooms').innerHTML=hits.map((e,i)=>`<button class="roomResult" data-room="${i}"><span>${escape(e.name)}<small>${e.square?'Nelson Mandela Square':'Level '+e.floor+(e.estimated?' · estimated':'')}${e.unit?' · '+escape(e.unit):''} · ${escape(typeLabel[e.type])}</small></span><i>→</i></button>`).join('')||'No entries match these filters.'
   $$('.roomResult').forEach(b=>b.onclick=()=>{
    const entry=hits[+b.dataset.room]
    const guide=$('#direction').value==='walk'
    if(model&&model.level===entry.floor){ui.close();guide?model.guide(entry):model.to(entry)}
    else visit(sites[+entry.square],{level:entry.floor,entry,guide})
   })
   $('.rooms').scrollTop=0
  }
  $('#findRoom').oninput=$('#floorRoom').onchange=$('#typeRoom').onchange=draw;draw()
 },true)
}
export function lift(ui,q,db,visit,model){
 const {$,$$}=ui
 ui.modal('Choose a level',`<p class="walkNote">Use the lift to move between galleries. Level 6 connects to the square.</p><div class="rooms">${[7,6,5,4,3,2].map(f=>`<button class="roomResult ${f===model.level?'flagship':''}" data-level="${f}"><span>Level ${f} · ${floorNames[f]}<small>${db.stores.filter(e=>!e.square&&e.floor===f).length} directory entries</small></span><i>→</i></button>`).join('')}</div>`,()=>{
  $$('[data-level]').forEach(b=>b.onclick=()=>visit(q,{level:+b.dataset.level}))
 })
}
// In the rotated metric frame the long east–west shop axis is v ≈ 56 and
// the main links are u ≈ -123 and -25. All other corridors are schematic.
export function layout(db,level){
 let segs=[],slots=[],slotsP=[],paths=[],openAir=level===6
 function slot(x,z,a,w,plaza=false,out=false){
  const t={x,z,a,w,out,nx:Math.round(sin(a)),nz:Math.round(cos(a))}
  ;(plaza?slotsP:slots).push(t)
 }
 function hall(vertical,fixed,ends,sides=[-1,1],square=false){
  let start=ends[0],last=ends.at(-1)
  paths.push(vertical?[fixed-6,start-6,fixed+6,last+6]:[start-6,fixed-6,last+6,fixed+6])
  segs.push({vertical,fixed,start,last,square})
  for(let j=1;j<ends.length;j++){
   const a=ends[j-1],b=ends[j],u=a+(j===1?0:15),v=b-(j===ends.length-1?0:15)
   let n=Math.max(1,Math.floor((v-u)/(square?6.87:level===4?11.34:level===6?22.24:7.85)))
   if(v-u<4)continue
   for(let side of sides)for(let k=0;k<n;k++){
    const t=u+(k+.5)*(v-u)/n,F=fixed+side*6
    slot(vertical?F:t,vertical?t:F,vertical?-side*PI/2:side===1?PI:0,(v-u)/n,square)
   }
  }
 }
 if(level===6||level===4){
  hall(false,56,[-254,-223,-123,-25,62,121])
  hall(false,177,[-254,-223,-123,-25,62,82])
  hall(false,239,[-253,-223,-123,-25,41])
  for(let x of [-223,-123])hall(true,x,[20,56,177,239,260])
  hall(true,62,[33,56,177,199])
  hall(true,-25,[openAir?-109:-26,56,177,239,260])
  if(openAir){
   // Access from the central link to the inner square gallery
   slots=slots.filter(s=>Math.abs(s.x+25)!==6||s.z>-58)
   hall(false,-81,[-58,-25,52],[-1,1],true)
   paths.push([-23,-164,63,-108.7],[-29,-124,0,-108])
   const row=(n,x,z,dx,dz,a)=>{for(let i=0;i<n;i++)slot(x+i*dx,z+i*dz,a,hypot(dx,dz),true,true)}
   row(11,-14,-109,7,0,PI)
   row(11,-14,-164,7,0,0)
   row(6,63,-156,0,7.96,-PI/2)
   row(6,-23,-157,0,6.87,PI/2)
   row(3,-38,-109,-6.44,0,PI)
   paths.push([-52,-119,-20,-108.7])
  }
 }else{
  const m=Math.ceil(db.stores.filter(e=>!e.square&&e.floor===level).length/2)
  hall(false,56,[-25-4.18*m,-25+4.18*m])
 }
 function allocate(entries,options){
  const used=[]
  let available=options.slice()
  for(let e of entries.slice().sort((a,b)=>+!!b.point-!!a.point||+(b.type==='food')-(a.type==='food')||+!!b.unit-!!a.unit)){
   let units=e.unit?.match(/\d+/),num=units?+units[0]:0
   const [x,z]=e.point||(e.square?[e.type==='food'?11:-12,e.type==='food'?-141:-82]:e.type==='food'?[-38,119]:num?[-210+num%46*6.15,56+Math.floor(num/46)*118]:[-123,64])
   let score=t=>hypot(t.x-t.nx*5-x,t.z-t.nz*5-z)+(e.square&&e.type==='food'&&!t.out?75:0)
   let best=available.reduce((a,t)=>score(t)<score(a)?t:a)
   best.e=e;used.push(best);available.splice(available.indexOf(best),1)
  }
 }
 allocate(db.stores.filter(e=>!e.square&&e.floor===level),slots)
 if(openAir)allocate(db.stores.filter(e=>e.square),slotsP)
 const shops=slots.concat(slotsP)
 const bars=[],rooms=[]
 for(let t of shops){
  const {x,z,nx,nz,w}=t
  const rect=(i,j,m,n)=>{
   const x1=x+nz*i-nx*j,z1=z-nx*i-nz*j,x2=x+nz*m-nx*n,z2=z-nx*m-nz*n
   return [Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2)]
  }
  if(!t.e)continue
  const k=Math.min(w*.203,1.825)
  t.rect=rect(-w*.5+.3,.196,w*.5-.3,8.6)
  t.front=rect(-k,-.52,k,.736)
  t.around=rect(-w*.5,-4.512,w*.5,8.7)
  rooms.push(t.front,t.rect)
  for(let s of [-1,1]){
   bars.push(rect(k*s,-.24,(w*.5-.01)*s,1.335))
   bars.push(rect(s*(w*.5-1.099),2.03,s*w*.5,7.98))
  }
  bars.push(rect(-w*.272,6.11,w*.272,7.63))
  if(w>=8.4)for(let side of [-1,1]){
   const u=side*Math.min(w*.272,3.845)
   bars.push(rect(u-.796,2.677,u+.796,5.274))
  }
 }
 const test=(a,x,z)=>x>=a[0]&&z>=a[1]&&x<=a[2]&&z<=a[3]
 const can=(x,z)=>(paths.some(a=>test(a,x,z))||rooms.some(a=>test(a,x,z)))&&!bars.some(a=>test(a,x,z))
 return {segs,paths,shops,can,test}
}
// Route on the same collision grid used by the player. The length is in game metres.
export function steps(can,here,shop){
 const idx=(x,z)=>(x+400)*600+(z+240)
 let ox=Math.round(here.x),oz=Math.round(here.z)
 if(!can(ox,oz)){
  let candidates=[]
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(can(ox+i,oz+j))candidates.push([ox+i,oz+j,hypot(i,j)])
  if(!candidates.length)return []
  ;[ox,oz]=candidates.sort((a,b)=>a[2]-b[2])[0]
 }
 const x=Math.round(shop.x-shop.nx*1.98),z=Math.round(shop.z-shop.nz*1.98)
 const origin=idx(ox,oz),target=idx(x,z),queue=[origin],previous=new Map([[origin,-1]])
 for(let k=0;k<queue.length;k++){
  const t=queue[k],a=Math.floor(t/600)-400,b=t%600-240
  if(t===target)break
  for(const [u,v] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
   const id=idx(u,v)
   if(!previous.has(id)&&can(u,v)){queue.push(id);previous.set(id,t)}
  }
 }
 let route=[]
 if(!previous.has(target))return route
 for(let t=target;t!==-1;t=previous.get(t))route.push([Math.floor(t/600)-400,t%600-240])
 return route.reverse()
}
function view(s){
 return {x:s.x+s.nx*5.75,z:s.z+s.nz*5.75,yaw:-s.a,pitch:-.143,fov:72}
}

function galleries(scene,state,level){
 const {put,flush}=inst(scene),r=seed(142)
 function ceiling(vertical,fixed,start,last){
  let l=last-start+12
  const box=(along,h,side,w,t,b,c,rot=0,lamp=false)=>put(lamp?'box_glow':'box',vertical?fixed+side:along,h,vertical?along:fixed+side,w,t,b,c,vertical?-PI/2:0,0,rot)
  const m=(start+last)/2
  // Ceiling sections meeting the circular glazed light wells.
  const hubs=[-123,-25].flatMap(x=>[56,177].map(z=>[x,z]))
  const cuts=hubs.filter(([x,z])=>fixed===(vertical?x:z)&&(vertical?z:x)>=start&&(vertical?z:x)<=last&&[4,6].includes(level)).map(([x,z])=>vertical?z:x).sort((a,b)=>a-b)
  const spans=[]
  let cursor=start-6
  for(let cut of cuts){
   if(cut-7>cursor)spans.push([cursor,cut-7])
   cursor=cut+7
  }
  if(cursor<last+6)spans.push([cursor,last+6])
  function span(h,side,t,b,c,rot=0,lamp=false){
   for(let [l,r] of spans)box((l+r)/2,h,side,r-l,t,b,c,rot,lamp)
  }
  if(vertical){
   // Vertical passages use +Z along their length, -X across.
   for(let s of [-1,1]){
    span(5.994,s*3.81,.348,4.446,arch)
    span(5.91,s*1.965,.182,.143,0xffebb6,0,true)
    box(m,.012,s*4.54,l,.019,.323,rail)
   }
   span(6.66,0,.111,3.825,0xd3ecf9,0,true)
  }else{
   for(let s of [-1,1]){
    span(5.994,s*3.819,.348,4.445,arch)
    span(5.889,s*1.96,.182,.147,0xffe6a6,0,true)
    box(m,.012,s*4.54,l,.019,.326,rail)
   }
   span(6.6,0,.111,3.852,0xd7edfc,0,true)
  }
  for(let j=start-6;j<last+6;j+=3.14){
   if(cuts.some(k=>abs(j-k)<7))continue
   box(j,6.31,0,.116,.31,4.037,milk)
   for(let s of [-1,1]){
    box(j,5.767,s*3.744,.29,.03,.226,0xffedbf,0,true)
    box(j,5.916,s*5.841,.144,.42,.36,brass)
   }
  }
  for(let j of [start-6,last+6]){
   if(vertical&&fixed===-25&&level===6&&j===start-6)continue
   box(j,3,0,.315,6.1,12.18,arch)
   for(let u=-4;u<=4;u++)box(j,3,u*.791,.409,5.93,.218,u%2?brass:rail)
  }
 }
 for(let seg of state.segs)ceiling(seg.vertical,seg.fixed,seg.start,seg.last)
 for(let a of state.segs.filter(t=>t.vertical))for(let b of state.segs.filter(t=>!t.vertical)){
  const x=a.fixed,z=b.fixed
  if(z<a.start||z>a.last||x<b.start||x>b.last)continue
  for(let i of [-1,1])for(let j of [-1,1]){
   const X=x+i*10.5,Z=z+j*10.5
   put('box',X,2.871,Z,8.982,5.748,8.992,arch)
   for(let t=0;t<12;t++){
    put('box',x+i*6.802,2.544,z+j*(6.34+t*.743),1.711,4.953,.167,rail)
    put('box',x+i*(6.34+t*.743),2.544,z+j*6.802,.167,4.953,1.711,rail)
   }
   for(let y of [.29,3.887,5.572])put('box',X,y,Z,9.096,.239,9.09,brass)
   for(let u of [0,1]){
    const U=x+i*(5.592+u*4.23),V=z+j*(9.822-u*4.23)
    put('tube',U,.681,V,1.061,1.312,1.057,iron)
    for(let k=0;k<13;k++)put('leaf',U+.326*sin(k),1.396+r()*.8,V+.376*cos(k),.497,1+.97*r(),.381,k%2?0x445d32:0x617339,cos(k),.477*sin(k))
   }
  }
 }
 for(let path of state.paths){
  if(path[1]<-107)continue
  const [x,z,X,Z]=path
  for(let k of [-1,1])if(X-x>55)put('box',.5*(x+X),.019,(Z+z)*.5+k*4.13,X-x,.015,.057,brass)
 }
 for(let {vertical,fixed,start,last} of state.segs){
  for(let i=start+10;i<last;i+=25){
   let x=vertical?fixed:i,z=vertical?i:fixed
   if(state.paths.filter(a=>state.test(a,x,z)).length>1)continue
   let c=r()>.5?'SANDTON CITY':'LEVEL  '+level
   if(level===6&&vertical&&fixed===-25)c='NELSON MANDELA SQUARE   ↑'
   const a=vertical?0:PI/2
   put('box',x,4.368,z,4.254,.711,.101,iron,a)
   for(let s of [-1,1]){
    put('tube',x+s*cos(a)*1.643,5.411,z-s*sin(a)*1.643,.031,1.637,.03,rail)
    panel(scene,s===1?c:'LIFTS    ↑     •     LEVEL '+level,x+s*sin(a)*.055,4.366,z+s*cos(a)*.055,4.235,.679,a+(s<0?PI:0),'#212329','#f1dcad')
   }
  }
 }
 // High glass court with radial trusses and a central wayfinding drum
 if(level===6||level===4){
  for(let [x,z] of [[-123,56],[-123,177],[-25,56],[-25,177]]){
   const dome=new T.Mesh(new T.SphereGeometry(10.69,40,16,0,2*PI,0,PI/2),new T.MeshBasicMaterial({color:0xb3d4ea,side:T.DoubleSide}))
   dome.position.set(x,5.67,z);dome.scale.y=.411;scene.add(dome)
   for(let n=0;n<10;n++){
    const a=n*PI/10
    const bar=new T.Mesh(new T.TorusGeometry(10.63,.113,6,32,PI),new T.MeshLambertMaterial({color:milk}))
    bar.position.set(x,5.632,z);bar.rotation.y=a;bar.scale.y=.405;scene.add(bar)
   }
   for(let s of [-1,1])for(let t of [-1,1]){
    let u=x+s*6.52,v=z+t*6.52
    put('tube',u,3.123,v,.758,6.235,.758,milk)
    for(let y of [.331,4.759,5.281])put('tube',u,y,v,.912,.104,.912,brass)
    for(let j=0;j<2;j++){
     let X=u+s*j*4.07,Z=v+t*(1-j)*4.07
     put('tube',X,2.767,Z,.471,5.536,.471,rail)
    }
   }
  }
 }
 flush()
}
function shopfront(scene,s,b,n){
 const {x,z,w,a,nx,nz,e}=s,F=w*.5,opening=Math.min(.203*w,1.825),r=seed(741+n*261)
 const box=(u,h,v,width,height,depth,c,type='box',tilt=0)=>b(type,x+nz*u-nx*v,h,z-nx*u-nz*v,width,height,depth,c,a,tilt)
 const label=(str,u,h,d,wid,ht,bg,col,serif)=>panel(scene,str,x+nz*u-nx*d,h,z-nx*u-nz*d,wid,ht,a,bg,col,serif)
 const tint=[0x372f2b,0x2d423b,0x68412d,0x443e40,0x716964,0x4c2924][Math.floor(r()*6)]
 if(!e){
  box(0,3,.25,w,6.05,.5,arch)
  for(let k=-F+.415;k<F;k+=.556)box(k,3,-.07,.133,5.59,.13,rail)
  return
 }
 let {type,name}=e
 const food=type==='food',clothing=type==='fashion',fancy=type==='jewels'||['Gucci','Prada','Louis Vuitton','Cartier','ZARA','Chanel'].includes(name)
 const light=r()>.51&&!fancy,pal=[0xb46a37,0x6b4537,0x27394a,0x284339,0xb54c35,0x7c4730,0xe3cab6,0x6f3343],fabric=()=>pal[Math.floor(r()*pal.length)]
 const facade=light?milk:fancy?0x17181c:tint
 const bg='#'+facade.toString(16).padStart(6,'0'),fg=light?'#211f24':'#fff5de'
 const inside=food?0xae8d63:type==='tech'?0xf3f4f6:fancy?0xcab9a7:0xe5d7c4
 box(0,2.918,9,w,5.99,.24,inside)
 if(type==='cinema')box(0,2.655,8.79,w*.91,3.989,.142,0x232531)
 box(0,4.698,4.478,w,.233,9.25,inside)
 box(0,4.744,.048,w,2.49,.409,facade)
 box(0,3.56,-.209,w,.07,.125,brass)
 box(0,5.528,-.266,w,.148,.194,brass)
 box(0,5.668,-.293,w,.056,.113,0xffe2ac,'box_glow')
 box(0,.023,4.489,w-.187,.034,8.953,food?0x976e51:light?0xcabca1:0xbdb0a1)
 const title=name.length<20?name.toUpperCase():name
 label(title,0,4.345,-.181,Math.min(w*.89,Math.max(3.6,name.length*.416)),.944,bg,fg,fancy||n%3===0)
 label(title,0,3.289,8.827,Math.min(w*.8,5.8),.823,bg,fg,fancy)
 let wG=F-opening
 for(let j of [-1,1]){
  box(j*(F-.086),2.996,4.503,.171,6.02,9.235,inside)
  box(j*(F-.132),2.90,.021,.276,5.826,.399,brass)
  box(j*opening,1.785,-.06,.11,3.567,.183,facade)
  box(j*(F+opening)*.5,.165,.535,wG-.08,.302,1.089,facade)
  box(j*(F+opening)*.5,3.343,.147,wG,.184,.674,facade)
  for(let k=0;k<wG/3.25;k++)box(j*(opening+k*3.23),1.765,.005,.054,3.111,.072,brass)
  for(let m=0;m<4;m++)box(j*(F*.59),4.55,1.065+m*2.077,Math.max(1.367,F*.621),.042,.167,0xffefc7,'box_glow')
  if(food){
   box(j*(F+opening)*.5,1.147,.647,wG-.33,.237,.624,tint)
   for(let i=0;i<wG-1;i+=.843){
    const u=j*(opening+i+.539)
    box(u,1.344,.568,.355,.158,.336,0xf3deae,'tube')
    box(u,1.506,.57,.28,.166,.251,0x698033,'leaf')
   }
  }else{
   const u=j*(F+opening)*.5
   if(clothing){
    for(let k of [-1,1]){
     box(u+k*.092,.812,.735,.129,.869,.16,iron,'tube')
     box(u+k*.25,1.661,.74,.126,.688,.15,inside,'tube',k*.2)
    }
    box(u,1.541,.712,.481,.791,.322,fabric(),'tube')
    box(u,2.117,.72,.259,.357,.282,0xc1ab91,'leaf')
    box(u,1.94,.715,.12,.195,.139,0xdab894,'tube')
   }else for(let k=0;k<3;k++){
    const h=.613+k*.295
    box(u+.41*j*(k-1),.31+h*.5,.63,.38,h,.46,light?rail:milk)
    box(u+.41*j*(k-1),.427+h,.63,.326,.234,.187,fancy?brass:fabric(),fancy?'leaf':'box')
   }
  }
  if(w>=8.4){
   const u=j*Math.min(w*.272,3.845)
   if(clothing){
    box(u,.111,4,1.189,.144,2.117,0x4a4038)
    for(let dz of [-.951,.951])box(u,1.061,4+dz,.067,1.898,.065,brass)
    box(u,1.996,4,.06,.073,2.016,brass)
    for(let t=-4;t<=4;t++){
     let d=4+t*.193,c=fabric()
     box(u,1.401,d,.587,.808+.089*r(),.137,c)
     box(u,1.91,d,.086,.215,.04,rail)
     for(let side of [-1,1]){
      box(u+side*.323,1.64,d,.161,.372,.153,c,'box',.417*side)
      box(u+side*.125,1.811,d,.326,.049,.089,rail,'box',-side*.35)
     }
    }
   }else if(food){
    for(let t of [-1,1]){
     box(u,.527,4+t*.94,.942,.963,.447,tint)
     box(u,.628,4+t*.716,.864,.186,.617,arch)
    }
    box(u,.446,4,.19,.824,.191,iron)
    box(u,.901,4,1.241,.106,.888,0xa46a44)
    for(let t of [-.318,.318]){
     box(u+t,1.001,4,.341,.051,.343,milk,'tube')
     box(u+t,1.077,4+.13,.102,.148,.103,0xe8d4a5,'tube')
    }
   }else{
    box(u,.54,4,1.103,1.062,2.107,light?rail:arch)
    box(u,1.097,4,1.192,.069,2.187,brass)
    for(let t=-2;t<=2;t++)for(let l of [-1,1]){
     let col=type==='jewels'?brass:type==='tech'?iron:fabric()
     box(u+l*.244,1.214,4+t*.362,.286,.193,.199,col,type==='jewels'?'leaf':'box')
     if(type==='tech')box(u+l*.244,1.212,3.892+t*.362,.229,.137,.015,0x6facbd)
    }
   }
  }
  if(clothing){
   for(let t=0;t<4;t++){
    let u=j*(opening+wG*(t+1)/5)
    if(abs(u-j*(F+opening)*.5)<.52)continue
    const c=fabric()
    box(u,.601,.612,.621,.561,.616,inside)
    box(u,.94,.611,.471,.159,.437,c)
    box(u,1.104,.611,.39,.149,.362,tint)
   }
  }
  // Fitted shop furniture, kept clear of the walking aisle.
  if(!food)for(let y of [.473,1.123,1.77,2.423]){
   box(j*(F-.51),y,4.886,.916,.074,5.96,tint)
   for(let u=0;u<8;u++){
    box(j*(F-.586),y+.223,2.478+u*.686,.417,.36,.443,type==='jewels'?brass:fabric(),type==='shoes'?'leaf':'box')
   }
  }else for(let u of [2.668,4.785,6.9]){
   box(j*(F-.576),.444,u,.08,.856,.11,rail)
   box(j*(F-.576),.902,u,1.011,.092,.971,tint)
   for(let m of [-1,1])box(j*(F-.614),.357,u+m*.722,.515,.627,.468,tint)
  }
 }
 if(s.out){
  box(0,3.535,-1.127,w*.974,.182,2.419,food?0x344334:0x704333)
  box(0,3.378,-2.322,w*.975,.305,.104,food?0x344334:0x704333)
 }
 box(0,.55,6.871,w*.524,1.104,1.268,tint)
 for(let dx=-w*.25;dx<w*.25;dx+=.207)box(dx,.593,6.216,.074,.914,.076,rail)
 for(let j of [-1,1]){
  box(j*w*.217,1.452,6.81,.394,.539,.45,brass,'tube')
  for(let n=0;n<9;n++){
   box(j*w*.217+sin(n)*.202,1.8+r()*.34,6.81+cos(n)*.156,.176,.664,.182,r()>.5?0x527237:0x43582b,'leaf',sin(n)*.62)
  }
  for(let t=0;t<3;t++){
   box(j*w*.175,4.14,6.423+t*.758,.046,.981,.049,brass)
   box(j*w*.175,3.582,6.423+t*.758,.317,.348,.313,0xffdea9,'leaf_glow')
  }
 }

 box(0,1.147,6.871,w*.537,.095,1.35,inside)
 box(0,1.389,6.861,.591,.342,.136,0x202128)
 box(0,1.394,6.787,.517,.286,.033,0x77979f)
}
function drawMap(ctx,p,paths,shops,newLevel){
 const scale=1.435,W=ctx.canvas.width,H=ctx.canvas.height
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(W*.5,H*.5+11);ctx.scale(scale,scale);ctx.translate(-p.x,-p.z)
 ctx.fillStyle='#bcd1cf65'
 for(let [x,z,X,Z] of paths)ctx.fillRect(x,z,X-x,Z-z)
 for(let s of shops){
  if(!s.e)continue
  ctx.fillStyle=s.e.square?'#9ee2cd99':'#7a9ccd9e'
  let [x,z,X,Z]=s.rect
  ctx.fillRect(x,z,X-x,Z-z)
 }
 ctx.translate(p.x,p.z);ctx.rotate(p.yaw)
 ctx.fillStyle='#ffca67';ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(7,8);ctx.lineTo(0,5);ctx.lineTo(-7,8);ctx.fill()
 ctx.restore();ctx.fillStyle='#fff';ctx.font='600 20px Inter, sans-serif';ctx.fillText('LEVEL '+newLevel,12,27)
}
export function build(env,q,opt,db,moveTo){
 const level=opt?.level||6,square=level===6,scene=env.scene
 const state=layout(db,level),{shops,paths,test}=state,tiles=new Map()
 const seats=square?plaza(scene,true):[]
 const floor=paving(env,481,405,'#e6dfcb','#b6b396',1.087,-80,91)
 galleries(scene,state,level)
 shops.forEach((s,i)=>{
  let k=(Math.floor(s.x/45)+40)*100+Math.floor(s.z/45)+40
  if(!tiles.has(k)){
   let group=new T.Group();scene.add(group);tiles.set(k,{group,x:s.x,z:s.z,batch:inst(group)})
  }
  let t=tiles.get(k)
  shopfront(t.group,s,t.batch.put,i)
 })
 for(let t of tiles.values())t.batch.flush()
 const start=opt?.entry&&!opt.guide?view(shops.find(t=>t.e===opt.entry)):q.i===12?{x:1.85,z:-135.443,yaw:-1.318,pitch:-.136,fov:67}:level===4||level===6?{x:-44.7,z:56,yaw:1.08,pitch:-.089,fov:68}:{x:-25,z:58.29,yaw:0,pitch:-.045}
 let altIndex=q.i===12?11:12
 const lighting=night=>{
  env.sun.intensity=night?.7:1.85
  env.hemi.intensity=night?1.711:2.183;env.hemi.groundColor.set(0xffe1bf)
  scene.fog.color.set(night?0x1d2737:0xd8d6cb)
  env.sun.shadow.mapSize.set(1024,1024)
 }
 lighting(env.hemi.intensity<1)
 let tileX=1e8,tileZ=1e8
 const can=(x,z)=>state.can(x,z)&&!(z<-110&&seats.some(([u,v,d])=>hypot(u-x,v-z)<d))
 const guideLayer=new T.InstancedMesh(new T.CylinderGeometry(.157,.171,.027,15),new T.MeshBasicMaterial({color:0xffbd4c}),1024)
 guideLayer.frustumCulled=false;guideLayer.count=0;scene.add(guideLayer)
 let path=[],goal=null,here=start
 function guide(entry){
  goal=entry
  const s=shops.find(s=>s.e===entry)
  path=steps(can,here,s)
  guideLayer.count=path.length
  path.forEach(([x,z],i)=>guideLayer.setMatrixAt(path.length-i-1,new T.Matrix4().makeTranslation(x,.093,z)))
  guideLayer.instanceMatrix.needsUpdate=true
 }
 if(opt?.guide)guide(opt.entry)
 return {start,level,reflection:reflection(env,floor),altIndex,altName:altIndex===11?'Sandton City':'The square',lighting,
  to(e){goal=null;guideLayer.count=0;path=[];const s=shops.find(s=>s.e===e);moveTo(view(s))},
  can,guide,
  draw(ctx,p){drawMap(ctx,p,paths,shops,level)
   if(path.length){
    ctx.fillStyle='#ffc541'
    for(let [x,z] of path)ctx.fillRect(170+1.435*(x-p.x),148+1.435*(z-p.z),3.8,3.8)
   }
  },
  update(p){
   if(hypot(p.x-tileX,p.z-tileZ)>8){
    tileX=p.x;tileZ=p.z
    for(let t of tiles.values())t.group.visible=hypot(p.x-t.x,p.z-t.z)<146
   }
   here=p
   if(goal&&path.length){
    let best=0,min=Infinity
    for(let i=0;i<path.length;i++){
     const d=hypot(p.x-path[i][0],p.z-path[i][1])
     if(d<min){min=d;best=i}
    }
    if(min>6){guide(goal);best=0}
    if(best>0){path.splice(0,best);guideLayer.count=path.length}
    if(path.length>2){
     const [x,z]=path[Math.max(0,path.length-7)]
     let turn=Math.atan2(x-p.x,p.z-z)-p.yaw
     turn=Math.atan2(sin(turn),cos(turn))
     return {title:goal.name,area:'On foot · Level '+level,note:(abs(turn)>2.4?'Turn around':turn<-.5?'Turn left':turn>.5?'Turn right':'Walk ahead')+' · Follow the gold trail · '+path.length+' m',src:goal.src}
    }
    goal=null;guideLayer.count=0;path=[]
   }
   const by=shops.find(s=>s.e&&test(s.around,p.x,p.z))||shops.find(s=>s.e&&hypot(s.x-p.x,s.z-p.z)<5.926)
   if(by){
    const e=by.e
    return {title:e.name,area:(e.square?'Nelson Mandela Square':'Sandton City · Level '+level)+(e.unit?' · '+e.unit:''),note:typeLabel[e.type]+' · '+(e.point?'Near mapped shop point':'Estimated position')+(e.estimated?' · Floor estimated':''),src:e.src}
   }
   const outside=p.z<-108,plazaLink=p.z<-68
   return {title:outside?'Nelson Mandela Square':plazaLink?'Square gallery':'Sandton City',area:'Sandton · Level '+level+' · '+floorNames[level],note:outside?'Walk past the monument to the south gallery · Reconstructed plaza':'Reconstructed galleries · Store positions are approximate'}
  }}
}

// Reflect the actual scene in the polished central stone. The reflection pass
// uses a small offscreen target and skips shadow-map regeneration.
function reflection(env,floor){
 const mirror=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(456,286,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const size={value:new T.Vector2(1,1)},strength={value:.155},mat=floor.material
 mat.onBeforeCompile=s=>{
  s.uniforms.reflected={value:target.texture}
  s.uniforms.drawSize=size;s.uniforms.polish=strength
  s.fragmentShader='uniform sampler2D reflected;uniform vec2 drawSize;uniform float polish;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 uvR=gl_FragCoord.xy/drawSize;
   uvR.y=1.-uvR.y;
   vec3 reflectLight=texture2D(reflected,uvR).rgb*.4;
   reflectLight+=texture2D(reflected,uvR+vec2(.003,.007)).rgb*.15;
   reflectLight+=texture2D(reflected,uvR-vec2(.003,.007)).rgb*.15;
   reflectLight+=texture2D(reflected,uvR+vec2(.005,-.004)).rgb*.15;
   reflectLight+=texture2D(reflected,uvR-vec2(.005,-.004)).rgb*.15;
   outgoingLight=mix(outgoingLight,reflectLight,polish);
   #include <opaque_fragment>`)
 }
 const prev=new T.Matrix4();let lastIntensity=-1
 return {dispose(){target.dispose()},render(renderer,p){
  const cam=env.cam
  strength.value=p.z<-110?0:.21
  if(!strength.value)return
  renderer.getDrawingBufferSize(size.value)
  cam.updateMatrixWorld()
  const v=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  if(v.equals(prev)&&lastIntensity===env.sun.intensity)return
  lastIntensity=env.sun.intensity
  prev.copy(v)
  mirror.copy(cam);mirror.position.y*=-1;mirror.rotation.x*=-1
  const auto=renderer.shadowMap.autoUpdate
  renderer.shadowMap.autoUpdate=false
  floor.visible=false
  renderer.setRenderTarget(target)
  try{renderer.render(env.scene,mirror)}finally{
   renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=auto;floor.visible=true
  }
 }}
}
