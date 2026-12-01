export const SCENE_KEYS = Object.freeze({
  BOOT: 'Boot',
  MENU: 'Menu',
  GAME: 'Game',
  PAUSE: 'Pause',
});

export const WORLD = Object.freeze({
  WIDTH: 3840,
  HEIGHT: 2160,
  TOP_RESTRICTED_RATIO: 486 / 2160,
});

export function getFishArenaBounds() {
  const top = WORLD.HEIGHT * WORLD.TOP_RESTRICTED_RATIO;
  return {
    x: 0,
    y: top,
    width: WORLD.WIDTH,
    height: WORLD.HEIGHT - top,
    obstacles: [],
  };
}

export const REFERENCE_RESOLUTION = Object.freeze({
  WIDTH: 1920,
  HEIGHT: 1080,
});

export const UI_FONT_SCALE = 1.2;

export function scaleFont(size) {
  const value = Number.isFinite(size) ? size : 0;
  return Math.ceil(value * UI_FONT_SCALE);
}

export const CAMERA_CONTROL = Object.freeze({
  FOLLOW_SPEED: 600,
  DRAG_THRESHOLD: 6,
  FULL_VIEW_DURATION: 500,
});

function isValidSize(...values) {
  return values.every((value) => Number.isFinite(value) && value > 0);
}

// Zoom de la vista completa: el mundo cubre todo el viewport sin dejar espacios vacíos.
// Con una ventana 16:9 se ve el mundo entero; con otra proporción se recorta el sobrante del eje largo.
export function getFullViewZoom(
  viewportWidth,
  viewportHeight,
  worldWidth = WORLD.WIDTH,
  worldHeight = WORLD.HEIGHT,
) {
  if (!isValidSize(viewportWidth, viewportHeight, worldWidth, worldHeight)) {
    return 1;
  }
  return Math.max(viewportWidth / worldWidth, viewportHeight / worldHeight);
}

// Zoom de la vista normal: todo escala de forma uniforme con la ventana respecto de la resolución
// de referencia 1920x1080 (zoom 1 en esa resolución) y nunca baja del zoom de la vista completa.
export function getNormalViewZoom(
  viewportWidth,
  viewportHeight,
  worldWidth = WORLD.WIDTH,
  worldHeight = WORLD.HEIGHT,
) {
  if (!isValidSize(viewportWidth, viewportHeight, worldWidth, worldHeight)) {
    return 1;
  }
  return Math.max(
    getResolutionScale(viewportWidth, viewportHeight),
    getFullViewZoom(viewportWidth, viewportHeight, worldWidth, worldHeight),
  );
}

export const TEXTURES = Object.freeze({
  BACKGROUND: 'background',
  MENU_BACKGROUND: 'menu-background',
  FOOD: 'placeholder-food',
  MOJARRITA: 'fish-mojarrita-adult',
  SURUBI: 'fish-surubi-adult',
  DIENTUDO: 'placeholder-dientudo',
  MOJARRITA_LARVA: 'fish-mojarrita-larva',
  MOJARRITA_JUVENILE: 'fish-mojarrita-juvenile',
  MOJARRITA_OLD: 'fish-mojarrita-old',
  SURUBI_LARVA: 'fish-surubi-larva',
  SURUBI_JUVENILE: 'fish-surubi-juvenile',
  SURUBI_OLD: 'fish-surubi-old',
  PAUSE: 'placeholder-pause',
  LOCK_QUESTION: 'placeholder-lock-question',
  COIN_005: 'placeholder-coin-005',
  COIN_010: 'placeholder-coin-010',
  COIN_025: 'placeholder-coin-025',
  COIN_050: 'placeholder-coin-050',
});

export const COIN_TYPES = Object.freeze([
  Object.freeze({ id: '005', value: 0.05, color: 0xc98a3c, texture: TEXTURES.COIN_005 }),
  Object.freeze({ id: '010', value: 0.1, color: 0xd9c26a, texture: TEXTURES.COIN_010 }),
  Object.freeze({ id: '025', value: 0.25, color: 0xb8d8e8, texture: TEXTURES.COIN_025 }),
  Object.freeze({ id: '050', value: 0.5, color: 0xf2f0d8, texture: TEXTURES.COIN_050 }),
]);

