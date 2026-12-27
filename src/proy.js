/* ===== Proyección y Extracto eToro ===== */
// Barras por columnas (apiladas o agrupadas); comparte el recuadro y la línea al pasar el ratón con axChart.
// o: {n, cols(i)=[[[valor,color],…],…], lab(i), fy(v), tip(i), H, aria}. Cada columna es una pila.
function barChart(box,o){
 const W=box.clientWidth;if(!W)return;
 const n=o.n,H=o.H||260,C=Array.from({length:n},(_,i)=>o.cols(i)),hi=Math.max(1,...C.flat().map(p=>p.reduce((s,x)=>s+x[0],0))),st=niceStep(hi/4),mx=Math.ceil(hi/st)*st,T=[];for(let v=0;v<=mx+st/9;v+=st)T.push(v);
 const l=14+7*Math.max(...T.map(v=>o.fy(v).length)),r=4,t=10,b=26,sl=(W-l-r)/n,X=i=>l+(i+.5)*sl,Y=v=>t+(mx-v)/mx*(H-t-b);
 let g=T.map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--bd)"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${o.fy(v)}</text>`).join('');
 const ev=Math.ceil(52/sl);for(let i=(n-1)%ev;i<n;i+=ev)g+=`<text x="${i===n-1?W-r:Math.max(l,X(i))}" y="${H-6}" text-anchor="${i===n-1?'end':'middle'}">${o.lab(i)}</text>`;
 C.forEach((c,i)=>{const bw=sl*(c.length>1?.8:.7)/c.length;c.forEach((p,j)=>{let v0=0;p.forEach(([v,k])=>{if(v>0){const y=Y(v0+v);g+=`<rect x="${(X(i)+(j-c.length/2)*bw).toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1,bw-(c.length>1?1:0)).toFixed(1)}" height="${Math.max(.8,Y(v0)-y).toFixed(1)}" rx="${Math.min(3,bw/4).toFixed(1)}" fill="${k}"/>`;v0+=v}})})});
 box.innerHTML=`<div class="su-chbox axbox"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria}" font-size="11.5" fill="var(--mu)">${g}<g class="axx" visibility="hidden"><line y1="${t}" y2="${H-b}" stroke="var(--mu)"/></g></svg><div class="su-tip" hidden></div></div>`;
 box.firstElementChild._ax={o,X,W,ix:x=>Math.max(0,Math.min(n-1,Math.floor((x-l)/sl)))};
}
const tipRows=R=>R.map(([n,v,c])=>`<div>${c?`<span style="color:${c}">●</span> `:''}<span>${n}</span> <b>${v}</b></div>`).join('');
const axEur=v=>v>=1e6?fmt(v/1e6,v%1e6?1:0)+' M'+pSym():v?fmt(v/1e3,v<1e4&&v%1e3?1:0)+' k'+pSym():'0 '+pSym();
// Cifras a décadas vista: redondeadas, porque los céntimos darían una precisión que no existe.
const pKpi=v=>{const x=v*projMul(),s=x<1e5?100:1e3;return '≈ '+(x>=1e6?fmt(x/1e6,2)+' M'+pSym():fmt(Math.round(x/s)*s,0)+' '+pSym())},pInt=v=>fmt(v*projMul(),0)+' '+pSym();
const mkpi=(n,v,h,s)=>`<div class="metric"><span class="muted"><span>${n}</span>${helpIcon(h)}</span><b>${v}</b>${s?`<small class="muted">${s}</small>`:''}</div>`;

