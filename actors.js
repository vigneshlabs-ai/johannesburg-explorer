import * as THREE from './three.js';

// All meshes use metres, +Y up and -Z forward. Each rigid shape is baked into
// a single colour buffer. Human figures use the same format with a joint index.
const ink = 0x172337, rubber = 0x171b27, glass = 0x244359, shine = 0x51859c;
const steel = 0xabbbc5, white = 0xfff7e7, amber = 0xffab21, red = 0xed302a;
const paint = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.68, metalness:.04 });
const unitBox = new THREE.BoxGeometry();
const unitBall = new THREE.IcosahedronGeometry(1, 0);
const roundBall = new THREE.SphereGeometry(1, 12, 9);
const up = new THREE.Vector3(0,1,0);
class Batch {
  constructor() {
    this.p=[]; this.n=[]; this.c=[]; this.i=[]; this.j=[];
    this.origin = new THREE.Vector3();
    this.joint = -1;
  }
  vertex(v,n,c) {
    this.p.push(v.x + this.origin.x, v.y + this.origin.y, v.z + this.origin.z);
    this.c.push(c.r,c.g,c.b);
    this.n.push(n.x,n.y,n.z);
    if(this.joint >= 0) this.j.push(this.joint,0,0,0);
  }
  shape(g,x,y,z,w,h,d,col,q) {
    let k=this.p.length/3;
    const c=new THREE.Color(col), v=new THREE.Vector3(), n=v.clone();
    const m=new THREE.Matrix4().compose(v.set(x,y,z), q || new THREE.Quaternion(), n.set(w,h,d));
    const normals=new THREE.Matrix3().getNormalMatrix(m);
    for(let a=0;a<g.attributes.position.count;a++) {
      this.vertex(v.fromBufferAttribute(g.attributes.position,a).applyMatrix4(m),
        n.fromBufferAttribute(g.attributes.normal,a).applyNormalMatrix(normals),c);
    }
    const idx=g.index;
    for(let a=0;a<(idx ? idx.count : g.attributes.position.count);a++) this.i.push(k+(idx ? idx.array[a] : a));
  }
  box(x,y,z,w,h,d,c) {this.shape(unitBox,x,y,z,w,h,d,c)}
  ball(x,y,z,w,h,d,c,round=false) {this.shape(round ? roundBall : unitBall,x,y,z,w,h,d,c)}
  rod(from,to,rad,c,top=rad,sides=8) {
    const a=new THREE.Vector3(...from), b=new THREE.Vector3(...to), dir=b.clone().sub(a), mid=a.lerp(b,.5);
    const g=new THREE.CylinderGeometry(top,rad,dir.length(),sides,1,false);
    this.shape(g,mid.x,mid.y,mid.z,1,1,1,c,new THREE.Quaternion().setFromUnitVectors(up,dir.normalize()));
    g.dispose();
  }
  face(arr, col) {
    const k=this.p.length/3,c=new THREE.Color(col);
    const n=new THREE.Triangle(arr[0],arr[1],arr[2]).getNormal(new THREE.Vector3());
    for(let v of arr) this.vertex(v,n,c);
    for(let a=2;a<arr.length;a++) this.i.push(k,k+a-1,k+a);
  }
  // Profile rings are [elevation, width, length, centreZ, chamfer, centreX].
  loft(col,...bands) {
    let previous;
    for(let [y,w,d,z=0,r=.045,x=0] of bands) {
      let u=w/2, v=d/2;
      r=Math.min(r,u*.94,v*.94);
      const ring=[[-u+r,-v],[u-r,-v],[u,-v+r],[u,v-r],[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r]]
        .map(([a,b])=>new THREE.Vector3(a+x,y,b+z));
      if(!previous) this.face(ring,col);
      else for(let a=0;a<8;a++) {
        let b=(a+1)%8;
        this.face([previous[a],ring[a],ring[b],previous[b]],col);
      }
      previous=ring;
    }
    this.face(previous.reverse(),col);
  }
  geometry(){
    const g=new THREE.BufferGeometry();
    for(let [key,a] of [['position',this.p],['normal',this.n],['color',this.c]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(a,3));
    g.setIndex(this.i);
    if(this.j.length){
      g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.j,4));
      g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(this.j.map((_,i)=>i%4===0 ? 1 : 0),4));
    }
    return g;
  }
}

const people = new Map();
const violet=0x6525a7, plum=0x340c5b, jade=0x007e71, lagoon=0x02b29a, braid=0x18111b;

