import { CAMERA_CONTROL, WORLD, getFullViewZoom, getNormalViewZoom } from '../config/constants.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const VIEW_MODES = Object.freeze({
  NORMAL: 'normal',
  FULL: 'full',
});

export function easeInOutSine(progress) {
  return -(Math.cos(Math.PI * clamp(progress, 0, 1)) - 1) / 2;
}

export default class CameraController {
  constructor(camera, options = {}) {
    this.camera = camera;
    this.worldWidth = options.worldWidth ?? WORLD.WIDTH;
    this.worldHeight = options.worldHeight ?? WORLD.HEIGHT;
    this.viewportWidth = Math.max(1, options.viewportWidth ?? camera?.width ?? 1);
    this.viewportHeight = Math.max(1, options.viewportHeight ?? camera?.height ?? 1);
    this.followSpeed = options.followSpeed ?? CAMERA_CONTROL.FOLLOW_SPEED;
    this.dragThreshold = options.dragThreshold ?? CAMERA_CONTROL.DRAG_THRESHOLD;
    this.fullViewDuration = options.fullViewDuration ?? CAMERA_CONTROL.FULL_VIEW_DURATION;
    this.mode = 'static';
    this.fish = null;
    this.drag = null;
    // viewMode es siempre el modo de destino; transition existe solo mientras se anima el cambio.
    this.viewMode = VIEW_MODES.NORMAL;
    this.transition = null;
    this.followPending = false;
    this.zoom = 1;
    this.configure();
  }

  configure() {
    const wasTransitioning = this.transition !== null;
    // Los límites los aplica este controlador (getScrollBounds) para poder centrar el mundo
    // cuando el viewport lo supera; el clamp propio de Phaser lo dejaría pegado a una esquina.
    this.camera.removeBounds?.();
    this.camera.setViewport(0, 0, this.viewportWidth, this.viewportHeight);
    // Un resize conserva el modo de vista y completa de inmediato cualquier transición en curso.
    this.zoom = this.viewMode === VIEW_MODES.FULL ? this.getFullViewZoom() : this.getNormalZoom();
    this.transition = null;
    this.camera.setZoom(this.zoom);
    this.clampScroll();
    if (wasTransitioning) {
      this.completeTransition();
    }
  }

  getNormalZoom() {
    return getNormalViewZoom(this.viewportWidth, this.viewportHeight, this.worldWidth, this.worldHeight);
  }

  getFullViewZoom() {
    return getFullViewZoom(this.viewportWidth, this.viewportHeight, this.worldWidth, this.worldHeight);
  }

  resize(width, height) {
    if (!Number.isFinite(width) || !Number.isFinite(height)) {
      return false;
    }
    this.viewportWidth = Math.max(1, Math.round(width));
    this.viewportHeight = Math.max(1, Math.round(height));
    this.configure();
    return true;
  }

  getViewportSize() {
    return { width: this.viewportWidth, height: this.viewportHeight };
  }

  // Límites de scroll para un zoom dado. El scroll se mide desde el borde del viewport sin zoom,
  // por lo que el centro de la vista queda siempre en scroll + viewport / 2. Equivale al clamp de
  // Phaser salvo cuando el área visible supera al mundo: entonces el mundo se centra.
  getScrollBounds(zoom = this.zoom) {
    const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
    const displayWidth = this.viewportWidth / safeZoom;
    const displayHeight = this.viewportHeight / safeZoom;
    const axis = (display, viewport, world) => {
      if (display >= world) {
        const centered = (world - viewport) / 2;
        return { min: centered, max: centered };
      }
      const min = (display - viewport) / 2;
      return { min, max: min + world - display };
    };
    const x = axis(displayWidth, this.viewportWidth, this.worldWidth);
    const y = axis(displayHeight, this.viewportHeight, this.worldHeight);
    return { minX: x.min, maxX: x.max, minY: y.min, maxY: y.max };
  }

  getMaxScroll() {
    const bounds = this.getScrollBounds();
    return { x: bounds.maxX, y: bounds.maxY };
  }

