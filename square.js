import * as T from './three.js'
import {inst,seed,inside} from './scene.js'
import {atelier,panel,paving} from './indoors.js'
const {sin,cos,PI,abs,hypot,atan2}=Math
function group(parent,x,y,z,a=0){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;parent.add(g);return g
}
const beige=0xd8ba91,cream=0xf4e3cc,trim=0x746052,olive=0x46513f,stone=0xb8966f,ink=0x252c37,sea=0x607775
// Local coordinates align with the mall's main passage. The plinth and water jets
// sit on the pedestrian surface, which opens onto the gallery to the south.
export function plaza(parent,detail=false){
 const base=group(parent,0,0,0),batch=inst(base),{put}=batch,r=seed(239),obstacles=[]
 function wall(x,z,angle,len,levels,hotel=false){
  const c=cos(angle),s=sin(angle)
  const box=(a,b,d,w,h,depth,col,type='box',roll=0)=>put(type,x+c*a+s*d,b,z-s*a+c*d,w,h,depth,col,angle,roll)
  const step=4.1,H=5+step*levels,N=Math.max(1,Math.round(len/3.55)),w=len/N
  if(!detail)box(0,2.5,-3.795,len+.49,5.018,1.147,0x957958)
  box(0,H/2+2.5,-2.24,len+.44,H-5,4.52,hotel?beige:0xd8ae85)
  for(let i=0;i<=levels;i++){
   box(0,4.93+step*i,.04,len+.36,.41,.65,cream)
   box(0,5.24+step*i,.13,len+.24,.123,.52,trim)
  }
  for(let m=0;m<N;m++){
   let a=-len/2+w*(m+.5)
   box(a-w*.5,2.59,.084,.33,5.19,.67,stone)
   for(let i=0;i<levels;i++){
    let b=6.98+step*i
    box(a,b,.045,w*.594,2.71,.165,cream)
    box(a,b,.136,w*.504,2.459,.061,r()<.24?0x876e51:0x324557)
    box(a,b,.205,.088,2.48,.106,trim)
    box(a,b+.438,.206,.512*w,.066,.108,trim)
    box(a,b-1.254,.207,w*.76,.217,.39,cream)
    if(hotel||i===0){
     box(a,b-.636,.477,w*.775,.073,.078,ink)
     for(let t=-3;t<=3;t++)box(a+t*.101*w,b-.967,.477,.038,.656,.039,ink)
    }
    if(i===0){
     for(let j=-4;j<=4;j++)box(a+sin(j*.335)*w*.304,b+1.12+cos(j*.335)*.513,.147,.362,.234,.24,cream,'box',-j*.326)
    }
   }
  }
  box(0,H+.583,-1.56,len+.17,1.16,3.184,sea)
  box(0,H+1.847,-2.863,len+.21,1.364,3.5,olive)
  if(hotel){
   box(0,H+.58,-2.09,len+.28,1.18,4.322,0x436562)
   for(let m=0;m<N;m+=2)box(-len/2+w*(m+1),H+.832,.061,1.121,1.416,.37,cream)
  }
 }
 // Fan of the hotel wings around the western edge of the square
 for(let n=-6;n<=6;n++){
  let u=n*.146
  wall(-66+42*cos(u),-148+42*sin(u),PI/2-u,6.27,7-Math.floor(abs(n)/2),true)
 }
 wall(15,-174.5,-.201,102,4)
 wall(-24.56,-168,.71,17,4)
 wall(63,-162,-.86,15,4)
 wall(14,-108,PI,103,3)
 wall(64,-135.62,-PI/2,56,4)
 for(let i=-3;i<=3;i++){
  let z=-147+i*6.28
  if(!i&&detail)panel(base,'N E L S O N    M A N D E L A    S Q U A R E',-22.92,6.14,-143.021,16.291,1.128,PI/2,'#3f342b','#fff0bd',true)
 }
 if(detail){
  put('box',-30.2,2.522,-162.41,6,5.05,10.37,stone)
  put('box',-24.5,2.522,-166.73,14,5.05,6.02,stone)
  put('box',40,2.5,-169.67,43,5.1,6.56,stone)
  put('box',62.08,2.53,-165.76,9.86,5.16,4.1,stone)
  // The southern access arcade remains open to the passage.
  put('box',-25,4.63,-108.14,12.1,1.07,.61,cream)
  panel(base,'SANDTON CITY   ↑',-25,4.63,-108.49,8.152,.845,PI,'#2c2927','#ffefcd')
  for(let z of [-120,-159])for(let x of [-5,4,26,41]){
   put('tube',x,.55,z,.982,1.05,.976,0x6b5141)
   put('tube',x,2.12,z,.133,2.269,.144,0x675349)
   for(let n=0;n<24;n++)put('leaf',x+(r()-.5)*1.34,3.12+r()*.899,z+(r()-.5)*1.46,1.325,1.564,1.389,r()<.5?0x4b783b:0x344823)
   obstacles.push([x,z,.768])
  }
 }
 if(detail)paving({scene:base},110,84,'#b7a58d','#827161',.62,11,-143,.01,false)
 for(let a=-2;a<=4;a++)for(let t of [-1,1]){
  put('box',a*9+t*.186,.023,-143,.112,.016,60,cream)
  put('box',12,.023,-153+a*7+t*.186,88,.016,.11,cream)
 }
 for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++){
  let x=16+2.89*a,z=-140+2.89*b
  let h=.75+1.35*r()
  put('dot',x,.048,z,.99,.99,.99,0x504e46)
  put('tube',x,h*.5,z,.069,h,.069,0xc2e5f0)
  if(detail)for(let n=0;n<14;n++){
   let t=r()*6.28,d=.326*r()
   put('leaf',x+cos(t)*d,h*(.65+.387*r()),z+sin(t)*d,.051,.131,.051,0xc2dcdf)
  }
 }
 for(let n=0;n<4;n++)for(let k=0;k<24;k++){
  const f=k/23
  put('orb',-15+n*21,10.1-2.97*sin(f*PI),-165+55*f,.124,.124,.124,0xffd18c)
  put('box',-15+n*21,10.1-2.97*sin((f+.022)*PI),-163.8+55*f,.021,.022,2.48,trim,0,0,.168*cos(f*PI))
 }
 for(let side of [-1,1])for(let i=0;i<11;i++){
  let x=-16+6.63*i,z=side>0?-115.8:-167.3+.198*x
  obstacles.push([x,z,1.22])
  put('tube',x,1.611,z,.09,3.186,.085,trim)
  put('cone',x,3.419,z,4.761,1.15,4.761,i%3?0xf7eddb:0x74604e)
  put('tube',x,.72,z,1.569,.111,1.569,0x594534)
  for(let j=0;j<4;j++){
   const u=x+sin(j*1.571)*1.084,v=z+cos(j*1.571)*1.084
   put('box',u,.362,v,.493,.591,.451,0x4d3b32)
   put('box',u,.745,v,.526,.119,.563,beige)
   put('box',u+sin(j*1.571)*.241,.977,v+cos(j*1.571)*.241,.512,.56,.11,0x4d3b32,j*1.571)
  }
  if(i%3===0){
   let u=x+2.87
   put('tube',u,.585,z,1.272,1.071,1.272,trim)
   put('tube',u,1.628,z,.166,1.125,.166,0x694535)
   for(let n=0;n<12;n++)put('leaf',u+r()-.5,2.506+r()*.545,z+r()-.5,1.652,1.49,1.464,n%2?0x4c6230:0x638139)
  }
 }
 batch.flush()
 // Permanent bronze monument on its plinth. No character or animation rig.
 const plinth=group(base,-12,0,-139,PI/2),{box,cyl,ball,bar,finish}=atelier(plinth)
 const patina=0x8b6848,coat=0x69533e
 for(let side of [-1,1])for(let i=0;i<7;i++){
  ball(side*(.567+.068*sin(i*.75)),3.482+i*.167,.302,.269,.036,.183,0x574030,side*.241)
  ball(side*.41,.873+i*.266,side*.438+.285,.379,.055,.134,0x564233,-side*.26)
 }
 box(0,.174,0,3.42,.34,2.258,0x56443a)
 box(0,.398,0,3.061,.115,2.026,0x362e2c)
 for(let s of [-1,1]){
  let u=s*.483,v=s*.426
  ball(u,.629,v+.129,.456,.322,.93,coat,.02,-.07)
  bar([u,.71,v],[s*.377,1.975,v+.211],.617,coat)
  bar([s*.377,1.975,v+.211],[s*.315,3.433,.028],.754,coat)
  ball(s*.377,1.965,v+.2,.623,.651,.65,coat)
  for(let j=0;j<3;j++)ball(u,.976+j*.211,v+.214,.591,.147,.289,patina,.21*s)
 }
 ball(0,3.476,0,1.477,1.36,.951,coat)
 cyl(0,4.058,0,1.633,1.706,.982,patina)
 ball(0,4.676,0,1.847,.886,.913,patina)
 for(let j=0;j<8;j++)ball(0,3.353+j*.224,.506,.076,.082,.048,0x997050)
 for(let s of [-1,1]){
  ball(.815*s,4.694,0,.693,.678,.812,patina)
  let elbow=[s*1.168,4.071,.384],hand=[s*1.47,s<0?4.899:3.784,.922]
  bar([s*.848,4.712,0],elbow,.428,patina)
  ball(...elbow,.449,.447,.448,patina)
  bar(elbow,hand,.395,patina)
  ball(...hand,.411,.513,.432,patina,-.49*s)
  for(let i=-1;i<=2;i++)ball(hand[0]+i*.072,hand[1]+.081,hand[2]+.153,.098,.291,.149,coat,-.197)
  bar([s*.077,4.604,.481],[s*.284,5.074,.331],.091,coat)
 }
 cyl(0,5.191,0,.563,.413,.465,patina)
 ball(0,5.716,.036,.784,1.026,.87,patina)
 ball(0,5.474,.133,.666,.626,.69,patina)
 ball(0,5.949,-.024,.814,.652,.861,coat)
 for(let s of [-1,1]){
  ball(s*.39,5.653,.041,.153,.291,.146,patina)
  ball(s*.168,5.724,.413,.245,.05,.052,coat,.067*s)
  ball(s*.175,5.646,.441,.149,.032,.051,0x35291e)
  ball(s*.165,5.501,.333,.263,.145,.173,patina)
  ball(s*.081,5.378,.461,.183,.043,.047,coat,.176*s)
 }
 ball(0,5.574,.442,.127,.23,.17,patina)
 finish()
 if(detail)panel(plinth,'NELSON MANDELA',0,.225,1.139,1.776,.223,0,'#40352f','#e5c292',true)
 obstacles.push([-12,-139,2.036])
 return obstacles
}
function walls(g,pts,h,style,night,batch){
 const {put}=batch,glass=style==='glass',warm=style==='arch'
 const wall=warm?0xc3714e:style==='mall'?0xc8b292:glass?0x36495b:0xc3a27d
 let floors=Math.max(2,Math.round(h/(glass?3.81:4.19))),stride=h/floors
 let v=[],uv=[]
 for(let j=0;j<pts.length;j++){
  let [x,z]=pts[j],[xx,zz]=pts[(j+1)%pts.length]
  let len=hypot(xx-x,zz-z),ang=-atan2(zz-z,xx-x),n=Math.max(1,Math.round(len/(glass?1.535:warm?3.49:3.04)))
  if(len<.18)continue
  v.push(x,-2,z,xx,-2,zz,xx,h,zz,x,-2,z,xx,h,zz,x,h,z)
  uv.push(0,-.5,n,-.5,n,floors,0,-.5,n,floors,0,floors)
  if(len>1.5){
   const edge=(y,t,d,color)=>put('box',(x+xx)/2,y,(z+zz)/2,len+.14,t,d,color,ang)
   edge(h+.06,.45,.948,glass?0x758391:cream)
   edge(h-.525,.169,.638,glass?0x3f4c5a:trim)
   if(warm||style==='mall'||h>62)for(let i=1;i<floors;i++)edge(i*stride,.135,.312,glass?0x435566:beige)
   if(len>6)for(let k=0;k<n;k+=glass?5:3){
    const a=k/n
    put('box',x+(xx-x)*a,h/2,z+(zz-z)*a,glass?.123:.408,h+.1,glass?.341:.658,glass?0x8b9da6:wall,ang)
   }
  }
 }
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals()
 let mat=new T.MeshLambertMaterial({side:T.DoubleSide,color:wall})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.dusk=night
  shader.vertexShader='varying vec2 pane; varying vec3 cityP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npane=uv;cityP=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec2 pane; varying vec3 cityP;uniform float dusk;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=fract(pane);
   float a=fract(sin(dot(floor(pane),vec2(17.23,8.13)))*153.374);
   vec3 glass=mix(vec3(.035,.065,.087),vec3(.29,.42,.56),clamp(.25+.52*normalize(cityP-cameraPosition).y+.26*a,0.,1.));
   glass*=.84+.12*sin(cityP.x*.14+cityP.z*.116+1.272*cos(cityP.y*.11))+.105*a;
   float windowMask=step(${glass?'.014':'.114'},min(p.x,1.-p.x))*step(${glass?'.067':'.195'},min(p.y,1.-p.y));
   glass*=1.-.485*step(.715,p.y);
   if(p.x>.48&&p.x<.513)glass*=.56;
   if(a>.653)glass+=vec3(1.64,1.16,.62)*dusk;
   diffuseColor.rgb=mix(diffuseColor.rgb,glass,windowMask);
  `)
 }
 mat.customProgramCacheKey=()=>style
 let ob=new T.Mesh(geom,mat);ob.castShadow=ob.receiveShadow=true;g.add(ob)
}
function roof(g,pts,h,c,holes=[]){
 let shape=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))
 for(let a of holes)shape.holes.push(new T.Path(a.map(([x,z])=>new T.Vector2(x,-z))))
 let ob=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
 ob.rotation.x=-PI/2;ob.position.y=h;ob.receiveShadow=true;g.add(ob)
}
export function exterior(scene,level,db,night={value:0}){
 const origin=level(895,-9971),base=group(scene,895,origin,-9971,-.527)
 const a=inst(base),{put}=a,collision=[],districts=[]
 const outlines=db.outlines
 for(let [key,h,style] of [[223646718,21,'mall'],[223648937,18,'mall'],[851816362,46,'rose'],[851816363,58,'rose'],[851816364,110,'glass'],[851859408,61,'glass'],[851859415,140,'rose'],[851891798,63,'rose'],[769051670,14,'mall']]){
  const pts=outlines[key]
  walls(base,pts,h,style,night,a)
  roof(base,pts,h,style==='glass'?0x67707a:0xbfb9ac,key===223648937?[outlines[564748101]]:[])
  collision.unshift([h,...pts.flat()])
 }
 // Office tower, spire and the translucent ribs of Protea Court
 put('box',0,111,0,39,2.3,39,0x363c45)
 const cap=new T.Mesh(new T.ConeGeometry(27.32,24,4),new T.MeshPhongMaterial({color:0x47677f,shininess:55}))
 cap.position.y=124;cap.rotation.y=PI/4;base.add(cap)
 for(let i of [-1,1])for(let j of [-1,1]){
  let rod=new T.Mesh(new T.CylinderGeometry(.58,.58,36.55,9),new T.MeshLambertMaterial({color:cream}))
  rod.position.set(i*9.5,124,j*9.5);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(i*19,-24,j*19).normalize());base.add(rod)
 }
 put('tube',0,139,0,1.12,11.25,1.12,trim)
 put('leaf_glow',0,144.8,0,1.36,1.4,1.36,0xff7265)
 const dome=group(base,-123,21.11,174)
 const shell=new T.Mesh(new T.SphereGeometry(33,52,18,0,2*PI,0,PI/2),new T.MeshPhongMaterial({color:0xb4d7e5,shininess:52}))
 shell.scale.y=.27;dome.add(shell)
 for(let i=0;i<24;i++){
  let rib=new T.Mesh(new T.TorusGeometry(33,.31,5,22,PI/2),new T.MeshLambertMaterial({color:cream}))
  rib.scale.y=.281;rib.rotation.y=i*PI/12;dome.add(rib)
 }
 put('box',-99,141,-196,32,4.67,36,0xbda57d,-.22)
 put('cone',-99,148,-196,28,12,28,0x627366,-.22)
 panel(base,'S A N D T O N   C I T Y',73,15.53,16.08,73,6.02,PI,'#3e3940','#fff1db',true)
 panel(base,'S A N D T O N   C I T Y',-.6,107.2,19.21,28,3.681,0,'#29333e','#fff1db',true)
 const r=seed(142)
 for(let i=0;i<135;i++){
  let x=-300+r()*431,z=25+r()*239
  if(!inside(x,z,[21,...outlines[223646718].flat()])||hypot(x+123,z-174)<38)continue
  put('box',x,22,z,2+r()*7,1.844,3+r()*4,i%3?0x918b80:0xdddacb)
  put('tube',x,23,z,1.623,.311,1.623,0x484e54)
 }
 for(let i=0;i<7;i++)put('box',-79,21.666,-24+i*14,8,.79,12,0x99bac9)
 // Painted roof parking, service roads and glazed light wells.
 for(let row=0;row<7;row++){
  const z=52+row*30
  for(let u=-246;u<75;u+=2.84){
   if(hypot(u+123,z-174)<40||!inside(u,z,[0,...outlines[223646718].flat()]))continue
   put('box',u,21.035,z,.111,.048,5.616,cream)
   if(r()<.426){
    put('box',u+1.355,21.517,z,1.811,.922,4.135,[0xe0ddd3,0x443d38,0x536c78,0x9f4d3b,0xb7b1aa][Math.floor(r()*5)])
    put('box',u+1.355,22.177,z,1.667,.479,2.313,0x445461)
   }
  }
 }
 a.flush();plaza(base)
 const hubs={}
 for(const [pts,h,n,style,key] of db.campus){
  const [x,z]=pts[0],district=style==='arch'?'arch':z<-7900?'sandton':'rose'
  const hub=hubs[district]??=group(scene,district==='arch'?2280:district==='sandton'?895:-319,0,district==='arch'?-7280:district==='sandton'?-9971:-5830)
  const g=group(hub,x-hub.position.x,level(x,z),z-hub.position.z),b=inst(g)
  let local=pts.map(([u,v])=>[u-x,v-z])
  walls(g,local,h,style,night,b);roof(g,local,h,style==='arch'?0xa89e88:0x9e9f9b)
  for(let j=0;j<Math.ceil(pts.length*.29);j++){
   const [a,c]=local[Math.floor(r()*pts.length)],u=a+(r()-.5)*21,v=c+(r()-.5)*23
   if(inside(u,v,[h,...local.flat()]))b.put('box',u,h+.94,v,3+r()*4,1.82,4+r()*4,0x878379)
  }
  if(key==='851854197'){
   let u=1063-x,v=-10431-z
   b.put('box',u,229,v,18,4.4,15,0x575d66)
   b.put('tube',u,232.3,v,.575,5.133,.575,cream)
   b.put('leaf_glow',u,234.78,v,.825,.912,.825,0xff554a)
  }
  if(n){
   let [m,t,u,v]=local.reduce((old,[x,z],i)=>{const [xx,zz]=local[(i+1)%local.length];return hypot(xx-x,zz-z)>hypot(old[0]-old[2],old[1]-old[3])?[x,z,xx,zz]:old},[0,0,0,0])
   const len=hypot(m-u,t-v),ang=-atan2(v-t,u-m)
   for(let k of [-1,1])panel(g,n.toUpperCase(),(m+u)/2+sin(ang)*k*.597,h-2.58,(t+v)/2+cos(ang)*k*.597,Math.min(len*.82,26),3.03,ang+(k===-1?PI:0),'#202935','#fafaf4')
  }
  if(key==='140180089'||key==='130918932'||style==='arch'){
   const xs=local.map(t=>t[0]),zs=local.map(t=>t[1]),west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
   const outline=[h,...local.flat()]
   for(let i=west+4;i<east-4;i+=12.2)for(let j=north+4;j<south-4;j+=12.9){
    if(!inside(i,j,outline)||!inside(i-4,j-3,outline)||!inside(i+4,j+3,outline))continue
    if(style==='arch'){
     if(r()>.72)b.put('box',i,h+.418,j,2.85,.941,2.23,0x847866)
     continue
    }
    if(r()>.765){
     b.put('box',i,h+.512,j,6.991,.992,4.151,0x596266)
     b.put('box',i,h+1.05,j,6.591,.147,3.786,0xa2c4cc)
     for(let u=-3;u<=3;u++)b.put('box',i+u,h+1.173,j,.112,.114,3.862,cream)
    }else for(let t=-1;t<=1;t++){
     b.put('box',i+t*2.613,h+.025,j,.104,.045,5.135,cream)
     if(r()<.534){
      b.put('box',i+t*2.613+1.238,h+.539,j,1.777,1.037,4.28,t===1?0x5a5b62:0xe9e6de)
      b.put('box',i+t*2.613+1.238,h+1.264,j,1.591,.442,2.098,0x4a5663)
     }
    }
   }
  }
  districts.push([h,...pts.flat()]);b.flush()
 }
 // Pedestrian links use the same coordinate frame as the neighbouring mapped buildings.
 const pavingBatch=inst(scene)
 for(const [width,pts] of db.walkways){
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[X,Z]=pts[i],l=hypot(X-x,Z-z),u=(x+X)*.5,v=(z+Z)*.5
   if(l<.18)continue
   const angle=atan2(X-x,Z-z),arch=u>1800
   pavingBatch.put('box',u,level(u,v)+.077,v,width,.133,l+.451,width===4.05?0x6c6a69:arch?0xaf705d:0xb6a599,angle)
   if(width!==4.05&&l>8){
    const dx=(X-x)/l,dz=(Z-z)/l
    for(let t=5;t<l-1;t+=13.3){
     const a=x+dx*t+dz*width*.459,b=z+dz*t-dx*width*.459,y=level(a,b)
     pavingBatch.put('box',a,y+.532,b,1.257,.882,1.628,arch?0x98634b:0x86786b,angle)
     pavingBatch.put('tube',a,y+1.641,b,.175,1.742,.177,0x523927)
     for(let k=0;k<5;k++)pavingBatch.put('leaf',a+r()-.5,y+2.749+r()*.84,b+r()-.5,2.224,2.322,2.268,k%2?0x486738:0x687c47)
    }
   }
  }
 }
 pavingBatch.flush()
 return {
  height(x,z){
   if(abs(x-895)<560&&abs(z+9971)<570){
    const u=(x-895)*.8643+(z+9971)*.50294,v=-(x-895)*.50294+(z+9971)*.8643
    if(abs(u)<19&&abs(v)<19)return 137
    if(inside(u,v,[0,...outlines[564748101].flat()]))return 0
    if(hypot(u+123,v-174)<33)return 30
    for(let p of collision)if(inside(u,v,p))return p[0]
   }
   if(z<-4820&&z>-12400)for(let p of districts)if(inside(x,z,p))return p[0]
   return 0
  },
  update(x,z){
   base.visible=hypot(x-895,z+9971)<4400
   for(let g of Object.values(hubs))g.visible=hypot(x-g.position.x,z-g.position.z)<3750
  }
 }
}
