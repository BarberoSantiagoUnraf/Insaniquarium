export const SCENE_KEYS = Object.freeze({
  BOOT: 'Boot',
  MENU: 'Menu',
  GAME: 'Game',
  PAUSE: 'Pause',
});

export const WORLD = Object.freeze({
  WIDTH: 3840,
  HEIGHT: 2160,
});

export const CAMERA_CONTROL = Object.freeze({
  FOLLOW_SPEED: 600,
  DRAG_THRESHOLD: 6,
});

export const TEXTURES = Object.freeze({
  BACKGROUND: 'placeholder-background',
  FOOD: 'placeholder-food',
  MOJARRITA: 'placeholder-mojarrita',
  SURUBI: 'placeholder-surubi',
  PAUSE: 'placeholder-pause',
});

export const TOOL_KEYS = Object.freeze({
  FOOD: 'food',
  MOJARRITA: 'mojarrita',
  SURUBI: 'surubi',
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
  DISPLAY_WIDTH: Object.freeze({
    [SPECIES.MOJARRITA]: 84,
    [SPECIES.SURUBI]: 126,
  }),
  DISPLAY_HEIGHT_RATIO: 0.5,
  MAX_DISPLAY_WIDTH_RATIO: 0.2,
  INITIAL_DISPLAY_WIDTH_RATIO: 0.14,
  INITIAL_DISPLAY_WIDTH_MIN: 90,
  INITIAL_DISPLAY_WIDTH_MAX: 180,
  DEPTH: 10,
});

export const FISH_BY_TOOL = Object.freeze({
  [TOOL_KEYS.MOJARRITA]: SPECIES.MOJARRITA,
  [TOOL_KEYS.SURUBI]: SPECIES.SURUBI,
});

export const FISH_TEXTURE = Object.freeze({
  [SPECIES.MOJARRITA]: TEXTURES.MOJARRITA,
  [SPECIES.SURUBI]: TEXTURES.SURUBI,
});

export const ECONOMY = Object.freeze({
  INITIAL_BALANCE: 100,
  COSTS: Object.freeze({
    [TOOL_KEYS.FOOD]: 2,
    [TOOL_KEYS.MOJARRITA]: 5,
    [TOOL_KEYS.SURUBI]: 20,
  }),
});

export const FOOD_RULES = Object.freeze({
  RADIUS: 9,
  FALL_SPEED: 70,
  REST_DURATION: 4000,
  BOTTOM_PADDING: 4,
});

export const FISH_INSPECTOR = Object.freeze({
  DEPTH: 90,
  WIDTH: Object.freeze({ MIN: 220, MAX: 340, RATIO: 0.28 }),
  HEIGHT: Object.freeze({ MIN: 150, MAX: 240, RATIO: 0.34 }),
  MARGIN: 12,
  MAX_HISTORY_LINES: 5,
  DEVOURED_TEXT: 'Estado actual: Devorado',
});

export const HUD_HEIGHT_RATIO = 0.2;
