// Monta el panel: toma estilos, datos y cálculos del HTML original y los coloca en la nueva estructura de vistas.
const fs=require('fs'),path=require('path');
const [,,src,out]=process.argv,dir=__dirname;
const must=(c,m)=>{if(!c)throw new Error(m)};
const h=fs.readFileSync(src,'utf8').replace(/\r\n/g,'\n');
const style=h.slice(h.indexOf('<style>')+7,h.indexOf('</style>'));
must(h.split('<script>').length===2,'se esperaba un solo <script>');
let js=h.slice(h.indexOf('<script>')+8,h.lastIndexOf('</script>'));
const bStart=h.indexOf('<div class="card" id="s-hoy">'),bEnd=h.indexOf('</main>');
must(bStart>0&&bEnd>bStart,'cuerpo no encontrado');
const body=h.slice(bStart,bEnd);
const ids=['s-hoy','s-compuesto','s-proyeccion','s-flujos','s-extracto'];
const pos=ids.map(i=>body.indexOf('<div class="card" id="'+i+'"'));
pos.forEach((p,i)=>must(p>=0&&(i===0||p>pos[i-1]),'sección '+ids[i]+' no encontrada o fuera de orden'));
const seg={};ids.forEach((id,i)=>{seg[id]=body.slice(pos[i],i+1<ids.length?pos[i+1]:body.length)});
const rep1=(s,a,b,what)=>{must(s.split(a).length===2,'reemplazo no único: '+what);return s.split(a).join(b)};
js=rep1(js,'symbol:YF[a.t],marketTime:','symbol:YF[a.t],dayPct:dayPctOf(meta,price),marketTime:','dayPct');
js=rep1(js,'return {start:valid[0],end:valid[valid.length-1]};','return {start:valid[0],end:valid[valid.length-1],closes:valid};','closes');
js=rep1(js,"return {start:valid[0],end:valid[valid.length-1],closes:valid};","const vt=[];closes.forEach((v,i)=>{if(Number(v)>0)vt.push(res.timestamp&&res.timestamp[i])});return {start:valid[0],end:valid[valid.length-1],closes:valid,times:vt};",'fechas de cierre');
const hk='const hist=await yahooMonthlyChange(YF[a.t]);const cur=priceCache[a.t];if(!cur||!(cur.eurValue>0))return;';
js=rep1(js,hk,'const hist=await yahooMonthlyChange(YF[a.t]);const cur=priceCache[a.t];if(!cur)return;cur.closes=hist.closes.slice(-23);cur.times=hist.times.slice(-23);cur.monthPct=(hist.end/hist.start-1)*100;if(!(cur.eurValue>0))throw 0;','guardar cierres');
const hk2='const hist=await yahooMonthlyChange(YF[a.t],range);const cur=priceCache[a.t];if(!cur||!(cur.eurValue>0))throw 0;';
js=rep1(js,hk2,"const hist=await yahooMonthlyChange(YF[a.t],range);const cur=priceCache[a.t];if(cur){cur[key+'Pct']=(hist.end/hist.start-1)*100;if(key==='y1')cur.closesY=hist.closes.slice(-260)}if(!cur||!(cur.eurValue>0))throw 0;",'pct 6m/1a');
js=rep1(js,"'&interval='+(range==='1y'?'1wk':'1d')","'&interval=1d'",'histórico diario de 1 año');
js=rep1(js,"if(c==='EUR')return price;return null;}","if(c==='EUR')return price;if(fxExtra[c]>0)return price*fxExtra[c];return null;}",'divisas extra');
js=rep1(js,'let unitEur=toEUR(price,currency,eurusd,gbpusd);','let unitEur=toEUR(price,currency,eurusd,gbpusd);if(!(unitEur>0))unitEur=await toEURExtra(price,currency);','conversión extra');
js=rep1(js,'INVESTED=14814.37,cash=','INVESTED=14814.37+customCost(),cash=','invertido con añadidos');
js=rep1(js,'const fmt=(n,d=2)=>','loadCustom();const fmt=(n,d=2)=>','cargar añadidos');
const rl='renderLive(total,valid.length,valid.filter(a=>priceCache[a.t].fresh).length);}';
js=rep1(js,rl,rl.slice(0,-1)+'scheduleApp();}','hook precios');
js=rep1(js,'const end=rows[rows.length-1],realEnd=','const end=rows[rows.length-1];lastProj={end,finalYear};scheduleApp();const realEnd=','hook proyección');
must(js.split('YF[a.t]').length>=5,'usos de YF[a.t]');
js=js.split('YF[a.t]').join('(YF[a.t]||a.t)');
const rd=f=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r\n/g,'\n');
let page=rd('shell.html');
const put=(k,v)=>{must(page.split(k).length===2,'marcador '+k);page=page.split(k).join(v)};
put('/*STYLE*/',style+rd('app.css'));
js=rep1(js,"dayPct:dayPctOf(meta,price),marketTime:","dayPct:dayPctOf(meta,price),mtime:Number(meta.regularMarketTime)||0,marketTime:",'hora de cotización');
js=rep1(js,"cur.closes=hist.closes.slice(-23);cur.times=hist.times.slice(-23);","cur.closes=hist.closes.slice(-23);cur.times=hist.times.slice(-23);if(cur.mtime&&cur.price>0&&cur.times.length&&moodDk(cur.mtime)>moodDk(cur.times[cur.times.length-1])){cur.closes.push(cur.price);cur.times.push(cur.mtime)}",'cierre de hoy');
js=rep1(js,"for(const [range,key] of [['6mo','m6'],['1y','y1']])","for(const [range,key] of [['3mo','m3'],['6mo','m6'],['1y','y1']])",'rango 3 meses');
js=rep1(js,"INVESTED=14814.37+customCost(),cash=Math.max(0,CAPTURE-snapTotal),","INVESTED=investedEur(),cash=STATEMENT.cashEur+dcaCash(),",'DCA en vivo');
js=rep1(js,"CAPTURE=17392.35,","CAPTURE=STATEMENT.equityEur,",'patrimonio oficial');
js=rep1(js,"'Efectivo estimado '+peur(cash)+' (captura de '+peur(CAPTURE)+' menos posiciones a precios de la captura); aportaciones posteriores no incluidas. '","'Efectivo según el extracto eToro del '+STATEMENT.dateEs+': '+peur(cash)+' (patrimonio oficial ese día '+peur(CAPTURE)+'). '",'nota efectivo');
js=rep1(js,"if(key==='y1')cur.closesY=hist.closes.slice(-260)}","if(key==='y1'){cur.closesY=hist.closes.slice(-260);cur.timesY=hist.times.slice(-260)}}",'fechas histórico anual');
// Extracto: datos y cifras oficiales inyectados desde statement.json (generado por parse_statement.py).
const st=JSON.parse(rd('statement.json'));
js=rep1(js,'loadCustom();const fmt=','Object.assign(D,{assets:STATEMENT.assets,monthly:STATEMENT.monthly,monthlyFlows:STATEMENT.monthlyFlows});loadCustom();const fmt=','datos del extracto');
const n2=n=>n.toLocaleString('es-ES',{minimumFractionDigits:2,useGrouping:'always'}),S=st.summary,fig=(k,i)=>S[k][i].toFixed(2);
const repAll=(a,b,what)=>{const n=js.split(a).length-1;must(n>=1,'no encontrado: '+what);js=js.split(a).join(b)};
repAll('usdToEur(12396.65)','usdToEur('+fig('Deposits','usd')+')','depósitos');
repAll('eur(14835.53)','usd('+fig('Ending Realized Equity','usd')+')','equity realizado');
repAll('eur(17809.01)','usd('+fig('Ending Unrealized Equity','usd')+')','equity no realizado');
repAll('eur(26.04)','usd('+fig('Profit or Loss (Closed positions only)','usd')+')','P/L cerradas');
repAll('eur(25.96)','usd('+fig('Dividends','usd')+')','dividendos');
repAll('eur(344.70)','usd('+fig('Adjustments','usd')+')','ajustes');
repAll('eur(-39.30)','usd('+fig('Opening and Closing Spread','usd')+')','spreads');
repAll('usdToEur(-82.58)','usdToEur('+fig('Deposit/Withdrawal FX Conversion Fee','usd')+')','comisiones conversión');
repAll('usdToEur(4328.72)','usdToEur('+fig('Transfer to Trading (from eToro Money)','usd')+')','transferencias');
repAll('usdToEur(-458.25)','usdToEur('+fig('Transfer to eToro Money (from Trading)','usd')+')','transferencias salida');
repAll('usdToEur(-59.50)','usdToEur('+fig('Withdrawals','usd')+')','retiradas');
seg['s-proyeccion']=rep1(seg['s-proyeccion'],'value="17392.35"','value="'+st.equityUsd.toFixed(2)+'"','patrimonio inicial');
seg['s-proyeccion']=rep1(seg['s-proyeccion'],'value="14814.37"','value="'+st.realizedUsd.toFixed(2)+'"','capital inicial');
{const m=seg['s-extracto'].match(/<b>Base de partida:<\/b>[^<]*14\/10\/2026\./);must(m,'nota base de partida');
 seg['s-extracto']=seg['s-extracto'].replace(m[0],'<b>Base de partida:</b> extracto eToro del '+st.dateEs+': patrimonio oficial '+n2(st.equityUsd)+' $ (equity no realizado), capital invertido '+n2(st.realizedUsd)+' $ (equity realizado) y efectivo '+n2(st.cashUsd)+' $. '+st.positions_open+' posiciones abiertas reconstruidas desde Account Activity.')}
