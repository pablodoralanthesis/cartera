const assert=require('node:assert/strict');
const relevant=require('./news-filter.js');
const {pickTheme,themeFor}=require('./noticias-es.js');
const silver='WSLV.L';
for(const [title,ok] of [
 ['Historias de plata bajo la carpa con fotografías de Igor Gonzalo',false],
 ['Sube el precio del oro por onza',false],
 ['El precio de la medalla de plata',false],
 ['La plata sube un 2 % por la demanda industrial',true],
 ['Previsión del XAG/USD para esta semana',true],
 ['El oro y la plata caen tras la reunión de la Fed',true]
]){
 assert.equal(relevant(silver,title),ok,title);
 const rows=pickTheme({news:[{title,link:'https://example.org/'}]},themeFor('Physical Silver'),silver);
 if(!ok)assert.equal(rows.length,0);
}
assert(!relevant('TSM','Samsung aumenta sus inversiones en chips'));
assert(relevant('TSM','TSMC anuncia una nueva fábrica'));
assert(!relevant('ICGA.DE','Las bolsas asiáticas suben tras las elecciones'));
assert(relevant('ICGA.DE','El Hang Seng sube un 2 %'));
