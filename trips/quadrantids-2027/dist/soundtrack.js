'use strict';
(() => {
  const track = document.querySelector('#soundtrack');
  const toggle = document.querySelector('#soundtrack-toggle');
  const status = document.querySelector('#soundtrack-status');
  if (!track || !toggle || !status) return;
  const key = 'quadrantid:soundtrack:session';
  let pausedByChoice = false;
  let resumeAt = 0;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || '{}');
    pausedByChoice = saved.paused === true;
    if (Number.isFinite(saved.at) && saved.at > 0) resumeAt = saved.at;
  } catch {}
  track.volume = .32;
  toggle.hidden = false;
  track.addEventListener('loadedmetadata', () => {
    if (resumeAt < track.duration - .5 && resumeAt > 0) track.currentTime = resumeAt;
    resumeAt = 0;
  }, {once:true});
  const update = () => {
    const playing = !track.paused && !track.ended;
    toggle.textContent = playing ? 'Pause Clair de lune' : 'Play Clair de lune';
  };
  const save = () => {
    try { sessionStorage.setItem(key, JSON.stringify({paused:pausedByChoice, at:track.ended ? 0 : (track.currentTime || resumeAt)})); } catch {}
  };
  async function start(fromButton) {
    if (fromButton) status.textContent = '';
    try {
      await track.play();
      status.textContent = '';
    } catch (error) {
      if (fromButton && error.name !== 'AbortError') status.textContent = 'Playback unavailable. Try the recording link below.';
    }
    update();
  }
  track.addEventListener('playing', update);
  track.addEventListener('pause', update);
  track.addEventListener('ended', () => {update();save();});
  window.addEventListener('pagehide', save);
  toggle.addEventListener('click', () => {
    if (track.paused || track.ended) {
      pausedByChoice = false;
      save();
      start(true);
    } else {
      pausedByChoice = true;
      track.pause();
      save();
    }
  });
  if (!pausedByChoice) start(false);
})();
