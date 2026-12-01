import Phaser from 'phaser';
import { FISH_INSPECTOR, scaleFont } from '../config/constants.js';
import {
  formatDevouredStateText,
  formatFishTitle,
  formatGrowthText,
  getDisplayedStateLabel,
  getStateLabel,
} from './fishInspectorText.js';

export default class FishInspectorPanel {
  constructor(scene) {
    this.fishId = null;
    this.devoured = false;
    this.historyLines = [];
    this.titleAvailableWidth = 200;
    this.titleGap = 6;

    this.container = scene.add
      .container(0, 0)
      .setDepth(FISH_INSPECTOR.DEPTH)
      .setVisible(false)
      .setScrollFactor(0);
    this.background = scene.add
      .rectangle(0, 0, 1, 1, 0x102a3c, 0.94)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xffd166, 0.7)
      .setScrollFactor(0);
    this.background.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(0, 0, 1, 1),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    });

    const textStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${scaleFont(14)}px`,
      color: '#f5f5f5',
    };

    this.titleText = scene.add
      .text(0, 0, '', { ...textStyle, color: '#ffd166', fontStyle: 'bold' })
      .setOrigin(0, 0)
      .setScrollFactor(0);
    this.growthText = scene.add
      .text(0, 0, '', { ...textStyle, color: '#b8e0f0' })
      .setOrigin(1, 0)
      .setScrollFactor(0);
    this.currentText = scene.add.text(0, 0, '', textStyle).setOrigin(0, 0).setScrollFactor(0);
    this.historyText = scene.add
      .text(0, 0, '', { ...textStyle, color: '#cfe8f3' })
      .setOrigin(0, 0)
      .setScrollFactor(0);

    this.container.add([this.background, this.titleText, this.growthText, this.currentText, this.historyText]);
    this.container.setName('fish-inspector');
  }

  selectFish(fish) {
    if (!fish) {
      this.clearSelection();
      return;
    }

    this.fishId = fish.persistent.id;
    this.devoured = false;
    this.historyLines = [];
    this.titleText.setText(formatFishTitle(fish));
    this.refreshGrowth(fish);
    this.refreshCurrentState(fish);
    this.historyText.setText('');
    this.container.setVisible(true);
  }

  clearSelection() {
    this.fishId = null;
    this.devoured = false;
    this.historyLines = [];
    this.titleText.setText('');
    this.growthText.setText('');
    this.currentText.setText('');
    this.historyText.setText('');
    this.container.setVisible(false);
  }

  markFishDevoured(fish) {
    if (!this.isSelectedFish(fish)) return false;

    this.devoured = true;
    this.historyLines = [];
    this.titleText.setText(formatFishTitle(fish));
    this.growthText.setText('');
    this.currentText.setText(formatDevouredStateText());
    this.historyText.setText('');
    this.applyTitleWrap();
    this.container.setVisible(true);
    return true;
  }

  isDevouredFish() {
    return this.devoured;
  }

  isSelectedFish(fish) {
    return this.fishId !== null && fish?.persistent?.id === this.fishId;
  }

  refreshGrowth(fish) {
    if (this.devoured || !this.isSelectedFish(fish)) return;

    const text = formatGrowthText(fish);
    if (this.growthText.text !== text) {
      this.growthText.setText(text);
      this.applyTitleWrap();
    }
  }

  refreshCurrentState(fish) {
    if (this.devoured || !this.isSelectedFish(fish)) return;

    const text = `Estado actual: ${getDisplayedStateLabel(fish)}`;
    if (this.currentText.text !== text) {
      this.currentText.setText(text);
    }
  }

  applyTitleWrap() {
    const reserved = this.growthText.text ? this.growthText.width + this.titleGap : 0;
    this.titleText.setWordWrapWidth(Math.max(60, this.titleAvailableWidth - reserved));
  }

  addStateChange(fish, previousState, nextState) {
    if (this.devoured || !this.isSelectedFish(fish)) return;

    this.refreshCurrentState(fish);
    this.refreshGrowth(fish);
    this.historyLines.unshift(`De ${getStateLabel(previousState)} a ${getStateLabel(nextState)}`);
    this.historyLines.length = Math.min(this.historyLines.length, FISH_INSPECTOR.MAX_HISTORY_LINES);
    this.historyText.setText(this.historyLines.join('\n'));
  }

  layout(width, height, hudHeight = 0) {
    const margin = FISH_INSPECTOR.MARGIN;
    const maxWidth = Math.max(120, width - margin * 2);
    const maxHeight = Math.max(100, height - hudHeight - margin * 2);
    const panelWidth = Math.min(
      Phaser.Math.Clamp(width * FISH_INSPECTOR.WIDTH.RATIO, FISH_INSPECTOR.WIDTH.MIN, FISH_INSPECTOR.WIDTH.MAX),
      maxWidth,
    );
    const panelHeight = Math.min(
      Phaser.Math.Clamp(
        (height - hudHeight) * FISH_INSPECTOR.HEIGHT.RATIO,
        FISH_INSPECTOR.HEIGHT.MIN,
        FISH_INSPECTOR.HEIGHT.MAX,
      ),
      maxHeight,
    );
    const padding = Phaser.Math.Clamp(Math.round(panelWidth * 0.045), 8, 14);

    this.container.setPosition(width - margin - panelWidth, height - margin - panelHeight);
    this.background.setSize(panelWidth, panelHeight);
    this.background.input?.hitArea?.setTo(0, 0, panelWidth, panelHeight);

    const titleFontSize = scaleFont(Phaser.Math.Clamp(Math.round(panelHeight * 0.12), 12, 18));
    const bodyFontSize = scaleFont(Phaser.Math.Clamp(Math.round(panelHeight * 0.085), 10, 14));
    const historyFontSize = scaleFont(Phaser.Math.Clamp(Math.round(panelHeight * 0.075), 10, 13));
    const growthFontSize = bodyFontSize;
    const titleY = padding;
    const currentY = titleY + titleFontSize + padding * 0.7;
    const historyY = currentY + bodyFontSize + padding;

    this.titleAvailableWidth = panelWidth - padding * 2;
    this.titleGap = padding * 0.5;

    this.titleText
      .setFontSize(titleFontSize)
      .setPosition(padding, titleY);
    this.growthText
      .setFontSize(growthFontSize)
      .setWordWrapWidth(Math.max(100, this.titleAvailableWidth))
      .setPosition(panelWidth - padding, titleY);
    this.applyTitleWrap();
    this.currentText
      .setFontSize(bodyFontSize)
      .setWordWrapWidth(panelWidth - padding * 2)
      .setPosition(padding, currentY);
    this.historyText
      .setFontSize(historyFontSize)
      .setWordWrapWidth(panelWidth - padding * 2)
      .setPosition(padding, historyY);
  }

  destroy() {
    this.container.destroy();
  }
}
