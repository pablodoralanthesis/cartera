/* ===== Proyección y Extracto eToro ===== */
// Barras por columnas (apiladas o agrupadas); comparte el recuadro y la línea al pasar el ratón con axChart.
// o: {n, cols(i)=[[[valor,color],…],…], lab(i), fy(v), tip(i), H, aria, mark:{i,t}}. Cada columna es una pila.
function barChart(box,o){
 const W=box.clientWidth;if(!W)return;
 const n=o.n,H=o.H||260,C=Array.from({length:n},(_,i)=>o.cols(i)),hi=Math.max(1,...C.flat().map(p=>p.reduce((s,x)=>s+x[0],0))),st=niceStep(hi/4),mx=Math.ceil(hi/st)*st,T=[];for(let v=0;v<=mx+st/9;v+=st)T.push(v);
 const l=14+7*Math.max(...T.map(v=>o.fy(v).length)),r=4,t=o.mark?26:10,b=26,sl=(W-l-r)/n,X=i=>l+(i+.5)*sl,Y=v=>t+(mx-v)/mx*(H-t-b);
 let g=T.map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--bd)"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${o.fy(v)}</text>`).join('');
 const ev=Math.ceil(52/sl);for(let i=(n-1)%ev;i<n;i+=ev)g+=`<text x="${i===n-1?W-r:Math.max(l,X(i))}" y="${H-6}" text-anchor="${i===n-1?'end':'middle'}">${o.lab(i)}</text>`;
 C.forEach((c,i)=>{const bw=sl*(c.length>1?.8:.7)/c.length;c.forEach((p,j)=>{let v0=0;p.forEach(([v,k])=>{if(v>0){const y=Y(v0+v);g+=`<rect x="${(X(i)+(j-c.length/2)*bw).toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1,bw-(c.length>1?1:0)).toFixed(1)}" height="${Math.max(.8,Y(v0)-y).toFixed(1)}" rx="${Math.min(3,bw/4).toFixed(1)}" fill="${k}"/>`;v0+=v}})})});
 if(o.mark){const x=X(o.mark.i),e=o.mark.i>n*.55;g+=`<line x1="${x}" x2="${x}" y1="14" y2="${H-b}" stroke="#d97706" stroke-width="2" stroke-dasharray="4 4"/><text x="${x+(e?-7:7)}" y="16" text-anchor="${e?'end':'start'}" font-weight="600" style="fill:var(--tx)">${o.mark.t}</text>`}
 box.innerHTML=`<div class="su-chbox axbox"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria}" font-size="11.5" fill="var(--mu)">${g}<g class="axx" visibility="hidden"><line y1="${t}" y2="${H-b}" stroke="var(--mu)"/></g></svg><div class="su-tip" hidden></div></div>`;
 box.firstElementChild._ax={o,X,W,ix:x=>Math.max(0,Math.min(n-1,Math.floor((x-l)/sl)))};
}
const tipRows=R=>R.map(([n,v,c])=>`<div>${c?`<span style="color:${c}">●</span> `:''}<span>${n}</span> <b>${v}</b></div>`).join('');
const axEur=v=>v>=1e6?fmt(v/1e6,v%1e6?1:0)+' M'+pSym():v?fmt(v/1e3,v<1e4&&v%1e3?1:0)+' k'+pSym():'0 '+pSym();
const mkpi=(n,v,h)=>`<div class="metric"><span class="muted"><span>${n}</span>${helpIcon(h)}</span><b>${v}</b></div>`;

