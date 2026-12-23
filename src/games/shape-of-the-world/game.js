import './game.css';

/** Placeholder stage while the rebuild lands; replaced by the real router in the next commits. */
export function mount(root, { audio, onHome } = {}) {
  root.innerHTML = '<div class="stage"><h1>Shape of the World</h1><button type="button" class="home" aria-label="Home">Home</button></div>';
  root.querySelector('.home').addEventListener('click', () => onHome?.());
  return () => { root.innerHTML = ''; };
}
