export const AI_SYSTEM_ROLES = Object.freeze({
  fishAiController: 'Coordina el comportamiento individual del pez.',
  visionSystem: 'Detecta entidades dentro del rango de visión.',
  movementController: 'Ejecuta desplazamientos y orientación.',
  hungerSystem: 'Administra el hambre y la supervivencia.',
  feedingSystem: 'Detecta y selecciona alimento base para su consumo.',
  consumptionSystem: 'Coordina la operación centralizada de consumo.',
  growthSystem: 'Registra el peso ingerido y gestiona la evolución por etapas.',
  behaviorSystem: 'Gestiona los estados de comportamiento.',
  entityManager: 'Administra las entidades activas.',
});

export function createAiDependencies(entityManager) {
  return {
    fishAiController: null,
    visionSystem: null,
    movementController: null,
    hungerSystem: null,
    feedingSystem: null,
    consumptionSystem: null,
    growthSystem: null,
    behaviorSystem: null,
    entityManager: entityManager ?? null,
  };
}
