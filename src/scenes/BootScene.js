import Phaser from 'phaser';
import { IMAGE_ASSETS } from '../config/assetUrls.js';
import { COIN_TYPES, SCENE_KEYS, TEXTURES } from '../config/constants.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.BOOT);
  }

  preload() {
    IMAGE_ASSETS.forEach(({ key, url }) => this.load.image(key, url));
  }

  create() {
    const graphics = this.add.graphics();

    graphics.fillStyle(0x9a4f2e, 1);
    graphics.fillCircle(32, 32, 21);
    graphics.fillStyle(0xe0a055, 1);
    graphics.fillCircle(25, 27, 5);
    graphics.fillCircle(39, 36, 6);
    graphics.generateTexture(TEXTURES.FOOD, 64, 64);
    graphics.clear();

    COIN_TYPES.forEach((coin) => {
      graphics.fillStyle(coin.color, 1);
      graphics.fillCircle(16, 16, 12);
      graphics.lineStyle(2, 0xffffff, 0.85);
      graphics.strokeCircle(16, 16, 12);
      graphics.generateTexture(coin.texture, 32, 32);
      graphics.clear();
    });

    graphics.fillStyle(0x8fa8a0, 1);
    graphics.fillEllipse(52, 24, 70, 28);
    graphics.fillStyle(0x6c857d, 1);
    graphics.fillTriangle(20, 24, 5, 12, 5, 36);
    graphics.fillStyle(0x1d3445, 1);
    graphics.fillCircle(70, 19, 3);
    graphics.generateTexture(TEXTURES.DIENTUDO, 96, 48);
    graphics.clear();

    graphics.fillStyle(0xffffff, 1);
    graphics.fillRect(20, 14, 8, 36);
    graphics.fillRect(36, 14, 8, 36);
    graphics.generateTexture(TEXTURES.PAUSE, 64, 64);
    graphics.destroy();

    this.scene.start(SCENE_KEYS.MENU);
  }
}
