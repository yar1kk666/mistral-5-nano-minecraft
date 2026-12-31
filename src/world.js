import { Block } from './blocks.js';

export const CHUNK_SIZE = 16;
export const WORLD_HEIGHT = 64;
export const CHUNKS_PER_AXIS = 6;
export const WORLD_SIZE = CHUNK_SIZE * CHUNKS_PER_AXIS;
export const SEA_LEVEL = 20;

export const chunkKey = (cx, cz) => `${cx},${cz}`;
export const blockKey = (x, y, z) => `${x},${y},${z}`;

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

function hash2(x, z, seed) {
  let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, z, seed) {
  const x0 = Math.floor(x);
  const z0 = Math.floor(z);
  const tx = smooth(x - x0);
  const tz = smooth(z - z0);
  const a = hash2(x0, z0, seed);
  const b = hash2(x0 + 1, z0, seed);
  const c = hash2(x0, z0 + 1, seed);
  const d = hash2(x0 + 1, z0 +  1, seed);
  return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
}

export function terrainHeight(x, z, seed) {
  const broad = valueNoise(x * 0.035, z * 0.035, seed);
  const detail = valueNoise(x * 0.09, z * 0.09, seed + 17);
  return Math.floor(17 + broad * 12 + detail * 4);
}

export class World {
  constructor({ seed = 1, generate = true } = {}) {
    this.seed = seed >>> 0;
    this.chunks = new Map();
    this.edits = new Map();
    this.generating = false;
    if (generate) this.generate();
  }

  static get size() {
    return WORLD_SIZE;
  }

  get size() {
    return WORLD_SIZE;
  }

  index(x, y, z) {
    return x + z * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE;
  }

  ensureChunk(cx, cz) {
    if (cx < 0 || cz < 0 || cx >= CHUNKS_PER_AXIS || cz >= CHUNKS_PER_AXIS) return null;
    const key = chunkKey(cx, cz);
    if (!this.chunks.has(key)) {
      this.chunks.set(key, { cx, cz, data: new Uint8Array(CHUNK_SIZE * CHUNK_SIZE * WORLD_HEIGHT) });
    }
    return this.chunks.get(key);
  }

  getBlock(x, y, z) {
    if (x < 0 || z < 0 || y < 0 || x >= WORLD_SIZE || z >= WORLD_SIZE || y >= WORLD_HEIGHT) {
      return Block.AIR;
    }
    const cx = Math.floor(x / CHUNK_SIZE);
    const cz = Math.floor(z / CHUNK_SIZE);
    const chunk = this.chunks.get(chunkKey(cx, cz));
    if (!chunk) return Block.AIR;
    return chunk.data[this.index(x - cx * CHUNK_SIZE, y, z - cz * CHUNK_SIZE)];
  }

  setBlock(x, y, z, id, record = true) {
    if (x < 0 || z < 0 || y < 0 || x >= WORLD_SIZE || z >= WORLD_SIZE || y >= WORLD_HEIGHT) {
      return Block.AIR;
    }
    const cx = Math.floor(x / CHUNK_SIZE);
    const cz = Math.floor(z / CHUNK_SIZE);
    const chunk = this.ensureChunk(cx, cz);
    const index = this.index(x - cx * CHUNK_SIZE, y, z - cz * CHUNK_SIZE);
    const previous = chunk.data[index];
    if (previous === id) return previous;
    chunk.data[index] = id;
    if (record && !this.generating) this.edits.set(blockKey(x, y, z), id);
    return previous;
  }

  generate() {
    this.generating = true;
    for (let cx = 0; cx < CHUNKS_PER_AXIS; cx += 1) {
      for (let cz = 0; cz < CHUNKS_PER_AXIS; cz += 1) this.ensureChunk(cx, cz);
    }

    for (let x = 0; x < WORLD_SIZE; x += 1) {
      for (let z = 0; z < WORLD_SIZE; z += 1) {
        const height = terrainHeight(x, z, this.seed);
        const beach = height <= SEA_LEVEL + 1;
        for (let y = 0; y <= height; y += 1) {
          let id = Block.STONE;
          if (y === 0) id = Block.BEDROCK;
          else if (y === height) id = beach ? Block.SAND : Block.GRASS;
          else if (y >= height - 3) id = beach ? Block.SAND : Block.DIRT;
          this.setBlock(x, y, z, id, false);
        }
        for (let y = height + 1; y <= SEA_LEVEL; y += 1) {
          this.setBlock(x, y, z, Block.WATER, false);
        }
      }
    }

    this.generateTrees();
    this.generating = false;
  }

  generateTrees() {
    for (let x = 3; x < WORLD_SIZE - 3; x += 1) {
      for (let z = 3; z < WORLD_SIZE - 3; z += 1) {
        if (hash2(x, z, this.seed + 991) < 0.991) continue;
        const ground = terrainHeight(x, z, this.seed);
        if (ground <= SEA_LEVEL + 1 || this.getBlock(x, ground, z) !== Block.GRASS) continue;
        const trunk = 4 + Math.floor(hash2(x, z, this.seed + 313) * 3);
        const top = ground + trunk;
        for (let y = ground + 1; y <= top; y += 1) this.setBlock(x, y, z, Block.LOG, false);
        for (let dy = -2; dy <= 1; dy += 1) {
          const radius = dy === 1 ? 1 : 2;
          for (let dx = -radius; dx <= radius; dx += 1) {
            for (let dz = -radius; dz <= radius; dz += 1) {
              if (Math.abs(dx) === radius && Math.abs(dz) === radius && (dy === 1 || hash2(x + dx, z + dz, this.seed + dy) > 0.45)) continue;
              const lx = x + dx;
              const lz = z + dz;
              const ly = top + dy;
              if (this.getBlock(lx, ly, lz) === Block.AIR) this.setBlock(lx, ly, lz, Block.LEAVES, false);
            }
          }
        }
      }
    }
  }

  serialize() {
    return {
      version: 1,
      seed: this.seed,
      edits: Array.from(this.edits.entries()),
    };
  }

  static deserialize(data) {
    if (!data || data.version !== 1 || !Number.isFinite(data.seed) || !Array.isArray(data.edits)) {
      throw new Error('Некорректные данные сохранения');
    }
    const world = new World({ seed: data.seed });
    for (const [key, id] of data.edits) {
      const [x, y, z] = key.split(',').map(Number);
      if (![x, y, z].every(Number.isInteger) || !Number.isInteger(id) || id < 0 || id >= 11) continue;
      world.setBlock(x, y, z, id);
    }
    return world;
  }
}