export const TOOL_KEYS = Object.freeze({
  FOOD: 'food',
  MOJARRITA: 'mojarrita',
  SURUBI: 'surubi',
  DIENTUDO: 'dientudo',
});

export const SPECIES = Object.freeze({
  MOJARRITA: 'mojarrita',
  SURUBI: 'surubi',
  DIENTUDO: 'dientudo',
});

export const FISH_DISPLAY_NAME = Object.freeze({
  [SPECIES.MOJARRITA]: 'Mojarrita',
  [SPECIES.SURUBI]: 'Surubí',
  [SPECIES.DIENTUDO]: 'Dientudo',
});

export const GROWTH_STAGES = Object.freeze({
  LARV: 'larva',
  JUVENILE: 'juvenile',
  ADULT: 'adult',
  OLD: 'old',
});

export const FISH_STAGE_LABELS = Object.freeze({
  [GROWTH_STAGES.LARV]: 'Larva',
  [GROWTH_STAGES.JUVENILE]: 'Juvenil',
  [GROWTH_STAGES.ADULT]: 'Adulto',
  [GROWTH_STAGES.OLD]: 'Viejo',
});

export const FISH_TEXTURE_BY_STAGE = Object.freeze({
  [SPECIES.MOJARRITA]: Object.freeze({
    [GROWTH_STAGES.LARV]: TEXTURES.MOJARRITA_LARVA,
    [GROWTH_STAGES.JUVENILE]: TEXTURES.MOJARRITA_JUVENILE,
    [GROWTH_STAGES.ADULT]: TEXTURES.MOJARRITA,
    [GROWTH_STAGES.OLD]: TEXTURES.MOJARRITA_OLD,
  }),
  [SPECIES.SURUBI]: Object.freeze({
    [GROWTH_STAGES.LARV]: TEXTURES.SURUBI_LARVA,
    [GROWTH_STAGES.JUVENILE]: TEXTURES.SURUBI_JUVENILE,
    [GROWTH_STAGES.ADULT]: TEXTURES.SURUBI,
    [GROWTH_STAGES.OLD]: TEXTURES.SURUBI_OLD,
  }),
  [SPECIES.DIENTUDO]: Object.freeze({
    [GROWTH_STAGES.LARV]: TEXTURES.DIENTUDO,
    [GROWTH_STAGES.JUVENILE]: TEXTURES.DIENTUDO,
    [GROWTH_STAGES.ADULT]: TEXTURES.DIENTUDO,
    [GROWTH_STAGES.OLD]: TEXTURES.DIENTUDO,
  }),
});

export function getFishTextureKey(species, growthStage) {
  return FISH_TEXTURE_BY_STAGE[species]?.[growthStage] ?? null;
}

export function getResolutionScale(width, height) {
  const validWidth = Number.isFinite(width) && width > 0;
  const validHeight = Number.isFinite(height) && height > 0;
  if (!validWidth || !validHeight) {
    return 1;
  }
  return Math.max(
    0.1,
    Math.min(width / REFERENCE_RESOLUTION.WIDTH, height / REFERENCE_RESOLUTION.HEIGHT),
  );
}

// Espacio de diseño de la interfaz: se escala de forma uniforme con la ventana (la escala es
// la de la resolución de referencia) y el layout se calcula en unidades virtuales.
export function getUiViewport(width, height) {
  const scale = getResolutionScale(width, height);
  return { scale, width: width / scale, height: height / scale };
}

export const LIFE_STATES = Object.freeze({
  ALIVE: 'alive',
  DYING: 'dying',
});

export const FISH_REMOVAL_REASONS = Object.freeze({
  DEVOUR: 'devour',
});

export const FISH_RULES = Object.freeze({
  SCALE: Object.freeze({ MIN: 0.7, MAX: 1.3 }),
  INSTINCT: Object.freeze({ MIN: 2, MAX: 8 }),
  DEPTH: 10,
});

