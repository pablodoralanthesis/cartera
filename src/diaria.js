/* ===== Edición diaria: Resumen, Movimientos, Rentabilidad y Eventos ===== */
const goT=t=>'#/t/'+encodeURIComponent(t),gr=v=>v>=0?'g':'r',sp2=v=>sgn(v)+pct(v);
const heat=(v,max)=>`style="background:color-mix(in srgb,var(${v>=0?'--up':'--dn'}) ${Math.round(Math.min(1,Math.abs(v)/max)*40)}%,transparent)"`;
const dKpi=(l,b,s,c)=>`<div class="metric"><span class="muted">${l}</span><b class="${c||''}">${b}</b><small class="muted">${s}</small></div>`;
function renderDaily(S){
 const tabs=[['standout','Resumen'],['movers','Movimientos'],['ret','Rentabilidad'],['events','Eventos']];
 document.getElementById('dailyTabs').innerHTML=tabs.map(t=>`<button type="button" data-act="tab" data-tab="${t[0]}" class="${dailyTab===t[0]?'on':''}"${dailyTab===t[0]?' aria-current="true"':''}>${t[1]}</button>`).join('');
 document.getElementById('dailyStatus').innerHTML=statusLine(S.L);
 if(curView!=='daily')return;
 const body=document.getElementById('dailyBody');
 if(dailyTab==='events'||dailyTab==='standout')divLoad();
 body.innerHTML=dailyTab==='events'?eventsHTML():dailyTab==='ret'?returnsHTML(S):dailyTab==='movers'?moversHTML(S):summaryHTML();
}
/* --- Resumen --- */
function summaryHTML(){
 const {own,L,base,ch,last,today}=dayStats(),ev=eventList().slice(0,4),evCard=`<div class="card evnext"><div class="lbl-row"><span class="lbl">Próximos eventos</span><button type="button" class="more lnk" data-act="tab" data-tab="events">Ver todos →</button></div>${ev.length?`<div class="evlist">${ev.map(evRow).join('')}</div>`:'<p class="muted">No hay eventos en los próximos 60 días.</p>'}</div>`;
 if(!L.length){const wait=document.getElementById('refreshPrices').disabled;
  return `<div class="card"><span class="lbl">Última sesión</span><p class="why">${wait?'Consultando precios…':'Yahoo Finance no responde, así que no hay datos de la última sesión. El resto del panel usa los precios de eToro.'}</p>${wait?'':'<button type="button" class="btn-w" data-act="refresh">Volver a intentarlo</button>'}</div>${evCard}`}
 const R=L.map(x=>({x,c:x.v-x.v/(1+x.day/100)})).sort((a,b)=>b.c-a.c),mx=Math.max(...R.map(r=>Math.abs(r.c)))||1,byDay=L.slice().sort((a,b)=>b.day-a.day),best=byDay[0],worst=byDay[byDay.length-1];
 const up=L.filter(x=>x.day>0).length,dn=L.filter(x=>x.day<0).length,tl=x=>`<a href="${goT(x.a.t)}">${esc(x.a.t)}</a>`;
 const sd=dailySd(insight(best).c,63),z=sd?Math.abs(best.day)/sd:0;
 const kpis=dKpi(today?'Variación de hoy':'Última sesión',sgn(ch)+eur(ch),`<span class="${gr(ch)}">${sp2(ch/base*100)}</span> · <span>al ${last.split('-').reverse().join('/')}</span>`,gr(ch))
  +dKpi('Suben y bajan',`<span class="g">${up}</span> / <span class="r">${dn}</span>`,`<span>${L.length} de ${own.length} activos</span>`)
  +dKpi('Mejor del día',sp2(best.day),tl(best)+' · <span>'+esc(best.a.n)+'</span>',gr(best.day))+dKpi('Peor del día',sp2(worst.day),tl(worst)+' · <span>'+esc(worst.a.n)+'</span>',gr(worst.day));
 const facts=[['5 sesiones',best.week,sp2],['1 mes',best.month,sp2],['Valor',best.v,eur],['Peso en la cartera',best.w,pct],['Resultado',best.pl,v=>sgn(v)+eur(v)+' ('+sp2(best.plPct)+')']].filter(f=>f[1]!=null);
 const lead=(ch>=0?R.filter(r=>r.c>0):R.filter(r=>r.c<0).reverse()).slice(0,2),flat=Math.abs(ch/base)<5e-5;
 const head=`<p class="dhead">${flat?'Tu cartera no cambia en la última sesión.':`<span>${ch>0?'Tu cartera sube un':'Tu cartera baja un'}</span> <b class="${gr(ch)}">${pct(Math.abs(ch/base*100))}</b> <span>en la última sesión</span>${lead.length?`, <span>sobre todo por</span> ${lead.map(r=>tl(r.x)).join(' <span>y</span> ')}`:''}.`}</p>`;
 return `${head}<div class="grid dkpi">${kpis}</div><div class="dgrid"><div class="card"><span class="lbl">Qué ha movido tu cartera</span><p class="muted dsub">Lo que ha sumado o restado cada activo en la última sesión, en dólares.</p><div class="ctr">${R.map(({x,c})=>`<a class="ctrow" href="${goT(x.a.t)}" title="${esc(x.a.n)}"><b>${esc(x.a.t)}</b><span class="cbar"><i class="${c>=0?'p':'n'}" style="width:${(Math.abs(c)/mx*50).toFixed(1)}%"></i></span><span class="num">${sgn(c)}${eur(c)}</span><span class="num ${gr(x.day)}">${sp2(x.day)}</span></a>`).join('')}</div></div>
 <div class="card dbest"><span class="lbl">Destacado del día</span><div class="dstand"><div><a class="tkx" href="${goT(best.a.t)}">${esc(best.a.t)}</a><div class="muted">${esc(best.a.n)}</div></div><div class="dstand-r"><b class="pcx ${gr(best.day)}">${sp2(best.day)}</b>${best.q.price>0?`<div class="muted">${fmt(suCv(best.q.price,best.q.currency||'USD'),2)} $</div>`:''}</div></div>${best.cl.length>1?spark(best.cl,320,56,best.month>=0?'var(--up)':'var(--dn)'):''}${sd?`<p class="muted dsub"><span>${z>=2?'Movimiento fuerte':z>=1?'Algo más de lo habitual':'Dentro de lo normal'}</span>: <span>suele variar ±${fmt(sd,2)} % al día.</span></p>`:''}<div class="su-dl">${facts.map(f=>`<div class="su-dr"><span>${f[0]}</span><b>${f[2](f[1])}</b></div>`).join('')}</div></div></div>${evCard}`;
}
/* --- Movimientos --- */
function moversHTML(S){
 const L=S.L.filter(x=>x.v>0||x.day!=null),def=L.some(x=>x.day!=null)?'day':'v',cur=mvSort||{k:def,d:-1},P=[8,12,20],M=['day','week','month'];
 const pc=(x,k,cl)=>`<td class="${cl||''}">${x[k]==null?'<span class="muted">—</span>':`<span class="pill" ${heat(x[k],P[M.indexOf(k)])}>${sp2(x[k])}</span>`}</td>`;
 const th=[['name','Activo',''],['','Tendencia','hm'],['day','Última sesión',''],['week','5 sesiones','hs'],['month','1 mes',''],['v','Valor','hs'],['plPct','Resultado','']].map(([k,l,c])=>k?`<th class="${c}" aria-sort="${cur.k===k?(cur.d>0?'ascending':'descending'):'none'}"><button type="button" class="thb" data-act="sort" data-k="${k}" data-def="${def}" title="Ordenar por ${l}">${l}<span aria-hidden="true">${cur.k===k?(cur.d>0?'▲':'▼'):'↕'}</span></button></th>`:`<th class="${c}">${l}</th>`).join('');
 return `<div class="card">${def==='v'?'<p class="muted" style="margin-top:0">Sin datos de Yahoo Finance: solo se ven el valor y el resultado, con los precios de eToro.</p>':''}<div class="sc"><table class="mvt"><thead><tr>${th}</tr></thead><tbody>${sortRows(L,def).map(x=>`<tr data-go="${goT(x.a.t)}"><td><a href="${goT(x.a.t)}"><b>${esc(x.a.t)}</b></a><span class="muted nm">${esc(x.a.n)}</span></td><td class="hm">${spark(x.cl,104,25,x.month>=0?'var(--up)':'var(--dn)')}</td>${pc(x,'day')}${pc(x,'week','hs')}${pc(x,'month')}<td class="hs">${x.v==null?'—':eur(x.v)}</td><td class="${x.plPct==null?'':gr(x.plPct)}">${x.plPct==null?'—':sp2(x.plPct)}</td></tr>`).join('')}</tbody></table></div><p class="muted dsub"><span class="hm">La tendencia es el último mes.</span> <span>El resultado es la ganancia o pérdida desde que compraste.</span></p></div>`;
}
/* --- Rentabilidad: tú, los índices y la diferencia, mes a mes. Cada mes es una fila; en pantallas anchas el CSS la gira a columna. --- */
function returnsHTML(S){
 const {R,needEst,est}=mrEff(S),I=remIdx&&remIdx.m||{},syms=Object.keys(I).filter(s=>s!=='EURUSD=X'),nm=s=>remIdx.names&&remIdx.names[s]||s,w=syms[0];
 const ix=(s,y,i)=>I[s][y]&&I[s][y][i]!=null?I[s][y][i]:null,chain=a=>a.length?(a.reduce((p,v)=>p*(1+v/100),1)-1)*100:null,lab=k=>MR_MON[k[1]].toLowerCase()+' '+k[0];
 const all=R.flatMap(r=>r.cells.map((c,i)=>c.v==null?null:[r.y,i,c.v])).filter(Boolean),first=all[0],full=all.filter(k=>k[0]*100+k[1]>=MR_FROM),cmp=full.filter(k=>syms.every(s=>ix(s,k[0],k[1])!=null)),me=chain(cmp.map(k=>k[2]));
 if(!all.length)return '<div class="card"><p class="muted">Cargando rentabilidad…</p></div>';
 const ref=syms.map(s=>({n:nm(s),v:chain(cmp.map(k=>ix(s,k[0],k[1])))})),beat=w?cmp.filter(k=>k[2]>ix(w,k[0],k[1])).length:0,sorted=full.slice().sort((a,b)=>b[2]-a[2]),hi=sorted[0],lo=sorted[sorted.length-1],pts=v=>sgn(v)+fmt(v,2);
 const kpis=(cmp.length?dKpi('Rentabilidad acumulada',sp2(me),`<span>desde ${lab(cmp[0])}</span>`,gr(me)):'')
  +(w&&cmp.length?dKpi('Diferencia con los índices',`${pts(me-ref[0].v)} <small>puntos</small>`,ref.map(r=>`<span>${esc(r.n)}</span> <span>${sp2(r.v)}</span>`).join(' · '),gr(me-ref[0].v))+dKpi('Meses por encima',`${beat} <small>de ${cmp.length}</small>`,`<span>frente al ${esc(nm(w))}</span>`):'')
  +(hi?dKpi('Mejor y peor mes',`<span class="g">${sp2(hi[2])}</span>`,`<span>${lab(hi)}</span> · <span class="r">${sp2(lo[2])}</span> <span>${lab(lo)}</span>`):'');
 const cell=(v,o='')=>`<span role="cell"${v==null?' class="muted">—':` ${heat(v,8)}>${o}${pts(v)}`}</span>`,dif=v=>`<span role="cell" class="${v==null?'muted':gr(v)}">${v==null?'—':pts(v)}</span>`;
 const yr=r=>{const ks=cmp.filter(k=>k[0]===r.y),d=w&&ks.length?chain(ks.map(k=>k[2]))-chain(ks.map(k=>ix(w,k[0],k[1]))):null;
  const rows=r.cells.map((c,i)=>{const on=c.v!=null,part=first[0]===r.y&&first[1]===i,ok=ks.some(k=>k[1]===i);return `<div role="row" class="yc${on?'':' off'}"><span role="rowheader"><span>${MR_MON[i]}</span>${c.live?'<small>en curso</small>':part?'<small>parcial</small>':''}</span>${cell(c.v,c.e?'≈':'')}${syms.map(s=>cell(ok?ix(s,r.y,i):null)).join('')}${w?dif(ok?c.v-ix(w,r.y,i):null):''}</div>`}).join('');
  return `<div class="card"><span class="lbl">${r.y}</span><div class="ytab" role="table" aria-label="Rentabilidad mensual" style="--n:${1+syms.length+(w?1:0)}"><div role="row" class="yc yh"><span role="columnheader">%</span><span role="columnheader">Tú</span>${syms.map(s=>`<span role="columnheader">${esc(nm(s))}</span>`).join('')}${w?'<span role="columnheader">Diferencia</span>':''}</div>${rows}<div role="row" class="yc yt"><span role="rowheader">Año</span>${cell(r.yr,r.yrE?'≈':'')}${syms.map(s=>cell(chain(ks.map(k=>ix(s,k[0],k[1]))))).join('')}${w?dif(d):''}</div></div></div>`};
 return `<div class="grid dkpi">${kpis}</div>${R.filter(r=>r.cells.some(c=>c.v!=null)).reverse().map(yr).join('')}
 <p class="muted dsub"><span>En dólares. Tu rentabilidad es la oficial de eToro al ${MR_ETORO.asOf.split('-').reverse().join('/')}, sin contar aportaciones; la de los índices incluye dividendos (ETF URTH y SPY).</span>${w?` <span>La diferencia es con el ${esc(nm(w))}, en puntos.</span> <span>La comparación empieza en mayo de 2025, el primer mes completo con dinero invertido; los anteriores solo cuentan en tu total del año.</span>`:''}${est?' <span>≈ es una estimación con tu cartera actual, hasta tener la cifra de eToro.</span>':''}${needEst&&mrState==='fail'?' <span>No se han podido estimar los meses nuevos.</span> <button type="button" class="chip" data-act="mrRetry">Reintentar</button>':''}</p>`;
}
/* --- Eventos --- */
// Fechas confirmadas: calendario de la Fed (12-11-2026) y webs de inversores de cada empresa. est:true = aproximada.
const EVENTS=['2027-01-27','2027-03-17','2027-04-28','2027-06-09','2027-07-28','2027-09-15','2027-11-17'].map(d=>({d,k:'eco',ti:'Decisión de tipos de la Fed',t:['CSPX.L','CNDX.L','IUSQ.DE','PPFB.DE','WSLV.L']})).concat([
 {d:'2027-01-14',k:'emp',ti:'TSMC presenta los resultados del 4.º trimestre',t:['TSM']},
 {d:'2027-01-28',k:'emp',ti:'SAP presenta los resultados de 2026',t:['SAP.DE']},
 {d:'2027-01-28',k:'emp',ti:'LVMH presenta los resultados de 2026',t:['MC.PA'],est:true}
]);
const EVK={own:'Tu plan',div:'Dividendo',emp:'Empresa',eco:'Economía'};
function ruleEvents(from,to){
 const out=[],us=['CSPX.L','CNDX.L','IUSQ.DE'];
 for(let d=new Date(from);d<=to;d.setDate(d.getDate()+1)){
  const k=moodDk(d.getTime()/1000),dd=d.getDate(),wd=d.getDay();
  if(k===moodDk(dcaDate(d.getFullYear(),d.getMonth())/1000))out.push({d:k,k:'own',ti:'Tu compra mensual automática',info:fmt(planUsd(),0)+' $ en '+planLegs().length+' activos',t:[]});
  if(wd===5&&!(remEvents||[]).some(e=>/Non-Farm/i.test(e.orig)&&moodDk(e.ts)===k)&&(d.getMonth()===0?dd>=3&&dd<=9:dd<=7))out.push({d:k,k:'eco',h:'14:30',ti:'Informe de empleo de EE. UU.',t:us,est:true});
  // TSMC publica hacia el día 10; si cae en fin de semana, el viernes anterior.
  if(dd===10&&wd%6||wd===5&&(dd===8||dd===9))out.push({d:k,k:'emp',ti:'TSMC publica sus ventas del mes',t:['TSM'],est:true});
 }
 return out;
}
// Los dividendos previstos son los mismos que calcula Cartera → Dividendos (lab.html).
let divState='idle';
async function divLoad(){
 if(divState!=='idle')return;divState='loading';await suLoadFile();while(SU.fileState==='loading')await new Promise(r=>setTimeout(r,300));
 await Promise.allSettled(D.assets.filter(a=>a.u>0&&SU.data[a.t]&&SU.data[a.t].k).map(a=>suEnsureDet(a.t,SU.data[a.t].k)));divState='ok';scheduleApp();
}
function eventList(){
 const now=new Date(),from=new Date(now.getFullYear(),now.getMonth(),now.getDate()),to=new Date(from.getTime()+60*864e5),f=moodDk(from/1000),tk=moodDk(to/1000),yy=now.getFullYear();
 const R=(remEvents||[]).map(e=>({d:moodDk(e.ts),k:'eco',h:new Date(e.ts*1000).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}),ti:e.ti,t:e.t||[],orig:e.orig}));
 const fixed=EVENTS.filter(e=>!(/Fed/.test(e.ti)&&R.some(r=>r.d===e.d&&/Federal Funds/i.test(r.orig))));
 const V=divState==='ok'&&window.divRows?[yy,yy+1].flatMap(window.divRows).filter(r=>!r.paid).map(r=>({d:r.date,k:'div',ti:'Dividendo de '+r.t,info:'≈ '+fmt(r.g-r.tax,2)+' $ netos',t:[r.t],est:/estimad/.test(r.info||'')})):[];
 // Resultados según Stock Unlock (solo mes y día), salvo que ya haya una fecha de esa empresa a menos de 20 días.
 const E=D.assets.filter(a=>a.u>0).flatMap(a=>{const s=SU.data[a.t],q=s&&s.stock&&s.stock.nextEarn;if(!/^\d\d-\d\d$/.test(q||''))return [];const day=yy+(yy+'-'+q<f?1:0)+'-'+q;return EVENTS.some(e=>e.k==='emp'&&e.t.includes(a.t)&&Math.abs(Date.parse(e.d)-Date.parse(day))<=20*864e5)?[]:[{d:day,k:'emp',ti:'Resultados de '+a.t,t:[a.t],est:true}]});
 return fixed.concat(ruleEvents(from,to),R,V,E).filter(e=>e.d>=f&&e.d<=tk).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.h||'')<(b.h||'')?-1:1).map(e=>({...e,n:Math.round((Date.parse(e.d)-Date.parse(f))/864e5)}));
}
function evRow(e){
 const [y,m,d]=e.d.split('-').map(Number),held=new Set(D.assets.map(a=>a.t)),wd=new Date(y,m-1,d).toLocaleDateString(LANG==='en'?'en-US':'es-ES',{weekday:'short'}).slice(0,3);
 return `<div class="ev"><span class="evd" data-noi18n><b>${d}</b><small>${wd}</small></span><div><div class="evt"><b>${esc(e.ti)}</b><span class="tagk k-${e.k}">${EVK[e.k]}</span></div><div class="muted evi">${[e.n===0?'<span>hoy</span>':e.n===1?'<span>mañana</span>':`<span>en ${e.n} días</span>`,e.h?`<span>${e.h}, hora de España</span>`:'',e.info?`<span>${e.info}</span>`:'',e.est?'<span>fecha orientativa</span>':''].filter(Boolean).join(' · ')}</div>${e.t.some(t=>held.has(t))?`<div class="chips">${e.t.filter(t=>held.has(t)).map(t=>`<a class="chip" href="${goT(t)}">${esc(t)}</a>`).join('')}</div>`:''}</div></div>`;
}
function eventsHTML(){
 const L=eventList();if(!L.length)return '<div class="card"><p class="muted">No hay eventos en los próximos 60 días.</p></div>';
 const G={};L.forEach(e=>(G[e.d.slice(0,7)]||(G[e.d.slice(0,7)]=[])).push(e));
 return Object.keys(G).map(k=>{const [y,m]=k.split('-').map(Number),n=new Date(y,m-1,1).toLocaleDateString('es-ES',{month:'long'});return `<div class="card"><span class="lbl evm">${n} de ${y}</span><div class="evlist">${G[k].map(evRow).join('')}</div></div>`}).join('')+'<p class="muted dsub">Próximos 60 días. Los datos económicos se actualizan solos, pero su calendario solo publica la semana en curso. Las fechas orientativas pueden cambiar.</p>';
}
