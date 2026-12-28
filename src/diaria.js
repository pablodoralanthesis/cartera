/* ===== Edición diaria: Resumen y Eventos ===== */
const goT=t=>'#/t/'+encodeURIComponent(t),gr=v=>v>=0?'g':'r',sp2=v=>sgn(v)+pct(v);
const heat=(v,max)=>`style="background:color-mix(in srgb,var(${v>=0?'--up':'--dn'}) ${Math.round(Math.min(1,Math.abs(v)/max)*40)}%,transparent)"`;
const dKpi=(l,b,s,c)=>`<div class="metric"><span class="muted">${l}</span><b class="${c||''}">${b}</b><small class="muted">${s}</small></div>`;
function renderDaily(S){
 const tabs=[['standout','Resumen'],['events','Eventos']];
 document.getElementById('dailyTabs').innerHTML=tabs.map(t=>`<button type="button" data-act="tab" data-tab="${t[0]}" class="${dailyTab===t[0]?'on':''}"${dailyTab===t[0]?' aria-current="true"':''}>${t[1]}</button>`).join('');
 document.getElementById('dailyStatus').innerHTML=statusLine(S.L);
 if(curView!=='daily')return;
 const body=document.getElementById('dailyBody');
 divLoad();body.innerHTML=dailyTab==='events'?eventsHTML():summaryHTML();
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
/* --- Eventos --- */
// Bancos centrales: las fechas las lee GitHub de sus webs (bancos.js). re = cómo los llama el calendario semanal, que trae la hora y manda.
const BANCOS={fed:{n:'de la Fed',ti:'Decisión de tipos de la Fed',re:/Federal Funds/i,t:['CSPX.L','CNDX.L','IUSQ.DE','PPFB.DE','WSLV.L']},bce:{n:'del BCE',ti:'Decisión de tipos del BCE',re:/Main Refinancing/i,t:['MEUS.L','SAP.DE','MC.PA']},boj:{n:'del Banco de Japón',ti:'Decisión del Banco de Japón',re:/BOJ Policy Rate/i,t:['IJPA.L']}};
const bankEvents=R=>Object.entries(BANCOS).flatMap(([k,b])=>((remBancos&&remBancos[k]||{}).d||[]).filter(d=>!R.some(r=>r.d===d&&b.re.test(r.orig))).map(d=>({d,k:'eco',ti:b.ti,t:b.t})));
// Fechas de las acciones que no tienes: el archivo es grande y solo se descarga al abrir una.
let resAll=null;
function loadRes(){
 if(resAll)return;resAll={};
 fetch(DATA_URL+'resultados.json?v='+Math.floor(Date.now()/6e5),{credentials:'omit',signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{DATA_AT['resultados.json']=Date.parse(j.updated);for(const d in j.d)j.d[d].split(' ').forEach(x=>resAll[x.replace('~','')]={d,est:x.endsWith('~')})}).catch(()=>{DATA_AT['resultados.json']=null}).then(scheduleApp);
}
// Próximos resultados de una acción: la fecha de Yahoo (resultados.js) y, si no la tiene, la de Stock Unlock (solo mes y día, orientativa).
function nextRes(t){
 const f=moodDk(Date.now()/1000),own=remRes&&remRes[t],s=SU.data[t];if(dataReady&&!own&&s&&s.k==='stock')loadRes();
 const y=own||resAll&&resAll[t],q=s&&s.stock&&s.stock.nextEarn;if(y&&y.d>=f)return {d:y.d,est:y.est};if(!/^\d\d-\d\d$/.test(q||''))return null;
 const yy=+f.slice(0,4),d=yy+(yy+'-'+q<f?1:0)+'-'+q;return y&&y.d&&Date.parse(d)-Date.parse(y.d)<=20*864e5?null:{d,est:true};   // recién presentados: Stock Unlock puede seguir dando la fecha vieja
}
const EVK={own:'Tu plan',div:'Dividendo',emp:'Empresa',eco:'Economía'};
function ruleEvents(from,to){
 const out=[],us=['CSPX.L','CNDX.L','IUSQ.DE'];
 for(let d=new Date(from);d<=to;d.setDate(d.getDate()+1)){
  const k=moodDk(d.getTime()/1000),dd=d.getDate(),wd=d.getDay();
  if(planUsd()>0&&!dcaStore.skip.includes(k.slice(0,7))&&!dcaStore.list.some(r=>r.ym===k.slice(0,7))&&k===moodDk(dcaDate(d.getFullYear(),d.getMonth())/1000))out.push({d:k,k:'own',ti:'Tu compra mensual automática',info:fmt(planUsd(),0)+' $ en '+planLegs().length+' activos',t:[]});
  if(wd===5&&!(remEvents||[]).some(e=>/Non-Farm/i.test(e.orig)&&moodDk(e.ts)===k)&&(d.getMonth()===0?dd>=3&&dd<=9:dd<=7))out.push({d:k,k:'eco',h:'14:30',ti:'Informe de empleo de EE. UU.',t:us,est:true});
  // TSMC publica hacia el día 10; si cae en fin de semana, el viernes anterior.
  if(dd===10&&wd%6||wd===5&&(dd===8||dd===9))out.push({d:k,k:'emp',ti:'TSMC publica sus ventas del mes',t:['TSM'],est:true});
 }
 return out;
}
// Los dividendos previstos son los mismos que calcula Cartera → Dividendos (lab.html).
let divState='idle';
document.addEventListener('posiciones',()=>{if(divState==='idle')divLoad()},{once:true});
async function divLoad(){
 if(divState!=='idle')return;divState='loading';await suLoadFile();while(SU.fileState==='loading')await new Promise(r=>setTimeout(r,300));
 await Promise.allSettled(D.assets.filter(a=>a.u>0&&SU.data[a.t]&&SU.data[a.t].k).map(a=>suEnsureDet(a.t,SU.data[a.t].k)));divState='ok';scheduleApp();
}
function eventList(start,end){
 const now=new Date(),from=start||new Date(now.getFullYear(),now.getMonth(),now.getDate()),to=end||new Date(from.getTime()+60*864e5),f=moodDk(from/1000),tk=moodDk(to/1000),yy=now.getFullYear();
 const R=(remEvents||[]).map(e=>({d:new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date(e.ts*1000)),k:'eco',h:new Date(e.ts*1000).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}),ti:e.ti,t:e.t||[],orig:e.orig}));
 const V=!start&&divState==='ok'&&window.calendarDividends?[yy,yy+1].flatMap(window.calendarDividends).filter(r=>!r.paid).map(r=>({d:r.date,k:'div',ti:'Dividendo de '+r.t,info:'≈ '+fmt(r.g-r.tax,2)+' $ netos',t:[r.t],est:/estimad/.test(r.info||'')})):[];
 const E=D.assets.filter(a=>a.u>0).flatMap(a=>{const r=nextRes(a.t);return r?[{...r,k:'emp',ti:'Resultados de '+a.t,t:[a.t]}]:[]});
 return bankEvents(R).concat(ruleEvents(from,to),R,V,E).filter(e=>e.d>=f&&e.d<=tk).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.h||'')<(b.h||'')?-1:1).map(e=>({...e,n:Math.round((Date.parse(e.d)-Date.parse(f))/864e5)}));
}
function evRow(e){
 const [y,m,d]=e.d.split('-').map(Number),held=new Set(D.assets.map(a=>a.t)),wd=new Date(y,m-1,d).toLocaleDateString(LANG==='en'?'en-US':'es-ES',{weekday:'short'}).slice(0,3);
 return `<div class="ev"><span class="evd" data-noi18n><b>${d}</b><small>${wd}</small></span><div><div class="evt"><b>${esc(e.ti)}</b><span class="tagk k-${e.k}">${EVK[e.k]}</span></div><div class="muted evi">${[e.n===0?'<span>hoy</span>':e.n===1?'<span>mañana</span>':`<span>en ${e.n} días</span>`,e.h?`<span>${e.h}, hora de España</span>`:'',e.info?`<span>${e.info}</span>`:'',e.est?'<span>fecha orientativa</span>':''].filter(Boolean).join(' · ')}</div>${e.t.some(t=>held.has(t))?`<div class="chips">${e.t.filter(t=>held.has(t)).map(t=>`<a class="chip" href="${goT(t)}">${esc(t)}</a>`).join('')}</div>`:''}</div></div>`;
}
function upcomingEventsHTML(){
 const L=eventList();if(!L.length)return '<div class="card"><p class="muted">No hay eventos en los próximos 60 días.</p></div>';
 const G={};L.forEach(e=>(G[e.d.slice(0,7)]||(G[e.d.slice(0,7)]=[])).push(e));
 return Object.keys(G).map(k=>{const [y,m]=k.split('-').map(Number),n=new Date(y,m-1,1).toLocaleDateString('es-ES',{month:'long'});return `<div class="card"><span class="lbl evm">${n} de ${y}</span><div class="evlist">${G[k].map(evRow).join('')}</div></div>`}).join('')+'<p class="muted dsub">Próximos 60 días. Todo se actualiza solo: reuniones de la Fed, el BCE y el Banco de Japón, resultados y dividendos. El resto de datos económicos solo se conoce para la semana en curso. Las fechas orientativas pueden cambiar.</p>';
}
const calToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
let calMonth=calToday().slice(0,7),calDay='',calKind='',calAgenda=false,calEntries=[];
function eventsHTML(){
 const en=LANG==='en',tr=(a,b)=>en?b:a,today=calToday(),[y,m]=calMonth.split('-').map(Number),first=new Date(y,m-1,1),last=new Date(y,m,0),iso=d=>moodDk(d/1000),pad=n=>String(n).padStart(2,'0'),loc=en?'en-GB':'es-ES',label=d=>d.toLocaleDateString(loc,{month:'long',year:'numeric'}),cash=v=>fmt(v,2)+' $';
 const types={cash:tr('Efectivo','Cash'),div:tr('Dividendos','Dividends'),ex:tr('Exdividendo','Ex-dividend'),own:tr('Aportaciones','Contributions'),emp:tr('Empresas','Companies'),eco:tr('Economía','Economy')};
 const rows=eventList(first,last).filter(e=>e.k==='eco'||e.k==='emp').filter(e=>e.ti.indexOf('TSMC')!==0||D.assets.some(a=>a.t==='TSM'&&a.u>0));
 const divs=window.calendarDividends?.(y)||[],sum=(a)=>a.reduce((s,r)=>s+r.g-r.tax,0),monthRows=divs.filter(r=>r.date.startsWith(calMonth)),paid=monthRows.filter(r=>r.paid);
 for(const r of divs){
 const match=r.cashMatch;
 const hint=match?' · +'+fmt(match.cents/100,2)+' USD '+(match.count>1?tr('en total para ','total for ')+match.count+tr(' pagos',' payments'):tr('en el saldo','in balance')):'';
 const status=match?tr('✓ Saldo compatible','✓ Balance matches'):r.byDate?tr('Cobrado por fecha','Paid by schedule'):r.confirmed?tr('Cobrado','Received'):r.date<=today?tr('Sin confirmar','Unverified'):tr('Previsto','Expected');
 rows.push({k:'div',cashHint:!!match,d:r.date,ti:r.t+' · '+status,info:(r.confirmed?'':'≈ ')+cash(r.g-r.tax)+' '+tr('netos','net')+(r.u&&!r.confirmed?' · ≈ '+fmt(r.u,4)+tr(' unidades',' units'):'')+hint,t:[r.t],est:!!r.info});
 }
 for(const r of [...divs,...(m===12?window.calendarDividends?.(y+1)||[]:[])])if(r.ex)rows.push({k:'ex',d:r.ex,ti:r.t+' · '+types.ex,t:[r.t],est:/fecha/.test(r.info||'')});
 const flow=STATEMENT.monthlyFlows.find(r=>r[0]===calMonth),deposit=flow?flow[1]+flow[2]:0,entry=dcaStore.list.find(r=>r.ym===calMonth),planned=calMonth>STATEMENT.ym&&!dcaStore.skip.includes(calMonth)?entry?.usd??planUsd():0;
 if(planned>0)rows.push({d:entry?.day||iso(dcaDate(y,m-1)),k:'own',ti:entry?tr('Plan registrado','Recorded plan'):tr('Compra prevista','Planned purchase'),info:cash(planned),est:!entry,t:[]});
 const ledger=cashState();
 for(const x of ledger.rows)if(!x.dividend||!ledger.mapped.includes(x))rows.push({d:x.date,k:'cash',ti:x.dividend?tr('Dividendo sin conciliar','Unmatched dividend'):x.kind==='transfer'?tr('Transferencia','Transfer'):x.net>0?tr('Entrada de efectivo','Cash inflow'):tr('Salida de efectivo','Cash outflow'),info:(x.net>0?'+':'')+fmt(x.net,2)+' '+x.ccy+' · eToro',t:[]});
 const all=rows.filter(e=>e.d?.startsWith(calMonth)).sort((a,b)=>(a.d+(a.h||'')).localeCompare(b.d+(b.h||''))),list=all.filter(e=>!calKind||e.k===calKind),visible=list.filter(e=>!calDay||e.d===calDay);
 calEntries=visible;
 const btn=(v,title,on=false,attr='')=>'<button type="button" class="ecBtn" data-ec="'+v+'" aria-pressed="'+on+'" '+attr+'>'+title+'</button>',dot=k=>'<i class="ecDot ec-'+k+'"></i>',months=Array.from({length:12},(_,i)=>divs.filter(r=>+r.date.slice(5,7)===i+1)),mx=Math.max(.01,...months.map(sum));
 const grid='<div class="ecGrid">'+(en?'M T W T F S S':'L M X J V S D').split(' ').map(d=>'<small>'+d+'</small>').join('')+'<span></span>'.repeat((first.getDay()+6)%7)+Array.from({length:last.getDate()},(_,i)=>{
 const d=calMonth+'-'+pad(i+1),items=list.filter(e=>e.d===d);
 const tick=items.some(e=>e.cashHint);
 return btn(d,(i+1)+(tick?'<sup style="color:var(--up);font-size:11px;margin-left:1px">✓</sup>':'')+'<span>'+[...new Set(items.map(e=>e.k))].map(dot).join('')+'</span>',calDay===d,'aria-label="'+d+' · '+items.length+' '+tr('eventos','events')+(tick?tr(' · Saldo compatible',' · Balance matches'):'')+'" '+(d===today?'aria-current="date"':''))
 }).join('')+'</div>';
 const agenda=visible.map(e=>'<div class="ecRow"><b>'+e.d.slice(8)+'</b>'+dot(e.k)+'<div><strong>'+esc(e.ti)+'</strong><div class="muted">'+[types[e.k],e.h?e.h+' Madrid':'',e.info,e.est?tr('Estimación','Estimate'):''].filter(Boolean).map(s=>esc(s)).join(' · ')+'</div></div></div>').join('');
 return '<div class="card ec"><div class="ecBar">'+btn('prev','‹',false,'aria-label="'+tr('Mes anterior','Previous month')+'"')+'<h2>'+label(first)+'</h2>'+btn('next','›',false,'aria-label="'+tr('Mes siguiente','Next month')+'"')+btn('now',tr('Hoy','Today'))+btn('mode',calAgenda?tr('Calendario','Calendar'):tr('Agenda','Agenda'))+'</div>'+
 '<div class="grid dkpi">'+dKpi(tr('Dividendos cobrados','Received dividends'),cash(sum(paid)),tr('Netos · incluye cobros por fecha','Net · includes scheduled payments due'))+dKpi(tr('Por cobrar','Expected'),cash(sum(monthRows.filter(r=>!r.paid&&r.date>=today))),tr('Estimación neta','Net estimate'))+dKpi(types.own,cash(deposit||planned),calMonth<=STATEMENT.ym?tr('Ingresos del extracto','Statement deposits'):dcaStore.skip.includes(calMonth)?tr('Mes omitido','Skipped month'):tr('Plan · sin confirmar','Plan · unconfirmed'))+dKpi(tr('Eventos del mes','Monthly events'),all.length,tr('Todas las categorías','All categories'))+'</div>'+
 '<div class="ecBar">'+btn('all',tr('Todos','All'),!calKind)+Object.keys(types).map(k=>btn(k,dot(k)+types[k],calKind===k)).join('')+'</div>'+(calAgenda?'':grid)+(monthRows.some(r=>r.cashMatch)?'<p class="muted"><b style="color:var(--up)">✓</b> '+tr('La subida de saldo coincide con el neto del día. Es un indicio, no una confirmación de eToro.','The balance increase matches the day’s net dividends. This is not confirmation from eToro.')+'</p>':'')+
 '<div class="ecBar"><b>'+(calDay?calDay.split('-').reverse().join('/'):tr('Agenda del mes','Monthly agenda'))+'</b>'+(calDay?btn('clear',tr('Ver mes','Show month')):'')+(visible.length?btn('ics',tr('Exportar .ics','Export .ics')):'')+'</div>'+(agenda||'<p class="muted">'+tr('Sin eventos para esta selección.','No events for this selection.')+'</p>')+
 '<p class="muted">eToro · '+ledger.reason+' '+esc(ledger.stamp)+' · '+tr('El extracto agrupa los ingresos por mes. Una compra puede usar efectivo que ya tenías. Las fechas económicas son orientativas hasta su publicación.','Statement deposits have monthly totals only. Planned purchases do not confirm deposits. Economic events depend on published dates.')+'</p></div>'+
 '<div class="card ec"><h2>'+tr('Dividendos netos','Net dividends')+' · '+y+'</h2><p class="muted">'+tr('Cobrados / previstos o sin confirmar · USD','Received / expected or unverified · USD')+'</p><div class="ecHeat">'+months.map((a,i)=>btn(y+'-'+pad(i+1),new Date(y,i,1).toLocaleDateString(loc,{month:'short'})+'<strong>'+fmt(sum(a.filter(r=>r.paid)),2)+'</strong><small>≈ '+fmt(sum(a.filter(r=>!r.paid)),2)+'</small>',i===m-1,'style="--int:'+Math.round(45*sum(a)/mx)+'%"')).join('')+'</div><p class="muted">'+(divState!=='ok'?tr('Cargando dividendos…','Loading dividends…'):tr('Los pagos se contabilizan automáticamente en la fecha prevista. Se estiman las unidades que tendrás antes de la fecha exdividendo con tu plan y los precios de hoy. Una subida de precio por sí sola no aumenta el dividendo por acción.','Payments are counted on their scheduled date. Estimates depend on holdings and your current plan.'))+'</p></div><details class="card fold"><summary><b>'+tr('Próximos 60 días','Next 60 days')+'</b></summary>'+upcomingEventsHTML()+'</details>';
}

