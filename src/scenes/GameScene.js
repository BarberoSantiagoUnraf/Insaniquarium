import Phaser from 'phaser';
import FishAIController from '../ai/FishAIController.js';
import VisionSystem from '../ai/VisionSystem.js';
import GameHud from '../ui/GameHud.js';
import FishInspectorPanel from '../ui/FishInspectorPanel.js';
import Wallet from '../systems/Wallet.js';
import EntityManager from '../entities/EntityManager.js';
import MovementController from '../systems/MovementController.js';
import HungerSystem from '../systems/HungerSystem.js';
import FeedingSystem from '../systems/FeedingSystem.js';
import GrowthSystem from '../systems/GrowthSystem.js';
import ConsumptionSystem from '../systems/ConsumptionSystem.js';
import { createFoodData } from '../entities/foodData.js';
import { createAiDependencies } from '../ai/systemRoles.js';
import {
  ECONOMY,
  FISH_BY_TOOL,
  FISH_REMOVAL_REASONS,
  FISH_RULES,
  FISH_TEXTURE,
  FOOD_RULES,
  HUD_HEIGHT_RATIO,
  LIFE_STATES,
  SCENE_KEYS,
  SPECIES,
  TEXTURES,
  TOOL_KEYS,
} from '../config/constants.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.GAME);
  }

  create() {
    this.cameras.main.setBackgroundColor('#0e6f9e');

    this.background = this.add.image(0, 0, TEXTURES.BACKGROUND).setOrigin(0, 0).setDepth(0);
    this.entities = new EntityManager();
    this.movementController = new MovementController();
    this.visionSystem = new VisionSystem();
    this.hungerSystem = new HungerSystem();
    this.growthSystem = new GrowthSystem();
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
    this.wallet = new Wallet(ECONOMY.INITIAL_BALANCE);

    this.hud = new GameHud(this, {
      onSelectTool: (tool) => this.selectTool(tool),
      onPause: () => this.openPauseMenu(),
    });
    this.unsubscribeWallet = this.wallet.subscribe((balance) => this.hud.setBalance(balance));
    this.fishInspector = new FishInspectorPanel(this);

    this.arenaZone = this.add.zone(0, 0, 1, 1).setOrigin(0, 0).setInteractive();
    this.arenaZone.on('pointerdown', (pointer) => this.handleArenaClick(pointer));

    this.scale.on('resize', this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.layout(this.scale.width, this.scale.height);
  }

  layout(width, height) {
    const hudHeight = Math.round(height * HUD_HEIGHT_RATIO);
    const arenaHeight = Math.max(1, height - hudHeight);
    const arenaBounds = this.getArenaBounds(width, height);
    const initialBaseWidth = Phaser.Math.Clamp(
      width * FISH_RULES.INITIAL_DISPLAY_WIDTH_RATIO,
      FISH_RULES.INITIAL_DISPLAY_WIDTH_MIN,
      FISH_RULES.INITIAL_DISPLAY_WIDTH_MAX,
    );

    this.background.setPosition(0, hudHeight).setDisplaySize(width, arenaHeight);
    if (this.initialFish && this.fish && this.initialFish.persistent.lifeState === LIFE_STATES.ALIVE) {
      this.fish.setPosition(width / 2, hudHeight + arenaHeight / 2);
      this.applyFishDisplaySize(this.initialFish, initialBaseWidth);
    }
    this.arenaZone.setPosition(0, hudHeight).setSize(width, arenaHeight);

    this.entities.fishes.forEach((fish) => {
      const shape = fish.references.shape;
      if (!shape) {
        return;
      }
      fish.transient.position.x = shape.x;
      fish.transient.position.y = shape.y;
      this.movementController.syncFishToArena(fish, arenaBounds);
    });

    this.foods.forEach((food) => {
      food.bottomY = height - food.radius - FOOD_RULES.BOTTOM_PADDING;
      if (food.shape.y > food.bottomY) {
        food.shape.y = food.bottomY;
      }
    });

    this.hud.layout(width, height);
    this.fishInspector?.layout(width, height, hudHeight);
  }

  getArenaBounds(width = this.scale.width, height = this.scale.height) {
    const hudHeight = Math.round(height * HUD_HEIGHT_RATIO);
    return {
      x: 0,
      y: hudHeight,
      width,
      height: Math.max(1, height - hudHeight),
      obstacles: [],
    };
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
    this.activeTool = this.activeTool === tool ? null : tool;
    this.hud.setActiveTool(this.activeTool);
    this.setAllFishSelectionInteractive();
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
      this.fishInspector?.clearSelection();
      return;
    }

    const fish = this.entities.getFishById(fishId);
    if (!fish || fish.persistent.lifeState !== LIFE_STATES.ALIVE) {
      this.selectedFishId = null;
      this.fishInspector?.clearSelection();
      return;
    }

    this.selectedFishId = fishId;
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

  handleArenaClick(pointer) {
    if (!this.activeTool) {
      this.selectFish(null);
      return;
    }

    const cost = ECONOMY.COSTS[this.activeTool];
    if (cost === undefined || !this.wallet.spend(cost)) {
      return;
    }

    if (this.activeTool === TOOL_KEYS.FOOD) {
      this.spawnFood(pointer.worldX, pointer.worldY);
      return;
    }

    this.spawnFish(pointer.worldX, pointer.worldY, this.activeTool);
  }

  spawnFood(x, y) {
    const shape = this.add
      .circle(x, y, FOOD_RULES.RADIUS, 0xb85c32, 1)
      .setStrokeStyle(2, 0xe0a055)
      .setDepth(20);

    this.foods.push(createFoodData({
      id: `food-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      shape,
      radius: FOOD_RULES.RADIUS,
      bottomY: this.scale.height - FOOD_RULES.RADIUS - FOOD_RULES.BOTTOM_PADDING,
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
      x: this.scale.width / 2,
      y: this.scale.height / 2,
    });

    this.createFishSprite(SPECIES.SURUBI, fish);
    this.movementController.registerFish(fish, this.getArenaBounds());
    return fish;
  }

  createFishSprite(species, fish) {
    const { x, y } = fish.transient.position;
    const shape = this.add.image(x, y, FISH_TEXTURE[species]).setDepth(FISH_RULES.DEPTH);
    shape.setData('fishId', fish.persistent.id);
    shape.on('pointerdown', () => this.selectFish(fish.persistent.id));
    fish.references.shape = shape;
    this.setFishSelectionInteractive(fish);
    return shape;
  }

  applyFishDisplaySize(fish, baseWidth) {
    const width = baseWidth * fish.persistent.scale;
    fish.references.shape.setDisplaySize(width, width * FISH_RULES.DISPLAY_HEIGHT_RATIO);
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
    const baseWidth = Math.min(
      FISH_RULES.DISPLAY_WIDTH[species],
      this.scale.width * FISH_RULES.MAX_DISPLAY_WIDTH_RATIO,
    );
    this.applyFishDisplaySize(fish, baseWidth);
    this.movementController.registerFish(fish, this.getArenaBounds());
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
    }
    this.movementController.unregisterFish(fishId);
    this.visionSystem.forgetFish(fishId, this.entities.fishes);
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
    this.scale.off('resize', this.layout, this);
    this.unsubscribeWallet?.();
    this.clearFoods();
    this.clearFishes();
    this.movementController.clear();
    this.entities.clear();
    this.hud.destroy();
    this.fishInspector?.destroy();
  }
}
