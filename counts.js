// A pin groups public adverts. Units can be listed by several agents.
export function countBuildings(rows,india){
 const groups=new Map(),seen=new Set()
 const clean=s=>String(s||'').trim().replace(/\s+/g,' ')
 for(const r of rows){
  let n,area,basis,x=null,z=null,k
  if(india){
   n=clean(r[2]);area=clean(r[14]);basis='Area only'
   if(!n||!area||/^(?:plot|house|land|apartment|independent|studio|commercial|residential|duplex|corner|farm|villa|individual|flat|[0-9]|site|shop|office|south|north|east|west|building|agri|gated|vacant|old|new|ready|budget|premium|bungalow|luxury|road|dtcp)\b/i.test(n))continue
   k=area+'/'+n
  }else{
   const id=r.source+'/'+r.id
   if(!r.id||seen.has(id))continue
   seen.add(id)
   const label=clean(r.originLabel).split(' · ')[0]
   n=label;basis=r.distanceBasis;area=clean(r.suburb)
   if(/\bhydro\s*park\b|\b86\s+grayston\b/i.test(label+' '+clean(r.address))){
    n='Hydro Park';x=908;z=-10917;area='86 Grayston Drive, Sandton';basis='Complex estimate';k=n
   }else{
    if(!/^(Advertised pin|Street address|Complex estimate|Estate estimate)$/.test(basis)||!n||/municipal map area/i.test(n)||!Number.isFinite(+r.originLat)||!Number.isFinite(+r.originLon))continue
    x=Math.round((r.originLon-28.045)*99885);z=Math.round((-26.198-r.originLat)*111319.49)
    if(Math.abs(x)>30000||Math.abs(z)>50000)continue
    if(basis==='Street address'||basis==='Advertised pin')n=n.replace(/,.*$/,'')
    k=area+'/'+n.toLowerCase().replace(/\b(rd|road)\b/g,'rd').replace(/\b(street|st)\b/g,'st').replace(/\b(drive|dr)\b/g,'dr').replace(/[^a-z0-9]/g,'')
   }
  }
  const old=groups.get(k)
  if(old){old[1]++;continue}
  groups.set(k,[n,1,x,z,area,basis])
 }
 return [...groups.values()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
}
