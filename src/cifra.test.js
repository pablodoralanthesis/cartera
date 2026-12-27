// node src/cifra.test.js
const a=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),{main,FILES,OUT}=require('./cifra.js');
const r=fs.mkdtempSync(path.join(os.tmpdir(),'cifra-')),p=f=>path.join(r,f),K='perro azul cuatro lunas';fs.mkdirSync(p('src'));fs.mkdirSync(p('data'));
FILES.forEach((f,i)=>fs.writeFileSync(p(f),JSON.stringify({n:i,t:'secreto-ñ-'+i})));
a.match(main('cierra',r,''),/aún no hay/);a(!fs.existsSync(p(OUT)));            // sin contraseña no cambia nada
a.throws(()=>main('cierra',r,'corta'),/12/);
main('cierra',r,K);const c1=fs.readFileSync(p(OUT),'utf8');a(!/secreto/.test(c1));
FILES.forEach(f=>fs.rmSync(p(f)));a.throws(()=>main('cierra',r,K));a.equal(fs.readFileSync(p(OUT),'utf8'),c1);   // si falta un archivo, no pisa lo cifrado
main('abre',r,K);FILES.forEach((f,i)=>a.deepEqual(JSON.parse(fs.readFileSync(p(f))),{n:i,t:'secreto-ñ-'+i}));
for(const q of ['abre','cierra'])a.throws(()=>main(q,r,'otra contraseña larga'),/no es la contraseña/);a.throws(()=>main('cierra',r,''),/falta/);a.equal(fs.readFileSync(p(OUT),'utf8'),c1);
main('cierra',r,K);const c2=JSON.parse(fs.readFileSync(p(OUT)));a.equal(c2.sal,JSON.parse(c1).sal);a.notEqual(c2.iv,JSON.parse(c1).iv);
// cambio de contraseña
const N='otra contraseña larga';main('abre',r,N,K);main('cierra',r,N,K);a.notEqual(JSON.parse(fs.readFileSync(p(OUT))).sal,c2.sal);main('abre',r,N);a.throws(()=>main('abre',r,K));a.equal(JSON.parse(fs.readFileSync(p(FILES[4]))).n,4);
// plan desde el secreto
fs.writeFileSync(p(FILES[0]),JSON.stringify({assets:[{t:'TSM',n:'Taiwan'},{t:'SAP.DE',n:'S&P'}]}));fs.writeFileSync(p(FILES[1]),JSON.stringify({nombre:'X',plan:[['TSM – Chips',25]]}));main('cierra',r,N);
main('abre',r,N,'','TSM=30, SAP.DE = 12,5');a.deepEqual(JSON.parse(fs.readFileSync(p(FILES[1]))),{nombre:'X',plan:[['TSM – Chips',30],['SAP.DE – S&amp;P',12.5]]});
main('cierra',r,N);for(const m of ['hola','TSM=0','ZZZ=5'])a.throws(()=>main('abre',r,N,'',m),/PANEL_PLAN/);a.equal(JSON.parse(fs.readFileSync(p(FILES[1]))).plan[0][1],30);
fs.rmSync(r,{recursive:true});console.log('cifra OK');
