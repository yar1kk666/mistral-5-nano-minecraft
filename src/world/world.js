// Менеджер мира
import { Chunk, CHUNK_SIZE, CHUNK_HEIGHT } from './chunk.js';
import { CONFIG, BLOCKS } from '../core/config.js';
import { TerrainGenerator } from '../gen/terrain.js';
import { chunkKey, parseChunkKey, blockToChunk, blockToLocal } from '../core/utils.js';

export class World {
    constructor(seed, dimension = 0) {
        this.seed = seed;
        this.dimension = dimension;
        this.chunks = new Map();
        this.generator = new TerrainGenerator(seed + dimension * 10000);
        this.listeners = {
            chunkLoaded: [],
            chunkUnloaded: [],
            blockChanged: [],
        };
        this.time = 0; // тики с начала дня
        this.dayTime = 0; // 0-24000
    }

    on(event, callback) {
        this.listeners[event]?.push(callback);
    }

    emit(event, ...args) {
        this.listeners[event]?.forEach(cb => cb(...args));
    }

    getChunk(cx, cz) {
        return this.chunks.get(chunkKey(cx, cz, this.dimension));
    }

    getOrGenerateChunk(cx, cz) {
        const key = chunkKey(cx, cz, this.dimension);
        let chunk = this.chunks.get(key);
        if (!chunk) {
            chunk = this.generateChunk(cx, cz);
            this.chunks.set(key, chunk);
            this.emit('chunkLoaded', chunk);
        }
        return chunk;
    }

    generateChunk(cx, cz) {
        const chunk = new Chunk(cx, cz, this.dimension);
        const baseX = cx * CHUNK_SIZE;
        const baseZ = cz * CHUNK_SIZE;

        for (let x = 0; x < CHUNK_SIZE; x++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                const worldX = baseX + x;
                const worldZ = baseZ + z;
                const { column, height, biome } = this.generator.generateColumn(worldX, worldZ);

                for (let y = 0; y < CHUNK_HEIGHT; y++) {
                    chunk.blocks[chunk.getIndex(x, y, z)] = column[y];
                }
            }
        }

        chunk.loaded = true;
        chunk.rebuildHeightMap();
        return chunk;
    }

    unloadDistantChunks(centerCx, centerCz, renderDistance) {
        const toUnload = [];
        for (const [key, chunk] of this.chunks) {
            const dx = chunk.cx - centerCx;
            const dz = chunk.cz - centerCz;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist > renderDistance + 2 && !chunk.edited) {
                toUnload.push(key);
            }
        }
        for (const key of toUnload) {
            this.chunks.delete(key);
            this.emit('chunkUnloaded', parseChunkKey(key));
        }
    }

    // Получение блока в мировой координате
    getBlock(worldX, worldY, worldZ) {
        const cx = blockToChunk(worldX);
        const cz = blockToChunk(worldZ);
        const lx = blockToLocal(worldX);
        const lz = blockToLocal(worldZ);

        const chunk = this.getChunk(cx, cz);
        if (!chunk) return BLOCKS.AIR;
        return chunk.getBlock(lx, worldY, lz);
    }

    // Установка блока в мировой координате
    setBlock(worldX, worldY, worldZ, blockId) {
        const cx = blockToChunk(worldX);
        const cz = blockToChunk(worldZ);
        const lx = blockToLocal(worldX);
        const lz = blockToLocal(worldZ);

        const chunk = this.getChunk(cx, cz);
        if (!chunk) return false;

        const changed = chunk.setBlock(lx, worldY, lz, blockId);
        if (changed) {
            this.emit('blockChanged', worldX, worldY, worldZ, blockId);
            // Пометить соседние чанки dirty на границах
            if (lx === 0) this.markDirty(cx - 1, cz);
            if (lx === CHUNK_SIZE - 1) this.markDirty(cx + 1, cz);
            if (lz === 0) this.markDirty(cx, cz - 1);
            if (lz === CHUNK_SIZE - 1) this.markDirty(cx, cz + 1);
        }
        return changed;
    }

    markDirty(cx, cz) {
        const chunk = this.getChunk(cx, cz);
        if (chunk) chunk.dirty = true;
    }

    // Высота террейна в мировой координате
    getHeight(worldX, worldZ) {
        const cx = blockToChunk(worldX);
        const cz = blockToChunk(worldZ);
        const lx = blockToLocal(worldX);
        const lz = blockToLocal(worldZ);

        const chunk = this.getChunk(cx, cz);
        if (!chunk) return 0;
        return chunk.getHeight(lx, lz);
    }

    // Обновление времени
    tick(deltaMs) {
        this.time += deltaMs;
        this.dayTime = (this.dayTime + deltaMs * 0.001) % 24000;
    }

    isDayTime() {
        return this.dayTime >= 0 && this.dayTime < 12000;
    }

    getSunAngle() {
        // 0 = восход, PI/2 = полдень, PI = закат
        return (this.dayTime / 24000) * Math.PI * 2;
    }

    serialize() {
        const modifiedChunks = [];
        for (const [key, chunk] of this.chunks) {
            if (chunk.modified) {
                modifiedChunks.push(chunk.serialize());
            }
        }
        return {
            seed: this.seed,
            dimension: this.dimension,
            time: this.time,
            dayTime: this.dayTime,
            modifiedChunks,
        };
    }

    static deserialize(data) {
        const world = new World(data.seed, data.dimension);
        world.time = data.time;
        world.dayTime = data.dayTime;
        for (const chunkData of data.modifiedChunks) {
            const chunk = Chunk.deserialize(chunkData);
            world.chunks.set(chunkKey(chunk.cx, chunk.cz, chunk.dimension), chunk);
        }
        return world;
    }
}
