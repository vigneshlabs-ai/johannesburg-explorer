import {countBuildings} from './counts.js'
import {V,clamp} from './scene.js'
// Regional and in-world markers use the same east/south coordinates as the game.
export function properties(ui,data,level,go,surface){
 const {$,$$,india,escape}=ui,kind=india?'sale':'rental'
 const home='https://vigneshlabs-ai.github.io/'+(india?'trichyproperties/index.html':'johannesburg-rentals/')
 const link=name=>home+(india?(name?'?area='+encodeURIComponent(name):'')+'#table':'#design-3')
 $('#game').insertAdjacentHTML('beforeend',`<label class="dynamic" id="propertyToggle"><input id="showProps" type="checkbox" autocomplete="off">View properties</label>
  <div class="dynamic" id="propLayer" hidden><div id="propertyMarkers"></div>
  <section class="glass" id="peek"><button id="regionButton"><strong>Loading ${kind} listings…</strong>
  <canvas width="540" height="290" id="snippet"></canvas><span>Browse all areas ↗</span></button>
  <button aria-label="Collapse property map" id="reduce">−</button></section></div>`)
 const check=$('#showProps'),layer=$('#propLayer'),holder=$('#propertyMarkers'),summary=$('#regionButton strong')
 const [w,h]=data.size,local=a=>a[2]!=null&&(india?Math.abs(a[2])<w-12&&Math.abs(a[3])<h-12:a[2]>-15340&&a[2]<10500&&a[3]>-29400&&a[3]<3400)
 let db,lines,complexes=[],loading,buttons=[],center,prev='',most,loaded=false
 check.checked=false
 const nearest=(x,z)=>most.reduce((best,a)=>{
  const d=Math.hypot(a[2]-x,a[3]-z)
  return d<650&&(!best||d<Math.hypot(best[2]-x,best[3]-z))?a:best
 },null)
 const read=async()=>{if(!loading)loading=Promise.all(['listings','region','complexes'].map(n=>fetch('./'+n+'.json').then(r=>r.json())))
   ;[db,lines,complexes]=await loading;init();refresh().catch(()=>{})
 }
 function init(){
  if(!holder.isConnected)return
  most=db.areas.filter(local)
  holder.replaceChildren()
  buttons=[...complexes.filter(local),...most].map(a=>[a,null])
  center=null
  loaded=true;prev='';paint($('#snippet'),null,1);summary.textContent=db.total.toLocaleString('en-US')+' '+kind+' listings'
 }
 async function refresh(){
  // Read only the two catalogues' JSON data. No third-party script or markup is executed.
  const res=await fetch(home,{credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
  if(!res.ok)return
  const html=await res.text(),counts=new Map(),pins=new Map(db.areas.map(a=>[a[0],a.slice(2)]))
  let total=0,date,next
  if(india){
   const s=html.split('const [head,...data]=')[1]?.split('\n')[0]
   if(!s)return
   const rows=JSON.parse(s.slice(0,s.lastIndexOf(']]')+2)).slice(1)
   if(!rows.length||!rows[0][14])return
   next=countBuildings(rows,true)
   for(let r of rows){
    total++
    for(let name of new Set([r[14],r[15]]))if(name&&pins.has(name))counts.set(name,(counts.get(name)||0)+1)
    if(r[14]&&!pins.has(r[14]))counts.set(r[14],(counts.get(r[14])||0)+1)
   }
   date=html.match(/creators\s*·\s*(\d+ \w+ \d{4})/)?.[1]||rows.map(a=>a[0]).sort().pop()
  }else{
   const pack=html.match(/id="rentalArchive"[^>]*>([^<]+)</)?.[1]
   if(!pack)return
   const stream=new Blob([Uint8Array.from(atob(pack),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
   const content=await new Response(stream).json()
   next=countBuildings(content.rows,false)
   date=content.date.split(',')[0]
   let groups=new Map()
   for(let r of content.rows){if(!r.suburb)continue
    const n=r.suburb;total++;counts.set(n,(counts.get(n)||0)+1)
    if(!groups.has(n))groups.set(n,[])
    if(Number.isFinite(+r.originLon)&&Number.isFinite(+r.originLat))groups.get(n).push([(+r.originLon-28.045)*99885,(-26.198-r.originLat)*111319.49])
   }
   const mid=v=>{v.sort((a,b)=>a-b);let i=v.length>>1;return Math.round((v[i]+v[v.length-1-i])*.5)}
   for(let [k,g] of groups)if(g.length)pins.set(k,[mid(g.map(p=>p[0])),mid(g.map(p=>p[1]))])
  }
  if(!total||!date)return
  if(india)for(let k of ['SMESC Colony','Sundar Nagar','Renga Nagar','KK Nagar','LIC Colony','Ayyappa Nagar','Krishnamoorthy Nagar'])if(!counts.has(k))counts.set(k,0)
  if(next.length)complexes=next
  db={total,date,areas:[...counts].map(([n,c])=>[n,c,...(pins.get(n)||[null,null])]).sort((a,b)=>b[1]-a[1])}
  init()
 }
 function paint(can,selected,zoom){
  const ctx=can.getContext('2d'),W=can.width,H=can.height,small=can.id==='snippet',pin=selected?.[2]!=null
  const cx=pin?selected[2]:india?0:-2360,cz=pin?selected[3]:india?3400:-14400
  const scale=Math.min(W,H)/(small?india?24100:27900:india?40300:32200)*zoom
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#153440';ctx.fillRect(0,0,W,H)
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(scale,scale);ctx.translate(-cx,-cz)
  for(let a of lines){
    ctx.beginPath();ctx.moveTo(a[1],a[2]);for(let i=3;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1])
    if(a[0]<2){ctx.fillStyle=a[0]?'#235244':'#3f899c';ctx.fill()}
    else{ctx.strokeStyle=['','','#59adbc','#365661','#6f898d'][a[0]];ctx.lineWidth=(a[0]===4?2:1)/scale;ctx.stroke()}
  }
  ctx.restore()
  const used=[],hits=[]
  ctx.textAlign='center';ctx.font=small?'bold 21px Inter':'bold 24px Inter';ctx.textBaseline='middle'
  for(let a of selected?[selected,...db.areas.filter(o=>o[0]!==selected[0])]:db.areas){
    if(a[2]===null)continue
    let x=W*.5+(a[2]-cx)*scale,y=H*.5+(a[3]-cz)*scale
    if(x<22||x>W-22||y<19||y>H-19)continue
    if(used.some(([i,j])=>Math.abs(x-i)<62&&Math.abs(y-j)<47)){ctx.fillStyle='#ffe8afa1';ctx.fillRect(x-2,y-2,4,4);continue}
    const main=a===selected,wide=Math.max(42,ctx.measureText(a[1]).width+20)
    ctx.fillStyle=main?'#ffabbe':'#ffe4aa'
    ctx.beginPath();ctx.roundRect(x-wide/2,y-19,wide,38,18);ctx.fill()
    ctx.fillStyle='#152632';ctx.fillText(a[1],x,y+1);used.push([x,y]);hits.push([x,y,a])
    if(!small||used.length<5){
      ctx.save();ctx.font=small?'600 17px Inter':'bold 19px Inter';ctx.lineWidth=5;ctx.strokeStyle='#102c38';ctx.strokeText(a[0],x,y+31);ctx.fillStyle='#fff';ctx.fillText(a[0],x,y+31);ctx.restore()
      used.push([x,y+22])
    }
  }
  return hits
 }
 function browse(selected=null){
  if(!loaded)return
  ui.modal(india?'Properties for sale':'Properties for rent',`<p>${db.total.toLocaleString('en-US')} adverts · ${escape(db.date)}. ${india?'Locality and colony counts can overlap. Areas without a reliable map location appear in the list only.':'Building pins use advertised addresses or estimates. Suburb totals include these listings. Multiple adverts may describe the same unit.'} Verify availability with the source.</p>
    <div class="propertyBrowser"><div><div class="propertyChart"><canvas id="browseMap" width="840" height="660"></canvas><div><button id="zoomPlus" aria-label="Zoom in">+</button><button id="zoomMinus" aria-label="Zoom out">−</button><button id="resetMap">All areas</button></div></div><div id="pickedArea"></div></div>
    <div><input class="search" type="search" placeholder="Find an area or building" aria-label="Find an area or building"><div class="list" id="areaList"></div></div></div>
    <a href="${link()}" rel="noopener" target="_blank">Open ${india?'Trichy Properties':'Johannesburg Rentals'} ↗</a>`,()=>{
    const map=$('#browseMap'),chosen=$('#pickedArea'),list=$('#areaList')
    let zoom=selected?4:1,hits
    function choose(o){
     selected=o
     hits=paint(map,o,zoom)
     chosen.innerHTML=o?`<b>${escape(o[0])} · ${o[1]} ${kind} listing${o[1]===1?'':'s'}</b>
       ${o[4]?'<small>'+escape(o[4])+' · '+escape(o[5])+'</small>':''}
       ${local(o)?'<button id="flyArea">Go there in 3D →</button>':o[2]===null&&!o[4]?'<small>Area location unconfirmed</small>':''}
       <a target="_blank" rel="noopener" href="${link(o[4]||o[0])}">${india?'Open area listings':'Open rentals map'} ↗</a>`:'<small>Choose a count or search for a neighbourhood.</small>'
     if($('#flyArea'))$('#flyArea').onclick=()=>{ui.close();go({name:o[0],area:o[4]||'Area estimate',x:o[2],z:o[3],d:o[4]?128:287,y:o[0]==='Hydro Park'?42:15,note:(o[5]||'Area location')+' · '+o[1]+' '+kind+' listings in the catalogue.'})}
     $$('#areaList button').forEach(b=>b.classList.toggle('active',b.dataset.name===o?.[0]))
    }
    const draw=()=>{
     let norm=n=>n.toLowerCase().replace(/[.\s]/g,'')
     const word=norm($('.search').value)
     let visible=[...db.areas,...complexes].filter(a=>norm(a[0]+' '+(a[4]||'')).includes(word))
     list.innerHTML=visible.map(([n,c,x,z,area])=>`<button data-name="${escape(n)}"><span>${escape(n)}${area?'<small>'+escape(area)+'</small>':''}</span><b>${c}</b></button>`).join('')||'<p>No matching listings</p>'
     $$('#areaList button').forEach((b,i)=>b.onclick=()=>{zoom=4;choose(visible[i])})
    }
    map.onclick=e=>{
     const m=map.getBoundingClientRect(),x=e.offsetX*map.width/m.width,y=e.offsetY*map.height/m.height
     let near=hits.find(([cx,cy])=>Math.abs(cx-x)<31&&Math.abs(cy-y)<26)?.[2]
     if(near){zoom=Math.max(zoom,2);choose(near)}
    }
    $('#zoomPlus').onclick=()=>{zoom=Math.min(30,zoom*1.65);choose(selected)}
    $('#zoomMinus').onclick=()=>{zoom=Math.max(.55,zoom/1.65);choose(selected)}
    $('#resetMap').onclick=()=>{zoom=1;$('.search').value='';draw();choose(null)}
    $('.search').oninput=draw;draw();choose(selected)
   },true)
 }
 $('#regionButton').onclick=()=>browse(center)
 $('#reduce').onclick=()=>{let b=$('#reduce'),c=$('#peek').classList.toggle('reduced');b.textContent=c?'+':'−';b.setAttribute('aria-label',c?'Expand property map':'Collapse property map')}
 check.onchange=()=>{
  layer.hidden=!check.checked
  if(check.checked&&!loading)read().catch(()=>{summary.textContent='Open property catalogue ↗';$('#regionButton').onclick=()=>window.open(link(),'_blank','noopener');loading=null})
 }
 function render(cam,p,q){
  if(layer.hidden||!loaded)return
  const ref=q||p
  const altitude=Math.max(0,cam.position.y-level(ref.x,ref.z)),wide=altitude>700
  const distance=a=>Math.hypot(a[2]-ref.x,a[3]-ref.z)
  const near=[]
  let top,score=Infinity
  for(let item of buttons){
    const [a,b]=item
    const building=!!a[4],d=distance(a)
    const ds=d+(building?0:195)
    if(d<(building?wide?0:q?186:98:q?730:1100)&&ds<score){top=a;score=ds}
    if(d>(building?wide?0:Math.max(480,altitude*3.6):Math.max(2900,altitude*1.5))){if(b&&!b.hidden)b.hidden=true;continue}
    near.push([item,d])
  }
  const k=top?.[0]||'all'
  if(prev!==k){
   prev=k;center=top
   summary.textContent=top?top[0]+' · '+top[1]+(india?' for sale':' for rent'):db.total.toLocaleString('en-US')+' '+kind+' listings'
   paint($('#snippet'),top,top?5:1)
  }
  // Keep the camera, place title and property controls clear of pins.
  const reserved=[...document.querySelectorAll('#peek,#flightLevel,#craftName,.atlas-copy,#mini,#stat,#strip')].map(o=>o.getBoundingClientRect()).filter(a=>a.width&&a.height)
  const used=[]
  near.sort(([a,d],[b,e])=>(a[0]===top?-1:b[0]===top?1:d-e))
  for(let [item,d] of near){
    const a=item[0]
    let b=item[1]
    const pos=V(a[2],level(a[2],a[3])+(a[0]==='Hydro Park'?46:a[4]?surface(a[2],a[3])+6:19),a[3]).project(cam)
    const x=(pos.x+1)*innerWidth/2,y=(1-pos.y)*innerHeight/2
    const room=!reserved.some(b=>x>b.left-107&&x<b.right+107&&y>b.top-23&&y<b.bottom+23)
    const ok=room&&pos.z>0&&pos.z<1&&x>87&&x<innerWidth-87&&y>120&&y<innerHeight-124&&!used.some(([u,t])=>Math.abs(u-x)<206&&Math.abs(t-y)<42)
    if(!ok){if(b&&!b.hidden)b.hidden=true;continue}
    if(!b){
     b=item[1]=document.createElement('button');b.className='propertyPin'+(a[4]?' complex':'')
     b.textContent=a[0]+' · '+a[1]+(india?' for sale':' for rent')
     b.title=(a[5]||'Area estimate')+' · Adverts may overlap'
     b.onclick=()=>browse(a);holder.appendChild(b)
    }
    b.hidden=false;b.style.left=x+'px';b.style.top=y+'px';used.push([x,y])
  }
 }
 return render
}
