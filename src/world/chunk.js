// Чанк 16×16×256
import { CONFIG, BLOCKS } from '../core/config.js';

const CHUNK_SIZE = CONFIG.world.chunkSize;
const CHUNK_HEIGHT = CONFIG.world.chunkHeight;

export class Chunk {
    constructor(cx, cz, dimension = 0) {
        this.cx = cx;
        this.cz = cz;
        this.dimension = dimension;
        this.blocks = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
        this.heightMap = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE);
        this.dirty = true; // требует перебора меша
        this.loaded = false;
        this.populated = false; // structures, trees etc
        this.modified = false; // есть несохранённые изменения
        this.edited = false; // отличается от сгенерированного, нельзя выгружать
        this.lastAccess = Date.now();
    }

    getIndex(x, y, z) {
        return x * CHUNK_SIZE * CHUNK_HEIGHT + z * CHUNK_HEIGHT + y;
    }

    getBlock(x, y, z) {
        if (y < 0 || y >= CHUNK_HEIGHT) return BLOCKS.AIR;
        if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) return BLOCKS.AIR;
        return this.blocks[this.getIndex(x, y, z)];
    }

    setBlock(x, y, z, blockId) {
        if (y < 0 || y >= CHUNK_HEIGHT) return false;
        if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) return false;
        const idx = this.getIndex(x, y, z);
        if (this.blocks[idx] === blockId) return false;
        this.blocks[idx] = blockId;
        this.dirty = true;
        this.modified = true;
        this.edited = true;
        this.updateHeightMap(x, z);
        return true;
    }

    updateHeightMap(x, z) {
        for (let y = CHUNK_HEIGHT - 1; y >= 0; y--) {
            if (this.getBlock(x, y, z) !== BLOCKS.AIR) {
                this.heightMap[x * CHUNK_SIZE + z] = y + 1;
                return;
            }
        }
        this.heightMap[x * CHUNK_SIZE + z] = 0;
    }

    rebuildHeightMap() {
        for (let x = 0; x < CHUNK_SIZE; x++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                this.updateHeightMap(x, z);
            }
        }
    }

    getHeight(x, z) {
        if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) return 0;
        return this.heightMap[x * CHUNK_SIZE + z];
    }

    isEmpty() {
        for (let i = 0; i < this.blocks.length; i++) {
            if (this.blocks[i] !== BLOCKS.AIR) return false;
        }
        return true;
    }

    serialize() {
        return {
            cx: this.cx,
            cz: this.cz,
            dimension: this.dimension,
            blocks: Array.from(this.blocks),
            modified: this.modified,
        };
    }

    static deserialize(data) {
        const chunk = new Chunk(data.cx, data.cz, data.dimension);
        chunk.blocks = new Uint8Array(data.blocks);
        chunk.modified = data.modified;
        chunk.loaded = true;
        chunk.rebuildHeightMap();
        return chunk;
    }
}

export { CHUNK_SIZE, CHUNK_HEIGHT };
