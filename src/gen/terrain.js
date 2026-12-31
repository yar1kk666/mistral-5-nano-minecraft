// Генерация террейна
import { PerlinNoise, RidgedNoise } from './noise.js';
import { BIOMES, getBiomeByClimate } from './biomes.js';
import { BLOCKS } from '../core/config.js';
import { CONFIG } from '../core/config.js';

const SEA_LEVEL = CONFIG.world.seaLevel;
const CHUNK_HEIGHT = CONFIG.world.chunkHeight;

export class TerrainGenerator {
    constructor(seed) {
        this.seed = seed;
        this.continetalNoise = new PerlinNoise(seed);
        this.erosionNoise = new PerlinNoise(seed + 1);
        this.ridgeNoise = new RidgedNoise(seed + 2);
        this.depthNoise = new PerlinNoise(seed + 3);
        this.biomeTempNoise = new PerlinNoise(seed + 4);
        this.biomeRainNoise = new PerlinNoise(seed + 5);
        this.caveNoise = new PerlinNoise(seed + 6);
        this.caveNoise2 = new PerlinNoise(seed + 7);
        this.oreNoise = new PerlinNoise(seed + 8);
    }

    // Высота террейна в точке (x, z)
    getHeight(x, z) {
        // Континентальность: большой масштаб
        const continental = this.continetalNoise.fbm2D(x * 0.0005, z * 0.0005, 4);
        // Эрозия: средний масштаб
        const erosion = this.erosionNoise.fbm2D(x * 0.002, z * 0.002, 4);
        // Горы: ridged noise
        const ridge = this.ridgeNoise.ridged2D(x * 0.001, z * 0.001, 4);
        // Детали
        const detail = this.depthNoise.fbm2D(x * 0.01, z * 0.01, 3);

        // Базовая высота
        let height = SEA_LEVEL + 10;
        height += continental * 40;
        height += erosion * 20;
        height += ridge * ridge * 60; // ridged даёт острые пикы
        height += detail * 5;

        return Math.floor(height);
    }

    // Температура биома
    getTemperature(x, z) {
        return this.biomeTempNoise.fbm2D(x * 0.0002, z * 0.0002, 2) * 0.5 + 0.5;
    }

    // Влажность биома
    getRainfall(x, z) {
        return this.biomeRainNoise.fbm2D(x * 0.0003, z * 0.0003, 2) * 0.5 + 0.5;
    }

    // Получение биома в точке
    getBiome(x, z) {
        const height = this.getHeight(x, z);
        const temp = this.getTemperature(x, z);
        const rain = this.getRainfall(x, z);
        return getBiomeByClimate(temp, rain, height, SEA_LEVEL);
    }

    // Проверка пещеры
    isCave(x, y, z) {
        if (y <= 5 || y >= SEA_LEVEL + 20) return false;

        // Двумерные пещеры (черви)
        const cave1 = Math.abs(this.caveNoise.fbm3D(x * 0.01, y * 0.05, z * 0.01, 3));
        const cave2 = Math.abs(this.caveNoise2.fbm3D(x * 0.01, y * 0.05, z * 0.01, 3));

        // Тоннели где оба шума близки к нулю
        if (cave1 < 0.08 && cave2 < 0.08) return true;
        if (cave1 < 0.05) return true;
        if (cave2 < 0.05) return true;

        return false;
    }

    // Получение руды в точке
    getOre(x, y, z) {
        if (y <= 5) return null;

        const oreValue = this.oreNoise.noise3D(x * 0.05, y * 0.05, z * 0.05);

        // Распределение руд по глубине
        if (y < 16 && oreValue > 0.6) return 'coal';
        if (y < 32 && y >= 16 && oreValue > 0.65) return 'iron';
        if (y < 16 && y >= 8 && oreValue > 0.7) return 'gold';
        if (y < 12 && oreValue > 0.75) return 'diamond';
        if (y < 40 && oreValue > 0.68) return 'redstone';

        return null;
    }

    // Генерация колонки блоков
    generateColumn(x, z) {
        const height = this.getHeight(x, z);
        const biome = this.getBiome(x, z);
        const column = new Uint8Array(CHUNK_HEIGHT);

        // Бедрок внизу
        column[0] = BLOCKS.BEDROCK;
        for (let i = 1; i < 5; i++) {
            if (Math.random() > 0.5) column[i] = BLOCKS.BEDROCK;
        }

        const surfaceBlock = biome.surfaceBlock;
        const fillerBlock = biome.fillerBlock;

        for (let y = 1; y < CHUNK_HEIGHT; y++) {
            if (y > height) {
                // Воздух или вода
                if (y <= SEA_LEVEL) {
                    column[y] = biome.frozen && y <= SEA_LEVEL ? BLOCKS.ICE : BLOCKS.WATER;
                } else {
                    column[y] = BLOCKS.AIR;
                }
            } else if (y === height) {
                // Поверхностный блок
                if (height <= SEA_LEVEL + 1) {
                    column[y] = BLOCKS.SAND;
                } else if (biome.snowCover && height > SEA_LEVEL + 100) {
                    column[y] = BLOCKS.SNOW;
                } else {
                    column[y] = surfaceBlock;
                }
            } else if (y > height - 4) {
                // Наполнитель под поверхностью
                column[y] = fillerBlock;
            } else {
                // Камень
                column[y] = BLOCKS.STONE;

                // Пещеры
                if (this.isCave(x, y, z)) {
                    if (y < SEA_LEVEL - 10) {
                        column[y] = BLOCKS.LAVA;
                    } else {
                        column[y] = BLOCKS.AIR;
                    }
                } else {
                    // Руды
                    const ore = this.getOre(x, y, z);
                    if (ore) {
                        column[y] = this.getOreBlock(ore);
                    }
                }
            }
        }

        return { column, height, biome };
    }

    getOreBlock(oreType) {
        // Временные ID — будут заменены на настоящие руды в этапе 2
        const oreBlocks = {
            coal: BLOCKS.STONE, // TODO: coal ore
            iron: BLOCKS.STONE,
            gold: BLOCKS.STONE,
            diamond: BLOCKS.STONE,
            redstone: BLOCKS.STONE,
        };
        return oreBlocks[oreType] || BLOCKS.STONE;
    }

    // Дерево
    getTree(x, z, biome) {
        if (!biome.treeType || biome.treeDensity <= 0) return null;

        // Детерминированная проверка
        const treeNoise = this.depthNoise.noise2D(x * 0.5, z * 0.5);
        if (treeNoise < 1 - biome.treeDensity * 10) return null;

        const height = this.getHeight(x, z);
        if (height <= SEA_LEVEL + 1) return null;

        return {
            type: biome.treeType,
            x, z,
            baseY: height + 1,
        };
    }
}
