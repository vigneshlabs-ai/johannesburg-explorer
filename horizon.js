import * as T from './three.js'
import {clamp,inst,seed,sin,cos,PI,V} from './scene.js'
export const outside=(x,z)=>Math.abs(x)>3650||Math.abs(z)>3400
export function skyRegion(world,india,data,blocks,level){
 const {scene,cam,sky}=world
 sky.scale.setScalar(7);cam.far=60000;cam.updateProjectionMatrix()
 const sceneGroup=new T.Group();scene.add(sceneGroup)
 const mat=new T.MeshLambertMaterial({color:0x7b896d})
 const base=new T.Mesh(new T.PlaneGeometry(76000,76000).rotateX(-Math.PI/2),mat)
 base.position.set(india?0:-2000,-1,india?1000:-11300);base.receiveShadow=true;sceneGroup.add(base)
 const load=async()=>{
  const lines=await fetch('./region.json').then(q=>q.json())
  const surface=document.createElement('canvas');surface.width=surface.height=4096
  const ctx=surface.getContext('2d'),scale=4096/76000
  ctx.setTransform(scale,0,0,scale,2048-base.position.x*scale,2048-base.position.z*scale)
  ctx.fillStyle=india?'#948c6b':'#8c9578';ctx.fillRect(-51000,-56000,110000,110000)
  const r=seed(450)
  for(let i=0;i<175000;i++){
   let x=r()*76000-38000,z=r()*78000-51000
   ctx.fillStyle=r()<.47?'#344b291a':'#efd69f1d';ctx.fillRect(x,z,r()*330,r()*200)
  }
  function stroke(layer,colour,wide){
   ctx.beginPath()
   for(let a of layer){ctx.moveTo(a[1],a[2]);for(let j=3;j<a.length;j+=2)ctx.lineTo(a[j],a[j+1])}
   if(!wide){ctx.fillStyle=colour;ctx.fill()}else{ctx.lineWidth=wide;ctx.strokeStyle=colour;ctx.stroke()}
  }
  if(!india){
   const cover=new Image();cover.src='./north.webp'
   try{await cover.decode();ctx.drawImage(cover,-20000,-30020,36000,36000)}catch{}
  }
  for(let k of [1,0,2,3,4])stroke(lines.filter(a=>a[0]===k),['#548890','#586e4288','#528999','#b5b4a7','#d4ccae'][k],[0,0,11,12,16][k])
  if(!india&&data.north){
   stroke(data.north[0],'#535662',9);stroke(data.north[1].filter(q=>!q[0]),'#427a89')
  }
  mat.map=new T.CanvasTexture(surface);mat.map.colorSpace=T.SRGBColorSpace;mat.color.set(0xffffff);mat.needsUpdate=true
 }
 load().catch(()=>{})
 if(!india&&data.north){
  // Place road surfaces at the actual street widths and terrain heights in the northern district.
  const arrays=new Map(),[roads]=data.north
  for(let a of roads){
   for(let j=1;j<a.length-2;j+=2){
    let x=a[j],z=a[j+1],u=a[j+2],v=a[j+3],l=Math.hypot(u-x,v-z)
    if(!outside(x,z)||l<.1)continue
    let k=Math.floor(x/1650)*100+Math.floor(z/1650)
    if(!arrays.has(k))arrays.set(k,[])
    let list=arrays.get(k),dx=(v-z)*a[0]*.55/l,dz=-(u-x)*a[0]*.55/l
    for(let [xx,zz,s] of [[x,z,1],[x,z,-1],[u,v,1],[u,v,1],[x,z,-1],[u,v,-1]])list.push(xx+dx*s,level(xx+dx*s,zz+dz*s)+.07,zz+dz*s)
   }
  }
  const road=new T.MeshLambertMaterial({color:0x52565e,side:T.DoubleSide})
  for(const ps of arrays.values()){
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.computeVertexNormals()
   let o=new T.Mesh(g,road);o.receiveShadow=true;scene.add(o)
  }
  for(let i=0;i<4;i++){
   const dims=[[0,-17200,34000,27600],[-10200,0,13100,6800],[9000,0,10700,6800],[0,5000,34000,3200]][i]
   const [x,z,w,h]=dims,geo=new T.PlaneGeometry(w,h,Math.ceil(w/90),Math.ceil(h/90)).rotateX(-PI/2).translate(x,0,z)
   const pos=geo.attributes.position,uv=geo.attributes.uv
   for(let j=0;j<pos.count;j++){
     let u=pos.getX(j),v=pos.getZ(j)
     pos.setY(j,level(u,v)-.15);uv.setXY(j,(u-base.position.x)/76000+.5,.5-(v-base.position.z)/76000)
   }
   geo.computeVertexNormals();let m=new T.Mesh(geo,mat);m.receiveShadow=true;scene.add(m)
  }
 }
}
export function detailLights(scene,data,level,india,dark){
 const lights=[],r=seed(238)
 const star=(x,y,z)=>lights.push(x,y+level(x,z),z)
 for(const a of data.roads){
  if(a[0]<4.5)continue
  for(let i=1;i<a.length-2;i+=2){
   let x=a[i],z=a[i+1],dx=a[i+2]-x,dz=a[i+3]-z,l=Math.hypot(dx,dz)
   for(let j=r()*42;j<l;j+=38)star(x+dx*j/l+dz/l*a[0]*.52,5.9,z+dz*j/l-dx/l*a[0]*.52)
  }
 }
 if(data.north)for(const a of data.north[0])if(a[0]>=7)star(a[1],6,a[2])
 const bulbs=new T.BufferGeometry()
 bulbs.setAttribute('position',new T.Float32BufferAttribute(lights,3))
 const mat=new T.ShaderMaterial({uniforms:{brightness:dark},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`varying float strength; void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
  gl_PointSize=clamp(2250./max(1.,-p.z),1.4,23.);strength=1.-smoothstep(1800.,18000.,-p.z);}`,
 fragmentShader:`uniform float brightness; varying float strength;void main(){float r=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(1.,.72,.37,brightness*strength*(.76*exp(-5.*r*r)+.73*exp(-99.*r*r)));}`})
 scene.add(new T.Points(bulbs,mat))
 let arches=new T.Group();scene.add(arches)
 if(india){
  const {put,flush}=inst(arches)
  function line(x,y,z,u,t,v,c,w=.26){
   let d=Math.hypot(u-x,t-y,v-z)
   put('box_glow',(x+u)/2,(y+t)/2,(z+v)/2,w,w,d,c,Math.atan2(u-x,v-z),0,-Math.asin((t-y)/d))
  }
  for(let [x,z,h,w] of [[-523,-2302,73,45],[-377,-2765,40,24],[-515,-2444,30,20],[-512,-2493,25,18],[-508,-2584,34,21],[-504,-2679,26,17],[-503,-2750,21,14],[-503,-2962,31,20],[-632,-2816,27,18],[-699,-2817,18,14],[-276,-2762,20,15]]){
   let b=level(x,z),tall=h===73
   for(let side of [-1,1]){
    for(let edge of [-1,1])line(x+edge*w*.504,b+.205*h,z+side*w*.263,x+edge*w*.22,b+h*.94,z+side*w*.097,0xffae4c,tall?.24:.21)
    line(x-.504*w,b+.205*h,z+side*w*.263,x+.504*w,b+.205*h,z+side*w*.263,0xffb34d)
    line(x-.226*w,b+.94*h,z+side*w*.097,x+.226*w,b+.94*h,z+side*w*.097,0xffc97d)
    for(let j=0;j<(tall?13:6);j++){
     let u=j/(tall?13:6)
     star(x,b+h*(.237+u*.71)-level(x,z),z+side*w*(.25-u*.14))
     put('orb_glow',x,b+h*(.233+u*.71),z+side*w*(.254-u*.14),.84,.96,.61,0xffca66)
    }
    if(tall){
     for(let s of [-1,1])line(x+s*1.21,b+56,z+side*6.3,x+s*.35,b+52.7,z+side*6.88,0xfff8df,.5)
     line(x,b+55.8,z+side*6.4,x,b+53.35,z+side*6.84,0xf44a35,.39)
    }
   }
  }
  for(let d of [-1,1]){
   for(let i=0;i<98;i++)put('orb_glow',-628+i*2.5,level(-628+i*2.5,-2825+d*114)+7,-2825+d*114,.47,.47,.47,0xffcf68)
   for(let i=0;i<95;i++)put('orb_glow',-506+d*125,level(-506+d*125,-2946+i*2.5)+7,-2946+i*2.5,.47,.47,.47,0xffcf68)
  }
  flush()
 }
 const washes=[]
 if(india)for(const [x,z,dy,strength,range] of [[-523,-2269,27,1920,85],[-524,-2318,61,675,53],[-502,-2741,39,3150,137]]){
    let bulb=new T.PointLight(0xffb268,0,range,1.79);bulb.position.set(x,level(x,z)+dy,z);scene.add(bulb);washes.push([bulb,strength])
 }
 const fill=new T.PointLight(0xffe5c7,0,9,2);scene.add(fill)
 return (cam,fly,player)=>{
  for(let [lamp,power] of washes)lamp.intensity=power*dark.value
  arches.visible=dark.value>.52;fill.intensity=dark.value*(fly?26:14)
  fill.position.copy(cam.position);fill.position.y+=1.35
 }
}

