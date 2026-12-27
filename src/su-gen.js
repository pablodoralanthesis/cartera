/* ===== Pestaña General, calcada a Stock Unlock: cabecera de precio, gráfico interactivo + perfil, puntuación, y bloques inferiores ===== */
SU.hist={};SU.hs={};SU.rg={};SU.cur=null;SU.drag=null;
async function suEnsureHist(t){
 if(SU.hist[t]||SU.hs[t]==='loading')return;SU.hs[t]='loading';let h=null;
 try{const r=await fetch(DATA_URL+'su/h/'+encodeURIComponent(t)+'.json',{cache:'no-cache'});if(r.ok)h=await r.json()}catch(e){}
 if(!h){const get=async u=>{try{const r=await fetch(YF_PROXY+SU_API+u,{credentials:'omit'});return r.ok?await r.json():null}catch(e){return null}};try{h=suNormHist(t,await suFetchHist(t,get))}catch(e){}}
 if(h&&h.e&&h.e.length>2)SU.hist[t]=h;SU.hs[t]=SU.hist[t]?'ok':'fail';scheduleApp();
 if(SU.hist[t])suProxy(t);
}
// Si el activo es más reciente que su índice de referencia, se alarga «Máx.» hacia atrás con el índice (trazo discontinuo, escalado al primer precio real).
async function suProxy(t){
 const H=SU.hist[t],px=typeof HPROXY!=='undefined'&&HPROXY[t];if(!H||!px||H.real0!=null)return;
 const e0=H.e[0][0],hs=HSTART/86400;if(e0<=hs+40)return;
 let g;try{g=await yahooRange(px[0],'max')}catch(e){return}
 const gd=g.times.map(x=>Math.floor(x/86400));let j=-1;for(let i=0;i<gd.length;i++){if(gd[i]<=e0)j=i;else break}
 if(j<1)return;const k=H.e[0][1]/g.closes[j],pre=[];
 for(let i=0;i<j;i++)if(gd[i]>=hs&&gd[i]<e0)pre.push([gd[i],+(g.closes[i]*k).toFixed(4)]);
 if(!pre.length)return;H.real0=e0;H.pname=px[1];H.e=pre.concat(H.e);scheduleApp();
}
/* --- comparación con otros activos --- */
SU.cmp={};SU.cmpD={};SU.cmpOpen=false;SU.cmpQ='';SU.cmpRes=null;
const SU_CMPC=['#60a5fa','#f59e0b','#a78bfa'],SU_CMPMAX=3;
const suCmpList=t=>SU.cmp[t]||(SU.cmp[t]=[]);
// Serie histórica de un símbolo de Yahoo. Con range=max Yahoo devuelve cierres mensuales (la línea sale
// escalonada), así que se pide el rango más corto que cubre lo que se ve, que sí viene con cierres diarios.
const SU_CMPR=[[32,'1mo','1d'],[95,'3mo','1d'],[200,'6mo','1d'],[400,'1y','1d'],[800,'2y','1d'],[1900,'5y','1d'],[3800,'10y','1wk'],[1e9,'max','1wk']];
const suCmpRange=spanDays=>SU_CMPR.find(r=>spanDays<=r[0]);
// De lo ya descargado para ese símbolo, la serie más fina que cubre el tramo pedido.
function suCmpBest(sym,from){
 let best=null;
 for(const r of SU_CMPR){const d=SU.cmpD[sym+'|'+r[1]];if(d&&d.s==='ok'&&d.e[0][0]<=from+7)return d;if(d&&d.s==='ok')best=best||d}
 return best;
}
function suCmpLoad(sym,rg){
 const key=sym+'|'+rg[1];
 if(SU.cmpD[key]&&(SU.cmpD[key].s==='ok'||SU.cmpD[key].s==='loading'))return;
 SU.cmpD[key]={s:'loading'};
 (async()=>{try{
  const r=await fetch(YF_PROXY+'https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(sym)+'?range='+rg[1]+'&interval='+rg[2],{credentials:'omit'});
  if(!r.ok)throw new Error('HTTP '+r.status);
  const j=await r.json(),res=j&&j.chart&&j.chart.result&&j.chart.result[0],cl=res&&res.indicators&&res.indicators.quote&&res.indicators.quote[0]&&res.indicators.quote[0].close;
  if(!cl||!res.timestamp)throw new Error('sin datos');
  const e=[];res.timestamp.forEach((x,i)=>{const d=Math.floor(x/86400),v=Number(cl[i]);if(v>0&&(!e.length||d>e[e.length-1][0]))e.push([d,v])});
  SU.cmpD[key]=e.length>2?{s:'ok',e,ccy:(res.meta&&res.meta.currency)||''}:{s:'fail'};
 }catch(err){SU.cmpD[key]={s:'fail'}}
 scheduleApp();})();
}
// Estado de un símbolo para la etiqueta: cargando mientras no haya ninguna serie suya.
function suCmpState(sym){
 let loading=false,fail=false;
 for(const r of SU_CMPR){const d=SU.cmpD[sym+'|'+r[1]];if(!d)continue;if(d.s==='ok')return 'ok';if(d.s==='loading')loading=true;else fail=true}
 return loading?'loading':fail?'fail':'';
}
// Lleva la serie de comparación a los mismos días que el gráfico (último valor conocido en cada día).
function suCmpAt(e,days){
 const out=[];let j=0,last=null;
 for(const d of days){while(j<e.length&&e[j][0]<=d){last=e[j][1];j++}out.push(last)}
 return out;
}
function suCmpFill(){
 const box=document.getElementById('suCmpR');if(!box)return;
 const R=SU.cmpRes;
 if(!R)return box.innerHTML='<p class="muted">Escribe para buscar.</p>';
 if(R.s==='loading')return box.innerHTML='<p class="muted">Buscando…</p>';
 if(R.s==='fail')return box.innerHTML='<p class="wmsg">No se pudo buscar.</p>';
 if(!R.items.length)return box.innerHTML='<p class="muted">Sin resultados.</p>';
 box.innerHTML=R.items.map(x=>`<button type="button" data-su="cmpAdd" data-sym="${esc(x.t)}"><b>${esc(x.t)}</b><span>${esc(x.n)}${x.ex?' · '+esc(x.ex):''}</span></button>`).join('');
}
let suCmpT=null;
function suCmpSearch(q){
 SU.cmpQ=q;clearTimeout(suCmpT);
 if(!q.trim()){SU.cmpRes=null;suCmpFill();return}
 suCmpT=setTimeout(async()=>{
  SU.cmpRes={s:'loading'};suCmpFill();
  try{
   const r=await fetch(YF_PROXY+'https://query1.finance.yahoo.com/v1/finance/search?q='+encodeURIComponent(q.trim())+'&quotesCount=12&newsCount=0',{credentials:'omit'});
   if(!r.ok)throw new Error('HTTP '+r.status);
   const j=await r.json(),items=(j&&Array.isArray(j.quotes)?j.quotes:[]).filter(x=>['EQUITY','ETF','MUTUALFUND','INDEX','CRYPTOCURRENCY'].includes(String(x.quoteType||'').toUpperCase())).map(x=>({t:String(x.symbol||''),n:String(x.shortname||x.longname||x.symbol||''),ex:String(x.exchDisp||'')})).filter(x=>x.t).slice(0,10);
   if(SU.cmpQ!==q)return;SU.cmpRes={s:'ok',items};
  }catch(e){if(SU.cmpQ!==q)return;SU.cmpRes={s:'fail'}}
  suCmpFill();
 },350);
}
/* --- gráfico --- */
const SU_RB=[['1d','1D'],['1m','1M'],['ytd','YTD'],['1y','1A'],['3y','3A'],['5y','5A'],['max','Máx.']];
const suIso=d=>new Date(d*864e5).toISOString().slice(0,10);
// Precio de Yahoo del activo, esté o no en la cartera.
const suQ=t=>typeof priceCache==='undefined'?null:priceCache[t]||previewCache[t]||null;
// Dos precios son del mismo valor si no hay entre ellos un salto de división de acciones, ADR o peniques.
const suMismo=r=>r>.55&&r<1.8;
// Último punto del gráfico = precio de Yahoo (el mismo de la cabecera) y no la foto de Stock Unlock, que puede ser de media sesión.
function suEff(t,H){
 const E=H.e,q=suQ(t);
 if(!q||!q.fresh||!(q.price>0)||!(q.mtime>0)||!H.ccy||!E.length)return E;
 const r=suRate(q.currency||H.ccy)/suRate(H.ccy),v=q.price*r,l=E[E.length-1][1];
 if(!(r>0)||!(l>0)||!suMismo(v/l))return E;
 const day=Math.floor(q.mtime/86400),o=E.filter(x=>x[0]<day);o.push([day,v]);return o.length>1?o:E;
}
// Precio y variación del día: Yahoo (el que ya refresca el panel) si está fresco; si no, la foto de Stock Unlock.
function suLiveQ(d){const q=suQ(d.t);return q&&q.fresh&&q.price>0&&q.mtime>0?q:null}
function suCurPx(d){const q=suLiveQ(d),p=d.price;if(!q||!p||!(p.p>0))return p?p.p:null;const r=suRate(q.currency||p.ccy)/suRate(p.ccy),v=q.price*r;return r>0&&suMismo(v/p.p)?v:p.p}
function suCurPct(d){const q=suLiveQ(d);return q&&q.dayPct!=null?q.dayPct:d.price.pct}
// Los ratios de Stock Unlock llevan el precio de su última lectura: se pasan al de ahora. k = precio de ahora / precio con el que se calcularon.
function suK(d){
 const p=d.price,s=d.stock;if(!s||!p||!(p.p>0))return 1;
 const base=s.lp>0&&s.mcap>0&&s.shares>0?s.lp/(s.mcap/s.shares):1;   // su capitalización puede ir un día por detrás de su precio
 return suCurPx(d)/p.p*(Math.abs(base-1)<.1?base:1);
}
function suNow(d){
 const k=suK(d);if(k===1)return d;
 const s={...d.stock},m=(L,x)=>L.forEach(f=>{if(s[f]!=null)s[f]*=x});
 m(['pe','fpe','peg','pb','ps','pfcf','mcap','mcapUsd'],k);m(['fcfYield','earnYield','divYield'],1/k);
 if(s.an&&s.an.cur)s.an={...s.an,cur:s.an.cur*suCurPx(d)/d.price.p};
 return {...d,stock:s};
}
// Lo mismo en el detalle: rentabilidad por dividendo y un punto de hoy en los ratios históricos.
const SUDN={};
function suDetNow(t){
 const D=SU.det[t],d=SU.data[t],k=D&&d?suK(d):1;if(k===1)return D;
 if(SUDN[t]&&SUDN[t].D===D&&SUDN[t].k===k)return SUDN[t].v;
 const v={...D},V=D.val;
 if(D.div&&D.div.cur&&D.div.cur.yield)v.div={...D.div,cur:{...D.div.cur,yield:D.div.cur.yield/k}};
 if(V&&V.dates.length){
  const last=a=>{for(let i=(a||[]).length-1;i>=0;i--)if(a[i]!=null)return a[i];return null},q=suLiveQ(d),day=q?suIso(Math.floor(q.mtime/86400)):'',add=day>V.dates[V.dates.length-1],ev=last(V.s.evToSales)/last(V.s.priceToSales);
  const kEv=ev>0?1+(k-1)/ev:k,s={};   // el valor de empresa incluye deuda, que no cambia con el precio
  for(const f in V.s){const a=V.s[f].slice(),x=last(a),y=x==null?null:x*(/^ev/.test(f)?kEv:k);if(add)a.push(y);else a[a.length-1]=y;s[f]=a}
  v.val={...V,dates:add?V.dates.concat(day):V.dates,s};
 }
 SUDN[t]={D,k,v};return v;
}
const SUD1={};
function suD1Load(t,H){
 const old=SUD1[t]&&SUD1[t].pts;SUD1[t]={s:'loading',pts:old,at:Date.now()};
 (async()=>{try{
  const sym=typeof YF!=='undefined'&&YF[t]||t,r=await fetch(YF_PROXY+'https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(sym)+'?range=1d&interval=5m',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json(),res=j.chart.result[0],ts=res.timestamp,cl=res.indicators.quote[0].close,rate=suRate(res.meta.currency||H.ccy)/suRate(H.ccy),pts=[];
  if(!(rate>0))throw new Error('divisa');ts.forEach((x,i)=>{const v=Number(cl[i]);if(v>0)pts.push([x,v*rate])});
  if(pts.length<3)throw new Error('pocos puntos');SUD1[t]={s:'ok',pts,at:Date.now()};
 }catch(e){SUD1[t]={s:'fail',pts:old,at:Date.now()}}
 if(typeof curView!=='undefined'&&curView==='asset')scheduleApp();})();
}
// Día desde el que se mide un periodo: el último cierre de esa fecha o anterior (si no hay ninguno a menos de 10 días, null).
const suFrom=(E,days)=>{const a=E[E.length-1][0]-days,p=E.filter(x=>x[0]<=a).pop();return p&&a-p[0]<=10?p:null},SU_DAYS={'1m':30,'1y':365,'3y':1095,'5y':1826,'10y':3652};
function suSeriesFor(t){
 const H=SU.hist[t],g=SU.rg[t]||(SU.rg[t]={k:'1y',m:'p'}),E=suEff(t,H),last=E[E.length-1][0];
 if(g.k==='1d'){
  // 1 día: sesión intradía de Yahoo (la misma del precio de la cabecera). Si aún no ha llegado o falla, la foto de Stock Unlock más el último precio.
  const d=SUD1[t];if(!d||(d.s!=='loading'&&Date.now()-d.at>6e5))suD1Load(t,H);
  if(SUD1[t]&&SUD1[t].pts){
   let pts=SUD1[t].pts.slice();const q=suQ(t),l=pts[pts.length-1];
   if(q&&q.fresh&&q.price>0&&q.mtime>=l[0]&&H.ccy){const v=q.price*suRate(q.currency||H.ccy)/suRate(H.ccy);if(Math.abs(v/l[1]-1)<=.05){if(q.mtime-l[0]<600)pts[pts.length-1]=[l[0],v];else pts.push([q.mtime,v])}}
   return {pts,intra:true,a:E[0][0],b:last};
  }
 }
 if(g.k==='1d'&&H.d1.length>2){
  let pts=H.d1;const q=suQ(t),l=pts[pts.length-1];
  if(q&&q.fresh&&q.price>0&&q.mtime>l[0]&&q.mtime-l[0]<18*3600&&H.ccy){const r=suRate(q.currency||H.ccy)/suRate(H.ccy),v=q.price*r;if(r>0&&Math.abs(v/l[1]-1)<=.25)pts=pts.concat([[q.mtime,v]])}
  return {pts,intra:true,a:E[0][0],b:last};
 }
 let a=E[0][0],b=last;
 if(g.k==='custom'){a=g.a;b=g.b}else if(g.k==='ytd'){const j=Date.UTC(new Date().getUTCFullYear(),0,1)/864e5,p=E.filter(x=>x[0]<j).pop();a=p?p[0]:j}else if(g.k!=='max'){const n=SU_DAYS[g.k]||365,p=suFrom(E,n);a=p?p[0]:last-n}
 let pts=E.filter(x=>x[0]>=a&&x[0]<=b);if(pts.length<2)pts=E.slice(-2);
 return {pts,intra:false,a:pts[0][0],b:pts[pts.length-1][0]};
}
function suDrawChart(t){
 const box=document.getElementById('suCh'),H=SU.hist[t];if(!box||!H)return;
 const g=SU.rg[t]||(SU.rg[t]={k:'1y',m:'p'}),S=suSeriesFor(t),pts=S.pts;
 // Comparación: al añadir otro activo el gráfico pasa a variación %, que es lo único comparable entre precios distintos.
 const span0=S.intra?0:pts[pts.length-1][0]-pts[0][0],rgC=suCmpRange(span0);
 const cmps=S.intra?[]:suCmpList(t).filter(sym=>{suCmpLoad(sym,rgC);return !!suCmpBest(sym,pts[0][0])});
 const rel=g.m==='r',base=pts[0][1];
 const kc=suRate(H.ccy),val=pts.map(x=>rel?(x[1]/base-1)*100:x[1]*kc),W=Math.max(260,box.clientWidth),Hh=W<500?280:400,pl=rel?56:70,pr=12,pt=12,pb=28;
 const days=pts.map(x=>x[0]);
 const CM=cmps.map((sym,i)=>{const D=suCmpBest(sym,days[0]),raw=suCmpAt(D.e,days),b0=raw.find(v=>v!=null),kr=suRate(D.ccy||H.ccy);
  return {sym,col:SU_CMPC[i%SU_CMPC.length],val:raw.map(v=>v==null?null:rel?(b0?(v/b0-1)*100:null):v*kr)}});
 const allv=val.concat(...CM.map(c=>c.val.filter(v=>v!=null)));
 let mn=Math.min(...allv),mx=Math.max(...allv);if(mn===mx){mn-=1;mx+=1}const pd=(mx-mn)*.08;mn-=pd;mx+=pd;if(!rel)mn=Math.max(0,mn);
 // Eje horizontal según la fecha (el historial es semanal en los años antiguos); en el día, por orden.
 const d0=pts[0][0],sp=pts[pts.length-1][0]-d0||1,X=S.intra?i=>pl+i/(pts.length-1)*(W-pl-pr):i=>pl+(pts[i][0]-d0)/sp*(W-pl-pr),Y=v=>pt+(1-(v-mn)/(mx-mn))*(Hh-pt-pb);
 const st=niceStep((mx-mn)/6),dc=st<.1?2:st<1?rel?1:2:0,fy=v=>fmt(v||0,dc)+(rel?' %':' $'),nx=W<500?3:5;
 const dt=x=>S.intra?new Date(x*1000):new Date(x*864e5),span=S.intra?0:pts[pts.length-1][0]-pts[0][0];
 const fx=x=>{const d=dt(x);return S.intra?d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):span>1500?String(d.getUTCFullYear()):span>240?d.toLocaleDateString('es-ES',{month:'short',year:'2-digit',timeZone:'UTC'}):d.toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'})};
 let gr='';for(let v=Math.ceil(mn/st)*st;v<=mx;v+=st){const y=Y(v);gr+=`<line x1="${pl}" x2="${W-pr}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--bd)"/><text x="${pl-8}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--mu)">${fy(v)}</text>`}
 for(let k=0;k<=nx;k++){const i=Math.round(k*(pts.length-1)/nx),x=pl+k/nx*(W-pl-pr);gr+=`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${pt}" y2="${Hh-pb}" stroke="var(--bd)" opacity=".6"/><text x="${x.toFixed(1)}" y="${Hh-8}" text-anchor="${k===0?'start':k===nx?'end':'middle'}" font-size="11" fill="var(--mu)">${fx(S.intra?pts[i][0]:d0+sp*k/nx)}</text>`}
 const chg=S.intra&&SU.data[t]&&suCurPct(SU.data[t])!=null?suCurPct(SU.data[t]):(pts[pts.length-1][1]/base-1)*100,up=chg>=0,col=up?'var(--up)':'var(--dn)',ln=a=>a.map(([i,v],n)=>(n?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(''),pn=H.real0!=null&&!S.intra?pts.filter(x=>x[0]<H.real0).length:0;
 const line=ln(val.map((v,i)=>[i,v])),dash=pn>1?ln(val.slice(0,pn+1).map((v,i)=>[i,v])):'',solid=pn>1?ln(val.slice(pn).map((v,i)=>[i+pn,v])):line;
 const cmpP=CM.map((c2,k)=>{const seg=[];let cur=[];c2.val.forEach((v,i)=>{if(v==null){if(cur.length>1)seg.push(cur);cur=[]}else cur.push([i,v])});if(cur.length>1)seg.push(cur);
  return seg.map(sg=>`<path d="${ln(sg)}" fill="none" stroke="${c2.col}" stroke-width="1.8" stroke-linejoin="round" opacity=".95"/>`).join('')+`<circle id="suCd${k+1}" r="4" fill="${c2.col}" stroke="var(--card)" stroke-width="2" visibility="hidden"/>`}).join('');
 const E=suEff(t,H),e0=E[0][0],e1=E[E.length-1][0],fa=S.intra?0:(S.a-e0)/(e1-e0),fb=S.intra?1:(S.b-e0)/(e1-e0);
 const yrs=[];for(let y=new Date(e0*864e5).getUTCFullYear()+1;y<=new Date(e1*864e5).getUTCFullYear();y+=Math.max(1,Math.ceil((new Date(e1*864e5).getUTCFullYear()-new Date(e0*864e5).getUTCFullYear())/6))){const f=(Date.UTC(y,0,1)/864e5-e0)/(e1-e0);yrs.push(`<span style="left:${(f*100).toFixed(2)}%">${y}</span>`)}
 box.innerHTML=`<div class="su-chbox"><svg id="suChSvg" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Gráfico de precio"><defs><linearGradient id="suGrd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${up?'#22c55e':'#ef4444'}" stop-opacity=".22"/><stop offset="1" stop-color="${up?'#22c55e':'#ef4444'}" stop-opacity="0"/></linearGradient></defs>${gr}${CM.length&&rel?'':`<path d="${line}L${X(pts.length-1).toFixed(1)} ${Hh-pb}L${pl} ${Hh-pb}Z" fill="url(#suGrd)"/>`}${dash?`<path d="${dash}" fill="none" stroke="${col}" stroke-width="1.8" stroke-dasharray="1 5" stroke-linecap="round" opacity=".8"/>`:''}<path d="${solid}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round"/>${cmpP}<line id="suCx" x1="0" x2="0" y1="${pt}" y2="${Hh-pb}" stroke="var(--mu)" stroke-dasharray="4 4" visibility="hidden"/><circle id="suCd" r="4.5" fill="${col}" stroke="var(--card)" stroke-width="2" visibility="hidden"/></svg><div id="suTip" class="su-tip" hidden></div></div>
 <div class="su-rb">${SU_RB.map(r=>`<button type="button" class="${(g.k===r[0])?'on':''}" data-su="rg" data-k="${r[0]}">${r[1]}</button>`).join('')}<span class="su-chg ${chg>=0?'g':'r'}">${suS(chg,2)}</span>
 <div class="su-sl${S.intra?' off':''}" data-t="${esc(t)}"><i class="su-sb" style="left:${(fa*100).toFixed(2)}%;width:${((fb-fa)*100).toFixed(2)}%"></i><b class="su-sh" data-w="a" style="left:${(fa*100).toFixed(2)}%"></b><b class="su-sh" data-w="b" style="left:${(fb*100).toFixed(2)}%"></b><div class="su-sy">${yrs.join('')}</div></div></div>`;
 SU.cur={t,up,pts,val,rel,W,Hh,pl,pr,X,Y,fy,intra:S.intra,real0:H.real0,pname:H.pname,CM};
}
function suHover(e){
 const c=SU.cur,svg=document.getElementById('suChSvg');if(!c||!svg)return;
 const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.W;
 if(x<c.pl||x>c.W-c.pr){suHoverOff();return}
 let i=0;for(let k=1;k<c.pts.length;k++)if(Math.abs(c.X(k)-x)<Math.abs(c.X(i)-x))i=k;
 const px=c.X(i),py=c.Y(c.val[i]);
 const cx=svg.querySelector('#suCx'),cd=svg.querySelector('#suCd'),tip=document.getElementById('suTip');
 cx.setAttribute('x1',px);cx.setAttribute('x2',px);cx.setAttribute('visibility','visible');cd.setAttribute('cx',px);cd.setAttribute('cy',py);cd.setAttribute('visibility','visible');
 (c.CM||[]).forEach((c2,k)=>{const n=svg.querySelector('#suCd'+(k+1));if(!n)return;const v=c2.val[i];
  if(v==null){n.setAttribute('visibility','hidden')}else{n.setAttribute('cx',px);n.setAttribute('cy',c.Y(v));n.setAttribute('visibility','visible')}});
 const p=c.pts[i],d=c.intra?new Date(p[0]*1000).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):suIso(p[0]);
 tip.innerHTML=`<b>${d}</b><br><span style="color:${c.up?'var(--up)':'var(--dn)'}">●</span> ${esc(c.t)}: <b>${c.rel?suS(c.val[i],2):suPrice(p[1],SU.hist[c.t].ccy)}</b>`
 +(c.CM||[]).map(c2=>c2.val[i]==null?'':`<br><span style="color:${c2.col}">●</span> ${esc(c2.sym)}: <b>${c.rel?suS(c2.val[i],2):fmt(c2.val[i],2)+' $'}</b>`).join('')
 +(!c.intra&&c.real0!=null&&p[0]<c.real0?`<br><small>estimado con ${esc(c.pname)}</small>`:'');tip.hidden=false;
 const bw=svg.parentElement.getBoundingClientRect().width,left=px/c.W*r.width;tip.style.left=Math.min(Math.max(left+12,0),bw-150)+'px';tip.style.top=Math.max(0,py/c.Hh*r.height-54)+'px';
}
function suHoverOff(){const svg=document.getElementById('suChSvg'),tip=document.getElementById('suTip');if(svg){svg.querySelectorAll('#suCx,#suCd,[id^="suCd"]').forEach(n=>n.setAttribute('visibility','hidden'))}if(tip)tip.hidden=true}
function suDragMove(e){
 const d=SU.drag;if(!d)return;const sl=document.querySelector('.su-sl');if(!sl)return;const H=SU.hist[d.t],E=suEff(d.t,H),e0=E[0][0],e1=E[E.length-1][0],r=sl.getBoundingClientRect();
 const day=Math.round(e0+Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*(e1-e0)),g=SU.rg[d.t],S=suSeriesFor(d.t);let a=g.k==='custom'?g.a:S.a,b=g.k==='custom'?g.b:S.b;
 if(d.w==='a')a=Math.min(day,b-7);else b=Math.max(day,a+7);SU.rg[d.t]={k:'custom',a,b,m:g.m};suDrawChart(d.t);
}
function suCsv(t){
 const H=SU.hist[t],S=suSeriesFor(t),rows=['Fecha,Cierre'].concat(S.pts.map(p=>(S.intra?new Date(p[0]*1000).toISOString():suIso(p[0]))+','+p[1]));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download=t+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
document.addEventListener('mousemove',e=>{if(e.target.closest&&e.target.closest('#suChSvg'))suHover(e);else if(SU.cur)suHoverOff()});
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.su-sh');if(!h)return;const sl=h.closest('.su-sl');if(sl.classList.contains('off'))return;e.preventDefault();SU.drag={t:sl.dataset.t,w:h.dataset.w}});
document.addEventListener('pointermove',e=>{if(SU.drag)suDragMove(e)});
document.addEventListener('pointerup',()=>{SU.drag=null});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-su]');if(!b)return;const a=b.dataset.su,t=curAsset;
 if(a==='rg'){const g=SU.rg[t]||(SU.rg[t]={k:'1y',m:'p'});g.k=b.dataset.k;if(g.k!=='custom'){delete g.a;delete g.b}suDrawChart(t)}
 else if(a==='csv')suCsv(t);
 else if(a==='cmpOpen'){SU.cmpOpen=!SU.cmpOpen;if(!SU.cmpOpen){SU.cmpQ='';SU.cmpRes=null}renderApp();const q=document.getElementById('suCmpQ');if(q){q.focus();suCmpFill()}}
 else if(a==='cmpAdd'){const L=suCmpList(t),sym=b.dataset.sym;
  if(!L.includes(sym)&&L.length<SU_CMPMAX)L.push(sym);
  SU.cmpOpen=false;SU.cmpQ='';SU.cmpRes=null;renderApp()}
 else if(a==='cmpDel'){SU.cmp[t]=suCmpList(t).filter(x=>x!==b.dataset.sym);renderApp()}
});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='suCmpQ')suCmpSearch(e.target.value)});
document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('[data-su="mode"]');if(!b)return;(SU.rg[curAsset]||(SU.rg[curAsset]={k:'1y'})).m=b.value;suDrawChart(curAsset)});
function suChartCard(d){
 const H=SU.hist[d.t];
 if(!H)return `<div class="card su-chc"><p class="${SU.hs[d.t]==='fail'?'wmsg':'muted'}" style="margin:0">${SU.hs[d.t]==='fail'?'No se pudo cargar el gráfico.':'Cargando gráfico…'}</p></div>`;
 const g=SU.rg[d.t]||{m:'p'},L=suCmpList(d.t),intra=g.k==='1d',relNow=g.m==='r';
 const chips=L.map((sym,i)=>{const st=suCmpState(sym);
  return `<span class="su-chip${st==='fail'?' bad':''}"><i style="background:${SU_CMPC[i%SU_CMPC.length]}"></i>${esc(sym)}${st==='loading'?' …':st==='fail'?' ✕':''}<button type="button" data-su="cmpDel" data-sym="${esc(sym)}" aria-label="Quitar ${esc(sym)}">×</button></span>`}).join('');
 return `<div class="card su-chc"><div class="su-ct"><div class="su-ctl">
 <button type="button" class="su-cmpb${L.length?' on':''}" data-su="cmpOpen">Comparar${L.length?` <b>${L.length}</b>`:''}</button>
 <label class="su-sel"><select data-su="mode" aria-label="Tipo de gráfico"><option value="p"${!relNow?' selected':''}>Precio</option><option value="r"${relNow?' selected':''}>Variación %</option></select></label>
 ${chips}</div><button type="button" class="su-ic" data-su="csv" title="Descargar CSV" aria-label="Descargar CSV">⭳</button></div>
 ${SU.cmpOpen?`<div class="su-cmpp"><input id="suCmpQ" type="search" placeholder="Compara con otra acción o ETF…" value="${esc(SU.cmpQ||'')}" autocomplete="off"><div id="suCmpR"></div></div>`:''}
 ${L.length&&intra?'<p class="muted su-cmpn">La comparación no se dibuja en el rango de 1 día.</p>':''}
 <div id="suCh"></div></div>`;
}
/* --- avisos --- */
const SU_WQ={Valuation:t=>`¿Está ${t} bien valorada?`,Returns:t=>`¿Cómo gestiona ${t} su capital?`,Growth:t=>`¿Cómo crece ${t}?`,'Financial Health':t=>`¿Está sana la deuda de ${t}?`,Profitability:t=>`¿Es rentable ${t}?`,Dividends:t=>`¿Qué pasa con el dividendo de ${t}?`,Analyst:t=>`¿Qué opinan los analistas de ${t}?`};
function suWarnCard(d){
 const w=d.warn;if(!w||!w.n)return '';
 const ks=Object.keys(w.txt||{});
 return `<div class="card su-warnc"><div class="su-ph"><h3>Avisos de ${esc(d.t)}</h3><span class="muted">${w.n} · Stock Unlock</span></div>`
  +(ks.length?ks.map(k=>`<div class="su-wi"><b>⚠ ${esc((SU_WQ[k]||(x=>x+' · '+k))(d.t))}</b><p>${esc(suTr(w.txt[k]))}</p></div>`).join(''):`<p class="muted" style="margin:0">Stock Unlock indica ${w.n} ${w.n===1?'aviso':'avisos'} para este activo, pero no da gratis su texto.</p>`)
  +`<p class="muted su-src" style="margin:10px 0 0">Texto de Stock Unlock, traducido automáticamente del inglés. La nota concreta de cada aviso la bloquea sin cuenta y no se muestra.</p></div>`;
}
/* --- cabecera --- */
function suHead(d){
 const p=d.price,E=d.k==='etf'?d.etf:d.stock,tags=[suMetal(d)?'ETC':d.k==='etf'?'ETF':LANG==='en'?'Stock':'Acción',d.k==='etf'?suSeg(E.segment):suSec(E.sector),d.k==='etf'?'':E.exchange].filter(Boolean);
 const logo=d.logo?`<img class="su-logo s${suBand(d.score)}" src="${esc(d.logo)}" alt="" referrerpolicy="no-referrer" onerror="var s=document.createElement('span');s.className='su-logo su-logo0 s${suBand(d.score)}';s.textContent='${esc((d.t||'?').slice(0,2))}';this.replaceWith(s)">`:`<span class="su-logo su-logo0 s${suBand(d.score)}" aria-hidden="true">${esc((d.t||'?').slice(0,2))}</span>`;
 const nw=d.warn?d.warn.n:0,wchip=nw?`<button type="button" class="su-warn" data-su="tab" data-t="${esc(d.t)}" data-k="scores" title="Ver los avisos de Stock Unlock">⚠ ${nw} ${nw===1?'aviso':'avisos'} <i>›</i></button>`:'';
 const cls=v=>v==null?'':v>=0?'g':'r',utc=t=>t?new Date(/Z|[+-]\d\d:?\d\d$/.test(t)?t:t+'Z'):null,tf=dt=>dt?dt.toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'}):'';
 // Precio en directo: el de Yahoo que el panel ya refresca cada 10 min; si no hay, la foto guardada de Stock Unlock.
 const q=suQ(d.t),live=!!(q&&q.fresh&&q.price>0&&q.mtime>0),pdt=utc(p.time);
 let px=p.p,ccy=p.ccy,chg=p.chg,pct=p.pct,tag=p.mh?'en directo':'al cierre',when=pdt;
 if(live){px=q.price;ccy=q.currency||p.ccy;pct=q.dayPct!=null?q.dayPct:p.pct;chg=pct==null?null:px-px/(1+pct/100);when=new Date(q.mtime*1000);tag=Date.now()-when<20*60*1000?'en directo':'al cierre'}
 const stamp=when?(when.toDateString()===new Date().toDateString()?tf(when):when.toLocaleDateString(LOC,{day:'numeric',month:'short'})+' '+tf(when)):'';
 const main=`<div class="su-px"><b>${suPrice(px,ccy)}</b>${chg!=null?`<span class="${cls(chg)}">${chg>=0?'+':'−'}${fmt(Math.abs(suCv(chg,ccy)),2)} (${suS(pct,2)})</span>`:''}<small>${tag}${stamp?' · '+stamp:''}</small></div>`;
 const extOk=p.ext!=null&&p.extPct!=null&&(!live||(pdt&&pdt.getTime()>q.mtime*1000+60000));
 const ext=extOk?`<div class="su-px su-ext"><b>${suPrice(p.ext,p.ccy)}</b><span class="${cls(p.extPct)}">${suS(p.extPct,3)}</span><small>${p.pre?'pre-mercado':'post-mercado'}${pdt?' · '+tf(pdt):''}</small></div>`:'';
 return `<div class="card su-head">${logo}<div class="su-id"><h1>${esc(d.name)}</h1><span>${esc(d.t)} · ${tags.map(esc).join(' · ')}</span><div class="su-act"></div></div><div class="su-hr">${main}${ext}${wchip}${suMetal(d)?'':suBadge(d.score)}</div></div>`;
}
/* --- perfil (dos columnas, como la web) --- */
const suStar=' <em class="su-star" title="Métrica recomendada por Stock Unlock">★</em>';
function suProfile(d){
 if(d.k==='etf'){const e=d.etf,mt=suMetal(d);
  return `<div class="card su-prof"><div class="su-ph"><h3>${mt?'Perfil del ETC':'Perfil del ETF'}</h3>${e.primary&&e.primary!==d.t?`<span class="muted">Datos de ${esc(e.primary)}</span>`:''}</div><div class="su-mg two">
  ${suM('Patrimonio (AUM)',suBig(e.aum,e.aumCcy),'aum')}${suM('Valor liquidativo (NAV)',e.nav==null?'—':suPrice(e.nav,e.aumCcy),'nav')}
  ${suM('Gastos anuales (TER)',suP(e.ter),'ter')}${mt?'':suM('PER medio',suF(e.pe),'pe')}
  ${mt?'':suM('Calificación de gastos',e.terGrade?`<em class="su-grade g${esc(e.terGrade)}">${esc(e.terGrade)} · ${esc(SU_GR[e.terLabel]||e.terLabel)}</em>`:'—','ter')+suM('P/B medio',suF(e.pb),'pb')}
  ${suM('Volumen medio',e.avgVol==null?'—':suBig(e.avgVol,''))}${mt?'':suM('Rentab. por dividendo',e.yield?suP(e.yield):'0 % (acumula)','yield')}
  ${suM('Web',e.site?`<a href="${suOk(e.site)}" target="_blank" rel="noopener noreferrer">Ver fondo ↗</a>`:'—')}${suM('Segmento',esc(suSeg(e.segment)||'—'))}
  ${suM('País de domicilio',esc(suPais(e.country)))}${suM('Fecha de inicio',suDate(e.inception))}</div></div>`}
 const s=d.stock;
 return `<div class="card su-prof"><div class="su-ph"><h3>Perfil de la acción</h3>${s.primary&&s.primary!==d.t?`<span class="muted">Datos de ${esc(s.primary)}</span>`:''}<span class="su-star-n">${suStar.trim()} recomendada</span></div><div class="su-mg two">
  ${suM('Capitalización',suBig(s.mcap,s.mcapCcy),'mcap')}${suM('Acciones diluidas',suBig(s.shares,''))}
  ${suM('Industria','<span class="wr">'+esc(suInd(s.industry)||'—')+'</span>')}${suM('Ex-dividendo',suDate(s.exDiv))}
  ${suM('BPA (12 m)'+suStar,suPrice(s.eps,s.repCcy||s.mcapCcy),'eps')}${suM('Próx. resultados',(r=>r?(r.est?'<span>≈</span> ':'')+'<span>'+suDate(r.d.slice(5))+'</span>':suDate(s.nextEarn))(nextRes(d.t)),'res')}
  ${suM('PER (12 m)'+suStar,suF(s.pe),'pe')}${suM('PER futuro'+suStar,suF(s.fpe),'fpe')}
  ${suM('Dividendo / rentab.',s.divRate?suPrice(s.divRate,s.mcapCcy)+' ('+suP(s.divYield)+')':'—','yield')}${suM('Payout',suP(s.payout),'payout')}
  ${suM('Payout sobre FCF',suP(s.fcfPayout),'fcfpay')}${suM('P/FCF (12 m)',suF(s.pfcf),'pfcf')}
  ${suM('P/Ventas (12 m)',suF(s.ps),'ps')}${suM('Rend. flujo de caja',suP(s.fcfYield),'fcfy')}
  ${suM('P/B',suF(s.pb),'pb')}${suM('Rend. beneficios'+suStar,suP(s.earnYield),'ey')}
  ${suM('Crec. ingresos (12 m)',suP(s.revYoy))}${suM('CAGR ingresos (3 a)',suP(s.rev3))}
  ${suM('CAGR BPA (3 a)'+suStar,suP(s.eps3))}${suM('PEG',suF(s.peg),'peg')}</div></div>`;
}
function suMore(d){
 const s=d.stock,H=SU.hist[d.t],E=H?suEff(d.t,H):[],yr=E.length&&E[0][0]<=E[E.length-1][0]-364?E.filter(x=>x[0]>E[E.length-1][0]-365).map(x=>x[1]):null;
 // Máximo y mínimo salen del mismo historial que el gráfico; si no está, los da Stock Unlock.
 // Las variaciones, igual (sin el tramo estimado con el índice); así salen del ticker que tienes y no de otra bolsa.
 const own=H&&H.real0!=null?E.filter(x=>x[0]>=H.real0):E,chY=(n,v)=>{if(!own.length)return suS(v);const p=suFrom(own,SU_DAYS[n+'y']);return suS(p?(own[own.length-1][1]/p[1]-1)*100:null)};
 const r52=(f,v)=>yr?suPrice(f(...yr),H.ccy):v==null?'—':suPrice(v,s.mcapCcy);
 return `<div class="card"><div class="su-ph"><h3>Más métricas</h3>${s.primary&&s.primary!==d.t?`<span class="muted">Datos de ${esc(s.primary)}</span>`:''}</div><div class="su-mg">
  ${suM('Margen bruto',suP(s.gm))}${suM('Margen operativo',suP(s.om))}${suM('Margen neto',suP(s.nm))}${suM('Margen FCF',suP(s.fm))}
  ${suM('ROE',suP(s.roe),'roe')}${suM('ROIC',suP(s.roic),'roic')}${suM('Ratio corriente',suF(s.cr),'cr')}${suM('Deuda / capital',suF(s.de),'de')}
  ${suM('Máx. 52 sem.',r52(Math.max,s.hi52))}${suM('Mín. 52 sem.',r52(Math.min,s.lo52))}
  ${suM('Variación 1 año',chY(1,s.ch1))}${suM('Variación 3 años',chY(3,s.ch3))}${suM('Variación 5 años',chY(5,s.ch5))}${suM('Variación 10 años',chY(10,s.ch10))}
  ${suM('CAGR FCF 3 años',suP(s.fcf3))}${suM('PER medio 5 años',suF(s.pe5))}</div></div>`;
}
/* --- tarjeta de puntuación (global de Stock Unlock y notas por categoría) --- */
function suGauge(s,sz){const R=52,C=2*Math.PI*R,f=Math.min(1,s/5);return `<svg viewBox="0 0 140 140" style="width:${sz}px" aria-hidden="true"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--bd)" stroke-width="10" stroke-dasharray="${(C*.75).toFixed(1)} ${C}" stroke-linecap="round" transform="rotate(135 70 70)"/><circle cx="70" cy="70" r="${R}" fill="none" class="su-arc s${suBand(s)}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(f*C*.75).toFixed(1)} ${C}" transform="rotate(135 70 70)"/><text x="70" y="76" text-anchor="middle" font-size="30" font-weight="700" fill="var(--tx)">${fmt(s,2)}</text><text x="70" y="100" text-anchor="middle" font-size="10.5" fill="var(--mu)">${suLab(s)}</text></svg>`}
function suBlurb(d){
 const s=d.stock,b=[],en=LANG==='en',y=s.revYoy,n=fmt(Math.abs(y||0),2);   // la frase lleva el nombre de la empresa: se escribe ya en cada idioma
 if(y!=null&&y<0)b.push(en?`${d.name}'s revenue fell ${n}% in the last year.`:`Los ingresos de ${d.name} han caído un ${n} % en el último año.`);
 else if(y!=null)b.push(en?`${d.name} increased its revenue by ${n}% in the last year: ${y>=20?'strong':y>=8?'solid':'moderate'} growth.`:`${d.name} ha aumentado sus ingresos un ${n} % en el último año, un crecimiento ${y>=20?'fuerte':y>=8?'sólido':'moderado'}.`);
 if(s.cr!=null&&s.de!=null)b.push(s.cr>=2?(en?'It has more liquidity than short-term debt.':'Además, tiene más liquidez que deudas a corto plazo.'):s.cr<1?(en?'Note: its liquidity is below its short-term debt.':'Ojo: su liquidez es inferior a sus deudas a corto plazo.'):en?'Its liquidity covers its short-term debt.':'Su liquidez cubre sus deudas a corto plazo.');
 return b.join(' ');
}
/* Notas por categoría (1 a 5). Si Stock Unlock las da sin bloquear (data/su-cats.json) se usan las suyas; si no, cálculo propio con los datos de la empresa. */
let SUCATS=null;const suCatsOf=d=>(SUCATS&&SUCATS[d.t])||null;
const SU_CATN={Valuation:'Valoración',Management:'Gestión',Growth:'Crecimiento',Profitability:'Márgenes','Fin. Health':'Salud financiera',Dividends:'Dividendos',Analyst:'Analistas'};
const suStep=(v,L)=>{if(v==null||!isFinite(v))return null;const i=L.findIndex(x=>v>=x);return i<0?1:5-i};   // L: mínimos para 5, 4, 3 y 2 puntos
const suStepLo=(v,L)=>v==null?null:suStep(-v,L.map(x=>-x));   // igual, pero cuanto más bajo, mejor
const suAvg=(a,min=2)=>{const x=a.filter(v=>v!=null);return x.length>=min?x.reduce((p,c)=>p+c,0)/x.length:null};
function suOwnCats(d){
 const s=d.stock,D=suDetNow(d.t),v=D&&D.div,an=s.an||{},tr=an.tr||[],nA=tr.reduce((a,b)=>a+b,0),up=an.mean&&an.cur?(an.mean/an.cur-1)*100:null,pos=x=>x>0?x:null,loss=s.eps<0||s.pe<0,G=[20,10,5,0];
 const f=(n,x,k=1,u=' %')=>x==null?null:`${n} ${fmt(x,k)}${u}`,g5=v&&v.cagr&&(v.cagr.find(z=>z[0]===5)||[])[1];
 return {
  Valuation:[suAvg([loss?1:s.pe>0&&s.pe5>0?suStepLo(s.pe/s.pe5,[.75,.9,1.1,1.3]):null,suStepLo(pos(s.peg),[1,1.5,2,3]),suStepLo(pos(s.fpe),[12,18,25,35]),suStep(s.fcfYield,[8,5,3,1.5])],loss?1:2),[loss?'con pérdidas':f('PER',s.pe,1,''),f('media de 5 años',s.pe5,1,''),f('PEG',s.peg,2,''),f('PER futuro',s.fpe,1,''),f('caja libre',s.fcfYield)]],
  Management:[s.de<0?null:suAvg([suStep(s.roe,[20,15,10,5]),suStep(s.roic,[20,15,10,5])],1),[f('ROE',s.roe),f('ROIC',s.roic)]],
  Growth:[suAvg([s.revYoy,s.rev3,s.eps3].map(x=>suStep(x,G))),[f('ingresos en 12 meses',s.revYoy),f('ingresos en 3 años',s.rev3),f('BPA en 3 años',s.eps3)]],
  Profitability:[suAvg([suStep(s.om,[25,15,8,0]),suStep(s.nm,G),suStep(s.fm,G)],1),[f('operativo',s.om),f('neto',s.nm),f('de caja',s.fm)]],
  'Fin. Health':[suAvg([suStep(s.cr,[2,1.5,1.1,.8]),s.de<0?1:suStepLo(s.de,[.3,.6,1,2])]),[f('liquidez',s.cr,2,''),f('deuda / capital',s.de,2,'')]],
  Dividends:[v&&v.cur&&v.cur.yield>0?suDivScore(v,d):null,v&&v.cur&&v.cur.yield>0?[f('rentab.',v.cur.yield,2),f('payout',v.cur.payout),f('crecimiento en 5 años',g5)]:s.divYield>0?[]:['no reparte']],
  Analyst:[suAvg([nA>=3?tr.reduce((a,n,i)=>a+n*(5-i),0)/nA:null,suStep(up,[20,10,0,-10])]),[nA?`${nA} analistas`:null,up==null?null:`objetivo medio ${fmt(Math.abs(up),1)} % por ${up<0?'debajo':'encima'}`]]
 };
}
function suCatRows(d,fig){
 const C=suCatsOf(d),O=suOwnCats(d);
 return Object.keys(SU_CATN).map(k=>{const n=C?C[k]:O[k][0],F=O[k][1].filter(Boolean);return `<div class="${k==='Valuation'?'key':''}"><span>${SU_CATN[k]}${k==='Valuation'?' <em>Clave</em>':''}${fig&&F.length?`<small>${F.map(x=>`<span>${x}</span>`).join(' · ')}</small>`:''}</span><b>${n==null?'—':fmt(n,1)}</b><i class="su-lab s${suBand(n)}">${n==null?'':suLab(n)}</i></div>`}).join('');
}
const suCatNote=d=>`<p class="muted">${suCatsOf(d)?'Puntuación de cada categoría según Stock Unlock (1 a 5).':'Notas de 1 a 5 calculadas por este panel con los datos de la empresa. La global es la de Stock Unlock.'}</p>`;
function suScoreSec(d){
 if(d.score==null)return '';
 return `<div class="card su-ssec"><div class="su-ph"><h3>Tarjeta de puntuación</h3><span class="muted">${d.stock.primary&&d.stock.primary!==d.t?'Datos de '+esc(d.stock.primary):''}</span><a href="#" class="more" style="margin:0" data-su="tab" data-t="${esc(d.t)}" data-k="scores">Ver pestaña Puntuaciones ›</a></div>
 <div class="su-sc2"><div class="su-sl2">${suGauge(d.score,150)}<p>${esc(suBlurb(d))}</p></div>
 <div class="su-cat su-catn">${suCatRows(d)}${suCatNote(d)}</div></div></div>`;
}

