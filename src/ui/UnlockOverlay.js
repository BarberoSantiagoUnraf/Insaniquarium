import Phaser from 'phaser';
import {
  formatCost,
  HUD_BACKGROUND_ALPHA,
  scaleFont,
  SHOP_UNLOCKS,
  TEXTURES,
} from '../config/constants.js';

export default class UnlockOverlay {
  constructor(scene, { tool, onPay = () => {} } = {}) {
    this.scene = scene;
    this.tool = tool;
    this.onPay = onPay;
    this.width = 120;
    this.height = 120;
    this.lastPaidStages = 0;
    this.lastTotalStages = 3;
    this.lastActive = false;
    this.lastUnlocked = false;
    this.lastCurrentPrice = null;

    this.container = scene.add.container(0, 0).setDepth(101).setScrollFactor(0);
    this.background = scene.add.rectangle(0, 0, this.width, this.height, 0x102a3c, HUD_BACKGROUND_ALPHA)
      .setOrigin(0, 0)
      .setScrollFactor(0);
    this.progress = scene.add.rectangle(0, this.height, this.width, 0, SHOP_UNLOCKS.PROGRESS_COLOR, SHOP_UNLOCKS.PROGRESS_ALPHA)
      .setOrigin(0, 1);
    this.icon = scene.add.image(this.width / 2, this.height * 0.36, TEXTURES.LOCK_QUESTION);
    this.text = scene.add.text(this.width / 2, this.height * 0.77, SHOP_UNLOCKS.INACTIVE_TEXT, {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${scaleFont(20)}px`,
      color: '#ffffff',
      align: 'center',
    }).setOrigin(0.5);

    this.container.add([this.background, this.progress, this.icon, this.text]);
    this.background.setInteractive(new Phaser.Geom.Rectangle(0, 0, this.width, this.height), Phaser.Geom.Rectangle.Contains);
    this.background.on('pointerdown', (_pointer, _x, _y, event) => {
      event?.stopPropagation?.();
    });
    this.background.on('pointerup', (_pointer, _x, _y, event) => {
      event?.stopPropagation?.();
      if (this.isActive) {
        this.onPay(this.tool);
      }
    });

    this.isActive = false;
    this.applyState();
  }

  setVisible(visible) {
    this.container.setVisible(Boolean(visible));
    return this;
  }

  updateState({ active, unlocked, paidStages, totalStages, currentPrice }) {
    this.lastPaidStages = paidStages ?? 0;
    this.lastTotalStages = totalStages ?? 0;
    this.lastActive = Boolean(active);
    this.lastUnlocked = Boolean(unlocked);
    this.lastCurrentPrice = currentPrice ?? null;
    return this.applyState();
  }

  applyState() {
    if (this.lastUnlocked) {
      this.setVisible(false);
      return this;
    }

    this.isActive = Boolean(this.lastActive);
    this.setVisible(true);
    const ratio = this.lastTotalStages > 0 ? Math.max(0, Math.min(1, this.lastPaidStages / this.lastTotalStages)) : 0;
    this.progress.height = this.height * ratio;
    this.progress.y = this.height;
    this.progress.setSize(this.width, this.height * ratio);
    this.progress.setDisplaySize(this.width, this.height * ratio);

    const bgAlpha = this.isActive ? HUD_BACKGROUND_ALPHA : SHOP_UNLOCKS.INACTIVE_OVERLAY_ALPHA;
    this.background.setFillStyle(0x102a3c, bgAlpha);
    if (this.background.input) {
      this.background.input.enabled = this.isActive;
    }

    this.icon.setAlpha(this.isActive ? 1 : 0.72);
    this.text.setAlpha(this.isActive ? 1 : 0.72);
    this.text.setText(this.isActive ? formatCost(this.lastCurrentPrice ?? 0) : SHOP_UNLOCKS.INACTIVE_TEXT);
    return this;
  }

  resize(x, y, size) {
    this.width = size;
    this.height = size;
    this.container.setPosition(x, y);
    this.background.setSize(size, size);
    if (this.background.input?.hitArea?.setTo) {
      this.background.input.hitArea.setTo(0, 0, size, size);
    } else {
      this.background.setInteractive(new Phaser.Geom.Rectangle(0, 0, size, size), Phaser.Geom.Rectangle.Contains);
    }

    const iconSize = size * 0.42;
    this.icon.setPosition(size / 2, size * 0.36).setDisplaySize(iconSize, iconSize);
    this.text
      .setPosition(size / 2, size * 0.77)
      .setFontSize(scaleFont(20))
      .setWordWrapWidth(size * 0.88);
    return this.applyState();
  }

  destroy() {
    this.container.destroy(true);
  }
}