// Línea de puntos en el año en que el rendimiento acumulado supera lo aportado.
js=rep1(js,"const items=[['Rendimiento sobre la cartera final'",rd('cross.js').trim()+"\nconst items=[['Rendimiento sobre la cartera final'",'línea de cruce');
seg['s-compuesto']=rep1(seg['s-compuesto'],'</div><svg id="compound"','<span><i class="dotl"></i>Año en que el rendimiento acumulado supera lo aportado</span></div><svg id="compound"','leyenda cruce');
ids.forEach(id=>put('<!--SEG:'+id+'-->',seg[id]));   // los segmentos se pegan al final, con todas sus ediciones
const fullJs=('const STATEMENT='+JSON.stringify(st)+';\n'+rd('pre.js')+'\n'+rd('dca.js')+'\n'+rd('hist.js')+'\n'+rd('monthret.js')+'\n'+rd('preview.js')+'\n'+rd('insight.js')+'\n'+rd('extra.js')+'\n'+rd('evo.js')+'\n'+rd('diaria.js')+'\n'+rd('cartera.js')+'\n'+rd('su-core.js')+'\n'+rd('su.js')+'\n'+rd('su-tabs.js')+'\n'+rd('su-gen.js')+'\n'+rd('su-div.js')+'\n'+rd('adddlg.js')+'\n'+js+'\n'+rd('post.js')+'\n'+rd('i18n.js').replace('/*DICT*/{}/*END*/',()=>rd('i18n-en.json'))).split("NumberFormat('es-ES'").join('NumberFormat(LOC').split("toLocaleString('es-ES',{minimumFractionDigits").join('toLocaleString(LOC,{minimumFractionDigits');
must(!/<\/script/i.test(fullJs),'el JS contiene </script');
new Function(fullJs);
put('/*JS*/',fullJs);
// Bloque Mapa / Rentabilidad / Dividendos: va al final de la página porque usa funciones del script principal.
{const i=page.lastIndexOf('</body>');must(i>=0,'falta </body>');page=page.slice(0,i)+rd('lab.html')+page.slice(i)}
fs.writeFileSync(out,page);
console.log('OK',out,page.length,'bytes');