/* --- bloques inferiores --- */
function suInsMini(D){
 if(!D)return `<div class="card"><div class="su-ph"><h3>Transacciones de insiders</h3></div><p class="muted">Cargando…</p></div>`;
 const tx=D.ins.tx.slice(0,6);
 return `<div class="card"><div class="su-ph"><h3>Transacciones de insiders</h3><a href="#" class="more" style="margin:0" data-su="tab" data-t="${esc(D.t)}" data-k="ins">Ver pestaña Insiders ›</a></div>${tx.length?suTbl(['Fecha','Quién','Operación','Importe'],tx.map(t=>`<tr><td>${suDate(t[0])}</td><td class="su-cl">${esc(t[1])}</td><td class="${t[4]?'r':'g'}">${esc({Buy:'Compra',Sell:'Venta',Grant:'Concesión'}[t[3]]||t[3])}</td><td>${t[7]==null?'—':suBig(t[7],t[8])}</td></tr>`)):'<div class="su-note">No hay datos suficientes de insiders para mostrar esta sección.</div>'}</div>`;
}
function suNewsMini(D){
 if(!D)return `<div class="card"><div class="su-ph"><h3>Noticias</h3></div><p class="muted">Cargando…</p></div>`;
 return `<div class="card"><div class="su-ph"><h3>Noticias</h3><a href="#" class="more" style="margin:0" data-su="tab" data-t="${esc(D.t)}" data-k="up">Ver Novedades ›</a></div><div class="su-news su-scroll">${suNewsList(D).slice(0,12).map(n=>`<a href="${suOk(n[3])}" target="_blank" rel="noopener noreferrer"><b>${esc(n[1])}</b><span class="muted">${suAgo(n[0])} · ${esc(n[2])}</span></a>`).join('')||'<p class="muted">Sin noticias.</p>'}</div></div>`;
}
function suAbout(d){
 const s=d.stock;if(!s.desc)return '';
 return `<div class="card"><div class="su-ph"><h3>Sobre la empresa</h3>${s.site?`<a class="more" style="margin:0" href="${suOk(s.site)}" target="_blank" rel="noopener noreferrer">Web ↗</a>`:''}</div><p class="why su-clamp" style="margin:0 0 10px">${esc(suTr(s.desc))}${/[.…]$/.test(s.desc)?'':'…'}</p><div class="su-mg one">${suM('Salida a bolsa',suDate(s.ipo))}${suM('Industria','<span class="wr">'+esc(suInd(s.industry)||'—')+'</span>')}${suM('Empleados',s.employees?fmt(s.employees,0):'—')}${suM('Bolsa',esc(s.exchange||'—'))}${suM('País',esc(suPais(s.country)))+suM('Moneda de sus cuentas',esc(s.repCcy||'—'))}${suM('Sector GICS',esc(suSec(s.sector)||'—'))}</div></div>`;
}
function suPage(d){
 suEnsureHist(d.t);if(d.k==='stock')suEnsureDet(d.t,d.k);
 const D=suDetNow(d.t);let h=`<div class="su-wrap"><div class="su-chp">${suChartCard(d)}${suProfile(d)}</div>`;
 if(suMetal(d));else if(d.k==='etf'){
  const e=d.etf,hold=e.holdings.map(x=>[x[1]||x[0],x[3]||0]);
  h+=`<div class="su-two"><div class="card"><div class="su-ph"><h3>Desglose de posiciones</h3><span class="muted">Top 100 de ${fmt(e.hCount||hold.length,0)}</span></div>${suDonut(hold)}</div>${e.sectors.length?`<div class="card"><div class="su-ph"><h3>Desglose por sectores</h3></div>${suDonut(e.sectors.map(x=>[suSec(x[0]),x[1]]))}</div>`:''}</div>`;
  h+=`<div class="su-two">${e.countries.length?`<div class="card"><div class="su-ph"><h3>Desglose por países</h3></div>${suDonut(e.countries.map(c=>[suPais(c[0]),c[1]]))}</div>`:''}${suScoreCard(d)}</div>`+suHoldings(d);
 }else{
  const s=d.stock,ins=!D||D.ins.tx.length;h+=suScoreSec(d);
  h+=`<div class="su-two">${s.fin.rev.length||s.fin.ni.length?`<div class="card"><div class="su-ph"><h3>Cuentas anuales</h3><span class="muted">USD</span></div>${suBars(s.fin,ins)}</div>`:''}${ins?suInsMini(D):''}</div>`+suPeers(s);
  h+=`<div class="su-three">${suAnalyst(s,suCurPx(d))||''}${suAbout(d)}${suNewsMini(D)}</div>`+suMore(d);
 }
 return h+`<p class="muted su-src">Fuente: Stock Unlock${d.at?' · datos del '+new Date(d.at).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}. Informativo, no es asesoramiento de inversión.</p></div>`;
}
const _renderAssetGen=renderAsset;
renderAsset=function(S){
 _renderAssetGen(S);const t=curAsset;
 if(SU.hist[t]&&(SU.tab[t]||'general')==='general'&&SU.data[t]){suDrawChart(t);
  document.querySelectorAll('#assetBody > .card').forEach(c=>{const l=c.querySelector('.lbl');if(l&&/^Precio\s*·\s*historial/i.test(l.textContent))c.style.display='none'})}
};
