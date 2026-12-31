// Биомы и их свойства
import { BLOCKS } from '../core/config.js';

export const BIOMES = {
    PLAINS: {
        id: 1,
        name: 'Равнина',
        nameEn: 'Plains',
        baseColor: 0x7CBD6B,
        foliageColor: 0x5D9C4A,
        waterColor: 0x3F76E4,
        temperature: 0.8,
        rainfall: 0.4,
        surfaceBlock: BLOCKS.GRASS,
        fillerBlock: BLOCKS.DIRT,
        treeType: 'oak',
        treeDensity: 0.005,
        grassDensity: 0.1,
        flowerDensity: 0.02,
    },
    FOREST: {
        id: 2,
        name: 'Лиственный лес',
        nameEn: 'Forest',
        baseColor: 0x4A7A3A,
        foliageColor: 0x2D5A1A,
        waterColor: 0x3F76E4,
        temperature: 0.7,
        rainfall: 0.8,
        surfaceBlock: BLOCKS.GRASS,
        fillerBlock: BLOCKS.DIRT,
        treeType: 'oak',
        treeDensity: 0.03,
        grassDensity: 0.05,
        flowerDensity: 0.01,
    },
    TAIGA: {
        id: 3,
        name: 'Тайга',
        nameEn: 'Taiga',
        baseColor: 0x6B8E6B,
        foliageColor: 0x2D4A2D,
        waterColor: 0x2A5A9A,
        temperature: 0.2,
        rainfall: 0.6,
        surfaceBlock: BLOCKS.GRASS,
        fillerBlock: BLOCKS.DIRT,
        treeType: 'spruce',
        treeDensity: 0.04,
        grassDensity: 0.02,
        flowerDensity: 0,
        snowCover: true,
    },
    DESERT: {
        id: 4,
        name: 'Пустыня',
        nameEn: 'Desert',
        baseColor: 0xEDD687,
        foliageColor: 0x6B8E4A,
        waterColor: 0x3F76E4,
        temperature: 2.0,
        rainfall: 0.0,
        surfaceBlock: BLOCKS.SAND,
        fillerBlock: BLOCKS.SAND,
        treeType: 'cactus',
        treeDensity: 0.002,
        grassDensity: 0,
        flowerDensity: 0,
    },
    MOUNTAINS: {
        id: 5,
        name: 'Горы',
        nameEn: 'Mountains',
        baseColor: 0x8A8A8A,
        foliageColor: 0x4A6A3A,
        waterColor: 0x3F76E4,
        temperature: 0.3,
        rainfall: 0.3,
        surfaceBlock: BLOCKS.STONE,
        fillerBlock: BLOCKS.STONE,
        treeType: 'spruce',
        treeDensity: 0.01,
        grassDensity: 0,
        flowerDensity: 0,
        snowLine: 120,
    },
    OCEAN: {
        id: 6,
        name: 'Океан',
        nameEn: 'Ocean',
        baseColor: 0x3F76E4,
        foliageColor: 0x4A7A3A,
        waterColor: 0x2A5A9A,
        temperature: 0.5,
        rainfall: 0.5,
        surfaceBlock: BLOCKS.SAND,
        fillerBlock: BLOCKS.SAND,
        treeType: null,
        treeDensity: 0,
        grassDensity: 0,
        flowerDensity: 0,
        isOcean: true,
    },
    BEACH: {
        id: 7,
        name: 'Пляж',
        nameEn: 'Beach',
        baseColor: 0xEDD687,
        foliageColor: 0x5D9C4A,
        waterColor: 0x3F76E4,
        temperature: 0.8,
        rainfall: 0.4,
        surfaceBlock: BLOCKS.SAND,
        fillerBlock: BLOCKS.SAND,
        treeType: null,
        treeDensity: 0,
        grassDensity: 0,
        flowerDensity: 0,
    },
    SWAMP: {
        id: 8,
        name: 'Болото',
        nameEn: 'Swamp',
        baseColor: 0x6B7A4A,
        foliageColor: 0x3A5A2A,
        waterColor: 0x4A6A3A,
        temperature: 0.8,
        rainfall: 0.9,
        surfaceBlock: BLOCKS.GRASS,
        fillerBlock: BLOCKS.DIRT,
        treeType: 'oak',
        treeDensity: 0.01,
        grassDensity: 0.15,
        flowerDensity: 0.01,
        waterLevel: 64, // выше обычного
    },
    SNOWY: {
        id: 9,
        name: 'Снежные равнины',
        nameEn: 'Snowy Plains',
        baseColor: 0xF0F8FF,
        foliageColor: 0x6B8E6B,
        waterColor: 0x2A5A9A,
        temperature: 0.0,
        rainfall: 0.5,
        surfaceBlock: BLOCKS.SNOW,
        fillerBlock: BLOCKS.DIRT,
        treeType: 'spruce',
        treeDensity: 0.01,
        grassDensity: 0,
        flowerDensity: 0,
        snowCover: true,
    },
    JUNGLE: {
        id: 10,
        name: 'Джунгли',
        nameEn: 'Jungle',
        baseColor: 0x2D5A1A,
        foliageColor: 0x1A3A0A,
        waterColor: 0x3F76E4,
        temperature: 0.95,
        rainfall: 0.9,
        surfaceBlock: BLOCKS.GRASS,
        fillerBlock: BLOCKS.DIRT,
        treeType: 'jungle',
        treeDensity: 0.05,
        grassDensity: 0.2,
        flowerDensity: 0.05,
    },
    SAVANNA: {
        id: 11,
        name: 'Саванна',
        nameEn: 'Savanna',
        baseColor: 0xC2B280,
        foliageColor: 0x6B8E3A,
        waterColor: 0x3F76E4,
        temperature: 1.0,
        rainfall: 0.2,
        surfaceBlock: BLOCKS.GRASS,
        fillerBlock: BLOCKS.DIRT,
        treeType: 'acacia',
        treeDensity: 0.008,
        grassDensity: 0.08,
        flowerDensity: 0.01,
    },
    FROZEN_OCEAN: {
        id: 12,
        name: 'Ледяной океан',
        nameEn: 'Frozen Ocean',
        baseColor: 0xB0E0E6,
        foliageColor: 0x6B8E6B,
        waterColor: 0x4A8ABF,
        temperature: 0.0,
        rainfall: 0.5,
        surfaceBlock: BLOCKS.ICE,
        fillerBlock: BLOCKS.SAND,
        treeType: null,
        treeDensity: 0,
        grassDensity: 0,
        flowerDensity: 0,
        isOcean: true,
        frozen: true,
    },
};