function simulate(){
 projLabels();syncPlanPm();
 const $=id=>document.getElementById(id),val=id=>+$(id).value||0,start=Math.max(0,val('start'))/projMul(),pm=Math.max(0,val('pm'))/projMul(),step=val('stepup')/100,ret=val('ret')/100,inf=val('infl')/100,div=Math.min(Math.max(0,val('div')/100),Math.max(0,ret)),drip=$('drip').value==='yes';
 const investedStart=Math.max(0,val('investedStart'))/projMul(),yrs=Math.max(1,Math.min(100,Math.floor(val('years')||36))),finalYear=2026+yrs,rows=[{year:2026,nom:start,invested:investedStart}];let capital=start,cash=0,contrib=0,currentPm=pm;
 const tp=priceCache['TSM'],sp=priceCache['SAP.DE'],lp=priceCache['MC.PA'],tsmY=tp&&tp.currency==='USD'&&tp.price>0?4.43/tp.price:.0106,sapY=sp&&sp.price>0?2.5/sp.price:.012,lvY=lp&&lp.price>0?13/lp.price:.034,mRet=Math.pow(1+ret,1/12)-1,tsmAdd=25/fxRate();let tsmV=(tp&&tp.eurValue)||0,sapV=(sp&&sp.eurValue)||0,lvV=(lp&&lp.eurValue)||0;
 const monthlyRate=Math.pow(1+(drip?ret:Math.max(-.99,ret-div)),1/12)-1;
 for(let y=1;y<=yrs;y++){let yearDiv=0;for(let m=0;m<12;m++){tsmV=tsmV*(1+mRet)+tsmAdd;sapV*=1+mRet;lvV*=1+mRet;yearDiv+=(tsmV*tsmY+sapV*sapY+lvV*lvY)/12;capital=capital*(1+monthlyRate)+currentPm;contrib+=currentPm;if(!drip)cash+=Math.max(0,capital)*div/12}rows.push({year:2026+y,nom:capital+cash,invested:investedStart+contrib,yearDiv});currentPm*=1+step}
 const end=rows[rows.length-1],real=r=>r.nom/Math.pow(1+inf,r.year-2026),tax=taxES(end.nom-end.invested,Math.max(0,val('taxtop'))/100),net=end.nom-tax;
 lastProj={end,finalYear};scheduleApp();
 $('projectionKpis').innerHTML=mkpi('Tu cartera en '+finalYear,peur(end.nom),'Valor estimado ese año, sin descontar la inflación.')+mkpi('En dinero de hoy',peur(real(end)),'Lo mismo, descontando la inflación: lo que podrías comprar con ello a precios de hoy.')+mkpi('Dinero aportado',peur(end.invested),'Lo que has puesto hasta hoy más las aportaciones futuras previstas.')+mkpi('Ganancia',peur(end.nom-end.invested),'El valor de la cartera menos el dinero aportado.')+mkpi('Impuestos si vendes en '+finalYear,peur(tax),'IRPF del ahorro en España sobre la ganancia, si vendieras todo de una vez ese año.')+mkpi('Te quedaría tras impuestos',peur(net),'El valor de la cartera menos esos impuestos. En dinero de hoy: '+peur(net/Math.pow(1+inf,yrs))+'.');
 $('projSum').innerHTML=[['Aportas al mes',peur(pm)],['Rentabilidad al año',pct(ret*100)],['Inflación',pct(inf*100)],['Años',yrs]].map(x=>`<span><span>${x[0]}</span> <b>${x[1]}</b></span>`).join('');
 // Un punto real de 2025 por delante de la proyección.
 const all=[{year:2025,nom:10534.88,invested:10979.61/(12374.43/10534.88)},...rows],M=projMul();
 axChart($('projection'),{S:[{n:'Tu cartera',v:all.map(r=>r.nom*M),c:'var(--ac)'},{n:'En dinero de hoy',v:all.map(r=>real(r)*M),c:'#0d9488'},{n:'Dinero aportado',v:all.map(r=>r.invested*M),c:'#d97706'}],lab:i=>all[i].year,fy:axEur,ft:v=>peur(v/M),H:innerWidth<=640?260:340,aria:'Tu cartera, en dinero de hoy y dinero aportado por año'});
 renderClub(rows,finalYear);renderCompound(all);
 $('projectionTable').innerHTML='<tr><th>Año</th><th>Tu cartera</th><th>En dinero de hoy</th><th>Dinero aportado</th><th>Dividendos del año</th></tr>'+rows.map(r=>`<tr><td>${r.year}</td><td>${peur(r.nom)}</td><td>${peur(real(r))}</td><td>${peur(r.invested)}</td><td>${r.yearDiv==null?'—':peur(r.yearDiv)}</td></tr>`).join('')+`<tr class="tot"><td>${finalYear} · tras impuestos (España)</td><td>${peur(net)}</td><td>${peur(net/Math.pow(1+inf,yrs))}</td><td>Impuestos: ${peur(tax)}</td><td>—</td></tr>`;
 $('taxNote').textContent='Impuestos: escala del ahorro del IRPF (19 %, 21 %, 23 %, 27 % y el tipo que indiques arriba desde 300.000 '+pSym()+') sobre la ganancia de '+peur(end.nom-end.invested)+', como si vendieras todo en '+finalYear+'. No incluye dividendos anuales, comisiones futuras, divisa ni volatilidad. El último tramo es 28 % o 30 % según la fuente: confírmalo en la Agencia Tributaria. Orientativo.';
}
// Niveles del Club eToro (umbrales en dólares) y mes estimado en que se alcanzan.
function renderClub(rows,finalYear){
 const now=rows[0].nom,names=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
 document.getElementById('clubTierCards').innerHTML=[['Silver',5000],['Gold',10000],['Platinum',25000],['Platinum+',50000],['Diamond',250000]].map(([n,u])=>{
  const e=u/fxRate(),i=rows.findIndex(r=>r.nom>=e),p=Math.min(100,now/e*100);let when;
  if(i===0)when='Ya alcanzado';else if(i<0)when='No se alcanza en '+finalYear;
  else{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+Math.max(1,Math.ceil((i-1+(e-rows[i-1].nom)/(rows[i].nom-rows[i-1].nom))*12)));when=names[d.getMonth()]+' de '+d.getFullYear()}
  return `<div class="tier-card${i===0?' ok':''}"><b>${n}</b><span class="muted">${PROJ_EUR?fmt(e,0)+' €':fmt(u,0)+' $'}</span><i class="tb"><i style="width:${p.toFixed(1)}%"></i></i><small>${i===0?'<span class="g">✓</span> ':''}<span>${when}</span></small></div>`}).join('');
}
function renderCompound(rows){
 const n=rows.length,last=rows[n-1],gain=r=>r.nom-r.invested,M=projMul();let crossYear=null,crossAcc=null;
 for(let i=1;i<n;i++){const c=rows[i].invested-rows[i-1].invested;if(crossYear===null&&rows[i].nom-rows[i-1].nom-c>c)crossYear=rows[i].year;if(crossAcc===null&&gain(rows[i])>rows[i].invested)crossAcc=rows[i].year}
 document.getElementById('compoundKpis').innerHTML=[['Parte que viene de la rentabilidad',last.nom>0?pct(Math.max(0,gain(last))/last.nom*100):'—','Parte de la cartera de '+last.year+' que viene del interés compuesto y no de dinero aportado por ti ('+peur(gain(last))+' de '+peur(last.nom)+').'],['La cartera gana al año más de lo que aportas',crossYear||'No se alcanza','Primer año en que lo que gana la cartera en ese año es mayor que lo que aportas ese mismo año.'],['Lo ganado supera todo lo aportado',crossAcc||'No se alcanza','Primer año en que la ganancia acumulada es mayor que todo el dinero invertido.']].map(x=>mkpi(...x)).join('');
 barChart(document.getElementById('compound'),{n,H:innerWidth<=640?240:300,aria:'Dinero aportado y rendimiento acumulado por año',lab:i=>rows[i].year,fy:axEur,cols:i=>[[[Math.max(0,Math.min(rows[i].invested,rows[i].nom))*M,'#d97706'],[Math.max(0,gain(rows[i]))*M,'var(--ac)']]],
  mark:crossAcc&&{i:rows.findIndex(r=>r.year===crossAcc),t:innerWidth<=640?crossAcc:crossAcc+': lo ganado supera lo aportado'},
  tip:i=>{const r=rows[i],p=rows[i-1],yc=p&&r.invested-p.invested;return `<b>${r.year}</b>`+tipRows([['Dinero aportado',peur(r.invested),'#d97706'],['Rendimiento acumulado',peur(gain(r)),'var(--ac)'],['Cartera',peur(r.nom)]].concat(p?[['Aportado en el año',peur(yc)],['Rendimiento del año',peur(r.nom-p.nom-yc)]]:[]))}});
}

