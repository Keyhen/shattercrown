// Effects are optional. They never decide the result or delay the next action.
function playCue(event) {
  const path = presentation.sounds[event];
  if (path) new Audio(path).play().catch(() => {});
}
function showRoll(die, slain) {
  playCue(slain ? 'slain' : 'attack');
  if (!presentation.rollDuration || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const image = document.querySelector('[data-die="'+die+'"] .gem');
  image?.animate?.([{transform:'rotate(-90deg) scale(1.4)'},{transform:'none'}],
    {duration:presentation.rollDuration});
}
if (presentation.music) {
  const music = new Audio(presentation.music);
  music.loop = true;
  document.addEventListener('click', () => music.play().catch(() => {}), {once:true});
}
