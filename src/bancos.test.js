// node src/bancos.test.js
const a=require('assert'),{leer,bancos}=require('./bancos.js');
const f=(m,d,x='')=>`<div class="fomc-meeting__month col"><strong>${m}</strong></div><div class="fomc-meeting__date col">${d}</div>${x}`;
const fed='<h4>2024 FOMC Meetings</h4>'+f('January','30-31')+f('Apr/May','30-1')+f('August','22 (notation vote)')+f('December','17-18*')+'<h4>2027 FOMC Meetings</h4>'+f('January','26-27')+f('October','26-27','<div>Monetary Policy Strategy Meeting</div>')+f('November','16-17*');
a.deepEqual(leer('fed',fed),['2024-01-31','2024-05-01','2024-12-18','2027-01-27','2027-11-17']);
const b=(d,t)=>`<dt> ${d} </dt> <dd> Governing Council of the ECB: ${t}</dd>`,mp='monetary policy meeting in Frankfurt';
a.deepEqual(leer('bce',b('03/02/2027',mp+' (Day 1)')+b('04/02/2027',mp+' (Day 2), followed by press conference')+b('24/02/2027','non-monetary policy meeting (virtual)')+b('18/03/2027',mp+' (Day 2), followed by press conference')+b('29/04/2027',mp+' (Day 2), followed by press conference')+b('28/10/2027','monetary policy meeting hosted by X, followed by press conference')),['2027-02-04','2027-03-18','2027-04-29','2027-10-28']);
const j=x=>`<tr> <td>${x}</td> <td>May 1 (Fri.)</td> </tr>`;
a.deepEqual(leer('boj','<caption>Table : 2027</caption><tr> <th>Date</th></tr>'+j('<a href="k.pdf">Jan. 21 (Thurs.), 22 (Fri.) [PDF 171KB]</a>')+j('Mar. 17   (Wed.), 18 (Thurs.)')+j('Apr. 30 (Fri.), May 3 (Mon.)')+j('June 10 (Thurs.), 11 (Fri.)')+'</table>'),['2027-01-22','2027-03-18','2027-05-03','2027-06-11']);
a.throws(()=>leer('fed','<html>otra cosa</html>'));
// si una web falla, se conservan sus fechas anteriores
console.error=()=>{};bancos({fed:{at:'x',d:['2027-01-27']}},async()=>({ok:false,status:500})).then(r=>{a.deepEqual(r,{fed:{at:'x',d:['2027-01-27']}});console.log('bancos OK')});
