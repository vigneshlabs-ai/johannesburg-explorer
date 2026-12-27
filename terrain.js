import * as T from './three.js'
export function elevation(data){
 if(data.level)return data.level
 const [w,h]=data.size,[nx,nz]=data.grid||[89,89],a=data.dem
 if(!a)return data.level=()=>0
 const ref=a.reduce((v,k)=>Math.min(k,v),Infinity)
 data.originY=ref
 data.level=(x,z)=>{
  const xx=Math.max(0,Math.min(nx-1.000001,(x/w+1)*.5*(nx-1))),zz=Math.max(0,Math.min(nz-1.000001,(z/h+1)*.5*(nz-1)))
  const dx=xx%1,dz=zz%1,i=(zz|0)*nx+(xx|0)
  return (dx+dz<1?a[i]+dx*(a[i+1]-a[i])+dz*(a[i+nx]-a[i]):a[i+nx+1]+(1-dx)*(a[i+nx]-a[i+nx+1])+(1-dz)*(a[i+1]-a[i+nx+1]))-ref
 }
 return data.level
}
export function contours(data){
 const [w,h]=data.size,[nx,nz]=data.grid||[89,89],level=elevation(data)
 let geo=new T.PlaneGeometry(w*2,h*2,data.dem?nx-1:1,data.dem?nz-1:1).rotateX(-Math.PI/2)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,level(pos.getX(i),pos.getZ(i)))
 geo.computeVertexNormals();return geo
}
export function architecture(){
 let wall=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const dark={value:0}
 wall.onBeforeCompile=s=>{
  s.uniforms.night=dark
  s.vertexShader='attribute vec2 variant;varying vec4 floors;\n'+s.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\nfloors=vec4(uv,variant);')
  s.fragmentShader=`varying vec4 floors; uniform float night;
   float idhash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
   float fill(vec2 p,vec2 s){vec2 w=smoothstep(s,s+fwidth(p)*.85,abs(p));return (1.-w.x)*(1.-w.y);}
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 cell=floor(floors.xy);float style=floors.z;
   float modern=step(.61,style);float wide=step(.34,style);
   vec2 local=fract(floors.xy)-.5;
   float first=1.-step(1.,cell.y);
   float key=idhash(cell+floors.ww*33.);
   vec2 win=vec2(.235+wide*.135+modern*.098,.237+modern*.187);
   float d=first*step(.67,key);
   local.y+=.125*d;
   win+=vec2(.05,.105)*d;
   float frame=fill(local,win+.034);
   float pane=fill(local,win);
   float trim=fill(local,win+.077)-frame;
   float ledge=step(.43,fract(floors.y+.55))*step(fract(floors.y+.55),.49);
   vec3 tint=diffuseColor.rgb;
   tint*=1.-.19*trim-.27*ledge-.14*max(0.,local.y);
   vec3 shade=vec3(.083,.135,.182)+vec3(.044,.08,.105)*(key+local.y);
   shade=mix(shade,vec3(.285,.327,.32),step(.77,key)*.51);
   float mullion=fill(vec2(local.x,0.),vec2(.009,.5));
   shade*=.86+.14*step(.035,fract(local.x*14.+key));
   float screen=step(.64,key)*smoothstep(.04,.1,local.y+key*.18);
   shade=mix(shade,vec3(.46,.426,.399),.49*screen);
   diffuseColor.rgb=mix(mix(tint,tint*.19,frame),shade,pane);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.238,.224),mullion*pane*.69);
   float lit=step(.63,key)*pane*(1.-.77*mullion);
   vec3 lamps=mix(vec3(1.,.48,.145),vec3(.49,.68,.82),step(.84,key));
   vec3 lightOut=lit*lamps*night*(.6+1.17*idhash(vec2(key,style)))*(1.-.5*screen);`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lightOut;')
 }
 const roof=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 roof.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 xy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nxy=position.xz;')
  s.fragmentShader='varying vec2 xy;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float dirt=fract(sin(dot(floor(xy*.93),vec2(14.65,37.85)))*1898.);
   diffuseColor.rgb*=.88+.13*dirt+.047*step(.96,fract(xy.x*.47));`)
 }
 return {wall,roof,dark}
}
