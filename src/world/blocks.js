// Данные блоков — расширенная версия
import { BLOCKS, BLOCK_NAMES } from '../core/config.js';

// Базовые свойства блоков
export const BLOCK_PROPERTIES = {
    [BLOCKS.AIR]: { name: 'Воздух', solid: false, transparent: true, lightOpacity: 0, hardness: 0, tool: null, drops: [], liquid: false },
    [BLOCKS.STONE]: { name: 'Камень', solid: true, transparent: false, lightOpacity: 15, hardness: 1.5, tool: 'pickaxe', toolLevel: 1, drops: [{ id: 'cobblestone', count: 1 }], liquid: false },
    [BLOCKS.GRASS]: { name: 'Трава', solid: true, transparent: false, lightOpacity: 15, hardness: 0.6, tool: 'shovel', toolLevel: 1, drops: [{ id: 'dirt', count: 1 }], liquid: false },
    [BLOCKS.DIRT]: { name: 'Земля', solid: true, transparent: false, lightOpacity: 15, hardness: 0.5, tool: 'shovel', toolLevel: 1, drops: [{ id: 'dirt', count: 1 }], liquid: false },
    [BLOCKS.COBBLESTONE]: { name: 'Булыжник', solid: true, transparent: false, lightOpacity: 15, hardness: 2.0, tool: 'pickaxe', toolLevel: 1, drops: [{ id: 'cobblestone', count: 1 }], liquid: false },
    [BLOCKS.PLANKS]: { name: 'Доски', solid: true, transparent: false, lightOpacity: 15, hardness: 2.0, tool: 'axe', toolLevel: 1, drops: [{ id: 'planks', count: 1 }], liquid: false },
    [BLOCKS.LOG]: { name: 'Бревно', solid: true, transparent: false, lightOpacity: 15, hardness: 2.0, tool: 'axe', toolLevel: 1, drops: [{ id: 'log', count: 1 }], liquid: false },
    [BLOCKS.LEAVES]: { name: 'Листва', solid: true, transparent: true, lightOpacity: 1, hardness: 0.2, tool: 'shears', toolLevel: 1, drops: [{ id: 'leaves', count: 1, chance: 0.3 }], liquid: false },
    [BLOCKS.SAND]: { name: 'Песок', solid: true, transparent: false, lightOpacity: 15, hardness: 0.5, tool: 'shovel', toolLevel: 1, drops: [{ id: 'sand', count: 1 }], liquid: false, falls: true },
    [BLOCKS.WATER]: { name: 'Вода', solid: false, transparent: true, lightOpacity: 2, hardness: 100, tool: null, drops: [], liquid: true, flowRate: 1 },
    [BLOCKS.LAVA]: { name: 'Лава', solid: false, transparent: true, lightOpacity: 2, hardness: 100, tool: null, drops: [], liquid: true, flowRate: 1, lightLevel: 15 },
    [BLOCKS.BEDROCK]: { name: 'Бедрок', solid: true, transparent: false, lightOpacity: 15, hardness: -1, tool: null, drops: [], liquid: false },
    [BLOCKS.SNOW]: { name: 'Снег', solid: true, transparent: false, lightOpacity: 15, hardness: 0.2, tool: 'shovel', toolLevel: 1, drops: [{ id: 'snowball', count: 1 }], liquid: false },
    [BLOCKS.ICE]: { name: 'Лёд', solid: true, transparent: true, lightOpacity: 3, hardness: 0.5, tool: 'pickaxe', toolLevel: 1, drops: [], liquid: false },
    [BLOCKS.CACTUS]: { name: 'Кактус', solid: true, transparent: false, lightOpacity: 15, hardness: 0.4, tool: 'axe', toolLevel: 1, drops: [{ id: 'cactus', count: 1 }], liquid: false },
};

// Расширенные ID блоков
export const BLOCK_IDS = {
    ...BLOCKS,
    COAL_ORE: 16,
    IRON_ORE: 15,
    GOLD_ORE: 14,
    DIAMOND_ORE: 56,
    REDSTONE_ORE: 73,
    LAPIS_ORE: 21,
    COAL_BLOCK: 173,
    IRON_BLOCK: 42,
    GOLD_BLOCK: 41,
    DIAMOND_BLOCK: 57,
    // Деревянные
    OAK_LOG: 17,
    SPRUCE_LOG: 162,
    BIRCH_LOG: 163,
    JUNGLE_LOG: 166,
    OAK_PLANKS: 5,
    SPRUCE_PLANKS: 134,
    // Растения
    SAPLING: 6,
    TALL_GRASS: 31,
    FLOWER_RED: 38,
    FLOWER_YELLOW: 37,
    CACTUS: 81,
    SUGAR_CANE: 83,
    // Еда
    WHEAT: 295,
    CARROTS: 141,
    // Функциональные
    CRAFTING_TABLE: 58,
    FURNACE: 61,
    CHEST: 54,
    TORCH: 50,
    // Каменные
    STONE_BRICKS: 98,
    GLASS: 20,
};

