// Noticias en español de Yahoo Finanzas (edición es-US) para cada activo de la cartera -> data/noticias-es.json
// Uso: node src/noticias-es.js <carpeta data>. Solo se guardan titulares que parecen españoles; si un activo no tiene, la ficha usa Stock Unlock.
const fs=require('fs'),path=require('path');
const ES=/\b(de|la|el|los|las|en|con|por|para|del|que|se|un|una|su|sus|al|más|tras|sobre|entre|como|ha|es|y)\b/gi;
const isEs=t=>/[áéíóúñ¿¡]/i.test(t)&&(t.match(ES)||[]).length>=2||(t.match(ES)||[]).length>=4;
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function pick(j,t,name){
 const base=t.split(/[.\-=]/)[0],w=String(name||'').split(/[ ,]/)[0]||'',re=new RegExp('\\b'+esc(base)+'\\w?\\b'+(w.length>=4&&!/^(ishares|invesco|vanguard|spdr|amundi|wisdomtree|xtrackers|the|global)$/i.test(w)?'|'+esc(w):''),'i');
 return (Array.isArray(j.news)?j.news:[]).filter(n=>{const ti=String(n.title||'');return isEs(ti)&&(re.test(ti)||(n.relatedTickers||[]).includes(t))&&/^https:\/\//.test(n.link||'')})
  .map(n=>[Number(n.providerPublishTime)||0,String(n.title),String(n.publisher||'Yahoo Finanzas'),String(n.link)]);
}
async function run(out,fetchImpl=fetch){
 let S;try{S=JSON.parse(fs.readFileSync(path.join(out,'stockunlock.json'),'utf8'))}catch(e){return console.error('noticias-es: falta stockunlock.json')}
 const items={};
 for(const [t,v] of Object.entries(S.items)){
  try{const r=await fetchImpl('https://query1.finance.yahoo.com/v1/finance/search?q='+encodeURIComponent(t)+'&newsCount=20&quotesCount=0&lang=es-US&region=US',{headers:{'user-agent':'Mozilla/5.0'}});
   if(!r.ok)throw new Error('HTTP '+r.status);items[t]=pick(await r.json(),t,v.name).sort((a,b)=>b[0]-a[0]).slice(0,12)}
  catch(e){console.error('noticias-es',t,e.message)}
  await new Promise(r=>setTimeout(r,250));
 }
 let old=null;try{old=JSON.parse(fs.readFileSync(path.join(out,'noticias-es.json'),'utf8'))}catch(e){}
 if(old&&old.items)Object.keys(old.items).forEach(t=>{if(!(t in items))items[t]=old.items[t]});
 fs.writeFileSync(path.join(out,'noticias-es.json'),JSON.stringify({updated:new Date().toISOString(),src:'Yahoo Finanzas (es-US)',items}));
 console.log('noticias-es:',Object.entries(items).map(([t,v])=>t+'='+v.length).join(' '));
}
if(require.main===module)run(process.argv[2]||'data').catch(e=>console.error('noticias-es',e.message));
module.exports={pick,isEs,run};
