/* ===== Ideas de moneyheap: ficha del activo, indicadores técnicos, próximos eventos y noticias agrupadas ===== */

// --- Ficha: datos fijos de cada posición (qué es, qué lo suele mover y activos parecidos) ---
const ABOUT={
 'CNDX.L':{k:'ETF · Nasdaq-100',d:'Replica las 100 mayores empresas no financieras del Nasdaq, muy concentradas en tecnología (Apple, Microsoft, Nvidia, Amazon…).',mv:['Resultados de las grandes tecnológicas','Tipos de interés de la Fed: tipos altos castigan a las empresas de crecimiento','Inversión en inteligencia artificial y semiconductores','Cambio EUR/USD (cotiza en dólares)'],sim:['CSPX.L','EQQQ.DE','QQQ']},
 'CSPX.L':{k:'ETF · S&P 500',d:'Replica las 500 mayores empresas de EE. UU.; acumula dividendos.',mv:['Beneficios empresariales de EE. UU.','Decisiones de la Fed y datos de inflación y empleo','Peso alto de tecnología (≈ un tercio del índice)','Cambio EUR/USD'],sim:['VUAA.DE','IUSQ.DE','SPY']},
 'IUSQ.DE':{k:'ETF · MSCI ACWI (mundial)',d:'Acciones de países desarrollados y emergentes; EE. UU. pesa en torno a dos tercios.',mv:['Bolsa de EE. UU.','Crecimiento económico mundial','Dólar frente al euro'],sim:['VWCE.DE','CSPX.L']},
 'TSM':{k:'Acción · Semiconductores',d:'TSMC fabrica chips por encargo para Apple, Nvidia, AMD y otros; es el mayor fabricante de chips avanzados del mundo.',mv:['Demanda de chips para IA','Ventas mensuales (las publica cada mes)','Tensiones entre China, Taiwán y EE. UU.','Aranceles y controles a la exportación'],sim:['NVDA','ASML','AVGO','SMH']},
 'PPFB.DE':{k:'ETC · Oro físico',d:'Cada participación está respaldada por oro guardado en cámaras acorazadas.',mv:['Tipos de interés reales','Fortaleza del dólar','Compras de bancos centrales','Momentos de miedo en los mercados'],sim:['SGLD.L','GLD','WSLV.L']},
 'MEUS.L':{k:'ETF · STOXX Europe 600',d:'600 empresas grandes y medianas de 17 países europeos.',mv:['Decisiones del BCE','Crecimiento de la zona euro','Bancos, salud e industria (los sectores con más peso)'],sim:['VEUR.L','EXSA.DE']},
 'WSLV.L':{k:'ETC · Plata física',d:'Respaldado por plata física. Es más volátil que el oro: parte de la demanda es industrial (placas solares, electrónica).',mv:['Precio del oro','Demanda industrial y solar','Dólar y tipos de interés'],sim:['PPFB.DE','SLV']},
 'SAP.DE':{k:'Acción · Software',d:'Mayor empresa de software de Europa: programas de gestión (ERP) para empresas, cada vez más en la nube.',mv:['Crecimiento de la nube en sus resultados trimestrales','Gasto de las empresas en tecnología','Productos de IA'],sim:['ORCL','MSFT','CRM']},
 'IJPA.L':{k:'ETF · MSCI Japan',d:'Grandes y medianas empresas japonesas.',mv:['Cambio del yen','Política del Banco de Japón','Exportadores (automóvil, electrónica)'],sim:['SJPA.L','EWJ']},
 'ICGA.DE':{k:'ETF · Bolsa china',d:'Acciones de empresas chinas.',mv:['Estímulos del Gobierno chino','Sector inmobiliario chino','Relación comercial con EE. UU.'],sim:['FXI','MCHI']},
 'MC.PA':{k:'Acción · Lujo',d:'LVMH: Louis Vuitton, Dior, Moët Hennessy, Tiffany, Sephora…',mv:['Consumo de lujo en China y EE. UU.','Turismo','Resultados trimestrales de ventas'],sim:['RMS.PA','KER.PA','CFR.SW']}
};

