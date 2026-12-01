import Phaser from 'phaser';
import UiButton from '../ui/UiButton.js';
import { SCENE_KEYS, getUiViewport, scaleFont, TEXTURES } from '../config/constants.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.MENU);
  }

  create() {
    this.cameras.main.setBackgroundColor('#0b2130');

    this.menuBackground = this.add.image(0, 0, TEXTURES.MENU_BACKGROUND);

    this.title = this.add.text(0, 0, 'Insaniquarium', {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${scaleFont(48)}px`,
      color: '#f2f7f9',
    }).setOrigin(0.5);

    this.subtitle = this.add.text(0, 0, 'Cuidá tu pequeño ecosistema', {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${scaleFont(18)}px`,
      color: '#9ec7d8',
    }).setOrigin(0.5);

    this.playButton = new UiButton(this, {
      label: 'Jugar',
      name: 'play',
      onClick: () => this.scene.start(SCENE_KEYS.GAME),
    });

    this.exitButton = new UiButton(this, {
      label: 'Salir',
      name: 'exit',
      fill: 0x3a2230,
      hoverFill: 0x633145,
      stroke: 0xd38ba1,
      onClick: () => this.handleExit(),
    });

    this.exitMessage = this.add.text(0, 0, 'No se pudo cerrar la pestaña. Cerrala manualmente.', {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${scaleFont(16)}px`,
      color: '#f2c14e',
      align: 'center',
    }).setOrigin(0.5).setVisible(false);

    this.cameras.main.setOrigin(0, 0);
    this.handleResize = (gameSize) => this.applyViewport(gameSize.width, gameSize.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.applyViewport(this.scale.width, this.scale.height);
  }

  // La escena se dibuja con zoom uniforme desde la esquina superior izquierda para que todo
  // conserve sus proporciones al reescalar la ventana.
  applyViewport(width, height) {
    const ui = getUiViewport(width, height);
    this.cameras.main.setZoom(ui.scale);
    this.layout(ui.width, ui.height);
  }

  layout(width, height) {
    this.layoutBackground(width, height);

    const centerX = width / 2;
    const buttonWidth = Phaser.Math.Clamp(width * 0.28, 200, 340);
    const buttonHeight = Phaser.Math.Clamp(height * 0.09, 52, 74);
    const titleSize = scaleFont(Phaser.Math.Clamp(Math.round(width * 0.055), 30, 64));
    const buttonFontSize = scaleFont(Phaser.Math.Clamp(Math.round(buttonHeight * 0.35), 16, 24));

    this.title.setFontSize(titleSize).setPosition(centerX, height * 0.28);
    this.subtitle.setPosition(centerX, height * 0.38);
    this.playButton.resize(buttonWidth, buttonHeight, buttonFontSize).setPosition(centerX, height * 0.53);
    this.exitButton
      .resize(buttonWidth, buttonHeight, buttonFontSize)
      .setPosition(centerX, height * 0.53 + buttonHeight + 16);
    this.exitMessage.setPosition(centerX, height * 0.53 + (buttonHeight + 16) * 2 + 24);
  }

  layoutBackground(width, height) {
    const source = this.textures.get(TEXTURES.MENU_BACKGROUND).getSourceImage();
    const sourceWidth = source?.width || width;
    const sourceHeight = source?.height || height;
    const scale = Math.max(width / sourceWidth, height / sourceHeight);

    this.menuBackground.setPosition(width / 2, height / 2).setScale(scale);
  }

  handleExit() {
    let closeRejected = false;

    try {
      window.close();
    } catch {
      closeRejected = true;
    }

    this.time.delayedCall(250, () => {
      if (closeRejected || !window.closed) {
        this.exitMessage.setVisible(true);
      }
    });
  }

  cleanup() {
    this.scale.off('resize', this.handleResize, this);
  }
}
