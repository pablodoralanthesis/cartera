// Descarga noticias (Google News) y calendario económico (Forex Factory) y los guarda en data/ para el panel.
// Lo ejecuta el workflow «Datos del panel» cada pocas horas: node src/datos.js <carpeta data>
const fs=require('fs'),path=require('path'),{bancos}=require('./bancos.js'),{resultados}=require('./resultados.js');
const out=process.argv[2]||'data';fs.mkdirSync(out,{recursive:true});
const UA={'user-agent':'Mozilla/5.0 (cartera-panel)'};
const Q={
 'CNDX.L':'"Nasdaq 100" OR "Nasdaq Composite"','CSPX.L':'"S&P 500"','IUSQ.DE':'"global stocks" OR "world stocks" OR "MSCI World"',
 'TSM':'TSMC OR "Taiwan Semiconductor"','PPFB.DE':'"gold price" OR "gold prices"','MEUS.L':'"STOXX 600" OR "European stocks" OR "European shares"',
 'WSLV.L':'"silver price" OR "silver prices"','SAP.DE':'"SAP SE" OR "SAP shares" OR "SAP stock"','IJPA.L':'"Nikkei 225" OR "Japanese stocks" OR "Japan stocks"',
 'ICGA.DE':'"Chinese stocks" OR "China stocks" OR "Hang Seng"','MC.PA':'LVMH'
};
const dec=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
const tag=(s,t)=>{const m=s.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>'));return m?dec(m[1]):''};
async function news(){
 const byTitle=new Map();
 for(const [t,q] of Object.entries(Q)){
  try{
   const u='https://news.google.com/rss/search?q='+encodeURIComponent('('+q+') when:3d')+'&hl=en-US&gl=US&ceid=US:en';
   let r=await fetch(u,{headers:UA});if(r.status===429){await new Promise(z=>setTimeout(z,15000));r=await fetch(u,{headers:UA})}if(!r.ok)throw new Error(r.status);
   const xml=await r.text();
   for(const it of (xml.match(/<item>[\s\S]*?<\/item>/g)||[]).slice(0,30)){
    const pub=tag(it,'source');let title=tag(it,'title');if(pub&&title.endsWith(' - '+pub))title=title.slice(0,-(pub.length+3));
    const link=tag(it,'link'),ts=Math.floor(Date.parse(tag(it,'pubDate'))/1000)||0;if(!title||!/^https:\/\//.test(link)||/stock price, news|quote (&|and) history|interactive stock chart|live price|price today|rate today|seasonal returns|options chain|historical data|per gram|24k|rupees|live chart/i.test(title))continue;
    const k=title.toLowerCase().replace(/\W+/g,' ').trim(),o=byTitle.get(k);
    if(o){if(!o.tks.includes(t))o.tks.push(t)}else byTitle.set(k,{title,link,pub,ts,tks:[t]});
   }
  }catch(e){console.error('noticias',t,e.message)}
  await new Promise(r=>setTimeout(r,3000));
 }
 return [...byTitle.values()].sort((a,b)=>b.ts-a.ts).slice(0,400);
}
// Eventos de impacto alto de las monedas que mueven tu cartera.
const CUR={USD:['CSPX.L','CNDX.L','IUSQ.DE','PPFB.DE','WSLV.L','TSM'],EUR:['MEUS.L','SAP.DE','MC.PA'],JPY:['IJPA.L'],CNY:['ICGA.DE']};
const ES=[[/Federal Funds Rate/i,'Decisión de tipos de la Fed'],[/FOMC Press Conference/i,'Rueda de prensa de la Fed'],[/FOMC (Meeting )?Minutes/i,'Actas de la Fed'],[/Non-Farm Employment Change/i,'Empleo de EE. UU. (nóminas no agrícolas)'],[/Unemployment Rate/i,'Tasa de paro'],[/Core CPI/i,'IPC subyacente'],[/^CPI/i,'IPC (inflación)'],[/Core PCE/i,'Deflactor PCE subyacente'],[/Main Refinancing Rate/i,'Decisión de tipos del BCE'],[/ECB Press Conference/i,'Rueda de prensa del BCE'],[/BOJ Policy Rate|Monetary Policy Statement/i,'Decisión del Banco de Japón'],[/Advance GDP|Prelim GDP|GDP q\/q/i,'PIB'],[/Retail Sales/i,'Ventas minoristas'],[/ISM Manufacturing PMI/i,'PMI manufacturero ISM'],[/ISM Services PMI/i,'PMI de servicios ISM'],[/Average Hourly Earnings/i,'Salario medio por hora'],[/BOJ Gov .* Speaks/i,'Habla el gobernador del Banco de Japón'],[/Fed Chair .* Speaks/i,'Habla el presidente de la Fed'],[/ECB President .* Speaks/i,'Habla la presidenta del BCE']];
const PAIS={USD:'EE. UU.',EUR:'Zona euro',JPY:'Japón',CNY:'China'};
// Las acciones que tienes en eToro (stockunlock.js mantiene la lista).
const acciones=()=>{try{return Object.entries(JSON.parse(fs.readFileSync(path.join(out,'stockunlock.json'),'utf8')).items).filter(x=>x[1].k==='stock').map(x=>x[0])}catch(e){return []}};
async function events(){
 const prevF=path.join(out,'eventos.json');let old={},prev=[];try{old=JSON.parse(fs.readFileSync(prevF,'utf8'));prev=old.items||[]}catch(e){}
 const now=new Date().toISOString();let updated=old.updated||now;   // solo avanza si el calendario responde: así el panel sabe si se ha quedado antiguo
 let cur=[];
 try{const r=await fetch('https://nfs.faireconomy.media/ff_calendar_thisweek.json',{headers:UA});if(!r.ok)throw new Error(r.status);
  cur=(await r.json()).filter(e=>e.impact==='High'&&CUR[e.country]).map(e=>{const es=ES.find(x=>x[0].test(e.title));return {ts:Math.floor(Date.parse(e.date)/1000),ti:(es?es[1]:e.title)+' · '+PAIS[e.country],orig:e.title,t:CUR[e.country]}});updated=now;
 }catch(e){console.error('eventos',e.message)}
 const key=e=>e.ts+'|'+e.orig,m=new Map();prev.concat(cur).forEach(e=>m.set(key(e),e));
 const lim=Date.now()/1000-7*86400;return {updated,bancos:await bancos(old.bancos),res:await resultados(acciones(),old.res),items:[...m.values()].filter(e=>e.ts>lim).sort((a,b)=>a.ts-b.ts)};
}
(async()=>{
 const N=await news(),E=await events(),now=new Date().toISOString();
 if(N.length)fs.writeFileSync(path.join(out,'noticias.json'),JSON.stringify({updated:now,items:N}));
 fs.writeFileSync(path.join(out,'eventos.json'),JSON.stringify(E));
 console.log('noticias',N.length,'eventos',E.items.length,'bancos',Object.entries(E.bancos).map(([k,v])=>k+':'+v.d.length).join(' '),'resultados',JSON.stringify(E.res));
})();
