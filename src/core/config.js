// Конфигурация игры Aether Voxels

export const CONFIG = {
    // Мир
    world: {
        chunkSize: 16,
        chunkHeight: 256,
        seaLevel: 62,
        renderDistance: 10, // в чанках
        generationDistance: 12,
        maxBuildHeight: 255,
    },

    // Игровой цикл
    loop: {
        ticksPerSecond: 20,
        tickDuration: 50, // мс
        maxTicksPerFrame: 5, // защита от спирали смерти
    },

    // Игрок
    player: {
        width: 0.6,
        height: 1.8,
        eyeHeight: 1.62,
        walkSpeed: 4.317,
        sprintSpeed: 5.617,
        sneakSpeed: 1.315,
        flySpeed: 10.0,
        jumpVelocity: 8.0,
        gravity: -28.0,
        terminalVelocity: -78.4,
        maxHealth: 20,
        maxHunger: 20,
        maxAir: 300, // тики
    },

    // Физика
    physics: {
        stepHeight: 0.6,
        collisionEpsilon: 0.001,
    },

    // Графика
    graphics: {
        fov: 70,
        fogStart: 0.7, // от renderDistance
        fogEnd: 1.0,
        smoothLighting: true,
        fancyGraphics: true,
    },

    // Сеть (для будущего)
    network: {
        enabled: false,
    },
};

// Направления
export const DIRECTIONS = {
    DOWN: 0,
    UP: 1,
    NORTH: 2,
    SOUTH: 3,
    WEST: 4,
    EAST: 5,
};

export const DIRECTION_VECTORS = [
    [0, -1, 0],  // DOWN
    [0, 1, 0],   // UP
    [0, 0, -1],  // NORTH
    [0, 0, 1],   // SOUTH
    [-1, 0, 0],  // WEST
    [1, 0, 0],   // EAST
];

// ID блоков (базовые для этапа 1)
export const BLOCKS = {
    AIR: 0,
    STONE: 1,
    GRASS: 2,
    DIRT: 3,
    COBBLESTONE: 4,
    PLANKS: 5,
    LOG: 17,
    LEAVES: 18,
    SAND: 12,
    WATER: 9,
    LAVA: 11,
    BEDROCK: 7,
    SNOW: 78,
    ICE: 79,
    CACTUS: 81,
};

// Названия блоков
export const BLOCK_NAMES = {
    [BLOCKS.AIR]: 'Воздух',
    [BLOCKS.STONE]: 'Камень',
    [BLOCKS.GRASS]: 'Трава',
    [BLOCKS.DIRT]: 'Земля',
    [BLOCKS.COBBLESTONE]: 'Булыжник',
    [BLOCKS.PLANKS]: 'Доски',
    [BLOCKS.LOG]: 'Бревно',
    [BLOCKS.LEAVES]: 'Листва',
    [BLOCKS.SAND]: 'Песок',
    [BLOCKS.WATER]: 'Вода',
    [BLOCKS.LAVA]: 'Лава',
    [BLOCKS.BEDROCK]: 'Бедрок',
    [BLOCKS.SNOW]: 'Снег',
    [BLOCKS.ICE]: 'Лёд',
    [BLOCKS.CACTUS]: 'Кактус',
};
