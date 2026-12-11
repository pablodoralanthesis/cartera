// Sonda puntual: inicia sesión con la cuenta gratuita del usuario (SU_EMAIL / SU_PASSWORD) y compara las notas por categoría
// que muestra la web (Score Card) con las que devuelve la API. No imprime credenciales ni tokens.
const {chromium}=require('playwright');
const EM=process.env.SU_EMAIL||'',PW=process.env.SU_PASSWORD||'';
const clean=s=>{s=String(s);[EM,PW].filter(Boolean).forEach(x=>{s=s.split(x).join('***')});return s.replace(/eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{5,}/g,'<jwt>').replace(/Bearer\s+\S+/gi,'Bearer <x>')};
const log=(...a)=>console.log(clean(a.join(' ')));
(async()=>{
 if(!EM||!PW){log('Faltan los secretos');return}
 const b=await chromium.launch(),p=await (await b.newContext({userAgent:'Mozilla/5.0',viewport:{width:1500,height:1200}})).newPage();
 const api={};
 p.on('response',async r=>{const u=r.url();if(/calculateTickerScore/.test(u)&&r.status()===200){try{const j=await r.json(),t=(u.match(/ticker=([^&]+)/)||[])[1];api[t]=Object.fromEntries(Object.entries(j.groupToInsightsData||{}).map(([k,v])=>[k,v.metadata&&v.metadata.averageScore]).concat([['general',j.metadata&&j.metadata.generalScore]]))}catch(e){}}});
 await p.goto('https://stockunlock.com/login',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(3000);
 await p.locator('input[type="email"],input[name*="mail" i],input[name*="user" i]').first().fill(EM);await p.locator('input[type="password"]').first().fill(PW);
 await p.locator('button[type="submit"],button:has-text("Log in"),button:has-text("Sign in")').first().click();await p.waitForTimeout(8000);
 for(const t of ['TSM','SAP.DE','MC.PA']){
  await p.goto('https://stockunlock.com/stockDetails/'+t+'/general',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(10000);
  const txt=(await p.locator('body').innerText()).replace(/\s+/g,' ');const i=txt.indexOf('Score Card');
  log('WEB',t,'|',i>=0?txt.slice(i,i+520):'sin Score Card: '+txt.slice(0,200));
  log('API',t,JSON.stringify(api[t]||api[encodeURIComponent(t)]||'sin respuesta'));
 }
 await b.close();
})().catch(e=>{log('ERROR',e.message)});
