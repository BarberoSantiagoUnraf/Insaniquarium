import Phaser from 'phaser';
import FishAIController from '../ai/FishAIController.js';
import VisionSystem from '../ai/VisionSystem.js';
import GameHud from '../ui/GameHud.js';
import FishInspectorPanel from '../ui/FishInspectorPanel.js';
import UnlockPopup from '../ui/UnlockPopup.js';
import Wallet from '../systems/Wallet.js';
import UnlockSystem from '../systems/UnlockSystem.js';
import EntityManager from '../entities/EntityManager.js';
import MovementController from '../systems/MovementController.js';
import CameraController from '../systems/CameraController.js';
import HungerSystem from '../systems/HungerSystem.js';
import FeedingSystem from '../systems/FeedingSystem.js';
import GrowthSystem from '../systems/GrowthSystem.js';
import ConsumptionSystem from '../systems/ConsumptionSystem.js';
import CoinSystem from '../systems/CoinSystem.js';
import CoinDropSystem from '../systems/CoinDropSystem.js';
import { createFoodData } from '../entities/foodData.js';
import { createAiDependencies } from '../ai/systemRoles.js';
import {
  ECONOMY,
  FISH_BY_TOOL,
  FISH_REMOVAL_REASONS,
  FISH_RULES,
  FOOD_RULES,
  HUD_HEIGHT_RATIO,
  LIFE_STATES,
  SCENE_KEYS,
  SHOP_UNLOCKS,
  SPECIES,
  TEXTURES,
  TOOL_KEYS,
  WORLD,
  getFishArenaBounds,
  getFishTextureKey,
  getResolutionScale,
} from '../config/constants.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.GAME);
  }

  create() {
    this.cameras.main.setBackgroundColor('#0e6f9e');
    this.setupUiCamera();
    // Los objetos del mundo no se reescalan a mano: el zoom de la cámara escala todo de forma uniforme.
    this.displayScale = 1;
    this.uiScale = getResolutionScale(this.scale.width, this.scale.height);
    this.cameraController = new CameraController(this.cameras.main, {
      viewportWidth: this.scale.width,
      viewportHeight: this.scale.height,
    });

    this.background = this.add
      .image(0, 0, TEXTURES.BACKGROUND)
      .setOrigin(0, 0)
      .setDisplaySize(WORLD.WIDTH, WORLD.HEIGHT)
      .setDepth(0);
    this.entities = new EntityManager();
    this.movementController = new MovementController();
    this.visionSystem = new VisionSystem();
    this.hungerSystem = new HungerSystem();
    this.wallet = new Wallet(ECONOMY.INITIAL_BALANCE);
    this.unlockSystem = new UnlockSystem(SHOP_UNLOCKS);
    this.unlockPopup = this.createUi(() => new UnlockPopup(this));
    this.coinSystem = new CoinSystem(this, {
      onCollected: (value) => this.wallet.deposit(value),
      displayScale: this.displayScale,
    });
    this.coinDropSystem = new CoinDropSystem({
      spawnCoin: (type, x, y) => this.coinSystem.spawn(type, x, y),
    });
    this.growthSystem = new GrowthSystem({
      onGrowthStageChange: (fish) => {
        this.applyFishStageTexture(fish);
        this.coinDropSystem.resetFishTimer(fish);
      },
    });
    this.consumptionSystem = new ConsumptionSystem({
      entityManager: this.entities,
      hungerSystem: this.hungerSystem,
      growthSystem: this.growthSystem,
      removeFood: (food) => this.removeFood(food),
      removeFish: (fish) => this.removeFish(fish),
      onConsumed: (fish) => this.fishAiController.activateComfortAfterConsumption(fish),
    });
    this.feedingSystem = new FeedingSystem({
      distance: FOOD_RULES.RADIUS + 18,
      consumptionSystem: this.consumptionSystem,
    });
    this.fishAiController = new FishAIController({
      movementController: this.movementController,
      hungerSystem: this.hungerSystem,
      feedingSystem: this.feedingSystem,
      entityManager: this.entities,
      growthSystem: this.growthSystem,
      consumptionSystem: this.consumptionSystem,
      onDeath: (fish) => this.beginDeath(fish),
      onBehaviorStateChange: (fish, previousState, nextState) => {
        this.fishInspector?.addStateChange(fish, previousState, nextState);
      },
    });
    this.aiDependencies = createAiDependencies(this.entities);
    this.aiDependencies.movementController = this.movementController;
    this.aiDependencies.visionSystem = this.visionSystem;
    this.aiDependencies.hungerSystem = this.hungerSystem;
    this.aiDependencies.feedingSystem = this.feedingSystem;
    this.aiDependencies.growthSystem = this.growthSystem;
    this.aiDependencies.consumptionSystem = this.consumptionSystem;
    this.aiDependencies.fishAiController = this.fishAiController;
    this.foods = [];
    this.activeTool = null;
    this.selectedFishId = null;
    this.initialFish = this.createInitialFish();
    this.fish = this.initialFish.references.shape;

    this.hud = this.createUi(() => new GameHud(this, {
      onSelectTool: (tool) => this.selectTool(tool),
      onPause: () => this.openPauseMenu(),
      onTryUnlock: (tool) => this.tryUnlockTool(tool),
    }));
    this.unsubscribeWallet = this.wallet.subscribe((balance) => this.hud.setBalance(balance));
    this.hud.refreshUnlocks(this.unlockSystem);
    this.fishInspector = this.createUi(() => new FishInspectorPanel(this));

    this.arenaZone = this.add.zone(0, 0, 1, 1).setOrigin(0, 0).setInteractive().setScrollFactor(0);
    this.arenaZone.on('pointerdown', (pointer) => this.handleArenaPointerDown(pointer));

    this.handleCameraPointerMove = (pointer) => this.cameraController.updateDrag(pointer);
    this.handleCameraPointerUp = (pointer) => this.cameraController.endDrag(pointer);
    this.input.on('pointermove', this.handleCameraPointerMove);
    this.input.on('pointerup', this.handleCameraPointerUp);
    this.input.on('pointerupoutside', this.handleCameraPointerUp);
    this.input.on('gameout', this.handleCameraPointerUp);

    this.handleWheel = (pointer, _over, _deltaX, deltaY) => {
      if (this.unlockPopup?.visible) return;
      this.cameraController.handleWheel(deltaY, pointer);
    };
    this.input.on('wheel', this.handleWheel);

    this.handleResize = (gameSize) => this.layout(gameSize.width, gameSize.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.layout(this.scale.width, this.scale.height);
    this.cameraController.snapToFish(this.initialFish);
  }

  // La cámara principal aplica el zoom de la vista (normal / full view). Lo que debe conservar
  // tamaño y posición en pantalla (HUD, inspector, popup) se dibuja solo en una cámara de UI sin zoom;
  // todo lo demás (fondo, peces, alimento, monedas) se dibuja solo en la cámara principal.
  setupUiCamera() {
    this.uiBuildDepth = 0;
    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.uiCamera.setName('ui');
    // La cámara de UI escala con la ventana desde la esquina superior izquierda: el HUD se diseña
    // en el espacio virtual (ancho / uiScale) y ocupa siempre la misma proporción de la pantalla.
    this.uiCamera.setOrigin(0, 0);
    this.handleObjectAdded = (object) => {
      if (this.uiBuildDepth > 0) {
        this.cameras.main.ignore(object);
      } else {
        this.uiCamera.ignore(object);
      }
    };
    this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this.handleObjectAdded);
  }

  createUi(factory) {
    this.uiBuildDepth += 1;
    try {
      return factory();
    } finally {
      this.uiBuildDepth -= 1;
    }
  }

  // La zona interactiva del agua es fija al viewport (scrollFactor 0) pero la cámara principal le aplica
  // el zoom: se compensa su posición y tamaño para que siempre cubra el área del agua en pantalla.
  syncArenaZone(force = false) {
    const rect = this.arenaScreenRect;
    if (!rect || !this.arenaZone) return;
    const camera = this.cameras.main;
    const zoom = camera.zoom > 0 ? camera.zoom : 1;
    if (!force && zoom === this.arenaZoneZoom) return;
    this.arenaZoneZoom = zoom;
    const centerX = camera.width / 2;
    const centerY = camera.height / 2;
    this.arenaZone
      .setPosition(centerX + (0 - centerX) / zoom, centerY + (rect.y - centerY) / zoom)
      .setSize(rect.width / zoom, rect.height / zoom)
      .setScrollFactor(0);
  }

  layout(width = this.scale.width, height = this.scale.height) {
    const viewWidth = Math.max(1, Math.round(width));
    const viewHeight = Math.max(1, Math.round(height));
    this.uiScale = getResolutionScale(viewWidth, viewHeight);
    const uiWidth = viewWidth / this.uiScale;
    const uiHeight = viewHeight / this.uiScale;
    this.cameraController?.resize(viewWidth, viewHeight);
    this.uiCamera?.setSize(viewWidth, viewHeight);
    this.uiCamera?.setZoom(this.uiScale);

    const hudHeight = Math.round(viewHeight * HUD_HEIGHT_RATIO);
    const arenaHeight = Math.max(1, viewHeight - hudHeight);
    const arenaBounds = this.getArenaBounds();

    this.arenaScreenRect = { y: hudHeight, width: viewWidth, height: arenaHeight };
    this.syncArenaZone(true);

    this.entities.fishes.forEach((fish) => {
      const shape = fish.references.shape;
      if (!shape) {
        return;
      }
      this.applyFishDisplayScale(fish);
      fish.transient.position.x = shape.x;
      fish.transient.position.y = shape.y;
      this.movementController.syncFishToArena(fish, arenaBounds);
    });

    this.foods.forEach((food) => {
      food.shape?.setScale(this.displayScale);
      food.radius = FOOD_RULES.RADIUS * this.displayScale;
      food.bottomY = WORLD.HEIGHT - food.radius - FOOD_RULES.BOTTOM_PADDING;
      if (food.shape.y > food.bottomY) {
        food.shape.y = food.bottomY;
      }
    });
    this.coinSystem?.setDisplayScale(this.displayScale);

    this.hud.layout(uiWidth, uiHeight);
    this.hud.refreshUnlocks(this.unlockSystem);
    this.fishInspector?.layout(uiWidth, uiHeight, Math.round(uiHeight * HUD_HEIGHT_RATIO));
    this.unlockPopup?.layout(uiWidth, uiHeight);
  }

  getArenaBounds() {
    return getFishArenaBounds();
  }

  update(time, delta) {
    this.visionSystem.update({
      fishes: this.entities.fishes,
      foods: this.foods,
      delta,
    });
    this.fishAiController.update(delta, this.getArenaBounds(), {
      foods: this.foods,
      fishes: this.entities.fishes,
    });
    this.updateDeathAnimations(delta);
    this.pruneDestroyedFishReferences();
    this.syncSelectedFish();
    this.cameraController.update(delta);
    this.syncArenaZone();
    this.coinDropSystem.update(delta, this.entities.fishes);
    const balance = this.hud.getBalancePosition();
    this.coinSystem.update(delta, this.cameras.main, { x: balance.x * this.uiScale, y: balance.y * this.uiScale });

    for (let index = this.foods.length - 1; index >= 0; index -= 1) {
      const food = this.foods[index];

      if (food.resting) {
        food.elapsed += delta;
        if (food.elapsed >= FOOD_RULES.REST_DURATION) {
          this.removeFood(food);
        }
        continue;
      }

      food.shape.y = Math.min(
        food.shape.y + (FOOD_RULES.FALL_SPEED * delta) / 1000,
        food.bottomY,
      );

      if (food.shape.y >= food.bottomY) {
        food.resting = true;
        food.elapsed = 0;
      }
    }
  }

  selectTool(tool) {
    if (!this.unlockSystem?.isUnlocked(tool)) return;
    this.activeTool = this.activeTool === tool ? null : tool;
    if (this.activeTool) {
      this.selectFish(null);
    }
    this.hud.setActiveTool(this.activeTool);
    this.setAllFishSelectionInteractive();
  }

  tryUnlockTool(tool) {
    if (!this.unlockSystem) return;
    const result = this.unlockSystem.attemptPayment(tool, this.wallet);
    if (result.status === 'blocked') return;

    this.hud.refreshUnlocks(this.unlockSystem);
    if (result.status === 'completed') {
      if (this.activeTool && !this.unlockSystem.isUnlocked(this.activeTool)) {
        this.activeTool = null;
        this.hud.setActiveTool(null);
        this.setAllFishSelectionInteractive();
      }
      const popup = SHOP_UNLOCKS.POPUPS[tool];
      this.unlockPopup?.show(popup);
    }
  }

  setAllFishSelectionInteractive() {
    this.entities.fishes.forEach((fish) => this.setFishSelectionInteractive(fish));
  }

  setFishSelectionInteractive(fish, enabled = !this.activeTool) {
    const shape = fish?.references?.shape;
    if (!shape) return;

    if (enabled) {
      if (shape.input) {
        shape.input.enabled = true;
      } else {
        shape.setInteractive({ useHandCursor: true });
      }
      return;
    }

    if (shape.input) {
      shape.input.enabled = false;
    }
  }

  selectFish(fishOrId) {
    if (this.activeTool && fishOrId !== null && fishOrId !== undefined) return;

    const fishId = typeof fishOrId === 'object' ? fishOrId?.persistent?.id : fishOrId;
    if (fishId === null || fishId === undefined) {
      this.selectedFishId = null;
      this.cameraController.stopFollow();
      this.fishInspector?.clearSelection();
      return;
    }

    const fish = this.entities.getFishById(fishId);
    if (!fish || fish.persistent.lifeState !== LIFE_STATES.ALIVE) {
      this.selectedFishId = null;
      this.cameraController.stopFollow();
      this.fishInspector?.clearSelection();
      return;
    }

    this.selectedFishId = fishId;
    this.cameraController.followFish(fish);
    this.fishInspector?.selectFish(fish);
  }

  syncSelectedFish() {
    if (this.selectedFishId === null) return;
    const fish = this.entities.getFishById(this.selectedFishId);
    if (!fish || fish.persistent.lifeState !== LIFE_STATES.ALIVE) {
      this.selectFish(null);
      return;
    }
    this.fishInspector?.refreshGrowth(fish);
    this.fishInspector?.refreshCurrentState(fish);
  }

  handleArenaPointerDown(pointer) {
    if (this.unlockPopup?.visible) return;
    if (!this.activeTool && this.selectedFishId === null) {
      this.cameraController.beginDrag(pointer);
      return;
    }
    this.handleArenaClick(pointer);
  }

  handleArenaClick(pointer) {
    if (!this.activeTool) {
      this.selectFish(null);
      return;
    }

    const cost = ECONOMY.COSTS[this.activeTool];
    if (cost === undefined || !this.wallet.spend(cost)) {
      return;
    }

    const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    if (this.activeTool === TOOL_KEYS.FOOD) {
      this.spawnFood(worldPoint.x, worldPoint.y);
      return;
    }

    this.spawnFish(worldPoint.x, worldPoint.y, this.activeTool);
  }

  spawnFood(x, y) {
    const radius = FOOD_RULES.RADIUS * this.displayScale;
    const shape = this.add
      .circle(x, y, FOOD_RULES.RADIUS, 0xb85c32, 1)
      .setStrokeStyle(2, 0xe0a055)
      .setScale(this.displayScale)
      .setDepth(20);

    this.foods.push(createFoodData({
      id: `food-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      shape,
      radius,
      bottomY: WORLD.HEIGHT - radius - FOOD_RULES.BOTTOM_PADDING,
    }));
  }

  removeFood(food) {
    const index = this.foods.findIndex((candidate) => candidate === food
      || (food?.id !== undefined && candidate?.id === food.id));
    if (index < 0) {
      return false;
    }
    const foodId = food?.id ?? food?.shape;
    this.visionSystem.forgetFood(foodId, this.entities.fishes);
    const [removed] = this.foods.splice(index, 1);
    removed.shape?.destroy?.();
    return true;
  }

  createInitialFish() {
    const fish = this.entities.createFish({
      species: SPECIES.SURUBI,
      x: WORLD.WIDTH / 2,
      y: WORLD.HEIGHT / 2,
    });

    this.createFishSprite(SPECIES.SURUBI, fish);
    this.movementController.syncFishToArena(fish, this.getArenaBounds());
    return fish;
  }

  createFishSprite(species, fish) {
    const { x, y } = fish.transient.position;
    const texture = getFishTextureKey(species, fish.persistent.growthStage) ?? TEXTURES.DIENTUDO;
    const shape = this.add.image(x, y, texture).setDepth(FISH_RULES.DEPTH);
    shape.setData('fishId', fish.persistent.id);
    shape.on('pointerdown', (pointer, localX, localY, event) => {
      event?.stopPropagation?.();
      this.selectFish(fish.persistent.id);
    });
    fish.references.shape = shape;
    this.applyFishDisplayScale(fish);
    shape.setFlipX(fish.transient.orientation > 0);
    this.setFishSelectionInteractive(fish);
    return shape;
  }

  getFishDisplayScale(fish) {
    const baseScale = (fish?.persistent?.scale ?? 1) * (this.displayScale ?? 1);
    const shape = fish?.references?.shape;
    if (!shape) {
      return baseScale;
    }

    const sourceWidth = Number.isFinite(shape.width) ? shape.width : 0;
    const sourceHeight = Number.isFinite(shape.height) ? shape.height : 0;
    const maxScaleX = sourceWidth > 0 ? WORLD.WIDTH / sourceWidth : Infinity;
    const maxScaleY = sourceHeight > 0 ? WORLD.HEIGHT / sourceHeight : Infinity;
    return Math.min(baseScale, maxScaleX, maxScaleY);
  }

  applyFishDisplayScale(fish) {
    const shape = fish?.references?.shape;
    if (!shape) return;
    shape.setScale(this.getFishDisplayScale(fish));
  }

  applyFishStageTexture(fish) {
    const shape = fish?.references?.shape;
    if (!shape) return;
    const texture = getFishTextureKey(fish.persistent.species, fish.persistent.growthStage)
      ?? TEXTURES.DIENTUDO;
    shape.setTexture(texture);
    this.applyFishDisplayScale(fish);
    shape.setFlipX(fish.transient.orientation > 0);
  }

  spawnFish(x, y, tool) {
    const species = FISH_BY_TOOL[tool];
    if (!species) {
      return null;
    }

    const fish = this.entities.createFish({ species, x, y });
    if (!fish) {
      return null;
    }

    this.createFishSprite(species, fish);
    this.movementController.syncFishToArena(fish, this.getArenaBounds());
    return fish;
  }

  openPauseMenu() {
    if (this.scene.isActive(SCENE_KEYS.PAUSE)) {
      return;
    }

    this.scene.launch(SCENE_KEYS.PAUSE);
    this.scene.pause();
  }

  beginDeath(fish) {
    if (!fish || fish.persistent.lifeState !== LIFE_STATES.ALIVE) return false;
    const entry = this.movementController.entries.get(fish.persistent.id);
    if (!entry) return false;

    if (this.selectedFishId === fish.persistent.id) {
      this.selectFish(null);
    }
    fish.persistent.lifeState = LIFE_STATES.DYING;
    this.fishAiController.stopBehavior(fish);
    this.visionSystem.forgetFish(fish.persistent.id, this.entities.fishes);
    this.movementController.beginDeath(entry, this.getArenaBounds().y);
    return true;
  }

  updateDeathAnimations(delta) {
    for (const entry of [...this.movementController.entries.values()]) {
      const fish = entry.fish;
      if (fish.persistent.lifeState !== LIFE_STATES.DYING) continue;
      const reachedSurface = this.movementController.updateDeath(entry, delta, fish.stats.death);
      if (reachedSurface) {
        this.removeFish(fish.persistent.id);
      }
    }
  }

  removeFish(fishOrId, { reason } = {}) {
    const fishId = typeof fishOrId === 'object' ? fishOrId?.persistent?.id : fishOrId;
    const fish = this.entities.getFishById(fishId);
    if (!fish) return false;

    if (this.selectedFishId === fishId) {
      const devoured = reason === FISH_REMOVAL_REASONS.DEVOUR;
      if (devoured && !this.fishInspector?.markFishDevoured(fish)) {
        this.fishInspector?.clearSelection();
      }
      this.selectedFishId = null;
      this.cameraController.stopFollow();
    }
    this.movementController.unregisterFish(fishId);
    this.visionSystem.forgetFish(fishId, this.entities.fishes);
    this.coinDropSystem.forgetFish(fish);
    this.fishAiController.forgetFish(fishId);
    const removed = this.entities.removeFish(fishId);
    if (this.initialFish === fish) {
      this.initialFish = null;
      this.fish = null;
    }
    return Boolean(removed);
  }

  pruneDestroyedFishReferences() {
    for (const fish of [...this.entities.fishes]) {
      const shape = fish.references.shape;
      if (shape && !shape.active) {
        this.removeFish(fish.persistent.id);
      }
    }
  }

  clearFoods() {
    for (const food of [...this.foods]) {
      this.removeFood(food);
    }
    this.foods.length = 0;
  }

  clearFishes() {
    this.selectFish(null);
    for (const fish of [...this.entities.fishes]) {
      this.removeFish(fish.persistent.id);
    }
    this.fish = null;
    this.initialFish = null;
  }

  cleanup() {
    this.scale.off('resize', this.handleResize, this);
    this.input.off('pointermove', this.handleCameraPointerMove);
    this.input.off('pointerup', this.handleCameraPointerUp);
    this.input.off('pointerupoutside', this.handleCameraPointerUp);
    this.input.off('gameout', this.handleCameraPointerUp);
    this.input.off('wheel', this.handleWheel);
    this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this.handleObjectAdded);
    this.unsubscribeWallet?.();
    this.clearFoods();
    this.coinSystem?.destroy();
    this.clearFishes();
    this.movementController.clear();
    this.entities.clear();
    this.hud.destroy();
    this.fishInspector?.destroy();
    this.unlockPopup?.destroy();
  }
}
