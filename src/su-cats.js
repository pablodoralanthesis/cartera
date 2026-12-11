// Notas por categoría (Valoración, Gestión, Crecimiento…) de las acciones. Con la cuenta gratuita del usuario
// (secretos SU_EMAIL / SU_PASSWORD) se inicia sesión y se lee el Score Card de cada ficha, el mismo que ves en la web.
// Uso: node src/su-cats.js <carpeta data>
//
// Con el plan gratuito esas notas suelen estar bloqueadas: la web pinta números de relleno aleatorios detrás del
// difuminado. Para no publicar nunca esos números falsos, cada ficha se carga DOS veces y solo se guardan las notas
// si ambas cargas coinciden: las de relleno cambian en cada carga, las reales no.
// No se toca el detalle enmascarado de los indicadores, ni se imprime ninguna credencial.
const fs=require('fs'),path=require('path');
const EM=process.env.SU_EMAIL||'',PW=process.env.SU_PASSWORD||'',out=process.argv[2]||'data';
const CATS=['Valuation','Management','Growth','Profitability','Fin. Health','Dividends','Analyst'];
const clean=s=>String(s).split(EM||'\u0000').join('***').split(PW||'\u0000').join('***');
const readCard=p=>p.evaluate(cats=>{
 const tx=document.body.innerText.replace(/\s+/g,' '),o={};let n=0;
 cats.forEach(c=>{const m=tx.match(new RegExp(c.replace('.','\\.')+'\\s*(?:Score)?\\s*(?:Key Score)?\\s*([0-5])\\.00'));if(m){o[c]=+m[1];n++}});
 return {o,n};
},CATS);
// Carga la ficha y espera a que el Score Card deje de cambiar.
const loadCard=async(p,t)=>{
 await p.goto('https://stockunlock.com/stockDetails/'+encodeURIComponent(t)+'/general',{waitUntil:'domcontentloaded',timeout:60000});
 let prev='';
 for(let i=0;i<20;i++){
  await p.waitForTimeout(2500);
  const r=await readCard(p),sig=CATS.map(c=>r.o[c]===undefined?'-':r.o[c]).join('');
  if(r.n===CATS.length&&sig===prev)return {o:r.o,sig};
  prev=r.n===CATS.length?sig:'';
 }
 return null;
};
(async()=>{
 if(!EM||!PW)return console.log('su-cats: faltan los secretos SU_EMAIL / SU_PASSWORD');
 let S;try{S=JSON.parse(fs.readFileSync(path.join(out,'stockunlock.json'),'utf8'))}catch(e){return console.error('su-cats: falta stockunlock.json')}
 const tickers=Object.entries(S.items).filter(([t,v])=>v.k==='stock').map(([t])=>t);
 const {chromium}=require('playwright');const b=await chromium.launch();
 try{
  const p=await (await b.newContext({userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',viewport:{width:1400,height:1100}})).newPage();
  await p.goto('https://stockunlock.com/login',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(4000);
  for(const sel of ['button:has-text("Accept All")','[aria-label="close" i]']){try{const l=p.locator(sel).first();if(await l.isVisible({timeout:1500}))await l.click({timeout:2000})}catch(e){}}
  await p.locator('input[type="email"],input[name*="mail" i],input[name*="user" i]').first().fill(EM);
  await p.locator('input[type="password"]').first().fill(PW);
  await p.locator('button[type="submit"],button:has-text("Log in"),button:has-text("Sign in")').first().click();
  await p.waitForTimeout(10000);
  if(!await p.evaluate(()=>Object.keys(localStorage).some(k=>/CognitoIdentityServiceProvider.*idToken$/.test(k))))return console.error('su-cats: no se pudo iniciar sesión');
  let old={},prevUpd=null;
  try{const j=JSON.parse(fs.readFileSync(path.join(out,'su-cats.json'),'utf8'));old=j.items||{};prevUpd=j.updated}catch(e){}
  const items={...old};let nuevas=0;
  for(const t of tickers){
   try{
    const a=await loadCard(p,t);if(!a){console.log('su-cats',t,'no se pudo leer');continue}
    const c=await loadCard(p,t);if(!c){console.log('su-cats',t,'no se pudo leer (2.ª carga)');continue}
    if(a.sig!==c.sig){console.log('su-cats',t,'bloqueado (números de relleno:',a.sig,'/',c.sig+')');continue}
    items[t]=a.o;nuevas++;console.log('su-cats',t,'desbloqueado:',a.sig);
   }catch(e){console.error('su-cats',t,clean(String(e.message).split('\n')[0]))}
  }
  if(nuevas){fs.writeFileSync(path.join(out,'su-cats.json'),JSON.stringify({updated:new Date().toISOString(),items}));console.log('su-cats: guardadas',nuevas,'acciones');}
  else console.log('su-cats: sigue bloqueado para todas; no se escribe nada'+(prevUpd?' (último dato: '+prevUpd+')':''));
 }finally{await b.close()}
})().catch(e=>console.error('su-cats',clean(String(e&&e.message))));