// --- Indicadores técnicos calculados con los cierres diarios del último año ---
function rsi14(c){const n=14;if(c.length<n+2)return null;let g=0,l=0;for(let i=1;i<=n;i++){const d=c[i]-c[i-1];if(d>0)g+=d;else l-=d}g/=n;l/=n;for(let i=n+1;i<c.length;i++){const d=c[i]-c[i-1];g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n}return l===0?100:100-100/(1+g/l)}
function dailySd(c,n){const s=Math.max(1,c.length-n),r=[];for(let i=s;i<c.length;i++)r.push(Math.log(c[i]/c[i-1]));if(r.length<5)return null;const mu=r.reduce((a,b)=>a+b,0)/r.length;return Math.sqrt(r.reduce((a,b)=>a+(b-mu)*(b-mu),0)/(r.length-1))*100}
function techOf(c){
 const last=c.length-1;if(last<20)return null;const px=c[last],avg=n=>c.length>=n?c.slice(-n).reduce((a,b)=>a+b,0)/n:null;
 const m50=avg(50),m200=avg(200),y=c.slice(-252),hi=Math.max(...y),lo=Math.min(...y),sd=dailySd(c,21);
 return {rsi:rsi14(c),m50:m50?(px/m50-1)*100:null,m200:m200?(px/m200-1)*100:null,hi:(px/hi-1)*100,lo:(px/lo-1)*100,vol:sd==null?null:sd*Math.sqrt(252),full:c.length>=240};
}
function techCard(x,I){
 const T=techOf(I.c);if(!T)return '';
 const m=(l,v,s)=>`<div class="metric"><span class="muted">${l}</span><b>${v}</b>${s?`<small class="muted">${s}</small>`:''}</div>`,pc=v=>v==null?'—':`<span class="${v>=0?'g':'r'}">${sgn(v)}${pct(v)}</span>`;
 const rs=T.rsi==null?null:Math.round(T.rsi),rsTxt=rs==null?'':rs>=70?'sobrecompra (≥ 70)':rs<=30?'sobreventa (≤ 30)':'zona normal';
 const notes=[];
 if(T.m50!=null&&T.m200!=null)notes.push(T.m50>=0&&T.m200>=0?'Cotiza por encima de sus medias de 50 y 200 sesiones: tendencia de fondo positiva.':T.m50<0&&T.m200<0?'Cotiza por debajo de sus medias de 50 y 200 sesiones: tendencia de fondo débil.':'Está entre sus medias de 50 y 200 sesiones: señales mixtas.');
 if(T.hi>-2)notes.push('Está cerca de su máximo '+(T.full?'de 52 semanas':'del periodo')+'.');
 return `<div class="card"><div class="lbl">Indicadores técnicos</div><div class="mgrid">${m('RSI (14 sesiones)',rs==null?'—':rs,rsTxt)}${m('Frente a la media de 50 sesiones',pc(T.m50))}${m('Frente a la media de 200 sesiones',pc(T.m200),T.m200==null?'hacen falta 200 cierres':'')}${m(T.full?'Desde el máximo de 52 semanas':'Desde el máximo del periodo',pc(T.hi))}${m(T.full?'Desde el mínimo de 52 semanas':'Desde el mínimo del periodo',pc(T.lo))}${m('Volatilidad (1 mes, anualizada)',T.vol==null?'—':pct(T.vol))}</div>${notes.length?`<p class="muted" style="margin:10px 0 0">${notes.join(' ')}</p>`:''}<p class="muted" style="font-size:12px;margin:6px 0 0">Calculado con los cierres diarios de Yahoo Finance en la moneda de cotización.</p></div>`;
}

