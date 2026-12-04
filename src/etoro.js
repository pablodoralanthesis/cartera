// Rentabilidad mensual y anual oficial de eToro (API pública, claves en los secretos ETORO_API_KEY / ETORO_USER_KEY).
// Lo ejecuta el workflow «Datos del panel»: node src/etoro.js <carpeta data>. Sin claves no hace nada.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const out=process.argv[2]||'data',USER=process.env.ETORO_USER||'As_de_ases',K=process.env.ETORO_API_KEY,U=process.env.ETORO_USER_KEY;
if(!K||!U){console.log('etoro: sin claves, se omite');process.exit(0)}
const BASE='https://public-api.etoro.com';
async function get(p){
 const r=await fetch(BASE+p,{headers:{'x-api-key':K,'x-user-key':U,'x-request-id':crypto.randomUUID(),accept:'application/json'}});
 const txt=await r.text();if(!r.ok)throw new Error(p.replace(USER,'<usuario>')+' → HTTP '+r.status+' '+txt.slice(0,200));
 return JSON.parse(txt);
}
const ymOf=d=>{const x=new Date(d);return [x.getUTCFullYear(),x.getUTCMonth()]};
(async()=>{
 const R={asOf:new Date().toISOString().slice(0,10),m:{},yr:{},src:'eToro API'};
 const put=(list,kind,scale)=>list.forEach(e=>{const d=e.date||e.timestamp,g=Number(e.gain);if(!d||!Number.isFinite(g))return;const [y,mo]=ymOf(d),v=+(g*scale).toFixed(2);
  if(kind==='m'){(R.m[y]||(R.m[y]=Array(12).fill(null)))[mo]=v}else R.yr[y]=v});
 try{
  // v2: valores como fracción decimal (0,06 = 6 %), según la documentación.
  const m=await get('/api/v2/portfolios/'+encodeURIComponent(USER)+'/gain/monthly?count=120'),y=await get('/api/v2/portfolios/'+encodeURIComponent(USER)+'/gain/yearly?count=20');
  console.log('etoro v2: meses',(m.gains||[]).length,'años',(y.gains||[]).length,'ejemplo',JSON.stringify((m.gains||[]).slice(-2)));
  put(m.gains||[],'m',100);put(y.gains||[],'y',100);
 }catch(e){
  console.log('etoro v2 falló:',e.message);
  const j=await get('/api/v1/user-info/people/'+encodeURIComponent(USER)+'/gain');
  const mx=Math.max(...(j.monthly||[]).map(e=>Math.abs(Number(e.gain))||0));const sc=mx<1?100:1;   // unidad sin documentar: si todo es < 1, es fracción
  console.log('etoro v1: meses',(j.monthly||[]).length,'escala',sc,'ejemplo',JSON.stringify((j.monthly||[]).slice(-2)));
  put(j.monthly||[],'m',sc);put(j.yearly||[],'y',sc);
 }
 const ks=Object.keys(R.m).sort();if(!ks.length)throw new Error('eToro no devolvió meses');
 const first=R.m[ks[0]].findIndex(v=>v!=null);R.since=String(first+1).padStart(2,'0')+'/'+ks[0];
 fs.writeFileSync(path.join(out,'rentabilidad.json'),JSON.stringify(R));
 console.log('etoro: guardado',JSON.stringify(R.yr));
})().catch(e=>{console.error('etoro:',e.message);process.exit(0)});
