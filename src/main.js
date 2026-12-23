import './style.css';
import { whenStyled } from './ready.js';
import { mount } from './games/shape-of-the-world/game.js';
import { installGuards } from './guards.js';
import { registerServiceWorker } from './pwa.js';
import { createAudio } from './sound.js';
import { installVoiceInput } from './voice/system.js';

const root = document.querySelector('#app');
const audio = createAudio();
installVoiceInput();
installGuards();
registerServiceWorker();

const HUB_URL = 'https://sparkle-games.vercel.app';

function onHome() {
  window.location.href = HUB_URL;
}

whenStyled(() => mount(root, { audio, onHome }));

if (import.meta.env.DEV) {
  window.__sparkleAudio = audio;
}