// --- La respuesta corta: por qué se ha movido en la última sesión ---
function shortAnswer(x,I,news,S){
 if(x.day==null)return '';
 const c=I.c,sd=dailySd(c,63),z=sd?Math.abs(x.day)/sd:0,t=esc(x.a.t);
 const others=S.L.filter(y=>y.day!=null&&y.a.t!==x.a.t),avg=others.length?others.reduce((a,y)=>a+y.day,0)/others.length:null;
 let s=`${t} ${x.day>=0?'sube':'baja'} un ${pct(Math.abs(x.day))} en la última sesión, `+(z>=2?'<b>un movimiento fuerte</b> para lo que suele moverse':z>=1?'algo más de lo habitual':'dentro de su movimiento normal')+(sd?` (suele variar ±${fmt(sd,2)} % al día).`:'.');
 if(avg!=null)s+=Math.sign(avg)===Math.sign(x.day)&&Math.abs(avg)>=Math.abs(x.day)*.5?` Se mueve en línea con el resto de tu cartera (media ${sgn(avg)}${pct(avg)}), así que parece un movimiento general del mercado.`:` El resto de tu cartera hace ${sgn(avg)}${pct(avg)} de media, así que el movimiento es más propio de ${t}.`;
 const n=news.filter(n=>n.ts&&Date.now()/1000-n.ts<3*86400).sort((a,b)=>b.ts-a.ts)[0];
 return `<div class="card shortans"><div class="lbl">La respuesta corta</div><p class="why" style="margin:8px 0 0">${s}</p>${n?`<p class="muted" style="margin:10px 0 0">Titular reciente que puede estar relacionado: <a href="${suOk(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a> <span>(${esc(n.pub)}, ${ago(n.ts)})</span></p>`:''}</div>`;
}
function aboutCard(t){
 const A=ABOUT[t];if(!A)return '';
 return `<div class="card"><div class="lbl">Sobre ${esc(t)}</div><p style="margin:8px 0 4px"><span class="tagp">${esc(A.k)}</span></p><p class="why" style="margin:8px 0">${esc(A.d)}</p><div class="lbl" style="margin-top:12px">Qué lo suele mover</div><ul style="margin:6px 0 0">${A.mv.map(v=>`<li>${esc(v)}</li>`).join('')}</ul><div class="lbl" style="margin-top:12px">Parecidos</div><div class="chips">${A.sim.map(s=>`<a class="chip" href="#/t/${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div></div>`;
}
// Se añade a la página del activo sin tocar lo que ya había.
const _renderAsset=renderAsset;
renderAsset=function(S){
 _renderAsset(S);
 let x=S.L.find(y=>y.a.t===curAsset),preview=false;
 if(!x){const pt=cleanSym(curAsset);if(!pt||previewState[pt]!=='ok')return;x=assetStats(previewAsset(pt));preview=true}
 const el=document.getElementById('assetBody'),I=insight(x),news=preview?(previewNews[x.a.t]||[]):newsItems.filter(n=>n.t===x.a.t);
 const head=el.querySelector('.since')||el.querySelector('.ahead');if(head)head.insertAdjacentHTML('afterend',shortAnswer(x,I,news,S));
 const disc=el.querySelector('.disc');if(disc)disc.insertAdjacentHTML('beforebegin',techCard(x,I)+aboutCard(x.a.t));
};

