/* ===== Aportación periódica (DCA) automática: el día DCA_DAY de cada mes posterior al extracto se añaden
   las unidades del plan a cada activo, al precio de ese día. Se guarda en este navegador. ===== */
const DCA_DAY=2,LS_DCA='carteraDCA2';
// Día de la compra de un mes (0-11); si cae en fin de semana, el lunes siguiente.
const dcaDate=(y,m)=>{const d=new Date(y,m,DCA_DAY);while(d.getDay()%6===0)d.setDate(d.getDate()+1);return d};
let dcaStore=(()=>{try{const o=JSON.parse(localStorage.getItem(LS_DCA)||'{}');return {list:Array.isArray(o.list)?o.list:[],skip:Array.isArray(o.skip)?o.skip:[]}}catch(e){return {list:[],skip:[]}}})();
// Los meses que ya cubre el extracto se descartan: el extracto manda.
dcaStore.list=dcaStore.list.filter(x=>x&&typeof x.ym==='string'&&x.ym>STATEMENT.ym&&Number(x.eur)>0&&Number(x.usd)>0);dcaStore.skip=dcaStore.skip.filter(ym=>typeof ym==='string'&&ym>STATEMENT.ym);
function saveDca(){try{localStorage.setItem(LS_DCA,JSON.stringify(dcaStore))}catch(e){}}
const dcaApplied=x=>Array.isArray(x.legs)&&x.legs.length>0;
function dcaTotal(){return usdToEur(dcaStore.list.reduce((s,x)=>s+x.usd,0))}
// Con las posiciones reales de eToro no se suma nada pendiente: contaría como ganancia hasta que se compre.
function dcaCash(){return realPos?0:dcaStore.list.filter(x=>!dcaApplied(x)).reduce((s,x)=>s+usdToEur(x.usd),0)}
// Cada aportación se enseña con su importe real: los dólares del plan, o los euros al cambio de aquel día.
const dcaAmt=x=>fmt(PROJ_EUR?x.eur:x.usd)+'\u00a0'+pSym();
const ym2=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const monthName=ym=>{const [y,m]=ym.split('-');return new Date(+y,+m-1,1).toLocaleDateString('es-ES',{month:'long',year:'numeric'})};
const dayStr=d=>d.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
const dayKeyOf=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// El plan llega cifrado (config.json). Un cambio hecho aquí vale en este navegador hasta que GitHub tenga otro plan (secreto PANEL_PLAN, ver cifra.js).
const LS_PLAN='carteraPlan',PLAN_GH=JSON.stringify(PRIV['config.json'].plan);
function planVigente(){
 try{const l=JSON.parse(localStorage.getItem(LS_PLAN));if(l&&l.base===PLAN_GH&&Array.isArray(l.plan)&&l.plan.length)return l.plan;if(l)localStorage.removeItem(LS_PLAN)}catch(e){}
 return JSON.parse(PLAN_GH);
}
const planTxt=()=>planLegs().map(l=>l.t+'='+l.usd).join(', ');
function openPlan(){
 let d=document.getElementById('planDlg');if(!d){d=document.createElement('dialog');d.id='planDlg';d.setAttribute('aria-labelledby','planT');document.body.append(d)}
 const now=Object.fromEntries(planLegs().map(l=>[l.t,l.usd])),L=D.assets.filter(a=>!a.custom);
 d.innerHTML=`<form><h2 id="planT">Cambiar plan mensual</h2><p class="muted">Cuántos dólares pones cada mes en cada activo. Con 0 no se compra.</p>
 ${L.map(a=>`<label><span><b data-noi18n>${esc(a.t)}</b><small class="muted">${esc(a.n)}</small></span><input type="number" inputmode="decimal" min="0" step="any" name="${esc(a.t)}" value="${now[a.t]||0}"></label>`).join('')}
 <p class="ptot"><span>Total al mes</span> <b id="planTot"></b></p><p id="planErr" class="wmsg" hidden>Pon al menos un importe mayor que 0.</p>
 <div class="pbt"><button type="button" class="chip" data-x>Cancelar</button><button class="chip pok">Guardar</button></div></form>`;
 const f=d.querySelector('form'),I=[...f.querySelectorAll('input')],sum=()=>I.reduce((s,i)=>s+(+i.value||0),0),tot=()=>{d.querySelector('#planTot').textContent=fmt(sum(),2)+' $'};tot();
 f.oninput=tot;d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()};
 f.onsubmit=e=>{e.preventDefault();if(!(sum()>0)){d.querySelector('#planErr').hidden=false;return}
  const lab=Object.fromEntries(JSON.parse(PLAN_GH).map(p=>[p[0].split(' ')[0],p[0]])),P=I.filter(i=>+i.value>0).map(i=>[lab[i.name]||i.name+' – '+esc(D.assets.find(a=>a.t===i.name).n),+(+i.value).toFixed(2)]);
  PLAN.splice(0,PLAN.length,...P);try{JSON.stringify(P)===PLAN_GH?localStorage.removeItem(LS_PLAN):localStorage.setItem(LS_PLAN,JSON.stringify({base:PLAN_GH,plan:P}))}catch(x){}
  syncPlanPm();simulate();afterDcaChange();planGuardado(d)};
 if(!d.open)d.showModal();
}
function planGuardado(d){
 d.innerHTML=`<h2 id="planT">Plan guardado</h2><p>Ya se usa en este dispositivo. Para que lo tengan también los demás y la compra automática:</p>
 <ol><li><button type="button" class="chip" id="planCp">Copiar plan</button><code data-noi18n>${esc(planTxt())}</code></li><li><a class="chip" href="https://github.com/pablodoralanthesis/cartera/settings/secrets/actions" target="_blank" rel="noopener">Abrir GitHub ↗</a></li><li>Edita el secreto PANEL_PLAN (el lápiz), pega el plan y guarda. La primera vez, créalo con ese nombre en «New repository secret».</li></ol>
 <p class="muted">Se aplica solo en la siguiente actualización, en 12 horas como mucho.</p><div class="pbt"><button type="button" class="chip pok" data-x>Listo</button></div>`;
 d.querySelector('#planCp').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(planTxt());b.textContent='Copiado ✓'}catch(x){getSelection().selectAllChildren(d.querySelector('code'))}};
}
function planLegs(){return (typeof PLAN!=='undefined'?PLAN:[]).map(p=>({t:p[0].split(' ')[0],usd:Number(p[1])||0})).filter(l=>l.usd>0&&D.assets.some(a=>a.t===l.t&&!a.custom))}
function planUsd(){return planLegs().reduce((s,l)=>s+l.usd,0)}
// Precio de cierre del primer día de mercado a partir de la fecha (histórico diario de un año); si la fecha es hoy y no hay cierre, el precio actual.
function priceOn(t,dayKey){
 const q=priceCache[t]||{};
 if(Array.isArray(q.closesY)&&Array.isArray(q.timesY)&&q.timesY.length===q.closesY.length){for(let i=0;i<q.timesY.length;i++)if(moodDk(q.timesY[i])>=dayKey)return {price:q.closesY[i],when:moodDk(q.timesY[i])}}
 if(q.mtime&&q.price>0&&moodDk(q.mtime)>=dayKey)return {price:q.price,when:moodDk(q.mtime)};
 return null;
}
// Cambio EUR/USD del día de la aportación (histórico diario de un año), como hace eToro al convertir.
let fxHist=null,fxHistState='idle';
function ensureFxHist(){if(fxHistState!=='idle')return;fxHistState='loading';yahooRange('EURUSD=X','1y').then(h=>{fxHist=h;fxHistState='ok';scheduleApp()}).catch(()=>{fxHistState='fail';scheduleApp()})}
function fxOn(dayKey){if(!fxHist)return null;for(let i=0;i<fxHist.times.length;i++)if(moodDk(fxHist.times[i])>=dayKey)return fxHist.closes[i];return null}
// Unidades por activo para una aportación en una fecha: importe USD / precio en USD de ese día.
function buildLegs(dayKey){
 let fx=fxOn(dayKey);if(!(fx>0)){if(fxHistState==='fail')fx=fxRate();else{ensureFxHist();return null}}
 const legs=[];
 for(const l of planLegs()){const q=priceCache[l.t];if(!q||!(q.unitEur>0)||!(q.price>0))return null;const p=priceOn(l.t,dayKey);if(!p)return null;
  const c=String(q.currency||'').toUpperCase(),priceUsd=c==='USD'?p.price:c==='EUR'?p.price*fx:p.price*(q.unitEur/q.price)*fx;legs.push({t:l.t,usd:l.usd,price:+p.price.toFixed(4),cur:q.currency||'',when:p.when,units:+(l.usd/priceUsd).toFixed(6)})}
 return legs.length?{legs,fx:+fx.toFixed(4)}:null;
}
function applyLegs(e,sign){e.legs.forEach(l=>{const a=D.assets.find(x=>x.t===l.t);if(!a||a.custom)return;a.u=+(a.u+sign*l.units).toFixed(6);a.cost=+(a.cost+sign*l.usd).toFixed(2);const q=priceCache[l.t];if(q&&q.unitEur>0)q.eurValue=q.unitEur*a.u})}
function dcaAutoRun(now){
 now=now||new Date();let changed=false;
 const [sy,sm]=STATEMENT.ym.split('-').map(Number);let y=sy,m=sm+1;if(m>12){m=1;y++}
 while(y<now.getFullYear()||(y===now.getFullYear()&&m<=now.getMonth()+1)){
  const ym=y+'-'+String(m).padStart(2,'0'),due=new Date(y,m-1,DCA_DAY);
  if(due<=now&&!dcaStore.skip.includes(ym)){
   let e=dcaStore.list.find(x=>x.ym===ym);
   if(!e){const usd=planUsd();if(usd>0){e={ym,day:dayKeyOf(due),usd,fx:+fxRate().toFixed(4),eur:+(usd/fxRate()).toFixed(2),legs:[]};dcaStore.list.push(e);changed=true}}
   if(e&&!dcaApplied(e)){const b=buildLegs(e.day);if(b){e.legs=b.legs;e.usd=+b.legs.reduce((s,l)=>s+l.usd,0).toFixed(2);e.fx=b.fx;e.eur=+(e.usd/b.fx).toFixed(2);e.applied=dayKeyOf(new Date());applyLegs(e,1);changed=true}}
  }
  m++;if(m>12){m=1;y++}
 }
 if(changed)saveDca();
 return changed;
}
function dcaInit(){dcaStore.list.forEach(e=>{if(dcaApplied(e))applyLegs(e,1)});dcaAutoRun();if(dcaTotal()>0)syncInvested()}
function dcaUndo(ym){const e=dcaStore.list.find(x=>x.ym===ym);if(!e)return;if(dcaApplied(e))applyLegs(e,-1);dcaStore.list=dcaStore.list.filter(x=>x.ym!==ym);if(!dcaStore.skip.includes(ym))dcaStore.skip.push(ym);saveDca();afterDcaChange()}
function dcaRedo(ym){dcaStore.skip=dcaStore.skip.filter(x=>x!==ym);saveDca();dcaAutoRun();afterDcaChange()}
function afterDcaChange(){syncInvested();renderPriceSummary();scheduleApp()}
function renderDca(){
 const el=document.getElementById('dcaCard');if(!el)return;
 if(dcaAutoRun()){setTimeout(afterDcaChange,0)}
 const now=new Date(),thisYm=ym2(now),due=dcaDate(now.getFullYear(),now.getMonth()),plan=planUsd()/fxRate(),base=STATEMENT.realizedEur+customCost();
 const e=dcaStore.list.find(x=>x.ym===thisYm),skipped=dcaStore.skip.includes(thisYm),inStatement=thisYm<=STATEMENT.ym;
 let next=due;if(now>=due&&(inStatement||e||skipped))next=dcaDate(now.getFullYear(),now.getMonth()+1);
 const legsHtml=x=>`<details class="dlegs"><summary>${x.legs.length} activos · ${x.usd} $ al cambio ${fmt(x.fx,4)}</summary><div class="dleg-grid">${x.legs.map(l=>`<span><b>${esc(l.t)}</b> ${fmt(l.units,6)} u · ${fmt(suCv(l.price,l.cur),2)} $${l.when!==x.day?' <small>('+l.when.slice(5).split('-').reverse().join('/')+')</small>':''} · ${l.usd} $</span>`).join('')}</div></details>`;
 const invRow=x=>realInv()!=null?`<span>Capital invertido según eToro: <b>${peur(realInv())}</b></span>`:`<span>Capital invertido: ${peur(base+dcaTotal()-usdToEur(x.usd))} → <b>${peur(base+dcaTotal())}</b></span>`;
 let pend='',done='';   // lo pendiente se ve siempre; lo ya hecho, dentro del detalle
 if(inStatement){const st=D.monthlyFlows.find(r=>r[0]===thisYm);done=`<div class="dcaok"><b>✓ ${monthName(thisYm)}: incluida en el extracto eToro del ${STATEMENT.dateEs}</b>${st&&st[1]>0?`<span>${peur(usdToEur(st[1]))} depositados (${fmt(st[1],2)} $)</span>`:''}</div>`}
 else if(skipped)pend=`<div class="dcapend"><b>${monthName(thisYm)}: marcada como no realizada</b><button type="button" class="chip" data-act="dcaRedo" data-ym="${thisYm}">Volver a añadir</button></div>`;
 else if(e&&dcaApplied(e))done=`<div class="dcaok"><b>✓ Aportación de ${monthName(thisYm)} añadida automáticamente</b><span>${dcaAmt(e)} el ${e.day.split('-').reverse().join('/')}</span>${invRow(e)}${legsHtml(e)}<button type="button" class="chip" data-act="dcaUndo" data-ym="${thisYm}">Deshacer</button></div>`;
 else if(e)pend=`<div class="dcapend"><b>Aportación de ${monthName(thisYm)}: ${dcaAmt(e)} ${realPos?'por asignar':'sumados como efectivo'}</b><span class="muted">Las unidades se asignarán en cuanto haya precios del día ${DCA_DAY}.</span><button type="button" class="chip" data-act="dcaUndo" data-ym="${thisYm}">Deshacer</button></div>`;
 const prev=dcaStore.list.filter(x=>x.ym!==thisYm).sort((a,b)=>a.ym<b.ym?1:-1);
 const hist=prev.length?`<div class="dcahist"><span class="lbl" style="display:block;margin:14px 0 6px">Aportaciones automáticas anteriores</span>${prev.map(x=>`<div class="dcarow"><span>${monthName(x.ym)}</span><span>${dcaAmt(x)}</span><span class="muted">${dcaApplied(x)?x.legs.length+' activos':'efectivo'}</span><button type="button" class="chip" data-act="dcaUndo" data-ym="${x.ym}">Deshacer</button></div>`).join('')}</div>`:'';
 el.innerHTML=`<div class="lbl-row dcal"><span class="lbl">Aportación mensual</span><span><b>${peur(plan)}</b> <span class="muted">próxima el ${next.toLocaleDateString('es-ES',{day:'numeric',month:'long'})}</span></span></div><button type="button" class="chip dplan" data-act="plan">Cambiar plan</button>${pend}<details class="dlegs dhow"><summary>Ver detalle</summary>${done}${hist}<p class="muted">El día ${DCA_DAY} de cada mes, o el primer día laborable si cae en fin de semana, se añaden las unidades del plan (<span data-noi18n>${planLegs().map(l=>l.t+' '+l.usd+' $').join(' · ')}</span>) al precio de cierre de ese día, y el importe se suma al capital invertido. Cuando cargues un extracto nuevo, el extracto sustituye a estas aportaciones. Se calculan también en GitHub, así que se ven igual en todos tus navegadores.</p></details>`;
}
