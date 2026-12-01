import Phaser from 'phaser';
import UiButton from './UiButton.js';
import { scaleFont } from '../config/constants.js';

export default class UnlockPopup {
  constructor(scene) {
    this.scene = scene;
    this.visible = false;

    this.container = scene.add.container(0, 0).setDepth(250).setScrollFactor(0).setVisible(false);
    this.overlay = scene.add.rectangle(0, 0, 10, 10, 0x000000, 0.45).setOrigin(0, 0).setScrollFactor(0);
    this.overlay.setInteractive();
    this.overlay.on('pointerdown', (_p, _x, _y, event) => event?.stopPropagation?.());
    this.overlay.on('pointerup', (_p, _x, _y, event) => event?.stopPropagation?.());

    this.panel = scene.add.rectangle(0, 0, 560, 260, 0x102a3c, 0.98)
      .setStrokeStyle(3, 0xffd166, 0.95)
      .setScrollFactor(0);
    this.panel.setInteractive();
    this.panel.on('pointerdown', (_p, _x, _y, event) => event?.stopPropagation?.());
    this.panel.on('pointerup', (_p, _x, _y, event) => event?.stopPropagation?.());

    this.title = scene.add.text(0, 0, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${scaleFont(28)}px`,
      color: '#ffd166',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5).setScrollFactor(0);

    this.description = scene.add.text(0, 0, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${scaleFont(20)}px`,
      color: '#f5f5f5',
      align: 'center',
      wordWrap: { width: 480 },
    }).setOrigin(0.5).setScrollFactor(0);

    this.onContinue = null;
    this.continueButton = new UiButton(scene, {
      label: 'Continuar',
      name: 'unlock-continue',
      width: 220,
      height: 56,
      labelSize: scaleFont(20),
      onClick: () => this.hide(),
    });
    this.continueButton.setScrollFactor(0);

    this.container.add([this.overlay, this.panel, this.title, this.description, this.continueButton]);
  }

  show({ title, description, onContinue } = {}) {
    this.title.setText(title ?? '');
    this.description.setText(description ?? '');
    this.onContinue = typeof onContinue === 'function' ? onContinue : null;
    this.visible = true;
    this.container.setVisible(true);
    this.layout(this.scene.scale.width, this.scene.scale.height);
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.container.setVisible(false);
    const callback = this.onContinue;
    this.onContinue = null;
    callback?.();
  }

  layout(width, height) {
    const panelWidth = Phaser.Math.Clamp(width * 0.52, 360, 620);
    const panelHeight = Phaser.Math.Clamp(height * 0.34, 220, 320);
    const centerX = width / 2;
    const centerY = height / 2;
    this.overlay.setSize(width, height);
    this.panel.setSize(panelWidth, panelHeight).setPosition(centerX, centerY);
    this.title.setFontSize(scaleFont(28)).setWordWrapWidth(panelWidth - 48)
      .setPosition(centerX, centerY - panelHeight * 0.26);
    this.description.setFontSize(scaleFont(20)).setWordWrapWidth(panelWidth - 64)
      .setPosition(centerX, centerY - 10);
    this.continueButton.resize(220, 56, scaleFont(20)).setPosition(centerX, centerY + panelHeight * 0.28);
  }

  destroy() {
    this.container.destroy(true);
  }
}
