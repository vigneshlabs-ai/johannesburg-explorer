import * as THREE from './three.js';

// Original character. All positions in the sculpt below are in millimetres.
// The rig's external scale is metres. Its forward axis is negative Z.
export function prince() {
  const {PI,sin,cos,pow,sqrt,acos,atan2,max,min,abs,exp}=Math, tau=PI*2;
  const V=(...p)=>new THREE.Vector3(...p), lerp=(a,b,u)=>a+(b-a)*u;
  const clip=x=>max(0,min(1,x)), sq=x=>x*x, bell=x=>exp(-x*x);
  let seed=849770;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const root=new THREE.Group();root.name='Prince of the Kaveri';
  function joint(parent,name,x=0,y=0,z=0){
    const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);g.name=name;return g;
  }
  const rig=joint(root,'Rig');rig.scale.setScalar(.001);
  const pelvis=joint(rig,'Pelvis'), chest=joint(pelvis,'Spine'), head=joint(chest,'Head',0,753,-20);
  const eyes=joint(head,'Eyes',0,5,0), locks=joint(head,'Curls',0,30,69);
  const skirt=joint(pelvis,'Pleated fold',0,-24,-159);
  const skin=0xb96941, tan=0xbd744b, shade=0x955133, umber=0x723923, bronze=0x8a421f;
  const hair=0x17151b, dark=0x0d0d13, curl=0x272024, glint=0x312831;
  const teal=0x07526b, blue=0x07374c, bright=0x176581, deep=0x092638;
  const gold=0xffbb49, oldGold=0xb5711e, shine=0xffdf87, cream=0xffeaba, flax=0xcf9559;
  const ruby=0xac241e, red=0xcc3922, hide=0x492623;
  const cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83,side:THREE.DoubleSide});
  const flesh=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.71,side:THREE.DoubleSide});
  const silk=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x141421,shininess:21,side:THREE.DoubleSide});
  const metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.45,side:THREE.DoubleSide});
  const col=new THREE.Color();
  let xyz=[],rgb=[],idx=[];
  function dot(p,c,b=1){
    xyz.push(...p);col.setHex(c).multiplyScalar(b);
    rgb.push(col.r,col.g,col.b);
  }
  function seal(parent,mat=cloth){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);
    xyz=[];rgb=[];idx=[];
  }
  function sheet(rows,cols,f,wrap=false){
    const start=xyz.length/3, count=wrap?cols:cols+1;
    for(let j=0;j<=rows;j++)for(let i=0;i<count;i++){
      f(i/cols,j/rows,i,j);
      if(j&&(wrap||i<cols)){
        const a=start+(j-1)*count+i,b=start+(j-1)*count+(i+1)%count;
        idx.push(a,a+count,b,b,a+count,b+count);
      }
    }
  }
  function oval(c,x,y,z,w,h,d,rz=0,rx=0,segments=10){
    const m=new THREE.Euler(rx,0,rz);
    sheet(Math.ceil(segments*.67),segments,(u,v)=>{
      const a=u*tau,b=(v-.5)*PI;
      const p=V(w*sin(a)*cos(b),h*sin(b),-d*cos(a)*cos(b)).applyEuler(m);
      dot([x+p.x,y+p.y,z+p.z],c,.94+.07*v);
    },true);
  }
  function band(c,y1,y2,w,d,zc=0,xc=0,n=20){
    lathe([[y1,w*.958,d*.965,zc,xc],[y1+.45,w,d,zc,xc],[y2-.45,w,d,zc,xc],[y2,w*.958,d*.965,zc,xc]],c,n);
  }
  function lathe(rows,c,n=22,shape=null){
    sheet(rows.length-1,n,(u,v,i,j)=>{
      const [y,w,d,z=0,x=0]=rows[j],a=u*tau;
      const p=[x+w*sin(a),y,z-d*cos(a)];
      if(shape)shape(p,a,j,v);else dot(p,c,.95+.05*v);
    },true);
  }
  function cord(c,path,r,segments=6,scale=1){
    const pp=path.map(a=>V(...a));
    let right=V(1,0,0);
    for(let i=0;i<pp.length;i++){
      const tang=pp[min(i+1,pp.length-1)].clone().sub(pp[max(0,i-1)]).normalize();
      if(abs(tang.dot(right))>.995)right.set(0,1,0);
      const cross=V().crossVectors(tang,right).normalize();
      right=V().crossVectors(cross,tang).normalize();
      const off=xyz.length/3;
      const rad=Array.isArray(r)?r[i]:r;
      for(let j=0;j<segments;j++){
        const a=tau*j/segments;
        const p=pp[i].clone().addScaledVector(right,rad*cos(a)).addScaledVector(cross,-rad*scale*sin(a));
        dot(p.toArray(),c,.855+.145*cos(a-.5)+rand()*.07);
        if(i){
          const A=off+j,B=off+(j+1)%segments;
          idx.push(A-segments,A,B-segments,B-segments,A,B);
        }
      }
    }
  }
  const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
  function profile(rows,y){
    let j=1;while(j<rows.length-1&&rows[j][0]<y)j++;
    const a=rows[j-1],b=rows[j],p=clip((y-a[0])/(b[0]-a[0]));
    return a.map((v,k)=>lerp(v,b[k],p));
  }
  // Facial planes, cheekbones, recessed temples, chin, forehead.
  const face=[[-116,14,-69,-20],[-111,31,-84,6],[-104,42,-92,20],[-95,54,-95,33],
    [-84,61,-93,45],[-68,65,-94,57],[-51,67,-94,69],[-38,70,-94,75],
    [-28,73,-92,81],[-17,76,-90,88],[-6,76,-86,96],[6,76,-84,99],
    [16,76,-88,101],[24,76,-92,101],[33,76,-91,100],[47,77,-90,98],
    [64,76,-88,95],[78,72,-82,89],[92,64,-70,80],[106,46,-49,63],[117,26,-25,37],[122,1,2,5]];
  function skinZ(x,y){
    const [,w,f,b]=profile(face,y), t=x/w;
    return f+(b-f)*.5*(1-pow(max(0,1-t*t),.369))
      -7*bell((abs(x)-39)/20)*bell((y+19)/15)
      +3*bell((abs(x)-30)/18)*bell((y-4)/8);
  }
  sheet(face.length-1,48,(u,v,i,j)=>{
    const [y,w,f,b]=face[j],a=u*tau,x=w*sin(a),q=cos(a);
    const z=q>0?skinZ(x,y):lerp(f,b,.5)-(b-f)*.5*q;
    dot([x,y,z],y<-81?shade:tan,.88+.105*q+rand()*.049);
  },true);
  // Nose with a continuous bridge and flared alae.
  const nose=[[-40,7,5],[-37,12,14],[-32,17,24],[-27,16,29],[-21,13,26],[-10,10,19],[3,10,12],[14,11,7],[26,13,1]];
  sheet(nose.length-1,16,(u,v,i,j)=>{
    const [y,w,dep]=nose[j],x=(u*2-1)*w;
    dot([x,y,skinZ(x,y)-dep*pow(sin(u*PI),.68)+1.1],y<-31?shade:tan,.87+.17*sin(u*PI));
  });
  for(const s of [-1,1]){
    oval(skin,13*s,-31,-101,7,6,9);
    oval(0x56291f,11*s,-35,-108,4.8,2.1,2.8,-s*.21);
    oval(skin,75*s,-13,4,13,30,14,-s*.085,.145,14);
    oval(umber,81*s,-12,-5,7,18,7);
    cord(tan,curve(13,t=>[s*(76+10*sin(t*PI)),9+5*cos(t*PI)-42*t,-5-4*sin(t*PI)]),3.5);
    cord(skin,[[76*s,-25,-12],[81*s,-13,-13],[76*s,0,-10]],[4,3,1]);
    const eye=(t,h)=>{const x=s*(15+30*t),y=4+2*t+h*sin(PI*t);return [x,y,skinZ(x,y)-2.6-5*sin(PI*t)]};
    cord(0x8b482e,curve(10,t=>eye(t,6.2)),1.85);
    cord(0xc17b50,curve(10,t=>eye(t,-4.2)),1.55);
    cord(0x342022,curve(10,t=>eye(t,4.4)),1);
    cord(hair,curve(12,t=>{
      const x=s*(10+46*t),y=17+sin(PI*t)*6+2*t;
      return [x,y,skinZ(x,y)-2.9];
    }),curve(12,t=>(4.5-2.8*t)*(.65+.45*sin(PI*t))),7,1.15);
  }
  for(const upper of [false,true]){
    sheet(4,16,(u,v)=>{
      const q=u*2-1,x=q*24,y=-61.3+q*q*1.2+(upper?1:-1)*v*(1-q*q)*(upper?4.3+2.1*sin(abs(q)*PI):6.4);
      dot([x,y,skinZ(x,y)-2.5-5*(1-q*q)-1.5*sin(PI*v)],upper?0x844133:0xa45542);
    });
  }
  cord(0x482820,curve(14,t=>[(t-.5)*45,-61.6+sq(t-.5)*4,-102.2+sq(t-.5)*49]),1.05);
  seal(head,flesh);
  for(const s of [-1,1]){
    sheet(5,14,(u,v)=>{
      const x=s*(14+32*u),y=-1.7+u*1.8+sin(PI*u)*(v*9.8-4.5);
      dot([x,y,skinZ(x,y+5)-2.3-5*sin(PI*u)-sin(PI*v)],0xd3b396);
    });
    const z=skinZ(30,5)-8.1;
    oval(0x432b20,30*s,0,z,5.9,5.6,2.9);
    oval(0x16131b,30*s,0,z-1.5,3.9,4.3,2.1);
    oval(0xffebca,30*s-1.8,2,z-3.6,1,1,.6,0,0,6);
  }
  seal(eyes,silk);
  // Ash stripes and a tapered vermilion forehead mark.
  for(let j=0;j<3;j++){
    sheet(2,24,(u,v)=>{
      const x=(u-.5)*(64-j*2.5), y=34+j*9+(v-.5)*(4.1+rand()*1.5)+sq(x/29)*1.5;
      dot([x,y,skinZ(x,y)-1.25],0xffede0,.78+.18*rand());
    });
  }
  sheet(11,3,(u,v)=>{
    const y=25+38*v,x=(u-.5)*7.4*pow(sin(v*PI),.38)*(1-.44*v);
    dot([x,y,skinZ(x,y)-2.4],0xc32a1e);
  });
  seal(head,cloth);
  // Beard, lips kept exposed, and tapered moustache.
  function beardPoint(a,t){
    const f=abs(a), s=Math.sign(a);
    const start=-73-5*bell((f-.22)/.17)+75*pow(f,2.63);
    const end=-121+53*pow(f,2.1);
    const y=lerp(start,end,t), q=t*t, g=sin(1.49*f);
    const x=s*g*(76-q*14.1);
    const z=-100.6-6.4*sin(t*PI)+19*pow(t,5)+
      (79-21*q)*(1-pow(max(0,cos(1.49*f)),.939))+18*q*pow(f,4);
    return [x,y,z];
  }
  sheet(13,48,(u,v)=>{
    const p=beardPoint(u*2-1,v);
    dot(p,v<.06?0x482b25:v<.14?0x292022:hair,.73+rand()*.52);
  });
  for(let i=0;i<48;i++){
    const a=(i/47-.5)*1.96;
    cord(i%5?hair:curl,curve(6,t=>{
      const p=beardPoint(a,t);
      p[0]+=1.2*sin(7*t+i);p[2]-=1.5*sin(t*PI);return p;
    }),[.3,1.7,2.4,2.9,2.4,1.8,.2],4);
  }
  for(const s of [-1,1]){
    // Wrap the beard under the jaw, leaving the upper cheek uncovered.
    sheet(8,18,(u,v)=>{
      const p=beardPoint(s*u,1), t=v;
      dot([p[0]*(1-.29*t),p[1]-6*sin(t*PI)+12*t,p[2]+71*t],dark,.93+rand()*.16);
    });
    sheet(8,14,(u,v)=>{
      const p=beardPoint(s,v);
      dot([p[0]-s*8*u,p[1]-19*u,p[2]+44*u],hair);
    });
    cord(dark,[[s*.3,-46,-98],[s*12,-47,-99],[s*23,-49,-97],[s*33,-54,-90],[s*40,-63,-85],[s*46,-71,-79]],[5,8,8,8,6,1],10,1.23);
    for(let k=0;k<4;k++)cord(k%2?hair:curl,[[s*3,-42-k*2,-103],[s*15,-43-k*2,-106],[s*28,-48-k*2,-100],[s*40,-56-k*3,-90],[s*48,-68-k*3,-79]],[.6,1.6,2,2,.2],5);
  }
  oval(hair,0,-84,-99,21,12,5);
  seal(head,silk);
  // Swept crown, temple locks and tied half-knot.
  function cap(a,t,l=0) {
    const f=cos(a),front=max(0,f);
    const start=f>0?lerp(-15,70,pow(front,.67))-4*bell(a/.21)-7*bell((abs(a)-1.1)/.28):-15+58*f;
    const y=lerp(start,138,1-pow(1-t,1.37));
    const [,w,fz,bz]=profile(face,min(121,y*.88));
    const extra=(4+10*sin(t*PI)+l)*sqrt(max(0,1-t));
    const round=1-clip((t-.76)/.24)**3;
    return [(w+extra)*sin(a)*round,y,(fz+bz)*.5-cos(a)*((bz-fz)*.5+extra)*round+8*t];
  }
  sheet(20,48,(u,v)=>dot(cap((u-.5)*tau,v),hair,.79+.38*rand()),true);
  for(let k=0;k<38;k++){
    const a=tau*(k/38-.5);
    cord([dark,hair,curl,hair][k%4],curve(14,t=>cap(a+.083*sin(t*5+a*6)+.57*Math.sign(a)*t,t,3)),
      curve(14,t=>.6+(3+rand()*2.4)*sin(PI*t)),5);
  }
  oval(hair,0,68,95,58,43,43,.12,.2,16);
  for(let k=0;k<12;k++){
    const shift=(k-5.5)/6;
    cord(k%3?hair:curl,curve(14,t=>[(t-.5)*99,67+32*shift+9*sin(t*5),137-22*sq(2*t-1)-12*sq(shift)+2*sin(k)]),6,6);
  }
  // Layered locks falling either side of the collar.
  for(const s of [-1,1])for(let k=0;k<8;k++){
    const q=k/8, length=254+52*rand();
    const line=curve(18,t=>[
      s*(69+73*pow(t,.79)+q*19+8*sin(11*t+2*k)+13*t*sin(t*16+k)),
      13-t*length,
      42-104*t*t+43*q+14*sin(t*8+2*k)+11*t*sin(t*14+k)
    ]);
    cord([hair,curl,dark][k%3],line,curve(18,t=>(7+4*q)*(1-pow(t,5))+.2),6);
  }
  for(const s of [-1,1]){
    cord(dark,[[s*65,57,-43],[s*72,22,-28],[s*73,-14,-26],[s*71,-42,-32]],[12,11,7,3],7,1.9);
  }
  seal(head,silk);
  for(let i=0;i<34;i++){
    const q=i/33*2-1,phase=rand()*tau, l=281-82*abs(q)+rand()*53;
    const width=9+rand()*7;
    function at(t,ofs=0){
      const wave=phase+t*(13+2*rand())+t*t*3;
      return [q*(63+109*pow(t,.7))+sin(wave)*(6+7*t)+ofs,-l*t+14,
        -22+54*sin(t*PI*.78)+30*t-79*pow(abs(q),2.8)+cos(wave)*(9+t*8)+16*sin(i*4.38)];
    }
    const points=curve(18,t=>at(t));
    cord([hair,dark,hair,curl][i%4],points,curve(18,t=>width*(1-pow(t,5))+.4),6);
    cord(i%4?curl:glint,points.map(([x,y,z],k)=>[x+2,y,z+width*(1-pow(k/18,5))*.96]),curve(18,t=>1.75*(1-t)+.24),4);
  }
  seal(locks,silk);
  for(const s of [-1,1]){
    cord(gold,curve(16,t=>[s*(81+8*sin(t*tau)),-46+11*cos(t*tau),-3+6*sin(t*tau)]),1.95,6);
    oval(shine,s*81,-36,-9,3.5,3.5,3.5);
  }
  cord(gold,curve(16,t=>[46*cos(t*tau),43+3*cos(t*tau),98+35*sin(t*tau)]),3.2);
  seal(head,metal);
  // Neck and sternocleidomastoid muscles.
  lathe([[500,125,90],[558,97,82],[596,68,68,2],[646,61,59,0],[696,63,66,-19]],skin,28);
  for(const s of [-1,1]){
    cord(tan,[[14*s,568,-52],[29*s,587,-53],[48*s,625,-37],[58*s,679,-21]],[7,9,7,4],10);
  }
  seal(chest,flesh);
  // The tunic has vertical woven ribs and a pair of raised shoulder welts.
  const bodyRows=[
    [-14,167,127,-1],[24,170,124,-2],[66,159,113,-5],[99,151,105,-4],
    [142,148,104,-6],[168,152,106,-6],[218,162,109,-6],[247,169,112,-6],
    [274,181,117,-4],[316,191,124,-3],[342,199,129,-6],[371,201,134,-8],
    [397,201,139,-10],[426,198,137,-10],[466,197,126,-7],[494,211,114,-3],
    [515,222,104,1],[534,216,96,2],[550,194,88,1],[559,175,84,0],
    [570,142,80,0],[584,114,73,0],[590,88,69,0],[588,74,65,0]
  ];
  const rib=x=>pow(.5+.5*cos(28*x),8);
  lathe(bodyRows,teal,168,(p,a,j,v)=>{
    const chestFill=bell((p[1]-413)/64)*bell((abs(p[0])-87)/65)*max(0,cos(a));
    const r=rib(a);
    const dr=2.3*r+1.2*sin(a*14.5+v*5)+2.1*bell((p[1]-161)/51)*cos(a*16+v*5);
    p[0]+=dr*sin(a);p[2]-=13*chestFill+dr*cos(a);
    const b=.79+.25*v+.06*rand()+.11*chestFill-.16*bell((p[1]-340)/26);
    dot(p,r>.82?bright:r>.21?blue:teal,b);
  });
  band(deep,575,591,111,79);
  band(bright,578,581,113,81);
  for(const s of [-1,1]){
    const welt=curve(22,t=>[s*(161+25*sin(t*PI)),415+142*sin(t*PI),-87*cos(t*PI)]);
    cord(deep,welt,7.9);
    cord(bright,welt.map(([x,y,z])=>[x+3*s,y+2,z]),3);
  }
  seal(chest);
  // Gold torque with a suspended repoussé plaque.
  for(const s of [-1,1]){
    const path=[[76*s,594,8],[85*s,580,-63],[88*s,542,-83],[79*s,502,-113],[69*s,460,-147],
      [59*s,420,-166],[45*s,376,-163],[37*s,348,-154]];
    cord(oldGold,path,4.1);
    cord(shine,path.map(([x,y,z])=>[x+1,y,z-2.6]),2.4,5);
    cord(gold,curve(12,t=>[s*(20+37*t),307-12*sin(t*PI)+6*t,-137-4*sin(t*PI)]),
      curve(12,t=>6.1-5*t),6);
  }
  for(let j=0;j<4;j++){
    cord([gold,oldGold,shine,gold][j],[[-38,347-j*9,-154+j*4],[0,347-j*9,-156+j*4],[38,347-j*9,-154+j*4]],7.1,8);
    for(let k=-3;k<=3;k++)oval(j===2&&k%2===0?red:shine,k*10.5,346-j*9,-163+j*4,3.6,4,3.4,0,0,7);
  }
  for(const r of [11,16])cord(gold,curve(20,t=>[r*cos(t*tau),307+r*sin(t*tau),-140]),3,6);
  oval(ruby,0,307,-142,9,11,5); oval(gold,0,282,-137,7,11,6);
  seal(chest,metal);
  // Folded sash and belt across the hips.
  lathe([[-36,200,164],[-21,202,161],[-8,196,154],[18,187,147],[44,176,133],[72,169,129],[100,166,124],[110,161,117]],deep,48,
    (p,a,j)=>{p[1]+=8*sin(a)+7*cos(a*2+j*.91);dot(p,[blue,teal,deep,blue,teal,blue,bright,deep][j]);});
  band(hide,36,83,179,137);
  seal(pelvis);
  band(oldGold,35,42,181,139);
  band(gold,79,85,181,139);
  for(let k=0;k<20;k++){
    const a=k*PI/10;oval(gold,179*sin(a),60,-138*cos(a),6,5,6,0,0,7);
  }
  for(const z of [-139,141]){
    const s=Math.sign(z);
    oval(oldGold,0,61,z,44,37,9);
    oval(gold,0,61,z+5*s,37,30,8);
    oval(hide,0,61,z+11*s,27,23,6);
    for(let j=0;j<8;j++){
      oval(shine,18*cos(j*PI/4),61+15*sin(j*PI/4),z+17*s,5,5,4,0,0,7);
    }
    oval(ruby,0,61,z+19*s,10,10,5);
  }
  seal(pelvis,metal);
  sheet(16,28,(u,t)=>{
    const v=1-t, x=(u-.5)*(108+v*65);
    dot([x,-v*(367-abs(x)*.48),-4-9*v+8*cos(u*tau*6)],
      v>.92||u<.05||u>.95?gold:v>.84||u<.1||u>.90?blue:cream,.76+.18*sin(u*tau*6));
  });
  seal(skirt);
  const fold=skirt.children[0].geometry, fabric=fold.attributes.position, rest=fabric.array.slice();
  fabric.setUsage(THREE.DynamicDrawUsage);
  const drape=joint(pelvis,'Sash ends',-66,32,148);
  for(const s of [-1,1]){
    sheet(12,14,(u,t)=>{
      const v=1-t, x=(u-.5)*(48+19*v);
      const hem=180+35*s-abs(x)*.67;
      dot([x+v*s*39,-v*hem,2+v*18+6*cos(u*tau*2)+7*s],
        v>.95||u<.05||u>.95?gold:v>.82?blue:teal,.82+.18*sin(u*tau*2));
    });
  }
  oval(blue,0,0,0,49,23,14);
  seal(drape);
  const limbs=[];
  for(const s of [-1,1]){
    const arm=joint(chest,'Deltoid',s*211,493,-5);
    const elbow=joint(arm,'Elbow',0,-301,6);
    const palm=joint(elbow,'Wrist',0,-259,0);
    const thigh=joint(pelvis,'Thigh',s*86,-15,3), leg=joint(thigh,'Knee',0,-439,0), ankle=joint(leg,'Ankle',0,-410,0);
    limbs.push({s,arm,elbow,palm,thigh,leg,ankle});
    // Shoulder cap, biceps, triceps, and forearm tendons.
    lathe([[-339,8,12,11],[-331,27,30,10],[-309,38,42,8],[-285,41,49,8],[-263,42,52,6],[-226,50,64,2],
      [-191,52,71,-4],[-163,53,67,-4],[-137,53,60,-4],[-114,52,62,0],[-79,58,72,2],
      [-44,66,78,2],[-9,71,79],[19,66,69],[41,55,56,0,-8*s],[59,39,39,0,-17*s],[68,8,13,0,-22*s]],skin,24,
      (p,a,j,v)=>{
        const f=bell((p[1]+186)/52)*bell((p[0]-s*8)/32)*max(0,cos(a));
        p[2]-=7*f;
        dot(p,skin,.92+.12*f+.06*rand()+.105*sin(a*s)-.14*bell((p[1]+112)/17));
      });
    seal(arm,flesh);
    band(gold,-139,-116,55.9,65,-2);
    for(const y of [-140,-126,-116])band(y===-126?oldGold:shine,y,y+4,57.6,67,-2);
    oval(gold,56*s,-126,-1,6,23,19);
    oval(ruby,61*s,-126,-1,4,12,10);
    seal(arm,metal);
    lathe([[-271,20,22],[-246,29,25],[-219,31,29],[-182,34,31],[-126,42,44,-4],
      [-82,46,52,-6],[-52,47,54,-4],[-19,41,46],[4,38,43],[27,27,29],[40,6,7]],tan,20,
      (p,a,j,v)=>dot(p,skin,.911+.067*sin(a*s)+.049*rand()+.096*bell((p[1]+87)/50)));
    seal(elbow,flesh);
    band(bronze,-245,-157,41,42,-1);
    for(let j=0;j<5;j++)band(j===2?oldGold:gold,-248+j*22,-241+j*22,42.5,43.5,-1);
    oval(gold,s*41,-202,-2,5,21,14);
    seal(elbow,metal);
    // Relaxed, gently curled fingers. The thumb lies towards the body.
    lathe([[-90,14,26],[-77,21,37],[-53,23,40],[-24,23,34],[0,23,29],[13,16,23]],skin,14);
    for(let j=0;j<4;j++){
      const bz=-27+j*18, len=[69,76,71,57][j];
      const path=[[4*s,-69,bz],[3*s,-88,bz],[0,-75-len*.53,bz-2],[-15*s,-73-len*.91,bz-5],[-31*s,-65-len,bz-7],[-37*s,-61-len,bz-8]];
      cord(skin,path,[11,10,9.4,8.5,7.6,2.3],7);
    }
    cord(tan,[[-2*s,-24,-23],[-12*s,-48,-42],[-26*s,-65,-47],[-32*s,-83,-45],[-35*s,-98,-37]],[15,13,12,10,4],9);
    seal(palm,flesh);
    // Draped cotton dhoti with lengthwise creases and ankle borders.
    function pleat(p,a,j,v){
      const f=sin(10*a+3*v+.73*s+sin(8*v)*.62);
      const k=1+(.035+.042*v)*f;
      p[0]*=k;p[2]*=k;
      p[1]+=sin(a+s*2+v*3)*9;
      dot(p,cream,.778+.143*f+.078*rand());
    }
    lathe([[-505,61,60],[-483,73,75],[-465,85,85],[-440,94,87],[-419,102,96],
      [-386,106,99],[-357,112,104],[-311,109,109],[-267,111,118],
      [-220,116,129],[-176,111,125],[-125,113,134],[-64,111,129],
      [-15,98,120],[11,87,109],[42,69,87]],cream,42,pleat);
    seal(thigh);
    lathe([[-376,49,45],[-345,51,55],[-323,53,57],[-288,72,77,10],[-260,82,86,18],
      [-230,84,86,21],[-193,79,82,19],[-152,86,84,17],[-95,92,93,11],
      [-52,87,86,0],[-6,79,84],[33,63,76],[72,47,55]],cream,42,pleat);
    band(blue,-357,-301,64,70,5);
    for(const y of [-356,-343,-307])band(gold,y,y+6,66,72,5);
    seal(leg);
    lathe([[-452,28,27],[-433,38,37],[-397,38,41,4],[-344,36,42,8],[-307,42,42,7]],tan,18);
    seal(leg,flesh);
    oval(hide,0,-56,-45,55,16,136,0,0,16);
    oval(umber,0,-48,-45,54,16,131,0,0,16);
    oval(skin,0,-27,-28,43,34,87,0,-.12,14);
    oval(tan,0,-37,-98,48,23,67,0,0,14);
    for(let j=0;j<5;j++)oval(tan,s*(-34+j*17),-36,-149+3*j,11-j*.68,12-j*.8,25-j*1.8,0,0,8);
    for(const z of [-55,-106]){
      sheet(2,12,(u,v)=>{
        const a=(u-.5)*PI;
        dot([sin(a)*49,-43+cos(a)*(z===-55?51:35),z+(v-.5)*28],hide);
      });
      oval(gold,0,z===-55?9:-5,z,7,4,7);
    }
    band(hide,-24,-6,43,46);
    band(gold,-17,-12,45,47);
    seal(ankle,flesh);
  }
  let then=null,phase=0,billow=0;
  function animate(t,speed01=0,jump01=0,flight=false,seated=false){
    const dt=then===null?.016:min(.08,max(0,t-then)); then=t;
    const gliding=flight?1:0;
    const jump=clip(jump01)*(1-gliding), speed=clip(speed01);
    const stride=clip(speed*4)*(1-jump)*(1-gliding);
    const sprint=clip((speed-.25)*1.52);
    const reach=lerp(253,404,sprint);
    phase=(phase+dt*tau*(.706+speed*.966))%tau;
    const swing=cos(phase)*stride, bounce=cos(phase*2-.65)*stride;
    const still=1-max(stride,jump,gliding);
    const breath=sin(t*3.04), drift=sin(t*1.19);
    pelvis.position.set(sin(phase)*stride*18+still*5*drift,
      927-stride*(41+20*sprint)-bounce*(16+18*sprint)+still*1.6*breath-20*jump,0);
    pelvis.rotation.set(0,swing*.075,.027*stride*sin(phase)+.012*still*drift);
    chest.rotation.order='YXZ';
    chest.rotation.x=-(.051+.178*sprint)*stride-.12*jump+.006*breath;
    chest.rotation.y=-.257*swing+.027*still*drift-.31*jump;
    chest.rotation.z=-pelvis.rotation.z*.62-.034*swing;
    chest.scale.y=1+.005*still*breath;
    head.rotation.order='YXZ';
    head.rotation.x=.04-.74*chest.rotation.x+.025*still*sin(t*2.51)+.005*bounce+1.152*gliding;
    head.rotation.y=-.73*(chest.rotation.y+pelvis.rotation.y)+still*(.12*sin(t*1.18)+.035*sin(t*2))+.08*gliding*sin(1.13*t);
    head.rotation.z=-.02*still*cos(1.2*t)+.014*stride*sin(phase);
    eyes.scale.y=.038+.962*(1-clip((cos(1.91*t+1.23)-.987)*100));
    locks.rotation.x=-.138-.16*stride-.096*bounce-.51*gliding-.217*jump+.036*sin(t*4);
    locks.rotation.z=.04*still*drift+.093*stride*sin(phase-.8)+.11*gliding*sin(7*t);
    locks.rotation.y=.069*sin(t*4.13)+.052*bounce;
    for(const {s,arm,elbow,palm,thigh,leg,ankle} of limbs){
      const step=phase+(s===1?0:PI), drive=cos(step), lift=max(0,-sin(step));
      const h=72+stride*((44+163*sprint)*pow(lift,1.27)+sprint*44*max(0,-cos(2*step-1.08)));
      const z=-reach*drive*stride+stride*lift*sprint*(97-101*drive)+8;
      const vertical=pelvis.position.y-15-h+pelvis.rotation.z*86*s;
      const d=min(848.6,sqrt(sq(vertical)+sq(z)));
      let upper=atan2(-z,vertical)+acos((sq(439)+sq(d)-sq(410))/(878*d));
      let bend=acos((sq(d)-sq(439)-sq(410))/(2*439*410));
      upper=lerp(upper,s>0?1.13:.063,jump);
      bend=lerp(bend,s>0?1.29:1.14,jump);
      if(seated){upper=seated===2?1.18:1.48;bend=seated===2?1.35:1.45}
      if(flight){upper=.021+s*.092+.028*sin(t*2.48+s);bend=s>0?.095:.22;}
      thigh.rotation.set(upper,0,s*(.041+.053*still+.079*gliding));
      leg.rotation.x=-bend;
      ankle.rotation.x=-upper+bend-.54*stride*lift*(1-drive)*.5-.421*jump-.804*gliding;
      ankle.rotation.z=-thigh.rotation.z;
      ankle.rotation.y=-s*(.118*still+.04);
      if(seated)thigh.rotation.z=s*(seated===2?.81:.19);
      // Counter-rotate the shoulder girdle relative to the active leg.
      arm.rotation.order='ZXY';
      arm.rotation.z=s*(.124+.028*still*breath+.066*stride+.61*jump);
      arm.rotation.x=-.101-(.074+.178*sprint)*stride-(.493+.346*sprint)*drive*stride-.052*still*sin(2*t+s);
      arm.rotation.y=-s*(.101+.122*stride);
      elbow.rotation.x=.286+(.472+.442*sprint-.143*drive)*stride+.23*jump;
      arm.rotation.x=lerp(arm.rotation.x,s>0?-.94:.94,jump);
      palm.rotation.set(-.084-.045*drive*stride,-s*.11,s*.034);
      if(seated){
        arm.rotation.z=s*.26;arm.rotation.x=.4;elbow.rotation.x=.94;palm.rotation.x=-.66;
      }
      if(flight){
        const front=s>0;
        arm.rotation.z=front?.057:s*(.24+.06*sin(t*2.28));
        arm.rotation.x=front?2.97+.017*sin(t*2):-.55+.06*sin(t*2.1);
        arm.rotation.y=front?.055:-.15;
        elbow.rotation.x=front?.105:.944;
        palm.rotation.set(front?.015:-.14,-s*.33,0);
      }
    }
    const a0=limbs[0].thigh.rotation.x,a1=limbs[1].thigh.rotation.x;
    drape.rotation.x=min(-.104,min(a0,a1)-.148-.094*sin(t*5))-.38*gliding;
    drape.rotation.z=-.034*sin(t*4)-.11*swing;
    drape.rotation.y=-.118+.09*sin(t*3.9);
    const lead=max(a0,a1)-.088*still;
    billow=lerp(billow,lead,1-exp(-dt*12));
    skirt.rotation.x=lead-.017-.15*gliding;
    skirt.rotation.z=.1*(a1-a0)+.029*sin(t*2)+.083*gliding*sin(5*t);
    skirt.rotation.y=-.36*(a1-a0);
    const sweep=clip(abs(a1-a0));
    for(let i=0;i<fabric.count;i++){
      const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2],q=-y/367;
      const bend=q*q*(32*sin(8*q-4*t)*gliding+21*sweep+67*(lead-billow));
      fabric.setXYZ(i,x+6*sin(t*4+q*5)*q,y-bend*.21,z+bend-24*sq(lead)*q);
    }
    fabric.needsUpdate=true;
    fold.computeVertexNormals();
  }
  animate(0);then=null;
  return {root,animate};
}
