// Fechas de las decisiones de tipos (Fed, BCE y Banco de Japón), leídas de sus webs oficiales.
// Lo usa datos.js; si una web falla o cambia de formato, se conservan las fechas anteriores y el panel avisa.
const MES='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '),mes=s=>MES.indexOf(s.trim().slice(0,3).toLowerCase())+1;
const iso=(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const BANCOS={
 // «January 27-28», «Apr/May 30-1»: cuenta el último día. Ni las votaciones por escrito, «22 (notation vote)», ni las jornadas de estrategia deciden tipos.
 fed:{url:'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',lee:h=>h.split(/(?=\d{4} FOMC Meetings)/).slice(1).flatMap(b=>b.split('fomc-meeting__month').slice(1).filter(x=>!/Strategy Meeting/i.test(x)).map(x=>[x.match(/^[^>]*>(?:\s*<strong>)?\s*([A-Za-z/]+)/),x.match(/fomc-meeting__date[^>]*>\s*([^<]+)</)]).filter(x=>x[0]&&x[1]&&!x[1][1].includes('(')).map(([m,d])=>iso(b.slice(0,4),mes(m[1].split('/').pop()),d[1].match(/(\d+)\D*$/)[1])))},
 // «04/02/2027 … monetary policy meeting in Frankfurt (Day 2), followed by press conference»: la decisión sale el día de la rueda de prensa.
 bce:{url:'https://www.ecb.europa.eu/press/calendars/mgcgc/html/index.en.html',lee:h=>[...h.matchAll(/<dt>\s*(\d\d)\/(\d\d)\/(\d{4})\s*<\/dt>\s*<dd>([^<]*)/g)].filter(x=>/monetary policy meeting[\s\S]*press conference/i.test(x[4])).map(x=>iso(x[3],+x[2],+x[1]))},
 // Primera columna de la tabla de cada año: «Jan. 21 (Thurs.), 22 (Fri.)»
 boj:{url:'https://www.boj.or.jp/en/mopo/mpmsche_minu/index.htm',lee:h=>h.split(/(?=Table : \d{4})/).slice(1).flatMap(b=>[...b.split('</table>')[0].matchAll(/<tr>\s*<td>([\s\S]*?)<\/td>/g)].map(x=>x[1].replace(/<[^>]+>/g,'').split('[')[0]).filter(s=>/\d+\s*\(/.test(s)).map(s=>iso(b.slice(8,12),mes(s.match(/[A-Z][a-z]{2,8}(?=\.?\s*\d)/g).pop()),s.match(/(\d+)\s*\([^)]*\)\s*$/)[1])))}
};
function leer(k,html){
 const d=[...new Set(BANCOS[k].lee(html))].sort();
 if(d.length<4||d.some(x=>!/^20\d\d-(0[1-9]|1[0-2])-\d\d$/.test(x)||new Date(x+'T12:00Z').getUTCDay()%6===0||new Date(x+'T12:00Z').toISOString().slice(0,10)!==x))throw new Error('formato no reconocido');
 return d;
}
async function bancos(prev={},f=fetch,now=Date.now()){
 const out={},hoy=new Date(now-7*864e5).toISOString().slice(0,10);
 for(const k in BANCOS){
  try{const r=await f(BANCOS[k].url,{headers:{'user-agent':'Mozilla/5.0 (cartera-panel)'},signal:AbortSignal.timeout(30000)});if(!r.ok)throw new Error(r.status);
   out[k]={at:new Date(now).toISOString(),d:leer(k,await r.text()).filter(d=>d>=hoy)}}
  catch(e){console.error('bancos',k,e.message);if(prev[k])out[k]=prev[k]}
 }
 return out;
}
module.exports={bancos,leer};
if(require.main===module)bancos().then(b=>console.log(JSON.stringify(b)));