// A curved fan of nine miniature, individually crowned faces surrounds the king.
// Each small face has its own local up direction along the arc.
function royalFan(b,skin,gold,edge,ruby) {
  for(let i=-4;i<=4;i++){
    const a=i*.336, d=Math.sin(a), u=Math.cos(a);
    const point=(x,y,z)=>[d*(.52+y)+u*x,.012+u*(.52+y)-d*x,.037+z];
    const bead=(x,y,z,r,c)=>b.ball(...point(x,y,z),r,r,r,c);
    const band=(y1,y2,r1,r2,c)=>b.rod(point(0,y1,0),point(0,y2,0),r1,c,r2,8);
    band(-.103,-.02,.045,.062,plum);
    b.ball(...point(0,.004,.005),.087,.089,.08,braid);
    b.ball(...point(0,-.012,-.039),.076,.079,.055,skin);
    for(const s of [-1,1]){
      bead(s*.032,.002,-.084,.013,white);
      bead(s*.032,.002,-.093,.008,braid);
      b.rod(point(0,-.028,-.091),point(s*.054,-.035,-.077),.012,braid,.004,4);
      bead(s*.069,-.041,-.019,.014,gold);
    }
    bead(0,.019,-.089,.008,ruby);
    band(.032,.066,.087,.085,gold);
    band(.065,.136,.079,.032,0xc97114);
    band(.082,.095,.069,.067,edge);
    band(.125,.14,.049,.036,gold);
    bead(0,.154,0,.019,edge);
    for(const s of [-1,1])bead(0,.054,s*.085,.019,i%2?0x13dacc:ruby);
    if(i<4){
      const next=(i+1)*.336;
      b.rod(point(0,-.076,.017),[Math.sin(next)*.444,.012+Math.cos(next)*.444,.054],.017,gold,.017,6);
    }
  }
  for(const s of [-1,1])b.rod([s*.079,.127,.107],[s*.382,.265,.055],.018,gold,.038,6);
}
function kingHead(b,skin,gold,edge,ruby) {
  royalFan(b,skin,gold,edge,ruby);
  b.ball(0,.123,.109,.172,.165,.093,braid,true);
  for(const s of [-1,1]){
    // Swept brows, upswept moustache and gold ear discs.
    b.rod([s*.013,.17,-.158],[s*.113,.206,-.143],.017,braid,.011);
    b.rod([0,.096,-.178],[s*.081,.079,-.163],.016,braid,.024);
    b.rod([s*.077,.079,-.164],[s*.12,.097,-.154],.023,braid,.012);
    b.rod([s*.119,.097,-.154],[s*.128,.127,-.144],.012,braid,.002);
    b.ball(s*.155,.116,.052,.06,.119,.091,braid);
    b.ball(s*.164,.073,-.033,.042,.047,.031,gold);
    b.ball(s*.165,.072,-.061,.021,.023,.017,ruby);
  }
  b.rod([0,.051,-.116],[0,-.022,-.143],.056,braid,.007,7);
  b.ball(0,.19,-.158,.011,.032,.007,0xff4f29);
  b.rod([0,.218,0],[0,.264,0],.198,gold,.193,14);
  b.rod([0,.258,0],[0,.402,0],.182,violet,.091,14);
  for(const [y,r] of [[.215,.201],[.266,.193],[.365,.131],[.394,.117]]){
    b.rod([0,y,0],[0,y+.017,0],r,edge,r*.95,14);
  }
  for(let i=0;i<12;i++){
    const x=Math.sin(i*Math.PI/6),z=Math.cos(i*Math.PI/6);
    b.rod([x*.184,.27,z*.184],[x*.094,.397,z*.094],.014,gold,.011,5);
    b.ball(x*.198,.246,z*.198,.017,.018,.017,i%2?plum:ruby);
  }
  for(const s of [-1,1]){
    b.ball(0,.295,s*.191,.071,.098,.03,gold);
    b.ball(0,.295,s*.215,.038,.068,.021,0x04decd);
  }
  b.ball(0,.419,0,.055,.048,.055,edge);
}
function queenHead(b,gold,edge,ruby) {
  // Swept hair, half-moon diadem, jasmine garland and hanging jhumkas.
  b.ball(0,.183,.072,.181,.184,.136,braid,true);
  b.ball(0,.268,.16,.132,.114,.111,braid,true);
  for(const s of [-1,1]){
    b.ball(.075*s,.261,-.047,.102,.107,.09,braid,true);
    b.rod([s*.071,.164,-.158],[s*.109,.177,-.144],.01,braid,.002);
    b.rod([0,.082,-.156],[s*.038,.091,-.151],.009,ruby,.004);
    b.rod([s*.156,.114,-.03],[s*.159,.058,-.033],.012,gold,.009);
    b.rod([s*.16,.033,-.034],[s*.159,.071,-.034],.038,edge,.012,9);
    b.ball(s*.16,.018,-.034,.012,.021,.012,white);
  }
  for(let i=-10;i<=10;i++){
    const ang=i*.159, x=Math.sin(ang), z=Math.cos(ang);
    b.ball(x*.185,.218+z*.049,-z*.181,.018,.023,.019,i%3?gold:edge);
    b.ball(x*.148,.212-z*.091,.147+z*.091,.031,.035,.038,i%4?white:0xf99116);
  }
  b.ball(0,.273,-.188,.042,.061,.022,edge);
  b.ball(0,.273,-.208,.024,.039,.012,ruby);
  b.ball(0,.193,-.157,.012,.012,.007,ruby);
  b.ball(.024,.111,-.174,.009,.009,.009,edge);
}
function royalSilks(b,king,gold,edge,ruby) {
  const base=king?violet:jade, dark=king?plum:0x004e4a, main=king?0xaf5ae4:lagoon;
  b.loft(base,[-.118,.398,.295,0,.058],[-.046,.389,.287,0,.062],[.036,.333,.252,0,.054]);
  for(const s of [-1,1]){
    for(let i=-4;i<=4;i++){
      const x=i*.019, border=Math.abs(i);
      const colour=border===4?edge:border===3?(king?gold:ruby):i%2?base:main;
      const start=king?-.103:.103, end=king?.122:-.122;
      b.rod([start+x,.024,s*.124],[end+x,.429,s*.116],.017,colour,.018,6);
    }
    for(let i=-6;i<=6;i++){
      const x=i*.021;
      b.ball(x,.429-.122*(1-(i/6)**2),s*.144,.016,.018,.016,i%2?edge:gold);
    }
    b.ball(0,.303,s*.15,.041,.049,.026,gold);
    b.ball(0,.302,s*.175,.023,.023,.015,king?0x05e5e7:ruby);
    for(let i=-4;i<=4;i++)b.ball(.037*i,-.017,s*.152,.025,.03,.013,i%2?edge:ruby);
  }
  b.loft(gold,[-.047,.404,.304,0,.062],[.012,.384,.29,0,.066]);
  b.loft(dark,[-.108,.403,.303,0,.059],[-.073,.403,.304,0,.059]);
  const x=king?.125:-.125;
  b.rod([x,.435,.116],[x,.435,-.116],.064,base);
  if(!king){
    // Swathe of fabric wraps diagonally around the waist under the pallu.
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        b.rod([-.152,.13+i*.014,s*.119],[.137,.014+i*.014,s*.13],
           .016,[gold,ruby,base,main,base][i],.018,6);
      }
    }
  }
  // Fan of folded silk, split at the hips to leave room for a full stride.
  for(let i=-3;i<=3;i++){
    b.rod([x*.89+i*.012,-.039,.147],[x*.57+i*.036,-.35+.016*Math.abs(i),.228],
      .014,Math.abs(i)===3?edge:i%2?dark:base,.027,6);
  }
}
function clothes(india,v) {
  // An original ceremonial outfit inspired by Chola-era bronzes.
  const royal=india&&(v===0||v>=14), tier=v===0?0:v-13;
  const hue=(.98+tier*.382)%1, hsl=(h,s,l)=>new THREE.Color().setHSL(h%1,s,l,THREE.SRGBColorSpace).getHex();
  const gold=[0xe5a035,0xffb342,0xd28b48,0xedac55][v%4],edge=0xffdc82,ruby=hsl(hue,.8,.28),silk=hsl(hue,.76,.4),ivory=[0xffe9b5,0xffcda1,0xffe4ce,0xf9eccd,0xf6a142][v%5],green=hsl(hue+.46,.84,.28);


  const king=india&&v===12, queen=india&&v===13;
  const court=royal||king||queen;
  const skin = king?0x874530:queen?0xad6241:(india ? [0xa25b37,0x784128,0xb96c40,0x8a492b] : [0x83452c,0x582d23,0xa05d41,0xb56f4c])[v%4];
  const shirt = king?plum:queen?0x006059:royal?skin:[india ? 0x00a6a4 : 0x04afbc,0xf58333,0x865594,0x3d65bb,0xb9444c,0x609452][v%6];
  const cloth = king?violet:queen?jade:royal?ivory:[0x22304b,0x38465a,0x4d3429][v%3], hair=king||queen?braid:royal&&[15,19,25,32,35].includes(v)?0x514848:0x24191c;
  const pack = india ? 0xf79830 : 0xf07133;
  const b=new Batch(), joints=[];
  function joint(parent,name,x,y,z) {
    const origin = new THREE.Vector3(x,y,z);
    if (parent !== -1) origin.add(joints[parent].origin);
    b.origin=origin;
    b.joint=joints.push({name,parent,x,y,z,origin})-1;
    return b.joint;
  }
  const hip=joint(-1,'Hips',0,.823,0);
  b.loft(cloth,[-.073,.29,.20,0,.047],[.044,.305,.207,0,.06]);
  const body=joint(hip,'Torso',0,.045,0);
  b.loft(shirt,[-.025,.333,.236,0,.054],[.115,.3,.222,0,.06],[.39,.382,.243,0,.06],[.454,.306,.2,0,.055],[.476,.178,.167]);
  b.rod([0,.43,0],[0,.544,0],.076,skin);
  b.rod([0,.449,0],[0,.475,0],.104,white,.102,10);
  if(royal){
    for(const d of [-1,1]){
     b.ball(.081*d,.341,-.088,.114,.092,.061,skin,true)
     b.ball(.138*d,.392,.006,.085,.09,.112,skin,true)
     b.rod([d*.017,.431,-.079],[d*.139,.402,-.082],.012,skin,.008,10)
     for(let j=0;j<3;j++)b.ball(.047*d,.092+.068*j,-.089,.057,.044,.03,skin,true)
    }
    // Draped red silk across the shoulder with two parallel gold borders.
    for(const side of [-1,1]){
      const a=[-.123,.022,side*.092],b1=[.13,.437,side*.088]
      for(let k=-3;k<=3;k++){
        const x=k*.019
        b.rod([a[0]+x,a[1],side*.118],[b1[0]+x,b1[1],side*.121],.016,Math.abs(k)===3?edge:k===1?ruby:silk)
      }
    }
    b.rod([.136,.438,.125],[.136,.438,-.121],.062,silk)
    b.loft(silk,[-.111,.391,.293,0,.069],[-.064,.396,.295,0,.064],[.026,.36,.274,0,.058])
    b.loft(gold,[-.058,.396,.307,0,.062],[.004,.38,.297,0,.067])
    for(const side of [-1,1]){
      for(let j=-3;j<=3;j++)b.ball(j*.043,-.028,side*.151,.024,.024,.014,j%2?edge:green)
      b.ball(0,-.027,.162*side,.059,.055,.021,edge,true)
      b.ball(0,-.027,.184*side,.03,.03,.012,ruby,true)
    }
    // Two strings of gold beads and a pendant.
    for(const row of [0,1]){
      for(let k=-10;k<=10;k++){
        let u=k/10
        b.ball(u*(.129+row*.024),.439-(1-u*u)*(.095+.057*row),-.145,.014,.014,.014,k%2?gold:edge,true)
      }
    }
    b.ball(0,.255,-.145,.045,.049,.021,gold,true)
    b.ball(0,.256,-.165,.021,.029,.012,green,true)
    // Pleated tail of the sash over the back of the wrap.
    for(let k=-3;k<=3;k++){
      const x=k*.018
      b.rod([.097+x,-.047,.143],[.04+x*1.5,-.37+.017*Math.abs(k),.253],.018,Math.abs(k)===3?edge:k%2?silk:ruby)
    }
    b.rod([-.027,-.34,.258],[.11,-.34,.258],.012,gold)
  }else if(king||queen){
    royalSilks(b,king,gold,edge,ruby);
  }else if(!v || v%3===1) {
    for(let s of [-1,1]) {
      b.rod([s*.105,.028,.05],[s*.142,.415,-.063],.036,cloth);
      b.rod([s*.142,.415,-.063],[s*.132,.409,.15],.036,cloth);
      b.rod([s*.107,.064,-.094],[s*.137,.414,-.115],.024,cloth);
    }
    b.loft(ink,[.037,.254,.151,.159],[.081,.293,.18,.165],[.353,.285,.171,.16],[.401,.213,.129,.149]);
    b.loft(pack,[.078,.268,.142,.189],[.33,.271,.134,.195],[.391,.191,.105,.169]);
    b.loft(0xb83b25,[.083,.221,.064,.258],[.174,.227,.072,.26],[.195,.186,.053,.25]);
    b.box(0,.168,.299,.193,.014,.008,0xffc363);
    b.box(0,.282,.266,.068,.068,.014,white);
    b.box(0,.282,.275,.039,.021,.007,0x1e7b85);
    b.rod([-.156,.072,.141],[-.156,.23,.141],.035,0x78d2d2);
    b.rod([-.156,.23,.141],[-.156,.25,.141],.025,white);
  }
  const head=joint(body,'Head',0,.499,0);
  if(court){
   // Smooth cranial vault, tapered jaw and protruding brow. Forward is -Z.
   const sep=.049+(v%3)*.002, jaw=.071+(v%4)*.006
   b.ball(0,.175,.001,.121,.147,.136,skin,true)
   b.ball(0,.113,-.049,.108,.091,.102,skin,true)
   b.ball(0,.066,-.076,jaw,.051,.064,skin,true)
   b.ball(0,.05,-.108,.051,.028,.037,skin,true)
   for(let s of [-1,1]){
    b.ball(s*.121,.141,-.003,.025,.045,.021,skin,true)
    b.ball(s*.124,.141,-.019,.014,.028,.006,0x67392b,true)
    b.ball(s*.059,.115,-.092,.048,.034,.044,skin,true)
    b.ball(s*sep,.152,-.131,.028,.009,.009,0xf2dfc9,true)
    b.ball(s*sep,.152,-.139,.0095,.009,.005,0x301a11,true)
    b.ball(s*sep,.152,-.142,.0053,.0059,.0037,0x130e0f,true)
    b.ball(s*sep-.002,.155,-.146,.0024,.0024,.001,white,true)
    b.rod([s*.02,.153,-.139],[s*sep,.162,-.138],.0024,hair,.0029)
    b.rod([s*sep,.162,-.138],[s*.08,.153,-.119],.003,hair,.0025)
    b.rod([s*.015,.175,-.139],[s*.061,.184,-.128],.0058,hair,.0068)
    b.rod([s*.061,.184,-.128],[s*.088,.171,-.112],.0068,hair,.0025)
    b.rod([0,.078,-.15],[s*.032,.0785,-.142],.0036,0x693328,.0026)
    b.ball(s*.012,.115,-.154,.01,.008,.009,skin,true)
    b.ball(s*.011,.111,-.159,.004,.002,.003,0x4b2920,true)
   }
   b.rod([0,.179,-.132],[0,.119,-.16],.009,skin,.014,14)
   b.ball(0,.119,-.16,.014,.012,.013,skin,true)
   b.ball(0,.071,-.144,.026,.006,.006,0x974636,true)
   b.ball(0,.203,.058,.139,.131,.126,hair,true)
   for(let j=-8;j<=8;j++)for(let k=0;k<5;k++){
    let a=j*.24
    b.ball(.113*Math.sin(a),.22-.049*k,.114*Math.cos(a)+.02,.031,.054,.033,hair,true)
   }
  }else{
  if(queen)b.loft(skin,[.024,.126,.168,-.037,.041],[.139,.28,.287,-.016,.071],[.241,.289,.281,-.01,.069],[.288,.219,.23,0,.08]);
  else b.loft(skin,[.026,.165,.178,-.026,.052],[.116,.29,.283,-.015,.077],[.244,.297,.281,-.01,.069],[.292,.229,.231,0,.08]);
  for(let s of [-1,1]){
    b.ball(s*.146,.143,.002,.033,.053,.036,skin);
    b.ball(s*.065,.15,-.157,.019,.03,.011,ink,true);
    b.ball(s*.06,.16,-.168,.006,.007,.004,white);
    b.rod([s*.039,.2,-.155],[s*.092,.194,-.152],.007,hair);
  }
  b.ball(0,.115,-.159,.025,.021,.018,skin);
  for(const s of [-1,1]) b.rod([0,.082,-.152],[s*.037,.09,-.154],.005,0x562620);
  b.loft(hair,[.109,.237,.156,.071,.038],[.217,.328,.311,-.004,.075],[.277,.323,.33,-.01,.061],[.336,.212,.21,.017,.065]);
  }
  if(royal){
    // Gold diadem, tiered finial and jewelled ear discs.
    for(const s of [-1,1]){
      b.ball(s*.126,.091,-.003,.033,.04,.022,gold,true)
      b.ball(s*.126,.061,0,.019,.021,.017,edge,true)
      b.rod([0,.094,-.171],[s*.048,.083,-.139],.012,hair,.008)
      b.rod([s*.048,.083,-.139],[s*.079,.09,-.122],.008,hair,.002)
      b.ball(s*.118,.095,.105,.079,.135,.087,hair,true)
    }
    b.ball(0,.204,-.135,.005,.015,.008,ruby)
    b.ball(0,.136,.136,.135,.13,.07,hair,true)
    if(v%3!==1){
      for(let i=-12;i<=12;i++){
       const a=i*.099,c=Math.cos(a),d=Math.sin(a),l=(.033+.013*(v%4))*c
       b.rod([.084*d,.064,-.143*c-.011],[.081*d,.039-l,-.13*c-.003],.009,hair,.004,7)
      }
    }
    const crownHeight=[.235,.181,.282,.203,.262][v%5], cap=[.162,.158,.148][v%3];
    for(let i=0;i<=6;i++){
     const u=i/6,rad=cap*(1-.67*u*u), y=.227+crownHeight*u
     b.rod([0,y,0],[0,y+crownHeight/6,0],rad,gold,rad-.016,28)
     b.rod([0,y,0],[0,y+.009,0],rad+.004,edge,rad+.004,32)
     for(let j=0;j<24;j++){
       let a=j*Math.PI/12, x=rad*Math.sin(a),z=rad*Math.cos(a)
       b.ball(x,y+.015,z,.008,.011,.008,i===0&&j%2===0?ruby:i===2&&j%3===0?green:edge,true)
     }
    }
    for(let d of [-1,1]){
     b.ball(0,.277,d*cap,.033,.046,.012,edge,true)
     b.ball(0,.277,d*(cap+.01),.019,.032,.008,green,true)
    }
    b.ball(0,.255+crownHeight,0,.036,.044,.036,gold,true)
    b.ball(0,.306+crownHeight,0,.015,.021,.015,ruby,true)
  }else if(king){
    kingHead(b,skin,gold,edge,ruby);
    joint(body,'Cape',0,.417,.147);
    b.loft(plum,[-.691,.461,.079,.143,.033],[-.218,.352,.064,.06,.024],[0,.377,.061,0,.022]);
    for(let i=-4;i<=4;i++){
      const x=i*.044;
      b.rod([x,0,.015],[x*1.26,-.679,.175],.024,Math.abs(i)===4?gold:i%2?plum:violet,.031,6);
    }
    b.rod([-.223,-.651,.201],[.223,-.651,.201],.018,edge);
    b.ball(0,-.246,.092,.104,.141,.041,gold);
    b.ball(0,-.246,.122,.066,.092,.031,0x05d8d5);
  }else if(queen){
    queenHead(b,gold,edge,ruby);
    joint(head,'Braid',0,.166,.186);
    for(let k=0;k<12;k++){
      const r=.071-.0029*k, y=-k*.053;
      for(const s of [-1,1]){
        b.ball(s*r*.43,y+s*.012,.013,r*.826,r*1.19,r*.95,braid);
      }
      if(k%2===1){
        b.ball(0,y,.021+r,r*.64,r*.64,.016,gold);
        b.ball(0,y,.036+r,r*.32,r*.32,.007,ruby);
      }
    }
    b.rod([0,-.607,.017],[0,-.647,.017],.054,gold,.047,9);
    b.rod([0,-.645,.017],[0,-.73,.017],.029,ruby,.065,9);
  }else{
  for(let k=0;k<7;k++) b.ball(Math.cos(k*6.28/7)*.102,.286+.012*Math.sin(k*3.1),Math.sin(k*6.28/7)*.103,.091,.095,.101,hair);
  b.ball(0,.331,0,.124,.078,.137,hair);
  if(v%3===2){
    b.ball(0,.29,.145,.114,.114,.098,hair,true);
    b.ball(0,.205,.18,.088,.163,.091,hair);
  }
  }
  for(let s of [-1,1]){
    const a=s<0?'L':'R';
    const shoulder=joint(body,'Shoulder'+a,.195*s,.385,0);
    b.ball(0,0,0,.081,.089,.093,shirt);
    b.rod([0,0,0],[s*.017,-.158,0],.077,shirt,.069);
    b.rod([s*.017,-.139,0],[s*.017,-.158,0],.071,court?gold:white,.07);
    if(king){
      b.rod([s*.023,-.04,0],[s*.023,.056,0],.122,gold,.088,10);
      b.ball(s*.11,.012,0,.037,.044,.052,0x04dcd9);
    }
    if(court){
      b.rod([s*.015,-.091,0],[s*.015,-.116,0],.08,gold,.079,12)
      b.ball(s*.084,-.119,0,.025,.044,.037,edge)
    }
    b.rod([s*.016,-.158,0],[s*.021,-.245,0],.055,skin,.047);
    joint(shoulder,'Elbow'+a,.021*s,-.245,0);
    b.ball(0,0,0,.05,.049,.052,skin);
    b.rod([0,0,0],[0,-.213,0],.052,skin,.036);
    b.rod([0,-.161,0],[0,-.188,0],.044,court?gold:s>0 ? shirt : ink);
    if(court)b.rod([0,-.126,0],[0,-.147,0],.05,edge,.05,10)
    if(queen)b.rod([0,-.147,0],[0,-.16,0],.047,ruby,.047,10)
    b.ball(0,-.239,-.007,.046,.068,.053,skin);
    b.ball(-.03*s,-.219,-.039,.027,.038,.025,skin);
    const leg=joint(hip,'Thigh'+a,.086*s,0,0);
    if(court){
      b.loft(cloth,[-.373,.166,.16,.01,.051],[-.27,.204,.22,.02,.052],[-.16,.233,.232,.02,.068],[0,.178,.234,0,.049])
      b.rod([s*.085,0,0],[s*.099,-.325,0],.024,gold,.022)
      b.rod([0,-.287,.01],[0,-.335,.01],.121,gold,.108,12)
      if(queen){
        // Two independent fans at the hip fold with each stride.
        b.loft(jade,[-.372,.257,.279,.007,.049,s*.029],[-.188,.248,.254,0,.046,s*.023],[-.046,.193,.272,0,.039,s*.009]);
        b.loft(ruby,[-.366,.26,.281,.007,.049,s*.029],[-.311,.255,.281,.007,.048,s*.029]);
        b.loft(gold,[-.373,.261,.286,.007,.049,s*.029],[-.352,.262,.284,.007,.049,s*.029]);
        for(let i=-2;i<=2;i++){
          b.rod([s*(-.054+i*.012),-.061,-.128],[s*(-.02+i*.033),-.309,-.131],
            .012,i===-2?gold:i%2?0x04675c:lagoon,.023,6);
        }
        b.rod([s*.099,-.064,-.012],[s*.153,-.32,-.034],.015,gold,.021,6);
      }
    }else b.rod([0,0,0],[0,-.356,0],.085,cloth,.061);
    const knee=joint(leg,'Knee'+a,0,-.356,0);
    if(court){
      b.ball(0,0,0,.082,.086,.087,cloth)
      b.rod([0,0,0],[0,-.16,0],.094,cloth,.086,12)
      b.rod([0,-.128,0],[0,-.18,0],.095,gold,.086,12)
      b.rod([0,-.142,0],[0,-.153,0],.095,ruby,.094,12)
      b.rod([0,-.165,0],[0,-.372,0],.056,skin,.037,10)
      b.rod([0,-.293,0],[0,-.335,0],.055,gold,.055,12)
    }else{
    b.ball(0,0,0,.064,.066,.062,cloth);
    b.rod([0,0,0],[0,-.312,0],.064,cloth,.046);
    b.rod([0,-.302,0],[0,-.362,0],.047,white);
    }
    joint(knee,'Ankle'+a,0,-.36,0);
    if(court){
      b.loft(0x69391c,[-.106,.135,.248,-.046,.038],[-.081,.14,.253,-.046,.042])
      b.loft(skin,[-.081,.132,.24,-.046,.037],[-.036,.124,.215,-.04,.035],[.014,.09,.128,0,.03])
      b.box(0,-.044,-.09,.135,.036,.034,gold)
    }else{
    b.loft(white,[-.106,.139,.25,-.046,.046],[-.069,.14,.264,-.047,.034]);
    b.loft(v%2===0 ? pack : shirt,[-.07,.136,.255,-.046,.039],[-.017,.122,.225,-.04,.033],[.017,.109,.122,0,.027]);
    b.box(0,-.033,.075,.063,.027,.015,white);
    }
  }
  return {joints,geo:b.geometry()};
}

