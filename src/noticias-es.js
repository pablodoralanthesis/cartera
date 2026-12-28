// Noticias en español de Yahoo Finanzas (edición es-US) para cada activo de la cartera -> data/noticias-es.json
// Uso: node src/noticias-es.js <carpeta data>. Solo se guardan titulares que parecen españoles; si un activo no tiene, la ficha usa Stock Unlock.
const fs=require('fs'),path=require('path');
const assetHeadline=require('./news-filter.js');
const ES=/\b(de|la|el|los|las|en|con|por|para|del|que|se|un|una|su|sus|al|más|tras|sobre|entre|como|ha|es|y)\b/gi;
const isEs=t=>/[áéíóúñ¿¡]/i.test(t)&&(t.match(ES)||[]).length>=2||(t.match(ES)||[]).length>=4;
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function pick(j,t,name){
 const base=t.split(/[.\-=]/)[0],w=String(name||'').split(/[ ,]/)[0]||'',re=new RegExp('\\b'+esc(base)+'\\w?\\b'),nm=w.length>=4&&!/^(ishares|invesco|vanguard|spdr|amundi|wisdomtree|xtrackers|the|global)$/i.test(w)?new RegExp('\\b'+esc(w)+'\\b','i'):null;   // el ticker, solo en mayúsculas: «Sap» o «cola» no son SAP ni COLA
 return (Array.isArray(j.news)?j.news:[]).filter(n=>{const ti=String(n.title||'');return assetHeadline(t,ti)&&isEs(ti)&&(re.test(ti)||nm&&nm.test(ti)||(n.relatedTickers||[]).includes(t))&&/^https:\/\//.test(n.link||'')})
  .map(n=>[Number(n.providerPublishTime)||0,String(n.title),String(n.publisher||'Yahoo Finanzas'),String(n.link)]);
}
// Noticias genéricas del mercado para los ETF: según el índice o materia prima que siguen (nombre del fondo -> búsqueda + palabras del titular)
const GEN=/renta variable|wall street|ibex|nasdaq|s&p|dow jones|mercados? (financieros|burs[aá]tiles|de valores|globales)|bolsas? (mundial|global|europe|asi[aá]tic|de (valores|nueva york|madrid))|\bfed\b|tipos de inter[eé]s|inversores/i;
const FIN=/precio|cotiza|mercado|bolsa|futuros|\bonzas?\b|xau|xag|d[oó]lar|\bfed\b|inversor|wall street|ibex|nasdaq|puntos|[ií]ndice|tipos|rendimiento|acciones|previsi[oó]n/i,NEG=/medalla|esqu[ií]|balonmano|deport|copa del mundo|campe|tienda|f[uú]tbol|baloncesto|tenis|boxeo|barranco|pescar|joyer[ií]a|\bcenas?\b/i;
const THEMES=[[/nasdaq/i,['Nasdaq','tecnológicas bolsa'],/nasdaq|tecnol|nvidia|apple|microsoft|big tech|chips?|inteligencia artificial/i],
[/s&p ?500|core s&p/i,['S&P 500','Wall Street'],/s&p|wall street|bolsa de (ee|estados)|dow jones|nasdaq|fed\b/i],
[/msci acwi|all country|world|global/i,['bolsa mundial','mercados globales','Wall Street'],GEN],
[/gold|oro/i,['precio del oro','XAU USD','oro onza'],/\boro\b|metales|materias primas|refugio|onza/i],
[/silver|plata/i,['precio de la plata','XAG USD','plata onza'],/\bplata\b|metales|materias primas|onza|oro\b/i],
[/stoxx|europe/i,['bolsa europea','IBEX 35','mercados europeos'],/europ|ibex|dax|stoxx|bce|eurozona|euro\b|cac|bolsas?/i],
[/japan/i,['Nikkei','Japón economía','bolsa Asia'],/jap[oó]n|nikkei|yen|banco de jap|asia|asi[aá]tic|tokio/i],
[/china/i,['Hang Seng','bolsa China','acciones chinas'],/china|chino|hang seng|shanghai|pek[ií]n|asia|asi[aá]tic|yuan/i]];
const ANY=[null,['mercados financieros','bolsa hoy'],GEN];
function themeFor(name){return THEMES.find(t=>t[0].test(name||''))||ANY}
function pickTheme(j,th,t){return (Array.isArray(j.news)?j.news:[]).filter(n=>{const ti=String(n.title||'');return assetHeadline(t,ti)&&isEs(ti)&&th[2].test(ti)&&FIN.test(ti)&&!NEG.test(ti)&&/^https:\/\//.test(n.link||'')}).map(n=>[Number(n.providerPublishTime)||0,String(n.title),String(n.publisher||'Yahoo Finanzas'),String(n.link),1])}
// Respaldo: Google News en español (RSS), con la misma forma que la respuesta de Yahoo para reutilizar los filtros
const dec=x=>x.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
const tg=(x,t)=>{const m=x.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>'));return m?dec(m[1]):''};
async function gnews(q,fetchImpl){
 const r=await fetchImpl('https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:7d')+'&hl=es&gl=ES&ceid=ES:es',{headers:{'user-agent':'Mozilla/5.0 (cartera-panel)'}});
 if(!r.ok)throw new Error('HTTP '+r.status);
 const news=((await r.text()).match(/<item>[\s\S]*?<\/item>/g)||[]).slice(0,30).map(it=>{const pub=tg(it,'source');let title=tg(it,'title');if(pub&&title.endsWith(' - '+pub))title=title.slice(0,-(pub.length+3));return {title,link:tg(it,'link'),publisher:pub||'Google News',providerPublishTime:Math.floor(Date.parse(tg(it,'pubDate'))/1000)||0}});
 return {news};
}
async function run(out,fetchImpl=fetch){
 let S;try{S=JSON.parse(fs.readFileSync(path.join(out,'stockunlock.json'),'utf8'))}catch(e){return console.error('noticias-es: falta stockunlock.json')}
 const items={};
 for(const [t,v] of Object.entries(S.items)){
  try{const r=await fetchImpl('https://query1.finance.yahoo.com/v1/finance/search?q='+encodeURIComponent(t)+'&newsCount=20&quotesCount=0&lang=es-US&region=US',{headers:{'user-agent':'Mozilla/5.0'}});
   if(!r.ok)throw new Error('HTTP '+r.status);items[t]=pick(await r.json(),t,v.name).sort((a,b)=>b[0]-a[0]).slice(0,12)
   const th=v.etf?themeFor(v.name):null;
   if(th)for(const q of th[1]){if(items[t].length>=4)break;try{const r2=await fetchImpl('https://query1.finance.yahoo.com/v1/finance/search?q='+encodeURIComponent(q)+'&newsCount=20&quotesCount=0&lang=es-US&region=US',{headers:{'user-agent':'Mozilla/5.0'}});if(r2.ok){const seen=new Set(items[t].map(x=>x[3]));items[t]=items[t].concat(pickTheme(await r2.json(),th,t).filter(x=>!seen.has(x[3]))).sort((a,b)=>b[0]-a[0]).slice(0,12)}}catch(e){}await new Promise(r=>setTimeout(r,250))}
   if(items[t].length<4){const qs=th&&th!==ANY&&th[1]?th[1]:[String(v.name||t).replace(/\b(ADR|SE|Inc\.?|Ltd\.?|Co\.?|UCITS|ETF|ETC)\b/gi,'').trim().split(/\s+/).slice(0,2).join(' ')];
    for(const q of qs){if(items[t].length>=4)break;try{const g=await gnews(q,fetchImpl),seen=new Set(items[t].map(x=>x[3])),add=(th&&th!==ANY?pickTheme(g,th,t):pick(g,t,v.name));items[t]=items[t].concat(add.filter(x=>!seen.has(x[3]))).sort((a,b)=>b[0]-a[0]).slice(0,12)}catch(e){console.error('noticias-es gnews',t,e.message)}await new Promise(r=>setTimeout(r,1500))}}}
  catch(e){console.error('noticias-es',t,e.message)}
  await new Promise(r=>setTimeout(r,250));
 }
 let old=null;try{old=JSON.parse(fs.readFileSync(path.join(out,'noticias-es.json'),'utf8'))}catch(e){}
 if(old&&old.items)Object.keys(old.items).forEach(t=>{if(!(items[t]||[]).length)items[t]=old.items[t]});
 for(const [t,rows] of Object.entries(items)){
  const seen=new Set();
  items[t]=rows.filter(n=>{const key=n[1].normalize('NFC').trim().toLowerCase();if(!assetHeadline(t,n[1])||seen.has(key))return false;seen.add(key);return true});
 }
 fs.writeFileSync(path.join(out,'noticias-es.json'),JSON.stringify({updated:new Date().toISOString(),src:'Yahoo Finanzas (es-US)',items}));
 console.log('noticias-es:',Object.entries(items).map(([t,v])=>t+'='+v.length).join(' '));
}
if(require.main===module)run(process.argv[2]||'data').catch(e=>console.error('noticias-es',e.message));
module.exports={pick,isEs,run,themeFor,pickTheme,gnews};
