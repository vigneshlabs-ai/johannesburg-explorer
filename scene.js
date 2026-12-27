import {architecture,contours,elevation} from './terrain.js'
import {detail} from './flora.js'
import * as T from './three.js'
export const {sin,cos,PI,hypot,atan2,abs,min,max,floor}=Math
export const clamp=(n,a,b)=>max(a,min(n,b)),lerp=(a,b,f)=>a+(b-a)*f,turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
export const seed=(a=444)=>()=>((a=(Math.imul(1664525,a)+1013904223)>>>0)/4294967296)
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export const camera=()=>new T.PerspectiveCamera(61,innerWidth/innerHeight,.16,9000)
export function frame(cam,x,y,z,yaw,pitch){
 cam.position.set(x,y,z);cam.rotation.set(-pitch,-yaw,0,'YXZ')
}
export function sizeCam(cam,n=1){cam.aspect=innerWidth/(n*innerHeight);cam.updateProjectionMatrix()}
export function stage(renderer,range=1900,shadow=65){
 const scene=new T.Scene(),cam=camera(),sun=new T.DirectionalLight(0xffedd3,2.22),hemi=new T.HemisphereLight(0xe9f4ff,0xffe5d1,1.48)
 scene.add(sun,sun.target,hemi);scene.fog=new T.FogExp2(0xffe4c0,1/range)
 const sky=new T.Mesh(new T.SphereGeometry(7500,32,24),new T.ShaderMaterial({depthWrite:false,side:T.BackSide,uniforms:{
  zen:{value:new T.Color()},hor:{value:new T.Color()},glow:{value:new T.Color()},light:{value:V(1,.36,-.6)}
 },vertexShader:`varying vec3 pos;
 void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec3 pos;
 uniform vec3 zen,hor,glow,light;
 float rnd(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(rnd(a),rnd(a+vec2(1.,0.)),b.x),mix(rnd(a+vec2(0.,1.)),rnd(a+1.),b.x),b.y);}
 void main(){vec3 dir=normalize(pos); float h=max(0.,dir.y);float s=max(dot(dir,normalize(light)),0.);
 vec3 rgb=mix(hor,zen,pow(min(h*1.32,1.),.53));
 vec2 p=dir.xz/(h+.07)*vec2(1.8,3.0);float n=noise(p)*.58+noise(2.32*p)*.27+noise(5.2*p)*.15;
 rgb=mix(rgb,hor*1.12,smoothstep(.46,.84,n)*smoothstep(.006,.28,h)*.74);
 rgb+=glow*(pow(s,13.)*.6+pow(s,300.)*.78+smoothstep(.99965,.99977,s)*1.6);
 if(zen.r<.02&&h>.0){
   vec2 star=dir.xz/(h+.14)*172.;
   float st=rnd(floor(star));rgb+=smoothstep(.991,1.,st)*(1.-smoothstep(.0,.2,length(fract(star)-.5)))*smoothstep(.035,.5,h)*.9;
   rgb+=vec3(.61,.73,.91)*smoothstep(.9996,.99982,dot(dir,normalize(vec3(.5,.39,-.65))));
 }
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=-4;sky.frustumCulled=false;scene.add(sky)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:.5,far:560})
 sun.shadow.normalBias=.075;sun.shadow.bias=-.00022
 let clock=0
 function light(n=0){
  clock=n;let u=sky.material.uniforms
  u.zen.value.set([0x429be0,0x6151a4,0x081533][n]);u.hor.value.set([0xffedd4,0xffa279,0x375079][n]);u.glow.value.set([0xffedbf,0xffa43d,0x83abd3][n]);u.light.value.set(-1,[.5,.155,.32][n],.54)
  scene.fog.color.copy(u.hor.value);sun.intensity=[2.34,2.12,.53][n];sun.color.set([0xffebcf,0xffa161,0x99b4ff][n])
  hemi.intensity=[1.56,1.15,.56][n];hemi.color.set([0xe7f2ff,0xffe4e0,0x88afff][n]);hemi.groundColor.set([0xefe3cb,0xefcbda,0x746fa8][n])
 }
 light()
 function follow(x,z,y=0){
  sky.position.copy(cam.position);sun.target.position.set(x,y,z);sun.position.set(x-110,y+(clock===1?72:155),z+62)
 }
 function dispose(){
  sun.shadow.dispose()
  const m=new Set(),g=new Set()
  scene.traverse(n=>{if(n.geometry)g.add(n.geometry);if(n.material)m.add(n.material);if(n.isInstancedMesh)n.dispose();if(n.skeleton)n.skeleton.dispose()})
  for(let mat of m){mat.map?.dispose();mat.dispose()}
  for(let geo of g)geo.dispose()
  scene.clear()
 }
 return {scene,cam,sun,hemi,light,follow,dispose,sky}
}
export function inst(scene){
 const lists={},o=new T.Object3D(),color=new T.Color()
 function put(type,x,y,z,w,h,d,c,yaw=0,roll=0,pitch=0){
  o.position.set(x,y,z);o.rotation.set(pitch,yaw,roll,'YXZ');o.scale.set(w,h,d);o.updateMatrix()
  ;(lists[type]??=[]).push([o.matrix.clone(),color.set(c).clone()])
 }
 function flush(){
  const geo={box:()=>new T.BoxGeometry(),orb:()=>new T.IcosahedronGeometry(.55,0),leaf:()=>new T.IcosahedronGeometry(.5,1),tube:()=>new T.CylinderGeometry(.43,.5,1,8),cone:()=>new T.ConeGeometry(.5,1,9),dot:()=>new T.CircleGeometry(.5,12).rotateX(-PI/2)}
  for(const [key,ar] of Object.entries(lists)){
   let type=key.split('_')[0]
   const mat=key.endsWith('_glow')?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:type==='orb'||type==='leaf'})
   let m=new T.InstancedMesh(geo[type](),mat,ar.length)
   ar.forEach(([mx,c],i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,c)})
   m.castShadow=!key.endsWith('_flat')&&type!=='dot';m.receiveShadow=true;scene.add(m)
   delete lists[key]
  }
 }
 return {put,flush}
}
export function tree(put,x,z,h,r,kind='oak'){
 let v=r(),col=kind==='purple'?0x9464b5:kind==='pink'?0xe48591:v<.25?0x589449:v<.54?0x3f843c:v<.8?0x87a83f:0x427357
 if(kind==='palm'){
  put('tube',x,h*.47,z,h*.036,h*.94,h*.036,0x925b36)
  for(let i=0;i<10;i++){
   let a=PI*i*.764,t=i%3
   put('orb',x+sin(a)*h*.135,h*(.90+t*.041),z+cos(a)*h*.135,h*.113,h*.046,h*.43,[0x38743c,0x73952a,0x89b93a][t],a,0,.33-t*.29)
  }
 }else{
  put('tube',x,h*.305,z,h*.057,h*.61,h*.057,0x76533c)
  put('leaf',x,h*.8,z,h*.665,h*.665,h*.61,col,v)
  for(let i=0;i<3;i++){
   let a=v*8+2.094*i
   put('orb',x+cos(a)*h*.212,h*(.596+.12*r()),z+sin(a)*h*.212,h*.51,h*.43,h*.535,col,a)
  }
 }
}
export function shadow(scene,w,h){
 let m=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x242333,transparent:true,opacity:.26,depthWrite:false}))
 m.rotation.x=-PI/2;m.scale.set(w,h,1);scene.add(m);return m
}
export function prism(scene,geo,col,x,y,z,basic=false){
 const mesh=new T.Mesh(geo,new (basic?T.MeshBasicMaterial:T.MeshLambertMaterial)({color:col}))
 mesh.position.set(x,y,z);mesh.castShadow=!basic;mesh.receiveShadow=true;scene.add(mesh);return mesh
}
export function inside(x,z,p){
 let hit=false
 for(let i=1,j=p.length-2;i<p.length;j=i,i+=2){
  if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])hit=!hit
 }
 return hit
}
export function segments(roads){
 let seg=[]
 for(let a of roads){
  for(let i=1;i<a.length-2;i+=2){
   let x=a[i],z=a[i+1],dx=a[i+2]-x,dz=a[i+3]-z,l=hypot(dx,dz)
   if(l>.25)seg.push({x,z,dx:dx/l,dz:dz/l,w:a[0],l})
  }
 }
 return seg
}
export function closest(segs,x,z,low=4){
 let best=Infinity,near
 for(let a of segs){
  if(a.w<low)continue
  let u=clamp((x-a.x)*a.dx+(z-a.z)*a.dz,0,a.l),xx=a.x+a.dx*u,zz=a.z+a.dz*u,ds=(x-xx)**2+(z-zz)**2
  if(ds<best){best=ds;near={x:xx,z:zz,seg:a,u,dist:Math.sqrt(ds)}}
 }
 return near
}
const canvas=(w,h)=>{let el=document.createElement('canvas');el.width=w;el.height=h;return el}
function texture(can,repeat=false){
 let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
function outline(c,a){
 c.beginPath();c.moveTo(a[1],a[2]);for(let i=3;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
}
export function ground(scene,data,park=false){
 let [w,h]=data.size,res=park||data.trail?2048:innerWidth<730?2560:4096,plane=canvas(res,h>9000?res*2:res),chart=canvas(1800,h>9000?3600:1800),map=chart.getContext('2d'),c=plane.getContext('2d')
 const sorted=[...data.land].sort((a,b)=>b[0]-a[0])
 for(let ctx of [c,map]){
  const m=ctx===map
  ctx.setTransform(ctx.canvas.width/(2*w),0,0,ctx.canvas.height/(2*h),ctx.canvas.width/2,ctx.canvas.height/2)
  ctx.fillStyle=m?'#273844':park?'#8b9654':'#bdb1a0';ctx.fillRect(-w,-h,2*w,2*h)
  if(!m&&data.cover){ctx.drawImage(data.cover,-w,-h,w*2,h*2)}
  if(!m&&data.trail){ctx.fillStyle='#a5a373';ctx.fillRect(-w,-h,w*2,h*2)}
  for(let a of sorted){
   outline(ctx,a);ctx.fillStyle=(m?['#38617a','#315347','#414553','#3e4956','#556345']:['#427e88',park?'#92a45c':'#7f8e57','#b0a087',data.trail?'#a79e87':'#8a9b63','#999f66'])[a[0]];ctx.fill()
  }
  ctx.lineJoin='round';ctx.lineCap='round'
  if(data.channels)for(let a of data.channels){
   ctx.strokeStyle=m?'#427996':'#4e9097';ctx.lineWidth=a[0];outline(ctx,a);ctx.stroke()
  }
  for(let i=0;i<2;i++)for(let a of data.roads){
   const rail=a[0]<0
   if(m&&(i===0||rail))continue
   ctx.lineWidth=abs(a[0])+(i?0:park?.36:3.8)
   ctx.strokeStyle=rail?i?'#625e57':'#857c6e':m?a[0]>9?'#b2bec2':'#798897':i?(park||data.trail)&&a[0]<6?'#c9ad86':'#57585e':park?'#ba9a62':'#c4b8a6'
   outline(ctx,a);ctx.stroke()
  }
  if(!m&&!park){
   ctx.fillStyle='#38313c42'
   for(let a of data.buildings){
    let d=a[0]*.54
    ctx.save();ctx.translate(d,-d*.55);outline(ctx,a);ctx.fill();ctx.restore()
   }
  }
  if(m||!park)for(let p of data.buildings){outline(ctx,p);ctx.fillStyle=m?'#15253365':'#afa596';ctx.fill()}
 }
 let floorMesh=new T.Mesh(contours(data),new T.MeshLambertMaterial({map:texture(plane)}))
 detail(floorMesh.material,park||data.trail?.14:.077);floorMesh.receiveShadow=true;scene.add(floorMesh)
 if(park||data.trail)prism(scene,new T.PlaneGeometry(22000,22000).rotateX(-PI/2),0x8a9f79,0,-9,0)
 const tide={value:0}
 if(data.channels){
  const shader=floorMesh.material.onBeforeCompile
  floorMesh.material.onBeforeCompile=s=>{
   shader(s)
   s.uniforms.tide=tide
   s.fragmentShader='uniform float tide;'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(diffuseColor.b>diffuseColor.r*1.78&&diffuseColor.g>diffuseColor.r*1.7){
    vec2 p=grassUV;
    float a=sin(p.y*3.8+sin(p.x*.77+tide*1.4)+tide*2.5)+.53*sin(p.y*7.7+p.x*1.2-tide*3.);
    float b=texture2D(grass,p*.006+vec2(-tide*.002,.0)).r;
    diffuseColor.rgb=mix(vec3(.024,.123,.135),vec3(.107,.292,.275),clamp(b+.2*a,0.,1.));
    diffuseColor.rgb+=vec3(.31,.36,.32)*smoothstep(1.28,1.51,a)*b;
   }`)
  }
 }
 return {chart,c,plane,tide,dirty:()=>{floorMesh.material.map.needsUpdate=true}}
}
export function cityBlocks(scene,data,kind){
 const india=kind==='trichy',park=kind==='cape',r=seed(802),size=360
 const colors=(india?[0xf7d493,0xe9c1a7,0xa1dcdc,0xefb9a7,0xffe8c3,0xebb980,0xecc6cb,0xf4e0b3,0xf0e2cc]:[0xecd4b5,0xf8ecd1,0xbeaea7,0xe3ac85,0xb1c0c7,0xeff2ec,0xc5ccc7,0xf2daaf,0xd0a58c]).map(v=>new T.Color(v))
 const {wall:fac,roof:top,dark}=architecture(),level=elevation(data)
 let tiles=new Map(),grid=new Map()
 for(let a of (data.outer?data.buildings.concat(data.outer):data.buildings)){
  let x=0,z=0,n=(a.length-1)/2
  if(n<3)continue
  let x0=1e5,x1=-1e5,z0=1e5,z1=-1e5
  for(let i=1;i<a.length;i+=2){x+=a[i];z+=a[i+1];x0=min(x0,a[i]);x1=max(x1,a[i]);z0=min(z0,a[i+1]);z1=max(z1,a[i+1])}
  x/=n;z/=n
  const key=floor(x/size)*128+floor(z/size)
  let tile=tiles.get(key)
  if(!tile){tile={x,z,ar:[]};tiles.set(key,tile)}
  tile.ar.push(a)
  for(let u=floor(x0/32);u<=floor(x1/32);u++)for(let v=floor(z0/32);v<=floor(z1/32);v++){
   let id=u*2000+v;if(!grid.has(id))grid.set(id,[]);grid.get(id).push(a)
  }
 }
 function at(x,z){
  let n=0,arr=grid.get(floor(x/32)*2000+floor(z/32))
  if(arr)for(let a of arr)if(inside(x,z,a))n=max(n,a[0])
  return n
 }
 function build(tile,detail){
  tile.detail=detail
  let ps=[],ns=[],cs=[],variants=[],uv=[],ix=[],rp=[],rc=[],ri=[]
  for(let ar of tile.ar){
   let h=ar[0],col=colors[floor(abs(sin(ar[1]*14.83+ar[2]*3.47))*(colors.length-.001))],pts=[],roofOffset=rp.length/3
   let sx=0,sz=0,nv=(ar.length-1)/2
   for(let k=1;k<ar.length;k+=2){sx+=ar[k];sz+=ar[k+1]}
   sx/=nv;sz/=nv
   const base=level(sx,sz),tag=Math.abs(sin(sx*1.3+sz*57)),faceStyle=h>29?.47+.52*tag:tag*.67
   const bottom=base-(data.dem?Math.min(16,h*.38+2.5):0),height=h+base
   const ref=tag%0.21<.092&&h<22?0x96877e:tag<.27?0x815f51:tag<.45?0xc3bdb4:tag<.72?0xa4a5a7:0xd5c5ab
   let rc0=new T.Color(ref).multiplyScalar(.68+tag*.37)
   col=col.clone().lerp(rc0,india?.36:.56)
   for(let i=1;i<ar.length;i+=2){
    let j=i+2<ar.length?i+2:1,x=ar[i],z=ar[i+1],xx=ar[j],zz=ar[j+1],d=hypot(xx-x,zz-z)||1
    let b=ps.length/3
    ps.push(x,bottom,z,xx,bottom,zz,xx,height,zz,x,height,z)
    for(let n=0;n<4;n++){
     ns.push((zz-z)/d,0,(x-xx)/d);let shade=n<2?.58:1
     cs.push(col.r*shade,col.g*shade,col.b*shade);variants.push(faceStyle,tag)
    }
    let u=max(1,Math.round(d/(2.3+tag))),v=max(1,Math.round(h/3.37)),low=(bottom-base)/3.37
    uv.push(0,low,u,low,u,v,0,v);ix.push(b,b+2,b+1,b+2,b,b+3)
    rp.push(x,height,z);rc.push(rc0.r,rc0.g,rc0.b)
    pts.push(new T.Vector2(x,z))
   }
   if(detail&&h>4&&inside(sx,sz,ar)&&!data.trail){
    let len=h>30?3.6:1.36,th=h>30?1.9:.85
    const box=(x,z,l,t,y,dy,c)=>{
     let b=rp.length/3
     for(let j=0;j<2;j++)for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      rp.push(x+l*u,y+dy*j,z+t*v);rc.push(c*(j?1:.56),c*(j?1:.54),c*(j?1:.53))
     }
     for(let k=0;k<4;k++){let m=b+k,q=b+(k+1)%4;ri.push(m,m+4,q,q,m+4,q+4)}
     ri.push(b+4,b+6,b+5,b+4,b+7,b+6)
    }
    box(sx,sz,len,len*.8,height,th,tag<.5?.34:.49)
    box(sx,sz,len*.62,len*.47,height+th,.21,.19)
    if(india&&tag>.45){
     box(sx+.62,sz-.39,.52,.5,height+th+.16,.83,.081)
     box(sx+.62,sz-.39,.56,.53,height+th+.99,.09,.14)
    }
    if(nv<=9&&h>=5){
     for(let j=1;j<ar.length;j+=2){
       const k=j+2<ar.length?j+2:1,x=ar[j],z=ar[j+1],u=ar[k],v=ar[k+1],b=rp.length/3
       for(let [xx,zz,y] of [[x,z,0],[x,z,.49],[u,v,.49],[u,v,0]]){
        rp.push(xx,height+y,zz);let s=y?.66:.41;rc.push(col.r*s,col.g*s,col.b*s)
       }
       ri.push(b,b+1,b+2,b,b+2,b+3)
     }
    }
   }
   if(pts.length===4)ri.push(roofOffset,roofOffset+1,roofOffset+2,roofOffset,roofOffset+2,roofOffset+3)
   else for(let tri of T.ShapeUtils.triangulateShape(pts,[]))ri.push(roofOffset+tri[0],roofOffset+tri[1],roofOffset+tri[2])
  }
  const batch=(p,c,i,mat,n,uv)=>{
   let g=new T.BufferGeometry();g.setIndex(i);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   if(n){g.setAttribute('variant',new T.Float32BufferAttribute(variants,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}else g.computeVertexNormals()
   let m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m
  }
  tile.meshes=[batch(ps,cs,ix,fac,ns,uv),batch(rp,rc,ri,top)]
 }
 let lastX=1e6,lastZ=1e6,prev=0
 function view(x,z,range){
  if((x-lastX)**2+(z-lastZ)**2<75**2&&range===prev)return
  lastX=x;lastZ=z;prev=range
  for(let tile of tiles.values()){
   let d=hypot(x-tile.x,z-tile.z)
   if(tile.meshes&&d<700&&!tile.detail){
    for(let m of tile.meshes){scene.remove(m);m.geometry.dispose()}
    tile.meshes=null
   }
   if(d<range+390&&!tile.meshes)build(tile,d<700)
   if(tile.meshes){
    for(let m of tile.meshes){m.visible=d<range+390;m.castShadow=d<560}
    if(d>range+1300){for(let m of tile.meshes){scene.remove(m);m.geometry.dispose()}tile.meshes=null}
   }
  }
 }
 return {view,at,dark}
}
export function radar(ui,data,chart){
 const { $ }=ui,small=$('#mini canvas'),[w,h]=data.size
 let northern
 if(data.north){
   northern=canvas(3276,4000);const c=northern.getContext('2d')
   c.setTransform(.118,0,0,.118,1890,3560)
   for(let a of data.north[1]){outline(c,a);c.fillStyle=a[0]?'#315347':'#38617a';c.fill()}
   for(let a of data.north[0]){outline(c,a);c.strokeStyle=a[0]>8?'#9badb2':'#576f7b';c.lineWidth=Math.max(a[0],7);c.stroke()}
 }
 function render(can,x,z,yaw,sc,points,path,full,ox=0,oz=0){
  let ctx=can.getContext('2d'),cx=can.width/2,cy=can.height/2
  ctx.fillStyle='#293946';ctx.fillRect(0,0,can.width,can.height)
  ctx.save();ctx.translate(cx,cy)
  if(!full)ctx.rotate(-yaw)
  if(northern)ctx.drawImage(northern,-(1890/.118+ox)*sc,-(3560/.118+oz)*sc,3276/.118*sc,4000/.118*sc)
  ctx.drawImage(chart,-(w+ox)*sc,-(h+oz)*sc,2*w*sc,2*h*sc)
  if(path?.length){
   ctx.lineWidth=full?5:7;ctx.lineJoin='round';ctx.strokeStyle='#ffbc58';ctx.beginPath();path.forEach(([a,b])=>ctx.lineTo((a-ox)*sc,(b-oz)*sc));ctx.stroke()
  }
  let i=0
  for(let p of points){
   ctx.beginPath();let px=(p.x-ox)*sc,py=(p.z-oz)*sc;ctx.arc(px,py,full?15:p.r||8,0,2*PI)
   ctx.fillStyle=p.color||'#ffb951';ctx.fill();ctx.strokeStyle='#21283a';ctx.lineWidth=3;ctx.stroke()
   if(full){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 17px Inter';ctx.fillStyle='#172638';ctx.fillText(p.i===undefined?++i:p.i+1,px,py+1)}
  }
  ctx.translate((x-ox)*sc,(z-oz)*sc);ctx.rotate(yaw)
  ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(14,15);ctx.lineTo(0,8);ctx.lineTo(-14,15);ctx.closePath();ctx.strokeStyle='#142534';ctx.lineWidth=6;ctx.stroke();ctx.fillStyle='#fff';ctx.fill();ctx.restore()
  if(!full){ctx.save();ctx.translate(cx,cy);ctx.rotate(-yaw);ctx.translate(0,-134);ctx.rotate(yaw);ctx.fillStyle='#fff';ctx.font='800 24px Inter';ctx.textAlign='center';ctx.fillText('N',0,7);ctx.restore()}
 }
 function draw(p,radius,pts=[],route=[]){render(small,p.x,p.z,p.yaw,160/radius,pts,route,false,p.x,p.z)}
 function full(p,pts,go,route=[],op={}){
  let can=$('#bigmap'),b=can.getBoundingClientRect()
  can.width=b.width*2;can.height=b.height*2
  if(northern)op={x:-2410,z:-13000,w:13900,h:16800}
  let sc=min(can.width/(op.w||w)/2,can.height/(op.h||h)/2)*.98,ox=op.x||0,oz=op.z||0
  render(can,p.x,p.z,p.yaw,sc,pts,route,true,ox,oz)
  can.onclick=e=>{
   let x=(e.offsetX*2-can.width/2)/sc+ox,z=(e.offsetY*2-can.height/2)/sc+oz
   let near=pts.find(pt=>hypot(pt.x-x,pt.z-z)*sc<25)
   go(near||(northern?{x:clamp(x,-15330,10450),z:clamp(z,-29390,3370)}:{x:clamp(x,-w+40,w-40),z:clamp(z,-h+40,h-40)}))
  }
 }
 return {draw,full}
}