export const FISH_BY_TOOL = Object.freeze({
  [TOOL_KEYS.MOJARRITA]: SPECIES.MOJARRITA,
  [TOOL_KEYS.SURUBI]: SPECIES.SURUBI,
  [TOOL_KEYS.DIENTUDO]: SPECIES.DIENTUDO,
});

// valores fijos de la tienda
export const ECONOMY = Object.freeze({
  INITIAL_BALANCE: 5,
  DECIMALS: 2,
  COSTS: Object.freeze({
    [TOOL_KEYS.FOOD]: 0.02,
    [TOOL_KEYS.MOJARRITA]: 2,
    [TOOL_KEYS.SURUBI]: 10,
    [TOOL_KEYS.DIENTUDO]: 15,
  }),
});

export function formatCost(value) {
  const amount = Number.isFinite(value) ? value : 0;
  return `$${Number(amount.toFixed(ECONOMY.DECIMALS))}`;
}

export const FOOD_RULES = Object.freeze({
  RADIUS: 9,
  FALL_SPEED: 45,
  REST_DURATION: 4000,
  BOTTOM_PADDING: 4,
});

export const COIN_RULES = Object.freeze({
  RADIUS: 60,
  FALL_SPEED: 45,
  REST_DURATION: 4000,
  BOTTOM_PADDING: 4,
  COLLECT_DURATION: 650,
  DEPTH: 25,
});

export const COIN_DROP = Object.freeze({
  MIN_DELAY: 15000,
  MAX_DELAY: 50000,
});

export const FISH_INSPECTOR = Object.freeze({
  DEPTH: 90,
  WIDTH: Object.freeze({ MIN: 220, MAX: 640, RATIO: 0.28 }),
  HEIGHT: Object.freeze({ MIN: 150, MAX: 360, RATIO: 0.34 }),
  MARGIN: 12,
  MAX_HISTORY_LINES: 5,
  DEVOURED_TEXT: 'Estado actual: Devorado',
});

export const HUD_HEIGHT_RATIO = 0.2;

export const HUD_STYLE = Object.freeze({
  TOOL_BUTTON_SIZE: 120,
  TOOL_BUTTON_GAP: 10,
});

export const HUD_BACKGROUND_ALPHA = 0.7;

export const SHOP_UNLOCKS = Object.freeze({
  SEQUENCE: Object.freeze([
    TOOL_KEYS.FOOD,
    TOOL_KEYS.MOJARRITA,
    TOOL_KEYS.SURUBI,
    TOOL_KEYS.DIENTUDO,
  ]),
  STAGES: Object.freeze({
    [TOOL_KEYS.FOOD]: Object.freeze([0.05, 0.1, 0.1]),
    [TOOL_KEYS.MOJARRITA]: Object.freeze([0.1, 0.1, 0.25]),
    [TOOL_KEYS.SURUBI]: Object.freeze([1, 2.5, 4]),
    [TOOL_KEYS.DIENTUDO]: Object.freeze([2.5, 5, 8]),
  }),
  INACTIVE_TEXT: '-----',
  PROGRESS_COLOR: 0x4caf50,
  PROGRESS_ALPHA: 0.5,
  INACTIVE_OVERLAY_ALPHA: 0.82,
  POPUPS: Object.freeze({
    [TOOL_KEYS.FOOD]: Object.freeze({
      title: '¡Felicidades! Has desbloqueado Alimento',
      description: 'Permite colocar alimento para los peces del estanque.',
    }),
    [TOOL_KEYS.MOJARRITA]: Object.freeze({
      title: '¡Felicidades! Has desbloqueado Mojarrita',
      description: 'Come alimento base en todas sus etapas.',
    }),
    [TOOL_KEYS.SURUBI]: Object.freeze({
      title: '¡Felicidades! Has desbloqueado Surubí',
      description: 'En etapa larva come alimento base; luego caza peces pequeños según su etapa.',
    }),
    [TOOL_KEYS.DIENTUDO]: Object.freeze({
      title: '¡Felicidades! Has desbloqueado Dientudo',
      description: 'Come alimento base y peces pequeños según su etapa.',
    }),
  }),
});
