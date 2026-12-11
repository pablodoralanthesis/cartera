// Sonda de una sola vez: inicia sesión en Stock Unlock con la cuenta gratuita del usuario (secretos SU_EMAIL / SU_PASSWORD)
// y muestra en el log la ESTRUCTURA de las peticiones a su API (sin valores sensibles) para poder leer el detalle de las puntuaciones.
const {chromium}=require('playwright');
const EM=process.env.SU_EMAIL||'',PW=process.env.SU_PASSWORD||'';
const clean=s=>{s=String(s);[EM,PW].filter(Boolean).forEach(x=>{s=s.split(x).join('***')});return s.replace(/eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{5,}/g,'<jwt>').replace(/Bearer\s+\S+/gi,'Bearer <x>')};
const log=(...a)=>console.log(clean(a.join(' ')));
const shape=(v,d=0)=>{if(v===null)return 'null';if(Array.isArray(v))return '['+v.length+']'+(v.length&&d<3?shape(v[0],d+1):'');if(typeof v==='object'){return d>=3?'{…}':'{'+Object.entries(v).slice(0,25).map(([k,x])=>k+':'+shape(x,d+1)).join(', ')+'}'}return typeof v==='string'?JSON.stringify(v.slice(0,40)):String(v)};
(async()=>{
 if(!EM||!PW){log('Faltan los secretos SU_EMAIL / SU_PASSWORD');process.exit(0)}
 const b=await chromium.launch(),p=await (await b.newContext({userAgent:'Mozilla/5.0'})).newPage();
 let AUTHH=null,SCOREURL=null;
 p.on('request',r=>{const u0=r.url();if(/calculateTickerScore/.test(u0)&&!SCOREURL){SCOREURL=u0;AUTHH=r.headers()['authorization']||'';log('SCORE URL',u0);log('Auth prefijo:',AUTHH.split(' ').length>1?AUTHH.split(' ')[0]+' <token>':'<token sin prefijo> longitud '+AUTHH.length)}
  const u=r.url();if(/api\.stockunlock\.com|auth|login|token|identity|cognito|firebase|supabase/i.test(u)&&!/\.(png|jpg|svg|css|woff2?)(\?|$)/.test(u)){const h=Object.keys(r.headers()).filter(k=>/auth|token|cookie|x-/i.test(k));log('REQ',r.method(),u.split('?')[0],'| cabeceras de auth:',h.join(',')||'—',r.method()==='POST'?'| campos: '+(()=>{try{return Object.keys(JSON.parse(r.postData()||'{}')).join(',')}catch(e){return 'no-json'}})():'')}});
 p.on('response',async r=>{const u=r.url();if(/api\.stockunlock\.com/i.test(u)&&/NOMATCH/i.test(u)){try{const j=await r.json();log('RESP',r.status(),u.split('?')[0],'\n   ',shape(j))}catch(e){log('RESP',r.status(),u.split('?')[0],'(no json)')}}else if(/login|signin|auth|token/i.test(u)&&r.request().method()==='POST'){log('RESP-LOGIN',r.status(),u.split('?')[0])}});
 await p.goto('https://stockunlock.com/',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(4000);
 log('URL inicial',p.url());
 for(const sel of ['text=/log ?in|sign ?in|iniciar/i','a[href*="login"]','a[href*="signin"]']){const e=p.locator(sel).first();if(await e.count()){try{await e.click({timeout:5000});break}catch(err){}}}
 await p.waitForTimeout(3000);log('URL login',p.url());
 try{await p.locator('input[type="email"],input[name*="mail" i],input[name*="user" i]').first().fill(EM,{timeout:10000});await p.locator('input[type="password"]').first().fill(PW,{timeout:10000});
  await p.locator('button[type="submit"],button:has-text("Log in"),button:has-text("Sign in")').first().click({timeout:10000});}catch(e){log('Fallo rellenando el formulario:',e.message.split('\n')[0]);log('Texto de la página:',(await p.locator('body').innerText()).slice(0,300).replace(/\s+/g,' '))}
 await p.waitForTimeout(8000);log('URL tras login',p.url());
 for(const t of ['TSM']){await p.goto('https://stockunlock.com/stockDetails/'+t+'/scores',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(9000);
  log('Página scores:',p.url(),'| texto:',(await p.locator('body').innerText()).slice(0,500).replace(/\s+/g,' '))}
 // ¿qué token de Cognito coincide con la cabecera?
 const toks=await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/CognitoIdentityServiceProvider/.test(k)&&/(accessToken|idToken)$/.test(k))o[k.split('.').pop()]=localStorage.getItem(k)}return o});
 const raw=(AUTHH||'').replace(/^Bearer /i,'');log('Token usado =',Object.keys(toks).filter(k=>toks[k]===raw).join(',')||'ninguno coincide (claves: '+Object.keys(toks).join(',')+')');
 if(SCOREURL&&toks){const tk=toks.idToken&&toks.idToken===raw?toks.idToken:toks.accessToken;const r=await fetch(SCOREURL.replace(/ticker=[^&]*/i,'ticker=SAP.DE'),{headers:{authorization:AUTHH}});log('Repetir con node:',r.status);try{const j=await r.json();const v=j.groupToInsightsData&&j.groupToInsightsData.Valuation;log('VALUATION',JSON.stringify(v).slice(0,2500));log('FORMA completa',shape(j.groupToInsightsData&&j.groupToInsightsData.Dividends))}catch(e){log('sin json')}}
 await b.close();
})().catch(e=>{log('ERROR',e.message);process.exit(0)});
