// Monta el panel: toma estilos, datos y cálculos del HTML original y los coloca en la nueva estructura de vistas.
const fs=require('fs'),path=require('path');
const [,,src,out]=process.argv,dir=__dirname;
const must=(c,m)=>{if(!c)throw new Error(m)};
const h=fs.readFileSync(src,'utf8').replace(/\r\n/g,'\n');
const style=h.slice(h.indexOf('<style>')+7,h.indexOf('</style>'));
must(h.split('<script>').length===2,'se esperaba un solo <script>');
let js=h.slice(h.indexOf('<script>')+8,h.lastIndexOf('</script>'));
const bStart=h.indexOf('<div class="card" id="s-hoy">'),bEnd=h.indexOf('</main>');
must(bStart>0&&bEnd>bStart,'cuerpo no encontrado');
const body=h.slice(bStart,bEnd);
const ids=['s-hoy'];
const pos=ids.map(i=>body.indexOf('<div class="card" id="'+i+'"'));
pos.forEach((p,i)=>must(p>=0&&(i===0||p>pos[i-1]),'sección '+ids[i]+' no encontrada o fuera de orden'));
const seg={};ids.forEach((id,i)=>{seg[id]=body.slice(pos[i],i+1<ids.length?pos[i+1]:body.length)});
const rep1=(s,a,b,what)=>{must(s.split(a).length===2,'reemplazo no único: '+what);return s.split(a).join(b)};
js=rep1(js,'const fmt=(n,d=2)=>','loadCustom();const fmt=(n,d=2)=>','cargar añadidos');
const rl='renderLive(total,valid.length,valid.filter(a=>priceCache[a.t].fresh).length);}';
js=rep1(js,rl,rl.slice(0,-1)+'scheduleApp();}','hook precios');
const rd=f=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r\n/g,'\n');
let page=rd('shell.html');
const put=(k,v)=>{must(page.split(k).length===2,'marcador '+k);page=page.split(k).join(v)};
put('/*STYLE*/',style+rd('app.css'));
// Aquí no entra ningún dato personal: el extracto y lo demás llegan cifrados y puerta.html los deja en PRIV antes de arrancar.
js=rep1(js,'loadCustom();const fmt=','Object.assign(D,{assets:STATEMENT.assets,monthly:STATEMENT.monthly,monthlyFlows:STATEMENT.monthlyFlows});loadCustom();const fmt=','datos del extracto');
ids.forEach(id=>put('<!--SEG:'+id+'-->',seg[id]));   // los segmentos se pegan al final, con todas sus ediciones
const fullJs=("const STATEMENT=PRIV['statement.json'];\n"+rd('news-filter.js')+'\n'+rd('pre.js')+'\n'+rd('dca.js')+'\n'+rd('hist.js')+'\n'+rd('monthret.js')+'\n'+rd('preview.js')+'\n'+rd('insight.js')+'\n'+rd('extra.js')+'\n'+rd('evo.js')+'\n'+rd('proy.js')+'\n'+rd('diaria.js')+'\n'+rd('cartera.js')+'\n'+rd('su-core.js')+'\n'+rd('su.js')+'\n'+rd('su-tabs.js')+'\n'+rd('su-gen.js')+'\n'+rd('su-div.js')+'\n'+rd('adddlg.js')+'\n'+js+'\n'+rd('post.js')+'\n'+rd('avisos.js')+'\n'+rd('i18n.js').replace('/*DICT*/{}/*END*/',()=>rd('i18n-en.json'))).split("NumberFormat('es-ES'").join('NumberFormat(LOC').split("toLocaleString('es-ES',{minimumFractionDigits").join('toLocaleString(LOC,{minimumFractionDigits');
must(!/<\/script/i.test(fullJs),'el JS contiene </script');
new Function(fullJs);
put('/*JS*/',fullJs);
// Bloque Mapa / Rentabilidad / Dividendos: va al final de la página porque usa funciones del script principal.
{const i=page.lastIndexOf('</body>');must(i>=0,'falta </body>');page=page.slice(0,i)+rd('lab.html')+rd('puerta.html')+page.slice(i)}
fs.writeFileSync(out,page);
console.log('OK',out,page.length,'bytes');