// Обновлённые названия
export const EXTENDED_BLOCK_NAMES = {
    ...BLOCK_NAMES,
    [BLOCK_IDS.COAL_ORE]: 'Угольная руда',
    [BLOCK_IDS.IRON_ORE]: 'Железная руда',
    [BLOCK_IDS.GOLD_ORE]: 'Золотая руда',
    [BLOCK_IDS.DIAMOND_ORE]: 'Алмазная руда',
    [BLOCK_IDS.REDSTONE_ORE]: 'Редстоуновая руда',
    [BLOCK_IDS.LAPIS_ORE]: 'Лазуритовая руда',
    [BLOCK_IDS.COAL_BLOCK]: 'Блок угля',
    [BLOCK_IDS.IRON_BLOCK]: 'Железный блок',
    [BLOCK_IDS.GOLD_BLOCK]: 'Золотой блок',
    [BLOCK_IDS.DIAMOND_BLOCK]: 'Алмазный блок',
    [BLOCK_IDS.OAK_LOG]: 'Дубовое бревно',
    [BLOCK_IDS.OAK_PLANKS]: 'Дубовые доски',
    [BLOCK_IDS.SAPLING]: 'Саженец',
    [BLOCK_IDS.TALL_GRASS]: 'Трава',
    [BLOCK_IDS.FLOWER_RED]: 'Красный цветок',
    [BLOCK_IDS.FLOWER_YELLOW]: 'Жёлтый цветок',
    [BLOCK_IDS.CRAFTING_TABLE]: 'Верстак',
    [BLOCK_IDS.FURNACE]: 'Печь',
    [BLOCK_IDS.CHEST]: 'Сундук',
    [BLOCK_IDS.TORCH]: 'Факел',
    [BLOCK_IDS.STONE_BRICKS]: 'Каменные кирпичи',
    [BLOCK_IDS.GLASS]: 'Стекло',
};

