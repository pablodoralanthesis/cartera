// Notas por categoría (Valoración, Gestión, Crecimiento…) de las acciones: con la cuenta gratuita del usuario (secretos SU_EMAIL / SU_PASSWORD)
// se inicia sesión y se lee la nota media de cada categoría, la misma que muestra el Score Card de la web. Uso: node src/su-cats.js <carpeta data>
// No se toca el detalle enmascarado de los indicadores; solo la nota por categoría. No se imprime ninguna credencial.
const fs=require('fs'),path=require('path');
const EM=process.env.SU_EMAIL||'',PW=process.env.SU_PASSWORD||'',out=process.argv[2]||'data';
const SU_ORD=['Valuation','Returns','Growth','Financial Health','Profitability','Dividends','Analyst'];
(async()=>{
 if(!EM||!PW)return console.log('su-cats: faltan los secretos SU_EMAIL / SU_PASSWORD');
 let S;try{S=JSON.parse(fs.readFileSync(path.join(out,'stockunlock.json'),'utf8'))}catch(e){return console.error('su-cats: falta stockunlock.json')}
 const tickers=Object.entries(S.items).filter(([t,v])=>v.k==='stock').map(([t])=>t);
 const {chromium}=require('playwright');const b=await chromium.launch();
 try{
  const p=await (await b.newContext({userAgent:'Mozilla/5.0'})).newPage();
  await p.goto('https://stockunlock.com/login',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(3000);
  await p.locator('input[type="email"],input[name*="mail" i],input[name*="user" i]').first().fill(EM);await p.locator('input[type="password"]').first().fill(PW);
  await p.locator('button[type="submit"],button:has-text("Log in"),button:has-text("Sign in")').first().click();await p.waitForTimeout(9000);
  if(!(await p.evaluate(()=>Object.keys(localStorage).some(k=>/CognitoIdentityServiceProvider.*idToken$/.test(k)))))return console.error('su-cats: no se pudo iniciar sesión');
  let old={};try{old=JSON.parse(fs.readFileSync(path.join(out,'su-cats.json'),'utf8')).items||{}}catch(e){}
  const items={...old},got={},all={};
  // Las notas reales solo llegan en las peticiones que hace la propia página con la sesión iniciada: se leen de esas respuestas.
  p.on('response',async r=>{const u=r.url();if(!/calculateTickerScore/.test(u)||r.status()!==200)return;try{const j=await r.json(),t=decodeURIComponent((u.match(/ticker=([^&]+)/)||[])[1]||''),G=j.groupToInsightsData||{},o={};
   Object.keys(G).forEach(k=>{const a=G[k]&&G[k].metadata&&G[k].metadata.averageScore;if(typeof a==='number'&&isFinite(a)&&a>=0&&a<=5)o[k]=a});
   if(Object.keys(o).length<4)return;const h=await r.request().allHeaders(),auth=!!h.authorization;
   (all[t]=all[t]||[]).push({auth,masked:/isDataMasked=true/.test(u),ai:/needAiSummaries=true/.test(u),o});
   if(auth)got[t]=o}catch(e){}});
  for(const t of tickers){
   try{await p.goto('https://stockunlock.com/stockDetails/'+encodeURIComponent(t)+'/general',{waitUntil:'domcontentloaded',timeout:60000});
    for(let i=0;i<20&&!got[t];i++)await p.waitForTimeout(1000);
    await p.waitForTimeout(6000);
    console.log('su-cats',t,'respuestas:',JSON.stringify((all[t]||[]).map(x=>[x.auth,x.masked,x.ai,SU_ORD.map(k=>x.o[k]).join('')])));
    {const tx=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));const m=tx.search(/Valuation Score/i);console.log('su-cats DOM',t,'url',p.url().replace(/\?.*/,''),'login-visible',/Log ?in|Sign ?in|Iniciar/i.test(tx.slice(0,600)),'sesion',/Log ?out|Sign ?out|My Account|Account/i.test(tx),m<0?'sin':tx.slice(m,m+200));await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(12000);const t2=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));const m2=t2.search(/Valuation Score/i);console.log('su-cats DOM2',t,m2<0?'sin':t2.slice(m2,m2+200))}
    if(false)items[t]=got[t];else console.error('su-cats',t,'sin respuesta')}catch(e){console.error('su-cats',t,String(e.message).split('\n')[0])}
  }
  if(0)fs.writeFileSync(path.join(out,'su-cats.json'),JSON.stringify({updated:new Date().toISOString(),items}));
  console.log('su-cats:',Object.keys(items).join(' '));
 }finally{await b.close()}
})().catch(e=>console.error('su-cats',String(e.message).split(SU_EMAIL_PLACEHOLDER()).join('***')));
function SU_EMAIL_PLACEHOLDER(){return EM||'\u0000'}