function exportEvents(){
 const clean=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cartera//Eventos//ES','CALSCALE:GREGORIAN'];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 for(const e of calEntries){
 const day=e.d.replace(/-/g,''),id=encodeURIComponent(e.k+'-'+e.ti);
 lines.push('BEGIN:VEVENT','UID:'+day+'-'+id+'@cartera','DTSTAMP:'+stamp,/^\d\d:\d\d$/.test(e.h||'')?'DTSTART;TZID=Europe/Madrid:'+day+'T'+e.h.replace(':','')+'00':'DTSTART;VALUE=DATE:'+day,'SUMMARY:'+clean(e.ti+(e.info?' · '+e.info:'')),'STATUS:'+(e.est||e.k==='own'||e.k==='div'&&e.info?.startsWith('≈')?'TENTATIVE':'CONFIRMED'),'TRANSP:TRANSPARENT','END:VEVENT');
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.concat('END:VCALENDAR','').join('\r\n')],{type:'text/calendar;charset=utf-8'}));a.download='cartera-'+calMonth+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
document.getElementById('dailyBody').addEventListener('click',ev=>{
 const k=ev.target.closest('[data-ec]')?.dataset.ec;if(!k)return;
 if(k==='ics')return exportEvents();
 if(k==='mode'){calAgenda=!calAgenda;calDay=''}
 else if(k.length===10)calDay=calDay===k?'':k;
 else{
 calDay='';
 if(k==='prev'||k==='next'){const [y,m]=calMonth.split('-').map(Number);calMonth=moodDk(new Date(y,m-1+(k==='prev'?-1:1),1)/1000).slice(0,7)}
 else if(k==='now'){calMonth=calToday().slice(0,7);calKind=''}
 else if(k.length===7)calMonth=k;
 else if(k!=='clear')calKind=k==='all'||k===calKind?'':k;
 }
 document.getElementById('dailyBody').innerHTML=eventsHTML();
});
