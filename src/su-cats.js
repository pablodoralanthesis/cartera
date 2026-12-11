// Notas por categoría (Valoración, Gestión, Crecimiento…) de las acciones: con la cuenta gratuita del usuario (secretos SU_EMAIL / SU_PASSWORD)
// se inicia sesión y se lee la nota media de cada categoría, la misma que muestra el Score Card de la web. Uso: node src/su-cats.js <carpeta data>
// No se toca el detalle enmascarado de los indicadores; solo la nota por categoría. No se imprime ninguna credencial.
const fs=require('fs'),path=require('path');
const EM=process.env.SU_EMAIL||'',PW=process.env.SU_PASSWORD||'',out=process.argv[2]||'data';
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
  const tok=await p.evaluate(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/CognitoIdentityServiceProvider/.test(k)&&/idToken$/.test(k))return localStorage.getItem(k)}return null});
  if(!tok)return console.error('su-cats: no se pudo iniciar sesión');
  let old={};try{old=JSON.parse(fs.readFileSync(path.join(out,'su-cats.json'),'utf8')).items||{}}catch(e){}
  const items={...old};
  for(const t of tickers){
   try{const r=await fetch('https://api.stockunlock.com/stockUnlockScore/calculateTickerScore?isDataMasked=true&needAiSummaries=false&ticker='+encodeURIComponent(t),{headers:{authorization:tok,accept:'application/json'}});
    if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json(),G=j.groupToInsightsData||{},o={};
    Object.keys(G).forEach(k=>{const a=G[k]&&G[k].metadata&&G[k].metadata.averageScore;if(typeof a==='number'&&isFinite(a)&&a>=0&&a<=5)o[k]=a});
    if(Object.keys(o).length>=4)items[t]=o}catch(e){console.error('su-cats',t,e.message)}
   await new Promise(r=>setTimeout(r,800));
  }
  fs.writeFileSync(path.join(out,'su-cats.json'),JSON.stringify({updated:new Date().toISOString(),items}));
  console.log('su-cats:',Object.keys(items).join(' '));
 }finally{await b.close()}
})().catch(e=>console.error('su-cats',String(e.message).split(SU_EMAIL_PLACEHOLDER()).join('***')));
function SU_EMAIL_PLACEHOLDER(){return EM||'\u0000'}
