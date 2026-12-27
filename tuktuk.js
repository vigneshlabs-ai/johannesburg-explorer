import * as THREE from './three.js';

export function jetAuto(india=true){
  const root=new THREE.Group(), cab=new THREE.Group();
  root.add(cab);
  const {PI,sin,cos}=Math, V=(...a)=>new THREE.Vector3(...a), up=V(0,1,0);
  const coral=0xfa3934, red=0xb42024, chrome=0xdae8f1, steel=0x7089a2, navy=0x172340,
    ink=0x111726, leather=0x8e221f, gold=0xffbc41, ivory=0xffedc0, cyan=0x45fcff,pink=0xff5ba8;
  const color=new THREE.Color();
  let pos=[],cols=[],ix=[];
  function vertex(x,y,z,c){
    color.setHex(c);pos.push(x,y,z);cols.push(color.r,color.g,color.b);
  }
  function add(g,c){
    const b=pos.length/3,p=g.attributes.position;
    for(let i=0;i<p.count;i++)vertex(p.getX(i),p.getY(i),p.getZ(i),c);
    for(const n of g.index.array)ix.push(b+n);
    g.dispose();
  }
  function finish(mat){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    g.setIndex(ix); g.computeVertexNormals();
    const o=new THREE.Mesh(g,mat);
    o.castShadow=mat.isMeshPhongMaterial;cab.add(o); pos=[];cols=[];ix=[];
  }
  const box=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(new THREE.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),c);
  const ell=(c,x,y,z,w,h,d)=>add(new THREE.SphereGeometry(1,w>.3?18:10,w>.3?12:6).scale(w,h,d).translate(x,y,z),c);
  const ring=(c,x,y,z,r,w,rx=0)=>add(new THREE.TorusGeometry(r,w,6,22).rotateX(rx).translate(x,y,z),c);
  function pipe(c,a,b,r,r2=r,n=10){
    const start=V(...a),end=V(...b),d=end.clone().sub(start),m=start.lerp(end,.5);
    add(new THREE.CylinderGeometry(r2,r,d.length(),n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize())).translate(m.x,m.y,m.z),c);
  }
  const roofY=x=>1.13-.258*x*x;
  const grid=(n,m,p,c)=>{
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const k=pos.length/3;vertex(...p(i/n,j/m),c);
      if(i&&j)ix.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k);
    }
  };
  // Chassis, coachwork, bumper and bonnet.
  box(ink,0,-.699,0,1.46,.19,2.58);
  box(coral,0,-.55,.021,1.56,.167,2.61);
  box(coral,0,-.254,1.042,1.57,.647,.65);
  box(ink,0,-.265,1.384,.936,.43,.042);
  for(let j=0;j<11;j++)box(steel,0,-.459+.038*j,1.409,.91,.013,.016);
  box(chrome,0,-.592,1.478,1.53,.061,.118);
  box(navy,0,-.606,1.526,1.16,.117,.064);
  box(gold,0,-.592,1.567,.452,.126,.021);
  for(let k=0;k<5;k++)box(ink,(k-2)*.063,-.591,1.58,.037,.008+(k%2)*.05,.01);
  ell(coral,0,-.246,-1.234,.716,.529,.487);
  ell(red,0,-.532,-1.185,.707,.19,.504);
  pipe(steel,[0,-.07,-1.58],[0,-.07,-1.742],.181,.15,20);
  ring(chrome,0,-.07,-1.751,.148,.019);
  box(chrome,0,-.564,-1.62,1.08,.052,.093);
  // Upholstery and driver.
  box(ink,0,-.174,.752,1.39,.256,.79);
  box(leather,0,.097,1.035,1.356,.472,.148,-.12);
  for(let i=-5;i<=5;i++){
    ell(coral,i*.117,.114,1.097,.077,.237,.048);
    ell(gold,i*.117,.112,1.146,.012,.012,.009);
  }
  box(red,0,-.011,.694,1.361,.128,.545);
  box(ink,0,-.164,-.369,.57,.146,.493);
  box(navy,0,-.341,-.368,.435,.276,.325);
  box(ink,0,-.081,-.154,.488,.327,.076,-.074);
  box(red,0,-.33,.752,1.365,.325,.601);
  ell(0x0bb4b3,0,.143,-.36,.254,.332,.174);
  ell(0x81442d,0,.547,-.386,.168,.205,.176);
  ell(ink,0,.628,-.36,.181,.151,.172);
  ell(gold,0,.685,-.392,.193,.105,.194);
  box(gold,0,.668,-.582,.288,.029,.179);
  pipe(chrome,[0,-.32,-1.126],[0,.1,-.923],.041);
  pipe(ink,[-.392,.1,-.91],[.392,.1,-.91],.029);
  box(chrome,0,.773,-1.069,1.316,.046,.056);
  for(const s of [-1,1]){
    pipe(navy,[s*.123,-.058,-.322],[s*.138,-.148,-.753],.092,.081);
    pipe(navy,[s*.138,-.146,-.748],[s*.149,-.402,-.771],.08,.056);
    ell(ink,s*.154,-.419,-.821,.079,.062,.121);
    pipe(0x0bb4b3,[s*.158,.335,-.374],[s*.301,.134,-.605],.088,.073);
    pipe(0x9c6048,[s*.301,.134,-.605],[s*.317,.123,-.915],.061,.046);
    ell(0x91533d,s*.313,.108,-.91,.067,.057,.068);
    ell(coral,s*.741,-.244,1.044,.139,.34,.356);
    box(chrome,s*.74,-.414,.007,.061,.078,2.554);
    box(chrome,s*.82,-.647,-.135,.164,.061,1.617);
    for(const z of [-1,1]){
      pipe(chrome,[s*.71,-.453,z*1.205],[s*.783,.995,z*1.175],.026);
      pipe(chrome,[s*.75,.404,z*1.186],[s*.782,.88,z*.768],.016);
    }
    pipe(chrome,[s*.64,.16,-1.251],[s*.979,.408,-1.219],.015);
    ell(ink,s*.98,.401,-1.225,.097,.129,.036);
    ell(chrome,s*.98,.401,-1.203,.08,.11,.027);
    for(const y of [-.121,-.364]){
      ring(chrome,s*.628,y,1.394,.11,.025);
      ell(ink,s*.628,y,1.384,.112,.112,.048);
    }
    // Machined jet housings and heat fins.
    const x=s*.404;
    pipe(steel,[x,-.793,.482],[x,-.793,1.581],.205,.193,24);
    for(let i=0;i<7;i++)ring(i===6?chrome:ink,x,-.793,1.186+.065*i,.196,.022);
    pipe(ink,[x,-.793,1.589],[x,-.793,1.651],.219,.194,24);
    ring(chrome,x,-.793,1.657,.181,.015);
    pipe(0x303b4d,[s*.51,-.599,.811],[s*.985,-.636,.963],.081);
  }
  // Hover wheels, rotated into horizontal thrust discs.
  const discs=[[-.991,.927],[.991,.927],[0,-1.255]];
  for(const [x,z] of discs) {
    ring(ink,x,-.675,z,.298,.103,PI/2);
    ring(steel,x,-.601,z,.238,.024,PI/2);
    pipe(navy,[x,-.72,z],[x,-.615,z],.258,.258,22);
    for(let k=0;k<6;k++)box(chrome,x,-.597,z,.45,.023,.03,0,PI*k/6);
    pipe(red,[x,-.714,z],[x,-.566,z],.086,.086,16);
  }
  // Bowed canopy, stitched ribs and scalloped gold hem.
  grid(28,8,(u,v)=>{const x=(u-.5)*1.848;return [x,roofY(x),-1.344+v*2.775]},navy);
  for(let j=0;j<=7;j++){
    const z=-1.344+j*.396;
    for(let k=0;k<20;k++){
      const x=-.92+k*.092;
      pipe(j===0||j===7?gold:0x304465,[x,roofY(x),z],[x+.092,roofY(x+.092),z],.012,.012,5);
      if(j===0||j===7)ell(k%2?0xe57e1b:gold,x+.046,roofY(x+.046)-.057,z,.055,.076,.023);
    }
  }
  for(const s of [-1,1]){
    box(gold,.669*s,roofY(.669)+.012,.046,.055,.018,2.779,0,0,-.325*s);
    box(chrome,.912*s,.909,.046,.053,.083,2.779);
    pipe(chrome,[s*.453,.658,1.353],[s*.453,1.046,1.353],.015);
  }
  box(ink,0,.818,1.356,1.13,.297,.083);
  box(gold,0,.818,1.402,1.107,.271,.025);
  finish(new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:44,specular:0x474747}));
  box(0x318aa9,0,.479,-1.203,1.317,.61,.018,.041);
  finish(new THREE.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.38,depthWrite:false}));
  // Self-lit trim and lamps.
  for(const [x,z] of discs){
    ring(cyan,x,-.582,z,.217,.029,PI/2);
    ring(cyan,x,-.6,z,.139,.028,PI/2);
  }
  for(const s of [-1,1]) {
    ell(0xff3834,s*.628,-.121,1.422,.091,.09,.039);
    ell(0xffb637,s*.628,-.364,1.422,.091,.09,.039);
    box(pink,.943*s,.917,.046,.028,.044,2.784);
    box(cyan,s*.847,-.622,-.118,.033,.023,1.572);
    ring(cyan,s*.404,-.793,1.665,.152,.025);
    ell(0xf5ffff,s*.404,-.793,1.668,.134,.134,.028);
    box(cyan,s*.396,-.611,1.561,.275,.026,.019);
    box(cyan,s*.534,.819,1.425,.017,.252,.012);
  }
  for(let j=0;j<=28;j++){
    const x=-.924+j*.0637;
    pipe(pink,[x,roofY(x)+.004,1.449],[x+.064,roofY(x+.064)+.004,1.449],.014,.014,5);
  }
  ell(ivory,0,-.07,-1.757,.135,.135,.056);
  finish(new THREE.MeshBasicMaterial({vertexColors:true}));
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=192;
    const ctx=cv.getContext('2d');
    ctx.fillStyle='#15213c';ctx.fillRect(0,0,768,192);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#fff4bd';ctx.shadowColor='#ff9221';ctx.shadowBlur=14;
    ctx.font=india?'bold 111px "Noto Sans Tamil", "Tamil Sangam MN", sans-serif':'900 146px sans-serif';
    ctx.fillText(india?'திருச்சி':'J O Z I',384,india?87:102,700);
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.049,.241),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
    sign.position.set(0,.818,1.427);cab.add(sign);
  }
  const data=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const d=Math.hypot(i%64-31.5,(i>>6)-31.5)/32;
    data.set([255,255,255,Math.round(255*Math.max(0,1-d)**2.38)],i*4);
  }
  const gradient=new THREE.DataTexture(data,64,64);gradient.needsUpdate=true;
  function glow(x,y,z,c,size,alpha){
    const o=new THREE.Sprite(new THREE.SpriteMaterial({map:gradient,color:c,opacity:alpha,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
    o.position.set(x,y,z);o.scale.setScalar(size);cab.add(o);return o;
  }
  const jets=[-1,1].map(s=>{
    const x=s*.404,y=-.793;
    glow(s*.628,-.121,1.468,0xff2923,.832,.95);
    glow(s*.628,-.364,1.468,0xff9832,.65,.65);
    const halo=glow(x,y,1.739,0x29caff,1.64,1.7);
    const jet=new THREE.Group();cab.add(jet);jet.position.set(x,y,1.681);
    for(const [r,h,c,alpha] of [[.149,1,0x12caff,.54],[.106,.674,0xafffff,.86]]){
      const g=new THREE.CylinderGeometry(.004,r,h,20,1,true).rotateX(PI/2).translate(0,0,h/2);
      const obj=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,opacity:alpha,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
      jet.add(obj);
    }
    const trail=glow(x,y,1.96,0x3cdbff,.975,.88);
    return {jet,halo,trail};
  });
  function animate(t,speed=0){
    speed=Math.max(0,Math.min(1,speed));
    cab.rotation.x=-.074*speed+.012*sin(t*2.1);
    cab.rotation.z=.013*sin(t*2.7);
    cab.position.y=.029*sin(t*3.26);
    jets.forEach(({jet,halo,trail},i)=>{
      const f=1+.079*sin(t*32+i)+.032*cos(t*47+i);
      jet.scale.z=(.222+speed*1.437)*f;
      halo.scale.setScalar((1.29+speed*.872)*f);
      trail.position.z=1.7+.49*jet.scale.z;
      trail.scale.setScalar((.53+.86*speed)*f);
    });
  }
  animate(0);
  return {root,animate};
}
