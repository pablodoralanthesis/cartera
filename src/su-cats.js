// Notas por categoría (Valoración, Gestión, Crecimiento…) de las acciones: con la cuenta gratuita del usuario
// (secretos SU_EMAIL / SU_PASSWORD) se inicia sesión y se lee la nota media de cada categoría, la misma que
// muestra el Score Card de la web. Uso: node src/su-cats.js <carpeta data>
// No se toca el detalle enmascarado de los indicadores; solo la nota por categoría. No se imprime ninguna credencial.
const fs=require('fs'),path=require('path');
const EM=process.env.SU_EMAIL||'',PW=process.env.SU_PASSWORD||'',out=process.argv[2]||'data';
const SHOT=process.env.SU_SHOTS||'';
const CATS=['Valuation','Management','Growth','Profitability','Fin. Health','Dividends','Analyst'];
const clean=s=>String(s).split(EM||'\u0000').join('***').split(PW||'\u0000').join('***');
// Lee las 7 notas de la tarjeta Score Card tal como están pintadas.
const readCard=p=>p.evaluate(cats=>{
 const tx=document.body.innerText.replace(/\s+/g,' ');
 const o={};let n=0;
 cats.forEach(c=>{const m=tx.match(new RegExp(c.replace('.','\\.')+'\\s*(?:Score)?\\s*(?:Key Score)?\\s*([0-5])\\.00'));if(m){o[c]=+m[1];n++}});
 return {o,n,loading:/skeleton|MuiSkeleton/i.test(document.body.innerHTML),acct:/Log ?out|Sign ?out|My Account|Subscription/i.test(tx)};
},CATS);
(async()=>{
 if(!EM||!PW)return console.log('su-cats: faltan los secretos SU_EMAIL / SU_PASSWORD');
 let S;try{S=JSON.parse(fs.readFileSync(path.join(out,'stockunlock.json'),'utf8'))}catch(e){return console.error('su-cats: falta stockunlock.json')}
 const tickers=Object.entries(S.items).filter(([t,v])=>v.k==='stock').map(([t])=>t);
 const {chromium}=require('playwright');const b=await chromium.launch();
 try{
  const p=await (await b.newContext({userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',viewport:{width:1400,height:1100}})).newPage();
  await p.goto('https://stockunlock.com/login',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(4000);
  await p.locator('input[type="email"],input[name*="mail" i],input[name*="user" i]').first().fill(EM);
  await p.locator('input[type="password"]').first().fill(PW);
  await p.locator('button[type="submit"],button:has-text("Log in"),button:has-text("Sign in")').first().click();
  await p.waitForTimeout(10000);
  // Cerrar el aviso de cookies y el anuncio de la app, que tapan la página.
  const dismiss=async()=>{for(const sel of ['button:has-text("Accept All")','button:has-text("Reject All")','[aria-label="close" i]','button:has-text("×")']){try{const l=p.locator(sel).first();if(await l.isVisible({timeout:1500}))await l.click({timeout:2000})}catch(e){}}};
  await dismiss();
  const logged=await p.evaluate(()=>Object.keys(localStorage).some(k=>/CognitoIdentityServiceProvider.*idToken$/.test(k)));
  console.log('su-cats: sesión iniciada (token):',logged,'| url:',p.url().replace(/\?.*/,''));
  if(SHOT){fs.mkdirSync(SHOT,{recursive:true});await p.screenshot({path:path.join(SHOT,'login.png'),fullPage:false})}
  if(!logged)return console.error('su-cats: no se pudo iniciar sesión');
  let old={};try{old=JSON.parse(fs.readFileSync(path.join(out,'su-cats.json'),'utf8')).items||{}}catch(e){}
  const items={...old};
  for(const t of tickers){
   try{
    await p.goto('https://stockunlock.com/stockDetails/'+encodeURIComponent(t)+'/general',{waitUntil:'domcontentloaded',timeout:60000});
    await p.waitForTimeout(4000);await dismiss();
    try{await p.getByRole('tab',{name:/^Scores$/}).first().click({timeout:8000})}catch(e){try{await p.locator('button:has-text("Scores"),a:has-text("Scores")').first().click({timeout:6000})}catch(e2){console.error('su-cats',t,'sin pestana Scores')}}
    await p.waitForTimeout(8000);
    console.log('su-cats',t,'candados:',await p.locator('svg[data-testid="LockIcon"],[data-testid*="Lock"]').count());
    {const tx=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,2500));console.log('su-cats TXT',t,tx)}
    // Esperar a que la tarjeta deje de cambiar: dos lecturas iguales separadas en el tiempo.
    let prev='',stable=null,reads=[];
    for(let i=0;i<24;i++){
     await p.waitForTimeout(2500);
     const r=await readCard(p);const sig=CATS.map(c=>r.o[c]===undefined?'-':r.o[c]).join('');
     reads.push(sig+(r.loading?'L':''));
     if(r.n===7&&!r.loading&&sig===prev){stable=r;break}
     prev=r.n===7&&!r.loading?sig:'';
    }
    console.log('su-cats',t,'lecturas:',reads.join(' '),'| cuenta visible:',stable?stable.acct:'?');
    if(SHOT)await p.screenshot({path:path.join(SHOT,t.replace(/[^\w.-]/g,'_')+'.png'),fullPage:false});
    if(stable)items[t]=stable.o;else console.error('su-cats',t,'no se estabilizó');
   }catch(e){console.error('su-cats',t,clean(String(e.message).split('\n')[0]))}
  }
  if(Object.keys(items).length)fs.writeFileSync(path.join(out,'su-cats.json'),JSON.stringify({updated:new Date().toISOString(),items}));
  console.log('su-cats:',JSON.stringify(items));
 }finally{await b.close()}
})().catch(e=>console.error('su-cats',clean(String(e&&e.message))));