// Свойства расширенных блоков
export const EXTENDED_BLOCK_PROPERTIES = {
    [BLOCK_IDS.COAL_ORE]: {
        name: 'Угольная руда', solid: true, transparent: false, lightOpacity: 15,
        hardness: 3.0, tool: 'pickaxe', toolLevel: 1,
        drops: [{ id: 'coal', count: 1, countRandom: true }], liquid: false,
    },
    [BLOCK_IDS.IRON_ORE]: {
        name: 'Железная руда', solid: true, transparent: false, lightOpacity: 15,
        hardness: 3.0, tool: 'pickaxe', toolLevel: 2,
        drops: [{ id: 'raw_iron', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.GOLD_ORE]: {
        name: 'Золотая руда', solid: true, transparent: false, lightOpacity: 15,
        hardness: 3.0, tool: 'pickaxe', toolLevel: 3,
        drops: [{ id: 'raw_gold', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.DIAMOND_ORE]: {
        name: 'Алмазная руда', solid: true, transparent: false, lightOpacity: 15,
        hardness: 3.0, tool: 'pickaxe', toolLevel: 3,
        drops: [{ id: 'diamond', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.REDSTONE_ORE]: {
        name: 'Редстоуновая руда', solid: true, transparent: false, lightOpacity: 15,
        hardness: 3.0, tool: 'pickaxe', toolLevel: 2,
        drops: [{ id: 'redstone', count: 4, countRandom: true }], liquid: false,
    },
    [BLOCK_IDS.LAPIS_ORE]: {
        name: 'Лазуритовая руда', solid: true, transparent: false, lightOpacity: 15,
        hardness: 3.0, tool: 'pickaxe', toolLevel: 2,
        drops: [{ id: 'lapis', count: 6, countRandom: true }], liquid: false,
    },
    [BLOCK_IDS.COAL_BLOCK]: {
        name: 'Блок угля', solid: true, transparent: false, lightOpacity: 15,
        hardness: 5.0, tool: 'pickaxe', toolLevel: 1,
        drops: [{ id: 'coal_block', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.IRON_BLOCK]: {
        name: 'Железный блок', solid: true, transparent: false, lightOpacity: 15,
        hardness: 5.0, tool: 'pickaxe', toolLevel: 2,
        drops: [{ id: 'iron_block', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.GOLD_BLOCK]: {
        name: 'Золотой блок', solid: true, transparent: false, lightOpacity: 15,
        hardness: 5.0, tool: 'pickaxe', toolLevel: 3,
        drops: [{ id: 'gold_block', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.DIAMOND_BLOCK]: {
        name: 'Алмазный блок', solid: true, transparent: false, lightOpacity: 15,
        hardness: 5.0, tool: 'pickaxe', toolLevel: 3,
        drops: [{ id: 'diamond_block', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.OAK_LOG]: {
        name: 'Дубовое бревно', solid: true, transparent: false, lightOpacity: 15,
        hardness: 2.0, tool: 'axe', toolLevel: 1,
        drops: [{ id: 'oak_log', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.OAK_PLANKS]: {
        name: 'Дубовые доски', solid: true, transparent: false, lightOpacity: 15,
        hardness: 2.0, tool: 'axe', toolLevel: 1,
        drops: [{ id: 'oak_planks', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.SAPLING]: {
        name: 'Саженец', solid: false, transparent: true, lightOpacity: 0,
        hardness: 0.1, tool: null, toolLevel: 0,
        drops: [{ id: 'sapling', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.TALL_GRASS]: {
        name: 'Трава', solid: false, transparent: true, lightOpacity: 0,
        hardness: 0.0, tool: null, toolLevel: 0,
        drops: [{ id: 'wheat_seeds', count: 1, chance: 0.1 }], liquid: false,
    },
    [BLOCK_IDS.FLOWER_RED]: {
        name: 'Красный цветок', solid: false, transparent: true, lightOpacity: 0,
        hardness: 0.0, tool: null, toolLevel: 0,
        drops: [{ id: 'poppy', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.FLOWER_YELLOW]: {
        name: 'Жёлтый цветок', solid: false, transparent: true, lightOpacity: 0,
        hardness: 0.0, tool: null, toolLevel: 0,
        drops: [{ id: 'dandelion', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.CRAFTING_TABLE]: {
        name: 'Верстак', solid: true, transparent: false, lightOpacity: 15,
        hardness: 2.5, tool: 'axe', toolLevel: 1,
        drops: [{ id: 'crafting_table', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.FURNACE]: {
        name: 'Печь', solid: true, transparent: false, lightOpacity: 15,
        hardness: 3.5, tool: 'pickaxe', toolLevel: 1,
        drops: [{ id: 'furnace', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.CHEST]: {
        name: 'Сундук', solid: true, transparent: false, lightOpacity: 15,
        hardness: 2.5, tool: 'axe', toolLevel: 1,
        drops: [{ id: 'chest', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.TORCH]: {
        name: 'Факел', solid: false, transparent: true, lightOpacity: 0,
        hardness: 0.0, tool: null, toolLevel: 0,
        drops: [{ id: 'torch', count: 1 }], liquid: false, lightLevel: 14,
    },
    [BLOCK_IDS.STONE_BRICKS]: {
        name: 'Каменные кирпичи', solid: true, transparent: false, lightOpacity: 15,
        hardness: 1.5, tool: 'pickaxe', toolLevel: 1,
        drops: [{ id: 'stone_bricks', count: 1 }], liquid: false,
    },
    [BLOCK_IDS.GLASS]: {
        name: 'Стекло', solid: true, transparent: true, lightOpacity: 0,
        hardness: 0.3, tool: 'pickaxe', toolLevel: 1,
        drops: [], liquid: false,
    },
};

// Объединённые свойства
export const ALL_BLOCK_PROPERTIES = { ...BLOCK_PROPERTIES, ...EXTENDED_BLOCK_PROPERTIES };
export const ALL_BLOCK_NAMES = { ...BLOCK_NAMES, ...EXTENDED_BLOCK_NAMES };

// Обновлённые функции
export function getBlockProps(blockId) {
    return ALL_BLOCK_PROPERTIES[blockId] || ALL_BLOCK_PROPERTIES[BLOCKS.AIR];
}

export function isSolidBlock(blockId) {
    return getBlockProps(blockId).solid;
}

export function isTransparentBlock(blockId) {
    return getBlockProps(blockId).transparent;
}

export function getBlockHardness(blockId) {
    return getBlockProps(blockId).hardness;
}

export function getBlockDrops(blockId) {
    return getBlockProps(blockId).drops || [];
}

export function getBlockTool(blockId) {
    return getBlockProps(blockId).tool;
}

export function getBlockToolLevel(blockId) {
    return getBlockProps(blockId).toolLevel || 0;
}

export function getBlockLight(blockId) {
    return getBlockProps(blockId).lightLevel || 0;
}

export function getBlockNameExtended(blockId) {
    return ALL_BLOCK_NAMES[blockId] || `Блок ${blockId}`;
}

// Обратная совместимость со старыми именами
export const isSolid = isSolidBlock;
export const isTransparent = isTransparentBlock;
export function getLightOpacity(blockId) {
    return getBlockProps(blockId).lightOpacity || 15;
}
export function getLightLevel(blockId) {
    return getBlockLight(blockId);
}
export function isLiquid(blockId) {
    return getBlockProps(blockId).liquid || false;
}
export function doesFall(blockId) {
    return getBlockProps(blockId).falls || false;
}
export const getBlockName = getBlockNameExtended;
