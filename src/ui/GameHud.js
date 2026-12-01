import Phaser from 'phaser';
import UiButton from './UiButton.js';
import UnlockOverlay from './UnlockOverlay.js';
import {
  ECONOMY,
  formatCost,
  HUD_BACKGROUND_ALPHA,
  HUD_HEIGHT_RATIO,
  HUD_STYLE,
  scaleFont,
  TEXTURES,
  TOOL_KEYS,
} from '../config/constants.js';

const noop = () => {};

export default class GameHud {
  constructor(scene, handlers = {}) {
    this.scene = scene;
    this.handlers = {
      onSelectTool: noop,
      onPause: noop,
      onTryUnlock: noop,
      ...handlers,
    };

    this.container = scene.add.container(0, 0).setDepth(100).setScrollFactor(0);
    this.background = scene.add
      .rectangle(0, 0, 1, 1, 0x102a3c, HUD_BACKGROUND_ALPHA)
      .setOrigin(0, 0)
      .setScrollFactor(0);
    this.container.add(this.background);

    const toolConfigs = [
      {
        tool: TOOL_KEYS.FOOD,
        texture: TEXTURES.FOOD,
        label: formatCost(ECONOMY.COSTS[TOOL_KEYS.FOOD]),
        contentLayout: 'stacked',
        name: 'select-food',
      },
      {
        tool: TOOL_KEYS.MOJARRITA,
        texture: TEXTURES.MOJARRITA,
        label: formatCost(ECONOMY.COSTS[TOOL_KEYS.MOJARRITA]),
        contentLayout: 'stacked',
        name: 'select-mojarrita',
      },
      {
        tool: TOOL_KEYS.SURUBI,
        texture: TEXTURES.SURUBI,
        label: formatCost(ECONOMY.COSTS[TOOL_KEYS.SURUBI]),
        contentLayout: 'stacked',
        name: 'select-surubi',
      },
      {
        tool: TOOL_KEYS.DIENTUDO,
        texture: TEXTURES.DIENTUDO,
        label: formatCost(ECONOMY.COSTS[TOOL_KEYS.DIENTUDO]),
        contentLayout: 'stacked',
        name: 'select-dientudo',
      },
    ];

    this.selectionButtons = toolConfigs.map(({ tool, ...config }) => {
      const button = new UiButton(scene, {
        ...config,
        selectedFill: 0x2f7191,
        selectedStroke: 0xffd166,
        onClick: () => this.handlers.onSelectTool(tool),
      });
      button.setData('tool', tool);
      button.setScrollFactor(0);
      button.setEnabled(false);
      return button;
    });

    this.unlockOverlays = new Map();
    toolConfigs.forEach(({ tool }) => {
      const overlay = new UnlockOverlay(scene, {
        tool,
        onPay: (unlockTool) => this.handlers.onTryUnlock(unlockTool),
      });
      this.unlockOverlays.set(tool, overlay);
    });

    this.pauseButton = new UiButton(scene, {
      texture: TEXTURES.PAUSE,
      label: 'Pausa',
      name: 'pause',
      fill: 0x1b3c50,
      hoverFill: 0x28617f,
      onClick: () => this.handlers.onPause(),
    });
    this.pauseButton.setScrollFactor(0);

    this.balanceText = scene.add
      .text(0, 0, `Monedas: ${(0).toFixed(ECONOMY.DECIMALS)}`, {
        fontFamily: 'Arial, sans-serif',
        fontSize: `${scaleFont(18)}px`,
        color: '#ffd166',
        align: 'right',
      })
      .setOrigin(1, 0.5)
      .setScrollFactor(0);

    this.container.add([
      ...this.selectionButtons,
      ...[...this.unlockOverlays.values()].map((overlay) => overlay.container),
      this.pauseButton,
      this.balanceText,
    ]);
    this.layout(scene.scale.width, scene.scale.height);
  }

  refreshUnlocks(unlockSystem) {
    this.selectionButtons.forEach((button) => {
      const tool = button.getData('tool');
      const unlocked = unlockSystem?.isUnlocked?.(tool) === true;
      button.setEnabled(unlocked);
      if (!unlocked) button.setSelected(false);

      const overlay = this.unlockOverlays.get(tool);
      overlay?.updateState({
        active: unlockSystem?.isActive?.(tool) === true,
        unlocked,
        paidStages: unlockSystem?.getPaidStages?.(tool) ?? 0,
        totalStages: unlockSystem?.getStageCount?.(tool) ?? 0,
        currentPrice: unlockSystem?.getCurrentPrice?.(tool),
      });
    });
  }

  setActiveTool(tool) {
    this.selectionButtons.forEach((button) => {
      button.setSelected(button.getData('tool') === tool);
    });
  }

  setBalance(balance) {
    const value = Number.isFinite(balance) ? balance : 0;
    this.balanceText.setText(`Monedas: ${value.toFixed(ECONOMY.DECIMALS)}`);
  }

  getBalancePosition() {
    return { x: this.balanceText.x, y: this.balanceText.y };
  }

  layout(width, height) {
    this.hudHeight = Math.round(height * HUD_HEIGHT_RATIO);
    this.background.setSize(width, this.hudHeight);

    const padding = Math.max(8, Math.round(width * 0.014));
    const buttonSize = HUD_STYLE.TOOL_BUTTON_SIZE;
    const gap = Math.max(HUD_STYLE.TOOL_BUTTON_GAP, 10);
    const pauseWidth = Phaser.Math.Clamp(width * 0.07, 44, 84);
    const pauseHeight = Phaser.Math.Clamp(this.hudHeight * 0.45, 30, 54);
    const balanceWidth = Phaser.Math.Clamp(width * 0.17, 140, 220);
    const selectionFontSize = scaleFont(20);
    const pauseFontSize = scaleFont(14);
    const balanceFontSize = scaleFont(20);

    this.selectionButtons.forEach((button, index) => {
      const x = padding + buttonSize / 2 + index * (buttonSize + gap);
      const y = this.hudHeight / 2;
      button.resize(buttonSize, buttonSize, selectionFontSize).setPosition(x, y);
      const tool = button.getData('tool');
      const overlay = this.unlockOverlays?.get(tool);
      overlay?.resize(x - buttonSize / 2, y - buttonSize / 2, buttonSize);
    });

    this.pauseButton
      .resize(pauseWidth, pauseHeight, pauseFontSize)
      .setPosition(width - padding - pauseWidth / 2, this.hudHeight / 2);

    this.balanceText
      .setFontSize(balanceFontSize)
      .setWordWrapWidth(balanceWidth)
      .setPosition(width - padding - pauseWidth - 12, this.hudHeight / 2);
  }

  getToolPosition(tool) {
    const button = this.selectionButtons.find((entry) => entry.getData('tool') === tool);
    if (!button) return { x: 0, y: 0 };
    return { x: button.x, y: button.y };
  }

  destroy() {
    this.container.destroy();
  }
}
