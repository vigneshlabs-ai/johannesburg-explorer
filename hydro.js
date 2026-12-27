import * as T from './three.js'
import {inst,seed,tree} from './scene.js'
// Modelled from the block outline and street photograph. Dimensions of the facade are estimates.
export function hydro(scene,level,dark){
 const root=new T.Group();scene.add(root);root.position.set(908,level(908,-10917),-10917);root.rotation.y=.393
 const b=inst(root),r=seed(5666)
 const stone=0xede5d6,cream=0xf9f2df,deep=0x353a3d,gray=0x8d8781,smoke=0x465865
 const box=(x,y,z,w,h,d,c)=>b.put('box',x,y,z,w,h,d,c)
 const lights=inst(root)
 box(6,19.6,-13,42,39.2,19,stone)
 box(.5,19.4,21,22,38.8,50,stone)
 box(0,39.35,18,23,.4,55,gray)
 box(1,40.3,8,6,2.1,7,stone)
 for(let i=0;i<5;i++)box(1,39.52,i*8,9,.44,4,smoke)
 for(let j=0;j<12;j++){
  const y=j*3.24+1.76
  for(let i=0;i<7;i++){
    const x=i*5.94-11.9,z=-23.1+[2,.5,-.5,0,-.95,-.22,.8][i]
    const balcony=i===2||i===5
    box(x,y,z+.95,5.98,3.35,3.1,stone)
    box(x,y,z-.65,5.19,2.85,.15,balcony?deep:smoke)
    for(let f=-2;f<=2;f++){
     const u=x+f*.978
     box(u,y,z-.76,.068,2.83,.078,0x939591)
     if(r()<.2)lights.put('box_glow',u+.45,y,z-.78,.78,2.41,.06,r()<.82?0xfabb6c:0xa5cede)
    }
    box(x,y+.28,z-.793,5.12,.08,.075,gray)
    if(balcony){
      box(x,y-1.5,z-1.5,5.94,.23,2.02,cream)
      box(x,y-.5,z-2.4,5.84,.066,.077,deep)
      for(let t=-6;t<=6;t++)box(x+t*.425,y-1,z-2.4,.052,.98,.07,gray)
      for(let s of [-1,1])box(x+s*2.88,y,z-1.41,.27,3.24,2,cream)
    }else box(x,y-1.38,z-.783,5.98,.24,.23,cream)
  }
  for(let i=0;i<8;i++){
   const z=i*5.91+.1
   for(let s of [-1,1]){
    box(.5+s*11.09,y,z,.19,2.7,5,smoke)
    box(.5+s*11.41,y-1.52,z,.97,.24,5.94,stone)
    for(let k=-2;k<=2;k++)box(.5+s*11.21,y,z+k*1.06,.08,2.71,.056,gray)
   }
  }
  for(let i=0;i<4;i++){
    const x=-10+i*6;box(x,y,-3.4,4.9,2.51,.3,smoke)
    box(x,y-1.48,-3.1,6,.28,1.2,stone)
  }
  for(let z of [-17.1,-14.9,-12.6,-6.3]){
    box(-15.1,y,z,.12,z===-12.6?.91:2.12,z===-6.3?2.28:.47,deep)
  }
 }
 box(-15.07,19.7,-20.7,.56,39.5,3.39,cream)
 box(6,39.27,-13.9,42.5,.42,21.6,cream)
 box(1,40.26,-10,8,2,5,cream)
 box(-15,2.61,-6,7,.45,7,gray)
 for(const z of [-9,-4])box(-18,1.35,z,.34,2.7,.34,gray)
 const c=document.createElement('canvas');c.width=128;c.height=1440
 const ctx=c.getContext('2d');ctx.textAlign='center';ctx.font='bold 93px Arial';ctx.fillStyle='#12222a'
 Array.from('HYDRO PARK').forEach((t,i)=>ctx.fillText(t,64,103+i*123))
 ctx.fillStyle='#0f4f7d';ctx.font='bold 112px Arial';ctx.fillText('H',64,1380)
 let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 const sign=new T.Mesh(new T.PlaneGeometry(2.54,23),new T.MeshLambertMaterial({map:tx,transparent:true,alphaTest:.14}))
 sign.rotation.y=-Math.PI/2;sign.position.set(-15.38,27.7,-20.68);root.add(sign)
 for(let i=0;i<11;i++)tree(b.put,-23+r()*2,-24+i*6,6+r()*5,r,i%3?'palm':'oak')
 for(let i=0;i<9;i++)tree(b.put,-13+i*5.2,-31+r()*1.5,5+r()*4,r,i%3?'oak':'palm')
 b.flush();lights.flush()
 const lit=root.children.at(-1)
 return ()=>{lit.visible=dark.value>.48}
}
