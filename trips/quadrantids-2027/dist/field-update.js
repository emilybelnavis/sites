'use strict';
const dayButtons=[...document.querySelectorAll('.five-days button')];
for(const button of dayButtons)button.addEventListener('click',()=>{
 for(const candidate of dayButtons){
  const active=candidate===button;
  candidate.setAttribute('aria-pressed',String(active));
  document.getElementById(candidate.getAttribute('aria-controls')).hidden=!active;
 }
});
