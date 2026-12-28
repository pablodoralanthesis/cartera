// Se aplica tanto en la descarga como en el panel. Las coincidencias de tema
// complementan la selección de idioma y fuente, nunca bastan fragmentos de palabra.
function assetHeadline(t,title){
 const s=String(title||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const financial=/\b(precios?|cotiza\w*|mercados?|bolsas?|futuros?|onzas?|dolar(?:es)?|euros?|fed|inversor\w*|invertir|inversion\w*|puntos?|indices?|tipos|rendimientos?|acciones|prediccion\w*|prevision\w*|pronostico\w*|mineria|demanda|oferta|reservas?|refugio|inflacion|maximos?|minimos?|sube\w*|baja\w*|cae\w*|alza|repunte|rally|rebota\w*|lbma|price\w*|markets?|stocks?|shares?|equities|futures|trading|ounces?|bullion|invest\w*|forecast\w*|rises?|falls?|gains?|losses|demand|supply|rates?)\b/.test(s);
 if(!s.trim())return false;
 switch(t){
 case 'WSLV.L':
 case 'PPFB.DE':{
  const silver=t==='WSLV.L';
  if((silver?/\b(wslv|slv|xag(?:usd|eur)?|physical silver)\b/:/\b(ppfb|gld|xau(?:usd|eur)?|physical gold)\b/).test(s))return true;
  if(/\b(medallas?|olimpic\w*|futbol|balon de oro|globos? de oro|bodas de|joyeria|alfombra roja|rio de la plata|mar del plata|medals?|golden globes?|silver screen)\b/.test(s))return false;
  return financial&&(silver?/\b(plata|silver)\b/:/\b(oro|gold)\b/).test(s);
 }
 case 'TSM':return /\b(tsmc?|taiwan semi\w*)\b/.test(s);
 case 'SAP.DE':return /\bSAP\b/.test(title)&&!/^grafico de rentabilidades estacionales/.test(s);
 case 'MC.PA':return /\b(lvmh|louis vuitton|arnault|moet hennessy)\b/.test(s);
 case 'ICGA.DE':return /\b(icga|fxi|hang seng|csi 300|msci china)\b/.test(s)||financial&&/\b(chin[ao]s?|shanghai|pekin|beijing|shenzhen|yuan|hong kong|chinese)\b/.test(s);
 case 'IJPA.L':return /\b(ijpa|ewj|nikkei|topix|msci japan)\b/.test(s)||financial&&/\b(japon\w*|japan\w*|tokio|tokyo|yen)\b/.test(s);
 case 'MEUS.L':return /\b(meus|stoxx\w*|ibex|dax|cac 40|ftse 100)\b/.test(s)||financial&&/\b(europ\w*|bce|eurozona|eurozone)\b/.test(s);
 case 'IUSQ.DE':return /\b(iusq|acwi|msci|wall street|renta variable|fed|bolsas? (mundial\w*|global\w*)|global (stocks|shares|equities)|world stocks)\b/.test(s)||/\bmercados? (globales|mundiales|financieros|bursatiles)\b/.test(s)&&/\b(bolsa\w*|acciones|liquidez|tipos|indices?|inflacion|inversores|bonos|rally|cotiza\w*)\b/.test(s);
 case 'CNDX.L':return /\b(cndx|qqq|nasdaq)\b/.test(s)||financial&&/\b(nvidia|apple|microsoft|big tech|tecnolog\w*|chips?)\b/.test(s);
 case 'CSPX.L':return /\b(cspx|s&p|wall street|dow jones|us equities|stock market today)\b/.test(s);
 default:return true;
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports=assetHeadline;
