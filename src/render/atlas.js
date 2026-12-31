// Генерация атласа текстур 16×16 кодом
// Каждый блок получает свою процедурную текстуру

import { BLOCKS } from '../core/config.js';

const TEXTURE_SIZE = 16;
const ATLAS_COLS = 16;
const ATLAS_ROWS = 16;

// simple PRNG для текстур
function mulberry32(seed) {
    return function() {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

// Генерация текстуры для типа блока
function generateTexture(blockId, size = TEXTURE_SIZE) {
    const data = new Uint8Array(size * size * 4);
    const rng = mulberry32(blockId * 12345 + 67890);

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            let r, g, b, a = 255;

            switch (blockId) {
                case BLOCKS.STONE:
                case BLOCKS.COBBLESTONE: {
                    const noise = rng() * 40 - 20;
                    const base = blockId === BLOCKS.COBBLESTONE ? 110 : 128;
                    r = g = b = base + noise;
                    // Трещины для булыжника
                    if (blockId === BLOCKS.COBBLESTONE && rng() > 0.85) {
                        r = g = b = 70;
                    }
                    break;
                }
                case BLOCKS.GRASS: {
                    // Верх: зелёный, бок: грязь с зелёной полосой
                    const isTop = y < size / 2;
                    if (isTop) {
                        const noise = rng() * 30 - 15;
                        r = 90 + noise;
                        g = 170 + noise;
                        b = 60 + noise;
                    } else {
                        const noise = rng() * 30 - 15;
                        r = 134 + noise;
                        g = 96 + noise;
                        b = 67 + noise;
                        if (y < size / 2 + 3 && rng() > 0.3) {
                            r = 90; g = 170; b = 60;
                        }
                    }
                    break;
                }
                case BLOCKS.DIRT: {
                    const noise = rng() * 40 - 20;
                    r = 134 + noise;
                    g = 96 + noise;
                    b = 67 + noise;
                    break;
                }
                case BLOCKS.PLANKS: {
                    const plankRow = Math.floor(y / 4);
                    const noise = rng() * 20 - 10;
                    r = 160 + noise + plankRow * 5;
                    g = 120 + noise + plankRow * 5;
                    b = 80 + noise;
                    // Линии между досками
                    if (y % 4 === 0) { r *= 0.7; g *= 0.7; b *= 0.7; }
                    break;
                }
                case BLOCKS.LOG: {
                    const noise = rng() * 20 - 10;
                    if (x < 2 || x >= size - 2) {
                        // Кора
                        r = 80 + noise; g = 60 + noise; b = 40 + noise;
                    } else {
                        // Дерево
                        r = 140 + noise; g = 110 + noise; b = 70 + noise;
                    }
                    break;
                }
                case BLOCKS.LEAVES: {
                    const noise = rng() * 50 - 25;
                    r = 50 + noise;
                    g = 130 + noise;
                    b = 40 + noise;
                    a = rng() > 0.1 ? 255 : 180;
                    break;
                }
                case BLOCKS.SAND: {
                    const noise = rng() * 30 - 15;
                    r = 237 + noise;
                    g = 220 + noise;
                    b = 130 + noise;
                    break;
                }
                case BLOCKS.WATER: {
                    const wave = Math.sin(x * 0.5 + y * 0.3) * 20;
                    r = 63 + wave;
                    g = 118 + wave;
                    b = 228 + wave;
                    a = 180;
                    break;
                }
                case BLOCKS.LAVA: {
                    const noise = rng() * 60 - 30;
                    r = 255;
                    g = 100 + noise;
                    b = 0;
                    break;
                }
                case BLOCKS.BEDROCK: {
                    const noise = rng() * 60 - 30;
                    r = g = b = 50 + noise;
                    break;
                }
                case BLOCKS.SNOW: {
                    const noise = rng() * 15;
                    r = 240 + noise;
                    g = 248 + noise;
                    b = 255;
                    break;
                }
                case BLOCKS.ICE: {
                    const noise = rng() * 20;
                    r = 170 + noise;
                    g = 220 + noise;
                    b = 255;
                    a = 200;
                    break;
                }
                case BLOCKS.CACTUS: {
                    const noise = rng() * 20 - 10;
                    if (x < 2 || x >= size - 2) {
                        r = 40 + noise; g = 120 + noise; b = 40 + noise;
                    } else {
                        r = 60 + noise; g = 160 + noise; b = 60 + noise;
                        // Колючки
                        if (rng() > 0.9) { r = 200; g = 200; b = 150; }
                    }
                    break;
                }
                default: {
                    // Магента для неизвестных блоков
                    r = 255; g = 0; b = 255;
                }
            }

            data[idx] = Math.max(0, Math.min(255, r));
            data[idx + 1] = Math.max(0, Math.min(255, g));
            data[idx + 2] = Math.max(0, Math.min(255, b));
            data[idx + 3] = a;
        }
    }

    return data;
}

// Создание атласа
export function createTextureAtlas() {
    const atlasWidth = ATLAS_COLS * TEXTURE_SIZE;
    const atlasHeight = ATLAS_ROWS * TEXTURE_SIZE;
    const atlasData = new Uint8Array(atlasWidth * atlasHeight * 4);

    // Заполнение текстурами блоков
    const blockList = Object.values(BLOCKS).filter(id => id !== BLOCKS.AIR);
    const textureMap = new Map();

    blockList.forEach((blockId, index) => {
        const col = index % ATLAS_COLS;
        const row = Math.floor(index / ATLAS_COLS);
        const texData = generateTexture(blockId);
        textureMap.set(blockId, { col, row, index });

        for (let y = 0; y < TEXTURE_SIZE; y++) {
            for (let x = 0; x < TEXTURE_SIZE; x++) {
                const srcIdx = (y * TEXTURE_SIZE + x) * 4;
                const dstX = col * TEXTURE_SIZE + x;
                const dstY = row * TEXTURE_SIZE + y;
                const dstIdx = (dstY * atlasWidth + dstX) * 4;
                atlasData[dstIdx] = texData[srcIdx];
                atlasData[dstIdx + 1] = texData[srcIdx + 1];
                atlasData[dstIdx + 2] = texData[srcIdx + 2];
                atlasData[dstIdx + 3] = texData[srcIdx + 3];
            }
        }
    });

    return {
        data: atlasData,
        width: atlasWidth,
        height: atlasHeight,
        textureMap,
        textureSize: TEXTURE_SIZE,
    };
}

// UV координаты для блока в атласе
export function getBlockUV(atlas, blockId, face = 'all') {
    const texInfo = atlas.textureMap.get(blockId);
    if (!texInfo) return [0, 0, 1 / ATLAS_COLS, 1 / ATLAS_ROWS];

    const { col, row } = texInfo;
    const u0 = col / ATLAS_COLS;
    const v0 = row / ATLAS_ROWS;
    const u1 = (col + 1) / ATLAS_COLS;
    const v1 = (row + 1) / ATLAS_ROWS;

    // Небольшой отступ чтобы избежать bleeding
    const inset = 0.5 / (ATLAS_COLS * TEXTURE_SIZE);

    return [u0 + inset, v0 + inset, u1 - inset, v1 - inset];
}
