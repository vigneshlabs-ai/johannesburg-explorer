// Processional chariot. The deck is .92 m above the ground, with -Z forward.
import * as T from './three.js';
const {sin,cos,PI,sqrt,max,min,abs}=Math, tau=PI*2;
const V=(...args)=>new T.Vector3(...args),lerp=(a,b,t)=>a+t*(b-a),up=V(0,1,0);
const gold=0xf4b434,edge=0xffdc73,ochre=0xb46219,bronze=0x784123,red=0xc31d2d,
  darkRed=0x790f22,wood=0x651e17,leather=0x402317,jade=0x008986,cyan=0x05d1bb,
  pearl=0xffe6b7,black=0x130f14;
const polished=new T.MeshStandardMaterial({vertexColors:true,metalness:.13,roughness:.45});
const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});
const solid=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),orb=new T.IcosahedronGeometry(1,1);
const barrel=new Map();
function group(parent,name,pos=[0,0,0]){
  const root=new T.Group();root.position.set(...pos);root.name=name;parent.add(root);return root;
}
class Parts{
  p=[];n=[];c=[];idx=[];
  append(g,col,pos,scale,q){
    const start=this.p.length/3,c=new T.Color(col);
    const M=new T.Matrix4().compose(V(...pos),q||new T.Quaternion(),V(...scale));
    const N=new T.Matrix3().getNormalMatrix(M),p=V(),n=V();
    for(let i=0;i<g.attributes.position.count;i++){
      p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(M);
      n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(N);
      this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.c.push(c.r,c.g,c.b);
    }
    const index=g.index;
    for(let i=0;i<(index?index.count:g.attributes.position.count);i++)this.idx.push(start+(index?index.array[i]:i));
  }
  box(pos,size,col,q){this.append(solid,col,pos,size,q)}
  oval(pos,size,col,round=false,q){this.append(round?orb:ball,col,pos,size,q)}
  rod(start,end,r,col,top=r,n=8){
    const a=V(...start),b=V(...end),m=a.clone().lerp(b,.5),dir=b.sub(a),key=n+'-'+top/r;
    if(!barrel.has(key))barrel.set(key,new T.CylinderGeometry(top/r,1,1,n));
    this.append(barrel.get(key),col,m.toArray(),[r,dir.length(),r],new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  path(points,radii,col,n=7){
    for(let i=1;i<points.length;i++)this.rod(points[i-1],points[i],radii[i-1],col,radii[i],n);
  }
  loft(rows,col,ax='y',n=16){
    const start=this.p.length/3, c=new T.Color(col),g=new T.BufferGeometry(),p=[],idx=[];
    for(let j=0;j<rows.length;j++){
      const [v,w,d,z,x=0]=rows[j];
      for(let i=0;i<n;i++){
        const a=tau*i/n;
        p.push(x+sin(a)*w,ax==='y'?v:z+cos(a)*d,ax==='y'?z+d*cos(a):v);
        if(j){
          const b=(j-1)*n+i,e=(j-1)*n+(i+1)%n;
          if(ax==='y')idx.push(b,e,b+n,e,e+n,b+n);
          else idx.push(b,e,b+n,e,e+n,b+n);
        }
      }
    }
    g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
    this.p.push(...p);this.n.push(...g.attributes.normal.array);
    for(let i=0;i<p.length/3;i++)this.c.push(c.r,c.g,c.b);
    for(let i of idx)this.idx.push(i+start);
    g.dispose();
  }
  hoop(x,y,z,r,t,col,axis='x',segments=40){
    const tor=new T.TorusGeometry(r,t,6,segments);
    const q=axis==='x'?new T.Quaternion().setFromAxisAngle(up,PI/2):axis==='y'?new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2):null;
    this.append(tor,col,[x,y,z],[1,1,1],q);tor.dispose();
  }
  build(parent,material=polished){
    const g=new T.BufferGeometry();
    for(const [key,array] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(key,new T.Float32BufferAttribute(array,3));
    g.setIndex(this.idx);
    const m=new T.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
}
function sunburst(b,x,y,z,r,s,axis='x'){
  const P=(h,a,t)=>axis==='x'?[x+h*s,y+cos(a)*t,z+sin(a)*t]:[x+sin(a)*t,y+cos(a)*t,z+h*s];
  b.rod(P(0,0,0),P(.081*r,0,0),r,ochre,r,24);
  b.rod(P(.08*r,0,0),P(.14*r,0,0),r*.92,darkRed,r*.91,24);
  b.hoop(...P(.11*r,0,0),r*.932,r*.053,edge,axis,24);
  for(let k=0;k<12;k++){
    const a=k*tau/12;
    b.rod(P(.168*r,a,.31*r),P(.17*r,a,.84*r),r*.153,gold,r*.019,5);
    b.oval(P(.176*r,a+.23,.725*r),[r*.065,r*.065,r*.065],pearl);
  }
  b.rod(P(.184*r,0,0),P(.255*r,0,0),r*.37,edge,r*.31,12);
  b.oval(P(.257*r,0,0),[r*.224,r*.224,r*.224],jade);
}
function wheel(parent,s){
  const hub=group(parent,'Carved wheel',[.936*s,.735,.074]),b=new Parts();
  for(const [offset,r,t,col] of [[0,.665,.07,wood],[0,.704,.033,bronze],[0,.638,.043,gold],
    [.049,.668,.033,red],[.065,.634,.018,edge],[.064,.7,.016,gold],[.055,.606,.012,ochre],
    [-.051,.674,.024,ochre]]) b.hoop(offset*s,0,0,r,t,col,'x',48);
  for(let k=0;k<16;k++){
    const a=k*tau/16;
    const P=(r,v=0,u=0)=>[u*s,r*cos(a+v),r*sin(a+v)];
    b.rod(P(.122),P(.612),.047,ochre,.038,7);
    b.rod(P(.183,0,.026),P(.586,0,.026),.028,gold,.021,7);
    b.rod(P(.194),P(.271),.063,edge,.036,8);
    b.rod(P(.504),P(.612),.025,gold,.064,7);
    b.rod(P(.562),P(.618),.049,edge,.064,8);
    b.oval(P(.667,0,.084),[.016,.024,.024],k%2?gold:cyan);
    b.oval(P(.666,PI/16,.085),[.014,.016,.016],pearl);
  }
  b.rod([-.133*s,0,0],[.1*s,0,0],.181,bronze,.211,24);
  sunburst(b,.087*s,0,0,.206,s);
  b.rod([.144*s,0,0],[.243*s,0,0],.061,gold,.025,12);
  b.oval([.241*s,0,0],[.027,.033,.033],jade,true);
  b.build(hub);return hub;
}
function pillar(b,x,y,z,h,r){
  b.rod([x,y,z],[x,y+h,z],r,ochre,r*.83,10);
  for(const a of [.012,h*.18,h*.78,h-.036])b.rod([x,y+a,z],[x,y+a+.032,z],r*1.22,gold,r*1.21,10);
  b.oval([x,y+h+.022,z],[r*1.31,r*1.38,r*1.31],gold,true);
  b.oval([x,y+h+.082,z],[r*.81,r*.94,r*.81],jade);
}
function carriage(root){
  const b=new Parts();
  b.rod([-1.076,.733,.074],[1.076,.733,.074],.096,bronze,.096,12);
  b.box([0,.816,0],[1.613,.15,1.534],wood);
  b.box([0,.886,0],[1.65,.038,1.571],gold);
  b.box([0,.91,0],[1.426,.02,1.405],darkRed);
  for(let i=-6;i<=6;i++)b.box([i*.114,.917,0],[.107,.006,1.37],i%2?0x8e1b24:0xa01d26);
  b.box([0,.801,.775],[1.63,.118,.049],ochre);
  b.box([0,.803,.803],[1.472,.069,.019],darkRed);
  b.box([0,.726,.756],[1.55,.038,.072],gold);
  b.box([0,.588,.718],[.891,.073,.262],wood);
  b.box([0,.596,.836],[.908,.053,.042],gold);
  for(let s of [-1,1]){
    b.box([s*.36,.656,.74],[.046,.193,.06],bronze);
    b.box([s*.77,.785,0],[.06,.131,1.639],ochre);
    for(let i=0;i<6;i++)b.oval([s*(.142+.095*i),.802,.813],[.032,.027,.018],i%2?edge:jade);
    for(let i=0;i<4;i++){
      const x=s*(.19+i*.17);
      b.rod([x,.748,.779],[x,.657,.779],.009,gold);
      b.rod([x,.638,.779],[x,.705,.779],.03,red,.014,7);
      b.oval([x,.636,.779],[.023,.016,.021],edge);
    }
  }
  sunburst(b,0,.756,.794,.115,1,'z');
  // Side screens sweep up towards the prow, leaving the back open.
  for(let s of [-1,1]){
    const x=s*.736;
    const profile=[[-.728,1.612],[-.49,1.576],[-.236,1.486],[.016,1.36],[.247,1.277],[.444,1.26],[.663,1.338]];
    for(let i=0;i<profile.length-1;i++){
      const [z1,h1]=profile[i],[z2,h2]=profile[i+1],z=(z1+z2)/2,h=(h1+h2)*.5-.922;
      b.box([x,.918+h*.5,z],[.091,h,z2-z1+.003],i%2?0x91222a:darkRed);
      b.rod([x,h1-.074,z1],[x,h2-.074,z2],.064,red,.064,8);
      b.rod([x,h1,z1],[x,h2,z2],.045,gold,.045,9);
      b.rod([x+s*.029,h1-.138,z1],[x+s*.029,h2-.138,z2],.024,edge,.024,8);
      b.oval([x,h2,z2],[.048,.048,.049],gold);
      b.box([x+s*.047,.921+h*.44,z],[.018,h*.79,.026],ochre);
    }
    pillar(b,x,.907,.676,.445,.047);
    pillar(b,x,.907,-.72,.721,.056);
    b.rod([x,.969,-.724],[x,.969,.68],.056,gold);
    b.rod([x,.94,-.724],[x,.94,.68],.043,ochre);
    sunburst(b,x+s*.049,1.252,-.433,.197,s);
    sunburst(b,x+s*.049,1.1,.404,.119,s);
    b.rod([x,1.604,-.723],[s*.15,1.68,-.754],.046,gold);
    b.rod([s*.127,.765,-.668],[s*.073,1.145,-3.646],.054,wood,.043,10);
    b.rod([s*.129,.798,-.661],[s*.078,1.178,-3.627],.023,edge,.019);
  }
  b.box([0,1.22,-.737],[1.433,.634,.097],darkRed);
  for(let i=-5;i<=5;i++){
    b.box([i*.119,1.313,-.792],[.035,.506,.027],ochre);
    b.oval([i*.119,1.429,-.814],[.03,.052,.018],jade);
    b.oval([i*.119,1.028,-.814],[.036,.033,.018],gold);
  }
  for(let y of [.924,1.133,1.527])b.rod([-.75,y,-.781],[.75,y,-.781],.044,gold);
  sunburst(b,0,1.375,-.823,.331,-1,'z');
  b.rod([-.888,1.149,-3.646],[.888,1.149,-3.646],.047,ochre);
  b.rod([-.357,1.149,-3.646],[.357,1.149,-3.646],.055,gold);
  b.build(root);
}

function horseBody(parent,coat,mane,secondary,cloth){
  const b=new Parts();
  b.loft([[-.874,.012,.017,1.224],[-.823,.136,.164,1.204],[-.718,.209,.256,1.198],[-.584,.251,.321,1.22],
    [-.387,.289,.359,1.183],[-.155,.307,.373,1.149],[.08,.301,.34,1.161],[.306,.273,.296,1.207],
    [.516,.264,.308,1.221],[.663,.255,.31,1.22],[.805,.187,.241,1.212],[.885,.081,.128,1.203],[.913,.001,.005,1.204]],coat,'z',24);
  b.loft([[1.154,.139,.197,-.615],[1.34,.211,.375,-.566],[1.488,.178,.337,-.679],
    [1.677,.154,.253,-.787],[1.849,.132,.201,-.893],[1.978,.121,.155,-.998],[2.037,.066,.106,-1.031],[2.069,.003,.005,-1.057]],coat);
  // Stepped locks of the mane follow the arch of the neck.
  for(let i=0;i<13;i++){
    const t=i/12, y=2.018-.538*t,z=-.943+.671*t;
    b.path([[0,y,z-.06],[.015,y+.05,z+.038],[.063,y-.007,z+.152],[.113,y-.111,z+.192]],
      [.043,.056,.048,.002],i%3===2?secondary:mane,6);
  }
  // Paired textile panels, gilded edges and the traces of the harness.
  for(const s of [-1,1]){
    const x=s*.303;
    b.box([x,1.275,-.012],[.033,.429,.567],cloth);
    b.box([x*1.057,1.076,-.014],[.022,.057,.562],gold);
    for(let j=0;j<9;j++){
      const z=-.25+j*.06;
      b.rod([x*1.069,1.041,z],[x*1.069,.984,z],.009,gold,.018,6);
      b.oval([x*1.071,.983,z],[.012,.018,.014],pearl);
    }
    sunburst(b,x*1.051,1.294,-.013,.147,s);
    for(const z of [-.287,.268])b.rod([x,1.057,z],[x,1.476,z],.022,edge,.022,6);
    b.path([[0,1.531,.079],[s*.188,1.477,.087],[x,1.396,.079]],[.055,.06,.039],cloth);
    b.path([[s*.07,1.524,-.411],[x*.92,1.337,-.527],[x,1.183,-.68],[s*.142,1.074,-.846],[0,1.061,-.871]],
      [.053,.053,.056,.049,.049],darkRed);
    b.path([[s*.075,1.555,-.438],[x*.936,1.387,-.534],[x*1.04,1.211,-.716],[s*.151,1.123,-.864],[0,1.105,-.876]],
      [.021,.022,.022,.022,.022],gold);
    b.oval([x*1.066,1.175,-.68],[.043,.062,.059],gold,true);
    b.oval([x*1.147,1.175,-.68],[.026,.031,.031],jade,true);
    b.rod([x*1.029,1.13,-.703],[x*1.056,.964,-.725],.013,red,.044,7);
  }
  b.oval([0,1.471,.012],[.328,.078,.32],cloth,true);
  b.oval([0,1.517,-.009],[.241,.049,.269],darkRed,true);
  b.oval([0,1.072,-.903],[.085,.097,.035],edge,true);
  b.oval([0,1.072,-.932],[.043,.047,.02],jade,true);
  b.build(parent,satin);
}
function horseHead(parent,coat,mane,cloth) {
  const b=new Parts();
  b.loft([[-.419,.003,.004,-.315],[-.393,.076,.095,-.318],[-.338,.092,.122,-.312],
    [-.286,.089,.116,-.287],[-.198,.095,.121,-.213],[-.12,.113,.163,-.133],
    [-.034,.127,.189,-.079],[.052,.119,.154,-.043],[.119,.09,.117,-.024],[.154,.012,.014,-.02]],coat,'y',18);
  b.oval([0,-.328,-.34],[.101,.081,.097],0x60483c,true);
  b.oval([0,-.392,-.338],[.081,.029,.071],0x392924,true);
  b.oval([0,-.319,-.428],[.067,.014,.014],black);
  b.path([[0,.081,-.17],[0,-.044,-.273],[0,-.192,-.341],[0,-.292,-.398]],[.038,.021,.013,.009],pearl);
  for(let s of [-1,1]){
    b.loft([[.079,.027,.071,.014,s*.066],[.16,.04,.055,.024,s*.079],[.224,.024,.033,.027,s*.103],[.272,.001,.001,.017,s*.119]],coat);
    b.rod([s*.08,.139,-.022],[s*.114,.242,.001],.024,leather,.003,6);
    b.oval([s*.106,-.003,-.167],[.025,.026,.037],black,true);
    b.oval([s*.127,.005,-.179],[.006,.007,.008],pearl);
    b.oval([s*.066,-.315,-.401],[.021,.019,.018],black);
    b.path([[s*.065,.102,.024],[s*.138,.026,-.056],[s*.127,-.079,-.136],[s*.098,-.25,-.281],[s*.098,-.322,-.285]],
      [.021,.019,.019,.021,.025],leather);
    b.path([[s*.095,-.23,-.224],[s*.098,-.246,-.319],[s*.06,-.25,-.371],[0,-.259,-.395]],
      [.021,.021,.023,.019],gold);
    b.hoop(s*.103,-.321,-.287,.039,.008,gold,'x',12);
    b.oval([s*.144,.024,-.065],[.024,.046,.044],gold);
    b.oval([s*.16,.024,-.065],[.014,.024,.023],jade);
    b.path([[s*.129,.048,-.066],[s*.099,.055,-.142],[0,.041,-.223]],
      [.023,.023,.027],gold);
    b.rod([s*.145,.013,-.06],[s*.163,-.111,-.051],.006,edge);
    b.rod([s*.163,-.11,-.051],[s*.175,-.173,-.054],.016,red,.034,6);
    for(let k=0;k<5;k++){
      const z=-.166+k*.071;
      b.rod([s*.016,.108,z],[s*.15,.017,z+.197],.047,mane,.001,6);
    }
  }
  b.oval([0,.049,-.218],[.062,.08,.028],gold,true);
  b.oval([0,.052,-.244],[.026,.049,.017],cyan);
  b.rod([0,.065,-.159],[0,.183,-.148],.04,ochre,.018,9);
  for(let k=-1;k<=1;k++){
    const z=k*.043;
    b.path([[0,.163,-.151],[0,.258,-.123+z],[0,.341,-.055+z*1.55],[0,.371+z,.064+z*2]],
      [.019,.035,.028,.002],k===0?red:cloth);
  }
  b.build(parent,satin);
}
function horseTail(parent,mane,secondary){
  const b=new Parts();
  for(let i=-4;i<=4;i++){
    const x=i*.021;
    b.path([[x*.47,0,-.023],[x*.63,-.027,.143],[x,-.18,.252],[x*.94,-.398,.289],
      [x*.76,-.592,.286],[x*.65,-.789+.018*abs(i),.385+x]],[.034,.04,.047,.052,.045,.002],i%3===1?secondary:mane,6);
  }
  b.build(parent,satin);
}
function legGeometry(parent,fore,coat,stocking){
  const list=[];
  for(let i=0;i<3;i++){
    const b=new Parts();
    if(i===0){
      b.loft(fore?[
        [-.461,.006,.006,0],[-.27,.105,.121,0],[.113,.121,.155,0],[.537,.098,.113,0],[.869,.082,.079,0],[1.074,.061,.071,0],[1.209,.001,.001,0]
      ]:[[-.369,.001,.001,0],[-.217,.117,.156,0],[.152,.145,.185,0],[.575,.126,.137,0],[.957,.093,.1,0],[1.172,.021,.027,0]],coat);
    }else if(i===1){
      b.loft([[-.174,.002,.002,0],[-.02,.071,.086,0],[.228,.073,.083,0],[.77,.038,.046,0],[.967,.046,.052,0],[1.105,.021,.026,0]],coat,'y',12);
    }else{
      b.loft([[-.111,.001,.001,0],[-.033,.044,.054,0],[.235,.033,.035,0],[.695,.028,.031,0],[.912,.043,.047,0],[1.108,.018,.02,0]],stocking,'y',12);
      b.rod([0,.68,0],[0,.745,0],.04,gold,.041,10);
      b.rod([0,.75,0],[0,.799,0],.041,red,.042,10);
    }
    list.push(b.build(parent,satin));
  }
  const hoof=new Parts();
  hoof.loft([[-.103,.068,.083,-.053],[-.081,.071,.092,-.048],[-.023,.054,.059,-.022],[.007,.035,.044,-.011]],0x30211c,'y',12);
  hoof.rod([0,0,0],[0,.061,.025],.048,stocking,.035);
  list.push(hoof.build(parent,satin));
  return list;
}
const dir=V(),side=V(),back=V(),right=V(1,0,0),basis=new T.Matrix4();
function span(mesh,start,end) {
  dir.subVectors(end,start);
  mesh.position.copy(start);mesh.scale.y=dir.length();
  dir.normalize();back.crossVectors(right,dir).normalize();side.crossVectors(dir,back);
  mesh.quaternion.setFromRotationMatrix(basis.makeBasis(side,dir,back));
}
function teamHorse(parent,s) {
  const ivory=s===1,coat=ivory?0xf3debd:0x8a4126,mane=ivory?0xb08a57:0x281612,secondary=ivory?0xdcc59d:0x502619,cloth=ivory?red:jade;
  const h=group(parent,ivory?'Ivory':'Chestnut',[s*.491,0,-2.981]),trunk=group(h,'Barrel');
  const head=group(trunk,'Bridle',[0,1.952,-1.004]),tail=group(trunk,'Tail',[0,1.356,.782]);
  horseBody(trunk,coat,mane,secondary,cloth);horseHead(head,coat,mane,cloth);horseTail(tail,mane,secondary);
  const legs=[],reins=[];
  for(const sign of [-1,1]){
    for(const fore of [true,false]){
      const meshes=legGeometry(h,fore,coat,ivory?0xf4e2c9:fore?0x44281f:0xe7ccb0);
      legs.push({sign,fore,meshes,p0:V(),p1:V(),p2:V(),p3:V()});
    }
    const bit=V(),shoulder=V(),loop=V(),hand=V(sign*.145-s*.42,1.717,2.25);
    const bands=[];
    for(let j=0;j<3;j++){
      const line=new Parts();line.rod([0,0,0],[0,1,0],.013,leather,.013,5);
      bands.push(line.build(h,satin));
    }
    reins.push({bit,shoulder,loop,hand,bands,sign});
  }
  function move(t,phase,speed){
    const a=phase+(ivory?.19:-.16),bob=.046*speed*sin(a-.49),trot=.011*cos(3*t+s);
    trunk.rotation.x=.039*speed*cos(a+.34)+.003*cos(2*t+s);
    trunk.position.set(0,bob+trot,-.023*speed*cos(a));
    head.rotation.x=-.079+.117*speed*sin(a+.41)+.029*cos(2.1*t+s);
    head.rotation.y=.05*sin(1.49*t+s)*(1-.68*speed);
    tail.rotation.x=-.14-.57*speed+.12*speed*cos(a-.36);
    tail.rotation.z=.12*cos(t*3+s)+.12*speed*sin(a);
    for(const l of legs){
      const {fore,sign,p0,p1,p2,p3,meshes}=l;
      p0.set(sign*.16,fore?1.262:1.25,fore?-.598:.556).applyQuaternion(trunk.quaternion).add(trunk.position);
      // The planted hoof moves rearward with the road, then folds and swings forward.
      const u=((a/tau+(fore?.31:.841)+sign*.078+2)%1),ground=.325;
      const swing=max(0,(u-ground)/(1-ground));
      const reach=u<ground?u/ground*2-1:cos(swing*PI);
      const lift=sin(swing*PI);
      const z=(fore?-.63:.683)+speed*reach*(fore?.59:.55);
      p3.set(sign*.203,.103+lift*(fore?.39:.344)*speed,z);
      const bend=lift*speed;
      p2.set(sign*.197,lerp(p3.y,p0.y,.348)+bend*.071,
        lerp(p3.z,p0.z,.371)+(fore?-.021-.295*bend:.111+.126*bend));
      const y=p2.y-p0.y,dz=p2.z-p0.z,dist=max(.04,Math.hypot(y,dz));
      const margin=sqrt(max(.002,(fore?.422:.463)**2-.25*dist*dist));
      p1.lerpVectors(p0,p2,.512);
      p1.y+=(fore?1:-1)*dz/dist*margin;
      p1.z-=(fore?1:-1)*y/dist*margin;
      p1.x+=sign*.019;
      span(meshes[0],p0,p1);span(meshes[1],p1,p2);span(meshes[2],p2,p3);
      meshes[3].position.copy(p3);
      meshes[3].rotation.x=-bend*(fore?1.04:.77)*(.92+.48*reach);
    }
    for(const line of reins){
      const {bit,shoulder,loop,hand,bands,sign}=line;
      bit.set(sign*.102,-.321,-.287).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(trunk.quaternion).add(trunk.position);
      shoulder.set(sign*.349,1.384+bob,-.441);
      loop.set(sign*.34,1.494+bob*.5,.551);
      span(bands[0],bit,shoulder);span(bands[1],shoulder,loop);span(bands[2],loop,hand);
    }
  }
  return move;
}
export function chariot(){
  const root=new T.Group();root.name='Sun chariot';
  carriage(root);
  const wheels=[wheel(root,-1),wheel(root,1)],team=[teamHorse(root,-1),teamHorse(root,1)];
  let last=-1,phase=0,angle=0;
  function animate(t,speed01=0){
    const speed=min(1,max(0,speed01)),dt=last<0?0:max(0,min(.1,t-last));last=t;
    phase=(phase+dt*tau*(.87+1.46*speed))%tau;
    angle=(angle-dt*speed*9.34/.735)%tau;
    for(const w of wheels)w.rotation.x=angle;
    for(const move of team)move(t,phase,speed);
  }
  animate(0,0);last=-1;
  return {root,animate};
}
