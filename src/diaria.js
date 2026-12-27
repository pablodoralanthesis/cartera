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
 const V=divState==='ok'&&window.divRows?[yy,yy+1].flatMap(window.divRows).filter(r=>!r.paid).map(r=>({d:r.date,k:'div',ti:'Dividendo de '+r.t,info:'≈ '+fmt(r.g-r.tax,2)+' $ netos',t:[r.t],est:/estimad/.test(r.info||'')})):[];
 const E=D.assets.filter(a=>a.u>0).flatMap(a=>{const r=nextRes(a.t);return r?[{...r,k:'emp',ti:'Resultados de '+a.t,t:[a.t]}]:[]});
 return bankEvents(R).concat(ruleEvents(from,to),R,V,E).filter(e=>e.d>=f&&e.d<=tk).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.h||'')<(b.h||'')?-1:1).map(e=>({...e,n:Math.round((Date.parse(e.d)-Date.parse(f))/864e5)}));
}
function evRow(e){
 const [y,m,d]=e.d.split('-').map(Number),held=new Set(D.assets.map(a=>a.t)),wd=new Date(y,m-1,d).toLocaleDateString(LANG==='en'?'en-US':'es-ES',{weekday:'short'}).slice(0,3);
 return `<div class="ev"><span class="evd" data-noi18n><b>${d}</b><small>${wd}</small></span><div><div class="evt"><b>${esc(e.ti)}</b><span class="tagk k-${e.k}">${EVK[e.k]}</span></div><div class="muted evi">${[e.n===0?'<span>hoy</span>':e.n===1?'<span>mañana</span>':`<span>en ${e.n} días</span>`,e.h?`<span>${e.h}, hora de España</span>`:'',e.info?`<span>${e.info}</span>`:'',e.est?'<span>fecha orientativa</span>':''].filter(Boolean).join(' · ')}</div>${e.t.some(t=>held.has(t))?`<div class="chips">${e.t.filter(t=>held.has(t)).map(t=>`<a class="chip" href="${goT(t)}">${esc(t)}</a>`).join('')}</div>`:''}</div></div>`;
}
function eventsHTML(){
 const L=eventList();if(!L.length)return '<div class="card"><p class="muted">No hay eventos en los próximos 60 días.</p></div>';
 const G={};L.forEach(e=>(G[e.d.slice(0,7)]||(G[e.d.slice(0,7)]=[])).push(e));
 return Object.keys(G).map(k=>{const [y,m]=k.split('-').map(Number),n=new Date(y,m-1,1).toLocaleDateString('es-ES',{month:'long'});return `<div class="card"><span class="lbl evm">${n} de ${y}</span><div class="evlist">${G[k].map(evRow).join('')}</div></div>`}).join('')+'<p class="muted dsub">Próximos 60 días. Todo se actualiza solo: reuniones de la Fed, el BCE y el Banco de Japón, resultados y dividendos. El resto de datos económicos solo se conoce para la semana en curso. Las fechas orientativas pueden cambiar.</p>';
}
