import Phaser from 'phaser';
import { FISH_INSPECTOR } from '../config/constants.js';
import { formatFishTitle, getStateLabel } from './fishInspectorText.js';

export default class FishInspectorPanel {
  constructor(scene) {
    this.fishId = null;
    this.historyLines = [];

    this.container = scene.add.container(0, 0).setDepth(FISH_INSPECTOR.DEPTH).setVisible(false);
    this.background = scene.add
      .rectangle(0, 0, 1, 1, 0x102a3c, 0.94)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xffd166, 0.7);
    this.background.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(0, 0, 1, 1),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    });

    const textStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      color: '#f5f5f5',
    };

    this.titleText = scene.add.text(0, 0, '', { ...textStyle, color: '#ffd166', fontStyle: 'bold' }).setOrigin(0, 0);
    this.currentText = scene.add.text(0, 0, '', textStyle).setOrigin(0, 0);
    this.historyText = scene.add.text(0, 0, '', { ...textStyle, color: '#cfe8f3' }).setOrigin(0, 0);

    this.container.add([this.background, this.titleText, this.currentText, this.historyText]);
    this.container.setName('fish-inspector');
  }

  selectFish(fish) {
    if (!fish) {
      this.clearSelection();
      return;
    }

    this.fishId = fish.persistent.id;
    this.historyLines = [];
    this.titleText.setText(formatFishTitle(fish));
    this.currentText.setText(`Estado actual: ${getStateLabel(fish.transient.behaviorState)}`);
    this.historyText.setText('');
    this.container.setVisible(true);
  }

  clearSelection() {
    this.fishId = null;
    this.historyLines = [];
    this.titleText.setText('');
    this.currentText.setText('');
    this.historyText.setText('');
    this.container.setVisible(false);
  }

  isSelectedFish(fish) {
    return this.fishId !== null && fish?.persistent?.id === this.fishId;
  }

  addStateChange(fish, previousState, nextState) {
    if (!this.isSelectedFish(fish)) return;

    this.currentText.setText(`Estado actual: ${getStateLabel(nextState)}`);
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

    const titleFontSize = Phaser.Math.Clamp(Math.round(panelHeight * 0.12), 12, 18);
    const bodyFontSize = Phaser.Math.Clamp(Math.round(panelHeight * 0.085), 10, 14);
    const historyFontSize = Phaser.Math.Clamp(Math.round(panelHeight * 0.075), 10, 13);
    const titleY = padding;
    const currentY = titleY + titleFontSize + padding * 0.7;
    const historyY = currentY + bodyFontSize + padding;

    this.titleText
      .setFontSize(titleFontSize)
      .setWordWrapWidth(panelWidth - padding * 2)
      .setPosition(padding, titleY);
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
