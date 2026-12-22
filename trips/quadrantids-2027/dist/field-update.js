'use strict';
const dayButtons=[...document.querySelectorAll('.five-days button')];
const confetti=document.querySelector('#celebration');
const replay=document.querySelector('#replay');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const palette=['#f3c089','#b8c9e3','#f4efe5','#d39aba','#89b3ad'];
function celebrate(){
 if(!confetti)return;
 const pieces=Array.from({length:36},(_,i)=>{
  const piece=document.createElement('span');
  piece.className='confetti'+(reduced.matches?' static':'');
  const vars={x:(i*29%97)+'%',y:(i*47%95)+'%',size:(4+i%7)+'px',colour:palette[i%palette.length],duration:(1250+i%11*70)+'ms',delay:(i%10*43)+'ms',drift:(i%17*7-55)+'px',spin:(i%19*55-430)+'deg'};
  for(const [key,value] of Object.entries(vars))piece.style.setProperty('--'+key,value);
  return piece;
 });
 confetti.replaceChildren(...pieces);
}
for(const button of dayButtons)button.addEventListener('click',()=>{
 for(const candidate of dayButtons){
  const active=candidate===button;
  candidate.setAttribute('aria-pressed',String(active));
  document.getElementById(candidate.getAttribute('aria-controls')).hidden=!active;
 }
 if(replay)replay.hidden=button.dataset.day!=='3';
 if(button.dataset.day==='3')celebrate();
 else confetti?.replaceChildren();
});
replay?.addEventListener('click',celebrate);
if(document.querySelector('.day.birthday[aria-pressed=true]'))celebrate();
