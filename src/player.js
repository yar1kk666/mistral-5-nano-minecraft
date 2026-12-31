import { Block, isSolid } from './blocks.js';
import { WORLD_HEIGHT } from './world.js';

const FACE_DIRECTIONS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

const sameCell = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const cellDistance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

export class Player {
  constructor(world) {
    this.world = world;
    this.position = [world.size / 2, WORLD_HEIGHT / 2, world.size / 2];
    this.velocity = [0, 0, 0];
    this.yaw = 0;
    this.pitch = 0;
    this.onGround = false;
    this.width = 0.6;
    this.height = 1.8;
    this.eyeHeight = 1.62;
    this.spawn();
  }

  setWorld(world) {
    this.world = world;
    this.spawn();
  }

  getEyePosition() {
    return [this.position[0], this.position[1] + this.eyeHeight, this.position[2]];
  }

  getForward() {
    const horizontal = Math.cos(this.pitch);
    return [
      Math.sin(this.yaw) * horizontal,
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * horizontal,
    ];
  }

  getAABB(position = this.position) {
    const half = this.width / 2;
    return {
      min: [position[0] - half, position[1], position[2] - half],
      max: [position[0] + half, position[1] + this.height, position[2] + half],
    };
  }

  collides(position = this.position) {
    const box = this.getAABB(position);
    for (let x = Math.floor(box.min[0]); x <= Math.floor(box.max[0]); x += 1) {
      for (let y = Math.floor(box.min[1]); y <= Math.floor(box.max[1]); y += 1) {
        for (let z = Math.floor(box.min[2]); z <= Math.floor(box.max[2]); z += 1) {
          if (isSolid(this.world.getBlock(x, y, z))) return true;
        }
      }
    }
    return false;
  }

  spawn() {
    const center = Math.floor(this.world.size / 2);
    for (let radius = 0; radius < 10; radius += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        for (let dz = -radius; dz <= radius; dz += 1) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue;
          const x = center + dx;
          const z = center + dz;
          if (x < 0 || z < 0 || x >= this.world.size || z >= this.world.size) continue;
          for (let y = WORLD_HEIGHT - 1; y >= 0; y -= 1) {
            const id = this.world.getBlock(x, y, z);
            if (id !== Block.GRASS && id !== Block.SAND && id !== Block.STONE) continue;
            const candidate = [x + 0.5, y + 1.01, z + 0.5];
            if (!this.collides(candidate)) {
              this.position = candidate;
              this.velocity = [0, 0, 0];
              return;
            }
          }
        }
      }
    }
    this.position = [center + 0.5, WORLD_HEIGHT / 2, center + 0.5];
  }

  moveAxis(axis, amount) {
    if (amount === 0) return;
    const previous = this.position[axis];
    this.position[axis] += amount;
    if (!this.collides()) return;
    this.position[axis] = previous;
    if (axis === 1) {
      if (amount < 0) this.onGround = true;
      this.velocity[1] = 0;
    } else {
      this.velocity[axis] = 0;
    }
  }

  update(dt, input) {
    const step = Math.min(dt, 0.05);
    const forward = [Math.sin(this.yaw), 0, -Math.cos(this.yaw)];
    const right = [Math.cos(this.yaw), 0, Math.sin(this.yaw)];
    let dx = 0;
    let dz = 0;
    if (input.forward) { dx += forward[0]; dz += forward[2]; }
    if (input.back) { dx -= forward[0]; dz -= forward[2]; }
    if (input.right) { dx += right[0]; dz += right[2]; }
    if (input.left) { dx -= right[0]; dz -= right[2]; }
    const length = Math.hypot(dx, dz);
    if (length > 0) { dx /= length; dz /= length; }
    const speed = input.sprint ? 8 : 4.6;
    this.velocity[0] = dx * speed;
    this.velocity[2] = dz * speed;

    if (input.jump && this.onGround) this.velocity[1] = 7.4;
    this.velocity[1] = Math.max(-30, this.velocity[1] - 20 * step);
    this.onGround = false;

    const delta = [this.velocity[0] * step, this.velocity[1] * step, this.velocity[2] * step];
    const steps = Math.max(1, Math.ceil(Math.max(...delta.map(Math.abs)) / 0.18));
    for (let i = 0; i < steps; i += 1) {
      this.moveAxis(0, delta[0] / steps);
      this.moveAxis(2, delta[2] / steps);
      this.moveAxis(1, delta[1] / steps);
    }
    if (this.position[1] < -8) this.spawn();
  }
}

export function raycastVoxel(world, origin, direction, maxDistance = 6) {
  let previous = null;
  const step = 0.035;
  for (let distance = 0; distance <= maxDistance; distance += step) {
    const point = [
      origin[0] + direction[0] * distance,
      origin[1] + direction[1] * distance,
      origin[2] + direction[2] * distance,
    ];
    const cell = point.map(Math.floor);
    if (previous && sameCell(previous, cell)) continue;
    if (isSolid(world.getBlock(...cell))) {
      let adjacent = previous;
      if (!adjacent || cellDistance(adjacent, cell) !== 1) {
        let best = null;
        let bestScore = -Infinity;
        for (const face of FACE_DIRECTIONS) {
          const candidate = cell.map((value, index) => value + face[index]);
          if (world.getBlock(...candidate) !== Block.AIR) continue;
          const score = -(direction[0] * face[0] + direction[1] * face[1] + direction[2] * face[2]);
          if (score > bestScore) {
            bestScore = score;
            best = candidate;
          }
        }
        adjacent = best || previous;
      }
      if (adjacent) return { block: cell, adjacent };
    }
    previous = cell;
  }
  return null;
}

export function blockIntersectsBox(x, y, z, box) {
  return x < box.max[0] && x + 1 > box.min[0]
    && y < box.max[1] && y + 1 > box.min[1]
    && z < box.max[2] && z + 1 > box.min[2];
}
