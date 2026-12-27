import * as THREE from './three.js';

// Coordinates in metres. The cabin points down -Z, with the tail at +Z.
export function helicopter() {
  const root=new THREE.Group(), body=new THREE.Group(), rotor=new THREE.Group(), tail=new THREE.Group();
  root.add(body); body.add(rotor,tail);
  root.name='Highveld sightseeing helicopter';
  const V=(...p)=>new THREE.Vector3(...p), {sin,cos,PI}=Math;
  const yellow=0xffb818, amber=0xed7709, white=0xfff3d0, ink=0x1a2632, black=0x0d1621;
  const carbon=0x354353, steel=0x95a1aa, chrome=0xdbe9e8, red=0xff4023;
  const up=V(0,1,0), col=new THREE.Color();
  const paint=new THREE.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x505050,side:THREE.DoubleSide});
  const glass=new THREE.MeshPhongMaterial({vertexColors:true,shininess:80,specular:0xddefff,side:THREE.DoubleSide});
  const light=new THREE.MeshBasicMaterial({vertexColors:true});
  const blur=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.095,side:THREE.DoubleSide,depthWrite:false});

  // One combined mesh per material and moving part.
  let points=[],colors=[],indices=[];
  function add(p,c) {
    const n=points.length/3;
    points.push(p.x,p.y,p.z); col.setHex(c); colors.push(col.r,col.g,col.b);
    return n;
  }
  function flush(parent,material=paint) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(indices); g.computeVertexNormals();
    const m=new THREE.Mesh(g,material);
    m.castShadow=material===paint;m.receiveShadow=m.castShadow;
    parent.add(m);
    points=[];colors=[];indices=[];
    return m;
  }
  function geometry(g,c) {
    const base=points.length/3;
    for(let i=0;i<g.attributes.position.count;i++) add(V().fromBufferAttribute(g.attributes.position,i),c);
    for(let i=0;i<g.index.count;i++) indices.push(base+g.index.getX(i));
    g.dispose();
  }
  const ball=(c,x,y,z,w,h,d)=>geometry(new THREE.SphereGeometry(1,16,10).scale(w,h,d).translate(x,y,z),c);
  const box=(c,x,y,z,w,h,d,a=0,b=0)=>geometry(new THREE.BoxGeometry(w,h,d).rotateX(a).rotateY(b).translate(x,y,z),c);
  function tube(c,A,B,ra,rb=ra,n=10) {
    const a=V(...A), b=V(...B), delta=b.clone().sub(a), mid=a.lerp(b,.5);
    geometry(new THREE.CylinderGeometry(rb,ra,delta.length(),n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,delta.normalize())).translate(mid.x,mid.y,mid.z),c);
  }
  function grid(rows,cols,point,color,reverse=false) {
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const p=point(j/rows,i/cols), ix=add(p,typeof color==='function'?color(j/rows,i/cols,p):color);
      if(i&&j) {
        const a=ix-cols-2,b=a+1,c=ix-1;
        if(reverse)indices.push(a,b,c,b,ix,c);else indices.push(a,c,b,b,c,ix);
      }
    }
  }

  // Cross sections, nose through tail fairing. z, half-width, belly and crown.
  const hull=[
    [-2.48,.015,-.32,-.28],[-2.43,.35,-.51,-.07],[-2.23,.64,-.675,.276],
    [-1.84,.846,-.794,.65],[-1.31,.969,-.843,.937],[-.95,1.004,-.868,1.008],
    [-.68,1.022,-.875,1.03],[.06,1.025,-.864,1.045],[.27,1.019,-.86,1.04],
    [.94,.965,-.8,.985],[1.24,.89,-.73,.93],[1.7,.73,-.55,.85],
    [2.17,.495,-.29,.755],[2.67,.296,-.03,.666],[2.85,.211,.068,.58]
  ];
  function surface(k,a,lift=0) {
    const n=Math.min(hull.length-2,Math.floor(k)), f=k-n;
    const val=j=>hull[n][j]*(1-f)+hull[n+1][j]*f;
    const x=val(1), y=(val(3)+val(2))*.5, r=val(3)-y;
    return V((x+lift)*sin(a),y+(r+lift)*cos(a),val(0)-lift*Math.max(0,1-k/4));
  }
  grid(14,48,(u,v)=>surface(u*14,2*PI*v),yellow);
  for(const s of [-1,1]) {
    for(const [lo,hi,c] of [[0,.088,white],[.087,.21,ink],[.21,.268,amber],[.268,1,ink]]) {
      grid(14,6,(u,v)=>{
        const a=2.085-.835*Math.pow(u,3);
        return surface(u*14,s*(a+(PI-a)*(lo+(hi-lo)*v)),.009);
      },c,s<0);
    }
    for(const k of [5.18,7.35,10.2]){
      grid(1,10,(u,v)=>surface(k+.03*u,s*(.555+v*1.746),.014),carbon,s<0);
    }
    for(const k of [6.94,9.68]){
      const p=surface(k,s*1.82);
      box(black,p.x+s*.018,p.y,p.z,.034,.06,.223);
      box(chrome,p.x+s*.043,p.y+.009,p.z,.023,.023,.161);
    }
    // Twin skid runners, steps, chrome joints and cabin braces.
    for(const z of [-1.07,1.1]){
      tube(carbon,[s*.57,-.54,z],[s*.99,-1.365,z+.103],.072,.054);
      tube(steel,[s*.935,-1.253,z+.09],[s*1.013,-1.39,z+.107],.064);
      tube(black,[s*.998,-1.38,z-.023],[s*.998,-1.38,z+.209],.087);
      tube(ink,[s*.82,-1.028,z+.045],[s*1.166,-1.066,z+.045],.027);
    }
    tube(ink,[s*1.166,-1.066,-1.158],[s*1.166,-1.066,1.26],.036);
    tube(carbon,[s, -1.38,-1.92],[s,-1.38,1.946],.068);
    tube(black,[s,-1.38,-1.92],[s,-1.285,-2.219],.07,.061);
    tube(ink,[s,-1.285,-2.219],[s,-1.08,-2.419],.062,.045);
    tube(yellow,[s,-1.137,-2.37],[s,-1.075,-2.423],.052);
    tube(chrome,[s,-1.38,1.91],[s,-1.38,1.99],.073);
    tube(black,[s*.6,-.432,-1.71],[s*1.253,-.557,-1.78],.021);
    ball(black,s*1.26,-.55,-1.79,.133,.076,.053);
    ball(steel,s*1.26,-.55,-1.769,.119,.06,.047);
  }
  ball(black,0,-.724,-2.01,.177,.15,.163);
  ball(chrome,0,-.726,-2.056,.143,.126,.163);

  // Raised turbine cowling with paired intakes, exhausts and louvres.
  ball(yellow,0,.939,.618,.74,.486,1.559);
  ball(ink,0,1.065,.097,.589,.414,.906);
  for(const s of [-1,1]){
    ball(black,s*.472,1.066,-.194,.151,.174,.565);
    for(let k=0;k<7;k++)box(steel,s*.614,1.076,-.399+k*.068,.018,.178,.016,-.25);
    tube(carbon,[s*.345,1.102,1.15],[s*.36,1.122,1.87],.19,.157,16);
    tube(steel,[s*.36,1.122,1.83],[s*.36,1.122,1.916],.166,.17,16);
    tube(black,[s*.36,1.122,1.916],[s*.36,1.122,1.921],.139,.139,16);
    for(let k=0;k<5;k++)box(ink,s*.686,1.023,.497+k*.086,.05,.214,.048,-.25);
    tube(chrome,[s*.187,1.32,.073],[s*.145,1.708,.103],.021);
    tube(ink,[s*.83,-.378,.55],[s*1.103,-.373,.55],.056);
  }
  for(const [y,r,h,c] of [[1.438,.29,.083,carbon],[1.582,.087,.3,steel],[1.659,.218,.052,ink],[1.718,.133,.092,chrome]])tube(c,[0,y-h*.5,.1],[0,y+h*.5,.1],r);

  // Tapering boom and swept fin, with racing bands wrapping the boom.
  const cy=z=>.255+(z-2.22)*.16, radius=z=>.374-.059*(z-2.22);
  function boom(c,a,b,l=0) {
    tube(c,[0,cy(a),a],[0,cy(b),b],radius(a)+l,radius(b)+l,18);
  }
  boom(yellow,2.22,6.61);
  for(const [c,a,b] of [[ink,2.42,2.88],[white,2.88,3.03],[ink,3.14,3.27],[white,5.37,5.5],[ink,5.5,5.9]])boom(c,a,b,.013);
  tube(ink,[0,.619,2.24],[0,1.06,6.245],.034,.025);
  function fin(c,rows){
    for(const s of [-1,1])grid(rows.length-1,6,(u,v)=>{
      const [y,z,l]=rows[Math.round(u*(rows.length-1))];
      return V(s*(.01+.074*sin(v*PI)),y,z+v*l);
    },c,s<0);
  }
  fin(ink,[[.19,6.517,.234],[.815,5.83,.87],[1.14,5.71,1.03]]);
  fin(yellow,[[1.14,5.71,1.03],[1.89,6.149,.726],[2.214,6.34,.577]]);
  fin(white,[[2.214,6.34,.577],[2.302,6.391,.541]]);
  fin(ink,[[2.302,6.391,.541],[2.51,6.514,.457]]);
  for(const s of [-1,1]) {
    box(yellow,s*.706,.746,4.95,1.482,.086,.452,.041,-s*.141);
    box(ink,s*1.472,.746,5.061,.165,.089,.46,.04,-s*.14);
    box(yellow,s*1.546,.828,5.082,.046,.297,.413,-.231);
  }
  tube(ink,[0,-.53,1.497],[0,-1.044,1.676],.017,.005);
  tube(steel,[-.344,1.191,6.326],[.168,1.191,6.326],.087);
  ball(yellow,.12,1.191,6.326,.102,.139,.14);
  flush(body);

  // Curved glazing separated by rubber seals and painted structural posts.
  const reflected=new THREE.Color();
  function reflection(u,v,p) {
    const f=Math.max(0,Math.min(1,(p.y-.04)/.92));
    return reflected.setRGB(.006+.121*f*f,.02+.293*f*f,.048+.403*f*f).getHex();
  }
  for(const rim of [true,false]){
    for(const s of [-1,1])for(const [a,b,low,high] of [[.9,5.04,.036,1.63],[5.32,7.25,.618,1.653],[7.46,10.05,.651,1.638],[10.37,11.59,.81,1.489]]){
      const pad=rim?0:.036;
      grid(14,16,(u,v)=>{
        const k=a+(b-a)*u+(1-2*u)*pad*1.94;
        const top=low+pad+(a<1?.06*(1-u):0);
        const theta=top+(high-top-pad)*v;
        return surface(k,s*theta,rim?.017:.027);
      },rim?black:reflection,s<0);
    }
    flush(body,rim?paint:glass);
  }
  ball(0xf9fff5,0,-.727,-2.189,.099,.081,.04);
  ball(0xeb2416,-1.128,-.37,.552,.056,.051,.054);
  ball(0x55ffe0,1.128,-.37,.552,.056,.051,.054);
  flush(body,light);
  ball(red,0,2.532,6.733,.062,.069,.083);
  ball(red,0,1.373,1.154,.047,.058,.06);
  const beacon=flush(body,light);

  // Hinged blade roots, pitch links and slender blades with high-visibility tips.
  rotor.position.set(0,1.793,.1);
  for(let i=0;i<3;i++){
    const a=i*2*PI/3;
    const pt=(r,y=0)=>[cos(a)*r,y,-sin(a)*r];
    tube(carbon,pt(.03),pt(.641),.079,.051);
    tube(steel,pt(.25,-.092),pt(.497),.027);
    tube(steel,pt(.462),pt(.543),.08);
    for(const [start,end,c] of [[.59,4.503,ink],[4.503,4.61,white],[4.61,4.76,carbon],[4.76,4.956,yellow]]){
      box(c,...pt((start+end)/2),end-start,.028,.194,.123,a);
    }
  }
  ball(carbon,0,.023,0,.272,.098,.272);
  ball(yellow,0,.081,0,.222,.072,.222);
  flush(rotor);
  for(let i=0;i<3;i++)grid(1,15,(u,v)=>{
    const a=i*2*PI/3-.72*v,r=.69+u*4.25;
    return V(r*cos(a),.004,-r*sin(a))
  },ink);
  flush(rotor,blur);
  tail.position.set(-.346,1.191,6.326);
  box(steel,0,0,0,.06,.435,.085);
  for(const s of [-1,1]) {
    box(ink,0,s*.425,0,.028,.59,.119);
    box(white,0,s*.651,0,.031,.056,.122);
    box(yellow,0,s*.748,0,.032,.087,.123);
  }
  ball(chrome,-.04,0,0,.071,.088,.088);
  flush(tail);
  grid(1,48,(u,v)=>V(0,.79*u*cos(v*2*PI),.79*u*sin(v*2*PI)),carbon);
  flush(tail,blur);
  function animate(t,speed=0){
    rotor.rotation.y=t*35.8; tail.rotation.x=t*149.4;
    body.rotation.x=-.082*speed+.008*sin(2.43*t);
    body.rotation.z=.012*cos(1.76*t);
    body.position.y=.032*sin(2.18*t);
    beacon.visible=t%1.31<.21;
  }
  return {root,animate};
}