/** Returns an independently posed figure. Drive animate(seconds, pace, jumpPhase)
 *  with a 0–1 pace and jumpPhase from takeoff (0) through landing (1). */
export function person(india=false,variant=0) {
  const n=Math.abs(Math.trunc(variant));
  const v=india&&n>=12?n:n%12, key=Number(india)*12+v;
  if(!people.has(key)) people.set(key,clothes(india,v));
  const {joints,geo}=people.get(key);
  const root=new THREE.Group(), mesh=new THREE.SkinnedMesh(geo,paint);
  root.add(mesh);
  const rig={}, bones=[];
  for(const {name,parent,x,y,z} of joints) {
    const bone=new THREE.Bone();
    bone.name=name;
    bone.position.set(x,y,z);
    (parent<0 ? mesh : bones[parent]).add(bone);
    bones.push(bone);
    rig[name]=bone;
  }
  mesh.bind(new THREE.Skeleton(bones));
  if(india&&(v===0||v>=12)){
    rig.Head.scale.set(.88,.89,.88);
    rig.Torso.scale.set(1.07,.992,1.04);
    root.scale.set(.98+.02*(v%5),1+.011*(v%5),1);
  }
  mesh.castShadow=true;
  mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.3);
  let previous=-1,phase=v*1.236;
  function animate(t,speed=0,jump=0) {
    const m=Math.min(1,Math.max(0,Math.abs(speed)));
    const dt=previous<0 ? 0 : Math.min(.1,Math.max(0,t-previous));
    previous=t;
    phase+=dt*(7.7+6.9*m);
    const air=Math.sin(Math.PI*Math.min(1,Math.max(0,jump))), travel=m*(1-air);
    const swing=Math.sin(phase), lift=Math.cos(phase), rest=Math.sin(2.5*t+v);
    rig.Hips.position.y=.823+.042*travel*swing*swing+.002*rest-.027*air;
    rig.Hips.position.x=.018*travel*lift;
    rig.Hips.rotation.y=-.105*travel*swing;
    rig.Torso.rotation.set(-.055-.214*m-.054*air+.018*rest,.237*travel*swing,.03*lift*travel);
    rig.Head.rotation.set(.063+.15*m+.024*travel*lift,.133*Math.sin(1.35*t+v)*(1-m)-.11*travel*swing,0);
    if(rig.Braid)rig.Braid.rotation.set(-.09-.23*m-.2*air-.049*travel*lift,0,.106*travel*swing+.031*rest);
    if(rig.Cape)rig.Cape.rotation.set(-.025-.19*m-.18*air-.066*travel*lift,0,.064*travel*swing);
    let side=-1;
    for(const a of ['L','R']){
      const stride=side*swing, flex=Math.max(0,side*lift);
      rig['Thigh'+a].rotation.x=.017+(.22+stride*.77)*travel+(side>0 ? 1.23 : .025)*air;
      rig['Knee'+a].rotation.x=-.036-(.22+1.16*flex)*travel-(side>0 ? .95 : 1.21)*air;
      rig['Ankle'+a].rotation.x=.019+(.1-.22*stride-.21*flex)*travel+.25*air;
      rig['Shoulder'+a].rotation.set(-.088-.03*rest-(.18+.84*stride)*travel+(.33-side*.94)*air,0,side*(.117+.08*m+.31*air));
      rig['Elbow'+a].rotation.x=.17+.029*rest+(.9-.22*stride)*travel+.65*air;
      side=1;
    }
  }
  animate(0);
  return {root,animate};
}

