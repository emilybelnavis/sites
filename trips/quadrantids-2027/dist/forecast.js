'use strict';
const $=(s,p=document)=>p.querySelector(s);
const $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const seq=['2027-01-02','2027-01-03','2027-01-04','2027-01-05'];
const fmtDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',month:'short',day:'numeric'});
const fmtHour=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const localISO = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'});
const metres= v=>Number.isFinite(v)?v:null;
const u=(e)=>new Date(e.replace(' ','T').replace(/Z$/,'')+'Z');
function chill(t,v){if(t>0||t==null||v==null||v<5)return null;const w=v**.16;return 13.12+.6215*t-11.37*w+.3965*t*w}
function temp(t){let n=Math.round(t);return (n<0?'−'+Math.abs(n):n)+'°'}
async function json(url){let response=await fetch(url,{signal:AbortSignal.timeout(10000),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('Forecast unavailable');return response.json()}
function write(card, field, value){$('[data-field="'+field+'"]',card).textContent=value}
function formatDay(card,h,daily){
 const day=card.dataset.date;const rows=[];
 for(let i=0;i<h.time.length;i++) if(h.time[i].slice(0,10)===day) rows.push({time:h.time[i],t:metres(h.temperature_2m[i]),v:metres(h.wind_speed_10m[i]),p:metres(h.precipitation[i]),c:metres(h.cloud_cover[i])});
 const state=$('.wx-state',card);
 if(!rows.length){state.textContent='Outside forecast window';return false}
 const vals=key=>rows.map(row=>row[key]).filter(Number.isFinite), temps=vals('t'), clouds=vals('c'), wind=rows.map(row=>chill(row.t,row.v)).filter(Number.isFinite);
 const nativeDaily=daily?.precipitation_sum?.[daily?.time?.indexOf(day)];
 const total=Number.isFinite(nativeDaily)?nativeDaily:null;
 const full=temps.length===24&&clouds.length===24&&total!==null;
 state.textContent=full?'Model forecast':'Partial model coverage';
 write(card,'temp',temps.length?temp(Math.max(...temps))+'C / '+temp(Math.min(...temps))+'C':'Not available');
 write(card,'precip',total!==null?total.toFixed(1)+' mm':'Not available');
 write(card,'chill',wind.length?temp(Math.min(...wind))+'C':temps.length?'Not applicable':'Not available');
 write(card,'cloud',clouds.length?Math.round(clouds.reduce((a,b)=>a+b,0)/clouds.length)+'%':'Not available');
 $('.metrics',card).hidden=false;
 const detail=$('.hourly',card);
 for(const row of rows){
  const hour=+row.time.slice(11,13);
  if(hour%3||row.c===null)continue;
  const utc=new Date(row.time+'-05:00');
  const li=document.createElement('li');
  li.append(row.time.slice(11,16)+' EST · ');
  const b=document.createElement('strong');b.textContent=row.c+'%';li.append(b);
  const sm=document.createElement('small');sm.textContent=utc.toISOString().slice(11,16)+' UT · Jan '+ +utc.toISOString().slice(8,10);li.append(sm);
  $('ol',detail).append(li);
 }
 detail.hidden=!$('li',detail);return true;
}
async function weather(){
 const status=$('#wx-status');if(!status)return;
 const params=new URLSearchParams({latitude:'44.94',longitude:'-79.53',models:'gfs_global',hourly:'temperature_2m,precipitation,wind_speed_10m,cloud_cover',daily:'precipitation_sum',timezone:'America/Toronto',forecast_days:'16'});
 try{
  const data=await json('https://api.open-meteo.com/v1/forecast?'+params);
  if(!Array.isArray(data?.hourly?.time))throw Error('No forecast series');
  const count=$$('.weather article').map(c=>formatDay(c,data.hourly,data.daily)).filter(Boolean).length;
  status.textContent=count?'GFS loaded at '+new Date().toLocaleString('en-CA',{timeZone:'America/Toronto'})+' Toronto time · '+count+' of '+seq.length+' trip dates in model range.':'Trip dates are outside the current GFS window. Check closer to Jan 2.';
 }catch{status.textContent='The GFS feed could not be loaded. Use the forecast links below and refresh later.';$$('.wx-state').forEach(n=>n.textContent='Forecast unavailable');}
}
function auroraTile(parent,day,label){
 const article=document.createElement('article'), head=document.createElement('p'), content=document.createElement('p');
 head.className='eyebrow';head.textContent='JAN '+ +day.slice(-2);content.textContent=label;article.append(head,content);parent.append(article)
}
async function aurora(){
 const status=$('#aurora-status');if(!status)return;
 const parent=$('#aurora-days');
 try{
 const raw=await json('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json');
 if(!Array.isArray(raw))throw Error('No Kp data');
 const rows=raw.flatMap(row=>{
   // NOAA supplies named fields now. Older feeds used a header and positional rows.
   const [time,value,kind]=Array.isArray(row)?row:[row?.time_tag,row?.kp,row?.observed];
   if(typeof time!=='string'||String(kind).toLowerCase()!=='predicted'||value==null||value==='')return [];
   const d=u(time),kp=Number(value);
   return Number.isFinite(+d)&&Number.isFinite(kp)?[{d,kp,day:localISO.format(d)}]:[];
 });
 for(const day of seq){
  const records=rows.filter(r=>r.day===day);
  if(!records.length){auroraTile(parent,day,'Not in 3-day prediction');continue}
  const peak=records.reduce((a,b)=>b.kp>a.kp?b:a);
  auroraTile(parent,day,'Highest listed Kp '+peak.kp+' · '+fmtHour.format(peak.d)+' EST / '+peak.d.toISOString().slice(11,16)+' UT '+peak.d.toISOString().slice(8,10)+' Jan. Within available bins only.');
 }
 status.textContent=rows.some(r=>seq.includes(r.day))?'Three-hour forecast bins from NOAA SWPC.':'Trip dates are outside NOAA’s current 3-day prediction. Use the 27-day outlook for background, then check again closer to departure.';
 }catch{status.textContent='The NOAA Kp feed could not be loaded. View the official outlook below.';for(const day of seq)auroraTile(parent,day,'Forecast feed unavailable');}
}
function packing(){
 const boxes=$$('[data-check]');if(!boxes.length)return;
 const key='quadrantid-field-guide-packing-v1';
 // Migrate older browser-local checkmarks without changing any item IDs.
 const previousKey='quadrantid-field-guide-\x73olo-packing-v1';let checked={};
 try{
  const current=localStorage.getItem(key), previous=localStorage.getItem(previousKey);
  checked=JSON.parse(current??previous??'{}')||{};
  if(current===null&&previous!==null)localStorage.setItem(key,JSON.stringify(checked));
 }catch{}
 function render(){
  const n=boxes.filter(b=>b.checked).length;$('#pack-status').textContent=n+' of '+boxes.length+' packed';$('#pack-progress').value=n;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(checked))}catch{}render()}
 boxes.forEach(b=>{b.checked=Boolean(checked[b.dataset.check]);b.addEventListener('change',()=>{checked[b.dataset.check]=b.checked;save()})});
 $('#pack-reset').addEventListener('click',()=>{if(window.confirm('Clear all saved checkmarks for this trip?')){boxes.forEach(b=>b.checked=false);checked={};save()}});
 render();
}
packing();weather();aurora();
