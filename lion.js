// An ivory sky lion, with a two-seat saddle and independently jointed wings.
// All coordinates are in metres. The nose faces -Z and the back is +Y.
import * as T from './three.js';
const {sin,cos,PI,sqrt,max,min,abs}=Math, tau=PI*2;
const V=(...args)=>new T.Vector3(...args),lerp=(a,b,t)=>a+t*(b-a),up=V(0,1,0);
const gold=0xf4b434,edge=0xffdc73,ochre=0xb46219,bronze=0x784123,red=0xc31d2d,
  darkRed=0x790f22,wood=0x651e17,leather=0x402317,jade=0x008986,cyan=0x05d1bb,
  pearl=0xffe6b7,black=0x130f14;
const polished=new T.MeshStandardMaterial({vertexColors:true,metalness:.13,roughness:.45});
const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});
const ball=new T.IcosahedronGeometry(1,0),orb=new T.IcosahedronGeometry(1,1);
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
  oval(pos,size,col,round=false,q){this.append(round?orb:ball,col,pos,size,q)}
  rod(start,end,r,col,top=r,n=8){
    const a=V(...start),b=V(...end),m=a.clone().lerp(b,.5),dir=b.sub(a),key=n+'-'+top/r;
    if(!barrel.has(key))barrel.set(key,new T.CylinderGeometry(top/r,1,1,n));
    this.append(barrel.get(key),col,m.toArray(),[r,dir.length(),r],new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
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
const ivory=0xf5eee1, white=0xfffbf4, fleece=0xe4e0d5,stone=0xccc7bf,silver=0xadb0b2,slate=0x787577;
const C=c=>new T.Color(c),clamp=x=>Math.max(0,Math.min(1,x));
const Q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
const xAxis=V(1,0,0);
// Extrude an elliptical section along a spatial curve. A parallel-transported
// frame keeps a carved ridge running the length of each lock of hair.
function curl(b,rows,col,steps=11,sides=8,flat=1,ridge=0,preferred=xAxis){
  const path=new T.CatmullRomCurve3(rows.map(a=>V(a[0],a[1],a[2])),false,'catmullrom',.47);
  const start=b.p.length/3,bin=V(),axis=preferred.clone(),dir=V(),p=V(),v=V(),n=V();
  const base=C(col),shade=C(0);
  for(let j=0;j<=steps;j++){
    const t=j/steps,k=t*(rows.length-1),i=Math.floor(k);
    const r=lerp(rows[i][3],rows[Math.min(rows.length-1,i+1)][3],k-i);
    path.getPoint(t,p);path.getTangent(t,dir);
    if(abs(axis.dot(dir))>.999)axis.copy(abs(dir.y)>.96?xAxis:up);
    bin.crossVectors(dir,axis).normalize();axis.crossVectors(bin,dir).normalize();
    for(let a=0;a<sides;a++){
      const phase=tau*a/sides,twist=cos(phase*3+t*2.67);
      const size=r*(1+ridge*twist);
      v.copy(p).addScaledVector(axis,size*cos(phase)).addScaledVector(bin,size*flat*sin(phase));
      n.copy(axis).multiplyScalar(cos(phase)).addScaledVector(bin,sin(phase)/flat).normalize();
      shade.copy(base).multiplyScalar((.81+.19*sin(t*.87*PI))*(1+twist*ridge*2));
      b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);b.c.push(shade.r,shade.g,shade.b);
      if(j){
        const lo=start+(j-1)*sides+a,hi=start+(j-1)*sides+(a+1)%sides;
        b.idx.push(lo,hi,lo+sides,hi,hi+sides,lo+sides);
      }
    }
  }
}
function body(parent){
  const b=new Parts();
  b.loft([[-1.711,.005,.006,1.581],[-1.56,.252,.332,1.468],[-1.299,.416,.469,1.408],
    [-1.061,.478,.557,1.373],[-.757,.486,.553,1.349],[-.405,.45,.501,1.345],
    [-.057,.425,.434,1.358],[.298,.398,.419,1.394],[.606,.422,.46,1.429],
    [.894,.421,.479,1.421],[1.14,.319,.402,1.435],[1.324,.174,.263,1.456],[1.399,.004,.004,1.472]],ivory,'z',28);
  // The shoulder shield and ruff taper into a lithe waist.
  b.loft([[1.088,.218,.304,-1.089],[1.313,.407,.563,-1.122],[1.57,.445,.618,-1.176],
    [1.842,.4,.574,-1.254],[2.103,.363,.499,-1.364],[2.286,.308,.36,-1.487],
    [2.401,.157,.189,-1.458],[2.454,.004,.004,-1.488]],fleece,'y',24);
  for(const s of [-1,1]){
    b.oval([s*.307,1.383,-.943],[.239,.374,.359],fleece,true,Q(.16,0,s*.11));
    b.oval([s*.238,1.37,.989],[.245,.41,.321],fleece,true,Q(.25,0,s*.14));
  }
  b.build(parent,satin);
}
function saddle(parent){
  const b=new Parts();
  // The wool pad, piped leather skirts and raised cantle are kept low for riders.
  b.oval([0,1.755,.076],[.454,.123,.789],darkRed,true);
  for(let s of [-1,1]){
    curl(b,[[.396*s,1.59,-.596,.031],[.446*s,1.441,-.381,.038],[.451*s,1.358,.032,.04],
      [.436*s,1.42,.476,.038],[.382*s,1.67,.75,.023]],gold,16,7);
    for(let k=0;k<11;k++){
      const u=k/10,z=-.49+u*1.071,y=1.353+.39*(u-.5)**2;
      curl(b,[[s*.442,y,z,.051],[s*.441,1.621,z,.066],[s*.293,1.791,z,.078],[s*.119,1.844,z,.056]],k%3?0x9b2632:0xbd3c34,5,7);
      b.oval([s*.463,y-.064,z],[.021,.048,.028],k%2?gold:edge);
    }
    for(const z of [-.53,.689]){
    curl(b,[[0,.916,z,.033],[s*.328,1.028,z,.037],[s*.46,1.354,z,.04],
        [s*.396,1.711,z,.04],[s*.241,1.821,z,.036]],leather,12,8);
      b.oval([s*.478,1.427,z],[.024,.069,.057],gold,true);
      b.oval([s*.493,1.427,z],[.023,.036,.037],jade,true);
    }
  }
  for(let z of [-.24,.365]){
    b.oval([0,1.844,z],[.336,.096,.314],0x6c2b1a,true);
    b.oval([0,1.899,z],[.261,.039,.274],0xae5433,true);
  }
  for(let z of [-.576,.057,.708]){
    const height=z===.057?1.967:2.038;
    curl(b,[[-.308,1.805,z,.027],[-.205,height-.058,z,.06],[0,height,z,.053],[.205,height-.058,z,.06],[.308,1.805,z,.027]],bronze);
    curl(b,[[-.312,1.847,z,.017],[-.204,height-.02,z,.022],[0,height+.036,z,.021],[.204,height-.02,z,.022],[.312,1.847,z,.017]],gold);
  }
  b.build(parent);
}
function mane(parent){
  const b=new Parts();
  // A layered spiral cut, with each filament narrowing to an inward scroll.
  for(const s of [-1,1]){
    for(let row=0;row<4;row++){
      const number=[5,5,4,3][row];
      for(let j=0;j<number;j++){
        const u=j/(number-1),h=.176-row*.23+sin(j*3+row)*.043;
        const z=.026+u*.854+.066*(row%2),w=.31+.091*sin(PI*u)+row*.017;
        const r=.101+.015*sin(row*7+j*4.3)+.005*(row===0?1:0);
        const curve=[
          [s*(w-.15),h+.038,z-.26,r*.52],[s*(w-.026),h+.143,z-.104,r*.96],
          [s*(w+.018),h+.135,z+.051,r*.99]];
        for(let k=0;k<=11;k++){
          const f=k/11,a=.08+f*6.21,l=(1-f*.89)*r*1.41;
          curve.push([s*(w+.074+f*.035),h+cos(a)*l,z+.093+sin(a)*l,r*(.61-.57*f)]);
        }
        curl(b,curve,[ivory,white,0xe2dcd0,fleece][(j+row*3)%4],23,10,1,.089,up);
      }
    }
    // Long sweeping locks over the cheeks and under the jaw.
    for(let j=0;j<6;j++){
      const h=.099-j*.077, x=s*(.271-j*.012);
      curl(b,[[x*.66,h+.015,-.244,.044],[x,h+.022,-.153,.094],
        [x*1.23,h-.041,.004,.087],[x*1.22,h-.163,.094,.046],
        [x*1.16,h-.192,.216,.003]],j%2?white:fleece,13,9,.95,.08);
    }
    for(let j=s>0?1:0;j<7;j++){
      const x=.055*j*s, z=-.159+.085*j;
      const h=.38-.027*j+.044*sin(2.8*j);
      curl(b,[[x*.66,.202,z-.122,.042],[x,h-.055,z-.051,.076],[x*1.05,h,z+.14,.091],
        [x*1.16,h-.03,z+.365,.076],[x*1.17,.175,z+.568,.005]],
        j%3?ivory:fleece,14,9,1,.08);
    }
    for(let j=0;j<5;j++){
      const x=s*(.044+j*.059);
      curl(b,[[x*.76,-.176,-.03,.06],[x,-.412,.06,.096],[x*.98,-.674,.168,.083],
        [x*.893,-.879+j*.034,.325,.003]],j%2?ivory:fleece,12,8,1,.069);
    }
  }
  b.build(parent,satin);
}
function lionFace(parent){
  const b=new Parts();
  // Skull, nose bridge, recessed eye line and broad feline whisker pads.
  b.loft([[-.469,.065,.059,-.02],[-.396,.127,.121,.023],[-.291,.186,.179,.053],
    [-.201,.228,.234,.051],[-.068,.297,.306,.032],[.09,.328,.32,.015],[.23,.276,.251,-.028],
    [.325,.161,.154,-.055],[.382,.003,.003,-.075]],ivory,'z',24);
  for(let s of [-1,1]){
    b.oval([s*.211,.004,-.175],[.091,.13,.145],ivory,true);
    b.oval([s*.141,.081,-.279],[.075,.036,.034],0x302327,true,Q(0,-s*.71,s*.284));
    b.oval([s*.146,.083,-.297],[.039,.03,.024],0xe2a739,true,Q(0,-s*.65,s*.17));
    b.oval([s*.144,.083,-.31],[.021,.026,.017],0x1a1616,true);
    b.oval([s*.147,.093,-.324],[.006,.007,.006],white);
    curl(b,[[s*.026,.101,-.343,.016],[s*.102,.134,-.319,.032],
      [s*.18,.157,-.276,.036],[s*.23,.179,-.202,.03],[s*.255,.162,-.087,.005]],fleece,12,8);
    curl(b,[[s*.089,.071,-.316,.009],[s*.133,.051,-.317,.007],
      [s*.197,.043,-.264,.014],[s*.219,.011,-.228,.001]],0x755d52,8,6);
    // Inner ear folds and an ivory rim.
    const ear=Q(.52,-s*.46,-s*.431);
    b.oval([s*.321,.334,.041],[.103,.151,.065],ivory,true,ear);
    b.oval([s*.345,.358,.002],[.076,.11,.041],0x77675d,true,ear);
    b.oval([s*.33,.329,-.016],[.054,.072,.033],0x59483b,true,ear);
    curl(b,[[s*.242,.282,-.014,.025],[s*.271,.386,.006,.022],[s*.349,.445,.058,.027],
      [s*.415,.399,.086,.017],[s*.4,.311,.081,.003]],white,12,8);
    b.oval([s*.097,-.031,-.38],[.107,.088,.135],white,true,Q(.15,s*.009,0));
    curl(b,[[s*.019,-.092,-.501,.011],[s*.126,-.085,-.455,.018],[s*.178,-.105,-.381,.026],
      [s*.195,-.085,-.314,.018],[s*.192,-.064,-.264,.005]],0x3b2725,11,7);
    for(let i=0;i<8;i++){
      const y=-.043+(i%3)*.015,x=s*(.129+.015*Math.floor(i/3)),z=-.496+.027*Math.floor(i/3);
      b.oval([x,y,z],[.004,.004,.004],slate);
      curl(b,[[x,y,z,.0012],[x*1.63,y-.001,z+.022,.0011],[x*2.13,y-.027+i*.005,z+.096,.00031]],ivory,5,3);
    }
    b.rod([s*.126,-.091,-.449],[s*.114,-.183,-.445],.022,0xfff4d7,.003,10);
    b.rod([s*.157,-.097,-.373],[s*.153,-.146,-.369],.014,white,.003,7);
    for(let i=0;i<3;i++)b.rod([s*(.017+i*.028),-.091,-.472+i*.005],[s*(.017+i*.028),-.119,-.47+i*.006],.014,pearl,.009,6);
  }
  b.oval([0,-.001,-.503],[.084,.047,.049],0x292327,true);
  b.rod([0,-.044,-.509],[0,-.098,-.498],.009,0x392925,.005,9);
  for(const s of [-1,1])b.oval([s*.044,.002,-.542],[.019,.011,.01],0x0b0a0d);
  b.oval([0,-.14,-.328],[.183,.096,.158],0x381e21,true);
  b.oval([0,-.152,-.373],[.129,.033,.102],0x9b4c4c,true);
  b.oval([0,-.22,-.298],[.153,.083,.187],ivory,true,Q(.18,0,0));
  for(const s of [-1,1]){
    b.rod([s*.096,-.182,-.451],[s*.093,-.143,-.445],.015,white,.004,7);
    for(let j=0;j<4;j++)curl(b,[[s*j*.021,-.236,-.375,.043],[s*j*.026,-.301,-.35,.038],
      [s*j*.019,-.352,-.293,.006]],j%2?white:fleece,7,7);
  }
  b.build(parent,satin);
}
// Each feather has a gently cupped vane, an offset ivory rachis and a shaded
// inner edge. The outer primaries fan clear of the smaller overlapping coverts.
function feather(b,a,end,w,col,camber,steps=12,quill=true){
  const start=b.p.length/3,p=V(...a),q=V(...end),dir=q.clone().sub(p);
  const along=V(dir.x,0,dir.z).normalize(),across=V(along.z,0,-along.x);
  const n=V(),v=V(),tone=C(col),shade=C(0),widths=[.003,.58,.95,1,.94,.89,.81,.74,.6,.42,.003];
  const ridge=[],m=10;
  for(let j=0;j<=steps;j++){
    const t=j/steps,f=t*10,k=Math.floor(f);
    const width=w*lerp(widths[k],widths[Math.min(10,k+1)],f-k);
    const at=p.clone().addScaledVector(dir,t).addScaledVector(across,.38*w*sin(PI*t));
    at.y+=camber*sin(PI*t)-.05*w*t;
    if(j>1&&j<steps-1&&j%2===0)ridge.push([at.x,at.y+.137*width,at.z,.006*(1.14-t)]);
    for(let i=0;i<m;i++){
      const a=tau*i/m,c=cos(a),d=sin(a);
      v.copy(at).addScaledVector(across,width*c*(c<0?.89:1.09));
      v.y+=width*(d*.146-.132*c*c+.053*c);
      n.copy(across).multiplyScalar(c*.36).addScaledVector(up,d);
      n.addScaledVector(along,-d*(dir.y+camber*PI*cos(t*PI))/Math.hypot(dir.x,dir.z)).normalize();
      shade.copy(tone).multiplyScalar((.76+.28*t)*(.938-.158*c+.107*d));
      b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);b.c.push(shade.r,shade.g,shade.b);
      if(j){
        const lo=start+(j-1)*m+i,hi=start+(j-1)*m+(i+1)%m;
        b.idx.push(lo,hi,lo+m,hi,hi+m,lo+m);
      }
    }
  }
  if(quill&&ridge.length>=2)curl(b,ridge,white,5,4);
}
function wing(parent,s){
  const socket=group(parent,'Shoulder joint',[s*.342,1.69,-.774]);socket.scale.x=s;
  const arm=group(socket,'Arm'),hand=group(arm,'Primaries',[1.311,.138,-.267]);
  const a=new Parts(),b=new Parts();
  curl(a,[[-.051,-.041,.038,.167],[.221,.037,.053,.146],[.568,.146,-.022,.128],
    [1.161,.157,-.218,.092],[1.392,.148,-.274,.069]],ivory,18,11,1.14,.019,up);
  // Inner secondaries sweep back from the upper arm.
  for(let i=0;i<13;i++){
    const t=i/12;
    feather(a,[.052+t*1.21,.037+.112*t,.038-.298*t],
      [.369+1.499*t,.013-.087*t,.84+.625*sin(t*2.07)+.037*cos(i*4.3)],
      .124+.022*t,i%3?ivory:fleece,.087,11);
  }
  for(let layer=0;layer<2;layer++)for(let i=0;i<13;i++){
    const t=i/12;
    feather(a,[.052+1.19*t,.061+.121*t+layer*.033,-.037-.269*t],
      [.348+t*(1.315-layer*.14),.092+.053*t+layer*.074,.638+.167*sin(PI*t)-.309*layer],
      .12-layer*.019,i%3?white:fleece,.069-layer*.032,9,false);
  }
  curl(b,[[-.083,-.004,.023,.077],[.227,.022,-.051,.082],[.692,.055,-.119,.056],
    [1.162,.069,-.143,.017]],white,13,9,1,.019,up);
  for(let i=0;i<12;i++){
    const u=i/11;
    const x=1.929-.069*u-1.199*u*u,z=-.222+1.974*u;
    feather(b,[.658*(1-u),.023-.029*u,-.108*(1-u)],
      [x,.061-.211*u+.032*sin(i*4),z],.159+.021*u,[ivory,white,fleece][i%3],.021+.021*u,14);
  }
  for(let layer=0;layer<2;layer++)for(let i=0;i<11;i++){
    const t=i/10, l=1-.37*layer;
    feather(b,[.611*(1-t),.052-.021*t+layer*.031,-.115*(1-t)+.014],
      [l*(1.362-.194*t-.839*t*t)+layer*.211,.103-t*.106+layer*.065,l*(-.108+1.303*t)],
      .114-.016*layer,i%3?white:ivory,.05+.018*t,10,false);
  }
  a.build(arm,satin);b.build(hand,satin);
  let folded=0,previous=-1;
  return (t,c,pace,running)=>{
    // In a gallop the long flight feathers turn down and tuck along the flanks.
    const dt=previous<0?1:Math.min(.12,Math.max(0,t-previous));previous=t;
    folded=Math.min(1,Math.max(0,folded+(running?1:-1)*dt*1.98));
    const k=folded*folded*(3-2*folded),f=1-k;
    socket.rotation.order='YXZ';
    socket.position.x=(.342+.309*k)*s;
    socket.rotation.set(1.864*k,-1.306*s*k,.008*s*k);
    socket.scale.set(s*(1-.257*k),1-.063*k,1-.447*k);
    arm.rotation.set(f*(.047+.109*pace*cos(c))-.026*k,f*(.032+.072*pace*cos(c-.39))+.033*k,
      f*(.145+(.297+.332*pace)*sin(c))+k*(-.027+.027*pace*sin(c)));
    hand.rotation.set(.046+f*pace*.128*cos(c-1.1),-.054*k-f*(.057+.109*pace*sin(c-.937)),
      f*(-.178+(.139+.191*pace)*sin(c-.962))+k*(-.184+.067*pace*sin(c-.73)));
  };
}
function paws(parent,s,front){
  const upper=group(parent,front?'Shoulder':'Haunch',[s*(front?.329:.288),1.368,front?-1.032:.927]);
  const lower=group(upper,front?'Foreleg':'Hind leg',[s*.031,front?-.435:-.438,front?.022:-.227]);
  const ankle=group(lower,'Paw',[0,front?-.371:-.304,front?-.528:.489]);
  const a=new Parts(),b=new Parts(),foot=new Parts();
  if(front){
    curl(a,[[0,.19,.045,.061],[0,.067,-.008,.204],[s*.029,-.147,-.054,.2],[s*.032,-.378,.013,.144],
      [s*.031,-.467,.027,.122],[s*.031,-.534,.034,.005]],ivory,17,14,1.03);
    curl(b,[[0,.079,.019,.043],[.005,0,0,.134],[.009,-.093,-.125,.134],
      [s*.009,-.225,-.369,.089],[0,-.371,-.528,.084],[0,-.394,-.55,.009]],ivory,15,13);
  } else {
    curl(a,[[0,.217,.068,.053],[s*.013,.062,.037,.227],[s*.039,-.148,-.052,.219],
      [s*.047,-.358,-.203,.15],[s*.031,-.457,-.228,.11],[s*.033,-.546,-.24,.004]],fleece,17,14,1.13);
    curl(b,[[0,.068,-.014,.04],[0,.009,0,.129],[s*.021,-.131,.164,.124],
      [s*.017,-.232,.383,.087],[0,-.304,.489,.072],[0,-.337,.539,.014]],ivory,15,13);
    curl(foot,[[0,.038,-.033,.045],[0,0,0,.078],[0,-.165,.038,.069],[0,-.319,.075,.055]],
      ivory,10,12);
  }
  const y=front?0:-.303,z=front?0:.072;
  foot.oval([0,y-.058,z-.042],[.111,.107,.134],ivory,true);
  foot.oval([0,y-.111,z+.01],[.078,.041,.067],stone,true);
  for(let i=-1.5;i<=1.5;i++){
    const x=i*.049,v=z-.136+abs(i)*.018;
    foot.oval([x,y-.111,v],[.037,.053,.061],i<0?white:ivory,true,Q(.07,-i*.099,0));
    curl(foot,[[x,y-.113,v-.037,.015],[x*1.07,y-.125,v-.068,.009],[x*1.1,y-.153,v-.089,.001]],0x66554a,5,6);
  }
  a.build(upper,satin);b.build(lower,satin);foot.build(ankle,satin);
  const l1=front?Math.hypot(.435,.022):Math.hypot(.438,.227);
  const l2=front?Math.hypot(.371,.528):Math.hypot(.304,.489);
  const a1=front?Math.atan2(-.022,.435):Math.atan2(.227,.438);
  const a2=front?Math.atan2(.528,.371):Math.atan2(-.489,.304);
  return (t,c,pace,running)=>{
    if(running){
      // Each paw stays level during contact. Solve the two long bones from a
      // planted target, then lift the toes and reach forward on the return.
      const f=(c/tau+(front?.25:.774)+s*.073+1)%1,contact=.337;
      const air=f<contact?0:(f-contact)/(1-contact),fold=sin(PI*air);
      const reach=pace*(air?cos(PI*air):2*f/contact-1);
      const lift=pace*fold*(front?.364:.319);
      upper.position.y=(front?1.188:1.368)+.018*pace*sin(c+.67*s);
      upper.position.z=(front?-1.032:.927)+.152*reach;
      const dz=(front?-.054:.062)+reach*(front?.297:.372);
      const dy=(front?.166:.469)+lift-upper.position.y;
      const dist=Math.min(l1+l2-.0001,Math.hypot(dy,dz));
      const alpha=Math.atan2(-dz,-dy)+(front?-1:1)*Math.acos(Math.min(1,(l1*l1+dist*dist-l2*l2)/(2*l1*dist)));
      const beta=Math.atan2(-dz-l1*sin(alpha),-dy-l1*cos(alpha));
      upper.rotation.set(alpha-a1,0,0);
      lower.rotation.set(beta-a2-upper.rotation.x,0,0);
      ankle.rotation.x=a2-beta-.344*pace*fold;
      return;
    }
    upper.position.y=1.368;upper.position.z=front?-1.032:.927;
    const p=c+.61*s+(front?0:2.76),ease=(.42+.58*pace)*cos(p);
    upper.rotation.x=(front?.327:-.403)+.173*ease;
    upper.rotation.z=s*(.079+.06*sin(p-.76));
    lower.rotation.x=(front?-.16:.131)-.16*cos(p-.669)*pace;
    ankle.rotation.x=(front?-.51:.037)+.149*sin(p-1.03);
  };
}
function plume(parent){
  const base=group(parent,'Tail',[0,1.464,1.165]),tip=group(base,'Tail plume',[0,.024,.855]);
  const tail=new Parts(),silk=new Parts();
  curl(tail,[[0,.033,-.122,.104],[0,.08,.128,.067],[.022,.028,.432,.049],
    [.012,-.016,.653,.04],[0,.024,.874,.035]],ivory,21,11);
  curl(silk,[[0,-.008,-.033,.036],[0,.034,.142,.047],[0,.115,.255,.057],
    [0,.282,.419,.034],[0,.41,.527,.001]],ivory);
  for(let k=-3;k<=3;k++){
    const f=k/3;
    curl(silk,[[0,.031,.116,.026],[.055*f,.073,.227,.047],
      [.086*f,.171,.331+.033*f,.046],[.063*f,.316,.407+.064*f,.03],
      [.041*f,.486-.154*abs(f),.501+.118*f,.001]],k%2?fleece:white,14,8,.9,.061);
  }
  tail.build(base,satin);silk.build(tip,satin);
  return (t,c)=>{
    base.rotation.y=.29*sin(1.53*t)+.069*sin(c);
    base.rotation.x=-.091+.093*cos(1.86*t);
    tip.rotation.y=.42*sin(1.53*t-.95);
    tip.rotation.x=-.065+.181*cos(1.73*t-1.12);
  };
}
// Silver Yali. The long locks follow the airflow, with a darker undercoat at
// the neck and pale, uneven strands parting to either side of the crown.
function yaliMane(parent){
  const b=new Parts();
  let seed=9121;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const greys=[0x73828d,0x88959f,0xa2afb7,0x9cabb6,0xb4bfc6,0xbfc7ca];
  for(const s of [-1,1]){
    for(let layer=0;layer<3;layer++)for(let i=0;i<14;i++){
      const f=i/13,dx=.033*(noise()-.5),h=.226-.573*f+.028*sin(i*2.15);
      const z=-.201+layer*.254+.039*noise(),w=.299+.053*layer+.061*sin(f*PI)+dx;
      const r=.068+.038*noise(),fall=.115+.194*noise()+.082*f;
      const tone=greys[Math.min(5,Math.floor(noise()*3)+(f<.15?3:f<.62?1:0))];
      const locks=[
        [s*w*.758,h+.059,z,r*.64],[s*w*.89,h+.049,z+.133,r],
        [s*w,h+.037,z+.231,r*.944],[s*(w+.01),h-.014,z+.367,r*.73],
        [s*(w+.076),h-.034-fall*.41,z+.55,r*.519],
        [s*(w+.042+dx),h-fall*.87,z+.726,r*.29],
        [s*(w+.059+dx),h-fall,z+.904+noise()*.156,.001]];
      curl(b,locks,tone,16,8,.822,.08);
      for(let j=0;j<2;j++){
        const fine=locks.map(([x,y,z,r],k)=>[x+s*(.022+r*.25),y+.023*(j-.5)+.017*sin(k*3.2+i),z+.064*j,r*.29]);
        curl(b,fine,greys[2+Math.floor(noise()*4)],10,5,1,.039);
      }
    }
    // Beard and throat are swept slightly more steeply than the cheeks.
    for(let i=0;i<10;i++){
      const x=s*(.023+.034*i);
      curl(b,[[x,-.134,-.172,.065],[x*1.09,-.305,-.142,.097],
        [x*1.215,-.421,.026,.072],[x*1.18,-.573,.288,.052],
        [x*1.34,-.721+.053*noise(),.567,.026],[x*1.267,-.695,.879+.127*noise(),.002]],
        greys[1+Math.floor(noise()*3)],13,8,.921,.084);
    }
    // Crest. A few stray white locks stand proud in silhouette.
    for(let i=0;i<12;i++){
      const f=i/11,x=s*(.016+f*.27),h=.466-.188*f+.048*noise(),d=.089*noise();
      curl(b,[[x*.59,.16,-.306+.192*f,.035],[x*.83,h-.107,-.239+.203*f,.074],
        [x,h-.017,-.083+.11*f,.074],[x*1.18,h+d,.136,.065],
        [x*1.26,h-.028,.397,.044],[x*1.35,h-.035,.631,.026],
        [x*1.31,h-.125,.89+.16*noise(),.001]],greys[3+Math.floor(noise()*3)],15,8,.874,.091);
    }
  }
  b.build(parent,satin);
}
function yaliFace(parent){
  const b=new Parts(),skin=0x8996a0,slate=0x56646e,high=0xa3aeb6;
  b.loft([[-.487,.066,.041,-.113],[-.442,.139,.136,-.07],[-.376,.19,.234,-.011],
    [-.26,.264,.303,.004],[-.104,.331,.341,.031],[.077,.357,.357,.028],
    [.23,.298,.268,-.006],[.342,.151,.131,-.036],[.39,.001,.001,-.047]],skin,'z',28);
  b.oval([0,-.217,-.279],[.224,.146,.145],slate,true);
  b.oval([0,-.27,-.316],[.153,.061,.134],0x37383c,true);
  b.oval([0,-.32,-.28],[.157,.097,.144],skin,true);
  for(const s of [-1,1]){
    // Broad elephant cheeks, hooded eyes and the folded rim of a lion's ear.
    b.oval([s*.173,-.09,-.229],[.139,.203,.133],skin,true,Q(.42,s*.116,0));
    b.oval([s*.171,.042,-.342],[.069,.042,.029],slate,true,Q(.15,-s*.534,s*.176));
    b.oval([s*.172,.044,-.358],[.044,.021,.024],0x171d20,true,Q(.08,-s*.555,s*.198));
    b.oval([s*.178,.043,-.377],[.021,.018,.014],0xc19142,true);
    b.oval([s*.177,.043,-.387],[.012,.013,.007],0x100f13);
    b.oval([s*.182,.047,-.393],[.005,.004,.004],white);
    curl(b,[[s*.051,.064,-.407,.019],[s*.122,.083,-.387,.043],[s*.194,.104,-.333,.05],
      [s*.266,.122,-.267,.038],[s*.295,.13,-.15,.008]],skin,13,10);
    for(let k=0;k<3;k++){
      const y=.032-k*.022;
      curl(b,[[s*.114,y,-.383,.002],[s*.167,y-.019,-.363,.007],[s*.207,y-.01,-.345,.012],
        [s*.248,y+.018,-.309,.003]],k%2?high:slate,9,5);
    }
    for(let k=0;k<4;k++){
      const y=.167+k*.021;
      curl(b,[[0,y,-.378+.015*k,.006],[s*.089,y+.013,-.358+.019*k,.008],
        [s*.151,y+.046,-.298+.02*k,.001]],k%2?high:0x75838d,7,6);
    }
    const ear=Q(.513,-s*.391,-s*.435);
    b.oval([s*.304,.277,.038],[.106,.137,.061],skin,true,ear);
    b.oval([s*.331,.301,.003],[.073,.106,.043],slate,true,ear);
    b.oval([s*.331,.264,-.011],[.058,.069,.041],0x444e58,true,ear);
    curl(b,[[s*.232,.223,-.03,.019],[s*.266,.334,-.011,.026],[s*.334,.391,.039,.026],
      [s*.402,.322,.062,.025],[s*.392,.261,.068,.007]],high,14);
    // Tusks grow from the upper jaw, first descending, then curling up and out.
    curl(b,[[s*.136,-.068,-.258,.123],[s*.163,-.186,-.323,.115],
      [s*.197,-.281,-.363,.091],[s*.202,-.309,-.369,.076]],skin,10,15);
    curl(b,[[s*.175,-.225,-.342,.084],[s*.211,-.342,-.381,.073],
      [s*.257,-.551,-.423,.064],[s*.304,-.726,-.538,.047],
      [s*.371,-.782,-.72,.037],[s*.407,-.734,-.904,.026],
      [s*.401,-.633,-1.052,.015],[s*.362,-.494,-1.143,.001]],0xfff7df,34,14);
  }
  b.build(parent,satin);
}
function elephantTrunk(parent){
  // The whole trunk bends as one continuous muscle. Taper and transverse folds
  // follow the centreline even when the tip turns up towards the chin.
  const count=116,n=22,pos=new T.BufferAttribute(new Float32Array((count+1)*n*3),3);
  pos.setUsage(T.DynamicDrawUsage);
  const colors=[],index=[],rad=[];
  for(let j=0;j<=count;j++){
    const t=j/count;
    for(let k=0;k<n;k++){
      const a=k*tau/n,crease=t*tau*26.71+.33*sin(3*a+7*t)+.073*sin(8*a);
      const fold=(.5+.5*cos(crease))**3;
      rad.push((.151-.103*t+.007*sin(5*t))*(1-.058*fold+.024*sin(5*a+3*t)));
      const c=C(0x8996a0).multiplyScalar((1-.42*fold+.068*sin(4*a+3*t))*(.96+.05*cos(k*3+j*36)));
      colors.push(c.r,c.g,c.b);
      if(j){
        const lo=(j-1)*n+k,hi=(j-1)*n+(k+1)%n;
        index.push(lo,hi,lo+n,hi,hi+n,lo+n);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);
  const trunk=new T.Mesh(geo,satin);
  trunk.name='Trunk';trunk.frustumCulled=false;trunk.castShadow=true;trunk.receiveShadow=true;parent.add(trunk);
  const tip=group(parent,'Nostrils');
  const b=new Parts();
  b.oval([0,.003,0],[.057,.039,.057],0x909da7,true);
  for(const s of [-1,1])b.oval([s*.021,.036,0],[.013,.005,.021],0x2e373e,true);
  b.oval([0,.022,.038],[.032,.032,.019],0x939fab,true);
  b.build(tip,satin);
  const points=Array.from({length:9},()=>V());
  const path=new T.CatmullRomCurve3(points,false,'catmullrom',.5);
  const at=V(),d=V(),r=V(),u=V(),v=V();
  return (t,c,pace)=>{
    const wave=sin(t*1.86+.293*sin(c)),flex=cos(t*1.37),curve=.049*sin(c-.4)*pace;
    points[0].set(0,.082,-.324);
    points[1].set(0,-.085,-.427);
    points[2].set(.008*wave,-.28,-.479);
    points[3].set(.019*wave,-.501,-.502-.031*flex);
    points[4].set(.038*wave,-.721,-.449-.052*flex);
    points[5].set(.067*wave,-.942+curve,-.296-.065*flex);
    points[6].set(.092*wave,-1.096+curve,-.078-.095*flex);
    points[7].set(.086*wave+.039*sin(c*.44),-1.092+curve+.053*flex,.111-.099*flex);
    points[8].set(.076*wave+.049*sin(c*.44),-.985+curve+.069*flex,.163-.111*flex);
    for(let j=0;j<=count;j++){
      const f=j/count;
      path.getPoint(f,at);path.getTangent(f,d);
      u.crossVectors(d,xAxis).normalize();r.crossVectors(u,d).normalize();
      for(let k=0;k<n;k++){
        const a=k*tau/n,i=j*n+k;
        v.copy(at).addScaledVector(r,rad[i]*cos(a)).addScaledVector(u,rad[i]*sin(a));
        pos.setXYZ(i,v.x,v.y,v.z);
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
    tip.position.copy(at);tip.quaternion.setFromUnitVectors(up,d);
  };
}
const pelt=satin.clone(),plumage=satin.clone();
pelt.color.setHex(0x95a5b2);plumage.color.setHex(0xb7c6d2);
export function lion(yali=false){
  const root=new T.Group();root.name=yali?'Silver Yali':'Ivory sky lion';
  const head=group(root,'Head',[0,2.052,-1.905]);
  body(root);saddle(root);
  if(!yali){mane(head);lionFace(head)}
  const motions=[plume(root)];
  for(let s of [-1,1])motions.push(wing(root,s),paws(root,s,true),paws(root,s,false));
  if(yali){
    root.traverse(o=>{if(o.material===satin)o.material=pelt});
    for(const g of root.children)if(g.name==='Shoulder joint')g.traverse(o=>{if(o.isMesh)o.material=plumage});
    yaliMane(head);yaliFace(head);motions.push(elephantTrunk(head));
  }
  let last=-1,phase=0;
  function animate(t,speed01=0,running=false){
    const dt=last<0?0:max(0,min(.11,t-last));last=t;
    const pace=clamp(speed01);
    phase=(phase+dt*tau*(running?1.12+1.21*pace:.691+.451*pace))%tau;
    head.rotation.x=.072+.031*sin(phase-.65)+.024*sin(2*t);
    head.rotation.y=.067*sin(1.305*t);
    head.rotation.z=.018*cos(1.85*t);
    if(running)head.rotation.x=.006+.029*sin(t*2.019)+.106*pace*cos(phase-.47);
    for(const fn of motions)fn(t,phase,pace,running);
  }
  animate(0);last=-1;
  return {root,animate};
}
