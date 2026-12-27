// node src/resultados.test.js
const a=require('assert'),{resultados,todas}=require('./resultados.js');console.error=()=>{};
const S=x=>Date.parse(x)/1000,Y={TSM:{earningsDate:[{raw:S('2027-01-14T06:00Z')}],isEarningsDateEstimate:false},'MC.PA':{earningsDate:[{raw:S('2027-01-26T17:00Z')},{raw:S('2027-01-30T17:00Z')}],isEarningsDateEstimate:false},AAPL:{earningsDate:[]}};
const red=(crumb='abc.DEF/123')=>async u=>({ok:!/ROTO/.test(u),status:500,headers:{getSetCookie:()=>['A=1; Path=/']},text:async()=>crumb,json:async()=>({quoteSummary:{result:[{calendarEvents:{earnings:Y[decodeURIComponent(u.match(/Summary\/([^?]+)/)[1])]}}]}})});
(async()=>{const now=Date.parse('2026-12-27'),at='2026-12-27T00:00:00.000Z',old={ROTO:{at:'x',d:'2027-02-01',est:true},TSM:{at:'x',d:'2027-01-13',est:true},VENDIDA:{at:'x',d:'2027-02-01',est:true}};
 a.deepEqual(await resultados(['TSM','MC.PA','AAPL','ROTO'],old,red(),now,0),{TSM:{at,d:'2027-01-14',est:false},'MC.PA':{at,d:'2027-01-26',est:true},AAPL:{at,d:null,est:true},ROTO:old.ROTO});
 a.deepEqual(await resultados(['TSM'],old,red('Too Many Requests'),now,0),{TSM:old.TSM});
 const Q={us:[{symbol:'AAPL',earningsTimestamp:S('2026-10-29T20:00Z'),earningsTimestampStart:S('2027-01-28T21:00Z'),isEarningsDateEstimate:true},{symbol:'JPM',earningsTimestamp:S('2027-01-14T11:45Z'),isEarningsDateEstimate:false},{symbol:'VIEJA',earningsTimestamp:S('2026-10-01T11:45Z')}],au:[{symbol:'BHP.AX',earningsTimestampStart:S('2027-02-15T21:30Z'),isEarningsDateEstimate:false}]};
 const f2=async(u,o)=>{const b=o.body&&JSON.parse(o.body).query.operands[0].operands[1];return {ok:b!=='se',status:504,headers:{getSetCookie:()=>['A=1']},text:async()=>'abc.DEF',json:async()=>({finance:{result:[{quotes:Q[b]}]}})}};
 const R=await todas({updated:'x',d:{'2026-12-20':'PASADA','2027-01-20':'VIEJA~ ERIC.ST~','2027-01-27':'AAPL~'}},f2,now,0,{us:2,se:1,au:1});
 a.deepEqual(R,{n:3,updated:'x',d:{'2027-01-14':'JPM','2027-01-20':'ERIC.ST~','2027-01-28':'AAPL~','2027-02-15':'BHP.AX'}});console.log('resultados OK')})();