/* --- Extracto eToro: siempre en dólares, con las cifras de statement.json --- */
function renderKpis(){
 const F=k=>usd(STATEMENT.summary[k].usd),el=document.getElementById('kpis');
 el.innerHTML=mkpi('Patrimonio oficial',F('Ending Unrealized Equity'),'Valor total de la cuenta al cierre del extracto, incluyendo el resultado de posiciones abiertas.')+mkpi('Capital invertido',F('Ending Realized Equity'),'Valor de la cuenta sin contar la ganancia o pérdida de las posiciones que siguen abiertas. eToro lo llama «equity realizado».')+mkpi('Depósitos registrados',F('Deposits'),'Suma de movimientos clasificados como depósitos; no equivale necesariamente a aportación neta tras retiradas.')+mkpi('Dividendos netos',F('Dividends'),'Dividendos registrados después de las retenciones que figuran en el extracto.');
 const G=[['Dinero que entra y sale',[['Depósitos registrados','Deposits','Dinero que llegó desde fuera de eToro.'],['De eToro Money a la cuenta de inversión','Transfer to Trading (from eToro Money)','Traspaso entre tus propias cuentas: no es una aportación nueva.'],['De la cuenta de inversión a eToro Money','Transfer to eToro Money (from Trading)','Traspaso entre tus propias cuentas: no es una retirada.'],['Retiradas','Withdrawals','Dinero que salió de eToro.']]],
  ['Resultado del periodo',[['Ganancia de posiciones cerradas','Profit or Loss (Closed positions only)','Solo lo ya vendido.'],['Dividendos netos','Dividends','Después de retenciones.'],['Ajustes','Adjustments','Otros abonos y cargos que anota eToro.'],['Spreads de apertura y cierre','Opening and Closing Spread','Diferencia entre el precio de compra y el de venta.'],['Comisiones por cambio de divisa','Deposit/Withdrawal FX Conversion Fee','Al ingresar o retirar en euros.']]],
  ['Cuenta al cierre',[['Capital invertido','Ending Realized Equity','Sin la ganancia de lo que sigue abierto.'],['Patrimonio oficial','Ending Unrealized Equity','Con la ganancia de lo que sigue abierto.']]]];
 document.getElementById('summary').innerHTML=G.map(([t,R])=>`<tr class="grp"><th colspan="2">${t}</th></tr>`+R.map(([n,k,d])=>`<tr><td><b>${n}</b><small>${d}</small></td><td>${F(k)}</td></tr>`).join('')).join('');
 document.getElementById('stDate').textContent=STATEMENT.dateEs;
 document.getElementById('stBase').textContent='Al cierre: patrimonio oficial '+usd(STATEMENT.equityUsd)+', capital invertido '+usd(STATEMENT.realizedUsd)+' y efectivo '+usd(STATEMENT.cashUsd)+'. '+STATEMENT.positions_open+' posiciones abiertas.';
}
function renderMonthly(){
 const F=D.monthlyFlows,K=[['Depósitos','var(--ac)'],['Compras de activos','#d97706'],['Traspasos internos','#0d9488']],v=i=>[F[i][1],F[i][3],F[i][2]],mes=i=>MR_MON[F[i][0].slice(5)-1].toLowerCase()+' '+F[i][0].slice(2,4);
 document.getElementById('depositsLeg').innerHTML=K.map(k=>`<span><i style="background:${k[1]}"></i><span>${k[0]}</span></span>`).join('');
 barChart(document.getElementById('deposits'),{n:F.length,H:innerWidth<=640?240:300,aria:'Depósitos, compras y traspasos internos por mes, en dólares',lab:mes,fy:x=>fmt(x,0)+' $',cols:i=>v(i).map((x,j)=>[[x,K[j][1]]]),tip:i=>`<b>${mes(i)}</b>`+tipRows(v(i).map((x,j)=>[K[j][0],usd(x),K[j][1]]))});
}
