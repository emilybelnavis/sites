'use strict';
const dates={
  '2':['SATURDAY · JANUARY 2','Drive north and check in','Take the 400 and 11 to Fairfield. Check-in is at 3:00 p.m. EST. Check road and sky conditions and use the evening as an optional scouting or gear-test window.'],
  '3':['SUNDAY · JANUARY 3','Birthday','Celebrate during the day. If roads, skies and footing cooperate, head to the Barrens for the Quadrantids. Predicted peak: about 10:30 p.m. EST.'],
  '4':['MONDAY · JANUARY 4','After midnight & backup night','The main viewing night carries into Monday. The radiant rises higher overnight, even though activity may fall off after peak. Keep Monday evening as a weather backup, not a second predicted peak.'],
  '5':['TUESDAY · JANUARY 5','Checkout and drive home','Check out by 11:00 a.m. EST. Check room outlets for chargers, then check road conditions before heading south.']
};
const individual=[
 ['chair','Outdoor chair'],['change','Change of clothes'],['layers','Warm outdoor layers','Base layer, insulated midlayer and windproof outer layer.'],['boots','Insulated boots and spare warm socks'],['gloves','Warm hat, neck warmer and gloves','Liner gloves help when handling camera controls.'],['thermos','Insulated mug or thermos'],['water','Water bottle'],['snacks','Snacks and a warm drink'],['backup','Personal backup battery and cable'],['meds','Personal medicines'],['heat','Hand and toe warmers'],['lamp','Red headlamp and spare batteries'],['traction','Traction aids for icy footing'],['blanket','Warm blanket or seat pad']
];
const groups=[
 ['b','Traveller 1','Personal gear',[
 ['aid','First aid kit'],['emergency','Car emergency kit already in car','Verify jump pack, scraper, snow brush, shovel, traction, flashlight and blanket.'],['bag','Camera bag','',true],['tracker','Astro mount tracker and components','Mount head, tripod, wedge, plate, counterweight and shaft, tools, hand controller and cables as applicable.'],['camera','Camera body and lenses','Include the wide lens for meteors and the telephoto for tracked targets.'],['media','Memory cards, readers and backup storage'],['camera-power','Camera batteries and charger'],['dew','Dew heater and power lead'],['focus','Bahtinov masks for the lenses you’re bringing'],['laptop','MacBook Pro and charger'],['usb','Tether cable, adapters and spare power leads'],['phone','Phone and watch chargers'],['astro-power','Dedicated external battery for astro gear','Pack the output cable that you tested with the mount.'],['second','Second tripod and quick-release plate'],['condensation','Seal bags and lens cloth','Bag cold gear before going indoors to reduce condensation.']]],
 ['z','Traveller 2','Personal gear',[
 ['camera','Camera gear and accessories','Camera, lenses, tripod and plate, spare cards, batteries, charger and cables.'],['wagon','Wagon','',true],['portable','Portable backup battery and cable'],['ecoflow','EcoFlow battery','Bring its charger and the leads for any gear it will power.']]],
 ['both-b','Both · Traveller 1','Individual winter kit',individual],
 ['both-z','Both · Traveller 2','Individual winter kit',individual],
 ['prep','Pre-trip checks','Shared checks',[
 ['charge','Charge all batteries','Camera, tracker, phones, watch, EcoFlow, power banks, headlamps and car jump pack.'],['test','Test all gear end to end','Power the tracker and dew heater, mount both cameras, test cables and take a short test exposure.'],['maps','Download offline maps','Cover the 400/11 drive, Gravenhurst, Southwood Road and the return. Save the parking-lot pin.'],['road','Check roads, weather and access','Review Ontario 511, local roads, cloud cover and the Southwood lot before leaving.'],['winter','Check winter car readiness','Top up windshield washer fluid and verify fuel or charge.'],['etiquette','Set red lights and dim screens','Avoid white lights at the observing area; park only where permitted.']]]
];
const $=s=>document.querySelector(s);
const create=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
const key='quadrantid-field-guide:2027:checks';
let state={};
try {const saved=JSON.parse(localStorage.getItem(key)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))state=saved;} catch {$('#storage-note').hidden=false;}
const lists=$('#lists');
const boxes=[];
for(const [id,title,subtitle,items] of groups){
  const card=create('article','panel');card.dataset.group=id;
  card.append(create('p','eyebrow',subtitle));
  const head=create('div','check-head'), count=create('span','count');head.append(create('h3','',title),count);card.append(head);
  card.count=count;
  for(const [code,name,desc,opt] of items){
    const row=create('label','check-row'),input=create('input'),text=create('span');input.type='checkbox';input.id=id+'-'+code;input.checked=state[input.id]===true;
    text.append(create('b','',name));if(opt)text.append(create('span','opt','Optional'));if(desc)text.append(create('small','',desc));
    row.append(input,text);card.append(row);boxes.push({input,id,opt:!!opt});
  }
  lists.append(card);
}
function update(){
 const essential=boxes.filter(x=>!x.opt), checked=essential.filter(x=>x.input.checked).length;
 $('#progress-text').textContent=checked+' / '+essential.length+' essentials';
 $('#progress-bar span').style.width=100*checked/essential.length+'%';
 for(const card of lists.children){const items=boxes.filter(x=>x.id===card.dataset.group&&!x.opt);card.count.textContent=items.filter(x=>x.input.checked).length+' / '+items.length;}
}
lists.addEventListener('change',e=>{const i=e.target;if(i.type!=='checkbox')return;state[i.id]=i.checked;try{localStorage.setItem(key,JSON.stringify(state));}catch{$('#storage-note').hidden=false;}update();});
$('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;const f=b.dataset.filter;
  for(const filter of $('#filters').children)filter.setAttribute('aria-pressed',String(filter===b));
  for(const card of lists.children){const id=card.dataset.group;card.hidden=!(f==='all'||id===f||id==='both-'+f);}
});
const confetti=$('#celebration');
const colours=['#ffc19d','#b7b9ff','#a3e9d9','#f8b0d7','#fff1b7'];
function celebrate(animate=true){
 confetti.replaceChildren();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let i=0;i<(reduced||!animate?19:45);i++){
  const piece=create('i','confetti'+(reduced||!animate?' static':''));
  for(const [k,v] of Object.entries({x:(46+Math.random()*53)+'%',y:(8+Math.random()*81)+'%',size:(4+Math.random()*7)+'px',colour:colours[i%5],duration:(.7+Math.random()*.8)+'s',delay:(Math.random()*.3)+'s',drift:(Math.random()*90-45)+'px',spin:(Math.random()*550-275)+'deg'}))piece.style.setProperty('--'+k,v);
  confetti.append(piece);
 }
}
let activeDay='3';
function showDay(day){
 activeDay=day;const [label,title,body]=dates[day];
 for(const b of $('#days').children)b.setAttribute('aria-pressed',String(b.dataset.day===day));
 $('#day-text').replaceChildren(create('p','eyebrow',label),create('h3','',title),create('p','',body));
 $('#replay').hidden=day!=='3';if(day==='3')celebrate();else confetti.replaceChildren();
}
$('#days').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(b)showDay(b.dataset.day);});
$('#replay').addEventListener('click',()=>{if(activeDay==='3')celebrate();});
update();celebrate(false);
