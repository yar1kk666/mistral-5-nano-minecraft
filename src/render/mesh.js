// Построение мешей для чанков
// Создаёт вершины только для видимых граней блоков

import { CHUNK_SIZE, CHUNK_HEIGHT } from '../world/chunk.js';
import { BLOCKS } from '../core/config.js';
import { isSolid, isTransparent } from '../world/blocks.js';
import { getBlockUV } from './atlas.js';

// Направления граней
// Порядок: низ, верх, север, юг, запад, восток
const FACE_DEFINITIONS = [
    { // LOW (y-1)
        dir: [0, -1, 0],
        corners: [
            [0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1],
        ],
        uvRow: 0,
    },
    { // HIGH (y+1)
        dir: [0, 1, 0],
        corners: [
            [0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0],
        ],
        uvRow: 0,
    },
    { // NORTH (z-1)
        dir: [0, 0, -1],
        corners: [
            [0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0],
        ],
        uvRow: 0,
    },
    { // SOUTH (z+1)
        dir: [0, 0, 1],
        corners: [
            [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
        ],
        uvRow: 0,
    },
    { // WEST (x-1)
        dir: [-1, 0, 0],
        corners: [
            [0, 1, 1], [0, 1, 0], [0, 0, 0], [0, 0, 1],
        ],
        uvRow: 0,
    },
    { // EAST (x+1)
        dir: [1, 0, 0],
        corners: [
            [1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1],
        ],
        uvRow: 0,
    },
];

// Затенение граней в том же порядке, чтобы были видны рёбра блоков
const FACE_SHADE = [0.5, 1.0, 0.8, 0.8, 0.65, 0.65];

// Индексы для двух треугольников на грань
const FACE_INDICES = [0, 1, 2, 0, 2, 3];

// AO (Ambient Occlusion) значения для углов
const AO_LEVELS = [0.5, 0.7, 0.85, 1.0];

function calculateAO(side1, side2, corner) {
    if (side1 && side2) return 0;
    return 3 - (side1 + side2 + corner);
}

/**
 * Строит меш для чанка
 * @param {Chunk} chunk - Чанк
 * @param {World} world - Мир для проверки соседних чанков
 * @param {TextureAtlas} atlas - Атлас текстур
 * @returns {Object} Данные меша (positions, uvs, lights, indices)
 */
export function buildChunkMesh(chunk, world, atlas) {
    const positions = [];
    const uvs = [];
    const lights = [];
    const blockIds = [];
    const indices = [];
    let vertexOffset = 0;

    const baseX = chunk.cx * CHUNK_SIZE;
    const baseZ = chunk.cz * CHUNK_SIZE;

    for (let x = 0; x < CHUNK_SIZE; x++) {
        for (let y = 0; y < CHUNK_HEIGHT; y++) {
            for (let z = 0; z < CHUNK_SIZE; z++) {
                const blockId = chunk.getBlock(x, y, z);
                if (blockId === BLOCKS.AIR) continue;

                const isTransp = isTransparent(blockId);

                for (let faceIdx = 0; faceIdx < 6; faceIdx++) {
                    const face = FACE_DEFINITIONS[faceIdx];
                    const [dx, dy, dz] = face.dir;
                    const nx = x + dx;
                    const ny = y + dy;
                    const nz = z + dz;

                    // Проверка соседа
                    let neighborBlock;
                    if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE || ny < 0 || ny >= CHUNK_HEIGHT) {
                        // Сосед в другом чанке
                        const worldX = baseX + nx;
                        const worldY = ny;
                        const worldZ = baseZ + nz;
                        neighborBlock = world.getBlock(worldX, worldY, worldZ);
                    } else {
                        neighborBlock = chunk.getBlock(nx, ny, nz);
                    }

                    // Рендерим грань если:
                    // - текущий блок непрозрачный И сосед прозрачный
                    // - или текущий блок прозрачный И сосед другой
                    const shouldRender = isTransp
                        ? neighborBlock !== blockId && (neighborBlock === BLOCKS.AIR || isTransparent(neighborBlock))
                        : !isSolid(neighborBlock) || isTransparent(neighborBlock);

                    if (!shouldRender) continue;
                    if (neighborBlock === blockId && isTransp) continue;

                    // UV координаты
                    let [u0, v0, u1, v1] = getBlockUV(atlas, blockId);
                    // Текстура травы: верхняя половина зелёная, нижняя земляная
                    if (blockId === BLOCKS.GRASS && dy > 0) v1 = v0 + (v1 - v0) * 0.45;
                    if (blockId === BLOCKS.GRASS && dy < 0) v0 = v0 + (v1 - v0) * 0.75;

                    // Вершины грани
                    for (let i = 0; i < 4; i++) {
                        const [cx, cy, cz] = face.corners[i];
                        positions.push(x + cx, y + cy, z + cz);
                        // Горизонталь и вертикаль берутся из угла, чтобы текстура не переворачивалась
                        const u = dx !== 0 ? cz : cx;
                        const v = dy !== 0 ? cz : 1 - cy;
                        uvs.push(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v);
                        
                        // Упрощённое освещение (полный свет)
                        lights.push(FACE_SHADE[faceIdx]);
                        blockIds.push(blockId);
                    }

                    // Индексы
                    for (let i = 0; i < 6; i++) {
                        indices.push(vertexOffset + FACE_INDICES[i]);
                    }
                    vertexOffset += 4;
                }
            }
        }
    }

    return {
        positions: new Float32Array(positions),
        uvs: new Float32Array(uvs),
        lights: new Float32Array(lights),
        blockIds: new Float32Array(blockIds),
        indices: new Uint32Array(indices),
        vertexCount: vertexOffset,
        indexCount: indices.length,
    };
}

/**
 * Строит меш для всех видимых граней (оптимизированная версия)
 * Объединяет все блоки в один буфер
 */
export function buildOptimizedMesh(chunk, world, atlas) {
    // Пока используем базовую версию
    // В будущем: greedy meshing для оптимизации
    return buildChunkMesh(chunk, world, atlas);
}
