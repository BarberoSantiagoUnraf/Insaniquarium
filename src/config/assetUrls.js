import backgroundUrl from '../../assets/background.png';
import menuBackgroundUrl from '../../assets/PantallaPrincipal.png';
import mojarritaLarvaUrl from '../../assets/S_Mojarrita_Larva.png';
import mojarritaJuvenileUrl from '../../assets/S_Mojarrita_Joven.png';
import mojarritaAdultUrl from '../../assets/S_Mojarrita_Adulto.png';
import mojarritaOldUrl from '../../assets/S_Mojarrita_Viejo.png';
import surubiLarvaUrl from '../../assets/S_Surubi_Larva.png';
import surubiJuvenileUrl from '../../assets/S_Surubi_Joven.png';
import surubiAdultUrl from '../../assets/S_Surubi_Adulto.png';
import surubiOldUrl from '../../assets/S_Surubi_Viejo.png';
import { TEXTURES } from './constants.js';

export const IMAGE_ASSETS = Object.freeze([
  Object.freeze({ key: TEXTURES.BACKGROUND, url: backgroundUrl }),
  Object.freeze({ key: TEXTURES.MENU_BACKGROUND, url: menuBackgroundUrl }),
  Object.freeze({ key: TEXTURES.MOJARRITA_LARVA, url: mojarritaLarvaUrl }),
  Object.freeze({ key: TEXTURES.MOJARRITA_JUVENILE, url: mojarritaJuvenileUrl }),
  Object.freeze({ key: TEXTURES.MOJARRITA, url: mojarritaAdultUrl }),
  Object.freeze({ key: TEXTURES.MOJARRITA_OLD, url: mojarritaOldUrl }),
  Object.freeze({ key: TEXTURES.SURUBI_LARVA, url: surubiLarvaUrl }),
  Object.freeze({ key: TEXTURES.SURUBI_JUVENILE, url: surubiJuvenileUrl }),
  Object.freeze({ key: TEXTURES.SURUBI, url: surubiAdultUrl }),
  Object.freeze({ key: TEXTURES.SURUBI_OLD, url: surubiOldUrl }),
]);
