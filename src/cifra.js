// Lo personal (extracto, plan, posiciones, compras y rentabilidad) solo se publica cifrado, en data/privado.json.
//   node src/cifra.js abre     descifra y deja cada archivo en su sitio (.gitignore impide que se suban)
//   node src/cifra.js cierra   vuelve a cifrarlos
// La contraseña es el secreto PANEL_CLAVE. PBKDF2-SHA256 (600.000 vueltas) + gzip + AES-256-GCM; src/puerta.html hace lo mismo en el navegador.
// Para cambiarla: guarda la vieja en PANEL_CLAVE_ANTERIOR, pon la nueva en PANEL_CLAVE y lanza «Datos del panel»; luego puedes borrar la vieja.
// PANEL_PLAN («IUSQ.DE=100, TSM=25»), si existe, sustituye al plan mensual: lo escribe el botón «Cambiar plan» del panel.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),c=require('crypto');
const FILES=['src/statement.json','src/config.json','data/posiciones.json','data/dca.json','data/rentabilidad.json'],OUT='data/privado.json',IT=600000;
const llave=(clave,sal,it)=>c.pbkdf2Sync(clave.normalize('NFC'),sal,it,32,'sha256');
function cifra(obj,clave,sal=c.randomBytes(16)){
 const iv=c.randomBytes(12),k=c.createCipheriv('aes-256-gcm',llave(clave,sal,IT),iv),ct=Buffer.concat([k.update(zlib.gzipSync(JSON.stringify(obj))),k.final(),k.getAuthTag()]);
 return {v:1,it:IT,sal:sal.toString('base64'),iv:iv.toString('base64'),ct:ct.toString('base64')};
}
function descifra(j,clave){
 const b=k=>Buffer.from(j[k],'base64'),ct=b('ct'),d=c.createDecipheriv('aes-256-gcm',llave(clave,b('sal'),j.it),b('iv'));d.setAuthTag(ct.subarray(-16));
 try{return JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(ct.subarray(0,-16)),d.final()])))}catch(e){throw new Error('PANEL_CLAVE no es la contraseña con la que se cifraron los datos')}
}
function planDe(txt,plan,assets){
 const M=[...txt.matchAll(/([\w.^-]+)\s*[=:]\s*(\d+(?:[.,]\d+)?)/g)].map(m=>[m[1],+m[2].replace(',','.')]),A=Object.fromEntries(assets.map(a=>[a.t,a.n]));
 if(!M.some(m=>m[1]>0)||M.some(m=>!A[m[0]]))throw new Error('PANEL_PLAN no se entiende o tiene un activo desconocido; se mantiene el plan anterior');
 return M.filter(m=>m[1]>0).map(([t,v])=>[(plan.find(p=>p[0].split(' ')[0]===t)||[t+' – '+A[t].replace(/&/g,'&amp;')])[0],v]);
}
function main(que,raiz='.',clave=(process.env.PANEL_CLAVE||'').trim(),vieja=(process.env.PANEL_CLAVE_ANTERIOR||'').trim(),plan=(process.env.PANEL_PLAN||'').trim()){
 const p=f=>path.join(raiz,f),hay=fs.existsSync(p(OUT));
 if(!clave&&!hay)return 'cifra: aún no hay contraseña, todo sigue como estaba';
 if([...clave].length<12)throw new Error(clave?'PANEL_CLAVE es demasiado corta: mínimo 12 caracteres':'falta el secreto PANEL_CLAVE');
 const viejo=hay?JSON.parse(fs.readFileSync(p(OUT),'utf8')):null;let datos=null,nueva=false;
 if(viejo)try{datos=descifra(viejo,clave)}catch(e){if(!vieja)throw e;datos=descifra(viejo,vieja);nueva=true}   // con otra contraseña falla aquí y no se pisa nada
 if(que==='abre'){if(datos)for(const f of FILES)fs.writeFileSync(p(f),JSON.stringify(datos[path.basename(f)]));
  if(plan){const f=p('src/config.json'),C=JSON.parse(fs.readFileSync(f,'utf8'));C.plan=planDe(plan,C.plan,JSON.parse(fs.readFileSync(p('src/statement.json'),'utf8')).assets);fs.writeFileSync(f,JSON.stringify(C))}
  return 'cifra: '+(datos?'abierto':'aún sin cifrar')}
 const o={};for(const f of FILES)o[path.basename(f)]=JSON.parse(fs.readFileSync(p(f),'utf8'));   // si falta alguno, se para aquí
 fs.writeFileSync(p(OUT),JSON.stringify(cifra(o,clave,viejo&&!nueva?Buffer.from(viejo.sal,'base64'):undefined)));return 'cifra: guardado cifrado';   // misma sal: los dispositivos no vuelven a pedir la contraseña
}
module.exports={cifra,descifra,main,FILES,OUT};
if(require.main===module)try{console.log(main(process.argv[2]))}catch(e){console.error('cifra:',e.message);process.exit(1)}
