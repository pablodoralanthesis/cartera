/* ===== Idioma ES/EN: el panel está escrito en español; en inglés se traduce el texto ya pintado con un diccionario. ===== */
if(LANG==='en'){(()=>{
const DICT=/*DICT*/{}/*END*/;
const MES={ene:'Jan',enero:'January',feb:'Feb',febrero:'February',mar:'Mar',marzo:'March',abr:'Apr',abril:'April',may:'May',mayo:'May',jun:'Jun',junio:'June',jul:'Jul',julio:'July',ago:'Aug',agosto:'August',sep:'Sep',sept:'Sep',septiembre:'September',oct:'Oct',octubre:'October',nov:'Nov',noviembre:'November',dic:'Dec',diciembre:'December'};
const DIA={lunes:'Monday',martes:'Tuesday',miércoles:'Wednesday',jueves:'Thursday',viernes:'Friday',sábado:'Saturday',domingo:'Sunday'};
const L='(?<![\\p{L}])',R='(?![\\p{L}])';
const reM=new RegExp(L+'('+Object.keys(MES).sort((a,b)=>b.length-a.length).join('|')+')\\.?'+R,'giu'),reD=new RegExp(L+'('+Object.keys(DIA).join('|')+')'+R,'giu');
const reEM=/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b/g,reED=/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/g;
const NUM=/\d+(?:[.,:\/]\d+)*/g;
const nk=s=>s.replace(reD,'~').replace(reM,'~').replace(NUM,'#');
const D={};const pc=s=>s.replace(/([\d#])[ \u00a0]%/g,'$1%');   // en inglés el % va pegado al número
Object.keys(DICT).forEach(k=>{D[pc(nk(k))]=pc(DICT[k])});
const full=(w,src)=>src.length>3&&!/^(sept?)$/i.test(src)?w:w.slice(0,3);
const mesEn=m=>MES[m.toLowerCase().replace('.','')],capD=w=>DIA[w.toLowerCase()];
const dateRules=s=>{let m;const M='('+Object.keys(MES).join('|')+')',W='('+Object.keys(DIA).join('|')+')';
 const t=(re,f)=>(m=s.match(new RegExp('^'+re+'$','iu')))?f(m):null;
 return t(W+', (\\d+) de '+M+'(?: de (\\d{4}))?',m=>capD(m[1])+', '+mesEn(m[3])+' '+m[2]+(m[4]?', '+m[4]:''))
 ||t('(\\d+) de '+M+'(?: de (\\d{4}))?',m=>mesEn(m[2])+' '+m[1]+(m[3]?', '+m[3]:''))
 ||t(M+' de (\\d{4})',m=>mesEn(m[1])+' '+m[2])
 ||t('(\\d+) '+M+'\\.? (\\d{2,4})',m=>mesEn(m[2])+' '+m[1]+', '+m[3])
 ||t('(\\d+) '+M+'\\.?',m=>mesEn(m[2])+' '+m[1])
 ||t(M+'\\.? (\\d{2,4})',m=>mesEn(m[1])+' '+m[2])
 ||t('hace (\\d+) (h|d|min)',m=>m[1]+' '+m[2]+' ago')
 ||t('(.+?) · hace (\\d+) (h|d|min)',m=>m[1]+' · '+m[2]+' '+m[3]+' ago')
 ||null};
const rules=[
 [/^(Buen[oa]s [^,]+), (.+)$/,m=>tr(m[1])+', '+m[2]],
 [/^(.+?) · cotización: (.+)$/,m=>m[1]+' · quote: '+fin(m[2])],
 [/^(\S+) (con reinversión \(DRIP\)|retorno total|solo precio)(:?)(.*)$/,m=>m[1]+' '+({'con reinversión (DRIP)':'DRIP','retorno total':'total return','solo precio':'price only'})[m[2]]+m[3]+m[4]],
 [/^Dividendos (\d+)\/(\d+) · (.+)$/,m=>'Dividends '+m[1]+'/'+m[2]+' · '+m[3]],[/^hace (\d+) (h|d|min) · (.+)$/,m=>m[1]+' '+m[2]+' ago · '+m[3]],[/^hace minutos · (.+)$/,m=>'minutes ago · '+m[1]],[/^ayer · (.+)$/,m=>'yesterday · '+m[1]],
 [/^(Ene|Abr|Ago|Dic)$/,m=>mesEn(m[1])],[/^Dividendo de (.+)$/,m=>m[1]+' dividend'],[/^Resultados de (.+)$/,m=>m[1]+' earnings'],[/^Ver noticias de (.+)$/,m=>'News for '+m[1]],[/^Resaltar (.+)$/,m=>'Highlight '+m[1]],[/^Ver (.+) en Yahoo Finance$/,m=>'View '+m[1]+' on Yahoo Finance'],
 [/^Último: (.+?)( · la fuente no registra cambios más recientes)?$/,m=>'Latest: '+tr(m[1])+(m[2]?' · the source has no more recent changes':'')],
 [/^(.+?) → (.+)$/,m=>{const a=dateRules(m[1]),b=dateRules(m[2]);return a&&b?a+' → '+b:null}],
 [/^Añadir (.+)$/,m=>'Add '+m[1]],[/^Sobre (.+)$/,m=>'About '+m[1]],[/^Datos de (.+)$/,m=>'Data from '+m[1]],[/^Quitar (.+)$/,m=>'Remove '+m[1]],
 [/^(.+?): (\d[^]*)$/,m=>{const h=tr(m[1]);return h!==m[1]?h+': '+fin(m[2],1):null}],
 [/^(.+?) · (.+)$/,m=>{const a=tr(m[1]),b=tr(m[2]);return a!==m[1]||b!==m[2]?a+' · '+b:null}]
];
function tr(raw){
 raw=pc(raw.replace(/\u00a0/g,' '));
 // El diccionario está en dólares: los textos en euros se traducen como si lo fueran y se repone el símbolo.
 if(raw.includes('€')&&!raw.includes('$'))return tr(raw.replace(/€/g,'$')).replace(/\$/g,'€');
 const s=raw.replace(/\s+/g,' ').trim();if(!s||!/[\p{L}$]/u.test(s))return raw;
 let en=null;const nums=[],ms=[],ds=[];
 s.replace(reM,x=>(ms.push(x),x)).replace(reD,x=>(ds.push(x),x));
 const key=nk(s);en=D[key];
 if(en==null){en=dateRules(s);if(en!=null)return raw.replace(s,en)}
 if(en==null){for(const [re,f] of rules){const m=s.match(re);if(m){en=f(m);if(en!=null){return raw.replace(s,en)}}}}
 if(en==null){const f=fin(s,1).replace(/Domicilio/g,'Domicile');return f!==s?raw.replace(s,f):raw}
 s.replace(NUM,x=>(nums.push(x),x));
 let i=0;en=en.replace(/#/g,()=>i<nums.length?nums[i++]:'#');
 let a=0,b=0;en=en.replace(reEM,w=>{const src=ms[a++];return src?(full(Object.values({x:mesEn(src)})[0]||w,src.replace('.',''))):w}).replace(reED,w=>{const src=ds[b++];return src?capD(src):w});
 return raw.replace(s,fin(en,1));
}
function fin(t,sc){t=t.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(x,d,m,y)=>+m<13?mesEn(Object.keys(MES).filter(k=>k.length===3)[m-1])+' '+ +d+', '+y:x).replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b( (?=\d{4}))?/g,(x,d,m,y)=>m+' '+d+(y?', ':''));if(sc)t=t.replace(/(\d[\d.,]*) B \$/g,'$1 T $').replace(/(\d[\d.,]*) mil M \$/g,'$1 B $');return t.replace(/(-?\d[\d.,]*(?: [BMkT])?) \$/g,(m,n)=>n.charAt(0)==='-'?'-$'+n.slice(1):'$'+n).replace(/(\d[\d.,]*) ?([kM])\$/g,'$$$1$2')}
const ATTR=['title','placeholder','aria-label','data-tip','alt'];
const tN=n=>{const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||p.closest('[data-noi18n]'))return;const v=n.nodeValue;if(v===n.__t)return;const o=tr(v);if(o!==v){n.__t=o;n.nodeValue=o}};
const tE=e=>{if(e.closest&&e.closest('[data-noi18n]'))return;ATTR.forEach(k=>{const v=e.getAttribute&&e.getAttribute(k);if(v){const o=tr(v);if(o!==v)e.setAttribute(k,o)}})};
function walk(root){if(root.nodeType===3){tN(root);return}if(root.nodeType!==1)return;tE(root);root.querySelectorAll('[title],[placeholder],[aria-label],[data-tip],[alt]').forEach(tE);const w=document.createTreeWalker(root,4);let n;while(n=w.nextNode())tN(n)}
let busy=false;
const mo=new MutationObserver(ml=>{if(busy)return;busy=true;try{ml.forEach(m=>{if(m.type==='characterData')tN(m.target);else if(m.type==='attributes')tE(m.target);else m.addedNodes.forEach(walk)})}finally{busy=false;mo.takeRecords()}});
const start=()=>{document.documentElement.lang='en';walk(document.body);setTitle();mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR})};
start();
})()}