  clampScroll() {
    const bounds = this.getScrollBounds();
    this.camera.setScroll(
      clamp(this.camera.scrollX, bounds.minX, bounds.maxX),
      clamp(this.camera.scrollY, bounds.minY, bounds.maxY),
    );
  }

  getCenter() {
    return {
      x: this.camera.scrollX + this.viewportWidth / 2,
      y: this.camera.scrollY + this.viewportHeight / 2,
    };
  }

  applyView(zoom, centerX, centerY) {
    const bounds = this.getScrollBounds(zoom);
    this.zoom = zoom;
    this.camera.setZoom(zoom);
    this.camera.setScroll(
      clamp(centerX - this.viewportWidth / 2, bounds.minX, bounds.maxX),
      clamp(centerY - this.viewportHeight / 2, bounds.minY, bounds.maxY),
    );
  }

  getFishPosition(fish) {
    const shape = fish?.references?.shape;
    const position = fish?.transient?.position;
    const x = Number.isFinite(shape?.x) ? shape.x : position?.x;
    const y = Number.isFinite(shape?.y) ? shape.y : position?.y;
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return null;
    }
    return { x, y };
  }

  getTargetScroll(fish) {
    const fishPosition = this.getFishPosition(fish);
    if (!fishPosition) {
      return null;
    }
    const bounds = this.getScrollBounds();
    return {
      x: clamp(fishPosition.x - this.viewportWidth / 2, bounds.minX, bounds.maxX),
      y: clamp(fishPosition.y - this.viewportHeight / 2, bounds.minY, bounds.maxY),
    };
  }

  snapToFish(fish) {
    const target = this.getTargetScroll(fish);
    if (!target) {
      return false;
    }
    this.camera.setScroll(target.x, target.y);
    return true;
  }

  followFish(fish) {
    if (!this.getTargetScroll(fish)) {
      this.stopFollow();
      return false;
    }
    this.fish = fish;
    this.drag = null;
    if (this.isFullViewActive()) {
      // En full view o durante la transición no se sigue al pez: el seguimiento se retoma al volver.
      this.followPending = true;
      return true;
    }
    this.mode = 'follow';
    return true;
  }

  stopFollow() {
    if (this.mode === 'follow') {
      this.mode = 'static';
    }
    this.fish = null;
    this.followPending = false;
  }

  beginDrag(pointer) {
    if (this.fish || this.mode === 'follow') {
      return false;
    }
    if (this.isFullViewActive()) {
      return false;
    }
    this.drag = {
      id: pointer?.id,
      startX: pointer?.x ?? 0,
      startY: pointer?.y ?? 0,
      scrollX: this.camera.scrollX,
      scrollY: this.camera.scrollY,
      moved: false,
    };
    this.mode = 'drag-pending';
    return true;
  }

  updateDrag(pointer) {
    if (!this.drag || (pointer?.id !== undefined && this.drag.id !== undefined && pointer.id !== this.drag.id)) {
      return false;
    }

    const deltaX = (pointer?.x ?? 0) - this.drag.startX;
    const deltaY = (pointer?.y ?? 0) - this.drag.startY;
    if (!this.drag.moved && Math.hypot(deltaX, deltaY) < this.dragThreshold) {
      return false;
    }

    const zoom = Number.isFinite(this.camera.zoom) && this.camera.zoom > 0 ? this.camera.zoom : 1;
    this.drag.moved = true;
    this.mode = 'drag';
    this.camera.setScroll(this.drag.scrollX - deltaX / zoom, this.drag.scrollY - deltaY / zoom);
    this.clampScroll();
    return true;
  }

  endDrag(pointer) {
    if (!this.drag || (pointer?.id !== undefined && this.drag.id !== undefined && pointer.id !== this.drag.id)) {
      return false;
    }
    const moved = this.drag.moved;
    this.drag = null;
    if (this.mode === 'drag' || this.mode === 'drag-pending') {
      this.mode = 'static';
    }
    return moved;
  }

  // Rueda del mouse: deltaY > 0 (scroll hacia abajo) pasa a full view; deltaY < 0 vuelve a la vista normal.
  // La rueda se ignora durante la transición y cuando ya se está en el modo pedido.
  handleWheel(deltaY, pointer) {
    if (!Number.isFinite(deltaY) || deltaY === 0 || this.transition) {
      return false;
    }
    if (deltaY > 0 && this.viewMode === VIEW_MODES.NORMAL) {
      return this.startTransition(VIEW_MODES.FULL, pointer);
    }
    if (deltaY < 0 && this.viewMode === VIEW_MODES.FULL) {
      return this.startTransition(VIEW_MODES.NORMAL, pointer);
    }
    return false;
  }

  startTransition(target, pointer) {
    const fromZoom = this.zoom;
    const toZoom = target === VIEW_MODES.FULL ? this.getFullViewZoom() : this.getNormalZoom();
    if (toZoom === fromZoom) {
      this.viewMode = target;
      return false;
    }

    // El punto del mundo bajo el cursor se mantiene bajo el cursor durante el zoom
    // (salvo donde los límites del mundo lo impidan).
    const screenX = Number.isFinite(pointer?.x) ? clamp(pointer.x, 0, this.viewportWidth) : this.viewportWidth / 2;
    const screenY = Number.isFinite(pointer?.y) ? clamp(pointer.y, 0, this.viewportHeight) : this.viewportHeight / 2;
    const center = this.getCenter();
    const anchor = {
      x: center.x + (screenX - this.viewportWidth / 2) / fromZoom,
      y: center.y + (screenY - this.viewportHeight / 2) / fromZoom,
    };

    if (this.mode === 'follow') {
      this.followPending = true;
    }
    if (this.mode === 'follow' || this.mode === 'drag' || this.mode === 'drag-pending') {
      this.mode = 'static';
    }
    this.drag = null;
    this.viewMode = target;
    this.transition = {
      target,
      fromZoom,
      toZoom,
      elapsed: 0,
      duration: this.fullViewDuration,
      anchor,
      screen: { x: screenX, y: screenY },
    };
    return true;
  }

  updateTransition(delta) {
    const transition = this.transition;
    transition.elapsed += Math.max(0, delta);
    const progress = transition.duration > 0 ? Math.min(1, transition.elapsed / transition.duration) : 1;
    const eased = easeInOutSine(progress);
    // Interpolación exponencial del zoom: la velocidad percibida del acercamiento es uniforme.
    const zoom = progress >= 1
      ? transition.toZoom
      : transition.fromZoom * (transition.toZoom / transition.fromZoom) ** eased;
    const centerX = transition.anchor.x - (transition.screen.x - this.viewportWidth / 2) / zoom;
    const centerY = transition.anchor.y - (transition.screen.y - this.viewportHeight / 2) / zoom;
    this.applyView(zoom, centerX, centerY);
    if (progress >= 1) {
      this.completeTransition();
    }
    return true;
  }

  completeTransition() {
    this.transition = null;
    if (this.viewMode !== VIEW_MODES.NORMAL) {
      return;
    }
    if (this.followPending && this.fish) {
      this.mode = 'follow';
    }
    this.followPending = false;
  }

  update(delta) {
    if (this.transition) {
      return this.updateTransition(delta);
    }
    if (this.mode !== 'follow') {
      return false;
    }
    const target = this.getTargetScroll(this.fish);
    if (!target) {
      this.stopFollow();
      return false;
    }

    const deltaX = target.x - this.camera.scrollX;
    const deltaY = target.y - this.camera.scrollY;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance <= 0) {
      return false;
    }

    const maxStep = (Math.max(0, delta) * this.followSpeed) / 1000;
    if (maxStep <= 0) {
      return false;
    }

    const step = Math.min(distance, maxStep);
    this.camera.setScroll(
      this.camera.scrollX + (deltaX / distance) * step,
      this.camera.scrollY + (deltaY / distance) * step,
    );
    this.clampScroll();
    return true;
  }

  getMode() {
    return this.mode;
  }

  getViewMode() {
    return this.viewMode;
  }

  getZoom() {
    return this.zoom;
  }

  isTransitioning() {
    return this.transition !== null;
  }

  isFullViewActive() {
    return this.viewMode === VIEW_MODES.FULL || this.transition !== null;
  }

  isDragging() {
    return this.mode === 'drag';
  }
}
