// Данные блоков
import { BLOCKS, BLOCK_NAMES } from '../core/config.js';

// Свойства блоков
export const BLOCK_PROPERTIES = {
    [BLOCKS.AIR]: {
        name: 'Воздух',
        solid: false,
        transparent: true,
        lightOpacity: 0,
        hardness: 0,
        tool: null,
        drops: [],
        liquid: false,
    },
    [BLOCKS.STONE]: {
        name: 'Камень',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 1.5,
        tool: 'pickaxe',
        toolLevel: 1,
        drops: [{ id: 'cobblestone', count: 1 }],
        liquid: false,
    },
    [BLOCKS.GRASS]: {
        name: 'Трава',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 0.6,
        tool: 'shovel',
        toolLevel: 1,
        drops: [{ id: 'dirt', count: 1 }],
        liquid: false,
    },
    [BLOCKS.DIRT]: {
        name: 'Земля',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 0.5,
        tool: 'shovel',
        toolLevel: 1,
        drops: [{ id: 'dirt', count: 1 }],
        liquid: false,
    },
    [BLOCKS.COBBLESTONE]: {
        name: 'Булыжник',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 2.0,
        tool: 'pickaxe',
        toolLevel: 1,
        drops: [{ id: 'cobblestone', count: 1 }],
        liquid: false,
    },
    [BLOCKS.PLANKS]: {
        name: 'Доски',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 2.0,
        tool: 'axe',
        toolLevel: 1,
        drops: [{ id: 'planks', count: 1 }],
        liquid: false,
    },
    [BLOCKS.LOG]: {
        name: 'Бревно',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 2.0,
        tool: 'axe',
        toolLevel: 1,
        drops: [{ id: 'log', count: 1 }],
        liquid: false,
    },
    [BLOCKS.LEAVES]: {
        name: 'Листва',
        solid: true,
        transparent: true,
        lightOpacity: 1,
        hardness: 0.2,
        tool: 'shears',
        toolLevel: 1,
        drops: [{ id: 'leaves', count: 1, chance: 0.3 }, { id: 'sapling', count: 1, chance: 0.05 }],
        liquid: false,
    },
    [BLOCKS.SAND]: {
        name: 'Песок',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 0.5,
        tool: 'shovel',
        toolLevel: 1,
        drops: [{ id: 'sand', count: 1 }],
        liquid: false,
        falls: true,
    },
    [BLOCKS.WATER]: {
        name: 'Вода',
        solid: false,
        transparent: true,
        lightOpacity: 2,
        hardness: 100,
        tool: null,
        drops: [],
        liquid: true,
        flowRate: 1,
    },
    [BLOCKS.LAVA]: {
        name: 'Лава',
        solid: false,
        transparent: true,
        lightOpacity: 2,
        hardness: 100,
        tool: null,
        drops: [],
        liquid: true,
        flowRate: 1,
        lightLevel: 15,
    },
    [BLOCKS.BEDROCK]: {
        name: 'Бедрок',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: -1, // не разрушается
        tool: null,
        drops: [],
        liquid: false,
    },
    [BLOCKS.SNOW]: {
        name: 'Снег',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 0.2,
        tool: 'shovel',
        toolLevel: 1,
        drops: [{ id: 'snowball', count: 1 }],
        liquid: false,
    },
    [BLOCKS.ICE]: {
        name: 'Лёд',
        solid: true,
        transparent: true,
        lightOpacity: 3,
        hardness: 0.5,
        tool: 'pickaxe',
        toolLevel: 1,
        drops: [],
        liquid: false,
    },
    [BLOCKS.CACTUS]: {
        name: 'Кактус',
        solid: true,
        transparent: false,
        lightOpacity: 15,
        hardness: 0.4,
        tool: 'axe',
        toolLevel: 1,
        drops: [{ id: 'cactus', count: 1 }],
        liquid: false,
    },
};

// Проверка, является ли блок твёрдым
export function isSolid(blockId) {
    const props = BLOCK_PROPERTIES[blockId];
    return props ? props.solid : false;
}

// Проверка, пропускает ли блок свет
export function isTransparent(blockId) {
    const props = BLOCK_PROPERTIES[blockId];
    return props ? props.transparent : true;
}

// Получение светопоглощения
export function getLightOpacity(blockId) {
    const props = BLOCK_PROPERTIES[blockId];
    return props ? props.lightOpacity : 15;
}

// Получение уровня свечения
export function getLightLevel(blockId) {
    const props = BLOCK_PROPERTIES[blockId];
    return props?.lightLevel || 0;
}

// Является ли блок жидкостью
export function isLiquid(blockId) {
    const props = BLOCK_PROPERTIES[blockId];
    return props ? props.liquid : false;
}

// Падает ли блок
export function doesFall(blockId) {
    const props = BLOCK_PROPERTIES[blockId];
    return props ? props.falls === true : false;
}

// Получение названия блока
export function getBlockName(blockId) {
    return BLOCK_NAMES[blockId] || `Блок ${blockId}`;
}
