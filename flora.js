import * as T from './three.js'
import {seed,sin,cos,PI} from './scene.js'
const texture=(w,paint)=>{
 const can=document.createElement('canvas');can.width=can.height=w
 paint(can.getContext('2d'),w)
 const out=new T.CanvasTexture(can);out.colorSpace=T.SRGBColorSpace;out.anisotropy=4;return out
}
function foliage(){
 let r=seed(411)
 return texture(512,c=>{
  function branch(x,z,ang,l,h,n){
   let u=x+cos(ang)*l,v=z+sin(ang)*l
   c.beginPath();c.moveTo(x,z);c.quadraticCurveTo(x+cos(ang-.25)*l*.7,z+sin(ang+.25)*l*.48,u,v);c.strokeStyle=n>3?'#625445':'#5a5131';c.lineWidth=h;c.stroke()
   if(n)for(let k of [-1,0,1])branch(u,v,ang+k*(.45+r()*.64)+(r()-.5)*.4,l*(.5+r()*.31),h*.53,n-1)
   if(n<=1)for(let j=0;j<62;j++){
    let xx=u+(r()+r()-1)*53,zz=v+(r()+r()-1)*48
    let val=Math.round(12+r()*18+(306-zz)*.061)
    c.fillStyle='hsl('+(70+34*r())+', '+(21+r()*20)+'%, '+val+'%)';c.beginPath()
    c.ellipse(xx,zz,2+r()*6,1.5+r()*3,r()*4,0,2*PI);c.fill()
   }
  }
  for(let t of [-1,0,1])branch(256,429,-PI*.5+t*.62,116-12*Math.abs(t),13,4)
 })
}
export function grove(scene){
 const layers=[]
 let r=seed(830)
 function plant(x,y,z,h,tint=0xffffff){
  let a=r()*3.14
  for(let i=0;i<3;i++){
   let w=h*(.9+r()*.29)
   layers.push([x,y+h*.53,z,w,h*1.17,a+i*PI/3,tint])
  }
 }
 function flush(){
  let mat=new T.MeshLambertMaterial({map:foliage(),alphaTest:.39,side:T.DoubleSide})
  const bins=new Map(),geo=new T.PlaneGeometry(1,1),v=new T.Object3D(),col=new T.Color()
  for(let a of layers){
   const k=Math.floor(a[0]/420)+','+Math.floor(a[2]/420)
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(a)
  }
  for(const items of bins.values()){
   const o=new T.InstancedMesh(geo,mat,items.length)
   items.forEach(([x,y,z,w,h,a,tint],i)=>{v.position.set(x,y,z);v.scale.set(w,h,1);v.rotation.y=a;v.updateMatrix();o.setMatrixAt(i,v.matrix);o.setColorAt(i,col.set(tint))})
   o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();scene.add(o);groups.push(o)
  }
  layers.length=0
 }
 const groups=[]
 let lastX=Infinity,lastZ=Infinity,prev=0
 function view(x,z,range){
  if(prev===range&&(x-lastX)**2+(z-lastZ)**2<72**2)return
  prev=range;lastX=x;lastZ=z
  for(const o of groups){
   const {center,radius}=o.boundingSphere,d=Math.hypot(center.x-x,center.z-z)
   o.visible=d<range+radius;o.castShadow=d<radius+95
  }
 }
 return {plant,flush,view}
}
export function detail(mat,scale=.14){
 const tile=texture(512,(ctx,size)=>{
  let r=seed(840)
  ctx.fillStyle='#bab9b3';ctx.fillRect(0,0,size,size)
  for(let i=0;i<51000;i++){
   let x=r()*size,y=r()*size,v=r(),s=.25+r()*1.13,d=2+r()*5
   ctx.strokeStyle=v<.3?'#2d291852':v<.72?'#78794675':'#fff5be8f'
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2.6*(r()-.5),y-d);ctx.lineWidth=s;ctx.stroke()
  }
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 mat.onBeforeCompile=s=>{
  s.uniforms.grass={value:tile}
  s.vertexShader='varying vec2 grassUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngrassUV=position.xz;')
  s.fragmentShader='uniform sampler2D grass; varying vec2 grassUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 grain=texture2D(grass,grassUV*${scale.toFixed(4)}).rgb;
    float lump=texture2D(grass,grassUV*.013).r;
    diffuseColor.rgb*=mix(vec3(.65)+.65*grain,grain*1.72+.42*lump,smoothstep(-.02,.072,diffuseColor.g-diffuseColor.b));`)
 }
 mat.addEventListener('dispose',()=>tile.dispose())
}
