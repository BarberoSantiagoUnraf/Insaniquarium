import { CAMERA_CONTROL, WORLD } from '../config/constants.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default class CameraController {
  constructor(camera, options = {}) {
    this.camera = camera;
    this.worldWidth = options.worldWidth ?? WORLD.WIDTH;
    this.worldHeight = options.worldHeight ?? WORLD.HEIGHT;
    this.viewportWidth = Math.max(1, options.viewportWidth ?? camera?.width ?? 1);
    this.viewportHeight = Math.max(1, options.viewportHeight ?? camera?.height ?? 1);
    this.followSpeed = options.followSpeed ?? CAMERA_CONTROL.FOLLOW_SPEED;
    this.dragThreshold = options.dragThreshold ?? CAMERA_CONTROL.DRAG_THRESHOLD;
    this.mode = 'static';
    this.fish = null;
    this.drag = null;
    this.configure();
  }

  configure() {
    this.camera.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.camera.setViewport(0, 0, this.viewportWidth, this.viewportHeight);
    this.camera.setZoom(1);
    this.clampScroll();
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

  getMaxScroll() {
    return {
      x: Math.max(0, this.worldWidth - this.viewportWidth),
      y: Math.max(0, this.worldHeight - this.viewportHeight),
    };
  }

  clampScroll() {
    const maxScroll = this.getMaxScroll();
    this.camera.setScroll(
      clamp(this.camera.scrollX, 0, maxScroll.x),
      clamp(this.camera.scrollY, 0, maxScroll.y),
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
    const maxScroll = this.getMaxScroll();
    return {
      x: clamp(fishPosition.x - this.viewportWidth / 2, 0, maxScroll.x),
      y: clamp(fishPosition.y - this.viewportHeight / 2, 0, maxScroll.y),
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
    this.mode = 'follow';
    this.drag = null;
    return true;
  }

  stopFollow() {
    if (this.mode === 'follow') {
      this.mode = 'static';
    }
    this.fish = null;
  }

  beginDrag(pointer) {
    if (this.fish || this.mode === 'follow') {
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

  update(delta) {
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

  isDragging() {
    return this.mode === 'drag';
  }
}
