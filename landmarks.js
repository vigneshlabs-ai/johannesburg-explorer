import * as T from './three.js'

// Original, metre-scale skyline models. Each model is batched into one draw.
// The local Z axis points south, including the deck of the Mandela bridge.
const built = new Map()
const PI = Math.PI, TAU = PI*2, cos = Math.cos, sin = Math.sin
const white=0xfff6de, plaster=0xe9deca, stone=0xb4a699, iron=0x3a4654, teal=0x239b9b,
      glass=0x365265, gold=0xf3ab32, red=0xbb4436, blue=0x357eb2, cream=0xffe5a8

export function landmark(name) {
  if (built.has(name)) return built.get(name).clone()
  const group = new T.Group()
  group.name = name
  const positions=[], colors=[], triangles=[], swatches=new Map()
  // Keep crisp edges and true face normals. Colours are defined in sRGB.
  function face(a,b,c,d,hex) {
    const i=positions.length/3
    let col=swatches.get(hex)
    if(!col) {col=new T.Color(hex).toArray();swatches.set(hex,col)}
    positions.push(...a,...b,...c);colors.push(...col,...col,...col)
    triangles.push(i,i+1,i+2)
    if(d) {positions.push(...d);colors.push(...col);triangles.push(i,i+2,i+3)}
  }
  const zip=(lo,hi,c)=>{
    for(let i=0,n=lo.length;i<n;i++) {
      const j=(i+1)%n
      face(lo[i],lo[j],hi[j],hi[i],typeof c==='function'?c(i):c)
    }
  }
  const rect=(x,y,z,w,d)=>[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]]
  const box=(x,y,z,w,h,d,c,wt=w,dt=d)=>{
    const lo=rect(x,y-h/2,z,w,d),hi=rect(x,y+h/2,z,wt,dt)
    zip(lo,hi,c);face(...hi,c);face(...lo.reverse(),c)
  }
  const rim=(x,y,z,r,n=24,rz=r,rot=0)=>Array.from({length:n},(_,i)=>{
    const a=i*TAU/n+rot
    return [x+r*sin(a),y,z+rz*cos(a)]
  })
  const disk=(p,o,c,reverse=false)=>{
    if(reverse)p=p.slice().reverse()
    p.forEach((v,i)=>face(v,p[(i+1)%p.length],o,null,c))
  }
  const cyl=(x,y,z,r,h,c,rt=r,n=16)=>{
    const lo=rim(x,y-h/2,z,r,n),hi=rim(x,y+h/2,z,rt,n)
    zip(lo,hi,c);disk(lo,[x,y-h/2,z],c,true);disk(hi,[x,y+h/2,z],c)
  }
  const tube=(a,b,r,c,n=6,rt=r)=>{
    const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const u=new T.Vector3(Math.abs(axis.x)<.97?1:0,0,Math.abs(axis.x)<.97?0:1).cross(axis).normalize()
    const v=axis.clone().cross(u)
    const ends=(p,rad)=>Array.from({length:n},(_,i)=>{
      const t=TAU*i/n
      return new T.Vector3(...p).addScaledVector(u,cos(t)*rad).addScaledVector(v,sin(t)*rad).toArray()
    })
    const lo=ends(a,r),hi=ends(b,rt)
    zip(lo,hi,c);disk(lo,a,c,true);disk(hi,b,c)
  }
  const sides=[-1,1]
  const ball=(x,y,z,r,c,n=7)=>{
    const equator=rim(x,y,z,r,n)
    disk(equator,[x,y+r,z],c)
    disk(equator,[x,y-r,z],c,true)
  }
  function hillbrow(){
    const band=(y1,y2,r1,r2,c)=>cyl(0,(y1+y2)*.5,0,r1,y2-y1,c,r2,36)
    band(0,6,13,11,stone)
    band(6,178,7.8,6.6,0xd6c5b2)
    for(let i=0;i<12;i++){
      const s=sin(TAU*i/12),c=cos(TAU*i/12)
      tube([7.7*s,5,7.7*c],[6.55*s,178,6.55*c],.25,plaster,4)
    }
    band(172,179,6.7,11,stone)
    band(179,224,9.3,9.3,0xc2b8a6)
    for(const y of [180,184,190,196]){
      band(y-1,y,10,11.3,plaster)
      band(y,y+1,11.3,11.3,0x91877d)
      band(y+1,y+3,9.7,9.7,glass)
    }
    band(199,206,10,15.6,plaster)
    for(let i=0;i<3;i++){
      const y=206+i*5.15
      band(y,y+3.6,14.8,14.8,i===0?0x268dc3:glass)
      for (let j=0;j<36;j++) {
        const a=TAU*j/36
        cyl(14.82*sin(a),y+1.8,14.82*cos(a),.17,3.65,0xdbc9ad,.17,4)
      }
      band(y+3.6,y+4.8,15.7,15.7,white)
      band(y+4.8,y+5.15,15.6,14,stone)
    }
    band(221,223,12.5,10.5,plaster)
    band(222,234,6,4.5,iron)
    for(let i=0;i<14;i++){
      const a=i*TAU/14,s=sin(a),c=cos(a)
      cyl(s*8,226,c*8,.26,9+i%4,iron,.16,6)
      tube([s*8,226+i%3,c*8],[s*10.3,226+i%3,c*10.3],.4,white,10,1.55)
    }
    band(232,234,6,5.9,white)
    for(let j=0;j<9;j++)band(234+j*3.8,237.8+j*3.8,1.9-j*.173,1.727-j*.173,j%2?white:red)
    ball(0,268.5,0,.58,0xff4938)
  }
  function ponte() {
    // Continuous annular cross sections preserve the open light well from above.
    const r=(y,radius)=>rim(0,y,0,radius,64)
    const sleeve=(a,b,R,c)=>zip(r(a,R),r(b,R),c)
    const ledge=(y,out,inr,c)=>zip(r(y,out),r(y,inr),c)
    sleeve(0,158,21.6,0x31404a)
    sleeve(158,0,8.5,0x59646a)
    for(let i=0;i<51;i++){
      const y=3.08*i
      sleeve(y,y+.98,22,i%8===0?0xb8a595:0xd1bfad)
      ledge(y+.98,22,21.5,plaster)
      ledge(y,21.5,22,0x8b7d71)
      sleeve(y+1.25,y,8.45,0x95897e)
      const lit=r(y+.98,21.67),edge=r(y+2.8,21.67)
      for(let j=0;j<64;j++){
        if((j*7+i*13+j*i)%19<3){
          const k=(j+1)%64
          face(lit[j],lit[k],edge[k],edge[j],(i+j)%7===0?0xf4c782:0x738e95)
        }
      }
    }
    for(let j=0;j<64;j++){
      const a=TAU*j/64
      cyl(sin(a)*21.62,79,cos(a)*21.62,j%4?.155:.28,158,stone,.17,4)
    }
    sleeve(157,159,22,iron)
    sleeve(159,171.5,22.25,0xb3202a)
    sleeve(171.5,158,20,iron)
    sleeve(171.5,173,22.3,0xe3382f)
    ledge(173,22.3,20,iron);sleeve(173,171.5,20,iron)
    ledge(158,22,8.5,stone)
  }
  function mandela(){
    const sky=0xb2e6ed, truss=0x4b95ad
    box(0,-.8,0,19,1.5,234,iron)
    for(const s of sides) {
      box(8.55*s,.06,0,1.75,.18,234,stone)
      box(9.22*s,.75,0,.17,1.5,234,0x629ab7)
      box(9.22*s,1.51,0,.23,.15,234,white)
      for(let i=-114;i<=114;i+=6)box(9.1*s,.8,i,.17,1.62,.18,white)
    }
    for(const s of sides) {
      const z0=s*54,H=s<0?47:38,x=s*8.7
      box(x,2,z0,2.25,4,4,stone)
      box(x,H*.5,z0,2.15,H,3.7,sky,1.26,1.4)
      for (const d of sides){
        tube([x+d*.9,1,z0],[x+d*.52,H,z0],.22,white,7)
        for(let i=0;i<11;i++){
          const z=z0+d*(12+i*4.12),y=H-17+i*1.48
          tube([x,y,z0],[x,.74,z],.093,0xedf8f6,5)
          tube([x,.74,z],[x,y*.105,z+(z0-z)*.085],.18,truss,6)
          box(x,.68,z,.52,1.32,.86,sky)
        }
      }
      box(x,H,z0,1.55,.55,1.6,white)
      ball(x,H+.54,z0,.33,red)
    }
    for(let j=0;j<10;j++){
      const s=j%2?1:-1,z=j*23-104
      tube([8.94*s,0,z],[8.94*s,8,z],.14,truss,6,.09)
      tube([8.94*s,8,z],[6.3*s,8.6,z],.12,truss,6)
      box(5.97*s,8.6,z,1.05,.17,.45,white)
    }
  }
  function ellis(){
    // A rounded rectangle better fits the stands than an ellipse.
    const path=(x,y,z)=>Array.from({length:64},(_,i)=>{
      const q=i>>4,j=i%16,t=(j-6)*PI/8
      const a=j<=6?.125*j:j>=10?1:.75+.25*sin(t)
      const b=j<=6?1:j>=10?.125*(16-j):.75+.25*cos(t)
      return [[a,b,-a,-b][q]*x,y,[b,-a,-b,a][q]*z]
    })
    box(0,.08,0,106,.16,144,0x4d983e)
    for(let i=0;i<12;i++)box(0,.17,-57.5+i*10,73,.03,5,0x61ae4b)
    for (const s of sides) {
      box(s*35,.21,0,.26,.05,118,white)
      for (const i of [0,22,50,59])box(0,.21,i*s,70,.05,.25,white)
      for(const d of sides)cyl(d*2.8,8,s*50,.125,16,white,.125,6)
      box(0,3.1,s*50,5.6,.23,.22,white)
    }
    zip(path(85,0,100),path(87.5,27,102.5),i=>i%4?0xbbaea3:0x716567)
    for (const y of [0,7,13.5,20,26.5]){
      const d=y/10.8
      zip(path(85.16+d,y,100.16+d),path(85.25+d,y+.52,100.25+d),y>6?plaster:iron)
      if(y<26){
        zip(path(85.17+d,y+1,100.17+d),path(85.46+d,y+4.25,100.46+d),i=>i%4?glass:iron)
      }
    }
    for (const s of sides){
      for(let j=-2;j<=2;j++){
        box(j*22,3,100.45*s,12,6,1.52,iron)
        box(j*22,6.27,101.27*s,13,.63,3.61,red)
        box(85.45*s,3,j*25,1.52,6,12,iron)
        box(86.27*s,6.27,j*25,3.61,.63,13,red)
        for(let k=-2;k<=2;k++){
          box(j*22+2.37*k,2.8,101.29*s,.2,5.7,.22,plaster)
          box(86.29*s,2.8,j*25+2.37*k,.22,5.7,.2,plaster)
        }
      }
    }
    for(let i=0;i<64;i+=2){
      const a=path(85.22,0,100.22)[i], b=path(87.7,27,102.7)[i]
      tube(a,b,.61,plaster,5)
    }
    const seats=i=>i%8===0?plaster:(i%3?0xcd352f:0xa02531)
    for(let i=0;i<26;i++){
      const a=i*1.25,x=44+a,z=64+a,h=1+i*.99
      zip(path(x+1.25,h+.99,z+1.25),path(x,h+.42,z),i===12?iron:seats)
      zip(path(x,h+.42,z),path(x,h,z),i===12?iron:0x8e2730)
    }
    zip(path(44,1,64),path(44,0,64),iron)
    zip(path(87.5,27,102.5),path(76,27,96),iron)
    for(const s of sides) {
      box(78*s,28,0,16,.9,143,0xb9c6d2)
      box(62*s,30,0,17,.85,143,0xe4ebe4)
      box(62*s,28.8,0,17,2.5,143,0xc8d7d8)
      for(let j=-66;j<=66;j+=11) {
        tube([s*85,29,j],[s*54,31,j],.35,iron)
        tube([s*82,29,j],[s*77,37,j],.35,white)
        tube([s*77,37,j],[s*55,31,j],.23,white)
      }
      box(0,28,s*94,94,1.2,15,white)
      box(0,25,s*88,22,9,1.8,iron)
      for(const d of sides){
        const x=61*d,z=81*s
        cyl(x,23,z,.93,46,iron,.56,7)
        box(x,46,z,13,5,1.2,iron)
        for(let i=0;i<6;i++)for(let j=0;j<2;j++) box(x-5+i*2,45+j*2,z-.68*s,1.7,1.6,.28,white)
      }
    }
  }
  function gopuram() {
    // Monumental stone plinth flanking the entrance, 13 diminishing storeys
    // above. Recessed centre, paired pilasters and stepped corbel courses.
    const wall=0xc7a77a,shade=0x96674e,ice=0x83c8de,
          paint=[0x3888a5,0xd45f45,0xf0ac3c,0x83c685,0xcf6b77,0x8794c9,0x4289c6]
    for(const s of sides){
      const x=s*13.75
      box(x,6.5,0,17.75,13,20.4,wall)
      for(let j=0;j<5;j++) box(x,.27+j*.52,0,18.45-.17*j,.52,22-j*.3,j===2?shade:wall)
      for(const d of sides) {
        box(x,7.25,d*10.21,14.78,8.87,.38,shade)
        for (let k=0;k<5;k++) {
          const xp=x+k*3.4-6.8
          box(xp,6.93,d*10.6,1.43,8.91,1.12,0xe1c391,1.1,1.2)
          box(xp,10.45,d*10.7,1.28,.48,1.43,cream)
          box(xp,11.42,d*10.7,1.35,.9,1.43,wall,2.64,1.57)
          box(xp,3.24,d*10.62,1.77,1.22,1.45,wall,1.49,1.4)
        }
      }
      for(let k=-2;k<=2;k++){
        box(s*22.15,6.5,k*4,.71,10.16,1.2,0xe1c391)
        box(s*22.18,11.04,k*4,1.02,1.38,2.1,wall)
      }
      box(x,12.33,0,18.94,1.39,22.35,wall)
      for(let j=0;j<4;j++)box(x-j*.36*s,10.04+j*.68,0,17.8+j*.7,.68,19.3,wall)
    }
    box(0,13.02,0,45.57,1.29,21.6,shade)
    box(0,13.83,0,46,.62,22.5,cream)
    box(0,14.5,0,45,.79,22.3,teal)
    const towerHeight=53, n=13, level=towerHeight/n
    for(let i=0;i<n;i++) {
      const y=14.92+level*i,w=42-i*1.9,d=19-i*.974
      box(0,y+level*.44,0,w,level*.92,d,0x586481,w-.82,d-.45)
      box(0,y+.14,0,w+.18,.32,d+.29,gold)
      box(0,y+level-.72,0,w+.67,.77,d+.83,teal,w+1.57,d+1.58)
      box(0,y+level-.34,0,w+1.71,.34,d+1.81,i%2===0?0xc65338:0xcd6958)
      box(0,y+level-.05,0,w+1.05,.25,d+1.14,ice)
      for(const s of sides){
        // The central shrine window is carried through each level.
        const z=s*d*.5
        box(0,y+1.59,z,3.25,2.78,.72,0x183e50,2.51,.74)
        for(const sign of sides) box(sign*1.64,y+1.65,z,.51,2.89,1,cream)
        box(0,y+3.04,z,4,.61,1.24,gold)
        box(0,y+3.79,z+s*.46,4.44,1.31,1.48,0xd6483b,1.18,.82)
        ball(0,y+3.83,z+s*1.15,.58,cream,6)
        for(const sign of sides) {
          const count=Math.max(3,Math.round((w*.5-1.5)/2.37)),spacing=(w*.5-1.5)/count
          for(let j=0;j<count;j++){
            const x=(1.91+j*spacing)*sign,col=paint[(j*5+i*3)%7],b=j===count-1
            box(x,y+1.74,z,.78,2.9,.84,j%2?0xf6df98:ice)
            const xs=x+sign*.86
            // Small painted relief figures create silhouettes at the corners.
            box(xs,y+.96,z+.22*s,1.36,1.4,.97,col,.68,.74)
            box(xs,y+1.8,z+.23*s,.77,.73,.96,paint[(i+j)%7],1.12,.76)
            ball(xs,y+2.47,z+.41*s,.45,0xf4b06f,5)
            cyl(xs,y+2.96,z+.4*s,.43,.6,gold,.14,5)
            if(b||j%3===1){
              box(xs,y+3.69,z+.47*s,2.18,.48,1.67,gold)
              box(xs,y+4.36,z+.47*s,2.11,.94,1.59,paint[(i+j*2+1)%7],.74,.92)
              cyl(xs,y+5.02,z+.47*s,.28,.64,cream,.04,5)
            }
          }
        }
        for(let j=0,jc=Math.ceil(d/2.38);j<jc;j++) {
          const xo=s*(w*.5-.08),zt=-d*.5+(j+.5)*d/jc
          box(xo,y+1.61,zt,.77,3.04,1.28,paint[(j+i)%7])
          box(xo,y+2.69,zt,1.16,.69,1.51,gold)
          box(xo,y+.61,zt,1.06,.76,1.65,ice)
        }
      }
    }
    // The long, slightly barrel-shaped ridge carries individual brass finials.
    box(0,68.39,0,18.6,1.36,8.85,teal)
    box(0,69.1,0,18.93,.36,9.07,gold)
    tube([-9.7,68.41,0],[9.7,68.41,0],3.12,0xb44e3b,14)
    for(let i=0;i<13;i++) {
      const x=-9+i*1.5
      cyl(x,71.69,0,.45,.48,cream,.27,7)
      ball(x,72.09,0,.4,gold)
      cyl(x,72.62,0,.25,.82,gold,.04,7)
    }
  }
  function pavilion(x,y,z,scale=1,roof=0xd48642) {
    const b=(a,h,c,w,t,d,color,wt=w,dt=d)=>box(x+a*scale,y+h*scale,z+c*scale,w*scale,t*scale,d*scale,color,wt*scale,dt*scale)
    b(0,.34,0,14,.7,14,stone)
    b(0,.98,0,13,.58,13,0xdeba8f)
    b(0,1.31,0,12,.25,12,cream)
    for(const a of [-5,-1.7,1.7,5])for(const c of [-5,-1.7,1.7,5]){
      if(Math.abs(a)!==5 && Math.abs(c)!==5) continue
      b(a,3.48,c,.83,4.1,.83,white,.69,.69)
      b(a,1.93,c,1.08,1,1.08,stone,.93,.93)
      b(a,5.12,c,.84,.73,.84,0xe6b373,1.35,1.35)
    }
    b(0,5.76,0,11.85,.53,11.85,red)
    b(0,6.2,0,12.62,.41,12.62,cream)
    b(0,7.51,0,13,2.26,13,roof,7.9,7.9)
    b(0,8.85,0,8.32,.5,8.32,gold)
    b(0,9.71,0,7.73,1.21,7.73,white)
    b(0,10.58,0,8.52,.54,8.52,roof)
    b(0,11.74,0,8.21,1.87,8.21,roof,2.64,2.64)
    cyl(x,y+13.1*scale,z,.54*scale,1.36*scale,gold,.14*scale,8)
  }
  function rockfort(){
    // Continuous rings form the hill. Individual jointed granite boulders break
    // up the profile, including its separate western knoll.
    const ochres=[0xbb8054,0xc79160,0xd29e6b,0xaf7751,0xdfad78]
    let seed=441
    const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    const bluff=(x,y,z,w,h,d,n=16,lean=0,side=0)=>{
      const noise=Array.from({length:n},()=>.92+rand()*.15),phase=rand()*TAU
      let lo
      for(const [v,r] of [[0,1],[.26,.965],[.61,.83],[.83,.68],[.96,.46],[1,.26]]){
        const hi=rim(x+lean*v**2,y+h*v,z+side*v*v,1,n,1,phase)
        hi.forEach((p,i)=>{
          const jitter=noise[i]*(.98+rand()*.04)
          p[0]=x+lean*v*v+(p[0]-x-lean*v*v)*w*r*jitter
          p[2]=z+side*v*v+(p[2]-z-side*v*v)*d*r*jitter
          p[1]+=v<1?(rand()-.5)*h*.048:0
        })
        if(lo) zip(lo,hi,()=>ochres[Math.max(0,Math.min(4,Math.round((rand()-.5)*2+v*2+1)))])
        lo=hi
      }
      disk(lo,[x+lean,y+h,z+side],0xd9a879)
    }
    bluff(-4,-4,-2,89,51,76,25,-9,-11)
    bluff(-36,-3,-20,55,59,48,19,-8,9)
    bluff(19,8,-13,58,65,51,19,-19,13)
    for(let i=0;i<17;i++){
      const a=i*TAU/17
      if(cos(a)>.62 || (sin(a)>.85&&cos(a)>.4))continue
      const r=rand()*8+11
      bluff(sin(a)*64,-2,cos(a)*58,r*1.31,rand()*29+17,r,10,-10*sin(a),-7*cos(a))
    }
    bluff(43,-1,22,34,56,34,13,-15,-16)
    bluff(-12,8,-6,41,58,35,17,8,4)
    bluff(-30,2,35,40,39,29,13,-10,-9)
    // Smaller hard-edged ledges and shaded clefts along the path.
    for(const [x,y,z,w,h,d,shift] of [
      [-50,-1,49,14,18,14,5],[-37,-2,55,10,19,11,2],
      [-26,-3,57,14,24,9,-4],[-17,-2,54,13,28,13,3],
      [9,-1,53,17,32,14,1],[25,-1,41,15,34,12,5],
      [38,6,28,11,43,12,-2],[26,19,27,13,37,14,-1],
      [18,27,26,11,32,12,-3],[-8,36,20,15,26,11,6],
      [-29,18,27,11,35,13,5],[-45,7,29,15,29,12,4],
      [-52,3,2,20,35,21,5],[47,1,-14,16,43,14,-4]
    ])bluff(x,y,z,w,h,d,10,shift,-2)
    // Patches of hardy shrubs follow the toe of the outcrop.
    const greens=[0x607935,0x7e863c,0x496438,0x88a249]
    const scrub=(x,y,z,w)=>{
      for(let j=0;j<5;j++){
        const a=rand()*TAU,r=rand()*w
        ball(x+sin(a)*r,y+rand()*w*.39,z+cos(a)*r,.33*w+rand()*w*.42,greens[j%4],5)
      }
    }
    for(let j=0;j<45;j++){
      const a=j*TAU/45
      if (a>5.25&&a<5.82)continue
      scrub(88*sin(a),.9,73*cos(a),2.9+2.17*rand())
    }
    for(const p of [[-48,34,28,3.4],[-36,51,-6,3],[40,46,14,2.7],[32,44,30,3],
        [36,34,41,2.49],[-68,18,33,3],[-5,55,26,2.5],[47,26,-16,3]])scrub(...p)
    // Summit shrines. Tiered cornices, red and white enclosure, cupola.
    const stripes=(x,y,z,w,h,d,n)=>{
      box(x,y+h*.5,z,w,h,d,white)
      for(const s of sides){
        for(let i=0;i<n;i++)box(x+(i+.5-n*.5)*w/n,y+h*.5,z+s*d*.5,w/n*.48,h,.18,red)
        const m=Math.round(d/w*n)
        for(let i=0;i<m;i++)box(x+s*w*.5,y+h*.5,z+(i+.5-m*.5)*d/m,.18,h,d/m*.48,red)
      }
    }
    box(0,72,0,26,3.1,17,0xb88b62)
    stripes(0,73,0,25,3.9,16,10)
    box(0,77.1,0,25.8,.62,16.6,cream)
    box(-2,78,0,10,3,10,white)
    box(-2,79.75,0,10.6,.61,10.6,red)
    box(-2,80.38,0,10.1,.75,10.1,cream)
    cyl(-2,81.33,0,4.15,1.25,0xd6b472,3.54,12)
    cyl(-2,82.72,0,4.14,1.57,white,3.45,12)
    cyl(-2,84.1,0,3.45,1.21,plaster,.86,12)
    cyl(-2,85.04,0,.71,.72,gold,.44,8)
    ball(-2,85.67,0,.53,gold)
    box(6,74.8,8.17,2.7,3.82,.27,iron)
    // Middle temple and pillared hall set into the southern cliff.
    box(-6,17,49,58,33,25,0xb28a65)
    box(-6,33.68,49,59,1.16,26,stone)
    stripes(-6,34,49,56,4,23,21)
    box(-6,37.93,49,57,1.53,24,cream)
    box(-6,41.04,53,49,5.3,10,0x754937)
    for(let j=0;j<16;j++){
      const x=-30+j*3.2
      box(x,41.35,59.74,.99,5.44,1.05,plaster)
      box(x,43.4,59.74,1.06,1.24,1.12,cream,2.12,1.94)
    }
    box(-6,44.26,51,54,1.26,21,plaster)
    box(-6,45.34,51,55,1.12,22,0xb75a34,48,14)
    pavilion(-16,44.8,51,.94,0xc35833)
    pavilion(8,44.8,51,.74)
    // Stone flights and alternating vermilion parapets trace a visible ascent.
    function flight(a,b,count,w){
      const [x0,y0,z0]=a,dx=b[0]-x0,dz=b[2]-z0,dy=b[1]-y0
      for(let j=0;j<count;j++){
        const f=j/count,x=x0+dx*f,z=z0+dz*f,y=y0+dy*f
        const h=Math.min(y+1,12)
        box(x,y-h/2+.07,z,Math.abs(dx)/count+w,h,Math.abs(dz)/count+w,0xbf9869)
        box(x,y-.34,z,Math.abs(dx)/count+w+.11,.81,Math.abs(dz)/count+w+.11,plaster)
        const front=Math.abs(dx)>Math.abs(dz)
        box(x+(front?0:w*.5),y+.57,z+(front?w*.5:0),front?Math.abs(dx)/count+.31:.5,1.4,front?.48:Math.abs(dz)/count+.3,j%4<2?white:red)
        if(j%4===1 && y>6){
          const px=x+(front?0:w*.5),pz=z+(front?w*.5:0)
          box(px,y-5.37,pz,.61,9.31,.61,0xb3865e)
          box(px,y-1.91,pz,.71,1.6,.71,0xd6b488,1.4,1.4)
        }
      }
    }
    flight([-60,1,64],[-33,17,64],28,4)
    flight([-33,17,64],[0,33.9,64],31,4)
    flight([0,33.9,64],[22,38.71,60],17,4)
    flight([22,38.71,60],[36,49,38],28,4)
    flight([36,49,38],[8,63.4,33],28,4)
    flight([8,63.4,33],[-15,69.9,25],23,4)
    flight([-15,69.9,25],[6,73.41,10],22,4)
    for(let j=0;j<15;j++){
      const x=rand()*60-40,z=rand()*9+65
      const h=7+rand()*6
      bluff(x,-2,z,4+rand()*6,h,7,8)
      if(j%3===0)scrub(x,h-1.8,z,2.18)
    }
    for(let j=0;j<9;j++){
      const x=-22+j*4.75
      box(x,25.1,61.51,3.94,15.4,.95,0x946749)
      box(x+1.91,24.84,62.03,.7,15.6,.95,0xe3b686)
      box(x+1.91,32.51,62.03,1.32,1.43,1.24,cream)
    }
    pavilion(-57,.01,63,.79,0xb75b33)
  }
  function church(){
    const ivory=0xffefd0,butter=0xe4c17f,ochre=0xcd9b64,lozenge=0x2e5362
    // Lancets with leaded mullions and pale stone tracery.
    function arch(x,y,z,w,h,axis='z',dark=lozenge){
      const side=axis==='x',s=side?Math.sign(x):1
      const layer=(width,height,depth,col)=>{
        const base=height-width*.77
        if(!side){
          box(x,y+base*.5,z+depth,width,base,.31,col)
          box(x,y+base+width*.385,z+depth,width,width*.77,.31,col,.02,.31)
        }else{
          box(x+depth*s,y+base*.5,z,.31,base,width,col)
          box(x+depth*s,y+base+width*.385,z,.31,width*.77,width,col,.31,.02)
        }
      }
      layer(w,h,0,white)
      layer(w*.72,h-w*.25,.12,dark)
      if(side)box(x+.31*s,y+h*.38,z,.13,h*.76,.12,ivory)
      else box(x,y+h*.38,z+.31,.12,h*.76,.13,ivory)
    }
    function pinnacle(x,y,z,r,h){
      box(x,y+.06*h,z,r*1.37,.12*h,r*1.37,white)
      box(x,y+.2*h,z,r*1.02,.19*h,r*1.02,butter)
      box(x,y+.31*h,z,r*1.27,.06*h,r*1.27,white)
      cyl(x,y+h*.65,z,r*.78,h*.64,ivory,.04,6)
      ball(x,y+h,z,r*.14,gold,6)
    }
    // Nave, saddle roof and outward buttresses.
    box(0,6.2,-2,24,12.4,49,butter)
    box(0,11,-2,15,13,49,ivory)
    box(0,17.87,-2,15.8,.72,51,white)
    box(0,20.22,-2,16.1,4.19,51,0xb65b38,.1,51)
    for(const s of sides){
      box(9.74*s,13.25,-2,5.44,2.4,49,0xac5636,.27,49)
      box(9.74*s,12,-2,5.72,.7,50,white)
      for(let i=0;i<8;i++){
        const z=-26.21+i*6.71
        box(12.6*s,6,z,1.9,12,1.35,ivory,1.28,1.14)
        box(12.6*s,1,z,2.11,2.08,1.76,stone)
        box(12.6*s,10.08,z,1.56,.45,1.56,white)
        pinnacle(12.56*s,12,z,1.12,4.28)
        if(i===7)continue
        arch(s*12,2.43,z+3.3,3.25,8.68,'x')
        arch(s*7.5,14.1,z+3.3,1.86,3.21,'x')
      }
    }
    // Broad gabled front and the stepped, octagonal bell spire.
    box(0,8.21,22,26,16.42,4,ivory)
    box(0,20.31,22,26,7.86,4,ivory,7,4)
    for(const s of sides) {
      arch(s*8.47,.07,24.06,4.22,8.34,'z',0x824937)
      arch(s*8.47,9.3,24.06,3.6,6.31)
      box(s*8.53,8.76,24.07,7.62,.48,.68,butter)
      box(s*12.56,8.34,23,2.25,16.68,4.8,butter)
      pinnacle(s*12.56,16.55,23,1.92,9.7)
      pinnacle(s*8.6,19.68,23,1.16,6.9)
      for (let j=0;j<2;j++){
        const x=s*(6.12+j*4.73)
        box(x,8.24,24.45,.86,16.48,.83,white)
        pinnacle(x,16.4,24.45,.76,4.57)
      }
      tube([12.84*s,16.5,24.31],[4.58*s,23.73,24.31],.41,white,4)
    }
    box(0,12.27,23,10.11,24.54,9.41,butter)
    arch(0,.18,27.78,6.37,10.58,'z',0x73432c)
    tube([0,14.16,27.66],[0,14.16,28.23],2.89,white,16)
    tube([0,14.16,28.21],[0,14.16,28.38],2.35,lozenge,16)
    for(let k=0;k<12;k++) tube([0,14.16,28.4],[2.36*sin(k*PI/6),14.16+2.36*cos(k*PI/6),28.4],.102,cream,4)
    tube([0,14.16,28.37],[0,14.16,28.49],.52,gold,10)
    for(const s of sides){
      arch(s*1.75,17.93,27.71,2.91,5.78)
      for(const d of sides)box(4.7*s,12,23+d*4.27,1.13,24,1.51,white)
    }
    for(const [y,w] of [[10.81,10.76],[17.36,10.79],[24.35,11.66],[25.21,10.8],[35.18,9.9],[36.14,9.71]]){
      box(0,y,23,w,.57,w,white)
    }
    box(0,30.12,23,8.85,10.61,8.85,butter)
    for(const s of sides){
      for(const d of sides){
        box(s*4.09,30.17,23+d*4.09,1.43,10.29,1.43,white)
        pinnacle(s*4.13,36.09,23+d*4.13,1.52,9.57)
        arch(s*4.46,26.17,23+d*1.47,2.85,8.25,'x')
      }
      arch(s*1.52,26.17,27.41,2.85,8.25)
      pinnacle(s*5.18,24.21,27.34,1.41,9.8)
    }
    cyl(0,37.53,23,4.36,3.31,ivory,4.13,8)
    cyl(0,48.74,23,4.56,19.39,butter,.23,8)
    for(let k=0;k<8;k++) {
      const x=sin(k*PI/4),z=cos(k*PI/4)
      tube([4.56*x,39,23+4.56*z],[.19*x,58.42,23+.19*z],.24,white,5,.1)
    }
    ball(0,58.42,23,.61,gold)
    box(0,60.53,23,.37,4.37,.37,iron)
    box(0,61.05,23,2.69,.37,.37,iron)
  }

  const create={hillbrow,ponte,mandela,ellis,gopuram,rockfort,church,tank:()=>pavilion(0,0,0)}
  if (!Object.hasOwn(create,name)) return group
  create[name]()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(triangles)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  const model = new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}))
  model.name=name
  model.castShadow=model.receiveShadow=true
  group.add(model)
  built.set(name,group)
  return group.clone()
}
