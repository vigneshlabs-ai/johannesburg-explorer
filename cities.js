import {interiors} from './indoors.js'
import {skyRegion,detailLights,outside} from './horizon.js'
import {course} from './course.js'
import {grove} from './flora.js'
import {properties} from './properties.js'
import {overview,atmosphere} from './aerial.js'
import {elevation} from './terrain.js'
import {royal,hangar,aircraft,heroName,titleOf,fleet} from './fleet.js'
import * as T from './three.js'
import {stage,clamp,turn,lerp,inst,tree,seed,segments,closest,ground,cityBlocks,shadow,radar,frame,sizeCam,V,inside,sin,cos,hypot,abs,min,max,atan2,PI} from './scene.js'
import {person,vehicle} from './actors.js'
import {landmark} from './landmarks.js'
const trichy=[
 ['Rockfort','மலைக்கோட்டை',285,1014,91,'rockfort','The shrine sits above the streets on a granite outcrop. Look for the temple halfway up the rock and the tank to the west.',345],
 ['Srirangam Rajagopuram','ஸ்ரீரங்கம்',-523,-2302,73,'gopuram','The southern gateway of Ranganathaswamy Temple was completed in 1987. The streets inside its walls form a series of rings.',240],
 ['Cauvery Bridge','காவிரி',298,-314,7,null,'Look beneath the bridge for carp, catfish and turtles, or travel north to Srirangam.',365],
 ['Teppakulam','தெப்பக்குளம்',-41,1121,14,'tank','A pillared pavilion stands in the middle of this temple tank. From above you can line it up with the Rockfort.',190],
 ['Our Lady of Lourdes','தூய லூர்து அன்னை',-214,1174,55,'church','Look for the tall Gothic spire just west of Teppakulam.',210],
 ['Chathiram Bus Stand','சத்திரம்',-138,711,10,null,'Buses converge to the northwest of the Rockfort, a short ride south of the river.',260],
 ['Jambukeswarar Temple','திருவானைக்காவல்',1135,-1750,35,null,'The temple precinct lies east of Srirangam, between the Kollidam and the Kaveri.',270],
 ['Uraiyur','உறையூர்',-2338,1052,15,null,'This part of the city was a capital of the early Cholas. Look east for the Rockfort.',305],
 ['Gandhi Market','காந்தி சந்தை',378,2426,10,null,'Follow the narrow streets around the market to see the dense fabric of the old city.',260],
 ['Central Bus Stand','மத்திய பேருந்து நிலையம்',-1545,4322,12,null,'Start the city bus service here and drive north towards Srirangam.',310],
 ['Sri Ranganathaswamy Temple','திருவரங்கம்',-503,-2825,35,null,'Look for the gilded shrine, courtyards and gateways inside the temple walls of Srirangam.',380],
 ['Kollidam River','கொள்ளிடம்',-86,-4119,4,null,'The northern branch of the Cauvery runs along the other side of Srirangam island.',585],
 ['K.K. Nagar','கே.கே. நகர்',-377,9019,10,null,'Explore mapped streets west of the airport. Building heights and façades are estimated. Search for nearby temples.',325],
 ['Sundar Nagar','சுந்தர் நகர்',-1180,7648,9,null,'Follow the neighbourhood streets near LIC Colony Road.',240],
 ['SMESC Colony','Krishna Moorthy Nagar · K.K. Nagar',-1282.06,7381.44,9,null,'Simco Road is to the east, just before Periyar School. The colony pin follows Google Maps. Building heights and façades are estimates.',148],
 ['Renga Nagar','K.K. Nagar',-1480,7674,9,null,'Explore around Vailankanni Raj School. The temple island of Srirangam is farther north.',212],
 ['Vellai Gopuram','ஸ்ரீரங்கம்',-377,-2765,39,null,'The white eastern gateway opens towards the outer streets of the temple town.',185],
 ['Tiruchirappalli Airport','திருச்சி விமான நிலையம்',2390,8120,12,null,'The airport is east of K.K. Nagar. Head west to reach the residential streets.',590],
 ['Uyyakondan Canal','உய்யக்கொண்டான்',-86,3076,3,null,'Trace this waterway through the built-up part of the city.',195],
 ['Koraiyar River','கோரையாறு',-3275,8319,4,null,'Follow the channel north along the western edge of the southern suburbs.',260],
 ['Ariyar River','Ariyaru',-3972,5048,3,null,'Look east towards the Koraiyar.',265],
 ['Panjapur','பஞ்சப்பூர்',-4721,9710,12,null,'Explore the southwestern edge of the playable map.',250],
 ['Cauvery River','Kaveri · காவிரி',-3011,-2554,3,null,'The river curves around the western side of Srirangam before passing the city.',520],
 ['K.K. Nagar Bus Station','K.K. Nagar',-266,8922,7,null,'The neighbourhood bus station is a short walk north of the K.K. Nagar map marker.',155],
 ['LIC Colony','K.K. Nagar',-1276,8644,8,null,'Explore around LIC Colony Road in the south of Trichy.',205],
 ['Karpaga Vinayagar School','K.K. Nagar',-202,9185,10,null,'The school is south of K.K. Nagar Bus Station.',155],
 ['Ayyappa Nagar','K.K. Nagar',-1309,8644,9,null,'A starting point by LIC Colony and Simco Road.',230],
 ['Krishnamoorthy Nagar','K.K. Nagar',-1065,7130,8,null,'Start near Simco Meter Road and follow the surrounding neighbourhood streets.',195],
 ['Periyar School','Sundar Nagar · Simco Road',-1047,7401,15,null,'Periyar Centenary Memorial Matriculation Higher Secondary School. Walk into the courtyard to see the galleries. The 3D model follows the mapped building and a school photograph.',55],
 ['Periyar Maniyammai Girls School','Sundar Nagar Main Road',-889.3,7613.9,11,null,'Periyar Maniyammai Girls Higher Secondary School, southeast of SMESC Colony. The map marks the campus. Nearby buildings are approximate.',116]
]
const joburg=[
 ['Hillbrow Tower','Hillbrow',426,-1226,269,'hillbrow','The 269-metre telecommunications tower was completed in 1971. Look southeast to find Ponte City’s red rim.',595],
 ['Ponte City','Berea',1215,-827,173,'ponte','A hollow centre brings light into this cylindrical apartment tower. Fly above the red rim to see the open core.',480],
 ['Nelson Mandela Bridge','Braamfontein',-1078,-117,47,'mandela','The bridge links Braamfontein and Newtown across the railway yards. Nelson Mandela opened it in July 2003.',350],
 ['Carlton Centre','Downtown',198,830,223,null,'Find the tall rectangular office tower rising over the city grid near Commissioner Street.',470],
 ['Ellis Park Stadium','Doornfontein',1575,-58,45,'ellis','Fly low over the stands and look for the rugby posts at the ends of the pitch.',400],
 ['Constitution Hill','Braamfontein',-245,-1048,23,null,'The Constitutional Court shares this hill with the buildings of the former prison complex.',305],
 ['Maboneng','Johannesburg East',1493,621,23,null,'Take a walk past the blocks of former industrial buildings in eastern Johannesburg.',295],
 ['Market Theatre','Newtown',-1275,374,18,null,'Look for the low buildings of the former market near the south end of the bridge.',320],
 ['Gandhi Square','Marshalltown',-163,963,18,null,'Start at the bus terminus, a few city blocks southwest of the Carlton Centre.',290],
 ['Wits Art Museum','Braamfontein',-1212,-573,18,null,'The museum stands at the edge of the Wits campus, north of the railway lines.',295],
 ['Joubert Park','Joubert Park',193,-116,20,null,'Look for Johannesburg Art Gallery on the southern edge of the park.',330],
 ['Sandton City','Sandton Central',767,-9930,47,null,'Walk through the shopping galleries and take the lift between levels. The mall outline follows OpenStreetMap. Inside, the store layout is reconstructed.',424],
 ['Nelson Mandela Square','Sandton Central',965,-10089,19,null,'Walk past the bronze monument and fountains into the shopping galleries. The plaza is based on its mapped outline.',126]
]
function streets(scene,data,segs,blocks,india){
 const level=elevation(data),r=seed(47),tiles=new Map(),lines=[],col=[],paths=[]
 const groveBatch=grove(scene)
 const b=(x,z)=>{
  let k=Math.floor(x/420)*128+Math.floor(z/420)
  if(!tiles.has(k)){let group=new T.Group();scene.add(group);tiles.set(k,{group,x,z,batch:inst(group)})}
  let put=tiles.get(k).batch.put;return (ty,u,y,v,...a)=>put(ty,u,y+level(u,v),v,...a)
 }
 const quad=(s,offset,a,end,width,c)=>{
  let p=s.x+s.dx*a+s.dz*offset,q=s.z+s.dz*a-s.dx*offset,dx=s.dx*(end-a),dz=s.dz*(end-a),u=s.dz*width/2,v=-s.dx*width/2
  lines.push(p+u,.048,q+v,p-u,.048,q-v,p+dx+u,.048,q+dz+v,p+dx+u,.048,q+dz+v,p-u,.048,q-v,p+dx-u,.048,q+dz-v)
  for(let i=0;i<6;i++)col.push(...c)
 }
 const pavement=new Map()
 function road(s){
  const {x,z,dx,dz,w,l}=s
  if(w<1||l<.25)return
  const k=Math.floor(x/520)*128+Math.floor(z/520)
  if(!pavement.has(k))pavement.set(k,[])
  const v=pavement.get(k),sub=Math.ceil(l/19)
  for(let j=0;j<sub;j++){
   let start=l*j/sub-.42,end=l*(j+1)/sub+.42
   for(let [u,t] of [[start,1],[start,-1],[end,1],[end,1],[start,-1],[end,-1]]){
    let a=x+dx*u+dz*w*t/2,b=z+dz*u-dx*w*t/2
    v.push(a,level(a,b)+.043,b)
   }
  }
 }
 let white=[.92,.88,.77],yellow=[.97,.6,.1]
 for(let s of segs){
  let {x,z,dx,dz,w,l}=s
  if(india||!outside(x,z))road(s);if(l<6)continue
  if(w<0){for(let u of [-.75,.75])quad(s,u,0,l,.17,[.16,.15,.14]);continue}
  if(w>=7){
   for(let j=1;j<l-3;j+=8)quad(s,0,j,j+3,.17,white)
   for(let v of [-1,1])quad(s,v*(w*.5-.28),0,l,.13,w>=10?yellow:white)
   if(l>34&&w>=9)for(let t=-w*.4;t<w*.4;t+=1)quad(s,t,3,5.5,.52,white)
  }
  if(l>59)paths.push(s)
  for(let i=8+r()*14;i<l-4;i+=16+r()*13){
   let side=r()<.5?1:-1,ox=x+dx*i+dz*side*(w*.5+1.7),oz=z+dz*i-dx*side*(w*.5+1.7)
   if(blocks.at(ox,oz)||(!india&&hypot(ox+1078,oz+117)<128)||(india&&abs(ox-300)<38&&oz<50&&oz>-715))continue
   let put=b(ox,oz)
   if(r()<.74){
    if(india&&r()<.17)tree(put,ox,oz,5+r()*7,r,'palm')
    else groveBatch.plant(ox,level(ox,oz),oz,5+r()*7)
   }
   else{
    put('tube',ox,3.65,oz,.18,7.3,.18,0x424852)
    put('box',ox-dz*side*.67,7.18,oz+dx*side*.67,1.65,.14,.24,0x484f52,-atan2(dx,dz)*-1)
    put('box_glow',ox-dz*side*1.27,7.1,oz+dx*side*1.27,.64,.15,.38,0xffe6a6)
   }
  }
 }
 // Road-edge treatments on the named public approach roads.
 if(india)for(const [title,i] of data.streets||[]){
  if(!/Khajamalai Main|Simco Road/.test(title))continue
  for(const s of segments([data.roads[i]])){
   const {x,z,dx,dz,l,w}=s,angle=atan2(dx,dz)
   let put=b(x,z)
   if(/Khajamalai/.test(title)&&w>=8)for(let at=1;at<l-1;at+=1.951){
    put('box',x+dx*at,.27,z+dz*at,.53,.466,1.949,at%3.902>1.95?0xe9e7de:0x303036,angle)
   }
   if(l<13)continue
   for(let side of [-1,1])for(let at=5;at<l-4;at+=10.2){
    const xx=x+dx*at+side*dz*(w*.5+2.46),zz=z+dz*at-side*dx*(w*.5+2.46)
    if(blocks.at(xx,zz))continue
    put('box',xx,.736,zz,.184,1.349,6.327,0xe6decd,angle)
    for(let a of [-3,0,3]){
     put('box',xx+dx*a,.799,zz+dz*a,.333,1.527,.364,0xd5caba,angle)
     put('box',xx+dx*a,1.565,zz+dz*a,.415,.137,.419,0x655148,angle)
    }
    for(let a of [-1,1])put('box',xx-dz*side*.11+dx*a*1.47,.785,zz+dx*side*.11+dz*a*1.47,.045,.842,2.327,0xf8f5e9,angle)
   }
  }
 }
 if(!india){
  // Boundary walls, charcoal pavements, planting and yellow signal poles
  // along Sandton, Rosebank and Melrose Arch approaches.
  const r=seed(210)
  for(let {x,z,dx,dz,l,w} of segs){
   if(z>-5030||z<-14600||abs(x-624)>2660||l<15||w<6)continue
   const a=atan2(dx,dz),business=hypot(x-862,z+9995)<850||hypot(x+255,z+5680)<430||hypot(x-2315,z+7242)<276
   const arch=hypot(x-2315,z+7242)<276
   for(let s of [-1,1]){
    let tx=x+dx*l*.5+dz*s*(w*.5+1.406),tz=z+dz*l*.5-dx*s*(w*.5+1.406)
    const put=b(tx,tz)
    if(blocks.at(tx,tz))continue
    put('box',tx,.128,tz,2.866,.169,l-2.1,arch?0xb76858:business?0xada6a1:0x9b957c,a)
    put('box',tx-dz*s*1.32,.194,tz+dx*s*1.32,.195,.238,l-2,0xe3d7c0,a)
    if(!business){
     let x0=tx+dz*s*1.569,z0=tz-dx*s*1.569,col=r()>.46?0xe6dbbd:0xbfa797
     for(let t=6;t<l-6;t+=15){
      if(blocks.at(x0+dx*(t-l*.5),z0+dz*(t-l*.5)))continue
      put('box',x0+dx*(t-l*.5),1.185,z0+dz*(t-l*.5),.28,2.333,9.41,col,a)
      put('box',x0+dx*(t-l*.5),2.38,z0+dz*(t-l*.5),.441,.196,9.588,0x645852,a)
      for(let k of [-4.6,4.6])put('box',x0+dx*(t-l*.5+k),1.303,z0+dz*(t-l*.5+k),.647,2.564,.689,col,a)
     }
    }
    if(business&&l>36){
     const u=tx-dx*(l/2-3),v=tz-dz*(l/2-3)
     put('tube',u,2.89,v,.142,5.779,.142,0xe5ab23)
     put('box',u-dz*s*1.935,5.627,v+dx*s*1.935,3.991,.163,.136,0xe7ab1c,a)
     put('box',u-dz*s*3.718,5.169,v+dx*s*3.718,.392,1.167,.352,0x282622,a)
     for(let i=0;i<3;i++)put('leaf_glow',u-dz*s*3.718+dx*.194,5.526-i*.357,v+dx*s*3.718+dz*.194,.243,.263,.087,i===0&&s===1?0xff543b:i===2&&s===-1?0x15db88:0x433531,a)
    }
    for(let k=8;k<l-4;k+=17+r()*9){
     let u=tx+dx*(k-l*.5),v=tz+dz*(k-l*.5)
     if(!blocks.at(u,v)){
      if(arch)put('box',u,.61,v,1.109,.884,2.161,0x8e593d,a)
      groveBatch.plant(u,level(u,v),v,(business?5.8:8.93)+r()*4)
     }
    }
   }
  }
 }
 const asphalt=new T.MeshLambertMaterial({color:0x666569,side:T.DoubleSide})
 asphalt.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 asphaltUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nasphaltUV=position.xz;')
  s.fragmentShader='varying vec2 asphaltUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 stone=floor(asphaltUV*24.);
   float grain=fract(sin(dot(stone,vec2(37.27,17.54)))*8712.);
   float fade=1.-smoothstep(.03,.18,length(fwidth(asphaltUV)));
   diffuseColor.rgb*=1.+(grain-.5)*.27*fade+.044*sin(.91*asphaltUV.y)*cos(.82*asphaltUV.x);`)
 }
 for(let pts of pavement.values()){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals()
  const m=new T.Mesh(g,asphalt);m.receiveShadow=true;scene.add(m)
 }
 for(let j=0;j<lines.length;j+=3)lines[j+1]+=level(lines[j],lines[j+2])+.04
 if(data.trees)for(let i=0;i<data.trees.length;i+=2){
  let x=data.trees[i],z=data.trees[i+1]
  if(!blocks.at(x,z)){
    let put=b(x,z),h=5+r()*7
    if(r()<.44){groveBatch.plant(x,level(x,z),z,h);continue}
    put('orb',x,h*.64,z,h*.88,h*.75,h*.87,[0x344833,0x627539,0x516044,0x434b31][i/2%4],r()*3)
    put('tube',x,h*.28,z,.46,h*.55,.46,0x514131)
  }
 }
 groveBatch.flush();for(let t of tiles.values())t.batch.flush()
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(lines,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 const paint=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));scene.add(paint)
 let pool=[],walkers=[]
 const types=india?['auto','car','bus','auto','car']:['car','taxi','car','car','taxi']
 for(let i=0;i<26;i++){
  let node=vehicle(types[i%5],[0x287a91,0xa93a30,0xebe9d7,0x324858,0xd7ad62,0x65717f][i%6]);scene.add(node);pool.push({node,pace:5+r()*6})
 }
 for(let i=0;i<10;i++){let a=person(india,i+1);scene.add(a.root);walkers.push({node:a.root,animate:a.animate,pace:1.4})}
 let nx=1e5,nz=1e5,visible=[]
 function traffic(p,t,fly){
  groveBatch.view(p.x,p.z,fly?1250:720)
  if(hypot(nx-p.x,nz-p.z)>110){
   nx=p.x;nz=p.z
   visible=paths.filter(s=>hypot(s.x-p.x,s.z-p.z)<400).sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))
   for(let m of tiles.values())m.group.visible=hypot(m.x-p.x,m.z-p.z)<(fly?1570:780)
  }
  function move(v,i,walk){
   let s=visible[i]
   v.node.visible=!!s&&(!fly||p.y<190)
   if(!v.node.visible)return
   let k=((i*87.4+t*v.pace)%s.l),d=(i%2?1:-1),offset=d*(walk?s.w/2+1.1:s.w*.24)
   if(d<0)k=s.l-k
   let x=s.x+s.dx*k+s.dz*offset,z=s.z+s.dz*k-s.dx*offset
   v.node.position.set(x,level(x,z)+.072,z);v.node.rotation.y=-atan2(s.dx*d,-s.dz*d)
   v.animate?.(t+i,.27,0)
  }
  pool.forEach((o,i)=>move(o,i,false));walkers.forEach((o,i)=>move(o,i,true))
 }
 return traffic
}
export async function create(ui,renderer,which){
 const {$,$$,icon,escape,india,read,save,pressed,pad,toast,beep,menu,modal,close}=ui
 const [data,route]=await Promise.all([fetch('./city.json').then(r=>r.json()),india?fetch('./route.json').then(r=>r.json()):[]])
 const level=elevation(data)
 const special=india?await import('./temple.js'):await import('./sandton.js')
 let mall,indoors,site
 const poi=await fetch('./places.json').then(r=>r.json())
 if(!india){
  const [n,b]=await Promise.all([fetch('./north.json').then(r=>r.json()),fetch('./suburbs.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json())])
  data.north=n
  mall=await fetch('./sandton.json').then(r=>r.json())
  const replace=new Set(mall.replace)
  data.outer=b.filter(a=>!(a[1]===916&&a[2]===-10869)&&!replace.has(a.slice(0,5).join(',')))

  data.outer.push(...mall.extra);data.north[0].push(...mall.streets)
  data.names.push(...data.north[2])
 }
 if(data.trees){let photo=new Image();photo.src='./cover.webp';try{await photo.decode();data.cover=photo}catch{}}
 const world=stage(renderer,india?1920:2510,95),{scene,cam}=world,tiles=ground(scene,data),blocks=cityBlocks(scene,data,ui.slug)
 const segs=segments(data.roads),nav=radar(ui,data,tiles.chart),[w,h]=data.size
 let lightsHydro
 const places=(india?trichy:joburg).map(([name,area,x,z,y,model,note,d],i)=>({name,area,x,z,y,model,note,d,i}))
 if(!india){
  const {hydro}=await import('./hydro.js')
  site=special.exterior(scene,level,mall,blocks.dark)
  for(let i of [11,12])places[i].osm='https://www.openstreetmap.org/way/'+(i===11?223646718:564748101)
  lightsHydro=hydro(scene,level,blocks.dark)
  places.push({name:'Hydro Park',area:'86 Grayston Drive · Sandton',i:places.length,x:908,z:-10917,y:39,d:103,photo:'https://images.pp.co.za/listing/11742654/8yCHAiSbBkYHzDpAeBeuP7/600/450/contain/jpegorpng',note:'Look for the vertical lettering on the west wall. This model uses the mapped footprint and an exterior photo. Turn on View properties for the rental count.'})
  for(const [name,x,z,y,d,note] of [
   ['Melrose Arch',2341,-7106,15,185,'The High Street meets Melrose Boulevard here. Look for red masonry, setbacks and shop windows. Heights and finishes are estimates.'],
   ['Rosebank Mall',-387,-5724,19,311,'Look east from the shopping centre toward The Zone and the Gautrain station. The mall follows the mapped exterior outline.'],
   ['The Zone @ Rosebank',-187,-5846,19,229,'The Zone sits between the Rosebank Mall precinct and Oxford Road. The model follows the building outline.'],
   ['Standard Bank Rosebank',-133,-5487,51,202,'The glazed blocks and central atrium face Baker Street. This model uses the mapped building parts and heights.']
  ])places.push({name,x,z,y,d,note,area:name==='Melrose Arch'?'Melrose North':'Rosebank',i:places.length})
  places.push({i:places.length,name:'The Leonardo',x:1063,z:-10431,y:234,d:463,area:'Sandton Central',note:'Look above Maude Street for the tower rising behind Nelson Mandela Square.'})
  const {areas}=await fetch('./listings.json').then(r=>r.json())
  for(let name of ['Hyde Park','Rosebank','Sandton Central','Sandown','Morningside','Bryanston','Fourways','Ferndale','Rivonia','Illovo','River Club','Parkmore','Sandhurst']){
   const q=areas.find(a=>a[0]===name)
   if(q)places.push({i:places.length,name,area:'Northern suburbs',x:q[2],z:q[3],y:28,d:455,note:'Explore '+name+' from above. Turn on View properties to see rental listings for the area and individual buildings.'})
  }
 }
 if(!india){
  const references={'Sandton City':'1MxI7x1L8g8','Melrose Arch':'cFHEcSBvIJ0','Nelson Mandela Square':'r2B4x7cPbU4','Rosebank':'nOn9CmaB7Ww','Rosebank Mall':'nOn9CmaB7Ww','The Zone @ Rosebank':'nOn9CmaB7Ww','Illovo':'i30OFZBo2ak','River Club':'w9M4rTkf2eo&t=463s','Parkmore':'jlUDrtFXMRc','Sandhurst':'nQKrXnc6sng','Hyde Park':'7CzBYln6zGU&t=27s','Morningside':'KNO5gAf-Fg4','Sandton Central':'r2B4x7cPbU4'}
  for(let q of places)if(references[q.name]){
   q.clip='https://www.youtube.com/watch?v='+references[q.name]
   q.osm??='https://www.openstreetmap.org/#map=17/'+(-26.198-q.z/111319.49).toFixed(6)+'/'+(28.045+q.x/99885).toFixed(6)
  }
 }
 const air=atmosphere(world,blocks)
 if(read('night',false))air.setHour(21)
 const main=places.filter(a=>!a.minor),roadNames=[]
 const photos=india?{0:'Trichy_at_night,_as_viewed_from_the_Uchchi_Pillayar_Temple,_Rockfort.jpg',1:'Sri_Ranganathaswamy_Temple_Night.jpg',2:'Rockfort_View_of_Trichy.jpg',4:"St.Lourd's_church.jpg",6:'East_tower_of_Thiruvanaikaval_Jambukeswarar_temple.jpg',9:'Trichy_central_bus_stand.jpg',10:'Srirangamlong_view.jpg',11:'Kollidam_river.jpg',17:'TRZ_NITB_Roof.jpg'}:{}
 for(const q of main)if(photos[q.i])q.photo='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(photos[q.i])
 // The OSM roads in SMESC lack street names. Name the two segments
 // identifiable by the labels shown in the neighbourhood map reference.
 if(india){
  for(const [name,index,startX,startZ] of [
    ['SMESC Colony · 2nd Main Road',3731,-1182.6,7227],
    ['SMESC Colony · 3rd Street',3665,-1364.4,7241.5]
  ]){
   const r=data.roads[index]
   if(r?.[1]===startX&&r?.[2]===startZ){
    data.streets.push([name,index])
    data.names.push([name,(startX+r.at(-2))/2,(startZ+r.at(-1))/2])
   }
  }
 }
 for(let [name,index] of data.streets||[]){
  for(let s of segments([data.roads[index]])){s.name=name;roadNames.push(s)}
 }
 if(india){
  const {periyar}=await import('./periyar.js')
  periyar(scene,level)
  places[28].photo='https://trichy.periyarschools.org/images/slide-11.jpg'
  for(let q of main){
   const lat=(10.8375-q.z/111319.49).toFixed(7),lon=(78.6945+q.x/109334).toFixed(7)
   const pos=({14:'10.7711914,78.6827739',28:'10.7711254,78.6848614',29:'10.7691041,78.6863661'})[q.i]||lat+','+lon
   q.google='https://www.google.com/maps/search/?api=1&query='+pos
   q.osm=q.i===28?'https://www.openstreetmap.org/way/1229869466':'https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=18/'+lat+'/'+lon
   if(!q.photo)q.localPhoto='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q.name+', '+(q.z>6950&&q.x>-2400&&q.x<900?'K.K. Nagar, ':'')+'Tiruchirappalli, Tamil Nadu')
  }
 }
 const extra=india?[]:segments(data.north[0])
 const traffic=streets(scene,data,india?segs:segs.concat(extra.filter(s=>s.w>=6&&s.l>=13&&outside(s.x,s.z))),blocks,india)
 function add(name,x,z,angle=0,k=1){
  let m=landmark(name);m.position.set(x,level(x,z),z);m.rotation.y=angle;m.scale.setScalar(k);scene.add(m);return m
 }
 for(let q of places)if(q.model)add(q.model,q.x,q.z,q.model==='mandela'?.241:0,q.i===6?.43:1)
 if(india){
  const [{srirangam},{shrines},temples]=await Promise.all([import('./srirangam.js'),import('./shrines.js'),fetch('./temples.json').then(r=>r.json())])
  srirangam(scene,level,landmark);shrines(scene,level,landmark,temples)
  for(let t of temples){
   if(t.name.startsWith('Jambukeswarar'))continue
   let area=t.z>7000&&t.x>-2200&&t.x<870?'K.K. Nagar area':t.z<-1800&&t.z>-3600&&t.x<500?'Srirangam area':'Trichy'
   places.push({x:t.x,z:t.z,y:Math.min(23,Math.max(6,t.width*.43)),i:places.length,d:Math.min(245,85+t.depth*2),name:t.name,minor:true,osm:t.osm?'https://www.openstreetmap.org/'+t.osm:null,area,note:'Mapped temple site · '+area+'. The architecture is an interpretation of this location.'})
  }
  let {put,flush}=inst(scene)
  for(let k of [-1,1])for(let z=-590;z<0;z+=8){
   let x=287-z*.027+k*7
   put('box',x,.69+level(x,z),z,.38,1.25,8.1,Math.round(z/8)%2?0xe3ddcc:0x514d4a,-.027)
  }
  flush()
 }
 skyRegion(world,india,data,blocks,level)
 const lighting=detailLights(scene,data,level,india,blocks.dark)
 const northSeg=extra
 const roadsAt=(x,z)=>!india&&outside(x,z)?northSeg:segs
 const driver=vehicle(india?'auto':'car',0xe4a02c),bus=india?vehicle('bus'):null
 let hero=read('hero',0), person1=india?royal(hero):person(),walker=person1.root,craft=read('craft',india?'solo':'heli'),viewAngle=0
 const choices=fleet(india),hang=new Map()
 if(!choices.includes(craft))craft=choices[0]
 function current(){
   let key=hero+craft
   if(!hang.has(key)){let plane=aircraft(craft,india,hero);scene.add(plane.root);hang.set(key,plane)}
   return hang.get(key)
 }
 function setCraft(id){
   for(let a of hang.values())a.root.visible=false
   craft=id;save('craft',id);viewAngle=0
   if(current().pilot)current().pilot.root.visible=true
   current().root.visible=mode==='fly'||mode==='ride'
   $('#craftName').innerHTML=icon(india?'crown':'fly')+(india?heroName(hero)+' · ':'')+titleOf(craft)
 }
 function pickCraft(){
   if(landing)return
   hangar(ui,(m,h,id)=>{
    if(atlas?.active)atlas.leave()
    if(m==='rush')return ui.start(m)
    clearLanding()
    if(h!==hero){scene.remove(walker);hero=h;person1=royal(hero);walker=person1.root;scene.add(walker)}
    setCraft(id)
    if(m===mode)walker.visible=m==='walk'
    else setMode(m)
    showMode()
   })
 }
 $('#game').insertAdjacentHTML('beforeend','<div class="dynamic ships glass"><button id="craftName"></button><button id="rotate" title="Change camera" aria-label="Change camera">'+icon('camera')+'</button></div>')
 $('#craftName').onclick=pickCraft;$('#rotate').onclick=()=>viewAngle=(viewAngle+1)%4
 scene.add(driver,walker);if(bus)scene.add(bus)
 const spot=shadow(scene,1,1.8),p={x:0,y:1,z:0,yaw:0},modes=india?['fly','drive','walk','bus']:['fly','drive','walk']
 const names={fly:'Fly',drive:india?'Auto':'Drive',walk:'Walk',bus:'Bus',ride:'Chariot'}
 let laneOffset=0,mode='fly',pitch=.32,orbit=0,camDist=1,velocity=0,sim=0,stamp=-1,mapTick=-1,stepTimer=0,lookTime=0,trip=null,focus=places[0],tripTime=0,lastLoc='',clock=0,labels=true,flyVel=0,visited=read('seen',[]),saves=read('saved',[])
 const busState={s:0,stop:0,count:0,paid:0,wait:0},stages=['Central Bus Stand','Chathiram','Kaveri North','Srirangam'],dist=[0]
 for(let i=1;i<route.length;i++)dist.push(dist[i-1]+hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]))
 let stops=[0,87,156,189].map(i=>dist[i])
 function pointOnBus(s){
  let j=1;while(j<dist.length-1&&dist[j]<s)j++
  let u=clamp((s-dist[j-1])/(dist[j]-dist[j-1]),0,1),a=route[j-1],b=route[j]
  return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)]
 }
 function busPos(dt){
  let b=busState,gas=clamp((pressed('KeyW','ArrowUp')?1:0)-(pressed('KeyS','ArrowDown','Space')?1:0)+pad.y,-1,1)
  velocity=clamp(velocity+(gas>0?gas*9.2:gas<0?gas*16:-2.8)*dt,0,26)
  let dest=stops[b.stop]
  b.s=min(dest,b.s+velocity*dt)
  if(b.s===dest)velocity=0
  const [x,z]=pointOnBus(b.s),[x1,z1]=pointOnBus(b.s-4),[x2,z2]=pointOnBus(b.s+9)
  let yaw=atan2(x2-x1,z1-z2)
  p.yaw=dt?turn(p.yaw,yaw,min(1,dt*8)):yaw
  let steer=Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft'))+pad.x
  laneOffset=clamp(laneOffset+steer*dt*2.8,-1.4,1.4)
  p.x=x+cos(p.yaw)*laneOffset;p.z=z+sin(p.yaw)*laneOffset
  const left=Math.ceil(dest-b.s)
  $('#mission').innerHTML=`<span><small>${stages[b.stop]} · ${left} m</small><b>${left<=9?'Stop and open doors':b.count+' on board · ₹'+b.paid}</b></span>`
 }
 function doors(){
  let b=busState
  if(stops[b.stop]-b.s>10||velocity>2)return toast('Brake at the marked stop to open the doors.')
  b.s=stops[b.stop];velocity=0;beep(405,.27,635)
  let count=[9,7,5,0][b.stop]
  if(b.stop===3){
   return modal('Route complete',`<p>All ${b.count} passengers have reached Srirangam. You collected ₹${b.paid} in game fares.</p>${menu('again','bus','Drive again')+menu('transfer','fly','Explore Srirangam')}`,()=>{
    $('#again').onclick=()=>{close();setMode('bus',true)}
    $('#transfer').onclick=()=>{close();visit(places[1])}
   },false,()=>{close();visit(places[1])})
  }
  b.count+=count;b.paid+=count*10;b.stop++
  toast(`${count} passengers boarded · Next stop, ${stages[b.stop]}`,3300)
 }
 let race,height=0,atlas,az=0,distance=1,tilt=0,holdUntil=0
 const labelWrap=$('#labels')
 for(let q of places){
  let el=document.createElement('button');el.className='maplabel';el.innerHTML=icon('pin')+escape(q.name);el.onclick=()=>atlas?.active?atlas.focus(q):detail(q)
  labelWrap.appendChild(el);q.el=el
 }
 function project(){
  let used=[]
  for(let q of places){
   let d=hypot(p.x-q.x,p.z-q.z)
   if(!labels||race?.active||q.minor&&d>410||mode==='walk'&&d<30||d>(mode==='fly'?2550:270)||trip||d<12){q.el.hidden=true;continue}
   let v=V(q.x,q.y+6+level(q.x,q.z),q.z).project(cam),x=(v.x+1)*innerWidth*.5,y=(1-v.y)*innerHeight*.5
   let good=!(atlas?.active&&x<405&&y<248)&&!(innerWidth<831&&x<224&&y<255)&&v.z<1&&v.z>0&&x>79&&x<innerWidth-79&&y>96&&y<innerHeight-133&&(abs(x-innerWidth*.5)>innerWidth*.19||y<innerHeight*.45||mode!=='fly')&&!used.some(([a,b])=>abs(a-x)<169&&abs(b-y)<55)
   q.el.hidden=!good||($('#showProps')?.checked&&Math.abs(x-innerWidth*.5)<220)
   if(good){q.el.style.left=x+'px';q.el.style.top=y+'px';used.push([x,y])}
  }
 }
 function surface(x,z){
  if(india){
   let u=.981*(x+1044.25)+.196*(z-7387.1),v=.981*(z-7387.1)-.196*(x+1044.25)
   if(abs(u)<21&&v>0&&v<(abs(u)<10.3?13.1:u>0?30:25.8))return 14.9
   let r=hypot((x-285)/96,(z-1014)/90)
   if(r<1)return 32+64*(1-r)
   if(abs(x+523)<22&&abs(x+523)>4&&abs(z+2302)<11)return 73
  }else{
   if(hypot((x-908)/24,(z+10917)/40)<1)return 40
   if(hypot(x-426,z+1226)<13)return 270
   if(hypot(x-1215,z+827)<23)return 173
   if(hypot((x-1575)/100,(z+58)/115)<1)return 40
  }
  return site?.height(x,z)||blocks.at(x,z)
 }
 function placeOnRoad(x,z,angle){
  let c=closest(roadsAt(x,z),x,z,india?4:6),{dx,dz,w}=c.seg,rad=atan2(dx,-dz)
  if(cos(rad-angle)<0){rad+=PI;dx=-dx;dz=-dz}
  let lane=mode==='walk'?w*.43:min(w*.22,2.8)
  p.x=c.x+dz*lane;p.z=c.z-dx*lane;p.yaw=rad;p.y=0
  if(blocks.at(p.x,p.z)||site?.height(p.x,p.z)){p.x=c.x;p.z=c.z}
 }
 // Keep the craft and the rider in the same world through the approach,
 // touchdown and step off. The camera follows both before returning to play.
 let landing=null,parked=null
 const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)}
 function clearLanding(){
  if(landing||parked){
   for(let a of [landing?.plane,parked]){
    if(!a)continue
    a.root.visible=false
    if(a.pilot)a.pilot.root.visible=true
   }
   landing=parked=null
   document.body.classList.remove('landing')
  }
 }
 function approach(m){
   const flying=mode==='fly',from={...p},plane=current()
   let x=p.x,z=p.z,yaw=p.yaw
   if(flying){
    const c=closest(roadsAt(x,z),x,z,4)
    if(c){
     const {dx,dz}=c.seg
     x=c.x;z=c.z;yaw=atan2(dx,-dz)
     if(cos(from.yaw-yaw)<0)yaw+=PI
     // Prefer a clear stretch of road with space for the chase camera.
     for(const t of [0,3,-3,6,-6,10,-10,16,-16]){
      if(t+c.u<0||t+c.u>c.seg.l)continue
      let u=c.x+t*dx,v=c.z+t*dz
      if([0,2,-2,4,-4].some(s=>surface(u+s*dx,v+s*dz)>0))continue
      x=u;z=v;break
     }
    }
   }
   let offset=craft==='solo'||craft==='view'||m!=='walk'?0:craft==='heli'?2.53:craft==='vimana'?2.17:1.84
   if(surface(x+cos(yaw)*offset,z+sin(yaw)*offset)>0)offset*=-1
   if(surface(x+cos(yaw)*offset,z+sin(yaw)*offset)>0)offset*=.48
   const rest=({heli:1.37,jet:1.03,vimana:.97})[craft]||.095
   let approachHeight=max(from.y,rest)
   for(let j=0;j<13&&flying;j++){
    const u=j/12
    approachHeight=max(approachHeight,surface(lerp(from.x,x,u),lerp(from.z,z,u))+4)
   }
   landing={m,plane,flying,x,z,yaw,from,rest,offset,approachHeight,time:0,prev:performance.now(),
    duration:flying?clamp(1.42+Math.log1p(from.y)*.225,1.74,3.96):0,
    startCam:cam.position.clone(),startRot:cam.quaternion.clone()}
   if(!flying)landing.from.y=rest
   velocity=0;trip=null;orbit=0;plane.root.visible=true
   document.body.classList.add('landing')
   toast(flying?'Landing…':'Getting off…',1400)
 }
 function landFrame(dt){
   const a=landing,now=performance.now()
   a.time+=clamp((now-a.prev)/1000,dt,.16);a.prev=now
   const u=a.duration?clamp(a.time/a.duration,0,1):1
   const slide=ease(u/.52),settle=ease((u-.04)/.96)
   const exit=a.m==='walk'?clamp((a.time-a.duration)/.96,0,1):0
   p.x=lerp(a.from.x,a.x,slide);p.z=lerp(a.from.z,a.z,slide);p.yaw=turn(a.from.yaw,a.yaw,ease(u/.88))
   let h=lerp(a.from.y,a.approachHeight,ease(u/.21))
   if(a.flying)h=a.rest+Math.expm1(Math.log1p(max(0,h-a.rest))*(1-settle))
   p.y=u<.52?max(h,surface(p.x,p.z)+4):h
   const terrain=level(p.x,p.z),{plane}=a
   const mount=craft==='lion'||craft==='yali'
   plane.animate(sim,0,u<.81)
   plane.root.position.set(p.x,p.y+terrain,p.z);plane.root.rotation.set(0,-p.yaw,0,'YXZ')
   if(craft==='solo'){
    const pilot=plane.pilot.root,k=ease((u-.38)/.55)
    pilot.rotation.x*=(1-k);pilot.position.multiplyScalar(1-k)
    if(k>.55)plane.pilot.animate(sim,0,0,false,false)
   }
   spot.visible=p.y<4;spot.position.set(p.x,terrain+.08,p.z)
   spot.scale.set(1.33,2.3,1);spot.rotation.z=-p.yaw
   const down=ease(exit),move=down*a.offset
   const cx=p.x+cos(p.yaw)*move,cz=p.z+sin(p.yaw)*move
   if(exit>0){
    if(plane.pilot)plane.pilot.root.visible=false
    walker.visible=true
    const hop=mount?1.12:craft==='chariot'||craft==='vimana'?.93:craft==='jet'||craft==='heli'?.37:0
    walker.position.set(cx,lerp(terrain,level(cx,cz),down)+.095+hop*(1-ease((exit-.21)/.72))+(hop?.29:0)*sin(PI*exit),cz)
    walker.rotation.y=-p.yaw-.59*Math.sign(a.offset)*sin(PI*exit)
    person1.animate(sim,sin(PI*exit)*.37,0)
   }
   const k=ease((u-.4)/.6),near=a.m==='ride'?6.8:a.m==='drive'?8:6.2
   const side=mount&&a.m==='walk'?.47*k*sin(PI*clamp((u-.54+exit*.55),0,1)):0
   const dir=p.yaw+side,cy=lerp(lerp(clamp(pitch,.25,1.23),.19,k),.115,down)
   let d=lerp(lerp(plane.distance||5,near,k),4.1,down)
   const y=lerp(lerp(p.y+plane.offset+sin(cy+.13)*d,a.m==='ride'?3.5:3.4,k),2.04,down)
   while(d>1.35&&surface(cx-sin(dir)*d,cz+cos(dir)*d)>y)d-=.48
   frame(cam,cx-sin(dir)*d,level(cx,cz)+y,cz+cos(dir)*d,dir,cy)
   const mix=1-ease(a.time/.52)
   cam.position.lerp(a.startCam,mix);cam.quaternion.slerp(a.startRot,mix)
   if(u>=1&&(a.m!=='walk'||exit>=1)){
    const next=a.m
    landing=null;document.body.classList.remove('landing')
    setMode(next,true)
    Object.assign(p,{x:cx,z:cz,yaw:a.yaw,y:0})
    if(next==='walk'&&a.offset!==0){
     parked=plane;plane.root.visible=true
     if(plane.pilot)plane.pilot.root.visible=false
    }
    toast(next==='walk'?'On foot · Press F to fly again':next==='ride'?'Hold W to run · Walk to get off':'Drive with WASD',2300)
   }
   return terrain
 }

 function setMode(m,first=false){
  if(landing&&!first)return
  if(!first&&m===mode){if(m==='fly')pickCraft();return}
  clearLanding()
  if(atlas?.active)atlas.leave()
  race?.end();height=0;$('#altSelect').value='0'
  if(!first&&((mode==='fly'&&['walk','ride','drive'].includes(m))||(mode==='ride'&&m==='walk'))){approach(m);return}
  const old=mode;mode=m;trip=null;orbit=0;velocity=0;flyVel=0;camDist=1;lastLoc='';lookTime=0
  driver.visible=m==='drive';walker.visible=m==='walk';spot.visible=m!=='fly'
  if(bus)bus.visible=m==='bus'
  if(m==='fly'){
   if(!first){toast(`Takeoff · ${titleOf(craft)}`,1600);p.y=max(46,surface(p.x,p.z)+20);pitch=.32}
  }else if(m==='bus'){
   laneOffset=0;Object.assign(busState,{s:0,stop:0,count:0,paid:0})
   busPos(0);pitch=.19;toast('Press E to board passengers, then hold W to drive.',4500)
  }else{
   pitch=m==='walk'?.115:.165
   if(!first&&((m==='walk'&&old!=='fly')||(m==='drive'&&old==='walk'))){
    const dx=cos(p.yaw)*1.7,dz=sin(p.yaw)*1.7
    if(!surface(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz}
    p.y=0;toast(m==='walk'?'On foot · Press F to take off from here':'Back in the vehicle',2200)
   }else placeOnRoad(p.x,p.z,p.yaw)
  }
  $('#mission').hidden=m!=='bus'
  setCraft(craft)
  showMode()
 }
 function showMode(){
  let m=mode
  $('#flightLevel').hidden=mode!=='fly'
  $('.ships').hidden=m==='bus'
  $('#rotate').hidden=m!=='fly'
  names.walk=['drive','bus','ride'].includes(m)?'Get out':'Walk'
  $('#modes').innerHTML=(india&&['lion','yali','chariot'].includes(craft)?[...modes,'ride']:modes).map(id=>`<button data-mode="${id}" class="${id===m?'selected':''}">${icon(id)}${id==='ride'&&craft!=='chariot'?'Run':names[id]}</button>`).join('')
  $$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode))
  ui.hint(m==='fly'?[['WASD','Fly'],['Q E','Altitude'],['Space','Boost'],['V','Ride'],['C','Camera'],['L','Land']]:m==='bus'?[['W S','Gas / brake'],['A D','Steer'],['E','Doors'],['H','Horn']]:m==='walk'?[['WASD','Move'],['Shift','Run'],['Drag','Look']]:[['WASD','Drive'],['Space','Brake'],['H','Horn'],['Drag','Look']])
  ui.buttons(m==='fly'?[['KeyQ','down','Descend'],['KeyE','up','Ascend']]:m==='bus'?[['KeyH','Horn'],['KeyE','Doors'],['KeyS','Stop'],['KeyW','Go']]:m==='walk'?[['ShiftLeft','Run']]:[['KeyH','Horn'],['Space','Stop']])
  $('#joy').hidden=false
  stamp=mapTick=-1
 }
 function aim(q,a=india?.33:-2.72){
  let d=q.d||265
  p.x=q.x+sin(a)*d;p.z=q.z+cos(a)*d;p.y=india?q.y*.78+d*.385:q.y*.78+d*.33
  if(q.d===10){p.x=q.x;p.z=q.z+54;p.y=max(118,surface(p.x,p.z)+26);d=54;a=0}
  p.yaw=-a;pitch=Math.atan2(p.y-q.y*.49,d);focus=q
 }
 function visit(q,m='fly'){
  close()
  if(m==='walk'&&special.supports(q))return indoors.visit(q)
  if(q.name==='Hydro Park')q=places.find(v=>v.name===q.name)||q
  if(atlas?.active&&m==='fly'){atlas.focus(q);return}
  atlas?.mark(q);trip=null;setMode(m,true);focus=q
  if(m==='fly')aim(q,india&&q.i===28?-.197:q.name==='Hydro Park'?-2.185:q.i===0&&!india?-2.72:india?.33:.63)
  else if(india&&q.i===28&&m==='walk'){p.x=-1051.7;p.z=7424.4;p.y=0;p.yaw=.197;pitch=-.025;camDist=1.52}
  else if(india&&q.i===1){p.x=-522;p.z=-2258;p.yaw=0;p.y=0}
  else placeOnRoad(q.x,q.z,0)
  if(q.i!==undefined&&!visited.includes(q.i)){visited.push(q.i);save('seen',visited)}
  toast(q.name);lastLoc=''
 }
 function detail(q){
  modal(escape(q.name),`<p>${escape(q.note||'Choose how to explore this location.')}</p><div class="refs">${[['Landmark photo',q.photo],['Google Maps',q.google],['OpenStreetMap',q.osm]].filter(a=>a[1]).map(([s,url])=>`<a href="${escape(url)}" target="_blank" rel="noopener">${s} ↗</a>`).join('')}</div>${['fly','drive','walk'].map(m=>menu('see'+m,m,{fly:'View from above',drive:india?'Take an auto':'Drive nearby',walk:special.supports(q)?'Walk inside':'Walk nearby'}[m])).join('')}`,()=>{for(let m of ['fly','drive','walk'])$('#see'+m).onclick=()=>visit(q,m)})
 }
 const tours=india?[['River and Rockfort',[0,3,4,2,1]],['Temple island',[2,6,1]]]:[['Skyline tour',[0,1,4,3,2]],['Arts and heritage',[5,9,2,7,6]]]
 function takeTour(t,n=0){
  close();setMode('fly',true);trip={t,n};tripTime=0
  let q=places[tours[t][1][n]];aim(q,india?.14:-2.86)
  $('#mission').hidden=false;$('#mission').innerHTML=`<span><small>${tours[t][0]} · ${n+1} / ${tours[t][1].length}</small><b>${q.name}</b></span><button id="next">${n===tours[t][1].length-1?'Finish':'Next'}</button><button id="stop" aria-label="Leave tour">${icon('close')}</button>`
  $('#next').onclick=advance;$('#stop').onclick=endTrip;toast(q.note,8500)
  if(!visited.includes(q.i)){visited.push(q.i);save('seen',visited)}
 }
 function advance(){if(!trip)return;let {t,n}=trip;if(n+1>=tours[t][1].length){endTrip();toast('Tour complete')}else takeTour(t,n+1)}
 function endTrip(){if(trip){trip=null;$('#mission').hidden=true;toast('')}}
 function exploreMap(){
  modal(india?'Explore Trichy':'Explore Johannesburg',`<div class="maplayout"><div class="chart"><canvas id="bigmap"></canvas><span class="chip">Tap the map to travel</span></div><div><input type="search" class="search" placeholder="Find a landmark or street" aria-label="Find a landmark or street"><div class="list"></div></div></div>`,()=>{
   const refresh=()=>{
    let q=$('.search').value.trim().toLowerCase(),list=$('.list')
    let nearby=places.filter(p=>(p.name+' '+p.area+' '+(india&&p.i===28?'periyar centenary memorial matriculation higher secondary school ':'')+(india?['rock fort','sri rangam ranga','kaveri','','','','thiruvanaikoil','','','','srirangam','coleroon','kk nagar k k nagar','sundhar nagar','simco road smesc','ranga nagar'][p.i]||'':'')).toLowerCase().includes(q))
    if(q)nearby.push(...poi.filter(a=>a[0].toLowerCase().includes(q)).slice(0,35).map(([name,x,z,area])=>({name,x,z,area,d:148,y:10,note:'OpenStreetMap · '+area+'.'})))
    let add=q?data.names.filter(([s])=>s.toLowerCase().includes(q)&&!nearby.some(p=>p.name===s)).slice(0,22).map(([name,x,z])=>({name,x,z,y:8,note:'Mapped street in '+(india?'Tiruchirappalli':'Johannesburg')+'.'})):[]
    list.innerHTML=(q?'':tours.map(([name,arr],i)=>menu('tour'+i,'compass',name,arr.length+' stops · Guided flight')).join('')+menu('ringRun','flag','Timed flight','Race through the gold rings')+menu('saveHere','save','Save this view')+saves.map((s,i)=>menu('go'+i,'pin',escape(s.name),'Saved view')).join(''))+[...nearby,...add].map((p,i)=>menu('poi'+i,'pin',(p.i!==undefined?(p.i+1)+'. ':'')+escape(p.name),p.area||'Street')).join('')
    if(!list.innerHTML)list.innerHTML='<p>No matching places. Try a shorter name.</p>'
    ;[...nearby,...add].forEach((p,i)=>$('#poi'+i).onclick=()=>detail(p))
    if(!q){
     tours.forEach((_,i)=>$('#tour'+i).onclick=()=>takeTour(i))
     saves.forEach((s,i)=>$('#go'+i).onclick=()=>{close();restore(s)})
     $('#ringRun').onclick=race.start;$('#saveHere').onclick=()=>{saves.unshift(record());saves=saves.slice(0,8);save('saved',saves);close();toast('View saved to your map')}
    }
   }
   refresh();$('.search').oninput=refresh
   nav.full(p,main,q=>q.name?detail(q):visit({...q,y:12,d:10,i:undefined,name:'Map location'}),mode==='bus'?route:[])
  },true)
 }
 function record(){return {...p,mode:mode==='bus'?'fly':mode,y:mode==='bus'?150:p.y,pitch,name:lastLoc||focus.name}}
 function restore(s){setMode(s.mode,true);Object.assign(p,{x:s.x,y:s.y,z:s.z,yaw:s.yaw});pitch=s.pitch;lastLoc=''}
 function store(){save('last',record())}
 let dive
 function tick(dt){
  if(indoors?.active)return indoors.tick(dt)
  if(dive?.active){dive.tick(dt);return}
  sim+=dt
  let gas=clamp((pressed('KeyW','ArrowUp')?1:0)-(pressed('KeyS','ArrowDown')?1:0)+pad.y,-1,1)
  let steer=clamp((pressed('KeyD','ArrowRight')?1:0)-(pressed('KeyA','ArrowLeft')?1:0)+pad.x,-1,1)
  let boost=pressed('ShiftLeft','ShiftRight')||mode==='fly'&&pressed('Space')||pad.y>.88
  if(atlas.active&&(gas||steer||pressed('Space','KeyQ','KeyE'))){atlas.leave();setCraft('jet');showMode()}
  const fly=mode==='fly',walking=mode==='walk',onBus=mode==='bus'
  if(trip){
   tripTime+=dt
   if(gas||steer)endTrip()
   else{aim(focus,(india?.14:-2.86)+tripTime*.068);if(tripTime>11)advance()}
  }
  if(atlas.active)atlas.tick(dt)
  indoors.proximity(atlas.active||race.active||landing||p.y>116?null:p)
  if(!trip&&!atlas.active&&!landing){
   if(onBus)busPos(dt)
   else{
    const target=(fly&&pressed('Space')&&gas===0?1:gas)*(fly?(boost?215:85)*max(1,p.y/2000):walking?boost?9:3.5:gas<0?7:mode==='ride'?14:31)
    if(fly||walking)velocity=lerp(velocity,target,min(1,dt*8))
    else velocity+=clamp((pressed('Space')?0:target)-velocity,-dt*(pressed('Space')?27:gas<0?12:5),dt*(gas?7.8:6))
    p.yaw+=steer*dt*(fly?1.18:walking?1.98:1.24)*(velocity<-.1&&!fly&&!walking?-1:1)
    let x=clamp(p.x+sin(p.yaw)*velocity*dt,india?12-w:-15340,india?w-12:10500),z=clamp(p.z-cos(p.yaw)*velocity*dt,india?12-h:-29400,h-12)
    if(fly){
     if(pressed('KeyE','KeyQ')){height=0;$('#altSelect').value='0'}
     p.y+=dt*((pressed('KeyE')?1:0)-(pressed('KeyQ')?1:0))*(boost?119:56)*Math.max(1,p.y/1200)
     p.y=clamp(p.y,max(8,surface(x,z)+5),9144);p.x=x;p.z=z
    }else{
     let block=surface(x,z)>0||data.land.some(a=>!a[0]&&inside(x,z,a))
     if(!block||(closest(roadsAt(x,z),x,z,4)?.dist||0)<2.85){p.x=x;p.z=z}
     else{velocity=0;if(sim>stepTimer){toast('Turn to follow the street or switch to Fly.',1450);stepTimer=sim+3}}
    }
   }
  }
  let terrain=level(p.x,p.z)
  if(landing)terrain=landFrame(dt)
  else if(atlas.active){
   let q=atlas.current,base=level(q.x,q.z),range=(q.d||320)*distance
   p.x=q.x+sin(az)*range;p.z=q.z+cos(az)*range
   terrain=level(p.x,p.z)
   let above=max(18,(q.y*.72+range*(india?.35:.307))*Math.max(.42,1+tilt))
   if(!india&&q.i===11)above*=1.48
   if(!india&&q.i===12)above=Math.max(above,range*.78)
   p.y=max(surface(p.x,p.z)+5,base+above-terrain);p.yaw=-az
   if(height){range=height*.265;p.x=q.x+sin(az)*range;p.z=q.z+cos(az)*range;terrain=level(p.x,p.z);p.y=height}
   pitch=atan2(p.y+terrain-base-q.y*.51,range)
   frame(cam,p.x,p.y+terrain,p.z,p.yaw,pitch)
  }else if(fly)current().view(cam,p,terrain,pitch,steer,velocity,sim,dt,viewAngle,camDist)
  else{
   if(abs(velocity)>1&&sim>lookTime)orbit=turn(orbit,0,min(1,dt*4))
   let a=p.yaw+orbit,d=(walking?4.1:onBus?14:8)*camDist,y0=walking?1.35:onBus?2.72:1.46
   let obj=walking?walker:onBus?bus:mode==='ride'?current().root:driver
   if(mode==='ride'){current().animate(sim,abs(velocity)/14,false);d=6.8*camDist}
   obj.position.set(p.x,terrain+.095,p.z);obj.rotation.y=-p.yaw;spot.position.set(p.x,terrain+.082,p.z);spot.rotation.z=-p.yaw;spot.scale.set(walking?.48:onBus?1.63:1.12,walking?.45:onBus?5.4:2.15,1)
   if(walking)person1.animate(sim,abs(velocity)/8,0)
   let cy=walking?2.04:onBus?5.7:mode==='ride'?3.5:3.4
   while(d>1.3&&surface(p.x-sin(a)*d,p.z+cos(a)*d)>cy)d-=.7
   frame(cam,p.x-sin(a)*d,cy+terrain,p.z+cos(a)*d,a,pitch)
  }
  if(parked&&mode==='walk')parked.animate(sim,0,false)
  if(race.active)race.tick(dt,velocity)
  blocks.view(p.x,p.z,fly?india?1740:!india&&outside(p.x,p.z)?2110:2420:880)
  world.follow(p.x,p.z,terrain);world.sun.castShadow=!fly||p.y<155
  scene.fog.density=1/(fly?max(p.y*2.45,india?1920:2460):815)
  air.tick(sim,dt,p.x,terrain,p.z);lightsHydro?.();site?.update(p.x,p.z)
  traffic(p,sim,fly);lighting(cam,fly,p)
  if(india){
    tiles.tide.value=sim
    const near=atlas.active?[2,22].includes(atlas.current.i):[places[2],places[22]].some(q=>hypot(q.x-p.x,q.z-p.z)<615)
    $('#riverDive').hidden=!near||race.active
  }
  renderer.render(scene,cam);project();propertyView(cam,p,atlas.active?atlas.current:null)
  if(sim>stamp){
   stamp=sim+.22
   let nearest=places.slice().sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0]
   let loc=nearest.name,sub=nearest.area
   if(!fly){let ds=90**2
    for(let [name,x,z] of data.names){let dd=(x-p.x)**2+(z-p.z)**2;if(dd<ds){loc=name;ds=dd}}
    const road=closest(roadNames,p.x,p.z,0)
    if(road&&road.dist<Math.max(8,road.seg.w*.78))loc=road.seg.name
   }
   if(trip||fly&&hypot(p.x-focus.x,p.z-focus.z)<(focus.d||200)+50){loc=focus.name;sub=focus.area||'Free flight'}
   if(loc!==lastLoc){
    lastLoc=loc;$('#stat').innerHTML=icon('map')+`<span><small>${onBus?'City bus · 01':escape(sub)}</small><b>${escape(loc)}</b></span>`
   }
   $('#meter').innerHTML=`<b>${fly?Math.round(p.y/.3048).toLocaleString('en-US'):Math.round(abs(velocity)*3.6)}</b> ${fly?'ft':'km/h'}`
  }
  if(sim>mapTick){mapTick=sim+.079;nav.draw(p,fly?max(430,p.y*3):walking?125:232,main,onBus?route:[])}
 }
 atlas=overview(ui,places,air,{
  supports:special.supports,
  locate(q){
   clearLanding();race?.end();endTrip();if(mode!=='fly')setMode('fly',true)
   current().root.visible=false;focus=q;az=india?(q.i===28?-.197:.29):q.i===12?1.74:q.i===11?-.225:q.name==='Hydro Park'?-2.185:q.i===0?-2.66:q.i===2?-.45:.66;distance=1;tilt=0
  },
  move(d){if(sim>holdUntil&&!(india&&focus.i===28)&&!(!india&&focus.i===12))az+=d},
  names:()=>labels,labels:()=>{labels=!labels;ui.tools()},
  takeoff(id,prince=false){if(prince&&hero!==0){hero=0;save('hero',0);scene.remove(walker);person1=royal(0);walker=person1.root;walker.visible=false;scene.add(walker)}setCraft(id);showMode();toast('WASD to fly · Q / E for height · Space to boost · L to land',4200)},
  hop:q=>visit(q,mode==='fly'?'fly':mode==='bus'?'walk':mode),
  near:(q,m)=>visit(q,m),pick:pickCraft,search:exploreMap
 })
 $('#game').insertAdjacentHTML('beforeend',`<div id="flightLevel" class="dynamic"><label><select id="altSelect" aria-label="Flight altitude"><option value="0">Low flight</option><option value="10000">10,000 ft</option><option value="15000">15,000 ft</option><option value="30000">30,000 ft</option></select></label><button id="raceBtn">${icon('flag')}Race</button></div>`)
 $('#altSelect').onchange=e=>{
   race.end();endTrip();height=Number(e.target.value)*.3048
   if(!atlas.active){
    p.y=height||max(150,surface(p.x,p.z)+55);pitch=height?1.27:.37;viewAngle=height?1:0
   }
   stamp=-1
   if(height)$('#meter').innerHTML='<b>'+Number(e.target.value).toLocaleString('en-US')+'</b> ft'
   e.target.blur()
 }
 race=course(ui,scene,level,p,()=>{setMode('fly',true);if(craft==='view')setCraft('jet');pitch=.035;viewAngle=1;camDist=1.25;showMode()})
 $('#raceBtn').onclick=race.start
 if(india){
  $('#game').insertAdjacentHTML('beforeend','<button class="dynamic" id="riverDive" hidden>Dive into Cauvery ↓</button>')
  $('#riverDive').onclick=async()=>{
    const {river}=await import('./river.js')
    dive??=river(ui,renderer,blocks.dark)
    dive.enter()
  }
 }
 const propertyView=properties(ui,data,level,q=>{height=0;$('#altSelect').value='0';visit(q,'fly')},surface)
 indoors=interiors(ui,renderer,special,places,mall,{
  prepare(q){
   endTrip();clearLanding();race.end()
   if(atlas.active)atlas.leave()
   focus=q;atlas.mark(q);height=0;$('#altSelect').value='0'
  },
  exit(q,fly){
   visit(q,'fly')
   if(!fly)atlas.enter(q)
   else {if(craft==='view')setCraft('jet');showMode()}
  },
  night:()=>air.hours>=18.4||air.hours<5.7
 })
 function openSky(){
  if(mode!=='fly')setMode('fly')
  atlas.enter(focus.i!==undefined?focus:places[0])
 }
 aim(places[0])
 if(which==='smesc'){
  craft='jet';setMode('fly',true);focus=places[14]
  Object.assign(p,{x:focus.x-89,z:focus.z-11,y:49,yaw:1.664})
  pitch=.243;viewAngle=1;atlas.mark(focus)
 }else if(which==='resume'&&read('last'))restore(read('last'))
 else{
  if(which==='drive'||which==='ride'){p.x=india?293:-1106;p.z=india?-35:-226;p.yaw=india?0:2.901}
  if(which==='walk'){p.x=india?-120:1412;p.z=india?1095:620;p.yaw=1.45}
  setMode(['atlas','resume'].includes(which)?'fly':which,true);if(which==='atlas')atlas.enter();else atlas.mark(focus)
 }
 indoors.deepLink(focus)
 return {tick,map(){if(indoors.active)return indoors.directory();if(dive?.active)dive.leave();exploreMap()},escape(){if(indoors.active){indoors.exit(false);return true}if(dive?.active){dive.leave();return true}if(!atlas.active&&mode==='fly'){openSky();return true}return false},extra:()=>indoors.active?'':menu('flyRace','flag','Timed flight')+(india?'':menu('toReserves','fly','Fly to reserves')),bindExtra(){ if(indoors.active)return;$('#flyRace').onclick=race.start;if(!india)$('#toReserves').onclick=ui.reserves },get mode(){return mode},store,dispose(){indoors.dismiss();clearLanding();dive?.dispose();world.dispose()},resize(){sizeCam(cam);indoors.resize()},
  press(k){
   if(indoors.active)return indoors.press(k)
   if(k==='KeyI'&&!dive?.active)return indoors.quick()
   if(landing)return
   if(dive?.active){if(k==='KeyU')dive.leave();return}
   if(india&&k==='KeyU'){if($('#riverDive').hidden)visit(places[2]);$('#riverDive').click();return}
   if(k==='KeyG'){race.start();return}
   if(k==='KeyB'){if(atlas.active){atlas.leave();setCraft(craft);showMode()}else openSky();return}
   if(k==='KeyH'&&atlas.active){atlas.hide();return}
   if(atlas.active&&['KeyV','KeyF','KeyL','Digit1','Digit2','Digit3'].includes(k)){atlas.leave();setCraft(craft)}
   if(k==='KeyR'&&!india)ui.reserves()
   if(k==='KeyV'){if(mode!=='fly')setMode('fly');setCraft(choices[(choices.indexOf(craft)+1)%choices.length]);showMode();toast(titleOf(craft))}
   if(k==='KeyC')viewAngle=(viewAngle+1)%4
   if(k==='KeyL'&&mode!=='walk')setMode('walk')
   if(k==='KeyF')setMode(mode==='fly'?'walk':'fly')
   if(k==='KeyX')pickCraft()
   if(k.startsWith('Digit')&&modes[+k.slice(-1)-1])setMode(modes[+k.slice(-1)-1])
   if(k==='KeyH'&&['drive','bus'].includes(mode))beep(310,.4,255,.15,'sawtooth')
   if(k==='KeyE'&&mode==='bus')doors()
   if(k==='KeyT')takeTour(0)
  },
  look(dx,dy){if(indoors.active)return indoors.look(dx,dy);if(dive?.active)return dive.look(dx,dy);if(atlas.active){az-=dx*.005;tilt=clamp(tilt+dy*.005,-.58,2.9);holdUntil=sim+3;return}endTrip();if(mode==='fly')p.yaw+=dx*.004;else{orbit+=dx*.005;lookTime=sim+1.8}pitch=clamp(pitch+dy*.0034,-.82,mode==='fly'?1.52:.56)},
  zoom(d){if(indoors.active)return indoors.zoom(d);if(dive?.active)return dive.zoom(d);if(atlas.active){distance=clamp(distance+d*.001,.21,3.45);return}if(mode==='fly'){endTrip();camDist=clamp(camDist+d*.001,.68,2)}else camDist=clamp(camDist+d*.001,.6,2)},
  tools:()=>ui.round('aerial','compass','Aerial view and weather')+ui.round('time',air.hours>=18.4||air.hours<5.7?'sun':'moon',air.hours>=18.4||air.hours<5.7?'Day mode':'Night mode')+ui.round('tags','pin',labels?'Hide labels':'Show labels'),
  bindTools(){
   $('#aerial').onclick=openSky;$('#openSky').onclick=openSky
   $('#time').onclick=()=>{air.run(false);clock=air.hours>=18.4||air.hours<5.7?0:2;air.setHour(clock===2?21:14);save('night',clock===2);ui.tools();toast(clock?'Night':'Daylight')}
   $('#tags').onclick=()=>{labels=!labels;ui.tools();toast(labels?'Labels on':'Labels off')}
  }
 }
}

