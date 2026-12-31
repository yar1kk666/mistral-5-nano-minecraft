// Web Worker для генерации чанков
import { TerrainGenerator } from '../gen/terrain.js';
import { Chunk, CHUNK_SIZE, CHUNK_HEIGHT } from '../world/chunk.js';
import { BLOCKS } from '../core/config.js';

let generators = new Map();

function getGenerator(seed, dimension) {
    const key = `${seed},${dimension}`;
    if (!generators.has(key)) {
        generators.set(key, new TerrainGenerator(seed + dimension * 10000));
    }
    return generators.get(key);
}

self.onmessage = function(e) {
    const { type, id, ...data } = e.data;

    try {
        if (type === 'generate') {
            const { seed, dimension, cx, cz } = data;
            const generator = getGenerator(seed, dimension);
            const chunk = new Chunk(cx, cz, dimension);
            const baseX = cx * CHUNK_SIZE;
            const baseZ = cz * CHUNK_SIZE;

            for (let x = 0; x < CHUNK_SIZE; x++) {
                for (let z = 0; z < CHUNK_SIZE; z++) {
                    const worldX = baseX + x;
                    const worldZ = baseZ + z;
                    const { column } = generator.generateColumn(worldX, worldZ);

                    for (let y = 0; y < CHUNK_HEIGHT; y++) {
                        chunk.blocks[chunk.getIndex(x, y, z)] = column[y];
                    }
                }
            }

            chunk.loaded = true;
            chunk.rebuildHeightMap();

            // Transferable: blocks buffer
            self.postMessage({
                type: 'generated',
                id,
                chunk: {
                    cx, cz, dimension,
                    blocks: chunk.blocks.buffer,
                    heightMap: chunk.heightMap.buffer,
                }
            }, [chunk.blocks.buffer, chunk.heightMap.buffer]);
        }
    } catch (err) {
        self.postMessage({
            type: 'error',
            id,
            error: err.message,
        });
    }
};