// Datos que actualiza cada pocas horas el workflow «Datos del panel» (src/datos.js): noticias de Google News y calendario económico.
const DATA_URL='https://pablodoralanthesis.github.io/cartera/data/';let remNewsEs=null,remNews=null,remEvents=null,remBancos=null,remRes=null,remIdx=null,dataReady=false;const DATA_AT={};   // archivo → de cuándo es (ms); null = no se ha podido leer
(async()=>{const F=[...(LANG==='en'?[['noticias.json',j=>remNews=j.items]]:[]),['eventos.json',j=>{remEvents=j.items;remBancos=j.bancos;remRes=j.res}],['dca.json',j=>dcaMergeRemote(j.list)],['posiciones.json',j=>useRealPositions(j)],['divcheck.json',j=>{remDiv=j}],['su-cats.json',j=>{SUCATS=j.items;try{if(curView==='asset')renderApp()}catch(e){}}],['noticias-es.json',j=>{remNewsEs=j.items;try{if(curView==='asset'||curView==='dashboard'||curView==='daily')renderApp()}catch(e){}}],['indices.json',j=>remIdx=j],['rentabilidad.json',j=>{if(j.m&&j.yr&&j.asOf){MR_ETORO.m=j.m;MR_ETORO.yr=j.yr;MR_ETORO.asOf=j.asOf}}]];
 // Se descargan a la vez y se aplican en este orden.
 const J=F.map(([f])=>PRIV[f]||fetch(DATA_URL+f+'?v='+Math.floor(Date.now()/6e5),{credentials:'omit',signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.json():null).catch(()=>null));
 for(let i=0;i<F.length;i++){const f=F[i][0];try{const j=await J[i];DATA_AT[f]=j?j.updated?Date.parse(j.updated):j.asOf?Date.parse(j.asOf)+864e5:Date.now():null;if(j)F[i][1](j)}catch(e){DATA_AT[f]=null;console.warn(f,e)}}
 dataReady=true;document.dispatchEvent(new Event('posiciones'));scheduleApp()})();
// Posiciones reales de eToro (API, leídas en GitHub cada 3 h): sustituyen unidades y coste del extracto + compras simuladas.
let realPos=null;
const _applyLegs=applyLegs;applyLegs=function(e,sign){if(realPos)return;_applyLegs(e,sign)};
function useRealPositions(j){
 if(!j||!Array.isArray(j.assets)||!j.assets.length||Date.now()-Date.parse(j.updated)>3*86400e3)return;
 const by={};j.assets.forEach(x=>by[x.symbol]=x);
 realPos={updated:j.updated,by,cashUsd:j.cashUsd,missing:j.assets.filter(x=>!D.assets.some(a=>a.t===x.symbol))};
 D.assets.forEach(a=>{if(a.custom)return;const x=by[a.t];a.u=x?x.units:0;a.cost=x?x.investedUsd:0;a.first=x&&x.first?x.first.slice(0,10):'';a.exu=x&&x.exu;const q=priceCache[a.t];if(q&&q.unitEur>0)q.eurValue=q.unitEur*a.u});
 eToroPrices();afterDcaChange();
}
// Si no hay un precio de Yahoo más reciente que la lectura de eToro, vale el precio por unidad de eToro (en dólares).
const pxOk=(t,unitEur)=>{const x=realPos&&realPos.by[t],e=x&&x.units>0?usdToEur(x.valueUsd/x.units):0;return !(e>0)||Math.abs(unitEur/e-1)<=.25};   // un precio que se aleja más de un 25 % del de eToro no se cree
function eToroPrices(){
 if(!realPos)return;const at=Date.parse(realPos.updated);
 D.assets.forEach(a=>{const x=realPos.by[a.t],q=priceCache[a.t]||{};if(a.custom||!x||!(x.units>0&&x.valueUsd>0)||(q.fresh||q.mtime*1000>at)&&pxOk(a.t,q.unitEur))return;
  const u=x.valueUsd/x.units,unitEur=usdToEur(u),inEur=q.currency==='EUR';
  priceCache[a.t]=Object.assign(q,{price:inEur?unitEur:u,currency:inEur?'EUR':'USD',unitEur,eurValue:unitEur*a.u,symbol:'eToro',mtime:0,marketTime:new Date(at).toLocaleString('es-ES'),fresh:false})});
}
const _renderDca=renderDca;renderDca=function(){_renderDca();if(!realPos)return;const d=new Date(realPos.updated).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 const el=document.getElementById('dcaCard');if(el&&!el.querySelector('.realnote'))el.querySelector('.dhow').insertAdjacentHTML('beforeend',`<p class="muted realnote"><b>Unidades reales:</b> las posiciones vienen de eToro (${d}), así que las compras de arriba ya están incluidas en ellas y no se suman dos veces.</p>`)};
// Compras mensuales calculadas en GitHub: rellenan los meses que este navegador no tiene (lo marcado como «Deshacer» aquí se respeta).
function dcaMergeRemote(list){
 if(!Array.isArray(list))return;let ch=false;
 list.forEach(e=>{if(!e||!(e.ym>STATEMENT.ym)||!Array.isArray(e.legs)||!e.legs.length||dcaStore.skip.includes(e.ym))return;const loc=dcaStore.list.find(x=>x.ym===e.ym);if(loc&&dcaApplied(loc))return;
  if(loc)dcaStore.list=dcaStore.list.filter(x=>x!==loc);const c=JSON.parse(JSON.stringify(e));dcaStore.list.push(c);applyLegs(c,1);ch=true});
 if(ch){saveDca();afterDcaChange()}
}
function eurMonths(m){const FX=remIdx&&remIdx.m&&remIdx.m['EURUSD=X'];if(!FX)return null;const o={};Object.keys(m).forEach(y=>o[y]=m[y].map((v,i)=>{if(v==null)return null;const f=FX[y]&&FX[y][i];return f==null?null:((1+v/100)/(1+f/100)-1)*100}));return o}