// Activos que reparten dividendo: su rentabilidad de hoy (dividendo anual por acción de Stock Unlock entre el precio) y lo que recibe cada uno del plan.
function divPayers(){
 const L=planLegs();return D.assets.filter(a=>a.u>0).map(a=>{const d=SU.data[a.t]||{},s=d.stock||{},q=priceCache[a.t]||{};
  return {t:a.t,v:q.eurValue||0,y:s.divRate>0&&q.unitEur>0?s.divRate*suRate(s.mcapCcy)/fxRate()/q.unitEur:d.etf&&d.etf.yield>0?d.etf.yield/100:0,add:(L.find(l=>l.t===a.t)?.usd||0)/fxRate()}}).filter(p=>p.y>0);
}
// La proyección parte del cierre de año más cercano a hoy; al cargar llega hasta 2062.
const Y0=new Date(Date.now()-182*864e5).getFullYear();document.getElementById('years').value=2062-Y0;
// Dividendos brutos del primer año: la suma de los pagos de Cartera → Dividendos entre lo que da este cálculo con el plan sin tocar.
function divScale(){
 const T=divState==='ok'&&window.calendarDividends?window.calendarDividends(Y0+1).reduce((s,r)=>s+r.g,0)/fxRate():0,mRet=Math.pow(1.07,1/12)-1,own=divPayers().reduce((s,p)=>{for(let m=0;m<12;m++){p.v=p.v*(1+mRet)+p.add;s+=p.v*p.y/12}return s},0);
 return T>0&&own>0?T/own:1;
}
function etoroYears(h){
 const last=Number(h?.asOf?.slice(0,4));
 return Object.entries(h?.yr||{}).filter(([y,v])=>/^\d{4}$/.test(y)&&+y>=2025&&+y<=last&&Number.isFinite(v));
}
function annualEtoro(h){
 const years=etoroYears(h);
 return years.length?years.reduce((sum,[,v])=>sum+v,0)/years.length:null;
}
let manualRate=null,rateBusy=false,rateOffline=false,rateChecked=0;
function syncEtoroRate(){
 const auto=document.getElementById('useEtoroRate'),input=document.getElementById('ret'),info=document.getElementById('rateInfo'),en=LANG==='en';
 const rate=auto.checked?annualEtoro(MR_ETORO):null;
 if(rate!==null){
  if(manualRate===null)manualRate=input.value;
  input.readOnly=true;input.value=rate.toFixed(2);
  const list=etoroYears(MR_ETORO).map(([y,v])=>y+' · '+fmt(v,2)+' %').join('  /  ');
  info.textContent=(en?'eToro · Simple average including YTD · ':'eToro · Media simple con el año en curso · ')+list+' = '+fmt(rate,2)+' % · '+MR_ETORO.asOf.slice(0,10).split('-').reverse().join('/')+(rateOffline?(en?' · Saved data':' · Últimos datos guardados'):'');
 }else{
  if(manualRate!==null)input.value=manualRate;
  manualRate=null;input.readOnly=false;
  info.textContent=auto.checked?(en?'Incomplete history. Using manual rate.':'Historial incompleto. Se usa el porcentaje manual.'):'';
 }
}
async function refreshEtoroRate(){
 if(rateBusy||document.hidden||curView!=='proyeccion'||!document.getElementById('useEtoroRate').checked||Date.now()-rateChecked<600000)return;
 rateBusy=true;rateChecked=Date.now();
 try{
  const h=await window.latestEtoroHistory();
  if(annualEtoro(h)===null||h.asOf<MR_ETORO.asOf||!h.m)throw Error();
  Object.assign(MR_ETORO,{m:h.m,yr:h.yr,asOf:h.asOf});rateOffline=false;
 }catch{rateOffline=true}
 finally{rateBusy=false}
 if(document.getElementById('useEtoroRate').checked)simulate();
}
document.getElementById('useEtoroRate').addEventListener('change',()=>{rateChecked=0;simulate()});
document.addEventListener('visibilitychange',refreshEtoroRate);
setInterval(refreshEtoroRate,60000);
function simulate(){
 if(document.getElementById("useEtoroRate").checked||document.getElementById("ret").readOnly||document.getElementById("rateInfo").textContent){syncEtoroRate();refreshEtoroRate()}
 if(curView==='proyeccion'&&divState==='idle')divLoad().then(simulate);
 projLabels();syncPlanPm();
 const $=id=>document.getElementById(id),val=id=>+$(id).value||0,start=Math.max(0,val('start'))/projMul(),pm=Math.max(0,val('pm'))/projMul(),step=Math.max(-.99,val('stepup')/100),ret=Math.max(-.99,val('ret')/100),inf=Math.max(-.5,val('infl')/100),top=Math.min(.6,Math.max(0,val('taxtop')/100)),div=Math.min(Math.max(0,val('div')/100),Math.max(0,ret)),drip=$('drip').value==='yes';
 const investedStart=Math.max(0,val('investedStart'))/projMul(),yrs=Math.max(1,Math.min(100,Math.floor(val('years')||36))),finalYear=Y0+yrs,rows=[{year:Y0,nom:start,invested:investedStart}];let capital=start,cash=0,contrib=0,currentPm=pm;
 const pays=divPayers(),mRet=Math.pow(1+ret,1/12)-1,plan=planUsd()/fxRate()||1,sc=divScale(),edited=$('div').dataset.touched||$('start').dataset.touched;   // si escribes el capital o el dividendo, mandan sobre los activos de hoy
 const monthlyRate=Math.pow(1+(drip?ret:Math.max(-.99,ret-div)),1/12)-1;
 for(let y=1;y<=yrs;y++){let yearDiv=0;for(let m=0;m<12;m++){if(edited)yearDiv+=capital*div/12;else pays.forEach(p=>{p.v=p.v*(1+mRet)+p.add*currentPm/plan;yearDiv+=p.v*p.y/12*sc});capital=capital*(1+monthlyRate)+currentPm;contrib+=currentPm;if(!drip)cash+=Math.max(0,capital)*div/12}rows.push({year:Y0+y,nom:capital+cash,invested:investedStart+contrib,yearDiv:SU.fileState==='ok'?yearDiv:null});currentPm*=1+step}
 const end=rows[rows.length-1],real=r=>r.nom/Math.pow(1+inf,r.year-Y0),tax=taxES(end.nom-end.invested,top),net=end.nom-tax;
 lastProj={end,finalYear};scheduleApp();
 const projectionAmount=v=>Math.abs(v*projMul())>=1e6?'≈ '+pInt(v):pKpi(v);
 $('projectionKpis').innerHTML=mkpi('Tu cartera en '+finalYear,projectionAmount(end.nom),'Valor estimado ese año, sin descontar la inflación.')+mkpi('En dinero de hoy',pKpi(real(end)),'Lo mismo, descontando la inflación: lo que podrías comprar con ello a precios de hoy.')+mkpi('Dinero aportado',pKpi(end.invested),'Lo que has puesto hasta hoy más las aportaciones futuras previstas.')+mkpi('Ganancia',projectionAmount(end.nom-end.invested),'El valor de la cartera menos el dinero aportado.')+mkpi('Impuestos si vendes en '+finalYear,pKpi(tax),'IRPF del ahorro en España sobre la ganancia, si vendieras todo de una vez ese año.')+mkpi('Te quedaría tras impuestos',pKpi(net),'El valor de la cartera menos esos impuestos.','<span>'+pKpi(net/Math.pow(1+inf,yrs))+' en dinero de hoy</span>');
 $('projSum').innerHTML=[['Aportas al mes',peur(pm)],['Rentabilidad al año',pct(ret*100)],['Inflación',pct(inf*100)],['Años',yrs]].map(x=>`<span><span>${x[0]}</span> <b>${x[1]}</b></span>`).join('');
 // Un punto real de 2025 por delante de la proyección.
 const all=Y0===2026?[{year:2025,nom:usdToEur(PRIV['config.json'].cierre2025.nom),invested:usdToEur(PRIV['config.json'].cierre2025.invertido)},...rows]:rows,M=projMul();
 keyDates(all);
 axChart($('projection'),{S:[{n:'Tu cartera',v:all.map(r=>r.nom*M),c:'var(--ac)'},{n:'En dinero de hoy',v:all.map(r=>real(r)*M),c:'#0d9488'},{n:'Dinero aportado',v:all.map(r=>r.invested*M),c:'#d97706'},{n:'Dinero ganado',v:all.map(r=>(r.nom-r.invested)*M),c:'#db4091'}],lab:i=>all[i].year,fy:axEur,ft:v=>pInt(v/M),H:innerWidth<=640?260:340,aria:'Tu cartera, en dinero de hoy, dinero aportado y dinero ganado por año'});
 renderClub(rows,finalYear);
 $('projectionTable').innerHTML='<tr><th>Año</th><th>Tu cartera</th><th>En dinero de hoy</th><th>Dinero aportado</th><th>Dividendos del año</th></tr>'+rows.map(r=>`<tr><td>${r.year}</td><td>${pInt(r.nom)}</td><td>${pInt(real(r))}</td><td>${pInt(r.invested)}</td><td>${r.yearDiv==null?'—':pInt(r.yearDiv)}</td></tr>`).join('')+`<tr class="tot"><td>${finalYear} · tras impuestos (España)</td><td>${pInt(net)}</td><td>${pInt(net/Math.pow(1+inf,yrs))}</td><td>Impuestos: ${pInt(tax)}</td><td>—</td></tr>`;
 $('divNames').textContent=divPayers().map(p=>p.t).join(', ')||'—';
 $('taxNote').textContent='Impuestos: escala del ahorro del IRPF (19 %, 21 %, 23 %, 27 % y, desde 300.000 €, el que indiques arriba) sobre la ganancia de '+pInt(end.nom-end.invested)+', como si vendieras todo en '+finalYear+'. No incluye dividendos anuales, comisiones futuras, divisa ni volatilidad. Orientativo.';
}
// Niveles del Club eToro (umbrales en dólares) y mes estimado en que se alcanzan. eToro mira lo invertido más el efectivo, no el valor de mercado.
function renderClub(rows,finalYear){
 const now=rows[0].invested,names=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
 const T=[['Silver',5000],['Gold',10000],['Platinum',25000],['Platinum+',50000],['Diamond',250000]].map(([n,u])=>({n,u,e:u/fxRate(),i:rows.findIndex(r=>r.invested>=u/fxRate())})),cur=T.filter(t=>t.i===0).pop(),next=T.find(t=>t.i!==0);
 document.getElementById('clubTierCards').innerHTML=[cur,next].filter(Boolean).map(t=>{
  const {n,u,e,i}=t,p=Math.min(100,now/e*100);let when;
  if(t===cur)when='Tu nivel actual';else if(i<0)when='No se alcanza en '+finalYear;
  else{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+Math.max(1,Math.ceil((i-1+(e-rows[i-1].invested)/(rows[i].invested-rows[i-1].invested))*12)));when=names[d.getMonth()]+' de '+d.getFullYear()}
  return `<div class="tier-card${t===cur?' ok':''}"><b>${n}</b><span class="muted">${PROJ_EUR?fmt(e,0)+' €':fmt(u,0)+' $'}</span><i class="tb"><i style="width:${p.toFixed(1)}%"></i></i><small>${t===cur?'<span class="g">✓</span> ':''}<span>${when}</span></small></div>`}).join('');
}
// Los dos años en que la rentabilidad pesa más que lo que aportas.
function keyDates(rows){
 let year=null,acc=null;
 for(let i=1;i<rows.length;i++){const r=rows[i],p=rows[i-1],c=r.invested-p.invested;if(year===null&&r.nom-p.nom-c>c)year=r.year;if(acc===null&&r.nom-r.invested>r.invested)acc=r.year}
 document.getElementById('keyDates').innerHTML=[[year,'la cartera gana al año más de lo que aportas'],[acc,'lo ganado supera todo lo aportado']].filter(k=>k[0]).map(k=>`<button type="button" data-year-index="${rows.findIndex(r=>r.year===k[0])}"><b>${k[0]}</b> <span>${k[1]}</span></button>`).join('');
}

