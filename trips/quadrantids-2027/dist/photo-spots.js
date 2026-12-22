'use strict';
const photoTabs = [...document.querySelectorAll('.photo-tabs [role="tab"]')];
function selectPhotoTab(index, moveFocus = false) {
  photoTabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
  if (moveFocus) photoTabs[index].focus();
}
photoTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectPhotoTab(index));
  tab.addEventListener('keydown', event => {
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index + photoTabs.length - 1) % photoTabs.length; break;
      case 'ArrowRight': next = (index + 1) % photoTabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = photoTabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectPhotoTab(next, true);
  });
});
