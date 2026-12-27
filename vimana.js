import * as THREE from './three.js'

// Gilded hamsa vahana. The standing plane is the top of the inlaid rug.
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const c=Math.cos, s=Math.sin, tau=Math.PI*2
const gold=0xf1ae3d, amber=0xcd741b, gilt=0xffd476, glint=0xffebac,
      shade=0x954315, copper=0xc96827, red=0xab1934, silk=0xd62e3a,
      jade=0x008f80,sea=0x52e5bc, eye=0x231421
const signs=[-1,1]
const lacquer=new THREE.MeshPhongMaterial({vertexColors:true,shininess:40,specular:0xc99952,
  emissive:0x130702,side:THREE.DoubleSide})
const swatches=new Map()
const color=hex=>{
  if (!swatches.has(hex)) swatches.set(hex,new THREE.Color(hex).toArray())
  return swatches.get(hex)
}
function sculpt(draw) {
  const pos=[],idx=[],col=[]
  function put(v,hex) {
    col.push(...color(hex))
    pos.push(v.x,v.y,v.z)
    return pos.length/3-1
  }
  function join(a,b,wrap=true){
    for(let i=0;i<a.length-(wrap?0:1);i++){
      const j=(i+1)%a.length
      idx.push(a[i],a[j],b[i],a[j],b[j],b[i])
    }
  }
  function run(height,width,point,wrap=true){
    let prev
    for(let j=0;j<=height;j++){
      const row=Array.from({length:width},(_,i)=>point(j/height,i/(wrap?width:width-1),i,j))
      if(prev)join(prev,row,wrap)
      prev=row
    }
  }
  function ellipsoid(center,r,paint,n=10,m=6,rot=0) {
    run(m,n,(v,u)=>{
      const a=u*tau,b=(v-.5)*Math.PI,x=s(a)*c(b)*r.x,y=s(b)*r.y,z=c(a)*c(b)*r.z
      return put(V(center.x+x,center.y+y*c(rot)-z*s(rot),center.z+z*c(rot)+y*s(rot)),paint)
    })
  }
  function pipe(path,radius,paint,segments=7,steps=path.length-1) {
    const curve=new THREE.CatmullRomCurve3(path)
    let normal=V(1,0,0),tangent,at,binormal
    run(steps,segments,(v,u,i)=>{
      if(!i){
        at=curve.getPoint(v)
        tangent=curve.getTangent(v)
        if(Math.abs(normal.dot(tangent))>.995)normal=V(0,0,1)
        normal.addScaledVector(tangent,-normal.dot(tangent)).normalize()
        binormal=tangent.clone().cross(normal)
      }
      const r=typeof radius==='function'?radius(v):radius
      const value=typeof paint==='function'?paint(v,u):paint
      return put(at.clone().addScaledVector(normal,r*c(u*tau)).addScaledVector(binormal,r*s(u*tau)),value)
    })
  }
  function ring(y,xr,zr,r,paint,cz=.1,n=48){
    const p=Array.from({length:n+1},(_,i)=>V(xr*s(i*tau/n),y,cz+zr*c(i*tau/n)))
    pipe(p,r,paint,6)
  }
  function bead(p,r,col,n=7) {ellipsoid(p,V(r,r,r),col,n,4)}
  function feather(a,b,mid,w,dir,bend,palette,details=true){
    // A pressed leaf with a raised keel, chased ribs and a bright tapered edge.
    const axis=b.clone().sub(a).normalize()
    const lateral=dir.clone().addScaledVector(axis,-axis.dot(dir)).normalize()
    const normal=lateral.clone().cross(axis).normalize()
    const along=t=>a.clone().multiplyScalar((1-t)**2).addScaledVector(mid,2*t*(1-t)).addScaledVector(b,t*t)
    const width=t=>w*(.015+.985*Math.pow(Math.max(0,s(Math.PI*t)),.66))*(1.13-.26*t)
    const pt=(t,u,h=0)=>along(t).addScaledVector(lateral,width(t)*u).addScaledVector(normal,
      width(t)*(bend*(1-Math.abs(u))+.075*u*u)+h)
    const bands=[-1,-.86,-.65,-.095,0,.095,.65,.86,1]
    run(10,9,(t,u,i)=>put(pt(t,bands[i]),palette[i]),false)
    if(!details)return
    for(const d of signs){
      for(let j=0;j<5;j++){
        const t=.20+j*.123
        const coords=[pt(t,.04*d,.003),pt(t+.043,.48*d,.003),pt(t+.119,.935*d,.003)]
        pipe(coords,.0078,j%2?gilt:gold,4)
      }
    }
  }
  draw({put,run,pipe,ellipsoid,ring,bead,feather})
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const mesh=new THREE.Mesh(geo,lacquer)
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}