/* --- Extracto eToro: siempre en dólares, con las cifras de statement.json --- */
function renderKpis(){
 const F=k=>usd(STATEMENT.summary[k].usd);
 const G=[['Dinero que entra y sale',[['Depósitos registrados','Deposits','Dinero que llegó desde fuera de eToro.'],['De eToro Money a la cuenta de inversión','Transfer to Trading (from eToro Money)','Traspaso entre tus propias cuentas: no es una aportación nueva.'],['De la cuenta de inversión a eToro Money','Transfer to eToro Money (from Trading)','Traspaso entre tus propias cuentas: no es una retirada.'],['Retiradas','Withdrawals','Dinero que salió de eToro.']]],
  ['Resultado del periodo',[['Ganancia de posiciones cerradas','Profit or Loss (Closed positions only)','Solo lo ya vendido.'],['Dividendos netos','Dividends','Después de retenciones.'],['Ajustes','Adjustments','Otros abonos y cargos que anota eToro.'],['Spreads de apertura y cierre','Opening and Closing Spread','Diferencia entre el precio de compra y el de venta.'],['Comisiones por cambio de divisa','Deposit/Withdrawal FX Conversion Fee','Al ingresar o retirar en euros.']]],
  ['Cuenta el '+STATEMENT.dateEs,[['Capital invertido','Ending Realized Equity','Sin la ganancia de lo que sigue abierto.'],['Patrimonio oficial','Ending Unrealized Equity','Con la ganancia de lo que sigue abierto.']]]];
 document.getElementById('summary').innerHTML=G.map(([t,R])=>`<tr class="grp"><th colspan="2">${t}</th></tr>`+R.map(([n,k,d])=>`<tr><td><b>${n}</b><small>${d}</small></td><td>${F(k)}</td></tr>`).join('')).join('');
 document.getElementById('stDate').textContent=STATEMENT.dateEs;
 document.getElementById('stBase').textContent='Al cierre: patrimonio oficial '+usd(STATEMENT.equityUsd)+', capital invertido '+usd(STATEMENT.realizedUsd)+' y efectivo '+usd(STATEMENT.cashUsd)+'. '+STATEMENT.positions_open+' posiciones abiertas.';
}
function renderMonthly(){
 const F=D.monthlyFlows,K=[['Depósitos','var(--ac)'],['Compras de activos','#d97706'],['Traspasos internos','#0d9488']],v=i=>[F[i][1],F[i][3],F[i][2]],mes=i=>MR_MON[F[i][0].slice(5)-1].toLowerCase()+' '+F[i][0].slice(2,4);
 document.getElementById('depositsLeg').innerHTML=K.map(k=>`<span><i style="background:${k[1]}"></i><span>${k[0]}</span></span>`).join('');
 barChart(document.getElementById('deposits'),{n:F.length,H:innerWidth<=640?240:300,aria:'Depósitos, compras y traspasos internos por mes, en dólares',lab:mes,fy:x=>fmt(x,0)+' $',cols:i=>v(i).map((x,j)=>[[x,K[j][1]]]),tip:i=>`<b>${mes(i)}</b>`+tipRows(v(i).map((x,j)=>[K[j][0],usd(x),K[j][1]]))});
}