// Список всех биомов
export const BIOME_LIST = Object.values(BIOMES);

// Получение биома по температуре и влажности
export function getBiomeByClimate(temperature, rainfall, height, seaLevel) {
    // Океан
    if (height < seaLevel - 2) {
        return temperature < 0.2 ? BIOMES.FROZEN_OCEAN : BIOMES.OCEAN;
    }
    // Пляж
    if (height <= seaLevel + 1) {
        return BIOMES.BEACH;
    }

    // Горы (по высоте)
    if (height > 100) {
        return BIOMES.MOUNTAINS;
    }

    // Холодные биомы
    if (temperature < 0.2) {
        return rainfall > 0.5 ? BIOMES.TAIGA : BIOMES.SNOWY;
    }

    // Жаркие биомы
    if (temperature > 1.5 && rainfall < 0.2) {
        return BIOMES.DESERT;
    }
    if (temperature > 0.9 && rainfall > 0.8) {
        return BIOMES.JUNGLE;
    }
    if (temperature > 0.8 && rainfall < 0.3) {
        return BIOMES.SAVANNA;
    }
    if (temperature > 0.7 && rainfall > 0.7) {
        return BIOMES.SWAMP;
    }

    // Лесные биомы
    if (rainfall > 0.6) {
        return BIOMES.FOREST;
    }

    // По умолчанию — равнина
    return BIOMES.PLAINS;
}

// Интерполяция биомов на границах
export function blendBiomes(biomeA, biomeB, t) {
    // t от 0 до 1, где 0 = biomeA, 1 = biomeB
    return {
        ...biomeA,
        baseColor: blendColor(biomeA.baseColor, biomeB.baseColor, t),
        foliageColor: blendColor(biomeA.foliageColor, biomeB.foliageColor, t),
        temperature: biomeA.temperature + (biomeB.temperature - biomeA.temperature) * t,
        rainfall: biomeA.rainfall + (biomeB.rainfall - biomeA.rainfall) * t,
    };
}

function blendColor(colorA, colorB, t) {
    const rA = (colorA >> 16) & 0xFF;
    const gA = (colorA >> 8) & 0xFF;
    const bA = colorA & 0xFF;
    const rB = (colorB >> 16) & 0xFF;
    const gB = (colorB >> 8) & 0xFF;
    const bB = colorB & 0xFF;
    const r = Math.round(rA + (rB - rA) * t);
    const g = Math.round(gA + (gB - gA) * t);
    const b = Math.round(bA + (bB - bA) * t);
    return (r << 16) | (g << 8) | b;
}