const featherGold=[shade,gilt,gold,copper,glint,gold,gilt,gold,amber]
const featherLight=[copper,glint,gilt,gold,glint,gilt,glint,gold,shade]
const featherWarm=[shade,gold,amber,shade,gilt,amber,gold,amber,copper]
function carriage({put,run,pipe,ellipsoid,ring,bead,feather}){
  // Curved hull, repoussé petal work and rounded edge mouldings.
  const profile=[
    [-1.04,.04,.09,shade],[-1,.38,.67,amber],[-.92,.63,1.19,gold],[-.77,.91,1.63,gilt],
    [-.53,1.12,1.92,amber],[-.31,1.21,2.06,gold],[-.16,1.23,2.07,gilt],[-.078,1.20,2.02,copper],
    [-.033,1.14,1.95,gilt],[-.026,1.02,1.79,amber],[-.025,.99,1.76,gold],[-.019,.975,1.74,red],
    [-.015,.89,1.60,silk],[-.012,.87,1.57,gilt],[-.01,.83,1.52,red],[0,.001,.001,0x7f142a]]
  run(profile.length-1,64,(v,u,i,j)=>{
    const [y,x,z,p]=profile[j]
    return put(V(x*s(tau*u),y,.1+z*c(tau*u)),p)
  })
  for(const [y,x,z,r,p] of [[-.88,.74,1.37,.041,gilt],[-.36,1.21,2.045,.05,amber],
        [-.315,1.215,2.066,.037,gilt],[-.102,1.221,2.064,.061,gold],[-.036,1.208,2.03,.028,glint]]){
    ring(y,x,z,r,p)
  }
  for(let j=0;j<42;j++){
    const a=j*tau/42
    bead(V(1.237*s(a),-.206,.1+2.089*c(a)),.057,j%3?gilt:jade)
    if(j%2)continue
    const xyz=(x,y,z)=>V(x*s(a),y,.1+z*c(a))
    feather(xyz(.62,-.93,1.18),xyz(1.234,-.34,2.09),xyz(1.21,-.65,2.04),.163,
      V(c(a),0,-s(a)),.49,featherGold,false)
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12
    feather(V(0,-.002,.08),V(.71*s(a),-.006,.08+1.39*c(a)),V(.34*s(a),-.003,.08+.61*c(a)),.083,
        V(-c(a),0,s(a)),.035,[silk,silk,red,silk,copper,red,silk,silk,silk],false)
  }
  // Rear feather fan is deliberately low so the centre of the deck stays open.
  for(let j=-5;j<=5;j++){
    const i=Math.abs(j)/5
    feather(V(j*.112,-.47,.73),V(j*.304,.014+.08*i,2.94-.73*i*i),
      V(j*.23,-.37,2.04),.244,V(-1,0,0),.39,j%2?featherLight:featherGold)
  }
  for(const sign of signs){
    const rail=t=>V(sign*1.155*s(t),.31+.11*c(2*t),.1+1.931*c(t))
    const curve=Array.from({length:30},(_,i)=>rail(.66+i/29*2.115))
    pipe(curve,.056,gilt,8)
    pipe(curve.map(p=>p.clone().add(V(0,-.081,0))),.031,copper,6)
    for(let j=0;j<9;j++){
      const a=.66+2.115*j/8,p=rail(a)
      const q=V(p.x,-.01,p.z)
      pipe([q,p],v=>.037+.034*(.5+.5*c(v*4*Math.PI)),gold,7,10)
      if(j%4===0){
        bead(p,.108,amber)
        ellipsoid(p.clone().add(V(0,.099,0)),V(.085,.136,.085),jade)
        bead(p.clone().add(V(0,.229,0)),.042,glint)
      }
    }
    // Curled gold scrolls and red silk padding.
    ellipsoid(V(sign*.713,.051,.99),V(.184,.148,.507),red,14,8)
    const scroll=[]
    for(let i=0;i<=32;i++){
      const t=i/32,a=t*8.14,r=.46*(1-t*.87)
      scroll.push(V(sign*.915,.44+r*s(a-1.1),1.07-r*c(a-1.1)))
    }
    pipe(scroll,t=>.077-.043*t,gilt,7)
    bead(scroll[32],.066,red)
  }

  // Tapered S-shaped neck, beak and crest point towards local negative Z.
  const neck=[V(0,-.535,-1.15),V(0,-.4,-1.87),V(0,-.05,-2.235),V(0,.367,-2.28),
    V(0,.99,-2.032),V(0,1.32,-2.12),V(0,1.5,-2.4),V(0,1.41,-2.73)]
  const radii=[.46,.394,.264,.161,.143,.163,.205,.13]
  const rad=t=>{
    const i=Math.min(6,Math.floor(t*7)),f=t*7-i
    return radii[i]*(1-f)+radii[i+1]*f
  }
  pipe(neck,rad,(t,u)=>u<.1||u>.9?gilt:(t<.3?gold:0xffc458),22,63)
  const neckLine=new THREE.CatmullRomCurve3(neck)
  for(let j=0;j<7;j++){
    const t=.252+.021*j,p=neckLine.getPoint(t),tangent=neckLine.getTangent(t)
    const r=rad(t)+.015
    const loop=Array.from({length:25},(_,k)=>p.clone().addScaledVector(V(1,0,0),r*c(tau*k/24)).addScaledVector(tangent.clone().cross(V(1,0,0)),r*s(tau*k/24)))
    pipe(loop,j===3?.033:.019,j%2?(j===3?jade:red):gilt,6)
  }
  for(const d of signs){
    const points=[]
    for(let i=0;i<26;i++){
      const t=.35+i*.021
      points.push(neckLine.getPoint(t).add(V(d*rad(t),0,0)))
    }
    pipe(points,.014,glint,4)
  }
  ellipsoid(V(0,1.47,-2.548),V(.229,.226,.365),gold,20,12,-.14)
  pipe([V(0,1.474,-2.723),V(0,1.426,-2.937),V(0,1.297,-3.23),V(0,1.124,-3.477)],
      t=>.152*(1-t)+.008,(t,u)=>t<.17?amber:(u>.46&&u<.56?shade:0xe0792a),12,14)
  for(const d of signs){
    const orb=V(d*.198,1.524,-2.685)
    ellipsoid(orb,V(.043,.084,.107),amber,11)
    ellipsoid(orb.clone().add(V(d*.016,.007,0)),V(.043,.058,.076),eye)
    bead(orb.clone().add(V(d*.05,.022,-.018)),.017,0xffffeb)
    pipe([V(d*.014,1.46,-2.91),V(d*.079,1.31,-3.197),V(d*.024,1.162,-3.44)],.012,shade,5)
    for(let j=d<0?1:0;j<3;j++){
      const x=d*.073*j
      feather(V(x*.42,1.622,-2.56),V(x*1.36,1.978-.083*j,-2.003-.087*j),
        V(x,1.91-j*.082,-2.38),.075,V(-1,0,0),.48,featherLight,false)
    }
  }
  ring(1.642,.168,.213,.036,amber,-2.487,24)
  ring(1.68,.139,.178,.024,glint,-2.487,24)
  ellipsoid(V(0,1.697,-2.69),V(.061,.094,.061),jade)
}
function pinion({pipe,ellipsoid,bead,feather}){
  // Build in coordinates about the wing hinge, then mirror to create its pair.
  const at=(x,y,z)=>V(x-.91,y+.16,z-.28)
  function vane(a,b,m,w,palette,detail=true){
    const d=b.clone().sub(a)
    feather(a,b,m,w,V(d.y,-d.x,.04),.51,palette,detail)
  }
  // Primary pinions rise outwards and curl back inwards at the top.
  for(let j=0;j<12;j++){
    const t=j/11
    const a=at(.91+.11*t,-.23+.25*s(t*Math.PI),-.71+t*2.02)
    const b=at(1.84+1.32*s(t*2.19),2.92-2.42*t**1.47,.85+2.08*s(t*1.62))
    const m=at(2.06+.53*t,.21+1.25*(1-t),.87+1.29*t)
    vane(a,b,m,.223-.024*t,j%2?featherGold:featherLight)
  }
  // Two offset, shorter rows give the wing a scalloped gilded lower edge.
  for(let j=0;j<10;j++){
    const t=j/9
    vane(at(.96,-.164,-.59+1.78*t),at(1.58+1.217*s(t*2.08),1.99-1.77*t**1.48,.89+1.93*s(t*1.61)),
      at(1.66+.4*t,.58-.47*t,1.02+1.13*t),.199,j%2?featherWarm:featherGold)
  }
  for(let j=0;j<8;j++){
    const t=j/7
    vane(at(.93,-.265,-.3+1.97*t),at(1.36+1.09*s(t*2.29),1.31-1.29*t**1.47,1.06+1.55*s(t*1.64)),
      at(1.37+.21*t,.21-.27*t,.98+1.14*t),.189,j%2?featherGold:featherLight,false)
  }
  // Leading edge feathers and banded shoulder.
  for(let i=0;i<6;i++){
    const t=i/5
    vane(at(.93,-.39,-1.13+.31*t),at(1.35+.63*t,.47+1.47*t,-.96+1.13*t),
      at(1.41+.13*t,.17+.17*t,-1.03+.7*t),.19,i%2?featherGold:featherLight,false)
  }
  const border=[at(1.02,-.37,-1.32),at(1.34,.04,-.69),at(1.5,.16,.21),at(1.47,.112,1.12),at(1.25,-.16,1.93)]
  pipe(border,.121,amber,8,32)
  pipe(border.map(v=>v.clone().add(V(.065,.06,0))),.058,gilt,7,32)
  for(let k=0;k<13;k++){
    const p=new THREE.CatmullRomCurve3(border).getPoint(k/12)
    bead(p.add(V(.123,.065,0)),.069,k%3?gold:jade)
  }
  // Each wing carries a set ruby on its rear-facing shoulder.
  const p=at(1.56,.163,2.046)
  ellipsoid(p,V(.244,.267,.115),amber,12)
  ellipsoid(p.clone().add(V(0,.014,.035)),V(.214,.233,.119),gilt,12)
  ellipsoid(p.clone().add(V(0,.016,.075)),V(.158,.182,.128),red,9)
  bead(p.clone().add(V(-.055,.089,.17)),.032,0xffad77)
  for(let i=0;i<14;i++)bead(p.clone().add(V(.221*c(i*tau/14),.238*s(i*tau/14),.065)),.035,i%2?glint:gold)
}

let hull,wing
export function vimana() {
  if(!hull) {hull=sculpt(carriage);wing=sculpt(pinion)}
  const root=new THREE.Group()
  root.name='Pushpaka Vimana'
  root.add(hull.clone())
  const wings=signs.map(d=>{
    const mesh=wing.clone()
    mesh.position.set(d*.91,-.16,.28)
    mesh.scale.x=d
    root.add(mesh)
    return mesh
  })
  // The wings flex at their shoulders. The king stays planted on the deck.
  function animate(t,speed=0){
    const roll=.045*s(t*2.26)+.023*s(t*3.91)+speed*(.067*s(t*4.52)-.059)
    for(const w of wings){
      w.rotation.z=w.scale.x*roll
      w.rotation.x=.026*c(t*2.26)+speed*.045
    }
  }
  return {root,animate}
}
