import { createVoice } from '../../sound.js';

/**
 * Words the narrator says better spelled for the ear. Only the voice sees these; the words on screen
 * and the iPad's own voice keep the real spelling. Each entry was picked with the Whisper sweep method
 * recorded in scripts/voice/README (render every line with the narrator, transcribe, fix, repeat).
 * The English-only voice gets foreign names and words as respellings (design 7.2).
 */
export const RESPELL = {
  Chile: 'Chili', Czechia: 'Checkia', Illinois: 'Illinoi', Uruguay: 'Yura-gwai', Isle: 'Aisle', Kansas: 'Kan-zuss', Connecticut: 'Connetticut',
  Idaho: 'Ida-hoe', Missouri: 'Mizzouri', Oregon: 'Orry-gun',
  'Tromsø': 'Trom-suh', 'Asunción': 'Ah-soon-see-on', Paraguay: 'Para-gwai', Bolivia: 'Bo-liv-ee-a', Kenya: 'Ken-ya', Tanzania: 'Tan-za-nee-a',
  Senegal: 'Sen-eh-gall', Mauritania: 'More-ih-tay-nee-a', Kilimanjaro: 'Kil-ih-man-jar-oh', Pilar: 'Pee-lar', Wren: 'Wren', Zawadi: 'Za-wah-dee',
  Neema: 'Nee-ma', Leif: 'Layf', Aroha: 'Ah-ro-ha', 'Lucía': 'Loo-see-a', 'Tomás': 'To-mahs', 'Sofía': 'So-fee-a', Zainab: 'Zy-nab', Haru: 'Ha-roo',
  Fatou: 'Fa-too', Quechua: 'Keh-chwa', 'Guaraní': 'Gwa-ra-nee', Gibraltar: 'Jih-brawl-ter', Bosphorus: 'Bos-for-us', Levant: 'Leh-vant',
  cochineal: 'Kotch-ih-neel', 'piñata': 'Pin-yah-ta', sabar: 'Sah-bar', mandazi: 'Man-dah-zee', Pangaea: 'Pan-jee-a', Maori: 'Mow-ree',
  Colombia: 'Ko-lum-bee-a', 'Bogotá': 'Bo-go-tah', Reykjavik: 'Rake-ya-vik', Inuvik: 'Ih-noo-vik', Khartoum: 'Kar-toom', Asante: 'Ah-san-tay',
  Wolof: 'Wo-lof', Swahili: 'Swa-hee-lee', Mombasa: 'Mom-bah-sa', Cusco: 'Koo-sko', Madrid: 'Ma-drid', Stella: 'Stella',
  'Hola!': 'Oh-la!', 'Konnichiwa!': 'Koh-nee-chee-wa!', 'Jambo!': 'Jahm-bo!', 'Hei!': 'Hay!', 'Marhaba!': 'Mar-ha-ba!', 'Kia ora!': 'Kee-ah or-ah!',
  "G'day!": 'Guh-day!', 'Salaam aleekum!': 'Sa-lahm a-lay-koom!', 'Howdy!': 'How-dee!', Hola: 'Oh-la', hola: 'oh-la', marhaba: 'mar-ha-ba',
};

/** The explorer guide's voice: the shared voice with this game's narrator and respellings. */
export function createSpeech(audio = null) {
  const voice = createVoice({ audio, game: 'shape-of-the-world' });
  return {
    /** Call from inside the pointerdown that asked for the line. Never throws. */
    speak: (text) => voice.speak(text, { respell: RESPELL }),
    /** Lines likely to be needed next, most likely first. Replaces the last list. */
    prepare: (lines) => voice.prepare(lines, { respell: RESPELL }),
    cancel: () => voice.cancel(),
    destroy: () => voice.destroy(),
    status: () => voice.status(),
  };
}