function tyre(b,x,r,z,w,simple=false) {
  const s=Math.sign(x)||1;
  const a=x-s*w*.5;
  function disc(start,end,radius,col,n=12) {
    b.rod([a+s*start,r,z],[a+s*end,r,z],radius,col,radius,n);
  }
  disc(0,w,r,rubber,16);
  disc(w,w+.009,r*.74,0x222837);
  disc(w+.009,w+.015,r*.58,steel);
  disc(w+.016,w+.024,r*.34,ink,8);
  if(!simple){
    for(let k=0;k<5;k++){
      const u=k*2*Math.PI/5;
      b.rod([a+s*(w+.022),r,z],[a+s*(w+.022),r+Math.cos(u)*r*.49,z+Math.sin(u)*r*.49],r*.062,white,r*.091,4);
    }
  }
  disc(w+.023,w+.038,r*.175,0xd2dee0,8);
}
function plate(b,y,z,col=white,w=.405) {
  const s=Math.sign(z);
  b.box(0,y,z,w+.041,.132,.025,ink);
  b.box(0,y,z+s*.013,w,.108,.01,col);
  for(let k=-3;k<=3;k++) b.box(k*w*.12,y,z+s*.02,w*(k%3 ? .066 : .039),.065,.004,ink);
}
function vanLights(b,x,z,y) {
  b.box(x,y,z,.143,.478,.063,ink);
  b.box(x,y+.161,z+.023,.127,.107,.047,amber);
  b.box(x,y+.012,z+.023,.127,.143,.047,red);
  b.box(x,y-.122,z+.02,.124,.073,.047,white);
  b.box(x,y-.194,z+.023,.126,.044,.047,red);
}
function hatch(b,c) {
  b.loft(ink,[.177,1.638,3.945,.02,.126],[.379,1.82,4.08,-.01,.19]);
  b.loft(c,[.32,1.81,4.062,-.007,.154],[.68,1.84,4.074,-.014,.202],[.884,1.72,3.79,.12,.186],[.937,1.655,2.875,.486,.104]);
  b.loft(glass,[.911,1.672,2.904,.475,.131],[1.389,1.467,1.957,.67,.158]);
  b.loft(c,[1.379,1.469,1.988,.668,.151],[1.453,1.322,1.817,.666,.114]);
  b.loft(c,[1.351,1.53,.225,1.65,.084],[1.419,1.515,.25,1.665,.083]);
  b.box(0,1.352,1.744,.633,.053,.052,red);
  b.rod([0,1.448,1.246],[0,1.566,1.362],.022,ink,.011);
  for(let s of [-1,1]){
    for(let z of [-1.255,1.255]) tyre(b,s*.814,.328,z,.242);
    b.rod([s*.789,.904,-.962],[s*.683,1.392,-.302],.043,c);
    b.rod([s*.779,.902,1.86],[s*.67,1.376,1.57],.093,c);
    b.rod([s*.824,.91,.34],[s*.722,1.39,.365],.055,ink);
    b.rod([s*.784,.942,-.709],[s*.98,.999,-.687],.034,ink);
    b.loft(c,[.978,.179,.147,-.684,.041,s*.973],[1.068,.16,.122,-.687,.03,s*.973]);
    b.box(s*.978,1.025,-.611,.137,.071,.017,shine);
    b.box(s*.878,.872,.395,.042,.038,2.426,steel);
    for(let z of [.204,1.113]) b.box(s*.9,.772,z,.032,.048,.168,ink);
    b.box(s*.916,.558,.36,.011,.328,.013,0x59452a);
    b.box(s*.875,.243,0,.086,.085,1.89,ink);
    b.box(s*.569,.626,-2.025,.371,.162,.061,white);
    b.box(s*.584,.35,-2.003,.167,.069,.049,0xffdd77);
    b.box(s*.599,.689,1.994,.346,.193,.061,0x842227);
    b.box(s*.583,.721,2.025,.356,.062,.028,0xff3b26);
    b.box(s*.702,.649,2.032,.102,.098,.018,0xff4830);
    b.box(s*.54,.638,2.032,.145,.046,.018,0xffda9b);
    b.box(s*.675,.316,1.985,.175,.039,.061,red);
    b.rod([s*.575,.191,1.909],[s*.575,.191,2.035],.064,steel);
    b.rod([s*.575,.191,2.031],[s*.575,.191,2.045],.048,rubber);
  }
  b.box(0,.44,-2.043,.952,.217,.039,ink);
  b.box(0,.665,-2.053,.637,.05,.035,steel);
  b.box(0,.698,2.026,.137,.053,.026,steel);
  b.box(0,.79,1.997,.857,.023,.034,ink);
  b.box(0,.274,2.022,.875,.076,.035,ink);
  b.loft(ink,[1.448,1.075,.882,.453,.071],[1.46,1.069,.876,.453,.067]);
  b.loft(glass,[1.459,.982,.789,.453,.058],[1.464,.978,.785,.453,.054]);
  b.rod([-.419,1.01,1.866],[.178,.985,1.89],.015,ink);
  plate(b,.485,2.025);
  plate(b,.401,-2.078);
}
function tuk(b) {
  const yellow=0xffbb21, hood=0x22252a, trim=0x147061;
  b.loft(ink,[.154,1.135,2.044,.221,.131],[.268,1.251,2.224,.213,.195]);
  b.loft(yellow,[.244,1.295,1.142,.731,.096],[.389,1.359,1.124,.743,.108]);
  b.loft(yellow,[.339,1.359,.389,1.109,.108],[.884,1.359,.389,1.109,.108]);
  b.box(0,.287,-.083,1.201,.072,1.399,0x47413c);
  b.loft(yellow,[.306,.763,.444,-.896,.122],[.634,1.149,.564,-.938,.141],[1.009,1.27,.493,-.931,.112]);
  b.loft(glass,[1.003,1.238,.213,-1.071,.098],[1.576,1.224,.068,-.795,.032]);
  b.loft(hood,[.846,1.391,.388,1.123,.095],[1.48,1.38,.39,1.109,.102],[1.66,1.304,.34,1.047,.119]);
  b.loft(hood,[1.489,1.427,2.214,.183,.109],[1.706,1.412,2.098,.159,.156],[1.806,1.237,1.936,.181,.196]);
  for(let z of [-.719,.311,1.03]) b.rod([-.545,1.797,z],[.545,1.797,z],.016,0x45474b);
  b.loft(yellow,[1.748,.338,.227,-.669,.035],[1.86,.271,.171,-.662,.04]);
  b.box(0,1.8,-.784,.143,.056,.058,white);
  b.box(0,.468,.718,1.203,.16,.422,0x422c26);
  b.box(0,.841,.941,1.212,.637,.114,0x4a332a);
  b.box(0,.457,-.057,.694,.144,.341,0x59332b);
  b.box(0,.687,.121,.694,.509,.116,0x422c26);
  b.rod([0,.401,-.707],[0,.999,-.641],.042,ink);
  b.rod([-.347,.982,-.641],[.347,.982,-.641],.036,ink);
  // The open front cabin makes the driver visible from both pavements.
  const khaki=0xcfaa70, skin=0x88482b;
  b.loft(khaki,[.548,.34,.265,-.121,.054],[1.047,.413,.24,-.19,.055],[1.119,.201,.192,-.193,.055]);
  b.rod([0,1.08,-.188],[0,1.206,-.2],.079,skin);
  b.loft(skin,[1.16,.141,.183,-.238,.044],[1.283,.267,.261,-.208,.081],[1.377,.259,.25,-.207,.073]);
  b.loft(hood,[1.244,.241,.116,-.13,.026],[1.343,.283,.289,-.205,.064],[1.422,.251,.237,-.193,.064],[1.451,.165,.15,-.18,.05]);
  for(let s of [-1,1]){
    b.box(.056*s,1.282,-.34,.036,.019,.014,ink);
    b.ball(.128*s,1.266,-.182,.035,.046,.031,skin);
    b.rod([.125*s,.543,-.099],[.167*s,.612,-.456],.099,ink,.083);
    b.rod([.167*s,.612,-.456],[.22*s,.342,-.519],.079,ink,.054);
    b.rod([.164*s,1.014,-.192],[.238*s,.888,-.322],.087,khaki,.071);
    b.rod([.238*s,.888,-.322],[.25*s,.827,-.384],.056,skin,.051);
    b.rod([.25*s,.827,-.384],[.248*s,.976,-.639],.052,skin,.039);
    b.ball(.248*s,.989,-.64,.06,.059,.058,skin);
    b.box(s*.633,.581,.575,.059,.509,.786,yellow);
    tyre(b,s*.606,.232,.827,.166,true);
    b.rod([s*.605,.952,-1.127],[s*.595,1.543,-.839],.039,hood);
    b.rod([s*.666,.826,.206],[s*.664,1.597,.186],.042,hood);
    b.rod([s*.66,.856,.206],[s*.66,.856,1.213],.029,trim);
    b.rod([s*.6,.926,-1.084],[s*.773,1.148,-1.028],.014,steel);
    b.ball(s*.773,1.166,-1.039,.064,.085,.044,ink);
    b.box(s*.6,.287,-.188,.139,.056,.774,steel);
    b.box(s*.465,.513,1.31,.124,.194,.052,ink);
    b.box(s*.465,.526,1.345,.109,.108,.024,red);
    b.box(s*.465,.617,1.341,.109,.045,.024,amber);
    b.box(s*.354,.828,-1.198,.163,.103,.064,ink);
    b.box(s*.354,.828,-1.225,.139,.084,.027,amber);
  }
  tyre(b,0,.228,-1.115,.154,true);
  b.rod([0,.344,-1.125],[0,.697,-.973],.062,steel);
  b.rod([0,.654,-1.17],[0,.654,-1.248],.158,steel);
  b.rod([0,.654,-1.234],[0,.654,-1.267],.121,white);
  b.box(0,1.203,1.313,.756,.354,.036,0x10171f);
  b.box(0,1.203,1.337,.682,.293,.014,glass);
  b.box(0,1.339,1.345,.67,.025,.013,shine);
  b.box(0,.812,1.308,1.156,.064,.031,trim);
  for(let n=0;n<3;n++) b.box(0,.502+n*.061,1.314,.535,.029,.019,ink);
  b.box(0,.194,1.323,1.167,.052,.061,steel);
  plate(b,.361,1.31,0xffc334,.367);
}
function passenger(b,bus) {
  const w=bus ? 2.48 : 1.9, len=bus ? 10.33 : 5.115, h=bus ? 3.165 : 2.253;
  const side=w/2, rear=len/2, col=bus ? 0xb83228 : 0xf5f4ef, cream=0xffdf9c;
  const radius=bus ? .486 : .341, bottom=bus ? .382 : .225;
  const belt=bus ? 1.56 : 1.07, top=h-(bus ? .344 : .241);
  const axle=bus ? 2.789 : 1.479, corners=bus ? .136 : .118;
  b.loft(ink,[bottom-.04,w-.207,len-.303,0,.102],[bottom+.147,w-.12,len-.095,0,.12]);
  b.loft(col,[bottom,w-.044,len-.035,0,corners],[bottom+.186,w,len,0,corners],[belt,w,len,0,corners]);
  b.loft(glass,[belt,w-.014,len-.037,0,corners],[top,w-.037,len-(bus ? .142 : .423),bus ? .028 : .161,corners]);
  b.loft(bus ? cream : col,[top-.037,w+.021,len-(bus ? .11 : .396),bus ? .028 : .161,corners],[h-.082,w-.073,len-(bus ? .157 : .502),bus ? .022 : .166,corners],[h,w-.336,len-(bus ? .433 : .776),bus ? .022 : .188,corners]);
  b.box(0,bottom+.104,0,w-.029,.157,len+.063,ink);
  b.box(0,belt-.109,0,w+.017,.183,len+.016,bus ? cream : 0xffbe31);
  b.box(0,belt-.229,0,w+.013,.036,len+.012,bus ? 0xf87334 : 0x209070);
  if(bus){
    for(let z of [-2.46,2.46]) b.box(0,h+.045,z,1.054,.109,1.32,0xc7b590);
    b.box(0,belt-.315,0,w+.016,.061,len+.02,cream);
    b.box(0,bottom+.293,0,w+.015,.042,len+.014,cream);
  }
  let sections=bus ? 9 : 4;
  for(let s of [-1,1]){
    const x=s*side;
    for(let z of [-axle,axle]) tyre(b,s*(side-.084),radius,z,bus ? .273 : .222);
    for(let i=0;i<=sections;i++) {
      const z=(-rear+(bus ? .223 : .255))*(1-2*i/sections);
      b.box(x*.988,(belt+top)*.5,z,.051,top-belt+.036,i===0||i===sections ? .139 : .081,bus ? cream : ink);
    }
    b.box(x*.992,belt+(top-belt)*.836,.059,.017,.155,len-.609,0x345269);
    b.box(x*.997,belt+(top-belt)*.702,.059,.028,.037,len-.609,ink);
    b.box(x*.997,belt+.034,0,.038,.067,len-.309,ink);
    if(bus){
      for(let r=0;r<3;r++) b.box(x,belt+.146+r*.123,.041,.031,.023,len-.374,steel);
      for(let z of [-rear+.774,rear-.774]){
        if(s<0){
          b.box(x,belt-.134,z,.075,2.161,.971,ink);
          for(let o of [-1,1]) b.box(x*1.032,belt-.002,z+o*.215,.028,1.762,.327,glass);
          b.box(x*1.018,bottom+.091,z,.091,.087,.95,steel);
        }
      }
      for(let z of [-1.45,0,1.45]){
        b.box(x,.913,z,.017,.435,1.331,0x942829);
        b.box(x,.903,z,.027,.394,1.272,col);
        b.box(x,1.019,z,.038,.039,.173,ink);
      }
    } else {
      for(let z of [-1.38,-1.17]) b.box(x,.94,z,.073,.047,.134,ink);
      for(let i=0;i<6;i++) b.box(x,.978,-.98+i*.329,.03,.147,.256,[0x267859,0xc43f35,0x20699e][i%3]);
    }
    b.rod([x*.953,top-.152,-rear+.328],[x*1.148,top-.309,-rear+.257],.024,ink);
    b.box(x*1.148,top-.416,-rear+.269,.173,bus ? .388 : .23,.113,ink);
    b.box(x*1.148,top-.416,-rear+.204,.137,bus ? .342 : .192,.019,shine);
    vanLights(b,s*(side-.253),rear,bottom+.511);
    b.box(s*(side-.291),bottom+.475,-rear,.31,.187,.048,white);
    b.box(s*(side-.291),bottom+.614,-rear,.31,.059,.048,amber);
    b.box(s*(side-.278),top+.059,rear-.079,.148,.057,.075,red);
    b.rod([s*.52,belt+.024,-rear+.004],[s*.146,belt+.233,-rear+(bus ? .015 : .073)],.019,ink);
  }
  b.box(0,bottom+.503,-rear,w*.482,.292,.051,ink);
  for(let k=0;k<3;k++) b.box(0,bottom+.409+k*.092,-rear-.027,w*.476,.029,.028,steel);
  if(bus){
    b.box(0,(top+belt)*.5,rear-.018,.049,top-belt,.071,cream);
    b.box(0,(top+belt)*.5,-rear+.043,.062,top-belt,.095,ink);
    for(let k=0;k<4;k++) b.box(0,.845+k*.097,rear,.032+w*.437,.036,.025,0x76282d);
    b.box(0,top-.143,-rear+.045,w-.29,.273,.104,ink);
    b.box(0,top-.143,-rear-.016,w*.532,.043,.023,amber);
  } else {
    b.box(0,top-.051,rear-.042,.435,.061,.059,red);
    b.box(0,belt-.308,rear,.44,.056,.058,ink);
  }
  plate(b,bottom+.267,rear+.013,bus ? 0xffc334 : white,bus ? .495 : .405);
  plate(b,bottom+.267,-rear-.016,bus ? 0xffc334 : white,bus ? .495 : .405);
}

const fleet=new Map();
/** Vehicles share geometry by livery. The car accepts a Three.js colour. */
export function vehicle(type='car',color=0xeaa426) {
  const key=type==='car'?type+new THREE.Color(color).getHexString():type;
  if(!fleet.has(key)){
    const b=new Batch();
    if(type==='auto') tuk(b);
    else if(type==='taxi'||type==='bus') passenger(b,type==='bus');
    else hatch(b,color);
    fleet.set(key,b.geometry());
  }
  const root=new THREE.Group(), mesh=new THREE.Mesh(fleet.get(key),paint);
  mesh.castShadow=true;
  root.add(mesh);
  return root;
}
